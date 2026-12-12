/* Idlewick pixel art: polished batch 5 (docs/creature-polish.md): Monsters and spirits, their tower floors, the horror and the storm elemental.
   Reserved and loaded already (index.html; scripts/package-game.py inlines it; tests/art-pixel.cjs and
   tests/creature-polish.cjs load it) so batches running in parallel never edit the same file: draw here with the
   polished kit (A.POLISH, js/pixel_polish.js), following the exemplars in js/pixel_polish_0.js, and register each
   subject with A.POLISH.own(id, front, side, o).

   Each monster and spirit is drawn on the 64 x 64 design source (feet on rows 58-59) with its own silhouette and one
   signature detail: the bat's finger-boned membranes and pig nose, the bogsnapper's three-keeled mossy shell and hooked
   beak, the fen wraith's hood and marsh lantern, the hollow shade's smoke and humming hollow eyes, the kelp lantern's
   float, fronds and lure, the snowcoil's icicle fan, the cairn mimic's stacked stones on crab legs with a glowing mouth,
   the rimewing's crystal feathers, the murkbell's bronze rim and glowing clapper, the reedstalker's cattail head and
   sickle leaves, the silt marionette's control bar and strings, the ashveil's smouldering hem, the cinderloom's loom of
   burning threads, the furnace mite's grate and chimney, the thunderloom's thunderhead and lightning web, the echo
   husk's split back and the rings from its hollow chest, the pale orbit's eye, ring and moons, the threadbare saint's
   halo and unravelling hem, the nullbloom's starry void, the sea hag's kelp hair and starfish staff, the reef
   serpent's coral fins, the ice wight's icicle crown and frost blade, the giant leech's ring of teeth, the fen ghoul's
   crouch and ribs, the ember wraith's charred skull in flame, the harpy's wings and talons, the void stalker's scythes
   and starry carapace, the abyssal horror's eyes and maw, and the storm elemental's funnel. Hoverers are registered
   with flies (they need not reach the ground line); the horror and the storm elemental keep 64 x 64 views (big).
   The front view faces us; the side view is a true profile facing right.

   Tower floors (tw_<town>_<n>): each floor is its base creature in its tower's livery (LIVERY below, the tower boss's
   colours, the same liveries batch 3 used). Floors of this batch's own subjects are drawn by the same view functions
   with the floor's palette (views written as pal => s => ...); the floors of the hand-drawn tattercap, rootbound and
   dire wolf (js/pixel_hand_1.js) are those drawings re-dyed. Every floor keeps a 64 x 64 view for the stage, finished
   here (so js/pixel_big_beasts.js does not finish it twice) with a seeded surface grain.
   Original pixel art drawn in code; texture from A.POLISH.hash, never Math.random. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
const { fe, stroke, fur, bars, scallops, wing, tube, contact, slab, grain, paint, hash, swap } = K;

/* ---------- the solid front light (pass 3, owner 6 Dec 2026: "front on some animals need to look a little more 3d too
   using clever lighting") ----------
   A front view is drawn as before, but inside front3d() every soft() and relight() lights its volume as a solid: one
   light from the top left and a little toward the viewer, so each volume has a lit top plane, its brightest point
   where it faces the light, a core shadow on its right and lower side and, at the silhouette's shadow-side rim, one
   pixel of reflected light a step up from the shadow, so the form turns away instead of ending flat. A call only lights
   the pixels within reach of its own volume (it no longer re-lights the whole material from a second centre). Before
   the outline, each part casts a short shadow onto a different part below it (under a chin, a beak, where a leg meets
   the body: only parts at least two design units tall cast, so bars, scallops and rings do not), and each eye sits in
   a socket shadow with the brow over it. o.glow names materials that give light (they keep the kit's light and neither
   cast nor take a shadow); o.nocast names parts that cast nothing; o.spec puts the nearest point's specular. */
const kSoft = K.soft, kRelight = K.relight, kMats = K.mats, kEye = K.eye;
const LX = -.5, LY = -.62, LZ = .6;
const glowing = (s, m) => !!(s.f3 && s.f3.glowIds && s.f3.glowIds.has(m));
const form = (s, m, cx, cy, rx, ry, o = {}) => grain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null;
  let nx = (fx + .5 - cx) / rx, ny = (fy + .5 - cy) / ry; const d = Math.hypot(nx, ny); if (d > (o.reach || 1.3)) return null; if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lam = nx * LX + ny * LY + nz * LZ, KK = s.K || 1, ck = (Math.round((fx + .5) * KK - .5) + Math.round((fy + .5) * KK - .5)) % 2;
  let st = 1; for (const [th, k] of [[.9, 4], [.5, 3], [.04, 2]]) { if (lam > th + .04 || (lam > th - .04 && ck)) { st = k; break; } }
  if (o.max) st = Math.min(st, o.max); if (o.min > 2) st = Math.max(st, o.min); return st; });
const soft = (s, m, cx, cy, rx, ry, o = {}) => (s.f3 && !glowing(s, m) ? form(s, m, cx, cy, rx, ry, o) : kSoft(s, m, cx, cy, rx, ry, o));
const relight = (s, m, cx, cy, rx, ry, o = {}) => (s.f3 && !glowing(s, m) ? form(s, m, cx, cy, rx, ry, o) : kRelight(s, m, cx, cy, rx, ry, o));
const mats = (s, spec) => { const out = kMats(s, spec); s.M = out; if (s.f3) s.f3.glowIds = new Set((s.f3.glow || []).map(k => out[k]).filter(v => v != null)); return out; };
/* the eye in its socket: the brow's shadow over the top of the eye and a little round it, then the eye */
const eye = (s, cx, cy, o = {}) => { if (s.f3 && !s.f3.nosocket && (s.K || 1) >= 1.5) { const rx = (o.rx || 1) + .75, ry = (o.ry || 1.5) + .7, W = s.W;
    A.fineEach(s, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (px, py, X, Y) => { const i = Y * W + X, g = s.m[i]; if (g == null || g < 0 || !(s.l[i] > 0) || glowing(s, g)) return;
      const nx = (px - cx - .1) / rx, ny = (py - cy + .15) / ry; if (nx * nx + ny * ny <= 1 && py < cy + .2) s.l[i] = Math.min(s.l[i], py < cy - ry * .45 ? 1 : 2); }); }
  return kEye(s, cx, cy, o); };
/* before the outline: cast shadows and the reflected rim, on the fine grid */
const finish3d = s => { const o = s.f3, W = s.W, H = s.H, KK = s.K || 1, glow = o.glowIds || new Set(), noc = new Set((o.nocast || []).map(k => s.M && s.M[k]).filter(v => v != null));
  const tall = Math.max(2, Math.round(2 * KK)), reach = KK >= 2.5 ? 2 : 1, L = s.l.slice(), M = s.m;
  const at = (X, Y) => (X < 0 || Y < 0 || X >= W || Y >= H ? null : M[Y * W + X]);
  for (let Y = 1; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X, b = M[i]; if (b == null || b < 0 || !(L[i] > 0) || glow.has(b) || s.fixed.has(i)) continue;
    for (let j = 1; j <= reach; j++) { const a = at(X, Y - j); if (a === b) break; if (a == null || a < 0 || glow.has(a) || noc.has(a)) break;
      let t = 0; while (t < tall && at(X, Y - j - t) === a) t++; if (t < tall) break; s.l[i] = Math.min(s.l[i], 1); break; } }
  if (KK >= 1.5) for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X, b = M[i]; if (b == null || b < 0 || s.l[i] !== 1 || glow.has(b)) continue;
    if (at(X + 1, Y) == null || at(X, Y + 1) == null || at(X + 1, Y + 1) == null) s.l[i] = 2; }
  for (const [x, y, r] of o.spec || []) A.fineEach(s, x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py, X, Y) => { const i = Y * W + X; if (M[i] != null && M[i] >= 0 && s.l[i] > 0 && Math.hypot(px - x, py - y) <= r) s.l[i] = 4; }); };
const front3d = (f, o = {}) => s => { s.f3 = { ...o }; const ol = s.outline; s.outline = function () { if (!this.f3done) { this.f3done = true; finish3d(this); } return ol.apply(this, arguments); }; f(s); };
/* per subject: o.glow names the materials that give light (lanterns, embers, grates, flames, lightning), which keep
   their own light; tower floors use their base creature's entry */
const LIGHT3 = {
  wraith: { glow: ['lamp'] }, kelplantern: { glow: ['lure'] }, cairnmimic: { glow: ['mouth'] }, murkbell: { glow: ['clap'] },
  ashveil: { glow: ['ember', 'coal'] }, cinderloom: { glow: ['stripe'] }, furnacemite: { glow: ['grate'] }, ember_wraith: { glow: ['flame', 'inner', 'arm'] },
  echohusk: { glow: ['inner'] }, nullbloom: { glow: ['vd'] }
};
const mix = (a, b, t) => A.mix(a, b, t);
/* a five-step ramp that keeps its own hue (a floor's livery on a dark or glowing body, where the house ramp's warm light
   would turn it grey): deep shadow, shadow, the colour, light, highlight */
const hue = (base, lite, deep) => [mix(base, deep, .62), mix(base, deep, .3), base, mix(base, lite, .32), mix(base, lite, .62)];
/* settled on the ground line (as js/pixel_polish_1.js): a foot or a hem that stops a little above design row 61 is
   set down onto it; hoverers (o.flies) keep the height they are drawn at */
const settle = f => s => { f(s); const W = s.W, H = s.H; let low = -1; for (let i = 0; i < s.m.length; i++) if (s.m[i] != null && s.m[i] >= 0) low = Math.max(low, Math.floor(i / W));
  const dn = Math.ceil(62 * s.K) - 1 - low; if (!(dn > 0) || low < 0) return;
  for (let Y = H - 1; Y >= 0; Y--) for (let X = 0; X < W; X++) { const i = Y * W + X, j = (Y - dn) * W + X; s.m[i] = Y - dn >= 0 ? s.m[j] : null; s.l[i] = Y - dn >= 0 ? s.l[j] : 2; }
  const fx = new Map(); for (const [i, c] of s.fixed) { if (Math.floor(i / W) + dn < H) fx.set(i + dn * W, c); } s.fixed = fx; };
const OWNED = [];
const own = (id, front, side, o = {}) => { const L3 = LIGHT3[id] || LIGHT3[o.base] || {}, f3 = front3d(front, L3), s3 = front3d(side, L3); K.own(id, o.flies ? f3 : settle(f3), o.flies ? s3 : settle(s3), o); OWNED.push(id);
  if (o.big && /^tw_/.test(id)) for (const v of ['front', 'side']) if (A.BIG_VIEWS[v][id]) A.BIG_VIEWS[v][id].fin = true; };

/* ---------- small parts ---------- */
/* the top half of an ellipse (a shell, a dome, a bell), closed along its middle row */
const dome = (s, cx, cy, rx, ry, m, a0 = Math.PI, a1 = 2 * Math.PI) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } s.poly(pts, m); };
/* a glowing eye: a coloured oval with a white-hot core */
const glow = (s, cx, cy, c, rx = .9, ry = 1.1) => { fe(s, cx, cy, rx, ry, c); fe(s, cx - rx * .25, cy - ry * .3, Math.max(.4, rx * .45), Math.max(.4, ry * .4), mix(c, '#ffffff', .7)); };
/* a five-step ramp for something that gives light: a deep ember, the colour, then white heat */
const hot = c => [mix(c, '#1a0806', .6), mix(c, '#2a1008', .3), c, mix(c, '#ffffff', .45), mix(c, '#ffffff', .85)];
/* a ragged hem from (x1, y) back to (x0, y): n tatters, alternately long and short, by the hash */
const rag = (x0, x1, y, n, d, seed = 1) => { const p = []; for (let i = 0; i <= n; i++) { const x = x1 + (x0 - x1) * i / n; p.push([x, y + (i % 2 ? -d * .5 : d * (.55 + .45 * hash(i + seed, seed * 3)))]); } return p; };
/* fixed sparks or specks scattered by the hash in a box (embers, stars, frost) */
const specks = (s, box, n, cols, seed = 1, r = .45) => { for (let i = 0; i < n; i++) { const x = box[0] + hash(i * 7 + seed, 3) * (box[2] - box[0]), y = box[1] + hash(i * 13 + seed, 5) * (box[3] - box[1]); fe(s, x, y, r, r, cols[i % cols.length]); } };
/* a zigzag bolt of lightning from a to b in k kinks, a fixed-colour stroke with a white core */
const bolt = (s, x0, y0, x1, y1, k, c, seed = 1, w = .55) => { let px = x0, py = y0; for (let i = 1; i <= k; i++) { const t = i / k, nx = x0 + (x1 - x0) * t + (i < k ? (hash(i, seed) - .5) * 5 : 0), ny = y0 + (y1 - y0) * t + (i < k ? (hash(seed, i) - .5) * 2 : 0);
  stroke(s, px, py, nx, ny, c, w); stroke(s, px, py, nx, ny, mix(c, '#ffffff', .7), w * .45); px = nx; py = ny; } };
/* a membrane or a fin between bone points (a polygon filled, its bones drawn over it as thin tubes) */
const web = (s, m, bone, pts, bones, r = .9) => { s.poly(pts, m); for (const b of bones) tube(s, b, r, r * .55, bone); };

/* a bundle, a limb or a neck lit as an upright cylinder, row by row (design rows y0 to y1): its lit edge, the brightest
   band a third of the way across, the core shadow down the right with a step of reflected light at the far edge; marks
   already painted on it (stripes, seams) keep their step up or down */
const cylAdd = (s, m, y0, y1) => { const W = s.W, KK = s.K || 1; for (let Y = Math.max(0, Math.floor(y0 * KK)); Y < Math.min(s.H, Math.ceil(y1 * KK)); Y++) for (let X = 0; X < W; X++) { if (s.m[Y * W + X] !== m || (X > 0 && s.m[Y * W + X - 1] === m)) continue;
  let n = 0; while (X + n < W && s.m[Y * W + X + n] === m) n++; for (let j = 0; j < n; j++) { const i = Y * W + X + j, f = n > 1 ? j / (n - 1) : .5, l = s.l[i]; if (!(l > 0)) continue;
    const c = f < .1 ? 3 : f < .4 ? (n >= 5 ? 4 : 3) : f < .62 ? 2 : f < .9 || n < 5 ? 1 : 2; s.l[i] = Math.max(1, Math.min(4, c + (l < 2 ? -1 : 0))); } } };
/* moonlight for the creatures that stay dark (the shade, the bat): on the dark stage they keep their form by the light
   that catches their edges. Fine pixels of the materials ms open to the top or left take a cool rim colour (one fine
   pixel), the band just under a top edge is a lit top plane (one step up), and the edges open to the bottom or right
   take a faint reflected light (dim, a mix of the rim and the body), so each volume turns instead of ending flat. */
const moonlit = (s, ms, rim, o = {}) => { const W = s.W, H = s.H, KK = s.K || 1, set = new Set(ms), g = (X, Y) => (X < 0 || Y < 0 || X >= W || Y >= H ? null : s.m[Y * W + X]);
  const band = Math.max(1, Math.round((o.top || 1.6) * KK)), lit = [], refl = [], up = [];
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X, b = s.m[i]; if (!set.has(b) || !(s.l[i] > 0) || s.fixed.has(i)) continue;
    if (g(X, Y - 1) == null || g(X - 1, Y) == null) lit.push(i);
    else if (g(X + 1, Y) == null || g(X, Y + 1) == null) refl.push(i);
    else for (let j = 2; j <= band + 1; j++) if (g(X, Y - j) == null) { up.push(i); break; } }
  for (const i of up) s.l[i] = Math.min(4, Math.max(s.l[i], 3));
  for (const i of lit) s.fixed.set(i, rim);
  if (o.refl !== false) { const rc = o.reflC || rim; for (const i of refl) { const b = s.m[i]; s.fixed.set(i, mix(s.mats[b][2], rc, .38)); } } };
/* a puppet's ball joints, limbs, hands and feet lit as solids: each joint a sphere (top-left highlight, core shadow,
   reflected rim) casting a short shadow onto the clay below it; each limb a cylinder about its own axis */
const puppetLight = (s, m) => { const P = s.pj; if (!P) return; const lx = -.5, ly = -.62, lz = .6;
  /* the next limb's tube was drawn over each elbow and knee: bring the joint back over the clay (never over a hand, a
     foot, the tunic or the head) */
  for (const [jx, jy, r] of P.joints) A.fineEach(s, jx - r - 1, jy - r - 1, jx + r + 1, jy + r + 1, (px, py, X, Y) => { const i = Y * s.W + X; if (s.m[i] !== m.clay || Math.hypot(px - jx, py - jy) > r) return;
    if (P.balls.some(([bx, by, rx, ry]) => Math.hypot((px - bx) / rx, (py - by) / ry) <= 1.05)) return; s.m[i] = m.joint; s.l[i] = 2; });
  const sphere = (nx, ny) => { const d = Math.hypot(nx, ny); if (d > .97) { nx *= .97 / d; ny *= .97 / d; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lam = nx * lx + ny * ly + nz * lz;
    let st = lam > .86 ? 4 : lam > .5 ? 3 : lam > .06 ? 2 : 1; if (st === 1 && d > .78 && nx * .6 + ny * .8 > .3) st = 2; return st; };
  grain(s, m.joint, (x, y, l, fx, fy) => { if (l === 0) return null; const px = fx + .5, py = fy + .5; let best = null, bd = 1e9;
    for (const j of P.joints) { const d = Math.hypot(px - j[0], py - j[1]) / j[2]; if (d < bd) { bd = d; best = j; } } return best ? sphere((px - best[0]) / best[2], (py - best[1]) / best[2]) : null; });
  grain(s, m.clay, (x, y, l, fx, fy) => { if (l === 0) return null; const px = fx + .5, py = fy + .5;
    for (const [jx, jy, r] of P.joints) { const d = Math.hypot(px - jx, py - jy); if (d >= r * 1.02 && d < r * 1.02 + .9 && py > jy + r * .25 && px > jx - r * .6) return 1; }
    let best = null, bd = 1e9; for (const b of P.balls) { const d = Math.hypot(px - b[0], (py - b[1]) * (b[2] / b[3])) - b[2]; if (d < bd) { bd = d; best = ['b', b]; } }
    for (const L of P.limbs) { const [[ax, ay], [bx, by], r] = L, dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (len * len))), cx = ax + dx * t, cy = ay + dy * t, e = Math.hypot(px - cx, py - cy) - r;
      if (e < bd) { bd = e; best = ['l', L, cx, cy]; } }
    if (!best) return null;
    if (best[0] === 'b') { const b = best[1]; return sphere((px - b[0]) / b[2], (py - b[1]) / b[3]); }
    const [, [[ax, ay], [bx, by], r], cx, cy] = best, len = Math.hypot(bx - ax, by - ay) || 1, qx = -(by - ay) / len, qy = (bx - ax) / len, u = Math.max(-1, Math.min(1, ((px - cx) * qx + (py - cy) * qy) / r));
    return sphere(qx * u, qy * u); }); };
/* a tunic's folds: ridges catching the light and valleys in shadow, fanning out from the shoulders to the hem over the
   cloth's own light (cx the middle, y0 the top, y1 the hem, n folds) */
const dressFolds = (s, m, cx, y0, y1, w0, w1, n) => grain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null; const px = fx + .5, py = fy + .5, t = Math.max(0, Math.min(1, (py - y0) / (y1 - y0)));
  if (t < .18) return null; const w = w0 + (w1 - w0) * t, ph = ((((px - cx) / w + .5) * n) % 1 + 1) % 1, k = Math.min(1, (t - .18) * 2.2);
  let st = l; if (ph < .22) st = l + 1; else if (ph > .55 && ph < .8) st = l - 1; if (k < .5 && st !== l) st = l + Math.sign(st - l) * (ph < .22 ? 1 : 0); if (py > y1 - .9) st = Math.min(st, l);
  return Math.max(1, Math.min(4, st)); });
const BROW = '#2a1820', MOUTH = '#1e1018', TOOTH = '#f4ecd8', WHITE = '#ffffff';

/* ================================ CAVE BAT ================================ */
/* a cave bat hovering on spread wings: membranes stretched between the long finger bones, a furry body, tall ears with
   pink insides, a pig nose, red eyes and two fangs */
const BAT = { fur: '#5e4c66', mem: '#46384e', bone: '#8a7894', inner: '#c88a98', nose: '#d89aa8', eye: '#ff4a3a', foot: '#3a2e40' };
const batM = (s, c) => mats(s, { fur: [c.fur, { lo: .38 }], head: [c.fur, { lo: .38 }], mem: c.mem, memF: mix(c.mem, '#140c1c', .35), bone: c.bone, boneF: mix(c.bone, '#140c1c', .35), inner: c.inner, nose: c.nose, foot: c.foot });
const batWing = (s, m, d, sx, sy, k = 1, far) => { const X = v => sx + d * v * k, Y = v => sy + v * k, mem = far ? m.memF : m.mem, bone = far ? m.boneF : m.bone;
  const wr = [X(17), Y(-11)], t1 = [X(30), Y(-4)], t2 = [X(28), Y(9)], t3 = [X(19), Y(13)];
  web(s, mem, bone, [[X(0), Y(0)], [X(8), Y(-8)], wr, [X(29), Y(-9)], t1, [X(26), Y(1)], t2, [X(22), Y(7)], t3, [X(13), Y(8)], [X(3), Y(9)]],
    [[[X(0), Y(0)], [X(8), Y(-8)], wr], [wr, t1], [wr, t2], [wr, t3]], 1.05 * k);
  grain(s, mem, (x, y, l, fx, fy) => (l > 1 && Math.hypot(fx - wr[0], fy - wr[1]) > 14 * k ? 1 : null));
  fe(s, wr[0], wr[1] - 1.4 * k, .7, .7, '#e8dce8'); };
/* the bat by moonlight: a cool rim on its fur, head and ears, the top of its head and shoulders lit, a faint reflected
   light under it, the ears' pink insides lit at the top, and each finger bone catching the light along its upper edge */
const batMoon = (s, m, c) => { const rim = mix(c.fur, '#b8b4f0', .55);
  grain(s, m.inner, (x, y, l, fx, fy) => (l > 0 && fy < 18 ? 3 : null));
  const W = s.W; for (const b of [m.bone, m.boneF]) for (let i = W; i < s.m.length; i++) if (s.m[i] === b && s.l[i] > 0 && s.m[i - W] !== b) s.l[i] = b === m.bone ? 4 : 3;
  moonlit(s, [m.fur, m.head, m.inner], rim, { top: 1.8, reflC: mix(c.fur, '#7a8ad0', .5) }); moonlit(s, [m.mem], mix(c.mem, '#a8a4e0', .45), { top: 1, refl: false }); };
const batF = c => s => { const m = batM(s, c);
  batWing(s, m, -1, 27, 31, .88); batWing(s, m, 1, 37, 31, .88);
  tube(s, [[29, 42], [28.5, 47]], 1.2, .9, m.foot); tube(s, [[35, 42], [35.5, 47]], 1.2, .9, m.foot);
  s.ell(32, 36, 7.4, 8.4, m.fur); soft(s, m.fur, 30, 33, 9, 10, { max: 3 });
  s.poly([[25.5, 24], [22.6, 9.6], [30, 20]], m.head); s.poly([[38.5, 24], [41.4, 9.6], [34, 20]], m.head);
  s.poly([[26, 21.6], [24.4, 13.4], [28.4, 19.6]], m.inner); s.poly([[38, 21.6], [39.6, 13.4], [35.6, 19.6]], m.inner);
  s.ell(32, 25, 7.2, 6.2, m.head); soft(s, m.head, 30, 22, 8, 8); contact(s, m.head, m.fur, 1);
  fur(s, m.fur, 1, [24, 30, 40, 44], .9, 3); fur(s, m.head, 4, [26, 19, 38, 24], .6, 5);
  s.ell(32, 28.4, 2.4, 1.7, m.nose, { flat: 3 });
  batMoon(s, m, c);
  s.outline();
  fe(s, 31.1, 28.4, .45, .55, '#5a2a34'); fe(s, 32.9, 28.4, .45, .55, '#5a2a34');
  glow(s, 28.6, 24.6, c.eye, .95, 1.05); glow(s, 35.4, 24.6, c.eye, .95, 1.05);
  stroke(s, 29.6, 30.4, 34.4, 30.4, MOUTH, .4); stroke(s, 30.2, 30.5, 30.4, 32.2, TOOTH, .42); stroke(s, 33.8, 30.5, 33.6, 32.2, TOOTH, .42);
  for (const x of [27.6, 29.4, 34.6, 36.4]) stroke(s, x, 47.4, x, 48.6, '#d8d0c0', .35); };
