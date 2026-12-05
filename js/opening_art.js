/* Idlewick: the opening's own pictures (owner, 28 Nov 2026: "use the new interactive characters, motions etc to make the
   opening scene far more immersive"; played by js/intro.js). Original pixel art drawn in code with the town painter's
   material engine (js/town_scene.js A.townPx: five-step ramps, top-left light, an outline in each material's darkest
   colour) and the district painter's palette (js/towns.js, js/pixel_world.js A.TOWN):
   - the noon bell in its belfry, close up and side-on (64 x 64), swinging through five drawn angles, and the same
     belfry with only the rope left, swaying;
   - the belfry seen from above at town scale (32 x 32), built from the town's own bell-frame site piece, with the bell
     nudged a pixel either way as it swings, or the rope alone;
   - the road home seen side-on (320 x 180, the district's pixel scale, so the 24 x 32 hero walks it at 1.7 m): sky,
     far hills, the hedgerow and trees, and the road and its verge, each layer seamless so it can scroll for parallax;
     the season's touch on the verge; a signpost for Willowbrook;
   - Wren's envelope with its red wax seal (small on the lodging floor, large when opened) and the two halves of the
     seal as it breaks.
   Every scenery layer passes through the one dusk grade (A.dusk); the hero, the bell and the envelope do not. */
(() => {
const Q = window.DQ, A = Q.pixelArt; if (!A) return;
const cache = new Map(), memo = (k, make) => { if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };
/* one pixel size (owner, 5 Dec 2026): each piece is drawn at the scale the opening shows it at (k), one art pixel per
   design px; the town painter's Spr draws on the fine grid inside A.townAt(k) (outline, ellipses, polygons and lines
   rasterised afresh, grain in stone and wood). The big road layers are held in a byte-budgeted cache (A.lru). */
const FK = k => (A.fineK ? A.fineK(k || 1) : 1);
const at = (K, make) => (K > 1 && A.townAt ? A.townAt(K, make) : make());
const big = A.lru ? A.lru(96 * 1024 * 1024, 2) : null;
const note = (what, key, K, t0, c) => { if (K > 1 && A.fineNote) A.fineNote({ what, key, k: K, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); return c; };
const TP = () => A.townPx, mixc = (a, b, k) => (A.mix ? A.mix(a, b, k) : a);
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rot = (pts, a, px, py) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]); };

