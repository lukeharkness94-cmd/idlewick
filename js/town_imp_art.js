/* Idlewick: the town improvements in the town scene (owner, 21 Dec 2026: "Dress what's there"; rules in
   js/town_improve.js). js/town_scene.js calls these while it paints a town whose extras.imp lists what is built:
   ground(K, P, imp) lays fresh paving on the town's streets (the plan's long clear bands, never over lava or water) or
   new planks on Mucklefen's boardwalks; place(K, b, X, Y, o, imp) puts flower boxes under a lit home's windows or a
   pennant beside them; stand(K, P, imp, sites) adds lamps between the town's own lamps where nothing stands, the
   fountain or well and the market's roof where D.TOWN_IMPROVE.at puts them. Painted with the scene's own kit, so it
   keeps the scene's fine detail. Nothing here is saved and nothing moves in the plan. */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt; if (!A) return;
const px = () => A.townPx || {};
const hit = (a, c) => a[0] < c[0] + c[2] && c[0] < a[0] + a[2] && a[1] < c[1] + c[3] && c[1] < a[1] + a[3];
const bandBox = (K, b) => [b.x0 || 0, b.y0 || 0, (b.x1 || K.W) - (b.x0 || 0), (b.y1 == null ? K.H : b.y1) - (b.y0 || 0)];
const PETALS = ['#e0506a', '#f0d050', '#f4f0e8', '#c070d0', '#f08a3a', '#7ab0f0'];
const PENNANT = { ironpeak: ['#3a5aa0', '#a8302a'], emberfall: ['#a8302a', '#d8a040'], skyreach: ['#c84030', '#e0c040', '#3a7ac0', '#3a9a5a', '#f0f0f0'], hollow: ['#6a3a9a', '#8a2a3a'] };

/* the streets: the plan's long, low clear bands (where the townsfolk walk) */
const streets = (K, P) => { const hot = (P.bands || []).filter(b => /^(lava|water|sea)$/.test(b.k) && b.y0 != null).map(b => bandBox(K, b));
  return (P.clear || []).filter(r => r[2] >= 3 * r[3] && r[3] >= 8 && !hot.some(h => hit(r, h))); };
const ground = (K, P, imp) => { if (!imp.includes('paving')) return; const { f, FQ, TK, T, mix } = K, ART = A.TOWN_ART;
  for (const [X, Y, w, h] of streets(K, P)) {
    if (T.fen) { /* new planks: pale fresh wood, nailed */ const wood = '#a8865a', lt = '#c8a676', dk = '#5a4028';
      for (let q = X; q < X + w; q += 3) { const v = px().hash2 ? px().hash2(q, Y + 7) : .5; f(v > .8 ? '#9a7a50' : wood, q, Y + 1, 2, h - 2); f(lt, q, Y + 1, TK > 1 ? FQ : 1, h - 2); if (TK > 1 && v > .55) { f(dk, q + 1, Y + 2, FQ, FQ); f(dk, q + 1, Y + h - 3, FQ, FQ); } }
      continue; }
    const col = mix(T.cob || '#6a6a74', '#c8bea8', .35);
    if (ART && ART.kit && ART.kit.setts) ART.kit.setts(K, X, Y + 1, w, h - 2, col);
    f(mix(col, '#0a0a14', .55), X, Y, w, 1); f(mix(col, '#0a0a14', .55), X, Y + h - 1, w, 1); /* kerbs */
    f(mix(col, '#fff2c8', .3), X, Y + 1, w, TK > 1 ? FQ : 1); } };