const batS = c => s => { const m = batM(s, c);
  batWing(s, m, -1, 30, 38, .95, true);
  tube(s, [[24, 40], [20, 44]], 1.1, .8, m.foot); tube(s, [[26, 41], [23, 46]], 1.1, .8, m.foot);
  s.ell(30, 36, 9, 6.6, m.fur); soft(s, m.fur, 29, 33, 10, 8, { max: 3 });
  s.poly([[38.6, 27], [35.6, 12.4], [42, 24]], m.head); s.poly([[39, 24], [37.2, 16], [40.8, 22.6]], m.inner);
  s.ell(42, 30, 6.4, 5.4, m.head); s.ell(47, 31.6, 3.2, 2.6, m.head); soft(s, m.head, 41, 28, 8, 7); contact(s, m.head, m.fur, 1);
  s.ell(49.4, 31, 1.6, 1.7, m.nose, { flat: 3 });
  fur(s, m.fur, 1, [21, 30, 39, 42], .9, 3);
  batWing(s, m, -1, 32, 32, 1.05);
  batMoon(s, m, c);
  s.outline();
  fe(s, 50.2, 30.8, .4, .5, '#5a2a34');
  glow(s, 44.2, 28.4, c.eye, .95, 1.05);
  stroke(s, 45, 33.6, 49.4, 33.2, MOUTH, .4); stroke(s, 48.4, 33.3, 48.6, 35.2, TOOTH, .42);
  for (const [x, y] of [[19.6, 44.6], [22.4, 46.6]]) stroke(s, x, y, x - .8, y + 1, '#d8d0c0', .35); };

/* ================================ BOGSNAPPER ================================ */
/* a snapping turtle of the fen: a high shell with three knobbled keels, moss and a hanging weed on its back, a heavy
   head with a hooked beak and small yellow eyes, thick scaled legs with claws, a saw-toothed tail */
const SNAP = { shell: '#4a6436', keel: '#5a7442', moss: '#7aa04a', skin: '#6a7448', beak: '#4e4636', rim: '#8a8a52', eye: '#e8d040', weed: '#4a7a3a' };
const snapM = (s, c) => mats(s, { shell: [c.shell, { lo: .4 }], keel: c.keel, moss: c.moss, skin: [c.skin, { lo: .38 }], skinF: mix(c.skin, '#1a1a10', .35), beak: c.beak, rim: c.rim, weed: c.weed });
const snapF = c => s => { const m = snapM(s, c);
  for (const [a, b] of [[[17, 50], [10, 58]], [[47, 50], [54, 58]]]) { tube(s, [a, b], 4, 3.2, m.skin); s.ell(b[0], 58.6, 4.2, 2, m.skin); }
  dome(s, 32, 49, 23, 20, m.shell); s.ell(32, 49.4, 23, 3, m.rim); relight(s, m.shell, 26, 36, 26, 20, { max: 3 });
  for (const x of [22, 32, 42]) { s.ell(x, 33 + Math.abs(x - 32) * .25, 2.6, 4, m.keel); }
  relight(s, m.keel, 26, 28, 20, 12);
  paint(s, m.shell, m.shell, 1, (px, py) => { const d = Math.abs(px - 32); return Math.abs(py - (38 + d * .1)) < .5 || (Math.abs(px - 27) < .45 && py > 38) || (Math.abs(px - 37) < .45 && py > 38) || Math.abs(py - (44 + d * .06)) < .45; }, [9, 29, 55, 49]);
  for (const [x, y, r] of [[26, 31.5, 3.6], [38, 32.4, 3], [32, 29.5, 2.4]]) s.ell(x, y, r, r * .55, m.moss);
  fur(s, m.moss, 1, [22, 28, 42, 34], 1, 4);
  tube(s, [[44, 34], [46, 40], [45, 46]], 1, .6, m.weed);
  for (const [a, b] of [[[21, 51], [19, 57]], [[43, 51], [45, 57]]]) { tube(s, [a, b], 4.6, 3.8, m.skin); s.ell(b[0], 58.4, 5, 2.2, m.skin); }
  grain(s, m.skin, (x, y, l, fx, fy) => ((Math.floor(fx * 1.2) + Math.floor(fy * 1.2)) % 3 === 0 && l > 1 ? l - 1 : null));
  s.ell(32, 50, 8.4, 6.4, m.skin); soft(s, m.skin, 30, 47, 9, 8);
  s.poly([[27, 51.5], [37, 51.5], [35.4, 55.6], [32, 58.4], [28.6, 55.6]], m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, 27.6, 52.4, 36.4, 52.4, '#1e1a10', .4); stroke(s, 32, 52.4, 32, 57.6, '#2a261a', .3);
  eye(s, 27.6, 47.6, { rx: .9, ry: .9, iris: c.eye }); eye(s, 36.4, 47.6, { rx: .9, ry: .9, iris: c.eye });
  stroke(s, 25.8, 45.8, 29.4, 46.6, BROW, .45); stroke(s, 38.2, 45.8, 34.6, 46.6, BROW, .45);
  for (const x of [17.4, 19, 20.6, 43.4, 45, 46.6]) stroke(s, x, 60, x + (x > 32 ? .4 : -.4), 61, '#e8dcc0', .35); };
const snapS = c => s => { const m = snapM(s, c);
  tube(s, [[18, 50], [16, 57]], 3.4, 3, m.skinF); tube(s, [[40, 50], [43, 57]], 3.4, 3, m.skinF);
  tube(s, [[13, 50], [6, 52], [1, 56]], 3, .8, m.skin); for (const x of [4, 7, 10]) s.poly([[x - 1.4, 51.6 - (10 - x) * .1], [x, 48.6], [x + 1.4, 51.4]], m.skin);
  dome(s, 28, 51, 20, 19, m.shell); s.ell(28, 51, 20.4, 2.6, m.rim); relight(s, m.shell, 22, 38, 24, 18, { max: 3 });
  for (const [x, y] of [[16, 37], [27, 33], [38, 36]]) s.ell(x, y, 3.6, 2.6, m.keel);
  relight(s, m.keel, 22, 30, 22, 12);
  paint(s, m.shell, m.shell, 1, (px, py) => Math.abs(py - 42) < .45 || [19, 28, 37].some(x => Math.abs(px - x - (py - 42) * .15) < .45 && py > 42), [8, 32, 48, 51]);
  for (const [x, y, r] of [[22, 34, 3.6], [33, 34, 3], [12, 39, 2.4]]) s.ell(x, y, r, r * .55, m.moss);
  fur(s, m.moss, 1, [9, 30, 38, 37], 1, 6);
  tube(s, [[30, 33], [31, 39], [29.6, 44]], 1, .6, m.weed);
  tube(s, [[44, 48], [50, 45], [54, 45]], 4.4, 4, m.skin);
  s.ell(55, 45, 6, 4.8, m.skin); soft(s, m.skin, 53, 43, 7, 6);
  s.poly([[57, 45.6], [62.6, 45.4], [63, 48.2], [61.4, 50.6], [60, 48.4], [57, 48.8]], m.beak); s.edges(m.beak);
  tube(s, [[24, 50], [22, 57]], 4.2, 3.6, m.skin); s.ell(21.4, 58.4, 4.6, 2.1, m.skin);
  tube(s, [[44, 50], [47, 57]], 4.2, 3.6, m.skin); s.ell(48, 58.4, 4.8, 2.1, m.skin);
  grain(s, m.skin, (x, y, l, fx, fy) => ((Math.floor(fx * 1.2) + Math.floor(fy * 1.2)) % 3 === 0 && l > 1 ? l - 1 : null));
  s.outline();
  stroke(s, 56, 48.4, 61.6, 48.2, '#1e1a10', .4);
  eye(s, 56.4, 43.4, { rx: .9, ry: .9, iris: c.eye }); stroke(s, 54.4, 41.8, 58.4, 42.4, BROW, .45);
  for (const x of [23.6, 25.2, 49.6, 51.2]) stroke(s, x, 60, x + .6, 61, '#e8dcc0', .35); };

/* ================================ FEN WRAITH ================================ */
/* a hooded spirit drifting over the fen: a pointed hood round a dark face with two cold eyes, a long cloak tattering
   into mist, one bony hand reaching and the other holding out a marsh lantern on its chain */
const WRAITH = { cloak: '#6c5c9e', inner: '#1c1630', bone: '#c4bcd0', eye: '#c8f4ff', lamp: '#e8f070', metal: '#5a5248', mist: '#a8a0c8' };
const wrM = (s, c) => mats(s, { cloak: [c.cloak, { hi: .34, gl: .6 }], cloakD: mix(c.cloak, '#140c24', .38), inner: [c.inner, '#2a2240', '#342a4c', '#3c3256', '#463a60'], bone: [c.bone, { lo: .36 }], metal: c.metal, lamp: hot(c.lamp) });
const lantern = (s, m, x, y, c) => { stroke(s, x, y - 7, x, y - 4, '#3a3430', .3); s.rect(x - 2.6, y - 4, 5.2, 1.4, m.metal); s.rect(x - 2.6, y + 3.6, 5.2, 1.4, m.metal);
  s.ell(x, y + .4, 2.4, 3.6, m.lamp, { flat: 3 }); s.line(x - 2.4, y - 3, x - 2.4, y + 4, m.metal, 1); s.line(x + 2.4, y - 3, x + 2.4, y + 4, m.metal, 1); return () => { fe(s, x, y + .6, 1, 1.8, WHITE); fe(s, x, y - 7.6, .7, .7, c.lamp); }; };
const wraithF = c => s => { const m = wrM(s, c);
  s.poly([[22, 22], [42, 22], [47, 36], [50, 50], ...rag(14, 50, 52, 9, 6, 2), [14, 50], [17, 36]], m.cloakD); s.edges(m.cloakD);
  s.poly([[24, 24], [40, 24], [43, 40], [44, 50], ...rag(20, 44, 51, 6, 4, 5), [20, 50], [21, 40]], m.cloak); relight(s, m.cloak, 28, 26, 22, 30, { max: 3 });
  bars(s, m.cloak, m.cloak, 1, 1, .12, 5.2, .8, [21, 30, 44, 50]);
  tube(s, [[41, 30], [47, 33], [51, 38]], 2.2, 1.6, m.cloak); tube(s, [[50, 38], [52, 40]], 1.2, 1, m.bone);
  const lit = lantern(s, m, 53, 45, c);
  tube(s, [[23, 30], [18, 37], [17, 43]], 2.2, 1.6, m.cloak); for (const d of [-1.6, 0, 1.6]) tube(s, [[17, 43], [17 + d, 47.6]], .7, .45, m.bone);
  s.poly([[32, 4], [42, 17], [43, 27], [32, 31], [21, 27], [22, 17]], m.cloak); relight(s, m.cloak, 28, 12, 18, 24, { max: 3 });
  s.ell(32, 21, 6, 7, m.inner, { flat: 1 }); s.edges(m.cloak);
  s.outline();
  glow(s, 29.4, 21, c.eye, 1, 1.2); glow(s, 34.6, 21, c.eye, 1, 1.2); stroke(s, 30, 25.6, 34, 25.6, '#0e0a18', .4);
  lit(); specks(s, [14, 52, 50, 60], 9, [c.mist, mix(c.mist, '#ffffff', .4)], 3, .5); };
const wraithS = c => s => { const m = wrM(s, c);
  s.poly([[24, 22], [36, 22], [42, 36], [42, 48], [30, 50], [18, 54], [10, 57], [12, 52], [6, 53], [10, 47], [4, 46], [12, 40], [16, 30]], m.cloakD); s.edges(m.cloakD);
  s.poly([[26, 24], [38, 24], [40, 38], [40, 48], [32, 49], [24, 52], [18, 51], [20, 44], [16, 42], [22, 34]], m.cloak); relight(s, m.cloak, 30, 26, 20, 28, { max: 3 });
  bars(s, m.cloak, m.cloak, 1, 1, .3, 5.2, .8, [16, 30, 42, 52]);
  tube(s, [[36, 30], [44, 32], [50, 34]], 2.2, 1.6, m.cloak); tube(s, [[50, 34], [53, 35]], 1.2, 1, m.bone);
  const lit = lantern(s, m, 55, 42, c);
  s.poly([[28, 4], [40, 16], [42, 27], [34, 31], [24, 28], [22, 16]], m.cloak); relight(s, m.cloak, 28, 12, 18, 24, { max: 3 });
  s.ell(37.4, 20.6, 4, 6.4, m.inner, { flat: 1 }); s.edges(m.cloak);
  s.outline();
  glow(s, 38.6, 20.4, c.eye, 1, 1.2); lit(); specks(s, [4, 46, 40, 60], 9, [c.mist, mix(c.mist, '#ffffff', .4)], 5, .5); };

/* ================================ HOLLOW SHADE ================================ */
/* a patch of dark that stands up: a smoky head with wide hollow eyes and a small round humming mouth, hunched
   shoulders, long arms ending in thin claws, the body thinning into a twist of smoke; smoke curls off its crown */
const SHADE = { dark: '#2c2440', smoke: '#4a3a6a', eye: '#e6dcff', wisp: '#6a5a8a' };
const shM = (s, c) => { const dk = [mix(c.dark, '#000000', .45), mix(c.dark, '#000000', .2), c.dark, mix(c.dark, c.smoke, .65), c.smoke];
  return mats(s, { dark: dk, head: dk.slice(), arm: dk.slice(), smoke: [mix(c.smoke, '#000000', .35), mix(c.smoke, c.dark, .5), c.smoke, mix(c.smoke, '#ffffff', .2), mix(c.smoke, '#ffffff', .35)], wisp: c.wisp }); };
const curl = (s, m, x, y, d, k = 1) => tube(s, [[x, y], [x + d * 2 * k, y - 3 * k], [x - d * .5 * k, y - 6 * k], [x + d * 1.5 * k, y - 9 * k]], 1.2 * k, .4, m);
const wisps = (s, m, list) => { for (const pts of list) tube(s, pts, .55, .3, m); };
/* the shade by moonlight: a muted blue-violet rim along its top-left edges, the crown and shoulders a lit top plane, a
   faint reflected light along the edges turned away; it stays a patch of dark */
const shadeMoon = (s, m, c) => moonlit(s, [m.dark, m.head, m.arm], mix(c.dark, '#9c94e0', .5), { top: 2, reflC: mix(c.dark, '#6a7ac0', .45) });
const shadeF = c => s => { const m = shM(s, c);
  curl(s, m.wisp, 28, 11, -1); curl(s, m.wisp, 33, 9, 1, 1.2); curl(s, m.wisp, 37, 12, 1, .8);
  s.poly([[20, 27], [44, 27], [43, 36], [39, 44], [35, 50], [37, 54], [43, 56], [38, 59], [31, 57], [29, 50], [25, 42], [21, 36]], m.dark);
  tube(s, [[22, 28], [16, 37], [14, 46]], 3, 1.8, m.dark); tube(s, [[42, 28], [48, 37], [50, 46]], 3, 1.8, m.dark);
  for (const d of [-2, 0, 2]) { tube(s, [[14, 46], [14 + d * .9, 51]], .7, .35, m.dark); tube(s, [[50, 46], [50 + d * .9, 51]], .7, .35, m.dark); }
  relight(s, m.dark, 26, 26, 24, 34, { max: 3 });
  wisps(s, m.smoke, [[[25, 31], [29, 36], [27, 42]], [[38, 30], [36, 36], [38, 41]], [[32, 44], [33, 50], [37, 55]], [[17, 38], [16, 43]], [[47, 38], [48, 43]]]);
  s.ell(32, 19, 8.6, 9.2, m.head); soft(s, m.head, 29, 16, 10, 11, { max: 3 }); contact(s, m.head, m.dark, 0);
  shadeMoon(s, m, c);
  s.outline();
  fe(s, 28.6, 18.4, 2, 2.6, c.eye); fe(s, 35.4, 18.4, 2, 2.6, c.eye); fe(s, 28.2, 17.6, .8, 1, WHITE); fe(s, 35, 17.6, .8, 1, WHITE);
  fe(s, 32, 24, 1.1, 1.3, '#0a0812'); specks(s, [16, 4, 48, 30], 6, [mix(c.eye, c.dark, .5)], 2, .4); };
const shadeS = c => s => { const m = shM(s, c);
  curl(s, m.wisp, 32, 10, -1, 1.1); curl(s, m.wisp, 37, 11, 1, .8);
  s.poly([[24, 27], [41, 26], [44, 35], [40, 43], [33, 49], [26, 54], [18, 57], [12, 55], [17, 53], [20, 49], [23, 44], [22, 36]], m.dark);
  tube(s, [[28, 30], [24, 38], [27, 45]], 2.6, 1.6, m.smoke);
  relight(s, m.dark, 30, 26, 24, 34, { max: 3 });
  tube(s, [[38, 28], [45, 36], [48, 45]], 3, 1.8, m.arm); for (const d of [-2, 0, 2]) tube(s, [[48, 45], [48 + d * .9, 50]], .7, .35, m.arm);
  relight(s, m.arm, 40, 28, 10, 18, { max: 3 }); contact(s, m.arm, m.dark, 0);
  wisps(s, m.smoke, [[[34, 32], [32, 38], [29, 44]], [[28, 48], [22, 53], [16, 55]], [[44, 35], [46.6, 41]]]);
  s.ell(39, 19, 8, 8.6, m.head); s.ell(44.4, 21.6, 3.4, 3.2, m.head); soft(s, m.head, 37, 16, 10, 11, { max: 3 }); contact(s, m.head, m.dark, 0);
  shadeMoon(s, m, c);
  s.outline();
  fe(s, 43.4, 18.4, 2, 2.6, c.eye); fe(s, 43, 17.6, .8, 1, WHITE); fe(s, 47, 23.4, .9, 1.2, '#0a0812'); specks(s, [16, 4, 52, 30], 6, [mix(c.eye, c.dark, .5)], 4, .4); };

/* ================================ KELP LANTERN ================================ */
/* a spirit of the kelp beds: a round float for a head with sleepy eyes, a stalk arching over it to a glowing lure,
   long fronds with midribs hanging to a holdfast of roots */
const KELP = { kelp: '#3f7a52', frond: '#5c9d78', rib: '#a8c86a', lure: '#f0d870', root: '#4a5a34', eye: '#1e2a1e' };
const kelpM = (s, c) => mats(s, { kelp: [c.kelp, { hi: .36, gl: .65 }], frond: [c.frond, { lo: .36 }], frondF: mix(c.frond, '#0a1a14', .35), rib: c.rib, lure: hot(c.lure), root: c.root });
const frond = (s, m, pts, w) => { tube(s, pts, w, w * .45, m); };
const kelpF = c => s => { const m = kelpM(s, c);
  for (const [x, d] of [[22, -1], [42, 1]]) frond(s, m.frondF, [[x, 26], [x + d * 4, 36], [x + d * 2, 46], [x + d * 6, 56]], 3.2);
  for (const [x, d] of [[26, -1], [32, 1], [38, 1]]) frond(s, m.frond, [[x, 28], [x + d * 2.6, 38], [x - d * 1.6, 48], [x + d * 1.4, 57]], 3.4);
  paint(s, m.frond, m.rib, 2, (px, py) => [26, 32, 38].some((x, i) => { const d = i ? 1 : -1, t = (py - 28) / 29; return Math.abs(px - (x + d * 2.6 * Math.sin(t * 3.3) + (t > .7 ? d * 1.4 * (t - .7) * 3 : 0))) < .45; }), [18, 30, 46, 57]);
  relight(s, m.frond, 30, 30, 18, 30, { max: 3 });
  for (const d of [-4, -1.4, 1.4, 4]) tube(s, [[32 + d * .6, 55], [32 + d * 2, 59]], 1, .6, m.root);
  tube(s, [[32, 13], [35, 5], [42, 3], [46, 7]], 1.2, .9, m.kelp); stroke(s, 46, 7, 46, 9.4, '#2a3a22', .35);
  s.ell(32, 21, 10.4, 9, m.kelp); soft(s, m.kelp, 29, 17, 12, 11);
  scallops(s, m.kelp, m.kelp, 1, [22, 24, 42, 30], 4, 3, 1.3, .4);
  s.ell(46, 12.4, 2.8, 3, m.lure, { flat: 3 });
  s.outline();
  fe(s, 46, 12.4, 1.4, 1.6, WHITE);
  stroke(s, 26.4, 21.6, 29.4, 21.6, c.eye, .5); stroke(s, 34.6, 21.6, 37.6, 21.6, c.eye, .5); eye(s, 28, 22.6, { rx: .9, ry: .8 }); eye(s, 36, 22.6, { rx: .9, ry: .8 });
  stroke(s, 30.4, 26, 33.6, 26, MOUTH, .4); specks(s, [16, 30, 48, 50], 5, ['#d8f0e0', '#b8e0c8'], 7, .5); };
const kelpS = c => s => { const m = kelpM(s, c);
  frond(s, m.frondF, [[24, 26], [16, 34], [12, 44], [6, 54]], 3.2); frond(s, m.frondF, [[28, 28], [24, 40], [18, 50], [16, 57]], 3);
  for (const [x, k] of [[30, 1], [34, .8]]) frond(s, m.frond, [[x, 28], [x - 4 * k, 38], [x - 3 * k, 48], [x - 7 * k, 57]], 3.4);
  paint(s, m.frond, m.rib, 2, (px, py) => { const t = (py - 28) / 29; return [30, 34].some((x, i) => { const k = i ? .8 : 1; return Math.abs(px - (x - k * (4 * Math.min(1, t * 3.4) + (t > .3 ? -1 * (t - .3) * 3 : 0) + (t > .68 ? 4 * (t - .68) * 3.1 : 0)))) < .45; }); }, [18, 30, 40, 57]);
  relight(s, m.frond, 28, 30, 18, 30, { max: 3 });
  for (const d of [-3, -1, 1, 3]) tube(s, [[28 + d * .5, 55], [28 + d * 2, 59]], 1, .6, m.root);
  tube(s, [[34, 13], [42, 6], [50, 6], [54, 12]], 1.2, .9, m.kelp); stroke(s, 54, 12, 54.4, 14.4, '#2a3a22', .35);
  s.ell(32, 21, 10, 9, m.kelp); soft(s, m.kelp, 30, 17, 12, 11);
  scallops(s, m.kelp, m.kelp, 1, [22, 24, 42, 30], 4, 3, 1.3, .4);
  s.ell(54.4, 17.4, 2.8, 3, m.lure, { flat: 3 });
  s.outline();
  fe(s, 54.4, 17.4, 1.4, 1.6, WHITE);
  stroke(s, 36.4, 21.4, 39.6, 21.4, c.eye, .5); eye(s, 38.2, 22.4, { rx: .9, ry: .8 }); stroke(s, 38.6, 26, 41.4, 25.4, MOUTH, .4); specks(s, [6, 30, 40, 50], 5, ['#d8f0e0', '#b8e0c8'], 9, .5); };

/* ================================ SNOWCOIL ================================ */
/* a frost serpent coiled on the snow: three coils, the neck rising in an S with a banded pale belly, a fan of icicle
   spines behind the head, deep blue eyes and a forked tongue, frost glittering on its scales */
