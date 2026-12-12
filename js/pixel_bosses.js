/* Idlewick pixel art: the bosses at 64 x 64 (owner, 28 Nov 2026: "larger, detailed sprites like Old Tusk"), and the
   larger versions of the mini-bosses and tower bosses. Everything is original and drawn in code.
   The eight bosses are drawn here in materials (five-step ramps, cool shadows, warm lights), with sphere-lit masses for
   muscle, bellies and armour, edge light on flat shapes, then the selective outline and the face on top. The eight
   tower bosses have their own 64 x 64 drawings too (28 Nov 2026); mini-bosses keep their own 32 x 32 designs, redrawn
   at twice the detail (pixelart.js atScale).
   The small (32 x 32) sprite stays the one every list, card and field-guide row uses; the large one is for boxes of 128
   px and more (the combat stage, the field guide's big picture), always at a whole-number scale. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A) return;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * k));
const ramp = (base, o = {}) => { const cool = o.cool || '#1a1838', warm = o.warm || '#fff2c8'; return [mix(base, '#100c22', .74), mix(base, cool, .34), base, mix(base, warm, .28), mix(base, warm, .56)]; };
/* a canvas of materials and light steps (0 outline, 1 shadow, 2 base, 3 light, 4 highlight).
   Fine detail (owner, 5 Dec 2026; js/pixelart.js atScale): made inside atScale(k), the painter keeps its logical size
   (w x h, the coordinates every drawing uses) and works on a grid K times finer (W x H). Ellipses, polygons, lines,
   bevels, edge light and the outline are rasterised on the fine grid (one fine pixel of outline, as on the 64 x 64
   items); set, dot and fix fill K x K blocks, so eyes and painted marks keep their designed size. Helpers that walk
   the grid use s.K, s.W, s.H, s.gf (fine read) and s.at(X, Y) (a fine pixel's logical coordinates). K = 1 is the
   original painter, pixel for pixel. The result's .big is the fine drawing (A.toCanvas draws it). */
class P {
  constructor(w, h) { const K = this.K = Math.max(1, Math.round(A.scaleNow ? A.scaleNow() : 1)); this.w = w; this.h = h; this.W = w * K; this.H = h * K;
    this.m = new Array(this.W * this.H).fill(null); this.l = new Array(this.W * this.H).fill(2); this.mats = []; this.fixed = new Map();
    if (K > 1) { const self = this; this.big = { w: this.W, h: this.H, render: () => self.renderFine() }; } }
  mat(base, o) { this.mats.push(Array.isArray(base) ? base : ramp(base, o)); return this.mats.length - 1; }
  sf(X, Y, m, l) { if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return; const i = Y * this.W + X; this.m[i] = m; this.l[i] = l; this.fixed.delete(i); }
  gf(X, Y) { if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return null; return this.m[Y * this.W + X]; }
  at(X, Y) { return [Math.floor(X / this.K), Math.floor(Y / this.K)]; }
  set(x, y, m, l = 2) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const K = this.K; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.sf(x * K + i, y * K + j, m, l); }
  get(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; return this.m[y * this.K * this.W + x * this.K]; }
  fix(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const K = this.K;
    for (let j = 0; j < K; j++) for (let q = 0; q < K; q++) { const i = (y * K + j) * this.W + x * K + q; if (this.m[i] == null) this.m[i] = -1; this.fixed.set(i, c); } }
  ff(X, Y, c) { if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return; const i = Y * this.W + X; if (this.m[i] == null) this.m[i] = -1; this.fixed.set(i, c); }
  ell(cx, cy, rx, ry, m, o = {}) { const K = this.K; for (let Y = Math.floor((cy - ry) * K); Y <= Math.ceil((cy + ry) * K); Y++) for (let X = Math.floor((cx - rx) * K); X <= Math.ceil((cx + rx) * K); X++) {
    const nx = ((X + .5) / K - cx) / rx, ny = ((Y + .5) / K - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue; this.sf(X, Y, m, o.flat != null ? o.flat : A.sphere(nx, ny)); } }
  rect(x, y, w, h, m, o = {}) { const K = this.K; x = Math.round(x) * K; y = Math.round(y) * K; w = Math.round(w * K); h = Math.round(h * K);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let lv = o.flat != null ? o.flat : 2; if (o.flat == null) { if (j === 0 || i === 0) lv = 3; if (j === h - 1 || i === w - 1) lv = 1; } this.sf(x + i, y + j, m, lv); } }
  poly(pts, m, o = {}) { const K = this.K, Pt = pts.map(([a, b]) => [a * K, b * K]), xs = Pt.map(p => p[0]), ys = Pt.map(p => p[1]); const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    const n = Pt.length, PX = Pt.map(p => p[0]), PY = Pt.map(p => p[1]), lv = o.flat != null ? o.flat : 2;
    for (let y = y0; y <= y1; y++) { const yc = y + .5; for (let x = x0; x <= x1; x++) { let inside = false; for (let i = 0, j = n - 1; i < n; j = i++) { const xi = PX[i], yi = PY[i], xj = PX[j], yj = PY[j]; if ((yi > yc) !== (yj > yc) && x + .5 < (xj - xi) * (yc - yi) / (yj - yi) + xi) inside = !inside; }
      if (inside) this.sf(x, y, m, lv); } } }
  /* a one-pixel stroke: K fine pixels wide, placed on the fine grid so diagonals step finely */
  line(x0, y0, x1, y1, m, lv = 2) { const K = this.K; if (K === 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, lv); return; }
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K; for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * K), Y = Math.round((y0 + (y1 - y0) * i / n) * K); for (let j = 0; j < K; j++) for (let q = 0; q < K; q++) this.sf(X + q, Y + j, m, lv); } }
  thick(x0, y0, x1, y1, m, w = 2) { const K = this.K, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K;
    for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * K), Y = Math.round((y0 + (y1 - y0) * i / n) * K); for (let a = 0; a < w * K; a++) for (let j = 0; j < K; j++) this.sf(X + a, Y + j, m, a === 0 ? 3 : a === w * K - 1 ? 1 : 2); } }
  dot(x, y, m, lv) { this.set(x, y, m, lv); }
  /* edge light for flat shapes: lit where open to the top left, shaded where open to the bottom right (one fine pixel) */
  edges(m) { for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { if (this.gf(x, y) !== m) continue; const i = y * this.W + x;
    if (this.gf(x, y - 1) !== m || this.gf(x - 1, y) !== m) this.l[i] = Math.max(this.l[i], 3); if (this.gf(x, y + 1) !== m || this.gf(x + 1, y) !== m) this.l[i] = Math.min(this.l[i], 1); } }
  /* the outline: every empty fine pixel touching a shape takes the darkest colour of what it touches */
  outline() { const add = []; for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { if (this.gf(x, y) != null) continue; const n = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => this.gf(x + a, y + b)).filter(v => v != null && v >= 0);
    if (n.length) add.push([x, y, n[0]]); } for (const [x, y, m] of add) { this.m[y * this.W + x] = m; this.l[y * this.W + x] = 0; } }
  renderFine() { const out = new Array(this.W * this.H).fill(null); for (let i = 0; i < out.length; i++) { if (this.fixed.has(i)) out[i] = this.fixed.get(i); else if (this.m[i] != null && this.m[i] >= 0) out[i] = this.mats[this.m[i]][this.l[i]]; } return out; }
  /* at K = 1 the drawing itself; at K > 1 each logical pixel's top-left fine pixel (the fine drawing is .big) */
  render() { const f = this.renderFine(); if (this.K === 1) return f; const out = new Array(this.w * this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) out[y * this.w + x] = f[y * this.K * this.W + x * this.K]; return out; }
}
/* walk every fine pixel of material m: f(x, y, light) in logical coordinates, returning a new light step or null */
const grainOf = (s, m, f) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (s.m[i] !== m) continue; const v = f(Math.floor(X / K), Math.floor(Y / K), s.l[i], (X + .5) / K - .5, (Y + .5) / K - .5); if (v != null) s.l[i] = v; } }; /* the last two: the fine pixel's own position, for lighting */
A.bossGrain = grainOf;
/* the fine finish (owner, 5 Dec 2026, one pixel size): what set, dot, fix and hand-placed rows paint fills whole
   K x K blocks, so eyes, teeth, studs and painted marks would still step in old-size stairs on a fine drawing. After
   the drawing is done, every one-colour block is looked at against the edges of its four neighbours and its corners are
   cut along the fine grid (EPX's rule, carried to any K: where the blocks above and to the left share a colour the
   block's top-left corner takes it on a 45-degree line, and so on), so stairs of blocks become fine diagonals; other
   convex corners (a lone eye, a glint, a stud, a tooth) are rounded off a little at K 3 and up. It only moves colours between neighbours: no new colour,
   palette or silhouette, and K = 1 (cards, menus, the 1x drawings) is untouched, pixel for pixel. */
const smoothFine = (src, W, H, K) => { if (!(K > 1)) return src; const out = src.slice(), bw = Math.floor(W / K), bh = Math.floor(H / K), half = K / 2, dotR = K / 4, U = {};
  const at = (X, Y) => (X < 0 || Y < 0 || X >= W || Y >= H) ? null : src[Y * W + X];
  /* one colour along a run of K fine pixels, or U when it is mixed */
  const run = (X, Y, dx, dy) => { const v = at(X, Y); for (let i = 1; i < K; i++) if (at(X + dx * i, Y + dy * i) !== v) return U; return v; };
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { const X0 = bx * K, Y0 = by * K, c = src[Y0 * W + X0]; let one = true;
    for (let j = 0; j < K && one; j++) for (let i = 0; i < K; i++) if (src[(Y0 + j) * W + X0 + i] !== c) { one = false; break; }
    if (!one) continue;
    const n = run(X0, Y0 - 1, 1, 0), s = run(X0, Y0 + K, 1, 0), w = run(X0 - 1, Y0, 0, 1), e = run(X0 + K, Y0, 0, 1);
    const cut = (v, f) => { for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) if (f(i, j)) out[(Y0 + j) * W + X0 + i] = v; };
    /* each corner: a full 45-degree cut where EPX takes it, else (K 3 and up) a small round-off of a convex corner */
    const corner = (a, b, o1, o2, f) => { if (a === U || a !== b || a === c) return; cut(a, (i, j) => f(i, j) < (a !== o1 && b !== o2 ? half : K >= 3 ? dotR : 0)); };
    corner(n, w, e, s, (i, j) => i + j); corner(n, e, w, s, (i, j) => (K - 1 - i) + j);
    corner(s, w, e, n, (i, j) => i + (K - 1 - j)); corner(s, e, w, n, (i, j) => (K - 1 - i) + (K - 1 - j)); }
  return out; };
/* finish a drawing: a painter's fine drawing (s.big, its own K) or a fine sprite of blocks K (floors drawn at 2x) */
const finishFine = (s, K) => { if (!s) return s; const own = s.big && s.K > 1, t = own ? s.big : (K > 1 && s.render && s.w ? s : null), k = own ? s.K : K;
  if (!t || t.finished) return s; const r = t.render; t.render = o => smoothFine(r.call(t, o), t.w, t.h, k); t.finished = true; return s; };
A.fineSmooth = smoothFine; A.fineFinish = finishFine;
/* walk the fine pixels of the logical box [x0, x1) x [y0, y1): f(px, py, X, Y) with (px, py) the fine pixel's centre in
   logical coordinates, for shapes painted pixel by pixel (helmets, halos, plates) so they rasterise on the fine grid */
const fineEach = (s, x0, y0, x1, y1, f) => { const K = s.K || 1; for (let Y = Math.floor(y0 * K); Y < Math.ceil(y1 * K); Y++) for (let X = Math.floor(x0 * K); X < Math.ceil(x1 * K); X++) f((X + .5) / K, (Y + .5) / K, X, Y); };
A.fineEach = fineEach;
const ink = s => s.mat(['#120a0a', '#120a0a', '#120a0a', '#fff', '#fff']);

/* ---------- form light (owner, 6 Dec 2026: "Don't leave anything weak ... front on some animals need to look a little
   more 3d too using clever lighting"): one light from the top left and a little toward the viewer, each volume lit on
   its own, plane changes in steps, a core shadow to the lower right and a cool reflected edge one step up from it, so
   a form turns away instead of ending flat; occlusion in the darkest steps where parts meet. They walk the fine grid
   (s.K, s.W, s.m, s.l), so they work on every painter: the bosses' 64 x 64, the hand creatures' 32 x 32 and the
   polished panes (whose K is per design unit). A.FORM, shared with pixel_minibosses.js and pixel_hand_1.js. */
const FORM_T = [[.9, 4], [.46, 3], [.02, 2]];
const formStep = (v, ck, o) => { let st = 1; for (const [th, k] of FORM_T) if (v > th + .03 || (v > th - .03 && ck)) { st = k; break; } if (o.max) st = Math.min(st, o.max); if (o.min) st = Math.max(st, o.min); return st; };
const fineBox = (s, x0, y0, x1, y1, f) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h;
  for (let Y = Math.max(0, Math.floor(y0 * K)); Y < Math.min(H, Math.ceil(y1 * K)); Y++) for (let X = Math.max(0, Math.floor(x0 * K)); X < Math.min(W, Math.ceil(x1 * K)); X++) f(X, Y, Y * W + X, (X + .5) / K, (Y + .5) / K); };
const own = (s, ms) => { const set = new Set([].concat(ms)); return i => set.has(s.m[i]) && s.l[i] > 0 && !s.fixed.has(i); };
/* vol: light one volume, the pixels of materials ms inside the ellipse (cx, cy, rx, ry) (o.pad wider), as a sphere lit
   from the top left and toward us: highlight at the upper left, light over the near face, base, then the core shadow;
   o.max / o.min clamp the step, o.lift moves the whole volume nearer the light (a near part) or away (a far one) */
const vol = (s, ms, cx, cy, rx, ry, o = {}) => { const ok = own(s, ms), pad = o.pad || 1.1, lift = o.lift || 0;
  fineBox(s, cx - rx * pad, cy - ry * pad, cx + rx * pad, cy + ry * pad, (X, Y, i, px, py) => { if (!ok(i)) return; let nx = (px - cx) / rx, ny = (py - cy) / ry; const d = Math.hypot(nx, ny); if (d > pad) return; if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), v = (nx * -.55 + ny * -.7) * .8 + nz * .45 + lift; s.l[i] = formStep(v, (X + Y) % 2, o); }); };
/* cyl: an upright (or o.flat-lying) cylinder between columns x0 and x1: light on the left third, shadow on the right */
const cyl = (s, ms, x0, x1, y0, y1, o = {}) => { const ok = own(s, ms), c = (x0 + x1) / 2, r = (x1 - x0) / 2;
  fineBox(s, x0 - .5, y0, x1 + .5, y1, (X, Y, i, px) => { if (!ok(i)) return; const nx = Math.max(-.97, Math.min(.97, (px - c) / r)), v = nx * -.62 + Math.sqrt(1 - nx * nx) * .45 + (o.lift || 0); s.l[i] = formStep(v, (X + Y) % 2, o); }); };
/* cast: an occlusion or cast shadow, pixels of ms inside the ellipse sink to step lv at most (1 shadow, 0 a crease) */
const cast = (s, ms, cx, cy, rx, ry, lv = 1) => { const ok = own(s, ms); fineBox(s, cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, i, px, py) => { if (!ok(i)) return; const nx = (px - cx) / rx, ny = (py - cy) / ry; if (nx * nx + ny * ny <= 1) s.l[i] = Math.min(s.l[i], lv); }); };
/* bounce: the reflected edge, shadowed pixels (step 1) of ms (all materials when null) on the lower-right rim of the
   silhouette, or against o.against, rise one step, o.w fine pixels deep (about a design pixel), above o.floor only */
const bounce = (s, ms, o = {}) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h; if (K < 2 && !o.any) return; const set = ms ? new Set([].concat(ms)) : null, ag = o.against ? new Set([].concat(o.against)) : null,
    w = o.w || Math.max(1, Math.round(K / 2.6)), floor = (o.floor != null ? o.floor : (s.h || 64) - 3.4) * K, hit = [];
  const edge = (X, Y) => { if (X >= W || Y >= H) return true; const g = s.m[Y * W + X]; return g == null || (ag && ag.has(g)); };
  for (let Y = 0; Y < Math.min(H, floor); Y++) for (let X = 0; X < W; X++) { const i = Y * W + X, m = s.m[i]; if (m == null || m < 0 || s.l[i] !== 1 || s.fixed.has(i) || (set && !set.has(m))) continue;
    for (let d = 1; d <= w; d++) if (edge(X + d, Y) || edge(X, Y + d) || edge(X + d, Y + d)) { hit.push(i); break; } }
  for (const i of hit) s.l[i] = 2; };
