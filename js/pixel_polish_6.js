/* Idlewick pixel art: polished batch 6 (docs/creature-polish.md): Mythical beasts, the dragons and their tower floors, and the companions.
   Reserved and loaded already (index.html; scripts/package-game.py inlines it; tests/art-pixel.cjs and
   tests/creature-polish.cjs load it) so batches running in parallel never edit the same file: draw here with the
   polished kit (A.POLISH, js/pixel_polish.js), following the exemplars in js/pixel_polish_0.js, and register each
   subject with A.POLISH.own(id, front, side, o).

   The 29 other mythical beasts of Beastmastery (D.MYTHS; the griffin is the exemplar), the ember drake and the cloud
   wyvern with their two tower floors, and the companions of fable. Each is a creature of fable with its own anatomy and
   a signature from its lore (js/hunt_tiers_data.js, js/data2.js, js/beastmastery_data.js), so no two read alike: the
   thimblefox's thimble, the bellhare's bell and belladonna, the candletoad's candle and glowing throat, the tideglass
   skitter's sea-glass shell, the hearth hare's warm glow, the cockatrice's serpent tail, the prism kite's rainbow
   streamers, the wisp's lantern, the chimehorn's chimes, the glassback's black glass, the kelpie's weed mane, the moon
   hare's moonlight pouch, the selkie's comb and pearl, the hippogriff's eagle front on a horse, the mirelight stag's
   green antlers, the salamander's coal and cracks, the nimbus grazer's cloud fleece, the kirin's scales and coral
   antlers, the basilisk hatchling's eggshell cap and crown, the firebird's flame tail, the unicorn's mud and scowl, the
   phoenix chick's flame tuft, the sphinx cub's headdress, the thunderbird's lightning, the star stag's starry coat,
   the kraken calf's tentacles, the sun phoenix's halo, the celestial unicorn's gold horn and following stars, the
   eclipse roc's gold ring; the dragons by build (a four-legged drake, a two-legged wyvern on its wing-arms, a chubby
   wyrmling); and the companions by kind: an acorn-capped dryad, a pebble golem, a shadow cat, an inkling with its nib,
   a custard slime, a bramble imp with the Boar King's tusks, a sea sprite under a captain's hat, a chimera cub, a briar
   fae, a dusk sylph with a page and a honeycomb golem with its bee.

   Every view is on the 64 x 64 design source (feet on rows 58-59), the front facing us and the side a true profile
   facing right with one eye, far limbs in shadow. Hoverers are own(..., { flies: true }); the drake, the wyvern, the
   kraken calf and the eclipse roc keep their 64 x 64 views (A.BIG_VIEWS) as do the two floors. Tower floors
   (tw_emberfall_1, tw_skyreach_1) are the drake and the wyvern in their tower's livery, from the same drawing with the
   floor's palette (views written as pal => s => ...). Original pixel art drawn in code; texture from A.POLISH.hash,
   never Math.random. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
const { mats, fe, eye, stroke, soft, fur, bars, scallops, tube, relight, contact, grain, paint, swap, hash, wing } = K;
const mix = (a, b, t) => A.mix(a, b, t);
/* settled on the ground line (as js/pixel_polish_1.js): feet that stop a little above design row 61 are set down onto
   it, so the stage, the hunting and capture scenes and the pens stand every beast on the hero's ground line */
const settle = f => s => { f(s); const W = s.W, H = s.H; let low = -1; for (let i = 0; i < s.m.length; i++) if (s.m[i] != null && s.m[i] >= 0) low = Math.max(low, Math.floor(i / W));
  const dn = Math.ceil(62 * s.K) - 1 - low; if (!(dn > 0) || low < 0) return;
  for (let Y = H - 1; Y >= 0; Y--) for (let X = 0; X < W; X++) { const i = Y * W + X, j = (Y - dn) * W + X; s.m[i] = Y - dn >= 0 ? s.m[j] : null; s.l[i] = Y - dn >= 0 ? s.l[j] : 2; }
  const fx = new Map(); for (const [i, c] of s.fixed) { if (Math.floor(i / W) + dn < H) fx.set(i + dn * W, c); } s.fixed = fx; };
const OWNED = [];
/* pass 3: the profiles turned round. Each side view's lit pixels (light steps 2 and up; the outline, contact and
   occlusion shadows are kept) are lit again from one light at the top left with the normal of a rounded silhouette:
   the figure's distance from its own edge, raised as a quarter circle over o.round design px (3.6), so a body turns
   away at its edges, a leg or a tail reads as a cylinder and a head as a ball, in clean plane steps (chamfer distance,
   no gradients, nothing random) */
const roundLight = (s, R0 = 3.6) => { const W = s.W, H = s.H, f = W / 64, R = R0 * f, D = new Float32Array(W * H), BIG = 1e6, fixed = s.fixed || new Set();
  for (let i = 0; i < W * H; i++) D[i] = s.m[i] != null && s.m[i] >= 0 ? BIG : 0;
  const a = 1, b = 1.414;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!D[i]) continue; let v = D[i];
    if (x > 0) v = Math.min(v, D[i - 1] + a); else v = Math.min(v, a); if (y > 0) { v = Math.min(v, D[i - W] + a); if (x > 0) v = Math.min(v, D[i - W - 1] + b); if (x < W - 1) v = Math.min(v, D[i - W + 1] + b); } else v = Math.min(v, a); D[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!D[i]) continue; let v = D[i];
    if (x < W - 1) v = Math.min(v, D[i + 1] + a); else v = Math.min(v, a); if (y < H - 1) { v = Math.min(v, D[i + W] + a); if (x < W - 1) v = Math.min(v, D[i + W + 1] + b); if (x > 0) v = Math.min(v, D[i + W - 1] + b); } else v = Math.min(v, a); D[i] = v; }
  const z = i => { const h = Math.min(1, Math.max(0, (D[i] - .5) / R)); return Math.sqrt(1 - (1 - h) * (1 - h)) * R; };
  const out = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; out[i] = s.l[i]; if (!D[i] || !(s.l[i] >= 2) || fixed.has(i)) continue;
    const gx = (z(i + 1) - z(i - 1)) / 2, gy = (z(i + W) - z(i - W)) / 2; let nx = -gx, ny = -gy, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    let st = stepOf(nx * LT[0] + ny * LT[1] + nz * LT[2], { hi: .97 }); if (st === 1 && D[i] > 1.2) st = 2; /* a band of reflected light inside the shadow edge */
    out[i] = Math.max(1, Math.min(st, s.l[i] + 1)); }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (D[i] && s.l[i] >= 2 && !fixed.has(i)) s.l[i] = out[i]; } };
const rounded = (f, R) => s => { f(s); roundLight(s, R); return s; };
const own = (id, front, side, o = {}) => { if (o.round !== false) side = rounded(side, o.round); K.own(id, o.flies ? front : settle(front), o.flies ? side : settle(side), o); OWNED.push(id);
  /* the 64 x 64 views are finished here already (pixel_big_beasts.js would fine-finish an old floor again) */
  if (o.big) for (const v of ['front', 'side']) if (A.BIG_VIEWS[v][id]) A.BIG_VIEWS[v][id].fin = true; };

/* ---------- small parts ---------- */
const INK = '#1e1418', NOSE = '#1a1214', LINE = '#2a1a14', CLAW = '#e8dcc0', WHITE = '#ffffff';
/* a glowing mark: a coloured oval with a hot core (lights, glowing eyes, embers) */
const glow = (s, cx, cy, c, rx = .9, ry = 1.1) => { fe(s, cx, cy, rx, ry, c); fe(s, cx - rx * .25, cy - ry * .3, Math.max(.4, rx * .45), Math.max(.4, ry * .4), mix(c, WHITE, .7)); };
/* a four-point twinkle (stars, sparks, motes), fixed colour, drawn after the outline */
const twinkle = (s, x, y, c, r = 1.4) => { fe(s, x, y, .5, .5, c); stroke(s, x - r, y, x + r, y, c, .25); stroke(s, x, y - r, x, y + r, c, .25); };
const motes = (s, n, seed, c, box = [4, 4, 60, 40], c2 = WHITE) => { for (let i = 0; i < n; i++) { const x = box[0] + hash(i, seed) * (box[2] - box[0]), y = box[1] + hash(i, seed + 7) * (box[3] - box[1]);
  if (s.get(x, y) == null || s.get(x, y) < 0) fe(s, x, y, .45, .45, i % 2 ? c : c2); } };
/* a cloven hoof and its cleft */
const hoof = (s, m, x, y, r) => s.ell(x, y, r * 1.05, Math.max(1.1, r * .55), m);
const cleft = (s, x, y, r) => stroke(s, x, y - r * .4, x, y + r * .45, '#140c0c', .3);
/* legs in profile, facing right: a straight foreleg, a hindleg with the hock back; front legs as pillars */
const fore = (s, m, hm, x, y0, r, o = {}) => { const g = o.g || 58; tube(s, [[x, y0], [x + .6, y0 + (g - y0) * .55], [x + .3, g - 1]], r, r * (o.taper || .5), m);
  if (hm != null) hoof(s, hm, x + .6, g - .2, r * (o.hoof || .7)); return [x + .6, g - .2, r * (o.hoof || .7)]; };
const hind = (s, m, hm, x, y0, r, o = {}) => { const g = o.g || 58, L = g - y0, b = o.bend || 1;
  tube(s, [[x, y0], [x + 2.2 * b, y0 + L * .34], [x - 2.4 * b, y0 + L * .62], [x - 1.6 * b, g - 1]], r * 1.25, r * (o.taper || .5), m);
  if (hm != null) hoof(s, hm, x - 1 * b, g - .2, r * (o.hoof || .7)); return [x - 1 * b, g - .2, r * (o.hoof || .7)]; };
const pillar = (s, m, hm, x, y0, r, o = {}) => { const g = o.g || 58; tube(s, [[x, y0], [x + (o.lean || 0) * .5, y0 + (g - y0) * .55], [x + (o.lean || 0), g - 1]], r, r * (o.taper || .55), m);
  if (hm != null) hoof(s, hm, x + (o.lean || 0), g - .2, r * (o.hoof || .75)); return [x + (o.lean || 0), g - .2, r * (o.hoof || .75)]; };
/* tubes given relative to a base, mirrored by d (1 right, -1 left): antlers, horns, chimes, coral */
const branch = (s, m, bx, by, d, segs, r0 = 1.1, r1 = .5) => { for (const pts of segs) tube(s, pts.map(([x, y]) => [bx + d * x, by + y]), r0, r1, m); };
/* a paw's toes, drawn after the outline */
const toes = (s, x, y, n = 3, gap = 1.6, c = LINE) => { for (let i = 0; i < n; i++) { const tx = x + (i - (n - 1) / 2) * gap; stroke(s, tx, y - .6, tx, y + .6, c, .25); } };
/* a membrane wing (dragons, wyverns): a jointed arm, finger spars fanning out and the skin between them, scalloped
   along its trailing edge; d 1 out to the right, -1 to the left; o.fold folds it half shut */
const batWing = (s, m, x, y, d, sc = 1, o = {}) => { const P = (u, v) => [x + d * u * sc, y - v * sc], f = o.fold ? .55 : 1;
  const elbow = P(7, 9 * f + 3), wrist = P(15, 16 * f + 2), tips = [P(28, 20 * f + 2), P(27, 11 * f), P(22, 2 * f - 3), P(14, -5)], root = P(-1, -6);
  const skin = [P(0, 0), elbow, wrist, tips[0], P(25, 14 * f), tips[1], P(23, 6 * f - 1), tips[2], P(18, -2), tips[3], P(8, -6), root];
  s.poly(skin, m.skin); s.edges(m.skin); relight(s, m.skin, x + d * 8 * sc, y - 12 * sc, 16 * sc, 14 * sc, { max: 3 });
  tube(s, [P(0, 0), elbow, wrist], 1.6 * sc, 1.1 * sc, m.arm); for (const t of tips) tube(s, [wrist, t], .8 * sc, .45 * sc, m.arm);
  tube(s, [wrist, P(17, 18 * f + 4.5)], .9 * sc, .4 * sc, m.arm); };

/* ---------- modelled light (pass 3, owner 6 Dec 2026: "front on some animals need to look a little more 3d too using
   clever lighting") ---------- */
/* One light from the top left and a little toward the viewer. Each volume (head, muzzle, chest, haunch, each leg) is
   lit on its own as an ellipsoid or a cylinder with crisp planes, never one flat fill: the top plane a step up, a core
   shadow on the right and lower side, then a one-pixel band of reflected light one step up from it at the shadow-side
   rim so the form turns away instead of ending flat. Only pixels of the given materials inside the volume's own
   region change, so a body and its legs in one coat light separately. Occlusion (under a chin, inside an ear, where a
   leg meets the body, between the front legs) sinks pixels to the shadow step; a socket shades round an eye. */
const LT = (() => { const v = [-.55, -.64, .54], n = Math.hypot(...v); return v.map(c => c / n); })();
const stepOf = (dot, o) => { let st = dot > (o.hi || .93) ? 4 : dot > .56 ? 3 : dot > .12 ? 2 : 1; if (o.max) st = Math.min(st, o.max); if (o.min) st = Math.max(st, o.min); return st; };
const onOf = on => (Array.isArray(on) ? on : [on]);
/* an ellipsoid volume about (cx, cy) with radii (rx, ry): pixels of on within o.grow (1.12) of it */
const vol = (s, on, cx, cy, rx, ry, o = {}) => { const M = onOf(on), g = o.grow || 1.12, rim = o.rim == null ? 1.1 : o.rim, mn = Math.min(rx, ry);
  A.fineEach(s, cx - rx * g - 1, cy - ry * g - 1, cx + rx * g + 1, cy + ry * g + 1, (px, py, X, Y) => { const i = Y * s.W + X; if (!M.includes(s.m[i]) || !(s.l[i] > 0)) return;
    if (o.box && (px < o.box[0] || py < o.box[1] || px > o.box[2] || py > o.box[3])) return;
    let nx = (px - cx) / rx, ny = (py - cy) / ry; const d = Math.hypot(nx, ny); if (d > g) return; if (d > .985) { nx *= .985 / d; ny *= .985 / d; }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), dot = nx * LT[0] + ny * LT[1] + nz * LT[2]; let st = stepOf(dot, o);
    if (st === 1 && rim > 0 && (1 - Math.min(d, 1)) * mn < rim && nx * .55 + ny * .85 > .25) st = 2;
    if (o.far && st > 2) st--; s.l[i] = st; }); };
/* a limb, a neck or a horn: pixels of on within r (+ o.pad .7) of the polyline pts, lit as a tube round its spine (the
   normal from the nearest spine point, so a curved horn turns its lit edge with the curve). o.taper: the radius at the
   end as a share of r; o.root sinks the first o.root design px (where it meets the body) to shadow; o.tilt leans the
   normals up (a top plane); o.rings [gap, twist]: ring ridges across it, each a shadowed groove then a lit crest,
   slanted by twist so the rings spiral */
const cyl = (s, on, pts, r, o = {}) => { const M = onOf(on), pad = o.pad == null ? .7 : o.pad, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), R = r + pad, rim = o.rim == null ? .9 : o.rim;
  A.fineEach(s, Math.min(...xs) - R - 1, Math.min(...ys) - R - 1, Math.max(...xs) + R + 1, Math.max(...ys) + R + 1, (px, py, X, Y) => { const i = Y * s.W + X; if (!M.includes(s.m[i]) || !(s.l[i] > 0)) return;
    if (o.box && (px < o.box[0] || py < o.box[1] || px > o.box[2] || py > o.box[3])) return; if (o.keep && !o.keep(px, py)) return;
    let best = 1e9, qx = 0, qy = 0, along = 0, acc = 0, tx = 0, ty = 1;
    for (let k = 1; k < pts.length; k++) { const [ax, ay] = pts[k - 1], [bx, by] = pts[k], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (L * L))), cx = ax + dx * t, cy = ay + dy * t, dd = Math.hypot(px - cx, py - cy);
      if (dd < best) { best = dd; qx = cx; qy = cy; along = acc + t * L; tx = dx / L; ty = dy / L; } acc += L; }
    if (best > R) return; const rr = Math.max(.6, o.taper ? r * (1 - (along / acc) * (1 - o.taper)) : r);
    let nx = (px - qx) / rr, ny = (py - qy) / rr + (o.tilt || 0); const d = Math.hypot(nx, ny); if (d > .985) { nx *= .985 / d; ny *= .985 / d; }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), dot = nx * LT[0] + ny * LT[1] + nz * LT[2]; let st = stepOf(dot, o);
    if (st === 1 && rim > 0 && (1 - Math.min(1, best / rr)) * rr < rim && nx * .55 + ny * .85 > .2) st = 2;
    if (o.rings) { const [gap, tw] = o.rings, u = ((px - qx) * -ty + (py - qy) * tx) / rr, f = (((along + u * (tw || 0) * rr) / (gap * (o.taper ? .55 + .45 * rr / r : 1))) % 1 + 1) % 1;
      if (f < .26) st = Math.max(1, st - 1); else if (f < .44 && st < 4) st = Math.min(o.max || 4, st + 1); }
    if (o.root && along < o.root) st = Math.min(st, 1);
    if (o.far && st > 2) st--; s.l[i] = st; }); };
/* occlusion: pixels of on where f(px, py) sink to step lv (1 the shadow) */
const occ = (s, on, f, box, lv = 1) => { const M = onOf(on); A.fineEach(s, box[0], box[1], box[2], box[3], (px, py, X, Y) => { const i = Y * s.W + X; if (M.includes(s.m[i]) && s.l[i] > lv && f(px, py)) s.l[i] = lv; }); };
/* the cast shadow under a round mass (a head on its neck, a chin on the chest): a crescent d px deep below the ellipse */
const castUnder = (s, on, cx, cy, rx, ry, d = 1.8, lv = 1, w = .85) => occ(s, on, (px, py) => { const q = (px - cx) / (rx * w); if (Math.abs(q) >= 1) return false; const edge = cy + ry * Math.sqrt(Math.max(0, 1 - ((px - cx) / rx) ** 2)); return py > edge && py < edge + d * (1 - q * q * .6); }, [cx - rx, cy, cx + rx, cy + ry + d + 1], lv);
/* an eye socket: the brow's shadow over the eye and a little round it, on the face's material */
const socket = (s, on, x, y, rx = 1.8, ry = 1.7, lv = 1) => occ(s, on, (px, py) => { const nx = (px - x) / rx, ny = (py - y + ry * .2) / ry; return nx * nx + ny * ny <= 1 && py < y + ry * .35; }, [x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1], lv);
/* one step down where f(px, py) (texture over modelled light: a cap's scales, a pattern) */
const dim = (s, on, f, box) => { const M = onOf(on); A.fineEach(s, box[0], box[1], box[2], box[3], (px, py, X, Y) => { const i = Y * s.W + X; if (M.includes(s.m[i]) && s.l[i] > 1 && f(px, py)) s.l[i]--; }); };
/* a specular on the nearest point (a nose, a breast, a beak tip): the material's top step in a small oval */
const hot = (s, on, x, y, rx = .8, ry = .6) => { const M = onOf(on); A.fineEach(s, x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (px, py, X, Y) => { const i = Y * s.W + X; if (M.includes(s.m[i]) && s.l[i] > 0 && ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 <= 1) s.l[i] = 4; }); };

/* ================================ HARES OF FABLE ================================ */
/* a crouched hare seen face on (ears up, a round body on big hind feet) and in profile (the haunch, the long hind foot,
   the ears laid up and back), the head and ears at one height in both; o: coat, ear length (eL, smaller is longer), iris, and its signature drawn
   in o.sig(s, m, view, head) before the outline and o.mark(s, m, view, head) after it */
const hareMats = (s, o) => mats(s, { fur: [o.fur, { lo: .38 }], furD: mix(o.fur, '#2a1838', .3), belly: [o.belly, { lo: .3 }], ear: mix(o.fur, '#ffffff', .06), inner: o.inner || '#e0a8a8', tip: o.tip || mix(o.fur, '#2a1838', .3), tail: o.tail || '#f6f2ec', x1: o.x1 || '#c84040', x2: o.x2 || '#e8c050', x3: o.x3 || '#3a2a48', leaf: '#4a8a3a' });
const hareF = o => s => { const m = hareMats(s, o), hy = 33, eL = hy - (o.eL < 6 ? 27 : 23) + 1.4, Y = v => v + hy - 30;
  /* matched to the profile (owner, 12 Dec 2026): the head as low as the side's, the ears rising no higher than the
     side's ears laid up and back (seen from in front they are foreshortened) */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4, Y(24)], [32 + d * 5.4, Y(14) + (eL - o.eL) * .4], [32 + d * 5, eL]], 2.8, 2.2, m.ear); paint(s, m.ear, m.inner, 2, (x, y) => Math.abs(x - (32 + d * 5.1)) < 1.1 && y > eL + 2 && y < Y(21));
    if (o.tip) paint(s, m.ear, m.tip, 1, (x, y) => y < eL + 3.4); }
  s.ell(21.6, 57, 5.4, 2.6, m.fur); s.ell(42.4, 57, 5.4, 2.6, m.fur);
  s.ell(32, 46, 11.4, 11.4, m.fur); s.ell(23, 50, 5, 6.6, m.fur); s.ell(41, 50, 5, 6.6, m.fur); soft(s, m.fur, 29, 38, 15, 18);
  s.ell(32, 47.6, 6.4, 8, m.belly); relight(s, m.belly, 30, 44, 8, 9);
  tube(s, [[29, 50], [28.6, 57.6]], 2, 1.8, m.fur); tube(s, [[35, 50], [35.4, 57.6]], 2, 1.8, m.fur); contact(s, m.fur, m.belly, 1);
  s.ell(32, Y(30), 8.6, 7.6, m.fur); soft(s, m.fur, 30, Y(28), 10, 9, { min: 2 });
  s.ell(29.6, Y(34), 3, 2.4, m.belly); s.ell(34.4, Y(34), 3, 2.4, m.belly);
  /* modelled light: the round body, each haunch and big hind foot, the forelegs as cylinders, the head as a sphere with
     its muzzle pads coming at us; the ears set back and darker, the head's shadow across the chest */
  vol(s, m.fur, 32, 45.4, 11.4, 11.4, { max: 3, grow: 1.02 }); for (const d of [-1, 1]) { vol(s, m.fur, 32 + d * 9, 50.4, 5, 6.6, { grow: 1.05, max: 3 }); vol(s, m.fur, 32 + d * 10.4, 57, 5.4, 2.6, { grow: 1.1, box: [0, 55, 64, 64], max: 3 }); }
  occ(s, [m.fur, m.belly], (px, py) => Math.abs(px - 32) < 2.6 && py > 53.6, [28, 53, 36, 60]);
  vol(s, m.belly, 32, 46.4, 6.4, 8, { max: 3 });
  for (const [a, b] of [[29, 28.6], [35, 35.4]]) cyl(s, m.fur, [[a, 50], [b, 57.6]], 2, { pad: .3, box: [0, 49, 64, 64] });
  castUnder(s, [m.fur, m.belly], 32, Y(29.6), 8.6, 7.6, 2.2, 1, .7);
  vol(s, m.fur, 32, Y(29.4), 8.6, 7.6, { grow: 1.03, max: 3 });
  for (const d of [-1, 1]) { vol(s, m.belly, 32 + d * 2.4, Y(34), 3, 2.4, { grow: 1.2 }); cyl(s, m.ear, [[32 + d * 4, Y(24)], [32 + d * 5.4, Y(14) + (eL - o.eL) * .4], [32 + d * 5, eL]], 2.8, { far: true, pad: .3 }); socket(s, m.fur, 32 + d * 5.4, Y(28.6), 2, 1.9); }
  hot(s, m.belly, 30.4, Y(33.2), .7, .5); occ(s, m.ear, (px, py) => py > Y(22.4), [20, Y(22), 44, Y(25)]);
  fur(s, m.fur, 1, [20, Y(38), 44, 56], .7, 3);
  if (o.sig) o.sig(s, m, 'front', [32, hy]);
  s.outline();
  eye(s, 26.6, Y(28.6), { rx: 1.3, ry: 1.6, iris: o.iris }); eye(s, 37.4, Y(28.6), { rx: 1.3, ry: 1.6, iris: o.iris });
  fe(s, 32, Y(32.4), 1.4, .9, '#d08a8a'); stroke(s, 32, Y(33), 32, Y(34.4), '#5a4038', .3); stroke(s, 32, Y(34.4), 30.8, Y(35.2), '#5a4038', .3); stroke(s, 32, Y(34.4), 33.2, Y(35.2), '#5a4038', .3);
  for (const d of [-1, 1]) { stroke(s, 32 + d * 3.4, Y(33.4), 32 + d * 9, Y(32.4), '#ece4d8', .25); stroke(s, 32 + d * 3.4, Y(34.4), 32 + d * 8.6, Y(35.4), '#ece4d8', .25); }
  for (const x of [27.4, 29.6, 34.4, 36.6]) fe(s, x, 58.6, .4, .4, '#4a3a30');
  if (o.mark) o.mark(s, m, 'front', [32, hy]); };
const hareS = o => s => { const m = hareMats(s, o), lift = o.lift || 0, hx = 43, hy = 33, eT = o.eL < 6 ? 27 : 23;
  s.ell(15, 44 - lift, 3.6, 3.6, m.tail);
  tube(s, [[38, 46 - lift], [39, 52], [38.6, 57.6]], 1.8, 1.6, m.furD); s.ell(40, 58, 2.6, 1.4, m.furD);
  s.ell(28, 46 - lift, 13, 10.4, m.fur); s.ell(20.6, 49, 7.4, 8, m.fur); soft(s, m.fur, 26, 38 - lift, 15, 13);
  s.poly([[17, 54.6], [32, 56.8], [33, 59.6], [18, 59.6]], m.fur); relight(s, m.fur, 26, 40 - lift, 15, 14); contact(s, m.fur, m.furD, 1);
  s.poly([[24, 55], [40, 50], [44, 46], [42, 54], [30, 57]], m.belly); relight(s, m.belly, 30, 48, 10, 8);
  tube(s, [[42, 44 - lift], [43, 52], [43.6, 57.6]], 2, 1.8, m.fur); s.ell(45, 58.2, 2.8, 1.5, m.fur);
  fur(s, m.fur, 1, [12, 36 - lift, 40, 56], .7, 3);
  tube(s, [[hx - 4, hy - 4], [hx - 9, hy - 14], [hx - 13, hy - eT + 1]], 2.6, 2, m.furD); paint(s, m.furD, m.inner, 2, (x, y) => y > hy - eT + 4 && y < hy - 6 && x > hx - 12 && x < hx - 5);
  tube(s, [[hx - 2, hy - 4], [hx - 5, hy - 14], [hx - 6.6, hy - eT]], 2.6, 2, m.ear); if (o.tip) paint(s, m.ear, m.tip, 1, (x, y) => y < hy - eT + 3.4);
  s.ell(hx, hy, 7, 6.4, m.fur); s.ell(hx + 5, hy + 2.6, 4, 3.6, m.fur); soft(s, m.fur, hx - 1, hy - 2, 9, 8, { min: 2 }); s.ell(hx + 5.6, hy + 4, 2.6, 2, m.belly);
  if (o.sig) o.sig(s, m, 'side', [hx, hy]);
  s.outline();
  eye(s, hx + 1.6, hy - 1.4, { rx: 1.3, ry: 1.6, iris: o.iris, look: .3 });
  fe(s, hx + 8.6, hy + 1.6, .9, .9, '#d08a8a'); stroke(s, hx + 6, hy + 3, hx + 12, hy + 1.6, '#ece4d8', .25); stroke(s, hx + 6, hy + 3.8, hx + 11.6, hy + 4.6, '#ece4d8', .25);
  if (o.mark) o.mark(s, m, 'side', [hx, hy]); };
/* the bellhare: dusky lilac, a red ribbon with a brass bell under its chin, a sprig of belladonna behind one ear */
const BELLHARE = { fur: '#8a7aa0', belly: '#d8d0e0', eL: 6, iris: '#7a3a8a', inner: '#d8a0b8',
  sig: (s, m, v, [x, y]) => { const bx = v === 'front' ? x : x + 1, by = v === 'front' ? y + 7.4 : y + 6.6;
    if (v === 'front') { s.poly([[x - 6.6, y + 5], [x + 6.6, y + 5], [x + 5.6, y + 6.8], [x - 5.6, y + 6.8]], m.x1); } else s.poly([[x - 5, y + 3], [x + 2.4, y + 5.4], [x + 2, y + 7], [x - 5.4, y + 5]], m.x1);
    s.ell(bx, by + 1.6, 2.4, 2.4, m.x2); relight(s, m.x2, bx - 1, by + .6, 3, 3);
    const lx = v === 'front' ? x + 7 : x - 7, ly = v === 'front' ? y - 6 : y - 9;
    for (const [a, b] of [[-2, -2], [2, -3], [0, -4.6]]) s.ell(lx + a, ly + b, 1.8, 1, m.leaf); },
  mark: (s, m, v, [x, y]) => { const bx = v === 'front' ? x : x + 1, by = (v === 'front' ? y + 7.4 : y + 6.6) + 1.6; stroke(s, bx - 1.6, by + .6, bx + 1.6, by + .6, '#7a5a1a', .3); fe(s, bx, by + 1.4, .55, .55, '#3a2a10');
    const lx = v === 'front' ? x + 7 : x - 7, ly = v === 'front' ? y - 6 : y - 9; for (const [a, b] of [[-.6, -.6], [1, .8], [-1.6, 1]]) { fe(s, lx + a, ly + b, .95, .95, '#2a1a34'); fe(s, lx + a - .3, ly + b - .35, .35, .35, '#8a6aa8'); } } };
/* the hearth hare: warm ginger, a cream breast that glows like a banked fire and two curls of warm air off its back */
const HEARTH_HARE = { fur: '#d88a48', belly: '#f8dca8', eL: 5, iris: '#c86a20', tip: '#8a4a20', x1: '#ff9a3a', x2: '#ffe0a0',
  sig: (s, m, v, [x, y]) => { if (v === 'front') paint(s, m.belly, m.belly, 4, (px, py) => Math.hypot(px - 32, py - 46) < 3.2 && hash(Math.round(px), Math.round(py)) < .7);
    else paint(s, m.belly, m.belly, 4, (px, py) => px > 34 && hash(Math.round(px), Math.round(py)) < .5); },
  mark: (s, m, v, [x, y]) => { const pts = v === 'front' ? [[20, 34], [44, 36]] : [[22, 30], [32, 28]];
    for (const [a, b] of pts) { stroke(s, a, b, a - 1.2, b - 2.4, '#ffd8a0', .3); stroke(s, a - 1.2, b - 2.4, a + .2, b - 4.8, '#ffd8a0', .3); stroke(s, a + .2, b - 4.8, a - .6, b - 6.6, '#fff0d0', .3); }
    for (const [a, b] of v === 'front' ? [[18, 50], [46, 48], [24, 42]] : [[12, 50], [38, 40]]) fe(s, a, b, .45, .45, '#ffb050'); } };
/* the moon hare: moon-pale and long-eared, a faint glow round it, a little pouch at its breast with the crescent of
   moonlight it carries peeking out */
const MOON_HARE = { fur: '#e4e2f0', belly: '#ffffff', eL: 3, iris: '#5a6ab8', inner: '#e8c0d0', tip: '#b8b8d8', x1: '#b8a888', x2: '#fff4c0',
  sig: (s, m, v, [x, y]) => { const px = v === 'front' ? 32 : 39, py = v === 'front' ? 46 : 47; s.ell(px, py, 3.6, 3.2, m.x1); relight(s, m.x1, px - 1.4, py - 1.4, 4, 4); s.ell(px, py - 2.6, 3.6, 1, m.x1, { flat: 1 }); },
  mark: (s, m, v, [x, y]) => { const px = v === 'front' ? 32 : 39, py = v === 'front' ? 46 : 47; fe(s, px + .4, py - 3.6, 2.2, 1.6, '#fff4c0'); fe(s, px + 1.3, py - 4.1, 1.6, 1.3, '#d8d0ec');
    glow(s, px - .9, py - 3.4, '#fff8d8', .5, .5);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, r = 25 + hash(i, 3) * 4, gx = 32 + Math.cos(a) * r * .9, gy = 36 + Math.sin(a) * r * .8; if (gy < 58 && gx > 2 && gx < 62 && gy > 2) fe(s, gx, gy, .4, .4, i % 3 ? '#c8d8ff' : WHITE); } } };