/* ---------- the belfry, close up (64 x 64), with its own patch of sky ---------- */
const SKY = { noon: ['#5a8ac8', '#6e9ad0', '#86acd8', '#9cbedc'], dusk: ['#2a2a54', '#4a3a64', '#8a5a6a', '#c8806a'], dawn: ['#3a4a7a', '#7a6a8a', '#c89a8a', '#e8c09a'], night: ['#0a0e1e', '#10162a', '#161e34', '#1c2640'] };
const ANGLES = [-26, -13, 0, 13, 26];
A.openingBelfry = (state = 'bell', i = 2, sky = 'noon', k = 1) => { const K = FK(k); return memo(`belfry:${state}:${i}:${sky}@${K}`, () => at(K, () => { const t0 = performance.now();
  const { Spr, fixed } = TP(), s = new Spr(64, 64);
  const stone = s.mat('#7e7a86'), stoneDk = s.mat('#5a5664'), wood = s.mat('#7a5232'), roof = s.mat('#a8463a'), bronze = s.mat('#c89640', { warm: '#fff0b8' }), iron = s.mat('#4a4a54'), rope = s.mat('#c8b48a');
  /* the roof, the two piers and the sill */
  s.poly([[2, 18], [32, 1], [62, 18], [58, 21], [6, 21]], roof); s.edges(roof); for (let x = 8; x < 58; x += 5) s.line(x, 19, x + 3, 14 - Math.abs(32 - x) * .25, roof, 1);
  /* dressed stone in courses: each block a shade of its own, the mortar dark, the joints staggered, a lichen spot or two */
  const moss = s.mat('#5e7a46'), rnd = A.townSeeded ? A.townSeeded('belfry-stone') : Math.random;
  const blocks = (x0, y0, w, h) => { for (let y = y0, row = 0; y < y0 + h; y += 4, row++) { let x = x0 - (row % 2 ? 3 : 0);
    while (x < x0 + w) { const bw = 5 + Math.floor(rnd() * 3), lv = [1.6, 2, 2, 2.4, 3][Math.floor(rnd() * 5)];
      for (let j = 0; j < 4; j++) for (let i = 0; i < bw; i++) { const X = x + i, Y = y + j; if (X < x0 || X >= x0 + w || Y >= y0 + h) continue; const mortar = j === 3 || i === bw - 1;
        s.set(X, Y, mortar ? stoneDk : stone, mortar ? 1 : (j === 0 || i === 0) ? Math.min(4, lv + 1) : lv); }
      if (rnd() < .12) s.dot(x + 1, y + 2, moss, 2); x += bw; } } };
  blocks(4, 20, 10, 44); blocks(50, 20, 10, 44);
  blocks(4, 58, 56, 6); s.line(4, 58, 59, 58, stone, 3);
  if (s.grain) { s.grain(stone, 3, .14); s.grain(stoneDk, 5, .1); s.grain(moss, 7, .2); } /* tooled stone on the fine grid */
  /* the arch over the opening, its voussoirs picked out */
  for (let x = 14; x < 50; x++) { const d = (x - 31.5) / 18, y = Math.round(21 + 8 * (1 - Math.sqrt(Math.max(0, 1 - d * d)))); for (let yy = 21; yy <= y; yy++) s.set(x, yy, (x - 14) % 6 === 5 ? stoneDk : stone, yy === y ? 1 : (x - 14) % 6 === 0 ? 3 : 2); }
  /* the headstock beam the bell hangs from */
  s.rect(12, 22, 40, 3, wood); if (s.grain) s.grain(wood, 11, .16); s.dot(31, 25, iron, 2); s.dot(32, 25, iron, 2);
  const a = (ANGLES[i] || 0) * Math.PI / 180, P = [32, 25];
  const twisted = (x0, y0, x1, y1) => { for (let y = Math.round(y0); y <= y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0), x = Math.round(x0 + (x1 - x0) * t); s.set(x, y, rope, y % 3 === 0 ? 1 : 3); s.set(x + 1, y, rope, y % 3 === 1 ? 1 : 2); } };
  if (state === 'bell') {
    /* the bell: crown, shoulder, waist and the flared lip, lit on its left; it turns on the beam */
    const body = [[28, 26], [36, 26], [38, 29], [39, 36], [41, 43], [46, 49], [46, 51], [18, 51], [18, 49], [23, 43], [25, 36], [26, 29]];
    s.poly(rot(body, a, ...P), bronze);
    /* cast bronze is round: light it across its own width (lit on the left, a bright streak, shadow on the right),
       measured in the bell's own frame so the light stays put on the metal as it swings */
    const half = ly => ly < 29 ? 4 + (ly - 26) * .7 : ly < 36 ? 6 + (ly - 29) * .15 : ly < 43 ? 7 + (ly - 36) * .3 : 9 + (ly - 43) * .8;
    { const KK = s.K || 1; for (let Y = 0; Y < 64 * KK; Y++) for (let X = 0; X < 64 * KK; X++) { if (s.gf(X, Y) !== bronze) continue; const [lx, ly] = rot([[(X + .5) / KK, (Y + .5) / KK]], -a, ...P)[0], u = (lx - 32) / Math.max(2, half(ly));
      s.sf(X, Y, bronze, u < -.7 ? 3 : u < -.42 ? 4 : u < -.1 ? 3 : u < .5 ? 2 : u < .85 ? 1 : 0); } } /* lit on the fine grid: the light's bands curve with the metal */
    const [l0, l1] = rot([[19, 49], [45, 49]], a, ...P); s.line(l0[0], l0[1], l1[0], l1[1], bronze, 1); /* the band at the lip */
    /* the clapper lags the swing a little */
    const [cx, cy] = rot([[32, 50]], a * .55, ...P)[0]; s.ell(cx, cy + 1, 2.2, 2.2, iron);
    /* the bell rope: from the wheel at the lip straight down past the sill to the ringing floor, its twist showing */
    const [r0] = rot([[34, 51]], a * .3, ...P); twisted(r0[0], r0[1], 33 + Math.round(a * 6), 63);
  } else {
    /* only the rope, from the empty beam down to the floor, swaying a bit guiltily */
    const sway = [-4, -2, 0, 2, 4][i] || 0; twisted(32, 25, 32 + sway, 63);
  }
  s.outline();
  const KK = s.K || 1, c = canvas(64 * KK, 64 * KK), x = c.getContext('2d'), bands = SKY[sky] || SKY.noon;
  bands.forEach((col, b) => { x.fillStyle = col; x.fillRect(0, b * 16 * KK, 64 * KK, 16 * KK); });
  if (KK > 1) bands.forEach((col, b) => { if (!b) return; x.fillStyle = bands[b - 1]; for (let X = 0; X < 64 * KK; X += 2) x.fillRect(X + (b % 2), b * 16 * KK, 1, 1); x.fillStyle = col; for (let X = 1; X < 64 * KK; X += 2) x.fillRect(X - (b % 2), b * 16 * KK - 1, 1, 1); }); /* the bands meet in a fine dither */
  if (sky === 'night' || sky === 'dusk') { x.fillStyle = '#f4ecd0'; for (const [sx, sy] of [[18, 30], [44, 34], [26, 44], [40, 28], [21, 52]]) { x.fillRect(sx * KK, sy * KK, 1, 1); if (KK > 2) { x.fillStyle = 'rgba(244,236,208,.45)'; x.fillRect(sx * KK - 1, sy * KK, 3, 1); x.fillRect(sx * KK, sy * KK - 1, 1, 3); x.fillStyle = '#f4ecd0'; } } }
  x.drawImage(s.canvas(), 0, 0); return note('opening-belfry', state + i, KK, t0, c); })); };