/* top: a top plane a step lighter, the pixels of ms open to empty space above, o.d fine pixels deep */
const top = (s, ms, o = {}) => { const K = s.K || 1, W = s.W || s.w, ok = own(s, ms), d = o.d || Math.max(1, Math.round(K / 2)), hit = [];
  for (let i = W; i < s.m.length; i++) { if (!ok(i)) continue; for (let k = 1; k <= d; k++) { const j = i - k * W; if (j < 0 || s.m[j] == null) { hit.push(i); break; } } }
  for (const i of hit) s.l[i] = Math.min(o.max || 4, s.l[i] + 1); };
/* fixed-colour marks on the fine grid: dab an ellipse; gaze an eye in a socket (a glowing or dark iris with a bright
   catch-light up and to the left, the light's side), at any detail */
const dab = (s, cx, cy, rx, ry, c) => fineBox(s, cx - rx - .5, cy - ry - .5, cx + rx + .5, cy + ry + .5, (X, Y, i, px, py) => { const nx = (px - cx) / rx, ny = (py - cy) / ry; if (nx * nx + ny * ny <= 1) s.ff(X, Y, c); });
const gaze = (s, cx, cy, o = {}) => { const rx = o.rx || .9, ry = o.ry || 1.2, K = s.K || 1; if (o.white) dab(s, cx, cy, rx + .6, ry + .4, o.white);
  dab(s, cx, cy, rx, ry, o.col || '#1e1418'); if (o.core) dab(s, cx + rx * .15, cy + ry * .25, rx * .55, ry * .55, o.core);
  const r = Math.max(.42 / K + .05, rx * .4); if (K * rx >= 1.2) dab(s, cx - rx * .35, cy - ry * .45, r, r, o.light || '#ffffff'); else s.ff(Math.floor((cx - .3) * K), Math.floor((cy - .4) * K), o.light || '#ffffff'); };
/* a stroke of fixed colour w logical pixels thick (brows, mouths, seams, claws) */
const ink2 = (s, x0, y0, x1, y1, c, w = .5) => fineBox(s, Math.min(x0, x1) - w - 1, Math.min(y0, y1) - w - 1, Math.max(x0, x1) + w + 1, Math.max(y0, y1) + w + 1, (X, Y, i, px, py) => {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)); if (Math.hypot(px - x0 - dx * t, py - y0 - dy * t) <= Math.max(w, .5 / (s.K || 1))) s.ff(X, Y, c); });
A.FORM = { vol, cyl, cast, bounce, top, fineBox, dab, gaze, ink: ink2 };

/* ================= Old Tusk, the Boar King, front on (owner, 12 Dec 2026: a four-legged giant wild boar, about 2.2 m to
   the top of the mane; docs/anatomy/hoofed.md oldtusk; his profile is in js/pixel_boss_profiles.js). A boar is narrow
   from the front (the body about 0.4 H wide, pressed flat for pushing through cover): the head carried low covers the
   chest, an inverted wedge from the brow to the snout disc, the tusks curling out and up its widest point; the bristle
   crest rises behind the head, the shield of the shoulders either side; the forelegs drop straight from the points of
   the shoulder, the carpi a touch closer than the hooves; the hind hooves show behind, set a little wider. The old
   crown is the battered circlet caught on his right tusk. */
const oldtusk = () => { const F = A.FORM, s = new P(64, 64), hide = s.mat('#7e5e48', { cool: '#1a1030', warm: '#ffe0b0' }), far = s.mat('#54402f', { cool: '#1a1030' }), mane = s.mat('#33241e'), shield = s.mat('#5e4434', { cool: '#1a1030' }),
    snout = s.mat('#9a6a5e'), tusk = s.mat('#f0e6d0'), hoof = s.mat('#2e221c'), sock = s.mat('#46342a'), gold = s.mat('#e8b440');
  /* the hind feet behind, a little wider; the barrel bulging out behind the shoulders */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 7, 50], [32 + d * 7.4, 56.8]], 1.9, 1.6, far); s.ell(32 + d * 7.6 - .9, 58.4, 1.2, 1.4, hoof); s.ell(32 + d * 7.6 + .9, 58.4, 1.2, 1.4, hoof); }
  s.ell(32, 42, 8.8, 7.4, far); s.ell(32, 40, 7.6, 9, shield);
  /* the bristle crest seen end on, rising behind the head between the shoulders */
  s.poly([[25.6, 31], [26, 26.6], [27.6, 28], [28.2, 24.4], [29.8, 26.8], [30.8, 22.8], [32, 26.4], [33.4, 23], [34.2, 26.8], [35.8, 24.2], [36.4, 28], [38, 26.4], [38.4, 31]], mane);
  /* the shield over the shoulders, either side of the head */
  for (const d of [-1, 1]) s.ell(32 + d * 5.8, 37, 4.4, 7.6, shield);
  /* the forelegs: straight columns from the points of the shoulder, the carpi a touch in, four toes on two hooves */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5.6, 42], [32 + d * 4.6, 52.8]], 2.9, 2.4, hide); tube(s, [[32 + d * 4.6, 52.4], [32 + d * 4.8, 56.8]], 2, 1.8, sock);
    s.ell(32 + d * 4.8 - 1, 58.4, 1.25, 1.4, hoof); s.ell(32 + d * 4.8 + 1, 58.4, 1.25, 1.4, hoof); }
  /* the head: the brow wide between the ears, narrowing to the snout disc, heavy jowls either side with bristle tufts */
  for (const d of [-1, 1]) s.poly([[32 + d * 4.6, 37.6], [32 + d * 8.4, 41], [32 + d * 6.6, 41.6], [32 + d * 8, 44.6], [32 + d * 5.6, 44], [32 + d * 6.4, 46.6], [32 + d * 3.8, 45]], mane);
  s.poly([[26.8, 28.6], [37.2, 28.6], [38, 33.4], [37, 39], [35.4, 45.4], [33.6, 49.6], [30.4, 49.6], [28.6, 45.4], [27, 39], [26, 33.4]], hide);
  s.ell(32, 49, 3.4, 2.7, snout);
  /* small erect ears at the corners of the brow */
  for (const d of [-1, 1]) { s.poly([[32 + d * 3.4, 29.4], [32 + d * 6.2, 23.4], [32 + d * 6.6, 29.8]], shield); s.poly([[32 + d * 4.4, 29], [32 + d * 5.8, 25.6], [32 + d * 6, 29.2]], snout, { flat: 1 }); }
  /* the tusks: the lower ones rising outside the lips, the upper ones curling out and up, notched */
  for (const d of [-1, 1]) { s.poly([[32 + d * 2.2, 51.4], [32 + d * 3.4, 48.6], [32 + d * 3, 51.8]], tusk); tube(s, [[32 + d * 3.4, 49.8], [32 + d * 6, 48], [32 + d * 7.6, 44.8], [32 + d * 7.2, 41.6]], 1.5, .55, tusk); }
  /* the old crown, a battered circlet slid down his right tusk */
  s.poly([[23.4, 45.2], [28.2, 46.2], [28, 47.8], [23.2, 46.8]], gold); for (const [x, y] of [[24, 45.2], [26, 45.6], [27.8, 46]]) s.poly([[x - .9, y + .2], [x, y - 2.1], [x + .9, y + .3]], gold);
  grain(s, hide, (x, y, l) => (l >= 2 && (x * 5 + y * 3) % 11 === 0 ? l - 1 : null)); grain(s, shield, (x, y, l) => (l >= 2 && (x * 3 + y) % 7 === 0 ? l - 1 : null));
  /* form: the head as a long volume pointing at us and down, lit from the top left; the snout nearest us; the shoulders
     either side; the head's shadow on the chest and the forelegs' tops, the barrel's on the hind legs */
  F.vol(s, hide, 31, 37, 7.6, 12, { pad: 1 }); F.vol(s, snout, 31.6, 48.4, 3.4, 2.7, { lift: .25 }); for (const d of [-1, 1]) F.vol(s, shield, 32 + d * 5.8 - .4, 36, 4.6, 7.6, { lift: -.1 });
  F.cast(s, hide, 32, 51, 8, 3); F.cast(s, far, 32, 49.6, 9, 2.4); F.cast(s, hide, 32, 30, 6, 1.4); F.cast(s, shield, 37.6, 42, 2.4, 6, 0);
  F.bounce(s, [hide, far, shield, mane, snout, sock]);
  s.outline();
  for (const d of [-1, 1]) { const x = 32 + d * 3.6; F.dab(s, x, 34, 1.5, 1.1, '#3a2018'); F.gaze(s, x, 34.1, { rx: .85, ry: .75, col: '#ff5a2a', core: '#ffb060', light: '#fff2c0' }); F.ink(s, x - d * 2, 32.2, x + d * 1.4, 33, '#2a1a12', .45); }
  F.dab(s, 30.8, 49.2, .55, .7, '#3a2018'); F.dab(s, 33.2, 49.2, .55, .7, '#3a2018'); F.dab(s, 31.2, 47.8, .9, .35, '#c89888');
  for (const d of [-1, 1]) for (const [x, y] of [[5, 48.6], [6.8, 46.6], [7.6, 44]]) F.ink(s, 32 + d * x - .5, y + .3, 32 + d * x + .5, y - .3, '#a89878', .22);
  F.ink(s, 26.2, 36.8, 28.4, 40.6, '#b89878', .25); F.dab(s, 25.8, 45.8, .55, .5, '#ff5a2a'); F.dab(s, 25.6, 45.6, .2, .2, '#fff2c0');
  return s; };

/* ================= Grubnash the Goblin Chief, front on (docs/anatomy/humanoids.md grubnash; his profile is in
   js/pixel_boss_profiles.js): a goblin's skull (the long nose, the long ears swept back under the helm, the underbite)
   on a brute's heavy body (Part 1.4) at about 2.6 heads: the trapezius rising to the jaw so the neck is hidden, the
   chest a barrel with the belly low over the belt, the hip joint at half the body below the chin, thigh and shank equal
   with the knee shown, columnar legs set wide with the feet outside the hips; his right arm hangs in front of the thigh
   to the knee, his left holds the club cocked at the shoulder. The pelt over his shoulders, the bone buckle, the kilt,
   the iron bracers and the horned helm are his. */
const grubnash = () => { const F = A.FORM, s = new P(64, 64), skin = s.mat('#6f9e4c'), dark = s.mat('#4a6e34'), belly = s.mat('#9ab86a'), kilt = s.mat('#7a4a2a'), belt = s.mat('#3a2618'),
    brace = s.mat('#8a94a2'), wood = s.mat('#6a4428'), stud = s.mat('#c8d0d8'), foot = s.mat('#3a2a1e'), pelt = s.mat('#8a7460'), bone = s.mat('#e8dcc0'), ear = s.mat('#7cae54'),
    helm = s.mat('#8a94a2'), horn = s.mat('#efe2c4'), tooth = s.mat('#f4ecd8'), wrap = s.mat('#7a6a50');
  /* the club, cocked at the shoulder in his left hand: a knotted haft, a studded head */
  tube(s, [[50.8, 30], [54.4, 8.6]], 1.35, 1.6, wood); s.poly([[50.4, 9.6], [53.2, 1.4], [59.6, .6], [61.4, 6.6], [57.6, 13.4], [52.6, 13.4]], wood); s.edges(wood);
  /* the legs: thigh and shank equal, the knee shown, columns to the ankle, short broad feet outside the hips; his
     weight on the left leg (the right knee a little bent and turned out) */
  tube(s, [[26, 42.6], [24.4, 50.4]], 4.6, 4, skin); tube(s, [[24.4, 50.4], [23.2, 56.8]], 3.9, 3.4, skin); s.ell(24.2, 50.2, 2.4, 1.8, skin);
  tube(s, [[38, 42.6], [39.2, 50.4]], 4.6, 4, skin); tube(s, [[39.2, 50.4], [40, 56.8]], 3.9, 3.4, skin); s.ell(39.2, 50.2, 2.4, 1.8, skin);
  for (const [x, d] of [[23.4, -1], [40, 1]]) { s.rect(x - 3.6, 53, 7.2, 3.4, wrap); s.ell(x + d * .8, 58.2, 5, 2.2, foot); }
  /* the body: a barrel chest under the trapezius, the belly heavy and low over the belt */
  s.ell(32, 34.4, 12.4, 9.4, skin); s.poly([[21.6, 25.4], [42.4, 25.4], [46, 29.6], [18, 29.6]], skin); s.ell(32, 39.4, 9.6, 5.8, belly);
  s.ell(19.4, 30.2, 4.8, 4.6, skin); s.ell(44.6, 30.2, 4.8, 4.6, skin);
  /* the kilt and the belt with its bone buckle */
  s.poly([[20.2, 43], [43.8, 43], [45, 48.8], [19, 48.8]], kilt); s.edges(kilt); for (let x = 23; x < 43; x += 4.4) s.line(x, 44, x - .4, 48.4, kilt, 1);
  s.rect(19.6, 40.6, 24.8, 3, belt); s.ell(32, 42, 3, 2.6, bone);
  /* the pelt over the shoulders, its tufts hanging on the chest */
  s.poly([[16, 26.6], [48, 26.6], [47.6, 30.6], [43, 29.6], [38, 31.6], [32, 30], [26, 31.6], [21, 29.6], [16.4, 30.6]], pelt); s.edges(pelt);
  /* his right arm hanging in front of the thigh, the fist at the knee; his left bent, the fist on the haft at the shoulder */
  tube(s, [[19.6, 30.6], [17.8, 38.8]], 4, 3.4, skin); tube(s, [[17.8, 38.8], [18.6, 46]], 3.6, 3.1, skin); s.ell(18.8, 48.2, 3.2, 3, dark); s.rect(15.2, 41.6, 7.2, 3.2, brace, { flat: 3 });
  tube(s, [[44.4, 30.6], [50, 36.6]], 4, 3.4, skin); tube(s, [[50, 36.6], [50.8, 30.4]], 3.6, 3.1, skin); s.ell(50.8, 28.6, 3.2, 3, dark); s.rect(47.2, 32.2, 7.4, 3, brace, { flat: 2 });
  /* the head: ears swept out and back under the helm, a heavy jaw, the long nose down the middle */
  s.poly([[23, 15.6], [7, 11], [10.4, 14.6], [23, 20.4]], ear); s.poly([[41, 15.6], [57, 11], [53.6, 14.6], [41, 20.4]], ear);
  s.ell(32, 16.8, 9.6, 8.2, skin); s.ell(32, 21, 7.4, 4.4, skin); s.poly([[30.8, 13.6], [33.2, 13.6], [34.2, 19.6], [32, 20.8], [29.8, 19.6]], ear);
  /* the helm: a riveted dome with a rim, horns curving up and out */
  A.fineEach(s, 21, 4, 43, 13, (px, py, X, Y) => { const nx = (px - 32) / 10.6, ny = (py - 12.4) / 7.6; if (nx * nx + ny * ny <= 1 && py <= 12.4) s.sf(X, Y, helm, A.sphere(nx, ny)); });
  s.rect(21, 11.4, 22, 2, helm); s.poly([[22, 9], [15, .4], [17.6, .2], [24.4, 6.6]], horn); s.poly([[42, 9], [49, .4], [46.4, .2], [39.6, 6.6]], horn);
  s.line(25, 24.6, 39, 24.6, s.mat('#2a1a10'), 2); s.poly([[26.4, 25.4], [27, 19.8], [28.8, 24.6]], tooth); s.poly([[37.6, 25.4], [37, 19.8], [35.2, 24.6]], tooth);
  /* form: the chin's shadow on the chest, creases where the arms and the belt meet the body, the belly nearest us, the
     bracers as metal bands, the knees lit as caps; the reflected edge on the shadow side */
  F.cast(s, [skin, pelt], 32, 25.6, 8.4, 2); F.cast(s, skin, 32, 40.6, 12, 1, 1); F.cast(s, skin, 23.8, 35, 1.6, 5); F.cast(s, skin, 40.4, 35, 1.6, 5);
  F.vol(s, belly, 30.4, 38.6, 9.6, 5.8, { lift: .12 }); F.vol(s, skin, 31, 33, 12, 8.6); F.cyl(s, brace, 15.2, 22.4, 41.6, 44.8); F.cyl(s, brace, 47.2, 54.6, 32.2, 35.2);
  F.vol(s, skin, 31.2, 15.6, 9.8, 8.8, { pad: 1 }); F.cast(s, skin, 32, 13.6, 9, 1.4); F.cast(s, skin, 32, 49, 14, 1.2);
  for (const x of [24.2, 39.2]) F.vol(s, skin, x - .4, 49.8, 2.6, 2, { lift: .2 });
  F.bounce(s, [skin, dark, belly, kilt, pelt, ear, wrap, foot]);
  s.outline();
  for (const [x, y] of [[54.4, 3.4], [58.4, 3], [55.4, 8.6], [59, 7.6], [52.4, 11]]) F.dab(s, x, y, .7, .7, '#c8d0d8');
  for (const x of [24, 30, 36, 40]) F.dab(s, x, 28.6, .5, .6, '#5a4a38');
  F.dab(s, 26.8, 16, 2.4, 1.6, '#2e4a22'); F.dab(s, 37.2, 16, 2.4, 1.6, '#2e4a22');
  F.gaze(s, 27, 16.1, { rx: 1.3, ry: 1.05, col: '#f6d24a', core: '#c89a20', light: '#fff8c0' }); F.gaze(s, 37, 16.1, { rx: 1.3, ry: 1.05, col: '#f6d24a', core: '#c89a20', light: '#fff8c0' });
  F.dab(s, 27.4, 16.5, .45, .55, '#140c08'); F.dab(s, 36.6, 16.5, .45, .55, '#140c08');
  F.ink(s, 24, 13.4, 29.4, 14.8, '#140c08', .55); F.ink(s, 40, 13.4, 34.6, 14.8, '#140c08', .55); F.dab(s, 31.2, 20.2, .5, .4, '#2e4a22'); F.dab(s, 32.8, 20.2, .5, .4, '#2e4a22');
  F.dab(s, 31.4, 41.6, .5, .55, '#2a1a10'); F.dab(s, 32.6, 41.6, .5, .55, '#2a1a10'); F.ink(s, 31.2, 43, 32.8, 43, '#2a1a10', .2);
  return s; };