const COIL = { scale: '#b2d7d9', belly: '#eef8f4', ice: '#8ac8e8', eye: '#2a5aa0', tongue: '#5a7ab8' };
const coilM = (s, c) => mats(s, { scale: [c.scale, { lo: .4, cool: '#3a5a8a' }], neck: [c.scale, { lo: .4, cool: '#3a5a8a' }], head: [c.scale, { lo: .4, cool: '#3a5a8a' }], scaleF: [mix(c.scale, '#2a3a5a', .25), { lo: .4 }], belly: [c.belly, { lo: .3 }], ice: [c.ice, { hi: .5, gl: .85 }] });
/* one turn of the coil: half a ring, a rope lit as a cylinder */
const ring = (s, m, cx, cy, rx, ry, r, a0 = 0, a1 = Math.PI) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } tube(s, pts, r, r, m); };
const coilScales = (s, ms, box) => { for (const mm of ms) scallops(s, mm, mm, 1, box, 3.4, 2.6, 1.1, .35); };
const coilF = c => s => { const m = coilM(s, c);
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (.15 + i * .117); tube(s, [[32 + Math.cos(a) * 4, 21 + Math.sin(a) * 3], [32 + Math.cos(a) * 13, 21 + Math.sin(a) * 12]], 1.6, .4, m.ice); }
  ring(s, m.scaleF, 32, 52, 13, 3.2, 3.6, Math.PI, 2 * Math.PI); ring(s, m.scale, 32, 52, 13, 3.2, 3.8);
  ring(s, m.scaleF, 31, 46, 10, 2.6, 3.2, Math.PI, 2 * Math.PI); ring(s, m.scale, 31, 46, 10, 2.6, 3.4);
  contact(s, m.scale, m.scaleF, 1);
  tube(s, [[34, 44], [37, 35], [30, 29], [32, 24]], 4.2, 3.4, m.neck);
  tube(s, [[34, 44], [37, 35], [30, 29], [32, 24]], 2, 1.5, m.belly); paint(s, m.belly, m.belly, 1, (px, py) => py % 2.4 < .55, [26, 24, 40, 45]);
  relight(s, m.scale, 28, 44, 18, 10, { max: 3 }); relight(s, m.neck, 30, 30, 10, 16, { max: 3 }); contact(s, m.neck, m.scale, 1);
  s.ell(32, 20, 6.2, 5, m.head); s.poly([[27, 21], [37, 21], [34, 26], [30, 26]], m.head); soft(s, m.head, 30, 18, 7, 7);
  coilScales(s, [m.scale, m.scaleF, m.neck], [14, 28, 50, 60]);
  s.outline();
  stroke(s, 32, 26, 32, 28.4, c.tongue, .35); stroke(s, 32, 28.4, 31, 29.6, c.tongue, .3); stroke(s, 32, 28.4, 33, 29.6, c.tongue, .3);
  eye(s, 29.4, 20.4, { rx: .9, ry: 1.1, iris: c.eye }); eye(s, 34.6, 20.4, { rx: .9, ry: 1.1, iris: c.eye });
  specks(s, [14, 14, 50, 58], 10, ['#ffffff', '#dff4ff'], 11, .45); };
const coilS = c => s => { const m = coilM(s, c);
  for (let i = 0; i < 6; i++) { const a = Math.PI * (.55 + i * .13); tube(s, [[42 + Math.cos(a) * 3, 20 + Math.sin(a) * 3 - 4], [42 + Math.cos(a) * 13, 20 + Math.sin(a) * 11 - 6]], 1.6, .4, m.ice); }
  ring(s, m.scaleF, 26, 52, 15, 3.4, 3.6, Math.PI, 2 * Math.PI); ring(s, m.scale, 26, 52, 15, 3.4, 3.8);
  ring(s, m.scaleF, 25, 46, 11, 2.6, 3.2, Math.PI, 2 * Math.PI); ring(s, m.scale, 25, 46, 11, 2.6, 3.4);
  tube(s, [[41, 52], [47, 54], [52, 52], [55, 49]], 3, 1, m.scale);
  contact(s, m.scale, m.scaleF, 1);
  tube(s, [[30, 44], [36, 37], [36, 28], [42, 22]], 4.2, 3.4, m.neck);
  tube(s, [[32.4, 44], [38.4, 37], [38.4, 28], [44, 23.6]], 1.8, 1.3, m.belly); paint(s, m.belly, m.belly, 1, (px, py) => py % 2.4 < .55, [30, 22, 46, 45]);
  relight(s, m.scale, 24, 44, 20, 10, { max: 3 }); relight(s, m.neck, 34, 30, 10, 16, { max: 3 }); contact(s, m.neck, m.scale, 1);
  s.ell(45, 20, 5.6, 4.6, m.head); s.poly([[45, 17], [53.6, 19.4], [53, 22.6], [45, 24]], m.head); soft(s, m.head, 44, 18, 7, 6);
  coilScales(s, [m.scale, m.scaleF, m.neck], [6, 20, 56, 60]);
  s.outline();
  stroke(s, 53.4, 21.6, 56.4, 21.6, c.tongue, .35); stroke(s, 56.4, 21.6, 57.6, 20.8, c.tongue, .3); stroke(s, 56.4, 21.6, 57.6, 22.4, c.tongue, .3); stroke(s, 48, 22.4, 53, 21.6, '#3a5a7a', .3);
  eye(s, 48.2, 19.2, { rx: .9, ry: 1.1, iris: c.eye });
  specks(s, [6, 14, 50, 58], 10, ['#ffffff', '#dff4ff'], 13, .45); };

/* ================================ CAIRN MIMIC ================================ */
/* a cairn that walks: four stacked stones (moss on the top ones), a jagged stone-toothed mouth glowing between the
   two lowest, two ember eyes in the crack, and crab legs of jointed grey stone underneath */
const CAIRN = { stone: '#85857c', stone2: '#9c9888', leg: '#5c5a54', moss: '#6a8a4a', glow: '#ffb04a' };
const cairnM = (s, c) => mats(s, { s1: [c.stone, { lo: .4 }], s2: [c.stone2, { lo: .4 }], s3: [c.stone, { lo: .4 }], s4: [c.stone2, { lo: .4 }], leg: [c.leg, { lo: .4 }], legF: [mix(c.leg, '#1a1820', .4), { lo: .4 }], moss: c.moss, mouth: hot(c.glow) });
/* a crab's walking leg: up from the body to a raised knee, then down to a pointed foot */
const crabLeg = (s, m, x, y, d, k, far) => { const kx = x + d * 11 * k, kfoot = x + d * 13.5 * k; tube(s, [[x, y], [kx, y - 6], [kfoot, 59]], 1.7, .6, far ? m.legF : m.leg); };
const stones = (s, m, xs) => { const [a, b, c2, d] = xs;
  s.ell(a[0], a[1], 15, 7, m.s1); soft(s, m.s1, a[0] - 4, a[1] - 4, 17, 10);
  s.ell(b[0], b[1], 11, 6, m.s2); soft(s, m.s2, b[0] - 3, b[1] - 3, 13, 8); contact(s, m.s2, m.s1, 0);
  s.ell(c2[0], c2[1], 7.6, 4.8, m.s3); soft(s, m.s3, c2[0] - 2.4, c2[1] - 2.6, 9, 6); contact(s, m.s3, m.s2, 0);
  s.ell(d[0], d[1], 4, 2.8, m.s4); soft(s, m.s4, d[0] - 1, d[1] - 1.2, 5, 4); contact(s, m.s4, m.s3, 0);
  for (const mm of [m.s1, m.s2, m.s3, m.s4]) grain(s, mm, (x, y, l, fx, fy) => (hash(Math.floor(fx * 1.4), Math.floor(fy * 1.4) + mm) < .1 && l > 1 && l < 4 ? l - 1 : null)); };
const cairnF = c => s => { const m = cairnM(s, c);
  for (const k of [1.35, .95]) { crabLeg(s, m, 24, 45, -1, k, true); crabLeg(s, m, 40, 45, 1, k, true); }
  stones(s, m, [[32, 41.6], [31, 29], [33.4, 20.6], [32, 14.2]]);
  s.ell(32, 35.6, 10.4, 2.6, m.mouth, { flat: 2 });
  for (const [x, y, r] of [[27, 24.6, 3.4], [36, 17.4, 2.6], [40, 27.4, 2]]) s.ell(x, y, r, r * .5, m.moss);
  for (const k of [1.15, .75]) { crabLeg(s, m, 25, 46, -1, k); crabLeg(s, m, 39, 46, 1, k); }
  s.outline();
  for (let i = 0; i < 7; i++) { const x = 23.4 + i * 2.85; stroke(s, x, 34.4, x + 1.4, 36.4, '#5a5650', .55); stroke(s, x + 1.4, 36.4, x + 2.85, 34.4, '#5a5650', .55); }
  glow(s, 27.2, 31.4, c.glow, 1, .8); glow(s, 36.8, 31.4, c.glow, 1, .8); };
const cairnS = c => s => { const m = cairnM(s, c);
  for (const k of [1.3, .85]) { crabLeg(s, m, 25, 45, -1, k, true); crabLeg(s, m, 35, 45, 1, k, true); }
  stones(s, m, [[30, 41.6], [28, 29], [29.4, 20.6], [27.6, 14.2]]);
  s.poly([[36, 35], [45, 34.4], [46, 37], [36, 37.2]], m.mouth);
  for (const [x, y, r] of [[22, 24.6, 3.4], [30, 17, 2.6], [36, 27.4, 2]]) s.ell(x, y, r, r * .5, m.moss);
  for (const k of [1.2, .75]) { crabLeg(s, m, 27, 46, -1, k); crabLeg(s, m, 35, 46, 1, k); }
  s.outline();
  for (let i = 0; i < 4; i++) { const x = 37 + i * 2.6; stroke(s, x, 34.4, x + 1.3, 36.6, '#5a5650', .55); stroke(s, x + 1.3, 36.6, x + 2.6, 34.4, '#5a5650', .55); }
  glow(s, 40.6, 31.6, c.glow, 1, .8); };

/* ================================ RIMEWING ================================ */
/* an ice bird in flight: an owl-round head with a crest of ice crystals, pale scalloped breast, raised wings whose
   primaries end in clear ice, a tail of icicles and dark talons held under it */
const RIME = { feath: '#91b9cb', wing: '#6a8aa8', ice: '#d8f2ff', breast: '#e4f0f6', beak: '#c8d8e8', eye: '#3a6ab8', talon: '#3a4a5a' };
const rimeM = (s, c) => mats(s, { feath: [c.feath, { lo: .38, cool: '#3a4a7a' }], breast: [c.breast, { lo: .3 }], wing: c.wing, prim: [c.ice, { hi: .5, gl: .85 }], primD: mix(c.ice, c.wing, .35), covert: c.feath, ice: [c.ice, { hi: .5, gl: .9 }], beak: c.beak, talon: c.talon,
  wingF: mix(c.wing, '#1a2438', .35), primF: mix(c.ice, '#3a4a6a', .4), primFD: mix(c.ice, '#2a3a5a', .55), covertF: mix(c.feath, '#2a3a5a', .35) });
const crest = (s, m, x, y, d = 0) => { for (const [a, l] of [[-.5, 6], [-.15, 8], [.2, 7], [.55, 5]]) { const A2 = a - d * .5; tube(s, [[x, y], [x + Math.sin(A2) * l, y - Math.cos(A2) * l]], 1.2, .3, m.ice); } };
const rimeF = c => s => { const m = rimeM(s, c);
  wing(s, m, 25, 30, -1, .82); wing(s, m, 39, 30, 1, .82);
  for (const d of [-4, -1.3, 1.3, 4]) tube(s, [[32 + d * .5, 46], [32 + d * 1.2, 56]], 1.2, .3, m.ice);
  tube(s, [[28.4, 46], [28, 52]], 1, .8, m.talon); tube(s, [[35.6, 46], [36, 52]], 1, .8, m.talon);
  s.ell(32, 38, 9.4, 10, m.feath); s.ell(32, 40, 6, 7, m.breast); relight(s, m.feath, 29, 33, 11, 12); soft(s, m.breast, 30, 38, 7, 8);
  scallops(s, m.breast, m.feath, 2, [25, 34, 39, 48], 3.4, 2.8, 1.1, .36);
  crest(s, m, 32, 15);
  s.ell(32, 22, 8.4, 7.4, m.feath); soft(s, m.feath, 30, 20, 9, 9); contact(s, m.feath, m.breast, 1);
  s.poly([[30.4, 24], [33.6, 24], [32, 28]], m.beak); s.edges(m.beak);
  s.outline();
  for (const x of [28, 36]) { stroke(s, x, 52, x - 1.6, 54, c.talon, .4); stroke(s, x, 52, x + 1.6, 54, c.talon, .4); stroke(s, x, 52, x, 54.4, c.talon, .4); }
  eye(s, 28.4, 21.8, { rx: 1.4, ry: 1.5, iris: c.eye, white: '#f4fbff' }); eye(s, 35.6, 21.8, { rx: 1.4, ry: 1.5, iris: c.eye, white: '#f4fbff' });
  specks(s, [10, 4, 54, 54], 8, ['#ffffff'], 17, .45); };
const rimeS = c => s => { const m = rimeM(s, c), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF };
  wing(s, far, 36, 30, -1, .72);
  for (const [a, b] of [[[22, 42], [10, 50]], [[23, 44], [13, 54]], [[25, 45], [17, 56]]]) tube(s, [a, b], 1.4, .3, m.ice);
  tube(s, [[34, 46], [36, 52]], 1, .8, m.talon); tube(s, [[30, 46], [31, 52]], 1, .8, m.talon);
  s.ell(32, 38, 11, 8.6, m.feath); s.ell(37, 40, 5.4, 6.4, m.breast); relight(s, m.feath, 30, 33, 12, 11); soft(s, m.breast, 36, 38, 6, 7);
  scallops(s, m.breast, m.feath, 2, [32, 34, 44, 48], 3.4, 2.8, 1.1, .36);
  crest(s, m, 40, 16, 1);
  s.ell(42, 24, 7.6, 7, m.feath); soft(s, m.feath, 40, 22, 9, 9); contact(s, m.feath, m.breast, 1);
  s.poly([[48, 23], [53.4, 25], [48.6, 27.6]], m.beak); s.edges(m.beak);
  wing(s, m, 30, 33, -1, .82);
  s.outline();
  for (const x of [31, 36]) { stroke(s, x, 52, x + 2, 53.6, c.talon, .4); stroke(s, x, 52, x + .6, 54.4, c.talon, .4); stroke(s, x, 52, x - 1.4, 53.4, c.talon, .4); }
  eye(s, 45.6, 22.6, { rx: 1.4, ry: 1.5, iris: c.eye, white: '#f4fbff' });
  specks(s, [6, 4, 56, 54], 8, ['#ffffff'], 19, .45); };

/* ================================ MURKBELL ================================ */
/* a fen jelly shaped like a drowned bell: a verdigris dome with a bronze lip, a glowing clapper swinging in the dark
   under it, sleepy eyes on the bell's shoulder and drooping tendrils beaded like reed seeds */
const MURK = { bell: '#718b6b', lip: '#b08a3a', dark: '#1e2a1e', clap: '#d8f070', tend: '#5a7a50', bead: '#c8d890' };
const murkM = (s, c) => mats(s, { bell: [c.bell, { hi: .36, gl: .7 }], lip: [c.lip, { hi: .45, gl: .8 }], dark: [c.dark, mix(c.dark, '#000000', .3), c.dark, mix(c.dark, c.bell, .3), mix(c.dark, c.bell, .45)], clap: hot(c.clap), tend: [c.tend, { lo: .38 }], tendF: mix(c.tend, '#0a140a', .4), bead: c.bead });
const bellShape = (cx, top, w, h, flare) => { const p = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + Math.PI * i / 14; p.push([cx + Math.cos(a) * w * .4, top + h * .38 + Math.sin(a) * h * .4]); }
  return [...p, [cx + w * .41, top + h * .55], [cx + w * .45, top + h * .78], [cx + w * .52 + flare, top + h * .95], [cx + w * .58 + flare, top + h], [cx - w * .58 - flare, top + h], [cx - w * .52 - flare, top + h * .95], [cx - w * .45, top + h * .78], [cx - w * .41, top + h * .55]]; };
const murkF = c => s => { const m = murkM(s, c);
  for (const [x, k] of [[19, -1], [25, -.4], [39, .4], [45, 1]]) tube(s, [[x, 38], [x + k * 2, 46], [x - k, 52], [x + k * 1.5, 57]], 1.1, .5, k * k > .5 ? m.tendF : m.tend);
  for (const [x, y] of [[19, 46], [25.4, 51], [39, 48], [45.6, 53], [21, 55]]) s.ell(x, y, 1.3, 1.3, m.bead);
  s.ell(32, 38, 13, 3, m.dark, { flat: 1 }); tube(s, [[32, 32], [33, 41]], .6, .6, m.dark); s.ell(33, 43, 2.4, 2.6, m.clap, { flat: 3 });
  s.poly(bellShape(32, 10, 28, 27, 2), m.bell); soft(s, m.bell, 28, 18, 18, 20, { max: 3 });
  s.ell(32, 36.6, 16.6, 1.9, m.lip); relight(s, m.lip, 24, 35, 18, 4);
  s.ell(32, 9, 2.6, 2, m.lip);
  s.outline();
  fe(s, 33, 43, 1.1, 1.2, WHITE);
  stroke(s, 25.6, 23, 29.4, 23.6, '#1e2a1e', .5); stroke(s, 38.4, 23, 34.6, 23.6, '#1e2a1e', .5); eye(s, 27.6, 24.6, { rx: 1, ry: .7 }); eye(s, 36.4, 24.6, { rx: 1, ry: .7 });
  stroke(s, 30.6, 28.6, 33.4, 28.6, MOUTH, .4); specks(s, [14, 40, 50, 60], 5, [c.bead], 21, .45); };
const murkS = c => s => { const m = murkM(s, c);
  for (const [x, k] of [[22, 1], [28, .7], [34, .5], [40, .3]]) tube(s, [[x, 39], [x - 4 * k, 46], [x - 8 * k, 51], [x - 12 * k, 56]], 1.1, .5, k > .6 ? m.tendF : m.tend);
  for (const [x, y] of [[18, 46], [22.4, 51], [30, 50], [36, 53]]) s.ell(x, y, 1.3, 1.3, m.bead);
  s.ell(33, 38, 12, 2.6, m.dark, { flat: 1 }); tube(s, [[34, 32], [37, 41]], .6, .6, m.dark); s.ell(37.6, 43, 2.4, 2.6, m.clap, { flat: 3 });
  s.poly(bellShape(32, 10, 26, 27, 1).map(([x, y]) => [x + (y - 10) * .12, y]), m.bell); soft(s, m.bell, 29, 18, 18, 20, { max: 3 });
  s.ell(35.2, 36.6, 15, 1.9, m.lip); relight(s, m.lip, 26, 35, 18, 4);
  s.ell(32, 9, 2.6, 2, m.lip);
  s.outline();
  fe(s, 37.6, 43, 1.1, 1.2, WHITE);
  stroke(s, 38.6, 23, 42.4, 23.8, '#1e2a1e', .5); eye(s, 40.6, 24.8, { rx: 1, ry: .7 }); stroke(s, 41.6, 29, 44, 28.4, MOUTH, .4); specks(s, [10, 40, 46, 60], 5, [c.bead], 23, .45); };

/* ================================ REEDSTALKER ================================ */
/* a thing of the reed beds that walks: two bundles of reeds for legs on splayed roots, a bound bundle for a body, a
   cattail head split by a slit with two yellow eyes, arms of reed ending in curved sickle leaves, blades bristling at
   the shoulders */
const REED = { reed: '#718b56', dark: '#4a5a36', cat: '#6e4428', bind: '#a89a5a', leaf: '#8aa860', eye: '#f0e040' };
const reedM = (s, c) => mats(s, { reed: [c.reed, { lo: .38 }], reedF: [mix(c.reed, '#141a0c', .35), { lo: .4 }], cat: [c.cat, { hi: .3 }], bind: c.bind, leaf: [c.leaf, { hi: .4 }], leafF: mix(c.leaf, '#141a0c', .35) });
const reedLines = (s, m, box) => paint(s, m, m, 1, (px, py) => { const k = Math.floor(px * 1.3); return k % 4 === 0 && hash(k, Math.floor(py / 5)) < .8; }, box);
const sickle = (s, m, x, y, d, up = 0) => { s.poly([[x, y], [x + d * 3, y - 2 - up], [x + d * 7, y + 1 - up], [x + d * 8, y + 6 - up], [x + d * 6, y + 3 - up], [x + d * 3, y + 1.4 - up * .5]], m); s.edges(m); };
const reedF = c => s => { const m = reedM(s, c);
  for (const [x, d] of [[26, -1], [38, 1]]) { tube(s, [[x, 38], [x + d * 2, 48], [x + d * 1.4, 57]], 2.6, 1.8, m.reed); for (const r of [-2.4, 0, 2.4]) tube(s, [[x + d * 1.4, 57], [x + d * 1.4 + r * 1.4, 59.6]], .8, .4, m.reedF); }
  for (const [a, b] of [[[22, 20], [14, 12]], [[22, 21], [16, 9]], [[42, 20], [50, 12]], [[42, 21], [48, 9]]]) tube(s, [a, b], 1.1, .3, m.leafF);
  tube(s, [[23, 22], [17, 32], [15, 42]], 2, 1.4, m.reed); tube(s, [[41, 22], [47, 32], [49, 42]], 2, 1.4, m.reed);
  sickle(s, m.leaf, 15, 42, -1); sickle(s, m.leaf, 49, 42, 1);
  s.poly([[24, 19], [40, 19], [38, 31], [36, 40], [28, 40], [26, 31]], m.reed); relight(s, m.reed, 28, 26, 16, 30, { max: 3 }); reedLines(s, m.reed, [14, 18, 50, 58]); reedLines(s, m.reedF, [14, 18, 50, 58]); cylAdd(s, m.reed, 18, 58);
  for (const y of [24, 33]) s.rect(25.6 + (y - 24) * .1, y, 12.8 - (y - 24) * .2, 1.6, m.bind);
  tube(s, [[32, 19], [32, 15]], 1.2, 1, m.reedF);
  s.ell(32, 9, 4.6, 7.6, m.cat); soft(s, m.cat, 31, 6, 6, 9); tube(s, [[32, 2], [32.4, -1]], .5, .3, m.reedF);
  s.outline();
  stroke(s, 28, 9.6, 36, 9.6, '#1e1008', .7); glow(s, 30.2, 9.6, c.eye, .8, .55); glow(s, 33.8, 9.6, c.eye, .8, .55); };
const reedS = c => s => { const m = reedM(s, c);
  tube(s, [[29, 38], [28, 48], [28.6, 57]], 2.4, 1.7, m.reedF); for (const r of [-2.4, 0, 2.4]) tube(s, [[28.6, 57], [28.6 + r * 1.4, 59.6]], .8, .4, m.reedF);
  for (const [a, b] of [[[28, 20], [20.6, 11.4]], [[29, 21], [23, 9]]]) tube(s, [a, b], 1.1, .3, m.leafF);
  tube(s, [[29, 22], [28, 32], [29, 41]], 1.8, 1.3, m.reedF); sickle(s, m.leafF, 29, 41, -1);
  s.poly([[25, 19], [38, 19], [37, 31], [36, 40], [28, 40], [26, 31]], m.reed); relight(s, m.reed, 29, 26, 16, 30, { max: 3 }); reedLines(s, m.reed, [14, 18, 56, 58]); reedLines(s, m.reedF, [14, 18, 56, 58]); cylAdd(s, m.reed, 18, 40);
  for (const y of [24, 33]) s.rect(25.6 + (y - 24) * .1, y, 12 - (y - 24) * .2, 1.6, m.bind);
  tube(s, [[34, 38], [35.4, 48], [35, 57]], 2.6, 1.8, m.reed); for (const r of [-2.4, 0, 2.4]) tube(s, [[35, 57], [35 + r * 1.4 + 1, 59.6]], .8, .4, m.reedF);
  cylAdd(s, m.reed, 40, 58);
  for (const [a, b] of [[[34, 20], [28.4, 10]], [[35, 21], [31, 8.4]]]) tube(s, [a, b], 1.1, .3, m.leaf);
  tube(s, [[35, 22], [38, 32], [39, 42]], 2, 1.4, m.reed); sickle(s, m.leaf, 39, 42, 1);
  tube(s, [[33, 19], [34, 15]], 1.2, 1, m.reedF);
  s.ell(35, 9.2, 4.4, 7.6, m.cat); soft(s, m.cat, 34, 6, 6, 9); tube(s, [[34.6, 2], [34, -1]], .5, .3, m.reedF);
  s.outline();
  stroke(s, 35, 9.6, 39.6, 9.6, '#1e1008', .7); glow(s, 37.8, 9.6, c.eye, .8, .55); };

/* ================================ SILT MARIONETTE ================================ */
/* a puppet of river clay that dances by itself: the wooden control bar above it with strings to its head, hands and
   knees, a round head with painted eyes, rosy cheeks and a painted smile, ball joints at every limb, a little tunic,
   silt dripping from its feet */