A.OPENING_BELL_ANGLES = ANGLES;
/* a pigeon on the belfry roof (11 x 8, facing left): sitting, then wings up and down as it flaps off at the first stroke */
/* polished (owner, 5 Dec 2026: direction A, docs/creature-polish.md batch 4): drawn by js/pixel_polish_4.js
   A.PEOPLE.pigeon on the same 11 x 9 town painter when that file is loaded */
A.openingPigeon = (frame = 'sit', k = 1) => { const K = FK(k); return memo('pigeon:' + frame + '@' + K, () => at(K, () => { const { Spr, fixed } = TP(); if (A.PEOPLE && A.PEOPLE.pigeon) return A.PEOPLE.pigeon(new Spr(11, 9), frame, fixed).canvas(); const s = new Spr(11, 9), body = s.mat('#8a8c9a'), wing = s.mat('#5e6070'), neck = s.mat('#5a8a7a', { warm: '#c8a0e0' }), beak = s.mat('#d8c8b0'), foot = s.mat('#d8707a');
  s.ell(6, 5.5, 3.6, 2.4, body); s.ell(2.6, 3.4, 1.7, 1.6, body); s.dot(2, 4, neck, 3); s.dot(3, 5, neck, 2); s.dot(0, 3, beak, 3); s.dot(2, 2, s.mat('#e86a2a'), 4);
  s.rect(9, 5, 2, 1, wing, { flat: 1 });
  if (frame === 'up') { s.poly([[5, 4], [8, 0], [10, 0], [8, 4]], wing); s.poly([[4, 4], [4, 1], [6, 1], [6, 4]], wing, { flat: 1 }); }
  else if (frame === 'down') { s.poly([[5, 6], [8, 8], [10, 8], [8, 5]], wing); }
  else { s.ell(6.5, 5, 2.4, 1.4, wing); s.dot(5, 8, foot, 2); s.dot(7, 8, foot, 2); }
  if (s.grain) s.grain(body, 13, .12); s.outline(); return s.canvas(); })); };

