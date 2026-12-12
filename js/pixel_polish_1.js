/* Idlewick pixel art: polished batch 1 (docs/creature-polish.md): Big game (deer, cattle, goats, bears, seals) and the farm's cow, pig, goat and sheep.
   Reserved and loaded already (index.html; scripts/package-game.py inlines it; tests/art-pixel.cjs and
   tests/creature-polish.cjs load it) so batches running in parallel never edit the same file: draw here with the
   polished kit (A.POLISH, js/pixel_polish.js), following the exemplars in js/pixel_polish_0.js, and register each
   subject with A.POLISH.own(id, front, side, o).

   Seven families share their skeletons and differ by species: deer (antlers by kind: branching, palmate, the
   reindeer's sweep, the moose's palms and bell), wild cattle (humps, horns, skirts, dewlaps), goats and sheep (horns
   from daggers to curls, beards, fleece), pigs, bears, dogs and seals. Every view is drawn on the 64 x 64 design source
   (feet on rows 58-59), the front facing us and the side a true profile facing right, far legs in shadow. Original
   pixel art drawn in code; texture from A.POLISH.hash, never Math.random. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
const { mats: mats0, fe, eye, stroke, soft, fur, bars, scallops, tube, relight, contact, grain, paint, swap, hash } = K;
/* pale coats (third pass): a body material whose base is near white (the polar bear, the mountain goat,
   the cow, the farm goat and sheep, the ice wolf, a deer's white rump or belly) is modelled by its shadows: re-ramped
   to warm cream with cool blue-lilac shadow planes (A.POLISH_3D.pale), and its silhouette's shadow side gets a cool
   reflected edge once the outline is drawn. Frosty (blue-white) coats take a bluer shadow. */
const PALE_KEYS = ['fur', 'neck', 'head', 'leg', 'belly', 'rump', 'beard', 'ear', 'muz', 'tail'];
const lumOf = c => { const n = parseInt(c.slice(1, 7), 16); return .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255); };
const mats = (s, spec) => { const m = mats0(s, spec), P = A.POLISH_3D, ids = [];
  for (const k of PALE_KEYS) { const id = m[k]; if (id == null || ids.includes(id)) continue; const b = s.mats[id][2]; if (typeof b !== 'string' || lumOf(b) < 200) continue;
    const n = parseInt(b.slice(1, 7), 16), blue = (n & 255) - (n >> 16) > 8; P.pale(s, id, FARM_NOW ? FARM_PALE : blue ? { cool: '#5a6ab0', warm: '#a8a8a0', cream: .16 } : {}); ids.push(id); }
  if (ids.length && !s.paleIds) { s.paleIds = ids; const edge = FARM_NOW ? FARM_EDGE : undefined, o0 = s.outline.bind(s); s.outline = (...a) => { const r = o0(...a); P.paleEdge(s, s.paleIds, edge); return r; }; }
  else if (ids.length) for (const id of ids) if (!s.paleIds.includes(id)) s.paleIds.push(id);
  return m; };
/* settled on the ground line: the kit lifts a drawing whose feet reach below design row 61; a hoof or a flipper that
   stops a little above it is set down onto it the same way (the lowest outlined pixel on the row under the feet at
   every detail, so the hunting, capture and fight scenes stand it on the hero's ground line) */
const settle = f => s => { f(s); const W = s.W, H = s.H; let low = -1; for (let i = 0; i < s.m.length; i++) if (s.m[i] != null && s.m[i] >= 0) low = Math.max(low, Math.floor(i / W));
  const dn = Math.ceil(62 * s.K) - 1 - low; if (!(dn > 0) || low < 0) return;
  for (let Y = H - 1; Y >= 0; Y--) for (let X = 0; X < W; X++) { const i = Y * W + X, j = (Y - dn) * W + X; s.m[i] = Y - dn >= 0 ? s.m[j] : null; s.l[i] = Y - dn >= 0 ? s.l[j] : 2; }
  const fx = new Map(); for (const [i, c] of s.fixed) { if (Math.floor(i / W) + dn < H) fx.set(i + dn * W, c); } s.fixed = fx; };
/* the farm's animals stand in a sunny yard, not on snow (owner, 12 Dec 2026: "the animals in the farm look very odd ...
   more realistic looks"): their pale coats take warm earth-brown shadows and a warm reflected edge in place of the
   blue-lilac a polar bear or a mountain goat wears, so a white cow reads as white, not lavender */
const FARM = new Set(['cow', 'goat', 'sheep', 'pig']), FARM_PALE = { cool: '#7a6650', warm: '#c8ae86', cream: .18, lo: .42 }, FARM_EDGE = '#e6dcc4';
let FARM_NOW = false;
const farmWrap = (id, f) => FARM.has(id) ? s => { FARM_NOW = true; try { return f(s); } finally { FARM_NOW = false; } } : f;
const own = (id, front, side, o) => K.own(id, settle(farmWrap(id, front)), settle(farmWrap(id, side)), o);
const NOSE = '#1a1214', NOSE_L = '#5a4a50', LINE = '#2a1a14', HOOFL = '#140c0c';

/* ---------- shared parts ---------- */
/* a cloven hoof at the foot of a leg: a dark rounded block with the cleft drawn after the outline */
const hoof = (s, m, x, y, r) => { s.ell(x, y, r * 1.05, Math.max(1.1, r * .55), m); };
const cleft = (s, x, y, r) => stroke(s, x, y - r * .4, x, y + r * .45, HOOFL, .3);
/* side legs, facing right: a foreleg straight with the knee a little forward, a hindleg with the stifle forward and
   the hock back; both taper to a hoof (or a paw) on the ground line */
const fore = (s, m, hm, x, y0, r, o = {}) => { const g = o.g || 58; tube(s, [[x, y0], [x + .6, y0 + (g - y0) * .55], [x + .3, g - 1]], r, r * (o.taper || .5), m);
  if (hm != null) hoof(s, hm, x + .6, g - .2, r * (o.hoof || .7)); return [x + .6, g - .2, r * (o.hoof || .7)]; };
const hind = (s, m, hm, x, y0, r, o = {}) => { const g = o.g || 58, L = g - y0, b = o.bend || 1;
  tube(s, [[x, y0], [x + 2.2 * b, y0 + L * .34], [x - 2.4 * b, y0 + L * .62], [x - 1.6 * b, g - 1]], r * 1.25, r * (o.taper || .5), m);
  if (hm != null) hoof(s, hm, x - 1 * b, g - .2, r * (o.hoof || .7)); return [x - 1 * b, g - .2, r * (o.hoof || .7)]; };
/* front legs: a pillar from the chest to the ground */
const pillar = (s, m, hm, x, y0, r, o = {}) => { const g = o.g || 58; tube(s, [[x, y0], [x + (o.lean || 0) * .5, y0 + (g - y0) * .55], [x + (o.lean || 0), g - 1]], r, r * (o.taper || .55), m);
  if (hm != null) hoof(s, hm, x + (o.lean || 0), g - .2, r * (o.hoof || .75)); return [x + (o.lean || 0), g - .2, r * (o.hoof || .75)]; };
/* antlers and horns: tubes along points given relative to a base, mirrored by d (1 right, -1 left) */
const branch = (s, m, bx, by, d, segs, r0 = 1.1, r1 = .5) => { for (const pts of segs) tube(s, pts.map(([x, y]) => [bx + d * x, by + y]), r0, r1, m); };
/* a palm: a flat antler plate with tines along its edge */
const palm = (s, m, bx, by, d, pts, tines = [], r = .8) => { s.poly(pts.map(([x, y]) => [bx + d * x, by + y]), m); s.edges(m); for (const [a, b] of tines) tube(s, [[bx + d * a[0], by + a[1]], [bx + d * b[0], by + b[1]]], r, r * .5, m); };
const eyes2 = (s, x0, x1, y, o) => { eye(s, x0, y, o); eye(s, x1, y, o); };

/* =============================== DEER =============================== */
/* a long-legged deer: narrow chest, a long neck carried up, the head with a tapering muzzle and big ears, the rump
   patch and short tail; each species its own coat, build and antlers (o.ant: the antler drawing for that view) */
const DEER = {
  red_deer: { fur: '#9a5a32', neck: '#7a4a2c', belly: '#c8a07a', rump: '#e0c8a0', leg: '#7a4a2c', ant: '#d8c49a', muz: '#3a2a24', mane: true, build: 1, kind: 'red' },
  roe_deer: { fur: '#b0663a', neck: '#a05e36', belly: '#d8b48a', rump: '#f2e8d8', leg: '#8a5230', ant: '#d0b88a', muz: '#2a1e1c', build: .82, kind: 'roe', chin: '#f2e8d8' },
  fallow_deer: { fur: '#c08048', neck: '#b07440', belly: '#ecdcc0', rump: '#f4ecdc', leg: '#a06a3c', ant: '#e0cca0', muz: '#3a2a24', build: .92, kind: 'fallow', spots: '#f4e8cc', tail: '#2a1e1c' },
  elk: { fur: '#b08a5a', neck: '#5a3a22', belly: '#6a4a2c', rump: '#e8d4a8', leg: '#4a3020', ant: '#c8b088', muz: '#3a2a20', mane: true, build: 1.12, kind: 'elk' },
  reindeer: { fur: '#8a7a68', neck: '#e8e0d0', belly: '#dcd2c0', rump: '#ece4d4', leg: '#5a4a3c', ant: '#d4c4a0', muz: '#4a3e36', mane: true, build: .98, kind: 'rein', ruff: true, muzPale: '#d8d0c0' },
  moose: { fur: '#4a3424', neck: '#3e2c1e', belly: '#3a2a1e', rump: '#5a4430', leg: '#7a6a56', ant: ['#cdbd98', { hi: .4, gl: .72 }], muz: '#3a2a1e', build: 1.2, kind: 'moose', bell: '#5a4636',
    head: ['#5e4330', { hi: .36, gl: .6 }], nosePad: '#7a6450', inner: '#a08a74' },
};
const deerMats = (s, o) => mats(s, { fur: o.fur, neck: o.neck, belly: o.belly, rump: o.rump, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, ant: o.ant, antB: Array.isArray(o.ant) ? o.ant[0] : o.ant,
  hoof: '#3a2a26', muz: o.muzPale || o.nosePad || o.fur, ear: o.neck, inner: o.inner || '#d8a890', spot: o.spots || '#ffffff', bell: o.bell || o.neck, tail: o.tail || o.rump,
  head: o.head || o.neck, antL: o.ant });
const darkFar = (s, m) => { grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1))); };
/* antlers in profile: the near beam lit, the far one (drawn first, a little behind) in shadow */
const antSide = (s, m, k, x, y, far) => { const M = far ? m.antB : m.ant, d = 1;
  if (k === 'red') branch(s, M, x, y, d, [[[0, 0], [-2, -5], [-5, -10], [-6, -15], [-5, -19]], [[-.5, -1.5], [3.5, -3]], [[-2, -5], [1.6, -7.4]], [[-5, -10], [-2, -13]], [[-6, -15], [-9, -18]], [[-6, -16], [-3.4, -19]]]);
  if (k === 'hart') branch(s, M, x, y, d, [[[0, 0], [-2.4, -6], [-4.4, -12], [-4, -18], [-2, -22]], [[-.5, -1.5], [3.6, -3.4]], [[-1.4, -3.6], [2.6, -6]], [[-2.8, -7.4], [.4, -10.4]], [[-4.4, -12], [-8, -15]], [[-4.2, -16], [-7.6, -20]], [[-3.4, -19.6], [-5, -24]], [[-2, -22], [0, -25]], [[-2.6, -20.6], [1, -21]]], 1, .45);
  if (k === 'roe') branch(s, M, x, y, d, [[[0, 0], [-.6, -4], [-.4, -9]], [[-.5, -4], [2.4, -6]], [[-.5, -7], [-2.6, -9.4]]], 1, .5);
  if (k === 'fallow') { branch(s, M, x, y, d, [[[0, 0], [-2, -5], [-4, -8]], [[-.4, -1.5], [3, -3]], [[-2, -5], [1.4, -6.6]]]);
    palm(s, M, x, y, d, [[-4, -7], [-9, -10], [-12, -15], [-10, -18], [-6, -16], [-2.4, -12], [-2, -8]], [[[-10, -17], [-11.6, -20]], [[-7.4, -16], [-7.8, -19.4]], [[-4.6, -14], [-3.4, -17]], [[-11.4, -14], [-14, -15.6]]]); }
  if (k === 'elk') branch(s, M, x, y, d, [[[0, 0], [-3, -5], [-7, -10], [-11, -14], [-15, -16], [-18, -16]], [[-.5, -1.5], [4.4, -3]], [[-1.4, -3], [3, -6]], [[-4, -6.5], [-1.6, -11]], [[-7, -10], [-5.6, -15.6]], [[-11, -14], [-10.4, -19]], [[-15, -16], [-15.6, -20]]], 1.25, .55);
  if (k === 'rein') { branch(s, M, x, y, d, [[[0, 0], [-3, -6], [-5, -12], [-3, -18], [1, -21]], [[-3, -6], [-8, -9]], [[-5, -12], [-9, -14]], [[-4, -16], [-7, -20]], [[-3, -18], [-3, -22]], [[0, -20], [3, -18.6]]], 1.05, .5);
    if (!far) palm(s, M, x, y, d, [[0, -1], [3.4, -2.4], [5.6, -.6], [5.2, 1.2], [2, 0]], [], .6); }
  if (k === 'moose') { palm(s, M, x, y, d, [[0, 0], [-3, -2], [-7, -4], [-12, -9], [-13, -13], [-9, -12], [-5, -9], [-1, -7], [2, -6], [3, -2]],
    [[[-13, -12], [-15, -15]], [[-11, -11.6], [-11.6, -15.6]], [[-8, -10.6], [-7.4, -14.4]], [[-4.6, -8.4], [-3.4, -12]], [[-1, -7], [.8, -10]], [[2, -5.4], [5, -7.6]]], .9);
    if (!far) soft(s, M, x - 5, y - 8, 9, 7); } };
/* antlers from the front: a pair, beams spreading up and out */
const antFront = (s, m, k, x, y, d) => { const M = m.ant;
  if (k === 'red') branch(s, M, x, y, d, [[[0, 0], [2.6, -5], [5, -10], [6.4, -15], [5.6, -19]], [[.4, -1.6], [-.6, -4.4]], [[2.6, -5], [.6, -8]], [[5, -10], [2.6, -13]], [[6.4, -15], [9.4, -18]], [[6.2, -16], [4.4, -19.6]]]);
  if (k === 'hart') branch(s, M, x, y, d, [[[0, 0], [3, -5], [5.4, -10], [5.6, -16], [3.6, -21.4]], [[.4, -1.6], [-.8, -4.6]], [[3, -5], [.8, -8.4]], [[5.4, -10], [9, -12.6]], [[5.6, -14], [9.4, -17]], [[5.2, -17.6], [7.6, -21.6]], [[3.6, -21.4], [4.4, -24.6]], [[3.6, -21.4], [1.4, -24]]], 1, .45);
  if (k === 'roe') branch(s, M, x, y, d, [[[0, 0], [1, -4], [1.4, -9]], [[1, -4], [-.8, -6.4]], [[1.2, -7], [3.4, -9]]], 1, .5);
  if (k === 'fallow') { branch(s, M, x, y, d, [[[0, 0], [2, -4], [4, -7]], [[.4, -1.4], [-.8, -4]]]);
    palm(s, M, x, y, d, [[3, -6], [8, -9], [11, -14], [10, -17], [6, -15], [3, -11]], [[[10, -16], [12, -19]], [[7.6, -15.4], [8, -19]], [[11, -13], [13.6, -14.6]]]); }
  if (k === 'elk') branch(s, M, x, y, d, [[[0, 0], [3.6, -5], [7, -10], [9, -15], [9.6, -20]], [[.6, -1.6], [-1, -5]], [[2, -3], [.4, -7]], [[5, -7], [3.4, -11]], [[7, -10], [11.6, -13]], [[9, -15], [12.4, -18]]], 1.2, .55);
  if (k === 'rein') { branch(s, M, x, y, d, [[[0, 0], [4, -5], [7, -11], [6, -17], [3, -21]], [[7, -11], [11, -13]], [[6.6, -15], [10, -19]], [[4.6, -19.6], [6, -23]], [[3, -21], [.6, -23]]], 1.05, .5);
    if (d < 0) palm(s, M, x, y, d, [[0, -1], [-1.6, -4], [-.6, -6.4], [1.2, -5.6], [1.4, -2]], [], .6); }
  if (k === 'moose') { const P = d < 0 ? m.antL : M; palm(s, P, x, y, d, [[0, 0], [5, -.6], [10, -1.4], [15, -3.6], [18.4, -7.4], [17.6, -10.6], [13.4, -11.4], [9, -9.4], [5, -6.2], [1, -3]],
    [[[18, -9], [20.4, -12]], [[16.4, -10.6], [17.4, -14.2]], [[13.6, -11.2], [13.8, -14.8]], [[10.6, -10.2], [10.2, -13.6]], [[7.4, -8], [6.6, -11.4]]], .9);
    /* each palm a lit plate: bright along its top-left edge, the hollow of the cup in shadow */
    soft(s, P, x + d * 10, y - 9, 10, 7); } };
/* the moose's head (owner, 6 Dec 2026, second pass: "give it a readable long muzzle, eyes, ears, bell and lit antler
   palms"): a long face lit as one volume from the brow to the overhanging, bulbous nose, big leaf ears with a pale
   inside, eyes ringed so they read on the dark coat, and the bell (the dewlap) hanging from the throat with its tuft */
const MOOSE_RIM = '#8a745e';
/* the face's length and the bell's hang as the side shows them (owner, 12 Dec 2026: views matched) */
const mooseFront = (s, m, gx, hy) => {
  tube(s, [[gx, hy + 7.2], [gx + .5, hy + 10.8], [gx - .2, hy + 13.68]], 1.9, 1.2, m.bell); s.ell(gx - .2, hy + 14.26, 2, 2.4, m.bell);
  relight(s, m.bell, gx - 2, hy + 8.64, 4, 9, { max: 3 }); fur(s, m.bell, 1, [gx - 3, hy + 10.8, gx + 3, hy + 16.13], 1.2, 6); contact(s, m.bell, [m.neck, m.fur], 1);
  for (const d of [-1, 1]) { s.poly([[gx + d * 3.2, hy - 2.4], [gx + d * 7, hy - 5.6], [gx + d * 10.8, hy - 5.2], [gx + d * 9.6, hy - 2.6], [gx + d * 4.4, hy + 0.64]], m.ear); s.edges(m.ear);
    s.poly([[gx + d * 4.6, hy - 2.2], [gx + d * 7.4, hy - 4.4], [gx + d * 9.4, hy - 4.2], [gx + d * 8.4, hy - 2.8], [gx + d * 5.4, hy - .6]], m.inner); }
  s.ell(gx, hy - .4, 5.4, 4.6, m.head);
  s.poly([[gx - 4.4, hy + 0.32], [gx + 4.4, hy + 0.32], [gx + 3.4, hy + 4.32], [gx + 4.6, hy + 6.88], [gx + 4.9, hy + 9.12], [gx + 3, hy + 10.72], [gx - 3, hy + 10.72], [gx - 4.9, hy + 9.12], [gx - 4.6, hy + 6.88], [gx - 3.4, hy + 4.32]], m.head);
  soft(s, m.head, gx - 2.4, hy + 2.4, 8, 12);
  /* the lit bridge of the nose, broken into a checker where it meets the shade */
  paint(s, m.head, m.head, 3, (px, py) => px > gx - 2.2 && px < gx && py > hy + 1.12 && py < hy + 7.52 && (py < hy + 6.4 || (Math.round(px * 3) + Math.round(py * 3)) % 2), [gx - 3, hy, gx + 1, hy + 8]);
  contact(s, [m.head, m.muz], [m.neck, m.fur, m.bell], 1); };
