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

/* ---------- the true skeleton (owner, 12 Dec 2026: "redraw to make them more anatomically accurate - dimensions,
   sizing, shape, skeletal structure"; docs/anatomy/hoofed.md, Shared anatomy) ----------
   Every hoofed animal here stands on its toes inside its hooves. In profile, facing right, the foreleg drops from the
   elbow (high, at the floor of the ribcage) as one near-vertical column: the forearm, the carpus (the "knee", a wrist)
   as a knob, the cannon to the fetlock, then the pastern sloping forward to the hoof. The hind leg zig-zags: the thigh
   (in the coat) down and forward to the stifle at the flank, the gaskin down and back to the point of the hock under the
   point of the buttock, the cannon straight down, the pastern forward to the hoof. Cloven hooves carry a dewclaw behind
   the pastern. sk(o) places the landmarks from the withers height H (design units above the ground line g) and the
   reference's shares of H: T trunk (point of shoulder to point of buttock), eF elbow, cF carpus, fF fetlock, hF point
   of hock, sF stifle, cr croup (1 = level with the withers), xs the point of shoulder's x. */
const sk = o => { const g = o.g || 58, H = o.H, Lt = o.T * H, xs = o.xs, xb = xs - Lt;
  return { g, H, Lt, xs, xb, yw: g - H, yc: g - H * (o.cr || 1), ye: g - o.eF * H, yk: g - (o.cF || .28) * H, yf: g - (o.fF || .09) * H, yh: g - o.hF * H, ys: g - (o.sF || .6) * H }; };
/* a foreleg in profile from the elbow (x, y0) down; o.up: the forearm's material (the coat), o.toe: how far forward the
   hoof stands of the cannon; returns the hoof [x, y, r] for its cleft */
const foreJ = (s, M, hm, S, x, y0, r, o = {}) => { const g = S.g, yk = S.yk, yf = S.yf, hx = x + r * (o.toe || .7), U = o.up || M;
  tube(s, [[x - r * .25, y0], [x - r * .05, y0 + (yk - y0) * .45], [x + .1, yk - r * .5]], r * 1.12, r * .6, U); s.ell(x - r * .7, y0 + r * .5, r * .55, r * .6, U);
  if (U !== M) tube(s, [[x + .05, yk - r * 1.4], [x + .1, yk]], r * .6, r * .6, M);
  s.ell(x + .15, yk, r * .68, r * .72, M); tube(s, [[x + .15, yk + r * .3], [x, yf]], r * .5, r * .46, M); s.ell(x, yf, r * .54, r * .5, M); tube(s, [[x, yf], [hx, g - 1]], r * .46, r * .44, M);
  if (o.dew !== false && hm != null) s.ell(x - r * .55, yf + .9, r * .3, r * .3, hm);
  const hr = r * (o.hoof || .7); if (hm != null) hoof(s, hm, hx + r * .1, g - .2, hr); return [hx + r * .1, g - .2, hr]; };
/* a hind leg in profile below the thigh: the gaskin a wedge from the stifle (sx, sy) at the flank and the back of the
   thigh (bx, by) down to the hock at hx0, the point of the hock standing out behind it, the cannon straight down, the
   pastern forward to the hoof */
const hindJ = (s, M, hm, S, sx, sy, hx0, r, o = {}) => { const g = S.g, yh = S.yh, yf = S.yf, fx = hx0 + (o.slant != null ? o.slant : r * .55), hx = fx + r * (o.toe || .7), U = o.up || M, bk = o.back || [hx0 - r * .4, sy - 2];
  s.poly([[sx + r * .9, sy - 3], [sx + r * .8, sy + r * .2], [(sx + hx0) / 2 + r * .75, (sy + yh) / 2 + r * .1], [hx0 + r * .6, yh - r * .3], [hx0 + r * .5, yh + r * .5],
    [hx0 - r * .3, yh + r * .7], [hx0 - r * .95, yh - r * .1], [hx0 - r * .55, yh - r * 1.3], [hx0 - r * .35, yh - r * 2.6], [bk[0] + r * .3, (bk[1] + yh) / 2], bk], U);
  if (U !== M) tube(s, [[hx0 - .2, yh - r * .5], [hx0, yh + r * .8]], r * .58, r * .56, M);
  s.ell(hx0 - r * .15, yh + r * .1, r * .62, r * .62, M); tube(s, [[hx0, yh + r * .3], [fx, yf]], r * .5, r * .46, M); s.ell(fx, yf, r * .54, r * .5, M); tube(s, [[fx, yf], [hx, g - 1]], r * .46, r * .44, M);
  if (o.dew !== false && hm != null) s.ell(fx - r * .55, yf + .9, r * .3, r * .3, hm);
  const hr = r * (o.hoof || .7); if (hm != null) hoof(s, hm, hx + r * .1, g - .2, hr); return [hx + r * .1, g - .2, hr]; };
/* a leg seen from the front: a column, the carpus (or hock) a knob, the fetlock, the hoof under it */
const colJ = (s, M, hm, S, x, y0, r, o = {}) => { const g = S.g, yk = o.yk || S.yk, yf = S.yf, l = o.lean || 0, U = o.up || M;
  tube(s, [[x, y0], [x + l * .45, yk - r * .5]], r, r * .68, U); s.ell(x + l * .5, yk, r * .74, r * .76, M); if (U !== M) tube(s, [[x + l * .4, yk - r * 1.5], [x + l * .5, yk]], r * .68, r * .68, M);
  tube(s, [[x + l * .5, yk + r * .3], [x + l, yf]], r * .56, r * .5, M); tube(s, [[x + l, yf], [x + l, g - 1]], r * .5, r * .5, M);
  const hr = r * (o.hoof || .75); if (hm != null) hoof(s, hm, x + l, g - .2, hr); return [x + l, g - .2, hr]; };

/* =============================== DEER =============================== */
/* deer on the true skeleton (docs/anatomy/hoofed.md, Deer): a deep, narrow ribcage with the elbow at its floor, long
   legs jointed as above, the neck rising from the front of the chest to the poll and the head hanging from it, the
   tail set on the end of the croup inside the rump patch, and the antlers growing from the pedicles above and behind
   the eyes and sweeping back over the neck with their tines forward (the red deer's crown, the roe's short pearled
   three points, the fallow's palm turned up and back, the elk's long beams over the back, the reindeer's C with its
   shovel over the face, the moose's palms out sideways). sk: the species' skeleton in shares of the withers height
   (see sk above) with na / nl the neck's angle and length, hl the head's length, bw the barrel's width and cw the
   chest's width from the front, r the leg's thickness; each coat, build and antler its own (o.kind) */
const DEER = {
  red_deer: { fur: '#9a5a32', neck: '#7a4a2c', belly: '#c8a07a', rump: '#e0c8a0', leg: '#7a4a2c', ant: '#d8c49a', muz: '#3a2a24', mane: true, kind: 'red',
    sk: { H: 26, T: 1.15, eF: .55, cF: .28, hF: .4, sF: .6, cr: .98, xs: 43, na: 54, nl: .56, hl: .4, bw: .35, cw: .24, r: 1.9 } },
  roe_deer: { fur: '#b0663a', neck: '#a05e36', belly: '#d8b48a', rump: '#f2e8d8', leg: '#8a5230', ant: '#d0b88a', muz: '#2a1e1c', kind: 'roe', chin: '#f2e8d8',
    sk: { H: 31, T: 1.2, eF: .55, cF: .27, hF: .4, sF: .62, cr: 1.06, xs: 45, na: 60, nl: .42, hl: .38, bw: .3, cw: .2, r: 1.8 } },
  fallow_deer: { fur: '#c08048', neck: '#b07440', belly: '#ecdcc0', rump: '#f4ecdc', leg: '#a06a3c', ant: '#e0cca0', muz: '#3a2a24', kind: 'fallow', spots: '#f4e8cc', tail: '#2a1e1c',
    sk: { H: 27, T: 1.2, eF: .53, cF: .28, hF: .38, sF: .6, cr: 1, xs: 44, na: 50, nl: .5, hl: .38, bw: .34, cw: .23, r: 1.8 } },
  elk: { fur: '#b08a5a', neck: '#5a3a22', belly: '#6a4a2c', rump: '#e8d4a8', leg: '#4a3020', ant: '#c8b088', muz: '#3a2a20', mane: true, kind: 'elk',
    sk: { H: 30, T: 1.15, eF: .55, cF: .28, hF: .4, sF: .6, cr: .97, xs: 42, na: 46, nl: .5, hl: .38, bw: .36, cw: .25, r: 2.1 } },
  reindeer: { fur: '#8a7a68', neck: '#e8e0d0', belly: '#dcd2c0', rump: '#ece4d4', leg: '#5a4a3c', ant: '#d4c4a0', muz: '#4a3e36', mane: true, kind: 'rein', ruff: true, muzPale: '#d8d0c0',
    sk: { H: 27, T: 1.25, eF: .5, cF: .26, hF: .36, sF: .56, cr: .95, xs: 42, na: 32, nl: .46, hl: .4, bw: .42, cw: .27, r: 2.3, hoof: 1.05 } },
  moose: { fur: '#4a3424', neck: '#3e2c1e', belly: '#3a2a1e', rump: '#5a4430', leg: '#7a6a56', ant: ['#cdbd98', { hi: .4, gl: .72 }], muz: '#3a2a1e', kind: 'moose', bell: '#5a4636',
    head: ['#5e4330', { hi: .36, gl: .6 }], nosePad: '#7a6450', inner: '#a08a74',
    sk: { H: 34, T: 1.05, eF: .6, cF: .32, hF: .45, sF: .64, cr: .86, xs: 42, na: 14, nl: .2, hl: .37, bw: .34, cw: .25, r: 2.3, hoof: .8 } },
};
const deerMats = (s, o) => mats(s, { fur: o.fur, neck: o.neck, belly: o.belly, rump: o.rump, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, ant: o.ant, antB: Array.isArray(o.ant) ? o.ant[0] : o.ant,
  hoof: '#3a2a26', muz: o.muzPale || o.nosePad || o.fur, ear: o.neck, inner: o.inner || '#d8a890', spot: o.spots || '#ffffff', bell: o.bell || o.neck, tail: o.tail || o.rump,
  head: o.head || o.neck, antL: o.ant });
const darkFar = (s, m) => { grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1))); };
/* the antlers in profile, base at the pedicle, +x forward: each beam rises and sweeps back over the neck, the tines
   pointing forward and up; the near beam lit, the far one (drawn first, a little behind) in shadow */
const ANT_SIDE = {
  red: [[[0, 0], [-2.2, -3.4], [-5, -7.2], [-7.6, -10.6], [-8.8, -13.6], [-8.4, -15.4]], [[-.3, -.9], [3.4, -2.2]], [[-1, -2], [2.6, -3.8]], [[-5, -7.2], [-2.8, -10.2]],
    [[-8.6, -12.8], [-11.6, -14.6]], [[-8.8, -13.8], [-7, -16.6]], [[-8.4, -15.4], [-9.8, -17.4]]],
  roe: [[[0, 0], [-.6, -3], [-.4, -6.8]], [[-.5, -3.4], [1.8, -5]], [[-.4, -5.4], [-2.4, -7.2]]],
  fallow: [[[0, 0], [-1.6, -3.6], [-3.4, -6.4]], [[-.3, -.9], [3, -2.2]], [[-1.6, -3.6], [1.6, -5]]],
  elk: [[[0, 0], [-3.4, -3.4], [-7.4, -6.6], [-11.4, -9], [-15.4, -10.6], [-18.6, -11.2]], [[-.3, -.9], [4, -2]], [[-1.2, -1.8], [3, -4]], [[-5.4, -5], [-3.4, -9]],
    [[-9.4, -8], [-8.4, -13.6]], [[-13.4, -10], [-13.4, -14.4]], [[-17, -11], [-17.6, -14.4]]],
  rein: [[[0, 0], [-3, -3], [-6, -6.4], [-6.6, -10], [-5, -12.8], [-1.6, -14.8], [1.4, -15.4]], [[-1.6, -14.8], [-2.6, -17]], [[1.4, -15.4], [3.8, -16.6]], [[-.2, -15.2], [0, -17.4]],
    [[-6.4, -9], [-9.6, -10.4]], [[-2.4, -2.4], [.4, -5.6]]]
};
const FALLOW_PALM_S = [[[-3.4, -6], [-6.4, -7.6], [-10.6, -10.4], [-12, -13.4], [-10, -14.6], [-7, -13.2], [-4.4, -10.4], [-2.6, -7.6]],
  [[[-11.6, -12.6], [-13.8, -14.6]], [[-10, -14.4], [-10.8, -16.4]], [[-7.6, -13.4], [-7.6, -15.6]], [[-12, -10.8], [-14.4, -11.4]]]];
const antSide = (s, m, k, x, y, far) => { const M = far ? m.antB : m.ant, d = 1;
  if (ANT_SIDE[k]) branch(s, M, x, y, d, ANT_SIDE[k], k === 'elk' ? 1.2 : 1.05, k === 'roe' ? .6 : .48);
  if (k === 'roe') { s.ell(x - .2, y - .4, 1.5, .9, M); for (let i = 0; i < 4; i++) s.ell(x - .5 + (i % 2 ? .9 : -.9), y - 1.6 - i * 1.2, .45, .45, M); }
  if (k === 'fallow') palm(s, M, x, y, d, FALLOW_PALM_S[0], FALLOW_PALM_S[1]);
  if (k === 'rein' && !far) palm(s, M, x, y, d, [[0, -.6], [2.6, -1.4], [5, -.8], [5.6, 1.4], [3.6, 2.4], [1.6, 1]], [], .6);
  if (k === 'moose') { palm(s, M, x, y, d, [[0, 0], [-3, -2], [-7, -4], [-12, -9], [-13, -13], [-9, -12], [-5, -9], [-1, -7], [2, -6], [3, -2]],
    [[[-13, -12], [-15, -15]], [[-11, -11.6], [-11.6, -15.6]], [[-8, -10.6], [-7.4, -14.4]], [[-4.6, -8.4], [-3.4, -12]], [[-1, -7], [.8, -10]], [[2, -5.4], [5, -7.6]]], .9);
    if (!far) soft(s, M, x - 5, y - 8, 9, 7); } };
