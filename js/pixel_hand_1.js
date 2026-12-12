/* Idlewick pixel art: hand-designed creatures, batch 1 (owner, 28 Nov 2026: "Have a deeper think about a lot of the
   creatures, some of them still look quite simplistic - the bosses and mini bosses look REALLY good - could we put this
   same amount of effort into the thoughts of every creature, monster, beast and character in the game?").
   Every ordinary creature whose home is Willowbrook or Mossbarrow is drawn here by hand at 32 x 32 with the bosses'
   painter (A.BossPainter, js/pixel_bosses.js): materials as five-step ramps (cool shadows, warm lights), sphere-lit
   masses, tubes lit as cylinders, edge light on flat shapes, the selective outline, then the face on top. Each one has
   its own silhouette, body language, material, a face with an expression and one signature detail, in both views:
   front (menus, cards, the field guide) and side, facing right (the fight stage mirrors it to face the hero; hunting and
   capture scenes). Feet stand on row 29 with the outline below, like every other creature on the stage.
   Loaded after pixel_views.js and before pixel_runtime.js: these drawings replace the builder views in A.VIEWS.
   The kit (A.HAND) is shared with later batches. Everything is original and drawn in code. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.VIEWS) return;
const P = A.BossPainter;

/* ================= the kit ================= */
const pane = () => new P(32, 32);
/* a material from one base colour, on the house ramp (dark bases get brighter lights; pixelart.js ramp) */
const mat = (s, base, o = {}) => { const r = A.ramp(base, o); return s.mat([o.out || r.out, r.lo, r.base, r.hi, r.gl]); };
/* a limb, neck or tail along a polyline, tapering from r0 to r1 and lit as a cylinder (pixel_bosses.js tube) */
const tube = (s, pts, r0, r1, m, o = {}) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1; seg.push([ax, ay, bx, by, l, L]); L += l; }
  const R = Math.max(r0, r1), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const K = s.K || 1; /* rasterised on the painter's fine grid (pixel_bosses.js P) */
  for (let y = Math.floor((Math.min(...ys) - R) * K); y <= Math.ceil((Math.max(...ys) + R) * K); y++) for (let x = Math.floor((Math.min(...xs) - R) * K); x <= Math.ceil((Math.max(...xs) + R) * K); x++) { const px = (x + .5) / K, py = (y + .5) / K; let best = null;
    for (const [ax, ay, bx, by, l, l0] of seg) { const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / (l * l))), cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, d = Math.hypot(px - cx, py - cy), r = r0 + (r1 - r0) * (l0 + t * l) / L;
      if (d <= r && (!best || d / r < best[0])) best = [d / r, (px - cx) / r, (py - cy) / r]; }
    if (best) { const lv = o.flat != null ? o.flat : A.sphere(best[1], best[2]); if (s.sf) s.sf(x, y, m, lv); else s.set(x, y, m, lv); } } };
/* change the light steps of one material by a rule: f(x, y, step) returns the new step or null */
const grain = A.bossGrain; /* over the fine grid: f(x, y, step, fineX, fineY) with x, y the logical pixel */
/* fixed colours, not outlined (glows, sparks, whiskers, silk) */
const glint = (s, pts, c) => { for (const [x, y] of pts) s.fix(x, y, c); };
/* pixels of one material at one step */
const dots = (s, pts, m, l = 2) => { for (const [x, y] of pts) s.set(x, y, m, l); };
/* a polygon with edge light (lit to the top left, shaded to the bottom right) */
const slab = (s, pts, m) => { s.poly(pts, m); s.edges(m); };
/* eyes, drawn last: 'dot' a dark eye under a catch-light, 'glow' a coloured eye with a bright core, 'shut' a lid line */
/* at the fine detail (K 2 and up) each eye is a fine shape inside its old pixels: a rounded pupil or iris with a
   round catch-light, a curved lid; at K = 1 the original pixels */
const fineEye = (s, x, y, o, k) => { const K = s.K, ink = o.ink || '#2a1c1f', put = (cx, cy, rx, ry, c) => A.fineEach(s, x - 1, y - 1, x + 3, y + 3, (px, py, X, Y) => { const nx = (px - cx) / rx, ny = (py - cy) / ry; if (nx * nx + ny * ny <= 1) s.ff(X, Y, c); });
  const w = o.wide ? 1 : 0, cr = Math.max(.28, .9 / K);
  if (k === 'glow') { const col = o.col || '#ffd84a'; put(x + .5 + w * .5, y + 1, .55 + w * .5, .95, col); if (w) put(x + 1.2, y + 1.3, .55, .5, A.mix(col, '#3a1a10', .4)); put(x + .4, y + .5, cr + .08, cr + .05, A.mix(col, '#ffffff', .55)); return; }
  if (k === 'shut') { const c = o.lid || '#2a1c1f'; A.fineEach(s, x, y + 1, x + 1 + w, y + 2, (px, py, X, Y) => { const u = (px - x) / (1 + w); if (Math.abs(py - (y + 1.35 + .35 * Math.sin(u * Math.PI))) <= .5 / K + .12) s.ff(X, Y, c); }); return; }
  if (k === 'big') { put(x + 1, y + 1, 1, 1, o.white || '#f4efe4'); put(x + 1.25, y + 1.3, .62, .66, ink); put(x + .55, y + .5, cr, cr, '#ffffff'); return; }
  put(x + .5, y + 1.12, .5, .88, ink); put(x + .42, y + .5, cr, cr, o.light || '#ffffff'); };
const eye = (s, x, y, o = {}) => { const k = o.kind || 'dot'; if (s.K > 1 && s.ff && A.fineEach) return fineEye(s, x, y, o, k);
  if (k === 'glow') { s.fix(x, y, A.mix(o.col || '#ffd84a', '#ffffff', .55)); s.fix(x, y + 1, o.col || '#ffd84a'); if (o.wide) { s.fix(x + 1, y, o.col || '#ffd84a'); s.fix(x + 1, y + 1, A.mix(o.col || '#ffd84a', '#3a1a10', .4)); } return; }
  if (k === 'shut') { s.fix(x, y + 1, o.lid || '#2a1c1f'); if (o.wide) s.fix(x + 1, y + 1, o.lid || '#2a1c1f'); return; }
  if (k === 'big') { s.fix(x, y, '#ffffff'); s.fix(x + 1, y, o.white || '#f4efe4'); s.fix(x, y + 1, o.white || '#f4efe4'); s.fix(x + 1, y + 1, o.ink || '#2a1c1f'); return; }
  s.fix(x, y, o.light || '#ffffff'); s.fix(x, y + 1, o.ink || '#2a1c1f'); };
/* light every pixel of a material as one sphere about (cx, cy) with radii (rx, ry): a body built from several ellipses
   and tubes then reads as one volume instead of a pile of pillows. Pixels outside the ellipse take its edge light. */
const relight = (s, m, cx, cy, rx, ry, o = {}) => grain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null; let nx = (fx + .5 - cx) / rx, ny = (fy + .5 - cy) / ry; const d = Math.hypot(nx, ny); if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
  let v = A.sphere(nx, ny); if (o.max) v = Math.min(v, o.max); if (o.min) v = Math.max(v, o.min); return v; });
/* crisp edge light: pixels of a material open to the top or left (to empty space) step up to light */
const rim = (s, m, lv = 3) => { const W = s.W || s.w, H = s.H || s.h, g = s.gf ? (X, Y) => s.gf(X, Y) : (X, Y) => s.get(X, Y); /* one fine pixel of edge light */
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X, l = s.l[i]; if (s.m[i] !== m || !(l > 0)) continue; if (g(X, Y - 1) == null || g(X - 1, Y) == null) s.l[i] = Math.max(l, lv); } };
/* hand-placed rows: each character maps to [material, step], a fixed '#colour', or '_' to erase; '.' and ' ' skip */
const grid = (s, ox, oy, rows, map) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.' || ch === ' ') return; const x = ox + i, y = oy + j; if (ch === '_') { s.set(x, y, null); return; }
  const v = map[ch]; if (v == null) return; if (typeof v === 'string') s.fix(x, y, v); else s.set(x, y, v[0], v[1] == null ? 2 : v[1]); }));
/* a contact shadow: pixels of the back material touching the front one sink to step lv (1 shadow, 0 a drawn line), so
   a near leg, a head or an arm separates from the body behind it even in the same colour */
const contact = (s, front, back, lv = 1) => { const f = Array.isArray(front) ? front : [front], hit = [], W = s.W || s.w, H = s.H || s.h, g = s.gf ? (X, Y) => s.gf(X, Y) : (X, Y) => s.get(X, Y);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (s.m[y * W + x] !== back || s.l[y * W + x] === 0) continue;
  if ([[0, -1], [1, 0], [0, 1], [-1, 0]].some(([a, b]) => f.includes(g(x + a, y + b)))) hit.push(y * W + x); } for (const i of hit) s.l[i] = Math.min(s.l[i], lv); }; /* a fine pixel's line */
/* repaint some pixels of one material in another, keeping their light (stripes, patches, spots): f(x, y) */
const swap = (s, m, m2, f) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (s.m[i] === m && s.l[i] > 0 && f(Math.floor(X / K), Math.floor(Y / K))) s.m[i] = m2; } }; /* the pattern at its designed size */
/* register a creature's two views (o.flies: it hovers, so its feet need not reach the ground line) */
const own = (id, front, side, o = {}) => { const fin = f => { const g = () => A.fineFinish(f()); g.hand = true; if (o.flies) g.flies = true; return g; }; /* the fine finish (pixel_bosses.js) */
  A.VIEWS.front[id] = fin(front); A.VIEWS.side[id] = fin(side); };
A.HAND = { pane, mat, tube, grain, glint, dots, slab, eye, relight, rim, grid, contact, swap, own };
/* the third pass's form light (this batch only; the kit above is unchanged for the later batches): every volume is
   turned toward the light from the top left, read off its own outline on the fine grid. Within about a design pixel
   and a half of the silhouette (or of a drawn crease), an edge that faces the light gains a step, an edge facing away
   sinks a step into its core shadow, and the last fine pixel on the shadow side lifts back to a cool reflected edge.
   The drawing's own light and detail are kept underneath; nothing at a coarse scale (one fine pixel a design pixel).
   A drawing can list materials that keep their drawn light (s.keepLight, a Set: the mossback's jointed legs). */
const relief = s => { const K = s.K || 1; if (!s || K < 2 || !s.m) return s; const W = s.W || s.w, H = s.H || s.h, N = W * H, R = K * 1.5, R2 = R * R, w = Math.max(1, Math.round(K / 2.6)), bot = H - 2.4 * K;
  const solid = i => s.m[i] != null && s.m[i] >= 0 && s.l[i] > 0, sx = new Int32Array(N).fill(-1), sy = new Int32Array(N), q = [];
  /* the edges are the silhouette and its own outline: empty space reached from the frame's edge, not the holes, lines
     and spots inside the figure */
  const hollow = i => s.m[i] == null || (s.m[i] < 0 && !s.fixed.has(i)), outside = new Uint8Array(N), fq = [];
  for (let i = 0; i < N; i++) { const X = i % W, Y = (i - X) / W; if ((X === 0 || Y === 0 || X === W - 1 || Y === H - 1) && hollow(i)) { outside[i] = 1; fq.push(i); } }
  for (let h = 0; h < fq.length; h++) { const i = fq[h], X = i % W, Y = (i - X) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = X + a, y = Y + b; if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y * W + x; if (!outside[j] && hollow(j)) { outside[j] = 1; fq.push(j); } } }
  const empty = i => outside[i] === 1, rimOf = (X, Y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = X + a, y = Y + b; if (x < 0 || y < 0 || x >= W || y >= H || empty(y * W + x)) return true; } return false; };
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (!empty(i) && (solid(i) || hollow(i) || !rimOf(X, Y))) continue; sx[i] = X; sy[i] = Y; q.push(i); }
  /* the nearest edge pixel to each, by two sweeps that carry their source (8SSED), then kept within R */
  const best = (i, X, Y, j) => { if (j < 0 || sx[j] < 0) return; const dx = X - sx[j], dy = Y - sy[j], dd = dx * dx + dy * dy; if (sx[i] < 0 || dd < (X - sx[i]) ** 2 + (Y - sy[i]) ** 2) { sx[i] = sx[j]; sy[i] = sy[j]; } };
  for (let Y = 0; Y < H; Y++) { for (let X = 0; X < W; X++) { const i = Y * W + X; if (empty(i)) continue; if (X > 0) best(i, X, Y, i - 1); if (Y > 0) { best(i, X, Y, i - W); if (X > 0) best(i, X, Y, i - W - 1); if (X < W - 1) best(i, X, Y, i - W + 1); } }
    for (let X = W - 2; X >= 0; X--) { const i = Y * W + X; if (!empty(i)) best(i, X, Y, i + 1); } }
  for (let Y = H - 1; Y >= 0; Y--) { for (let X = W - 1; X >= 0; X--) { const i = Y * W + X; if (empty(i)) continue; if (X < W - 1) best(i, X, Y, i + 1); if (Y < H - 1) { best(i, X, Y, i + W); if (X < W - 1) best(i, X, Y, i + W + 1); if (X > 0) best(i, X, Y, i + W - 1); } }
    for (let X = 1; X < W; X++) { const i = Y * W + X; if (!empty(i)) best(i, X, Y, i - 1); } }
  for (let i = 0; i < N; i++) if (sx[i] >= 0) { const X = i % W, Y = (i - X) / W; if ((X - sx[i]) ** 2 + (Y - sy[i]) ** 2 > R2) sx[i] = -1 - 1e6; }
  const L = [-.62, -.78], out = new Int8Array(N), T = Math.round(K * 2.6);
  const keep = s.keepLight; for (let i = 0; i < N; i++) { if (!solid(i) || sx[i] < 0 || s.fixed.has(i) || (keep && keep.has(s.m[i]))) continue; const X = i % W, Y = (i - X) / W; if (Y >= bot) continue; const ox = sx[i] + .5 - (X + .5), oy = sy[i] + .5 - (Y + .5), d = Math.hypot(ox, oy) || 1,
      v = (ox * L[0] + oy * L[1]) / d, t = 1 - d / (R + 1); if (Math.abs(v) <= .3 || (v > 0 && t <= .25)) continue;
      /* a part thinner than about three design pixels (a leg, a strap, a stalk) keeps its own drawn light */
      let thin = false; for (let k = 1; k <= T; k++) { const x = Math.round(X - ox / d * k), y = Math.round(Y - oy / d * k); if (x < 0 || y < 0 || x >= W || y >= H || empty(y * W + x) || s.l[y * W + x] === 0) { thin = true; break; } } if (thin) continue;
      let near = false; for (let b = -w; b <= w && !near; b++) for (let a = -w; a <= w; a++) { const x = X + a, y = Y + b; if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y * W + x; if (sx[j] === x && sy[j] === y) { near = true; break; } }
      out[i] = v > 0 ? 1 : near ? 2 : -1; }
  for (let i = 0; i < N; i++) { const o = out[i]; if (!o) continue; const l = s.l[i]; s.l[i] = o === 1 ? Math.min(4, l + (l >= 3 ? 0 : 1)) : o === -1 ? Math.max(1, l - 1) : Math.max(2, Math.min(l, 2)); }
  return s; };
const own1 = (id, front, side, o) => own(id, () => relief(front()), () => relief(side()), o);

/* ================= Giant rat (Willowbrook, Lv 3): grew large on mill grain; never stops chewing ================= */
/* a hunched grey-brown rat, flour on its back, a bitten ear, orange incisors and a long ringed pink tail; signature:
   its nibbled wedge of cheese (the Great Cheese Spill), held up to its teeth from the front, kept under a paw side-on */
const ratMats = s => ({ fur: mat(s, '#8a7e72', { lo: .4 }), head: mat(s, '#8a7e72', { lo: .4 }), furD: mat(s, '#5e544c'), belly: mat(s, '#c2b5a2'), pink: mat(s, '#d8968a'), pinkD: mat(s, '#a86a64'),
  cheese: mat(s, '#f2c94a', { hi: .42, gl: .7 }), rind: mat(s, '#d8902a') });
const RAT_TOOTH = ['#f8d070', '#c8862a'];
const ratFront = () => { const s = pane(), m = ratMats(s);
  /* on all fours as it is side-on, facing us: the head low and forward, the hunched back rising behind it, the tail
     curling out past one haunch and the cheese on the ground under its near forepaw */
  tube(s, [[10, 26], [5.5, 27.8], [3, 25.5], [3.2, 22], [5, 20.5]], 1.25, .6, m.pink); grain(s, m.pink, (x, y) => ((x + y) % 2 ? 1 : null));
  s.ell(8.5, 28.7, 1.7, .9, m.pinkD); s.ell(23.5, 28.7, 1.7, .9, m.pinkD);
  s.ell(16, 19.6, 8, 7, m.fur); relight(s, m.fur, 12, 13, 11, 10); s.ell(16, 25.4, 3.6, 2, m.belly);
  tube(s, [[12.4, 23], [12, 26.5], [12.2, 28]], 1.4, 1.1, m.furD); tube(s, [[19.6, 23], [20, 26]], 1.4, 1.1, m.furD); contact(s, [m.furD, m.belly], m.fur);
  s.ell(12.2, 28.6, 1.8, .9, m.pink);
  /* the ears, then the head: a domed skull, the snout coming toward us, foreshortened */
  s.ell(11, 15, 2.4, 2.8, m.head); s.ell(21, 15, 2.4, 2.8, m.head);
  s.ell(16, 19, 4.4, 3.8, m.head); s.ell(16, 22.2, 2.7, 2.3, m.head); relight(s, m.head, 14.5, 17, 5.5, 6); contact(s, m.head, [m.fur, m.belly], 0);
  s.ell(11, 15.4, 1.3, 1.7, m.pink, { flat: 2 }); s.ell(21, 15.4, 1.3, 1.7, m.pink, { flat: 2 });
  A.FORM.vol(s, m.head, 15.4, 18.8, 4.8, 4.6, { lift: .18 }); A.FORM.vol(s, m.head, 15.6, 22, 2.8, 2.4, { lift: .25 });
  A.FORM.cast(s, m.fur, 17, 22.5, 6.6, 4.6, 1); A.FORM.cast(s, m.fur, 16.6, 20.6, 5, 4, 0);
  /* the cheese on the ground in front, the forepaw on it */
  s.poly([[17, 29.5], [18.5, 26.5], [27, 27.8], [27, 29.5]], m.cheese); s.line(18.5, 26.5, 27, 27.8, m.rind, 3); s.line(27, 28, 27, 29, m.rind, 1);
  s.set(26, 28, null); s.set(26, 27, null);
  s.ell(20.2, 26.8, 1.6, .9, m.pink);
  s.outline();
  dots(s, [[21, 28], [24, 28], [22, 29]], m.rind, 1); dots(s, [[23, 28]], m.cheese, 4);
  s.set(22, 12, null); s.set(22, 13, null); s.set(21, 13, m.head, 0); s.set(22, 14, m.head, 0);
  dots(s, [[14, 13], [17, 13], [9, 18], [23, 18], [10, 21]], m.fur, 4);
  eye(s, 13, 17, { ink: '#1a0e12' }); eye(s, 18, 17, { ink: '#1a0e12' });
  s.fix(15, 22, '#e07a80'); s.fix(16, 22, '#e07a80'); s.fix(15, 23, '#a85a5e'); s.fix(16, 23, '#a85a5e');
  s.fix(15, 24, RAT_TOOTH[0]); s.fix(16, 24, RAT_TOOTH[0]); s.fix(15, 25, RAT_TOOTH[1]); s.fix(16, 25, RAT_TOOTH[1]);
  glint(s, [[11, 21], [10, 20], [11, 23], [10, 24], [20, 21], [21, 20], [20, 23], [21, 24]], '#c8c0b8');
  return s; };
