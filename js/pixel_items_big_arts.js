/* Idlewick pixel art: the combat arts on the 64 x 64 grid (owner, 12 Dec 2026: "Are the melee techniques genuinely just
   coloured dots??!", then "64x64 drawing of the move"). Each technique, shot and spell shows the move itself: the
   weapon of that level's tier (bronze at Lv 1 up to astral at Lv 90, the same 64 x 64 weapon drawings as the items)
   with what the move does drawn round it, a slash's arc, a thrust's streaks, blood off the edge, a parry's spark; a
   spell is the magic itself. Made for the bold finish (js/pixel_finish.js, owner 11 Dec): every effect is a solid
   stroke at least three pixels across, dark at its edge and bright at its core, so the finish's near-black outline,
   form shade and glints land on it as they do on the items; nothing is a one-pixel line. Registered as
   A.NODE_BIG['art:<style>:<id>'] and drawn finished through A.artBigUrl(style, id). */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.NODE_BIG || !A.ITEM_BIG) return;
const { Spr, ramp } = A, N = 64;

/* ---------- composing ---------- */
const blank = () => new Array(N * N).fill(null);
/* an item's 64 x 64 pixels (as drawn; the finish is applied once to the whole picture), moved by dx, dy and mirrored
   left to right when flip */
const item = (id, dx = 0, dy = 0, flip = false) => { const f = A.ITEM_BIG[id]; if (!f) return blank(); const src = f().render(), out = blank();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = src[y * N + (flip ? N - 1 - x : x)]; if (!c) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) out[Y * N + X] = c; }
  return out; };
/* a drawn part with its outline: f(s) on a fresh sprite */
const part = f => { const s = Spr(N, N); f(s); return s.render(); };
/* effect colour: f(put) where put(x, y, c); the finish outlines what it leaves */
const fx = f => { const out = blank(); f((x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N && c) out[y * N + x] = c; }); return out; };
/* later layers on top */
const over = (...ls) => { const out = blank(); for (const l of ls) l.forEach((c, i) => { if (c) out[i] = c; }); const s = Spr(N, N); s.render = () => out.slice(); return s; };

/* ---------- strokes ---------- */
/* a filled disc */
const disc = (x, y, r, c, put) => { for (let j = -Math.ceil(r); j <= Math.ceil(r); j++) for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= r * r + .3) put(x + i, y + j, c); };
/* a stroke along a path of points: the dark edge, the body and a bright core laid in that order (cols = [edge, body,
   core]); r is the half width, w(t) how it thins along the path (0 at the start to 1 at the end) */
const stroke = (pts, r, cols, put, w = () => 1, dash = 0) => {
  const S = []; let tot = 0; for (let i = 0; i + 1 < pts.length; i++) tot += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  let run = 0; for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L * 2));
    for (let k = 0; k <= n; k++) { const d = run + L * k / n; if (dash && Math.floor(d / dash) % 2) continue; S.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, w(d / (tot || 1))]); }
    run += L; }
  cols.forEach((c, l) => { for (const [x, y, k] of S) { const rr = r * k - l; if (rr >= 0) disc(x, y, Math.max(.5, rr), c, put); } }); };
/* a crescent: the band between two circles from angle a0 to a1 (radians, 0 to the right, clockwise on screen), bright
   at its leading edge (cols[0]) and thinning back along the sweep */
const arc = (cx, cy, r, w, a0, a1, cols, put) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy); if (d < r - w || d > r) continue;
  let a = Math.atan2(dy, dx); while (a < a0) a += Math.PI * 2; if (a > a1) continue;
  const t = (a - a0) / (a1 - a0), across = (r - d) / w, k = Math.min(cols.length - 1, Math.floor((1 - t) * cols.length * .999 + across * .8));
  if (across > .3 + .7 * t) continue; put(x, y, cols[Math.max(0, k)]); } };