/* the antlers from the front, +x outward (d the side): the same rise as the side's, spreading out and up */
const ANT_FRONT = {
  red: [[[0, 0], [2.4, -3.4], [5, -7.4], [6.6, -11], [7, -13.6], [6.4, -15.4]], [[.4, -1], [-.8, -3]], [[1.2, -2.2], [.4, -4.6]], [[5, -7.4], [3.4, -10]],
    [[6.8, -12.6], [9.6, -14.6]], [[7, -13.6], [5.4, -16.6]], [[6.4, -15.4], [7.6, -17.4]]],
  roe: [[[0, 0], [.8, -3.4], [1.2, -6.8]], [[.8, -3.4], [-.6, -5]], [[1.1, -5.4], [2.8, -7.2]]],
  fallow: [[[0, 0], [1.6, -3.4], [3.2, -6]], [[.4, -1], [-.6, -3]]],
  elk: [[[0, 0], [3, -3.6], [6, -7], [8, -10.4], [8.6, -12.4]], [[.5, -1], [-.6, -3.4]], [[1.4, -2], [.6, -5]], [[4.4, -5.4], [2.6, -8.6]],
    [[6.6, -8.4], [10.6, -11]], [[8, -10.4], [11, -13.6]], [[8.6, -12.4], [8, -14.4]]],
  rein: [[[0, 0], [3.6, -3], [6.6, -6.6], [7.6, -10.4], [6.4, -13.6], [4, -15.4]], [[4, -15.4], [3, -17.4]], [[6.4, -13.6], [9, -15.6]], [[7.6, -10.4], [10.8, -11.6]],
    [[5.4, -15], [6, -17.4]], [[2.4, -2.4], [1.6, -5.6]]]
};
const antFront = (s, m, k, x, y, d) => { const M = m.ant;
  if (ANT_FRONT[k]) branch(s, M, x, y, d, ANT_FRONT[k], k === 'elk' ? 1.2 : 1.05, k === 'roe' ? .6 : .48);
  if (k === 'roe') { s.ell(x, y - .4, 1.4, .9, M); for (let i = 0; i < 4; i++) s.ell(x + d * (.6 + (i % 2 ? .8 : -.6)), y - 1.6 - i * 1.2, .45, .45, M); }
  if (k === 'fallow') palm(s, M, x, y, d, [[3, -5.6], [7, -8], [10.6, -12.4], [10, -15], [6.4, -14], [3.6, -10.6]], [[[10, -14], [12, -16.4]], [[7.6, -13.6], [8, -16.2]], [[10.6, -12], [13.2, -13]]]);
  if (k === 'rein' && d < 0) palm(s, M, x, y, d, [[0, -1], [-1.4, -3.6], [-.6, -5.8], [1, -5], [1.2, -2]], [], .6);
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
/* the deer's landmarks, shared by both views so they match: the skeleton, the head's scale q (its length at hl x H,
   a touch larger than life), the poll P at the end of the neck, the skull's centre (hx, hy) and the antlers' base */
const deerPose = o => { const k = o.sk, S = sk(k), moose = o.kind === 'moose', q = k.hl * S.H * 1.12 / 13.5, na = k.na * Math.PI / 180, NL = k.nl * S.H;
  const W0 = [S.xs - 3.4, S.yw + 1.4], P = [W0[0] + Math.cos(na) * NL, W0[1] - Math.sin(na) * NL];
  const hx = moose ? P[0] + 4 : P[0] + 1.4 * q, hy = moose ? P[1] + 2 : P[1] + 1.4 * q;
  return { k, S, q, W0, P, hx, hy, ax: moose ? hx - 1.6 : hx - .9 * q, ay: moose ? hy - 3.4 : hy - 3.3 * q }; };
/* side: the whole animal in profile, facing right */
const deerSide = o => s => { const m = deerMats(s, o), moose = o.kind === 'moose', { k, S, q, W0, P, hx, hy, ax, ay } = deerPose(o), { H, Lt, xs, xb, yw, yc, ye, ys, yh } = S, r = k.r;
  const fx = xs - Lt * .13, sx = xb + Lt * .3, kx = xb + Lt * .08, Fo = 2.8, cy = (yw + ye) / 2, ry = (ye - yw) / 2, lo = { hoof: k.hoof };
  antSide(s, m, o.kind, ax + 1.2, ay - .4, true);
  /* far legs in shadow, a step forward of the near ones */
  foreJ(s, m.legB, m.hoof, S, fx + Fo, ye - 1, r * .92, lo); hindJ(s, m.legB, m.hoof, S, sx + Fo, ys, kx + Fo, r * .92, Object.assign({ back: [xb + Fo + .6, yc + 5] }, lo));
  /* the body: the ribcage, the shoulder under the withers, the haunch under the croup; the moose's hump of long spines */
  s.ell((xs + xb) / 2 + 1, cy + .6, Lt * .42, ry * .9, m.fur); s.ell(xs - Lt * .21, cy, Lt * .25, ry, m.fur);
  s.ell(xb + Lt * .21, (yc + ys) / 2, Lt * .22, (ys - yc) / 2 + .5, m.fur);
  if (moose) s.ell(xs - Lt * .3, yw + 2.4, Lt * .26, 4.4, m.fur);
  /* the near thigh down and forward to the stifle, the hamstring behind it down toward the hock, the upper arm from
     the point of the shoulder down and back to the elbow */
  tube(s, [[xb + Lt * .2, yc + 3], [sx, ys - 1.4]], ry * .72, r * 1.3, m.fur);
  tube(s, [[xs - 1, cy + .6], [fx - .3, ye - .6]], r * 1.7, r * 1.15, m.fur);
  soft(s, m.fur, xb + Lt * .3, yw - 6, Lt * .8, H * .6, { max: 3 });
  swap(s, m.fur, m.belly, (x, y) => y > ye - ry * .45 + Math.max(0, xs - Lt * .3 - x) * -.04 && x > xb + Lt * .3 && x < xs - Lt * .08);
  /* the rump patch round the tail, on the buttock below the croup */
  fur(s, m.fur, 1, [xb - 2, yw - 2, xs + 2, ye + 4], .45, 5);
  if (o.spots) for (let i = 0; i < 20; i++) { const px = xb + Lt * .12 + hash(i, 3) * Lt * .74, py = yw + 2 + hash(i, 7) * ry * 1.3; if (s.get(px, py) === m.fur) fe(s, px, py, .7, .55, o.spots); }
  if (o.spots) paint(s, m.fur, m.spot, 2, (px, py) => Math.abs(py - (ye - ry * .55)) < .4, [xb + Lt * .2, ye - ry, xs - Lt * .2, ye]);
  /* the neck from the front of the chest to the poll, the winter mane under the throat */
  tube(s, [[xs - 1.6, cy + ry * .2], [(xs + P[0]) / 2, (cy + P[1]) / 2], P], moose ? 5.6 : ry * .78, moose ? 4.6 : 2.8 * q, m.neck); tube(s, [W0, P], moose ? 4 : 2.4 * q, moose ? 4 : 2.4 * q, m.neck);
  if (o.mane) tube(s, [[xs - .6, cy + ry * .5], [P[0] - .4 * q, P[1] + 5 * q]], ry * .7, 2.4 * q, m.neck);
  if (o.ruff) s.ell((xs + P[0]) / 2, (cy + P[1]) / 2 + 3, 4.4, 5, m.neck);
  relight(s, m.neck, P[0] - 4, P[1], 8, 13, { max: moose ? 2 : 3 });
  if (o.mane || o.ruff) fur(s, m.neck, 1, [xs - 6, P[1] + 3, P[0] + 3, cy + ry], .9, 4);
  contact(s, m.neck, m.fur, 1);
  /* the tail on the end of the croup: the fallow's long one dark on top, the others a short flag in the patch */
  if (o.kind === 'fallow') { tube(s, [[xb + 1, yc + 1.4], [xb - .8, yc + 4.6], [xb - 1, yc + 8.4]], 1.3, .9, m.rump); tube(s, [[xb + .6, yc + 1.2], [xb - 1, yc + 4.6], [xb - 1.4, yc + 8]], .7, .5, m.tail); }
  else if (o.kind !== 'roe') tube(s, [[xb + 1.2, yc + 1.2], [xb, yc + 3], [xb - .2, yc + (moose ? 4 : 5.4)]], 1, .8, moose ? m.fur : m.rump);
  /* near legs below the coat */
  const f1 = foreJ(s, m.leg, m.hoof, S, fx, ye - 1, r, lo), h1 = hindJ(s, m.leg, m.hoof, S, sx, ys, kx, r, Object.assign({ up: m.fur, back: [xb + .1, yc + 3.6] }, lo));
  relight(s, m.leg, xb, ye - 6, Lt, 24, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* the rump patch on the buttock round the tail root, inside the outline */
  swap(s, m.fur, m.rump, (x, y) => ((x - xb - 1) / (moose ? 2.4 : 3.4)) ** 2 + ((y - yc - 4.6) / (moose ? 3.6 : 5)) ** 2 < 1); relight(s, m.rump, xb - 1, yc + 1, 5, 8, { max: 3 });
  /* the head: skull, long muzzle, big ears */
  const ear = moose ? [[hx - 2.4, hy - 1.4], [hx - 7.6, hy - 3.4], [hx - 3.4, hy + .8]] : [[hx - 1.4 * q, hy - 1.4 * q], [hx - 6.6 * q, hy - 6 * q], [hx - 3.8 * q, hy - .2 * q]];
  s.poly(ear, m.ear); s.edges(m.ear);
  if (!moose) s.poly([[hx - 2.4 * q, hy - 1.6 * q], [hx - 5.6 * q, hy - 4.8 * q], [hx - 3.6 * q, hy - .9 * q]], m.inner);
  if (moose) mooseSide(s, m, hx, hy);
  else { s.ell(hx, hy, 4.1 * q, 3.7 * q, m.neck); tube(s, [[hx + q, hy + .4 * q], [hx + 5 * q, hy + 2.6 * q], [hx + 7.4 * q, hy + 4.4 * q]], 3 * q, 1.8 * q, m.neck); if (o.muzPale) s.ell(hx + 6.6 * q, hy + 4.2 * q, 2 * q, 1.8 * q, m.muz); }
  if (!moose) relight(s, m.neck, hx - 2, hy - 2, 9, 9, { max: 4 });
  /* the reindeer's pale ruff faces us in profile: lit as a ball as the front shows it, not left in the head's shadow */
  if (o.ruff) A.POLISH_3D.form(s, m.neck, (xs + P[0]) / 2 - 1, (cy + P[1]) / 2 + 2, 6, 8, { spec: false, max: 3, reach: 1.05, clip: (px, py) => py > P[1] + 3 });
  if (o.chin) s.ell(hx + 5.6 * q, hy + 5.4 * q, 2.2 * q, 1.3 * q, m.rump, { flat: 3 });
  antSide(s, m, o.kind, ax, ay, false);
  s.outline();
  for (const [x, y, rr] of [f1, h1]) cleft(s, x + .2, y, rr);
  if (moose) mooseSideMarks(s, hx, hy);
  else { fe(s, hx + 8.3 * q, hy + 4 * q, 1.1, .9, NOSE); fe(s, hx + 8 * q, hy + 3.6 * q, .4, .3, NOSE_L); stroke(s, hx + 5.6 * q, hy + 6 * q, hx + 8.4 * q, hy + 5.6 * q, LINE, .3);
    if (o.chin) stroke(s, hx + 7 * q, hy + 5.6 * q, hx + 8.4 * q, hy + 5.4 * q, NOSE, .35);
    eye(s, hx + 1.4 * q, hy - .6 * q, { rx: .9, ry: 1.1 }); } };
/* front: the head and its antlers over a narrow chest, the forelegs as columns close together with the carpus knobs,
   the hind feet showing a little wider behind; the same heights as the side */
const deerFront = o => s => { const m = deerMats(s, o), moose = o.kind === 'moose', { k, S, q, hx: _hx, hy } = deerPose(o), { H, yw, ye } = S, r = k.r, F3 = A.POLISH_3D;
  const gx = 32, bw = Math.max(5, k.bw * H / 2), lx = Math.max(r * 1.15, k.cw * H / 2 - r * .1), cy = (yw + ye) / 2, ry = (ye - yw) / 2, lo = { hoof: k.hoof };
  /* the hind legs behind, a little wider, their hocks showing under the belly */
  for (const d of [-1, 1]) colJ(s, m.legB, m.hoof, S, gx + d * (lx + r * .9), ye + 1, r * .86, Object.assign({ lean: d * .3, yk: S.yh }, lo));
  /* the barrel behind the chest, wider; the chest between the shoulders; the withers just over it */
  s.ell(gx, cy + 1, bw, ry + .6, m.fur); s.ell(gx, cy + 1.6, lx + r * 1.2, ry, m.fur); if (moose) s.ell(gx, yw + 4, bw - 1, 4.4, m.fur);
  soft(s, m.fur, gx - 3, yw, bw * 1.6, H * .5, { max: 3 });
  s.ell(gx, ye - 1.4, lx, 2, m.belly, { flat: 1 });
  const f1 = colJ(s, m.leg, m.hoof, S, gx - lx, ye - 2.4, r, Object.assign({ lean: -.2, up: m.fur }, lo)), f2 = colJ(s, m.leg, m.hoof, S, gx + lx, ye - 2.4, r, Object.assign({ lean: .2, up: m.fur }, lo));
  relight(s, m.leg, gx - 4, ye, 10, 18, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  /* solid form: the chest a ball under the neck, each foreleg a cylinder, the left lit, the right in shadow */
  F3.form(s, m.fur, gx - 1, cy + 1, bw + 1, ry + 1.4, { spec: false, max: 3 }); F3.form(s, m.belly, gx, ye - 1.4, lx + .4, 2.4, { spec: false, max: 2 });
  F3.form(s, m.leg, gx - lx - .2, ye + 8, r * 1.4, 10, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, gx + lx + .2, ye + 8, r * 1.4, 10, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.fur, m.leg, 1.4, .3);
  /* the neck rising from the chest to the head, the mane or ruff hanging under it */
  tube(s, [[gx, cy + 2], [gx, hy + 4 * q]], moose ? 5.4 : Math.max(3.4, ry * .66), moose ? 4.4 : 2.8 * q, m.neck);
  if (o.mane) tube(s, [[gx, cy + 2], [gx, hy + 7 * q]], Math.max(3, ry * .6), 2.6 * q, m.neck);
  if (o.ruff) { s.ell(gx, (cy + hy) / 2 + 3, 5, 5.6, m.neck); fur(s, m.neck, 1, [gx - 6, hy + 5, gx + 6, cy + 4], 1, 4); }
  relight(s, m.neck, gx - 3, hy + 3, 8, 14, { max: 3 }); contact(s, m.neck, m.fur, 1);
  if (o.chin) s.ell(gx, hy + 5.6 * q, 2.2 * q, 1.4 * q, m.rump, { flat: 3 });
  /* the fallow's spots where its flanks show past the chest */
  if (o.spots) for (let i = 0; i < 12; i++) { const px = gx + (i % 2 ? 1 : -1) * (lx + 1.6 + hash(i, 3) * (bw - lx - 1.6)), py = yw + 3 + hash(i, 7) * ry * 1.2; if (s.get(px, py) === m.fur) fe(s, px, py, .7, .55, o.spots); }
  /* the head: a narrow skull, the ears out to the sides, the muzzle coming at us (the nose at the side's height) */
  if (moose) mooseFront(s, m, gx, hy);
  else { for (const d of [-1, 1]) { tube(s, [[gx + d * 2.6 * q, hy - 1.6 * q], [gx + d * 8.6 * q, hy - 4.2 * q]], 1.8 * q, 1 * q, m.ear); tube(s, [[gx + d * 3.6 * q, hy - 2 * q], [gx + d * 7.6 * q, hy - 3.8 * q]], .7 * q, .45 * q, m.inner); }
    s.ell(gx, hy, 3.4 * q, 3.9 * q, m.neck); tube(s, [[gx, hy + q], [gx, hy + 4.2 * q]], 2.6 * q, 1.9 * q, m.neck); if (o.muzPale) s.ell(gx, hy + 4.4 * q, 2.3 * q, 1.7 * q, m.muz); }
  if (!moose) relight(s, m.neck, gx - 2.5, hy - 2, 7, 10, { max: 4 });
  /* the neck a column, the head's brow lit, the muzzle the nearest point; eye sockets and the jaw's shadow on the throat */
  F3.form(s, m.neck, gx - .6, (cy + hy) / 2 + 2, Math.max(3.6, ry * .7), (cy - hy) / 2 + 2, { spec: false, max: 3, clip: (px, py) => py > hy + 4 * q }); F3.cast(s, m.neck, m.fur, 1.6, .3, 1, [0, cy - 4, 64, 64]);
  if (!moose) { F3.form(s, m.neck, gx - .6, hy + .6 * q, 3.6 * q, 4.6 * q, { spec: false, max: 3, clip: (px, py) => py <= hy + 4 * q }); if (o.muzPale) F3.form(s, m.muz, gx - .4, hy + 4.2 * q, 2.6 * q, 2 * q, { spec: .06 });
    else F3.form(s, m.neck, gx - .3, hy + 3.8 * q, 2.2 * q, 1.8 * q, { spec: .08, reach: 1, min: 2 });
    F3.socket(s, m.neck, gx - 2.7 * q, hy - .4 * q, 1.2, 1.2); F3.socket(s, m.neck, gx + 2.7 * q, hy - .4 * q, 1.2, 1.2); }
  F3.form(s, m.ear, gx + 6 * q, hy - 3 * q, 3.4 * q, 2.4 * q, { spec: false, max: 2, reach: 1.2, clip: px => px > gx + 3 });
  const ay = moose ? hy - 4.4 : hy - 3.3 * q, bx = moose ? 2.6 : 2.2 * q; antFront(s, m, o.kind, gx - bx, ay, -1); antFront(s, m, o.kind, gx + bx, ay, 1);
  F3.cast(s, [m.ant, m.antL], [m.neck, m.head], 1.2, .3, 1, [0, 0, 64, hy + 2]);
  F3.bounce(s, [m.fur, m.neck, m.leg, m.head]);
  s.outline();
  for (const [x, y, rr] of [f1, f2]) cleft(s, x, y, rr);
  if (moose) mooseFrontMarks(s, gx, hy);
  else { fe(s, gx, hy + 4.4 * q, 1.5, .95, NOSE); fe(s, gx - .6, hy + 4.1 * q, .45, .3, NOSE_L); if (o.chin) for (const d of [-1, 1]) stroke(s, gx + d * .8, hy + 5.4 * q, gx + d * 2, hy + 5 * q, NOSE, .3);
    eyes2(s, gx - 2.7 * q, gx + 2.7 * q, hy - .4 * q, { rx: .8, ry: 1.05 }); }
  void _hx; };
for (const [id, o] of Object.entries(DEER)) own(id, deerFront(o), deerSide(o));

/* =============================== WILD CATTLE =============================== */
/* heavy bovines on short pillar legs: a deep barrel, the head carried low on a short thick neck, a broad muzzle, a
   rope tail with a tuft; each species its humps, horns, coat and hair. hornS / hornF: the horn in profile and from the
   front (one side, mirrored); wool: the front half shaggy in its own colour (bison); skirt: hair to the knees (musk ox,
   yak); socks: pale stockings (gaur); stripes: thin white flank stripes (eland); patches: a cow's piebald coat */
const H = (pts, r0, r1) => ({ pts, r0, r1 });
const CATTLE = {
  aurochs: { fur: '#3a2a22', head: '#3a2a22', muz: '#c8b090', horn: ['#e8dcc0', { lo: .3 }], tip: '#2a2420', leg: '#2e221c', hump: 0, ry: 10,
    hornS: H([[0, 0], [2.4, -1.8], [5.4, -2.4], [7.6, -5], [7.4, -8.4]], 1.6, .6), hornF: H([[0, 0], [5, -.7], [9, -2.9], [10, -6.2], [8, -8.4]], 1.6, .6) , sk: { H: 33, T: 1.05, eF: .5, cF: .26, hF: .38, sF: .58, cr: .95, xs: 41, hd: [8, .78], bw: .5, cw: .35, r: 2.6 } },
  bison: { fur: '#7a5434', head: '#3a2618', muz: ['#2e2018', { hi: .3, gl: .5 }], horn: '#2a2220', tip: '#1a1414', leg: '#3a2618', wool: '#4a301c', hump: 11, ry: 9, beard: true, low: 5,
    hornS: H([[0, 0], [1.6, -1.4], [2.6, -3.6]], 1.3, .55), hornF: H([[0, 0], [3, -.6], [4.2, -3.4]], 1.3, .55) , sk: { H: 33, T: 1.25, eF: .42, cF: .24, hF: .3, sF: .52, cr: .76, xs: 46, hd: [5, .667], bw: .62, cw: .4, r: 2.9 } },
  water_buffalo: { fur: '#4a4a50', head: '#4a4a50', muz: '#6a6a70', horn: ['#8a8278', { lo: .4 }], tip: '#2a2826', leg: '#3a3a40', hump: 0, ry: 10, sparse: true, far: true,
    hornS: H([[0, 0], [-3, -2], [-7.6, -3.4], [-11.8, -3.4], [-14.4, -5.4], [-14.6, -8]], 2.1, .6), hornF: H([[0, 0], [6, -.9], [11, -2.6], [13.6, -5.5], [12.4, -8]], 2, .6), ribbed: true , sk: { H: 30, T: 1.3, eF: .45, cF: .25, hF: .33, sF: .55, cr: .97, xs: 44, hd: [8, .76], bw: .62, cw: .4, r: 2.8 } },
  cape_buffalo: { fur: '#2e2a2a', head: '#2e2a2a', muz: '#4a4040', horn: ['#7a7064', { lo: .4 }], tip: '#1a1816', leg: '#262222', hump: 3, ry: 10.4, boss: true, far: true,
    hornS: H([[0, 0], [-2, 2], [-3.2, 4.2], [-1.6, 5], [.6, 2.6], [1.4, -2.4]], 2.2, .6), hornF: H([[0, 0], [5, .8], [8.6, 3.6], [11, 2.4], [12, -2.4]], 2.3, .6) , sk: { H: 29, T: 1.35, eF: .42, cF: .24, hF: .32, sF: .52, cr: .97, xs: 45, hd: [7.4, .86], bw: .62, cw: .42, r: 2.8 } },
  gaur: { fur: '#3a2418', head: '#3a2418', muz: '#7a6a5a', horn: ['#c8b078', { lo: .3 }], tip: '#1e1610', leg: '#2e1c12', socks: '#e8e0c8', hump: 6, ridge: true, ry: 10.6, poll: '#a89070',
    hornS: H([[0, 0], [.4, -3], [-.8, -6], [.4, -8.4]], 1.5, .55), hornF: H([[0, 0], [3, -2.2], [5, -5.2], [4, -7.4], [2, -8.4]], 1.5, .55) , sk: { H: 33, T: 1.2, eF: .45, cF: .26, hF: .35, sF: .56, cr: .85, xs: 44, hd: [7, .74], bw: .56, cw: .38, r: 2.7 } },
  woolly_yak: { fur: '#3a2e28', head: '#3a2e28', muz: '#6a5a50', horn: ['#d8ccb4', { lo: .3 }], tip: '#2a2420', leg: '#2a201c', hump: 7, ry: 10, skirt: '#2e241e', fringe: '#5a4a40',
    hornS: H([[0, 0], [1.4, -3], [3.2, -6], [3, -9]], 1.5, .55), hornF: H([[0, 0], [5, -1.5], [8, -4.4], [8, -7.3], [6, -9]], 1.5, .55) , sk: { H: 33, T: 1.25, eF: .45, cF: .24, hF: .32, sF: .54, cr: .85, xs: 45, hd: [5.6, .6], bw: .62, cw: .4, r: 2.8 } },
  cow: { fur: '#f2ece0', head: '#f2ece0', muz: '#e8b0a8', horn: '#e8dcc0', tip: '#a89070', leg: '#ece4d8', hump: 0, ry: 9.4, patches: ['#262222', { hi: .16 }], udder: '#d8a49a',
    hornS: H([[0, 0], [1.4, -1.4], [2.8, -2.2]], 1, .5), hornF: H([[0, 0], [3, -.8], [4.2, -2.8]], 1, .5) , sk: { H: 29, T: 1.25, eF: .47, cF: .24, hF: .36, sF: .58, cr: 1, xs: 44, hd: [7.4, .8], bw: .64, cw: .42, r: 2.5 } },
  giant_eland: { fur: '#b8864e', head: '#9a6a3e', muz: '#4a3424', horn: ['#3a2c22', { lo: .4 }], tip: '#2a2018', leg: '#a8784a', hump: 3, ry: 8.4, stripes: '#ecdcc0', dew: true, long: true, garter: '#2a2018',
    hornS: H([[0, 0], [-2.6, -4], [-5.4, -8.6], [-7.6, -12.4]], 1.4, .55), hornF: H([[0, 0], [1.6, -6], [3, -12]], 1.4, .55), spiral: true , sk: { H: 28, T: 1.3, eF: .52, cF: .27, hF: .38, sF: .58, cr: .95, xs: 44, hd: [9.6, 1.08], bw: .44, cw: .3, r: 2.3 } }
};
const cowMats = (s, o) => mats(s, { fur: o.fur, head: o.head, muz: o.muz, horn: o.horn, hornB: Array.isArray(o.horn) ? o.horn[0] : o.horn, leg: o.leg, legB: o.socks ? A.mix(o.socks, '#4a3a2a', .4) : o.leg, hoof: '#2a2220',
  wool: o.wool || o.fur, skirt: o.skirt || o.fur, fringe: o.fringe || o.skirt || o.fur, socks: o.socks || o.leg, saddle: o.saddle || o.fur, patch: o.patches || o.fur, stripe: o.stripes || o.fur, udder: o.udder || o.fur, poll: o.poll || o.head, garter: o.garter || o.leg });
const tipHorn = (s, o, pts, d, bx, by) => { if (!o.tip) return; const n = pts.length, [x0, y0] = pts[n - 2], [x1, y1] = pts[n - 1]; stroke(s, bx + d * (x0 * .4 + x1 * .6), by + (y0 * .4 + y1 * .6), bx + d * x1, by + y1, o.tip, .55); };
/* long hair: jittered strands of uneven length, one step darker (and a few lit), over a skirt or a beard */
const strands = (s, on, m2, box, seed = 1) => { paint(s, on, m2, 1, (px, py) => { const c = Math.round(px / 1.8), off = hash(c, seed); return Math.abs(px - c * 1.8 - (off - .5) * .7 - (py - box[1]) * .04) < .32 && py > box[1] + off * 7; }, box);
  paint(s, on, on, 3, (px, py) => { const c = Math.round(px / 3.1 + .5), off = hash(c, seed + 9); return Math.abs(px - (c - .5) * 3.1 - (off - .5)) < .3 && py > box[1] + 2 + off * 4 && py < box[1] + 6 + off * 6; }, box); };
const hairHem = (x, k, y = 50) => y + Math.sin(x * 1.3) * .9 + hash(Math.round(x * 2), k) * 1.4;
/* the head's place (both views): hd[0] forward of the point of the shoulder, hd[1] the forehead's height in shares of H */
const cattlePose = o => { const S = sk(o.sk); return { S, hx: S.xs + o.sk.hd[0], hy: S.g - o.sk.hd[1] * S.H }; };
const cattleSide = o => s => { const m = cowMats(s, o), k = o.sk, { S, hx, hy } = cattlePose(o), { H, Lt, xs, xb, yw, yc, ye, ys, yh, yk } = S, r = k.r || 2.7, hh = o.hornS;
  const cy = (yw + ye) / 2, ry = (ye - yw) / 2, fx = xs - Lt * .14, sx = xb + Lt * .28, kx = xb + Lt * .08, Fo = 2.6, lo = { hoof: .82, toe: .55 };
  /* far legs and the far horn */
  foreJ(s, m.legB, m.hoof, S, fx + Fo, ye - 1, r * .92, lo); hindJ(s, m.legB, m.hoof, S, sx + Fo, ys, kx + Fo, r * .92, Object.assign({ back: [xb + Fo + .6, yc + 5] }, lo));
  branch(s, m.hornB, hx + .8, hy - 4.4, 1, [hh.pts], hh.r0 * .9, hh.r1);
  /* the body: a deep ribcage, the shoulder under the withers, the haunch under the croup, the back between them */
  s.ell((xs + xb) / 2 + 1, cy + 1, Lt * .45, ry, m.fur); s.ell(xs - Lt * .2, cy, Lt * .25, ry, m.fur); s.ell(xb + Lt * .21, (yc + ys) / 2 + 1.4, Lt * .23, (ys - yc) / 2 + 1, m.fur);
  s.poly([[xb + Lt * .2, yc], [xs - Lt * .3, yw + .4], [xs - Lt * .2, yw], [xs - Lt * .05, yw + 2], [xs, cy], [xb + Lt * .2, cy]], m.fur);
  if (o.hump && o.wool) /* the bison's hump: long spines rising from the back to a peak over the shoulders, falling steeply to the neck */
    s.poly([[xb + Lt * .22, yc], [xb + Lt * .5, yc - (yc - yw) * .55], [xs - Lt * .36, yw + 1.6], [xs - Lt * .24, yw], [xs - Lt * .1, yw + 1.2], [xs + 1.6, yw + 7], [xs + 2, cy + 2], [xb + Lt * .4, cy + 2]], m.fur);
  else if (o.ridge) /* the gaur's dorsal ridge: up from the neck to a peak over the shoulders, then a sharp drop at mid-back */
    s.poly([[xb + Lt * .45, yc + .4], [xb + Lt * .5, yw + 1.4], [xs - Lt * .26, yw], [xs - Lt * .06, yw + 2.4], [xs, cy], [xb + Lt * .45, cy]], m.fur);
  else if (o.hump) s.ell(xs - Lt * .22, yw + 2.4, Lt * .2, 2.4 + o.hump * .3, m.fur);
  /* the udder between the hind legs, its floor above the hocks; then the near legs, their tops covered by the thigh and arm */
  if (o.udder) s.ell(sx - 1.6, ye + .6, 2.8, 2.2, m.udder);
  const lm = o.socks ? m.socks : m.leg, f1 = foreJ(s, m.leg, m.hoof, S, fx, ye - 1, r, Object.assign({ up: m.fur }, lo)), h1 = hindJ(s, m.leg, m.hoof, S, sx, ys, kx, r, Object.assign({ up: m.fur, back: [xb + .1, yc + 3.6] }, lo));
  /* the near thigh to the stifle, the upper arm to the elbow */
  tube(s, [[xb + Lt * .2, yc + ry * .7 + .3], [sx, ys - 1.4]], ry * .7, r * 1.3, m.fur); tube(s, [[xs - 1, cy + .6], [fx - .3, ye - .6]], r * 1.6, r * 1.15, m.fur);
  soft(s, m.fur, xb + Lt * .3, yw - 8, Lt * .8, H * .6, { max: 3 });
  /* the bison's rump: a lower, darker volume behind the hump, lit only along its top and turning into shadow */
  if (o.wool) { const { form } = A.POLISH_3D; form(s, m.fur, xb + Lt * .25, cy + 1, Lt * .3, ry + 1.4, { spec: false, max: 2, rim: true, mid: .28 }); paint(s, m.fur, m.fur, 3, (px, py) => py < yc + 1.2 + Math.abs(px - xb - Lt * .2) * .08 && px < xb + Lt * .45 && px > xb + 2 && (Math.round(px * 2) + Math.round(py * 2)) % 2, [xb, yc - 2, xb + Lt * .5, yc + 3]); }
  if (o.wool) { swap(s, m.fur, m.wool, (x, y) => x > xb + Lt * .52 + (y - cy) * .55 + (hash(Math.round(y / 2), 11) - .5) * 1.8); relight(s, m.wool, xs - Lt * .3, yw - 10, Lt * .6, ry * 2 + 14, { max: 2 });
    fur(s, m.wool, 1, [xb + Lt * .4, yw - 4, xs + 6, ye + 4], 1.1, 7); }
  if (o.patches) swap(s, m.fur, m.patch, (x, y) => Math.sin(x * .34 + 1.2) + Math.cos(y * .42 + x * .11) + Math.sin((x + y) * .2) > .9);
  if (o.stripes) for (let i = 0; i < 6; i++) { const x = xb + Lt * .3 + i * Lt * .09; paint(s, m.fur, m.stripe, 2, (px, py) => Math.abs(px - x - (py - cy) * .12) < .3 && py > yw + 1.4 && py < cy + ry * .5); }
  if (o.eel) paint(s, m.fur, m.eel, 3, (px, py) => py < yw + 1.4 + (px < xs - Lt * .2 ? (xs - Lt * .2 - px) * (yc - yw) / (Lt * .8) : 0), [xb + Lt * .15, yw - 2, xs - Lt * .1, yc + 2]);
  fur(s, m.fur, 1, [xb - 2, yw - 6, xs + 4, ye + 4], o.sparse ? .2 : .5, 3);
  /* the hair skirt nearly to the ground */
  if (o.skirt) { const hy0 = ye + 6; s.poly([[xb + 2, cy], [xs + 3, cy], ...Array.from({ length: 21 }, (_, i) => { const x = xs + 3 - i * (Lt + 1) / 20; return [x, hairHem(x, 3, hy0)]; })], m.skirt);
    relight(s, m.skirt, xb + 4, cy - 2, Lt, 18, { max: 3 }); fur(s, m.fur, 1, [xb, yw - 4, xs + 4, cy], 1.1, 6); }
  /* the tail, set on the end of the croup: a rope with a switch at the hocks; the yak's bushy as a horse's; the bison's short with a tuft */
  if (o.skirt) { tube(s, [[xb + 1.2, yc + 1.4], [xb - 1, yc + 6], [xb - 1.4, yh + 2]], 2.2, 2.4, m.skirt); strands(s, m.skirt, m.fringe, [xb - 4, yc + 4, xb + 2, yh + 5], 13); }
  else if (o.wool) { tube(s, [[xb + 1.2, yc + 1], [xb - .6, yc + 4], [xb - .8, yc + 9]], 1, .8, m.fur); s.ell(xb - .8, yc + 10, 1.3, 2, m.wool); }
  else { tube(s, [[xb + 1.2, yc + 1], [xb - .4, yc + 4], [xb - .6, yh - 1.4]], 1.05, .75, m.fur); s.ell(xb - .6, yh, 1.4, 2.4, m.legB); }
  /* the dairy cow's hooks and pins stand out of a level back */
  if (o.hooks) { s.poly([[xb + Lt * .21, yc + .8], [xb + Lt * .25, yc - .5], [xb + Lt * .29, yc + .8]], m.fur); s.poly([[xb + .2, yc + 1.6], [xb + .9, yc], [xb + 2, yc + 1.2]], m.fur); }
  /* near legs */
  if (o.socks) paint(s, [m.leg, m.legB], lm, 3, (px, py) => py > (px > xs - Lt * .45 ? yk - 1 : yh + 1), [0, 40, 64, 64]);
  relight(s, m.leg, xb, ye - 6, Lt, 26, { max: 3 }); relight(s, m.socks, xb, ye - 6, Lt, 26, { max: 4 }); contact(s, [m.leg, m.socks], m.fur, 1); darkFar(s, m);
  if (o.garter) paint(s, m.leg, m.garter, 2, () => true, [xs - Lt * .3, yk - 3, 64, yk - 1.4]);
  if (o.skirt) { s.poly([[fx - 3, ye - 2], [fx + 3.6, ye - 2], [fx + 3, ye + 7 + hash(3, 3)], [fx - 2.6, ye + 6.4]], m.skirt); s.poly([[sx - 4, ye - 3], [sx + 2, ye - 3], [sx + 1.4, ye + 6.6], [sx - 3.6, ye + 7.2]], m.skirt);
    strands(s, m.skirt, m.fringe, [xb, cy + 2, xs + 6, ye + 10]); }
  /* the neck, dewlap and head, carried low and forward from the front of the chest */
  tube(s, [[xs - 2, cy], [(xs + hx) / 2, (cy + hy) / 2], [hx - 2, hy + 1]], Math.max(5.2, ry * .74), 4.6, o.wool ? m.wool : m.fur);
  if (o.dew) { s.poly([[xs - 2, cy + 2], [hx - 2, hy + 5], [hx - 3.4, hy + 9.6], [(xs + hx) / 2 - 1, ye - 1.4], [xs - 1, ye - 1]], m.head); s.ell(hx - 3.4, hy + 10.2, 1.4, 2, m.garter); }
  s.ell(hx, hy, 5, 5.4, m.head); tube(s, [[hx + 1, hy + 1], [hx + 4.6, hy + 5.6]], 4, 3.4, m.head); s.ell(hx + 5.2, hy + 6.8, 3.4, 3, m.muz);
  /* the muzzle a solid block: its top plane lit, the chin underneath in shadow */
  A.POLISH_3D.form(s, m.muz, hx + 4.6, hy + 6.2, 3.8, 3.4, { spec: .05, hi: .56 });
  if (o.poll) s.ell(hx + .6, hy - 2.6, 3, 2.4, m.poll, { flat: 3 });
  if (o.patches) swap(s, m.head, m.patch, (x, y) => x < hx - 1 && y < hy + 2);
  /* the ear under the horn; the Cape buffalo's big, drooping and fringed */
  if (o.droop) { s.poly([[hx - 1.6, hy - 1], [hx - 6.4, hy + 1.6], [hx - 7, hy + 4], [hx - 4.6, hy + 4.4], [hx - 1.6, hy + 2]], m.head); paint(s, m.head, m.head, 1, (px, py) => py > hy + 3.4 && px < hx - 3, [hx - 8, hy + 2, hx - 2, hy + 6]); }
  else s.poly([[hx - 1.6, hy - 1.6], [hx - 6.6, hy - .4], [hx - 2.4, hy + 1.6]], m.head);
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
  for (const [x, y, rr] of [f1, h1]) cleft(s, x + .2, y, rr);
  if (o.hooks) { stroke(s, xb + Lt * .25, yc - .4, xb + Lt * .27, yc + 2.4, '#b8a888', .3); stroke(s, xb + 1, yc + .6, xb + 1.6, yc + 3, '#b8a888', .3); }
  fe(s, hx + 7.6, hy + 6.2, .9, .7, NOSE); stroke(s, hx + 3.4, hy + 9.2, hx + 7.6, hy + 8.6, LINE, .35);
  eye(s, hx + 1.6, hy - .6, { rx: .85, ry: 1, ink: o.wool ? '#1a0e0a' : undefined }); stroke(s, hx + .2, hy - 2.2, hx + 3, hy - 1.8, LINE, .35); };
/* front: the head at the side's height before a broad chest, the barrel bulging wider behind the shoulders, the
   forelegs as columns under the points of the shoulder (the carpi a touch closer than the hooves), the hind feet behind */
const cattleFront = o => s => { const m = cowMats(s, o), k = o.sk, { S, hy } = cattlePose(o), { H, yw, ye, yk, yh } = S, r = k.r || 2.7, gx = 32, hh = o.hornF;
  const cy = (yw + ye) / 2, ry = (ye - yw) / 2, bw = k.bw * H / 2, lx = k.cw * H / 2 - r * .2, lo = { hoof: .82 };
  for (const d of [-1, 1]) colJ(s, m.legB, m.hoof, S, gx + d * (lx + r * .7), ye, r * .9, Object.assign({ lean: d * .3, yk: yh }, lo));
  if (o.hump) s.ell(gx, yw + 3, bw * .7, 3 + o.hump * .3, m.fur);
  s.ell(gx, cy + .6, bw, ry + .6, m.fur); s.ell(gx, cy + 2, lx + r * 1.3, ry, m.fur); soft(s, m.fur, gx - 4, yw, bw * 1.6, H * .6, { max: 3 });
  /* solid form: the chest a barrel facing us, each shoulder its own ball, the hump's top plane lit */
  const F3 = A.POLISH_3D; F3.form(s, m.fur, gx - 1, cy + .6, bw + .6, ry + 2, { spec: false, max: 3, hi: .6 });
  for (const d of [-1, 1]) F3.form(s, m.fur, gx + d * (lx + 1), cy, r * 2.4, ry * .9, { spec: false, max: d < 0 ? 3 : 2, reach: 1, hi: .58 });
  if (o.hump) F3.form(s, m.fur, gx - 1, yw + 3, bw * .72, 3.4 + o.hump * .3, { spec: false, max: 3, reach: 1, hi: .48 });
  if (o.wool) { swap(s, m.fur, m.wool, () => true); fur(s, m.wool, 1, [gx - bw - 2, yw - 4, gx + bw + 2, ye + 4], 1.1, 7); }
  if (o.patches) swap(s, m.fur, m.patch, (x, y) => Math.sin(x * .34 + 2.2) + Math.cos(y * .42 + x * .11) + Math.sin((x + y) * .2) > .9);
  if (o.stripes) for (const x of [-bw + 1.4, -bw + 3.2, bw - 3.2, bw - 1.4]) paint(s, m.fur, m.stripe, 2, (px, py) => Math.abs(px - gx - x) < .3 && py > yw + 2 && py < cy + ry * .5);
  if (o.eel) paint(s, m.fur, m.eel, 3, (px, py) => Math.abs(px - gx) < .6 && py < yw + 2.4, [gx - 2, yw - 2, gx + 2, yw + 3]);
  fur(s, m.fur, 1, [gx - bw - 2, yw - 4, gx + bw + 2, ye + 4], o.sparse ? .2 : .5, 3);
  if (o.skirt) { const hy0 = ye + 6; s.poly([[gx - bw - 1, cy], [gx + bw + 1, cy], ...Array.from({ length: 17 }, (_, i) => { const x = gx + bw + 1 - i * (2 * bw + 2) / 16; return [x, hairHem(x, 5, hy0)]; })], m.skirt); relight(s, m.skirt, gx - 4, cy - 2, bw * 1.4, 18, { max: 3 }); }
  const f1 = colJ(s, m.leg, m.hoof, S, gx - lx, ye - 2, r, Object.assign({ lean: -.4, up: m.fur }, lo)), f2 = colJ(s, m.leg, m.hoof, S, gx + lx, ye - 2, r, Object.assign({ lean: .4, up: m.fur }, lo));
  const lm = o.socks ? m.socks : m.leg;
  if (o.socks) paint(s, [m.leg, m.legB], lm, 3, (px, py) => py > yk - 1, [0, yk - 2, 64, 64]);
  relight(s, m.leg, gx - 4, ye, 16, 20, { max: 3 }); relight(s, m.socks, gx - 4, ye, 16, 20, { max: 4 }); contact(s, [m.leg, m.socks], [m.fur, m.wool, m.skirt], 1); darkFar(s, m);
  F3.form(s, lm, gx - lx - .2, ye + 8, r * 1.3, 11, { spec: false, max: lm === m.socks ? 4 : 3, clip: px => px < gx }); F3.form(s, lm, gx + lx + .2, ye + 8, r * 1.3, 11, { spec: false, max: 2, clip: px => px > gx });
  F3.cast(s, [m.fur, m.wool, m.skirt], lm, 1.6, .3);
  if (o.skirt) { for (const x of [gx - lx, gx + lx]) s.poly([[x - 4, ye - 2], [x + 4, ye - 2], [x + 3.4, ye + 7 + hash(x, 1)], [x - 3.4, ye + 7.6]], m.skirt); strands(s, m.skirt, m.fringe, [gx - bw - 2, cy, gx + bw + 2, ye + 10]); }
  if (o.garter) for (const x of [gx - lx, gx + lx]) paint(s, m.leg, m.garter, 2, () => true, [x - 4, yk - 3, x + 4, yk - 1.4]);
  if (o.dew) { s.poly([[gx - 3, hy + 6], [gx + 3, hy + 6], [gx + 2, ye - 2], [gx, ye], [gx - 2, ye - 2]], m.head); s.ell(gx, ye + .6, 1.3, 1.8, m.garter); }
  if (o.beard) { s.poly([[gx - 5, hy + 6], [gx + 5, hy + 6], [gx + 3, hy + 15], [gx - 3, hy + 15]], m.wool); fur(s, m.wool, 1, [gx - 6, hy + 6, gx + 6, hy + 16], 1.2, 2); }
  if (o.skirt) { s.poly([[gx - 6, hy + 4], [gx + 6, hy + 4], [gx + 4, hy + 14], [gx - 4, hy + 14]], m.skirt); strands(s, m.skirt, m.fringe, [gx - 6, hy + 4, gx + 6, hy + 15]); }
  /* ears out to the sides under the horns; the Cape buffalo's hang down, fringed */
  for (const d of [-1, 1]) { if (o.droop) { s.poly([[gx + d * 4, hy - 1.4], [gx + d * 10.4, hy + .4], [gx + d * 10.8, hy + 3.4], [gx + d * 5, hy + 2]], m.head); paint(s, m.head, m.head, 1, (px, py) => py > hy + 2.2 && Math.abs(px - gx) > 7, [gx - 12, hy, gx + 12, hy + 4]); }
    else tube(s, [[gx + d * 4, hy - 1], [gx + d * 9.4, hy + .6]], 1.8, 1.1, m.head); }
  if (o.far) for (const d of [-1, 1]) branch(s, m.horn, gx + d * 3.4, hy - 4.6, d, [hh.pts], hh.r0, hh.r1);
  s.ell(gx, hy - .6, 5.6, 5.4, m.head); tube(s, [[gx, hy], [gx, hy + 6]], 4.2, 3.8, m.head); s.ell(gx, hy + 7.4, 4.2, 3, m.muz);
  if (o.poll) s.ell(gx, hy - 2.6, 3.6, 2.4, m.poll, { flat: 3 });
  if (o.patches) swap(s, m.head, m.patch, (x, y) => x > gx + 2.6 && y < hy + 2);
  relight(s, m.head, gx - 2, hy - 3, 9, 11, { max: 3 });
  if (o.wool) { swap(s, m.head, m.wool, (x, y) => y < hy + 3 || Math.abs(x - gx) > 3); s.ell(gx, hy - 4.6, 6.6, 4, m.wool); relight(s, m.wool, gx - 6, yw - 4, 22, 26, { max: 2 }); fur(s, m.wool, 1, [gx - 8, hy - 9, gx + 8, hy + 4], 1.2, 5); }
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
  for (const [x, y, rr] of [f1, f2]) cleft(s, x, y, rr);
  fe(s, gx - 1.8, hy + 7.6, .8, .7, NOSE); fe(s, gx + 1.8, hy + 7.6, .8, .7, NOSE); stroke(s, gx - 2.4, hy + 9.6, gx + 2.4, hy + 9.6, LINE, .3);
  eyes2(s, gx - 3.6, gx + 3.6, hy - 1, { rx: .85, ry: 1, ink: o.wool ? '#1a0e0a' : undefined }); };
for (const [id, o] of Object.entries(CATTLE)) if (id !== 'bison') own(id, cattleFront(o), cattleSide(o));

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
  s.ell(gx, 32.4, 13.4, 7.4, m.wool); s.ell(gx, 37, 16, 10.4, m.wool); s.ell(gx - 9, 35, 8.4, 8, m.wool); s.ell(gx + 9, 35, 8.4, 8, m.wool);
  form(s, m.wool, gx - 1, 36, 17, 12, { spec: false, max: 3, hi: .58 }); form(s, m.wool, gx - 1.4, 31.6, 14, 7.6, { spec: false, max: 3, reach: 1, hi: .46 });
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
/* caprines on the true skeleton (docs/anatomy/hoofed.md, Goats and sheep): the elbow at the chest floor, slim
   cannons under a carpus and a hock, the neck from the front of the chest, the tail on the end of the croup; the
   species by build (the argali long-legged, the mountain goat short and thick under a shoulder hump), coat and horn:
   a curl back, down round the ear and forward past the cheek (argali), a ridged scimitar in a narrow V (ibex), short
   flat swept horns (the goat), black daggers (mountain goat), none on the farm ewe */
/* a horn curling back, down and forward round the ear (side), or out and round (front, d the side) */
const curl = (cx, cy, R, turns, d = 1, start = -Math.PI / 2) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = start - d * t * turns * 2 * Math.PI, r = R * (1 - t * .45); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; };
const CAPRA = {
  /* a farm ewe, Suffolk-like: no horns, a dark face and legs, the fleece over her neck (owner, 12 Dec 2026: more realistic) */
  sheep: { fur: '#ece2cc', head: '#3a302c', leg: '#3a302c', horn: ['#c8a878', { lo: .32 }], fleece: true, ear: '#3a302c', muz: '#5a4a44',
    sk: { H: 25, T: 1.2, eF: .5, cF: .27, hF: .35, sF: .56, cr: .98, xs: 42, na: 36, nl: .36, hl: .36, bw: .5, cw: .3, r: 1.6, tail: 'hang' } },
  goat: { fur: '#ece6da', head: '#ece6da', leg: '#d8d0c0', horn: ['#9a8a70', { lo: .35 }], patch: '#8a5432', beard: '#d8d0c0', ear: '#ece6da', droop: true, goatEye: '#d8b030', muz: '#e0b4a4',
    hornS: H([[0, 0], [-1.6, -3], [-4, -5.2], [-6, -5.4]], 1.2, .45), hornF: H([[0, 0], [1.4, -2.4], [2.6, -4.4], [3.4, -5.4]], 1.2, .45),
    sk: { H: 26, T: 1.15, eF: .5, cF: .27, hF: .36, sF: .58, cr: .95, xs: 41, na: 52, nl: .4, hl: .36, bw: .3, cw: .25, r: 1.6, tail: 'up', hooks: true } },
  mountain_goat: { fur: ['#f4f0e6', { lo: .3, cool: '#5a6888' }], head: ['#f4f0e6', { lo: .3, cool: '#5a6888' }], leg: '#e8e2d4', horn: ['#2a2626', { lo: .4 }], beard: '#f4f0e6', ear: '#f4f0e6', hump: true, shag: true, black: true, muz: '#e8e2d4',
    hornS: H([[0, 0], [-1, -3], [-2.8, -5.8]], 1.05, .4), hornF: H([[0, 0], [.5, -3], [.3, -6.2]], 1.05, .4),
    sk: { H: 28, T: 1.25, eF: .47, cF: .25, hF: .33, sF: .54, cr: .9, xs: 43, na: 34, nl: .3, hl: .35, face: 1.3, bw: .34, cw: .3, r: 2.1, tail: 'short' } },
  ibex: { fur: '#8a7a62', head: '#7a6a54', leg: '#4a3e32', horn: ['#9a8a6a', { lo: .35 }], beard: '#4a3e32', ear: '#7a6a54', belly: '#c8b89a', ridged: true, muz: '#9a8a70', eel: '#4a3e32',
    hornS: H([[0, 0], [-.6, -5], [-3.4, -10], [-7.6, -13.4], [-12, -14.2]], 2, .6), hornF: H([[0, 0], [.6, -3.6], [1.4, -7.4], [2.6, -10.6], [3.8, -12.6]], 2, .6),
    sk: { H: 25, T: 1.2, eF: .5, cF: .27, hF: .36, sF: .58, cr: .98, xs: 42, na: 50, nl: .4, hl: .33, bw: .32, cw: .28, r: 1.9, tail: 'up' } },
  argali: { fur: '#8a6440', head: '#8a6440', leg: '#d8cbb0', horn: ['#c8a878', { lo: .32 }], ear: '#8a6440', belly: '#ece2cc', rump: '#ece2cc', ruff: '#ece2cc', muz: '#ece2cc', ridged: true,
    sk: { H: 28, T: 1.15, eF: .55, cF: .3, hF: .4, sF: .6, cr: .98, xs: 40, na: 34, nl: .35, hl: .35, bw: .32, cw: .26, r: 1.7, tail: 'stub', curl: [6.4, .86, 3.2, .8] } }
};
const capraMats = (s, o) => mats(s, { fur: o.fur, head: o.head, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, horn: o.horn, hornB: Array.isArray(o.horn) ? o.horn[0] : o.horn, hoof: o.black ? '#1e1c1e' : '#3a2e28',
  ear: o.ear, inner: '#d8a890', beard: o.beard || o.fur, patch: o.patch || o.fur, belly: o.belly || o.fur, rump: o.rump || o.fur, ruff: o.ruff || o.fur, muz: o.muz, eel: o.eel || o.fur });
/* shared landmarks: the neck from the front of the withers at its angle to the poll, the head's scale q (today's head
   is 11.5 design units long; q holds it within 10% of the true head length) */
const capraPose = o => { const k = o.sk, S = sk(k), q = k.hl * S.H * 1.1 / 11.5, na = k.na * Math.PI / 180, NL = k.nl * S.H;
  const W0 = [S.xs - 2.4, S.yw + 1.6], P = [W0[0] + Math.cos(na) * NL, W0[1] - Math.sin(na) * NL];
  return { k, S, q, W0, P, hx: P[0] + 1.2 * q, hy: P[1] + 1.2 * q }; };
const capraSide = o => s => { const m = capraMats(s, o), { k, S, q, W0, P, hx, hy } = capraPose(o), { H, Lt, xs, xb, yw, yc, ye, ys, yh } = S, r = k.r, cl = k.curl, F = k.face || 1;
  const cy = (yw + ye) / 2, ry = (ye - yw) / 2, fx = xs - Lt * .13, sx = xb + Lt * .3, kx = xb + Lt * .08, Fo = 2.2, lo = { hoof: .8, toe: .55 };
  if (o.hornS) branch(s, m.hornB, hx + .2, hy - 3.6 * q, 1, [o.hornS.pts.map(([a, b]) => [a * q, b * q])], o.hornS.r0 * .9 * q, o.hornS.r1);
  foreJ(s, m.legB, m.hoof, S, fx + Fo, ye - 1, r * .92, lo); hindJ(s, m.legB, m.hoof, S, sx + Fo, ys, kx + Fo, r * .92, Object.assign({ back: [xb + Fo + .6, yc + 4] }, lo));
  /* the body: ribcage, shoulder, haunch and the back between; the mountain goat's hump of shoulder muscle */
  s.ell((xs + xb) / 2 + 1, cy + .6, Lt * .44, ry * .95, m.fur); s.ell(xs - Lt * .2, cy, Lt * .25, ry, m.fur); s.ell(xb + Lt * .21, (yc + ys) / 2 + 1, Lt * .23, (ys - yc) / 2 + .6, m.fur);
  s.poly([[xb + Lt * .2, yc], [xs - Lt * .3, yw + .4], [xs - Lt * .15, yw], [xs, cy], [xb + Lt * .2, cy]], m.fur);
  if (o.hump) s.ell(xs - Lt * .24, yw + 1.8, Lt * .22, 3.4, m.fur);
  /* near legs, their tops under the thigh and the arm */
  const f1 = foreJ(s, m.leg, m.hoof, S, fx, ye - 1, r, Object.assign({ up: m.fur }, lo)), h1 = hindJ(s, m.leg, m.hoof, S, sx, ys, kx, r, Object.assign({ up: m.fur, back: [xb + .1, yc + 3.2] }, lo));
  tube(s, [[xb + Lt * .2, yc + ry * .66 + .3], [sx, ys - 1.2]], ry * .66, r * 1.4, m.fur); tube(s, [[xs - 1, cy + .6], [fx - .3, ye - .6]], r * 1.7, r * 1.2, m.fur);
  /* the fleece stands off the body all round, to the elbow and stifle, never down the cannons */
  if (o.fleece) { s.ell((xs + xb) / 2, cy + .2, Lt * .54, ry + 1.6, m.fur); s.ell(xs - Lt * .18, cy, Lt * .26, ry + 1.4, m.fur); s.ell(xb + Lt * .2, cy + .8, Lt * .24, ry + 2, m.fur); }
  soft(s, m.fur, xb + Lt * .3, yw - 7, Lt * .8, H * .6, o.black ? { max: 4, min: 3 } : { max: 3 });
  if (o.belly) swap(s, m.fur, m.belly, (x, y) => y > ye - ry * .4 && x > xb + Lt * .25 && x < xs - Lt * .05);
  if (o.patch) swap(s, m.fur, m.patch, (x, y) => (y < yw + 2.4 && x > xb + Lt * .2 && x < xs - Lt * .1) || x < xb + Lt * .08);
  if (o.eel) paint(s, m.fur, m.eel, 2, (px, py) => py < yw + 1.2 + Math.max(0, xs - Lt * .2 - px) * (yc - yw) / (Lt * .8), [xb + Lt * .12, yw - 2, xs - Lt * .1, yc + 2]);
  if (o.fleece) { scallops(s, m.fur, m.fur, 1, [xb - 3, yw - 4, xs + 4, ye + 4], 3, 2.6, 1.1, .36); scallops(s, m.fur, m.fur, 3, [xb - 3, yw - 4, xs + 4, ye + 4], 3, 2.6, .5, .3); }
  else fur(s, m.fur, 1, [xb - 2, yw - 4, xs + 4, ye + 4], o.shag ? 1 : .45, 3);
  /* the mountain goat's pantaloons: long hair on the upper legs, the ruff over the shoulders */
  if (o.shag) { tube(s, [[fx, ye - 2], [fx + .3, (ye + S.yk) / 2 + 1]], r * 1.6, r * 1.3, m.fur); tube(s, [[sx - 1, ys - 2], [kx + .4, yh - 1.4]], r * 1.7, r * 1.3, m.fur);
    strands(s, m.fur, m.fur, [xb, cy, xs + 4, S.yk + 2], 4); fur(s, m.fur, 1, [xb, cy, xs + 4, S.yk + 2], 1, 6); }
  if (o.rump) { swap(s, m.fur, m.rump, (x, y) => ((x - xb - 1) / 3) ** 2 + ((y - yc - 4) / 4.6) ** 2 < 1); relight(s, m.rump, xb - 1, yc + 1, 5, 8, { max: 3 }); }
  /* the tail on the end of the croup: the goat's and ibex's carried up, the ewe's hanging, the argali's a stub */
  const tm = o.patch ? m.patch : o.rump ? m.rump : m.fur;
  if (k.tail === 'up') tube(s, [[xb + 1, yc + 1.2], [xb - .6, yc - .4], [xb - 1.2, yc - 2]], 1.2, .7, tm);
  else if (k.tail === 'hang') tube(s, [[xb + 1, yc + 1], [xb - .8, yc + 3], [xb - 1, yc + 6.4]], 1.6, 1.2, tm);
  else if (k.tail === 'short') tube(s, [[xb + 1, yc + 1], [xb - .8, yc + 2.6], [xb - 1, yc + 4.4]], 1.4, 1.1, tm);
  else tube(s, [[xb + 1, yc + 1], [xb - .4, yc + 2.4]], 1.1, .9, tm);
  relight(s, m.leg, xb, ye - 6, Lt, 26, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  if (k.hooks) { stroke(s, xb + Lt * .25, yc - .2, xb + Lt * .26, yc + 2.2, '#b8b0a0', .3); stroke(s, xb + 1, yc + .6, xb + 1.6, yc + 2.6, '#b8b0a0', .3); }
  /* the neck from the front of the chest up to the poll */
  tube(s, [[xs - 1.6, cy + ry * .2], [(xs + P[0]) / 2, (cy + P[1]) / 2], P], ry * .74, 2.6 * q, o.fleece ? m.fur : m.head); tube(s, [W0, P], 2.2 * q, 2.2 * q, o.fleece ? m.fur : m.head);
  if (o.fleece) { scallops(s, m.fur, m.fur, 1, [xs - 4, P[1] - 2, hx + 2, cy + 2], 3, 2.6, 1.1, .36); scallops(s, m.fur, m.fur, 3, [xs - 4, P[1] - 1, hx + 2, cy + 2], 3, 2.6, .5, .3); }
  else relight(s, m.head, P[0] - 6, P[1], 10, 14, { max: 3 });
  if (o.ruff) { s.ell(P[0] - .6, P[1] + 7 * q, 3.4 * q, 4.6 * q, m.ruff); fur(s, m.ruff, 1, [P[0] - 6, P[1] + 2, P[0] + 4, cy + 4], 1, 3); }
  if (o.hump && o.shag) { s.ell((xs + P[0]) / 2 - .6, (cy + P[1]) / 2 + 1, 4.6, 6, m.fur); fur(s, m.fur, 1, [xs - 6, P[1], P[0] + 2, cy + 6], 1, 7); }
  /* the head: skull, a wedge of face (the mountain goat's long and narrow), ears out sideways */
  const mx = hx + 5.6 * q * F, my = hy + 4.8 * q;
  s.ell(hx, hy, 3.8 * q, 3.6 * q, m.head); tube(s, [[hx + .6 * q, hy + .4 * q], [hx + 4.6 * q * F, hy + 3.6 * q], [hx + 6.2 * q * F, my + .4 * q]], 2.8 * q, 1.9 * q, m.head); s.ell(mx, my, 1.9 * q, 1.7 * q, m.muz);
  if (o.patch) swap(s, m.head, m.patch, (x, y) => y < hy + 2.6 * q && x < hx + 5.4 * q && y > hy - 3 * q + (x - hx) * .72 + 1.4 * q);
  const ear = o.droop ? [[hx - 1.6 * q, hy - .4 * q], [hx - 6.6 * q, hy + 2.2 * q], [hx - 2.2 * q, hy + 1.6 * q]] : [[hx - 1.6 * q, hy - 1.2 * q], [hx - 6.4 * q, hy - .8 * q], [hx - 2.2 * q, hy + 1.2 * q]];
  s.poly(ear, m.ear); s.edges(m.ear);
  if (o.beard) { s.poly([[hx + 2.6 * q * F, hy + 5.4 * q], [hx + 5 * q * F, hy + 6.2 * q], [hx + 3.4 * q * F, hy + 10.6 * q], [hx + 2.2 * q * F, hy + 9.6 * q]], m.beard); strands(s, m.beard, m.beard, [hx + q, hy + 5 * q, hx + 6 * q * F, hy + 11 * q], 2); }
  relight(s, m.head, hx - 1.6 * q, hy - 2 * q, 8 * q * F, 8 * q, { max: 4 }); contact(s, m.head, m.fur, 1);
  /* the argali's horn: from the skull above and behind the eye back, down behind and round the ear, forward past the cheek */
  if (cl) { const R = cl[0] * q, pts = curl(hx - .8 * q, hy - 3.4 * q + R, R, cl[1]); tube(s, pts, cl[2] * q, cl[3], m.horn); bars(s, m.horn, m.hornB, 1, 1, .3, 1.4, .35); }
  if (o.hornS) { branch(s, m.horn, hx - .6 * q, hy - 3.2 * q, 1, [o.hornS.pts.map(([a, b]) => [a * q, b * q])], o.hornS.r0 * q, o.hornS.r1); if (o.ridged) bars(s, m.horn, m.hornB, 4, .8, -.6, 1.6, .45); }
  relight(s, m.horn, hx - 8 * q, hy - 14 * q, 16 * q, 26 * q, { max: 4 });
  s.outline();
  for (const [x, y, rr] of [f1, h1]) cleft(s, x + .2, y, rr);
  fe(s, mx + q, my - .4 * q, .7, .6, NOSE); stroke(s, mx - 1.2 * q, my + 1.6 * q, mx + q, my + 1.2 * q, LINE, .3);
  const ex = hx + 1.4 * q, ey = hy - .6 * q;
  if (o.goatEye) { fe(s, ex, ey, 1.1, .9, o.goatEye); fe(s, ex, ey, .9, .32, '#1e1418'); }
  else eye(s, ex, ey, { rx: .8, ry: 1 }); };
/* front: the same heights; the forelegs columns under the chest, the hind feet behind; the fleece or the shag as wide
   as the species; the horns as they rise seen from ahead */
const capraFront = o => s => { const m = capraMats(s, o), { k, S, q, hy } = capraPose(o), { H, yw, ye, yk, yh } = S, r = k.r, cl = k.curl, gx = 32, F3 = A.POLISH_3D;
  const cy = (yw + ye) / 2, ry = (ye - yw) / 2, bw = k.bw * H / 2, lx = Math.max(r * 1.2, k.cw * H / 2 - r * .2), lo = { hoof: .8 };
  for (const d of [-1, 1]) colJ(s, m.legB, m.hoof, S, gx + d * (lx + r * .6), ye, r * .9, Object.assign({ lean: d * .3, yk: yh }, lo));
  s.ell(gx, cy + .6, bw, ry + .4, m.fur); s.ell(gx, cy + 1.6, lx + r * 1.2, ry, m.fur); if (o.fleece) s.ell(gx, cy, bw + 1.4, ry + 2, m.fur);
  if (o.hump) s.ell(gx, yw + 2, bw * .8, 3.6, m.fur);
  soft(s, m.fur, gx - 4, yw - 2, bw * 1.6, H * .6, { max: 3 });
  F3.form(s, m.fur, gx - 1, cy + .4, bw + (o.fleece ? 1.6 : .6), ry + 2, { spec: false, max: 3 });
  if (o.belly) swap(s, m.fur, m.belly, (x, y) => y > ye - 3 && Math.abs(x - gx) < lx);
  if (o.patch) swap(s, m.fur, m.patch, (x, y) => y < yw + 2.4);
  if (o.eel) paint(s, m.fur, m.eel, 2, (px, py) => Math.abs(px - gx) < .6 && py < yw + 2.4, [gx - 2, yw - 3, gx + 2, yw + 3]);
  if (o.fleece) { scallops(s, m.fur, m.fur, 1, [gx - bw - 4, yw - 4, gx + bw + 4, ye + 4], 3, 2.6, 1.1, .36); scallops(s, m.fur, m.fur, 3, [gx - bw - 4, yw - 4, gx + bw + 4, ye + 4], 3, 2.6, .5, .3); }
  else fur(s, m.fur, 1, [gx - bw - 3, yw - 4, gx + bw + 3, ye + 4], o.shag ? 1 : .45, 3);
  const f1 = colJ(s, m.leg, m.hoof, S, gx - lx, ye - 1.6, r, Object.assign({ lean: -.3, up: m.fur }, lo)), f2 = colJ(s, m.leg, m.hoof, S, gx + lx, ye - 1.6, r, Object.assign({ lean: .3, up: m.fur }, lo));
  if (o.shag) { for (const x of [gx - lx, gx + lx]) tube(s, [[x, ye - 2], [x, (ye + yk) / 2 + 1]], r * 1.6, r * 1.3, m.fur); strands(s, m.fur, m.fur, [gx - bw - 2, cy, gx + bw + 2, yk + 2], 6); }
  relight(s, m.leg, gx - 4, ye, 16, 20, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  F3.form(s, m.leg, gx - lx, ye + 8, r * 1.4, 10, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, gx + lx, ye + 8, r * 1.4, 10, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.fur, m.leg, 1.4, .3);
  /* the neck up from the chest to the head */
  tube(s, [[gx, cy - 1], [gx, hy + 3 * q]], Math.min(bw, 4.4 * q), 3.2 * q, o.fleece ? m.fur : m.head);
  if (o.fleece) scallops(s, m.fur, m.fur, 1, [gx - 6, hy, gx + 6, cy], 3, 2.6, 1.1, .36);
  if (o.ruff) { s.ell(gx, hy + 9 * q, 4.2 * q, 5 * q, m.ruff); fur(s, m.ruff, 1, [gx - 5, hy + 4, gx + 5, cy + 4], 1, 3); }
  if (o.hump && o.shag) { s.ell(gx, hy + 8 * q, 5.4 * q, 6 * q, m.fur); fur(s, m.fur, 1, [gx - 7, hy + 2, gx + 7, cy + 4], 1, 7); }
  if (o.beard) { s.poly([[gx - 2.4 * q, hy + 6 * q], [gx + 2.4 * q, hy + 6 * q], [gx + 1.4 * q, hy + 13 * q], [gx - 1.4 * q, hy + 13 * q]], m.beard); strands(s, m.beard, m.beard, [gx - 3, hy + 6 * q, gx + 3, hy + 13.4 * q], 2); }
  for (const d of [-1, 1]) { const tip = o.droop ? [gx + d * 8.4 * q, hy + 2.4 * q] : [gx + d * 8.4 * q, hy - q]; tube(s, [[gx + d * 3 * q, hy - .8 * q], tip], 1.7 * q, .9, m.ear); }
  s.ell(gx, hy, 4.2 * q, 4 * q, m.head); tube(s, [[gx, hy + q], [gx, hy + 6.4 * q]], 3 * q, 2.2 * q, m.head); s.ell(gx, hy + 6.4 * q, 2.3 * q, 1.8 * q, m.muz);
  if (o.patch) swap(s, m.head, m.patch, (x, y) => y < hy + 4 * q && Math.abs(x - gx) > 1.2 * q);
  relight(s, m.head, gx - 2, hy - 2, 7 * q, 9 * q, { max: 4 }); contact(s, m.head, [m.fur, m.ruff], 1);
  /* horns: the argali's curl out and round past the cheeks, its tips turning out beyond the body; the others rising */
  if (cl) for (const d of [-1, 1]) tube(s, [[2, -3.4], [5.4, -5.2], [8.8, -3.6], [10.2, 0], [9.2, 3.6], [10, 6], [12.4, 6.4]].map(([a, b]) => [gx + d * a * q, hy + b * q]), cl[2] * q, cl[3], m.horn);
  if (cl) bars(s, m.horn, m.hornB, 1, 1, .3, 1.4, .35);
  if (o.hornF) for (const d of [-1, 1]) branch(s, m.horn, gx + d * 2 * q, hy - 3.2 * q, d, [o.hornF.pts.map(([a, b]) => [a * q, b * q])], o.hornF.r0 * q, o.hornF.r1);
  if (o.ridged && !cl) bars(s, m.horn, m.hornB, 4, 0, 1, 1.6, .45);
  relight(s, m.horn, gx - 8, hy - 16, 16, 26, { max: 4 });
  /* the head: brow lit, the face turning away on the right, the muzzle nearest; the right horn a step darker */
  F3.form(s, m.head, gx - .6, hy + 1.6 * q, 4.6 * q, 6.4 * q, { spec: false, max: 3, clip: (px, py) => py < hy + 5.4 * q }); F3.form(s, m.muz, gx - .3, hy + 6 * q, 2.6 * q, 2 * q, { spec: .07 });
  F3.socket(s, m.head, gx - 3 * q, hy - .4 * q, 1.2, 1.2); F3.socket(s, m.head, gx + 3 * q, hy - .4 * q, 1.2, 1.2);
  F3.form(s, m.horn, gx + 7, hy - 4, 7, 10, { spec: false, max: 3, reach: 1.3, clip: px => px > gx + 1.5 }); F3.cast(s, [m.head, m.muz, m.beard], [m.fur, m.ruff, m.head], 1.8, .3, 1, [0, hy + 5, 64, 64]);
  F3.form(s, m.ear, gx + 6, hy - .4, 3, 2.4, { spec: false, max: 2, reach: 1.2, clip: px => px > gx + 3 });
  F3.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const [x, y, rr] of [f1, f2]) cleft(s, x, y, rr);
  fe(s, gx - q, hy + 6.6 * q, .55, .45, NOSE); fe(s, gx + q, hy + 6.6 * q, .55, .45, NOSE); stroke(s, gx - 1.4 * q, hy + 8 * q, gx + 1.4 * q, hy + 8 * q, LINE, .28);
  if (o.goatEye) for (const d of [-1, 1]) { fe(s, gx + d * 3 * q, hy - .4 * q, 1.05, .85, o.goatEye); fe(s, gx + d * 3 * q, hy - .4 * q, .85, .3, '#1e1418'); }
  else eyes2(s, gx - 3 * q, gx + 3 * q, hy - .4 * q, { rx: .8, ry: 1 }); };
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
const pigMats = (s, o) => mats(s, { fur: o.fur, head: o.head, snout: o.snout, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, tusk: o.tusk, hoof: o.wild ? '#2a2220' : '#9a6a64', bristle: o.bristle, ear: o.ear, inner: o.wild ? '#2e221c' : '#c87a78' });
/* the boar's crest: a row of long bristles standing up along the line top(x), each its own spike */
const crest = (s, m, x0, x1, top, seed, step = 1.5) => { for (let x = x0, i = 0; x <= x1; x += step, i++) { const y = top(x), h = 2.2 + hash(i, seed) * 2;
  s.poly([[x - step * .75, y + 1.4], [x + (hash(i, seed + 3) - .5) * .8, y - h], [x + step * .75, y + 1.4]], m.bristle); } };
/* the back line of each build, rump to withers (side view) */
const backTop = (w, x) => { const pts = w ? [[8, 38], [14, 33.4], [24, 32.4], [33, 30], [39, 28.2], [44, 29.6], [47, 32]] : [[8, 39], [14, 33.6], [24, 33.2], [33, 33.4], [40, 33.6], [46, 35.4]];
  if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * (x - a) / (c - a); } return pts[pts.length - 1][1]; };
const pigSide = o => s => { const m = pigMats(s, o), w = o.wild, F3 = A.POLISH_3D, by = o.by, hy = o.hy;
  /* the far legs, in shadow, a step forward of the near ones */
  /* legs on the skeleton (elbow .4-.42 H, carpus about .2 H, hock about .3 H): the carpus a knob, the hock a point behind,
     and the four toes: the hoof's two and the dewclaws, long and low behind it */
  const dew = (x, r) => { s.ell(x - r * .62, 56.2, r * .34, r * .42, m.hoof); s.ell(x - r * .3, 56.6, r * .3, r * .36, m.hoof); };
  const legF = (M, x, y0, r) => { tube(s, [[x, y0], [x + .3, 52.4]], r, r * .66, M); s.ell(x + .3, 52.6, r * .66, r * .6, M); tube(s, [[x + .3, 52.6], [x + .6, 57]], r * .6, r * .62, M); dew(x + .5, r); hoof(s, m.hoof, x + .7, 57.9, r * .72); return [x + .7, 57.9, r * .72]; };
  const legH = (M, x, y0, r) => { tube(s, [[x, y0], [x - 1.6, 49.4]], r * 1.15, r * .62, M); s.ell(x - 1.5, 49.8, r * .62, r * .58, M); tube(s, [[x - 1.5, 49.8], [x, 57]], r * .56, r * .6, M); dew(x + .2, r); hoof(s, m.hoof, x + .5, 57.9, r * .72); return [x + .5, 57.9, r * .72]; };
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
  if (w) { s.poly([[45, hy - 3.6], [44, hy - 9.6], [48.6, hy - 4.4]], m.ear); s.poly([[45.6, hy - 4.2], [45.2, hy - 7.6], [47.2, hy - 4.6]], m.inner); relight(s, m.ear, 44, hy - 8, 4, 6, { max: 3 }); fur(s, m.ear, 1, [43, hy - 10, 49, hy - 3], 1, 2); }
  else { s.poly([[45.2, hy - 4.6], [48.4, hy - 6.6], [53.4, hy - 3.4], [53, hy - .8], [49.4, hy - 2.2]], m.ear); F3.form(s, m.ear, 48.6, hy - 4.6, 4.6, 3, { spec: false, max: 3, reach: 1.2 }); F3.cast(s, m.ear, m.head, 1.4, .4); }
  F3.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const [x, y, r] of [f1, h1]) cleft(s, x + .2, y, r);
  fe(s, fx + 1.4, hy + 2.2, .42, .8, NOSE); stroke(s, w ? 52.6 : 52, hy + 4.9, fx - .8, hy + 4.6, LINE, .32);
  eye(s, w ? 51.2 : 51.4, w ? hy - 1.4 : hy + .4, { rx: .7, ry: .8, ink: w ? '#1a0c08' : undefined });
  if (w) stroke(s, 49.8, hy - 2.8, 52.6, hy - 2.4, '#1a1210', .3); else stroke(s, 50.4, hy - .6, 52.6, hy - .4, '#b8706a', .28); };
const pigFront = o => s => { const m = pigMats(s, o), w = o.wild, F3 = A.POLISH_3D, gx = 32, by = o.by, hy = o.hy, n = w ? .6 : 1, nh = w ? .78 : 1;
  /* the dewclaws either side above each hoof, seen from ahead */
  const dewF = ([x, y, r]) => { for (const d of [-1, 1]) s.ell(x + d * r * 1.05, y - 1.6, r * .32, r * .5, m.hoof); };
  /* the hind legs behind, then the body: a deep barrel seen end-on with the shoulders standing out */
  dewF(pillar(s, m.legB, m.hoof, gx - 9.4 * n, by + 3, 2.2, { lean: -.3, taper: .65 })); dewF(pillar(s, m.legB, m.hoof, gx + 9.4 * n, by + 3, 2.2, { lean: .3, taper: .65 }));
  s.ell(gx, by + 1, 13.4 * n, 9.4, m.fur); s.ell(gx, by + 3.4, 11 * n, 6.6, m.fur);
  if (w) s.ell(gx, by - 3, 12 * n, 10.2, m.fur); else { s.ell(gx - 7, by, 6.4, 8.6, m.fur); s.ell(gx + 7, by, 6.4, 8.6, m.fur); }
  soft(s, m.fur, gx - 4, by - 7, 17, 14, { max: 3 });
  F3.form(s, m.fur, gx - 1, by, 14.4 * n, 11, { spec: false, max: 3, hi: w ? .7 : .6 });
  if (w) { crest(s, m, gx - 4, gx + 4, x => 28.6 + Math.abs(x - gx) * .4, 4, 1.4); relight(s, m.bristle, gx - 3, 24, 10, 6, { max: 3 });
    fur(s, m.fur, 1, [16, by - 14, 48, by + 10], 1, 3); fur(s, m.fur, 3, [18, by - 12, 46, by + 4], .3, 8); }
  const f1 = pillar(s, m.leg, m.hoof, gx - 5.4 * (w ? .72 : 1), by + 4, 2.6, { lean: -.2, taper: .7 }), f2 = pillar(s, m.leg, m.hoof, gx + 5.4 * (w ? .72 : 1), by + 4, 2.6, { lean: .2, taper: .7 }); dewF(f1); dewF(f2);
  relight(s, m.leg, 28, by + 2, 14, 18, { max: 3 }); contact(s, m.leg, m.fur, 1); darkFar(s, m);
  F3.form(s, m.leg, f1[0] - .2, by + 10, 3, 8, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, f2[0] + .2, by + 10, 3, 8, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.fur, m.leg, 1.4, .3);
  /* the head: skull and jowls, the face coming at us to the round disc */
  /* the boar's ears small, erect and hairy, dark inside */
  if (w) for (const d of [-1, 1]) { s.poly([[gx + d * 2.6, hy - 4.2], [gx + d * 5.6, hy - 9], [gx + d * 5.8, hy - 2.8]], m.ear); s.poly([[gx + d * 3.4, hy - 4.2], [gx + d * 5.2, hy - 7.4], [gx + d * 5.2, hy - 3.6]], m.inner); }
  s.ell(gx, hy, 6.6 * nh, 6, m.head); s.ell(gx, hy + 3.6, 7 * nh, 4, m.head); s.ell(gx, hy + 3.4, 4.8 * nh, 3.6, m.head);
  F3.form(s, m.head, gx - .8, hy + 1, 7.6 * nh, 7.4, { spec: false, max: 3 });
  s.ell(gx, hy + 3, w ? 3 : 3.6, w ? 2.6 : 3.1, m.snout); F3.form(s, m.snout, gx - .4, hy + 2.6, w ? 3.4 : 4, w ? 3 : 3.4, { spec: .06, min: 2 });
  F3.socket(s, m.head, gx - 3.3 * nh, hy - .8, 1.2, 1.2); F3.socket(s, m.head, gx + 3.3 * nh, hy - .8, 1.2, 1.2);
  F3.cast(s, [m.head, m.snout], [m.fur, m.leg], 2, .4);
  if (w) { fur(s, m.head, 1, [gx - 6, hy - 6, gx + 6, hy + 2], 1, 2); fur(s, m.ear, 1, [gx - 7, hy - 10, gx + 7, hy - 2], 1, 2); for (const d of [-1, 1]) tube(s, [[gx + d * 3, hy + 6], [gx + d * 5, hy + 4.2], [gx + d * 4.8, hy + 1.6]], .95, .45, m.tusk); relight(s, m.tusk, gx - 4, hy + 2, 8, 4, { max: 4 }); }
  else for (const d of [-1, 1]) { s.poly([[gx + d * 2.6, hy - 5.6], [gx + d * 7, hy - 6.6], [gx + d * 9.4, hy - 2], [gx + d * 7.6, hy + 1.2], [gx + d * 4.8, hy - 1.8]], m.ear);
    F3.form(s, m.ear, gx + d * 6, hy - 3.4, 4.4, 4, { spec: false, max: d < 0 ? 3 : 2, reach: 1.2 }); }
  if (!w) F3.cast(s, m.ear, m.head, 1.2, .3);
  F3.bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const [x, y, r] of [f1, f2]) cleft(s, x, y, r);
  fe(s, gx - 1.2, hy + 3, .5, .8, NOSE); fe(s, gx + 1.2, hy + 3, .5, .8, NOSE); stroke(s, gx - 2.6, hy + 6.4, gx + 2.6, hy + 6.4, LINE, .3);
  eyes2(s, gx - 3.3 * nh, gx + 3.3 * nh, w ? hy - 1 : hy - .2, { rx: .7, ry: .8, ink: w ? '#1a0c08' : undefined });
  if (w) for (const d of [-1, 1]) stroke(s, gx + d * 1.6, hy - 2.4, gx + d * 3.8, hy - 2, '#1a1210', .3); };