const ratSide = () => { const s = pane(), m = ratMats(s);
  tube(s, [[7, 24], [3.5, 26.8], [1.5, 24], [2, 20.5], [4.5, 18.5]], 1.25, .6, m.pink); grain(s, m.pink, (x, y) => ((x + y) % 2 ? 1 : null));
  s.ell(14, 28.7, 1.6, .9, m.pinkD); s.ell(19.5, 28.7, 1.3, .9, m.pinkD);
  /* one hunched mass: haunch, arched back, shoulders */
  s.ell(10.5, 22, 5.6, 5.6, m.fur); s.ell(15.5, 20.5, 6.6, 5.4, m.fur); s.ell(20.5, 21.5, 4, 4.4, m.fur); relight(s, m.fur, 13, 17, 11, 9);
  s.ell(16, 25.8, 5.4, 1.8, m.belly);
  s.ell(10, 28.6, 3, 1.1, m.pink);
  /* the cheese on the ground, a paw on it */
  s.poly([[22, 29.5], [22, 25], [30, 27.5], [30, 29.5]], m.cheese); s.line(22, 25, 30, 27.5, m.rind, 3); s.line(30, 28, 30, 29, m.rind, 1);
  s.set(30, 27, null); s.set(29, 27, null); s.set(30, 28, null);
  /* the head: a domed skull drawn out to a pointed snout */
  s.ell(23.5, 18.5, 4, 3.6, m.head); s.poly([[24, 15.5], [30.5, 18.6], [30.5, 20], [25, 22]], m.head); relight(s, m.head, 24, 16, 6, 5); contact(s, m.head, m.fur);
  s.poly([[24, 21.5], [29.5, 20.2], [27, 22.5], [24, 22.5]], m.belly);
  s.ell(20.5, 14.5, 2.4, 2.8, m.head); s.ell(20.8, 14.9, 1.3, 1.7, m.pink, { flat: 2 });
  tube(s, [[21.5, 23], [23.5, 26]], 1.4, 1.1, m.fur); s.ell(24.5, 25.6, 1.6, .9, m.pink);
  s.outline();
  dots(s, [[24, 28], [27, 28], [25, 29]], m.rind, 1); dots(s, [[26, 27]], m.cheese, 4);
  s.set(19, 12, null); s.set(19, 13, m.head, 0); s.set(20, 12, m.head, 0);
  dots(s, [[12, 16], [15, 15], [9, 18], [17, 16]], m.fur, 4);
  eye(s, 24, 17, { ink: '#1a0e12' }); s.fix(31, 18, '#e07a80'); s.fix(31, 19, '#a85a5e'); s.fix(30, 18, '#c87070');
  s.fix(28, 21, RAT_TOOTH[0]); s.fix(28, 22, RAT_TOOTH[1]);
  glint(s, [[31, 16], [30, 21], [31, 22]], '#c8c0b8');
  return s; };
own1('rat', ratFront, ratSide);

/* ================= Mudling (Willowbrook, Lv 1): well mud that got up one night; personally offended by boots ========== */
/* a slumped, dripping heap of wet mud with pebbles in it and a reed sprouting from its crown, scowling brows and a sulky
   mouth; signature: the boot it has half swallowed, sole up and toe in the air, sticking out of its side */
const mudMats = s => ({ mud: mat(s, '#7a5a3a', { hi: .32, gl: .62 }), mudD: mat(s, '#56402c'), wet: mat(s, '#a8805a'), peb: mat(s, '#a09a90'), reed: mat(s, '#7aa04a'),
  boot: mat(s, '#3a2a34', { hi: .4, gl: .62 }), sole: mat(s, '#c8a878'), buckle: mat(s, '#e0b850') });
/* a boot, toe up and sole out: shaft (sx, sy) into the mud, d = +1 toe to the right, -1 to the left */
const mudBoot = (s, m, sx, sy, d) => { const X = x => sx + d * x;
  s.poly([[X(-2), sy + 3], [X(2), sy - 4], [X(5), sy - 2], [X(1), sy + 5]], m.boot);
  s.poly([[X(2), sy - 4], [X(3), sy - 9], [X(6), sy - 9], [X(7), sy - 3], [X(5), sy - 2]], m.boot); s.edges(m.boot);
  s.line(X(3), sy - 10, X(6), sy - 10, m.sole, 3); s.line(X(7), sy - 9, X(8), sy - 4, m.sole, d > 0 ? 1 : 3); s.set(X(7), sy - 10, m.sole, 4);
  s.rect(Math.min(X(1), X(3)), sy - 2, 2, 2, m.buckle); };
const mudFront = () => { const s = pane(), m = mudMats(s);
  s.ell(16, 28.6, 12.5, 1.6, m.mudD, { flat: 1 });
  tube(s, [[15.5, 12], [14.8, 7.5], [13.5, 5]], 1, .5, m.reed); tube(s, [[17.5, 12], [18.2, 8.5], [18.6, 6]], .9, .5, m.reed); s.ell(13.2, 5, 1.4, 1, m.reed);
  /* the boot it swallowed sticks out of its back, as side-on: from in front only the heel and the sole's edge show over
     its shoulder, toe away from us */
  s.poly([[7.5, 16], [8, 10], [12, 9.5], [12.5, 16]], m.boot); s.edges(m.boot); s.line(8, 9, 12, 8.6, m.sole, 3); s.line(8.5, 9.6, 11.5, 9.4, m.sole, 1);
  s.ell(16, 21, 10, 7.6, m.mud); s.ell(12, 15.5, 4.5, 3.6, m.mud); s.ell(19.5, 14.5, 4.6, 3.8, m.mud);
  s.ell(6.2, 23.5, 2.4, 2.6, m.mud); s.ell(25.5, 24, 2.4, 2.4, m.mud); relight(s, m.mud, 13, 15, 12, 11);
  /* drips running down */
  tube(s, [[8, 24], [8, 27]], 1, .7, m.mud, { flat: 2 }); tube(s, [[22, 26], [22.5, 28]], .9, .6, m.mud, { flat: 1 });
  for (const [x, y, r] of [[9, 19, 1.2], [21, 26, 1.1], [12, 25.5, 1]]) s.ell(x, y, r, r, m.peb);
  s.outline();
  dots(s, [[10, 14], [17, 12], [13, 17], [7, 21]], m.wet, 4); dots(s, [[18, 13], [11, 15], [20, 12]], m.wet, 3);
  /* the face: heavy brows down at the middle, white eyes, a sulk */
  dots(s, [[10, 17], [11, 17], [12, 17], [13, 18], [14, 18]], m.mudD, 0); dots(s, [[22, 17], [21, 17], [20, 17], [19, 18], [18, 18]], m.mudD, 0);
  eye(s, 11, 19, { kind: 'big' }); eye(s, 19, 19, { kind: 'big' });
  dots(s, [[13, 24], [14, 23], [15, 23], [16, 23], [17, 23], [18, 24]], m.mudD, 0); dots(s, [[14, 24], [17, 24]], m.mud, 3);
  return s; };
const mudSide = () => { const s = pane(), m = mudMats(s);
  s.ell(15, 28.6, 13, 1.6, m.mudD, { flat: 1 }); s.ell(2.5, 28.5, 1.8, 1, m.mudD, { flat: 1 });
  tube(s, [[17, 12], [14, 7], [10, 5]], 1, .5, m.reed); tube(s, [[19, 12], [18, 8], [16, 6]], .9, .5, m.reed); s.ell(9.5, 5, 1.4, 1, m.reed);
  /* the boot sticks out of its back */
  mudBoot(s, m, 7, 20, -1);
  s.ell(16, 21, 9.6, 7.6, m.mud); s.ell(19.5, 15, 6, 4.5, m.mud); s.ell(24, 21.5, 3.6, 4.4, m.mud); s.ell(26.5, 25.5, 2.6, 2.2, m.mud); relight(s, m.mud, 15, 15, 12, 11);
  tube(s, [[25, 25], [27, 28]], 1.2, .8, m.mud, { flat: 1 });
  for (const [x, y, r] of [[13, 18, 1.2], [10, 25, 1.1], [18, 26, 1]]) s.ell(x, y, r, r, m.peb);
  s.outline();
  dots(s, [[15, 13], [19, 11], [21, 13], [11, 17]], m.wet, 4); dots(s, [[17, 12], [23, 13]], m.wet, 3);
  dots(s, [[19, 17], [20, 17], [21, 17], [22, 18], [23, 18]], m.mudD, 0);
  eye(s, 22, 19, { kind: 'big' });
  dots(s, [[23, 24], [24, 23], [25, 23], [26, 24]], m.mudD, 0);
  return s; };
own1('mudling', mudFront, mudSide);

/* ================= Goblin (Willowbrook, Lv 5): steals first, plans later; wealth counted in shiny buttons ============ */
/* a scrawny green chibi in a ragged jerkin, ears out like jug handles (one nicked), a hook nose and a snaggle-toothed
   grin, barefoot with long toes; signature: a row of stolen buttons, none matching, down its front, and a notched knife */
const BUTTONS = ['#f0c84a', '#d8e0e8', '#e0884a', '#7ac8f0', '#f0e8d0'];
const gobMats = (s, skin = '#6fb35e', cloth = '#7a5236') => ({ skin: mat(s, skin), head: mat(s, skin), skinD: mat(s, A.mix(skin, '#1a3020', .32)), jerk: mat(s, cloth), jerkD: mat(s, A.mix(cloth, '#1a1838', .3)),
  belt: mat(s, '#3e2a1e'), knife: mat(s, '#b8c2cc', { gl: .75 }), grip: mat(s, '#6a4428') });
/* a goblin face by hand: b brow, s skin crease, n/N the nose lit and shaded, E/e the eye (light, colour), p pupil,
   m mouth, t tooth, r tongue; rows are placed with their top-left at (ox, oy) */
const GOB_EYE = '#f6d24a';
const gobGrid = (s, m, rows, ox, oy, eyeCol) => grid(s, ox, oy, rows, { b: [m.skinD, 0], s: [m.head, 1], n: [m.head, 4], N: [m.head, 3], E: A.mix(eyeCol, '#ffffff', .5), e: eyeCol, p: '#2a1c10', m: '#3a1418', t: '#f4ecd8', r: '#c84a4a' });
/* the face on the grid, then modelled round at any finer detail (third pass): the brows become one inked stroke over a
   shadowed brow, each eye a round iris in a sunk socket with its pupil and a catch-light up and to the left, the nose
   lit on its bridge with its shadow under it, the cheek on the light side lit, and a shadow under the mouth on the chin */
const gobFace = (s, m, rows, ox = 12, oy = 6, eyeCol = GOB_EYE) => { gobGrid(s, m, rows, ox, oy, eyeCol); if (!(s.K > 1) || !A.FORM) return; const F = A.FORM, at = ch => { const r = []; rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === ch) r.push([ox + i, oy + j]); })); return r; };
  const ramp = s.mats[m.head], ink = s.mats[m.skinD][0], eyes = at('E'), cx = eyes.length ? eyes.reduce((a, [x]) => a + x, 0) / eyes.length + 1 : ox + rows[0].length / 2;
  /* the brows: their blocks back to shadowed skin, then a stroke per side */
  const bs = at('b'); for (const [x, y] of bs) s.set(x, y, m.head, 1);
  for (const side of [-1, 1]) { const g = bs.filter(([x]) => (x + .5 < cx) === (side < 0)); if (!g.length) continue; g.sort((a, b) => a[0] - b[0]); const [x0, y0] = g[0], [x1, y1] = g[g.length - 1]; F.ink(s, x0 + .3, y0 + .5, x1 + .7, y1 + .5, ink, .42); }
  for (const [x, y] of eyes) F.cast(s, m.head, x + 1, y + .7, 1.9, 1.5, 1);
  /* the nose's bridge lit, its tip bright, a shadow below it */
  const ns = at('n'), Ns = at('N'); for (const [x, y] of ns) { F.dab(s, x + .45, y + .5, .55, .7, ramp[4]); }
  if (Ns.length) { const xs = Ns.map(([x]) => x), y = Ns[0][1]; F.dab(s, (Math.min(...xs) + Math.max(...xs) + 1) / 2, y + .4, (Math.max(...xs) - Math.min(...xs) + 1) / 2 + .1, .6, ramp[3]); F.cast(s, m.head, (Math.min(...xs) + Math.max(...xs) + 1) / 2 + .3, y + 1.3, 1.3, .45, 1); }
  /* the cheek on the light side */
  const left = eyes.filter(([x]) => x + 1 <= cx + .01).sort((a, b) => a[0] - b[0])[0]; if (left && eyes.length > 1) F.dab(s, left[0] + .3, left[1] + 3, .9, .55, ramp[3]);
  /* the eyes: socket, iris, pupil where the grid put it, the catch-light */
  for (const [x, y] of eyes) { const p = at('p').find(([px, py]) => Math.abs(px - x) <= 1 && py === y + 1) || [x + 1, y + 1];
    F.dab(s, x + 1, y + 1.05, 1.12, 1.1, ramp[1]); F.dab(s, x + 1, y + 1, .95, .92, eyeCol); F.dab(s, p[0] + .5, p[1] + .35, .5, .55, '#2a1c10'); F.dab(s, x + .62, y + .62, .3, .3, '#fffbe8'); }
  /* the chin under the mouth */
  const ms = at('m'); if (ms.length) { const yb = Math.max(...ms.map(([, y]) => y)), xs = ms.filter(([, y]) => y === yb).map(([x]) => x); F.cast(s, m.head, (Math.min(...xs) + Math.max(...xs) + 1) / 2, yb + 1.5, (Math.max(...xs) - Math.min(...xs) + 1) / 2 + .4, .6, 1); } };
const gobFront = () => { const s = pane(), m = gobMats(s);
  /* legs and long bare feet */
  s.rect(12, 24, 3, 4, m.skinD); s.rect(17, 24, 3, 4, m.skin); s.ell(12, 28.6, 3, 1.4, m.skinD); s.ell(20, 28.6, 3, 1.4, m.skin);
  /* the jerkin, ragged at the hem */
  slab(s, [[11, 15], [21, 15], [22, 24], [20, 25.5], [18, 24], [16, 25.5], [14, 24], [12, 25.5], [10, 24]], m.jerk); s.line(16, 16, 16, 21, m.jerkD, 1);
  s.rect(10, 21, 12, 2, m.belt);
  /* arms: the left hanging, the right holding the knife up */
  tube(s, [[10.5, 16], [9, 20], [9, 22]], 1.6, 1.3, m.skin); s.ell(9, 23, 1.7, 1.5, m.skin);
  tube(s, [[21.5, 16], [23, 19], [23.5, 21]], 1.6, 1.3, m.skin);
  s.line(24, 20, 24, 12, m.knife, 3); s.line(25, 20, 25, 13, m.knife, 1); s.set(25, 12, m.knife, 4); s.set(25, 16, null); s.rect(23, 20, 3, 3, m.grip);
  s.ell(24, 21.5, 1.7, 1.5, m.skin);
  /* ears: the right one up and out, the left one lower and nicked */
  s.poly([[11, 8], [1.5, 4], [3, 7], [11, 12.5]], m.head); s.line(10, 9.5, 4, 6, m.head, 1); s.set(5, 5, null);
  s.poly([[21, 8], [30.5, 3], [29, 7], [21, 12.5]], m.head); s.line(22, 9.5, 28, 5.5, m.head, 1);
  s.ell(16, 9.5, 6.4, 5.8, m.head); relight(s, m.head, 14, 7, 9, 7); grain(s, m.head, (x, y, l) => ((x < 9 || x > 22) && l > 1 && (y === 9 || y === 10) ? 1 : null));
  s.outline();
  s.fix(15, 16, BUTTONS[0]); s.fix(17, 17, BUTTONS[1]); s.fix(15, 18, BUTTONS[2]); s.fix(17, 19, BUTTONS[3]); s.fix(12, 17, BUTTONS[4]); s.fix(20, 18, BUTTONS[0]);
  gobFace(s, m, ['bb.....bb', '.bb...bb.', '.Ee...Ee.', '.ep...pe.', '....n....', '...NNs...', 'm.......m', '.mtmmmtm.']);
  return s; };
const gobSide = () => { const s = pane(), m = gobMats(s);
  s.rect(11, 24, 3, 4, m.skinD); s.ell(12, 28.6, 3, 1.3, m.skinD); s.rect(16, 24, 3, 4, m.skin); s.ell(19, 28.6, 3.4, 1.4, m.skin);
  tube(s, [[12, 16], [10, 20], [10, 22]], 1.4, 1.2, m.skinD);
  slab(s, [[11, 15], [20, 15], [21, 24], [19, 25.5], [17, 24], [15, 25.5], [13, 24], [11, 25.5], [10, 24]], m.jerk); s.rect(10, 21, 12, 2, m.belt);
  /* the ear swept back, the hooked nose forward */
  s.poly([[13, 7], [1.5, 2.5], [4, 7], [13, 12.5]], m.head); s.line(12, 8.5, 5, 5, m.head, 1);
  s.ell(17, 10, 6.2, 5.6, m.head); s.poly([[22, 8.5], [27, 12.5], [23, 13]], m.head); relight(s, m.head, 15, 7, 9, 7);
  /* the knife arm forward */
  tube(s, [[18, 16], [21, 19], [24, 19]], 1.6, 1.3, m.skin); s.ell(24.5, 19, 1.7, 1.6, m.skin);
  s.line(25, 17, 30, 12, m.knife, 3); s.line(26, 17, 30, 13, m.knife, 1); s.set(28, 14, null); s.rect(24, 19, 2, 3, m.grip);
  s.outline();
  s.fix(20, 16, BUTTONS[0]); s.fix(20, 18, BUTTONS[3]); s.fix(19, 20, BUTTONS[2]);
  gobFace(s, m, ['.bbb...', '..Ee...', '..ep...', '.....n.', '....NN.', '.t..s..', 'mmmmm..', '.mtm...'], 18, 6);
  return s; };
own1('goblin', gobFront, gobSide);

/* ================= Goblin slinger (Willowbrook, Lv 4): aims for the head, hits the knee, counts it anyway ========== */
/* a skinny young goblin in a mustard smock with a strap across it, a hen feather stuck in its headband, one eye
   screwed shut and its tongue out in concentration; signature: the sling whirling over its head with a pebble at the
   end of the arc, and a bulging pouch of gravel on its hip */
const slingMats = s => Object.assign(gobMats(s, '#86b062', '#a88a44'), { band: mat(s, '#8a3a2a'), strap: mat(s, '#5a3a24'), pouch: mat(s, '#7a5a3a'), peb: mat(s, '#a8a49a'), cord: mat(s, '#c8a878'), feather: mat(s, '#ece4d4') });
const slingArc = (s, cx, cy, r, a0, a1) => { for (let a = a0; a <= a1; a += .16) { const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * .7); if (s.get(x, y) == null) s.fix(x, y, (a - a0) / (a1 - a0) > .6 ? '#f0e8d0' : '#8a8470'); } };
const slingFront = () => { const s = pane(), m = slingMats(s);
  s.rect(13, 24, 2, 4, m.skinD); s.rect(17, 24, 2, 4, m.skin); s.ell(13, 28.6, 2.6, 1.3, m.skinD); s.ell(19, 28.6, 2.6, 1.3, m.skin);
  slab(s, [[12, 15], [20, 15], [21, 24], [19, 25], [17, 24], [15, 25], [13, 24], [11, 24]], m.jerk); s.line(12, 16, 19, 22, m.strap, 2); s.rect(11, 21, 10, 1, m.belt);
  /* as side-on: the sling whirling over its head in its right hand (our left), its left hand pointing at the target,
     which is us; the gravel pouch on its hip */
  s.ell(10, 22.5, 2.6, 2.4, m.pouch);
  tube(s, [[11.5, 16], [9, 13], [7.5, 9.5]], 1.5, 1.2, m.skin); s.ell(7.5, 8.6, 1.6, 1.5, m.skin);
  s.line(7, 7, 5, 3, m.cord, 2); s.ell(4, 2.5, 1.3, 1.2, m.peb);
  tube(s, [[20.5, 16], [21.5, 18], [21, 19.5]], 1.5, 1.2, m.skin); s.ell(21, 19.8, 1.7, 1.6, m.skin); A.FORM.vol(s, m.skin, 20.8, 19.6, 1.8, 1.7, { lift: .2 });
  /* swept-back ears, the head, the headband and its feather */
  s.poly([[11, 8], [3.5, 6], [5, 8], [11, 11.5]], m.head); s.poly([[21, 8], [28.5, 6], [27, 8], [21, 11.5]], m.head);
  s.ell(16, 9.5, 6, 5.5, m.head); relight(s, m.head, 14, 7, 9, 7);
  tube(s, [[10.5, 6], [8.5, 2], [7.5, -.5]], 1.2, .7, m.feather); s.line(10, 5.5, 22, 5.5, m.band, 3); s.line(10, 6.5, 22, 6.5, m.band, 1);
  s.outline();
  dots(s, [[8, 1], [7, 0]], m.band, 2); dots(s, [[9, 3], [10, 4]], m.feather, 1);
  dots(s, [[9, 22], [10, 23]], m.peb, 4); dots(s, [[11, 22]], m.peb, 3);
  slingArc(s, 7, 6, 5.5, -1.84, .36);
  gobFace(s, m, ['bbb...bb.', '.ss...Ee.', '......pe.', '....n....', '...NNs...', '.........', '..mmmr...'], 12, 7);
  return s; };