/* ================================ THIMBLEFOX ================================ */
/* a fox no bigger than a teapot: russet and white, wearing a brass thimble for a hat with a button in its mouth, its
   brush streaming behind; standing on its four socked legs in both views */
const tfMats = s => mats(s, { fur: ['#d8743a', { lo: .38 }], furD: '#9a4a1e', white: ['#f6f0e4', { lo: .3 }], sock: '#3a2620', ear: '#3a2620', thim: ['#d8b048', { hi: .4, gl: .75 }], btn: '#5a8ab8' });
const tfF = s => { const m = tfMats(s), Y = v => v + 1.6;
  /* matched to the profile (owner, 12 Dec 2026): standing square on four socked legs as it stands in profile, the far
     hind legs a little apart behind the forelegs, the brush streaming back and showing past the right flank, the head
     and thimble at the side's height */
  tube(s, [[38, 45], [44, 42], [48, 36.6]], 4.2, 4.6, m.fur); tube(s, [[47.4, 38], [49, 33.2]], 3.6, 2.4, m.white);
  for (const x of [25, 39]) { tube(s, [[x, 47], [x, 57.4]], 1.8, 1.6, m.furD); tube(s, [[x, 52.4], [x, 57.4]], 1.6, 1.5, m.sock); s.ell(x, 58, 2.2, 1.2, m.sock); }
  s.ell(32, 43.4, 9.6, 6.8, m.fur); s.ell(32, 40, 7.4, 6, m.fur); soft(s, m.fur, 30, 39, 11, 10);
  s.poly([[27.4, 38], [36.6, 38], [35, 49], [29, 49]], m.white); relight(s, m.white, 30, 42, 7, 8);
  tube(s, [[28.6, 45], [28.4, 57.6]], 2, 1.9, m.sock); tube(s, [[35.4, 45], [35.6, 57.6]], 2, 1.9, m.sock); s.ell(28.2, 58.2, 2.5, 1.4, m.sock); s.ell(35.8, 58.2, 2.5, 1.4, m.sock);
  fur(s, m.fur, 1, [22, 38, 42, 50], .7, 3);
  s.poly([[21, Y(30)], [21, Y(16)], [28.4, Y(25)]], m.fur); s.poly([[43, Y(30)], [43, Y(16)], [35.6, Y(25)]], m.fur); s.poly([[22.6, Y(27)], [22.6, Y(19)], [26.6, Y(25)]], m.ear); s.poly([[41.4, Y(27)], [41.4, Y(19)], [37.4, Y(25)]], m.ear);
  s.ell(32, Y(30), 10.4, 8.2, m.fur); soft(s, m.fur, 30, Y(27), 11, 10, { min: 2 });
  s.poly([[22, Y(31)], [27, Y(35)], [32, Y(40)], [37, Y(35)], [42, Y(31)], [39, Y(38)], [32, Y(42)], [25, Y(38)]], m.white); relight(s, m.white, 30, Y(35), 8, 6);
  s.poly([[29, Y(33)], [35, Y(33)], [32, Y(40)]], m.fur); relight(s, m.fur, 30, Y(27), 10, 10, { min: 2 });
  /* the thimble, tipped back on its head */
  s.poly([[26.6, Y(23.4)], [37.4, Y(23.4)], [36, Y(14)], [34, Y(12.4)], [30, Y(12.4)], [28, Y(14)]], m.thim); s.edges(m.thim); relight(s, m.thim, 29, Y(15), 6, 8);
  s.ell(32, Y(23.6), 6.2, 1.6, m.thim, { flat: 3 });
  s.ell(32, Y(41.6), 2.4, 2.2, m.btn);
  /* modelled light: the brush behind, the chest and barrel, the far legs in shadow, the white bib as a rounded chest,
     the socks as cylinders, the head a sphere with the snout coming at us and its shadow under the chin; the thimble a
     lit cylinder */
  cyl(s, m.fur, [[38, 45], [44, 42], [48, 36.6]], 4.2, { pad: .3, far: true, box: [41, 0, 64, 64] }); cyl(s, m.white, [[47.4, 38], [49, 33.2]], 3.6, { taper: .65, far: true });
  vol(s, m.fur, 32, 42.4, 9.6, 7.6, { max: 3, grow: 1.04 });
  vol(s, m.white, 32, 43.4, 4.8, 6.4, { max: 3 });
  for (const x of [28.5, 35.5]) cyl(s, m.sock, [[x, 45], [x, 57.6]], 2, { pad: .3 });
  occ(s, [m.furD, m.sock], () => true, [22, 45, 42, 51]);
  castUnder(s, [m.white, m.fur], 32, Y(34), 9.6, 7.8, 1.8, 1, .6);
  vol(s, m.fur, 32, Y(29.6), 10.4, 8.2, { grow: 1.02, max: 3, box: [0, Y(20), 64, Y(34)] }); vol(s, m.white, 32, Y(35.4), 9.4, 5.6, { max: 3 }); cyl(s, m.fur, [[32, Y(32.6)], [32, Y(39.4)]], 2.6, { box: [28, Y(32.6), 36, Y(41)], tilt: -.2, max: 3 }); hot(s, m.fur, 31.4, Y(37.6), .5, .45);
  for (const d of [-1, 1]) socket(s, m.fur, 32 + d * 4.4, Y(29.6), 1.8, 1.7);
  cyl(s, m.thim, [[32, Y(23.4)], [32, Y(13)]], 5, { pad: .3, tilt: -.1 }); s.ell(32, Y(23.6), 6.2, 1.6, m.thim, { flat: 3 });
  s.outline();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) fe(s, 29.4 + c * 1.8 + (r % 2) * .9, Y(15) + r * 2, .35, .35, '#8a6a20');
  fe(s, 32, Y(39.4), 1.2, .85, NOSE); eye(s, 27.6, Y(29.6), { rx: 1.1, ry: 1.3, iris: '#e0a030' }); eye(s, 36.4, Y(29.6), { rx: 1.1, ry: 1.3, iris: '#e0a030' });
  fe(s, 31.2, Y(41.2), .35, .35, '#e8f0ff'); fe(s, 32.8, Y(41.2), .35, .35, '#e8f0ff'); fe(s, 31.2, Y(42.4), .35, .35, '#e8f0ff'); fe(s, 32.8, Y(42.4), .35, .35, '#e8f0ff'); };
const tfS = s => { const m = tfMats(s);
  tube(s, [[18, 42], [9, 40], [4, 33]], 4.4, 5, m.fur); tube(s, [[6.4, 35.4], [2.8, 29.6]], 4, 2.8, m.white); relight(s, m.fur, 12, 34, 10, 8);
  tube(s, [[23, 46], [22, 52], [22.6, 57.6]], 1.8, 1.4, m.sock); tube(s, [[39, 47], [40, 52], [39.4, 57.6]], 1.7, 1.4, m.sock);
  s.ell(30, 43, 12, 6.6, m.fur); s.ell(21, 45, 6, 7, m.fur); soft(s, m.fur, 28, 39, 14, 9);
  s.poly([[30, 48], [43, 46], [45, 40], [39, 50], [30, 50]], m.white);
  tube(s, [[18, 48], [19, 53], [17.6, 57.6]], 2, 1.6, m.furD); tube(s, [[17.6, 53], [17.6, 57.6]], 1.6, 1.5, m.sock);
  tube(s, [[43, 44], [44, 51], [44, 57.6]], 2, 1.6, m.sock); s.ell(45, 58.2, 2.4, 1.3, m.sock); s.ell(18.6, 58.2, 2.4, 1.3, m.sock); s.ell(40.4, 58.2, 2.2, 1.2, m.sock);
  fur(s, m.fur, 1, [16, 36, 44, 50], .6, 3);
  tube(s, [[41, 42], [45, 35]], 5.2, 4.6, m.fur);
  s.poly([[42.4, 28], [42, 15], [48.4, 25]], m.fur); s.poly([[43.6, 25.4], [43.4, 18], [46.6, 24.6]], m.ear);
  s.ell(47.6, 31.4, 7.2, 6, m.fur); s.poly([[51, 28.6], [59.6, 33], [59.2, 35.4], [51.6, 36.4]], m.fur); soft(s, m.fur, 46, 29, 9, 8, { min: 2 });
  s.poly([[46, 35], [52, 36.4], [59.2, 35.4], [55, 38], [48, 39]], m.white);
  s.poly([[41.6, 27.6], [51.4, 24.4], [48.8, 16.4], [46.6, 15.2], [43, 16.6], [41.6, 18.8]], m.thim); s.edges(m.thim); relight(s, m.thim, 44, 18, 6, 7);
  s.ell(57.6, 37.6, 2.2, 2, m.btn);
  s.outline();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) fe(s, 43.6 + c * 1.8 + (r % 2) * .9, 18.4 + r * 2, .35, .35, '#8a6a20');
  fe(s, 59.8, 33.8, 1, .9, NOSE); eye(s, 50.6, 30.4, { rx: 1.1, ry: 1.3, iris: '#e0a030', look: .3 }); fe(s, 57.2, 37.2, .35, .35, '#e8f0ff'); fe(s, 58.2, 38, .35, .35, '#e8f0ff'); };

/* ================================ CANDLETOAD ================================ */
/* a fat fen toad, warty and olive, squatting on splayed feet; a stub of candle burns on its crown and its throat glows
   like a lantern */
const ctMats = s => mats(s, { skin: ['#7a7a3a', { lo: .38 }], skinD: '#545428', belly: ['#d8c890', { lo: .3 }], throat: ['#e8a040', '#f0b850', '#ffd070', '#ffe8a8', '#fff8e0'], wax: ['#ece0c0', { lo: .3 }], wart: '#5a5a2a' });
const ctWarts = (s, m, box, seed) => paint(s, m.skin, m.skinD, 1, (px, py) => { const gx = Math.round(px / 3.4), gy = Math.round(py / 3); return hash(gx + seed, gy) < .4 && Math.hypot(px - gx * 3.4, py - gy * 3) < .9; }, box);
const ctF = s => { const m = ctMats(s);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 12, 50], [32 + d * 19, 54], [32 + d * 22, 58]], 3.4, 2.4, m.skinD); s.ell(32 + d * 23, 58.4, 4.4, 1.6, m.skinD); }
  s.ell(32, 46, 19, 12, m.skin); s.ell(32, 33, 14, 9, m.skin); soft(s, m.skin, 28, 36, 22, 18, { max: 3 });
  for (const d of [-1, 1]) s.ell(32 + d * 8.6, 27, 4.6, 4.2, m.skin); relight(s, m.skin, 28, 32, 20, 18, { max: 3 });
  s.ell(32, 47, 11, 9, m.belly); relight(s, m.belly, 30, 44, 10, 8);
  s.ell(32, 41.4, 7, 4.4, m.throat); relight(s, m.throat, 32, 41, 6, 4, { min: 2 });
  for (const d of [-1, 1]) { tube(s, [[32 + d * 11, 44], [32 + d * 10, 52], [32 + d * 9, 57.4]], 2.6, 2, m.skin); s.ell(32 + d * 9.4, 58, 3.4, 1.4, m.skin); }
  /* modelled light: the squat body and the broad head as two volumes, the eye bumps as domes casting a little shadow
     on the crown, the pale belly rounded, each foreleg a cylinder, the hind legs behind in shadow */
  vol(s, m.skin, 32, 45, 19, 12, { max: 3, grow: 1.02, box: [0, 38, 64, 64] }); vol(s, m.skin, 32, 33.6, 14.4, 9.4, { max: 3, grow: 1.04, box: [0, 22, 64, 40] });
  for (const d of [-1, 1]) { castUnder(s, m.skin, 32 + d * 8.6, 27, 4.6, 4.2, 1.2, 1, .7); vol(s, m.skin, 32 + d * 8.6, 26.6, 4.6, 4.2, { grow: 1.02 }); socket(s, m.skin, 32 + d * 8.6, 27, 2.4, 2.1);
    cyl(s, m.skin, [[32 + d * 11, 44], [32 + d * 10, 52], [32 + d * 9, 57.4]], 2.6, { pad: .3, box: [0, 47, 64, 64] }); cyl(s, m.skinD, [[32 + d * 12, 50], [32 + d * 19, 54], [32 + d * 22, 58]], 3.4, { far: true, taper: .7 }); }
  vol(s, m.belly, 32, 46.6, 11, 9, { max: 3 }); castUnder(s, m.belly, 32, 41.4, 7, 4.4, 1.4, 1, .8);
  ctWarts(s, m, [12, 26, 52, 54], 3);
  s.rect(29.4, 14, 5.2, 9, m.wax); s.ell(32, 23, 3.6, 1.2, m.wax); s.ell(31, 14.4, 2.8, 1, m.wax, { flat: 3 }); tube(s, [[29.6, 16], [29.2, 19]], .7, .5, m.wax);
  cyl(s, m.wax, [[32, 22.6], [32, 14.6]], 2.6, { pad: .3 }); occ(s, m.skin, (px, py) => Math.abs(px - 32) < 3.6 && py > 22.6 && py < 24.4, [28, 22, 36, 25]);
  s.outline();
  stroke(s, 32, 13.6, 32, 12, '#2a1a10', .3); fe(s, 32, 9.6, 1.5, 2.6, '#ffb040'); fe(s, 32, 10.2, .8, 1.6, '#fff0b0');
  for (const d of [-1, 1]) eye(s, 32 + d * 8.6, 27, { rx: 1.8, ry: 1.6, iris: '#e8a030', ink: '#2a1a10' });
  stroke(s, 22, 37, 32, 38.6, '#3a3418', .4); stroke(s, 42, 37, 32, 38.6, '#3a3418', .4);
  for (const x of [8, 10, 12, 52, 54, 56]) fe(s, x, 59, .4, .4, '#3a3a18');
  fe(s, 30, 40.4, 1.4, .8, '#fff8e0'); };
const ctS = s => { const m = ctMats(s);
  tube(s, [[22, 48], [14, 52], [10, 57]], 3.8, 2.4, m.skinD); s.ell(13, 58.4, 6, 1.6, m.skinD);
  s.ell(30, 45, 18, 12, m.skin); s.ell(42, 37, 11, 9, m.skin); s.ell(44, 30, 4.6, 4, m.skin); soft(s, m.skin, 30, 36, 22, 18, { max: 3 });
  s.poly([[24, 54], [44, 50], [52, 42], [51, 48], [40, 56], [26, 57]], m.belly); relight(s, m.belly, 40, 48, 10, 8);
  s.ell(48, 44, 5.4, 4.4, m.throat); relight(s, m.throat, 48, 44, 5, 4, { min: 2 });
  tube(s, [[24, 46], [19, 52], [22, 57]], 4.4, 3, m.skin); s.ell(24, 58, 5.4, 1.5, m.skin);
  tube(s, [[44, 46], [46, 52], [46, 57.4]], 2.4, 1.8, m.skin); s.ell(48, 58, 3.4, 1.4, m.skin); contact(s, m.skin, m.skinD, 1);
  ctWarts(s, m, [12, 28, 50, 52], 9);
  s.rect(37, 14, 5.2, 10, m.wax); s.ell(39.6, 24, 3.6, 1.2, m.wax); s.ell(38.6, 14.4, 2.8, 1, m.wax, { flat: 3 });
  s.outline();
  stroke(s, 39.6, 13.6, 39.6, 12, '#2a1a10', .3); fe(s, 39.4, 9.6, 1.5, 2.6, '#ffb040'); fe(s, 39.4, 10.2, .8, 1.6, '#fff0b0');
  eye(s, 45.6, 29.4, { rx: 1.8, ry: 1.6, iris: '#e8a030', ink: '#2a1a10', look: .4 });
  stroke(s, 41, 38, 53, 37.2, '#3a3418', .4); fe(s, 52.6, 33.4, .45, .35, '#2a2a10');
  fe(s, 47, 43, 1.4, .8, '#fff8e0'); };

/* ================================ TIDEGLASS SKITTER ================================ */
/* a skittering shore thing like a sea slater, its back a row of overlapping plates of frosted sea glass (green, blue,
   amber, each plate its own colour, frosted and glinting), a small head under the front plate with two black eyes, two
   little pincers, long feelers and many thin jointed legs; face on, the plates rise behind the head as nested arches */
const tgMats = s => mats(s, { g1: ['#6ac8a8', { hi: .45, gl: .8 }], g2: ['#6aa8d8', { hi: .45, gl: .8 }], g3: ['#c8a868', { hi: .45, gl: .8 }], g4: ['#a8d8c8', { hi: .45, gl: .85 }], body: '#4a5a6a', leg: '#5a6a78', legB: '#3e4a58', head: ['#5a6a7a', { hi: .35 }], claw: ['#6a7a8a', { hi: .4 }] });
/* frost on a glass plate: a few pixels a step lighter, scattered by the hash */
const tgFrost = (s, g, seed) => paint(s, g, g, 3, (px, py) => hash(Math.round(px * 1.3) + seed, Math.round(py * 1.4)) < .045);
/* a little pincer at (x, y) opening out to d (1 right, -1 left) */
const tgClaw = (s, m, x0, y0, x, y, d) => { tube(s, [[x0, y0], [x - d * 1.4, y + .6], [x, y]], .9, .8, m.claw);
  s.poly([[x - d * .6, y - 1.4], [x + d * 2.6, y - 2.4], [x + d * 2.2, y - .4], [x + d * .6, y + .2], [x + d * 2.4, y + 1], [x + d * 1.6, y + 2], [x - d * .8, y + 1.6]], m.claw); s.edges(m.claw); };
/* a half dome standing on the line y (the plates seen face on) */
const tgDome = (s, cx, y, rx, ry, m) => A.fineEach(s, cx - rx - 1, y - ry - 1, cx + rx + 1, y + 1, (px, py, X, Y) => { const nx = (px - cx) / rx, ny = (py - y) / ry; if (py <= y && nx * nx + ny * ny <= 1) s.sf(X, Y, m, 2); });
const tgF = s => { const m = tgMats(s), G = [m.g3, m.g2, m.g1, m.g4], B = 48.4;
  /* matched to the profile (owner, 12 Dec 2026): the same low slater, its plates rising no higher than the side's row,
     the body as wide as a slater is (half its length), the short jointed legs splayed out to each side, the head under
     the front plate with its pincers and the two feelers raised in a V */
  /* the legs, far pairs first: from under the plates out to a knee and down to a fine foot */
  for (let i = 3; i >= 0; i--) for (const d of [-1, 1]) { const x0 = 32 + d * (8.6 + i * 1.1), kx = 32 + d * (12.6 + i * 2.6), fx = 32 + d * (16.2 + i * 3.6), ky = 50.4 - i * .8;
    tube(s, [[x0, 50], [kx, ky], [fx, 58.4]], .8, .5, i % 2 ? m.legB : m.leg); }
  /* the plates, back to front: nested arches on the belly line, each lower and narrower than the one behind */
  const P = [[12.6, 9.8], [10.6, 8], [8.6, 6.2], [6.6, 4.4]];
  P.forEach(([rx, ry], i) => tgDome(s, 32, B, rx, ry, G[i]));
  /* the underside the plates sit on */
  s.ell(32, B + .8, 13, 2.4, m.body);
  P.forEach(([rx, ry], i) => { vol(s, G[i], 32, B, rx, ry * 1.04, { grow: 1.05, rim: 1.4, max: i === 3 ? 4 : 3 }); tgFrost(s, G[i], i * 13); });
  for (let i = 1; i < 4; i++) contact(s, G[i], G[i - 1], 1);
  /* the head under the front plate, the pincers and the feelers */
  for (const d of [-1, 1]) tube(s, [[32 + d * 2, 44], [32 + d * 5.4, 37.6], [32 + d * 9.6, 31]], .6, .4, d < 0 ? m.leg : m.legB);
  s.ell(32, 47, 5.4, 4, m.head); vol(s, m.head, 32, 47, 5.4, 4, { grow: 1.05 }); castUnder(s, [m.body], 32, B, 6.6, .2, 1, 1);
  tgClaw(s, m, 28.4, 49.4, 25.6, 51.6, -1); tgClaw(s, m, 35.6, 49.4, 38.4, 51.6, 1);
  contact(s, [m.head, m.claw], m.body, 0); contact(s, m.head, m.g4, 1);
  s.outline();
  /* each plate's glint up and to the left */
  P.forEach(([rx, ry], i) => { const a = 2.25, gx = 32 + Math.cos(a) * rx * .78, gy = B - Math.sin(a) * ry * .8; fe(s, gx, gy, .8, .45, WHITE); fe(s, gx + 1.8, gy - .7, .35, .3, '#e0f8f8'); });
  for (const d of [-1, 1]) eye(s, 32 + d * 2.6, 46.2, { rx: 1, ry: .9 }); };
const tgS = s => { const m = tgMats(s), G = [m.g1, m.g2, m.g3];
  for (let i = 0; i < 7; i++) tube(s, [[16 + i * 4.4, 50], [14 + i * 4.6, 55], [16 + i * 4.4, 58]], .9, .55, i % 2 ? m.legB : m.leg);
  tube(s, [[12, 49], [5, 51], [2, 54]], .7, .5, m.leg); tube(s, [[12, 50], [6, 54], [4, 57]], .7, .5, m.leg);
  s.ell(32, 47, 21, 5, m.body);
  for (let i = 0; i < 7; i++) { const x = 14 + i * 5.2, g = i === 6 ? m.g4 : G[i % 3], h = 8.4 - Math.abs(i - 3.2) * 1.1; s.poly([[x - 3.4, 48], [x - 2.6, 48 - h], [x + .4, 48 - h - 1.4], [x + 3.4, 48 - h + .4], [x + 3.4, 48]], g); }
  for (const g of [m.g1, m.g2, m.g3, m.g4]) { relight(s, g, 28, 38, 22, 12); tgFrost(s, g, 5); }
  s.ell(51.4, 46, 5, 4.4, m.head); relight(s, m.head, 50, 44, 5, 4);
  tgClaw(s, m, 52, 49, 56.4, 52.4, 1);
  tube(s, [[54, 43], [58, 36], [62, 33]], .6, .4, m.leg); tube(s, [[53, 43], [55, 35], [57, 30]], .6, .4, m.legB);
  s.outline();
  for (let i = 0; i < 7; i++) fe(s, 12.6 + i * 5.2, 49 - (8.4 - Math.abs(i - 3.2) * 1.1) + .2, .8, .45, WHITE);
  eye(s, 53.6, 44.4, { rx: 1, ry: .9 }); };

/* ================================ BIRDS OF FABLE ================================ */
/* shared: scaled shanks and three-toed feet with talons; a hooked or a straight beak; a flame (a teardrop tongue of fire
   in a three-colour ramp, its tip curling) */
const shank = (s, m, x, y0, y1) => { tube(s, [[x, y0], [x, y1]], 1.3, 1.1, m.leg); grain(s, m.leg, (gx, gy) => (gy % 2 ? 1 : null)); };
const feet = (s, x, y, c, d = 0) => { stroke(s, x, y, x - 3, y + 1.4, c, .5); stroke(s, x, y, x + 3, y + 1.4, c, .5); stroke(s, x, y, x + d * .6, y + 1.8, c, .5); };
const flame = (s, m, x, y, h, w, lean = 0) => { s.poly([[x - w, y], [x - w * .8, y - h * .4], [x + lean * .5, y - h * .75], [x + lean, y - h], [x + w * .3 + lean * .6, y - h * .55], [x + w, y - h * .2], [x + w * .9, y]], m); s.ell(x, y, w, w * .7, m); };
/* a spread wing seen from the front: long feathers fanned from the shoulder (x, y) outward (d 1 right, -1 left) at the
   given angles in degrees (up positive), the back ones first and darker, coverts over their roots */
const fan = (s, m, x, y, d, angs, len, r0 = 3, o = {}) => { angs.forEach((a, i) => { const r = a * Math.PI / 180, L = len * (o.taper ? 1 - i * o.taper : 1), ex = x + d * Math.cos(r) * L, ey = y - Math.sin(r) * L;
    tube(s, [[x, y], [x + d * Math.cos(r) * L * .55, y - Math.sin(r) * L * .55 - (o.curl || 0)], [ex, ey]], r0, r0 * .3, i % 2 ? m.primD : m.prim); });
  s.ell(x + d * len * .22, y - (o.cy || 0), len * .3, len * .22, m.covert); relight(s, m.covert, x + d * len * .1, y - 4, len * .35, len * .3, { max: 3 }); };
const FIRE = ['#a8281a', '#e0501e', '#ff8a2a', '#ffc850', '#fff4c0'];
const GOLD = ['#7a4a10', '#c88a20', '#f0c040', '#ffe080', '#fff8d0'];

/* the cockatrice: a cockerel's comb, wattles and bronze-green wings on a bird that ends in a serpent's tail, the snake's
   head curling up behind it; a sour yellow stare */
const ckMats = s => mats(s, { body: ['#c8a040', { lo: .38 }], breast: '#e0c070', wing: '#4a7a3a', prim: '#3a6a2e', primD: '#2e5a26', covert: '#6a9a4a', comb: ['#d83a2a', { hi: .3 }], beak: ['#e8b030', { hi: .4 }], leg: '#d8a030', tail: ['#5a8a3a', { lo: .38 }], belly: '#c8d890' });
const ckF = s => { const m = ckMats(s);
  tube(s, [[38, 46], [49, 45.4], [54.4, 39], [52, 31.6], [46, 29.4]], 3.6, 2.2, m.tail); bars(s, m.tail, m.belly, 3, .3, 1, 3, .7, [36, 26, 60, 50]); s.ell(44.6, 28.4, 3.4, 2.6, m.tail); /* the serpent's head at its profile's height (12 Dec 2026) */
  shank(s, m, 27, 50, 57.6); shank(s, m, 37, 50, 57.6);
  s.ell(32, 42, 12, 11, m.body); soft(s, m.body, 30, 38, 13, 13);
  s.ell(32, 44, 7, 7, m.breast); relight(s, m.breast, 30, 41, 7, 7);
  for (const d of [-1, 1]) s.ell(32 + d * 10.6, 43, 4.2, 8, m.wing); relight(s, m.wing, 28, 38, 16, 12, { max: 3 });
  scallops(s, m.wing, m.covert, 3, [17, 36, 47, 52], 3.6, 3.2, 1.2, .4);
  tube(s, [[32, 32], [32, 24]], 4.6, 3.6, m.body); s.ell(32, 19, 6, 6.2, m.body); soft(s, m.body, 30, 17, 8, 8, { min: 2 });
  for (let i = 0; i < 4; i++) s.ell(28.6 + i * 2.4, 12.4 - (i % 2) * 1.2, 1.7, 2.4, m.comb);
  s.ell(30.4, 26, 1.6, 2.4, m.comb); s.ell(33.6, 26, 1.6, 2.4, m.comb);
  s.poly([[30.2, 21.4], [33.8, 21.4], [32, 25]], m.beak); s.edges(m.beak);
  /* modelled light: the round body with the breast swelling toward us, the folded wings either side turning away, the
     neck a cylinder in the head's shadow, the head a sphere, the beak's ridge lit, the snake tail behind */
  cyl(s, m.tail, [[38, 46], [49, 45.4], [54.4, 39], [52, 31.6], [46, 29.4]], 3.6, { taper: .6, far: true, pad: .3 });
  vol(s, m.body, 32, 41.4, 12, 11, { max: 3, grow: 1.02, box: [0, 31, 64, 64] }); vol(s, m.breast, 32, 43.4, 7, 7, { max: 4 });
  for (const d of [-1, 1]) vol(s, m.wing, 32 + d * 10.6, 43, 4.2, 8, { grow: 1.05, max: 3 });
  cyl(s, m.body, [[32, 33], [32, 24]], 4.4, { box: [0, 24, 64, 33], pad: .2 }); castUnder(s, m.body, 32, 19, 6, 6.2, 1.6, 1, .7);
  vol(s, m.body, 32, 18.8, 6, 6.2, { grow: 1.03, max: 3, box: [0, 0, 64, 24.6] }); vol(s, m.beak, 32, 22.6, 1.8, 2.2, { grow: 1.3 });
  for (const d of [-1, 1]) socket(s, m.body, 32 + d * 3.2, 18.6, 1.6, 1.5);
  s.outline();
  feet(s, 27, 58.4, '#8a5a10', -1); feet(s, 37, 58.4, '#8a5a10', 1);
  eye(s, 28.8, 18.6, { rx: .9, ry: 1, iris: '#f0e040' }); eye(s, 35.2, 18.6, { rx: .9, ry: 1, iris: '#f0e040' });
  stroke(s, 27, 16.8, 30.2, 17.6, '#5a2a10', .4); stroke(s, 37, 16.8, 33.8, 17.6, '#5a2a10', .4);
  fe(s, 46, 28, .5, .5, INK); stroke(s, 43, 29.8, 41, 30.4, '#d83a2a', .25); };
