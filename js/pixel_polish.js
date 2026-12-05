/* Idlewick pixel art: the polished kit (owner, 5 Dec 2026, of three directions for redrawing the weaker creatures:
   "go for this style on every single animal, creature and animated thing"). Polished keeps today's front-on pose and
   proportions and fixes the anatomy and shading: real anatomy (a bear's shoulder hump and dished face, a pheasant's
   neck, barred tail and scalloped breast, a bandit's hooded big-head chibi, a griffin's eagle head and feathered wings
   on lion hindquarters), a soft sphere light from the top left (a one-pixel checker where two light steps meet, never
   hard diagonal bands), five-step ramps with cool shadows and warm lights, fur clumps, feather scallops and bars as
   texture, each silhouette outlined in its material's darkest colour. Humanoids stay big-head chibis with two-pixel
   eyes. docs/creature-polish.md has the roster and the batches that use this kit.

   Every polished drawing is designed on a 64 x 64 source (AGENTS.md: draw gameplay subjects on a 64 x 64 source) in
   design coordinates 0..64, feet on rows 58-59, and painted with the bosses' painter (A.BossPainter) and the hand kit
   (A.HAND, js/pixel_hand_1.js). The same function draws both sizes a creature is shown at:
     - its ordinary view, registered in A.VIEWS (32 x 32 logical, so every box, real-size scale and ground line stays
       where it was): pane() paints the 64-unit design onto the 32 x 32 painter at half its detail, so a view shown at
       k x is drawn at k/2 detail of the design, one art pixel per design px (the one pixel size rule);
     - for creatures taller than the hero, its 64 x 64 view in A.BIG_VIEWS (o.big): pane(64), the design one to one.
   Loaded after js/pixel_hand_1.js (A.HAND) and before the files that draw with it (js/pixel_polish_<n>.js) and
   js/pixel_runtime.js. Original pixel art drawn in code; no Math.random: texture comes from A.POLISH.hash.

   A.POLISH:
     pane(size = 32)              a painter that takes 64-unit design coordinates; size 32 (A.VIEWS) or 64 (A.BIG_VIEWS)
     done(s, o)                   hand a finished pane back at its logical size, lifted onto the ground line (design row
                                  61 at most, unless o.flies), with the fine finish; own() calls it
     own(id, front, side, o)      register a creature's two views: front(s) / side(s) draw on the pane they are given
                                  (side faces right). o.big also registers the 64 x 64 views, o.flies lets it hover.
                                  Each view function carries .hand and .polish (tests and the roster read .polish).
     mats(s, spec)                materials by role: { fur: '#6e4a2c', beak: ['#f0b830', { hi: .4, gl: .7 }], ... }
                                  (a base colour on the house ramp, or [base, ramp options], or a five-colour array)
     fe(s, cx, cy, rx, ry, c)     a fixed-colour ellipse on the fine grid (nostrils, pupils, glints, claws' tips)
     eye(s, cx, cy, o)            an eye: o.rx, o.ry, o.ink, o.iris, o.white, o.light (catch-light up and left), o.look
     stroke(s, x0, y0, x1, y1, c, w)  a fixed-colour line w design px thick (claws, brows, mouths, whiskers)
     paint(s, on, m2, lv, f, box) repaint pixels of material on (array, or null for any) as m2 at light step lv where f
     soft(s, m, cx, cy, rx, ry, o)    the soft volume light for a big mass: the sphere from the top left with a small
                                  highlight and a one-pixel checker where two steps meet (o.max, o.min clamp the step)
     hash(a, b)                   a seeded 0..1 hash (never Math.random)
     scallops(s, on, m2, lv, box, dx, dy, r, w)   a lower-half arc on each feather of a staggered grid (breast, coverts)
     fur(s, on, lv, box, n, seed, cond)           fur clumps: short chevrons scattered by the hash, one step off the fur
     bars(s, on, m2, lv, ux, uy, gap, w, box)     bars across a tail or a tabby flank, one every gap px along (ux, uy)
     knife(s, m, x, y, dx, dy, L) a knife in a fist at (x, y) pointing (dx, dy); needs m.steel, m.buckle, m.grip
     wing(s, m, x, y, d, sc, o)   a raised feathered wing from the shoulder (x, y), out to the right (d 1) or left (-1):
                                  eight overlapping primaries, scalloped coverts, a leading edge (o.stub: four fat ones);
                                  needs m.prim, m.primD, m.covert, m.wing
     hoodHead(s, m, cx, cy, r, o) a hooded big-head chibi head with a bandana: o.turn moves the face (side views turn it
                                  right), o.peak the hood's point, o.mantle its shoulders, o.mask false for no bandana;
                                  needs m.hood, m.skin, m.mask
     and the hand kit's tube, relight, contact, swap, slab, grain, rim, dots, glint, again here for one import. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.HAND || !A.VIEWS) return;
const P = A.BossPainter, H = A.HAND, { mat, tube, relight, contact, swap, slab, grain, rim, dots, glint } = H;

/* ---------- the pane: a 64-unit design on a 32 x 32 (or 64 x 64) painter ---------- */
/* On the 32 x 32 painter at detail k (K = k fine pixels a logical pixel) the design is painted with K' = k / 2 fine
   pixels a design unit. The painter's shapes (ellipses, polygons, lines, edges, the outline) and the kits' fine walkers
   (A.fineEach, tube, grain, swap, contact) already work in fine pixels from s.K, so they need nothing more; the block
   fills (set, fix, rect, get) are redone here to fill the fine pixels whose centres fall in the block, so a fractional
   K' (1.5 for a card at 3x, .5 for a 1x picture) never leaves a gap or a double row. */