for (const [id, o] of Object.entries(PIGS)) own(id, pigFront(o), pigSide(o));

/* =============================== BEARS =============================== */
/* after the brown bear exemplar: the black bear smaller, without the hump, a straight face, big round ears and a tan
   muzzle; the polar bear long in the neck and body, its small head with a Roman nose, the hindquarters high, the
   paws broad, cream fur with cool blue shadows and a black nose */
const BEARS = {
  /* no hump: the rump as high as the shoulders, a straight face, taller pointed ears set higher, short dark claws */
  black_bear: { fur: ['#2a2628', { lo: .3, hi: .3 }], leg: '#221e20', muz: '#b08a62', ear: '#1a1618', claw: ['#4a4040', 1],
    H: 29, L: 53, xr: 5.4, sh: .95, rh: 1, hy: .7, hL: 10.6, neck: 0, face: 'straight', ears: { r: 2.4, tall: true, x: .4, y: .4 }, wide: .7, headW: .32 },
  /* the shoulders low and the rump high, a long neck carrying a small narrow head low, the Roman nose, small ears
     low and far back, big broad forefeet, short black claws */
  polar_bear: { fur: ['#f2ead4', { lo: .32, cool: '#4a5a80' }], leg: ['#e8dec4', { lo: .32, cool: '#4a5a80' }], muz: '#f2ead4', ear: '#d8ccb0', claw: ['#3a3434', 1], polar: true,
    H: 30, L: 55, xr: 4.4, sh: .88, rh: 1, hy: .62, hL: 9.6, neck: 1, face: 'roman', ears: { r: 1.7, x: .42, y: .28 }, foot: 1.25, wide: .7, headW: .27, sleek: true }
};
const bearMats = (s, o) => mats(s, { fur: o.fur, head: o.fur, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, muz: o.muz, ear: o.ear });
const BLACKB = A.POLISH_BEAR(BEARS.black_bear, s => bearMats(s, BEARS.black_bear)), POLARB = A.POLISH_BEAR(BEARS.polar_bear, s => bearMats(s, BEARS.polar_bear));
own('black_bear', BLACKB.front, BLACKB.side);
own('polar_bear', POLARB.front, POLARB.side, { big: true });

