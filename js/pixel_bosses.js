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
   original painter, pixel for pixel. The result's .big is the fine drawing (A.toCanvas draws it).
   K may be fractional (owner, 13 Dec 2026: "Paint each boss at its exact height"; only the fight stage asks for it): a
   logical pixel x is then the fine pixels whose centres fall in it, E(x) = ceil(x*K - .5) up to E(x + 1) - 1 (blocks of
   two or three fine pixels side by side, never overlapping), the grid is E(w) x E(h), and a stroke is round(K) wide. At
   a whole-number K, E(x) = x*K: the painter is unchanged. */
class P {
  constructor(w, h) { const K = this.K = A.detailNow ? A.detailNow() : Math.max(1, Math.round(A.scaleNow ? A.scaleNow() : 1)); this.w = w; this.h = h; this.W = this.E(w); this.H = this.E(h);
    this.m = new Array(this.W * this.H).fill(null); this.l = new Array(this.W * this.H).fill(2); this.mats = []; this.fixed = new Map();
    if (K !== 1) { const self = this; this.big = { w: this.W, h: this.H, render: () => self.renderFine() }; } }
  /* the first fine pixel of logical pixel x (pixelart.js fineEdge) */
  E(x) { return Math.ceil(x * this.K - .5); }
  mat(base, o) { this.mats.push(Array.isArray(base) ? base : ramp(base, o)); return this.mats.length - 1; }
  sf(X, Y, m, l) { if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return; const i = Y * this.W + X; this.m[i] = m; this.l[i] = l; this.fixed.delete(i); }
  gf(X, Y) { if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return null; return this.m[Y * this.W + X]; }
  at(X, Y) { return [Math.floor((X + .5) / this.K), Math.floor((Y + .5) / this.K)]; }
  set(x, y, m, l = 2) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const X1 = this.E(x + 1), Y1 = this.E(y + 1); for (let Y = this.E(y); Y < Y1; Y++) for (let X = this.E(x); X < X1; X++) this.sf(X, Y, m, l); }
  get(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; return this.m[Math.min(this.E(y), this.H - 1) * this.W + Math.min(this.E(x), this.W - 1)]; }
  fix(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const X1 = this.E(x + 1), Y1 = this.E(y + 1);
    for (let Y = this.E(y); Y < Y1; Y++) for (let X = this.E(x); X < X1; X++) { const i = Y * this.W + X; if (this.m[i] == null) this.m[i] = -1; this.fixed.set(i, c); } }
  ff(X, Y, c) { if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return; const i = Y * this.W + X; if (this.m[i] == null) this.m[i] = -1; this.fixed.set(i, c); }
  ell(cx, cy, rx, ry, m, o = {}) { const K = this.K; for (let Y = Math.floor((cy - ry) * K); Y <= Math.ceil((cy + ry) * K); Y++) for (let X = Math.floor((cx - rx) * K); X <= Math.ceil((cx + rx) * K); X++) {
    const nx = ((X + .5) / K - cx) / rx, ny = ((Y + .5) / K - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue; this.sf(X, Y, m, o.flat != null ? o.flat : A.sphere(nx, ny)); } }
  rect(x, y, w, h, m, o = {}) { const K = this.K; x = this.E(Math.round(x)); y = this.E(Math.round(y)); w = Math.round(w * K); h = Math.round(h * K);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let lv = o.flat != null ? o.flat : 2; if (o.flat == null) { if (j === 0 || i === 0) lv = 3; if (j === h - 1 || i === w - 1) lv = 1; } this.sf(x + i, y + j, m, lv); } }
  poly(pts, m, o = {}) { const K = this.K, Pt = pts.map(([a, b]) => [a * K, b * K]), xs = Pt.map(p => p[0]), ys = Pt.map(p => p[1]); const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    const n = Pt.length, PX = Pt.map(p => p[0]), PY = Pt.map(p => p[1]), lv = o.flat != null ? o.flat : 2;
    for (let y = y0; y <= y1; y++) { const yc = y + .5; for (let x = x0; x <= x1; x++) { let inside = false; for (let i = 0, j = n - 1; i < n; j = i++) { const xi = PX[i], yi = PY[i], xj = PX[j], yj = PY[j]; if ((yi > yc) !== (yj > yc) && x + .5 < (xj - xi) * (yc - yi) / (yj - yi) + xi) inside = !inside; }
      if (inside) this.sf(x, y, m, lv); } } }
  /* a one-pixel stroke: K fine pixels wide (round(K) at a fractional K), placed on the fine grid so diagonals step finely */
  line(x0, y0, x1, y1, m, lv = 2) { const K = this.K; if (K === 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, lv); return; }
    const kb = Math.max(1, Math.round(K)), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K); for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * K), Y = Math.round((y0 + (y1 - y0) * i / n) * K); for (let j = 0; j < kb; j++) for (let q = 0; q < kb; q++) this.sf(X + q, Y + j, m, lv); } }
  thick(x0, y0, x1, y1, m, w = 2) { const K = this.K, kb = Math.max(1, Math.round(K)), wk = Math.max(1, Math.round(w * K)), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K);
    for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * K), Y = Math.round((y0 + (y1 - y0) * i / n) * K); for (let a = 0; a < wk; a++) for (let j = 0; j < kb; j++) this.sf(X + a, Y + j, m, a === 0 ? 3 : a === wk - 1 ? 1 : 2); } }
  dot(x, y, m, lv) { this.set(x, y, m, lv); }
  /* edge light for flat shapes: lit where open to the top left, shaded where open to the bottom right (one fine pixel) */
  edges(m) { for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { if (this.gf(x, y) !== m) continue; const i = y * this.W + x;
    if (this.gf(x, y - 1) !== m || this.gf(x - 1, y) !== m) this.l[i] = Math.max(this.l[i], 3); if (this.gf(x, y + 1) !== m || this.gf(x + 1, y) !== m) this.l[i] = Math.min(this.l[i], 1); } }
  /* the outline: every empty fine pixel touching a shape takes the darkest colour of what it touches */
  outline() { const add = []; for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { if (this.gf(x, y) != null) continue; const n = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => this.gf(x + a, y + b)).filter(v => v != null && v >= 0);
    if (n.length) add.push([x, y, n[0]]); } for (const [x, y, m] of add) { this.m[y * this.W + x] = m; this.l[y * this.W + x] = 0; } }
  renderFine() { const out = new Array(this.W * this.H).fill(null); for (let i = 0; i < out.length; i++) { if (this.fixed.has(i)) out[i] = this.fixed.get(i); else if (this.m[i] != null && this.m[i] >= 0) out[i] = this.mats[this.m[i]][this.l[i]]; } return out; }
  /* at K = 1 the drawing itself; at K > 1 each logical pixel's top-left fine pixel (the fine drawing is .big) */
  render() { const f = this.renderFine(); if (this.K === 1) return f; const out = new Array(this.w * this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) out[y * this.w + x] = f[Math.min(this.E(y), this.H - 1) * this.W + Math.min(this.E(x), this.W - 1)]; return out; }
}
/* walk every fine pixel of material m: f(x, y, light) in logical coordinates, returning a new light step or null */
const grainOf = (s, m, f) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (s.m[i] !== m) continue; const v = f(Math.floor((X + .5) / K), Math.floor((Y + .5) / K), s.l[i], (X + .5) / K - .5, (Y + .5) / K - .5); if (v != null) s.l[i] = v; } }; /* the last two: the fine pixel's own position, for lighting */
A.bossGrain = grainOf;
/* the fine finish (owner, 5 Dec 2026, one pixel size): what set, dot, fix and hand-placed rows paint fills whole
   K x K blocks, so eyes, teeth, studs and painted marks would still step in old-size stairs on a fine drawing. After
   the drawing is done, every one-colour block is looked at against the edges of its four neighbours and its corners are
   cut along the fine grid (EPX's rule, carried to any K: where the blocks above and to the left share a colour the
   block's top-left corner takes it on a 45-degree line, and so on), so stairs of blocks become fine diagonals; other
   convex corners (a lone eye, a glint, a stud, a tooth) are rounded off a little at K 3 and up. It only moves colours between neighbours: no new colour,
   palette or silhouette, and K = 1 (cards, menus, the 1x drawings) is untouched, pixel for pixel. */