const SILT = { clay: '#a898a8', cloth: '#87768f', bar: '#6a5040', string: '#e8e0f0', joint: '#5a4a5c', cheek: '#d87a8a', paint: '#2a1a2a', drip: '#7a6a5a' };
const siltM = (s, c) => mats(s, { clay: [c.clay, { lo: .38 }], head: [c.clay, { lo: .38 }], cloth: [c.cloth, { hi: .32 }], bar: c.bar, joint: c.joint, drip: c.drip });
const limb = (s, m, a, b, r) => { tube(s, [a, b], r, r * .85, m.clay); s.ell(b[0], b[1], r * 1.05, r * 1.05, m.joint); const P = s.pj || (s.pj = { limbs: [], joints: [], balls: [] }); P.limbs.push([a, b, r * .92]); P.joints.push([b[0], b[1], r * 1.05]); };
const ball = (s, m, x, y, rx, ry) => { s.ell(x, y, rx, ry, m); const P = s.pj || (s.pj = { limbs: [], joints: [], balls: [] }); P.balls.push([x, y, rx, ry]); };
const sjoint = (s, m, x, y, r) => { s.ell(x, y, r, r, m.joint); const P = s.pj || (s.pj = { limbs: [], joints: [], balls: [] }); P.joints.push([x, y, r]); };
const siltF = c => s => { const m = siltM(s, c);
  s.rect(18, 2, 28, 2.2, m.bar); s.rect(30.8, -.5, 2.4, 8, m.bar);
  limb(s, m, [27, 41], [25.5, 49], 2); limb(s, m, [25.5, 49], [25, 56.6], 1.8); ball(s, m.clay, 24.6, 58.2, 2.6, 1.6);
  limb(s, m, [37, 41], [38.5, 49], 2); limb(s, m, [38.5, 49], [39, 56.6], 1.8); ball(s, m.clay, 39.4, 58.2, 2.6, 1.6);
  limb(s, m, [23, 26], [18, 31], 1.8); limb(s, m, [18, 31], [15.6, 24], 1.5); ball(s, m.clay, 15.6, 22.6, 2, 2);
  limb(s, m, [41, 26], [46, 32], 1.8); limb(s, m, [46, 32], [48, 39], 1.5); ball(s, m.clay, 48.2, 40.6, 2, 2);
  s.poly([[23, 24], [41, 24], [42, 34], [44, 42], [20, 42], [22, 34]], m.cloth); s.edges(m.cloth); relight(s, m.cloth, 28, 26, 16, 18); dressFolds(s, m.cloth, 32, 24, 42, 16, 24, 4);
  sjoint(s, m, 23, 25.4, 2.2); sjoint(s, m, 41, 25.4, 2.2);
  s.ell(32, 15, 8, 8.4, m.head); soft(s, m.head, 30, 12, 9, 10);
  puppetLight(s, m);
  s.outline();
  for (const [x0, x1, y1] of [[20, 15.6, 21], [44, 48.2, 39], [32, 32, 7], [24, 25.5, 47.6], [40, 38.5, 47.6]]) stroke(s, x0, 3.6, x1, y1, c.string, .22);
  fe(s, 28.6, 14.4, 1.2, 1.4, c.paint); fe(s, 35.4, 14.4, 1.2, 1.4, c.paint); fe(s, 28.2, 13.8, .45, .45, WHITE); fe(s, 35, 13.8, .45, .45, WHITE);
  fe(s, 26.6, 18, 1.4, .8, c.cheek); fe(s, 37.4, 18, 1.4, .8, c.cheek);
  for (let i = 0; i <= 6; i++) { const x = 28.6 + i * 1.13, y = 19.2 + Math.sin(i / 6 * Math.PI) * 1.4; fe(s, x, y, .45, .4, c.paint); }
  stroke(s, 32, 7, 32, 8.6, c.paint, .3);
  for (const [x, y] of [[23.4, 60], [40.6, 60.4], [20, 34.4]]) fe(s, x, y, .7, .9, c.drip); };
const siltS = c => s => { const m = siltM(s, c);
  s.rect(20, 3, 26, 2.2, m.bar); s.rect(33, .5, 2.4, 7.4, m.bar);
  limb(s, m, [29.6, 41], [29, 49], 1.9); limb(s, m, [29, 49], [28.8, 56.6], 1.7); ball(s, m.clay, 30.4, 58.2, 2.6, 1.5);
  limb(s, m, [29, 26], [27.4, 31], 1.6); limb(s, m, [27.4, 31], [25.6, 24], 1.4); ball(s, m.clay, 25.2, 22.4, 2, 2);
  s.poly([[26, 24], [37, 24], [38, 34], [39, 42], [24, 42], [25, 34]], m.cloth); s.edges(m.cloth); relight(s, m.cloth, 29, 26, 14, 18); dressFolds(s, m.cloth, 31.5, 24, 42, 11, 15, 3);
  limb(s, m, [34, 41], [34.6, 49], 2); limb(s, m, [34.6, 49], [34.6, 56.6], 1.8); ball(s, m.clay, 36.4, 58.2, 3, 1.6);
  limb(s, m, [34, 26], [36.4, 32.4], 1.8); limb(s, m, [36.4, 32.4], [38, 39], 1.5); ball(s, m.clay, 38.4, 40.6, 2, 2);
  sjoint(s, m, 33, 25.4, 2.2);
  s.ell(33, 15, 7.4, 8.4, m.head); s.ell(39, 16, 2.4, 3, m.head); soft(s, m.head, 31, 12, 9, 10);
  puppetLight(s, m);
  s.outline();
  for (const [x0, x1, y1] of [[22, 25.2, 20.4], [44, 38.4, 39], [34, 33.4, 7], [27, 29, 47.6], [38, 34.6, 47.6]]) stroke(s, x0, 4.6, x1, y1, c.string, .22);
  fe(s, 37, 14.2, 1.2, 1.4, c.paint); fe(s, 36.6, 13.6, .45, .45, WHITE); fe(s, 36.6, 18.2, 1.4, .8, c.cheek);
  for (let i = 0; i <= 4; i++) { const x = 37.4 + i * .9, y = 19.6 + Math.sin(i / 4 * Math.PI * .8) * 1.1; fe(s, x, y, .45, .4, c.paint); }
  for (const [x, y] of [[29.4, 60], [38, 60.4], [25, 34.4]]) fe(s, x, y, .7, .9, c.drip); };

/* ================================ ASHVEIL ================================ */
/* a mourner of ash: a long veil falling from an ember circlet over a dark face with two coal eyes, the veil's hem
   charred and smouldering in a band of embers, sparks rising off it, hands of grey ash cupping a live coal */
const ASH = { veil: '#8a7270', ash: '#6a5a58', dark: '#221819', ember: '#ff9a3a', coal: '#ffd060', skin: '#b8aaa4' };
const ashM = (s, c) => mats(s, { veil: [c.veil, { hi: .32, gl: .6 }], hood: [c.veil, { hi: .32, gl: .6 }], veilD: [mix(c.veil, '#1a0c10', .35), { hi: .3 }], dark: [c.dark, mix(c.dark, '#000000', .3), c.dark, mix(c.dark, c.veil, .3), mix(c.dark, c.veil, .5)], ember: hot(c.ember), skin: [c.skin, { lo: .36 }], coal: hot(c.coal) });
const hemBurn = (s, on, m, box) => paint(s, on, m.ember, 2, (px, py) => py > box[3] - 3.2 - hash(Math.floor(px), 3) * 2.4, box);
const folds = (s, m, box, lean = 0) => paint(s, m, m, 1, (px, py) => { const u = px - (py - box[1]) * lean; return Math.abs(((u - box[0]) % 5.2) - 2.6) < .35 && py > box[1] + 4; }, box);
const ashF = c => s => { const m = ashM(s, c);
  s.poly([[24, 20], [40, 20], [47, 36], [51, 50], ...rag(13, 51, 53, 10, 4.4, 7), [13, 50], [17, 36]], m.veilD); hemBurn(s, m.veilD, m, [12, 42, 52, 58]);
  s.poly([[25, 18], [39, 18], [43, 30], [45, 46], ...rag(19, 45, 49, 6, 3.4, 9), [19, 46], [21, 30]], m.veil); relight(s, m.veil, 28, 22, 22, 30, { max: 3 });
  folds(s, m.veil, [19, 24, 46, 50]); hemBurn(s, m.veil, m, [18, 40, 46, 52]);
  tube(s, [[25, 30], [29, 35]], 1.6, 1.4, m.skin); tube(s, [[39, 30], [35, 35]], 1.6, 1.4, m.skin); s.ell(32, 36.4, 3.6, 2.2, m.skin); s.ell(32, 34.6, 1.9, 1.5, m.coal, { flat: 3 });
  s.ell(32, 17, 9, 10, m.hood); s.poly([[23.4, 18], [40.6, 18], [41, 26], [23, 26]], m.hood); relight(s, m.hood, 29, 12, 11, 13, { max: 3 });
  s.ell(32, 19.6, 5.4, 6.2, m.dark, { flat: 1 });
  for (const x of [26.4, 29.2, 32, 34.8, 37.6]) s.poly([[x - 1, 11.4 + Math.abs(x - 32) * .3], [x, 8.6 + Math.abs(x - 32) * .3], [x + 1, 11.4 + Math.abs(x - 32) * .3]], m.ember);
  s.outline();
  glow(s, 29.8, 19.6, c.ember, .9, .7); glow(s, 34.2, 19.6, c.ember, .9, .7); fe(s, 32, 34.4, .9, .7, WHITE);
  specks(s, [12, 24, 52, 50], 9, [c.ember, c.coal, mix(c.ember, '#ffffff', .4)], 31, .45); };
const ashS = c => s => { const m = ashM(s, c);
  s.poly([[24, 20], [38, 20], [42, 34], [40, 48], [30, 52], [20, 56], [10, 58], [14, 52], [8, 51], [14, 46], [10, 42], [17, 36]], m.veilD); hemBurn(s, m.veilD, m, [6, 44, 44, 59]);
  s.poly([[25, 18], [37, 18], [40, 30], [40, 44], [32, 47], [24, 49], [18, 48], [20, 40], [18, 36], [22, 28]], m.veil); relight(s, m.veil, 28, 22, 20, 30, { max: 3 });
  folds(s, m.veil, [17, 24, 42, 50], -.35); hemBurn(s, m.veil, m, [16, 38, 42, 50]);
  tube(s, [[34, 29], [40, 33]], 1.6, 1.4, m.skin); s.ell(42, 34, 2.6, 2.1, m.skin); s.ell(43, 32.4, 1.7, 1.4, m.coal, { flat: 3 });
  s.ell(31, 17, 8.6, 10, m.hood); s.poly([[23, 18], [39, 18], [38, 26], [22, 27]], m.hood); relight(s, m.hood, 28, 12, 11, 13, { max: 3 });
  s.ell(36.6, 19.4, 3.4, 5.8, m.dark, { flat: 1 });
  for (const x of [25.4, 28.2, 31, 33.8]) s.poly([[x - 1, 10.6], [x + .5, 8], [x + 1, 10.6]], m.ember);
  s.outline();
  glow(s, 37.8, 19.4, c.ember, .9, .7); fe(s, 43, 32.2, .8, .6, WHITE);
  specks(s, [6, 20, 50, 54], 9, [c.ember, c.coal, mix(c.ember, '#ffffff', .4)], 33, .45); };

/* ================================ CINDERLOOM ================================ */
/* a fire spider that weaves: a scorched head with six ember eyes and fangs, a glowing striped abdomen, eight jointed
   legs, and on its back a little loom of charred posts strung with burning threads */
const CINDER = { shell: '#d87a45', dark: '#4a2418', glow: '#ffd060', leg: '#5a2e1e', wood: '#3a2a22', thread: '#ffb060', eye: '#ff5a2a' };
const cindM = (s, c) => mats(s, { abd: [mix(c.shell, c.dark, .3), { lo: .4 }], head: [mix(c.shell, c.dark, .5), { lo: .4 }], leg: [c.leg, { lo: .4 }], legF: mix(c.leg, '#140806', .4), wood: c.wood, stripe: hot(c.glow) });
const spiderLeg = (s, m, x, y, d, k, lift, far) => tube(s, [[x, y], [x + d * 9 * k, y - lift - 10], [x + d * 15 * k, 59]], 1.3, .5, far ? m.legF : m.leg);
const loom = (s, m, x0, x1, y0, y1, c, lean = 0) => { tube(s, [[x0, y1], [x0 + lean, y0]], .9, .8, m.wood); tube(s, [[x1, y1], [x1 + lean, y0]], .9, .8, m.wood); tube(s, [[x0 + lean - 1, y0], [x1 + lean + 1, y0]], .8, .8, m.wood);
  return () => { for (let i = 1; i < 6; i++) { const t = i / 6; stroke(s, x0 + lean + (x1 - x0) * t, y0 + 1, x0 + (x1 - x0) * t, y1 - .4, i % 2 ? c.thread : mix(c.thread, '#ffffff', .4), .22); } }; };
const cindF = c => s => { const m = cindM(s, c);
  for (const [k, lift, far] of [[1.5, 8, true], [1.15, 10, true]]) { spiderLeg(s, m, 26, 41, -1, k, lift, far); spiderLeg(s, m, 38, 41, 1, k, lift, far); }
  const th = loom(s, m, 22, 42, 9, 22, c);
  s.ell(32, 27, 12.4, 10.4, m.abd); relight(s, m.abd, 28, 22, 14, 13, { max: 3 });
  paint(s, m.abd, m.stripe, 2, (px, py) => Math.abs(((py - 27) + 100) % 4.6 - 2.3) < .7, [21, 19, 43, 36]); relight(s, m.stripe, 28, 22, 14, 13, { min: 2 });
  for (const [k, lift] of [[1.05, -5], [.75, -7]]) { spiderLeg(s, m, 27, 42, -1, k, lift); spiderLeg(s, m, 37, 42, 1, k, lift); }
  s.ell(32, 42, 7.4, 5.6, m.head); soft(s, m.head, 30, 39, 8, 7);
  s.outline(); th();
  for (const [x, y, r] of [[29.4, 40.6, .8], [34.6, 40.6, .8], [27.4, 42.6, .55], [36.6, 42.6, .55], [31, 39, .5], [33, 39, .5]]) glow(s, x, y, c.eye, r, r);
  stroke(s, 30, 46, 29.4, 48.4, '#f4dcc0', .4); stroke(s, 34, 46, 34.6, 48.4, '#f4dcc0', .4); };
const cindS = c => s => { const m = cindM(s, c);
  for (const [k, lift] of [[1.2, 8], [.8, 9]]) { spiderLeg(s, m, 30, 41, -1, k, lift, true); spiderLeg(s, m, 38, 41, 1, k, lift, true); }
  const th = loom(s, m, 12, 30, 12, 26, c, 1);
  s.ell(23, 31, 13, 9.6, m.abd); relight(s, m.abd, 19, 26, 15, 12, { max: 3 });
  paint(s, m.abd, m.stripe, 2, (px, py) => Math.abs(((px - 23) + 100) % 4.6 - 2.3) < .7, [12, 23, 34, 39]); relight(s, m.stripe, 19, 26, 15, 12, { min: 2 });
  for (const [k, lift] of [[1.0, -5], [.65, -7]]) { spiderLeg(s, m, 33, 42, -1, k, lift); spiderLeg(s, m, 40, 42, 1, k, lift); }
  s.ell(41, 39, 7.6, 5.6, m.head); soft(s, m.head, 39, 36, 8, 7);
  s.outline(); th();
  for (const [x, y, r] of [[45, 37, .8], [47.4, 38.6, .6], [43, 36, .5]]) glow(s, x, y, c.eye, r, r);
  stroke(s, 47, 42.6, 48.6, 45, '#f4dcc0', .4); };

/* ================================ FURNACE MITE ================================ */
/* a mite that carries its own fire: an iron shell like a pot-bellied stove with a glowing grate for a face, a stubby
   chimney puffing smoke, two small hot eyes over the grate, mandibles and six short legs */
const MITE = { iron: '#5a4a48', shell: '#e09545', glow: '#fff070', leg: '#3a2a28', smoke: '#8a8088' };
const miteM = (s, c) => mats(s, { iron: [c.iron, { hi: .4, gl: .7 }], shell: [c.shell, { lo: .38 }], leg: [c.leg, { lo: .4 }], legF: mix(c.leg, '#0a0606', .4), grate: hot(c.glow), smoke: [c.smoke, { lo: .3 }] });
const puff = (s, m, x, y) => { s.ell(x, y, 2.4, 2, m.smoke); s.ell(x + 2.6, y - 3.4, 3, 2.4, m.smoke); s.ell(x + .6, y - 7.4, 3.4, 2.8, m.smoke); relight(s, m.smoke, x - 1, y - 7, 6, 8); };
const miteLeg = (s, m, x, y, d, k, far) => tube(s, [[x, y], [x + d * 5 * k, y - 2], [x + d * 7 * k, 59]], 1.3, .6, far ? m.legF : m.leg);
const miteF = c => s => { const m = miteM(s, c);
  for (const k of [1.5, 1.1]) { miteLeg(s, m, 23, 50, -1, k, true); miteLeg(s, m, 41, 50, 1, k, true); }
  puff(s, m, 40, 22);
  s.rect(36, 24, 4.6, 9, m.iron); s.rect(35, 23, 6.6, 2, m.iron);
  dome(s, 32, 46, 14, 14, m.shell); s.ell(32, 46, 14, 7, m.shell); relight(s, m.shell, 27, 38, 16, 14, { max: 3 });
  s.rect(17.6, 43.4, 28.8, 2.4, m.iron);
  s.poly([[25, 39], [39, 39], [38, 48], [26, 48]], m.iron); s.poly([[26.4, 40.4], [37.6, 40.4], [36.8, 46.8], [27.2, 46.8]], m.grate);
  relight(s, m.grate, 32, 44, 7, 5);
  miteLeg(s, m, 24, 51, -1, .7); miteLeg(s, m, 40, 51, 1, .7);
  s.outline();
  for (const x of [29, 32, 35]) stroke(s, x, 40.6, x, 46.6, '#3a2420', .45);
  glow(s, 27.6, 35.6, c.glow, .8, .8); glow(s, 36.4, 35.6, c.glow, .8, .8);
  stroke(s, 29, 52.4, 27.4, 55, '#2a1a18', .5); stroke(s, 35, 52.4, 36.6, 55, '#2a1a18', .5); specks(s, [24, 28, 46, 40], 4, ['#ffe080'], 41, .4); };
const miteS = c => s => { const m = miteM(s, c);
  for (const k of [1.2, .7]) { miteLeg(s, m, 26, 50, -1, k, true); miteLeg(s, m, 38, 50, 1, k, true); }
  puff(s, m, 22, 21);
  s.rect(21, 23, 4.6, 9, m.iron); s.rect(20, 22, 6.6, 2, m.iron);
  s.ell(30, 44, 16, 11, m.shell); relight(s, m.shell, 26, 38, 16, 13, { max: 3 });
  s.rect(14.6, 42, 31.4, 2.4, m.iron);
  s.poly([[40, 37], [47.6, 39], [47, 50], [40, 49]], m.iron); s.poly([[41.2, 38.6], [46.4, 40.2], [46, 48.6], [41.2, 47.6]], m.grate); relight(s, m.grate, 44, 44, 4, 6);
  for (const k of [1.1, .6]) { miteLeg(s, m, 28, 52, -1, k); miteLeg(s, m, 38, 52, 1, k); }
  s.outline();
  for (const y of [41.4, 43.6, 45.8]) stroke(s, 41.4, y, 46.2, y + .6, '#3a2420', .4);
  glow(s, 44.4, 35, c.glow, .8, .8); stroke(s, 47, 50.4, 49.6, 52.6, '#2a1a18', .5); specks(s, [30, 26, 50, 38], 4, ['#ffe080'], 43, .4); };

/* ================================ THUNDERLOOM ================================ */
/* a storm spider that hangs in the sky: a thunderhead for an abdomen with lightning in its belly, a small dark head with
   pale eyes, long thin legs dangling, and a web of lightning strung between its forelegs */
const THUN = { cloud: '#7da9bb', dark: '#3e5a70', bolt: '#fff2a0', leg: '#34404e', eye: '#e8fbff' };
const thunM = (s, c) => mats(s, { cloud: [c.cloud, { hi: .4, gl: .75 }], cloudD: [c.dark, { hi: .35 }], head: [mix(c.dark, '#141820', .4), { hi: .35 }], leg: [c.leg, { hi: .4 }], legF: mix(c.leg, '#0a0c12', .4) });
const thunder = (s, m, pts) => { for (const [x, y, r] of pts) s.ell(x, y, r, r * .8, m.cloud); for (const [x, y, r] of pts) if (y > 20) s.ell(x, y + r * .45, r * .8, r * .38, m.cloudD); };
const thunF = c => s => { const m = thunM(s, c);
  for (const [d, k, far] of [[-1, 1.4, true], [1, 1.4, true], [-1, .95], [1, .95]]) tube(s, [[32 + d * 4, 30], [32 + d * 12 * k, 34], [32 + d * 15 * k, 50 + (far ? 4 : 0)]], 1.1, .4, far ? m.legF : m.leg);
  thunder(s, m, [[24, 20, 8], [40, 20, 8], [32, 15, 10], [32, 24, 8], [20, 26, 5], [44, 26, 5]]); relight(s, m.cloud, 28, 12, 20, 16, { max: 4 });
  tube(s, [[26, 32], [21, 40], [24, 46]], 1.1, .45, m.leg); tube(s, [[38, 32], [43, 40], [40, 46]], 1.1, .45, m.leg);
  s.ell(32, 33, 5.4, 4.4, m.head); soft(s, m.head, 31, 31, 6, 5);
  s.outline();
  bolt(s, 24, 46, 40, 46, 3, c.bolt, 2, .45); bolt(s, 24, 46, 32, 54, 2, c.bolt, 5, .4); bolt(s, 40, 46, 32, 54, 2, c.bolt, 7, .4); bolt(s, 30, 19, 34, 27, 3, c.bolt, 9, .5);
  glow(s, 30, 32.6, c.eye, .8, .8); glow(s, 34, 32.6, c.eye, .8, .8); fe(s, 28.4, 34.6, .5, .5, c.eye); fe(s, 35.6, 34.6, .5, .5, c.eye); };
const thunS = c => s => { const m = thunM(s, c);
  for (const [x, k] of [[26, -1.2], [32, -.5], [36, .4]]) tube(s, [[x, 30], [x + k * 6, 36], [x + k * 9, 52]], 1.1, .4, m.legF);
  thunder(s, m, [[18, 20, 8], [30, 16, 10], [26, 25, 8], [12, 25, 5], [38, 22, 6]]); relight(s, m.cloud, 22, 12, 20, 16, { max: 4 });
  tube(s, [[40, 30], [48, 34], [52, 42]], 1.1, .45, m.leg); tube(s, [[38, 32], [42, 40], [46, 48]], 1.1, .45, m.leg); tube(s, [[34, 31], [32, 40], [34, 50]], 1.1, .4, m.leg);
  s.ell(41, 28, 5.6, 4.6, m.head); soft(s, m.head, 40, 26, 6, 5);
  s.outline();
  bolt(s, 52, 42, 46, 48, 2, c.bolt, 3, .45); bolt(s, 52, 42, 58, 50, 2, c.bolt, 4, .4); bolt(s, 24, 18, 28, 27, 3, c.bolt, 11, .5);
  glow(s, 44.6, 27.2, c.eye, .8, .8); fe(s, 46.4, 29.4, .5, .5, c.eye); };

/* ================================ ECHO HUSK ================================ */
/* an empty husk that walks the causeway: a cicada-like shell of plated chitin split down the front, hollow eye-holes
   lit faintly from inside, and a round hole in its chest from which the echoes ring out */