/* =============================== DOGS =============================== */
/* wolf-built hunters on slender legs: a deep chest, a tucked waist, the head with pointed ears and a long muzzle,
   a brush tail; the ice wolf pale and frosted with ice-blue eyes and frost at the ruff and paws, the lava hound
   sooty with molten cracks in its hide and ember eyes */
const DOGS = {
  icewolf: { fur: ['#d8ecf6', { lo: .34, cool: '#3a5a8a' }], dark: '#8aaabd', belly: '#ffffff', leg: '#c8dcea', eye: '#4ad0ff', frost: '#e8faff', crack: null, brush: true },
  hound: { fur: ['#3a2c2a', { lo: .3 }], dark: '#241a1a', belly: '#4a3a36', leg: '#2e2222', eye: '#ffb04a', crack: '#ff8a3a', core: '#ffe08a', mane: true }
};
const dogMats = (s, o) => mats(s, { fur: o.fur, head: o.fur, dark: o.dark, belly: o.belly, leg: o.leg, legB: Array.isArray(o.leg) ? o.leg[0] : o.leg, inner: o.crack ? '#5a2a20' : '#d8a8a8' });
const cracks = (s, o, segs) => { if (!o.crack) return; for (const [x0, y0, x1, y1] of segs) { stroke(s, x0, y0, x1, y1, o.crack, .5); stroke(s, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, o.core, .25); } };
/* side on the canid skeleton (docs/anatomy/mammals.md, Dogs): a trunk about 1.1 times the height, the chest deep and
   keeled to the elbow at half the height, the belly rising to a tucked waist, the withers a touch above the croup;
   digitigrade legs: the forearm straight down to the wrist, the pastern sloping to a big paw; the hind leg from the
   stifle back to a clear hock, then straight down; the neck up at 35 degrees from the front of the chest, the tail
   hanging from the end of the croup */