const ckS = s => { const m = ckMats(s);
  tube(s, [[20, 42], [10, 46], [5, 40], [7, 32], [12, 29]], 3.8, 2.2, m.tail); bars(s, m.tail, m.belly, 3, 1, .2, 3, .7, [2, 26, 22, 50]); s.ell(13.4, 28.4, 3.4, 2.4, m.tail);
  shank(s, m, 30, 48, 57.6); shank(s, m, 37, 48, 57.6);
  s.ell(31, 41, 12.4, 9, m.body); s.ell(40, 37, 6, 7, m.body); soft(s, m.body, 30, 36, 14, 11);
  s.ell(41, 42, 5, 5.4, m.breast); relight(s, m.breast, 40, 40, 6, 6);
  s.poly([[20, 36], [30, 34], [38, 38], [37, 46], [28, 48], [20, 44]], m.wing); s.edges(m.wing); relight(s, m.wing, 26, 36, 12, 10, { max: 3 });
  scallops(s, m.wing, m.covert, 3, [20, 35, 38, 48], 3.6, 3.2, 1.2, .4);
  tube(s, [[40, 33], [43, 25], [44, 21]], 4.2, 3.4, m.body); s.ell(45, 17.6, 5.4, 5.4, m.body); soft(s, m.body, 44, 16, 7, 7, { min: 2 });
  for (let i = 0; i < 4; i++) s.ell(41 + i * 2.4, 11.4 - (i % 2) * 1.2, 1.6, 2.4, m.comb);
  s.ell(49.6, 23.6, 1.7, 2.6, m.comb);
  s.poly([[49.4, 15.6], [55, 18], [49.6, 20.4]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 30, 58.4, '#8a5a10', 1); feet(s, 37, 58.4, '#8a5a10', 1);
  eye(s, 47, 16.6, { rx: .9, ry: 1, iris: '#f0e040', look: .3 }); stroke(s, 45, 14.6, 48.6, 15.4, '#5a2a10', .4);
  fe(s, 14.6, 27.6, .5, .5, INK); stroke(s, 16.4, 29, 18.6, 29.6, '#d83a2a', .25); };

/* the prism kite: a thin bright bird on long pointed wings, its forked tail streaming ribbons that split the light into
   a rainbow; it hangs in the air */
const RAINBOW = ['#e85a5a', '#f0a040', '#f0e060', '#6ad070', '#5aa8e8', '#9a7ae0'];
const pkMats = s => mats(s, { body: ['#f0f0fa', { lo: .32, cool: '#6a6aa8' }], wing: ['#d8e8f8', { lo: .3, cool: '#5a6aa8' }], wingD: '#a8b8d8', beak: '#f0c060', r0: RAINBOW[0], r1: RAINBOW[1], r2: RAINBOW[2], r3: RAINBOW[3], r4: RAINBOW[4], r5: RAINBOW[5] });
const pkRibbons = (s, m, pts) => { const R = [m.r0, m.r1, m.r2, m.r3, m.r4, m.r5]; pts.forEach((p, i) => tube(s, p, .9, .5, R[i % 6])); };
const pkF = s => { const m = pkMats(s);
  pkRibbons(s, m, [[[30, 44], [27, 50], [29, 56], [26, 62]], [[31, 44], [30, 51], [32, 57], [31, 62]], [[33, 44], [34, 51], [32, 57], [33, 62]], [[34, 44], [37, 50], [35, 56], [38, 62]]]);
  for (const d of [-1, 1]) { s.poly([[32 + d * 3, 28], [32 + d * 30, 20], [32 + d * 29, 24], [32 + d * 6, 36]], m.wing); s.poly([[32 + d * 10, 30], [32 + d * 28, 23], [32 + d * 22, 27]], m.wingD); }
  relight(s, m.wing, 26, 22, 30, 12, { max: 3 });
  s.ell(32, 34, 4.6, 10, m.body); s.ell(32, 23, 4.6, 4.6, m.body); soft(s, m.body, 31, 26, 6, 12);
  s.poly([[30.6, 25], [33.4, 25], [32, 29]], m.beak);
  /* modelled light: a slim body, the head a sphere over it, its shadow on the breast; each wing a plane bright along its
     leading edge and dimmer to the trailing one */
  vol(s, m.body, 32, 34, 4.6, 10, { grow: 1.04, box: [0, 27, 64, 64] }); castUnder(s, m.body, 32, 23, 4.6, 4.6, 1.4, 1, .8); vol(s, m.body, 32, 23, 4.6, 4.6, { grow: 1.04, max: 3, box: [0, 0, 64, 27.2] });
  for (const d of [-1, 1]) occ(s, m.wing, (px, py) => py > 28 + Math.abs(px - 32) * -.27 + 4.6, [0, 20, 64, 40], 2);
  s.outline();
  eye(s, 30, 22.6, { rx: .8, ry: .9 }); eye(s, 34, 22.6, { rx: .8, ry: .9 });
  RAINBOW.forEach((c, i) => { stroke(s, 8 + i * 1.6, 22.4 + i * .5, 10 + i * 1.6, 23.6 + i * .5, c, .3); stroke(s, 56 - i * 1.6, 22.4 + i * .5, 54 - i * 1.6, 23.6 + i * .5, c, .3); });
  twinkle(s, 12, 14, '#fff8c0'); twinkle(s, 52, 12, '#c8f0ff'); };
const pkS = s => { const m = pkMats(s);
  pkRibbons(s, m, [[[20, 32], [12, 36], [6, 33], [1, 37]], [[20, 33], [13, 39], [7, 38], [2, 42]], [[21, 34], [14, 42], [9, 43], [4, 47]], [[21, 35], [16, 44], [12, 47], [8, 52]]]);
  s.poly([[30, 30], [16, 12], [21, 13], [36, 29]], m.wingD);
  s.ell(32, 32, 12, 3.6, m.body); s.ell(44, 29.6, 4.4, 4, m.body); soft(s, m.body, 32, 30, 13, 5);
  s.poly([[29, 31], [44, 34], [22, 50], [20, 47]], m.wing); s.edges(m.wing); relight(s, m.wing, 30, 34, 10, 10, { max: 3 });
  s.poly([[47.6, 28.4], [53, 30], [47.6, 31.2]], m.beak);
  s.outline();
  eye(s, 45.4, 28.6, { rx: .8, ry: .9, look: .2 });
  RAINBOW.forEach((c, i) => stroke(s, 30 - i * 1.4, 37 + i * 1.6, 26 - i * 1.4, 42 + i * 1.6, c, .3));
  twinkle(s, 54, 16, '#fff8c0'); twinkle(s, 10, 20, '#c8f0ff'); };

/* the firebird: a long-necked bird of red and gold flame, a crest of three flames, folded gold wings and a tail of long
   flame plumes, each ending in an eye of gold */
const fbMats = s => mats(s, { body: ['#c83a2a', { hi: .35 }], breast: '#e86a3a', wing: '#d89a2a', prim: '#c87a1a', primD: '#a85a14', covert: '#f0c050', fire: FIRE, gold: GOLD, beak: '#f0d070', leg: '#8a5a2a' });
const fbPlumes = (s, m, pts) => { for (const p of pts) { tube(s, p, 1.8, .9, m.fire); const [ex, ey] = p[p.length - 1]; s.ell(ex, ey, 2.4, 2.4, m.gold); } };
const fbF = s => { const m = fbMats(s);
  fbPlumes(s, m, [[[30, 46], [22, 50], [14, 48], [8, 42]], [[34, 46], [42, 50], [50, 48], [56, 42]], [[31, 48], [26, 54], [20, 56]], [[33, 48], [38, 54], [44, 56]]]);
  shank(s, m, 28, 50, 57.6); shank(s, m, 36, 50, 57.6);
  s.ell(32, 41, 10, 10.4, m.body); soft(s, m.body, 30, 37, 12, 12);
  s.ell(32, 43, 6, 6.4, m.breast); relight(s, m.breast, 30, 41, 6, 6);
  for (const d of [-1, 1]) s.ell(32 + d * 9, 42, 3.6, 7.4, m.wing); relight(s, m.wing, 28, 38, 14, 12, { max: 3 }); scallops(s, m.wing, m.covert, 3, [19, 35, 45, 50], 3.4, 3, 1.1, .4);
  tube(s, [[32, 32], [32, 22]], 3.6, 2.8, m.body); s.ell(32, 18.6, 4.8, 4.8, m.body); soft(s, m.body, 31, 17, 6, 6, { min: 2 });
  flame(s, m.fire, 29, 14, 7, 1.4, -1.4); flame(s, m.fire, 32, 14, 9, 1.5, 0); flame(s, m.fire, 35, 14, 7, 1.4, 1.4);
  s.poly([[30.6, 20], [33.4, 20], [32, 23.4]], m.beak);
  /* modelled light: body, breast toward us, the folded wings turning away, the neck in the head's shadow, the head */
  vol(s, m.body, 32, 41, 10, 10.4, { max: 3, grow: 1.02, box: [0, 31, 64, 64] }); vol(s, m.breast, 32, 42.6, 6, 6.4, { max: 4 });
  for (const d of [-1, 1]) vol(s, m.wing, 32 + d * 9, 42, 3.6, 7.4, { grow: 1.05, max: 3 });
  cyl(s, m.body, [[32, 32], [32, 22]], 3.6, { box: [0, 22.4, 64, 32], pad: .2 }); castUnder(s, m.body, 32, 18.6, 4.8, 4.8, 1.4, 1, .7);
  vol(s, m.body, 32, 18.4, 4.8, 4.8, { grow: 1.03, max: 3, box: [0, 0, 64, 23.4] }); hot(s, m.beak, 31.6, 20.8, .5, .4);
  for (const d of [-1, 1]) socket(s, m.body, 32 + d * 2.2, 18, 1.3, 1.3);
  s.outline();
  feet(s, 28, 58.4, '#5a3a1a', -1); feet(s, 36, 58.4, '#5a3a1a', 1);
  eye(s, 29.8, 18, { rx: .8, ry: .9, iris: '#f0c040' }); eye(s, 34.2, 18, { rx: .8, ry: .9, iris: '#f0c040' });
  for (const [x, y] of [[8, 42], [56, 42], [20, 56], [44, 56]]) fe(s, x, y, .9, .9, '#a8281a'); motes(s, 6, 5, '#ffc850', [4, 6, 60, 36], '#fff4c0'); };
const fbS = s => { const m = fbMats(s);
  fbPlumes(s, m, [[[22, 40], [12, 36], [6, 28], [6, 20]], [[22, 42], [12, 42], [5, 38]], [[23, 44], [14, 48], [8, 50]], [[24, 45], [18, 52], [14, 57]]]);
  shank(s, m, 31, 46, 57.6); shank(s, m, 37, 46, 57.6);
  s.ell(32, 40, 11, 7.6, m.body); soft(s, m.body, 30, 36, 13, 10);
  s.ell(40, 41, 4.4, 4.6, m.breast);
  s.poly([[22, 36], [32, 34], [39, 38], [36, 45], [26, 46]], m.wing); s.edges(m.wing); relight(s, m.wing, 28, 36, 10, 8, { max: 3 }); scallops(s, m.wing, m.covert, 3, [22, 35, 39, 46], 3.4, 3, 1.1, .4);
  tube(s, [[39, 35], [43, 26], [44, 19]], 3.6, 2.8, m.body); s.ell(45.4, 16.6, 4.6, 4.4, m.body); soft(s, m.body, 44, 15, 6, 6, { min: 2 });
  flame(s, m.fire, 42.6, 13, 7, 1.4, -3); flame(s, m.fire, 44.6, 12.6, 8, 1.4, -2); flame(s, m.fire, 46.6, 13, 6, 1.3, -1);
  s.poly([[49.2, 15.4], [54, 17.4], [49.2, 18.8]], m.beak);
  s.outline();
  feet(s, 31, 58.4, '#5a3a1a', 1); feet(s, 37, 58.4, '#5a3a1a', 1);
  eye(s, 47, 15.6, { rx: .8, ry: .9, iris: '#f0c040', look: .3 });
  for (const [x, y] of [[6, 20], [5, 38], [8, 50], [14, 57]]) fe(s, x, y, .9, .9, '#a8281a'); motes(s, 6, 9, '#ffc850', [20, 4, 62, 30], '#fff4c0'); };

/* the phoenix chick: a round fluffy chick of orange and gold with a little flame for a crest, stubby wings, embers
   rising off it; it keeps catching fire and getting better */
const phMats = s => mats(s, { down: ['#f09040', { lo: .36 }], breast: ['#ffd070', { lo: .3 }], wing: '#e86a2a', fire: FIRE, beak: '#ffe070', leg: '#c87a2a' });
const phF = s => { const m = phMats(s);
  shank(s, m, 28, 52, 57.6); shank(s, m, 36, 52, 57.6);
  s.ell(32, 41, 14, 14, m.down); soft(s, m.down, 29, 36, 16, 16);
  s.ell(32, 45, 8.6, 8.4, m.breast); relight(s, m.breast, 30, 43, 8, 8);
  for (const d of [-1, 1]) s.ell(32 + d * 13, 44, 3.4, 5.4, m.wing); relight(s, m.wing, 26, 40, 18, 10, { max: 3 });
  /* modelled light: one round ball of down, the breast swelling toward us, the stubby wings as little domes */
  vol(s, m.down, 32, 41, 14, 14, { max: 3, grow: 1.02 }); vol(s, m.breast, 32, 44.6, 8.6, 8.4, { max: 4 });
  for (const d of [-1, 1]) { vol(s, m.wing, 32 + d * 13, 44, 3.4, 5.4, { grow: 1.05, max: 3 }); socket(s, m.down, 32 + d * 4.6, 34, 2.2, 2.2); }
  castUnder(s, m.breast, 32, 38.6, 3, 2, 1.2, 1, .9);
  fur(s, m.down, 1, [18, 30, 46, 54], .9, 5); fur(s, m.breast, 2, [24, 38, 40, 52], .6, 7);
  flame(s, m.fire, 32, 28, 13, 3.4, 1.6); flame(s, m.fire, 28.4, 28.6, 7, 2, -2);
  s.poly([[30, 37], [34, 37], [32, 40.6]], m.beak); s.edges(m.beak); hot(s, m.beak, 31.4, 37.8, .6, .45);
  s.outline();
  feet(s, 28, 58.4, '#8a4a1a', -1); feet(s, 36, 58.4, '#8a4a1a', 1);
  eye(s, 27.4, 34, { rx: 1.4, ry: 1.7 }); eye(s, 36.6, 34, { rx: 1.4, ry: 1.7 }); fe(s, 25.4, 37.6, 1.2, .6, '#f86a5a'); fe(s, 38.6, 37.6, 1.2, .6, '#f86a5a');
  for (const [x, y] of [[16, 26], [48, 24], [44, 14], [20, 16]]) glow(s, x, y, '#ffb040', .5, .6); };
const phS = s => { const m = phMats(s);
  tube(s, [[20, 42], [14, 38], [12, 33]], 2.4, 1.4, m.wing);
  shank(s, m, 30, 52, 57.6); shank(s, m, 36, 52, 57.6);
  s.ell(31, 41, 14, 13, m.down); soft(s, m.down, 28, 36, 16, 15);
  s.ell(38, 46, 7, 7.4, m.breast); relight(s, m.breast, 36, 44, 7, 7);
  s.ell(26, 44, 6.4, 5, m.wing); relight(s, m.wing, 24, 42, 6, 5, { max: 3 });
  fur(s, m.down, 1, [17, 30, 44, 52], .9, 5);
  flame(s, m.fire, 33, 28.6, 13, 3.4, -1.6); flame(s, m.fire, 28.8, 29.4, 7, 2, -2); /* the tuft as tall as face on (12 Dec 2026) */
  s.poly([[43.6, 36.4], [48.6, 38], [43.6, 39.6]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 30, 58.4, '#8a4a1a', 1); feet(s, 36, 58.4, '#8a4a1a', 1);
  eye(s, 39.6, 34.4, { rx: 1.4, ry: 1.7, look: .3 }); fe(s, 41.4, 38.4, 1.1, .6, '#f86a5a');
  for (const [x, y] of [[12, 24], [46, 20], [40, 12], [20, 14]]) glow(s, x, y, '#ffb040', .5, .6); };

/* the thunderbird: a great storm eagle, slate-blue, its wings raised high and barred with lightning, a pale crest of
   rain-blue feathers and a heavy hooked beak; sparks in the air round it */
const tbMats = s => mats(s, { body: ['#3a4a7a', { hi: .35 }], head: ['#4a5a8a', { hi: .36 }], wing: '#2e3a66', prim: '#3a4a7a', primD: '#2a3460', covert: '#5a6a9a', crest: '#7ac8e8', beak: ['#f0e060', { hi: .4 }], leg: '#d8c050', bolt: '#fff070' });
const tbBolt = (s, pts) => { for (let i = 1; i < pts.length; i++) stroke(s, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#fff070', .55); for (let i = 1; i < pts.length; i++) stroke(s, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#ffffff', .2); };
const tbF = s => { const m = tbMats(s);
  wing(s, m, 24, 34, -1, .95); wing(s, m, 40, 34, 1, .95);
  s.poly([[26, 46], [38, 46], [42, 56], [32, 52], [22, 56]], m.wing);
  shank(s, m, 27, 50, 57.6); shank(s, m, 37, 50, 57.6);
  s.ell(32, 40, 10.6, 12, m.body); soft(s, m.body, 30, 36, 12, 14);
  scallops(s, m.body, m.covert, 3, [22, 32, 42, 50], 3.6, 3, 1.2, .4);
  s.ell(32, 23, 7.4, 7.4, m.head); soft(s, m.head, 30, 21, 9, 9, { min: 2 });
  for (const [x, y, a] of [[26, 18, -4], [29, 15, -2], [35, 15, 2], [38, 18, 4]]) tube(s, [[x, y + 2], [x + a, y - 4]], 1.4, .6, m.crest);
  s.poly([[28.6, 24], [35.4, 24], [34.4, 28], [32, 32.4], [29.6, 28]], m.beak); s.edges(m.beak);
  /* modelled light: the deep chest, the head's shadow on it, the head a sphere under its heavy brow, the hooked beak
     coming at us with its ridge lit */
  vol(s, m.body, 32, 40.4, 10.6, 12, { max: 3, grow: 1.02 }); castUnder(s, m.body, 32, 23, 7.4, 7.4, 2, 1, .75);
  vol(s, m.head, 32, 22.8, 7.4, 7.4, { grow: 1.03, max: 3 }); for (const d of [-1, 1]) socket(s, m.head, 32 + d * 3.6, 22, 2, 1.9);
  cyl(s, m.beak, [[32, 24], [32, 32]], 3.2, { taper: .3, tilt: -.1 }); hot(s, m.beak, 31.2, 26, .6, .6);
  s.outline();
  feet(s, 27, 58.4, '#2a2024', -1); feet(s, 37, 58.4, '#2a2024', 1);
  tbBolt(s, [[16, 12], [12, 18], [16, 20], [11, 27]]); tbBolt(s, [[48, 12], [52, 18], [48, 20], [53, 27]]);
  eye(s, 28.4, 22, { rx: 1, ry: 1.1, iris: '#f0e060', ink: '#1a1a30' }); eye(s, 35.6, 22, { rx: 1, ry: 1.1, iris: '#f0e060', ink: '#1a1a30' });
  stroke(s, 26, 19.6, 30.4, 20.8, '#1a2040', .5); stroke(s, 38, 19.6, 33.6, 20.8, '#1a2040', .5);
  for (const [x, y] of [[6, 40], [58, 42], [32, 4]]) twinkle(s, x, y, '#fff070'); };
const tbS = s => { const m = tbMats(s), far = { wing: '#1e284a', prim: '#2a3458', primD: '#222c4c', covert: '#3a4a7a' };
  wing(s, mats(s, far), 32, 30, -1, .86);
  tube(s, [[22, 42], [12, 46], [6, 50]], 4.4, 2, m.wing);
  shank(s, m, 31, 47, 57.6); shank(s, m, 38, 47, 57.6);
  s.ell(32, 40, 12, 8.4, m.body); s.ell(41, 36, 6.4, 7.6, m.body); soft(s, m.body, 30, 35, 14, 11);
  scallops(s, m.body, m.covert, 3, [34, 30, 48, 46], 3.6, 3, 1.2, .4);
  wing(s, m, 28, 33, -1, .9);
  s.ell(46, 22, 6.6, 6.4, m.head); soft(s, m.head, 44, 20, 8, 8, { min: 2 });
  for (const [x, y] of [[40, 17], [42, 14], [45, 13]]) tube(s, [[x + 1, y + 2], [x - 5, y - 3]], 1.3, .6, m.crest);
  s.poly([[50, 19.6], [55, 19.4], [58.4, 22], [59, 26], [57, 25.4], [55, 24.6], [50, 25]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 31, 58.4, '#2a2024', 1); feet(s, 38, 58.4, '#2a2024', 1);
  tbBolt(s, [[8, 8], [5, 14], [9, 16], [4, 24]]); tbBolt(s, [[24, 18], [21, 24], [25, 25], [21, 31]]);
  eye(s, 48.6, 21, { rx: 1, ry: 1.1, iris: '#f0e060', ink: '#1a1a30' }); stroke(s, 45.6, 18.6, 50.6, 19.6, '#1a2040', .5);
  twinkle(s, 58, 40, '#fff070'); twinkle(s, 60, 8, '#fff070'); };

/* the sun phoenix: a phoenix grown, hovering on wide wings of flame with a sun's halo behind its head and a long tail of
   fire; feathers gold at the heart and red at the tips */
const spMats = s => mats(s, { body: ['#ffb030', { hi: .4, gl: .75 }], wing: '#ff6a2a', prim: '#ff5a2a', primD: '#e0401e', covert: '#ffc850', fire: FIRE, halo: ['#f0b830', '#ffd860', '#ffe890', '#fff4c0', '#ffffff'], beak: '#fff0a0' });
const spF = s => { const m = spMats(s);
  s.ell(32, 18, 11, 11, m.halo, { flat: 2 }); s.ell(32, 18, 8.4, 8.4, m.halo, { flat: 3 });
  flame(s, m.fire, 32, 42, -19, 3.4, 0); flame(s, m.fire, 29, 42, -15, 2.6, -5); flame(s, m.fire, 35, 42, -15, 2.6, 5);
  for (const d of [-1, 1]) fan(s, m, 32 + d * 5, 31, d, [64, 52, 40, 28, 16, 4, -8, -20], 25, 3.4, { taper: .04 });
  scallops(s, m.covert, m.wing, 2, [12, 22, 52, 40], 3.4, 3, 1.1, .4);
  s.ell(32, 37, 6.6, 9.4, m.body); s.ell(32, 22.6, 5, 5, m.body); soft(s, m.body, 30, 28, 9, 14);
  flame(s, m.fire, 32, 18.6, 7, 1.6, 0);
  s.poly([[30.6, 24], [33.4, 24], [32, 27.4]], m.beak);
  vol(s, m.body, 32, 37, 6.6, 9.4, { grow: 1.03, box: [0, 27.4, 64, 64] }); castUnder(s, m.body, 32, 22.6, 5, 5, 1.4, 1, .8); vol(s, m.body, 32, 22.4, 5, 5, { grow: 1.04, max: 3, box: [0, 0, 64, 27.6] });
  s.outline();
  eye(s, 29.8, 22, { rx: .8, ry: .9, iris: '#c83a1a' }); eye(s, 34.2, 22, { rx: .8, ry: .9, iris: '#c83a1a' });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(s, 32 + Math.cos(a) * 12, 18 + Math.sin(a) * 12, 32 + Math.cos(a) * 14, 18 + Math.sin(a) * 14, '#ffe890', .3); } };
const spS = s => { const m = spMats(s), far = mats(s, { wing: '#c8401e', prim: '#c83a1a', primD: '#a82a14', covert: '#e09030' });
  s.ell(46, 18, 10, 10, m.halo, { flat: 2 }); s.ell(46, 18, 7.6, 7.6, m.halo, { flat: 3 });
  wing(s, far, 34, 28, -1, .82);
  flame(s, m.fire, 14, 40, 18, 2.6, -8); tube(s, [[24, 36], [14, 40], [6, 46], [2, 52]], 2.6, 1, m.fire); tube(s, [[24, 38], [16, 46], [10, 54]], 2.2, .9, m.fire);
  s.ell(32, 34, 11, 6.6, m.body); s.ell(42, 26, 5, 6, m.body); soft(s, m.body, 30, 30, 13, 9);
  wing(s, m, 30, 30, -1, .9);
  s.ell(46, 19, 4.8, 4.6, m.body); soft(s, m.body, 45, 17, 6, 6, { min: 2 }); flame(s, m.fire, 43, 15, 7, 1.5, -3);
  s.poly([[50, 18], [55, 19.6], [50, 21.4]], m.beak);
  s.outline();
  eye(s, 47.6, 18.2, { rx: .8, ry: .9, iris: '#c83a1a', look: .3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(s, 46 + Math.cos(a) * 11, 18 + Math.sin(a) * 11, 46 + Math.cos(a) * 13, 18 + Math.sin(a) * 13, '#ffe890', .3); } };

/* the eclipse roc: a black bird big enough to blot out the sun, wings mantled half open, a ring of gold round its head
   like the sun's edge in an eclipse and a gold ring round each eye; every candle gutters when it passes */
const ecMats = s => mats(s, { body: ['#2a2838', { hi: .3, cool: '#3a3a6a' }], head: ['#302e40', { hi: .32 }], wing: '#1e1c2a', prim: '#2a283a', primD: '#201e2e', covert: '#3a3850', ring: GOLD, beak: ['#c8a040', { hi: .4 }], leg: '#4a4658' });
const ecF = s => { const m = ecMats(s);
  s.ell(32, 18, 13, 13, m.ring, { flat: 3 }); s.ell(32, 18, 11, 11, m.body, { flat: 0 });
  /* matched to the profile (owner, 12 Dec 2026): the same half-raised pose, its left wing (our right) lifted high as the
     far wing is in profile, the right one folded along its flank, the long tail showing below between the legs */
  wing(s, mats(s, { wing: '#16141e', prim: '#1e1c28', primD: '#181620', covert: '#2a2838' }), 40, 31, 1, .84);
  s.poly([[26, 47], [38, 47], [41, 57], [32, 53.6], [23, 57]], m.wing); bars(s, m.wing, m.prim, 2, 1, 0, 3, .6, [22, 47, 42, 58]);
  shank(s, m, 27, 50, 57.6); shank(s, m, 37, 50, 57.6);
  s.ell(32, 40, 11, 13, m.body); soft(s, m.body, 29, 34, 13, 15); scallops(s, m.body, m.covert, 2, [22, 32, 42, 52], 3.8, 3.2, 1.2, .4);
  s.poly([[24.6, 31], [19.6, 36], [18.4, 46], [20, 52], [23, 54], [26.4, 49], [27, 38]], m.covert); s.edges(m.covert);
  for (let i = 0; i < 4; i++) tube(s, [[20 + i * 1.6, 48], [19.4 + i * 1.8, 55 - i * .6]], 1.5, .9, i % 2 ? m.prim : m.primD);
  scallops(s, m.covert, m.prim, 2, [18, 31, 28, 50], 3.4, 3, 1.1, .4); relight(s, m.covert, 21, 36, 6, 10, { max: 3 });
  s.ell(32, 20, 7.6, 7.6, m.head); soft(s, m.head, 30, 18, 9, 9, { min: 2 });
  s.poly([[29, 22], [35, 22], [34, 27], [32, 30], [30, 27]], m.beak); s.edges(m.beak);
  /* modelled light: the black breast still rounded (its light steps are kept low and cool), the head's shadow on it, the
     head a sphere, the beak's ridge catching the light */
  vol(s, m.body, 32, 40.4, 11, 13, { max: 3, grow: 1.02, box: [0, 27, 64, 64] }); castUnder(s, m.body, 32, 20, 7.6, 7.6, 2, 1, .75);
  vol(s, m.head, 32, 19.8, 7.6, 7.6, { grow: 1.03, max: 3 }); cyl(s, m.beak, [[32, 22], [32, 30]], 3, { taper: .3, tilt: -.1 }); hot(s, m.beak, 31.2, 24, .6, .6);
  s.outline();
  feet(s, 27, 58.4, '#c8a040', -1); feet(s, 37, 58.4, '#c8a040', 1);
  for (const d of [-1, 1]) { fe(s, 32 + d * 3.8, 19, 1.9, 1.9, '#f0c040'); eye(s, 32 + d * 3.8, 19, { rx: 1.1, ry: 1.1, ink: '#0e0c14', light: '#ffe890' }); }
  stroke(s, 32, 26, 32, 29, '#7a5a18', .3); };
const ecS = s => { const m = ecMats(s), far = mats(s, { wing: '#16141e', prim: '#1e1c28', primD: '#181620', covert: '#2a2838' });
  s.ell(44, 18, 12, 12, m.ring, { flat: 3 }); s.ell(44, 18, 10, 10, m.body, { flat: 0 });
  wing(s, far, 34, 28, -1, .8);
  tube(s, [[20, 40], [10, 46], [4, 52]], 5, 2, m.wing);
  shank(s, m, 31, 47, 57.6); shank(s, m, 38, 47, 57.6);
  s.ell(30, 40, 13, 9, m.body); s.ell(40, 34, 7, 8, m.body); soft(s, m.body, 28, 34, 15, 12);
  s.poly([[14, 34], [28, 30], [38, 36], [36, 46], [22, 50], [12, 46]], m.covert); s.edges(m.covert); relight(s, m.covert, 22, 34, 14, 10, { max: 3 });
  for (let i = 0; i < 5; i++) tube(s, [[16 + i * 3, 44], [8 + i * 3, 52 - i]], 1.8, 1, i % 2 ? m.prim : m.primD);
  scallops(s, m.covert, m.prim, 2, [12, 30, 38, 50], 3.6, 3, 1.2, .4);
  s.ell(46, 20, 6.4, 6.2, m.head); soft(s, m.head, 44, 18, 8, 8, { min: 2 });
  s.poly([[50, 18], [55, 18.6], [58, 21.4], [58, 25], [56, 24], [50, 23.4]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 31, 58.4, '#c8a040', 1); feet(s, 38, 58.4, '#c8a040', 1);
  fe(s, 48.4, 19, 1.9, 1.9, '#f0c040'); eye(s, 48.4, 19, { rx: 1.1, ry: 1.1, ink: '#0e0c14', light: '#ffe890' }); };

/* ================================ HOOFED BEASTS ================================ */
/* one hoofed body in two views: a horse (a heavy neck, a long head, a mane and a long tail), a stag or a kirin (a lighter
   neck, a shorter head, big ears, antlers), a goat (a short neck, a beard, horns); o.b the build, o.sig(s, m, v, head)
   before the outline (antlers, horns, extras), o.mark(s, m, v, head) after it */
const hqMats = (s, o) => mats(s, { coat: [o.coat, o.coatO || { lo: .38 }], neck: [o.neck || o.coat, o.coatO || { lo: .38 }], belly: o.belly || mix(o.coat, '#ffffff', .35), leg: o.leg || o.coat, legB: mix(o.leg || o.coat, '#1a1430', .35),
  hoof: o.hoof || '#3a2a26', mane: [o.mane || mix(o.coat, '#1a1430', .3), { lo: .4 }], muz: o.muz || mix(o.coat, '#ffffff', .2), inner: o.inner || '#d8a890', x1: o.x1 || '#f0e8c0', x2: o.x2 || '#7ae8c8', x3: o.x3 || '#4a8a5a' });
const hqSide = o => s => { const m = hqMats(s, o), b = o.b || 1, horse = o.kind === 'horse', goat = o.kind === 'goat';
  const by = goat ? 39 : 37, bx = 29, rx = 14 * b, ry = 7.6 * b, nx = goat ? 45 : 47, ny = horse ? 20 : goat ? 25 : 21, hx = nx + (horse ? 2 : 2.6), hy = ny - (horse ? 0 : 1.2);
  if (o.sig) o.sig(s, m, 'back', [hx, hy]);
  fore(s, m.legB, m.hoof, bx + rx * .72 + 2.4, by + 3, 2 * b); hind(s, m.legB, m.hoof, bx - rx * .6 + 2.8, by + 2, 2.1 * b);
  /* the tail behind the haunch */
  if (horse) tube(s, [[bx - rx + 1, by - 4], [bx - rx - 4, by + 2], [bx - rx - 4.6, by + 12], [bx - rx - 2.4, by + 16]], 2.8, 1.4, m.mane);
  else tube(s, [[bx - rx, by - 4], [bx - rx - 2.4, by - .6]], 1.6, 1, o.kind === 'kirin' ? m.mane : m.coat);
  s.ell(bx, by, rx, ry, m.coat); s.ell(bx + rx * .6, by - .8, rx * .48, ry * 1.08, m.coat); s.ell(bx - rx * .6, by - .6, rx * .48, ry * 1.06, m.coat);
  const tx = bx - rx * .62, fx = bx + rx * .72 - 1;
  tube(s, [[tx + .6, by - 1], [tx + 2.4 * b, by + ry * 1.05], [tx - 1.2 * b, by + ry + 4 * b]], 4.6 * b, 2.6 * b, m.coat);
  tube(s, [[fx, by - 1], [fx + .4, by + ry + 2.4]], 3.4 * b, 2.4 * b, m.coat);
  soft(s, m.coat, bx - 4, by - 7, rx + 9, ry + 9, { max: 3 });
  swap(s, m.coat, m.belly, (x, y) => y > by + ry * .52 && x > bx - rx * .7 && x < bx + rx * .75);
  if (o.body) o.body(s, m, 'side');
  /* the neck */
  tube(s, [[bx + rx * .55, by - 1], [nx - 1, ny + 5], [nx, ny]], (horse ? 5.4 : goat ? 4.6 : 4.2) * b, (horse ? 3.8 : 3) * b, m.neck);
  relight(s, m.neck, nx - 3, ny, 8, 13, { max: 3 }); contact(s, m.neck, m.coat, 1);
  if (horse) tube(s, [[bx + rx * .4, by - 4], [nx - 4, ny + 3], [nx - 1.6, ny - 3]], 2.6, 1.8, m.mane);
  /* near legs */
  const f1 = fore(s, m.leg, m.hoof, fx, by + ry - 1, 2.2 * b);
  tube(s, [[tx - 1.2 * b, by + ry + 3 * b], [tx - .8 * b, 57]], 2.1 * b, 1.3 * b, m.leg); hoof(s, m.hoof, tx - .3 * b, 57.8, 1.6 * b); const h1 = [tx - .3 * b, 57.8, 1.6 * b];
  relight(s, m.leg, bx - 8, by, 28, 24, { max: 3 }); contact(s, m.leg, m.coat, 1);
  /* the head: ears behind, skull, muzzle forward and down */
  const ear = goat ? [[hx - 2, hy - 1], [hx - 7, hy + 1.6], [hx - 2.6, hy + 1.4]] : [[hx - 1.4, hy - 1.4], [hx - 4.6, hy - 6.6], [hx - 3.6, hy - .2]];
  s.poly(ear, m.neck); s.edges(m.neck);
  if (horse) { s.ell(hx, hy, 4.4, 4, m.neck); tube(s, [[hx + 1, hy + .6], [hx + 6, hy + 3.6], [hx + 7.6, hy + 6]], 3.4, 2.8, m.neck); s.ell(hx + 7.4, hy + 6.2, 2.6, 2.4, m.muz); }
  else { s.ell(hx, hy, 4, 3.6, m.neck); tube(s, [[hx + 1, hy + .4], [hx + 5, hy + 2.6], [hx + 7, hy + 4.2]], 2.8, 1.8, m.neck); }
  relight(s, m.neck, hx - 2, hy - 2, 9, 9, { max: 4 });
  if (o.sig) o.sig(s, m, 'side', [hx, hy]);
  s.outline();
  for (const [x, y, r] of [f1, h1]) cleft(s, x + .2, y, r);
  if (horse) { fe(s, hx + 8.6, hy + 5.4, .7, .5, NOSE); stroke(s, hx + 6, hy + 7.8, hx + 9, hy + 7.6, LINE, .3); }
  else { fe(s, hx + 7.6, hy + 3.8, 1, .8, NOSE); stroke(s, hx + 5, hy + 5.6, hx + 7.6, hy + 5.2, LINE, .3); }
  eye(s, hx + 1.2, hy - .6, Object.assign({ rx: .9, ry: 1.1, look: .2 }, o.eye || {}));
  if (o.mark) o.mark(s, m, 'side', [hx, hy]); };
const hqFront = o => s => { const m = hqMats(s, o), b = o.b || 1, horse = o.kind === 'horse', goat = o.kind === 'goat', gx = 32, hy = horse ? 20 : goat ? 24 : 19; /* a horse's head at its profile's height (12 Dec 2026) */
  if (o.sig) o.sig(s, m, 'fback', [gx, hy]);
  if (horse) tube(s, [[gx + 9, 36], [gx + 12, 44], [gx + 11.6, 54]], 2.4, 1.4, m.mane);
  pillar(s, m.legB, m.hoof, 25, 40, 1.9 * b, { lean: -.4 }); pillar(s, m.legB, m.hoof, 39, 40, 1.9 * b, { lean: .4 });
  s.ell(gx, 39, 10.6 * b, 8.6 * b, m.coat); soft(s, m.coat, gx - 3, 35, 13, 11, { max: 3 });
  s.ell(gx, 43, 5, 3, m.belly, { flat: 1 });
  if (o.body) o.body(s, m, 'front');
  const f1 = pillar(s, m.leg, m.hoof, 27.4, 41, 2.3 * b, { lean: -.3 }), f2 = pillar(s, m.leg, m.hoof, 36.6, 41, 2.3 * b, { lean: .3 });
  relight(s, m.leg, 28, 42, 14, 18, { max: 3 }); contact(s, m.leg, m.coat, 1);
  tube(s, [[gx, 38], [gx, hy + 5]], (horse ? 5.4 : 4.6) * b, (horse ? 4.2 : 3.6) * b, m.neck);
  relight(s, m.neck, gx - 3, hy + 3, 8, 14, { max: 3 }); contact(s, m.neck, m.coat, 1);
  if (horse) { tube(s, [[gx + 3.4, hy + 2], [gx + 5, hy + 10], [gx + 4.6, hy + 18]], 2, 1.4, m.mane); }
  for (const d of [-1, 1]) { if (goat) tube(s, [[gx + d * 3.6, hy - .6], [gx + d * 9, hy + 1.6]], 1.8, 1, m.neck);
    else { tube(s, [[gx + d * 3, hy - 2], [gx + d * (horse ? 4.6 : 7.6), hy - (horse ? 6.4 : 5)]], 1.8, .9, m.neck); if (!horse) tube(s, [[gx + d * 4, hy - 2.4], [gx + d * 6.6, hy - 4.4]], .7, .45, m.inner); } }
  if (horse) { s.ell(gx, hy, 4.6, 4.2, m.neck); tube(s, [[gx, hy + 1], [gx, hy + 8.6]], 3.6, 3, m.neck); s.ell(gx, hy + 9, 3.2, 2.4, m.muz); }
  else { s.ell(gx, hy, 4.4, 4.2, m.neck); tube(s, [[gx, hy + 1], [gx, hy + 7.4]], 3.2, 2.2, m.neck); }
  relight(s, m.neck, gx - 2.5, hy - 2, 7, 10, { max: 4 });
  if (horse) s.poly([[gx - 3, hy - 3.6], [gx + 2.4, hy - 4.6], [gx + 1.4, hy + 1.6], [gx - 1.6, hy]], m.mane);
  /* modelled light: the chest (nearest, brightest) on the barrel behind it, each leg a cylinder (the far pair darker),
     the neck, the skull, the muzzle coming at us with the nose's specular, ears set back in shadow */
  if (!o.body) { vol(s, m.coat, gx, 38.4, 10.6 * b, 8.8 * b, { max: 3 }); hot(s, m.coat, gx - 3, 35.4, 1.6, 1); }
  occ(s, [m.coat, m.belly], (px, py) => Math.abs(px - gx) < 3.4 - (py - 44) * .2 && py > 44, [gx - 4, 44, gx + 4, 52]);
  for (const [x, l] of [[25, -.4], [39, .4]]) cyl(s, m.legB, [[x, 40], [x + l * .5, 49], [x + l, 57]], 1.9 * b, { far: true, root: 3 });
  for (const [x, l] of [[27.4, -.3], [36.6, .3]]) cyl(s, m.leg, [[x, 41], [x + l * .5, 49], [x + l, 57]], 2.3 * b, { taper: .6 });
  castUnder(s, m.leg, gx, 39, 10.6 * b, 8.6 * b, 1.6, 1, 1); /* the barrel's shadow across the tops of the forelegs */
  cyl(s, m.neck, [[gx, 38], [gx, hy + 5]], (horse ? 5.4 : 4.6) * b, { max: 3, pad: .4 });
  for (const d of [-1, 1]) if (goat) cyl(s, m.neck, [[gx + d * 3.6, hy - .6], [gx + d * 9, hy + 1.6]], 1.8, { far: true, pad: .3 });
    else cyl(s, m.neck, [[gx + d * 3, hy - 2], [gx + d * (horse ? 4.6 : 7.6), hy - (horse ? 6.4 : 5)]], 1.8, { far: true, pad: .3 });
  /* the face: a horse's long head is a cylinder from the brow to the muzzle, a stag's or a goat's a skull with a short
     muzzle; the nose end comes at us and takes the specular */
  if (horse) cyl(s, [m.neck], [[gx, hy - 4], [gx, hy + 8]], 4.2, { pad: .2, tilt: -.25, hi: .98 });
  else vol(s, m.neck, gx, hy - .4, 4.6, 4.4, { grow: 1.02, hi: .98 });
  vol(s, [m.neck, m.muz], gx, hy + (horse ? 8.4 : 6), horse ? 3.4 : 3, horse ? 2.6 : 2.6, { grow: 1.25, box: [0, hy + (horse ? 6 : 3), 64, 64] });
  hot(s, [m.neck, m.muz], gx - 1.2, hy + (horse ? 7.8 : 6), .6, .45);
  castUnder(s, m.neck, gx, hy + (horse ? 8.4 : 6), horse ? 3.4 : 3, horse ? 2.6 : 2.6, 2);
  for (const d of [-1, 1]) socket(s, m.neck, gx + d * 3.3, hy - .2, 1.7, 1.6);
  if (o.sig) o.sig(s, m, 'front', [gx, hy]);
  /* what grows from the brow (antlers, horns) shades the skull under it */
  if (o.sig) for (const x of horse ? [gx] : [gx - 2.8, gx + 2.8]) occ(s, m.neck, (px, py) => ((px - x) / 1.6) ** 2 + ((py - hy + 2.6) / 1.1) ** 2 <= 1, [x - 2, hy - 4, x + 2, hy - 1]);
  s.outline();
  for (const [x, y, r] of [f1, f2]) cleft(s, x, y, r);
  if (horse) { fe(s, gx - 1.6, hy + 9.6, .7, .55, NOSE); fe(s, gx + 1.6, hy + 9.6, .7, .55, NOSE); }
  else { fe(s, gx, hy + 8, 1.5, 1, NOSE); }
  for (const d of [-1, 1]) eye(s, gx + d * 3.3, hy - .2, Object.assign({ rx: .85, ry: 1.1 }, o.eye || {}));
  if (o.mark) o.mark(s, m, 'front', [gx, hy]); };
/* antlers: tines along a beam, mirrored by d; in profile the far beam is drawn first in shadow */
const antlerSet = (s, M, x, y, d, k) => {
  if (k === 'stag') branch(s, M, x, y, d, [[[0, 0], [2.4, -5], [4.6, -10], [5.6, -15], [4.6, -19]], [[.4, -1.6], [-.8, -4.4]], [[2.4, -5], [.4, -8]], [[4.6, -10], [2.4, -13]], [[5.6, -15], [8.6, -17.6]], [[5.4, -16], [3.6, -19.6]]]);
  if (k === 'coral') branch(s, M, x, y, d, [[[0, 0], [1.4, -4], [1, -8], [2.6, -12]], [[1.4, -4], [4.4, -6], [5, -9.4]], [[1, -8], [-1.4, -10.6]], [[4.4, -6], [7, -6.6]], [[2.6, -12], [4.6, -13.4]]], 1.2, .7);
  if (k === 'sideStag') branch(s, M, x, y, 1, [[[0, 0], [-2, -5], [-5, -10], [-6, -15], [-5, -19]], [[-.5, -1.5], [3.5, -3]], [[-2, -5], [1.6, -7.4]], [[-5, -10], [-2, -13]], [[-6, -15], [-9, -18]], [[-6, -16], [-3.4, -19]]]);
  if (k === 'sideCoral') branch(s, M, x, y, 1, [[[0, 0], [-1, -4], [-.4, -8], [-2, -12]], [[-1, -4], [-4.4, -6], [-5.4, -9.4]], [[-.4, -8], [2, -10.4]], [[-4.4, -6], [-7, -6]], [[-2, -12], [-4, -13.6]]], 1.2, .7); };
const antlers = (key, cM, glowC) => (s, m, v, [x, y]) => { const M = m[cM];
  if (v === 'front') { antlerSet(s, M, x - 2.6, y - 3, -1, key); antlerSet(s, M, x + 2.6, y - 3, 1, key); }
  if (v === 'side') { const D = mats(s, { d: mix(glowC || '#d8c49a', '#1a1430', .35) }).d; antlerSet(s, D, x + .8, y - 3.8, 1, 'side' + key[0].toUpperCase() + key.slice(1)); antlerSet(s, M, x - .6, y - 3.2, 1, 'side' + key[0].toUpperCase() + key.slice(1)); } };
/* a horn on the brow: a spiral cone */
const horn = (M, len = 11) => (s, m, v, [x, y]) => { const hx = v === 'front' ? x : x + 1.6, hy = v === 'front' ? y - 3.4 : y - 3.6, tx = v === 'front' ? x : x + 6, ty = hy - len;
  if (v !== 'front' && v !== 'side') return; s.poly([[hx - 1.5, hy], [tx, ty], [hx + 1.5, hy]], m[M]); s.edges(m[M]); relight(s, m[M], hx - 1, hy - len / 2, 3, len); };
const hornMark = (c, len = 11) => (s, m, v, [x, y]) => { const hx = v === 'front' ? x : x + 1.6, hy = v === 'front' ? y - 3.4 : y - 3.6, tx = v === 'front' ? x : x + 6;
  for (let i = 1; i < 4; i++) { const t = i / 4, px = hx + (tx - hx) * t, py = hy - len * t, w = 1.5 * (1 - t); stroke(s, px - w, py + .5, px + w, py - .5, c, .25); } };
const seq = (...fs) => (s, m, v, h) => { for (const f of fs) if (f) f(s, m, v, h); };
/* the mirelight stag: a bog-dark stag, its antlers glowing marsh green with drifting motes */
const MIRE = { kind: 'stag', b: 1, coat: '#4a5a3e', neck: '#3e4c34', belly: '#7a8a5a', leg: '#3a4630', x1: ['#3a8a4a', '#5ac85a', '#9af07a', '#d0ffb0', '#ffffff'], eye: { iris: '#9af07a', ink: '#1a2a14' },
  sig: antlers('stag', 'x1', '#5ac85a'), mark: (s, m, v) => { for (let i = 0; i < 6; i++) { const x = (v === 'front' ? 10 : 30) + hash(i, 41) * 34, y = 4 + hash(i, 43) * 16; glow(s, x, y, '#9af07a', .5, .5); } } };
/* the star stag: a night-blue stag with stars in its coat and pale antlers */
const STAR = { kind: 'stag', b: 1.02, coat: '#2a3058', neck: '#262a50', belly: '#3a4270', leg: '#22284a', x1: ['#c8c8e0', { lo: .3 }], eye: { iris: '#c8d8ff', ink: '#0e1028' },
  sig: antlers('stag', 'x1', '#c8c8e0'), mark: (s, m, v) => { for (let i = 0; i < 18; i++) { const x = 8 + hash(i, 51) * 48, y = 26 + hash(i, 53) * 26, g = s.get(x, y);
    if (g === m.coat || g === m.neck || g === m.leg) fe(s, x, y, .45, .45, i % 4 ? '#e8e8ff' : '#fff0a0'); } twinkle(s, v === 'front' ? 50 : 14, 10, '#e8e8ff'); twinkle(s, v === 'front' ? 12 : 26, 16, '#fff0a0', 1); } };
/* the kirin: a golden scaled deer-horse with coral antlers, a flame-like mane and a tufted tail; it walks on grass
   without bending it (a little glow under each hoof) */
const KIRIN = { kind: 'kirin', b: 1, coat: '#e0a83a', neck: '#e8b444', belly: '#f8e8a0', leg: '#c88a2a', hoof: '#6a4a2a', mane: '#5ab8a8', x2: ['#4ab8a0', '#6ae8c8', '#a8f8e0', '#d8fff0', '#ffffff'], eye: { iris: '#4a8a3a' },
  sig: seq(antlers('coral', 'x2', '#6ae8c8'), (s, m, v, [x, y]) => { if (v === 'side') { tube(s, [[x - 4, y + 2], [x - 9, y + 8], [x - 14, y + 13]], 2.4, 1.4, m.mane); }
    if (v === 'front') { for (const d of [-1, 1]) tube(s, [[x + d * 3, y + 5], [x + d * 7, y + 9], [x + d * 6.4, y + 14]], 1.8, 1, m.mane); }
    if (v === 'side' || v === 'front') scallops(s, m.coat, m.leg, 1, [8, 26, 56, 46], 3.4, 2.8, 1.1, .38); }),
  mark: (s, m, v) => { const xs = v === 'front' ? [24.6, 27.4, 36.6, 39.4] : [16, 25, 42, 45]; for (const x of xs) fe(s, x, 59.4, 1.6, .4, '#fff0a0'); } };
/* the kelpie: a sea-dark water horse, weed in its mane and tail, a wet sheen and drips falling from it */
const KELPIE = { kind: 'horse', b: 1.04, coat: '#2e5a5a', neck: '#2a5254', belly: '#4a7a72', leg: '#24484a', mane: '#3a7a3a', muz: '#4a7a72', eye: { iris: '#7ae8c8', ink: '#0a1a1a' },
  mark: (s, m, v) => { const D = v === 'front' ? [[22, 46], [42, 48], [30, 52], [45, 30]] : [[12, 52], [36, 50], [52, 34], [24, 48]]; for (const [x, y] of D) { fe(s, x, y, .5, .8, '#9ae8e0'); fe(s, x, y + 2.4, .35, .5, '#6ac8c8'); }
    const W = v === 'front' ? [[37, 30], [38, 40], [44, 50], [36, 22]] : [[38, 22], [42, 18], [12, 46], [12, 40]]; for (const [x, y] of W) { stroke(s, x - 1, y, x + 1, y + 2, '#5ab84a', .4); fe(s, x + 1.2, y + 2.6, .5, .5, '#7ad85a'); }
    stroke(s, v === 'front' ? 25 : 30, v === 'front' ? 37 : 34, v === 'front' ? 28 : 36, v === 'front' ? 35 : 33, '#9ae8e0', .3); } };
/* the unicorn of the Hollow: muddy, bad-tempered and very good at hiding; dun-lilac, mud to the knees, a scowl, a
   dull pearl horn, burrs in its mane */
const TWI_U = { kind: 'horse', b: 1, coat: '#8a7aa8', neck: '#8a7aa8', belly: '#a89ac0', leg: '#7a6a96', mane: '#4a3a5a', muz: '#b0a2c8', x1: ['#d8d0c0', { lo: .32 }], eye: { iris: '#c84a4a' },
  sig: seq(horn('x1', 10), (s, m, v) => { const mud = mats(s, { mud: ['#6a4a2a', { lo: .4 }] }).mud; paint(s, [m.leg, m.legB, m.hoof], mud, 2, (x, y) => y > 49 + hash(Math.round(x), 3) * 3); }),
  mark: seq(hornMark('#8a7a68', 10), (s, m, v, [x, y]) => { if (v === 'front') { stroke(s, x - 5.4, y - 3, x - 1.6, y - 1.6, '#2a1a2a', .5); stroke(s, x + 5.4, y - 3, x + 1.6, y - 1.6, '#2a1a2a', .5); }
    else stroke(s, x - 1.4, y - 2.4, x + 2.8, y - 1.8, '#2a1a2a', .5);
    for (const [a, b] of v === 'front' ? [[35, 26], [36, 33]] : [[38, 25], [42, 20]]) fe(s, a, b, .8, .8, '#5a4a2a'); for (const [a, b] of v === 'front' ? [[26, 52], [40, 50]] : [[20, 52], [44, 54]]) fe(s, a, b, .7, .5, '#4a3018'); }) };
/* the celestial unicorn: the one in the paintings, moon-white, a gold spiral horn, a silver mane and stars trailing after
   it like ducklings */
const CEL_U = { kind: 'horse', b: 1.04, coat: '#ece8ff', neck: '#ece8ff', belly: '#ffffff', leg: '#dcd6f4', mane: '#a8b8e8', muz: '#f6f2ff', hoof: '#c8a040', coatO: { lo: .3, cool: '#6a6ab8' }, x1: ['#f0c75a', { hi: .4, gl: .8 }], eye: { iris: '#6a5ab8' },
  sig: horn('x1', 12), mark: seq(hornMark('#a87a20', 12), (s, m, v) => { const P = v === 'front' ? [[8, 30], [12, 22], [54, 26], [50, 16], [6, 44]] : [[4, 30], [8, 22], [14, 16], [2, 40], [20, 10]];
    P.forEach(([x, y], i) => twinkle(s, x, y, i % 2 ? '#fff0a0' : '#e0e8ff', 1.4 - i * .12)); }) };
/* the chimehorn: a stocky mountain goat whose ridged horns are hung with little brass bell-chimes; a beard and a cross
   look. Each chime hangs on a cord under its horn: a domed crown, a flared lip, a clapper and a catch of light */
const chimeAt = (x, y, v, d = 1) => (v === 'front' ? [[x + d * 7.6, y - 6.4], [x + d * 13.4, y + .4]] : [[x - 6.6, y - 6], [x - 13.2, y - .4]]);
/* a chimehorn's horn: thick at the root, sweeping up, out and back down into a curl, tapering to the tip; lit along its
   top edge, shadowed underneath, ringed with ridges that spiral round it */
const CH_H = { front: d => [[2, -2.6], [4.4, -7.6], [8.6, -10.2], [12.8, -9.2], [15, -5.6], [14.4, -2], [12, -1.2]].map(([a, b]) => [d * a, b]),
  side: () => [[-1, -3], [-3.6, -8], [-8, -10.4], [-12.2, -9], [-13.6, -5.2], [-12.4, -2], [-10, -1.6]] };
const chHorn = (s, M, x, y, pts, far) => { const P = pts.map(([a, b]) => [x + a, y + b]); tube(s, P, 2.2, .7, M); cyl(s, M, P, 2.2, { taper: .32, pad: .3, rings: [1.9, .7], far, rim: .7 }); };
const chBell = (s, m, bx, top) => { s.poly([[bx - 1, top], [bx + 1, top], [bx + 1.3, top + 1.8], [bx + 2.3, top + 3.6], [bx - 2.3, top + 3.6], [bx - 1.3, top + 1.8]], m.x2); s.ell(bx, top + .5, 1.15, .9, m.x2); s.ell(bx, top + 3.6, 2.4, .7, m.x2); relight(s, m.x2, bx - 1, top + .8, 2.8, 4); };
const CHIME = { kind: 'goat', b: .92, coat: '#c8ccd8', neck: '#b8bccc', belly: '#e0e2ea', leg: '#a8acbc', hoof: '#3a3a44', x1: ['#7a7686', { lo: .42, hi: .36 }], x2: ['#d8a840', { hi: .4, gl: .75 }], eye: { iris: '#d8a030', ink: '#2a1a10' },
  sig: (s, m, v, [x, y]) => {
    if (v === 'front') for (const d of [-1, 1]) { chHorn(s, m.x1, x, y, CH_H.front(d)); for (const [bx, top] of chimeAt(x, y, 'front', d)) chBell(s, m, bx, top); }
    if (v === 'side') { chHorn(s, m.x1, x, y, CH_H.side()); for (const [bx, top] of chimeAt(x, y, 'side')) chBell(s, m, bx, top);
      tube(s, [[x + 5, y + 4], [x + 4.6, y + 9]], 1.3, .6, m.belly); }
    if (v === 'front') tube(s, [[x, y + 8], [x, y + 13]], 1.4, .6, m.belly); },
  mark: (s, m, v, [x, y]) => { const B = v === 'front' ? [...chimeAt(x, y, 'front', -1), ...chimeAt(x, y, 'front', 1)] : chimeAt(x, y, 'side');
    /* each bell: its cord, a catch of light on its shoulder and the clapper under its lip */
    for (const [bx, top] of B) { stroke(s, bx, top - 1.4, bx, top, '#3a3020', .25); fe(s, bx - .7, top + 1.2, .4, .55, '#fff4c8'); fe(s, bx, top + 4.1, .45, .4, '#4a3008'); } const R = v === 'front' ? [[x - 17, y - 9], [x + 17, y - 9]] : [[x - 15, y - 11]];
    for (const [a, b] of R) { stroke(s, a, b, a - 1.4, b - 1.4, '#f0d070', .25); stroke(s, a + 1, b - 1, a, b - 2.6, '#f0d070', .25); }
    if (v === 'front') { stroke(s, x - 5.6, y - 2.4, x - 1.6, y - 1.4, '#3a2a30', .45); stroke(s, x + 5.6, y - 2.4, x + 1.6, y - 1.4, '#3a2a30', .45); } } };
/* the nimbus grazer: a big woolly cloud of a beast, its fleece in billows, short dark legs, a grey face and curled horns;
   a little rain falls from under its belly */
const NIMBUS = { kind: 'goat', b: 1.06, coat: '#e8eef8', neck: '#5a6478', belly: '#c8d4e8', leg: '#4a5468', hoof: '#2a2a34', coatO: { lo: .28, cool: '#5a6aa0' }, x1: ['#c8c0a8', { lo: .32 }], eye: { iris: '#5a8ac8' },
  body: (s, m, v) => { const P = v === 'front' ? [[21, 36, 7], [32, 32, 8], [43, 36, 7], [25, 43, 7], [39, 43, 7], [32, 46, 6], [16, 41, 5], [48, 41, 5]] : [[14, 34, 6], [22, 30, 8], [32, 29, 8.4], [40, 32, 6.6], [18, 40, 6], [30, 41, 7.4], [41, 40, 5.6], [10, 38, 4.4]];
    /* each billow its own sphere: the lower ones in front, lit from the top left, a cool underside in the belly
       colour, and a shadow where a billow tucks behind the one in front of it */
    P.sort((p, q) => p[1] - q[1]); for (const [a, b, r] of P) s.ell(a, b, r, r * .86, m.coat);
    const xs = P.map(p => [p[0] - p[2] - 1, p[0] + p[2] + 1]), ys = P.map(p => [p[1] - p[2] - 1, p[1] + p[2] + 1]);
    A.fineEach(s, Math.min(...xs.map(q => q[0])), Math.min(...ys.map(q => q[0])), Math.max(...xs.map(q => q[1])), Math.max(...ys.map(q => q[1])), (px, py, X, Y) => { const i = Y * s.W + X; if (s.m[i] !== m.coat || !(s.l[i] > 0)) return;
      let k = -1, nx = 0, ny = 0; for (let j = P.length - 1; j >= 0; j--) { const [a, b, r] = P[j], u = (px - a) / r, v = (py - b) / (r * .86); if (u * u + v * v <= 1.02) { k = j; nx = u; ny = v; break; } } if (k < 0) return;
      const d = Math.hypot(nx, ny); if (d > .985) { nx *= .985 / d; ny *= .985 / d; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); let st = stepOf(nx * LT[0] + ny * LT[1] + nz * LT[2], {});
      for (let j = k + 1; j < P.length; j++) { const [a, b, r] = P[j], u = (px - a) / r, v = (py - b) / (r * .86), e = Math.hypot(u, v); if (e > 1 && e < 1 + 1.1 / r && py < b + r * .4) { st = 1; break; } }
      if (ny > .5 && st < 4) s.m[i] = m.belly; s.l[i] = Math.max(1, st); }); },
  sig: (s, m, v, [x, y]) => {
    if (v === 'front') { for (const d of [-1, 1]) tube(s, [[x + d * 3, y - 2.6], [x + d * 7, y - 4.6], [x + d * 8.4, y - 1], [x + d * 6.4, y + 1]], 1.4, .9, m.x1); s.ell(x, y - 4, 4, 2.4, m.coat); }
    else { tube(s, [[x - 1.6, y - 3], [x - 5, y - 5.4], [x - 6.6, y - 2], [x - 4.6, y + .4]], 1.4, .9, m.x1); s.ell(x - 2, y - 4.6, 3.6, 2.4, m.coat); } },
  mark: (s, m, v) => { const xs = v === 'front' ? [22, 28, 36, 42] : [20, 26, 34]; xs.forEach((x, i) => { const y = 52 + (i % 2) * 2.4; stroke(s, x, y, x - .6, y + 1.8, '#8ab8e8', .3); }); } };

/* ================================ LIZARDS, SERPENTS AND THE SEA ================================ */
/* a low lizard: a long body on splayed elbows, a wedge head, a tapering tail; o.sig before the outline, o.mark after */
const lzMats = (s, o) => mats(s, { skin: [o.skin, { lo: .4 }], skinD: mix(o.skin, '#100810', .35), belly: [o.belly, { lo: .3 }], x1: o.x1 || '#2a2a34', x2: o.x2 || '#ff9a3a', x3: o.x3 || '#ffe070' });
const lzSide = o => s => { const m = lzMats(s, o);
  tube(s, [[40, 50], [43, 54], [44, 57.6]], 2, 1.6, m.skinD); tube(s, [[22, 50], [19, 54], [20, 57.6]], 2.2, 1.6, m.skinD);
  tube(s, [[18, 48], [10, 50], [4, 54], [1, 58]], 4.6, .8, m.skin);
  s.ell(30, 47, 14, 5.6, m.skin); s.ell(47, 44, 6.6, 4.4, m.skin); s.poly([[49, 41], [59, 44], [58, 47], [49, 48]], m.skin); soft(s, m.skin, 28, 42, 18, 8);
  swap(s, m.skin, m.belly, (x, y) => y > 49.4 && x > 14 && x < 54);
  tube(s, [[36, 49], [38, 54], [37, 57.6]], 2.4, 1.8, m.skin); tube(s, [[24, 49], [27, 54], [26, 57.6]], 2.6, 1.8, m.skin); contact(s, m.skin, m.skinD, 1);
  if (o.sig) o.sig(s, m, 'side');
  s.outline();
  for (const x of [36, 25.4]) toes(s, x + 1, 58.4, 3, 1.3, '#1a1010');
  eye(s, 50.6, 42.6, Object.assign({ rx: 1.1, ry: 1, look: .3 }, o.eye || {})); stroke(s, 51, 46.6, 58, 45.6, '#1a1010', .3); fe(s, 57.6, 43.6, .4, .3, '#1a1010');
  if (o.mark) o.mark(s, m, 'side'); };
const lzFront = o => s => { const m = lzMats(s, o);
  /* matched to the profile (owner, 12 Dec 2026): the same low lizard, the flat head down in front of the shoulders at
     the side's height, the body as low and long-bodied (foreshortened), the legs sprawled out as a lizard's are and the
     tail trailing on the ground behind, showing past the right hind foot; the back's ridge rises behind the head */
  tube(s, [[38, 53], [46, 56.4], [54, 58], [60, 58.6]], 2.6, .6, m.skin);
  for (const d of [-1, 1]) tube(s, [[32 + d * 7, 50], [32 + d * 11.6, 52], [32 + d * 12, 57.6]], 1.9, 1.5, m.skinD);
  s.ell(32, 48, 11, 5.6, m.skin); soft(s, m.skin, 30, 45, 12, 7);
  if (o.sig) o.sig(s, m, 'front');
  for (const d of [-1, 1]) { tube(s, [[32 + d * 8, 48.4], [32 + d * 14.6, 50.4], [32 + d * 15.6, 57.6]], 2.4, 1.9, m.skin); s.ell(32 + d * 16.2, 58, 3, 1.3, m.skin); }
  s.ell(32, 49.6, 5.4, 2.4, m.belly);
  s.ell(32, 44.4, 7.6, 5, m.skin); soft(s, m.skin, 30, 42.6, 9, 6, { min: 2 });
  /* modelled light: the tail behind, the low body, each splayed leg a cylinder with its elbow, the broad flat head a
     wide dome with its shadow on the throat and chest */
  const lm = o.lmax || 3;
  cyl(s, m.skin, [[38, 53], [46, 56.4], [54, 58], [60, 58.6]], 2.6, { taper: .3, far: true, box: [44, 54, 64, 64], max: lm });
  for (const d of [-1, 1]) cyl(s, m.skinD, [[32 + d * 7, 50], [32 + d * 11.6, 52], [32 + d * 12, 57.6]], 1.9, { far: true, pad: .3 });
  vol(s, m.skin, 32, 47.6, 11, 5.8, { max: lm, grow: 1.02, box: [0, 44, 64, 54] });
  for (const d of [-1, 1]) { cyl(s, m.skin, [[32 + d * 8, 48.4], [32 + d * 14.6, 50.4], [32 + d * 15.6, 57.6]], 2.4, { pad: .3, box: d < 0 ? [0, 47, 25, 64] : [39, 47, 64, 64], max: lm }); vol(s, m.skin, 32 + d * 16.2, 58, 3, 1.3, { grow: 1.2, box: [0, 56.6, 64, 64], max: lm }); }
  castUnder(s, [m.skin, m.belly], 32, 44.4, 7.6, 5, 1.6, 1, .8);
  vol(s, m.skin, 32, 44, 7.6, 5, { grow: 1.02, max: lm }); if (lm < 3) hot(s, m.skin, 29.4, 41.6, 1.4, .7); vol(s, m.belly, 32, 49.6, 5.4, 2.4, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) socket(s, m.skin, 32 + d * 5, 42.8, 1.7, 1.5);
  s.outline();
  for (const d of [-1, 1]) { toes(s, 32 + d * 16.2, 58.4, 3, 1.4, '#1a1010'); toes(s, 32 + d * 12, 58.2, 2, 1.2, '#1a1010'); }
  for (const d of [-1, 1]) eye(s, 32 + d * 5, 42.8, Object.assign({ rx: 1.1, ry: 1 }, o.eye || {}));
  stroke(s, 27.4, 47, 36.6, 47, '#1a1010', .3); fe(s, 30.8, 45.2, .35, .3, '#1a1010'); fe(s, 33.2, 45.2, .35, .3, '#1a1010');
  if (o.mark) o.mark(s, m, 'front'); };
/* the glassback: a sand-brown lizard with a ridge of black volcanic glass plates down its back, each with a hot glint */
const GLASS = { skin: '#9a6a3a', belly: '#d8b070', x1: ['#14121a', '#262430', '#3a3848', '#6a6880', '#c8c8e8'], eye: { iris: '#e8a030' },
  sig: (s, m, v) => { const P = v === 'side' ? [[16, 44, 3], [22, 41, 4.4], [28.4, 39.6, 5], [35, 40, 4.6], [41, 41.4, 3.6], [46, 39.4, 2.4]] : [[23.6, 44.6, 4.2], [40.4, 44.6, 4.2], [27, 42, 5.2], [37, 42, 5.2], [32, 41, 6.6]];
    for (const [x, y, h] of P) { s.poly([[x - h * .6, y + 2], [x - h * .3, y - h], [x + h * .5, y - h * .7], [x + h * .7, y + 2]], m.x1); } relight(s, m.x1, v === 'side' ? 24 : 30, v === 'side' ? 32 : 35, v === 'side' ? 20 : 8, 10); },
  mark: (s, m, v) => { const P = v === 'side' ? [[21.2, 38], [27.6, 36], [34.2, 37], [40.4, 38.6]] : [[25.6, 37.6], [32.4, 35.4], [38.4, 37.6]]; for (const [x, y] of P) fe(s, x, y, .7, .4, '#ff9a3a'); } };
/* the ember salamander: a lizard of living coal, black and cracked, its seams glowing orange, a fin of flame on its back */
const SALA = { skin: '#2a2420', belly: '#4a3a30', lmax: 2, eye: { iris: '#ffb04a', ink: '#2a0a04' },
  sig: (s, m, v) => { const F = mats(s, { f: FIRE }).f; if (v === 'side') { for (const [x, h, l] of [[20, 6, -2], [27, 9, -3], [34, 8, -2], [41, 5, -1]]) flame(s, F, x, 42.4, h, 2.4, l); }
    else { flame(s, F, 27.6, 43, 6.4, 2.2, -1.6); flame(s, F, 36.4, 43, 6.4, 2.2, 1.6); flame(s, F, 32, 42.4, 8.8, 2.6, 0); } },
  mark: (s, m, v) => { const C = v === 'side' ? [[[14, 46], [18, 48], [22, 46.6], [26, 49]], [[30, 45], [34, 47.6], [38, 45.6]], [[44, 44], [47, 46.6]], [[5, 54], [9, 51.6]]] : [[[22.4, 46], [25.6, 48.6], [24.6, 51]], [[39.4, 46.6], [41.6, 49], [40.6, 51.4]], [[29.6, 41.6], [32, 43.2]], [[17, 51.6], [17.6, 55.6]], [[47, 51.6], [46.4, 55.6]]];
    for (const L of C) for (let i = 1; i < L.length; i++) { stroke(s, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], '#ff7a2a', .45); stroke(s, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], '#ffd070', .2); } } };
/* the basilisk hatchling: a coiled young serpent, rust and gold, still wearing a cap of its eggshell over a little
   crown-shaped crest, with the stare nobody should meet */
const bsMats = s => mats(s, { body: ['#8a5a2a', { lo: .4 }], belly: ['#e8c070', { lo: .3 }], crest: ['#e8b030', { hi: .4, gl: .75 }], shell: ['#f0e8d8', { lo: .3 }], tongue: '#d83a3a' });
const bsF = s => { const m = bsMats(s);
  s.ell(32, 54, 18, 5.4, m.body); s.ell(32, 49, 14, 5, m.body); s.ell(32, 44.6, 10, 4.4, m.body); soft(s, m.body, 28, 44, 20, 12);
  scallops(s, m.body, m.belly, 1, [12, 40, 52, 60], 3.4, 2.8, 1.1, .38);
  tube(s, [[32, 44], [33, 36], [32, 28]], 4, 3.4, m.body); s.ell(32, 31, 2.8, 6, m.belly);
  s.ell(32, 22, 7, 6, m.body); soft(s, m.body, 30, 20, 8, 7, { min: 2 });
  for (const x of [27, 32, 37]) s.poly([[x - 1.6, 17.4], [x, 12.6], [x + 1.6, 17.4]], m.crest);
  s.poly([[24.6, 18], [26, 13], [29, 15], [31, 11.4], [34, 14.4], [37, 12.4], [39.4, 17], [36, 15.6], [32, 16.6], [28, 15.6]], m.shell); s.edges(m.shell);
  /* modelled light: each coil a fat ring lit along its top with a crease of shadow where the one above sits on it, the
     neck rising as a cylinder, the head a sphere, its shadow on the throat */
  for (const [y, rx, ry] of [[54, 18, 5.4], [49, 14, 5], [44.6, 10, 4.4]]) { vol(s, m.body, 32, y, rx, ry, { grow: 1.0, max: 3, box: [0, y - ry, 64, 64] }); castUnder(s, m.body, 32, y - 5.2 + (y === 54 ? .4 : 0), rx * .8, 1.2, 1.2, 1, .9); }
  cyl(s, m.body, [[32, 44], [33, 36], [32, 28]], 4, { box: [0, 26, 64, 41], pad: .2 }); vol(s, m.belly, 32, 31, 2.8, 6, { grow: 1.1, max: 3 });
  castUnder(s, [m.body, m.belly], 32, 22, 7, 6, 1.6, 1, .7); vol(s, m.body, 32, 21.8, 7, 6, { grow: 1.03, max: 3, box: [0, 0, 64, 28] });
  for (const d of [-1, 1]) socket(s, m.body, 32 + d * 3.6, 21.6, 2.4, 2.1);
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 3.6, 21.6, 1.8, 1.6, '#f0e040'); fe(s, 32 + d * 3.6, 21.6, .4, 1.3, INK); fe(s, 32 + d * 3.2, 21, .4, .4, WHITE); }
  stroke(s, 32, 26, 32, 28.4, '#d83a3a', .3); stroke(s, 32, 28.4, 31, 29.6, '#d83a3a', .25); stroke(s, 32, 28.4, 33, 29.6, '#d83a3a', .25); };
const bsS = s => { const m = bsMats(s);
  s.ell(30, 54, 20, 5.4, m.body); s.ell(28, 49, 15, 5, m.body); tube(s, [[12, 52], [6, 56], [2, 54]], 2.6, .8, m.body); soft(s, m.body, 26, 46, 20, 12);
  scallops(s, m.body, m.belly, 1, [6, 42, 50, 60], 3.4, 2.8, 1.1, .38);
  tube(s, [[34, 47], [40, 40], [42, 32], [44, 26]], 4.2, 3.4, m.body); swap(s, m.body, m.belly, (x, y) => y < 46 && y > 26 && x > 41.6);
  s.ell(46, 22, 6.4, 5.4, m.body); s.poly([[49, 19], [56, 22], [55, 25], [49, 26]], m.body); soft(s, m.body, 45, 20, 8, 6, { min: 2 });
  for (const x of [40, 44, 48]) s.poly([[x - 1.6, 17.4], [x, 12.6], [x + 1.6, 17.4]], m.crest);
  s.poly([[38, 19], [39, 13.6], [42, 15.4], [44.4, 12], [47, 14.6], [50, 13.4], [51, 18], [47, 16.4], [43, 17]], m.shell); s.edges(m.shell);
  s.outline();
  fe(s, 48.4, 21.4, 1.8, 1.6, '#f0e040'); fe(s, 48.8, 21.4, .4, 1.3, INK); fe(s, 48, 20.8, .4, .4, WHITE);
  stroke(s, 55.6, 24.4, 59, 25, '#d83a3a', .3); stroke(s, 59, 25, 60.6, 24, '#d83a3a', .25); stroke(s, 59, 25, 60.6, 26.2, '#d83a3a', .25); };
/* the kraken calf: a young kraken the size of a fishing boat, a great mantle, one huge eye, eight curling arms with
   pale suckers, one coiled round a broken oar */
const krMats = s => mats(s, { skin: ['#7a3a6a', { lo: .4 }], skinD: '#5a2a50', belly: ['#d8a0b8', { lo: .3 }], oar: ['#9a7a4a', { lo: .38 }] });
/* spots: rounded dabs one step down the coat, scattered by the hash, only on the given materials */
const spots = (s, on, lv, box, n, seed, r = .9) => { for (let i = 0; i < n; i++) { const x = box[0] + hash(i, seed) * (box[2] - box[0]), y = box[1] + hash(i, seed + 3) * (box[3] - box[1]), rr = r * (.6 + hash(i, seed + 5) * .7);
  paint(s, on, Array.isArray(on) ? on[0] : on, lv, (px, py) => Math.hypot(px - x, (py - y) * 1.2) < rr, [x - 2, y - 2, x + 2, y + 2]); } };
const krArm = (s, m, pts, M) => { tube(s, pts, 3.2, .7, M || m.skin); };
const krSuck = (s, pts, n = 4) => { for (let i = 1; i <= n; i++) { const t = i / (n + 1), j = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), f = t * (pts.length - 1) - j, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f; fe(s, x, y + .6, .55, .45, '#f0c8d8'); } };
const KR_F = [[[22, 44], [12, 50], [6, 46], [5, 40]], [[26, 48], [20, 56], [12, 58]], [[30, 50], [28, 58], [24, 60]], [[34, 50], [36, 58], [40, 60]], [[38, 48], [44, 56], [52, 58]], [[42, 44], [52, 50], [58, 46], [59, 40]]];
const krF = s => { const m = krMats(s);
  tube(s, [[48, 26], [58, 44]], .9, .9, m.oar); s.poly([[56, 40], [61, 48], [58, 52], [54, 44]], m.oar);
  KR_F.forEach((p, i) => krArm(s, m, p, i % 5 === 0 ? m.skinD : m.skin));
  s.ell(32, 26, 15, 17, m.skin); s.ell(32, 42, 12, 7, m.skin); soft(s, m.skin, 28, 20, 18, 20);
  /* modelled light: the great mantle a dome bright at its crown, the face below it, each arm a tapering cylinder lit
     along its top; the eyes in deep sockets */
  KR_F.forEach((p, i) => cyl(s, i % 5 === 0 ? m.skinD : m.skin, p, 3.2, { taper: .25, pad: .3, box: [0, 44, 64, 64], max: 3 }));
  vol(s, m.skin, 32, 25, 15, 17, { max: 4, grow: 1.02, box: [0, 0, 64, 38] }); vol(s, m.skin, 32, 40.4, 12, 7, { max: 3, grow: 1.05, box: [0, 36, 64, 49] });
  castUnder(s, m.skin, 32, 40, 11, 6.4, 1.6, 1, .85);
  for (const d of [-1, 1]) socket(s, m.skin, 32 + d * 6, 34, 4.2, 3.6);
  spots(s, m.skin, 1, [18, 10, 46, 36], 22, 7, 1.1);
  s.outline();
  KR_F.forEach(p => krSuck(s, p));
  for (const d of [-1, 1]) { fe(s, 32 + d * 6, 34, 3.2, 2.8, '#f0e8c0'); fe(s, 32 + d * 6, 34.4, 2.4, .8, INK); fe(s, 32 + d * 5, 33, .8, .6, WHITE); }
  stroke(s, 27, 39.6, 37, 39.6, '#3a1430', .35); };
const KR_S = [[[34, 44], [44, 50], [52, 48], [56, 42], [52, 38]], [[30, 48], [36, 56], [46, 58], [52, 56]], [[26, 48], [26, 56], [32, 60]], [[22, 46], [16, 54], [8, 58]], [[20, 42], [10, 44], [4, 50], [6, 56]]];
const krS = s => { const m = krMats(s);
  tube(s, [[46, 30], [58, 46]], .9, .9, m.oar); s.poly([[56, 42], [62, 50], [59, 54], [54, 46]], m.oar);
  KR_S.forEach((p, i) => krArm(s, m, p, i % 2 ? m.skinD : m.skin));
  s.ell(22, 24, 15, 12, m.skin); s.ell(32, 38, 10, 9, m.skin); soft(s, m.skin, 20, 18, 20, 16);
  spots(s, m.skin, 1, [8, 12, 36, 32], 20, 9, 1.1);
  s.outline();
  KR_S.forEach(p => krSuck(s, p));
  fe(s, 36, 34, 3.6, 3.2, '#f0e8c0'); fe(s, 36.6, 34.4, 2.8, .9, INK); fe(s, 35, 33, .9, .7, WHITE); };
/* the selkie: a silver sea-moon seal with big dark eyes, a pearl at its chest and a shell comb in one flipper (sometimes
   it is a girl combing her hair on the rocks) */
const skMats = s => mats(s, { coat: ['#c8cce0', { lo: .34, cool: '#5a5aa0' }], coatD: '#9aa0c0', belly: ['#eef0fa', { lo: .3 }], pearl: ['#e8e4f0', { hi: .4, gl: .85 }], comb: ['#e8a0a0', { lo: .32 }] });
const skF = s => { const m = skMats(s);
  /* matched to the profile (owner, 12 Dec 2026): hauled out and lying as it lies in profile, propped on its foreflippers
     with the head raised at the side's height, the long body behind as a low mound on the rocks, one flipper holding the
     comb up before its chest and the pearl at its breast */
  s.ell(32, 53.4, 15, 5.6, m.coat);
  for (const d of [-1, 1]) s.poly([[32 + d * 7, 52], [32 + d * 16.6, 56], [32 + d * 16, 59], [32 + d * 5, 58.4]], m.coatD);
  s.ell(32, 45, 10, 9.4, m.coat); s.ell(32, 33.4, 7.6, 6.8, m.coat); soft(s, m.coat, 29, 36, 14, 18);
  s.ell(32, 48, 6.4, 7, m.belly); relight(s, m.belly, 30, 45, 7, 8);
  tube(s, [[25, 52], [23.6, 47.4], [25, 44]], 2.4, 2, m.coat); s.poly([[22.4, 40.6], [27.4, 40.6], [27.4, 45.2], [22.4, 45.2]], m.comb); s.ell(34.4, 47, 2.4, 2.4, m.pearl);
  spots(s, m.coat, 1, [17, 27, 47, 58], 16, 11, .9);
  s.ell(32, 36.6, 3.8, 2.6, m.belly);
  /* modelled light: the body a low mound, the raised chest, the round head on it casting its shadow, the muzzle coming
     at us with the nose's specular, the eyes in soft sockets, the flipper a cylinder */
  vol(s, m.coat, 32, 52.6, 15, 6, { max: 3, grow: 1.02, box: [0, 51, 64, 64], far: true }); vol(s, m.coat, 32, 44.6, 10, 9.4, { max: 3, grow: 1.02, box: [0, 39, 64, 56] }); vol(s, m.belly, 32, 47.6, 6.4, 7, { max: 3 });
  castUnder(s, [m.coat, m.belly], 32, 33.4, 7.6, 6.8, 2, 1, .7);
  vol(s, m.coat, 32, 33.2, 7.6, 6.8, { grow: 1.03, max: 3, box: [0, 0, 64, 40.4] }); vol(s, m.belly, 32, 36.4, 3.8, 2.6, { grow: 1.2 }); hot(s, m.belly, 31, 35.6, .7, .5);
  cyl(s, m.coat, [[25, 52], [23.6, 47.4], [25, 44]], 2.4, { box: [20, 43, 29, 53], pad: .2 });
  for (const d of [-1, 1]) socket(s, m.coat, 32 + d * 3.6, 32.4, 2.4, 2.4);
  s.outline();
  for (let i = 0; i < 5; i++) stroke(s, 23 + i, 40.4, 23 + i, 38.6, '#b86a6a', .25);
  for (const d of [-1, 1]) eye(s, 32 + d * 3.6, 32.4, { rx: 1.7, ry: 1.9, light: '#e8f0ff' });
  fe(s, 32, 35.8, 1.2, .8, NOSE); for (const d of [-1, 1]) { stroke(s, 32 + d * 2, 37, 32 + d * 6.6, 36.2, '#7a7a90', .2); stroke(s, 32 + d * 2, 37.8, 32 + d * 6.2, 38.6, '#7a7a90', .2); }
  fe(s, 33.8, 46.4, .5, .5, WHITE); };
const skS = s => { const m = skMats(s);
  s.poly([[6, 50], [14, 52], [10, 58], [2, 56]], m.coatD);
  s.ell(26, 50, 18, 8.6, m.coat); s.ell(42, 42, 8, 9, m.coat); s.ell(47, 33, 7, 6.4, m.coat); s.poly([[51, 31], [58, 34], [57, 37], [51, 38]], m.coat); soft(s, m.coat, 30, 38, 22, 16);
  swap(s, m.coat, m.belly, (x, y) => y > 53 && x > 14);
  spots(s, m.coat, 1, [10, 28, 54, 54], 18, 13, .9);
  s.poly([[38, 50], [46, 54], [48, 58], [38, 58]], m.coatD); s.ell(47, 46, 2.4, 2.4, m.pearl);
  tube(s, [[38, 47], [45, 48], [50, 46]], 2.4, 2, m.coat); s.poly([[50, 42.4], [55, 42], [55.4, 46.4], [50.6, 46.6]], m.comb);
  s.outline();
  for (let i = 0; i < 5; i++) stroke(s, 50.6 + i, 42.2, 50.6 + i, 40.4, '#b86a6a', .25);
  eye(s, 50.6, 32.4, { rx: 1.7, ry: 1.9, light: '#e8f0ff', look: .3 }); fe(s, 57.4, 35, .8, .6, NOSE); stroke(s, 55, 36.6, 60, 36, '#7a7a90', .2); stroke(s, 55, 37.4, 59.6, 38.4, '#7a7a90', .2);
  fe(s, 46.4, 45.4, .5, .5, WHITE); };

/* ================================ HIPPOGRIFF, SPHINX CUB, WISP ================================ */
/* the hippogriff (storm_pegasus): an eagle in front and a horse behind, after the griffin: a storm-grey eagle's head and
   raised wings, a scalloped chest and taloned forelegs on a dappled grey horse's hindquarters with hooves and a long
   tail; a wisp of storm cloud behind its fetlocks, the legs and hooves standing clear in front of it */
const hgMats = s => mats(s, { horse: ['#a8acb8', { lo: .38 }], horseB: '#6a6e7c', feath: ['#4a4e5e', '#b8bccc', '#dde0ea', '#f2f4fa', '#ffffff'], head: ['#4a4e5e', '#c4c8d6', '#e6e8f0', '#f6f8fc', '#ffffff'],
  wing: '#5a6478', prim: '#3a4458', primD: '#2e3648', covert: '#8a96b0', beak: ['#d8c060', { hi: .4, gl: .7 }], tal: '#d8b840', tail: ['#5a5e6c', { lo: .4 }], hoof: '#2a2a34', cloud: ['#c8d4e8', { lo: .28, cool: '#5a6aa0' }],
  featF: '#9a9eae', talF: '#a88a28', wingF: '#3a4254', primF: '#262c3a', primFD: '#20252f', covertF: '#5a6478' });
const HG_T = '#2a2024', HG_I = '#4ab8f0';
const hgF = s => { const m = hgMats(s);
  wing(s, m, 23, 33, -1, .86); wing(s, m, 41, 33, 1, .86);
  tube(s, [[44, 46], [52, 48], [56, 54], [55, 58]], 2.6, 1.6, m.tail);
  for (const d of [-1, 1]) { s.ell(32 + d * 16.6, 54, 4.6, 2.2, m.cloud); s.ell(32 + d * 11.4, 54.8, 3, 1.6, m.cloud); s.ell(32 + d * 18.4, 52.4, 2.8, 1.8, m.cloud); }
  pillar(s, m.horseB, m.hoof, 20.6, 44, 3); pillar(s, m.horseB, m.hoof, 43.4, 44, 3); /* the hind legs under the rump, as in profile (12 Dec 2026) */ contact(s, [m.horseB, m.hoof], m.cloud, 1);
  s.ell(32, 43, 14, 9.4, m.horse); relight(s, m.horse, 28, 38, 18, 14); spots(s, m.horse, 3, [18, 36, 46, 52], 14, 21, 1.2);
  s.ell(32, 38, 10.5, 12, m.feath); relight(s, m.feath, 29, 33, 12, 13);
  scallops(s, m.feath, m.covert, 2, [20, 33, 44, 52], 4.4, 3.2, 1.3, .4);
  s.ell(25.5, 47.5, 3, 3.2, m.feath); s.ell(38.5, 47.5, 3, 3.2, m.feath);
  tube(s, [[25.5, 50], [25, 58]], 1.8, 1.6, m.tal); tube(s, [[38.5, 50], [39, 58]], 1.8, 1.6, m.tal); grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  s.ell(32, 21, 9, 9, m.head); s.ell(32, 28, 6, 3.5, m.head); soft(s, m.head, 30, 20, 11, 12); contact(s, m.head, m.feath, 1);
  s.poly([[28.5, 22], [35.5, 22], [35, 26], [33.5, 30.5], [32, 32], [31, 29], [29, 26]], m.beak); s.edges(m.beak);
  /* modelled light: the horse's barrel behind, the feathered chest swelling toward us, the feathered forelegs, the
     horse's far hind legs as dim cylinders, the eagle's head a sphere with its heavy beak coming at us */
  for (const x of [20.6, 43.4]) cyl(s, m.horseB, [[x, 44], [x, 57]], 3, { far: true, taper: .6 });
  vol(s, m.horse, 32, 42.4, 14, 9.4, { max: 3, grow: 1.02 }); vol(s, m.feath, 32, 38, 10.5, 12, { max: 3, grow: 1.02 });
  for (const x of [25.5, 38.5]) { vol(s, m.feath, x, 47.5, 3, 3.2, { grow: 1.05 }); cyl(s, m.tal, [[x, 50], [x, 58]], 1.8, { pad: .2 }); }
  castUnder(s, m.feath, 32, 22, 9, 9, 2.2, 1, .7);
  vol(s, m.head, 32, 20.6, 9, 9, { grow: 1.03, max: 3, box: [0, 0, 64, 31.6] }); for (const d of [-1, 1]) socket(s, m.head, 32 + d * 4.4, 20.6, 2.2, 2.2);
  cyl(s, m.beak, [[32, 22], [32, 32]], 3.4, { taper: .3, tilt: -.15 }); hot(s, m.beak, 31, 24.6, .6, .6);
  s.outline();
  for (const [x, d] of [[25, -1], [39, 1]]) { stroke(s, x, 58.5, x - 3, 60.5, HG_T, .55); stroke(s, x, 58.5, x + 3, 60.5, HG_T, .55); stroke(s, x, 58.5, x + d * .6, 61, HG_T, .55); }
  cleft(s, 20.6, 57.8, 2.2); cleft(s, 43.4, 57.8, 2.2);
  stroke(s, 32, 27, 32, 31, '#8a7020', .3);
  eye(s, 27.6, 20.6, { rx: 1.2, ry: 1.3, ink: '#0e1a2a', iris: HG_I }); eye(s, 36.4, 20.6, { rx: 1.2, ry: 1.3, ink: '#0e1a2a', iris: HG_I });
  stroke(s, 25, 18.4, 30, 19.6, '#4a4e5e', .55); stroke(s, 39, 18.4, 34, 19.6, '#4a4e5e', .55); };
const hgS = s => { const m = hgMats(s), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF };
  wing(s, far, 34, 31, -1, .72);
  tube(s, [[14, 38], [8, 42], [5, 50], [7, 56]], 2.8, 1.4, m.tail);
  s.ell(18, 53.6, 6.4, 2.2, m.cloud); s.ell(13, 52.4, 3.4, 2, m.cloud); s.ell(24.4, 54.4, 3.2, 1.6, m.cloud);
  hind(s, m.horseB, m.hoof, 22, 44, 2.2);
  s.ell(43.4, 46.6, 2.6, 3, m.featF); tube(s, [[43.4, 49], [44.4, 58]], 1.6, 1.4, m.talF);
  s.ell(28, 42, 14, 8.6, m.horse); s.ell(17, 42, 7, 8, m.horse); relight(s, m.horse, 24, 36, 20, 14); spots(s, m.horse, 3, [8, 34, 36, 50], 14, 23, 1.2);
  tube(s, [[16, 40], [19, 48], [14, 52], [15, 57]], 4.4, 2.2, m.horse); hoof(s, m.hoof, 15.6, 57.8, 2.2); contact(s, m.horse, m.horseB, 1); contact(s, [m.horse, m.horseB, m.hoof], m.cloud, 1);
  s.ell(40, 38, 8.4, 10.4, m.feath); relight(s, m.feath, 37, 33, 11, 12);
  scallops(s, m.feath, m.covert, 2, [32, 32, 49, 49], 4.4, 3.2, 1.3, .4);
  s.ell(38, 47.6, 3, 3.4, m.feath); tube(s, [[38, 50], [38.6, 58]], 1.8, 1.6, m.tal); grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  wing(s, m, 30, 33, -1, .82);
  s.ell(45, 21, 8, 8.4, m.head); s.ell(44, 28.4, 5.6, 3.4, m.head); soft(s, m.head, 43, 19, 10, 11); contact(s, m.head, m.feath, 1);
  s.poly([[49, 18.6], [54, 18.4], [57.6, 20.6], [59.2, 24.4], [58.6, 28.4], [57, 27], [56.6, 25], [53, 25.6], [49.4, 25]], m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, 38.6, 58.6, 42, 60.4, HG_T, .55); stroke(s, 38.6, 58.6, 41.4, 61, HG_T, .55); stroke(s, 38.6, 58.6, 36.4, 60.4, HG_T, .5); stroke(s, 44, 58.6, 46.6, 60, HG_T, .5);
  cleft(s, 15.8, 57.8, 2.2);
  stroke(s, 49.6, 24.4, 56.6, 25.2, '#8a7020', .32);
  eye(s, 47.4, 19.8, { rx: 1.2, ry: 1.3, ink: '#0e1a2a', iris: HG_I }); stroke(s, 44.4, 17.4, 50, 18.4, '#4a4e5e', .55); };