const slingSide = () => { const s = pane(), m = slingMats(s);
  s.rect(11, 24, 2, 4, m.skinD); s.ell(11.5, 28.6, 2.6, 1.3, m.skinD); s.rect(17, 24, 2, 4, m.skin); s.ell(19.5, 28.6, 2.8, 1.3, m.skin);
  /* the back arm up behind the head, whirling the sling */
  tube(s, [[12, 16], [9, 12], [8, 7.5]], 1.4, 1.2, m.skinD); s.ell(8, 7, 1.5, 1.4, m.skinD); s.line(7, 6, 4, 2, m.cord, 2); s.ell(3.5, 1.8, 1.3, 1.2, m.peb);
  slab(s, [[11, 15], [19, 15], [20, 24], [18, 25], [16, 24], [14, 25], [12, 24], [10, 24]], m.jerk); s.line(18, 16, 12, 22, m.strap, 2); s.rect(10, 21, 10, 1, m.belt);
  s.ell(10, 22.5, 2.4, 2.4, m.pouch);
  s.poly([[13, 7.5], [3.5, 5.5], [5, 8], [13, 11.5]], m.head); s.ell(17, 10, 5.8, 5.4, m.head); s.poly([[22, 8.5], [26, 12], [22.5, 12.5]], m.head); relight(s, m.head, 15, 7, 9, 7);
  tube(s, [[12.5, 6], [10, 2], [9, -.5]], 1.2, .7, m.feather); s.line(12, 5.5, 22, 5.5, m.band, 3); s.line(12, 6.5, 22, 6.5, m.band, 1);
  /* the front arm out, pointing at the target */
  tube(s, [[18, 16], [22, 17], [26, 16]], 1.5, 1.2, m.skin); s.ell(26.5, 15.8, 1.5, 1.3, m.skin);
  s.outline();
  dots(s, [[9, 22], [10, 21]], m.peb, 4);
  slingArc(s, 8, 5, 5, -2.6, -.2);
  gobFace(s, m, ['.bbb...', '..Ee...', '..ep...', '.....n.', '....NN.', '....s..', '..mmr..'], 18, 7);
  return s; };
own1('goblin_slinger', slingFront, slingSide);

/* ================= Goblin hexer (Willowbrook, Lv 7): read half a spellbook; green sparks and confident shouting ===== */
/* a goblin in a patched violet robe and a stolen striped stocking for a wizard's hat, flopping back with a bobble; its
   mouth wide open mid-shout, one hand thrust out crackling with green sparks; signature: the half of a spellbook it
   owns, held open, the back pages torn away */
const hexMats = s => Object.assign(gobMats(s, '#7aa65a', '#5c3a6e'), { patch: mat(s, '#b0904a'), hat: mat(s, '#e2d4b4'), hatR: mat(s, '#b03a3a'), cover: mat(s, '#6a3a24'), page: mat(s, '#eee2c4'), rope: mat(s, '#a88a5a') });
const SPARK = ['#f0ffb0', '#a8f060', '#5ac838'];
const sparks = (s, pts) => pts.forEach(([x, y, k]) => s.fix(x, y, SPARK[k || 0]));
const hexFront = () => { const s = pane(), m = hexMats(s);
  s.ell(12.5, 29, 2.4, 1, m.skinD); s.ell(19.5, 29, 2.4, 1, m.skin);
  slab(s, [[11, 15], [21, 15], [23.5, 28.6], [21, 27.6], [18.5, 28.6], [16, 27.6], [13.5, 28.6], [11, 27.6], [8.5, 28.6]], m.jerk); s.line(16, 22, 15, 27, m.jerkD, 1);
  s.rect(18, 23, 3, 3, m.patch); s.rect(10, 20, 13, 1, m.rope);
  /* the book in the left hand: the front cover and its pages, the back half torn off at the spine */
  tube(s, [[11, 16], [9, 19], [9.5, 21]], 1.5, 1.2, m.jerk);
  s.poly([[3, 18], [9.5, 19.5], [9.5, 24.5], [3, 23]], m.cover); s.poly([[4, 18.5], [9.5, 19.7], [9.5, 23.5], [4, 22.2]], m.page); s.poly([[9.5, 19.5], [12, 18.6], [11, 20.5], [12.5, 21.5], [11, 23], [12, 24], [9.5, 24.5]], m.page);
  s.ell(9.6, 22, 1.4, 1.3, m.skin);
  /* ears out under the hat */
  s.poly([[11, 10], [2.5, 9], [4, 11], [11, 13.5]], m.head); s.poly([[21, 10], [28.5, 11], [27, 12.5], [21, 13.5]], m.head);
  s.ell(16, 10.5, 6, 5.3, m.head); relight(s, m.head, 14, 8, 9, 7);
  /* the stocking hat: a band, the crown, the long tail flopped over to the right */
  s.ell(16, 5, 6.4, 3.4, m.hat); tube(s, [[14, 3], [8.5, 2], [5, 4.5], [4, 8]], 2.2, 1.1, m.hat); s.rect(9.5, 6, 13, 2, m.hat); s.ell(3.6, 9.4, 1.8, 1.8, m.hatR);
  swap(s, m.hat, m.hatR, (x, y) => (y === 6 || y === 7) ? false : ((x - y) >> 1) % 2 === 0);
  /* as side-on: its left hand (our right) thrust out at us at shoulder height, fingers spread, sparks off it */
  tube(s, [[21, 16.5], [23.5, 16.5], [24.5, 15]], 1.5, 1.2, m.jerk); s.ell(24.8, 14.6, 1.8, 1.7, m.skin); s.line(24, 13, 23.6, 12, m.skin, 3); s.line(26.4, 13.2, 27.4, 12.4, m.skin, 2); s.line(26.6, 14.8, 27.8, 14.6, m.skin, 2);
  s.outline();
  dots(s, [[5, 20], [6, 20], [7, 21], [5, 22], [7, 22]], m.cover, 1); s.fix(6, 21, SPARK[2]);
  sparks(s, [[28, 11, 0], [28, 10, 1], [27, 11, 1], [29, 11, 1], [28, 12, 2], [29, 16, 0], [29, 17, 2], [30, 16, 2], [26, 9, 1], [24, 10, 2], [30, 14, 1], [28, 18, 1], [31, 18, 2]]);
  gobFace(s, m, ['b.......b', '.bb...bb.', '.Ee...Ee.', '.ep...pe.', '....n....', '...NNs...', '...mmm...', '..mtrtm..', '...mmm...'], 12, 7);
  return s; };
const hexSide = () => { const s = pane(), m = hexMats(s);
  s.ell(12, 29, 2.4, 1, m.skinD); s.ell(19.5, 29, 2.6, 1, m.skin);
  slab(s, [[11, 15], [20, 15], [22.5, 28.6], [20, 27.6], [17.5, 28.6], [15, 27.6], [12.5, 28.6], [10, 27.6], [8, 28.6]], m.jerk); s.rect(9, 20, 13, 1, m.rope); s.rect(11, 23, 3, 3, m.patch);
  /* the book held to its chest, open toward us */
  s.poly([[13, 16.5], [18, 17.5], [18, 21.5], [13, 20.5]], m.cover); s.poly([[13.5, 17], [18, 17.8], [18, 20.8], [13.5, 20]], m.page); s.poly([[18, 17.5], [20, 16.8], [19, 18.5], [20.5, 19.5], [18, 21.5]], m.page);
  s.poly([[13, 9.5], [3.5, 8.5], [5, 10.5], [13, 13]], m.head);
  s.ell(17, 10.5, 5.8, 5.2, m.head); s.poly([[22, 9], [26, 12.5], [22.5, 13]], m.head); relight(s, m.head, 15, 8, 9, 7);
  s.ell(16, 5, 6.2, 3.4, m.hat); tube(s, [[13, 3], [8, 2], [4.5, 4.5], [3.5, 8]], 2.2, 1.1, m.hat); s.rect(10, 6, 13, 2, m.hat); s.ell(3.2, 9.4, 1.8, 1.8, m.hatR);
  swap(s, m.hat, m.hatR, (x, y) => (y === 6 || y === 7) ? false : ((x - y) >> 1) % 2 === 0);
  /* the front arm thrust out, sparks off the fingers */
  tube(s, [[19, 16], [23, 16.5], [26, 15]], 1.5, 1.2, m.jerk); s.ell(27, 14.6, 1.6, 1.5, m.skin);
  s.outline();
  dots(s, [[15, 18], [16, 18], [15, 19]], m.cover, 1); s.fix(16, 19, SPARK[2]);
  sparks(s, [[30, 14, 0], [30, 13, 1], [29, 14, 1], [31, 14, 1], [30, 15, 2], [29, 11, 0], [28, 10, 2], [30, 10, 2], [29, 17, 1], [31, 17, 2], [28, 12, 2]]);
  gobFace(s, m, ['.bbb...', '..Ee...', '..ep...', '.....n.', '....NN.', '...mmm.', '...mtrm', '...mmm.'], 18, 7);
  return s; };
own1('goblin_hexer', hexFront, hexSide);

/* ================= Goblin brute (Willowbrook, Lv 10): the biggest goblin in the Thicket, and it knows it ========== */
/* the opposite of a chibi: slabs of muscle (two pecs, a belly, arms like hams) with a small head sunk between its
   shoulders, a jutting underbite and two tusks, tiny eyes under one long brow, a half loaf of bread tucked in its rope
   belt; signature: the broken field gate it carries for a club, slats and brace and hinge, "hits like a falling gate" */
const bruteMats = s => { const k = '#628f44'; return Object.assign(gobMats(s, k, '#6a4a2e'), { pecL: mat(s, k), pecR: mat(s, k), belly: mat(s, '#7aa056'), arm: mat(s, k), arm2: mat(s, k), leg: mat(s, A.mix(k, '#1a3020', .25)),
  gate: mat(s, '#b48c5a', { lo: .38 }), gateD: mat(s, '#7a5a38'), iron: mat(s, '#4a4a56'), rope: mat(s, '#b09060'), tusk: mat(s, '#f2e8cc'), strap: mat(s, '#4a3020'), bread: mat(s, '#d8a058') }); };
/* a field gate: a frame of rails and slats with the light showing between, a diagonal brace and a hinge strap */
const fieldGate = (s, m, x0, y0, w, h) => { for (let i = 0; i < w; i += 3) s.rect(x0 + i, y0, 2, h, m.gate); s.rect(x0, y0, w, 2, m.gate); s.rect(x0, y0 + h - 2, w, 2, m.gate);
  s.line(x0 + 1, y0 + h - 2, x0 + w - 2, y0 + 1, m.gateD, 2); s.line(x0 + 1, y0 + h - 3, x0 + w - 3, y0 + 1, m.gateD, 3); s.rect(x0 + w - 1, y0 + 2, 2, 2, m.iron); s.rect(x0 + w - 1, y0 + h - 4, 2, 2, m.iron); };
