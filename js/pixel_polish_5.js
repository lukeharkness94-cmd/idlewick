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
/* a cave bat on the wing, a greater horseshoe bat (docs/anatomy/mammals.md, bat): the hand is the wing. From the
   shoulder the humerus and a forearm as long as the head and body reach the wrist, where a free clawed thumb sits on the
   leading edge; four long fingers spread the membrane from there (the second and third close together along the
   leading edge, the third the longest at about 1.5 x the forearm, the fourth to the trailing edge, the fifth about the
   forearm's length back to the body), the membrane scalloped between their tips and running to the ankle. The legs are
   turned out, knees to the side and back, with a tail membrane between them; big pointed ears, a pink horseshoe
   noseleaf round the nostrils, red eyes and two fangs. The side view is a true profile on the upstroke: the near wing
   raised over the back and seen from the side, the far wing a darker edge behind it. */
const BAT = { fur: '#5e4c66', mem: '#46384e', bone: '#8a7894', inner: '#c88a98', nose: '#d89aa8', eye: '#ff4a3a', foot: '#3a2e40' };
const batM = (s, c) => mats(s, { fur: [c.fur, { lo: .38 }], head: [c.fur, { lo: .38 }], mem: c.mem, memF: mix(c.mem, '#140c1c', .35), bone: c.bone, boneF: mix(c.bone, '#140c1c', .35), inner: c.inner, nose: c.nose, foot: c.foot });
/* a trailing edge from a to b, scalloped: it bows in toward the point c (the wrist) between the two finger tips */
const scal = (a, b, c, dep, n = 5) => { const out = []; for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, dx = c[0] - x, dy = c[1] - y, L = Math.hypot(dx, dy) || 1, k = 4 * t * (1 - t) * dep; out.push([x + dx / L * k, y + dy / L * k]); } return out; };
/* one wing: P has sh (shoulder), el (elbow), wr (wrist), th (thumb tip), d2..d5 (finger tips), k2..k5 (the knuckle
   between each finger's long bone and its first joint) and an (the ankle, where the membrane ends) */
const batWing = (s, m, P, far, r = 1) => { const mem = far ? m.memF : m.mem, bone = far ? m.boneF : m.bone, { sh, el, wr, d2, d3, d4, d5, an } = P;
  const lead = [(sh[0] + wr[0]) / 2 + (P.pre || [0, -1.6])[0], (sh[1] + wr[1]) / 2 + (P.pre || [0, -1.6])[1]];
  s.poly([sh, lead, wr, d2, d3, ...scal(d3, d4, wr, 2.2 * r), d4, ...scal(d4, d5, wr, 2 * r), d5, ...scal(d5, an, wr, 1.6 * r), an, P.body || sh], mem);
  grain(s, mem, (x, y, l, fx, fy) => (l > 1 && Math.hypot(fx - wr[0], fy - wr[1]) > 13 * r ? 1 : null));
  tube(s, [sh, el], 1.15 * r, 1 * r, bone); tube(s, [el, wr], 1 * r, .8 * r, bone);
  for (const [k, d] of [[P.k5, d5], [P.k4, d4], [P.k3, d3], [P.k2, d2]]) tube(s, [wr, k, d], .62 * r, .3 * r, bone);
  tube(s, [wr, P.th], .55 * r, .45 * r, bone); };
const batClaw = (s, P, d) => { const [x, y] = P.th; fe(s, x, y, .55, .55, '#e8dce8'); stroke(s, x, y, x + d * .9, y + .9, '#e8dce8', .3); };
const batMoon = (s, m, c) => { const rim = mix(c.fur, '#b8b4f0', .55);
  grain(s, m.inner, (x, y, l, fx, fy) => (l > 0 && fy < 24 ? 3 : null));
  const W = s.W; for (const b of [m.bone, m.boneF]) for (let i = W; i < s.m.length; i++) if (s.m[i] === b && s.l[i] > 0 && s.m[i - W] !== b) s.l[i] = b === m.bone ? 4 : 3;
  moonlit(s, [m.fur, m.head, m.inner], rim, { top: 1.8, reflC: mix(c.fur, '#7a8ad0', .5) }); moonlit(s, [m.mem], mix(c.mem, '#a8a4e0', .45), { top: 1, refl: false }); };
/* the front: wings spread level, the arm rising a little to the wrist, the fingers fanning out and down */
const batWingF = d => { const X = v => 32 + d * v;
  return { sh: [X(3.6), 34], el: [X(9), 31.4], wr: [X(17.6), 26], th: [X(17.4), 23.6], k2: [X(22.6), 23.4], d2: [X(28.6), 21.4], k3: [X(23.6), 24.2], d3: [X(31.4), 24.4],
    k4: [X(22), 30], d4: [X(27.6), 37], k5: [X(19.8), 32.4], d5: [X(20.4), 42], an: [X(6.6), 45.6], body: [X(3.8), 41], pre: [0, -1.8] }; };
const batF = c => s => { const m = batM(s, c), L = batWingF(-1), R = batWingF(1);
  batWing(s, m, L); batWing(s, m, R);
  /* the tail membrane between the turned-out legs, with the tail down its middle */
  s.poly([[28.4, 42], [26, 45.4], [29.4, 47], [32, 48.4], [34.6, 47], [38, 45.4], [35.6, 42]], m.mem); tube(s, [[32, 42], [32, 47.6]], .5, .35, m.bone);
  for (const d of [-1, 1]) tube(s, [[32 + d * 3, 41], [32 + d * 5.6, 43], [32 + d * 6.4, 45.6]], 1.1, .8, m.foot);
  s.ell(32, 36.6, 5.4, 6.4, m.fur); soft(s, m.fur, 30.5, 34, 7, 8, { max: 3 });
  /* the ears: big, broad at the root and pointed, tilted out */
  s.poly([[26.4, 25.4], [22.4, 13.6], [24.4, 13.4], [30.2, 21.6]], m.head); s.poly([[37.6, 25.4], [41.6, 13.6], [39.6, 13.4], [33.8, 21.6]], m.head);
  s.poly([[27, 23.4], [24, 15.6], [28.6, 21.6]], m.inner); s.poly([[37, 23.4], [40, 15.6], [35.4, 21.6]], m.inner);
  s.ell(32, 26.4, 5.6, 5, m.head); soft(s, m.head, 30.4, 24, 6.6, 6.4); contact(s, m.head, m.fur, 1);
  fur(s, m.fur, 1, [27, 31, 37, 43], .9, 3); 
  /* the horseshoe noseleaf round the nostrils, its lancet rising between the eyes */
  s.ell(32, 28.4, 2.2, 1.7, m.nose, { flat: 3 }); s.poly([[31.4, 27.4], [32, 24.8], [32.6, 27.4]], m.nose);
  batMoon(s, m, c);
  s.outline();
  batClaw(s, L, 1); batClaw(s, R, -1);
  fe(s, 31.2, 28.6, .45, .5, '#5a2a34'); fe(s, 32.8, 28.6, .45, .5, '#5a2a34'); stroke(s, 30.4, 29.6, 33.6, 29.6, '#a86878', .28);
  glow(s, 29, 25.8, c.eye, .8, .9); glow(s, 35, 25.8, c.eye, .8, .9);
  stroke(s, 30.4, 30.8, 33.6, 30.8, MOUTH, .4); stroke(s, 30.9, 30.9, 31, 32.3, TOOTH, .38); stroke(s, 33.1, 30.9, 33, 32.3, TOOTH, .38);
  for (const d of [-1, 1]) for (const k of [-.6, .6]) stroke(s, 32 + d * 6.4 + k, 45.8, 32 + d * 6.8 + k, 47, '#d8d0c0', .3); };
/* the side: the body level, the head forward; on the upstroke the near arm rises over the back (elbow back, wrist
   high) and the fingers fan back and down to the trailing edge; the far wing shows as a darker edge behind it */
const batWingS = (dx, dy) => { const p = (x, y) => [x + dx, y + dy];
  return { sh: p(33, 37), el: p(27.6, 32), wr: p(33, 19), th: p(34.6, 17.4), k2: p(28, 12), d2: p(22.4, 7.6), k3: p(27, 13), d3: p(17, 7.4),
    k4: p(25, 17.6), d4: p(14.4, 18.4), k5: p(26.6, 22), d5: p(19.4, 29.6), an: p(19.4, 41.6), body: p(25, 40), pre: [2.2, -.4] }; };
const batS = c => s => { const m = batM(s, c), N = batWingS(0, 0), F = batWingS(-3.4, -2.2);
  batWing(s, m, F, true);
  /* the tail membrane from the ankles to the tail tip, the legs turned out with the knees up and back */
  s.poly([[22.6, 40.4], [18.6, 41.4], [15.4, 44.6], [18.8, 45], [22.6, 43.6]], m.memF); tube(s, [[23, 41.4], [15.6, 44.6]], .5, .3, m.boneF);
  tube(s, [[24, 40.6], [21.4, 38.6], [19.2, 41.8]], 1.05, .8, m.foot);
  s.ell(30, 39.4, 7.6, 4.6, m.fur); soft(s, m.fur, 28.4, 37, 8.4, 6, { max: 3 });
  s.poly([[37.4, 34.6], [37.4, 24.4], [39.4, 24.8], [41, 33.4]], m.head); s.poly([[38.4, 33.4], [38.4, 27], [40, 32.6]], m.inner);
  s.ell(39.6, 36.6, 4.8, 4.2, m.head); s.ell(43.6, 37.8, 2.6, 2.2, m.head); soft(s, m.head, 38.6, 35, 6.4, 5.6); contact(s, m.head, m.fur, 1);
  /* the noseleaf stands up off the tip of the snout */
  s.poly([[45, 36.4], [46.8, 35.4], [47, 38.6], [45.4, 39]], m.nose);
  fur(s, m.fur, 1, [23, 36, 37, 43], .9, 3);
  batWing(s, m, N);
  batMoon(s, m, c);
  s.outline();
  batClaw(s, N, 1);
  fe(s, 46, 37.4, .4, .45, '#5a2a34');
  glow(s, 41.4, 35.6, c.eye, .8, .9);
  stroke(s, 42.4, 39.6, 45.4, 39.4, MOUTH, .4); stroke(s, 44.4, 39.5, 44.5, 40.9, TOOTH, .38);
  for (const k of [0, 1]) stroke(s, 19.2 - k * .7, 41.8, 18.6 - k * .7, 42.9, '#d8d0c0', .3); };

/* ================================ BOGSNAPPER ================================ */
/* an alligator snapping turtle of the fen (docs/anatomy/birds-reptiles.md, bogsnapper): long and low. The carapace is
   half the length, low-domed (its height about a third of its length) with three saw-toothed keels and a serrated rear
   edge, moss and a hanging weed on it; the head is huge (a quarter of the carapace), triangular, with a hooked beak and
   small yellow eyes set high, too big to pull into the shell; the tail is as long as the carapace with a row of crests.
   The legs sprawl, the forelegs with their elbows pointing forward because the shell is in the way, the body riding
   low on heavy clawed feet. */
const SNAP = { shell: '#4a6436', keel: '#5a7442', moss: '#7aa04a', skin: '#6a7448', beak: '#4e4636', rim: '#8a8a52', eye: '#e8d040', weed: '#4a7a3a' };
const snapM = (s, c) => mats(s, { shell: [c.shell, { lo: .4 }], keel: c.keel, moss: c.moss, skin: [c.skin, { lo: .38 }], skinF: mix(c.skin, '#1a1a10', .35), beak: c.beak, rim: c.rim, weed: c.weed });
const scaly = (s, m) => grain(s, m, (x, y, l, fx, fy) => ((Math.floor(fx * 1.2) + Math.floor(fy * 1.2)) % 3 === 0 && l > 1 ? l - 1 : null));
/* a saw-toothed keel along (x0, y0) to (x1, y1): a ridge with n knobs */
const keel = (s, m, x0, y0, x1, y1, n, h = 1.6) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; s.poly([[x - 1.5, y + .6], [x - .2, y - h], [x + 1.3, y + .6]], m); } tube(s, [[x0, y0 + .4], [x1, y1 + .4]], .9, .9, m); };
const snapF = c => s => { const m = snapM(s, c);
  /* the forelegs out to the sides, elbows forward, on heavy clawed feet */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 15, 52], [32 + d * 21, 55.6], [32 + d * 24, 58.6]], 3, 2.4, m.skin); s.ell(32 + d * 24.6, 58.8, 3.6, 1.6, m.skin); }
  dome(s, 32, 54, 21, 12.6, m.shell); s.ell(32, 54.2, 21.4, 2.2, m.rim); relight(s, m.shell, 26, 44, 24, 12, { max: 3 });
  keel(s, m.keel, 32, 42.6, 32, 42.6, 1, 1.8); keel(s, m.keel, 21.6, 46.4, 24.6, 44, 2, 1.4); keel(s, m.keel, 42.4, 46.4, 39.4, 44, 2, 1.4);
  relight(s, m.keel, 26, 40, 20, 8);
  paint(s, m.shell, m.shell, 1, (px, py) => { const d = Math.abs(px - 32); return Math.abs(py - (48 + d * .08)) < .45 || (Math.abs(Math.abs(px - 32) - 6) < .4 && py > 46); }, [10, 40, 54, 54]);
  for (const [x, y, r] of [[26, 44.4, 3], [38.6, 45, 2.4], [32, 42.4, 2]]) s.ell(x, y, r, r * .5, m.moss);
  fur(s, m.moss, 1, [22, 42, 42, 46], 1, 4);
  tube(s, [[45, 47], [46.4, 51], [45.6, 54.6]], .9, .5, m.weed);
  /* the huge triangular head, low, under the shell's front edge */
  s.ell(32, 51.4, 8.6, 5.4, m.skin); s.poly([[23.6, 51], [40.4, 51], [36.4, 56.6], [32, 58.4], [27.6, 56.6]], m.skin); soft(s, m.skin, 30, 49.4, 9, 7);
  scaly(s, m.skin);
  s.poly([[28, 55.4], [36, 55.4], [34.4, 58.2], [32, 59.4], [29.6, 58.2]], m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, 28.4, 55.8, 35.6, 55.8, '#1e1a10', .4); stroke(s, 32, 55.8, 32, 59, '#2a261a', .3);
  eye(s, 27.2, 49.6, { rx: .75, ry: .75, iris: c.eye }); eye(s, 36.8, 49.6, { rx: .75, ry: .75, iris: c.eye });
  stroke(s, 25.6, 48.4, 28.8, 48.6, BROW, .4); stroke(s, 38.4, 48.4, 35.2, 48.6, BROW, .4);
  for (const d of [-1, 1]) for (const k of [-1.4, 0, 1.4]) { const x = 32 + d * 24.6 + k; stroke(s, x, 59.6, x + d * .5, 60.6, '#e8dcc0', .32); } };
const snapS = c => s => { const m = snapM(s, c);
  /* far legs */
  tube(s, [[24, 52], [21.6, 58]], 2.4, 2.2, m.skinF); tube(s, [[40, 52], [44, 58]], 2.4, 2.2, m.skinF);
  /* the long tail with its row of crests, lying out behind */
  tube(s, [[20, 51.6], [12, 54], [5, 56.6], [1, 58]], 3.4, .7, m.skin); for (const x of [5, 8.4, 11.8, 15.2]) s.poly([[x - 1.4, 55.6 - (x - 5) * .22], [x - .2, 52.6 - (x - 5) * .22], [x + 1.2, 55 - (x - 5) * .22]], m.skin);
  /* the carapace: low, three saw-toothed keels, the rear edge serrated */
  dome(s, 31, 53.4, 15.6, 10.4, m.shell); s.ell(31, 53.4, 16, 2, m.rim);
  for (const x of [16.2, 18, 19.8]) s.poly([[x - 1.2, 52], [x - 1.4, 55], [x + .6, 53.4]], m.shell);
  relight(s, m.shell, 26, 45, 18, 10, { max: 3 });
  keel(s, m.keel, 20, 47.4, 42, 46.4, 6, 1.6); keel(s, m.keel, 19, 50.4, 43, 49.6, 5, 1.1);
  relight(s, m.keel, 26, 43, 20, 8);
  paint(s, m.shell, m.shell, 1, (px, py) => [23, 30, 37].some(x => Math.abs(px - x) < .4) && py > 48, [15, 44, 47, 54]);
  for (const [x, y, r] of [[27, 44.4, 3], [36, 44.8, 2.4]]) s.ell(x, y, r, r * .5, m.moss);
  fur(s, m.moss, 1, [22, 42, 40, 46], 1, 6);
  tube(s, [[33, 45], [34, 49], [32.6, 52]], .9, .5, m.weed);
  /* the neck and the huge head with its hooked beak */
  tube(s, [[44, 51.6], [49, 51]], 3.6, 3.4, m.skin);
  s.ell(53, 50.6, 5.2, 4.2, m.skin); s.poly([[49, 48], [58.6, 48.6], [59, 52.6], [50, 54.4]], m.skin); soft(s, m.skin, 51.6, 48.6, 6, 5);
  s.poly([[56.4, 51], [61, 50.4], [61.6, 53.2], [60.2, 55], [59, 53], [56.4, 53.4]], m.beak); s.edges(m.beak);
  /* near legs: the hind leg sprawled under the rear, the foreleg reaching forward from under the shell, elbow forward */
  tube(s, [[22, 52.4], [19, 58]], 3, 2.6, m.skin); s.ell(18.4, 58.8, 3.4, 1.5, m.skin);
  tube(s, [[40, 52.4], [44, 55], [44.6, 58]], 3, 2.6, m.skin); s.ell(45.6, 58.8, 3.4, 1.5, m.skin);
  scaly(s, m.skin);
  s.outline();
  stroke(s, 55, 53.2, 60.4, 52.8, '#1e1a10', .4);
  eye(s, 54.4, 48.6, { rx: .75, ry: .75, iris: c.eye }); stroke(s, 52.6, 47.4, 56, 47.8, BROW, .4);
  for (const x of [16.8, 18.4, 44.6, 46.4]) stroke(s, x + 1, 59.6, x + 1.6, 60.6, '#e8dcc0', .32); };

/* ================================ FEN WRAITH ================================ */
/* the Scots wraith over the fen (docs/anatomy/humanoids.md, Part 8, wraith): a shroud hung on the ghost of a body. The
   hood keeps a skull-sized dome (its tip flopping back), with two cold eye lights in its shadow; the cloth hangs from
   the two shoulder corners in pipe folds to a frayed hem; one sleeve reaches with a bony hand, the other bends at the
   elbow to hold out a marsh lantern on its chain. Drifting, so in profile the trunk leans forward and the shroud below
   the waist trails back. */
const WRAITH = { cloak: '#6c5c9e', inner: '#1c1630', bone: '#c4bcd0', eye: '#c8f4ff', lamp: '#e8f070', metal: '#5a5248', mist: '#a8a0c8' };
const wrM = (s, c) => mats(s, { cloak: [c.cloak, { hi: .34, gl: .6 }], hood: [c.cloak, { hi: .34, gl: .6 }], sleeve: [c.cloak, { hi: .34, gl: .6 }], cloakD: mix(c.cloak, '#140c24', .38), inner: [c.inner, '#2a2240', '#342a4c', '#3c3256', '#463a60'], bone: [c.bone, { lo: .36 }], metal: c.metal, lamp: hot(c.lamp) });
const lantern = (s, m, x, y, c) => { stroke(s, x, y - 7, x, y - 4, '#3a3430', .3); s.rect(x - 2.6, y - 4, 5.2, 1.4, m.metal); s.rect(x - 2.6, y + 3.6, 5.2, 1.4, m.metal);
  s.ell(x, y + .4, 2.4, 3.6, m.lamp, { flat: 3 }); s.line(x - 2.4, y - 3, x - 2.4, y + 4, m.metal, 1); s.line(x + 2.4, y - 3, x + 2.4, y + 4, m.metal, 1); return () => { fe(s, x, y + .6, 1, 1.8, WHITE); fe(s, x, y - 7.6, .7, .7, c.lamp); }; };
/* pipe folds falling from the shoulder corners: dark valleys fanning from (x0, y0) toward the hem */
const pipes = (s, m, cx, y0, y1, w0, w1, n) => paint(s, m, m, 1, (px, py) => { const t = (py - y0) / (y1 - y0); if (t < .08) return false; const w = w0 + (w1 - w0) * t, u = (px - cx) / w * n; return Math.abs(u - Math.round(u)) < .09 + t * .05; }, [cx - w1 - 2, y0, cx + w1 + 2, y1 + 6]);
const wraithF = c => s => { const m = wrM(s, c);
  /* the shroud's back layer, the body's cloth from the shoulder corners to the frayed hem */
  s.poly([[24, 26], [40, 26], [45, 40], [48, 52], ...rag(16, 48, 54, 9, 6, 2), [16, 52], [19, 40]], m.cloakD); s.edges(m.cloakD);
  s.poly([[23.6, 27.4], [26.4, 25], [37.6, 25], [40.4, 27.4], [42.6, 40], [44, 51], ...rag(20, 44, 52, 7, 4, 5), [20, 51], [21.4, 40]], m.cloak); relight(s, m.cloak, 28, 28, 22, 28, { max: 3 });
  pipes(s, m.cloak, 32, 28, 52, 7, 12, 4);
  /* the lantern arm: a sleeve from the right shoulder corner, the elbow at the waist, the forearm held out */
  tube(s, [[40, 28], [44, 36.4], [49.4, 35.6]], 2.4, 1.9, m.sleeve); tube(s, [[49.4, 35.6], [51.6, 36.4]], 1.1, .9, m.bone);
  const lit = lantern(s, m, 52.4, 45, c);
  /* the reaching arm: a sleeve from the left shoulder corner, elbow out, the bony hand open */
  tube(s, [[24, 28], [19.6, 35.6], [16.4, 41]], 2.4, 1.9, m.sleeve); for (const d of [-1.4, 0, 1.4]) tube(s, [[16.2, 41.6], [16.2 + d, 45.8]], .65, .4, m.bone);
  relight(s, m.sleeve, 30, 30, 22, 14, { max: 3 });
  /* the hood: a dome round a skull, its tip flopped back, the face in shadow */
  s.ell(32, 16.6, 8, 8.4, m.hood); s.poly([[27, 10], [31, 5.4], [35, 6.6], [36, 11]], m.hood); s.poly([[24.6, 20], [39.4, 20], [41, 27.4], [23, 27.4]], m.hood); relight(s, m.hood, 29, 12, 10, 12, { max: 3 });
  s.ell(32, 19, 5.4, 6, m.inner, { flat: 1 }); s.edges(m.hood);
  s.outline();
  glow(s, 29.8, 19, c.eye, .9, 1.1); glow(s, 34.2, 19, c.eye, .9, 1.1); stroke(s, 30.4, 23.2, 33.6, 23.2, '#0e0a18', .35);
  lit(); specks(s, [16, 52, 48, 60], 9, [c.mist, mix(c.mist, '#ffffff', .4)], 3, .5); };