const centres = (s, x0, y0, x1, y1, f) => A.fineEach(s, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (px, py, X, Y) => { if (px >= x0 && px < x1 && py >= y0 && py < y1) f(X, Y); });
const pane = (size = 32) => { const s = new P(size, size); if (size === 64) return s;
  const k = s.K; s.K = k * size / 64; s.w = s.h = 64; s.polishK = k; s.polishW = size;
  s.set = (x, y, m, l = 2) => { x = Math.round(x); y = Math.round(y); centres(s, x, y, x + 1, y + 1, (X, Y) => s.sf(X, Y, m, l)); };
  s.dot = (x, y, m, l) => s.set(x, y, m, l);
  s.fix = (x, y, c) => { x = Math.round(x); y = Math.round(y); centres(s, x, y, x + 1, y + 1, (X, Y) => s.ff(X, Y, c)); };
  s.get = (x, y) => { const X = Math.floor((Math.floor(x) + .5) * s.K), Y = Math.floor((Math.floor(y) + .5) * s.K); return s.gf(X, Y); };
  s.at = (X, Y) => [Math.floor((X + .5) / s.K), Math.floor((Y + .5) / s.K)];
  s.rect = (x, y, w, h, m, o = {}) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const cells = [];
    centres(s, x, y, x + w, y + h, (X, Y) => cells.push([X, Y])); if (!cells.length) return;
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
    for (const [X, Y] of cells) { let lv = o.flat != null ? o.flat : 2; if (o.flat == null) { if (Y === Y0 || X === X0) lv = 3; if (Y === Y1 || X === X1) lv = 1; } s.sf(X, Y, m, lv); } };
  s.thick = (x0, y0, x1, y1, m, w = 2) => tube(s, [[x0 + w / 2, y0], [x1 + w / 2, y1]], w / 2, w / 2, m);
  return s; };
/* back to the painter's own logical size and detail, with the fine finish (pixel_bosses.js) where the design has whole
   blocks to smooth (a design unit of two or more fine pixels) */
/* the ground line: the lowest outlined pixel stands on design row 61 at most (row 30 of the 32 x 32 box, the row under
   the feet that every creature's outline takes on the stage), so a paw or a toe drawn a little low is lifted onto it;
   fixed marks (claws, talons) move with it */