/* a full ring, w across, its edges darker than its middle; gaps breaks it into dashes */
const ring = (cx, cy, r, w, cols, put, gaps = 0) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + .5 - cx, y + .5 - cy); if (d > r || d < r - w) continue;
  if (gaps) { const a = (Math.atan2(y + .5 - cy, x + .5 - cx) / Math.PI + 1) * gaps; if (a % 2 > 1.4) continue; } const t = (r - d) / w; put(x, y, cols[Math.min(cols.length - 1, Math.floor((1 - Math.abs(t - .5) * 2) * cols.length))]); } };
/* a four-pointed star n long, its arms three pixels wide near the middle */
const star = (x, y, n, cols, put) => { const [edge, body, core] = cols;
  for (let k = 0; k <= n; k++) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { put(x + i * k, y + j * k, k < n * .5 ? body : edge); if (k < n * .5) { put(x + i * k + j, y + j * k + i, edge); put(x + i * k - j, y + j * k - i, edge); } }
  disc(x, y, Math.max(1, n * .25), body, put); put(x, y, core); };
/* a jagged bolt of lightning through the points, bright at the core */
const bolt = (pts, r, put, cols = ['#c88a10', '#f8d040', '#fffbe0']) => stroke(pts, r + .7, cols, put);
/* a drop of blood: a sphere-lit round body with a point above, outlined */
const drop = (s, x, y, rad = 2.2) => { const r = ramp('#c02838'); s.ell(x, y, rad, rad * 1.1, r); for (let k = 1; k <= Math.ceil(rad * 1.4); k++) for (let i = -1; i <= 1; i++) if (k < 2 || !i) s.tone(Math.round(x + i), Math.round(y - rad - k + 1), r, k > 1 ? 2 : 3); };
/* a tongue of flame from its base (x, y), h tall, its tip leaning by lean: deep red edge, orange body, a yellow heart */
const flame = (s, x, y, h, lean = .3) => { const w = h * .42, red = ramp('#d8401e'), o = ramp('#f07a22', { gl: .7 }), yl = ramp('#f8c830', { gl: .9 });
  const T = (sc, c) => s.poly([[x - w * sc, y], [x - w * 1.05 * sc, y - h * .22 * sc], [x - w * .72 * sc, y - h * .5 * sc], [x - w * .25 * sc + lean * w * sc * .3, y - h * .74 * sc], [x + lean * w * sc - w * .14 * sc, y - h * .96 * sc], [x + lean * w * sc + w * .06 * sc, y - h * sc], [x + lean * w * sc + w * .16 * sc, y - h * .94 * sc],
    [x + w * .32 * sc + lean * w * sc * .2, y - h * .66 * sc], [x + w * .8 * sc, y - h * .42 * sc], [x + w * sc, y - h * .18 * sc], [x + w * .9 * sc, y]], c);
  T(1, red); T(.72, o); T(.42, yl); };
/* little things thrown off: a 2 x 2 or 3 x 3 chunk */
const chunk = (x, y, n, c, put) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!(n > 2 && (i + j === 0 || i + j === 2 * n - 2))) put(x + i, y + j, c); };

/* trails by metal, leading bright first, each deep enough to take the finish's outline on the white card */
const TRAIL = { steel: ['#c4d8f8', '#86a6e0', '#5474b8', '#36508a'], gold: ['#ffe080', '#f0b030', '#c87a18', '#8a5010'], cyan: ['#a8f0f8', '#44c8e0', '#2890b8', '#1a6088'],
  violet: ['#e0d0ff', '#a888f0', '#7a58d0', '#4e3498'] };
const GOLD = ['#8a5010', '#f0b030', '#fff0a0'], STEEL = ['#36508a', '#86a6e0', '#e8f0ff'], RED = ['#701820', '#c8303a', '#f08080'];
const FROST = ['#1e5a8a', '#5aa8d8', '#e0f4ff'], FIRE = ['#8a2010', '#f07a22', '#ffe080'], WIND = ['#1e5a50', '#5ab8a0', '#d0fff0'], AETH = ['#4e3498', '#a888f0', '#f0e8ff'];

