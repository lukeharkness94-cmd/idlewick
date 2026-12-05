/* Idlewick pixel art: DESIGN PROTOTYPES, not loaded by index.html (5 Dec 2026). Three directions for the four weak
   creature groups found in the front-view review, one representative each, for the owner to choose a direction per
   group: Brown bear (big game), Pheasant (game birds), Bandit (plain humans), Griffin (mythical quadrupeds).
     A  Polished template  today's front-on pose and proportions, with the anatomy and shading fixed
     B  Three-quarter      the body turned three-quarters toward the viewer, head to the viewer, legs staggered
     C  Chibi storybook    a bigger head, rounder shapes, more face: the most charming read at small sizes
   Every drawing is a 64 x 64 source made with the bosses' painter (A.BossPainter) and the hand kit (A.HAND), so drawn
   inside A.atScale(2) it is the fine detail the field guide shows at 128 px. Original pixel art drawn in code.
   Use: load the game, then this file (Playwright addScriptTag); A.PROTO_DIRECTIONS[group][dir]() returns a painter. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.HAND) return;
const P = A.BossPainter, { mat, tube, relight, contact, swap, slab, grain, rim } = A.HAND;
const pane = () => new P(64, 64);
/* a fixed-colour ellipse on the fine grid (eyes, catch-lights, nostrils, glints) */
const fe = (s, cx, cy, rx, ry, c) => A.fineEach(s, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (px, py, X, Y) => { const nx = (px - cx) / rx, ny = (py - cy) / ry; if (nx * nx + ny * ny <= 1) s.ff(X, Y, c); });
/* an eye: a dark (or coloured) oval with a round catch-light up and to the left, the light's side */
const eye = (s, cx, cy, o = {}) => { const rx = o.rx || 1, ry = o.ry || 1.5;
  if (o.white) fe(s, cx, cy, rx + .7, ry + .5, o.white);
  fe(s, cx + (o.look || 0), cy, rx, ry, o.ink || '#1e1418');
  if (o.iris) fe(s, cx + (o.look || 0), cy + ry * .3, rx * .65, ry * .5, o.iris);
  fe(s, cx + (o.look || 0) - rx * .35, cy - ry * .45, Math.max(.45, rx * .42), Math.max(.45, rx * .42), o.light || '#ffffff'); };
/* a fixed-colour stroke on the fine grid, w logical pixels thick */
const stroke = (s, x0, y0, x1, y1, c, w = .5) => A.fineEach(s, Math.min(x0, x1) - w - 1, Math.min(y0, y1) - w - 1, Math.max(x0, x1) + w + 1, Math.max(y0, y1) + w + 1, (px, py, X, Y) => {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)); if (Math.hypot(px - x0 - dx * t, py - y0 - dy * t) <= w) s.ff(X, Y, c); });
const dots = (s, pts, m, l) => pts.forEach(([x, y]) => s.set(x, y, m, l));
/* repaint fine pixels of material on (or any material, on null) as m2 at step lv where f(px, py) holds */
const paint = (s, on, m2, lv, f, box = [0, 0, 64, 64]) => A.fineEach(s, box[0], box[1], box[2], box[3], (px, py, X, Y) => { const g = s.gf(X, Y); if (g == null || g < 0 || (on != null && (Array.isArray(on) ? !on.includes(g) : g !== on))) return; if (f(px, py)) s.sf(X, Y, m2, lv); });
/* a softer volume light for big masses (a bear's barrel, a bird's body): the house sphere light (top left), its
   highlight kept small, and a one-fine-pixel checker where two steps meet so a big body turns instead of banding */
const soft = (s, m, cx, cy, rx, ry, o = {}) => A.bossGrain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null; let nx = (fx + .5 - cx) / rx, ny = (fy + .5 - cy) / ry; const d = Math.hypot(nx, ny); if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), v = (nx * -.55 + ny * -.7) * .8 + nz * .45, T = [[.9, 4], [.46, 3], [.02, 2]], ck = (Math.round(fx * (s.K || 1)) + Math.round(fy * (s.K || 1))) % 2;
  let st = 1; for (const [th, k] of T) { if (v > th + .05 || (v > th - .05 && ck)) { st = k; break; } } if (o.max) st = Math.min(st, o.max); if (o.min) st = Math.max(st, o.min); return st; });
/* a seeded hash in 0..1 (no Math.random) */
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/* scallops: a lower-half arc on each feather of a staggered grid (breast feathers, wing coverts) */
const scallops = (s, on, m2, lv, box, dx = 4, dy = 3.2, r = 1.6, w = .38) => paint(s, on, m2, lv, (px, py) => { const row = Math.floor((py - box[1]) / dy), cy = box[1] + row * dy, off = row % 2 ? dx / 2 : 0, cx = box[0] + off + Math.round((px - box[0] - off) / dx) * dx, d = Math.hypot(px - cx, py - cy);
  return py > cy && Math.abs(d - r) < w; }, box);
/* fur clumps: short chevrons scattered by a hash, one step darker (or lighter) than the fur they sit on */
const fur = (s, on, lv, box, n = 1, seed = 1, cond) => { const pts = []; for (let y = box[1]; y < box[3]; y += 2.6) for (let x = box[0] + (Math.round(y) % 2 ? 1.5 : 0); x < box[2]; x += 3) if (hash(Math.round(x * 3 + seed), Math.round(y * 5)) < .5 * n) pts.push([x + hash(x, y + seed) * 1.2, y]);
  paint(s, on, on, lv, (px, py) => pts.some(([x, y]) => (!cond || cond(x, y)) && py <= y && py >= y - 1.4 && Math.abs(Math.abs(px - x) - (y - py) * .7) < .32), box); };
/* bars across a tail running along (ux, uy): one dark bar every `gap` pixels */
const bars = (s, on, m2, lv, ux, uy, gap = 3.2, w = .8, box) => { const n = Math.hypot(ux, uy); ux /= n; uy /= n; paint(s, on, m2, lv, (px, py) => (((px * ux + py * uy) % gap) + gap) % gap < w, box); };

/* =============================== BROWN BEAR =============================== */
const bearMats = s => ({ fur: mat(s, '#6e4a2c', { lo: .4 }), head: mat(s, '#6e4a2c', { lo: .4 }), leg: mat(s, '#5a3a22', { lo: .4 }), legB: mat(s, '#3e2818'), tip: mat(s, '#a07848'),
  muz: mat(s, '#a8865e'), ear: mat(s, '#4a3020'), claw: mat(s, '#e8dcc0'), pad: mat(s, '#3a2a26') });