const mooseFrontMarks = (s, gx, hy) => {
  for (const d of [-1, 1]) { stroke(s, gx + d * 1.6, hy + 8.16, gx + d * 2.8, hy + 9.76, NOSE, .55); stroke(s, gx + d * 2.6, hy + 8.8, gx + d * 3.4, hy + 9.28, NOSE, .4); }
  stroke(s, gx - 2.6, hy + 10.4, gx + 2.6, hy + 10.4, LINE, .32);
  for (const d of [-1, 1]) eye(s, gx + d * 3.6, hy - .4, { rx: .85, ry: 1.1, white: MOOSE_RIM }); };
const mooseSide = (s, m, hx, hy) => {
  tube(s, [[hx - .6, hy + 5], [hx - 1.4, hy + 9.4], [hx - 1, hy + 12.4]], 1.6, 1, m.bell); s.ell(hx - 1, hy + 13.2, 1.7, 2.1, m.bell);
  relight(s, m.bell, hx - 3, hy + 6, 4, 8, { max: 3 }); fur(s, m.bell, 1, [hx - 3.4, hy + 10, hx + 1.4, hy + 15.6], 1.2, 6); contact(s, m.bell, [m.neck, m.fur], 1);
  s.ell(hx, hy, 4.8, 4.3, m.head); tube(s, [[hx + 1, hy + .4], [hx + 5.6, hy + 3.2], [hx + 8.4, hy + 5.6]], 3.9, 3.2, m.head);
  s.ell(hx + 9.2, hy + 6.6, 3.4, 3.3, m.head); s.ell(hx + 8.4, hy + 9.2, 2.4, 1.4, m.head);
  soft(s, m.head, hx + 2, hy + 1, 10, 8);
  contact(s, [m.head], [m.neck, m.fur, m.bell], 1); };
const mooseSideMarks = (s, hx, hy) => {
  fe(s, hx + 11.4, hy + 6.6, .75, 1, NOSE); fe(s, hx + 11.2, hy + 6.2, .4, .3, NOSE_L); stroke(s, hx + 6.8, hy + 9.6, hx + 10.6, hy + 9.2, LINE, .35);
  eye(s, hx + 1.8, hy - .6, { rx: .85, ry: 1.1, white: MOOSE_RIM }); stroke(s, hx + .2, hy - 2.4, hx + 3.4, hy - 2.2, LINE, .3); };