/* a lit home dressed: flower boxes under its windows, or a pennant beside the first */
const place = (K, b, X, Y, o, imp) => { if (!imp.includes('flowers') || !o.lit || !b.windows || !b.windows.length) return; const { f, FQ, TK, town } = K, h2 = px().hash2 || (() => .5);
  const mode = (D.TOWN_IMPROVE && D.TOWN_IMPROVE.dress[town]) || 'flowers';
  if (mode === 'banners') { const cols = PENNANT[town] || PENNANT.hollow, [wx, wy, ww] = b.windows[0], c = cols[Math.floor(h2(X, Y) * cols.length)], x0 = X + wx + ww + 1, y0 = Y + wy - 2;
    f('#1a1008', x0, y0 - 1, 1, 9); f(c, x0 + 1, y0, 3, 6); f(c, x0 + 1, y0 + 6, 1, 1); f(c, x0 + 3, y0 + 6, 1, 1); if (TK > 1) { f('#fff2c8', x0 + 1, y0, 3, FQ); f('#0a0a14', x0 + 4 - FQ, y0, FQ, 6); } return; }
  for (const [wx, wy, ww, wh] of b.windows.slice(0, 3)) { const bx = X + wx - 1, by = Y + wy + wh + 1, bw = ww + 2;
    f('#1e140c', bx - FQ, by - FQ, bw + 2 * FQ, 2 + 2 * FQ); f('#7a5232', bx, by, bw, 2); f('#a07448', bx, by, bw, TK > 1 ? FQ : 1);
    f('#2e5a2a', bx, by - 1, bw, 1); f('#4a8a3e', bx, by - 1, bw, TK > 1 ? FQ : 1);
    for (let i = 0; i < bw; i++) { const c = PETALS[Math.floor(h2(bx + i, by) * PETALS.length)]; f(c, bx + i, by - 1 - (i % 2), 1, 1); if (TK > 1) f('#fff8e0', bx + i, by - 1 - (i % 2), FQ, FQ); } } };

/* lamps between the town's own, the fountain or well, the market's roof */
const lampsBetween = (K, P, sites) => { const { META } = K, busy = [];
  for (const [x0, base, w, h] of META.homes) busy.push([x0 - 3, base - h - 2, w + 6, h + 4]);
  for (const s of sites) busy.push([s.X - 4, s.Y - 4, 40, 40]);
  if (A.housePlot) { const hp = A.housePlot(K.town); busy.push([hp.x - 4, hp.y, hp.w + 8, hp.h]); }
  if (META.landmark) busy.push([META.landmark.x - 3, META.landmark.y, META.landmark.w + 6, META.landmark.h]);
  if (P.bell) busy.push([P.bell.x - 6, P.bell.y - 4, P.bell.w + 12, P.bell.h + 8]);
  const at = (D.TOWN_IMPROVE && D.TOWN_IMPROVE.at[K.town]) || {};
  if (at.well) busy.push([at.well[0] - 17, at.well[1] - 30, 34, 34]); if (at.hall) busy.push([at.hall[0] - 4, at.hall[1] - 36, at.hall[2] + 8, 40]);
  for (const r of K.streets || []) busy.push(r);
  const rows = {}; for (const [lx, ly] of P.lamps || []) (rows[ly] = rows[ly] || []).push(lx);
  const out = []; for (const [y, xs0] of Object.entries(rows)) { const xs = xs0.sort((a, b) => a - b), ly = +y;
    const cand = []; for (let i = 0; i + 1 < xs.length; i++) cand.push(Math.round((xs[i] + xs[i + 1]) / 2)); if (xs.length === 1) cand.push(xs[0] - 90, xs[0] + 90);
    for (const lx of cand) { const box = [lx - 4, ly - 19, 10, 20];
      /* slide a little either way to find clear ground */
      for (const dx of [0, -8, 8, -16, 16, -24, 24]) { const b2 = [box[0] + dx, box[1], box[2], box[3]]; if (lx + dx < 12 || lx + dx > K.W - 14) continue;
        if (!busy.some(c => hit(b2, c)) && ![...(P.lamps || []), ...out].some(([ax, ay]) => Math.abs(ax - (lx + dx)) < 26 && Math.abs(ay - ly) < 20)) { out.push([lx + dx, ly]); busy.push(b2); break; } } } }
  return out; };
