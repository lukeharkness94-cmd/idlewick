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
/* the brown hare's true skeleton (12 Dec 2026; docs/anatomy/mammals.md, brown_hare, bellhare, hearth_hare, moon_hare):
   crouched, the body an egg about 1.8 times as long as it is tall, the haunch over the long hind foot that lies flat on
   the ground from the heel (about a quarter of the head-and-body), short forelegs under the chest, a big eye high on the
   side of the head, the ears laid up and back no taller than about a quarter of the whole figure (the moon hare's,
   after the mountain hare, about the head's length). Face on: a narrow chest, the forelegs set close, the hind feet
   showing either side. o: coat, ear length (eL, smaller is longer), iris, and its signature drawn in
   o.sig(s, m, view, head, chest) before the outline and o.mark(s, m, view, head, chest) after it */
const hareMats = (s, o) => mats(s, { fur: [o.fur, { lo: .38 }], furD: mix(o.fur, '#2a1838', .3), belly: [o.belly, { lo: .3 }], ear: mix(o.fur, '#ffffff', .06), inner: o.inner || '#e0a8a8', tip: o.tip || mix(o.fur, '#2a1838', .3), tail: o.tail || '#f6f2ec', x1: o.x1 || '#c84040', x2: o.x2 || '#e8c050', x3: o.x3 || '#3a2a48', leaf: '#4a8a3a' });
const hareEar = o => o.E || 11.6; /* the ear's length in design units: 12 (bellhare) to 10.4 (the moon hare's, a mountain hare's) */
const hareF = o => s => { const m = hareMats(s, o), hy = 39.4, E = hareEar(o), eT = hy - 4 - E * .78, C = [32, 47];
  /* the ears rising from the back of the crown, foreshortened as they lie back, a little apart */
  for (const d of [-1, 1]) { const pts = [[32 + d * 2.4, hy - 3.4], [32 + d * 3.6, hy - 4 - E * .45], [32 + d * 3.8, eT]]; tube(s, pts, 1.9, 1.5, m.ear);
    paint(s, m.ear, m.inner, 2, (x, y) => Math.abs(x - (32 + d * 3.4)) < .8 && y > eT + 1.6 && y < hy - 4.4); if (o.tip) paint(s, m.ear, m.tip, 1, (x, y) => y < eT + 2.4); }
  /* the hind feet either side, the round body over them, the short forelegs under the narrow chest */
  for (const d of [-1, 1]) { s.ell(32 + d * 7.6, 57.4, 4.4, 1.9, m.furD); s.ell(32 + d * 7.4, 52, 3.6, 4.4, m.fur); }
  s.ell(32, 49, 8.4, 8, m.fur); soft(s, m.fur, 30, 44, 11, 12);
  s.ell(32, 50.6, 4.6, 5.6, m.belly); relight(s, m.belly, 30, 48, 6, 6);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 2.4, 52], [32 + d * 2.5, 57.4]], 1.5, 1.4, m.fur); s.ell(32 + d * 2.6, 57.8, 1.8, 1.1, m.fur); } contact(s, m.fur, m.belly, 1);
  s.ell(32, hy, 6, 5.2, m.fur); s.ell(32, hy + 3.4, 3.6, 2.4, m.fur); soft(s, m.fur, 30, hy - 2, 8, 7, { min: 2 });
  s.ell(30.4, hy + 3.4, 2, 1.6, m.belly); s.ell(33.6, hy + 3.4, 2, 1.6, m.belly);
  /* modelled light: the round body, each haunch and hind foot, the forelegs as cylinders, the head a sphere with its
     muzzle pads coming at us; the ears set back and darker, the head's shadow across the chest */
  vol(s, m.fur, 32, 48.4, 8.4, 8, { max: 3, grow: 1.02 }); for (const d of [-1, 1]) { vol(s, m.fur, 32 + d * 7.4, 52, 3.6, 4.4, { grow: 1.05, max: 3 }); vol(s, m.furD, 32 + d * 7.6, 57.4, 4.4, 1.9, { grow: 1.1, max: 2 }); }
  vol(s, m.belly, 32, 50, 4.6, 5.6, { max: 3 });
  for (const d of [-1, 1]) cyl(s, m.fur, [[32 + d * 2.4, 52], [32 + d * 2.5, 57.4]], 1.5, { pad: .3, box: [0, 51, 64, 64] });
  castUnder(s, [m.fur, m.belly], 32, hy + .4, 6, 5.2, 2, 1, .7);
  vol(s, m.fur, 32, hy - .2, 6, 5.2, { grow: 1.03, max: 3 });
  for (const d of [-1, 1]) { vol(s, m.belly, 32 + d * 1.6, hy + 3.4, 2, 1.6, { grow: 1.2 }); cyl(s, m.ear, [[32 + d * 2.4, hy - 3.4], [32 + d * 3.6, hy - 4 - E * .45], [32 + d * 3.8, eT]], 1.9, { far: true, pad: .3 }); socket(s, m.fur, 32 + d * 3.6, hy - .6, 1.6, 1.5); }
  hot(s, m.belly, 31, hy + 2.8, .6, .45); occ(s, m.ear, (px, py) => py > hy - 4.6, [24, hy - 5, 40, hy - 2]);
  fur(s, m.fur, 1, [22, 42, 42, 56], .7, 3);
  if (o.sig) o.sig(s, m, 'front', [32, hy], C);
  s.outline();
  eye(s, 28.4, hy - .6, { rx: 1, ry: 1.2, iris: o.iris }); eye(s, 35.6, hy - .6, { rx: 1, ry: 1.2, iris: o.iris });
  fe(s, 32, hy + 2.2, 1, .7, '#d08a8a'); stroke(s, 32, hy + 2.8, 32, hy + 3.8, '#5a4038', .28); stroke(s, 32, hy + 3.8, 31, hy + 4.4, '#5a4038', .28); stroke(s, 32, hy + 3.8, 33, hy + 4.4, '#5a4038', .28);
  for (const d of [-1, 1]) { stroke(s, 32 + d * 2.6, hy + 2.8, 32 + d * 7.4, hy + 2, '#ece4d8', .22); stroke(s, 32 + d * 2.6, hy + 3.6, 32 + d * 7, hy + 4.4, '#ece4d8', .22); }
  for (const x of [28.6, 30.2, 33.8, 35.4]) fe(s, x, 58.6, .35, .35, '#4a3a30');
  if (o.mark) o.mark(s, m, 'front', [32, hy], C); };
const hareS = o => s => { const m = hareMats(s, o), hx = 45.4, hy = 41.4, E = hareEar(o), C = [41, 49];
  /* the tail (black on top, white below on a brown hare) at the end of the rump */
  s.ell(13.6, 47.4, 2.4, 2.2, m.tail);
  /* the far foreleg and the far hind foot in shadow */
  tube(s, [[40, 51], [41, 55], [42, 57.4]], 1.3, 1.2, m.furD); s.ell(43, 57.9, 1.8, 1, m.furD);
  s.ell(23.6, 57.6, 6.4, 1.4, m.furD);
  /* the body: an egg 1.8 times as long as tall, the big haunch at the back over the hind foot, the chest at the front */
  s.ell(29, 48.4, 14.4, 7.8, m.fur); s.ell(20, 50, 7.4, 7.4, m.fur); s.ell(38.6, 48.6, 6, 6.6, m.fur); soft(s, m.fur, 26, 42, 17, 11);
  s.poly([[24, 55], [38, 53.4], [43, 49], [42.4, 55], [32, 57]], m.belly); relight(s, m.belly, 34, 52, 8, 5);
  /* the long hind foot flat from the heel under the haunch forward to the toes */
  s.poly([[13.8, 55.8], [16, 54.4], [30, 56.2], [31.6, 58.6], [14.6, 58.6]], m.fur); relight(s, m.fur, 20, 52, 12, 8); contact(s, m.fur, m.furD, 1);
  /* the near foreleg, short, down from the chest to a small paw */
  tube(s, [[42.6, 50.6], [43.2, 54.6], [43.8, 57.4]], 1.5, 1.3, m.fur); s.ell(45, 58, 2, 1.1, m.fur);
  fur(s, m.fur, 1, [10, 40, 42, 56], .7, 3);
  /* the ears laid up and back from the back of the crown, the far one behind in shadow */
  tube(s, [[hx - 3.2, hy - 3.2], [hx - 6.2, hy - 3.2 - E * .45], [hx - 8.6, hy - 3.6 - E * .82]], 1.9, 1.5, m.furD); paint(s, m.furD, m.inner, 2, (x, y) => y > hy - 3 - E * .8 && y < hy - 4.4 && x > hx - 9 && x < hx - 3.6);
  tube(s, [[hx - 2, hy - 3.6], [hx - 4.4, hy - 4 - E * .5], [hx - 6.4, hy - 4.2 - E * .86]], 1.9, 1.5, m.ear); if (o.tip) paint(s, m.ear, m.tip, 1, (x, y) => y < hy - 4.2 - E * .86 + 2.4);
  /* the head: the skull, the blunt muzzle, a big eye high on the side */
  s.ell(hx, hy, 5.2, 4.4, m.fur); s.ell(hx + 3.8, hy + 1.8, 3, 2.6, m.fur); soft(s, m.fur, hx - 1, hy - 2, 7, 6, { min: 2 }); s.ell(hx + 4.4, hy + 3, 2, 1.4, m.belly);
  if (o.sig) o.sig(s, m, 'side', [hx, hy], C);
  s.outline();
  eye(s, hx + .6, hy - 1.2, { rx: 1.1, ry: 1.3, iris: o.iris, look: .3 });
  fe(s, hx + 6.6, hy + 1.2, .7, .7, '#d08a8a'); stroke(s, hx + 4.6, hy + 2.4, hx + 9, hy + 1.4, '#ece4d8', .22); stroke(s, hx + 4.6, hy + 3, hx + 8.6, hy + 3.8, '#ece4d8', .22);
  for (const x of [29.6, 31]) fe(s, x, 58.4, .35, .35, '#4a3a30');
  if (o.mark) o.mark(s, m, 'side', [hx, hy], C); };
/* the bellhare: dusky lilac, a red ribbon with a brass bell at its throat, a sprig of belladonna behind one ear */
const BELLHARE = { fur: '#8a7aa0', belly: '#d8d0e0', E: 12, iris: '#7a3a8a', inner: '#d8a0b8',
  sig: (s, m, v, [x, y]) => { const bx = v === 'front' ? x : x + 1.4, by = v === 'front' ? y + 5.6 : y + 4.6;
    if (v === 'front') s.poly([[x - 4.6, y + 4], [x + 4.6, y + 4], [x + 4, y + 5.4], [x - 4, y + 5.4]], m.x1); else s.poly([[x - 4, y + 2.4], [x + 1.6, y + 4.2], [x + 1.4, y + 5.4], [x - 4.2, y + 4]], m.x1);
    s.ell(bx, by + 1.4, 2, 2, m.x2); relight(s, m.x2, bx - .8, by + .6, 2.6, 2.6);
    const lx = v === 'front' ? x + 5.6 : x - 6.4, ly = v === 'front' ? y - 5 : y - 7.4;
    for (const [a, b] of [[-1.6, -1.6], [1.6, -2.4], [0, -3.8]]) s.ell(lx + a, ly + b, 1.5, .9, m.leaf); },
  mark: (s, m, v, [x, y]) => { const bx = v === 'front' ? x : x + 1.4, by = (v === 'front' ? y + 5.6 : y + 4.6) + 1.4; stroke(s, bx - 1.3, by + .5, bx + 1.3, by + .5, '#7a5a1a', .28); fe(s, bx, by + 1.2, .5, .5, '#3a2a10');
    const lx = v === 'front' ? x + 5.6 : x - 6.4, ly = v === 'front' ? y - 5 : y - 7.4; for (const [a, b] of [[-.6, -.6], [1, .8], [-1.6, 1]]) { fe(s, lx + a, ly + b, .85, .85, '#2a1a34'); fe(s, lx + a - .3, ly + b - .3, .32, .32, '#8a6aa8'); } } };
/* the hearth hare: warm ginger with dark ear tips, a cream breast that glows like a banked fire and two curls of warm
   air off its back */
const HEARTH_HARE = { fur: '#d88a48', belly: '#f8dca8', E: 11.6, iris: '#c86a20', tip: '#8a4a20', x1: '#ff9a3a', x2: '#ffe0a0',
  sig: (s, m, v, h, [cx, cy]) => paint(s, m.belly, m.belly, 4, (px, py) => Math.hypot(px - cx, py - cy) < 3 && hash(Math.round(px), Math.round(py)) < .7),
  mark: (s, m, v) => { const pts = v === 'front' ? [[22, 40], [42, 42]] : [[20, 38], [30, 37]];
    for (const [a, b] of pts) { stroke(s, a, b, a - 1.2, b - 2.4, '#ffd8a0', .3); stroke(s, a - 1.2, b - 2.4, a + .2, b - 4.8, '#ffd8a0', .3); stroke(s, a + .2, b - 4.8, a - .6, b - 6.6, '#fff0d0', .3); }
    for (const [a, b] of v === 'front' ? [[20, 52], [44, 50], [24, 44]] : [[10, 52], [36, 42]]) fe(s, a, b, .45, .45, '#ffb050'); } };
/* the moon hare: the Jade Hare of the moon, on a mountain hare in its winter white with grey ear tips and the mountain
   hare's shorter ears; a faint glow round it and the little pouch of moonlight it carries held at its breast */
const MOON_HARE = { fur: '#e4e2f0', belly: '#ffffff', E: 10.4, iris: '#5a6ab8', inner: '#e8c0d0', tip: '#9898b8', x1: '#b8a888', x2: '#fff4c0', moon: true,
  sig: (s, m, v, h, [cx, cy]) => { const px = v === 'front' ? cx : cx + 1, py = cy + 1; s.ell(px, py, 3, 2.6, m.x1); relight(s, m.x1, px - 1.2, py - 1.2, 3.4, 3.4); s.ell(px, py - 2.2, 3, .9, m.x1, { flat: 1 }); },
  mark: (s, m, v, h, [cx, cy]) => { const px = v === 'front' ? cx : cx + 1, py = cy + 1; fe(s, px + .4, py - 3.1, 1.9, 1.4, '#fff4c0'); fe(s, px + 1.2, py - 3.6, 1.4, 1.1, '#d8d0ec');
    glow(s, px - .8, py - 2.9, '#fff8d8', .45, .45);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, r = 20 + hash(i, 3) * 4, gx = 32 + Math.cos(a) * r * 1.1, gy = 42 + Math.sin(a) * r * .7; if (gy < 58 && gx > 2 && gx < 62 && gy > 2) fe(s, gx, gy, .4, .4, i % 3 ? '#c8d8ff' : WHITE); } } };
/* ================================ THIMBLEFOX ================================ */
/* a fox no bigger than a teapot, on the fennec's skeleton (12 Dec 2026; docs/anatomy/mammals.md, thimblefox):
   russet and white, standing in both views on four socked legs, the body about 1.8 times as long as the withers are
   high, the head about 30% of the head and body with a short muzzle and big ears, a brush about 60% as long as the body
   streaming behind; digitigrade, each foreleg straight from the elbow at the chest floor to the wrist and the hind leg
   bent forward at the stifle and back at the hock (about 30% of the withers' height). It wears a brass thimble for a
   hat and carries a button in its mouth */
/* digitigrade legs in profile (dogs, foxes, cats; docs/anatomy/mammals.md, Shared anatomy): legD the foreleg from the
   elbow (x, ye) down the forearm to the wrist and the short pastern forward to the paw; legDH the hind leg from the hip
   down and forward to the stifle, back to the hock, the metatarsus near upright to the paw. Each returns the paw */
const legD = (s, M, x, ye, g, r, o = {}) => { const yw = g - (o.wr || .22) * (g - ye) * 2.2; tube(s, [[x, ye], [x + .15, yw]], r, r * .78, M); tube(s, [[x + .15, yw], [x + r * .7, g - .8]], r * .7, r * .66, M);
  s.ell(x + r * 1.05, g - .45, r * 1.15, r * .62, o.paw || M); return [x + r * 1.05, g]; };
const legDH = (s, M, hip, st, hk, g, r, o = {}) => { tube(s, [hip, st], r * 1.8, r * 1.1, o.up || M); tube(s, [st, hk], r * 1.05, r * .72, M); tube(s, [hk, [hk[0] + r * .45, g - .8]], r * .7, r * .66, M);
  s.ell(hk[0] + r * 1.05, g - .45, r * 1.15, r * .62, o.paw || M); return [hk[0] + r * 1.05, g]; };
const tfMats = s => mats(s, { fur: ['#d8743a', { lo: .38 }], furD: '#9a4a1e', white: ['#f6f0e4', { lo: .3 }], sock: '#3a2620', ear: '#3a2620', thim: ['#d8b048', { hi: .4, gl: .75 }], btn: '#5a8ab8' });
const tfF = s => { const m = tfMats(s), hy = 34.6;
  /* the brush streaming back past the right flank, the hind legs a little apart behind the forelegs */
  tube(s, [[37, 46], [43, 44], [47, 39]], 3.2, 3.6, m.fur); tube(s, [[46.4, 40.4], [48, 36.4]], 3, 2, m.white);
  for (const x of [27, 37]) { tube(s, [[x, 47], [x, 57.4]], 1.4, 1.2, m.furD); tube(s, [[x, 53], [x, 57.4]], 1.3, 1.2, m.sock); s.ell(x, 58, 1.8, 1, m.sock); }
  s.ell(32, 44.6, 6.6, 5.4, m.fur); s.ell(32, 42, 5.2, 5, m.fur); soft(s, m.fur, 30, 40, 8, 8);
  s.poly([[29, 38.4], [35, 38.4], [34, 49], [30, 49]], m.white); relight(s, m.white, 31, 43, 5, 6);
  for (const x of [29.4, 34.6]) { tube(s, [[x, 46], [x, 57.4]], 1.5, 1.4, m.sock); s.ell(x, 58, 1.9, 1.1, m.sock); }
  fur(s, m.fur, 1, [24, 38, 40, 50], .7, 3);
  /* the head: big ears out either side, the skull, a short white-cheeked muzzle */
  s.poly([[25.4, hy - 1], [21.6, hy - 10], [29.4, hy - 3.6]], m.fur); s.poly([[38.6, hy - 1], [42.4, hy - 10], [34.6, hy - 3.6]], m.fur);
  s.poly([[26, hy - 2.4], [23.4, hy - 8], [28.4, hy - 3.8]], m.ear); s.poly([[38, hy - 2.4], [40.6, hy - 8], [35.6, hy - 3.8]], m.ear);
  s.ell(32, hy, 6.2, 5, m.fur); soft(s, m.fur, 30, hy - 2, 7, 6, { min: 2 });
  s.poly([[25.8, hy + .4], [29, hy + 2.6], [32, hy + 6], [35, hy + 2.6], [38.2, hy + .4], [36.6, hy + 4.4], [32, hy + 7], [27.4, hy + 4.4]], m.white); relight(s, m.white, 30, hy + 3, 5, 4);
  s.poly([[30.2, hy + 1.6], [33.8, hy + 1.6], [32, hy + 5.6]], m.fur);
  /* the thimble, tipped back on its head */
  s.poly([[27.6, hy - 3.6], [36.4, hy - 3.6], [35.2, hy - 11], [33.6, hy - 12.4], [30.4, hy - 12.4], [28.8, hy - 11]], m.thim); s.edges(m.thim); relight(s, m.thim, 30, hy - 10, 5, 7);
  s.ell(32, hy - 3.4, 5, 1.3, m.thim, { flat: 3 });
  s.ell(32, hy + 7.4, 1.9, 1.7, m.btn);
  /* modelled light: the brush behind, the narrow chest and barrel, the far legs in shadow, the white bib rounded, the
     socks as cylinders, the head a sphere with the snout coming at us; the thimble a lit cylinder */
  cyl(s, m.fur, [[37, 46], [43, 44], [47, 39]], 3.2, { pad: .3, far: true, box: [39, 0, 64, 64] });
  vol(s, m.fur, 32, 43.4, 6.6, 6, { max: 3, grow: 1.04 }); vol(s, m.white, 32, 43.4, 3, 5.4, { max: 3 });
  for (const x of [29.4, 34.6]) cyl(s, m.sock, [[x, 46], [x, 57.4]], 1.5, { pad: .3 });
  occ(s, [m.furD, m.sock], () => true, [24, 46, 40, 51]);
  castUnder(s, [m.white, m.fur], 32, hy + 3, 6.2, 5, 1.6, 1, .6);
  vol(s, m.fur, 32, hy - .4, 6.2, 5, { grow: 1.02, max: 3, box: [0, hy - 6, 64, hy + 3] }); cyl(s, m.fur, [[32, hy + 1.6], [32, hy + 5]], 1.8, { box: [29, hy + 1.6, 35, hy + 6], tilt: -.2, max: 3 }); hot(s, m.fur, 31.6, hy + 4, .45, .4);
  for (const d of [-1, 1]) socket(s, m.fur, 32 + d * 3, hy - .4, 1.5, 1.4);
  cyl(s, m.thim, [[32, hy - 3.6], [32, hy - 12]], 4.2, { pad: .3, tilt: -.1 }); s.ell(32, hy - 3.4, 5, 1.3, m.thim, { flat: 3 });
  s.outline();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) fe(s, 30.2 + c * 1.6 + (r % 2) * .8, hy - 10.4 + r * 1.7, .32, .32, '#8a6a20');
  fe(s, 32, hy + 5.6, .95, .7, NOSE); eye(s, 29, hy - .4, { rx: .95, ry: 1.15, iris: '#e0a030' }); eye(s, 35, hy - .4, { rx: .95, ry: 1.15, iris: '#e0a030' });
  for (const [a, b] of [[-.6, 7], [.6, 7], [-.6, 7.9], [.6, 7.9]]) fe(s, 32 + a, hy + b, .3, .3, '#e8f0ff'); };
const tfS = s => { const m = tfMats(s), g = 58, ye = 47.4, hx = 44.6, hy = 33.6;
  /* the brush streaming back and a little up from the tail root, its white tip */
  tube(s, [[17, 41.4], [10, 41], [5, 37], [3, 32]], 3.2, 3.8, m.fur); tube(s, [[4.4, 34.6], [2.4, 30]], 3.4, 2.4, m.white); relight(s, m.fur, 10, 34, 8, 7);
  /* far legs in shadow */
  legD(s, m.sock, 39.6, ye - 1, g, 1.3, { paw: m.sock }); legDH(s, m.furD, [21.6, 42], [24.4, 47.6], [19.6, 52.4], g, 1.3, { paw: m.sock });
  /* the body: chest, ribcage and loins, the haunch; the white belly line under the chest */
  s.ell(28.4, 42.6, 11.4, 4.8, m.fur); s.ell(36, 43.2, 5, 5, m.fur); s.ell(19.6, 43, 4.6, 4.8, m.fur); soft(s, m.fur, 27, 38, 13, 8);
  s.poly([[30, 46.6], [39, 46.6], [41.4, 41], [38, 48.4], [30, 48]], m.white);
  /* near legs, the black stockings down their fronts */
  legDH(s, m.fur, [19.4, 42.4], [22.6, 48.4], [17.4, 52.6], g, 1.4, { paw: m.sock }); tube(s, [[17.6, 53], [18, 57.2]], 1, .95, m.sock);
  legD(s, m.fur, 37.4, ye - 1.4, g, 1.4, { paw: m.sock }); tube(s, [[37.6, 52], [38.2, 57.2]], 1.05, 1, m.sock); contact(s, m.fur, m.furD, 1);
  fur(s, m.fur, 1, [14, 37, 42, 48], .6, 3);
  /* the neck to the head; the head: skull, short muzzle, the big ear behind the thimble */
  tube(s, [[37.6, 42], [41.4, 36.4]], 3.8, 3.2, m.fur);
  s.poly([[41.4, hy - 2.4], [39.6, hy - 11.4], [45, hy - 3.6]], m.fur); s.poly([[42.2, hy - 3.4], [41, hy - 9.4], [44, hy - 4]], m.ear);
  s.ell(hx, hy, 4, 3.6, m.fur); s.poly([[46.6, hy - 1.4], [52.6, hy + 1.4], [52.4, hy + 2.8], [47, hy + 3.4]], m.fur); soft(s, m.fur, hx - 1, hy - 2, 6, 5, { min: 2 });
  s.poly([[42, hy + 2], [47, hy + 3.4], [52.4, hy + 2.8], [49, hy + 4.8], [44, hy + 5.2]], m.white);
  s.poly([[42, hy - 2.6], [49.4, hy - 5.4], [47.6, hy - 11.6], [46, hy - 12.6], [43.2, hy - 11.6], [42, hy - 9.6]], m.thim); s.edges(m.thim); relight(s, m.thim, 44, hy - 10, 5, 6);
  s.ell(51.4, hy + 4.2, 1.8, 1.6, m.btn);
  s.outline();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) fe(s, 44 + c * 1.6 + (r % 2) * .8, hy - 10 + r * 1.8, .32, .32, '#8a6a20');
  fe(s, 52.8, hy + 1.7, .8, .7, NOSE); eye(s, hx + 1.6, hy - .6, { rx: .95, ry: 1.15, iris: '#e0a030', look: .3 }); fe(s, 51, hy + 4, .3, .3, '#e8f0ff'); fe(s, 51.8, hy + 4.6, .3, .3, '#e8f0ff'); };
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
const tgF = s => { const m = tgMats(s), G = [m.g3, m.g2, m.g1, m.g4], B = 51;
  /* matched to the profile (anatomy redraw, 12 Dec 2026): a slater face on is a low wide arch, about half as wide as it
     is long and far wider than tall; its plates rise no higher than the side's row, the short jointed legs bent out to
     each side and down, the head under the front plate with its pincers and the two long feelers raised in a V */
  for (let i = 3; i >= 0; i--) for (const d of [-1, 1]) { const x0 = 32 + d * (10 + i * 1.2), kx = 32 + d * (15 + i * 2), fx = 32 + d * (17 + i * 2.6), ky = 50.6 - i * .5;
    tube(s, [[x0, 52], [kx, ky], [fx, 58.4]], .8, .5, i % 2 ? m.legB : m.leg); }
  const P = [[15.4, 6.8], [12.8, 5.6], [10.2, 4.4], [7.6, 3.2]];
  P.forEach(([rx, ry], i) => tgDome(s, 32, B, rx, ry, G[i]));
  s.ell(32, B + .8, 15.6, 2, m.body);
  P.forEach(([rx, ry], i) => { vol(s, G[i], 32, B, rx, ry * 1.04, { grow: 1.05, rim: 1.4, max: i === 3 ? 4 : 3 }); tgFrost(s, G[i], i * 13); });
  for (let i = 1; i < 4; i++) contact(s, G[i], G[i - 1], 1);
  for (const d of [-1, 1]) tube(s, [[32 + d * 2, 49], [32 + d * 6, 42.6], [32 + d * 10.6, 37.4]], .6, .4, d < 0 ? m.leg : m.legB);
  s.ell(32, 50.6, 4.8, 3, m.head); vol(s, m.head, 32, 50.6, 4.8, 3, { grow: 1.05 }); castUnder(s, [m.body], 32, B, 6, .2, 1, 1);
  tgClaw(s, m, 28.6, 52.4, 26, 54.4, -1); tgClaw(s, m, 35.4, 52.4, 38, 54.4, 1);
  contact(s, [m.head, m.claw], m.body, 0); contact(s, m.head, m.g4, 1);
  s.outline();
  P.forEach(([rx, ry], i) => { const a = 2.25, gx = 32 + Math.cos(a) * rx * .78, gy = B - Math.sin(a) * ry * .8; fe(s, gx, gy, .8, .4, WHITE); fe(s, gx + 1.8, gy - .5, .35, .3, '#e0f8f8'); });
  for (const d of [-1, 1]) eye(s, 32 + d * 2.8, 50, { rx: .9, ry: .8 }); };