/* side: the whole animal in profile, facing right */
const deerSide = o => s => { const m = deerMats(s, o), b = o.build, moose = o.kind === 'moose';
  const by = moose ? 34 : 36 + (1 - b) * 6, bx = 29, rx = 14 * Math.min(1.12, b), ry = 7.4 * b;
  const neckTop = moose ? [47, 29] : [48 + (1 - b) * 2, 22 + (1 - b) * 6], hx = neckTop[0] + (moose ? 4 : 3), hy = neckTop[1] - (moose ? -1 : 3);
  const ax = moose ? hx - 1.6 : hx - .6, ay = moose ? hy - 3.4 : hy - 3.2;
  antSide(s, m, o.kind, ax + 1.4, ay - .6, true);
  /* far legs in shadow */
  fore(s, m.legB, m.hoof, bx + rx * .72 + 2.4, by + 3, 2 * b); hind(s, m.legB, m.hoof, bx - rx * .6 + 2.8, by + 2, 2.1 * b);
  /* the body: barrel, chest and haunch as one volume, the near thigh and forearm in the coat */
  s.ell(bx, by, rx, ry, m.fur); s.ell(bx + rx * .6, by - .8 + (moose ? -2 : 0), rx * .48, ry * (moose ? 1.25 : 1.06), m.fur); s.ell(bx - rx * .6, by - .6, rx * .46, ry * 1.04, m.fur);
  if (moose) s.ell(bx + rx * .52, by - 6.4, 8, 5.2, m.fur);
  const tx = bx - rx * .62, fx = bx + rx * .72 - 1;
  tube(s, [[tx + .6, by - 1], [tx + 2.4 * b, by + ry * 1.05], [tx - 1.2 * b, by + ry + 4 * b]], 4.4 * b, 2.6 * b, m.fur);
  tube(s, [[fx, by - 1], [fx + .4, by + ry + 2.4]], 3.4 * b, 2.4 * b, m.fur);
  soft(s, m.fur, bx - 4, by - 7, rx + 9, ry + 9, { max: 3 });
  swap(s, m.fur, m.belly, (x, y) => y > by + ry * .5 + Math.abs(x - bx - 1) * .06 && x > bx - rx * .7 && x < bx + rx * .75);
  s.ell(bx - rx - .4, by - 2.2, 2.4, 3.6, m.rump); relight(s, m.rump, bx - rx - 2, by - 5, 4, 6, { max: 3 });
  fur(s, m.fur, 1, [bx - rx - 2, by - ry, bx + rx + 2, by + ry + 4], .45, 5);
  if (o.spots) for (let i = 0; i < 18; i++) { const px = bx - rx * .75 + hash(i, 3) * rx * 1.55, py = by - ry * .7 + hash(i, 7) * ry * 1.1; if (s.get(px, py) === m.fur) fe(s, px, py, .7, .55, o.spots); }
  /* the neck and its winter mane */
  tube(s, [[bx + rx * .55, by - 1], [neckTop[0] - 1, neckTop[1] + 4], neckTop], moose ? 5.4 : 4.6 * b, (moose ? 4.4 : 3.2) * b, m.neck);
  if (o.mane) tube(s, [[bx + rx * .66, by + 2], [neckTop[0] + .8, neckTop[1] + 8]], 3.4 * b, 2.4, m.neck);
  if (o.ruff) { s.ell(neckTop[0] - .2, neckTop[1] + 9.4, 4.4, 5.2, m.neck); }
  relight(s, m.neck, neckTop[0] - 3, neckTop[1], 8, 13, { max: moose ? 2 : 3 });
  if (o.mane || o.ruff) fur(s, m.neck, 1, [neckTop[0] - 7, neckTop[1] + 3, neckTop[0] + 5, neckTop[1] + 16], .9, 4);
  contact(s, m.neck, m.fur, 1);
  /* the tail */
  if (o.kind === 'fallow') tube(s, [[bx - rx - 1, by - 4], [bx - rx - 2.6, by + 2.6]], 1.2, .9, m.tail);
  else tube(s, [[bx - rx - .6, by - 4], [bx - rx - 2, by - 1]], 1.4, 1, m.rump);
  /* near legs below the coat */
  const f1 = fore(s, m.leg, m.hoof, fx, by + ry - 1, 2.2 * b, { hoof: moose ? .8 : .7 });
  tube(s, [[tx - 1.2 * b, by + ry + 3 * b], [tx - .8 * b, 57]], 2.1 * b, 1.2 * b, m.leg); hoof(s, m.hoof, tx - .3 * b, 57.8, 1.6 * b); const h1 = [tx - .3 * b, 57.8, 1.6 * b];
  relight(s, m.leg, bx - 8, by, 28, 24, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* the head: skull, long muzzle, big ears */
  const ear = moose ? [[hx - 2.4, hy - 1.4], [hx - 7.6, hy - 3.4], [hx - 3.4, hy + .8]] : [[hx - 1.4, hy - 1.4], [hx - 6.6, hy - 6.4], [hx - 3.8, hy - .2]];
  s.poly(ear, m.ear); s.edges(m.ear);
  if (!moose) s.poly([[hx - 2.4, hy - 1.6], [hx - 5.6, hy - 5], [hx - 3.6, hy - .9]], m.inner);
  if (moose) mooseSide(s, m, hx, hy);
  else { s.ell(hx, hy, 4.1, 3.7, m.neck); tube(s, [[hx + 1, hy + .4], [hx + 5, hy + 2.6], [hx + 7.4, hy + 4.4]], 3, 1.8, m.neck); if (o.muzPale) s.ell(hx + 6.6, hy + 4.2, 2, 1.8, m.muz); }
  if (!moose) relight(s, m.neck, hx - 2, hy - 2, 9, 9, { max: 4 });
  /* the reindeer's pale ruff faces us in profile: lit as a ball as the front shows it, not left in the head's shadow */
  if (o.ruff) A.POLISH_3D.form(s, m.neck, neckTop[0] - 1, neckTop[1] + 7.4, 6, 8, { spec: false, max: 3, reach: 1.05, clip: (px, py) => py > neckTop[1] + 3 });
  if (o.chin) s.ell(hx + 5.4, hy + 5.4, 2.2, 1.3, m.rump, { flat: 3 });
  antSide(s, m, o.kind, ax, ay, false);
  s.outline();
  for (const [x, y, r] of [f1, h1]) cleft(s, x + .2, y, r);
  if (moose) mooseSideMarks(s, hx, hy);
  else { fe(s, hx + 8.3, hy + 4, 1.1, .9, NOSE); fe(s, hx + 8, hy + 3.6, .4, .3, NOSE_L); stroke(s, hx + 5.6, hy + 6, hx + 8.4, hy + 5.6, LINE, .3);
    eye(s, hx + 1.4, hy - .6, { rx: .9, ry: 1.1, ink: o.glow ? '#2a3a6a' : undefined }); }
  if (o.glow) for (let i = 0; i < 7; i++) fe(s, 6 + hash(i, 11) * 54, 6 + hash(i, 13) * 30, .45, .45, i % 2 ? o.glow : '#ffffff'); };
/* front: the head and its antlers over a narrow chest, the forelegs lit and the hindlegs behind */
const deerFront = o => s => { const m = deerMats(s, o), b = o.build, moose = o.kind === 'moose';
  const hy = moose ? 30 : 19 + (1 - b) * 8, gx = 32;
  pillar(s, m.legB, m.hoof, 25, 40, 1.9 * b, { lean: -.4 }); pillar(s, m.legB, m.hoof, 39, 40, 1.9 * b, { lean: .4 });
  s.ell(gx, 39, 10.6 * b, 8.6 * b, m.fur); if (moose) s.ell(gx, 30.4, 10, 8, m.fur); soft(s, m.fur, gx - 3, 35, 13, 11, { max: 3 });
  s.ell(gx, 43, 5, 3, m.belly, { flat: 1 });
  const f1 = pillar(s, m.leg, m.hoof, 27.4, 41, 2.3 * b, { lean: -.3 }), f2 = pillar(s, m.leg, m.hoof, 36.6, 41, 2.3 * b, { lean: .3 });
  relight(s, m.leg, 28, 42, 14, 18, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* solid form: the chest a ball under the neck, each foreleg a cylinder, the left lit, the right in shadow */
  const F3 = A.POLISH_3D; F3.form(s, m.fur, gx - 1, 38.6, 11 * b + (moose ? 1 : 0), 9.4 * b, { spec: false, max: 3 }); F3.form(s, m.belly, gx, 43, 5.4, 3.4, { spec: false, max: 2 });
  F3.form(s, m.leg, 27.2, 49, 2.8 * b, 10, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, 36.8, 49, 2.8 * b, 10, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.fur, m.leg, 1.4, .3);
  tube(s, [[gx, 38], [gx, hy + 5]], 4.8 * b, 3.8 * b, m.neck); if (o.mane) tube(s, [[gx, 36], [gx, hy + 9]], 3.4 * b, 2.4, m.neck);
  if (o.ruff) { s.ell(gx, hy + 11, 5.4, 5.6, m.neck); fur(s, m.neck, 1, [gx - 6, hy + 6, gx + 6, hy + 17], 1, 4); }
  relight(s, m.neck, gx - 3, hy + 3, 8, 14, { max: 3 }); contact(s, m.neck, m.fur, 1);
  if (o.chin) s.ell(gx, hy + 9, 2.4, 1.8, m.rump, { flat: 3 });
  /* the fallow's spots where its flanks show past the chest */
  if (o.spots) for (let i = 0; i < 12; i++) { const px = gx + (i % 2 ? 1 : -1) * (6.4 + hash(i, 3) * 4), py = 33.4 + hash(i, 7) * 8; if (s.get(px, py) === m.fur) fe(s, px, py, .7, .55, o.spots); }
  /* ears out to the sides */
  if (moose) mooseFront(s, m, gx, hy);
  else { for (const d of [-1, 1]) { tube(s, [[gx + d * 3.6, hy - 1.6], [gx + d * 8.6, hy - 4.6]], 1.8, 1, m.ear); tube(s, [[gx + d * 4.6, hy - 2], [gx + d * 7.6, hy - 4.2]], .7, .45, m.inner); } s.ell(gx, hy, 4.4, 4.2, m.neck); tube(s, [[gx, hy + 1], [gx, hy + 7.4]], 3.2, 2.2, m.neck); if (o.muzPale) s.ell(gx, hy + 7.2, 2.3, 1.7, m.muz); }
  if (!moose) relight(s, m.neck, gx - 2.5, hy - 2, 7, 10, { max: 4 });
  /* the neck a column, the head's brow lit, the muzzle the nearest point; eye sockets and the jaw's shadow on the throat */
  F3.form(s, m.neck, gx - .6, (38 + hy + 8) / 2, 5 * b, (38 - hy) / 2 + 1, { spec: false, max: 3, clip: (px, py) => py > hy + 6 }); F3.cast(s, m.neck, m.fur, 1.6, .3, 1, [0, 30, 64, 64]);
  if (!moose) { F3.form(s, m.neck, gx - .6, hy + 2.4, 4.6, 6, { spec: false, max: 3, clip: (px, py) => py <= hy + 6 }); if (o.muzPale) F3.form(s, m.muz, gx - .4, hy + 7, 2.6, 2, { spec: .06 });
    else F3.form(s, m.neck, gx - .3, hy + 7, 2.4, 1.8, { spec: .08, reach: 1, min: 2 });
    F3.socket(s, m.neck, gx - 3.3, hy - .2, 1.3, 1.3); F3.socket(s, m.neck, gx + 3.3, hy - .2, 1.3, 1.3); }
  F3.form(s, m.ear, gx + 6, hy - 3, 3.4, 2.4, { spec: false, max: 2, reach: 1.2, clip: px => px > gx + 3 });
  const ay = moose ? hy - 4.4 : hy - 3; antFront(s, m, o.kind, gx - 2.6, ay, -1); antFront(s, m, o.kind, gx + 2.6, ay, 1);
  F3.cast(s, [m.ant, m.antL], [m.neck, m.head], 1.2, .3, 1, [0, 0, 64, hy + 2]);
  F3.bounce(s, [m.fur, m.neck, m.leg, m.head]);
  s.outline();
  for (const [x, y, r] of [f1, f2]) cleft(s, x, y, r);
  if (moose) mooseFrontMarks(s, gx, hy);
  else { fe(s, gx, hy + 8, 1.6, 1, NOSE); fe(s, gx - .6, hy + 7.7, .45, .3, NOSE_L); eyes2(s, gx - 3.3, gx + 3.3, hy - .2, { rx: .85, ry: 1.1, ink: o.glow ? '#2a3a6a' : undefined }); }
  if (o.glow) for (let i = 0; i < 7; i++) fe(s, 6 + hash(i, 17) * 52, 6 + hash(i, 19) * 28, .45, .45, i % 2 ? o.glow : '#ffffff'); };
for (const [id, o] of Object.entries(DEER)) own(id, deerFront(o), deerSide(o));

/* =============================== WILD CATTLE =============================== */
/* heavy bovines on short pillar legs: a deep barrel, the head carried low on a short thick neck, a broad muzzle, a
   rope tail with a tuft; each species its humps, horns, coat and hair. hornS / hornF: the horn in profile and from the
   front (one side, mirrored); wool: the front half shaggy in its own colour (bison); skirt: hair to the knees (musk ox,
   yak); socks: pale stockings (gaur); stripes: thin white flank stripes (eland); patches: a cow's piebald coat */
const H = (pts, r0, r1) => ({ pts, r0, r1 });
const CATTLE = {
  aurochs: { fur: '#3a2a22', head: '#3a2a22', muz: '#c8b090', horn: ['#e8dcc0', { lo: .3 }], tip: '#2a2420', leg: '#2e221c', hump: 0, ry: 10,
    hornS: H([[0, 0], [2.4, -1.8], [5.4, -2.4], [7.6, -5], [7.4, -8.4]], 1.6, .6), hornF: H([[0, 0], [5, -.7], [9, -2.9], [10, -6.2], [8, -8.4]], 1.6, .6) },
  bison: { fur: '#7a5434', head: '#3a2618', muz: ['#2e2018', { hi: .3, gl: .5 }], horn: '#2a2220', tip: '#1a1414', leg: '#3a2618', wool: '#4a301c', hump: 11, ry: 9, beard: true, low: 5,
    hornS: H([[0, 0], [1.6, -1.4], [2.6, -3.6]], 1.3, .55), hornF: H([[0, 0], [3, -.6], [4.2, -3.4]], 1.3, .55) },
  water_buffalo: { fur: '#4a4a50', head: '#4a4a50', muz: '#6a6a70', horn: ['#8a8278', { lo: .4 }], tip: '#2a2826', leg: '#3a3a40', hump: 0, ry: 10, sparse: true, far: true,
    hornS: H([[0, 0], [-3, -2], [-7.6, -3.4], [-11.8, -3.4], [-14.4, -5.4], [-14.6, -8]], 2.1, .6), hornF: H([[0, 0], [6, -.9], [11, -2.6], [13.6, -5.5], [12.4, -8]], 2, .6), ribbed: true },
  cape_buffalo: { fur: '#2e2a2a', head: '#2e2a2a', muz: '#4a4040', horn: ['#7a7064', { lo: .4 }], tip: '#1a1816', leg: '#262222', hump: 3, ry: 10.4, boss: true, far: true,
    hornS: H([[0, 0], [-2, 2], [-3.2, 4.2], [-1.6, 5], [.6, 2.6], [1.4, -2.4]], 2.2, .6), hornF: H([[0, 0], [5, .8], [8.6, 3.6], [11, 2.4], [12, -2.4]], 2.3, .6) },
  gaur: { fur: '#3a2418', head: '#3a2418', muz: '#7a6a5a', horn: ['#c8b078', { lo: .3 }], tip: '#1e1610', leg: '#2e1c12', socks: '#e8e0c8', hump: 6, ridge: true, ry: 10.6, poll: '#a89070',
    hornS: H([[0, 0], [.4, -3], [-.8, -6], [.4, -8.4]], 1.5, .55), hornF: H([[0, 0], [3, -2.2], [5, -5.2], [4, -7.4], [2, -8.4]], 1.5, .55) },
  woolly_yak: { fur: '#3a2e28', head: '#3a2e28', muz: '#6a5a50', horn: ['#d8ccb4', { lo: .3 }], tip: '#2a2420', leg: '#2a201c', hump: 7, ry: 10, skirt: '#2e241e', fringe: '#5a4a40',
    hornS: H([[0, 0], [1.4, -3], [3.2, -6], [3, -9]], 1.5, .55), hornF: H([[0, 0], [5, -1.5], [8, -4.4], [8, -7.3], [6, -9]], 1.5, .55) },
  musk_ox: { fur: '#3a2c22', head: '#2e2219', muz: '#8a7a6a', horn: ['#c8b890', { lo: .3 }], tip: '#4a3e30', leg: '#d8ccb0', hump: 5, ry: 10, skirt: '#2a1e18', saddle: '#9a8a70', boss: true, far: true,
    hornS: H([[0, 0], [-1.4, 2.6], [-.6, 6], [1.6, 7], [3.4, 5.4]], 2, .6), hornF: H([[0, 0], [4, .4], [6.4, 3], [6.6, 6.6], [8.6, 6.4]], 2, .6) },
  cow: { fur: '#f2ece0', head: '#f2ece0', muz: '#e8b0a8', horn: '#e8dcc0', tip: '#a89070', leg: '#ece4d8', hump: 0, ry: 9.4, patches: ['#262222', { hi: .16 }], udder: '#d8a49a',
    hornS: H([[0, 0], [1.4, -1.4], [2.8, -2.2]], 1, .5), hornF: H([[0, 0], [3, -.8], [4.2, -2.8]], 1, .5) },
  giant_eland: { fur: '#b8864e', head: '#9a6a3e', muz: '#4a3424', horn: ['#3a2c22', { lo: .4 }], tip: '#2a2018', leg: '#a8784a', hump: 3, ry: 8.4, stripes: '#ecdcc0', dew: true, long: true, garter: '#2a2018',
    hornS: H([[0, 0], [-2.6, -4], [-5.4, -8.6], [-7.6, -12.4]], 1.4, .55), hornF: H([[0, 0], [1.6, -6], [3, -12]], 1.4, .55), spiral: true }
};
const cowMats = (s, o) => mats(s, { fur: o.fur, head: o.head, muz: o.muz, horn: o.horn, hornB: Array.isArray(o.horn) ? o.horn[0] : o.horn, leg: o.leg, legB: o.socks ? A.mix(o.socks, '#4a3a2a', .4) : o.leg, hoof: '#2a2220',
  wool: o.wool || o.fur, skirt: o.skirt || o.fur, fringe: o.fringe || o.skirt || o.fur, socks: o.socks || o.leg, saddle: o.saddle || o.fur, patch: o.patches || o.fur, stripe: o.stripes || o.fur, udder: o.udder || o.fur, poll: o.poll || o.head, garter: o.garter || o.leg });
const tipHorn = (s, o, pts, d, bx, by) => { if (!o.tip) return; const n = pts.length, [x0, y0] = pts[n - 2], [x1, y1] = pts[n - 1]; stroke(s, bx + d * (x0 * .4 + x1 * .6), by + (y0 * .4 + y1 * .6), bx + d * x1, by + y1, o.tip, .55); };
/* long hair: jittered strands of uneven length, one step darker (and a few lit), over a skirt or a beard */
const strands = (s, on, m2, box, seed = 1) => { paint(s, on, m2, 1, (px, py) => { const c = Math.round(px / 1.8), off = hash(c, seed); return Math.abs(px - c * 1.8 - (off - .5) * .7 - (py - box[1]) * .04) < .32 && py > box[1] + off * 7; }, box);
  paint(s, on, on, 3, (px, py) => { const c = Math.round(px / 3.1 + .5), off = hash(c, seed + 9); return Math.abs(px - (c - .5) * 3.1 - (off - .5)) < .3 && py > box[1] + 2 + off * 4 && py < box[1] + 6 + off * 6; }, box); };
const hairHem = (x, k) => 50 + Math.sin(x * 1.3) * .9 + hash(Math.round(x * 2), k) * 1.4;
const cattleSide = o => s => { const m = cowMats(s, o), L = o.long ? 4 : 0, by = 36 - L * .5 + (o.low || 0) * .2, bx = 28, rx = o.long ? 16 : 17, ry = o.ry;
  const hx = 50 + (o.low ? 1 : 0), hy = by - 5 + (o.low || 0), hh = o.hornS;
  /* far legs and the far horn */
  fore(s, m.legB, m.hoof, bx + 13.6, by + 4, 2.7, { hoof: .8, taper: .62 }); hind(s, m.legB, m.hoof, bx - 9.4, by + 3, 2.6, { hoof: .8, taper: .62, bend: .8 });
  branch(s, m.hornB, hx + .8, hy - 4.4, 1, [hh.pts], hh.r0 * .9, hh.r1);
  /* the body */
  s.ell(bx, by, rx, ry, m.fur); s.ell(bx + 11, by - 1, 9, ry * 1.08, m.fur); s.ell(bx - 11, by - .6, 8, ry * 1.02, m.fur);
  if (o.hump && o.wool) { const ht = by - ry - o.hump * .5; /* the bison's hump: rising from the back to a peak over the shoulders, then falling steeply to the neck */
    s.poly([[bx - 10, by - ry + 2], [bx - 2, by - ry - 1], [bx + 4, ht + 3], [bx + 8, ht + .6], [bx + 11, ht], [bx + 14, ht + 1], [bx + 17, ht + 4.6], [bx + 19, by - 4], [bx + 6, by]], m.fur); }
  else if (o.hump) s.ell(bx + 8, by - ry + 2 - o.hump * .25, 9 + o.hump * .3, 3 + o.hump * .55, m.fur);
  if (o.ridge) s.poly([[bx - 6, by - ry + 1], [bx + 6, by - ry - 2.6], [bx + 14, by - ry - 1], [bx + 14, by - ry + 4], [bx - 6, by - ry + 3]], m.fur);
  const tx = bx - 11.4, fx = bx + 12.6;
  tube(s, [[tx + .6, by - 1], [tx + 2.4, by + ry], [tx - 1.2, by + ry + 3.6 - L * .3]], 5.4, 3.2, m.fur); tube(s, [[fx, by], [fx + .4, by + ry + 2]], 4, 3, m.fur);
  soft(s, m.fur, bx - 4, by - 9, rx + 10, ry + 10, { max: 3 });
  /* the bison's rump: a lower, darker volume behind the hump, lit only along its top and turning into shadow */
  if (o.wool) { const { form } = A.POLISH_3D; form(s, m.fur, bx - 9, by + 1, 11, ry + 1.4, { spec: false, max: 2, rim: true, mid: .28 }); paint(s, m.fur, m.fur, 3, (px, py) => py < by - ry + .9 + Math.abs(px - bx + 10) * .08 && px < bx - 4 && px > bx - rx + 3 && (Math.round(px * 2) + Math.round(py * 2)) % 2, [bx - rx, by - ry - 2, bx - 3, by - ry + 2]); }
  if (o.wool) { swap(s, m.fur, m.wool, (x, y) => x > bx - 1 + (y - by) * .55 + (hash(Math.round(y / 2), 11) - .5) * 1.8); relight(s, m.wool, bx + 2, by - ry - 10, rx + 6, ry + 14, { max: 2 });
    fur(s, m.wool, 1, [bx, by - ry - 12, bx + rx + 6, by + ry + 4], 1.1, 7); }
  if (o.saddle) swap(s, m.fur, m.saddle, (x, y) => y < by - ry + 4 && x > bx - 8 && x < bx + 8);
  if (o.patches) swap(s, m.fur, m.patch, (x, y) => Math.sin(x * .34 + 1.2) + Math.cos(y * .42 + x * .11) + Math.sin((x + y) * .2) > .9);
  if (o.stripes) for (let i = 0; i < 5; i++) { const x = bx - 7 + i * 3.8; paint(s, m.fur, m.stripe, 2, (px, py) => Math.abs(px - x - (py - by) * .12) < .3 && py > by - ry + 1.4 && py < by + ry * .5); }
  fur(s, m.fur, 1, [bx - rx - 2, by - ry - 6, bx + rx + 4, by + ry + 4], o.sparse ? .2 : .5, 3);
  /* the hair skirt to the knees */
  if (o.skirt) { s.poly([[bx - rx + 2, by + 1], [bx + rx + 4, by + 2], ...Array.from({ length: 21 }, (_, i) => { const x = bx + rx + 4 - i * (2 * rx + 2) / 20; return [x, hairHem(x, 3)]; })], m.skirt);
    relight(s, m.skirt, bx - 6, by - 2, rx + 8, 18, { max: 3 }); fur(s, m.fur, 1, [bx - rx, by - ry - 4, bx + rx + 4, by + 2], 1.1, 6); }
  /* the tail */
  tube(s, [[bx - rx - .4, by - ry * .6], [bx - rx - 1.6, by + 2], [bx - rx - 1.2, by + 9]], 1.1, .8, m.fur); s.ell(bx - rx - 1.2, by + 10.4, 1.4, 2.2, o.wool ? m.wool : (o.skirt ? m.skirt : m.legB));
  /* tucked up between the hind legs, a muted pink, not a ball under the belly */
  if (o.udder) s.ell(bx - 6.6, by + ry + .2, 2.6, 1.8, m.udder);
  /* near legs */
  const lm = o.socks ? m.socks : m.leg, f1 = fore(s, lm, m.hoof, fx, by + ry - 2, 2.8, { hoof: .82, taper: .66 });
  tube(s, [[tx - 1.2, by + ry + 2.6 - L * .3], [tx - .8, 57]], 2.6, 1.8, lm); hoof(s, m.hoof, tx - .3, 57.8, 2.2); const h1 = [tx - .3, 57.8, 2.2];
  relight(s, m.leg, bx - 8, by, 28, 26, { max: 3 }); relight(s, m.socks, bx - 8, by, 28, 26, { max: 4 }); contact(s, [m.leg, m.socks], m.fur, 1); darkFar(s, m);
  if (o.garter) for (const x of [fx + .5, tx - .9]) paint(s, m.leg, m.garter, 2, py => true, [x - 3, 49.4, x + 3, 50.8]);
  if (o.skirt) { s.poly([[fx - 3, by + ry - 2], [fx + 3.6, by + ry - 2], [fx + 3, 52 + hash(3, 3)], [fx - 2.6, 51.4]], m.skirt); s.poly([[tx - 4, by + ry - 2], [tx + 3, by + ry - 2], [tx + 2.4, 51.6], [tx - 3.6, 52.2]], m.skirt);
    strands(s, m.skirt, m.fringe, [bx - rx, by + 4, bx + rx + 6, 54]); }
  /* the neck, dewlap and head, carried low and forward */
  tube(s, [[bx + 14, by - 3], [hx - 2, hy + 1]], o.low ? 7 : 6, 4.6, o.wool ? m.wool : m.head);
  if (o.dew) { s.poly([[bx + 14, by + 4], [hx - 2, hy + 5], [hx - 4, hy + 11], [bx + 15, by + ry - 1]], m.head); s.ell(hx - 4, hy + 11.6, 1.4, 2, m.garter); }
  s.ell(hx, hy, 5, 5.4, m.head); tube(s, [[hx + 1, hy + 1], [hx + 4.6, hy + 5.6]], 4, 3.4, m.head); s.ell(hx + 5.2, hy + 6.8, 3.4, 3, m.muz);
  /* the muzzle a solid block: its top plane lit, the chin underneath in shadow */
  A.POLISH_3D.form(s, m.muz, hx + 4.6, hy + 6.2, 3.8, 3.4, { spec: .05, hi: .56 });
  if (o.poll) s.ell(hx + .6, hy - 2.6, 3, 2.4, m.poll, { flat: 3 });
  if (o.patches) swap(s, m.head, m.patch, (x, y) => x < hx - 1 && y < hy + 2);
  /* the ear under the horn */
  s.poly([[hx - 1.6, hy - 1.6], [hx - 6.6, hy - .4], [hx - 2.4, hy + 1.6]], m.head);
  relight(s, m.head, hx - 1.6, hy - 2, 10, 11, { max: 3 });
  if (o.wool) { s.ell(hx - 1.2, hy - 1, 6, 5.4, m.wool); relight(s, m.wool, hx - 1.6, hy - 6, 22, 24, { max: 2 }); fur(s, m.wool, 1, [hx - 7, hy - 7, hx + 4, hy + 4], 1.2, 5); }
  if (o.beard) { s.poly([[hx - 2, hy + 4], [hx + 4, hy + 8], [hx + 2, hy + 14], [hx - 1, hy + 13]], m.wool); fur(s, m.wool, 1, [hx - 3, hy + 4, hx + 5, hy + 14], 1.2, 2); }
  if (o.skirt) { s.poly([[hx - 2, hy + 3], [hx + 3, hy + 6], [hx + 1, hy + 13], [hx - 5, hy + 12]], m.skirt); strands(s, m.skirt, m.fringe, [hx - 6, hy + 3, hx + 4, hy + 14]); }
  contact(s, [m.head, m.wool], m.fur, 1);
  branch(s, m.horn, hx - .4, hy - 4, 1, [hh.pts], hh.r0, hh.r1); if (o.boss) s.ell(hx - .4, hy - 4.4, 3.6, 2, m.horn);
  if (o.ribbed) bars(s, m.horn, m.hornB, 1, 1, 0, 1.6, .4); if (o.spiral) bars(s, m.horn, m.hornB, 4, .5, .85, 2, .55);
  relight(s, m.horn, hx - 4, hy - 8, 12, 9, { max: 4 });
  s.outline();
  tipHorn(s, o, hh.pts, 1, hx - .4, hy - 4);
  for (const [x, y, r] of [f1, h1]) cleft(s, x + .2, y, r);
  fe(s, hx + 7.6, hy + 6.2, .9, .7, NOSE); stroke(s, hx + 3.4, hy + 9.2, hx + 7.6, hy + 8.6, LINE, .35);
  eye(s, hx + 1.6, hy - .6, { rx: .85, ry: 1, ink: o.wool ? '#1a0e0a' : undefined }); stroke(s, hx + .2, hy - 2.2, hx + 3, hy - 1.8, LINE, .35); };
const cattleFront = o => s => { const m = cowMats(s, o), L = o.long ? 4 : 0, by = 38 - L * .5, gx = 32, hy = 31 - L * .5 + (o.low || 0) * 1.2, hh = o.hornF;
  pillar(s, m.legB, m.hoof, 21.6, by + 2, 2.6, { lean: -.4, hoof: .8, taper: .66 }); pillar(s, m.legB, m.hoof, 42.4, by + 2, 2.6, { lean: .4, hoof: .8, taper: .66 });
  if (o.hump) s.ell(gx, by - 9 - o.hump * .3, 11, 4 + o.hump * .45, m.fur);
  s.ell(gx, by, 15, o.ry, m.fur); s.ell(gx, by + 2, 11.6, o.ry, m.fur); soft(s, m.fur, gx - 4, by - 6, 18, 16, { max: 3 });
  /* solid form: the chest a barrel facing us, each shoulder its own ball, the hump's top plane lit */
  const F3 = A.POLISH_3D; F3.form(s, m.fur, gx - 1, by, 15.6, o.ry + 2, { spec: false, max: 3, hi: .6 });
  for (const d of [-1, 1]) F3.form(s, m.fur, gx + d * 9.4, by - 1.6, 6.4, o.ry * .9, { spec: false, max: d < 0 ? 3 : 2, reach: 1, hi: .58 });
  if (o.hump) F3.form(s, m.fur, gx - 1, by - 9 - o.hump * .3, 11.4, 4.4 + o.hump * .45, { spec: false, max: 3, reach: 1, hi: .48 });
  if (o.wool) { swap(s, m.fur, m.wool, () => true); fur(s, m.wool, 1, [14, by - 18, 50, by + 12], 1.1, 7); }
  if (o.patches) swap(s, m.fur, m.patch, (x, y) => Math.sin(x * .34 + 2.2) + Math.cos(y * .42 + x * .11) + Math.sin((x + y) * .2) > .9);
  if (o.saddle) swap(s, m.fur, m.saddle, (x, y) => y < by - o.ry + 2);
  if (o.stripes) for (const x of [-13.6, -11.4, 11.4, 13.6]) paint(s, m.fur, m.stripe, 2, (px, py) => Math.abs(px - gx - x) < .3 && py > by - o.ry * .6 && py < by + o.ry * .5);
  fur(s, m.fur, 1, [14, by - 20, 50, by + 12], o.sparse ? .2 : .5, 3);
  if (o.skirt) { s.poly([[16, by - 2], [48, by - 2], ...Array.from({ length: 17 }, (_, i) => { const x = 48 - i * 2; return [x, hairHem(x, 5)]; })], m.skirt); relight(s, m.skirt, 28, by - 4, 20, 18, { max: 3 }); }
  const lm = o.socks ? m.socks : m.leg, f1 = pillar(s, lm, m.hoof, 26, by + 4, 2.9, { lean: -.2, hoof: .82, taper: .7 }), f2 = pillar(s, lm, m.hoof, 38, by + 4, 2.9, { lean: .2, hoof: .82, taper: .7 });
  relight(s, m.leg, 28, by + 2, 16, 20, { max: 3 }); relight(s, m.socks, 28, by + 2, 16, 20, { max: 4 }); contact(s, [m.leg, m.socks], [m.fur, m.wool, m.skirt], 1); darkFar(s, m);
  F3.form(s, lm, 25.8, by + 13, 3.4, 11, { spec: false, max: lm === m.socks ? 4 : 3, clip: px => px < gx }); F3.form(s, lm, 38.2, by + 13, 3.4, 11, { spec: false, max: 2, clip: px => px > gx });
  F3.cast(s, [m.fur, m.wool, m.skirt], lm, 1.6, .3);
  if (o.skirt) { for (const x of [26, 38]) s.poly([[x - 4, by + 2], [x + 4, by + 2], [x + 3.4, 51 + hash(x, 1)], [x - 3.4, 51.6]], m.skirt); strands(s, m.skirt, m.fringe, [14, by, 50, 54]); }
  if (o.garter) for (const x of [26, 38]) paint(s, m.leg, m.garter, 2, () => true, [x - 4, 49.4, x + 4, 50.8]);
  if (o.dew) { s.poly([[gx - 3, hy + 6], [gx + 3, hy + 6], [gx + 2, by + 6], [gx, by + 8], [gx - 2, by + 6]], m.head); s.ell(gx, by + 8.6, 1.3, 1.8, m.garter); }
  if (o.beard) { s.poly([[gx - 5, hy + 6], [gx + 5, hy + 6], [gx + 3, hy + 15], [gx - 3, hy + 15]], m.wool); fur(s, m.wool, 1, [gx - 6, hy + 6, gx + 6, hy + 16], 1.2, 2); }
  if (o.skirt) { s.poly([[gx - 6, hy + 4], [gx + 6, hy + 4], [gx + 4, hy + 14], [gx - 4, hy + 14]], m.skirt); strands(s, m.skirt, m.fringe, [gx - 6, hy + 4, gx + 6, hy + 15]); }
  /* ears out to the sides under the horns */
  for (const d of [-1, 1]) tube(s, [[gx + d * 4, hy - 1], [gx + d * 9.4, hy + .6]], 1.8, 1.1, m.head);
  if (o.far) for (const d of [-1, 1]) branch(s, m.horn, gx + d * 3.4, hy - 4.6, d, [hh.pts], hh.r0, hh.r1);
  s.ell(gx, hy - .6, 5.6, 5.4, m.head); tube(s, [[gx, hy], [gx, hy + 6]], 4.2, 3.8, m.head); s.ell(gx, hy + 7.4, 4.2, 3, m.muz);
  if (o.poll) s.ell(gx, hy - 2.6, 3.6, 2.4, m.poll, { flat: 3 });
  if (o.patches) swap(s, m.head, m.patch, (x, y) => x > gx + 2.6 && y < hy + 2);
  relight(s, m.head, gx - 2, hy - 3, 9, 11, { max: 3 });
  if (o.wool) { swap(s, m.head, m.wool, (x, y) => y < hy + 3 || Math.abs(x - gx) > 3); s.ell(gx, hy - 4.6, 6.6, 4, m.wool); relight(s, m.wool, gx - 6, by - 14, 22, 26, { max: 2 }); fur(s, m.wool, 1, [gx - 8, hy - 9, gx + 8, hy + 4], 1.2, 5); }
  contact(s, [m.head, m.muz], [m.fur, m.wool], 1);
  /* the head: the brow's top plane lit, the long face turning away on the right, the muzzle the nearest point with its
     specular, sockets under the brow and the chin's shadow on the chest */
  F3.form(s, m.head, gx - 1, hy + 1.4, 6.4, 8.4, { spec: false, max: 3 }); if (o.poll) F3.form(s, m.poll, gx - .6, hy - 2.8, 3.8, 2.6, { spec: false, min: 2 });
  F3.form(s, m.muz, gx - .6, hy + 6.8, 4.6, 3.4, { spec: .05, hi: .56 });
  F3.socket(s, m.head, gx - 3.6, hy - .8, 1.5, 1.4); F3.socket(s, m.head, gx + 3.6, hy - .8, 1.5, 1.4);
  F3.cast(s, [m.head, m.muz], [m.fur, m.skirt, m.head, m.garter], 2.2, .4, 1, [0, hy + 8, 64, 64]); F3.cast(s, m.muz, m.beard, 1.6, .3);
  if (!o.far) for (const d of [-1, 1]) branch(s, m.horn, gx + d * 3.6, hy - 4, d, [hh.pts], hh.r0, hh.r1);
  if (o.boss) s.ell(gx, hy - 4.6, 6.4, 2.2, m.horn);
  if (o.ribbed) bars(s, m.horn, m.hornB, 1, 1, 0, 1.6, .4); if (o.spiral) bars(s, m.horn, m.hornB, 4, 0, 1, 2, .55);
  relight(s, m.horn, gx - 6, hy - 9, 16, 9, { max: 4 });
  /* each horn a cylinder: the far-right horn a step darker, its shadow on the poll */
  F3.form(s, m.horn, gx + 9, hy - 8, 7, 6, { spec: false, max: 3, reach: 1.2, clip: px => px > gx + 2 }); F3.cast(s, m.horn, [m.head, m.poll], 1.2, .3);
  F3.bounce(s, [m.fur, m.head, m.leg, m.socks, m.skirt, m.wool]);
  s.outline();
  for (const d of [-1, 1]) tipHorn(s, o, hh.pts, d, gx + d * (o.far ? 3.4 : 3.6), hy - (o.far ? 4.6 : 4));
  for (const [x, y, r] of [f1, f2]) cleft(s, x, y, r);
  fe(s, gx - 1.8, hy + 7.6, .8, .7, NOSE); fe(s, gx + 1.8, hy + 7.6, .8, .7, NOSE); stroke(s, gx - 2.4, hy + 9.6, gx + 2.4, hy + 9.6, LINE, .3);
  eyes2(s, gx - 3.6, gx + 3.6, hy - 1, { rx: .85, ry: 1, ink: o.wool ? '#1a0e0a' : undefined }); };
for (const [id, o] of Object.entries(CATTLE)) if (id !== 'musk_ox' && id !== 'bison') own(id, cattleFront(o), cattleSide(o));

/* =============================== BISON, FROM THE FRONT =============================== */
/* drawn on its own (owner, 6 Dec 2026, third pass: "the muzzle is a pale grey blob; give it a real broad dark muzzle
   with nostrils, lit top plane and chin shadow under the woolly beard"): the hump towering over a low, massive head; a
   mop of dark wool on the forehead with the short black horns curving up out of it; small eyes deep under the wool; the
   long face down to a broad, nearly black muzzle whose top plane catches the light, two flared nostrils and the chin's
   shadow falling on the beard; shaggy chaps on the forelegs. One light from the top left: the hump's top plane and the
   left shoulder lit, the right side turning into shadow with a band of reflected light at its rim. */
const BISON = { wool: ['#4a301c', { hi: .2, gl: .36 }], mop: ['#36221a', { hi: .32, gl: .5 }], beard: ['#3a2618', { hi: .22 }], head: ['#4a3222', { hi: .26, gl: .5 }],
  muz: ['#2a1e18', { hi: .3, gl: .5 }], leg: ['#3a2618', { hi: .26 }], legB: '#2a1c12', hoof: '#1e1612', horn: ['#3a322c', { hi: .5, gl: .75 }] };
const bisonFront = s => { const m = mats(s, BISON), { form, cast, socket, bounce } = A.POLISH_3D, gx = 32;
  /* far legs, in shadow behind the chest */
  for (const x of [21.4, 42.6]) { tube(s, [[x, 44], [x + (x < gx ? -.3 : .3), 57.2]], 2.5, 2.1, m.legB); hoof(s, m.hoof, x + (x < gx ? -.3 : .3), 57.8, 2.1); }
  /* the hump, the shoulders and the chest: one coat of wool */
  s.ell(gx, 30.4, 13.4, 7.8, m.wool); s.ell(gx, 37, 16, 10.4, m.wool); s.ell(gx - 9, 35, 8.4, 8, m.wool); s.ell(gx + 9, 35, 8.4, 8, m.wool);
  form(s, m.wool, gx - 1, 36, 17, 12, { spec: false, max: 3, hi: .58 }); form(s, m.wool, gx - 1.4, 29.6, 14, 8, { spec: false, max: 3, reach: 1, hi: .46 });
  /* near forelegs: the woolly chaps to the knee, the bare shank and hoof below */
  const f = [26, 38].map(x => { const lx = x + (x < gx ? -.2 : .2); tube(s, [[x, 44], [lx, 57.2]], 2.8, 2.3, m.leg); hoof(s, m.hoof, lx, 57.8, 2.3);
    s.poly([[x - 4, 40], [x + 4, 40], [x + 3.6, 49.6 + hash(x, 2)], [x + 1.4, 51.4], [x - 1.6, 50.6 + hash(x, 5)], [x - 3.8, 49.8]], m.wool); return [lx, 57.8, 2.3]; });
  form(s, m.leg, 25.8, 52, 3, 7, { spec: false, max: 3 }); form(s, m.leg, 38.2, 52, 3, 7, { spec: false, max: 2 }); darkFar(s, m);
  form(s, m.wool, 25.4, 45, 4.4, 7, { spec: false, max: 3, reach: 1, clip: (px, py) => py > 42 }); form(s, m.wool, 38.6, 45, 4.4, 7, { spec: false, max: 2, reach: 1, clip: (px, py) => py > 42 });
  cast(s, m.wool, m.leg, 1.6, .3); contact(s, m.leg, m.wool, 1);
  fur(s, m.wool, 1, [14, 14, 50, 52], 1.1, 7); fur(s, m.wool, 3, [16, 16, 32, 30], .6, 17, (x, y) => x + y < 50);
  /* the beard hanging from the chin */
  s.poly([[gx - 5.4, 41], [gx + 5.4, 41], [gx + 4.8, 48], [gx + 3, 53], [gx + 1, 51.6], [gx - .8, 54.2], [gx - 2.8, 52.4], [gx - 4.8, 48]], m.beard);
  form(s, m.beard, gx - 1, 46, 6, 8.4, { spec: false, max: 3 }); strands(s, m.beard, m.beard, [gx - 6, 43, gx + 6, 54.4], 9);
  /* ears under the wool, the long face, the broad muzzle */
  for (const d of [-1, 1]) { s.poly([[gx + d * 5, 32.6], [gx + d * 9.6, 33.4], [gx + d * 9, 35.4], [gx + d * 5, 35.6]], m.head); }
  s.ell(gx, 34.8, 7, 5.8, m.head); tube(s, [[gx, 35], [gx, 40.6]], 5.6, 5, m.head);
  form(s, m.head, gx - 1, 36, 7, 8, { spec: false }); form(s, m.head, gx + 7.6, 34.4, 2.8, 1.8, { spec: false, max: 2, reach: 1.3 });
  s.ell(gx, 42.8, 5.6, 3.6, m.muz);
  form(s, m.muz, gx - .6, 42.4, 5.8, 3.8, { spec: .04, hi: .5, mid: .1 });
  paint(s, m.muz, m.muz, 3, (px, py) => py < 40.6 && Math.abs(px - gx + .4) < 2.6, [gx - 4, 38, gx + 4, 41]);
  cast(s, m.muz, m.beard, 1.8, .3); cast(s, m.head, m.wool, 1.6, .4);
  /* the mop of wool over the brow, its locks lit on the top left, shading the eyes */
  s.ell(gx, 30.8, 8.4, 4.4, m.mop); s.ell(gx - 5.2, 32.4, 3.6, 2.6, m.mop); s.ell(gx + 5.2, 32.4, 3.6, 2.6, m.mop);
  form(s, m.mop, gx - .6, 31, 9, 5, { spec: false, max: 2, rim: false }); paint(s, m.mop, m.mop, 3, (px, py) => py < 28.2 + (px - gx) * .25 && px < gx + 3, [gx - 9, 25, gx + 4, 29.6]);
  for (let i = 0; i < 14; i++) { const x = gx - 7.4 + (i % 7) * 2.4 + (i > 6 ? 1.2 : 0), y = 28.4 + (i > 6 ? 2.8 : 0) + hash(i, 21) * .8; paint(s, m.mop, m.mop, x < gx + 1 ? 3 : 2, (px, py) => Math.hypot(px - x, py - y) < 1.05 && py < y, [x - 2, y - 2, x + 2, y + 1]); paint(s, m.mop, m.mop, 1, (px, py) => Math.abs(Math.hypot(px - x, py - y) - 1.05) < .4 && py > y - .2, [x - 2, y - 1, x + 2, y + 2]); }
  cast(s, m.mop, m.head, 1.4, .3);
  socket(s, m.head, gx - 4.4, 35.2, 1.6, 1.4); socket(s, m.head, gx + 4.4, 35.2, 1.6, 1.4);
  /* the short black horns, out of the wool at the sides and up */
  for (const d of [-1, 1]) tube(s, [[gx + d * 6.2, 32.6], [gx + d * 9.4, 32], [gx + d * 10.6, 29]], 1.7, .6, m.horn);
  form(s, m.horn, gx - 9, 30.6, 3, 3, { spec: .1 }); form(s, m.horn, gx + 9, 30.6, 3, 3, { spec: false, max: 3 });
  bounce(s, [m.wool, m.head, m.beard, m.leg]);
  s.outline();
  for (const [x, y, r] of f) cleft(s, x, y, r);
  for (const d of [-1, 1]) { stroke(s, gx + d * 9.8, 30.2, gx + d * 10.4, 29.2, '#141010', .5); fe(s, gx + d * 2.1, 43, .9, 1.1, NOSE); fe(s, gx + d * 2.5, 42.4, .5, .4, '#4a3a34'); }
  stroke(s, gx - 2.6, 45.4, gx + 2.6, 45.4, '#140c0a', .32);
  eyes2(s, gx - 4.4, gx + 4.4, 35.4, { rx: .8, ry: .9, ink: '#120a08', white: '#5a3e2c' }); };
own('bison', bisonFront, cattleSide(CATTLE.bison));

/* =============================== MUSK OX =============================== */
/* drawn on its own (owner, 6 Dec 2026, second pass: "the hair skirt is square-edged; make it hang in uneven, combed
   strands with a lit boss of horns"): a low, humped body under one coat of long guard hair that hangs nearly to the
   ground in combed locks of uneven length, the pale saddle on the back, cream stockings below the hem, the head carried
   low with hair hanging from the throat, and the boss: two lit horn plates meeting in a parting over the brow, each
   horn sweeping down past the cheek and hooking out and up to a dark tip */
const MUSK = { hair: ['#3a2a20', { hi: .34, gl: .6 }], beard: ['#3a2a20', { hi: .34 }], saddle: ['#a8967a', { lo: .3 }], head: '#34261c', muz: '#6e6054',
  horn: ['#dcccA4', { lo: .3, hi: .38, gl: .7 }], leg: ['#dcd0b4', { lo: .3 }], legB: '#a89c84', hoof: '#2a2220' };
const HORN_TIP = '#4a3e30', PART = '#1e1410';
const muskMats = s => mats(s, Object.assign({}, MUSK, { hornR: MUSK.horn, hornB: '#9a8c6c' }));
/* a hem of locks: tips of uneven length with a notch between each, from x1 back to x0 (to close a polygon drawn left to right) */
const hem = (x0, x1, y, seed, step = 2.4, depth = 3.6) => { const pts = []; let i = 0;
  for (let x = x1; x > x0 - .01; x -= step, i++) { const tip = y + hash(i, seed) * depth + (i % 3 === 1 ? 1 : 0), lean = (hash(i, seed + 7) - .5) * .8; pts.push([x - lean, tip], [x - step * .55, tip - 1.8 - hash(i, seed + 3) * 2.2]); } return pts; };
/* combed hair: dark partings between the locks and a few lit strands, the locks fanning a little outward as they fall */
const comb = (s, on, cx, top, box, seed, fan = .02) => grain(s, on, (x, y, l, fx, fy) => { const px = fx + .5, py = fy + .5;
  if (l === 0 || px < box[0] || px > box[2] || py < top || py > box[3]) return null;
  const u = (px - (px - cx) * (py - top) * fan + Math.sin(py * .45 + px * .1) * .35) / 2.6, c = Math.round(u), d = Math.abs(u - c) * 2.6, off = hash(c, seed);
  if (py < top + off * 4) return null;
  if (d > 1) return Math.max(1, l - 1);
  if (d < .34 && py < top + 3 + off * 9) return Math.min(3, l + 1);
  return null; });
/* the saddle's edge broken into the hair around it */
const ragged = (s, m, cx, cy, rx, ry, seed) => paint(s, m.saddle, m.hair, 3, (px, py) => ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 > .62 && hash(Math.round(px * 2), Math.round(py * 2) + seed) < .45, [cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1]);
const muskFront = s => { const m = muskMats(s);
  for (const x of [23, 41]) { tube(s, [[x, 48], [x + (x < 32 ? -.3 : .3), 57.2]], 2.3, 2, m.legB); hoof(s, m.hoof, x + (x < 32 ? -.3 : .3), 57.8, 1.9); }
  const f = [26, 38].map(x => { tube(s, [[x, 46], [x + (x < 32 ? -.2 : .2), 57.2]], 2.7, 2.3, m.leg); hoof(s, m.hoof, x + (x < 32 ? -.2 : .2), 57.8, 2.2); return [x + (x < 32 ? -.2 : .2), 57.8, 2.2]; });
  relight(s, m.leg, 26, 48, 14, 12, { max: 3 });
  /* the coat: body, hump and the skirt of guard hair in one material, lit as one mass */
  s.ell(32, 37, 16.6, 11, m.hair); s.ell(32, 28.6, 12.4, 6.6, m.hair);
  s.poly([[15.4, 33], [48.6, 33], [50.4, 41.6], [51.6, 49.4], ...hem(12.6, 51.6, 49.6, 5), [12.4, 49.4], [13.6, 41.6]], m.hair);
  soft(s, m.hair, 27, 27, 24, 22, { max: 3 });
  s.ell(32, 25.4, 8.4, 3, m.saddle); soft(s, m.saddle, 29, 23.6, 10, 4, { min: 2 }); ragged(s, m, 32, 25.4, 8.4, 3, 3);
  fur(s, m.hair, 1, [16, 25, 48, 36], .7, 3); comb(s, m.hair, 32, 36, [11, 34, 53, 56], 7);
  contact(s, m.leg, m.hair, 1);
  /* the head, low, and the hair hanging from the throat */
  s.ell(32, 30.4, 6, 5.2, m.head); tube(s, [[32, 31], [32, 36.4]], 4.6, 4, m.head); s.ell(32, 37.6, 4.2, 2.6, m.head);
  soft(s, m.head, 30, 29, 7, 10, { max: 3 });
  s.poly([[27.2, 38.4], [36.8, 38.4], [37.6, 43], ...hem(26.4, 37.6, 45.6, 9, 1.9, 2.6), [26.4, 43]], m.beard); relight(s, m.beard, 30, 38, 8, 8, { max: 3 }); comb(s, m.beard, 32, 39, [25, 38, 39, 50], 11, .03);
  contact(s, m.head, [m.hair, m.saddle], 1); contact(s, m.beard, [m.hair, m.head], 1);
  /* solid form: the head's long face lit down its left, the muzzle the nearest point, the coat's shoulders turning away */
  { const F3 = A.POLISH_3D; F3.form(s, m.head, 31.2, 33, 5.6, 6.8, { spec: false, max: 3 }); F3.form(s, m.head, 31.6, 37.6, 3.8, 2.4, { spec: .06, reach: 1, min: 2 });
    F3.socket(s, m.head, 27.6, 30.8, 1.4, 1.3); F3.socket(s, m.head, 36.4, 30.8, 1.4, 1.3); F3.cast(s, m.head, m.beard, 1.4, .3);
    F3.form(s, m.leg, 25.6, 52, 3, 6, { spec: false, max: 3 }); F3.form(s, m.leg, 38.4, 52, 3, 6, { spec: false, max: 2 }); F3.cast(s, m.hair, m.leg, 1.6, .3); }
  /* the boss: two plates meeting at the parting, each horn down past the cheek and hooking up and out */
  for (const [d, M] of [[-1, m.horn], [1, m.hornR]]) { s.ell(32 + d * 3.5, 26.1, 4.3, 2.6, M);
    tube(s, [[32 + d * 5.6, 26.6], [32 + d * 7.8, 28.4], [32 + d * 8.8, 31.6], [32 + d * 8.4, 34.8], [32 + d * 10, 36.6], [32 + d * 12.4, 35.8], [32 + d * 13.6, 33]], 2.5, .7, M);
    soft(s, M, 32 + d * 5 - 1.4, 27, 6.4, 6); }
  { const F3 = A.POLISH_3D; F3.form(s, m.hornR, 40, 30, 7, 7, { spec: false, max: 3, reach: 1.1 }); F3.cast(s, [m.horn, m.hornR], [m.head, m.hair], 1.2, .3); F3.bounce(s, [m.hair, m.beard, m.leg]); }
  s.outline();
  for (const [x, y, r] of f) cleft(s, x, y, r);
  stroke(s, 32, 23.4, 32, 27.8, PART, .4);
  for (const d of [-1, 1]) { stroke(s, 32 + d * 12.8, 34.4, 32 + d * 13.5, 32.6, HORN_TIP, .55); eye(s, 32 + d * 4.4, 30.8, { rx: .8, ry: .95, white: '#6a5a4a' }); }
  fe(s, 30.4, 38, .7, .55, NOSE); fe(s, 33.6, 38, .7, .55, NOSE); stroke(s, 29.6, 39.8, 34.4, 39.8, LINE, .3); };
const muskSide = s => { const m = muskMats(s);
  const fb = [[21, 48], [43, 47]].map(([x, y]) => { tube(s, [[x, y], [x - .4, 57.2]], 2.3, 2, m.legB); hoof(s, m.hoof, x - .2, 57.8, 1.9); });
  const f = [[16.6, 46], [38.6, 45]].map(([x, y]) => { tube(s, [[x, y], [x + .3, 57.2]], 2.7, 2.3, m.leg); hoof(s, m.hoof, x + .6, 57.8, 2.2); return [x + .6, 57.8, 2.2]; });
  relight(s, m.leg, 22, 48, 26, 12, { max: 3 }); void fb;
  /* far horn boss and the head's far side, behind the coat */
  s.ell(47.6, 28, 3.6, 1.8, m.hornB);
  s.ell(27, 37, 16, 10, m.hair); s.ell(36.4, 29.4, 10.4, 6.6, m.hair); s.ell(14, 36, 8.4, 9, m.hair);
  s.poly([[7.8, 36], [45, 33.6], [46.8, 42], [47, 50], ...hem(8, 47, 50.6, 11), [7.4, 49.4], [6.8, 42]], m.hair);
  soft(s, m.hair, 24, 26, 26, 20, { max: 3 });
  s.ell(27.6, 28.6, 9.4, 2.8, m.saddle); s.ell(32, 27.8, 5, 2.2, m.saddle); soft(s, m.saddle, 25, 27.4, 11, 4, { min: 2 }); ragged(s, m, 27.6, 28.6, 9.4, 2.8, 5);
  fur(s, m.hair, 1, [6, 26, 46, 38], .7, 3); comb(s, m.hair, 27, 36, [5, 34, 49, 56], 13, .012);
  contact(s, m.leg, m.hair, 1);
  /* the head, low and forward, the throat hair, the boss and the near horn */
  s.ell(50.4, 33, 5.4, 5, m.head); tube(s, [[51, 34], [55.6, 37.2]], 4, 3.2, m.head); s.ell(56.8, 38.4, 3.2, 2.7, m.head);
  soft(s, m.head, 50, 32, 9, 7, { max: 3 });
  s.poly([[43.6, 36.4], [50.4, 37.6], [53, 40.4], [52.6, 43.4], ...hem(42.4, 52.6, 45.4, 15, 1.9, 2.6), [42.4, 42]], m.beard); relight(s, m.beard, 46, 38, 8, 7, { max: 3 }); comb(s, m.beard, 47, 38.6, [41, 37, 55, 50], 17, .01);
  contact(s, m.head, [m.hair, m.hornB], 1); contact(s, m.beard, [m.hair, m.head], 1);
  s.ell(49.6, 28.8, 4.8, 2.5, m.horn);
  tube(s, [[47.8, 29.4], [46.8, 32], [47.2, 35.2], [49.2, 36.8], [51.2, 36], [52, 33.8]], 2.5, .7, m.horn); soft(s, m.horn, 47.4, 29.6, 6, 6);
  s.outline();
  for (const [x, y, r] of f) cleft(s, x + .2, y, r);
  stroke(s, 51.8, 34.6, 52.1, 33.4, HORN_TIP, .55);
  fe(s, 59.4, 37.8, .8, .65, NOSE); stroke(s, 55, 40.6, 59, 40.2, LINE, .3);
  eye(s, 54.2, 32.6, { rx: .8, ry: .95, white: '#6a5a4a' }); };
own('musk_ox', muskFront, muskSide);

/* =============================== GOATS AND SHEEP =============================== */
/* sure-footed caprines: a compact body on sturdy legs, the neck up, a wedge head with sideways ears and the horn of
   the species: a curl round the ear (argali, the sheep), a long ridged scimitar (ibex), short swept horns (the goat),
   black daggers (mountain goat); beards, ruffs and fleece by the species */
/* a horn curling back, down and forward round the ear (side), or out and round (front, d the side) */
const curl = (cx, cy, R, turns, d = 1, start = -Math.PI / 2) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = start - d * t * turns * 2 * Math.PI, r = R * (1 - t * .45); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; };
const CAPRA = {
  /* a farm ewe, Suffolk-like: no horns, a dark face and legs, the fleece over her neck (owner, 12 Dec 2026: more realistic) */
  sheep: { fur: '#ece2cc', head: '#3a302c', leg: '#3a302c', horn: ['#c8a878', { lo: .32 }], fleece: true, ear: '#3a302c', build: 1, muz: '#5a4a44' },
  goat: { fur: '#ece6da', head: '#ece6da', leg: '#d8d0c0', horn: ['#9a8a70', { lo: .35 }], patch: '#8a5432', beard: '#d8d0c0', ear: '#ece6da', build: .92, droop: true, goatEye: '#d8b030', muz: '#e0b4a4',
    hornS: H([[0, 0], [-1.6, -3], [-4, -5.2], [-6, -5.4]], 1.2, .45), hornF: H([[0, 0], [1.4, -2.4], [2.6, -4.4], [3.4, -5.4]], 1.2, .45) },
  mountain_goat: { fur: ['#f4f0e6', { lo: .3, cool: '#5a6888' }], head: ['#f4f0e6', { lo: .3, cool: '#5a6888' }], leg: '#e8e2d4', horn: ['#2a2626', { lo: .4 }], beard: '#f4f0e6', ear: '#f4f0e6', build: 1.02, hump: true, shag: true, black: true, muz: '#e8e2d4',
    hornS: H([[0, 0], [-1, -3], [-2.8, -5.8]], 1.05, .4), hornF: H([[0, 0], [.7, -3], [.5, -6.2]], 1.05, .4) },
  ibex: { fur: '#8a7a62', head: '#7a6a54', leg: '#4a3e32', horn: ['#9a8a6a', { lo: .35 }], beard: '#4a3e32', ear: '#7a6a54', build: 1, belly: '#c8b89a', ridged: true, muz: '#9a8a70',
    hornS: H([[0, 0], [-.6, -5], [-3.4, -10], [-7.6, -13.4], [-12, -14.2]], 2, .6), hornF: H([[0, 0], [1.4, -4.2], [2.8, -8.4], [3, -12], [1.6, -14.2]], 2, .6) },
  argali: { fur: '#8a6440', head: '#8a6440', leg: '#6a4a30', horn: ['#c8a878', { lo: .32 }], ear: '#8a6440', build: 1.06, belly: '#ece2cc', rump: '#ece2cc', ruff: '#ece2cc', muz: '#ece2cc', curl: [5.2, .95, 2.5, .7], ridged: true }
};
const capraMats = (s, o) => mats(s, { fur: o.fur, head: o.head, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, horn: o.horn, hornB: Array.isArray(o.horn) ? o.horn[0] : o.horn, hoof: o.black ? '#1e1c1e' : '#3a2e28',
  ear: o.ear, inner: '#d8a890', beard: o.beard || o.fur, patch: o.patch || o.fur, belly: o.belly || o.fur, rump: o.rump || o.fur, ruff: o.ruff || o.fur, muz: o.muz });
const capraSide = o => s => { const m = capraMats(s, o), b = o.build, bx = 28, by = 37, rx = 13.4 * b, ry = 8 * b, hx = 49, hy = 25;
  const cl = o.curl;
  if (o.hornS) branch(s, m.hornB, hx + .2, hy - 3.6, 1, [o.hornS.pts], o.hornS.r0 * .9, o.hornS.r1);
  fore(s, m.legB, m.hoof, bx + rx * .7 + 2.2, by + 2, 2.1 * b); hind(s, m.legB, m.hoof, bx - rx * .6 + 2.6, by + 2, 2.1 * b);
  s.ell(bx, by, rx, ry, m.fur); s.ell(bx + rx * .6, by - .6, rx * .5, ry * 1.06, m.fur); s.ell(bx - rx * .6, by - .4, rx * .48, ry * 1.04, m.fur);
  if (o.hump) s.ell(bx + rx * .5, by - ry + 1, 7, 3.6, m.fur);
  const tx = bx - rx * .62, fx = bx + rx * .7 - .6;
  tube(s, [[tx + .6, by - 1], [tx + 2.2, by + ry], [tx - 1.2, by + ry + 3.6]], 4.2 * b, 2.6 * b, m.fur); tube(s, [[fx, by], [fx + .4, by + ry + 2]], 3.2 * b, 2.4 * b, m.fur);
  if (o.fleece) { s.ell(bx, by - .6, rx + 1.6, ry + 1.8, m.fur); s.ell(bx + rx * .7, by - 1, rx * .45, ry + 1, m.fur); }
  soft(s, m.fur, bx - 4, by - 7, rx + 9, ry + 9, { max: 3 });
  if (o.belly) swap(s, m.fur, m.belly, (x, y) => y > by + ry * .42 + ((x - bx - 1) / rx) ** 2 * ry * .9);
  if (o.rump) { s.ell(bx - rx - .2, by - 1, 3, 4.4, m.rump); relight(s, m.rump, bx - rx - 2, by - 4, 5, 7, { max: 3 }); }
  if (o.patch) swap(s, m.fur, m.patch, (x, y) => (y < by - 1 && x > bx - 8 && x < bx + 7) || x < bx - rx * .8);
  if (o.fleece) { scallops(s, m.fur, m.fur, 1, [bx - rx - 3, by - ry - 4, bx + rx + 4, by + ry + 4], 3, 2.6, 1.1, .36); scallops(s, m.fur, m.fur, 3, [bx - rx - 2, by - ry - 3, bx + rx + 4, by + ry + 4], 3, 2.6, .5, .3); }
  else fur(s, m.fur, 1, [bx - rx - 2, by - ry - 4, bx + rx + 4, by + ry + 4], o.shag ? 1 : .45, 3);
  if (o.shag) strands(s, m.fur, m.fur, [bx - rx, by + 2, bx + rx + 4, by + ry + 6], 4);
  /* tail */
  tube(s, [[bx - rx - .6, by - ry * .5], [bx - rx - 2.2, by - ry * .1]], 1.4, 1, o.patch ? m.patch : m.fur);
  /* near legs */
  const f1 = fore(s, m.leg, m.hoof, fx, by + ry - 1.6, 2.1 * b);
  tube(s, [[tx - 1.2, by + ry + 2.6], [tx - .8, 57]], 2 * b, 1.3 * b, m.leg); hoof(s, m.hoof, tx - .3, 57.8, 1.6 * b); const h1 = [tx - .3, 57.8, 1.6 * b];
  if (o.shag) { tube(s, [[fx, by + ry - 2], [fx + .3, by + ry + 7]], 3.2, 2.6, m.fur); tube(s, [[tx - 1, by + ry + 1], [tx - .9, by + ry + 7]], 3.4, 2.6, m.fur); strands(s, m.fur, m.fur, [bx - rx, by + ry, bx + rx + 4, by + ry + 9], 6); }
  relight(s, m.leg, bx - 8, by, 28, 24, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* neck and head */
  tube(s, [[bx + rx * .6, by - 2], [hx - 2, hy + 5], [hx - 1, hy + 1]], 4.6 * b, 3.4, o.fleece ? m.fur : m.head);
  /* the fleece runs up the neck to the face: the same locks there, not a smooth tube */
  if (o.fleece) { scallops(s, m.fur, m.fur, 1, [bx + rx * .3, hy - 2, hx + 2, by + 2], 3, 2.6, 1.1, .36); scallops(s, m.fur, m.fur, 3, [bx + rx * .3, hy - 1, hx + 2, by + 2], 3, 2.6, .5, .3); }
  if (o.ruff) { s.ell(hx - 3.6, hy + 9, 3.6, 5, m.ruff); fur(s, m.ruff, 1, [hx - 8, hy + 4, hx, hy + 15], 1, 3); }
  if (o.hump && o.shag) s.ell(hx - 4, hy + 6, 4.6, 5.4, m.fur);
  s.ell(hx, hy, 3.8, 3.6, m.head); tube(s, [[hx + .6, hy + .4], [hx + 4.6, hy + 3.6], [hx + 6.2, hy + 5.2]], 2.8, 1.9, m.head); s.ell(hx + 5.6, hy + 4.8, 1.9, 1.7, m.muz);
  if (o.patch) swap(s, m.head, m.patch, (x, y) => y < hy + 2.6 && x < hx + 5.4 && y > hy - 3 + (x - hx) * .72 + 1.4);
  const ear = o.droop ? [[hx - 1.6, hy - .4], [hx - 6.6, hy + 2.2], [hx - 2.2, hy + 1.6]] : [[hx - 1.6, hy - 1.2], [hx - 6.4, hy - .8], [hx - 2.2, hy + 1.2]];
  s.poly(ear, m.ear); s.edges(m.ear);
  if (o.beard) { s.poly([[hx + 2.6, hy + 5.4], [hx + 5, hy + 6.2], [hx + 3.4, hy + 10.6], [hx + 2.2, hy + 9.6]], m.beard); strands(s, m.beard, m.beard, [hx + 1, hy + 5, hx + 6, hy + 11], 2); }
  relight(s, m.head, hx - 1.6, hy - 2, 8, 8, { max: 4 }); contact(s, m.head, m.fur, 1);
  if (cl) { const pts = curl(hx - 1.6, hy + .2, cl[0], cl[1]); tube(s, pts, cl[2], cl[3], m.horn); bars(s, m.horn, m.hornB, 1, 1, .3, 1.4, .35); }
  if (o.hornS) { branch(s, m.horn, hx - .6, hy - 3.2, 1, [o.hornS.pts], o.hornS.r0, o.hornS.r1); if (o.ridged) bars(s, m.horn, m.hornB, 4, .8, -.6, 1.6, .45); }
  relight(s, m.horn, hx - 6, hy - 8, 12, 12, { max: 4 });
  s.outline();
  for (const [x, y, r] of [f1, h1]) cleft(s, x + .2, y, r);
  fe(s, hx + 6.6, hy + 4.4, .7, .6, NOSE); stroke(s, hx + 4.4, hy + 6.4, hx + 6.6, hy + 6, LINE, .3);
  if (o.goatEye) { fe(s, hx + 1.4, hy - .5, 1.1, .9, o.goatEye); fe(s, hx + 1.4, hy - .5, .9, .32, '#1e1418'); }
  else eye(s, hx + 1.4, hy - .6, { rx: .8, ry: 1 }); };
const capraFront = o => s => { const m = capraMats(s, o), b = o.build, gx = 32, by = 39, hy = 25, cl = o.curl;
  pillar(s, m.legB, m.hoof, 24, by + 2, 2 * b, { lean: -.4 }); pillar(s, m.legB, m.hoof, 40, by + 2, 2 * b, { lean: .4 });
  s.ell(gx, by, 11 * b, 8.4 * b, m.fur); if (o.fleece) s.ell(gx, by - .6, 13.6, 10, m.fur); if (o.hump) s.ell(gx, by - 7, 9, 4.6, m.fur);
  soft(s, m.fur, gx - 4, by - 6, 15, 14, { max: 3 });
  A.POLISH_3D.form(s, m.fur, gx - 1, by - .6, (o.fleece ? 13.6 : 11.4) * b, (o.fleece ? 10.4 : 9) * b, { spec: false, max: 3 });
  if (o.belly) swap(s, m.fur, m.belly, (x, y) => y > by + 3 && Math.abs(x - gx) < 6);
  if (o.patch) swap(s, m.fur, m.patch, (x, y) => y < by - 6.4);
  if (o.fleece) { scallops(s, m.fur, m.fur, 1, [16, by - 12, 48, by + 12], 3, 2.6, 1.1, .36); scallops(s, m.fur, m.fur, 3, [16, by - 12, 48, by + 12], 3, 2.6, .5, .3); }
  else fur(s, m.fur, 1, [16, by - 10, 48, by + 10], o.shag ? 1 : .45, 3);
  const f1 = pillar(s, m.leg, m.hoof, 27.2, by + 3, 2.2 * b, { lean: -.2 }), f2 = pillar(s, m.leg, m.hoof, 36.8, by + 3, 2.2 * b, { lean: .2 });
  if (o.shag) { for (const x of [27.2, 36.8]) tube(s, [[x, by + 2], [x, by + 11]], 3.4, 2.8, m.fur); strands(s, m.fur, m.fur, [18, by, 46, by + 13], 6); }
  relight(s, m.leg, 28, by + 2, 14, 18, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* solid form: the chest a ball (the fleece a big soft one), each foreleg a cylinder lit on the left */
  const F3 = A.POLISH_3D;
  F3.form(s, m.leg, 27, by + 10, 2.8 * b, 9, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, 37, by + 10, 2.8 * b, 9, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.fur, m.leg, 1.4, .3);
  tube(s, [[gx, by - 2], [gx, hy + 4]], 4.4 * b, 3.6, o.fleece ? m.fur : m.head);
  if (o.ruff) { s.ell(gx, hy + 10, 4.6, 5.4, m.ruff); fur(s, m.ruff, 1, [gx - 5, hy + 5, gx + 5, hy + 16], 1, 3); }
  if (o.beard) { s.poly([[gx - 2.4, hy + 6], [gx + 2.4, hy + 6], [gx + 1.4, hy + 13], [gx - 1.4, hy + 13]], m.beard); strands(s, m.beard, m.beard, [gx - 3, hy + 6, gx + 3, hy + 13.4], 2); }
  if (o.hornF && !cl && o.id !== 'ibex') for (const d of [-1, 1]) branch(s, m.horn, gx + d * 2.2, hy - 3.2, d, [o.hornF.pts], o.hornF.r0, o.hornF.r1);
  for (const d of [-1, 1]) { const tip = o.droop ? [gx + d * 8.4, hy + 2.4] : [gx + d * 8.4, hy - 1]; tube(s, [[gx + d * 3, hy - .8], tip], 1.7, .9, m.ear); }
  s.ell(gx, hy, 4.2, 4, m.head); tube(s, [[gx, hy + 1], [gx, hy + 6.4]], 3, 2.2, m.head); s.ell(gx, hy + 6.4, 2.3, 1.8, m.muz);
  if (o.patch) swap(s, m.head, m.patch, (x, y) => y < hy + 4 && Math.abs(x - gx) > 1.2);
  relight(s, m.head, gx - 2, hy - 2, 7, 9, { max: 4 }); contact(s, m.head, [m.fur, m.ruff], 1);
  if (cl) for (const d of [-1, 1]) { tube(s, curl(gx + d * 5.6, hy + .4, cl[0] * .95, cl[1], -d, -Math.PI / 2), cl[2], cl[3], m.horn); }
  if (cl) bars(s, m.horn, m.hornB, 1, 1, .3, 1.4, .35);
  if (o.id === 'ibex') for (const d of [-1, 1]) branch(s, m.horn, gx + d * 2.2, hy - 3.2, d, [o.hornF.pts], o.hornF.r0, o.hornF.r1);
  if (o.ridged && !cl) bars(s, m.horn, m.hornB, 4, 0, 1, 1.6, .45);
  relight(s, m.horn, gx - 6, hy - 10, 14, 12, { max: 4 });
  /* the head: brow lit, the wedge of the face turning away on the right, the muzzle nearest with its specular; the
     right-hand horn a step darker; the jaw's shadow on the throat and sockets under the brow */
  F3.form(s, m.head, gx - .6, hy + 1.6, 4.6, 6.4, { spec: false, max: 3, clip: (px, py) => py < hy + 5.4 }); F3.form(s, m.muz, gx - .3, hy + 6, 2.6, 2, { spec: .07 });
  F3.socket(s, m.head, gx - 3, hy - .4, 1.2, 1.2); F3.socket(s, m.head, gx + 3, hy - .4, 1.2, 1.2);
  F3.form(s, m.horn, gx + 7, hy - 4, 6, 9, { spec: false, max: 3, reach: 1.3, clip: px => px > gx + 1.5 }); F3.cast(s, [m.head, m.muz, m.beard], [m.fur, m.ruff, m.head], 1.8, .3, 1, [0, hy + 5, 64, 64]);
  F3.form(s, m.ear, gx + 6, hy - .4, 3, 2.4, { spec: false, max: 2, reach: 1.2, clip: px => px > gx + 3 });
  F3.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const [x, y, r] of [f1, f2]) cleft(s, x, y, r);
  fe(s, gx - 1, hy + 6.6, .55, .45, NOSE); fe(s, gx + 1, hy + 6.6, .55, .45, NOSE); stroke(s, gx - 1.4, hy + 8, gx + 1.4, hy + 8, LINE, .28);
  if (o.goatEye) for (const d of [-1, 1]) { fe(s, gx + d * 3, hy - .4, 1.05, .85, o.goatEye); fe(s, gx + d * 3, hy - .4, .85, .3, '#1e1418'); }
  else eyes2(s, gx - 3, gx + 3, hy - .4, { rx: .8, ry: 1 }); };
for (const [id, o] of Object.entries(CAPRA)) { o.id = id; own(id, capraFront(o), capraSide(o)); }

/* =============================== PIGS =============================== */
/* the wild boar: a wedge of a body, high bristled shoulders under a crest of long dark bristles sloping to a small
   rump, a long snout to its disc, upward tusks, small pricked ears and a straight tufted tail; the farm pig (owner,
   12 Dec 2026: the side redrawn): a deep barrel with a heavy ham behind and a shoulder in front, a short neck into a
   big jowled head, the wedge face to a flat round snout disc with its nostrils, a floppy ear over the eye, four short
   legs on trotters (the far pair in shadow), a curly tail, skin folds at the shoulder, ham and neck and a few pale
   bristles. Both views share one build: the same head height, ear, disc, crest and legs, seen from two sides. */
const PIGS = {
  boar: { fur: ['#43342b', { lo: .3 }], head: ['#43342b', { lo: .3 }], snout: '#6a5248', leg: '#33271f', tusk: ['#f0e6cc', { lo: .3 }], bristle: ['#2a1e18', { hi: .5 }], ear: '#43342b', wild: true, hy: 38.4, by: 41 },
  pig: { fur: ['#f0aca0', { lo: .3 }], head: ['#f0aca0', { lo: .3 }], snout: ['#f6c0b4', { hi: .3 }], leg: '#e09a90', tusk: '#f0e6cc', bristle: '#f8d4c8', ear: ['#e8988c', { lo: .3 }], hy: 39.4, by: 42.4 }
};
const pigMats = (s, o) => mats(s, { fur: o.fur, head: o.head, snout: o.snout, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, tusk: o.tusk, hoof: o.wild ? '#2a2220' : '#9a6a64', bristle: o.bristle, ear: o.ear, inner: '#c87a78' });
/* the boar's crest: a row of long bristles standing up along the line top(x), each its own spike */
const crest = (s, m, x0, x1, top, seed, step = 1.5) => { for (let x = x0, i = 0; x <= x1; x += step, i++) { const y = top(x), h = 2.2 + hash(i, seed) * 2;
  s.poly([[x - step * .75, y + 1.4], [x + (hash(i, seed + 3) - .5) * .8, y - h], [x + step * .75, y + 1.4]], m.bristle); } };
/* the back line of each build, rump to withers (side view) */
const backTop = (w, x) => { const pts = w ? [[8, 38], [14, 33.4], [24, 32.4], [33, 30], [39, 28.2], [44, 29.6], [47, 32]] : [[8, 39], [14, 33.6], [24, 33.2], [33, 33.4], [40, 33.6], [46, 35.4]];
  if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * (x - a) / (c - a); } return pts[pts.length - 1][1]; };
const pigSide = o => s => { const m = pigMats(s, o), w = o.wild, F3 = A.POLISH_3D, by = o.by, hy = o.hy;
  /* the far legs, in shadow, a step forward of the near ones */
  const legF = (M, x, y0, r) => { tube(s, [[x, y0], [x + .5, y0 + (57 - y0) * .55], [x + .3, 57]], r, r * .68, M); hoof(s, m.hoof, x + .5, 57.9, r * .72); return [x + .5, 57.9, r * .72]; };
  const legH = (M, x, y0, r) => { tube(s, [[x, y0], [x - 1.2, y0 + (57 - y0) * .5], [x + .2, 57]], r * 1.15, r * .68, M); hoof(s, m.hoof, x + .4, 57.9, r * .72); return [x + .4, 57.9, r * .72]; };
  const lr = w ? 2.5 : 2.8;
  legF(m.legB, 45, by + 3, lr * .9); legH(m.legB, 20.8, by + 3, lr * .9);
  /* the body: ham, barrel and shoulder, the belly line sagging between the legs */
  if (w) { s.ell(18, by + .4, 8.6, 8.6, m.fur); s.ell(28.6, by, 14.4, 8.8, m.fur); s.ell(39, by - 2.4, 9.6, 10.4, m.fur); s.ell(29, by + 2.6, 12.6, 6.4, m.fur); }
  else { s.ell(17.4, by - .4, 9.8, 9.4, m.fur); s.ell(29, by, 14.6, 9, m.fur); s.ell(40.2, by - .2, 8.4, 9, m.fur); s.ell(29, by + 3.2, 13.4, 6.6, m.fur); }
  /* the short neck and the jowl into the big head */
  s.ell(45.4, by + (w ? -1 : .8), 5.4, w ? 7.4 : 6.6, m.fur);
  soft(s, m.fur, 24, by - 10, 28, 18, { max: 3 });
  F3.form(s, m.fur, 16.8, by - 1.4, w ? 9.4 : 10.6, w ? 9.4 : 10.2, { spec: false, max: 3, reach: 1, hi: .52, rim: false });
  F3.form(s, m.fur, w ? 38.4 : 39.8, by - (w ? 3.4 : 1.2), w ? 10.4 : 9.2, w ? 11.2 : 9.8, { spec: false, max: 3, reach: 1, hi: .52, rim: false });
  /* skin folds: behind the shoulder, in front of the ham, and two creases on the neck */
  const fold = (cx, cy, rx, ry, side, y0, y1) => paint(s, m.fur, m.fur, 1, (px, py) => py > y0 && py < y1 && (px - cx) * side > 0 && Math.abs(Math.hypot((px - cx) / rx, (py - cy) / ry) - 1) < .4 / Math.min(rx, ry), [0, y0 - 1, 64, y1 + 1]);
  if (w) { fold(39, by - 2.4, 9.6, 10.4, -1, by - 3, by + 6); fold(18, by + .4, 8.6, 8.6, 1, by - 1, by + 6.4); }
  else { fold(40.2, by - .2, 8.4, 9, -1, by - 2, by + 7); fold(17.4, by - .4, 9.8, 9.4, 1, by, by + 7.4); }
  fold(45.4, by + .8, 5.4, 6.6, -1, by - 1, by + 5);
  /* bristles: the boar's coat grizzled with a crest from the poll down the withers; the farm pig's a few pale hairs */
  if (w) { fur(s, m.fur, 1, [8, by - 12, 50, by + 10], 1, 3); fur(s, m.fur, 3, [10, by - 10, 44, by + 4], .35, 8);
    crest(s, m, 22, 45, x => backTop(true, x) + .6, 4); relight(s, m.bristle, 36, 24, 16, 8, { max: 3 }); }
  else paint(s, m.fur, m.fur, 3, (px, py) => { const c = Math.round(px / 3.2); return hash(c, 5) > .6 && Math.abs(px - c * 3.2 + (py - backTop(false, px)) * .3) < .28 && py > backTop(false, px) + .4 && py < backTop(false, px) + 1.6; }, [10, by - 12, 46, by - 6]);
  /* the tail: the pig's curl, the boar's straight tufted switch */
  if (w) { tube(s, [[10, by - 4], [8.4, by + 3]], .9, .7, m.fur); s.ell(8.2, by + 4.2, 1, 1.7, m.bristle); }
  else tube(s, curl(7.4, by - 6.4, 1.9, .85, -1, 0), .8, .6, m.fur);
  /* the near legs on their trotters */
  const f1 = legF(m.leg, 41, by + 6.4, lr), h1 = legH(m.leg, 16.4, by + 5.4, lr);
  relight(s, m.leg, 22, by + 2, 28, 20, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* the head: a skull with heavy jowls, the wedge of the face out to the disc */
  const fx = w ? 59 : 57.6;
  s.ell(49, hy, 6.2, 5.8, m.head); s.ell(48.4, hy + 4.4, 4.8, 3.2, m.head);
  tube(s, [[50, hy + .2], [54.6, hy + 1.8], [fx, hy + 2.8]], w ? 4.4 : 4.8, w ? 2.6 : 3.4, m.head);
  F3.form(s, m.head, 48, hy + .4, 7.4, 6.8, { spec: false, max: 3, reach: 1 }); relight(s, m.head, 50, hy - 2, 12, 8, { max: 3 });
  paint(s, m.head, m.head, 1, (px, py) => Math.abs(py - (hy + 3.6 + (px - 47) * .12)) < .34 && px > 45.6 && px < 53, [44, hy + 2, 54, hy + 6]);
  contact(s, m.head, m.fur, 1);
  /* the snout disc, flat and round, seen edge-on from the side */
  s.ell(fx + 1, hy + 2.8, w ? 1.3 : 1.6, w ? 2.4 : 3, m.snout); relight(s, m.snout, fx + .4, hy + 1.4, 3, 4, { max: 4 }); contact(s, m.snout, m.head, 1);
  if (w) { fur(s, m.head, 1, [43, hy - 6, 55, hy + 6], 1, 2); tube(s, [[55.6, hy + 4.8], [57.2, hy + 3], [56.6, hy + .8]], .95, .45, m.tusk); relight(s, m.tusk, 55.6, hy + 1, 3, 4, { max: 4 }); }
  /* the ear: the boar's small and pricked, the pig's a soft flap falling forward over the eye */
  if (w) { s.poly([[45, hy - 3.6], [44, hy - 9.6], [48.6, hy - 4.4]], m.ear); s.poly([[45.6, hy - 4.2], [45.2, hy - 7.6], [47.2, hy - 4.6]], m.inner); relight(s, m.ear, 44, hy - 8, 4, 6, { max: 3 }); }
  else { s.poly([[45.2, hy - 4.6], [48.4, hy - 6.6], [53.4, hy - 3.4], [53, hy - .8], [49.4, hy - 2.2]], m.ear); F3.form(s, m.ear, 48.6, hy - 4.6, 4.6, 3, { spec: false, max: 3, reach: 1.2 }); F3.cast(s, m.ear, m.head, 1.4, .4); }
  F3.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const [x, y, r] of [f1, h1]) cleft(s, x + .2, y, r);
  fe(s, fx + 1.4, hy + 2.2, .42, .8, NOSE); stroke(s, w ? 52.6 : 52, hy + 4.9, fx - .8, hy + 4.6, LINE, .32);
  eye(s, w ? 51.2 : 51.4, w ? hy - 1.4 : hy + .4, { rx: .7, ry: .8, ink: w ? '#1a0c08' : undefined });
  if (w) stroke(s, 49.8, hy - 2.8, 52.6, hy - 2.4, '#1a1210', .3); else stroke(s, 50.4, hy - .6, 52.6, hy - .4, '#b8706a', .28); };
const pigFront = o => s => { const m = pigMats(s, o), w = o.wild, F3 = A.POLISH_3D, gx = 32, by = o.by, hy = o.hy;
  /* the hind legs behind, then the body: a deep barrel seen end-on with the shoulders standing out */
  pillar(s, m.legB, m.hoof, 22.6, by + 3, 2.2, { lean: -.3, taper: .65 }); pillar(s, m.legB, m.hoof, 41.4, by + 3, 2.2, { lean: .3, taper: .65 });
  s.ell(gx, by + 1, 13.4, 9.4, m.fur); s.ell(gx, by + 3.4, 11, 6.6, m.fur);
  if (w) s.ell(gx, by - 3, 12, 10.2, m.fur); else { s.ell(gx - 7, by, 6.4, 8.6, m.fur); s.ell(gx + 7, by, 6.4, 8.6, m.fur); }
  soft(s, m.fur, gx - 4, by - 7, 17, 14, { max: 3 });
  F3.form(s, m.fur, gx - 1, by, 14.4, 11, { spec: false, max: 3, hi: w ? .7 : .6 });
  if (w) { crest(s, m, gx - 6, gx + 6, x => 28.6 + Math.abs(x - gx) * .28, 4, 1.4); relight(s, m.bristle, gx - 3, 24, 10, 6, { max: 3 });
    fur(s, m.fur, 1, [16, by - 14, 48, by + 10], 1, 3); fur(s, m.fur, 3, [18, by - 12, 46, by + 4], .3, 8); }
  const f1 = pillar(s, m.leg, m.hoof, 26.6, by + 4, 2.6, { lean: -.2, taper: .7 }), f2 = pillar(s, m.leg, m.hoof, 37.4, by + 4, 2.6, { lean: .2, taper: .7 });
  relight(s, m.leg, 28, by + 2, 14, 18, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  F3.form(s, m.leg, 26.4, by + 10, 3, 8, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, 37.6, by + 10, 3, 8, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.fur, m.leg, 1.4, .3);
  /* the head: skull and jowls, the face coming at us to the round disc */
  if (w) for (const d of [-1, 1]) { s.poly([[gx + d * 3, hy - 4.4], [gx + d * 7.2, hy - 9.6], [gx + d * 7, hy - 2.6]], m.ear); s.poly([[gx + d * 3.8, hy - 4.4], [gx + d * 6.6, hy - 8], [gx + d * 6.4, hy - 3.6]], m.inner); }
  s.ell(gx, hy, 6.6, 6, m.head); s.ell(gx, hy + 3.6, 7, 4, m.head); s.ell(gx, hy + 3.4, 4.8, 3.6, m.head);
  F3.form(s, m.head, gx - .8, hy + 1, 7.6, 7.4, { spec: false, max: 3 });
  s.ell(gx, hy + 3, w ? 3 : 3.6, w ? 2.6 : 3.1, m.snout); F3.form(s, m.snout, gx - .4, hy + 2.6, w ? 3.4 : 4, w ? 3 : 3.4, { spec: .06, min: 2 });
  F3.socket(s, m.head, gx - 3.3, hy - .8, 1.2, 1.2); F3.socket(s, m.head, gx + 3.3, hy - .8, 1.2, 1.2);
  F3.cast(s, [m.head, m.snout], [m.fur, m.leg], 2, .4);
  if (w) { fur(s, m.head, 1, [gx - 7, hy - 6, gx + 7, hy + 2], 1, 2); for (const d of [-1, 1]) tube(s, [[gx + d * 3.4, hy + 6], [gx + d * 5.2, hy + 4.2], [gx + d * 5, hy + 1.6]], .95, .45, m.tusk); relight(s, m.tusk, gx - 4, hy + 2, 8, 4, { max: 4 }); }
  else for (const d of [-1, 1]) { s.poly([[gx + d * 2.6, hy - 5.6], [gx + d * 7, hy - 6.6], [gx + d * 9.4, hy - 2], [gx + d * 7.6, hy + 1.2], [gx + d * 4.8, hy - 1.8]], m.ear);
    F3.form(s, m.ear, gx + d * 6, hy - 3.4, 4.4, 4, { spec: false, max: d < 0 ? 3 : 2, reach: 1.2 }); }
  if (!w) F3.cast(s, m.ear, m.head, 1.2, .3);
  F3.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const [x, y, r] of [f1, f2]) cleft(s, x, y, r);
  fe(s, gx - 1.2, hy + 3, .5, .8, NOSE); fe(s, gx + 1.2, hy + 3, .5, .8, NOSE); stroke(s, gx - 2.6, hy + 6.4, gx + 2.6, hy + 6.4, LINE, .3);
  eyes2(s, gx - 3.3, gx + 3.3, w ? hy - 1 : hy - .2, { rx: .7, ry: .8, ink: w ? '#1a0c08' : undefined });
  if (w) for (const d of [-1, 1]) stroke(s, gx + d * 2, hy - 2.4, gx + d * 4.6, hy - 2, '#1a1210', .3); };
for (const [id, o] of Object.entries(PIGS)) own(id, pigFront(o), pigSide(o));

/* =============================== BEARS =============================== */
/* after the brown bear exemplar: the black bear smaller, without the hump, a straight face, big round ears and a tan
   muzzle; the polar bear long in the neck and body, its small head with a Roman nose, the hindquarters high, the
   paws broad, cream fur with cool blue shadows and a black nose */
const BEARS = {
  black_bear: { fur: ['#2a2628', { lo: .3, hi: .3 }], leg: '#221e20', muz: '#b08a62', ear: '#1a1618', claw: '#c8c0b0', ears: 3.8 },
  polar_bear: { fur: ['#f2ead4', { lo: .32, cool: '#4a5a80' }], leg: ['#e8dec4', { lo: .32, cool: '#4a5a80' }], muz: '#f2ead4', ear: '#d8ccb0', claw: '#3a3434', ears: 2.2, polar: true }
};
const bearMats = (s, o) => mats(s, { fur: o.fur, head: o.fur, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, muz: o.muz, ear: o.ear });
const bearSide = o => s => { const m = bearMats(s, o), p = o.polar;
  /* far legs */
  tube(s, [[22, 44], [23.6, 52], [22.4, 58]], 3.8, 3.4, m.legB); s.ell(23.4, 58.6, 4.4, 2, m.legB);
  tube(s, [[42, 43], [43.6, 51], [43, 58]], 3.8, 3.4, m.legB); s.ell(44.4, 58.6, 4.6, 2, m.legB);
  /* the body: the polar bear long with high hindquarters; the black bear rounder with a level back */
  if (p) { s.ell(16, 37, 10.6, 11, m.fur); s.ell(28, 39, 14, 10.6, m.fur); s.ell(38, 37, 8, 9, m.fur); }
  else { s.ell(17, 39, 10.4, 10.4, m.fur); s.ell(29, 39.4, 13, 10.4, m.fur); s.ell(38, 37, 8, 9, m.fur); }
  s.ell(14, 45, 6.6, 7.6, m.leg); tube(s, [[14, 47], [13, 53], [14, 57.4]], 4.4, 3.8, m.leg); s.ell(14.8, 58, 5.4, 2.3, m.leg);
  tube(s, [[38, 40], [39, 50], [39, 57.2]], 5, 4.2, m.leg); s.ell(40.6, 58, 5.8, 2.4, m.leg);
  soft(s, m.fur, 24, 28, 26, 20, { max: 3 }); relight(s, m.leg, 24, 38, 28, 22, { max: 3 }); contact(s, m.leg, m.fur, 1);
  /* the neck and head: the polar bear's long neck and small wedge head, the black bear's short neck and round head */
  if (p) { tube(s, [[38, 35], [45, 33], [50, 34]], 7, 5, m.fur); s.ell(51, 33.4, 5.4, 4.8, m.head); tube(s, [[52, 33], [57, 35], [60, 37]], 4, 2.8, m.head);
    s.ell(49, 29.6, 1.8, 1.6, m.head); s.ell(49, 30, .9, .9, m.ear, { flat: 1 }); }
  else { s.ell(45.4, 28.6, o.ears, o.ears * .95, m.head); s.ell(45.6, 29, o.ears * .5, o.ears * .5, m.ear, { flat: 1 });
    s.ell(47, 34, 7.2, 6.8, m.head); tube(s, [[50, 35], [55, 37], [58, 38.4]], 3.8, 3, m.head); s.ell(56.6, 38.4, 3.6, 2.8, m.muz); }
  relight(s, m.head, 47, 30, 12, 10); contact(s, m.head, m.fur, 1);
  fur(s, m.fur, 1, [5, 26, 50, 52], p ? .5 : .9, 3); if (!p) fur(s, m.fur, 4, [8, 26, 40, 32], .7, 7); fur(s, m.leg, 1, [8, 40, 48, 56], .6, 5);
  s.outline();
  for (const cx of [43, 45.2]) stroke(s, cx, 59, cx + 1.6, 60.4, o.claw, .45);
  for (const cx of [17.4, 19.4]) stroke(s, cx, 59, cx + 1.2, 60.4, o.claw, .42);
  if (p) { fe(s, 60.6, 36.4, 1.3, 1.1, NOSE); stroke(s, 59.6, 39, 55, 39.4, LINE, .35); eye(s, 53, 32, { rx: .8, ry: .9 }); }
  else { fe(s, 59.8, 37.4, 1.6, 1.4, NOSE); fe(s, 59.3, 36.8, .55, .38, NOSE_L); stroke(s, 59, 40.4, 54, 40.8, LINE, .4); eye(s, 50.6, 32.4, { rx: .85, ry: 1.1 }); } };
/* front (owner, 12 Dec 2026: matched to the side): the head at the side's height and size, the back and the polar
   bear's high hindquarters showing above it no higher than the side's back line, the ears where the side has them */
const bearFront = o => s => { const m = bearMats(s, o), p = o.polar, hy = p ? 33.4 : 33.8;
  tube(s, [[15, 44], [14, 58]], 4.2, 3.8, m.legB); tube(s, [[49, 44], [50, 58]], 4.2, 3.8, m.legB); s.ell(14, 58.6, 5, 2, m.legB); s.ell(50, 58.6, 5, 2, m.legB);
  s.ell(32, 41.4, 19, 11.6, m.fur); s.ell(32, p ? 34.4 : 36.4, p ? 12 : 13, p ? 8.4 : 8.4, m.fur); s.ell(21, 37.4, 8, 8.4, m.fur); s.ell(43, 37.4, 8, 8.4, m.fur); soft(s, m.fur, 27, 30, 24, 20, { max: 3 });
  tube(s, [[22, 40], [21, 50], [21.5, 57]], 5.4, 4.6, m.leg); tube(s, [[42, 40], [43, 50], [42.5, 57]], 5.4, 4.6, m.leg); relight(s, m.leg, 28, 40, 22, 20, { max: 3 }); contact(s, m.leg, m.fur, 1);
  s.ell(21, 57.8, 6, 2.6, m.leg); s.ell(43, 57.8, 6, 2.6, m.leg);
  const ex = p ? 5 : 7, er = o.ears, ey = p ? hy - 3.8 : hy - 5.2;
  for (const d of [-1, 1]) { s.ell(32 + d * ex, ey, er, er * .95, m.head); s.ell(32 + d * ex, ey + .4, er * .5, er * .5, m.ear, { flat: 1 }); }
  if (p) { s.ell(32, hy, 6.6, 5.2, m.head); s.ell(32, hy + 3.4, 3.8, 3, m.head); } else { s.ell(32, hy, 8.4, 7, m.head); s.ell(32, hy + 4.4, 4.6, 3.2, m.muz); }
  soft(s, m.head, 29, hy - 3, 10, 9); contact(s, m.head, m.fur, 1);
  /* solid form (after the brown bear): shoulders as balls, near forelegs cylinders, far legs in shadow, the head's
     brow lit, the muzzle the nearest point, sockets under the brow and the chin's shadow on the chest */
  { const F3 = A.POLISH_3D; F3.form(s, m.fur, 32, 42.4, 20, 12.2, { spec: false, max: 3, hi: .5, mid: .06, clip: (px, py) => py > 38 });
    F3.form(s, m.fur, 21, 37.4, 9, 9.4, { spec: false, max: 3, reach: 1, hi: .56 }); F3.form(s, m.fur, 43, 37.4, 9, 9.4, { spec: false, max: 3, reach: 1, hi: .56 });
    F3.form(s, m.leg, 21.4, 49, 6, 11, { spec: false, max: 3, clip: px => px < 32, hi: .5 }); F3.form(s, m.leg, 42.6, 49, 6, 11, { spec: false, max: 3, clip: px => px > 32, mid: .26 });
    darkFar(s, m); F3.cast(s, m.fur, m.leg, 1.6, .3);
    if (p) { F3.form(s, m.head, 31.4, hy + 1, 7.2, 7, { spec: false }); F3.form(s, m.head, 31.6, hy + 3.4, 4.2, 3.4, { spec: .05, reach: 1, min: 2 }); }
    else { F3.form(s, m.head, 31.4, hy, 9.2, 7.6, { spec: false }); F3.form(s, m.muz, 31.6, hy + 4, 5, 3.6, { spec: .05 }); }
    F3.socket(s, m.head, p ? 29.2 : 28.4, hy - 1.4, 1.5, 1.4); F3.socket(s, m.head, p ? 34.8 : 35.6, hy - 1.4, 1.5, 1.4);
    F3.cast(s, [m.head, m.muz], m.fur, 2.4, .5); }
  fur(s, m.fur, 1, [10, 28, 56, 54], p ? .5 : .9, 3); if (!p) fur(s, m.fur, 4, [17, 27, 47, 32], .7, 7); fur(s, m.leg, 1, [14, 40, 50, 56], .6, 5);
  A.POLISH_3D.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const cx of [17.5, 20, 22.5, 25]) stroke(s, cx, 58.5, cx - .3, 60.3, o.claw, .45);
  for (const cx of [39, 41.5, 44, 46.5]) stroke(s, cx, 58.5, cx + .3, 60.3, o.claw, .45);
  if (p) { fe(s, 32, hy + 3, 1.6, 1.1, NOSE); stroke(s, 32, hy + 4.2, 32, hy + 5.6, LINE, .35); eyes2(s, 29.2, 34.8, hy - 1.4, { rx: .75, ry: .9 }); }
  else { fe(s, 32, hy + 3.4, 2.2, 1.4, NOSE); fe(s, 31.2, hy + 3, .7, .4, NOSE_L); stroke(s, 32, hy + 4.8, 32, hy + 6.2, LINE, .4); stroke(s, 32, hy + 6.2, 30.2, hy + 6.9, LINE, .4); stroke(s, 32, hy + 6.2, 33.8, hy + 6.9, LINE, .4);
    eyes2(s, 28.4, 35.6, hy - 1.4, { rx: .85, ry: 1.1 }); } };