/* ================= Frostmaw the Ice Troll, front on (docs/anatomy/humanoids.md troll and frostmaw, Part 1.4; his
   profile is in js/pixel_boss_profiles.js): a troll heavier than any, 3.9 m: the head small for the body and sunk
   between shoulders 1.8 heads wide, the trapezius up to the ears, the chest as deep as it is wide and the belly low, the
   hip joint at 0.45 of the body below the chin, columnar legs a little bent, short broad feet set wide; the arms long,
   the right hanging in front of the thigh to the knee, the left raising the ice-headed club. Frost-pale fur, a slate
   face, horns and tusks; ice crystals grow up and out from the shoulders. */
const frostmaw = () => { const F = A.FORM, s = new P(64, 64), fur = s.mat('#cfe4f0'), furD = s.mat('#a2bed0'), belly = s.mat('#e8f4fa'), face = s.mat('#6a8aa8'), horn = s.mat('#e8e0d0'), fang = s.mat('#ffffff'),
    ice = s.mat('#9ad8f4', { warm: '#ffffff' }), crys = s.mat('#a8e0f4', { warm: '#ffffff' }), haft = s.mat('#6a7a8a'), kilt = s.mat('#5a6a8a'), belt = s.mat('#3a4458'), brace = s.mat('#7ae0ff'), foot = s.mat('#6a8a9c');
  /* the club: a long haft, a head of ice crystal, raised in the left hand */
  tube(s, [[53.6, 26], [56.6, 9]], 1.3, 1.5, haft); s.poly([[51.6, 7.6], [53.6, 1.4], [57.6, -.4], [62.6, 2.4], [62.4, 8.4], [58, 12.6], [53.4, 11.4]], crys); s.edges(crys);
  /* ice growing up and out from the shoulders and the back, behind the arms */
  for (const [x, y, h, a] of [[14.6, 21, 8, -.5], [19.6, 17.6, 9, -.25], [24.4, 15.8, 6, -.1], [39.6, 15.8, 6, .1], [44.4, 17.6, 9, .25], [49.4, 21, 8, .5]]) s.poly([[x - 2.2, y + 3], [x - 1.4 + a * h, y - h + 1.4], [x + a * h, y - h], [x + 2.2, y + 3]], ice);
  /* the legs: short columns, thigh and shank equal, the knees a little bent, broad feet set outside the hips */
  for (const [x, d] of [[24.4, -1], [39.6, 1]]) { tube(s, [[x + d * 1.4, 43], [x, 51.2]], 5.6, 5, fur); tube(s, [[x, 51.2], [x + d * .6, 57]], 5, 4.6, fur); s.ell(x, 51, 2.8, 2, fur);
    s.ell(x + d * 1.2, 58.2, 6.4, 2.6, foot); for (const t of [-3, 0, 3]) s.ell(x + d * 1.2 + t, 59, 1.6, 1.1, foot); }
  /* the body: the barrel chest, the trapezius up to the ears, the belly heavy and low */
  s.ell(32, 30.6, 15.4, 10.4, fur); s.poly([[22, 18.4], [42, 18.4], [48, 24], [16, 24]], fur); s.ell(32, 39.4, 11.4, 6.6, belly);
  s.poly([[19.4, 43.4], [44.6, 43.4], [46, 49.4], [18, 49.4]], kilt); s.edges(kilt); for (let x = 22.6; x < 44; x += 4.6) s.line(x, 44.4, x - .4, 49, kilt, 1);
  s.rect(18.6, 41, 26.8, 3, belt);
  /* the arms: great shoulders, the right arm hanging to the knee, the left raised with the club */
  s.ell(16.6, 25.6, 6, 6, fur); tube(s, [[16, 27], [13.4, 37.4]], 5, 4.4, fur); tube(s, [[13.4, 37.4], [14, 46.6]], 4.6, 4, fur); s.rect(9.6, 41, 8.8, 3.2, brace, { flat: 3 }); s.ell(14.4, 49.6, 4, 3.6, furD);
  s.ell(47.4, 25.6, 6, 6, fur); tube(s, [[48, 26], [53.4, 34]], 5, 4.4, fur); tube(s, [[53.4, 34], [54, 26.6]], 4.6, 4, fur); s.rect(49.6, 28.4, 8.8, 3, brace, { flat: 2 }); s.ell(54, 24.4, 3.8, 3.6, furD);
  /* the head, small for the body and sunk low between the shoulders: horns, a slate face, tusks */
  s.poly([[24.6, 13], [15.6, 6], [15.4, 10.6], [23.6, 17.4]], horn); s.poly([[39.4, 13], [48.4, 6], [48.6, 10.6], [40.4, 17.4]], horn);
  s.ell(32, 15.6, 8.6, 7.8, fur); s.ell(32, 18.4, 6.4, 5.4, face); s.ell(32, 11.2, 6.6, 2.2, furD, { flat: 3 });
  s.poly([[27.4, 23.8], [28, 18.6], [29.8, 23.4]], fang); s.poly([[36.6, 23.8], [36, 18.6], [34.2, 23.4]], fang);
  grain(s, fur, (x, y, l) => (l >= 2 && (x * 3 + y * 5) % 9 === 0 ? l + 1 > 4 ? 3 : l + 1 : (x * 7 + y * 3) % 13 === 0 && l > 1 ? l - 1 : null));
  /* form: the head's shadow on the chest, the creases at the arms and the belt, the belly nearest us, the bracers as
     ice bands, the knees lit; the reflected edge */
  F.vol(s, fur, 31, 29, 15.6, 10.6); F.vol(s, belly, 30.4, 38.4, 11.4, 6.6, { lift: .1 }); F.vol(s, fur, 31.4, 14.6, 9, 8.6, { pad: 1 });
  F.vol(s, face, 31.2, 17.6, 6.4, 5.4, { lift: .1 }); F.cast(s, fur, 32, 24, 9, 2.2); F.cast(s, fur, 22.8, 32, 1.8, 6); F.cast(s, fur, 41.2, 32, 1.8, 6); F.cast(s, fur, 32, 49.8, 16, 1.4);
  F.cyl(s, brace, 9.6, 18.4, 41, 44.2); F.cyl(s, brace, 49.6, 58.4, 28.4, 31.4); for (const x of [24.4, 39.6]) F.vol(s, fur, x - .5, 50.6, 3, 2.2, { lift: .2 });
  F.bounce(s, [fur, furD, belly, face, kilt, foot, ice, crys]);
  s.outline();
  F.dab(s, 29.2, 16.6, 2.2, 1.5, '#3a5a7a'); F.dab(s, 34.8, 16.6, 2.2, 1.5, '#3a5a7a');
  F.gaze(s, 29.3, 16.7, { rx: 1.1, ry: .95, col: '#7ae8ff', core: '#3ab8e8', light: '#ffffff' }); F.gaze(s, 34.7, 16.7, { rx: 1.1, ry: .95, col: '#7ae8ff', core: '#3ab8e8', light: '#ffffff' });
  F.ink(s, 26.4, 14.2, 30.2, 15.4, '#0a1838', .55); F.ink(s, 37.6, 14.2, 33.8, 15.4, '#0a1838', .55); F.ink(s, 29, 22.4, 35, 22.4, '#1e2a3a', .45); F.dab(s, 31.2, 19.4, .5, .4, '#2a3a52'); F.dab(s, 32.8, 19.4, .5, .4, '#2a3a52');
  for (const [x, y] of [[55, 3], [59.6, 5.4], [56.4, 8.4]]) F.dab(s, x, y, .4, .4, '#ffffff');
  return s; };

/* ================= Captain Barnacle, front on (docs/anatomy/humanoids.md barnacle; his profile is in
   js/pixel_boss_profiles.js). A drowned harbour captain, a man of 1.9 m: about 2.5 heads, the body below the chin a real
   one scaled evenly: the hip joint at 61% of it, thigh and shank equal with the knee shown, the elbow at the waist, the
   wrist at the crotch, the fingertips at mid-thigh; shoulders a fifth broader than a man's under the coat, a real
   corner where the raised arm leaves them. His right leg in a sea boot, his left a wooden peg from the knee; the long
   coat flared over them, open over a sodden shirt; the cutlass raised in his left hand; a kelp beard tapering to the
   chest; barnacles crusted on the hat and the shoulders as cones with a slit top. */
const barnacle = () => { const F = A.FORM, s = new P(64, 64), skin = s.mat('#7ab8c0', { cool: '#142a48' }), coat = s.mat('#2a4a6a'), arm = s.mat('#2e5070'), coatD = s.mat('#1e3450'), lining = s.mat('#8a2e34'), shirt = s.mat('#d8d0b8', { cool: '#2a3a5a' }),
    hat = s.mat('#26324a'), gold = s.mat('#e6b84a'), kelp = s.mat('#3e7050'), kelpL = s.mat('#62965a'), boot = s.mat('#2e2422'), peg = s.mat('#9a6a42'), steel = s.mat('#6fc7d8', { warm: '#f4ffff' }), barn = s.mat('#e8e4d8'), belt = s.mat('#4a3020'), bone = s.mat('#efe2c4'), trews = s.mat('#3a3a48');
  /* the legs: his right in a sea boot to below the knee, his left a peg strapped on at the knee */
  tube(s, [[28.6, 38], [28.2, 47.4]], 3, 2.7, trews); tube(s, [[28.2, 47.4], [27.8, 54]], 2.6, 2.3, trews);
  tube(s, [[28.2, 50.6], [27.8, 57]], 3, 2.8, boot); s.ell(28.2, 50.4, 3.6, 1.4, boot); s.ell(27.2, 58.3, 4.6, 1.8, boot);
  tube(s, [[35.4, 38], [35.8, 47.4]], 3, 2.7, trews); s.ell(35.8, 48, 2.8, 2, peg); tube(s, [[35.8, 49], [36.2, 59.2]], 1.7, 1.2, peg); s.ell(35.9, 50.2, 2.1, .9, s.mat('#4a5058'));
  /* the shirt, and the long coat: two panels from the shoulders, open over it, flaring to a hem at the calf */
  s.poly([[28.4, 24.6], [35.6, 24.6], [35, 35], [29, 35]], shirt);
  s.poly([[22.6, 25.6], [30.6, 24.4], [29.8, 35.4], [28.4, 40], [25.6, 51.4], [18.4, 52.6], [20.6, 38]], coat);
  s.poly([[33.4, 24.4], [41.4, 25.6], [43.4, 38], [45.6, 52.6], [38.4, 51.4], [35.6, 40], [34.2, 35.4]], coat);
  s.poly([[28.8, 24.8], [26, 25.2], [29.4, 32.6]], lining); s.poly([[35.2, 24.8], [38, 25.2], [34.6, 32.6]], lining);
  s.poly([[21.8, 34.2], [42.2, 34.2], [42.4, 36.8], [21.6, 36.8]], belt); s.ell(32, 35.5, 2.2, 1.8, gold);
  /* his right arm hanging from the shoulder's corner, the elbow at the waist, the hand at mid-thigh */
  s.ell(23.6, 27.6, 3.6, 3.6, arm); tube(s, [[23.4, 28], [22.4, 34.2]], 2.9, 2.6, arm); tube(s, [[22.4, 34.2], [22.4, 38.8]], 2.7, 2.4, arm); s.ell(22.4, 39.4, 2.9, 1.3, gold); s.ell(22.6, 41.8, 2.2, 2.6, skin);
  /* his left arm raised from the shoulder's corner, the cutlass up and out */
  s.poly([[46.4, 12.2], [48.6, 11.6], [51.6, 5.4], [54.4, 1.4], [53.6, 5.6], [49.8, 12.8]], steel); s.edges(steel);
  s.ell(40.4, 27.6, 3.6, 3.6, arm); tube(s, [[40.6, 27.2], [45, 22]], 2.9, 2.6, arm); tube(s, [[45, 22], [46.6, 15.8]], 2.7, 2.4, arm); s.ell(46.6, 15.4, 2.8, 1.3, gold); s.ell(46.8, 13.4, 2.3, 2.2, skin);
  s.ell(47.2, 12, 3, 1.1, gold);
  /* barnacles crusted on the shoulders and the coat */
  for (const [x, y, r] of [[22, 25.6, 1.4], [24.6, 24.8, 1.1], [41.4, 25.4, 1.4], [39, 24.6, 1], [21.4, 44, 1.2], [43.4, 46.6, 1.3], [41.4, 31, 1.1]]) s.ell(x, y, r, r * 1.1, barn);
  /* the drowned head, the kelp beard tapering to the chest */
  s.ell(32, 15.8, 7.6, 8.2, skin); s.ell(24.6, 16.4, 1.3, 2, skin); s.ell(39.4, 16.4, 1.3, 2, skin);
  for (let i = 0; i < 7; i++) { const x = 27 + i * 1.66; tube(s, [[x, 20.4], [x - .5 + (i % 2), 25 + (i % 3)], [x + (i % 2 ? .7 : -.5), 28 + (i % 3) * 1.4 - Math.abs(i - 3) * .6]], 1.15, .35, i % 2 ? kelp : kelpL); }
  /* the tricorn: brim up at the sides, gold edging, a skull pin */
  s.poly([[19, 10.6], [45, 10.6], [43, 6.6], [39, 2.8], [32, 4.6], [25, 2.8], [21, 6.6]], hat); s.poly([[19.4, 9.6], [44.6, 9.6], [44, 11.2], [20, 11.2]], gold);
  s.ell(32, 6.6, 2.2, 2, bone); for (const [x, y, r] of [[23.4, 8, 1.1], [40.8, 7.4, 1.2], [42.6, 8.6, .9]]) s.ell(x, y, r, r * 1.1, barn);
  /* form: each volume lit on its own; occlusion under the hat, the beard and where the arms meet the coat */
  F.vol(s, coat, 31, 36, 14, 17, { lift: -.05 }); F.vol(s, shirt, 31, 29, 4, 7, { lift: .1 });
  F.vol(s, arm, 22, 33, 3.6, 9, { lift: .1 }); F.vol(s, arm, 43.4, 21, 4.6, 8, { lift: .1 });
  F.vol(s, skin, 31, 14.6, 8, 8.8); F.vol(s, hat, 31, 5, 13, 6); F.vol(s, boot, 27, 54, 4.6, 6); F.cyl(s, peg, 34.4, 38, 48, 60); F.cyl(s, trews, 25.6, 31, 38, 50); F.cyl(s, trews, 32.6, 38.4, 38, 48);
  F.vol(s, [kelp, kelpL], 31.4, 23, 6, 6, { max: 3 });
  for (const [x, y, r] of [[22, 25.6, 1.4], [24.6, 24.8, 1.1], [41.4, 25.4, 1.4], [39, 24.6, 1], [21.4, 44, 1.2], [43.4, 46.6, 1.3], [41.4, 31, 1.1], [23.4, 8, 1.1], [40.8, 7.4, 1.2]]) F.vol(s, barn, x, y, r, r * 1.1);
  F.cast(s, skin, 32, 11.6, 8, 1.4); F.cast(s, [shirt, lining], 32, 24.8, 6, 2); F.cast(s, coat, 26.6, 30, 1.4, 6); F.cast(s, coat, 37.4, 30, 1.4, 6); F.cast(s, trews, 32, 39, 6, 1.4);
  F.bounce(s, [coat, arm, coatD, skin, hat, boot, peg, trews]);
  s.outline();
  /* the face: glowing eyes in dark sockets under the brim, a grim mouth; the skull pin; the barnacles' slits; buttons */
  F.dab(s, 28.8, 15.4, 1.8, 1.7, '#1e4a54'); F.dab(s, 35.2, 15.4, 1.8, 1.7, '#1e4a54');
  F.gaze(s, 29, 15.6, { rx: 1, ry: 1.2, col: '#e8f070', core: '#c8d040', light: '#fffff0' }); F.gaze(s, 35, 15.6, { rx: 1, ry: 1.2, col: '#e8f070', core: '#c8d040', light: '#fffff0' });
  F.ink(s, 26.6, 13, 30.4, 13.8, '#163038', .5); F.ink(s, 37.4, 13, 33.6, 13.8, '#163038', .5); F.ink(s, 30.2, 19.4, 33.8, 19.2, '#163038', .4); F.dab(s, 32, 17.6, .7, .45, '#4a8a94');
  F.dab(s, 31.3, 6.4, .45, .5, '#2a1e18'); F.dab(s, 32.7, 6.4, .45, .5, '#2a1e18'); F.ink(s, 31.4, 7.6, 32.6, 7.6, '#2a1e18', .22);
  for (const [x, y] of [[22, 25.6], [41.4, 25.4], [21.4, 44], [43.4, 46.6], [41.4, 31], [40.8, 7.4], [23.4, 8]]) F.ink(s, x - .3, y - .3, x + .3, y - .3, '#a8a294', .15);
  for (const y of [27, 30.4, 33.6]) { F.dab(s, 28.6, y, .75, .75, '#e6b84a'); F.dab(s, 35.4, y, .75, .75, '#e6b84a'); }
  F.ink(s, 52.4, 3.8, 49.4, 10, '#e8ffff', .3);
  return s; };