const smoothFine = (src, W, H, K) => { if (!(K > 1)) return src; const out = src.slice(), U = {}, E = x => Math.ceil(x * K - .5); /* a fractional K: blocks of uneven size (pixelart.js fineEdge) */
  const at = (X, Y) => (X < 0 || Y < 0 || X >= W || Y >= H) ? null : src[Y * W + X];
  /* one colour along a run of n fine pixels, or U when it is mixed */
  const run = (X, Y, dx, dy, n) => { const v = at(X, Y); for (let i = 1; i < n; i++) if (at(X + dx * i, Y + dy * i) !== v) return U; return v; };
  for (let by = 0; E(by + 1) <= H; by++) for (let bx = 0; E(bx + 1) <= W; bx++) { const X0 = E(bx), Y0 = E(by), kw = E(bx + 1) - X0, kh = E(by + 1) - Y0, c = src[Y0 * W + X0]; let one = true;
    if (kw < 2 || kh < 2) continue;
    for (let j = 0; j < kh && one; j++) for (let i = 0; i < kw; i++) if (src[(Y0 + j) * W + X0 + i] !== c) { one = false; break; }
    if (!one) continue;
    const kk = (kw + kh) / 2, half = kk / 2, dotR = kk / 4;
    const n = run(X0, Y0 - 1, 1, 0, kw), s = run(X0, Y0 + kh, 1, 0, kw), w = run(X0 - 1, Y0, 0, 1, kh), e = run(X0 + kw, Y0, 0, 1, kh);
    const cut = (v, f) => { for (let j = 0; j < kh; j++) for (let i = 0; i < kw; i++) if (f(i, j)) out[(Y0 + j) * W + X0 + i] = v; };
    /* each corner: a full 45-degree cut where EPX takes it, else (K 3 and up) a small round-off of a convex corner */
    const corner = (a, b, o1, o2, f) => { if (a === U || a !== b || a === c) return; cut(a, (i, j) => f(i, j) < (a !== o1 && b !== o2 ? half : kk >= 3 ? dotR : 0)); };
    corner(n, w, e, s, (i, j) => i + j); corner(n, e, w, s, (i, j) => (kw - 1 - i) + j);
    corner(s, w, e, n, (i, j) => i + (kh - 1 - j)); corner(s, e, w, n, (i, j) => (kw - 1 - i) + (kh - 1 - j)); }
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

/* ================= the tower bosses at 64 x 64, front on: the 32 x 32 card sprite is this drawing halved, and each one's true profile is in js/pixel_boss_profiles.js ================= */

/* ================= Old Squeak, King of Rats (the Old Granary), front on (docs/anatomy/mammals.md tw_squeak; his profile
   is in js/pixel_boss_profiles.js): a black rat reared up on his hind legs as rats do to look about, crowned and
   cloaked. From the front a rat is a pear, widest at the haunches: the thighs bulge either side with the knees hidden in
   the fur, the long plantigrade hind feet set heels down and splayed a little out (from the front they are short), the
   small hands held at the chest (a rat's forelimbs reach only to its mouth): the right hugs his wedge of stolen cheese,
   the left holds up the dinner fork he uses for a sceptre. The head a touch large, its snout coming at us (the nose and
   buck teeth on the centre line, the eyes on the sides), the black rat's big round ears, the thimble for a crown; the
   red cloak hangs behind him to the floor, and the naked tail props him up behind and curls round to one side. */
const tw_squeak = () => { const F = A.FORM, s = new P(64, 64), fur = s.mat('#9a8a70'), furD = s.mat('#6a5a48'), cream = s.mat('#d8c8b0'), pink = s.mat('#e0a0a0'), gold = s.mat('#e8c860'), cloak = s.mat('#b0383a'),
    ermine = s.mat('#efe8dc', { cool: '#3a3a5a' }), fork = s.mat('#b8c0cc', { warm: '#ffffff' }), cheese = s.mat('#f0c040'), tooth = s.mat('#f4ecd8'), lining = s.mat('#7a2228');
  /* the tail, propping him up behind and curling round on the floor to his right */
  tube(s, [[24, 56.4], [14, 58.4], [6, 57.6], [3, 53.4], [5.6, 50]], 2.2, .8, pink);
  /* the cloak behind him, from the shoulders to the floor, its lining showing at the open front, an ermine hem */
  s.poly([[23, 24], [41, 24], [49.6, 58.4], [14.4, 58.4]], cloak); s.poly([[25, 40], [39, 40], [43, 58.4], [21, 58.4]], lining); s.edges(cloak);
  s.rect(14, 56, 36, 3, ermine); for (const x of [17, 23, 41, 47]) s.dot(x, 57, s.mat('#1a1418'), 2);
  /* the hind legs: the thighs bulging out, the knees hidden in them, short shanks to the heels, the feet splayed */
  s.ell(24, 49.6, 7.2, 7.8, fur); s.ell(40, 49.6, 7.2, 7.8, fur);
  tube(s, [[24.4, 53], [23.4, 57]], 2.6, 2.2, fur); tube(s, [[39.6, 53], [40.6, 57]], 2.6, 2.2, fur);
  s.poly([[20.4, 56.6], [26, 56.6], [26.4, 59.6], [17.8, 59.6]], pink); s.poly([[38, 56.6], [43.6, 56.6], [46.2, 59.6], [37.6, 59.6]], pink);
  /* the body: a pear, the chest narrow under the head, the belly pale */
  s.ell(32, 44.6, 11.6, 11.4, fur); s.ell(32, 33, 8.6, 8.6, fur); s.ell(32, 43, 6.6, 9.6, cream);
  /* a chain of office across the chest */
  for (let i = 0; i <= 10; i++) s.dot(26 + i * 1.2, 27.6 + Math.sin(i / 10 * Math.PI) * 4.6, gold, i % 2 ? 1 : 3); s.ell(32, 32.6, 2.2, 2.2, gold);
  /* the arms: short, the elbows at the sides, the hands at the chest */
  tube(s, [[25.6, 28.6], [22.6, 33], [26, 36.4]], 2.8, 2.4, fur); tube(s, [[38.4, 28.6], [41.2, 33.2], [44.2, 33]], 2.8, 2.4, fur); s.ell(45.6, 32.8, 2, 2.2, pink);
  /* the cheese, hugged to the chest in his right hand */
  s.poly([[23.4, 34.4], [33.6, 32.6], [33.6, 39], [23.4, 39]], cheese); s.edges(cheese); for (const [x, y] of [[26, 37], [30, 35.4], [31.4, 37.8]]) s.dot(x, y, cheese, 1); s.ell(27, 36.6, 2.2, 1.8, pink);
  /* the head: big round ears, the skull, the snout coming at us, the nose and the buck teeth on the centre line */
  s.ell(22.6, 9.4, 5, 5.4, fur); s.ell(41.4, 9.4, 5, 5.4, fur); s.ell(22.8, 9.8, 3.2, 3.6, pink); s.ell(41.2, 9.8, 3.2, 3.6, pink);
  s.ell(32, 16.6, 8, 7.4, fur); s.ell(32, 21.4, 4.6, 4.2, fur); s.ell(32, 22.6, 3.2, 2.4, cream); s.ell(32, 23.2, 1.8, 1.3, pink);
  s.rect(30.8, 25.4, 2.4, 2.6, tooth);
  /* the thimble, worn as a crown, a little too small */
  s.rect(28, 3.6, 8, 6.4, gold); s.ell(32, 3.6, 4, 2, gold); s.rect(27, 9.2, 10, 2, gold, { flat: 1 }); grain(s, gold, (x, y, l) => (y >= 4 && y <= 8 && (x + y) % 2 === 0 && x % 2 === 0 ? Math.max(1, l - 1) : null));
  /* the fork, held up in his left hand like a sceptre, in front of his ear */
  s.line(45.4, 44, 45.4, 11, fork, 3); s.line(46.2, 44, 46.2, 11, fork, 1); s.rect(42.4, 9, 7, 2, fork); for (const x of [42.4, 44.4, 46.4, 48.4]) s.rect(x, 2.4, 1, 6.8, fork, { flat: x === 42.4 ? 4 : 3 }); s.ell(45.6, 32.8, 2, 2.2, pink);
  /* form: the cloak falls behind as one volume, the pear of the body nearest us at the belly, the haunches round, the
     head's shadow on the chest and chain, the thimble a little cylinder; the reflected edge */
  F.vol(s, [cloak, lining], 32, 40, 18, 20, { max: 3 }); F.vol(s, fur, 32, 43, 11.6, 11.4, { pad: .95 }); F.vol(s, cream, 31, 41.4, 6.6, 9.6, { lift: .15 });
  for (const x of [24, 40]) F.vol(s, fur, x - .6, 48.6, 7.2, 7.8, { pad: .95, lift: .05 });
  F.vol(s, fur, 31, 15.6, 8.4, 7.6, { pad: 1 }); F.vol(s, fur, 31.4, 20.6, 4.6, 4.2, { lift: .2 }); F.cast(s, [fur, cream, cheese], 32, 25.8, 7, 1.8); F.cyl(s, gold, 28, 36, 2, 10); F.cast(s, fur, 32, 12, 6, 1.2);
  F.bounce(s, [fur, cloak, cream, pink, cheese, lining]);
  s.outline();
  for (const x of [26.4, 37.6]) { F.dab(s, x, 16, 1.7, 1.6, '#5a4a3a'); F.gaze(s, x, 16.1, { rx: .95, ry: 1.15, col: '#1a1a1a', light: '#ffffff' }); }
  F.ink(s, 32, 23.8, 32, 24.8, '#3a1a1a', .25); F.ink(s, 32, 25.4, 32, 28, '#8a7a68', .2);
  for (const [y, d] of [[21.4, -1.4], [22.8, 0], [24.2, 1.4]]) { F.ink(s, 37.4, y, 44.6, y + d, '#e8dcc8', .2); F.ink(s, 26.6, y, 19.4, y + d, '#e8dcc8', .2); }
  s.dot(32, 32.6, s.mat('#e0403a'), 4);
  return s; };

/* ================= The Green Knight (the Watchtower in the Wood), front on (owner, 12 Dec 2026: he follows the poem;
   docs/anatomy/humanoids.md tw_greenknight): Sir Gawain and the Green Knight's "half a giant", green all over: green
   skin, green hair to his shoulders and a beard like a bush on his chest, red eyes, and no helm, mail or shield. He is
   dressed, not armoured: a straight green coat tight to his body, broad at the shoulders and chest and slim at the
   waist under a gold belt, its skirt to mid-thigh; a mantle lined with pale fur hanging behind, its hood thrown back
   on the shoulders; green hose clinging to his calves, gold spurs at the heels. In one hand the holly bough ("greatest in
   green when groves are bare"), hanging at his side; in the other the great axe, its butt on the floor and the long
   bearded head as high as his own, the haft bound in iron. A big man's body at three heads: the hips at 61% of the
   body below the chin, thigh and shank equal with the knees shown, the elbows at the waist, the hands at the crotch. */
const tw_greenknight = () => { const F = A.FORM, s = new P(64, 64), skin = s.mat('#b4dc86', { warm: '#f8ffe0' }), hair = s.mat('#3c7a28'), hairD = s.mat('#2a5a1a'), coat = s.mat('#2a7c56', { warm: '#e0ffc0' }), sleeve = s.mat('#2e8a5c'),
    mantle = s.mat('#1c4a3a'), fur = s.mat('#e6ead8', { cool: '#2a3a4a' }), hose = s.mat('#3e7430'), shoe = s.mat('#264a24'), gold = s.mat('#e0b840', { warm: '#fff4c0' }), wood = s.mat('#6a5630'),
    iron = s.mat('#6a7a6e'), steel = s.mat('#b8d0b8', { warm: '#ffffff' }), leaf = s.mat('#2e7a2e', { warm: '#d8ffb0' }), berry = s.mat('#d83030', { warm: '#ffd0c0' });
  const holly = (x, y, a, L = 3.4) => { const c = Math.cos(a), sn = Math.sin(a), pts = [];
    for (const [t, w] of [[0, 0], [.2, .9], [.35, .5], [.55, 1.1], [.72, .55], [.88, .9], [1, 0]]) pts.push([x + c * L * t - sn * w, y + sn * L * t + c * w]);
    for (const [t, w] of [[.88, .9], [.72, .55], [.55, 1.1], [.35, .5], [.2, .9]]) pts.push([x + c * L * t + sn * w, y + sn * L * t - c * w]);
    s.poly(pts, leaf); };
  /* the mantle behind him, from the shoulders to the calves, its fur lining at the hem */
  s.poly([[21, 22], [43, 22], [47.6, 52], [16.4, 52]], mantle); s.poly([[16.4, 50.4], [47.6, 50.4], [47.8, 52.6], [16.2, 52.6]], fur);
  /* the great axe in his left hand: the butt on the floor, the haft bound in iron, the bearded head as high as his */
  tube(s, [[48.2, 59.4], [48.2, 3]], 1.05, 1.05, wood); for (let y = 8; y < 58; y += 6.4) s.rect(47, y, 2.4, 1.2, iron, { flat: 2 });
  s.poly([[49, 4], [52, 3.4], [55.4, .8], [58.4, 1.2], [60.4, 5], [61.2, 10], [60.6, 15], [58.6, 19.4], [55.6, 22.4], [53.4, 21.6], [53.2, 16.6], [51.6, 12.4], [49, 12]], steel); s.edges(steel);
  s.poly([[47.6, 6.4], [43.4, 7.6], [47.6, 9.6]], steel); s.rect(46.8, 3.6, 3, 9.6, iron); s.line(54.6, 6.6, 56.6, 13.4, gold, 3); s.line(56.6, 13.4, 55.6, 18.6, gold, 3);
  /* the legs in green hose: the right takes his weight, the left knee a little bent and its foot turned out */
  tube(s, [[28.4, 36], [27.8, 47]], 3.6, 3, hose); tube(s, [[27.8, 47], [27.4, 57.6]], 3, 2, hose); s.ell(27.8, 47, 2.2, 1.8, hose);
  tube(s, [[35.6, 36], [37, 46.6]], 3.6, 3, hose); tube(s, [[37, 46.6], [37.8, 57.6]], 3, 2, hose); s.ell(37, 46.6, 2.2, 1.8, hose);
  s.poly([[24.6, 56.4], [30, 56.4], [30.4, 59.6], [22.4, 59.6]], shoe); s.poly([[35, 56.4], [40.4, 56.4], [42.6, 59.6], [35, 59.6]], shoe);
  /* the hair, spread like a cape behind his shoulders, its locks ending in waves */
  s.poly([[24.4, 8], [22.4, 18], [21.4, 25.4], [23.4, 26.6], [25, 25.4], [26.6, 26.8], [28.6, 25], [32, 24], [35.4, 25], [37.4, 26.8], [39, 25.4], [40.6, 26.6], [42.6, 25.4], [41.6, 18], [39.6, 8]], hair);
  /* the coat: broad at the chest and shoulders, slim at the waist, the skirt flaring to mid-thigh */
  s.poly([[25.4, 32.6], [38.6, 32.6], [42.8, 44.2], [21.2, 44.2]], coat); s.line(32, 34, 32, 43.6, coat, 1);
  s.poly([[21.6, 23], [42.4, 23], [41.4, 28.6], [38.6, 33.2], [25.4, 33.2], [22.6, 28.6]], coat); s.edges(coat);
  s.ell(23, 25, 3.8, 3.6, sleeve); s.ell(41, 25, 3.8, 3.6, sleeve);
  s.rect(25, 32, 14, 2.2, gold); s.ell(32, 33.1, 1.8, 1.6, gold); for (let x = 22.4; x < 42; x += 2.4) s.dot(x, 43.4, gold, 3);
  /* the hood thrown back: a roll of fur round the shoulders */
  s.ell(32, 22.6, 11.6, 2.6, fur);
  /* his right arm hanging, the holly bough in his hand, leaves and berries */
  tube(s, [[23, 24.6], [21.6, 31.2]], 3.2, 2.8, sleeve); tube(s, [[21.6, 31.2], [20.8, 37.2]], 2.8, 2.4, sleeve); s.rect(18.4, 35.6, 5, 1.6, fur, { flat: 3 }); s.ell(20.8, 38.8, 1.8, 2, skin);
  tube(s, [[20.2, 40], [15.4, 46.6], [12.6, 51.4]], .7, .45, wood); tube(s, [[16.4, 45.4], [18.6, 50.6]], .5, .4, wood); tube(s, [[14, 49], [9.6, 48.6]], .5, .4, wood);
  for (const [x, y, a] of [[19, 41.6, 2.2], [17.2, 43, .6], [15, 44.6, 2.6], [15.6, 47.2, .3], [12.6, 47.2, 2.1], [17.6, 47.6, 1.3], [10.8, 49.6, 2.7], [13.6, 51, 1.6], [18.6, 50.6, 1.2], [9.4, 47.2, 3.6], [11.6, 52.8, 1.9]]) holly(x, y, a);
  for (const [x, y] of [[16.2, 45.2], [17, 46], [15.4, 46.2], [12.8, 49.6], [13.6, 50.4], [18.2, 49.4]]) s.ell(x, y, .75, .75, berry);
  /* his left arm, the hand round the haft */
  tube(s, [[41, 24.6], [43, 31.2]], 3.2, 2.8, sleeve); tube(s, [[43, 31.2], [45.6, 36.8]], 2.8, 2.4, sleeve); s.poly([[43.4, 35.4], [47.4, 34.4], [48, 36], [44, 37]], fur, { flat: 3 }); s.ell(47.2, 37.8, 1.8, 2.2, skin);
  /* the head: long green hair from a parting to the shoulders, a face of green skin, a beard like a bush on his chest */
  s.ell(32, 9.4, 7.8, 7.2, hair); s.poly([[24.6, 9], [24, 20.6], [26.2, 22.4], [27.2, 13]], hair); s.poly([[39.4, 9], [40, 20.6], [37.8, 22.4], [36.8, 13]], hair);
  s.ell(32, 12, 6.2, 7.4, skin); s.ell(25.8, 12.6, 1.1, 1.9, skin); s.ell(38.2, 12.6, 1.1, 1.9, skin);
  s.poly([[26.4, 15], [37.6, 15], [38.6, 20.6], [36.6, 26.6], [32, 29.6], [27.4, 26.6], [25.4, 20.6]], hair); s.edges(hair); for (const x of [29, 32, 35]) s.line(x, 21, x + (x - 32) / 5, 28 - Math.abs(x - 32) / 2, hairD, 1);
  s.ell(32, 16.8, 3.2, 1.8, skin); s.poly([[31, 10.6], [33, 10.6], [33.6, 15], [32, 15.8], [30.4, 15]], skin);
  s.poly([[29, 15.6], [32, 14.8], [35, 15.6], [36.4, 18.4], [34.4, 17], [32, 16.4], [29.6, 17], [27.6, 18.4]], hairD);
  s.poly([[25, 5.6], [32, 2], [39, 5.6], [36.6, 7.4], [32, 5], [27.4, 7.4]], hair);
  /* form: the coat's chest a broad volume and the skirt below the belt, the beard's shadow on the chest, the hair a dome,
     the face lit from the top left, the legs as columns with the knees as caps; the reflected edge */
  F.vol(s, coat, 31, 27, 11, 7, { pad: 1.05 }); F.vol(s, coat, 31.4, 38.6, 11, 6.4); F.cast(s, [coat, fur], 32, 30.4, 6, 2); F.vol(s, mantle, 32, 38, 18, 16, { max: 2 });
  F.vol(s, hair, 31, 8, 7.8, 7.2); F.vol(s, hair, 31.4, 21, 6.4, 8.6, { lift: .1 }); F.vol(s, skin, 31.2, 11.2, 6.2, 7.4, { pad: 1 }); F.cast(s, skin, 32, 8.6, 6, 1.2);
  F.vol(s, [sleeve], 22, 30, 4, 8, { lift: .05 }); F.vol(s, [sleeve], 43, 30, 4, 8);
  for (const [x0, x1] of [[24.4, 31.6], [33.6, 40.6]]) F.cyl(s, hose, x0, x1, 36, 58); for (const x of [27.8, 37]) F.vol(s, hose, x - .4, 46.4, 2.2, 1.8, { lift: .25 });
  F.cast(s, hose, 32, 44.8, 8, 1, 1); F.cyl(s, wood, 47, 49.4, 3, 59); F.vol(s, steel, 54, 9, 7, 10, { lift: .05 }); F.vol(s, fur, 31, 22, 11, 2.6, { lift: .1 });
  F.bounce(s, [skin, hair, coat, sleeve, mantle, hose, shoe, fur, leaf]);
  s.outline();
  for (const x of [29.2, 34.8]) { F.dab(s, x, 12.2, 1.6, 1.2, '#4a6e34'); F.gaze(s, x, 12.4, { rx: .85, ry: .95, col: '#d83a2a', core: '#901a14', light: '#fff0e0' }); }
  F.ink(s, 26.8, 10, 30.6, 10.8, '#2a4a1a', .5); F.ink(s, 37.2, 10, 33.4, 10.8, '#2a4a1a', .5); F.ink(s, 30, 18.2, 34, 18.2, '#2a4a1a', .3);
  for (const [x0, y0, x1, y1] of [[25.4, 10, 23.4, 24.6], [38.6, 10, 40.6, 24.6], [28, 4.4, 26, 9.6], [36, 4.4, 38, 9.6], [32, 2.6, 32, 4.6]]) F.ink(s, x0, y0, x1, y1, '#2a5a1a', .2);
  for (const [x, y] of [[16.4, 45], [12.6, 49.4], [18, 49.2]]) F.dab(s, x - .2, y - .2, .25, .25, '#ffe0d0');
  for (const [x, d] of [[22.4, -1], [41.6, 1]]) { F.dab(s, x + d * 1.4, 58.4, .8, .8, '#e0b840'); F.ink(s, x + d * 1.4, 58.4, x + d * 2.6, 58.4, '#e0b840', .2); }
  return s; };

/* ================= The Keeper of the Lamp (the Old Lighthouse), front on (owner, 12 Dec 2026: he keeps his giant size,
   2.3 m, drawn with a giant's proportions; docs/anatomy/humanoids.md tw_keeper and Part 1.4): a stout old lighthouse
   keeper the size of a door, so his head is smaller to his body (about 3.2 heads, under the cap) and his build heavy:
   the trapezius rising to the jaw so the beard sits on the shoulders, the barrel chest and the belly low over the
   belt, column legs a little apart with the knees shown, the hips at 61% of the body below the chin. The double-
   breasted pea coat to the hip with its two columns of brass buttons, the peaked cap and its badge, the beard like sea
   foam, bushy brows, a red nose and a short pipe. His left arm is raised from a lifted shoulder, the elbow out and the
   lamp held high over his head and blazing; his right hangs with the oil can, its spout dripping. */
const tw_keeper = () => { const F = A.FORM, s = new P(64, 64), coat = s.mat('#3a4a60'), coatD = s.mat('#283448'), sleeve = s.mat('#40526a'), skin = s.mat('#d8b8a0'), nose = s.mat('#e0907a'), beard = s.mat('#e8eaec', { cool: '#3a4a6a' }), cap = s.mat('#222a38'),
    brass = s.mat('#c8983a'), boot = s.mat('#2a2420'), trouser = s.mat('#4a4a52'), lamp = s.mat(['#6a4a10', '#f4c860', '#f4e08a', '#fff4c0', '#ffffff']), pipe = s.mat('#6a4428'), scarf = s.mat('#9a3a34');
  /* the legs, heavy columns a little apart, the knees shown; the boots broad */
  tube(s, [[27.4, 35.6], [26.8, 46.4]], 4.4, 3.8, trouser); tube(s, [[26.8, 46.4], [26.4, 56.6]], 3.8, 3.4, trouser); s.ell(26.8, 46.4, 2.6, 2, trouser);
  tube(s, [[36.6, 35.6], [37.2, 46.4]], 4.4, 3.8, trouser); tube(s, [[37.2, 46.4], [37.6, 56.6]], 3.8, 3.4, trouser); s.ell(37.2, 46.4, 2.6, 2, trouser);
  s.poly([[22, 54.4], [30.6, 54.4], [31, 59.6], [20.6, 59.6]], boot); s.poly([[33.4, 54.4], [42, 54.4], [43.4, 59.6], [33, 59.6]], boot);
  /* the pea coat: broad across the shoulders, the barrel chest, the belly low and round, the skirt to the hip */
  s.poly([[20.6, 22.4], [43.4, 22.4], [44.6, 32], [45.6, 42.6], [18.4, 42.6], [19.4, 32]], coat); s.ell(32, 34.6, 12, 8.6, coat); s.edges(coat);
  s.poly([[26.6, 22.4], [32, 30.6], [37.4, 22.4], [40.6, 22.4], [32, 33.6], [23.4, 22.4]], coatD); s.line(32, 33, 32, 42, coatD, 1);
  for (const y of [26.6, 30.6, 34.6, 38.6]) { s.ell(28.4, y, .9, .9, brass); s.ell(35.6, y, .9, .9, brass); } s.rect(18.6, 41.6, 27, 1.2, coatD, { flat: 1 });
  /* the shoulders: the right low with the hanging arm, the left lifted with the raised one */
  s.ell(22, 24.6, 4.4, 4, sleeve); s.ell(42.4, 23.4, 4.4, 4.2, sleeve);
  /* his right arm hanging, the oil can in his fist, the spout dripping */
  tube(s, [[21.4, 25], [19.6, 30.8]], 3.6, 3.2, sleeve); tube(s, [[19.6, 30.8], [19.2, 36.6]], 3.2, 2.8, sleeve); s.ell(19.4, 38.4, 2.4, 2.2, skin);
  s.ell(18.8, 45, 4.4, 3.8, brass); s.rect(15.4, 40, 6.8, 2, brass); s.poly([[15.4, 40], [18.8, 38.4], [22.2, 40]], brass); tube(s, [[15.4, 44], [11, 40], [9, 39.2]], 1.1, .6, brass);
  /* his left arm raised from the lifted shoulder: the elbow out, the forearm up, the lamp held high over his head */
  tube(s, [[42.6, 23.2], [49, 18]], 3.6, 3.2, sleeve); tube(s, [[49, 18], [50.6, 11.6]], 3.2, 2.8, sleeve); s.ell(50.8, 10.2, 2.4, 2.2, skin);
  s.rect(46.6, 7.6, 8.4, 1.6, brass); s.rect(47.2, 1.6, 7.2, 6, lamp, { flat: 3 }); s.ell(50.8, 4.6, 2, 2.4, lamp, { flat: 4 }); s.line(47, 1.4, 47, 7.6, brass, 2); s.line(54.6, 1.4, 54.6, 7.6, brass, 2);
  s.poly([[46.4, 1.6], [50.8, -1.4], [55.2, 1.6]], brass); s.line(50.6, 1.6, 50.6, 7.6, brass, 2);
  /* a scarf at the throat under the beard */
  s.ell(32, 22, 7, 2, scarf);
  /* the head, small for his size: brows, the red nose, the beard like sea foam over the shoulders, a short pipe */
  s.ell(32, 12.6, 6.4, 6.8, skin); s.ell(25.6, 13.4, 1.2, 1.8, skin); s.ell(38.4, 13.4, 1.2, 1.8, skin);
  s.poly([[25, 14.6], [39, 14.6], [40.6, 20.4], [38.4, 25.4], [32, 28.4], [25.6, 25.4], [23.4, 20.4]], beard); s.edges(beard); s.ell(32, 17.4, 4.2, 1.8, beard);
  for (const x of [28.6, 32, 35.4]) s.line(x, 21, x + (x - 32) / 6, 26.6 - Math.abs(x - 32) / 2, beard, 1);
  s.ell(32.6, 15.2, 2, 1.8, nose); s.ell(29, 10.8, 2.4, 1.1, beard, { flat: 3 }); s.ell(35, 10.8, 2.4, 1.1, beard, { flat: 3 });
  s.line(34.4, 19, 38.4, 20.2, pipe, 2); s.rect(38, 17.2, 2, 3, pipe);
  /* the peaked cap with its brass badge */
  s.ell(32, 6, 7.6, 3, cap); s.rect(24.6, 5.6, 14.8, 3.4, cap); s.poly([[24, 9], [40, 9], [42, 10.8], [22, 10.8]], coatD); s.ell(32, 7, 1.4, 1.2, brass);
  column(s, cap, 32, 8);
  /* form: the coat as one stout volume with the belly nearest us, the arms their own tubes, the beard's shadow on the
     chest, the cap's peak over the eyes, the lamp's warm light on the raised sleeve; the legs as columns */
  F.vol(s, coat, 30, 32, 14, 13, { pad: 1.2 }); F.vol(s, coat, 31, 35, 11, 8.6, { lift: .12, pad: 1 }); F.vol(s, beard, 31, 20.6, 8.4, 8, { lift: .1 }); F.vol(s, skin, 31, 12, 6.4, 6.6, { pad: 1 });
  F.cast(s, [coat, coatD, scarf], 32, 27.4, 7, 2.2); F.cast(s, skin, 32, 10.8, 7, 1.2); F.vol(s, brass, 18, 44, 5, 4.4); F.vol(s, sleeve, 21, 30, 4, 7); F.vol(s, sleeve, 47, 17, 6, 7, { lift: .15 });
  for (const [x0, x1] of [[22.6, 31.4], [32.6, 41.6]]) F.cyl(s, trouser, x0, x1, 35, 55); for (const x of [26.8, 37.2]) F.vol(s, trouser, x - .4, 46.2, 2.6, 2, { lift: .2 });
  F.cast(s, trouser, 32, 43.6, 10, 1, 1);
  F.bounce(s, [coat, coatD, sleeve, trouser, boot, beard, brass, skin, scarf]);
  s.outline();
  for (const x of [29.2, 34.8]) { F.dab(s, x, 12.8, 1.3, 1.1, '#b89078'); F.gaze(s, x, 13, { rx: .7, ry: .9, col: '#1e1418', light: '#ffffff' }); }
  for (const y of [26.6, 30.6, 34.6, 38.6]) { F.dab(s, 28.2, y - .2, .3, .3, '#fff0b0'); F.dab(s, 35.4, y - .2, .3, .3, '#fff0b0'); }
  /* the beam: rays out of the glass, smoke from the pipe, a drip from the spout */
  for (const a of [-2.6, -1.9, -1.2, -.5, .2]) for (let r = 6; r <= 10; r++) { const x = Math.round(50.8 + Math.cos(a) * r), y = Math.round(4.6 + Math.sin(a) * r); if (x < 64 && y >= 0 && s.get(x, y) == null) s.fix(x, y, r < 8 ? '#fff4b0' : '#e8c860'); }
  glint(s, [[40, 15], [41, 13], [40, 11]], '#a8b0c0'); glint(s, [[9, 41], [9, 43]], '#6ab8e0');
  return s; };

/* ================= Jarl Rimebeard (Frostspire), front on (owner, 12 Dec 2026: a frost giant, 2.9 m, with heavy anatomy;
   docs/anatomy/humanoids.md tw_rimebeard and Part 1.4): a jötunn jarl at about three heads with the heavy body's
   rules: the head small and low between shoulders whose trapezius rises to the jaw, the barrel chest, the mass and the
   centre of gravity low; the hips at under half his height, the legs short thick columns set wide with the knees shown,
   the arms long (the fingertips would reach the knee). The round shield is held by its central grip in his left fist,
   so it stands in front of his body with its boss at the fist, frost along the rim and icicles hanging off it; his right
   hand holds Avalanche, his snow-packed maul, shouldered, its head over his right shoulder. A horned helm with a nasal,
   the shaggy fur mantle over the shoulders, a mail shirt to mid-thigh under a heavy belt, fur boots; the beard frozen
   into braids and icicles that point down. */
const tw_rimebeard = () => { const F = A.FORM, s = new P(64, 64), fur = s.mat('#8a7a6a'), furL = s.mat('#a89a88'), mail = s.mat('#5a6a7a'), skin = s.mat('#c8b0a8', { cool: '#2a3a5a' }), beard = s.mat('#d8ecf6', { cool: '#2a4a6a' }), ice = s.mat('#a8d8f0', { warm: '#ffffff' }),
    steel = s.mat('#b8c4cc', { warm: '#ffffff' }), horn = s.mat('#e0d4c0'), wood = s.mat('#7a5232'), leather = s.mat('#4a3424'), gold = s.mat('#d8a840'), snow = s.mat('#eef6fa', { cool: '#5a7a9a' }), paint = s.mat('#a05a2a'), iron = s.mat('#6a7480');
  /* Avalanche, shouldered: the haft from his right fist up over the shoulder, the head packed with snow, ice hanging off it */
  tube(s, [[22.6, 31.4], [10.4, 7.4]], 1.4, 1.3, wood);
  s.poly([[3.4, 7.6], [11.6, 1.8], [17.4, 9.8], [9.2, 15.6]], iron); s.poly([[3, 6.8], [11.4, .8], [13.6, 3.4], [5.2, 9.2]], snow); s.edges(iron);
  for (const [x, y, h] of [[5.4, 11.4, 4.6], [8, 13.8, 5.4], [10.6, 14.6, 4]]) s.poly([[x - 1, y], [x, y + h], [x + 1, y]], ice);
  /* the legs: short thick columns set wide, the knees shown, fur boots wound with thongs */
  tube(s, [[25.4, 34], [24.4, 46]], 5.4, 5, leather); tube(s, [[24.4, 46], [24, 55]], 4.8, 4.4, leather); s.ell(24.4, 46, 3, 2.2, leather);
  tube(s, [[38.6, 34], [39.6, 46]], 5.4, 5, leather); tube(s, [[39.6, 46], [40, 55]], 4.8, 4.4, leather); s.ell(39.6, 46, 3, 2.2, leather);
  s.ell(23.6, 57.6, 6.8, 3.4, fur); s.ell(40.4, 57.6, 6.8, 3.4, fur); for (const x of [19.6, 23.4, 27, 37, 40.6, 44.4]) s.line(x, 54.6, x + .8, 59.4, furL, 1);
  /* the mail shirt over the barrel chest, the skirt to mid-thigh, the heavy belt low under the belly */
  s.ell(32, 29.4, 14.4, 10.6, mail); s.poly([[18.4, 34], [45.6, 34], [47.4, 44.2], [16.6, 44.2]], mail); s.edges(mail);
  s.rect(17.6, 36, 28.8, 3.2, leather); s.rect(29.6, 35.4, 4.8, 4.4, gold);
  /* the fur mantle over the shoulders, the trapezius under it rising to the jaw */
  s.ell(32, 22, 19, 6.4, fur); for (let i = 0; i < 10; i++) s.ell(14.6 + i * 3.86, 27 + (i % 2), 2.4, 3, i % 2 ? fur : furL);
  /* his right arm, long: the upper arm down to the elbow, the forearm up, the fist on the haft at the chest */
  tube(s, [[18.6, 24], [15.2, 33.4]], 5, 4.4, skin); tube(s, [[15.2, 33.4], [20.6, 28.2]], 4.4, 3.8, skin); s.ell(21.6, 29, 3.4, 3.2, skin); s.rect(13, 28.6, 5, 2.2, gold, { flat: 3 });
  s.line(21, 30.6, 23.6, 26.4, wood, 2);
  /* his left arm reaching forward behind the shield */
  tube(s, [[45.4, 24], [48.4, 33]], 5, 4.4, skin); tube(s, [[48.4, 33], [44, 37.4]], 4.4, 3.8, skin);
  /* the round shield, its boss at the fist, frost along the rim, icicles hanging */
  s.ell(42, 38, 11, 11, steel); s.ell(42, 38, 9.4, 9.4, wood); for (const a of [0, 1, 2, 3]) { const r = a * Math.PI / 2 + .4; s.line(42, 38, 42 + Math.cos(r) * 9, 38 + Math.sin(r) * 9, paint, 2); }
  s.ell(42, 38, 3.2, 3.2, steel); s.ell(37.4, 28.4, 6.4, 2.4, ice, { flat: 3 }); s.ell(47.6, 29.4, 3.6, 1.6, ice, { flat: 3 });
  for (const [x, h] of [[35, 5], [38, 7], [42, 6.4], [46, 5], [49.4, 3.6]]) s.poly([[x - 1, 46.6 + Math.abs(x - 42) * -.2 + 1], [x, 47.6 + h], [x + 1, 46.6 + Math.abs(x - 42) * -.2 + 1]], ice);
  /* the head, small and low between the shoulders, under a horned helm with a nasal guard */
  s.ell(32, 14.2, 6.6, 7.6, skin);
  A.fineEach(s, 23, 3, 41, 12.6, (px, py, X, Y) => { const nx = (px - 32) / 8.2, ny = (py - 11.4) / 8; if (nx * nx + ny * ny <= 1) s.sf(X, Y, steel, A.sphere(nx, ny)); });
  s.rect(23.4, 10.6, 17.2, 2, steel); s.rect(31, 10.6, 2, 6.4, steel); s.dot(32, 5.6, gold, 4);
  tube(s, [[24.6, 9], [19.4, 7.6], [16.4, 2]], 2.3, .9, horn); tube(s, [[39.4, 9], [44.6, 7.6], [47.6, 2]], 2.3, .9, horn);
  /* the frozen beard: braids and icicles pointing down, over the chest */
  s.poly([[24.4, 16.6], [39.6, 16.6], [40.6, 25], [36.6, 31.6], [32, 35], [27.4, 31.6], [23.4, 25]], beard); s.edges(beard); for (const x of [27, 32, 37]) s.line(x, 21, x, 31.6 - Math.abs(x - 32) / 2, beard, 1);
  for (const [x, y, h] of [[27, 30.4, 4.4], [29.6, 33, 5], [32, 35, 6], [34.4, 33, 5], [37, 30.4, 4.4]]) s.poly([[x - 1, y], [x, y + h], [x + 1, y]], ice);
  s.ell(32, 18.6, 5, 1.6, beard, { flat: 3 });
  /* form: the helm's brow shadow over the eyes, the beard's shadow on the mail, the mantle as one heavy roll, the shield
     a shallow dome nearest us, the legs columns with the knees as caps; the reflected edge */
  F.cast(s, skin, 32, 12.6, 6.6, 1.6); F.cast(s, mail, 32, 34, 8, 3); F.vol(s, [fur, furL], 31, 23.4, 20, 7, { max: 3 }); F.vol(s, wood, 41, 36.6, 9, 9, { lift: .1 });
  F.vol(s, mail, 31, 29, 14.4, 11, { pad: .98 }); grain(s, mail, (x, y, l) => ((x + y * 2) % 4 === 0 ? Math.max(1, l - 1) : null));
  F.vol(s, skin, 17, 29, 5, 6); F.cyl(s, leather, 19.6, 30, 34, 55); F.cyl(s, leather, 34, 44.4, 34, 55); for (const x of [24.4, 39.6]) F.vol(s, leather, x - .4, 45.8, 3, 2.2, { lift: .2 }); F.cast(s, leather, 32, 45, 12, 1.2, 1);
  F.vol(s, snow, 8, 4, 5, 3, { lift: .1 });
  F.bounce(s, [fur, furL, mail, skin, leather, wood, steel, beard, iron]);
  s.outline();
  for (const x of [28.8, 35.2]) { F.dab(s, x, 14.4, 1.5, 1.2, '#3a2a28'); F.dab(s, x, 14.5, 1, .9, '#6ac8ff'); F.dab(s, x - .3, 14.2, .45, .4, '#ffffff'); }
  F.ink(s, 26.4, 12.6, 30, 13.2, '#e8f4fa', .55); F.ink(s, 37.6, 12.6, 34, 13.2, '#e8f4fa', .55);
  glint(s, [[5, 22], [60, 20], [3, 52], [58, 54], [14, 1]], '#e8f8ff');
  return s; };

/* ================= The Drowned Abbot (the Sunken Belfry), front on (docs/anatomy/humanoids.md tw_abbot, Parts 1.5, 1.6
   and drowned_sailor): an old abbot, drowned, about 2.5 heads under the mitre. The old body's posture: the upper back
   rounded so the shoulders come forward and the head sits low and ahead between them, the knees a little bent under the
   alb, his weight on the crozier in his left hand (its crook turned outward). The chasuble hangs from both shoulders in a
   bell with the arms under it, its gold column down the front; the wet alb clings in a few tight folds and drips at a
   ragged hem with weed trailing from it, pale wrinkled feet below. The mitre seen face-on shows one peak, its lappets
   hanging behind; under it the drowned face: grey-green skin drawn to the bone, sunken sockets with a glow in them, the
   jaw fallen open, barnacles on the cheek; the hump of his back rises behind the head. His right hand holds the censer, whose smoke runs down, not up. */
const tw_abbot = () => { const F = A.FORM, s = new P(64, 64), robe = s.mat('#3a5a52'), robeD = s.mat('#223832'), cope = s.mat('#5a3a4a'), bone = s.mat('#b8c8b4', { cool: '#1a3a3a' }), weed = s.mat('#3a8a5a'),
    gold = s.mat('#c8a848'), mitre = s.mat('#d8d0b0'), barn = s.mat('#e8e4d8'), hole = s.mat(['#081410', '#081410', '#0e1c18', '#0e1c18', '#0e1c18']), sleeve = s.mat('#44665c');
  /* the crozier in his left hand, planted beside him, the crook turned outward */
  tube(s, [[48.8, 59.6], [48.8, 6.4]], 1.1, 1, gold); tube(s, [[48.8, 7.4], [49.4, 2.6], [53, .6], [56.4, 2.6], [56.2, 6.6], [53.4, 7.6]], 1.4, 1.1, gold); s.ell(48.8, 9.6, 1.8, 1.2, gold);
  /* pale wrinkled feet under the hem */
  s.ell(26.6, 58.8, 3.4, 1.6, bone); s.ell(37.6, 58.8, 3.4, 1.6, bone);
  /* the wet alb to the floor, clinging in a few tight folds over the bent knees, a ragged dripping hem */
  const hem = []; for (let x = 47.6, i = 0; x >= 16.4; x -= 3.4, i++) hem.push([x, i % 2 ? 56.4 : 58.6]);
  s.poly([[24.4, 26], [39.6, 26], [44.6, 44], [47.6, 58.6], ...hem, [16.4, 58.6], [19.4, 44]], robe); s.edges(robe);
  for (const [x0, x1] of [[26, 25], [32, 32.2], [38, 39]]) s.line(x0, 46, x1, 56.4, robeD, 1); s.line(24, 48.6, 29, 47.6, robeD, 1); s.line(40, 48.6, 35, 47.6, robeD, 1);
  /* the chasuble: a bell from both shoulders over the arms, the gold column down its front, weed hanging from its edge */
  s.poly([[24, 23.4], [40, 23.4], [44.6, 30], [47.4, 45.6], [40, 48.4], [32, 49.4], [24, 48.4], [16.6, 45.6], [19.4, 30]], cope); s.edges(cope);
  s.rect(29.8, 24.4, 4.4, 24.6, gold); s.line(29.8, 25, 29.8, 48.6, gold, 3); for (const y of [30, 36, 42]) s.dot(32, y, s.mat('#3a8a7a'), 3);
  for (const [x, y, l] of [[18.6, 44.6, 11], [24.6, 47.4, 8], [39.6, 47.4, 9], [46, 44.6, 7]]) tube(s, [[x, y], [x + 1, y + l / 2], [x - 1, y + l]], .9, .5, weed);
  /* his right hand from under the chasuble, the censer on its chain */
  tube(s, [[20.4, 39], [18.6, 41.6]], 2.4, 2.2, sleeve); s.ell(17.8, 42.6, 2, 2, bone);
  for (let y = 44; y <= 48; y++) s.dot(17 + (y % 2), y, gold, 3);
  s.ell(17.4, 52, 4.2, 3.6, gold); s.rect(14.4, 48.2, 6, 2, gold); s.poly([[14.4, 48.2], [17.4, 45.4], [20.4, 48.2]], gold); for (const x of [15.4, 17.4, 19.4]) s.dot(x, 52, hole, 2);
  /* his left hand from under the chasuble, round the crozier */
  tube(s, [[43.6, 36], [46.4, 37.6]], 2.4, 2.2, sleeve); s.ell(48.4, 38, 2, 2.2, bone);
  /* the head, low and ahead between the rounded shoulders: the amice behind it, the drowned face */
  s.ell(32, 22, 9.4, 5.4, cope); s.poly([[26, 11], [24.4, 21.6], [26.2, 22.2], [27, 12]], mitre); s.poly([[38, 11], [39.6, 21.6], [37.8, 22.2], [37, 12]], mitre); s.ell(32, 23, 5, 1.6, robeD);
  s.ell(32, 16, 6, 7, bone); s.ell(32, 21.4, 3.6, 2.4, bone);
  for (const [x, y] of [[27, 18], [26.4, 16], [37, 19]]) s.dot(x, y, barn, 4);
  /* the mitre face-on: one peak, the gold circlet and the band up its middle */
  s.poly([[25.6, 11.6], [25.6, 4.6], [32, -.4], [38.4, 4.6], [38.4, 11.6]], mitre); s.edges(mitre); s.rect(25.6, 9.6, 12.8, 2, gold, { flat: 3 }); s.line(32, .6, 32, 9.6, gold, 2);
  tube(s, [[37.6, 6.4], [40.6, 10], [40, 15.4]], .9, .6, weed);
  /* form: the alb falls as one tall volume, the chasuble a rounded bell over the shoulders nearest us, the mitre's shadow on
     the brow; the reflected edge */
  F.vol(s, robe, 30, 44, 16, 18); F.vol(s, cope, 30.6, 34, 14, 15, { lift: .08 }); F.vol(s, bone, 31.4, 15.4, 6, 7);
  F.cast(s, bone, 32, 12.6, 6, 1.6); F.cast(s, [cope, gold], 32, 25, 6, 1.8); F.cyl(s, mitre, 25.6, 38.4, -1, 11); F.vol(s, cope, 31, 20.6, 9.4, 5.4, { max: 2 }); F.vol(s, gold, 16.6, 51, 4.2, 3.6);
  F.bounce(s, [robe, robeD, cope, bone, mitre, sleeve]);
  s.outline();
  for (const x of [29.6, 34.4]) { F.dab(s, x, 15.4, 1.8, 1.7, '#0e1c18'); F.dab(s, x + .1, 15.8, .8, .95, '#3ac8a0'); F.dab(s, x - .2, 15.4, .45, .45, '#e0fff4'); }
  F.dab(s, 32, 21.6, 2.2, 1.8, '#0e1c18'); F.dab(s, 31, 20.4, .5, .5, '#c8d4c0'); F.dab(s, 33, 20.4, .5, .5, '#c8d4c0'); F.ink(s, 31.6, 17, 32, 18.6, '#6a7a6a', .3);
  /* the smoke going down, and bubbles going up; drips off the hem */
  glint(s, [[16, 57], [18, 58], [15, 59], [17, 60], [14, 61], [19, 61], [16, 62], [13, 62], [18, 62]], '#9ab8b0'); glint(s, [[17, 58], [16, 60]], '#c8dcd8');
  for (const [x, y] of [[44, 15], [46, 10], [43, 5], [20, 8]]) glint(s, [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], '#9af0d0');
  glint(s, [[22, 60], [41, 60], [47, 61]], '#6ab8c8');
  return s; };

/* ================= Forge-Mother Ashka (the Cinder Stack), front on (docs/anatomy/humanoids.md tw_ashka, Part 1.4): a
   fire giant's smith, a heavy woman of 2.7 m at three heads. Shoulders a head and a half wide and the hips as wide, a
   deep chest and a strong belly, the legs a real length under the apron (the hips at 61% of the body below the chin,
   thigh and shank equal, the knees shown), set wide. Her right arm is raised for the blow from a lifted shoulder, the
   elbow above it and the fist up beside her head, choked up on the sledge so its head rides high and its haft hangs
   behind the forearm; her left hangs forward with the tongs and the white-hot billet. The leather apron hangs from a
   strap round her neck and ties at the waist, sagging across the chest between the straps and falling to the knee over
   a shirt with the sleeves rolled up; flame-red hair rising in points like a fire, goggles pushed up on the brow. */
const tw_ashka = () => { const F = A.FORM, s = new P(64, 64), skin = s.mat('#8a4a3a', { warm: '#ffd0a0' }), hair = s.mat('#e0602a', { warm: '#ffe080' }), apron = s.mat('#6a4430'), shirt = s.mat('#a8a090'), trouser = s.mat('#4a3a34'),
    boot = s.mat('#2e221c'), glove = s.mat('#3a2a20'), iron = s.mat('#5a5a66', { warm: '#d8e0ff' }), wood = s.mat('#7a5232'), brass = s.mat('#c8a04a'), lens = s.mat('#8ad0e0', { warm: '#ffffff' }), strap = s.mat('#4a2e20'),
    hot = s.mat(['#6a1800', '#ff6a1a', '#ffb040', '#ffe080', '#ffffff']);
  /* the sledge, choked up in her raised right fist: the head high, the haft hanging behind the forearm */
  tube(s, [[14.8, 6], [13.4, 25.6]], 1.1, 1.2, wood); s.rect(6, .6, 17, 6.4, iron); s.rect(6, 1.4, 2, 4.8, hot, { flat: 3 }); s.rect(21, .6, 2, 6.4, iron, { flat: 1 });
  /* the legs, set wide, a real length under the apron; the knees shown; heavy boots */
  tube(s, [[26.4, 35.4], [24.6, 46.4]], 4.6, 4.2, trouser); tube(s, [[24.6, 46.4], [23.4, 56.4]], 4, 3.4, trouser);
  tube(s, [[37.6, 35.4], [39.4, 46.4]], 4.6, 4.2, trouser); tube(s, [[39.4, 46.4], [40.6, 56.4]], 4, 3.4, trouser);
  s.poly([[18.6, 54.4], [27.4, 54.4], [27.8, 59.6], [16.6, 59.6]], boot); s.poly([[36.6, 54.4], [45.4, 54.4], [47.4, 59.6], [36.2, 59.6]], boot);
  /* the body: the deep chest and the strong belly in the shirt, the shoulders a head and a half wide */
  s.ell(32, 30.4, 12.4, 10.4, shirt); s.poly([[20.4, 24], [43.6, 24], [45, 37], [19, 37]], shirt);
  /* the apron: the strap round the neck, the bib sagging across the chest, tied at the waist, to the knee */
  s.poly([[24.6, 24.4], [39.4, 24.4], [41.4, 33], [46.6, 47.6], [17.4, 47.6], [22.6, 33]], apron); s.edges(apron);
  s.line(24.6, 26.6, 39.4, 26.6, apron, 1); s.line(25.4, 29, 38.6, 29, apron, 3); s.rect(20.4, 33.4, 23.2, 1.8, strap); s.line(26.6, 18.6, 25, 24.6, strap, 2); s.line(37.4, 18.6, 39, 24.6, strap, 2);
  s.rect(26.4, 38.6, 11.2, 5, apron, { flat: 1 }); s.line(26.4, 38.6, 37.4, 38.6, apron, 3);
  for (const [x, y] of [[24.8, 25.2], [39.2, 25.2], [18.6, 46.4], [45.4, 46.4]]) s.dot(x, y, brass, 4); for (const [x, y] of [[30, 31], [34, 45], [22, 42], [40, 36]]) s.dot(x, y, apron, 0);
  /* her left arm, massive, hanging forward with the tongs and the billet */
  s.ell(45, 25.4, 5.6, 5.2, shirt); tube(s, [[45.6, 27.4], [47.4, 32.4]], 4.6, 4.2, skin); tube(s, [[47.4, 32.4], [46.4, 39]], 4.4, 3.8, skin); s.ell(46.4, 41, 3.4, 3, glove);
  s.line(47, 43, 53.6, 49.4, iron, 2); s.line(45.4, 43.4, 51.6, 50.4, iron, 1); s.rect(52.4, 48.6, 9.6, 4, hot, { flat: 3 }); s.line(52.4, 48.6, 61.6, 48.6, hot, 4);
  /* her right arm raised from the lifted shoulder: the elbow above it and out, the fist up beside the head */
  s.ell(19.4, 23.4, 5.6, 5.4, shirt); tube(s, [[19, 22], [12.6, 15.6]], 4.8, 4.4, skin); s.ell(13.6, 17.6, 4, 3.6, skin); tube(s, [[12.6, 15.6], [14.6, 9]], 4.4, 3.8, skin); s.ell(14.8, 7.8, 3.4, 3, glove);
  /* the head: flame hair rising in points, the goggles pushed up on the brow */
  for (const [x, y, h] of [[24.4, 8, 7], [27.6, 5, 9], [32, 4, 10], [36.4, 5, 9], [39.6, 8, 7]]) s.poly([[x - 2.8, y + 3], [x + (x - 32) / 5, y - h + 3], [x + 2.8, y + 3]], hair);
  s.ell(32, 9.4, 8.6, 5.4, hair); s.ell(32, 14, 6.6, 7.2, skin); s.rect(25, 8.2, 14, 1.8, strap);
  s.ell(28.6, 8.8, 2.6, 2.2, brass); s.ell(35.4, 8.8, 2.6, 2.2, brass); s.ell(28.6, 8.8, 1.5, 1.3, lens); s.ell(35.4, 8.8, 1.5, 1.3, lens);
  s.ell(25.4, 17, 1.4, 2.6, hair); s.ell(38.6, 17, 1.4, 2.6, hair);
  /* form: the apron a rounded front over the belly nearest us, the chest under the chin's shadow, the arms their own
     volumes, the goggles' shadow on the brow, the legs columns with the knees as caps; the reflected edge */
  F.vol(s, apron, 31, 38, 13, 13, { lift: .05 }); F.vol(s, shirt, 31, 29, 13, 9); F.cast(s, [shirt, apron], 32, 24.4, 5, 1.4); F.cast(s, skin, 32, 10.8, 6.6, 1.2);
  F.vol(s, skin, 31, 13, 6.6, 7.2, { pad: 1 }); F.vol(s, skin, 46, 34, 5, 8, { lift: .05 }); F.vol(s, skin, 14, 14, 5, 8, { lift: .15 }); F.vol(s, shirt, 18.6, 22.4, 5.6, 5.4, { lift: .1 }); F.vol(s, shirt, 44.4, 24.6, 5.6, 5.2);
  for (const [x0, x1] of [[19.6, 30], [34, 44.6]]) F.cyl(s, trouser, x0, x1, 46, 56); F.cast(s, trouser, 32, 48.6, 12, 1, 1);
  F.bounce(s, [skin, apron, shirt, trouser, boot, glove, hair]);
  s.outline();
  for (const x of [29.2, 34.8]) { F.dab(s, x, 13.8, 1.4, 1.2, '#5a2a20'); F.gaze(s, x, 14, { rx: .75, ry: .95, col: '#ffb030', core: '#c86a10', light: '#ffffff' }); }
  F.ink(s, 27.4, 12, 30.4, 11.4, '#3a1a10', .45); F.ink(s, 36.6, 12, 33.6, 11.4, '#3a1a10', .45); F.ink(s, 30, 18.2, 34, 18.2, '#3a1a10', .3);
  for (const [x, y] of [[27.4, 16.4], [36.6, 16.4], [33, 15.6]]) F.dab(s, x, y, .3, .3, '#6a3020');
  glint(s, [[51, 46], [54, 45], [58, 46], [52, 43], [61, 47], [56, 42], [5, 3], [4, 5]], '#ffd060'); glint(s, [[50, 47], [55, 44], [60, 45]], '#ffffff');
  return s; };

/* ================= The Last Bellringer (the Bell Tower of the Winds), front on (owner, 12 Dec 2026: he keeps his giant
   size, 2.5 m, drawn with a giant's proportions; docs/anatomy/humanoids.md tw_bellringer, Parts 1.4 and 1.5): an old
   monk the size of a door, so his head is small to his body (about 3.2 heads) and his frame broad and heavy; the upper
   back rounded so the shoulders come forward and the head sits low between them. The habit hangs from the shoulders to
   the ankles over the bent knees, a rope belt and its knot at the waist, the cowl in a roll at the neck, sandals below;
   a tonsure, large ears and a long white beard. His right arm is raised to cup a hand behind his ear, the elbow out and
   below the hand, the wide sleeve fallen back to the elbow; his left holds up the great hand bell by its handle (it
   is over half a metre across the lip), the peal ringing out in rings of wind. */
const tw_bellringer = () => { const F = A.FORM, s = new P(64, 64), robe = s.mat('#b8a888'), robeD = s.mat('#8a7a5a'), skin = s.mat('#e0c8a8'), beard = s.mat('#f0ece0', { cool: '#4a4a6a' }), brass = s.mat('#d0a448', { warm: '#fff0b0' }),
    iron = s.mat('#4a4a52'), wood = s.mat('#6a5a3a'), rope = s.mat('#a08050'), sleeve = s.mat('#c2b294');
  /* the habit from the shoulders to the ankles, broad and heavy, folds over the bent knees, sandalled feet */
  s.poly([[21, 22.4], [43, 22.4], [46.6, 40], [48.4, 57.4], [15.6, 57.4], [17.4, 40]], robe); s.edges(robe);
  for (const [x0, x1] of [[24.4, 22.6], [32, 32], [39.6, 41.4]]) s.line(x0, 36, x1, 56.6, robeD, 1); s.line(23.6, 47, 29.6, 45.6, robeD, 1); s.line(40.4, 47, 34.4, 45.6, robeD, 1);
  s.ell(25.6, 58.6, 4.4, 1.6, skin); s.ell(38.4, 58.6, 4.4, 1.6, skin); s.line(21.6, 58.6, 29.6, 58.6, wood, 2); s.line(34.4, 58.6, 42.4, 58.6, wood, 2);
  s.rect(17.6, 31.8, 28.8, 2.2, rope); s.line(17.6, 32.4, 46.4, 32.4, rope, 3); tube(s, [[26, 34], [25, 41], [26, 46]], 1, .8, rope); s.ell(26, 47, 1.6, 1.6, rope);
  /* the bell, held up in his left hand by its handle: the canon, the crown, the waist, the flared lip, the clapper */
  s.rect(48.8, 2.4, 3.6, 13.6, wood); s.ell(50.6, 2.6, 2.2, 1.6, wood);
  s.ell(50.6, 20.4, 6.6, 4.4, brass); s.poly([[44, 20.4], [57.2, 20.4], [58.6, 29], [62.4, 34.2], [38.8, 34.2], [42.6, 29]], brass); s.rect(38.6, 33.4, 24, 2, brass);
  column(s, brass, 50.6, 12); s.line(38.8, 34.4, 62.2, 34.4, brass, 1); s.line(43, 26.4, 58.2, 26.4, brass, 1); s.ell(50.6, 37.2, 2.2, 2, iron);
  /* his left arm, raised from the shoulder to the handle, the elbow below the hand */
  s.ell(42.4, 24.4, 4.6, 4.4, sleeve); tube(s, [[42.4, 24.4], [46.4, 23.6]], 3.6, 3.4, sleeve); tube(s, [[46.4, 23.6], [49.4, 14.6]], 3.4, 2.6, sleeve); s.ell(50.6, 11.8, 2.8, 2.6, skin);
  /* the cowl in a roll at the neck, the rounded back rising behind the low head */
  s.ell(32, 22.4, 11.4, 4.6, robeD);
  /* the head, small and low: a bald crown with a white fringe, large ears, a long beard */
  s.ell(32, 12, 6.4, 6.8, skin); s.ell(25.2, 12.6, 1.6, 2.6, skin); s.ell(38.8, 12.6, 1.6, 2.6, skin);
  s.ell(26.6, 10.4, 1.8, 2.8, beard); s.ell(37.4, 10.4, 1.8, 2.8, beard); s.poly([[26.4, 14.6], [37.6, 14.6], [37.2, 25.6], [32, 33], [26.8, 25.6]], beard); s.edges(beard); s.ell(32, 16.4, 4.4, 1.6, beard);
  for (const x of [29.4, 32, 34.6]) s.line(x, 19, x, 29 - Math.abs(x - 32), beard, 1);
  s.ell(29.4, 10, 2, 1, beard, { flat: 3 }); s.ell(34.6, 10, 2, 1, beard, { flat: 3 });
  /* his right arm raised to cup a hand behind his ear: the wide sleeve hanging from the upper arm, the elbow out and
     below the hand, the forearm bare */
  s.ell(21.6, 24.4, 4.6, 4.4, sleeve); tube(s, [[21.6, 24.4], [15.6, 20.6]], 3.6, 3.4, sleeve); s.poly([[13, 19], [19.6, 20.6], [17.4, 28.4], [12.6, 26]], sleeve);
  tube(s, [[15.4, 19.4], [22.6, 13.4]], 2.2, 1.8, skin); s.ell(23.8, 12.6, 1.8, 2.4, skin);
  /* form: the habit as one broad volume, the cowl's roll and the beard nearest us, the bald crown catching the light, the
     beard's shadow on the habit; the reflected edge */
  F.vol(s, robe, 30, 40, 15, 19); F.vol(s, robeD, 31, 22, 11.4, 4.6, { max: 3 }); F.vol(s, skin, 31.4, 10.6, 6.6, 6.8, { pad: 1 }); F.vol(s, beard, 31, 23, 6, 9, { lift: .1 });
  F.cast(s, robe, 32, 34.6, 5, 2); F.cast(s, skin, 32, 13.4, 5, .9); F.vol(s, sleeve, 20, 23, 6, 5, { lift: .1 }); F.vol(s, sleeve, 45, 22, 5, 5);
  F.bounce(s, [robe, robeD, skin, beard, brass, sleeve]);
  s.outline();
  for (const x of [29.6, 34.4]) { F.dab(s, x, 12.4, 1.2, 1, '#b89878'); F.gaze(s, x, 12.6, { rx: .65, ry: .85, col: '#3a5a8a', light: '#ffffff' }); } F.ink(s, 31, 16.8, 33, 16.8, '#6a4a3a', .25);
  /* the peal, in rings of wind */
  const ring = (cx, cy, r, a0, a1) => { const p = []; for (let a = a0; a <= a1; a += .12) p.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]); glint(s, p.filter(([x, y]) => s.get(x, y) == null), '#bfe8ff'); };
  ring(50.6, 30, 14, -.4, .9); ring(50.6, 30, 18, -.2, .6); ring(50.6, 30, 14, 2.4, 3.2); ring(10, 14, 6, 2.4, 3.9);
  return s; };