const BEAR_NOSE = '#1a1214';
/* A: front-on on all fours, the shoulder hump rising behind a broad dish-faced head, forelegs like pillars, claws */
const bearA = () => { const s = pane(), m = bearMats(s);
  /* hind legs behind, out at the sides */
  tube(s, [[14, 44], [13, 58]], 4.4, 4, m.legB); tube(s, [[50, 44], [51, 58]], 4.4, 4, m.legB); s.ell(13, 58.6, 5, 2, m.legB); s.ell(51, 58.6, 5, 2, m.legB);
  /* the barrel and the hump: one volume, the hump standing above the head */
  s.ell(32, 40, 21, 13, m.fur); s.ell(32, 24, 15, 10, m.fur); s.ell(20, 32, 9, 10, m.fur); s.ell(44, 32, 9, 10, m.fur); soft(s, m.fur, 27, 26, 25, 22, { max: 3 });
  /* grizzled tips across the hump */
  /* forelegs: thick, a little turned in, with heavy paws */
  tube(s, [[22, 38], [21, 50], [21.5, 57]], 5.6, 4.6, m.leg); tube(s, [[42, 38], [43, 50], [42.5, 57]], 5.6, 4.6, m.leg); relight(s, m.leg, 28, 40, 22, 20, { max: 3 }); contact(s, m.leg, m.fur, 1);
  s.ell(21, 57.8, 6, 2.6, m.leg); s.ell(43, 57.8, 6, 2.6, m.leg);
  /* the head: small round ears set wide on a broad skull, a pale muzzle, the dished brow */
  s.ell(21, 22, 3.6, 3.4, m.head); s.ell(43, 22, 3.6, 3.4, m.head); s.ell(21, 22.5, 1.8, 1.8, m.ear, { flat: 1 }); s.ell(43, 22.5, 1.8, 1.8, m.ear, { flat: 1 });
  s.ell(32, 31, 12, 10, m.head); s.ell(25, 35, 5, 5, m.head); s.ell(39, 35, 5, 5, m.head); soft(s, m.head, 29, 28, 14, 12); contact(s, m.head, m.fur, 1);
  s.ell(32, 37.5, 6, 4.4, m.muz); s.ell(32, 33, 3, 3, m.muz, { flat: 3 }); contact(s, m.head, m.fur, 0);
  /* fur in clumps, grizzled tips along the hump */
  fur(s, m.fur, 1, [10, 26, 56, 54], .9, 3); fur(s, m.fur, 4, [17, 13, 47, 24], .7, 7); fur(s, m.leg, 1, [14, 40, 50, 56], .6, 5); fur(s, m.head, 1, [20, 34, 44, 42], .5, 9, (x) => x < 25 || x > 39);
  s.outline();
  /* claws over the paws, pale and curved */
  for (const cx of [17.5, 20, 22.5, 25]) { stroke(s, cx, 58.5, cx - .3, 60.3, '#e8dcc0', .45); }
  for (const cx of [39, 41.5, 44, 46.5]) { stroke(s, cx, 58.5, cx + .3, 60.3, '#e8dcc0', .45); }
  /* nose, mouth, eyes and brow */
  fe(s, 32, 35.4, 2.8, 1.8, BEAR_NOSE); fe(s, 31, 34.9, .8, .45, '#6a5a5e'); stroke(s, 32, 37, 32, 39, '#2a1a14', .4); stroke(s, 32, 39, 29.8, 40, '#2a1a14', .4); stroke(s, 32, 39, 34.2, 40, '#2a1a14', .4);
  eye(s, 26.5, 30, { rx: .9, ry: 1.2 }); eye(s, 37.5, 30, { rx: .9, ry: 1.2 });
  stroke(s, 24.5, 27.8, 28, 28.4, '#3a2416', .45); stroke(s, 39.5, 27.8, 36, 28.4, '#3a2416', .45);
  return s; };
/* B: three-quarter, walking toward the left of the viewer: hump over the shoulders, the head low and turned to us */
const bearB = () => { const s = pane(), m = bearMats(s);
  /* far legs in shadow */
  tube(s, [[33, 44], [34, 52], [33, 57.5]], 4, 3.6, m.legB); s.ell(32, 58, 4.6, 2, m.legB);
  tube(s, [[53, 42], [55, 50], [54, 57]], 4, 3.4, m.legB); s.ell(55, 57.8, 4.2, 2, m.legB);
  /* the body: rump back right, barrel, hump over the shoulders */
  s.ell(48, 38, 11, 11, m.fur); s.ell(38, 39, 14, 11.5, m.fur); s.ell(27, 30, 11, 10, m.fur); s.ell(31, 24, 8, 6, m.fur); soft(s, m.fur, 32, 28, 26, 18, { max: 3 });
  /* near legs: the hind leg with its haunch, the foreleg planted forward */
  s.ell(47, 42, 7, 8, m.leg); tube(s, [[47, 46], [46, 53], [47, 57.5]], 4.4, 3.8, m.leg); s.ell(46, 58, 5.2, 2.2, m.leg);
  tube(s, [[22, 36], [20, 48], [20, 57.5]], 5.6, 4.4, m.leg); s.ell(19, 58, 6, 2.6, m.leg); relight(s, m.leg, 30, 36, 30, 22, { max: 3 }); contact(s, m.leg, m.fur, 1);
  /* the head, low and forward, turned three-quarters to us: the near cheek fuller, the muzzle toward the left */
  s.ell(29, 20, 3.4, 3.2, m.head); s.ell(17, 21.5, 3.2, 3, m.head); s.ell(29, 20.5, 1.6, 1.6, m.ear, { flat: 1 }); s.ell(17, 22, 1.5, 1.5, m.ear, { flat: 1 });
  s.ell(22, 29, 10, 8.4, m.head); s.ell(26, 33, 5, 4.6, m.head); soft(s, m.head, 19, 26, 13, 11); contact(s, m.head, m.fur, 1);
  s.ell(16.5, 34, 5.6, 4.2, m.muz); s.ell(18, 30.5, 2.6, 2.4, m.muz, { flat: 3 }); contact(s, m.head, m.fur, 0);
  fur(s, m.fur, 1, [24, 28, 62, 52], .9, 3); fur(s, m.fur, 4, [20, 16, 44, 28], .7, 7); fur(s, m.leg, 1, [14, 40, 56, 56], .6, 5);
  s.outline();
  for (const cx of [15, 17.5, 20, 22.5]) stroke(s, cx, 59, cx - .4, 60.6, '#e8dcc0', .45);
  for (const cx of [43, 45.5, 48]) stroke(s, cx, 59, cx - .3, 60.4, '#e8dcc0', .4);
  fe(s, 14.2, 32.4, 2.4, 1.7, BEAR_NOSE); fe(s, 13.4, 31.9, .7, .45, '#6a5a5e'); stroke(s, 15, 34, 15.4, 36, '#2a1a14', .4); stroke(s, 15.4, 36, 19.6, 36.6, '#2a1a14', .4);
  eye(s, 16.5, 27.5, { rx: .85, ry: 1.2 }); eye(s, 25, 27.2, { rx: .95, ry: 1.25 });
  stroke(s, 14.8, 25.4, 18, 25.8, '#3a2416', .45); stroke(s, 27, 24.8, 23.4, 25.4, '#3a2416', .45);
  return s; };