/* ================= Morwenna the Bog Witch, front on (docs/anatomy/humanoids.md morwenna, Parts 1.5 and 1.6; her
   profile is in js/pixel_boss_profiles.js): an old fen woman, stooped, her head carried ahead of rounded shoulders,
   knees a little bent, feet set wide, her weight on the staff; about 2.5 heads under the hat, whose brim is 1.6 times
   her head's width and whose cone bends over at the tip. The robe hangs from the points of her shoulders and the mossy
   shawl over them, and falls in pipe folds to a ragged hem over pointed shoes; her right hand, long-fingered, holds a
   candle up, her left grips the staff with the green light in its roots. */
const morwenna = () => { const F = A.FORM, s = new P(64, 64), robe = s.mat('#4a3a6a'), robeD = s.mat('#33284a'), sleeve = s.mat('#52427a'), skin = s.mat('#a8c890', { cool: '#1a3020' }), hat = s.mat('#2e2640'), band = s.mat('#7a5a2a'), hair = s.mat('#4a4a46'),
    wood = s.mat('#5a4030'), orb = s.mat('#9be07a', { warm: '#f0fff0' }), moss = s.mat('#5f8a4a'), cand = s.mat('#efe2c4'), shawl = s.mat('#5a6a3a'), shoe = s.mat('#2a2230');
  /* the staff, its root claws round the orb */
  tube(s, [[49.6, 59.6], [50, 30], [50.4, 9]], 1.5, 1.2, wood); for (const [x, y] of [[46, 4], [55.4, 3.4], [54.6, 10.4], [46.6, 9.4]]) tube(s, [[50.4, 8.6], [x, y]], .8, .5, wood);
  s.ell(51, 6, 4.4, 4.4, orb);
  /* pointed shoes under the hem, set wide */
  s.poly([[24.6, 56.4], [28.6, 56.4], [28.2, 59.6], [22.4, 59.6]], shoe); s.poly([[33.4, 56.4], [37.4, 56.4], [39.6, 59.6], [33.8, 59.6]], shoe);
  /* the robe: hanging from the shoulders' points, falling in pipe folds to a ragged hem; the bent knees show as a fold */
  s.poly([[24, 29], [38, 29], [41.6, 40], [44.4, 57.4], [17.6, 57.4], [20.4, 40]], robe);
  for (let x = 18.4; x < 43.6; x += 4.2) s.poly([[x, 57.8], [x + 2, 53.6], [x + 4.2, 57.8]], robeD);
  for (const [x0, x1] of [[26, 24], [31, 31], [36, 38]]) s.line(x0, 40, x1, 55.6, robeD, 1); s.line(24.4, 48, 37.6, 48, robeD, 1);
  /* the mossy shawl over the rounded shoulders */
  s.ell(31, 30.4, 10, 4, shawl); for (const x of [23, 27, 31, 35, 39]) s.poly([[x - 1.8, 32.6], [x, 36.6], [x + 1.8, 32.6]], shawl);
  /* her right arm bent forward, the long fingers round a candle; her left on the staff at the chest */
  s.ell(23.2, 31.6, 4, 4.4, sleeve); tube(s, [[22.6, 33], [20.6, 38.6]], 3.2, 2.8, sleeve); tube(s, [[20.6, 38.6], [19.6, 43.4]], 2.8, 2.6, sleeve); s.ell(19.4, 45.2, 2.6, 2, skin);
  for (let i = 0; i < 4; i++) tube(s, [[17.4 + i * 1.4, 45.4], [16.6 + i * 1.6, 43]], .55, .4, skin);
  s.rect(17.6, 37.2, 3.6, 6, cand);
  s.ell(38.8, 31.6, 4, 4.4, sleeve); tube(s, [[39.4, 33], [43.4, 37.2]], 3.2, 2.8, sleeve); tube(s, [[43.4, 37.2], [47, 37.6]], 2.8, 2.6, sleeve); s.ell(48.8, 37.8, 2.4, 2.4, skin);
  for (const [x, y] of [[19, 57.8], [27, 58.6], [37, 58.4], [42, 57.4]]) s.ell(x, y, 2.4, 1.2, moss);
  /* the head, forward and low: long grey hair from under the hat, a long chin, a hooked nose */
  tube(s, [[23.6, 17], [22.4, 24], [23.4, 30]], 1.8, 1.2, hair); tube(s, [[38.4, 17], [39.6, 24], [38.6, 29.6]], 1.8, 1.2, hair);
  s.ell(31, 21.6, 7.2, 6.8, skin); s.ell(31, 26.6, 3, 2.4, skin); s.poly([[29.8, 20], [32.2, 20], [32.6, 25], [31, 26], [29.4, 25]], skin);
  /* the hat: a wide floppy brim and a tall cone bent over at the tip */
  s.ell(31, 15.4, 13, 2.8, hat); s.poly([[23, 14.8], [39, 14.8], [37.4, 5], [35.6, 1], [40.6, -.6], [33, -.2], [27.4, 3.4], [25.6, 7]], hat); s.rect(23.2, 11.8, 15.6, 2, band, { flat: 3 });
  /* form */
  F.vol(s, robe, 30, 42, 15, 17); F.vol(s, robeD, 31, 57, 14, 3, { max: 2 }); F.vol(s, shawl, 30.4, 30.4, 10, 5, { lift: .05 });
  F.vol(s, sleeve, 21.6, 37, 4, 8, { lift: .1 }); F.vol(s, sleeve, 43, 35, 6, 4, { lift: .05 });
  F.vol(s, skin, 30.2, 20.6, 7.8, 7.6); F.vol(s, skin, 31, 23.6, 2.2, 3, { lift: .25 }); F.vol(s, skin, 19, 44.6, 3, 2.4);
  F.vol(s, hat, 30, 8, 9, 9); F.vol(s, hat, 30, 15, 13.6, 3.2); F.cyl(s, wood, 47.6, 52, 9, 60); F.cyl(s, cand, 17, 21.6, 37, 43.4);
  F.cast(s, skin, 31, 16.8, 7.6, 1.6); F.cast(s, [shawl, robe], 31, 29.4, 5, 1.6); F.cast(s, robe, 24, 40, 1.6, 5); F.cast(s, robe, 38.4, 40, 1.6, 5); F.cast(s, robe, 31, 56.6, 14, 1, 1);
  F.bounce(s, [robe, robeD, sleeve, shawl, skin, hat, hair, shoe]);
  s.outline();
  /* sunk green eyes under the brim, warts, a crooked smile with one tooth, the candle's flame, the orb's light */
  F.dab(s, 28, 20.2, 1.8, 1.4, '#5a7a4a'); F.dab(s, 34, 20.2, 1.8, 1.4, '#5a7a4a');
  F.gaze(s, 28.2, 20.4, { rx: .9, ry: 1, col: '#c8f070', core: '#7ab030', light: '#f8fff0' }); F.gaze(s, 33.8, 20.4, { rx: .9, ry: 1, col: '#c8f070', core: '#7ab030', light: '#f8fff0' });
  F.ink(s, 25.8, 18, 29.4, 18.8, '#2a3a1e', .45); F.ink(s, 36.2, 18, 32.6, 18.8, '#2a3a1e', .45);
  F.ink(s, 27.6, 26, 30.6, 26.8, '#3a4a2a', .4); F.ink(s, 30.6, 26.8, 33.6, 25.8, '#3a4a2a', .4); F.dab(s, 30.2, 27.4, .5, .55, '#e8e0c0'); F.dab(s, 33.6, 22.6, .45, .45, '#6a8a50'); F.dab(s, 26.6, 23.4, .4, .4, '#6a8a50');
  F.dab(s, 19.4, 35.2, 1.1, 1.8, '#ffb040'); F.dab(s, 19.4, 34.8, .6, 1, '#fff2a0'); F.dab(s, 31, 12.8, .8, .8, '#e6c86a');
  F.dab(s, 49.6, 4.4, 1.2, 1, '#f8fff0'); for (const [x, y] of [[44.6, 2.4], [56.6, 6.4], [52.6, 12.8]]) F.dab(s, x, y, .4, .4, '#c8f8a0');
  return s; };

/* ---------- tools for the hand-built bosses ---------- */
/* a limb, neck or tail along a polyline, tapering from r0 to r1 and lit as a cylinder (each pixel takes the sphere light
   of its offset from the axis), so arms and necks read as round forms like the ellipses do */
const tube = (s, pts, r0, r1, m, o = {}) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1; seg.push([ax, ay, bx, by, l, L]); L += l; }
  const R = Math.max(r0, r1), R2 = R * R * 1.0001, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const K = s.K || 1; /* on the painter's fine grid */
  /* each segment walks only its own box; per fine pixel the nearest fit (relative to the radius there) wins, the first
     segment on a tie, as one pass over the whole box would give */
  const X0 = Math.floor((Math.min(...xs) - R) * K), Y0 = Math.floor((Math.min(...ys) - R) * K), w = Math.ceil((Math.max(...xs) + R) * K) - X0 + 1, h = Math.ceil((Math.max(...ys) + R) * K) - Y0 + 1;
  const bq = new Float64Array(w * h).fill(Infinity), bx1 = new Float64Array(w * h), by1 = new Float64Array(w * h);
  for (const g of seg) { const ax = g[0], ay = g[1], dx = g[2] - ax, dy = g[3] - ay, l = g[4], l0 = g[5];
    const sx0 = Math.max(X0, Math.floor((Math.min(ax, g[2]) - R) * K)), sx1 = Math.min(X0 + w - 1, Math.ceil((Math.max(ax, g[2]) + R) * K)), sy0 = Math.max(Y0, Math.floor((Math.min(ay, g[3]) - R) * K)), sy1 = Math.min(Y0 + h - 1, Math.ceil((Math.max(ay, g[3]) + R) * K));
    for (let y = sy0; y <= sy1; y++) { const py = (y + .5) / K; for (let x = sx0; x <= sx1; x++) { const px = (x + .5) / K, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (l * l))), qx = px - ax - dx * t, qy = py - ay - dy * t, d2 = qx * qx + qy * qy;
      if (d2 > R2) continue; const r = r0 + (r1 - r0) * (l0 + t * l) / L; if (d2 > r * r) continue; const q = Math.sqrt(d2) / r, i = (y - Y0) * w + x - X0; if (q < bq[i]) { bq[i] = q; bx1[i] = qx / r; by1[i] = qy / r; } } } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (bq[i] !== Infinity) s.sf(X0 + x, Y0 + y, m, o.flat != null ? o.flat : A.sphere(bx1[i], by1[i])); } };
/* change the light steps of one material by a rule (scales, mail, seams): f(x, y, step) returns the new step or null */
const grain = grainOf;
/* light a material as an upright cylinder about column cx (bells, helms, barrels) */
const column = (s, m, cx, rx) => grain(s, m, (x, y, l) => l === 0 ? null : A.sphere(Math.max(-.98, Math.min(.98, (x + .5 - cx) / rx)), -.15));
/* one fixed colour per pixel, for light that should not be outlined (beams, glows, smoke, sound) */
const glint = (s, pts, c) => { for (const [x, y] of pts) s.fix(x, y, c); };

/* ================= Pyrrhax the Ember Wyrm, front on (docs/anatomy/birds-reptiles.md pyrrhax and drake; his profile
   is in js/pixel_boss_profiles.js): the same dragon standing on four legs: the head on the centre line at the top of the
   raised neck, coming at us; the chest deep and keeled between forelegs that drop straight from the shoulders, the hind
   feet showing behind, set wider, the haunches either side; the folded wings rising from their own shoulders above the
   forelegs', each wrist (and its clawed thumb) high beside the neck, the fingers and the membrane falling back behind
   the shoulders; horns sweeping back and out from the brow; the belly plates down the throat and chest with embers in
   the seams; the tail curled on the ground to one side. */