const tgS = s => { const m = tgMats(s), G = [m.g1, m.g2, m.g3];
  /* a sea slater in profile (anatomy redraw): seven body segments each with its pair of short legs bent at the knee
     (fourteen legs, the far ones darker), the plates a low arch about a quarter of the length high, the forked
     uropods behind and the long feelers ahead */
  for (let i = 0; i < 7; i++) tube(s, [[17 + i * 4.4, 52.4], [15.2 + i * 4.6, 55.4], [16.6 + i * 4.4, 58]], .85, .55, i % 2 ? m.legB : m.leg);
  tube(s, [[12, 51.4], [5, 53], [2, 55.4]], .7, .5, m.leg); tube(s, [[12, 52.4], [6, 55.4], [4, 57.4]], .7, .5, m.legB);
  s.ell(32, 51, 21, 3, m.body);
  for (let i = 0; i < 7; i++) { const x = 14 + i * 5.2, g = i === 6 ? m.g4 : G[i % 3], h = 6.6 - Math.abs(i - 3.2) * .8; s.poly([[x - 3.4, 51.6], [x - 2.6, 51.6 - h], [x + .4, 51.6 - h - 1.2], [x + 3.4, 51.6 - h + .4], [x + 3.4, 51.6]], g); }
  for (const g of [m.g1, m.g2, m.g3, m.g4]) { relight(s, g, 28, 44, 22, 8); tgFrost(s, g, 5); }
  s.ell(51.6, 50.2, 4.6, 3.4, m.head); relight(s, m.head, 50, 48.6, 5, 3.4);
  tgClaw(s, m, 52.4, 52.4, 56.4, 54.6, 1);
  tube(s, [[54.6, 48], [59, 43.6], [62.6, 40.4]], .6, .4, m.leg); tube(s, [[53.4, 47.6], [56, 41.6], [58, 37.6]], .6, .4, m.legB);
  s.outline();
  for (let i = 0; i < 7; i++) fe(s, 12.6 + i * 5.2, 51.6 - (6.6 - Math.abs(i - 3.2) * .8) + .2, .8, .4, WHITE);
  eye(s, 53.6, 49, { rx: .9, ry: .8 }); };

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
  /* anatomy redraw, 12 Dec 2026: a cockerel's neck, short and thick under its hackles, not a goose's */
  tube(s, [[32, 33], [32, 28]], 5.4, 4.8, m.body); s.ell(32, 22.6, 5.6, 5.8, m.body); soft(s, m.body, 30, 20.6, 8, 8, { min: 2 });
  for (let i = 0; i < 4; i++) s.ell(28.6 + i * 2.4, 16.2 - (i % 2) * 1.2, 1.6, 2.3, m.comb);
  s.ell(30.4, 29.4, 1.5, 2.2, m.comb); s.ell(33.6, 29.4, 1.5, 2.2, m.comb);
  s.poly([[30.2, 25], [33.8, 25], [32, 28.4]], m.beak); s.edges(m.beak);
  /* modelled light: the round body with the breast swelling toward us, the folded wings either side turning away, the
     neck a cylinder in the head's shadow, the head a sphere, the beak's ridge lit, the snake tail behind */
  cyl(s, m.tail, [[38, 46], [49, 45.4], [54.4, 39], [52, 31.6], [46, 29.4]], 3.6, { taper: .6, far: true, pad: .3 });
  vol(s, m.body, 32, 41.4, 12, 11, { max: 3, grow: 1.02, box: [0, 31, 64, 64] }); vol(s, m.breast, 32, 43.4, 7, 7, { max: 4 });
  for (const d of [-1, 1]) vol(s, m.wing, 32 + d * 10.6, 43, 4.2, 8, { grow: 1.05, max: 3 });
  cyl(s, m.body, [[32, 33], [32, 28]], 5.2, { box: [0, 27, 64, 33], pad: .2 }); castUnder(s, m.body, 32, 22.6, 5.6, 5.8, 1.6, 1, .7);
  vol(s, m.body, 32, 22.4, 5.6, 5.8, { grow: 1.03, max: 3, box: [0, 0, 64, 28.2] }); vol(s, m.beak, 32, 26.2, 1.8, 2, { grow: 1.3 });
  for (const d of [-1, 1]) socket(s, m.body, 32 + d * 3, 22.2, 1.5, 1.4);
  s.outline();
  feet(s, 27, 58.4, '#8a5a10', -1); feet(s, 37, 58.4, '#8a5a10', 1);
  eye(s, 29, 22.2, { rx: .9, ry: 1, iris: '#f0e040' }); eye(s, 35, 22.2, { rx: .9, ry: 1, iris: '#f0e040' });
  stroke(s, 27.2, 20.4, 30.4, 21.2, '#5a2a10', .4); stroke(s, 36.8, 20.4, 33.6, 21.2, '#5a2a10', .4);
  fe(s, 46, 28, .5, .5, INK); stroke(s, 43, 29.8, 41, 30.4, '#d83a2a', .25); };
const ckS = s => { const m = ckMats(s);
  tube(s, [[20, 42], [10, 46], [5, 40], [7, 32], [12, 29]], 3.8, 2.2, m.tail); bars(s, m.tail, m.belly, 3, 1, .2, 3, .7, [2, 26, 22, 50]); s.ell(13.4, 28.4, 3.4, 2.4, m.tail);
  shank(s, m, 30, 48, 57.6); shank(s, m, 37, 48, 57.6);
  s.ell(31, 41, 12.4, 9, m.body); s.ell(40, 37, 6, 7, m.body); soft(s, m.body, 30, 36, 14, 11);
  s.ell(41, 42, 5, 5.4, m.breast); relight(s, m.breast, 40, 40, 6, 6);
  s.poly([[20, 36], [30, 34], [38, 38], [37, 46], [28, 48], [20, 44]], m.wing); s.edges(m.wing); relight(s, m.wing, 26, 36, 12, 10, { max: 3 });
  scallops(s, m.wing, m.covert, 3, [20, 35, 38, 48], 3.6, 3.2, 1.2, .4);
  tube(s, [[40, 34], [42.6, 28.6], [43.6, 25.6]], 5, 4.4, m.body); s.ell(45, 21.4, 5, 5, m.body); soft(s, m.body, 44, 19.6, 7, 7, { min: 2 });
  for (let i = 0; i < 4; i++) s.ell(41.2 + i * 2.3, 15.4 - (i % 2) * 1.2, 1.5, 2.3, m.comb);
  s.ell(49.4, 27, 1.6, 2.4, m.comb);
  s.poly([[49.2, 19.6], [54.4, 21.8], [49.4, 24]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 30, 58.4, '#8a5a10', 1); feet(s, 37, 58.4, '#8a5a10', 1);
  eye(s, 46.8, 20.4, { rx: .9, ry: 1, iris: '#f0e040', look: .3 }); stroke(s, 44.8, 18.6, 48.4, 19.4, '#5a2a10', .4);
  fe(s, 14.6, 27.6, .5, .5, INK); stroke(s, 16.4, 29, 18.6, 29.6, '#d83a2a', .25); };

/* the prism kite: a thin bright bird on long pointed wings, its forked tail streaming ribbons that split the light into
   a rainbow; it hangs in the air */
const RAINBOW = ['#e85a5a', '#f0a040', '#f0e060', '#6ad070', '#5aa8e8', '#9a7ae0'];
const pkMats = s => mats(s, { body: ['#f0f0fa', { lo: .32, cool: '#6a6aa8' }], wing: ['#d8e8f8', { lo: .3, cool: '#5a6aa8' }], wingD: '#a8b8d8', beak: '#f0c060', r0: RAINBOW[0], r1: RAINBOW[1], r2: RAINBOW[2], r3: RAINBOW[3], r4: RAINBOW[4], r5: RAINBOW[5] });
const pkRibbons = (s, m, pts) => { const R = [m.r0, m.r1, m.r2, m.r3, m.r4, m.r5]; pts.forEach((p, i) => tube(s, p, .9, .5, R[i % 6])); };
/* anatomy redraw, 12 Dec 2026: a kite's tail is a fork of feathers (two long outer tines, the notch about a third of
   its length), not loose streamers; here each feather is barred across in the rainbow it splits the light into */
const pkTail = (s, m, pts) => { s.poly(pts, m.wing); s.edges(m.wing); const R = [m.r0, m.r1, m.r2, m.r3, m.r4, m.r5], xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), hz = x1 - x0 > y1 - y0;
  R.forEach((c, i) => paint(s, m.wing, c, 2, (px, py) => { const t = hz ? (x1 - px) / (x1 - x0) : (py - y0) / (y1 - y0); return t > .25 + i * .12 && t < .31 + i * .12; }, [x0, y0, x1, y1])); };
const pkF = s => { const m = pkMats(s);
  pkTail(s, m, [[29.4, 42], [34.6, 42], [37.6, 50], [39.6, 60], [36.4, 58], [32, 52], [27.6, 58], [24.4, 60], [26.4, 50]]);
  for (const d of [-1, 1]) { s.poly([[32 + d * 3, 28], [32 + d * 30, 20], [32 + d * 29, 24], [32 + d * 6, 36]], m.wing); s.poly([[32 + d * 10, 30], [32 + d * 28, 23], [32 + d * 22, 27]], m.wingD); }
  relight(s, m.wing, 26, 22, 30, 12, { max: 3 });
  s.ell(32, 34, 4.6, 10, m.body); s.ell(32, 23, 4.6, 4.6, m.body); soft(s, m.body, 31, 26, 6, 12);
  s.poly([[30.8, 24.8], [33.2, 24.8], [32.8, 27.6], [32, 29.2], [31.2, 27.6]], m.beak);
  /* modelled light: a slim body, the head a sphere over it, its shadow on the breast; each wing a plane bright along its
     leading edge and dimmer to the trailing one */
  vol(s, m.body, 32, 34, 4.6, 10, { grow: 1.04, box: [0, 27, 64, 64] }); castUnder(s, m.body, 32, 23, 4.6, 4.6, 1.4, 1, .8); vol(s, m.body, 32, 23, 4.6, 4.6, { grow: 1.04, max: 3, box: [0, 0, 64, 27.2] });
  for (const d of [-1, 1]) occ(s, m.wing, (px, py) => py > 28 + Math.abs(px - 32) * -.27 + 4.6, [0, 20, 64, 40], 2);
  s.outline();
  eye(s, 30, 22.6, { rx: .8, ry: .9 }); eye(s, 34, 22.6, { rx: .8, ry: .9 });
  RAINBOW.forEach((c, i) => { stroke(s, 8 + i * 1.6, 22.4 + i * .5, 10 + i * 1.6, 23.6 + i * .5, c, .3); stroke(s, 56 - i * 1.6, 22.4 + i * .5, 54 - i * 1.6, 23.6 + i * .5, c, .3); });
  twinkle(s, 12, 14, '#fff8c0'); twinkle(s, 52, 12, '#c8f0ff'); };
const pkS = s => { const m = pkMats(s);
  pkTail(s, m, [[21, 30.6], [11, 31], [1.4, 29], [5, 33], [9.4, 34.4], [3, 38.6], [11.4, 37], [21, 34.6]]);
  s.poly([[30, 30], [16, 12], [21, 13], [36, 29]], m.wingD);
  s.ell(32, 32, 12, 3.6, m.body); s.ell(44, 29.6, 4.4, 4, m.body); soft(s, m.body, 32, 30, 13, 5);
  s.poly([[29, 31], [44, 34], [22, 50], [20, 47]], m.wing); s.edges(m.wing); relight(s, m.wing, 30, 34, 10, 10, { max: 3 });
  s.poly([[47.6, 28.2], [51.4, 28.4], [53, 29.8], [52.6, 31.8], [51.6, 30.6], [47.6, 31.2]], m.beak);
  s.outline();
  eye(s, 45.4, 28.6, { rx: .8, ry: .9, look: .2 });
  RAINBOW.forEach((c, i) => stroke(s, 30 - i * 1.4, 37 + i * 1.6, 26 - i * 1.4, 42 + i * 1.6, c, .3));
  twinkle(s, 54, 16, '#fff8c0'); twinkle(s, 10, 20, '#c8f0ff'); };

/* the firebird: a long-necked bird of red and gold flame, a crest of three flames, folded gold wings and a tail of long
   flame plumes, each ending in an eye of gold */
const fbMats = s => mats(s, { body: ['#c83a2a', { hi: .35 }], breast: '#e86a3a', wing: '#d89a2a', prim: '#c87a1a', primD: '#a85a14', covert: '#f0c050', fire: FIRE, gold: GOLD, beak: '#f0d070', leg: '#8a5a2a' });
const fbPlumes = (s, m, pts) => { for (const p of pts) { tube(s, p, 1.8, .9, m.fire); const [ex, ey] = p[p.length - 1]; s.ell(ex, ey, 2.4, 2.4, m.gold); } };
const fbF = s => { const m = fbMats(s);
  /* anatomy redraw, 12 Dec 2026: a pheasant's build: the neck about a quarter of the body, the legs short, the train a
     narrow wedge of plumes behind and below it, ending in eyes of gold */
  s.poly([[26.6, 46], [37.4, 46], [41.4, 57.6], [32, 58.4], [22.6, 57.6]], m.fire); relight(s, m.fire, 26, 46, 14, 12, { max: 3 });
  shank(s, m, 28.6, 53, 57.6); shank(s, m, 35.4, 53, 57.6);
  s.ell(32, 45, 10, 9.4, m.body); soft(s, m.body, 30, 41, 12, 11);
  s.ell(32, 46.6, 6, 6, m.breast); relight(s, m.breast, 30, 45, 6, 6);
  for (const d of [-1, 1]) s.ell(32 + d * 8.6, 46, 3.4, 6.6, m.wing); relight(s, m.wing, 28, 42, 14, 11, { max: 3 }); scallops(s, m.wing, m.covert, 3, [20, 40, 44, 53], 3.4, 3, 1.1, .4);
  tube(s, [[32, 37], [32, 31]], 4, 3.4, m.body); s.ell(32, 27, 4.6, 4.6, m.body); soft(s, m.body, 31, 25.4, 6, 6, { min: 2 });
  flame(s, m.fire, 29.2, 22.8, 6, 1.3, -1.4); flame(s, m.fire, 32, 22.8, 8, 1.4, 0); flame(s, m.fire, 34.8, 22.8, 6, 1.3, 1.4);
  s.poly([[30.6, 28.4], [33.4, 28.4], [32, 31.6]], m.beak);
  /* modelled light: body, breast toward us, the folded wings turning away, the neck in the head's shadow, the head */
  vol(s, m.body, 32, 45, 10, 9.4, { max: 3, grow: 1.02, box: [0, 36, 64, 64] }); vol(s, m.breast, 32, 46.2, 6, 6, { max: 4 });
  for (const d of [-1, 1]) vol(s, m.wing, 32 + d * 8.6, 46, 3.4, 6.6, { grow: 1.05, max: 3 });
  cyl(s, m.body, [[32, 37], [32, 31]], 4, { box: [0, 30.6, 64, 37], pad: .2 }); castUnder(s, m.body, 32, 27, 4.6, 4.6, 1.4, 1, .7);
  vol(s, m.body, 32, 26.8, 4.6, 4.6, { grow: 1.03, max: 3, box: [0, 0, 64, 31.4] }); hot(s, m.beak, 31.6, 29.2, .5, .4);
  for (const d of [-1, 1]) socket(s, m.body, 32 + d * 2.2, 26.4, 1.3, 1.3);
  s.outline();
  feet(s, 28.6, 58.4, '#5a3a1a', -1); feet(s, 35.4, 58.4, '#5a3a1a', 1);
  eye(s, 29.8, 26.4, { rx: .8, ry: .9, iris: '#f0c040' }); eye(s, 34.2, 26.4, { rx: .8, ry: .9, iris: '#f0c040' });
  for (const [x, y] of [[24.4, 56.6], [39.6, 56.6]]) { fe(s, x, y, 1.4, 1.4, '#f0c040'); fe(s, x, y, .7, .7, '#a8281a'); } motes(s, 6, 5, '#ffc850', [4, 10, 60, 40], '#fff4c0'); };
const fbS = s => { const m = fbMats(s);
  /* the train: a narrow wedge of long flame plumes swept back from the rump, each tip an eye of gold */
  s.poly([[23, 40.6], [10, 41.6], [2, 43.4], [1.6, 47.6], [6, 51.4], [14, 51], [24, 47]], m.fire); relight(s, m.fire, 6, 40, 16, 10, { max: 3 });
  for (const [a, b] of [[[22, 42.6], [4, 44.6]], [[22, 44.4], [5, 48.6]], [[22, 46], [10, 50.4]]]) stroke(s, a[0], a[1], b[0], b[1], '#a8281a', .25);
  shank(s, m, 32, 51, 57.6); shank(s, m, 37.4, 51, 57.6);
  s.ell(32, 44, 11, 7.6, m.body); soft(s, m.body, 30, 40, 13, 10);
  s.ell(40, 45, 4.4, 4.6, m.breast);
  s.poly([[22, 40], [32, 38], [39, 42], [36, 49], [26, 50]], m.wing); s.edges(m.wing); relight(s, m.wing, 28, 40, 10, 8, { max: 3 }); scallops(s, m.wing, m.covert, 3, [22, 39, 39, 50], 3.4, 3, 1.1, .4);
  tube(s, [[39.4, 39.4], [42, 34], [43.6, 30.4]], 4, 3.4, m.body); s.ell(45.2, 27, 4.4, 4.2, m.body); soft(s, m.body, 44, 25.4, 6, 6, { min: 2 });
  flame(s, m.fire, 42.6, 23.6, 6, 1.3, -3); flame(s, m.fire, 44.6, 23.2, 7, 1.4, -2); flame(s, m.fire, 46.6, 23.6, 5, 1.2, -1);
  s.poly([[49, 25.8], [53.6, 27.6], [49, 29]], m.beak);
  s.outline();
  feet(s, 32, 58.4, '#5a3a1a', 1); feet(s, 37.4, 58.4, '#5a3a1a', 1);
  eye(s, 46.8, 26, { rx: .8, ry: .9, iris: '#f0c040', look: .3 });
  for (const [x, y] of [[3.4, 44.6], [3.6, 48.4], [8.6, 50.6]]) { fe(s, x, y, 1.3, 1.3, '#f0c040'); fe(s, x, y, .6, .6, '#a8281a'); } motes(s, 6, 9, '#ffc850', [20, 6, 62, 34], '#fff4c0'); };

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
  for (const d of [-1, 1]) { vol(s, m.wing, 32 + d * 13, 44, 3.4, 5.4, { grow: 1.05, max: 3 }); socket(s, m.down, 32 + d * 7.4, 34.6, 1.8, 2.1); }
  castUnder(s, m.breast, 32, 38.6, 3, 2, 1.2, 1, .9);
  fur(s, m.down, 1, [18, 30, 46, 54], .9, 5); fur(s, m.breast, 2, [24, 38, 40, 52], .6, 7);
  flame(s, m.fire, 32, 28, 13, 3.4, 1.6); flame(s, m.fire, 28.4, 28.6, 7, 2, -2);
  s.poly([[30, 37], [34, 37], [32, 40.6]], m.beak); s.edges(m.beak); hot(s, m.beak, 31.4, 37.8, .6, .45);
  s.outline();
  feet(s, 28, 58.4, '#8a4a1a', -1); feet(s, 36, 58.4, '#8a4a1a', 1);
  /* anatomy redraw, 12 Dec 2026: a bird's eyes sit on the sides of its head, seen face on at its edges */
  eye(s, 24.6, 34.6, { rx: 1.1, ry: 1.6 }); eye(s, 39.4, 34.6, { rx: 1.1, ry: 1.6 }); fe(s, 23.6, 38.4, 1, .5, '#f86a5a'); fe(s, 40.4, 38.4, 1, .5, '#f86a5a');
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
  /* anatomy redraw, 12 Dec 2026: perched upright as an eagle stands, the body about twice as long as deep and tilted
     up, the neck short and thick under the hackles, the head a fifth of the body with the heavy hooked bill, the tail
     hanging behind the feathered legs; the wings raised from the shoulders */
  wing(s, mats(s, far), 36, 31, -1, .86);
  s.poly([[29, 46], [35, 48], [30, 58.6], [23.4, 58]], m.wing); bars(s, m.wing, m.prim, 2, 1, 0, 3, .6, [22, 46, 36, 59]);
  shank(s, m, 35, 51, 57.6); shank(s, m, 40, 51, 57.6);
  s.ell(36, 41, 8.4, 11, m.body); s.ell(40.6, 37.6, 5.6, 7.6, m.body); s.ell(36, 49.6, 3, 3.6, m.body); s.ell(40.4, 49.6, 2.8, 3.4, m.body); soft(s, m.body, 32, 32, 12, 16);
  scallops(s, m.body, m.covert, 3, [32, 30, 48, 52], 3.6, 3, 1.2, .4);
  wing(s, m, 33, 33, -1, .9);
  s.ell(42.4, 26.4, 5.8, 5.6, m.head); s.ell(40, 31, 4.6, 3.6, m.head); soft(s, m.head, 41, 24, 8, 8, { min: 2 });
  for (const [x, y] of [[37.4, 22.4], [39, 19.8], [42, 19]]) tube(s, [[x + 1, y + 2], [x - 4.4, y - 2.6]], 1.2, .55, m.crest);
  s.poly([[46, 24.4], [50, 24.2], [53, 26.4], [53.6, 30], [51.8, 29.4], [50, 28.6], [46, 29]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 35, 58.4, '#2a2024', 1); feet(s, 40, 58.4, '#2a2024', 1);
  tbBolt(s, [[8, 8], [5, 14], [9, 16], [4, 24]]); tbBolt(s, [[24, 18], [21, 24], [25, 25], [21, 31]]);
  eye(s, 44.6, 25.6, { rx: 1, ry: 1.1, iris: '#f0e060', ink: '#1a1a30' }); stroke(s, 41.8, 23.4, 46.6, 24.2, '#1a2040', .5);
  twinkle(s, 58, 40, '#fff070'); twinkle(s, 60, 8, '#fff070'); };

/* the sun phoenix: a phoenix grown, hovering on wide wings of flame with a sun's halo behind its head and a long tail of
   fire; feathers gold at the heart and red at the tips */
const spMats = s => mats(s, { body: ['#ffb030', { hi: .4, gl: .75 }], wing: '#ff6a2a', prim: '#ff5a2a', primD: '#e0401e', covert: '#ffc850', fire: FIRE, halo: ['#f0b830', '#ffd860', '#ffe890', '#fff4c0', '#ffffff'], beak: '#fff0a0', leg: '#c87a1a' });
const spF = s => { const m = spMats(s);
  s.ell(32, 18, 11, 11, m.halo, { flat: 2 }); s.ell(32, 18, 8.4, 8.4, m.halo, { flat: 3 });
  flame(s, m.fire, 32, 42, -19, 3.4, 0); flame(s, m.fire, 29, 42, -15, 2.6, -5); flame(s, m.fire, 35, 42, -15, 2.6, 5);
  for (const d of [-1, 1]) fan(s, m, 32 + d * 5, 31, d, [64, 52, 40, 28, 16, 4, -8, -20], 25, 3.4, { taper: .04 });
  scallops(s, m.covert, m.wing, 2, [12, 22, 52, 40], 3.4, 3, 1.1, .4);
  /* anatomy redraw, 12 Dec 2026: an eagle's legs, feathered at the thigh, hanging under it as it hovers */
  for (const d of [-1, 1]) { shank(s, m, 32 + d * 2.8, 45, 51.4); s.ell(32 + d * 2.8, 44.6, 2.4, 3, m.body); }
  s.ell(32, 37, 6.6, 9.4, m.body); s.ell(32, 22.6, 5, 5, m.body); soft(s, m.body, 30, 28, 9, 14);
  flame(s, m.fire, 32, 18.6, 7, 1.6, 0);
  s.poly([[30.6, 24], [33.4, 24], [32, 27.4]], m.beak);
  vol(s, m.body, 32, 37, 6.6, 9.4, { grow: 1.03, box: [0, 27.4, 64, 64] }); castUnder(s, m.body, 32, 22.6, 5, 5, 1.4, 1, .8); vol(s, m.body, 32, 22.4, 5, 5, { grow: 1.04, max: 3, box: [0, 0, 64, 27.6] });
  s.outline();
  feet(s, 29.2, 52, '#8a4a10', -1); feet(s, 34.8, 52, '#8a4a10', 1);
  eye(s, 29.8, 22, { rx: .8, ry: .9, iris: '#c83a1a' }); eye(s, 34.2, 22, { rx: .8, ry: .9, iris: '#c83a1a' });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(s, 32 + Math.cos(a) * 12, 18 + Math.sin(a) * 12, 32 + Math.cos(a) * 14, 18 + Math.sin(a) * 14, '#ffe890', .3); } };