/* ---------- the belfry from above, at town scale (32 x 32): the town's own bell-frame site, the bell nudged or gone ---------- */
A.openingBelfryTop = (state = 'bell', nudge = 0, k = 1) => { const K = FK(k); return memo(`belfrytop:${state}:${nudge}@${K}`, () => at(K, () => { /* at the town shot's detail (js/intro.js) */
  const c = canvas(32 * K, 32 * K), x = c.getContext('2d'), piece = A.stagePiece ? A.stagePiece('bell', 4) : null; x.imageSmoothingEnabled = false; if (!piece) return c;
  const src = piece.canvas(), q = src.width / 32, bell = canvas(14 * q, 13 * q); bell.getContext('2d').drawImage(src, 9 * q, 9 * q, 14 * q, 13 * q, 0, 0, 14 * q, 13 * q);
  x.drawImage(src, 0, 0, 32 * K, 32 * K); x.clearRect(9 * K, 9 * K, 14 * K, 13 * K);
  if (state === 'bell') x.drawImage(bell, (9 + nudge) * K, 9 * K, 14 * K, 13 * K);
  else { /* the rope alone, its sway and twist on the fine grid */ const f = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a * K), Math.round(b * K), Math.max(1, Math.round(w * K)), Math.max(1, Math.round(h * K))); };
    for (let y = 9; y < 20; y += 1 / K) { const dx = nudge * (y - 9) / 11; f('#2a1c10', 15 + dx, y, 3, 1 / K); f('#c8b48a', 16 + dx, y, 1, 1 / K); if (K > 1 && Math.round(y * K) % 3 === 0) f('#e0d0a8', 16 + dx + (Math.round(y * K) % 2) / K, y, 1 / K, 1 / K); }
    f('#2a1c10', 15 + nudge, 20, 3, 1 + 1 / K); f('#e0d0a8', 16 + nudge, 20, 1, 1); }
  return c; })); };