const pyrrhax = () => { const F = A.FORM, s = new P(64, 64), sc = s.mat('#d8503a', { warm: '#ffd890' }), scD = s.mat('#9a2e2a'), bone = s.mat('#7a2232'), mem = s.mat('#b8443a', { warm: '#ffb070' }), memD = s.mat('#842a34'),
    belly = s.mat('#f0b448', { warm: '#fff2c0' }), horn = s.mat('#efe2c4'), claw = s.mat('#f4e8d0'), spike = s.mat('#ff9a3a'), fire = s.mat(['#5a1000', '#ff5a1a', '#ffa030', '#ffd860', '#fffbe0']);
  /* the folded wings, behind the body: from their shoulders up to the wrists, the membrane falling back */
  for (const d of [-1, 1]) { const X = x => 32 + d * x;
    s.poly([[X(5), 40], [X(9), 30], [X(13.4), 17.4], [X(17.6), 30], [X(19.4), 41.6], [X(16.4), 40], [X(14.6), 45], [X(10.6), 42.6]], d < 0 ? mem : memD);
    tube(s, [[X(5.6), 40], [X(9.4), 33], [X(13.4), 17.8]], 2, 1.3, bone); for (const [x, y] of [[19.4, 41.6], [14.6, 45]]) tube(s, [[X(13.4), 18.6], [X(x), y]], 1, .55, bone);
    s.poly([[X(12.6), 18.4], [X(13.6), 13.2], [X(14.8), 18]], claw); }
  grain(s, mem, (x, y) => (y > 36 ? 1 : null)); grain(s, memD, (x, y) => (y > 36 ? 1 : null));
  /* the tail, curled on the ground to his left, a spade at its tip */
  tube(s, [[38, 56.6], [47, 58.6], [55, 57], [59, 52.4]], 3.4, 1.2, sc); s.poly([[57, 53.4], [60.6, 47], [63.4, 52], [60.6, 54.6]], spike);
  /* the hind feet behind, wider, the haunches either side of the barrel */
  for (const d of [-1, 1]) { s.ell(32 + d * 11, 49, 4.4, 5.6, scD); tube(s, [[32 + d * 11, 53], [32 + d * 11.4, 57.8]], 2.2, 2, scD); s.ell(32 + d * 11.4, 58.8, 3.2, 1.4, scD); }
  /* the body: the barrel behind, the deep keeled chest, the withers' hump between the wing roots */
  s.ell(32, 46, 11, 6.6, scD); s.ell(32, 44.4, 9.4, 8.6, sc); s.ell(32, 38.4, 8, 3.6, sc);
  /* the forelegs, straight down from the shoulders */
  for (const d of [-1, 1]) { s.ell(32 + d * 7, 44.6, 3.6, 4.6, sc); tube(s, [[32 + d * 7, 46], [32 + d * 7.2, 52.8]], 3.2, 2.6, sc); tube(s, [[32 + d * 7.2, 52.8], [32 + d * 7.4, 57.8]], 2.4, 2, sc); s.ell(32 + d * 7.4, 58.8, 3.6, 1.6, scD); }
  /* the neck, raised and coming at us, foreshortened; spines over it */
  tube(s, [[32, 42], [32, 30]], 5.4, 4.6, sc);
  for (const [x, y] of [[27.4, 30], [36.6, 30], [26.6, 35], [37.4, 35]]) s.poly([[x - 1.4, y + 1.6], [x + (x < 32 ? -2.4 : 2.4), y - 1.6], [x + 1.4, y + 1]], spike);
  /* belly plates from the throat down the chest, embers in the seams */
  tube(s, [[32, 30.4], [32, 52.4]], 2.4, 3.6, belly); grain(s, belly, (x, y, l) => (y % 3 === 0 ? 1 : null));
  /* the head: the skull, the snout towards us, the jaw a little open with fire inside; horns back and out */
  for (const d of [-1, 1]) { s.poly([[32 + d * 3.4, 20.6], [32 + d * 11.2, 12.4], [32 + d * 10.6, 15.4], [32 + d * 5, 22.4]], horn); s.poly([[32 + d * 4.6, 23.6], [32 + d * 8.6, 22], [32 + d * 6, 25.6]], spike); }
  s.ell(32, 23.4, 6.2, 5, sc); s.ell(32, 27.6, 4.6, 3.6, sc); s.ell(32, 31.2, 3.8, 1.8, scD); s.line(29.4, 30.2, 34.6, 30.2, fire, 3); s.line(30.2, 31, 33.8, 31, fire, 2);
  for (const x of [29.6, 34.4]) s.dot(x, 29.8, claw, 3);
  grain(s, sc, (x, y, l) => (l === 3 && y % 3 === 1 && (x + ((y / 3) | 0) * 2) % 4 === 0 ? 2 : null));
  /* form: the head and the snout nearest us, the jaw's shadow on the throat, the chest a deep volume, the wings' roots
     shadowed by the body; the reflected edge */
  F.vol(s, sc, 31.4, 22.6, 6.6, 5.4, { pad: 1 }); F.vol(s, sc, 31.6, 27, 4.6, 3.6, { lift: .2 }); F.vol(s, sc, 31, 43, 10, 9);
  F.cast(s, [sc, belly], 32, 33.4, 4.6, 1.8); F.cast(s, [mem, memD], 32, 40, 12, 4); F.cast(s, sc, 32, 48.6, 9, 1.4);
  F.bounce(s, [sc, scD, belly, mem, memD, bone]);
  s.outline();
  for (const d of [-1, 1]) { const x = 32 + d * 4.2; F.dab(s, x, 22.6, 1.6, 1.2, '#6a1a14'); F.gaze(s, x, 22.7, { rx: .95, ry: .85, col: '#ffd040', core: '#ff8a20', light: '#ffffff' }); F.dab(s, x + .2, 22.9, .25, .6, '#200800'); F.ink(s, x - d * 1.6, 20.6, x + d * 1.6, 21.4, '#3a0a0a', .4); }
  F.dab(s, 30.6, 27.6, .5, .45, '#3a0a0a'); F.dab(s, 33.4, 27.6, .5, .45, '#3a0a0a');
  for (const [x, y] of [[32, 36.4], [31.6, 40.6], [32.4, 44.8], [31.8, 49]]) { F.dab(s, x, y, .7, .5, '#ffd860'); F.dab(s, x, y, .35, .25, '#fffbe0'); }
  glint(s, [[31, 33], [33, 33], [32, 34]], '#ffb040'); glint(s, [[22, 10], [42, 9], [44, 12]], '#ff8a3a'); glint(s, [[20, 12]], '#ffd860');
  return s; };

/* ================= Zephyrion the Storm Roc, front on (docs/anatomy/birds-reptiles.md zephyrion; its profile is in
   js/pixel_boss_profiles.js): the same eagle hanging in the storm, wings raised: the body an egg widest at the breast,
   about 45% as wide as it is tall; the head on the centre line with the hooked bill pointing at us and a little down, the
   side-set eyes under their brow ridges, the crest of the game's storm roc; each wing rising from its shoulder high on
   the back, the leading edge to the wrist and the primaries fanning out from the hand; the legs feathered to the toes
   and close together, the talons gripping lightning; the square tail below. */
const zephyrion = () => { const F = A.FORM, s = new P(64, 64), body = s.mat('#bfe8ff'), breast = s.mat('#e8f6ff'), wing = s.mat('#7ab8e0'), wingD = s.mat('#4a86b8'), crest = s.mat('#ffffff'), beak = s.mat('#f0c040'), beakD = s.mat('#c89020'),
    toe = s.mat('#e8b838'), bolt = s.mat('#fff2a0', { warm: '#ffffff' });
  /* the wings, raised: the leading edge from the shoulder to the wrist, the primaries fanning out, the secondaries back
     down to the flank */
  for (const d of [-1, 1]) { const X = x => 32 + d * x;
    s.poly([[X(6.6), 29], [X(12), 18], [X(18.6), 8.4], [X(26), 3.6], [X(31.6), 4.6], [X(28.6), 9], [X(31.8), 12.4], [X(27.4), 15.6], [X(30.4), 19.6], [X(24.4), 21.6], [X(25.6), 26], [X(18.6), 27], [X(16.4), 32.6], [X(10), 36.4]], wing);
    for (let i = 0; i < 5; i++) s.poly([[X(14 + i * 3), 32.4 - i * 2], [X(15.4 + i * 3.4), 38 - i * 2.6], [X(17.6 + i * 3), 31.4 - i * 2]], wingD);
    for (let i = 0; i < 4; i++) s.line(X(18.6 - i * .6), 10 + i * 1.6, X(30.4 - i * .4), 5.6 + i * 4.4, wingD, 1); }
  /* the square tail below, between the legs */
  s.poly([[28, 47], [36, 47], [37.6, 58.6], [26.4, 58.6]], wingD); for (const x of [29.4, 32, 34.6]) s.line(x, 49, x + (x - 32) * .3, 58, wing, 1);
  /* the body: an egg, widest at the breast */
  s.ell(32, 37.6, 9.6, 11.4, body); s.ell(32, 39, 6, 8, breast);
  /* the legs, feathered to the toes, close together; the talons round the lightning */
  for (const d of [-1, 1]) { s.ell(32 + d * 4, 47.4, 3.4, 4, body); tube(s, [[32 + d * 4, 48], [32 + d * 4.4, 54.4]], 2.6, 2.2, body);
    s.poly([[32 + d * 2.6, 54.4], [32 + d * 6.4, 54.4], [32 + d * 7, 57.6], [32 + d * 2, 57.6]], toe); }
  /* the head: the feathered neck, the skull, the bill at us, the crest */
  s.ell(32, 26.6, 5.6, 3.6, body); s.ell(32, 19.6, 7, 6.4, body);
  for (const [x, h] of [[27.4, 10], [30.4, 12.4], [33.6, 12.4], [36.6, 10]]) s.poly([[x - 1.2, 15.6], [x + (x - 32) * .3, 15.6 - h], [x + 1.4, 15.6]], crest);
  s.poly([[29.4, 21], [34.6, 21], [34, 25.4], [32, 28], [30, 25.4]], beak); s.poly([[30.4, 25.6], [33.6, 25.6], [32, 28]], beakD);
  /* the lightning gripped in the talons, forking down and out */
  for (const d of [-1, 1]) { const X = x => 32 + d * x; s.line(X(5.6), 57.6, X(9.6), 53, bolt, 4); s.line(X(9.6), 53, X(8), 52, bolt, 3); s.line(X(8), 52, X(14.4), 44.6, bolt, 4); }
  s.line(31, 58, 29.4, 61, bolt, 3);
  /* form */
  F.vol(s, [body, breast], 31, 36, 10.4, 12.4); F.vol(s, body, 31.2, 18.6, 7.4, 6.8); F.vol(s, beak, 31.4, 23.4, 2.8, 3.6, { lift: .25 });
  F.cast(s, body, 32, 28.6, 6, 1.8); F.vol(s, wing, 32, 16, 30, 16, { max: 3 });
  F.bounce(s, [body, breast, wing, wingD, beak]);
  s.outline();
  for (const d of [-1, 1]) { const x = 32 + d * 4.6; F.dab(s, x, 19.6, 1.5, 1.4, '#7aa8c8'); F.gaze(s, x, 19.8, { rx: .8, ry: 1, col: '#f8c030', core: '#10203a', light: '#ffffff' }); F.ink(s, x - d * 1.8, 17.6, x + d * 2.2, 18.4, '#2a4a6a', .5); }
  F.dab(s, 31.2, 22.4, .4, .3, '#7a5a10'); F.dab(s, 32.8, 22.4, .4, .3, '#7a5a10');
  for (const d of [-1, 1]) for (const t of [3, 4.6, 6.2]) F.dab(s, 32 + d * t, 57.4, .5, .55, '#3a2e26');
  glint(s, [[46, 45], [47, 44], [18, 45], [17, 44], [29, 61]], '#ffffff');
  return s; };

/* ================= The Hollow King, front on (docs/anatomy/humanoids.md hollowking, Parts 1.4 and 1.6; his profile is
   in js/pixel_boss_profiles.js): a barrow king of 4.2 m, so a giant's heavy body (three heads, the trapezius under the
   gorget, a barrel chest, column legs set wide with the feet beyond the hips, the knees nearly straight) in plate over a
   skeleton; the arms from real shoulders under the pauldrons (1.6 times the skull's width), the elbows at the waist,
   both gauntlets on the pommel of the greatsword at waist height, its point in the ground before him; the cape hangs
   from the shoulders in pipe folds to a torn hem, its corners dropping; a crown of violet crystal on the open helm, a
   skull inside it, the void showing through a crack in the breastplate and in the pommel's orb. */
const hollowking = () => { const F = A.FORM, s = new P(64, 64), pl = s.mat('#6a5a90', { cool: '#120c30' }), plD = s.mat('#463a68', { cool: '#0e0a28' }), cape = s.mat('#6a3a8a'), capeD = s.mat('#40205a'), lining = s.mat('#8a2a4a'),
    crown = s.mat('#b08aff', { warm: '#f4eaff' }), gold = s.mat('#c8a048'), bone = s.mat('#ddd4c4', { cool: '#2a2048' }), blade = s.mat('#c0b8e0', { warm: '#ffffff' }), grip = s.mat('#4a3020'),
    hole = s.mat(['#06040c', '#06040c', '#0e0a18', '#0e0a18', '#0e0a18']), glow = s.mat(['#2a1050', '#8a4aff', '#b08aff', '#e0d0ff', '#ffffff']);
  /* the cape: from the shoulders, falling wide behind him to a torn hem, the red lining at the dropping corners */
  const hem = []; for (let x = 59, i = 0; x >= 5; x -= 4.5, i++) hem.push([x, i % 2 ? 55.6 : 60.4]); s.poly([[16, 23.4], [48, 23.4], [59, 60.4], ...hem, [5, 60.4]], cape); s.edges(cape);
  s.poly([[16, 23.4], [9, 50], [5, 60.4], [9.6, 57], [12.6, 40]], lining); s.poly([[48, 23.4], [55, 50], [59, 60.4], [54.4, 57], [51.4, 40]], lining);
  for (const [x, d] of [[15, -3], [20, -2], [44, 2], [49, 3]]) s.line(x, 32, x + d, 57, capeD, 1);
  /* the legs: column greaves set wide, knee cops, broad sabatons beyond the hips */
  tube(s, [[26.4, 41], [25.2, 50.6]], 4.4, 4, plD); tube(s, [[25.2, 50.6], [24.4, 57.2]], 4, 3.8, plD); s.ell(25, 50.4, 3.2, 2.8, plD); s.ell(23.2, 58.6, 6, 2.2, plD);
  tube(s, [[37.6, 41], [38.8, 50.6]], 4.4, 4, pl); tube(s, [[38.8, 50.6], [39.6, 57.2]], 4, 3.8, pl); s.ell(39, 50.4, 3.2, 2.8, pl); s.ell(40.8, 58.6, 6, 2.2, pl);
  /* the faulds: three lames of plate below the belt */
  s.poly([[20.4, 39.4], [43.6, 39.4], [46, 47], [18, 47]], plD); s.edges(plD); for (const y of [42, 44.6]) s.line(19.4, y, 44.6, y, plD, 1);
  /* the breastplate over the barrel chest, a ridge down it, the crack full of void light */
  s.ell(32, 30.4, 12, 9.4, pl); s.poly([[22, 23], [42, 23], [43, 28], [21, 28]], pl); s.line(32, 22, 32, 38, pl, 1); s.line(33, 23, 33, 37, pl, 3);
  for (const [x, y, l] of [[37, 24.6, 2], [38, 25.6, 3], [38, 26.6, 4], [37, 27.6, 3], [37, 28.6, 4], [38, 29.6, 3], [39, 30.6, 2], [39, 31.6, 3], [38, 32.6, 2]]) s.dot(x, y, glow, l);
  s.line(25, 22.2, 39, 22.2, gold, 3); s.rect(20, 37.8, 24, 2, gold, { flat: 3 });
  /* the greatsword, point in the ground before him */
  s.poly([[29.4, 43.4], [34.6, 43.4], [34.6, 57], [32, 60.6], [29.4, 57]], blade); s.edges(blade); s.line(32, 44.4, 32, 57.4, blade, 1);
  s.rect(22.6, 41.2, 18.8, 2.4, gold); s.dot(22.6, 43.6, gold, 1); s.dot(41.2, 43.6, gold, 1); s.rect(30.6, 36, 2.8, 5.4, grip);
  /* the arms: from the shoulders under the pauldrons, the elbows at the waist, the forearms in to the pommel */
  for (const d of [-1, 1]) { const m = d < 0 ? plD : pl; tube(s, [[32 + d * 12.6, 27], [32 + d * 13.4, 35.6]], 4, 3.6, m); tube(s, [[32 + d * 13.4, 35.6], [32 + d * 5, 38.6]], 3.6, 3.2, m); s.ell(32 + d * 13.4, 35.6, 3, 2.6, m); }
  s.ell(28.4, 38.6, 3.4, 3, pl); s.ell(35.6, 38.6, 3.4, 3, pl); s.ell(32, 35.4, 2, 2, glow);
  /* the pauldrons, layered lames and spikes */
  for (const [x, d, m] of [[19.4, -1, plD], [44.6, 1, pl]]) { s.poly([[x - 2.6, 20.6], [x - .6 + d * 4, 9.6], [x + 2.6, 19.6]], m); s.ell(x, 28.6, 5.6, 3.2, plD); s.ell(x, 23.6, 7.2, 5.8, m); s.line(x - 5.4, 27, x + 5.4, 27, gold, 2); s.line(x - 4.6, 28, x + 4.6, 28, gold, 1); }
  /* the helm, open at the face: a skull inside, dark sockets, a jaw of teeth */
  s.ell(32, 13.4, 8, 8.6, pl); s.poly([[26.4, 10.6], [37.6, 10.6], [36.8, 19.2], [32, 23], [27.2, 19.2]], hole, { flat: 2 });
  s.ell(32, 15.2, 4.8, 5.4, bone); for (let x = 29.4; x <= 34.6; x += 1.7) s.dot(x, 19.2, hole, 2); s.line(29.4, 20, 34.6, 20, bone, 1);
  /* the crown: a band with five violet crystal points */
  s.rect(23.6, 4.6, 16.8, 3, gold); for (const [x, h] of [[23.8, 4], [27.8, 5.6], [32, 6.6], [36.2, 5.6], [40.2, 4]]) s.poly([[x - 1.5, 5.6], [x, 5.6 - h], [x + 1.5, 5.6]], crown); s.edges(crown);
  /* form */
  F.vol(s, cape, 32, 36, 28, 28, { max: 3 }); F.vol(s, pl, 31, 12, 8.8, 9.2); F.vol(s, bone, 31.4, 14.6, 5.2, 5.8, { lift: .05 });
  F.vol(s, pl, 31, 29.4, 12.6, 10); F.cast(s, bone, 32, 11.6, 5.2, 1.6); F.cast(s, [pl, gold], 32, 22.8, 6.6, 1.6); F.cast(s, plD, 32, 47.6, 13, 1.2);
  for (const x of [25, 39]) F.vol(s, [pl, plD], x - .6, 49.6, 3.4, 3, { lift: .15 });
  F.bounce(s, [pl, plD, cape, bone, blade]);
  s.outline();
  for (const x of [29.8, 34.2]) { F.dab(s, x, 14.8, 1.8, 1.7, '#0e0a18'); F.dab(s, x + .2, 15.2, .8, 1, '#b08aff'); F.dab(s, x - .1, 14.8, .45, .45, '#ffffff'); }
  F.dab(s, 32, 17.6, .65, .85, '#0e0a18'); s.dot(32, 5, s.mat('#ff7ad0'), 4); s.dot(27.8, 5, s.mat('#7ad0ff'), 4); s.dot(36.2, 5, s.mat('#7ad0ff'), 4);
  glint(s, [[10, 14], [55, 12], [6, 30], [58, 34], [52, 6], [12, 6]], '#b08aff'); glint(s, [[11, 13], [54, 11]], '#e0d0ff');
  return s; };