/* C: chibi storybook: sitting up, a huge round head, soles to us, hugging a stolen honeycomb; a bee has followed it */
const bearC = () => { const s = pane(), m = bearMats(s), comb = mat(s, '#e8a830', { hi: .4, gl: .7 }), combD = mat(s, '#b87018'), sole = mat(s, '#c8a07a');
  /* the round body and the feet stuck out in front, soles up */
  s.ell(32, 46, 17, 13, m.fur); soft(s, m.fur, 29, 42, 18, 15, { max: 3 });
  s.ell(32, 50, 9, 7, m.muz, { flat: 3 }); relight(s, m.muz, 30, 47, 10, 8, { min: 2 });
  s.ell(17, 55, 6.4, 5, m.leg); s.ell(47, 55, 6.4, 5, m.leg); s.ell(16.5, 55.5, 3.6, 3, sole); s.ell(47.5, 55.5, 3.6, 3, sole);
  /* the honeycomb hugged to its tummy, arms round it */
  s.poly([[26, 41], [32, 38], [38, 41], [38, 47], [32, 50], [26, 47]], comb); s.edges(comb);
  tube(s, [[18, 40], [22, 45], [27, 46]], 3.6, 3, m.leg); tube(s, [[46, 40], [42, 45], [37, 46]], 3.6, 3, m.leg); relight(s, m.leg, 28, 38, 22, 14, { max: 3 });
  /* the head: big and round, round ears, a fat muzzle */
  s.ell(15, 12, 5.4, 5.2, m.head); s.ell(49, 12, 5.4, 5.2, m.head); s.ell(15, 12.6, 3, 2.8, m.ear, { flat: 1 }); s.ell(49, 12.6, 3, 2.8, m.ear, { flat: 1 });
  s.ell(32, 23, 18, 14.5, m.head); soft(s, m.head, 28, 19, 19, 16); contact(s, m.head, m.fur, 1);
  s.ell(32, 29.5, 7.6, 5.6, m.muz); s.ell(32, 26, 4, 2.4, m.muz, { flat: 3 });
  fur(s, m.fur, 1, [14, 38, 50, 58], .5, 3); fur(s, m.head, 4, [16, 10, 34, 18], .35, 7);
  s.outline();
  /* the comb's cells and a drip of honey on its chin */
  for (const [x, y] of [[29, 41.5], [33, 41.5], [27.5, 44.5], [31.5, 44.5], [35.5, 44.5], [29.5, 47.4], [33.5, 47.4]]) fe(s, x + .5, y + .5, 1.1, .9, '#b87018');
  fe(s, 30.6, 42, .5, .4, '#fff0a0'); fe(s, 34.6, 42, .5, .4, '#fff0a0');
  fe(s, 36.2, 33.5, .8, 1.3, '#f0b030'); fe(s, 36.2, 35.2, .7, .7, '#e89820');
  /* soles' pads */
  for (const [x, y] of [[16.5, 56.5], [47.5, 56.5]]) { fe(s, x, y, 1.8, 1.2, '#5a3a2e'); fe(s, x - 2, y - 2.3, .7, .7, '#5a3a2e'); fe(s, x, y - 2.8, .7, .7, '#5a3a2e'); fe(s, x + 2, y - 2.3, .7, .7, '#5a3a2e'); }
  /* the face: big bright eyes, a round nose, a pleased mouth, cheeks */
  eye(s, 24.5, 22.5, { rx: 1.6, ry: 2.2 }); eye(s, 39.5, 22.5, { rx: 1.6, ry: 2.2 });
  fe(s, 20.5, 27.5, 2, 1, '#c8785a'); fe(s, 43.5, 27.5, 2, 1, '#c8785a');
  fe(s, 32, 27.2, 2.6, 1.8, BEAR_NOSE); fe(s, 31.1, 26.6, .8, .5, '#7a6a6e');
  stroke(s, 32, 29, 32, 30.6, '#2a1a14', .4); stroke(s, 32, 30.6, 29.6, 31.6, '#2a1a14', .4); stroke(s, 32, 30.6, 34.4, 31.6, '#2a1a14', .4);
  /* the bee */
  fe(s, 55, 26, 1.8, 1.3, '#f0c030'); stroke(s, 54.4, 24.9, 54.4, 27.1, '#2a1a14', .35); stroke(s, 56, 24.9, 56, 27.1, '#2a1a14', .35); fe(s, 54.6, 23.8, 1.1, .9, '#e8f4ff'); fe(s, 56.2, 23.9, 1, .8, '#d0e4f4');
  return s; };

/* =============================== PHEASANT =============================== */
const pheMats = s => ({ copper: mat(s, '#b85a28', { hi: .32, gl: .6 }), wing: mat(s, '#8a5a30'), fringe: mat(s, '#d8b070'), head: mat(s, '#2a5a52', { hi: .4, gl: .7 }), crown: mat(s, '#5a7a3a'),
  ring: mat(s, '#ece6d8'), wattle: mat(s, '#d83a2a', { hi: .3 }), beak: mat(s, '#e8d8a0'), tail: mat(s, '#b8864a'), bar: mat(s, '#3a2418'), leg: mat(s, '#9a8a7a'), dark: mat(s, '#6a3418') });