/* the sphinx cub: a sandy lion cub in a striped gold-and-lapis headdress, big paws, a tufted tail, one brow up as if
   it has just asked you something */
const sxMats = s => mats(s, { fur: ['#d8b070', { lo: .38 }], furD: '#a8804a', belly: ['#f0dca0', { lo: .3 }], cloth: ['#e8c050', { hi: .4 }], lapis: '#3a5aa8', tuft: '#8a5a2a', muz: '#f4e4c0' });
const sxHood = (s, m, x, y, side) => { const P = side ? [[x - 7, y - 6], [x + 4, y - 7.4], [x + 6, y - 2], [x + 2, y + 2], [x - 1, y + 12], [x - 8, y + 12], [x - 9, y + 2]]
    : [[x - 8, y - 5], [x + 8, y - 5], [x + 10, y + 4], [x + 9, y + 12], [x + 5, y + 12], [x + 4, y + 2], [x - 4, y + 2], [x - 5, y + 12], [x - 9, y + 12], [x - 10, y + 4]];
  s.poly(P, m.cloth); s.edges(m.cloth); bars(s, m.cloth, m.lapis, 2, 0, 1, 2.6, 1, [x - 11, y - 3, x + 11, y + 13]); relight(s, m.cloth, x - 4, y - 4, 10, 10, { max: 3 }); };
