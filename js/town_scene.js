/* Idlewick towns, top-down (owner, 28 Nov 2026: "I only want the dark theme ... the pixel art direction I want the
   entire interface ... to take"; towns seen from above in three-quarter view, work and combat scenes stay side-on).
   Every town is a 640 x 360 picture seen from above at a slant, at dusk by default: cobbled streets, cottages with
   tiled, thatched or slate roofs and lit windows, fences, wells, stalls, trees, rocks and water, each town in its own
   character (Withy Green's farmland, Mossbarrow's fields and windmill, Saltmere's harbour, Cold Edge's snowy forge town
   under the cliffs, Mucklefen on stilts over the fen, Smeltham on black rock beside the lava, Highstairs' monastery
   above the clouds, the haunted Hollow). Townsfolk are about 12 px chibis, homes two to three times that, restoration
   sites 32 x 32 among them, landmarks two to three homes tall. The two main streets carry the walking townsfolk with
   their feet on rows 162 and 244 (js/town_walkers.js); the picture records its lit windows, chimneys, lamps, homes,
   ponds, yards, pens, water and lava in A.sceneMeta for the living-town layer (js/town_life.js).
   Drawn in code: shapes in materials (five-step hue-shifted ramps, cool shadows and warm lights), lit from the top
   left, then a selective outline (each edge in its own material's darkest colour). Nothing traced or copied. */
(() => {
const DQ = window.DQ, D = DQ.data, A = DQ.pixelArt; if (!A) return;
const W = 640, H = 360;

/* ---------------- the pixel engine ---------------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const p = hex(a), q = hex(b); return toHex(p.map((v, i) => v + (q[i] - v) * k)); };
const ramp = (base, o = {}) => { const cool = o.cool || '#1a1838', warm = o.warm || '#fff2c8'; return [mix(base, cool, .72), mix(base, cool, .34), base, mix(base, warm, .28), mix(base, warm, .56)]; };
const fixed = c => [c, c, c, c, c];
/* Fine detail (A.FINE, js/pixelart.js): while sceneFor draws a town at TK times the detail, every Spr keeps its
   logical size (lw x lh, the coordinates every caller uses) and rasterises ellipses, polygons, rect bevels, edge light
   and the outline on the fine grid; set/dot/clear from callers fill TK x TK blocks (those stay chunky). TK = 1 is the
   original engine, pixel for pixel. */
let TK = 1;
class Spr {
  constructor(w, h) { const K = this.K = TK; this.lw = w; this.lh = h; this.w = w * K; this.h = h * K; this.m = new Int16Array(this.w * this.h).fill(-1); this.l = new Float32Array(this.w * this.h); this.mats = []; }
  mat(base, o) { const r = Array.isArray(base) ? base : ramp(base, o); this.mats.push(r); return this.mats.length - 1; }
  sf(X, Y, m, l) { if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return; this.m[Y * this.w + X] = m; this.l[Y * this.w + X] = l; }
  gf(X, Y) { if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return -1; return this.m[Y * this.w + X]; }
  set(x, y, m, l = 2) { x = Math.round(x); y = Math.round(y); const K = this.K; if (K === 1) { this.sf(x, y, m, l); return; } for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.sf(x * K + i, y * K + j, m, l); }
  get(x, y) { const K = this.K; if (x < 0 || y < 0 || x >= this.lw || y >= this.lh) return -1; return this.m[(y * K | 0) * this.w + (x * K | 0)]; }
  lv(x, y) { const K = this.K; return this.l[(y * K | 0) * this.w + (x * K | 0)]; }
  clear(x, y) { x = Math.round(x); y = Math.round(y); const K = this.K; if (x >= 0 && y >= 0 && x < this.lw && y < this.lh) for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.m[(y * K + j) * this.w + x * K + i] = -1; }
  /* a lit ellipse: light from the top left, a soft terminator, a highlight near the top left */
  ell(cx, cy, rx, ry, m, o = {}) { const L = o.light || [-.55, -.7], K = this.K; for (let Y = Math.floor((cy - ry) * K); Y <= Math.ceil((cy + ry) * K); Y++) for (let X = Math.floor((cx - rx) * K); X <= Math.ceil((cx + rx) * K); X++) {
    const nx = ((X + .5) / K - (K > 1 ? cx + .5 : cx)) / rx, ny = ((Y + .5) / K - (K > 1 ? cy + .5 : cy)) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
    const nz = Math.sqrt(Math.max(0, 1 - d)), dot = -(nx * L[0] + ny * L[1]) * .8 + nz * .45;
    this.sf(X, Y, m, o.flat != null ? o.flat : dot > .78 ? 4 : dot > .42 ? 3 : dot > .02 ? 2 : 1); } return this; }
  rect(x, y, w, h, m, o = {}) { const K = this.K; x = Math.round(x) * K; y = Math.round(y) * K; w *= K; h *= K; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let lv = o.flat != null ? o.flat : 2; if (o.flat == null) { if (j === 0 || i === 0) lv = 3; if (j === h - 1 || i === w - 1) lv = 1; } this.sf(x + i, y + j, m, lv); } return this; }
  poly(pts, m, o = {}) { const K = this.K, P = pts.map(([a, b]) => [a * K, b * K]), xs = P.map(p => p[0]), ys = P.map(p => p[1]); const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y + .5) !== (yj > y + .5) && x + .5 < (xj - xi) * (y + .5 - yi) / (yj - yi) + xi) inside = !inside; }
      if (inside) this.sf(x, y, m, o.flat != null ? o.flat : 2); } return this; }
  line(x0, y0, x1, y1, m, lv = 2) { const K = this.K; if (K === 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, lv); return this; }
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K; for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * K), Y = Math.round((y0 + (y1 - y0) * i / n) * K); for (let j = 0; j < K; j++) for (let q = 0; q < K; q++) this.sf(X + q, Y + j, m, lv); } return this; }
  dot(x, y, m, lv = 2) { this.set(x, y, m, lv); return this; }
  /* edge light for flat shapes: lit where open to the top left, shaded where open to the bottom right */
  edges(m) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (this.gf(x, y) !== m) continue; const i = y * this.w + x;
    if (this.gf(x, y - 1) !== m || this.gf(x - 1, y) !== m) this.l[i] = Math.max(this.l[i], 3); if (this.gf(x, y + 1) !== m || this.gf(x + 1, y) !== m) this.l[i] = Math.min(this.l[i], 1); } return this; }
  /* masonry courses on the fine grid: inside material m (in the box, scene coordinates), a fine mortar line every period
     rows and staggered joints every joint columns; at K = 1 nothing is added (the coarse picture keeps its look) */
  courses(m, period, joint, x0 = 0, y0 = 0, x1 = this.lw, y1 = this.lh) { const K = this.K; if (K === 1) return this; const P = period * K, Jn = joint * K;
    for (let Y = y0 * K; Y < y1 * K; Y++) for (let X = x0 * K; X < x1 * K; X++) { if (this.gf(X, Y) !== m) continue; const i = Y * this.w + X, kf = (Y - y0 * K) % P, row = Math.floor((Y - y0 * K) / P);
      if (this.l[i] < 1 || this.l[i] > 3.5) continue; if (kf === P - 1) this.l[i] = Math.min(this.l[i], 1); else if ((X + row * (Jn >> 1)) % Jn === 0) this.l[i] = 1; else if (kf === 0) this.l[i] = Math.max(this.l[i], 3); } return this; }
  /* a fine grain inside material m: single fine pixels a step lighter or darker (stone, bark, cloth) */
  grain(m, seed = 1, amt = .08) { const K = this.K; if (K === 1) return this; for (let Y = 0; Y < this.h; Y++) for (let X = 0; X < this.w; X++) { if (this.gf(X, Y) !== m) continue; const i = Y * this.w + X, h = hash2(X + seed * 131, Y + seed * 17); if (this.l[i] < 1) continue;
      if (h < amt) this.l[i] = Math.max(1, this.l[i] - 1); else if (h > 1 - amt) this.l[i] = Math.min(4, this.l[i] + 1); } return this; }
  /* ripples on flat water at the fine detail: short dashes one fine pixel high, lit or deep */
  ripple(m, seed = 1) { const K = this.K; if (K === 1) return this; for (let Y = 0; Y < this.h; Y++) for (let X = 0; X < this.w; X++) { if (this.gf(X, Y) !== m) continue; const h = hash2(Math.floor((X + (Y % 7) * 3) / 3), Y + seed * 41), i = Y * this.w + X;
      if (h > .9) this.l[i] = Math.min(4, this.l[i] + 2); else if (h < .08) this.l[i] = Math.max(0, this.l[i] - 1); } return this; }
  /* the selective outline: every empty pixel touching a shape takes the darkest colour of what it touches */
  outline() { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (this.gf(x, y) >= 0) continue; for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const v = this.gf(x + a, y + b); if (v >= 0) { add.push([x, y, v]); break; } } }
    for (const [x, y, m] of add) { this.m[y * this.w + x] = m; this.l[y * this.w + x] = 0; } return this; }
  col(i) { const m = this.m[i]; return m < 0 ? null : this.mats[m][Math.max(0, Math.min(4, Math.round(this.l[i])))]; }
  /* colours for A.url / A.toCanvas (pixelart.js), already outlined */
  render() { const out = new Array(this.w * this.h); for (let i = 0; i < out.length; i++) out[i] = this.col(i); return out; }
  /* its colours as the shared picture maker takes them (js/pixelart.js A.url) */
  render() { return Array.from(this.d, v => v ? '#' + ((v & 255) << 16 | v & 0xff00 | v >> 16 & 255).toString(16).padStart(6, '0') : null); }
  canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.lw = this.lw; c.lh = this.lh; c.fineK = this.K; const x = c.getContext('2d'), d = x.createImageData(this.w, this.h), rgb = this.mats.map(r => r.map(hex));
    for (let i = 0; i < this.w * this.h; i++) { const m = this.m[i]; if (m < 0) continue; const p = rgb[m][Math.max(0, Math.min(4, Math.round(this.l[i])))]; d.data[i * 4] = p[0]; d.data[i * 4 + 1] = p[1]; d.data[i * 4 + 2] = p[2]; d.data[i * 4 + 3] = 255; }
    x.putImageData(d, 0, 0); return c; }
}
const LW = c => c.lw || c.width, LH = c => c.lh || c.height; /* a canvas's logical size (fine detail) */
const seeded = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const hash2 = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263, 1274126177); h ^= h >>> 13; return (h >>> 0) % 1000 / 1000; };
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length];
const cache = new Map(), memo = (k, make) => { k = TK > 1 ? k + '@' + TK : k; if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };

/* ---------------- the hand: ground, plants, small things, folk, sites and landmarks (docs/hand-art.md) ---------------- */
/* flat colours laid where somebody decided they go: a palette is h l m d and x, the outline (the same mixes as
   js/hand_kit.js A.HANDMADE.P, which loads after the towns). An Ink is a sheet of them on the scene's fine grid; every
   coordinate is a scene pixel, halves allowed. on keeps a stroke to the colours it names, so a plane can't spill */
const bits = new Map(), b32 = c => { let v = bits.get(c); if (v == null) { const n = parseInt(c.slice(1), 16); v = (0xff000000 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0; bits.set(c, v); } return v; };
const RIM = new Map(), pal = (h, l, m, d, x) => { for (const c of [h, l, m, d, x]) if (!RIM.has(b32(c))) RIM.set(b32(c), b32(x)); return { h, l, m, d, x }; };
const sets = new WeakMap(), only = on => { if (!on || on instanceof Set) return on || null; if (typeof on === 'string') return new Set([b32(on)]); let s = sets.get(on); if (!s) { s = new Set((Array.isArray(on) ? on.flatMap(q => typeof q === 'string' ? [q] : Object.values(q)) : Object.values(on)).map(b32)); sets.set(on, s); } return s; };
/* a smooth line through a few points */
const smooth = (p, closed) => { const n = p.length; if (n < 3) return p; const out = [], q = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), k = Math.max(2, Math.min(10, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2)));
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(z => .5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t3))); } }
  if (!closed) out.push(p[n - 1]); return out; };
