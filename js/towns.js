/* Idlewick districts (Nov 2026): each skill gets a close-up of the part of town where it happens (districtFor,
   240 x 100), seen side-on and drawn at the same pixel scale as the hero and the tree, rock or fish they work on, so
   the town, the hero and the object agree. The towns themselves are drawn top-down in js/town_scene.js (28 Nov 2026);
   this file keeps each town's district look (STYLE), the shared scene painter and the side-on ship.
   Drawn in code in the house style; whole-pixel art. */
(() => {
const DQ = window.DQ, D = DQ.data, A = DQ.pixelArt; if (!A || !A.piece) return;
const { mix } = A, W = 640, H = 360;
const seeded = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };

/* ---------- small drawing helpers on a scene canvas ----------
   Fine detail (owner, 5 Dec 2026: one art pixel = one design px): a scene drawn inside atScale(k) paints on a k-times
   canvas (make(), its context scaled by k) and every coordinate is rounded on the 1/k grid, so slopes, curves and
   ellipses step at the fine pixel. The fine-only touches (hair, dot, grain, dith, blades: material grain, mortar and
   plank seams, grass blades, dithered skies) are drawn in fine pixels and are left out at k = 1, so the old chunky
   look stays the debug switch's comparison. */
const make = (w = W, h = H) => { const k = A.scaleNow ? A.scaleNow() : 1; if (k > 1) return A.fineCanvas(w, h, k); /* fine detail: drawn inside atScale(k) */ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const painter = (x, w = W, h = H, fr = seeded('fine')) => {
  const K = (x.canvas && x.canvas.fineK) || 1, u = 1 / K, rd = K > 1 ? v => Math.round(v * K) / K : Math.round;
  /* fine: edges rounded, not sizes, so neighbouring bands meet without a gap (at k = 1 exactly the old rounding) */
  const f = K > 1 ? (col, a, b, ww, hh) => { const x0 = rd(a), y0 = rd(b); x.fillStyle = col; x.fillRect(x0, y0, rd(a + ww) - x0, rd(b + hh) - y0); } : (col, a, b, ww, hh) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(ww), Math.round(hh)); };
  /* rows one fine pixel tall, each as wide as the ellipse at its middle (at k = 1 exactly the old whole-pixel rows) */
  const ell = (col, cx, cy, rx, ry) => { x.fillStyle = col; const n = Math.ceil(ry), r2 = ry * ry + .01;
    for (let i = -n * K; i < (n + 1) * K; i++) { const t = i / K, tc = K > 1 ? t + u / 2 - .5 : t, ww = rd(rx * Math.sqrt(Math.max(0, 1 - (tc * tc) / r2)));
      if (ww > 0) x.fillRect(rd(cx - ww), rd(cy + t), ww * 2, u); } };
  const ridge = (col, base, amp, seed, step = 1) => { x.fillStyle = col; for (let i = 0; i < w * K; i += step) { const q = i / K, y = rd(base + Math.sin(q / 74 + seed) * amp + Math.sin(q / 26 + seed * 2) * amp * .35); x.fillRect(q, y, step / K, h - y); } };
  const tri = (col, cx, top, half, bot) => { for (let i = Math.round(top * K); i <= Math.round(bot * K); i++) { const y = i / K, ww = rd(half * (y - top) / Math.max(1, bot - top)); f(col, cx - ww, y, ww * 2 + 1, u); } };
  const put = (spr, X, Y, k = 1) => x.drawImage(A.toCanvas(spr), rd(X), rd(Y), spr.w * k, spr.h * k);
  /* fine-only touches: sizes in fine pixels at a logical place */
  const hair = (col, a, b, wf = 1, hf = 1) => { if (K < 2) return; x.fillStyle = col; x.fillRect(rd(a), rd(b), wf * u, hf * u); };
  const dot = (col, a, b) => hair(col, a, b);
  const grain = (cols, a, b, ww, hh, n, r = fr) => { if (K < 2 || ww <= 0 || hh <= 0) return; const L = Array.isArray(cols) ? cols : [cols]; for (let i = 0; i < n; i++) { x.fillStyle = L[i % L.length]; x.fillRect(rd(a + r() * ww), rd(b + r() * hh), u, u); } };
  const dith = (col, a, b, ww, hh, ph = 0) => { if (K < 2) return; x.fillStyle = col; const x0 = Math.round(a * K), y0 = Math.round(b * K), x1 = Math.round((a + ww) * K), y1 = Math.round((b + hh) * K); for (let j = y0; j < y1; j++) for (let i = x0 + ((j + ph) & 1); i < x1; i += 2) x.fillRect(i / K, j / K, u, u); };
  /* a sparse dither that thins out downward: the last fine rows of one band reaching into the next */
  const fade = (col, a, b, ww, hh, ph = 0, up = false) => { if (K < 2) return; x.fillStyle = col; const x0 = Math.round(a * K), y0 = Math.round(b * K), x1 = Math.round((a + ww) * K), n = Math.round(hh * K); for (let j = 0; j < n; j++) { const gap = 2 + j * 2, y = up ? y0 + n - 1 - j : y0 + j; for (let i = x0 + ((j * 3 + ph) % gap); i < x1; i += gap) x.fillRect(i / K, y / K, u, u); } };
  const blades = (cols, a, b, ww, n, hmax = 3, r = fr) => { if (K < 2) return; const L = Array.isArray(cols) ? cols : [cols]; for (let i = 0; i < n; i++) { const bx = rd(a + r() * ww), hb = 1 + Math.floor(r() * hmax * K); x.fillStyle = L[i % L.length]; x.fillRect(bx, rd(b) - hb * u, u, hb * u); if (hb > 3 && r() < .4) x.fillRect(bx + (r() < .5 ? -u : u), rd(b) - (hb - 1) * u, u, u); } };
  return { f, ell, ridge, tri, put, x, K, u, rd, hair, dot, grain, dith, fade, blades, fr };
};
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length) % arr.length];
const FLOWERS = ['#f0d060', '#e0607a', '#f4f0f4', '#a07ae0'];

/* a boat seen from the side, sized by tier against the town (skiff 22 px long, galleon 62) */
const ship = (P, X, wl, tier, col, k = 1) => { const { f } = P, L = [0, 22, 34, 42, 52, 62][tier] * k, hh = [0, 5, 7, 8, 9, 10][tier] * k, hull = col, dk = mix(col, '#2a1a10', .45), lt = mix(col, '#ffffff', .22);
  for (let j = 0; j < hh; j++) { const inset = Math.round(j * j / hh * 1.6 * k + (j > hh - 3 ? k : 0)); f(j === 0 ? lt : j === 1 ? dk : hull, X + inset, wl - hh + j, L - inset * 2 + (j < 2 ? 2 * k : 0), 1); }
  f(mix(col, '#000000', .55), X + 2 * k, wl - 1, L - 4 * k, 1);
  if (P.K > 1) { for (let j = 2; j < hh - 1; j += 2) { const inset = j * j / hh * 1.6 * k; P.hair(mix(dk, '#000000', .2), X + inset + 1, wl - hh + j + 1 - P.u, Math.max(1, (L - inset * 2 - 2) * P.K), 1); P.grain([lt, dk], X + inset + 2, wl - hh + j, L - inset * 2 - 4, 1, Math.round(L / 3)); }
    P.hair(lt, X + 1, wl - hh + P.u, Math.max(1, (L - 2) * P.K), 1); }
  for (let q = X + 4 * k; q < X + L - 4 * k; q += 6 * k) f(dk, q, wl - hh + 2 * k, 1, Math.max(1, hh - 4 * k));
  if (tier >= 4) for (let q = X + 8 * k; q < X + L - 8 * k; q += 7 * k) f('#2a2830', q, wl - hh + Math.round(3 * k), Math.ceil(2 * k), Math.ceil(2 * k));
  if (tier === 5) { f(dk, X + L - 14 * k, wl - hh - 5 * k, 12 * k, 5 * k); f(lt, X + L - 14 * k, wl - hh - 5 * k, 12 * k, 1); }
  if (tier === 1) { f('#8a6a42', X - 3 * k, wl - hh - 1, 1, 1); for (let q = 0; q < 8 * k; q++) f('#a8845a', X + L * .3 + q, wl - hh + 1 + q * .5, 1, 1); return; }
  const sail = '#f4ecd8', sh = '#d8ccb0', masts = tier >= 4 ? [.36, .66] : [.5], mh = [0, 0, 26, 32, 40, 48][tier] * k;
  masts.forEach((m, i) => { const mx = Math.round(X + L * m), top = wl - hh - mh + (i ? 0 : 4 * k); f('#5a3e26', mx, top, Math.ceil(k), wl - hh - top);
    if (tier === 2) { f(sail, mx - 9 * k, top + 4 * k, 18 * k, 14 * k); f(sh, mx + 1, top + 4 * k, 8 * k, 14 * k); f('#c8483a', mx - 9 * k, top + 8 * k, 18 * k, 2 * k); }
    else if (tier === 3) { for (let y = 0; y < mh - 6 * k; y++) { const ww = Math.round((y + 1) * .55); f(y % 5 === 4 ? sh : sail, mx + 1, top + 2 * k + y, ww, 1); } }
    else { for (const [o, s2] of [[3, 12], [15, 10], [26, 8]]) if (o * k + s2 * k < mh) { f(sail, mx - s2 * .8 * k, top + o * k, s2 * 1.6 * k, s2 * .8 * k); f(sh, mx + 1, top + o * k, s2 * .8 * k, s2 * .8 * k); } }
    if (tier === 5 && i) { f('#c8483c', mx + 1, top - 4 * k, 6 * k, 3 * k); f('#e6b84a', mx, top - 1, Math.ceil(k), Math.ceil(k)); } });
  f('rgba(255,255,255,.35)', X + 4 * k, wl + 1, L - 8 * k, 1);
};

/* ---------- each town's look and layout ---------- */
const STYLE = {
  willowbrook: { walls: ['#e8dcc0', '#dccca8', '#e4d4b4'], roofs: ['#c8a050', '#b8483a', '#b89048'], leaf: '#5f9a45', landmark: null, trees: 12, timber: true, carts: true },
  mossbarrow: { walls: ['#e8d8b8', '#c87a5a', '#e0ccaa'], roofs: ['#b8483a', '#a85a3a', '#c8a050'], leaf: '#6a9a4a', landmark: ['windmill', 486, 154], trees: 9, fields: true, stalls: true, timber: true, carts: true },
  saltmere: { walls: ['#eef2f4', '#dce8ee', '#e8e0d0'], roofs: ['#4a6a8a', '#3a5a7a', '#b8483a'], leaf: '#8ab06a', landmark: ['lighthouse', 540, 132], trees: 4, sea: true },
  ironpeak: { walls: ['#9aa0a8', '#8a8a90', '#a8a49c'], roofs: ['#4a5058', '#5a6068', '#3a4048'], leaf: '#3a6a4a', landmark: ['mine', 40, 154], trees: 11, snow: true, pines: true },
  gloomfen: { walls: ['#6a5a44', '#5a4a3a', '#7a6a50'], roofs: ['#4a5a3a', '#5a6a42', '#3a4a30'], leaf: '#4a6a3a', landmark: null, trees: 12, swamp: true, stilts: true, glow: '#c8f0a0' },
  emberfall: { walls: ['#6a3a32', '#7a4a3a', '#5a3028'], roofs: ['#3a2420', '#4a2a24', '#2a1a18'], leaf: '#5a4a2a', landmark: ['citadel', 56, 154], volcano: true, trees: 3, lava: true, glow: '#ffb04a' },
  skyreach: { walls: ['#f4f4f0', '#e8e4dc', '#f0ece4'], roofs: ['#c8483c', '#b83a30', '#d86a4a'], leaf: '#6aaa6a', landmark: ['monastery', 470, 150], trees: 6, clouds: true, pines: true },
  hollow: { walls: ['#4a4058', '#3a3448', '#5a4e66'], roofs: ['#2a2238', '#342a44', '#221c30'], leaf: '#4a3a5a', landmark: ['castle', 470, 150], trees: 7, stars: true, glow: '#c8a8ff', ruined: .35 }
};

/* ================= Districts: the part of town where each skill happens (240 x 100) =================
   Shown behind the activity at the same whole-pixel scale (3x) as the hero (24 x 32) and the tree, rock, fish or
   item they work on, so a door is a little taller than the hero, a tree half again as tall, a boat as long as it
   should be. The hero and the target stand at the centre (feet on y 96); the centre 120 x 84 is what a desktop
   panel shows, the sides appear on wider panels. */