const spS = s => { const m = spMats(s), far = mats(s, { wing: '#c8401e', prim: '#c83a1a', primD: '#a82a14', covert: '#e09030' });
  /* anatomy redraw, 12 Dec 2026: an eagle hovering: the body tilted up, about twice as long as deep, the wings from the
     shoulders, a short thick neck, the hooked bill, and real legs feathered at the thigh hanging with their talons */
  s.ell(45, 19, 10, 10, m.halo, { flat: 2 }); s.ell(45, 19, 7.6, 7.6, m.halo, { flat: 3 });
  wing(s, far, 37, 27, -1, .82);
  tube(s, [[31, 40], [22, 45], [12, 50], [4, 56]], 2.8, 1, m.fire); tube(s, [[31, 42], [24, 49], [18, 57]], 2.2, .9, m.fire); flame(s, m.fire, 16, 47, 14, 2.4, -7);
  shank(s, m, 36, 44, 50.6); shank(s, m, 40, 43, 49.6);
  s.ell(36, 34, 7, 10, m.body); s.ell(40.4, 30, 5, 7, m.body); s.ell(36, 42.4, 2.6, 3.2, m.body); s.ell(40, 41.4, 2.4, 3, m.body); soft(s, m.body, 32, 26, 12, 16);
  wing(s, m, 34, 29, -1, .9);
  s.ell(44.4, 20.6, 4.6, 4.4, m.body); s.ell(42, 25, 3.8, 3, m.body); soft(s, m.body, 43, 18, 6, 6, { min: 2 }); flame(s, m.fire, 41.6, 17, 6, 1.4, -3);
  s.poly([[47.6, 19], [51.4, 19.2], [53.6, 21], [53.4, 23.6], [52.4, 22.4], [47.6, 23]], m.beak);
  s.outline();
  feet(s, 36, 51.2, '#8a4a10', 1); feet(s, 40, 50.2, '#8a4a10', 1);
  eye(s, 46, 20, { rx: .8, ry: .9, iris: '#c83a1a', look: .3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(s, 45 + Math.cos(a) * 11, 19 + Math.sin(a) * 11, 45 + Math.cos(a) * 13, 19 + Math.sin(a) * 13, '#ffe890', .3); } };

/* the eclipse roc: a black bird big enough to blot out the sun, wings mantled half open, a ring of gold round its head
   like the sun's edge in an eclipse and a gold ring round each eye; every candle gutters when it passes */
const ecMats = s => mats(s, { body: ['#2a2838', { hi: .3, cool: '#3a3a6a' }], head: ['#302e40', { hi: .32 }], wing: '#1e1c2a', prim: '#2a283a', primD: '#201e2e', covert: '#3a3850', ring: GOLD, beak: ['#c8a040', { hi: .4 }], leg: '#4a4658' });
const ecF = s => { const m = ecMats(s);
  s.ell(32, 18, 13, 13, m.ring, { flat: 3 }); s.ell(32, 18, 11, 11, m.body, { flat: 0 });
  /* matched to the profile (owner, 12 Dec 2026): the same half-raised pose, its left wing (our right) lifted high as the
     far wing is in profile, the right one folded along its flank, the long tail showing below between the legs */
  wing(s, mats(s, { wing: '#16141e', prim: '#1e1c28', primD: '#181620', covert: '#2a2838' }), 40, 31, 1, .84);
  s.poly([[26, 47], [38, 47], [41, 57], [32, 53.6], [23, 57]], m.wing); bars(s, m.wing, m.prim, 2, 1, 0, 3, .6, [22, 47, 42, 58]);
  shank(s, m, 27.2, 50, 57.6); shank(s, m, 36.8, 50, 57.6);
  s.ell(32, 40, 11, 13, m.body); soft(s, m.body, 29, 34, 13, 15); scallops(s, m.body, m.covert, 2, [22, 32, 42, 52], 3.8, 3.2, 1.2, .4);
  s.poly([[24.6, 31], [19.6, 36], [18.4, 46], [20, 52], [23, 54], [26.4, 49], [27, 38]], m.covert); s.edges(m.covert);
  for (let i = 0; i < 4; i++) tube(s, [[20 + i * 1.6, 48], [19.4 + i * 1.8, 55 - i * .6]], 1.5, .9, i % 2 ? m.prim : m.primD);
  scallops(s, m.covert, m.prim, 2, [18, 31, 28, 50], 3.4, 3, 1.1, .4); relight(s, m.covert, 21, 36, 6, 10, { max: 3 });
  for (const d of [-1, 1]) s.ell(32 + d * 4.8, 49.4, 3, 3.8, m.body);
  s.ell(32, 20, 7.6, 7.6, m.head); soft(s, m.head, 30, 18, 9, 9, { min: 2 });
  s.poly([[29, 22], [35, 22], [34.6, 26], [33.4, 29.4], [32, 31], [30.6, 29.4], [29.4, 26]], m.beak); s.edges(m.beak);
  /* modelled light: the black breast still rounded (its light steps are kept low and cool), the head's shadow on it, the
     head a sphere, the beak's ridge catching the light */
  vol(s, m.body, 32, 40.4, 11, 13, { max: 3, grow: 1.02, box: [0, 27, 64, 64] }); castUnder(s, m.body, 32, 20, 7.6, 7.6, 2, 1, .75);
  vol(s, m.head, 32, 19.8, 7.6, 7.6, { grow: 1.03, max: 3 }); cyl(s, m.beak, [[32, 22], [32, 30]], 3, { taper: .3, tilt: -.1 }); hot(s, m.beak, 31.2, 24, .6, .6);
  s.outline();
  feet(s, 27.2, 58.4, '#c8a040', -1); feet(s, 36.8, 58.4, '#c8a040', 1);
  for (const d of [-1, 1]) { fe(s, 32 + d * 3.8, 19, 1.9, 1.9, '#f0c040'); eye(s, 32 + d * 3.8, 19, { rx: 1.1, ry: 1.1, ink: '#0e0c14', light: '#ffe890' }); }
  stroke(s, 32, 26, 32, 29, '#7a5a18', .3); };
const ecS = s => { const m = ecMats(s), far = mats(s, { wing: '#16141e', prim: '#1e1c28', primD: '#181620', covert: '#2a2838' });
  /* anatomy redraw, 12 Dec 2026: an eagle's build, perched upright, the far wing raised from the shoulder (never the
     neck), the near one mantled along the flank, the heavy hooked bill, the legs feathered to the feet */
  s.ell(44, 20, 12, 12, m.ring, { flat: 3 }); s.ell(44, 20, 10, 10, m.body, { flat: 0 });
  wing(s, far, 34, 32, -1, .8);
  s.poly([[24, 44], [32, 48], [22, 58.6], [14, 57.4]], m.wing); bars(s, m.wing, m.prim, 2, 1, 0, 3, .6, [12, 44, 32, 59]);
  shank(s, m, 33, 50, 57.6); shank(s, m, 39, 50, 57.6);
  s.ell(33, 41, 10, 10.4, m.body); s.ell(40, 35.4, 6.6, 8, m.body); s.ell(33.4, 49.4, 3.2, 3.8, m.body); s.ell(39.4, 49.4, 3, 3.6, m.body); soft(s, m.body, 28, 32, 16, 16);
  s.poly([[22, 34], [32, 31], [40, 37], [38, 47], [28, 51], [20, 48]], m.covert); s.edges(m.covert); relight(s, m.covert, 24, 33, 14, 12, { max: 3 });
  for (let i = 0; i < 5; i++) tube(s, [[22 + i * 3, 46], [14 + i * 3, 54 - i]], 1.8, 1, i % 2 ? m.prim : m.primD);
  scallops(s, m.covert, m.prim, 2, [20, 31, 40, 51], 3.6, 3, 1.2, .4);
  s.ell(45, 23, 6.2, 6, m.head); s.ell(42, 28.4, 5, 3.6, m.head); soft(s, m.head, 43, 20, 8, 8, { min: 2 });
  s.poly([[49, 20.6], [53.4, 20.6], [56.6, 22.6], [57.8, 26.4], [56.8, 28.8], [55.6, 26.8], [53.4, 26], [49, 26.2]], m.beak); s.edges(m.beak);
  s.outline();
  feet(s, 33, 58.4, '#c8a040', 1); feet(s, 39, 58.4, '#c8a040', 1);
  stroke(s, 50.2, 23.4, 52.4, 23.4, '#7a5a18', .25);
  fe(s, 47.4, 22, 1.9, 1.9, '#f0c040'); eye(s, 47.4, 22, { rx: 1.1, ry: 1.1, ink: '#0e0c14', light: '#ffe890' }); stroke(s, 44.6, 20, 49.6, 20.2, '#0e0c14', .4); };

/* ================================ HOOFED BEASTS ================================ */
/* the true skeleton (owner, 12 Dec 2026: "redraw to make them more anatomically accurate"; docs/anatomy/hoofed.md,
   Shared anatomy and Mythical hoofed beasts). Every one stands on its toes inside its hooves. In profile, facing
   right, the foreleg drops from the elbow (high, at the floor of the ribcage) as one column through the carpus (the
   "knee", a wrist) to the fetlock and a pastern sloping forward to the hoof; the hind leg zig-zags: the thigh down and
   forward to the stifle at the flank, the gaskin down and back to the point of the hock under the point of the
   buttock, the cannon straight down. The neck rises from the front of the chest, the tail sits on the end of the croup.
   Horses (the kelpie, the kirin as its classic text gives it) stand on one solid hoof each; the unicorns of the
   bestiaries and the heraldry on a goat's cloven hooves; the stags and the goat cloven with dewclaws. sk / foreJ /
   hindJ / colJ are the landmarks and legs of js/pixel_polish_1.js (batch 1), so every hoofed animal in the game is
   jointed alike: sk(o) places the landmarks from the withers height H (design units above the ground line g) and the
   reference's shares of H: T trunk (point of shoulder to point of buttock), eF elbow, cF carpus, fF fetlock, hF point
   of hock, sF stifle, cr croup (1 = level with the withers), xs the point of shoulder's x; na / nl the neck's angle and
   length, hl the head's length (drawn at most 10% over life), bw / cw the barrel's and the chest's width from the
   front, r the leg's thickness. o.sig(s, m, v, P) draws before the outline (v: 'back' behind the profile, 'side',
   'fback' behind the front, 'front'), o.mark(s, m, v, P) after it, o.body(s, m, v, P) over the body; P carries the
   head (hx, hy, q), the landmarks (S) and the hooves. */
const sk = o => { const g = o.g || 58, H = o.H, Lt = o.T * H, xs = o.xs, xb = xs - Lt;
  return { g, H, Lt, xs, xb, yw: g - H, yc: g - H * (o.cr || 1), ye: g - o.eF * H, yk: g - (o.cF || .28) * H, yf: g - (o.fF || .09) * H, yh: g - o.hF * H, ys: g - (o.sF || .6) * H }; };
/* a horse's hoof seen from the side: one solid wall sloping forward from the coronet to the toe */
const hoofH = (s, m, x, y, r) => s.poly([[x - r * 1.05, y + .55], [x + r * 1.2, y + .55], [x + r * .55, y - r * 1.15], [x - r * .85, y - r * 1.05]], m);
const hoofAt = (s, hm, x, r, o) => { const hr = r * (o.hoof || .7); if (hm != null) (o.single ? hoofH(s, hm, x, 57.8, hr) : hoof(s, hm, x, 57.8, hr)); return [x, 57.8, hr]; };
/* a foreleg in profile from the elbow (x, y0) down; o.up: the forearm's material (the coat); o.toe: how far forward the
   hoof stands of the cannon; o.single: a horse's solid hoof, no dewclaw; o.feather: a tuft of hair at the fetlock */
const foreJ = (s, M, hm, S, x, y0, r, o = {}) => { const g = S.g, yk = S.yk, yf = S.yf, hx = x + r * (o.toe || .7), U = o.up || M;
  tube(s, [[x - r * .25, y0], [x - r * .05, y0 + (yk - y0) * .45], [x + .1, yk - r * .5]], r * 1.12, r * .6, U); s.ell(x - r * .7, y0 + r * .5, r * .55, r * .6, U);
  if (U !== M) tube(s, [[x + .05, yk - r * 1.4], [x + .1, yk]], r * .6, r * .6, M);
  s.ell(x + .15, yk, r * .68, r * .72, M); tube(s, [[x + .15, yk + r * .3], [x, yf]], r * .5, r * .46, M); s.ell(x, yf, r * .54, r * .5, M); tube(s, [[x, yf], [hx, g - 1]], r * .46, r * .44, M);
  if (o.feather) s.poly([[x - r * .5, yf - r * .4], [x - r * 1.5, yf + r * 1.6], [x - r * .2, yf + r * 1.4]], o.feather);
  if (!o.single && o.dew !== false && hm != null) s.ell(x - r * .55, yf + .9, r * .3, r * .3, hm);
  return hoofAt(s, hm, hx + r * .1, r, o); };
/* a hind leg in profile below the thigh: the gaskin a wedge from the stifle (sx, sy) and the back of the thigh down to
   the hock at hx0, the point of the hock standing out behind it, the cannon straight down, the pastern forward */
const hindJ = (s, M, hm, S, sx, sy, hx0, r, o = {}) => { const g = S.g, yh = S.yh, yf = S.yf, fx = hx0 + (o.slant != null ? o.slant : r * .55), hx = fx + r * (o.toe || .7), U = o.up || M, bk = o.back || [hx0 - r * .4, sy - 2];
  s.poly([[sx + r * .9, sy - 3], [sx + r * .8, sy + r * .2], [(sx + hx0) / 2 + r * .75, (sy + yh) / 2 + r * .1], [hx0 + r * .6, yh - r * .3], [hx0 + r * .5, yh + r * .5],
    [hx0 - r * .3, yh + r * .7], [hx0 - r * .95, yh - r * .1], [hx0 - r * .55, yh - r * 1.3], [hx0 - r * .35, yh - r * 2.6], [bk[0] + r * .3, (bk[1] + yh) / 2], bk], U);
  if (U !== M) tube(s, [[hx0 - .2, yh - r * .5], [hx0, yh + r * .8]], r * .58, r * .56, M);
  s.ell(hx0 - r * .15, yh + r * .1, r * .62, r * .62, M); tube(s, [[hx0, yh + r * .3], [fx, yf]], r * .5, r * .46, M); s.ell(fx, yf, r * .54, r * .5, M); tube(s, [[fx, yf], [hx, g - 1]], r * .46, r * .44, M);
  if (o.feather) s.poly([[fx - r * .5, yf - r * .4], [fx - r * 1.5, yf + r * 1.6], [fx - r * .2, yf + r * 1.4]], o.feather);
  if (!o.single && o.dew !== false && hm != null) s.ell(fx - r * .55, yf + .9, r * .3, r * .3, hm);
  return hoofAt(s, hm, hx + r * .1, r, o); };
/* a leg seen from the front: a column, the carpus (or hock) a knob, the fetlock, the hoof under it */
const colJ = (s, M, hm, S, x, y0, r, o = {}) => { const g = S.g, yk = o.yk || S.yk, yf = S.yf, l = o.lean || 0, U = o.up || M;
  tube(s, [[x, y0], [x + l * .45, yk - r * .5]], r, r * .68, U); s.ell(x + l * .5, yk, r * .74, r * .76, M); if (U !== M) tube(s, [[x + l * .4, yk - r * 1.5], [x + l * .5, yk]], r * .68, r * .68, M);
  tube(s, [[x + l * .5, yk + r * .3], [x + l, yf]], r * .56, r * .5, M); tube(s, [[x + l, yf], [x + l, g - 1]], r * .5, r * .5, M);
  if (o.feather) for (const d of [-1, 1]) s.poly([[x + l + d * r * .4, yf - r * .3], [x + l + d * r * 1.5, yf + r * 1.5], [x + l, yf + r * 1.3]], o.feather);
  const hr = r * (o.hoof || .75); if (hm != null) (o.single ? s.ell(x + l, g - .4, hr * .95, hr * .78, hm) : hoof(s, hm, x + l, g - .2, hr)); return [x + l, g - .2, hr]; };
const darkFar = (s, m) => grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 2) - 1)));
/* the head drawn at q = 1 is L0 design units long (skull to nose), so q holds it to hl x H x 1.1 (+10%) */
const HEAD_L = { horse: 15.6, deer: 13.3, goat: 11.5, dragon: 13 };
const hqPose = o => { const k = o.sk, S = sk(k), q = k.hl * S.H * 1.1 / HEAD_L[o.head], na = k.na * Math.PI / 180, NL = k.nl * S.H;
  const W0 = [S.xs - 3, S.yw + 1.4], N = [W0[0] + Math.cos(na) * NL, W0[1] - Math.sin(na) * NL];
  return { k, S, q, W0, N, hx: N[0] + 1.3 * q, hy: N[1] + 1.3 * q }; };
const hqMats = (s, o) => mats(s, { coat: [o.coat, o.coatO || { lo: .38 }], neck: [o.neck || o.coat, o.coatO || { lo: .38 }], belly: o.belly || mix(o.coat, '#ffffff', .35), leg: o.leg || o.coat, legB: mix(o.leg || o.coat, '#1a1430', .35),
  hoof: o.hoof || '#3a2a26', mane: [o.mane || mix(o.coat, '#1a1430', .3), { lo: .4 }], muz: o.muz || mix(o.coat, '#ffffff', .2), inner: o.inner || '#d8a890', rump: o.rump || o.belly || mix(o.coat, '#ffffff', .35),
  x1: o.x1 || '#f0e8c0', x2: o.x2 || '#7ae8c8', x3: o.x3 || '#4a8a5a', beard: o.beardC || o.neck || o.coat });
/* side: the whole beast in profile, facing right */
const hqSide = o => s => { const m = hqMats(s, o), P = hqPose(o), { k, S, q, W0, N, hx, hy } = P, { H, Lt, xs, xb, yw, yc, ye, ys, yh } = S, r = k.r, horse = o.head === 'horse', goat = o.head === 'goat';
  const fx = xs - Lt * .13, sx = xb + Lt * .3, kx = xb + Lt * .08, Fo = 2.4, cy = (yw + ye) / 2, ry = (ye - yw) / 2, lo = { hoof: o.hoofR || .8, single: o.single, feather: o.feather ? m.mane : null };
  P.v = 'side'; if (o.sig) o.sig(s, m, 'back', P);
  /* far legs in shadow, a step forward of the near ones */
  foreJ(s, m.legB, m.hoof, S, fx + Fo, ye - 1, r * .92, lo); hindJ(s, m.legB, m.hoof, S, sx + Fo, ys, kx + Fo, r * .92, Object.assign({ back: [xb + Fo + .6, yc + 5] }, lo));
  /* a horse's tail falls from the top of the croup behind the haunch, clear of the hocks */
  if (o.tail === 'horse') { tube(s, [[xb + 1.4, yc + 1], [xb - 2.2, yc + 4], [xb - 3.4, yc + 12], [xb - 2.6, yh + 2]], 2.4 * q, 1.6 * q, m.mane); }
  /* the body: the ribcage, the shoulder under the withers, the haunch under the croup and the back between */
  s.ell((xs + xb) / 2 + 1, cy + .6, Lt * .43, ry * .92, m.coat); s.ell(xs - Lt * .21, cy, Lt * .25, ry, m.coat); s.ell(xb + Lt * .21, (yc + ys) / 2, Lt * .22, (ys - yc) / 2 + .5, m.coat);
  s.poly([[xb + Lt * .2, yc], [xs - Lt * .3, yw + .4], [xs - Lt * .15, yw], [xs, cy], [xb + Lt * .2, cy]], m.coat);
  /* the near thigh down and forward to the stifle, the upper arm from the point of the shoulder back to the elbow */
  tube(s, [[xb + Lt * .2, yc + 3], [sx, ys - 1.4]], ry * .72, r * 1.3, m.coat);
  tube(s, [[xs - 1, cy + .6], [fx - .3, ye - .6]], r * 1.7, r * 1.15, m.coat);
  soft(s, m.coat, xb + Lt * .3, yw - 6, Lt * .8, H * .6, { max: 3 });
  swap(s, m.coat, m.belly, (x, y) => y > ye - ry * .42 && x > xb + Lt * .3 && x < xs - Lt * .1);
  fur(s, m.coat, 1, [xb - 2, yw - 2, xs + 2, ye + 4], o.shag || .4, 5);
  if (o.body) o.body(s, m, 'side', P);
  /* the neck from the front of the chest up to the poll; the mane on its crest */
  const nr = (horse ? .9 : goat ? .74 : .78) * ry;
  tube(s, [[xs - 1.6, cy + ry * .2], [(xs + N[0]) / 2, (cy + N[1]) / 2], N], nr, (horse ? 3 : 2.6) * q, o.fleece ? m.coat : m.neck); tube(s, [W0, N], 2.4 * q, 2.4 * q, o.fleece ? m.coat : m.neck);
  relight(s, m.neck, N[0] - 5, N[1], 9, 14, { max: 3 }); contact(s, m.neck, m.coat, 1);
  if (o.maneKind === 'crest') { const T = [[xs - Lt * .26, yw - .4], [(W0[0] + N[0]) / 2 - 1.6, (W0[1] + N[1]) / 2 - 1.4], [N[0] - 1.4 * q, N[1] - .6 * q]]; tube(s, T, 1.8 * q, 1.4 * q, m.mane); }
  if (o.maneKind === 'flame') for (let i = 0; i < 5; i++) { const t = i / 4, x = xs - Lt * .22 + (N[0] - 1.2 * q - xs + Lt * .22) * t, y = yw - .4 + (N[1] - yw + .4) * t; s.poly([[x - 1.2, y + 1], [x - 4 - t, y - 2.6 + t * 1.6], [x + 1.4, y - .2]], m.mane); }
  /* the tail on the end of the croup */
  if (o.tail === 'ox' || o.tail === 'lion') { tube(s, [[xb + 1.2, yc + 1], [xb - 1.4, yc + 4], [xb - 2.6, yc + 9], [xb - 2.4, yh + 1]], .9, .6, o.tail === 'ox' ? m.coat : m.neck); s.ell(xb - 2.4, yh + 2.4, 1.6, 2.4, m.mane); }
  if (o.tail === 'goat') tube(s, [[xb + 1, yc + 1.2], [xb - .6, yc - .4], [xb - 1.2, yc - 2]], 1.2, .7, m.coat);
  if (o.tail === 'deer') tube(s, [[xb + 1.2, yc + 1.2], [xb, yc + 3], [xb - .2, yc + 5.4]], 1, .8, m.rump);
  if (o.tail === 'sheep') tube(s, [[xb + 1, yc + 1], [xb - 1.2, yc + 3], [xb - 1.4, yc + 6.4]], 1.8, 1.4, m.coat);
  /* near legs below the coat */
  const f1 = foreJ(s, m.leg, m.hoof, S, fx, ye - 1, r, Object.assign({ up: o.fleece ? m.coat : m.coat }, lo)), h1 = hindJ(s, m.leg, m.hoof, S, sx, ys, kx, r, Object.assign({ up: m.coat, back: [xb + .1, yc + 3.6] }, lo));
  P.hooves = [f1, h1];
  relight(s, m.leg, xb, ye - 6, Lt, 24, { max: 3 }); contact(s, m.leg, m.coat, 1); darkFar(s, m);
  if (o.rumpPatch) { swap(s, m.coat, m.rump, (x, y) => ((x - xb - 1) / 3.4) ** 2 + ((y - yc - 4.6) / 5) ** 2 < 1); relight(s, m.rump, xb - 1, yc + 1, 5, 8, { max: 3 }); }
  /* the head: ears behind, the skull, the face forward and down */
  if (horse) {
    s.poly([[hx - 1.4 * q, hy - 1.6 * q], [hx - 2.6 * q, hy - 6.4 * q], [hx - .2 * q, hy - 2.4 * q]], m.neck); s.edges(m.neck);
    s.ell(hx, hy, 4 * q, 3.7 * q, m.neck); tube(s, [[hx + q, hy + .6 * q], [hx + 5.4 * q, hy + 3.6 * q], [hx + 8.6 * q, hy + 6.6 * q]], 3.3 * q, 2.6 * q, m.neck); s.ell(hx + 8.6 * q, hy + 7 * q, 2.6 * q, 2.3 * q, m.muz);
    s.ell(hx - .6 * q, hy + 2 * q, 3 * q, 2.6 * q, m.neck); /* the round jowl */
  } else if (goat) {
    const ear = o.droop ? [[hx - 1.6 * q, hy - .4 * q], [hx - 6.6 * q, hy + 2.2 * q], [hx - 2.2 * q, hy + 1.6 * q]] : [[hx - 1.6 * q, hy - 1.2 * q], [hx - 6.4 * q, hy - .8 * q], [hx - 2.2 * q, hy + 1.2 * q]];
    s.poly(ear, m.neck); s.edges(m.neck);
    s.ell(hx, hy, 3.8 * q, 3.6 * q, m.neck); tube(s, [[hx + .6 * q, hy + .4 * q], [hx + 4.6 * q, hy + 3.6 * q], [hx + 6.2 * q, hy + 5.2 * q]], 2.8 * q, 1.9 * q, m.neck); s.ell(hx + 5.6 * q, hy + 4.8 * q, 1.9 * q, 1.7 * q, m.muz);
  } else {
    s.poly([[hx - 1.4 * q, hy - 1.4 * q], [hx - 6.6 * q, hy - 6 * q], [hx - 3.8 * q, hy - .2 * q]], m.neck); s.edges(m.neck);
    s.poly([[hx - 2.4 * q, hy - 1.6 * q], [hx - 5.6 * q, hy - 4.8 * q], [hx - 3.6 * q, hy - .9 * q]], m.inner);
    s.ell(hx, hy, 4.1 * q, 3.7 * q, m.neck);
    if (o.head === 'dragon') { tube(s, [[hx + q, hy + .4 * q], [hx + 5 * q, hy + 2.2 * q], [hx + 7.6 * q, hy + 3.4 * q]], 3.2 * q, 2.6 * q, m.neck); s.ell(hx + 7.4 * q, hy + 3.6 * q, 2.4 * q, 2.4 * q, m.muz); }
    else tube(s, [[hx + q, hy + .4 * q], [hx + 5 * q, hy + 2.6 * q], [hx + 7.4 * q, hy + 4.4 * q]], 3 * q, 1.8 * q, m.neck);
  }
  relight(s, m.neck, hx - 2, hy - 2, 9 * q, 9 * q, { max: 4 });
  if (o.beard) { const bx = hx + (goat ? 3.4 : 6.4) * q, by = hy + (goat ? 5.4 : 7.6) * q; s.poly([[bx - 1.6 * q, by], [bx + .4 * q, by + .2 * q], [bx - .6 * q, by + 4.4 * q], [bx - 1.8 * q, by + 3.6 * q]], m.beard); }
  if (o.sig) o.sig(s, m, 'side', P);
  s.outline();
  if (!o.single) for (const [x, y, rr] of [f1, h1]) cleft(s, x + .2, y, rr);
  if (horse) { fe(s, hx + 10.2 * q, hy + 6.4 * q, .75, .55, NOSE); stroke(s, hx + 7.4 * q, hy + 8.8 * q, hx + 10.2 * q, hy + 8.6 * q, LINE, .3); }
  else if (goat) { fe(s, hx + 6.6 * q, hy + 4.4 * q, .7, .6, NOSE); stroke(s, hx + 4.4 * q, hy + 6.4 * q, hx + 6.6 * q, hy + 6 * q, LINE, .3); }
  else if (o.head === 'dragon') { fe(s, hx + 9.2 * q, hy + 3 * q, .8, .6, NOSE); stroke(s, hx + 4.6 * q, hy + 5 * q, hx + 9.4 * q, hy + 5 * q, LINE, .3); }
  else { fe(s, hx + 8.3 * q, hy + 4 * q, 1.1, .9, NOSE); stroke(s, hx + 5.6 * q, hy + 6 * q, hx + 8.4 * q, hy + 5.6 * q, LINE, .3); }
  if (o.goatEye) { fe(s, hx + 1.4 * q, hy - .6 * q, 1.1, .9, o.goatEye); fe(s, hx + 1.4 * q, hy - .6 * q, .9, .32, '#1e1418'); }
  else eye(s, hx + (horse ? 1.8 : 1.4) * q, hy - .6 * q, Object.assign({ rx: .9, ry: 1.1, look: .2 }, o.eye || {}));
  if (o.mark) o.mark(s, m, 'side', P); };