class Ink {
  constructor(w, h) { const K = this.K = TK; this.lw = w; this.lh = h; this.w = Math.round(w * K); this.h = Math.round(h * K); this.d = new Uint32Array(this.w * this.h); }
  raw(X, Y, c, on) { if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return; const i = Y * this.w + X; if (!on || on.has(this.d[i])) this.d[i] = c; }
  has(x, y) { const X = Math.round(x * this.K), Y = Math.round(y * this.K); return X >= 0 && Y >= 0 && X < this.w && Y < this.h && this.d[Y * this.w + X] !== 0; }
  box(x, y, w, h, c, on) { const K = this.K, X = Math.round(x * K), Y = Math.round(y * K), W1 = Math.max(1, Math.round((x + w) * K) - X), H1 = Math.max(1, Math.round((y + h) * K) - Y), v = c ? b32(c) : 0; on = only(on); for (let j = 0; j < H1; j++) for (let i = 0; i < W1; i++) this.raw(X + i, Y + j, v, on); return this; }
  dots(list, c, on, s = .5) { for (const [x, y] of list) this.box(x, y, s, s, c, on); return this; }
  poly(p, c, on) { const K = this.K, v = c ? b32(c) : 0, n = p.length; on = only(on); let y0 = 1e9, y1 = -1e9; for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; } y0 = Math.max(0, Math.floor(y0 * K)); y1 = Math.min(this.h - 1, Math.ceil(y1 * K));
    for (let y = y0; y <= y1; y++) { const cy = (y + .5) / K, xs = []; for (let i = 0; i < n; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % n]; if ((ay <= cy) !== (by <= cy)) xs.push(ax + (cy - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] * K - .5)), e = Math.min(this.w, xs[i + 1] * K - .5); x < e; x++) { const k = y * this.w + x; if (!on || on.has(this.d[k])) this.d[k] = v; } } return this; }
  soft(p, c, on) { return this.poly(smooth(p, true), c, on); }
  ell(cx, cy, rx, ry, c, on) { const p = []; for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return this.poly(p, c, on); }
  /* a stroke t wide; w1 lets it run out thinner (a rut, a branch, a blade) */
  line(p, c, on, t = .5, w1 = t) { const K = this.K, v = c ? b32(c) : 0; on = only(on); let len = 0, run = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * K));
      for (let k = 0; k <= n; k++) { const s = Math.max(1, Math.round((t + (w1 - t) * (run + L * k / n) / (len || 1)) * K)), o = (s - 1) / 2, X = Math.round((ax + (bx - ax) * k / n) * K - o), Y = Math.round((ay + (by - ay) * k / n) * K - o); for (let j = 0; j < s; j++) for (let q = 0; q < s; q++) this.raw(X + q, Y + j, v, on); } run += L; } return this; }
  curve(p, c, on, t, w1) { return this.line(smooth(p), c, on, t, w1); }
  /* every empty pixel touching a filled one takes the dark of what it touches */
  rim() { const { w, h, d } = this, add = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) continue; const c = (y + 1 < h && d[i + w]) || (x + 1 < w && d[i + 1]) || (y > 0 && d[i - w]) || (x > 0 && d[i - 1]); if (c) add.push([i, c]); } for (const [i, c] of add) d[i] = RIM.get(c) || 0xff181018; return this; }
  lay(o, x, y) { const X = Math.round(x * this.K), Y = Math.round(y * this.K); for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = o.d[j * o.w + i]; if (c) this.raw(X + i, Y + j, c); } return this; }
  canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.lw = this.lw; c.lh = this.lh; c.fineK = this.K; const x = c.getContext('2d'), im = x.createImageData(this.w, this.h), out = new Uint32Array(im.data.buffer); if (out.length === this.d.length) out.set(this.d); /* a page with no real canvas (the Node checks) has nothing to fill */ x.putImageData(im, 0, 0); return c; }
}
/* one drawing on its own sheet, outlined; kept for as long as the page is open */
const ink = (key, w, h, draw, bare) => memo('ink:' + key, () => { const g = new Ink(w, h); draw(g); if (!bare) g.rim(); return g.canvas(); });
/* what things are made of */
const P = {
  wood: pal('#c9a274', '#a5794d', '#7d5638', '#573a2a', '#301f1a'), oak: pal('#d6b27c', '#b58a52', '#8c643a', '#61432a', '#34231a'), dark: pal('#94796a', '#6d5449', '#4e3b36', '#362828', '#1e1719'), grey: pal('#b3aa9c', '#8d8479', '#6a625c', '#4a4344', '#2a2529'),
  linen: pal('#f6eeda', '#e2d5b8', '#bfae8e', '#8f7f67', '#52463b'), white: pal('#fdf8ea', '#efe3cb', '#d5c1a0', '#a98f74', '#5f4a3d'), wool: pal('#f3ecdf', '#ddd2c2', '#b9ab9e', '#8a7d78', '#4c4447'), rope: pal('#ecd8a4', '#cbb27a', '#a18655', '#735c3d', '#403225'), straw: pal('#f0d68c', '#d3ab55', '#ab8240', '#785830', '#443020'),
  red: pal('#e59478', '#cf6a50', '#a8443a', '#762c30', '#451820'), orange: pal('#f3bd7c', '#de8b46', '#b2602f', '#7c4027', '#44231c'), yellow: pal('#f8e39a', '#e6be55', '#bd8d38', '#85602c', '#4a341f'), green: pal('#b5bf62', '#8ca24c', '#66823f', '#466236', '#263a26'), teal: pal('#a0d0bd', '#62a393', '#417a72', '#2e5757', '#1a3135'),
  blue: pal('#a3bfd6', '#668fb5', '#456a91', '#314b6c', '#1c2a42'), purple: pal('#c9aac9', '#9a739f', '#714f7b', '#4e3659', '#2a1d35'), pink: pal('#f3c4bb', '#dd938f', '#b3656c', '#7e444f', '#46262f'), black: pal('#7a7480', '#56515e', '#3c3845', '#28252f', '#15131a'), leather: pal('#c79a6b', '#a5774a', '#7d5433', '#573823', '#332015'),
  iron: pal('#cfd0cb', '#a3a6a6', '#7c8085', '#565a63', '#2f323b'), gold: pal('#f7dd92', '#e3b04a', '#b87f33', '#7e5128', '#442a1c'), copper: pal('#eab58c', '#cf8558', '#a85f3f', '#74402f', '#3f2220'), clay: pal('#e0a780', '#c07f58', '#97583e', '#693a2f', '#3b211f'), fur: pal('#d6d1c4', '#aeaaa2', '#85838a', '#5b5b69', '#2e2d3a'), brown: pal('#cda57a', '#a57b54', '#7c573b', '#553a2b', '#2f201b'),
  stone: pal('#c9c3b6', '#a39d93', '#7c7771', '#575452', '#302e31'), slate: pal('#aab3bb', '#7f8a95', '#5e6873', '#434a55', '#252933'), soil: pal('#a98360', '#7f5c42', '#5d4231', '#412e26', '#241917'), water: pal('#d5ebe8', '#8fc0cc', '#5b91aa', '#3f6a85', '#24405a'), snow: pal('#f6f8f6', '#dde6ec', '#b9c8d6', '#8a9db4', '#4c5c74'), fire: pal('#fdf0b0', '#f6c150', '#e07d31', '#a94427', '#5a211c'), hole: pal('#4a3c40', '#30262c', '#1e171c', '#150f14', '#0d090d')
};
/* ---- laying ground: h.r rolls, and every helper leaves an edge that wanders ---- */
const TUFT = [[[0, 0, -1.5, -2, 1], [.5, .5, .5, -3, 0], [1, 0, 2.5, -2, 1], [1.5, .5, 3, 0, 2]], [[0, 0, -1, -1.5, 1], [.5, 0, 1, -2.5, 1], [1.5, .5, 3, -1, 2]], [[-.5, 0, -2, -1, 1], [0, 0, -.5, -3.5, 0], [.5, 0, 1, -2, 1], [1, .5, 2.5, -2.5, 1], [1.5, .5, 3.5, -.5, 2]], [[0, 0, -.5, -1.5, 1], [.5, .5, 2, -1, 2]], [[0, .5, 0, -2, 1], [1, .5, 1.5, -1.5, 1], [2, .5, 3.5, -3, 0], [2.5, .5, 4.5, -1, 2]]];
const hand = (L, seed, G) => { const r = seeded('hand:' + seed), rr = (a, b) => a + (b - a) * r();
  const h = { r, rr, L, G,
    /* an uneven patch, flat as ground seen at a slant is; n corners, rough how far they stray */
    patch: (cx, cy, rx, ry, c, on, rough = .3, n = 9) => { const p = [], a0 = r() * 6; for (let i = 0; i < n; i++) { const a = a0 + (i + rr(-.3, .3)) * 2 * Math.PI / n, q = 1 + rr(-rough, rough); p.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); } L.soft(p, c, on); return h; },
    /* points along a level line that wanders by amp, a turn every step or so */
    wander: (x0, x1, y, amp, step) => { const p = [[x0, y + rr(-amp, amp)]]; let x = x0; while (x < x1) { x += rr(step * .5, step * 1.5); p.push([Math.min(x, x1), y + rr(-amp, amp)]); } return smooth(p); },
    /* a tuft of blades, one of five */
    tuft: (x, y, g = G, v) => { for (const [a, b, c, d, t] of TUFT[v == null ? Math.floor(r() * 5) : v]) L.line([[x + a, y + b], [x + c, y + d]], [g.h, g.l, g.d][t]); return h; },
    /* tufts growing together, on ground a shade darker than the rest */
    clump: (x, y, n, w = 10, g = G) => { if (n > 3) h.patch(x + 1, y + .5, w * .7, 2 + n * .3, g.d, g.m); const s = []; for (let i = 0; i < n; i++) { const t = r() * 2 - 1; s.push([x + t * Math.abs(t) * w + rr(-1, 1), y + rr(-1, 1) * (1 + n * .35) * (1 - Math.abs(t) * .5)]); } s.sort((a, b) => a[1] - b[1]).forEach(([a, b]) => h.tuft(a, b, g)); return h; },
    /* a stone lying on the ground, w wide: a lit top, a dark foot */
    stone: (x, y, w, s = P.stone) => { const t = w * rr(.42, .6), k = rr(-.15, .15) * w; const p = [[x - w / 2, y], [x - w * .42, y - t * .7], [x - w * .1 + k, y - t], [x + w * .3, y - t * .85], [x + w / 2, y - t * .2], [x + w * .4, y + .5], [x - w * .3, y + .5]]; L.poly(p, s.d); L.poly([[x - w / 2, y - t * .1], [x - w * .42, y - t * .7], [x - w * .1 + k, y - t], [x + w * .28, y - t * .85], [x + w * .1, y - t * .3]], s.m); L.poly([[x - w * .4, y - t * .55], [x - w * .1 + k, y - t], [x + w * .22, y - t * .85], [x - w * .1, y - t * .55]], s.l); L.line([[x - w * .4, y + .5], [x + w * .45, y + .5]], s.x); return h; },
    stones: (x, y, n, s, big = 4) => { for (let i = 0; i < n; i++) h.stone(x + rr(-1, 1) * (3 + n * 1.6), y + rr(-1, 1) * (1 + n * .4), i ? rr(1.5, big * .6) : big, s); return h; },
    /* standing water: dark bank, flat water, one long light stroke */
    puddle: (x, y, rx, ry, w, bank) => { h.patch(x, y, rx + 1, ry + .75, bank, null, .16); const p = []; for (let i = 0; i < 9; i++) { const a = i * 2 * Math.PI / 9, q = 1 + rr(-.16, .16); p.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } L.soft(p, w.d); L.soft(p.map(([a, b]) => [a + .5, b + .75]), w.m, w.d); L.curve([[x - rx * .55, y - ry * .2], [x - rx * .1, y - ry * .35], [x + rx * .35, y - ry * .15]], w.l, w.m); return h; },
    /* ground trodden or laid along a line w wide: both edges wander, the bank above it throws a little shade, the middle
       is worn in places. o: rut (a cart's two lines), worn (how many bare patches), rough (how far the edges stray) */
    way: (pts, w, c, o = {}) => { const p = smooth(pts), q = [p[0]]; for (const a of p) { const b = q[q.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 5) { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 7); for (let i = 1; i <= n; i++) q.push([b[0] + (a[0] - b[0]) * i / n, b[1] + (a[1] - b[1]) * i / n]); } }
      const rf = o.rough == null ? 1.1 : o.rough, A1 = [], B1 = []; let u = 0, v = 0; const nrm = q.map((a, i) => { const b = q[Math.min(q.length - 1, i + 1)], z = q[Math.max(0, i - 1)], dx = b[0] - z[0], dy = b[1] - z[1], L0 = Math.hypot(dx, dy) || 1; return [-dy / L0, dx / L0]; });
      q.forEach((a, i) => { u = u * .55 + rr(-rf, rf); v = v * .55 + rr(-rf, rf); const [nx, ny] = nrm[i]; A1.push([a[0] - nx * (w / 2 + u), a[1] - ny * (w / 2 + u)]); B1.push([a[0] + nx * (w / 2 + v), a[1] + ny * (w / 2 + v)]); });
      const body = smooth(A1).concat(smooth(B1).reverse()); L.poly(body, c.d); L.poly(body.map(([x, y]) => [x + .5, y + 1]), c.m, c.d);
      const along = (t, off) => { const i = Math.max(0, Math.min(q.length - 1, t)), j = Math.floor(i), g = Math.min(q.length - 1, j + 1), k = i - j; return [q[j][0] + (q[g][0] - q[j][0]) * k + nrm[j][0] * off, q[j][1] + (q[g][1] - q[j][1]) * k + nrm[j][1] * off]; };
      const n = o.worn == null ? Math.round(q.length / 6) : o.worn; for (let i = 0; i < n; i++) { const t = (i + rr(.1, .9)) * q.length / n, l = rr(1.4, 3.6), A2 = [], B2 = [], off = rr(-.14, .14) * w; for (let k = -l; k <= l; k += .8) { const s = Math.sqrt(1 - (k / (l + .1)) ** 2) * w * rr(.16, .26); A2.push(along(t + k, off - s)); B2.push(along(t + k, off + s)); } L.soft(A2.concat(B2.reverse()), c.l, c.m); }
      if (o.rut) for (const sd of [-1, 1]) { let t = rr(0, 3); while (t < q.length - 2) { const l = rr(5, 15), pp = []; for (let k = 0; k <= l; k += 1.5) pp.push(along(t + k, sd * w * .2 + rr(-.3, .3))); L.curve(pp, c.d, c, .75, .5); if (r() < .5) L.curve(pp.slice(1, -1).map(([x, y]) => [x, y + .75]), c.h, c.l); t += l + rr(1, 5); } }
      return h; },
    /* a bed of laid stones showing in a floor worn smooth everywhere else: n by m of them, none the same */
    setts: (x, y, n, m, c, o = {}) => { const sw = o.w || 4, sh = o.h || 2.5; for (let j = 0; j < m; j++) { let X = x - j * rr(0, 1.2) + (j % 2) * sw * .5 + rr(-1, 1) * (o.ragged == null ? 3 : o.ragged); const cnt = Math.round(n * rr(.65, 1.05)); for (let i = 0; i < cnt; i++) { const w1 = sw * rr(.7, 1.35), out = Math.abs(i + .5 - cnt / 2) / (cnt / 2), far = Math.abs(j + .5 - m / 2) / (m / 2); /* the bed goes to pieces towards its edges */ if (r() > .04 + out * out * .42 + (m > 2 ? far * far * .3 : 0)) { const t = r(), a = t < .15 ? c.l : t > .93 ? c.d : c.m; L.box(X, y + j * sh, w1, sh, c.d); L.box(X, y + j * sh, w1 - .5, sh - .5, a); if (t < .08) L.line([[X, y + j * sh], [X + w1 * .6, y + j * sh]], c.h, c.l); } X += w1; } } return h; },
    /* long quiet strokes on open water */
    ripple: (x, y, len, c, on) => { const k = rr(-.5, .5); L.curve([[x, y], [x + len * .35, y - .5 + k], [x + len * .7, y + .5 + k], [x + len, y]], c, on, .5); return h; } };
  return h; };

/* ---- trees: masses of leaf over a trunk that shows, each one with its own way of standing ---- */
const LEAF = leaf => pal(mix(leaf, '#e8dc8c', .42), mix(leaf, '#c8c878', .24), leaf, mix(leaf, '#14243a', .34), mix(leaf, '#0c1420', .66));
/* one bunch of leaves: a knobbly outline rather than a round one */
const bunch = (x, y, rx, ry, r, n = 11, k = .13) => { const p = [], a0 = r() * 6; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n + (r() - .5) * .14, q = (i % 2 ? 1 - k : 1 + k * .4) * (1 + (r() - .5) * k); p.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } return p; };
/* bunches back to front: each a dark edge under it, its body, a lit side to the top left with a broken edge, a few leaves */
const foliage = (g, list, c, r) => { for (const [x, y, rx, ry = rx * .86] of list) { g.poly(bunch(x + .5, y + 1, rx, ry, r), c.d); }
  for (const [x, y, rx, ry = rx * .86, t = 0] of list) { g.poly(bunch(x + rx * .1, y + ry * .22, rx * .98, ry * .95, r), c.d); g.poly(bunch(x, y, rx * .94, ry * .88, r), t < 0 ? c.d : c.m); if (t >= 0) { g.poly(bunch(x - rx * .22, y - ry * .3, rx * .6, ry * .5, r, 8, .2), c.l, c.m);
      if (rx > 4) { g.poly(bunch(x - rx * .36, y - ry * .48, rx * .28, ry * .2, r, 6, .25), c.h, c.l); for (let i = 0; i < 3; i++) { const a = x + (r() * 1.3 - .3) * rx, b = y + (r() * 1.1 - .25) * ry; g.line([[a, b], [a + 1, b + .5]], c.l, c.m); g.line([[a - rx * .5, b + 1], [a - rx * .5 + .5, b + 1.5]], c.d, c.m); } } } } };
/* the oaks by shape: s the trunk's top and lean, b its bunches in a box -1..1 wide and 0..1 tall (0 the top) */
const OAKS = [
  { b: [[-.1, .62, .3], [.58, .5, .4], [-.62, .46, .38], [.1, .2, .42], [-.3, .3, .44], [.32, .42, .42]], t: 0, f: .7 },
  { b: [[.62, .66, .26], [-.55, .56, .4], [.42, .34, .46], [-.18, .24, .4], [-.7, .36, .26], [.06, .5, .42]], t: -.18, f: .62 },
  { b: [[-.34, .7, .28], [.4, .64, .34], [-.42, .4, .4], [.36, .34, .42], [-.02, .16, .36], [-.04, .48, .36]], t: .1, f: .74 },
  { b: [[.66, .44, .32], [.3, .62, .34], [-.44, .62, .34], [-.62, .4, .34], [.22, .24, .44], [-.24, .22, .36]], t: .22, f: .66 },
  { b: [[-.7, .58, .24], [-.36, .52, .4], [.6, .58, .3], [.2, .46, .46], [-.14, .22, .44], [.52, .3, .28]], t: -.08, f: .7 } ];

/* ---------------- palettes: warm lights, cool shadows, dusk by default ---------------- */
const GLASS = ['#6a3c16', '#d08a2c', '#f2b650', '#fcd77e', '#fff2c0'], DARK_GLASS = ['#0c0e16', '#161a26', '#20283a', '#3a4a64', '#5a6c88'];
const SKIN = { fair: '#f2c9a0', light: '#e8b98e', tan: '#c98e5e', brown: '#9a6640', deep: '#6e4428', pale: '#e6dccf', dwarf: '#e0a882' };
/* each town: its ground, its streets, its homes' walls and roofs, its trees and its windows' glow */
const TD = {
  willowbrook: { grass: '#2f5434', cob: '#5a5a66', dirt: '#5e4630', walls: [['timber', '#d6c49c'], ['stone', '#7a7c8a'], ['timber', '#cbb48c']], roofs: [['thatch', '#b08a40'], ['tile', '#a8463a'], ['tile', '#b4583c']], tree: 'oak', leaf: '#3c6e46', flowers: true, front: 'meadow', back: 'farm', square: 'well', glow: '#f2b650', lamp: '#ffc860' },
  mossbarrow: { grass: '#3c5428', cob: '#5e5848', dirt: '#6a5230', walls: [['timber', '#d8c8a0'], ['brick', '#a0563e'], ['plaster', '#d0b890']], roofs: [['thatch', '#b89848'], ['tile', '#a8463a'], ['thatch', '#a07e38']], tree: 'oak', leaf: '#4a6e34', flowers: true, front: 'meadow', back: 'fields', square: 'market', landmark: 'windmill', glow: '#f2b650', lamp: '#ffc860' },
  saltmere: { grass: '#6a6248', cob: '#5e626c', dirt: '#7a6a4a', sand: true, walls: [['plaster', '#d8dee2'], ['plank', '#8a7a62'], ['plaster', '#c8d2d8']], roofs: [['slate', '#3e5a7a'], ['slate', '#4a6a8a'], ['tile', '#a04a3c']], tree: 'palm', leaf: '#4a7a4a', front: 'harbour', back: 'dunes', square: 'fish', landmark: 'lighthouse', glow: '#f2c060', lamp: '#ffd080' },
  ironpeak: { grass: '#8a94a8', cob: '#5a5e6a', dirt: '#6a6a70', snow: true, walls: [['stone', '#7a7e8c'], ['log', '#6e4e34'], ['stone', '#8a8a92']], roofs: [['slate', '#3e4450'], ['slate', '#4a505e'], ['shingle', '#5a4636']], tree: 'pine', leaf: '#2e5444', front: 'snowfield', back: 'cliffs', square: 'anvil', landmark: 'mine', glow: '#ffb848', lamp: '#ffb050' },
  gloomfen: { grass: '#2c3a28', cob: '#4a4636', dirt: '#3e3424', fen: true, walls: [['plank', '#6a5a40'], ['plank', '#5a4c36'], ['log', '#5e4a32']], roofs: [['moss', '#4e6a36'], ['thatch', '#6a6438'], ['moss', '#3e5a30']], tree: 'fen', leaf: '#34502e', front: 'fen', back: 'marsh', square: 'pool', stilts: 5, glow: '#b8e888', lamp: '#b8f088' },
  emberfall: { grass: '#2e2424', cob: '#463a3a', dirt: '#3a2c28', ash: true, walls: [['stone', '#6a3e34'], ['brick', '#7a4232'], ['stone', '#5a3a36']], roofs: [['slate', '#2e2228'], ['tile', '#5a2a24'], ['slate', '#3a2a2e']], tree: 'charred', leaf: '#4a3a2a', front: 'lava', back: 'volcano', square: 'brazier', landmark: 'citadel', glow: '#ffa840', lamp: '#ff9a3a' },
  skyreach: { grass: '#3e5452', cob: '#6a6e7c', dirt: '#5a5a62', rocky: true, walls: [['plaster', '#e2e0d8'], ['stone', '#a8a8b0'], ['plaster', '#d8d4cc']], roofs: [['tile', '#b0402e'], ['tile', '#c0563a'], ['slate', '#5a6478']], tree: 'windpine', leaf: '#3e6a5a', front: 'clouds', back: 'peaks', square: 'shrine', landmark: 'monastery', glow: '#ffd070', lamp: '#ffd890' },
  hollow: { grass: '#2e2636', cob: '#3e3848', dirt: '#2e2630', haunted: true, walls: [['stone', '#5a5066'], ['plank', '#4a3e46'], ['stone', '#4a4458']], roofs: [['slate', '#2a2234'], ['shingle', '#3a2e3e'], ['slate', '#342a40']], tree: 'dead', leaf: '#3a2e40', front: 'graves', back: 'deadwood', square: 'statue', landmark: 'castle', glow: '#c8a8ff', lamp: '#b898ff', ruined: .35 }
};

/* ---------------- buildings in three-quarter view ---------------- */
/* o: w wall length, wh wall height, ns near slope, fs far slope, roof [kind, colour], wall [kind, colour], hip, lit, ruin,
   chimney 'l' | 'r', snow, stilts, sign colour, door position. Returns the canvas and where its windows, chimney and door are. */
/* a town with its own architecture (js/town_plans.js A.TOWN_ART.arch) builds its own kinds of building through the
   same call and returns the same record (canvas, logical size, base row, windows, chimney, door) */