const wraithS = c => s => { const m = wrM(s, c);
  /* drifting right: the trunk leans forward, the shroud below the waist streams back in frays */
  s.poly([[28, 25], [36, 25], [40, 34], [39, 42], [32, 47], [22, 52], [12, 56], [14, 52], [6, 53], [11, 48], [4, 46], [13, 42], [20, 36], [24, 28]], m.cloakD); s.edges(m.cloakD);
  s.poly([[29, 26], [35.6, 25.4], [38.4, 33], [38, 41], [31.6, 45.6], [24, 49.4], [17.6, 50], [21, 45], [16.4, 43], [22, 38], [26, 29]], m.cloak); relight(s, m.cloak, 30, 28, 18, 24, { max: 3 });
  paint(s, m.cloak, m.cloak, 1, (px, py) => { const u = px + (py - 26) * .8; return Math.abs(((u % 5) + 5) % 5 - 2.5) < .35 && py > 30; }, [14, 26, 40, 52]);
  /* the lantern arm: sleeve from the shoulder corner, the elbow bent at the waist, the forearm out in front */
  tube(s, [[33, 28], [35, 36], [44, 33.4]], 2.4, 1.9, m.sleeve); tube(s, [[44, 33.4], [47.4, 33.8]], 1.1, .9, m.bone);
  relight(s, m.sleeve, 36, 30, 10, 8, { max: 3 });
  const lit = lantern(s, m, 49, 42, c);
  /* the hood: a dome round the skull, the tip flopped back, the face opening at its front */
  s.ell(34, 16.4, 7.6, 8.2, m.hood); s.poly([[30, 10.6], [24.6, 8], [28, 13.6]], m.hood); s.poly([[27.6, 19], [40.6, 21], [38, 27], [28, 27.4]], m.hood); relight(s, m.hood, 31, 12, 10, 12, { max: 3 });
  s.ell(39, 19, 3.2, 5.4, m.inner, { flat: 1 }); s.edges(m.hood);
  s.outline();
  glow(s, 40, 18.6, c.eye, .9, 1.1); lit(); specks(s, [4, 46, 40, 60], 9, [c.mist, mix(c.mist, '#ffffff', .4)], 5, .5); };

/* ================================ HOLLOW SHADE ================================ */
/* a patch of dark that stands up: a smoky head with wide hollow eyes and a small round humming mouth, hunched
   shoulders, long arms ending in thin claws, the body thinning into a twist of smoke; smoke curls off its crown */
const SHADE = { dark: '#2c2440', smoke: '#4a3a6a', eye: '#e6dcff', wisp: '#6a5a8a' };
const shM = (s, c) => { const dk = [mix(c.dark, '#000000', .45), mix(c.dark, '#000000', .2), c.dark, mix(c.dark, c.smoke, .65), c.smoke];
  return mats(s, { dark: dk, head: dk.slice(), arm: dk.slice(), smoke: [mix(c.smoke, '#000000', .35), mix(c.smoke, c.dark, .5), c.smoke, mix(c.smoke, '#ffffff', .2), mix(c.smoke, '#ffffff', .35)], wisp: c.wisp }); };
/* a wisp of smoke off the crown: narrow and smooth where it leaves the head, swaying wider as it rises and rolling over
   into a curl at its top (a plume turns turbulent as it rises; docs/anatomy/humanoids.md, Part 1.6) */
const curl = (s, m, x, y, d, k = 1) => { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([x + (d * Math.sin(t * 3.2) * 1.2 + t * t * 4.4) * k, y - t * 7.4 * k]); }
  const [ex, ey] = p[p.length - 1]; for (let i = 1; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI * 1.2; p.push([ex + 1.8 * k + Math.cos(a) * 1.8 * k, ey + Math.sin(a) * 1.8 * k]); }
  tube(s, p, .35 * k, 1.3 * k, m); };
const wisps = (s, m, list) => { for (const pts of list) tube(s, pts, .55, .3, m); };
/* the shade by moonlight: a muted blue-violet rim along its top-left edges, the crown and shoulders a lit top plane, a
   faint reflected light along the edges turned away; it stays a patch of dark */
const shadeMoon = (s, m, c) => moonlit(s, [m.dark, m.head, m.arm], mix(c.dark, '#9c94e0', .5), { top: 2, reflC: mix(c.dark, '#6a7ac0', .45) });
const shadeF = c => s => { const m = shM(s, c);
  curl(s, m.wisp, 28, 11.6, -1, .9); curl(s, m.wisp, 33, 10, 1, 1.1);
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
  curl(s, m.wisp, 34, 10.4, -1, 1.1);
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
/* a squid of the kelp beds with an anglerfish's lure (docs/anatomy/birds-reptiles.md, kelplantern): mantle up, a body
   tube ribbed like a kelp frond with a pair of fins at its tip; below it the head, with the two very large eyes on its
   sides and the funnel underneath; eight arms hanging and curling on the ground and two feeding tentacles twice their
   length with suckered clubs. The lure is a fin spine rising from the top of the head and arching forward over the eyes
   to its glowing bait. */
const KELP = { kelp: '#3f7a52', frond: '#5c9d78', rib: '#a8c86a', lure: '#f0d870', root: '#4a5a34', eye: '#1e2a1e' };
const kelpM = (s, c) => mats(s, { kelp: [c.kelp, { hi: .36, gl: .65 }], head: [c.kelp, { hi: .36, gl: .65 }], frond: [c.frond, { lo: .36 }], frondF: mix(c.frond, '#0a1a14', .35), rib: c.rib, lure: hot(c.lure), root: c.root });
/* the mantle: a torpedo between its tip (x0, y0) and its base (x1, y1), r wide at the base, with the two fins at its tip */
const mantle = (s, m, x0, y0, x1, y1, r) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, P = (t, w) => [x0 + ux * L * t + nx * w, y0 + uy * L * t + ny * w];
  s.poly([P(.02, 0), P(.16, -r * 1.45), P(.36, -r * .7), P(.3, -r * .1), P(.3, r * .1), P(.36, r * .7), P(.16, r * 1.45)], m.frond); s.edges(m.frond);
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(P(t, -r * Math.sqrt(Math.sin(Math.min(1, t * 1.15) * Math.PI / 2)) * (t > .9 ? .96 : 1))); }
  for (let i = 12; i >= 0; i--) { const t = i / 12; pts.push(P(t, r * Math.sqrt(Math.sin(Math.min(1, t * 1.15) * Math.PI / 2)) * (t > .9 ? .96 : 1))); } s.poly(pts, m.kelp);
  paint(s, m.kelp, m.kelp, 1, (px, py) => { const t = ((px - x0) * ux + (py - y0) * uy) / L, w = (px - x0) * nx + (py - y0) * ny; return t > .2 && t < .96 && Math.abs(Math.abs(w) - r * .45) < .35; }, [0, 0, 64, 64]); };
const kArm = (s, m, pts, r0) => tube(s, pts, r0, .4, m);
const club = (s, m, x, y) => s.ell(x, y, 1.6, 1.1, m);
const kelpF = c => s => { const m = kelpM(s, c);
  /* the arms: the outer ones darker behind, curling out on the ground; the two long tentacles to the ground with their clubs */
  for (const d of [-1, 1]) { kArm(s, m.frondF, [[32 + d * 4, 37], [32 + d * 9, 42], [32 + d * 13, 46], [32 + d * 14.4, 43.6]], 1.6); kArm(s, m.frondF, [[32 + d * 3, 38], [32 + d * 7, 45], [32 + d * 9.6, 50], [32 + d * 11.6, 49]], 1.6); }
  for (const d of [-1, 1]) { tube(s, [[32 + d * 1.4, 38], [32 + d * 5, 50], [32 + d * 10, 57.6], [32 + d * 15, 58], [32 + d * 17.6, 55.6]], 1, .7, m.frond); club(s, m.frond, 32 + d * 17.4, 54.6); }
  for (const d of [-1, 1]) { kArm(s, m.frond, [[32 + d * 2, 38], [32 + d * 4.4, 45], [32 + d * 4, 50.4], [32 + d * 6, 51.6]], 1.7); kArm(s, m.frond, [[32 + d * .7, 38.4], [32 + d * 1.6, 46], [32 + d * .4, 52], [32 + d * 1.8, 53.6]], 1.6); }
  relight(s, m.frond, 30, 40, 18, 16, { max: 3 });
  mantle(s, m, 32, 4, 32, 32, 7.6); soft(s, m.kelp, 29.6, 14, 9, 18);
  s.ell(32, 33, 7.4, 5.2, m.head); soft(s, m.head, 30, 31, 8, 6); contact(s, m.head, m.kelp, 1);
  s.ell(32, 37.6, 1.8, 1.4, m.root);
  /* the lure: a spine from the top of the head, arching forward over the eyes to the glowing bait */
  tube(s, [[32, 29], [33.4, 24], [33, 21.4]], .7, .6, m.root);
  s.ell(32.6, 24.6, 2.4, 2.6, m.lure, { flat: 3 });
  s.outline();
  fe(s, 32.4, 24.2, 1.1, 1.3, WHITE);
  for (const d of [-1, 1]) { fe(s, 32 + d * 5, 33, 2.4, 2.6, '#e8f0d8'); fe(s, 32 + d * 5.2, 33.4, 1.6, 1.9, c.eye); fe(s, 32 + d * 5 - .7, 32.2, .6, .6, WHITE); }
  for (const d of [-1, 1]) for (const t of [.3, .55, .8]) fe(s, 32 + d * (1.4 + 4.4 * t), 41 + 14 * t, .35, .35, c.rib);
  specks(s, [16, 30, 48, 50], 5, ['#d8f0e0', '#b8e0c8'], 7, .45); };
const kelpS = c => s => { const m = kelpM(s, c);
  /* the mantle leans back over the head; the arms hang in front and curl on the ground, the tentacles reach forward */
  kArm(s, m.frondF, [[34, 38], [30, 44], [27.4, 50], [24, 51]], 1.6); kArm(s, m.frondF, [[35, 38.6], [34, 46], [31, 52], [29, 52.6]], 1.6);
  tube(s, [[37, 39], [36, 49], [30, 57.6], [24, 58.4], [21.4, 56]], 1, .7, m.frondF); club(s, m.frondF, 21.4, 55);
  relight(s, m.frondF, 30, 40, 18, 16, { max: 3 });
  mantle(s, m, 22, 6, 33, 32, 7.4); soft(s, m.kelp, 22, 14, 10, 16);
  s.ell(37, 34.4, 6.6, 5, m.head); soft(s, m.head, 35, 32, 7, 6); contact(s, m.head, m.kelp, 1);
  tube(s, [[35, 38.4], [40, 40.6]], 1.4, 1, m.root);
  tube(s, [[39, 39.6], [43, 49], [48, 57.6], [54, 58.4], [56.6, 56]], 1, .7, m.frond); club(s, m.frond, 56.8, 55);
  kArm(s, m.frond, [[38, 39], [41.6, 45], [43, 50.4], [45.4, 51.4]], 1.7); kArm(s, m.frond, [[36.6, 39.4], [37.6, 46], [36.2, 52], [38, 53.6]], 1.7);
  relight(s, m.frond, 36, 42, 12, 14, { max: 3 });
  tube(s, [[38.6, 30], [42, 25], [46.6, 24.4], [48.4, 28]], .7, .6, m.root);
  s.ell(48.6, 30.6, 2.4, 2.6, m.lure, { flat: 3 });
  s.outline();
  fe(s, 48.4, 30.2, 1.1, 1.3, WHITE);
  fe(s, 39.6, 33.4, 2.6, 2.8, '#e8f0d8'); fe(s, 40, 33.8, 1.8, 2, c.eye); fe(s, 39.2, 32.6, .6, .6, WHITE);
  for (const t of [.3, .55, .8]) fe(s, 40 + 7 * t, 43 + 13 * t, .35, .35, c.rib);
  specks(s, [6, 30, 40, 50], 5, ['#d8f0e0', '#b8e0c8'], 9, .45); };

/* ================================ SNOWCOIL ================================ */
/* a frost serpent (docs/anatomy/birds-reptiles.md, snowcoil): a snake about three metres long that rears a third of it.
   The body lies out along the snow in lateral waves, girth about a twentieth of the length, wide belly scutes down its
   underside and the tail tapering after the vent; the neck rises from the ground in an S, curved back before the
   strike, to a head wider than the neck with the eyes on its sides, a fan of icicle spines behind it, deep blue eyes
   and a forked tongue; frost glitters on its scales. */
const COIL = { scale: '#b2d7d9', belly: '#eef8f4', ice: '#8ac8e8', eye: '#2a5aa0', tongue: '#5a7ab8' };
const coilM = (s, c) => mats(s, { scale: [c.scale, { lo: .4, cool: '#3a5a8a' }], neck: [c.scale, { lo: .4, cool: '#3a5a8a' }], head: [c.scale, { lo: .4, cool: '#3a5a8a' }], scaleF: [mix(c.scale, '#2a3a5a', .25), { lo: .4 }], belly: [c.belly, { lo: .3 }], ice: [c.ice, { hi: .5, gl: .85 }] });
const coilScales = (s, ms, box) => { for (const mm of ms) scallops(s, mm, mm, 1, box, 3.4, 2.6, 1.1, .35); };
/* a serpent's body along pts (r0 at the tail end to r1), its belly a band down the side d (1 below the direction of
   travel), ringed into scutes every gap */
const serp = (s, m, mb, pts, r0, r1, bw = .45, gap = 1.6) => { tube(s, pts, r0, r1, m); const sp = spine(pts, r0, r1), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), R = Math.max(r0, r1) + 1, box = [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R];
  paint(s, m, mb, 2, (px, py) => { const q = sp(px, py), u = q.d / q.r; return u > 1 - bw * 2; }, box);
  paint(s, mb, mb, 1, (px, py) => { const q = sp(px, py); return ((q.t % gap) + gap) % gap < .4; }, box); return box; };
const iceFan = (s, m, x, y, a0, a1, n, L) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), l = L * (.7 + .3 * Math.sin(i * 1.7 + 1)); tube(s, [[x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 1.1, .3, m.ice); } };
const coilF = c => s => { const m = coilM(s, c);
  /* the body's waves out to both sides along the snow, then the neck rising in an S, belly to us */
  serp(s, m.scaleF, m.belly, [[9, 58.2], [15, 56], [21, 57.8], [27, 56.4], [31, 57.4]], .9, 2, .3);
  serp(s, m.scale, m.belly, [[55, 58.2], [49, 56], [43, 57.8], [37, 56.4], [33, 57.6]], .9, 2, .3);
  contact(s, m.scale, m.scaleF, 1);
  iceFan(s, m, 32, 44.4, -Math.PI * .95, -Math.PI * .05, 7, 6.4);
  tube(s, [[32, 58], [34, 53.8], [30.6, 50], [32, 46]], 2.2, 1.9, m.neck);
  tube(s, [[32, 58], [34, 53.8], [30.6, 50], [32, 46]], 1.2, 1, m.belly); paint(s, m.belly, m.belly, 1, (px, py) => py % 1.7 < .4, [26, 45, 38, 59]);
  relight(s, m.scale, 30, 54, 26, 6, { max: 3 }); relight(s, m.neck, 31, 49, 5, 8, { max: 3 }); contact(s, m.neck, m.scale, 1);
  s.ell(32, 44.4, 3.4, 2.8, m.head); s.poly([[29.2, 45], [34.8, 45], [33.4, 48], [30.6, 48]], m.head); soft(s, m.head, 31, 43.4, 4, 4);
  coilScales(s, [m.scale, m.scaleF, m.neck], [8, 40, 56, 60]);
  s.outline();
  stroke(s, 32, 48, 32, 49.6, c.tongue, .3); stroke(s, 32, 49.6, 31.3, 50.4, c.tongue, .25); stroke(s, 32, 49.6, 32.7, 50.4, c.tongue, .25);
  eye(s, 29.4, 44.6, { rx: .65, ry: .8, iris: c.eye }); eye(s, 34.6, 44.6, { rx: .65, ry: .8, iris: c.eye });
  specks(s, [10, 40, 54, 58], 10, ['#ffffff', '#dff4ff'], 11, .4); };
const coilS = c => s => { const m = coilM(s, c);
  /* laid out along the snow: the tail tip behind, a lateral wave (the far loop darker), the neck rising a third of the
     length in an S, curved back before the strike, the head held level */
  serp(s, m.scaleF, m.belly, [[16, 57.6], [22, 55.4], [28, 55.6], [33, 57.4]], 1.6, 1.8, .3);
  serp(s, m.scale, m.belly, [[2, 58.4], [9, 58], [16, 57.6], [24, 58], [32, 57.8], [38, 57.2], [41.6, 54], [39.6, 50], [40.6, 46], [44, 43.4]], .6, 2, .4);
  contact(s, m.scale, m.scaleF, 1);
  iceFan(s, m, 45.6, 42.4, Math.PI * .72, Math.PI * 1.45, 6, 6);
  relight(s, m.scale, 24, 52, 26, 8, { max: 3 });
  s.ell(47, 42.8, 3.2, 2.6, m.head); s.poly([[47, 40.8], [52.6, 42], [52.4, 44], [47, 45.2]], m.head); soft(s, m.head, 46, 41.8, 4, 3.4);
  coilScales(s, [m.scale, m.scaleF], [2, 36, 50, 60]);
  s.outline();
  stroke(s, 52.4, 43.6, 54.6, 43.6, c.tongue, .3); stroke(s, 54.6, 43.6, 55.6, 43, c.tongue, .25); stroke(s, 54.6, 43.6, 55.6, 44.2, c.tongue, .25); stroke(s, 48.4, 44.2, 52.4, 43.8, '#3a5a7a', .25);
  eye(s, 49, 42.2, { rx: .65, ry: .8, iris: c.eye });
  specks(s, [4, 40, 50, 58], 10, ['#ffffff', '#dff4ff'], 13, .4); };

/* ================================ CAIRN MIMIC ================================ */
/* a cairn that walks (docs/anatomy/humanoids.md, cairnmimic): four stacked stones as tall as the bottom one is wide
   (moss on the top ones), a jagged stone-toothed mouth glowing in the seam between the two lowest, two ember eyes in
   the crack; under the bottom stone a harvestman's eight legs, very long and thin (four or five times the cairn's
   width), each rising high above the top stone to its knee and dropping to the ground, the front pairs reaching
   forward, the back pairs back, the second pair the longest and held up as feelers in the side view. */
const CAIRN = { stone: '#85857c', stone2: '#9c9888', leg: '#5c5a54', moss: '#6a8a4a', glow: '#ffb04a' };
const cairnM = (s, c) => mats(s, { s1: [c.stone, { lo: .4 }], s2: [c.stone2, { lo: .4 }], s3: [c.stone, { lo: .4 }], s4: [c.stone2, { lo: .4 }], leg: [c.leg, { lo: .4 }], legF: [mix(c.leg, '#1a1820', .4), { lo: .4 }], moss: c.moss, mouth: hot(c.glow) });
/* a harvestman's leg: from the body (x, y) up to a knee high above, then down to the foot, with a little bend at the
   ankle; thin all the way */
const hLeg = (s, m, x, y, knee, foot, far) => { const ank = [foot[0] + (knee[0] - foot[0]) * .16, foot[1] - 4]; tube(s, [[x, y], knee], .95, .75, far ? m.legF : m.leg); tube(s, [knee, ank, foot], .75, .45, far ? m.legF : m.leg); };
const stones = (s, m, xs, k = 1) => { const [a, b, c2, d] = xs;
  s.ell(a[0], a[1], 11 * k, 5.2, m.s1); soft(s, m.s1, a[0] - 3, a[1] - 3, 13 * k, 8);
  s.ell(b[0], b[1], 8.2 * k, 4.6, m.s2); soft(s, m.s2, b[0] - 2.4, b[1] - 2.4, 10 * k, 7); contact(s, m.s2, m.s1, 0);
  s.ell(c2[0], c2[1], 5.8 * k, 3.8, m.s3); soft(s, m.s3, c2[0] - 2, c2[1] - 2, 7 * k, 5); contact(s, m.s3, m.s2, 0);
  s.ell(d[0], d[1], 3.4 * k, 2.6, m.s4); soft(s, m.s4, d[0] - 1, d[1] - 1.2, 4.4 * k, 4); contact(s, m.s4, m.s3, 0);
  for (const mm of [m.s1, m.s2, m.s3, m.s4]) grain(s, mm, (x, y, l, fx, fy) => (hash(Math.floor(fx * 1.4), Math.floor(fy * 1.4) + mm) < .1 && l > 1 && l < 4 ? l - 1 : null)); };
const cairnF = c => s => { const m = cairnM(s, c);
  /* the eight legs fanned out both sides from under the bottom stone, knees above the top stone */
  for (const d of [-1, 1]) {
    hLeg(s, m, 32 + d * 3, 46, [32 + d * 13, 8], [32 + d * 26, 59], true); hLeg(s, m, 32 + d * 2, 46, [32 + d * 9, 11], [32 + d * 19, 59], true);
    hLeg(s, m, 32 + d * 4, 46.6, [32 + d * 18, 12], [32 + d * 30.4, 59]); hLeg(s, m, 32 + d * 3, 47, [32 + d * 7, 15], [32 + d * 13, 59]); }
  stones(s, m, [[32, 41.4], [31.4, 33], [32.6, 26.6], [32, 21.6]]);
  s.ell(32, 37.2, 8, 1.9, m.mouth, { flat: 2 });
  for (const [x, y, r] of [[29.4, 29.6, 2.6], [34, 24.4, 2], [37, 31.4, 1.6]]) s.ell(x, y, r, r * .5, m.moss);
  s.outline();
  for (let i = 0; i < 6; i++) { const x = 25.4 + i * 2.2; stroke(s, x, 36.2, x + 1.1, 37.8, '#5a5650', .5); stroke(s, x + 1.1, 37.8, x + 2.2, 36.2, '#5a5650', .5); }
  glow(s, 28.6, 34.4, c.glow, .9, .7); glow(s, 35.4, 34.4, c.glow, .9, .7); };
const cairnS = c => s => { const m = cairnM(s, c);
  /* far legs, then the cairn, then the near legs: two pairs forward (the second, longest, raised as a feeler), two back */
  hLeg(s, m, 34, 46, [42, 10], [55, 59], true); hLeg(s, m, 28, 46, [22, 10], [9, 59], true); hLeg(s, m, 30, 46, [26, 14], [17, 59], true);
  stones(s, m, [[31, 41.4], [29.6, 33], [30.6, 26.6], [29.6, 21.6]], .9);
  s.poly([[36.6, 36.4], [41.4, 36], [41.8, 38.4], [36.6, 38.4]], m.mouth);
  for (const [x, y, r] of [[25, 29.6, 2.6], [30.6, 24.4, 2], [33.6, 31, 1.6]]) s.ell(x, y, r, r * .5, m.moss);
  hLeg(s, m, 34, 46.6, [40, 13], [50, 59]); hLeg(s, m, 28, 46.6, [21, 13], [12, 59]); hLeg(s, m, 30, 47, [27, 16], [21, 59]);
  tube(s, [[35, 46.4], [46, 14], [55.4, 9.6], [60.6, 12]], .9, .45, m.leg);
  s.outline();
  for (let i = 0; i < 3; i++) { const x = 36.8 + i * 1.6; stroke(s, x, 36.6, x + .8, 38, '#5a5650', .5); stroke(s, x + .8, 38, x + 1.6, 36.6, '#5a5650', .5); }
  glow(s, 37.6, 34.4, c.glow, .9, .7); };