/* front: the same heights; the head over a narrow chest, the forelegs columns under the points of the shoulder with
   the carpus knobs, the hind feet a little wider behind; the barrel bulging past the chest on both sides */
const hqFront = o => s => { const m = hqMats(s, o), P = hqPose(o), { k, S, q, hy } = P, { H, yw, ye } = S, r = k.r, F3 = A.POLISH_3D, horse = o.head === 'horse', goat = o.head === 'goat', gx = 32;
  const bw = Math.max(5, k.bw * H / 2), lx = Math.max(r * 1.15, k.cw * H / 2 - r * .1), cy = (yw + ye) / 2, ry = (ye - yw) / 2, lo = { hoof: o.hoofR || .85, single: o.single, feather: o.feather ? m.mane : null };
  P.v = 'front'; P.gx = gx; if (o.sig) o.sig(s, m, 'fback', P);
  for (const d of [-1, 1]) colJ(s, m.legB, m.hoof, S, gx + d * (lx + r * .9), ye + 1, r * .86, Object.assign({ lean: d * .3, yk: S.yh }, lo));
  s.ell(gx, cy + 1, bw, ry + .6, m.coat); s.ell(gx, cy + 1.6, lx + r * 1.2, ry, m.coat);
  soft(s, m.coat, gx - 3, yw, bw * 1.6, H * .5, { max: 3 });
  s.ell(gx, ye - 1.4, lx, 2, m.belly, { flat: 1 });
  if (o.body) o.body(s, m, 'front', P);
  const f1 = colJ(s, m.leg, m.hoof, S, gx - lx, ye - 2.4, r, Object.assign({ lean: -.2, up: m.coat }, lo)), f2 = colJ(s, m.leg, m.hoof, S, gx + lx, ye - 2.4, r, Object.assign({ lean: .2, up: m.coat }, lo));
  P.hooves = [f1, f2];
  relight(s, m.leg, gx - 4, ye, 10, 18, { max: 3 }); contact(s, m.leg, m.coat, 1); darkFar(s, m);
  if (!o.body) F3.form(s, m.coat, gx - 1, cy + 1, bw + 1, ry + 1.4, { spec: false, max: 3 }); F3.form(s, m.belly, gx, ye - 1.4, lx + .4, 2.4, { spec: false, max: 2 });
  F3.form(s, m.leg, gx - lx - .2, ye + 8, r * 1.4, 10, { spec: false, max: 3, clip: px => px < gx }); F3.form(s, m.leg, gx + lx + .2, ye + 8, r * 1.4, 10, { spec: false, max: 2, clip: px => px > gx }); F3.cast(s, m.coat, m.leg, 1.4, .3);
  /* the neck rising from the chest to the head; a horse's mane falls on its right side */
  tube(s, [[gx, cy + 2], [gx, hy + 4 * q]], Math.max(3.4, ry * (horse ? .78 : .66)), (horse ? 3 : 2.6) * q, o.fleece ? m.coat : m.neck);
  relight(s, m.neck, gx - 3, hy + 3, 8, 14, { max: 3 }); contact(s, m.neck, m.coat, 1);
  if (o.maneKind === 'crest') tube(s, [[gx + 2.4, hy + 2 * q], [gx + 3.8, (hy + cy) / 2], [gx + 3.4, cy - 2]], 1.6 * q, 1.2 * q, m.mane);
  if (o.maneKind === 'flame') for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const y = hy + 4 * q + i * 4; s.poly([[gx + d * 2.4, y], [gx + d * (6.4 + i * .4), y + 1.6], [gx + d * 2.6, y + 3]], m.mane); }
  /* the head: ears out to the sides, the skull, the face and muzzle coming at us (the nose at the side's height) */
  if (horse) {
    for (const d of [-1, 1]) tube(s, [[gx + d * 2.2 * q, hy - 1.8 * q], [gx + d * 3.2 * q, hy - 6 * q]], 1.3 * q, .7 * q, m.neck);
    s.ell(gx, hy, 3.6 * q, 3.8 * q, m.neck); tube(s, [[gx, hy + q], [gx, hy + 6 * q]], 2.9 * q, 2.4 * q, m.neck); s.ell(gx, hy + 6.6 * q, 2.6 * q, 2.1 * q, m.muz);
  } else if (goat) {
    for (const d of [-1, 1]) tube(s, [[gx + d * 3.4 * q, hy - .6 * q], [gx + d * 7.6 * q, hy + (o.droop ? 2 : .6) * q]], 1.4 * q, .9 * q, m.neck);
    s.ell(gx, hy, 3.3 * q, 3.7 * q, m.neck); tube(s, [[gx, hy + q], [gx, hy + 4.6 * q]], 2.4 * q, 1.8 * q, m.neck); s.ell(gx, hy + 4.8 * q, 1.9 * q, 1.5 * q, m.muz);
  } else {
    for (const d of [-1, 1]) { tube(s, [[gx + d * 2.6 * q, hy - 1.6 * q], [gx + d * 8.6 * q, hy - 4.2 * q]], 1.8 * q, 1 * q, m.neck); tube(s, [[gx + d * 3.6 * q, hy - 2 * q], [gx + d * 7.6 * q, hy - 3.8 * q]], .7 * q, .45 * q, m.inner); }
    s.ell(gx, hy, 3.4 * q, 3.9 * q, m.neck);
    if (o.head === 'dragon') { tube(s, [[gx, hy + q], [gx, hy + 3.8 * q]], 2.9 * q, 2.6 * q, m.neck); s.ell(gx, hy + 4 * q, 2.6 * q, 2 * q, m.muz); }
    else tube(s, [[gx, hy + q], [gx, hy + 4.2 * q]], 2.6 * q, 1.9 * q, m.neck);
  }
  if (horse) s.ell(gx - .4, hy - 3.4 * q, 2.2 * q, 1.3 * q, m.mane); /* the forelock */
  if (o.beard) s.poly([[gx - 1.4 * q, hy + (goat ? 5.6 : 8) * q], [gx + 1.4 * q, hy + (goat ? 5.6 : 8) * q], [gx + .4 * q, hy + (goat ? 10.4 : 12) * q], [gx - .4 * q, hy + (goat ? 10.4 : 12) * q]], m.beard);
  relight(s, m.neck, gx - 2.5, hy - 2, 7, 10, { max: 4 });
  F3.form(s, m.neck, gx - .6, (cy + hy) / 2 + 2, Math.max(3.6, ry * .7), (cy - hy) / 2 + 2, { spec: false, max: 3, clip: (px, py) => py > hy + 4.4 * q }); F3.cast(s, m.neck, m.coat, 1.6, .3, 1, [0, cy - 4, 64, 64]);
  const face = horse ? 6.6 : goat ? 4.6 : 4.2;
  F3.form(s, m.neck, gx - .6, hy + .6 * q, 3.6 * q, 4.6 * q, { spec: false, max: 3, clip: (px, py) => py <= hy + 4.4 * q && py >= hy - 4.6 * q && Math.abs(px - gx) < 4 * q });
  F3.form(s, [m.neck, m.muz], gx - .3, hy + face * q, 2.4 * q, 2 * q, { spec: .08, reach: 1.05, min: 2 });
  F3.socket(s, m.neck, gx - 2.7 * q, hy - .4 * q, 1.2, 1.2); F3.socket(s, m.neck, gx + 2.7 * q, hy - .4 * q, 1.2, 1.2);
  if (o.sig) o.sig(s, m, 'front', P);
  F3.bounce(s, [m.coat, m.neck, m.leg]);
  s.outline();
  if (!o.single) for (const [x, y, rr] of [f1, f2]) cleft(s, x, y, rr);
  if (horse) { fe(s, gx - 1.4 * q, hy + 7.2 * q, .7, .55, NOSE); fe(s, gx + 1.4 * q, hy + 7.2 * q, .7, .55, NOSE); }
  else if (goat) { fe(s, gx - .8 * q, hy + 5 * q, .55, .45, NOSE); fe(s, gx + .8 * q, hy + 5 * q, .55, .45, NOSE); }
  else fe(s, gx, hy + (o.head === 'dragon' ? 4.4 : 4.4) * q, 1.5, .95, NOSE);
  for (const d of [-1, 1]) { const ex = gx + d * (horse ? 3 : 2.7) * q, ey = hy - .4 * q; if (o.goatEye) { fe(s, ex, ey, 1, .85, o.goatEye); fe(s, ex, ey, .8, .3, '#1e1418'); } else eye(s, ex, ey, Object.assign({ rx: .8, ry: 1.05 }, o.eye || {})); }
  if (o.mark) o.mark(s, m, 'front', P); };
/* antlers (from js/pixel_polish_1.js's red deer and wapiti, batch 1): in profile each beam rises from its pedicle above
   and behind the eye and sweeps back over the neck, tines forward and up, the far beam behind in shadow; from the front
   the same rise spreading out and up. A red deer's crown for the mirelight stag, a wapiti's long beams for the star stag;
   the kirin's coral branches lower and more twisted */
const ANT = {
  redS: [[[0, 0], [-2.2, -3.4], [-5, -7.2], [-7.6, -10.6], [-8.8, -13.6], [-8.4, -15.4]], [[-.3, -.9], [3.4, -2.2]], [[-1, -2], [2.6, -3.8]], [[-5, -7.2], [-2.8, -10.2]],
    [[-8.6, -12.8], [-11.6, -14.6]], [[-8.8, -13.8], [-7, -16.6]], [[-8.4, -15.4], [-9.8, -17.4]]],
  redF: [[[0, 0], [2.4, -3.4], [5, -7.4], [6.6, -11], [7, -13.6], [6.4, -15.4]], [[.4, -1], [-.8, -3]], [[1.2, -2.2], [.4, -4.6]], [[5, -7.4], [3.4, -10]],
    [[6.8, -12.6], [9.6, -14.6]], [[7, -13.6], [5.4, -16.6]], [[6.4, -15.4], [7.6, -17.4]]],
  elkS: [[[0, 0], [-3.4, -3.4], [-7.4, -6.6], [-11.4, -9], [-15.4, -10.6], [-18.6, -11.2]], [[-.3, -.9], [4, -2]], [[-1.2, -1.8], [3, -4]], [[-5.4, -5], [-3.4, -9]],
    [[-9.4, -8], [-8.4, -13.6]], [[-13.4, -10], [-13.4, -14.4]], [[-17, -11], [-17.6, -14.4]]],
  elkF: [[[0, 0], [3, -3.6], [6, -7], [8, -10.4], [8.6, -12.4]], [[.5, -1], [-.6, -3.4]], [[1.4, -2], [.6, -5]], [[4.4, -5.4], [2.6, -8.6]],
    [[6.6, -8.4], [10.6, -11]], [[8, -10.4], [11, -13.6]], [[8.6, -12.4], [8, -14.4]]],
  coralS: [[[0, 0], [-1.4, -3.4], [-3.6, -6.6], [-4.4, -10]], [[-1.4, -3.4], [1.4, -5.6], [2, -8.4]], [[-3.6, -6.6], [-6.6, -7.6]], [[-4.4, -10], [-2.4, -12]], [[-4.4, -10], [-6.6, -11.6]]],
  coralF: [[[0, 0], [1.6, -3.4], [3, -6.8], [3.4, -10]], [[1.6, -3.4], [-.4, -5.8], [-.4, -8.4]], [[3, -6.8], [6, -7.8]], [[3.4, -10], [1.6, -12]], [[3.4, -10], [5.6, -11.6]]]
};
/* a single horn from the forehead, between and just above the eyes, leaning forward on the line of the face (35 degrees
   from upright); a narwhal's left-hand spiral cut round it after the outline */
const hornGeo = ({ v, hx, hy, q, gx }, len) => v === 'front' ? { bx: gx, by: hy - 3 * q, tx: gx, ty: hy - 3 * q - len * .8 } : { bx: hx + 2.4 * q, by: hy - 2.8 * q, tx: hx + 2.4 * q + len * .57, ty: hy - 2.8 * q - len * .82 };
const horn = (M, len) => (s, m, v, P) => { if (v !== 'side' && v !== 'front') return; const { bx, by, tx, ty } = hornGeo(P, len), nx = -(ty - by), ny = tx - bx, L = Math.hypot(nx, ny), w = 1.6 * P.q / 1.1;
  s.poly([[bx + nx / L * w, by + ny / L * w], [tx, ty], [bx - nx / L * w, by - ny / L * w]], m[M]); s.edges(m[M]); cyl(s, m[M], [[bx, by], [tx, ty]], w, { taper: .2, pad: .3 }); };
const hornMark = (c, len) => (s, m, v, P) => { if (v !== 'side' && v !== 'front') return; const { bx, by, tx, ty } = hornGeo(P, len), nx = -(ty - by), ny = tx - bx, L = Math.hypot(nx, ny), w = 1.6 * P.q / 1.1;
  for (let i = 1; i < 6; i++) { const t = i / 6, px = bx + (tx - bx) * t, py = by + (ty - by) * t, ww = w * (1 - t) * 1.05; stroke(s, px - nx / L * ww, py - ny / L * ww + .5, px + nx / L * ww, py + ny / L * ww - .5, c, .22); } };
const seq = (...fs) => (s, m, v, P) => { for (const f of fs) if (f) f(s, m, v, P); };
/* the mirelight stag: a red deer of the fen, bog-dark and long-legged, its red-deer crown sweeping back, hung with moss
   that glows marsh green, motes drifting off it */
const MIRE = { head: 'deer', coat: '#4a5a3e', neck: '#3e4c34', belly: '#6a7a50', leg: '#3a4630', rump: '#8a9a6a', tail: 'deer', rumpPatch: true, eye: { iris: '#9af07a', ink: '#1a2a14' },
  x1: ['#3a8a4a', '#5ac85a', '#9af07a', '#d0ffb0', '#ffffff'],
  sk: { H: 26, T: 1.15, eF: .55, cF: .28, hF: .4, sF: .6, cr: .98, xs: 43, na: 54, nl: .56, hl: .4, bw: .35, cw: .24, r: 1.9 },
  sig: (s, m, v, P) => { if (v === 'fback' || v === 'back') { if (v === 'back') branch(s, m.legB, P.hx - .9 * P.q + 1.2, P.hy - 3.3 * P.q - .4, 1, ANT.redS.map(g => g.map(([a, b]) => [a * P.q, b * P.q])), 1.05 * P.q, .48); return; }
    if (v === 'side') branch(s, m.x1, P.hx - .9 * P.q, P.hy - 3.3 * P.q, 1, ANT.redS.map(g => g.map(([a, b]) => [a * P.q, b * P.q])), 1.05 * P.q, .48);
    else for (const d of [-1, 1]) branch(s, m.x1, P.gx + d * 2.2 * P.q, P.hy - 3.3 * P.q, d, ANT.redF.map(g => g.map(([a, b]) => [a * P.q, b * P.q])), 1.1 * P.q, .5);
    relight(s, m.x1, (P.gx || P.hx) - 6, P.hy - 18, 14, 12, { min: 2 }); },
  mark: (s, m, v, P) => { const ax = v === 'front' ? P.gx : P.hx - 6 * P.q, ay = P.hy - 12 * P.q;
    /* moss hanging off the beams */
    for (const [a, b] of v === 'front' ? [[-6, 2], [6.4, 1], [-4, -3], [5, -4]] : [[-1, 3], [2, 6], [-3, -1]]) { const x = ax + a * P.q, y = ay + b * P.q; stroke(s, x, y, x + .2, y + 2.2, '#5ac85a', .32); fe(s, x + .2, y + 2.6, .45, .45, '#d0ffb0'); }
    for (let i = 0; i < 6; i++) { const x = ax - 14 + hash(i, 41) * 28, y = 2 + hash(i, 43) * 12; if (s.get(x, y) == null) glow(s, x, y, '#9af07a', .5, .5); } } };
/* the star stag: a dark stag of wapiti build with stars in its coat and pale, long back-swept antlers */
const STAR = { head: 'deer', coat: '#2a3058', neck: '#262a50', belly: '#323a66', leg: '#22284a', rump: '#4a5288', tail: 'deer', rumpPatch: true, mane: null, eye: { iris: '#c8d8ff', ink: '#0e1028' },
  x1: ['#c8c8e0', { lo: .3 }],
  sk: { H: 28, T: 1.15, eF: .55, cF: .28, hF: .4, sF: .6, cr: .97, xs: 44, na: 46, nl: .5, hl: .37, bw: .36, cw: .25, r: 2 },
  sig: (s, m, v, P) => { const S = g => g.map(([a, b]) => [a * P.q, b * P.q]); if (v === 'back') branch(s, m.legB, P.hx - .9 * P.q + 1.2, P.hy - 3.3 * P.q - .4, 1, ANT.elkS.map(S), 1.1 * P.q, .5);
    if (v === 'side') branch(s, m.x1, P.hx - .9 * P.q, P.hy - 3.3 * P.q, 1, ANT.elkS.map(S), 1.15 * P.q, .5);
    if (v === 'front') for (const d of [-1, 1]) branch(s, m.x1, P.gx + d * 2.2 * P.q, P.hy - 3.3 * P.q, d, ANT.elkF.map(S), 1.15 * P.q, .5);
    if (v === 'side' || v === 'front') relight(s, m.x1, (P.gx || P.hx) - 8, P.hy - 18, 16, 12, { min: 2 }); },
  mark: (s, m, v) => { for (let i = 0; i < 22; i++) { const x = 6 + hash(i, 51) * 52, y = 24 + hash(i, 53) * 30, g = s.get(x, y);
    if (g === m.coat || g === m.neck || g === m.leg) fe(s, x, y, .45, .45, i % 4 ? '#e8e8ff' : '#fff0a0'); } twinkle(s, v === 'front' ? 52 : 8, 12, '#e8e8ff'); twinkle(s, v === 'front' ? 10 : 26, 8, '#fff0a0', 1); } };
/* the kirin (qilin): a scaled, golden deer-horse on the horse's skeleton with deer-light limbs and the classic text's
   horse hooves, an upright neck with a flame-like mane, a shorter, broader dragon's muzzle with whiskers, coral antlers
   and an ox's tail with a tuft; it walks on grass without bending it (a little light under each hoof) */
const KIRIN = { head: 'dragon', single: true, coat: '#e0a83a', neck: '#e8b444', belly: '#f8e8a0', leg: '#c88a2a', hoof: '#6a4a2a', mane: '#5ab8a8', muz: '#f0c860', tail: 'ox', eye: { iris: '#4a8a3a' },
  x2: ['#4ab8a0', '#6ae8c8', '#a8f8e0', '#d8fff0', '#ffffff'], maneKind: 'flame',
  sk: { H: 30, T: 1.02, eF: .57, cF: .29, hF: .37, sF: .6, cr: .96, xs: 41, na: 60, nl: .56, hl: .36, bw: .34, cw: .25, r: 1.75 },
  body: (s, m, v) => { if (v === 'side') scallops(s, m.coat, m.leg, 1, [4, 24, 50, 50], 3.4, 2.8, 1.1, .38); else scallops(s, m.coat, m.leg, 1, [16, 30, 48, 50], 3.4, 2.8, 1.1, .38); },
  sig: (s, m, v, P) => { const S = g => g.map(([a, b]) => [a * P.q, b * P.q]); if (v === 'back') branch(s, m.legB, P.hx - .6 * P.q + 1, P.hy - 3.2 * P.q - .4, 1, ANT.coralS.map(S), 1.2 * P.q, .7);
    if (v === 'side') branch(s, m.x2, P.hx - .6 * P.q, P.hy - 3.2 * P.q, 1, ANT.coralS.map(S), 1.2 * P.q, .7);
    if (v === 'front') for (const d of [-1, 1]) branch(s, m.x2, P.gx + d * 2.2 * P.q, P.hy - 3.3 * P.q, d, ANT.coralF.map(S), 1.2 * P.q, .7); },
  mark: (s, m, v, P) => { for (const [x] of P.hooves) fe(s, x, 59.4, 1.6, .4, '#fff0a0'); if (v === 'front') for (const d of [-1, 1]) fe(s, 32 + d * (P.k.cw * P.S.H / 2 + P.k.r * .9), 59.4, 1.4, .35, '#fff0a0');
    /* whiskers off the muzzle */
    if (v === 'side') { const x = P.hx + 7.6 * P.q, y = P.hy + 4 * P.q; stroke(s, x, y, x + 2.4, y + 2.6, '#6ae8c8', .25); stroke(s, x + 2.4, y + 2.6, x + 1.6, y + 4.6, '#6ae8c8', .25); }
    else for (const d of [-1, 1]) { const x = 32 + d * 2.4 * P.q, y = P.hy + 4.2 * P.q; stroke(s, x, y, x + d * 3, y + 2, '#6ae8c8', .25); stroke(s, x + d * 3, y + 2, x + d * 3.4, y + 4, '#6ae8c8', .25); } } };
/* the kelpie: a water horse of the lochs on the plain horse skeleton, one solid hoof a foot; a sea-dark wet coat, weed
   heavy in its mane and tail, drips falling from it */
const KELPIE = { head: 'horse', single: true, coat: '#2e5a5a', neck: '#2a5254', belly: '#3e6a66', leg: '#24484a', mane: '#3a7a3a', muz: '#4a7a72', tail: 'horse', maneKind: 'crest', eye: { iris: '#7ae8c8', ink: '#0a1a1a' },
  sk: { H: 32, T: 1.0, eF: .57, cF: .28, fF: .1, hF: .37, sF: .6, cr: .98, xs: 38, na: 54, nl: .58, hl: .4, bw: .38, cw: .29, r: 2.1 },
  mark: (s, m, v, P) => { const D = v === 'front' ? [[22, 46], [42, 48], [29, 52], [44, 32]] : [[10, 52], [30, 52], [52, 36], [24, 46]]; for (const [x, y] of D) { fe(s, x, y, .5, .8, '#9ae8e0'); fe(s, x, y + 2.4, .35, .5, '#6ac8c8'); }
    const W = v === 'front' ? [[35.6, P.hy + 10], [36, P.hy + 18], [35.4, P.hy - 3]] : [[P.hx - 10, P.hy + 9], [P.hx - 6, P.hy + 3], [P.S.xb - 3, P.S.yc + 10], [P.S.xb - 3.6, P.S.yc + 16]];
    for (const [x, y] of W) { stroke(s, x - 1, y, x + 1, y + 2, '#5ab84a', .4); fe(s, x + 1.2, y + 2.6, .5, .5, '#7ad85a'); } } };