const bld = o => memo('b:' + JSON.stringify(o), () => { const own = o.style && A.TOWN_ART && A.TOWN_ART.arch[o.style]; if (own) return own(o);
  const w = o.w, wh = o.wh, ns = o.ns, fs = o.fs, ov = o.ov != null ? o.ov : 2, ch = o.chimney ? 7 : 0, st = o.stilts || 0, rw = w + ov * 2;
  const s = new Spr(rw + 2, 1 + ch + fs + ns + 1 + wh + st + 2), L = 1, wx = 1 + ov, top = 1 + ch, ridge = top + fs, eave = ridge + ns, base = eave + wh + 1, r = seeded(JSON.stringify(o));
  const roof = s.mat(o.roof[1]), wall = s.mat(o.wall[1]), frame = s.mat('#4a3020'), glass = s.mat(o.lit ? GLASS : DARK_GLASS), wood = s.mat('#6e4a2c'), stone = s.mat('#6a6a74'), hole = s.mat('#140e12'), snow = s.mat('#d8e2f0', { cool: '#3a4a7a' }), timber = s.mat('#5a3a24');
  const kind = o.roof[0], hi = o.hip ? Math.min(Math.round((fs + ns) * .9), Math.floor(rw / 3)) : 0, out = { windows: [], chimney: null, door: null };
  /* Drawn on the fine grid (K = TK fine pixels to a scene pixel): every course, joint, straw, plank and mortar line is
     one fine pixel thick, so the house keeps its shape and size and gains the detail of the scale it is shown at. At
     K = 1 each rule falls back to the original pixel-for-pixel pattern. */
  const K = s.K, fd = (x, y, m, lv) => s.sf(Math.round(x * K), Math.round(y * K), m, lv); /* one fine dot at a scene position */
  /* the roof: far slope (lit), hips, near slope; each kind has its own courses */
  for (let Y = top * K; Y < (eave + 1) * K; Y++) for (let U = 0; U < rw * K; U++) {
    const y = (Y + .5) / K - .5, u = (U + .5) / K - .5, yi = Math.floor(Y / K);
    const bnd = hi ? (y <= ridge ? hi * (y - top) / Math.max(1, fs) : hi * (eave - y) / Math.max(1, ns)) : 0;
    const face = u < bnd - .2 ? 'L' : u > rw - 1 - bnd + .2 ? 'R' : yi < ridge ? 'F' : 'N', Fy = Y - (yi < ridge ? top : ridge) * K;
    let lv = 2;
    if (kind === 'tile') { const C = 3 * K, kf = Fy % C, row = Math.floor(Fy / C), jt = (U + row * 2 * K) % (4 * K); lv = kf === 0 ? 3 : kf === C - 1 ? 1 : 2; if (kf < 2 * K && jt === 0) lv = 1; else if (K > 1 && kf > 0 && kf < 2 * K && jt === 1) lv = 3; else if (K > 1 && kf === C - 2 && jt > 2 * K) lv = 1; }
    else if (kind === 'slate') { const C = 2 * K, kf = Fy % C, row = Math.floor(Fy / C), jt = (U + row * 2 * K) % (5 * K); lv = kf < K ? (K > 1 && kf === 0 ? 3 : 2) : 1; if (kf < K && jt === 0) lv = 1; if (kf < K && jt === 1) lv = 3; if (K > 1 && kf >= K && hash2(U >> 1, Y) > .9) lv = 2; }
    else if (kind === 'shingle') { const C = 3 * K, kf = Fy % C, row = Math.floor(Fy / C); lv = kf === 0 ? 3 : kf === C - 1 ? 1 : 2; if ((U + row * K) % (3 * K) === 0 && kf) lv = 1; if (hash2(Math.floor(U / K), row) > .85) lv = 1; if (K > 1 && kf > 0 && kf < C - 1 && hash2(U, Y) > .93) lv = 3; }
    else if (kind === 'thatch') { lv = [2, 3, 2, 1, 2, 2][(U + Math.floor(Fy / (3 * K)) * 2) % 6]; if (hash2(U, Fy) > .9) lv = 3; if (Math.floor(Fy / K) % 5 === 4) lv = Math.min(lv, K > 1 && Fy % K === 0 ? 1 : 2); }
    else if (kind === 'moss') { lv = hash2(Math.floor(U / (2 * K)), Math.floor(Fy / (2 * K))) > .6 ? 3 : hash2(K > 1 ? U >> 1 : U, Fy) > (K > 1 ? .88 : .82) ? 1 : 2; }
    if (face === 'F') lv = Math.min(4, lv + 1); else if (face === 'L') lv = Math.min(4, lv + 1); else if (face === 'R') lv = Math.max(1, lv - 1);
    if (yi === ridge && face === 'N' || yi === ridge - 1 && face === 'F' && kind !== 'thatch') lv = face === 'N' ? (K > 1 && Y % K === K - 1 ? 3 : 4) : 3;
    if (hi && (Math.abs(u - bnd) < (K > 1 ? .45 : .7) || Math.abs((rw - 1 - u) - bnd) < (K > 1 ? .45 : .7))) lv = 1;
    if (yi === eave) lv = kind === 'thatch' || kind === 'moss' ? 1 : (K > 1 && Y % K === 0 ? 1 : 0);
    s.sf(L * K + U, Y, roof, lv);
  }
  if (kind === 'thatch' || kind === 'moss') for (let U = 0; U < rw * K; U += (K > 1 ? 1 : 2)) { const h = hash2(K > 1 ? U : U, 7); if (h > (K > 1 ? .45 : .4)) { s.sf(L * K + U, (eave + 1) * K, roof, 0); if (K > 1 && h > .8) s.sf(L * K + U, (eave + 1) * K + 1, roof, 0); } } /* a ragged straw eave */
  /* snow on the roof */
  if (o.snow) for (let Y = top * K; Y < (eave - 1) * K; Y++) for (let U = 0; U < rw * K; U++) { const yi = Math.floor(Y / K), yy = yi - top, hx = K > 1 ? U : U, hy = K > 1 ? Y : yi;
    if (yy <= fs + 1 || (yi < ridge + 3 && hash2(hx, hy) > .25) || hash2(hx, hy) > .93) if (s.gf(L * K + U, Y) === roof) s.sf(L * K + U, Y, snow, yy < 1 ? 4 : hash2(hx, hy + 9) > .6 ? 3 : 2); }
  /* a ruined roof: holes onto the rafters, a ragged edge */
  if (o.ruin) { const hx = Math.round(rw * (.25 + r() * .3)), hw = Math.max(5, Math.round(rw * .28)), hy = ridge + 1, hh = Math.max(3, ns - 3);
    for (let y = hy; y < hy + hh; y++) for (let u = hx; u < hx + hw - Math.abs(y - hy - hh / 2) | 0; u++) s.set(L + u, y, (u - hx) % 3 === 0 ? wood : hole, (u - hx) % 3 === 0 ? 1 : 2);
    for (let u = 0; u < rw; u++) if (hash2(u, 3) > .7) s.clear(L + u, top); }
  /* walls: the wall's own courses, lit on the left, in the roof's shadow at the top */
  const wk = o.wall[0], bj = o.storeys === 2 ? 10 : Math.floor(wh / 2);
  for (let J = 0; J < wh * K; J++) for (let I = 0; I < w * K; I++) { const j = Math.floor(J / K), i = Math.floor(I / K), y = eave + 1 + j, X = wx + i; let m = wall, lv = 2;
    if (wk === 'stone') { const C = 3 * K, kf = J % C, row = Math.floor(J / C); lv = kf === 0 ? 3 : kf === C - 1 ? 1 : 2; if ((I + row * 3 * K) % (6 * K) === 0) lv = 1; else if (K > 1 && (I + row * 3 * K) % (6 * K) === 1 && kf) lv = 3; if (K > 1 && kf > 0 && kf < C - 1 && hash2(I, J) > .93) lv = 1; }
    else if (wk === 'brick') { const C = 2 * K, kf = J % C, row = Math.floor(J / C), jt = (I + row * 2 * K) % (4 * K); if (K === 1) { lv = kf === 1 ? 1 : 2; if (kf === 0 && jt === 0) lv = 1; if (kf === 0 && jt === 1) lv = 3; } else lv = kf === C - 1 ? 1 : jt === 0 ? 1 : kf === 0 || jt === 1 ? 3 : hash2(I, J) > .9 ? 1 : 2; }
    else if (wk === 'plank') { const c3 = I % (3 * K); lv = c3 === 0 ? 1 : c3 === 1 ? 3 : 2; if (hash2(K > 1 ? I : i, j) > .95) lv = 1; if (K > 1 && c3 > 1 && hash2(I >> 1, J) > .92) lv = 3; }
    else if (wk === 'log') { const C = 3 * K, kf = J % C; lv = kf === 0 ? 3 : kf === C - 1 ? 1 : 2; if (K > 1 && kf === 1) lv = 4; if (i === 0 || i === w - 1) lv = kf >= K && kf < 2 * K ? 4 : 2; if (K > 1 && hash2(I, J) > .95) lv = 1; }
    else if (wk === 'timber') { if (j === wh - 1 || j === 1 || i === 0 || i === w - 1 || i % 11 === 5 || (j === bj && (o.halfbeam || o.storeys === 2))) { m = timber; lv = i === 0 ? 3 : 2; if (K > 1) { if (I % K === 0 && (i % 11 === 5 || i === 0)) lv = 3; else if (J % K === K - 1 && (j === bj || j === 1)) lv = 1; else if (hash2(I, J) > .9) lv = 1; } } else lv = hash2(K > 1 ? I : i, K > 1 ? J : j) > .9 ? 3 : 2; }
    else lv = hash2(K > 1 ? I : i, K > 1 ? J : j) > .9 ? 3 : K > 1 && hash2(I + 5, J) > .95 ? 1 : 2;
    if (i === 0 && m === wall) lv = Math.max(lv, K > 1 && I > 0 ? lv : 3); if (I === w * K - 1 && m === wall) lv = Math.min(lv, 1);
    if (j === 0) { m = wall; lv = K > 1 && J > 0 ? 1 : 0; } else if (j === 1 && m === wall) lv = K > 1 && J % K ? Math.min(lv, 2) : 1; /* the eave's shadow */
    s.sf(X * K + (I % K), y * K + (J % K), m, lv); }
  for (let I = 0; I < w * K; I++) for (let J = 0; J < K; J++) s.sf(wx * K + I, (base - 1) * K + J, stone, I === 0 ? 3 : K > 1 ? (J === 0 ? 3 : I % (4 * K) === 0 ? 0 : 1) : 1); /* the footing */
  /* the door, windows (lit or dark, boarded on an empty house), a flower box now and then */
  const dw = 5, dh = Math.min(8, wh - 3), dx = o.door != null ? wx + o.door : wx + Math.floor((w - dw) / 2), dy = base - 1 - dh;
  for (let J = 0; J < dh * K; J++) for (let I = 0; I < dw * K; I++) { const j = Math.floor(J / K), i = Math.floor(I / K); if (j === 0 && (i === 0 || i === dw - 1)) { if (K === 1 || (i === 0 ? I % K === 0 : I % K === K - 1) || J % K === 0) continue; }
    s.sf(dx * K + I, dy * K + J, o.ruin ? hole : wood, o.ruin ? 2 : K > 1 ? (I === 0 ? 3 : I % K === K - 1 ? 1 : J === Math.round(dh * K * .3) || J === Math.round(dh * K * .75) ? 1 : 2) : i === 0 ? 3 : i % 2 ? 1 : 2); }
  for (let I = -K; I < (dw + 1) * K; I++) for (let J = 0; J < K; J++) s.sf(dx * K + I, (base - 1) * K + J, stone, K > 1 && J === K - 1 ? 2 : 3);
  if (!o.ruin) { const knob = s.mat(fixed('#f0c860')); if (K > 1) { fd(dx + dw - 1.5, base - 1 - Math.ceil(dh / 2), knob, 2); fd(dx + dw - 1.5, base - .5 - Math.ceil(dh / 2), s.mat(fixed('#8a6a20')), 2); } else s.set(dx + dw - 2, base - 1 - Math.ceil(dh / 2), knob, 2); }
  out.door = [dx + 2, base];
  const ws = 7, win = (X, wy) => {
    /* the frame a scene pixel wide; at the fine detail the glazing bars are one fine pixel and each pane has its own glint */
    const mid = Math.floor(ws * K / 2);
    for (let J = 0; J < ws * K; J++) for (let I = 0; I < ws * K; I++) { const j = Math.floor(J / K), i = Math.floor(I / K), ring = j === 0 || i === 0 || j === ws - 1 || i === ws - 1, bar = K > 1 ? (I === mid || J === mid) : (i === 3 || j === 3), Xf = X * K + I, Yf = wy * K + J;
      if (ring || bar) { s.sf(Xf, Yf, frame, K > 1 ? (J === 0 || I === 0 ? 3 : (J === ws * K - 1 || I === ws * K - 1) ? 1 : ring && (J < K ? true : I < K) ? 2 : bar ? 2 : 1) : (j === 0 || i === 0 ? 3 : 1)); continue; }
      let lv; if (K > 1) { const left = I < mid, upper = J < mid, pi = left ? I - K : I - mid - 1, pj = upper ? J - K : J - mid - 1; lv = left && upper ? 3 : !left && !upper ? 1 : 2; if (pi === 0 && pj === 0) lv = 4; else if (pi + pj === 1 && left && upper) lv = 4; else if (pj === 0 && lv < 3) lv = Math.max(lv, 1); }
      else lv = (i === 1 && j === 1) ? 4 : (i > 3 && j > 3) ? 1 : (i < 3 && j < 3) ? 3 : 2;
      s.sf(Xf, Yf, glass, lv); }
    if (!o.lit && !o.ruin && o.board) { s.line(X, wy + 1, X + ws - 1, wy + ws - 3, wood, 3); s.line(X, wy + ws - 2, X + ws - 1, wy + 2, wood, 2); }
    if (o.ruin) for (let j = 1; j < ws - 1; j++) for (let i = 1; i < ws - 1; i++) if (i !== 3 && j !== 3) s.set(X + i, wy + j, hole, 2);
    for (let I = -K; I < (ws + 1) * K; I++) for (let J = 0; J < K; J++) s.sf(X * K + I, (wy + ws) * K + J, stone, K > 1 && J === K - 1 ? 1 : 3);
    if (o.lit) { out.windows.push([X + 1, wy + 1, ws - 2, ws - 2]); if (o.flowers && hash2(X, wy + w) > .45) { const bx = s.mat('#7a4a2a'); for (let i = 0; i < ws; i++) { s.set(X + i, wy + ws + 1, bx, 2); if (K > 1) { s.sf((X + i) * K, (wy + ws + 1) * K + K - 1, bx, 1); }
          if (i % 2) { const fl = s.mat(pick(['#e05a7a', '#f0d060', '#e8e8f0', '#a87ae0'], () => hash2(X, i))); if (K > 1) { const lf = s.mat('#4a7a3a'); s.sf((X + i) * K, (wy + ws) * K, fl, 3); s.sf((X + i) * K + 1, (wy + ws) * K + 1, fl, 2); s.sf((X + i) * K, (wy + ws) * K + 1, lf, 2); s.sf((X + i - 1) * K + 1, (wy + ws) * K + 1, lf, 3); } else s.set(X + i, wy + ws, fl, 3); } } } } };
  /* windows in bays between the door and the corners; a two-storey house has a row above, over the door too */
  const n = Math.max(1, Math.floor((w - 6) / 12)), bays = Array.from({ length: n }, (_, k) => wx + Math.round(3 + k * (w - 6 - ws) / Math.max(1, n - 1 || 1))).map(v => n === 1 ? (dx > wx + w / 2 ? wx + 3 : wx + w - 3 - ws) : v);
  const lowY = base - 2 - ws - 2, clearOfDoor = X => !(X + ws > dx - 1 && X < dx + dw + 1);
  if (wh >= 11) for (const X of bays) if (clearOfDoor(X)) win(X, o.storeys === 2 ? lowY : eave + 3);
  if (o.storeys === 2) for (const X of bays.concat(n % 2 ? [] : [dx - 1])) win(X, eave + 3);
  /* a dormer on a big roof: a little gable with its own window */
  if (o.dormer && !o.ruin) { const cx = wx + Math.round(w * (o.chimney === 'l' ? .62 : .34)), dy = ridge + 2, dwm = s.mat(o.wall[1]);
    s.rect(cx - 4, dy + 3, 9, 6, dwm); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) s.set(cx - 1 + i, dy + 4 + j, glass, i === 0 && j === 0 ? 4 : 2);
    s.poly([[cx - 6, dy + 4], [cx + .5, dy - 2], [cx + 7, dy + 4]], roof); for (let i = -6; i <= 6; i++) s.set(cx + i, dy + 3 + (Math.abs(i) > 4 ? 1 : 0), roof, 0);
    if (o.lit) out.windows.push([cx - 1, dy + 4, 3, 4]); }
  if (o.sign) { const sg = s.mat(o.sign), br = dx + dw + 1; s.set(br, eave + 3, wood, 1); s.set(br + 1, eave + 3, wood, 1); s.rect(br, eave + 4, 4, 3, sg); }
  /* a ruined wall: cracks and a broken corner */
  if (o.ruin) { for (let j = 2; j < wh - 1; j++) s.set(wx + w - 6 + (j % 2), eave + 1 + j, hole, 2); for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) s.clear(wx + w - 1 - i + ov, eave + 1 + j); }
  /* stilts over the water */
  if (st) for (let j = 0; j < st; j++) for (const px of [wx + 1, wx + Math.floor(w / 2) - 1, wx + w - 3]) { s.set(px, base + j, wood, 2); s.set(px + 1, base + j, wood, 1); }
  /* the chimney */
  if (o.chimney) { const cx = o.chimney === 'l' ? wx + 3 : wx + w - 8; s.rect(cx, top - 6, 5, fs + 6, stone); for (let i = -1; i < 6; i++) s.set(cx + i, top - 7, stone, i === -1 ? 3 : 1);
    if (o.snow) for (let i = 0; i < 5; i++) s.set(cx + i, top - 7, snow, 4); out.chimney = o.lit ? [cx + 2, top - 8] : null; }
  s.outline();
  return Object.assign(out, { c: s.canvas(), w: s.lw, h: s.lh, base, wx }); /* logical size: the layout reads it in scene pixels */
});