const bruteFront = () => { const s = pane(), m = bruteMats(s);
  /* as side-on: the gate swung up behind its right shoulder (our left) in its right hand, the left fist out at us */
  fieldGate(s, m, 1, 0, 11, 11);
  s.rect(9, 23, 5, 5, m.leg); s.rect(18, 23, 5, 5, m.leg); s.ell(10.5, 28.6, 4, 1.4, m.leg); s.ell(21.5, 28.6, 4, 1.4, m.leg);
  /* the trunk in three masses, each its own volume */
  s.ell(16, 21, 7.4, 4.6, m.belly); s.ell(11.6, 15, 5.4, 4.4, m.pecL); s.ell(20.4, 15, 5.4, 4.4, m.pecR); contact(s, [m.pecL, m.pecR], m.belly); contact(s, m.pecL, m.pecR, 0);
  slab(s, [[10, 23], [22, 23], [21, 26.5], [18, 25.5], [16, 27], [14, 25.5], [11, 26.5]], m.jerk); s.rect(9, 22, 14, 2, m.rope); s.ell(19.5, 21.5, 2.4, 1.6, m.bread);
  s.line(9, 12, 21, 23, m.strap, 2);
  /* arms like hams: the right up on the gate, the left fist thrust out at us */
  s.ell(5.6, 14.5, 3.4, 3.6, m.arm); tube(s, [[5, 13], [4, 10.5], [5.5, 10]], 2.4, 2.1, m.arm); s.ell(6.2, 10.6, 2.4, 2.2, m.arm); contact(s, m.arm, [m.pecL, m.gate]);
  s.ell(26.2, 15, 3.4, 3.6, m.arm2); tube(s, [[26, 17], [25, 19.5], [23.6, 20]], 2.6, 2.2, m.arm2); s.ell(23.2, 20, 2.8, 2.6, m.arm2); A.FORM.vol(s, m.arm2, 22.8, 19.6, 3, 2.8, { lift: .2 }); contact(s, m.arm2, [m.pecR, m.belly]);
  /* the small head, sunk low; ears like cut corners */
  s.poly([[12, 7.5], [7.5, 6], [12, 10.5]], m.head); s.poly([[20, 7.5], [24.5, 6], [20, 10.5]], m.head);
  s.ell(16, 8, 4.6, 4.2, m.head); s.poly([[11.5, 9], [20.5, 9], [20, 13], [12, 13]], m.head); relight(s, m.head, 15, 6, 6, 6); contact(s, m.head, [m.pecL, m.pecR], 0);
  s.outline();
  dots(s, [[12, 6], [13, 6], [14, 7], [15, 7], [16, 7], [17, 7], [18, 7], [19, 6], [20, 6]], m.skinD, 0);
  s.fix(14, 8, '#f0d050'); s.fix(18, 8, '#f0d050'); s.fix(14, 9, '#3a2a10'); s.fix(18, 9, '#3a2a10');
  dots(s, [[13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [18, 11], [19, 11]], m.skinD, 0);
  dots(s, [[13, 10], [19, 10]], m.tusk, 4); dots(s, [[13, 9], [19, 9]], m.tusk, 3); dots(s, [[15, 10], [17, 10]], m.tusk, 3);
  dots(s, [[16, 9], [16, 10]], m.head, 4); dots(s, [[20, 21], [19, 21]], m.bread, 4);
  return s; };
const bruteSide = () => { const s = pane(), m = bruteMats(s);
  /* the gate swung up behind, about to come down */
  fieldGate(s, m, 1, 0, 11, 10);
  s.ell(9.5, 12.5, 3, 3.2, m.arm); tube(s, [[10, 14], [10.5, 11], [9.5, 9]], 2.4, 2.1, m.arm);
  s.rect(10, 23, 5, 5, m.leg); s.ell(12, 28.6, 4, 1.4, m.leg); s.rect(18, 23, 5, 5, m.leg); s.ell(21.5, 28.6, 4.2, 1.4, m.leg);
  s.ell(14, 16.5, 7.6, 6.6, m.pecL); s.ell(19, 20.5, 5.4, 4.6, m.belly); relight(s, m.pecL, 12, 12, 10, 8); contact(s, m.belly, m.pecL);
  slab(s, [[9, 23], [23, 23], [22, 26.5], [18, 25.5], [16, 27], [13, 25.5], [10, 26.5]], m.jerk); s.rect(8, 22, 16, 2, m.rope); s.ell(12, 21.5, 2.2, 1.5, m.bread);
  s.line(9, 12, 18, 23, m.strap, 2); contact(s, m.arm, m.pecL);
  /* the head thrust forward and low, the jaw out */
  s.poly([[19.5, 9.5], [21.5, 7], [21.5, 11]], m.head);
  s.ell(23, 11, 4.2, 4, m.head); s.poly([[23, 11], [28.5, 12], [28, 15.5], [22, 15]], m.head); relight(s, m.head, 22, 9, 6, 6); contact(s, m.head, [m.pecL, m.belly], 0);
  /* the fist forward */
  s.ell(19.5, 16, 3.4, 3.4, m.arm2); tube(s, [[20, 17], [24, 20], [27, 19.5]], 2.6, 2.2, m.arm2); s.ell(27.5, 19.5, 2.6, 2.5, m.arm2); relight(s, m.arm2, 21, 15, 8, 6); contact(s, m.arm2, [m.pecL, m.belly, m.head]);
  s.outline();
  dots(s, [[21, 9], [22, 9], [23, 9], [24, 9], [25, 9], [26, 9]], m.skinD, 0);
  s.fix(25, 10, '#f0d050'); s.fix(25, 11, '#3a2a10');
  dots(s, [[23, 14], [24, 14], [25, 14], [26, 14], [27, 14]], m.skinD, 0); dots(s, [[27, 13], [24, 13]], m.tusk, 4); dots(s, [[27, 12]], m.tusk, 3);
  dots(s, [[27, 11], [28, 12]], m.head, 4); dots(s, [[11, 21]], m.bread, 4);
  return s; };
own1('goblin_brute', bruteFront, bruteSide);

/* ================= Goblin raider (Willowbrook, Lv 8): one of Grubnash's farm raiders, ranked by the size of its sack == */
/* a goblin in a dark cowl with its ears out through slits, a hen's feather stuck up in the hood as a uniform, a sly
   narrow-eyed smirk, a rust-red smock, creeping with a dagger low; signature: the huge lumpy burlap sack of stolen hides
   slung over its shoulder, patched and roped, a brown-and-white calfskin hanging out of the neck */
const raidMats = s => Object.assign(gobMats(s, '#7fae5c', '#8a3e2e'), { hood: mat(s, '#3e3428'), sack: mat(s, '#c8ae80', { lo: .38 }), sackD: mat(s, '#8a7048'), hide: mat(s, '#8a5232', { hi: .34 }), feather: mat(s, '#f4ece0'), tip: mat(s, '#b0602e'), rope: mat(s, '#5a3e24') });
const raidFront = () => { const s = pane(), m = raidMats(s);
  /* the sack over its right shoulder (our left), hanging to its knee, held by the neck; the dagger low in its left
     hand (our right), the hand that holds it out in profile */
  s.ell(9, 17.5, 6.6, 8.6, m.sack); s.ell(10.5, 8.5, 3.4, 3, m.sack); relight(s, m.sack, 7, 12, 8, 11); s.rect(5, 19, 3, 3, m.sackD);
  s.poly([[13, 4.5], [9.5, 2], [5.5, 2.5], [3.5, 5.5], [5, 8], [7, 6.5], [9, 8.5], [11.5, 7]], m.hide); s.edges(m.hide); s.rect(8, 9, 5, 2, m.rope);
  s.rect(12, 24, 3, 4, m.skinD); s.rect(17, 24, 3, 4, m.skin); s.ell(12.5, 28.6, 2.8, 1.3, m.skinD); s.ell(19.5, 28.6, 2.8, 1.3, m.skin);
  slab(s, [[11, 15], [20, 15], [21, 24], [19, 25.5], [17, 24], [15, 25.5], [13, 24], [11, 25.5], [10, 24]], m.jerk); s.rect(10, 21, 11, 2, m.belt); s.line(20, 21, 12, 13, m.rope, 2);
  tube(s, [[21, 16], [22.5, 20], [22.5, 22]], 1.6, 1.3, m.skin); s.ell(22.5, 23, 1.7, 1.5, m.skin); s.line(23.5, 24, 25.5, 28, m.knife, 3); s.line(22.5, 24, 24.5, 28, m.knife, 1);
  tube(s, [[12, 16], [11, 13], [11, 11]], 1.5, 1.3, m.skin); s.ell(11, 10.5, 1.6, 1.4, m.skin);
  /* the cowl, the ears out through slits, the face in its shadow */
  s.poly([[11, 9], [3, 6], [5, 9], [11, 12]], m.head); s.poly([[20, 9], [27, 7], [25, 10], [20, 12]], m.head);
  s.ell(15.5, 9, 6.4, 6.4, m.hood); s.poly([[9.5, 9], [21.5, 9], [21.5, 15], [9.5, 15]], m.hood); relight(s, m.hood, 13, 5, 9, 9); contact(s, m.hood, m.sack, 0);
  s.ell(15.5, 10.5, 4.4, 4, m.head); relight(s, m.head, 15, 9, 6, 5); grain(s, m.head, (x, y, l) => (y <= 8 ? 1 : null));
  tube(s, [[19.5, 4], [21, 0.5]], 1.3, .8, m.feather);
  s.outline();
  dots(s, [[22, 0], [21, 0]], m.tip, 2); dots(s, [[20, 2], [19, 3]], m.feather, 1);
  for (const [x, y] of [[9, 4], [8, 4], [9, 5], [5, 5], [4, 5], [5, 6], [7, 3]]) s.fix(x, y, HIDE_SPOT_R);
  dots(s, [[7, 19], [5, 21], [6, 20]], m.rope, 1);
  gobFace(s, m, ['.........', '..bb.bb..', '..Ee.Ee..', '...n.....', '...Ns....', '..mmmmt..'], 11, 8);
  return s; };
const HIDE_SPOT_R = '#ece4d4';
const raidSide = () => { const s = pane(), m = raidMats(s);
  /* creeping on its toes, bent over under the sack */
  s.rect(11, 24, 3, 3, m.skinD); s.ell(13, 28, 2.6, 1.3, m.skinD); tube(s, [[12, 26], [13, 28]], 1.2, 1, m.skinD);
  s.rect(17, 24, 3, 4, m.skin); s.ell(20, 28.6, 2.8, 1.3, m.skin);
  slab(s, [[12, 15], [21, 15], [22, 24], [20, 25.5], [18, 24], [16, 25.5], [14, 24], [11, 24]], m.jerk); s.rect(11, 21, 11, 2, m.belt);
  s.ell(9, 14, 7.6, 7.8, m.sack); s.ell(6, 7.5, 3.6, 3.4, m.sack); relight(s, m.sack, 6, 9, 10, 10); s.rect(4, 14, 3, 3, m.sackD);
  s.poly([[1, 4.5], [4, 1.5], [8, 1.8], [9.5, 4.5], [7.5, 6.5], [5.5, 5], [3, 7]], m.hide); s.edges(m.hide); s.line(13, 11, 18, 17, m.rope, 2);
  s.poly([[16, 9], [8.5, 6.5], [10, 9.5], [16, 12]], m.head);
  s.ell(19, 10, 5.6, 5.8, m.hood); s.poly([[13.5, 9], [24, 9], [24, 15], [13.5, 15]], m.hood); relight(s, m.hood, 17, 6, 8, 8); contact(s, m.hood, m.sack, 0);
  s.ell(21, 11, 3.6, 3.8, m.head); s.poly([[23, 10], [27, 13], [23.5, 13.6]], m.head); relight(s, m.head, 21, 9, 5, 5);
  tube(s, [[17, 4.5], [16, 0.5]], 1.3, .8, m.feather);
  tube(s, [[20, 16], [23, 19], [25.5, 21]], 1.6, 1.3, m.skin); s.ell(26, 21.5, 1.6, 1.5, m.skin); s.line(27, 22, 31, 20, m.knife, 3); s.line(27, 23, 31, 21, m.knife, 1);
  s.outline();
  dots(s, [[16, 0], [15, 0]], m.tip, 2);
  for (const [x, y] of [[3, 3], [4, 3], [3, 4], [7, 4], [8, 4], [7, 5], [6, 2]]) s.fix(x, y, HIDE_SPOT_R);
  gobFace(s, m, ['.bb...', '.Ee...', '..n...', '..Ns..', '.mmmt.'], 21, 9);
  return s; };
own1('goblin_raider', raidFront, raidSide);

/* ================= Brambleback (Willowbrook, Lv 2): a hedgerow urchin that roots in the potato rows ============== */
/* a round little hog-nosed creature, all soft brown face and belly, whose back is a tangle of living bramble: arched
   green canes with red thorns; signature: ripe blackberries and one white bramble flower growing among its spines */
const bramMats = s => ({ fur: mat(s, '#a07a58'), face: mat(s, '#c8a07a'), cane: mat(s, '#5a8a3a', { lo: .42 }), caneD: mat(s, '#3e6a2c'), thorn: mat(s, '#b05a3a'), berry: mat(s, '#4a2a5a', { hi: .45, gl: .75 }), petal: mat(s, '#f4f0e4'), nose: mat(s, '#3a2626') });
/* the bramble back: overlapping arched canes, each with a few thorns */
const canes = (s, m, cx, cy, rx, ry, n, side) => { s.ell(cx, cy, rx, ry, m.caneD); relight(s, m.caneD, cx - rx * .3, cy - ry * .4, rx, ry, { max: 3 });
  for (let i = 0; i < n; i++) { const a = Math.PI * (1.08 + i * .84 / (n - 1)), x = cx + Math.cos(a) * rx * .78, y = cy + Math.sin(a) * ry * .78; const tx = x + Math.cos(a) * 3.4 + (side || 0), ty = y + Math.sin(a) * 3.4 - .6;
    tube(s, [[cx + Math.cos(a) * rx * .3, cy + Math.sin(a) * ry * .3], [x, y], [tx, ty]], 1.3, .6, m.cane); s.set(Math.round(tx + Math.cos(a)), Math.round(ty + Math.sin(a)), m.thorn, 2); } };
const bramFront = () => { const s = pane(), m = bramMats(s);
  /* low to the ground as it is side-on, the bramble back the same height, the face down in front with the snout
     coming toward us and its dark nose on the end */
  s.ell(11.5, 28.6, 2.2, 1, m.fur); s.ell(20.5, 28.6, 2.2, 1, m.fur);
  canes(s, m, 16, 21, 10.6, 7.4, 7, 0);
  s.ell(16, 23.4, 5.4, 4.4, m.face); relight(s, m.face, 15, 21, 7, 6);
  s.ell(16, 26, 2.5, 1.9, m.face); A.FORM.vol(s, m.face, 15.6, 25.6, 2.6, 2, { lift: .2 }); s.ell(16, 25.6, 1.4, 1.1, m.nose);
  s.outline();
  /* berries and a flower in the canes */
  for (const [x, y] of [[8, 17], [21, 14], [12, 14], [24, 19]]) { s.set(x, y, m.berry, 3); s.set(x + 1, y, m.berry, 2); s.set(x, y + 1, m.berry, 2); s.set(x + 1, y + 1, m.berry, 1); s.fix(x, y, '#c8a8e0'); }
  for (const [x, y] of [[17, 13], [16, 12], [18, 12], [16, 14], [18, 14]]) s.set(x, y, m.petal, 3); s.fix(17, 13, '#f0c840');
  eye(s, 13, 21, { ink: '#1e1214' }); eye(s, 18, 21, { ink: '#1e1214' });
  s.fix(15, 25, '#6a4040'); s.fix(17, 25, '#6a4040'); dots(s, [[15, 28], [16, 28], [17, 28]], m.fur, 0);
  glint(s, [[12, 24], [20, 24]], '#e8a090');
  return s; };
const bramSide = () => { const s = pane(), m = bramMats(s);
  s.ell(10, 28.6, 2.2, 1, m.fur); s.ell(19, 28.6, 2.2, 1, m.fur);
  canes(s, m, 13.5, 21, 10, 7.4, 7, -1);
  /* the face pushed forward, a long pink-tipped snout */
  s.ell(21, 23, 4.6, 4.4, m.face); s.poly([[22, 21], [29, 24], [28.6, 26], [22, 26.5]], m.face); relight(s, m.face, 21, 21, 6, 5);
  s.ell(12, 25.6, 7, 2.6, m.fur); s.ell(28.6, 24.6, 1.3, 1.2, m.nose);
  s.outline();
  for (const [x, y] of [[6, 16], [17, 13], [4, 20], [20, 16]]) { s.set(x, y, m.berry, 3); s.set(x + 1, y, m.berry, 2); s.set(x, y + 1, m.berry, 2); s.set(x + 1, y + 1, m.berry, 1); s.fix(x, y, '#c8a8e0'); }
  for (const [x, y] of [[12, 12], [11, 11], [13, 11], [11, 13], [13, 13]]) s.set(x, y, m.petal, 3); s.fix(12, 12, '#f0c840');
  eye(s, 22, 22, { ink: '#1e1214' }); glint(s, [[24, 25]], '#e8a090'); dots(s, [[25, 27], [26, 27], [27, 27]], m.fur, 0);
  return s; };
own1('brambleback', bramFront, bramSide);

/* ================= Lantern moth (Willowbrook, Lv 3): a big dusk moth with a lamp for a tail ===================== */
/* dusty gold wings with dark veins and a ringed eye-spot on each, a fluffy cream collar, feathery antennae and two big
   dark eyes; signature: its abdomen glows like a little lantern, ribbed and amber, throwing a pool of light on the
   ground beneath it */
const mothMats = s => ({ wing: mat(s, '#c8a050', { lo: .42 }), wingB: mat(s, '#a8803c'), vein: mat(s, '#6a4a2a'), fluff: mat(s, '#f0e4c8'), body: mat(s, '#7a5a3a'), lamp: s.mat(['#6a3410', '#e0802a', '#f8b040', '#ffe080', '#fffbe0']), spot: mat(s, '#d0602a'), feel: mat(s, '#d8c8a0') });
const LIGHT_POOL = ['#5a4a2a', '#7a6430', '#9a8038'];
const pool = (s, cx, w) => { for (let x = -w; x <= w; x++) { const k = Math.abs(x) / w; s.fix(cx + x, 30, LIGHT_POOL[k < .35 ? 2 : k < .7 ? 1 : 0]); if (k < .5) s.fix(cx + x, 29, LIGHT_POOL[k < .25 ? 1 : 0]); } };
const mothFront = () => { const s = pane(), m = mothMats(s);
  /* flying at us as it flies side-on: the wings raised in a V over its back, the legs hanging, the lantern abdomen
     trailing behind and below the furry thorax, glowing under it */
  for (const d of [-1, 1]) { const X = x => 16 + d * x;
    s.poly([[X(1), 14], [X(6), 15], [X(10), 18], [X(8.5), 21.5], [X(3.5), 20.5], [X(1), 17]], m.wingB);
    s.poly([[X(1), 13], [X(4), 7], [X(9), 2.5], [X(13.5), 2], [X(15), 5], [X(12.5), 10.5], [X(5), 15]], m.wing);
    s.line(X(2), 12, X(12), 4, m.vein, 1); s.line(X(3), 13.5, X(13), 8, m.vein, 1); s.line(X(2), 16.5, X(7), 20, m.vein, 1);
    s.ell(X(9.5), 6.5, 2.4, 2.2, m.spot, { flat: 2 }); s.ell(X(9.5), 6.5, 1.2, 1, m.vein, { flat: 1 }); }
  relight(s, m.wing, 10, 2, 16, 12, { max: 3 }); s.edges(m.wingB);
  /* the legs, the lantern behind, the thorax, the head */
  s.ell(16, 21, 2.8, 3, m.lamp);
  for (const d of [-1, 1]) for (const [x0, x1, y1] of [[2, 4.6, 21.5], [2.8, 6, 19.8], [2.4, 5.4, 22.6]]) s.line(16 + d * x0, 17, 16 + d * x1, y1, m.body, 1);
  s.ell(16, 15.6, 3.3, 2.9, m.fluff); s.ell(16, 12.8, 2.5, 2.1, m.body);
  tube(s, [[15, 11], [13, 7], [10.5, 5.5]], .9, .6, m.feel); tube(s, [[17, 11], [19, 7], [21.5, 5.5]], .9, .6, m.feel);
  s.outline();
  for (const y of [20, 22]) { s.set(14, y, m.lamp, 1); s.set(18, y, m.lamp, 1); } s.set(16, 21, m.lamp, 4); s.set(16, 23, m.lamp, 4);
  for (const [x, y] of [[12, 7], [11, 6], [20, 7], [21, 6], [13, 8], [19, 8]]) s.fix(x, y, '#e8d8b0');
  eye(s, 14, 12, { kind: 'big', white: '#2a2a3a', ink: '#120e1a' }); eye(s, 17, 12, { kind: 'big', white: '#2a2a3a', ink: '#120e1a' }); s.fix(15, 12, '#3a3446'); s.fix(18, 12, '#3a3446');
  for (const [x, y] of [[11, 24], [21, 24], [16, 26], [13, 25], [19, 25]]) s.fix(x, y, '#ffe08a'); s.fix(16, 27, '#c89a40');
  pool(s, 16, 7);
  return s; };
const mothSide = () => { const s = pane(), m = mothMats(s);
  /* the far wing raised behind, the near wing raised in front */
  s.poly([[13, 13], [9, 4], [12, 1], [18, 3], [19, 10]], m.wingB); s.edges(m.wingB);
  s.poly([[14, 14], [5, 8], [3, 3], [7, 1], [14, 2], [19, 9], [18, 14]], m.wing); relight(s, m.wing, 8, 3, 12, 10, { max: 3 });
  s.line(16, 13, 6, 3, m.vein, 1); s.line(16, 12, 13, 2, m.vein, 1); s.line(15, 14, 4, 6, m.vein, 1); s.ell(10, 6, 2.4, 2.2, m.spot, { flat: 2 }); s.ell(10, 6, 1.2, 1, m.vein, { flat: 1 });
  /* legs hanging, the lantern abdomen trailing back and down */
  for (const [x0, x1] of [[17, 18], [19, 21], [21, 24]]) s.line(x0, 17, x1, 22, m.body, 1);
  s.ell(12, 20, 5, 3, m.lamp); s.ell(19, 15.5, 3.6, 3, m.fluff); s.ell(22.5, 14.5, 2.4, 2.2, m.body);
  tube(s, [[23, 12.5], [25, 8], [28.5, 6]], .9, .6, m.feel);
  s.outline();
  for (const x of [9, 11, 13]) { s.set(x, 19, m.lamp, 4); s.set(x, 22, m.lamp, 1); } s.set(15, 20, m.lamp, 2);
  for (const [x, y] of [[26, 7], [27, 6], [25, 9], [28, 7]]) s.fix(x, y, '#e8d8b0');
  s.fix(23, 14, '#ffffff'); s.fix(24, 14, '#2a2a3a'); s.fix(23, 15, '#2a2a3a'); s.fix(24, 15, '#120e1a');
  for (const [x, y] of [[6, 21], [12, 25], [17, 23], [8, 24]]) s.fix(x, y, '#ffe08a');
  pool(s, 12, 7);
  return s; };
own1('lanternmoth', mothFront, mothSide, { flies: true });

/* ================= Rilljaw (Willowbrook, Lv 6): a stream newt that has started coming up into the reed ponds ====== */
/* a low, wet, teal newt with dark spots, an orange sail along its back and frilly orange gills behind its head;
   signature: its oversized underslung jaw of needle teeth, with a pink shrimp still hanging out of it */
const rillMats = s => ({ skin: mat(s, '#4f9c91', { lo: .4 }), head: mat(s, '#4f9c91', { lo: .4 }), belly: mat(s, '#b8d8b0'), fin: mat(s, '#e09048', { hi: .35 }), gill: mat(s, '#e86a5a'), leg: mat(s, '#3e7e76'), jaw: mat(s, '#3a7a72'), shrimp: mat(s, '#f08a7a') });
const RILL_SPOT = '#2a5a54', RILL_MOUTH = '#2a1018', RILL_TOOTH = '#f4f0e0';
const rillFront = () => { const s = pane(), m = rillMats(s);
  /* low on its four splayed legs as it is side-on, coming at us: the sail along its back seen end-on as a spiny crest
     over its head, the frilly gills fanned out either side, the broad flat head and the great underslung jaw */
  s.poly([[13.5, 18], [14, 12.5], [15, 14], [16, 10.5], [17, 14], [18, 12.5], [18.5, 18]], m.fin); s.edges(m.fin);
  for (const x of [14, 16, 18]) s.line(x, x === 16 ? 11.5 : 13.5, x, 17, m.fin, 1);
  /* the far (hind) legs in shadow, the body behind the head */
  tube(s, [[11, 24], [9, 26.5], [9.5, 28.6]], 1.2, 1, m.jaw); tube(s, [[21, 24], [23, 26.5], [22.5, 28.6]], 1.2, 1, m.jaw);
  s.ell(16, 22.5, 7, 4.2, m.skin); relight(s, m.skin, 13, 19, 9, 6); s.ell(16, 25.6, 5, 1.4, m.belly);
  /* the near forelegs splayed out, webbed feet */
  tube(s, [[10.5, 22], [7, 24.5], [6, 28.4]], 1.5, 1.1, m.leg); tube(s, [[21.5, 22], [25, 24.5], [26, 28.4]], 1.5, 1.1, m.leg);
  s.line(4.5, 29, 7.5, 29, m.leg, 2); s.line(24.5, 29, 27.5, 29, m.leg, 2); s.line(8, 29, 11, 29, m.jaw, 1); s.line(21, 29, 24, 29, m.jaw, 1);
  /* the gills behind the head, three frills a side */
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) tube(s, [[16 + d * 4.5, 17.5 + i * 1.5], [16 + d * (8.2 + i * .4), 14 + i * 2.6]], 1, .7, m.gill);
  /* the head: broad and flat, the eyes up on its corners */
  s.ell(16, 18.4, 5.8, 3.2, m.head); s.ell(12.6, 16.4, 1.8, 1.4, m.head); s.ell(19.4, 16.4, 1.8, 1.4, m.head); relight(s, m.head, 14, 15.5, 7, 4);
  s.poly([[10.5, 20.5], [21.5, 20.5], [21, 24.5], [11, 24.5]], m.jaw); s.edges(m.jaw); contact(s, m.jaw, m.skin, 0); contact(s, m.head, m.fin, 0);
  s.outline();
  /* the gape: needle teeth top and bottom, the shrimp hanging out of the front */
  for (let x = 11; x <= 21; x++) s.set(x, 21, m.jaw, 0); for (let x = 12; x <= 20; x += 2) { s.fix(x, 20, RILL_TOOTH); s.fix(x + 1, 21, RILL_TOOTH); }
  s.ell(18, 23, .8, .8, m.shrimp); dots(s, [[17, 22], [18, 24], [19, 25], [19, 26]], m.shrimp, 2); s.fix(19, 27, '#c85a5a');
  for (const [x, y] of [[9, 22], [22, 21], [14, 23], [20, 17], [11, 18]]) s.fix(x, y, RILL_SPOT);
  eye(s, 12, 15, { kind: 'big', white: '#e8e070', ink: '#1a1418' }); eye(s, 19, 15, { kind: 'big', white: '#e8e070', ink: '#1a1418' });
  glint(s, [[14, 16], [7, 21]], '#d8f4f0');
  return s; };
const rillSide = () => { const s = pane(), m = rillMats(s);
  /* a paddle tail with a fin along it, the sail down the back */
  tube(s, [[10, 23], [5, 22], [1.5, 19.5]], 2.4, 1, m.skin); s.poly([[2, 18], [8, 18.5], [12, 18], [6, 16]], m.fin);
  s.poly([[8, 19], [9, 14], [11, 15], [12, 11], [14, 14], [16, 10], [18, 14], [20, 12], [21, 15], [23, 18]], m.fin); s.edges(m.fin);
  for (const [x, y] of [[12, 11], [16, 10], [20, 12], [9, 14]]) s.line(x, y + 1, x + (x < 15 ? 1 : 0), 18, m.fin, 1);
  /* far legs, the body, near legs splayed */
  tube(s, [[13, 25], [12, 28.4]], 1.2, 1, m.jaw); tube(s, [[20, 25], [21, 28.4]], 1.2, 1, m.jaw);
  s.ell(15, 22.5, 7.6, 4.2, m.skin); relight(s, m.skin, 13, 19, 9, 6); s.ell(15.5, 25.5, 6, 1.5, m.belly);
  tube(s, [[11, 24], [8.5, 27], [9.5, 28.6]], 1.5, 1.1, m.leg); tube(s, [[19, 24], [17.5, 27], [18.5, 28.6]], 1.5, 1.1, m.leg); s.line(8, 29, 11, 29, m.leg, 2); s.line(17, 29, 20, 29, m.leg, 2);
  /* the head, the gills behind it, the big underslung jaw open */
  for (let i = 0; i < 3; i++) tube(s, [[21, 18 + i * 1.6], [18.5 - i * .5, 14.5 + i * 2.6]], 1, .7, m.gill);
  s.ell(24, 18.5, 4.4, 3.4, m.head); s.poly([[24, 16], [30.5, 18], [30, 20], [24, 20.5]], m.head); relight(s, m.head, 23, 16, 6, 4);
  s.poly([[21, 21], [31, 22.5], [30, 25.5], [22, 25]], m.jaw); s.edges(m.jaw); contact(s, m.jaw, m.skin, 0);
  s.outline();
  for (let x = 23; x <= 30; x++) s.set(x, 21, m.jaw, 0); for (let x = 24; x <= 30; x += 2) { s.fix(x, 20, RILL_TOOTH); s.fix(x + 1, 21, RILL_TOOTH); }
  s.ell(30, 23, .8, .8, m.shrimp); dots(s, [[29, 22], [30, 24], [31, 25], [31, 26]], m.shrimp, 2); s.fix(31, 27, '#c85a5a');
  for (const [x, y] of [[11, 20], [16, 19], [19, 22], [8, 22], [26, 17]]) s.fix(x, y, RILL_SPOT);
  eye(s, 25, 17, { kind: 'big', white: '#e8e070', ink: '#1a1418' });
  glint(s, [[22, 16], [14, 19]], '#d8f4f0');
  return s; };
own1('rilljaw', rillFront, rillSide);

/* ================= Tattercap (Willowbrook, Lv 9): a mushroom imp that pulls washing off the lines ================ */
/* a stubby cream stalk with gills under a wide mauve cap, the cap's edge torn into tatters with a hole through it and
   pale spots; a wicked grin under the brim; signature: a wooden clothes peg clipped to the front of its cap's brim (on its left) and a stolen
   striped sock it runs off with, trailing like a flag (Wren sews the ones she catches tiny hats) */