const DOG_SK = { icewolf: { H: 25, T: 1.12, eF: .52, cF: .2, fF: .07, hF: .28, sF: .55, cr: .97, xs: 38, r: 1.9, hl: 9.4, muz: .82, et: 6.6 },
  hound: { H: 26, T: 1.16, eF: .5, cF: .2, fF: .07, hF: .28, sF: .56, cr: .96, xs: 39, r: 1.7, hl: 10, muz: 1, et: 8.6 } };
const dogPose = o => { const k = DOG_SK[o.id], S = sk(k), na = 35 * Math.PI / 180, NL = .36 * S.H, W0 = [S.xs - 2.2, S.yw + 1.6], P = [W0[0] + Math.cos(na) * NL, W0[1] - Math.sin(na) * NL];
  return { k, S, P, hx: P[0] + 1.6, hy: P[1] + 1.2 }; };
const paw = (s, M, x, g, r) => { s.ell(x + r * .5, g - r * .55, r * 1.25, r * .62, M); return [x + r * .5, g - .2, r]; };
const dogSide = o => s => { const m = dogMats(s, o), { k, S, P, hx, hy } = dogPose(o), { H, Lt, xs, xb, yw, yc, ye, ys, yh, yk, g } = S, r = k.r, hl = k.hl;
  const cy = (yw + ye) / 2, ry = (ye - yw) / 2, fx = xs - Lt * .12, sx = xb + Lt * .3, kx = xb + Lt * .1, Fo = 2.4, lo = { toe: .5, slant: r * .2 };
  /* far legs in shadow, a step forward */
  foreJ(s, m.legB, null, S, fx + Fo, ye - 1, r * .9, lo); paw(s, m.legB, fx + Fo + r * .5, g, r * .9);
  hindJ(s, m.legB, null, S, sx + Fo, ys, kx + Fo, r * .9, Object.assign({ back: [xb + Fo + .6, yc + 4], dew: false }, lo)); paw(s, m.legB, kx + Fo + r * .7, g, r * .9);
  /* the tail from the end of the croup: the ice wolf's thick brush hanging with a dark tip, the hound's long and thin, carried low */
  if (o.brush) { tube(s, [[xb + 1.2, yc + 1.4], [xb - 1.2, yc + 5], [xb - 2.4, yc + 10], [xb - 2, yh + 1]], 2.4, 1.9, m.fur); s.ell(xb - 2.2, yh + 1.6, 1.9, 2.4, m.dark); }
  else tube(s, [[xb + 1, yc + .6], [xb - 3, yc + 4], [xb - 5, yc + 10], [xb - 4.4, yh + 1.4]], 1.1, .55, m.fur);
  /* the body: the deep keeled chest, the shoulder, the loin rising to the tucked waist, the haunch */
  s.ell(xs - Lt * .3, cy + .8, Lt * .32, ry + .4, m.fur); s.ell(xs - Lt * .14, cy, Lt * .2, ry, m.fur);
  s.ell(xb + Lt * .42, yw + ry * .62, Lt * .3, ry * .58, m.fur); s.ell(xb + Lt * .18, (yc + ys) / 2 + .6, Lt * .2, (ys - yc) / 2 + .8, m.fur);
  s.poly([[xb + Lt * .2, yc], [xs - Lt * .3, yw + .2], [xs - Lt * .15, yw], [xs - Lt * .1, cy], [xb + Lt * .2, cy]], m.fur);
  /* near legs, tops under the thigh and the arm */
  const f1 = foreJ(s, m.leg, null, S, fx, ye - 1, r, Object.assign({ up: m.fur }, lo)), p1 = paw(s, m.leg, f1[0] - r * .2, g, r);
  hindJ(s, m.leg, null, S, sx, ys, kx, r, Object.assign({ up: m.fur, back: [xb + .2, yc + 3.4], dew: false }, lo)); const p2 = paw(s, m.leg, kx + r * .7, g, r);
  tube(s, [[xb + Lt * .2, yc + ry * .62 + .3], [sx, ys - 1]], ry * .62, r * 1.4, m.fur); tube(s, [[xs - 1, cy], [fx - .2, ye - .4]], r * 1.7, r * 1.2, m.fur);
  /* the ice wolf's winter trousers on the thigh */
  if (o.brush) { s.poly([[sx - 3.4, ys - 2], [sx + 2, ys], [kx + 2, yh - 3.4], [kx - 1.4, yh - 1.4], [xb - .4, yc + 6]], m.fur); fur(s, m.fur, 1, [xb - 2, ys - 4, sx + 3, yh], 1.2, 4); }
  soft(s, m.fur, xb + Lt * .35, yw - 6, Lt * .8, H * .6, o.brush ? { max: 4, min: 2 } : { max: 3 });
  swap(s, m.fur, m.belly, (x, y) => y > cy + ry * .45 && x > xs - Lt * .55 && x < xs); swap(s, m.fur, m.dark, (x, y) => y < yw + 2 && x > xb + Lt * .3 && x < xs - Lt * .2);
  fur(s, m.fur, 1, [xb - 6, yw - 4, xs + 4, ye + 4], .7, 3);
  relight(s, m.leg, xb, ye - 4, Lt, 22, { max: 3 }); contact(s, m.leg, [m.fur, m.belly], 1);
  grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1)));
  /* the neck from the front of the chest, the ruff (the ice wolf's full), the head and its muzzle */
  tube(s, [[xs - 1.2, cy + ry * .2], [(xs + P[0]) / 2, (cy + P[1]) / 2], P], ry * .8, 3.4, m.fur);
  if (o.brush) { s.ell(P[0] - 1.6, P[1] + 6, 3.8, 5.4, m.fur); fur(s, m.fur, 1, [P[0] - 8, P[1] + 1, P[0] + 3, cy + 6], 1.2, 5); }
  else if (o.mane) for (let i = 0; i < 6; i++) { const t = i / 5, x = xb + Lt * .4 + t * (P[0] - 1 - xb - Lt * .4), y = yw - .4 + (P[1] - yw) * Math.max(0, t - .6) * 2.4; s.poly([[x - 1.2, y + 1.4], [x - .3, y - 2.2 - hash(i, 2)], [x + 1.2, y + 1.2]], m.dark); }
  const q = hl / 9.6, M = k.muz, ear = [[hx - 1.8 * q, hy - 2.6 * q], [hx - 2.2 * q, hy - k.et * q], [hx + .8 * q, hy - 3.4 * q]];
  s.poly(ear, m.head); s.poly([[hx - 1.4 * q, hy - 3.2 * q], [hx - 1.6 * q, hy - (k.et - 1.8) * q], [hx - .2 * q, hy - 3.6 * q]], m.inner);
  s.ell(hx, hy, 4 * q, 3.6 * q, m.head); tube(s, [[hx + q, hy + .6 * q], [hx + 4 * M * q, hy + 1.8 * q], [hx + 6.8 * M * q, hy + 2.6 * q]], 2.6 * q, 1.7 * q, m.head);
  s.ell(hx + 3.6 * M * q, hy + 3.6 * q, 3 * M * q, 1.4 * q, m.belly);
  if (o.brush) s.ell(hx - 1.6 * q, hy + 2.4 * q, 2.6 * q, 2.4 * q, m.fur);
  relight(s, m.head, hx - 1, hy - 2, 10, 8, { max: 4 }); contact(s, m.head, m.fur, 1);
  s.outline();
  for (const [x, , rr] of [p1, p2]) { stroke(s, x + rr * .6, g - .8, x + rr * .9, g, LINE, .3); stroke(s, x - rr * .1, g - .8, x + rr * .1, g, LINE, .3); }
  const nx = hx + 7.2 * M * q; fe(s, nx, hy + 2.4 * q, .9, .8, NOSE); stroke(s, hx + 3 * q, hy + 4 * q, nx - .6, hy + 4 * q, LINE, .35); if (!o.brush) fe(s, hx + 5 * M * q, hy + 4.4 * q, .4, .7, '#f0e6d0');
  fe(s, hx + 1.8 * q, hy - .8 * q, 1, .7, o.eye); fe(s, hx + 2 * q, hy - .8 * q, .4, .5, '#101018'); stroke(s, hx + .4 * q, hy - 2 * q, hx + 3.4 * q, hy - 1.4 * q, LINE, .35);
  if (o.frost) { for (const [x, y] of [[P[0] - 2, cy + 3], [P[0] - 4, cy + 2], [xb - 3, yh + 2.4], [p1[0], g - 3], [p2[0], g - 3]]) stroke(s, x, y, x, y + 1.8, o.frost, .3); fe(s, nx + 2, hy + 1.4, .6, .6, o.frost); fe(s, nx + 3.2, hy + .4, .45, .45, o.frost); }
  /* the lava runs along the muscle lines: the shoulder blade, the ribs, the thigh */
  cracks(s, o, [[xs - Lt * .22, yw + 2, xs - Lt * .08, cy + 2], [xs - Lt * .08, cy + 2, fx, ye - 1], [xs - Lt * .5, cy - 1, xs - Lt * .36, ye - 1], [xs - Lt * .62, cy - 1.6, xs - Lt * .5, ye - 2.6],
    [xb + Lt * .14, yc + 2, sx - 1, ys - 1], [sx - 1, ys - 1, kx + .6, yh - 1], [P[0] - 3, P[1] + 4, P[0] - 1, cy]]);
  if (o.crack) { fe(s, xb - 4.4, yh + 1.6, .9, .9, o.crack); fe(s, xb - 4.4, yh + 1.4, .45, .45, o.core); } };