/* ---------------- trees, bushes, rocks and the town's small things ---------------- */
const treeArt = (kind, sz, leaf, v = 0) => { const c = LEAF(leaf);
  if (kind === 'pine' || kind === 'windpine') { const w = 12 + sz * 6, h = 22 + sz * 10, snow = kind === 'pine'; return ink(`t:${kind}:${sz}:${leaf}:${v}`, w, h, g => { const r = seeded(kind + sz + v), cx = w / 2 - (snow ? 0 : 1.5), T = P.dark, lean = snow ? (r() - .5) * 1.5 : 3.5;
      g.poly([[cx - 1.5, h - 1], [cx - .5, h * .5], [cx + 1, h * .5], [cx + 1.5, h - 1.5], [cx + 2.5, h - 1]], T.m); g.line([[cx - .5, h - 2], [cx, h * .6]], T.l);
      /* boughs that droop, each side its own length, none level with its neighbour */
      const n = 4 + sz; for (let i = n - 1; i >= 0; i--) { const y = 2 + (h - 8) * i / n, hw = 1.5 + (w / 2 - 2) * (i + 1) / n, L1 = hw * (.78 + r() * .3), x = cx + lean * (1 - i / n) * .5, R1 = Math.min(w - 1.5 - x, hw * (.74 + r() * .34) + (snow ? 0 : 1.5)), dp = (h - 8) / n;
        const p = [[x, y - 1], [x + R1 * .4, y + dp * .7], [x + R1, y + dp * 1.25 + r()], [x + R1 * .7, y + dp * 1.35], [x + R1 * .45, y + dp * 1.75], [x + .5, y + dp * 1.3], [x - L1 * .4, y + dp * 1.8], [x - L1 * .65, y + dp * 1.35], [x - L1, y + dp * 1.35 + r()], [x - L1 * .42, y + dp * .7]];
        g.poly(p.map(([a, b]) => [a + .5, b + 1]), c.x); g.poly(p, c.d); g.poly([[x - .5, y - 1], [x + R1 * .2, y + dp * .8], [x + .5, y + dp * 1.2], [x - L1 * .4, y + dp * 1.6], [x - L1, y + dp * 1.35], [x - L1 * .42, y + dp * .7]], c.m, c.d);
        if (snow) { g.poly([[x, y - 1], [x + R1 * .5, y + dp * .85], [x + R1 * .1, y + dp * .6], [x - L1 * .3, y + dp * 1.1], [x - L1 * .95, y + dp * 1.35], [x - L1 * .4, y + dp * .6]], P.snow.l, c); g.line([[x - L1 * .3, y + dp * .6], [x, y - .5]], P.snow.h, P.snow.l); g.line([[x + R1 * .45, y + dp * .85], [x + R1 * .85, y + dp * 1.2]], P.snow.m, c); }
        else g.line([[x - L1 * .4, y + dp * .75], [x - L1 * .85, y + dp * 1.3]], c.l, c.m); } }); }
  if (kind === 'dead' || kind === 'charred') { const w = 18 + sz * 6, h = 24 + sz * 8; return ink(`t:${kind}:${sz}:${v}`, w, h, g => { const r = seeded(kind + sz * 7 + v * 3), T = kind === 'dead' ? pal('#a294a0', '#7c6e7e', '#5a4d5e', '#3f3546', '#221c2a') : pal('#7a655c', '#57463f', '#3c2f2c', '#2a2021', '#171214'), cx = w / 2 + r() * 2 - 1, k = r() < .5 ? -1 : 1, y0 = h - 1.5;
      g.poly([[cx - 3.5, y0], [cx - 1.5, y0 - 3], [cx - 1.5 - k * .5, h * .62], [cx - 1 + k, h * .4], [cx + 1.5 + k, h * .4], [cx + 1.5, h * .62], [cx + 2, y0 - 3], [cx + 4, y0], [cx + 1, y0 - .5], [cx, y0 + .5]], T.m);
      const arm = (a, b, pts, t0) => g.curve([[a, b], ...pts], T.m, null, t0, .5);
      arm(cx + k, h * .46, [[cx + k * 3, h * .32], [cx + k * 2.5, h * .2], [cx + k * 5, h * .06]], 2); arm(cx - k * .5, h * .55, [[cx - k * 4, h * .42], [cx - k * 5, h * .3], [cx - k * 8.5 - k * sz, h * .2]], 1.5);
      arm(cx + k * 2.8, h * .3, [[cx + k * 6, h * .28], [cx + k * 8, h * .2]], 1); arm(cx - k * 4.6, h * .36, [[cx - k * 4, h * .24], [cx - k * 5.5, h * .12]], 1); arm(cx + k, h * .6, [[cx + k * 5, h * .52], [cx + k * 7.5, h * .42]], 1);
      if (sz) { arm(cx + k * 2.5, h * .2, [[cx + k, h * .12], [cx - k, h * .05]], .5); arm(cx + k * 6.6, h * .47, [[cx + k * 9, h * .5]], .5); }
      g.line([[cx - 1, y0 - 3], [cx - 1 - k * .3, h * .6], [cx - .5 + k, h * .42]], T.l, T.m); g.poly([[cx + 1, y0], [cx + .5, h * .6], [cx + 2, h * .6], [cx + 4, y0]], T.d, T.m); g.ell(cx + .2, h * .7, .9, 1.4, T.x, T);
      if (kind === 'charred') { g.line([[cx - .5, h * .78], [cx, h * .84], [cx - .5, h * .9]], P.fire.m, T); g.dots([[cx, h * .84]], P.fire.l); } }); }
  if (kind === 'palm') return ink(`t:palm:${sz}:${v}`, 26, 30 + sz * 4, g => { const h = 30 + sz * 4, T = P.wood; g.curve([[12, h - 1], [13, h - 10], [15, 10]], T.m, null, 2.5, 1.5); for (const [a, b] of [[-11, 5], [11, 4], [-9, -4], [8, -5], [-1, -7], [-10, 11], [10, 11]]) { g.curve([[15, 9], [15 + a * .5, 8 + b * .4 - 1.5], [15 + a, 9 + b]], c.d, null, 2.5, .5); g.curve([[15, 8.5], [15 + a * .5, 7.5 + b * .4 - 1.5], [15 + a, 8.5 + b]], c.m, null, 1.5, .5); } });
  const w = 24 + sz * 8, h = 28 + sz * 8;
  if (kind === 'fen') return ink(`t:fen:${sz}:${leaf}:${v}`, w, h, g => { const r = seeded('fen' + sz + v), T = P.dark, cx = w / 2;
      /* an alder on stilted roots, its head flat, moss hanging off every bough */
      for (const [a, b] of [[-5.5, 0], [-2.5, .5], [1.5, .5], [5, -.5]]) g.curve([[cx, h * .66], [cx + a * .6, h * .78], [cx + a, h - 1.5 + b]], T.m, null, 1.5, 1); g.poly([[cx - 2, h * .7], [cx - 1, h * .3], [cx + 1.5, h * .3], [cx + 2, h * .7]], T.m); g.line([[cx - 1.5, h * .68], [cx - .5, h * .4]], T.l, T);
      g.curve([[cx, h * .5], [cx - w * .3, h * .38]], T.d, null, 1.5, .5); g.curve([[cx, h * .46], [cx + w * .32, h * .34]], T.d, null, 1.5, .5);
      const R = w / 2; foliage(g, [[cx - R * .5, h * .36, R * .42, R * .3], [cx + R * .5, h * .33, R * .42, R * .32], [cx - R * .1, h * .22, R * .62, R * .36], [cx + R * .24, h * .15, R * .36, R * .24]], c, r);
      for (let i = 0; i < 7 + sz * 2; i++) { const x = 2 + (w - 5) * (i + .5) / (7 + sz * 2) + r(), y = h * (.36 + r() * .08), l = 3 + r() * 6; g.line([[x, y], [x - .5, y + l]], c.d); if (i % 2) g.line([[x + .5, y], [x + .5, y + l * .6]], c.m); } });
  return ink(`t:oak:${sz}:${leaf}:${v}`, w, h, g => { const o = OAKS[v % OAKS.length], r = seeded('oak' + sz + ':' + v), T = P.dark, cx = w / 2, R = (w - 3) / 2, H = h - 7, top = cx + o.t * R, ty = H * o.f;
      g.poly([[cx - 4.5, h - 1], [cx - 2, h - 3], [cx - 1.8 + (top - cx) * .4, H * .85], [top - 1.5, ty * .7], [top + 1.5, ty * .7], [cx + 1.8 + (top - cx) * .4, H * .85], [cx + 2, h - 3], [cx + 5, h - .5], [cx + 1.5, h - 1.5], [cx, h - .5], [cx - 1.5, h - 1.5]], T.m);
      g.curve([[top, H * .72], [cx - R * .45, H * .5]], T.m, null, 2, 1); g.curve([[top, H * .7], [cx + R * .5, H * .5]], T.d, null, 2, 1); g.line([[cx - 1.5, h - 3], [cx - 1.3 + (top - cx) * .4, H * .8]], T.l, T); g.poly([[cx + .5, h - 1.5], [cx + 1, H * .75], [cx + 3, H * .75], [cx + 5, h - .5]], T.d, T.m);
      foliage(g, o.b.map(([x, y, q]) => [cx + x * R * .82, 1 + y * H + q * R * .3, q * R * 1.04, q * R * .92]), c, r);
      if (v % 5 === 2) for (const [a, b] of [[-.4, .4], [.1, .55], [.5, .42], [.2, .22], [-.15, .3], [-.55, .56]]) { const x = cx + a * R, y = 1 + b * H; g.box(x, y, 1, 1, P.red.m, c); g.dots([[x, y]], P.red.l, P.red); } }); };
const bushArt = (leaf, v = 0, n = 0) => { const c = LEAF(leaf); return ink(`bu:${leaf}:${v}:${n}`, 20, 15, g => { const r = seeded('bush' + v + n), S = [[[6, 9, 5, 4.5], [14, 9.5, 5, 4], [10.5, 6.5, 5, 4.5], [9, 11, 6, 3]], [[5, 10, 4, 3.5], [10, 8, 5.5, 5], [15, 10.5, 4, 3], [12, 11.5, 5, 2.5]], [[7, 7.5, 5, 5], [13.5, 10, 5.5, 4], [6, 11, 4.5, 3], [11, 11, 5, 3]]][n % 3];
    g.line([[8, 14], [9, 9]], P.dark.m, null, 1); g.line([[12, 14], [11.5, 9]], P.dark.m, null, 1); foliage(g, S, c, r); if (v) { const f = v === 1 ? P.pink : P.yellow; for (const [x, y] of [[5, 7.5], [8.5, 5], [12.5, 6], [15.5, 9], [9.5, 10], [13, 11]].filter((q, i) => (i + n) % 4)) { g.box(x, y, 1, 1, f.l, c); g.dots([[x + .5, y + .5]], f.d, f); } } }); };
const rockArt = (col, v = 0, n = 0) => { const s = pal(mix(col, '#fff2d8', .5), mix(col, '#fff2d8', .24), col, mix(col, '#141430', .32), mix(col, '#0c0c1c', .64)); return ink(`r:${col}:${v}:${n}`, 16, 12, g => { const F = (n + v * 2) % 4;
    if (F === 0) { g.poly([[1, 11], [2.5, 6], [6, 2.5], [10, 1.5], [13, 5], [15, 11]], s.m); g.poly([[1.5, 9], [2.5, 6], [6, 2.5], [10, 1.5], [8, 4.5], [4, 7]], s.l, s.m); g.poly([[9.5, 5], [13, 5], [15, 11], [10, 11]], s.d, s.m); g.line([[8, 4.5], [9.5, 7.5], [9, 10.5]], s.d, s); g.line([[6, 2.5], [9.5, 1.5]], s.h, s.l); }
    else if (F === 1) { g.poly([[1, 11], [1.5, 8], [5, 6], [7, 7.5], [8, 3.5], [12, 2.5], [14.5, 7], [14.5, 11]], s.m); g.poly([[1.5, 8], [5, 6], [6.5, 7.5], [3, 9]], s.l, s.m); g.poly([[8, 3.5], [12, 2.5], [12, 5], [8, 7]], s.l, s.m); g.poly([[12, 5], [12.5, 2.5], [14.5, 7], [14.5, 11], [11.5, 11]], s.d, s.m); g.line([[7.2, 7.5], [7.5, 11]], s.x, s); }
    else if (F === 2) { g.poly([[2, 11], [2, 7.5], [4, 5], [9, 4], [13.5, 6.5], [14, 11]], s.m); g.poly([[2, 8.5], [4, 5], [9, 4], [12, 5.5], [7, 7]], s.l, s.m); g.line([[7, 7], [6.5, 11]], s.d, s); g.poly([[10, 8], [13.5, 6.5], [14, 11], [9.5, 11]], s.d, s.m); }
    else { g.poly([[1.5, 11], [3, 3.5], [6, 1], [8.5, 4], [10, 7], [13.5, 8], [14.5, 11]], s.m); g.poly([[3, 3.5], [6, 1], [6.5, 4], [4, 8], [2, 10]], s.l, s.m); g.poly([[7, 4], [8.5, 4], [10, 7], [9, 11], [6.5, 11]], s.d, s.m); g.line([[10.5, 8], [13, 8.5]], s.l, s); } }); };
const shroomArt = (n = 0) => ink('sh' + n, 9, 9, g => { const cap = (x, y, q, h) => { g.poly([[x - .7, y], [x + .8, y], [x + 1.1, y + h], [x - 1, y + h]], P.linen.l); g.line([[x + .5, y], [x + .7, y + h]], P.linen.d, P.linen); g.soft([[x - q, y + .5], [x - q * .7, y - q * .8], [x + .2, y - q * 1.1], [x + q * .8, y - q * .6], [x + q, y + .5]], P.red.m); g.poly([[x - q, y], [x - q * .6, y - q * .8], [x + .2, y - q], [x - q * .2, y - .5]], P.red.l, P.red); g.dots([[x - q * .3, y - q * .7], [x + q * .4, y - q * .4]], P.linen.h, P.red, .75); };
  if (n % 2) { cap(3, 4.5, 2.5, 3.5); cap(6.6, 6, 1.6, 2); } else { cap(5.5, 3.5, 3, 4.5); cap(2, 6.4, 1.3, 1.6); } });
const stumpArt = () => ink('st', 14, 11, g => { const b = P.dark, r = P.oak; g.poly([[1, 10], [3, 8], [3, 4], [11, 4], [11, 7.5], [13, 9.5], [9.5, 9], [7, 10], [4.5, 9]], b.m); g.poly([[3, 8], [3, 4], [5, 4], [4.8, 8.5], [2, 9.5]], b.l, b.m); g.poly([[8.5, 9], [9, 4], [11, 4], [11, 7.5], [13, 9.5]], b.d, b.m); g.ell(7, 3.8, 4.2, 2, r.m); g.soft([[3.5, 3.5], [5.5, 2.2], [8.5, 2.3], [7, 3.6]], r.l, r.m); g.curve([[5, 4.2], [7, 4.8], [9, 4], [8, 3.2], [6.4, 3.4]], r.d, r); g.line([[9.5, 3], [11, 2.4]], r.x, r); });
const barrelArt = (n = 0) => ink('ba' + n, 10, 12, g => { const b = n % 2 ? P.dark : P.wood, i = P.iron; if (n === 3) { /* lying on its side */ g.poly([[1, 7], [2, 4.5], [8, 4.5], [9, 7], [8.5, 10.5], [1.5, 10.5]], b.m); g.poly([[1.5, 6], [2, 4.5], [8, 4.5], [8.4, 6]], b.l, b.m); g.box(1, 9, 8, 1.5, b.d, b); for (const x of [3, 6.5]) g.line([[x, 4.5], [x, 10]], i.d, b); return; }
  g.poly([[1.5, 2.5], [8.5, 2.5], [9.2, 6.5], [8.5, 10.8], [1.5, 10.8], [.8, 6.5]], b.m); g.poly([[1.5, 2.5], [3.5, 2.5], [3, 6.5], [3.5, 10.8], [1.5, 10.8], [.8, 6.5]], b.l, b.m); g.poly([[7, 2.5], [8.5, 2.5], [9.2, 6.5], [8.5, 10.8], [6.8, 10.8]], b.d, b.m); g.line([[5.4, 3], [5.6, 10.5]], b.d, b); g.line([[1, 4.5], [9, 4.5]], i.d, b); g.line([[1, 8.5], [9, 8.5]], i.d, b); g.line([[1.5, 4.5], [4, 4.5]], i.l, i); g.line([[1.5, 8.5], [3.5, 8.5]], i.l, i); g.ell(5, 2.4, 3.5, 1.2, n === 2 ? P.water.d : b.l); if (n !== 2) g.line([[2.5, 2.8], [7.5, 2.8]], b.d, b); else g.line([[3.5, 2.2], [5.5, 2.2]], P.water.l, P.water); });
const crateArt = (n = 0) => ink('cr' + n, 12, 12, g => { const b = n % 2 ? P.oak : P.wood; g.poly([[1, 3.5], [10.5, 3.5], [10.5, 11], [1, 11]], b.m); g.poly([[1, 3.5], [2.5, 1], [11, 1], [10.5, 3.5]], b.l); g.line([[1, 6], [10.5, 6]], b.d, b.m); g.line([[1, 8.5], [10.5, 8.5]], b.d, b.m); g.box(1, 3.5, 1.5, 7.5, b.l, b); g.box(9, 3.5, 1.5, 7.5, b.d, b); if (n % 3 === 2) { g.poly([[2.5, 3], [3.4, 1.4], [10, 1.4], [9.6, 3]], P.hole.d); g.soft([[3, 3], [4.5, .6], [6, 2], [7.5, .4], [9.5, 2.8]], P.straw.m); g.line([[4, 2], [5, 1.2]], P.straw.h, P.straw); } else g.line([[5, 1.2], [4.5, 3.4]], b.d, b.l); g.dots([[1.5, 4.5], [1.5, 9.5], [9.5, 4.5], [9.5, 9.5]], P.iron.d); });
/* stooks: sheaves stood together to dry, their heads leaning in; n 1 a shaggy cock of hay */
const hayArt = (n = 0) => ink('hay' + n, 14, 12, g => { const h = P.straw; if (n % 2) { g.soft([[1, 11], [2, 6.5], [5, 2.5], [8, 1.5], [11, 4.5], [13, 11]], h.m); g.soft([[2, 9], [3, 6], [5.5, 3], [8, 2], [7, 5], [4, 8]], h.l, h.m); g.poly([[9, 4], [11, 4.5], [13, 11], [9, 11]], h.d, h.m); for (const [a, b, c, d] of [[4, 6, 3, 8], [7, 4, 7, 7], [6, 8, 5.5, 10.5], [10, 6, 11, 9]]) g.line([[a, b], [c, d]], h.d, h); for (const [a, b, c, d] of [[1, 11, 0, 10], [12.5, 10, 13.5, 9], [6, 2, 5, .5]]) g.line([[a, b], [c, d]], h.m); return; }
  for (const [x0, x1, y] of [[2, 5.5, 11], [12, 8.5, 11], [7.2, 7, 11.5]]) { g.poly([[x0 - 1.8, y], [x1 - 1, 5], [x1 - 1.8, 1.5], [x1 + 1.8, 1], [x1 + 1, 5], [x0 + 1.8, y]], x0 > 10 ? h.d : h.m); g.poly([[x0 - 1.8, y], [x1 - 1, 5], [x1 - 1.8, 1.5], [x1, 1.2], [x1, 5], [x0 - .2, y]], x0 > 10 ? h.m : h.l, h); g.line([[x1 - 1, 5], [x1 + 1, 5]], P.rope.d); for (const d of [-1.5, 0, 1.2]) g.line([[x1 + d, 1.5], [x1 + d * 1.5, .5]], h.h); } });
const graveArt = (v, n = 0) => ink(`gr${v ? 1 : 0}:${n}`, 10, 12, g => { const s = P.stone, k = n % 3; { const l = (v ? k === 0 : k === 1) ? 1 : 0; g.poly([[2, 10], [1.6 + l, 4], [3 + l, 1.8], [6 + l, 1.4], [8 + l, 3.4], [8.2, 10]], s.m); g.poly([[2, 10], [1.6 + l, 4], [3 + l, 1.8], [5 + l, 1.6], [3.6 + l, 4], [3.6, 10]], s.l, s.m); g.box(7, 4, 1.5, 6, s.d, s.m); g.line([[4.4, 4.5], [6.6, 4.5]], s.d, s); g.line([[4.4, 6], [6, 6]], s.d, s); if (k === 2) g.line([[6 + l, 1.5], [5.4, 4], [6.2, 5.6]], s.x, s); }
  const G = P.green; for (const [x, y, a] of [[1, 10.5, -1], [2.5, 10.8, 0], [8, 10.8, .5], [9, 10.5, 1]]) g.line([[x, y], [x + a, y - 2]], G.d); if (k) g.poly([[1, 11], [3, 9.6], [8, 9.8], [9.5, 11]], P.soil.m); });
const reedArt = (n = 0) => ink('reed' + n, 10, 13, g => { const c = P.green, B = [[[2, -1, 5], [3.5, 0, 2.5], [5, .6, 1], [6.5, 1, 4], [8, 1.6, 7]], [[1.5, -.6, 7], [3, -.5, 3], [5, .4, 5], [6, 1.5, 1.5], [7.5, 1, 6]], [[3, -1.8, 4], [4, -.5, 1.5], [5.5, .5, 3.5], [7, 2, 6]]][n % 3]; for (const [i, [x, l, y]] of B.entries()) { g.curve([[x, 12], [x + l * .3, (12 + y) / 2], [x + l, y]], i % 2 ? c.d : c.m, null, .75, .5); if (y < 4) { g.box(x + l - .5, y, 1, 3, P.dark.m); g.box(x + l - .5, y, .5, 2, P.wood.m); } } g.curve([[4.5, 12], [2.5, 8], [.5, 8.5]], c.l); g.curve([[6, 12], [8, 9.5], [9.5, 10.5]], c.l); }, true);
const lampArt = col => ink('lamp' + col, 9, 20, g => { const p = P.dark, i = P.black; g.poly([[4, 7], [5.2, 7], [5.4, 17], [6.6, 19], [2.6, 19], [3.8, 17]], p.m); g.line([[4, 7.5], [4, 17]], p.l, p); g.line([[2, 18.5], [7, 18.5]], P.stone.d); g.poly([[2, 2.8], [4.5, .6], [7.2, 2.8]], i.m); g.line([[2.6, 2.4], [4.3, .9]], i.l, i); g.poly([[2.6, 3], [6.8, 3], [6.2, 6.8], [3.2, 6.8]], mix(col, '#7a3a18', .3)); g.poly([[3.4, 3], [6, 3], [5.6, 6], [3.8, 6]], col); g.poly([[4.2, 4], [5.2, 4], [5, 5.8], [4.4, 5.8]], '#fff0b8'); g.box(3, 6.8, 3.5, .5, i.m); g.line([[4.7, 3], [4.7, 3.5]], i.m); g.curve([[3.8, 9], [2.4, 9.6], [2.4, 8.6]], p.m); });
/* a fence somebody put up: posts that lean, two rails that sag between them, one hanging off, grass at the feet */
const fenceH = (f, x0, x1, y, col = '#5a4030') => { const w = x1 - x0 + 2, b = pal(mix(col, '#fff0c8', .42), mix(col, '#fff0c8', .22), col, mix(col, '#1a1030', .32), mix(col, '#0c0818', .6)), c = ink(`fe:${x0}:${w}:${y}:${col}`, w + 2, 13, g => { const r = seeded('fence' + x0 + y), ps = []; let x = 1.5; while (x < w - 1) { ps.push([x, 1.5 + r() * 1.5, (r() - .5) * 1.4]); x += 9 + r() * 5; } ps.push([w - 1, 2, 0]);
    for (let i = 0; i + 1 < ps.length; i++) { const [a, ay] = ps[i], [e, ey] = ps[i + 1], drop = r() < .12 ? 3.5 : 0; for (const q of [2.5, 6]) { if (q === 6 && r() < .08) continue; const p = [[a - .5, ay + q], [(a + e) / 2, (ay + ey) / 2 + q + .6 + r() * .5], [e + .5, ey + q + (q === 2.5 ? drop : 0)]]; g.curve(p, b.d, null, 1.5); g.curve(p, b.m, null, 1); g.curve(p.map(([u, v]) => [u, v - .25]), b.l, null, .5); } }
    for (const [a, ay, l] of ps) { g.poly([[a - 1 + l, ay], [a + .2 + l, ay - .8], [a + 1 + l, ay], [a + 1, 11], [a - 1, 11]], b.m); g.line([[a - 1 + l, ay], [a - 1, 10.5]], b.l, b); g.line([[a + .5 + l, ay], [a + .5, 10.5]], b.d, b); } }); fenceTo && fenceTo(c, x0 - 1, y - 10); };