const DW = 240, DH = 100;
const WATER = { gloomfen: '#3e5a4a', hollow: '#2e3a5a', emberfall: '#4a4a6a', ironpeak: '#5a8ab0', skyreach: '#6aa8d8', saltmere: '#3f7fb0' };
const TREE_OF = { willowbrook: 'normal', mossbarrow: 'oak', saltmere: 'palm', ironpeak: 'pine', gloomfen: 'gloomwood', emberfall: 'cinderbark', skyreach: 'windpine', hollow: 'wraithbark' };
const ROCK_OF = { ironpeak: '#8a909a', emberfall: '#5a4440', gloomfen: '#6a6a58', hollow: '#4a4458', skyreach: '#a8acb4' };
const DPAL = { wood: '#7a5236', woodLt: '#a8845a', woodDk: '#4a3020', stone: '#8a8478', stoneLt: '#b8b0a0', stoneDk: '#5a564e', iron: '#6a6a74', ironLt: '#9a9aa4', fire: '#ff8a3a', flame: '#ffd070' };
/* far rooftops: the rest of the town beyond the place you are working */
const backTown = (P, T, st, rnd, y0, x0 = -4, x1 = DW) => { const { f } = P;
  for (let hx = x0 + Math.floor(rnd() * 6); hx < x1; hx += 13 + Math.floor(rnd() * 9)) { const w = 9 + Math.floor(rnd() * 6), h = 5 + Math.floor(rnd() * 4), wall = mix(pick(st.walls, rnd), T.sky[2], .38), roof = mix(pick(st.roofs, rnd), T.sky[2], .38), yb = y0 + Math.floor(rnd() * 3);
    f(wall, hx, yb - h, w, h); if (P.K > 1) { for (let i = 0; i < 4 * P.K; i++) { const j = i / P.K, t = 4 - P.u - j; f(roof, hx - 1 + t, yb - h - 4 + j, w + 2 - t * 2, P.u); } /* the ridge at the top, the eaves widest (12 Dec 2026: the rows ran the other way, roofs upside down) */ P.hair(mix(roof, '#ffffff', .25), hx + 3, yb - h - 4, (w - 6) * P.K, 1); P.hair(mix(roof, '#000000', .35), hx - 1, yb - h - P.u, (w + 2) * P.K, 1); P.grain(mix(wall, '#000000', .12), hx, yb - h, w, h, w); }
    else for (let j = 0; j < 4; j++) f(roof, hx + 2 - j, yb - h - 4 + j, w - 4 + j * 2, 1);
    if (!st.ruined || rnd() < .5) { const wc = mix(st.glow || '#f6d880', T.sky[2], .2); f(wc, hx + 2, yb - h + 2, 2, 2); if (P.K > 1) { P.hair(mix(wall, '#2a1a10', .5), hx + 2 + P.u * Math.floor(P.K * .5), yb - h + 2, 1, 2 * P.K); P.hair(mix(wc, '#ffffff', .5), hx + 2, yb - h + 2, 1, 1); } }
    if (rnd() < .4) f(mix(roof, '#000000', .3), hx + w - 3, yb - h - 6, 2, 3); } };
const skyBand = (P, T, st, rnd, h = 60) => { const { f } = P; f(T.sky[0], 0, 0, DW, h * .35); f(T.sky[1], 0, h * .35, DW, h * .3); f(T.sky[2], 0, h * .65, DW, DH - h * .65); /* down to the ground: a gap between buildings shows sky, never the page */
  /* fine: each band reaches into the next in a thinning dither, so the sky shades without a hard step */
  const b1 = P.rd(h * .35), b2 = P.rd(h * .65); P.fade(T.sky[0], 0, b1, DW, 2.4); P.fade(T.sky[1], 0, b2, DW, 2.4, 1);
  if (st.stars) for (let i = 0; i < 30; i++) { const sx = Math.floor(rnd() * DW), sy = Math.floor(rnd() * h * .8), c = i % 4 ? '#c8c0ff' : '#ffffff'; if (P.K > 1) { P.dot(c, sx + P.u, sy + P.u); if (i % 4 === 0) { P.dot(mix(c, T.sky[0], .5), sx, sy + P.u); P.dot(mix(c, T.sky[0], .5), sx + 2 * P.u, sy + P.u); P.dot(mix(c, T.sky[0], .5), sx + P.u, sy); P.dot(mix(c, T.sky[0], .5), sx + P.u, sy + 2 * P.u); } } else f(c, sx, sy, 1, 1); }
  else for (const [cx, cy, w] of [[20, 10, 26], [150, 6, 34], [206, 16, 20]]) { const cl = mix(T.sky[0], '#ffffff', .78);
    if (P.K > 1) { /* a cloud of round puffs on a flat belly, lit along the top, shaded underneath */
      const sh = mix(cl, T.sky[0], .35), lt = mix(cl, '#ffffff', .5); P.ell(sh, cx + w / 2, cy + 2.2, w / 2, 1.4); P.ell(cl, cx + w / 2, cy + 1.6, w / 2 - .6, 1.4);
      for (const [px, pr] of [[.28, 3.2], [.52, 4], [.74, 2.8]]) { P.ell(cl, cx + w * px, cy - .2, Math.min(pr, w * .22) * 1.3, pr * .62); P.ell(lt, cx + w * px - .4, cy - pr * .45, Math.min(pr, w * .22) * .8, .5); }
      P.dith(sh, cx + 2, cy + 3, w - 4, .67); }
    else { f(cl, cx, cy, w, 3); f(cl, cx + 4, cy - 2, w - 8, 2); } } };
const grassy = (P, T, st, rnd, y0) => { const { f } = P; f(T.ground, 0, y0, DW, DH - y0); f(mix(T.ground, '#ffffff', .18), 0, y0, DW, 1);
  for (let i = 0; i < 120; i++) f(mix(T.ground, i % 2 ? '#ffffff' : '#1e2a14', .14), Math.floor(rnd() * DW), y0 + 1 + Math.floor(rnd() * (DH - y0)), 2, 1);
  if (st.snow) for (let i = 0; i < 50; i++) f('#f4f8fc', Math.floor(rnd() * DW), y0 + Math.floor(rnd() * (DH - y0)), 2, 1);
  for (let i = 0; i < 26; i++) { const gx = Math.floor(rnd() * DW), gy = y0 + 4 + Math.floor(rnd() * (DH - y0 - 4)); f(mix(T.ground, '#1e2a14', .3), gx, gy - 2, 1, 2); f(mix(T.ground, '#1e2a14', .3), gx + 2, gy - 3, 1, 3); }
  if (P.K > 1) { const dk = mix(T.ground, '#1e2a14', .22), lt = mix(T.ground, '#ffffff', .16), deep = mix(T.ground, '#1e2a14', .4);
    for (let y = y0 + 1; y < DH; y += 1.5) P.blades(y % 3 ? [dk, lt] : [deep, lt, dk], 0, y + 1, DW, Math.round(DW * (.5 + (y - y0) / (DH - y0) * .5)), 1 + (y - y0) / (DH - y0) * 2);
    P.hair(mix(T.ground, '#ffffff', .3), 0, y0 + P.u, DW * P.K, 1); P.dith(mix(T.ground, '#1e2a14', .12), 0, y0 + 1, DW, .67); } };
const flagstones = (P, base, y0, rnd) => { const { f } = P; f(base, 0, y0, DW, DH - y0); f(mix(base, '#ffffff', .2), 0, y0, DW, 1);
  for (let r = 0, y = y0 + 2; y < DH; r++, y += 5) for (let q = (r % 2) * 5 - 5; q < DW; q += 10) { f(mix(base, '#000000', .22), q, y + 4, 10, 1); f(mix(base, '#000000', .22), q, y, 1, 5); if (rnd() < .3) f(mix(base, '#ffffff', .12), q + 2, y + 1, 4, 1);
    if (P.K > 1) { const lt = mix(base, '#ffffff', .2), dk = mix(base, '#000000', .14); P.hair(lt, q + 1, y + 5, 9 * P.K, 1); P.hair(lt, q + 1, y, 1, 4 * P.K); P.hair(dk, q + 1, y + 4 - P.u, 9 * P.K, 1); P.hair(dk, q + 10 - P.u, y, 1, 4 * P.K); P.grain([dk, lt], q + 1, y + .5, 8.6, 3.4, 9); } } };
/* a close-up building front: framed windows with lit glass and flower boxes, timber, a plank door */
const facade = (P, X, base, w, h, st, rnd, o = {}) => { const { f } = P, wall = o.wall || pick(st.walls, rnd), roof = o.roof || pick(st.roofs, rnd), top = base - h, lt = mix(wall, '#ffffff', .22), dk = mix(wall, '#000000', .2), line = mix(wall, '#3a2414', .6), frame = mix(wall, '#2a1a10', .55), glow = st.glow || '#f6d880';
  f(wall, X, top, w, h); f(lt, X, top, 1, h); f(dk, X + w - 4, top, 4, h); f(mix(wall, '#5a5048', .55), X, base - 3, w, 3);
  if (st.timber) { f(line, X, top + Math.floor(h * .45), w, 2); for (let q = X + 2; q < X + w - 2; q += 16) f(line, q, top, 2, h - 3); }
  for (let j = 0; j < 9; j++) f(j % 3 === 2 ? mix(roof, '#000000', .3) : j < 2 ? mix(roof, '#ffffff', .15) : roof, X - 3, top - 9 + j, w + 6, 1);
  f(mix(roof, '#000000', .5), X - 3, top, w + 6, 1);
  if (st.snow) f('#f4f8fc', X - 3, top - 10, w + 6, 2);
  if (P.K > 1) { const { hair, grain, u, K } = P, xl = Math.max(X, -1), xr = Math.min(X + w, DW + 1), ww = xr - xl;
    /* plaster: flecks and the odd hairline crack; the plinth's stones */
    grain([mix(wall, '#000000', .08), mix(wall, '#ffffff', .1), mix(wall, '#5a4030', .16)], xl, top, ww, h - 3, Math.round(ww * h * 1.1));
    for (let i = 0; i < ww / 30; i++) { let cx = xl + P.fr() * ww, cy = top + 3 + P.fr() * (h - 12); for (let j = 0; j < 7; j++) { P.dot(mix(wall, '#3a2414', .3), cx, cy); cx += (P.fr() < .5 ? -u : u); cy += u; } }
    for (let q = xl; q < xr; q += 5) { hair(mix(wall, '#2a2420', .7), q, base - 3, 1, 3 * K); hair(mix(wall, '#ffffff', .1), q + u, base - 3, (5 - u) * K - 1, 1); }
    /* the beams' grain */
    if (st.timber) { hair(mix(line, '#ffffff', .2), xl, top + Math.floor(h * .45), ww * K, 1); hair(mix(line, '#000000', .35), xl, top + Math.floor(h * .45) + 2 - u, ww * K, 1); for (let q = X + 2; q < X + w - 2; q += 16) { hair(mix(line, '#ffffff', .2), q, top, 1, (h - 3) * K); hair(mix(line, '#000000', .3), q + 2 - u, top, 1, (h - 3) * K); } }
    /* the roof in courses of shingles, each lit along its top and split at the fine pixel */
    for (let c = 0; c < 3; c++) { const y = top - 9 + c * 3; hair(mix(roof, '#ffffff', .22), xl - 3, y, (ww + 6) * K, 1); for (let q = xl - 3 + (c % 2) * 2; q < xr + 3; q += 4) { hair(mix(roof, '#000000', .38), q, y + u, 1, 3 * K - 2); P.dot(mix(roof, '#ffffff', .12), q + u, y + u); } }
    grain(mix(roof, '#000000', .2), xl - 3, top - 9, ww + 6, 8.5, Math.round(ww * 2)); }
  const win = (wx, wy, ww = 9, wh = 9) => { f(frame, wx - 1, wy - 1, ww + 2, wh + 2); f(glow, wx, wy, ww, wh); f(mix(glow, '#ffffff', .5), wx, wy, Math.ceil(ww / 2), 2); f(frame, wx + Math.floor(ww / 2), wy, 1, wh); f(frame, wx, wy + Math.floor(wh / 2), ww, 1); f(lt, wx - 2, wy + wh + 1, ww + 4, 1);
    if (P.K > 1) { const { hair, u, K } = P; hair(mix(frame, '#ffffff', .25), wx - 1, wy - 1, (ww + 2) * K, 1); hair(mix(frame, '#000000', .3), wx - 1, wy + wh + 1 - u, (ww + 2) * K, 1);
      for (let d = 0; d < 3; d++) for (let i = 0; i < K * 2; i++) P.dot(mix(glow, '#ffffff', .55), wx + 1 + d * 4 + i * u, wy + wh - 1.5 - i * u - d * .2);
      hair(mix(glow, '#7a3a10', .3), wx, wy + wh - u, ww * K, 1); }
    if (rnd() < .6) { f('#7a5236', wx - 1, wy + wh + 2, ww + 2, 2); if (P.K > 1) { P.hair('#a07a50', wx - 1, wy + wh + 2, (ww + 2) * P.K, 1); P.grain('#5a3a22', wx - 1, wy + wh + 2.4, ww + 2, 1.5, ww); }
      for (let q = 0; q < ww; q += 2) { const fc = pick(FLOWERS, rnd); f(fc, wx + q, wy + wh + 1, 1, 1); if (P.K > 1) { P.dot('#4a8a3a', wx + q + P.u, wy + wh + 1 + 2 * P.u); P.dot(mix(fc, '#ffffff', .5), wx + q, wy + wh + 1); P.dot('#3a6a2a', wx + q + 1, wy + wh + 1 + 2 * P.u); } } } };
  (o.windows || []).forEach(([a, b]) => win(X + a, top + b));
  if (o.door != null) { const dx = X + o.door, dh = Math.min(20, h - 6); f(frame, dx - 1, base - dh - 2, 12, dh + 2); f(mix(roof, '#3a2416', .5), dx, base - dh - 1, 10, dh + 1); for (let q = dx + 2; q < dx + 10; q += 3) f(mix(roof, '#1e140c', .55), q, base - dh, 1, dh); f('#e6c060', dx + 8, base - Math.floor(dh / 2), 1, 1);
    if (P.K > 1) { const pl = mix(roof, '#3a2416', .5); for (let q = dx; q < dx + 10; q += 3) P.hair(mix(pl, '#ffffff', .18), q + (q === dx ? 0 : 1), base - dh - 1, 1, (dh + 1) * P.K); P.grain(mix(pl, '#000000', .25), dx, base - dh, 10, dh, dh * 3);
      for (const hy of [base - dh + 3, base - 4]) { P.hair('#2a2a30', dx, hy, 5 * P.K, 1); P.dot('#7a7a84', dx + P.u, hy); } P.dot('#fff0b0', dx + 8, base - Math.floor(dh / 2)); } }
  if (o.sign) { const sx = X + o.sign; f(DPAL.woodDk, sx, top + 8, 8, 1); f(DPAL.woodDk, sx + 1, top + 9, 1, 2); f(DPAL.woodDk, sx + 6, top + 9, 1, 2); f(DPAL.woodLt, sx - 1, top + 11, 10, 7); f(o.signCol || '#c8483a', sx + 2, top + 13, 4, 3);
    if (P.K > 1) { P.hair(DPAL.woodDk, sx - 1, top + 18 - P.u, 10 * P.K, 1); P.hair('#d8b878', sx - 1, top + 11, 10 * P.K, 1); P.hair(mix(o.signCol || '#c8483a', '#ffffff', .35), sx + 2, top + 13, 4 * P.K, 1); P.grain(DPAL.wood, sx, top + 12, 8, 5, 10); } }
};
/* fine: a post-and-rail fence's grain, lit tops and shadowed undersides */
const fenceFine = (P, fc, x0, x1, step, postTop, postH, rails) => { if (P.K < 2) return; const { hair, u, K } = P, lt = mix(fc, '#ffffff', .32), dk = mix(fc, '#000000', .32);
  for (let q = x0; q < x1; q += step) { hair(lt, q, postTop, 2 * K, 1); hair(dk, q + 2 - u, postTop, 1, postH * K); P.grain(dk, q, postTop + 1, 2, postH - 1, postH / 2); }
  for (const [ry, rh] of rails) { hair(lt, x0, ry, (x1 - x0) * K, 1); hair(dk, x0, ry + rh - u, (x1 - x0) * K, 1); P.grain(dk, x0, ry + u, x1 - x0, rh - 2 * u, (x1 - x0) / 3); } };