/* ================= Melee ================= */
const MELEE = {
  /* Steady Strikes: the bronze sword held level on its line, a sighting ring with a red heart ahead of its point */
  steady: () => over(
    fx(put => { stroke([[45, 19], [50, 14]], 1.2, STEEL, put, () => 1, 3); ring(55.5, 8.5, 8, 3, ['#36508a', '#86a6e0'], put); disc(55.5, 8.5, 2.2, '#901c28', put); disc(55, 8, 1, '#e04848', put); }),
    item('bronze_sword', -4, 4)),
  /* Cleaving Blows (slash): a wide crescent cut swept from the top left round to the right behind the iron sword */
  cleave_art: () => over(
    fx(put => arc(30, 40, 30, 9, -Math.PI * .95, -Math.PI * .05, TRAIL.steel, put)),
    item('iron_sword', 0, 6)),
  /* Piercing Thrust (stab): the iron dagger driven at the top right, streaks of speed behind it, a flash at its point */
  thrust: () => over(
    fx(put => { for (const [o, l] of [[-12, 12], [-4, 20], [4, 15], [12, 10]]) { const x0 = 16 + o * .7, y0 = 50 + o * .7; stroke([[x0, y0], [x0 + l * .72, y0 - l * .72]], 1.6, STEEL, put, t => .4 + .6 * t); } star(55, 9, 6, GOLD, put); }),
    item('iron_dagger', 8, -8)),
  /* Crushing Blows (crush): an iron hammer of its own size swung flat into a stone block that cracks, chips flying */
  crush_art: () => over(
    part(s => { const r = ramp('#8a8478'); s.poly([[1, 20], [16, 18], [18, 60], [0, 62]], r); }),
    fx(put => { stroke([[16, 38], [11, 34], [12, 28], [7, 23]], .9, ['#241e18', '#241e18'], put); stroke([[16, 41], [10, 45], [12, 51], [5, 56]], .9, ['#241e18', '#241e18'], put);
      for (const [x, y, n] of [[22, 14, 3], [27, 9, 2], [20, 61, 2], [27, 58, 3], [31, 14, 2]]) chunk(x, y, n, '#9a9488', put);
      arc(18, 39, 12, 4, -Math.PI * .5, Math.PI * .5, TRAIL.gold, put); }),
    part(s => { const w = ramp('#8a6038'); s.rect(36, 37, 27, 4, w); }),
    part(s => { const m = ramp('#8e98a4', { gl: .5 }); s.rect(19, 27, 18, 24, m); for (const x of [23, 32]) for (let y = 27; y < 51; y++) s.tone(x, y, m, y < 31 ? 3 : 1); s.rect(17, 30, 2, 18, m); })),
  /* Heavy Swing: the steel sword at the end of a big two-handed arc, two broad gold trails behind it, dust kicked up */
  heavy: () => over(
    fx(put => { arc(26, 46, 36, 7, -Math.PI * .74, -Math.PI * .2, TRAIL.gold, put); arc(26, 46, 25, 5, -Math.PI * .84, -Math.PI * .34, TRAIL.gold.slice(1), put);
      for (const [x, y, n] of [[4, 56, 3], [9, 59, 2], [2, 61, 2], [12, 55, 2]]) chunk(x, y, n, '#b09878', put); }),
    item('steel_sword', 2, 2)),
  /* Bleeding Edge: the steel sword with blood along its edge, drops falling from the point */
  bleed: () => over(
    item('steel_sword', 0, 4),
    fx(put => stroke([[36, 30], [52, 14]], 1.1, RED, put, t => .5 + .5 * Math.sin(t * Math.PI))),
    part(s => { drop(s, 53, 26, 2.2); drop(s, 49, 37, 2.6); drop(s, 55, 47, 2); })),
  /* Guard Breaker: the mithril sword's point driven into a shield, the shield split from the strike */
  breaker: () => over(
    item('mithril_shield', -22, 6),
    item('mithril_sword', 4, 4, true),
    fx(put => { stroke([[16, 20], [13, 27], [17, 33], [11, 41], [14, 49]], 1, ['#14101c', '#14101c'], put); stroke([[13, 27], [7, 26], [3, 31]], 1, ['#14101c', '#14101c'], put);
      star(15, 18, 7, GOLD, put); for (const [x, y] of [[22, 11], [25, 18]]) chunk(x, y, 2, '#5a6a98', put); })),
  /* Riposte: two adamant blades crossed at a parry, a burst of sparks where they meet */
  riposte: () => over(
    item('adamant_sword', -6, 2),
    item('adamant_sword', 6, 2, true),
    fx(put => { star(32, 19, 8, GOLD, put); for (const [x, y] of [[23, 10], [40, 10], [27, 5], [37, 5]]) chunk(x, y, 2, '#f0b030', put); })),
  /* Whirlwind: the rune sword at the heart of a turning ring of cuts, flecks thrown off it */
  whirl: () => over(
    fx(put => { arc(32, 32, 31, 7, -Math.PI, -Math.PI * .2, TRAIL.cyan, put); arc(32, 32, 31, 7, 0, Math.PI * .8, TRAIL.cyan, put); arc(32, 32, 22, 5, -Math.PI * .5, Math.PI * .15, TRAIL.cyan.slice(1), put); arc(32, 32, 22, 5, Math.PI * .5, Math.PI * 1.15, TRAIL.cyan.slice(1), put);
      for (const [x, y] of [[2, 18], [59, 44], [8, 56], [54, 4]]) chunk(x, y, 3, '#44c8e0', put); }),
    item('rune_sword', 0, 0)),
  /* Master's Form: the astral sword raised in a ring of gold light, a laurel under it and stars about it */
  master_form: () => over(
    fx(put => { ring(34, 26, 24, 5, ['#c87a18', '#f0b030', '#ffe080'], put); star(9, 10, 6, GOLD, put); star(57, 50, 4, GOLD, put); star(10, 44, 4, GOLD, put); }),
    part(s => { const L = ramp('#4a8a3a'); for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) { const t = k / 4, x = 32 + sg * (6 + 13 * Math.sin(t * 1.4)), y = 59 - 12 * t; s.ell(x, y, 3, 1.8, L); } }),
    item('astral_sword', 2, -2)),
};