let fenceTo = null; const fenceOn = blit => { fenceTo = blit; }; /* the scene being painted takes the fence as one picture */

/* ---------------- townsfolk: about 12 px tall, told apart by how they stand and what they have with them ---------------- */
const CLOTH = ['#4c6f96', '#a04a3e', '#6d8447', '#b58a42', '#6e5078', '#6a625e', '#b06a6c', '#44786f', '#8a5f3c', '#c9b48a'], HAIRS = ['#3a2620', '#6a4630', '#c39a56', '#26222a', '#a09a94', '#8f4530', '#8a6a44'];
const folkLook = r => ({ skin: pick(Object.values(SKIN).slice(0, 5), r), hair: pick(HAIRS, r), hs: pick(['short', 'short', 'long', 'bun', 'bald'], r), cloth: pick(CLOTH, r), basket: r() < .2 });
/* what a look doesn't say (js/folk.js names hats and beards, not shapes) comes from the look itself, so the same person is
   the same shape in every frame: how they are built, a second colour, a skirt or breeches, something in the hand */
const DYE = new Map(), dyed = c => { let p = DYE.get(c); if (!p) DYE.set(c, p = pal(mix(c, '#fff0cc', .42), mix(c, '#ffe8c0', .2), c, mix(c, '#1c1230', .3), mix(c, '#120a1c', .66))); return p; };
const BUILDS = ['plain', 'wide', 'old', 'tall', 'child', 'plain', 'wide', 'plain'], CARRY = ['', 'sack', 'pail', '', 'bundle', 'stick', '', 'crate'], HATS = ['', '', 'kerchief', '', 'straw', 'cap', '', 'flat'];
const shapeOf = lk => { const k = JSON.stringify([lk.skin, lk.hair, lk.hs, lk.cloth, lk.apron || '', lk.hat || '']); let n = 7; for (let i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) >>> 0; const own = !!(lk.hat || lk.beard || lk.apron || lk.shawl); const grey = /^#(a09a94|9a9a9|b4b4|c8c4bc|e8e8f0|9a9a94)/.test(lk.hair || ''), b = lk.build || (grey ? 'old' : own ? ['plain', 'wide', 'tall'][n % 3] : BUILDS[n % 8]);
  return { b, two: CLOTH[(n >>> 4) % CLOTH.length], skirt: lk.hs === 'bun' || lk.hs === 'long' || !!lk.shawl || (lk.apron && n % 2), carry: lk.basket ? 'basket' : own ? (b === 'old' ? 'stick' : '') : b === 'old' ? 'stick' : b === 'child' ? '' : CARRY[(n >>> 8) % 8], hat: own || b === 'child' ? '' : HATS[(n >>> 12) % 8], vest: (n >>> 16) % 3 === 0 }; };
/* dir: 1 right, -1 left, 0 facing you; frame: 0 or 1 (a stride), 'cheer' both arms up, 'wave' and 'wave2' one hand
   (js/pokes.js). An 11 x 15 box with the feet on its fifteenth row, whoever it is */
const folkSpr = (lk, frame, dir) => memo('f:' + JSON.stringify(lk) + frame + dir, () => { const g = new Ink(11, 15), S = shapeOf(lk), side = dir !== 0, F = frame === 1, up = frame === 'cheer', wav = frame === 'wave' || frame === 'wave2', C = dyed(lk.cloth || '#6a625e'), K2 = dyed(lk.skin || SKIN.light), H = dyed(lk.hair || '#3a2620'), T = dyed(S.two), boot = P.dark, [hk, hc] = lk.hat || (S.hat ? [S.hat, S.two] : []);
  const kid = S.b === 'child', old = S.b === 'old', fat = S.b === 'wide', long = S.b === 'tall', B0 = 14.4, legs = kid ? 2 : long ? 3.6 : fat ? 2.4 : 3, hip = B0 - legs, torso = kid ? 3 : long ? 5 : 4.4, sh = hip - torso + (old ? .6 : 0), cx = 5.5, hw = kid ? 1.5 : fat ? 2.6 : old ? 2 : long ? 1.8 : 2, hx = cx + (side ? (old ? 1.3 : .35) : old ? .3 : 0), R = kid ? 2.15 : 2.35, hy = sh - R * .72 + (old ? .4 : 0);
  /* what is on the back goes on first */
  if (S.carry === 'sack' && !up) { g.soft(side ? [[cx - 4.4, sh + 3], [cx - 4, sh], [cx - 2, sh - 1.2], [cx - .6, sh + .6], [cx - 1, sh + 3.6], [cx - 3, sh + 4]] : [[cx - 3.6, sh + 1], [cx - 2.6, sh - 1.8], [cx, sh - 2.2], [cx + 3, sh - 1.6], [cx + 3.4, sh + 1]], P.linen.d); g.soft(side ? [[cx - 4, sh + 2], [cx - 3.6, sh + .2], [cx - 2, sh - .8], [cx - 2.4, sh + 1.6]] : [[cx - 3, sh], [cx - 2, sh - 1.4], [cx, sh - 1.8], [cx - .6, sh]], P.linen.m); }
  /* legs, or the hem of a skirt with shoes under it */
  const st = F ? 1.2 : .1; if (S.skirt) { g.box(cx - (side ? 1.2 + st * .5 : 1.4), B0 - 1, 1.4, 1, boot.m); g.box(cx + (side ? .1 + st * .6 : .3), B0 - (F && !side ? 1.4 : 1), 1.4, 1, boot.d); g.poly([[cx - hw * .8, hip - 1.6], [cx + hw * .8, hip - 1.6], [cx + hw + .5 + (F && side ? .4 : 0), B0 - .9], [cx - hw - .5, B0 - .9]], C.m); g.poly([[cx - hw * .8, hip - 1.6], [cx - hw * .2, hip - 1.6], [cx - hw * .3, B0 - .9], [cx - hw - .5, B0 - .9]], C.l); g.poly([[cx + hw * .4, hip - 1.4], [cx + hw * .8, hip - 1.6], [cx + hw + .5, B0 - .9], [cx + hw * .55, B0 - .9]], C.d); }
  else { const L1 = T.d === C.d ? P.dark : T; if (side) { g.line([[cx + .2, hip], [cx - .3 - st, B0 - 1.2]], L1.d, null, 1.4); g.box(cx - 1 - st, B0 - .9, 1.9, .9, boot.d); g.line([[cx + .2, hip], [cx + .4 + st, B0 - 1.2]], L1.m, null, 1.5); g.box(cx - .3 + st, B0 - .9, 2.1, .9, boot.m); } else { g.box(cx - hw * .85, hip - .3, hw * .75, legs - .6, L1.m); g.box(cx + hw * .1, hip - .3, hw * .75, legs - (F ? 1.2 : .6), L1.d); g.box(cx - hw * .95, B0 - .9, hw * .85, .9, boot.m); g.box(cx + hw * .1, B0 - (F ? 1.5 : .9), hw * .85, .9, boot.d); } }
  /* the trunk: wide ones carry it in front, old ones lean over it */
  const ln = side ? (old ? 1.1 : 0) : 0, bl = fat && side ? .9 : fat ? .3 : 0, w2 = side ? hw * .82 : hw; g.poly([[cx - w2 + ln, sh + .7], [cx - w2 * .55 + ln, sh], [cx + w2 * .55 + ln, sh], [cx + w2 + ln, sh + .7], [cx + w2 + bl, hip - 1.2], [cx + w2 * .9 + bl * .5, hip + .4], [cx - w2 * .95, hip + .4], [cx - w2 - bl * .4, hip - 1.2]], C.m); g.poly([[cx - w2 + ln, sh + .7], [cx - w2 * .55 + ln, sh], [cx - w2 * .1 + ln, sh], [cx - w2 * .35, hip + .4], [cx - w2 * .95, hip + .4], [cx - w2 - bl * .4, hip - 1.2]], C.l); g.poly([[cx + w2 * .5 + ln, sh + .4], [cx + w2 + ln, sh + .7], [cx + w2 + bl, hip - 1.2], [cx + w2 * .9, hip + .4], [cx + w2 * .5, hip + .4]], C.d);
  if (lk.apron) { const a = dyed(lk.apron); g.poly([[cx - (side ? -.1 : hw * .55), sh + 1.4], [cx + hw * (side ? .85 : .55), sh + 1.4], [cx + hw * (side ? .95 : .8) + bl, B0 - 1.6], [cx - (side ? 0 : hw * .75), B0 - 1.6]], a.m); g.line([[cx - (side ? -.1 : hw * .55), sh + 1.4], [cx - (side ? 0 : hw * .75), B0 - 1.8]], a.l); } else if (S.vest && !S.skirt && !side) g.poly([[cx - .6, sh], [cx + .6, sh], [cx + .8, hip + .4], [cx - .8, hip + .4]], P.linen.l); else if (!S.skirt) g.line([[cx - w2, hip - .4], [cx + w2 + bl, hip - .4]], boot.m);
  if (lk.shawl) { const a = dyed(lk.shawl); g.poly([[cx - w2 - .3 + ln, sh + 1.6], [cx - w2 * .5 + ln, sh - .2], [cx + w2 * .5 + ln, sh - .2], [cx + w2 + .3 + ln, sh + 1.6], [cx + .2, sh + 2.8]], a.m); g.line([[cx - w2 - .2 + ln, sh + 1.4], [cx - w2 * .4 + ln, sh]], a.l, a); }
  /* arms */
  const arm = (x0, y0, x1, y1, hand0 = 1, c = C.d) => { g.line([[x0, y0], [x1, y1]], c, null, 1.25); if (hand0) g.box(x1 - .4, y1 - .1, 1.1, 1, K2.m); }; if (up) { arm(cx - w2 - .2, sh + 1, cx - w2 - 1.2, sh - 3.4, 1, C.l); arm(cx + w2 - .2, sh + 1, cx + w2 + .8, sh - 3); }
  else if (wav) { arm(cx - w2 - .3, sh + 1, cx - w2 - .5, hip - .6, 1, C.l); if (frame === 'wave') arm(cx + w2 - .3, sh + 1, cx + w2 + .7, sh - 3.2); else arm(cx + w2 - .3, sh + 1, cx + w2 + 1.8, sh - 1.8); }
  else if (side) { const sw = F ? 1.1 : 0; if (S.carry === 'basket' || S.carry === 'crate' || S.carry === 'bundle') arm(cx + ln * .6, sh + 1.2, cx + 1.8 + ln, hip - 1.2, 1, C.l); else if (S.carry === 'stick') arm(cx + ln, sh + 1.2, cx + 2.6 + ln, hip - 1, 1, C.l); else arm(cx - .2 + ln * .6, sh + 1.2, cx - .4 - sw, hip - .4, 1, C.l); }
  else { arm(cx - w2 - .5, sh + 1.1, cx - w2 - .6, hip - .5, 1, C.l); arm(cx + w2 - .4, sh + 1.1, cx + w2 - .2, hip - (F ? 1 : .5)); }
  /* the head: a shade tall, hair cut as they like it, a nose when it is turned */
  const face = c => g.soft([[hx - R, hy], [hx - R * .82, hy - R * .8], [hx, hy - R], [hx + R * .82, hy - R * .8], [hx + R, hy], [hx + R * .62, hy + R * .85], [hx - R * .62, hy + R * .85]], c), dn = side ? 1 : 0; face(K2.m); g.soft([[hx - R * .95, hy + .2], [hx - R * .7, hy - R * .7], [hx, hy - R * .9], [hx - R * .1, hy + R * .3], [hx - R * .5, hy + R * .7]], K2.l, K2); if (side) g.box(hx + R - .4, hy + .1, .9, .8, K2.m);
  if (lk.hs !== 'bald' || old) { const top = lk.hs === 'bald' ? .2 : 1; if (top === 1) g.soft(side ? [[hx - R - .3, hy + .8], [hx - R - .1, hy - R * .7], [hx - R * .2, hy - R - .5], [hx + R * .9, hy - R * .75], [hx + R * .85, hy - R * .25], [hx + .1, hy - R * .3], [hx - R * .3, hy + .7]] : [[hx - R - .3, hy + .4], [hx - R * .9, hy - R * .8], [hx, hy - R - .5], [hx + R * .9, hy - R * .8], [hx + R + .3, hy + .4], [hx + R * .6, hy - R * .3], [hx - R * .1, hy - R * .45], [hx - R * .7, hy - R * .15]], H.m); else g.box(hx - R - .2, hy - .4, side ? 1.6 : .9, 1.5, H.m), side || g.box(hx + R - .7, hy - .4, .9, 1.5, H.d); if (top === 1) g.soft([[hx - R * .8, hy - R * .7], [hx - R * .1, hy - R - .2], [hx + R * .4, hy - R * .8], [hx - R * .3, hy - R * .55]], H.l, H);
    if (lk.hs === 'long' || lk.hs === 'braids') { if (side) g.soft([[hx - R - .3, hy - .5], [hx - R * .2, hy - .3], [hx - R * .4, hy + 2.6], [hx - R - .4, hy + 3]], H.d); else { g.box(hx - R - .4, hy - .3, 1.1, 3, H.m); g.box(hx + R - .7, hy - .3, 1.1, 3, H.d); } } if (lk.hs === 'bun') { g.ell(side ? hx - R - .3 : hx + .6, hy - R - (side ? -.7 : .4), 1.2, 1.1, H.m); } }
  if (lk.beard) { const b = dyed(lk.beard); g.soft(side ? [[hx - .1, hy + .5], [hx + R * .95, hy + .7], [hx + R * .8, hy + R + .7], [hx + R * .3, hy + R + 1], [hx - .1, hy + R * .7]] : [[hx - R * .8, hy + .5], [hx + R * .8, hy + .5], [hx + R * .6, hy + R + .5], [hx, hy + R + 1.4], [hx - R * .6, hy + R + .5]], b.m); g.line([[hx - (side ? -.4 : R * .5), hy + .9], [hx - (side ? -.5 : .3), hy + R + .4]], b.l, b); }
  /* hats: a giver's own (js/folk.js), or whatever the rest had on the peg */
  if (hk) { const h = dyed(hc || '#6a5444'), brim = (w, y, c = h.d) => g.poly([[hx - w, y], [hx - w * .7, y - .5], [hx + w * .7, y - .5], [hx + w, y], [hx + w * .7, y + .5], [hx - w * .7, y + .5]], c), ty = hy - R * .45, crown = (a, z) => { g.soft([[hx - a, ty], [hx - a * .9, ty - z * .8], [hx - .2, ty - z], [hx + a * .9, ty - z * .75], [hx + a, ty]], h.m); g.soft([[hx - a * .85, ty - .3], [hx - a * .75, ty - z * .7], [hx - .2, ty - z * .85], [hx - .3, ty - .4]], h.l, h); };
    if (hk === 'chef') { g.soft([[hx - 1.8, ty - .4], [hx - 2.3, ty - 2], [hx - 1, ty - 3], [hx + .4, ty - 2.7], [hx + 1.9, ty - 2.8], [hx + 2.1, ty - 1.5], [hx + 1.7, ty - .4]], P.white.l); g.box(hx - 1.8, ty - .8, 3.6, .9, P.white.m); }
    else if (hk === 'hood' || hk === 'cowl') { g.soft([[hx - R - .7, hy + R * .9], [hx - R - .5, hy - R * .6], [hx - .4, hy - R - 1.2], [hx + R * .9, hy - R * .8], [hx + R + (side ? .1 : .6), hy + (side ? -.5 : R * .9)], [hx + (side ? .2 : R * .55), hy - R * .35], [hx - (side ? .5 : R * .55), hy - R * .35], [hx - (side ? .4 : R * .75), hy + R * .9]], h.m); g.soft([[hx - R - .4, hy + R * .5], [hx - R * .9, hy - R * .7], [hx - .4, hy - R - .8], [hx - R * .5, hy - R * .3]], h.l, h); }
    else if (hk === 'helmet' || hk === 'horned' || hk === 'plume') { crown(R + .3, 2.3); g.box(hx - R - .2, ty - .3, R * 2 + .4, .8, h.d); if (hk === 'horned') { g.curve([[hx - R, ty - .8], [hx - R - 1.3, ty - 1.2], [hx - R - 1.4, ty - 2.6]], P.linen.l, null, .9, .5); if (!side) g.curve([[hx + R - .2, ty - .8], [hx + R + 1.1, ty - 1.2], [hx + R + 1.2, ty - 2.6]], P.linen.m, null, .9, .5); else g.curve([[hx + .4, ty - 1.2], [hx + 1.4, ty - 2], [hx + 1.2, ty - 3]], P.linen.m, null, .9, .5); } if (hk === 'plume') g.curve([[hx + .6, ty - 1.9], [hx - .2, ty - 3.2], [hx - 1.8, ty - 2.8]], P.red.m, null, 1.1, .5); }
    else if (hk === 'minecap') { crown(R + .2, 1.9); brim(R + .5, ty); g.box(hx + (side ? R - .8 : -.5), ty - 1.4, 1.1, 1, P.fire.h); }
    else if (hk === 'tricorn') { crown(R * .8, 1.7); g.poly([[hx - R - 1.3, ty - .9], [hx - R * .4, ty + .2], [hx + R + 1.3, ty - 1], [hx + R * .8, ty + .6], [hx - R * .8, ty + .6]], h.d); }
    else if (hk === 'brim' || hk === 'straw') { const q = hk === 'straw' ? P.straw : h; g.poly([[hx - R * .7, ty], [hx - R * .55, ty - 1.9], [hx + R * .5, ty - 2.1], [hx + R * .7, ty]], q.m); g.line([[hx - R * .5, ty - .3], [hx - R * .4, ty - 1.6]], q.l, q); brim(R + 1.4, ty + .2, q.d); g.line([[hx - R - 1, ty], [hx + .5, ty - .3]], q.l, q); }
    else if (hk === 'circlet') { g.box(hx - R, ty - .2, R * 2, .75, h.m); g.box(hx - .4, ty - .7, .9, .9, h.h); }
    else if (hk === 'kerchief') { g.soft([[hx - R - .3, hy + .3], [hx - R * .9, hy - R * .7], [hx, hy - R - .5], [hx + R * .9, hy - R * .7], [hx + R * (side ? .6 : 1.1), hy + (side ? -.6 : .3)], [hx + R * .4, hy - R * .3], [hx - R * .4, hy - R * .3]], h.m); g.line([[hx - R * .8, hy - R * .5], [hx - .3, hy - R - .1]], h.l, h, .75); if (side) g.poly([[hx - R, hy], [hx - R - 1.2, hy + 1.2], [hx - R + .4, hy + 1]], h.d); }
    else { crown(R + .1, hk === 'flat' ? 1.2 : 1.7); if (hk === 'cap' || hk === 'flat') side ? g.box(hx + R * .4, ty - .3, 2, .7, h.d) : g.box(hx - R * .7, ty - .1, R * 1.4, .6, h.d); } }
  /* what they have with them, in front */
  if (!up && !wav) { const x = side ? cx + 1.7 + ln : cx + w2 + .3; if (S.carry === 'basket') { g.poly([[x - 1.3, hip - 1.4], [x + 2, hip - 1.4], [x + 1.6, hip + .8], [x - .9, hip + .8]], P.wood.m); g.line([[x - 1.3, hip - 1.4], [x + 2, hip - 1.4]], P.wood.l); g.box(x - .6, hip - 2.1, 1, .9, P.red.m); g.box(x + .5, hip - 2, 1, .8, P.green.m); } else if (S.carry === 'pail') { const y = B0 - 3; g.line([[x - .6, y - 1.2], [x + 1.2, y - 1.2]], P.iron.d); g.poly([[x - 1, y - .3], [x + 1.6, y - .3], [x + 1.2, y + 1.9], [x - .6, y + 1.9]], P.iron.m); g.line([[x - .8, y], [x - .5, y + 1.6]], P.iron.l); } else if (S.carry === 'stick') { const q = side ? cx + 3.3 + ln : cx - w2 - 1; g.line([[q, B0 - .3], [q - .2, sh + 1.6]], P.wood.d, null, .75); g.line([[q - .8, sh + 1.6], [q, sh + 1.4]], P.wood.d); } else if (S.carry === 'bundle') { g.line([[x - 1.8, hip - 1.4], [x + 2.4, hip - 2.2]], P.wood.m, null, 1); g.line([[x - 1.8, hip - .5], [x + 2.2, hip - 1.2]], P.wood.d, null, 1); g.line([[x - 1.6, hip - 1.9], [x + 2, hip - 2.7]], P.wood.l); } else if (S.carry === 'crate') { g.box(x - 1.2, hip - 2.8, 3.2, 2.6, P.wood.m); g.box(x - 1.2, hip - 2.8, 3.2, .6, P.wood.l); g.line([[x - 1.2, hip - 1.3], [x + 1.8, hip - 1.3]], P.wood.d); } }
  g.rim(); /* eyes last, so they stay eyes */ const e = lk.glow || '#1a1218', ey = hy + .1; if (side) g.box(hx + R * .42, ey, .5, .9, e); else { g.box(hx - R * .5, ey, .5, .9, e); g.box(hx + R * .35, ey, .5, .9, e); if (!lk.beard) g.box(hx - .3, ey + 1.5, .8, .4, K2.d, K2); }
  if (dir < 0) { for (let y = 0; y < g.h; y++) g.d.subarray(y * g.w, (y + 1) * g.w).reverse(); } return g.canvas(); });
