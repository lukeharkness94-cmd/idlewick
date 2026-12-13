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
const swap = (s, m, m2, f) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (s.m[i] === m && s.l[i] > 0 && f(Math.floor((X + .5) / K), Math.floor((Y + .5) / K))) s.m[i] = m2; } }; /* the pattern at its designed size (the logical pixel whose block holds the fine one, at any detail) */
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
   its nibbled wedge of cheese (the Great Cheese Spill), on the ground under its nose. Drawn on the brown rat's own
   proportions at the Giant rat's size (docs/anatomy/mammals.md, rat; owner, 12 Dec 2026): long and low, head and body
   about three times its height on all fours, the back highest over the loins, a pointed head about 30% of the body,
   small round ears, the eye halfway from nose to ear, short legs with the knee hidden in the flank, long plantigrade
   hind feet with the heels down, the thick-rooted tail trailing on the ground; from in front a pear widening to the
   haunches, the forefeet close under the chin */
const ratMats = s => ({ fur: mat(s, '#8a7e72', { lo: .4 }), head: mat(s, '#8a7e72', { lo: .4 }), furD: mat(s, '#5e544c'), belly: mat(s, '#c2b5a2'), pink: mat(s, '#d8968a'), pinkD: mat(s, '#a86a64'),
  cheese: mat(s, '#f2c94a', { hi: .42, gl: .7 }), rind: mat(s, '#d8902a') });
const RAT_TOOTH = ['#f8d070', '#c8862a'];
const ratFront = () => { const s = pane(), m = ratMats(s), F = A.FORM;
  /* on all fours, facing us: the head low and forward, the hunched back rising behind it, the haunches wide at the
     bottom with the long hind feet out to the sides, the tail curling out past one haunch along the ground */
  tube(s, [[19.6, 28.6], [23, 29.2], [26.2, 28.8], [27.6, 27.4], [27, 26]], .75, .35, m.pink); grain(s, m.pink, (x, y) => ((x + y) % 2 ? 1 : null));
  s.ell(16, 25, 4.2, 3.3, m.fur); s.ell(12.6, 27.1, 2.4, 2.1, m.fur); s.ell(19.4, 27.1, 2.4, 2.1, m.fur); relight(s, m.fur, 14, 23, 6, 5);
  s.poly([[9.6, 29.4], [10.4, 28.4], [12.4, 28.6], [12.2, 29.4]], m.pinkD); s.poly([[22.4, 29.4], [21.6, 28.4], [19.6, 28.6], [19.8, 29.4]], m.pinkD);
  /* the ears, then the head: a domed skull, the pointed snout coming toward us, foreshortened */
  s.ell(13.6, 23.4, 1.3, 1.25, m.head); s.ell(18.4, 23.4, 1.3, 1.25, m.head);
  s.ell(16, 25.7, 2.4, 2, m.head); s.ell(16, 27.3, 1.35, 1.2, m.head); relight(s, m.head, 15, 24.6, 3.2, 3.2); contact(s, m.head, m.fur, 0);
  s.ell(13.6, 23.5, .7, .7, m.pink, { flat: 2 }); s.ell(18.4, 23.5, .7, .7, m.pink, { flat: 2 });
  F.vol(s, m.head, 15.6, 25.4, 2.6, 2.2, { lift: .18 }); F.vol(s, m.head, 15.8, 27.2, 1.4, 1.2, { lift: .25 });
  /* the forefeet close under the chin, the cheese in front under the near one */
  s.ell(15.1, 29.1, .7, .5, m.pink); s.ell(16.9, 29.1, .7, .5, m.pink);
  s.poly([[17.4, 29.5], [17.8, 28.2], [21.6, 28.8], [21.6, 29.5]], m.cheese); s.line(17.8, 28.2, 21.6, 28.8, m.rind, 3);
  s.outline();
  dots(s, [[20, 29]], m.rind, 1); dots(s, [[19, 29]], m.cheese, 4);
  F.ink(s, 18.9, 22.3, 19.3, 22.9, '#5e544c', .2); F.ink(s, 19.3, 22.9, 19.7, 22.5, '#5e544c', .2);
  for (const [x, y] of [[14.2, 22.2], [17.4, 22.1], [12.4, 24.6], [19.8, 24.4]]) F.dab(s, x, y, .38, .24, '#e4dccc');
  F.gaze(s, 15, 25.4, { rx: .42, ry: .45, col: '#1a0e12', light: '#ffffff' }); F.gaze(s, 17, 25.4, { rx: .42, ry: .45, col: '#1a0e12', light: '#ffffff' });
  F.dab(s, 16, 27.4, .5, .32, '#e07a80'); F.ink(s, 16, 27.8, 16, 28.2, '#a85a5e', .1);
  F.ink(s, 15.8, 28.3, 15.8, 28.9, RAT_TOOTH[0], .17); F.ink(s, 16.2, 28.3, 16.2, 28.9, RAT_TOOTH[1], .17);
  for (const d of [-1, 1]) for (const k of [0, 1]) F.ink(s, 16 + d * 1.2, 27.6 + k * .4, 16 + d * 3.2, 27.2 + k * .9, '#c8c0b8', .08);
  return s; };