/* ---------- the road home, side-on (320 x 180), four seamless layers for parallax ---------- */
const RW = 320, RH = 180, GROUND = 160; /* the hero's feet */
A.OPENING_ROAD = { w: RW, h: RH, ground: GROUND };
const wrapDraw = (x, img, X, Y, w, h) => { for (const o of [-RW, 0, RW]) x.drawImage(img, Math.round(X + o), Math.round(Y), w || img.width, h || img.height); };
/* (K: the fine grid the layer is painted on; a ridge is stepped one fine column at a time) */
const ridgeY = (i, base, amp, seed, cycles = [2, 5], K = 1) => { const t = i / RW * Math.PI * 2; return Math.round((base + Math.sin(t * cycles[0] + seed) * amp + Math.sin(t * cycles[1] + seed * 2) * amp * .35) * K) / K; };
/* the fine grid's own touches for the road: an ordered dither (Bayer 4 x 4) to blend the sky's bands and haze the far hills */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const rgb = c => { const h = String(c).replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const fineSky = (c, cols, K) => { const W = c.width, H = Math.min(c.height, 120 * K), x = c.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data, C = cols.map(rgb), band = 20 * K;
  for (let Y = 0; Y < H; Y++) { const t = Math.max(0, (Y - band / 2) / band), a = Math.min(C.length - 1, t | 0), b = Math.min(C.length - 1, a + 1), fr = t - (t | 0);
    for (let X = 0; X < W; X++) { const o = (Y * W + X) * 4, pick = fr > BAYER[(Y & 3) * 4 + (X & 3)] ? C[b] : C[a]; d[o] = pick[0]; d[o + 1] = pick[1]; d[o + 2] = pick[2]; d[o + 3] = 255; } }
  x.putImageData(im, 0, 0); };
const haze = (c, air, K) => { const W = c.width, H = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data, A0 = rgb(air), depth = 22 * K;
  for (let X = 0; X < W; X++) { let top = -1; for (let Y = 0; Y < H; Y++) { const o = (Y * W + X) * 4; if (d[o + 3] < 200) { top = -1; continue; } if (top < 0) top = Y;
    const t = 1 - (Y - top) / depth; if (t <= 0) continue; if (t * .7 > BAYER[(Y & 3) * 4 + (X & 3)]) { d[o] = (d[o] + A0[0]) >> 1; d[o + 1] = (d[o + 1] + A0[1]) >> 1; d[o + 2] = (d[o + 2] + A0[2]) >> 1; } } }
  x.putImageData(im, 0, 0); };
const ridge = (x, col, base, amp, seed, cycles = [2, 5], K = 1) => { x.fillStyle = col; for (let I = 0; I < RW * K; I++) { const i = I / K, y = ridgeY(i, base, amp, seed, cycles, K); x.fillRect(i, y, 1 / K, RH - y); } };
A.openingRoad = (town = 'willowbrook', season = 'autumn', k = 1) => { const K = FK(k), key = `road:${town}:${season}@${K}`; if (K > 1 && big) { const hit = big.get(key); if (hit) return hit; return big.set(key, roadAt(town, season, K)); } return memo(key, () => roadAt(town, season, 1)); };
const roadAt = (town, season, K) => { const t0 = performance.now(), q = 1 / K, sn = v => Math.round(v * K) / K;
  const T = (A.TOWN && A.TOWN[town]) || { sky: ['#a8d8ec', '#b8e0ee', '#cbe8ef'], hills: ['#8cbf74', '#79b04f'], ground: '#6aa244', path: '#cdb07a' };
  const st = (A.TOWN_STYLE && A.TOWN_STYLE[town]) || { leaf: '#5f9a45', walls: ['#e8dcc0'], roofs: ['#c8a050'] }, rnd = A.townSeeded ? A.townSeeded('road:' + town) : Math.random;
  const L = { sky: canvas(RW * K, RH * K), far: canvas(RW * K, RH * K), mid: canvas(RW * K, RH * K), near: canvas(RW * K, RH * K) };
  for (const c of Object.values(L)) { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (K > 1) x.scale(K, K); c.fineK = K; c.lw = RW; c.lh = RH; }
  const g = k => L[k].getContext('2d'), f = (x, col, a, b, w, h) => { if (!(w > 0) || !(h > 0)) return; x.fillStyle = col; if (K === 1) x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); else x.fillRect(sn(a), sn(b), Math.max(q, sn(w)), Math.max(q, sn(h))); };
  /* fine specks over a band (grass, road, hills): a lit and a shaded one in turn, one fine pixel each */
  const specks = (x, X, Y, w, h, lt, dk, n) => { if (K === 1) return; for (let i = 0; i < n; i++) { const a = rnd() * w, b = rnd() * h; for (const o of [-RW, 0, RW]) f(x, i % 2 ? lt : dk, X + a + o, Y + b, q * (1 + (i % 3 === 0)), q); } };
  /* sky: bands from high to the horizon, and a few flat-bottomed clouds */
  { const x = g('sky'), cols = [mixc(T.sky[0], '#1a2a5a', .35), mixc(T.sky[0], '#1a2a5a', .15), T.sky[0], T.sky[1], T.sky[2], mixc(T.sky[2], '#fff2c8', .25)];
    cols.forEach((c, k) => f(x, c, 0, k * 20, RW, 20)); f(x, cols[5], 0, 120, RW, RH - 120);
    /* a dithered seam between bands, so the sky steps rather than stripes */
    if (K === 1) for (let k = 1; k < 6; k++) for (let i = 0; i < RW; i++) { if ((i + k) % 2 === 0) f(x, cols[k - 1], i, k * 20, 1, 1); if ((i + k) % 2 === 1) f(x, cols[k], i, k * 20 - 1, 1, 1); if (i % 4 === k % 4) f(x, cols[k - 1], i, k * 20 + 1, 1, 1); }
    else fineSky(L.sky, cols, K); /* at the fine detail the bands blend through a 4 x 4 ordered dither, one fine pixel at a time */
    for (const [cx, cy, w] of [[30, 24, 40], [140, 14, 56], [236, 30, 34], [290, 50, 26]]) { const cl = mixc(T.sky[0], '#ffffff', .78), sh = mixc(T.sky[0], '#ffffff', .5);
      for (const o of [-RW, 0, RW]) { f(x, cl, cx + o, cy, w, 4); f(x, cl, cx + o + 6, cy - 3, w - 14, 3); f(x, cl, cx + o + 14, cy - 5, w - 26, 2); f(x, sh, cx + o + 2, cy + 4, w - 4, 1); } } }
  /* far: two lines of hills, the nearer a little greener, with a dark hedge line along the nearer crest */
  { const x = g('far'); ridge(x, mixc(T.hills[0], T.sky[2], .45), 92, 8, 1.3, [2, 5], K); ridge(x, mixc(T.hills[1], T.sky[2], .2), 108, 6, 4.1, [3, 7], K);
    for (let i = 0; i < RW; i += 1) if ((i * 13) % 17 < 9) f(x, mixc(T.hills[1], '#1a2a18', .35), i, ridgeY(i, 108, 6, 4.1, [3, 7], K), 1, K > 1 ? 2 * q : 1);
    if (K > 1) { const h0 = mixc(T.hills[0], T.sky[2], .45), h1 = mixc(T.hills[1], T.sky[2], .2); for (let I = 0; I < RW * K; I += 2) { const i = I / K; f(x, mixc(h0, '#fff2c8', .25), i, ridgeY(i, 92, 8, 1.3, [2, 5], K), q, q); }
      for (let n = 0; n < RW * 3; n++) { const i = rnd() * RW, y0 = ridgeY(i, 108, 6, 4.1, [3, 7], K) + 2 + rnd() * 40; f(x, n % 2 ? mixc(h1, '#fff2c8', .14) : mixc(h1, '#1a2a18', .18), i, y0, q * 2, q); }
      for (let n = 0; n < RW * 2; n++) { const i = rnd() * RW, y1 = ridgeY(i, 92, 8, 1.3, [2, 5], K), y2 = ridgeY(i, 108, 6, 4.1, [3, 7], K); if (y2 - y1 > 2) f(x, n % 2 ? mixc(h0, '#fff2c8', .12) : mixc(h0, '#1a2a18', .12), i, y1 + 1 + rnd() * (y2 - y1 - 2), q * 2, q); } } }
  if (K > 1) haze(L.far, mixc(T.sky[2], '#fff2c8', .2), K); /* the far hills fade into the air from their crests down, dithered on the fine grid */
  /* mid: a hedgerow along the field behind the road, its trees, and a few fence posts */
  { const x = g('mid'), leaf = st.leaf || '#5f9a45', hedge = mixc(leaf, '#1a2a18', .3), hedgeLt = mixc(leaf, '#fff2c8', .12);
    for (let i = 0; i < RW; i += 7) { const r = 5 + Math.round(Math.abs(Math.sin(i * .31)) * 3); for (const o of [-RW, 0, RW]) { x.fillStyle = hedge; x.beginPath(); x.ellipse(i + o, 142, r, r * .8, 0, 0, 7); x.fill(); x.fillStyle = hedgeLt; x.fillRect(i + o - 2, 142 - r * .8 + 1, 3, 1); } }
    f(x, hedge, 0, 142, RW, 8);
    const tree = id => { try { const sp = A.treeSprite && (K > 1 && A.atScale ? A.atScale(K, () => A.treeSprite(id)) : A.treeSprite(id)); return sp ? A.toCanvas(sp) : null; } catch (e) { return null; } }; /* the trees at the layer's detail */
    for (const [tx, id] of [[14, 'normal'], [118, 'oak'], [204, 'normal'], [262, 'willow']]) { const c = tree(id) || tree('normal'); if (c) { const w = Math.round(c.width / K), h = Math.round(c.height / K); wrapDraw(x, c, tx, 148 - h, w, h); } }
    for (let p = 6; p < RW; p += 26) { f(x, '#3e2a1a', p, 136, 2, 14); f(x, '#6a4a2c', p, 136, 1, 14); if (K > 1) { f(x, '#8a6a44', p, 136, q, 14); f(x, '#2a1a10', p + 2 - q, 136, q, 14); } }
    specks(x, 0, 142, RW, 7, hedgeLt, mixc(hedge, '#1a2a18', .3), RW * 2);
    f(x, '#3e2a1a', 0, 139, RW, 1); f(x, '#3e2a1a', 0, 144, RW, 1);
    if (season === 'spring') for (let i = 0; i < 60; i++) f(x, ['#f4c4d0', '#ffffff', '#f8dce4'][i % 3], rnd() * RW, 134 + rnd() * 12, 1, 1);
    if (season === 'winter') for (let i = 0; i < RW; i += 2) f(x, '#e8eef6', i, 134 + Math.round(Math.abs(Math.sin(i * .31)) * -3), 2, 1); }
  /* near: the verge, the road with its ruts and stones, and grass in front */
  { const x = g('near'), grass = T.ground, grassDk = mixc(grass, '#1a2a18', .35), road = mixc(T.ground, T.path || '#cdb07a', .7), roadDk = mixc(road, '#3a2a1a', .3), roadLt = mixc(road, '#fff2c8', .25);
    f(x, grass, 0, 148, RW, RH - 148); f(x, mixc(grass, '#fff2c8', .2), 0, 148, RW, 1); specks(x, 0, 149, RW, RH - 149, mixc(grass, '#fff2c8', .12), grassDk, RW * 9);
    f(x, road, 0, 153, RW, 15); specks(x, 0, 154, RW, 13, roadLt, roadDk, RW * 8); f(x, roadDk, 0, 153, RW, 1); f(x, roadDk, 0, 167, RW, 1);
    for (let i = 0; i < RW; i += 1) { if ((i * 7) % 11 < 6) f(x, roadDk, i, 157, 1, 1); if ((i * 5) % 13 < 7) f(x, roadDk, i, 163, 1, 1); }
    for (let i = 0; i < 46; i++) { const sx = Math.floor(rnd() * RW), sy = 154 + Math.floor(rnd() * 12), w = 1 + Math.floor(rnd() * 3); for (const o of [-RW, 0, RW]) { f(x, roadDk, sx + o, sy + 1, w, 1); f(x, roadLt, sx + o, sy, w, 1); } }
    for (let i = 0; i < 90; i++) { const gx = Math.floor(rnd() * RW), gy = 168 + Math.floor(rnd() * 12), h = 2 + Math.floor(rnd() * 3); for (const o of [-RW, 0, RW]) { f(x, grassDk, gx + o, gy - h, 1, h); f(x, mixc(grass, '#fff2c8', .15), gx + o + 1, gy - h + 1, 1, h - 1); if (K > 1) f(x, mixc(grass, '#fff2c8', .35), gx + o + 1, gy - h + 1, q, q); } }
    for (let i = 0; i < 40; i++) { const gx = Math.floor(rnd() * RW), gy = 148 + Math.floor(rnd() * 5); for (const o of [-RW, 0, RW]) f(x, grassDk, gx + o, gy, 1, 2); }
    const fl = season === 'autumn' ? ['#d8782a', '#c8482a', '#e8b040'] : season === 'winter' ? ['#f4f8fc', '#e8eef6', '#ffffff'] : season === 'summer' ? ['#f0d060', '#e0607a', '#f4f0f4'] : ['#f4c4d0', '#a07ae0', '#f0d060'];
    for (let i = 0; i < (season === 'autumn' ? 70 : 34); i++) { const gx = Math.floor(rnd() * RW), gy = (season === 'autumn' && i % 2) ? 154 + Math.floor(rnd() * 13) : 169 + Math.floor(rnd() * 10); for (const o of [-RW, 0, RW]) f(x, fl[i % 3], gx + o, gy, season === 'autumn' ? 2 : 1, 1); } }
  for (const k of ['sky', 'far', 'mid', 'near']) if (A.dusk) A.dusk(L[k]);
  if (K > 1) note('opening-road', town, K, t0, L.near); return L; };