/* draw a figure with its feet on row Y, centred on X + 2.5 (the walkers' own coordinates) */
/* the figure is drawn at the detail of the canvas it lands on: a layer scaled k times (the town and its walkers at the
   fine detail) gets a chibi drawn at k times, so its eyes and outline are the town's fine pixels */
const drawFolk = (ctx, X, Y, lk, frame = 0, dir = 0) => { const was = TK, k = ctx.getTransform ? Math.round(ctx.getTransform().a) || 1 : 1; TK = A.fineK ? A.fineK(k) : 1;
  try { const f = folkSpr(lk, frame, dir); ctx.drawImage(f, Math.round(X) - 3, Math.round(Y) - 14, LW(f), LH(f)); } finally { TK = was; } };
A.townFolk = drawFolk; A.townFolkLook = folkLook; A.TOWN_SKIN = SKIN;

/* ---------------- boats moored at Saltmere, seen from above at a slant, sized by tier ---------------- */
const boatArt = (tier, col) => { const w = [0, 22, 34, 42, 52, 62][tier] + 4, mh = [0, 0, 22, 28, 34, 40][tier], h = mh + 12 + Math.ceil(tier / 2) + Math.floor(tier / 2); return ink(`boat:${tier}:${col}`, w, h, g => { const H = pal(mix(col, '#fff0d0', .5), mix(col, '#ffe8c0', .24), col, mix(col, '#181428', .32), mix(col, '#100c1c', .64)), F = P.oak, D = P.dark, S = P.linen, R = P.red, b = h - 3, d = [0, 6, 7.5, 7.5, 9, 11][tier];
  /* the hull, bow to the right: near side, the far gunwale behind it, a lit top strake, planks that follow the sheer. st how high the stern stands, bw the bow */
  const st = [0, .5, 3, 1, 6, 9][tier], bw = [0, 2, 3, 3.5, 3, 3.5][tier], sheer = k => b - d - (k < .5 ? st * (1 - k * 2) ** 2.4 : bw * (k * 2 - 1) ** 2), X = k => 1.5 + (w - 3) * k, side = (u, off = 0) => { const p = []; for (let i = 0; i <= 12; i++) { const k = i / 12, y0 = sheer(k), in0 = 1 - u * .16; p.push([X(.5 + (k - .5) * in0) + off, y0 + (b - y0) * u]); } return p; };
  g.poly(side(0).map(([x, y]) => [x * .97 + w * .015, y - 1.75]).concat(side(0).reverse()), D.d); g.line(side(0).map(([x, y]) => [x * .97 + w * .015, y - 1.75]), F.d, null, .75);
  const furniture = [() => {}, () => { /* a rowing boat: two thwarts, the oars laid in her, a bailer and a heap of net */ g.box(w * .3, b - d - .75, 2, 1.5, F.l); g.box(w * .58, b - d - .75, 2, 1.5, F.l); g.line([[w * .16, b - d - 1.5], [w * .86, b - d - 2.6]], F.h, null, .75); g.ell(w * .44, b - d - .5, 2, 1.5, P.copper.d); g.line([[w * .36, b - d - 1], [w * .48, b - d - .6]], P.copper.l); },
    () => {}, () => {}, () => {}, () => {}][tier]; furniture();
  /* masts and canvas, each rig its own */
  const mast = (x, y0, y1, t = 1.25) => { g.line([[x, y1], [x, y0]], D.m, null, t); g.line([[x - .5, y1], [x - .5, y0]], F.d); }, sail = (p, c = S, seams = []) => { g.soft(p, c.m); const [q0, q1, q2, q3] = p; if (q3) g.poly([q0, [(q0[0] * 2 + q1[0]) / 3, (q0[1] * 2 + q1[1]) / 3], [(q3[0] * 2 + q2[0]) / 3, (q3[1] * 2 + q2[1]) / 3], q3], c.l, c.m); for (const l of seams) g.line(l, c.d, c.m); }, flag = (x, y, c = R) => { g.poly([[x + .5, y], [x + 5, y + .6], [x + 4, y + 1.4], [x + 5.4, y + 2.6], [x + .5, y + 2.4]], c.m); g.line([[x + .5, y], [x + 4.4, y + .5]], c.l); };
  const sq = (x, y, hw, hh, c = S, belly = 1.2) => { g.line([[x - hw - 1, y - .4], [x + hw + 1, y - .4]], F.d, null, 1); g.soft([[x - hw, y], [x, y + .4], [x + hw, y], [x + hw + belly, y + hh * .55], [x + hw + .4, y + hh], [x, y + hh - 1.2], [x - hw + .4, y + hh], [x - hw + belly, y + hh * .5]], c.m); g.soft([[x - hw + .3, y + .3], [x - hw * .2, y + .6], [x - hw * .1, y + hh * .5], [x - hw * .3, y + hh - 1.6], [x - hw + .8, y + hh - .6], [x - hw + belly + .2, y + hh * .5]], c.l, c.m); g.line([[x + hw * .45, y + 1], [x + hw * .55 + belly * .6, y + hh * .55], [x + hw * .45, y + hh - 1.4]], c.d, c.m); };
  if (tier === 2) { const x = w * .46; mast(x, 2, b - d); g.line([[x, 2.6], [w - 3, b - d - bw]], P.rope.d); g.line([[x, 2.6], [3, b - d - st]], P.rope.d); sq(x, 5, 9, 14, S, 1.4); g.poly([[x - 8, 9.4], [x + 10, 9.4], [x + 10.4, 13], [x - 7.6, 13]], R.m, [S.m, S.l, S.d]); g.poly([[x - 8, 9.4], [x - 1.6, 9.4], [x - 1.4, 13], [x - 7.6, 13]], R.l, R.m); g.box(x + 3.6, 14.6, 3, 2.75, P.wood.l, [S.m, S.d]); g.line([[x + 3.6, 14.6], [x + 6.2, 14.6]], P.wood.d, null, .5); flag(x, .6, P.yellow); g.box(2, b - d - st - 2.5, 7, 2.5, F.m); g.line([[2, b - d - st - 2.5], [8.6, b - d - st - 2.5]], F.h); g.line([[4.4, b - d - st - 2], [4.4, b - d - st]], F.d); g.line([[6.8, b - d - st - 2], [6.8, b - d - st]], F.d); }
  if (tier === 3) { const x = w * .52; mast(x, 1.5, b - d); g.line([[x, 3], [w - 1, b - d - bw - .4]], P.rope.d); g.line([[w * .9, b - d - bw + 1], [w - .5, b - d - bw - 2]], F.m, null, .75); g.poly([[x - 1, 7], [x - 13, 3.4], [x - 16.4, b - d - 4.6], [x - 1, b - d - 3]], C3.m); g.poly([[x - 1, 7], [x - 8, 4.9], [x - 12.4, b - d - 4.2], [x - 1, b - d - 3]], C3.l, C3.m); g.line([[x - 5.4, 5.6], [x - 8.4, b - d - 3.8]], C3.d, C3); g.line([[x - 1, 13], [x - 14.4, 12]], C3.d, C3); g.line([[x, 6.6], [x - 13.6, 2.6]], F.m, null, .75); g.line([[x, b - d - 2.6], [x - 17.4, b - d - 4]], F.m, null, .75); g.soft([[x + 2, 6], [w - 3.6, b - d - bw - 1.6], [x + 2.4, b - d - 3.4], [x + 4, 14]], C3.l); g.line([[x + 4, 12], [x + 11, b - d - 5]], C3.d, C3.l); flag(x, 0, P.blue); }
  if (tier === 4) { const lat = (x, y0, len, drop, c) => { g.poly([[x - len * .5, y0 + drop], [x + len * .46, y0], [x + len * .34, y0 + drop * .9 + 3], [x - len * .1, y0 + drop + 4.4]], c.m); g.poly([[x - len * .5, y0 + drop], [x + len * .2, y0 + drop * .28], [x - len * .02, y0 + drop + 3.6], [x - len * .1, y0 + drop + 4.4]], c.l, c.m); g.line([[x + len * .1, y0 + drop * .45], [x + len * .04, y0 + drop + 3]], c.d, c); g.line([[x - len * .52, y0 + drop + .4], [x + len * .5, y0 - .8]], F.m, null, 1); }; mast(w * .66, 3, b - d); mast(w * .32, 9, b - d - 2); lat(w * .64, 5, 26, 17, S); lat(w * .3, 11.6, 17, 11, S); g.line([[w * .66, 3.4], [w - 2, b - d - bw]], P.rope.d); g.ell(w * .66 - 3.4, 18, 2.2, 2.2, R.m, [S.l, S.m]); g.ell(w * .66 - 3.4, 18, .9, .9, S.l, R.m); flag(w * .66, 1.4, R); flag(w * .32, 7.4, P.yellow); g.box(1.8, b - d - st - 3, 11, 3.5, F.m); g.line([[1.8, b - d - st - 3], [12.4, b - d - st - 3]], F.h); for (const x of [4.4, 7.4, 10.4]) g.line([[x, b - d - st - 2.5], [x, b - d - st]], F.d); }
  if (tier === 5) { for (const [x, y0, a, y1, hw, hh, y2, hw2, hh2] of [[w * .28, 9, 0, 11, 5, 6.4, 19.4, 6.4, 9], [w * .55, 2, 0, 4.6, 6.4, 8, 14.6, 8.6, 13], [w * .82, 8, 0, 10, 5, 6.6, 18.6, 6, 9.4]]) { mast(x, y0, b - d, 1.5); sq(x, y2, hw2, hh2, S, 1.4); sq(x, y1, hw, hh, S, 1.1); } g.poly([[w * .55 - 3, 18], [w * .55 + 3.4, 18], [w * .55 + 2.4, 23], [w * .55 + .2, 25], [w * .55 - 2, 23]], R.m, [S.l, S.m, S.d]); g.line([[w * .55 - 2.4, 18.6], [w * .55 + 2.6, 18.6]], R.l, R.m); g.box(w * .55 - .5, 19.6, 1.5, 3, P.gold.l, R); flag(w * .28, 6.8, P.blue); flag(w * .55, 0, R); flag(w * .82, 5.8, P.blue); g.line([[w * .9, b - d - 1], [w - .5, b - d - bw - 5]], F.m, null, 1); g.box(1.6, b - d - st - 3.4, 13, 4.4, F.m); g.line([[1.6, b - d - st - 3.4], [14, b - d - st - 3.4]], P.gold.l, null, .75); g.box(.8, b - d - st - 7, 2.5, 3, P.fire.l); g.box(.6, b - d - st - 7.4, 3, .75, P.iron.d); }
  const body = side(0).concat(side(1).reverse()); g.poly(body, H.m); const keep = [H.m]; g.poly(side(0).concat(side(.3).reverse()), H.l, keep); g.poly(side(.72).concat(side(1).reverse()), H.d); g.poly(side(0).slice(9).concat(side(1).slice(9).reverse()), H.d, H); g.line(side(0), H.h, null, .75); for (const u of tier > 3 ? [.3, .52, .74] : [.36, .68]) { const p = side(u); g.line(p.slice(1, 5), H.x, H); g.line(p.slice(6, 11), H.x, H); }
  if (tier === 1) { g.box(X(.12), sheer(.12) + 2, 3, 1.25, H.h); g.line([[X(1), sheer(1) + .5], [X(1) + .8, sheer(1) + 2.6], [X(1) - .6, sheer(1) + 4]], P.rope.l); }
  if (tier === 2) for (const k of [.3, .44, .58, .72]) { g.ell(X(k), sheer(k) + 1.6, 1.4, 1.4, k === .44 ? P.yellow.m : k === .72 ? P.teal.m : R.m); g.dots([[X(k) - .5, sheer(k) + 1]], P.linen.l); }
  if (tier === 3) g.line(side(.18).slice(1, 12), P.linen.l, null, .75); if (tier >= 4) { for (const k of tier > 4 ? [.36, .47, .58, .69, .8] : [.42, .56, .7]) { const p = side(.42), x = X(k), y = sheer(k) + (b - sheer(k)) * .42; g.box(x, y, 2, 1.75, P.hole.d); g.line([[x, y - .5], [x + 1.5, y - .5]], F.l); } const y = b - d - st + 2.6; for (const x of tier > 4 ? [3.4, 6.6, 9.8] : [3.6, 6.8]) { g.box(x, y, 2, 2.5, '#f2b650'); g.box(x, y, 1, 1, '#fff2c0'); } if (tier > 4) { g.line(side(.2).slice(3, 12), P.gold.m, null, .75); g.ell(w - 3, sheer(1) + 2.4, 1.6, 1.8, P.gold.l); } } }); };
const C3 = pal('#e9c49a', '#cf9464', '#a96a48', '#7d4838', '#43242a'); /* a working boat's tan sails */

/* ---------------- the restoration sites (32 x 32), ruined, building up, restored: each one drawn in its own town's file
   (A.TOWN_ART.site[kind] = (g, done, t) => ...), in that town's materials, with these few tools ---------------- */
const block = (g, x, y, w, h, c, t = 0) => { g.box(x, y, w, h, t > 0 ? c.l : t < 0 ? c.d : c.m); g.line([[x, y + h - .5], [x + w - .5, y + h - .5]], c.d); g.line([[x + w - .5, y], [x + w - .5, y + h - .5]], c.d); if (t > 0) g.line([[x, y], [x + w * .6, y]], c.h); };
const siteTools = (g, seed) => { const h = hand(g, seed, P.green), t = { g, h, r: h.r,
  post: (x, y0, y1, w = 1.5, c = P.wood) => { g.box(x, y0, w, y1 - y0, c.m); g.line([[x, y0], [x, y1 - .5]], c.l); if (w > 1) g.line([[x + w - .5, y0], [x + w - .5, y1 - .5]], c.d); },
  beam: (p, c = P.wood, w = 1.5) => { g.line(p, c.d, null, w); g.line(p.map(([x, y]) => [x, y - .25]), c.m, null, Math.max(.5, w - .5)); g.line(p.map(([x, y]) => [x, y - (w - .5) / 2]), c.l); },
  /* a wall: lit down its left, in shade at the right and under the eave; st lists the few stones or boards that show */
  wall: (x, y, w, hh, c, st = [], eave = 1) => { g.box(x, y, w, hh, c.m); g.box(x, y, Math.min(2, w * .2), hh, c.l); g.box(x + w - w * .16, y, w * .16, hh, c.d); if (eave) g.box(x, y, w, eave, c.d); for (const [a, b, q, k, v] of st) block(g, x + a, y + b, q, v || 2, c, k); },
  /* a roof slope: corners top left, top right, bottom right, bottom left; mk its few slipped or odd tiles */
  roof: (p, c, mk = [], hi = .3) => { g.poly(p, c.m); const [a, b, e, f] = p, at = (u, k) => [u[0][0] + (u[1][0] - u[0][0]) * k, u[0][1] + (u[1][1] - u[0][1]) * k]; g.poly([a, b, at([b, e], hi), at([a, f], hi)], c.l, c.m); g.line([a, b], c.h); g.line([[f[0], f[1] - .5], [e[0], e[1] - .5]], c.d, null, 1); for (const [x, y, w, k] of mk) { g.line([[x, y], [x + w, y]], k > 0 ? c.h : c.d, c); g.line([[x + w, y - 1.5], [x + w, y]], c.d, c); } },
  door: (x, y, w, hh, c = P.wood, arch) => { g.box(x - .5, y - .5, w + 1, hh + .5, c.x); if (arch) g.ell(x + w / 2, y, w / 2 + .5, arch + .5, c.x); g.box(x, y, w, hh, c.m); if (arch) g.ell(x + w / 2, y, w / 2, arch, c.m); g.line([[x, y], [x, y + hh - .5]], c.l, c); g.line([[x + w / 2, y], [x + w / 2, y + hh - .5]], c.d, c); g.dots([[x + w - 1.5, y + hh * .5]], P.gold.l); },
  /* a window: warm when the place is alive, a dark hole when it isn't */
  win: (x, y, w, hh, done, f = P.dark) => { g.box(x - .5, y - .5, w + 1, hh + 1, f.d); g.box(x, y, w, hh, done ? '#e8a850' : P.hole.d); if (done) { g.box(x, y, w * .5, hh * .5, '#fbe2a0'); g.line([[x + w / 2, y], [x + w / 2, y + hh - .5]], f.d); if (hh > 3) g.line([[x, y + hh / 2], [x + w - .5, y + hh / 2]], f.d); } else g.line([[x, y + hh - .5], [x + w * .6, y]], P.hole.h); g.line([[x - .5, y + hh + .5], [x + w, y + hh + .5]], P.stone.l); },
  flame: (x, y, hh) => { const w = hh * .42; g.soft([[x - w, y], [x - w * 1.05, y - hh * .35], [x - w * .3, y - hh * .6], [x + w * .1, y - hh], [x + w * .5, y - hh * .55], [x + w, y - hh * .35], [x + w * .9, y]], P.fire.m); g.soft([[x - w * .6, y], [x - w * .5, y - hh * .35], [x, y - hh * .62], [x + w * .55, y - hh * .3], [x + w * .5, y]], P.fire.l); g.soft([[x - w * .25, y], [x - w * .2, y - hh * .2], [x + w * .1, y - hh * .32], [x + w * .3, y]], P.fire.h); },
  rubble: (l, s = P.stone) => { for (const [x, y, w] of l) h.stone(x, y, w, s); },
  weeds: (l, c = P.green) => { for (const [x, y, k] of l) h.tuft(x, y, c, k); },
  pad: (p, c, l) => { g.soft(p, c.d); g.soft(p.map(([x, y]) => [x, y - .5]), c.m); if (l) g.soft(l, c.l, c.m); } }; return t; };