own('black_bear', bearFront(BEARS.black_bear), bearSide(BEARS.black_bear));
own('polar_bear', bearFront(BEARS.polar_bear), bearSide(BEARS.polar_bear), { big: true });

/* =============================== DOGS =============================== */
/* wolf-built hunters on slender legs: a deep chest, a tucked waist, the head with pointed ears and a long muzzle,
   a brush tail; the ice wolf pale and frosted with ice-blue eyes and frost at the ruff and paws, the lava hound
   sooty with molten cracks in its hide and ember eyes */
const DOGS = {
  icewolf: { fur: ['#d8ecf6', { lo: .34, cool: '#3a5a8a' }], dark: '#8aaabd', belly: '#ffffff', leg: '#c8dcea', eye: '#4ad0ff', frost: '#e8faff', crack: null, brush: true },
  hound: { fur: ['#3a2c2a', { lo: .3 }], dark: '#241a1a', belly: '#4a3a36', leg: '#2e2222', eye: '#ffb04a', crack: '#ff8a3a', core: '#ffe08a' }
};
const dogMats = (s, o) => mats(s, { fur: o.fur, head: o.fur, dark: o.dark, belly: o.belly, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, inner: o.crack ? '#5a2a20' : '#d8a8a8' });
const cracks = (s, o, segs) => { if (!o.crack) return; for (const [x0, y0, x1, y1] of segs) { stroke(s, x0, y0, x1, y1, o.crack, .5); stroke(s, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, o.core, .25); } };
const dogSide = o => s => { const m = dogMats(s, o), bx = 27, by = 38, hx = 48, hy = 28;
  tube(s, [[bx + 11, by + 2], [bx + 12.6, by + 11], [bx + 12.4, 57.6]], 2, 1.3, m.legB); s.ell(bx + 13.4, 58.2, 2, 1.2, m.legB);
  tube(s, [[bx - 8, by], [bx - 5.4, by + 8], [bx - 9.4, by + 13], [bx - 8.4, 57.6]], 2.6, 1.3, m.legB); s.ell(bx - 7.6, 58.2, 2, 1.2, m.legB);
  /* the ice wolf's brush tail hangs; the hound's whip tail is raised, smouldering at the tip */
  if (o.brush) { tube(s, [[bx - 12, by - 3], [bx - 17, by + 3], [bx - 18, by + 10]], 2.4, 1.6, m.fur); s.ell(bx - 18, by + 10, 2.2, 3, m.dark); }
  else tube(s, [[bx - 12, by - 3], [bx - 17, by - 6], [bx - 19.4, by - 11]], 1.4, .6, m.fur);
  s.ell(bx + 6, by - .6, 9, 7.6, m.fur); s.ell(bx - 4, by, 9, 6, m.fur); s.ell(bx - 9, by - 1, 5.6, 6.4, m.fur);
  tube(s, [[bx - 8.6, by - 1], [bx - 6.4, by + 6], [bx - 9.6, by + 10]], 4, 2.4, m.fur); tube(s, [[bx + 9, by], [bx + 9.6, by + 8]], 3, 2.2, m.fur);
  if (!o.brush) for (let i = 0; i < 7; i++) { const x = bx - 9 + i * 3, y = by - 6.4 + Math.abs(i - 4) * .4; s.poly([[x - 1.4, y + 1.4], [x - .4, y - 2.6 - hash(i, 2)], [x + 1.4, y + 1.2]], m.dark); }
  soft(s, m.fur, bx - 2, by - 8, 20, 14, { max: 3 });
  swap(s, m.fur, m.belly, (x, y) => y > by + 3.4 && x > bx - 6 && x < bx + 12); swap(s, m.fur, m.dark, (x, y) => y < by - 5.4 && x > bx - 6 && x < bx + 6);
  fur(s, m.fur, 1, [bx - 20, by - 10, bx + 16, by + 12], .7, 3);
  const f1x = bx + 9.6;
  tube(s, [[f1x, by + 6], [f1x + .6, by + 13], [f1x + .4, 57.4]], 2.1, 1.4, m.leg); s.ell(f1x + 1.6, 58.2, 2.4, 1.3, m.leg);
  tube(s, [[bx - 9.6, by + 9], [bx - 8.6, 57.4]], 1.9, 1.3, m.leg); s.ell(bx - 7.6, 58.2, 2.4, 1.3, m.leg);
  relight(s, m.leg, bx - 6, by, 26, 22, { max: 3 }); contact(s, m.leg, [m.fur, m.belly], 1);
  grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1)));
  /* the ruff, the head and its long muzzle */
  tube(s, [[bx + 9, by - 2], [hx - 2, hy + 3]], 5.6, 4.4, m.fur); s.ell(hx - 3, hy + 7, 4, 5.4, m.fur); fur(s, m.fur, 1, [hx - 8, hy + 2, hx + 1, hy + 13], 1.2, 5);
  const et = o.brush ? 9.6 : 11.4; s.poly([[hx - 3, hy - 2.6], [hx - 3.4, hy - et], [hx + .6, hy - 3.6]], m.head); s.poly([[hx - 2.4, hy - 3.4], [hx - 2.6, hy - et + 2.2], [hx - .4, hy - 4]], m.inner);
  s.ell(hx, hy, 4.6, 4.2, m.head); if (o.brush) tube(s, [[hx + 1, hy + .6], [hx + 6, hy + 2.2], [hx + 9.4, hy + 3]], 3, 1.8, m.head); else { tube(s, [[hx + 1, hy + .6], [hx + 5, hy + 2], [hx + 8.4, hy + 3]], 3.4, 2.6, m.head); s.ell(hx + 4.4, hy + 4.4, 3.6, 2, m.head); }
  s.ell(hx + 4, hy + 4, 3.4, 1.6, m.belly);
  relight(s, m.head, hx - 1, hy - 2, 10, 8, { max: 4 }); relight(s, m.fur, bx - 2, by - 8, 24, 18, { max: 3 }); contact(s, m.head, m.fur, 1);
  s.outline();
  for (const x of [f1x + 2.6, bx - 6.6]) { stroke(s, x, 58.8, x + .8, 59.6, LINE, .3); stroke(s, x - 1.2, 58.8, x - .6, 59.6, LINE, .3); }
  const nx = o.brush ? 9.6 : 9.4; fe(s, hx + nx, hy + 2.6, .9, .8, NOSE); stroke(s, hx + 4, hy + 4.4, hx + nx - .6, hy + 4.6, LINE, .35); if (!o.brush) { fe(s, hx + 6, hy + 5, .4, .7, '#f0e6d0'); }
  fe(s, hx + 1.8, hy - .8, 1, .7, o.eye); fe(s, hx + 2, hy - .8, .4, .5, '#101018'); stroke(s, hx + .4, hy - 2, hx + 3.4, hy - 1.4, LINE, .35);
  if (o.frost) { for (const [x, y] of [[hx - 4, hy + 12], [hx - 6, hy + 11], [bx - 18, by + 13.4], [f1x + 1, 56], [bx - 8.4, 56]]) stroke(s, x, y, x, y + 1.8, o.frost, .3); fe(s, hx + 11.6, hy + 2, .6, .6, o.frost); fe(s, hx + 13, hy + 1, .45, .45, o.frost); }
  cracks(s, o, [[bx - 10, by - 3, bx - 4, by + 1], [bx - 4, by + 1, bx + 1, by - 2], [bx + 4, by + 2, bx + 9, by - 1], [bx + 9, by - 1, bx + 11, by + 3], [bx - 9.6, by + 12, bx - 9, by + 16], [hx - 3, hy + 4, hx - 1, hy + 8], [bx - 17, by + 4, bx - 18, by + 8]]);
  if (o.crack) { fe(s, bx - 19.6, by - 11.6, 1, 1, o.crack); fe(s, bx - 19.6, by - 11.8, .5, .5, o.core); stroke(s, bx - 17, by - 6, bx - 19, by - 10, o.crack, .3); } };