/* the signpost (32 x 44): a post, one board pointing on to Willowbrook and one pointing back; the place name is lettered
   over the long board by the page, in the game's own pixel face */
A.openingSignpost = (k = 1) => { const K = FK(k); return memo('signpost@' + K, () => at(K, () => { const { Spr } = TP(), s = new Spr(36, 46), wood = s.mat('#8a6040'), dk = s.mat('#5a3e26'), paint = s.mat('#d8c8a0');
  s.rect(16, 6, 4, 40, wood); s.line(16, 6, 16, 45, dk, 1);
  s.poly([[1, 8], [29, 8], [35, 13], [29, 18], [1, 18]], wood); s.edges(wood); s.line(2, 9, 28, 9, paint, 3);
  s.poly([[6, 24], [26, 24], [26, 30], [6, 30], [2, 27]], wood); s.edges(wood);
  s.ell(18, 45, 5, 1.2, dk, { flat: 1 }); if (s.grain) { s.grain(wood, 17, .18); s.grain(dk, 19, .12); } s.outline(); const c = s.canvas(); if (A.dusk) A.dusk(c); return c; })); };
A.OPENING_SIGN_BOARD = [1, 8, 29, 11]; /* the long board's box, for the lettering */

/* ---------- Wren's envelope ---------- */
A.openingEnvelope = (size = 'small', open = false, k = 1) => { const K = FK(k); return memo(`env:${size}:${open}@${K}`, () => at(K, () => { const { Spr } = TP(), big = size === 'big', W = big ? 48 : 18, H = big ? 32 : 12, s = new Spr(W, H + (open && big ? 14 : 0)), oy = open && big ? 14 : 0;
  const paper = s.mat('#e8dcc0', { warm: '#fff8e8' }), fold = s.mat('#c8b890'), wax = s.mat('#b8302a', { warm: '#ff9a7a' });
  s.rect(0, oy, W, H, paper); s.edges(paper);
  const mid = Math.floor(W / 2), dip = big ? 16 : 6;
  if ((s.K || 1) > 1) { /* the folds as fine creases: each a line from the corner, lit along one side */ s.line(0, oy, mid - 1, oy + dip, fold, 1); s.line(W - 1, oy, mid, oy + dip, fold, 1); s.line(0, oy + H - 1, mid - 1, oy + H - 1 - H * .45, fold, 2); s.line(W - 1, oy + H - 1, mid, oy + H - 1 - H * .45, fold, 2); if (s.grain) s.grain(paper, 23, .06); }
  else { for (let i = 0; i < mid; i++) { const y = oy + Math.round(i * dip / mid); s.dot(i, y, fold, 1); s.dot(W - 1 - i, y, fold, 1); }
  for (let i = 0; i < mid; i++) { const y = oy + H - 1 - Math.round(i * (H * .45) / mid); s.dot(i, y, fold, 2); s.dot(W - 1 - i, y, fold, 2); } }
  if (open && big) { s.poly([[0, oy], [mid, 0], [W - 1, oy]], paper); s.line(0, oy, mid, 0, fold, 1); s.line(mid, 0, W - 1, oy, fold, 1); }
  else { const r = big ? 5 : 2; s.ell(mid - .5, oy + dip - (big ? 1 : 0), r, r, wax); if (big) { s.dot(mid - 2, oy + dip - 3, wax, 4); s.line(mid - 2, oy + dip - 1, mid + 1, oy + dip - 1, wax, 1); s.dot(mid, oy + dip + 1, wax, 1); } }
  s.outline(); return s.canvas(); })); };