const person = (P, X, base, rnd) => { try { const look = { face: 'bright', skin: Math.floor(rnd() * 4), hair: Math.floor(rnd() * 5), tunic: pick(['#7a5a9a', '#b8483a', '#3f7fbf', '#7a9a5a', '#c89a3a'], rnd) }; P.put(A.hero(look), X, base - 32); } catch (e) { /* no townsfolk if the hero drawer is missing */ } };
const trapBig = (P, X, base) => { const { f } = P; f(DPAL.wood, X, base - 10, 16, 10); f(DPAL.woodLt, X, base - 10, 16, 1); f(DPAL.woodLt, X, base - 10, 1, 10); for (let q = X + 4; q < X + 15; q += 4) f(DPAL.woodDk, q, base - 9, 1, 9); f(DPAL.woodDk, X, base - 1, 16, 1);
  f('#1e1410', X + 15, base - 8, 2, 7); for (let j = 0; j < 9; j++) f(DPAL.woodLt, X + 17 + Math.floor(j / 3), base - 16 + j, 1, 1); f(DPAL.wood, X + 15, base - 18, 7, 2); f('#e0405a', X + 6, base - 3, 3, 2); f('#7ab04a', X + 9, base - 3, 2, 1); f('rgba(20,30,16,.3)', X - 1, base, 20, 1);
  if (P.K > 1) { for (let q = X + 4; q < X + 15; q += 4) P.hair('#c8a070', q + 1, base - 9, 1, 9 * P.K); P.grain([DPAL.woodDk, '#c8a070'], X + 1, base - 9, 14, 8, 24); P.hair('#2a2a30', X + 1, base - 7, 1, 4 * P.K); P.dot('#e8e8f0', X + 1, base - 7);
    for (let j = 0; j < 9 * P.K; j++) P.dot(DPAL.woodLt, X + 17 + j / P.K / 3, base - 16 + j / P.K); P.dot(mix('#e0405a', '#ffffff', .5), X + 6, base - 3); } };

/* fine: the workshops' things in their materials (the same places as in districtFor below) */
const workshopFine = (P, key) => { if (P.K < 2) return; const { hair, dot, grain, u, K, fr } = P, ell = P.ell, f = P.f;
  const wood = (x, y, w, h, n = w * h / 2) => { grain([DPAL.woodDk, mix(DPAL.wood, '#ffffff', .2)], x, y, w, h, n); };
  const stoneWall = (x0, y0, w, h, base, step = 5, joint = 9) => { for (let y = y0 + 4; y < y0 + h; y += step) { hair(mix(base, '#ffffff', .25), x0, y + 1, w * K, 1); for (let q = x0 + (y % 10 ? 0 : 4); q < x0 + w; q += joint) hair(mix(base, '#ffffff', .2), q + 1, y + 1, 1, (step - 1) * K); } grain([mix(base, '#000000', .15), mix(base, '#ffffff', .12)], x0, y0, w, h, w * h * 1.4); };
  if (key === 'cooking') {
    stoneWall(148, 44, 46, 40, DPAL.stone); f('#1e1414', 156, 60, 30, 24); ell('#1e1414', 171, 60, 15, 6); grain('#2e2222', 156, 56, 30, 28, 160);
    /* the fire's tongues and coals, the pot's rim and iron, the steam */ for (let i = 0; i < 9; i++) { const fx = 161 + i * 2.3, h = 2 + (i * 7 % 5); for (let j = 0; j < h * K; j++) dot(j < K ? '#fff0b0' : DPAL.flame, fx + Math.sin(j * .9 + i) * .4, 81 - j * u); }
    ell(DPAL.fire, 171, 82, 12, 2); ell(DPAL.flame, 171, 81.6, 7, 1.4); for (let i = 0; i < 16; i++) dot(i % 2 ? '#ff5a1a' : '#ffd070', 160 + fr() * 22, 82 + fr() * 1.6);
    f('#2a2a30', 163, 68, 16, 9); hair('#6a6a74', 163, 68, 16 * K, 1); hair('#4a4a52', 163, 69, 16 * K, 1); hair('#1a1a20', 163, 77 - u, 16 * K, 1); dot('#8a8a94', 164, 70); hair('#3a3a42', 178, 69, 1, 7 * K); f('#2a2a30', 170, 62, 1, 6); hair('#5a5a62', 170, 62, 1, 6 * K);
    ell('rgba(235,235,240,.6)', 168, 63, 3, 2); ell('rgba(235,235,240,.4)', 174, 57, 4, 2); ell('rgba(255,255,255,.35)', 167.4, 62.4, 1.6, .8);
    hair('#f0d8a0', 28, 40, 34 * K, 1); wood(28, 40.4, 34, 1.6, 30); for (const [jx, col] of [[30, '#c87a3a'], [38, '#e8dcc0'], [46, '#7a9a5a'], [54, '#b8483a']]) { hair(mix(col, '#000000', .35), jx + 6 - u, 34, 1, 6 * K); hair('#f4ecd8', jx + 1, 36.4, 4 * K, 2); hair('#5a4a3a', jx + 1.6, 36.8, 2 * K, 1); hair(mix(col, '#ffffff', .5), jx + 1, 34 + u, 1, 5 * K - 2); hair('#8a6a42', jx, 33.4, 6 * K, 2); }
    for (const hx of [104, 112, 122]) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; dot(i % 2 ? '#a0d070' : '#4a8a3a', hx + Math.cos(a) * 2.1, 31 + Math.sin(a) * 2.6); } dot('#d0f0a0', hx - 1, 29.6); hair('#c8b080', hx - .4, 28.4, 3, 1); }
    hair('#f0d8a0', 18, 80, 36 * K, 1); wood(18, 81, 36, 2, 40); hair(DPAL.woodDk, 18, 83 - u, 36 * K, 1); hair(mix(DPAL.woodDk, '#ffffff', .2), 20, 83, 1, 11 * K); hair(mix(DPAL.woodDk, '#ffffff', .2), 50, 83, 1, 11 * K);
    ell('#c8bca0', 28, 79.8, 3.4, .8); dot('#ffffff', 26.4, 78.4); ell(mix('#c8483a', '#ffffff', .35), 39.4, 77.2, 1.2, .8); dot('#3a6a2a', 40, 75.8); ell(mix('#f0d060', '#ffffff', .4), 44.6, 78.4, .9, .5);
  } else if (key === 'smithing') {
    const brick = '#8a4a3a'; for (let y = 52; y < 84; y += 4) { hair(mix(brick, '#ffffff', .2), 148, y + 1, 48 * K, 1); for (let q = 148 + (y % 8 ? 3 : 0); q < 196; q += 6) { hair(mix(brick, '#ffffff', .16), q + 1, y + 1, 1, 3 * K); dot(mix(brick, '#000000', .2), q + 4.6, y + 3.4); } } grain([mix(brick, '#000000', .18), mix(brick, '#ffffff', .1)], 148, 50, 48, 34, 1100);
    f('#2a1a14', 154, 54, 36, 8); f(DPAL.fire, 156, 56, 32, 5); f(DPAL.flame, 160, 57, 22, 2); hair('#5a3a2a', 154, 54, 36 * K, 1); hair('#4a2a1a', 154, 62 - u, 36 * K, 1);
    /* the hearth: white heat at the heart, coals, sparks on the brick */ for (let i = 0; i < 120; i++) { const fx = 156 + fr() * 32, fy = 56 + fr() * 5; dot(fy < 57.5 ? (i % 3 ? '#ffd070' : '#fff6d0') : i % 2 ? '#ff7a2a' : '#c8401a', fx, fy); }
    for (let i = 0; i < 18; i++) dot(i % 2 ? '#ffe0a0' : '#ffa050', 154 + fr() * 36, 50 + fr() * 4); hair('#fff6d0', 162, 57, 18 * K, 1);
    for (let y = 22; y < 50; y += 3) { const w = 14 + (y - 22) * 1.1; hair(mix(DPAL.stoneDk, '#ffffff', .14), 172 - w, y, w * 2 * K, 1); for (let q = 172 - w + (y % 6 ? 2 : 5); q < 172 + w - 1; q += 6) hair(mix(DPAL.stoneDk, '#000000', .25), q, y, 1, 3 * K); }
    for (let i = 0; i < 400; i++) { const y = 22 + fr() * 28, w = 14 + (y - 22) * 1.1, gx = 172 + (fr() * 2 - 1) * (w - .5); dot(i % 3 ? mix(DPAL.stoneDk, '#000000', .2) : mix(DPAL.stoneDk, '#ffffff', .12), gx, y); }
    for (const [bx, by, bw, bh] of [[30, 80, 10, 12], [204, 76, 14, 18]]) { for (let q = bx + 2; q < bx + bw; q += 2.5) hair(mix(DPAL.woodDk, '#000000', .3), q, by + 1, 1, (bh - 1) * K); hair(mix(DPAL.wood, '#ffffff', .25), bx, by, bw * K, 1); hair('#8ab0d0', bx + 1, by + 1, 3 * K, 1); dot('#ffffff', bx + 2, by + 1); } hair('#c8c8d0', 204, 82, 14 * K, 1); hair('#c8c8d0', 204, 89, 14 * K, 1);
    hair(mix(DPAL.woodDk, '#ffffff', .2), 18, 34, 34 * K, 1); for (const tx of [22, 30, 38, 46]) { hair(DPAL.ironLt, tx, 36, 1, 10 * K); hair('#e8eef4', tx - 1, 46, 3 * K, 1); hair('#3a3a42', tx - 1, 48 - u, 3 * K, 1); dot('#ffffff', tx - 1, 46); }
  } else if (key === 'carpentry') {
    for (const lx of [152, 182]) for (let j = 0; j < 14 * K; j++) { const t = j / K; dot(mix(DPAL.woodDk, '#ffffff', .2), lx - 3 + t / 2, 70 + t * .9); dot(mix(DPAL.woodDk, '#ffffff', .2), lx + 3 - t / 2 + u, 70 + t * .9); }
    hair('#fff0c8', 142, 70, 56 * K, 1); for (let i = 0; i < 9; i++) { const y = 70.6 + (i % 3) * .9, x0 = 142 + i * 6.2; for (let q = 0; q < 6; q += u) dot('#c8a060', x0 + q, y + Math.sin(q * 1.2 + i) * .3); } dot('#8a6a42', 160, 71.4); dot('#8a6a42', 188, 72);
    hair('#e8eef4', 176, 62, 1, 9 * K); for (let j = 0; j < 9 * K; j += 2) dot('#5a5a62', 177 + u, 62 + j * u); hair('#e0b880', 170, 60, 10 * K, 1); hair('#8a6a42', 170, 63 - u, 10 * K, 1);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 40 * K; j++) { const t = j / K; if (j % 5 === 0) dot(k % 2 ? '#b89050' : '#a88040', 204 + k * 4 + t / 6 + 1 + (j % 3) * u, 44 + t); dot(k % 2 ? '#f0d8a0' : '#e0c080', 204 + k * 4 + t / 6, 44 + t); }
    for (let i = 0; i < 60; i++) { const sx2 = 136 + fr() * 70, sy2 = 86 + fr() * 12; dot(i % 2 ? '#f0d8a0' : '#d8b878', sx2, sy2); if (i % 3 === 0) { dot('#f0d8a0', sx2 + u, sy2 - u); dot('#c8a060', sx2 + 2 * u, sy2); } }
    hair(mix(DPAL.woodDk, '#ffffff', .2), 24, 34, 30 * K, 1); hair('#e8eef4', 26, 37, 14 * K, 1); for (let q = 26; q < 40; q += 2 * u) dot('#3a3a42', q, 42 - u); wood(40, 36, 5, 6, 10); hair(mix(DPAL.wood, '#ffffff', .3), 46, 36, 1, 10 * K);
  } else if (key === 'magic') {
    for (let y = 32; y < 82; y += 10) { hair('#c8a070', 20, y + 8, 30 * K, 1); for (let q = 21; q < 49; q += 3) { hair('rgba(255,255,255,.3)', q, y + 1, 1, 7 * K); hair('rgba(230,184,74,.85)', q, y + 2.4, 2 * K, 1); hair('rgba(230,184,74,.6)', q, y + 6, 2 * K, 1); hair('rgba(0,0,0,.3)', q + 2 - u, y + 1, 1, 7 * K); } } wood(18, 30, 2, 54, 30); wood(50, 30, 2, 54, 30);
    /* the circle on the floor: a ring traced at the fine pixel, runes on it, an inner ring */ for (let i = 0; i < 600; i++) { const a = i / 600 * Math.PI * 2; dot(i % 50 < 4 ? '#ffffff' : '#b8c8ff', 120 + Math.cos(a) * 48, 94 + Math.sin(a) * 4.2); if (i % 2) dot('rgba(184,200,255,.6)', 120 + Math.cos(a) * 40, 94 + Math.sin(a) * 3.2); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, rx = 120 + Math.cos(a) * 44, ry = 94 + Math.sin(a) * 3.7; hair('#e0d0ff', rx, ry - 2 * u, 1, 3); hair('#e0d0ff', rx - u, ry - u, 3, 1); }
    for (let i = 0; i < 14; i++) { const sx2 = 60 + fr() * 140, sy2 = 20 + fr() * 50, c = i % 2 ? '#e0d0ff' : '#b8c8ff'; dot('#ffffff', sx2, sy2); dot(c, sx2 - u, sy2); dot(c, sx2 + u, sy2); dot(c, sx2, sy2 - u); dot(c, sx2, sy2 + u); }
    hair('#6a6478', 160, 70, 26 * K, 1); grain(['#2a2438', '#4a4458'], 160, 71, 26, 13, 120); ell('#5a3ac0', 173, 68.6, 4.6, 2.2); ell('#9a7af0', 172.4, 67.8, 3, 1.4); ell('#e0d0ff', 171.6, 67.2, 1.2, .5); dot('#ffffff', 171, 67);
  } else {
    hair('#e0b880', 146, 72, 56 * K, 1); wood(146, 72.4, 56, 3.6, 120); hair(DPAL.woodDk, 146, 76 - u, 56 * K, 1); hair(mix(DPAL.woodDk, '#ffffff', .2), 148, 76, 1, 16 * K); hair(mix(DPAL.woodDk, '#ffffff', .2), 197, 76, 1, 16 * K);
    /* a folded hide, spools of thread wound round, a stretched cloth with its weave */ for (let q = 152; q < 166; q += 2 * u) dot('#7a4a2a', q, 70 + ((q * 3) % 2 > 1 ? u : 0)); hair(mix('#a0683a', '#ffffff', .4), 152, 68, 14 * K, 1);
    for (const [sx2, col] of [[172, '#e8dcc0'], [180, '#3f7fbf'], [188, '#c8483a']]) { for (let j = 0; j < 5 * K; j += 2) hair(mix(col, '#000000', .25), sx2 - 2.4, 67 + j * u, 5 * K, 1); hair(mix(col, '#ffffff', .45), sx2 - 1.4, 67, 1, 4 * K); hair('#3a2a1a', sx2 - 1, 72, 3 * K, 1); }
    for (let y = 31; y < 59; y += 2 * u) hair(mix('#c89a6a', '#000000', .1), 25, y, 26 * K, 1); for (let q = 25; q < 51; q += 4 * u) hair(mix('#c89a6a', '#ffffff', .12), q, 31, 1, 28 * K); hair('#7a5236', 22, 28, 32 * K, 1);
    for (const bx of [110, 124]) { for (let j = -4; j < 5; j += u) hair(j * K % 2 ? '#6a4a2e' : '#a8845a', bx + 3 - 4 * Math.sqrt(1 - (j / 5.1) ** 2), 33 + j, Math.round(8 * Math.sqrt(1 - (j / 5.1) ** 2) * K), 1); dot('#c8a070', bx + 1.4, 29.6); }
  } };