const ground = s => { const W = s.W, H = s.H, K = s.K; let low = -1; for (let i = 0; i < s.m.length; i++) if (s.m[i] != null && s.m[i] >= 0) low = Math.max(low, Math.floor(i / W));
  const up = low - (Math.ceil(62 * K) - 1); if (!(up > 0)) return;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X, j = (Y + up) * W + X; s.m[i] = Y + up < H ? s.m[j] : null; s.l[i] = Y + up < H ? s.l[j] : 2; }
  const fx = new Map(); for (const [i, c] of s.fixed) { const Y = Math.floor(i / W) - up; if (Y >= 0) fx.set(i - up * W, c); } s.fixed = fx; };
const done = (s, o = {}) => { if (!s) return s; if (!o.flies) ground(s); if (!s.polishW) return s.big && s.K > 1 ? A.fineFinish(s) : s;
  const kd = s.K; if (kd >= 2 && Number.isInteger(kd) && s.big) A.fineFinish(s);
  s.K = s.polishK; s.w = s.h = s.polishW; delete s.set; delete s.dot; delete s.fix; delete s.get; delete s.at; delete s.rect; delete s.thick; return s; };
/* register a creature's views; front(s) and side(s) paint onto the pane they are given */
const own = (id, front, side, o = {}) => {
  const fin = (f, size) => { const g = () => { const s = pane(size); f(s); return done(s, o); }; g.hand = true; g.polish = true; if (o.flies) g.flies = true; return g; };
  A.VIEWS.front[id] = fin(front, 32); A.VIEWS.side[id] = fin(side, 32);
  if (o.big) { A.BIG_VIEWS = A.BIG_VIEWS || { front: {}, side: {} }; A.BIG_VIEWS.front[id] = fin(front, 64); A.BIG_VIEWS.side[id] = fin(side, 64); }
  POLISHED.add(id); };
const POLISHED = new Set();
/* materials by role */
const mats = (s, spec) => { const out = {}; for (const [k, v] of Object.entries(spec)) out[k] = Array.isArray(v) ? (typeof v[1] === 'string' ? s.mat(v) : mat(s, v[0], v[1] || {})) : mat(s, v); return out; };

/* ---------- fixed-colour marks on the fine grid ---------- */
const fe = (s, cx, cy, rx, ry, c) => A.fineEach(s, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (px, py, X, Y) => { const nx = (px - cx) / rx, ny = (py - cy) / ry; if (nx * nx + ny * ny <= 1) s.ff(X, Y, c); });
/* an eye: a dark (or coloured) oval with a round catch-light up and to the left, the light's side; at low detail the
   eye keeps at least one fine pixel of ink and the catch-light gives way to it */
const eye = (s, cx, cy, o = {}) => { const rx = o.rx || 1, ry = o.ry || 1.5, lk = o.look || 0, small = (s.K || 1) * Math.min(rx, ry) < 1.2;
  if (o.white && !small) fe(s, cx, cy, rx + .7, ry + .5, o.white);
  const ink = o.ink || '#1e1418'; fe(s, cx + lk, cy, rx, ry, ink); if (small) { const X = Math.floor((cx + lk) * s.K), Y = Math.floor(cy * s.K); s.ff(X, Y, ink); return; }
  if (o.iris) fe(s, cx + lk, cy + ry * .3, rx * .65, ry * .5, o.iris);
  fe(s, cx + lk - rx * .35, cy - ry * .45, Math.max(.45, rx * .42), Math.max(.45, rx * .42), o.light || '#ffffff'); };
const stroke = (s, x0, y0, x1, y1, c, w = .5) => A.fineEach(s, Math.min(x0, x1) - w - 1, Math.min(y0, y1) - w - 1, Math.max(x0, x1) + w + 1, Math.max(y0, y1) + w + 1, (px, py, X, Y) => {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)); if (Math.hypot(px - x0 - dx * t, py - y0 - dy * t) <= Math.max(w, .5 / (s.K || 1))) s.ff(X, Y, c); });