/* ================= Ranged ================= */
/* one arrow from its nock (x0, y0) to its point (x1, y1): a wooden shaft, a head of its metal (w how far it flares, len
   how long), fletching of its colour at the tail */
const HEADS = { bronze: '#c58a5a', iron: '#8e98a4', steel: '#c4d0dc', mithril: '#6c7fe0', adamant: '#4fbf7a', rune: '#46c8d8', astral: '#d8c8ff' };
const arrow1 = (x0, y0, x1, y1, o = {}) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
  const hl = o.len || 8, hw = o.w || 3.6, P = (u, v) => [x0 + ux * u + nx * v, y0 + uy * u + ny * v];
  return [
    part(s => { const r = ramp(o.wood || '#a07a4f'); s.poly([P(0, -1.2), P(L - hl + 1, -1.2), P(L - hl + 1, 1.2), P(0, 1.2)], r); }),
    part(s => { const r = ramp(o.fl || '#c8483c'); for (const sg of [-1, 1]) s.poly([P(1, 0), P(10, 0), P(6, sg * 4.4), P(-1, sg * 4.4)], r); }),
    part(s => { const r = ramp(HEADS[o.head || 'iron'], { gl: .74 }); s.poly([P(L - hl, -hw), P(L + .6, 0), P(L - hl, hw), P(L - hl + 1.6, 0)], r); }),
  ]; };