const fountain = (K, cx, base) => { const { f, FQ, TK, T, mix, shadow, put, META } = K, st = mix(T.cob || '#6a6a74', '#d8d0c0', .3), dk = mix(st, '#0a0a14', .5), lt = mix(st, '#fff2c8', .35), wa = '#3a7ab0', wl = '#8ad0f0', hot = T.ash || T.snow;
  put(base, () => { shadow(cx, base - 1, 15, 3.5, .35);
    /* the basin: a low stone ring seen from above at a slant, water inside it */
    f(dk, cx - 14, base - 11, 28, 11); f(st, cx - 13, base - 11, 26, 10); f(lt, cx - 13, base - 11, 26, 1); f(mix(st, '#0a0a14', .2), cx - 13, base - 4, 26, 3); f(dk, cx - 13, base - 4, 26, TK > 1 ? FQ : 1);
    for (let q = cx - 11; q < cx + 12; q += 5) f(dk, q, base - 4, TK > 1 ? FQ : 1, 3);
    f(mix(wa, '#0a0a20', .35), cx - 11, base - 10, 22, 5); f(wa, cx - 11, base - 9, 22, 4); if (TK > 1) { f(wl, cx - 8, base - 8, 4, FQ); f(wl, cx + 3, base - 7, 3, FQ); f(wl, cx - 2, base - 6, 2, FQ); }
    /* the column and its bowl */
    f(dk, cx - 2, base - 20, 4, 13); f(st, cx - 1, base - 20, 2, 12); f(lt, cx - 1, base - 20, TK > 1 ? FQ : 1, 12);
    f(dk, cx - 5, base - 22, 10, 3); f(st, cx - 4, base - 22, 8, 2); f(lt, cx - 4, base - 22, 8, TK > 1 ? FQ : 1);
    if (hot) { f('rgba(240,244,250,.6)', cx - 1, base - 27, 2, 5); f('rgba(240,244,250,.4)', cx + 1, base - 31, 2, 4); f('rgba(240,244,250,.3)', cx - 2, base - 34, 3, 3); f('rgba(240,244,250,.35)', cx - 9, base - 13, 3, 3); f('rgba(240,244,250,.3)', cx + 7, base - 14, 3, 3); }
    else { f(wl, cx - .5, base - 28, 1, 6); f('#e8f8ff', cx - .5, base - 28, 1, 1); f(wl, cx - 3, base - 26, 1, 3); f(wl, cx + 2, base - 26, 1, 3); f(wl, cx - 5, base - 23, 1, 2); f(wl, cx + 4, base - 23, 1, 2); f(wl, cx - 6, base - 21, 1, 1); f(wl, cx + 5, base - 21, 1, 1); } });
  META.water.push([cx - 11, base - 9, 22, 4]); };
const well = (K, cx, base) => { const { f, FQ, TK, shadow, put } = K, wood = '#7a5a3a', dk = '#3a2818', lt = '#a8865a', st = '#6a7078', roof = '#4a6a3a';
  put(base, () => { /* its own little platform of fresh planks over the water */ shadow(cx, base, 14, 3, .4); f(dk, cx - 13, base - 4, 26, 5); for (let q = cx - 12; q < cx + 12; q += 3) { f(wood, q, base - 3, 2, 3); f(lt, q, base - 3, TK > 1 ? FQ : 1, 3); }
    f('#1e1a16', cx - 7, base - 11, 14, 8); f(st, cx - 6, base - 11, 12, 7); f('#8a9098', cx - 6, base - 11, 12, 1); f('#0e1418', cx - 5, base - 10, 10, 2);
    f(dk, cx - 7, base - 22, 2, 12); f(dk, cx + 5, base - 22, 2, 12); f(wood, cx - 6, base - 22, 1, 11); f(wood, cx + 6, base - 22, 1, 11);
    f(dk, cx - 10, base - 26, 20, 5); f(roof, cx - 9, base - 26, 18, 4); f('#6a8a52', cx - 9, base - 26, 18, 1); f(dk, cx - 6, base - 19, 12, 1); f('#c8a070', cx - .5, base - 19, 1, 5); f(st, cx - 1.5, base - 14, 3, 2); });
  K.META.water.push([cx - 5, base - 10, 10, 2]); };