function districtFor(town, kind, key, o = {}) {
  const T = A.TOWN[town] || A.TOWN.willowbrook, st = Object.assign({ ground: T.ground }, STYLE[town] || STYLE.willowbrook), rnd = seeded(town + kind + key);
  const c = make(DW, DH), x = c.getContext('2d'), P = painter(x, DW, DH, seeded('fine:' + town + kind + key)), { f, ell, put } = P, water = WATER[town] || '#4f8fc0', road = T.path || mix(T.ground, '#d8c8a0', .45);
  const sea = (y0, col = water) => { f(col, 0, y0, DW, DH - y0); f(mix(col, '#ffffff', .25), 0, y0, DW, 1); for (let y = y0 + 3; y < DH; y += 4) f(mix(col, '#000000', (y - y0) / (DH - y0) * .25), 0, y, DW, 2); for (let i = 0; i < 40; i++) f(mix(col, '#ffffff', .4), Math.floor(rnd() * DW), y0 + 2 + Math.floor(rnd() * (DH - y0 - 2)), 3 + Math.floor(rnd() * 4), 1);
    if (P.K > 1) { const { u, fr } = P; for (let y = y0 + 3; y < DH; y += 4) { const dk = mix(col, '#000000', (y - y0) / (DH - y0) * .25); P.fade(dk, 0, y + 2, DW, .67, y, false); }
      /* wavelets: a lit crest with its shadow under it, smaller and closer together toward the horizon */
      for (let i = 0; i < 150; i++) { const y = y0 + 1.5 + fr() * (DH - y0 - 2), d = (y - y0) / (DH - y0), wx = fr() * DW, len = 2 + d * 7 + fr() * 3;
        P.hair(mix(col, '#ffffff', .25 + .2 * (1 - d)), wx + u, y, Math.round(len * P.K) - 2, 1); P.hair(mix(col, '#000000', .18), wx, y + u, Math.round(len * P.K), 1); if (fr() < .3) P.dot(mix(col, '#ffffff', .7), wx + len * .4, y); }
      P.hair(mix(col, '#ffffff', .45), 0, y0, DW * P.K, 1); } };
  if (kind === 'wood') {
    skyBand(P, T, st, rnd, 66); P.ridge(T.hills[0], 50, 4, town.length); backTown(P, T, st, rnd, 66); P.ridge(T.hills[1], 66, 2, town.length + 2);
    grassy(P, T, st, rnd, 78);
    const fc = mix(st.walls[0], '#5a3a26', .6); for (let q = 0; q < DW; q += 18) { f(fc, q, 66, 2, 13); f(mix(fc, '#ffffff', .2), q, 66, 1, 13); } f(fc, 0, 69, DW, 2); f(fc, 0, 74, DW, 2);
    const tid = TREE_OF[town] || 'normal'; for (const [tx, tb] of [[10, 86], [186, 84], [212, 88]]) put(A.treeSprite(tid), tx, tb - 48);
    ell(mix(T.ground, '#6a4a2e', .45), 120, 96, 46, 5); for (let i = 0; i < 26; i++) f(i % 2 ? '#d8b878' : '#a8845a', 84 + Math.floor(rnd() * 72), 90 + Math.floor(rnd() * 9), 2, 1);
    if (P.K > 1) { const { hair, u } = P; for (let q = 0; q < DW; q += 18) { hair(mix(fc, '#000000', .3), q + 2 - u, 66, 1, 13 * P.K); P.grain(mix(fc, '#000000', .25), q, 67, 2, 11, 4); hair(mix(fc, '#ffffff', .35), q, 66, 2 * P.K, 1); }
      for (const ry of [69, 74]) { hair(mix(fc, '#ffffff', .3), 0, ry, DW * P.K, 1); hair(mix(fc, '#000000', .3), 0, ry + 2 - u, DW * P.K, 1); P.grain(mix(fc, '#000000', .2), 0, ry + u, DW, 1.2, 60); }
      /* the trampled clearing: bare earth, bark scraps and sawdust round the stump */
      P.grain([mix(T.ground, '#6a4a2e', .65), mix(T.ground, '#d8b878', .4)], 76, 92, 88, 8, 360); P.ell(mix(T.ground, '#6a4a2e', .3), 120, 96.4, 44, 4.2); P.ell(mix(T.ground, '#6a4a2e', .45), 120, 96, 41, 3.6);
      for (let i = 0; i < 40; i++) { const cx = 84 + P.fr() * 72, cy = 90 + P.fr() * 9; P.hair(P.fr() < .5 ? '#d8b878' : '#a8845a', cx, cy, 2 + Math.floor(P.fr() * 3), 1); } }
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5 - r; q++) { const lx = 152 + q * 6 + r * 3, ly = 84 - r * 5; ell(DPAL.wood, lx, ly, 3, 2.6); ell('#d8b878', lx, ly, 2, 1.6); f(DPAL.woodDk, lx, ly, 1, 1);
      if (P.K > 1) { /* each log's end: bark rim, growth rings round the heart */ P.ell(mix(DPAL.wood, '#000000', .3), lx, ly + .6, 3, 2.2); P.ell(DPAL.wood, lx, ly, 2.8, 2.4); P.ell('#d8b878', lx, ly, 2, 1.6); P.ell('#c8a068', lx, ly, 1.3, 1); P.ell('#e0c690', lx, ly, .8, .6); P.dot(DPAL.woodDk, lx, ly); P.dot('#f0dcae', lx - 1, ly - 1); } }
    f(DPAL.woodDk, 52, 84, 13, 7); f(DPAL.wood, 52, 83, 13, 2); f('#d8b878', 54, 83, 9, 1); for (let j = 0; j < 9; j++) f(DPAL.woodLt, 62 + Math.floor(j / 3), 82 - j, 1, 1); f(DPAL.iron, 63, 72, 5, 3); f(DPAL.ironLt, 63, 72, 5, 1);
    if (P.K > 1) { /* the chopping block's bark and rings, the axe's haft and its ground edge */ for (let q = 53; q < 65; q += 2) P.hair(mix(DPAL.woodDk, '#000000', .3), q, 85, 1, 5 * P.K); P.grain(DPAL.wood, 52, 85, 13, 6, 26); P.hair('#f0dcae', 54, 83, 9 * P.K, 1); P.hair('#b8946a', 55, 83 + 2 * P.u, 7 * P.K, 1);
      P.hair('#4a3020', 63, 74 + P.u, 5 * P.K, 1); P.hair('#e8eef4', 63, 72, 5 * P.K, 1); P.hair('#2a2a30', 63, 75 - P.u, 5 * P.K, 1); }
  } else if (kind === 'mine') {
    skyBand(P, T, st, rnd, 60); backTown(P, T, st, rnd, 56, -4, 60);
    const rock = ROCK_OF[town] || DPAL.stone, rl = mix(rock, '#ffffff', .22), rd = mix(rock, '#000000', .25);
    const top = q => Math.round((q < 70 ? 56 - q * .5 : 22) + Math.sin(q / 9) * 3 + Math.sin(q / 4 + 1) * 1.5);
    if (P.K > 1) { /* the cliff's edge steps at the fine pixel: lit rim, snow or moss along it */ const u = P.u, topF = q => P.rd((q < 70 ? 56 - q * .5 : 22) + Math.sin(q / 9) * 3 + Math.sin(q / 4 + 1) * 1.5);
      for (let q = 0; q < DW; q += u) { const t = topF(q); f(rock, q, t, u, 86 - t); f(rl, q, t, u, 1.34); f(mix(rl, '#ffffff', .3), q, t, u, u); if (st.snow) f('#f4f8fc', q, t - 1, u, 1.67); else if (q % 5 < 3) f(mix(st.leaf, rock, .3), q, t - 1 + (Math.sin(q * 5) > .3 ? u : 0), u, 1); }
      /* the rock's own grain: flecks, darker pockets and a few lit quartz glints */
      const cols = [mix(rock, '#000000', .14), mix(rock, '#ffffff', .1), rd]; for (let i = 0; i < 4400; i++) { const gx = P.fr() * DW, gy = 22 + P.fr() * 64; if (gy > topF(gx) + 1.4) P.dot(i % 37 ? cols[i % 3] : mix(rock, '#ffffff', .4), gx, gy); } }
    else for (let q = 0; q < DW; q++) { const t = top(q); f(rock, q, t, 1, 86 - t); f(rl, q, t, 1, 2); if (st.snow) f('#f4f8fc', q, t - 1, 1, 2); else if (q % 5 < 3) f(mix(st.leaf, rock, .3), q, t - 1, 1, 1); }
    if (P.K > 1) { /* strata: a dark seam with its lit lip under it, wavering at the fine pixel */ for (let y = 30; y < 84; y += 7) for (let q = 0; q < DW; q += P.u) if (y > top(q) + 4 && Math.sin(q / 11 + y) > -.4) { const yy = y + Math.sin(q / 13 + y) * 1.5; f(rd, q, yy, P.u, .67); P.dot(rl, q, yy + .67); } }
    else for (let y = 30; y < 84; y += 7) for (let q = 0; q < DW; q += 2) if (y > top(q) + 4 && Math.sin(q / 11 + y) > -.4) f(rd, q, y + Math.round(Math.sin(q / 13 + y) * 1.5), 2, 1);
    for (let i = 0; i < 9; i++) { let cx = Math.floor(rnd() * DW), cy = top(cx) + 6; for (let j = 0; j < 10; j++) { if (P.K > 1) { for (let s2 = 0; s2 < P.K; s2++) { P.dot(mix(rock, '#000000', .45), cx + (P.fr() - .5) * .67, cy + s2 * P.u); } P.dot(rl, cx + P.u, cy + P.u); } else f(mix(rock, '#000000', .4), cx, cy, 1, 1); cx += Math.round(rnd() * 2 - 1); cy++; } }
    f('#1a1414', 152, 58, 22, 28); ell('#1a1414', 163, 59, 11, 6); f(DPAL.wood, 149, 56, 3, 30); f(DPAL.wood, 174, 56, 3, 30); f(DPAL.woodLt, 147, 53, 32, 3); f(DPAL.woodDk, 147, 56, 32, 1);
    f('#3a2e24', 151, 60, 1, 4); f('#3a2e24', 149, 63, 5, 1); f(DPAL.flame, 149, 64, 4, 4); f('#fff0b0', 150, 65, 2, 2); ell('rgba(255,208,112,.18)', 151, 66, 6, 5);
    if (P.K > 1) { /* the timbers' grain and the lamp's cage */ for (const tx of [149, 174]) { P.hair(mix(DPAL.wood, '#ffffff', .25), tx, 56, 1, 30 * P.K); P.hair(DPAL.woodDk, tx + 3 - P.u, 56, 1, 30 * P.K); P.grain(DPAL.woodDk, tx, 57, 3, 28, 30); }
      P.hair('#f0d8a0', 147, 53, 32 * P.K, 1); P.grain(DPAL.wood, 147, 53.5, 32, 2, 40); P.ell('#1a1414', 163, 64, 10, 3); P.grain('#2a2020', 153, 60, 20, 26, 80);
      for (const lx of [149, 152.67]) P.hair('#3a2e24', lx, 64, 1, 4 * P.K); P.hair('#3a2e24', 149, 66, 4 * P.K, 1); P.dot('#ffffff', 150.33, 65); }
    flagstones(P, mix(rock, road, .4), 84, rnd);
    for (let q = 140; q < DW; q += 5) { f(DPAL.woodDk, q, 90, 3, 2); if (P.K > 1) { P.hair(DPAL.wood, q, 91, 3 * P.K, 1); P.dot('#2a2a30', q + 1, 90 + P.u); } } f('#7a7a84', 140, 89, DW - 140, 1); f('#5a5a62', 140, 90, DW - 140, 1); if (P.K > 1) P.hair('#b8b8c4', 140, 89, (DW - 140) * P.K, 1);
    f(DPAL.iron, 188, 79, 22, 9); f(DPAL.ironLt, 188, 79, 22, 1); f(mix(DPAL.iron, '#000000', .3), 206, 80, 4, 8); for (const [ox, col] of [[192, '#b87a4a'], [198, '#8a7a5a'], [203, '#c8a050']]) ell(col, ox, 78, 3, 2.4); f('#2a2a30', 191, 88, 4, 4); f('#2a2a30', 203, 88, 4, 4);
    if (P.K > 1) { /* the cart's planks and rivets, the ore's facets */ for (let q = 193; q < 206; q += 4) P.hair(mix(DPAL.iron, '#000000', .3), q, 80, 1, 8 * P.K); for (const rv of [189, 197, 205]) P.dot('#c8c8d0', rv, 81); P.hair('#c8c8d0', 188, 79, 22 * P.K, 1);
      for (const [ox, col] of [[192, '#b87a4a'], [198, '#8a7a5a'], [203, '#c8a050']]) { P.ell(mix(col, '#ffffff', .3), ox - .8, 77.2, 1.2, .7); P.dot('#ffffff', ox - 1, 77); P.dot(mix(col, '#000000', .35), ox + 1, 79); }
      for (const wx of [191, 203]) { P.ell('#2a2a30', wx + 2, 90, 2.4, 2.4); P.ell('#5a5a62', wx + 2, 90, 1.2, 1.2); P.dot('#9a9aa4', wx + 1.5, 89.4); } }
    for (const [rx, ry, rr] of [[30, 90, 6], [42, 92, 4], [22, 94, 3]]) { ell(rd, rx, ry, rr, rr * .7); ell(rock, rx - 1, ry - 1, rr * .7, rr * .5);
      if (P.K > 1) { P.ell(rl, rx - rr * .4, ry - rr * .38, rr * .35, rr * .18); P.grain([rd, rl], rx - rr, ry - rr * .6, rr * 2, rr * 1.2, rr * 6); P.ell('rgba(20,16,12,.35)', rx, ry + rr * .65, rr * .9, .5); } }
    for (let j = 0; j < 14; j++) f(DPAL.woodLt, 66 + Math.floor(j / 5), 74 + j, 1, 1); f(DPAL.iron, 62, 72, 9, 2); f(DPAL.ironLt, 62, 72, 9, 1);
    if (P.K > 1) { for (let j = 0; j < 14 * P.K; j++) P.dot(mix(DPAL.woodLt, '#ffffff', .25), 66 + j / P.K / 5, 74 + j / P.K); P.hair('#e8eef4', 62, 72, 9 * P.K, 1); P.hair('#3a3a42', 62, 74 - P.u, 9 * P.K, 1); P.dot('#ffffff', 62, 72); }
  } else if (kind === 'fish' || kind === 'sail') {
    skyBand(P, T, st, rnd, 56);
    if (kind === 'fish') { P.ridge(T.hills[0], 40, 3, town.length); backTown(P, T, st, rnd, 52); f(mix(T.ground, '#f0e2b0', .5), 0, 52, DW, 3); sea(55); }
    else { sea(52, '#3f7fb0'); for (let q = 0; q < 70; q += P.u) { const t = P.rd(34 + q * .3 + Math.sin(q / 7) * 2); f(mix(T.hills[0], '#3f7fb0', .2), DW - q, t, P.u, 52 - t + 1); if (P.K > 1) P.dot(mix(T.hills[0], '#ffffff', .2), DW - q, t); }
      if (P.K > 1) { for (let i = 0; i < 300; i++) { const q = P.fr() * 70, t = 34 + q * .3 + Math.sin(q / 7) * 2, gy = t + 1 + P.fr() * (52 - t); P.dot(i % 2 ? mix(T.hills[0], '#000000', .15) : mix(T.hills[0], '#ffffff', .12), DW - q, gy); } P.hair('#ffffff', DW - 52, 26, 1, 16 * P.K); P.hair('#b8c0c8', DW - 49 + P.u, 26, 1, 16 * P.K); P.hair('#fff6c0', DW - 52, 23, 4 * P.K, 1); } backTown(P, T, st, rnd, 46, DW - 64, DW); f('#eef2f4', DW - 52, 26, 4, 16); f('#c8483c', DW - 52, 30, 4, 2); f('#c8483c', DW - 52, 36, 4, 2); f(DPAL.flame, DW - 52, 23, 4, 3);
      if (o.island && A.ISLAND && A.ISLAND[o.island]) { /* the island alone on the horizon: its card's own full-width sea and sky and the wave marks are left out */
        const s0 = A.Spr(32, 32), s = new Proxy(s0, { get: (t, k) => k === 'rect' ? (a, b, w, h, col) => (w >= 32 ? null : t.rect(a, b, w, h, col)) : k === 'line' ? (...a) => (a[5] === '#9cd0f0' ? null : t.line(...a)) : typeof t[k] === 'function' ? t[k].bind(t) : t[k] });
        A.ISLAND[o.island](s); const ic = A.toCanvas(s0), ik = ic.width / 32; x.drawImage(ic, 0, 0, 32 * ik, 25 * ik, 64, 52 - 21, 32, 25); f(mix('#3f7fb0', '#ffffff', .45), 66, 56, 28, 1); } }
    if (kind === 'fish') {
      /* the jetty runs out to where the hero stands (left of centre); the catch is in open water at the centre */
      x.save(); x.translate(0, -19);
      const J = 104; f(DPAL.woodLt, 0, 92, J, 1); f(DPAL.wood, 0, 93, J, 4); for (let q = 3; q < J; q += 6) f(DPAL.woodDk, q, 93, 1, 4); f(DPAL.woodDk, 0, 97, J, 1); f(DPAL.woodDk, J - 1, 92, 1, 6);
      for (let q = 6; q < J; q += 22) { f(DPAL.woodDk, q, 98, 3, 2); f('rgba(255,255,255,.25)', q - 2, 99, 7, 1); }
      if (P.K > 1) { /* the jetty's boards: seams, grain, nail heads, a wet dark edge */ P.hair('#f0d8a0', 0, 92, J * P.K, 1); for (let q = 3; q < J; q += 6) { P.hair('#c8a070', q + 1, 93, 1, 4 * P.K); P.dot('#2a2a30', q + 2, 93 + P.u); P.dot('#2a2a30', q + 2, 96 - P.u); } P.grain([DPAL.woodDk, '#a8845a'], 0, 93, J, 4, J * 3); P.hair('#2a1a10', 0, 97 + 2 * P.u, J * P.K, 1);
        for (let q = 6; q < J; q += 22) { P.hair('#7a5236', q, 98, 1, 6); P.hair('rgba(255,255,255,.4)', q - 2, 99, 7 * P.K, 1); } }
      ship(P, 160, 92, 1, '#8a6a42', 2); f(DPAL.woodDk, 150, 80, 3, 14); f(DPAL.woodLt, 150, 80, 3, 1); if (P.K > 1) for (let q = 0; q < 8 * P.K; q++) P.dot('#c8b080', 152 + q / P.K, 84 + q / P.K * .4); else for (let q = 0; q < 8; q++) f('#c8b080', 152 + q, 84 + Math.round(q * .4), 1, 1);
      f(DPAL.wood, 20, 82, 11, 10); f(DPAL.woodLt, 20, 82, 11, 1); f(DPAL.woodDk, 25, 82, 1, 10); f(DPAL.wood, 33, 86, 9, 6); f(DPAL.woodLt, 33, 86, 9, 1); ell('#7a8a9a', 50, 90, 4, 2);
      if (P.K > 1) { /* crates with their slats and corner irons, the mooring post's rope, the stone's lit top */ P.hair(DPAL.woodDk, 20, 87, 11 * P.K, 1); P.hair(DPAL.woodDk, 33, 89, 9 * P.K, 1); P.grain([DPAL.woodDk, '#c8a070'], 20, 83, 11, 9, 30); P.grain([DPAL.woodDk, '#c8a070'], 33, 87, 9, 5, 16);
        for (const [cx2, cy2] of [[20, 82], [30 + 2 * P.u, 82], [33, 86], [41 + 2 * P.u, 86]]) P.hair('#3a3a42', cx2, cy2, 1, 3); P.hair(DPAL.woodDk, 150 + 3 - P.u, 80, 1, 14 * P.K); P.hair('#d8c8a0', 150, 83, 3 * P.K, 1); P.hair('#a08860', 150, 83 + P.u, 3 * P.K, 1);
        P.ell('#9aaab8', 49.4, 89.4, 2.4, .8); P.dot('#ffffff', 48.6, 89); }
      x.restore();
      /* A side-on bank. Surface at 77, the dock boards four pixels above it. */
      for (let y = 77; y < DH; y++) f(mix('#419ba6', '#153d59', (y - 77) / 22), 0, y, DW, 1);
      for (let i = 0; i < 18; i++) {
        const q = (i * 67) % DW;
        for (let d = 0; d < 16; d++) f('rgba(172,247,229,.05)', q - d / 2, 77 + d, 2 + i % 4, 1);
        f('#9ce3dc', q, 77, 3 + i % 6, 1);
      }
      if (P.K > 1) {
        // Fine broken ripples and flecks of light over the deeper bands.
        for (let i = 0; i < 120; i++) {
          const q = P.fr() * DW, depth = P.fr() ** 2 * 15;
          P.hair('rgba(196,245,238,.22)', q, 77 + depth, 3 + Math.floor(P.fr() * 12), 1);
        }
        P.grain(['rgba(163,234,231,.24)', 'rgba(10,46,66,.18)'], 0, 78, DW, 20, 620);
      }
      f('rgba(8,31,44,.36)', 0, 77, J, 6);
      for (let q = 6; q < J; q += 22) {
        f('#233e47', q, 77, 4, 23); f('#406164', q + 3, 78, 1, 22);
        f('#a1d8d5', q - 2, 77, 8, 1);
      }
      for (let i = 0; i < 48; i++) {
        const q = i * 5, y = 99 - Math.round(1.6 * Math.cos(i * .44));
        ell(i % 2 ? '#183545' : '#264654', q, y, 5, 2);
        if (i % 5 === 0) for (let j = 0; j < 3; j++)
          for (let d = 0; d < 4 + (j * 5 + i) % 7; d++)
            f(['#276c68','#439482','#367e73'][j], q + j * 2 + Math.sin(d * .7 + j), y - d, 1, 1);
      }
    } else {
      const sl = DPAL.stone; f(sl, 0, 86, 128, 14); f(DPAL.stoneLt, 0, 86, 128, 1); for (let q = 0; q < 128; q += 10) f(DPAL.stoneDk, q, 87, 1, 13); f(DPAL.stoneDk, 0, 92, 128, 1); f(DPAL.stoneDk, 127, 86, 1, 14);
      f('#3a3434', 112, 79, 6, 7); f('#5a5450', 111, 78, 8, 2);
      if (P.K > 1) { /* the quay's dressed blocks: lit edges, tool marks, weed at the waterline; the bollard's cap */ for (let q = 0; q < 128; q += 10) { P.hair(DPAL.stoneLt, q + 1, 87, 1, 5 * P.K); P.hair(DPAL.stoneLt, q + 1, 93, 1, 7 * P.K); P.hair(mix(DPAL.stoneDk, '#000000', .2), q + 10 - P.u, 87, 1, 13 * P.K); }
        P.hair(DPAL.stoneLt, 0, 93, 128 * P.K, 1); P.grain([DPAL.stoneDk, DPAL.stoneLt, mix(sl, '#000000', .1)], 0, 87, 127, 13, 900); P.grain(['#4a6a3a', '#3a5a32'], 0, 97, 127, 3, 120); P.hair('#7a7470', 111, 78, 8 * P.K, 1); P.hair('#2a2424', 117 - P.u, 80, 1, 6 * P.K); P.grain('#2a2424', 112, 80, 5, 6, 10); }
      const t = Math.max(1, o.tier || 0), b = (D.BOATS || []).find(r => r[2] === t); if (o.tier) { ship(P, 132, 97, t, b ? b[6] : '#a07a4f', 2.2); if (P.K > 1) for (let q = 0; q < 16 * P.K; q++) P.dot('#c8b080', 116 + q / P.K, 81 + q / P.K * .5); else for (let q = 0; q < 16; q++) f('#c8b080', 116 + q, 81 + Math.round(q * .5), 1, 1); }
      for (let i = 0; i < 12; i++) f('rgba(255,255,255,.35)', 130 + Math.floor(rnd() * 110), 97 + Math.floor(rnd() * 3), 4, 1);
    }
  } else if (kind === 'thieve') {
    skyBand(P, T, st, rnd, 40);
    [[-12, 70, 56, [[8, 12], [44, 12], [8, 34]], 26, 30], [60, 80, 60, [[8, 10], [62, 10], [8, 32], [62, 32]], 34, 46], [142, 70, 54, [[8, 12], [50, 12]], 30, 12], [214, 60, 58, [[10, 12], [38, 30]], 12, 30]]
      .forEach(([fx, w, h, wins, door, sign]) => facade(P, fx, 82, w, h, st, rnd, { windows: wins, door, sign, signCol: pick(['#c8483a', '#3f7fbf', '#e6b84a', '#7ab04a'], rnd) }));
    flagstones(P, mix(road, '#8a8478', .35), 82, rnd);
    for (const [sx, cols] of [[12, ['#e0405a', '#f0d060', '#7ab04a']], [180, ['#c87a3a', '#e8dcc0', '#8a6a9a']]]) {
      f(DPAL.woodDk, sx + 1, 58, 2, 30); f(DPAL.woodDk, sx + 39, 58, 2, 30);
      for (let k = 0; k < 6; k++) { const ac = k % 2 ? '#f4ecd8' : pick(['#b8483a', '#3f7fbf', '#4a8a5a'], () => sx / 300); f(ac, sx - 2 + k * 8, 52, 8, 7); f(mix(ac, '#000000', .2), sx - 2 + k * 8, 59, 8, 1); f(ac, sx + k * 8, 60, 4, 1); }
      f(DPAL.wood, sx, 78, 42, 10); f(DPAL.woodLt, sx, 78, 42, 1); for (let q = 0; q < 8; q++) { ell(cols[q % 3], sx + 4 + q * 5, 76, 2.4, 2); if (P.K > 1) { P.ell(mix(cols[q % 3], '#000000', .25), sx + 4.4 + q * 5, 77, 1.8, .7); P.dot(mix(cols[q % 3], '#ffffff', .6), sx + 3 + q * 5, 75); P.dot('#3a5a2a', sx + 4 + q * 5, 74 + P.u); } }
      if (P.K > 1) { P.hair('#f0d8a0', sx, 78, 42 * P.K, 1); for (let q = sx + 6; q < sx + 42; q += 7) P.hair(DPAL.woodDk, q, 79, 1, 9 * P.K); P.grain([DPAL.woodDk, '#c8a070'], sx, 79, 42, 9, 90); P.hair(DPAL.woodDk, sx, 88 - P.u, 42 * P.K, 1);
        for (let k = 0; k < 6; k++) { const ax = sx - 2 + k * 8; P.hair('rgba(255,255,255,.35)', ax, 52, 8 * P.K, 1); P.hair('rgba(0,0,0,.25)', ax + 8 - P.u, 52, 1, 7 * P.K); for (let q = 0; q < 8; q += 2) P.dot('rgba(0,0,0,.2)', ax + q + P.u, 58); }
        for (const px2 of [sx + 1, sx + 39]) { P.hair(mix(DPAL.woodDk, '#ffffff', .2), px2, 58, 1, 30 * P.K); P.grain('#2a1a10', px2, 59, 2, 28, 10); } } }
    /* no bystanders: the only person in the picture is the one you are picking (owner, 26 Nov 2026: "why are there
       random characters on the skill screen previews?") */
  } else if (kind === 'train') {
    skyBand(P, T, st, rnd, 60); P.ridge(T.hills[0], 48, 4, town.length); backTown(P, T, st, rnd, 60); P.ridge(T.hills[1], 62, 2, town.length + 1);
    for (let q = -6; q < DW; q += 9) { ell(mix(st.leaf, '#000000', .25), q + 4, 70, 7, 6); ell(st.leaf, q + 3, 68, 5, 4); if (rnd() < .3) f(pick(FLOWERS, rnd), q + 2, 66, 1, 1); }
    if (P.K > 1) { /* the hedge in leaves: lit clusters on top, dark hollows below */ const lf = st.leaf, lt = mix(lf, '#ffffff', .25), dk = mix(lf, '#000000', .38), dd = mix(lf, '#000000', .5);
      for (let i = 0; i < 1100; i++) { const hx = P.fr() * DW, hy = 63 + P.fr() * 13, c = hy < 67 ? (i % 3 ? lt : lf) : hy < 71 ? (i % 2 ? lf : dk) : (i % 2 ? dk : dd); P.dot(c, hx, hy); if (hy < 69 && i % 4 === 0) P.dot(dk, hx + P.u, hy + P.u); } }
    grassy(P, T, st, rnd, 74); for (let i = 0; i < 30; i++) { const fc2 = pick(FLOWERS, rnd), fx = Math.floor(rnd() * DW), fy = 78 + Math.floor(rnd() * 20); f(fc2, fx, fy, 1, 1); if (P.K > 1) { P.dot(mix(fc2, '#ffffff', .5), fx, fy); P.dot('#e8c040', fx + P.u, fy + P.u); P.hair(mix(T.ground, '#1e2a14', .3), fx + P.u, fy + 1, 1, 2); } }
    put(A.treeSprite(TREE_OF[town] || 'normal'), 196, 82 - 48);
    trapBig(P, 26, 92); trapBig(P, 172, 90); trapBig(P, 206, 97);
    const fc = mix(st.walls[0], '#5a3a26', .6); for (let q = 0; q < 56; q += 10) f(fc, q, 72, 2, 10); f(fc, 0, 75, 56, 1); f(fc, 0, 79, 56, 1); fenceFine(P, fc, 0, 56, 10, 72, 10, [[75, 1], [79, 1]]);
  } else if (kind === 'course') {
    /* Athleticism's gauntlet: a fenced yard on the edge of town, raked sand where the frames stand (the work rig draws
       the bag, the pendulum and the gantry at the hero's scale), a bench with a bucket and towel, spare weights */
    skyBand(P, T, st, rnd, 60); P.ridge(T.hills[0], 48, 4, town.length); backTown(P, T, st, rnd, 60); P.ridge(T.hills[1], 62, 2, town.length + 3);
    grassy(P, T, st, rnd, 72);
    const fc = mix(st.walls[0], '#5a3a26', .6); for (let q = 4; q < DW; q += 20) { f(fc, q, 62, 2, 14); f(mix(fc, '#ffffff', .2), q, 62, 1, 14); } f(fc, 0, 65, DW, 2); f(fc, 0, 71, DW, 2); fenceFine(P, fc, 4, DW, 20, 62, 14, [[65, 2], [71, 2]]);
    const sand = mix(T.ground, '#d8c090', .55); ell(sand, 120, 95, 98, 7); ell(mix(sand, '#ffffff', .14), 120, 94, 82, 4); for (let i = 0; i < 34; i++) f(mix(sand, '#000000', .18), 34 + Math.floor(rnd() * 172), 90 + Math.floor(rnd() * 9), 2, 1);
    if (P.K > 1) { /* rake lines following the oval, grit */ for (let r = 0; r < 5; r++) for (let q = -1; q <= 1; q += .006) { const a = q * Math.PI / 2, xx = 120 + Math.sin(a) * (90 - r * 14), yy = 95.5 - Math.cos(a) * (5.6 - r * .9); if (Math.abs(Math.sin(a * 40 + r)) < .9) P.dot(mix(sand, '#000000', .14), xx, yy); }
      for (let i = 0; i < 900; i++) { const a = P.fr() * Math.PI * 2, rr = Math.sqrt(P.fr()), gx = 120 + Math.cos(a) * rr * 96, gy = 95 + Math.sin(a) * rr * 6.6; P.dot(i % 3 ? mix(sand, '#000000', .1) : mix(sand, '#ffffff', .2), gx, gy); } }
    /* both stand inside the middle of the picture, which is all a narrow work scene shows, clear of the three frames */
    f(DPAL.wood, 62, 86, 22, 2); f(DPAL.woodLt, 62, 86, 22, 1); f(DPAL.woodDk, 64, 88, 2, 6); f(DPAL.woodDk, 80, 88, 2, 6); f('#7a8a96', 65, 80, 7, 6); f('#9aaab6', 65, 80, 7, 1); f('#8fc0e0', 66, 81, 5, 1); f('#e8dcc0', 75, 84, 7, 2); f('#c8bca0', 75, 85, 7, 1);
    ell('#b89858', 158, 90, 5, 4); ell('#a88848', 168, 91, 5, 4); ell('#c8a868', 163, 85, 5, 4); f('#8a6a42', 162, 81, 2, 1); ell(DPAL.stone, 176, 92, 4, 3); ell(DPAL.stoneLt, 175, 91, 2, 1);
    if (P.K > 1) { /* the bench's grain, the bucket's hoops and water, the towel's weave; the sandbags' seams and ties */ P.hair('#f0d8a0', 62, 86, 22 * P.K, 1); P.grain(DPAL.woodDk, 62, 86.5, 22, 1.5, 20); P.hair('#5a6a76', 65, 82.5, 7 * P.K, 1); P.hair('#5a6a76', 65, 84.5, 7 * P.K, 1); P.hair('#c8e8ff', 66, 81, 3 * P.K, 1); P.dot('#ffffff', 66.4, 80.4);
      for (let q = 75; q < 82; q += .67) P.dot('#a89c80', q, 84.67 + ((q * 3) % 2 > 1 ? P.u : 0));
      for (const [bx, by, bc] of [[158, 90, '#b89858'], [168, 91, '#a88848'], [163, 85, '#c8a868']]) { P.ell(mix(bc, '#ffffff', .22), bx - 1.4, by - 1.6, 2.4, 1.2); P.ell(mix(bc, '#000000', .2), bx + .6, by + 2.6, 3.8, .8); for (let q = -3; q <= 3; q += .67) P.dot(mix(bc, '#3a2a1a', .4), bx + q, by + (q > 0 ? P.u : 0)); P.grain(mix(bc, '#000000', .12), bx - 4, by - 3, 8, 6, 14); }
      P.dot('#ffffff', 174.4, 90.4); P.grain(DPAL.stoneDk, 173, 91, 6, 3, 8); }
  } else if (kind === 'drill' && key === 'melee') {
    /* Melee's training yard: a fenced square of packed earth on the edge of town, worn pale where feet circle the pell
       (the work rig draws the dummy at the hero's scale), the weapon rack and water butt on the left, the sand pit on
       the right; the middle of the picture is left clear for the hero and the target */
    skyBand(P, T, st, rnd, 60); P.ridge(T.hills[0], 48, 4, town.length); backTown(P, T, st, rnd, 60); P.ridge(T.hills[1], 62, 2, town.length + 4);
    const earth = mix(T.ground, '#a8865e', .82), earthLt = mix(earth, '#f0dcb0', .3), earthDk = mix(earth, '#2a1a10', .25);
    f(earth, 0, 72, DW, DH - 72); f(mix(earth, '#ffffff', .15), 0, 72, DW, 1);
    const fc = mix(st.walls[0], '#5a3a26', .6); for (let q = 2; q < DW; q += 16) { f(fc, q, 58, 3, 16); f(mix(fc, '#ffffff', .2), q, 58, 1, 16); f(fc, q + 1, 56, 1, 2); } f(fc, 0, 61, DW, 2); f(fc, 0, 67, DW, 2); fenceFine(P, fc, 2, DW, 16, 58, 16, [[61, 2], [67, 2]]);
    ell(earthLt, 120, 93, 64, 5.5); ell(mix(earthLt, '#ffffff', .12), 120, 92.6, 44, 3.4);
    for (let i = 0; i < 40; i++) f(i % 2 ? earthDk : earthLt, Math.floor(rnd() * DW), 74 + Math.floor(rnd() * 25), 2, 1);
    /* the weapon rack: two uprights and a rail, wooden wasters and a spear leaning, a round shield hung on the end */
    f(DPAL.woodDk, 14, 66, 2, 22); f(DPAL.woodDk, 46, 66, 2, 22); f(DPAL.wood, 13, 70, 36, 2); f(DPAL.woodLt, 13, 70, 36, 1); f(DPAL.wood, 13, 84, 36, 2);
    for (const [wx, top, col] of [[19, 60, '#c8a070'], [25, 58, '#b8905a'], [31, 61, '#c8a070'], [37, 52, DPAL.woodLt]]) { f(col, wx, top, 2, 88 - top); f(mix(col, '#ffffff', .3), wx, top, 1, 88 - top); f(DPAL.woodDk, wx - 1, top + 7, 4, 1); }
    f(DPAL.iron, 37, 49, 2, 4); f(DPAL.ironLt, 37, 49, 1, 3); ell('#7a3a2a', 50, 76, 5, 5); ell('#a84a36', 49, 75, 3.6, 3.6); ell(DPAL.ironLt, 50, 76, 1.4, 1.4);
    /* the water butt with a dipper, a straw bale */
    f(DPAL.woodDk, 58, 78, 9, 11); f(DPAL.wood, 58, 78, 9, 1); f(DPAL.iron, 58, 81, 9, 1); f(DPAL.iron, 58, 86, 9, 1); f('#3a4a5a', 59, 79, 7, 1);
    f('#d8b860', 66, 84, 14, 6); f('#f0d890', 66, 84, 14, 1); f('#8a6a30', 70, 84, 1, 6); f('#8a6a30', 76, 84, 1, 6);
    /* the sand pit: a raked oval in a board edging */
    const sand = mix(T.ground, '#e8d4a0', .9); f(DPAL.wood, 160, 85, 66, 2); f(DPAL.woodLt, 160, 85, 66, 1); ell(sand, 193, 92, 32, 5); f(DPAL.woodDk, 160, 97, 66, 2); f(DPAL.woodDk, 160, 85, 2, 14); f(DPAL.woodDk, 224, 85, 2, 14);
    /* a pennant on the far fence post */ f(DPAL.woodDk, 210, 44, 1, 16); for (let j = 0; j < 4; j++) f(j % 2 ? '#b8483a' : '#c8584a', 211, 45 + j, 7 - j * 1.6, 1);
    if (P.K > 1) { const { hair, dot, grain, u } = P;
      /* packed earth: grit, scuffs and the circle of footprints round the pell */ grain([earthDk, earthLt, mix(earth, '#000000', .12)], 0, 73, DW, 27, 2200);
      for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, fx = 120 + Math.cos(a) * (36 + (i % 3) * 6), fy = 93 + Math.sin(a) * 4; if (fx > 92 && fx < 140 && fy > 90) continue; hair(earthDk, fx, fy, 2, 1); hair(earthDk, fx + 1, fy + u * 2, 1, 1); }
      for (let i = 0; i < 18; i++) { const sx = 4 + P.fr() * 232, sy = 76 + P.fr() * 22; hair(mix(earth, '#000000', .2), sx, sy, 3 + Math.floor(P.fr() * 5), 1); hair(earthLt, sx, sy - u, 2 + Math.floor(P.fr() * 4), 1); }
      /* the rack's grain and pegs; the wasters' grips bound in leather; the shield's boss and planks */ grain(DPAL.woodDk, 13, 70, 36, 2, 30); for (const px of [15, 47]) { hair(mix(DPAL.woodDk, '#ffffff', .2), px - 1, 66, 1, 22 * P.K); dot('#c8c0b0', px - 1, 71); }
      for (const wx of [19, 25, 31]) for (let y = 0; y < 3; y += 2 * u) hair('#5a3a22', wx, 76 + y, 2 * P.K, 1); for (let y = 49; y < 53; y += u) dot('#ffffff', 37 + u, y);
      for (let q = -4; q <= 4; q += 2) hair('#6a2a1e', 50 + q, 71.5, 1, 9 * P.K); dot('#ffffff', 49.4, 75.4); hair('#d8c8a0', 46, 73, 1, 2);
      /* the butt's staves, water lit, the dipper's handle; straw ends */ for (let q = 59; q < 67; q += 1.5) hair('#2a1a10', q, 79, 1, 10 * P.K); hair('#8ab0d0', 59, 79, 4 * P.K, 1); hair(DPAL.woodLt, 64, 74, 1, 5 * P.K); dot(DPAL.woodLt, 64.4, 74);
      for (let i = 0; i < 40; i++) hair(i % 2 ? '#a88830' : '#fff0b0', 66 + P.fr() * 14, 85 + P.fr() * 5, 2 + Math.floor(P.fr() * 2), 1); for (const [x, y] of [[65, 86], [65, 88], [80, 85], [80, 89]]) hair('#f0d890', x, y, 2, 1);
      /* sand: rake lines along the oval, grit, a footprint or two */ for (let r = 0; r < 4; r++) for (let q = -1; q <= 1; q += .01) { const a = q * Math.PI / 2, xx = 193 + Math.sin(a) * (29 - r * 7), yy = 92.5 - Math.cos(a) * (3.8 - r * .8); if (Math.abs(Math.sin(a * 30 + r)) < .85) dot(mix(sand, '#000000', .16), xx, yy); }
      grain([mix(sand, '#ffffff', .25), mix(sand, '#000000', .1)], 164, 88, 58, 9, 500); for (const [x, y] of [[178, 93], [186, 91], [206, 94]]) { hair(mix(sand, '#000000', .28), x, y, 2, 1); hair(mix(sand, '#000000', .28), x + 1, y + 1, 1, 1); }
      P.grain(DPAL.woodDk, 160, 85, 66, 2, 40); for (let q = 162; q < 224; q += 10) dot('#c8c0b0', q, 85.4);
      /* the pennant's stitching */ hair('#e8b098', 211, 45, 6 * P.K, 1); }
  } else if (kind === 'drill') {
    /* Ranged's archery range: a mown meadow running away from the shooting line to a row of butts against the far
       hedge, flags on poles to show the wind; a bench with a quiver and a bow rack by the line, spare bales; the
       hero's own target (drawn by the work rig) stands in the middle, the far butts behind it */
    skyBand(P, T, st, rnd, 56); P.ridge(T.hills[0], 46, 4, town.length); backTown(P, T, st, rnd, 56); P.ridge(T.hills[1], 60, 2, town.length + 5);
    for (let q = -6; q < DW; q += 9) { ell(mix(st.leaf, '#000000', .25), q + 4, 66, 7, 5); ell(st.leaf, q + 3, 64, 5, 3.4); }
    if (P.K > 1) { const lf = st.leaf, lt = mix(lf, '#ffffff', .25), dk = mix(lf, '#000000', .38), dd = mix(lf, '#000000', .5);
      for (let i = 0; i < 1000; i++) { const hx = P.fr() * DW, hy = 60 + P.fr() * 10, c = hy < 63 ? (i % 3 ? lt : lf) : hy < 67 ? (i % 2 ? lf : dk) : (i % 2 ? dk : dd); P.dot(c, hx, hy); } }
    grassy(P, T, st, rnd, 69);
    /* mown lanes: paler stripes running away from the line */ for (let y = 73; y < DH; y += 6) f(mix(T.ground, '#ffffff', .08), 0, y, DW, 3);
    /* the far butts against the hedge: small, with their faces, and flags at the ends */
    for (const bx of [132, 154, 176, 198, 220]) { f('#d8b860', bx, 64, 8, 6); f('#f0d890', bx, 64, 8, 1); ell('#f0e6cc', bx + 4, 66.5, 2.4, 2.4); ell('#c8483c', bx + 4, 66.5, 1.2, 1.2); f(DPAL.woodDk, bx + 1, 70, 1, 2); f(DPAL.woodDk, bx + 6, 70, 1, 2); }
    for (const px of [126, 232]) { f(DPAL.woodDk, px, 46, 1, 26); for (let j = 0; j < 4; j++) f(j % 2 ? '#c8584a' : '#b8483a', px + 1, 47 + j, 8 - j * 2, 1); }
    /* the bench by the shooting line: a quiver of arrows, a bow on the rack */
    f(DPAL.wood, 16, 82, 30, 2); f(DPAL.woodLt, 16, 82, 30, 1); f(DPAL.woodDk, 18, 84, 2, 6); f(DPAL.woodDk, 42, 84, 2, 6);
    f('#8a5a36', 22, 72, 6, 10); f('#a86a40', 22, 72, 6, 1); for (const [ax, c] of [[23, '#c8483c'], [25, '#e8e0d0'], [27, '#4a7ac8']]) { f('#c8a070', ax, 66, 1, 6); f(c, ax, 66, 1, 2); }
    f(DPAL.woodDk, 54, 64, 2, 26); f(DPAL.woodDk, 52, 66, 6, 1); for (let j = 0; j < 20; j++) f(DPAL.woodLt, 58 + Math.round(Math.sin(j / 19 * Math.PI) * 4), 67 + j, 1, 1); f('#e8e0d0', 58, 67, 1, 20);
    /* spare bales and a basket of arrows on the right */ f('#d8b860', 196, 86, 16, 7); f('#f0d890', 196, 86, 16, 1); f('#d8b860', 212, 87, 14, 6); f('#f0d890', 212, 87, 14, 1); for (const x of [200, 208, 216, 222]) f('#8a6a30', x, 86, 1, 7);
    f('#8a6a42', 172, 86, 10, 7); f('#a8845a', 172, 86, 10, 1); for (const ax of [174, 176, 178, 180]) { f('#c8a070', ax, 80, 1, 6); f(ax % 4 ? '#c8483c' : '#e8e0d0', ax, 80, 1, 2); }
    if (P.K > 1) { const { hair, dot, grain, u } = P;
      /* the far butts' straw and target rings, the flags' hems */ for (const bx of [132, 154, 176, 198, 220]) { grain(['#b8963a', '#f0d890'], bx, 65, 8, 5, 18); dot('#3a3a44', bx + 4, 64.4); dot('#4a7ac8', bx + 2.4, 66.4); dot('#4a7ac8', bx + 5.4, 66.4); dot('#f0c040', bx + 4, 66.4); }
      for (const px of [126, 232]) { hair('#e8b098', px + 1, 47, 7 * P.K, 1); hair(mix(DPAL.woodDk, '#ffffff', .25), px, 46, 1, 26 * P.K); }
      /* the bench's grain; the quiver's stitching and strap; the bow's grip and string */ grain(DPAL.woodDk, 16, 82, 30, 2, 24); for (let y = 73; y < 82; y += 2 * u) dot('#5a3a20', 22 + u, y); hair('#c8a070', 25, 72, 1, 10 * P.K); hair('#5a3a22', 60, 75, 2, 4 * P.K);
      /* the basket's weave, the bales' twine and strands */ for (let y = 87; y < 93; y += 1.5) for (let x = 172; x < 182; x += 2) dot(y % 3 ? '#5a3a22' : '#c8a070', x + (y % 3 ? 0 : 1), y);
      for (let i = 0; i < 70; i++) hair(i % 2 ? '#b8963a' : '#fff0b0', 196 + P.fr() * 30, 87 + P.fr() * 6, 2 + Math.floor(P.fr() * 2), 1);
      /* a peg and the shooting-line rope at the hero's feet */ hair('#f4ecd8', 84, 96, 1, 2 * P.K); hair('#e8dcc0', 70, 97, 16 * P.K, 1); }
  } else if (kind === 'farm') {
    /* the farm (owner, 28 Nov 2026): the barn behind the hero, the field fence, a scarecrow, and the tilled plot the hero
       hoes; the crops themselves stand on it from the live save (js/farm_scene.js), so they grow while you watch */
    skyBand(P, T, st, rnd, 62); P.ridge(T.hills[0], 52, 4, town.length); backTown(P, T, st, rnd, 64, 60); P.ridge(T.hills[1], 66, 2, town.length + 2);
    grassy(P, T, st, rnd, 78);
    const fc = mix(st.walls[0], '#5a3a26', .6); for (let q = 50; q < DW; q += 18) { f(fc, q, 68, 2, 12); f(mix(fc, '#ffffff', .2), q, 68, 1, 12); } f(fc, 50, 71, DW - 50, 2); f(fc, 50, 75, DW - 50, 1); fenceFine(P, fc, 50, DW, 18, 68, 12, [[71, 2], [75, 1]]);
    /* the barn: about 5 m to the eaves at the hero's 5.3 cm a pixel would not fit, so it stands well back (smaller) */
    const barn = '#9a4a36', barnDk = mix(barn, '#000000', .3), barnLt = mix(barn, '#ffffff', .18);
    f(barn, 6, 50, 40, 32); for (let q = 8; q < 46; q += 4) f(barnDk, q, 50, 1, 32); f(barnLt, 6, 50, 40, 1);
    if (P.K > 1) { /* the boards' grain and nail rows, the roof's slope at the fine pixel in shingle courses */ for (let q = 8; q < 46; q += 4) { P.hair(barnLt, q + 1, 50, 1, 32 * P.K); P.dot('#2a1a14', q + 2, 53); P.dot('#2a1a14', q + 2, 78); } P.grain([barnDk, barnLt], 6, 51, 40, 31, 420);
      for (let i = 0; i < 14 * P.K; i++) { const j = i / P.K, c = Math.floor(j) % 3 ? '#6a4a3a' : '#7a5a46'; f(c, 4 + j, 50 - j, 44 - j * 2, P.u); if (i % P.K === 0) for (let q = 4 + j + (Math.floor(j) % 2) * 1.5; q < 48 - j; q += 3) P.dot('#4a3026', q, 50 - j); } P.dot('#8a6a56', 18, 36 + P.u); }
    else for (let j = 0; j < 14; j++) f(j % 3 ? '#6a4a3a' : '#7a5a46', 4 + j, 50 - j, 44 - j * 2, 1);
    f('#5a3a2e', 4, 50, 44, 1);
    f('#3a2420', 18, 62, 16, 20); f('#e8dcc0', 18, 62, 16, 1); if (P.K > 1) for (let j = 0; j < 16 * P.K; j++) { const t = j / P.K; P.dot('#e8dcc0', 18 + t, 62 + t * 20 / 16); P.dot('#e8dcc0', 33 + 2 * P.u - t, 62 + t * 20 / 16); P.dot('#b8ac90', 18 + t, 62 + t * 20 / 16 + P.u); } else for (let j = 0; j < 16; j++) { f('#e8dcc0', 18 + j, 62 + Math.round(j * 20 / 16), 1, 1); f('#e8dcc0', 33 - j, 62 + Math.round(j * 20 / 16), 1, 1); }
    f('#e8dcc0', 22, 40, 8, 6); f('#3a2420', 23, 41, 6, 4); f('#c8a050', 24, 42, 4, 2);
    if (P.K > 1) { P.grain('#2a1814', 18, 63, 16, 19, 70); for (let q = 0; q < 12; q++) P.hair(q % 2 ? '#f0d890' : '#a88030', 24 + P.fr() * 4, 42 + P.fr() * 1.2, 1 + Math.floor(P.fr() * 4), 1); }
    /* hay at the barn door, a water butt by it */
    ell('#d8b860', 52, 82, 7, 4); ell('#f0d890', 51, 80, 5, 2); f(DPAL.woodDk, 40, 74, 7, 9); f(DPAL.wood, 40, 74, 7, 1); f('#3a4a5a', 41, 75, 5, 1); f(DPAL.iron, 40, 77, 7, 1); f(DPAL.iron, 40, 81, 7, 1);
    if (P.K > 1) { /* straws in the heap, staves and hoops on the butt */ for (let i = 0; i < 70; i++) { const hx = 45.5 + P.fr() * 13, hy = 78.5 + P.fr() * 6.5; if (((hx - 52) / 7) ** 2 + ((hy - 82) / 4) ** 2 < 1) P.hair(i % 3 ? '#a88830' : '#fff0b0', hx, hy, 2 + Math.floor(P.fr() * 3), 1); }
      for (let q = 41; q < 47; q += 1.5) P.hair('#2a1a10', q, 75, 1, 8 * P.K); P.hair('#c8c8d0', 40, 77, 7 * P.K, 1); P.hair('#c8c8d0', 40, 81, 7 * P.K, 1); P.hair('#8ab0d0', 41, 75, 3 * P.K, 1); }
    /* the tilled plot: ridges and furrows running away from you, darker as they go under */
    const soil = '#6e4a2e', soilDk = '#4a3020', soilLt = '#94683e';
    f(soil, 60, 84, DW - 60, DH - 84); f(soilLt, 60, 84, DW - 60, 1);
    for (let y = 86; y < DH; y += 3) { f(soilDk, 62, y, DW - 62, 1); f(soilLt, 62, y + 1, DW - 62, 1); }
    for (let i = 0; i < 40; i++) f(i % 2 ? soilLt : soilDk, 62 + Math.floor(rnd() * (DW - 64)), 85 + Math.floor(rnd() * 14), 1, 1);
    f(mix(T.ground, soil, .5), 58, 84, 3, DH - 84);
    if (P.K > 1) { /* crumbs of earth, small stones and a lit crest along each ridge */ for (let y = 86; y < DH; y += 3) { P.hair(mix(soilLt, '#ffffff', .15), 62, y + 1, (DW - 62) * P.K, 1); P.fade(soilDk, 62, y - 1, DW - 62, 1, y, true); }
      for (let i = 0; i < 1500; i++) { const gx = 60 + P.fr() * (DW - 60), gy = 84.4 + P.fr() * 15.6; P.dot(i % 3 === 0 ? soilLt : i % 3 === 1 ? soilDk : '#5a3c24', gx, gy); }
      for (let i = 0; i < 26; i++) { const gx = 64 + P.fr() * (DW - 68), gy = 86 + P.fr() * 13; P.dot('#9a9088', gx, gy); P.dot('#c8c0b4', gx, gy - P.u); P.dot('#4a3020', gx + P.u, gy + P.u); } P.grain([soil, mix(T.ground, soil, .3)], 58, 84, 3, DH - 84, 60); }
    /* the scarecrow at the far side of the plot: a cross of poles, an old coat, a straw hat (about 1.6 m, 30 px) */
    const sx = 198; f(DPAL.woodDk, sx, 56, 2, 30); f(DPAL.woodDk, sx - 8, 63, 18, 2); f('#5a6a8a', sx - 5, 62, 12, 11); f('#4a5a78', sx - 5, 72, 12, 2); f('#d8b860', sx - 8, 64, 2, 3); f('#d8b860', sx + 8, 64, 2, 3);
    ell('#e8d0a0', sx + 1, 57, 3, 3); f('#d8b860', sx - 4, 53, 10, 2); f('#c8a040', sx - 2, 50, 6, 3); f('#3a2a1e', sx, 57, 1, 1); f('#3a2a1e', sx + 2, 57, 1, 1);
    if (P.K > 1) { /* straw poking from the cuffs and hem, a patch on the coat, buttons, a stitched mouth, the hat's band */ for (let i = 0; i < 10; i++) { P.hair(i % 2 ? '#f0d890' : '#a88830', sx - 8 + P.fr() * 2, 66.4 + P.fr() * 1.6, 1, 3 + Math.floor(P.fr() * 3)); P.hair(i % 2 ? '#f0d890' : '#a88830', sx + 8 + P.fr() * 2, 66.4 + P.fr() * 1.6, 1, 3 + Math.floor(P.fr() * 3)); P.hair('#d8b860', sx - 5 + P.fr() * 12, 74, 1, 2 + Math.floor(P.fr() * 4)); }
      f('#8a5a3a', sx + 2, 67, 3, 3); for (let q = 0; q < 3; q += .67) { P.dot('#e8dcc0', sx + 2 + q, 67); P.dot('#e8dcc0', sx + 2 + q, 70 - P.u); } P.dot('#e6c060', sx, 64); P.dot('#e6c060', sx, 67); P.dot('#e6c060', sx, 70);
      P.grain(['#4a5a78', '#6a7a9a'], sx - 5, 62, 12, 11, 40); for (let q = -1; q < 4; q += .67) P.dot('#7a4a2e', sx + q, 59 + ((q * 3) % 2 > 1 ? P.u : 0)); P.dot('#fff8e0', sx, 57); P.dot('#fff8e0', sx + 2, 57);
      P.hair('#8a3a2a', sx - 2, 52, 6 * P.K, 2); P.hair('#f0d890', sx - 4, 53, 10 * P.K, 1); P.grain('#a88030', sx - 2, 50, 6, 3, 10); P.hair(mix(DPAL.woodDk, '#ffffff', .2), sx, 56, 1, 30 * P.K); P.hair(mix(DPAL.woodDk, '#ffffff', .2), sx - 8, 63, 18 * P.K, 1); }
  } else {
    /* workshops: cooking, smithing, crafting, carpentry, magic and the rest */
    f(T.sky[1], 0, 0, DW, 14);
    const magic = kind === 'alch' || key === 'magic' || key === 'enchanting', wallCol = magic ? '#8a8a98' : undefined;
    facade(P, -4, 84, DW + 8, 64, st, rnd, { wall: wallCol, windows: [[22, 12], magic ? [96, 8] : [210, 12]], door: 74 });
    flagstones(P, mix(road, '#8a8478', .5), 84, rnd);
    if (key === 'cooking') {
      f(DPAL.stone, 148, 44, 46, 40); f(DPAL.stoneLt, 148, 44, 46, 1); for (let y = 48; y < 84; y += 5) for (let q = 148 + (y % 10 ? 0 : 4); q < 194; q += 9) f(DPAL.stoneDk, q, y, 1, 4); for (let y = 48; y < 84; y += 5) f(DPAL.stoneDk, 148, y, 46, 1);
      f('#1e1414', 156, 60, 30, 24); ell('#1e1414', 171, 60, 15, 6); ell(DPAL.fire, 171, 81, 12, 3); ell(DPAL.flame, 171, 81, 7, 2); f('#2a2a30', 163, 68, 16, 9); f('#3a3a42', 163, 68, 16, 1); f('#2a2a30', 170, 62, 1, 6); ell('rgba(235,235,240,.6)', 168, 63, 3, 2); ell('rgba(235,235,240,.4)', 174, 57, 4, 2);
      f(DPAL.wood, 28, 40, 34, 2); for (const [jx, col] of [[30, '#c87a3a'], [38, '#e8dcc0'], [46, '#7a9a5a'], [54, '#b8483a']]) { f(col, jx, 34, 6, 6); f(mix(col, '#ffffff', .3), jx, 34, 6, 1); }
      for (const hx of [104, 112, 122]) { f(DPAL.woodDk, hx, 24, 1, 5); ell('#7ab04a', hx, 31, 2.5, 3); }
      f(DPAL.wood, 18, 80, 36, 3); f(DPAL.woodLt, 18, 80, 36, 1); f(DPAL.woodDk, 20, 83, 2, 11); f(DPAL.woodDk, 50, 83, 2, 11); ell('#e8dcc0', 28, 79, 4, 1.6); ell('#c8483a', 40, 78, 3, 2); ell('#f0d060', 45, 79, 2, 1.4);
    } else if (key === 'smithing') {
      const brick = '#8a4a3a'; f(brick, 148, 50, 48, 34); for (let y = 52; y < 84; y += 4) { f(mix(brick, '#000000', .3), 148, y, 48, 1); for (let q = 148 + (y % 8 ? 3 : 0); q < 196; q += 6) f(mix(brick, '#000000', .3), q, y, 1, 4); }
      f('#2a1a14', 154, 54, 36, 8); f(DPAL.fire, 156, 56, 32, 5); f(DPAL.flame, 160, 57, 22, 2); ell('rgba(255,160,80,.25)', 172, 54, 26, 10);
      for (let y = 22; y < 50; y += P.u) { const w = P.rd(14 + (y - 22) * 1.1); f(DPAL.stoneDk, 172 - w, y, w * 2, P.u); } f(DPAL.stoneLt, 156, 22, 32, 1);
      /* no anvil painted here: the work rig stands the real one in front of the hero at their own scale (js/work_rig.js) */
      f(DPAL.woodDk, 30, 80, 10, 12); f(DPAL.wood, 30, 80, 10, 1); f('#3a4a5a', 31, 81, 8, 2);
      f(DPAL.woodDk, 204, 76, 14, 18); f(DPAL.wood, 204, 76, 14, 1); f('#3a4a5a', 205, 77, 12, 2); f(DPAL.iron, 204, 82, 14, 1); f(DPAL.iron, 204, 89, 14, 1);
      f(DPAL.woodDk, 18, 34, 34, 2); for (const tx of [22, 30, 38, 46]) { f(DPAL.iron, tx, 36, 1, 10); f(DPAL.ironLt, tx - 1, 46, 3, 2); }
    } else if (key === 'carpentry') {
      for (const lx of [152, 182]) { for (let j = 0; j < 14; j++) { f(DPAL.woodDk, lx - 3 + Math.floor(j / 2), 82 + j * .9 - 12, 1, 1); f(DPAL.woodDk, lx + 3 - Math.floor(j / 2), 82 + j * .9 - 12, 1, 1); } }
      f('#d8b878', 142, 70, 56, 4); f('#f0d8a0', 142, 70, 56, 1); f('#a8845a', 142, 73, 56, 1); f(DPAL.iron, 176, 62, 2, 9); f('#c8a070', 170, 60, 10, 3);
      for (let k = 0; k < 4; k++) for (let j = 0; j < 40; j++) f(k % 2 ? '#d8b878' : '#c8a060', 204 + k * 4 + Math.floor(j / 6), 44 + j, 3, 1);
      for (let i = 0; i < 40; i++) f(i % 2 ? '#f0d8a0' : '#d8b878', 136 + Math.floor(rnd() * 70), 86 + Math.floor(rnd() * 12), 1, 1);
      f(DPAL.woodDk, 24, 34, 30, 2); f(DPAL.iron, 26, 37, 14, 5); f(DPAL.ironLt, 26, 37, 14, 1); f(DPAL.wood, 40, 36, 5, 6); f(DPAL.wood, 46, 36, 2, 10);
    } else if (magic) {
      for (const [bx, w] of [[18, 34]]) { f(DPAL.woodDk, bx, 30, w, 54); for (let y = 32; y < 82; y += 10) { f(DPAL.wood, bx + 2, y + 8, w - 4, 2); for (let q = bx + 3; q < bx + w - 3; q += 3) f(pick(['#b8483a', '#3f7fbf', '#7a9a5a', '#c89a3a', '#7a5a9a'], rnd), q, y + 1, 2, 7); } }
      ell('rgba(160,180,255,.18)', 120, 94, 52, 5); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; f('#b8c8ff', Math.round(120 + Math.cos(a) * 48), Math.round(94 + Math.sin(a) * 4), 2, 1); }
      for (let i = 0; i < 12; i++) f(i % 2 ? '#e0d0ff' : '#b8c8ff', 60 + Math.floor(rnd() * 140), 20 + Math.floor(rnd() * 50), 1, 1);
      f('#3a3448', 160, 70, 26, 14); f('#4a4458', 160, 70, 26, 1); ell('#7a5ae0', 173, 68, 5, 3); ell('#c8b0ff', 172, 67, 2, 1);
    } else {
      f(DPAL.wood, 146, 72, 56, 4); f(DPAL.woodLt, 146, 72, 56, 1); f(DPAL.woodDk, 148, 76, 3, 16); f(DPAL.woodDk, 197, 76, 3, 16);
      f('#a0683a', 152, 68, 14, 4); f(mix('#a0683a', '#ffffff', .25), 152, 68, 14, 1); for (const [sx, col] of [[172, '#e8dcc0'], [180, '#3f7fbf'], [188, '#c8483a']]) { ell(col, sx, 69, 2.6, 3); f(DPAL.woodDk, sx - 1, 66, 3, 1); }
      f(DPAL.woodDk, 22, 28, 2, 34); f(DPAL.woodDk, 52, 28, 2, 34); f(DPAL.woodDk, 22, 28, 32, 2); f(DPAL.woodDk, 22, 60, 32, 2); f('#c89a6a', 25, 31, 26, 28); f(mix('#c89a6a', '#000000', .15), 38, 31, 13, 28);
      for (const bx of [110, 124]) { f(DPAL.woodDk, bx + 3, 24, 1, 4); ell('#8a6a42', bx + 3, 33, 4, 5); }
    }
    workshopFine(P, magic ? 'magic' : key);
  }
  return c;
}
Object.assign(A, { TOWN_STYLE: STYLE, townPainter: painter, townShip: ship, townSeeded: seeded, townMake: make, districtFor, DISTRICT_W: DW, DISTRICT_H: DH });
})();