const tatMats = s => ({ cap: mat(s, '#8e4470', { lo: .45, hi: .3, gl: .5 }), capU: mat(s, '#6e3858'), gill: mat(s, '#d8c0a0'), stalk: mat(s, '#ece0c6', { lo: .3 }), peg: mat(s, '#d8b07a'), pegD: mat(s, '#8a9098'), sock: mat(s, '#e8e4dc'), sockR: mat(s, '#5a8ac8') });
const tatCap = (s, m, cx, w, tilt) => { /* dome, the torn hem, the hole */
  s.ell(cx, 11, w, 7.4, m.cap); s.rect(cx - w, 11, w * 2 + 1, 3, m.cap);
  /* the hem torn into tatters: hanging strips and bites out of it */
  for (let x = Math.ceil(cx - w); x <= cx + w; x++) { const k = ((x - cx + 20) * 5) % 7; if (k < 2) { s.set(x, 14, m.cap, 2); s.set(x, 15, m.cap, 1); } else if (k === 4 || k === 5) { s.set(x, 13, null); if (k === 4) s.set(x, 12, null); } }
  relight(s, m.cap, cx - 1 + tilt, 10, w + 2, 9); for (const [a, b] of [[4, 7], [5, 7], [4, 8], [5, 8]]) s.set(cx + a, b, null); };
const peg = (s, m, x, y) => { s.rect(x, y, 2, 7, m.peg); s.set(x, y + 3, m.pegD, 2); s.set(x + 1, y + 3, m.pegD, 2); s.line(x, y + 4, x + 1, y + 4, m.pegD, 1); };
const tatFront = () => { const s = pane(), m = tatMats(s);
  /* running at us as it runs side-on: the sock flying out behind it in the hand swung back (its right, our left), its
     left hand reaching forward toward us, one foot planted and the other knee up mid-stride */
  s.poly([[11, 18], [6, 17], [2.5, 18], [1.5, 20.5], [4, 21.5], [10, 21]], m.sock); s.edges(m.sock); swap(s, m.sock, m.sockR, (x, y) => x % 3 === 0);
  tube(s, [[11.5, 19], [9.5, 19.4]], 1.3, 1.1, m.stalk); s.ell(9.2, 19.4, 1.4, 1.3, m.stalk);
  s.ell(12.5, 28.6, 2.6, 1.3, m.stalk);
  s.ell(16, 21.5, 5.4, 6.6, m.stalk); relight(s, m.stalk, 14, 18, 7, 8);
  tube(s, [[18.5, 25.5], [19.5, 26.6]], 1.7, 1.5, m.stalk); s.ell(19.8, 27.4, 2.3, 1.4, m.stalk);
  tube(s, [[20, 19.5], [21.4, 21]], 1.3, 1.2, m.stalk); s.ell(21.8, 21.6, 1.7, 1.6, m.stalk); A.FORM.vol(s, m.stalk, 21.6, 21.4, 1.8, 1.7, { lift: .2 }); A.FORM.cast(s, m.stalk, 20.8, 23.6, 1.6, .7, 1);
  s.ell(16, 14.6, 8, 2.2, m.gill, { flat: 2 });
  tatCap(s, m, 16, 12, 0);
  peg(s, m, 21, 11);
  s.outline();
  for (let x = 9; x <= 23; x++) if (s.get(x, 15) === m.gill) s.set(x, 15, m.gill, x % 2 ? 1 : 2);
  for (const [x, y] of [[11, 6], [15, 4], [8, 10], [17, 9], [24, 11]]) { s.fix(x, y, '#f8ecf0'); s.fix(x + 1, y, '#e0c4d4'); s.fix(x, y + 1, '#d8b8cc'); }
  /* the face under the brim: wide eyes, a wicked grin */
  eye(s, 13, 18, { kind: 'big' }); eye(s, 18, 18, { kind: 'big' }); dots(s, [[12, 17], [13, 17], [19, 17], [20, 17]], m.stalk, 0);
  dots(s, [[13, 22], [14, 23], [15, 23], [16, 23], [17, 23], [18, 22]], m.stalk, 0); s.fix(15, 24, '#4a2a3a'); s.fix(16, 24, '#4a2a3a');
  s.fix(12, 21, '#e8a0a0'); s.fix(19, 21, '#e8a0a0');
  return s; };
const tatSide = () => { const s = pane(), m = tatMats(s);
  /* running: the sock trailing behind like a flag */
  s.poly([[9, 17], [9, 20], [3, 21], [1, 19.5], [2, 17.5]], m.sock); s.edges(m.sock); swap(s, m.sock, m.sockR, (x, y) => x % 3 === 0);
  tube(s, [[13, 19], [10.5, 18.5]], 1.3, 1.1, m.stalk); s.ell(10, 18.4, 1.4, 1.3, m.stalk);
  tube(s, [[14, 25], [11, 28]], 1.6, 1.3, m.stalk); s.ell(10.6, 28.6, 2.4, 1.2, m.stalk);
  s.ell(16, 21.5, 5, 6.4, m.stalk); relight(s, m.stalk, 14, 18, 7, 8);
  tube(s, [[17, 26], [20, 28.4]], 1.6, 1.3, m.stalk); s.ell(21, 28.6, 2.6, 1.2, m.stalk);
  tube(s, [[19, 19], [22.5, 20], [24, 18.5]], 1.3, 1.1, m.stalk);
  s.ell(15.5, 14.8, 8, 2, m.gill, { flat: 2 });
  tatCap(s, m, 15, 12, -2);
  peg(s, m, 17, 11);
  s.outline();
  for (let x = 8; x <= 22; x++) if (s.get(x, 15) === m.gill) s.set(x, 15, m.gill, x % 2 ? 1 : 2);
  for (const [x, y] of [[9, 7], [14, 4], [6, 10], [16, 9], [22, 11]]) { s.fix(x, y, '#f8ecf0'); s.fix(x + 1, y, '#e0c4d4'); s.fix(x, y + 1, '#d8b8cc'); }
  eye(s, 19, 18, { kind: 'big' }); dots(s, [[18, 17], [19, 17]], m.stalk, 0);
  dots(s, [[17, 22], [18, 23], [19, 23], [20, 22]], m.stalk, 0); s.fix(19, 24, '#4a2a3a'); s.fix(21, 21, '#e8a0a0');
  return s; };
own1('tattercap', tatFront, tatSide);

/* ================= Thicket spider (Willowbrook, Lv 6): the size of a dinner plate and twice as pleased to see you == */
/* a leggy olive spider up on tiptoe, legs banded pale at every joint, a round abdomen marked with a bramble-leaf
   chevron, two big glossy eyes and four small ones over a pair of fangs set in a delighted grin; signature: the line
   of its own good silk, the stuff bowstrings are made of, running from its spinnerets */
const spiMats = s => ({ body: mat(s, '#5a6448', { lo: .42 }), abd: mat(s, '#5a6448', { lo: .42 }), leg: mat(s, '#5a6644', { hi: .34 }), legF: mat(s, '#3c4430'), band: mat(s, '#c8c08a'), mark: mat(s, '#a8a858'), fang: mat(s, '#e8dcc0') });
const SILK = ['#f4f0e8', '#b8b4ac'];
/* a jointed leg: hip, knee up high, foot on the ground; a pale band at the knee */
const spiLeg = (s, m, mat2, hx, hy, kx, ky, fx, fy) => { s.line(hx, hy, kx, ky, mat2, 3); s.line(hx, hy + 1, kx, ky + 1, mat2, 1); s.line(kx, ky, fx, fy, mat2, 2); s.line(kx + (fx > kx ? 1 : -1), ky + 1, fx, fy, mat2, 1); s.set(kx, ky, m.band, 4); s.set(Math.round((kx + fx) / 2), Math.round((ky + fy) / 2), m.band, 2); s.set(fx, fy, m.band, 2); };
const spiFront = () => { const s = pane(), m = spiMats(s);
  /* the silk line from above */
  for (let y = 0; y <= 8; y++) s.fix(16, y, SILK[y % 3 === 0 ? 1 : 0]);
  /* the abdomen behind, up high */
  s.ell(16, 13, 6.4, 5.4, m.abd); relight(s, m.abd, 15, 11, 7, 6);
  /* back legs first (darker), then front legs */
  for (const d of [-1, 1]) { const X = x => 16 + d * x;
    spiLeg(s, m, m.legF, X(4), 18, X(10), 12, X(13), 28); spiLeg(s, m, m.legF, X(4), 19, X(8), 14, X(9), 29);
    spiLeg(s, m, m.leg, X(4), 20, X(12), 15, X(15), 29); spiLeg(s, m, m.leg, X(3), 21, X(6), 17, X(6), 29); }
  /* the head and thorax */
  s.ell(16, 20.5, 5, 4.4, m.body); relight(s, m.body, 15, 18, 6, 5); contact(s, m.body, m.abd, 0);
  s.outline();
  for (const [x, y] of [[16, 10], [15, 11], [17, 11], [14, 12], [18, 12], [16, 13], [16, 15]]) s.set(x, y, m.mark, 3);
  /* the faces: two big glossy eyes, four small, fangs in a grin */
  eye(s, 13, 19, { kind: 'big', white: '#3a2a30', ink: '#0e0a0e' }); eye(s, 18, 19, { kind: 'big', white: '#3a2a30', ink: '#0e0a0e' });
  s.fix(14, 19, '#2a1a20'); s.fix(19, 19, '#2a1a20'); for (const [x, y] of [[12, 17], [15, 17], [17, 17], [20, 17]]) s.fix(x, y, '#c83a3a');
  dots(s, [[13, 22], [14, 23], [15, 23], [16, 23], [17, 23], [18, 22]], m.body, 0); s.fix(14, 24, '#e8dcc0'); s.fix(17, 24, '#e8dcc0'); s.fix(14, 25, '#a89a7a'); s.fix(17, 25, '#a89a7a');
  return s; };
const spiSide = () => { const s = pane(), m = spiMats(s);
  /* far legs (darker), then the abdomen raised behind, the silk line it came down on */
  for (const [hx, kx, ky, fx] of [[17, 10, 12, 5], [18, 15, 11, 12], [19, 21, 11, 20], [20, 26, 13, 28]]) spiLeg(s, m, m.legF, hx, 18, kx, ky, fx, 29);
  s.ell(10, 15, 6.2, 5.4, m.abd); relight(s, m.abd, 9, 13, 7, 6);
  s.ell(20, 18.5, 4.6, 3.8, m.body); relight(s, m.body, 19, 16, 6, 5); contact(s, m.body, m.abd, 0);
  for (const [hx, kx, ky, fx] of [[18, 8, 14, 3], [19, 13, 13, 9], [21, 22, 12, 23], [22, 28, 15, 30]]) spiLeg(s, m, m.leg, hx, 20, kx, ky, fx, 29);
  s.outline();
  for (const [x, y] of [[9, 11], [8, 12], [10, 12], [7, 13], [11, 13], [9, 14], [9, 16]]) s.set(x, y, m.mark, 3);
  for (let y = 0; y <= 9; y++) s.fix(8 - (y >> 2), y, SILK[y % 3 === 0 ? 1 : 0]);
  eye(s, 22, 16, { kind: 'big', white: '#3a2a30', ink: '#0e0a0e' }); s.fix(23, 16, '#2a1a20'); s.fix(21, 15, '#c83a3a'); s.fix(24, 15, '#c83a3a');
  s.fix(24, 20, '#e8dcc0'); s.fix(24, 21, '#e8dcc0'); s.fix(24, 22, '#a89a7a'); dots(s, [[21, 20], [22, 20], [23, 20]], m.body, 0);
  return s; };
own1('thicket_spider', spiFront, spiSide);

/* ================= Mossback spider (Mossbarrow, Lv 12): lets moss grow on its back to pass for a rock ============ */
/* squat, short-legged and heavy: almost all of it is a grey field boulder furred with moss, a sprig of tiny flowers and
   a toadstool on top, with only a row of red eyes and two hooked fangs showing under the front edge; signature: the
   rock-and-moss back itself ("It is not a rock") */
const mossMats = s => ({ rock: mat(s, '#8a8a84', { lo: .42 }), moss: mat(s, '#6a9a44', { hi: .32 }), mossD: mat(s, '#4a6e32'), leg: mat(s, '#5a4e3a'), legF: mat(s, '#3a3428'), under: mat(s, '#3a3628'), cap: mat(s, '#c84a3a'), stem: mat(s, '#ece0c4'), fang: mat(s, '#d8c8a0') });
const mossTop = (s, m, cx, cy, rx, ry) => { s.ell(cx, cy + 1, rx, ry - 1, m.rock); s.ell(cx - rx * .45, cy - ry * .25, rx * .5, ry * .62, m.rock); s.ell(cx + rx * .4, cy - ry * .35, rx * .52, ry * .66, m.rock);
  relight(s, m.rock, cx - rx * .3, cy - ry * .5, rx * 1.05, ry * 1.1);
  swap(s, m.rock, m.moss, (x, y) => y < cy - ry * .15 + Math.sin(x * 1.1) * 1.8); swap(s, m.moss, m.mossD, (x, y) => (x * 3 + y * 5) % 7 === 0 || (x * 5 + y) % 11 === 0);
  /* two cracks in the stone */
  for (const [x0, y0, pts] of [[cx - rx * .5, cy + 2, [[1, 1], [2, 1], [2, 2], [3, 3]]], [cx + rx * .3, cy + 1, [[0, 1], [1, 2], [0, 3], [1, 4]]]]) for (const [a, b] of pts) if (s.get(Math.round(x0 + a), Math.round(y0 + b)) === m.rock) s.set(x0 + a, y0 + b, m.rock, 0); };
const mossLeg = (s, mm, hx, hy, kx, ky, fx) => { tube(s, [[hx, hy], [kx, ky], [fx, 29]], 1.1, .8, mm, { flat: 2 }); s.set(kx, ky, mm, 4); s.set(kx, ky + 1, mm, 3); };
const mossFront = () => { const s = pane(), m = mossMats(s); s.keepLight = new Set([m.leg, m.legF]);
  for (const d of [-1, 1]) { const X = x => 16 + d * x;
    mossLeg(s, m.legF, X(9), 20, X(14), 14.5, X(15)); mossLeg(s, m.legF, X(7), 22, X(12.5), 18, X(13)); }
  s.ell(16, 24, 7, 3.4, m.under);
  mossTop(s, m, 16, 17, 12, 8.6);
  /* a toadstool and a sprig of flowers on top */
  for (const d of [-1, 1]) { const X = x => 16 + d * x; mossLeg(s, m.leg, X(6), 23, X(9.5), 21.5, X(9.5)); mossLeg(s, m.leg, X(3), 24, X(5), 23, X(4.5)); }
  s.rect(21, 7, 1, 3, m.stem); s.ell(21.5, 6.5, 2.4, 1.4, m.cap); s.line(10, 9, 10, 6, m.mossD, 2);
  s.outline();
  s.fix(20, 6, '#f4e4d8'); s.fix(22, 6, '#f4e4d8');
  for (const [x, y] of [[9, 5], [11, 6], [10, 4]]) s.fix(x, y, '#f0e8f8'); s.fix(10, 5, '#f0c840');
  /* the eyes and fangs under the rim */
  for (const x of [12, 14, 18, 20]) s.fix(x, 25, '#e83a2a'); s.fix(15, 25, '#ff8a6a'); s.fix(17, 25, '#ff8a6a'); s.fix(15, 26, '#a81a1a'); s.fix(17, 26, '#a81a1a');
  s.fix(14, 27, '#d8c8a0'); s.fix(18, 27, '#d8c8a0'); s.fix(14, 28, '#8a7a5a'); s.fix(18, 28, '#8a7a5a');
  return s; };
const mossSide = () => { const s = pane(), m = mossMats(s); s.keepLight = new Set([m.leg, m.legF]);
  for (const [hx, kx, ky, fx] of [[8, 2, 15, 1], [12, 8, 18, 6], [17, 20, 18, 20], [20, 27, 15, 29]]) mossLeg(s, m.legF, hx, 21, kx, ky, fx);
  s.ell(22, 23, 4, 3, m.under);
  mossTop(s, m, 14, 18, 12, 8.4);
  for (const [hx, kx, ky, fx] of [[10, 5, 19, 3.5], [14, 12, 22, 10.5], [18, 22, 21.5, 23], [21, 28, 18, 30]]) mossLeg(s, m.leg, hx, 23, kx, ky, fx);
  s.rect(9, 8, 1, 3, m.stem); s.ell(9.5, 7.5, 2.4, 1.4, m.cap); s.line(18, 10, 18, 7, m.mossD, 2);
  s.outline();
  s.fix(8, 7, '#f4e4d8'); s.fix(10, 7, '#f4e4d8');
  for (const [x, y] of [[17, 6], [19, 7], [18, 5]]) s.fix(x, y, '#f0e8f8'); s.fix(18, 6, '#f0c840');
  for (const [x, y] of [[24, 22], [26, 23]]) s.fix(x, y, '#e83a2a'); s.fix(25, 22, '#ff8a6a'); s.fix(25, 23, '#a81a1a');
  s.fix(26, 25, '#d8c8a0'); s.fix(26, 26, '#8a7a5a');
  return s; };
own1('mossback_spider', mossFront, mossSide);

/* ================= Haunted scarecrow (Mossbarrow, Lv 16): straw and old grudges; moves when you're not looking ===== */
/* a burlap sack for a head with a stitched grin and a candle-glow behind the eye holes, a battered straw hat, a patched
   coat on a crossbar with straw bursting from the cuffs, hem and collar, stuck on its post; signature: the crow that
   rides on its hat brim and won't leave */
const scareMats = s => ({ sack: mat(s, '#c8a878', { lo: .38 }), hat: mat(s, '#d8b860', { lo: .4 }), band: mat(s, '#8a3a2a'), coat: mat(s, '#7a4a3a', { lo: .38 }), patch: mat(s, '#6a7a4a'), straw: mat(s, '#e8c860'), post: mat(s, '#6a4e32'), coatF: mat(s, '#583428'), crow: mat(s, '#3e3c52', { hi: .45, gl: .7 }), beak: mat(s, '#e0a040'), stitch: mat(s, '#3a2418') });
const GLOW = ['#fff2a0', '#ffb040', '#a84a10'];
const straws = (s, m, pts) => pts.forEach(([x, y, dx, dy]) => { s.line(x, y, x + dx, y + dy, m.straw, 3); });
const crow = (s, m, x, y, d = 1) => { s.ell(x, y, 2.6, 2, m.crow); s.ell(x + d * 2, y - 2, 1.8, 1.6, m.crow); s.poly([[x - d * 2, y], [x - d * 5, y + 2], [x - d * 2, y + 2]], m.crow); s.line(x + d * 3.5, y - 2, x + d * 5, y - 1.5, m.beak, 3); };
const scareFront = () => { const s = pane(), m = scareMats(s);
  /* the post, then the legs dangling either side of it */
  s.rect(15, 22, 2, 8, m.post); s.rect(12, 24, 2, 4, m.coat); s.rect(18, 24, 2, 4, m.coat); straws(s, m, [[12, 28, -1, 1], [13, 28, 0, 1], [18, 28, 0, 1], [19, 28, 1, 1]]);
  /* the coat, patched, straw at the hem */
  slab(s, [[11, 13], [21, 13], [22, 25], [10, 25]], m.coat); s.rect(18, 20, 3, 3, m.patch); s.line(16, 14, 16, 24, m.coat, 1);
  straws(s, m, [[11, 25, -1, 2], [13, 25, 0, 2], [20, 25, 1, 2], [17, 25, 0, 1]]);
  /* off its crossbar as it is side-on, both arms reaching out at us: the sleeves come toward us end-on, its left (our
     right) higher, straw fingers clawing out of the cuffs */
  const cuff = (x, y, r, mm, k) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + k; s.line(Math.round(x + Math.cos(a) * r * .5), Math.round(y + Math.sin(a) * r * .5), Math.round(x + Math.cos(a) * (r + 1.3)), Math.round(y + Math.sin(a) * (r + 1.2)), m.straw, 3); }
    s.ell(x, y, r, r * .9, mm); A.HAND.relight(s, mm, x - r * .4, y - r * .5, r * 1.2, r * 1.2); s.ell(x + .2, y + .2, r * .5, r * .45, m.straw, { flat: 2 }); };
  tube(s, [[11.4, 14.4], [10.4, 17.4]], 1.6, 1.8, m.coatF); cuff(10.2, 18.4, 1.9, m.coatF, .4);
  tube(s, [[20.6, 14.2], [21.6, 15.4]], 1.7, 2, m.coat); cuff(21.8, 15.8, 2.3, m.coat, 0); contact(s, m.coat, m.coatF);
  /* the sack head tied at the neck, the hat */
  s.ell(16, 9, 5.4, 4.8, m.sack); s.rect(13, 13, 7, 1, m.stitch);
  s.ell(16, 3.5, 4, 2.4, m.hat); s.rect(7, 5, 18, 2, m.hat); s.rect(12, 4, 9, 1, m.band); s.set(9, 6, null); s.set(23, 5, null);
  crow(s, m, 9.5, 3, -1);
  s.outline();
  /* the face: two burnt holes with a glow behind, a stitched grin */
  s.fix(13, 9, GLOW[0]); s.fix(14, 9, GLOW[1]); s.fix(13, 10, GLOW[1]); s.fix(14, 10, GLOW[2]); s.fix(18, 9, GLOW[0]); s.fix(19, 9, GLOW[1]); s.fix(18, 10, GLOW[1]); s.fix(19, 10, GLOW[2]);
  for (let x = 12; x <= 20; x++) s.set(x, 12, m.stitch, x % 2 ? 0 : 2); for (const x of [13, 15, 17, 19]) s.set(x, 11, m.stitch, 0);
  for (const [x, y] of [[19, 21], [20, 20]]) s.set(x, y, m.stitch, 0);
  s.fix(7, 1, '#f0d040'); s.fix(6, 1, '#1a1418');
  for (const [x, y] of [[15, 13], [17, 13], [14, 13]]) s.fix(x, y, '#e8c860');
  return s; };