const RANGED = {
  /* Aimed Draw: the plain bow at full draw, an arrow on the string pointed level at a sighting ring */
  aimed_draw: () => over(
    item('bow_normal', -16, 0),
    ...arrow1(10, 32, 46, 32, { head: 'bronze' }),
    fx(put => { ring(56.5, 32.5, 7, 3, ['#36508a', '#86a6e0'], put); disc(56.5, 32.5, 2, '#901c28', put); put(56, 32, '#e04848'); })),
  /* Broadheads: one arrow with a wide, barbed iron head, chips of what it struck flying off */
  broadhead: () => over(...arrow1(8, 58, 52, 14, { head: 'iron', len: 13, w: 7, fl: '#e8c040' }),
    fx(put => { for (const [x, y] of [[57, 10], [59, 17], [54, 4]]) chunk(x, y, 2, '#8e98a4', put); })),
  /* Fire Arrows: the arrow's head wrapped in flame, embers trailing back along it */
  fire_arrows: () => over(...arrow1(8, 58, 46, 20, { head: 'steel', fl: '#e8602a' }),
    part(s => { flame(s, 46, 26, 18, .5); flame(s, 54, 20, 12, .6); }),
    fx(put => { for (const [x, y, c] of [[36, 24, '#f8c830'], [30, 32, '#f07a22'], [24, 28, '#f8c830'], [22, 40, '#d8401e']]) chunk(x, y, 2, c, put); })),
  /* Frost Arrows: ice grown over the head in crystals, flakes of frost about it */
  frost_arrows: () => over(...arrow1(8, 58, 48, 18, { head: 'steel', fl: '#6ab8e8' }),
    part(s => { const ic = ramp('#9fd8f4', { gl: .9 }); for (const [x, y, r] of [[48, 17, 5], [43, 22, 3.6], [53, 11, 3]]) s.poly([[x, y - r * 1.6], [x + r, y], [x, y + r * 1.6], [x - r, y]], ic); }),
    fx(put => { for (const [x, y, n] of [[34, 12, 4], [58, 30, 4], [26, 24, 3]]) star(x, y, n, FROST, put); })),
  /* Pinning Shot: an arrow driven through a scrap of banner into a post, pinning it there */
  pinning: () => over(
    part(s => { const w = ramp('#8a6038'); s.rect(46, 0, 14, 64, w); }),
    fx(put => { for (let y = 3; y < 62; y += 7) chunk(51 + (y % 3), y, 2, '#6a4628', put); }),
    part(s => { const c = ramp('#c84a4a'); s.poly([[30, 26], [46, 27], [46, 54], [42, 50], [38, 55], [34, 50], [30, 53]], c); }),
    ...arrow1(4, 32, 50, 32, { head: 'iron', fl: '#5a8ad0' })),
  /* Storm Arrows: lightning crackling down the arrow from its head */
  storm_arrows: () => over(...arrow1(8, 58, 50, 16, { head: 'mithril', fl: '#8a6ad8' }),
    fx(put => { bolt([[54, 4], [47, 13], [52, 17], [41, 27], [45, 31], [35, 40]], 1.3, put); bolt([[62, 16], [55, 23], [59, 27], [50, 36]], 1.1, put, AETH); })),
  /* Hunter's Mark: a paw print ringed in red with an arrow on its way to it */
  hunters_mark: () => over(
    fx(put => ring(24, 38, 19, 3, ['#701820', '#c8303a'], put, 6)),
    part(s => { const p = ramp('#7a5a3a'); s.ell(24, 43, 7, 6, p); for (const [x, y] of [[14, 33], [20, 28], [28, 28], [34, 33]]) s.ell(x, y, 2.8, 3.2, p); }),
    ...arrow1(38, 24, 60, 3, { head: 'adamant', fl: '#3a8a4a', len: 7 })),
  /* Volley: three arrows loosed together, their arcs dashed behind them */
  volley_art: () => over(
    fx(put => { for (const o of [0, 10, 20]) { const P = []; for (let k = 0; k <= 8; k++) { const t = k / 8; P.push([2 + o * .4 + t * 18, 62 - o * .6 - t * 22 + t * t * 5]); } stroke(P, 1.2, STEEL, put, t => .4 + .6 * t, 4); } }),
    ...arrow1(18, 36, 40, 10, { head: 'adamant', fl: '#4fbf7a', len: 7 }),
    ...arrow1(24, 46, 48, 20, { head: 'adamant', fl: '#4fbf7a', len: 7 }),
    ...arrow1(30, 56, 56, 30, { head: 'adamant', fl: '#4fbf7a', len: 7 })),
  /* Piercing Bolt: a crossbow bolt gone clean through a plank, splinters flying out the far side */
  piercing_bolt: () => over(
    part(s => { const w = ramp('#b58a52'); s.poly([[26, 0], [36, 0], [36, 64], [26, 64]], w); }),
    fx(put => { for (const [x, y] of [[30, 6], [31, 18], [29, 46], [32, 56]]) chunk(x, y, 2, '#7a5a30', put); for (const [x, y, n] of [[40, 22, 3], [44, 17, 2], [43, 29, 2], [47, 24, 2], [39, 34, 2]]) chunk(x, y, n, '#d8b070', put); }),
    ...arrow1(6, 46, 58, 20, { head: 'rune', fl: '#46c8d8', len: 9, w: 4.2, wood: '#5a4a3a' })),
  /* Starshot: an arrow of starlight with stars streaming behind it */
  starshot: () => over(
    fx(put => { stroke([[4, 62], [16, 50]], 2.4, AETH, put, t => .3 + .7 * t); for (const [x, y, n] of [[8, 46, 3], [20, 58, 3], [26, 40, 4], [36, 52, 3]]) star(x, y, n, n > 3 ? GOLD : AETH, put); star(55, 9, 7, GOLD, put); }),
    ...arrow1(14, 50, 52, 12, { head: 'astral', fl: '#b8a0f0', wood: '#d8c8a8' })),
};