/* ================================ RIMEWING ================================ */
/* a giant ice owl on the wing (docs/anatomy/birds-reptiles.md, rimewing; a snowy owl's colours and feathered feet, an
   eagle-owl's size and ear tufts, here grown as ice crystals): a big round head nearly as wide as the body with no
   neck to see, both eyes forward in a flat facial disc rimmed by a ruff, the short hooked bill pointing down and half
   buried in the disc's feathers; the body a barrel; raised wings whose primaries end in clear ice; a short rounded tail
   (a fifth of the length) tipped with ice; the legs feathered to the talons, two toes forward and two back. In profile
   the face is flat, the bill points down, and the body leans upright. */
const RIME = { feath: '#91b9cb', wing: '#6a8aa8', ice: '#d8f2ff', breast: '#e4f0f6', beak: '#c8d8e8', eye: '#3a6ab8', talon: '#3a4a5a' };
const rimeM = (s, c) => mats(s, { feath: [c.feath, { lo: .38, cool: '#3a4a7a' }], breast: [c.breast, { lo: .3 }], disc: [c.breast, { lo: .3 }], wing: c.wing, prim: [c.ice, { hi: .5, gl: .85 }], primD: mix(c.ice, c.wing, .35), covert: c.feath, ice: [c.ice, { hi: .5, gl: .9 }], beak: c.beak, talon: c.talon,
  wingF: mix(c.wing, '#1a2438', .35), primF: mix(c.ice, '#3a4a6a', .4), primFD: mix(c.ice, '#2a3a5a', .55), covertF: mix(c.feath, '#2a3a5a', .35) });
/* an ear tuft of ice crystals, leaning out by d */
const tuft = (s, m, x, y, d) => { for (const [a, l] of [[-.1, 5], [.25, 6.4], [.55, 4.6]]) { const A2 = d * a; tube(s, [[x, y], [x + Math.sin(A2) * l, y - Math.cos(A2) * l]], 1.1, .3, m.ice); } };
const rimeTail = (s, m, pts) => { for (const [a, b] of pts) { tube(s, [a, b], 1.6, 1.2, m.feath); s.ell(b[0], b[1], 1.3, 1, m.ice); } };
const rimeF = c => s => { const m = rimeM(s, c);
  wing(s, m, 24.6, 32, -1, .82); wing(s, m, 39.4, 32, 1, .82);
  rimeTail(s, m, [[[30, 46], [29, 51]], [[32, 46], [32, 52]], [[34, 46], [35, 51]]]);
  /* the feathered legs, close together, to the talons */
  tube(s, [[29.4, 45], [29.4, 52]], 1.7, 1.4, m.breast); tube(s, [[34.6, 45], [34.6, 52]], 1.7, 1.4, m.breast);
  s.ell(32, 38.6, 9.6, 10, m.feath); s.ell(32, 40.4, 6.6, 7.4, m.breast); relight(s, m.feath, 29, 33, 11, 12); soft(s, m.breast, 30, 38, 7, 8);
  scallops(s, m.breast, m.feath, 2, [25, 35, 39, 48], 3.4, 2.8, 1.1, .36);
  tuft(s, m, 25.6, 18.4, -1); tuft(s, m, 38.4, 18.4, 1);
  s.ell(32, 24, 9.4, 8, m.feath); soft(s, m.feath, 30, 21, 10, 9); contact(s, m.feath, m.breast, 1);
  /* the facial disc: two pale rounds about the eyes inside a darker ruff */
  s.ell(28.4, 24.6, 4.2, 4.4, m.disc); s.ell(35.6, 24.6, 4.2, 4.4, m.disc); relight(s, m.disc, 30, 22, 8, 7, { max: 3 });
  paint(s, m.disc, m.disc, 1, (px, py) => { const a = Math.atan2(py - 24.6, px - (px < 32 ? 28.4 : 35.6)); return Math.abs(((a * 6 / Math.PI) % 1 + 1) % 1 - .5) < .07; }, [23, 19, 41, 30]);
  s.poly([[31, 26], [33, 26], [32, 29.4]], m.beak); s.edges(m.beak);
  s.outline();
  for (const x of [29.4, 34.6]) { stroke(s, x, 52.2, x - 1.4, 53.8, c.talon, .4); stroke(s, x, 52.2, x - .4, 54.4, c.talon, .4); stroke(s, x, 52.2, x + 1.4, 53.8, c.talon, .4); }
  eye(s, 28.4, 24.2, { rx: 1.5, ry: 1.6, iris: c.eye, white: '#f4fbff' }); eye(s, 35.6, 24.2, { rx: 1.5, ry: 1.6, iris: c.eye, white: '#f4fbff' });
  specks(s, [10, 4, 54, 54], 8, ['#ffffff'], 17, .45); };
const rimeS = c => s => { const m = rimeM(s, c), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF };
  wing(s, far, 35, 31, -1, .72);
  /* the short rounded tail, out behind under the body */
  rimeTail(s, m, [[[25, 44], [19.6, 49]], [[26, 45], [21, 51]]]);
  tube(s, [[33, 45], [34.6, 52]], 1.8, 1.4, m.breast); tube(s, [[30, 45], [30.6, 52]], 1.7, 1.3, m.covertF);
  /* the body leaning upright, the breast forward */
  s.ell(31.6, 38.4, 8.6, 9.6, m.feath); s.ell(35.4, 40, 4.6, 7, m.breast); relight(s, m.feath, 29, 33, 11, 11); soft(s, m.breast, 34, 38, 6, 7);
  scallops(s, m.breast, m.feath, 2, [31, 34, 42, 48], 3.4, 2.8, 1.1, .36);
  tuft(s, m, 30.6, 17.6, -1);
  /* the head, round, no neck: the flat face at the front, the disc's edge, the bill pointing down out of its feathers */
  s.ell(34, 24.4, 8.4, 8, m.feath); soft(s, m.feath, 32, 21, 9, 9); contact(s, m.feath, m.breast, 1);
  s.poly([[39.2, 17.6], [42.6, 20.6], [42.8, 28], [40, 31.6], [38.4, 26]], m.disc); relight(s, m.disc, 40, 22, 4, 6, { max: 3 });
  s.poly([[41.8, 24.6], [44.4, 25.6], [43.6, 28.6], [42.2, 27.6]], m.beak); s.edges(m.beak);
  wing(s, m, 26.4, 34.4, -1, .8);
  s.outline();
  stroke(s, 39, 18.6, 38.2, 27, mix(c.feath, '#2a3a5a', .55), .3);
  for (const x of [30.6, 34.6]) { stroke(s, x, 52.2, x + 2, 53.8, c.talon, .4); stroke(s, x, 52.2, x + .8, 54.4, c.talon, .4); stroke(s, x, 52.2, x - 1.4, 53.6, c.talon, .4); }
  eye(s, 41.2, 23.2, { rx: 1.2, ry: 1.6, iris: c.eye, white: '#f4fbff', look: .3 });
  specks(s, [6, 4, 56, 54], 8, ['#ffffff'], 19, .45); };

/* ================================ MURKBELL ================================ */
/* a fen jelly the size of a drowned bell (docs/anatomy/birds-reptiles.md, murkbell; a lion's mane jellyfish): the bell
   a wide dome, about half as tall as it is across, verdigris with a bronze rim cut into eight lobes; from the middle
   of its underside the stalk hangs like a clapper, glowing at its end, with four frilly oral arms falling from it in
   curtains, and from the rim many fine marginal tentacles in eight groups, far longer, beaded like reed seeds. No face:
   a jellyfish has none. Radially symmetric, so the side is the front drifting: the bell tipped into its way and the
   tentacles trailing behind. */
const MURK = { bell: '#718b6b', lip: '#b08a3a', dark: '#1e2a1e', clap: '#d8f070', tend: '#5a7a50', bead: '#c8d890' };
const murkM = (s, c) => mats(s, { bell: [c.bell, { hi: .36, gl: .7 }], lip: [c.lip, { hi: .45, gl: .8 }], dark: [c.dark, mix(c.dark, '#000000', .3), c.dark, mix(c.dark, c.bell, .3), mix(c.dark, c.bell, .45)], clap: hot(c.clap), tend: [c.tend, { lo: .38 }], tendF: mix(c.tend, '#0a140a', .4), bead: c.bead });
/* the bell: a dome over (cx, rim), w half across and h tall, its rim cut into lobes; sk leans it (x moves with height) */
const jellyBell = (s, m, cx, rim, w, h, lobes, sk = 0) => { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + Math.PI * i / 20, y = rim + Math.sin(a) * h; p.push([cx + Math.cos(a) * w + (rim - y) * sk, y]); }
  for (let i = 0; i <= lobes * 4; i++) { const t = i / (lobes * 4), x = cx + w - 2 * w * t; p.push([x, rim + 1.6 * Math.abs(Math.sin(t * lobes * Math.PI))]); } s.poly(p, m.bell);
  s.poly(p.slice(21).map(([x, y]) => [x, y]).concat([[cx - w * .9, rim - 1.2], [cx + w * .9, rim - 1.2]]), m.lip); };
/* an oral arm: a frilly curtain from (x, y) down to length L, its edge waving */
const oral = (s, m, x, y, L, d, w = 2.2) => { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([x + d * Math.sin(t * 3) * 1.6 - w * (1 - t * .5) + Math.sin(t * 19) * .6, y + L * t]); }
  for (let i = 10; i >= 0; i--) { const t = i / 10; p.push([x + d * Math.sin(t * 3) * 1.6 + w * (1 - t * .5) + Math.sin(t * 17 + 1) * .6, y + L * t]); } s.poly(p, m); };
/* fine marginal tentacles: thin waving lines from the rim, a few beads along them */
const hair = (s, x0, x1, y, L, c, seed, n, drift = 0) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, l = L * (.7 + hash(i, seed) * .45); let px = x, py = y;
  for (let k = 1; k <= 8; k++) { const t = k / 8, nx = x + Math.sin(t * 5 + i) * 1.1 + drift * t * t * l * .35, ny = y + l * t; stroke(s, px, py, nx, ny, c, .22); px = nx; py = ny; } } };
const murkF = c => s => { const m = murkM(s, c), tf = mix(c.tend, '#0a140a', .3);
  hair(s, 16, 48, 26, 30, tf, 3, 22);
  s.ell(32, 26, 15, 2.6, m.dark, { flat: 1 });
  for (const [x, d, L] of [[27, -1, 24], [37, 1, 24]]) oral(s, m.tendF, x, 29, L, d, 2.4);
  for (const [x, d, L] of [[29.6, 1, 27], [34.4, -1, 26]]) oral(s, m.tend, x, 29, L, d, 2.6);
  relight(s, m.tend, 30, 34, 10, 20, { max: 3 });
  tube(s, [[32, 26], [32, 32]], 1.2, 1, m.dark); s.ell(32, 33.6, 2.4, 2.6, m.clap, { flat: 3 });
  jellyBell(s, m, 32, 25, 17, 9.6, 8); soft(s, m.bell, 27, 18, 18, 12, { max: 3 });
  paint(s, m.bell, m.bell, 1, (px, py) => { const a = Math.atan2(py - 25, px - 32); return Math.abs(((a * 8 / Math.PI) % 1 + 1) % 1 - .5) < .05 && py > 18; }, [14, 14, 50, 26]);
  relight(s, m.lip, 26, 24, 18, 3);
  s.outline();
  fe(s, 32, 33.6, 1.1, 1.2, WHITE);
  for (const [x, y] of [[19.4, 40], [24, 47], [40, 44], [45, 50], [21, 53], [43, 56]]) fe(s, x, y, .55, .55, c.bead);
  specks(s, [14, 40, 50, 60], 4, [c.bead], 21, .4); };
const murkS = c => s => { const m = murkM(s, c), tf = mix(c.tend, '#0a140a', .3);
  /* drifting right: the bell tipped forward into its way, the arms and tentacles trailing behind and below */
  hair(s, 17, 47, 26, 30, tf, 5, 22, -1);
  s.ell(33, 26, 14, 2.6, m.dark, { flat: 1 });
  for (const [x, L] of [[30, 25], [37, 23]]) oral(s, m.tendF, x, 29, L, -1, 2.4);
  for (const [x, L] of [[33.4, 27]]) oral(s, m.tend, x, 29, L, -1, 2.6);
  relight(s, m.tend, 31, 34, 10, 20, { max: 3 });
  tube(s, [[33, 26], [32.4, 32]], 1.2, 1, m.dark); s.ell(32.2, 33.6, 2.4, 2.6, m.clap, { flat: 3 });
  jellyBell(s, m, 33, 25, 16, 9.6, 8, .18); soft(s, m.bell, 29, 18, 18, 12, { max: 3 });
  paint(s, m.bell, m.bell, 1, (px, py) => { const a = Math.atan2(py - 25, px - 33 - (25 - py) * .18); return Math.abs(((a * 8 / Math.PI) % 1 + 1) % 1 - .5) < .05 && py > 18; }, [14, 14, 52, 26]);
  relight(s, m.lip, 28, 24, 18, 3);
  s.outline();
  fe(s, 32.2, 33.6, 1.1, 1.2, WHITE);
  for (const [x, y] of [[18, 42], [23, 49], [37, 45], [41, 52], [20, 55]]) fe(s, x, y, .55, .55, c.bead);
  specks(s, [10, 40, 46, 60], 4, [c.bead], 23, .4); };

/* ================================ REEDSTALKER ================================ */
/* a thing of the reed beds that walks, built like a stick insect (docs/anatomy/humanoids.md, reedstalker): a slender
   upright body of bound reed, six limbs from the thorax one segment apart, the middle and hind pairs standing splayed
   with high knees and the joints bending out and down, the front pair raised and folded with curved sickle leaves; a
   cattail head split by a slit with two yellow eyes, blades bristling at the shoulders */
const REED = { reed: '#718b56', dark: '#4a5a36', cat: '#6e4428', bind: '#a89a5a', leaf: '#8aa860', eye: '#f0e040' };
const reedM = (s, c) => mats(s, { reed: [c.reed, { lo: .38 }], reedF: [mix(c.reed, '#141a0c', .35), { lo: .4 }], cat: [c.cat, { hi: .3 }], bind: c.bind, leaf: [c.leaf, { hi: .4 }], leafF: mix(c.leaf, '#141a0c', .35) });
const reedLines = (s, m, box) => paint(s, m, m, 1, (px, py) => { const k = Math.floor(px * 1.3); return k % 4 === 0 && hash(k, Math.floor(py / 5)) < .8; }, box);
const sickle = (s, m, x, y, d, up = 0) => { s.poly([[x, y], [x + d * 3, y - 2 - up], [x + d * 7, y + 1 - up], [x + d * 8, y + 6 - up], [x + d * 6, y + 3 - up], [x + d * 3, y + 1.4 - up * .5]], m); s.edges(m); };
/* a stick insect's leg of reed: coxa at the thorax, the femur out and up to a high knee, the tibia down and out, a thin
   tarsus to the ground ending in a little hooked claw */
const reedLeg = (s, m, pts, r = 1.3) => { tube(s, pts.slice(0, 2), r, r * .85, m); tube(s, pts.slice(1, 3), r * .85, r * .6, m); tube(s, pts.slice(2), r * .55, r * .4, m);
  s.ell(pts[1][0], pts[1][1], r * .95, r * .95, m); const [x, y] = pts[pts.length - 1], d = Math.sign(x - pts[pts.length - 2][0]) || 1; tube(s, [[x, y], [x + d * 1.2, y + .2]], .45, .3, m); };
const reedBody = (s, m, top, bot) => { tube(s, [top, [(top[0] * 2 + bot[0]) / 3, 34], bot], 2, 1.2, m.reed); relight(s, m.reed, top[0] - 1, 22, 4, 28, { max: 3 }); cylAdd(s, m.reed, 16, 50); };
const reedF = c => s => { const m = reedM(s, c);
  /* the hind pair (from the back of the thorax) and the middle pair stand splayed, knees high, the joints bending out and down */
  for (const d of [-1, 1]) reedLeg(s, m.reedF, [[32 + d * 1.4, 32], [32 + d * 9, 28], [32 + d * 11.6, 46], [32 + d * 12, 58.6]], 1.2);
  for (const d of [-1, 1]) reedLeg(s, m.reed, [[32 + d * 1.6, 27], [32 + d * 13.4, 21.4], [32 + d * 18, 44], [32 + d * 19.4, 58.6]], 1.4);
  for (const [a, b] of [[[30.4, 21], [24, 13]], [[33.6, 21], [40, 13]]]) tube(s, [a, b], .9, .3, m.leafF);
  reedBody(s, m, [32, 17], [32, 48]); reedLines(s, m.reed, [26, 16, 38, 50]);
  for (const y of [22, 27, 32]) s.rect(29.8, y - .6, 4.4, 1.2, m.bind);
  /* the forelegs, the front pair, raised and folded with a curved sickle leaf at each end */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 1.6, 22], [32 + d * 9.4, 16.4]], 1.2, 1, m.reed); tube(s, [[32 + d * 9.4, 16.4], [32 + d * 13.4, 27]], 1, .8, m.reed); s.ell(32 + d * 9.4, 16.4, 1.1, 1.1, m.reed); }
  sickle(s, m.leaf, 32 - 13.4, 27, -1); sickle(s, m.leaf, 32 + 13.4, 27, 1);
  tube(s, [[32, 17], [32, 14]], 1, .9, m.reedF);
  s.ell(32, 8.6, 4.4, 7.4, m.cat); soft(s, m.cat, 31, 6, 6, 9); tube(s, [[32, 1.6], [32.4, -1]], .5, .3, m.reedF);
  s.outline();
  stroke(s, 28.2, 9.4, 35.8, 9.4, '#1e1008', .7); glow(s, 30.2, 9.4, c.eye, .8, .55); glow(s, 33.8, 9.4, c.eye, .8, .55); };
const reedS = c => s => { const m = reedM(s, c);
  /* in profile the far legs first, a little behind the near ones */
  reedLeg(s, m.reedF, [[30.6, 27], [37, 21.6], [41, 44], [42.4, 58.6]], 1.2); reedLeg(s, m.reedF, [[30, 32], [24.6, 27.4], [20.4, 46], [19.4, 58.6]], 1.2);
  tube(s, [[31.4, 22], [36.4, 17], [40, 26.6]], 1, .8, m.reedF); sickle(s, m.leafF, 40, 26.6, 1, 1);
  tube(s, [[30.6, 21], [25, 12]], .9, .3, m.leafF);
  reedBody(s, m, [32.4, 17], [29.6, 48]); reedLines(s, m.reed, [26, 16, 38, 50]);
  for (const y of [22, 27, 32]) s.rect(29.4 + (32 - y) * .08, y - .6, 4.2, 1.2, m.bind);
  /* the near middle leg reaches forward, the near hind leg back */
  reedLeg(s, m.reed, [[31.6, 27], [40.4, 22.4], [45, 44], [46.6, 58.6]], 1.4); reedLeg(s, m.reed, [[30.6, 32], [22, 28], [16.4, 46], [14.6, 58.6]], 1.4);
  tube(s, [[32, 22], [38.4, 16.4], [43.4, 27]], 1.2, .9, m.reed); s.ell(38.4, 16.4, 1.1, 1.1, m.reed); sickle(s, m.leaf, 43.4, 27, 1);
  tube(s, [[32.6, 21], [28.6, 11]], .9, .3, m.leaf);
  tube(s, [[32.6, 17], [33.4, 14]], 1, .9, m.reedF);
  s.ell(34.4, 8.8, 4.2, 7.4, m.cat); soft(s, m.cat, 33.4, 6, 6, 9); tube(s, [[34, 1.8], [33.4, -1]], .5, .3, m.reedF);
  s.outline();
  stroke(s, 34.4, 9.4, 38.8, 9.4, '#1e1008', .7); glow(s, 37.2, 9.4, c.eye, .8, .55); };

/* ================================ SILT MARIONETTE ================================ */
/* a puppet of river clay that dances by itself: the wooden control bar above it with strings to its head, hands and
   knees, a round head with painted eyes, rosy cheeks and a painted smile, ball joints at every limb (hips at a human
   height, docs/anatomy/humanoids.md, siltmarionette), a little tunic; it hangs from the strings, which run straight
   up from where they are tied, one knee lifted and the toes pointing down, silt dripping from its feet */