const ECHO = { husk: '#625779', light: '#8a7aa0', inner: '#1a1424', glow: '#e0d0ff', ring: '#c8b8f0', case: '#9a8ab8' };
const echoM = (s, c) => mats(s, { husk: [c.husk, { hi: .36, gl: .62 }], thorax: [c.husk, { hi: .36, gl: .62 }], head: [c.husk, { hi: .36, gl: .62 }], huskF: [mix(c.husk, '#100c18', .35), { hi: .3 }], case: [c.case, { hi: .45, gl: .8 }], inner: [c.inner, mix(c.inner, '#000000', .3), c.inner, mix(c.inner, c.glow, .2), mix(c.inner, c.glow, .35)] });
const plates = (s, m, box, gap = 3.4) => paint(s, m, m, 1, (px, py) => ((py - box[1]) % gap) < .5, box);
const echoes = (s, x, y, d, c, n = 3, r0 = 2.6) => { for (let i = 1; i <= n; i++) { const r = r0 + i * 2.6; A.fineEach(s, x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py, X, Y) => { const dx = px - x, dy = py - y, dd = Math.hypot(dx, dy); if (Math.abs(dd - r) < .32 && (d ? dx * d > Math.abs(dy) * .9 : Math.abs(dx) > Math.abs(dy) * .9) && s.gf(X, Y) == null) s.ff(X, Y, mix(c, '#000000', i * .12)); }); } };
/* a husk's foreleg: a thick bent digging leg with a hooked claw */
const hookLeg = (s, m, pts, d) => { tube(s, pts, 2.2, 1.5, m); const [x, y] = pts[pts.length - 1]; s.poly([[x - 1.4, y - .4], [x + 1.4, y - .4], [x + d * 2.6, y + 3.4], [x + d * .6, y + 1.4]], m); };
const seam = (s, m, pts) => { for (let i = 1; i < pts.length; i++) tube(s, [pts[i - 1], pts[i]], .9, .9, m, { flat: 1 }); };
const echoF = c => s => { const m = echoM(s, c);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5, 50], [32 + d * 10, 54], [32 + d * 9, 58.6]], 1.6, 1.1, m.huskF); }
  s.ell(32, 46, 8.6, 9.4, m.husk); relight(s, m.husk, 29, 42, 10, 12, { max: 3 }); plates(s, m.husk, [22, 39, 42, 56], 3);
  hookLeg(s, m.huskF, [[24, 31], [17, 36], [18, 44]], -1); hookLeg(s, m.huskF, [[40, 31], [47, 36], [46, 44]], 1);
  s.ell(32, 32, 11, 7.6, m.thorax); soft(s, m.thorax, 29, 29, 12, 9, { max: 3 }); contact(s, m.thorax, m.husk, 0);
  s.ell(32, 33, 3.4, 3.4, m.inner, { flat: 1 }); s.ell(32, 33, 1.8, 1.8, m.inner, { flat: 4 });
  s.ell(32, 20, 8.4, 6.6, m.head); soft(s, m.head, 30, 18, 9, 8); contact(s, m.head, m.thorax, 0);
  s.ell(23.8, 19.6, 3.4, 3.2, m.case); s.ell(40.2, 19.6, 3.4, 3.2, m.case); relight(s, m.case, 28, 16, 16, 6);
  seam(s, m.inner, [[32, 14], [31, 17.6], [33, 21], [31.4, 24.4], [32.6, 27]]);
  s.outline(); echoes(s, 32, 33, 0, c.ring, 3, 10.6);
  fe(s, 23.8, 19.8, 1.6, 1.5, c.inner); fe(s, 40.2, 19.8, 1.6, 1.5, c.inner); fe(s, 23.6, 19.6, .6, .6, c.glow); fe(s, 40, 19.6, .6, .6, c.glow);
  stroke(s, 29.6, 23.6, 34.4, 23.6, c.inner, .45); for (const [x, y] of [[31.6, 18], [32.4, 23], [32, 26]]) fe(s, x, y, .35, .35, c.glow); };
const echoS = c => s => { const m = echoM(s, c);
  /* standing upright on its two hind legs as in the front: the plated abdomen under the thorax, the hooked forelegs
     held down before it, the bulging eye at the front of the head, the split down its face and the echoes ringing out
     forward from the hole in its chest */
  tube(s, [[29, 50], [26, 54], [27.6, 58.6]], 1.6, 1.1, m.huskF);
  s.ell(30, 46, 7.4, 9.4, m.husk); relight(s, m.husk, 27, 42, 9, 12, { max: 3 }); plates(s, m.husk, [21, 39, 39, 56], 3);
  tube(s, [[33, 50], [37, 54], [35.6, 58.6]], 1.7, 1.2, m.husk);
  s.ell(32, 32, 8.4, 7.6, m.thorax); soft(s, m.thorax, 30, 29, 10, 9, { max: 3 }); contact(s, m.thorax, m.husk, 0);
  s.ell(39.8, 31.4, 1.4, 2.8, m.inner, { flat: 1 });
  hookLeg(s, m.huskF, [[30, 30], [36.4, 37], [38, 43.6]], 1); hookLeg(s, m.huskF, [[32, 30], [39, 37], [41, 44]], 1);
  s.ell(33, 20, 7.4, 6.6, m.head); soft(s, m.head, 31, 18, 8, 8); contact(s, m.head, m.thorax, 0);
  s.ell(35.4, 19.4, 3.2, 3, m.case); relight(s, m.case, 34, 17, 4, 4);
  seam(s, m.inner, [[30.6, 14.4], [35, 14.8], [38, 17.6], [39, 21], [38.2, 24.4]]);
  s.outline(); echoes(s, 40.6, 31.4, 1, c.ring, 3, 1.6);
  fe(s, 35.6, 19.6, 1.5, 1.4, c.inner); fe(s, 35.4, 19.4, .6, .6, c.glow); stroke(s, 36.6, 24.4, 39, 24.2, c.inner, .45);
  for (const [x, y] of [[35.4, 14.8], [39, 20.4], [38.4, 24]]) fe(s, x, y, .35, .35, c.glow); };

/* ================================ PALE ORBIT ================================ */
/* a little pale moon with one great eye: a cratered sphere, a tilted ring of dust passing behind and in front of it,
   and two small moons on their dotted orbits */
const ORB = { moon: '#a6a0bd', ring: '#d8d0f0', iris: '#6a5aa8', moonlet: '#c8c0dc', crater: '#7a7494' };
const orbM = (s, c) => mats(s, { moon: [c.moon, { hi: .42, gl: .8 }], lid: [c.moon, { hi: .42, gl: .8 }], ring: [c.ring, { hi: .5, gl: .9 }], ringB: mix(c.ring, '#2a2440', .4), m1: [c.moonlet, { hi: .45 }], m2: [c.moonlet, { hi: .45 }] });
const orbitRing = (s, m, cx, cy, rx, ry, tilt, front) => { for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry, X = cx + x * Math.cos(tilt) - y * Math.sin(tilt), Y = cy + x * Math.sin(tilt) + y * Math.cos(tilt);
  if ((Math.sin(a) > 0) === front) s.ell(X, Y, 1.1, 1, front ? m.ring : m.ringB, { flat: front ? (i % 4 ? 3 : 4) : 1 }); } };
const trail = (s, cx, cy, rx, ry, a0, a1, c) => { for (let a = a0; a < a1; a += .32) fe(s, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, .35, .35, c); };
const orbF = c => s => { const m = orbM(s, c);
  orbitRing(s, m, 32, 30, 22, 5, -.22, false);
  s.ell(32, 30, 13, 13, m.moon); soft(s, m.moon, 30, 27, 14, 14);
  for (const [x, y, r] of [[24, 24, 2.2], [39, 37, 1.6], [26, 38, 1.3], [41, 22, 1.1]]) { s.ell(x, y, r, r * .8, m.moon, { flat: 1 }); s.ell(x - .4, y - .3, r * .6, r * .45, m.moon, { flat: 2 }); }
  s.ell(32, 30, 6.4, 5.4, m.lid, { flat: 1 });
  orbitRing(s, m, 32, 30, 22, 5, -.22, true);
  s.ell(9, 16, 3.4, 3.4, m.m1); soft(s, m.m1, 8, 15, 4, 4); s.ell(55, 46, 2.6, 2.6, m.m2); soft(s, m.m2, 54, 45, 3, 3);
  s.outline();
  fe(s, 32, 30, 5.4, 4.4, '#f4f0fc'); fe(s, 32, 30.4, 3, 3, c.iris); fe(s, 32, 30.4, 1.6, 1.8, '#1a1428'); fe(s, 30.8, 29, .8, .8, WHITE);
  stroke(s, 26, 26.6, 38, 26.6, mix(c.moon, '#1a1428', .5), .4);
  trail(s, 32, 31, 24, 16, 3.5, 5.6, mix(c.ring, '#000000', .2)); trail(s, 32, 31, 24, 16, .3, 1.6, mix(c.ring, '#000000', .2)); };
const orbS = c => s => { const m = orbM(s, c);
  orbitRing(s, m, 32, 30, 20, 3.4, -.55, false);
  s.ell(32, 30, 13, 13, m.moon); soft(s, m.moon, 30, 27, 14, 14);
  for (const [x, y, r] of [[24, 25, 2.2], [27, 38, 1.4], [36, 20, 1.2]]) { s.ell(x, y, r, r * .8, m.moon, { flat: 1 }); s.ell(x - .4, y - .3, r * .6, r * .45, m.moon, { flat: 2 }); }
  s.ell(38, 30, 4.4, 5.4, m.lid, { flat: 1 });
  orbitRing(s, m, 32, 30, 20, 3.4, -.55, true);
  s.ell(13, 44, 3, 3, m.m1); soft(s, m.m1, 12, 43, 4, 4); s.ell(51, 12, 2.6, 2.6, m.m2); soft(s, m.m2, 50, 11, 3, 3);
  s.outline();
  fe(s, 38.6, 30, 3.4, 4.4, '#f4f0fc'); fe(s, 39.8, 30.4, 2, 3, c.iris); fe(s, 40.2, 30.4, 1.1, 1.8, '#1a1428'); fe(s, 39.2, 29, .7, .7, WHITE);
  trail(s, 32, 30, 22, 18, 1.2, 3, mix(c.ring, '#000000', .2)); trail(s, 32, 30, 22, 18, 4.4, 5.4, mix(c.ring, '#000000', .2)); };

/* ================================ THREADBARE SAINT ================================ */
/* a saint worn to the thread: a long gaunt face with closed eyes under a halo of gold thread, a hood and robe gone
   thin and holed, hands pressed together, the hem unravelling into hanging threads with a needle on one */
const SAINT = { robe: '#8a728b', skin: '#d0c0c4', halo: '#f0d878', thread: '#d8c8d0', dark: '#2a1e2c', needle: '#c8d0d8' };
const saintM = (s, c) => mats(s, { robe: [c.robe, { hi: .34, gl: .6 }], robeD: [mix(c.robe, '#140c18', .35), { hi: .3 }], hood: [c.robe, { hi: .34, gl: .6 }], sleeve: [c.robe, { hi: .34, gl: .6 }], skin: [c.skin, { lo: .36 }], halo: [c.halo, { hi: .45, gl: .85 }], hand: [c.skin, { lo: .36 }] });
/* worn through: where each hole is (x, y, size), its cloth worn thin (a step darker) round it; gaps() cuts the holes
   after the outline: a dark gap with a ragged edge, the cloth's lower lip catching the light and a loose thread or two
   hanging into it from the top */
const holes = (s, m, pts, seed, out) => pts.forEach(([x, y, z], i) => { const rx = z, ry = z * .72;
  shade(s, m, -1, (px, py) => Math.hypot((px - x) / (rx + 1.2), (py - y) / (ry + 1)) < 1, [x - rx - 3, y - ry - 3, x + rx + 3, y + ry + 3]); out.push([x, y, rx, ry, seed * 11 + i]); });
const gaps = (s, hs, c) => { for (const [x, y, rx, ry, k] of hs) {
  const edge = a => 1 + .14 * Math.sin(a * 5 + k) + .08 * Math.sin(a * 9 + k * 3), big = rx > 2.5;
  /* the hole: black where it goes right through, the dim far side of the robe seen in its lower half, a frayed lower
     lip catching the light and the upper lip in the worn cloth's shadow */
  A.fineEach(s, x - rx - 1.5, y - ry - 1.5, x + rx + 1.5, y + ry + 1.5, (px, py, X, Y) => { const a = Math.atan2((py - y) / ry, (px - x) / rx), d = Math.hypot((px - x) / rx, (py - y) / ry), e = edge(a);
    if (d < e) s.ff(X, Y, py > y + ry * .25 && d > e * .5 ? mix(c.robe, '#0a060c', .62) : mix(c.dark, '#000000', .5));
    else if (d < e + (big ? .42 : .5) && py > y + ry * .1) s.ff(X, Y, mix(c.robe, '#ffffff', .32));
    else if (d < e + .3 && py < y - ry * .2) s.ff(X, Y, c.dark); });
  /* one loose thread (two in a big hole) hanging from the top lip into the dark */
  for (let j = 0; j < (big ? 2 : 1); j++) { const x0 = x + [-.35, .3][j] * rx + (hash(k, j) - .5) * .4, y0 = y - ry * edge(-Math.PI / 2) * .95;
    stroke(s, x0, y0, x0 + (hash(j, k) - .5) * .8, y0 + ry * (.7 + hash(k, j * 3) * .4), mix(c.thread, c.robe, .2), .2); } } };
const threads = (s, x0, x1, y, c, seed, n = 8, len = 7) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, L = len * (.5 + hash(i, seed) * .7), w = (hash(seed, i) - .5) * 2.4; stroke(s, x, y, x + w, y + L, i % 3 ? c : mix(c, '#000000', .25), .28); } };
const saintF = c => s => { const m = saintM(s, c), hs = [];
  s.ell(32, 13, 11, 11, m.halo); s.ell(32, 13, 8.6, 8.6, m.halo, { flat: 0 });
  s.poly([[22, 22], [42, 22], [47, 36], [49, 51], ...rag(15, 49, 51, 8, 2.4, 13), [15, 51], [17, 36]], m.robeD); s.edges(m.robeD);
  s.poly([[24, 22], [40, 22], [43, 36], [44, 50], ...rag(20, 44, 50, 6, 2, 15), [20, 50], [21, 36]], m.robe); relight(s, m.robe, 28, 24, 18, 26, { max: 3 });
  paint(s, m.robe, m.robe, 1, (px, py) => Math.abs(px - 32 - (py - 36) * .05) < .4 && py > 40, [26, 38, 38, 51]);
  holes(s, m.robe, [[28, 43, 3.6]], 3, hs); holes(s, m.robeD, [[44.6, 43.4, 2.2]], 5, hs);
  tube(s, [[23, 26], [21, 33], [29, 36]], 2.8, 3, m.sleeve); tube(s, [[41, 26], [43, 33], [35, 36]], 2.8, 3, m.sleeve); relight(s, m.sleeve, 28, 26, 16, 12, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  s.poly([[30, 29], [34, 29], [34.4, 36.6], [32, 38], [29.6, 36.6]], m.hand); relight(s, m.hand, 31, 30, 3, 5);
  s.poly([[24.4, 9], [32, 5], [39.6, 9], [42, 20], [40, 27], [32, 29], [24, 27], [22, 20]], m.hood); relight(s, m.hood, 28, 10, 16, 16, { max: 3 });
  s.ell(32, 17.4, 4.8, 7.4, m.skin); soft(s, m.skin, 31, 14, 6, 8); contact(s, m.skin, m.hood, 0);
  s.outline();
  gaps(s, hs, c); threads(s, 15, 49, 51, c.thread, 3, 12, 8);
  stroke(s, 32, 29.4, 32, 37, mix(c.skin, '#2a1e2c', .5), .25);
  stroke(s, 28.8, 16.6, 30.8, 17, c.dark, .4); stroke(s, 33.2, 17, 35.2, 16.6, c.dark, .4); stroke(s, 31.2, 22, 32.8, 22, c.dark, .35);
  stroke(s, 29, 19.6, 29.6, 21.6, mix(c.skin, '#2a1e2c', .4), .25); stroke(s, 35, 19.6, 34.4, 21.6, mix(c.skin, '#2a1e2c', .4), .25);
  stroke(s, 42, 57, 42.6, 61, c.needle, .32); fe(s, 42, 57.4, .4, .5, c.dark); };
const saintS = c => s => { const m = saintM(s, c), hs = [];
  s.ell(27, 13, 6, 11, m.halo); s.ell(27, 13, 4.2, 8.6, m.halo, { flat: 0 });
  s.poly([[24, 22], [38, 22], [41, 36], [40, 51], [24, 52], [16, 54], [10, 52], [17, 36]], m.robeD); s.edges(m.robeD);
  s.poly([[25, 22], [37, 22], [39, 36], [40, 50], [22, 50], [20, 36]], m.robe); relight(s, m.robe, 28, 24, 18, 26, { max: 3 });
  holes(s, m.robe, [[31, 43, 3.4]], 7, hs); holes(s, m.robeD, [[17, 47, 2.1]], 9, hs);
  tube(s, [[31, 26], [34, 33], [40, 34]], 2.8, 3, m.sleeve); relight(s, m.sleeve, 30, 26, 12, 10, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  s.poly([[40, 29], [43.4, 28.4], [44, 35.6], [40.6, 36.4]], m.hand); relight(s, m.hand, 41, 30, 3, 5);
  s.poly([[25, 9], [32, 5], [38, 9], [41, 20], [39, 27], [31, 29], [24, 26], [23, 18]], m.hood); relight(s, m.hood, 28, 10, 16, 16, { max: 3 });
  s.ell(36.6, 17.4, 3.4, 7, m.skin); s.ell(39.2, 19, 1.4, 2, m.skin); soft(s, m.skin, 35, 14, 5, 8); contact(s, m.skin, m.hood, 0);
  s.outline();
  gaps(s, hs, c); threads(s, 11, 40, 51, c.thread, 5, 10, 8);
  stroke(s, 37, 16.8, 39, 17, c.dark, .4); stroke(s, 38.4, 22, 39.8, 21.8, c.dark, .35);
  stroke(s, 18, 57, 17.4, 61, c.needle, .32); fe(s, 18, 57.4, .4, .5, c.dark); };

/* ================================ NULLBLOOM ================================ */
/* a flower that opens onto nothing: seven pointed petals round a black void full of stars (seven darker ones behind),
   a ring of glowing pink stamens, a thick stalk with two curled leaves and roots gripping the ground */
const NULL = { petal: '#9068a8', petalL: '#c8a8ff', stem: '#5e4a7a', leaf: '#62548c', stamen: '#ff9ae8', void: '#0a0814', star: '#ffffff' };
const nullM = (s, c) => mats(s, { pA: hue(c.petal, c.petalL, '#120a1e'), pB: hue(mix(c.petal, c.petalL, .18), c.petalL, '#120a1e'), back: hue(mix(c.petal, '#140a1c', .3), c.petal, '#0c0614'), stem: hue(c.stem, mix(c.stem, c.petalL, .7), '#0e0818'), leaf: hue(c.leaf, mix(c.leaf, c.petalL, .7), '#0e0818'), vd: [c.void, c.void, c.void, mix(c.void, c.petalL, .15), mix(c.void, c.petalL, .25)] });
/* a pointed petal from the centre out along angle a: widest at three fifths, a tip at its length (sx squashes it for a
   flower seen from the side) */
const petal = (s, m, cx, cy, a, L, W, sx = 1) => { const u = [Math.cos(a) * sx, Math.sin(a)], v = [-Math.sin(a) * sx, Math.cos(a)], P = (t, w) => [cx + u[0] * L * t + v[0] * W * w, cy + u[1] * L * t + v[1] * W * w];
  s.poly([P(.15, 0), P(.35, -.75), P(.62, -1), P(.85, -.6), P(1, 0), P(.85, .6), P(.62, 1), P(.35, .75)], m); };
const bloom = (s, m, cx, cy, L, sx) => { for (let i = 0; i < 7; i++) petal(s, m.back, cx, cy, (i + .5) / 7 * Math.PI * 2 - Math.PI / 2, L * 1.08, 4.6, sx); relight(s, m.back, cx - 4, cy - 6, L + 4, L + 4, { max: 3 });
  for (let i = 0; i < 7; i++) petal(s, i % 2 ? m.pB : m.pA, cx, cy, i / 7 * Math.PI * 2 - Math.PI / 2, L, 4.8, sx);
  relight(s, m.pA, cx - 4, cy - 5, L + 2, L + 2); relight(s, m.pB, cx - 4, cy - 5, L + 2, L + 2); petalFold(s, [m.pA, m.pB], cx, cy, L, sx, 4); petalFold(s, [m.back], cx, cy, L * 1.08, sx, 3, .5);
  contact(s, [m.pA, m.pB], m.back, 1); contact(s, m.pA, m.pB, 1); };
/* each petal folded along its midrib and cupped toward us: the half facing the top-left light is a lit plane, the other
   half shade, the midrib a crease, the tip catching the light and the base sinking into the void (n petals, offset off) */
const petalFold = (s, ms, cx, cy, L, sx, top, off = 0) => { const lx = -.5, ly = -.62, lz = .6;
  for (const m of ms) grain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null; const dx = (fx + .5 - cx) / sx, dy = fy + .5 - cy, r = Math.hypot(dx, dy), t = Math.atan2(dy, dx) + Math.PI / 2, step = Math.PI * 2 / 7;
    const i = Math.round(t / step - off), a = (i + off) * step - Math.PI / 2, del = t - (i + off) * step, ux = Math.cos(a), uy = Math.sin(a), side = del < 0 ? -1 : 1, q = Math.min(1, r / L);
    let nx = side * -uy * .62 - ux * .3 * q, ny = side * ux * .62 - uy * .3 * q; const nz = .72, n = Math.hypot(nx, ny, nz); nx /= n; ny /= n;
    const lam = nx * lx + ny * ly + nz / n * lz, crease = Math.abs(del) * r < .55 && q > .3 && q < .85;
    let st = lam > .7 ? 3 : lam > .42 ? 2 : 1; if (q > .74 && lam > .42) st++; if (q < .52) st = Math.max(1, st - 1); if (crease) st = Math.max(1, Math.min(st, 2) - (side > 0 ? 1 : 0)); return Math.min(top, st); }); };
/* the stalk as a cylinder: lit down its left, a bright line where it faces the light, shade down its right */
const stemLight = (s, m) => { const W = s.W, H = s.H; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { if (s.m[Y * W + X] !== m || (X > 0 && s.m[Y * W + X - 1] === m)) continue;
  let n = 0; while (X + n < W && s.m[Y * W + X + n] === m) n++; for (let j = 0; j < n; j++) { const i = Y * W + X + j, f = n > 1 ? j / (n - 1) : .5; if (!(s.l[i] > 0)) continue;
    s.l[i] = f < .12 ? 3 : f < .42 ? (n >= 4 ? 4 : 3) : f < .7 ? 2 : 1; } } };
const nullF = c => s => { const m = nullM(s, c);
  tube(s, [[32, 30], [33, 42], [31, 52], [32, 57]], 2.6, 2.2, m.stem); for (const d of [-5, -2, 2, 5]) tube(s, [[32, 56], [32 + d * 1.6, 59.4]], 1, .5, m.stem);
  for (const d of [-1, 1]) { tube(s, [[32, 46], [32 + d * 8, 44], [32 + d * 13, 47], [32 + d * 11, 51]], 2.6, .6, m.leaf); }
  relight(s, m.leaf, 30, 42, 14, 8); stemLight(s, m.stem);
  bloom(s, m, 32, 22, 16, 1);
  s.ell(32, 22, 6.8, 6.6, m.vd, { flat: 2 });
  s.outline();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; fe(s, 32 + Math.cos(a) * 7.6, 22 + Math.sin(a) * 7.4, .65, .65, c.stamen); }
  specks(s, [27, 17.6, 37, 26.6], 7, [c.star, mix(c.star, c.petalL, .5)], 51, .35); fe(s, 30, 20.4, .55, .55, c.star); };
const nullS = c => s => { const m = nullM(s, c);
  tube(s, [[28, 32], [27, 42], [30, 52], [29, 57]], 2.6, 2.2, m.stem); for (const d of [-5, -2, 2, 5]) tube(s, [[29, 56], [29 + d * 1.6, 59.4]], 1, .5, m.stem);
  tube(s, [[28, 46], [20, 44], [15, 47], [17, 51]], 2.6, .6, m.leaf); tube(s, [[29, 40], [37, 37], [42, 40], [40, 44]], 2.4, .6, m.leaf);
  relight(s, m.leaf, 28, 38, 14, 10); stemLight(s, m.stem);
  bloom(s, m, 34, 22, 16, .5);
  s.ell(36.6, 22, 3.6, 6.6, m.vd, { flat: 2 });
  s.outline();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; fe(s, 36.6 + Math.cos(a) * 4.2, 22 + Math.sin(a) * 7.4, .6, .6, c.stamen); }
  specks(s, [34.6, 17, 38.6, 27], 5, [c.star, mix(c.star, c.petalL, .5)], 53, .35); };

/* ================================ SEA HAG ================================ */
/* a hunched old woman of the tide line: a big head under long kelp hair, a hooked nose, one eye bigger than the other,
   a necklace of shells over a net shawl, webbed feet, leaning on a driftwood staff topped with a starfish */