/* the seal's two halves as it cracks (each 6 x 11) */
A.openingSealHalf = (side, k = 1) => { const K = FK(k); return memo('seal:' + side + '@' + K, () => at(K, () => { const { Spr } = TP(), s = new Spr(7, 12), wax = s.mat('#b8302a', { warm: '#ff9a7a' });
  const KK = s.K || 1;
  if (KK > 1) { /* on the fine grid: the round of the seal and a jagged crack that zigzags down it */ const zig = y => { const t = (y / 3) % 1; return t < .5 ? t * 2 : 2 - t * 2; };
    for (let Y = KK; Y < 11 * KK; Y++) for (let X = 0; X < 7 * KK; X++) { const x = (X + .5) / KK, y = (Y + .5) / KK, cx = side === 'l' ? 6 : 1, d = Math.hypot(x - cx, (y - 6) * 1.04); if (d > 5.2) continue;
      if (side === 'l' ? x > 6 - zig(y) : x < 1 + zig(y)) continue; s.sf(X, Y, wax, side === 'l' ? (x < 3 ? 3 : d > 4.4 ? 1 : 2) : (x > 4 ? 1 : d < 1.8 ? 3 : 2)); } }
  else for (let y = 1; y < 11; y++) { const half = Math.round(Math.sqrt(Math.max(0, 25 - (y - 5.5) * (y - 5.5)))), crack = (y % 3 === 0 ? 1 : 0); if (side === 'l') for (let x = 6 - half; x <= 5 - crack; x++) s.set(x, y, wax, x < 3 ? 3 : 2); else for (let x = 1 + crack; x <= half; x++) s.set(x, y, wax, x > 4 ? 1 : 2); }
  s.outline(); return s.canvas(); })); };
})();