/* front (owner, 12 Dec 2026: the same standing pose as the side, not sitting): the head at the side's height with its
   ears, the deep chest under the ruff, the forelegs straight, the hind legs behind and a little wider, the belly
   receding between them; the ice wolf's hanging brush seen through the gap under the belly (the hound's raised whip
   tail stands straight up behind its head, so from the front the head hides it) */
const dogFront = o => s => { const m = dogMats(s, o), gx = 32, { k, S, hy } = dogPose(o), { yk, g } = S, F3 = A.POLISH_3D;
  /* the hind legs and haunches behind, in shadow */
  for (const d of [-1, 1]) { tube(s, [[gx + d * 6.6, 42], [gx + d * 7.4, 50], [gx + d * 7, 56.6]], 2.4, 1.3, m.legB); s.ell(gx + d * 7.2, g - .9, 2.2, 1.2, m.legB); }
  s.ell(gx, 42.6, 8.2, 4.4, m.legB);
  if (o.brush) { tube(s, [[gx, 43], [gx + .4, 47], [gx + .2, 50]], 2.2, 1.6, m.fur); s.ell(gx + .2, 50.6, 1.9, 2.4, m.dark); }
  /* the chest, deep and narrow, the shoulders either side */
  /* the ice wolf thick-coated and heavy in the ruff, the hound lean */
  const cw = o.brush ? 9.2 : 7.6, sx = o.brush ? 6 : 4.8;
  s.ell(gx, 38.6, cw, 7.4, m.fur); s.ell(gx - sx, 37.4, 3.6, 5.4, m.fur); s.ell(gx + sx, 37.4, 3.6, 5.4, m.fur);
  soft(s, m.fur, gx - 3, 33, 12, 11, { max: 3 });
  const f1 = 28.2, f2 = 35.8;
  /* forelegs: elbows in under the chest, the wrist a knob, the pastern down to a big paw turned a touch out */
  for (const x of [f1, f2]) { const d = x < gx ? -1 : 1; tube(s, [[x, 42], [x, yk]], 2.1, 1.5, m.leg); s.ell(x, yk, 1.6, 1.5, m.leg); tube(s, [[x, yk], [x + d * .4, g - 1.6]], 1.3, 1.3, m.leg); s.ell(x + d * .5, g - .9, 2.4, 1.4, m.leg); }
  relight(s, m.leg, 28, 42, 14, 18, { max: 3 }); contact(s, m.leg, [m.fur, m.belly], 1);
  grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1)));
  /* the ruff under the head, the ears and the head with its muzzle coming at us */
  s.ell(gx, hy + 6.6, o.brush ? 7.6 : 5.6, o.brush ? 5.8 : 5, m.fur);
  const et = k.et * k.hl / 9.6;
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
  for (const x of [f1, f2]) { const px = x + (x < gx ? -.5 : .5); stroke(s, px - .7, g - .6, px - .7, g + .2, LINE, .3); stroke(s, px + .7, g - .6, px + .7, g + .2, LINE, .3); }
  fe(s, gx, hy + 5.4, 1.3, .85, NOSE); fe(s, gx - .5, hy + 5.1, .4, .25, NOSE_L); stroke(s, gx, hy + 6.3, gx, hy + 7.2, LINE, .3);
  if (!o.brush) for (const d of [-1, 1]) fe(s, gx + d * 1.6, hy + 7.4, .35, .6, '#f0e6d0');
  for (const d of [-1, 1]) { fe(s, gx + d * 2.6, hy - .8, 1, .7, o.eye); fe(s, gx + d * 2.6, hy - .8, .4, .5, '#101018'); stroke(s, gx + d * 1.2, hy - 2.2, gx + d * 3.8, hy - 1.8, LINE, .35); }
  if (o.frost) { for (const [x, y] of [[gx - 4, hy + 11], [gx + 3, hy + 11.6], [f1, 56], [f2, 56], [gx + .2, 52.4]]) stroke(s, x, y, x, y + 1.8, o.frost, .3); fe(s, gx - 2, hy + 9.6, .6, .6, o.frost); fe(s, gx - 3.4, hy + 10.4, .45, .45, o.frost); }
  cracks(s, o, [[25, 35, 28, 39], [28, 39, 27.4, 43], [38.4, 34.6, 40, 38.4], [40, 38.4, 39.4, 42], [gx - 3.6, hy - 3, gx - 2, hy], [f1, 48, f1 + .4, 52], [f2, 49, f2 + .4, 53]]);
  };