/* ---------- light and texture ---------- */
const paint = (s, on, m2, lv, f, box = [0, 0, 64, 64]) => A.fineEach(s, box[0], box[1], box[2], box[3], (px, py, X, Y) => { const g = s.gf(X, Y); if (g == null || g < 0 || (on != null && (Array.isArray(on) ? !on.includes(g) : g !== on))) return; if (f(px, py)) s.sf(X, Y, m2, lv); });
const soft = (s, m, cx, cy, rx, ry, o = {}) => A.bossGrain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null; let nx = (fx + .5 - cx) / rx, ny = (fy + .5 - cy) / ry; const d = Math.hypot(nx, ny); if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
  const K = s.K || 1, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), v = (nx * -.55 + ny * -.7) * .8 + nz * .45, ck = (Math.round((fx + .5) * K - .5) + Math.round((fy + .5) * K - .5)) % 2;
  let st = 1; for (const [th, k] of [[.9, 4], [.46, 3], [.02, 2]]) { if (v > th + .05 || (v > th - .05 && ck)) { st = k; break; } } if (o.max) st = Math.min(st, o.max); if (o.min) st = Math.max(st, o.min); return st; });
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const scallops = (s, on, m2, lv, box, dx = 4, dy = 3.2, r = 1.6, w = .38) => paint(s, on, m2, lv, (px, py) => { const row = Math.floor((py - box[1]) / dy), cy = box[1] + row * dy, off = row % 2 ? dx / 2 : 0, cx = box[0] + off + Math.round((px - box[0] - off) / dx) * dx, d = Math.hypot(px - cx, py - cy);
  return py > cy && Math.abs(d - r) < Math.max(w, .5 / (s.K || 1)); }, box);
const fur = (s, on, lv, box, n = 1, seed = 1, cond) => { const pts = []; for (let y = box[1]; y < box[3]; y += 2.6) for (let x = box[0] + (Math.round(y) % 2 ? 1.5 : 0); x < box[2]; x += 3) if (hash(Math.round(x * 3 + seed), Math.round(y * 5)) < .5 * n) pts.push([x + hash(x, y + seed) * 1.2, y]);
  const w = Math.max(.32, .5 / (s.K || 1)); paint(s, on, on, lv, (px, py) => pts.some(([x, y]) => (!cond || cond(x, y)) && py <= y && py >= y - 1.4 && Math.abs(Math.abs(px - x) - (y - py) * .7) < w), box); };
const bars = (s, on, m2, lv, ux, uy, gap = 3.2, w = .8, box) => { const n = Math.hypot(ux, uy); ux /= n; uy /= n; paint(s, on, m2, lv, (px, py) => (((px * ux + py * uy) % gap) + gap) % gap < w, box); };

/* ---------- parts ---------- */
const knife = (s, m, x, y, dx, dy, L = 9) => { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  s.poly([[x + ux * 1.5 - uy * 1.3, y + uy * 1.5 + ux * 1.3], [x + ux * L, y + uy * L], [x + ux * 1.5 + uy * 1.3, y + uy * 1.5 - ux * 1.3]], m.steel); s.edges(m.steel);
  tube(s, [[x + ux * 1.2 - uy * 2, y + uy * 1.2 + ux * 2], [x + ux * 1.2 + uy * 2, y + uy * 1.2 - ux * 2]], .6, .6, m.buckle);
  tube(s, [[x, y], [x - ux * 3, y - uy * 3]], .9, .9, m.grip); };