const SILT = { clay: '#a898a8', cloth: '#87768f', bar: '#6a5040', string: '#e8e0f0', joint: '#5a4a5c', cheek: '#d87a8a', paint: '#2a1a2a', drip: '#7a6a5a' };
const siltM = (s, c) => mats(s, { clay: [c.clay, { lo: .38 }], head: [c.clay, { lo: .38 }], cloth: [c.cloth, { hi: .32 }], bar: c.bar, joint: c.joint, drip: c.drip });
const limb = (s, m, a, b, r) => { tube(s, [a, b], r, r * .85, m.clay); s.ell(b[0], b[1], r * 1.05, r * 1.05, m.joint); const P = s.pj || (s.pj = { limbs: [], joints: [], balls: [] }); P.limbs.push([a, b, r * .92]); P.joints.push([b[0], b[1], r * 1.05]); };
const ball = (s, m, x, y, rx, ry) => { s.ell(x, y, rx, ry, m); const P = s.pj || (s.pj = { limbs: [], joints: [], balls: [] }); P.balls.push([x, y, rx, ry]); };
const sjoint = (s, m, x, y, r) => { s.ell(x, y, r, r, m.joint); const P = s.pj || (s.pj = { limbs: [], joints: [], balls: [] }); P.joints.push([x, y, r]); };
const siltF = c => s => { const m = siltM(s, c);
  s.rect(13, 2, 38, 2.2, m.bar); s.rect(30.8, -.5, 2.4, 8, m.bar);
  /* hanging from its strings: hips at a human height with ball joints, one knee lifted by its string, the toes pointing down */
  limb(s, m, [28.4, 37.6], [26.2, 45], 2); limb(s, m, [26.2, 45], [27.4, 53], 1.8); ball(s, m.clay, 27.6, 55.6, 1.6, 2.6);
  limb(s, m, [35.6, 37.6], [36.4, 47], 2); limb(s, m, [36.4, 47], [36.6, 55], 1.8); ball(s, m.clay, 36.8, 57.2, 1.6, 2.4);
  limb(s, m, [24, 26], [19, 31], 1.8); limb(s, m, [19, 31], [15.6, 24], 1.5); ball(s, m.clay, 15.6, 22.6, 2, 2);
  limb(s, m, [40, 26], [44, 33], 1.8); limb(s, m, [44, 33], [47, 39.6], 1.5); ball(s, m.clay, 47.2, 41.2, 2, 2);
  ball(s, m.clay, 32, 35.6, 5.4, 2.8);
  s.poly([[24, 24], [40, 24], [40.6, 30], [39.4, 34.4], [24.6, 34.4], [23.4, 30]], m.cloth); s.edges(m.cloth); relight(s, m.cloth, 28, 26, 16, 12); dressFolds(s, m.cloth, 32, 24, 34.4, 16, 16, 4);
  sjoint(s, m, 24, 25.4, 2.2); sjoint(s, m, 40, 25.4, 2.2); sjoint(s, m, 28.4, 37.6, 1.9); sjoint(s, m, 35.6, 37.6, 1.9);
  s.ell(32, 15, 8, 8.4, m.head); soft(s, m.head, 30, 12, 9, 10);
  puppetLight(s, m);
  s.outline();
  /* the strings run straight up from the head, the hands and the knees */
  for (const [x, y1] of [[15.6, 20.6], [47.2, 39.2], [32, 6.6]]) stroke(s, x, 3.6, x, y1, c.string, .22);
  for (const [x, y1] of [[26.2, 43], [36.4, 45]]) { stroke(s, x, 3.6, x, 8.4, c.string, .22); stroke(s, x, 23.8, x, y1, c.string, .22); }
  fe(s, 28.6, 14.4, 1.2, 1.4, c.paint); fe(s, 35.4, 14.4, 1.2, 1.4, c.paint); fe(s, 28.2, 13.8, .45, .45, WHITE); fe(s, 35, 13.8, .45, .45, WHITE);
  fe(s, 26.6, 18, 1.4, .8, c.cheek); fe(s, 37.4, 18, 1.4, .8, c.cheek);
  for (let i = 0; i <= 6; i++) { const x = 28.6 + i * 1.13, y = 19.2 + Math.sin(i / 6 * Math.PI) * 1.4; fe(s, x, y, .45, .4, c.paint); }
  for (const [x, y] of [[27.6, 59.4], [36.8, 60.4], [20, 34.4]]) fe(s, x, y, .7, .9, c.drip); };
const siltS = c => s => { const m = siltM(s, c);
  s.rect(22, 3, 22, 2.2, m.bar); s.rect(33, .5, 2.4, 7.4, m.bar);
  /* far side first: the far leg hanging with its toes down, the far arm raised by its string */
  limb(s, m, [31.6, 37.6], [32, 47], 1.9); limb(s, m, [32, 47], [31.4, 54.6], 1.7); tube(s, [[31.4, 54.6], [33.2, 58.6]], 1.5, 1, m.clay);
  limb(s, m, [31, 26], [28, 31.4], 1.6); limb(s, m, [28, 31.4], [25.6, 24], 1.4); ball(s, m.clay, 25.2, 22.4, 2, 2);
  ball(s, m.clay, 32, 35.6, 3.8, 2.8);
  s.poly([[27.4, 24], [36.6, 24], [37.4, 30], [36.4, 34.4], [27.6, 34.4], [26.6, 30]], m.cloth); s.edges(m.cloth); relight(s, m.cloth, 29, 26, 12, 12); dressFolds(s, m.cloth, 32, 24, 34.4, 10, 10, 3);
  sjoint(s, m, 32.4, 37.6, 1.9);
  /* the near leg: the knee lifted forward by its string, the shin hanging, the toes down */
  limb(s, m, [32.4, 37.6], [36.4, 44], 2); limb(s, m, [36.4, 44], [35.6, 52.4], 1.8); tube(s, [[35.6, 52.4], [37.2, 56.6]], 1.6, 1.1, m.clay);
  limb(s, m, [33, 26], [35.4, 32.4], 1.8); limb(s, m, [35.4, 32.4], [37.4, 39], 1.5); ball(s, m.clay, 37.6, 40.6, 2, 2);
  sjoint(s, m, 32.6, 25.4, 2.2);
  s.ell(32.6, 15, 7.4, 8.4, m.head); s.ell(38.6, 16, 2.4, 3, m.head); soft(s, m.head, 31, 12, 9, 10);
  puppetLight(s, m);
  s.outline();
  /* the strings straight up from where they are tied: the crown, both hands, both knees */
  for (const [x, y1] of [[25.2, 20.4], [32.6, 6.6]]) stroke(s, x, 5.2, x, y1, c.string, .22);
  for (const [x, y1] of [[37.6, 38.6], [36.4, 42], [32, 45]]) { stroke(s, x, 5.2, x, 8.4, c.string, .22); stroke(s, x, 23.8, x, y1, c.string, .22); }
  fe(s, 36.6, 14.2, 1.2, 1.4, c.paint); fe(s, 36.2, 13.6, .45, .45, WHITE); fe(s, 36.2, 18.2, 1.4, .8, c.cheek);
  for (let i = 0; i <= 4; i++) { const x = 37 + i * .9, y = 19.6 + Math.sin(i / 4 * Math.PI * .8) * 1.1; fe(s, x, y, .45, .4, c.paint); }
  for (const [x, y] of [[33.6, 60], [37.8, 58.6], [25, 34.4]]) fe(s, x, y, .7, .9, c.drip); };

/* ================================ ASHVEIL ================================ */
/* a mourner of ash (docs/anatomy/humanoids.md, Part 8, ashveil): the mantle hangs from an ember circlet on the crown
   over a hood round a skull, takes the two shoulder corners and falls in pipe folds to a hem charred and smouldering
   in a band of embers; the arms bend under it to grey ash hands clasped at the chest round a live coal, the cloth
   sagging in a fold below them. In profile the hem trails behind. */
const ASH = { veil: '#8a7270', ash: '#6a5a58', dark: '#221819', ember: '#ff9a3a', coal: '#ffd060', skin: '#b8aaa4' };
const ashM = (s, c) => mats(s, { veil: [c.veil, { hi: .32, gl: .6 }], hood: [c.veil, { hi: .32, gl: .6 }], veilD: [mix(c.veil, '#1a0c10', .35), { hi: .3 }], dark: [c.dark, mix(c.dark, '#000000', .3), c.dark, mix(c.dark, c.veil, .3), mix(c.dark, c.veil, .5)], ember: hot(c.ember), skin: [c.skin, { lo: .36 }], coal: hot(c.coal) });
const hemBurn = (s, on, m, box) => paint(s, on, m.ember, 2, (px, py) => py > box[3] - 3.2 - hash(Math.floor(px), 3) * 2.4, box);
const folds = (s, m, box, lean = 0) => paint(s, m, m, 1, (px, py) => { const u = px - (py - box[1]) * lean; return Math.abs(((u - box[0]) % 5.2) - 2.6) < .35 && py > box[1] + 4; }, box);
const ashF = c => s => { const m = ashM(s, c);
  /* the mantle falls from the crown over the two shoulder corners, straight down to a charred hem */
  s.poly([[27, 19], [37, 19], [42.4, 25], [45.6, 27.6], [46, 40], [48, 51], ...rag(16, 48, 54, 10, 4.4, 7), [16, 51], [18, 40], [18.4, 27.6], [21.6, 25]], m.veilD); hemBurn(s, m.veilD, m, [14, 44, 50, 58]);
  s.poly([[27.6, 18], [36.4, 18], [41.4, 24.6], [44, 27], [43.4, 38], [44.4, 47], ...rag(19.6, 44.4, 50, 6, 3.4, 9), [19.6, 47], [20.6, 38], [20, 27], [22.6, 24.6]], m.veil); relight(s, m.veil, 28, 24, 20, 28, { max: 3 });
  pipes(s, m.veil, 32, 37, 50, 6, 11, 3); hemBurn(s, m.veil, m, [18, 42, 46, 52]);
  /* the arms bend under the mantle from the shoulders to hands clasped at the chest; the cloth sags in a diaper fold below */
  tube(s, [[23.6, 28], [25, 33.4], [29.4, 35]], 1.9, 1.5, m.veilD); tube(s, [[40.4, 28], [39, 33.4], [34.6, 35]], 1.9, 1.5, m.veilD);
  for (const k of [0, 1]) paint(s, m.veil, m.veil, 1, (px, py) => Math.abs(py - (37.6 + k * 2.6) - Math.abs(px - 32) * -.28) < .3 && Math.abs(px - 32) < 7 - k, [24, 34, 40, 44]);
  s.ell(30.2, 35.2, 2.2, 1.9, m.skin); s.ell(33.8, 35.2, 2.2, 1.9, m.skin); s.ell(32, 33.4, 1.7, 1.4, m.coal, { flat: 3 });
  /* the hood round a skull, settled onto the shoulders */
  s.ell(32, 16.4, 7.6, 8.4, m.hood); s.poly([[25, 17], [39, 17], [41.4, 24.6], [22.6, 24.6]], m.hood); relight(s, m.hood, 29, 11, 10, 12, { max: 3 });
  s.ell(32, 19, 4.8, 5.8, m.dark, { flat: 1 });
  for (const x of [27.2, 29.6, 32, 34.4, 36.8]) s.poly([[x - .9, 10.8 + Math.abs(x - 32) * .3], [x, 8 + Math.abs(x - 32) * .3], [x + .9, 10.8 + Math.abs(x - 32) * .3]], m.ember);
  s.outline();
  glow(s, 30, 19, c.ember, .9, .7); glow(s, 34, 19, c.ember, .9, .7); fe(s, 32, 33.2, .9, .7, WHITE);
  specks(s, [12, 24, 52, 50], 9, [c.ember, c.coal, mix(c.ember, '#ffffff', .4)], 31, .45); };
const ashS = c => s => { const m = ashM(s, c);
  /* in profile: the shoulder's corner under the mantle, the hands clasped in front, the hem trailing behind */
  s.poly([[27, 19], [36, 19], [40, 26], [41, 34], [40, 46], [34, 52], [24, 56], [12, 58], [15, 54], [8, 53], [14, 49], [11, 45], [19, 42], [22, 30], [23.6, 24]], m.veilD); hemBurn(s, m.veilD, m, [6, 46, 44, 59]);
  s.poly([[27.4, 18], [35.6, 18], [38.6, 25], [39, 33], [38.4, 44], [33, 48], [26, 50.4], [19, 50], [22, 45], [19, 42], [23, 37], [24, 28], [25, 23.4]], m.veil); relight(s, m.veil, 29, 24, 16, 26, { max: 3 });
  folds(s, m.veil, [19, 34, 40, 50], -.45); hemBurn(s, m.veil, m, [16, 42, 42, 51]);
  /* the near arm: shoulder corner, elbow at the side, forearm forward to the clasped hands */
  tube(s, [[31, 27], [31.6, 33.6], [38.4, 34.4]], 2, 1.6, m.veilD); relight(s, m.veilD, 32, 28, 8, 8, { max: 2 });
  s.ell(40, 34, 2.4, 2, m.skin); s.ell(41.4, 32.4, 1.6, 1.3, m.coal, { flat: 3 });
  s.ell(31.4, 16.4, 7.4, 8.4, m.hood); s.poly([[24.4, 17], [38.4, 18], [39, 25], [24, 25.4]], m.hood); relight(s, m.hood, 28, 11, 10, 12, { max: 3 });
  s.ell(36.4, 19, 3.2, 5.4, m.dark, { flat: 1 });
  for (const x of [25.6, 28.2, 30.8, 33.4]) s.poly([[x - 1, 10.4], [x + .5, 7.8], [x + 1, 10.4]], m.ember);
  s.outline();
  glow(s, 37.6, 19, c.ember, .9, .7); fe(s, 41.4, 32.2, .8, .6, WHITE);
  specks(s, [6, 20, 50, 54], 9, [c.ember, c.coal, mix(c.ember, '#ffffff', .4)], 33, .45); };

/* ================================ CINDERLOOM ================================ */
/* a fire spider that weaves (docs/anatomy/birds-reptiles.md, cinderloom; spider anatomy): two body parts, a scorched
   cephalothorax with six ember eyes and fangs carrying all eight legs, and behind it on a thin waist a glowing striped
   abdomen with a little loom of charred posts strung with burning threads on its back. Every leg leaves the sides of
   the cephalothorax, rises to a knee above the body and slopes down and out to the ground, the front two pairs reaching
   forward, the back two back. */
const CINDER = { shell: '#d87a45', dark: '#4a2418', glow: '#ffd060', leg: '#5a2e1e', wood: '#3a2a22', thread: '#ffb060', eye: '#ff5a2a' };
const cindM = (s, c) => mats(s, { abd: [mix(c.shell, c.dark, .3), { lo: .4 }], head: [mix(c.shell, c.dark, .5), { lo: .4 }], leg: [c.leg, { lo: .4 }], legF: mix(c.leg, '#140806', .4), wood: c.wood, stripe: hot(c.glow) });
/* a spider's leg from the cephalothorax (x, y): the femur up to the knee, a short patella, the tibia and metatarsus down
   and out, the tarsus on the ground */
const sLeg = (s, m, x, y, knee, foot, far, r = 1.2) => { const pat = [knee[0] + (foot[0] - knee[0]) * .14, knee[1] + 1.4], met = [foot[0] - (foot[0] - knee[0]) * .2, foot[1] - 7];
  tube(s, [[x, y], knee], r, r * .85, far ? m.legF : m.leg); tube(s, [knee, pat, met, foot], r * .8, r * .4, far ? m.legF : m.leg); };
const loom = (s, m, x0, x1, y0, y1, c, lean = 0) => { tube(s, [[x0, y1], [x0 + lean, y0]], .9, .8, m.wood); tube(s, [[x1, y1], [x1 + lean, y0]], .9, .8, m.wood); tube(s, [[x0 + lean - 1, y0], [x1 + lean + 1, y0]], .8, .8, m.wood);
  return () => { for (let i = 1; i < 6; i++) { const t = i / 6; stroke(s, x0 + lean + (x1 - x0) * t, y0 + 1, x0 + (x1 - x0) * t, y1 - .4, i % 2 ? c.thread : mix(c.thread, '#ffffff', .4), .22); } }; };
const cindF = c => s => { const m = cindM(s, c);
  const th = loom(s, m, 23, 41, 12, 24, c);
  s.ell(32, 30, 11.4, 9.6, m.abd); relight(s, m.abd, 28, 25, 13, 12, { max: 3 });
  paint(s, m.abd, m.stripe, 2, (px, py) => Math.abs(((py - 30) + 100) % 4.6 - 2.3) < .7, [21, 21, 43, 38]); relight(s, m.stripe, 28, 25, 13, 12, { min: 2 });
  /* the eight legs from the cephalothorax's sides: the back pairs behind, darker, the front pairs nearer */
  for (const d of [-1, 1]) { sLeg(s, m, 32 + d * 5, 42, [32 + d * 16, 28], [32 + d * 29, 59], true); sLeg(s, m, 32 + d * 5.4, 43, [32 + d * 13, 30], [32 + d * 23, 59], true); }
  for (const d of [-1, 1]) { sLeg(s, m, 32 + d * 5.4, 44, [32 + d * 11, 31.6], [32 + d * 17, 59]); sLeg(s, m, 32 + d * 4.6, 45, [32 + d * 8, 34], [32 + d * 11, 59]); }
  s.ell(32, 43.4, 6.8, 5.4, m.head); soft(s, m.head, 30, 41, 8, 6);
  s.outline(); th();
  for (const [x, y, r] of [[29.6, 42, .8], [34.4, 42, .8], [27.8, 43.8, .55], [36.2, 43.8, .55], [31, 40.4, .5], [33, 40.4, .5]]) glow(s, x, y, c.eye, r, r);
  stroke(s, 30.2, 47.4, 29.6, 49.6, '#f4dcc0', .4); stroke(s, 33.8, 47.4, 34.4, 49.6, '#f4dcc0', .4); };
const cindS = c => s => { const m = cindM(s, c);
  /* far legs */
  sLeg(s, m, 41, 41, [49, 27], [60, 59], true); sLeg(s, m, 40, 41.4, [45, 28], [53, 59], true); sLeg(s, m, 38, 41.4, [33, 28], [27, 59], true); sLeg(s, m, 37, 41, [29, 27.6], [17, 59], true);
  const th = loom(s, m, 12, 29, 15, 28, c, 1);
  s.ell(22, 33, 12.4, 9.4, m.abd); relight(s, m.abd, 18, 28, 14, 12, { max: 3 });
  paint(s, m.abd, m.stripe, 2, (px, py) => Math.abs(((px - 22) + 100) % 4.6 - 2.3) < .7, [11, 25, 33, 41]); relight(s, m.stripe, 18, 28, 14, 12, { min: 2 });
  tube(s, [[33, 37], [36, 39]], 1.6, 1.6, m.head);
  s.ell(41, 39, 6.6, 4.8, m.head); soft(s, m.head, 39, 36.6, 7, 6);
  /* near legs, all from the cephalothorax: two pairs forward, two back */
  sLeg(s, m, 43, 42, [51, 29], [62, 59]); sLeg(s, m, 41.6, 42.6, [47, 31], [55, 59]); sLeg(s, m, 39.6, 42.6, [35, 31], [30, 59]); sLeg(s, m, 38.4, 42, [31, 30], [20, 59]);
  s.outline(); th();
  for (const [x, y, r] of [[45, 37.4, .8], [47, 39, .6], [43.2, 36.4, .5]]) glow(s, x, y, c.eye, r, r);
  stroke(s, 46.6, 42.6, 48, 45, '#f4dcc0', .4); };

/* ================================ FURNACE MITE ================================ */
/* a mite that carries its own fire (docs/anatomy/birds-reptiles.md, furnacemite; a red velvet mite): one undivided
   oval body with no waist, about 1.4 x as long as wide and 0.6 x as high as long, here an iron-banded shell like a
   pot-bellied stove with a glowing grate in front and a stubby chimney puffing smoke; small mouthparts under the grate,
   two hot eyes over it; eight short jointed legs, four a side, all from the front half of the body, bending down from
   its sides, the first pair the longest and held forward like feelers. */
const MITE = { iron: '#5a4a48', shell: '#e09545', glow: '#fff070', leg: '#3a2a28', smoke: '#8a8088' };
const miteM = (s, c) => mats(s, { iron: [c.iron, { hi: .4, gl: .7 }], shell: [c.shell, { lo: .38 }], leg: [c.leg, { lo: .4 }], legF: mix(c.leg, '#0a0606', .4), grate: hot(c.glow), smoke: [c.smoke, { lo: .3 }] });
const puff = (s, m, x, y) => { s.ell(x, y, 2.4, 2, m.smoke); s.ell(x + 2.6, y - 3.4, 3, 2.4, m.smoke); s.ell(x + .6, y - 7.4, 3.4, 2.8, m.smoke); relight(s, m.smoke, x - 1, y - 7, 6, 8); };
/* a short jointed leg: out from the body to a knee, down to the foot */
const mLeg = (s, m, pts, far) => tube(s, pts, 1.3, .55, far ? m.legF : m.leg);
const miteF = c => s => { const m = miteM(s, c);
  /* far legs (the hind pairs), the body, then the near pairs and the forward-held feelers */
  for (const d of [-1, 1]) { mLeg(s, m, [[32 + d * 10, 49], [32 + d * 16, 47.6], [32 + d * 19, 58.6]], true); mLeg(s, m, [[32 + d * 11, 50], [32 + d * 17.6, 50.4], [32 + d * 21, 58.6]], true); }
  puff(s, m, 39, 26);
  s.rect(35, 28.6, 4.4, 8, m.iron); s.rect(34, 27.6, 6.4, 2, m.iron);
  s.ell(32, 46, 14.2, 9.4, m.shell); relight(s, m.shell, 27, 40, 16, 12, { max: 3 });
  s.rect(17.6, 45, 28.8, 2.2, m.iron);
  s.poly([[25.6, 41], [38.4, 41], [37.6, 49.6], [26.4, 49.6]], m.iron); s.poly([[26.8, 42.2], [37.2, 42.2], [36.6, 48.6], [27.4, 48.6]], m.grate);
  relight(s, m.grate, 32, 45, 7, 5);
  for (const d of [-1, 1]) { mLeg(s, m, [[32 + d * 9, 51], [32 + d * 13, 52], [32 + d * 14.4, 58.8]]); mLeg(s, m, [[32 + d * 6, 51.6], [32 + d * 8.4, 54], [32 + d * 8.6, 58.8]]); }
  for (const d of [-1, 1]) tube(s, [[32 + d * 4, 52], [32 + d * 6, 55.6], [32 + d * 4, 58.2]], 1.1, .45, m.leg);
  s.outline();
  for (const x of [29.6, 32, 34.4]) stroke(s, x, 42.4, x, 48.4, '#3a2420', .45);
  glow(s, 27.8, 38.4, c.glow, .8, .8); glow(s, 36.2, 38.4, c.glow, .8, .8);
  stroke(s, 31, 50.4, 30.4, 52, '#2a1a18', .45); stroke(s, 33, 50.4, 33.6, 52, '#2a1a18', .45); specks(s, [24, 30, 46, 42], 4, ['#ffe080'], 41, .4); };
const miteS = c => s => { const m = miteM(s, c);
  /* far legs */
  mLeg(s, m, [[36, 50], [40, 49], [44, 58.6]], true); mLeg(s, m, [[32, 50.6], [33.6, 51], [35, 58.6]], true); mLeg(s, m, [[29, 50.6], [26, 51], [24, 58.6]], true);
  puff(s, m, 21, 27);
  s.rect(20, 29.6, 4.4, 8, m.iron); s.rect(19, 28.6, 6.4, 2, m.iron);
  /* the body: one oval, no waist, 0.6 x as high as long */
  s.ell(30, 46.6, 16, 9.6, m.shell); relight(s, m.shell, 26, 40, 16, 12, { max: 3 });
  s.rect(14.4, 45.6, 31.4, 2.2, m.iron);
  s.poly([[41, 40.4], [46.6, 42.4], [46.4, 51], [41, 50.6]], m.iron); s.poly([[42, 41.8], [45.6, 43.2], [45.4, 50], [42, 49.6]], m.grate); relight(s, m.grate, 44, 46, 4, 6);
  /* near legs: four from the front half, the first held forward as a feeler */
  mLeg(s, m, [[37, 51.6], [41, 52], [44.6, 58.8]]); mLeg(s, m, [[33, 52.6], [35.6, 54], [36.4, 58.8]]); mLeg(s, m, [[29.6, 52.6], [27.4, 54], [26.4, 58.8]]);
  tube(s, [[42, 50], [48, 48.4], [53.4, 51.6]], 1.2, .45, m.leg);
  s.outline();
  for (const y of [43.6, 45.8, 48]) stroke(s, 42.4, y, 45.6, y + .4, '#3a2420', .4);
  glow(s, 44.2, 38.8, c.glow, .8, .8); stroke(s, 46.6, 50.6, 48, 52.4, '#2a1a18', .45); specks(s, [30, 30, 50, 40], 4, ['#ffe080'], 43, .4); };