const siteInk = (kind, done) => { const g = new Ink(32, 32), t = siteTools(g, 'site' + kind + (done ? 1 : 0)), own = A.TOWN_ART && A.TOWN_ART.site[kind]; if (own) own(g, done, t); else t.rubble([[7, 27, 6], [15, 28, 9], [24, 28, 6], [11, 24, 6], [19, 23, 7]]); /* a town whose own file is missing */ return g; };
const siteArt = (kind, done) => siteInk(kind, done).rim();
/* a site at its construction stage: the finished building rises from its footing inside poles lashed together by hand */
const stagePiece = (kind, stage) => memo(`site:${kind}:${stage}`, () => {
  if (stage >= 4) return siteArt(kind, true); if (stage <= 0) return siteArt(kind, false);
  const F = siteInk(kind, true), g = new Ink(32, 32), K = g.K, r = seeded('scaf' + kind); let x0 = F.w, x1 = -1, y0 = F.h, y1 = -1; for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) if (F.d[y * F.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const top = y1 + 1 - (y1 - y0 + 1) * [0, .28, .55, .82][stage]; for (let x = x0; x <= x1; x++) { const jag = Math.round(hash2(Math.floor(x / (K * 3)), stage) * 2.4 * K); for (let y = Math.max(0, Math.round(top) + jag); y <= y1; y++) g.d[y * F.w + x] = F.d[y * F.w + x]; }
  g.rim(); /* the wall so far keeps its own edge behind the poles */
  const o = new Ink(32, 32), t = siteTools(o, 'sc' + kind), L = Math.max(2, x0 / K), R2 = Math.min(29, x1 / K), B = Math.min(30, y1 / K + .5), T0 = Math.max(1.5, top / K - 5), W1 = P.oak;
  for (const [x, l, y] of [[L, -.6, T0 + r() * 2], [R2, .7, T0 + r() * 3], [(L + R2) / 2 + 2, .3, T0 + 2 + r() * 2]].slice(0, stage > 1 ? 3 : 2)) { o.line([[x, B], [x + l, y]], W1.d, null, 1.25); o.line([[x - .25, B], [x + l - .25, y]], W1.l, null, .5); }
  for (let y = B - 6, i = 0; y > T0 + 1; y -= 7, i++) { const s = r() * 1.6 - .8; o.line([[L - 1.5, y + s], [R2 + 1.5, y - s]], P.wood.d, null, 1.5); o.line([[L - 1.5, y + s - .5], [R2 + 1.5, y - s - .5]], P.wood.l, null, .5); for (const x of [L, R2]) { o.box(x - .5, y - 1, 1.5, 1.5, P.rope.m); } }
  o.line([[L + 1, B - 1], [R2 - 1, Math.max(T0 + 3, B - 12)]], W1.m, null, .75); if (stage >= 2) { const lx = L + 5; for (const d of [0, 2.5]) o.line([[lx + d, B], [lx + d + 2, T0 + 2]], W1.m, null, .5); for (let y = B - 1.5; y > T0 + 3; y -= 2) { const k = (B - y) / (B - T0 - 2) * 2; o.line([[lx + k, y], [lx + 2.5 + k, y]], W1.l); } }
  if (stage === 1) t.rubble([[25, 30, 4], [22, 30.5, 2.6]]); else { o.box(22, 28, 7, 1.5, P.wood.m); o.box(22, 28, 7, .5, P.wood.l); o.box(23, 26.5, 5.5, 1.5, W1.m); o.box(23, 26.5, 5.5, .5, W1.l); } const bx = Math.max(1, L - 1); o.poly([[bx, 28], [bx + 4, 28], [bx + 3.4, 31], [bx + .6, 31]], P.iron.m); o.poly([[bx + .5, 28], [bx + 2, 26.8], [bx + 3.5, 28]], P.stone.l);
  o.rim(); g.lay(o, 0, 0); return g; });

/* the board by a house for sale: a post knocked in a little off true, a pale board with a red corner turned up */
const saleSign = () => ink('sale', 13, 18, g => { const w = P.wood, l = P.linen; g.line([[5.6, 17.6], [5.2, 6]], w.d, null, 1.75); g.line([[5.1, 17.4], [4.8, 6]], w.l); g.poly([[1, 1.6], [11.4, .8], [11.8, 7.4], [1.4, 8.4]], l.m); g.poly([[1, 1.6], [11.4, .8], [11.5, 2], [1.1, 2.9]], l.l); g.poly([[1.1, 3], [11.5, 2.1], [11.6, 4.2], [1.2, 5]], P.red.m); g.line([[1.4, 3.2], [6, 2.8]], P.red.l); g.line([[2.6, 6.4], [7.6, 6]], P.dark.l); g.line([[2.7, 7.4], [5, 7.2]], P.dark.l); g.poly([[10, 7.6], [11.8, 5.8], [11.8, 7.4]], l.d); g.box(5, 1.8, .75, .75, P.iron.d); });
/* your own: a small oak board on two rings, a brass key on it */
const ownSign = () => ink('ownsign', 9, 8, g => { const o = P.oak, k = P.gold; g.line([[.5, .5], [8, .5]], P.iron.d, null, .75); g.line([[2, .8], [2, 2]], P.iron.m); g.line([[6.6, .8], [6.6, 2]], P.iron.m); g.poly([[.8, 2.2], [8, 1.8], [8.2, 6.8], [1, 7.2]], o.d); g.poly([[.8, 2.2], [8, 1.8], [8, 3], [.9, 3.3]], o.l); g.ell(2.7, 4.8, 1.2, 1.2, k.m); g.box(2.5, 4.6, .5, .5, o.d); g.line([[3.8, 4.8], [6.8, 4.6]], k.l, null, .75); g.box(6, 5, .75, 1, k.m); });
/* a wooden trap: slats, a lid propped on a stick and a berry under it */
const trapArt = () => ink('trap', 15, 13, g => { const w = P.wood, d = P.dark; g.poly([[1, 6], [10.6, 5.6], [11, 11.8], [1.4, 12.2]], d.d); for (const x of [1.2, 4, 6.8, 9.4]) { g.box(x, 5.8, 1.5, 6.2, w.m); g.box(x, 5.8, .5, 6.2, w.l); } g.box(1, 5.6, 10, 1, w.l); g.box(1.2, 10.8, 10, 1, w.d); g.poly([[1, 5.4], [11, 1.4], [12.4, 2.2], [2, 6.2]], w.m); g.line([[1, 5.4], [11, 1.5]], w.h); g.line([[11.6, 2.4], [12.2, 12]], d.l, null, .75); g.box(12.6, 11, 1.25, 1.25, P.red.l); });
/* the plot a relic will one day stand on: a bench somebody still uses, and whatever came up. n: which plot */
const relicPlot = (n = 0) => ink('relic' + n, 32, 24, g => { const h = hand(g, 'relic' + n, P.green), w = [P.oak, P.dark, P.wood][n % 3], s = P.stone, fl = [[P.pink, P.yellow], [P.blue, P.linen], [P.red, P.purple]][n % 3]; g.soft([[2, 18], [8, 15.6], [20, 15.2], [29, 17], [30, 20], [22, 22.6], [9, 22.8], [3, 21]], P.soil.d); g.soft([[4, 17.6], [10, 16.2], [21, 16], [27, 17.4], [24, 19.6], [8, 20]], P.soil.m);
  const bx = [7, 4, 10][n % 3]; for (const [x, k] of [[bx + 1, 0], [bx + 14.5, 1]]) { g.box(x, 9, 2, 7.4, k ? w.d : w.m); g.box(x, 4 + k * .4, 1.25, 6, w.d); } g.poly([[bx, 4], [bx + 17, 4.6], [bx + 17, 6.6], [bx, 6.2]], w.m); g.line([[bx, 4], [bx + 17, 4.6]], w.l, null, .75); g.poly([[bx - .6, 8.6], [bx + 17.6, 9], [bx + 18, 11.4], [bx - .6, 11]], w.m); g.line([[bx - .6, 8.7], [bx + 17.6, 9.1]], w.h, null, .75); g.line([[bx, 10], [bx + 17.4, 10.4]], w.d); if (n % 3 === 1) g.poly([[bx + 9, 4], [bx + 12, 4.2], [bx + 11.4, 6.6], [bx + 9.6, 6.5]], 0); if (n % 3 === 0) { g.poly([[bx + 4, 7], [bx + 8, 7.1], [bx + 8.2, 8.7], [bx + 4, 8.6]], P.blue.m); g.line([[bx + 4, 7], [bx + 8, 7.1]], P.blue.l); }
  for (const [x, y] of [[4, 20.4], [9.4, 21.6], [23.6, 20.8], [28, 19], [15, 21.8]].slice(n % 2, 4 + n % 2)) { h.tuft(x, y, P.green, (x | 0) % 5); const c = fl[(x | 0) % 2]; g.box(x - 1, y - 3.4, 1.5, 1.25, c.m); g.box(x + 1, y - 2.4, 1, 1, c.l); } h.stone(26 - n * 5, 22, 3, s); });
/* ---------------- landmarks, two to three homes tall ---------------- */
const landmarkArt = (kind, T) => memo('lm:' + kind, () => {
  if (kind === 'windmill') { const s = new Spr(70, 92), wall = s.mat('#d8cfb8'), roof = s.mat('#8a3a2e'), wood = s.mat('#6a4a2c'), sail = s.mat('#e0d8c0', { cool: '#3a4a7a' }), gl = s.mat(GLASS), dk = s.mat('#2a1e18');
    s.poly([[24, 88], [46, 88], [43, 38], [27, 38]], wall); s.edges(wall); for (let y = 44; y < 88; y += 5) s.line(26 + (88 - y) * .06, y, 44 - (88 - y) * .06, y, wall, 1);
    s.ell(35, 36, 10, 6, roof); s.poly([[25, 36], [35, 18], [45, 36]], roof); s.rect(31, 76, 8, 12, wood); s.rect(32, 56, 5, 6, gl, { flat: 2 });
    for (const [dx, dy] of [[1, -1], [-1, 1], [1, 1], [-1, -1]]) { s.line(35, 34, 35 + dx * 30, 34 + dy * 26, wood, 2); for (let k = 8; k < 30; k += 1) { const px = 35 + dx * k, py = 34 + dy * k * .87; s.dot(px + (dy > 0 ? 2 : -2) * (dx > 0 ? 1 : -1) * 0, py + 2 * Math.sign(dx), sail, k % 4 ? 3 : 1); s.dot(px, py + 3 * Math.sign(dx), sail, 2); } }
    s.ell(35, 34, 3, 3, dk); s.grain(wall, 9, .06).grain(roof, 10); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s), beam: null }; }
  if (kind === 'lighthouse') { const s = new Spr(48, 110), wh = s.mat('#e4e0d8'), rd = s.mat('#b0402e'), rock = s.mat('#4e5260'), g = s.mat(fixed('#ffe08a')), gh = s.mat(fixed('#fff8d8')), iron = s.mat('#3a3e48');
    s.ell(24, 100, 22, 8, rock); s.ell(14, 98, 9, 6, rock); s.ell(34, 101, 10, 6, rock); s.poly([[15, 96], [33, 96], [30, 26], [18, 26]], wh); s.edges(wh);
    for (let y = 34; y < 96; y += 16) for (let j = 0; j < 7; j++) s.line(18 - (y + j - 26) * .043 + 0, y + j, 30 + (y + j - 26) * .043, y + j, rd, j === 0 ? 3 : j === 6 ? 1 : 2);
    s.rect(16, 22, 16, 4, iron); s.rect(18, 12, 12, 10, g, { flat: 2 }); s.dot(20, 14, gh); s.dot(21, 14, gh); for (const x of [18, 23, 29]) s.rect(x, 12, 1, 10, iron, { flat: 1 }); s.poly([[16, 12], [24, 3], [32, 12]], rd); s.rect(21, 84, 6, 12, iron);
    s.grain(rock, 8, .12).courses(wh, 4, 7, 15, 26, 33, 96); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s), beam: [24, 17] }; }
  if (kind === 'citadel') { const s = new Spr(118, 100), m = s.mat('#4e3436'), m2 = s.mat('#3a2628'), roof = s.mat('#2a1e22'), g = s.mat(GLASS), ban = s.mat('#a8302a'), gold = s.mat('#d8a040'), dark = s.mat(fixed('#120a0a'));
    s.rect(10, 40, 98, 56, m); s.edges(m); for (let x = 10; x < 108; x += 8) s.rect(x, 34, 5, 6, m); s.rect(4, 22, 20, 74, m2); s.rect(94, 22, 20, 74, m2); s.edges(m2); for (const x0 of [4, 94]) { for (let x = x0; x < x0 + 20; x += 6) s.rect(x, 16, 4, 6, m2); s.poly([[x0 - 2, 22], [x0 + 10, 4], [x0 + 22, 22]], roof); }
    s.rect(46, 14, 26, 30, m); s.edges(m); s.poly([[42, 16], [59, 0], [76, 16]], roof); s.ell(59, 84, 10, 10, dark); s.rect(49, 84, 20, 12, dark);
    for (const [x, y] of [[20, 56], [36, 56], [80, 56], [96, 56], [12, 40], [100, 40], [56, 24], [62, 24]]) s.rect(x, y, 4, 6, g, { flat: 2 }); for (const x of [30, 86]) { s.rect(x, 62, 6, 16, ban, { flat: 2 }); s.dot(x + 2, 67, gold, 3); }
    for (let y = 44; y < 96; y += 6) for (let x = 12 + (y % 12 ? 0 : 4); x < 106; x += 9) s.set(x, y, m, 1);
    s.courses(m, 3, 6).courses(m2, 3, 5).grain(roof, 3); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s) }; }
  if (kind === 'monastery') { const s = new Spr(120, 100), wall = s.mat('#e2e0d8'), roof = s.mat('#b0402e'), stone = s.mat('#9a9aa4'), g = s.mat(GLASS), wood = s.mat('#6a4a2c'), gold = s.mat('#d8a840');
    s.rect(4, 88, 112, 10, stone); s.edges(stone); s.rect(12, 50, 96, 38, wall); s.edges(wall); for (let y = 30; y < 52; y++) { const k = (y - 30) / 22; for (let x = Math.round(8 - k * 0); x < 112; x++) s.set(x, y, roof, y === 51 ? 0 : (y - 30) % 3 === 0 ? 3 : (y - 30) % 3 === 2 ? 1 : 2); } for (let x = 8; x < 112; x++) s.set(x, 29, roof, 4);
    s.rect(50, 6, 20, 46, wall); s.edges(wall); s.poly([[46, 8], [60, -4], [74, 8]], roof); s.rect(48, 6, 24, 3, roof, { flat: 1 }); s.ell(60, 18, 4, 5, s.mat(fixed('#1a1418'))); s.poly([[57, 16], [63, 16], [64, 23], [56, 23]], gold);
    s.rect(54, 70, 12, 18, wood); s.ell(60, 70, 6, 3, wood); for (const x of [20, 34, 80, 94]) { s.rect(x, 60, 6, 9, g, { flat: 2 }); s.dot(x + 1, 61, g, 4); }
    s.courses(stone, 2, 5).grain(wall, 5, .05).grain(wood, 6); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s) }; }
  if (kind === 'castle') { const s = new Spr(130, 104), m = s.mat('#4a3e5a'), m2 = s.mat('#3a3048'), roof = s.mat('#6a4a9a', { warm: '#e0d0ff' }), g = s.mat(fixed('#c8a8ff')), gh = s.mat(fixed('#f0e8ff')), dark = s.mat(fixed('#0e0a14'));
    s.rect(14, 44, 102, 56, m); s.edges(m); for (let x = 14; x < 116; x += 8) if (hash2(x, 1) > .3) s.rect(x, 38, 5, 6, m); s.rect(4, 24, 22, 76, m2); s.rect(104, 30, 22, 70, m2); s.edges(m2);
    s.poly([[2, 24], [15, 4], [28, 24]], roof); for (let x = 104; x < 126; x += 6) s.rect(x, 24, 4, 6, m2); s.rect(50, 12, 30, 34, m); s.edges(m); s.poly([[46, 14], [65, -2], [84, 14]], roof);
    for (let y = 14; y < 30; y++) for (let x = 104 + (y % 3); x < 126; x += 5) if (hash2(x, y) > .5) s.clear(x, y); /* the broken tower */
    s.ell(65, 86, 12, 12, dark); s.rect(53, 86, 24, 14, dark); for (const [x, y] of [[12, 40], [12, 62], [112, 48], [30, 60], [96, 60], [60, 26], [68, 26]]) { s.rect(x, y, 4, 7, g, { flat: 2 }); s.dot(x + 1, y + 1, gh); }
    for (let i = 0; i < 40; i++) s.set(20 + hash2(i, 2) * 90, 50 + hash2(2, i) * 46, m, 1); s.courses(m, 3, 6).courses(m2, 3, 5).grain(roof, 7); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s) }; }
  return null; });

/* ---------------- each town's layout ---------------- */
/* Every town is laid out from a plan of its own (owner, 13 Dec 2026: "unique layouts, architecture and specialisms";
   js/town_plans.js and js/town_plan_<town>.js, A.TOWN_PLANS): its ground in bands, its walks and stairs, its rows of
   buildings in its own architecture, its trade, its six sites, its house plot, its bell post and the paths its
   townsfolk walk. An id with no plan borrows Withy Green's. */
const planOf = town => (A.TOWN_PLANS && A.TOWN_PLANS[town]) || null;
const planFor = town => planOf(town) || planOf('willowbrook');
/* restoration sites: 32 x 32, where the plan puts them (or its spare spots); the Village page puts a clickable spot over each one */
const siteLayout = town => { const sites = Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === town), P = planFor(town); let k = 0;
  return sites.map((id, i) => { const at = P.sites[id] || P.sites[D.PROJECTS[id].art] || P.spare[k++ % P.spare.length]; return { id, i, X: at[0], Y: at[1] }; }).sort((a, b) => a.Y - b.Y); };
/* the town's walks (polylines of the townsfolk's feet), its bell post and the places nothing may stand on */
const townWalks = town => { const w = planFor(town).walk, E = A.TOWN_EVENT_ART; return E && DQ.townEventShown ? E.walks(town, w, DQ.townEventShown(town)) : w; };
/* where its bell post stands, moved along if an event has filled its place (js/town_event_art_2.js) */
const townBell = town => { const E = A.TOWN_EVENT_ART, ev = E && DQ.townEventShown && DQ.townEventShown(town); return ev && E.moved(town, ev).bell || planFor(town).bell; };
const townClear = town => planFor(town).clear;
/* the house for sale (owner, 13 Dec 2026; js/houses.js): one plot in every town, clear of every restoration slot, in the
   town's own kind of building: boarded up with a sign on a post while it is for sale, lit with your own small sign once
   it is yours. The plot is reserved in both states, so buying it never moves another home. housePlot gives its hotspot
   box in scene pixels. */