for (const [id, o] of Object.entries(DOGS)) { o.id = id; own(id, dogFront(o), dogSide(o)); }

/* =============================== SEALS =============================== */
/* hauled out on the shore, long and low (docs/anatomy/mammals.md, Seals: about three times as long as they stand):
   the grey seal a long gentle arch with the chest lifted, its long flat-topped Roman snout with no stop, big dark eyes
   set back, short foreflippers under the chest and the hind flippers trailing; the walrus bulky in front, propped on
   its foreflippers with the hind flippers turned forward under it, a small square head, the whisker pad and the
   tusks growing straight down and a little back from the upper jaw; the elephant seal huge in the chest and scarred,
   its small head carrying the proboscis over the open mouth, short paddle flippers at the base of the chest */
const SEALS = {
  seal: { hide: '#8a8e96', dark: '#5a5e68', belly: '#c8c8cc', flip: '#5a5a62', spots: '#4a4c56' },
  walrus: { hide: ['#b88a6e', { lo: .32 }], dark: '#8a6250', belly: '#c89a7e', flip: '#8a6250', tusk: ['#f2ead4', { lo: .3 }], bristle: '#e8d8b8', wrinkles: true },
  elephant_seal: { hide: ['#8a7462', { lo: .34 }], dark: '#64523f', belly: '#a08470', flip: '#4a3a2e', scar: '#d0a898', trunk: true, mouth: '#6a2a2a' }
};
const sealMats = (s, o) => mats(s, { hide: o.hide, dark: o.dark, belly: o.belly, flip: o.flip, tusk: o.tusk || '#ffffff', bristle: o.bristle || o.belly, scar: o.scar || o.belly, spot: o.spots || o.dark,
  nose: [o.dark, { hi: .34, gl: .6 }], gape: ['#6a2228', { hi: .3 }] });