const HAG = { skin: '#7aa088', hair: '#2e5a40', shawl: '#5a8a6a', net: '#a8c098', dress: '#3a4a50', shell: '#ead0bc', wood: '#8a7058', star: '#e8804a', eye: '#f0e070' };
const hagM = (s, c) => mats(s, { skin: [c.skin, { lo: .38 }], face: [c.skin, { lo: .38 }], hair: [c.hair, { hi: .38 }], shawl: [c.shawl, { hi: .34 }], dress: [c.dress, { hi: .32 }], shell: c.shell, wood: [c.wood, { lo: .4 }], star: [c.star, { hi: .42 }] });
const net = (s, m, box) => paint(s, m, m, 3, (px, py) => Math.abs(((px + py) % 3.2) - 1.6) < .28 || Math.abs(((px - py + 64) % 3.2) - 1.6) < .28, box);
const starfish = (s, m, x, y, r) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; tube(s, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 1.4, .5, m); } };
const hagF = c => s => { const m = hagM(s, c);
  tube(s, [[47, 22], [48, 58.6]], 1.2, 1.1, m.wood); starfish(s, m.star, 47, 18, 4.4);
  s.ell(25, 58.4, 3.6, 1.6, m.skin); s.ell(39, 58.4, 3.6, 1.6, m.skin);
  s.poly([[22, 32], [42, 32], [45, 46], [46, 57], [18, 57], [19, 46]], m.dress); s.edges(m.dress); relight(s, m.dress, 28, 36, 18, 22, { max: 3 });
  s.poly([[19, 28], [45, 28], [47, 40], [32, 44], [17, 40]], m.shawl); relight(s, m.shawl, 28, 28, 18, 12, { max: 3 }); net(s, m.shawl, [17, 28, 47, 44]);
  tube(s, [[43, 33], [46, 30]], 2.2, 1.8, m.shawl); s.ell(47, 29.4, 2.2, 2, m.skin);
  tube(s, [[20, 34], [22, 40]], 2.2, 1.8, m.shawl); s.ell(22.4, 41.4, 2, 1.9, m.skin);
  tube(s, [[20, 14], [16, 28], [17, 40]], 3.2, 1.4, m.hair); tube(s, [[44, 14], [48, 26], [46, 36]], 3.2, 1.4, m.hair);
  s.ell(32, 18, 10.4, 10, m.face); soft(s, m.face, 30, 15, 12, 12);
  dome(s, 32, 14, 12, 8, m.hair); for (const x of [22, 27, 37, 42]) tube(s, [[x, 13], [x + (x < 32 ? -1 : 1), 21]], 1.8, .7, m.hair); relight(s, m.hair, 28, 8, 20, 30, { max: 3 });
  for (let i = 0; i < 7; i++) { const a = Math.PI * (.15 + i * .117); s.ell(32 + Math.cos(a) * 8.6, 26 + Math.sin(a) * 3.6, 1.1, 1, m.shell); }
  s.poly([[31, 18], [34.6, 22.4], [33, 23.6], [30.6, 22]], m.face);
  s.outline();
  eye(s, 27.6, 18, { rx: 1.3, ry: 1.5, iris: c.eye }); eye(s, 36.6, 18.4, { rx: .8, ry: 1, iris: c.eye });
  stroke(s, 25, 15.6, 29.6, 16.2, '#1e2a20', .5); stroke(s, 38.6, 16.2, 35, 16.6, '#1e2a20', .5); stroke(s, 29, 25, 35, 24.6, MOUTH, .45); fe(s, 33.6, 25.6, .4, .6, TOOTH);
  for (const x of [22.4, 24.6, 27, 37, 39.4, 41.6]) stroke(s, x, 59.6, x, 60.6, '#3a5a48', .35); };
const hagS = c => s => { const m = hagM(s, c);
  s.ell(24, 58.4, 3.4, 1.6, m.skin);
  s.poly([[20, 34], [38, 34], [42, 46], [44, 57], [16, 57], [17, 46]], m.dress); s.edges(m.dress); relight(s, m.dress, 26, 36, 18, 22, { max: 3 });
  s.poly([[16, 26], [36, 28], [42, 40], [26, 44], [14, 38]], m.shawl); relight(s, m.shawl, 24, 26, 18, 12, { max: 3 }); net(s, m.shawl, [14, 26, 42, 44]);
  s.ell(40, 58.4, 4, 1.7, m.skin);
  tube(s, [[16, 16], [12, 28], [14, 40]], 3.4, 1.4, m.hair);
  s.ell(32, 20, 9.6, 9.6, m.face); s.ell(39, 23, 3, 3, m.face); soft(s, m.face, 31, 17, 11, 11);
  s.poly([[40, 20], [45.4, 25.4], [41.4, 26.2]], m.face);
  dome(s, 28, 16, 11, 8, m.hair); tube(s, [[20, 14], [18, 26]], 3, 1, m.hair); tube(s, [[25, 13], [24, 23]], 2, .8, m.hair); relight(s, m.hair, 24, 10, 18, 26, { max: 3 });
  for (let i = 0; i < 4; i++) s.ell(34 + i * 1.6, 29 + i * .5, 1.1, 1, m.shell);
  tube(s, [[32, 33], [42, 33], [46, 31]], 2.2, 1.8, m.shawl); s.ell(47.4, 30.6, 2.2, 2, m.skin);
  tube(s, [[48, 20], [51, 58.6]], 1.2, 1.1, m.wood); starfish(s, m.star, 48, 16, 4.4);
  s.outline();
  eye(s, 38, 19.4, { rx: 1.3, ry: 1.5, iris: c.eye }); stroke(s, 35.6, 17, 40, 17.6, '#1e2a20', .5); stroke(s, 38.6, 27, 42.4, 26.6, MOUTH, .45);
  for (const x of [42.6, 44.4]) stroke(s, x, 59.6, x + .4, 60.6, '#3a5a48', .35); };

/* ================================ REEF SERPENT ================================ */
/* a sea serpent come ashore and coiled on the sand (one pose in both views): a long teal body with a coral-orange belly
   and a spined fin down its back, coral growing on its coils, a dragonish head with webbed fins for ears, barbels and a mouth of needles */
const REEF = { scale: '#3a8a8a', belly: '#f0c880', fin: '#e8704a', spot: '#8ae0d0', coral: '#f08aa0', eye: '#f0e040' };
const reefM = (s, c) => mats(s, { scale: [c.scale, { hi: .4, gl: .72 }], scaleB: [mix(c.scale, '#0a1a20', .3), { hi: .35 }], head: [c.scale, { hi: .4, gl: .72 }], belly: [c.belly, { lo: .38 }], fin: [c.fin, { hi: .4 }], coral: c.coral });
const spines = (s, m, path, h, n, d = -1) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, k = Math.floor(t * (path.length - 1)), u = t * (path.length - 1) - k, a = path[k], b = path[Math.min(k + 1, path.length - 1)], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  s.poly([[x - 1.6, y], [x + .4, y + d * h * (.7 + .3 * Math.sin(i))], [x + 1.6, y]], m); } };
const reefF = c => s => { const m = reefM(s, c);
  ring(s, m.scaleB, 32, 52, 14, 3.4, 3.8, Math.PI, 2 * Math.PI); ring(s, m.scale, 32, 52, 14, 3.4, 4);
  ring(s, m.scaleB, 30, 46, 10, 2.6, 3.4, Math.PI, 2 * Math.PI); ring(s, m.scale, 30, 46, 10, 2.6, 3.6);
  contact(s, m.scale, m.scaleB, 1);
  tube(s, [[35, 44], [38, 36], [32, 30], [32, 22]], 4.6, 3.8, m.scale); tube(s, [[35, 44], [38, 36], [32, 30], [32, 22]], 2.2, 1.6, m.belly);
  relight(s, m.scale, 30, 32, 14, 24, { max: 3 });
  for (const d of [-1, 1]) { s.poly([[32 + d * 4, 14], [32 + d * 14, 8], [32 + d * 13, 14], [32 + d * 15, 18], [32 + d * 6, 20]], m.fin); }
  s.ell(32, 17, 7, 6.4, m.head); s.poly([[26, 18], [38, 18], [36, 24.6], [28, 24.6]], m.head); soft(s, m.head, 30, 14, 8, 8);
  for (const [x, y, r] of [[22, 50, 2], [42, 49, 1.6], [26, 44, 1.3]]) s.ell(x, y, r, r * .8, m.coral);
  s.outline();
  for (const d of [-1, 1]) for (const t of [.3, .6, .85]) stroke(s, 32 + d * 5, 15.6, 32 + d * (5 + 9 * t), 9 + (1 - t) * 4, mix(c.fin, '#3a1008', .45), .3);
  stroke(s, 28.4, 23.6, 35.6, 23.6, MOUTH, .5); for (const x of [29.4, 31, 33, 34.6]) stroke(s, x, 23.6, x, 24.8, TOOTH, .3);
  stroke(s, 27.6, 22.4, 25, 27.4, c.fin, .35); stroke(s, 36.4, 22.4, 39, 27.4, c.fin, .35);
  eye(s, 28.8, 17, { rx: 1, ry: 1.2, iris: c.eye }); eye(s, 35.2, 17, { rx: 1, ry: 1.2, iris: c.eye });
  specks(s, [18, 26, 46, 56], 12, [c.spot], 61, .5); };
const reefS = c => s => { const m = reefM(s, c);
  /* coiled on the shore as in the front: two coils, the tail tip tucked out behind, the neck rising in an S with the
     belly down its front and the spined fin down its back, the head forward with its webbed ear fin swept back */
  tube(s, [[16, 54], [9, 55.4], [5, 53.4]], 2.6, 1, m.scaleB); s.poly([[6, 53.6], [1.6, 49.6], [3, 54], [1.6, 58], [6, 55]], m.fin);
  ring(s, m.scaleB, 28, 52, 15, 3.4, 3.8, Math.PI, 2 * Math.PI); ring(s, m.scale, 28, 52, 15, 3.4, 4);
  ring(s, m.scaleB, 27, 46, 11, 2.6, 3.4, Math.PI, 2 * Math.PI); ring(s, m.scale, 27, 46, 11, 2.6, 3.6);
  contact(s, m.scale, m.scaleB, 1);
  const neck = [[31, 44], [36.6, 37], [36.6, 29], [41.4, 22]];
  for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, k = Math.min(2, Math.floor(t * 3)), u = t * 3 - k, x = neck[k][0] + (neck[k + 1][0] - neck[k][0]) * u - 4, y = neck[k][1] + (neck[k + 1][1] - neck[k][1]) * u;
    s.poly([[x + 1, y - 1.8], [x - 4 - (i % 2), y - 1.4], [x + 1, y + 1.4]], m.fin); }
  tube(s, neck, 4.6, 3.8, m.scale); tube(s, neck.map(([x, y]) => [x + 2.6, y + .4]), 1.8, 1.4, m.belly);
  relight(s, m.scale, 26, 34, 18, 22, { max: 3 });
  s.poly([[44, 14], [33, 8], [36, 13.4], [32.6, 17.6], [42, 20.6]], m.fin);
  s.ell(45.4, 17.4, 6, 6.2, m.head); s.poly([[45, 15.2], [55.6, 18.2], [55.6, 22.2], [49, 24.6], [43.4, 23.6]], m.head); soft(s, m.head, 44, 16, 7, 6);
  for (const [x, y, r] of [[18, 51, 1.8], [31, 53, 1.4], [24, 44.6, 1.3]]) s.ell(x, y, r, r * .8, m.coral);
  s.outline();
  for (const t of [.3, .6, .85]) stroke(s, 43, 15.4, 43 - 9 * t, 9.4 + t * 4, mix(c.fin, '#3a1008', .45), .3);
  stroke(s, 48, 22.4, 55.4, 22, MOUTH, .5); for (const x of [50, 52, 54]) stroke(s, x, 22.2, x, 23.4, TOOTH, .3); stroke(s, 50.4, 23.6, 51.4, 28.4, c.fin, .35);
  eye(s, 48.8, 17.4, { rx: 1, ry: 1.2, iris: c.eye });
  specks(s, [6, 26, 48, 56], 12, [c.spot], 63, .5); };

/* ================================ ICE WIGHT ================================ */
/* a frozen king's ghost: a crown of icicles on a gaunt blue face with burning cold eyes, a frost-rimed mantle over
   old pauldrons, a sword of ice held low, the body fading below into a tail of frost and hanging icicles */
const WIGHT = { frost: '#a8c8e0', armour: '#6a7a98', robe: '#4a5a7a', skin: '#c8d8ec', ice: '#e0f8ff', eye: '#9ff0ff', blade: '#c8f0ff' };
const wightM = (s, c) => mats(s, { robe: [c.robe, { hi: .4, gl: .7 }], sleeve: [c.robe, { hi: .4, gl: .7 }], robeL: [c.frost, { hi: .4, gl: .8 }], armour: [c.armour, { hi: .42, gl: .75 }], skin: [c.skin, { lo: .4 }], hand: [c.skin, { lo: .4 }], ice: [c.ice, { hi: .5, gl: .9 }], blade: [c.blade, { hi: .5, gl: .9 }] });
const icicles = (s, m, x0, x1, y, n, L, seed) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, l = L * (.5 + hash(i, seed) * .6); s.poly([[x - 1, y], [x, y + l], [x + 1, y]], m); } };
/* a gaunt skull-like face: high cheekbones over a narrow jaw */
const wightFace = (s, m, cx, cy, side) => { if (side) { s.ell(cx, cy, 6.2, 7, m.skin); s.poly([[cx - 2, cy + 3], [cx + 5.6, cy + 1], [cx + 4.6, cy + 7.4], [cx, cy + 8.6], [cx - 3, cy + 6]], m.skin); }
  else { s.ell(cx, cy, 7, 7, m.skin); s.poly([[cx - 5.6, cy + 2], [cx + 5.6, cy + 2], [cx + 3, cy + 8.4], [cx, cy + 9.4], [cx - 3, cy + 8.4]], m.skin); } soft(s, m.skin, cx - 2, cy - 3, 8, 10); };
const crown = (s, m, x0, x1, y, hs) => { s.rect(x0, y, x1 - x0, 2.4, m); hs.forEach((h, i) => { const x = x0 + 1.4 + (x1 - x0 - 2.8) * i / (hs.length - 1); s.poly([[x - 1.5, y + .4], [x, y - h], [x + 1.5, y + .4]], m); }); };
const wightF = c => s => { const m = wightM(s, c);
  s.poly([[18, 26], [46, 26], [47, 40], [42, 48], [37, 53], [32, 59], [27, 53], [22, 48], [17, 40]], m.robe); relight(s, m.robe, 28, 30, 18, 24, { max: 3 });
  paint(s, m.robe, m.robe, 1, (px, py) => Math.abs(((px - (py - 26) * .15) % 4.6) - 2.3) < .35 && py > 34, [17, 34, 47, 59]);
  icicles(s, m.ice, 22, 42, 46, 7, 6, 3);
  for (const d of [-1, 1]) s.poly([[32 + d * 12, 27], [32 + d * 16, 30], [32 + d * 17.4, 42], [32 + d * 12, 44], [32 + d * 11, 34]], m.sleeve);
  relight(s, m.sleeve, 28, 28, 20, 16, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  s.poly([[17, 25], [47, 25], [46, 30], [32, 33.4], [18, 30]], m.robeL); relight(s, m.robeL, 28, 25, 16, 6);
  s.ell(20, 27.6, 4.4, 3, m.armour); s.ell(44, 27.6, 4.4, 3, m.armour);
  for (const d of [-1, 1]) for (const k of [-1.2, 0, 1.2]) tube(s, [[32 + d * 15, 43], [32 + d * (15 + k * .6), 47]], .55, .35, m.hand);
  s.poly([[46.4, 44], [48.6, 44], [48.4, 58], [47.5, 60], [46.6, 58]], m.blade); s.rect(44, 43, 7, 1.4, m.armour);
  wightFace(s, m, 32, 16.6, false);
  crown(s, m.ice, 24.6, 39.4, 9.6, [5, 8, 11, 8, 5]);
  s.outline();
  fe(s, 28.8, 17.2, 2, 1.6, '#1a2438'); fe(s, 35.2, 17.2, 2, 1.6, '#1a2438'); glow(s, 28.8, 17.2, c.eye, .9, .8); glow(s, 35.2, 17.2, c.eye, .9, .8);
  stroke(s, 26.6, 21, 28.6, 22.6, '#7a8aa8', .3); stroke(s, 37.4, 21, 35.4, 22.6, '#7a8aa8', .3);
  stroke(s, 29.6, 23.4, 34.4, 23.4, '#2a3448', .4); for (const x of [30.6, 32, 33.4]) stroke(s, x, 23.4, x, 24.4, '#e8f0f8', .22);
  for (const [x, l] of [[29.6, 3], [31, 4.4], [32.6, 5], [34.2, 3.4]]) stroke(s, x, 25, x + .2, 25 + l, '#e0f4ff', .3);
  specks(s, [14, 6, 50, 60], 10, ['#ffffff', '#dff4ff'], 71, .45); };
const wightS = c => s => { const m = wightM(s, c);
  s.poly([[22, 26], [40, 26], [42, 38], [38, 46], [30, 52], [22, 56], [14, 59], [18, 52], [16, 46], [20, 38]], m.robe); relight(s, m.robe, 28, 30, 18, 24, { max: 3 });
  paint(s, m.robe, m.robe, 1, (px, py) => Math.abs(((px + (py - 26) * .3) % 4.6) - 2.3) < .35 && py > 34, [14, 34, 42, 59]);
  icicles(s, m.ice, 20, 38, 46, 6, 6, 5);
  s.poly([[20, 25], [42, 25], [42, 30], [30, 33.4], [20, 30]], m.robeL); relight(s, m.robeL, 28, 25, 16, 6);
  s.ell(35, 27.6, 4.6, 3.2, m.armour);
  s.poly([[32, 27], [39, 29], [43, 41], [41.4, 44], [36, 44], [33, 35]], m.sleeve); relight(s, m.sleeve, 35, 28, 10, 16, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  for (const k of [-1.2, 0, 1.2]) tube(s, [[42.5 + k * .8, 40.6], [42.5 + k * .9, 43.4]], .55, .35, m.hand);
  s.poly([[41.4, 44], [43.6, 44], [43.4, 58], [42.5, 60], [41.6, 58]], m.blade); s.rect(39.6, 43, 6.2, 1.4, m.armour);
  wightFace(s, m, 34, 16.6, true);
  crown(s, m.ice, 27, 39, 9.6, [5, 8, 11, 7]);
  s.outline();
  fe(s, 37.8, 17.2, 1.8, 1.6, '#1a2438'); glow(s, 38, 17.2, c.eye, .9, .8); stroke(s, 36.6, 21.4, 38.6, 22.6, '#7a8aa8', .3); stroke(s, 37.6, 23.4, 40.2, 23, '#2a3448', .4);
  for (const [x, l] of [[35.6, 3.4], [37, 4.6], [38.6, 3.6]]) stroke(s, x, 25, x - .3, 25 + l, '#e0f4ff', .3);
  specks(s, [10, 6, 50, 60], 10, ['#ffffff', '#dff4ff'], 73, .45); };

/* ================================ GIANT LEECH ================================ */
/* a fen leech the length of a man, reared up to feed: a slick, ringed body (each ring one step darker at its seam), a
   pale belly and an amber stripe down each side, the tail coiled flat on the ground, and the head flared into a round
   sucker whose lip is set with rings of little teeth round a dark throat; wet glints catch the light down its left */
const LEECH = { body: '#5e464a', lite: '#c8aca4', stripe: '#c88e3a', belly: '#8e6a5c', mouth: '#d07070', tooth: '#f6e8d8', wet: '#f0f4ec', throat: '#1e0c10' };
const leechM = (s, c) => mats(s, { body: hue(c.body, c.lite, '#120a0c'), head: hue(c.body, c.lite, '#120a0c'), stripe: hue(c.stripe, '#ffe0a0', '#2a1408'), belly: hue(c.belly, mix(c.belly, '#fff0e0', .55), '#1a0e0e'), mouth: hue(c.mouth, '#ffd0c8', '#3a1014') });
/* the ringed body lit as a slick cylinder from the top left: a bright ridge down its lit side (its back, seen from the
   side; its left flank, seen from the front), the core shadow down the other side with a rim of reflected light at its
   edge, and every ring a dark seam then a lit bulge, so the rings read at the leech's small size on the stage */
const ringLight = (s, m, A1, gap) => { for (const mm of [m.body, m.belly, m.stripe]) grain(s, mm, (x, y, l, fx, fy) => { if (l === 0) return null; const q = A1.sp(fx + .5, fy + .5); if (q.e > q.r + 1.2) return null;
  const u = Math.max(-1, Math.min(1, q.d / q.r)), ph = ((q.t % gap) + gap) % gap;
  let st = u < -.6 ? (mm === m.body ? 4 : 3) : u < -.18 ? 3 : u < .42 ? 2 : u < .84 ? 1 : 2;
  if (ph < .75) st = Math.max(1, st - 1); else if (ph < 1.35 && u < .5) st = Math.min(4, st + 1); return st; }); };
/* where a point sits along a body's spine: t the length from the first point, d the signed distance across it (positive
   to the right of the direction of travel), r the body's radius there (r0 at the start to r1 at the end) */
const spine = (pts, r0, r1) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1; seg.push([ax, ay, bx, by, l, L]); L += l; }
  return (px, py) => { let best = null; for (const [ax, ay, bx, by, l, l0] of seg) { const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / (l * l))), cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, e = Math.hypot(px - cx, py - cy);
    if (!best || e < best.e) best = { e, t: l0 + t * l, d: ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / l }; } best.r = r0 + (r1 - r0) * best.t / L; return best; }; };
/* move the light of a material's pixels by dl steps where f (rings, seams), keeping the volume under them */
const shade = (s, on, dl, f, box) => { const ms = Array.isArray(on) ? on : [on]; A.fineEach(s, box[0], box[1], box[2], box[3], (px, py, X, Y) => { if (X < 0 || Y < 0 || X >= s.W || Y >= s.H) return; const i = Y * s.W + X; if (!ms.includes(s.m[i]) || !(s.l[i] > 0)) return; if (f(px, py)) s.l[i] = Math.max(1, Math.min(4, s.l[i] + dl)); }); };
/* a ringed body along a spine: the belly down its middle (belly 'mid', seen from the front) or along one side, a
   stripe beside it; seams() darkens a seam every gap once the body is lit */
const annelid = (s, m, pts, r0, r1, gap, o = {}) => { const sp = spine(pts, r0, r1), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), R = Math.max(r0, r1) + 1, box = [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R], mid = o.belly === 'mid', side = o.belly || 1;
  tube(s, pts, r0, r1, m.body);
  paint(s, m.body, m.belly, 2, (px, py) => { const q = sp(px, py), u = q.d / q.r; return mid ? Math.abs(u) < .36 : u * side > .3; }, box);
  paint(s, [m.body, m.belly], m.stripe, 2, (px, py) => { const q = sp(px, py), u = q.d / q.r; return mid ? Math.abs(Math.abs(u) - .6) < .1 : Math.abs(u * side + .2) < .13; }, box);
  return { sp, box, seams: () => shade(s, [m.body, m.belly, m.stripe], -1, (px, py) => { const q = sp(px, py); return ((q.t % gap) + gap) % gap < .8; }, box) }; };
const leechF = c => s => { const m = leechM(s, c);
  /* the tail coiled flat behind and round to the left */
  tube(s, [[24, 56.4], [15, 57], [10.4, 55.2], [14, 53.2], [24, 52.6]], 3.4, 1.6, m.body); relight(s, m.body, 16, 52, 10, 6, { max: 3 });
  shade(s, m.body, -1, (px, py) => ((px * 1.1) % 2.6) < .5, [8, 50, 26, 60]);
  s.ell(33, 57, 11, 3.2, m.body); relight(s, m.body, 30, 54, 12, 5, { max: 3 });
  /* the reared column, ringed, its belly to us */
  const A1 = annelid(s, m, [[33, 57], [31, 50], [29.6, 42], [30.4, 34], [32.6, 27]], 7.4, 5, 2.6, { belly: 'mid' });
  ringLight(s, m, A1, 2.6);
  /* the sucker, flared and tipped towards us */
  s.ell(33.4, 20.4, 10.4, 8.8, m.head); soft(s, m.head, 30.6, 17, 11, 10); contact(s, m.head, [m.body, m.belly, m.stripe], 1);
  s.ell(33.6, 21, 7.6, 6.4, m.mouth); relight(s, m.mouth, 35, 23.4, 8, 7, { max: 3 });
  s.outline();
  fe(s, 33.7, 21.4, 3.5, 3, c.throat); fe(s, 34.2, 22.2, 1.8, 1.3, mix(c.throat, c.mouth, .3));
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; stroke(s, 33.6 + Math.cos(a) * 7.1, 21 + Math.sin(a) * 6, 33.6 + Math.cos(a) * 5.5, 21 + Math.sin(a) * 4.6, c.tooth, .42); }
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + .25; stroke(s, 33.7 + Math.cos(a) * 4.5, 21.4 + Math.sin(a) * 3.9, 33.7 + Math.cos(a) * 3.5, 21.4 + Math.sin(a) * 3, mix(c.tooth, '#b08080', .3), .3); }
  /* wet glints: on the lip, down the lit side of the column, on the coil */
  for (const [x, y, rx, ry] of [[27.4, 15.4, 1.5, .55], [30.4, 13.2, .7, .4], [25.6, 33.4, .5, 1.3], [25, 41, .5, 1.1], [26.2, 48, .5, 1], [14.4, 53.6, .9, .4], [26, 54.8, 1.2, .4]]) fe(s, x, y, rx, ry, c.wet); };