const scareSide = () => { const s = pane(), m = scareMats(s);
  s.rect(14, 22, 2, 8, m.post); s.rect(12, 24, 2, 4, m.coat); s.rect(17, 24, 2, 4, m.coat); straws(s, m, [[12, 28, -1, 1], [17, 28, 1, 1], [18, 28, 1, 1]]);
  /* off its crossbar now: both arms reaching for you, the far one lower, straw fingers clawing */
  s.rect(18, 17, 8, 2, m.coatF); straws(s, m, [[26, 17, 2, -1], [26, 18, 2, 1]]);
  slab(s, [[10, 13], [20, 13], [21, 25], [9, 25]], m.coat); s.rect(11, 18, 3, 3, m.patch);
  straws(s, m, [[10, 25, -1, 2], [13, 25, 0, 2], [19, 25, 1, 2], [9, 14, -2, -1], [9, 15, -2, 0]]);
  s.rect(16, 13, 12, 3, m.coat); s.line(17, 15, 27, 15, m.coat, 1); straws(s, m, [[28, 13, 2, -2], [28, 14, 3, 0], [28, 15, 2, 2]]); contact(s, m.coat, [m.patch, m.coatF]);
  /* the sack head leaning forward, the hat tipped down over it, the crow on the brim */
  s.ell(17, 9, 5.2, 4.8, m.sack); s.poly([[21, 8], [24, 10], [21, 12]], m.sack); s.rect(14, 13, 7, 1, m.stitch);
  s.ell(16, 3.6, 4, 2.4, m.hat); s.poly([[8, 5], [26, 4.5], [26, 6.5], [8, 7]], m.hat); s.rect(12, 4, 9, 1, m.band);
  crow(s, m, 10, 3, -1);
  s.outline();
  s.fix(20, 9, GLOW[0]); s.fix(21, 9, GLOW[1]); s.fix(20, 10, GLOW[1]); s.fix(21, 10, GLOW[2]);
  for (let x = 17; x <= 23; x++) s.set(x, 12, m.stitch, x % 2 ? 0 : 2); for (const x of [18, 20, 22]) s.set(x, 11, m.stitch, 0);
  s.fix(8, 1, '#f0d040'); s.fix(7, 1, '#1a1418');
  return s; };
own1('scarecrow', scareFront, scareSide);

/* ================= The Rootbound (Mossbarrow, Lv 17): the wood's sleepers, stirring ============================== */
/* a tall, stooped figure of oak bark lashed round and round with pale living roots, moss on its shoulders, arms so long
   the root-fingers drag, roots spreading from its feet into the ground; a long knotted face caught mid-yawn, eyes still
   heavy-lidded and glowing green; signature: the crown of oak leaves and acorns sprouting from its head */
const rootMats = s => ({ bark: mat(s, '#5a4230', { lo: .42 }), head: mat(s, '#6a5038', { lo: .42 }), arm: mat(s, '#4e3a2a'), root: mat(s, '#ccae7a', { lo: .38 }), rootD: mat(s, '#8a7048'), moss: mat(s, '#788754', { hi: .32 }),
  leaf: mat(s, '#6a9a3a', { hi: .35 }), acorn: mat(s, '#c8a060'), cup: mat(s, '#6a4a2a'), hole: s.mat(['#120a06', '#1a100a', '#22160e', '#22160e', '#22160e']) });
const ROOT_EYE = ['#e8ffb0', '#a8e040'];
const wrap = (s, m, pts) => pts.forEach(([a, b]) => tube(s, [a, b], .9, .8, m.root));
const rootFront = () => { const s = pane(), m = rootMats(s);
  /* roots out into the ground */
  for (const [a, b] of [[[13, 27], [6, 29.4]], [[14, 28], [10, 29.6]], [[18, 28], [22, 29.6]], [[19, 27], [27, 29.4]]]) tube(s, [a, b], 1, .5, m.rootD);
  tube(s, [[13.5, 21], [13, 28]], 2.2, 2.4, m.bark); tube(s, [[18.5, 21], [19, 28]], 2.2, 2.4, m.bark);
  /* the trunk, lashed with roots */
  s.poly([[10, 12], [22, 12], [21, 23], [11, 23]], m.bark); s.ell(16, 13.5, 6.6, 3, m.bark); relight(s, m.bark, 13, 12, 9, 12);
  wrap(s, m, [[[10.5, 14], [21, 19]], [[21.5, 14.5], [11, 21]], [[11, 22], [21, 23]], [[13, 21], [14, 27]], [[19, 21], [18, 27]]]);
  /* long arms, root fingers dragging */
  tube(s, [[10, 13], [7, 18], [5.5, 24]], 2, 1.6, m.arm); for (const [x, y] of [[3, 28.6], [5, 29], [7.5, 28.6]]) tube(s, [[5.5, 24.5], [x, y]], 1, .6, m.arm);
  tube(s, [[22, 13], [25, 18], [26.5, 24]], 2, 1.6, m.arm); for (const [x, y] of [[24.5, 28.6], [27, 29], [29, 28.6]]) tube(s, [[26.5, 24.5], [x, y]], 1, .6, m.arm); contact(s, m.arm, [m.bark, m.root]);
  s.ell(10, 12, 3, 1.8, m.moss); s.ell(22, 12, 3, 1.8, m.moss);
  /* the head: long and knotted, the leaf crown */
  s.ell(16, 7.6, 4.4, 5, m.head); relight(s, m.head, 15, 6, 6, 6);
  for (const [x, y] of [[9.5, 4], [12, 1.6], [16, 0.8], [20, 1.6], [22.5, 4], [11, 5.5], [21, 5.5]]) s.ell(x, y, 2.6, 1.8, m.leaf);
  s.outline();
  for (const [x, y] of [[12, 3], [20, 3]]) { s.set(x, y, m.cup, 2); s.set(x, y + 1, m.acorn, 3); s.set(x + 1, y + 1, m.acorn, 2); s.set(x + 1, y, m.cup, 1); }
  /* heavy-lidded eyes and a yawn */
  dots(s, [[13, 6], [14, 6], [18, 6], [19, 6]], m.head, 0); s.fix(13, 7, ROOT_EYE[0]); s.fix(14, 7, ROOT_EYE[1]); s.fix(18, 7, ROOT_EYE[1]); s.fix(19, 7, ROOT_EYE[0]);
  s.ell(16, 10.5, 1.4, 1.8, m.hole, { flat: 2 }); s.set(16, 8, m.head, 4); s.set(16, 9, m.head, 3);
  for (const [x, y] of [[13, 16], [19, 20], [15, 22]]) s.set(x, y, m.root, 4);
  return s; };
const rootSide = () => { const s = pane(), m = rootMats(s);
  for (const [a, b] of [[[11, 27], [3, 29.4]], [[12, 28], [7, 29.6]], [[18, 28], [22, 29.6]]]) tube(s, [a, b], 1, .5, m.rootD);
  /* the far arm hanging behind */
  tube(s, [[12, 13], [10, 19], [9.5, 24]], 1.8, 1.4, m.rootD); for (const [x, y] of [[7.5, 28.6], [10, 29]]) tube(s, [[9.5, 24.5], [x, y]], .9, .6, m.rootD);
  tube(s, [[13, 21], [12, 28]], 2.2, 2.4, m.bark); tube(s, [[17, 21], [18.5, 28]], 2.2, 2.4, m.bark);
  /* the trunk stooped forward */
  s.poly([[11, 13], [20, 11], [21, 22], [11, 23]], m.bark); s.ell(16, 12.5, 5.6, 3, m.bark); relight(s, m.bark, 14, 12, 8, 12);
  wrap(s, m, [[[11, 15], [20.5, 19]], [[20.5, 13], [11.5, 21]]]);
  s.ell(15, 11, 3.6, 1.8, m.moss);
  /* the head pushed forward, the leaf crown */
  s.ell(21, 8, 4.2, 4.6, m.head); s.poly([[23, 6], [27, 9], [24, 11]], m.head); relight(s, m.head, 20, 6, 6, 6); contact(s, m.head, m.bark);
  for (const [x, y] of [[16, 4], [18.5, 1.8], [22, 1.6], [25, 3.6], [17, 6]]) s.ell(x, y, 2.6, 1.8, m.leaf);
  /* the near arm reaching forward and down, root fingers spread */
  tube(s, [[18, 13], [23, 17], [26, 22]], 2, 1.6, m.arm); for (const [x, y] of [[26, 28.6], [28.5, 28], [30, 25.6]]) tube(s, [[26.5, 22.5], [x, y]], 1, .6, m.arm); contact(s, m.arm, [m.bark, m.root]);
  s.outline();
  for (const [x, y] of [[18, 2], [23, 2]]) { s.set(x, y, m.cup, 2); s.set(x, y + 1, m.acorn, 3); }
  dots(s, [[22, 6], [23, 6]], m.head, 0); s.fix(22, 7, ROOT_EYE[1]); s.fix(23, 7, ROOT_EYE[0]);
  s.ell(23.5, 10.5, 1.2, 1.4, m.hole, { flat: 2 });
  return s; };
own1('rootbound', rootFront, rootSide);

/* ================= Poacher (Mossbarrow, Lv 11): sets snares in the Bramble glades; carries an axe for arguments ==== */
/* a stubbled, narrow-eyed man in olive and brown, a coil of snare wire on his belt and a brace of rabbits at his hip, a
   hatchet in his fist; signature: he wears a whole wolf pelt as a hood, ears up, the wolf's upper jaw and fangs over his
   brow and its grey fur falling over his shoulders like a cape */
const poachMats = s => ({ skin: mat(s, '#c89a74'), coat: mat(s, '#4e5434'), trous: mat(s, '#5a4a32'), boot: mat(s, '#33261c'), belt: mat(s, '#2e2016'),
  pelt: mat(s, '#857c70', { lo: .4 }), peltD: mat(s, '#5a5248'), pale: mat(s, '#d8d4cc'), wood: mat(s, '#7a5a36'), steel: mat(s, '#b8c0c8', { gl: .78 }), rab: mat(s, '#8a7058'), wire: mat(s, '#c8c8c0') });
const STUBBLE = '#8a6650';
const poachFront = () => { const s = pane(), m = poachMats(s);
  /* the stalking crouch of the side view, knees bent out, the hatchet raised over his shoulder ready */
  tube(s, [[13, 22], [11, 25], [12, 28]], 1.6, 1.4, m.trous); tube(s, [[19, 22], [21, 25], [20, 28]], 1.6, 1.4, m.trous); s.ell(12, 28.6, 2.8, 1.3, m.boot); s.ell(20, 28.6, 2.8, 1.3, m.boot);
  /* the pelt cape behind his shoulders */
  s.poly([[9, 12], [23, 12], [25, 22], [21, 20], [16, 23], [11, 20], [7, 22]], m.pelt); relight(s, m.pelt, 12, 12, 10, 10);
  slab(s, [[11, 14], [21, 14], [21, 24], [11, 24]], m.coat); s.rect(11, 20, 10, 2, m.belt); s.fix(16, 20, '#c8a048');
  /* the rabbits on his left hip, hung by the feet */
  for (const x of [8, 10]) { s.ell(x, 23.5, 1.4, 2.8, m.rab); s.line(x, 26, x - 1, 28, m.rab, 2); }
  s.line(8, 20, 11, 20, m.belt, 2);
  /* arms: the hatchet up in his left fist (our right), the hand he walks it with in profile */
  tube(s, [[11, 15], [9.5, 19], [10, 21]], 1.5, 1.3, m.coat); tube(s, [[21, 15], [24, 15.5], [24, 11.5]], 1.5, 1.3, m.coat);
  s.line(23.5, 15, 25, 3.5, m.wood, 2); s.poly([[24.5, 2.5], [29, 1], [29.5, 5.5], [25.5, 6]], m.steel); s.edges(m.steel); s.ell(24.3, 11, 1.6, 1.5, m.skin); s.ell(10, 21.5, 1.5, 1.4, m.skin);
  /* the face under the wolf's jaw */
  s.ell(16, 11, 4.6, 4.2, m.skin); relight(s, m.skin, 15, 9, 6, 5);
  /* the wolf's head worn as a hood: ears up, its eyes on his crown, its upper jaw and fangs over his forehead, its
     forelegs knotted across his chest */
  s.poly([[9.5, 6], [10, 0], [14, 4]], m.peltD); s.poly([[22.5, 6], [22, 0], [18, 4]], m.pelt);
  s.ell(16, 5, 6.8, 3.6, m.pelt); s.rect(9.5, 5, 3, 4, m.pelt); s.rect(19.5, 5, 3, 4, m.pelt); relight(s, m.pelt, 13, 3, 9, 6);
  s.poly([[12, 6], [20, 6], [19.5, 8.6], [12.5, 8.6]], m.pale);
  tube(s, [[10.5, 13], [14, 16], [16, 16.6]], 1.2, 1, m.peltD); tube(s, [[21.5, 13], [18, 16], [16, 16.6]], 1.2, 1, m.peltD); s.ell(16, 16.6, 1.4, 1.2, m.peltD);
  s.outline();
  s.fix(15, 6, '#22181c'); s.fix(16, 6, '#22181c'); s.fix(17, 6, '#22181c'); s.fix(16, 7, '#3a3034');
  for (const x of [13, 15, 17, 19]) s.fix(x, 9, '#f4ecd8'); s.fix(13, 10, '#c8c0b0'); s.fix(19, 10, '#c8c0b0');
  s.fix(12, 4, '#f2b030'); s.fix(20, 4, '#f2b030'); s.fix(13, 4, '#3a2a10'); s.fix(19, 4, '#3a2a10'); dots(s, [[11, 2], [11, 3], [21, 2], [21, 3]], m.peltD, 1);
  /* narrow, sideways eyes; stubble; a flat mouth */
  s.fix(13, 12, '#2a1c1f'); s.fix(14, 12, '#f4efe4'); s.fix(18, 12, '#2a1c1f'); s.fix(19, 12, '#f4efe4'); dots(s, [[13, 11], [14, 11], [18, 11], [19, 11]], m.skin, 0);
  for (const [x, y] of [[13, 14], [15, 15], [17, 15], [19, 14], [14, 15], [18, 15]]) s.fix(x, y, STUBBLE); dots(s, [[15, 14], [16, 14], [17, 14]], m.skin, 0);
  for (const [x, y] of [[20, 19], [19, 18], [20, 17], [21, 18]]) s.fix(x, y, '#c8c8c0');
  s.fix(26, 2, '#ffffff'); dots(s, [[8, 22], [10, 22]], m.rab, 4);
  return s; };
const poachSide = () => { const s = pane(), m = poachMats(s);
  /* a stalking crouch, knees bent */
  tube(s, [[13, 22], [11, 25], [12, 28]], 1.6, 1.4, m.trous); s.ell(13, 28.6, 2.8, 1.3, m.boot);
  tube(s, [[17, 22], [20, 25], [19, 28]], 1.6, 1.4, m.trous); s.ell(20.5, 28.6, 2.8, 1.3, m.boot);
  s.poly([[11, 9], [17, 11], [16.5, 18], [12, 19.5], [8.5, 17]], m.pelt); relight(s, m.pelt, 10, 10, 8, 9);
  slab(s, [[12, 13], [20, 13], [21, 23], [12, 23]], m.coat); s.rect(12, 19, 9, 2, m.belt);
  for (const x of [11, 13]) { s.ell(x, 23, 1.4, 2.8, m.rab); s.line(x, 25.5, x - 1, 27.5, m.rab, 2); }
  /* the face, the wolf's head over it, muzzle forward */
  s.ell(19, 10.5, 4, 4.2, m.skin); s.poly([[22, 10], [24, 12], [22, 12.6]], m.skin); relight(s, m.skin, 18, 9, 5, 5);
  s.poly([[14, 5], [15, -0.5], [17.5, 4]], m.peltD); s.ell(17.5, 5.6, 5.2, 3.4, m.pelt); s.poly([[18, 3.6], [27.5, 5.6], [27.5, 8.2], [19, 8.4]], m.pelt); s.poly([[12.5, 6], [12, 12], [15.5, 9]], m.pelt); relight(s, m.pelt, 15, 3, 8, 7);
  tube(s, [[17, 11], [19, 14.5]], 1.2, 1, m.peltD);
  s.poly([[19, 7.8], [27, 8.2], [25.5, 9.4], [19, 9.4]], m.pale);
  /* the hatchet raised over his shoulder, ready */
  tube(s, [[19, 15], [22, 17], [24, 14]], 1.6, 1.3, m.coat); s.ell(24.4, 13.4, 1.6, 1.5, m.skin);
  s.line(23, 17, 26, 6, m.wood, 2); s.poly([[25, 5], [30, 3.5], [30.5, 8.5], [26, 8.5]], m.steel); s.edges(m.steel);
  s.outline();
  s.fix(27, 6, '#22181c'); s.fix(27, 5, '#3a3034'); for (const x of [20, 22, 24, 26]) s.fix(x, 9, '#f4ecd8'); s.fix(20, 10, '#c8c0b0'); s.fix(20, 5, '#f2b030'); dots(s, [[15, 2], [15, 3]], m.peltD, 1); for (const x of [19, 20]) s.fix(x, 15, '#e8dcc8');
  s.fix(21, 11, '#2a1c1f'); s.fix(22, 11, '#f4efe4'); dots(s, [[21, 10], [22, 10]], m.skin, 0);
  for (const [x, y] of [[20, 14], [22, 13], [21, 14], [19, 13]]) s.fix(x, y, STUBBLE); dots(s, [[21, 13], [22, 13]], m.skin, 0);
  s.fix(29, 4, '#ffffff');
  return s; };
own1('poacher', poachFront, poachSide);

/* ================= Barrow ghoul (Mossbarrow, Lv 14): climbed out of the old barrows and liked the fresh air ======= */
/* a gaunt grey-green thing in a crouch, knees out, ribs showing, arms long enough to walk on its knuckles, the rags of
   its burial shroud round its middle, stringy hair over sunken sockets with pinprick lights in them; signature: the
   gold torc of a barrow chieftain still round its neck, and the grave-smell rising off it in green wisps */
const ghoulMats = s => ({ skin: mat(s, '#8a9a7a', { lo: .42 }), head: mat(s, '#8a9a7a', { lo: .42 }), limb: mat(s, '#748466'), limbF: mat(s, '#55634c'), shroud: mat(s, '#c8c2aa', { lo: .36 }), hair: mat(s, '#3e423a'),
  gold: mat(s, '#e0b040', { hi: .4, gl: .7 }), dirt: mat(s, '#5a4a36') });