/* ================================ THUNDERLOOM ================================ */
/* a storm spider that hangs in the sky (docs/anatomy/birds-reptiles.md, thunderloom): a thunderhead for an abdomen with
   lightning in its belly and, under its front, a small dark cephalothorax with pale eyes that carries all eight legs.
   Each leg is a spider's, jointed: the femur up to a knee above the body line, the short patella, then the tibia and
   metatarsus down and out with a bend at each joint, the tarsus hanging; a web of lightning strung between the
   forelegs. */
const THUN = { cloud: '#7da9bb', dark: '#3e5a70', bolt: '#fff2a0', leg: '#34404e', eye: '#e8fbff' };
const thunM = (s, c) => mats(s, { cloud: [c.cloud, { hi: .4, gl: .75 }], cloudD: [c.dark, { hi: .35 }], head: [mix(c.dark, '#141820', .4), { hi: .35 }], leg: [c.leg, { hi: .4 }], legF: mix(c.leg, '#0a0c12', .4) });
const thunder = (s, m, pts) => { for (const [x, y, r] of pts) s.ell(x, y, r, r * .8, m.cloud); for (const [x, y, r] of pts) if (y > 20) s.ell(x, y + r * .45, r * .8, r * .38, m.cloudD); };
/* a hanging spider leg: from the body (x, y) up to the knee, the patella, the tibia out and down, the metatarsus down,
   the tarsus */
const tLeg = (s, m, x, y, d, k, far, drop = 0) => { const P = (u, v) => [x + d * u * k, y + v];
  tube(s, [[x, y], P(6, -8)], 1.1, .9, far ? m.legF : m.leg); tube(s, [P(6, -8), P(8, -7), P(12.6, 4 + drop * .4), P(14, 14 + drop), P(13.4, 19 + drop)], .9, .35, far ? m.legF : m.leg); };
const thunF = c => s => { const m = thunM(s, c);
  for (const [d, k, far, dr] of [[-1, 1.5, true, 2], [1, 1.5, true, 2], [-1, 1.25, true, 0], [1, 1.25, true, 0], [-1, 1.05, false, 1], [1, 1.05, false, 1], [-1, .8, false, -1], [1, .8, false, -1]]) tLeg(s, m, 32 + d * 3, 33, d, k, far, dr);
  thunder(s, m, [[24, 18, 8], [40, 18, 8], [32, 13, 10], [32, 22, 8], [20, 24, 5], [44, 24, 5]]); relight(s, m.cloud, 28, 10, 20, 16, { max: 4 });
  s.ell(32, 33, 5.2, 4.2, m.head); soft(s, m.head, 31, 31, 6, 5);
  s.outline();
  bolt(s, 24, 48, 40, 48, 3, c.bolt, 2, .45); bolt(s, 24, 48, 32, 55, 2, c.bolt, 5, .4); bolt(s, 40, 48, 32, 55, 2, c.bolt, 7, .4); bolt(s, 30, 17, 34, 25, 3, c.bolt, 9, .5);
  glow(s, 30, 32.6, c.eye, .8, .8); glow(s, 34, 32.6, c.eye, .8, .8); fe(s, 28.4, 34.4, .5, .5, c.eye); fe(s, 35.6, 34.4, .5, .5, c.eye); };
const thunS = c => s => { const m = thunM(s, c);
  /* far legs, the cloud, the head under its front, the near legs: two pairs reaching forward, two back */
  tLeg(s, m, 40, 31, 1, 1.25, true, 2); tLeg(s, m, 38, 32, -1, 1.2, true, 1); tLeg(s, m, 39, 32, -1, .8, true, 0);
  thunder(s, m, [[18, 18, 8], [30, 14, 10], [26, 23, 8], [12, 23, 5], [38, 20, 6]]); relight(s, m.cloud, 22, 10, 20, 16, { max: 4 });
  s.ell(41, 29, 5.4, 4.4, m.head); soft(s, m.head, 40, 27, 6, 5);
  tLeg(s, m, 42, 31, 1, 1.45, false, 1); tLeg(s, m, 41, 32, 1, .9, false, -1); tLeg(s, m, 39, 32, -1, 1, false, 0); tLeg(s, m, 40, 31, -1, 1.45, false, 2);
  s.outline();
  bolt(s, 57, 43, 51, 50, 2, c.bolt, 3, .45); bolt(s, 57, 43, 60, 52, 2, c.bolt, 4, .4); bolt(s, 24, 16, 28, 25, 3, c.bolt, 11, .5);
  glow(s, 44.6, 28.2, c.eye, .8, .8); fe(s, 46.2, 30.4, .5, .5, c.eye); };

/* ================================ ECHO HUSK ================================ */
/* the empty shell a giant cicada nymph left behind (docs/anatomy/humanoids.md, echohusk): an insect, so six legs and
   all of them from the thorax, none from the abdomen; the head small at the front with two bulging eye-cases and a
   ribbed, mask-like face, the thorax domed, the abdomen tapering back in rings to the ground. The digging forelegs are
   held up in front (a swollen femur with a comb of spines, a curved tibia ending in a hook); the middle and hind legs
   bend out and down to the ground. The shell is split open down the back, where the nymph climbed out: a dark slit
   with curled lips over the hollow, and the echoes ring out from it. */
const ECHO = { husk: '#625779', light: '#8a7aa0', inner: '#1a1424', glow: '#e0d0ff', ring: '#c8b8f0', case: '#9a8ab8' };
const echoM = (s, c) => mats(s, { husk: [c.husk, { hi: .36, gl: .62 }], thorax: [c.husk, { hi: .36, gl: .62 }], head: [c.husk, { hi: .36, gl: .62 }], huskF: [mix(c.husk, '#100c18', .35), { hi: .3 }], case: [c.case, { hi: .45, gl: .8 }], inner: [c.inner, mix(c.inner, '#000000', .3), c.inner, mix(c.inner, c.glow, .2), mix(c.inner, c.glow, .35)] });
/* an ellipse turned by a (radians) */
const rell = (s, cx, cy, rx, ry, a, m) => { const p = []; for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry; p.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]); } s.poly(p, m); };
/* the abdomen's rings: thin dark bands across its long axis (a), every gap units */
const rings = (s, m, cx, cy, a, gap, box) => paint(s, m, m, 1, (px, py) => { const u = (px - cx) * Math.cos(a) + (py - cy) * Math.sin(a); return ((u % gap) + gap) % gap < .55; }, box);
const echoes = (s, x, y, d, c, n = 3, r0 = 2.6, up) => { for (let i = 1; i <= n; i++) { const r = r0 + i * 2.6; A.fineEach(s, x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py, X, Y) => { const dx = px - x, dy = py - y, dd = Math.hypot(dx, dy);
  const on = up ? -dy > Math.abs(dx) * .7 : d ? dx * d > Math.abs(dy) * .9 : Math.abs(dx) > Math.abs(dy) * .9; if (Math.abs(dd - r) < .32 && on && s.gf(X, Y) == null) s.ff(X, Y, mix(c, '#000000', i * .12)); }); } };
/* a walking leg: coxa at the thorax, femur, tibia, a short tarsus on the ground with a claw */
const huskLeg = (s, m, pts) => { tube(s, pts.slice(0, 2), 1.5, 1.25, m); tube(s, pts.slice(1, 3), 1.2, .8, m); tube(s, pts.slice(2), .8, .55, m); };
/* a digging foreleg: a swollen femur with spines underneath, a curved tibia ending in a hook */
const digLeg = (s, m, cx, fe0, kn, tip, d) => { tube(s, [cx, fe0], 1.6, 1.6, m); tube(s, [fe0, kn], 2.4, 1.6, m); tube(s, [kn, [(kn[0] + tip[0]) / 2 + d * .8, (kn[1] + tip[1]) / 2], tip], 1.3, .7, m);
  s.poly([[tip[0] - 1, tip[1] + .2], [tip[0] + 1, tip[1] - .2], [tip[0] + d * 2.6, tip[1] + 1.8]], m); };
const seam = (s, m, pts, w = .9) => { for (let i = 1; i < pts.length; i++) tube(s, [pts[i - 1], pts[i]], w, w, m, { flat: 1 }); };
const echoF = c => s => { const m = echoM(s, c);
  /* far side: the abdomen's tip on the ground behind, the hind and middle legs out to the sides */
  s.ell(32, 49, 6.4, 8, m.husk); relight(s, m.husk, 30, 46, 8, 10, { max: 3 }); rings(s, m.husk, 32, 49, Math.PI / 2, 3, [24, 42, 40, 58]);
  for (const d of [-1, 1]) { huskLeg(s, m.huskF, [[32 + d * 4, 44], [32 + d * 12, 47], [32 + d * 13.6, 58], [32 + d * 15.4, 59]]);
    huskLeg(s, m.huskF, [[32 + d * 5, 42], [32 + d * 14, 41.6], [32 + d * 18.4, 57.6], [32 + d * 20.4, 59]]); }
  /* the thorax domed up behind the head, split down the middle of its back */
  s.ell(32, 30, 10.6, 9, m.thorax); soft(s, m.thorax, 29, 26, 12, 10, { max: 3 }); contact(s, m.thorax, m.husk, 0);
  s.poly([[30.4, 21.6], [33.6, 21.6], [34, 31], [32, 33.4], [30, 31]], m.inner);
  for (const d of [-1, 1]) digLeg(s, m.huskF, [32 + d * 6, 39], [32 + d * 12, 41.6], [32 + d * 17.4, 41], [32 + d * 16.6, 31.6], d < 0 ? 1 : -1);
  s.ell(32, 39, 7.2, 5.4, m.head); soft(s, m.head, 30, 37, 8, 6); contact(s, m.head, m.thorax, 0);
  s.ell(24.8, 36.4, 3, 2.8, m.case); s.ell(39.2, 36.4, 3, 2.8, m.case); relight(s, m.case, 28, 33, 16, 5);
  s.ell(32, 41, 3, 3.4, m.thorax); relight(s, m.thorax, 31, 39, 4, 4);
  s.outline(); echoes(s, 32, 22, 0, c.ring, 3, 3.4, true);
  seam(s, m.inner, [[31.2, 22.6], [31.8, 27], [32.4, 31.4]], .25);
  for (const y of [39.4, 41, 42.6]) stroke(s, 30, y, 34, y, mix(c.husk, '#100c18', .5), .25);
  fe(s, 24.8, 36.6, 1.4, 1.3, c.inner); fe(s, 39.2, 36.6, 1.4, 1.3, c.inner); fe(s, 24.6, 36.4, .55, .55, c.glow); fe(s, 39, 36.4, .55, .55, c.glow);
  for (const [x, y] of [[32, 25], [31.6, 29.4]]) fe(s, x, y, .4, .4, c.glow);
  for (const d of [-1, 1]) for (const k of [0, 1, 2]) stroke(s, 32 + d * (13.4 + k * 1.3), 43.6 - k * .2, 32 + d * (13.4 + k * 1.3), 44.8 - k * .2, mix(c.husk, '#100c18', .6), .25); };
const echoS = c => s => { const m = echoM(s, c), a = -.42;
  /* the far legs, darker, behind */
  huskLeg(s, m.huskF, [[34.6, 43], [31, 47.6], [27.6, 58], [25.4, 59]]); huskLeg(s, m.huskF, [[37.6, 43], [40, 48], [40.4, 58], [42.4, 59]]);
  digLeg(s, m.huskF, [40, 40], [43.6, 43.6], [47.6, 42.6], [50.4, 34.4], 1);
  /* the abdomen, tapering back to the ground in rings */
  rell(s, 23, 49.4, 11.4, 6, a, m.husk); s.poly([[14, 52], [11.4, 56.6], [16.6, 57.6], [20, 55]], m.husk);
  relight(s, m.husk, 20, 46, 12, 8, { max: 3 }); rings(s, m.husk, 23, 49.4, a, 3.1, [10, 40, 36, 60]);
  /* the thorax, domed, split open along its back */
  s.ell(36, 38.4, 7.6, 7, m.thorax); soft(s, m.thorax, 34, 35, 9, 8, { max: 3 }); contact(s, m.thorax, m.husk, 0);
  s.poly([[29.4, 34], [32, 31.2], [37, 30.2], [41, 31.6], [37.4, 33], [32.4, 34.6]], m.inner);
  /* the head: small, at the front, the eye-case bulging on its side, the ribbed face below and the beak along the chest */
  s.ell(44.4, 34.2, 4.8, 4.4, m.head); soft(s, m.head, 43, 32, 6, 5); contact(s, m.head, m.thorax, 0);
  s.ell(47, 37.8, 2.6, 3.2, m.thorax); relight(s, m.thorax, 46, 36, 3, 3);
  tube(s, [[46, 40.4], [41.6, 44.6]], .7, .5, m.huskF);
  s.ell(45.4, 31.6, 2.4, 2.2, m.case); relight(s, m.case, 44.6, 30.6, 3, 3);
  /* the near legs: the hind and middle pairs to the ground, the digging foreleg raised in front */
  huskLeg(s, m.husk, [[33, 44], [27, 47], [23.6, 58], [21.4, 59]]);
  huskLeg(s, m.husk, [[36.4, 44.6], [38, 49.4], [36, 58], [38, 59]]);
  digLeg(s, m.husk, [40.6, 41.6], [45, 45.6], [49.6, 44.4], [52.4, 36], 1);
  s.outline(); echoes(s, 35, 31.4, 0, c.ring, 3, 2.4, true);
  seam(s, m.inner, [[31, 33.4], [35, 31.8], [39.4, 31.6]], .25);
  for (const x of [46.2, 47.6]) stroke(s, x, 36, x + .2, 40, mix(c.husk, '#100c18', .5), .25);
  fe(s, 45.6, 31.8, 1.2, 1.1, c.inner); fe(s, 45.3, 31.5, .5, .5, c.glow); fe(s, 36, 31.4, .4, .4, c.glow);
  for (const k of [0, 1, 2]) stroke(s, 45.4 + k * 1.4, 46.6 - k * .3, 45.4 + k * 1.4, 47.8 - k * .3, mix(c.husk, '#100c18', .6), .25); };

/* ================================ PALE ORBIT ================================ */
/* a little pale moon with one great eye: a cratered sphere, a ring of dust tilted about a quarter turn passing behind
   and in front of it (seen from the side the ring turns nearly edge-on, docs/anatomy/humanoids.md, paleorbit), and
   two small moons on their dotted orbits */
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
  orbitRing(s, m, 32, 30, 21, 1.4, -.4, false);
  s.ell(32, 30, 13, 13, m.moon); soft(s, m.moon, 30, 27, 14, 14);
  for (const [x, y, r] of [[24, 25, 2.2], [27, 38, 1.4], [36, 20, 1.2]]) { s.ell(x, y, r, r * .8, m.moon, { flat: 1 }); s.ell(x - .4, y - .3, r * .6, r * .45, m.moon, { flat: 2 }); }
  s.ell(38, 30, 4.4, 5.4, m.lid, { flat: 1 });
  orbitRing(s, m, 32, 30, 21, 1.4, -.4, true);
  s.ell(13, 44, 3, 3, m.m1); soft(s, m.m1, 12, 43, 4, 4); s.ell(51, 12, 2.6, 2.6, m.m2); soft(s, m.m2, 50, 11, 3, 3);
  s.outline();
  fe(s, 38.6, 30, 3.4, 4.4, '#f4f0fc'); fe(s, 39.8, 30.4, 2, 3, c.iris); fe(s, 40.2, 30.4, 1.1, 1.8, '#1a1428'); fe(s, 39.2, 29, .7, .7, WHITE);
  trail(s, 32, 30, 22, 18, 1.2, 3, mix(c.ring, '#000000', .2)); trail(s, 32, 30, 22, 18, 4.4, 5.4, mix(c.ring, '#000000', .2)); };

/* ================================ THREADBARE SAINT ================================ */
/* a saint worn to the thread (docs/anatomy/humanoids.md, Part 8, threadsaint), drawn like a Gothic statue: a long
   gaunt face with closed eyes under a halo of gold thread (a disc behind the head, so a thin sliver in profile), the
   veil falling from the crown to narrow sloping shoulders, the robe swaying a little and falling in pipe folds, gone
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
  /* a Gothic statue's sway: narrow sloping shoulders, the robe falling in pipe folds, the hip and hem a little to one side */
  s.poly([[27, 21], [37, 21], [42.4, 26], [44, 36], [48.6, 51], ...rag(16.4, 48.6, 51, 8, 2.4, 13), [16.4, 51], [19.4, 36], [21.6, 26]], m.robeD); s.edges(m.robeD);
  s.poly([[27.6, 21], [36.4, 21], [41, 25.6], [42, 36], [45, 50], ...rag(20.4, 45, 50, 6, 2, 15), [20.4, 50], [22.4, 36], [23, 25.6]], m.robe); relight(s, m.robe, 28, 24, 18, 26, { max: 3 });
  pipes(s, m.robe, 32.8, 36, 50, 5, 11, 3);
  holes(s, m.robe, [[27.6, 43, 3.6]], 3, hs); holes(s, m.robeD, [[46, 44, 2.2]], 5, hs);
  /* the sleeves hang from the shoulder points, the elbows at the waist, the hands pressed together */
  tube(s, [[23.6, 27], [22.4, 33], [29, 36]], 2.6, 3, m.sleeve); tube(s, [[40.4, 27], [41.6, 33], [35, 36]], 2.6, 3, m.sleeve); relight(s, m.sleeve, 28, 26, 16, 12, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  s.poly([[30, 29], [34, 29], [34.4, 36.6], [32, 38], [29.6, 36.6]], m.hand); relight(s, m.hand, 31, 30, 3, 5);
  /* the veil from the crown over the head to the shoulders */
  s.poly([[24.4, 9], [32, 5], [39.6, 9], [41.4, 20], [41.6, 26.4], [37.4, 28], [32, 29], [26.6, 28], [22.4, 26.4], [22.6, 20]], m.hood); relight(s, m.hood, 28, 10, 16, 16, { max: 3 });
  paint(s, m.hood, m.hood, 1, (px, py) => py > 21 && (Math.abs(px - 24.8) < .35 || Math.abs(px - 39.2) < .35), [22, 21, 42, 28]);
  s.ell(32, 17.4, 4.8, 7.4, m.skin); soft(s, m.skin, 31, 14, 6, 8); contact(s, m.skin, m.hood, 0);
  s.outline();
  gaps(s, hs, c); threads(s, 16.4, 48.6, 51, c.thread, 3, 12, 8);
  stroke(s, 32, 29.4, 32, 37, mix(c.skin, '#2a1e2c', .5), .25);
  stroke(s, 28.8, 16.6, 30.8, 17, c.dark, .4); stroke(s, 33.2, 17, 35.2, 16.6, c.dark, .4); stroke(s, 31.2, 22, 32.8, 22, c.dark, .35);
  stroke(s, 29, 19.6, 29.6, 21.6, mix(c.skin, '#2a1e2c', .4), .25); stroke(s, 35, 19.6, 34.4, 21.6, mix(c.skin, '#2a1e2c', .4), .25);
  stroke(s, 43, 57, 43.6, 61, c.needle, .32); fe(s, 43, 57.4, .4, .5, c.dark); };