const sxF = s => { const m = sxMats(s), Y = v => v + 4;
  /* matched to the profile (owner, 12 Dec 2026): standing square on four legs as it stands in profile, the hind legs a
     little apart behind the forelegs, the tufted tail raised behind and showing past the right flank, the head and the
     headdress at the side's height */
  tube(s, [[40, 42], [45.6, 38], [47.4, 31]], 1.4, 1.1, m.furD); s.ell(47.6, 28.6, 2.6, 3, m.tuft);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 9.4, 46], [32 + d * 9.8, 57.4]], 2.6, 2.2, m.furD); s.ell(32 + d * 10.2, 58, 3.4, 1.6, m.furD); }
  s.ell(32, 43.4, 12, 7.4, m.fur); s.ell(32, 42, 9.4, 7.6, m.fur); soft(s, m.fur, 30, 38, 14, 12);
  s.ell(32, 45, 5.6, 6.4, m.belly); relight(s, m.belly, 30, 43, 6, 7);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5, 45], [32 + d * 5.4, 56.6]], 3.2, 2.6, m.fur); s.ell(32 + d * 5.8, 57.6, 4, 2, m.fur); }
  fur(s, m.fur, 1, [20, 36, 44, 52], .7, 3);
  sxHood(s, m, 32, Y(24), false);
  s.ell(32, Y(27), 8.6, 7.6, m.fur); soft(s, m.fur, 30, Y(25), 10, 9, { min: 2 }); s.ell(32, Y(31.4), 4.2, 3, m.muz);
  /* modelled light: the barrel and its pale chest, the far legs in shadow, the forelegs as cylinders and the paws as
     domes, the headdress a cloth cylinder round the head with the head's shadow under it, the face a sphere and the
     muzzle coming at us */
  vol(s, m.fur, 32, 42.6, 12, 7.8, { max: 3, grow: 1.02 }); vol(s, m.belly, 32, 44.6, 5.6, 6.4, { max: 3 });
  for (const d of [-1, 1]) { cyl(s, m.furD, [[32 + d * 9.4, 46], [32 + d * 9.8, 57.4]], 2.6, { far: true, root: 3 }); cyl(s, m.fur, [[32 + d * 5, 45], [32 + d * 5.4, 56.6]], 3.2, { pad: .2, box: [0, 44, 64, 56.4] }); vol(s, m.fur, 32 + d * 5.8, 57.6, 4, 2, { grow: 1.04, box: [0, 55.6, 64, 64] }); }
  castUnder(s, m.fur, 32, 42.6, 12, 7.8, 1.4, 1, .9);
  castUnder(s, [m.fur, m.belly, m.cloth, m.lapis], 32, Y(27), 8.6, 7.6, 2, 1, .6);
  dim(s, [m.cloth, m.lapis], (px, py) => px > 34 || py > Y(32), [20, Y(18), 44, Y(38)]);
  vol(s, m.fur, 32, Y(26.6), 8.6, 7.6, { grow: 1.03, max: 3, box: [0, 0, 64, Y(35)] }); vol(s, m.muz, 32, Y(31.2), 4.2, 3, { grow: 1.2 }); hot(s, m.muz, 31, Y(30.6), .6, .45);
  for (const d of [-1, 1]) socket(s, m.fur, 32 + d * 3.6, Y(26.4), 2.1, 2);
  s.outline();
  for (const d of [-1, 1]) toes(s, 32 + d * 5.8, 58.6, 3, 1.5);
  eye(s, 28.4, Y(26.4), { rx: 1.3, ry: 1.5, iris: '#e8b030' }); eye(s, 35.6, Y(26.4), { rx: 1.3, ry: 1.5, iris: '#e8b030' });
  stroke(s, 26.4, Y(23.4), 30.4, Y(22.4), '#6a4a22', .45); stroke(s, 33.6, Y(24.2), 37.4, Y(24.2), '#6a4a22', .45);
  fe(s, 32, Y(30.4), 1.2, .8, '#6a3a2a'); stroke(s, 32, Y(31.2), 32, Y(32.4), '#5a3a22', .3); stroke(s, 32, Y(32.4), 30.4, Y(33.2), '#5a3a22', .3); stroke(s, 32, Y(32.4), 33.6, Y(33), '#5a3a22', .3); };
const sxS = s => { const m = sxMats(s);
  tube(s, [[16, 40], [8, 36], [6, 28]], 1.4, 1.1, m.furD); s.ell(6, 26.6, 2.6, 3, m.tuft);
  tube(s, [[42, 46], [43, 52], [43, 57.6]], 2.6, 2.2, m.furD); tube(s, [[20, 46], [22, 52], [20, 57.6]], 2.8, 2.2, m.furD);
  s.ell(30, 43, 14, 8, m.fur); s.ell(19, 45, 7, 8, m.fur); soft(s, m.fur, 28, 38, 16, 12);
  swap(s, m.fur, m.belly, (x, y) => y > 47 && x > 18 && x < 44);
  tube(s, [[18, 46], [15, 53], [17, 57.6]], 3.6, 2.6, m.fur); s.ell(18.4, 58, 4, 1.8, m.fur);
  tube(s, [[40, 44], [40, 52], [41, 57.4]], 3.2, 2.6, m.fur); s.ell(43, 58, 4.4, 2, m.fur); contact(s, m.fur, m.furD, 1);
  fur(s, m.fur, 1, [14, 36, 44, 52], .7, 3);
  sxHood(s, m, 45, 28, true);
  s.ell(47, 31, 7.6, 7, m.fur); s.ell(52.6, 34, 3.6, 3, m.muz); soft(s, m.fur, 45, 29, 9, 8, { min: 2 });
  s.outline();
  toes(s, 43.6, 58.6, 3, 1.5); toes(s, 18.6, 58.6, 3, 1.5);
  eye(s, 49.4, 30.4, { rx: 1.3, ry: 1.5, iris: '#e8b030', look: .3 }); stroke(s, 47.4, 27, 51.4, 26.2, '#6a4a22', .45);
  fe(s, 56, 32.6, 1, .8, '#6a3a2a'); stroke(s, 55.6, 35.6, 52, 36, '#5a3a22', .3); };