const WISP = ['#b8e08a', '#6a9a5a'];
const GHOUL_EYE = '#e8ffb0';
const ghoulFront = () => { const s = pane(), m = ghoulMats(s);
  /* frog-crouched legs, knees out, clawed feet */
  tube(s, [[13, 21], [8.5, 23], [10, 28.4]], 1.8, 1.4, m.limb); tube(s, [[19, 21], [23.5, 23], [22, 28.4]], 1.8, 1.4, m.limb);
  for (const [x, d] of [[10, -1], [22, 1]]) { s.line(x, 29, x + d * 2.5, 29, m.limb, 2); s.line(x, 29, x - d * 1.5, 29, m.limb, 2); }
  /* long arms down to the ground, knuckles on it */
  tube(s, [[10, 12], [5.5, 18], [4.5, 27]], 1.7, 1.3, m.limbF); tube(s, [[22, 12], [26.5, 18], [27.5, 27]], 1.7, 1.3, m.limbF);
  for (const [x, d] of [[4.5, -1], [27.5, 1]]) for (const k of [-1, 0, 1]) s.line(x + k, 27, x + k + d * .5, 29, m.limbF, 1);
  /* hunched as it is side-on: the curved back rising behind the head, bony shoulders up, ribs, the shroud rags */
  s.ell(16, 15, 6.8, 6.2, m.skin); s.ell(9.8, 13.2, 2.6, 2.2, m.skin); s.ell(22.2, 13.2, 2.6, 2.2, m.skin); relight(s, m.skin, 13, 10, 9, 8);
  for (const y of [17, 19, 21]) { s.line(10, y, 12, y + 1, m.skin, 1); s.line(22, y, 20, y + 1, m.skin, 1); }
  s.poly([[10, 22.4], [22, 22.4], [22, 24.5], [20, 27], [18, 24.5], [16, 28], [14, 24.5], [12, 27], [10, 24.5]], m.shroud); s.edges(m.shroud); s.line(12, 24, 20, 24, m.dirt, 1);
  /* the head thrust forward and low, in front of its chest; hair hanging */
  s.ell(16, 15.6, 4.4, 4, m.head); s.poly([[12.6, 16], [19.4, 16], [18.4, 20.2], [13.6, 20.2]], m.head); relight(s, m.head, 15, 14, 6, 5); A.FORM.vol(s, m.head, 15.2, 15.4, 5, 5.2, { lift: .16 }); contact(s, m.head, m.skin, 0);
  for (const x of [12, 20]) s.line(x, 13, x + (x < 16 ? -.5 : .5), 18.5, m.hair, 1); s.ell(16, 12.2, 3.8, 1.3, m.hair);
  /* the torc at its throat, under the chin */
  s.ell(16, 21, 3.6, 1.1, m.gold); s.set(16, 21, null);
  s.outline();
  s.set(16, 21, m.skin, 1);
  /* sunken sockets, pinprick eyes, a lipless mouth of jagged teeth */
  for (const [x, y] of [[13, 15], [14, 15], [13, 16], [14, 16], [18, 15], [19, 15], [18, 16], [19, 16]]) s.set(x, y, m.head, 0); s.fix(14, 16, GHOUL_EYE); s.fix(18, 16, GHOUL_EYE);
  for (let x = 14; x <= 18; x++) s.set(x, 19, m.head, 0); s.fix(15, 19, '#d8d0b0'); s.fix(17, 19, '#d8d0b0'); s.fix(16, 19, '#b8b090');
  s.set(15, 21, m.gold, 4); s.set(17, 21, m.gold, 4);
  for (const [x, y, k] of [[11, 6, 0], [10, 4, 1], [21, 7, 0], [22, 5, 1], [16, 5, 1], [13, 3, 1], [19, 2, 0]]) s.fix(x, y, WISP[k]);
  return s; };
const ghoulSide = () => { const s = pane(), m = ghoulMats(s);
  /* the far limbs */
  tube(s, [[12, 20], [15, 23], [12, 28.4]], 1.6, 1.3, m.limbF); s.line(11, 29, 14, 29, m.limbF, 2);
  tube(s, [[19, 13], [21, 20], [21.5, 28.4]], 1.5, 1.2, m.limbF); s.line(20, 29, 23, 29, m.limbF, 2);
  /* the back curved high, the shroud rags hanging */
  s.ell(13, 15, 6.4, 5.6, m.skin); s.ell(18.5, 15, 4, 4, m.skin); relight(s, m.skin, 12, 11, 9, 7);
  for (const x of [10, 13, 16]) s.line(x, 13, x + 1, 17, m.skin, 1);
  s.poly([[7, 17], [15, 18], [14, 21], [12, 24], [11, 21], [9, 24], [8, 20]], m.shroud); s.edges(m.shroud);
  /* the near leg folded under, foot clawed */
  tube(s, [[10, 19], [15, 21], [11.5, 28.4]], 1.9, 1.4, m.limb); s.line(11, 29, 15, 29, m.limb, 2);
  /* the head thrust forward and low, hair hanging, the torc at its throat */
  s.ell(23.5, 15, 4.4, 4, m.head); s.poly([[25, 14], [29, 16.5], [27, 19], [24, 18.5]], m.head); relight(s, m.head, 23, 13, 5, 5); contact(s, m.head, m.skin);
  for (const x of [20.5, 21.5, 22.5]) s.line(x, 12, x - .5, 19, m.hair, 1); s.ell(22.5, 11.5, 3.4, 1.4, m.hair);
  s.ell(20.5, 18.5, 1.6, 2.6, m.gold);
  /* the near arm reaching forward, claws down */
  tube(s, [[19, 15], [24, 21], [27, 25]], 1.8, 1.3, m.limb); for (const k of [-1, 0, 1]) s.line(27 + k, 25, 28.5 + k, 28.6, m.limb, 1); contact(s, m.limb, [m.skin, m.shroud]);
  s.outline();
  for (const [x, y] of [[25, 14], [26, 14], [25, 15], [26, 15]]) s.set(x, y, m.head, 0); s.fix(26, 15, GHOUL_EYE);
  for (let x = 26; x <= 28; x++) s.set(x, 17, m.head, 0); s.fix(27, 16, '#d8d0b0'); s.fix(28, 18, '#d8d0b0');
  s.set(20, 17, m.gold, 4);
  for (const [x, y, k] of [[10, 7, 0], [8, 5, 1], [14, 6, 0], [12, 3, 1], [6, 8, 1]]) s.fix(x, y, WISP[k]);
  return s; };
own1('barrow_ghoul', ghoulFront, ghoulSide);

/* ================= Grave robber (Mossbarrow, Lv 15): digs up the barrows by night, swings the shovel at questions === */
/* a lean figure in a dark coat and a flat cap, a red muffler pulled up over nose and mouth so only a pair of shifty eyes
   show, a bulging sack on his back with a stolen gilt candlestick poking out; signature: the dirt-caked spade raised in
   both hands and the shuttered lantern on his belt, its light leaking out of the slot */
const robMats = s => ({ coat: mat(s, '#3e3e4c', { lo: .3, hi: .34 }), coatD: mat(s, '#2c2c38'), cap: mat(s, '#4a4036'), scarf: mat(s, '#8a3434'), skin: mat(s, '#c89a7a'), boot: mat(s, '#241c18'),
  wood: mat(s, '#8a6a42'), spade: mat(s, '#8a929c', { gl: .7 }), dirt: mat(s, '#5a4632'), sack: mat(s, '#9a8460'), gold: mat(s, '#e0b440', { gl: .72 }), lamp: mat(s, '#3a342e'), glass: s.mat(['#5a2a08', '#c86a1a', '#f0a030', '#ffd860', '#fff6c0']) });
const LAMP_LIGHT = ['#ffd860', '#c8801a'];
const robFront = () => { const s = pane(), m = robMats(s);
  /* the sack behind, a candlestick out of its neck */
  s.ell(21.5, 14, 5, 5.6, m.sack); s.line(23, 9, 25, 3, m.gold, 3); s.rect(23.5, 2, 3, 1, m.gold); s.set(25, 1, m.gold, 4);
  s.rect(12, 23, 3, 5, m.coatD); s.rect(17, 23, 3, 5, m.coatD); s.ell(12.5, 28.6, 2.8, 1.3, m.boot); s.ell(19.5, 28.6, 2.8, 1.3, m.boot);
  /* the long coat */
  slab(s, [[11, 14], [21, 14], [22.5, 26], [9.5, 26]], m.coat); s.line(16, 15, 16, 25, m.coatD, 2); s.rect(10, 19, 12, 1, m.coatD);
  /* as side-on: the lantern hung on his belt, the spade raised across him in both hands, blade up by his left shoulder */
  s.rect(17, 20, 4, 4, m.lamp); s.rect(18, 21, 2, 2, m.glass);
  s.line(9, 25, 24, 8, m.wood, 3); s.line(10, 25, 25, 8, m.wood, 1); s.poly([[23, 7], [25.5, 2.5], [29, 4], [27.5, 9]], m.spade); s.edges(m.spade);
  tube(s, [[11, 15], [10, 18.5], [12.5, 21]], 1.5, 1.3, m.coat); s.ell(12.8, 21.2, 1.5, 1.4, m.skin);
  tube(s, [[21, 15], [20.5, 16.5], [18.5, 15.8]], 1.5, 1.3, m.coat); s.ell(18.4, 15.8, 1.6, 1.5, m.skin);
  /* the head: cap, muffler, a strip of face */
  s.ell(16, 9.6, 4.8, 4.6, m.skin); relight(s, m.skin, 15, 8, 6, 5);
  s.poly([[11, 10.5], [21, 10.5], [21.5, 15], [10.5, 15]], m.scarf); s.edges(m.scarf); s.poly([[17, 13], [21, 13], [22, 17], [19, 17]], m.scarf);
  s.ell(16, 6.5, 5.4, 2.6, m.cap); s.poly([[10.5, 7], [22.5, 7], [23.5, 8.6], [10, 8.6]], m.cap); relight(s, m.cap, 14, 5, 7, 4);
  s.outline();
  dots(s, [[13, 12], [15, 12], [17, 12], [19, 12], [14, 14], [18, 14]], m.scarf, 1);
  s.fix(13, 9, '#ffffff'); s.fix(14, 9, '#2a1c1f'); s.fix(18, 9, '#ffffff'); s.fix(19, 9, '#2a1c1f'); dots(s, [[13, 8], [14, 8], [18, 8], [19, 8]], m.skin, 1);
  for (const [x, y] of [[25, 4], [27, 5], [26, 7]]) s.set(x, y, m.dirt, 2);
  s.fix(18, 21, LAMP_LIGHT[0]); for (const [x, y] of [[22, 22], [16, 24], [22, 25]]) s.fix(x, y, LAMP_LIGHT[1]);
  s.fix(22, 3, '#ffe880');
  return s; };
const robSide = () => { const s = pane(), m = robMats(s);
  s.ell(9, 14, 5, 5.6, m.sack); s.line(8, 9, 6, 3, m.gold, 3); s.rect(4.5, 2, 3, 1, m.gold);
  tube(s, [[13, 22], [11, 25], [11.5, 28]], 1.6, 1.4, m.coatD); s.ell(12.5, 28.6, 2.8, 1.3, m.boot);
  tube(s, [[17, 22], [19, 25], [19, 28]], 1.6, 1.4, m.coatD); s.ell(20.5, 28.6, 2.8, 1.3, m.boot);
  slab(s, [[12, 14], [20, 14], [21.5, 25], [10.5, 25]], m.coat); s.rect(11, 19, 10, 1, m.coatD); contact(s, m.coat, m.sack, 0);
  /* the lantern on his belt */
  s.rect(17, 20, 4, 4, m.lamp); s.rect(18, 21, 2, 2, m.glass);
  /* the spade raised in both hands, the blade forward */
  tube(s, [[17, 15], [20, 18], [22, 17]], 1.5, 1.3, m.coat); s.ell(22.5, 16.6, 1.6, 1.5, m.skin);
  s.line(16, 21, 27, 7, m.wood, 3); s.line(17, 21, 28, 7, m.wood, 1); s.poly([[26, 6], [29, 2], [31, 4.5], [29.5, 9]], m.spade); s.edges(m.spade);
  s.ell(19, 9.6, 4.2, 4.6, m.skin); relight(s, m.skin, 18, 8, 5, 5);
  s.poly([[15, 10.5], [23, 10.5], [24, 14], [15, 15]], m.scarf); s.edges(m.scarf); s.poly([[14, 12], [10, 15], [11, 17], [15, 14]], m.scarf);
  s.ell(18.5, 6.5, 5, 2.6, m.cap); s.poly([[14, 7], [24.5, 7], [25.5, 8.6], [13.5, 8.6]], m.cap); relight(s, m.cap, 17, 5, 7, 4);
  s.outline();
  dots(s, [[17, 12], [19, 12], [21, 12], [18, 14], [20, 14]], m.scarf, 1);
  s.fix(21, 9, '#ffffff'); s.fix(22, 9, '#2a1c1f'); dots(s, [[21, 8], [22, 8]], m.skin, 1);
  for (const [x, y] of [[28, 4], [30, 5], [29, 7]]) s.set(x, y, m.dirt, 2);
  s.fix(18, 21, LAMP_LIGHT[0]); for (const [x, y] of [[22, 22], [16, 24], [22, 25]]) s.fix(x, y, LAMP_LIGHT[1]);
  s.fix(5, 1, '#ffe880');
  return s; };
own1('grave_robber', robFront, robSide);

/* ================= Bramble witch (Mossbarrow, Lv 18): throws thorns, curses and the occasional jar of jam ========= */
/* a short, round old woman with a hooked nose and a wart, a gap-toothed grin, a knitted plum shawl and a long green
   skirt whose hem has gone to bramble; her hair is a whole thicket, thorns and leaves and blackberries in it, and a
   thorny switch in one hand; signature: the jar of her famous jam, lid tied on with string, raised to throw */
const witchMats = s => ({ skin: mat(s, '#d0a088'), hair: mat(s, '#3e4a26', { lo: .42, hi: .32 }), leaf: mat(s, '#6a9a3a'), thorn: mat(s, '#a8784a'), berry: mat(s, '#3a1a3a', { hi: .45, gl: .8 }),
  shawl: mat(s, '#6a2a4a', { lo: .38 }), skirt: mat(s, '#3e4e2a'), apron: mat(s, '#a89a7a'), jar: s.mat(['#2a1a1e', '#7a1a2a', '#b82a3a', '#e85a5a', '#ffc0b0']), glass: mat(s, '#c8e0e0'), lid: mat(s, '#ece4d4'), switch: mat(s, '#6a4a2a') });
const BERRY_SHINE = '#b8a0d0';
const thicket = (s, m, cx, cy, rx, ry) => { s.ell(cx, cy, rx, ry, m.hair); relight(s, m.hair, cx - rx * .3, cy - ry * .45, rx, ry);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i * .14), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; s.set(Math.round(x + Math.cos(a)), Math.round(y + Math.sin(a)), m.thorn, 3); } };
const witchFront = () => { const s = pane(), m = witchMats(s);
  /* the skirt, bramble at the hem */
  s.poly([[10, 18], [22, 18], [25, 28.6], [7, 28.6]], m.skirt); s.edges(m.skirt); s.poly([[13, 18], [19, 18], [20, 26], [12, 26]], m.apron); s.edges(m.apron);
  for (let x = 7; x <= 25; x += 3) { s.set(x, 29, m.thorn, 2); s.set(x + 1, 28, m.leaf, 3); }
  /* the shawl over round shoulders */
  s.ell(16, 17.4, 7.6, 4, m.shawl); s.poly([[12, 18], [20, 18], [16, 23]], m.shawl); relight(s, m.shawl, 14, 15, 9, 6);
  /* as side-on: the jam jar wound up in her right hand (our left), the switch held out at us in her left */
  tube(s, [[10, 15], [7.5, 12], [7, 9]], 1.5, 1.3, m.shawl); s.ell(7, 8.6, 1.6, 1.5, m.skin);
  s.rect(4, 2, 5, 6, m.jar); s.rect(4, 1, 5, 1, m.lid); s.rect(3.5, 0, 6, 1, m.lid); s.line(4, 2, 8, 2, m.glass, 3);
  tube(s, [[22, 15], [23.5, 18], [23, 19.5]], 1.5, 1.3, m.shawl); s.line(22, 23, 27, 11, m.switch, 2); for (const [x, y] of [[25, 15], [26, 13], [24, 18]]) s.set(x + 1, y, m.thorn, 3); s.ell(23.2, 19.6, 1.6, 1.5, m.skin);
  /* the face, the thicket of hair above it */
  s.ell(16, 11, 4.6, 4.2, m.skin); relight(s, m.skin, 15, 9, 6, 5);
  thicket(s, m, 16, 4.4, 8.8, 4.2); s.ell(10.5, 9, 2, 3.4, m.hair); s.ell(21.5, 9, 2, 3.4, m.hair);
  s.outline();
  for (const [x, y] of [[9, 4], [13, 1], [18, 2], [22, 5], [11, 6]]) { s.set(x, y, m.berry, 2); s.set(x + 1, y, m.berry, 2); s.set(x, y + 1, m.berry, 1); s.fix(x, y, BERRY_SHINE); }
  for (const [x, y] of [[16, 1], [8, 6], [20, 5], [15, 5]]) { s.set(x, y, m.leaf, 3); s.set(x + 1, y, m.leaf, 2); }
  s.fix(4, 3, '#ffffff'); s.fix(6, 4, '#f8e0d8'); s.fix(5, 1, '#8a6a48'); s.fix(7, 1, '#8a6a48');
  /* eyes like currants, a long nose and a wart, a gap-toothed grin */
  eye(s, 14, 9); eye(s, 18, 9); dots(s, [[13, 8], [14, 8], [18, 8], [19, 8]], m.skin, 1);
  dots(s, [[16, 10], [16, 11]], m.skin, 4); dots(s, [[17, 12], [16, 12]], m.skin, 3); s.fix(19, 12, '#8a6a5a');
  dots(s, [[14, 13], [15, 14], [16, 14], [17, 14], [18, 13]], m.skin, 0); s.fix(15, 13, '#f4ecd8'); s.fix(17, 13, '#f4ecd8');
  s.fix(13, 12, '#e08a8a'); s.fix(19, 11, '#e08a8a');
  return s; };
const witchSide = () => { const s = pane(), m = witchMats(s);
  s.poly([[10, 18], [20, 18], [23, 28.6], [6, 28.6]], m.skirt); s.edges(m.skirt); s.poly([[16, 18], [20, 18], [22, 26], [17, 26]], m.apron); s.edges(m.apron);
  for (let x = 6; x <= 23; x += 3) { s.set(x, 29, m.thorn, 2); s.set(x + 1, 28, m.leaf, 3); }
  /* the jar arm wound back to throw */
  tube(s, [[12, 15], [8, 13], [6, 9]], 1.5, 1.3, m.shawl); s.ell(6, 8.6, 1.6, 1.5, m.skin); s.rect(3, 2, 5, 6, m.jar); s.rect(3, 1, 5, 1, m.lid); s.rect(2.5, 0, 6, 1, m.lid);
  s.ell(15, 16.5, 6.6, 4.4, m.shawl); s.poly([[11, 17], [19, 17], [16, 22]], m.shawl); relight(s, m.shawl, 13, 14, 8, 6);
  /* the switch held out front */
  tube(s, [[18, 16], [21, 19], [23, 18]], 1.5, 1.3, m.shawl); s.ell(23.5, 18, 1.6, 1.5, m.skin); s.line(23, 19, 29, 11, m.switch, 2); for (const [x, y] of [[26, 14], [28, 12], [25, 16]]) s.set(x + 1, y + 1, m.thorn, 3);
  s.ell(19, 10.5, 4.2, 4.4, m.skin); s.poly([[22, 9.5], [26, 13], [22.5, 12.5]], m.skin); relight(s, m.skin, 18, 9, 5, 5);
  thicket(s, m, 15, 6, 8, 4.8); s.ell(13.5, 10, 3, 3.4, m.hair);
  s.outline();
  for (const [x, y] of [[9, 4], [13, 2], [18, 3], [11, 8]]) { s.set(x, y, m.berry, 2); s.set(x + 1, y, m.berry, 2); s.set(x, y + 1, m.berry, 1); s.fix(x, y, BERRY_SHINE); }
  for (const [x, y] of [[16, 2], [7, 6], [20, 5]]) { s.set(x, y, m.leaf, 3); s.set(x + 1, y, m.leaf, 2); }
  s.fix(3, 3, '#ffffff'); s.fix(4, 1, '#8a6a48'); s.fix(6, 1, '#8a6a48');
  s.fix(21, 9, '#2a1c1f'); s.fix(21, 10, '#2a1c1f'); s.fix(21, 8, '#ffffff'); s.fix(24, 11, '#8a6a5a');
  dots(s, [[20, 13], [21, 14], [22, 14], [23, 13]], m.skin, 0); s.fix(22, 13, '#f4ecd8'); s.fix(19, 12, '#e08a8a');
  return s; };
own1('bramble_witch', witchFront, witchSide);

/* ================= Grey wolf (Mossbarrow, Lv 13): hunts at dusk and respects fire ================= */
/* a lean grey wolf standing alert, the same animal and pose in both views (owner, 12 Dec 2026: the same pose front and
   side): long legs with real joints, a deep chest and a tucked waist, the head carried at shoulder height, the brush
   hanging low and dark-tipped, a dark saddle along the back, pale cheek ruffs, throat, belly and socks, amber eyes and
   the lip lifted off its fangs. (The Dire wolf below is drawn as its own, heavier animal.) */
const wolfMats = (s, o = {}) => { const f = o.fur || '#7c8290'; return { fur: mat(s, f, { lo: .4 }), head: mat(s, f, { lo: .4 }), leg: mat(s, f, { lo: .4 }), furD: mat(s, o.furD || '#636977'), saddle: mat(s, o.saddle || '#3a3e4a'),
  pale: mat(s, o.pale || '#d4cec2', { lo: .25 }), tail: mat(s, f, { lo: .4 }) }; };