const saintS = c => s => { const m = saintM(s, c), hs = [];
  /* the halo is a disc behind the head: seen from the side it narrows to a thin upright sliver */
  s.ell(25.2, 13, 1.7, 10.6, m.halo);
  /* in profile: the sloping shoulder, the robe swaying forward at the knee and back to the hem */
  s.poly([[27, 21], [35, 21], [38.4, 27], [39.6, 37], [41.6, 51], [25, 52], [16, 54], [11, 52], [19, 38], [22.4, 27]], m.robeD); s.edges(m.robeD);
  s.poly([[27.6, 21], [34.6, 21], [37.6, 27], [38.6, 37], [40.4, 50], [21.4, 50], [21.6, 38], [23.4, 27]], m.robe); relight(s, m.robe, 28, 24, 18, 26, { max: 3 });
  paint(s, m.robe, m.robe, 1, (px, py) => { const u = px - (py - 36) * .12; return py > 38 && Math.abs(((u - 21) % 4.6) - 2.3) < .32; }, [21, 36, 41, 50]);
  holes(s, m.robe, [[30.6, 43.4, 3.4]], 7, hs); holes(s, m.robeD, [[17, 49, 2.1]], 9, hs);
  tube(s, [[30, 26], [31.6, 33], [38.6, 34]], 2.6, 3, m.sleeve); relight(s, m.sleeve, 30, 26, 12, 10, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  s.poly([[39, 29], [42.4, 28.4], [43, 35.6], [39.6, 36.4]], m.hand); relight(s, m.hand, 40, 30, 3, 5);
  s.poly([[25, 9], [32, 5], [38, 9], [40, 20], [38.6, 26], [34, 28.4], [27, 28], [23.4, 26], [23, 18]], m.hood); relight(s, m.hood, 28, 10, 16, 16, { max: 3 });
  s.ell(36, 17.4, 3.4, 7, m.skin); s.ell(38.6, 19, 1.4, 2, m.skin); soft(s, m.skin, 34.4, 14, 5, 8); contact(s, m.skin, m.hood, 0);
  s.outline();
  gaps(s, hs, c); threads(s, 11, 40.4, 51, c.thread, 5, 10, 8);
  stroke(s, 36.4, 16.8, 38.4, 17, c.dark, .4); stroke(s, 37.8, 22, 39.2, 21.8, c.dark, .35);
  stroke(s, 18, 57, 17.4, 61, c.needle, .32); fe(s, 18, 57.4, .4, .5, c.dark); };

/* ================================ NULLBLOOM ================================ */
/* a flower that opens onto nothing (docs/anatomy/humanoids.md, nullbloom): a head about two fifths of its height,
   seven pointed petals round a black void full of stars (seven darker ones behind) and a ring of glowing pink stamens;
   a stalk with two leaves alternating up it, splitting at two fifths of the height into two tapering root legs. In
   profile the heavy head nods forward on the curving stalk and the disc is a tilted ellipse. */
const NULL = { petal: '#9068a8', petalL: '#c8a8ff', stem: '#5e4a7a', leaf: '#62548c', stamen: '#ff9ae8', void: '#0a0814', star: '#ffffff' };
const nullM = (s, c) => mats(s, { pA: hue(c.petal, c.petalL, '#120a1e'), pB: hue(mix(c.petal, c.petalL, .18), c.petalL, '#120a1e'), back: hue(mix(c.petal, '#140a1c', .3), c.petal, '#0c0614'), stem: hue(c.stem, mix(c.stem, c.petalL, .7), '#0e0818'), leaf: hue(c.leaf, mix(c.leaf, c.petalL, .7), '#0e0818'), vd: [c.void, c.void, c.void, mix(c.void, c.petalL, .15), mix(c.void, c.petalL, .25)] });
/* a pointed petal from the centre out along angle a: widest at three fifths, a tip at its length (sx squashes it for a
   flower seen from the side) */
const petal = (s, m, cx, cy, a, L, W, sx = 1, rot = 0) => { const u = [Math.cos(a) * sx, Math.sin(a)], v = [-Math.sin(a) * sx, Math.cos(a)], cr = Math.cos(rot), sr = Math.sin(rot),
    P = (t, w) => { const x = u[0] * L * t + v[0] * W * w, y = u[1] * L * t + v[1] * W * w; return [cx + x * cr - y * sr, cy + x * sr + y * cr]; };
  s.poly([P(.15, 0), P(.35, -.75), P(.62, -1), P(.85, -.6), P(1, 0), P(.85, .6), P(.62, 1), P(.35, .75)], m); };
const bloom = (s, m, cx, cy, L, sx, rot = 0) => { const W = L * .3; for (let i = 0; i < 7; i++) petal(s, m.back, cx, cy, (i + .5) / 7 * Math.PI * 2 - Math.PI / 2, L * 1.08, W * .96, sx, rot); relight(s, m.back, cx - 4, cy - 6, L + 4, L + 4, { max: 3 });
  for (let i = 0; i < 7; i++) petal(s, i % 2 ? m.pB : m.pA, cx, cy, i / 7 * Math.PI * 2 - Math.PI / 2, L, W, sx, rot);
  relight(s, m.pA, cx - 4, cy - 5, L + 2, L + 2); relight(s, m.pB, cx - 4, cy - 5, L + 2, L + 2); petalFold(s, [m.pA, m.pB], cx, cy, L, sx, 4, 0, rot); petalFold(s, [m.back], cx, cy, L * 1.08, sx, 3, .5, rot);
  contact(s, [m.pA, m.pB], m.back, 1); contact(s, m.pA, m.pB, 1); };
/* each petal folded along its midrib and cupped toward us: the half facing the top-left light is a lit plane, the other
   half shade, the midrib a crease, the tip catching the light and the base sinking into the void (n petals, offset off;
   rot tilts the whole disc, as when the head nods) */
const petalFold = (s, ms, cx, cy, L, sx, top, off = 0, rot = 0) => { const lx = -.5, ly = -.62, lz = .6, cr = Math.cos(rot), sr = Math.sin(rot);
  for (const m of ms) grain(s, m, (x, y, l, fx, fy) => { if (l === 0) return null; const ex = fx + .5 - cx, ey = fy + .5 - cy, dx = (ex * cr + ey * sr) / sx, dy = -ex * sr + ey * cr, r = Math.hypot(dx, dy), t = Math.atan2(dy, dx) + Math.PI / 2, step = Math.PI * 2 / 7;
    const i = Math.round(t / step - off), a = (i + off) * step - Math.PI / 2, del = t - (i + off) * step, ux = Math.cos(a), uy = Math.sin(a), side = del < 0 ? -1 : 1, q = Math.min(1, r / L);
    let nx = side * -uy * .62 - ux * .3 * q, ny = side * ux * .62 - uy * .3 * q; const nz = .72, n = Math.hypot(nx, ny, nz); nx /= n; ny /= n;
    const lam = nx * lx + ny * ly + nz / n * lz, crease = Math.abs(del) * r < .55 && q > .3 && q < .85;
    let st = lam > .7 ? 3 : lam > .42 ? 2 : 1; if (q > .74 && lam > .42) st++; if (q < .52) st = Math.max(1, st - 1); if (crease) st = Math.max(1, Math.min(st, 2) - (side > 0 ? 1 : 0)); return Math.min(top, st); }); };
/* the stalk as a cylinder: lit down its left, a bright line where it faces the light, shade down its right */
const stemLight = (s, m) => { const W = s.W, H = s.H; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { if (s.m[Y * W + X] !== m || (X > 0 && s.m[Y * W + X - 1] === m)) continue;
  let n = 0; while (X + n < W && s.m[Y * W + X + n] === m) n++; for (let j = 0; j < n; j++) { const i = Y * W + X + j, f = n > 1 ? j / (n - 1) : .5; if (!(s.l[i] > 0)) continue;
    s.l[i] = f < .12 ? 3 : f < .42 ? (n >= 4 ? 4 : 3) : f < .7 ? 2 : 1; } } };
const nullF = c => s => { const m = nullM(s, c);
  /* the stalk splits at two fifths of the height into two tapering root legs; the leaves alternate up the stalk */
  tube(s, [[32, 26], [32.6, 33], [32, 39]], 2.6, 2.4, m.stem);
  for (const d of [-1, 1]) { tube(s, [[32, 38.6], [32 + d * 4, 46], [32 + d * 5.4, 52], [32 + d * 6.4, 57.4]], 2.2, 1.2, m.stem); for (const r of [-1.6, 0, 1.6]) tube(s, [[32 + d * 6.4, 57], [32 + d * 6.4 + r * 1.4, 59.4]], .8, .4, m.stem); }
  tube(s, [[32, 35], [25, 32.4], [20, 35], [21.6, 38.6]], 2.4, .6, m.leaf); tube(s, [[32.4, 30.4], [39, 28], [44, 31], [42.4, 34.4]], 2.2, .6, m.leaf);
  relight(s, m.leaf, 30, 28, 14, 10); stemLight(s, m.stem);
  bloom(s, m, 32, 15.4, 10.6, 1);
  s.ell(32, 15.4, 4.5, 4.4, m.vd, { flat: 2 });
  s.outline();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; fe(s, 32 + Math.cos(a) * 5.1, 15.4 + Math.sin(a) * 5, .55, .55, c.stamen); }
  specks(s, [28.6, 12.4, 35.4, 18.4], 5, [c.star, mix(c.star, c.petalL, .5)], 51, .35); fe(s, 30.6, 14.2, .5, .5, c.star); };
const nullS = c => s => { const m = nullM(s, c);
  /* in profile the heavy head nods forward on a curved stalk, the disc seen edge-on as a tilted ellipse */
  tube(s, [[29.4, 39], [27.6, 32], [28.4, 25], [32.4, 20.4], [35.4, 19.4]], 2.6, 2.2, m.stem);
  tube(s, [[29.4, 38.6], [26.6, 46], [25.4, 52], [24.4, 57.4]], 2.2, 1.2, m.stem); tube(s, [[29.4, 38.6], [32, 46], [33, 52], [34.4, 57.4]], 2.2, 1.2, m.stem);
  for (const x of [24.4, 34.4]) for (const r of [-1.6, 0, 1.6]) tube(s, [[x, 57], [x + r * 1.4, 59.4]], .8, .4, m.stem);
  tube(s, [[28, 35], [21, 32.4], [16.6, 35.4], [18.4, 38.6]], 2.4, .6, m.leaf); tube(s, [[28.2, 29], [34, 27.4], [38.4, 30.4], [36.6, 33.6]], 2.2, .6, m.leaf);
  relight(s, m.leaf, 26, 26, 14, 12); stemLight(s, m.stem);
  bloom(s, m, 38.6, 19.4, 10.6, .36, .42);
  const cr = Math.cos(.42), sr = Math.sin(.42), vx = 40, vy = 19.4;
  A.fineEach(s, vx - 6, vy - 6, vx + 6, vy + 6, (px, py, X, Y) => { const ex = px - vx, ey = py - vy, u = (ex * cr + ey * sr) / 1.5, v = (-ex * sr + ey * cr) / 4.4; if (u * u + v * v < 1) s.ff(X, Y, c.void); });
  s.outline();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, u = Math.cos(a) * 1.9, v = Math.sin(a) * 5; fe(s, vx + u * cr - v * sr, vy + u * sr + v * cr, .5, .5, c.stamen); }
  specks(s, [38.6, 16.4, 41.4, 22.4], 3, [c.star, mix(c.star, c.petalL, .5)], 53, .35); };

/* ================================ SEA HAG ================================ */
/* a hunched old woman of the tide line (docs/anatomy/humanoids.md, sea_hag): a big head under wet kelp hair that
   clings to the skull and hangs straight in strands, a hooked nose, one eye bigger than the other, a necklace of
   shells over a net shawl; arms with elbows, shins below the hem and webbed feet; in profile the upper back rounds
   into a stoop and the head is carried forward, a hand on a driftwood staff topped with a starfish */
const HAG = { skin: '#7aa088', hair: '#2e5a40', shawl: '#5a8a6a', net: '#a8c098', dress: '#3a4a50', shell: '#ead0bc', wood: '#8a7058', star: '#e8804a', eye: '#f0e070' };
const hagM = (s, c) => mats(s, { skin: [c.skin, { lo: .38 }], face: [c.skin, { lo: .38 }], hair: [c.hair, { hi: .38 }], shawl: [c.shawl, { hi: .34 }], dress: [c.dress, { hi: .32 }], shell: c.shell, wood: [c.wood, { lo: .4 }], star: [c.star, { hi: .42 }] });
const net = (s, m, box) => paint(s, m, m, 3, (px, py) => Math.abs(((px + py) % 3.2) - 1.6) < .28 || Math.abs(((px - py + 64) % 3.2) - 1.6) < .28, box);
const starfish = (s, m, x, y, r) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; tube(s, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 1.4, .5, m); } };
/* wet hair: clinging to the skull, then hanging straight down in thin strands */
const wetHair = (s, m, strands) => { for (const [x0, y0, x1, y1, L, r] of strands) tube(s, [[x0, y0], [x1, y1], [x1 + (x1 - x0) * .08, y1 + L]], r, .6, m); };
const hagF = c => s => { const m = hagM(s, c);
  tube(s, [[47, 22], [48, 58.6]], 1.2, 1.1, m.wood); starfish(s, m.star, 47, 18, 4.4);
  /* shins below the hem and webbed feet */
  tube(s, [[27.4, 50], [27, 57.4]], 1.7, 1.5, m.skin); tube(s, [[36.6, 50], [37, 57.4]], 1.7, 1.5, m.skin);
  s.ell(26, 58.4, 3.4, 1.5, m.skin); s.ell(38, 58.4, 3.4, 1.5, m.skin);
  s.poly([[23, 32], [41, 32], [43, 42], [44.4, 51], ...rag(19.6, 44.4, 51.6, 7, 1.6, 4), [19.6, 51], [21, 42]], m.dress); s.edges(m.dress); relight(s, m.dress, 28, 36, 18, 22, { max: 3 });
  s.poly([[22.4, 27.6], [41.6, 27.6], [44.4, 30.6], [45, 40], [32, 44], [19, 40], [19.6, 30.6]], m.shawl); relight(s, m.shawl, 28, 28, 18, 12, { max: 3 }); net(s, m.shawl, [17, 28, 47, 44]);
  /* the arms: shoulder, elbow, hand; the right hand on the staff, the left hanging */
  tube(s, [[42, 30], [44.6, 36.6], [46.4, 32]], 2, 1.6, m.shawl); s.ell(47, 30.6, 2.1, 2, m.skin);
  tube(s, [[22, 30.4], [19.4, 36.6], [21.2, 41.4]], 2, 1.6, m.shawl); s.ell(21.6, 42.8, 1.9, 1.9, m.skin);
  s.ell(32, 18, 10.4, 10, m.face); soft(s, m.face, 30, 15, 12, 12);
  /* the hair plastered to the skull, then strands hanging straight past the shoulders */
  dome(s, 32, 14, 11.6, 6.6, m.hair);
  wetHair(s, m.hair, [[22.4, 12, 21.4, 18, 20, 1.6], [24.6, 10.6, 23.2, 18, 16, 1.4], [26.6, 9.6, 25, 15, 9, 1.1], [41.6, 12, 42.6, 18, 21, 1.6], [39.4, 10.6, 40.8, 18, 15, 1.4], [37.4, 9.6, 39, 15, 8, 1.1]]);
  relight(s, m.hair, 28, 8, 20, 30, { max: 3 });
  for (let i = 0; i < 7; i++) { const a = Math.PI * (.15 + i * .117); s.ell(32 + Math.cos(a) * 8.6, 26 + Math.sin(a) * 3.6, 1.1, 1, m.shell); }
  s.poly([[31, 18], [34.6, 22.4], [33, 23.6], [30.6, 22]], m.face);
  s.outline();
  eye(s, 27.6, 18, { rx: 1.3, ry: 1.5, iris: c.eye }); eye(s, 36.6, 18.4, { rx: .8, ry: 1, iris: c.eye });
  stroke(s, 25, 15.6, 29.6, 16.2, '#1e2a20', .5); stroke(s, 38.6, 16.2, 35, 16.6, '#1e2a20', .5); stroke(s, 29, 25, 35, 24.6, MOUTH, .45); fe(s, 33.6, 25.6, .4, .6, TOOTH);
  for (const x of [23.4, 25.6, 28, 36, 38.4, 40.6]) stroke(s, x, 59.6, x, 60.6, '#3a5a48', .35); };
const hagS = c => s => { const m = hagM(s, c);
  /* stooped: the upper back rounds into a hump, the head carried forward and low; legs show below the hem */
  tube(s, [[23.6, 50], [23, 57.4]], 1.7, 1.5, m.skin); s.ell(25, 58.4, 3.2, 1.4, m.skin);
  s.poly([[20, 36], [35, 36], [37.4, 44], [38.6, 51], ...rag(17, 38.6, 51.6, 6, 1.6, 6), [17, 51], [18.4, 44]], m.dress); s.edges(m.dress); relight(s, m.dress, 26, 38, 16, 20, { max: 3 });
  tube(s, [[31, 50], [32.4, 57.4]], 1.8, 1.6, m.skin); s.ell(35, 58.4, 3.6, 1.5, m.skin);
  s.poly([[25, 24], [32, 25], [37.4, 29], [39.4, 36], [34, 42], [22, 43.4], [16.4, 39], [16, 31], [19, 26]], m.shawl); relight(s, m.shawl, 22, 26, 16, 12, { max: 3 }); net(s, m.shawl, [14, 24, 42, 44]);
  /* the near arm: shoulder, elbow at the side, forearm forward to the staff */
  tube(s, [[30, 30], [32.4, 37.6], [45, 35]], 2, 1.6, m.shawl); s.ell(46.6, 34.4, 2.1, 2, m.skin);
  tube(s, [[48, 24], [50, 58.6]], 1.2, 1.1, m.wood); starfish(s, m.star, 47.8, 20, 4.2);
  s.ell(36, 22.6, 8.6, 9, m.face); s.ell(41.6, 26.6, 2.8, 2.6, m.face); soft(s, m.face, 35, 19, 10, 10);
  s.poly([[42.6, 22], [47, 27.2], [43.4, 27.8]], m.face);
  /* the wet hair close over the crown and back of the head, then hanging straight down over the hump */
  dome(s, 33.6, 17.4, 9.6, 5, m.hair); s.poly([[27.4, 16], [32, 14], [31.6, 26], [27.6, 26.6]], m.hair);
  wetHair(s, m.hair, [[29.4, 18, 28, 26, 13, 1.6], [31.6, 17, 30.6, 26, 9, 1.3], [27.6, 20, 26.4, 26, 15, 1.4]]);
  relight(s, m.hair, 28, 12, 16, 26, { max: 3 });
  for (let i = 0; i < 4; i++) s.ell(35.4 + i * 1.5, 31 + i * .3, 1.1, 1, m.shell);
  s.outline();
  eye(s, 40.2, 21.8, { rx: 1.3, ry: 1.5, iris: c.eye }); stroke(s, 37.8, 19.4, 42.2, 20, '#1e2a20', .5); stroke(s, 40.6, 29.4, 44, 29, MOUTH, .45);
  for (const x of [36.4, 38.2]) stroke(s, x, 59.6, x + .4, 60.6, '#3a5a48', .35); };

/* ================================ REEF SERPENT ================================ */
/* a sea serpent come ashore (docs/anatomy/birds-reptiles.md, reef_serpent): a sea snake's body, flattened side to side
   and about five metres long, its swimming waves left as loops along the sand and a deep flat paddle for a tail, the
   front third reared up in an S; from the legend a horse-like head with the nostrils on top of the snout, webbed fins
   for ears and a mane-like spined fin down its back; teal with a coral-orange belly, coral growing on its loops, a
   mouth of needles */
const REEF = { scale: '#3a8a8a', belly: '#f0c880', fin: '#e8704a', spot: '#8ae0d0', coral: '#f08aa0', eye: '#f0e040' };
const reefM = (s, c) => mats(s, { scale: [c.scale, { hi: .4, gl: .72 }], scaleB: [mix(c.scale, '#0a1a20', .3), { hi: .35 }], head: [c.scale, { hi: .4, gl: .72 }], belly: [c.belly, { lo: .38 }], fin: [c.fin, { hi: .4 }], coral: c.coral });
/* a row of fin spines along a path, on the side d (-1 above) */
const spines = (s, m, path, h, n, d = -1) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, k = Math.floor(t * (path.length - 1)), u = t * (path.length - 1) - k, a = path[k], b = path[Math.min(k + 1, path.length - 1)], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  s.poly([[x - 1.2, y], [x - .4, y + d * h * (.7 + .3 * Math.sin(i))], [x + 1.2, y]], m); } };
const paddle = (s, m, x, y, w, h) => s.poly([[x + w, y - 1.4], [x + w * .2, y - h * .55], [x - w * .6, y - h * .4], [x - w, y], [x - w * .6, y + h * .4], [x + w * .2, y + h * .5], [x + w, y + 1.4]], m);
const reefF = c => s => { const m = reefM(s, c);
  /* the loops out to either side along the sand, the paddle tail standing at the right, the neck reared in the middle */
  spines(s, m.fin, [[10, 54], [16, 51.4], [22, 54]], 2, 3); spines(s, m.fin, [[42, 54], [48, 51.4], [54, 54]], 2, 3);
  serp(s, m.scaleB, m.belly, [[11, 58], [16, 54.4], [22, 57.8], [28, 56]], 1.8, 2.2, .3);
  serp(s, m.scale, m.belly, [[53, 58], [48, 54.4], [42, 57.8], [36, 56]], 1.8, 2.2, .3);
  s.poly([[55, 55.6], [56.4, 48.4], [57.6, 50.6], [57.6, 58.4], [55, 58.6]], m.fin);
  contact(s, m.scale, m.scaleB, 1);
  spines(s, m.fin, [[29.4, 53], [29.6, 48.6], [30, 45]], 2.2, 3);
  tube(s, [[32, 58.4], [34, 53.6], [30.6, 49.4], [32, 45]], 2.4, 2, m.scale); tube(s, [[32, 58.4], [34, 53.6], [30.6, 49.4], [32, 45]], 1.2, .9, m.belly);
  relight(s, m.scale, 30, 50, 20, 10, { max: 3 });
  for (const d of [-1, 1]) s.poly([[32 + d * 2, 40.2], [32 + d * 7, 37], [32 + d * 6.6, 39.6], [32 + d * 7.4, 42], [32 + d * 2.4, 43]], m.fin);
  s.ell(32, 41, 2.8, 2.6, m.head); s.poly([[30, 41.6], [34, 41.6], [33.4, 46.2], [30.6, 46.2]], m.head); soft(s, m.head, 31, 40, 4, 4);
  for (const [x, y, r] of [[18, 55, 1.4], [46, 55.4, 1.2]]) s.ell(x, y, r, r * .8, m.coral);
  s.outline();
  for (const d of [-1, 1]) for (const t of [.35, .7]) stroke(s, 32 + d * 2.4, 41, 32 + d * (2.4 + 4.4 * t), 37.8 + (1 - t) * 2, mix(c.fin, '#3a1008', .45), .25);
  stroke(s, 30.6, 45.4, 33.4, 45.4, MOUTH, .35); for (const x of [31.2, 32.8]) stroke(s, x, 45.4, x, 46.2, TOOTH, .25);
  fe(s, 31.4, 43.2, .3, .25, '#1a2a2a'); fe(s, 32.6, 43.2, .3, .25, '#1a2a2a');
  eye(s, 29.8, 41, { rx: .6, ry: .75, iris: c.eye }); eye(s, 34.2, 41, { rx: .6, ry: .75, iris: c.eye });
  specks(s, [12, 46, 52, 58], 10, [c.spot], 61, .4); };
const reefS = c => s => { const m = reefM(s, c);
  /* the swimming waves left as two loops along the sand, the paddle tail behind, the front third reared in an S with the
     belly down its front and the spined fin down its back, the head held forward */
  const body = [[8, 55.4], [13, 52.4], [18, 51.6], [23, 54.6], [28, 57.6], [33, 55], [37, 51.6], [41, 55], [44, 57.2], [47, 53.6], [45.6, 49.6], [47.2, 45.4], [50.4, 42.6]];
  spines(s, m.fin, body.slice(0, 10).map(([x, y]) => [x, y - 1.6]), 2.4, 12); spines(s, m.fin, [[44.4, 50], [45.4, 46.2], [47.6, 43.2]], 2.4, 3, -1);
  paddle(s, m.fin, 5, 55, 4.2, 10);
  serp(s, m.scale, m.belly, body, 1.6, 2.2, .35);
  relight(s, m.scale, 26, 46, 26, 12, { max: 3 });
  s.poly([[49.6, 40.6], [44.6, 37], [45.6, 40.2], [44, 42.2], [48.6, 43.2]], m.fin);
  s.ell(51.6, 42, 3, 2.6, m.head); s.poly([[51, 40], [57.6, 41.4], [57.6, 43.8], [53.4, 44.8], [50, 44.2]], m.head); soft(s, m.head, 51, 41, 4, 3);
  for (const [x, y, r] of [[18, 53.4, 1.4], [37, 53.2, 1.2]]) s.ell(x, y, r, r * .8, m.coral);
  s.outline();
  for (const t of [.35, .7]) stroke(s, 49.4, 40.6, 49.4 - 4.4 * t, 38 + t * 2, mix(c.fin, '#3a1008', .45), .25);
  stroke(s, 53.4, 43.6, 57.4, 43.4, MOUTH, .35); for (const x of [54.4, 56]) stroke(s, x, 43.5, x, 44.3, TOOTH, .25);
  fe(s, 56.6, 41, .35, .25, '#1a2a2a');
  eye(s, 53, 41.4, { rx: .6, ry: .75, iris: c.eye });
  specks(s, [8, 46, 48, 58], 10, [c.spot], 63, .4); };

/* ================================ ICE WIGHT ================================ */
/* a frozen king's ghost (docs/anatomy/humanoids.md, Part 5, ice_wight): a crown of icicles pointing up on a gaunt
   blue face with burning cold eyes, the skull on a neck above shoulders 1.2 times its width; a frost-rimed capelet
   over old pauldrons at the shoulder points, arms hanging from them, the right bent to hold a sword of ice low; the
   cloak hangs from the shoulder points to a hem of icicles hanging down and fades below into a tail of frost */