/* the unicorn of the Hollow: the bestiaries' "little goat" unicorn, real and nothing like the paintings: a stocky
   pony's build (a deeper chest, shorter legs, a thicker neck, a bigger head), a goat's cloven hooves, a shaggy dun-lilac
   coat muddy to the knees, burrs in its mane, a dull pearl horn from the forehead and a scowl */
const TWI_U = { head: 'horse', coat: '#8a7aa8', neck: '#8a7aa8', belly: '#9a8cb4', leg: '#7a6a96', mane: '#4a3a5a', muz: '#b0a2c8', tail: 'horse', maneKind: 'crest', shag: .9, eye: { iris: '#c84a4a' },
  x1: ['#d8d0c0', { lo: .32 }],
  sk: { H: 29, T: 1.05, eF: .52, cF: .27, fF: .1, hF: .35, sF: .58, cr: .98, xs: 38, na: 46, nl: .52, hl: .42, bw: .42, cw: .31, r: 2.2 },
  sig: seq(horn('x1', 11), (s, m, v) => { if (v === 'side' || v === 'front') { const mud = mats(s, { mud: ['#6a4a2a', { lo: .4 }] }).mud; paint(s, [m.leg, m.legB, m.hoof], mud, 2, (x, y) => y > 50 + hash(Math.round(x), 3) * 3); } }),
  mark: seq(hornMark('#8a7a68', 11), (s, m, v, P) => { const { hx, hy, q } = P; if (v === 'front') { stroke(s, 32 - 4.6 * q, hy - 2.2 * q, 32 - 1.2 * q, hy - 1.2 * q, '#2a1a2a', .5); stroke(s, 32 + 4.6 * q, hy - 2.2 * q, 32 + 1.2 * q, hy - 1.2 * q, '#2a1a2a', .5); }
    else stroke(s, hx - .4 * q, hy - 1.8 * q, hx + 3.2 * q, hy - 1.2 * q, '#2a1a2a', .5);
    for (const [a, b] of v === 'front' ? [[35.4, hy + 9], [36, hy + 15]] : [[hx - 8, hy + 6], [hx - 4, hy + 1]]) fe(s, a, b, .8, .8, '#5a4a2a');
    for (const [a, b] of v === 'front' ? [[26, 53], [38, 51]] : [[22, 53], [42, 55]]) fe(s, a, b, .7, .5, '#4a3018'); }) };
/* the celestial unicorn: the one in the paintings, after the heraldry: a light riding horse's body, a goat's beard
   and cloven hooves, a lion's thin tail ending in a tuft, tufts at the fetlocks, a long gold spiral horn from the
   forehead; moon-white, a silver mane and stars trailing after it like ducklings */
const CEL_U = { head: 'horse', coat: '#ece8ff', neck: '#ece8ff', belly: '#f6f4ff', leg: '#dcd6f4', mane: '#a8b8e8', muz: '#f6f2ff', hoof: '#c8a040', coatO: { lo: .3, cool: '#6a6ab8' }, tail: 'lion', maneKind: 'crest', beard: true, feather: true, eye: { iris: '#6a5ab8' }, beardC: '#c8d0f0', x1: ['#f0c75a', { hi: .4, gl: .8 }],
  sk: { H: 30, T: 1.0, eF: .57, cF: .28, fF: .1, hF: .37, sF: .6, cr: .98, xs: 39, na: 56, nl: .58, hl: .38, bw: .36, cw: .27, r: 1.85 },
  sig: horn('x1', 16), mark: seq(hornMark('#a87a20', 16), (s, m, v) => { const T = v === 'front' ? [[8, 30], [12, 22], [54, 26], [50, 16], [6, 44]] : [[4, 26], [8, 18], [14, 12], [2, 36], [22, 8]];
    T.forEach(([x, y], i) => twinkle(s, x, y, i % 2 ? '#fff0a0' : '#e0e8ff', 1.4 - i * .12)); }) };
/* the chimehorn: a stocky goat of the high pastures whose back-swept scimitar horns are ridged and hung at the tips
   with little brass bell-chimes, the bellwether's bells; a beard, an upturned tail and a cross look */
const CH_H = { side: [[0, 0], [-1.2, -3.6], [-3.6, -6.8], [-7, -8.8], [-10.4, -9.2]], front: [[0, 0], [1, -3.4], [2.4, -6.6], [4.4, -9], [6.4, -10]] };
const chHorn = (s, M, x, y, pts, q, d = 1, far) => { const Pp = pts.map(([a, b]) => [x + d * a * q, y + b * q]); tube(s, Pp, 1.7 * q, .6, M); cyl(s, M, Pp, 1.7 * q, { taper: .35, pad: .3, rings: [1.6, .6], far, rim: .7 }); return Pp[Pp.length - 1]; };
const chBell = (s, m, bx, top) => { s.poly([[bx - 1, top], [bx + 1, top], [bx + 1.3, top + 1.8], [bx + 2.3, top + 3.6], [bx - 2.3, top + 3.6], [bx - 1.3, top + 1.8]], m.x2); s.ell(bx, top + .5, 1.15, .9, m.x2); s.ell(bx, top + 3.6, 2.4, .7, m.x2); relight(s, m.x2, bx - 1, top + .8, 2.8, 4); };
const chTips = P => P.v === 'front' ? [-1, 1].map(d => [P.gx + d * 2 * P.q + d * CH_H.front[4][0] * P.q, P.hy - 3 * P.q + CH_H.front[4][1] * P.q]) : [[P.hx - .4 * P.q + CH_H.side[4][0] * P.q, P.hy - 3.2 * P.q + CH_H.side[4][1] * P.q]];
const CHIME = { head: 'goat', coat: '#c8ccd8', neck: '#b8bccc', belly: '#dadce6', leg: '#a8acbc', hoof: '#3a3a44', tail: 'goat', beard: true, droop: false, goatEye: '#d8a030', shag: .6,
  x1: ['#7a7686', { lo: .42, hi: .36 }], x2: ['#d8a840', { hi: .4, gl: .75 }],
  sk: { H: 27, T: 1.15, eF: .5, cF: .27, hF: .36, sF: .58, cr: .95, xs: 43, na: 52, nl: .4, hl: .36, bw: .32, cw: .26, r: 1.75 },
  sig: (s, m, v, P) => { if (v === 'back') chHorn(s, m.legB, P.hx - .4 * P.q + 1, P.hy - 3.4 * P.q, CH_H.side, P.q, 1, true);
    if (v === 'side') { chHorn(s, m.x1, P.hx - .4 * P.q, P.hy - 3.2 * P.q, CH_H.side, P.q); for (const [bx, by] of chTips(P)) chBell(s, m, bx, by + 1.4); }
    if (v === 'front') { for (const d of [-1, 1]) chHorn(s, m.x1, P.gx + d * 2 * P.q, P.hy - 3 * P.q, CH_H.front, P.q, d); for (const [bx, by] of chTips(P)) chBell(s, m, bx, by + 1.4); } },
  mark: (s, m, v, P) => { if (v !== 'side' && v !== 'front') return;
    for (const [bx, by] of chTips(P)) { const top = by + 1.4; stroke(s, bx, top - 1.4, bx, top, '#3a3020', .25); fe(s, bx - .7, top + 1.2, .4, .55, '#fff4c8'); fe(s, bx, top + 4.1, .45, .4, '#4a3008');
      stroke(s, bx - 3, top - 1, bx - 4.2, top - 2.4, '#f0d070', .25); stroke(s, bx + 3, top - 1, bx + 4.2, top - 2.4, '#f0d070', .25); }
    const { hx, hy, q } = P; if (v === 'front') { stroke(s, 32 - 4.4 * q, hy - 2 * q, 32 - 1.2 * q, hy - 1.2 * q, '#3a2a30', .45); stroke(s, 32 + 4.4 * q, hy - 2 * q, 32 + 1.2 * q, hy - 1.2 * q, '#3a2a30', .45); }
    else stroke(s, hx - .2 * q, hy - 1.8 * q, hx + 2.8 * q, hy - 1.4 * q, '#3a2a30', .45); } };
/* the nimbus grazer: a sheep the size of a carthorse under a fleece of cloud (a Merino left unshorn for years). The
   fleece stands off the trunk and the neck about a third of the withers height all round and stops at the elbows and the
   stifles; under it a sheep's skeleton, the bare slim legs coming out under the hidden body at a sheep's spacing, the
   bare grey face, small curled horns and a little rain falling from under its belly */
const NIMBUS = { head: 'goat', fleece: true, coat: '#e8eef8', neck: '#5a6478', belly: '#c8d4e8', leg: '#4a5468', hoof: '#2a2a34', coatO: { lo: .28, cool: '#5a6aa0' }, muz: '#6a7488', tail: 'sheep', droop: true, eye: { iris: '#5a8ac8' },
  x1: ['#c8c0a8', { lo: .32 }],
  sk: { H: 24, T: 1.2, eF: .5, cF: .27, hF: .35, sF: .56, cr: .98, xs: 42, na: 36, nl: .38, hl: .36, bw: .5, cw: .3, r: 1.7 },
  body: (s, m, v, P) => { const { S } = P, { xs, xb, yw, ye, Lt, H } = S, f = .3 * H, cy = (yw + ye) / 2;
    if (v === 'front') s.ell(32, cy + 1, P.k.bw * H / 2 + f * .5, (ye - yw) / 2 + f * .55, m.coat); else s.ell((xs + xb) / 2, cy + 1, Lt * .6, (ye - yw) / 2 + f * .6, m.coat);
    const B = v === 'front' ? [[32 - 8, cy - 1, 6.4], [32, cy - 3, 7.4], [32 + 8, cy - 1, 6.4], [32 - 10, cy + 4, 5.6], [32 + 10, cy + 4, 5.6], [32 - 5, cy + 5, 6], [32 + 5, cy + 5, 6], [32, cy + 3, 6.6]]
      : [[xb + 2, cy, 6.6], [xb + Lt * .3, yw + 1, 7.4], [xb + Lt * .6, yw + .4, 7.6], [xs - 2, yw + 1.6, 7], [xs + 2, cy + 1, 5.4], [xb + Lt * .2, cy + 4, 6.6], [xb + Lt * .55, cy + 5, 7], [xs - 3, cy + 4.6, 6.2]];
    for (const p of B) p[2] *= f / 7.4;
    B.sort((a, b) => a[1] - b[1]); for (const [a, b, r] of B) s.ell(a, b, r, r * .86, m.coat);
    const x0 = Math.min(...B.map(p => p[0] - p[2])) - 1, x1 = Math.max(...B.map(p => p[0] + p[2])) + 1, y0 = Math.min(...B.map(p => p[1] - p[2])) - 1, y1 = Math.max(...B.map(p => p[1] + p[2])) + 1;
    A.fineEach(s, x0, y0, x1, y1, (px, py, X, Y) => { const i = Y * s.W + X; if (s.m[i] !== m.coat || !(s.l[i] > 0)) return;
      let k = -1, nx = 0, ny = 0; for (let j = B.length - 1; j >= 0; j--) { const [a, b, r] = B[j], u = (px - a) / r, w = (py - b) / (r * .86); if (u * u + w * w <= 1.02) { k = j; nx = u; ny = w; break; } } if (k < 0) return;
      const d = Math.hypot(nx, ny); if (d > .985) { nx *= .985 / d; ny *= .985 / d; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); let st = stepOf(nx * LT[0] + ny * LT[1] + nz * LT[2], {});
      for (let j = k + 1; j < B.length; j++) { const [a, b, r] = B[j], u = (px - a) / r, w = (py - b) / (r * .86), e = Math.hypot(u, w); if (e > 1 && e < 1 + 1.1 / r && py < b + r * .4) { st = 1; break; } }
      if (ny > .5 && st < 4) s.m[i] = m.belly; s.l[i] = Math.max(1, st); }); },
  sig: (s, m, v, P) => { const { hx, hy, q } = P;
    if (v === 'front') { for (const d of [-1, 1]) tube(s, [[32 + d * 2.6 * q, hy - 2.2 * q], [32 + d * 6 * q, hy - 3.6 * q], [32 + d * 7.4 * q, hy - .6 * q], [32 + d * 5.6 * q, hy + 1.2 * q]], 1.3 * q, .8 * q, m.x1); s.ell(32, hy - 3.4 * q, 3.4 * q, 2 * q, m.coat); }
    if (v === 'side') { tube(s, [[hx - 1.2 * q, hy - 2.6 * q], [hx - 4.4 * q, hy - 4.6 * q], [hx - 5.8 * q, hy - 1.6 * q], [hx - 4 * q, hy + .6 * q]], 1.3 * q, .8 * q, m.x1); s.ell(hx - 1.6 * q, hy - 4 * q, 3 * q, 2 * q, m.coat); } },
  mark: (s, m, v, P) => { const xs = v === 'front' ? [24, 29, 35, 40] : [P.S.xb + 6, P.S.xb + 12, P.S.xb + 19, P.S.xb + 25]; xs.forEach((x, i) => { const y = P.S.ye + 1.6 + (i % 2) * 2.4; stroke(s, x, y, x - .6, y + 1.8, '#8ab8e8', .3); }); } };

/* ================================ LIZARDS, SERPENTS AND THE SEA ================================ */
/* a sprawling lizard or salamander (anatomy redraw, 12 Dec 2026): the belly a hand off the ground, the upper arm and
   thigh held out flat to the sides so the elbows and knees stand out at the flank and the forearm and shin come down
   outside the body to splayed feet; the back about an eighth of the length high. o.G is the profile's plan (snout,
   head back, shoulder, hip, trunk centre and half height, tail), o.blunt a salamander's round snout and parotoids,
   o.claws false for an amphibian (no claws). o.sig before the outline, o.mark after */
const lzMats = (s, o) => mats(s, { skin: [o.skin, { lo: .4 }], skinD: mix(o.skin, '#100810', .35), belly: [o.belly, { lo: .3 }], x1: o.x1 || '#2a2a34', x2: o.x2 || '#ff9a3a', x3: o.x3 || '#ffe070' });
const lzSide = o => s => { const m = lzMats(s, o), G = o.G, g = 58, by = G.by, br = G.br;
  /* far legs, one step back in the stride */
  tube(s, [[G.sh + 1.6, by + .4], [G.sh + 1, by + .8], [G.sh + 3.2, g - .6]], 1.4, 1.2, m.skinD); s.ell(G.sh + 4.4, g - .2, 1.8, .7, m.skinD);
  tube(s, [[G.hip - 1.6, by + .4], [G.hip + 1, by + .4], [G.hip - .6, g - .6]], 1.6, 1.2, m.skinD); s.ell(G.hip + .8, g - .2, 2.2, .7, m.skinD);
  /* tail lying on the ground, thick at the root */
  tube(s, G.tail, G.tr, .6, m.skin);
  s.ell(G.cx, by, G.rx, br, m.skin);
  if (o.blunt) { s.ell(G.hb + 4.6, by + .2, 5, br * .95, m.skin); s.ell(G.sn - 3.4, by + .6, 3.6, br * .82, m.skin); }
  else { s.ell(G.hb + 2.6, by + .2, 3.6, br * .95, m.skin); s.poly([[G.hb + 2, by - br * .9], [G.sn, by + .2], [G.sn - .4, by + br * .7], [G.hb + 2, by + br * .95]], m.skin); }
  soft(s, m.skin, G.cx - 4, by - br, G.rx * 1.6, br * 2);
  swap(s, m.skin, m.belly, (x, y) => y > by + br * .55 && x > G.hip - 4 && x < G.sh + 4);
  /* near legs over the flank: the elbow and knee out at the side, forearm and shin down to the splayed foot */
  tube(s, [[G.sh, by + .2], [G.sh - 1.8, by + .6], [G.sh, g - .6]], 1.7, 1.3, m.skin); s.ell(G.sh + 1.4, g - .2, 2.2, .8, m.skin);
  tube(s, [[G.hip, by + .2], [G.hip + 3, by + .4], [G.hip + 1.4, g - .6]], 2, 1.4, m.skin); s.ell(G.hip + 3.4, g - .2, 2.8, .8, m.skin);
  if (o.blunt) s.ell(G.hb + 2.6, by - br * .55, 2.2, 1.2, m.skin);
  contact(s, m.skin, m.skinD, 1);
  if (o.sig) o.sig(s, m, 'side');
  s.outline();
  if (o.claws !== false) { toes(s, G.sh + 2.6, g + .4, 3, 1, '#1a1010'); toes(s, G.hip + 5, g + .4, 3, 1.1, '#1a1010'); toes(s, G.sh + 5.6, g + .4, 2, 1, '#1a1010'); }
  else { stroke(s, G.sh + 1.4, g - .4, G.sh + 1.4, g + .2, mix(o.skin, '#100810', .35), .2); stroke(s, G.hip + 3.4, g - .4, G.hip + 3.4, g + .2, mix(o.skin, '#100810', .35), .2); }
  const ex = o.blunt ? G.hb + 5 : G.hb + 3.4; eye(s, ex, by - br * .45, Object.assign({ rx: 1, ry: .9, look: .3 }, o.eye || {}));
  stroke(s, G.hb + 3, by + br * .35, G.sn - .6, by + br * .1, '#1a1010', .3); fe(s, G.sn - 1, by - .6, .35, .3, '#1a1010');
  if (o.mark) o.mark(s, m, 'side'); };
const lzFront = o => s => { const m = lzMats(s, o), G = o.G, g = 58, by = G.by, br = G.br, hw = o.blunt ? 6.8 : 5, lm = o.lmax || 3;
  /* matched to the profile: the same low body and head, the tail's end showing past the right hind foot, the four legs
     sprawled out to the sides like brackets, the upper arm flat, the forearm down outside the body */
  const tailF = [[36, by + 1.6], [47, g - 1.2], [58, g - .2]];
  tube(s, tailF, G.tr * .8, .6, m.skin);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5, by + .4], [32 + d * 9.4, by - .6], [32 + d * 10, g - .6]], 1.5, 1.2, m.skinD); s.ell(32 + d * 10.6, g - .2, 1.9, .7, m.skinD); }
  s.ell(32, by + .4, 8, br, m.skin); soft(s, m.skin, 30, by - br, 10, br * 2);
  if (o.sig) o.sig(s, m, 'front');
  for (const d of [-1, 1]) { tube(s, [[32 + d * 6, by + .6], [32 + d * 12.4, by - .4], [32 + d * 13.4, g - .6]], 1.8, 1.4, m.skin); s.ell(32 + d * 14.2, g - .2, 2.6, .8, m.skin); }
  s.ell(32, by + br * .6, 5, 1.4, m.belly);
  s.ell(32, by + .9, hw, br * .92, m.skin); if (o.blunt) for (const d of [-1, 1]) s.ell(32 + d * 4.4, by - br * .6, 2, 1.2, m.skin);
  /* modelled light: the tail behind, the low body, each leg a cylinder with its elbow, the flat head a wide dome */
  cyl(s, m.skin, tailF, G.tr * .8, { taper: .3, far: true, box: [40, by, 64, 64], max: lm });
  vol(s, m.skin, 32, by + .2, 8, br, { max: lm, grow: 1.04, box: [0, by - br - 1, 64, by + br + 1] });
  for (const d of [-1, 1]) { cyl(s, m.skin, [[32 + d * 6, by + .6], [32 + d * 12.4, by - .4], [32 + d * 13.4, g - .6]], 1.8, { pad: .3, box: d < 0 ? [0, by - 4, 26, 64] : [38, by - 4, 64, 64], max: lm }); vol(s, m.skin, 32 + d * 14.2, g - .2, 2.6, .8, { grow: 1.2, box: [0, 56.6, 64, 64], max: lm }); }
  castUnder(s, [m.skin, m.belly], 32, by + .9, hw, br * .92, 1.2, 1, .8);
  vol(s, m.skin, 32, by + .6, hw, br * .92, { grow: 1.04, max: lm }); if (lm < 3) hot(s, m.skin, 30, by - 1.4, 1.2, .6); vol(s, m.belly, 32, by + br * .6, 5, 1.4, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) socket(s, m.skin, 32 + d * (hw - 1.4), by - br * .4, 1.3, 1.1);
  s.outline();
  for (const d of [-1, 1]) { if (o.claws !== false) { toes(s, 32 + d * 14.2, g + .4, 3, 1.1, '#1a1010'); toes(s, 32 + d * 10.6, g + .4, 2, 1, '#1a1010'); }
    else stroke(s, 32 + d * 14.2, g - .5, 32 + d * 14.2, g + .2, mix(o.skin, '#100810', .35), .2); }
  for (const d of [-1, 1]) eye(s, 32 + d * (hw - 1.4), by - br * .4, Object.assign({ rx: 1, ry: .9 }, o.eye || {}));
  stroke(s, 32 - hw + 1.2, by + br * .55, 32 + hw - 1.2, by + br * .55, '#1a1010', .3); fe(s, 31, by - .2, .3, .3, '#1a1010'); fe(s, 33, by - .2, .3, .3, '#1a1010');
  if (o.mark) o.mark(s, m, 'front'); };
/* the glassback: a heavy, sprawling sand-brown lizard (chuckwalla build) with a ridge of black volcanic glass plates down
   its back, each with a hot glint; head an eighth of the length, tail half of it, thick at the root */
const GLASS = { skin: '#9a6a3a', belly: '#d8b070', x1: ['#14121a', '#262430', '#3a3848', '#6a6880', '#c8c8e8'], eye: { iris: '#e8a030' },
  G: { sn: 62, hb: 54.4, sh: 50, hip: 34, cx: 42, rx: 11.4, by: 52.8, br: 3.4, tr: 3.2, tail: [[33, 53], [23, 54.8], [12, 56.6], [2, 57.4]] },
  sig: (s, m, v) => { const P = v === 'side' ? [[26, 53.4, 1.8], [30.4, 51.6, 2.8], [35, 50.4, 3.6], [40, 49.8, 4], [45, 50, 3.6], [49.4, 50.8, 2.6], [53, 51.6, 1.6]] : [[24.4, 52.4, 2.8], [39.6, 52.4, 2.8], [27.4, 51.2, 3.8], [36.6, 51.2, 3.8], [32, 50.6, 5]];
    for (const [x, y, h] of P) { s.poly([[x - h * .6, y + 1.6], [x - h * .3, y - h], [x + h * .5, y - h * .7], [x + h * .7, y + 1.6]], m.x1); } relight(s, m.x1, v === 'side' ? 26 : 30, v === 'side' ? 44 : 44, v === 'side' ? 28 : 8, 8); },
  mark: (s, m, v) => { const P = v === 'side' ? [[29.6, 49], [34.2, 47], [39.2, 46.2], [44.4, 46.6], [49, 48.4]] : [[26.6, 47.6], [32, 46], [37.4, 47.6]]; for (const [x, y] of P) fe(s, x, y, .6, .35, '#ff9a3a'); } };
/* the ember salamander: a salamander of living coal, black and cracked, its seams glowing orange, a fin of flame on its
   back; blunt round head with parotoid glands, short stout legs, four fingers and no claws, the tail shorter than the
   body and round */
const SALA = { skin: '#2a2420', belly: '#4a3a30', lmax: 2, eye: { iris: '#ffb04a', ink: '#2a0a04' }, blunt: true, claws: false,
  G: { sn: 62, hb: 52, sh: 48.6, hip: 29.4, cx: 38.6, rx: 13.4, by: 53.4, br: 3, tr: 2.8, tail: [[27, 53.6], [18, 55.2], [9, 56.8], [2, 57.4]] },
  sig: (s, m, v) => { const F = mats(s, { f: FIRE }).f; if (v === 'side') { for (const [x, h, l] of [[29, 4, -1.4], [35, 6, -2], [41, 5.4, -1.6], [46.4, 3.6, -1]]) flame(s, F, x, 51, h, 1.9, l); }
    else { flame(s, F, 27.4, 51, 5.2, 2, -1.6); flame(s, F, 36.6, 51, 5.2, 2, 1.6); flame(s, F, 32, 50.4, 6.8, 2.4, 0); } },
  mark: (s, m, v) => { const C = v === 'side' ? [[[30, 53], [33, 55], [36.6, 53.4], [40, 55.4]], [[42.6, 52.4], [45.6, 54.6], [48, 53]], [[12, 55.8], [16, 54.6], [20, 55.8]], [[53.6, 50.6], [55.6, 51.4]]] : [[[24.6, 52.4], [26, 54.6]], [[39.4, 52.4], [38, 54.6]], [[18.4, 54], [18.6, 56.6]], [[45.6, 54], [45.4, 56.6]]];
    for (const L of C) for (let i = 1; i < L.length; i++) { stroke(s, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], '#ff7a2a', .4); stroke(s, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], '#ffd070', .18); }
    const B = v === 'side' ? [[53.4, 50.4]] : [[27.6, 51.4], [36.4, 51.4]]; for (const [x, y] of B) fe(s, x, y, .8, .45, '#ff9a3a'); } };
/* the basilisk hatchling: a young serpent, rust and gold, still wearing a cap of its eggshell over a little
   crown-shaped crest, with the stare nobody should meet. Pliny's basilisk goes with its front raised upright: the front
   third stands as a stiff column, the rest lies flat in loose overlapping curves (never a pile of stacked rings), the
   body thickest in its middle, the head a little wider than the neck and about a twentieth of the length */