const WOLF_NOSE = '#22181c', WOLF_TOOTH = '#f4ecd8';
const wolfFront = (o = {}) => { const s = pane(), m = wolfMats(s, o), ey = o.eye || '#f2b030', F = A.FORM;
  /* standing square and facing us: the hind legs behind and just outside the forelegs, in shadow (the brush hangs
     behind the body, out of sight) */
  tube(s, [[11.4, 20], [11, 24.5], [11.3, 28.4]], 1.3, 1, m.furD); tube(s, [[20.6, 20], [21, 24.5], [20.7, 28.4]], 1.3, 1, m.furD); s.ell(11.2, 29, 1.5, .8, m.furD); s.ell(20.8, 29, 1.5, .8, m.furD);
  /* the shoulders and back behind the head, narrow as a wolf's chest is, the dark saddle on top; the pale bib */
  s.ell(16, 17.4, 5.8, 4.6, m.fur); relight(s, m.fur, 13.5, 14, 8, 7); swap(s, m.fur, m.saddle, (x, y) => y <= 14.2);
  s.ell(16, 20, 3.6, 3, m.pale); relight(s, m.pale, 15, 18.5, 5, 4); contact(s, m.pale, m.fur);
  /* the forelegs, straight under the chest, white socks */
  tube(s, [[13.7, 20.5], [13.5, 25], [13.7, 28]], 1.5, 1.1, m.leg); tube(s, [[18.3, 20.5], [18.5, 25], [18.3, 28]], 1.5, 1.1, m.leg); relight(s, m.leg, 13, 21, 7, 9); contact(s, m.leg, [m.fur, m.pale]);
  s.ell(13.6, 28.7, 1.8, 1, m.pale); s.ell(18.4, 28.7, 1.8, 1, m.pale);
  /* the head: tall pricked ears, pale ruffs flaring off the cheeks, the muzzle coming toward us */
  s.poly([[11.2, 10.5], [11.6, 4.4], [14.8, 8.6]], m.head); s.poly([[20.8, 10.5], [20.4, 4.4], [17.2, 8.6]], m.head);
  s.poly([[12.5, 10.5], [10.2, 14.4], [11.6, 14.2], [11.4, 16.4], [13.6, 15.4]], m.pale); s.poly([[19.5, 10.5], [21.8, 14.4], [20.4, 14.2], [20.6, 16.4], [18.4, 15.4]], m.pale);
  s.ell(16, 11.6, 4.3, 3.4, m.head); s.ell(16, 15, 2.6, 2.4, m.head); relight(s, m.head, 14.6, 10, 6, 6); F.vol(s, m.head, 16, 15.2, 2.6, 2.4, { lift: .18 });
  s.ell(16, 17.2, 2, 1, m.pale, { flat: 2 }); contact(s, [m.head, m.pale], m.fur, 0); contact(s, m.head, m.pale);
  s.outline();
  dots(s, [[12, 6], [12, 7], [13, 8], [20, 6], [20, 7], [19, 8]], m.saddle, 2);
  dots(s, [[13, 10], [14, 10], [18, 10], [19, 10]], m.saddle, 0);
  eye(s, 13, 11, { kind: 'glow', col: ey }); eye(s, 18, 11, { kind: 'glow', col: ey });
  /* the nose, the lip lifted at the corners off the fangs */
  F.dab(s, 16, 14.6, 1.4, .9, WOLF_NOSE); F.dab(s, 15.5, 14.2, .5, .3, '#6a6068'); F.ink(s, 16, 15.4, 16, 16.2, WOLF_NOSE, .28);
  F.ink(s, 14.4, 16.5, 17.6, 16.5, '#2a2228', .32); F.ink(s, 14.7, 16.4, 14.9, 17.4, WOLF_TOOTH, .28); F.ink(s, 17.3, 16.4, 17.1, 17.4, WOLF_TOOTH, .28);
  for (const [x0, x1] of [[12.9, 12.7], [14.3, 14.5], [17.7, 17.5], [19.1, 19.3]]) F.ink(s, x0, 28.3, x1, 29.4, '#8a8278', .16);
  o.extra && o.extra(s, m, 'front');
  return s; };
const wolfSide = (o = {}) => { const s = pane(), m = wolfMats(s, o), ey = o.eye || '#f2b030', F = A.FORM;
  /* the far ear and the far legs in shadow */
  s.poly([[22.4, 10.6], [23, 4.8], [25, 9.4]], m.furD);
  tube(s, [[11.6, 18], [13, 21.6], [11, 25.2], [11.8, 28.4]], 1.5, 1, m.furD); s.ell(12.3, 29, 1.6, .8, m.furD);
  tube(s, [[19.6, 19], [19.3, 24.5], [19.7, 28.4]], 1.4, 1, m.furD); s.ell(20.2, 29, 1.6, .8, m.furD);
  /* the brush, hanging low behind, full in the middle, dark at the tip */
  tube(s, [[7, 14.2], [4.6, 16.8]], 1.5, 2.1, m.tail); tube(s, [[4.6, 16.8], [3.2, 20.4], [3.6, 24]], 2.1, .9, m.tail); swap(s, m.tail, m.saddle, (x, y) => y >= 22);
  /* the body: haunch, a tucked waist, a deep chest; the neck rising forward to a head carried at shoulder height */
  s.ell(9.6, 16.4, 4.3, 3.9, m.fur); s.poly([[9, 13.2], [14, 12.8], [19.5, 12], [23, 14.6], [23.2, 19], [21.4, 21], [18, 20.8], [14.6, 18.6], [11, 19.4]], m.fur); s.ell(20.2, 17, 4, 4.1, m.fur);
  s.poly([[18.6, 13.4], [22.6, 10.4], [26, 12], [25, 18], [21.6, 19.4]], m.fur); relight(s, m.fur, 13, 12, 12, 7); contact(s, m.tail, m.fur);
  swap(s, m.fur, m.saddle, (x, y) => x > 6 && y <= 14.2 - Math.max(0, x - 19) * .9);
  /* pale throat, chest and belly */
  s.poly([[22.6, 14.8], [25.4, 15.4], [24.6, 18.6], [22.2, 19.2]], m.pale); s.ell(20.6, 19.6, 2.4, 1.3, m.pale, { flat: 3 }); s.ell(14.6, 19, 3.4, .8, m.pale, { flat: 2 });
  /* the near legs: a muscled thigh, the stifle, the hock, a straight foreleg; white socks */
  s.ell(10, 17.4, 3.4, 3.8, m.leg); tube(s, [[10, 19.8], [12, 22.4], [9, 25.6], [9.4, 28.2]], 1.9, 1.1, m.leg);
  tube(s, [[21.6, 18], [22.2, 23], [21.8, 25.8], [22.2, 28.2]], 1.8, 1.15, m.leg); relight(s, m.leg, 10, 15, 14, 10); contact(s, m.leg, [m.fur, m.pale]);
  s.ell(10, 28.8, 1.9, .9, m.pale); s.ell(22.8, 28.8, 1.9, .9, m.pale);
  /* the head: a skull with a stop, the muzzle narrowing to the nose, the pale cheek ruff, the near ear tall and pricked */
  s.ell(24.8, 12.8, 3.3, 2.9, m.head); s.poly([[25.8, 11.2], [31, 12.6], [31, 14.4], [26.4, 15.4]], m.head); relight(s, m.head, 24, 11, 6, 4);
  s.poly([[22.2, 12.6], [25.4, 13.6], [24.8, 16.4], [22.4, 16]], m.pale); s.poly([[26.6, 14.6], [30.4, 14.4], [29, 15.8], [26.6, 15.8]], m.pale);
  s.poly([[23.2, 11.2], [24.4, 4.8], [26.8, 10.2]], m.head); contact(s, [m.head, m.pale], m.fur);
  s.outline();
  /* fur: pale ticks in the ruff and along the flank, the coat combed back */
  for (const [x, y] of [[21, 14.6], [22.4, 16.4], [18, 15.6], [15, 15.2], [12, 15.4], [7.4, 15.6]]) F.ink(s, x, y, x - 1.2, y + .7, '#a4a8b2', .16);
  dots(s, [[24, 7], [24, 8], [25, 9]], m.saddle, 1); dots(s, [[25, 10], [26, 10], [27, 10]], m.saddle, 0);
  s.fix(31, 12, WOLF_NOSE); s.fix(30, 12, '#3a3038');
  F.ink(s, 27, 14.5, 30.4, 14.3, '#2a2228', .32); F.ink(s, 28.2, 14.6, 28.3, 15.5, WOLF_TOOTH, .26); F.ink(s, 29.8, 14.5, 29.8, 15.3, WOLF_TOOTH, .26); s.fix(27, 14, '#a85a5e');
  eye(s, 26, 11, { kind: 'glow', col: ey });
  for (const [x0, x1] of [[9.2, 9], [10.6, 10.8], [22, 21.8], [23.4, 23.6]]) F.ink(s, x0, 28.4, x1, 29.4, '#8a8278', .16);
  o.extra && o.extra(s, m, 'side');
  return s; };
own1('wolf', () => wolfFront(), () => wolfSide());

/* ================= Dire wolf (Mossbarrow, Lv 19): a wolf the size of a pony; the pack follows it ================= */
/* not the grey wolf grown up but a different animal: charcoal and grizzled, a great hump of shoulder bristling with
   black hackles, a heavy head carried low, jaws open on a mouthful of fangs, ember eyes; signature: the old pale scar
   that runs down over its blind, milky left eye, and the torn notch out of the same ear */
const direMats = s => { const f = '#4e4e5a'; return { fur: mat(s, f, { hi: .3, gl: .5 }), head: mat(s, f, { hi: .3, gl: .5 }), leg: mat(s, f, { hi: .3, gl: .5 }), legF: mat(s, '#34343e'), grizzle: mat(s, '#8a8a94'),
  hackle: mat(s, '#26262e', { hi: .5, gl: .7 }), muzzle: mat(s, '#9a948e'), mouth: s.mat(['#1a0a0e', '#2a0e14', '#4a1a22', '#6a2a30', '#8a3a40']) }; };
const DIRE_EYE = '#ff7a2a', SCAR = '#c8a8a0', FANG = '#f4ecd8', MILK = '#c8d0d0';
const direFront = () => { const s = pane(), m = direMats(s), F = A.FORM;
  /* standing as it does side-on, facing us: the same heavy head carried level with the back, jaws a little open on its
     fangs, the hump of hackles rising behind it, thick forelegs and the hind legs behind them in shadow; the scar, the
     milky eye and the torn ear are its left (our right), the side that shows in profile */
  tube(s, [[10, 19.5], [9.7, 24.5], [10, 28.4]], 1.8, 1.4, m.legF); tube(s, [[22, 19.5], [22.3, 24.5], [22, 28.4]], 1.8, 1.4, m.legF); s.ell(10, 29, 2, .9, m.legF); s.ell(22, 29, 2, .9, m.legF);
  /* the great shoulders and the ruff of black hackles standing up behind the head */
  s.ell(16, 17, 7.6, 5.6, m.fur);
  for (let i = 0; i < 7; i++) { const x = 9.5 + i * 2.17, h = 4.8 - Math.abs(i - 3) * .5; s.poly([[x - 1.5, 13.4], [x + (x < 16 ? -.8 : x > 16 ? .8 : 0), 12.4 - h], [x + 1.5, 13.4]], m.hackle); }
  /* the forelegs, thick, on broad paws */
  tube(s, [[12.6, 19.5], [12.3, 24.5], [12.6, 28]], 2.2, 1.6, m.leg); tube(s, [[19.4, 19.5], [19.7, 24.5], [19.4, 28]], 2.2, 1.6, m.leg); s.ell(12.4, 28.9, 2.3, .9, m.legF); s.ell(19.6, 28.9, 2.3, .9, m.legF);
  /* the head: tall ears (our right one torn), a broad skull, the grizzled muzzle toward us, the jaws parted */
  s.poly([[11.6, 10.6], [11, 4], [14.6, 8.2]], m.head); s.poly([[20.4, 10.6], [21, 4], [17.4, 8.2]], m.head);
  s.ell(16, 12, 4.6, 3.6, m.head); s.ell(16, 15.6, 2.9, 2.2, m.muzzle); s.ell(16, 17.9, 2.3, 1.1, m.mouth); s.ell(16, 19, 2, .9, m.muzzle);
  /* form */
  F.vol(s, m.fur, 14, 15, 9.6, 7.6, { max: 3 }); F.vol(s, m.hackle, 13, 10, 8, 4, { max: 3 }); F.vol(s, m.head, 15.4, 11.2, 5.4, 4.6, { lift: .1 });
  F.vol(s, m.muzzle, 15.4, 15.2, 3.2, 2.6, { lift: .12 }); F.vol(s, m.muzzle, 16, 19, 2, 1, { max: 2 });
  F.vol(s, m.leg, 12.4, 23.4, 3.4, 6.4); F.vol(s, m.leg, 19.6, 23.4, 3.4, 6.4, { lift: -.05 }); F.cast(s, m.leg, 16, 20.2, 7.6, 1.2);
  F.cast(s, m.fur, 16, 18.4, 5, 3.6); F.cast(s, m.head, 16, 8.8, 3.4, .9); F.cast(s, m.head, 11.6, 11.2, 1, 1.8); F.cast(s, m.head, 20.4, 11.2, 1, 1.8);
  F.bounce(s, [m.fur, m.head, m.leg, m.legF, m.muzzle]);
  s.outline(); s.set(20, 6, null); s.set(20, 5, null); s.set(19, 6, null);
  /* grizzle combed down the ruff and the shoulders */
  for (const [x, y, a] of [[9, 16.4, -.5], [10.6, 18.6, -.4], [12.4, 15.6, -.2], [21.6, 15.6, .3], [23, 17.6, .5], [21, 18.8, .3], [14.4, 10.8, -.2], [17.6, 10.8, .2]]) F.ink(s, x, y, x + a, y + 1.6, '#8a8a94', .2);
  /* the nose, the lips drawn back, the fangs in the parted jaws */
  F.dab(s, 16, 14.6, 1.5, .95, '#16100e'); F.dab(s, 15.4, 14.2, .5, .28, '#5a5056'); F.ink(s, 16, 15.5, 16, 16.6, '#2a2226', .24);
  F.ink(s, 13.6, 17.4, 14.6, 17, '#1a1014', .28); F.ink(s, 18.4, 17.4, 17.4, 17, '#1a1014', .28);
  for (const [x, l] of [[14.4, 1.2], [15.4, .8], [16.6, .8], [17.6, 1.2]]) F.ink(s, x, 17.2, x + (x < 16 ? .1 : -.1), 17.2 + l, FANG, .3);
  for (const x of [14.8, 17.2]) F.ink(s, x, 18.9, x, 18.2, FANG, .3);
  /* the ember eye (its right, our left), the milky blind one under the scar that runs from the torn ear to the cheek */
  F.dab(s, 13.4, 12, 1.4, 1.1, '#26262e'); F.gaze(s, 13.4, 12.1, { rx: .85, ry: .75, col: DIRE_EYE, core: '#c84a18', light: '#ffe0a0' });
  F.dab(s, 18.6, 12, 1.4, 1.1, '#26262e'); F.dab(s, 18.6, 12.1, .85, .75, MILK); F.dab(s, 18.85, 12.3, .36, .32, '#9aa4a4');
  F.ink(s, 11.4, 10.8, 14.6, 11, '#16100e', .3); F.ink(s, 17.4, 11, 20.6, 10.8, '#16100e', .3);
  F.ink(s, 19.8, 7.4, 19.2, 10.6, SCAR, .26); F.ink(s, 19, 13.2, 19.8, 15.4, SCAR, .26);
  return s; };
const direSide = () => { const s = pane(), m = direMats(s), F = A.FORM;
  /* the far ear, then the tail straight out behind, bristling */
  s.poly([[21.5, 10], [22, 4], [24, 8]], m.legF);
  tube(s, [[6, 14.5], [3, 15.5], [1, 18]], 2.2, 1.2, m.fur);
  tube(s, [[10.5, 20], [11.5, 24.5], [10.5, 28.6]], 1.9, 1.5, m.legF); tube(s, [[20.5, 20], [21, 28.6]], 1.9, 1.5, m.legF); s.ell(11.2, 29, 1.9, .9, m.legF); s.ell(21.6, 29, 1.9, .9, m.legF);
  /* a big body: the back level, the shoulders deep and heavy */
  s.ell(9, 16.5, 5, 4.4, m.fur); s.ell(14.5, 16.6, 6.5, 4.2, m.fur); s.ell(20.5, 16, 5.6, 5.6, m.fur);
  s.poly([[19, 12], [23, 8.6], [27, 12], [24.5, 20]], m.fur);
  /* black hackles standing up along the neck and back */
  for (const [x, y, h] of [[9, 12.6, 1.4], [12, 12.2, 1.8], [15, 11.8, 2.2], [18, 11, 2.6], [21, 9.6, 2.6]]) s.poly([[x - 1.8, y + 2], [x - .8, y - h], [x + 1.6, y + 2]], m.hackle);
  /* the near legs, thick */
  s.ell(8.5, 18.5, 3.4, 3.8, m.leg); tube(s, [[8.5, 20.5], [7.5, 24], [9.5, 26.4], [9, 28.4]], 2, 1.4, m.leg);
  tube(s, [[22, 19], [23, 24.5], [23, 28.4]], 2.3, 1.6, m.leg);
  s.ell(10, 29, 2.2, .9, m.legF); s.ell(24, 29, 2.4, .9, m.legF);
  /* the head, big and level with the back, jaws open; the near ear tall with its torn notch */
  s.ell(25.6, 12, 3.8, 3.4, m.head); s.poly([[27, 10.2], [31.4, 11.8], [31.4, 13.6], [27, 14]], m.head);
  s.poly([[22.6, 10.4], [23.6, 3.4], [26.6, 9]], m.head);
  s.poly([[25.5, 15], [31, 15], [29.5, 18], [25.5, 17.6]], m.muzzle);
  s.poly([[27, 14], [31, 13.6], [31, 15], [27, 15]], m.mouth);
  /* form */
  F.vol(s, m.fur, 15, 13.6, 13, 7.6, { max: 3 }); F.vol(s, m.fur, 21, 15, 5, 5.6, { lift: .08, max: 3 }); F.vol(s, m.hackle, 15, 10.6, 9, 4, { max: 3 });
  F.vol(s, m.leg, 8.4, 20, 4, 8.6); F.vol(s, m.leg, 22.6, 22, 3, 7.6, { lift: .05 }); F.cast(s, m.fur, 9, 20.6, 3.6, 1.6); F.cast(s, m.fur, 21.6, 20.4, 3.6, 1.4); F.cast(s, m.leg, 22.6, 19.4, 2.4, 1.2);
  F.vol(s, m.head, 26, 10.6, 5.6, 4.6, { lift: .1 }); F.vol(s, m.muzzle, 27.6, 15.6, 3.6, 2.4); F.cast(s, m.fur, 24.6, 14.6, 2.2, 3.6); F.cast(s, m.head, 25.6, 14.6, 2.4, 1);
  F.bounce(s, [m.fur, m.leg, m.legF, m.head, m.muzzle]);
  s.outline(); s.set(24, 6, null); s.set(24, 5, null);
  for (const [x, y] of [[7.6, 15], [10.4, 14.6], [13.4, 14.4], [16.4, 14], [19.4, 13.6], [12, 17.6], [15.6, 17.4], [19, 17.2]]) F.ink(s, x, y, x - .5, y + 1.6, '#8a8a94', .2);
  /* the nose, the fangs in the open jaws, the milky blind left eye under a heavy brow, the scar running over it (its ember
     right eye is on the far side, as the front shows) */
  F.dab(s, 31, 12.2, .9, .8, '#16100e'); F.dab(s, 30.7, 11.9, .3, .25, '#5a5056');
  for (const [x, d] of [[27.6, 1], [29, 1.2], [30.4, .9]]) F.ink(s, x, 14, x, 14 + d, FANG, .3); for (const x of [28.4, 29.8]) F.ink(s, x, 15.1, x, 14.2, FANG, .28);
  F.ink(s, 26.4, 14.4, 27.2, 14, '#1a0a0e', .3);
  F.dab(s, 26.8, 11.2, 1.3, 1, '#26262e'); F.dab(s, 27, 11.3, .8, .7, MILK); F.dab(s, 27.25, 11.5, .34, .3, '#9aa4a4'); F.ink(s, 25.4, 10, 28.6, 10.2, '#16100e', .3);
  F.ink(s, 25.8, 7.6, 27.4, 9.6, SCAR, .25); F.ink(s, 28, 12.4, 28.6, 13.4, SCAR, .25);
  return s; };
own1('dire_wolf', direFront, direSide);

})();