const WIGHT = { frost: '#a8c8e0', armour: '#6a7a98', robe: '#4a5a7a', skin: '#c8d8ec', ice: '#e0f8ff', eye: '#9ff0ff', blade: '#c8f0ff' };
const wightM = (s, c) => mats(s, { robe: [c.robe, { hi: .4, gl: .7 }], sleeve: [c.robe, { hi: .4, gl: .7 }], robeL: [c.frost, { hi: .4, gl: .8 }], armour: [c.armour, { hi: .42, gl: .75 }], skin: [c.skin, { lo: .4 }], hand: [c.skin, { lo: .4 }], ice: [c.ice, { hi: .5, gl: .9 }], blade: [c.blade, { hi: .5, gl: .9 }] });
const icicles = (s, m, x0, x1, y, n, L, seed) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, l = L * (.5 + hash(i, seed) * .6); s.poly([[x - 1, y], [x, y + l], [x + 1, y]], m); } };
/* a gaunt skull-like face: high cheekbones over a narrow jaw */
const wightFace = (s, m, cx, cy, side) => { if (side) { s.ell(cx, cy, 6.2, 7, m.skin); s.poly([[cx - 2, cy + 3], [cx + 5.6, cy + 1], [cx + 4.6, cy + 7.4], [cx, cy + 8.6], [cx - 3, cy + 6]], m.skin); }
  else { s.ell(cx, cy, 7, 7, m.skin); s.poly([[cx - 5.6, cy + 2], [cx + 5.6, cy + 2], [cx + 3, cy + 8.4], [cx, cy + 9.4], [cx - 3, cy + 8.4]], m.skin); } soft(s, m.skin, cx - 2, cy - 3, 8, 10); };
const crown = (s, m, x0, x1, y, hs) => { s.rect(x0, y, x1 - x0, 2.4, m); hs.forEach((h, i) => { const x = x0 + 1.4 + (x1 - x0 - 2.8) * i / (hs.length - 1); s.poly([[x - 1.5, y + .4], [x, y - h], [x + 1.5, y + .4]], m); }); };
const wightF = c => s => { const m = wightM(s, c);
  /* the cloak hangs from the two shoulder points, flares to an icicled hem and fades below into a tail of frost */
  s.poly([[23, 27], [41, 27], [44, 38], [45.4, 46.4], [40, 48], [36, 53], [32, 59], [28, 53], [24, 48], [18.6, 46.4], [20, 38]], m.robe); relight(s, m.robe, 28, 30, 18, 24, { max: 3 });
  pipes(s, m.robe, 32, 31, 56, 5, 10, 3);
  icicles(s, m.ice, 19.6, 44.4, 46, 8, 6, 3);
  /* the torso's arms: sleeves from the shoulder points, the left hanging, the right bent to hold the sword low */
  tube(s, [[23.2, 28.4], [21.2, 36], [22.4, 42.4]], 2.5, 2, m.sleeve); tube(s, [[40.8, 28.4], [43, 35.6], [44.6, 41.4]], 2.5, 2, m.sleeve);
  relight(s, m.sleeve, 28, 28, 20, 16, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  for (const k of [-1, 0, 1]) tube(s, [[22.4 + k * .9, 43.4], [22.4 + k * 1.1, 46.6]], .55, .35, m.hand);
  s.ell(44.6, 43.2, 1.8, 1.5, m.hand);
  s.poly([[43.5, 45], [45.7, 45], [45.5, 58], [44.6, 60], [43.7, 58]], m.blade); s.rect(41.4, 44.2, 6.4, 1.3, m.armour);
  /* a frost-rimed capelet on the shoulders, old pauldrons at the points, the neck rising clear of them */
  s.poly([[24, 25.4], [40, 25.4], [42.6, 28.2], [41, 31.4], [32, 33], [23, 31.4], [21.4, 28.2]], m.robeL); relight(s, m.robeL, 28, 25, 16, 6);
  s.ell(23.2, 27.8, 3.4, 2.6, m.armour); s.ell(40.8, 27.8, 3.4, 2.6, m.armour);
  s.rect(29.6, 22, 4.8, 4, m.skin);
  wightFace(s, m, 32, 14.6, false);
  crown(s, m.ice, 24.6, 39.4, 7.8, [4, 7, 9.4, 7, 4]);
  s.outline();
  fe(s, 28.8, 15.2, 2, 1.6, '#1a2438'); fe(s, 35.2, 15.2, 2, 1.6, '#1a2438'); glow(s, 28.8, 15.2, c.eye, .9, .8); glow(s, 35.2, 15.2, c.eye, .9, .8);
  stroke(s, 26.6, 19, 28.6, 20.6, '#7a8aa8', .3); stroke(s, 37.4, 19, 35.4, 20.6, '#7a8aa8', .3);
  stroke(s, 29.6, 21.4, 34.4, 21.4, '#2a3448', .4); for (const x of [30.6, 32, 33.4]) stroke(s, x, 21.4, x, 22.4, '#e8f0f8', .22);
  for (const [x, l] of [[29.6, 2], [31, 3], [32.6, 3.4], [34.2, 2.2]]) stroke(s, x, 23, x + .2, 23 + l, '#e0f4ff', .3);
  specks(s, [14, 6, 50, 60], 10, ['#ffffff', '#dff4ff'], 71, .45); };
const wightS = c => s => { const m = wightM(s, c);
  /* in profile: the cloak from the shoulder streams back to the frost tail */
  s.poly([[27, 26.4], [37.4, 26.4], [39, 36], [38, 46], [31, 51], [22, 56], [14, 59], [18, 52], [17.4, 46], [22, 38], [24.4, 30]], m.robe); relight(s, m.robe, 28, 30, 18, 24, { max: 3 });
  paint(s, m.robe, m.robe, 1, (px, py) => Math.abs(((px + (py - 26) * .3) % 4.6) - 2.3) < .35 && py > 34, [14, 34, 42, 59]);
  icicles(s, m.ice, 18, 38, 45.4, 6, 6, 5);
  s.poly([[26, 25.2], [38, 25.2], [39.6, 29], [33, 32], [25, 30]], m.robeL); relight(s, m.robeL, 28, 25, 16, 6);
  /* the near arm: shoulder point, elbow at the waist, the forearm forward holding the sword low */
  tube(s, [[33, 28.4], [33.4, 36], [39.6, 40.6]], 2.5, 2, m.sleeve); relight(s, m.sleeve, 34, 28, 10, 14, { max: 3 }); contact(s, m.sleeve, m.robe, 1);
  s.ell(41, 41.2, 1.8, 1.6, m.hand);
  s.poly([[39.9, 43], [42.1, 43], [41.9, 57], [41, 59], [40.1, 57]], m.blade); s.rect(38.2, 42.2, 5.6, 1.3, m.armour);
  s.ell(33, 27.6, 3.8, 2.8, m.armour);
  s.poly([[31.6, 21], [36.4, 21.4], [36, 26], [31.4, 26]], m.skin);
  wightFace(s, m, 34.4, 14.6, true);
  crown(s, m.ice, 27.4, 39.4, 7.8, [4, 7, 9.4, 6]);
  s.outline();
  fe(s, 38.2, 15.2, 1.8, 1.6, '#1a2438'); glow(s, 38.4, 15.2, c.eye, .9, .8); stroke(s, 37, 19.4, 39, 20.6, '#7a8aa8', .3); stroke(s, 37.4, 21.4, 39.6, 21, '#2a3448', .4);
  for (const [x, l] of [[36, 2.4], [37.4, 3.2], [39, 2.6]]) stroke(s, x, 23, x - .3, 23 + l, '#e0f4ff', .3);
  specks(s, [10, 6, 50, 60], 10, ['#ffffff', '#dff4ff'], 73, .45); };

/* ================================ GIANT LEECH ================================ */
/* a fen leech the length of a man (docs/anatomy/birds-reptiles.md, giant_leech; a medicinal leech): flattened top to
   bottom and lying low, its 34 segments ringed into annuli (each ring one step darker at its seam), a pale belly and an
   amber stripe down each side; the front end narrow with a small sucker holding a three-part jaw that leaves a Y-shaped
   bite (no lamprey's ring of teeth), five pairs of eyespots on top of the head, the rear end broad over its round
   sucker disc; wet glints catch the light along its back */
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
  /* seen from the front, lying flat: the narrow head end towards us with its small front sucker and the eyespots on
     top, the body turning away to the left, then back across behind to the right, where the broad rear sucker holds the
     ground */
  const B = annelid(s, m, [[19, 54.6], [27, 53.2], [36, 53], [44, 54], [49.4, 56.4]], 2.6, 3.2, 2.5, { belly: 1 }); ringLight(s, m, B, 2.5);
  s.ell(50.6, 58.4, 5, 1.7, m.body); form(s, m.body, 49.6, 57.6, 5, 2, { max: 3, reach: 1.1 });
  const N = annelid(s, m, [[17.4, 56.8], [21, 57.2], [26.6, 56.8], [31.4, 56]], 3.2, 2.4, 2.5, { belly: -1 }); ringLight(s, m, N, 2.5);
  s.ell(32.6, 55.6, 3.2, 2.4, m.head); soft(s, m.head, 31.6, 54.6, 3.6, 3); contact(s, m.head, [m.body, m.belly, m.stripe], 0);
  s.ell(32.8, 56, 1.8, 1.4, m.mouth); relight(s, m.mouth, 33.4, 56.6, 2, 2, { max: 3 });
  s.outline();
  /* the three-part jaw inside the sucker, a Y */
  stroke(s, 32.8, 56, 32.8, 57, c.throat, .25); stroke(s, 32.8, 56, 31.9, 55.4, c.throat, .25); stroke(s, 32.8, 56, 33.7, 55.4, c.throat, .25);
  for (const x of [31.2, 32.2, 33.4, 34.4]) fe(s, x, 53.8, .3, .3, '#1a0c0e');
  for (const [x, y, rx, ry] of [[30.8, 54.2, .7, .3], [24, 54.6, 1.2, .35], [30, 51.6, 1.4, .35], [42, 52, 1.2, .35]]) fe(s, x, y, rx, ry, c.wet); };
const leechS = c => s => { const m = leechM(s, c);
  /* lying out flat along the ground, as long as a man and barely higher than a boot: flattened, so it stands about an
     eighth of its length; the rear end broad over its round sucker disc, the front end tapering and lifted a little,
     questing, with the small front sucker at its tip and the eyespots along the top of the head */
  s.ell(7, 58.4, 5.4, 1.8, m.body); form(s, m.body, 6, 57.4, 6, 2.4, { max: 3, reach: 1.1 });
  const A1 = annelid(s, m, [[6, 55.4], [14, 55], [22, 54.4], [30, 54.8], [38, 55.4], [46, 55.2], [52.6, 54], [57.6, 52.4]], 3.6, 1.8, 2.6, { belly: 1 });
  ringLight(s, m, A1, 2.6);
  s.ell(59, 52.2, 2.2, 1.9, m.head); soft(s, m.head, 58.4, 51.4, 2.6, 2.4); contact(s, m.head, [m.body, m.belly, m.stripe], 0);
  s.ell(60.4, 52.6, .9, 1.5, m.mouth);
  s.outline();
  for (const x of [52.4, 54, 55.4, 56.8]) fe(s, x, 51.4 + (56.8 - x) * .18, .3, .3, '#1a0c0e');
  stroke(s, 60.6, 51.6, 60.6, 53.6, c.throat, .25);
  for (const [x, y, rx, ry] of [[12, 52.2, 1.4, .35], [24, 51.6, 1.4, .35], [36, 52, 1.4, .35], [48, 52, 1.1, .35], [3.4, 57.4, .9, .3]]) fe(s, x, y, rx, ry, c.wet); };

/* ================================ FEN GHOUL ================================ */
/* a starved thing that runs on all fours: a big hairless head low between bony shoulders, a wide mouth of needle
   teeth, glowing eyes under lank weed, ribs showing; a human body in a four-limb crouch (docs/anatomy/humanoids.md,
   fen_ghoul): long arms planted on clawed hands so the back runs level, elbows out, the legs folded with the knee
   forward under the hip and the heel up */
const GHOUL = { skin: '#7a8a6a', dark: '#4a5a40', weed: '#3e5a32', claw: '#e8e0c8', eye: '#d8f070', rag: '#5a4a3a' };
const ghoulM = (s, c) => mats(s, { skin: [c.skin, { lo: .4 }], head: [c.skin, { lo: .4 }], skinF: [mix(c.skin, '#141a10', .35), { lo: .4 }], weed: [c.weed, { hi: .4 }], rag: c.rag });
const ribs = (s, m, cx, y0, n, w) => paint(s, m, m, 1, (px, py) => { for (let i = 0; i < n; i++) { const y = y0 + i * 2.4 + Math.abs(px - cx) * .25; if (Math.abs(py - y) < .35 && Math.abs(px - cx) > 1 && Math.abs(px - cx) < w) return true; } return false; }, [cx - w, y0, cx + w, y0 + n * 2.4 + w]);
const ghoulF = c => s => { const m = ghoulM(s, c);
  /* head-on in the crouch: the knees under the hips, the feet on their toes between the hands, the long arms with the
     elbows out and the hands planted wider than the knees, the body foreshortened behind the low head */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5, 44], [32 + d * 7.6, 50], [32 + d * 6.4, 54.6], [32 + d * 7, 57.6]], 2.5, 1.7, m.skinF); s.ell(32 + d * 7.2, 58.4, 2.4, 1.3, m.skinF); }
  s.ell(32, 40, 9, 6.6, m.skin); relight(s, m.skin, 29, 36, 11, 9, { max: 3 });
  paint(s, m.skin, m.skin, 3, (px, py) => [[25.4, 34.6], [38.6, 34.6], [32, 33.6]].some(([x, y]) => Math.hypot(px - x, py - y) < 1.1), [22, 32, 42, 37]);
  ribs(s, m.skin, 32, 43, 3, 6);
  s.poly([[28, 47], [36, 47], [35, 50], [29, 50]], m.rag);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 7.6, 37], [32 + d * 14.4, 44.6], [32 + d * 13.2, 57.6]], 2.4, 1.7, m.skin); s.ell(32 + d * 13.6, 58.4, 3, 1.5, m.skin); }
  s.ell(32, 38.6, 7.2, 6.4, m.head); s.ell(32, 42.6, 4.8, 2.8, m.head); soft(s, m.head, 30, 36, 8, 8); contact(s, m.head, m.skin, 0);
  for (const x of [26.4, 29, 31.4, 33.8, 36.4]) tube(s, [[x, 32.8 + Math.abs(x - 32) * .1], [x + (x - 32) * .12, 37.6 + (Math.round(x * 7) % 3)]], 1.1, .5, m.weed);
  s.outline();
  for (const d of [-1, 1]) for (const k of [-1.4, 0, 1.4]) stroke(s, 32 + d * 13.6 + k, 59, 32 + d * 13.6 + k * 1.3, 60.6, c.claw, .35);
  for (const d of [-1, 1]) for (const k of [-1, 1]) stroke(s, 32 + d * 7.2 + k, 59, 32 + d * 7.2 + k * 1.3, 60.4, c.claw, .3);
  glow(s, 29.2, 37.6, c.eye, .9, .8); glow(s, 34.8, 37.6, c.eye, .9, .8);
  stroke(s, 27.8, 42, 36.2, 42, MOUTH, .6); for (let i = 0; i < 6; i++) { const x = 28.6 + i * 1.4; stroke(s, x, 41.8, x + .2, 43 + (i % 2) * .4, TOOTH, .25); } };
const ghoulS = c => s => { const m = ghoulM(s, c);
  /* a human body crouched on all fours: the legs folded in a deep squat (the knee bends forward, the shin runs back to
     the ankle, the heel up and the toes on the ground), the long arms planted so the back runs level from hip to
     shoulder, the head on its neck in front of the shoulders. Far limbs first. */
  tube(s, [[19.4, 38], [25.4, 47.4], [17.6, 54], [20.6, 57.8]], 2.4, 1.6, m.skinF); s.ell(21.4, 58.4, 2.4, 1.2, m.skinF);
  tube(s, [[35.6, 37.6], [37.4, 46.4], [35.4, 57.4]], 2.1, 1.6, m.skinF); s.ell(37, 58.4, 2.8, 1.3, m.skinF);
  s.ell(29, 37.4, 10.6, 5.8, m.skin); s.ell(20.6, 38, 4.6, 5, m.skin); relight(s, m.skin, 26, 33, 16, 10, { max: 3 }); ribs(s, m.skin, 31, 37, 3, 5);
  paint(s, m.skin, m.skin, 3, (px, py) => [21, 24.4, 27.8, 31.2].some(x => Math.hypot(px - x, py - 32) < .9), [18, 30, 34, 34]);
  s.poly([[16.6, 38], [25, 39], [23.4, 43.4], [17.4, 43]], m.rag);
  /* the near leg: thigh forward and down from the hip, the knee forward, the shin back, the foot on its toes */
  tube(s, [[21, 39], [28.4, 47], [20, 54], [24, 57.6]], 2.8, 1.8, m.skin); s.ell(25, 58.4, 2.6, 1.3, m.skin);
  /* the near arm: shoulder, elbow, the hand flat with its claws forward */
  tube(s, [[38.4, 36.4], [41.4, 45.6], [40, 57.4]], 2.4, 1.8, m.skin); s.ell(42, 58.4, 3.2, 1.5, m.skin);
  /* neck and head held low in front of the shoulders */
  tube(s, [[38, 34.6], [43, 34]], 3, 2.6, m.skin);
  s.ell(46.6, 33.6, 6.6, 6, m.head); s.ell(51.4, 37, 3.8, 2.8, m.head); soft(s, m.head, 45, 31, 8, 8); contact(s, m.head, m.skin, 0);
  for (const x of [41.4, 44, 46.6]) tube(s, [[x, 28], [x - 3, 34 + (x % 3)]], 1.1, .5, m.weed);
  s.outline();
  for (const k of [0, 1.6, 3.2]) stroke(s, 42.6 + k, 59, 43.6 + k * 1.2, 60.6, c.claw, .35); for (const k of [0, 1.4]) stroke(s, 25.6 + k, 59, 26.6 + k * 1.2, 60.4, c.claw, .3);
  glow(s, 49.6, 32.4, c.eye, .9, .8);
  stroke(s, 47.6, 37.6, 55, 37.2, MOUTH, .6); for (let i = 0; i < 5; i++) { const x = 48.4 + i * 1.4; stroke(s, x, 37.4, x + .2, 38.6 + (i % 2) * .4, TOOTH, .25); } };

/* ================================ EMBER WRAITH ================================ */
/* what is left when a forge fire is put out with angry words: a column of flame drawn up into tongues round a charred
   skull, an ember heart showing through, the shoulders two tongues of flame rising, arms of fire with shoulder, elbow
   and hand as bright knots, the tail a thinning wisp of smoke (docs/anatomy/humanoids.md, Part 8, ember_wraith) */
const EMBER = { flame: '#e07a3a', hot: '#ffd060', char: '#4a3430', smoke: '#5a4a4a', eye: '#fff0a0' };
const emberM = (s, c) => mats(s, { flame: c.flameR || hot(c.flame), inner: c.innerR || hot(c.hot), arm: c.flameR || hot(c.flame), smoke: [c.smoke, { hi: .35 }], skull: [c.char, { hi: .45, gl: .7 }] });
const tongues = (x0, x1, y, n, h, seed) => { const p = []; for (let i = 0; i <= n * 2; i++) { const x = x0 + (x1 - x0) * i / (n * 2); p.push([x, i % 2 ? y - h * (.6 + .5 * hash(i, seed)) : y]); } return p; };
/* an arm of flame: shoulder, elbow and hand as bright knots joined by tapering fire */
const fireArm = (s, m, pts) => { tube(s, pts.slice(0, 2), 2.6, 2, m.arm); tube(s, pts.slice(1), 2, 1.5, m.arm); s.ell(pts[0][0], pts[0][1], 2, 1.8, m.inner); s.ell(pts[1][0], pts[1][1], 1.6, 1.5, m.inner); s.ell(pts[2][0], pts[2][1], 2.4, 2.2, m.inner); };
const emberF = c => s => { const m = emberM(s, c);
  s.poly([[24, 40], [40, 40], [37, 48], [34, 54], [32, 58], [30, 54], [27, 48]], m.smoke); relight(s, m.smoke, 30, 42, 8, 12, { max: 3 });
  /* the torso of flame: the shoulders two tongues rising, the body narrowing to the trailing wisp */
  s.poly([[19.6, 34], [21, 28], [19, 16.6], [25, 23.4], [28, 22], [36, 22], [39, 23.4], [45, 16.6], [43, 28], [44.4, 34], [40, 44], [33, 52], [32, 55], [30, 50], [24, 44]], m.flame); relight(s, m.flame, 30, 22, 18, 26, { min: 1 });
  s.poly([...tongues(24, 40, 26, 3, 6, 5), [40, 26], [38, 38], [32, 46], [26, 38]], m.inner); relight(s, m.inner, 32, 32, 8, 12, { min: 1 });
  /* the arms: one hanging with the elbow out, one raised, each joint a bright knot */
  fireArm(s, m, [[22, 29.4], [16.6, 36], [18.6, 43.4]]); fireArm(s, m, [[42, 29.4], [47.6, 34.4], [49, 27]]);
  relight(s, m.arm, 30, 30, 16, 12, { min: 1 });
  /* the head's tongues rise and draw in toward the top, as flame does */
  s.poly([...tongues(24, 40, 18, 3, 11, 13).map(([x, y]) => [x + (32 - x) * (18 - y) * .03, y]), [40, 26], [24, 26]], m.flame); relight(s, m.flame, 30, 10, 18, 26, { min: 1 });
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
  /* the near arm reaching forward: shoulder, elbow and clawing hand as knots */
  fireArm(s, m, [[36, 30], [38.4, 37.4], [45.4, 34]]); relight(s, m.arm, 40, 30, 10, 12, { min: 1 });
  s.poly([...tongues(26, 40, 18, 3, 10, 15).map(([x, y]) => [x - (18 - y) * .6, y]), [40, 26], [26, 26]], m.flame); relight(s, m.flame, 32, 10, 18, 26, { min: 1 });
  s.ell(36, 21, 6, 6.8, m.skull); s.poly([[34, 24], [42, 23], [41.4, 28], [36, 29.6], [33, 27]], m.skull); soft(s, m.skull, 34, 18, 8, 9);
  s.outline();
  glow(s, 39.4, 21.6, c.eye, 1.1, 1.3); fe(s, 42, 24.2, .5, .7, '#1a0c08');
  stroke(s, 37.6, 27.4, 41.4, 27, '#1a0c08', .45); for (const x of [38.4, 39.6, 40.8]) stroke(s, x, 26.6, x, 28, '#e8d0b0', .22);
  glow(s, 34, 36, c.eye, 1.4, 1.6);
  specks(s, [10, 2, 50, 30], 9, [c.hot, '#fff4c0', c.flame], 33, .45); };