/* ================= the tower bosses at 64 x 64: each the same character as its 32 x 32 sprite, drawn properly large ================= */

/* Old Squeak, King of Rats (the Old Granary): sat up on his haunches in a red cloak, a thimble for a crown, a dinner fork
   for a sceptre and a wedge of stolen cheese */
const tw_squeak = () => { const s = new P(64, 64), fur = s.mat('#9a8a70'), furD = s.mat('#6a5a48'), cream = s.mat('#d8c8b0'), pink = s.mat('#e0a0a0'), gold = s.mat('#e8c860'), cloak = s.mat('#b0383a'),
    ermine = s.mat('#efe8dc', { cool: '#3a3a5a' }), fork = s.mat('#b8c0cc', { warm: '#ffffff' }), cheese = s.mat('#f0c040'), tooth = s.mat('#f4ecd8');
  tube(s, [[20, 58], [9, 60], [3, 54], [4, 46], [10, 41]], 2.4, 1, pink);                                                                        /* the tail */
  s.poly([[20, 24], [36, 22], [40, 58], [12, 59]], cloak); s.edges(cloak); s.rect(12, 56, 28, 3, ermine); for (const x of [15, 21, 27, 33]) s.dot(x, 57, s.mat('#1a1418'), 2);
  s.ell(37, 60.5, 5, 2, pink, { flat: 1 });                                                                                                         /* far foot */
  s.ell(30, 42, 12, 13, fur); s.ell(33, 46, 7, 9, cream);                                                                                        /* the pot belly */
  s.ell(22, 50, 8, 7, fur); s.line(16, 55, 28, 56, fur, 1); s.ell(24, 60.5, 7, 2.2, pink); for (const x of [29, 31]) s.dot(x, 61, pink, 3);   /* the haunch and a long pink foot */
  for (let i = 0; i <= 10; i++) s.dot(25 + i * 1.2, 30 + Math.sin(i / 10 * Math.PI) * 5, gold, i % 2 ? 1 : 3); s.ell(31, 36, 2.4, 2.4, gold); s.dot(31, 36, s.mat('#e0403a'), 3);                     /* a chain of office */
  tube(s, [[25, 35], [21, 42], [25, 46]], 3.4, 2.8, fur); s.poly([[19, 43], [29, 40], [29, 48], [19, 48]], cheese); s.edges(cheese); for (const [x, y] of [[22, 45], [26, 43], [25, 47]]) s.dot(x, y, cheese, 1); s.ell(26, 45, 2.4, 2, pink);
  /* the fork, held like a sceptre and stood on the floor */
  s.line(47, 61, 47, 13, fork, 3); s.line(48, 61, 48, 13, fork, 1); s.rect(44, 11, 7, 2, fork); for (const x of [44, 46, 48, 50]) s.rect(x, 4, 1, 7, fork, { flat: x === 44 ? 4 : 3 });
  tube(s, [[37, 34], [43, 38], [46, 35]], 3.4, 2.8, fur); s.ell(47, 34.5, 2.6, 2.4, pink);
  /* the head: round ears, a long snout, buck teeth */
  s.ell(27, 11, 6, 6.5, fur); s.ell(27, 11.5, 3.6, 4.4, pink); s.ell(37, 20, 9, 8, fur); s.poly([[40, 15], [55, 22], [53, 26], [40, 27]], fur); s.edges(fur); s.ell(42, 24, 4, 3.4, cream);
  s.ell(54.5, 22.5, 2, 1.8, pink); s.rect(48, 26, 3, 3, tooth);
  s.ell(39, 9, 5, 5.5, fur); s.ell(39, 9.5, 3, 3.6, pink);
  /* the thimble, worn as a crown, a little too small */
  s.rect(29, 6, 9, 7, gold); s.ell(33.5, 6, 4.5, 2.4, gold); s.rect(28, 12, 11, 2, gold, { flat: 1 }); grain(s, gold, (x, y, l) => (y >= 6 && y <= 11 && (x + y) % 2 === 0 && x % 2 === 0 ? Math.max(1, l - 1) : null));
  /* form: the cloak falls as one volume, the pot belly is nearest us, the head and snout lit from the top left, the
     head's shadow on the cloak and chain, the thimble a little cylinder; the reflected edge */
  const F = A.FORM; F.vol(s, cloak, 25, 38, 16, 22, { max: 3 }); F.vol(s, cream, 32.6, 45, 7, 9, { lift: .15 }); F.vol(s, fur, 30, 42, 12, 13, { pad: .92 });
  F.vol(s, fur, 38, 19, 9.6, 8.4, { pad: 1 }); F.cast(s, [fur, cloak, cream], 37, 29.6, 8, 2); F.cyl(s, gold, 29, 38, 5, 12); F.cast(s, fur, 33.4, 14.6, 5, 1.2);
  F.bounce(s, [fur, cloak, cream, pink, cheese]);
  s.outline();
  F.dab(s, 45.4, 17.8, 1.8, 1.6, '#5a4a3a'); F.gaze(s, 45.5, 17.9, { rx: .95, ry: 1.15, col: '#1a1a1a', light: '#ffffff' });
  s.line(42, 15, 47, 15, furD, 0); s.line(49, 29, 51, 29, s.mat('#3a1a1a'), 0);
  for (const [y, d] of [[22, -1], [24, 0], [26, 1]]) glint(s, Array.from({ length: 6 }, (_, i) => [56 + i, y + Math.round(d * i / 2)]), '#d8c8b0');
  s.dot(37, 9, s.mat('#e0403a'), 4);
  return s; };

/* The Green Knight (the Watchtower in the Wood): green plate gone to leaf and vine, a mossy beard under the great helm,
   a leaf-crested helm, an oak shield, and the greenwood greatsword that is still growing */
const tw_greenknight = () => { const s = new P(64, 64), ar = s.mat('#3e7a4a', { warm: '#f0ffc8' }), arD = s.mat('#28543a'), leaf = s.mat('#9ad060'), leafD = s.mat('#5a9a34'), moss = s.mat('#6aa040'), wood = s.mat('#7a5a32'),
    rim = s.mat('#a8b4a8'), gold = s.mat('#c8a040'), steel = s.mat('#c8d4c8', { warm: '#ffffff' }), hole = s.mat(['#0a120a', '#0a120a', '#101a10', '#101a10', '#101a10']), glow = s.mat(['#1a3010', '#6ac040', '#a8f070', '#e0ffc0', '#ffffff']);
  const leafAt = (x, y, m = leaf, r = 1.8) => { s.ell(x, y, r, r * .62, m); };
  /* the greatsword, upright in the right hand, vines climbing the blade */
  s.poly([[50, 33], [50, 5], [52, 1], [54, 5], [54, 33]], steel); s.edges(steel); s.line(52, 5, 52, 32, steel, 1);
  tube(s, [[51, 30], [53, 24], [51, 18], [53, 12], [51, 7]], .9, .6, leafD); for (const [x, y] of [[49, 24], [55, 19], [49, 13], [55, 8]]) leafAt(x, y);
  /* legs, knee cops and sabatons */
  for (const [a, m] of [[[[26, 47], [25, 57]], arD], [[[38, 47], [39, 57]], ar]]) { tube(s, a, 4.8, 4.4, m, { flat: 1 }); tube(s, a, 4, 3.6, m); } s.ell(25.5, 51, 3, 2.6, ar); s.ell(38.5, 51, 3, 2.6, ar); s.ell(24, 60, 5.8, 2.6, arD); s.ell(40, 60, 5.8, 2.6, ar);
  /* a skirt of leaves over the faulds */
  s.poly([[20, 42], [44, 42], [47, 51], [17, 51]], arD); s.edges(arD); for (const y of [45, 48]) s.line(19, y, 45, y, arD, 1); for (const x of [21, 32, 43]) leafAt(x, 51, leaf, 2.2);
  /* the breastplate, vines across it */
  s.ell(32, 32, 12, 11, ar); s.line(32, 24, 32, 40, ar, 1); s.line(33, 24, 33, 40, ar, 3); s.line(24, 23, 40, 23, gold, 3); s.rect(20, 41, 24, 2, gold, { flat: 3 });
  tube(s, [[21, 27], [26, 32], [32, 30], [37, 35], [43, 31]], .9, .9, moss); for (const [x, y, m] of [[24, 28, leaf], [29, 33, leaf], [35, 31, leaf], [40, 36, leaf], [43, 29, leaf]]) leafAt(x, y, m, 2);
  /* pauldrons sprouting leaves */
  for (const x of [19, 45]) { s.ell(x, 24.5, 7, 6, ar); s.line(x - 6, 29, x + 6, 29, gold, 2); for (const [dx, dy, m] of [[-3, -5, leaf], [1, -6, leafD], [4, -4, leaf]]) leafAt(x + dx, 24 + dy, m, 2.2); }
  /* right arm to the sword's grip */
  tube(s, [[46, 30], [49, 35], [51, 38]], 4.6, 4, ar, { flat: 1 }); tube(s, [[46, 30], [49, 35], [51, 38]], 3.8, 3.2, ar);
  s.rect(46, 33, 11, 2, gold); s.rect(51, 35, 2, 8, wood); s.ell(52, 39, 3.4, 3, arD); s.ell(52, 44.5, 1.8, 1.8, gold);
  /* left arm behind a round oak shield bound in iron, a leaf on its face */
  tube(s, [[19, 29], [15, 36]], 4, 3.6, arD); s.ell(13, 41, 9, 10, rim); s.ell(13, 41, 7.6, 8.6, wood); for (const x of [10, 16]) s.line(x, 33, x, 49, wood, 1);
  s.poly([[13, 34], [18, 40], [13, 48], [8, 40]], leaf); s.line(13, 36, 13, 46, leafD, 1); s.edges(leaf);
  /* a mossy beard spilling from under the great helm */
  /* the great helm: flat-topped, a visor slit, breath holes, a crest of oak leaves */
  s.rect(25, 7, 15, 13, ar); s.ell(32.5, 8, 7.5, 4, ar); s.rect(26, 12, 13, 2, hole, { flat: 2 }); for (const [x, y] of [[35, 15], [37, 15], [36, 17], [38, 17]]) s.dot(x, y, hole, 2); s.line(32, 4, 32, 19, ar, 3);
  for (const [x, y, m, r] of [[32, 2, leaf, 3], [28, 3, leafD, 2.6], [36, 3, leafD, 2.6], [30, 0, leaf, 2], [34, 0, leaf, 2]]) leafAt(x, y, m, r);
  grain(s, ar, (x, y, l) => (y < 20 && y > 4 ? A.sphere((x + .5 - 32.5) / 8, (y + .5 - 12) / 11) : null));
  /* form: the helm's shadow on the gorget and breastplate, the breastplate and pauldrons as spheres, the shield a
     shallow dome nearest us; the reflected edge */
  const F = A.FORM; F.vol(s, ar, 31, 30.4, 12.4, 11.4, { pad: .98 }); F.cast(s, [ar, gold], 32.5, 21.6, 6, 1.6); F.vol(s, wood, 12, 39.6, 8.4, 9.4, { lift: .08 }); F.vol(s, rim, 12, 39.6, 9.6, 10.6, { pad: 1.02 });
  F.bounce(s, [ar, arD, wood, rim, steel]);
  s.outline();
  for (const x of [29.8, 35.8]) { F.dab(s, x, 12.9, 1.4, .8, '#6ac040'); F.dab(s, x - .2, 12.7, .7, .45, '#e0ffc0'); }
  glint(s, [[12, 22], [58, 28], [6, 54], [56, 52]], '#a8e070');
  return s; };

/* The Keeper of the Lamp (the Old Lighthouse): a stooped old keeper in a pea coat and peaked cap, a beard like sea foam,
   the great lamp held high and blazing, an oil can in the other hand */
const tw_keeper = () => { const s = new P(64, 64), coat = s.mat('#3a4a60'), coatD = s.mat('#283448'), skin = s.mat('#d8b8a0'), nose = s.mat('#e0907a'), beard = s.mat('#e8eaec', { cool: '#3a4a6a' }), cap = s.mat('#222a38'),
    brass = s.mat('#c8983a'), boot = s.mat('#2a2420'), trouser = s.mat('#4a4a52'), lamp = s.mat(['#6a4a10', '#f4c860', '#f4e08a', '#fff4c0', '#ffffff']), pipe = s.mat('#6a4428');
  /* legs and boots */
  tube(s, [[27, 48], [26, 57]], 3.6, 3.4, trouser); tube(s, [[36, 48], [37, 57]], 3.6, 3.4, trouser); s.ell(25, 60, 5.6, 2.6, boot); s.ell(38.5, 60, 5.6, 2.6, boot);
  /* the pea coat: long skirts, a round belly, two rows of brass buttons */
  s.poly([[20, 23], [43, 23], [47, 53], [16, 53]], coat); s.edges(coat); s.ell(31, 38, 11, 11, coat); s.line(32, 30, 31, 52, coatD, 1);
  for (const y of [31, 36, 41, 46]) { s.dot(28, y, brass, 4); s.dot(35, y, brass, 3); } s.rect(16, 52, 31, 1, coatD, { flat: 1 });
  /* left arm down with the oil can, its spout dripping */
  tube(s, [[21, 27], [17, 35], [17, 41]], 4.4, 3.6, coat, { flat: 1 }); tube(s, [[21, 27], [17, 35], [17, 41]], 3.6, 2.8, coat); s.ell(17, 43, 2.6, 2.4, skin);
  s.ell(16, 48, 4.6, 3.8, brass); s.rect(13, 43, 6, 2, brass); tube(s, [[13, 47], [8, 42], [6, 41]], 1.2, .7, brass);
  /* right arm raised, the lamp in its fist */
  tube(s, [[42, 27], [47, 21], [49, 13]], 4.4, 3.6, coat, { flat: 1 }); tube(s, [[42, 27], [47, 21], [49, 13]], 3.6, 2.8, coat); s.ell(49.5, 11, 2.8, 2.6, skin);
  s.rect(45, 13, 11, 13, brass); s.rect(47, 15, 7, 9, lamp, { flat: 3 }); s.ell(50.5, 19.5, 2.4, 3, lamp, { flat: 4 }); s.line(50, 15, 50, 23, brass, 2); s.rect(44, 25, 13, 2, brass); s.poly([[45, 13], [50.5, 8], [56, 13]], brass);
  /* the head: a big red nose, bushy brows, a foam of beard, a short pipe */
  s.ell(32, 15, 7.5, 7, skin); s.poly([[23, 17], [41, 17], [40, 26], [32, 31], [24, 26]], beard); s.edges(beard); s.ell(32, 20, 5, 2, beard);
  s.ell(35.5, 17, 2.6, 2.2, nose); s.ell(28.5, 12, 3, 1.5, beard, { flat: 3 }); s.ell(36.5, 12, 3, 1.5, beard, { flat: 3 });
  s.line(37, 22, 41, 23, pipe, 2); s.rect(41, 20, 2, 3, pipe);
  /* the peaked cap with its brass badge */
  s.ell(32, 7, 8.5, 3.6, cap); s.rect(24, 6, 17, 4, cap); s.poly([[23, 10], [41, 10], [44, 12], [25, 12]], coatD); s.ell(32, 8, 1.6, 1.4, brass);
  column(s, cap, 32, 9);
  /* form: the coat as one stout volume with the belly nearest us, the arms their own tubes, the beard's shadow on the
     chest, the cap's brim over the eyes, the lamp's warm light on the raised sleeve; the reflected edge */
  const F = A.FORM; F.vol(s, coat, 30, 36, 15, 18, { pad: 1.2 }); F.vol(s, coat, 31, 37, 10, 10, { lift: .12, pad: 1 }); F.vol(s, beard, 31, 22, 9, 9, { lift: .1 }); F.vol(s, skin, 31, 13.6, 7.6, 6.8, { pad: 1 });
  F.cast(s, coat, 32, 32, 7, 2.4); F.cast(s, skin, 32, 10.4, 8, 1.4); F.vol(s, brass, 15.4, 47, 5, 4.4); F.cast(s, coat, 18.6, 46, 4, 1.4);
  F.bounce(s, [coat, coatD, trouser, boot, beard, brass, skin]);
  s.outline();
  for (const x of [28.8, 35]) { F.dab(s, x, 14.4, 1.4, 1.2, '#b89078'); F.gaze(s, x, 14.6, { rx: .75, ry: .95, col: '#1e1418', light: '#ffffff' }); }
  /* the beam: rays out of the glass, and smoke from the pipe */
  for (const a of [-1.1, -.55, 0, .55, 1.1]) for (let r = 8; r <= 13; r++) { const x = Math.round(50.5 + Math.cos(a) * r), y = Math.round(19.5 + Math.sin(a) * r); if (x < 64 && s.get(x, y) == null) s.fix(x, y, r < 11 ? '#fff4b0' : '#e8c860'); }
  glint(s, [[42, 18], [43, 16], [42, 14]], '#a8b0c0'); glint(s, [[6, 44], [6, 46]], '#6ab8e0');
  return s; };