/* ================= Magic ================= */
/* the spells are the magic itself, no staff: each element its own shape (a crackle, a dart, a shard, blades of wind, a
   wall of flame, hail from a cloud, a lance of lightning, a pillar of fire, an orb, a blizzard, a storm, falling stars),
   bigger and busier as the level climbs */
const cloud = (s, x, y, w, col) => { const r = ramp(col); for (const [dx, dy, rx, ry] of [[-w * .3, 3, w * .24, 6], [0, -1, w * .28, 8.5], [w * .28, 3, w * .23, 6], [-w * .05, 6, w * .42, 5]]) s.ell(x + dx, y + dy, rx, ry, r); };
const ice = (s, x, y, r, a = 0) => { const ic = ramp('#9fd8f4', { gl: .9 }), c = Math.cos(a), sn = Math.sin(a), P = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
  s.poly([P(-r * 1.9, 0), P(-r * .2, -r * .8), P(r * 1.5, 0), P(-r * .2, r * .8)], ic); };
const MAGIC = {
  /* Spark: a crackle of lightning jumping between two sparks */
  spark: () => over(fx(put => { bolt([[12, 50], [22, 41], [19, 36], [31, 29], [28, 24], [41, 20], [38, 15], [50, 12]], 1.2, put); bolt([[27, 31], [24, 40], [32, 43]], .9, put);
    star(12, 51, 6, GOLD, put); star(51, 11, 7, GOLD, put); })),
  /* Ember Dart: a dart of flame flying up and right, embers dropping behind it */
  ember_dart: () => over(
    fx(put => { stroke([[12, 54], [36, 30]], 3, FIRE, put, t => .25 + .75 * t); for (const [x, y] of [[8, 46], [18, 58], [14, 38], [26, 52]]) chunk(x, y, 2, '#f07a22', put); }),
    part(s => { const o = ramp('#f07a22', { gl: .8 }), y = ramp('#f8c830', { gl: .9 }); s.poly([[30, 30], [48, 14], [54, 10], [50, 18], [36, 36]], o); s.poly([[36, 30], [48, 17], [51, 14], [40, 30]], y); })),
  /* Frost Bolt: a shard of ice flying up and right, a frosted trail and flakes behind it */
  frost: () => over(
    fx(put => { stroke([[8, 58], [36, 30]], 2.6, FROST, put, t => .2 + .8 * t); for (const [x, y, n] of [[14, 38, 4], [32, 52, 4], [22, 28, 3]]) star(x, y, n, FROST, put); }),
    part(s => ice(s, 45, 21, 9, -Math.PI / 4))),
  /* Gale Cutter: three blades of wind, crescents scything across */
  gale: () => over(fx(put => { const W = ['#d0fff0', '#7ad8c0', '#4aa890', '#2a7868']; arc(24, 54, 32, 7, -Math.PI * .56, -Math.PI * .06, W, put); arc(34, 42, 23, 6, -Math.PI * .56, -Math.PI * .06, W, put); arc(42, 30, 15, 5, -Math.PI * .56, -Math.PI * .06, W, put);
    for (const [x, y] of [[4, 22], [10, 12], [52, 56], [44, 62]]) stroke([[x, y], [x + 7, y - 1]], 1.1, WIND, put, t => .5 + .5 * t); })),
  /* Fire Surge: a wave of flame rolling up off the ground */
  fire: () => over(part(s => { flame(s, 10, 62, 22, -.3); flame(s, 54, 62, 24, .5); flame(s, 22, 62, 32, .4); flame(s, 42, 62, 36, -.2); flame(s, 32, 62, 26, .3); }),
    fx(put => { for (const [x, y, c] of [[18, 22, '#f8c830'], [46, 12, '#f07a22'], [56, 26, '#f8c830'], [8, 32, '#d8401e']]) chunk(x, y, 2, c, put); })),
  /* Hailstorm: a dark cloud letting go of hailstones */
  hail: () => over(part(s => cloud(s, 32, 13, 50, '#6a7a92')),
    fx(put => { for (const [x, y] of [[16, 28], [28, 36], [41, 27], [50, 41], [22, 48], [36, 51], [10, 42]]) stroke([[x + 2, y - 6], [x, y - 1]], 1, ['#1e5a8a', '#8ac8ec'], put); }),
    part(s => { const h = ramp('#b8dcf0', { gl: .9 }); for (const [x, y, r] of [[16, 32, 3.2], [28, 40, 3.6], [41, 31, 3.2], [50, 45, 3.6], [22, 52, 3], [36, 55, 3.4], [48, 59, 2.6], [10, 46, 2.8]]) s.ell(x, y, r, r, h); })),
  /* Storm Lance: a straight spear of lightning with a forked head, crackling down its length */
  storm: () => over(fx(put => { stroke([[5, 60], [48, 17]], 2.4, GOLD, put, t => .5 + .5 * t); bolt([[17, 48], [11, 41], [17, 36]], 1, put); bolt([[31, 34], [38, 40], [33, 46]], 1, put); bolt([[40, 24], [35, 17], [41, 12]], 1, put); star(8, 56, 5, GOLD, put); }),
    part(s => { const y = ramp('#f8c830', { gl: .9 }); s.poly([[43, 16], [56, 4], [61, 1], [59, 7], [49, 21]], y); s.poly([[45, 12], [50, 3], [52, 9]], y); s.poly([[52, 18], [61, 13], [55, 21]], y); })),
  /* Inferno: a pillar of fire, flames climbing over flames */
  inferno: () => over(part(s => { flame(s, 8, 63, 20, -.4); flame(s, 56, 63, 22, .5); flame(s, 18, 63, 36, -.2); flame(s, 46, 63, 40, .4); flame(s, 32, 63, 62, .2); flame(s, 30, 63, 28, -.3); }),
    fx(put => { for (const [x, y, c] of [[6, 18, '#f07a22'], [56, 12, '#f8c830'], [12, 6, '#d8401e'], [58, 32, '#f07a22']]) chunk(x, y, 3, c, put); })),
  /* Aether Blast: an orb of violet aether bursting, rays thrown out all round */
  aether: () => over(fx(put => { for (let q = 0; q < 12; q++) { const t = q / 12 * Math.PI * 2, r0 = 15, r1 = q % 2 ? 25 : 31; stroke([[32 + Math.cos(t) * r0, 32 + Math.sin(t) * r0], [32 + Math.cos(t) * r1, 32 + Math.sin(t) * r1]], q % 2 ? 1.2 : 1.6, AETH, put, u => 1 - .6 * u); }
    ring(32, 32, 16, 3, ['#7a58d0', '#a888f0'], put, 8); }),
    part(s => s.ell(32, 32, 11, 11, ramp('#a070e8', { gl: .85 })))),
  /* Blizzard: snow driven sideways out of a cloud by the wind, flakes of every size */
  blizzard: () => over(part(s => cloud(s, 22, 13, 42, '#7a8aa4')),
    fx(put => { for (const [x, y, l] of [[8, 32, 24], [18, 42, 32], [6, 52, 28], [28, 58, 26], [34, 28, 22]]) stroke([[x, y], [x + l, y + l * .2]], 1.1, ['#2a6a9a', '#8ac8ec'], put, t => .4 + .6 * t, 5);
      for (const [x, y, n] of [[46, 24, 5], [57, 37, 4], [41, 47, 3], [53, 54, 5], [25, 34, 3], [15, 58, 3], [59, 15, 3]]) star(x, y, n, FROST, put); })),
  /* Tempest: a black storm cloud, rain slanting down and three bolts striking out of it */
  tempest: () => over(part(s => cloud(s, 32, 12, 60, '#3e4258')),
    fx(put => { for (let q = 0; q < 12; q++) { const x = 5 + q * 5, y = 28 + (q * 7) % 12; stroke([[x, y], [x - 3, y + 7]], .8, ['#2a4a78', '#6a8ab8'], put); }
      bolt([[18, 22], [12, 34], [19, 38], [10, 55]], 1.3, put); bolt([[34, 24], [39, 36], [32, 42], [38, 60]], 1.5, put); bolt([[50, 22], [57, 32], [50, 38], [55, 50]], 1.2, put); star(38, 59, 6, GOLD, put); })),
  /* Starfall: stars coming down out of the night, each with its trail of light */
  starfall: () => over(fx(put => { for (const [x, y, l, n] of [[46, 28, 22, 7], [22, 42, 16, 5], [42, 56, 14, 5], [12, 20, 10, 4], [58, 48, 8, 3]]) {
      stroke([[x + l * .8, y - l], [x, y]], n * .32, AETH, put, t => .2 + .8 * t); star(x, y, n, n > 4 ? GOLD : AETH, put); } })),
};