const hall = (K, X, base, w, goods) => { const { f, FQ, TK, T, mix, put } = K, roofCol = ((T.roofs || [])[0] || [0, '#a8463a'])[1], rf = roofCol, rd = mix(rf, '#0a0a14', .5), rl = mix(rf, '#fff2c8', .3), post = '#5a3e26', pl = '#8a6040', H = 30;
  put(base, () => { /* the shade under the roof falls on what stands there */ f('rgba(6,8,14,.22)', X + 1, base - 18, w - 2, 18);
    for (const px0 of [X + 1, X + w - 4, X + Math.round(w / 2) - 1]) { if (w < 50 && px0 === X + Math.round(w / 2) - 1) continue; f('#1a1008', px0, base - H + 8, 3, H - 8); f(post, px0 + .5, base - H + 9, 2, H - 9); f(pl, px0 + .5, base - H + 9, TK > 1 ? FQ : 1, H - 9); }
    /* a pitched roof seen from the front at a slant: back slope, ridge, the near slope and its eave */
    f(rd, X - 3, base - H, w + 6, 11); f(mix(rf, '#0a0a14', .2), X - 2, base - H + 1, w + 4, 4); f(rl, X - 2, base - H, w + 4, 1);
    f(rf, X - 3, base - H + 5, w + 6, 5); for (let q = X - 2; q < X + w + 3; q += 3) f(rl, q, base - H + 5, 1, 1); for (let q = X - 1; q < X + w + 3; q += 4) f(rd, q, base - H + 7, FQ * (TK > 1 ? 1 : 2), 3);
    f(rd, X - 3, base - H + 10, w + 6, 1); f('#1a1008', X - 2, base - H + 11, w + 4, 1);
    if (goods) { /* where nothing stood before: a trestle of produce and a couple of crates */ const tx = X + Math.round(w / 2) - 9, ty = base - 8;
      f('#1a1008', tx - 1, ty - 1, 20, 5); f('#8a6040', tx, ty, 18, 2); f('#a87a50', tx, ty, 18, TK > 1 ? FQ : 1); f('#5a3e26', tx + 1, ty + 2, 1, 6); f('#5a3e26', tx + 16, ty + 2, 1, 6);
      for (let i = 0; i < 6; i++) f(['#c84a3a', '#e0b040', '#6aa04a', '#d87a3a', '#a8c050', '#c84a3a'][i], tx + 1 + i * 3, ty - 1, 2, 1);
      for (const [cx2, cw] of [[X + 4, 7], [X + w - 11, 7]]) { f('#1a1008', cx2 - 1, base - 7, cw + 2, 7); f('#9a7048', cx2, base - 6, cw, 5); f('#6a4a2c', cx2, base - 4, cw, TK > 1 ? FQ : 1); f('#c8a070', cx2, base - 6, cw, TK > 1 ? FQ : 1); } } });
  K.META.homes.push([X, base, w, H, false]); };
const stand = (K, P, imp, sites) => { const at = (D.TOWN_IMPROVE && D.TOWN_IMPROVE.at[K.town]) || {};
  K.streets = streets(K, P);
  if (imp.includes('lamps') && px().lamp) for (const [lx, ly] of lampsBetween(K, P, sites)) { K.put(ly, () => K.blit(px().lamp(K.T.lamp), lx - 4, ly - 19)); K.META.lamps.push([lx + 1, ly - 15, K.T.lamp]); }
  if (imp.includes('well') && at.well) (K.T.fen ? well : fountain)(K, at.well[0], at.well[1]);
  if (imp.includes('hall') && at.hall) hall(K, at.hall[0], at.hall[1], at.hall[2], !!at.hall[3]); };
A.TOWN_IMP_ART = { ground, place, stand, streets };
})();
