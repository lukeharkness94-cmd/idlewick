/* Idlewick pixel art: polished batch 4 (docs/creature-polish.md; owner, 5 Dec 2026: direction A, "go for this style on
   every single animal, creature and animated thing"): the people. The quest givers' portraits (js/folk.js), the
   shopkeepers (js/life.js), the townsfolk chibis and the quest givers walking in town (js/town_scene.js A.townFolk) and
   the opening's cast (Wren and the townsfolk in js/intro.js, the pigeon in js/opening_art.js) are drawn here, with the
   bosses' painter (A.BossPainter) and the polished kit (A.POLISH), and handed back to those files, which keep their
   sizes, frames, cache keys and behaviour.

   The style, as the bandit exemplar (js/pixel_polish_0.js): big-head chibis with two-pixel eyes, a soft sphere light
   from the top left over the face, hair and clothes (a one-pixel checker where two light steps meet), five-step ramps
   with cool shadows and warm lights, each silhouette outlined in its material's darkest colour, a contact shadow where
   a head, a beard or an arm meets what is behind it, then the face on top: eyes with a catch-light up and to the left,
   brows, a lit nose, a mouth. Everything is drawn in logical pixels on a painter K times finer (the detail it is shown
   at), so one art pixel is one design px everywhere; at K = 1 the eyes are the old 2 x 2 (portraits) or 1 x 1 (town)
   pixels. Original pixel art drawn in code; no Math.random.

   A.PEOPLE:
     painter(w, h, k)        a BossPainter of logical w x h at k times the detail (whatever A.atScale is doing around it)
     bust(look, fr, k, o)    a quest giver's portrait (32 x 32): look as js/folk.js D.FOLK[].look; fr { blink, breathe,
                             eager, gaze: 'down' | 'side', arms: 'rest' | 'polish' | 'wave' } (the keepers use gaze and
                             arms); o.slope narrows the shoulders (a keeper behind a counter)
     folk(look, frame, dir, k)   a townsperson (11 x 15): look as js/town_scene.js folkLook / the givers' look; frame 0, 1,
                             'cheer', 'wave', 'wave2'; dir 1 right, -1 left, 0 facing you
     keeperLook(K, skins, hairs) a shopkeeper's look (js/life_rules.js KEEPERS) in the portrait's terms
     pigeon(s, frame)        the opening's pigeon on the belfry roof (11 x 9 Spr from the town painter) */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K || !A.BossPainter || !A.HAND) return;
const P = A.BossPainter, { tube, relight, contact, grain, fe, stroke, soft, hash } = K, mat = A.HAND.mat;
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const p = hx(a), q = hx(b); return toHex(p.map((v, i) => v + (q[i] - v) * t)); };
const cool = (c, t) => mix(c, '#1a1838', t), warm = (c, t) => mix(c, '#fff2c8', t);

/* a painter at k times the detail, whatever the scale around the call */
const painter = (w, h, k = 1) => { let s = null; const was = A.scaleNow ? A.scaleNow() : 1, kk = Math.max(1, Math.round(k));
  if (A.atScale && kk !== was) A.atScale(kk / was, () => { s = new P(w, h); return s; }); else s = new P(w, h); return s; };
/* skin: [light, mid, shadow] (js/folk.js SKIN) or one colour, as a five-step ramp: a warm highlight, the light tone as
   the base, the mid tone in shadow and the deep tone mixed with ink for the outline */
const SKIN3 = { fair: ['#f2c9a0', '#d9a77c', '#b9825c'], light: ['#e8b98e', '#cc9a70', '#a87650'], tan: ['#c98e5e', '#a87048', '#84553a'], brown: ['#9a6640', '#7c4f30', '#5e3a24'], deep: ['#6e4428', '#56331d', '#3e2414'], pale: ['#e6dccf', '#c8bcac', '#a89a88'], dwarf: ['#e0a882', '#c48a64', '#a06a48'] };
const tones = sk => Array.isArray(sk) ? sk : SKIN3[sk] || (typeof sk === 'string' && sk[0] === '#' ? [sk, cool(sk, .22), cool(sk, .42)] : SKIN3.light);
const skinMat = (s, t) => s.mat([mix(t[2], '#120a14', .55), t[1], t[0], warm(t[0], .26), warm(t[0], .5)]);
/* modelled light (pass 3; the same kit as js/pixel_polish_6.js): one light from the top left and a little toward the
   viewer, each mass lit as its own volume in plane steps, a core shadow on its lower right with a one-pixel band of
   reflected light at the rim, and occlusion (under the chin, in the eye sockets, beside the nose) in the shadow step */
const LT = (() => { const v = [-.55, -.64, .54], n = Math.hypot(...v); return v.map(c => c / n); })();
const stepOf = (dot, o) => { let st = dot > (o.hi || .93) ? 4 : dot > .56 ? 3 : dot > .12 ? 2 : 1; if (o.max) st = Math.min(st, o.max); if (o.min) st = Math.max(st, o.min); return st; };
const onOf = on => (Array.isArray(on) ? on : [on]);
const vol = (s, on, cx, cy, rx, ry, o = {}) => { const M = onOf(on), g = o.grow || 1.12, rim = o.rim == null ? 1.1 : o.rim, mn = Math.min(rx, ry);
  A.fineEach(s, cx - rx * g - 1, cy - ry * g - 1, cx + rx * g + 1, cy + ry * g + 1, (px, py, X, Y) => { const i = Y * s.W + X; if (!M.includes(s.m[i]) || !(s.l[i] > 0)) return;
    if (o.box && (px < o.box[0] || py < o.box[1] || px > o.box[2] || py > o.box[3])) return;
    let nx = (px - cx) / rx, ny = (py - cy) / ry; const d = Math.hypot(nx, ny); if (d > g) return; if (d > .985) { nx *= .985 / d; ny *= .985 / d; }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), dot = nx * LT[0] + ny * LT[1] + nz * LT[2]; let st = stepOf(dot, o);
    if (st === 1 && rim > 0 && (1 - Math.min(d, 1)) * mn < rim && nx * .55 + ny * .85 > .25) st = 2;
    if (o.far && st > 2) st--; s.l[i] = st; }); };
const occ = (s, on, f, box, lv = 1) => { const M = onOf(on); A.fineEach(s, box[0], box[1], box[2], box[3], (px, py, X, Y) => { const i = Y * s.W + X; if (M.includes(s.m[i]) && s.l[i] > lv && f(px, py)) s.l[i] = lv; }); };
const castUnder = (s, on, cx, cy, rx, ry, d = 1.8, lv = 1, w = .85) => occ(s, on, (px, py) => { const q = (px - cx) / (rx * w); if (Math.abs(q) >= 1) return false; const edge = cy + ry * Math.sqrt(Math.max(0, 1 - ((px - cx) / rx) ** 2)); return py > edge && py < edge + d * (1 - q * q * .6); }, [cx - rx, cy, cx + rx, cy + ry + d + 1], lv);
const hot = (s, on, x, y, rx = .8, ry = .6) => { const M = onOf(on); A.fineEach(s, x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (px, py, X, Y) => { const i = Y * s.W + X; if (M.includes(s.m[i]) && s.l[i] > 0 && ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 <= 1) s.l[i] = 4; }); };