const bsMats = s => mats(s, { body: ['#8a5a2a', { lo: .4 }], belly: ['#e8c070', { lo: .3 }], crest: ['#e8b030', { hi: .4, gl: .75 }], shell: ['#f0e8d8', { lo: .3 }], tongue: '#d83a3a' });
const bsCap = (s, m, x, y, w) => { for (const d of [-1, 0, 1]) s.poly([[x + d * w * .34 - 1, y + .4], [x + d * w * .34, y - 2.6], [x + d * w * .34 + 1, y + .4]], m.crest);
  s.poly([[x - w * .55, y - .2], [x - w * .45, y - 2.6], [x - w * .2, y - 1.8], [x - w * .05, y - 3.6], [x + w * .2, y - 2], [x + w * .42, y - 3], [x + w * .55, y - .4], [x + w * .25, y - 1], [x, y - .6], [x - w * .3, y - 1]], m.shell); s.edges(m.shell); };
const bsS = s => { const m = bsMats(s);
  const tail = [[4, 57.6], [12, 57], [22, 55.8], [34, 54.6], [46, 54.8]], loop = [[46, 54.8], [52, 55.4], [53.4, 57], [48, 57.6], [38, 57.6], [30, 57.4], [25.6, 56.4]], neck = [[25.6, 56.4], [24.6, 50], [25.4, 42], [26.4, 35.4], [28.4, 31.4]];
  tube(s, tail, .6, 2.6, m.body); dim(s, m.body, (x, y) => y < 56.6, [0, 50, 50, 60]);
  tube(s, loop, 2.6, 2.8, m.body); tube(s, neck, 2.8, 2, m.body);
  s.ell(30.4, 29.8, 2.6, 2.3, m.body); s.poly([[30.4, 27.6], [35, 29.4], [34.8, 31.2], [30.4, 32]], m.body); soft(s, m.body, 26, 40, 30, 18);
  scallops(s, m.body, m.belly, 1, [4, 52, 56, 60], 2.6, 2.2, .9, .38);
  swap(s, m.body, m.belly, (x, y) => y < 55 && y > 31.6 && x > 26.4 + (y < 36 ? (36 - y) * .4 : 0));
  bsCap(s, m, 30.2, 27.8, 5.6);
  s.outline();
  fe(s, 31.8, 29.4, 1.1, 1, '#f0e040'); fe(s, 32.1, 29.4, .3, .9, INK); fe(s, 31.5, 29, .3, .3, WHITE);
  stroke(s, 34.8, 31, 37.6, 31.4, '#d83a3a', .25); stroke(s, 37.6, 31.4, 38.8, 30.6, '#d83a3a', .2); stroke(s, 37.6, 31.4, 38.8, 32.2, '#d83a3a', .2); };
const bsF = s => { const m = bsMats(s);
  /* matched to the profile: the loose curves seen end-on as two overlapping low loops with the tail's end trailing out to
     the left, the front third standing straight up from the near loop, the head a little wider than the neck */
  tube(s, [[24, 56.4], [15, 57.2], [8, 57.8]], 2.2, .6, m.body);
  s.ell(33.4, 55.2, 11, 2.6, m.body); dim(s, m.body, (x, y) => y < 55.6, [20, 52, 46, 58]);
  s.ell(31, 57, 12, 2.4, m.body);
  tube(s, [[32, 56.4], [32, 48], [32, 40], [32, 33]], 2.8, 2, m.body);
  s.ell(32, 30.4, 3, 2.6, m.body); soft(s, m.body, 30, 40, 14, 18);
  scallops(s, m.body, m.belly, 1, [16, 52, 46, 60], 2.6, 2.2, .9, .38);
  s.ell(32, 44, 1.4, 10, m.belly);
  bsCap(s, m, 32, 28.2, 6);
  /* modelled light: each loop lit along its top with shadow where it meets the ground, the column a cylinder, the head
     a small dome, its shadow on the throat */
  vol(s, m.body, 31, 56.8, 12, 2.4, { grow: 1.02, max: 3, box: [0, 54, 64, 64] }); castUnder(s, m.body, 33.4, 55.2, 9, 1, 1, 1, .9);
  cyl(s, m.body, [[32, 56.4], [32, 48], [32, 40], [32, 33]], 2.8, { box: [0, 32, 64, 55], pad: .2 }); vol(s, m.belly, 32, 44, 1.4, 10, { grow: 1.1, max: 3 });
  castUnder(s, [m.body, m.belly], 32, 30.4, 3, 2.6, 1.2, 1, .8); vol(s, m.body, 32, 30.2, 3, 2.6, { grow: 1.03, max: 3, box: [0, 26, 64, 33.4] });
  for (const d of [-1, 1]) socket(s, m.body, 32 + d * 1.9, 30, 1.2, 1.1);
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 1.9, 30, 1, .9, '#f0e040'); fe(s, 32 + d * 1.9, 30, .3, .8, INK); fe(s, 32 + d * 1.7, 29.6, .3, .3, WHITE); }
  stroke(s, 32, 32.6, 32, 34.4, '#d83a3a', .25); stroke(s, 32, 34.4, 31.2, 35.4, '#d83a3a', .2); stroke(s, 32, 34.4, 32.8, 35.4, '#d83a3a', .2); };
/* the kraken calf: a young kraken the size of a fishing boat, a great mantle, one huge eye, eight curling arms with
   pale suckers, one coiled round a broken oar */
const krMats = s => mats(s, { skin: ['#7a3a6a', { lo: .4 }], skinD: '#5a2a50', belly: ['#d8a0b8', { lo: .3 }], oar: ['#9a7a4a', { lo: .38 }] });
/* spots: rounded dabs one step down the coat, scattered by the hash, only on the given materials */
const spots = (s, on, lv, box, n, seed, r = .9) => { for (let i = 0; i < n; i++) { const x = box[0] + hash(i, seed) * (box[2] - box[0]), y = box[1] + hash(i, seed + 3) * (box[3] - box[1]), rr = r * (.6 + hash(i, seed + 5) * .7);
  paint(s, on, Array.isArray(on) ? on[0] : on, lv, (px, py) => Math.hypot(px - x, (py - y) * 1.2) < rr, [x - 2, y - 2, x + 2, y + 2]); } };
const krArm = (s, m, pts, M) => { tube(s, pts, 3.2, .7, M || m.skin); };
const krSuck = (s, pts, n = 4) => { for (let i = 1; i <= n; i++) { const t = i / (n + 1), j = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), f = t * (pts.length - 1) - j, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f; fe(s, x, y + .6, .55, .45, '#f0c8d8'); } };
/* anatomy redraw, 12 Dec 2026: an octopus's mantle is the body sac behind and above the eyes, never a face; the eyes
   stand on the sides of the narrower head just above the arm crown with bar pupils, a web joins the eight arms at their
   bases, the siphon is a short tube on the head's side under an eye, and the beak is hidden at the arms' centre */
const KR_F = [[[22, 44], [12, 50], [6, 46], [5, 40]], [[25, 46], [19, 55], [11, 58]], [[29, 47], [27, 56], [22, 59.4]], [[35, 47], [37, 56], [42, 59.4]], [[39, 46], [45, 55], [53, 58]], [[42, 44], [52, 50], [58, 46], [59, 40]], [[30.6, 47.6], [28.6, 53.6], [30.4, 57.6], [32.4, 56.6]], [[33.4, 47.6], [35.6, 53.4], [34.4, 57.8], [32.2, 57.6]]];
const krWeb = (s, m, pts) => { s.poly(pts, m.skinD); };
const krF = s => { const m = krMats(s);
  tube(s, [[48, 26], [58, 44]], .9, .9, m.oar); s.poly([[56, 40], [61, 48], [58, 52], [54, 44]], m.oar);
  KR_F.forEach((p, i) => krArm(s, m, p, i % 5 === 0 ? m.skinD : m.skin));
  s.ell(32, 24, 12.6, 12, m.skin); soft(s, m.skin, 28, 14, 16, 14);
  krWeb(s, m, [[18, 43], [46, 43], [45, 48.6], [39.4, 47], [32, 49.6], [24.6, 47], [19, 48.6]]);
  s.ell(32, 39.4, 10.6, 6, m.skin); for (const d of [-1, 1]) s.ell(32 + d * 8.6, 37.4, 3.2, 2.8, m.skin);
  tube(s, [[38.4, 42.4], [40.6, 44.6], [42.4, 45]], 1.3, 1, m.skinD);
  KR_F.forEach((p, i) => cyl(s, i % 5 === 0 ? m.skinD : m.skin, p, 3.2, { taper: .25, pad: .3, box: [0, 44, 64, 64], max: 3 }));
  vol(s, m.skin, 32, 23.6, 12.6, 12, { max: 4, grow: 1.02, box: [0, 0, 64, 34] }); castUnder(s, m.skin, 32, 24, 11, 11.4, 1.4, 1, .8);
  vol(s, m.skin, 32, 39, 10.6, 6, { max: 3, grow: 1.05, box: [0, 33.6, 64, 46] });
  castUnder(s, m.skin, 32, 39.4, 10, 5.6, 1.4, 1, .85);
  for (const d of [-1, 1]) socket(s, m.skin, 32 + d * 8.6, 37.4, 2.6, 2.4);
  spots(s, m.skin, 1, [21, 13, 43, 34], 18, 7, 1);
  s.outline();
  KR_F.forEach(p => krSuck(s, p));
  for (const d of [-1, 1]) { fe(s, 32 + d * 8.6, 37.4, 2.4, 2.1, '#f0e8c0'); fe(s, 32 + d * 8.6, 37.6, 1.8, .6, INK); fe(s, 32 + d * 7.8, 36.6, .6, .5, WHITE); } };
const KR_S = [[[34, 44], [44, 50], [52, 48], [56, 42], [52, 38]], [[30, 48], [36, 56], [46, 58], [52, 56]], [[26, 48], [26, 56], [32, 60]], [[22, 46], [16, 54], [8, 58]], [[20, 42], [10, 44], [4, 50], [6, 56]]];
const krS = s => { const m = krMats(s);
  tube(s, [[46, 30], [58, 46]], .9, .9, m.oar); s.poly([[56, 42], [62, 50], [59, 54], [54, 46]], m.oar);
  KR_S.forEach((p, i) => krArm(s, m, p, i % 2 ? m.skinD : m.skin));
  krWeb(s, m, [[21, 42], [36, 43], [34, 48.6], [29, 47.6], [24, 49.4], [20, 46.6]]);
  s.ell(22, 24, 15, 12, m.skin); s.ell(32, 38, 10, 8.4, m.skin); s.ell(36, 34.6, 3.4, 3, m.skin); soft(s, m.skin, 20, 18, 20, 16);
  tube(s, [[32.6, 40.6], [28.6, 43], [26.4, 42.6]], 1.4, 1, m.skinD);
  spots(s, m.skin, 1, [8, 12, 36, 32], 20, 9, 1.1);
  s.outline();
  KR_S.forEach(p => krSuck(s, p));
  fe(s, 36.4, 34.6, 2.8, 2.4, '#f0e8c0'); fe(s, 36.8, 34.8, 2.2, .7, INK); fe(s, 35.4, 33.6, .7, .6, WHITE); };
/* the selkie: a silver sea-moon seal with big dark eyes, a pearl at its chest and its shell comb (sometimes it is a
   girl combing her hair on the rocks). Anatomy redraw, 12 Dec 2026: a grey seal hauled out with its head raised,
   about three times as long as high, the chest curving up in a banana, the long flat-topped snout with no stop, the
   fore flippers short paddles at the base of the chest (never an arm), the hind flippers trailing; the comb set down
   on the rock under its flipper */
const skMats = s => mats(s, { coat: ['#c8cce0', { lo: .34, cool: '#5a5aa0' }], coatD: '#9aa0c0', belly: ['#eef0fa', { lo: .3 }], pearl: ['#e8e4f0', { hi: .4, gl: .85 }], comb: ['#e8a0a0', { lo: .32 }] });
const skComb = (s, m, x, y) => { s.poly([[x, y - 1.8], [x + 4.4, y - 1.8], [x + 4.4, y], [x, y]], m.comb); };
const skF = s => { const m = skMats(s);
  /* matched to the profile: lying on the rocks with the chest raised and the head up at the side's height, the body a
     third as wide as it is long, the short fore flippers splayed at the base of the chest, the comb on the rock */
  s.ell(32, 53.8, 11, 4.6, m.coat);
  for (const d of [-1, 1]) s.poly([[32 + d * 5.6, 52.4], [32 + d * 9.8, 55.4], [32 + d * 10.4, 58.4], [32 + d * 6.4, 58.2]], m.coatD);
  s.ell(32, 48.6, 8.8, 6.2, m.coat); s.ell(32, 42.8, 4.8, 4.4, m.coat); soft(s, m.coat, 29, 40, 12, 16);
  s.ell(32, 51.6, 5, 3, m.belly); s.ell(32, 45.6, 2.6, 2, m.belly);
  skComb(s, m, 41, 58.4); s.ell(34, 48.6, 1.6, 1.6, m.pearl);
  spots(s, m.coat, 1, [21, 39, 43, 58], 14, 11, .8);
  vol(s, m.coat, 32, 53.4, 11, 4.8, { max: 3, grow: 1.02, box: [0, 51, 64, 64], far: true }); vol(s, m.coat, 32, 48.2, 8.8, 6.2, { max: 3, grow: 1.02, box: [0, 43, 64, 56] }); vol(s, m.belly, 32, 51.4, 5, 3, { max: 3 });
  castUnder(s, [m.coat, m.belly], 32, 42.8, 4.8, 4.4, 1.6, 1, .7);
  vol(s, m.coat, 32, 42.6, 4.8, 4.4, { grow: 1.03, max: 3, box: [0, 0, 64, 47] }); vol(s, m.belly, 32, 45.4, 2.6, 2, { grow: 1.2 }); hot(s, m.belly, 31.2, 44.8, .6, .4);
  for (const d of [-1, 1]) socket(s, m.coat, 32 + d * 2.6, 42, 1.6, 1.6);
  s.outline();
  for (let i = 0; i < 5; i++) stroke(s, 41.4 + i * .9, 56.6, 41.4 + i * .9, 55.6, '#b86a6a', .2);
  for (const d of [-1, 1]) { eye(s, 32 + d * 2.6, 42, { rx: 1.3, ry: 1.4, light: '#e8f0ff' }); stroke(s, 32 + d * .7, 45.4, 32 + d * .7, 46.4, NOSE, .25); for (const t of [-1, 1]) toes(s, 32 + d * 9.6 + t * .8, 58.6, 1, 1, '#6a6a80'); }
  for (const d of [-1, 1]) { stroke(s, 32 + d * 1.6, 46.2, 32 + d * 5.4, 45.6, '#7a7a90', .2); stroke(s, 32 + d * 1.6, 46.8, 32 + d * 5, 47.6, '#7a7a90', .2); }
  fe(s, 33.4, 48, .45, .45, WHITE); };
const skS = s => { const m = skMats(s);
  s.poly([[10, 52.4], [2.4, 50], [1.4, 54.6], [3.6, 58.2], [10.4, 56.4]], m.coatD);
  s.ell(28, 52.4, 19, 5.6, m.coat); s.ell(43.6, 48.4, 8.6, 7.4, m.coat);
  s.ell(52.4, 42.4, 4.4, 4, m.coat); s.poly([[51, 38.4], [56, 38.6], [61, 40.8], [60.8, 43.4], [57, 44.8], [51, 46.4]], m.coat); soft(s, m.coat, 32, 40, 24, 16);
  swap(s, m.coat, m.belly, (x, y) => y > 55.4 && x > 14);
  spots(s, m.coat, 1, [10, 40, 54, 54], 18, 13, .8);
  skComb(s, m, 47.4, 58.4);
  s.poly([[39.4, 51.4], [43.6, 52.6], [47, 57.6], [40.4, 58]], m.coatD); s.ell(49.6, 48.4, 1.6, 1.6, m.pearl);
  s.outline();
  for (let i = 0; i < 5; i++) stroke(s, 47.8 + i * .9, 56.6, 47.8 + i * .9, 55.6, '#b86a6a', .2);
  toes(s, 45.6, 58.2, 2, .9, '#6a6a80');
  eye(s, 54.4, 41, { rx: 1.4, ry: 1.5, light: '#e8f0ff', look: .3 }); stroke(s, 59.4, 41.6, 60.4, 42, NOSE, .3); stroke(s, 57.4, 43.6, 61.6, 43.4, '#7a7a90', .2); stroke(s, 57.4, 44.2, 61.4, 45, '#7a7a90', .2);
  fe(s, 49, 47.8, .45, .45, WHITE); };

/* ================================ HIPPOGRIFF, SPHINX CUB, WISP ================================ */
/* the hippogriff (storm_pegasus): an eagle in front and a horse behind, after the griffin: a storm-grey eagle's head and
   raised wings, a scalloped chest and taloned forelegs on a dappled grey horse's hindquarters with hooves and a long
   tail; a wisp of storm cloud behind its fetlocks, the legs and hooves standing clear in front of it */
const hgMats = s => mats(s, { horse: ['#a8acb8', { lo: .38 }], horseB: '#6a6e7c', feath: ['#4a4e5e', '#b8bccc', '#dde0ea', '#f2f4fa', '#ffffff'], head: ['#4a4e5e', '#c4c8d6', '#e6e8f0', '#f6f8fc', '#ffffff'],
  wing: '#5a6478', prim: '#3a4458', primD: '#2e3648', covert: '#8a96b0', beak: ['#d8c060', { hi: .4, gl: .7 }], tal: '#d8b840', tail: ['#5a5e6c', { lo: .4 }], hoof: '#2a2a34', cloud: ['#c8d4e8', { lo: .28, cool: '#5a6aa0' }],
  featF: '#9a9eae', talF: '#a88a28', wingF: '#3a4254', primF: '#262c3a', primFD: '#20252f', covertF: '#5a6478' });
const HG_T = '#2a2024', HG_I = '#4ab8f0';
/* the true skeleton (12 Dec 2026; docs/anatomy/hoofed.md, storm_pegasus): Ariosto's hippogriff, a griffin's son by a
   mare: the eagle's head, crest, wings and forelegs, the horse in all the rest. A riding horse's square trunk and
   hindquarters on the horse's skeleton (the stifle forward, the hock back at 0.37 H, one solid hoof), the tail on the top
   of the croup; eagle forelegs scaled to the horse's elbow, feathered trousers down to 0.35 H and a scaled tarsus
   below with four taloned toes; a feathered eagle's neck about half the withers height and an eagle's head no more than
   a tenth over life (0.3 H, the hooked beak half of it); the wings rooted on the back over the shoulder blades, behind
   the neck. The line where feathers give way to hair runs round the chest behind the forelegs. */
const HG_SK = { H: 27, T: 1.0, eF: .57, cF: .28, fF: .1, hF: .37, sF: .6, cr: .98, xs: 40, r: 2.1 };
const hgEagleLeg = (s, mf, mt, x, ye, H, r) => { const yt = 58 - .35 * H; s.ell(x - .4, ye + 1, r * 1.5, r * 1.6, mf); tube(s, [[x - .4, ye + 1], [x, yt - 1]], r * 1.45, r * 1.15, mf);
  tube(s, [[x + .2, yt - 1.6], [x + .9, 57.4]], r * .66, r * .6, mt); s.ell(x + 1.6, 58, r * 1.2, .9, mt); return [x + .9, yt]; };
const hgF = s => { const m = hgMats(s), S = sk(HG_SK), { H, yw, ye } = S, r = HG_SK.r, gx = 32, cy = (yw + ye) / 2, ry = (ye - yw) / 2, lx = .28 * H / 2 + .4, bw = .38 * H / 2 + 1, hy = yw - 10.6, lo = { single: true, hoof: .85 };
  wing(s, m, gx - 5, yw + 2, -1, .8); wing(s, m, gx + 5, yw + 2, 1, .8);
  tube(s, [[gx + bw - 1, cy + 2], [gx + bw + 3, cy + 8], [gx + bw + 3.6, S.yh + 2]], 2.2, 1.4, m.tail);
  /* the horse's hind legs behind, a little wider, their hocks showing under the belly, a wisp of storm cloud at the fetlocks */
  for (const d of [-1, 1]) { s.ell(gx + d * 15.4, 55.4, 4.6, 2, m.cloud); s.ell(gx + d * 19, 54, 2.8, 1.8, m.cloud); }
  const h1 = colJ(s, m.horseB, m.hoof, S, gx - lx - r * .9, ye + 1, r * .86, Object.assign({ lean: -.3, yk: S.yh }, lo)), h2 = colJ(s, m.horseB, m.hoof, S, gx + lx + r * .9, ye + 1, r * .86, Object.assign({ lean: .3, yk: S.yh }, lo));
  contact(s, [m.horseB, m.hoof], m.cloud, 1);
  /* the barrel behind the chest, dappled; the feathered chest in front of it down to the forelegs */
  s.ell(gx, cy + 1, bw, ry + .8, m.horse); spots(s, m.horse, 3, [gx - bw, yw, gx + bw, ye + 2], 12, 21, 1.1);
  s.ell(gx, cy - .4, lx + 3, ry + 2.6, m.feath); scallops(s, m.feath, m.covert, 2, [gx - 9, cy - 6, gx + 9, ye + 3], 4, 3, 1.2, .38);
  const L = [-1, 1].map(d => hgEagleLeg(s, m.feath, m.tal, gx + d * lx, ye - 1.4, H, r)); grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  /* the feathered neck rising to the head */
  tube(s, [[gx, cy - 2], [gx, hy + 3]], 4.6, 3.4, m.feath);
  s.poly([[gx - 3.2, hy - 1.6], [gx - 5.2, hy - 4.4], [gx - 1.4, hy - 3.2]], m.head); s.poly([[gx + 3.2, hy - 1.6], [gx + 5.2, hy - 4.4], [gx + 1.4, hy - 3.2]], m.head); /* the crest */
  s.ell(gx, hy, 4.2, 4, m.head); s.ell(gx, hy + 3.4, 3.2, 1.8, m.head);
  s.poly([[gx - 1.8, hy + .4], [gx + 1.8, hy + .4], [gx + 1.5, hy + 3], [gx + .6, hy + 5.4], [gx, hy + 6.2], [gx - .6, hy + 5.4], [gx - 1.5, hy + 3]], m.beak); s.edges(m.beak);
  /* modelled light: the barrel, the chest swelling at us, the trousered legs, the far hind legs dim, the head a ball */
  for (const [x] of [h1, h2]) cyl(s, m.horseB, [[x, ye + 1], [x, 57]], r * .86, { far: true, taper: .6 });
  vol(s, m.horse, gx, cy + .4, bw, ry + 1, { max: 3, grow: 1.02 }); vol(s, m.feath, gx, cy - .8, lx + 3, ry + 2.6, { max: 3, grow: 1.02 });
  for (const d of [-1, 1]) cyl(s, m.feath, [[gx + d * lx - .4, ye], [gx + d * lx, 58 - .35 * H - 1]], r * 1.45, { pad: .3 });
  cyl(s, m.feath, [[gx, cy - 2], [gx, hy + 3]], 4.6, { max: 3, pad: .3 });
  castUnder(s, m.feath, gx, hy, 4.2, 4, 1.6, 1, .7);
  vol(s, m.head, gx, hy - .2, 4.2, 4, { grow: 1.05, max: 3 }); for (const d of [-1, 1]) socket(s, m.head, gx + d * 2.4, hy - .4, 1.4, 1.4);
  cyl(s, m.beak, [[gx, hy + .4], [gx, hy + 6]], 1.8, { taper: .3, tilt: -.15 }); hot(s, m.beak, gx - .5, hy + 1.6, .5, .5);
  s.outline();
  for (const [x] of L) { stroke(s, x + .4, 58.4, x - 2.2, 60.4, HG_T, .5); stroke(s, x + .6, 58.4, x + 3.2, 60.4, HG_T, .5); stroke(s, x + .6, 58.4, x + .8, 61, HG_T, .5); }
  stroke(s, gx, hy + 3, gx, hy + 5.4, '#8a7020', .28);
  for (const d of [-1, 1]) { eye(s, gx + d * 2.4, hy - .4, { rx: .9, ry: 1, ink: '#0e1a2a', iris: HG_I }); stroke(s, gx + d * 4.2, hy - 2, gx + d * 1, hy - 1.4, '#4a4e5e', .45); } };