/* ================= The King's Shadow (the Hollow Spire), front on (docs/anatomy/humanoids.md tw_shadow, Part 1.6): the
   Hollow King's shadow stood up on its own, taller and thinner, a crowned shade at three heads with a body under its
   cloth: a head with the crown ring, real shoulders (about 1.3 times the head's width) with the King's spiked pauldrons
   in shadow, and the robe hanging from the shoulder points in long pipe folds that draw in at the waist and pool on the
   floor in slack folds and tendrils. Its right arm is raised with a flame of night above the hand, the sleeve wound round
   the forearm in spiral folds; its left hangs with the long thin shadow blade. An eclipse burns behind its head. Its own
   ramp's darkest step is violet, so the outline glows instead of vanishing on the dark stage. */
const tw_shadow = () => { const F = A.FORM, s = new P(64, 64), sh = s.mat(['#9a7aff', '#211a38', '#3a2e5a', '#54447e', '#6e5aa0']), dk = s.mat(['#7a5ad8', '#120e20', '#1e1830', '#2c2446', '#3c3260']),
    crown = s.mat(['#3a2a6a', '#5a4a8a', '#7a6ab0', '#b8a0f0', '#e8d8ff']), glow = s.mat(['#2a1050', '#8a4aff', '#b08aff', '#e0d0ff', '#ffffff']);
  /* the eclipse: a dark disc with a burning corona */
  fineEach(s, 18, 0, 48, 30, (px, py, X, Y) => { const d = Math.hypot(px - 32, py - 13); if (d <= 10) s.sf(X, Y, dk, 2); else if (d <= 11.6) s.ff(X, Y, d < 10.8 ? '#e0d0ff' : '#8a4aff'); });
  /* the robe pooling on the floor in slack folds and tendrils */
  s.ell(32, 60.4, 22, 2.4, dk, { flat: 1 });
  s.poly([[15.4, 56], [48.6, 56], [54.6, 60.4], [50, 61.2], [46, 59], [42, 61.4], [37, 59.4], [32, 61.6], [27, 59.4], [22, 61.4], [18, 59], [14, 61.2], [9.4, 60.4]], sh);
  /* the robe hanging from the shoulder points, drawn in at the waist, falling in long pipe folds */
  s.poly([[24.2, 23.6], [39.8, 23.6], [41.6, 31], [40.2, 36.6], [44.6, 48], [48.6, 57], [15.4, 57], [19.4, 48], [23.8, 36.6], [22.4, 31]], sh); s.edges(sh);
  for (const [x0, x1] of [[28, 25.4], [32, 32], [36, 38.6], [25.4, 20], [38.6, 44]]) s.line(x0, 37, x1, 57, dk, 2); s.line(24.6, 36.4, 39.4, 36.4, dk, 1);
  /* the King's spiked pauldrons, in shadow, on the shoulder corners */
  for (const [x, d] of [[23.4, -1], [40.6, 1]]) { s.poly([[x - 3.6, 25], [x + d * 5.6, 15], [x + 3.6, 24]], dk); s.ell(x, 25.4, 5, 3.8, sh); }
  /* the right arm raised, the sleeve wound round the forearm, a flame of night above the hand */
  tube(s, [[22.6, 26.4], [15.4, 24]], 3, 2.6, sh); tube(s, [[15.4, 24], [11.4, 16.6]], 2.6, 2.2, sh); for (const [y, x] of [[22.4, 13.6], [20, 12.6], [17.8, 11.8]]) s.line(x - 1.8, y + 1, x + 1.8, y - .6, dk, 1);
  s.ell(10.8, 15, 2.2, 2.2, dk); s.ell(10.4, 8.6, 3.4, 3.8, glow); s.poly([[7.4, 7.6], [10.4, -.4], [13.4, 7.6]], glow);
  /* the left arm hanging, the long thin blade from the hand */
  tube(s, [[41.4, 26.4], [44, 32.6]], 3, 2.6, sh); tube(s, [[44, 32.6], [46.4, 38.4]], 2.6, 2.2, sh); s.poly([[45.6, 41], [48.6, 39], [63, 60.6], [60, 61.4]], dk); s.edges(dk); s.rect(43.6, 39.4, 7, 2, crown); s.ell(47, 39.4, 2.2, 2, dk);
  /* the head: smooth, featureless but for its eyes; the jagged crown ring */
  s.ell(32, 14, 6.2, 7.2, dk); s.rect(25.4, 6.4, 13.2, 2, crown); for (const [x, h] of [[25.4, 4.6], [28.6, 3], [32, 6.4], [35.4, 3], [38.6, 4.6]]) s.poly([[x - 1.2, 7.4], [x, 7.4 - h], [x + 1.2, 7.4]], crown);
  /* form: even a shadow has a shape: the robe as one tall volume drawn in at the waist, the pauldrons and the head as
     spheres lit by the eclipse's rim, the head's shadow on the chest; the violet reflected edge */
  F.vol(s, sh, 31, 40, 15, 22); F.vol(s, sh, 31, 29, 9, 7, { lift: .05 }); for (const x of [23.4, 40.6]) F.vol(s, sh, x - .6, 24.6, 5, 3.8, { lift: .1 }); F.vol(s, dk, 31, 13, 6.4, 7.4, { pad: 1 });
  F.cast(s, sh, 32, 23.4, 5.4, 1.8); F.bounce(s, [sh, dk]);
  s.outline();
  for (const x of [29.6, 34.4]) { F.dab(s, x, 13.8, 1.5, 1.1, '#8a4aff'); F.dab(s, x, 13.7, .9, .65, '#e0d0ff'); F.dab(s, x - .3, 13.5, .4, .35, '#ffffff'); }
  for (const x of [25.4, 32, 38.6]) s.dot(x, 7.4 - (x === 32 ? 6.4 : 4.6), glow, 4);
  glint(s, [[6, 30], [58, 20], [8, 44], [56, 46], [14, 4], [4, 22]], '#b08aff'); glint(s, [[10, 3], [9, 6]], '#ffffff');
  return s; };