/* ======================= the portrait (32 x 32) ======================= */
/* head centre (16, 16.5), 14 x 16; eyes centred on (13, 16) and (19, 16); mouth on row 21.5; shoulders from row 24 */
const FX = 16, FY = 16.5, RX = 7.1, RY = 8.1;
const inFace = (x, y) => ((x - FX) / RX) ** 2 + ((y - FY) / RY) ** 2 <= 1;
const bust = (L, fr = {}, k = 1, o = {}) => { const s = painter(32, 32, k);
  const t = tones(L.skin), sk = skinMat(s, t), [hc, hs] = L.hair || ['#5a3a20', 'short'], up = fr.breathe ? 1 : 0, slope = o.slope || 1.3;
  const hair = mat(s, hc, { lo: .3 }), hairD = mat(s, cool(hc, .28)), cl = mat(s, L.clothes || '#5a4a3a', { lo: .36 });
  const [hk, hcol] = L.hat || [], hat = hk ? mat(s, hcol || '#5a4a3a', { lo: .34 }) : null, hood = hk === 'hood' || hk === 'cowl' || hk === 'coif';
  /* the hood falls behind the head and over the shoulders, so it is drawn first */
  if (hood) { const hd = mat(s, cool(hcol, .18)); s.ell(FX, 16, hk === 'coif' ? 8.6 : 10.2, hk === 'coif' ? 10 : 12, hd); relight(s, hd, 11, 9, 13, 15); }
  /* long hair behind the face */
  if (['long', 'braids', 'wild'].includes(hs) && !hood) { s.poly([[8.4, 10], [23.6, 10], [24.2, hs === 'long' ? 27.5 : 24], [21, hs === 'long' ? 28 : 25], [11, hs === 'long' ? 28 : 25], [7.8, hs === 'long' ? 27.5 : 24]], hairD);
    relight(s, hairD, 11, 12, 12, 16, { max: 2 });
 }
  /* shoulders and chest: one rounded mass, lit as a volume from the top left */
  const top = 24 - up, sh = y => 7 + (y - top) * slope;
  s.poly([[FX - 5, top - .5], [FX + 5, top - .5], [FX + sh(32) + 1, 33], [FX - sh(32) - 1, 33]], cl); s.ell(FX - 6, top + 2.6, 4.2, 3, cl); s.ell(FX + 6, top + 2.6, 4.2, 3, cl);
  relight(s, cl, 9, top + 1, 15, 10, { max: 3 }); const under = [cl];
  if (L.apron) { const ap = mat(s, L.apron, { lo: .3 }); under.push(ap); s.poly([[12, top + 2], [20, top + 2], [21, 33], [11, 33]], ap); s.edges(ap); stroke(s, 11.5, top + 2.2, 9.5, top + .6, cool(L.apron, .4), .35); stroke(s, 20.5, top + 2.2, 22.5, top + .6, cool(L.apron, .4), .35); }
  if (L.shawl) { const sw = mat(s, L.shawl, { lo: .32 }); under.push(sw); s.poly([[FX - 8, top - .2], [FX + 8, top - .2], [FX + sh(top + 5) + 1, top + 5], [FX + 2, top + 6.5], [FX, top + 8], [FX - 2, top + 6.5], [FX - sh(top + 5) - 1, top + 5]], sw); relight(s, sw, 9, top, 14, 8); contact(s, sw, cl, 1); }
  if (hood) { /* the hood's mantle over the shoulders */ const hm = mat(s, hcol, { lo: .34 }); under.push(hm); s.poly([[FX - 8.5, top - 2], [FX + 8.5, top - 2], [FX + 11, top + 3.2], [FX, top + 4.6], [FX - 11, top + 3.2]], hm); relight(s, hm, 10, top - 2, 14, 7, { max: 3 }); contact(s, hm, cl, 1); }
  if (L.tape) { const tp = s.mat(['#6a4a10', '#c89a28', '#e8c040', '#f4d870', '#fff0b0']); tube(s, [[9.5, top + 1.2], [13, top + 2], [16, top + 3.4], [19.5, top + 2.4]], .6, .6, tp, { flat: 2 }); for (let i = 0; i < 4; i++) fe(s, 10.8 + i * 2.6, top + 1.6 + (i > 1 ? 1 : .4), .2, .3, '#6a4a10'); }
  if (hs === 'braids' && !hood) for (const bx of [8, 24]) { tube(s, [[bx, 19], [bx - (bx < 16 ? .4 : -.4), 30.4]], 1.4, 1.1, hair); grain(s, hair, (x, y, l, fx, fy) => (Math.abs(fx + .5 - bx) < 2 && fy > 19 ? (Math.floor(fy * .75) % 2 ? 1 : 3) : null)); }
  /* arms (the keepers): resting at the sides, in to a mug at the chest, or one up in a wave */
  const arms = fr.arms, armM = arms ? mat(s, L.clothes || '#5a4a3a', { lo: .42 }) : null;
  if (arms === 'rest') { tube(s, [[FX - 9, top + 2], [FX - 10.4, top + 6.4]], 2.1, 1.9, armM); tube(s, [[FX + 9, top + 2], [FX + 10.4, top + 6.4]], 2.1, 1.9, armM); s.ell(FX - 10.2, top + 7, 1.7, 1.4, sk); s.ell(FX + 10.2, top + 7, 1.7, 1.4, sk); }
  /* the neck, in the head's shadow */
  s.rect(13, 21, 6, 4 - up, sk); grain(s, sk, (x, y, l, fx, fy) => (fy >= 21 && fy < 25 - up ? (fx < 13.5 ? 2 : 1) : null));
  /* the ears and the face, one soft sphere lit from the top left */
  s.ell(8.9, 16.8, 1.5, 2, sk); s.ell(23.1, 16.8, 1.5, 2, sk);
  s.ell(FX, FY, RX, RY, sk); s.ell(FX, 21.2, 5, 3.6, sk);
  lite(s, sk, 14, 14, 9.4, 10.6, { max: 3 });
  /* the head modelled as a sphere. At 2x and up: one clean base tone, a single shadow step in a crescent down the right
     and under the jaw that follows the head's curve (the face's own outline moved up and left: where the moved outline
     no longer covers, the form has turned from the light), a warm highlight on the left cheekbone and a small shadow
     beside the nose. At 1x the plain sphere in two steps. The ears sit a step back, dark inside; the neck is in the
     chin's shadow. */
  const inHead = (x, y) => inFace(x, y) || ((x - FX) / 5) ** 2 + ((y - 21.2) / 3.6) ** 2 <= 1;
  if (s.K > 1) A.fineEach(s, 6, 7, 26, 25.2, (px, py, X, Y) => { const i = Y * s.W + X; if (s.m[i] !== sk || !(s.l[i] > 0) || !inHead(px, py)) return;
    s.l[i] = inHead(px + 1.25, py + .95) ? 2 : 1;
    if (((px - 11.6) / 1.9) ** 2 + ((py - 17.9) / 1.05) ** 2 <= 1 || ((px - 13.2) / 2.6) ** 2 + ((py - 12.6) / .8) ** 2 <= 1) s.l[i] = 3; });
  else vol(s, sk, FX, FY - .2, RX + .3, RY + .5, { max: 3, min: 2, grow: 1.02, box: [0, 0, 32, 25] });
  for (const ex of [8.9, 23.1]) { vol(s, sk, ex, 16.8, 1.5, 2, { max: 3, far: true, grow: 1.3, box: ex < FX ? [0, 13, 10.2, 20] : [21.8, 13, 32, 20] }); occ(s, sk, (px, py) => Math.abs(px - ex) < .5 && Math.abs(py - 17) < .9, [ex - 1, 15.6, ex + 1, 18.4]); }
  occ(s, sk, (px, py) => py < 25.2 && !inHead(px, py), [12, 20, 20, 25.2]);
  if (s.K > 1) occ(s, sk, (px, py) => (px > 16.5 && px < 17.3 && py > 17.8 && py < 19.3) || (Math.abs(px - 16.3) < .9 && py > 19.3 && py < 19.9), [15, 17, 18, 20.2]);
  contact(s, sk, cl, 1); grain(s, sk, (x, y, l, fx, fy) => (fy > 22.6 && Math.abs(fx + .5 - FX) < 3.4 && !inFace(fx + .5, fy - .6) ? 1 : null)); /* under the chin */
  /* hair on top: a lit cap with a parted fringe, strands one step darker */
  const strands = (box, seed) => s.K === 1 ? null : grain(s, hair, (x, y, l, fx, fy) => { if (l === 0 || fx < box[0] || fx > box[2] || fy < box[1] || fy > box[3]) return null; const u = Math.floor((fx + .5) * 2.1 + fy * .55); return hash(u, seed) < .22 ? Math.max(1, l - 1) : null; });
  if (['short', 'braids', 'long', 'bun', 'wild'].includes(hs) && !hood && !(hk && ['chef', 'helmet', 'horned', 'plume', 'minecap', 'cap', 'wool', 'kerchief'].includes(hk) && hs === 'short')) {
    s.poly([[8.4, 15.6], [8, 11.2], [9.6, 8], [12.6, 6.4], [16, 5.9], [19.6, 6.4], [22.4, 8], [24, 11.2], [23.6, 15.6], [22.2, 12.2], [20.6, 11.2], [18.6, 11.6], [17, 10.4], [15, 11.8], [12.8, 11], [11, 12], [9.6, 13]], hair);
    lite(s, hair, 12.4, 8, 10, 8); vol(s, hair, FX, 11.4, 8.6, 6.6, { grow: 1.1, max: 3, far: true, min: s.K === 1 ? 2 : 1, box: [0, 0, 32, 16] }); strands([8, 5, 24, 13], 3);
    if (hs === 'bun') { s.ell(16, 4.8, 3.2, 2.8, hair); vol(s, hair, 16, 4.8, 3.2, 2.8, { grow: 1.2, max: 3, far: true, box: [0, 0, 32, 6.6] }); }
    if (hs === 'wild') for (let i = 0; i < 9; i++) { const x = 7.4 + i * 2.15, y = 7.4 + ((i * 5) % 3) - (i > 1 && i < 7 ? 1.4 : 0); tube(s, [[x + .6, y + 3], [x - .2 + (i % 2) * .8, y - .6]], 1.1, .5, hair); }
    if (hs === 'long' || hs === 'braids') { tube(s, [[8.6, 12], [8.4, 21]], 1.3, 1.1, hair); tube(s, [[23.4, 12], [23.6, 21]], 1.3, 1.1, hairD); }
    contact(s, hair, sk, 1); occ(s, sk, (px, py) => py < 13.2 && inFace(px, py + .6), [8, 10, 24, 14]); }
  else if (hs === 'short' && hk && !hood) { s.poly([[8.4, 15.4], [8.2, 11], [23.8, 11], [23.6, 15.4], [22.6, 12.6], [9.4, 12.6]], hair); lite(s, hair, 12, 9, 10, 7, { max: 3 }); }
  if (hs === 'bald' && !hood) { s.ell(9.2, 14.6, 1.4, 2.6, hair); s.ell(22.8, 14.6, 1.4, 2.6, hairD); }
  if (hs === 'tonsure' && !hood) { tube(s, [[8.8, 15], [9.8, 10.8], [13, 9.4], [19, 9.4], [22.2, 10.8], [23.2, 15]], 1.4, 1.4, hair); strands([8, 8, 24, 16], 5); }
  /* beards */
  if (L.beard) { const [bc, bs] = L.beard, bm = mat(s, bc, { lo: .32 });
    if (bs === 'moustache') { s.poly([[12.4, 20.6], [15.2, 19.6], [16.8, 19.6], [19.6, 20.6], [20.4, 22.2], [18.4, 21.2], [16, 20.8], [13.6, 21.2], [11.6, 22.2]], bm); relight(s, bm, 14, 19.6, 5, 2.6); }
    if (bs === 'stubble') { const st = s.mat([cool(bc, .5), mix(t[1], bc, .55), mix(t[1], bc, .4), mix(t[0], bc, .35), mix(t[0], bc, .2)]); A.fineEach(s, 8, 18.6, 24, 25.6, (px, py, X, Y) => { if (s.gf(X, Y) !== sk || s.l[Y * s.W + X] === 0 || !(inFace(px, py) || py > 21)) return; if (s.K === 1) { if (py > 22.4 || (py > 19.6 && Math.abs(px - 16) > 5.4)) s.sf(X, Y, st, 3); return; } if ((Math.floor(px * 2) + Math.floor(py * 2)) % 2 && !(py > 20.8 && py < 22.4 && Math.abs(px - 16) < 2.2)) s.sf(X, Y, st, px < 14 ? 2 : 1); }); }
    if (['short', 'full', 'long', 'braided'].includes(bs)) { const end = bs === 'short' ? 24.6 : bs === 'full' ? 27.6 : 30.6, w = bs === 'short' ? 4.6 : 5.6;
      s.poly([[8.8, 16.4], [10.4, 19.6], [13.4, 20.4], [18.6, 20.4], [21.6, 19.6], [23.2, 16.4], [23.2, 20], [FX + w, end - 3], [FX + 1.4, end], [FX - 1.4, end], [FX - w, end - 3], [8.8, 20]], bm);
      s.poly([[12.6, 19.6], [15.4, 18.8], [16.6, 18.8], [19.4, 19.6], [20.4, 21.4], [17.6, 20.6], [14.4, 20.6], [11.6, 21.4]], bm);
      lite(s, bm, 13, 18, 10, 11, { max: 3, min: 1 }); grain(s, bm, (x, y, l, fx, fy) => (l > 0 && s.K > 1 && fy > 21 && hash(Math.floor((fx + .5) * 2.4), Math.floor(fy * .8)) < .3 ? Math.max(1, l - 1) : null)); contact(s, bm, sk, 1);
      if (bs === 'braided') for (const bx of [14.4, 17.6]) { tube(s, [[bx, end - 4], [bx, end + 1.6]], .9, .8, bm); grain(s, bm, (x, y, l, fx, fy) => (Math.abs(fx + .5 - bx) < 1 && fy > end - 4 && Math.floor(fy * 1.4) % 2 ? 1 : null)); } } }
  /* headwear */
  if (hk) { const h2 = hat;
    const dome = (y0, y1, o2 = {}) => { s.poly([[8.4, y1], [8, (y0 + y1) / 2 + .6], [9.8, y0 + 1.4], [13, y0], [19, y0], [22.2, y0 + 1.4], [24, (y0 + y1) / 2 + .6], [23.6, y1]], h2); lite(s, h2, 12.6, y0 + 1.6, 10.4, (y1 - y0) + 2, { max: o2.max || 4 }); vol(s, h2, FX, y1, 8.4, (y1 - y0) + .6, { grow: 1.06, far: true, max: Math.min(3, o2.max || 4), min: s.K === 1 ? 2 : 1, box: [0, 0, 32, y1 + .2] }); occ(s, sk, (px, py) => py < y1 + 1.1 && inFace(px, py), [8, y1 - 1, 24, y1 + 1.4]); };
    if (k_in(hk, 'cap', 'wool', 'beret', 'kerchief')) { dome(5.2, 11.4); if (hk === 'cap') { s.poly([[6.6, 10.6], [25.4, 10.6], [24.6, 12], [7.4, 12]], h2); s.edges(h2); } if (hk === 'wool') { s.ell(16, 4.4, 2.2, 1.8, h2); grain(s, h2, (x, y, l, fx, fy) => (fy > 9.6 && fy < 11.6 && Math.floor(fx * 2) % 2 ? 1 : null)); }
      if (hk === 'beret') { s.ell(19.4, 6, 5.6, 2.4, h2); s.ell(23.6, 7.2, 1.6, 1.2, h2); relight(s, h2, 13, 5, 13, 6); }
      if (hk === 'kerchief') { s.poly([[22, 11], [25.6, 12], [25.2, 15.6], [23.2, 14.6]], h2); relight(s, h2, 14, 6, 12, 8); for (let x = 10; x < 23; x += 3) fe(s, x, 8.4 + (x % 2) * .6, .45, .45, warm(hcol, .5)); } }
    if (hk === 'minecap') { dome(4, 11.4); s.poly([[6.6, 10.6], [25.4, 10.6], [24.6, 12], [7.4, 12]], h2); s.edges(h2); s.ell(16, 6.6, 2.2, 1.8, s.mat(['#6a4a10', '#c89a28', '#e8c040', '#f4d870', '#fff4c0'])); fe(s, 16, 6.6, 1.3, 1, '#fff6c8'); fe(s, 15.4, 6.1, .5, .4, '#ffffff'); }
    if (hk === 'helmet' || hk === 'horned' || hk === 'plume') { dome(3.8, 12.2); s.poly([[7.6, 11.4], [24.4, 11.4], [24, 12.8], [8, 12.8]], h2); s.edges(h2); s.rect(15, 12, 2, 5, h2); grain(s, h2, (x, y, l, fx, fy) => (fy >= 12 && fy < 17 && fx >= 14.5 && fx < 17 ? (fx < 15.6 ? 3 : 1) : null));
      if (hk === 'horned') { const hn = mat(s, '#e8e0c8', { lo: .3 }); tube(s, [[8, 9.6], [5.4, 7.6], [4.6, 4.6], [5.2, 2.6]], 1.3, .45, hn); tube(s, [[24, 9.6], [26.6, 7.6], [27.4, 4.6], [26.8, 2.6]], 1.3, .45, hn); grain(s, hn, (x, y, l, fx, fy) => (Math.floor(fy * 1.3) % 2 ? Math.max(1, l - 1) : null)); }
      if (hk === 'plume') { const pl = mat(s, '#d83a2a', { lo: .3 }); tube(s, [[16, 4], [18, 1.6], [21.6, .8], [24.4, 2.4]], 1.6, .7, pl); } }
    if (hk === 'chef') { const wh = s.mat(['#8a8478', '#d8d0c4', '#f4f0e8', '#fffaf2', '#ffffff']); s.ell(12.6, 4.2, 4.4, 3.4, wh); s.ell(19.4, 4.2, 4.4, 3.4, wh); s.ell(16, 3, 4.6, 3.2, wh); s.rect(8.6, 5.6, 14.8, 5, wh); relight(s, wh, 12, 2, 12, 8, { min: 2 }); s.rect(8.4, 9, 15.2, 1.4, wh, { flat: 1 }); grain(s, wh, (x, y, l, fx, fy) => (fy > 5 && fy < 9 && Math.abs(((fx + .5) % 3.4) - 1.7) < .25 ? Math.max(1, l - 1) : null)); }
    if (hk === 'tricorn') { s.poly([[4, 9.6], [9, 7.2], [16, 8.2], [23, 7.2], [28, 9.6], [24, 11], [16, 10.2], [8, 11]], h2); s.edges(h2); s.poly([[9.4, 8], [11, 2.6], [21, 2.6], [22.6, 8]], h2); relight(s, h2, 12, 3, 12, 8, { max: 3 }); stroke(s, 10.6, 5.6, 21.4, 5.6, '#d8b040', .45); fe(s, 16, 5.6, .9, .7, '#f0d060'); }
    if (hk === 'brim') { s.poly([[3.6, 10], [9, 8.4], [23, 8.4], [28.4, 10], [24, 11.4], [8, 11.4]], h2); s.edges(h2); s.poly([[10, 8.8], [10.6, 3.6], [21.4, 3.6], [22, 8.8]], h2); relight(s, h2, 12, 3.6, 11, 7, { max: 3 }); stroke(s, 10.4, 7.6, 21.6, 7.6, cool(hcol, .5), .5); }
    if (hk === 'circlet') { const mt = mat(s, hcol, { lo: .3 }); tube(s, [[8.6, 11.2], [12, 10.2], [16, 9.9], [20, 10.2], [23.4, 11.2]], .55, .55, mt); fe(s, 16, 9.8, .9, 1, L.glow || '#b88af8'); fe(s, 15.7, 9.5, .3, .3, '#ffffff'); } }
  if (hood) { /* the hood's brim over the forehead and down the cheeks */ const hb = mat(s, hcol, { lo: .3 }); A.fineEach(s, 4, 3, 28, 22, (px, py, X, Y) => { const out = ((px - FX) / (hk === 'coif' ? 8.6 : 9.8)) ** 2 + ((py - 15.6) / (hk === 'coif' ? 9.6 : 11.4)) ** 2 <= 1, inn = ((px - FX) / 6.6) ** 2 + ((py - 16.8) / 7.4) ** 2 <= 1; if (out && !inn && py < 21.6) s.sf(X, Y, hb, 2); });
    if (hs !== 'bald') { s.poly([[9.6, 13.4], [10.6, 10.4], [13, 9.2], [16, 8.9], [19, 9.2], [21.4, 10.4], [22.4, 13.4], [20.4, 11.6], [18.4, 11.2], [16.6, 12], [14.6, 11.2], [12.2, 11.8]], hair);
      if (['long', 'braids', 'wild'].includes(hs)) { tube(s, [[10, 12], [9.8, 20.6]], 1.2, 1, hair); tube(s, [[22, 12], [22.2, 20.6]], 1.2, 1, hairD); } lite(s, hair, 12, 9, 10, 10, { max: 3 }); contact(s, hair, sk, 1); }
    lite(s, hb, 12, 7, 11, 12); if (hk === 'coif') { s.poly([[10, 21], [22, 21], [21, 23.4], [11, 23.4]], hb); s.edges(hb); } contact(s, sk, hb, 1); }
  /* the selective outline, then the face on top; at 1x (small lists) the texture is tidied away first */
  if (s.K === 1) tidy(s);
  s.outline();
  const ink = L.glow || '#1e1610', lidC = t[2], gaze = fr.gaze, gx = gaze === 'side' ? .7 : 0, gy = gaze === 'down' ? .5 : 0, KF = s.K;
  /* one fine pixel (or a 2 x 2 at 4x and up) at a logical point, for the catch-lights and nostrils */
  const dot = (x, y, c, n = KF >= 4 ? 2 : 1) => { const X = Math.floor(x * KF), Y = Math.floor(y * KF); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) s.ff(X + i, Y + j, c); };
  const lash = mix(t[2], '#120a14', .62), IRIS = ['#3a2a1e', '#5e4632', '#8a6a48'], storybook = s.K > 1 && !L.glow;
  /* the storybook eye (the hero's face, js/pixel_hero_fine.js FACE_DRAFT.A, owner 18 Dec 2026), at 2x and up: a white,
     a warm brown iris lit at its foot, a pupil, a catch-light up and to the left and a softer one low on the far side,
     the upper lid in a dark line with a flick at the outer corner and a lower lid in the skin's shadow */
  for (const ex of [13, 19]) { if (s.K === 1 && !fr.blink) { eye1(s, ex, gx, gy, ink, L.glow); continue; }
    if (fr.blink) { stroke(s, ex - 1.2, 16.4, ex + 1.2, 16.4, storybook ? lash : lidC, .3); stroke(s, ex - 1.3, 16.1, ex - 1, 16.4, lidC, .25); if (storybook) stroke(s, ex - .9, 17, ex + .9, 17, t[1], .2); continue; }
    if (!storybook) { if (!L.glow) fe(s, ex + gx * .3, 16, 1.25, 1.2, '#f4ece0');
      fe(s, ex + gx, 16 + gy, 1, 1.08, ink); fe(s, ex - .5 + gx, 15.5 + gy, .45, .45, L.glow ? '#fffbe0' : '#ffffff'); continue; }
    const out = ex < 16 ? -1 : 1, ix = ex + gx * .8, iy = 16.2 + gy * .6;
    fe(s, ex + gx * .2, 16.2, 1.4, 1.12, '#f4efe6');
    A.fineEach(s, ix - 1.2, iy - 1.2, ix + 1.2, iy + 1.2, (px, py, X, Y) => { const d = ((px - ix) / .85) ** 2 + ((py - iy) / 1.02) ** 2; if (d > 1 || py > 17.2 || py < 15.05) return; s.ff(X, Y, py < iy - .35 ? IRIS[0] : py > iy + .45 ? IRIS[2] : IRIS[1]); });
    fe(s, ix, iy - .05, .4, .5, ink);
    dot(ix - .55, iy - .6, '#ffffff'); if (!gy && s.K >= 3) dot(ix + .35, iy + .5, mix(IRIS[2], '#ffffff', .5), 1);
    stroke(s, ex - 1.4, 15.45, ex - .5, 15.02, lash, .24); stroke(s, ex - .5, 15.02, ex + .5, 15.02, lash, .24); stroke(s, ex + .5, 15.02, ex + 1.4, 15.45, lash, .24); stroke(s, ex + out * 1.4, 15.45, ex + out * 1.85, 15.1, lash, .2);
    stroke(s, ex - .9, 17.5, ex + .9, 17.5, mix(t[0], t[1], .7), .2); }
  /* brows: the hair's own dark, tapered from a full inner end to a fine tip that drops at the temple; up when eager */
  const bc = hs === 'bald' || hs === 'tonsure' ? t[2] : cool(hc, .4), by = fr.eager ? 12.4 : 13.3;
  if (s.K > 1) for (const sd of [-1, 1]) { const ix = 16 + sd * 1.6, mx = 16 + sd * 3.6, ox = 16 + sd * 5.3;
    stroke(s, ix, by + .3, mx, by - .1, bc, .42); stroke(s, mx, by - .1, ox, by + .55, bc, .24); }
  else { stroke(s, 10.8, by + .5, 12.6, by - .1, bc, .5); stroke(s, 12.6, by - .1, 14.6, by + .3, bc, .5); stroke(s, 17.4, by + .3, 19.4, by - .1, bc, .5); stroke(s, 19.4, by - .1, 21.2, by + .5, bc, .5); }
  if (gaze === 'down') { stroke(s, 11.6, 15, 14.4, 15, t[1], .45); stroke(s, 17.6, 15, 20.4, 15, t[1], .45); } /* lids lowered over the eyes */
  /* the nose: at 2x and up a lit bridge down its left, the shadow down its right and under the tip, two nostrils; at 1x
     the old line and tip */
  if (s.K > 1) { stroke(s, 15.75, 17.1, 15.75, 18.7, warm(t[0], .45), .2); stroke(s, 16.55, 17.3, 16.6, 18.9, t[1], .2); fe(s, 16.1, 19.45, .85, .32, t[1]);
    dot(15.2, 19.3, t[2]); dot(16.6, 19.3, t[2]); }
  else { stroke(s, 16.2, 17.2, 16.4, 18.8, t[1], .35); fe(s, 16, 19.4, 1, .4, t[2]); }
  /* the mouth: at 2x and up a small smile (corners a touch up), a lit lower lip with a highlight under it */
  if (L.grin) { s.K > 1 ? A.fineEach(s, 13, 21, 19.2, 23, (px, py, X, Y) => { const d = ((px - 16) / 3) ** 2 + ((py - 21.4) / 1.4) ** 2; if (d <= 1 && py >= 21) s.ff(X, Y, py < 21.8 ? '#f4ece0' : '#7a2a24'); }) : (stroke(s, 13.5, 21.5, 18.5, 21.5, '#7a2a24', .5), stroke(s, 14.5, 21.5, 17.5, 21.5, '#f4ece0', .5)); if (s.K > 1) stroke(s, 14.6, 22.85, 17.4, 22.85, warm(t[0], .3), .18); }
  else if (s.K > 1) { const m = mix(t[2], '#8a3a30', .5); stroke(s, 14.7, 21.6, 17.3, 21.6, m, .22); stroke(s, 13.9, 21.25, 14.7, 21.6, m, .2); stroke(s, 17.3, 21.6, 18.1, 21.25, m, .2);
    stroke(s, 15.1, 22.2, 16.9, 22.2, mix(t[0], '#c0505a', .35), .24); stroke(s, 15.5, 22.75, 16.5, 22.75, warm(t[0], .4), .16); fe(s, 16, 21.05, .5, .2, t[1]); }
  else { stroke(s, 14.2, 21.6, 17.8, 21.6, '#8a4434', .5); }
  if (fr.eager && !L.grin) { fe(s, 13.6, 21, .45, .45, '#8a4434'); fe(s, 18.4, 21, .45, .45, '#8a4434'); }
  const onSkin = (cx, cy, rx, ry, c) => A.fineEach(s, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (px, py, X, Y) => { if (((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1 && s.gf(X, Y) === sk && !s.fixed.has(Y * s.W + X)) s.ff(X, Y, c); });
  if (L.rosy) { onSkin(11, 19, 1.3, .7, mix(t[0], '#e0506a', .3)); onSkin(21, 19, 1.3, .7, mix(t[0], '#d04a5a', .3)); }
  /* freckles: a few, on the lit cheek only */
  if (L.freckles) for (const [a, b] of s.K === 1 ? [[11.2, 18.6], [12.6, 19.6]] : [[10.8, 19.2], [12.4, 19.6], [11.6, 20.4]]) onSkin(a, b, .34, .34, mix(t[1], t[0], .35));
  /* the storybook's checker blush (none under a beard, a glow or at 1x) */
  if (s.K > 1 && !L.glow && !(L.beard && L.beard[1] !== 'moustache')) for (const cx of [10.9, 21.1]) A.fineEach(s, cx - 1.6, 18.2, cx + 1.6, 20.2, (px, py, X, Y) => { if (((px - cx) / 1.45) ** 2 + ((py - 19.2) / .75) ** 2 <= 1 && (X + Y) % 2 === 0 && s.gf(X, Y) === sk && !s.fixed.has(Y * s.W + X)) s.ff(X, Y, mix(t[0], '#e0506a', .32)); });
  if (L.old) { stroke(s, 11.2, 18, 12.8, 18.2, t[1], .3); stroke(s, 19.2, 18.2, 20.8, 18, t[1], .3); stroke(s, 12.4, 21.6, 12.8, 22.8, t[1], .28); stroke(s, 19.6, 21.6, 19.2, 22.8, t[1], .28); stroke(s, 13.4, 11.6, 18.6, 11.6, t[1], .22); }
  if (L.scar) stroke(s, 19.4, 12.2, 20.6, 17.2, '#a85a4a', .4);
  if (L.soot) { fe(s, 11, 19.8, 1.4, .6, '#5a4a40'); fe(s, 20.6, 12.8, .6, .5, '#5a4a40'); }
  if (L.ink) fe(s, 21, 20, 1, .5, '#2a3a6a');
  if (L.glasses) { const g = L.glasses; for (const ex of [13, 19]) A.fineEach(s, ex - 2.2, 13.6, ex + 2.2, 18.4, (px, py, X, Y) => { const d = Math.hypot((px - ex) / 2.05, (py - 16) / 2.05); if (d <= 1 && d > 1 - .45 / Math.max(1, s.K * .5)) s.ff(X, Y, g); });
    stroke(s, 15, 15.6, 17, 15.6, g, .4); if (s.K > 1) { fe(s, 12, 14.8, .35, .35, '#ffffff'); fe(s, 18, 14.8, .35, .35, '#ffffff'); } }
  if (L.earring) { fe(s, 23.3, 19, .6, .6, '#e8c040'); if (s.K > 1) fe(s, 23.1, 18.8, .25, .25, '#fff4c0'); }
  /* the keepers' working arms: in to a mug at the chest with a cloth turning round it, or one hand up in a wave */
  if (arms === 'polish' || arms === 'polish2') { const mug = s.mat(['#6a6058', '#b0a898', '#d8d0c0', '#ece6da', '#ffffff']), cloth = s.mat(['#8a7a5a', '#c8bc9c', '#e8e0c8', '#f6f0e0', '#ffffff']);
    tube(s, [[FX - 9, top + 2], [FX - 7, top + 6], [FX - 3.4, top + 5.6]], 2, 1.8, armM); tube(s, [[FX + 9, top + 2], [FX + 7, top + 6], [FX + 3.4, top + 5.6]], 2, 1.8, armM);
    s.rect(14, top + 2.6, 4.4, 4.6, mug); s.ell(18.8, top + 4.8, 1.2, 1.4, mug); relight(s, mug, 14.6, top + 3, 4, 4); s.ell(13, top + 5.4, 1.6, 1.4, sk); s.ell(19.4, top + 5.6, 1.6, 1.4, sk);
    if (arms === 'polish') s.poly([[13, top + 2], [16.6, top + 1.6], [17, top + 3.6], [13.4, top + 4]], cloth); else s.poly([[15.6, top + 4], [19.4, top + 3.8], [19.6, top + 6], [15.8, top + 6.2]], cloth); relight(s, cloth, 14, top + 2, 4, 4);
    for (const m of under.concat(armM)) contact(s, [mug, cloth, sk], m, 0); contact(s, armM, cl, 1); for (const m of under) contact(s, armM, m, 1);
    s.outline(); }
  if (arms === 'wave1' || arms === 'wave2') { const hxp = arms === 'wave1' ? 25.4 : 27.2; tube(s, [[FX - 9, top + 2], [FX - 10.4, top + 6.4]], 2.1, 1.9, armM); s.ell(FX - 10.2, top + 7, 1.7, 1.4, sk);
    tube(s, [[FX + 8.6, top + 1.6], [FX + 11.6, top - 2], [hxp - .6, top - 6.6]], 2.1, 1.8, armM); s.ell(hxp, top - 8.4, 1.8, 2.2, sk); s.rect(hxp - 1.6, top - 11, 1, 2.4, sk); s.rect(hxp - .4, top - 11.6, 1, 2.8, sk); s.rect(hxp + .8, top - 11, 1, 2.4, sk); for (const m of under) contact(s, armM, m, 0);
    s.outline(); }
  return s; };
const k_in = (v, ...a) => a.includes(v);
/* the light for a mass: the soft sphere with its one-pixel checker where the portrait is shown at 2x and up; at 1x (small
   lists) the plain sphere kept to the base tone and its light, so the face, hair and clothes read as clean shapes
   instead of a dither (the outline and the contact shadows still separate them) */
const lite = (s, m, cx, cy, rx, ry, o = {}) => (s.K === 1 ? relight(s, m, cx, cy, rx, ry, Object.assign({}, o, { min: Math.max(o.min || 0, 2) })) : soft(s, m, cx, cy, rx, ry, o));
/* the 1x portrait (small lists, 32 x 32 at one pixel a pixel): the soft light's checker, hair strands, beard grain and
   stubble read as noise there, so a lone pixel whose neighbours on three or four sides agree takes their material and
   light (worked in place, so a checker settles to one tone); anything touching its own kind and the outline are kept. Two pixels
   of detail and up are untouched. */
const tidy = s => { const W = s.W, H = s.H, key = i => s.m[i] == null || s.m[i] < 0 || s.l[i] === 0 ? null : s.m[i] * 8 + s.l[i];
  for (let pass = 0; pass < 2; pass++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, k = key(i); if (k == null || s.fixed.has(i)) continue;
    const n = [i - W, i + 1, i + W, i - 1].map(key), c = new Map(); for (const v of n) if (v != null && v !== k) c.set(v, (c.get(v) || 0) + 1);
    if (n.includes(k)) continue;
    for (const [v, q] of c) if (q >= 3) { s.m[i] = Math.floor(v / 8); s.l[i] = v % 8; break; } } };
/* the 1x eye: the house two-pixel eye, a catch-light over the dark and a white at the outer corner (a glowing eye keeps its colour) */
const eye1 = (s, ex, gx, gy, ink, glow) => { const x = Math.floor(ex - .5 + gx), y = Math.floor(15.5 + gy); s.ff(x, y, glow ? '#fffbe0' : '#ffffff'); s.ff(x + 1, y, ink); s.ff(x, y + 1, ink); s.ff(x + 1, y + 1, ink);
  if (!glow) s.ff(ex < 16 ? x - 1 : x + 2, y + 1, '#f4efe6'); }; /* the storybook's white at the outer corner (owner, 18 Dec 2026) */

/* ======================= a townsperson (11 x 15), seen from above at a slant ======================= */
/* feet on rows 12-13, the head (6.4 x 6) on rows 2-8, the body rows 8-11; dir 1 right, -1 left, 0 facing you */
const folk = (lk, frame = 0, dir = 0, k = 1) => { const s = painter(11, 15, k);
  const t = tones(lk.skin), sk = skinMat(s, t), hcol = lk.hair || '#3a2414', hr = mat(s, hcol, { lo: .3 }), cl = mat(s, lk.cloth || '#5e5e6a', { lo: .38 }), lg = mat(s, '#3a3038'), shoe = mat(s, '#2a2024');
  const KK0 = s.K, side = dir !== 0, F = frame === 1, cheer = frame === 'cheer', wave = frame === 'wave' || frame === 'wave2', d = dir || 1, cx = 5.5 + (side ? d * .2 : 0);
  const [hk, hc] = lk.hat || [], hat = hk ? mat(s, hc || '#5a4a3a', { lo: .34 }) : null, hs = lk.hs || 'short';
  /* legs in stride: the far leg in shadow */
  if (side) { const a = F ? -1 : 0, b = F ? 1 : 0; tube(s, [[cx - .4, 10.6], [cx - .6 + a * .9, 12.6]], .8, .75, lg); tube(s, [[cx + .4, 10.6], [cx + .6 + b * .9, 12.6]], .8, .75, lg); grain(s, lg, (x, y, l, fx) => (fx + .5 < cx ? 1 : null));
    s.ell(cx - .6 + a * .9 + d * .4, 13.2, 1.2, .7, shoe); s.ell(cx + .6 + b * .9 + d * .4, 13.2, 1.2, .7, shoe); }
  else { tube(s, [[4.6, 10.6], [4.6, F ? 12.2 : 12.6]], .8, .75, lg); tube(s, [[6.4, 10.6], [6.4, 12.6]], .8, .75, lg); s.ell(4.5, F ? 12.8 : 13.2, 1.05, .7, shoe); s.ell(6.5, 13.2, 1.05, .7, shoe); }
  /* body: a rounded smock, an apron or a shawl */
  s.poly([[cx - 2.4, 7.6], [cx + 2.4, 7.6], [cx + 3, 11.2], [cx - 3, 11.2]], cl); s.ell(cx, 8.6, 2.6, 1.4, cl); relight(s, cl, cx - 1.6, 7.8, 4.2, 4.4, { max: 3 });
  if (lk.apron) { const ap = mat(s, lk.apron, { lo: .3 }); side ? s.poly([[cx + d * .4, 8.8], [cx + d * 2.8, 8.8], [cx + d * 3, 11.2], [cx + d * .6, 11.2]], ap) : s.poly([[cx - 1.6, 9], [cx + 1.6, 9], [cx + 1.9, 11.2], [cx - 1.9, 11.2]], ap); s.edges(ap); }
  if (lk.shawl) { const sw = mat(s, lk.shawl, { lo: .3 }); s.poly([[cx - 2.8, 7.6], [cx + 2.8, 7.6], [cx + 2.4, 9.2], [cx, 9.9], [cx - 2.4, 9.2]], sw); relight(s, sw, cx - 1.4, 7.6, 4, 3); }
  /* arms */
  const arm = (pts, far) => { tube(s, pts, .75, .7, cl); const h = pts[pts.length - 1]; s.ell(h[0], h[1] + .3, .8, .75, sk); if (far) grain(s, cl, (x, y, l, fx, fy) => (Math.hypot(fx + .5 - h[0], fy + .5 - h[1]) < 1.6 ? 1 : null)); };
  if (cheer) { arm([[cx - 2.4, 8.4], [cx - 3.4, 6], [cx - 3.6, 4.2]]); arm([[cx + 2.4, 8.4], [cx + 3.4, 6], [cx + 3.6, 4.2]]); }
  else if (wave) { arm([[cx - 2.6, 8.4], [cx - 3, 10.4]]); frame === 'wave' ? arm([[cx + 2.6, 8.4], [cx + 3.4, 6.4], [cx + 3.2, 4.6]]) : arm([[cx + 2.6, 8.4], [cx + 3.8, 7.2], [cx + 4.4, 5]]); }
  else if (side) arm([[cx - d * .2, 8.4], [cx + d * (F ? .9 : -.5), 10.6]]);
  else { arm([[cx - 2.6, 8.4], [cx - 3, 10.4]]); arm([[cx + 2.6, 8.4], [cx + 3, 10.4]], true); }
  if (lk.basket && !cheer && !wave) { const b = mat(s, '#9a7448', { lo: .3 }), ap = s.mat(['#5a1a14', '#a8302a', '#c8483a', '#e8786a', '#ffb0a0']), bx = dir < 0 ? 1.2 : 9.6; s.rect(bx - 1.4, 8.6, 2.8, 1.8, b); grain(s, b, (x, y, l, fx) => (Math.floor(fx * 2) % 2 ? Math.max(1, l - 1) : null)); s.ell(bx - .3, 8.3, .8, .6, ap); }
  /* the head: a big soft sphere, hair or hat on top */
  const hood = hk === 'hood' || hk === 'cowl';
  if (hood) { s.ell(cx, 5, 3.7, 3.4, hat); s.poly([[cx - 3.4, 6], [cx + 3.4, 6], [cx + 3.2, 8.6], [cx - 3.2, 8.6]], hat); relight(s, hat, cx - 1.8, 3, 5, 5); }
  if ((hs === 'long' || hs === 'braids') && !hood) { side ? s.poly([[cx - d * 3.2, 3], [cx - d * .8, 3], [cx - d * 1, 7.6], [cx - d * 3.4, 7.6]], hr) : s.poly([[cx - 3.5, 3.4], [cx + 3.5, 3.4], [cx + 3.6, 7.8], [cx - 3.6, 7.8]], hr); grain(s, hr, () => 1); }
  s.ell(cx, 5, 3.2, 3, sk); soft(s, sk, cx - 1, 4.2, 4.2, 4.2, { max: 3 });
  /* the head a sphere lit from the top left, its chin's shadow on the collar */
  vol(s, sk, cx + (side ? d * .3 : 0), 4.9, 3.3, 3.1, { max: 3, min: KK0 === 1 ? 2 : 1, grow: 1.05, rim: .6 }); castUnder(s, cl, cx, 5, 3.2, 3, 1.1, 1, .8); contact(s, sk, cl, 1);
  if (hood) { A.fineEach(s, cx - 4, 1.4, cx + 4, 8, (px, py, X, Y) => { const o = ((px - cx) / 3.7) ** 2 + ((py - 5) / 3.4) ** 2 <= 1, fcx = cx + (side ? d * .9 : 0), i = ((px - fcx) / (side ? 2.1 : 2.5)) ** 2 + ((py - 5.6) / 2.4) ** 2 <= 1; if (o && !i) s.sf(X, Y, hat, 2); }); relight(s, hat, cx - 1.8, 3, 5, 5); }
  else if (hs !== 'bald' && hs !== 'tonsure' && !(hk && ['helmet', 'horned', 'plume', 'minecap'].includes(hk))) {
    if (side) s.poly([[cx - 3.4, 6.4], [cx - 3.5, 3.6], [cx - 2, 1.9], [cx, 1.5], [cx + 2, 1.8], [cx + 3.3, 3.2], [cx + 3.3, 4.2], [cx + 1.8, 3.6], [cx + .4, 3.9], [cx - 1, 4.4], [cx - 1.8, 6.6]].map(([x, y]) => d > 0 ? [x, y] : [2 * cx - x, y]), hr);
    else s.poly([[cx - 3.4, 5.6], [cx - 3.3, 3.2], [cx - 1.8, 1.9], [cx, 1.6], [cx + 1.8, 1.9], [cx + 3.3, 3.2], [cx + 3.4, 5.6], [cx + 2.6, 4], [cx + 1, 3.7], [cx, 4.1], [cx - 1.4, 3.6], [cx - 2.7, 4.1]], hr);
    soft(s, hr, cx - 1.2, 2.4, 4.2, 3.8); vol(s, hr, cx, 4.4, 3.6, 3.2, { grow: 1.12, rim: .5, min: KK0 === 1 ? 2 : 1 }); contact(s, hr, sk, 1);
    if (hs === 'bun') { s.ell(cx - (side ? d * 1.4 : 0), 1.4, 1.4, 1.2, hr); relight(s, hr, cx - 1.2, 2.4, 4.2, 3.8); } }
  else if (hs === 'tonsure' && !hk) { tube(s, [[cx - 3.1, 5.4], [cx - 2.4, 3.6], [cx, 3.3], [cx + 2.4, 3.6], [cx + 3.1, 5.4]], .6, .6, hr); }
  if (lk.beard) { const bm = mat(s, lk.beard, { lo: .3 }); side ? s.poly([[cx + d * .2, 6], [cx + d * 3, 5.8], [cx + d * 2.6, 7.6], [cx + d * 1, 8.4]], bm) : s.poly([[cx - 2.6, 5.8], [cx + 2.6, 5.8], [cx + 2, 7.6], [cx, 8.6], [cx - 2, 7.6]], bm); soft(s, bm, cx - 1, 5.6, 3.4, 3.4, { max: 3 }); contact(s, bm, sk, 1); }
  /* the hat that makes a giver who they are */
  if (hk && !hood) {
    if (hk === 'chef') { const wh = s.mat(['#8a8478', '#d8d0c4', '#f4f0e8', '#fffaf2', '#ffffff']); s.ell(cx, 1.4, 2.8, 1.6, wh); s.rect(cx - 2.4, 1.6, 4.8, 1.6, wh); relight(s, wh, cx - 1.4, .6, 4, 3, { min: 2 }); }
    else if (hk === 'helmet' || hk === 'horned' || hk === 'plume') { s.ell(cx, 3.4, 3.5, 2.4, hat); s.rect(cx - 3.5, 3.6, 7, 1, hat); soft(s, hat, cx - 1.2, 2.2, 4.2, 3.2);
      if (hk === 'horned') { const hn = mat(s, '#e8e0c8'); tube(s, [[cx - 3, 3], [cx - 4.4, 1.8], [cx - 4.4, .8]], .6, .3, hn); tube(s, [[cx + 3, 3], [cx + 4.4, 1.8], [cx + 4.4, .8]], .6, .3, hn); }
      if (hk === 'plume') tube(s, [[cx, 1.2], [cx + .8 * d, .2], [cx + 2.2 * d, .2]], .7, .45, mat(s, '#d83a2a')); }
    else if (hk === 'minecap') { s.ell(cx, 3.2, 3.5, 2.2, hat); s.rect(cx - 3.6, 3.6, 7.2, .8, hat, { flat: 1 }); soft(s, hat, cx - 1.2, 2.2, 4.2, 3.2); }
    else if (hk === 'tricorn' || hk === 'brim') { s.poly([[cx - 4.6, 3.6], [cx + 4.6, 3.6], [cx + 3.8, 4.6], [cx - 3.8, 4.6]], hat); s.edges(hat); s.poly([[cx - 2.6, 3.8], [cx - 2.2, 1.2], [cx + 2.2, 1.2], [cx + 2.6, 3.8]], hat); relight(s, hat, cx - 1.4, 1.4, 4, 3, { max: 3 }); }
    else if (hk === 'circlet') { tube(s, [[cx - 3.1, 4.2], [cx, 3.6], [cx + 3.1, 4.2]], .4, .4, hat, { flat: 3 }); }
    else { s.ell(cx, 3, 3.3, 1.9, hat); soft(s, hat, cx - 1.2, 2, 4, 2.8); if (hk === 'cap') s.poly([[cx + d * 1.4, 3.6], [cx + d * 4.4, 3.8], [cx + d * 4, 4.4], [cx + d * 1.4, 4.4]], hat); if (hk === 'kerchief') s.ell(cx - d * 3, 4.4, .8, .7, hat); } }
  s.outline();
  /* the face: at 1x one dark pixel an eye; at the fine detail the storybook eye in little (the hero's face, owner 18 Dec
     2026): a white on its outer side (in profile, in front of it), a dark iris with a catch-light, a hint of brow from
     the hair's dark at 3x and up, a small mouth with a lit lower lip and checker blush */
  const ink = lk.glow || '#141018', KK = s.K, browC = cool(hcol, .45), haired = !hood && hs !== 'bald' && hs !== 'tonsure';
  const eyeAt = (ex, out, prof) => { if (KK === 1) { s.fix(Math.floor(ex), 5, ink); return; }
    /* worked on the fine grid so the few pixels land cleanly: the iris w x h, the white a column beside it on its lower
       rows (both sides facing you, in front of it in profile), the catch-light its top-left pixel from 3x */
    const w = Math.max(1, Math.round(KK * .6)), h = Math.max(2, Math.round(KK * 1.1)), ww = Math.max(1, Math.round(KK * .3)), X = Math.round(ex * KK - w / 2), Y = Math.round(5.55 * KK - h / 2), y0 = Y + Math.floor(h / 3);
    if (!lk.glow) for (let yy = y0; yy < Y + h; yy++) for (let q = 0; q < ww; q++) { if (!prof || out < 0) s.ff(X - 1 - q, yy, '#f4efe6'); if (!prof || out > 0) s.ff(X + w + q, yy, '#f4efe6'); }
    for (let yy = Y; yy < Y + h; yy++) for (let xx = X; xx < X + w; xx++) s.ff(xx, yy, ink);
    if (KK >= 3) s.ff(prof && out < 0 ? X + w - 1 : X, Y, lk.glow ? '#fffbe0' : '#fff8ec');
    if (KK >= 3 && haired) stroke(s, ex - .5, 4.45, ex + .5, 4.45, browC, .17); };
  const faceFront = !side, fcx = cx + (side ? d * 1.6 : 0);
  if (faceFront) { eyeAt(cx - 1, -1); eyeAt(cx + 1, 1); } else eyeAt(fcx, d, true);
  if (KK > 1) { const blush = mix(t[0], '#e0506a', .35), lip = mix(t[0], '#c0505a', .4), m = mix(t[0], '#5a2a20', .55);
    /* the mouth one fine row, w logical wide, with a lit lower lip under its middle from 3x */
    const mouth = (x, w) => { const Ym = Math.floor(7 * KK), a = Math.round((x - w / 2) * KK), b = Math.max(a + 1, Math.round((x + w / 2) * KK)); for (let xx = a; xx < b; xx++) s.ff(xx, Ym, m);
      if (KK >= 3 && !lk.beard) for (let xx = a + 1; xx < b - 1; xx++) s.ff(xx, Ym + 1, lip); };
    const cheek = x => A.fineEach(s, x - .6, 6.1, x + .6, 6.9, (px, py, X, Y) => { if (((px - x) / .5) ** 2 + ((py - 6.5) / .32) ** 2 <= 1 && (KK < 3 || (X + Y) % 2 === 0)) s.ff(X, Y, blush); });
    if (faceFront) { mouth(cx, 1); if (!lk.beard) { cheek(cx - 2.2); cheek(cx + 2.2); } }
    else { mouth(fcx + d * .7, .6); if (!lk.beard) cheek(fcx - d * .9); } }
  return s; };

/* ======================= the keepers' looks ======================= */
/* KEEPERS (js/life_rules.js): face 'freckled' | 'bearded' | 'bright', skin and hair as indices into the hero's palettes,
   a tunic, and an apron or a hood (or a coif) */
const keeperLook = (Kp, skins, hairs) => { const sk = skins[Kp.skin] || skins[0], hb = hairs[Kp.hair] || hairs[0], skin = [sk.base, sk.lo, cool(sk.lo, .3)], hair = hb.base;
  return { skin, hair: [hair, Kp.face === 'freckled' ? 'bun' : 'short'], beard: Kp.face === 'bearded' ? [hair, 'short'] : null, freckles: Kp.face === 'freckled', rosy: Kp.face === 'bright', grin: false,
    clothes: Kp.tunic, apron: Kp.apron || null, hat: Kp.hood ? [Kp.hood[0] === 'coif' ? 'coif' : 'hood', Kp.hood[1]] : null }; };

/* ======================= the opening's pigeon (11 x 9, facing left) ======================= */
/* the town painter's Spr (js/town_scene.js A.townPx): a round grey body lit from the top left, the green-purple neck
   sheen, a barred wing, a white cere on the beak, an orange eye with a catch-light, coral feet */
const pigeon = (s, frame, fixed) => { const body = s.mat('#8a8c9a'), wing = s.mat('#6a6c7c'), dk = s.mat('#4a4c5a'), neck = s.mat('#5a8a7a', { warm: '#c8a0e0' }), beak = s.mat('#3a3434'), cere = s.mat(fixed('#e8e4dc')), foot = s.mat('#d8707a');
  s.ell(6.2, 5.6, 3.8, 2.5, body); s.poly([[8.6, 4.6], [10.8, 5], [10.8, 6.2], [8.6, 6.6]], dk);
  s.ell(2.8, 3.4, 1.9, 1.7, body); s.ell(3.4, 5, 1.6, 1.4, neck);
  s.poly([[-.4, 4], [1.4, 3.1], [1.6, 4.4]], beak); s.ell(1.6, 3.3, .55, .4, cere, { flat: 2 });
  const bar = (x0, x1, y) => s.poly([[x0, y], [x1, y - .3], [x1, y + .4], [x0, y + .6]], dk);
  if (frame === 'up') { s.poly([[5, 4.4], [7.6, .2], [10, -.2], [8.4, 4.4]], wing); s.poly([[4.4, 4.4], [4.2, 1.4], [6, .8], [6.2, 4.4]], dk); s.poly([[6.4, 2.6], [8.6, 1.1], [8.8, 1.6], [6.6, 3.2]], dk); }
  else if (frame === 'down') { s.poly([[5, 6], [8.2, 8.4], [10.4, 8.4], [8.4, 5.2]], wing); s.poly([[6.6, 6.4], [9.4, 7.8], [9.2, 8.2], [6.4, 6.9]], dk); }
  else { s.ell(6.8, 5.2, 2.6, 1.5, wing); bar(5.4, 8.2, 5.4); bar(6, 8.8, 6.4); s.ell(5.2, 8.1, .5, .5, foot); s.ell(7.2, 8.1, .5, .5, foot); }
  if (s.grain) s.grain(body, 13, .05);
  s.outline();
  /* the eye after the outline: orange with a dark pupil (and a catch-light at the fine detail) */
  const KK = s.K || 1; if (KK === 1) s.dot(2, 3, s.mat(fixed('#e86a2a')), 2); else { const ey = s.mat(fixed('#e86a2a')), pu = s.mat(fixed('#1a1014')), gl = s.mat(fixed('#fff4e0'));
    for (let j = 0; j < KK; j++) for (let i = 0; i < KK; i++) { const nx = (i + .5) / KK - .5, ny = (j + .5) / KK - .5, r = Math.hypot(nx, ny); if (r <= .55) s.sf(2 * KK + i, 3 * KK + j, r < .26 ? pu : ey, 2); }
    s.sf(2 * KK + Math.floor(KK * .25), 3 * KK + Math.floor(KK * .2), gl, 2); }
  return s; };

A.PEOPLE = { painter, bust, folk, keeperLook, pigeon, tones };
})();