const hgS = s => { const m = hgMats(s), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF }, S = sk(HG_SK), { H, Lt, xs, xb, yw, yc, ye, ys, yh } = S, r = HG_SK.r;
  const cy = (yw + ye) / 2, ry = (ye - yw) / 2, sx = xb + Lt * .3, kx = xb + Lt * .08, fx = xs - 2.6, Fo = 2.4, lo = { single: true, hoof: .8 }, hx = xs + 6.4, hy = yw - 10.4;
  wing(s, far, xs - 4, yw + 1.4, -1, .66);
  /* far legs in shadow: the horse's hind leg and the eagle's foreleg */
  hindJ(s, m.horseB, m.hoof, S, sx + Fo, ys, kx + Fo, r * .92, Object.assign({ back: [xb + Fo + .6, yc + 5] }, lo));
  hgEagleLeg(s, m.featF, m.talF, fx + Fo, ye - 1.4, H, r * .92);
  s.ell(xb + 4, 55.4, 6.4, 2, m.cloud); s.ell(xb - 1, 54.2, 3.4, 2, m.cloud); s.ell(xb + 10, 56, 3, 1.5, m.cloud);
  /* the horse's tail from the top of the croup */
  tube(s, [[xb + 1.4, yc + 1], [xb - 2.2, yc + 4], [xb - 3.4, yc + 12], [xb - 2.4, yh + 2]], 2.6, 1.5, m.tail);
  /* the horse's trunk and haunch, the back between, the near thigh to the stifle */
  s.ell((xs + xb) / 2 + 1, cy + .6, Lt * .43, ry * .92, m.horse); s.ell(xb + Lt * .21, (yc + ys) / 2, Lt * .22, (ys - yc) / 2 + .5, m.horse);
  s.poly([[xb + Lt * .2, yc], [xs - Lt * .3, yw + .4], [xs - Lt * .15, yw], [xs, cy], [xb + Lt * .2, cy]], m.horse);
  tube(s, [[xb + Lt * .2, yc + 3], [sx, ys - 1.4]], ry * .72, r * 1.3, m.horse);
  soft(s, m.horse, xb + Lt * .3, yw - 6, Lt * .8, H * .6, { max: 3 }); spots(s, m.horse, 3, [xb - 2, yw, xs - 4, ye + 2], 14, 23, 1.2);
  const h1 = hindJ(s, m.horse, m.hoof, S, sx, ys, kx, r, Object.assign({ up: m.horse, back: [xb + .1, yc + 3.6] }, lo));
  contact(s, m.horse, m.horseB, 1); contact(s, [m.horse, m.horseB, m.hoof], m.cloud, 1);
  /* the eagle's front: the feathered chest round the front of the ribcage, the neck rising from it, the near foreleg */
  s.ell(xs - 3.4, cy - .4, 7.4, ry + 2.6, m.feath); tube(s, [[xs - 3, cy - 2], [xs + 2, yw - 4], [hx - .6, hy + 2.4]], 5.2, 3.2, m.feath);
  relight(s, m.feath, xs - 5, yw - 6, 10, 16); scallops(s, m.feath, m.covert, 2, [xs - 11, yw - 6, xs + 6, ye + 3], 4, 3, 1.2, .38);
  const L = hgEagleLeg(s, m.feath, m.tal, fx, ye - 1.4, H, r); grain(s, m.tal, (x, y) => (y % 2 ? 1 : null)); contact(s, m.feath, m.horse, 1);
  wing(s, m, xs - 6, yw + 1.6, -1, .76);
  /* the head: an eagle's, crest feathers raised at the back, the brow over the eye, the hooked beak */
  s.poly([[hx - 2.6, hy - 2], [hx - 6.4, hy - 4.6], [hx - 3.6, hy - .4]], m.head); s.poly([[hx - 3, hy - .4], [hx - 6.6, hy - 1.6], [hx - 3.4, hy + 1.4]], m.head);
  s.ell(hx, hy, 3.8, 3.6, m.head); s.ell(hx - .6, hy + 2.6, 3.2, 2, m.head); soft(s, m.head, hx - 1, hy - 1.4, 5, 5); contact(s, m.head, m.feath, 1);
  s.poly([[hx + 2.4, hy - 1.4], [hx + 4.8, hy - 1.4], [hx + 6.6, hy - .2], [hx + 7.4, hy + 1.8], [hx + 6.8, hy + 3.6], [hx + 6, hy + 2.6], [hx + 5.6, hy + 1.8], [hx + 3.6, hy + 2.2], [hx + 2.4, hy + 2]], m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, L[0] + .8, 58.4, L[0] + 3.6, 60.4, HG_T, .5); stroke(s, L[0] + .8, 58.4, L[0] + 3, 61, HG_T, .5); stroke(s, L[0] - .2, 58.4, L[0] - 2, 60.4, HG_T, .45);
  void h1;
  stroke(s, hx + 3, hy + 1.6, hx + 6, hy + 1.6, '#8a7020', .28);
  eye(s, hx + 1.2, hy - .6, { rx: .9, ry: 1, ink: '#0e1a2a', iris: HG_I }); stroke(s, hx - .8, hy - 2.2, hx + 2.8, hy - 1.6, '#4a4e5e', .5); };
/* the sphinx cub: a sandy lion cub in a striped gold-and-lapis headdress, big paws, a tufted tail, one brow up as if
   it has just asked you something */
const sxMats = s => mats(s, { fur: ['#d8b070', { lo: .38 }], furD: '#a8804a', belly: ['#f0dca0', { lo: .3 }], cloth: ['#e8c050', { hi: .4 }], lapis: '#3a5aa8', tuft: '#8a5a2a', muz: '#f4e4c0' });
/* the nemes headdress, striped gold and lapis, its lappets falling in front of the shoulders; k scales it round (x, y) */
const sxHood = (s, m, x, y, side, k = 1) => { const P = (side ? [[-7, -6], [4, -7.4], [6, -2], [2, 2], [-1, 12], [-8, 12], [-9, 2]]
    : [[-8, -5], [8, -5], [10, 4], [9, 12], [5, 12], [4, 2], [-4, 2], [-5, 12], [-9, 12], [-10, 4]]).map(([u, v]) => [x + u * k, y + v * k]);
  s.poly(P, m.cloth); s.edges(m.cloth); bars(s, m.cloth, m.lapis, 2, 0, 1, 2.6 * Math.max(.7, k), 1, [x - 11 * k, y - 3 * k, x + 11 * k, y + 13 * k]); relight(s, m.cloth, x - 4 * k, y - 4 * k, 10 * k, 10 * k, { max: 3 }); };
/* the sphinx cub, anatomy redraw 12 Dec 2026: a lion cub lying as the sphinxes lie, in both views: the hind legs folded
   under with the hocks flat on the ground, the forelegs straight out in front with their big paws, the back level and
   the head held up; the head about a quarter of the head and body, the nemes over it with its lappets on the chest */
const sxF = s => { const m = sxMats(s);
  tube(s, [[39, 55], [45, 57.4], [49.6, 55.6], [50.4, 51.6]], 1.2, 1, m.furD); s.ell(50.4, 50.2, 1.8, 2.2, m.tuft);
  for (const d of [-1, 1]) s.ell(32 + d * 8, 53.4, 3.6, 4.2, m.furD);
  s.ell(32, 52, 10, 5.6, m.fur); s.ell(32, 47.6, 7, 5.8, m.fur); soft(s, m.fur, 30, 44, 12, 12);
  s.ell(32, 49.4, 4.4, 4.6, m.belly); relight(s, m.belly, 30, 47, 5, 5);
  for (const d of [-1, 1]) { s.ell(32 + d * 4.6, 54, 2.4, 3.4, m.fur); s.ell(32 + d * 4.8, 57, 3, 1.8, m.fur); }
  fur(s, m.fur, 1, [22, 44, 42, 56], .7, 3);
  sxHood(s, m, 32, 39.8, false, .62);
  s.ell(32, 40.6, 4.4, 4, m.fur); soft(s, m.fur, 31, 38.8, 5, 5, { min: 2 }); s.ell(32, 43.2, 2.4, 1.8, m.muz);
  vol(s, m.fur, 32, 51.6, 10, 5.6, { max: 3, grow: 1.02, box: [0, 49, 64, 64] }); vol(s, m.fur, 32, 47.4, 7, 5.8, { max: 3, grow: 1.02, box: [0, 41, 64, 52] }); vol(s, m.belly, 32, 49, 4.4, 4.6, { max: 3 });
  for (const d of [-1, 1]) { vol(s, m.fur, 32 + d * 4.6, 53.8, 2.4, 3.4, { grow: 1.04, box: [0, 51, 64, 56] }); vol(s, m.fur, 32 + d * 4.8, 57, 3, 1.8, { grow: 1.04, box: [0, 55.4, 64, 64] }); }
  castUnder(s, [m.fur, m.belly, m.cloth, m.lapis], 32, 41.4, 4.6, 4, 1.4, 1, .7);
  dim(s, [m.cloth, m.lapis], (px, py) => px > 34 || py > 43.8, [24, 34, 40, 49]);
  vol(s, m.fur, 32, 40.4, 4.4, 4, { grow: 1.03, max: 3, box: [0, 35.8, 64, 44.8] }); vol(s, m.muz, 32, 43, 2.4, 1.8, { grow: 1.2 }); hot(s, m.muz, 31.4, 42.6, .45, .35);
  for (const d of [-1, 1]) socket(s, m.fur, 32 + d * 1.9, 40.2, 1.2, 1.1);
  s.outline();
  for (const d of [-1, 1]) toes(s, 32 + d * 4.8, 58.2, 3, 1.1);
  for (const d of [-1, 1]) eye(s, 32 + d * 1.9, 40.2, { rx: .8, ry: .95, iris: '#e8b030' });
  fe(s, 32, 42.4, .7, .5, '#6a3a2a'); stroke(s, 32, 43, 32, 43.6, '#5a3a22', .25); stroke(s, 32, 43.6, 31.2, 44.2, '#5a3a22', .22); stroke(s, 32, 43.6, 32.8, 44.2, '#5a3a22', .22); };
const sxS = s => { const m = sxMats(s);
  tube(s, [[16, 53.6], [9, 56.6], [4.6, 54.6], [4.6, 50.6]], 1.2, 1, m.furD); s.ell(4.8, 49.2, 1.8, 2.2, m.tuft);
  tube(s, [[37.4, 53.6], [49.4, 55.8]], 1.9, 1.7, m.furD); s.ell(50.4, 55.8, 2.8, 1.6, m.furD);
  s.ell(27.6, 51, 12.4, 6.2, m.fur); s.ell(37, 49.4, 5.2, 6, m.fur); s.ell(19.6, 50.4, 6.6, 6.6, m.fur); soft(s, m.fur, 26, 45, 16, 10);
  swap(s, m.fur, m.belly, (x, y) => y > 54.4 && x > 22 && x < 42);
  tube(s, [[15, 56.6], [24.4, 57.4]], 1.8, 1.6, m.fur); s.ell(25.6, 57.4, 2.8, 1.5, m.fur);
  tube(s, [[37, 54.4], [48.4, 57]], 2.2, 1.9, m.fur); s.ell(49.6, 57, 3.1, 1.7, m.fur); contact(s, m.fur, m.furD, 1);
  tube(s, [[37, 48], [40, 44.4]], 4.4, 3.8, m.fur);
  fur(s, m.fur, 1, [12, 44, 44, 56], .7, 3);
  sxHood(s, m, 42, 39.6, true, .62);
  s.ell(42.8, 41.2, 4, 3.8, m.fur); s.ell(46.4, 43.2, 2.4, 1.9, m.muz); soft(s, m.fur, 42, 39.4, 5, 5, { min: 2 });
  s.outline();
  toes(s, 50.6, 57.8, 3, 1); toes(s, 26.4, 58, 2, 1);
  eye(s, 44.4, 40.8, { rx: .8, ry: .95, iris: '#e8b030', look: .3 }); stroke(s, 43.2, 39, 45.6, 38.8, '#6a4a22', .35);
  fe(s, 48.4, 42.4, .7, .55, '#6a3a2a'); stroke(s, 48.2, 44.2, 46, 44.4, '#5a3a22', .25); };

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
const darkSkin = (s, p) => mats(s, { k: [mix(p.skin, '#140c20', .3), { lo: .4 }] }).k;
/* a bat's wing folded in a Z, as dragons fold them (anatomy redraw, 12 Dec 2026): from its own shoulder S on the top of
   the ribcage the short upper arm runs back to the elbow E, the long forearm forward and up to the wrist W beside the
   shoulder with its clawed thumb T, and the three long fingers F lie back along the body from the wrist with the
   folded membrane between them and down to the flank */
const zWing = (s, m, S, E, W, T, F, flank, o = {}) => { const mid = (a, b, k = .22) => { const q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [q[0] + (W[0] - q[0]) * k, q[1] + (W[1] - q[1]) * k]; };
  const poly = [S, W, F[0], mid(F[0], F[1]), F[1], mid(F[1], F[2]), F[2], flank, E]; s.poly(poly, m.skin);
  const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]); relight(s, m.skin, Math.min(...xs) + 4, Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), { max: o.far ? 2 : 3 });
  for (const f of F) tube(s, [W, f], .55, .35, m.arm);
  tube(s, [S, E], 1.6, 1.3, m.arm); tube(s, [E, W], 1.4, 1, m.arm); tube(s, [W, T], .8, .4, m.arm);
  if (!o.far) cyl(s, m.arm, [E, W], 1.4, { pad: .3, max: 4 });
  return poly; };
/* the drake: four legs, a long neck and tail, its wings folded on its back, a ridge of spines, horns swept back and a
   throat that glows with the ember in it. Anatomy redraw: body about 1.7 times as long as the shoulder is high, the
   chest deep and keeled under a hump of flight muscle at the withers, the wings on their own shoulders above the
   forelegs' and folded in a Z (elbow back, wrist up beside the shoulder, fingers back along the flank), the legs a
   big cat's (elbow back, wrist and digitigrade hock), the neck up at 45 degrees about half the body long, the head a
   fifth of the body, the tail low with a lift, curled on the ground */
const drakeSide = p => s => { const m = drMats(s, p), sk = darkSkin(s, p), farArm = m.hideD;
  /* the far wing's leading edge and fingers just above the near one */
  zWing(s, { skin: sk, arm: farArm }, [35, 39.6], [26.4, 41.4], [40, 31], [42.4, 29], [[10, 36], [11, 39.6], [14.6, 42.8]], [21, 45], { far: true });
  /* far legs */
  tube(s, [[39.6, 46], [37.8, 51.4], [39.4, 56.2], [41.8, 57.8]], 2.2, 1.6, m.hideD);
  tube(s, [[17, 45], [21, 50.2], [17, 53.2], [18.6, 57.6], [20.8, 57.9]], 2.8, 1.6, m.hideD);
  s.ell(25, 45, 14.4, 5.6, m.hide); s.ell(36.6, 45.6, 6.4, 6.4, m.hide); s.ell(15, 44.4, 6.4, 6.2, m.hide); s.ell(34.4, 41.6, 5, 3.4, m.hide);
  tube(s, [[38, 44], [43.6, 38.6], [48.4, 33.4], [51.4, 29.8]], 4.8, 3, m.hide);
  soft(s, m.hide, 22, 38, 24, 12, { max: 3 });
  swap(s, m.hide, m.belly, (x, y) => y > 48.6 && x > 16 && x < 42); plates(s, m, [16, 47, 44, 53], 1, 0);
  swap(s, m.hide, m.belly, (x, y) => x > 40 && y > 31 && y < 47 && (x - 40) > (47 - y) * .62);
  /* near legs: the foreleg's elbow back, wrist, pastern and toes; the hind leg's knee forward, hock back at a quarter
     of the shoulder height, the long foot down to the toes */
  tube(s, [[37, 45.6], [35.8, 51.2], [37.4, 56], [40, 57.6]], 2.8, 1.8, m.hide);
  tube(s, [[15, 45], [19.4, 50], [14.8, 53.2], [16.4, 57.4], [18.8, 57.8]], 3.6, 1.8, m.hide); s.ell(17, 46.4, 5.4, 4.6, m.hide);
  /* the tail behind, down to the ground and curled forward along it, its spade lifted */
  tube(s, [[10.4, 43.6], [4.6, 47], [2.2, 52], [4.6, 56.4], [11, 57.6], [18.4, 57], [22.4, 55.6]], 3.6, 1, m.hide);
  s.poly([[21.4, 56.2], [23.6, 52.6], [26.6, 55.4], [23.4, 57.4]], m.spine);
  contact(s, m.hide, m.hideD, 1);
  /* the head: a heavy skull, a long upper jaw to the nostril, the lower jaw hinged under the cheek with a pale throat */
  s.poly([[51, 28.6], [55, 29.4], [60.2, 29.4], [59.4, 31], [54.6, 31.8], [51, 31.4]], m.belly);
  s.ell(53.4, 27.4, 3.8, 3.2, m.hide); s.poly([[54, 24.4], [57.6, 25.2], [60.8, 26.8], [60.8, 28.6], [59.6, 29.6], [54, 29.8]], m.hide);
  soft(s, m.hide, 52, 25, 8, 5, { min: 2 }); contact(s, m.hide, m.belly, 1);
  tube(s, [[51.6, 25.4], [48, 23.2], [44.6, 22.6]], 1.3, .45, m.horn); tube(s, [[53, 24.6], [50.4, 20.8], [47.6, 19.6]], 1.3, .45, m.horn);
  spines(s, m, [[49.4, 30, 2.2, -1], [46.4, 34, 2.6, -1], [42.6, 38.6, 2.8, -1], [9, 44.4, 2.4, -1], [5.2, 47, 2, -1.2]]);
  zWing(s, m, [34, 40.4], [25, 42.6], [38.6, 32.2], [41.2, 30.2], [[8.6, 37.6], [10, 41.4], [13.8, 44.6]], [20, 46.4]);
  s.outline();
  drClaws(s, [[40.6, 58.4, 1], [19.6, 58.4, 1]]);
  glow(s, 44, 40.6, p.glow, 1.3, 1.9); fe(s, 60, 26.8, .5, .4, NOSE);
  stroke(s, 54.4, 29.4, 60.2, 29, '#1a1010', .3); for (const x of [56.4, 58.8]) stroke(s, x, 29.2, x + .2, 30.2, '#f0e8d8', .25);
  eye(s, 55, 26.4, { rx: 1, ry: 1, iris: p.iris, ink: '#1a0a04', look: .3 }); stroke(s, 53, 24.8, 57, 25.4, '#1a1010', .4); };
const drakeFront = p => s => { const m = drMats(s, p);
  /* matched to the profile: the same build and height, the chest about two fifths of the shoulder height wide, the
     forelegs straight down under the shoulders and the hind legs set back behind them, the folded wings' wrists up
     beside the shoulders with the folded skin hanging back down the flanks, the neck foreshortened coming at us and
     the horns sweeping back from the brow; the tail's spade showing on the ground past the right hind foot */
  tube(s, [[37, 51], [42, 56], [46.6, 57.6], [50, 56.4]], 2.6, 1, m.hide); s.poly([[49, 56.6], [51.4, 52.8], [54.2, 55.6], [51, 57.8]], m.spine);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 6, 46], [32 + d * 6.6, 52], [32 + d * 6.4, 57.6]], 2.6, 2, m.hideD); }
  for (const d of [-1, 1]) { const S = [32 + d * 5.6, 40.4], E = [32 + d * 8, 43], W = [32 + d * 8.6, 31.8];
    s.poly([W, [32 + d * 10.6, 35.6], [32 + d * 10.8, 43], [32 + d * 9.2, 46.6], E, S], m.skin); relight(s, m.skin, 32 + d * 9, 32, 4, 14, { max: 3 });
    tube(s, [S, E], 1.6, 1.3, m.arm); tube(s, [E, W], 1.4, 1, m.arm); tube(s, [W, [32 + d * 9, 29.6]], .8, .4, m.arm); }
  s.ell(32, 44.4, 8.2, 6, m.hide); s.ell(32, 41.2, 6.4, 3.4, m.hide); soft(s, m.hide, 29, 39, 12, 10, { max: 3 });
  s.ell(32, 46.6, 5.4, 6.4, m.hide); s.ell(32, 47, 3.2, 5.4, m.belly); plates(s, m, [26, 41, 38, 53]);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4.4, 46], [32 + d * 4.8, 51.4], [32 + d * 4.6, 57.6]], 2.8, 2.2, m.hide); s.ell(32 + d * 4.8, 57.8, 2.6, 1, m.hide); }
  tube(s, [[32, 41], [32, 35], [32, 30.4]], 4.2, 3.2, m.hide); s.ell(32, 35.6, 2, 4.2, m.belly);
  s.ell(32, 26.8, 3.8, 3.2, m.hide); s.ell(32, 30, 2.6, 2.2, m.hide); soft(s, m.hide, 30, 25, 6, 6, { min: 2 });
  for (const d of [-1, 1]) tube(s, [[32 + d * 2.6, 24.6], [32 + d * 5, 22], [32 + d * 6.6, 20.2]], 1.2, .45, m.horn);
  spines(s, m, [[32, 23.8, 2]]);
  /* modelled light: the barrel and the keeled chest, the far legs set back, the near legs as columns under the chest's
     shadow, the neck under the head's shadow, the skull and the muzzle nearest the eye */
  vol(s, m.hide, 32, 44, 8.2, 6, { max: 3, grow: 1.06, box: [0, 37, 64, 50] }); vol(s, m.belly, 32, 46.6, 3.2, 5.4, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) { cyl(s, m.hideD, [[32 + d * 6, 46], [32 + d * 6.6, 52], [32 + d * 6.4, 57.6]], 2.6, { far: true, pad: .4 });
    cyl(s, m.hide, [[32 + d * 4.4, 46], [32 + d * 4.8, 51.4], [32 + d * 4.6, 57.6]], 2.8, { pad: .3, box: d < 0 ? [0, 49, 32, 64] : [32, 49, 64, 64] }); }
  castUnder(s, [m.hide, m.belly], 32, 46.6, 5.4, 6.4, 1.2, 1, .7);
  cyl(s, m.hide, [[32, 41], [32, 30.4]], 4.2, { pad: .3, box: [0, 30, 64, 40] }); vol(s, m.belly, 32, 35.6, 2, 4.2, { grow: 1.1 });
  castUnder(s, [m.hide, m.belly], 32, 30, 2.6, 2.2, 1.4, 1, .7);
  vol(s, m.hide, 32, 26.6, 3.8, 3.2, { hi: .98, grow: 1.04, box: [0, 0, 64, 28.4] }); vol(s, m.hide, 32, 29.8, 2.6, 2.2, { hi: .97, box: [0, 28.4, 64, 33] });
  hot(s, m.hide, 31.2, 29.2, .6, .4);
  for (const d of [-1, 1]) { socket(s, m.hide, 32 + d * 2.3, 26.4, 1.2, 1.1); cyl(s, m.horn, [[32 + d * 2.6, 24.6], [32 + d * 5, 22], [32 + d * 6.6, 20.2]], 1.2, { taper: .35, pad: .3, rings: [2.2, .5] }); }
  s.outline();
  drClaws(s, [[27.2, 58.4], [36.8, 58.4]]);
  glow(s, 32, 39.4, p.glow, 1.3, 1.9);
  for (const d of [-1, 1]) { eye(s, 32 + d * 2.3, 26.4, { rx: .9, ry: 1, iris: p.iris, ink: '#1a0a04' }); stroke(s, 32 + d * 4, 25, 32 + d * 1.2, 25.6, '#1a1010', .35); fe(s, 32 + d * 1, 30.6, .4, .35, NOSE); } };
/* the wyvern: two strong legs, a long neck and a barbed tail; its wings are its arms. Anatomy redraw: the wing-arm
   joins at the ordinary shoulder over a deep keeled chest, and on the ground it walks on all fours like a pterosaur:
   on its bird's hind feet and on the folded wrists, the clawed thumb and small fingers on the ground, the long wing
   fingers folded back and up along the forearm with the membrane furled between them and back to the thigh; the hips
   lower than the shoulders; a crest down the back of its head */
const wyvSide = p => s => { const m = drMats(s, p), sk = darkSkin(s, p);
  const arm = (M, sh, el, wr, tips, th, flank, far) => { const k = far ? 2 : 3;
    s.poly([el, ...tips.map(t => [t[0], t[1]]), flank], M.skin); relight(s, M.skin, Math.min(...tips.map(t => t[0])), Math.min(...tips.map(t => t[1])), 18, 14, { max: k });
    tube(s, [sh, el], 2.4, 1.8, M.arm); tube(s, [el, wr], 1.6, 1.1, M.arm); for (const t of tips) tube(s, [wr, t], .6, .35, M.arm);
    tube(s, [wr, th], .8, .4, M.arm); if (!far) cyl(s, M.arm, [sh, el, wr], 1.6, { pad: .3, max: 4 }); };
  arm({ skin: sk, arm: m.hideD }, [37.6, 38.6], [34.6, 44.6], [42, 57.4], [[31.6, 31.4], [28.6, 34], [26, 37.4]], [45.6, 57.8], [21, 45], true);
  tube(s, [[22, 45], [25.6, 50.4], [22.2, 54.6], [24.6, 57.6], [27.4, 57.8]], 2.4, 1.4, m.hideD);
  tube(s, [[16, 44], [9, 45.6], [4, 49], [2.6, 54], [5.4, 57.2]], 3.4, .8, m.hide); s.poly([[4, 55.4], [8.6, 55], [9.4, 58.2], [5, 58.8]], m.spine);
  s.ell(28, 43, 10, 5, m.hide); s.ell(36.4, 41.4, 5.6, 5.6, m.hide); s.ell(20.6, 44, 5, 4.6, m.hide);
  tube(s, [[38.6, 38.4], [43.4, 33.2], [46.6, 28.4], [48.6, 24.6]], 3.6, 2.4, m.hide);
  soft(s, m.hide, 22, 36, 22, 10, { max: 3 });
  swap(s, m.hide, m.belly, (x, y) => (y > 45.6 && x > 22 && x < 42) || (x > 39.6 && y > 25 && y < 46 && (x - 39.6) > (46 - y) * .5)); plates(s, m, [22, 40, 44, 50], 1, 0);
  /* the near leg: thigh, the long shank back to the ankle, the foot forward to three claws */
  s.ell(21.4, 45.6, 4.2, 4.2, m.hide); tube(s, [[21, 45], [24.6, 50.4], [21, 54.6], [23.4, 57.6], [26.4, 57.8]], 3, 1.4, m.hide);
  contact(s, m.hide, m.hideD, 1);
  s.ell(51, 22.4, 3.4, 2.8, m.hide); s.poly([[51.6, 20], [56, 21], [59.6, 22.8], [59.4, 24.6], [55, 25.4], [50.6, 25.2]], m.hide); soft(s, m.hide, 50, 20, 8, 5, { min: 2 });
  for (let i = 0; i < 4; i++) s.poly([[48.6 - i * 1.6, 20.6 + i * 1.8], [44.4 - i * 2, 18 + i * 2.6], [47.6 - i * 1.6, 22.4 + i * 1.8]], m.spine);
  tube(s, [[50.4, 20.2], [48, 16.8]], .9, .4, m.horn);
  arm(m, [38.4, 39.4], [35.6, 45.4], [43.4, 57.4], [[29.6, 32.6], [27, 35.6], [24.6, 39.4]], [46.6, 57.6], [22, 46.4], false);
  s.outline();
  drClaws(s, [[26, 58.4, 1], [45.6, 58.4, 1]]);
  fe(s, 58.8, 22.6, .45, .35, NOSE); stroke(s, 53.4, 24.6, 59.2, 24, '#1a1010', .3); glow(s, 43, 36, p.glow, 1, 1.5);
  eye(s, 52.4, 21.6, { rx: 1, ry: 1, iris: p.iris, ink: '#0a1424', look: .3 }); stroke(s, 50.4, 20, 54, 20.4, '#1a1010', .4); };