/* Jarl Rimebeard (Frostspire): a broad jarl in a horned helm and a shaggy fur mantle, his beard frozen into icicles,
   a frost-rimed round shield on one arm and an axe of ice raised in the other */
const tw_rimebeard = () => { const s = new P(64, 64), fur = s.mat('#8a7a6a'), furL = s.mat('#a89a88'), mail = s.mat('#5a6a7a'), skin = s.mat('#d8b8a0'), beard = s.mat('#d8ecf6', { cool: '#2a4a6a' }), ice = s.mat('#a8d8f0', { warm: '#ffffff' }),
    steel = s.mat('#b8c4cc', { warm: '#ffffff' }), horn = s.mat('#e0d4c0'), wood = s.mat('#7a5232'), leather = s.mat('#4a3424'), gold = s.mat('#d8a840'), glow = s.mat(['#0a2a48', '#3aa8ff', '#6ac8ff', '#c8f0ff', '#ffffff']);
  /* the axe: a long haft, a blade of clear ice */
  s.line(54, 33, 54, 3, wood, 3); s.line(55, 33, 55, 3, wood, 1); s.poly([[56, 2], [62, 0], [63, 10], [58, 13], [56, 9]], ice); s.edges(ice); s.poly([[53, 4], [49, 5], [53, 8]], steel);
  /* legs bound in fur boots */
  tube(s, [[26, 47], [25, 56]], 4.6, 4.2, leather); tube(s, [[38, 47], [39, 56]], 4.6, 4.2, leather); s.ell(24, 59.5, 6.4, 3.2, fur); s.ell(40, 59.5, 6.4, 3.2, fur);
  for (const x of [21, 25, 37, 41]) s.line(x, 57, x + 1, 61, fur, 1);
  /* a mail shirt, a skirt, a heavy belt */
  s.ell(32, 35, 14, 12, mail); s.poly([[19, 43], [45, 43], [47, 51], [17, 51]], mail); s.edges(mail); grain(s, mail, (x, y, l) => ((x + y * 2) % 4 === 0 ? Math.max(1, l - 1) : null));
  s.rect(18, 42, 28, 3, leather); s.rect(30, 41, 5, 5, gold);
  /* the right arm, bare to the shoulder, a gold ring on it, the fist on the haft */
  tube(s, [[47, 29], [52, 24], [54, 17]], 5, 4.6, skin, { flat: 1 }); tube(s, [[47, 29], [52, 24], [54, 17]], 4.4, 3.8, skin); s.rect(49, 23, 6, 2, gold, { flat: 3 }); s.ell(54.5, 15, 3.6, 3.2, skin);
  /* the round shield on the left arm, frost along its rim, icicles hanging */
  s.ell(14, 40, 11, 11, steel); s.ell(14, 40, 9.4, 9.4, wood); for (const a of [0, 1, 2, 3]) { const r = a * Math.PI / 2 + .4; s.line(14, 40, 14 + Math.cos(r) * 9, 40 + Math.sin(r) * 9, s.mat('#a05a2a'), 2); }
  s.ell(14, 40, 3.2, 3.2, steel); s.ell(10, 31, 6, 2.4, ice, { flat: 3 });
  for (const [x, h] of [[8, 5], [11, 7], [15, 6], [19, 4]]) s.poly([[x - 1, 49], [x, 49 + h], [x + 1, 49]], ice);
  /* the fur mantle over the shoulders */
  s.ell(32, 24.5, 18, 7, fur); for (let i = 0; i < 9; i++) s.ell(15.5 + i * 4.1, 29.5 + (i % 2), 2.6, 3, i % 2 ? fur : furL);
  /* the head under a horned helm with a nasal guard */
  s.ell(32, 15, 7.5, 7.5, skin);
  fineEach(s, 22, 3, 43, 13, (px, py, X, Y) => { const nx = (px - 32) / 9.6, ny = (py - 12.6) / 9.2; if (nx * nx + ny * ny <= 1) s.sf(X, Y, steel, A.sphere(nx, ny)); });
  s.rect(22, 11, 21, 2, steel); s.rect(31, 11, 3, 7, steel); s.dot(32, 6, gold, 4);
  tube(s, [[24, 9], [18, 7], [14, 1]], 2.6, 1, horn); tube(s, [[40, 9], [46, 7], [50, 1]], 2.6, 1, horn);
  /* the frozen beard: braids and icicles */
  s.poly([[23, 17], [41, 17], [42, 27], [37, 35], [32, 40], [27, 35], [22, 27]], beard); s.edges(beard); for (const x of [26, 32, 38]) s.line(x, 22, x, 34 - Math.abs(x - 32) / 2, beard, 1);
  for (const [x, y, h] of [[26, 33, 5], [29, 37, 6], [32, 40, 7], [35, 37, 6], [38, 33, 5]]) s.poly([[x - 1, y], [x, y + h], [x + 1, y]], ice);
  s.ell(32, 19.5, 6, 1.8, beard, { flat: 3 });
  /* form: the helm's brow shadow over the eyes, the beard's shadow on the mail, the mantle as one heavy roll, the shield
     a shallow dome nearest us; the reflected edge */
  const F = A.FORM; F.cast(s, skin, 32, 13.4, 7.4, 1.6); F.cast(s, mail, 32, 38, 7, 3); F.vol(s, [fur, furL], 31, 25, 19, 8, { max: 3 }); F.vol(s, wood, 13, 38.6, 9, 9, { lift: .08 });
  F.vol(s, mail, 31, 33, 14, 12, { pad: .96 }); grain(s, mail, (x, y, l) => ((x + y * 2) % 4 === 0 ? Math.max(1, l - 1) : null));
  F.bounce(s, [fur, furL, mail, skin, leather, wood, steel, beard]);
  s.outline();
  for (const x of [28.6, 36.6]) { F.dab(s, x, 14.8, 1.6, 1.2, '#3a2a28'); F.dab(s, x, 14.9, 1.1, .9, '#6ac8ff'); F.dab(s, x - .3, 14.6, .5, .45, '#ffffff'); }
  s.line(27, 13, 30, 13, s.mat('#e8f4fa'), 4); s.line(35, 13, 38, 13, s.mat('#e8f4fa'), 4);
  glint(s, [[5, 20], [60, 26], [3, 56], [59, 44], [47, 2]], '#e8f8ff');
  return s; };

/* The Drowned Abbot (the Sunken Belfry): a tall drowned churchman in a sodden cope and mitre, weed hanging off him,
   barnacles on his cheek, a crozier in one hand and a censer whose smoke runs down, not up */
const tw_abbot = () => { const s = new P(64, 64), robe = s.mat('#3a5a52'), robeD = s.mat('#223832'), cope = s.mat('#5a3a4a'), bone = s.mat('#c8d4c0', { cool: '#1a3a3a' }), weed = s.mat('#3a8a5a'),
    gold = s.mat('#c8a848'), mitre = s.mat('#d8d0b0'), barn = s.mat('#e8e4d8'), hole = s.mat(['#081410', '#081410', '#0e1c18', '#0e1c18', '#0e1c18']), glow = s.mat(['#0a3028', '#3ac8a0', '#9af0d0', '#e0fff4', '#ffffff']);
  /* the crozier, its crook curled at the top */
  s.line(50, 61, 50, 8, gold, 3); s.line(51, 61, 51, 8, gold, 1); tube(s, [[50.5, 9], [51, 3], [55, 1], [58, 4], [57, 8], [55, 9]], 1.4, 1.1, gold);
  /* the robe to the ground, a ragged hem with weed trailing from it, bony feet */
  const hem = []; for (let x = 50, i = 0; x >= 14; x -= 3, i++) hem.push([x, i % 2 ? 58 : 61]); s.poly([[22, 20], [42, 20], [50, 61], ...hem, [14, 61]], robe); s.edges(robe);
  for (const x of [24, 30, 36, 42]) s.line(x, 28, x + (x - 32) / 6, 58, robeD, 1);
  s.ell(25, 61, 3.4, 1.6, bone); s.ell(38, 61, 3.4, 1.6, bone);
  /* the cope over the shoulders, a gold border, a clasp */
  s.poly([[21, 21], [43, 21], [46, 40], [32, 46], [18, 40]], cope); s.edges(cope); s.line(18, 40, 32, 46, gold, 3); s.line(32, 46, 46, 40, gold, 2); s.rect(30, 26, 4, 19, gold); s.line(30, 26, 30, 44, gold, 3); for (const y of [30, 35, 40]) s.dot(32, y, s.mat('#3a8a7a'), 3); s.ell(32, 25, 2.4, 2, gold);
  /* weed hanging off everything */
  for (const [x, y, l] of [[20, 38, 14], [27, 44, 12], [36, 44, 10], [44, 38, 16], [16, 50, 9]]) tube(s, [[x, y], [x + 1, y + l / 2], [x - 1, y + l]], .9, .5, weed);
  /* right arm out to the crozier, a wide dripping sleeve */
  tube(s, [[41, 24], [46, 30], [48, 34]], 3.6, 3.2, robe); s.ell(47, 35, 4, 3.4, robeD); s.ell(49.5, 34, 2.2, 2.2, bone);
  /* left arm down holding the censer's chain */
  tube(s, [[23, 24], [18, 31], [16, 37]], 3.6, 3.2, robe); s.ell(16, 38, 4, 3.4, robeD); s.ell(15, 40.5, 2.2, 2.2, bone);
  for (let y = 42; y <= 46; y++) s.dot(14 + (y % 2), y, gold, 3);
  s.ell(14, 50, 4.4, 3.8, gold); s.rect(11, 46, 7, 2, gold); s.poly([[11, 46], [14, 43], [17, 46]], gold); for (const x of [12, 14, 16]) s.dot(x, 50, hole, 2);
  /* the cowl, the drowned face: sunken sockets, an open jaw, barnacles */
  s.ell(32, 16, 9, 9, robeD); s.ell(32, 16, 6, 6.6, bone);
  for (const [x, y] of [[27, 18], [26, 16], [37, 19]]) s.dot(x, y, barn, 4);
  /* the mitre, two peaks, a gold band, a dripping lappet of weed */
  s.poly([[25, 11], [25, 4], [31, -1], [32, 1], [33, -1], [39, 4], [39, 11]], mitre); s.edges(mitre); s.rect(25, 9, 15, 2, gold, { flat: 3 }); s.line(32, 1, 32, 9, gold, 2);
  tube(s, [[38, 6], [41, 10], [40, 16]], .9, .6, weed);
  /* form: the robe falls as one tall volume, the cope a rounded cape over the shoulders nearest us, the cowl's shadow on
     the brow, the mitre a tall cylinder; the reflected edge */
  const F = A.FORM; F.vol(s, robe, 30, 38, 16, 26); F.vol(s, cope, 30.6, 31, 13, 13, { lift: .08 }); F.vol(s, bone, 31.4, 15.4, 6.4, 7);
  F.cast(s, bone, 32, 11.4, 6, 1.6); F.cast(s, [cope, gold], 32, 24.4, 6, 1.6); F.cyl(s, mitre, 25, 39, -1, 9); F.vol(s, robeD, 31.4, 15, 9, 9, { max: 2 });
  F.bounce(s, [robe, robeD, cope, bone, mitre]);
  s.outline();
  for (const x of [29.6, 34.6]) { F.dab(s, x, 14.4, 1.8, 1.7, '#0e1c18'); F.dab(s, x + .1, 14.8, .8, .95, '#3ac8a0'); F.dab(s, x - .2, 14.4, .45, .45, '#e0fff4'); }
  F.dab(s, 32, 19.8, 2.4, 1.4, '#0e1c18'); F.dab(s, 31, 19.2, .5, .5, '#c8d4c0'); F.dab(s, 33, 19.2, .5, .5, '#c8d4c0');
  /* the smoke going down, and bubbles going up */
  glint(s, [[13, 55], [15, 56], [12, 57], [14, 58], [11, 59], [16, 59], [13, 60], [10, 61], [15, 61], [12, 62], [17, 62], [9, 62]], '#9ab8b0'); glint(s, [[14, 56], [13, 59], [12, 61]], '#c8dcd8');
  for (const [x, y] of [[44, 14], [46, 9], [43, 4], [20, 8]]) glint(s, [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], '#9af0d0');
  glint(s, [[48, 39], [47, 42], [17, 44]], '#6ab8c8');
  return s; };

/* Forge-Mother Ashka (the Cinder Stack): a broad old smith with flame-red hair, goggles pushed up, a scorched leather
   apron and arms like anvils, a sledge raised high and a white-hot billet held in her tongs */
const tw_ashka = () => { const s = new P(64, 64), skin = s.mat('#8a4a3a', { warm: '#ffd0a0' }), hair = s.mat('#e0602a', { warm: '#ffe080' }), apron = s.mat('#6a4430'), shirt = s.mat('#a8a090'), trouser = s.mat('#4a3a34'),
    boot = s.mat('#2e221c'), glove = s.mat('#3a2a20'), iron = s.mat('#5a5a66', { warm: '#d8e0ff' }), wood = s.mat('#7a5232'), brass = s.mat('#c8a04a'), lens = s.mat('#8ad0e0', { warm: '#ffffff' }),
    hot = s.mat(['#6a1800', '#ff6a1a', '#ffb040', '#ffe080', '#ffffff']);
  /* the sledge, raised: a long haft, a heavy head with one face glowing */
  s.line(53, 26, 53, 6, wood, 3); s.line(54, 26, 54, 6, wood, 1); s.rect(45, 0, 16, 7, iron); s.rect(59, 1, 2, 5, hot, { flat: 3 }); s.rect(45, 0, 2, 7, iron, { flat: 1 });
  /* legs and boots */
  tube(s, [[26, 47], [25, 56]], 4.4, 4, trouser); tube(s, [[38, 47], [39, 56]], 4.4, 4, trouser); s.ell(24, 59.5, 6.2, 3, boot); s.ell(40, 59.5, 6.2, 3, boot);
  /* a broad body in a rolled-sleeve shirt, the leather apron over it */
  s.ell(32, 34, 13, 12, shirt); s.poly([[22, 26], [42, 26], [45, 55], [19, 55]], apron); s.edges(apron); s.rect(26, 40, 12, 7, apron, { flat: 1 }); s.line(26, 40, 37, 40, apron, 3);
  for (const [x, y] of [[23, 27], [41, 27], [20, 52], [44, 52]]) s.dot(x, y, brass, 4); for (const [x, y] of [[30, 33], [34, 50], [23, 46], [40, 36]]) s.dot(x, y, apron, 0);
  /* the left arm down and forward, tongs gripping a white-hot billet */
  s.ell(19, 27, 6.4, 5.6, skin); tube(s, [[18, 30], [15, 38], [16, 43]], 4.8, 4.4, skin, { flat: 1 }); tube(s, [[18, 30], [15, 38], [16, 43]], 4.4, 3.8, skin); s.ell(16, 45, 3.6, 3.2, glove);
  s.line(15, 47, 9, 52, iron, 2); s.line(17, 47, 11, 53, iron, 1); s.rect(3, 51, 9, 4, hot, { flat: 3 }); s.line(3, 51, 11, 51, hot, 4);
  /* the right arm up, a biceps like a loaf, the glove on the haft */
  s.ell(45, 27, 6.4, 5.6, skin); tube(s, [[46, 29], [51, 23], [53, 14]], 4.8, 4.4, skin, { flat: 1 }); tube(s, [[46, 29], [51, 23], [53, 14]], 4.4, 3.8, skin); s.ell(50, 23, 4, 3.6, skin); s.ell(53.5, 12, 3.8, 3.4, glove);
  /* the head: wild flame hair, goggles up on the brow */
  for (const [x, y, h] of [[23, 10, 9], [27, 7, 11], [32, 6, 12], [37, 7, 11], [41, 10, 9]]) s.poly([[x - 3, y + 3], [x + (x - 32) / 5, y - h + 3], [x + 3, y + 3]], hair);
  s.ell(32, 11, 10, 6, hair); s.ell(32, 16, 7.4, 7.4, skin); s.rect(24, 10, 16, 2, s.mat('#3a2a20'));
  s.ell(28.5, 10.5, 2.8, 2.4, brass); s.ell(35.5, 10.5, 2.8, 2.4, brass); s.ell(28.5, 10.5, 1.6, 1.4, lens); s.ell(35.5, 10.5, 1.6, 1.4, lens);
  s.ell(25, 19, 1.6, 2.6, hair); s.ell(39, 19, 1.6, 2.6, hair);
  /* form: the apron as a rounded front over the belly (nearest us), the shirt's chest under the chin's shadow, the
     heavy arms their own volumes, the goggles' shadow on the brow; the reflected edge */
  const F = A.FORM; F.vol(s, apron, 31, 40, 13, 16, { lift: .05 }); F.vol(s, shirt, 31, 32, 12, 10); F.cast(s, [shirt, apron], 32, 24.6, 7, 2.2); F.cast(s, skin, 32, 12.6, 7, 1.4);
  F.vol(s, skin, 31, 14.6, 7.8, 7.8, { pad: 1 }); F.cast(s, skin, 23.6, 30, 1.6, 4); F.cast(s, skin, 40.4, 30, 1.6, 4);
  F.bounce(s, [skin, apron, shirt, trouser, boot, glove, hair]);
  s.outline();
  for (const x of [29, 35]) { F.dab(s, x, 15.6, 1.5, 1.3, '#5a2a20'); F.gaze(s, x, 15.7, { rx: .8, ry: 1, col: '#ffb030', core: '#c86a10', light: '#ffffff' }); } s.line(28, 14, 30, 13, s.mat('#3a1a10'), 0); s.line(36, 14, 34, 13, s.mat('#3a1a10'), 0);
  s.line(30, 20, 34, 20, s.mat('#3a1a10'), 0); for (const [x, y] of [[27, 18], [37, 18], [33, 17]]) s.dot(x, y, skin, 1);
  glint(s, [[1, 48], [4, 46], [8, 47], [2, 44], [12, 49], [6, 43], [62, 8], [61, 10]], '#ffd060'); glint(s, [[0, 50], [5, 45], [10, 46]], '#ffffff');
  return s; };