/* front (owner, 12 Dec 2026: the same standing pose as the side, not sitting): the head at the side's height with its
   ears, the deep chest under the ruff, the forelegs straight, the hind legs behind and a little wider, the belly
   receding between them; the ice wolf's hanging brush seen through the gap under the belly (the hound's raised whip
   tail stands straight up behind its head, so from the front the head hides it) */
const dogFront = o => s => { const m = dogMats(s, o), gx = 32, hy = 28, F3 = A.POLISH_3D;
  /* the hind legs and haunches behind, in shadow */
  for (const d of [-1, 1]) { tube(s, [[gx + d * 6.6, 42], [gx + d * 7.4, 50], [gx + d * 7, 57.6]], 2.4, 1.3, m.legB); s.ell(gx + d * 7.2, 58.2, 2.2, 1.2, m.legB); }
  s.ell(gx, 42.6, 8.2, 4.4, m.legB);
  if (o.brush) { tube(s, [[gx, 43], [gx + .4, 47], [gx + .2, 50]], 2.2, 1.6, m.fur); s.ell(gx + .2, 50.6, 1.9, 2.4, m.dark); }
  /* the chest, deep and narrow, the shoulders either side */
  /* the ice wolf thick-coated and heavy in the ruff, the hound lean */
  const cw = o.brush ? 9.2 : 7.6, sx = o.brush ? 6 : 4.8;
  s.ell(gx, 38.6, cw, 7.4, m.fur); s.ell(gx - sx, 37.4, 3.6, 5.4, m.fur); s.ell(gx + sx, 37.4, 3.6, 5.4, m.fur);
  soft(s, m.fur, gx - 3, 33, 12, 11, { max: 3 });
  const f1 = 28.2, f2 = 35.8;
  for (const x of [f1, f2]) { tube(s, [[x, 42], [x + (x < gx ? -.2 : .2), 57.4]], 2.1, 1.4, m.leg); s.ell(x, 58.2, 2.3, 1.3, m.leg); }
  relight(s, m.leg, 28, 42, 14, 18, { max: 3 }); contact(s, m.leg, [m.fur, m.belly], 1);
  grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1)));
  /* the ruff under the head, the ears and the head with its muzzle coming at us */
  s.ell(gx, hy + 6.6, o.brush ? 7.6 : 5.6, o.brush ? 5.8 : 5, m.fur);
  const et = o.brush ? 9.6 : 11.4;
  for (const d of [-1, 1]) { s.poly([[gx + d * 1.6, hy - 2.8], [gx + d * 4.6, hy - et], [gx + d * 5.8, hy - 2.2]], m.head); s.poly([[gx + d * 2.8, hy - 3.2], [gx + d * 4.6, hy - et + 2.4], [gx + d * 5, hy - 3]], m.inner); }
  s.ell(gx, hy, 5.4, 4.6, m.head); s.ell(gx - 4.4, hy + 2.4, 2.2, 2.6, m.head); s.ell(gx + 4.4, hy + 2.4, 2.2, 2.6, m.head); tube(s, [[gx, hy + 1], [gx, hy + 5]], 2.6, 2.1, m.head); s.ell(gx, hy + 4.4, 2.4, 1.6, m.belly);
  relight(s, m.head, gx - 2, hy - 3, 9, 9, { max: 4 }); contact(s, m.head, m.fur, 1);
  /* solid form: the chest a ball, the ruff a second one under the head, forelegs cylinders, the brow lit and the muzzle
     the nearest point; the jaw's shadow on the ruff and the chest's on the legs */
  F3.form(s, [m.fur, m.belly], gx - 1, 38, 9, 8.6, { spec: false, max: 3 }); F3.form(s, m.fur, gx - .6, hy + 6.6, 6.4, 5.4, { spec: false, max: 3, reach: 1 });
  F3.form(s, m.leg, f1 - .4, 50, 2.3, 8, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, f2 + .4, 50, 2.3, 8, { spec: false, max: 2, clip: px => px > gx });
  F3.form(s, m.head, gx - .8, hy + .8, 5.8, 5.8, { spec: false, max: 3 }); F3.form(s, m.belly, gx - .2, hy + 4.4, 2.6, 1.8, { spec: false, reach: 1, max: 3, clip: (px, py) => py < hy + 6.4 });
  F3.form(s, m.head, gx + 4.6, hy - 5.6, 2.6, 4.6, { spec: false, max: 2, reach: 1.1, clip: px => px > gx + 1.6 });
  F3.cast(s, [m.head, m.belly], m.fur, 1.8, .3, 1, [0, hy + 4, 64, hy + 12]); F3.cast(s, [m.fur, m.belly], [m.leg, m.legB], 1.4, .3); F3.bounce(s, [m.fur, m.head, m.leg]);
  fur(s, m.fur, 1, [20, 30, 44, 46], 1.2, 3);
  s.outline();
  for (const x of [f1, f2]) { stroke(s, x - .7, 58.8, x - .7, 59.6, LINE, .3); stroke(s, x + .7, 58.8, x + .7, 59.6, LINE, .3); }
  fe(s, gx, hy + 5.4, 1.3, .85, NOSE); fe(s, gx - .5, hy + 5.1, .4, .25, NOSE_L); stroke(s, gx, hy + 6.3, gx, hy + 7.2, LINE, .3);
  if (!o.brush) for (const d of [-1, 1]) fe(s, gx + d * 1.6, hy + 7.4, .35, .6, '#f0e6d0');
  for (const d of [-1, 1]) { fe(s, gx + d * 2.6, hy - .8, 1, .7, o.eye); fe(s, gx + d * 2.6, hy - .8, .4, .5, '#101018'); stroke(s, gx + d * 1.2, hy - 2.2, gx + d * 3.8, hy - 1.8, LINE, .35); }
  if (o.frost) { for (const [x, y] of [[gx - 4, hy + 11], [gx + 3, hy + 11.6], [f1, 56], [f2, 56], [gx + .2, 52.4]]) stroke(s, x, y, x, y + 1.8, o.frost, .3); fe(s, gx - 2, hy + 9.6, .6, .6, o.frost); fe(s, gx - 3.4, hy + 10.4, .45, .45, o.frost); }
  cracks(s, o, [[25, 35, 28, 39], [28, 39, 27.4, 43], [38.4, 34.6, 40, 38.4], [40, 38.4, 39.4, 42], [gx - 3.6, hy - 3, gx - 2, hy], [f1, 48, f1 + .4, 52], [f2, 49, f2 + .4, 53]]);
  };