/* old fight scars on the elephant seal's chest: short pale nicks, a few crossed */
const scars = (s, o, x0, y0, x1, y1, seed) => { for (let i = 0; i < 6; i++) { const x = x0 + hash(i, seed) * (x1 - x0), y = y0 + hash(i, seed + 4) * (y1 - y0), a = hash(i, seed + 8) - .5; stroke(s, x - 1.4, y - a * 2, x + 1.4, y + a * 2, o.scar, .3); } };
/* the head's centre in both views, so the front holds it at the side's height */
const SEAL_HY = { seal: 42.2, walrus: 41.8, elephant_seal: 42.8 };
const sealSide = o => s => { const m = sealMats(s, o), id = o.id, hy = SEAL_HY[id];
  if (id === 'seal') {
    /* the hind flippers trailing, fanned; the long arched body; the chest lifted in a curve to the neck and head */
    s.poly([[8, 51], [1.6, 48.4], [.8, 52], [3, 55], [8, 55]], m.flip); s.poly([[8, 53.4], [2.4, 56], [4.4, 58.6], [9.6, 57.4]], m.flip); s.edges(m.flip);
    s.ell(27, 50.8, 20, 7, m.hide); s.ell(44, 49.6, 8.4, 8, m.hide); tube(s, [[46, 47], [50.6, hy + 1.4]], 5.4, 4.2, m.hide);
    /* the head: a long flat-topped snout running straight on from the forehead, no stop, the Roman curve over the nose */
    s.ell(53, hy, 3.8, 3.4, m.hide); tube(s, [[54, hy + .2], [58.4, hy + .8], [61.4, hy + 1.8]], 3, 2, m.hide); s.ell(57.4, hy - .5, 3.6, 1.6, m.hide);
    soft(s, m.hide, 32, 40, 30, 16, { max: 3 }); swap(s, m.hide, m.belly, (x, y) => y > 55 - Math.max(0, x - 34) * .3 && x > 10);
    paint(s, m.hide, m.spot, 1, (px, py) => hash(Math.round(px / 2.2), Math.round(py / 2)) > .8, [8, 38, 60, 58]);
    /* the short foreflipper out of the lower chest, about a third of the way back */
    tube(s, [[43, 53.4], [45.6, 56.4], [48.4, 57.6]], 2.2, 1.3, m.flip); relight(s, m.flip, 40, 50, 12, 10, { max: 3 });
    s.outline();
    for (const x of [45.4, 46.8, 48.2]) stroke(s, x, 58.4, x + .8, 59, LINE, .25);
    fe(s, 61.6, hy + 1.6, .5, .8, NOSE); eye(s, 53.4, hy - .6, { rx: 1.2, ry: 1.3 }); stroke(s, 57, hy + 3.4, 60.6, hy + 3, LINE, .3);
    for (const [a, b] of [[hy + 2.4, -1], [hy + 3.2, 0], [hy + 3.9, 1]]) stroke(s, 58.4, a, 62.6, a + b * 1.1, '#e8e8f0', .2);
    return; }
  if (id === 'walrus') {
    /* the hind flippers turned forward under the rear, the long body, the huge chest and neck propped on the foreflippers */
    s.ell(21, 50.4, 18, 7.2, m.hide); s.poly([[8, 55], [19, 56.4], [19.6, 58.6], [7.4, 58.6]], m.flip);
    s.ell(40, 47.6, 12, 10.2, m.hide); s.ell(49.6, hy + 1.6, 6, 6, m.hide);
    /* the small, square head, the whisker pad below it */
    s.ell(52.6, hy, 4.6, 4.2, m.hide); s.ell(56.8, hy + 2.6, 3.6, 3, m.hide);
    soft(s, m.hide, 30, 36, 30, 20, { max: 3 }); swap(s, m.hide, m.belly, (x, y) => y > 55.4 - (x - 22) * .08);
    if (o.wrinkles) for (let i = 0; i < 9; i++) { const x = 30 + i * 2.6; paint(s, m.hide, m.dark, 1, (px, py) => Math.abs(px - x - Math.sin(py * .5 + i) * .8) < .32 && py > 40 + i * .3 && py < 55, [x - 2, 36, x + 2, 57]); }
    tube(s, [[42, 51], [44.6, 55], [46.6, 57.4]], 3.4, 2.4, m.flip); s.ell(47.6, 57.8, 3.4, 1.4, m.flip); relight(s, m.flip, 40, 50, 12, 10, { max: 3 });
    s.ell(57, hy + 2.8, 3.4, 2.6, m.bristle); paint(s, m.bristle, m.bristle, 1, (px, py) => Math.round(px * 2 + py) % 3 === 0, [53, hy, 61, hy + 6]);
    /* the tusks, upper canines: straight down from the upper jaw, a gentle curve back toward the chest */
    tube(s, [[55.6, hy + 4.6], [55.2, hy + 9], [54.2, hy + 13.4]], 1.1, .6, m.tusk); relight(s, m.tusk, 53, hy + 4, 3, 10, { max: 4 });
    s.outline();
    for (const x of [47, 48.6, 50.2]) stroke(s, x, 58.4, x + .8, 59, LINE, .25);
    fe(s, 60.2, hy + 1, .5, .5, NOSE); eye(s, 52.4, hy - 1.2, { rx: .6, ry: .7 }); stroke(s, 51, hy - 2.6, 53.4, hy - 2.4, '#5a3a2a', .3);
    return; }
  /* elephant seal: the long body low, the huge scarred chest, the small head with the proboscis hanging over the mouth */
  s.poly([[7, 51], [.8, 48.6], [.8, 54], [3.4, 57.4], [8, 56]], m.flip); s.edges(m.flip);
  s.ell(25, 52, 21, 6.2, m.hide); s.ell(44, 48.2, 10, 9.8, m.hide); s.ell(50.4, hy + 1, 5, 5.2, m.hide);
  soft(s, m.hide, 30, 36, 30, 20, { max: 3 }); swap(s, m.hide, m.belly, (x, y) => y > 55.6 - Math.max(0, x - 30) * .14);
  fur(s, m.hide, 1, [6, 38, 52, 57], .4, 3);
  /* the short paddle foreflipper at the base of the chest */
  tube(s, [[44, 54], [46.4, 56.6], [48.6, 57.4]], 2.6, 1.6, m.flip); s.ell(49, 57.8, 2.4, 1.2, m.flip); relight(s, m.flip, 42, 52, 10, 8, { max: 3 });
  /* the head: the snout, the open mouth under it with the lower jaw, and the proboscis from the brow hanging past the mouth */
  s.ell(54.4, hy, 4.2, 3.2, m.hide); s.ell(54.4, hy + 5.4, 3.4, 1.6, m.hide); soft(s, m.hide, 30, 36, 30, 20, { max: 3 });
  s.poly([[51.6, hy + 2], [58.4, hy + 1.6], [57.6, hy + 4.6], [52.6, hy + 4.8]], m.gape); relight(s, m.gape, 52, hy + 1, 6, 4, { max: 2 });
  tube(s, [[52.6, hy - 3.4], [57, hy - 3.2], [60.2, hy - 1], [61.2, hy + 2.2], [60.6, hy + 5]], 2.5, 1.9, m.nose); soft(s, m.nose, 56, hy - 4, 7, 6);
  contact(s, m.nose, m.hide, 1);
  s.outline();
  for (const x of [47.4, 48.8, 50.2]) stroke(s, x, 58.4, x + .8, 59, LINE, .25);
  scars(s, o, 38, 41, 48, 52, 3);
  fe(s, 56.8, hy + 3.8, .45, .9, '#f0e6d0'); fe(s, 54, hy + 4.2, 1.4, .55, '#b8505a'); fe(s, 60.8, hy + 4.8, .6, .5, NOSE);
  eye(s, 51.4, hy - 2, { rx: 1.1, ry: 1.2 }); };
/* front, the same pose: the long body runs away from us behind the lifted chest, so from the front it is its own
   round end, low and no wider than the chest; the head at the side's height; the foreflippers at the chest's base */
const sealFront = o => s => { const m = sealMats(s, o), id = o.id, gx = 32, F3 = A.POLISH_3D, hy = SEAL_HY[id];
  if (id === 'seal') {
    s.ell(gx, 51.2, 10.4, 6.8, m.hide); s.ell(gx, 49.6, 8.4, 8, m.hide); tube(s, [[gx, 47], [gx, hy + 2]], 5.4, 4.2, m.hide); s.ell(gx, hy, 4.6, 3.6, m.hide); s.ell(gx, hy + 2.4, 3, 2.2, m.hide);
    soft(s, m.hide, gx - 4, hy - 2, 14, 16, { max: 3 });
    F3.form(s, m.hide, gx - 1, 50, 9, 8.6, { spec: false, max: 3, clip: (px, py) => py > hy + 4 }); F3.form(s, m.hide, gx - .8, hy + .2, 5, 4.2, { spec: false, max: 3, clip: (px, py) => py <= hy + 4 });
    F3.form(s, m.hide, gx - .3, hy + 2.4, 3.2, 2.2, { spec: .06, reach: 1, min: 2 }); F3.socket(s, m.hide, gx - 2.6, hy - .8, 1.5, 1.4); F3.socket(s, m.hide, gx + 2.6, hy - .8, 1.5, 1.4);
    swap(s, m.hide, m.belly, (x, y) => y > 51 && Math.abs(x - gx) < 5.6 - (y - 51) * .3);
    paint(s, m.hide, m.spot, 1, (px, py) => hash(Math.round(px / 2.2), Math.round(py / 2)) > .8, [18, 36, 46, 58]);
    for (const d of [-1, 1]) tube(s, [[gx + d * 6.4, 53], [gx + d * 9, 56.2], [gx + d * 10.6, 57.6]], 2.2, 1.3, m.flip);
    relight(s, m.flip, gx - 6, 52, 16, 8, { max: 3 }); F3.bounce(s, [m.hide, m.belly, m.flip]);
    s.outline();
    for (const d of [-1, 1]) for (const x of [9.6, 10.8, 11.8]) stroke(s, gx + d * x, 58.3, gx + d * (x + .6), 59, LINE, .25);
    /* nostrils parallel slits */
    fe(s, gx - .8, hy + 2.2, .35, .7, NOSE); fe(s, gx + .8, hy + 2.2, .35, .7, NOSE); stroke(s, gx - 1.4, hy + 4, gx + 1.4, hy + 4, LINE, .28);
    eyes2(s, gx - 2.6, gx + 2.6, hy - .8, { rx: 1.2, ry: 1.3 });
    for (const d of [-1, 1]) for (const a of [-.6, .4]) stroke(s, gx + d * 2.4, hy + 3 + a, gx + d * 6.4, hy + 2.4 + a * 2, '#e8e8f0', .2);
    return; }
  if (id === 'walrus') {
    s.ell(gx, 52.6, 13, 5.4, m.hide); s.ell(gx, 47.6, 13.4, 10, m.hide); s.ell(gx, hy + 1, 6.6, 5.4, m.hide);
    soft(s, m.hide, gx - 4, 38, 18, 18, { max: 3 });
    F3.form(s, m.hide, gx - 1, 48, 13.6, 10.6, { spec: false, max: 3, clip: (px, py) => py > hy + 3 }); F3.form(s, m.hide, gx - .8, hy + .6, 7, 5.6, { spec: false, max: 3, clip: (px, py) => py <= hy + 3 });
    F3.socket(s, m.hide, gx - 3.6, hy - 1.2, 1.4, 1.3); F3.socket(s, m.hide, gx + 3.6, hy - 1.2, 1.4, 1.3);
    swap(s, m.hide, m.belly, (x, y) => y > 54.6);
    if (o.wrinkles) for (let i = 0; i < 5; i++) { const y = hy + 6 + i * 2.2; paint(s, m.hide, m.dark, 1, (px, py) => Math.abs(py - y - Math.sin(px * .5 + i) * .7) < .3 && Math.abs(px - gx) > 5, [14, y - 2, 50, y + 2]); }
    for (const d of [-1, 1]) { tube(s, [[gx + d * 9.4, 51], [gx + d * 11.6, 55], [gx + d * 13, 57.4]], 3.2, 2.4, m.flip); s.ell(gx + d * 13.6, 57.8, 3.2, 1.4, m.flip); }
    relight(s, m.flip, gx - 8, 50, 18, 10, { max: 3 });
    /* the whisker pad wider than the eyes, the tusks parallel below it */
    s.ell(gx - 2.8, hy + 2.8, 3.4, 2.6, m.bristle); s.ell(gx + 2.8, hy + 2.8, 3.4, 2.6, m.bristle); paint(s, m.bristle, m.bristle, 1, (px, py) => Math.round(px * 2 + py) % 3 === 0, [gx - 7, hy, gx + 7, hy + 6]);
    for (const d of [-1, 1]) tube(s, [[gx + d * 2, hy + 4.6], [gx + d * 2.1, hy + 9], [gx + d * 1.8, hy + 13.4]], 1.1, .6, m.tusk);
    relight(s, m.tusk, gx - 3, hy + 4, 6, 10, { max: 4 });
    F3.form(s, m.bristle, gx - .6, hy + 2.6, 6.6, 3, { spec: .05, min: 2 }); F3.cast(s, m.bristle, m.hide, 1.8, .3); F3.form(s, m.tusk, gx + 2.2, hy + 9, 1.6, 6, { spec: false, max: 3, reach: 1.2, clip: px => px > gx }); F3.bounce(s, [m.hide, m.belly, m.flip]);
    s.outline();
    for (const d of [-1, 1]) for (const x of [12.6, 14.2, 15.6]) stroke(s, gx + d * x, 58.4, gx + d * (x + .6), 59, LINE, .25);
    fe(s, gx - 1.3, hy + .4, .5, .5, NOSE); fe(s, gx + 1.3, hy + .4, .5, .5, NOSE); eyes2(s, gx - 3.6, gx + 3.6, hy - 1.2, { rx: .6, ry: .7 });
    for (const d of [-1, 1]) stroke(s, gx + d * 2.4, hy - 2.6, gx + d * 4.8, hy - 2.4, '#5a3a2a', .3);
    return; }
  /* the elephant seal: the broad scarred chest, the small head at the side's height, the proboscis hanging in the
     middle over the open mouth, the short flippers splayed at the base of the chest */
  s.ell(gx, 53.4, 13.4, 4.8, m.hide); s.ell(gx, 48.4, 13, 9.6, m.hide); s.ell(gx, hy + .6, 6, 4.4, m.hide);
  soft(s, m.hide, gx - 4, 38, 18, 18, { max: 3 });
  F3.form(s, m.hide, gx - 1, 49, 13.6, 10.4, { spec: false, max: 3, clip: (px, py) => py > hy + 3 }); F3.form(s, m.hide, gx - .8, hy + .6, 6.4, 4.8, { spec: false, max: 3, clip: (px, py) => py <= hy + 3 });
  swap(s, m.hide, m.belly, (x, y) => y > 55);
  fur(s, m.hide, 1, [14, 36, 50, 58], .4, 3);
  for (const d of [-1, 1]) { tube(s, [[gx + d * 9.4, 54], [gx + d * 11.4, 56.8]], 2.6, 1.8, m.flip); s.ell(gx + d * 12.2, 57.8, 2.6, 1.2, m.flip); }
  relight(s, m.flip, gx - 8, 52, 18, 8, { max: 3 });
  s.ell(gx, hy + 5.2, 4, 1.6, m.hide);
  s.ell(gx, hy + 3.4, 3.8, 1.8, m.gape); relight(s, m.gape, gx - 1, hy + 2.8, 4, 3, { max: 2 });
  tube(s, [[gx, hy - 3], [gx, hy + 1], [gx + .2, hy + 4]], 2.4, 2.1, m.nose); s.ell(gx + .2, hy + 4.6, 2.3, 1.6, m.nose); soft(s, m.nose, gx - 1.4, hy - 2, 4, 7); contact(s, m.nose, m.hide, 1);
  F3.form(s, m.nose, gx - .6, hy + 1, 3, 4.8, { spec: .06 }); F3.cast(s, m.nose, [m.hide, m.gape], 1.4, .3); F3.socket(s, m.hide, gx - 3.8, hy - 1.6, 1.6, 1.5); F3.socket(s, m.hide, gx + 3.8, hy - 1.6, 1.6, 1.5); F3.bounce(s, [m.hide, m.belly, m.flip]);
  s.outline();
  for (const d of [-1, 1]) for (const x of [11.2, 12.6, 13.8]) stroke(s, gx + d * x, 58.4, gx + d * (x + .6), 59, LINE, .25);
  scars(s, o, gx - 9, 45, gx + 9, 53, 5);
  fe(s, gx - 2.6, hy + 3.8, .4, .8, '#f0e6d0'); fe(s, gx + 2.6, hy + 3.8, .4, .8, '#f0e6d0'); fe(s, gx - .8, hy + 5.2, .5, .5, NOSE); fe(s, gx + 1.2, hy + 5.2, .5, .5, NOSE);
  eyes2(s, gx - 3.8, gx + 3.8, hy - 1.6, { rx: 1.1, ry: 1.2 }); };
for (const [id, o] of Object.entries(SEALS)) { o.id = id; own(id, sealFront(o), sealSide(o), { big: id === 'elephant_seal' }); }
})();