/* the will-o'-wisp: a small cold light, a pale green flame with a sly face, trailing wisps below and a tiny lantern on
   a tendril, leading walkers into the deep water */
const wwMats = s => mats(s, { flame: ['#2a8a4a', '#5ac85a', '#9be07a', '#d8ffb8', '#ffffff'], tail: ['#1e6a3a', '#3a9a4a', '#6ac860', '#a8f090', '#e8ffe0'], lamp: ['#3a3020', '#6a5a3a', '#8a7a50', '#b8a878', '#e8d8b0'], light: ['#d8a030', '#f0c850', '#ffe890', '#fff4c8', '#ffffff'] });
const wwF = s => { const m = wwMats(s);
  tube(s, [[32, 38], [29, 46], [34, 52], [30, 58]], 6, .6, m.tail); relight(s, m.tail, 30, 44, 6, 10);
  s.ell(32, 32, 11, 11, m.flame); flame(s, m.flame, 32, 26, 18, 7, 3); soft(s, m.flame, 29, 28, 13, 14, { min: 2 });
  tube(s, [[42, 34], [48, 38], [50, 42]], .7, .5, m.tail); s.rect(48, 42, 5, 6, m.lamp); s.ell(50.5, 45, 1.6, 2, m.light, { flat: 3 }); s.rect(48.6, 41, 4, 1, m.lamp);
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 4, 31, 1.4, 1.8, '#1a3a24'); fe(s, 32 + d * 4 - .4, 30.4, .5, .5, WHITE); }
  stroke(s, 29, 36.4, 32, 37.6, '#1a3a24', .35); stroke(s, 32, 37.6, 35.4, 35.8, '#1a3a24', .35);
  motes(s, 8, 31, '#9be07a', [6, 6, 58, 60], '#d8ffb8'); };
const wwS = s => { const m = wwMats(s);
  tube(s, [[30, 34], [20, 40], [12, 36], [4, 40]], 6, .6, m.tail); relight(s, m.tail, 22, 34, 10, 6);
  s.ell(34, 32, 10, 10, m.flame); flame(s, m.flame, 34, 26, 18, 7, -6); soft(s, m.flame, 32, 28, 12, 13, { min: 2 });
  tube(s, [[42, 34], [47, 38], [49, 42]], .7, .5, m.tail); s.rect(47, 42, 5, 6, m.lamp); s.ell(49.5, 45, 1.6, 2, m.light, { flat: 3 }); s.rect(47.6, 41, 4, 1, m.lamp);
  s.outline();
  fe(s, 39, 31, 1.4, 1.8, '#1a3a24'); fe(s, 38.6, 30.4, .5, .5, WHITE); stroke(s, 37, 36.6, 41, 35.4, '#1a3a24', .35);
  motes(s, 8, 33, '#9be07a', [4, 6, 60, 60], '#d8ffb8'); };

/* ================================ DRAGONS ================================ */
/* pal: scales (hide), the belly plates, the wing skin and its arm, the horns, the glow in the throat and the eye */
const DRAKE = { hide: '#58a26e', belly: '#e8d890', skin: '#a8603a', arm: '#3e7a50', horn: '#e8dcc0', glow: '#ff9a3a', iris: '#ffd040', spine: '#3e7a50' };
const WYVERN = { hide: '#b8a8e0', belly: '#f0ecff', skin: '#8a9ad8', arm: '#8a7ab8', horn: '#f4f0e0', glow: '#bfe8ff', iris: '#5ac8ff', spine: '#7a6aa8' };
const WYRM = { hide: '#f07a4a', belly: '#ffe0a0', skin: '#e0b040', arm: '#c85a30', horn: '#fff0c0', glow: '#ffd050', iris: '#3a2a10', spine: '#c84a2a' };
const drMats = (s, p) => mats(s, { hide: [p.hide, { lo: .4 }], hideD: mix(p.hide, '#140c20', .38), belly: [p.belly, { lo: .3 }], skin: [p.skin, { lo: .38 }], arm: p.arm, horn: [p.horn, { lo: .32 }], spine: p.spine });
const plates = (s, m, box, ux = 0, uy = 1) => bars(s, m.belly, m.hideD, 1, ux, uy, 3, .45, box);
const spines = (s, m, pts) => { for (const [x, y, h, l] of pts) s.poly([[x - 1.4, y + .6], [x + (l || 0), y - h], [x + 1.4, y + .6]], m.spine); };
const drClaws = (s, pts) => { for (const [x, y, d] of pts) for (let i = -1; i <= 1; i++) stroke(s, x + i * 1.2, y, x + i * 1.2 + (d || 0) * .8, y + 1.4, '#f0e8d8', .3); };
/* the drake: four legs, a long neck and tail, membrane wings half raised, a ridge of spines, horns swept back and a
   throat that glows with the ember in it */
const drakeSide = p => s => { const m = drMats(s, p);
  batWing(s, { skin: mats(s, { k: mix(p.skin, '#140c20', .3) }).k, arm: m.hideD }, 34, 32, -1, .9);
  tube(s, [[40, 44], [43, 51], [42, 57.4]], 2.6, 2, m.hideD); tube(s, [[20, 44], [17, 51], [19, 57.4]], 3, 2, m.hideD);
  tube(s, [[18, 40], [10, 44], [5, 49], [3, 54]], 4.6, 1, m.hide); s.poly([[0, 52.6], [3, 50.6], [6, 54], [3, 57.6]], m.spine);
  s.ell(29, 41, 14, 8, m.hide); s.ell(38, 38, 7, 8.4, m.hide); s.ell(19, 41, 7, 7.6, m.hide); soft(s, m.hide, 26, 35, 18, 12, { max: 3 });
  swap(s, m.hide, m.belly, (x, y) => y > 44.6 && x > 18 && x < 44); plates(s, m, [16, 44, 46, 50], 1, 0);
  tube(s, [[40, 36], [45, 28], [46.4, 21]], 4.8, 3.8, m.hide); swap(s, m.hide, m.belly, (x, y) => x > 44 && y > 22 && y < 38 && x - 44 > (38 - y) * .1);
  tube(s, [[22, 44], [26, 50], [23, 58]], 4.4, 2.4, m.hide); tube(s, [[36, 44], [37, 51], [37, 58]], 3, 2.2, m.hide); contact(s, m.hide, m.hideD, 1);
  /* the head: a heavy skull, a long upper jaw to the nostril, the lower jaw hinged under the cheek with a pale throat */
  s.poly([[45, 21], [52, 21.4], [60.4, 21.8], [59.4, 24.2], [52.6, 25.8], [47, 25]], m.belly);
  s.ell(49.4, 17.4, 6.6, 5.8, m.hide); s.poly([[51, 12.4], [57.4, 13.8], [62.6, 16.8], [62.8, 19.6], [60.4, 21.4], [52, 22]], m.hide);
  s.poly([[49.4, 21.6], [53, 23.2], [59.6, 22.4], [58.4, 24.4], [52.6, 25.6], [48, 24.4]], m.hide);
  soft(s, m.hide, 50, 15, 10, 8, { min: 2 }); contact(s, m.hide, m.belly, 1);
  s.poly([[45.6, 20.6], [41.4, 22.6], [45.4, 23.4]], m.spine); s.poly([[46.4, 23.6], [43, 26.4], [47.2, 25.8]], m.spine);
  tube(s, [[46, 14.4], [41, 10.6], [35.6, 10.2]], 1.9, .6, m.horn); tube(s, [[48, 12.8], [45, 7], [41, 4.6]], 1.8, .6, m.horn);
  spines(s, m, [[44, 26, 3, -1], [41, 31, 3.4, -1], [34, 33, 3.6, -1], [27, 33.4, 3.6, -1], [20, 34.6, 3.2, -1], [13, 38.6, 2.6, -1]]);
  batWing(s, m, 32, 33, -1, .82, { fold: true });
  s.outline();
  drClaws(s, [[23.4, 58.4, 1], [37.4, 58.4, 1]]);
  glow(s, 46.4, 30, p.glow, 1.6, 2.4); fe(s, 61.4, 17.4, .6, .45, NOSE);
  /* the mouth from the hinge to the tip, two fangs over the lip, a heavy brow over the eye */
  stroke(s, 50.4, 22, 55, 22.2, '#1a1010', .35); stroke(s, 55, 22.2, 60.6, 21.4, '#1a1010', .35); for (const x of [55.4, 58.8]) stroke(s, x, 21.6, x + .2, 23, '#f0e8d8', .3);
  eye(s, 52, 16.4, { rx: 1.3, ry: 1.3, iris: p.iris, ink: '#1a0a04', look: .3 }); stroke(s, 49.4, 14, 54.6, 14.8, '#1a1010', .5); stroke(s, 54.6, 14.8, 55.6, 15.8, '#1a1010', .4); };
const drakeFront = p => s => { const m = drMats(s, p);
  batWing(s, m, 24, 34, -1, .9); batWing(s, m, 40, 34, 1, .9);
  tube(s, [[40, 50], [48, 54.6], [55, 56.4], [58.6, 56]], 3.4, 1, m.hide); s.poly([[57.4, 55.4], [61, 52.6], [63.4, 56.4], [60, 58.6]], m.spine); /* the tail down to the ground behind, its spade showing past the right hind foot, as in profile */
  /* the hind legs straight under the haunches as they stand in profile (12 Dec 2026), not thrown out to the sides */
  for (const d of [-1, 1]) tube(s, [[32 + d * 9.6, 44], [32 + d * 11, 51], [32 + d * 10.6, 58]], 3.4, 2.4, m.hideD);
  s.ell(32, 44, 12, 10, m.hide); soft(s, m.hide, 29, 40, 15, 12, { max: 3 });
  s.ell(32, 44, 6.4, 9, m.belly); plates(s, m, [24, 34, 40, 54]);
  for (const d of [-1, 1]) tube(s, [[32 + d * 7, 46], [32 + d * 7.6, 52], [32 + d * 7.4, 58]], 3.4, 2.6, m.hide);
  tube(s, [[32, 38], [32, 26]], 5, 4, m.hide); s.ell(32, 32, 3, 6, m.belly);
  s.ell(32, 20, 7, 6.4, m.hide); s.ell(32, 25, 5, 3.6, m.hide); soft(s, m.hide, 30, 18, 9, 8, { min: 2 });
  for (const d of [-1, 1]) tube(s, [[32 + d * 4.6, 16], [32 + d * 9, 10], [32 + d * 10, 6]], 1.5, .5, m.horn);
  spines(s, m, [[32, 14.4, 3]]);
  /* modelled light: the barrel, the far legs set back, the near legs as columns under the chest's shadow, the neck a
     column under the head's shadow, the skull and the muzzle nearest the eye with the specular on the snout */
  vol(s, m.hide, 32, 43.4, 12, 10.4, { max: 3, grow: 1.06 });
  for (const d of [-1, 1]) cyl(s, m.hideD, [[32 + d * 9.6, 46], [32 + d * 11, 51], [32 + d * 10.6, 58]], 3.4, { far: true, pad: .4 });
  vol(s, m.belly, 32, 43, 6.4, 9, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) { const lx = 32 + d * 7.2; cyl(s, m.hide, [[32 + d * 7, 44], [32 + d * 7.6, 52], [32 + d * 7.4, 58]], 3.4, { pad: .3, keep: (px, py) => py > 44.4 + 3 * ((px - lx) / 3.6) ** 2 });
    occ(s, m.hide, (px, py) => py > 46 && Math.abs(px - (32 + d * 7.3 - d * 3.9)) < .55, [32 + d * 3.4 - 1, 46, 32 + d * 3.4 + 1, 57]); }
  occ(s, m.hide, (px, py) => Math.abs(px - 32) < 2.2 && py > 50, [28, 50, 36, 58]);
  cyl(s, m.hide, [[32, 38], [32, 26]], 5, { pad: .3, box: [0, 26, 64, 38] }); vol(s, m.belly, 32, 32, 3, 6, { grow: 1.1 });
  castUnder(s, [m.hide, m.belly], 32, 21, 7, 6.6, 2, 1, .7);
  vol(s, m.hide, 32, 19.6, 7, 6.4, { hi: .98, grow: 1.04, box: [0, 0, 64, 23] }); vol(s, m.hide, 32, 24.6, 5, 3.6, { hi: .97, box: [0, 22.6, 64, 30] });
  hot(s, m.hide, 30.6, 24, .9, .5); castUnder(s, m.hide, 32, 25, 5, 3.4, 1.2, 1, .7);
  for (const d of [-1, 1]) { socket(s, m.hide, 32 + d * 3.6, 19, 2, 1.8); cyl(s, m.horn, [[32 + d * 4.6, 16], [32 + d * 9, 10], [32 + d * 10, 6]], 1.5, { taper: .35, pad: .3, rings: [2.2, .5] });
    occ(s, m.hide, (px, py) => Math.hypot(px - (32 + d * 4.8), py - 16.6) < 1.5, [32 + d * 4.8 - 2, 14, 32 + d * 4.8 + 2, 19]); }
  s.outline();
  drClaws(s, [[24.6, 58.4], [39.4, 58.4], [21.4, 58.4], [42.6, 58.4]]);
  glow(s, 32, 34, p.glow, 1.8, 2.6);
  for (const d of [-1, 1]) { eye(s, 32 + d * 3.6, 19, { rx: 1.1, ry: 1.2, iris: p.iris, ink: '#1a0a04' }); stroke(s, 32 + d * 6, 16.6, 32 + d * 1.6, 17.6, '#1a1010', .45); fe(s, 32 + d * 1.6, 26, .5, .4, NOSE); } };
/* the wyvern: two strong legs and a long tail, its wings are its arms, held out from the shoulders with a thumb claw at
   each wrist; a crest down the back of its head */
const wyvSide = p => s => { const m = drMats(s, p);
  batWing(s, { skin: mats(s, { k: mix(p.skin, '#140c20', .3) }).k, arm: m.hideD }, 36, 28, -1, 1);
  tube(s, [[32, 44], [35, 50], [32, 54], [34, 57.4]], 3, 2, m.hideD);
  tube(s, [[24, 42], [14, 48], [6, 51], [2, 55]], 5, 1, m.hide); s.poly([[0, 53.6], [2, 51], [5, 54.6], [2, 58.4]], m.spine);
  s.ell(32, 38, 9, 11, m.hide); soft(s, m.hide, 30, 32, 12, 14, { max: 3 });
  swap(s, m.hide, m.belly, (x, y) => x > 34 && y > 30); plates(s, m, [34, 28, 44, 50]);
  tube(s, [[26, 42], [30, 50], [26, 54], [28, 57.4]], 5, 2.4, m.hide); contact(s, m.hide, m.hideD, 1);
  tube(s, [[36, 30], [42, 22], [44, 16]], 4.2, 3, m.hide); swap(s, m.hide, m.belly, (x, y) => x > 43 && y > 17 && y < 30);
  s.ell(47, 14, 5.4, 4.4, m.hide); s.poly([[49, 11], [60, 14], [59.6, 17.4], [50, 18.4]], m.hide); soft(s, m.hide, 46, 12, 8, 6, { min: 2 });
  for (let i = 0; i < 4; i++) s.poly([[44 - i * 2, 12 + i * 2], [38 - i * 2.4, 8 + i * 3], [43 - i * 2, 14 + i * 2]], m.spine);
  tube(s, [[46, 11], [43, 5]], 1.2, .5, m.horn);
  batWing(s, m, 33, 30, -1, .92);
  s.outline();
  drClaws(s, [[28.4, 58.4, 1], [34.4, 58.4, 1]]);
  fe(s, 59, 14.4, .5, .4, NOSE); stroke(s, 51, 17.4, 59, 16.8, '#1a1010', .3); glow(s, 44, 22, p.glow, 1, 1.6);
  eye(s, 49, 12.8, { rx: 1.1, ry: 1.1, iris: p.iris, ink: '#0a1424', look: .3 }); stroke(s, 46.6, 10.8, 51, 11.4, '#1a1010', .45); };
const wyvFront = p => s => { const m = drMats(s, p);
  batWing(s, m, 26, 30, -1, 1.02); batWing(s, m, 38, 30, 1, 1.02);
  tube(s, [[38, 50], [48, 54], [54, 57]], 3.6, 1, m.hide); s.poly([[53, 54.4], [58, 53.4], [58, 58.8], [54, 59]], m.spine);
  s.ell(32, 40, 9, 12, m.hide); soft(s, m.hide, 30, 35, 11, 14, { max: 3 });
  s.ell(32, 41, 5, 10, m.belly); plates(s, m, [26, 30, 38, 52]);
  /* matched to the profile (owner, 12 Dec 2026): standing on its two legs under the hips as it stands in profile, the
     far (left) leg in shadow, not squatting with the thighs thrown out */
  for (const d of [1, -1]) { tube(s, [[32 + d * 5, 44], [32 + d * 6.2, 50], [32 + d * 5.4, 54], [32 + d * 5.8, 57.4]], 4.2, 2.2, d > 0 ? m.hideD : m.hide); }
  tube(s, [[32, 32], [32, 22]], 4.2, 3.4, m.hide); s.ell(32, 27, 2.4, 4.6, m.belly);
  s.ell(32, 16, 6.4, 5.8, m.hide); s.ell(32, 21, 4.4, 3.4, m.hide); soft(s, m.hide, 30, 14, 8, 8, { min: 2 });
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) s.poly([[32 + d * (3 + i * 1.6), 12 + i], [32 + d * (8 + i * 2.4), 6 + i * 2.6], [32 + d * (5 + i * 1.6), 13 + i * 1.4]], m.spine);
  /* modelled light: the body an egg lit from the top left, the thighs as their own rounds under it, the shins as
     columns, the neck under the head's shadow, the head and muzzle with the specular on the snout */
  vol(s, m.hide, 32, 39, 9, 12, { max: 3, grow: 1.04, box: [0, 26, 64, 47] }); vol(s, m.belly, 32, 40, 5, 10, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) cyl(s, d > 0 ? m.hideD : m.hide, [[32 + d * 5, 44], [32 + d * 6.2, 50], [32 + d * 5.4, 54], [32 + d * 5.8, 57.4]], 3.6, { pad: .4, box: [0, 47, 64, 64], far: d > 0 });
  castUnder(s, m.hide, 32, 39, 9, 11.4, 1.6, 1, .8); occ(s, m.hide, (px, py) => Math.abs(px - 32) < 1.6 && py > 49, [29, 49, 35, 58]);
  cyl(s, m.hide, [[32, 32], [32, 22]], 4.2, { pad: .3, box: [0, 22, 64, 31] }); vol(s, m.belly, 32, 27, 2.4, 4.6, { grow: 1.1 });
  castUnder(s, [m.hide, m.belly], 32, 17, 6.4, 5.8, 1.8, 1, .7);
  vol(s, m.hide, 32, 15.6, 6.4, 5.8, { hi: .98, grow: 1.04, box: [0, 0, 64, 19] }); vol(s, m.hide, 32, 20.6, 4.4, 3.4, { hi: .97, box: [0, 18.6, 64, 26] });
  hot(s, m.hide, 30.8, 20, .8, .5); castUnder(s, m.hide, 32, 21, 4.4, 3.2, 1.2, 1, .7);
  for (const d of [-1, 1]) socket(s, m.hide, 32 + d * 3.4, 15, 1.9, 1.8);
  s.outline();
  drClaws(s, [[26.2, 58.4], [37.8, 58.4]]);
  glow(s, 32, 28, p.glow, 1.2, 1.8);
  for (const d of [-1, 1]) { eye(s, 32 + d * 3.4, 15, { rx: 1.1, ry: 1.2, iris: p.iris, ink: '#0a1424' }); fe(s, 32 + d * 1.4, 22, .5, .4, NOSE); } };
/* a membrane wing folded in profile (the wyrmling at rest), facing right: from the shoulder (x, y) the upper arm rises
   forward to the elbow, the forearm runs back along the top of the back to the wrist (its thumb claw up), and four
   finger bones fold down and back from the wrist with the membrane hanging between them in scallops. The forearm is
   the leading edge and takes the light along its top; each panel of skin is lit like a shallow fold, bright under the
   bone above it and darker into the crease before the next; o.lift raises the whole wing off the back */
const FW = { E: [3, -6.6], W: [-16.4, -4.6], T: [-17.8, -7.4], F: [[-21.6, 3], [-17.4, 6.6], [-11.4, 7.8], [-5, 6.2]] };
const foldWing = (s, m, x, y, sc = 1, o = {}) => { const P = ([u, v]) => [x + u * sc, y + v * sc - (o.lift || 0)], S = P([0, 0]), E = P(FW.E), W = P(FW.W), F = FW.F.map(P);
  const mid = (a, b) => { const q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [q[0] + (W[0] - q[0]) * .2, q[1] + (W[1] - q[1]) * .2]; };
  const poly = [S, E, W, F[0], mid(F[0], F[1]), F[1], mid(F[1], F[2]), F[2], mid(F[2], F[3]), F[3], P([-1, 3.4])];
  s.poly(poly, m.skin);
  /* the panels: lit near the bone that bounds them above, a crease of shadow along the bone below; the leading
     edge (under the forearm) brightest */
  const bones = [[E, W], ...F.map(f => [W, f])], segD = (px, py, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); return [Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t), (px - a[0]) * dy - (py - a[1]) * dx]; };
  paint(s, m.skin, m.skin, 2, () => true, [Math.min(...poly.map(p => p[0])) - 1, Math.min(...poly.map(p => p[1])) - 1, Math.max(...poly.map(p => p[0])) + 1, Math.max(...poly.map(p => p[1])) + 1]);
  A.fineEach(s, W[0] - 8, E[1] - 3, S[0] + 6, F[2][1] + 3, (px, py, X, Y) => { const i = Y * s.W + X; if (s.m[i] !== m.skin || !(s.l[i] > 0)) return;
    const dF = segD(px, py, bones[0])[0]; let st = dF < 1.3 * sc ? (o.far ? 3 : 4) : dF < 3 * sc ? 3 : 2;
    /* the crease: just behind (below-left of) each finger bone the skin folds under it */
    for (let k = 1; k < bones.length; k++) { const [dd, side] = segD(px, py, bones[k]); if (dd < 1.4 * sc && side < 0) st = 1; else if (dd < 1.1 * sc && side >= 0) st = Math.max(st, 3); }
    /* the trailing edge, furthest from the light, a step down */
    const tail = poly.slice(3, 10), near = Math.min(...tail.slice(1).map((q, k) => segD(px, py, [tail[k], q])[0]));
    if (near < 1 * sc && st > 1) st -= 1;
    if (o.far && st > 1) st -= 1; s.l[i] = st; });
  /* the bones: the arm and forearm thick and lit along the top, the fingers thin, a thumb claw at the wrist */
  tube(s, [S, E, W], 1.25 * sc, .85 * sc, m.arm); for (const f of F) tube(s, [W, f], .6 * sc, .35 * sc, m.arm);
  if (o.thumb !== false) tube(s, [W, P(FW.T)], .6 * sc, .32 * sc, m.arm);
  cyl(s, m.arm, [S, E, W], 1.25 * sc, { pad: .3, max: o.far ? 3 : 4 });
  return { S, E, W, F, poly }; };
/* the wyrmling: a baby wyrm that thinks it is a lap dog: a big head on a round body, stubby wings, a curled tail, a
   puff of flame from one nostril */
const wyrmF = s => { const p = WYRM, m = drMats(s, p), F = mats(s, { f: FIRE }).f;
  /* matched to the profile (owner, 12 Dec 2026): the stubby wings folded on its back as they lie in profile (their
     wrists showing over the shoulders, the skin hanging down the flanks), the horns swept back so their tips rise no
     higher than the profile's */
  for (const d of [-1, 1]) { const W = [[32 + d * 6.6, 41], [32 + d * 11.4, 35.6], [32 + d * 14.6, 39.4], [32 + d * 14, 45], [32 + d * 12.4, 43], [32 + d * 11.6, 47], [32 + d * 9, 45.4]];
    s.poly(W, m.skin); relight(s, m.skin, 32 + d * 9, 38, 6, 6, { max: 3 }); tube(s, [[32 + d * 7, 42], [32 + d * 11.4, 35.6], [32 + d * 14.6, 39.4]], .9, .6, m.arm); tube(s, [[32 + d * 11.4, 35.6], [32 + d * 12.4, 43]], .45, .35, m.arm); }
  tube(s, [[40, 54], [50, 56], [54, 50], [50, 46]], 3.4, 1, m.hide); s.poly([[48, 44], [52, 42], [53, 47]], m.spine);
  s.ell(32, 48, 12, 10, m.hide); soft(s, m.hide, 29, 44, 14, 12, { max: 3 });
  s.ell(32, 50, 7, 7, m.belly); plates(s, m, [24, 42, 40, 58]);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 8, 52], [32 + d * 9, 57.4]], 3.6, 3, m.hide); s.ell(32 + d * 9.6, 58, 4, 1.8, m.hide); }
  s.ell(32, 30, 11, 9.4, m.hide); s.ell(32, 36, 6.4, 4, m.hide); soft(s, m.hide, 29, 27, 12, 11, { min: 2 });
  for (const d of [-1, 1]) tube(s, [[32 + d * 6, 24], [32 + d * 9.4, 21], [32 + d * 11, 19.4]], 1.6, .6, m.horn);
  /* modelled light: the round body, belly and feet as their own volumes, the chin's shadow on the chest, the big round
     head and the muzzle in front of it with the specular on the snout, the eyes in their sockets, horns ridged */
  vol(s, m.hide, 32, 47.4, 12, 10, { max: 3, grow: 1.04 }); vol(s, m.belly, 32, 50, 7, 7, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) { cyl(s, m.hide, [[32 + d * 8, 53], [32 + d * 9, 57]], 3.2, { pad: .3, box: [0, 52.6, 64, 64] }); vol(s, m.hide, 32 + d * 9.6, 58, 4, 1.8, { grow: 1.2, box: [0, 56.6, 64, 64] }); }
  castUnder(s, [m.hide, m.belly], 32, 30, 11, 9.4, 2, 1, .7); occ(s, m.hide, (px, py) => Math.abs(px - 32) < 2.4 && py > 55, [28, 55, 36, 60]);
  vol(s, m.hide, 32, 29.4, 11, 9.4, { hi: .98, grow: 1.03, box: [0, 0, 64, 34] }); vol(s, m.hide, 32, 35.6, 6.4, 4, { hi: .97, box: [0, 33, 64, 41] });
  hot(s, m.hide, 30, 34.6, 1.1, .6); castUnder(s, m.hide, 32, 36, 6.4, 3.8, 1.3, 1, .75);
  for (const d of [-1, 1]) { socket(s, m.hide, 32 + d * 5, 29.4, 2.2, 2.3); cyl(s, m.horn, [[32 + d * 6, 24], [32 + d * 9.4, 21], [32 + d * 11, 19.4]], 1.6, { taper: .35, pad: .3, rings: [2, .5] }); }
  flame(s, F, 40, 37, 7, 1.8, 4);
  s.outline();
  drClaws(s, [[22.4, 58.6], [41.6, 58.6]]);
  for (const d of [-1, 1]) { eye(s, 32 + d * 5, 29.4, { rx: 1.8, ry: 2.2, light: '#fff0d0' }); fe(s, 32 + d * 1.8, 36, .5, .45, NOSE); }
  stroke(s, 28, 38.6, 32, 39.6, '#5a1a10', .35); stroke(s, 32, 39.6, 36, 38.6, '#5a1a10', .35); };
const wyrmS = s => { const p = WYRM, m = drMats(s, p), F = mats(s, { f: FIRE }).f;
  /* the far wing folded from its shoulder, a step behind and above the near one */
  foldWing(s, { skin: mats(s, { k: [mix(p.skin, '#140c20', .3), { lo: .4 }] }).k, arm: m.hideD }, 37.6, 39.4, .9, { far: true, thumb: false, lift: .4 });
  tube(s, [[20, 50], [10, 54], [6, 48], [10, 44]], 3.6, 1, m.hide); s.poly([[10, 40], [13, 43], [8, 45]], m.spine);
  tube(s, [[36, 51], [37, 58]], 3, 2.4, m.hideD);
  s.ell(28, 47, 12, 8.4, m.hide); soft(s, m.hide, 26, 42, 14, 11, { max: 3 });
  swap(s, m.hide, m.belly, (x, y) => ((x - 30) / 11) ** 2 + ((y - 47) / 8.6) ** 2 <= 1 && y > 49.6 + Math.abs(x - 31) * .16 && x > 19 && x < 41); plates(s, m, [19, 47, 41, 56], 1, 0);
  s.ell(24.6, 50.4, 5.4, 5, m.hide); s.ell(38.4, 50.6, 3.8, 4, m.hide);
  tube(s, [[24, 51], [26, 57.4]], 3.4, 2.8, m.hide); s.ell(28, 58, 4, 1.8, m.hide); tube(s, [[38, 51], [40, 57.4]], 3, 2.4, m.hide); s.ell(41.4, 58, 3.4, 1.6, m.hide); contact(s, m.hide, m.belly, 1);
  /* modelled light on the body: the round barrel, the haunch and the shoulder as their own volumes, the legs as cylinders */
  vol(s, m.hide, 28, 46, 12, 8.4, { max: 3, grow: 1.05 }); vol(s, m.belly, 30, 49, 10, 6, { max: 3, grow: 1.4 });
  vol(s, m.hide, 24.6, 50, 5.4, 5, { grow: 1.02 }); vol(s, m.hide, 38.4, 50.4, 3.8, 4, { grow: 1.02 });
  cyl(s, m.hide, [[24.4, 53], [26, 57.4]], 3, { pad: .2, box: [0, 53, 64, 64] }); cyl(s, m.hide, [[38.6, 53], [40, 57.4]], 2.6, { pad: .2 });
  castUnder(s, m.hide, 24.6, 50, 5.4, 5, 1.2, 1, .7); contact(s, m.hide, m.hideD, 1);
  s.ell(42, 32, 10, 9, m.hide); s.ell(50, 36, 5.4, 4.4, m.hide); soft(s, m.hide, 40, 29, 11, 10, { min: 2 });
  vol(s, m.hide, 42, 31.4, 10, 9, { grow: 1.02, max: 3 }); cyl(s, m.hide, [[45, 34.6], [55, 35.8]], 4.4, { box: [47.4, 0, 64, 64], pad: .3, tilt: -.15 }); hot(s, m.hide, 52.6, 33.2, .8, .45);
  castUnder(s, m.hide, 44, 33, 9, 8.6, 1.6, 1, .6);
  tube(s, [[38, 25], [33, 20], [30, 19]], 1.6, .6, m.horn); cyl(s, m.horn, [[38, 25], [33, 20], [30, 19]], 1.6, { taper: .4, pad: .3 });
  occ(s, m.hide, (px, py) => Math.hypot(px - 37.6, py - 25.8) < 1.6, [35, 23, 40, 28]);
  spines(s, m, [[34, 39, 3, -1], [26, 39.6, 3, -1], [18, 42, 2.6, -1]]);
  /* the near wing: its arm rooted at the shoulder behind the neck, folded back along the body over the flank, with a
     cast shadow on the hide below its trailing edge so it sits clear of the back */
  const NW = foldWing(s, m, 35.4, 41.2, 1);
  occ(s, [m.hide, m.belly], (px, py) => { for (let k = 4; k < NW.poly.length; k++) { const [ax, ay] = NW.poly[k - 1], [bx, by] = NW.poly[k]; if (px >= Math.min(ax, bx) - .5 && px <= Math.max(ax, bx) + .5) { const t = bx === ax ? 0 : (px - ax) / (bx - ax), ey = ay + (by - ay) * Math.max(0, Math.min(1, t)); if (py > ey && py < ey + 2.2) return true; } } return false; }, [10, 38, 40, 52]);
  contact(s, [m.arm, m.skin], m.hide, 0); contact(s, [m.arm, m.skin], m.spine, 1);
  flame(s, F, 56.6, 35, 7, 1.8, 3);
  s.outline();
  drClaws(s, [[28, 58.6, 1], [41.6, 58.6, 1]]);
  eye(s, 45, 30.4, { rx: 1.8, ry: 2.2, light: '#fff0d0', look: .4 }); fe(s, 54.4, 34.4, .5, .45, NOSE); stroke(s, 46, 39, 52, 38.6, '#5a1a10', .35); };