const BIG = { oldtusk, grubnash, frostmaw, barnacle, morwenna, pyrrhax, zephyrion, hollowking, tw_squeak, tw_greenknight, tw_keeper, tw_rimebeard, tw_abbot, tw_ashka, tw_bellringer, tw_shadow };
/* mini-bosses and tower bosses: their own designs at twice the detail */
const fine = id => { const D = Q.data, m = D && D.MON[id]; if (!m || !(m.mini || (m.tower && /^tw_/.test(id) && !m.tower.floor) || (m.tower && A.CREATURE_SPECS[id] && A.CREATURE_SPECS[id] !== A.CREATURE_SPECS[m.base]))) return null; const f = A.CREATURE_SPECS[id]; return f ? A.atScale(2, f) : null; };
A.BIG = BIG;
/* the painter and its ramp, for the mini-bosses' own 64 x 64 drawings (js/pixel_minibosses.js) */
A.BossPainter = P; A.bossRamp = ramp; A.bossMix = mix;
/* the hand-built bosses' tools, for their profiles (js/pixel_boss_profiles.js) */
A.bossKit = { tube, grain, column, glint, ink, fineEach };
A.bigSprite = id => BIG[id] ? (BIG[id].hand ? BIG[id]() : finishFine(BIG[id]())) : fine(id); /* the fine finish; a hand-drawn boss is shown as drawn */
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
  let px = smallCache.get(key); if (!px) { const r = k % 2 ? k : k / 2, s = A.atScale(r / k, () => A.bigSprite(id)); if (!s) return null; const f = s.render(); byHand.set(key, !!(s.hand || (s.big && s.big.hand)));
    px = s.w === 32 * k ? f : halve(f, s.w, s.h); smallCache.set(key, px); if (smallCache.size > 96) smallCache.delete(smallCache.keys().next().value); }
  /* handed back as an ordinary builder sprite (its pixels fixed colours), so trophies, stamps and outlines that read
     a sprite's pixels work on it; K marks it finished (no second fine finish) */
  const sp = A.Spr(32, 32), t = sp.big || sp; if (t.w !== 32 * k) return null; for (let i = 0; i < px.length; i++) { const c = px[i]; if (!c) continue; let r = rampOf.get(c); if (!r) { r = A.ramp(c); rampOf.set(c, r); } t.px[i] = { r, fix: c }; }
  sp.K = k; sp.small = true; if (byHand.get(key)) sp.hand = true; return sp; };
const rampOf = new Map(), byHand = new Map();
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