const houseAt = town => planFor(town).house;
const houseLook = (town, owned) => Object.assign({ lit: !!owned, board: !owned }, planFor(town).house.look);
const housePlot = town => { const at = houseAt(town), was = TK; TK = 1; let b; try { b = bld(houseLook(town, false)); } finally { TK = was; }
  const Y = at.base - b.base; return { x: at.x - 4, y: Y, w: at.w + 18, h: at.base - Y, base: at.base }; };

/* ---------------- a town painted from its own plan (js/town_plans.js) ---------------- */
/* K is the scene's kit (its fills, blits, shadows, water, the back-to-front queue, the seeded rolls and META). The
   plan's ground goes down first, then everything that stands up joins the queue by its base row: rows of buildings in
   the town's own architecture, its trade, its landmark, lamps, the house plot, the six sites, boats, traps and people. */
function planStage(K, P, extras, drawHouse, drawSites) {
  const ART = A.TOWN_ART, { put, blit, shadow, f, META, T, rnd, lived } = K, EV = A.TOWN_EVENT_ART, ev = EV && extras.event || '', P0 = P; if (ev) P = EV.plan(K.town, P, ev); K.moved = ev ? EV.moved(K.town, ev) : {}; /* a great event moves things about (js/town_event_art.js) */
  for (const b of P.bands) ART.ground[b.k](K, b);
  for (const s of P.stairs || []) ART.ground[s.k](K, s);
  if (P.marks) P.marks(K); /* what this town's ground has on it that no other's has */
  K.x.drawImage(K.land.canvas(), 0, 0, W, H);
  /* the town's improvements, when it has any (js/town_improve.js; painted by js/town_imp_art.js) */
  const IMP = A.TOWN_IMP_ART, imp = (IMP && extras.imp) || []; if (imp.length) IMP.ground(K, P, imp);
  const place = (o, x0, base) => { const b = bld(o), X = x0 - b.wx, Y = base - b.base;
    put(base, () => { if (!b.flat) shadow(x0 + o.w / 2 + 3, base, o.w / 2 + 4, 3); blit(b.c, X, Y); if (imp.length) IMP.place(K, b, X, Y, o, imp); });
    for (const [wx, wy, ww, wh] of b.windows) META.windows.push([X + wx, Y + wy, T.glow, ww, wh]); if (b.chimney) META.chimneys.push([X + b.chimney[0], Y + b.chimney[1]]);
    for (const [lx, ly, col] of b.lamps || []) META.lamps.push([X + lx, Y + ly, col]);
    META.homes.push([x0, base, o.w, base - Y, !!o.lit]); };
  /* the town's ordinary buildings, each drawn for itself (js/town_homes_<town>.js). A home is lit once the town is mended
     enough for somebody to have come back to it (the same homes stay lit as more follow), boarded up until then; one
     marked kept never emptied */
  for (const o of P.homes || []) { const on = !o.dark && (!!o.kept || hash2(o.x * 3 + 1, o.base + 7) < lived); place(Object.assign({ style: o.t, v: 0 }, o, { t: undefined, x: undefined, base: undefined, dark: undefined, lit: on, board: !on && !o.dark }), o.x, o.base); }
  for (const o of P.plots || []) place(Object.assign({ style: o.t, lit: hash2(o.x + 5, o.base) < Math.max(lived, .7), v: o.v || 0 }, o, { t: undefined, x: undefined, base: undefined }), o.x, o.base);
  for (const p of P.props || []) ART.props[p.t](K, p);
  if (P.landmark) { const L = P.landmark, a = ART.landmark[L.kind] ? ART.landmark[L.kind]() : landmarkArt(L.kind, T), X = Math.min(W - a.w, L.x), Y = L.base - a.h;
    put(L.base, () => { if (L.kind !== 'mineportal') shadow(X + a.w / 2 + 6, L.base - 2, a.w / 2, 6); blit(a.c, X, Y); });
    META.landmark = { kind: L.kind, x: X, y: Y, w: a.w, h: a.h, beam: a.beam ? [X + a.beam[0], Y + a.beam[1]] : null }; for (const [px, py] of a.lamps || []) META.lamps.push([X + px, Y + py, T.lamp]); }
  for (const [lx, ly] of P.lamps || []) { put(ly, () => blit(lampArt(T.lamp), lx - 4, ly - 19)); META.lamps.push([lx + 1, ly - 15, T.lamp]); }
  K.spec = extras.spec || ''; if (imp.length) IMP.stand(K, P, imp, siteLayout(K.town));
  /* and what the town has made its name for (js/town_spec_art.js) */
  if (extras.spec && A.TOWN_SPEC_ART) A.TOWN_SPEC_ART.stand(K, P, extras.spec, siteLayout(K.town));
  /* and the pieces somebody asked you to make (js/commission_art.js) */
  if (A.MADE) A.MADE.stand(K, extras.made);
  /* and what has happened to the place (js/town_events.js) */
  if (ev) EV.stand(K, ev, ([x, base]) => { const o = P0.homes.find(h => h.x === EV.cottage[0] && h.base === EV.cottage[1]); if (o) place(Object.assign({ style: o.t, v: 0 }, o, { t: undefined, x: undefined, base: undefined, dark: undefined, lit: true, board: false }), x, base); });
  drawHouse(); drawSites();
  /* the things you own: boats moored off the quay, traps where you lay them */
  if (P.boats) { let bx = P.boats.x0; let boats = (extras.boats || []).length ? extras.boats : [1]; if (P.boats.big) boats = [...boats].sort((a, b) => b - a); /* less room to moor: the best ones get it */
    for (const t of boats) { const b = (D.BOATS || []).find(r => r[2] === t), cv = boatArt(t, b && (extras.boats || []).length ? b[6] : '#7a5a3a'), bX = bx, bY = P.boats.y - LH(cv) + 3; if (bx + LW(cv) > P.boats.x1) break;
      put(P.boats.y, () => { const n = LW(cv); shadow(bX + n / 2, P.boats.y + .5, n / 2 - 1, 2, .42); blit(cv, bX, bY); for (const [u, w, d] of [[.08, .16, 0], [.3, .1, .5], [.52, .22, 0], [.84, .14, .5]]) f('#b9d5d4', bX + n * u, P.boats.y + d, n * w, .5); }); bx += LW(cv) + 10; } }
  if (extras.traps) for (const [tx, ty] of P.traps || []) put(ty, () => blit(trapArt(), tx - 2, ty - 11));
  /* townsfolk standing about, more as the town comes back */
  const F = P.folk; if (F) { const n = Math.min(F.at.length, F.n[0] + Math.round((F.n[1] - F.n[0]) * lived)); for (let i = 0; i < n; i++) { const [sx, sy] = F.at[i], lk = folkLook(rnd), dir = pick([-1, 0, 1], rnd); put(sy, () => drawFolk(K.x, sx, sy, lk, 0, dir)); } }
  /* what lives here (js/town_life.js reads it): hens in the plan's yards, sheep in its pens, ducks on its ponds, sparks
     over its lava, and the rest of its animals in life */
  for (const k of ['yards', 'pens', 'ponds', 'lava', 'water']) for (const r of P[k] || []) META[k].push(r);
  if (P.style) Object.assign(META.style, P.style);
  META.life = P.life; if (ev) EV.cull(META, K.town, ev); }

let META = null;
function sceneFor(town, stages = {}, extras = {}, k = 2) { const was = TK, t0 = performance.now(); TK = A.fineK ? A.fineK(k) : 1; /* fine detail: k times (2 on Home and Village, 3 or more behind the page, js/backdrop.js) */
  try { const c = sceneAt(town, stages, extras); if (TK > 1) A.fineNote({ what: 'town', key: town, k: TK, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); return c; } finally { TK = was; } }
function sceneAt(town, stages, extras) {
  const T = TD[town] || TD.willowbrook, rnd = seeded('td:' + town), c = document.createElement('canvas'); c.width = W * TK; c.height = H * TK; c.lw = W; c.lh = H; c.fineK = TK;
  const x = c.getContext('2d'); if (TK > 1) { x.imageSmoothingEnabled = false; x.scale(TK, TK); }
  /* fills snap to the fine grid (1 / TK of a scene pixel), so a stroke placed between scene pixels lands on its own fine pixels */
  const FQ = 1 / TK, sn = v => Math.round(v * TK) / TK, f = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(sn(a), sn(b), Math.max(FQ, sn(w)), Math.max(FQ, sn(h))); };
  const fg = seeded('fine:' + town); /* the fine grain's own rolls: the town's layout keeps the rolls it always had */
  const blit = (cv, X, Y) => x.drawImage(cv, Math.round(X), Math.round(Y), LW(cv), LH(cv));
  const shadow = (sx, sy, rx, ry, a = .4) => { x.fillStyle = `rgba(6,8,14,${a})`; for (let j = -Math.ceil(ry); j <= Math.ceil(ry); j += FQ) { const w = sn(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + .01)))); if (w > 0) x.fillRect(sn(sx - w), sn(sy + j), w * 2, FQ); } };
  const glowPool = (gx, gy, r, col, a = .05) => { const [R, G, B] = hex(col); for (let k = r; k > 3; k -= 4) { x.fillStyle = `rgba(${R},${G},${B},${a})`; x.beginPath(); x.ellipse(gx, gy, k, k * .62, 0, 0, 7); x.fill(); } };
  META = { town, W, H, windows: [], chimneys: [], lamps: [], homes: [], ponds: [], water: [], yards: [], pens: [], lava: [], sea: null, sky: 0, style: { snow: !!T.snow, sea: T.front === 'harbour', swamp: !!T.fen, lava: !!T.ash, stars: !!T.haunted, fields: T.back === 'fields', clouds: T.front === 'clouds' }, topdown: true,
    paths: townWalks(town), bell: townBell(town), clear: townClear(town) };
  const P = planFor(town); fenceOn(blit);
  const draws = []; /* everything that stands up is drawn back to front by its base row */
  const put = (y, fn) => draws.push([y, fn]);
  const water = (X, Y, w, h, col, foam = true) => { const lt = mix(col, '#c8f0ff', .3), dk = mix(col, '#0a0a20', .3); const t1 = TK > 1 ? FQ : 1; f(col, X, Y, w, h); for (let yy = Y + 2; yy < Y + h; yy += 4) for (let q = X + ((yy * 7) % 11); q < X + w - 6; q += 14 + ((q * 3) % 9)) { f(lt, q, yy, 4 + ((q + yy) % 5), t1); if (TK > 1) { f(mix(col, '#0a0a20', .15), q + FQ, yy + FQ, 3 + ((q + yy) % 5), FQ); f(mix(lt, '#ffffff', .4), q + 1, yy, FQ, FQ); } } for (let yy = Y + 4; yy < Y + h; yy += 7) f(dk, X, yy, w, t1);
    if (TK > 1) for (let i = 0, n = Math.round(w * h / 14); i < n; i++) { const a = X + fg() * w, b = Y + 1 + fg() * (h - 1); f(fg() < .5 ? mix(col, '#c8f0ff', .18) : mix(col, '#0a0a20', .2), a, b, FQ * (2 + (fg() * 4 | 0)), FQ); } if (foam) { f(mix(col, '#ffffff', .45), X, Y, w, 1); f(dk, X, Y + 1, w, 1); } META.water.push([X, Y, w, h]); };
  const sites = siteLayout(town), ids = Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === town && !D.PROJECTS[k].relic), restored = ids.filter(k => (stages[k] || 0) >= 4).length;
  const lived = Math.min(1, .5 + .5 * restored / Math.max(1, ids.length)) - (T.ruined || 0) * (1 - restored / Math.max(1, ids.length));
  /* the kit a plan's own ground, buildings and trade are painted with (js/town_plans.js A.TOWN_ART) */
  const land = new Ink(W, H), kit = { land, hand: (seed, G) => hand(land, town + ':' + seed, G), x, f, FQ, sn, fg, blit, shadow, glowPool, water, put, rnd, T, META, TK, W, H, town, lived, mix, hash2, drawFolk, folkLook, seeded, pick };
  /* the house for sale, or yours (extras.house 'own'); reserved before the homes are laid out */
  const drawHouse = () => { const own = extras.house === 'own', hb = bld(houseLook(town, own)), at = houseAt(town), st = 0, hx = at.x, base = at.base, X = hx - hb.wx, Y = base - hb.base - st, w = at.w;
    put(base, () => { if (st) { x.fillStyle = '#1e3a34'; x.beginPath(); x.ellipse(hx + w / 2, base - 1, w / 2 + 5, 4, 0, 0, 7); x.fill(); f('#2e5048', hx + 4, base - 3, w / 3, 1); }
      if (!hb.flat) shadow(hx + w / 2 + 4, base, w / 2 + 5, 3.5); blit(hb.c, X, Y);
      if (!own) blit(saleSign(), hx + (at.sign ? at.sign[0] : w + 4) - 2, base - (at.sign ? at.sign[1] : 15) - 2);
      else blit(ownSign(), hx + (at.own ? at.own[0] : Math.floor((w - 5) / 2) + 6) - 1, base - (at.own ? at.own[1] : 15) - st - 1); });
    for (const [wx, wy, ww, wh] of hb.windows) META.windows.push([X + wx, Y + wy, T.glow, ww, wh]); if (hb.chimney) META.chimneys.push([X + hb.chimney[0], Y + hb.chimney[1]]);
    META.homes.push([hx, base, w, base - Y, own]); META.house = { ...housePlot(town), owned: own }; };
  /* ---- 8 restoration sites: a worked plot each, the site at its stage; hidden relic sites are just grass ---- */
  const drawSites = () => { for (const { id, X, Y } of sites) { const at = (P.siteFolk && P.siteFolk[id]) || [[-7, 33], [32, 34]]; /* where its people stand, if not either side of it */ if (extras.skip && extras.skip.includes(id)) continue; /* a site its caller draws itself (the opening's belfry, js/intro.js) */ const pj = D.PROJECTS[id], sg = stages[id] || 0;
    /* a relic's plot waits as a little garden with a bench until the relic is brought home (nothing names it) */
    if (pj.relic && sg < 4) { put(Y + 30, () => { shadow(X + 16, Y + 28, 13, 2.5, .2); blit(relicPlot(Math.floor(hash2(X, Y) * 97) % 3), X, Y + 8); }); continue; }
    put(Y + 32, () => { shadow(X + 16, Y + 30, 15, 3.5, sg >= 4 ? .3 : .45); const sp = stagePiece(pj.art || id, sg); blit(memo(`sitec:${pj.art || id}:${sg}`, () => sp.canvas()), X, Y);
      if (sg >= 4 && /forge|smith|smelter|kiln|hearth|inn|library|archive|scriptorium|refuge|hall/.test(pj.art || id)) META.windows.push([X + 7, Y + 24, T.glow, 4, 3]);
      if (sg < 4 && extras.crews?.includes(id)) {
        const crew = seeded(id + ':salvage'), own = P.siteFolk && P.siteFolk[id], [c1, c2, c3] = own ? [at[1], [at[1][0] + 8, at[1][1] + 2], [at[0][0] - 12, at[0][1] - 3]] : [[32, 31], [25, 34], [-4, 31]];
        drawFolk(x, X + c1[0], Y + c1[1], folkLook(crew), 0, -1);
        drawFolk(x, X + c2[0], Y + c2[1], folkLook(crew), 0, own ? -1 : 1);
        blit(ink('salvage', 14, 5, g => { const M = A.townPx.P; for (const [y, a, c] of [[3.4, 0, M.dark], [2.4, 1, M.wood], [1.2, .4, M.oak]]) { g.line([[1 + a, y], [12.6 + a * .4, y - .5]], c.m, null, 1.25); g.line([[1 + a, y - .4], [11 + a * .4, y - .8]], c.l); } }), X + c3[0], Y + c3[1]);
      }
      if (sg > 0 && sg < 4) drawFolk(x, X + at[0][0] + 1, Y + at[0][1] - 1, folkLook(seeded(id + ':builder')), 0, 1);
      /* a sign the player carved hangs from the restored building's corner (js/carved_signs.js) */
      if (sg >= 4 && extras.signs && extras.signs[id] && A.signBoard) { const sb = A.signHung ? A.signHung(extras.signs[id], TK) : A.signBoard(extras.signs[id]); if (sb) blit(sb, X + 23, Y + 9); }
      /* and the piece of joinery you put up beside it stands in front (js/joinery.js, js/hand_joinery_1.js) */
      if (sg >= 4 && extras.join && extras.join[id] && A.joineryArt) { const j = A.joineryArt(id, extras.join[id], TK); if (j) blit(j.c, X + j.x, Y + j.y); }
      if (sg >= 4) { const lr = seeded(town + ':' + id + ':folk'); drawFolk(x, X + at[0][0], Y + at[0][1], folkLook(lr), 0, 1); drawFolk(x, X + at[1][0], Y + at[1][1], folkLook(lr), 0, -1); } }); } };
  const finish = () => {
  /* ---- draw it all, back to front ---- */
  draws.sort((a, b) => a[0] - b[0]); for (const [, fn] of draws) fn();
  /* ---- 13 lamp light on the ground: dusk is the default, lamps and windows are already lit ---- */
  for (const [lx, ly, col] of META.lamps) glowPool(lx, ly + 14, 22, col, .045);
  for (const [wx, wy, col, ww] of META.windows) if (wy > 60) glowPool(wx + (ww || 4) / 2, wy + 12, 9, col, .03);
  if (T.haunted) { x.fillStyle = 'rgba(40,20,70,.08)'; x.fillRect(0, 0, W, H); }
  META.lived = lived; META.ruined = !!T.ruined; (A.sceneMeta = A.sceneMeta || {})[town] = META; c.meta = META; META = null;
  return c; };
  /* every town is painted from its own plan (js/town_plans.js, js/town_plan_<town>.js), then gets the house, sites and finish */
  planStage(kit, P, extras, drawHouse, drawSites); return finish();
}

/* a restoration site at a stage, drawn at k times the detail (the Village and the tests look at one by itself) */
/* any town-painter drawing (A.townPx Spr) made at k times the detail: the opening's pieces (js/opening_art.js) */
A.townAt = (k, make) => { const was = TK; TK = A.fineK ? A.fineK(k) : 1; try { return make(); } finally { TK = was; } };
const stageCanvas = (kind, stage, k = 2) => { const was = TK; TK = A.fineK ? A.fineK(k) : 1; try { return memo(`sitec:${kind}:${stage}`, () => stagePiece(kind, stage).canvas()); } finally { TK = was; } };
Object.assign(A, { sceneFor, stagePiece, stageCanvas, siteLayout, housePlot, houseLook, siteArt, TOWN_TD: TD, townBuilding: bld, townTree: treeArt, townPx: { P, pal, Ink, ink, hand, bunch, foliage, leafPal: LEAF, smooth, block, Spr, ramp, mix, fixed, seeded, memo, hash2, pick, GLASS, DARK_GLASS, LW, LH, tree: treeArt, rock: rockArt, barrel: barrelArt, crate: crateArt, lamp: lampArt, bush: bushArt, reed: reedArt, hay: hayArt, grave: graveArt, stump: stumpArt, shroom: shroomArt, fence: fenceH, landmark: landmarkArt, folk: drawFolk, look: folkLook }, townWalks, townBell, townClear, townPlanOf: planOf, townBoat: boatArt, SCENE_W: W, SCENE_H: H });
})();