/* The Last Bellringer (the Bell Tower of the Winds): a small, ancient monk with a tonsure and a long white beard, one hand
   cupped to his ear, the other holding up a brass bell nearly as big as he is, the peal ringing out in rings */
const tw_bellringer = () => { const s = new P(64, 64), robe = s.mat('#b8a888'), robeD = s.mat('#8a7a5a'), skin = s.mat('#e0c8a8'), beard = s.mat('#f0ece0', { cool: '#4a4a6a' }), brass = s.mat('#d0a448', { warm: '#fff0b0' }),
    iron = s.mat('#4a4a52'), wood = s.mat('#6a5a3a'), rope = s.mat('#a08050');
  /* the robe, a cowl at the shoulders, a rope belt with a hanging knot, sandalled feet */
  s.poly([[23, 24], [39, 24], [45, 60], [17, 60]], robe); s.edges(robe); for (const x of [26, 31, 36]) s.line(x, 32, x + (x - 31) / 3, 58, robeD, 1);
  s.ell(24, 61, 4.4, 1.8, skin); s.ell(38, 61, 4.4, 1.8, skin); s.line(21, 60, 27, 60, wood, 2); s.line(35, 60, 41, 60, wood, 2);
  s.line(21, 39, 41, 39, rope, 3); s.line(21, 40, 41, 40, rope, 1); tube(s, [[25, 40], [24, 46], [25, 50]], 1, .8, rope); s.ell(25, 51, 1.6, 1.6, rope);
  s.ell(31, 24.5, 11, 4.2, robeD);
  /* the left arm up, a hand cupped behind the ear */
  tube(s, [[22, 26], [16, 27], [17, 20], [22, 16]], 3.4, 2.8, robe); s.ell(22.5, 15.5, 2.6, 2.6, skin);
  /* the head: a bald crown with a white fringe, large ears, a long beard */
  s.ell(31, 15, 7.6, 7.6, skin); s.ell(23.5, 15, 1.8, 2.8, skin); s.ell(38.5, 15, 1.8, 2.8, skin);
  s.ell(25, 13, 2, 3, beard); s.ell(37, 13, 2, 3, beard); s.poly([[25, 18], [37, 18], [36, 29], [31, 36], [26, 29]], beard); s.edges(beard); s.ell(31, 19.5, 5, 1.8, beard);
  for (const x of [28, 31, 34]) s.line(x, 22, x, 32 - Math.abs(x - 31), beard, 1);
  s.ell(28, 12.5, 2.2, 1.2, beard, { flat: 3 }); s.ell(34, 12.5, 2.2, 1.2, beard, { flat: 3 });
  /* the right arm up, the bell held by its wooden handle */
  tube(s, [[39, 26], [46, 23], [50, 15]], 3.4, 2.8, robe); s.rect(49, 3, 4, 15, wood); s.ell(51, 3, 2.4, 2, wood); s.ell(50.5, 11.5, 3, 2.8, skin);
  s.ell(51, 23, 7, 5, brass); s.poly([[44, 23], [58, 23], [60, 32], [63, 36], [39, 36], [42, 32]], brass); s.rect(39, 35, 25, 2, brass);
  column(s, brass, 50.5, 12); s.line(39, 36, 63, 36, brass, 1); s.line(43, 28, 58, 28, brass, 1); s.ell(51, 39, 2.4, 2.2, iron);
  /* form: the robe as one tall volume, the cowl's roll and the beard nearest us, the bald crown catching the light, the
     beard's shadow on the robe; the reflected edge */
  const F = A.FORM; F.vol(s, robe, 30, 40, 14, 22); F.vol(s, robeD, 31, 24, 11, 4.6, { max: 3 }); F.vol(s, skin, 30.4, 13.6, 7.8, 7.8, { pad: 1 }); F.vol(s, beard, 30.6, 24, 6.6, 10, { lift: .1 });
  F.cast(s, robe, 31, 37, 5, 2); F.cast(s, skin, 31, 15.8, 5, .9);
  F.bounce(s, [robe, robeD, skin, beard, brass]);
  s.outline();
  for (const x of [28.2, 34]) { F.dab(s, x, 14.6, 1.4, 1.1, '#b89878'); F.gaze(s, x, 14.8, { rx: .75, ry: .9, col: '#3a5a8a', light: '#ffffff' }); } s.line(30, 19, 32, 19, s.mat('#6a4a3a'), 0);
  /* the peal, in rings of wind */
  const ring = (cx, cy, r, a0, a1) => { const p = []; for (let a = a0; a <= a1; a += .12) p.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]); glint(s, p, '#bfe8ff'); };
  ring(51, 30, 13, -.9, .5); ring(51, 30, 17, -.6, .25); ring(51, 30, 13, 2.6, 3.4); ring(14, 16, 6, 2.4, 3.9);
  return s; };

/* The King's Shadow (the Hollow Spire): the Hollow King's shadow stood up on its own, taller and thinner, ringed in
   violet light, crowned in jagged dark, an eclipse behind its head, a long shadow blade and a flame of night in its hand.
   Its own ramp's darkest step is violet, so the outline glows instead of vanishing on the dark stage */
const tw_shadow = () => { const s = new P(64, 64), sh = s.mat(['#9a7aff', '#211a38', '#3a2e5a', '#54447e', '#6e5aa0']), dk = s.mat(['#7a5ad8', '#120e20', '#1e1830', '#2c2446', '#3c3260']),
    crown = s.mat(['#3a2a6a', '#5a4a8a', '#7a6ab0', '#b8a0f0', '#e8d8ff']), glow = s.mat(['#2a1050', '#8a4aff', '#b08aff', '#e0d0ff', '#ffffff']);
  /* the eclipse: a dark disc with a burning corona */
  fineEach(s, 18, 0, 48, 30, (px, py, X, Y) => { const d = Math.hypot(px - 32, py - 13); if (d <= 10) s.sf(X, Y, dk, 2); else if (d <= 11.6) s.ff(X, Y, d < 10.8 ? '#e0d0ff' : '#8a4aff'); });
  /* a pool of shadow on the ground, the robe pouring down into it in tendrils */
  s.ell(32, 61, 21, 2.2, dk, { flat: 1 });
  s.poly([[25, 22], [39, 22], [46, 52], [49, 61], [43, 56], [39, 61], [35, 55], [31, 61], [27, 55], [22, 61], [19, 56], [14, 61], [18, 52]], sh); s.edges(sh);
  for (const [x0, x1] of [[29, 27], [35, 37], [24, 20], [40, 44]]) s.line(x0, 28, x1, 54, dk, 2);
  /* spiked pauldrons, the King's in shadow */
  for (const [x, d] of [[22, -1], [42, 1]]) { s.poly([[x - 4, 25], [x + d * 6, 14], [x + 4, 24]], dk); s.ell(x, 25, 5.4, 4, sh); }
  /* the left arm raised, a flame of night above its hand */
  tube(s, [[22, 27], [15, 25], [11, 18]], 2.8, 2.2, sh); s.ell(10.5, 16.5, 2.2, 2.2, dk); s.ell(10, 10, 3.4, 3.8, glow); s.poly([[7, 9], [10, 1], [13, 9]], glow);
  /* the right arm down, a long thin blade */
  tube(s, [[42, 27], [47, 33], [49, 39]], 2.8, 2.2, sh); s.poly([[48, 40], [51, 38], [63, 60], [60, 61]], dk); s.edges(dk); s.rect(46, 39, 7, 2, crown); s.ell(49.5, 39, 2.2, 2, dk);
  /* the head: smooth, featureless but for its eyes; a jagged crown */
  s.ell(32, 14, 6.6, 7.4, dk); s.rect(25, 6, 14, 2, crown); for (const [x, h] of [[25, 5], [28, 3], [32, 7], [36, 3], [39, 5]]) s.poly([[x - 1.2, 7], [x, 7 - h], [x + 1.2, 7]], crown);
  /* form: even a shadow has a shape: the robe as one tall volume, the pauldrons and the head as spheres lit by the
     eclipse's rim, the head's shadow on the chest; the violet reflected edge */
  const F = A.FORM; F.vol(s, sh, 31, 36, 15, 26); for (const x of [22, 42]) F.vol(s, sh, x - .6, 24.4, 5.4, 4, { lift: .1 }); F.vol(s, dk, 31, 13, 6.8, 7.6, { pad: 1 });
  F.cast(s, sh, 32, 23.2, 6, 1.8); F.bounce(s, [sh, dk]);
  s.outline();
  for (const x of [29.6, 34.6]) { F.dab(s, x, 13.6, 1.5, 1.1, '#8a4aff'); F.dab(s, x, 13.5, .9, .65, '#e0d0ff'); F.dab(s, x - .3, 13.3, .4, .35, '#ffffff'); }
  for (const x of [25, 32, 39]) s.dot(x, 7 - (x === 32 ? 6 : 4), glow, 4);
  glint(s, [[6, 30], [58, 20], [8, 44], [56, 46], [14, 6], [4, 22]], '#b08aff'); glint(s, [[10, 4], [9, 7]], '#ffffff');
  return s; };

const BIG = { oldtusk, grubnash, frostmaw, barnacle, morwenna, pyrrhax, zephyrion, hollowking, tw_squeak, tw_greenknight, tw_keeper, tw_rimebeard, tw_abbot, tw_ashka, tw_bellringer, tw_shadow };
/* mini-bosses and tower bosses: their own designs at twice the detail */
const fine = id => { const D = Q.data, m = D && D.MON[id]; if (!m || !(m.mini || (m.tower && /^tw_/.test(id) && !m.tower.floor) || (m.tower && A.CREATURE_SPECS[id] && A.CREATURE_SPECS[id] !== A.CREATURE_SPECS[m.base]))) return null; const f = A.CREATURE_SPECS[id]; return f ? A.atScale(2, f) : null; };
A.BIG = BIG;
/* the painter and its ramp, for the mini-bosses' own 64 x 64 drawings (js/pixel_minibosses.js) */
A.BossPainter = P; A.bossRamp = ramp; A.bossMix = mix;
/* the hand-built bosses' tools, for their profiles (js/pixel_boss_profiles.js) */
A.bossKit = { tube, grain, column, glint, ink, fineEach };
A.bigSprite = id => BIG[id] ? finishFine(BIG[id]()) : fine(id); /* the fine finish */
/* the 32 x 32 sprite of a boss, mini-boss or tower boss (lists, cards, the field-guide row, Where to fight): its own
   polished 64 x 64 drawing at half the size, so both sizes are one design with one light. Shown at k x it is painted
   at k times the detail: the drawing at k / 2 when k is even, else drawn at k and halved, each 2 x 2 block taking the
   colour most of it holds (a tie goes to the darker, so outlines, sockets and seams survive) and kept when at least
   two of its four pixels are drawn. Cached per scale; the entries in pixel_creatures.js, minibosses.js and towers.js
   ask for it. */
const lum = c => { if (!c || c[0] !== '#') return 999; const v = hex(c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c.slice(0, 7)); return v[0] * .3 + v[1] * .59 + v[2] * .11; };
const halve = (px, W, H) => { const w = W >> 1, h = H >> 1, out = new Array(w * h).fill(null);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = 2 * y * W + 2 * x, c = [px[i], px[i + 1], px[i + W], px[i + W + 1]].filter(Boolean); if (c.length < 2) continue;
    let best = null, bn = 0, bl = 0; for (const a of c) { const n = c.filter(b => b === a).length, l = lum(a); if (n > bn || (n === bn && l < bl)) { best = a; bn = n; bl = l; } } out[y * w + x] = best; }
  return out; };
const smallCache = new Map();
A.bossSmall = id => { if (!BIG[id]) return null; const k = Math.max(1, Math.round(A.scaleNow ? A.scaleNow() : 1)), key = id + '@' + k;
  let px = smallCache.get(key); if (!px) { const r = k % 2 ? k : k / 2, s = A.atScale(r / k, () => A.bigSprite(id)); if (!s) return null; const f = s.render();
    px = s.w === 32 * k ? f : halve(f, s.w, s.h); smallCache.set(key, px); if (smallCache.size > 96) smallCache.delete(smallCache.keys().next().value); }
  /* handed back as an ordinary builder sprite (its pixels fixed colours), so trophies, stamps and outlines that read
     a sprite's pixels work on it; K marks it finished (no second fine finish) */
  const sp = A.Spr(32, 32), t = sp.big || sp; if (t.w !== 32 * k) return null; for (let i = 0; i < px.length; i++) { const c = px[i]; if (!c) continue; let r = rampOf.get(c); if (!r) { r = A.ramp(c); rampOf.set(c, r); } t.px[i] = { r, fix: c }; }
  sp.K = k; sp.small = true; return sp; };
const rampOf = new Map();
A.hasBig = id =>!!BIG[id] || !!(Q.data && Q.data.MON[id] && (Q.data.MON[id].mini || (Q.data.MON[id].tower && A.CREATURE_SPECS[id] && A.CREATURE_SPECS[id] !== A.CREATURE_SPECS[Q.data.MON[id].base])));
A.creatureBigUrl = id => A.hasBig(id) ? A.url('creaturebig:' + id, () => A.bigSprite(id)) : null;
/* a creature's drawing for a picture shown at k times its size (the field guide's plate, the Trophy Hall, scenes): the
   same drawing the picture would use (big view, the 64 x 64 drawing, else the 32 x 32 view) painted at k times the
   detail, one art pixel per design px; its logical size is registered (A.natOf). big: prefer the 64 x 64 drawings. */
A.creatureFineUrl = (id, view = 'front', k = 1, big = true) => { const c = String(id).replace(/^wild_/, ''), V = A.BIG_VIEWS || {}, S = A.VIEWS || {};
  const bv = big && V[view] && V[view][c], hb = big && !bv && A.hasBig(c), sv = S[view] && S[view][c];
  const f = bv || (hb ? () => A.bigSprite(c) : sv || (A.hasCreature && A.hasCreature(c) ? () => A.creatureSprite(c) : null)); if (!f) return null;
  const key = (bv ? 'creaturebig:' + view + ':' : hb ? 'creaturebig:' : 'creature:' + view + ':') + c;
  return A.fineUrl ? A.fineUrl(key, k, f) : A.url(key, f); };
})();