for (const [id, o] of Object.entries(DOGS)) own(id, dogFront(o), dogSide(o));

/* =============================== SEALS =============================== */
/* hauled out on the shore: the grey seal long and mottled with its long Roman-nosed head raised, big dark eyes and
   whiskers; the walrus massive and wrinkled, propped on its foreflippers, a bristled moustache and long tusks; the
   elephant seal huge, its chest raised and scarred, the trunk of a nose hanging over an open roaring mouth */
const SEALS = {
  seal: { hide: '#8a8e96', dark: '#5a5e68', belly: '#c8c8cc', flip: '#5a5a62', spots: '#4a4c56' },
  walrus: { hide: ['#b88a6e', { lo: .32 }], dark: '#8a6250', belly: '#c89a7e', flip: '#8a6250', tusk: ['#f2ead4', { lo: .3 }], bristle: '#e8d8b8', wrinkles: true },
  elephant_seal: { hide: ['#8a7462', { lo: .34 }], dark: '#64523f', belly: '#a08470', flip: '#4a3a2e', scar: '#d0a898', trunk: true, mouth: '#6a2a2a' }
};
const sealMats = (s, o) => mats(s, { hide: o.hide, dark: o.dark, belly: o.belly, flip: o.flip, tusk: o.tusk || '#ffffff', bristle: o.bristle || o.belly, scar: o.scar || o.belly, spot: o.spots || o.dark,
  nose: [o.dark, { hi: .34, gl: .6 }], gape: ['#6a2228', { hi: .3 }] });