/* tower floors (towers.js tw_<town>_<n>): the floor's creature in its tower's livery; the Cinder Stack's drake in
   Forge-Mother Ashka's iron and ember, the Bell Tower of the Winds' wyvern in the Last Bellringer's linen and brass */
const DRAKE_CINDER = { hide: '#5a5a62', belly: '#e0703a', skin: '#8a3a2a', arm: '#3e3e46', horn: '#ffb040', glow: '#ffd060', iris: '#ffb040', spine: '#e0703a' };
const WYVERN_BELL = { hide: '#d8d0b0', belly: '#f4f0e0', skin: '#c8a04a', arm: '#a89a70', horn: '#c8a04a', glow: '#bfe8ff', iris: '#3a5a8a', spine: '#c8a04a' };
/* the floors' 64 x 64 views carry a fine surface grain at the stage's detail (batch 3's floorGrain): short strokes one
   step down their own ramp by a fixed hash, inside a colour only */
const floorGrain = (s, ramps) => { const t = s && (s.big && s.K > 1 ? s.big : s); if (!t || !t.render || t.grained || !ramps) return s; const down = new Map();
  for (const r of ramps) for (let i = 1; i < 5; i++) if (r[i] && !down.has(String(r[i]).toLowerCase())) down.set(String(r[i]).toLowerCase(), i === 1 ? r[2] : r[i - 1]);
  const r0 = t.render; t.grained = true;
  t.render = o => { const src = r0.call(t, o); if (!src || !src.length) return src; const W = t.w * t.h === src.length ? t.w : Math.round(Math.sqrt(src.length)), H = Math.floor(src.length / W), out = src.slice();
    const at = (X, Y) => src[Y * W + X];
    for (let Y = 1; Y < H - 1; Y++) { const band = Y >> 1; for (let X = 1; X < W - 1; X++) { const c = at(X, Y); if (!c || hash(band, X * 7 + 3) * 9 >= 1) continue;
      const d = down.get(String(c).toLowerCase()); if (!d || at(X - 1, Y) !== c || at(X + 1, Y) !== c || at(X, Y - 1) !== c || at(X, Y + 1) !== c) continue; out[Y * W + X] = d; } }
    return out; };
  return s; };
const grainBig = id => { for (const v of ['front', 'side']) { const g = A.BIG_VIEWS[v][id]; if (!g) continue;
  const h = () => { const s = g(); return floorGrain(s, s && (s.mats || (s.big && s.big.mats))); }; Object.assign(h, g); h.fin = true; A.BIG_VIEWS[v][id] = h; } };

/* ================================ COMPANIONS OF FABLE ================================ */
/* Acorn, the oak dryad: a little bark-bodied figure with an acorn's cap for a hat, oak-leaf hair, twig arms (one holding
   a bird's nest) and root feet */
const acMats = s => mats(s, { bark: ['#8a5a32', { lo: .4 }], barkD: '#5a3a22', cap: ['#7a5a32', { lo: .4 }], nut: ['#c8803a', { lo: .36 }], leaf: ['#5a9a3a', { lo: .38 }], nest: '#a88a5a', egg: '#c8e0f0' });
const acF = s => { const m = acMats(s);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4, 46], [32 + d * 5, 54], [32 + d * 8, 57.6]], 2.4, 1.4, m.barkD); tube(s, [[32 + d * 5, 55], [32 + d * 2, 58]], 1.2, .8, m.barkD); }
  s.poly([[24, 34], [40, 34], [38, 50], [26, 50]], m.bark); relight(s, m.bark, 28, 38, 10, 12); bars(s, m.bark, m.barkD, 1, 1, 0, 3, .6, [24, 34, 40, 50]);
  tube(s, [[24, 36], [17, 40], [13, 36]], 1.4, .8, m.barkD); tube(s, [[40, 36], [46, 42], [48, 44]], 1.4, .8, m.barkD);
  s.ell(49, 45, 4.6, 2.8, m.nest); s.ell(48, 43.6, 1.4, 1.2, m.egg); s.ell(50.4, 43.6, 1.4, 1.2, m.egg);
  for (const [x, y] of [[20, 22], [44, 22], [17, 28], [47, 28], [12, 36]]) s.ell(x, y, 3.4, 2.4, m.leaf);
  s.ell(32, 25, 10, 10, m.nut); soft(s, m.nut, 29, 22, 12, 12);
  s.ell(32, 17, 12, 6.4, m.cap); tube(s, [[32, 11], [33, 6]], 1, .7, m.barkD);
  paint(s, m.cap, m.cap, 1, (x, y) => ((Math.round(x * .7) + Math.round(y * .7)) % 2 === 0) && y > 13);
  /* modelled light */
  vol(s, m.nut, 32, 25.6, 10, 10, { hi: .98, grow: 1.04, box: [0, 20, 64, 40] }); hot(s, m.nut, 28.6, 28.6, 1, .6); castUnder(s, m.nut, 32, 17, 12, 6.4, 2.2, 1, .8);
  cyl(s, m.bark, [[32, 33], [32, 50]], 7.6, { pad: .4, max: 3 }); castUnder(s, m.bark, 32, 26, 10, 9.4, 1.8, 1, .7);
  for (const [x, y] of [[20, 22], [44, 22], [17, 28], [47, 28], [12, 36]]) vol(s, m.leaf, x, y, 3.4, 2.4, { grow: 1.2, max: x > 32 ? 3 : 4 });
  vol(s, m.cap, 32, 16, 12, 6.4, { grow: 1.04, max: 3 }); dim(s, m.cap, (x, y) => ((Math.round(x * .7) + Math.round(y * .7)) % 2 === 0) && y > 13, [19, 10, 45, 24]);
  for (const d of [-1, 1]) socket(s, m.nut, 32 + d * 3.6, 26, 1.7, 1.9);
  s.outline();
  eye(s, 28.4, 26, { rx: 1.2, ry: 1.5 }); eye(s, 35.6, 26, { rx: 1.2, ry: 1.5 });
  stroke(s, 30, 30.6, 34, 30.6, '#5a2a10', .35); fe(s, 26, 29, .9, .5, '#e88a6a'); fe(s, 38, 29, .9, .5, '#e88a6a');
  stroke(s, 27, 22.6, 30, 23.4, '#4a2a14', .4); stroke(s, 37, 22.6, 34, 23.4, '#4a2a14', .4); };
const acS = s => { const m = acMats(s);
  tube(s, [[30, 46], [28, 54], [24, 57.6]], 2.4, 1.4, m.barkD); tube(s, [[34, 46], [37, 54], [40, 57.6]], 2.4, 1.4, m.bark);
  s.poly([[26, 34], [38, 34], [37, 50], [27, 50]], m.bark); relight(s, m.bark, 30, 38, 8, 12); bars(s, m.bark, m.barkD, 1, 1, 0, 3, .6, [26, 34, 38, 50]);
  tube(s, [[30, 36], [24, 42], [20, 40]], 1.4, .8, m.barkD); tube(s, [[36, 36], [42, 41], [46, 42]], 1.4, .8, m.bark);
  s.ell(47, 43, 4.4, 2.6, m.nest); s.ell(46, 41.6, 1.4, 1.2, m.egg);
  for (const [x, y] of [[20, 24], [18, 30], [23, 18], [26, 32]]) s.ell(x, y, 3.4, 2.4, m.leaf);
  s.ell(33, 25, 9.4, 10, m.nut); soft(s, m.nut, 31, 22, 11, 12);
  s.ell(31, 17, 11.6, 6.4, m.cap); tube(s, [[31, 11], [30, 6]], 1, .7, m.barkD);
  paint(s, m.cap, m.cap, 1, (x, y) => ((Math.round(x * .7) + Math.round(y * .7)) % 2 === 0) && y > 13);
  s.outline();
  eye(s, 38, 26, { rx: 1.2, ry: 1.5, look: .3 }); stroke(s, 38, 30.6, 41, 30, '#5a2a10', .35); fe(s, 39.4, 29, .9, .5, '#e88a6a'); stroke(s, 36.4, 22.8, 39.6, 23.4, '#4a2a14', .4); };
/* Nugget, the pebble golem: a little rock creature, one river stone for a body and a smaller one for a head, stubby
   limbs of stone grown on at the shoulders and hips (joined, not loose pebbles), fists and flat feet, seams and pits in
   the stone, moss on the shoulders, a gem seam glinting in its chest */
const ngMats = s => mats(s, { st1: ['#8a8078', { lo: .4 }], st2: ['#6a625c', { lo: .4 }], st3: ['#a8988a', { lo: .38 }], moss: '#6a9a3a', gem: ['#4ab8d8', { hi: .45, gl: .85 }] });
const NG_SEAM = '#4a423c';
/* pits in the stone: a few pixels a step down, scattered by the hash */
const ngPits = (s, M, seed) => paint(s, M, M, 1, (px, py) => hash(Math.round(px * 1.2) + seed, Math.round(py * 1.3)) < .05);
const ngF = s => { const m = ngMats(s);
  /* legs from the hips to flat feet, arms from the shoulders to stone fists */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 6, 47], [32 + d * 7, 52], [32 + d * 7.4, 56]], 4.4, 3.6, m.st2); s.ell(32 + d * 8, 57, 5.2, 2.6, m.st2); }
  s.ell(32, 41, 12.6, 11, m.st1);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 10, 35], [32 + d * 13.6, 40], [32 + d * 15, 46]], 4, 3.2, m.st3); s.ell(32 + d * 15.2, 49, 4, 3.6, m.st3); }
  s.ell(32, 24.6, 9, 7.8, m.st3); /* the arms hang at its sides as in profile (12 Dec 2026) */
  soft(s, m.st1, 28, 34, 15, 13); soft(s, m.st3, 27, 22, 20, 30); relight(s, m.st2, 28, 50, 14, 10, { max: 3 });
  for (const M of [m.st1, m.st2, m.st3]) ngPits(s, M, 3);
  contact(s, m.st3, m.st1, 1); contact(s, m.st1, m.st2, 1);
  for (const d of [-1, 1]) s.ell(32 + d * 11, 33.4, 4.4, 1.7, m.moss);
  s.poly([[30, 38], [34, 36], [36, 41], [32, 44], [29, 42]], m.gem); relight(s, m.gem, 31, 38, 4, 4);
  /* modelled light */
  vol(s, m.st1, 32, 41, 12.6, 11, { max: 3, grow: 1.04 }); castUnder(s, m.st1, 32, 24.6, 9, 7.8, 2.2, 1, .8);
  vol(s, m.st3, 32, 24.6, 9, 7.8, { hi: .98, grow: 1.04, box: [0, 0, 64, 33] }); hot(s, m.st3, 28.6, 21, .9, .6); for (const d of [-1, 1]) socket(s, m.st3, 32 + d * 3.4, 24.4, 2, 1.9);
  for (const d of [-1, 1]) { cyl(s, m.st3, [[32 + d * 10, 35], [32 + d * 13.6, 40], [32 + d * 15, 46]], 4, { pad: .3, max: d > 0 ? 3 : 4, box: [0, 33, 64, 47] }); vol(s, m.st3, 32 + d * 15.2, 49, 4, 3.6, { grow: 1.1, box: [0, 46, 64, 54], max: d > 0 ? 3 : 4 });
    cyl(s, m.st2, [[32 + d * 6, 48], [32 + d * 7, 52], [32 + d * 7.4, 55]], 4.4, { pad: .3, max: 3, box: [0, 49, 64, 56] }); }
  castUnder(s, m.st2, 32, 41, 12.6, 10.6, 1.6, 1, .7); occ(s, m.st2, (px, py) => Math.abs(px - 32) < 2, [29, 50, 35, 60]);
  for (const M of [m.st1, m.st2, m.st3]) ngPits(s, M, 3);
  s.outline();
  /* seams where the stone has split and healed */
  stroke(s, 22.4, 42, 26, 44.6, NG_SEAM, .3); stroke(s, 26, 44.6, 27, 48.6, NG_SEAM, .3); stroke(s, 39.6, 46, 42.4, 43.6, NG_SEAM, .3); stroke(s, 36, 21, 38.6, 19.4, NG_SEAM, .3);
  for (const d of [-1, 1]) { stroke(s, 32 + d * 14, 48.2, 32 + d * 15.4, 49.2, NG_SEAM, .25); stroke(s, 32 + d * 6.6, 57.6, 32 + d * 7, 58.6, NG_SEAM, .25); stroke(s, 32 + d * 9, 57.6, 32 + d * 9.4, 58.6, NG_SEAM, .25); }
  for (const d of [-1, 1]) { fe(s, 32 + d * 3.4, 24.4, 1.2, 1.4, '#ffd870'); fe(s, 32 + d * 3.4, 24.4, .5, .6, '#fff8d8'); }
  stroke(s, 29.6, 28.6, 34.4, 28.6, '#3a3430', .4);
  for (const [x, y] of [[14, 20], [48, 18], [52, 26]]) { stroke(s, x, y, x + 1.2, y - .6, '#c8d8ff', .25); stroke(s, x + 1.6, y + .8, x + 2.4, y, '#c8d8ff', .25); } };
const ngS = s => { const m = ngMats(s), D = mats(s, { d: ['#5a534e', { lo: .4 }] }).d;
  /* the far arm and leg in shadow, then the body, the near leg, the head and the near arm hanging at its side */
  tube(s, [[35, 36], [39, 41], [40.6, 46]], 3.4, 2.8, D); s.ell(41, 48.6, 3.4, 3, D);
  tube(s, [[34, 47], [35, 52], [35.4, 56]], 4, 3.4, D); s.ell(37.6, 57, 4.8, 2.6, D);
  s.ell(30, 41, 11.4, 11, m.st1);
  tube(s, [[27, 47], [27.4, 52], [27.6, 56]], 4.4, 3.6, m.st2); s.ell(29.6, 57, 5.4, 2.6, m.st2);
  s.ell(34, 24.6, 8.6, 7.8, m.st3);
  tube(s, [[29, 35], [31.6, 41], [32.6, 46]], 3.8, 3.2, m.st3); s.ell(33.4, 48.6, 3.8, 3.4, m.st3);
  soft(s, m.st1, 26, 34, 14, 13); soft(s, m.st3, 29, 22, 18, 30); relight(s, m.st2, 25, 50, 10, 10, { max: 3 });
  for (const M of [m.st1, m.st2, m.st3]) ngPits(s, M, 7);
  contact(s, m.st3, m.st1, 0); contact(s, [m.st1, m.st2], D, 1); contact(s, m.st1, m.st2, 1);
  s.ell(30, 33.6, 5.6, 1.8, m.moss);
  s.poly([[37, 38], [39.6, 36.4], [40.6, 41], [38, 43]], m.gem); relight(s, m.gem, 38, 38, 3, 4);
  s.outline();
  stroke(s, 20.6, 40, 24, 44, NG_SEAM, .3); stroke(s, 29, 22, 31.6, 20.4, NG_SEAM, .3); stroke(s, 32.6, 48.6, 34.2, 49.4, NG_SEAM, .25); stroke(s, 31, 57.6, 31.4, 58.6, NG_SEAM, .25);
  fe(s, 38.6, 24.4, 1.2, 1.4, '#ffd870'); fe(s, 38.6, 24.4, .5, .6, '#fff8d8'); stroke(s, 37.4, 28.6, 41.8, 28.4, '#3a3430', .4);
  for (const [x, y] of [[18, 20], [46, 16], [50, 24]]) { stroke(s, x, y, x + 1.2, y - .6, '#c8d8ff', .25); stroke(s, x + 1.6, y + .8, x + 2.4, y, '#c8d8ff', .25); } };
/* Smudge (whiskers), the pocket shade: a cat of smoke, ears and long white whiskers, two lamp-yellow eyes, a stolen coin
   glinting. Face on (menus, the field guide, its basket and the hearth rug, where it sleeps) it lies curled down like a
   loaf on the ground, paws tucked in and its smoky tail wrapped round the front, a wisp rising off its back; in
   profile the same loaf from its right side (views matched 12 Dec 2026) */
const smMats = s => mats(s, { smoke: ['#4a4a5e', { lo: .42, cool: '#2a2a50' }], smokeL: ['#6a6a80', { lo: .4 }], coin: ['#e0b040', { hi: .4, gl: .8 }] });
const smF = s => { const m = smMats(s);
  /* the curled body, the head resting on the front of it */
  s.ell(33, 51, 17.4, 8, m.smoke); s.ell(45, 50, 6.6, 7.6, m.smoke);
  s.ell(30, 42.6, 10.4, 8.4, m.smoke); s.poly([[21, 38], [21.4, 26], [27.6, 35]], m.smoke); s.poly([[39, 38], [38.6, 26], [32.4, 35]], m.smoke);
  soft(s, m.smoke, 26, 38, 22, 18, { min: 1 });
  /* the paws tucked under the chin and the tail wrapped round them */
  for (const x of [26, 33.4]) s.ell(x, 55.8, 3, 2, m.smokeL);
  tube(s, [[49, 53], [44, 57], [34, 58.4], [22, 57.6], [16, 54.6], [14.4, 51]], 2.6, .7, m.smokeL); relight(s, m.smokeL, 26, 52, 20, 8, { max: 3 });
  contact(s, m.smokeL, m.smoke, 1);
  s.ell(43.6, 56.2, 2.4, 2.2, m.coin);
  /* modelled light */
  vol(s, m.smoke, 33, 50, 17.4, 8, { max: 2, grow: 1.04, box: [0, 48, 64, 64] }); vol(s, m.smoke, 45, 49.4, 6.6, 7.6, { max: 2, box: [40, 42, 64, 58] });
  castUnder(s, m.smoke, 30, 42.6, 10.4, 8.4, 2, 1, .75); vol(s, m.smoke, 30, 42, 10.4, 8.4, { max: 3, hi: 2, grow: 1.04, box: [0, 26, 64, 51] }); hot(s, m.smoke, 27.6, 44.8, .6, .4);
  for (const d of [-1, 1]) occ(s, m.smoke, (px, py) => Math.hypot(px - (30 + d * 6), py - 34.4) < 1.4, [30 + d * 6 - 2, 32, 30 + d * 6 + 2, 37]);
  cyl(s, m.smokeL, [[49, 53], [44, 57], [34, 58.4], [22, 57.6], [16, 54.6], [14.4, 51]], 2.6, { pad: .3, max: 3 });
  s.outline();
  for (const d of [-1, 1]) { const ex = 30 + d * 4.2; fe(s, ex, 41.4, 2, 1.5, '#f0d040'); fe(s, ex, 41.4, .5, 1.3, INK); fe(s, ex - .6, 40.8, .4, .4, WHITE); }
  fe(s, 30, 45.4, .9, .6, '#e8a0a8');
  for (const d of [-1, 1]) { stroke(s, 30 + d * 3, 46, 30 + d * 13, 44.4, '#e8e8f0', .22); stroke(s, 30 + d * 3, 47, 30 + d * 12.6, 48.4, '#e8e8f0', .22); }
  for (const x of [24.6, 26, 32, 33.4]) stroke(s, x + .4, 56.4, x + .4, 57.4, '#2a2a40', .2);
  /* smoke curling off its back */
  for (const [x, y, k] of [[45, 40.6, 1], [49.6, 37.6, -1]]) { stroke(s, x, y, x + k * 1.2, y - 1.6, '#6a6a80', .3); stroke(s, x + k * 1.2, y - 1.6, x, y - 3.2, '#6a6a80', .3); stroke(s, x, y - 3.2, x + k * .8, y - 4.6, '#8a8aa0', .25); }
  motes(s, 5, 61, '#6a6a80', [6, 20, 58, 46], '#8a8aa0'); };
const smS = s => { const m = smMats(s);
  /* matched to the face-on view (owner, 12 Dec 2026), the better drawn of the two: the same loaf curled down on the
     ground seen from its right side, the haunch at the back, the head raised at the front at the front view's height
     with both ears up (the far one in shadow), the paws tucked under the chest, the smoky tail wrapped along the
     ground round to the front, the stolen coin by its paws and smoke curling off its back */
  s.poly([[42.4, 36], [45.6, 26.4], [49.6, 34.4]], m.smokeL);
  s.ell(27, 51.4, 16.4, 7.6, m.smoke); s.ell(17, 49.6, 7.4, 8.4, m.smoke); s.ell(39, 49.4, 7, 7, m.smoke);
  s.ell(43.6, 42.6, 8.4, 8, m.smoke); s.ell(50.4, 45.4, 3.6, 3, m.smoke); s.poly([[37, 38], [38.6, 26], [44, 35]], m.smoke);
  soft(s, m.smoke, 26, 40, 22, 18, { min: 1 });
  for (const x of [44, 47.6]) s.ell(x, 56.6, 2.8, 1.8, m.smokeL);
  tube(s, [[12, 50], [12, 55.6], [20, 58.4], [34, 58.6], [44, 58.4], [50.4, 56.4], [51.4, 53.4]], 2.6, .7, m.smokeL); relight(s, m.smokeL, 26, 52, 20, 8, { max: 3 });
  contact(s, m.smokeL, m.smoke, 1);
  s.ell(54, 57, 2.2, 2.2, m.coin);
  /* modelled light: the loaf, the haunch, the chest, the head a sphere with its short muzzle and its shadow on the chest */
  vol(s, m.smoke, 27, 50.4, 16.4, 7.6, { max: 2, grow: 1.04, box: [0, 47, 64, 64] }); vol(s, m.smoke, 17, 49, 7.4, 8.4, { max: 2, grow: 1.04 });
  castUnder(s, m.smoke, 43.6, 42.6, 8.4, 8, 2, 1, .75); vol(s, m.smoke, 43.6, 42, 8.4, 8, { max: 3, hi: 2, grow: 1.04, box: [34, 26, 64, 51] }); hot(s, m.smoke, 51, 44.4, .6, .4);
  occ(s, m.smoke, (px, py) => Math.hypot(px - 40.2, py - 34.4) < 1.4, [38, 32, 43, 37]);
  cyl(s, m.smokeL, [[12, 50], [12, 55.6], [20, 58.4], [34, 58.6], [44, 58.4], [50.4, 56.4], [51.4, 53.4]], 2.6, { pad: .3, max: 3 });
  s.outline();
  fe(s, 47.4, 41.4, 2, 1.5, '#f0d040'); fe(s, 47.8, 41.4, .5, 1.3, INK); fe(s, 46.8, 40.8, .4, .4, WHITE);
  fe(s, 53.6, 44.4, .8, .6, '#e8a0a8');
  stroke(s, 50.6, 46, 60.6, 44.4, '#e8e8f0', .22); stroke(s, 50.6, 47, 60.2, 48.4, '#e8e8f0', .22);
  for (const x of [45.4, 49]) stroke(s, x, 57, x, 58, '#2a2a40', .2);
  for (const [x, y, k] of [[20, 40.6, 1], [26, 41.6, -1]]) { stroke(s, x, y, x + k * 1.2, y - 1.6, '#6a6a80', .3); stroke(s, x + k * 1.2, y - 1.6, x, y - 3.2, '#6a6a80', .3); stroke(s, x, y - 3.2, x + k * .8, y - 4.6, '#8a8aa0', .25); }
  motes(s, 5, 63, '#6a6a80', [6, 20, 58, 46], '#8a8aa0'); };
/* Quill, the inkling: a blot of ink that got up off the page, glossy blue-black, a goose quill stuck in its head, ink
   feet leaving dots, a drip on its chin */
const qlMats = s => mats(s, { ink: ['#1e2a4a', { hi: .4, gl: .8 }], feather: ['#e8e0d0', { lo: .32 }], nib: '#c8a040', page: ['#e8dcb8', { lo: .3 }] });
const qlF = s => { const m = qlMats(s);
  s.poly([[14, 58], [50, 58], [52, 61], [12, 61]], m.page);
  tube(s, [[38, 28], [44, 14], [48, 6]], 2.6, .8, m.feather); bars(s, m.feather, m.feather, 1, 1, .6, 1.6, .4, [38, 4, 50, 28]); tube(s, [[37, 30], [38.6, 26]], .8, .6, m.nib);
  s.ell(32, 44, 13, 13, m.ink); s.ell(32, 32, 9, 8, m.ink); for (const d of [-1, 1]) { s.ell(32 + d * 12, 52, 4, 5, m.ink); s.ell(32 + d * 6, 57, 4.6, 2.4, m.ink); }
  soft(s, m.ink, 28, 34, 15, 18);
  /* modelled light */
  vol(s, m.ink, 32, 44, 13, 13, { max: 2, grow: 1.04, box: [0, 37, 64, 64] }); castUnder(s, m.ink, 32, 32, 9, 8, 2, 1, .8);
  vol(s, m.ink, 32, 32, 9, 8, { max: 2, grow: 1.04, box: [0, 20, 64, 38] }); hot(s, m.ink, 28, 28.2, .9, .5); hot(s, m.ink, 25.6, 39, .7, .45);
  for (const d of [-1, 1]) { vol(s, m.ink, 32 + d * 12, 52, 4, 5, { grow: 1.1, max: 2, box: d < 0 ? [0, 46, 22, 64] : [42, 46, 64, 64] }); occ(s, m.ink, (px, py) => Math.abs(px - (32 + d * 9.2)) < .8 && py > 48 && py < 55, [32 + d * 9.2 - 2, 48, 32 + d * 9.2 + 2, 56]); }
  cyl(s, m.feather, [[38, 28], [44, 14], [48, 6]], 2.6, { taper: .4, pad: .3 });
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 4, 36, 1.8, 2.2, WHITE); fe(s, 32 + d * 4 + .4, 36.6, 1, 1.4, INK); }
  stroke(s, 29.6, 42, 34.4, 42, '#e8e8f0', .3); fe(s, 33.6, 45.6, .6, 1, '#1e2a4a');
  for (const [x, y] of [[16, 59.4], [46, 59.6], [22, 59.6]]) fe(s, x, y, .7, .4, '#1e2a4a'); };
const qlS = s => { const m = qlMats(s);
  s.poly([[10, 58], [52, 58], [54, 61], [8, 61]], m.page);
  tube(s, [[28, 30], [20, 16], [14, 8]], 2.6, .8, m.feather); bars(s, m.feather, m.feather, 1, 1, -.6, 1.6, .4, [12, 6, 30, 30]); tube(s, [[29, 32], [27.6, 28]], .8, .6, m.nib);
  s.ell(32, 44, 12, 13, m.ink); s.ell(34, 32, 8, 8, m.ink); s.ell(22, 52, 5, 6, m.ink); s.ell(42, 56, 5, 2.4, m.ink); s.ell(28, 57, 4.4, 2.4, m.ink); s.ell(43, 46, 3, 4, m.ink);
  soft(s, m.ink, 30, 34, 14, 18);
  s.outline();
  fe(s, 38, 36, 1.8, 2.2, WHITE); fe(s, 38.8, 36.6, 1, 1.4, INK); stroke(s, 38, 42, 42, 41.4, '#e8e8f0', .3);
  for (const [x, y] of [[12, 59.6], [18, 59.4]]) fe(s, x, y, .7, .4, '#1e2a4a'); };
/* Pudding, the custard slime: a wobbling dome of custard with caramel running down from the top, a cherry, a glossy
   highlight and a pleased face; a spoon stuck in it */
const pdMats = s => mats(s, { cust: ['#f4d070', { lo: .3, hi: .4 }], caramel: ['#a85a1e', { hi: .36, gl: .7 }], cherry: ['#d02a3a', { hi: .4, gl: .8 }], spoon: ['#c8ccd8', { hi: .45, gl: .85 }], plate: '#e8e4f0' });
const pdF = s => { const m = pdMats(s);
  s.ell(32, 57.4, 22, 2.8, m.plate);
  tube(s, [[44, 34], [52, 20]], 1, 1, m.spoon); s.ell(53, 18, 2.6, 3.4, m.spoon);
  s.poly([[12, 57], [14, 42], [20, 32], [32, 28], [44, 32], [50, 42], [52, 57]], m.cust); s.ell(32, 33, 14, 6, m.cust); soft(s, m.cust, 28, 36, 20, 20);
  s.poly([[20, 32], [32, 27], [44, 32], [44, 37], [41, 35], [40, 40], [37, 36], [33, 38], [30, 35], [26, 41], [24, 35], [20, 37]], m.caramel); relight(s, m.caramel, 28, 30, 12, 6);
  s.ell(32, 24.6, 3.4, 3.4, m.cherry); tube(s, [[32, 22], [34, 17]], .4, .4, m.caramel);
  /* modelled light */
  vol(s, m.cust, 32, 44, 20, 16, { max: 3, grow: 1.1, box: [0, 34, 64, 57] }); castUnder(s, m.cust, 32, 33, 13, 4, 1.4, 2, .8);
  vol(s, m.caramel, 32, 32, 12, 5, { grow: 1.3 }); vol(s, m.cherry, 32, 24.6, 3.4, 3.4, { grow: 1.2 }); castUnder(s, m.caramel, 32, 24.6, 3.4, 3.4, 1, 1, .9);
  vol(s, m.spoon, 53, 18, 2.6, 3.4, { grow: 1.2 });
  s.outline();
  fe(s, 20, 44, 1.6, 3, '#fff8d8');
  for (const d of [-1, 1]) { stroke(s, 32 + d * 6.4, 46, 32 + d * 4, 45, '#5a3a10', .45); stroke(s, 32 + d * 4, 45, 32 + d * 1.6, 46, '#5a3a10', .45); }
  stroke(s, 29, 50, 32, 51.6, '#5a3a10', .4); stroke(s, 32, 51.6, 35, 50, '#5a3a10', .4); fe(s, 24, 49, 1.2, .6, '#f0a070'); fe(s, 40, 49, 1.2, .6, '#f0a070');
  fe(s, 31, 23.6, .6, .6, WHITE); };
const pdS = s => { const m = pdMats(s);
  s.ell(32, 57.4, 22, 2.8, m.plate);
  tube(s, [[22, 34], [14, 20]], 1, 1, m.spoon); s.ell(13, 18, 2.6, 3.4, m.spoon);
  s.poly([[12, 57], [13, 44], [20, 33], [34, 28], [46, 33], [52, 44], [54, 57]], m.cust); s.ell(33, 33, 14, 6, m.cust); soft(s, m.cust, 28, 36, 20, 20);
  s.poly([[21, 32], [33, 27], [46, 32], [47, 38], [43, 35], [41, 41], [38, 36], [34, 39], [31, 35], [27, 40], [24, 35], [21, 37]], m.caramel); relight(s, m.caramel, 29, 30, 12, 6);
  s.ell(35, 24.6, 3.4, 3.4, m.cherry); tube(s, [[35, 22], [33, 17]], .4, .4, m.caramel);
  s.outline();
  fe(s, 20, 44, 1.6, 3, '#fff8d8');
  stroke(s, 45, 46, 47.4, 45, '#5a3a10', .45); stroke(s, 47.4, 45, 49.6, 46, '#5a3a10', .45); stroke(s, 46, 50.6, 50, 50.6, '#5a3a10', .4); fe(s, 43, 49, 1.2, .6, '#f0a070');
  fe(s, 34, 23.6, .6, .6, WHITE); };
/* Bristle (tusky), the bramble imp: a wiry imp of bark and thorn with a crown of bramble and blackberries, and the Boar
   King's two curved tusks still on it */