const ratSide = () => { const s = pane(), m = ratMats(s), F = A.FORM;
  /* the tail from its thick root behind the haunch, trailing back along the ground and curling up at its end */
  tube(s, [[8, 26.4], [5.2, 28.4], [2.4, 29], [1, 27.8], [1.4, 26.2], [3, 25.4]], 1, .35, m.pink); grain(s, m.pink, (x, y) => ((x + y) % 2 ? 1 : null));
  /* the far feet in shadow */
  s.poly([[14.6, 29.4], [15, 28.6], [17.2, 28.8], [17.4, 29.4]], m.pinkD); s.ell(23.4, 29.1, .8, .45, m.pinkD);
  /* one hunched mass: the haunch, the back rising to the loins, the shoulders falling to the neck */
  s.ell(11, 25.6, 3.6, 3.1, m.fur); s.ell(15.2, 24.9, 6.2, 3.3, m.fur); s.ell(21.2, 25.7, 3.4, 2.5, m.fur); relight(s, m.fur, 13, 23, 10, 5);
  s.ell(16.4, 27.6, 5.2, .9, m.belly);
  /* the near hind leg: the shank from the hidden knee to the heel, the long foot flat on the ground */
  tube(s, [[11.2, 26.8], [11.6, 28.6]], 1.05, .7, m.fur); s.poly([[10.8, 29.5], [11, 28.6], [12.6, 28.4], [15.2, 28.9], [15.4, 29.5]], m.pink);
  /* the cheese on the ground in front, a forepaw on its edge */
  s.poly([[24.8, 29.5], [25.2, 27.9], [29.6, 28.8], [29.6, 29.5]], m.cheese); s.line(25.2, 27.9, 29.6, 28.8, m.rind, 3);
  /* the head: a domed skull drawn out to a pointed snout, low over the cheese */
  s.ell(25.4, 25.4, 2.3, 2, m.head); s.poly([[25.8, 23.8], [30.6, 25.6], [30.8, 26.6], [26.2, 27.6], [24.4, 27.2]], m.head); relight(s, m.head, 25, 24, 5, 3); contact(s, m.head, m.fur);
  s.poly([[25.6, 26.9], [29.8, 26.5], [27.6, 27.6], [25.4, 27.6]], m.belly);
  s.ell(23.9, 23.4, 1.3, 1.35, m.head); s.ell(24.05, 23.55, .72, .78, m.pink, { flat: 2 });
  /* the near foreleg, short, the paw on the cheese's edge */
  tube(s, [[22.2, 26.6], [23.1, 28.4]], .85, .65, m.fur); s.ell(23.8, 28.6, .85, .5, m.pink);
  s.outline();
  dots(s, [[27, 29], [28, 29]], m.rind, 1); dots(s, [[26, 28]], m.cheese, 4);
  F.ink(s, 24.5, 22.3, 24.9, 22.9, '#5e544c', .2); F.ink(s, 24.9, 22.9, 25.2, 22.4, '#5e544c', .2);
  for (const [x, y] of [[11.4, 23], [14.6, 21.9], [17.8, 22.3], [9.6, 24.6]]) F.dab(s, x, y, .42, .25, '#e4dccc');
  F.gaze(s, 27.1, 24.9, { rx: .45, ry: .45, col: '#1a0e12', light: '#ffffff' });
  F.dab(s, 30.7, 25.9, .35, .4, '#e07a80'); F.dab(s, 30.5, 26.4, .2, .2, '#a85a5e');
  F.ink(s, 29, 26.7, 29, 27.4, RAT_TOOTH[0], .16); F.ink(s, 29.3, 26.7, 29.3, 27.4, RAT_TOOTH[1], .12);
  for (const k of [0, 1, 2]) F.ink(s, 29.6, 26 + k * .35, 31.8, 25 + k * .9, '#c8c0b8', .07);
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
/* the chibi body under the big head (owner, 12 Dec 2026; docs/anatomy/humanoids.md 1.2): below the chin a real body
   scaled evenly, the hip joint at 61% of chin to sole, thigh and shank equal with the knee a third of the way up, the
   elbow at the belt, the wrist at the crotch, fingertips at mid-thigh, a shoulder corner the arm hangs from. For a
   goblin's 2.5 heads (chin at 14.4, sole at 29.5, B 15.1): shoulder joint 15.3, elbow and belt 18.6-19.1, hip joint
   20.3, crotch 21.3, fingertips 23, knee 24.5, ankle 28.8. gLeg draws hip, knee, ankle and a long bare foot (toe
   ahead, d +1 to the right) with a kneecap; gArm a shoulder, elbow and hand */
const gLeg = (s, m, hip, kn, ank, toe, o = {}) => { tube(s, [hip, kn], o.r0 || 1.05, o.r1 || .85, m); tube(s, [kn, ank], o.r1 || .85, o.r2 || .62, m);
  s.ell(kn[0] + (o.kx || 0), kn[1], (o.r1 || .85) + .08, .6, m, { flat: o.cap == null ? 3 : o.cap });
  if (toe) { s.poly([[ank[0] - (o.heel || .7) * Math.sign(toe[0] - ank[0] || 1), 29.5], [ank[0] - .5, ank[1] - .2], [ank[0] + .5, ank[1] - .2], [toe[0], toe[1] - .5], [toe[0] + .3 * Math.sign(toe[0] - ank[0] || 1), 29.5]], m); } };
const gArm = (s, m, sh, el, wr, o = {}) => { tube(s, [sh, el], o.r0 || .8, o.r1 || .68, m); tube(s, [el, wr], o.r1 || .68, o.r2 || .58, m); if (o.hand !== false) s.ell(wr[0] + (o.hx || 0), wr[1] + (o.hy == null ? .9 : o.hy), o.hr || .75, o.hry || 1, m); };
const gobFront = () => { const s = pane(), m = gobMats(s), F = A.FORM;
  /* legs and long bare feet: the weight on its right leg (our left), the free knee bent and its foot turned out */
  gLeg(s, m.skinD, [14.5, 20.3], [14.1, 24.5], [13.9, 28.7], [12, 29.3]); gLeg(s, m.skin, [17.5, 20.3], [18.1, 24.3], [18.5, 28.5], [20.4, 29.2]);
  /* the neck under the chin; the jerkin from the shoulder corners, belted at the waist, ragged at the hem below the crotch */
  tube(s, [[16, 12.4], [16, 14.8]], 1.15, 1.2, m.skinD);
  slab(s, [[13.4, 14.5], [14.8, 14], [17.2, 14], [18.6, 14.5], [19.5, 15.4], [19.2, 18.8], [19.7, 21.6], [18.6, 22.6], [17.4, 21.8], [16, 22.7], [14.6, 21.8], [13.4, 22.6], [12.3, 21.6], [12.8, 18.8], [12.5, 15.4]], m.jerk); s.line(16, 15.6, 16, 18.4, m.jerkD, 1);
  s.rect(12, 18, 8, 1, m.belt);
  /* arms: its right (our left) hanging to mid-thigh, its left (our right) bent at the elbow holding the knife up */
  gArm(s, m.skin, [13, 15.4], [12.4, 18.6], [12.4, 21.1], { hy: .85 }); s.ell(12.2, 15.6, .95, .9, m.jerk);
  gArm(s, m.skin, [19, 15.4], [19.7, 18.6], [20.8, 17.2], { hand: false }); s.ell(19.8, 15.6, .95, .9, m.jerk);
  s.line(21, 17, 21, 11.4, m.knife, 3); s.line(21.6, 16.8, 21.6, 12, m.knife, 1); s.set(21.6, 11.4, m.knife, 4); s.set(21.6, 14.6, null); s.rect(20.4, 16.6, 2, 2, m.grip);
  s.ell(21, 17.8, .9, .85, m.skin);
  /* ears: the right one up and out, the left one lower and nicked */
  s.poly([[11, 7], [1.5, 3], [3, 6], [11, 11.5]], m.head); s.line(10, 8.5, 4, 5, m.head, 1); s.set(5, 4, null);
  s.poly([[21, 7], [30.5, 2], [29, 6], [21, 11.5]], m.head); s.line(22, 8.5, 28, 4.5, m.head, 1);
  s.ell(16, 8.6, 6.4, 5.8, m.head); relight(s, m.head, 14, 6, 9, 7); grain(s, m.head, (x, y, l) => ((x < 9 || x > 22) && l > 1 && (y === 8 || y === 9) ? 1 : null));
  s.outline();
  for (const [x, y, c] of [[15.5, 15.7, 0], [16.6, 16.6, 1], [15.5, 17.5, 2], [16.6, 19.9, 3], [13.6, 16.4, 4], [18.4, 17.2, 0]]) F.dab(s, x, y, .42, .42, BUTTONS[c]);
  gobFace(s, m, ['bb.....bb', '.bb...bb.', '.Ee...Ee.', '.ep...pe.', '....n....', '...NNs...', 'm.......m', '.mtmmmtm.'], 12, 5);
  for (const [x, d] of [[12, -1], [20.4, 1]]) for (const k of [0, .6]) F.ink(s, x + d * k, 29, x + d * (k + .2), 29.4, '#2a4020', .1);
  return s; };
const gobSide = () => { const s = pane(), m = gobMats(s), F = A.FORM;
  /* a sneak: the trunk leaning a little forward over soft knees, the far leg back, the near one forward */
  gLeg(s, m.skinD, [14.6, 20.3], [14.8, 24.6], [13.4, 28.7], [16.2, 29.2]); gArm(s, m.skinD, [14.8, 15.4], [13.9, 18.6], [14.1, 21.1]);
  gLeg(s, m.skin, [15.4, 20.3], [17, 24.4], [16.2, 28.7], [19.1, 29.2]);
  /* the trunk in profile, about 0.6 of its front width: chest forward, the lower back hollow, a small pot belly */
  tube(s, [[16.4, 12.4], [16, 14.8]], 1.1, 1.15, m.skinD);
  slab(s, [[14.6, 14.3], [17, 14.2], [18.2, 15.6], [18, 17.4], [18.6, 19.2], [18.4, 21.6], [17.2, 22.4], [16, 21.8], [14.6, 22.4], [13.6, 21.6], [14, 19], [13.6, 17], [13.8, 15.4]], m.jerk); s.rect(13, 18, 6, 1, m.belt);
  /* the ear swept back from behind the jaw, the hooked nose forward */
  s.poly([[13, 6], [1.5, 1.5], [4, 6], [13, 11.5]], m.head); s.line(12, 7.5, 5, 4, m.head, 1);
  s.ell(17, 9, 6.2, 5.6, m.head); s.poly([[22, 7.5], [27, 11.5], [23, 12]], m.head); relight(s, m.head, 15, 6, 9, 7);
  /* the knife arm forward from the shoulder corner: the elbow at the belt, the knife held out */
  gArm(s, m.skin, [16, 15.4], [16.8, 18.6], [19.6, 18.4], { hand: false }); s.ell(16, 15.7, .95, .95, m.jerk);
  s.line(20.6, 17.6, 25, 13.6, m.knife, 3); s.line(21.4, 17.8, 25.2, 14.4, m.knife, 1); s.set(23.6, 15, null); s.rect(19.6, 17.8, 1.6, 1.6, m.grip); s.ell(20.2, 18.6, .95, .85, m.skin);
  s.outline();
  for (const [x, y, c] of [[17.4, 15.6, 0], [17.5, 17.2, 3], [17.7, 20.1, 2]]) F.dab(s, x, y, .42, .42, BUTTONS[c]);
  gobFace(s, m, ['.bbb...', '..Ee...', '..ep...', '.....n.', '....NN.', '.t..s..', 'mmmmm..', '.mtm...'], 18, 5);
  for (const k of [0, .6, 1.2]) F.ink(s, 18.4 + k * .3, 29, 18.6 + k * .3, 29.4, '#2a4020', .1);
  return s; };
own1('goblin', gobFront, gobSide);

/* ================= Goblin slinger (Willowbrook, Lv 4): aims for the head, hits the knee, counts it anyway ========== */
/* a skinny young goblin in a mustard smock with a strap across it, a hen feather stuck in its headband, one eye
   screwed shut and its tongue out in concentration; signature: the loaded sling cocked back for the throw, the pebble in
   its pouch hanging under the hand, and a bulging pouch of gravel on its hip. The throw is a real one (docs/anatomy/
   humanoids.md, goblin_slinger): the throwing arm (its right) cocked back with the elbow at shoulder height, the
   opposite foot (its left) stepped forward, the other arm pointing at the target, on the goblin's chibi body */
const slingMats = s => Object.assign(gobMats(s, '#86b062', '#a88a44'), { band: mat(s, '#8a3a2a'), strap: mat(s, '#5a3a24'), pouch: mat(s, '#7a5a3a'), peb: mat(s, '#a8a49a'), cord: mat(s, '#c8a878'), feather: mat(s, '#ece4d4') });
/* the sling: two cords from the hand to the leather pouch with its pebble */
const slingLoad = (s, m, px, py) => { s.ell(px, py, 1, .8, m.strap); s.ell(px, py - .3, .6, .5, m.peb); };
const slingCords = (s, hx, hy, px, py) => { A.FORM.ink(s, hx - .2, hy, px - .7, py - .5, '#8a7050', .1); A.FORM.ink(s, hx + .2, hy, px + .7, py - .5, '#c8a878', .1); };
const slingFront = () => { const s = pane(), m = slingMats(s), F = A.FORM;
  /* its right leg (our left) planted behind, its left (our right) stepped toward us, the knee bent and the foot nearer */
  gLeg(s, m.skinD, [14.5, 20.3], [14, 24.5], [13.8, 28.6], [12.2, 29.2], { r0: .95, r1: .78, r2: .58 }); gLeg(s, m.skin, [17.5, 20.3], [18.3, 24.6], [18.4, 28.7], [19.6, 29.4], { r0: .95, r1: .8, r2: .6 });
  tube(s, [[16, 12.4], [16, 14.8]], 1.05, 1.1, m.skinD);
  /* the smock, the shoulders turned: the throwing shoulder drawn back and a touch lower */
  slab(s, [[13.2, 14.8], [14.8, 14.1], [17.2, 14], [18.8, 14.4], [19.6, 15.3], [19.3, 18.8], [19.8, 21.6], [18.2, 22.4], [16.6, 21.8], [15, 22.4], [13.4, 21.8], [12.4, 21.6], [12.8, 18.8], [12.4, 15.6]], m.jerk);
  s.line(13, 15.4, 18.8, 20.4, m.strap, 2); s.rect(12, 18, 8, 1, m.belt);
  s.ell(12.4, 20.4, 1.6, 1.5, m.pouch);
  /* the throwing arm out to the side, elbow level with the shoulder, the hand up behind the head; the sling hanging
     from it with the loaded pouch below */
  gArm(s, m.skin, [13, 15.5], [9.8, 15.1], [9, 11.8], { hand: false }); s.ell(12.6, 15.6, .9, .85, m.jerk); s.ell(9, 11.6, .85, .8, m.skin);
  slingLoad(s, m, 6.6, 16.4);
  /* the other arm pointing at the target, which is us: the forearm coming toward us, foreshortened */
  gArm(s, m.skin, [19, 15.5], [19.8, 18.2], [19.2, 17.4], { hand: false }); s.ell(19.6, 15.6, .9, .85, m.jerk); s.ell(19.2, 17.2, .85, .8, m.skin); F.vol(s, m.skin, 19, 17, .9, .9, { lift: .2 });
  /* swept-back ears, the head, the headband and its feather */
  s.poly([[11, 7], [3.5, 5], [5, 7], [11, 10.5]], m.head); s.poly([[21, 7], [28.5, 5], [27, 7], [21, 10.5]], m.head);
  s.ell(16, 8.6, 6, 5.5, m.head); relight(s, m.head, 14, 6, 9, 7);
  tube(s, [[10.5, 5], [8.5, 1], [7.5, -1.5]], 1.2, .7, m.feather); s.line(10, 4.5, 22, 4.5, m.band, 3); s.line(10, 5.5, 22, 5.5, m.band, 1);
  s.outline();
  dots(s, [[8, 0]], m.band, 2); dots(s, [[9, 2], [10, 3]], m.feather, 1); slingCords(s, 8.6, 11.8, 6.6, 16.4);
  F.dab(s, 11.9, 19.9, .38, .3, '#d0ccc0'); F.dab(s, 12.8, 20.2, .32, .26, '#c0bcb0'); F.dab(s, 19.3, 16.6, .3, .26, A.mix('#86b062', '#ffffff', .4));
  gobFace(s, m, ['bbb...bb.', '.ss...Ee.', '......pe.', '....n....', '...NNs...', '.........', '..mmmr...'], 12, 6);
  return s; };
const slingSide = () => { const s = pane(), m = slingMats(s), F = A.FORM;
  /* the far (right) arm cocked back at shoulder height, the hand up behind the head, the loaded sling hanging from it */
  gArm(s, m.skinD, [14.8, 15.4], [11.6, 15], [10.4, 11.8], { hand: false }); s.ell(10.4, 11.6, .85, .8, m.skinD);
  slingLoad(s, m, 8.4, 16.4);
  /* the far (right) leg braced behind, the near (left) leg stepped forward toward the target */
  gLeg(s, m.skinD, [14.6, 20.3], [13.4, 24.4], [11.8, 28.5], [14.4, 29.2], { r0: .95, r1: .78, r2: .58 });
  gLeg(s, m.skin, [15.4, 20.3], [17.6, 24.2], [18, 28.7], [20.6, 29.2], { r0: .95, r1: .8, r2: .6 });
  tube(s, [[16.4, 12.4], [16, 14.8]], 1.05, 1.1, m.skinD);
  slab(s, [[14.4, 14.4], [16.8, 14.2], [18, 15.4], [17.8, 17.4], [18.4, 19.2], [18.2, 21.6], [17, 22.4], [15.8, 21.8], [14.6, 22.4], [13.4, 21.6], [13.8, 19], [13.4, 17], [13.6, 15.4]], m.jerk);
  s.line(17.6, 15, 14, 20.2, m.strap, 2); s.rect(13, 18, 6, 1, m.belt);
  s.ell(13.6, 20.4, 1.5, 1.5, m.pouch);
  s.poly([[13, 6.5], [3.5, 4.5], [5, 7], [13, 10.5]], m.head); s.ell(17, 9, 5.8, 5.4, m.head); s.poly([[22, 7.5], [26, 11], [22.5, 11.5]], m.head); relight(s, m.head, 15, 6, 9, 7);
  tube(s, [[12.5, 5], [10, 1], [9, -1.5]], 1.2, .7, m.feather); s.line(12, 4.5, 22, 4.5, m.band, 3); s.line(12, 5.5, 22, 5.5, m.band, 1);
  /* the near arm out at the target, from the shoulder corner */
  gArm(s, m.skin, [16.2, 15.4], [18.8, 16.4], [21.8, 15.8], { hand: false }); s.ell(16, 15.7, .9, .9, m.jerk); s.ell(22.2, 15.8, .85, .7, m.skin); s.line(22.8, 15.6, 24, 15.4, m.skin, 3);
  s.outline();
  F.dab(s, 13.2, 19.9, .38, .3, '#d0ccc0'); F.dab(s, 14.1, 20.3, .32, .26, '#c0bcb0'); slingCords(s, 10, 11.8, 8.4, 16.4);
  gobFace(s, m, ['.bbb...', '..Ee...', '..ep...', '.....n.', '....NN.', '....s..', '..mmr..'], 18, 6);
  return s; };
own1('goblin_slinger', slingFront, slingSide);

/* ================= Goblin hexer (Willowbrook, Lv 7): read half a spellbook; green sparks and confident shouting ===== */
/* a goblin in a patched violet robe and a stolen striped stocking for a wizard's hat, flopping back with a bobble; its
   mouth wide open mid-shout, one hand thrust out crackling with green sparks; signature: the half of a spellbook it
   owns, held open, the back pages torn away */
const hexMats = s => Object.assign(gobMats(s, '#7aa65a', '#5c3a6e'), { patch: mat(s, '#b0904a'), hat: mat(s, '#e2d4b4'), hatR: mat(s, '#b03a3a'), cover: mat(s, '#6a3a24'), page: mat(s, '#eee2c4'), rope: mat(s, '#a88a5a') });
const SPARK = ['#f0ffb0', '#a8f060', '#5ac838'];
const sparks = (s, pts) => pts.forEach(([x, y, k]) => s.fix(x, y, SPARK[k || 0]));
/* the robe hangs from the shoulder corners and the rope belt over the goblin's chibi body (docs/anatomy/humanoids.md
   1.6 and goblin_hexer): pipe folds widening to a hem a pixel or two above the ankles so the bare feet show, the knee
   of the standing leg pushing a break into the folds, the casting arm raised forward with a spiral fold in its sleeve */
const hexFront = () => { const s = pane(), m = hexMats(s), F = A.FORM;
  /* the shanks and feet under the hem */
  tube(s, [[14.3, 26], [14.1, 28.7]], .66, .58, m.skinD); tube(s, [[17.7, 26], [17.9, 28.7]], .66, .58, m.skin);
  s.poly([[13.2, 29.5], [13.6, 28.5], [14.6, 28.5], [12.2, 29.5]], m.skinD); s.ell(13.4, 29.1, 1.2, .5, m.skinD); s.ell(18.6, 29.1, 1.2, .5, m.skin);
  tube(s, [[16, 12.4], [16, 14.8]], 1.05, 1.1, m.skinD);
  slab(s, [[13.2, 14.6], [14.8, 14.1], [17.2, 14.1], [18.8, 14.6], [19.6, 15.6], [19.6, 18.8], [20.6, 22.6], [21.3, 27.2], [19.6, 26.7], [18, 27.3], [16.4, 26.7], [14.6, 27.3], [13, 26.7], [10.9, 27.2], [11.6, 22.6], [12.6, 18.8], [12.4, 15.6]], m.jerk);
  for (const [x0, x1] of [[13.8, 12.8], [16, 16.2], [18.2, 19.2]]) s.line(x0, 19.6, x1, 26.4, m.jerkD, 1);
  s.line(13.8, 23.6, 14.8, 24.2, m.jerk, 3); s.line(13.6, 24.6, 15, 25.1, m.jerkD, 1);
  s.rect(18.2, 22.4, 2, 2, m.patch); s.rect(12, 18, 8, 1, m.rope);
  /* the book in its right hand (our left), the elbow at the belt: the front cover and its pages, the back half torn off */
  tube(s, [[13, 15.4], [12.4, 18.4], [11.4, 19.6]], .9, .78, m.jerk);
  s.poly([[5.4, 17.4], [10.6, 18.6], [10.6, 22.6], [5.4, 21.4]], m.cover); s.poly([[6.2, 17.9], [10.6, 18.8], [10.6, 22], [6.2, 21]], m.page); s.poly([[10.6, 18.6], [12.4, 17.9], [11.6, 19.4], [12.8, 20.2], [11.6, 21.4], [12.4, 22.2], [10.6, 22.6]], m.page);
  s.ell(11, 20.2, .9, .85, m.skin);
  /* ears out under the hat */
  s.poly([[11, 9], [2.5, 8], [4, 10], [11, 12.5]], m.head); s.poly([[21, 9], [28.5, 10], [27, 11.5], [21, 12.5]], m.head);
  s.ell(16, 9.5, 6, 5.3, m.head); relight(s, m.head, 14, 7, 9, 7);
  /* the stocking hat: a band, the crown, the long tail sagging over to the right */
  s.ell(16, 4, 6.4, 3.4, m.hat); tube(s, [[14, 2], [8.5, 1], [5, 3.5], [4, 7]], 2.2, 1.1, m.hat); s.rect(9.5, 5, 13, 2, m.hat); s.ell(3.6, 8.4, 1.8, 1.8, m.hatR);
  swap(s, m.hat, m.hatR, (x, y) => (y === 5 || y === 6) ? false : ((x - y) >> 1) % 2 === 0);
  /* its left hand (our right) thrust out at us from the shoulder corner, the sleeve twisting, fingers spread, sparks */
  tube(s, [[19, 15.4], [21.2, 16], [22.2, 15.2]], .95, .85, m.jerk); s.ell(22.5, 14.8, 1.2, 1.15, m.skin);
  s.line(22, 13.6, 21.8, 12.8, m.skin, 3); s.line(23.6, 13.8, 24.2, 13.2, m.skin, 2); s.line(23.8, 15, 24.8, 14.9, m.skin, 2);
  s.outline();
  F.ink(s, 19.8, 15, 20.6, 16.6, '#3a2448', .14); F.ink(s, 20.8, 15.2, 21.6, 16.6, '#3a2448', .14);
  dots(s, [[7, 19], [8, 20], [7, 20]], m.cover, 1); s.fix(8, 19, SPARK[2]);
  sparks(s, [[26, 11, 0], [26, 10, 1], [25, 11, 1], [27, 11, 1], [26, 12, 2], [27, 15, 0], [27, 16, 2], [28, 15, 2], [24, 9, 1], [22, 10, 2], [28, 13, 1], [26, 17, 1], [29, 17, 2]]);
  gobFace(s, m, ['b.......b', '.bb...bb.', '.Ee...Ee.', '.ep...pe.', '....n....', '...NNs...', '...mmm...', '..mtrtm..', '...mmm...'], 12, 6);
  return s; };
const hexSide = () => { const s = pane(), m = hexMats(s), F = A.FORM;
  /* a slight stoop over its book: the far leg back, the near one forward, the feet under the hem */
  tube(s, [[14.6, 26], [14.2, 28.7]], .66, .58, m.skinD); s.poly([[13.4, 29.5], [13.6, 28.4], [14.8, 28.4], [16.6, 29.1], [16.8, 29.5]], m.skinD);
  tube(s, [[17, 26], [17.4, 28.7]], .66, .58, m.skin); s.poly([[16.6, 29.5], [16.8, 28.4], [18, 28.4], [19.8, 29.1], [20, 29.5]], m.skin);
  tube(s, [[16.6, 12.4], [16.2, 14.8]], 1.05, 1.1, m.skinD);
  /* the robe in profile, its front pushed out at the near knee, the back hanging straight to the hem */
  slab(s, [[14.2, 14.4], [16.8, 14.2], [18.2, 15.4], [18.2, 18.6], [19.4, 22.4], [19.8, 24.4], [20.4, 27.2], [18.6, 26.7], [16.8, 27.3], [15, 26.7], [12.8, 27.2], [12.6, 22.6], [13.4, 18.6], [13.4, 15.4]], m.jerk);
  for (const [x0, x1] of [[14.6, 13.8], [16.8, 17], [18.6, 19.4]]) s.line(x0, 19.6, x1, 26.4, m.jerkD, 1);
  s.rect(13, 18, 6, 1, m.rope); s.rect(13.6, 22.4, 2, 2, m.patch);
  /* the book held to its chest in the far hand, open toward us */
  s.poly([[14.6, 15.8], [18.4, 16.6], [18.4, 19.8], [14.6, 19], ], m.cover); s.poly([[15, 16.2], [18.4, 16.9], [18.4, 19.2], [15, 18.5]], m.page); s.poly([[18.4, 16.6], [19.8, 16.2], [19.1, 17.4], [20.2, 18], [18.4, 19.8]], m.page);
  s.poly([[13, 8.5], [3.5, 7.5], [5, 9.5], [13, 12]], m.head);
  s.ell(17.4, 9.6, 5.8, 5.2, m.head); s.poly([[22.4, 8], [26.4, 11.5], [22.9, 12]], m.head); relight(s, m.head, 15.4, 7, 9, 7);
  s.ell(16.4, 4, 6.2, 3.4, m.hat); tube(s, [[13.4, 2], [8.4, 1], [4.9, 3.5], [3.9, 7]], 2.2, 1.1, m.hat); s.rect(10.4, 5, 13, 2, m.hat); s.ell(3.6, 8.4, 1.8, 1.8, m.hatR);
  swap(s, m.hat, m.hatR, (x, y) => (y === 5 || y === 6) ? false : ((x - y) >> 1) % 2 === 0);
  /* the near arm thrust out from the shoulder corner, the sleeve twisting round it, sparks off the fingers */
  tube(s, [[16.2, 15.2], [19.4, 15.6], [22.4, 14.8]], .95, .85, m.jerk); s.ell(23.3, 14.6, 1.05, 1, m.skin);
  s.outline();
  F.ink(s, 18.4, 14.8, 18.9, 16.4, '#3a2448', .14); F.ink(s, 20.2, 14.6, 20.7, 16.2, '#3a2448', .14);
  dots(s, [[16, 17], [17, 17], [16, 18]], m.cover, 1); s.fix(17, 18, SPARK[2]);
  sparks(s, [[26, 14, 0], [26, 13, 1], [25, 14, 1], [27, 14, 1], [26, 15, 2], [25, 11, 0], [24, 10, 2], [26, 10, 2], [25, 17, 1], [27, 17, 2], [24, 12, 2]]);
  gobFace(s, m, ['.bbb...', '..Ee...', '..ep...', '.....n.', '....NN.', '...mmm.', '...mtrm', '...mmm.'], 18, 6);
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
/* the brute's body is the heavy one (docs/anatomy/humanoids.md 1.4 and goblin_brute): the hip joint at half of chin to
   sole, column legs with the knees nearly straight and the feet wider than the hips, arms long enough that the fists
   reach the knees, the forearm thicker than the upper arm, deltoid caps, shoulders wider than the head, the trapezius
   rising to the jaw so there is no neck, the belly hanging over the belt; in profile a barrel chest as deep as it is
   wide and the head carried ahead of the shoulders */
const bruteFront = () => { const s = pane(), m = bruteMats(s);
  /* as side-on: the gate swung up behind its right shoulder (our left) in its right hand, the left arm hanging heavy */
  fieldGate(s, m, 1, 0, 11, 10);
  /* column legs, the feet wider than the hips */
  tube(s, [[13, 21], [12.5, 25.2], [12.3, 28.4]], 1.75, 1.45, m.leg); tube(s, [[19, 21], [19.5, 25.2], [19.7, 28.4]], 1.75, 1.45, m.leg);
  s.ell(12.5, 25.2, 1.5, .7, m.leg, { flat: 3 }); s.ell(19.5, 25.2, 1.5, .7, m.leg, { flat: 3 });
  s.ell(11.6, 28.9, 2.5, 1, m.leg); s.ell(20.4, 28.9, 2.5, 1, m.leg);
  /* the trunk: the trapezius rising to the jaw, two pecs, the belly sagging over the belt */
  s.poly([[12.4, 8.6], [19.6, 8.6], [24.6, 13.2], [7.4, 13.2]], m.pecL);
  s.ell(16, 20, 6.4, 3.8, m.belly); s.ell(12, 15.6, 4.6, 3.6, m.pecL); s.ell(20, 15.6, 4.6, 3.6, m.pecR); contact(s, [m.pecL, m.pecR], m.belly); contact(s, m.pecL, m.pecR, 0);
  slab(s, [[10.6, 21.6], [21.4, 21.6], [21.2, 24.2], [18.4, 23.4], [16, 24.6], [13.6, 23.4], [10.8, 24.2]], m.jerk); s.rect(10, 21, 12, 1, m.rope); s.ell(19.4, 20.9, 1.9, 1.1, m.bread);
  s.line(9, 12, 21, 21, m.strap, 2);
  /* the gate arm up: deltoid cap, the elbow out, the fist on the bottom rail */
  s.ell(8.8, 14.4, 2.7, 2.5, m.arm); tube(s, [[8.6, 14], [5.8, 11.2], [6.6, 8.2]], 1.6, 1.75, m.arm); s.ell(6.8, 8.2, 1.9, 1.7, m.arm); contact(s, m.arm, [m.pecL, m.gate]);
  /* the free arm hanging, the elbow at the waist and the fist at the knee */
  s.ell(23.2, 14.4, 2.7, 2.5, m.arm2); tube(s, [[23.4, 15.2], [24, 19.4]], 1.6, 1.55, m.arm2); tube(s, [[24, 19.4], [23.6, 23.2]], 1.85, 1.5, m.arm2); s.ell(23.4, 24.4, 1.8, 1.6, m.arm2);
  A.FORM.vol(s, m.arm2, 23, 19, 2.6, 6, { lift: .1 }); contact(s, m.arm2, [m.pecR, m.belly, m.jerk]);
  /* the small head, sunk low between the shoulders; ears like cut corners */
  s.poly([[12, 7.5], [7.5, 6], [12, 10.5]], m.head); s.poly([[20, 7.5], [24.5, 6], [20, 10.5]], m.head);
  s.ell(16, 8, 4.6, 4.2, m.head); s.poly([[11.5, 9], [20.5, 9], [20, 13], [12, 13]], m.head); relight(s, m.head, 15, 6, 6, 6); contact(s, m.head, [m.pecL, m.pecR], 0);
  s.outline();
  dots(s, [[12, 6], [13, 6], [14, 7], [15, 7], [16, 7], [17, 7], [18, 7], [19, 6], [20, 6]], m.skinD, 0);
  s.fix(14, 8, '#f0d050'); s.fix(18, 8, '#f0d050'); s.fix(14, 9, '#3a2a10'); s.fix(18, 9, '#3a2a10');
  dots(s, [[13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [18, 11], [19, 11]], m.skinD, 0);
  dots(s, [[13, 10], [19, 10]], m.tusk, 4); dots(s, [[13, 9], [19, 9]], m.tusk, 3); dots(s, [[15, 10], [17, 10]], m.tusk, 3);
  dots(s, [[16, 9], [16, 10]], m.head, 4);
  A.FORM.ink(s, 22.6, 25.4, 24.2, 25.4, '#2a4020', .12); A.FORM.ink(s, 19, 20.6, 19.8, 20.6, '#f0c080', .14);
  return s; };
const bruteSide = () => { const s = pane(), m = bruteMats(s);
  /* the gate swung up behind, about to come down, in the far hand */
  fieldGate(s, m, 1, 0, 11, 10);
  s.ell(12.6, 13.8, 2.6, 2.5, m.arm); tube(s, [[12.6, 13.4], [11.2, 10.8], [10.2, 8.4]], 1.6, 1.75, m.arm); s.ell(10.2, 8.2, 1.9, 1.7, m.arm);
  /* column legs, the near one a little forward, broad feet */
  tube(s, [[14.6, 21], [14.2, 25.2], [13.6, 28.4]], 1.75, 1.45, m.leg); s.poly([[11.8, 29.6], [12.4, 27.8], [14.8, 27.8], [16.8, 28.6], [17, 29.6]], m.leg);
  tube(s, [[16.6, 21], [17.4, 25.2], [17.2, 28.4]], 1.8, 1.5, m.leg); s.poly([[15.4, 29.6], [16, 27.8], [18.4, 27.8], [20.6, 28.6], [20.8, 29.6]], m.leg);
  /* a barrel chest as deep as it is wide, the trapezius hump behind the head, the belly over the belt */
  s.ell(15.4, 16.4, 5.6, 5.6, m.pecL); s.poly([[11.4, 12.4], [14, 9.4], [19.4, 9], [21, 13]], m.pecL); s.ell(17.2, 20.2, 4.8, 3.4, m.belly); relight(s, m.pecL, 13, 12, 9, 8); contact(s, m.belly, m.pecL);
  slab(s, [[11, 21.6], [21.6, 21.6], [21.2, 24.2], [18.4, 23.4], [16, 24.6], [13.6, 23.4], [11.2, 24.2]], m.jerk); s.rect(10.6, 21, 11.4, 1, m.rope); s.ell(12.4, 20.8, 1.8, 1.1, m.bread);
  s.line(11.4, 12, 18, 21, m.strap, 2); contact(s, m.arm, m.pecL);
  /* the head carried forward and low, the jaw out */
  s.poly([[19, 9.5], [21, 7], [21, 11]], m.head);
  s.ell(22.4, 11, 4, 3.8, m.head); s.poly([[22.4, 11], [27.6, 12], [27.2, 15.2], [21.6, 14.8]], m.head); relight(s, m.head, 21.4, 9, 6, 6); contact(s, m.head, [m.pecL, m.belly], 0);
  /* the near arm hanging in front of the thigh, the fist at the knee */
  s.ell(17.6, 13.8, 2.8, 2.6, m.arm2); tube(s, [[17.6, 14.6], [17, 19.2]], 1.6, 1.55, m.arm2); tube(s, [[17, 19.2], [18.4, 23]], 1.85, 1.5, m.arm2); s.ell(18.8, 24.2, 1.75, 1.6, m.arm2);
  relight(s, m.arm2, 16.4, 15, 4, 8); contact(s, m.arm2, [m.pecL, m.belly, m.head, m.jerk]);
  s.outline();
  dots(s, [[20, 9], [21, 9], [22, 9], [23, 9], [24, 9], [25, 9]], m.skinD, 0);
  s.fix(24, 10, '#f0d050'); s.fix(24, 11, '#3a2a10');
  dots(s, [[22, 14], [23, 14], [24, 14], [25, 14], [26, 14]], m.skinD, 0); dots(s, [[26, 13], [23, 13]], m.tusk, 4); dots(s, [[26, 12]], m.tusk, 3);
  dots(s, [[26, 11], [27, 12]], m.head, 4);
  A.FORM.ink(s, 11.8, 20.4, 12.8, 20.4, '#f0c080', .14);
  return s; };
own1('goblin_brute', bruteFront, bruteSide);

/* ================= Goblin raider (Willowbrook, Lv 8): one of Grubnash's farm raiders, ranked by the size of its sack == */
/* a goblin in a dark cowl with its ears out through slits, a hen's feather stuck up in the hood as a uniform, a sly
   narrow-eyed smirk, a rust-red smock, creeping with a dagger low; signature: the huge lumpy burlap sack of stolen hides
   slung over its shoulder, patched and roped, a brown-and-white calfskin hanging out of the neck */
const raidMats = s => Object.assign(gobMats(s, '#7fae5c', '#8a3e2e'), { hood: mat(s, '#3e3428'), sack: mat(s, '#c8ae80', { lo: .38 }), sackD: mat(s, '#8a7048'), hide: mat(s, '#8a5232', { hi: .34 }), feather: mat(s, '#f4ece0'), tip: mat(s, '#b0602e'), rope: mat(s, '#5a3e24') });
/* carrying is drawn as a load (docs/anatomy/humanoids.md, goblin_raider): the trunk leaning forward to bring the sack's
   weight over its feet, the knees bent under it, creeping on its toes, the free hand forward for balance with the
   dagger; from in front the sack shoulder pushed lower than the other, the strap across the chest */
const raidFront = () => { const s = pane(), m = raidMats(s), F = A.FORM;
  /* the sack over its right shoulder (our left), hanging to the thigh, its neck gripped over the shoulder */
  s.ell(9.4, 16.8, 5.2, 6.4, m.sack); s.ell(10.8, 9.4, 2.8, 2.6, m.sack); relight(s, m.sack, 7, 13, 7, 9); s.rect(5.6, 18.6, 2.4, 2.4, m.sackD);
  s.poly([[13, 5.5], [9.5, 3], [5.5, 3.5], [3.5, 6.5], [5, 9], [7, 7.5], [9, 9.5], [11.5, 8]], m.hide); s.edges(m.hide); s.rect(8.6, 10.6, 4.4, 1.6, m.rope);
  /* knees bent under the load */
  gLeg(s, m.skinD, [14.5, 20.6], [13.9, 24.6], [13.8, 28.7], [12.2, 29.3]); gLeg(s, m.skin, [17.5, 20.6], [18.3, 24.6], [18.4, 28.7], [20, 29.3]);
  tube(s, [[15.6, 13.2], [15.6, 15]], 1.05, 1.1, m.skinD);
  /* the smock, the sack shoulder (our left) pushed down */
  slab(s, [[12.6, 15.4], [14.6, 14.6], [17.2, 14.3], [18.8, 14.6], [19.6, 15.4], [19.4, 18.8], [19.8, 21.8], [18.4, 22.8], [17.2, 22], [16, 22.8], [14.8, 22], [13.4, 22.8], [12.2, 21.8], [12.8, 18.8], [12.2, 16.2]], m.jerk);
  s.rect(12, 18.4, 8, 1, m.belt); s.line(19.2, 18.8, 13, 15.2, m.rope, 2);
  /* the dagger hand forward and low for balance */
  gArm(s, m.skin, [19, 15.2], [20.4, 18.4], [21, 20.6], { hy: .5 }); s.ell(19.6, 15.4, .95, .9, m.jerk);
  s.line(21.8, 21.6, 23.6, 25, m.knife, 3); s.line(21, 21.8, 22.8, 25.2, m.knife, 1);
  /* the sack hand up at the shoulder holding the neck */
  gArm(s, m.skin, [13, 15.8], [11.8, 17.6], [11.4, 12.6], { hy: -.4 }); s.ell(12.4, 16, .95, .9, m.jerk);
  /* the cowl, the ears out through slits, the face in its shadow */
  s.poly([[11, 9], [3, 6], [5, 9], [11, 12]], m.head); s.poly([[20, 9], [27, 7], [25, 10], [20, 12]], m.head);
  s.ell(15.5, 9, 6.4, 6.2, m.hood); s.poly([[9.6, 9], [21.4, 9], [20.6, 14.6], [10.4, 14.6]], m.hood); relight(s, m.hood, 13, 5, 9, 9); contact(s, m.hood, m.sack, 0);
  s.ell(15.5, 10.5, 4.4, 4, m.head); relight(s, m.head, 15, 9, 6, 5); grain(s, m.head, (x, y, l) => (y <= 8 ? 1 : null));
  tube(s, [[19.5, 4], [21, 0.5]], 1.3, .8, m.feather);
  s.outline();
  dots(s, [[22, 0], [21, 0]], m.tip, 2); dots(s, [[20, 2], [19, 3]], m.feather, 1);
  for (const [x, y] of [[9, 5], [8, 5], [9, 6], [5, 6], [4, 6], [5, 7], [7, 4]]) s.fix(x, y, HIDE_SPOT_R);
  F.ink(s, 6.2, 13.6, 8.6, 14.6, '#8a7048', .14); F.ink(s, 5.2, 16.6, 7.8, 17.2, '#8a7048', .14); F.ink(s, 5.4, 21.4, 9, 22.2, '#8a7048', .14);
  gobFace(s, m, ['.........', '..bb.bb..', '..Ee.Ee..', '...n.....', '...Ns....', '..mmmmt..'], 11, 8);
  return s; };
const HIDE_SPOT_R = '#ece4d4';
const raidSide = () => { const s = pane(), m = raidMats(s), F = A.FORM;
  /* the far leg back on its toes, the near one forward with the knee bent */
  gLeg(s, m.skinD, [14.6, 20.6], [14.6, 24.6], [12.4, 28.2], [15.2, 29.2], { heel: .2 });
  gLeg(s, m.skin, [15.6, 20.6], [17.8, 24.2], [17, 28.7], [19.8, 29.2]);
  /* the trunk leaning forward over the knees, the sack on its back over the far shoulder */
  tube(s, [[17.6, 13], [17.2, 15]], 1.05, 1.1, m.skinD);
  slab(s, [[15.2, 15], [17.8, 14.6], [19.2, 15.6], [19, 18], [19.2, 20], [18.6, 22], [17.4, 22.8], [16.2, 22], [14.8, 22.8], [13.6, 21.8], [14, 19.2], [14.4, 16.4]], m.jerk); s.rect(13.6, 18.6, 5.8, 1, m.belt);
  s.ell(10.4, 15.6, 5.2, 6, m.sack); s.ell(13, 9.6, 2.6, 2.6, m.sack); relight(s, m.sack, 8, 11, 8, 9); s.rect(6, 15.6, 2.4, 2.4, m.sackD);
  s.poly([[9.4, 5.6], [12.4, 3.2], [15.6, 3.8], [16.6, 6.2], [14.6, 7.6], [12.8, 6.2], [10.6, 8]], m.hide); s.edges(m.hide);
  s.line(18.6, 15.2, 14.6, 20.6, m.rope, 2);
  /* the head pushed forward under the cowl */
  s.poly([[17.4, 8.6], [9.6, 6.4], [11, 9.2], [17.4, 11.6]], m.head);
  s.ell(20, 9.6, 5.4, 5.6, m.hood); s.poly([[15, 9], [24.6, 9], [24, 14.4], [15.4, 14.4]], m.hood); relight(s, m.hood, 18, 6, 8, 8); contact(s, m.hood, m.sack, 0);
  s.ell(22, 10.6, 3.5, 3.6, m.head); s.poly([[24, 9.6], [27.8, 12.4], [24.4, 13.2]], m.head); relight(s, m.head, 22, 9, 5, 5);
  tube(s, [[18, 4.2], [17, 0.5]], 1.3, .8, m.feather);
  /* the near hand out ahead for balance, the dagger in it */
  gArm(s, m.skin, [18, 15.6], [19.6, 18.4], [22.4, 19.4], { hand: false }); s.ell(17.8, 15.8, .95, .95, m.jerk); s.ell(22.8, 19.6, .95, .85, m.skin);
  s.line(23.8, 19.6, 27.8, 18, m.knife, 3); s.line(23.8, 20.4, 27.8, 18.8, m.knife, 1);
  s.outline();
  dots(s, [[17, 0], [16, 0]], m.tip, 2);
  for (const [x, y] of [[11, 4], [12, 4], [11, 5], [15, 5], [16, 5], [15, 6], [14, 3]]) s.fix(x, y, HIDE_SPOT_R);
  F.ink(s, 7.2, 12.4, 9.8, 13.4, '#8a7048', .14); F.ink(s, 6, 17.6, 8.8, 18.2, '#8a7048', .14);
  gobFace(s, m, ['.bb...', '.Ee...', '..n...', '..Ns..', '.mmmt.'], 22, 9);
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
  /* the lantern abdomen joined to the back of the thorax and trailing back and down, about half the body's length */
  tube(s, [[16.4, 16.8], [12.6, 19], [8.4, 20.6]], 2.9, 1.7, m.lamp);
  /* six legs, all from the underside of the thorax, hanging forward */
  for (const [x0, x1, y1] of [[17.6, 17.2, 21.6], [19, 19.8, 22.2], [20.4, 22.8, 21]]) tube(s, [[x0, 17.4], [x1, y1]], .45, .35, m.body);
  /* the furry thorax, the head set straight on its front with no neck, the feathery antenna */
  s.ell(18.8, 15.4, 3.4, 3, m.fluff); s.ell(22.2, 14.8, 2.2, 2.1, m.body); contact(s, m.body, m.fluff);
  tube(s, [[22.6, 12.8], [24.6, 8.4], [28.2, 6.2]], .8, .55, m.feel);
  s.outline();
  for (const x of [9, 11, 13]) { s.set(x, 19 + (x < 11 ? 0 : -1), m.lamp, 4); s.set(x, 21, m.lamp, 1); } s.set(15, 18, m.lamp, 2);
  for (const [x, y] of [[26, 7], [27, 6], [25, 9], [28, 7]]) s.fix(x, y, '#e8d8b0');
  s.fix(22, 14, '#ffffff'); s.fix(23, 14, '#2a2a3a'); s.fix(22, 15, '#2a2a3a'); s.fix(23, 15, '#120e1a');
  for (const [x, y] of [[6, 21], [12, 25], [17, 23], [8, 24]]) s.fix(x, y, '#ffe08a');
  pool(s, 12, 7);
  return s; };
own1('lanternmoth', mothFront, mothSide, { flies: true });

/* ================= Rilljaw (Willowbrook, Lv 6): a stream newt that has started coming up into the reed ponds ====== */
/* a long, low, wet teal newt with dark spots and loose skin folds along its flanks, a low wavy orange crest down its
   back and a finned paddle of a tail, frilly orange gills behind its head; signature: its great wide mouth, a whole
   head across, lined with rows of tiny teeth, with a pink shrimp still hanging out of it. Built as a giant salamander
   (docs/anatomy/birds-reptiles.md, rilljaw): head about a sixth of its length, flat and wider than high, small eyes on
   top; trunk and tail about two fifths each, the tail flattened side to side with a fin; belly on the ground, short legs
   sprawled out to the sides, height at the back about a seventh of its length. */
const rillMats = s => ({ skin: mat(s, '#4f9c91', { lo: .4 }), head: mat(s, '#4f9c91', { lo: .4 }), belly: mat(s, '#b8d8b0'), fin: mat(s, '#e09048', { hi: .35 }), gill: mat(s, '#e86a5a'), leg: mat(s, '#3e7e76'), jaw: mat(s, '#3a7a72'), shrimp: mat(s, '#f08a7a') });
const RILL_SPOT = '#2a5a54', RILL_MOUTH = '#2a1018', RILL_TOOTH = '#f4f0e0';
/* a sprawled leg: out from the body to a raised elbow, down to a splayed foot of short toes */
const rillLeg = (s, mm, h, e, f, d) => { tube(s, [h, e, f], 1.05, .75, mm); for (const k of [-1, 0, 1]) tube(s, [f, [f[0] + d * 1.1 + k * .9, 29.3]], .4, .3, mm); };
const rillFront = () => { const s = pane(), m = rillMats(s), F = A.FORM;
  /* coming at us, flat to the ground: the crest down its back seen end-on behind the head, the gills fanned out either
     side, the broad flat head with its mouth a wide line, the legs bowing out */
  s.poly([[15, 24], [15.4, 21.2], [16, 20.4], [16.6, 21.2], [17, 24]], m.fin); s.edges(m.fin);
  s.ell(16, 26.4, 8.4, 2.6, m.skin); relight(s, m.skin, 13, 24, 9, 4);
  rillLeg(s, m.jaw, [21, 27.4], [24.6, 26], [25.6, 28.4], 1); rillLeg(s, m.jaw, [11, 27.4], [7.4, 26], [6.4, 28.4], -1);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) tube(s, [[16 + d * 6.4, 24.4 + i * .8], [16 + d * (9.6 + i * .9), 21.6 + i * 1.5]], .75, .5, m.gill);
  /* the head: wider than high, the eyes small and up on top */
  s.ell(16, 26.2, 7.2, 2.8, m.head); s.ell(12.4, 24, 1.3, 1, m.head); s.ell(19.6, 24, 1.3, 1, m.head); relight(s, m.head, 14, 24, 8, 3);
  s.ell(16, 28.2, 6.4, 1.1, m.belly);
  s.outline();
  /* the mouth: a wide line across the whole head, tiny teeth along it, the shrimp hanging out */
  for (let x = 10; x <= 22; x++) s.set(x, 27, m.jaw, 0); for (const x of [11.5, 13.5, 15.5, 17.5, 19.5]) F.dab(s, x, 26.6, .2, .2, RILL_TOOTH);
  s.ell(18.4, 28, .7, .7, m.shrimp); dots(s, [[18, 28], [19, 29]], m.shrimp, 2);
  for (const [x, y] of [[10, 25], [22, 25], [14, 25], [5, 27]]) s.fix(x, y, RILL_SPOT);
  s.fix(12, 24, '#e8e070'); s.fix(19, 24, '#e8e070'); F.dab(s, 12.6, 24.5, .3, .3, '#1a1418'); F.dab(s, 19.6, 24.5, .3, .3, '#1a1418');
  return s; };
const rillSide = () => { const s = pane(), m = rillMats(s), F = A.FORM;
  /* the far legs, sprawled out on the other side */
  rillLeg(s, m.jaw, [23.6, 27.4], [24.6, 26.4], [25.6, 28.6], 1); rillLeg(s, m.jaw, [15.2, 27.6], [15.4, 26.6], [16.8, 28.6], 1);
  /* the tail: flattened side to side, a fin along its top and bottom, tapering to a point */
  s.poly([[14, 24.6], [8, 25.2], [1, 27], [8, 28.6], [14, 28.8]], m.fin);
  tube(s, [[14.4, 26.8], [8, 27], [1.6, 27.2]], 2, .4, m.skin);
  /* the trunk: long and low, belly on the ground, a low wavy crest along the back */
  s.poly([[14, 25], [15.4, 23.6], [17, 24.4], [18.6, 23.4], [20.2, 24.2], [21.8, 23.4], [23.4, 24.2], [25, 23.8], [25.6, 25]], m.fin);
  s.ell(20, 26.6, 6.6, 2.4, m.skin); relight(s, m.skin, 17, 24.6, 9, 3); s.ell(19.6, 28.4, 6, .8, m.belly);
  /* the gills behind the head, three frills fanned up and back */
  for (let i = 0; i < 3; i++) tube(s, [[26.4, 25 + i * .8], [24.4 - i * .5, 22 + i * 1.4]], .7, .5, m.gill);
  /* the head: flat, a sixth of the length, the snout rounded, a small eye bulging on top */
  s.ell(28.4, 26.6, 3.2, 2.1, m.head); s.ell(27.8, 24.8, 1.2, .9, m.head); relight(s, m.head, 27, 25, 4, 2); contact(s, m.head, m.skin, 0);
  /* the near legs, sprawled: elbow out and up, a splayed foot */
  rillLeg(s, m.leg, [24.4, 27.6], [25.6, 26.6], [26.8, 28.6], 1); rillLeg(s, m.leg, [16, 27.8], [16.6, 26.8], [18, 28.6], 1);
  s.outline();
  /* the mouth: a long line from snout to behind the eye, tiny teeth, the shrimp hanging out of the front */
  for (let x = 26; x <= 31; x++) s.set(x, 27, m.jaw, 0); for (const x of [27.5, 29, 30.4]) F.dab(s, x, 26.6, .2, .2, RILL_TOOTH);
  s.ell(31, 28.2, .6, .6, m.shrimp); s.fix(31, 29, '#c85a5a');
  /* loose skin folds along the flank, spots */
  F.ink(s, 15, 27, 18, 26.6, '#2f6a62', .1); F.ink(s, 18, 26.6, 21, 27.1, '#2f6a62', .1); F.ink(s, 21, 27.1, 24, 26.7, '#2f6a62', .1);
  for (const [x, y] of [[17, 25], [21, 25], [12, 26], [8, 27], [28, 25]]) s.fix(x, y, RILL_SPOT);
  s.fix(28, 24, '#e8e070'); F.dab(s, 28.5, 24.5, .3, .3, '#1a1418');
  return s; };
own1('rilljaw', rillFront, rillSide);

/* ================= Tattercap (Willowbrook, Lv 9): a mushroom imp that pulls washing off the lines ================ */
/* a stubby cream stalk under a wide red fly-agaric cap, white gills under the brim, the cap's edge torn into tatters
   with a hole through it and round white warts scattered over it; a wicked grin on the stalk under the brim, the
   mushroom's ring hanging round its neck like a collar and its bulb for hips; signature: a wooden clothes peg clipped
   to the front of its cap's brim (on its left) and a stolen striped sock it runs off with, trailing like a flag (Wren
   sews the ones she catches tiny hats). Built on the fly agaric (docs/anatomy/humanoids.md, tattercap): the cap more
   than twice the stalk's width, gills showing under the rim in profile, the ring, the bulbous base; soft stalk limbs. */
const tatMats = s => ({ cap: mat(s, '#c83a28', { lo: .45, hi: .3, gl: .5 }), capU: mat(s, '#8a2a20'), gill: mat(s, '#ece2cc'), stalk: mat(s, '#ece0c6', { lo: .3 }), ring: mat(s, '#f4ecd8', { lo: .34 }), peg: mat(s, '#d8b07a'), pegD: mat(s, '#8a9098'), sock: mat(s, '#e8e4dc'), sockR: mat(s, '#5a8ac8') });
const tatCap = (s, m, cx, w, tilt) => { /* dome, the torn hem, the hole */
  s.ell(cx, 10.6, w, 7, m.cap); s.rect(cx - w, 10.6, w * 2 + 1, 3, m.cap);
  /* the hem torn into tatters: hanging strips and bites out of it */
  for (let x = Math.ceil(cx - w); x <= cx + w; x++) { const k = ((x - cx + 20) * 5) % 7; if (k < 2) { s.set(x, 13.6, m.cap, 2); s.set(x, 14.6, m.cap, 1); } else if (k === 4 || k === 5) { s.set(x, 12.6, null); if (k === 4) s.set(x, 11.6, null); } }
  relight(s, m.cap, cx - 1 + tilt, 9.6, w + 2, 9); for (const [a, b] of [[4, 7], [5, 7], [4, 8], [5, 8]]) s.set(cx + a, b, null); };
/* the white warts: round flecks of the veil, scattered loosely */
const warts = (s, pts) => pts.forEach(([x, y, r]) => { A.FORM.dab(s, x, y, r, r, '#f8f2ea'); A.FORM.dab(s, x + r * .4, y + r * .4, r * .45, r * .45, '#d8c8c0'); });
/* the gills: fine radiating lines under the brim */
const gills = (s, x0, x1, y, col = '#b8a888') => { for (let x = x0; x <= x1; x += .8) A.FORM.ink(s, x, y, x + (x - (x0 + x1) / 2) * .08, y + .9, col, .07); };
const peg = (s, m, x, y) => { s.rect(x, y, 2, 7, m.peg); s.set(x, y + 3, m.pegD, 2); s.set(x + 1, y + 3, m.pegD, 2); s.line(x, y + 4, x + 1, y + 4, m.pegD, 1); };
const tatFront = () => { const s = pane(), m = tatMats(s);
  /* running at us as it runs side-on: the sock flying out behind it in the hand swung back (its right, our left), its
     left hand reaching forward toward us, waddling on two stubby feet */
  s.poly([[11, 20.6], [6, 19.6], [2.5, 20.6], [1.5, 23.1], [4, 24.1], [10, 23.6]], m.sock); s.edges(m.sock); swap(s, m.sock, m.sockR, (x, y) => x % 3 === 0);
  tube(s, [[12.4, 22], [9.6, 22]], 1.1, 1, m.stalk); s.ell(9.2, 22, 1.3, 1.2, m.stalk);
  /* the stubby feet, one forward of the other */
  s.ell(13.2, 28.8, 2.2, 1.1, m.stalk); s.ell(18.8, 28.6, 2.4, 1.3, m.stalk);
  /* the stalk: narrower under the cap, swelling to the bulb of the hips */
  s.ell(16, 25.2, 5, 3.6, m.stalk); s.poly([[12.2, 15], [19.8, 15], [20.4, 23], [11.6, 23]], m.stalk); relight(s, m.stalk, 14, 18, 7, 9);
  tube(s, [[19.6, 22], [21.6, 23]], 1.1, 1, m.stalk); s.ell(22, 23.4, 1.5, 1.4, m.stalk);
  /* the ring hanging round its neck like a ruff */
  s.poly([[11.4, 20], [20.6, 20], [21.4, 21.8], [19, 22.4], [16, 22], [13, 22.4], [10.6, 21.8]], m.ring);
  s.ell(16, 14.2, 7.4, 1.6, m.gill, { flat: 2 });
  tatCap(s, m, 16, 12, 0);
  peg(s, m, 21, 10.6);
  s.outline();
  gills(s, 10, 22, 14.3);
  warts(s, [[11, 6, .7], [15.4, 3.8, .6], [8.4, 9.6, .55], [17.6, 8.6, .7], [24.2, 10.4, .5], [13.2, 9.4, .45], [21.4, 5.6, .5], [6.4, 12.2, .4]]);
  for (const x of [13, 16, 19]) A.FORM.ink(s, x, 20.4, x - .2, 21.8, '#c8bca0', .07);
  /* the face under the brim: wide eyes, a wicked grin */
  eye(s, 13, 16, { kind: 'big' }); eye(s, 18, 16, { kind: 'big' }); dots(s, [[12, 15], [13, 15], [19, 15], [20, 15]], m.stalk, 0);
  dots(s, [[13, 18], [14, 19], [15, 19], [16, 19], [17, 19], [18, 18]], m.stalk, 0); s.fix(15, 20, '#4a2a3a'); s.fix(16, 20, '#4a2a3a');
  s.fix(12, 18, '#e8a0a0'); s.fix(19, 18, '#e8a0a0');
  return s; };
const tatSide = () => { const s = pane(), m = tatMats(s);
  /* running: the sock trailing behind like a flag */
  s.poly([[9, 20], [9, 23], [3, 24], [1, 22.5], [2, 20.5]], m.sock); s.edges(m.sock); swap(s, m.sock, m.sockR, (x, y) => x % 3 === 0);
  tube(s, [[13.4, 21.6], [10.5, 21.4]], 1.1, 1, m.stalk); s.ell(10, 21.4, 1.3, 1.2, m.stalk);
  /* the back foot pushing off, the front one forward */
  tube(s, [[14, 26.6], [12, 28.4]], 1.4, 1.2, m.stalk); s.ell(11.6, 28.7, 2.2, 1.1, m.stalk);
  s.ell(15.8, 25.2, 4.4, 3.4, m.stalk); s.poly([[12.6, 15], [18.8, 15], [19.6, 23], [12.4, 23]], m.stalk); relight(s, m.stalk, 14, 18, 7, 9);
  tube(s, [[17.4, 27], [19.6, 28.4]], 1.4, 1.2, m.stalk); s.ell(20.4, 28.7, 2.4, 1.1, m.stalk);
  tube(s, [[18.6, 21.8], [21.6, 22.4], [23.4, 21]], 1.1, 1, m.stalk);
  /* the ring hanging round the stalk, longer at the back as it runs */
  s.poly([[12, 20], [19.4, 20], [20, 21.6], [16.4, 22], [12.6, 22.8], [11.4, 21.8]], m.ring);
  /* the cap tipped back as it runs: the gills showing under the front of the brim */
  s.poly([[6, 13.6], [24.4, 13.2], [23.6, 15.8], [8, 15]], m.gill, { flat: 2 });
  tatCap(s, m, 15, 12, -2);
  peg(s, m, 17, 10.6);
  s.outline();
  gills(s, 7.6, 23, 14.2);
  warts(s, [[9.4, 7, .65], [14.2, 4, .6], [6.4, 10.2, .5], [16.4, 8.6, .7], [22.2, 10.8, .5], [11.6, 9.8, .45], [19.6, 5.6, .5]]);
  for (const x of [14, 17]) A.FORM.ink(s, x, 20.4, x - .3, 21.8, '#c8bca0', .07);
  eye(s, 18, 16, { kind: 'big' }); dots(s, [[17, 15], [18, 15]], m.stalk, 0);
  dots(s, [[16, 18], [17, 19], [18, 19], [19, 18]], m.stalk, 0); s.fix(18, 20, '#4a2a3a'); s.fix(19, 18, '#e8a0a0');
  return s; };
own1('tattercap', tatFront, tatSide);

/* ================= Thicket spider (Willowbrook, Lv 6): the size of a dinner plate and twice as pleased to see you == */
/* a leggy olive spider up on tiptoe, legs banded pale at every joint, a round abdomen marked with a cross of pale
   spots, two big glossy eyes among six small ones over a pair of fangs set in a delighted grin; signature: the line of
   its own good silk, the stuff bowstrings are made of, running from its spinnerets. Built as an orb-weaver (docs/anatomy/
   birds-reptiles.md, thicket spider): cephalothorax about 40% of the body and a round abdomen 60%, all eight legs from
   the cephalothorax, each femur rising steeply to a knee about a body's height above the back, then sloping down and
   out to the foot; front legs longest (I > II > IV > III), body to leg span about 1 : 3. */
const spiMats = s => ({ body: mat(s, '#5a6448', { lo: .42 }), abd: mat(s, '#6a6a46', { lo: .42 }), leg: mat(s, '#5a6644', { hi: .34 }), legF: mat(s, '#3c4430'), band: mat(s, '#c8c08a'), mark: mat(s, '#a8a858'), fang: mat(s, '#e8dcc0') });
const SILK = ['#f4f0e8', '#b8b4ac'];
/* a jointed leg: hip on the cephalothorax, the femur up to a high knee, the tibia and metatarsus down to the foot;
   pale bands at the knee, mid-shank and ankle */
const spiLeg = (s, m, mm, h, k, f, r = .62) => { tube(s, [h, k], r, r * .9, mm); tube(s, [k, f], r * .88, r * .5, mm); s.ell(k[0], k[1], r * .95, r * .95, m.band, { flat: 2 });
  for (const t of [.45, .82]) s.ell(k[0] + (f[0] - k[0]) * t, k[1] + (f[1] - k[1]) * t, r * .7, r * .7, m.band, { flat: 2 }); };
const spiFront = () => { const s = pane(), m = spiMats(s), F = A.FORM;
  /* the silk line it came down on, from the spinnerets behind */
  for (let y = 0; y <= 11; y++) s.fix(16, y, SILK[y % 3 === 0 ? 1 : 0]);
  /* the round abdomen behind and above the cephalothorax */
  s.ell(16, 15.6, 5.4, 4.6, m.abd); relight(s, m.abd, 15, 13, 7, 6);
  /* the back legs (IV) behind, then III, II and the long front legs I, radiating, knees high and wide */
  for (const d of [-1, 1]) { const X = x => 16 + d * x;
    spiLeg(s, m, m.legF, [X(2), 21], [X(9.6), 8.4], [X(12.4), 29.2]);
    spiLeg(s, m, m.legF, [X(2.4), 21.6], [X(12.4), 11.6], [X(15), 29.2]);
    spiLeg(s, m, m.leg, [X(2.4), 22.2], [X(10.6), 9.6], [X(9.6), 29.4]);
    spiLeg(s, m, m.leg, [X(1.8), 22.6], [X(6.6), 10.4], [X(4.8), 29.6]); }
  /* the cephalothorax: the face end, low in front of the abdomen */
  s.ell(16, 21.4, 3.6, 2.8, m.body); relight(s, m.body, 15, 19, 5, 4); contact(s, m.body, m.abd, 0);
  /* the chelicerae and the palps beside them */
  s.ell(15, 24.2, 1, 1.2, m.body); s.ell(17, 24.2, 1, 1.2, m.body); tube(s, [[13.2, 23], [12.4, 25.4]], .5, .4, m.leg); tube(s, [[18.8, 23], [19.6, 25.4]], .5, .4, m.leg);
  s.outline();
  /* the cross of pale spots on the abdomen's back */
  for (const [x, y] of [[16, 11.6], [16, 13], [16, 14.4], [14.4, 13], [17.6, 13], [16, 16]]) F.dab(s, x, y, .34, .34, '#e0dcae');
  /* eight eyes in rows at the front of the carapace: two big glossy ones in a delighted look */
  eye(s, 14, 20, { kind: 'big', white: '#3a2a30', ink: '#0e0a0e' }); eye(s, 17, 20, { kind: 'big', white: '#3a2a30', ink: '#0e0a0e' });
  s.fix(15, 20, '#2a1a20'); s.fix(18, 20, '#2a1a20'); for (const [x, y] of [[13, 19], [19, 19], [15, 19], [17, 19]]) F.dab(s, x + .5, y + .3, .22, .22, '#c83a3a');
  for (const [x, y] of [[13.4, 22.2], [16, 22.8], [18.6, 22.2]]) F.dab(s, x, y, .2, .2, '#2a3020');
  s.fix(15, 25, '#e8dcc0'); s.fix(16, 25, '#e8dcc0'); s.fix(15, 26, '#a89a7a'); s.fix(16, 26, '#a89a7a');
  return s; };
const spiSide = () => { const s = pane(), m = spiMats(s), F = A.FORM;
  /* the far legs (darker) */
  spiLeg(s, m, m.legF, [21, 20.6], [25.6, 10.6], [30.6, 29]); spiLeg(s, m, m.legF, [20.2, 20.8], [22.6, 9.6], [27.6, 29.2]);
  spiLeg(s, m, m.legF, [19.4, 21], [18.4, 12], [15.4, 29.2]); spiLeg(s, m, m.legF, [18.8, 21], [15.6, 10.4], [7.2, 29.2]);
  /* the round abdomen behind, raised over the cephalothorax, the spinnerets at its tail; the silk line rising from them */
  s.ell(13.2, 17.8, 4.2, 3.6, m.abd); relight(s, m.abd, 12, 15, 6, 5); s.ell(9.4, 19.4, .8, .7, m.abd);
  s.ell(19.8, 20.6, 2.6, 2, m.body); relight(s, m.body, 19, 19, 4, 3); contact(s, m.body, m.abd, 0);
  s.ell(22.2, 21.8, .9, 1.2, m.body); tube(s, [[21.6, 21.6], [23.4, 23.2], [24.4, 25.6]], .45, .35, m.leg);
  /* the near legs: the front pair longest and reaching forward, the back pairs reaching back */
  spiLeg(s, m, m.leg, [18.8, 21.4], [14.4, 11.6], [5.6, 29.6]); spiLeg(s, m, m.leg, [19.4, 21.6], [17.4, 13.2], [13.6, 29.6]);
  spiLeg(s, m, m.leg, [20.2, 21.6], [21.6, 10.6], [26.2, 29.6]); spiLeg(s, m, m.leg, [21, 21.4], [24.4, 11.6], [29.6, 29.6]);
  s.outline();
  for (let y = 0; y <= 18; y++) s.fix(9, y, SILK[y % 3 === 0 ? 1 : 0]);
  for (const [x, y] of [[13.2, 14.8], [11.4, 15.4], [15, 15.4], [13.2, 16.6]]) F.dab(s, x, y, .3, .3, '#e0dcae');
  eye(s, 21, 19, { kind: 'big', white: '#3a2a30', ink: '#0e0a0e' }); s.fix(22, 19, '#2a1a20'); F.dab(s, 20.6, 18.6, .22, .22, '#c83a3a'); F.dab(s, 22.3, 20.6, .2, .2, '#c83a3a');
  s.fix(22, 23, '#e8dcc0'); s.fix(22, 24, '#a89a7a');
  return s; };
own1('thicket_spider', spiFront, spiSide);

/* ================= Mossback spider (Mossbarrow, Lv 12): lets moss grow on its back to pass for a rock ============ */
/* squat and heavy, the abdomen a grey field boulder furred with moss, a sprig of tiny flowers and a toadstool on top,
   a dark furry cephalothorax in front with a cluster of red eyes, two hooked fangs and a pair of palps; signature: the
   rock-and-moss back itself ("It is not a rock"). Built as a tarantula (docs/anatomy/birds-reptiles.md, mossback
   spider): cephalothorax about 45% of the body, the abdomen oval, eight thick hairy legs from the cephalothorax with
   their knees above the body, body to leg span about 1 : 2.5. */
const mossMats = s => ({ rock: mat(s, '#8a8a84', { lo: .42 }), moss: mat(s, '#6a9a44', { hi: .32 }), mossD: mat(s, '#4a6e32'), leg: mat(s, '#6e5e44'), legF: mat(s, '#3a3428'), under: mat(s, '#3a3628'), cap: mat(s, '#c84a3a'), stem: mat(s, '#ece0c4'), fang: mat(s, '#d8c8a0'),
  ceph: mat(s, '#4e4434', { lo: .42 }) });
const mossTop = (s, m, cx, cy, rx, ry) => { s.ell(cx, cy + ry * .12, rx, ry * .88, m.rock); s.ell(cx - rx * .45, cy - ry * .25, rx * .5, ry * .62, m.rock); s.ell(cx + rx * .4, cy - ry * .35, rx * .52, ry * .66, m.rock);
  relight(s, m.rock, cx - rx * .3, cy - ry * .5, rx * 1.05, ry * 1.1);
  swap(s, m.rock, m.moss, (x, y) => y < cy - ry * .1 + Math.sin(x * 1.1) * 1.4); swap(s, m.moss, m.mossD, (x, y) => (x * 3 + y * 5) % 7 === 0 || (x * 5 + y) % 11 === 0);
  /* two cracks in the stone */
  for (const [x0, y0, pts] of [[cx - rx * .5, cy + 1, [[1, 1], [2, 1], [2, 2]]], [cx + rx * .3, cy + 1, [[0, 1], [1, 2], [0, 3]]]]) for (const [a, b] of pts) if (s.get(Math.round(x0 + a), Math.round(y0 + b)) === m.rock) s.set(x0 + a, y0 + b, m.rock, 0); };
/* a thick leg: femur up to the knee, the shank down to the foot, a knuckle at the knee; hairs bristle after the outline */
const mossLeg = (s, mm, h, k, f) => { tube(s, [h, k], .72, .64, mm, { flat: 2 }); tube(s, [k, f], .64, .4, mm, { flat: 2 }); s.set(k[0], k[1], mm, 4); s.set(k[0], k[1] + 1, mm, 3); };
const legHairs = (s, legs) => { for (const [, k, f] of legs) for (const t of [.2, .45, .7]) { const x = k[0] + (f[0] - k[0]) * t, y = k[1] + (f[1] - k[1]) * t, dx = f[0] - k[0], dy = f[1] - k[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (const sd of [-1, 1]) A.FORM.ink(s, x + nx * sd * .8, y + ny * sd * .8, x + nx * sd * 1.3 + dx / L * .4, y + ny * sd * 1.3 + dy / L * .4, '#2a2218', .09); } };
const mossFront = () => { const s = pane(), m = mossMats(s); s.keepLight = new Set([m.leg, m.legF]);
  /* the back legs behind the body */
  const back = []; for (const d of [-1, 1]) { const X = x => 16 + d * x; back.push([[X(3), 22.4], [X(11.4), 11.4], [X(13.6), 29]], [[X(3.4), 23], [X(13.8), 14], [X(15), 29.2]]); }
  back.forEach(([h, k, f]) => mossLeg(s, m.legF, h, k, f));
  /* the mossy rock of an abdomen behind and above */
  mossTop(s, m, 16, 16.4, 8.6, 6.2);
  /* the cephalothorax in front: low, dark and furry, the face end */
  s.ell(16, 22.6, 4.6, 3, m.ceph); relight(s, m.ceph, 15, 21, 6, 4);
  const front = []; for (const d of [-1, 1]) { const X = x => 16 + d * x; front.push([[X(3.4), 23.4], [X(9.4), 13.6], [X(11.4), 29.4]], [[X(2.6), 23.8], [X(7), 15.4], [X(6.6), 29.6]]); }
  front.forEach(([h, k, f]) => mossLeg(s, m.leg, h, k, f));
  /* the chelicerae, the palps beside them */
  s.ell(14.8, 25.4, 1.3, 1.4, m.ceph); s.ell(17.2, 25.4, 1.3, 1.4, m.ceph); tube(s, [[12.6, 24.6], [11.6, 27.6]], .7, .6, m.leg); tube(s, [[19.4, 24.6], [20.4, 27.6]], .7, .6, m.leg);
  /* a toadstool and a sprig of flowers on top */
  s.rect(20, 7.6, 1, 3, m.stem); s.ell(20.5, 7.1, 2.4, 1.4, m.cap); s.line(11, 10.6, 11, 7.6, m.mossD, 2);
  s.outline(); legHairs(s, [...back, ...front]);
  s.fix(19, 7, '#f4e4d8'); s.fix(21, 7, '#f4e4d8');
  for (const [x, y] of [[10, 7], [12, 7], [11, 6]]) s.fix(x, y, '#f0e8f8'); s.fix(11, 7, '#f0c840');
  /* the eye cluster on the front of the carapace, the fangs hooked under */
  s.fix(15, 21, '#e83a2a'); s.fix(16, 21, '#ff8a6a'); s.fix(17, 21, '#e83a2a'); s.fix(14, 22, '#a81a1a'); s.fix(18, 22, '#a81a1a'); A.FORM.dab(s, 16.5, 20.3, .2, .2, '#ff6a4a');
  s.fix(14, 27, '#d8c8a0'); s.fix(17, 27, '#d8c8a0'); s.fix(14, 28, '#8a7a5a'); s.fix(17, 28, '#8a7a5a');
  return s; };
const mossSide = () => { const s = pane(), m = mossMats(s); s.keepLight = new Set([m.leg, m.legF]);
  const far = [[[20.2, 22], [24.2, 12.6], [29.6, 29]], [[19.2, 22.4], [21.4, 12], [25.6, 29.2]], [[17.8, 22.4], [16, 12.8], [14, 29.2]], [[17, 22.2], [13, 12.2], [6.4, 29.2]]];
  far.forEach(([h, k, f]) => mossLeg(s, m.legF, h, k, f));
  /* the abdomen: an oval of mossy rock behind */
  mossTop(s, m, 11.4, 18.2, 5.2, 4.4);
  /* the cephalothorax in front, about as long as the abdomen is wide; chelicerae and a palp at the front */
  s.ell(19.2, 22, 3.4, 2.3, m.ceph); relight(s, m.ceph, 18, 20.6, 5, 3); s.ell(22.2, 23.6, 1.1, 1.5, m.ceph); tube(s, [[21.8, 23.2], [24, 25.2], [24.8, 28]], .6, .5, m.leg);
  const near = [[[16.8, 23.2], [11.6, 13.6], [3.8, 29.6]], [[18, 23.6], [16, 14.4], [12.2, 29.6]], [[19.6, 23.6], [21.4, 14], [24.4, 29.6]], [[20.8, 23.2], [25.4, 13.6], [30.6, 29.6]]];
  near.forEach(([h, k, f]) => mossLeg(s, m.leg, h, k, f));
  s.rect(9, 11, 1, 3, m.stem); s.ell(9.5, 10.5, 2.2, 1.3, m.cap); s.line(14, 15, 14, 12, m.mossD, 2);
  s.outline(); legHairs(s, [...far, ...near]);
  s.fix(8, 10, '#f4e4d8'); s.fix(10, 10, '#f4e4d8');
  for (const [x, y] of [[13, 11], [15, 11], [14, 10]]) s.fix(x, y, '#f0e8f8'); s.fix(14, 11, '#f0c840');
  /* the eye cluster on the carapace's front, the fang hooked under the chelicera */
  s.fix(21, 20, '#e83a2a'); s.fix(22, 21, '#ff8a6a'); s.fix(20, 20, '#a81a1a'); A.FORM.dab(s, 21.6, 20.3, .2, .2, '#ff6a4a');
  s.fix(23, 25, '#d8c8a0'); s.fix(23, 26, '#8a7a5a');
  return s; };
own1('mossback_spider', mossFront, mossSide);

/* ================= Haunted scarecrow (Mossbarrow, Lv 16): straw and old grudges; moves when you're not looking ===== */
/* a burlap sack for a head with a stitched grin and a candle-glow behind the eye holes, a battered straw hat, a patched
   coat on its crossbar with straw bursting from the cuffs, hem and collar, stuck on its post; signature: the crow that
   rides on its hat brim and won't leave. Built as a real scarecrow (docs/anatomy/humanoids.md, scarecrow): the cross is
   its skeleton, a straight, level crossbar about twice the head's width carrying the sleeves, trousers hanging either
   side of the post with a fold at the knee; it is waking: its left forearm has come down off the bar, folding where the
   stuffing folds at the elbow. Side-on the crossbar points at us, so the shoulders narrow to the bar's end. */
const scareMats = s => ({ sack: mat(s, '#c8a878', { lo: .38 }), hat: mat(s, '#d8b860', { lo: .4 }), band: mat(s, '#8a3a2a'), coat: mat(s, '#7a4a3a', { lo: .38 }), patch: mat(s, '#6a7a4a'), straw: mat(s, '#e8c860'), post: mat(s, '#6a4e32'), coatF: mat(s, '#583428'), crow: mat(s, '#3e3c52', { hi: .45, gl: .7 }), beak: mat(s, '#e0a040'), stitch: mat(s, '#3a2418'),
  trous: mat(s, '#5a5a44', { lo: .38 }) });
const GLOW = ['#fff2a0', '#ffb040', '#a84a10'];
const straws = (s, m, pts) => pts.forEach(([x, y, dx, dy]) => { s.line(x, y, x + dx, y + dy, m.straw, 3); });
const crow = (s, m, x, y, d = 1) => { s.ell(x, y, 2.6, 2, m.crow); s.ell(x + d * 2, y - 2, 1.8, 1.6, m.crow); s.poly([[x - d * 2, y], [x - d * 5, y + 2], [x - d * 2, y + 2]], m.crow); s.line(x + d * 3.5, y - 2, x + d * 5, y - 1.5, m.beak, 3); };
/* straw bursting from a cuff: short strokes fanned about a direction */
const tuft = (s, x, y, a, n = 5, l = 1.5) => { for (let i = 0; i < n; i++) { const t = a + (i - (n - 1) / 2) * .38, L = l * (.75 + ((i * 7) % 3) * .15); A.FORM.ink(s, x, y, x + Math.cos(t) * L, y + Math.sin(t) * L, i % 2 ? '#c8a040' : '#f0d870', .13); } };
const scareFront = () => { const s = pane(), m = scareMats(s), F = A.FORM;
  /* the post to the ground, the trousers hanging either side of it, a fold at each knee */
  s.rect(15, 20, 2, 10, m.post);
  tube(s, [[13.8, 20.6], [13.2, 24], [13.6, 27.2]], 1.35, 1.2, m.trous); tube(s, [[18.2, 20.6], [18.8, 24], [18.4, 27.2]], 1.35, 1.2, m.trous); s.line(12.4, 24, 14.2, 24.4, m.trous, 1); s.line(19.6, 24, 17.8, 24.4, m.trous, 1);
  /* the coat hung on the crossbar: the shoulders straight and level, out to the sleeves' ends */
  slab(s, [[8.6, 12.6], [23.4, 12.6], [21.2, 15.4], [21.4, 22.8], [10.6, 22.8], [10.8, 15.4]], m.coat); s.rect(18.4, 18.6, 2.4, 2.4, m.patch); s.line(16, 14, 16, 22.4, m.coat, 1);
  /* its right sleeve (our left) along the bar to the cuff, slack under it; its left sleeve's upper arm on the bar, the
     forearm come down off it at the elbow */
  tube(s, [[9, 13.6], [5.6, 13.8]], 1.5, 1.35, m.coatF); s.ell(4.8, 13.8, .9, 1.3, m.straw, { flat: 2 });
  tube(s, [[23, 13.6], [24.4, 13.8]], 1.5, 1.45, m.coat); tube(s, [[24.4, 13.8], [25, 17], [24.6, 19.4]], 1.4, 1.25, m.coat); s.ell(24.6, 20.4, 1.2, .8, m.straw, { flat: 2 }); contact(s, m.coat, m.coatF);
  s.rect(26, 13, 1.6, 1.4, m.post); s.rect(3, 13.2, 1.2, 1.2, m.post);
  /* the sack head tied at the neck, the hat */
  s.ell(16, 8.4, 5.4, 4.6, m.sack); s.rect(13, 12.4, 6, 1, m.stitch);
  s.ell(16, 3.2, 4, 2.4, m.hat); s.rect(7, 4.6, 18, 2, m.hat); s.rect(12, 3.6, 9, 1, m.band); s.set(9, 6, null); s.set(23, 5, null);
  crow(s, m, 9.5, 2.6, -1);
  s.outline();
  tuft(s, 4.2, 13.8, Math.PI, 5, 1.6); tuft(s, 24.6, 21, Math.PI / 2, 5, 1.6); tuft(s, 13.6, 27.6, Math.PI / 2, 4, 1.2); tuft(s, 18.4, 27.6, Math.PI / 2, 4, 1.2);
  for (const x of [11.4, 13.8, 18, 20.6]) tuft(s, x, 22.8, Math.PI / 2, 3, 1.1); tuft(s, 16, 12.6, -Math.PI / 2, 3, .8);
  /* the face: two burnt holes with a glow behind, a stitched grin */
  s.fix(13, 8, GLOW[0]); s.fix(14, 8, GLOW[1]); s.fix(13, 9, GLOW[1]); s.fix(14, 9, GLOW[2]); s.fix(18, 8, GLOW[0]); s.fix(19, 8, GLOW[1]); s.fix(18, 9, GLOW[1]); s.fix(19, 9, GLOW[2]);
  for (let x = 12; x <= 20; x++) s.set(x, 11, m.stitch, x % 2 ? 0 : 2); for (const x of [13, 15, 17, 19]) s.set(x, 10, m.stitch, 0);
  F.ink(s, 18.6, 19.2, 20.2, 19.2, '#3a2418', .1); F.ink(s, 19.4, 18.4, 19.4, 20.2, '#3a2418', .1);
  s.fix(7, 0, '#f0d040'); s.fix(6, 0, '#1a1418');
  return s; };
const scareSide = () => { const s = pane(), m = scareMats(s), F = A.FORM;
  s.rect(14, 20, 2, 10, m.post);
  /* the trousers either side of the post, the near one a step ahead, folded at the knee */
  tube(s, [[14.2, 20.6], [13.6, 24], [13.8, 27.2]], 1.3, 1.15, m.coatF); tube(s, [[15.8, 20.6], [16.8, 24], [16.2, 27.2]], 1.35, 1.2, m.trous); s.line(16.4, 23.4, 17.4, 24.2, m.trous, 1);
  /* the coat narrowed to the crossbar's end: the bar runs toward us under the shoulders */
  slab(s, [[11.4, 12.8], [18.4, 12.6], [18.6, 15.4], [19, 22.8], [11, 22.8], [11.6, 15.4]], m.coat); s.rect(11.6, 17.4, 2.4, 2.4, m.patch);
  /* the near sleeve: its upper arm on the bar pointing at us, the forearm come down off it at the elbow */
  s.ell(16, 14, 1.7, 1.6, m.coat); s.ell(16.2, 14.1, .7, .7, m.post); tube(s, [[16.8, 14.6], [18.6, 17.4], [19.4, 19.6]], 1.4, 1.25, m.coat); s.ell(19.6, 20.6, 1.2, .8, m.straw, { flat: 2 });
  /* the sack head leaning forward, the hat tipped down over it, the crow on the brim */
  s.ell(17, 8.4, 5.2, 4.6, m.sack); s.poly([[21, 7.4], [24, 9.4], [21, 11.4]], m.sack); s.rect(14, 12.4, 6, 1, m.stitch);
  s.ell(16, 3.2, 4, 2.4, m.hat); s.poly([[8, 4.6], [26, 4.1], [26, 6.1], [8, 6.6]], m.hat); s.rect(12, 3.6, 9, 1, m.band);
  crow(s, m, 10, 2.6, -1);
  s.outline();
  tuft(s, 19.6, 21.2, Math.PI / 2, 5, 1.6); tuft(s, 13.8, 27.6, Math.PI / 2, 4, 1.2); tuft(s, 16.2, 27.6, Math.PI / 2, 4, 1.2); for (const x of [12, 15, 18]) tuft(s, x, 22.8, Math.PI / 2, 3, 1.1);
  tuft(s, 11.2, 13.6, Math.PI, 3, 1);
  s.fix(20, 8, GLOW[0]); s.fix(21, 8, GLOW[1]); s.fix(20, 9, GLOW[1]); s.fix(21, 9, GLOW[2]);
  for (let x = 17; x <= 23; x++) s.set(x, 11, m.stitch, x % 2 ? 0 : 2); for (const x of [18, 20, 22]) s.set(x, 10, m.stitch, 0);
  s.fix(8, 0, '#f0d040'); s.fix(7, 0, '#1a1418');
  return s; };
own1('scarecrow', scareFront, scareSide);

/* ================= The Rootbound (Mossbarrow, Lv 17): the wood's sleepers, stirring ============================== */
/* a tall, stooped figure of oak bark lashed round and round with pale living roots, moss on its shaded side, arms so
   long the root-fingers drag, roots spreading from its feet into the ground; a long knotted face caught mid-yawn, eyes
   still heavy-lidded and glowing green; signature: the crown of oak leaves and acorns sprouting from its head. Built as
   tree folk (docs/anatomy/humanoids.md, rootbound): three heads tall, a trunk that grows thickest at its base (wider
   there than at the shoulders), arms that are branches tapering from the shoulder to twig fingers, legs that are two
   roots bent at the knee and splaying into root toes; the same stoop, head low and forward, in both views. */
const rootMats = s => ({ bark: mat(s, '#5a4230', { lo: .42 }), head: mat(s, '#6a5038', { lo: .42 }), arm: mat(s, '#4e3a2a'), root: mat(s, '#ccae7a', { lo: .38 }), rootD: mat(s, '#8a7048'), moss: mat(s, '#788754', { hi: .32 }),
  leaf: mat(s, '#6a9a3a', { hi: .35 }), acorn: mat(s, '#c8a060'), cup: mat(s, '#6a4a2a'), hole: s.mat(['#120a06', '#1a100a', '#22160e', '#22160e', '#22160e']), armF: mat(s, '#3e2e22') });
const ROOT_EYE = ['#e8ffb0', '#a8e040'];
const wrap = (s, m, pts) => pts.forEach(([a, b]) => tube(s, [a, b], .9, .8, m.root));
/* a branch: thick at the shoulder, thinner past each bend, splitting into thin twig fingers at the end */
const branch = (s, m, pts, tips) => { tube(s, pts, 2.1, .95, m); const [hx, hy] = pts[pts.length - 1]; for (const [x, y] of tips) tube(s, [[hx, hy], [x, y]], .7, .35, m); };
/* a root leg: hip, knee (a bend), ankle, then root toes splaying over the ground */
const rootLeg = (s, m, pts, toes) => { tube(s, pts, 2, 1.45, m); const [ax, ay] = pts[pts.length - 1]; for (const [x, y] of toes) tube(s, [[ax, ay], [x, y]], 1, .4, m); };
/* bark ridges run lengthways down the trunk */
const ridges = (s, xs, y0, y1, lean = 0) => xs.forEach((x, i) => A.FORM.ink(s, x + lean * 0, y0 + (i % 2) * .8, x - lean, y1 - (i % 3) * .6, '#3a2a1c', .1));
const rootFront = () => { const s = pane(), m = rootMats(s), F = A.FORM;
  /* the legs: two roots with a knee bend, toes splayed out into the ground */
  rootLeg(s, m.bark, [[13, 20.4], [12, 24.2], [12.4, 27.8]], [[8.4, 29.4], [10.6, 29.6], [13.4, 29.6]]);
  rootLeg(s, m.bark, [[19, 20.4], [20, 24.2], [19.6, 27.8]], [[23.6, 29.4], [21.4, 29.6], [18.6, 29.6]]);
  /* the trunk: narrower at the hunched shoulders, flaring at its base into the legs */
  s.poly([[11, 11.6], [21, 11.6], [22.6, 19.4], [21.4, 21.6], [10.6, 21.6], [9.4, 19.4]], m.bark); s.ell(16, 12.4, 6, 2.2, m.bark); relight(s, m.bark, 13, 12, 9, 12);
  wrap(s, m, [[[10.4, 14.6], [21.6, 18.6]], [[21.8, 15.2], [10.4, 20.6]], [[11.4, 22.6], [13.8, 23.6]], [[20.6, 22.6], [18.2, 23.6]]]);
  /* the arms: branches from the shoulders, a kink at the elbow, thinning to twig fingers that drag */
  branch(s, m.arm, [[10.8, 12.6], [8.6, 16.6], [7.2, 21], [6.4, 24]], [[4.2, 28.8], [6.2, 29.4], [8.4, 28.6]]);
  branch(s, m.arm, [[21.2, 12.6], [23.4, 16.6], [24.8, 21], [25.6, 24]], [[27.8, 28.8], [25.8, 29.4], [23.6, 28.6]]); contact(s, m.arm, [m.bark, m.root]);
  /* moss on the shaded side: the right shoulder and flank */
  s.ell(21, 11.8, 3.2, 1.6, m.moss); s.ell(21.6, 17, 1.2, 2.6, m.moss);
  /* the head sunk low between the shoulders: long and knotted, the leaf crown */
  s.ell(16, 8, 4.2, 4.8, m.head); relight(s, m.head, 15, 6, 6, 6);
  for (const [x, y] of [[10, 4.4], [12.2, 2], [16, 1.2], [19.8, 2], [22, 4.4], [11.2, 6], [20.8, 6]]) s.ell(x, y, 2.5, 1.7, m.leaf);
  s.outline();
  ridges(s, [12.4, 14.6, 17.4, 19.8], 13.6, 21); ridges(s, [7.6, 24.4], 15.6, 20);
  for (const [x, y] of [[12, 3], [20, 3]]) { s.set(x, y, m.cup, 2); s.set(x, y + 1, m.acorn, 3); s.set(x + 1, y + 1, m.acorn, 2); s.set(x + 1, y, m.cup, 1); }
  /* heavy-lidded eyes and a yawn */
  dots(s, [[13, 6], [14, 6], [18, 6], [19, 6]], m.head, 0); s.fix(13, 7, ROOT_EYE[0]); s.fix(14, 7, ROOT_EYE[1]); s.fix(18, 7, ROOT_EYE[1]); s.fix(19, 7, ROOT_EYE[0]);
  s.ell(16, 10.6, 1.4, 1.8, m.hole, { flat: 2 }); s.set(16, 8, m.head, 4); s.set(16, 9, m.head, 3);
  F.dab(s, 21.4, 16.2, .3, .3, '#a8b874'); F.dab(s, 20.4, 11.2, .3, .3, '#a8b874');
  return s; };
const rootSide = () => { const s = pane(), m = rootMats(s), F = A.FORM;
  /* the far leg and arm behind, darker */
  rootLeg(s, m.armF, [[14, 20.4], [13.4, 24.4], [12.6, 27.8]], [[9.4, 29.4], [11.6, 29.6], [15, 29.6]]);
  branch(s, m.armF, [[15, 13], [15.4, 17.6], [16.4, 21.6], [16.8, 24.2]], [[15.4, 28.8], [17.2, 29.2]]);
  /* the near leg: the knee bent forward, toes reaching ahead and one root trailing back */
  rootLeg(s, m.bark, [[16.4, 20.4], [18, 24.2], [17, 27.8]], [[21.6, 29.4], [19.4, 29.6], [14.4, 29.4]]);
  /* the trunk stooped forward: thickest at its base, narrower to the shoulders, the back bowed */
  s.poly([[11.8, 13.2], [16, 11], [20.2, 12.4], [19.8, 18], [19.8, 21.6], [11.8, 21.6], [11, 18.6]], m.bark); s.ell(16, 12.6, 4.4, 2.2, m.bark); relight(s, m.bark, 14, 12, 8, 12);
  wrap(s, m, [[[11.4, 15.6], [19.8, 18.4]], [[19.8, 14.2], [11.4, 20.4]], [[15.6, 22.8], [18.2, 23]]]);
  /* moss over the bowed back */
  s.ell(14.6, 11.8, 3.2, 1.5, m.moss); s.ell(11.6, 15, 1, 2, m.moss);
  /* the head low and forward on the shoulders, the leaf crown */
  s.ell(20.2, 8.4, 4, 4.4, m.head); s.poly([[22.4, 6.4], [26, 9.4], [23.4, 11.4]], m.head); relight(s, m.head, 19, 6, 6, 6); contact(s, m.head, m.bark);
  for (const [x, y] of [[15.2, 4.6], [17.6, 2.2], [21.2, 1.6], [24.2, 3.6], [16.4, 6.4]]) s.ell(x, y, 2.5, 1.7, m.leaf);
  /* the near arm: a branch from the shoulder, a kink at the elbow, thinning to twig fingers near the ground */
  branch(s, m.arm, [[18, 13], [20.2, 17.2], [21.2, 21.4], [21.6, 24]], [[20.6, 28.8], [22.8, 29.2], [24.8, 28.4]]); contact(s, m.arm, [m.bark, m.root]);
  s.outline();
  ridges(s, [13.2, 15.4, 17.8], 14, 21); ridges(s, [19.8], 17, 21);
  for (const [x, y] of [[17, 2], [22, 2]]) { s.set(x, y, m.cup, 2); s.set(x, y + 1, m.acorn, 3); }
  dots(s, [[21, 6], [22, 6]], m.head, 0); s.fix(21, 7, ROOT_EYE[1]); s.fix(22, 7, ROOT_EYE[0]);
  s.ell(22.8, 10.6, 1.2, 1.4, m.hole, { flat: 2 });
  F.dab(s, 14, 11.2, .3, .3, '#a8b874');
  return s; };
own1('rootbound', rootFront, rootSide);

/* ================= Poacher (Mossbarrow, Lv 11): sets snares in the Bramble glades; carries an axe for arguments ==== */
/* a stubbled, narrow-eyed man in olive and brown, a coil of snare wire on his belt and a brace of rabbits at his hip, a
   hatchet in his fist; signature: he wears a whole wolf pelt as a hood, the wolf's skull snug on his crown with its ears
   up and its upper jaw and fangs over his brow, the forelegs knotted across his chest and the grey fur falling over his
   shoulders like a cape. On a real body (docs/anatomy/humanoids.md, poacher): 2.5 heads, legs 61% of chin to sole with
   the knees bent in a stalking crouch, shoulder corners showing under the pelt, the pelt's head no bigger than his own */
const poachMats = s => ({ skin: mat(s, '#c89a74'), coat: mat(s, '#4e5434'), trous: mat(s, '#5a4a32'), boot: mat(s, '#33261c'), belt: mat(s, '#2e2016'),
  pelt: mat(s, '#857c70', { lo: .4 }), peltD: mat(s, '#5a5248'), pale: mat(s, '#d8d4cc'), wood: mat(s, '#7a5a36'), steel: mat(s, '#b8c0c8', { gl: .78 }), rab: mat(s, '#8a7058'), wire: mat(s, '#c8c8c0') });
const STUBBLE = '#8a6650';
/* a booted leg: hip, knee, ankle in the trousers, the boot from mid-shank, the toe ahead (d) */
const bootLeg = (s, m, hip, kn, ank, toe, o = {}) => { gLeg(s, m.trous, hip, kn, ank, null, { r0: o.r0 || 1.15, r1: o.r1 || .95, r2: .8, cap: o.cap });
  tube(s, [[kn[0] + (ank[0] - kn[0]) * .55, kn[1] + (ank[1] - kn[1]) * .55], ank], .9, .85, m.boot); const d = Math.sign(toe[0] - ank[0]) || 1;
  s.poly([[ank[0] - d * .9, 29.6], [ank[0] - d * .9, ank[1] - .3], [ank[0] + d * .8, ank[1] - .2], [toe[0], toe[1] - .5], [toe[0] + d * .3, 29.6]], m.boot); };
const poachFront = () => { const s = pane(), m = poachMats(s), F = A.FORM;
  /* the pelt's fur falling behind his shoulders */
  s.poly([[11.4, 8], [20.6, 8], [22.4, 15], [22, 20.6], [19, 19.4], [16, 21], [13, 19.4], [10, 20.6], [9.6, 15]], m.pelt); relight(s, m.pelt, 12, 10, 9, 9);
  /* a stalking crouch: the knees bent and out over the feet */
  bootLeg(s, m, [14.4, 20.8], [13.2, 24.6], [13.6, 28.5], [11.8, 29.3]); bootLeg(s, m, [17.6, 20.8], [18.8, 24.6], [18.4, 28.5], [20.2, 29.3]);
  tube(s, [[16, 13], [16, 15]], 1.2, 1.25, m.skin);
  slab(s, [[12.6, 15], [14.6, 14.4], [17.4, 14.4], [19.4, 15], [19.6, 18.8], [20, 22.4], [12, 22.4], [12.4, 18.8]], m.coat); s.rect(12, 18.6, 8, 1, m.belt); s.fix(16, 18.6, '#c8a048');
  /* the rabbits on his right hip, hung by the feet */
  for (const x of [9.6, 11.2]) { s.ell(x, 22.6, 1, 2.2, m.rab); s.line(x, 20.4, x + .6, 19.2, m.rab, 2); }
  /* the hanging arm, fingertips at mid-thigh; the hatchet up in his left fist (our right) beside his shoulder */
  tube(s, [[12.6, 15.6], [12, 18.6], [12.2, 21.2]], 1, .85, m.coat); s.ell(12.2, 22, .9, 1, m.skin);
  tube(s, [[19.4, 15.6], [21.4, 18.4], [21.8, 14.8]], 1, .85, m.coat); s.ell(21.8, 14.2, .95, .9, m.skin);
  s.line(21.8, 16.6, 23, 5, m.wood, 2); s.poly([[22.4, 4.2], [26.6, 2.8], [27, 7], [23.4, 7]], m.steel); s.edges(m.steel);
  /* his face, then the wolf's skull worn snug on his crown: ears up, its eyes on top, its upper jaw and fangs over his
     brow, its forelegs knotted across his chest over the shoulder corners */
  s.ell(16, 9.8, 4.5, 4.6, m.skin); relight(s, m.skin, 15, 8.4, 6, 5);
  s.poly([[12.2, 5.6], [12.6, 2], [14.8, 4.4]], m.peltD); s.poly([[19.8, 5.6], [19.4, 2], [17.2, 4.4]], m.pelt);
  s.ell(16, 6, 4.9, 2.4, m.pelt); s.rect(11.2, 6, 1.6, 3, m.pelt); s.rect(19.2, 6, 1.6, 3, m.pelt); relight(s, m.pelt, 14, 4.6, 6, 4);
  s.poly([[12.6, 6.6], [19.4, 6.6], [19, 8.2], [13, 8.2]], m.pale);
  tube(s, [[12, 14], [14.4, 16.2], [16, 16.6]], 1, .85, m.peltD); tube(s, [[20, 14], [17.6, 16.2], [16, 16.6]], 1, .85, m.peltD); s.ell(16, 16.6, 1.1, 1, m.peltD);
  s.outline();
  F.dab(s, 16, 6.9, .7, .42, '#22181c'); for (const x of [13.8, 15.2, 16.8, 18.2]) F.ink(s, x, 8.2, x, 8.8, '#f4ecd8', .16);
  F.dab(s, 14, 5.2, .32, .26, '#f2b030'); F.dab(s, 18, 5.2, .32, .26, '#f2b030');
  /* narrow, sideways eyes; stubble; a flat mouth */
  F.ink(s, 13.3, 10.3, 15, 10.3, '#3a2620', .16); F.ink(s, 17, 10.3, 18.7, 10.3, '#3a2620', .16);
  F.dab(s, 14.3, 10.9, .55, .3, '#f4efe4'); F.dab(s, 14.6, 10.9, .25, .25, '#2a1c1f'); F.dab(s, 17.7, 10.9, .55, .3, '#f4efe4'); F.dab(s, 18, 10.9, .25, .25, '#2a1c1f');
  for (const [x, y] of [[13.6, 12.8], [14.6, 13.6], [16, 13.9], [17.4, 13.6], [18.4, 12.8], [15.2, 13.9], [16.8, 13.9]]) F.dab(s, x, y, .28, .24, STUBBLE);
  F.ink(s, 15, 12.8, 17, 12.8, '#6a4434', .14);
  for (const [x, y] of [[20.2, 19.6], [19.6, 19], [20.2, 18.4], [20.8, 19]]) F.dab(s, x, y, .3, .3, '#c8c8c0');
  F.dab(s, 25.2, 3.4, .3, .3, '#ffffff');
  return s; };
const poachSide = () => { const s = pane(), m = poachMats(s), F = A.FORM;
  /* the pelt's fur down his back; the far leg back, the near one forward, knees bent in the stalk */
  s.poly([[13.6, 7.6], [17.6, 10.6], [17, 17.6], [13.2, 20], [11, 16.4], [11.6, 10]], m.pelt); relight(s, m.pelt, 12, 10, 7, 9);
  bootLeg(s, m, [14.8, 20.8], [15, 24.8], [12.8, 28.3], [15.6, 29.3]);
  for (const x of [12, 13.4]) { s.ell(x, 22.6, 1, 2.2, m.rab); s.line(x, 20.4, x + .4, 19.2, m.rab, 2); }
  bootLeg(s, m, [15.8, 20.8], [18, 24.2], [17, 28.4], [19.8, 29.3]);
  tube(s, [[17.4, 13], [17, 15]], 1.15, 1.2, m.skin);
  /* the coat in profile, a little forward from the hips */
  slab(s, [[14.8, 14.6], [17.8, 14.4], [19.2, 15.6], [19, 19], [19.4, 22.4], [13.8, 22.4], [14.2, 19], [14, 15.8]], m.coat); s.rect(13.8, 18.6, 5.6, 1, m.belt);
  /* the face in profile, the wolf's skull snug on his crown with its muzzle forward over his brow */
  s.ell(18.4, 9.8, 4, 4.6, m.skin); s.poly([[21.8, 9.4], [23.4, 11.6], [21.6, 12.2]], m.skin); relight(s, m.skin, 17.6, 8.4, 5, 5);
  s.poly([[15.8, 5.4], [16.4, 1.8], [18.2, 4.4]], m.peltD); s.ell(17.8, 6, 4.4, 2.4, m.pelt); s.poly([[19.6, 4.6], [24.8, 6.2], [24.6, 7.6], [20, 8.2]], m.pelt); s.poly([[14, 6], [13.6, 11.6], [16.2, 9]], m.pelt); relight(s, m.pelt, 16, 4.6, 6, 4);
  s.poly([[19.6, 7.6], [24.4, 7.6], [23.4, 8.6], [19.6, 8.6]], m.pale);
  tube(s, [[16.4, 11.4], [18.4, 15.6]], 1, .85, m.peltD);
  /* the hatchet raised over his shoulder, ready, the elbow at his belt */
  tube(s, [[17.2, 15.6], [19.2, 18.4], [22.4, 15.8]], 1, .85, m.coat); s.ell(17.2, 15.8, 1.1, 1.05, m.coat); s.ell(22.7, 15.3, .95, .9, m.skin);
  s.line(22.2, 17.6, 26, 7.6, m.wood, 2); s.poly([[25.4, 6.6], [29.6, 5.4], [29.8, 9.6], [26.2, 9.6]], m.steel); s.edges(m.steel);
  s.outline();
  F.dab(s, 24.6, 6.6, .4, .36, '#22181c'); for (const x of [20.4, 21.6, 22.8]) F.ink(s, x, 8.4, x, 9, '#f4ecd8', .15); F.dab(s, 20.2, 5.4, .3, .26, '#f2b030');
  F.ink(s, 19.8, 10.3, 21.4, 10.3, '#3a2620', .16); F.dab(s, 20.8, 10.9, .5, .3, '#f4efe4'); F.dab(s, 21.1, 10.9, .24, .24, '#2a1c1f');
  for (const [x, y] of [[19.4, 13.4], [20.6, 13.8], [21.6, 13.2], [18.4, 12.8]]) F.dab(s, x, y, .28, .24, STUBBLE); F.ink(s, 20.6, 12.8, 22, 12.8, '#6a4434', .14);
  F.dab(s, 28.2, 6, .3, .3, '#ffffff');
  return s; };
own1('poacher', poachFront, poachSide);

/* ================= Barrow ghoul (Mossbarrow, Lv 14): climbed out of the old barrows and liked the fresh air ======= */
/* a gaunt grey-green thing in a crouch, knees out, ribs showing, arms long enough to plant its knuckles, the rags of its
   burial shroud round its middle, stringy hair over sunken sockets with pinprick lights in them; signature: the gold
   torc of a barrow chieftain still round its neck, and the grave-smell rising off it in green wisps. A starved human
   body crouched (docs/anatomy/humanoids.md, barrow_ghoul): the hips flexed and the knees bent forward with the heels
   down, the spine one long curve from the pelvis to the skull, the shoulder blades and ribs standing out, the arms hung
   from the shoulders with the elbows below them and pointing back, long enough that the hands reach the ground, the head
   low between the shoulders; from in front the elbows out and the hands planted wider than the feet */
const ghoulMats = s => ({ skin: mat(s, '#8a9a7a', { lo: .42 }), head: mat(s, '#8a9a7a', { lo: .42 }), limb: mat(s, '#748466'), limbF: mat(s, '#55634c'), shroud: mat(s, '#c8c2aa', { lo: .36 }), hair: mat(s, '#3e423a'),
  gold: mat(s, '#e0b040', { hi: .4, gl: .7 }), dirt: mat(s, '#5a4a36') });
const WISP = ['#b8e08a', '#6a9a5a'];
const GHOUL_EYE = '#e8ffb0';
const claws = (s, x, y, d, n = 3) => { for (let k = 0; k < n; k++) A.FORM.ink(s, x + k * .55 * d, y, x + k * .55 * d + .5 * d, y + .55, '#2a3022', .11); };
const ghoulFront = () => { const s = pane(), m = ghoulMats(s), F = A.FORM;
  /* the upper back rising behind the head, the shoulder blades standing out */
  s.ell(16, 13.4, 5, 2.6, m.skin); s.ell(12.6, 13.2, 1.8, 1.4, m.skin); s.ell(19.4, 13.2, 1.8, 1.4, m.skin);
  /* the legs in a crouch, knees out over the feet, heels down */
  tube(s, [[13.6, 21.6], [10.6, 22.8], [12.2, 28.4]], 1.3, 1, m.limb); tube(s, [[18.4, 21.6], [21.4, 22.8], [19.8, 28.4]], 1.3, 1, m.limb);
  s.ell(12, 29, 1.6, .6, m.limb); s.ell(20, 29, 1.6, .6, m.limb);
  /* the ribcage, the sunken belly, the rags of the shroud at the pelvis */
  s.ell(16, 17, 4.2, 4.2, m.skin); s.ell(16, 20.6, 2.8, 1.6, m.skin); relight(s, m.skin, 14, 13, 7, 7);
  s.poly([[12.8, 20.6], [19.2, 20.6], [19.6, 22.6], [18.2, 25], [17, 22.8], [16, 25.6], [15, 22.8], [13.8, 25], [12.4, 22.6]], m.shroud); s.edges(m.shroud); s.line(13.6, 21.8, 18.4, 21.8, m.dirt, 1);
  /* the arms from the shoulder corners, elbows out and below the shoulders, the hands planted wide */
  tube(s, [[11.4, 13.8], [8.6, 18.4], [7, 27.4]], 1.1, .8, m.limbF); tube(s, [[20.6, 13.8], [23.4, 18.4], [25, 27.4]], 1.1, .8, m.limbF);
  s.ell(8.6, 18.4, .9, .8, m.limbF); s.ell(23.4, 18.4, .9, .8, m.limbF); s.ell(6.8, 28.4, 1.4, 1, m.limbF); s.ell(25.2, 28.4, 1.4, 1, m.limbF);
  /* the head low between the shoulders, hair hanging */
  s.ell(16, 15, 3.6, 3.4, m.head); s.poly([[13.4, 15.4], [18.6, 15.4], [17.8, 18.6], [14.2, 18.6]], m.head); relight(s, m.head, 15, 14, 5, 4); F.vol(s, m.head, 15.4, 15, 4, 4, { lift: .16 }); contact(s, m.head, m.skin, 0);
  for (const x of [13, 19]) s.line(x, 12.6, x + (x < 16 ? -.4 : .4), 17.4, m.hair, 1); s.ell(16, 12.2, 3.2, 1.1, m.hair);
  /* the torc at its throat, under the chin */
  s.ell(16, 19.2, 2.8, .8, m.gold);
  s.outline();
  for (const y of [16.2, 17.6, 19]) { F.ink(s, 12.4, y, 13.8, y + .5, '#55634c', .12); F.ink(s, 19.6, y, 18.2, y + .5, '#55634c', .12); }
  claws(s, 5.8, 28.8, 1); claws(s, 24.9, 28.8, 1); claws(s, 10.8, 29, 1); claws(s, 19.4, 29, 1);
  /* sunken sockets, pinprick eyes, a lipless mouth of jagged teeth */
  F.dab(s, 14.6, 15.4, .9, .8, '#3e4a36'); F.dab(s, 17.4, 15.4, .9, .8, '#3e4a36'); F.dab(s, 14.7, 15.6, .25, .25, GHOUL_EYE); F.dab(s, 17.3, 15.6, .25, .25, GHOUL_EYE);
  F.ink(s, 14.6, 17.6, 17.4, 17.6, '#2a3022', .2); for (const x of [15.2, 16, 16.8]) F.ink(s, x, 17.4, x, 17.9, '#d8d0b0', .12);
  F.dab(s, 15, 19.1, .3, .25, '#fff0a0'); F.dab(s, 17, 19.1, .3, .25, '#fff0a0');
  for (const [x, y, k] of [[11, 10, 0], [10, 8, 1], [21, 10, 0], [22, 8, 1], [16, 9, 1], [13, 7, 1], [19, 6, 0]]) s.fix(x, y, WISP[k]);
  return s; };
const ghoulSide = () => { const s = pane(), m = ghoulMats(s), F = A.FORM;
  /* the far arm and leg in shadow, a little ahead */
  tube(s, [[16.2, 14.6], [17.6, 19.6], [19.6, 26.4]], 1.05, .75, m.limbF); s.ell(20.2, 28.6, 1.3, .9, m.limbF);
  tube(s, [[12, 21], [14, 23.6], [11.8, 28.4]], 1.25, .9, m.limbF); s.ell(12.6, 29, 1.6, .6, m.limbF);
  /* the spine one long curve from the pelvis over the back to the skull; the ribcage under it, the belly sunk */
  s.ell(13.4, 16.8, 4.8, 4, m.skin); s.ell(10.8, 19.6, 2.4, 2.2, m.skin); s.ell(16.8, 14.2, 2.4, 2, m.skin); relight(s, m.skin, 12, 13, 8, 6);
  s.poly([[8.6, 18.8], [13.4, 19.6], [13, 22], [11.8, 24.6], [11, 22.4], [9.8, 24.4], [8.8, 21.4]], m.shroud); s.edges(m.shroud);
  /* the near leg folded: the thigh forward from the hip, the knee bent forward, the shank back to a flat foot */
  tube(s, [[11.2, 21], [15.2, 23.4], [12.8, 28.4]], 1.4, .95, m.limb); s.ell(15.2, 23.4, 1.05, .9, m.limb); s.poly([[11.6, 29.6], [12, 28.2], [13.6, 28.4], [15.6, 29], [15.8, 29.6]], m.limb);
  /* the head low and forward on the neck, hair hanging, the torc at its throat */
  s.ell(21.2, 15.6, 3.2, 3, m.head); s.poly([[22.4, 14.4], [25.6, 16.2], [24.4, 18.6], [21.4, 18.4]], m.head); relight(s, m.head, 20.6, 14, 4, 4); contact(s, m.head, m.skin);
  for (const x of [18.6, 19.4, 20.2]) s.line(x, 13, x - .4, 18.4, m.hair, 1); s.ell(20.4, 12.8, 2.8, 1.1, m.hair);
  s.ell(18.6, 17.8, 1.1, 1.8, m.gold);
  /* the near arm hung from the shoulder, the elbow below it and pointing back, the forearm reaching down, the knuckles
     on the ground */
  tube(s, [[17.4, 14.8], [18.6, 19.8], [21.8, 26.4]], 1.15, .8, m.limb); s.ell(18.6, 19.8, .95, .85, m.limb); s.ell(22.6, 28.4, 1.4, 1, m.limb); contact(s, m.limb, [m.skin, m.shroud, m.head]);
  s.outline();
  /* the shoulder blade, the ribs, the knobs of the spine */
  F.ink(s, 14.4, 12.8, 16.4, 12.6, '#a8b898', .14); F.ink(s, 14.4, 12.8, 15.2, 15, '#55634c', .12);
  for (const [x, y] of [[13.4, 16.6], [12.4, 17.8], [11.6, 19]]) F.ink(s, x, y, x + 2.4, y + .9, '#55634c', .12);
  for (const [x, y] of [[9.6, 15.4], [11.2, 13.6], [13.2, 12.8]]) F.dab(s, x, y, .3, .3, '#a8b898');
  claws(s, 22.4, 29, 1); claws(s, 14.6, 29.1, 1);
  F.dab(s, 23, 15.4, .9, .8, '#3e4a36'); F.dab(s, 23.2, 15.6, .25, .25, GHOUL_EYE);
  F.ink(s, 23, 17.4, 25, 17.2, '#2a3022', .2); F.ink(s, 23.8, 17.2, 23.8, 17.7, '#d8d0b0', .12); F.ink(s, 24.6, 17.1, 24.6, 17.6, '#d8d0b0', .12);
  F.dab(s, 18.4, 17.4, .25, .3, '#fff0a0');
  for (const [x, y, k] of [[10, 11, 0], [8, 9, 1], [14, 10, 0], [12, 7, 1], [7, 12, 1]]) s.fix(x, y, WISP[k]);
  return s; };
own1('barrow_ghoul', ghoulFront, ghoulSide);

/* ================= Grave robber (Mossbarrow, Lv 15): digs up the barrows by night, swings the shovel at questions === */
/* a lean figure in a dark coat and a flat cap, a red muffler pulled up over nose and mouth so only a pair of shifty eyes
   show, a bulging sack on his back with a stolen gilt candlestick poking out; signature: the dirt-caked spade over his
   shoulder and the shuttered lantern on his belt, its light leaking out of the slot. On a real body (docs/anatomy/
   humanoids.md, grave_robber): 2.5 heads, legs 61% of chin to sole under a coat to the knee, the spade's haft resting
   on the shoulder point with the hand by the shoulder gripping it, the trunk leaning forward under the sack */
const robMats = s => ({ coat: mat(s, '#3e3e4c', { lo: .3, hi: .34 }), coatD: mat(s, '#2c2c38'), cap: mat(s, '#4a4036'), scarf: mat(s, '#8a3434'), skin: mat(s, '#c89a7a'), boot: mat(s, '#241c18'),
  wood: mat(s, '#8a6a42'), spade: mat(s, '#8a929c', { gl: .7 }), dirt: mat(s, '#5a4632'), sack: mat(s, '#9a8460'), gold: mat(s, '#e0b440', { gl: .72 }), lamp: mat(s, '#3a342e'), glass: s.mat(['#5a2a08', '#c86a1a', '#f0a030', '#ffd860', '#fff6c0']),
  trous: mat(s, '#2c2c38') });
const LAMP_LIGHT = ['#ffd860', '#c8801a'];
const robFront = () => { const s = pane(), m = robMats(s), F = A.FORM;
  /* the sack on his back, over both shoulders, a candlestick out of its neck; the spade's blade up behind his left
     shoulder (our right) */
  s.ell(16, 12.4, 6.6, 4.6, m.sack); s.ell(10.8, 8.6, 2.2, 2, m.sack); s.line(10.4, 7, 9.2, 2.4, m.gold, 3); s.rect(8, 1.6, 3, 1, m.gold); relight(s, m.sack, 13, 9, 7, 5);
  s.poly([[19.8, 7.6], [23.2, 7.2], [23.6, 2.6], [20.8, 2.2]], m.spade); s.edges(m.spade); s.line(21.6, 7.4, 20.6, 10.6, m.wood, 3);
  /* the legs under the coat, booted */
  bootLeg(s, m, [14.5, 20.3], [14.2, 24.5], [14, 28.5], [12.4, 29.3], { r0: 1.05, r1: .9 }); bootLeg(s, m, [17.5, 20.3], [17.9, 24.4], [18.2, 28.5], [19.8, 29.3], { r0: 1.05, r1: .9 });
  /* the coat from the shoulder corners to just below the knee */
  slab(s, [[12.8, 14.8], [14.6, 14.2], [17.4, 14.2], [19.2, 14.8], [19.8, 18.6], [20.8, 25.2], [16, 24.8], [11.2, 25.2], [12.2, 18.6], [12.2, 15.6]], m.coat); s.line(16, 15.4, 16, 24.6, m.coatD, 2); s.rect(12, 18.4, 8, 1, m.coatD);
  /* the lantern on his belt */
  s.rect(17, 19.2, 3, 3, m.lamp); s.rect(17.8, 20, 1.6, 1.6, m.glass);
  /* the hanging arm, fingertips at mid-thigh; the spade arm bent, the hand by the shoulder on the haft */
  tube(s, [[12.6, 15.4], [12, 18.6], [12.2, 21.2]], 1, .85, m.coat); s.ell(12.2, 22, .9, 1, m.skin);
  tube(s, [[19.4, 15.4], [20.6, 18.4], [20, 16.4]], 1, .85, m.coat); s.line(20.2, 17.6, 20.8, 10.6, m.wood, 3); s.ell(20.1, 15.8, .95, .9, m.skin);
  /* the head: cap, muffler, a strip of face */
  s.ell(16, 9.6, 4.8, 4.6, m.skin); relight(s, m.skin, 15, 8, 6, 5);
  s.poly([[11, 10.5], [21, 10.5], [21, 15], [11, 15]], m.scarf); s.edges(m.scarf); s.poly([[12.6, 13], [15, 13], [14.6, 17.4], [12.4, 17]], m.scarf);
  s.ell(16, 6.5, 5.4, 2.6, m.cap); s.poly([[10.5, 7], [21.5, 7], [22.5, 8.6], [10, 8.6]], m.cap); relight(s, m.cap, 14, 5, 7, 4);
  s.outline();
  for (const [x, y] of [[13.4, 12.2], [15.4, 12.4], [17.4, 12.2], [19.2, 12.4], [14.4, 14], [18, 14]]) F.dab(s, x, y, .3, .22, '#6a2626');
  F.dab(s, 13.8, 9.4, .5, .4, '#ffffff'); F.dab(s, 14.15, 9.5, .3, .3, '#2a1c1f'); F.dab(s, 18.2, 9.4, .5, .4, '#ffffff'); F.dab(s, 18.55, 9.5, .3, .3, '#2a1c1f');
  F.ink(s, 13, 8.6, 14.8, 8.8, '#3a2620', .16); F.ink(s, 17.2, 8.8, 19, 8.6, '#3a2620', .16);
  for (const [x, y] of [[21.4, 3.6], [22.6, 4.6], [21.8, 6.2]]) F.dab(s, x, y, .4, .35, '#5a4632');
  F.dab(s, 18.6, 20.8, .3, .4, LAMP_LIGHT[0]); for (const [x, y] of [[20.6, 21.6], [16.4, 23.2], [20.2, 23.8]]) F.dab(s, x, y, .25, .25, LAMP_LIGHT[1]);
  F.dab(s, 9.6, 1.4, .3, .3, '#ffe880');
  return s; };
const robSide = () => { const s = pane(), m = robMats(s), F = A.FORM;
  /* the sack on his back, the candlestick out of its neck */
  s.ell(11.8, 14, 4.4, 5, m.sack); s.ell(13.6, 8.6, 2, 1.8, m.sack); s.line(12.6, 7.4, 10.6, 2.4, m.gold, 3); s.rect(9.2, 1.6, 3, 1, m.gold); relight(s, m.sack, 10, 11, 6, 6);
  /* the far leg back, the near one forward; the trunk leaning forward over the hips under the load */
  bootLeg(s, m, [14.8, 20.3], [14.2, 24.6], [12.6, 28.4], [15.2, 29.3], { r0: 1.05, r1: .9 });
  bootLeg(s, m, [15.6, 20.3], [17.4, 24.4], [16.8, 28.6], [19.4, 29.3], { r0: 1.05, r1: .9 });
  slab(s, [[15, 14.6], [18.2, 14.4], [19.6, 15.8], [19.4, 19.6], [20.6, 25.2], [17.2, 24.6], [13.4, 25.2], [13.8, 19.6], [14, 16]], m.coat); s.rect(13.6, 18.4, 6, 1, m.coatD); contact(s, m.coat, m.sack, 0);
  s.rect(17.6, 19.2, 2.6, 3, m.lamp); s.rect(18.4, 20, 1.4, 1.6, m.glass);
  /* the head forward over the chest: cap, muffler */
  s.ell(19.4, 9.6, 4.2, 4.6, m.skin); relight(s, m.skin, 18.4, 8, 5, 5);
  s.poly([[15.4, 10.5], [23.4, 10.5], [24.2, 14], [15.6, 15]], m.scarf); s.edges(m.scarf); s.poly([[15.6, 12.4], [12, 15.4], [12.8, 17.2], [16, 14.4]], m.scarf);
  s.ell(18.9, 6.5, 5, 2.6, m.cap); s.poly([[14.4, 7], [24.9, 7], [25.9, 8.6], [13.9, 8.6]], m.cap); relight(s, m.cap, 17.4, 5, 7, 4);
  /* the spade over his near shoulder: the haft resting on the shoulder point, the blade up behind over the sack, the
     hand in front of the shoulder gripping it, the elbow down at the waist */
  s.line(21.6, 18, 10.4, 8.6, m.wood, 3); s.line(21.6, 17.4, 10.8, 8.4, m.wood, 1); s.poly([[11.2, 7.4], [8, 4.6], [5.6, 7.6], [8.8, 10.6]], m.spade); s.edges(m.spade); s.rect(21.4, 17.6, 1.6, 1.2, m.wood);
  tube(s, [[17.4, 15.4], [18.6, 18.6], [20.4, 16.8]], 1, .85, m.coat); s.ell(17.2, 15.6, 1.1, 1.05, m.coat); s.ell(20.6, 16.6, .95, .9, m.skin);
  s.outline();
  for (const [x, y] of [[18.2, 12.2], [20.2, 12.4], [22.2, 12.2], [19.2, 14], [21.2, 14]]) F.dab(s, x, y, .3, .22, '#6a2626');
  F.dab(s, 21.8, 9.4, .5, .4, '#ffffff'); F.dab(s, 22.15, 9.5, .3, .3, '#2a1c1f'); F.ink(s, 21, 8.8, 22.8, 8.6, '#3a2620', .16);
  for (const [x, y] of [[7.4, 6], [8.6, 7.2], [7, 8]]) F.dab(s, x, y, .4, .35, '#5a4632');
  F.dab(s, 19.1, 20.8, .3, .4, LAMP_LIGHT[0]); for (const [x, y] of [[20.6, 21.8], [17.2, 23.4]]) F.dab(s, x, y, .25, .25, LAMP_LIGHT[1]);
  F.dab(s, 10.6, 1.4, .3, .3, '#ffe880');
  return s; };
own1('grave_robber', robFront, robSide);

/* ================= Bramble witch (Mossbarrow, Lv 18): throws thorns, curses and the occasional jar of jam ========= */
/* a short, round old woman with a hooked nose and a wart, a gap-toothed grin, a knitted plum shawl and a long green
   skirt whose hem has gone to bramble; her hair is a thicket, thorns and leaves and blackberries in it, and a thorny
   switch in one hand; signature: the jar of her famous jam, lid tied on with string, raised to throw. An old body on the
   chibi plan (docs/anatomy/humanoids.md 1.5 and bramble_witch): 2.5 heads, a rounded upper back with the head carried
   ahead of the shoulders, the shawl on real shoulder corners, the throwing arm rising from its shoulder, the skirt
   falling from the hips in pipe folds to a bramble hem with the prickles hooked back, the feet showing under it */
const witchMats = s => ({ skin: mat(s, '#d0a088'), hair: mat(s, '#3e4a26', { lo: .42, hi: .32 }), leaf: mat(s, '#6a9a3a'), thorn: mat(s, '#a8784a'), berry: mat(s, '#3a1a3a', { hi: .45, gl: .8 }),
  shawl: mat(s, '#6a2a4a', { lo: .38 }), skirt: mat(s, '#3e4e2a'), apron: mat(s, '#a89a7a'), jar: s.mat(['#2a1a1e', '#7a1a2a', '#b82a3a', '#e85a5a', '#ffc0b0']), glass: mat(s, '#c8e0e0'), lid: mat(s, '#ece4d4'), switch: mat(s, '#6a4a2a'),
  boot: mat(s, '#2e2220') });
const BERRY_SHINE = '#b8a0d0';
const thicket = (s, m, cx, cy, rx, ry) => { s.ell(cx, cy, rx, ry, m.hair); relight(s, m.hair, cx - rx * .3, cy - ry * .45, rx, ry);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i * .14), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; s.set(Math.round(x + Math.cos(a)), Math.round(y + Math.sin(a)), m.thorn, 3); } };
/* bramble prickles hook back along a cane: small curved strokes leaning toward the cane's root */
const prickles = (s, pts, d = 1) => { for (const [x, y] of pts) { A.FORM.ink(s, x, y, x - .35 * d, y - .45, '#a8784a', .12); A.FORM.ink(s, x - .35 * d, y - .45, x - .7 * d, y - .35, '#c8a070', .1); } };
const witchHem = (s, m, x0, x1) => { for (let x = x0; x <= x1; x += 2.4) { s.ell(x, 28.3, 1, .55, m.leaf); } };
const witchFront = () => { const s = pane(), m = witchMats(s), F = A.FORM;
  /* the feet under the hem */
  s.ell(14.2, 29.1, 1.3, .6, m.boot); s.ell(17.8, 29.1, 1.3, .6, m.boot);
  /* the skirt from the hips in pipe folds, the apron, the bramble at the hem */
  s.poly([[13, 18.4], [19, 18.4], [20.4, 22], [22.6, 28.6], [9.4, 28.6], [11.6, 22]], m.skirt); s.edges(m.skirt); for (const [x0, x1] of [[13.6, 11.8], [16, 16], [18.4, 20.2]]) s.line(x0, 21, x1, 28, m.skirt, 1);
  s.poly([[13.8, 18.6], [18.2, 18.6], [19, 25.6], [13, 25.6]], m.apron); s.edges(m.apron); witchHem(s, m, 10, 22);
  /* the shawl over round shoulders with their corners, its point hanging to the waist */
  tube(s, [[16, 13.4], [16, 15]], 1.1, 1.15, m.skin);
  s.ell(16, 16.2, 4.2, 2.4, m.shawl); s.ell(12.4, 15.8, 1.3, 1.2, m.shawl); s.ell(19.6, 15.8, 1.3, 1.2, m.shawl); s.poly([[12.6, 16.4], [19.4, 16.4], [16, 20.6]], m.shawl); relight(s, m.shawl, 14, 14.4, 6, 4);
  /* the jam jar wound up over her right shoulder (our left), the elbow at shoulder height; the switch in her left hand,
     the elbow at the waist */
  tube(s, [[12.4, 15.6], [10, 15], [9.2, 11.4]], .95, .8, m.shawl); s.ell(9.2, 10.8, .95, .9, m.skin);
  s.rect(7, 5.6, 4, 4.4, m.jar); s.rect(7, 4.8, 4, .8, m.lid); s.rect(6.6, 4, 4.8, .8, m.lid);
  tube(s, [[19.6, 15.6], [20.2, 18.6], [21.6, 20]], .95, .8, m.shawl); s.ell(21.8, 20.4, .9, .9, m.skin); s.line(21.4, 22.6, 25.8, 12, m.switch, 2);
  /* the face, her hair a thicket about it */
  s.ell(16, 9.6, 4.6, 4.4, m.skin); relight(s, m.skin, 15, 8, 6, 5);
  thicket(s, m, 16, 5.8, 6.4, 3.4); s.ell(11.4, 9.4, 1.5, 2.8, m.hair); s.ell(20.6, 9.4, 1.5, 2.8, m.hair);
  s.outline();
  prickles(s, [[23.2, 17.6], [24.2, 15.2], [25, 13.4]]); prickles(s, [[10, 28.4], [14.8, 28.6], [19.6, 28.6], [22, 28.2]], -1);
  for (const [x, y] of [[11, 4], [14, 3], [19, 3], [21, 5]]) { F.dab(s, x + .5, y + .5, .62, .62, '#3a1a3a'); F.dab(s, x + .3, y + .3, .2, .2, BERRY_SHINE); }
  for (const [x, y] of [[16.5, 2.8], [12.4, 6], [20, 6.2]]) F.dab(s, x, y, .7, .4, '#6a9a3a');
  F.dab(s, 8, 7, .3, .5, '#ffffff'); F.dab(s, 9.6, 8.4, .5, .5, '#f8e0d8'); F.ink(s, 7.4, 5.2, 10.6, 5.2, '#8a6a48', .1);
  /* eyes like currants, a long nose and a wart, a gap-toothed grin */
  F.ink(s, 13.4, 8.4, 15, 8.6, '#5a3a2a', .14); F.ink(s, 17, 8.6, 18.6, 8.4, '#5a3a2a', .14); eye(s, 14, 9); eye(s, 18, 9);
  dots(s, [[16, 10], [16, 11]], m.skin, 4); dots(s, [[17, 12], [16, 12]], m.skin, 3); F.dab(s, 18.6, 11.6, .32, .32, '#8a6a5a');
  dots(s, [[14, 13], [15, 14], [16, 14], [17, 14], [18, 13]], m.skin, 0); s.fix(15, 13, '#f4ecd8'); s.fix(17, 13, '#f4ecd8');
  F.dab(s, 13.4, 11.8, .5, .35, '#e08a8a'); F.dab(s, 18.8, 10.8, .4, .3, '#e08a8a');
  return s; };
const witchSide = () => { const s = pane(), m = witchMats(s), F = A.FORM;
  s.ell(15.6, 29.1, 1.3, .6, m.boot); s.poly([[17.4, 29.6], [17.6, 28.6], [19.6, 28.6], [20.4, 29.6]], m.boot);
  /* the jar arm (her right, the far one) wound back up behind her head to throw */
  tube(s, [[15.2, 15.4], [12.2, 14.6], [11, 10.8]], .95, .8, m.shawl); s.ell(11, 10.2, .95, .9, m.skin);
  s.rect(8.8, 5, 4, 4.4, m.jar); s.rect(8.8, 4.2, 4, .8, m.lid); s.rect(8.4, 3.4, 4.8, .8, m.lid);
  /* the skirt hanging from the hips, a little longer in front under the stoop */
  s.poly([[14, 18.4], [18.4, 18.4], [19.6, 22], [21.6, 28.6], [10.2, 28.6], [12.4, 22]], m.skirt); s.edges(m.skirt); for (const [x0, x1] of [[14.4, 12.6], [16.4, 16.2], [18.4, 19.8]]) s.line(x0, 21, x1, 28, m.skirt, 1);
  s.poly([[17.4, 18.6], [18.6, 18.6], [20.6, 25.6], [18.6, 25.6]], m.apron); s.edges(m.apron); witchHem(s, m, 11, 21);
  /* the rounded upper back under the shawl, the neck going forward to a head carried ahead of the shoulders */
  tube(s, [[17.6, 13.4], [16.6, 15.2]], 1.05, 1.1, m.skin);
  s.ell(15.6, 16.4, 3, 2.6, m.shawl); s.ell(14, 15.8, 1.8, 1.8, m.shawl); s.poly([[13, 16.6], [18.6, 16.6], [17, 20.4], [13.4, 19.6]], m.shawl); relight(s, m.shawl, 13.6, 14.4, 5, 4);
  /* the switch arm from the shoulder corner, the elbow at her waist, the switch held out front */
  tube(s, [[16.6, 15.6], [17.8, 18.6], [20.8, 18.4]], .95, .8, m.shawl); s.ell(16.4, 15.8, 1.05, 1, m.shawl); s.ell(21.2, 18.4, .9, .9, m.skin); s.line(20.8, 19.8, 26.8, 11, m.switch, 2);
  s.ell(19.6, 10.2, 4.2, 4.4, m.skin); s.poly([[22.6, 9.2], [26, 12.6], [22.9, 12.4]], m.skin); relight(s, m.skin, 18.6, 8.6, 5, 5);
  thicket(s, m, 17, 6.4, 5.6, 3.6); s.ell(15, 10, 2.4, 3, m.hair);
  s.outline();
  prickles(s, [[23, 16.8], [24.4, 14.8], [25.6, 13]]); prickles(s, [[11.4, 28.4], [15.6, 28.6], [19.8, 28.4]], -1);
  for (const [x, y] of [[12, 4], [16, 3], [20, 4], [13, 8]]) { F.dab(s, x + .5, y + .5, .62, .62, '#3a1a3a'); F.dab(s, x + .3, y + .3, .2, .2, BERRY_SHINE); }
  for (const [x, y] of [[18, 3], [13.6, 6], [21.4, 5.8]]) F.dab(s, x, y, .7, .4, '#6a9a3a');
  F.dab(s, 9.8, 6.4, .3, .5, '#ffffff'); F.ink(s, 9.2, 4.6, 12.4, 4.6, '#8a6a48', .1);
  F.ink(s, 20.6, 8.6, 22.2, 8.4, '#5a3a2a', .14); s.fix(21, 9, '#2a1c1f'); s.fix(21, 10, '#2a1c1f'); s.fix(21, 8, '#ffffff'); F.dab(s, 24.4, 11.4, .32, .32, '#8a6a5a');
  dots(s, [[20, 13], [21, 14], [22, 14], [23, 13]], m.skin, 0); s.fix(22, 13, '#f4ecd8'); F.dab(s, 19.4, 12.2, .45, .35, '#e08a8a');
  return s; };
own1('bramble_witch', witchFront, witchSide);

/* ================= Grey wolf (Mossbarrow, Lv 13): hunts at dusk and respects fire ================= */
/* a lean grey wolf standing alert, the same animal and pose in both views, drawn on its true skeleton (docs/anatomy/
   mammals.md, wolf; owner, 12 Dec 2026): a long, low figure set low in the box, the shoulder 13.6 of a 15.3 figure, head
   and body 1.6 times the shoulder height, a deep, narrow, keeled chest half the shoulder height with the elbow at its
   floor, the withers a touch higher than the croup, the foreleg's wrist and the hind leg's hock (the heel) low on long
   legs, the stifle up in the flank; the head carried a little above the back on a ruffed neck, the brush hanging to the
   hock, dark-tipped; a dark saddle, pale cheek ruffs, throat, belly and socks, amber eyes and the lip lifted off its
   fangs. From in front: a narrow chest, elbows in, the forelegs close and the feet a little toed out, the head wide with
   its ruff. (The Dire wolf below is drawn as its own, heavier animal.) */
const wolfMats = (s, o = {}) => { const f = o.fur || '#7c8290'; return { fur: mat(s, f, { lo: .4 }), head: mat(s, f, { lo: .4 }), leg: mat(s, f, { lo: .4 }), furD: mat(s, o.furD || '#636977'), saddle: mat(s, o.saddle || '#3a3e4a'),
  pale: mat(s, o.pale || '#d4cec2', { lo: .25 }), tail: mat(s, f, { lo: .4 }) }; };
const WOLF_NOSE = '#22181c', WOLF_TOOTH = '#f4ecd8';
const wolfFront = (o = {}) => { const s = pane(), m = wolfMats(s, o), ey = o.eye || '#f2b030', F = A.FORM;
  /* the hind legs behind the forelegs and a little outside them, in shadow (the brush hangs behind, out of sight) */
  tube(s, [[14.2, 22.6], [13.8, 25.8], [13.6, 28.5]], .7, .55, m.furD); tube(s, [[17.8, 22.6], [18.2, 25.8], [18.4, 28.5]], .7, .55, m.furD); s.ell(13.4, 29, .95, .65, m.furD); s.ell(18.6, 29, .95, .65, m.furD);
  /* the shoulders behind the head, then the narrow keeled chest with the pale bib */
  s.ell(16, 19.2, 3.4, 2.6, m.fur); relight(s, m.fur, 14.6, 17.4, 4.4, 4); swap(s, m.fur, m.saddle, (x, y) => y <= 16.6);
  s.ell(16, 20.6, 2.3, 2.1, m.fur); s.ell(16, 20.9, 1.4, 1.7, m.pale); relight(s, m.pale, 15.4, 19.8, 2.4, 2.6); contact(s, m.pale, m.fur);
  /* the forelegs: elbows tucked in, straight forearms, the wrist low, the feet turned a little out */
  tube(s, [[15.05, 21], [15.05, 26.8], [14.8, 28.5]], .74, .58, m.leg); tube(s, [[16.95, 21], [16.95, 26.8], [17.2, 28.5]], .74, .58, m.leg); relight(s, m.leg, 14.6, 21, 4, 7); contact(s, m.leg, [m.fur, m.pale]);
  s.ell(14.65, 28.95, .95, .72, m.pale); s.ell(17.35, 28.95, .95, .72, m.pale);
  /* the head: pricked ears, pale ruffs flaring off the cheeks, the muzzle coming toward us */
  s.poly([[13.8, 16.6], [14.4, 13.4], [16, 15.6]], m.head); s.poly([[18.2, 16.6], [17.6, 13.4], [16, 15.6]], m.head);
  s.poly([[14.4, 16.6], [12.9, 18.2], [13.8, 18.3], [13.6, 19.6], [15, 19]], m.pale); s.poly([[17.6, 16.6], [19.1, 18.2], [18.2, 18.3], [18.4, 19.6], [17, 19]], m.pale);
  s.ell(16, 16.9, 2.2, 1.75, m.head); s.ell(16, 18.4, 1.3, 1.15, m.head); relight(s, m.head, 15.2, 16, 3.2, 3.2); F.vol(s, m.head, 16, 18.5, 1.3, 1.2, { lift: .18 });
  s.ell(16, 19.5, 1, .55, m.pale, { flat: 2 }); contact(s, [m.head, m.pale], m.fur, 0); contact(s, m.head, m.pale);
  s.outline();
  dots(s, [[14, 14], [14, 15], [18, 14], [18, 15]], m.saddle, 1);
  /* the eyes set a little obliquely, the nose, the lip lifted at the corners off the fangs */
  F.ink(s, 14.3, 16.4, 15.2, 16.7, '#2a2228', .2); F.ink(s, 17.7, 16.4, 16.8, 16.7, '#2a2228', .2);
  F.gaze(s, 14.9, 17.2, { rx: .5, ry: .42, col: ey, core: '#b87418', light: '#fff2c0' }); F.gaze(s, 17.1, 17.2, { rx: .5, ry: .42, col: ey, core: '#b87418', light: '#fff2c0' });
  F.dab(s, 16, 18.1, .75, .5, WOLF_NOSE); F.dab(s, 15.75, 17.9, .25, .16, '#6a6068'); F.ink(s, 16, 18.6, 16, 19.1, WOLF_NOSE, .16);
  F.ink(s, 15.1, 19.3, 16.9, 19.3, '#2a2228', .18); F.ink(s, 15.3, 19.3, 15.4, 19.8, WOLF_TOOTH, .15); F.ink(s, 16.7, 19.3, 16.6, 19.8, WOLF_TOOTH, .15);
  for (const [x0, x1] of [[14.2, 14.1], [15, 15.1], [17, 16.9], [17.8, 17.9]]) F.ink(s, x0, 28.7, x1, 29.4, '#8a8278', .1);
  o.extra && o.extra(s, m, 'front');
  return s; };
const wolfSide = (o = {}) => { const s = pane(), m = wolfMats(s, o), ey = o.eye || '#f2b030', F = A.FORM;
  /* the far ear and the far legs in shadow, a stride ahead of the near ones */
  s.poly([[26.2, 16], [27, 13.8], [28, 16.2]], m.furD);
  tube(s, [[12.6, 19.4], [14.6, 22.1], [12.3, 25.8], [12.7, 28.5]], 1.25, .7, m.furD); s.ell(13.3, 29, 1.3, .7, m.furD);
  tube(s, [[23, 21], [23.1, 26.9], [23.8, 28.5]], .95, .7, m.furD); s.ell(24.3, 29, 1.25, .7, m.furD);
  /* the brush: hung from the tail root behind the croup, full in the middle, dark at the tip, reaching the hock */
  tube(s, [[9.6, 17.3], [7.6, 19.2], [6.3, 21.6]], .9, 1.55, m.tail); tube(s, [[6.3, 21.6], [5.4, 23.8], [5.1, 25.6]], 1.55, .6, m.tail); swap(s, m.tail, m.saddle, (x, y) => y >= 24 || (y <= 17.6));
  /* the body: croup and haunch, the level back with the withers a touch higher, the tucked flank, the deep chest */
  s.ell(11, 18.5, 2.6, 2.5, m.fur);
  s.poly([[9.2, 16.7], [11, 16.2], [15.5, 16.4], [20.6, 15.8], [22.8, 16.6], [24.4, 19.4], [23.6, 21.6], [21, 22.3], [18, 21.8], [14.6, 20.6], [12, 20.9], [9.2, 20.2]], m.fur);
  s.ell(22.2, 19.1, 2.3, 3.1, m.fur);
  /* the neck rising from the withers to the head, under a ruff */
  s.poly([[20.4, 15.9], [24.4, 15.4], [26.6, 16.6], [26, 19.2], [24.6, 20.5], [22.4, 19.8]], m.fur);
  relight(s, m.fur, 15, 15, 12, 6); contact(s, m.tail, m.fur);
  swap(s, m.fur, m.saddle, (x, y) => x > 8 && x < 24 && y <= 16.6 + (x > 20 ? (x - 20) * .3 : 0));
  /* pale throat, cheek ruff and belly */
  s.poly([[24, 16.8], [26.4, 17.8], [26, 19.6], [24.4, 20.6], [23.5, 18.8]], m.pale); s.ell(19, 21.7, 2.6, .65, m.pale, { flat: 2 }); s.ell(14.6, 20.7, 1.8, .45, m.pale, { flat: 2 });
  /* the near hind leg: the thigh's muscle, the stifle forward in the flank, the hock back and low, an upright cannon */
  s.ell(11.4, 19.6, 2.1, 2.3, m.leg); tube(s, [[11.4, 19.6], [13.2, 22], [10.7, 25.8], [11.1, 28.5]], 1.55, .72, m.leg);
  /* the near foreleg: from the elbow at the chest's floor, a straight forearm, the wrist low, a short sloping pastern */
  tube(s, [[21.4, 20.4], [21.5, 26.8], [22.1, 28.5]], 1.12, .78, m.leg); s.ell(21.55, 26.8, .85, .7, m.leg);
  relight(s, m.leg, 13, 18, 12, 10); contact(s, m.leg, [m.fur, m.pale]);
  s.ell(11.8, 29, 1.45, .75, m.pale); s.ell(22.7, 29, 1.4, .75, m.pale);
  /* the head: a skull with a stop, the muzzle narrowing to the nose, the near ear pricked */
  s.ell(25.9, 17.1, 2, 1.8, m.head); s.poly([[26.8, 16.2], [30.6, 17.4], [30.8, 18.6], [30, 19], [26.2, 19.4], [25, 18.9]], m.head); relight(s, m.head, 25, 16, 5, 3);
  s.poly([[27, 18.6], [30.1, 18.7], [29.4, 19.3], [26.8, 19.5]], m.pale);
  s.poly([[24.9, 16], [25.6, 13.4], [26.9, 15.6]], m.head); contact(s, [m.head, m.pale], m.fur);
  s.outline();
  /* fur: pale ticks in the ruff and along the flank, combed back */
  for (const [x, y] of [[23, 17.6], [21, 17.2], [18, 17.4], [15, 17.6], [12, 17.6]]) F.ink(s, x, y, x - 1, y + .5, '#a4a8b2', .13);
  dots(s, [[25, 14], [25, 15]], m.saddle, 1);
  F.dab(s, 30.6, 17.7, .45, .45, WOLF_NOSE); F.dab(s, 30.4, 17.5, .16, .14, '#6a6068');
  F.ink(s, 27.2, 18.75, 30.2, 18.6, '#2a2228', .17); F.ink(s, 28.4, 18.8, 28.45, 19.35, WOLF_TOOTH, .14); F.ink(s, 29.6, 18.7, 29.6, 19.2, WOLF_TOOTH, .14); F.dab(s, 27.1, 18.6, .25, .2, '#a85a5e');
  F.ink(s, 26, 16.5, 27.2, 16.7, '#2a2228', .18); F.gaze(s, 26.9, 17.1, { rx: .48, ry: .4, col: ey, core: '#b87418', light: '#fff2c0' });
  for (const [x0, x1] of [[11.4, 11.3], [12.3, 12.4], [22.4, 22.3], [23.2, 23.3]]) F.ink(s, x0, 28.7, x1, 29.4, '#8a8278', .12);
  o.extra && o.extra(s, m, 'side');
  return s; };
own1('wolf', () => wolfFront(), () => wolfSide());

/* ================= Dire wolf (Mossbarrow, Lv 19): a wolf the size of a pony; the pack follows it ================= */
/* not the grey wolf grown up but a different animal (Aenocyon dirus; docs/anatomy/mammals.md, dire wolf): about the
   size of the biggest grey wolves (1.0 m, not much taller than a wolf), stockier on the same skeleton: shorter, heavier
   legs with thick forearms and cannons, a deeper chest (half the shoulder height), a thick neck, a broad, tall skull
   with a raised crown (the sagittal crest) and big jaws; charcoal and grizzled, the hackles raised as a dark ruff of fur
   over the neck and shoulders (an ordinary canid: no spikes), the brush hanging like the wolf's; signature: the old
   pale scar that runs down over its blind, milky left eye, the torn notch out of the same ear, an ember right eye */
const direMats = s => { const f = '#4e4e5a'; return { fur: mat(s, f, { hi: .3, gl: .5 }), head: mat(s, f, { hi: .3, gl: .5 }), leg: mat(s, f, { hi: .3, gl: .5 }), legF: mat(s, '#34343e'), grizzle: mat(s, '#8a8a94'),
  hackle: mat(s, '#33333d', { hi: .45, gl: .62 }), muzzle: mat(s, '#9a948e'), mouth: s.mat(['#1a0a0e', '#2a0e14', '#4a1a22', '#6a2a30', '#8a3a40']) }; };
const DIRE_EYE = '#ff7a2a', SCAR = '#c8a8a0', FANG = '#f4ecd8', MILK = '#c8d0d0';
const direFront = () => { const s = pane(), m = direMats(s), F = A.FORM;
  /* standing as it does side-on, facing us: the heavy head level with the back, jaws a little open on its fangs, the
     ruff of hackles behind it, a broad chest on thick forelegs set apart, the hind legs behind them in shadow; the scar,
     the milky eye and the torn ear are its left (our right), the side that shows in profile */
  tube(s, [[13.2, 22.4], [12.8, 25.8], [12.7, 28.5]], 1, .75, m.legF); tube(s, [[18.8, 22.4], [19.2, 25.8], [19.3, 28.5]], 1, .75, m.legF); s.ell(12.6, 29, 1.25, .7, m.legF); s.ell(19.4, 29, 1.25, .7, m.legF);
  /* the shoulders and the ruff of hackles behind the head, the deep broad chest */
  s.ell(16, 19, 4.1, 2.7, m.fur); s.ell(16, 17.6, 3.6, 1.6, m.hackle); s.ell(16, 21, 3, 2.4, m.fur);
  /* the forelegs, thick, set a little apart, on broad paws */
  tube(s, [[14.5, 21.6], [14.4, 26.8], [14.1, 28.5]], 1.05, .82, m.leg); tube(s, [[17.5, 21.6], [17.6, 26.8], [17.9, 28.5]], 1.05, .82, m.leg); s.ell(14, 28.95, 1.3, .75, m.legF); s.ell(18, 28.95, 1.3, .75, m.legF);
  /* the head: tall ears (our right one torn), a broad skull with a raised crown, the grizzled muzzle toward us, the jaws parted */
  s.poly([[13.3, 16.6], [13.6, 13.4], [15.6, 15.4]], m.head); s.poly([[18.7, 16.6], [18.4, 13.4], [16.4, 15.4]], m.head);
  s.ell(16, 17.3, 2.6, 2, m.head); s.ell(16, 15.6, 1.1, .5, m.head); s.ell(16, 18.9, 1.65, 1.2, m.muzzle); s.ell(16, 20.25, 1.3, .6, m.mouth); s.ell(16, 20.95, 1.15, .5, m.muzzle);
  /* form */
  F.vol(s, m.fur, 14.6, 19.6, 5, 3.6, { max: 3 }); F.vol(s, m.hackle, 15, 17, 4, 2, { max: 3 }); F.vol(s, m.head, 15.4, 16.8, 3, 2.4, { lift: .1 });
  F.vol(s, m.muzzle, 15.6, 18.7, 1.8, 1.3, { lift: .12 }); F.vol(s, m.muzzle, 16, 21, 1.2, .5, { max: 2 });
  F.vol(s, m.leg, 14.4, 25, 1.4, 4.4); F.vol(s, m.leg, 17.6, 25, 1.4, 4.4, { lift: -.05 }); F.cast(s, m.leg, 16, 22.2, 3.6, .8);
  F.cast(s, m.fur, 16, 20.4, 2.6, 1.8); F.cast(s, m.head, 13.4, 17, .6, 1); F.cast(s, m.head, 18.6, 17, .6, 1);
  F.bounce(s, [m.fur, m.head, m.leg, m.legF, m.muzzle]);
  s.outline(); s.set(18, 14, null);
  /* grizzle combed down the ruff and the shoulders */
  for (const [x, y, a] of [[12.6, 18.6, -.3], [13.4, 20.4, -.2], [19.4, 18.6, .3], [18.6, 20.4, .2], [15.2, 15.8, -.1], [16.8, 15.8, .1]]) F.ink(s, x, y, x + a, y + 1, '#8a8a94', .13);
  /* the nose, the lips drawn back, the fangs in the parted jaws */
  F.dab(s, 16, 18.45, .85, .55, '#16100e'); F.dab(s, 15.7, 18.25, .28, .16, '#5a5056'); F.ink(s, 16, 18.9, 16, 19.5, '#2a2226', .14);
  for (const [x, l] of [[15.05, .55], [15.6, .35], [16.4, .35], [16.95, .55]]) F.ink(s, x, 19.8, x, 19.8 + l, FANG, .15);
  for (const x of [15.3, 16.7]) F.ink(s, x, 20.75, x, 20.35, FANG, .14);
  /* the ember eye (its right, our left), the milky blind one under the scar that runs from the torn ear to the cheek */
  F.dab(s, 14.8, 17.2, .7, .55, '#26262e'); F.gaze(s, 14.8, 17.25, { rx: .48, ry: .4, col: DIRE_EYE, core: '#c84a18', light: '#ffe0a0' });
  F.dab(s, 17.2, 17.2, .7, .55, '#26262e'); F.dab(s, 17.2, 17.25, .48, .4, MILK); F.dab(s, 17.35, 17.35, .2, .18, '#9aa4a4');
  F.ink(s, 13.9, 16.5, 15.5, 16.7, '#16100e', .18); F.ink(s, 16.5, 16.7, 18.1, 16.5, '#16100e', .18);
  F.ink(s, 17.9, 14.6, 17.5, 16.6, SCAR, .14); F.ink(s, 17.4, 17.9, 17.8, 19, SCAR, .14);
  return s; };
const direSide = () => { const s = pane(), m = direMats(s), F = A.FORM;
  /* the far ear, the far legs in shadow a stride ahead, the brush hanging behind */
  s.poly([[26.4, 16], [27.2, 13.8], [28.2, 16.2]], m.legF);
  tube(s, [[12.8, 19.4], [14.8, 22.3], [12.5, 25.9], [12.9, 28.5]], 1.45, .9, m.legF); s.ell(13.6, 29, 1.5, .75, m.legF);
  tube(s, [[22.9, 21.4], [23, 26.9], [23.7, 28.5]], 1.2, .9, m.legF); s.ell(24.3, 29, 1.5, .75, m.legF);
  tube(s, [[9.8, 17.2], [7.8, 19.2], [6.4, 21.6]], 1.05, 1.75, m.fur); tube(s, [[6.4, 21.6], [5.6, 23.8], [5.4, 25.4]], 1.75, .65, m.fur);
  /* a heavy body on the wolf's plan: the level back, the deep chest, little tuck at the flank */
  s.ell(11.2, 18.6, 2.9, 2.8, m.fur);
  s.poly([[9.4, 16.8], [11.2, 16.1], [15.5, 16.2], [20.6, 15.5], [23, 16.4], [24.6, 19.4], [23.8, 22], [21, 22.8], [17.6, 22.3], [14.6, 21.4], [12, 21.6], [9.4, 20.6]], m.fur);
  s.ell(22.2, 19.2, 2.6, 3.4, m.fur);
  s.poly([[20.2, 15.6], [24.4, 15.1], [26.8, 16.6], [26.2, 19.8], [24.8, 21], [22.4, 20.2]], m.fur);
  /* the hackles: a dark ruff of raised fur over the neck and shoulders, ragged at its edge */
  s.poly([[17.4, 16.1], [19, 15.3], [21, 14.9], [22.6, 14.6], [24.2, 14.9], [25, 15.8], [23.6, 17.6], [21, 17.4], [18.6, 17.2]], m.hackle);
  for (const [x, y, r] of [[19.2, 15.5, 1.3], [21.3, 15.1, 1.45], [23.3, 15.1, 1.25]]) s.ell(x, y, r, .62, m.hackle);
  /* the near legs, thick: a muscled thigh, the stifle in the flank, the hock low; a heavy straight forearm */
  s.ell(11.6, 19.8, 2.4, 2.6, m.leg); tube(s, [[11.6, 19.8], [13.3, 22.3], [10.9, 25.9], [11.3, 28.5]], 1.85, .95, m.leg);
  tube(s, [[21.4, 20.6], [21.5, 26.9], [22.2, 28.5]], 1.4, 1, m.leg); s.ell(21.6, 26.9, 1.05, .85, m.leg);
  s.ell(12, 29, 1.7, .78, m.legF); s.ell(22.8, 29, 1.65, .78, m.legF);
  /* the head, big and level with the back, a raised crown, jaws open; the near ear with its torn notch */
  s.ell(26.2, 17.6, 2.05, 2.15, m.head); s.ell(25.6, 15.7, 1.3, .55, m.head); s.poly([[27, 16.3], [30.6, 17.4], [30.8, 18.6], [27.2, 19.1]], m.head);
  s.poly([[25, 16], [25.9, 13.4], [27.2, 15.8]], m.head);
  s.poly([[26.4, 19.9], [29.8, 20.1], [29.2, 20.9], [26.2, 21.1]], m.muzzle); s.poly([[27.4, 18.3], [30.6, 18.2], [30.8, 18.9], [27.6, 19.2]], m.muzzle);
  s.poly([[26.8, 19.1], [30.4, 18.8], [29.8, 20.1], [26.6, 20.1]], m.mouth);
  /* form */
  F.vol(s, m.fur, 16, 16, 12, 6.4, { max: 3 }); F.vol(s, m.fur, 21.6, 18.6, 3.4, 3.6, { lift: .08, max: 3 }); F.vol(s, m.hackle, 21, 15.4, 5, 2.4, { max: 3 });
  F.vol(s, m.leg, 11.6, 21.6, 3, 6.6); F.vol(s, m.leg, 21.6, 24.4, 1.8, 4.6, { lift: .05 }); F.cast(s, m.fur, 11.4, 22.2, 2.4, 1); F.cast(s, m.fur, 21.4, 22.2, 2.4, 1); F.cast(s, m.leg, 21.6, 21, 1.6, .8);
  F.vol(s, m.head, 26.4, 16.8, 3.6, 2.8, { lift: .1 }); F.vol(s, m.muzzle, 28.6, 19.6, 2.4, 1.4); F.cast(s, m.fur, 25, 19.4, 1.4, 2); F.cast(s, m.head, 26, 19.4, 1.6, .7);
  F.bounce(s, [m.fur, m.leg, m.legF, m.head, m.muzzle]);
  s.outline(); s.set(26, 14, null);
  for (const [x, y] of [[10.4, 17.6], [13, 17.4], [15.6, 17.2], [18, 17.8], [13.6, 19.6], [16.4, 19.4], [19.4, 19.6], [23.2, 18.2]]) F.ink(s, x, y, x - .4, y + 1, '#8a8a94', .13);
  /* the nose, the fangs in the open jaws, the milky blind left eye under a heavy brow, the scar running over it (its ember
     right eye is on the far side, as the front shows) */
  F.dab(s, 30.6, 17.7, .5, .45, '#16100e'); F.dab(s, 30.45, 17.5, .17, .14, '#5a5056');
  for (const [x, d] of [[28, .55], [29, .65], [30, .5]]) F.ink(s, x, 19.05, x, 19.05 + d, FANG, .15); for (const x of [28.4, 29.4]) F.ink(s, x, 20.05, x, 19.5, FANG, .14);
  F.dab(s, 27.1, 17.3, .7, .55, '#26262e'); F.dab(s, 27.2, 17.35, .45, .38, MILK); F.dab(s, 27.32, 17.45, .18, .16, '#9aa4a4'); F.ink(s, 26.2, 16.6, 28.2, 16.8, '#16100e', .18);
  F.ink(s, 26.4, 14.8, 27.4, 16.5, SCAR, .14); F.ink(s, 27.6, 18, 28, 18.6, SCAR, .14);
  return s; };
own1('dire_wolf', direFront, direSide);

})();