/* old fight scars on the elephant seal's chest: short pale nicks, a few crossed */
const scars = (s, o, x0, y0, x1, y1, seed) => { for (let i = 0; i < 6; i++) { const x = x0 + hash(i, seed) * (x1 - x0), y = y0 + hash(i, seed + 4) * (y1 - y0), a = hash(i, seed + 8) - .5; stroke(s, x - 1.4, y - a * 2, x + 1.4, y + a * 2, o.scar, .3); } };
const sealSide = o => s => { const m = sealMats(s, o), id = o.id;
  if (id === 'seal') {
    /* hind flippers fanned at the tail, the long body, the chest and head raised */
    s.poly([[10, 50], [2, 46], [1, 50], [3, 54], [10, 54]], m.flip); s.poly([[10, 52], [3, 55], [5, 58.6], [11, 57]], m.flip); s.edges(m.flip);
    s.ell(26, 51, 17, 7.4, m.hide); s.ell(40, 47, 9, 9, m.hide); tube(s, [[42, 44], [48, 38]], 6, 4.8, m.hide); s.ell(50, 36.6, 5.4, 4.8, m.hide); tube(s, [[51, 37], [57, 38.4], [59.4, 39.4]], 3.4, 2.4, m.hide);
    soft(s, m.hide, 30, 40, 26, 18, { max: 3 }); swap(s, m.hide, m.belly, (x, y) => y > 53.4 - (x - 26) * .14 && x > 12);
    paint(s, m.hide, m.spot, 1, (px, py) => hash(Math.round(px / 2.2), Math.round(py / 2)) > .8, [10, 36, 58, 58]);
    tube(s, [[40, 52], [45, 56], [49, 57.6]], 2.4, 1.4, m.flip); relight(s, m.flip, 40, 50, 12, 10, { max: 3 });
    s.outline();
    for (const x of [46, 47.6, 49]) stroke(s, x, 58.4, x + .8, 59, LINE, .25);
    fe(s, 59.6, 38.4, .6, .8, NOSE); eye(s, 52.6, 35.4, { rx: 1.3, ry: 1.4 }); stroke(s, 56, 41, 59, 40.4, LINE, .3);
    for (const [a, b] of [[39.6, -1], [40.6, 0], [41.4, 1]]) stroke(s, 57, a, 61.6, a + b * 1.2, '#e8e8f0', .2);
    return; }
  if (id === 'walrus') {
    s.poly([[9, 48], [2, 46], [1, 51], [4, 55], [10, 54]], m.flip); s.edges(m.flip);
    s.ell(24, 47, 17, 10.6, m.hide); s.ell(38, 41, 11, 13, m.hide); s.ell(49, 33, 7, 7, m.hide); s.ell(53, 37, 5.6, 4.6, m.hide);
    soft(s, m.hide, 28, 32, 28, 22, { max: 3 }); swap(s, m.hide, m.belly, (x, y) => y > 54 - (x - 24) * .1);
    if (o.wrinkles) for (let i = 0; i < 9; i++) { const x = 20 + i * 3.4; paint(s, m.hide, m.dark, 1, (px, py) => Math.abs(px - x - Math.sin(py * .5 + i) * .8) < .32 && py > 34 + i * .6 && py < 52, [x - 2, 30, x + 2, 56]); }
    tube(s, [[38, 47], [42, 54], [46, 57.4]], 3.6, 2.4, m.flip); s.ell(47, 57.8, 3.6, 1.6, m.flip); relight(s, m.flip, 38, 48, 12, 12, { max: 3 });
    s.ell(54.6, 38.4, 4, 3.2, m.bristle); paint(s, m.bristle, m.bristle, 1, (px, py) => Math.round(px * 2 + py) % 3 === 0, [50, 35, 59, 42]);
    tube(s, [[53, 40.6], [53.8, 47], [53.6, 53]], 1.1, .6, m.tusk); relight(s, m.tusk, 52, 42, 3, 10, { max: 4 });
    s.outline();
    for (const x of [46, 48, 50]) stroke(s, x, 58.4, x + .8, 59, LINE, .25);
    fe(s, 57.8, 36, .5, .5, NOSE); eye(s, 50, 31.6, { rx: .6, ry: .7 }); stroke(s, 48.6, 30.2, 51, 30.4, '#5a3a2a', .3);
    return; }
  /* elephant seal: the chest reared up, the trunk hanging, the mouth open */
  s.poly([[9, 50], [1, 47], [1, 53], [4, 57], [10, 55]], m.flip); s.edges(m.flip);
  s.ell(23, 49, 18, 9.6, m.hide); s.ell(38, 42, 11, 13.4, m.hide); s.ell(47, 31, 7, 7.4, m.hide);
  soft(s, m.hide, 26, 30, 28, 24, { max: 3 }); swap(s, m.hide, m.belly, (x, y) => y > 54.6 - (x - 24) * .12);
  fur(s, m.hide, 1, [6, 34, 50, 56], .4, 3);
  tube(s, [[38, 49], [42, 55], [46, 57.4]], 3.6, 2.4, m.flip); s.ell(47, 57.8, 3.6, 1.6, m.flip); relight(s, m.flip, 38, 48, 12, 12, { max: 3 });
  /* the head (owner, 6 Dec 2026, second pass: "simplify to a clear proboscis, one eye, a readable mouth"): the snout,
     the open mouth under it with the lower jaw, and the proboscis, one clean pendulous nose from the brow hanging past
     the mouth, lit on its top */
  s.ell(51.6, 33.4, 4.8, 3.8, m.hide); s.ell(51.4, 39.6, 3.8, 1.9, m.hide); soft(s, m.hide, 26, 30, 28, 24, { max: 3 });
  s.poly([[48.6, 35.6], [56.2, 35.2], [55.4, 38.6], [49.8, 38.8]], m.gape); relight(s, m.gape, 50, 35, 6, 4, { max: 2 });
  tube(s, [[49.6, 28.6], [54.6, 28.6], [58.2, 31], [59.2, 34.6], [58.4, 37.8]], 2.9, 2.1, m.nose); soft(s, m.nose, 53, 28, 7, 6);
  contact(s, m.nose, m.hide, 1);
  s.outline();
  for (const x of [46, 48, 50]) stroke(s, x, 58.4, x + .8, 59, LINE, .25);
  scars(s, o, 36, 36, 46, 50, 3);
  fe(s, 54.4, 37.8, .45, .9, '#f0e6d0'); fe(s, 51.6, 38.2, 1.4, .55, '#b8505a'); fe(s, 58.8, 37.6, .65, .55, NOSE);
  eye(s, 47.4, 29.8, { rx: 1.15, ry: 1.3 }); };