for (const [id, f] of Object.entries(MELEE)) A.NODE_BIG['art:melee:' + id] = f;
for (const [id, f] of Object.entries(RANGED)) A.NODE_BIG['art:ranged:' + id] = f;
for (const [id, f] of Object.entries(MAGIC)) A.NODE_BIG['art:magic:' + id] = f;
/* the spells are softer (owner, 12 Dec: "soften some of the magic art a bit, the edges look quite sharp"): their edge
   is the colour's own deep tone rather than the near-black, and a faint glow of that colour sits one pixel outside */
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), toHex = v => '#' + v.map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
const soften = (raw, fin) => { const out = fin.slice(), solid = i => !!raw[i], at = (x, y) => x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1;
  for (let i = 0; i < N * N; i++) { if (!solid(i) || !/^#[0-9a-f]{6}$/i.test(raw[i])) continue; const x = i % N, y = (i / N) | 0;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const j = at(x + a, y + b); return j < 0 || !solid(j); })) continue;
    const o = hx(raw[i]); out[i] = toHex(o.map(v => v * .8)); }
  for (let i = 0; i < N * N; i++) { if (solid(i)) continue; const x = i % N, y = (i / N) | 0; let n = 0, acc = [0, 0, 0];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(x + a, y + b); if (j >= 0 && solid(j) && /^#[0-9a-f]{6}$/i.test(raw[j])) { const v = hx(raw[j]); acc = acc.map((s, k) => s + v[k]); n++; } }
    if (n) out[i] = toHex(acc.map(v => v / n)) + '55'; }
  return out; };
/* the finished picture (null for an unknown art): the bold finish over the whole drawing, shiny for the weapons, a
   softer glint and edge for the spells */
A.artBigUrl = (style, id) => { const f = A.NODE_BIG['art:' + style + ':' + id]; if (!f) return null;
  return A.url('artbig:' + style + ':' + id, () => { const s = f(); return { w: N, h: N, render: () => { const raw = s.render(); if (!A.finishCols) return raw;
    const fin = A.finishCols(raw, N, N, style === 'magic' ? 1 : 2); return style === 'magic' ? soften(raw, fin) : fin; } }; }); };
})();