/* scallops on the breast: a dark crescent on each feather */
const scallop = (s, m, x0, y0, x1, y1) => scallops(s, m.copper, m.dark, 1, [x0, y0, x1, y1], 4.4, 3.2, 1.25, .42);
const fringe = (s, m, box) => scallops(s, m.wing, m.fringe, 3, box, 4.2, 3.4, 1.4, .42);
/* A: front-on standing, the long barred tail rising behind to one side, an iridescent head with red face and ear tufts */
const pheA = () => { const s = pane(), m = pheMats(s);
  /* the tail, rising behind to the right */
  tube(s, [[36, 40], [46, 26], [54, 12], [58, 4]], 3.4, 1.2, m.tail); tube(s, [[38, 42], [50, 32], [60, 22]], 2.6, 1, m.tail);
  bars(s, m.tail, m.bar, 1, .5, -.85, 3.4, .9);
  /* legs, with spurs */
  tube(s, [[28, 50], [27, 58]], 1.2, 1, m.leg); tube(s, [[36, 50], [37, 58]], 1.2, 1, m.leg);
  for (const [x, d] of [[27, -1], [37, 1]]) { s.line(x, 59, x - 3, 60, m.leg, 2); s.line(x, 59, x + 3, 60, m.leg, 2); s.line(x, 59, x + d * .5, 61, m.leg, 2); }
  /* the body: a full copper egg, the wings folded at the sides with pale fringes */
  s.ell(32, 40, 12.5, 12.5, m.copper); soft(s, m.copper, 30, 38, 13, 14);
  s.ell(22.5, 42, 4.2, 8.6, m.wing); s.ell(41.5, 42, 4.2, 8.6, m.wing); relight(s, m.wing, 28, 34, 18, 16, { max: 3 });
  fringe(s, m, [16, 33, 48, 52]); contact(s, m.copper, m.wing, 0);
  scallop(s, m, 22, 32, 42, 52);
  /* the white neck ring, the green head, ear tufts, red face */
  tube(s, [[32, 30], [32, 22]], 4.6, 3.6, m.head); s.ell(32, 28.6, 6.4, 2, m.ring, { flat: 3 });
  s.ell(32, 16.5, 5.8, 6, m.head); relight(s, m.head, 30, 14, 8, 12);
  s.poly([[27.5, 12], [27.2, 9.4], [29.6, 11]], m.head); s.poly([[36.5, 12], [36.8, 9.4], [34.4, 11]], m.head);
  s.ell(32, 11, 3, 1.6, m.crown, { flat: 3 });
  s.ell(28.4, 16.6, 1.9, 2.2, m.wattle); s.poly([[26.8, 17], [30, 17], [29.6, 21], [28.6, 21]], m.wattle); s.ell(35.6, 16.6, 1.9, 2.2, m.wattle); s.poly([[34, 17], [37.2, 17], [35.4, 21], [34.4, 21]], m.wattle);
  s.poly([[30.4, 18.6], [33.6, 18.6], [32.5, 22.6], [31.5, 22.6]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 28.6, 16, { rx: .7, ry: .9, iris: '#e8c040' }); eye(s, 35.4, 16, { rx: .7, ry: .9, iris: '#e8c040' });
  fe(s, 32, 19, 1.2, .45, '#fff4d0');
  return s; };
/* B: three-quarter, striding to the left, head turned to us, the long tail sweeping out behind and up to the right */
const pheB = () => { const s = pane(), m = pheMats(s);
  /* the tail: two long central feathers and a shorter one, sweeping up and back */
  tube(s, [[38, 38], [48, 30], [57, 20], [63, 12]], 3.2, 1, m.tail); tube(s, [[38, 40], [50, 36], [62, 30]], 2.4, .9, m.tail); tube(s, [[38, 36], [46, 26], [51, 16]], 2, .8, m.tail);
  bars(s, m.tail, m.bar, 1, .78, -.62, 3.4, .9);
  /* far leg back, near leg forward and lifted */
  tube(s, [[30, 48], [32, 54], [32, 59]], 1.2, 1, m.leg); s.line(32, 59.5, 35, 60, m.leg, 1); s.line(32, 59.5, 29, 60, m.leg, 1);
  tube(s, [[24, 48], [21, 53], [22, 58]], 1.3, 1.1, m.leg); s.line(22, 59, 18, 59.5, m.leg, 2); s.line(22, 59, 25, 60, m.leg, 2); s.line(23, 53.5, 25.5, 52.5, m.leg, 2);
  /* the body, angled: breast forward left, back running up to the tail */
  s.ell(28, 41, 12, 9.5, m.copper); s.ell(36, 37, 8, 6, m.copper); soft(s, m.copper, 27, 38, 15, 12);
  scallop(s, m, 17, 36, 30, 50);
  /* the near wing folded along the side, pale-fringed coverts */
  s.ell(34, 40, 9, 6, m.wing); s.poly([[30, 36], [44, 34], [40, 42], [30, 44]], m.wing); relight(s, m.wing, 32, 36, 12, 9, { max: 3 });
  fringe(s, m, [26, 33, 46, 46]); contact(s, m.wing, m.copper, 0);
  /* the neck up, the ring, the head turned three-quarters to us */
  tube(s, [[22, 36], [20, 30], [20, 24]], 4.6, 3.8, m.head); s.ell(20, 31, 4.6, 1.8, m.ring, { flat: 3 });
  s.ell(20, 20, 6.4, 6.6, m.head); relight(s, m.head, 18, 16, 9, 11);
  s.poly([[16, 14.5], [15.4, 12], [18, 13.6]], m.head); s.poly([[23.6, 14.5], [24.2, 12.2], [22, 13.6]], m.head);
  s.ell(20, 14.4, 3.4, 1.8, m.crown, { flat: 3 });
  s.ell(16.8, 19.6, 2, 2.4, m.wattle); s.poly([[15, 20], [18.6, 20], [17.6, 24], [16.4, 24]], m.wattle); s.ell(23.4, 19.6, 1.7, 2.2, m.wattle); s.poly([[21.8, 20], [25, 20], [23.8, 23.4], [22.8, 23.4]], m.wattle);
  s.poly([[16, 22], [19.5, 22.6], [15, 26], [13.4, 25]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 16.8, 19.2, { rx: .75, ry: .95, iris: '#e8c040' }); eye(s, 23.6, 19.2, { rx: .65, ry: .9, iris: '#e8c040' });
  return s; };
/* C: chibi storybook: a round puffball shouting about the roots it found, tail up like a flag */
const pheC = () => { const s = pane(), m = pheMats(s), root = mat(s, '#c89a6a');
  /* the tail: three barred plumes up behind, fanned */
  tube(s, [[38, 40], [46, 28], [52, 14]], 3.4, 1.6, m.tail); tube(s, [[40, 42], [52, 34], [60, 24]], 3, 1.4, m.tail); tube(s, [[36, 38], [40, 26], [40, 16]], 2.6, 1.3, m.tail);
  bars(s, m.tail, m.bar, 1, .55, -.83, 3.2, .9);
  /* little legs and a root it dug up */
  tube(s, [[27, 52], [27, 58]], 1.3, 1.2, m.leg); tube(s, [[37, 52], [37, 58]], 1.3, 1.2, m.leg);
  for (const x of [27, 37]) { s.line(x, 59, x - 3, 60, m.leg, 2); s.line(x, 59, x + 3, 60, m.leg, 2); }
  tube(s, [[44, 59], [50, 57], [54, 58]], 1.4, .7, root); s.line(48, 58, 49, 60, root, 1); s.line(52, 57, 54, 55, root, 2);
  /* the round body */
  s.ell(32, 45, 13, 10.5, m.copper); soft(s, m.copper, 30, 43, 14, 11);
  s.ell(20.5, 45, 4.4, 7, m.wing); s.ell(43.5, 45, 4.4, 7, m.wing); relight(s, m.wing, 30, 40, 18, 12, { max: 3 });
  fringe(s, m, [14, 38, 50, 54]);
  scallop(s, m, 22, 38, 42, 56);
  s.ell(32, 34.5, 10, 2.8, m.ring, { flat: 3 });
  /* the big head, ear tufts up, a wide red face, the beak wide open */
  tube(s, [[30, 10], [27.5, 6.5], [24, 6], [22.5, 7.5]], 1.8, .8, m.head); tube(s, [[34, 10], [36.5, 7], [39.5, 6.8]], 1.5, .7, m.head);
  s.ell(32, 21, 14, 12.5, m.head); soft(s, m.head, 29, 19, 15, 13);
  s.ell(32, 10, 5.4, 2.2, m.crown, { flat: 3 });
  s.ell(25.4, 20.5, 4.2, 4.8, m.wattle); s.ell(38.6, 20.5, 4.2, 4.8, m.wattle);
  s.poly([[28, 25], [36, 25], [33.5, 28], [30.5, 28]], m.beak); s.poly([[29.5, 29.5], [34.5, 29.5], [32, 33]], m.beak); s.edges(m.beak);
  s.outline();
  fe(s, 32, 28.8, 2.6, .9, '#5a1420'); fe(s, 32, 29.1, 1.2, .4, '#d85a60');
  /* eyes squeezed shut with the effort of shouting */
  stroke(s, 22.8, 19.6, 25, 18.4, '#1e1418', .5); stroke(s, 25, 18.4, 27.2, 19.6, '#1e1418', .5);
  stroke(s, 36.8, 19.6, 39, 18.4, '#1e1418', .5); stroke(s, 39, 18.4, 41.2, 19.6, '#1e1418', .5);
  fe(s, 30.6, 25.6, 1.4, .5, '#fff4d0');
  /* the shout */
  for (const [x0, y0, x1, y1] of [[15.5, 26, 10.5, 25], [15.5, 30, 11, 31.5], [16, 22, 12, 19.5]]) stroke(s, x0, y0, x1, y1, '#3a2418', .55);
  return s; };

/* =============================== BANDIT =============================== */
const banMats = s => ({ skin: mat(s, '#d8a07a'), skinD: mat(s, '#a87050'), hood: mat(s, '#55583e', { hi: .32 }), hoodD: mat(s, '#36382a'), tunic: mat(s, '#7a5a40'), tunicD: mat(s, '#5a402c'),
  mask: mat(s, '#9a3030', { hi: .3 }), belt: mat(s, '#3a2818'), buckle: mat(s, '#d8b050'), trou: mat(s, '#4a4a54'), boot: mat(s, '#3a2a22'), steel: mat(s, '#b8c0c8', { hi: .4, gl: .7 }),
  grip: mat(s, '#5a3a24'), sack: mat(s, '#b8a070'), coin: mat(s, '#e8c040', { hi: .45, gl: .75 }) });
/* a knife: blade pointing (dx, dy) from the fist at (x, y) */
const knife = (s, m, x, y, dx, dy, L = 9) => { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  s.poly([[x + ux * 1.5 - uy * 1.3, y + uy * 1.5 + ux * 1.3], [x + ux * L, y + uy * L], [x + ux * 1.5 + uy * 1.3, y + uy * 1.5 - ux * 1.3]], m.steel); s.edges(m.steel);
  s.line(x + ux * 1.2 - uy * 2, y + uy * 1.2 + ux * 2, x + ux * 1.2 + uy * 2, y + uy * 1.2 - ux * 2, m.buckle, 3);
  tube(s, [[x, y], [x - ux * 3, y - uy * 3]], .9, .9, m.grip); };
/* the hooded head with a bandana over the nose; cx, cy the face's centre; o.r the head's size; o.turn shifts the face */
const banHead = (s, m, cx, cy, r, o = {}) => { const t = o.turn || 0;
  /* the hood: a peaked cowl round the head, its point flopping back */
  s.ell(cx, cy, r * 1.18, r * 1.12, m.hood); s.poly([[cx - r * .5, cy - r * .9], [cx + r * (.7 + (o.peak || .4)), cy - r * 1.55], [cx + r * .9, cy - r * .5]], m.hood);
  const ml = o.mantle || 1.5; s.poly([[cx - r * 1.2, cy + r * .2], [cx - r * (1 + (ml - 1.1) * 1.0), cy + r * ml], [cx + r * (1 + (ml - 1.1) * 1.0), cy + r * ml], [cx + r * 1.2, cy + r * .2]], m.hood);
  relight(s, m.hood, cx - r * .5, cy - r * .7, r * 1.7, r * 1.9);
  /* the face opening, in shadow at the top */
  s.ell(cx + t, cy + r * .12, r * .82, r * .78, m.skin); grain(s, m.skin, (x, y) => (y < cy - r * .38 ? 1 : null)); contact(s, m.skin, m.hood, 0);
  /* the bandana over nose and mouth, knotted */
  s.poly([[cx + t - r * .86, cy + r * .1], [cx + t + r * .86, cy + r * .1], [cx + t + r * .7, cy + r * .62], [cx + t, cy + r * .98], [cx + t - r * .7, cy + r * .62]], m.mask); s.edges(m.mask); };
/* A: front-on, standing square: hood, bandana, belted tunic, a knife in the right hand and a coin purse */
const banA = () => { const s = pane(), m = banMats(s);
  /* legs and boots */
  s.rect(25, 46, 5, 9, m.trou); s.rect(34, 46, 5, 9, m.trou); s.ell(27, 57, 4.4, 3, m.boot); s.ell(37, 57, 4.4, 3, m.boot); s.rect(24, 53, 7, 3, m.boot); s.rect(33, 53, 7, 3, m.boot);
  /* the short cloak behind the shoulders */
  s.poly([[19, 27], [45, 27], [48, 47], [42, 45], [38, 48], [32, 45], [26, 48], [22, 45], [16, 47]], m.hoodD); s.edges(m.hoodD);
  /* the tunic, the belt, the purse */
  slab(s, [[22, 27], [42, 27], [43.5, 48], [20.5, 48]], m.tunic); s.line(32, 30, 32, 46, m.tunicD, 1);
  s.rect(20.5, 40, 23, 3, m.belt); s.rect(30.5, 40, 3, 3, m.buckle); s.ell(38, 45, 2.4, 2.6, m.sack);
  /* arms: the left hanging, the right holding the knife forward and down */
  tube(s, [[21, 29], [18, 37], [18, 43]], 3, 2.6, m.tunic); s.ell(18, 44.5, 2.4, 2.2, m.skin);
  tube(s, [[43, 29], [46, 37], [46, 42]], 3, 2.6, m.tunic); s.ell(46, 43.5, 2.4, 2.2, m.skin); knife(s, m, 46, 44.5, .25, 1, 10);
  relight(s, m.tunic, 28, 28, 18, 18, { max: 3 });
  banHead(s, m, 32, 17, 9.6, { peak: .2 });
  s.outline();
  eye(s, 28.2, 16.2, { rx: .85, ry: 1.25, light: '#f0e0c0' }); eye(s, 35.8, 16.2, { rx: .85, ry: 1.25, light: '#f0e0c0' });
  stroke(s, 26.2, 13.6, 29.8, 14.4, '#3a2418', .5); stroke(s, 37.8, 13.6, 34.2, 14.4, '#3a2418', .5);
  fe(s, 38, 44, .6, .4, '#e8d8a0');
  return s; };
/* B: three-quarter, creeping forward to the left in a crouch, knife low and ready, cloak swinging out behind */
const banB = () => { const s = pane(), m = banMats(s);
  /* the cloak, flaring back to the right */
  s.poly([[28, 24], [42, 22], [56, 36], [58, 46], [52, 43], [50, 48], [44, 44], [38, 46]], m.hoodD); s.edges(m.hoodD);
  /* far leg back, near leg forward and bent */
  tube(s, [[36, 44], [41, 50], [42, 55]], 3, 2.6, m.trou); s.ell(44, 57.6, 4.4, 2.6, m.boot); s.rect(39, 53, 6, 3, m.boot);
  tube(s, [[30, 44], [24, 49], [24, 54]], 3.2, 2.8, m.trou); s.ell(22.5, 57.6, 4.8, 2.8, m.boot); s.rect(21, 52.5, 6, 3.5, m.boot);
  /* the body, turned, leaning in: tunic, belt across on the slant */
  slab(s, [[26, 25], [40, 24], [41, 45], [27, 46]], m.tunic); s.line(32, 27, 33, 44, m.tunicD, 1);
  s.poly([[26.5, 38], [40.5, 37], [40.5, 40], [26.5, 41]], m.belt); s.rect(31, 38, 3, 3, m.buckle); s.ell(39.5, 43, 2.2, 2.5, m.sack);
  /* the far arm back, the near arm low and forward with the knife held point-up toward us */
  tube(s, [[39, 27], [44, 33], [46, 37]], 2.6, 2.3, m.tunicD); s.ell(46.8, 38, 2, 2, m.skinD);
  tube(s, [[27, 28], [22, 34], [17, 38]], 3, 2.6, m.tunic); s.ell(16, 38.6, 2.5, 2.3, m.skin); knife(s, m, 15.5, 37.5, -.7, -1, 10);
  relight(s, m.tunic, 26, 26, 18, 18, { max: 3 });
  /* the head, turned three-quarters, low between the shoulders */
  banHead(s, m, 30, 16, 9.4, { turn: -2.2, peak: .9 });
  s.outline();
  eye(s, 24.4, 15.6, { rx: .8, ry: 1.2, light: '#f0e0c0' }); eye(s, 31.4, 15.4, { rx: .9, ry: 1.25, light: '#f0e0c0' });
  stroke(s, 22.6, 13, 26, 14, '#3a2418', .5); stroke(s, 33.6, 12.8, 29.8, 13.8, '#3a2418', .5);
  return s; };
/* C: chibi storybook: a huge hood, shifty eyes looking sideways over the bandana, a lumpy sack of loot on one shoulder */
const banC = () => { const s = pane(), m = banMats(s);
  /* the loot sack over the left shoulder, behind */
  s.ell(13, 38, 8.6, 9, m.sack); s.ell(17, 33, 4, 3.6, m.sack); s.poly([[16, 32], [20, 27.5], [22.5, 29.5], [19, 34]], m.sack); relight(s, m.sack, 10, 33, 11, 12);
  /* stubby legs and boots */
  s.rect(26, 50, 4, 5, m.trou); s.rect(34, 50, 4, 5, m.trou); s.ell(27.5, 57, 4.4, 3, m.boot); s.ell(36.5, 57, 4.4, 3, m.boot);
  /* the round little body */
  s.ell(32, 46, 10.5, 8.4, m.tunic); relight(s, m.tunic, 29, 42, 12, 10, { max: 3 });
  s.rect(21.5, 47, 21, 2.6, m.belt); s.rect(30.5, 46.6, 3, 3, m.buckle);
  /* arms: one holding the sack's neck, the other a little knife */
  tube(s, [[24, 41], [22, 36], [21.5, 31]], 2.6, 2.2, m.tunic); s.ell(21.4, 29.4, 2.4, 2.2, m.skin);
  tube(s, [[40, 41], [45, 45], [47, 47]], 2.6, 2.2, m.tunic); s.ell(47.4, 47.6, 2.3, 2.2, m.skin); knife(s, m, 48, 47, .9, -.6, 7);
  /* the big head */
  banHead(s, m, 33, 22, 14, { peak: .25, mantle: 1.08 });
  s.outline();
  /* coins spilling from the sack */
  for (const [x, y] of [[8.5, 33.5], [12, 31.5], [10, 43]]) { fe(s, x, y, 1.5, 1.2, '#e8c040'); fe(s, x - .4, y - .4, .55, .4, '#fff4b0'); }
  stroke(s, 9, 39, 12, 41, '#8a7048', .4); stroke(s, 15, 36, 17, 39.5, '#8a7048', .4); stroke(s, 18, 31, 20.5, 29, '#6a5034', .45);
  /* shifty eyes, both glancing to the right, a raised brow */
  eye(s, 27, 21, { rx: 1.5, ry: 2, white: '#f4efe4', look: 1.1 }); eye(s, 39, 21, { rx: 1.5, ry: 2, white: '#f4efe4', look: 1.1 });
  stroke(s, 23.6, 16.4, 30, 17.2, '#3a2418', .6); stroke(s, 36, 17, 42.4, 16.8, '#3a2418', .6);
  /* the bandana knot dots */
  fe(s, 28, 30.5, .7, .7, '#e8c0a0'); fe(s, 38, 30.5, .7, .7, '#e8c0a0'); fe(s, 33, 32.5, .7, .7, '#e8c0a0');
  return s; };

/* =============================== GRIFFIN =============================== */
const griMats = s => ({ lion: mat(s, '#c89848', { lo: .38 }), lionB: mat(s, '#8a6630'), feath: s.mat(['#5a4632', '#d2bc96', '#efe4c8', '#faf2de', '#ffffff']), head: s.mat(['#5a4632', '#d6c29e', '#f2e8ce', '#fbf5e4', '#ffffff']), wing: mat(s, '#a87038'), wingD: mat(s, '#946032'), prim: mat(s, '#6a4a2a'), primD: mat(s, '#583c22'),
  covert: mat(s, '#d8b070'), beak: mat(s, '#f0b830', { hi: .4, gl: .7 }), tal: mat(s, '#e8b830'), claw: mat(s, '#2a2024'), tuft: mat(s, '#7a5228'), tufE: mat(s, '#a07848') });
/* a raised wing: from the shoulder (x, y) up and out by d (+1 right, -1 left), three rows of feathers to the tips */
const wingUp = (s, m, x, y, d, sc = 1, o = {}) => { const X = v => x + d * v * sc, Y = v => y - v * sc, pt = ([u, v]) => [X(u), Y(v)], R = r => Math.max(.7, r * sc);
  /* primaries off the hand, overlapping so only their rounded tips separate, alternating two browns; the top one
     longest; a stubby (chibi) wing has three fat ones */
  const prim = o.stub ? [[[8, 15], [12, 23], 3.8], [[9, 13], [16, 19], 3.6], [[8.5, 10], [17, 13], 3.4], [[7, 7], [15, 7], 3.2]]
    : [[[11, 21], [15, 34], 3.1], [[11, 20], [19.5, 32.5], 3.1], [[11, 18], [23, 29.5], 3], [[10.5, 16], [25, 25], 3], [[10, 14], [25.5, 20], 2.9], [[9, 12], [24.5, 15], 2.8], [[8, 10], [22, 10], 2.7], [[6.5, 7.5], [18.5, 5], 2.6]];
  prim.forEach(([a, b, r], i) => tube(s, [pt(a), pt(b)], R(r * .9), R(r * .62), i % 2 ? m.primD : m.prim));
  /* the arm: coverts over it, scalloped, and the leading edge */
  const arm = o.stub ? [[-1, -1], [4, 10], [9, 17], [12, 13], [10, 6], [4, -1]] : [[-1, -1], [5, 12], [11, 22.5], [15, 18], [13, 10], [8, 3], [3, -2]];
  s.poly(arm.map(pt), m.covert); s.edges(m.covert);
  tube(s, o.stub ? [pt([0, 0]), pt([4, 10]), pt([9, 16.5])] : [pt([0, 0]), pt([5, 12.5]), pt([11, 22.5])], R(1.8), R(1.4), m.wing);
  const xs = arm.map(p => X(p[0])), ys = arm.map(p => Y(p[1]));
  scallops(s, m.covert, m.wing, 2, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 3.6, 3, 1.2, .38); };
/* A: front-on standing: wings raised behind, an eagle's white head and hooked beak, scalloped chest, taloned forelegs,
   the lion's hind paws and tufted tail behind */
const griA = () => { const s = pane(), m = griMats(s);
  wingUp(s, m, 23, 33, -1, .86); wingUp(s, m, 41, 33, 1, .86);
  /* the tail curling up on the right with its tuft */
  tube(s, [[44, 48], [54, 50], [58, 44], [57, 38]], 1.4, 1.1, m.lionB); s.ell(56.5, 36, 2.6, 3.2, m.tuft);
  /* the lion's hind legs, behind and outside */
  tube(s, [[18, 46], [17, 58]], 3.8, 3.4, m.lionB); tube(s, [[46, 46], [47, 58]], 3.8, 3.4, m.lionB); s.ell(17, 58.6, 4.4, 2, m.lionB); s.ell(47, 58.6, 4.4, 2, m.lionB);
  /* the lion's body behind the chest */
  s.ell(32, 44, 16, 10, m.lion); relight(s, m.lion, 28, 38, 18, 14);
  /* the eagle chest: scalloped pale feathers */
  s.ell(32, 38, 10.5, 12, m.feath); relight(s, m.feath, 29, 33, 12, 13);
  scallops(s, m.feath, m.covert, 2, [20, 33, 44, 52], 4.4, 3.2, 1.3, .4);
  /* the eagle forelegs: feathered thighs, yellow scaled shanks, black talons */
  s.ell(25.5, 47.5, 3, 3.2, m.feath); s.ell(38.5, 47.5, 3, 3.2, m.feath);
  tube(s, [[25.5, 50], [25, 58]], 1.8, 1.6, m.tal); tube(s, [[38.5, 50], [39, 58]], 1.8, 1.6, m.tal);
  grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  /* the head: white feathers, ear tufts swept back, a heavy brow and the hooked beak */
  s.poly([[24, 16], [20, 5], [28, 12]], m.tufE); s.poly([[40, 16], [44, 5], [36, 12]], m.tufE);
  s.ell(32, 21, 9, 9, m.head); s.ell(32, 28, 6, 3.5, m.head); soft(s, m.head, 30, 20, 11, 12); contact(s, m.head, m.feath, 1);
  s.poly([[28.5, 22], [35.5, 22], [35, 26], [33.5, 30.5], [32, 32], [31, 29], [29, 26]], m.beak); s.edges(m.beak);
  s.outline();
  /* talons */
  for (const [x, d] of [[25, -1], [39, 1]]) { stroke(s, x, 58.5, x - 3, 60.5, '#2a2024', .55); stroke(s, x, 58.5, x + 3, 60.5, '#2a2024', .55); stroke(s, x, 58.5, x + d * .6, 61, '#2a2024', .55); }
  for (const x of [15, 17, 19, 45, 47, 49]) fe(s, x, 60, .5, .5, '#3a2a1e');
  /* nostril slit, the beak's hook and gape, fierce eyes under a brow */
  stroke(s, 30, 23.4, 31, 23.6, '#7a5010', .3); stroke(s, 34, 23.4, 33, 23.6, '#7a5010', .3); stroke(s, 32, 27, 32, 31, '#a06818', .3);
  eye(s, 27.6, 20.6, { rx: 1.2, ry: 1.3, ink: '#2a1408', iris: '#f0a020' }); eye(s, 36.4, 20.6, { rx: 1.2, ry: 1.3, ink: '#2a1408', iris: '#f0a020' });
  stroke(s, 25, 18.4, 30, 19.6, '#6a5a48', .55); stroke(s, 39, 18.4, 34, 19.6, '#6a5a48', .55);
  return s; };
/* B: three-quarter: the eagle half toward us on the left, head turned to us, the near wing raised high, the lion's
   back half running away to the right with its tail up; one taloned foreleg lifted */
const griB = () => { const s = pane(), m = griMats(s);
  /* the far wing, up behind on the left */
  wingUp(s, m, 24, 32, -1, .74);
  /* the tail out low behind, its tuft flicked up */
  tube(s, [[54, 44], [60, 47], [62, 42], [61, 37]], 1.4, 1.1, m.lionB); s.ell(60.5, 35, 2.4, 3, m.tuft);
  /* far legs */
  s.ell(22, 45, 2.8, 3, m.feath); tube(s, [[22, 47], [22, 57.5]], 1.6, 1.4, m.tal); grain(s, m.tal, () => 1);
  tube(s, [[52, 44], [56, 50], [55, 58]], 3.2, 2.8, m.lionB); s.ell(56, 58.4, 3.8, 1.8, m.lionB);
  /* the near wing, raised from the shoulder over the back */
  wingUp(s, m, 37, 33, 1, .9);
  /* the lion's body going back to the right */
  s.ell(42, 41, 13, 8.5, m.lion); s.ell(51, 41, 7, 8, m.lion); relight(s, m.lion, 38, 35, 20, 14);
  /* the near hind leg: haunch and paw */
  s.ell(49, 45, 6, 7, m.lion); tube(s, [[48, 49], [46, 54], [47, 58]], 3.2, 2.8, m.lion); s.ell(46.5, 58.4, 4, 2, m.lion); contact(s, m.lion, m.lionB, 1);
  /* the eagle chest, toward us */
  s.ell(27, 38, 10, 11, m.feath); relight(s, m.feath, 23, 32, 12, 13);
  scallops(s, m.feath, m.covert, 2, [17, 33, 38, 50], 4.4, 3.2, 1.3, .4);
  /* the near foreleg planted, the other raised with talons open */
  s.ell(30, 47, 3, 3.4, m.feath); tube(s, [[30, 49.5], [30, 58.5]], 1.8, 1.6, m.tal);
  grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  /* the head turned to us, the hooked beak toward the left */
  s.poly([[24, 15], [21, 5], [29, 11]], m.tufE); s.poly([[35, 15], [38, 5], [32, 11]], m.tufE);
  s.ell(29, 20, 8.4, 8.4, m.head); s.ell(28.5, 27, 5.4, 3.4, m.head); soft(s, m.head, 27, 19, 10, 11); contact(s, m.head, m.feath, 1);
  s.poly([[27, 19], [27.6, 24.2], [24.5, 25.4], [21.5, 26], [19.6, 27.6], [18.8, 30.4], [17.2, 29], [16.8, 25.6], [18.8, 21.6], [22.6, 19.2]], m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, 30, 59, 27, 61, '#2a2024', .55); stroke(s, 30, 59, 33, 61, '#2a2024', .55); stroke(s, 30, 59, 29.6, 61.4, '#2a2024', .55);
  stroke(s, 22, 58.4, 19.4, 59.8, '#2a2024', .5); stroke(s, 22, 58.4, 21.6, 60.2, '#2a2024', .5);
  for (const x of [44, 46, 48]) fe(s, x, 60, .5, .5, '#3a2a1e');
  fe(s, 21.6, 22, .6, .35, '#7a5010'); stroke(s, 26.6, 24.6, 21, 25.8, '#a06818', .32);
  eye(s, 24.4, 19, { rx: 1.1, ry: 1.25, ink: '#2a1408', iris: '#f0a020' }); eye(s, 32, 19, { rx: 1.2, ry: 1.3, ink: '#2a1408', iris: '#f0a020' });
  stroke(s, 22, 16.8, 26.4, 18, '#6a5a48', .55); stroke(s, 34.8, 16.8, 30.2, 18, '#6a5a48', .55);
  return s; };
/* C: chibi storybook: a fluffy griffin chick-of-a-beast sitting up, a huge white head with a big hooked beak, stubby
   wings flared, a fat lion's bottom and a tail tuft waving */
const griC = () => { const s = pane(), m = griMats(s);
  /* tail behind, curling up on the right */
  tube(s, [[42, 54], [52, 54], [56, 48], [55, 42]], 1.6, 1.3, m.lionB); s.ell(54.5, 39.5, 3.2, 3.8, m.tuft);
  /* stubby wings flared out */
  wingUp(s, m, 21, 41, -1, .9, { stub: true }); wingUp(s, m, 43, 41, 1, .9, { stub: true });
  /* the sitting lion's bottom and its hind paws */
  s.ell(32, 50, 14, 9, m.lion); relight(s, m.lion, 28, 45, 16, 12);
  s.ell(19, 56.5, 5, 3.2, m.lion); s.ell(45, 56.5, 5, 3.2, m.lion);
  /* the fluffy chest ruff */
  s.ell(32, 43, 9.5, 9, m.feath); for (const [x, y] of [[24, 44], [40, 44], [27, 49], [37, 49], [32, 51]]) s.ell(x, y, 3.2, 3, m.feath); relight(s, m.feath, 29, 39, 11, 12);
  /* little taloned feet in front */
  tube(s, [[27, 52], [27, 57.5]], 1.6, 1.5, m.tal); tube(s, [[37, 52], [37, 57.5]], 1.6, 1.5, m.tal);
  /* the big round head, ear tufts, the big hooked beak */
  s.poly([[21, 14], [15, 2], [27, 9]], m.tufE); s.poly([[43, 14], [49, 2], [37, 9]], m.tufE);
  s.ell(32, 21, 14, 13, m.head); soft(s, m.head, 29, 19, 16, 15);
  s.poly([[26.5, 24], [37.5, 24], [37, 28], [34.5, 33], [32, 35], [30.5, 31], [27, 28]], m.beak); s.edges(m.beak);
  s.outline();
  for (const x of [27, 37]) { stroke(s, x, 58, x - 2.4, 60, '#2a2024', .55); stroke(s, x, 58, x + 2.4, 60, '#2a2024', .55); stroke(s, x, 58, x, 60.5, '#2a2024', .55); }
  for (const x of [17, 19, 21, 43, 45, 47]) fe(s, x, 59.2, .5, .5, '#5a4020');
  stroke(s, 32, 29.5, 32, 33.5, '#a06818', .35); fe(s, 29.5, 25.6, .5, .4, '#7a5010'); fe(s, 34.5, 25.6, .5, .4, '#7a5010');
  /* big bold eyes and a determined brow */
  eye(s, 25, 19.4, { rx: 2, ry: 2.4, ink: '#2a1408', iris: '#f0a020' }); eye(s, 39, 19.4, { rx: 2, ry: 2.4, ink: '#2a1408', iris: '#f0a020' });
  stroke(s, 21.4, 15.4, 27.8, 16.4, '#6a5a48', .6); stroke(s, 42.6, 15.4, 36.2, 16.4, '#6a5a48', .6);
  fe(s, 22, 24.4, 1.8, .9, '#f0b0a0'); fe(s, 42, 24.4, 1.8, .9, '#f0b0a0');
  return s; };

A.PROTO_DIRECTIONS = {
  bear: { id: 'brown_bear', name: 'Brown bear', A: bearA, B: bearB, C: bearC },
  pheasant: { id: 'pheasant', name: 'Pheasant', A: pheA, B: pheB, C: pheC },
  bandit: { id: 'bandit', name: 'Bandit', A: banA, B: banB, C: banC },
  griffin: { id: 'griffin', name: 'Griffin', A: griA, B: griB, C: griC }
};
/* a data URL for one direction at k times the detail (2 for the field guide's 128 px, 1 for the plain 64 x 64) */
A.protoDirectionUrl = (group, dir, k = 2) => { const f = A.PROTO_DIRECTIONS[group][dir]; return A.fineUrl('proto:' + group + ':' + dir, k, () => A.fineFinish(f())); };
})();