const leechS = c => s => { const m = leechM(s, c);
  /* reared up to feed, as in the front: the tail lies back along the ground, the column rises as tall as the front's
     and the sucker at its top is turned to its prey */
  const A1 = annelid(s, m, [[6, 57], [14, 56.6], [22, 56.8], [29, 55.4], [33.6, 50], [34.6, 42], [34.2, 34], [36, 27.6]], 2.6, 6.6, 2.7, { belly: 1 });
  ringLight(s, m, A1, 2.7);
  s.ell(6, 57.2, 3, 2.2, m.body); form(s, m.body, 5, 55.4, 4, 3, { max: 3, reach: 1.05 });
  /* the head sucker turned three-quarters to the right: a flared rim round the toothed mouth */
  tube(s, [[35.6, 30], [38.6, 22.6]], 5.6, 6.2, m.head);
  s.ell(42, 19, 6.6, 9, m.head); form(s, m.head, 40, 16.8, 8, 10.4, { reach: 9 }); contact(s, m.head, [m.body, m.belly, m.stripe], 0);
  s.ell(43.8, 19.4, 4.4, 6.8, m.mouth); relight(s, m.mouth, 45.4, 21.8, 5.2, 7.4, { max: 3 }); paint(s, m.mouth, m.mouth, 4, (px, py) => { const d = Math.hypot((px - 43.8) / 4.4, (py - 19.4) / 6.8); return d > .86 && py < 20.8; }, [38, 10, 50, 28]);
  s.outline();
  fe(s, 44.2, 19.8, 2.1, 3.3, c.throat); fe(s, 44.8, 20.8, 1, 1.5, mix(c.throat, c.mouth, .3));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(s, 43.8 + Math.cos(a) * 4, 19.4 + Math.sin(a) * 6.3, 43.8 + Math.cos(a) * 2.9, 19.4 + Math.sin(a) * 4.6, c.tooth, .42); }
  for (const [x, y, rx, ry] of [[38.4, 12.8, 1.3, .5], [36.8, 15.8, .45, .8], [29.4, 34, .5, 1.3], [29.2, 42, .5, 1.1], [29.6, 49, .5, 1], [24, 53.4, 1.2, .4], [12, 53.4, 1, .4]]) fe(s, x, y, rx, ry, c.wet); };

/* ================================ FEN GHOUL ================================ */
/* a starved thing that runs on all fours: a big hairless head low between bony shoulders, a wide mouth of needle
   teeth, glowing eyes under lank weed, ribs showing, long arms planted on clawed hands, frog-bent legs */
const GHOUL = { skin: '#7a8a6a', dark: '#4a5a40', weed: '#3e5a32', claw: '#e8e0c8', eye: '#d8f070', rag: '#5a4a3a' };
const ghoulM = (s, c) => mats(s, { skin: [c.skin, { lo: .4 }], head: [c.skin, { lo: .4 }], skinF: [mix(c.skin, '#141a10', .35), { lo: .4 }], weed: [c.weed, { hi: .4 }], rag: c.rag });
const ribs = (s, m, cx, y0, n, w) => paint(s, m, m, 1, (px, py) => { for (let i = 0; i < n; i++) { const y = y0 + i * 2.4 + Math.abs(px - cx) * .25; if (Math.abs(py - y) < .35 && Math.abs(px - cx) > 1 && Math.abs(px - cx) < w) return true; } return false; }, [cx - w, y0, cx + w, y0 + n * 2.4 + w]);
const ghoulF = c => s => { const m = ghoulM(s, c);
  /* on all fours as in the profile, seen head-on: the frog-bent hind legs splayed behind, the lean body foreshortened
     behind the low head with the bony shoulder blades and the top of the spine showing over it, the ribs under the
     chest, the long thin forelegs planted on clawed hands, the head thrust forward at shoulder height */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 6, 44], [32 + d * 14, 46], [32 + d * 13, 52], [32 + d * 15, 58]], 2.6, 1.8, m.skinF); s.ell(32 + d * 15.4, 58.4, 2.8, 1.4, m.skinF); }
  s.ell(32, 40, 9, 6.6, m.skin); relight(s, m.skin, 29, 36, 11, 9, { max: 3 });
  paint(s, m.skin, m.skin, 3, (px, py) => [[25.4, 34.6], [38.6, 34.6], [32, 33.6]].some(([x, y]) => Math.hypot(px - x, py - y) < 1.1), [22, 32, 42, 37]);
  ribs(s, m.skin, 32, 43, 3, 6);
  s.poly([[28, 47], [36, 47], [35, 50], [29, 50]], m.rag);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 7.4, 37], [32 + d * 11.6, 47], [32 + d * 11, 57.6]], 2.4, 1.8, m.skin); s.ell(32 + d * 11.4, 58.4, 3.2, 1.6, m.skin); }
  s.ell(32, 38.6, 7.2, 6.4, m.head); s.ell(32, 42.6, 4.8, 2.8, m.head); soft(s, m.head, 30, 36, 8, 8); contact(s, m.head, m.skin, 0);
  for (const x of [26.4, 29, 31.4, 33.8, 36.4]) tube(s, [[x, 32.8 + Math.abs(x - 32) * .1], [x + (x - 32) * .12, 37.6 + (Math.round(x * 7) % 3)]], 1.1, .5, m.weed);
  s.outline();
  for (const d of [-1, 1]) for (const k of [-1.6, 0, 1.6]) stroke(s, 32 + d * 11.4 + k, 59, 32 + d * 11.4 + k * 1.3, 60.6, c.claw, .35);
  for (const d of [-1, 1]) for (const k of [-1.2, 1.2]) stroke(s, 32 + d * 15.4 + k, 59, 32 + d * 15.4 + k * 1.3, 60.4, c.claw, .3);
  glow(s, 29.2, 37.6, c.eye, .9, .8); glow(s, 34.8, 37.6, c.eye, .9, .8);
  stroke(s, 27.8, 42, 36.2, 42, MOUTH, .6); for (let i = 0; i < 6; i++) { const x = 28.6 + i * 1.4; stroke(s, x, 41.8, x + .2, 43 + (i % 2) * .4, TOOTH, .25); } };
const ghoulS = c => s => { const m = ghoulM(s, c);
  tube(s, [[22, 42], [14, 46], [16, 52], [13, 58]], 2.6, 1.8, m.skinF); tube(s, [[40, 42], [46, 50], [44, 57.6]], 2, 1.6, m.skinF);
  s.ell(26, 40, 11, 7, m.skin); s.ell(36, 38, 7, 6.6, m.skin); relight(s, m.skin, 26, 35, 16, 10, { max: 3 }); ribs(s, m.skin, 32, 38, 3, 6);
  paint(s, m.skin, m.skin, 3, (px, py) => [18, 22, 26, 30].some(x => Math.hypot(px - x, py - (34 - (x - 18) * .05)) < .9), [16, 32, 32, 36]);
  tube(s, [[20, 42], [12, 44], [14, 51], [10, 58]], 2.8, 1.8, m.skin); s.ell(9, 58.4, 3, 1.5, m.skin);
  tube(s, [[38, 40], [44, 48], [48, 57.6]], 2.4, 1.8, m.skin); s.ell(49.6, 58.4, 3.2, 1.6, m.skin);
  s.poly([[20, 44], [30, 44], [28, 48], [22, 48]], m.rag);
  s.ell(46, 38, 7.4, 6.6, m.head); s.ell(52, 41, 4, 3, m.head); soft(s, m.head, 45, 35, 8, 8); contact(s, m.head, m.skin, 0);
  for (const x of [40, 42.6, 45.2]) tube(s, [[x, 32.6], [x - 3, 39 + (x % 3)]], 1.1, .5, m.weed);
  s.outline();
  for (const k of [0, 1.6, 3.2]) stroke(s, 50 + k, 59, 51 + k * 1.2, 60.6, c.claw, .35); for (const k of [0, 1.6]) stroke(s, 10 + k, 59, 11.4 + k * 1.2, 60.6, c.claw, .35);
  glow(s, 49, 36.8, c.eye, .9, .8);
  stroke(s, 47, 42, 55.6, 41.6, MOUTH, .6); for (let i = 0; i < 5; i++) { const x = 48 + i * 1.6; stroke(s, x, 41.8, x + .2, 43 + (i % 2) * .4, TOOTH, .25); } };

/* ================================ EMBER WRAITH ================================ */
/* what is left when a forge fire is put out with angry words: a column of flame drawn up into tongues round a charred
   skull, an ember heart showing through, arms of fire ending in glowing hands, the tail a thinning wisp of smoke */
const EMBER = { flame: '#e07a3a', hot: '#ffd060', char: '#4a3430', smoke: '#5a4a4a', eye: '#fff0a0' };
const emberM = (s, c) => mats(s, { flame: c.flameR || hot(c.flame), inner: c.innerR || hot(c.hot), arm: c.flameR || hot(c.flame), smoke: [c.smoke, { hi: .35 }], skull: [c.char, { hi: .45, gl: .7 }] });
const tongues = (x0, x1, y, n, h, seed) => { const p = []; for (let i = 0; i <= n * 2; i++) { const x = x0 + (x1 - x0) * i / (n * 2); p.push([x, i % 2 ? y - h * (.6 + .5 * hash(i, seed)) : y]); } return p; };
const emberF = c => s => { const m = emberM(s, c);
  s.poly([[24, 40], [40, 40], [37, 48], [34, 54], [32, 58], [30, 54], [27, 48]], m.smoke); relight(s, m.smoke, 30, 42, 8, 12, { max: 3 });
  s.poly([...tongues(17, 47, 22, 5, 9, 3), [47, 22], [45, 34], [40, 44], [33, 52], [32, 55], [30, 50], [24, 44], [19, 34]], m.flame); relight(s, m.flame, 30, 22, 18, 26, { min: 1 });
  s.poly([...tongues(24, 40, 26, 3, 6, 5), [40, 26], [38, 38], [32, 46], [26, 38]], m.inner); relight(s, m.inner, 32, 32, 8, 12, { min: 1 });
  for (const d of [-1, 1]) { tube(s, [[32 + d * 11, 30], [32 + d * 17, 36], [32 + d * 16, 43]], 2.6, 1.6, m.arm); s.ell(32 + d * 16, 44.4, 2.4, 2.2, m.inner); }
  relight(s, m.arm, 30, 30, 16, 12, { min: 1 });
  s.poly([...tongues(24, 40, 18, 3, 11, 13), [40, 26], [24, 26]], m.flame); relight(s, m.flame, 30, 10, 18, 26, { min: 1 });
  s.ell(32, 21, 6.6, 6.8, m.skull); s.poly([[27.4, 24], [36.6, 24], [35, 29.6], [29, 29.6]], m.skull); soft(s, m.skull, 30, 18, 8, 9);
  s.outline();
  glow(s, 29.4, 21.6, c.eye, 1.2, 1.3); glow(s, 34.6, 21.6, c.eye, 1.2, 1.3);
  fe(s, 32, 24.6, .6, .8, '#1a0c08'); stroke(s, 29.6, 27.4, 34.4, 27.4, '#1a0c08', .45); for (const x of [30.4, 31.6, 32.8]) stroke(s, x, 26.8, x, 28.2, '#e8d0b0', .22);
  stroke(s, 28, 17, 30, 19, '#2a1a14', .25); stroke(s, 36.6, 18.6, 35, 20, '#2a1a14', .25);
  glow(s, 32, 36, c.eye, 1.6, 1.6);
  specks(s, [12, 2, 52, 30], 9, [c.hot, '#fff4c0', c.flame], 31, .45); };
const emberS = c => s => { const m = emberM(s, c);
  s.poly([[24, 40], [36, 40], [30, 48], [20, 54], [10, 57], [16, 50], [22, 46]], m.smoke); relight(s, m.smoke, 26, 42, 10, 10, { max: 3 });
  s.poly([...tongues(20, 44, 22, 4, 9, 7).map(([x, y]) => [x - (22 - y) * .5, y]), [44, 22], [44, 34], [38, 44], [28, 50], [22, 52], [24, 44], [20, 34]], m.flame); relight(s, m.flame, 32, 22, 18, 26, { min: 1 });
  s.poly([...tongues(28, 40, 26, 2, 6, 9), [40, 26], [38, 38], [30, 44], [27, 36]], m.inner); relight(s, m.inner, 33, 32, 8, 12, { min: 1 });
  tube(s, [[38, 30], [44, 36], [44, 43]], 2.6, 1.6, m.arm); s.ell(44.4, 44.4, 2.4, 2.2, m.inner); relight(s, m.arm, 40, 30, 10, 12, { min: 1 });
  s.poly([...tongues(26, 40, 18, 3, 10, 15).map(([x, y]) => [x - (18 - y) * .6, y]), [40, 26], [26, 26]], m.flame); relight(s, m.flame, 32, 10, 18, 26, { min: 1 });
  s.ell(36, 21, 6, 6.8, m.skull); s.poly([[34, 24], [42, 23], [41.4, 28], [36, 29.6], [33, 27]], m.skull); soft(s, m.skull, 34, 18, 8, 9);
  s.outline();
  glow(s, 39.4, 21.6, c.eye, 1.1, 1.3); fe(s, 42, 24.2, .5, .7, '#1a0c08');
  stroke(s, 37.6, 27.4, 41.4, 27, '#1a0c08', .45); for (const x of [38.4, 39.6, 40.8]) stroke(s, x, 26.6, x, 28, '#e8d0b0', .22);
  glow(s, 34, 36, c.eye, 1.4, 1.6);
  specks(s, [10, 2, 50, 30], 9, [c.hot, '#fff4c0', c.flame], 33, .45); };

/* ================================ HARPY ================================ */
/* half bird, half shouting: a chibi woman's head with a nest of wild hair, open mouth, feathered wings for arms, a
   barred breast, a fan of tail feathers and yellow scaly legs, one foot clutching a stolen spoon */
const HARPY = { feath: '#8a6a9a', wing: '#6a4a7a', prim: '#c8a8d8', breast: '#d8c8b8', skin: '#e0b898', hair: '#3a2a4a', leg: '#d8b040', spoon: '#d8dce0', eye: '#4a2a3a' };
const harpyM = (s, c) => mats(s, { feath: [c.feath, { lo: .38 }], breast: [c.breast, { lo: .3 }], wing: c.wing, prim: [c.prim, { hi: .45 }], primD: mix(c.prim, c.wing, .45), covert: c.feath,
  wingF: mix(c.wing, '#140c1c', .35), primF: mix(c.prim, '#2a1a3a', .45), primFD: mix(c.prim, '#1a1028', .55), covertF: mix(c.feath, '#1a1028', .35),
  skin: [c.skin, { lo: .38 }], hair: [c.hair, { hi: .45, gl: .7 }], leg: c.leg, spoon: [c.spoon, { hi: .5, gl: .9 }], tail: [c.wing, { hi: .4 }] });
const harpyHair = (s, m, cx, cy, d) => { const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (.95 + 1.1 * i / 14), r = 10.4 + (i % 2 ? 2.6 : 0) * (.6 + hash(i, 9) * .6); pts.push([cx - d * 1.4 + Math.cos(a) * r * (d ? 1.05 : 1), cy + 1 + Math.sin(a) * r]); }
  pts.push([cx + 8, cy + 8], [cx - 8, cy + 8]); s.poly(pts, m.hair); relight(s, m.hair, cx - 3, cy - 6, 12, 10, { max: 3 }); };
const spoon = (s, m, x, y, a) => { tube(s, [[x, y], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], .5, .5, m.spoon); s.ell(x + Math.cos(a) * 7.4, y + Math.sin(a) * 7.4, 1.6, 1.2, m.spoon); };
const harpyF = c => s => { const m = harpyM(s, c);
  wing(s, m, 25, 31, -1, .8); wing(s, m, 39, 31, 1, .8);
  for (const k of [-1, 0, 1]) tube(s, [[32 + k * 2, 45], [32 + k * 4.6, 52]], 1.8, .6, m.tail);
  tube(s, [[28.6, 46], [28, 53]], .9, .8, m.leg); tube(s, [[35.4, 46], [36, 53]], .9, .8, m.leg);
  spoon(s, m, 36.4, 53.6, .5);
  s.ell(32, 39, 8.4, 8.6, m.feath); s.ell(32, 41, 5.6, 6.4, m.breast); relight(s, m.feath, 29, 34, 10, 11); soft(s, m.breast, 30, 39, 7, 8);
  bars(s, m.breast, m.breast, 1, 0, 1, 2.4, .5, [27, 38, 37, 47]);
  harpyHair(s, m, 32, 20, 0);
  s.ell(32, 22, 7.6, 7.4, m.skin); soft(s, m.skin, 30, 19, 8, 9); contact(s, m.skin, m.hair, 1);
  s.poly([[24.4, 17], [28, 13.4], [32, 15], [36, 13.4], [39.6, 17], [36, 16.4], [32, 17.6], [28, 16.4]], m.hair);
  s.outline();
  for (const x of [28, 36]) { stroke(s, x, 53, x - 1.6, 54.8, c.leg, .4); stroke(s, x, 53, x + 1.4, 55, c.leg, .4); }
  eye(s, 29, 22.4, { rx: 1.2, ry: 1.6, iris: c.eye }); eye(s, 35, 22.4, { rx: 1.2, ry: 1.6, iris: c.eye });
  stroke(s, 27.4, 19.6, 30.4, 20.6, BROW, .35); stroke(s, 36.6, 19.6, 33.6, 20.6, BROW, .35);
  fe(s, 32, 26.6, 1.5, 1.4, MOUTH); fe(s, 32, 27.4, .9, .5, '#c86a7a');
  fe(s, 27, 24.8, 1, .6, mix(c.skin, '#e07a7a', .4)); fe(s, 37, 24.8, 1, .6, mix(c.skin, '#e07a7a', .4)); };
const harpyS = c => s => { const m = harpyM(s, c), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF };
  wing(s, far, 35, 30, -1, .7);
  for (const [a, b] of [[[24, 43], [12, 50]], [[25, 45], [14, 54]], [[26, 46], [18, 56]]]) tube(s, [a, b], 1.8, .5, m.tail);
  tube(s, [[30, 46], [29, 53]], .9, .8, m.leg); tube(s, [[35, 46], [37, 52.6]], .9, .8, m.leg);
  spoon(s, m, 38, 52.6, -.25);
  s.ell(31, 39, 10, 8, m.feath); s.ell(36, 41, 5, 6, m.breast); relight(s, m.feath, 28, 34, 12, 10); soft(s, m.breast, 35, 39, 6, 7);
  bars(s, m.breast, m.breast, 1, 0, 1, 2.4, .5, [32, 37, 41, 47]);
  harpyHair(s, m, 36, 20, 1);
  s.ell(38, 22, 6.6, 7.2, m.skin); s.ell(43.6, 23.4, 1.4, 1.8, m.skin); soft(s, m.skin, 37, 19, 8, 9); contact(s, m.skin, m.hair, 1);
  s.poly([[33, 15], [38, 13.4], [43, 15.6], [44, 18], [39, 16.8], [34, 18]], m.hair);
  wing(s, m, 30, 32, -1, .78);
  s.outline();
  for (const x of [29, 37]) { stroke(s, x, 53, x + 2, 54.6, c.leg, .4); stroke(s, x, 53, x - 1.2, 54.8, c.leg, .4); }
  eye(s, 40.6, 22.4, { rx: 1.1, ry: 1.6, iris: c.eye }); stroke(s, 39, 19.6, 42, 20.4, BROW, .35);
  fe(s, 43, 26.4, 1.2, 1.2, MOUTH); fe(s, 39.4, 24.8, .9, .6, mix(c.skin, '#e07a7a', .4)); };

/* ================================ VOID STALKER ================================ */
/* a spider made of the dark between stars: a black-violet body whose abdomen is a patch of night sky with a
   constellation drawn across it, eight long legs on high knees, a cluster of pale violet eyes and two hooked fangs */
const VOID = { body: '#3a2858', shell: '#5a3a7a', leg: '#2a1e40', sky: '#120a22', glow: '#b08aff', star: '#ffffff' };
const voidM = (s, c) => mats(s, { head: [c.shell, { hi: .42, gl: .75 }], leg: [c.body, { hi: .4 }], legF: mix(c.leg, '#06040c', .3), rim: [c.shell, { hi: .4 }],
  sky: [mix(c.sky, '#000000', .4), c.sky, c.sky, mix(c.sky, c.glow, .18), mix(c.sky, c.glow, .3)] });
const vLeg = (s, m, x, y, d, k, lift, far) => tube(s, [[x, y], [x + d * 9 * k, y - lift - 7], [x + d * 13 * k, y - lift - 4], [x + d * 19 * k, 59]], 1.2, .4, far ? m.legF : m.leg);
const sky = (s, c, box, seed, pts) => { specks(s, box, 10, [c.star, mix(c.star, c.glow, .5), c.glow], seed, .35);
  for (let i = 1; i < pts.length; i++) stroke(s, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], mix(c.glow, c.sky, .35), .18);
  for (const [x, y] of pts) { fe(s, x, y, .6, .6, c.star); } };
const voidF = c => s => { const m = voidM(s, c);
  s.ell(32, 30, 12, 10.6, m.rim); s.ell(32, 30, 10.8, 9.4, m.sky, { flat: 2 }); relight(s, m.rim, 28, 24, 14, 12, { max: 3 });
  for (const [d, k, lf, far] of [[-1, 1.5, 4, true], [1, 1.5, 4, true], [-1, 1.25, 7, true], [1, 1.25, 7, true], [-1, 1.05, 8], [1, 1.05, 8], [-1, .8, 6], [1, .8, 6]]) vLeg(s, m, 32 + d * 4, 42, d, k, lf, far);
  s.ell(32, 43, 7.4, 6, m.head); soft(s, m.head, 30, 40, 8, 6);
  tube(s, [[29.6, 47], [29, 51], [30.4, 52.6]], 1.1, .4, m.leg); tube(s, [[34.4, 47], [35, 51], [33.6, 52.6]], 1.1, .4, m.leg);
  s.outline();
  sky(s, c, [22, 22, 42, 38], 41, [[25, 33], [28.6, 27], [32, 24.4], [35.6, 27.6], [39, 25], [37, 34]]);
  for (const [x, y, r] of [[30, 41.4, .9], [34, 41.4, .9], [28, 43.4, .6], [36, 43.4, .6], [31, 44, .5], [33, 44, .5]]) glow(s, x, y, c.glow, r, r); };
const voidS = c => s => { const m = voidM(s, c);
  for (const [k, lf] of [[1.3, 4], [1, 7], [.75, 7]]) vLeg(s, m, 36, 42, 1, k, lf, true); vLeg(s, m, 28, 42, -1, 1, 5, true);
  s.ell(23, 36, 13, 10, m.rim); s.ell(23, 36, 11.8, 8.8, m.sky, { flat: 2 }); relight(s, m.rim, 20, 30, 14, 10, { max: 3 });
  s.ell(40, 42, 7, 5.6, m.head); soft(s, m.head, 38, 39, 8, 6);
  for (const [k, lf] of [[1.25, 6], [.95, 8], [.7, 6]]) vLeg(s, m, 38, 43, 1, k, lf); vLeg(s, m, 34, 43, -1, .9, 8);
  tube(s, [[46, 44], [49, 48], [47.6, 50.6]], 1.1, .4, m.leg);
  s.outline();
  sky(s, c, [13, 29, 33, 43], 43, [[14, 38], [18, 31.6], [23, 30.4], [27.6, 33], [31, 31]]);
  for (const [x, y, r] of [[44.4, 40.4, .9], [42.4, 39.4, .6], [45.6, 42.4, .6]]) glow(s, x, y, c.glow, r, r); };

/* ================================ ABYSSAL HORROR ================================ */
/* a heap of something that should not be: a slumped mound of flesh with a ring-toothed maw down its middle, eyes of
   every size opened over it at random, and tentacles slopping out over the ground, suckers turned up */