const wing = (s, m, x, y, d, sc = 1, o = {}) => { const X = v => x + d * v * sc, Y = v => y - v * sc, pt = ([u, v]) => [X(u), Y(v)], R = r => Math.max(.7, r * sc);
  const prim = o.stub ? [[[8, 15], [12, 23], 3.8], [[9, 13], [16, 19], 3.6], [[8.5, 10], [17, 13], 3.4], [[7, 7], [15, 7], 3.2]]
    : [[[11, 21], [15, 34], 3.1], [[11, 20], [19.5, 32.5], 3.1], [[11, 18], [23, 29.5], 3], [[10.5, 16], [25, 25], 3], [[10, 14], [25.5, 20], 2.9], [[9, 12], [24.5, 15], 2.8], [[8, 10], [22, 10], 2.7], [[6.5, 7.5], [18.5, 5], 2.6]];
  prim.forEach(([a, b, r], i) => tube(s, [pt(a), pt(b)], R(r * .9), R(r * .62), i % 2 ? m.primD : m.prim));
  const arm = o.stub ? [[-1, -1], [4, 10], [9, 17], [12, 13], [10, 6], [4, -1]] : [[-1, -1], [5, 12], [11, 22.5], [15, 18], [13, 10], [8, 3], [3, -2]];
  s.poly(arm.map(pt), m.covert); s.edges(m.covert);
  tube(s, o.stub ? [pt([0, 0]), pt([4, 10]), pt([9, 16.5])] : [pt([0, 0]), pt([5, 12.5]), pt([11, 22.5])], R(1.8), R(1.4), m.wing);
  const xs = arm.map(p => X(p[0])), ys = arm.map(p => Y(p[1]));
  scallops(s, m.covert, m.wing, 2, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 3.6, 3, 1.2, .38); };
const hoodHead = (s, m, cx, cy, r, o = {}) => { const t = o.turn || 0, back = t > 0 ? -1 : 1;
  /* the hood: a cowl round the head, its point flopping back (to the left when the face turns right) */
  s.ell(cx - t * .25, cy, r * 1.18, r * 1.12, m.hood);
  if (t > 0) s.poly([[cx + r * .4, cy - r * .9], [cx - r * (.8 + (o.peak || .4)), cy - r * 1.3], [cx - r * 1.1, cy - r * .2]], m.hood);
  else s.poly([[cx - r * .5, cy - r * .9], [cx + r * (.7 + (o.peak || .4)), cy - r * 1.55], [cx + r * .9, cy - r * .5]], m.hood);
  const ml = o.mantle || 1.5; s.poly([[cx - r * 1.2, cy + r * .2], [cx - r * (1 + (ml - 1.1)), cy + r * ml], [cx + r * (1 + (ml - 1.1)), cy + r * ml], [cx + r * 1.2, cy + r * .2]], m.hood);
  relight(s, m.hood, cx - r * .5, cy - r * .7, r * 1.7, r * 1.9);
  /* the face opening, shadowed under the hood's brim; turned, it sits toward the front of the hood */
  const fw = t > 0 ? .62 : .82; s.ell(cx + t, cy + r * .12, r * fw, r * .78, m.skin); grain(s, m.skin, (x, y, l, fx, fy) => (fy < cy - r * .38 ? 1 : null)); contact(s, m.skin, m.hood, 0);
  if (o.mask === false) return;
  const L = cx + t - r * (t > 0 ? .62 : .86), Rr = cx + t + r * (t > 0 ? .7 : .86), mid = t > 0 ? cx + t + r * .25 : cx + t;
  s.poly([[L, cy + r * .1], [Rr, cy + r * .1], [Rr - r * .16, cy + r * .62], [mid, cy + r * .98], [L + r * .16, cy + r * .62]], m.mask); s.edges(m.mask);
  void back; };

A.POLISH = { pane, done, own, mats, fe, eye, stroke, paint, soft, hash, scallops, fur, bars, knife, wing, hoodHead,
  tube, relight, contact, swap, slab, grain, rim, dots, glint, polished: () => [...POLISHED] };

/* pictures that ask for a creature's one drawing (A.creatureSprite / A.creatureUrl: the hearth's baskets at 1x, a
   companion's fallback) get its polished front view too, so no old drawing is left showing beside a polished one */
const baseSprite = A.creatureSprite, baseUrl = A.creatureUrl;
if (baseSprite && baseUrl) {
  A.creatureSprite = id => { const f = POLISHED.has(id) && A.VIEWS.front[id]; return f ? f() : baseSprite(id); };
  A.creatureUrl = id => POLISHED.has(id) && A.VIEWS.front[id] ? A.url('creature:polish:' + id, A.VIEWS.front[id]) : baseUrl(id); }
})();