/* ================================ HARPY ================================ */
/* the storm-wind snatcher of the Greek tales, "bird-bodied, girl-faced" (docs/anatomy/birds-reptiles.md, harpy): a
   big raptor's body, upright, twice as long as it is deep, with the chibi woman's head (a nest of wild hair, an open
   shouting mouth) on a short bird's neck at the top of the breast. The wings grow from the shoulders behind the neck,
   raised; strong feathered thighs (trousers), thick yellow shanks about a quarter of her height and four big hooked
   talons, one foot clutching a stolen spoon; a fan of tail feathers about a third of her length; a barred breast. */
const HARPY = { feath: '#8a6a9a', wing: '#6a4a7a', prim: '#c8a8d8', breast: '#d8c8b8', skin: '#e0b898', hair: '#3a2a4a', leg: '#d8b040', spoon: '#d8dce0', eye: '#4a2a3a' };
const harpyM = (s, c) => mats(s, { feath: [c.feath, { lo: .38 }], breast: [c.breast, { lo: .3 }], wing: c.wing, prim: [c.prim, { hi: .45 }], primD: mix(c.prim, c.wing, .45), covert: c.feath,
  wingF: mix(c.wing, '#140c1c', .35), primF: mix(c.prim, '#2a1a3a', .45), primFD: mix(c.prim, '#1a1028', .55), covertF: mix(c.feath, '#1a1028', .35),
  skin: [c.skin, { lo: .38 }], hair: [c.hair, { hi: .45, gl: .7 }], leg: [c.leg, { lo: .38 }], spoon: [c.spoon, { hi: .5, gl: .9 }], tail: [c.wing, { hi: .4 }], thigh: [c.feath, { lo: .38 }] });
const harpyHair = (s, m, cx, cy, d, r0 = 9) => { const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (.95 + 1.1 * i / 14), r = r0 + (i % 2 ? 2.2 : 0) * (.6 + hash(i, 9) * .6); pts.push([cx - d * 1.4 + Math.cos(a) * r * (d ? 1.05 : 1), cy + 1 + Math.sin(a) * r]); }
  pts.push([cx + 7, cy + 8], [cx - 7, cy + 8]); s.poly(pts, m.hair); relight(s, m.hair, cx - 3, cy - 6, 12, 10, { max: 3 }); };
const spoon = (s, m, x, y, a) => { tube(s, [[x, y], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], .5, .5, m.spoon); s.ell(x + Math.cos(a) * 7.4, y + Math.sin(a) * 7.4, 1.6, 1.2, m.spoon); };
/* a raptor's foot: four big hooked talons from the end of the shank (three forward, the hallux back) */
const talons = (s, c, x, y, d) => { for (const [dx, dy] of [[d * 1.8, 1.2], [d * .6, 1.8], [-d * .5, 1.6], [-d * 1.8, .6]]) { stroke(s, x, y, x + dx, y + dy, c, .45); fe(s, x + dx * 1.1, y + dy * 1.1, .4, .4, '#2a2018'); } };
const harpyF = c => s => { const m = harpyM(s, c);
  /* the wings from the shoulders, behind the neck */
  wing(s, m, 26, 30.6, -1, .78); wing(s, m, 38, 30.6, 1, .78);
  for (const k of [-1, 0, 1]) tube(s, [[32 + k * 1.6, 46], [32 + k * 4, 55]], 1.8, .6, m.tail);
  /* the trousered thighs, the thick yellow shanks, the talons close together */
  tube(s, [[28.4, 49], [28.2, 56.4]], 1.2, 1.1, m.leg); tube(s, [[35.6, 49], [35.8, 56.4]], 1.2, 1.1, m.leg);
  s.ell(28.2, 46.4, 3.4, 4, m.thigh); s.ell(35.8, 46.4, 3.4, 4, m.thigh);
  spoon(s, m, 37, 57, .45);
  s.ell(32, 38.4, 8.6, 10, m.feath); s.ell(32, 39.6, 5.6, 7.6, m.breast); relight(s, m.feath, 29, 33, 10, 12); relight(s, m.thigh, 30, 44, 10, 6, { max: 3 }); soft(s, m.breast, 30, 37, 7, 8);
  bars(s, m.breast, m.breast, 1, 0, 1, 2.4, .5, [27, 36, 37, 47]);
  /* the head on a short bird's neck at the top of the breast */
  tube(s, [[32, 30], [32, 27.6]], 3, 2.8, m.feath);
  harpyHair(s, m, 32, 19.4, 0);
  s.ell(32, 21.4, 6.8, 6.6, m.skin); soft(s, m.skin, 30, 18.8, 7, 8); contact(s, m.skin, m.hair, 1);
  s.poly([[25.4, 16.8], [28.6, 13.4], [32, 15], [35.4, 13.4], [38.6, 16.8], [35.4, 16.2], [32, 17.4], [28.6, 16.2]], m.hair);
  s.outline();
  talons(s, c.leg, 28.2, 56.8, -1); talons(s, c.leg, 35.8, 56.8, 1);
  eye(s, 29.4, 21.8, { rx: 1.1, ry: 1.5, iris: c.eye }); eye(s, 34.6, 21.8, { rx: 1.1, ry: 1.5, iris: c.eye });
  stroke(s, 27.8, 19.2, 30.6, 20.2, BROW, .35); stroke(s, 36.2, 19.2, 33.4, 20.2, BROW, .35);
  fe(s, 32, 25.4, 1.3, 1.2, MOUTH); fe(s, 32, 26.1, .8, .45, '#c86a7a');
  fe(s, 27.6, 23.8, .9, .55, mix(c.skin, '#e07a7a', .4)); fe(s, 36.4, 23.8, .9, .55, mix(c.skin, '#e07a7a', .4)); };
const harpyS = c => s => { const m = harpyM(s, c), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF };
  wing(s, far, 33, 29, -1, .7);
  /* the tail fanned out behind and down, a third of her length */
  for (const [a, b] of [[[24, 45], [12, 53]], [[25, 46.4], [14, 56]], [[26.4, 47], [18, 57.6]]]) tube(s, [a, b], 1.9, .6, m.tail);
  /* the far leg, then the body upright at about 55 degrees, the breast forward */
  tube(s, [[30, 48], [29, 56.4]], 1.1, 1, m.leg);
  s.ell(30, 47, 3.4, 3.8, m.covertF);
  s.poly([[37, 27], [40.4, 32], [39.4, 41], [33, 48.6], [25.6, 47.4], [24.4, 41], [28.6, 30]], m.feath);
  s.poly([[37.6, 29.4], [40, 33], [38.8, 41], [34, 46.4], [33.4, 38]], m.breast); relight(s, m.feath, 29, 33, 12, 12); soft(s, m.breast, 36, 34, 6, 8);
  bars(s, m.breast, m.breast, 1, 0, 1, 2.4, .5, [32, 30, 41, 47]);
  /* the near thigh in its trousers and the thick shank down to the talons */
  tube(s, [[35, 48.6], [36.4, 56.4]], 1.2, 1.1, m.leg); s.ell(34.2, 46.6, 3.6, 4.2, m.thigh); relight(s, m.thigh, 33, 44, 5, 5, { max: 3 });
  spoon(s, m, 38, 56.4, -.25);
  /* the head on its short neck at the top of the breast, facing forward */
  tube(s, [[35.4, 29.6], [37, 27]], 3, 2.8, m.feath);
  harpyHair(s, m, 36.4, 19, 1, 8.4);
  s.ell(38.4, 21, 6, 6.4, m.skin); s.ell(43.4, 22.4, 1.3, 1.6, m.skin); soft(s, m.skin, 37, 18.4, 7, 8); contact(s, m.skin, m.hair, 1);
  s.poly([[33.4, 14.8], [38.4, 13.2], [43, 15.4], [44, 17.8], [39, 16.6], [34.4, 17.8]], m.hair);
  wing(s, m, 30, 31, -1, .78);
  s.outline();
  talons(s, c.leg, 29, 56.8, 1); talons(s, c.leg, 36.4, 56.8, 1);
  eye(s, 40.8, 21.4, { rx: 1, ry: 1.5, iris: c.eye }); stroke(s, 39.2, 18.8, 42, 19.6, BROW, .35);
  fe(s, 43, 25.2, 1.1, 1.1, MOUTH); fe(s, 39.6, 23.6, .8, .55, mix(c.skin, '#e07a7a', .4)); };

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
/* a heap of something that should not be (docs/anatomy/humanoids.md, horror): a soft mantle like an octopus's, a dome
   about 1.2 x as wide as tall that slumps on the ground at rest, with a lamprey's round sucker mouth of ringed teeth on
   its front face and eyes of every size opened over the upper dome, bigger toward the top. It has no skeleton, so it
   rests on soft arms: thick at the root, tapering smoothly to curled tips, suckers on their undersides, slopping out
   over the ground (never jointed legs). */
const HORROR = { flesh: '#9a4a7a', dark: '#6a2a5a', inner: '#5a1430', tooth: '#f0e4d0', sucker: '#d88ab0', eye: '#f0e070' };
const horrorM = (s, c) => mats(s, { flesh: c.fleshR || [c.flesh, { lo: .4, cool: '#1a0c28' }], tent: c.tentR || [c.dark, { hi: .4 }], tentF: c.far || mix(c.dark, '#10040c', .35), lip: c.tentR || [c.dark, { hi: .45 }],
  maw: [mix(c.inner, '#000000', .6), mix(c.inner, '#000000', .3), c.inner, mix(c.inner, '#c85a70', .5), '#c85a70'] });
/* a soft arm: from the root (x, y) along a curve that starts at angle a and bends by k a step (the last steps curl by
   curl more), n steps of len; returns the points */
const arm = (x, y, a, len, k, curl = 0, n = 12) => { const p = [[x, y]]; for (let i = 1; i <= n; i++) { a += k + (i > n * .6 ? curl : 0); x += Math.cos(a) * len; y += Math.sin(a) * len; p.push([x, Math.min(59.4, y)]); } return p; };
/* suckers: pale rings along the underside of an arm (the side away from the arm's top), shrinking to the tip */
const suckers = (s, pts, c, r0 = 3) => { for (let i = 2; i < pts.length - 1; i += 2) { const [x, y] = pts[i], [x0, y0] = pts[i - 1], dx = x - x0, dy = y - y0, L = Math.hypot(dx, dy) || 1, t = i / pts.length, r = r0 * (1 - t * .7);
  let nx = -dy / L, ny = dx / L; if (ny < 0) { nx = -nx; ny = -ny; } fe(s, x + nx * r * .55, y + ny * r * .55, Math.max(.4, r * .26), Math.max(.35, r * .2), c); } };
const mound = (s, m, cx, top, w, base) => { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + Math.PI * i / 20; p.push([cx + Math.cos(a) * w, top + (base - 8 - top) + Math.sin(a) * (base - 8 - top)]); }
  p.push([cx + w + 1.2, base - 3.4], [cx + w - .6, base], [cx - w + .6, base], [cx - w - 1.2, base - 3.4]); s.poly(p, m); };
const ridges = (s, m, box) => paint(s, m, m, 1, (px, py) => Math.abs(Math.sin(px * .45 + py * .2) + Math.sin(py * .6 - px * .15)) < .12, box);
const eyeball = (s, x, y, r, c, look = 0) => { fe(s, x, y, r + .5, r + .4, '#3a1020'); fe(s, x, y, r, r * .9, '#f4ece0'); fe(s, x + look * r * .3, y + r * .1, r * .55, r * .6, c); fe(s, x + look * r * .35, y + r * .1, r * .25, r * .4, '#140608'); fe(s, x - r * .35, y - r * .35, Math.max(.35, r * .18), Math.max(.35, r * .18), WHITE); };
const horrorF = c => s => { const m = horrorM(s, c), T = [];
  const arms = [[arm(14, 50, Math.PI * 1.1, 1.35, -.06, .36, 13), true, 3], [arm(50, 50, -Math.PI * .1, 1.35, .06, -.36, 13), true, 3],
    [arm(16, 56, Math.PI * .97, 1.5, -.02, .34, 13), false, 3.6], [arm(48, 56, Math.PI * .03, 1.5, .02, -.34, 13), false, 3.6],
    [arm(24, 57.4, Math.PI * .86, 1.5, .04, .3, 12), false, 3.2], [arm(40, 57.4, Math.PI * .14, 1.5, -.04, -.3, 12), false, 3.2]];
  for (const [p, far, r] of arms) { tube(s, p, r, .55, far ? m.tentF : m.tent); if (!far) T.push([p, r]); }
  relight(s, m.tent, 30, 50, 22, 8, { max: 3 });
  mound(s, m.flesh, 32, 19, 22, 58); relight(s, m.flesh, 26, 28, 24, 24, { max: 3 });
  ridges(s, m.flesh, [8, 18, 56, 58]);
  s.ell(32, 45, 9.6, 8.6, m.lip); s.ell(32, 45.6, 7.6, 6.8, m.maw, { flat: 2 });
  s.outline();
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; stroke(s, 32 + Math.cos(a) * 7.6, 45.6 + Math.sin(a) * 6.8, 32 + Math.cos(a) * 5.5, 45.6 + Math.sin(a) * 4.9, c.tooth, .4); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2; stroke(s, 32 + Math.cos(a) * 4.4, 45.6 + Math.sin(a) * 3.9, 32 + Math.cos(a) * 3.2, 45.6 + Math.sin(a) * 2.9, mix(c.tooth, '#8a6a6a', .3), .3); }
  for (const [x, y, r, l] of [[32, 27, 3.6, 0], [22.6, 30.4, 2.6, .5], [41.6, 30, 2.8, -.5], [16, 39, 1.6, .5], [48, 39, 1.8, -.5], [26.6, 22.6, 1.4, 0], [38, 22.4, 1.3, 0], [19.4, 34.6, 1, .5], [44.6, 34.6, .9, -.5], [14, 47, 1, 0], [50, 47.4, .8, 0]]) eyeball(s, x, y, r, c.eye, l);
  for (const [p, r] of T) suckers(s, p, c.sucker, r); };
const horrorS = c => s => { const m = horrorM(s, c), T = [];
  const arms = [[arm(36, 54, -Math.PI * .02, 1.9, .03, -.34, 13), true, 3], [arm(12, 54, Math.PI * 1.02, 1.6, -.03, .34, 12), true, 3],
    [arm(38, 57.4, Math.PI * .02, 1.9, .01, -.32, 12), false, 3.6], [arm(16, 57.4, Math.PI * .98, 1.6, -.01, .34, 12), false, 3.4],
    [arm(44, 55, -Math.PI * .16, 1.6, -.03, -.3, 11), false, 3.2]];
  for (const [p, far, r] of arms) { tube(s, p, r, .55, far ? m.tentF : m.tent); if (!far) T.push([p, r]); }
  relight(s, m.tent, 34, 46, 22, 10, { max: 3 });
  mound(s, m.flesh, 27, 19, 20, 58); relight(s, m.flesh, 22, 28, 22, 24, { max: 3 });
  ridges(s, m.flesh, [6, 18, 48, 58]);
  /* the sucker mouth on the front face, seen from the side: a cone of ringed teeth */
  s.ell(45.4, 44.6, 3.8, 8.4, m.lip); s.ell(46.4, 44.6, 2.4, 6.6, m.maw, { flat: 2 });
  s.outline();
  for (let i = 0; i < 9; i++) { const y = 38.8 + i * 1.45, w = Math.sqrt(Math.max(0, 1 - ((y - 44.6) / 6.6) ** 2)); stroke(s, 46.4 - 2.2 * w, y, 46.4 - .6 * w, y + .3, c.tooth, .35); stroke(s, 46.4 + 2.2 * w, y, 46.4 + .8 * w, y + .3, c.tooth, .3); }
  for (const [x, y, r, l] of [[34, 25.6, 3.4, .5], [24, 24.6, 2.4, .5], [30, 33.4, 2.8, .5], [15.6, 33.6, 1.6, .5], [20, 43.6, 1.8, .5], [40.4, 31, 1.2, .5], [30, 20.6, 1.2, .5], [12, 45, 1, .5]]) eyeball(s, x, y, r, c.eye, l);
  for (const [p, r] of T) suckers(s, p, c.sucker, r); };

/* ================================ STORM ELEMENTAL ================================ */
/* a thundercloud that decided to walk: billowing shoulders and a head of cloud, two hard slits of light for eyes, a
   bright core crackling in the chest, fists balled with lightning and, below, a twisting funnel narrowing to the
   ground (docs/anatomy/humanoids.md, storm_elemental): a small head on the anvil of the shoulders, and lightning that
   forks downward, each branch thinner than the channel it leaves */
const STORM = { cloud: '#a8c8e8', dark: '#6a8ab0', core: '#8ad0ff', bolt: '#ffe880', eye: '#e8fbff' };
const stormM = (s, c) => mats(s, { cloud: [c.cloud, { cool: '#1a2a5a', hi: .4, gl: .75 }], arm: [c.cloud, { cool: '#1a2a5a', hi: .4, gl: .75 }], under: [c.dark, { hi: .35 }], head: [mix(c.cloud, c.dark, .3), { hi: .4, gl: .7 }],
  funnel: [mix(c.dark, '#3a4a6a', .3), { hi: .4 }], fist: [mix(c.core, '#ffffff', .2), { hi: .5, gl: .9 }] });
const billow = (s, m, pts, under) => { for (const [x, y, r] of pts) s.ell(x, y, r, r * .82, m); if (under) for (const [x, y, r] of pts) if (r > 3) s.ell(x + .5, y + r * .5, r * .78, r * .32, under); };
const funnel = (s, m, x0, y0, x1, y1, w0, w1, lean) => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t + Math.sin(t * 5) * lean, w = w0 + (w1 - w0) * t; pts.push([x - w, y0 + (y1 - y0) * t]); pts.unshift([x + w, y0 + (y1 - y0) * t]); }
  s.poly(pts, m); relight(s, m, x0 - 3, y0, w0 + 2, (y1 - y0) * .8, { max: 3 });
  paint(s, m, m, 1, (px, py) => { const t = (py - y0) / (y1 - y0), x = x0 + (x1 - x0) * t + Math.sin(t * 5) * lean; return Math.abs(((py - (px - x) * .45) % 3.4) - 1.7) < .3; }, [Math.min(x0, x1) - w0 - 4, y0, Math.max(x0, x1) + w0 + 4, y1]); };
/* forked lightning: a main channel stepping down from (x0, y0) to (x1, y1), thinning as it goes, with thinner branches
   splitting off downward at some of its bends (each branch forks again once at most) */
const fork = (s, x0, y0, x1, y1, k, c, seed, w = .6, depth = 0) => { let px = x0, py = y0; for (let i = 1; i <= k; i++) { const t = i / k, nx = x0 + (x1 - x0) * t + (i < k ? (hash(i, seed) - .5) * 4 : 0), ny = y0 + (y1 - y0) * t + (i < k ? (hash(seed, i) - .5) * 1.6 : 0), ww = w * (1 - (i - 1) / k * .55);
  stroke(s, px, py, nx, ny, c, ww); stroke(s, px, py, nx, ny, mix(c, '#ffffff', .7), ww * .45);
  if (i < k && depth < 2 && hash(i * 7, seed + depth) < .7) { const d = hash(seed, i * 3) < .5 ? -1 : 1, L = (y1 - y0) * (1 - t) * .55; fork(s, nx, ny, nx + d * L * .6, ny + L, 2, c, seed * 3 + i, ww * .55, depth + 1); }
  px = nx; py = ny; } };
const stormF = c => s => { const m = stormM(s, c);
  funnel(s, m.funnel, 32, 40, 32, 59.6, 9, 1.6, 2);
  for (const d of [-1, 1]) { billow(s, m.arm, [[32 + d * 15, 28, 5], [32 + d * 18, 34, 4.4], [32 + d * 18.6, 40, 3.6]]); s.ell(32 + d * 18.6, 44.6, 3.4, 3.2, m.fist); }
  relight(s, m.arm, 28, 24, 20, 14, { max: 3 }); relight(s, m.fist, 32, 42, 22, 4);
  billow(s, m.cloud, [[32, 36, 9], [24, 31, 7], [40, 31, 7], [27, 24, 6], [37, 24, 6], [32, 40, 7]], m.under); relight(s, m.cloud, 28, 24, 16, 14);
  billow(s, m.head, [[32, 14.6, 5.2], [28.4, 17, 3.6], [35.6, 17, 3.6], [32, 11, 3.4]]); relight(s, m.head, 30, 10, 8, 8);
  s.outline();
  stroke(s, 28.2, 16, 30.8, 17, c.eye, .6); stroke(s, 35.8, 16, 33.2, 17, c.eye, .6); stroke(s, 28.2, 16, 30.8, 17, WHITE, .25); stroke(s, 35.8, 16, 33.2, 17, WHITE, .25);
  glow(s, 32, 32, c.core, 2.6, 2.6); bolt(s, 32, 30, 25, 26, 3, c.bolt, 3, .4); bolt(s, 32, 33, 39, 38, 3, c.bolt, 5, .4);
  fork(s, 13.4, 46.4, 10, 59, 4, c.bolt, 7); fork(s, 50.6, 46.4, 54, 59, 4, c.bolt, 9);
  for (const d of [-1, 1]) for (const k of [-1, 1]) stroke(s, 32 + d * 18.6, 44.6, 32 + d * (18.6 + 3.4) + k * .6, 44.6 + k * 2.6, c.bolt, .3);
  specks(s, [8, 4, 56, 30], 6, [WHITE, c.core], 61, .4); };
const stormS = c => s => { const m = stormM(s, c);
  funnel(s, m.funnel, 30, 40, 24, 59.6, 8.4, 1.6, -2);
  billow(s, m.arm, [[24, 29, 4.6], [22, 35, 3.8], [21.4, 40, 3.2]]); s.ell(21.4, 44.2, 3, 2.8, m.fist);
  billow(s, m.cloud, [[30, 34, 9.4], [22, 30, 6.4], [37, 29, 6.6], [32, 24, 6.4], [28, 40, 6.6]], m.under); relight(s, m.cloud, 28, 24, 16, 14);
  billow(s, m.head, [[37, 15.4, 5], [33, 17, 3.8], [40.6, 17.8, 3.2], [36.4, 11.6, 3]]); relight(s, m.head, 35, 11, 8, 8);
  billow(s, m.arm, [[38, 28, 5], [41, 34, 4.4], [41.6, 40, 3.6]]); s.ell(41.6, 44.6, 3.4, 3.2, m.fist);
  relight(s, m.arm, 32, 24, 20, 14, { max: 3 }); relight(s, m.fist, 40, 32, 18, 6);
  s.outline();
  stroke(s, 38.8, 16.2, 41.8, 16.8, c.eye, .6); stroke(s, 38.8, 16.2, 41.8, 16.8, WHITE, .25);
  glow(s, 34, 32, c.core, 2.4, 2.6); bolt(s, 34, 31, 28, 26, 3, c.bolt, 11, .4);
  fork(s, 41.6, 46.4, 45.4, 59, 4, c.bolt, 13); fork(s, 21.4, 46, 18, 59, 4, c.bolt, 15);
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
/* each tower dresses its floors in its own livery (the tower boss's colours, the liveries batch 3 used; Mucklefen's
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