const HORROR = { flesh: '#9a4a7a', dark: '#6a2a5a', inner: '#5a1430', tooth: '#f0e4d0', sucker: '#d88ab0', eye: '#f0e070' };
const horrorM = (s, c) => mats(s, { flesh: c.fleshR || [c.flesh, { lo: .4, cool: '#1a0c28' }], tent: c.tentR || [c.dark, { hi: .4 }], tentF: c.far || mix(c.dark, '#10040c', .35), lip: c.tentR || [c.dark, { hi: .45 }],
  maw: [mix(c.inner, '#000000', .6), mix(c.inner, '#000000', .3), c.inner, mix(c.inner, '#c85a70', .5), '#c85a70'] });
const suckers = (s, pts, c) => { for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; fe(s, x, y - 1.2, .7, .5, c); } };
const eyeball = (s, x, y, r, c, look = 0) => { fe(s, x, y, r + .5, r + .4, '#3a1020'); fe(s, x, y, r, r * .9, '#f4ece0'); fe(s, x + look * r * .3, y + r * .1, r * .55, r * .6, c); fe(s, x + look * r * .35, y + r * .1, r * .25, r * .4, '#140608'); fe(s, x - r * .35, y - r * .35, Math.max(.35, r * .18), Math.max(.35, r * .18), WHITE); };
const horrorF = c => s => { const m = horrorM(s, c), T = [];
  for (const [p, far] of [[[[18, 50], [10, 46], [5, 50], [6, 56], [3, 59]], true], [[[46, 50], [54, 46], [59, 50], [58, 56], [61, 59]], true], [[[22, 54], [14, 56], [10, 59.4]]], [[[42, 54], [50, 56], [56, 59.4]]], [[[28, 56], [24, 59.4]]], [[[36, 56], [40, 59.4]]]]) { tube(s, p, 3.4, 1, far ? m.tentF : m.tent); if (!far) T.push(p); }
  relight(s, m.tent, 30, 50, 20, 8, { max: 3 });
  s.poly([[12, 58], [10, 48], [13, 34], [20, 22], [30, 16], [40, 17], [48, 24], [53, 36], [54, 48], [52, 58]], m.flesh); relight(s, m.flesh, 26, 26, 24, 26, { max: 3 });
  paint(s, m.flesh, m.flesh, 1, (px, py) => Math.abs(Math.sin(px * .45 + py * .2) + Math.sin(py * .6 - px * .15)) < .12, [10, 16, 54, 58]);
  s.ell(32, 44, 10, 9, m.lip); s.ell(32, 44.6, 8, 7.2, m.maw, { flat: 2 });
  s.outline();
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, x = 32 + Math.cos(a) * 8, y = 44.6 + Math.sin(a) * 7.2; stroke(s, x, y, 32 + Math.cos(a) * 5.8, 44.6 + Math.sin(a) * 5.2, c.tooth, .4); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2; stroke(s, 32 + Math.cos(a) * 4.6, 44.6 + Math.sin(a) * 4.2, 32 + Math.cos(a) * 3.4, 44.6 + Math.sin(a) * 3.1, mix(c.tooth, '#8a6a6a', .3), .3); }
  for (const [x, y, r, l] of [[32, 26, 3.6, 0], [22.6, 32, 2.4, .5], [41.6, 31, 2.8, -.5], [17, 42, 1.6, .5], [47, 42, 1.8, -.5], [26.4, 21, 1.4, 0], [38.6, 21.4, 1.2, 0], [20, 26, 1, .5], [44, 27, .9, -.5], [15, 50, 1, 0]]) eyeball(s, x, y, r, c.eye, l);
  for (const p of T) suckers(s, p, c.sucker); };
const horrorS = c => s => { const m = horrorM(s, c), T = [];
  for (const [p, far] of [[[[30, 52], [40, 50], [50, 52], [56, 58], [62, 59]], true], [[[16, 52], [8, 54], [4, 59.4]], true], [[[34, 56], [46, 56], [54, 59.4]]], [[[20, 56], [12, 57], [8, 59.4]]], [[[42, 46], [52, 40], [58, 42], [60, 48], [57, 52]]]]) { tube(s, p, 3.4, 1, far ? m.tentF : m.tent); if (!far) T.push(p); }
  relight(s, m.tent, 34, 46, 22, 10, { max: 3 });
  s.poly([[8, 58], [8, 46], [12, 32], [20, 22], [30, 17], [40, 19], [46, 28], [48, 40], [46, 52], [42, 58]], m.flesh); relight(s, m.flesh, 24, 26, 22, 26, { max: 3 });
  paint(s, m.flesh, m.flesh, 1, (px, py) => Math.abs(Math.sin(px * .45 + py * .2) + Math.sin(py * .6 - px * .15)) < .12, [8, 16, 48, 58]);
  s.poly([[49, 34], [41, 37], [39, 46], [42, 54], [50, 50]], m.lip); s.poly([[47.4, 37], [42.6, 39], [41.6, 46], [43.6, 51], [47.6, 48.6]], m.maw);
  s.outline();
  for (let i = 0; i < 8; i++) { const y = 38 + i * 1.7; stroke(s, 41.8 + Math.abs(y - 44) * .25, y, 44.6, y + .5, c.tooth, .4); stroke(s, 48 - (i % 2) * .4, y, 46, y + .4, c.tooth, .35); }
  for (const [x, y, r, l] of [[38, 26, 3.4, .5], [27, 24, 2.4, .5], [30, 34, 2.8, .5], [18, 34, 1.6, .5], [22, 44, 1.8, .5], [42, 31, 1.2, .5], [34, 20, 1.2, .5], [14, 46, 1, .5]]) eyeball(s, x, y, r, c.eye, l);
  for (const p of T) suckers(s, p, c.sucker); };

/* ================================ STORM ELEMENTAL ================================ */
/* a thundercloud that decided to walk: billowing shoulders and a head of cloud, two hard slits of light for eyes, a
   bright core crackling in the chest, fists balled with lightning and, below, a twisting funnel down to the ground */
const STORM = { cloud: '#a8c8e8', dark: '#6a8ab0', core: '#8ad0ff', bolt: '#ffe880', eye: '#e8fbff' };
const stormM = (s, c) => mats(s, { cloud: [c.cloud, { cool: '#1a2a5a', hi: .4, gl: .75 }], arm: [c.cloud, { cool: '#1a2a5a', hi: .4, gl: .75 }], under: [c.dark, { hi: .35 }], head: [mix(c.cloud, c.dark, .3), { hi: .4, gl: .7 }],
  funnel: [mix(c.dark, '#3a4a6a', .3), { hi: .4 }], fist: [mix(c.core, '#ffffff', .2), { hi: .5, gl: .9 }] });
const billow = (s, m, pts, under) => { for (const [x, y, r] of pts) s.ell(x, y, r, r * .82, m); if (under) for (const [x, y, r] of pts) if (r > 3) s.ell(x + .5, y + r * .5, r * .78, r * .32, under); };
const funnel = (s, m, x0, y0, x1, y1, w0, w1, lean) => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t + Math.sin(t * 5) * lean, w = w0 + (w1 - w0) * t; pts.push([x - w, y0 + (y1 - y0) * t]); pts.unshift([x + w, y0 + (y1 - y0) * t]); }
  s.poly(pts, m); relight(s, m, x0 - 3, y0, w0 + 2, (y1 - y0) * .8, { max: 3 });
  paint(s, m, m, 1, (px, py) => { const t = (py - y0) / (y1 - y0), x = x0 + (x1 - x0) * t + Math.sin(t * 5) * lean; return Math.abs(((py - (px - x) * .45) % 3.4) - 1.7) < .3; }, [Math.min(x0, x1) - w0 - 4, y0, Math.max(x0, x1) + w0 + 4, y1]); };
const stormF = c => s => { const m = stormM(s, c);
  funnel(s, m.funnel, 32, 40, 32, 59.6, 9, 1.6, 2);
  for (const d of [-1, 1]) { billow(s, m.arm, [[32 + d * 15, 28, 5], [32 + d * 18, 34, 4.4], [32 + d * 18.6, 40, 3.6]]); s.ell(32 + d * 18.6, 44.6, 3.4, 3.2, m.fist); }
  relight(s, m.arm, 28, 24, 20, 14, { max: 3 }); relight(s, m.fist, 32, 42, 22, 4);
  billow(s, m.cloud, [[32, 36, 9], [24, 31, 7], [40, 31, 7], [27, 24, 6], [37, 24, 6], [32, 40, 7]], m.under); relight(s, m.cloud, 28, 24, 16, 14);
  billow(s, m.head, [[32, 14, 6.4], [27.4, 16.6, 4.4], [36.6, 16.6, 4.4], [32, 10, 4]]); relight(s, m.head, 30, 10, 8, 8);
  s.outline();
  stroke(s, 27.4, 16, 30.6, 17, c.eye, .6); stroke(s, 36.6, 16, 33.4, 17, c.eye, .6); stroke(s, 27.4, 16, 30.6, 17, WHITE, .25); stroke(s, 36.6, 16, 33.4, 17, WHITE, .25);
  glow(s, 32, 32, c.core, 2.6, 2.6); bolt(s, 32, 30, 25, 26, 3, c.bolt, 3, .4); bolt(s, 32, 33, 39, 38, 3, c.bolt, 5, .4);
  bolt(s, 13.4, 46, 10, 58, 4, c.bolt, 7); bolt(s, 50.6, 46, 54, 57, 4, c.bolt, 9);
  for (const d of [-1, 1]) for (const k of [-1, 1]) stroke(s, 32 + d * 18.6, 44.6, 32 + d * (18.6 + 3.4) + k * .6, 44.6 + k * 2.6, c.bolt, .3);
  specks(s, [8, 4, 56, 30], 6, [WHITE, c.core], 61, .4); };
const stormS = c => s => { const m = stormM(s, c);
  funnel(s, m.funnel, 30, 40, 24, 59.6, 8.4, 1.6, -2);
  billow(s, m.arm, [[24, 29, 4.6], [22, 35, 3.8], [21.4, 40, 3.2]]); s.ell(21.4, 44.2, 3, 2.8, m.fist);
  billow(s, m.cloud, [[30, 34, 9.4], [22, 30, 6.4], [37, 29, 6.6], [32, 24, 6.4], [28, 40, 6.6]], m.under); relight(s, m.cloud, 28, 24, 16, 14);
  billow(s, m.head, [[37, 15, 6], [32, 16.4, 4.6], [41.6, 17.6, 3.8], [36, 10.6, 3.6]]); relight(s, m.head, 35, 11, 8, 8);
  billow(s, m.arm, [[38, 28, 5], [41, 34, 4.4], [41.6, 40, 3.6]]); s.ell(41.6, 44.6, 3.4, 3.2, m.fist);
  relight(s, m.arm, 32, 24, 20, 14, { max: 3 }); relight(s, m.fist, 40, 32, 18, 6);
  s.outline();
  stroke(s, 39.4, 16.2, 43, 16.8, c.eye, .6); stroke(s, 39.4, 16.2, 43, 16.8, WHITE, .25);
  glow(s, 34, 32, c.core, 2.4, 2.6); bolt(s, 34, 31, 28, 26, 3, c.bolt, 11, .4);
  bolt(s, 41.6, 46, 45, 57, 4, c.bolt, 13); bolt(s, 21.4, 46, 18, 57, 4, c.bolt, 15);
  for (const k of [-1, 1]) stroke(s, 41.6, 44.6, 45 + k * .6, 44.6 + k * 2.6, c.bolt, .3);
  specks(s, [8, 4, 56, 30], 6, [WHITE, c.core], 63, .4); };
own('bat', batF(BAT), batS(BAT), { flies: true });
own('bogsnapper', snapF(SNAP), snapS(SNAP));
own('wraith', wraithF(WRAITH), wraithS(WRAITH), { flies: true });
own('shade', shadeF(SHADE), shadeS(SHADE), { flies: true });
own('kelplantern', kelpF(KELP), kelpS(KELP));
own('snowcoil', coilF(COIL), coilS(COIL));
own('cairnmimic', cairnF(CAIRN), cairnS(CAIRN));
own('rimewing', rimeF(RIME), rimeS(RIME), { flies: true });
own('murkbell', murkF(MURK), murkS(MURK), { flies: true });
own('reedstalker', reedF(REED), reedS(REED));
own('siltmarionette', siltF(SILT), siltS(SILT));
own('ashveil', ashF(ASH), ashS(ASH), { flies: true });
own('cinderloom', cindF(CINDER), cindS(CINDER));
own('furnacemite', miteF(MITE), miteS(MITE));
own('thunderloom', thunF(THUN), thunS(THUN), { flies: true });
own('echohusk', echoF(ECHO), echoS(ECHO));
own('paleorbit', orbF(ORB), orbS(ORB), { flies: true });
own('threadsaint', saintF(SAINT), saintS(SAINT), { flies: true });
own('nullbloom', nullF(NULL), nullS(NULL));
own('sea_hag', hagF(HAG), hagS(HAG));
own('reef_serpent', reefF(REEF), reefS(REEF));
own('ice_wight', wightF(WIGHT), wightS(WIGHT), { flies: true });
own('giant_leech', leechF(LEECH), leechS(LEECH));
own('fen_ghoul', ghoulF(GHOUL), ghoulS(GHOUL));
own('ember_wraith', emberF(EMBER), emberS(EMBER), { flies: true });
own('harpy', harpyF(HARPY), harpyS(HARPY), { flies: true });
own('void_stalker', voidF(VOID), voidS(VOID));
own('horror', horrorF(HORROR), horrorS(HORROR), { big: true });
own('storm_elemental', stormF(STORM), stormS(STORM), { big: true });

/* ================================ TOWER FLOORS ================================ */
/* each tower dresses its floors in its own livery (the tower boss's colours, the liveries batch 3 used; Gloomfen's
   sage, fen teal and lamp gold): the base creature's drawing with its cloth, hide or glow re-coloured */
const LIVERY = {
  saltmere: { navy: '#2e4a6a', deep: '#1e2a3a', gold: '#f0d870' },
  ironpeak: { ice: '#d8e6f2', steel: '#7a9aa8', pale: '#a8c0c8', glint: '#c8f0ff' },
  gloomfen: { sage: '#8ab8a0', teal: '#2e4a44', gold: '#e8d090' },
  emberfall: { char: '#5a5a62', orange: '#e0703a', gold: '#ffd060' },
  skyreach: { cream: '#c8bc98', sand: '#a89a70', gold: '#c8a04a', blue: '#5a7ab8' },
  hollow: { violet: '#3a2e5a', night: '#1e1830', dusk: '#2a2244', pale: '#d8c0ff', glow: '#b08aff' }
};
const L = LIVERY;
const BASEID = new Map([[batF, 'bat'], [snapF, 'bogsnapper'], [wraithF, 'wraith'], [shadeF, 'shade'], [kelpF, 'kelplantern'], [coilF, 'snowcoil'], [cairnF, 'cairnmimic'], [rimeF, 'rimewing'], [murkF, 'murkbell'], [reedF, 'reedstalker'], [siltF, 'siltmarionette'], [ashF, 'ashveil'], [cindF, 'cinderloom'], [miteF, 'furnacemite'], [thunF, 'thunderloom'], [echoF, 'echohusk'], [orbF, 'paleorbit'], [saintF, 'threadsaint'], [nullF, 'nullbloom'], [hagF, 'sea_hag'], [reefF, 'reef_serpent'], [wightF, 'ice_wight'], [leechF, 'giant_leech'], [ghoulF, 'fen_ghoul'], [emberF, 'ember_wraith'], [harpyF, 'harpy'], [voidF, 'void_stalker'], [horrorF, 'horror'], [stormF, 'storm_elemental']]);
const floor = (id, F, S, base, pal, o = {}) => () => own(id, F({ ...base, ...pal }), S({ ...base, ...pal }), { big: true, base: BASEID.get(F), ...o });
const FLOORS = {
  tw_saltmere_1: floor('tw_saltmere_1', hagF, hagS, HAG, { shawl: L.saltmere.navy, dress: L.saltmere.deep, net: L.saltmere.gold, star: L.saltmere.gold }),
  tw_saltmere_2: floor('tw_saltmere_2', reefF, reefS, REEF, { scale: L.saltmere.navy, fin: L.saltmere.gold, spot: '#8ac8f0', belly: '#d8e0e8' }),
  tw_ironpeak_1: floor('tw_ironpeak_1', cairnF, cairnS, CAIRN, { stone: L.ironpeak.pale, stone2: L.ironpeak.ice, leg: L.ironpeak.steel, moss: L.ironpeak.glint, glow: L.ironpeak.glint }),
  tw_ironpeak_4: floor('tw_ironpeak_4', rimeF, rimeS, RIME, { feath: L.ironpeak.steel, wing: '#3e566a', ice: L.ironpeak.glint, breast: L.ironpeak.pale, beak: '#e8eef4', eye: '#1e3a7a', talon: '#26303a' }, { flies: true }),
  tw_gloomfen_1: floor('tw_gloomfen_1', snapF, snapS, SNAP, { shell: L.gloomfen.teal, keel: L.gloomfen.sage, moss: L.gloomfen.gold, rim: L.gloomfen.sage }),
  tw_gloomfen_2: floor('tw_gloomfen_2', ghoulF, ghoulS, GHOUL, { skin: L.gloomfen.sage, dark: L.gloomfen.teal, weed: L.gloomfen.gold, rag: L.gloomfen.teal }),
  tw_gloomfen_3: floor('tw_gloomfen_3', wraithF, wraithS, WRAITH, { cloak: L.gloomfen.teal, mist: L.gloomfen.sage, lamp: L.gloomfen.gold, inner: '#0e1a18' }, { flies: true }),
  tw_gloomfen_4: floor('tw_gloomfen_4', siltF, siltS, SILT, { cloth: L.gloomfen.teal, clay: L.gloomfen.sage, joint: L.gloomfen.teal, string: L.gloomfen.gold }),
  tw_emberfall_2: floor('tw_emberfall_2', emberF, emberS, EMBER, { flame: '#b8302c', flameR: ['#3a0c0c', '#7a1a1a', '#b8302c', '#e8603a', '#ffb050'], innerR: ['#5a1a0a', '#a8401a', '#e0703a', '#ffa850', '#ffe08a'], hot: L.emberfall.orange, char: '#484852', smoke: L.emberfall.char, eye: L.emberfall.gold }, { flies: true }),
  tw_emberfall_4: floor('tw_emberfall_4', miteF, miteS, MITE, { iron: L.emberfall.char, shell: L.emberfall.orange, glow: L.emberfall.gold }),
  tw_skyreach_2: floor('tw_skyreach_2', thunF, thunS, THUN, { cloud: L.skyreach.cream, dark: L.skyreach.sand, bolt: '#f0d060', leg: L.skyreach.blue }, { flies: true }),
  tw_hollow_1: floor('tw_hollow_1', horrorF, horrorS, HORROR, { flesh: L.hollow.violet, dark: L.hollow.dusk, inner: L.hollow.night, sucker: L.hollow.glow, eye: L.hollow.pale,
    fleshR: hue('#40326a', '#a488e8', '#0c0818'), tentR: hue('#32285a', '#8a70d0', '#0a0614'), far: hue('#2a2250', '#6a58a8', '#08060f') }),
  tw_hollow_2: floor('tw_hollow_2', saintF, saintS, SAINT, { robe: L.hollow.violet, halo: L.hollow.pale, thread: L.hollow.glow }, { flies: true }),
  tw_hollow_4: floor('tw_hollow_4', nullF, nullS, NULL, { petal: '#5e4c98', petalL: L.hollow.pale, stem: '#463a68', leaf: '#56488a', stamen: L.hollow.glow })
};
/* the floors' 64 x 64 views carry the floors' surface grain (the fight stage's fine detail, not flat blocks): short
   two-tall strokes half a step down their own ramp, by a fixed hash, only inside a colour (never its edge, an outline or
   a fixed mark) and kept clear of the face (no grain within a design unit and a half of an eye, a mouth or a tooth, the
   fixed marks), added to the finished picture (as js/pixel_polish_3.js does for its floors) */
const floorGrain = (s, ramps) => { const t = s && (s.big && s.K > 1 ? s.big : s); if (!t || !t.render || t.grained || !ramps) return s; const down = new Map(), own = new Set();
  for (const r of ramps) for (let i = 0; i < 5; i++) if (r[i]) { const k = String(r[i]).toLowerCase(); own.add(k); if (i && !down.has(k)) down.set(k, mix(r[i], i === 1 ? r[2] : r[i - 1], .5)); }
  const r0 = t.render, K = s.K || 1, R = Math.max(2, Math.round(K * 1.5)); t.grained = true;
  t.render = o => { const src = r0.call(t, o); if (!src || !src.length) return src; const W = t.w * t.h === src.length ? t.w : Math.round(Math.sqrt(src.length)), H = Math.floor(src.length / W), out = src.slice();
    const at = (X, Y) => src[Y * W + X], face = new Uint8Array(W * H);
    for (let i = 0; i < src.length; i++) { const c = src[i]; if (!c || own.has(String(c).toLowerCase())) continue; const X = i % W, Y = (i / W) | 0;
      for (let y = Math.max(0, Y - R); y <= Math.min(H - 1, Y + R); y++) for (let x = Math.max(0, X - R); x <= Math.min(W - 1, X + R); x++) face[y * W + x] = 1; }
    for (let Y = 1; Y < H - 1; Y++) { const band = Y >> 1; for (let X = 1; X < W - 1; X++) { const c = at(X, Y); if (!c || face[Y * W + X] || hash(band, X * 7 + 3) * 9 >= 1) continue;
      const d = down.get(String(c).toLowerCase()); if (!d || at(X - 1, Y) !== c || at(X + 1, Y) !== c || at(X, Y - 1) !== c || at(X, Y + 1) !== c) continue; out[Y * W + X] = d; } }
    return out; };
  return s; };
const grainBig = id => { for (const v of ['front', 'side']) { const g = A.BIG_VIEWS[v][id]; if (!g) continue;
  const h = () => { const s = g(); return floorGrain(s, s && (s.mats || (s.big && s.big.mats))); }; Object.assign(h, g); h.fin = true; A.BIG_VIEWS[v][id] = h; } };
for (const [id, f] of Object.entries(FLOORS)) { f(); grainBig(id); }
/* the floors of the hand-drawn creatures (js/pixel_hand_1.js): the hand drawing re-dyed in the tower's livery. A
   material is matched by its base colour (the middle of its ramp) and given the livery colour's ramp. */
const DYE = {
  tw_willowbrook_3: ['tattercap', { '#8e4470': '#b89a48', '#6e3858': '#7a6a48', '#5a8ac8': '#e8c860' }],
  tw_mossbarrow_2: ['rootbound', { '#5a4230': '#3a4a30', '#6a5038': '#4a5a38', '#4e3a2a': '#2c4c30', '#788754': '#b8a050', '#6a9a3a': '#c8b060', '#c8a060': '#3f6a40' }],
  tw_mossbarrow_4: ['dire_wolf', { '#4e4e5a': '#5a5a40', '#34343e': '#2c4c30', '#8a8a94': '#a89a6a', '#26262e': '#1e3020' }]
};
const dye = (s, map) => { for (const t of [s, s && s.big]) if (t && t.mats) t.mats = t.mats.map(r => { const n = map[String(r[2]).toLowerCase()]; if (!n) return r; const q = A.ramp(n); return [q.out, q.lo, q.base, q.hi, q.gl]; }); return s; };
const DYED = [];
for (const [id, [base, map]] of Object.entries(DYE)) { const fF = A.VIEWS.front[base], fS = A.VIEWS.side[base]; if (!fF || !fS) continue;
  const mk = (f, k) => { const g = k ? () => { let ramps = null; const s = A.atScale(k, () => { const d = dye(f(), map); ramps = d && (d.mats || (d.big && d.big.mats)); return d; }); return floorGrain(s, ramps); } : () => dye(f(), map); g.hand = true; g.dyed = base; if (k) g.fin = true; return g; };
  A.VIEWS.front[id] = mk(fF); A.VIEWS.side[id] = mk(fS); A.BIG_VIEWS = A.BIG_VIEWS || { front: {}, side: {} }; A.BIG_VIEWS.front[id] = mk(fF, 2); A.BIG_VIEWS.side[id] = mk(fS, 2); DYED.push(id); }
A.POLISH5 = { owned: () => OWNED.slice(), dyed: () => DYED.slice(), floors: () => [...Object.keys(FLOORS), ...Object.keys(DYE)] };

})();