/* front (owner, 12 Dec 2026: the same pose as the side, hauled out and lying, not sitting up): the long body runs
   away from us behind the raised chest, so from the front it is its own round end, low and no wider than the chest's
   shoulders; the head held at the side's height, the foreflippers propping the chest and splayed on the ground */
const sealFront = o => s => { const m = sealMats(s, o), id = o.id, gx = 32, F3 = A.POLISH_3D;
  if (id === 'seal') {
    s.ell(gx, 52.6, 11, 6.2, m.hide); s.ell(gx, 47.4, 8.6, 8.6, m.hide); tube(s, [[gx, 46], [gx, 40]], 5.6, 4.8, m.hide); s.ell(gx, 36.6, 5.4, 4.8, m.hide); s.ell(gx, 39.4, 3.4, 2.6, m.hide);
    soft(s, m.hide, gx - 4, 36, 14, 16, { max: 3 });
    /* solid form: the chest a ball raised on the flippers, the body's round end behind and below, the head, the muzzle nearest */
    F3.form(s, m.hide, gx - 1, 48, 9.6, 9.4, { spec: false, max: 3, clip: (px, py) => py > 41 }); F3.form(s, m.hide, gx - .8, 37, 5.8, 5.2, { spec: false, max: 3, clip: (px, py) => py <= 41 });
    F3.form(s, m.hide, gx - .3, 39.4, 3.6, 2.6, { spec: .06, reach: 1, min: 2 }); F3.socket(s, m.hide, gx - 3, 35.6, 1.6, 1.5); F3.socket(s, m.hide, gx + 3, 35.6, 1.6, 1.5);
    swap(s, m.hide, m.belly, (x, y) => y > 49 && Math.abs(x - gx) < 6 - (y - 49) * .3);
    paint(s, m.hide, m.spot, 1, (px, py) => hash(Math.round(px / 2.2), Math.round(py / 2)) > .8, [18, 32, 46, 58]);
    for (const d of [-1, 1]) { tube(s, [[gx + d * 6.4, 49], [gx + d * 9.6, 54.6], [gx + d * 11.6, 57.6]], 2.4, 1.4, m.flip); }
    relight(s, m.flip, gx - 6, 50, 16, 10, { max: 3 }); F3.bounce(s, [m.hide, m.belly, m.flip]);
    s.outline();
    for (const d of [-1, 1]) for (const x of [10.6, 11.8, 12.8]) stroke(s, gx + d * x, 58.3, gx + d * (x + .6), 59, LINE, .25);
    fe(s, gx - .9, 39.2, .5, .65, NOSE); fe(s, gx + .9, 39.2, .5, .65, NOSE); stroke(s, gx - 1.4, 41.2, gx + 1.4, 41.2, LINE, .28);
    eyes2(s, gx - 3, gx + 3, 35.4, { rx: 1.3, ry: 1.4 });
    for (const d of [-1, 1]) for (const a of [-.8, .4]) stroke(s, gx + d * 2.6, 40 + a, gx + d * 7, 39.4 + a * 2, '#e8e8f0', .2);
    return; }
  if (id === 'walrus') {
    s.ell(gx, 49, 14, 9.6, m.hide); s.ell(gx, 41, 11.6, 13, m.hide); s.ell(gx, 33, 7.2, 7, m.hide); s.ell(gx, 37.4, 7, 4.6, m.hide);
    soft(s, m.hide, gx - 4, 32, 18, 20, { max: 3 });
    F3.form(s, m.hide, gx - 1, 43, 13.6, 13.6, { spec: false, max: 3, clip: (px, py) => py > 36 }); F3.form(s, m.hide, gx - .8, 33.4, 7.6, 7.4, { spec: false, max: 3, clip: (px, py) => py <= 36 });
    F3.socket(s, m.hide, gx - 4.2, 31.6, 1.4, 1.3); F3.socket(s, m.hide, gx + 4.2, 31.6, 1.4, 1.3);
    swap(s, m.hide, m.belly, (x, y) => y > 52);
    if (o.wrinkles) for (let i = 0; i < 7; i++) { const y = 40 + i * 2.2; paint(s, m.hide, m.dark, 1, (px, py) => Math.abs(py - y - Math.sin(px * .5 + i) * .7) < .3 && Math.abs(px - gx) > 5, [14, y - 2, 50, y + 2]); }
    for (const d of [-1, 1]) { tube(s, [[gx + d * 9, 46], [gx + d * 11.4, 53.6], [gx + d * 13.4, 57.4]], 3.4, 2.4, m.flip); s.ell(gx + d * 14, 57.8, 3.4, 1.6, m.flip); }
    relight(s, m.flip, gx - 8, 48, 18, 12, { max: 3 });
    s.ell(gx - 2.8, 38.6, 3.4, 2.8, m.bristle); s.ell(gx + 2.8, 38.6, 3.4, 2.8, m.bristle); paint(s, m.bristle, m.bristle, 1, (px, py) => Math.round(px * 2 + py) % 3 === 0, [gx - 7, 35, gx + 7, 42]);
    for (const d of [-1, 1]) tube(s, [[gx + d * 2, 40.6], [gx + d * 2.5, 47], [gx + d * 2.3, 53]], 1.1, .6, m.tusk);
    relight(s, m.tusk, gx - 3, 42, 6, 10, { max: 4 });
    F3.form(s, m.bristle, gx - .6, 38, 6.6, 3.4, { spec: .05, min: 2 }); F3.cast(s, m.bristle, m.hide, 1.8, .3); F3.form(s, m.tusk, gx + 2.4, 47, 1.6, 7, { spec: false, max: 3, reach: 1.2, clip: px => px > gx }); F3.bounce(s, [m.hide, m.belly, m.flip]);
    s.outline();
    for (const d of [-1, 1]) for (const x of [13, 14.6, 16]) stroke(s, gx + d * x, 58.4, gx + d * (x + .6), 59, LINE, .25);
    fe(s, gx - 1.3, 36, .5, .5, NOSE); fe(s, gx + 1.3, 36, .5, .5, NOSE); eyes2(s, gx - 4.2, gx + 4.2, 31.6, { rx: .6, ry: .7 });
    for (const d of [-1, 1]) stroke(s, gx + d * 3, 30.2, gx + d * 5.4, 30.4, '#5a3a2a', .3);
    return; }
  /* the elephant seal: the scarred chest reared up on the flippers, the head at the side's height, the trunk hanging
     down over the open mouth */
  s.ell(gx, 49.6, 15, 9.4, m.hide); s.ell(gx, 42, 12, 13.4, m.hide); s.ell(gx, 31, 7.2, 7.4, m.hide);
  soft(s, m.hide, gx - 4, 30, 18, 22, { max: 3 });
  F3.form(s, m.hide, gx - 1, 44, 14, 14, { spec: false, max: 3, clip: (px, py) => py > 36 }); F3.form(s, m.hide, gx - .8, 31.6, 7.8, 7.8, { spec: false, max: 3, clip: (px, py) => py <= 36 });
  swap(s, m.hide, m.belly, (x, y) => y > 53);
  fur(s, m.hide, 1, [12, 28, 52, 58], .4, 3);
  for (const d of [-1, 1]) { tube(s, [[gx + d * 9, 47], [gx + d * 12, 54], [gx + d * 14, 57.4]], 3.4, 2.4, m.flip); s.ell(gx + d * 14.6, 57.8, 3.4, 1.6, m.flip); }
  relight(s, m.flip, gx - 8, 48, 18, 12, { max: 3 });
  s.ell(gx, 34.6, 5.6, 3.8, m.hide); s.ell(gx, 40, 4.6, 1.9, m.hide); soft(s, m.hide, gx - 4, 30, 18, 22, { max: 3 });
  s.ell(gx, 37.2, 4.4, 2.2, m.gape); relight(s, m.gape, gx - 1, 36.6, 4, 3, { max: 2 });
  tube(s, [[gx, 29], [gx, 34], [gx + .2, 37.4]], 2.7, 2.4, m.nose); s.ell(gx + .2, 38, 2.6, 1.9, m.nose); soft(s, m.nose, gx - 1.4, 31, 4, 7); contact(s, m.nose, m.hide, 1);
  F3.form(s, m.nose, gx - .6, 34, 3.2, 5.4, { spec: .06 }); F3.cast(s, m.nose, [m.hide, m.gape], 1.4, .3); F3.socket(s, m.hide, gx - 4.6, 29.8, 1.8, 1.7); F3.socket(s, m.hide, gx + 4.6, 29.8, 1.8, 1.7); F3.bounce(s, [m.hide, m.belly, m.flip]);
  s.outline();
  for (const d of [-1, 1]) for (const x of [13.4, 15, 16.4]) stroke(s, gx + d * x, 58.4, gx + d * (x + .6), 59, LINE, .25);
  scars(s, o, gx - 9, 42, gx + 9, 51, 5);
  fe(s, gx - 3, 38, .4, .85, '#f0e6d0'); fe(s, gx + 3, 38, .4, .85, '#f0e6d0'); fe(s, gx, 39.2, 1.4, .45, '#b8505a'); fe(s, gx - .9, 38.8, .5, .55, NOSE); fe(s, gx + 1.3, 38.8, .5, .55, NOSE);
  eyes2(s, gx - 4.6, gx + 4.6, 29.8, { rx: 1.15, ry: 1.3 }); };
for (const [id, o] of Object.entries(SEALS)) { o.id = id; own(id, sealFront(o), sealSide(o), { big: id === 'elephant_seal' }); }
})();