const wyvFront = p => s => { const m = drMats(s, p);
  /* matched to the profile: the folded wing-arms planted wide at the wrists like crutches, the furled wing fingers
     rising behind them over the shoulders, the bird's legs under the hips behind the deep keeled chest, the neck coming
     at us, the crest flaring behind the head; the tail's barb on the ground past the right foot */
  tube(s, [[37, 50], [44, 56], [49, 57.6]], 2.6, .8, m.hide); s.poly([[48, 55.6], [52, 55], [52.6, 58.4], [48.4, 58.8]], m.spine);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 3.6, 46], [32 + d * 4.6, 51], [32 + d * 3.8, 54.6], [32 + d * 4.4, 57.6]], 2.4, 1.4, m.hideD); }
  for (const d of [-1, 1]) { const sh = [32 + d * 5.6, 39.6], el = [32 + d * 9.4, 45.2], wr = [32 + d * 13.6, 57.4];
    s.poly([el, [32 + d * 11.8, 31], [32 + d * 13.6, 32.4], [32 + d * 14.6, 44], wr], m.skin); relight(s, m.skin, 32 + d * 12, 31, 4, 26, { max: 3 });
    tube(s, [[32 + d * 13.4, 56], [32 + d * 12.4, 32]], .6, .4, m.arm); tube(s, [[32 + d * 13.6, 56], [32 + d * 13.8, 33.4]], .55, .35, m.arm);
    tube(s, [sh, el], 2.4, 1.8, m.arm); tube(s, [el, wr], 1.6, 1.1, m.arm); tube(s, [wr, [32 + d * 12, 58]], .8, .4, m.arm); }
  s.ell(32, 43, 6.6, 6, m.hide); soft(s, m.hide, 30, 38, 10, 12, { max: 3 });
  s.ell(32, 44.4, 3.4, 5, m.belly); plates(s, m, [27, 39, 37, 50]);
  tube(s, [[32, 39], [32, 32], [32, 26]], 3.4, 2.6, m.hide); s.ell(32, 32.6, 1.6, 4.4, m.belly);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) s.poly([[32 + d * (2.4 + i * 1.2), 20.6 + i * 1.2], [32 + d * (6 + i * 1.8), 17 + i * 2.6], [32 + d * (3.4 + i * 1.2), 22.4 + i * 1.2]], m.spine);
  s.ell(32, 22.6, 3.4, 2.8, m.hide); s.ell(32, 25.4, 2.2, 1.8, m.hide); soft(s, m.hide, 30, 21, 6, 5, { min: 2 });
  for (const d of [-1, 1]) tube(s, [[32 + d * 1.6, 20.4], [32 + d * 2.6, 17]], .9, .4, m.horn);
  vol(s, m.hide, 32, 42.6, 6.6, 6, { max: 3, grow: 1.04 }); vol(s, m.belly, 32, 44.2, 3.4, 5, { grow: 1.1, max: 3 });
  for (const d of [-1, 1]) cyl(s, m.arm, [[32 + d * 5.6, 39.6], [32 + d * 9.4, 45.2], [32 + d * 13.6, 57.4]], 1.6, { pad: .3, max: 4 });
  cyl(s, m.hide, [[32, 39], [32, 26]], 3.4, { pad: .3, box: [0, 25, 64, 38] }); vol(s, m.belly, 32, 32.6, 1.6, 4.4, { grow: 1.1 });
  castUnder(s, [m.hide, m.belly], 32, 25.4, 2.2, 1.8, 1.4, 1, .7);
  vol(s, m.hide, 32, 22.4, 3.4, 2.8, { hi: .98, grow: 1.04, box: [0, 0, 64, 24] }); vol(s, m.hide, 32, 25.2, 2.2, 1.8, { hi: .97, box: [0, 24, 64, 28] });
  hot(s, m.hide, 31.4, 24.8, .5, .35);
  for (const d of [-1, 1]) socket(s, m.hide, 32 + d * 2.1, 22.2, 1.1, 1);
  s.outline();
  drClaws(s, [[27.6, 58.4], [36.4, 58.4], [18.4, 58.4], [45.6, 58.4]]);
  glow(s, 32, 36, p.glow, 1, 1.5);
  for (const d of [-1, 1]) { eye(s, 32 + d * 2.1, 22.2, { rx: .9, ry: 1, iris: p.iris, ink: '#0a1424' }); fe(s, 32 + d * .9, 26, .4, .35, NOSE); } };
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
  /* anatomy redraw, 12 Dec 2026: the head a cat's, about a fifth of the head and body, ears at ten to two */
  s.ell(30, 45, 7, 5.8, m.smoke); s.poly([[23.8, 42], [24, 34.4], [28.8, 40]], m.smoke); s.poly([[36.2, 42], [36, 34.4], [31.2, 40]], m.smoke);
  soft(s, m.smoke, 26, 38, 22, 18, { min: 1 });
  /* the paws tucked under the chin and the tail wrapped round them */
  for (const x of [26, 33.4]) s.ell(x, 55.8, 3, 2, m.smokeL);
  tube(s, [[49, 53], [44, 57], [34, 58.4], [22, 57.6], [16, 54.6], [14.4, 51]], 2.6, .7, m.smokeL); relight(s, m.smokeL, 26, 52, 20, 8, { max: 3 });
  contact(s, m.smokeL, m.smoke, 1);
  s.ell(43.6, 56.2, 2.4, 2.2, m.coin);
  /* modelled light */
  vol(s, m.smoke, 33, 50, 17.4, 8, { max: 2, grow: 1.04, box: [0, 48, 64, 64] }); vol(s, m.smoke, 45, 49.4, 6.6, 7.6, { max: 2, box: [40, 42, 64, 58] });
  castUnder(s, m.smoke, 30, 45, 7, 5.8, 1.6, 1, .75); vol(s, m.smoke, 30, 44.6, 7, 5.8, { max: 3, hi: 2, grow: 1.04, box: [0, 33, 64, 51] }); hot(s, m.smoke, 28.6, 46.6, .5, .35);
  for (const d of [-1, 1]) occ(s, m.smoke, (px, py) => Math.hypot(px - (30 + d * 4.6), py - 39.4) < 1, [30 + d * 4.6 - 2, 37, 30 + d * 4.6 + 2, 42]);
  cyl(s, m.smokeL, [[49, 53], [44, 57], [34, 58.4], [22, 57.6], [16, 54.6], [14.4, 51]], 2.6, { pad: .3, max: 3 });
  s.outline();
  for (const d of [-1, 1]) { const ex = 30 + d * 2.9; fe(s, ex, 44.2, 1.4, 1.1, '#f0d040'); fe(s, ex, 44.2, .4, 1, INK); fe(s, ex - .5, 43.8, .35, .35, WHITE); }
  fe(s, 30, 47, .7, .5, '#e8a0a8');
  for (const d of [-1, 1]) { stroke(s, 30 + d * 2.2, 47.4, 30 + d * 10, 46.2, '#e8e8f0', .22); stroke(s, 30 + d * 2.2, 48.2, 30 + d * 9.6, 49.4, '#e8e8f0', .22); }
  for (const x of [24.6, 26, 32, 33.4]) stroke(s, x + .4, 56.4, x + .4, 57.4, '#2a2a40', .2);
  /* smoke curling off its back */
  for (const [x, y, k] of [[45, 40.6, 1], [49.6, 37.6, -1]]) { stroke(s, x, y, x + k * 1.2, y - 1.6, '#6a6a80', .3); stroke(s, x + k * 1.2, y - 1.6, x, y - 3.2, '#6a6a80', .3); stroke(s, x, y - 3.2, x + k * .8, y - 4.6, '#8a8aa0', .25); }
  motes(s, 5, 61, '#6a6a80', [6, 20, 58, 46], '#8a8aa0'); };
const smS = s => { const m = smMats(s);
  /* matched to the face-on view (owner, 12 Dec 2026), the better drawn of the two: the same loaf curled down on the
     ground seen from its right side, the haunch at the back, the head raised at the front at the front view's height
     with both ears up (the far one in shadow), the paws tucked under the chest, the smoky tail wrapped along the
     ground round to the front, the stolen coin by its paws and smoke curling off its back */
  s.poly([[43, 40.4], [45, 34.4], [48.4, 39.4]], m.smokeL);
  s.ell(27, 51.4, 16.4, 7.6, m.smoke); s.ell(17, 49.6, 7.4, 8.4, m.smoke); s.ell(39, 49.4, 7, 7, m.smoke);
  s.ell(44.6, 44.6, 6, 5.4, m.smoke); s.ell(49.6, 46.6, 2.6, 2.2, m.smoke); s.poly([[39.6, 41.4], [40.4, 34.4], [44.4, 40]], m.smoke);
  soft(s, m.smoke, 26, 40, 22, 18, { min: 1 });
  for (const x of [44, 47.6]) s.ell(x, 56.6, 2.8, 1.8, m.smokeL);
  tube(s, [[12, 50], [12, 55.6], [20, 58.4], [34, 58.6], [44, 58.4], [50.4, 56.4], [51.4, 53.4]], 2.6, .7, m.smokeL); relight(s, m.smokeL, 26, 52, 20, 8, { max: 3 });
  contact(s, m.smokeL, m.smoke, 1);
  s.ell(54, 57, 2.2, 2.2, m.coin);
  /* modelled light: the loaf, the haunch, the chest, the head a sphere with its short muzzle and its shadow on the chest */
  vol(s, m.smoke, 27, 50.4, 16.4, 7.6, { max: 2, grow: 1.04, box: [0, 47, 64, 64] }); vol(s, m.smoke, 17, 49, 7.4, 8.4, { max: 2, grow: 1.04 });
  castUnder(s, m.smoke, 44.6, 44.6, 6, 5.4, 1.6, 1, .75); vol(s, m.smoke, 44.6, 44.2, 6, 5.4, { max: 3, hi: 2, grow: 1.04, box: [34, 33, 64, 51] }); hot(s, m.smoke, 50.4, 46, .5, .35);
  occ(s, m.smoke, (px, py) => Math.hypot(px - 41, py - 38.4) < 1, [39, 36, 43, 41]);
  cyl(s, m.smokeL, [[12, 50], [12, 55.6], [20, 58.4], [34, 58.6], [44, 58.4], [50.4, 56.4], [51.4, 53.4]], 2.6, { pad: .3, max: 3 });
  s.outline();
  fe(s, 47.4, 43.8, 1.4, 1.1, '#f0d040'); fe(s, 47.8, 43.8, .4, 1, INK); fe(s, 47, 43.4, .35, .35, WHITE);
  fe(s, 51.8, 46, .6, .5, '#e8a0a8');
  stroke(s, 49.6, 47.4, 58.6, 46.2, '#e8e8f0', .22); stroke(s, 49.6, 48.2, 58.2, 49.6, '#e8e8f0', .22);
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
/* anatomy redraw, 12 Dec 2026: the chimera on a lion cub's skeleton (head and body about one and a half times the
   withers' height, big paws, digitigrade legs with the hock up behind), the ember ruff round the lion's head, the goat's
   neck rising from the middle of the back with its smaller head and its curved horns, and the serpent tail thick at the
   root, carried in an S */
const cwGoat = (s, m, x, y, d) => { s.ell(x, y, 2.4, 2.1, m.horn); s.poly([[x + d * 1.2, y - 1.2], [x + d * 4.2, y + .4], [x + d * 4, y + 1.6], [x + d * 1, y + 1.8]], m.horn); s.poly([[x + d * 2.6, y + 1.6], [x + d * 3.2, y + 3.4], [x + d * 2, y + 2]], m.belly); };
const cwF = s => { const m = cwMats(s);
  tube(s, [[38, 47], [44, 45], [47, 39.6], [45.4, 33.6], [46.6, 29.6]], 2.4, 1.5, m.snake); s.ell(46.8, 28.4, 2.2, 1.7, m.snake);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5.6, 47], [32 + d * 6, 57.4]], 2, 1.7, m.furD); s.ell(32 + d * 6.2, 57.8, 2.4, 1.1, m.furD); }
  /* the goat's neck rises from the middle of the back behind the lion's head, its head facing us, horns curving out */
  tube(s, [[34.6, 42], [35.4, 35], [35.4, 31.4]], 1.8, 1.5, m.fur); s.ell(35.4, 29.6, 2.2, 2.4, m.horn); s.ell(35.4, 31.6, 1.3, 1.2, m.belly);
  for (const d of [-1, 1]) tube(s, [[35.4 + d * 1.4, 28.2], [35.4 + d * 3.4, 26], [35.4 + d * 4.6, 27.2], [35.4 + d * 4, 29]], .8, .45, m.furD);
  s.ell(32, 46, 7.4, 5.4, m.fur); soft(s, m.fur, 30, 42, 10, 9);
  s.ell(32, 47.6, 4, 4.4, m.belly);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4, 47], [32 + d * 4.2, 56.6]], 2.4, 2, m.fur); s.ell(32 + d * 4.4, 57.6, 2.9, 1.5, m.fur); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = 32 + Math.cos(a) * 5.2, y = 37.6 + Math.sin(a) * 4.8; flame(s, m.mane, x, y + 1.6, 4, 1.7, Math.cos(a) * 2); }
  s.ell(32, 37.8, 4.2, 3.8, m.fur); soft(s, m.fur, 31, 36, 5, 5, { min: 2 }); s.ell(32, 40.4, 2.4, 1.7, m.belly);
  for (const d of [-1, 1]) cyl(s, m.furD, [[32 + d * 5.6, 47], [32 + d * 6, 57.4]], 2, { far: true, root: 2 });
  vol(s, m.fur, 32, 45.8, 7.4, 5.4, { max: 3, grow: 1.04, box: [0, 40, 64, 52] }); vol(s, m.belly, 32, 47.4, 4, 4.4, { max: 3 });
  for (const d of [-1, 1]) cyl(s, m.fur, [[32 + d * 4, 49], [32 + d * 4.2, 56.4]], 2.4, { pad: .3, box: [0, 49, 64, 64] });
  castUnder(s, [m.fur, m.belly], 32, 38.6, 4.4, 3.8, 1.4, 1, .75);
  vol(s, m.fur, 32, 37.6, 4.2, 3.8, { hi: .98, grow: 1.04, box: [0, 33, 64, 42] }); vol(s, m.belly, 32, 40.2, 2.4, 1.7, { grow: 1.2 }); hot(s, m.belly, 31.4, 39.8, .45, .35);
  for (const d of [-1, 1]) socket(s, m.fur, 32 + d * 1.8, 37.4, 1.1, 1.1);
  cyl(s, m.snake, [[38, 47], [44, 45], [47, 39.6], [45.4, 33.6], [46.6, 29.6]], 2.4, { pad: .3, max: 3 }); vol(s, m.snake, 46.8, 28.4, 2.2, 1.7, { grow: 1.2 });
  s.outline();
  for (const d of [-1, 1]) { eye(s, 32 + d * 1.8, 37.4, { rx: .8, ry: .95, iris: '#f0a030' }); toes(s, 32 + d * 4.4, 58.2, 3, 1); fe(s, 35.4 + d * .9, 29.4, .35, .35, INK); }
  fe(s, 32, 39.8, .7, .5, '#5a3a2a'); fe(s, 46.2, 28, .4, .4, INK); stroke(s, 47.6, 29.2, 49, 29.6, '#d83a2a', .22); };
const cwS = s => { const m = cwMats(s), g = 58;
  tube(s, [[18, 43], [11, 42.4], [7.6, 38], [10, 33.6], [8.6, 29.6]], 2.6, 1.5, m.snake); s.ell(9.8, 28.4, 2.2, 1.7, m.snake); cyl(s, m.snake, [[18, 43], [11, 42.4], [7.6, 38], [10, 33.6], [8.6, 29.6]], 2.6, { pad: .3, max: 3 });
  legD(s, m.furD, 38.4, 47, g, 1.7); legDH(s, m.furD, [22.4, 43], [25.6, 48.8], [21, 52.6], g, 1.6);
  /* the goat's neck rising from the middle of the back, its head turned forward, the horns curving back */
  tube(s, [[27, 42], [27.6, 36], [29.6, 31.6]], 2, 1.6, m.fur); cwGoat(s, m, 30.6, 30.2, 1);
  tube(s, [[30, 28.6], [28.4, 26.2], [26.2, 26], [25.4, 27.8]], .85, .45, m.furD);
  s.ell(28.6, 44.6, 10.4, 5, m.fur); s.ell(36.4, 44.6, 4.6, 5, m.fur); s.ell(20.6, 44.4, 4.6, 4.8, m.fur); soft(s, m.fur, 26, 40, 14, 9);
  swap(s, m.fur, m.belly, (x, y) => y > 47.6 && x > 22 && x < 40);
  legDH(s, m.fur, [20.4, 43.4], [23.8, 49.2], [18.8, 52.8], g, 1.9); legD(s, m.fur, 36.4, 47.4, g, 1.9); contact(s, m.fur, m.furD, 1);
  tube(s, [[37, 43], [40.6, 39.6]], 3.6, 3.2, m.fur);
  for (let i = 0; i < 8; i++) { const a = 1.7 + i / 7 * 2.6, x = 41.6 + Math.cos(a) * 4.8, y = 37.6 + Math.sin(a) * 4.6; flame(s, m.mane, x, y + 1.6, 4, 1.7, -2); }
  s.ell(42.8, 37.6, 3.8, 3.6, m.fur); s.ell(46.4, 39.4, 2.3, 1.9, m.belly); soft(s, m.fur, 42, 35.6, 5, 5, { min: 2 });
  s.outline();
  eye(s, 44.2, 37, { rx: .8, ry: .95, iris: '#f0a030', look: .3 }); fe(s, 48.4, 38.6, .65, .5, '#5a3a2a'); fe(s, 31.4, 29.6, .4, .4, INK);
  fe(s, 10.6, 27.8, .4, .4, INK); stroke(s, 11.8, 28.8, 13.4, 29.2, '#d83a2a', .22); toes(s, 38.6, 58.4, 3, .9); toes(s, 21, 58.4, 3, .9); };
/* the bramblekin: a briar fae, all thorn and bark, that walks the hedgerows. Anatomy redraw, 12 Dec 2026: built on the
   wild boar its id and its Briarback name point to: a front-heavy wedge of bark, the withers the high point under a
   mane of bramble running from the nape to the middle of the back, the croup lower, the head a long wedge carried low
   to a snout disc, short legs under the body, a rose on its shoulder, knot-hole eyes high on the head, wooden tusks;
   narrow face on */
const bkMats = s => mats(s, { bark: ['#6a4a30', { lo: .4 }], briar: ['#4a6a2a', { lo: .38 }], leaf: ['#6aa83a', { lo: .36 }], thorn: '#d8c8a0', rose: ['#d84a6a', { hi: .4 }], disc: '#a87a5a' });
const bkThorns = (s, m, pts) => { for (const [x, y, a, l] of pts) s.poly([[x - .8, y], [x + Math.cos(a) * l, y - Math.sin(a) * l], [x + .8, y + .3]], m.thorn); };
const bkF = s => { const m = bkMats(s);
  for (const d of [-1, 1]) tube(s, [[32 + d * 4, 49], [32 + d * 4.4, 57.6]], 1.7, 1.3, mats(s, { k: '#4a3220' }).k);
  s.ell(32, 45, 5.2, 7.2, m.bark); soft(s, m.bark, 31, 41, 6, 10);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 2.6, 50], [32 + d * 2.6, 57.4]], 2, 1.5, m.bark); s.poly([[32 + d * 2.6 - 1.3, 57.2], [32 + d * 2.6 + 1.3, 57.2], [32 + d * 2.6 + 1.2, 58.8], [32 + d * 2.6 - 1.2, 58.8]], m.bark); }
  /* the bramble mane seen end on: a thorny crest over the withers, shoots and leaves */
  s.ell(32, 38.4, 6, 3.6, m.briar); bkThorns(s, m, [[27.2, 38, 2.6, 2.6], [30.4, 35.6, 1.9, 2.8], [33.6, 35.6, 1.2, 2.8], [36.8, 38, .5, 2.6]]);
  for (const [x, l] of [[29.6, -2], [34.4, 2]]) { tube(s, [[x, 37], [x + l, 32.6]], .7, .5, m.bark); s.ell(x + l, 32, 1.8, 1.1, m.leaf); }
  s.ell(32, 46.6, 3.4, 3.8, m.bark); s.ell(32, 50.6, 1.8, 1.4, m.disc);
  for (const d of [-1, 1]) s.poly([[32 + d * 1.8, 43.4], [32 + d * 3.4, 40.6], [32 + d * 3.4, 43.6]], m.bark);
  s.ell(35.6, 41.4, 1.8, 1.8, m.rose);
  vol(s, m.bark, 32, 44.6, 5.2, 7.2, { max: 3, grow: 1.04, box: [0, 38, 64, 52] }); vol(s, m.briar, 32, 38, 6, 3.6, { max: 3, grow: 1.1 });
  castUnder(s, m.bark, 32, 46.6, 3.4, 3.8, 1.2, 1, .8); vol(s, m.bark, 32, 46.4, 3.4, 3.8, { grow: 1.04, max: 3, box: [0, 42, 64, 51] }); vol(s, m.disc, 32, 50.4, 1.8, 1.4, { grow: 1.2 });
  fur(s, m.briar, 1, [26, 35, 38, 42], .8, 11); vol(s, m.rose, 35.6, 41.4, 1.8, 1.8, { grow: 1.2 });
  for (const d of [-1, 1]) socket(s, m.bark, 32 + d * 1.7, 45, 1, 1);
  s.outline();
  for (const d of [-1, 1]) { fe(s, 32 + d * 1.7, 45, .8, .9, '#1a1008'); fe(s, 32 + d * 1.7, 45, .35, .4, '#d8f070'); stroke(s, 32 + d * 2, 50.6, 32 + d * 3.4, 48.8, '#e8dcb0', .3); fe(s, 32 + d * .6, 50.6, .3, .4, '#3a2418'); }
  fe(s, 35.6, 41.4, .5, .5, '#9a2a4a'); };
const bkS = s => { const m = bkMats(s), dk = mats(s, { k: '#4a3220' }).k;
  tube(s, [[38.6, 50], [38.8, 57.4]], 1.4, 1, dk); tube(s, [[19.4, 48.6], [21.6, 52], [20.6, 57.4]], 1.6, 1, dk);
  tube(s, [[12.8, 43], [11.8, 48.4]], .6, .5, m.bark); s.ell(11.6, 49, 1, 1.4, m.leaf);
  s.ell(25, 45.2, 12.4, 6, m.bark); s.ell(33, 44.6, 7.4, 7.2, m.bark); s.ell(17.6, 44.8, 6, 5.4, m.bark);
  s.poly([[38, 39.6], [43.6, 41.4], [50, 47.6], [51.2, 51.6], [48.6, 52.6], [42, 51], [38.6, 48]], m.bark); s.ell(41.4, 46, 4, 4.6, m.bark);
  soft(s, m.bark, 26, 39, 20, 12);
  tube(s, [[36, 50], [35.4, 54], [36, 57.4]], 1.9, 1.3, m.bark); tube(s, [[16.8, 48.6], [19.4, 52], [17.6, 57.4]], 2.2, 1.3, m.bark);
  for (const x of [36, 17.6]) s.poly([[x - 1.4, 57.2], [x + 1.6, 57.2], [x + 1.6, 58.8], [x - 1.4, 58.8]], m.bark);
  s.ell(50.8, 50.2, .9, 1.9, m.disc);
  /* the bramble mane along the topline from the nape to the middle of the back, highest at the withers */
  s.poly([[42, 40.6], [38, 36.6], [33, 35.4], [28, 37], [22.6, 39.6], [24, 41.4], [34, 39.4], [40.4, 42]], m.briar);
  bkThorns(s, m, [[40, 38.4, 1.2, 2.2], [36.4, 36.4, 1.4, 2.6], [32.6, 35.6, 1.7, 2.8], [28.6, 36.6, 2, 2.4], [25, 38.6, 2.4, 2]]);
  for (const [x, l] of [[31, -2], [35.6, 1]]) { tube(s, [[x, 36], [x + l, 31.4]], .7, .5, m.bark); s.ell(x + l, 30.8, 1.8, 1.1, m.leaf); }
  s.poly([[40.6, 40.4], [41.6, 37.2], [43, 40.8]], m.bark);
  s.ell(36.6, 44, 2, 2, m.rose);
  fur(s, m.briar, 1, [22, 34, 43, 43], .8, 11); fur(s, m.bark, 1, [12, 40, 42, 52], .6, 13);
  s.outline();
  fe(s, 44, 43.4, .8, .9, '#1a1008'); fe(s, 44.3, 43.4, .35, .4, '#d8f070'); stroke(s, 48, 51.4, 49.2, 48.6, '#e8dcb0', .3); stroke(s, 45, 51.4, 49.6, 52.2, '#1a1008', .25);
  fe(s, 51.2, 50, .3, .4, '#3a2418'); fe(s, 36.6, 44, .55, .55, '#9a2a4a'); };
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