const tkMats = s => mats(s, { bark: ['#8a5a3a', { lo: .4 }], barkD: '#5a3a28', thorn: '#c8b088', leaf: '#4a8a3a', berry: '#3a1a3a', tusk: ['#f0e8d0', { lo: .3 }] });
const tkThorns = (s, m, pts) => { for (const [x, y, a] of pts) { const r = a * Math.PI / 180; s.poly([[x - Math.sin(r) * 1, y - Math.cos(r) * 1], [x + Math.cos(r) * 3.4, y - Math.sin(r) * 3.4], [x + Math.sin(r) * 1, y + Math.cos(r) * 1]], m.thorn); } };
const tkF = s => { const m = tkMats(s);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4, 46], [32 + d * 6, 52], [32 + d * 5, 57.6]], 2.4, 2, m.barkD); s.ell(32 + d * 6, 58, 3, 1.4, m.barkD); }
  s.ell(32, 42, 8.4, 8, m.bark); relight(s, m.bark, 30, 38, 10, 10);
  for (const d of [-1, 1]) tube(s, [[32 + d * 7, 38], [32 + d * 13, 42], [32 + d * 15, 48]], 1.8, 1.2, m.bark);
  s.ell(32, 26, 11, 9.4, m.bark); soft(s, m.bark, 30, 24, 12, 11, { min: 2 });
  for (const d of [-1, 1]) s.poly([[32 + d * 10, 24], [32 + d * 18, 20], [32 + d * 11, 28]], m.bark);
  for (let i = 0; i < 6; i++) tube(s, [[22 + i * 4, 18], [20 + i * 4.4 + (i % 2) * 2, 10 + (i % 2) * 2]], 1.4, .7, m.barkD);
  for (const [x, y] of [[22, 14], [30, 12], [40, 14]]) s.ell(x, y, 2.6, 1.6, m.leaf);
  tkThorns(s, m, [[22, 40, 160], [42, 40, 20], [24, 46, 200], [40, 46, -20], [20, 30, 150], [44, 30, 30]]);
  for (const d of [-1, 1]) tube(s, [[32 + d * 4, 31], [32 + d * 7, 33], [32 + d * 7.6, 29]], 1.2, .6, m.tusk);
  /* modelled light */
  vol(s, m.bark, 32, 41.6, 8.4, 8, { max: 3, grow: 1.04, box: [0, 35, 64, 52] }); castUnder(s, m.bark, 32, 26, 11, 9.4, 1.8, 1, .75);
  vol(s, m.bark, 32, 25.6, 11, 9.4, { hi: .98, grow: 1.04, box: [0, 15, 64, 36] }); hot(s, m.bark, 28.6, 28.4, 1, .6);
  for (const d of [-1, 1]) { socket(s, m.bark, 32 + d * 4, 24.6, 2.2, 2); cyl(s, m.bark, [[32 + d * 7, 38], [32 + d * 13, 42], [32 + d * 15, 48]], 1.8, { pad: .3, box: d < 0 ? [0, 37, 25, 50] : [39, 37, 64, 50] });
    cyl(s, m.tusk, [[32 + d * 4, 31], [32 + d * 7, 33], [32 + d * 7.6, 29]], 1.2, { taper: .5, pad: .3 }); cyl(s, m.barkD, [[32 + d * 4, 46], [32 + d * 6, 52], [32 + d * 5, 57.6]], 2.4, { pad: .3, max: 3 }); }
  s.outline();
  for (const [x, y] of [[26, 11], [34, 10.4], [38, 12], [28, 13]]) { fe(s, x, y, 1, 1, '#3a1a3a'); fe(s, x - .3, y - .3, .35, .35, '#8a6aa8'); }
  for (const d of [-1, 1]) { fe(s, 32 + d * 4, 24.6, 1.4, 1.2, '#f0d040'); fe(s, 32 + d * 4, 24.6, .5, .9, INK); stroke(s, 32 + d * 7, 21.6, 32 + d * 2, 22.6, '#3a2018', .45); }
  stroke(s, 29, 30.6, 35, 30.6, '#2a1410', .4); };
const tkS = s => { const m = tkMats(s);
  tube(s, [[30, 46], [27, 52], [28, 57.6]], 2.4, 2, m.barkD); s.ell(30, 58, 3, 1.4, m.barkD); tube(s, [[34, 46], [37, 52], [37, 57.6]], 2.4, 2, m.bark); s.ell(39, 58, 3, 1.4, m.bark);
  tube(s, [[26, 44], [18, 48], [14, 44]], 1, .5, m.barkD);
  s.ell(31, 42, 8, 8, m.bark); relight(s, m.bark, 29, 38, 9, 10);
  tube(s, [[33, 38], [40, 42], [44, 46]], 1.8, 1.2, m.bark);
  s.ell(34, 26, 10, 9.4, m.bark); s.ell(42, 29, 4.4, 3.6, m.bark); soft(s, m.bark, 32, 24, 12, 11, { min: 2 });
  s.poly([[26, 24], [17, 20], [26, 28]], m.bark);
  for (let i = 0; i < 6; i++) tube(s, [[24 + i * 3.6, 18], [21 + i * 4 - (i % 2) * 2, 10 + (i % 2) * 2]], 1.4, .7, m.barkD);
  for (const [x, y] of [[24, 14], [32, 11]]) s.ell(x, y, 2.6, 1.6, m.leaf);
  tkThorns(s, m, [[24, 40, 160], [26, 47, 200], [22, 30, 150], [36, 46, -20]]);
  tube(s, [[43, 31], [46, 32.4], [47, 28.6]], 1.2, .6, m.tusk);
  s.outline();
  for (const [x, y] of [[28, 10.6], [36, 12], [30, 13.4]]) { fe(s, x, y, 1, 1, '#3a1a3a'); fe(s, x - .3, y - .3, .35, .35, '#8a6aa8'); }
  fe(s, 39.6, 24.6, 1.4, 1.2, '#f0d040'); fe(s, 40, 24.6, .5, .9, INK); stroke(s, 36.6, 21.6, 42, 22.6, '#3a2018', .45); stroke(s, 40, 31, 44.6, 31.4, '#2a1410', .4); };
/* Barnacle Bill, the sea sprite: a little sea-green sprite all but lost under a captain's hat three sizes too big
   (gold braid, a barnacle on the brim), a seashell coin in hand, hovering over a ring of foam */
const blMats = s => mats(s, { body: ['#6fc7d8', { lo: .36 }], hat: ['#2a3450', { hi: .32 }], braid: ['#e0b040', { hi: .4 }], barn: '#d8d0c0', foam: ['#e8f4f8', { lo: .3 }], coin: ['#e0b040', { hi: .4, gl: .8 }] });
const blF = s => { const m = blMats(s);
  s.ell(32, 56, 12, 2.6, m.foam);
  tube(s, [[32, 40], [30, 46], [33, 50]], 7, 1, m.body);
  s.ell(32, 36, 10, 9, m.body); soft(s, m.body, 30, 33, 12, 11, { min: 2 });
  for (const d of [-1, 1]) tube(s, [[32 + d * 8, 38], [32 + d * 12, 42], [32 + d * 13, 45]], 1.4, 1, m.body);
  s.ell(45, 46, 2.6, 2.6, m.coin);
  s.ell(32, 25, 19, 4, m.hat); s.poly([[18, 25], [22, 14], [32, 10], [42, 14], [46, 25]], m.hat); relight(s, m.hat, 28, 16, 14, 10);
  s.rect(17, 24, 30, 1.6, m.braid, { flat: 3 }); s.ell(32, 17, 3, 3, m.braid); s.ell(43, 24, 2.2, 1.6, m.barn);
  /* modelled light */
  vol(s, m.body, 32, 36, 10, 9, { hi: .98, grow: 1.04, box: [0, 26, 64, 46] }); cyl(s, m.body, [[32, 42], [30, 46], [33, 50]], 6, { pad: .4, max: 3, box: [0, 44.6, 64, 64] });
  /* the brim's shadow over the brow, the hat's crown a dome lit from the left */
  occ(s, m.body, (px, py) => py < 29.4 + Math.abs(px - 32) * .05, [20, 26, 44, 31]); socket(s, m.body, 28, 34, 2, 2); socket(s, m.body, 36, 34, 2, 2); hot(s, m.body, 29.6, 37.6, .9, .6);
  vol(s, m.hat, 32, 18, 13, 9, { grow: 1.1, box: [0, 8, 64, 24] }); vol(s, m.hat, 32, 25, 19, 4, { grow: 1.05, max: 3, box: [0, 24.6, 64, 30] });
  vol(s, m.braid, 32, 17, 3, 3, { grow: 1.2 });
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 4, 34, 1.6, 1.8, WHITE); fe(s, 32 + d * 4, 34.6, .9, 1.1, INK); }
  stroke(s, 29.6, 39.6, 34.4, 39.6, '#1a4a5a', .35); fe(s, 43, 23.6, .5, .5, '#8a8070'); fe(s, 32, 17, .9, .9, '#a87a20'); };
const blS = s => { const m = blMats(s);
  s.ell(32, 56, 12, 2.6, m.foam);
  tube(s, [[32, 40], [26, 46], [20, 48]], 7, 1, m.body);
  s.ell(34, 36, 9.4, 9, m.body); soft(s, m.body, 32, 33, 12, 11, { min: 2 });
  tube(s, [[38, 38], [44, 42], [46, 45]], 1.4, 1, m.body); s.ell(47, 46, 2.6, 2.6, m.coin);
  s.ell(32, 25, 17, 4, m.hat); s.poly([[18, 25], [20, 14], [32, 9], [38, 14], [44, 25]], m.hat); relight(s, m.hat, 28, 16, 14, 10);
  s.rect(15, 24, 34, 1.6, m.braid, { flat: 3 }); s.ell(44, 24, 2.2, 1.6, m.barn);
  s.outline();
  fe(s, 39.6, 34, 1.6, 1.8, WHITE); fe(s, 40.2, 34.6, .9, 1.1, INK); stroke(s, 38, 39.6, 42, 39, '#1a4a5a', .35); fe(s, 44, 23.6, .5, .5, '#8a8070'); };

/* the bond beasts (beastmastery_data.js): the hearthfire chimera cub, the bramblekin, the duskwatch sylph and the
   honeycomb golem */
/* the hearthfire chimera: a cub with a lion's mane of embers, a goat's curled horns and a tail that is a small snake */
const cwMats = s => mats(s, { fur: ['#b8a890', { lo: .38 }], furD: '#8a7a64', mane: FIRE, horn: ['#d8ccb0', { lo: .32 }], snake: ['#5a8a4a', { lo: .38 }], belly: '#e8dcc4' });
const cwF = s => { const m = cwMats(s), Y = v => v + 2.4;
  /* matched to the profile (owner, 12 Dec 2026): standing square on four legs as it stands in profile (the hind legs in
     shadow a little apart behind the forelegs), the barrel as high as the side's, the head, flame mane and horns at the
     side's height and the serpent tail raised behind to the side's height */
  tube(s, [[40, 46], [49, 44], [54, 37], [51.4, 29.4]], 2, 1.6, m.snake); s.ell(50.4, 27.6, 3, 2.4, m.snake);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 8.6, 46], [32 + d * 9.4, 57.4]], 2.4, 2, m.furD); }
  s.ell(32, 43.6, 11, 7, m.fur); s.ell(32, 44.6, 8, 6.6, m.fur); soft(s, m.fur, 30, 40, 13, 10);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5, 46], [32 + d * 5.4, 57.4]], 2.8, 2.4, m.fur); s.ell(32 + d * 6, 58, 3.4, 1.6, m.fur); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = 32 + Math.cos(a) * 10, y = Y(29) + Math.sin(a) * 9; flame(s, m.mane, x, y + 2, 6, 2.4, Math.cos(a) * 3); }
  s.ell(32, Y(29), 8.4, 7.6, m.fur); soft(s, m.fur, 30, Y(27), 10, 9, { min: 2 }); s.ell(32, Y(33), 4, 2.6, m.belly);
  for (const d of [-1, 1]) tube(s, [[32 + d * 4, Y(22)], [32 + d * 9, Y(18)], [32 + d * 10, Y(23)], [32 + d * 7.4, Y(24.4)]], 1.4, .8, m.horn);
  /* modelled light */
  for (const d of [-1, 1]) cyl(s, m.furD, [[32 + d * 8.6, 46], [32 + d * 9.4, 57.4]], 2.4, { far: true, root: 2 });
  vol(s, m.fur, 32, 43.4, 11, 7.4, { max: 3, grow: 1.04, box: [0, 36, 64, 50] }); castUnder(s, m.fur, 32, Y(29), 8.4, 7.6, 2, 1, .8);
  for (const d of [-1, 1]) cyl(s, m.fur, [[32 + d * 5, 48], [32 + d * 5.4, 57]], 2.8, { pad: .3, box: [0, 48, 64, 64] }); occ(s, [m.fur, m.furD], (px, py) => Math.abs(px - 32) < 1.8 && py > 49, [29, 49, 35, 58]);
  vol(s, m.fur, 32, Y(28.6), 8.4, 7.6, { hi: .98, grow: 1.04, box: [0, Y(18), 64, Y(37)] }); vol(s, m.belly, 32, Y(33), 4, 2.6, { grow: 1.2 }); hot(s, m.belly, 31, Y(32.4), .8, .5);
  for (const d of [-1, 1]) { socket(s, m.fur, 32 + d * 3.6, Y(28), 1.8, 1.9); cyl(s, m.horn, [[32 + d * 4, Y(22)], [32 + d * 9, Y(18)], [32 + d * 10, Y(23)], [32 + d * 7.4, Y(24.4)]], 1.4, { pad: .3, taper: .5, rings: [1.6, .5] }); }
  cyl(s, m.snake, [[40, 46], [49, 44], [54, 37], [51.4, 29.4]], 2, { pad: .3, max: 3 }); vol(s, m.snake, 50.4, 27.6, 3, 2.4, { grow: 1.2 });
  s.outline();
  for (const d of [-1, 1]) { eye(s, 32 + d * 3.6, Y(28), { rx: 1.2, ry: 1.4, iris: '#f0a030' }); toes(s, 32 + d * 6, 58.6, 3, 1.4); }
  fe(s, 32, Y(31.6), 1.2, .8, '#5a3a2a'); fe(s, 49.8, 27, .5, .5, INK); stroke(s, 52.4, 28.2, 54.4, 28.6, '#d83a2a', .25); };
const cwS = s => { const m = cwMats(s);
  tube(s, [[16, 42], [8, 40], [6, 32], [10, 28]], 2, 1.6, m.snake); s.ell(11, 26.4, 3, 2.4, m.snake);
  tube(s, [[22, 46], [20, 52], [21, 57.4]], 2.6, 2, m.furD); tube(s, [[38, 46], [40, 52], [40, 57.4]], 2.6, 2, m.furD);
  s.ell(28, 43, 12, 7, m.fur); soft(s, m.fur, 26, 39, 14, 9);
  tube(s, [[18, 44], [16, 52], [18, 57.4]], 3.2, 2.4, m.fur); s.ell(19.6, 58, 3.6, 1.6, m.fur); tube(s, [[36, 44], [37, 52], [36, 57.4]], 3, 2.4, m.fur); s.ell(38, 58, 3.6, 1.6, m.fur); contact(s, m.fur, m.furD, 1);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 1.6 + 1.6, x = 40 + Math.cos(a) * 9, y = 32 + Math.sin(a) * 9; flame(s, m.mane, x, y + 2, 6, 2.4, -3); }
  s.ell(44, 32, 7.6, 7, m.fur); s.ell(50, 35, 4, 3, m.belly); soft(s, m.fur, 42, 30, 9, 8, { min: 2 });
  tube(s, [[42, 25], [38, 21], [35, 24], [37, 27]], 1.4, .8, m.horn);
  s.outline();
  eye(s, 46.6, 30.6, { rx: 1.2, ry: 1.4, iris: '#f0a030', look: .3 }); fe(s, 53.6, 33.6, 1, .8, '#5a3a2a'); fe(s, 12, 25.6, .5, .5, INK); toes(s, 20.4, 58.6, 3, 1.4); toes(s, 38.6, 58.6, 3, 1.4); };
/* the bramblekin: a briar fae like a round knot of hedge, bark and thorns, leafy shoots on top, a rose on its side,
   twiggy legs and two bright knot-hole eyes */
const bkMats = s => mats(s, { bark: ['#6a4a30', { lo: .4 }], briar: ['#4a6a2a', { lo: .38 }], leaf: ['#6aa83a', { lo: .36 }], thorn: '#d8c8a0', rose: ['#d84a6a', { hi: .4 }] });
const bkBody = (s, m, cx) => { s.ell(cx, 40, 15, 14, m.briar); s.ell(cx, 44, 11, 9, m.bark); soft(s, m.briar, cx - 3, 34, 17, 16); relight(s, m.bark, cx - 2, 41, 11, 9);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, x = cx + Math.cos(a) * 14, y = 40 + Math.sin(a) * 13; s.poly([[x - 1, y], [x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6], [x + 1, y + .8]], m.thorn); }
  fur(s, m.briar, 1, [cx - 15, 26, cx + 15, 54], 1, 11); };
const bkF = s => { const m = bkMats(s);
  for (const d of [-1, 1]) tube(s, [[32 + d * 5, 52], [32 + d * 7, 57.6]], 1.4, 1, m.bark);
  bkBody(s, m, 32);
  for (const [x, y, l] of [[26, 26, -3], [32, 24, 0], [38, 26, 3]]) { tube(s, [[x, y + 2], [x + l, y - 6]], 1, .6, m.bark); s.ell(x + l, y - 7, 2.6, 1.6, m.leaf); }
  s.ell(21, 34, 3, 3, m.rose); /* the rose on its right flank, where the profile shows it (12 Dec 2026) */
  /* modelled light */
  vol(s, m.briar, 32, 40, 15, 14, { max: 4, grow: 1.12 }); vol(s, m.bark, 32, 44, 11, 9, { max: 3, grow: 1.04 }); fur(s, m.briar, 1, [17, 26, 47, 54], 1, 11);
  for (const d of [-1, 1]) socket(s, m.bark, 32 + d * 4, 42, 2.4, 2.4); vol(s, m.rose, 21, 34, 3, 3, { grow: 1.2 });
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 4, 42, 1.8, 2, '#1a1008'); fe(s, 32 + d * 4, 42, .8, .9, '#d8f070'); }
  stroke(s, 29, 47.6, 35, 47.6, '#1a1008', .4); fe(s, 21, 34, 1, 1, '#9a2a4a'); for (const d of [-1, 1]) stroke(s, 32 + d * 7, 58.4, 32 + d * 8.4, 59.4, '#3a2418', .3); };
const bkS = s => { const m = bkMats(s);
  tube(s, [[28, 52], [26, 57.6]], 1.4, 1, m.bark); tube(s, [[38, 52], [40, 57.6]], 1.4, 1, m.bark);
  bkBody(s, m, 32);
  for (const [x, y, l] of [[28, 26, -4], [34, 24, -1]]) { tube(s, [[x, y + 2], [x + l, y - 6]], 1, .6, m.bark); s.ell(x + l, y - 7, 2.6, 1.6, m.leaf); }
  s.ell(24, 36, 3, 3, m.rose);
  s.outline();
  fe(s, 40, 42, 1.8, 2, '#1a1008'); fe(s, 40.4, 42, .8, .9, '#d8f070'); stroke(s, 38, 47.6, 43, 47, '#1a1008', .4); fe(s, 24, 36, 1, 1, '#9a2a4a'); };
/* the duskwatch sylph: a slight figure of dusk wind, lilac and translucent, moth-soft owl wings, a long trailing hem of
   breeze, holding an open book whose page is turning */
const syMats = s => mats(s, { body: ['#b0a0c8', { lo: .34, cool: '#4a3a8a' }], wing: ['#7a6aa8', { lo: .36 }], wingL: '#c8b8e8', hair: ['#5a4a8a', { lo: .38 }], book: ['#e8dcb8', { lo: .3 }], cover: '#6a3a3a' });
const syF = s => { const m = syMats(s);
  for (const d of [-1, 1]) { s.poly([[32 + d * 4, 30], [32 + d * 20, 18], [32 + d * 24, 26], [32 + d * 18, 38], [32 + d * 6, 40]], m.wing); s.poly([[32 + d * 8, 30], [32 + d * 18, 24], [32 + d * 16, 32]], m.wingL); }
  relight(s, m.wing, 28, 22, 26, 14, { max: 3 });
  tube(s, [[32, 40], [30, 50], [34, 56], [31, 60]], 7, .8, m.body);
  s.ell(32, 36, 6, 8, m.body); s.ell(32, 20, 7, 7, m.body); soft(s, m.body, 30, 26, 8, 14, { min: 2 });
  s.poly([[24, 20], [26, 12], [32, 10], [38, 12], [40, 20], [37, 16], [32, 15], [27, 16]], m.hair); tube(s, [[39, 18], [44, 26], [42, 32]], 1.6, .7, m.hair);
  s.poly([[24, 40], [32, 42], [40, 40], [40, 46], [32, 48], [24, 46]], m.book); s.poly([[23, 46], [32, 48.4], [41, 46], [41, 47], [32, 49.4], [23, 47]], m.cover); s.poly([[32, 42], [37, 36], [39, 41]], m.book);
  /* modelled light */
  castUnder(s, m.body, 32, 20, 7, 7, 1.8, 1, .7); vol(s, m.body, 32, 20, 7, 7, { hi: .98, grow: 1.04, box: [0, 10, 64, 27.4] }); hot(s, m.body, 30.4, 22.6, .7, .5);
  vol(s, m.body, 32, 36, 6, 8, { max: 3, box: [0, 28, 64, 42] }); occ(s, m.body, (px, py) => py < 17.6 + Math.abs(px - 32) * .12, [25, 14, 39, 19]);
  vol(s, m.hair, 32, 16, 8, 6, { grow: 1.3, box: [0, 8, 64, 21] }); for (const d of [-1, 1]) socket(s, m.body, 32 + d * 3, 20.6, 1.5, 1.8);
  castUnder(s, m.body, 32, 44, 8, 3.6, 1.6, 1, .9);
  s.outline();
  for (const d of [-1, 1]) eye(s, 32 + d * 3, 20.6, { rx: .9, ry: 1.3, iris: '#e8d870' });
  stroke(s, 31, 24.4, 33, 24.4, '#5a3a6a', .3); for (let i = 0; i < 3; i++) { stroke(s, 26, 42.6 + i * 1.2, 30.6, 43.6 + i * 1.2, '#7a6a5a', .2); stroke(s, 33.4, 43.6 + i * 1.2, 38, 42.6 + i * 1.2, '#7a6a5a', .2); }
  motes(s, 6, 71, '#c8b8e8', [6, 6, 58, 58], '#fff0c0'); };
const syS = s => { const m = syMats(s);
  s.poly([[30, 30], [16, 16], [10, 24], [14, 36], [28, 40]], m.wing); s.poly([[26, 30], [16, 22], [18, 32]], m.wingL); relight(s, m.wing, 18, 22, 14, 14, { max: 3 });
  /* the wisp of a tail hangs down to the same depth as face on and curls back at its tip (12 Dec 2026) */
  tube(s, [[32.6, 40], [30.4, 49], [26.6, 55], [21, 59]], 7, .8, m.body);
  s.ell(33, 36, 5.4, 8, m.body); s.ell(35, 20, 6.6, 7, m.body); soft(s, m.body, 32, 26, 8, 14, { min: 2 });
  s.poly([[28, 20], [29, 12], [35, 10], [41, 14], [37, 15], [31, 18]], m.hair); tube(s, [[29, 18], [24, 26], [22, 32]], 1.6, .7, m.hair);
  tube(s, [[35, 32], [40, 38]], 1.4, 1, m.body);
  s.poly([[38, 38], [46, 40], [48, 46], [40, 44]], m.book); s.poly([[40, 44], [48, 46], [48, 47.4], [40, 45.4]], m.cover);
  s.outline();
  eye(s, 38.4, 20.6, { rx: .9, ry: 1.3, iris: '#e8d870', look: .3 }); stroke(s, 39, 24.4, 41, 24, '#5a3a6a', .3);
  motes(s, 6, 73, '#c8b8e8', [4, 6, 60, 58], '#fff0c0'); };
/* the honeycomb golem: a squat golem of amber and wax, its body laid in hexagon comb, glowing honey eyes, honey dripping
   from its hands, a bee circling its head */
const hgcMats = s => mats(s, { wax: ['#d89a3a', { lo: .38, hi: .36 }], waxD: '#a8702a', head: ['#e0a848', { lo: .36, hi: .38 }], arm: ['#c88c34', { lo: .38, hi: .34 }], honey: ['#f0b030', { hi: .45, gl: .85 }], bee: '#2a2018', beeY: '#f0d040' });
const comb = (s, m, box, on = [m.wax]) => paint(s, on, m.waxD, 1, (px, py) => { const r = 2.2, h = r * 1.732, row = Math.round(py / (r * 1.5)), cx = Math.round((px - (row % 2) * h / 2) / h) * h + (row % 2) * h / 2, cy = row * r * 1.5;
  const dx = Math.abs(px - cx), dy = Math.abs(py - cy); return Math.max(dx * .866 + dy * .5, dy) > r * .82 && Math.max(dx * .866 + dy * .5, dy) < r * 1.05; }, box);
/* a drip of honey hanging from a hand: a thread and a bead, fixed colours after the outline */
const drip = (s, x, y, L) => { stroke(s, x, y, x, y + L, '#e8a020', .4); fe(s, x, y + L + .6, .9, 1.1, '#f0b030'); fe(s, x - .3, y + L + .2, .35, .35, '#fff4c0'); };
const hcBee = (s, x, y) => { fe(s, x, y, 1.6, 1.1, '#f0d040'); stroke(s, x - .4, y - 1, x - .4, y + 1, '#2a2018', .3); stroke(s, x + .8, y - 1, x + .8, y + 1, '#2a2018', .3); fe(s, x - .6, y - 1.8, .9, .6, '#e8f4ff'); };
const hcF = s => { const m = hgcMats(s);
  /* stumpy legs on round wax feet, the comb body, arms of wax with honey at the hands, a smoother head on top */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 6, 48], [32 + d * 6.6, 56]], 4, 3.6, m.waxD); s.ell(32 + d * 7, 57.4, 5, 2.2, m.waxD); }
  s.ell(32, 40, 15, 12, m.wax); soft(s, m.wax, 28, 34, 18, 16, { max: 3, min: 2 });
  comb(s, m, [14, 26, 50, 58]); s.ell(32, 41, 5, 4, m.honey);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 12.6, 33], [32 + d * 15.4, 41], [32 + d * 15.8, 48]], 4.4, 3.6, m.arm); s.ell(32 + d * 15.8, 50.4, 2.6, 2.6, m.honey); } /* the arms hang at its sides as in profile (12 Dec 2026) */
  soft(s, m.arm, 26, 34, 22, 18, { max: 3, min: 2 }); contact(s, m.arm, m.wax, 0);
  s.ell(32, 22, 9.4, 8, m.head); soft(s, m.head, 30, 20, 11, 10, { min: 2 }); contact(s, m.head, m.wax, 0);
  /* modelled light */
  vol(s, m.wax, 32, 40, 15, 12, { max: 3, grow: 1.04 }); comb(s, m, [14, 26, 50, 58]); castUnder(s, [m.wax, m.waxD], 32, 22, 9.4, 8, 2, 1, .8);
  vol(s, m.head, 32, 22, 9.4, 8, { hi: .98, grow: 1.04 }); hot(s, m.head, 29, 24.6, 1, .6); for (const d of [-1, 1]) socket(s, m.head, 32 + d * 3.6, 22, 2.2, 2);
  for (const d of [-1, 1]) { cyl(s, m.arm, [[32 + d * 12.6, 33], [32 + d * 15.4, 41], [32 + d * 15.8, 48]], 4.4, { pad: .3, max: d > 0 ? 3 : 4 }); vol(s, m.honey, 32 + d * 15.8, 50.4, 2.6, 2.6, { grow: 1.2 }); cyl(s, m.waxD, [[32 + d * 6, 50], [32 + d * 6.6, 56]], 4, { pad: .3, max: 3, box: [0, 50, 64, 64] }); }
  castUnder(s, m.waxD, 32, 40, 15, 11.6, 1.4, 1, .7); vol(s, m.honey, 32, 41, 5, 4, { grow: 1.2 });
  s.outline();
  for (const d of [-1, 1]) drip(s, 32 + d * 16, 52.6, d < 0 ? 2.6 : 1.6);
  for (const d of [-1, 1]) glow(s, 32 + d * 3.6, 22, '#ffd040', 1.6, 1.2);
  stroke(s, 29, 26.6, 35, 26.6, '#6a3a10', .4); fe(s, 30.6, 40, 1, 1, '#fff4c0'); hcBee(s, 46, 12); };
const hcS = s => { const m = hgcMats(s), D = mats(s, { d: ['#8a5a20', { lo: .4 }] }).d;
  tube(s, [[29, 34], [24, 42], [23, 48]], 3.8, 3.2, D);
  tube(s, [[36, 48], [36.6, 56]], 4, 3.6, m.waxD); s.ell(38.4, 57.4, 4.8, 2.2, m.waxD);
  s.ell(32, 40, 13, 12, m.wax); soft(s, m.wax, 28, 34, 16, 16, { max: 3, min: 2 }); comb(s, m, [18, 26, 46, 58]);
  tube(s, [[28, 48], [28.4, 56]], 4.2, 3.8, m.waxD); s.ell(30.2, 57.4, 5, 2.2, m.waxD); contact(s, m.waxD, m.wax, 1);
  tube(s, [[34, 33], [39, 41], [41.4, 48]], 4.4, 3.6, m.arm); s.ell(42, 50.4, 2.6, 2.6, m.honey); soft(s, m.arm, 34, 34, 12, 16, { max: 3, min: 2 }); contact(s, m.arm, m.wax, 0);
  s.ell(35, 22, 9, 8, m.head); s.ell(42, 24, 3.4, 3, m.head); soft(s, m.head, 33, 20, 10, 10, { min: 2 }); contact(s, m.head, m.wax, 0);
  s.outline();
  drip(s, 42.2, 52.6, 2.2);
  glow(s, 40.4, 21.6, '#ffd040', 1.6, 1.2); stroke(s, 39, 26.6, 44, 26.2, '#6a3a10', .4); hcBee(s, 52, 14); };

/* ================================ REGISTRATION ================================ */
own('bellhare', hareF(BELLHARE), hareS(BELLHARE));
own('hearth_hare', hareF(HEARTH_HARE), hareS(HEARTH_HARE));
own('moon_hare', hareF(MOON_HARE), hareS(MOON_HARE));
own('thimblefox', tfF, tfS);
own('candletoad', ctF, ctS);
own('tideglass', tgF, tgS);
own('cockatrice', ckF, ckS);
own('prismkite', pkF, pkS, { flies: true });
own('firebird', fbF, fbS);
own('phoenix_hen', phF, phS);
own('thunderbird', tbF, tbS);
own('sun_phoenix', spF, spS, { flies: true });
own('eclipse_roc', ecF, ecS, { big: true });
own('mirelight_stag', hqFront(MIRE), hqSide(MIRE));
own('star_stag', hqFront(STAR), hqSide(STAR));
own('kirin', hqFront(KIRIN), hqSide(KIRIN));
own('kelpie', hqFront(KELPIE), hqSide(KELPIE));
own('twilight_unicorn', hqFront(TWI_U), hqSide(TWI_U));
own('celestial_unicorn', hqFront(CEL_U), hqSide(CEL_U));
own('chimehorn', hqFront(CHIME), hqSide(CHIME));
own('nimbusgrazer', hqFront(NIMBUS), hqSide(NIMBUS), { round: false });
own('glassback', lzFront(GLASS), lzSide(GLASS));
own('fire_salamander', lzFront(SALA), lzSide(SALA));
own('cinder_basilisk', bsF, bsS);
own('kraken_calf', krF, krS, { big: true });
own('moonpearl_seal', skF, skS);
own('storm_pegasus', hgF, hgS);
own('sphinx_cub', sxF, sxS);
own('will_o_wisp', wwF, wwS, { flies: true, round: false });
own('drake', drakeFront(DRAKE), drakeSide(DRAKE), { big: true });
own('wyvern', wyvFront(WYVERN), wyvSide(WYVERN), { big: true });
own('wyrmling', wyrmF, wyrmS, { round: false });
own('tw_emberfall_1', drakeFront(DRAKE_CINDER), drakeSide(DRAKE_CINDER), { big: true }); grainBig('tw_emberfall_1');
own('tw_skyreach_1', wyvFront(WYVERN_BELL), wyvSide(WYVERN_BELL), { big: true }); grainBig('tw_skyreach_1');
own('acorn', acF, acS);
own('nugget', ngF, ngS);
own('whiskers', smF, smS, { flies: true });
own('quill', qlF, qlS, { round: false });
own('pudding', pdF, pdS);
own('tusky', tkF, tkS);
own('bill', blF, blS, { flies: true });
own('bond_wolf', cwF, cwS);
own('bond_boar', bkF, bkS);
own('bond_owl', syF, syS, { flies: true });
own('bond_bear', hcF, hcS);
A.POLISH6 = { owned: () => OWNED.slice() };
})();
