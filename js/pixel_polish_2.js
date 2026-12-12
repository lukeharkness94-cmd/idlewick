/* Idlewick pixel art: polished batch 2 (docs/creature-polish.md): small game and birds, the hive, and the wisp and orb
   companions, in the polished style the owner chose (5 Dec 2026, direction A: "go for this style on every single
   animal, creature and animated thing"). Each subject is drawn on the 64 x 64 design source with the polished kit
   (A.POLISH, js/pixel_polish.js) after the exemplars in js/pixel_polish_0.js, in both views: the front for menus, cards
   and the field guide, a true profile facing right for the fight stage and the hunting and capture scenes. Ids and
   archetypes are unchanged. Redrawn on their true anatomy 12 Dec 2026 (docs/anatomy/mammals.md, birds-reptiles.md):
   long low animals sit low and long in the box, legs jointed the right way, birds' legs short with the wings folded on
   the flanks; js/real_size.js took the references' sizes for the red grouse, turkey, stormchick and beaver. The yard animals, the work scenes' small life and the
   farm's crows are drawn by their own canvas painters (js/town_life.js, js/work_scenes.js, js/farm_scene.js).
   Reserved and loaded already (index.html; scripts/package-game.py inlines it; tests/art-pixel.cjs and
   tests/creature-polish.cjs load it). Original pixel art drawn in code; never Math.random: texture comes from A.POLISH.hash. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
const { fe, stroke, scallops, fur, bars, paint, hash, tube, contact, slab, grain } = K;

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
const LIGHT3 = {
  cinder: { glow: ['flame', 'core', 'ember'] },
  bogwisp: { glow: ['wisp', 'tongue', 'heart'] }
};
const own = (id, front, side, o = {}) => K.own(id, front3d(front, LIGHT3[id] || {}), front3d(side, LIGHT3[id] || {}), o);

/* ---------- small helpers for this batch ---------- */
/* bird toes: a front view spreads three toes, a side view reaches three forward and one back */
const toesF = (s, m, x, d = 1) => { s.line(x, 59, x - 2.8, 60, m, 2); s.line(x, 59, x + 2.8, 60, m, 2); s.line(x, 59, x + d * .6, 61, m, 2); };
const toesS = (s, m, x, L = 4) => { s.line(x, 59, x + L, 59.8, m, 2); s.line(x, 59, x + L * .7, 60.6, m, 2); s.line(x, 59, x - L * .6, 59.6, m, 2); };
/* a webbed foot: side, a fan reaching forward; front, a spread triangle */
const webS = (s, m, x) => { s.poly([[x - 1.2, 57.6], [x + 5.4, 59], [x + 5, 60.6], [x - 1.6, 60.4]], m); s.edges(m); };
const webF = (s, m, x) => { s.poly([[x, 57], [x + 3.4, 60.6], [x - 3.4, 60.6]], m); s.edges(m); };
/* a fan of tail feathers about (cx, cy) from angle a0 to a1 (degrees, 0 is up, positive to the right), each feather a
   tapering tube; f(i) picks its material */
const fan = (s, cx, cy, r, a0, a1, n, w, f) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180;
  tube(s, [[cx, cy], [cx + Math.sin(a) * r, cy - Math.cos(a) * r]], w * .55, w, f(i)); } };
/* rings across a fan (tail bands): pixels of material on at distance r0..r1 from (cx, cy) repaint as m2 */
const band = (s, on, m2, lv, cx, cy, r0, r1) => paint(s, on, m2, lv, (px, py) => { const d = Math.hypot(px - cx, py - cy); return d >= r0 && d < r1; });
const W = '#ffffff', INK = '#1e1418';
/* a neck or a limb lit as an upright cylinder, row by row between design rows y0 and y1: a lit edge, its brightest
   band a third of the way across, the core shadow down its right side and a step of reflected light at the far edge */
const cyl = (s, m, y0, y1) => { const W = s.W, KK = s.K || 1; for (let Y = Math.floor(y0 * KK); Y < Math.min(s.H, Math.ceil(y1 * KK)); Y++) for (let X = 0; X < W; X++) { if (s.m[Y * W + X] !== m || (X > 0 && s.m[Y * W + X - 1] === m)) continue;
  let n = 0; while (X + n < W && s.m[Y * W + X + n] === m) n++; for (let j = 0; j < n; j++) { const i = Y * W + X + j, f = n > 1 ? j / (n - 1) : .5; if (!(s.l[i] > 0)) continue;
    s.l[i] = f < .1 ? 3 : f < .4 ? (n >= 5 ? 4 : 3) : f < .62 ? 2 : f < .9 || n < 5 ? 1 : 2; } } };

/* =============================== CHICKEN =============================== */
/* a white farmyard hen: a red serrated comb and wattles, a short yellow beak, neck hackles over a plump breast, a
   cocked tail of white feathers behind, folded wings with grey-scalloped coverts, yellow scaly legs */
const henMats = s => mats(s, { body: ['#ece4d2', { lo: .34 }], wing: '#d8ccb4', tail: '#e2d8c2', tailD: '#b8ac96', comb: ['#d8302a', { hi: .3 }], beak: '#f0b030', leg: '#e8a830', edge: '#a89a82' });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md chicken): the side was already true (the breast tilted up,
   the tail at 30-45 degrees, the visible leg about 30% of the height); the front now matches it: the body an egg about
   45% of the standing height across, the folded wings lying flat on the flanks as part of the outline (never held out
   like arms), the tail's feathers rising behind the back, the legs leaving the body close together with short shanks */
const chickenF = s => { const m = henMats(s);
  fan(s, 32, 40, 13, -24, -12, 3, 1.8, i => (i % 2 ? m.tailD : m.tail)); fan(s, 32, 40, 13, 12, 24, 3, 1.8, i => (i % 2 ? m.tail : m.tailD));
  tube(s, [[29, 52], [28.8, 58]], 1.3, 1.1, m.leg); tube(s, [[35, 52], [35.2, 58]], 1.3, 1.1, m.leg); grain(s, m.leg, (x, y) => (y % 2 ? 1 : null));
  toesF(s, m.leg, 28.8, -1); toesF(s, m.leg, 35.2, 1);
  s.ell(32, 42.6, 12, 11.8, m.body); tube(s, [[32, 32], [32, 22]], 6.2, 5.4, m.body); soft(s, m.body, 29.6, 34, 14, 20);
  s.ell(22.8, 43, 2.8, 7.6, m.wing); s.ell(41.2, 43, 2.8, 7.6, m.wing); relight(s, m.wing, 27, 35, 17, 15, { max: 3 });
  scallops(s, m.wing, m.edge, 2, [18, 36, 46, 51], 3.6, 3, 1.2, .38); contact(s, m.body, m.wing, 2);
  fur(s, m.body, 1, [22, 26, 42, 36], .6, 4);
  s.ell(32, 19.5, 6.6, 6.4, m.body); soft(s, m.body, 30, 18, 8, 9, { min: 2 });
  for (const [x, r] of [[28.6, 2], [31.6, 2.4], [34.8, 2.1]]) s.ell(x, 12.6, r, 2.6, m.comb); s.ell(32, 14.4, 4.2, 1.6, m.comb);
  s.poly([[29.6, 21], [34.4, 21], [32, 25.2]], m.beak); s.edges(m.beak);
  s.ell(30.6, 26.6, 1.5, 2.2, m.comb); s.ell(33.4, 26.6, 1.5, 2.2, m.comb);
  s.outline();
  eye(s, 28, 19.4, { rx: .8, ry: 1, iris: '#d87a20' }); eye(s, 36, 19.4, { rx: .8, ry: 1, iris: '#d87a20' }); fe(s, 32, 22.2, .9, .35, '#fff0b0'); };
const chickenS = s => { const m = henMats(s);
  fan(s, 17, 38, 15, -78, -18, 5, 2.8, i => (i % 2 ? m.tailD : m.tail));
  tube(s, [[30, 50], [29.6, 58]], 1.3, 1.1, m.leg); tube(s, [[36, 50], [37, 58]], 1.3, 1.1, m.leg); grain(s, m.leg, (x, y) => (y % 2 ? 1 : null));
  toesS(s, m.leg, 29.6); toesS(s, m.leg, 37);
  s.ell(30, 41, 14.5, 10.5, m.body); s.ell(39, 40, 8, 8.6, m.body); tube(s, [[39, 35], [43, 24]], 6, 5.2, m.body); soft(s, m.body, 30, 33, 18, 16);
  s.ell(45, 18.6, 6, 5.8, m.body); relight(s, m.body, 43, 16, 8, 8, { min: 2 });
  fur(s, m.body, 1, [36, 24, 48, 36], .7, 6);
  slab(s, [[17, 38], [27, 34.4], [37, 37], [38, 43], [31, 48], [20, 45]], m.wing); relight(s, m.wing, 26, 35, 14, 12, { max: 3 });
  scallops(s, m.wing, m.edge, 1, [17, 35, 38, 48], 3.6, 3, 1.2, .4); contact(s, m.body, m.wing, 1);
  for (const [x, y, r] of [[41, 12.4, 2], [44, 11.4, 2.3], [47.2, 11.8, 2.1], [49.6, 13.4, 1.6]]) s.ell(x, y, r, r * 1.15, m.comb); s.ell(45, 13.8, 5, 1.6, m.comb);
  s.poly([[50, 17], [55.4, 18.8], [50.2, 21]], m.beak); s.edges(m.beak);
  s.ell(49.4, 23.6, 1.6, 2.4, m.comb);
  s.outline();
  eye(s, 47, 17.6, { rx: .8, ry: 1, iris: '#d87a20' }); stroke(s, 50.6, 19, 54, 19.2, '#b07818', .3); };

/* =============================== WOOD PIGEON (rock_dove) =============================== */
/* a plump grey wood pigeon: a small head on a thick neck with a green-sheened nape and a white collar patch, a mauve
   breast, grey wings with a white bar and slate primaries, a long tail with a dark band, short coral legs */
const pigMats = s => mats(s, { body: ['#9aa2b4', { lo: .36 }], head: '#8a92a8', breast: ['#b4909c', { hi: .3 }], neck: ['#5a8a7a', { hi: .4, gl: .7 }], patch: '#f2eee6', wing: '#8890a2',
  prim: '#4a5262', tail: '#848c9e', tailD: '#3a404e', beak: '#d89a8a', cere: '#f0e8e0', leg: '#d06a62' });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md rock_dove): a plump body about 1.4 x as long as deep, tilted
   up about 20 degrees, the whole bird about 1.6 x as long as it stands; a small head on a short thick neck; the tail
   level behind, over a third of the length; very short legs (the visible leg about a tenth of the height) with the toes
   on one level; the white neck patch and the white bar across the folded wing. The front matches it: a broad mauve
   breast about 60% of the height across, the folded wings flat on the flanks, the small head on top, the feet close */
const pigeonF = s => { const m = pigMats(s);
  tube(s, [[30, 54], [29.8, 58]], 1.1, 1, m.leg); tube(s, [[34, 54], [34.2, 58]], 1.1, 1, m.leg); toesF(s, m.leg, 29.8, -1); toesF(s, m.leg, 34.2, 1);
  s.ell(32, 47.2, 9.4, 8.2, m.body); soft(s, m.body, 30, 43, 11, 11);
  s.ell(24.6, 47.6, 2.4, 6.8, m.wing); s.ell(39.4, 47.6, 2.4, 6.8, m.wing); relight(s, m.wing, 29, 42, 13, 12, { max: 3 });
  paint(s, m.wing, m.prim, 1, (x, y) => y > 51.4, [20, 44, 44, 56]); paint(s, m.wing, m.patch, 3, (x, y) => Math.abs(y - 44.4) < .7, [20, 43, 44, 46]); contact(s, m.body, m.wing, 1);
  s.ell(32, 45.4, 6.4, 6.6, m.breast); relight(s, m.breast, 30.4, 42.6, 7, 7); contact(s, m.breast, m.body, 2);
  tube(s, [[32, 40.4], [32, 35.4]], 4.4, 3.8, m.neck); cyl(s, m.neck, 34, 41); s.ell(28.4, 39.2, 1.5, 1.2, m.patch, { flat: 3 }); s.ell(35.6, 39.2, 1.5, 1.2, m.patch, { flat: 3 });
  s.ell(32, 32.6, 3.8, 3.6, m.head); soft(s, m.head, 30.6, 31.4, 4.6, 5);
  s.ell(32, 35, 1, 1.3, m.beak); s.ell(32, 33.8, 1, .6, m.cere, { flat: 3 });
  s.outline();
  eye(s, 29.4, 32, { rx: .6, ry: .7, iris: '#e0c050' }); eye(s, 34.6, 32, { rx: .6, ry: .7, iris: '#e0c050' }); };
const pigeonS = s => { const m = pigMats(s);
  /* the tail, level behind, its dark band at the end */
  s.poly([[23, 44.6], [12, 46], [2.6, 47], [2.2, 49.6], [12, 50], [23, 50.4]], m.tail); s.edges(m.tail); band(s, m.tail, m.tailD, 1, 23, 47.4, 15.4, 20);
  /* very short legs under the middle of the body */
  tube(s, [[33.6, 54.6], [33.4, 58]], 1.1, 1, m.leg); tube(s, [[37, 54.4], [37.2, 58]], 1.1, 1, m.leg); toesS(s, m.leg, 33.4, 3); toesS(s, m.leg, 37.2, 3);
  /* the body tilted up toward the breast, the breast the deepest point */
  s.ell(30, 49, 11.4, 6.2, m.body); s.ell(39.4, 46.6, 6.4, 7.6, m.breast); soft(s, m.body, 28, 45, 13, 9); relight(s, m.breast, 38, 43, 7, 8); contact(s, m.breast, m.body, 1);
  /* the short thick neck with its green sheen and white patch, the small head */
  tube(s, [[40, 41.4], [42.6, 36]], 4.4, 3.8, m.neck); s.ell(40.6, 38.4, 2, 1.4, m.patch, { flat: 3 });
  s.ell(44, 32.8, 3.8, 3.6, m.head); soft(s, m.head, 42.8, 31.6, 4.6, 4.6);
  /* the folded wing along the flank, the primaries over the tail, the white bar near its bend */
  slab(s, [[21, 46], [28, 43], [39, 43], [38.6, 48.6], [30, 52], [21, 49.6]], m.wing); relight(s, m.wing, 28, 43, 12, 9, { max: 3 });
  paint(s, m.wing, m.patch, 3, (x, y) => Math.abs(x - 35.4 + (y - 43) * .3) < .8, [21, 42, 40, 53]);
  paint(s, m.wing, m.prim, 1, (x, y) => x < 27 && y > 44.6, [19, 42, 28, 53]); contact(s, m.body, m.wing, 1);
  s.poly([[47.4, 32], [50.4, 33.1], [47.6, 34.2]], m.beak); s.ell(48, 32.3, .9, .6, m.cere, { flat: 3 });
  s.outline();
  eye(s, 45, 32, { rx: .6, ry: .7, iris: '#e0c050' }); };

/* =============================== MALLARD =============================== */
/* a mallard drake: a glossy green head, a flat yellow bill with a dark nail, a white collar, a chestnut breast, pale grey
   flanks under a brown back, the blue speculum edged in white, a black tail with the curled feather, orange webbed feet */
const malMats = s => mats(s, { head: ['#2a6a4a', { hi: .42, gl: .72 }], ring: '#f2f0e8', breast: ['#7a3a2a', { hi: .3 }], flank: ['#c8c8c4', { lo: .32 }], back: '#7a6a58', wing: '#8a7c6a',
  spec: ['#3a4ab8', { hi: .45, gl: .75 }], tail: '#2a2a30', tailW: '#e8e4dc', bill: ['#e8c838', { hi: .3 }], leg: '#f08a30' });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md mallard): a level boat-shaped body about 1.7 x as long as
   deep, very short legs at mid-belly (the visible leg about a tenth of the height), a short neck at rest, the head with
   its bill about a quarter of the body's length, the tail short and pointed with the curled feathers. The front
   matches it: a wide low body about 60% of the height across, the folded wings flat on the flanks, the chestnut
   breast, the short neck and the head on top with its flat bill, the webbed feet well apart */
const mallardF = s => { const m = malMats(s);
  tube(s, [[28, 55], [27.8, 57.6]], 1.1, 1, m.leg); tube(s, [[36, 55], [36.2, 57.6]], 1.1, 1, m.leg); webF(s, m.leg, 27.6); webF(s, m.leg, 36.4);
  s.ell(25, 43.6, 2.6, 2.2, m.tail); s.ell(39, 43.6, 2.6, 2.2, m.tail);
  s.ell(32, 49.4, 10.6, 6.6, m.flank); soft(s, m.flank, 30, 45, 12, 9);
  s.ell(23.8, 48.6, 2.6, 5, m.wing); s.ell(40.2, 48.6, 2.6, 5, m.wing); paint(s, m.wing, m.spec, 3, (x, y) => y > 50 && y < 52.4, [18, 50, 46, 53]); relight(s, m.wing, 29, 44, 13, 10, { max: 3 }); contact(s, m.flank, m.wing, 1);
  s.ell(32, 46.4, 7, 5.6, m.breast); relight(s, m.breast, 30.4, 44, 7.4, 6.4); contact(s, m.breast, m.flank, 1);
  tube(s, [[32, 41.6], [32, 37]], 3.6, 3.4, m.head); s.ell(32, 40.6, 3.8, 1, m.ring, { flat: 3 });
  s.ell(32, 32.6, 4.2, 4, m.head); soft(s, m.head, 30.6, 31, 5, 5);
  s.ell(32, 35.8, 2.2, 1.8, m.bill); s.ell(32, 37.2, 1, .55, m.tail, { flat: 2 });
  s.outline();
  eye(s, 29.2, 32, { rx: .6, ry: .7 }); eye(s, 34.8, 32, { rx: .6, ry: .7 }); fe(s, 31.2, 35, .4, .3, '#7a5a18'); fe(s, 32.8, 35, .4, .3, '#7a5a18'); };
const mallardS = s => { const m = malMats(s);
  /* very short legs at mid-belly, webbed feet */
  tube(s, [[30, 54.6], [30, 57.6]], 1.1, 1, m.leg); webS(s, m.leg, 30); tube(s, [[34.6, 54.6], [34.8, 57.6]], 1.1, 1, m.leg); webS(s, m.leg, 34.8);
  /* the short pointed tail and the curled feathers */
  s.poly([[17, 45.2], [10, 46.4], [11, 49.4], [18, 50.6]], m.tail); s.edges(m.tail); s.poly([[11, 46.8], [13, 44.6], [15, 45.2]], m.tail);
  tube(s, [[14.6, 45.4], [14.4, 43.6], [15.8, 43.2]], .6, .5, m.tail);
  /* the level boat of a body, the breast in front */
  s.ell(30, 49.6, 14.6, 5.6, m.flank); soft(s, m.flank, 28, 46, 15, 8);
  s.ell(41.6, 48.6, 5.6, 5.4, m.breast); relight(s, m.breast, 40, 46, 7, 7); contact(s, m.breast, m.flank, 1);
  /* the folded wing over the flank, the speculum edged in white, the brown back */
  slab(s, [[16, 46], [24, 43.6], [37, 44], [38, 47], [28, 50], [18, 49.6]], m.wing); relight(s, m.wing, 26, 43, 13, 7, { max: 3 });
  paint(s, m.wing, m.spec, 3, (x, y) => x > 19 && x < 25.4 && y > 45.6, [18, 44, 26, 51]); paint(s, m.wing, m.tailW, 3, (x, y) => (x > 25.4 && x < 26.4 || x > 18.2 && x < 19.2) && y > 45.6, [18, 44, 27, 51]);
  s.poly([[24, 43.8], [33, 42.4], [39, 43.6], [37.6, 45.4], [25.6, 45.4]], m.back); s.edges(m.back); contact(s, m.flank, m.wing, 1);
  s.ell(16.4, 50, 2.4, 1.4, m.tailW, { flat: 3 });
  /* the short neck at rest, the white ring, the green head and its flat bill */
  tube(s, [[41.6, 44], [43.6, 37.6]], 3.8, 3.4, m.head); s.ell(42.6, 41.4, 3.4, 1, m.ring, { flat: 3 });
  s.ell(45, 33.4, 4, 3.6, m.head); soft(s, m.head, 44, 31.6, 5, 5);
  s.poly([[48.2, 33], [52.4, 34.4], [54, 35.8], [52.4, 36.6], [48.2, 36]], m.bill); s.edges(m.bill); s.ell(53.4, 35.8, .8, .7, m.tail, { flat: 2 });
  s.outline();
  eye(s, 46.2, 32.6, { rx: .6, ry: .7 }); stroke(s, 48.6, 35, 52, 35.6, '#9a7a18', .25); };

/* =============================== GREYLAG GOOSE =============================== */
/* a big grey-brown goose: a long neck furrowed in lines, an orange bill with a pale nail, the back and wings barred
   with cream feather edges, a white stern and belly, pink legs and webbed feet */
const gooMats = s => mats(s, { body: ['#9a8e7e', { lo: .34 }], neck: '#8a7e6e', wing: '#7a6e60', edge: '#e2d8c4', belly: ['#e8e2d6', { lo: .3 }], tail: '#5e564c', bill: ['#f08a40', { hi: .3 }], nail: '#f4e8d0', leg: '#e89a90' });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md greylag_goose): a level boat-shaped body about 1.6-1.8 x as
   long as deep, the neck thick and carried up with a slight forward S (about a third of the bird's length, never a
   swan's), the head with its deep bill about a fifth of the body, the legs at mid-belly with the visible leg about
   15% of the height. The front matches it: the body about 45% of the height across, the folded wings flat on the
   flanks, the thick furrowed neck, the legs a third of the body's width apart on webbed feet */
const gooseF = s => { const m = gooMats(s);
  tube(s, [[28.4, 52], [28.2, 57.6]], 1.4, 1.2, m.leg); tube(s, [[35.6, 52], [35.8, 57.6]], 1.4, 1.2, m.leg); webF(s, m.leg, 28); webF(s, m.leg, 36);
  s.ell(32, 44.6, 10.6, 8.6, m.body); soft(s, m.body, 30, 40, 12, 11);
  s.ell(32, 49.6, 7.4, 4.4, m.belly); relight(s, m.belly, 30, 47, 8, 6);
  s.ell(23.4, 43.6, 2.8, 7, m.wing); s.ell(40.6, 43.6, 2.8, 7, m.wing); relight(s, m.wing, 28, 37, 15, 14, { max: 3 });
  scallops(s, m.wing, m.edge, 3, [19, 36, 45, 51], 3.6, 3, 1.2, .38); contact(s, m.body, m.wing, 1);
  tube(s, [[32, 38], [32, 31], [32, 26.4]], 4.6, 3.8, m.neck); cyl(s, m.neck, 25, 39); grain(s, m.neck, (x, y, l, fx, fy) => (fx > 30.2 && fx < 33.4 && fy > 28 && fy < 37 && ((Math.round(fy * 2) + Math.round(fx)) % 7 === 0) ? Math.max(1, l - 1) : null));
  s.ell(32, 23, 4.4, 4.2, m.neck); soft(s, m.neck, 31, 21.4, 5, 5.4, { min: 2 });
  s.ell(32, 27.2, 2, 2.8, m.bill); s.ell(32, 29.6, 1.1, .8, m.nail, { flat: 3 });
  s.outline();
  eye(s, 29.2, 22.4, { rx: .6, ry: .8 }); eye(s, 34.8, 22.4, { rx: .6, ry: .8 }); };
const gooseS = s => { const m = gooMats(s);
  tube(s, [[29, 51.6], [29, 57.6]], 1.4, 1.2, m.leg); webS(s, m.leg, 29); tube(s, [[34.4, 51.6], [34.6, 57.6]], 1.4, 1.2, m.leg); webS(s, m.leg, 34.6);
  s.poly([[14, 39.4], [5.4, 39.4], [4.6, 42.6], [13, 45.4]], m.tail); s.edges(m.tail);
  s.ell(27.6, 44.2, 15.4, 8.4, m.body); soft(s, m.body, 25.6, 39.6, 16, 11);
  s.poly([[12, 45.4], [21, 50.6], [34, 52.6], [41, 49.6], [39.6, 46.6], [25, 47.4]], m.belly); relight(s, m.belly, 26, 44, 16, 9); s.ell(12.4, 46.2, 3, 2, m.belly);
  slab(s, [[11, 41], [21, 37.4], [34, 37.8], [39, 42.4], [31, 47], [14, 46]], m.wing); relight(s, m.wing, 24, 37.6, 14, 9, { max: 3 });
  scallops(s, m.wing, m.edge, 3, [11, 36.6, 40, 48], 3.6, 3, 1.2, .38); contact(s, m.body, m.wing, 1);
  /* the neck: thick, up with a slight forward S, furrowed */
  tube(s, [[38.6, 41], [43.2, 35.6], [43.8, 31], [45.6, 27.6]], 4.8, 3.8, m.neck); grain(s, m.neck, (x, y, l, fx, fy) => (fy > 23 && fy < 38 && Math.round(fy + fx * .3) % 3 === 0 && fx > 42 ? 1 : null));
  s.ell(47.6, 22.2, 4.6, 3.8, m.neck); soft(s, m.neck, 46.4, 20.6, 5.4, 5, { min: 2 });
  s.poly([[51, 21], [55.8, 22.2], [57.8, 23.6], [55.6, 25], [51, 25]], m.bill); s.edges(m.bill); s.ell(57.2, 23.6, .9, .8, m.nail, { flat: 3 });
  s.outline();
  eye(s, 49, 21.4, { rx: .6, ry: .8 }); stroke(s, 51.4, 23.4, 55.6, 23.6, '#a85a28', .25); };

/* =============================== RED GROUSE =============================== */
/* a plump moorland grouse: rich red-brown finely barred in black, a scarlet comb over the eye, a short dark hooked
   beak, a dark tail, and legs feathered white to the toes */
const grsMats = s => mats(s, { body: ['#8a4a2a', { lo: .38 }], bar: '#5a2a18', wing: '#7a4428', tail: '#2e1c16', comb: ['#e0302a', { hi: .32 }], beak: '#2a2220', foot: ['#ece6da', { lo: .3 }], claw: '#5a4a40' });
const grouseF = s => { const m = grsMats(s);
  s.ell(28.4, 56.6, 3, 3, m.foot); s.ell(35.6, 56.6, 3, 3, m.foot); s.ell(28, 58.6, 3.2, 1.6, m.foot); s.ell(36, 58.6, 3.2, 1.6, m.foot);
  s.ell(32, 45, 13, 11.4, m.body); soft(s, m.body, 30, 40, 14, 14);
  s.ell(20.4, 45, 3.6, 7.4, m.wing); s.ell(43.6, 45, 3.6, 7.4, m.wing); relight(s, m.wing, 28, 38, 18, 14, { max: 3 }); contact(s, m.body, m.wing, 1);
  scallops(s, [m.body, m.wing], m.bar, 1, [14, 36, 50, 56], 3.4, 2.8, 1.2, .38);
  s.ell(32, 33.4, 6.6, 6, m.body); soft(s, m.body, 30, 30.8, 8, 8, { min: 2 });
  s.ell(28, 30, 2.2, 1.3, m.comb); s.ell(36, 30, 2.2, 1.3, m.comb);
  s.poly([[30.4, 34.4], [33.6, 34.4], [32, 37.6]], m.beak);
  s.outline();
  for (const x of [26, 28, 30, 34, 36, 38]) fe(s, x, 60, .45, .45, '#5a4a40');
  eye(s, 28.6, 32.4, { rx: .8, ry: .9 }); eye(s, 35.4, 32.4, { rx: .8, ry: .9 }); };
const grouseS = s => { const m = grsMats(s);
  s.poly([[18, 41], [9, 43], [10, 47], [18, 47]], m.tail); s.edges(m.tail);
  s.ell(32, 56, 3, 3, m.foot); s.ell(34, 58.6, 3.6, 1.6, m.foot); s.ell(26, 56, 2.6, 2.8, m.foot); s.ell(27.6, 58.6, 3.2, 1.5, m.foot);
  s.ell(30, 45, 14, 10, m.body); s.ell(40, 41, 7.4, 8, m.body); soft(s, m.body, 29, 39, 16, 13);
  slab(s, [[17, 41], [27, 37], [37, 39], [36, 47], [27, 50], [18, 47]], m.wing); relight(s, m.wing, 26, 38, 13, 11, { max: 3 }); contact(s, m.body, m.wing, 1);
  scallops(s, [m.body, m.wing], m.bar, 1, [10, 34, 50, 56], 3.4, 2.8, 1.2, .38);
  s.ell(44, 33.4, 6.4, 5.8, m.body); relight(s, m.body, 42, 31, 7, 7, { min: 2 });
  s.ell(44.6, 29.8, 3, 1.4, m.comb);
  s.poly([[49.6, 32.4], [53, 33.6], [50.6, 35.8]], m.beak);
  s.outline();
  for (const x of [36, 37.6, 30, 31.4]) fe(s, x, 60, .45, .45, '#5a4a40');
  eye(s, 46, 32.4, { rx: .8, ry: .9 }); };

/* =============================== CAPERCAILLIE =============================== */
/* the great wood grouse in display: a slate-black cock with a glossy green breast shield, a scarlet brow, an ivory hooked
   beak over a shaggy beard, brown wings with a white shoulder spot, the tail fanned up behind and spotted white */
const capMats = s => mats(s, { body: ['#3e4048', { lo: .42 }], fan: '#2e3036', fanD: '#24262c', breast: ['#2a5a48', { hi: .45, gl: .75 }], wing: '#6a5038', comb: ['#d82a2a', { hi: .32 }], beak: ['#ece2c4', { lo: .3 }], beard: '#26282e', leg: '#7a7880', shank: ['#4a4650', { lo: .4 }] });
const spots = (s, m, on, cx, cy, r) => paint(s, on, m, 4, (px, py) => { const a = Math.atan2(px - cx, cy - py), d = Math.hypot(px - cx, py - cy); return Math.abs(d - r) < .9 && Math.abs(((a * 180 / Math.PI) % 12 + 12) % 12 - 6) < 1.6; });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md capercaillie): short thick legs feathered to the toes (the
   visible leg 15-20% of the height) with bare grey toes, in place of the thin bare grey legs; in front the folded wings
   lie on the flanks and the fan behind is no wider than the bird needs */
const caperF = s => { const m = capMats(s);
  fan(s, 32, 44, 24, -66, 66, 11, 3.4, i => (i % 2 ? m.fanD : m.fan)); spots(s, m.beak, [m.fan, m.fanD], 32, 44, 21.6);
  toesF(s, m.leg, 28.4, -1); toesF(s, m.leg, 35.6, 1); s.ell(28.4, 55, 2.8, 3.8, m.shank); s.ell(35.6, 55, 2.8, 3.8, m.shank); relight(s, m.shank, 30, 52, 6, 6, { max: 3 });
  s.ell(32, 45, 12, 10.6, m.body); soft(s, m.body, 30, 40, 13, 13);
  s.ell(22.4, 44, 2.8, 7, m.wing); s.ell(41.6, 44, 2.8, 7, m.wing); relight(s, m.wing, 28, 38, 18, 14, { max: 3 }); s.ell(22.6, 38.8, 1.3, 1.1, m.beak, { flat: 4 }); s.ell(41.4, 38.8, 1.3, 1.1, m.beak, { flat: 4 });
  s.ell(32, 40, 7.6, 6.4, m.breast); relight(s, m.breast, 30, 37, 8, 7); contact(s, m.breast, m.body, 1);
  tube(s, [[32, 34], [32, 27]], 5.4, 4.8, m.body); s.ell(32, 23, 5.8, 5.6, m.body); soft(s, m.body, 30, 21, 7, 7, { min: 2 });
  for (const x of [28, 30, 32, 34, 36]) tube(s, [[x, 28], [x + (x - 32) * .2, 32.4]], 1, .5, m.beard);
  s.ell(27.6, 20.6, 2.2, 1.2, m.comb); s.ell(36.4, 20.6, 2.2, 1.2, m.comb);
  s.ell(32, 25.4, 2.4, 2.8, m.beak);
  s.outline();
  eye(s, 28, 22.4, { rx: .75, ry: .9 }); eye(s, 36, 22.4, { rx: .75, ry: .9 }); stroke(s, 32, 25, 32, 27.6, '#a89870', .3); };
const caperS = s => { const m = capMats(s);
  fan(s, 18, 42, 26, -64, -6, 9, 3.2, i => (i % 2 ? m.fanD : m.fan)); spots(s, m.beak, [m.fan, m.fanD], 18, 42, 23.4);
  toesS(s, m.leg, 31, 4.4); toesS(s, m.leg, 37.4, 4.4); tube(s, [[31.6, 50], [30.4, 54], [31, 57.4]], 2.8, 2, m.shank); tube(s, [[37.6, 50], [36.8, 54], [37.4, 57.4]], 2.8, 2, m.shank); relight(s, m.shank, 32, 50, 8, 8, { max: 3 });
  s.ell(30, 44, 13.6, 9.6, m.body); soft(s, m.body, 28, 39, 15, 12);
  s.ell(40, 40, 7.4, 8, m.breast); relight(s, m.breast, 39, 36, 8, 9); contact(s, m.breast, m.body, 1);
  slab(s, [[17, 41], [27, 36.6], [37, 39], [36, 47], [27, 50], [18, 47]], m.wing); relight(s, m.wing, 26, 38, 13, 11, { max: 3 }); s.ell(35, 39.6, 1.4, 1.2, m.beak, { flat: 4 }); contact(s, m.body, m.wing, 1);
  tube(s, [[40, 35], [43, 27]], 5.4, 4.8, m.body); s.ell(45, 22.6, 5.8, 5.2, m.body); soft(s, m.body, 43, 20, 7, 7, { min: 2 });
  for (const [x, y] of [[44, 27], [46, 28], [48, 28], [42, 27]]) tube(s, [[x, y], [x - .6, y + 4.6]], 1, .5, m.beard);
  s.ell(45.6, 19.4, 2.6, 1.2, m.comb);
  s.poly([[49.4, 20.4], [53.6, 21.6], [54.6, 24.4], [52, 24.6], [49.6, 24.8]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 46.6, 21.4, { rx: .75, ry: .9 }); stroke(s, 50, 23, 53.4, 23.4, '#8a7a58', .3); };

/* =============================== WILD TURKEY =============================== */
/* a gobbler in full display: a bronze body glinting in copper scallops, the tail fanned behind in rust bands with buff
   tips, drooped wings barred white, a bare blue head with the red snood over the beak and the wattle at the throat,
   and the black beard hanging from the breast */
const turMats = s => mats(s, { body: ['#5a4430', { hi: .36, gl: .66 }], scal: '#c08a4a', fan: '#7a5030', fanB: '#3a2418', tip: '#e2cca0', wing: '#6a5442', wbar: '#e8e0d0', head: ['#9ab8d8', { hi: .32 }], red: ['#d8302a', { hi: .32 }], beard: '#1e1814', beak: '#d8c8a0', leg: '#c88a7a' });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md turkey): long strong legs (the visible leg now about a
   fifth to a quarter of the height in strut, the body puffed over them), the beard hanging from the middle of the
   breast, the drooped wings' primaries reaching down toward the ground; the fan, the bare head, the snood and the
   wattle as before */
const turkeyF = s => { const m = turMats(s);
  fan(s, 32, 39, 28, -80, 80, 13, 3.4, i => (i % 2 ? m.fan : m.fanB)); band(s, [m.fan, m.fanB], m.fanB, 1, 32, 39, 18.5, 20.5); band(s, [m.fan, m.fanB], m.tip, 3, 32, 39, 24.6, 30);
  tube(s, [[28.4, 47], [28.6, 52], [27.8, 58]], 1.6, 1.3, m.leg); tube(s, [[35.6, 47], [35.4, 52], [36.2, 58]], 1.6, 1.3, m.leg); toesF(s, m.leg, 27.8, -1); toesF(s, m.leg, 36.2, 1);
  s.ell(32, 39, 12.6, 11, m.body); soft(s, m.body, 30, 34, 14, 13);
  s.ell(20.8, 45, 3.4, 9.4, m.wing); s.ell(43.2, 45, 3.4, 9.4, m.wing); relight(s, m.wing, 28, 37, 18, 16, { max: 3 }); bars(s, m.wing, m.wbar, 3, 0, 1, 3, .9, [16, 44, 48, 55]);
  scallops(s, m.body, m.scal, 3, [21, 29, 43, 48], 3.6, 3, 1.3, .4); contact(s, m.body, m.wing, 1);
  tube(s, [[32, 36], [32.4, 43]], 1.4, .7, m.beard);
  tube(s, [[32, 29], [32, 21]], 2.8, 2.4, m.head); s.ell(32, 17.4, 4.4, 4.6, m.head); relight(s, m.head, 31, 15, 5, 6); cyl(s, m.head, 22, 30);
  s.ell(30.4, 25, 2, 3.6, m.red); s.ell(33.6, 25.6, 2, 3.4, m.red);
  s.ell(32, 20.8, 1.3, 1.6, m.beak); tube(s, [[33, 18.6], [34, 22], [33.4, 24.6]], .9, .7, m.red);
  s.outline();
  eye(s, 29.4, 17, { rx: .7, ry: .85 }); eye(s, 34.6, 17, { rx: .7, ry: .85 }); };
const turkeyS = s => { const m = turMats(s);
  fan(s, 20, 37, 26, -70, 0, 10, 3.2, i => (i % 2 ? m.fan : m.fanB)); band(s, [m.fan, m.fanB], m.fanB, 1, 20, 37, 17, 19); band(s, [m.fan, m.fanB], m.tip, 3, 20, 37, 22.6, 28);
  /* the legs: the feathered drumstick down and back to the ankle, the long bare shank down and forward to the toes */
  tube(s, [[37.4, 45], [36.4, 51], [37.6, 58]], 1.6, 1.3, m.leg); tube(s, [[31.4, 45], [30, 51], [30.8, 58]], 1.7, 1.3, m.leg); toesS(s, m.leg, 30.8); toesS(s, m.leg, 37.6);
  s.ell(31, 38, 13.6, 10, m.body); s.ell(40, 35, 7.4, 8, m.body); soft(s, m.body, 29, 32, 15, 13);
  scallops(s, m.body, m.scal, 3, [20, 27, 47, 47], 3.6, 3, 1.3, .4);
  /* the drooped wing, its primaries reaching down toward the ground */
  s.poly([[19, 36], [29, 32.6], [38, 35], [36, 45], [31, 53.6], [25.4, 52.6], [20, 45]], m.wing); s.edges(m.wing); relight(s, m.wing, 26, 35, 13, 12, { max: 3 }); bars(s, m.wing, m.wbar, 3, .3, 1, 3, .9, [19, 42, 38, 54]); contact(s, m.body, m.wing, 1);
  /* the beard hanging from the middle of the breast */
  tube(s, [[44.6, 35.4], [45, 42.6]], 1.3, .6, m.beard);
  tube(s, [[42, 29], [45, 20], [46.4, 15]], 2.8, 2.2, m.head); s.ell(47.6, 12.6, 3.8, 3.8, m.head); relight(s, m.head, 46.6, 11, 5, 5);
  tube(s, [[47, 17], [47.6, 23], [46.4, 27]], 1.6, 1.2, m.red);
  s.poly([[50.6, 12.4], [53.6, 13.6], [50.8, 15]], m.beak); tube(s, [[50, 11], [52.4, 13.4], [52.6, 17.4]], .8, .7, m.red);
  s.outline();
  eye(s, 48.4, 11.8, { rx: .7, ry: .85 }); };

/* =============================== GREAT BUSTARD =============================== */
/* a tall heavy bustard on long legs: a pale grey head and neck with white whisker plumes swept back from the chin, a
   chestnut breast band, a buff back barred black, white underparts and wing panels, a short barred tail */
const busMats = s => mats(s, { head: ['#b8b8b4', { lo: .32 }], neck: '#a8a8a4', chest: ['#b06a3a', { hi: .3 }], back: ['#c09a5a', { lo: .36 }], bar: '#3a2a1a', belly: ['#ece8dc', { lo: .3 }], white: '#f4f2ea', beak: '#8a8478', leg: '#8a8068', whisk: '#f8f6f0' });
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md great_bustard): a huge deep body about 1.3 x as long as
   deep, the neck thick (nearly as wide as the head) and upright, a third of the height, the head small; long stout
   plain grey-brown legs, the visible leg about 35-40% of the height, on three forward toes (no hind toe); a short tail;
   the white whiskers swept back from the chin in both views. The front matches it: the broad white breast about 45%
   of the height across, the folded wings flat on the flanks, the neck head-wide, the legs a third of the body apart */
const toes3S = (s, m, x, L = 4) => { s.line(x, 59, x + L, 59.8, m, 2); s.line(x, 59, x + L * .7, 60.6, m, 2); s.line(x, 59, x + L * .45, 59.2, m, 2); };
const bustardF = s => { const m = busMats(s);
  tube(s, [[28.2, 39], [27.8, 48], [28, 58]], 2.4, 1.7, m.leg); tube(s, [[35.8, 39], [36.2, 48], [36, 58]], 2.4, 1.7, m.leg); cyl(s, m.leg, 39, 58); toesF(s, m.leg, 28, -1); toesF(s, m.leg, 36, 1);
  s.ell(32, 31.4, 11.4, 10, m.back); soft(s, m.back, 30, 27, 13, 12);
  s.ell(23.4, 31.6, 2.4, 7.6, m.back); s.ell(40.6, 31.6, 2.4, 7.6, m.back); scallops(s, m.back, m.bar, 1, [18, 22, 46, 40], 3.4, 2.8, 1.2, .4); paint(s, m.back, m.white, 3, (x, y) => y > 35 && (x < 25 || x > 39), [18, 33, 46, 41]);
  s.ell(32, 35, 7.6, 6.4, m.belly); relight(s, m.belly, 30, 32, 8, 8);
  s.ell(32, 25.4, 7.4, 3.4, m.chest); relight(s, m.chest, 30, 24, 8, 4);
  tube(s, [[32, 24], [32, 14]], 3.8, 3.6, m.neck); cyl(s, m.neck, 13, 25); s.ell(32, 10.6, 3.8, 3.6, m.head); soft(s, m.head, 31, 9.6, 4.6, 4.6);
  s.ell(32, 13.6, 1, 1.3, m.beak);
  s.outline();
  for (const d of [-1, 1]) { stroke(s, 32 + d * 1.6, 14.4, 32 + d * 7.4, 15.2, '#f8f6f0', .5); stroke(s, 32 + d * 1.8, 15.2, 32 + d * 6.8, 17.2, '#f8f6f0', .45); stroke(s, 32 + d * 1.4, 15.8, 32 + d * 5.2, 18.8, '#f8f6f0', .4); }
  eye(s, 29.6, 10.2, { rx: .6, ry: .75, iris: '#a85a20' }); eye(s, 34.4, 10.2, { rx: .6, ry: .75, iris: '#a85a20' }); };
const bustardS = s => { const m = busMats(s);
  s.poly([[19, 26.4], [6.4, 25.4], [4.4, 29.6], [18, 33]], m.back); bars(s, m.back, m.bar, 1, 1, .2, 2.8, .8, [3, 24, 20, 34]);
  /* the long stout legs: the drumstick down and back to the ankle, the plain shank down to three forward toes */
  tube(s, [[34, 38], [32.6, 47.4], [33.6, 57.8]], 2.3, 1.7, m.leg); tube(s, [[29.4, 38], [27.6, 47.6], [28.4, 57.8]], 2.5, 1.7, m.leg); cyl(s, m.leg, 39, 58);
  toes3S(s, m.leg, 28.4); toes3S(s, m.leg, 33.6);
  /* the huge deep body */
  s.ell(30, 30.4, 13.6, 9.6, m.back); s.ell(39, 29.6, 7, 9.4, m.back); soft(s, m.back, 28, 25, 16, 12);
  bars(s, m.back, m.bar, 1, .9, .45, 3.1, .75, [15, 20, 45, 40]);
  s.poly([[17, 33], [28, 40.2], [40, 39], [45, 33], [41, 32.4], [28, 35.4]], m.belly); relight(s, m.belly, 28, 33, 14, 8);
  paint(s, m.back, m.white, 3, (x, y) => y > 33 && x < 28, [15, 31, 30, 41]);
  s.ell(41.6, 26, 4.8, 4.8, m.chest); relight(s, m.chest, 40, 24, 6, 6);
  /* the thick upright neck and the small head */
  tube(s, [[41, 27], [43.6, 18], [45, 12.4]], 4.4, 3.8, m.neck); s.ell(46.4, 9.6, 3.6, 3.2, m.head); soft(s, m.head, 45.6, 8.4, 4.6, 4.6);
  s.poly([[49.6, 9.2], [53.4, 10.4], [49.6, 11.6]], m.beak); s.edges(m.beak);
  s.outline();
  /* the whiskers, swept back from the chin past the back of the neck */
  for (const [x, y, x2, y2] of [[48.4, 12, 38.4, 12.4], [48, 12.8, 38.8, 15], [47.6, 13.4, 40.2, 17.4]]) stroke(s, x, y, x2, y2, '#f8f6f0', .45);
  eye(s, 47.6, 9, { rx: .6, ry: .75, iris: '#a85a20' }); };

/* =============================== STORMCHICK =============================== */
/* a roc hatchling already the size of a goose: a ball of pale sky-blue down, a big head with wide eyes, a stub of a
   beak, a crest that forks like lightning, stubby wings, and feet far too big for it, crackling with small sparks */
const stcMats = s => mats(s, { down: ['#bfe0f4', { lo: .34 }], wing: '#9ac4e2', crest: ['#fff09a', { hi: .4, gl: .8 }], beak: ['#3e4250', { hi: .4 }], cere: '#f0b030', leg: '#f0b040', spark: '#fff8c0' });
const bolt = (s, m, pts, w) => { for (let i = 1; i < pts.length; i++) tube(s, [pts[i - 1], pts[i]], w, w * .8, m); };
/* true anatomy (12 Dec 2026, docs/anatomy/birds-reptiles.md stormchick): an eaglet's build, not a duckling's: the hooked
   raptor bill with its yellow cere, the head about 40% of the body's length on a downy pear of a body, thick legs (the
   visible leg about a quarter of the height) on feet already near an adult's size, stubby wings and a tuft of a tail;
   the storm crest and the sparks are its own. The front matches it: the pear about three quarters as wide as it is
   tall, the stubby wings on the flanks, the hooked bill pointing down under the cere, the big feet apart */
const stormF = s => { const m = stcMats(s);
  bolt(s, m.crest, [[31.4, 24], [29, 18.6], [32.6, 16.6], [30, 10.6]], 1.3); bolt(s, m.crest, [[33.4, 24], [36, 20], [34.4, 18], [37.6, 13.6]], 1);
  for (const d of [-1, 1]) { const x = 32 + d * 4.8; tube(s, [[x, 46], [x + d * .4, 52], [x, 57.6]], 2.4, 2, m.leg);
    tube(s, [[x, 58.4], [x - 4.6, 60]], 1.1, .9, m.leg); tube(s, [[x, 58.4], [x + 4.6, 60]], 1.1, .9, m.leg); tube(s, [[x, 58.4], [x, 60.6]], 1.1, .9, m.leg); }
  s.ell(32, 40.6, 12, 9.2, m.down); s.ell(32, 28.6, 5, 4.8, m.down); tube(s, [[32, 34.6], [32, 31]], 5.4, 4.8, m.down); soft(s, m.down, 29.6, 31, 13, 18);
  s.ell(21.4, 40.4, 2.6, 5.4, m.wing); s.ell(42.6, 40.4, 2.6, 5.4, m.wing); relight(s, m.wing, 27, 35, 14, 12, { max: 3 }); contact(s, m.down, m.wing, 1);
  fur(s, m.down, 1, [20, 30, 44, 50], .8, 11); fur(s, m.down, 4, [27, 24, 37, 32], .5, 5);
  s.ell(32, 29.8, 1.9, 1, m.cere, { flat: 3 }); s.poly([[30.6, 30.4], [33.4, 30.4], [32.8, 33.2], [32, 34.2], [31.2, 33.2]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 29.2, 28, { rx: 1.1, ry: 1.3, white: '#ffffff', iris: '#3a6aa8' }); eye(s, 34.8, 28, { rx: 1.1, ry: 1.3, white: '#ffffff', iris: '#3a6aa8' });
  for (const [x, y] of [[14, 22], [50, 18], [12, 34], [52, 32]]) { fe(s, x, y, .5, 1.4, '#fff8c0'); fe(s, x, y, 1.4, .5, '#fff8c0'); } };
const stormS = s => { const m = stcMats(s);
  bolt(s, m.crest, [[39.4, 24.4], [35, 19.6], [38.4, 17.4], [33, 11]], 1.3); bolt(s, m.crest, [[37.4, 25], [31.6, 22.4], [33.4, 19.6], [27.4, 16.6]], 1);
  /* thick legs, the drumstick down and back to the ankle, the shank forward, the big feet */
  for (const [x, c] of [[34.6, m.leg], [29.4, m.leg]]) { tube(s, [[x + 1, 46], [x - .8, 51.4], [x, 57.6]], 2.4, 2, c);
    tube(s, [[x, 58.4], [x + 6, 60]], 1.1, .9, c); tube(s, [[x, 58.4], [x + 4.4, 60.6]], 1, .8, c); tube(s, [[x, 58.4], [x - 3.4, 59.8]], 1, .8, c); }
  /* the tuft of a tail, the downy pear of a body, the head on a short thick neck */
  s.ell(17.8, 38.4, 3.4, 2.8, m.down);
  s.ell(30.4, 40.6, 12.4, 9, m.down); tube(s, [[37.4, 35], [39.6, 31]], 5.2, 4.6, m.down); s.ell(41, 28.4, 4.6, 4.4, m.down); soft(s, m.down, 30, 30, 16, 18);
  s.ell(28, 39.6, 6, 4.4, m.wing); relight(s, m.wing, 26, 37, 8, 6, { max: 3 }); contact(s, m.down, m.wing, 1);
  fur(s, m.down, 1, [16, 30, 44, 50], .8, 11); fur(s, m.down, 4, [34, 24, 45, 33], .5, 5);
  /* the hooked raptor bill under its yellow cere */
  s.ell(45.6, 28, 1.3, 1.5, m.cere, { flat: 3 }); s.poly([[45.8, 26.8], [48.4, 27.2], [49.8, 29], [49.2, 31.2], [48.4, 29.8], [45.8, 30]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 42.6, 27, { rx: 1.1, ry: 1.3, white: '#ffffff', iris: '#3a6aa8', look: .3 });
  for (const [x, y] of [[12, 26], [52, 16], [10, 50], [54, 40]]) { fe(s, x, y, .5, 1.4, '#fff8c0'); fe(s, x, y, 1.4, .5, '#fff8c0'); } };


/* =============================== RABBIT AND BROWN HARE =============================== */
/* a rabbit: grey-brown, round and crouched, ears shorter than a hare's with pink insides, a white scut, a pale belly;
   the brown hare: tawny and long-limbed, longer ears with black tips, amber eyes, long hind feet, a black-topped tail */
const lagMats = (s, hare) => mats(s, hare
  ? { fur: ['#a8784a', { lo: .38 }], head: ['#a8784a', { lo: .38 }], leg: ['#a8784a', { lo: .38 }], furD: '#7a5636', belly: ['#e8dcc4', { lo: .3 }], ear: '#b0805a', inner: '#d8a898', tip: '#2a1e18', tail: '#f0ece4' }
  : { fur: ['#8a7c6c', { lo: .38 }], head: ['#8a7c6c', { lo: .38 }], leg: ['#8a7c6c', { lo: .38 }], furD: '#665a4e', belly: ['#e2d8c8', { lo: .3 }], ear: '#948676', inner: '#e0a8a8', tip: '#665a4e', tail: '#f6f2ec' });
/* true anatomy (12 Dec 2026, docs/anatomy/mammals.md rabbit, brown_hare): crouched, the body an egg about 1.6 x as long
   as it is tall (the hare's leaner, 1.8 x), the back rounded and highest over the haunches; the hind leg folded in a Z
   inside the haunch (the thigh forward, the shank back to the heel) with the long hind foot flat on the ground, a
   quarter of head and body long; the forelegs short (the hare's a little longer); the head about a quarter of head and
   body, carried up when alert, the eye high on its side; the ears about as long as the head (the hare's a little
   longer, black-tipped), standing about a quarter of the figure's height above it. The front matches it: the body
   widest at the haunches, the long hind feet pointing at us under them, the short forelegs close together under the
   chin, the eyes on the sides of the head; the scut hidden behind */
const LAG = hare => hare
  ? { back: 37.6, hx: 47.4, hy: 38.2, hr: 4.3, ear: 11.6, lean: 4.2, tail: 11.6, fore: 47.6, foot: [14.4, 30], belly: 55 }
  : { back: 39, hx: 44.2, hy: 40, hr: 4.3, ear: 9.8, lean: 3.4, tail: 13, fore: 52.4, foot: [16, 28.6], belly: 58.4 };
const lagF = hare => s => { const m = lagMats(s, hare), g = LAG(hare), hy = g.hy, iris = hare ? '#d89a30' : null, eT = hy - g.hr - g.ear * .86, hw = hare ? 7.4 : 8;
  /* the haunches, widest at the bottom, the long hind feet pointing at us under them */
  const bc = (g.back + g.belly) / 2, br = (g.belly - g.back) / 2;
  s.ell(32, bc, hw, br, m.fur); s.ell(32 - hw + 2.6, g.belly - 4.6, 4, 4.6, m.fur); s.ell(32 + hw - 2.6, g.belly - 4.6, 4, 4.6, m.fur); soft(s, m.fur, 29.6, g.back + 4, 10, 12);
  if (hare) for (const d of [-1, 1]) tube(s, [[32 + d * (hw - 2.4), g.belly - 2], [32 + d * (hw - 2.2), 57.6]], 1.6, 1.3, m.furD);
  fur(s, m.fur, 1, [21, g.back, 43, 58], .7, 3);
  for (const d of [-1, 1]) s.ell(32 + d * (hw - 2.2), 58.2, 2.6, 1.4, m.furD); contact(s, m.furD, m.fur, 1);
  /* the chest under the head and the short forelegs close together under the chin */
  s.ell(32, hy + 9.4, 3.8, 5.4, m.belly); relight(s, m.belly, 31, hy + 7, 4, 6);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 1.9, g.fore], [32 + d * 1.8, 57.4]], 1.4, 1.2, m.leg); s.ell(32 + d * 1.9, 58.1, 1.6, 1, m.leg); }
  cyl(s, m.leg, g.fore, 58); contact(s, m.leg, m.belly, 1); contact(s, m.leg, m.fur, 1);
  /* the ears, about a head long (the hare's longer, black-tipped), standing up from the crown */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 1.6, hy - g.hr + 1], [32 + d * 2.6, hy - g.hr - g.ear * .5], [32 + d * 2.8, eT]], 1.7, 1.2, m.ear); paint(s, m.ear, m.inner, 2, (x, y) => Math.abs(x - (32 + d * 2.5)) < .7 && y > eT + 1.6 && y < hy - g.hr - .4);
    if (hare) paint(s, m.ear, m.tip, 1, (x, y) => y < eT + 2.2); }
  /* the head over the chest, in the fur's colour as its own part so it casts onto the body below it */
  s.ell(32, hy, g.hr + .6, g.hr, m.head); soft(s, m.head, 30.8, hy - 1.6, 5.4, 5.4, { min: 2 }); contact(s, m.head, m.fur, 1);
  s.ell(30.6, hy + 2.4, 1.8, 1.5, m.belly); s.ell(33.4, hy + 2.4, 1.8, 1.5, m.belly);
  s.outline();
  /* the eyes high on the sides of the head */
  eye(s, 28.6, hy - .8, { rx: .75, ry: .95, iris }); eye(s, 35.4, hy - .8, { rx: .75, ry: .95, iris });
  fe(s, 32, hy + 1.2, .8, .55, '#d08a8a'); stroke(s, 32, hy + 1.6, 32, hy + 2.6, '#5a4038', .22); stroke(s, 32, hy + 2.6, 31.2, hy + 3.1, '#5a4038', .22); stroke(s, 32, hy + 2.6, 32.8, hy + 3.1, '#5a4038', .22);
  for (const d of [-1, 1]) { stroke(s, 32 + d * 2.2, hy + 2, 32 + d * 6, hy + 1.2, '#ece4d8', .2); stroke(s, 32 + d * 2.2, hy + 2.8, 32 + d * 5.8, hy + 3.6, '#ece4d8', .2); }
  for (const x of [30.8, 33.2]) fe(s, x, 58.9, .3, .3, '#4a3a30'); };
const lagS = hare => s => { const m = lagMats(s, hare), g = LAG(hare), hx = g.hx, hy = g.hy, [h0, h1] = g.foot;
  /* the scut (the hare's black on top, white below) */
  s.ell(g.tail, 46.4, 2.4, 2.3, m.tail); if (hare) s.ell(g.tail + .2, 45, 2, 1.2, m.tip);
  /* the far hind foot and far forefoot, in shadow */
  s.ell((h0 + h1) / 2 + 2.6, 58.4, (h1 - h0) / 2, 1.1, m.furD); tube(s, [[hx - 5.4, g.fore], [hx - 4.4, 57.6]], 1.3, 1.1, m.furD);
  /* the body: an egg, the back rounded and highest over the haunch, falling to the shoulders */
  const bc = (g.back + g.belly) / 2 + .8;
  s.ell(28.4, bc, hare ? 15 : 13.2, g.belly - bc, m.fur); s.ell(22, bc - 1.2, hare ? 8.4 : 9.4, bc - 1.2 - g.back, m.fur);
  s.ell(hx - 6.2, hy + 7.4, hare ? 4.8 : 5.4, hare ? 5.6 : 6.4, m.fur); soft(s, m.fur, 24, g.back + 4, 16, 12);
  s.ell(hx - 3.6, hy + 7.6, 2.4, 3.6, m.belly); relight(s, m.belly, hx - 4.6, hy + 6, 3, 4);
  /* the haunch: the thigh forward to the knee and the shank back to the heel inside it, the long hind foot flat */
  tube(s, [[21, bc - 1], [27, bc + 4.6], [h0 + 1.6, 56.6]], 5, 2, m.leg);
  s.poly([[h0, 56.4], [h1 - 2, 56.8], [h1 + .4, 57.8], [h1, 59.2], [h0, 59.2]], m.leg); relight(s, m.leg, 24, g.back + 4, 16, 12); contact(s, m.leg, m.fur, 1);
  /* the short foreleg under the chest */
  tube(s, [[hx - 2.4, g.fore], [hx - 2, 55], [hx - 1.2, 57.6]], 1.6, 1.2, m.leg); s.ell(hx - .2, 58.2, 2, 1, m.leg);
  fur(s, m.fur, 1, [12, g.back, 42, 56], .7, 3);
  /* the ears, about a head long (the hare's longer), laid back from the crown; the far one behind */
  const eB = [hx - 2.4, hy - g.hr + 1], eM = [hx - 2.4 - g.lean * .45, hy - g.hr - g.ear * .5], eT = [hx - 2.4 - g.lean, hy - g.hr - g.ear * .86];
  tube(s, [[eB[0] - 1.4, eB[1] + .4], [eM[0] - 1.6, eM[1] + .4], [eT[0] - 1.4, eT[1] + .8]], 1.7, 1.2, m.furD); if (hare) paint(s, m.furD, m.tip, 1, (x, y) => y < eT[1] + 2.8, [eT[0] - 5, eT[1] - 2, eT[0] + 2, eT[1] + 4]);
  tube(s, [eB, eM, eT], 1.8, 1.2, m.ear); paint(s, m.ear, m.inner, 2, (x, y) => y > eT[1] + 2 && y < eB[1] - 1 && Math.abs(x - (eB[0] + (eT[0] - eB[0]) * (eB[1] - y) / (eB[1] - eT[1]))) < .7);
  if (hare) paint(s, m.ear, m.tip, 1, (x, y) => y < eT[1] + 2.4);
  /* the head, carried up, the eye high on its side; the muzzle with its split lip */
  s.ell(hx, hy, g.hr, g.hr * .92, m.head); s.ell(hx + 3.8, hy + 1.6, 2.6, 2.3, m.head); soft(s, m.head, hx - 1, hy - 1.6, 5.6, 5, { min: 2 }); s.ell(hx + 4, hy + 3, 1.8, 1.2, m.belly);
  contact(s, m.head, m.fur, 1);
  s.outline();
  eye(s, hx + .6, hy - 1, { rx: .8, ry: 1, iris: hare ? '#d89a30' : null, look: .2 });
  fe(s, hx + 6.2, hy + 1.2, .55, .55, '#d08a8a'); stroke(s, hx + 4.4, hy + 2.6, hx + 8.6, hy + 1.6, '#ece4d8', .2); stroke(s, hx + 4.4, hy + 3.2, hx + 8.4, hy + 3.8, '#ece4d8', .2);
  for (const x of [h1 - .6, h1 - 1.8, hx]) fe(s, x, 59, .3, .3, '#4a3a30'); };

/* =============================== RED FOX =============================== */
/* a red fox: russet coat, white bib, cheeks and tail tip, black stockings and ear backs, a narrow black-nosed muzzle
   and amber eyes; standing, the brush streaming behind */
const foxMats = s => mats(s, { fur: ['#d0682a', { lo: .38 }], head: ['#d0682a', { lo: .38 }], tail: ['#d0682a', { lo: .38 }], leg: ['#c0602a', { lo: .38 }], furD: '#9a4a1e', white: ['#f4eee2', { lo: .2 }], mask: ['#f4eee2', { lo: .2 }], sock: '#2a1e1c', ear: '#2a1e1c' });
/* true anatomy (12 Dec 2026, docs/anatomy/mammals.md red_fox): a long low fox, whole length with the brush about twice
   its height (head and body 1.7 x the shoulder height, the brush two thirds of that, carried low behind), a level
   topline, the chest half the shoulder height deep (the elbow at the brisket), slender digitigrade legs with the wrist
   at a fifth of the shoulder height and the hock at a quarter, the head about a quarter of head and body. The front
   matches it: the same height, a narrow chest about a fifth of the shoulder height across, the stockinged forelegs set
   close under the white bib, the hind feet just showing behind, the head a wide triangle under big ears; the brush is
   hidden behind */
const foxF = s => { const m = foxMats(s);
  /* the hind legs behind, in shadow, just showing under the belly */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 3.4, 47], [32 + d * 3.8, 53], [32 + d * 3.6, 57.6]], 1.6, 1.1, m.furD); s.ell(32 + d * 3.8, 58.2, 1.8, 1, m.sock); }
  /* the body behind the chest, foreshortened: the ribs and the haunches a little wider than the chest */
  s.ell(32, 43.6, 5.6, 5.6, m.fur); soft(s, m.fur, 30.6, 41, 7, 7);
  fur(s, m.fur, 1, [26, 38, 38, 49], .6, 3);
  /* the forelegs straight down, close together, black stockings below the elbow */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 2.2, 45], [32 + d * 2.1, 51], [32 + d * 2, 57.4]], 1.4, 1.1, m.leg); tube(s, [[32 + d * 2.1, 49.4], [32 + d * 2, 57.4]], 1.25, 1.1, m.sock); s.ell(32 + d * 2.1, 58.2, 1.7, 1, m.sock); }
  relight(s, m.sock, 30.6, 50, 5, 9, { max: 3 });
  /* the bib: white from the chin down the chest between the legs */
  s.poly([[28.8, 39], [35.2, 39], [34.4, 46], [32, 48.4], [29.6, 46]], m.white); soft(s, m.white, 31, 41, 4, 6, { min: 2 }); contact(s, m.sock, m.white, 1);
  /* the head: a wide triangle, the big ears set wide, black at the back */
  s.poly([[27, 35], [27.4, 29.6], [30.6, 33.4]], m.head); s.poly([[37, 35], [36.6, 29.6], [33.4, 33.4]], m.head);
  s.poly([[27.8, 33.8], [27.9, 31], [29.6, 33.2]], m.ear); s.poly([[36.2, 33.8], [36.1, 31], [34.4, 33.2]], m.ear);
  s.ell(32, 35.4, 4.6, 3.2, m.head);
  s.poly([[27.4, 35.6], [29.6, 37.4], [32, 39.6], [34.4, 37.4], [36.6, 35.6], [35.6, 38.8], [32, 40.6], [28.4, 38.8]], m.mask); soft(s, m.mask, 31, 37.4, 4.6, 3.6, { min: 2 });
  s.poly([[30.4, 36.4], [33.6, 36.4], [32, 39.8]], m.head); soft(s, m.head, 31, 33.6, 5.4, 4.6, { min: 2 }); contact(s, m.head, m.white, 1);
  s.outline();
  fe(s, 32, 39.4, .8, .55, INK); eye(s, 29.9, 35.4, { rx: .6, ry: .75, iris: '#e0a030' }); eye(s, 34.1, 35.4, { rx: .6, ry: .75, iris: '#e0a030' });
  for (const x of [29.6, 30.6, 33.4, 34.4]) fe(s, x, 58.8, .3, .3, '#140c0c'); };
const foxS = s => { const m = foxMats(s), F = 2.4; /* F: the forequarters' and head's place along the body */
  /* the far legs, in shadow: a hind leg and a foreleg a step apart from the near ones */
  tube(s, [[26, 45], [29, 48.6], [24.4, 53.4], [26, 57.6]], 2, 1, m.furD); s.ell(27, 58.2, 1.8, 1, m.sock);
  tube(s, [[44.6 + F, 44], [43.4 + F, 47.6], [44 + F, 53.6], [45.4 + F, 57.6]], 1.6, 1.1, m.sock); s.ell(46.2 + F, 58.2, 1.8, 1, m.sock);
  /* the brush: from the root at the back of the croup, thick and low, the tip white */
  tube(s, [[20.4, 40], [14, 42], [7.6, 44.6], [2, 46]], 2.4, 2.6, m.tail); tube(s, [[14, 42.2], [8, 44.6]], 3.2, 3.2, m.tail);
  paint(s, m.tail, m.white, 2, (x, y) => x < 4.8); relight(s, m.tail, 10, 41, 10, 5);
  /* the body: a level topline from the withers to the croup, the chest deep at the front, the flank tucked up to the
     thigh; the near thigh is the body's own fur, so the haunch reads as one form with it */
  s.ell(32 + F / 2, 42.6, 11.6 + F / 2, 4.8, m.fur); s.ell(23.6, 43, 4.8, 4.8, m.fur); s.ell(41.4 + F, 43, 4.6, 5, m.fur);
  tube(s, [[23.6, 43], [27, 48.2]], 3.6, 2.2, m.fur); soft(s, m.fur, 30, 39, 15, 8);
  s.poly([[36 + F, 46.8], [43 + F, 48], [45.6 + F, 45], [44 + F, 42], [38 + F, 44.4]], m.white);
  fur(s, m.fur, 1, [18, 37, 47 + F, 48], .6, 3);
  /* the near hind leg below the stifle: back and down to the hock, the metatarsus nearly upright to the paw */
  tube(s, [[27, 48.2], [21.8, 53.4], [23.2, 57.6]], 1.8, 1, m.leg); s.ell(24.2, 58.2, 1.9, 1, m.sock);
  /* the near foreleg: the shoulder back to the elbow, the forearm straight down to the wrist, the pastern forward */
  tube(s, [[42.6 + F, 42], [41 + F, 47.4], [41.6 + F, 54.2], [42.8 + F, 57.6]], 2, 1.1, m.leg); tube(s, [[41.1 + F, 48.6], [41.6 + F, 54.2], [42.8 + F, 57.6]], 1.3, 1.1, m.sock); s.ell(43.6 + F, 58.2, 1.9, 1, m.sock);
  contact(s, m.leg, m.fur, 1);
  /* the neck rising to the head, the head about a quarter of head and body, the muzzle half the head */
  tube(s, [[41.4 + F, 41], [46.6 + F, 36.6]], 4, 3.4, m.fur);
  s.poly([[45.8 + F, 33.4], [47 + F, 28.8], [49.8 + F, 32.6]], m.fur); s.poly([[46.6 + F, 32.6], [47.1 + F, 30], [48.8 + F, 32.4]], m.ear);
  s.ell(48.6 + F, 35, 3.8, 3.4, m.fur); s.poly([[50.4 + F, 33.2], [56.6 + F, 35.4], [56.4 + F, 36.8], [50.6 + F, 38.2]], m.fur); soft(s, m.fur, 47.4 + F, 33.4, 5, 4.4, { min: 2 });
  s.poly([[47.4 + F, 37.4], [51 + F, 38.2], [56.4 + F, 36.8], [53.6 + F, 38.6], [49.4 + F, 40.2], [45.6 + F, 41]], m.white);
  s.outline();
  fe(s, 56.6 + F, 35.8, .7, .6, INK); eye(s, 50.4 + F, 34.2, { rx: .6, ry: .75, iris: '#e0a030', look: .2 }); stroke(s, 52 + F, 37.7, 55.8 + F, 37, '#5a2a16', .25);
  for (const x of [24.8, 44.2 + F, 27.6, 46.6 + F]) fe(s, x, 58.8, .3, .3, '#140c0c'); };

/* =============================== LYNX =============================== */
/* a Eurasian lynx: long-legged and short-backed, grey-tawny with dark spots, a flared cheek ruff, tall ears tipped with
   black tufts, big furred paws and a short black-tipped bobtail */
const lynMats = s => mats(s, { fur: ['#b89a72', { lo: .36 }], leg: ['#b89a72', { lo: .36 }], furD: '#8a7050', spot: '#5a4430', white: ['#ece4d4', { lo: .3 }], ear: '#3a2a20' });
const lynxSpots = (s, m, box, seed) => paint(s, [m.fur, m.furD], m.spot, 1, (px, py) => { const gy = Math.round(py / 3.2), off = (gy % 2) * 1.8, gx = Math.round((px - off) / 3.6); return hash(gx + seed, gy * 7) < .45 && Math.hypot(px - gx * 3.6 - off, py - gy * 3.2) < .85; }, box);
/* true anatomy (12 Dec 2026, docs/anatomy/mammals.md lynx): head and body about 1.4 x the shoulder height, whole length
   about 1.3 x the height to the ear tufts; the hind legs longer than the forelegs so the croup stands above the withers
   and the back slopes forward; the chest 45% of the shoulder height deep; long digitigrade legs with the hock at 30% of
   the shoulder height, strongly angled at the stifle and hock; very large furred feet; a small head (about a fifth of
   head and body) in a flared ruff; tufts a third of the ear; a short black-tipped bobtail. The front matches it: a
   narrow chest, the long forelegs straight and close on big paws, the hind legs behind them, the ruff wider than the
   skull, the tufted ears; the bobtail hidden */
const lynxF = s => { const m = lynMats(s), hy = 32.6; /* hy: the head's height, carried at the withers as in profile */
  /* the hind legs behind, in shadow, a little wider than the forelegs */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4.6, 40], [32 + d * 5, 50], [32 + d * 4.8, 57.2]], 2.2, 1.8, m.furD); s.ell(32 + d * 5, 57.9, 2.6, 1.4, m.furD); }
  /* the body behind the chest, foreshortened, the croup rising behind the withers */
  s.ell(32, 37.6, 7, 7.2, m.fur); soft(s, m.fur, 30.4, 34, 8.4, 8.4);
  s.poly([[28.6, 37], [35.4, 37], [34.6, 44.6], [32, 45.6], [29.4, 44.6]], m.white); relight(s, m.white, 31, 39, 5, 7);
  /* the forelegs: long and straight, set close, on big furred paws */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 2.8, 40], [32 + d * 2.9, 50], [32 + d * 2.9, 57]], 2.1, 1.9, m.leg); s.ell(32 + d * 3.1, 57.9, 2.9, 1.6, m.leg); }
  cyl(s, m.leg, 40, 57); contact(s, m.leg, m.white, 1); contact(s, m.leg, m.fur, 1); contact(s, m.fur, m.furD, 1);
  lynxSpots(s, { fur: m.fur, furD: m.leg, spot: m.spot }, [22, 34, 42, 50], 3); lynxSpots(s, { fur: m.furD, furD: m.furD, spot: m.spot }, [22, 40, 42, 52], 6); fur(s, m.fur, 1, [24, 30, 40, 44], .5, 7);
  /* the head: tall ears with their black tufts, the flared ruff wider than the skull, a short muzzle */
  tube(s, [[28.6, hy - 2.6], [27.6, hy - 6.6]], 1.6, .9, m.fur); tube(s, [[35.4, hy - 2.6], [36.4, hy - 6.6]], 1.6, .9, m.fur); tube(s, [[27.6, hy - 6.4], [27.3, hy - 8.6]], .5, .35, m.ear); tube(s, [[36.4, hy - 6.4], [36.7, hy - 8.6]], .5, .35, m.ear);
  s.poly([[27.2, hy - .2], [25, hy + 4.4], [27.6, hy + 4.6], [29.4, hy + 6.6], [32, hy + 6.2], [34.6, hy + 6.6], [36.4, hy + 4.6], [39, hy + 4.4], [36.8, hy - .2]], m.white); relight(s, m.white, 30, hy + .6, 8, 6);
  s.ell(32, hy, 4.6, 4.2, m.fur); soft(s, m.fur, 30.6, hy - 1.6, 5.4, 5, { min: 2 });
  s.ell(32, hy + 3, 2.5, 1.8, m.white); s.outline();
  for (const d of [-1, 1]) { stroke(s, 32 + d * 4.2, hy + 2.4, 32 + d * 6, hy + 4.4, '#5a4430', .25); stroke(s, 32 + d * .8, hy - 3.4, 32 + d * 1.2, hy - 1.6, '#5a4430', .25); }
  fe(s, 32, hy + 2.2, .7, .5, '#7a4a3a'); stroke(s, 32, hy + 2.6, 32, hy + 3.6, INK, .25); stroke(s, 32, hy + 3.6, 31.2, hy + 4.1, INK, .25); stroke(s, 32, hy + 3.6, 32.8, hy + 4.1, INK, .25);
  eye(s, 30, hy - .2, { rx: .65, ry: .8, iris: '#c8a030' }); eye(s, 34, hy - .2, { rx: .65, ry: .8, iris: '#c8a030' }); };
const lynxS = s => { const m = lynMats(s), hy = 32.6;
  /* the far legs, in shadow */
  tube(s, [[20.6, 36], [25.6, 43], [18.6, 50.2], [20, 57.4]], 2.8, 1.8, m.furD); s.ell(21.2, 58, 2.8, 1.5, m.furD);
  tube(s, [[43.4, 37], [42.4, 43.4], [43.4, 53.8], [44.8, 57.4]], 2.2, 1.8, m.furD); s.ell(45.8, 58, 2.8, 1.5, m.furD);
  /* the bobtail, short and black-tipped, from the root under the croup */
  tube(s, [[15, 30.6], [11.4, 33], [9.2, 34.4]], 1.8, 1.4, m.fur); paint(s, m.fur, m.ear, 2, (x, y) => x < 10.8 && y > 32.4, [7, 31, 13, 37]);
  /* the body: the croup above the withers, the back sloping forward, the chest deep at the front */
  s.ell(29, 35.4, 12.6, 5.8, m.fur); s.ell(19, 34.6, 6, 6.4, m.fur); s.ell(40.4, 36.4, 5.6, 6.6, m.fur); soft(s, m.fur, 27, 31, 15, 8);
  s.poly([[25, 40.4], [38, 42.6], [44, 41.6], [45, 38], [40, 40.6], [27, 39]], m.white);
  /* the near hind leg: a heavy thigh in the body's fur to the stifle, the shank back to the hock high up, the long
     metatarsus nearly upright to the big paw */
  tube(s, [[19, 34.6], [23.6, 43]], 5, 3, m.fur);
  tube(s, [[23.6, 43], [16.4, 50.4], [17.6, 57.2]], 2.3, 1.9, m.leg); s.ell(18.8, 58, 3.2, 1.7, m.leg);
  /* the near foreleg: the shoulder back to the elbow at the brisket, the forearm straight to the wrist, the pastern */
  tube(s, [[41.6, 33.4], [39.6, 42.4], [40.4, 53.8], [41.6, 57.2]], 2.8, 2, m.leg); s.ell(42.8, 58, 3.2, 1.7, m.leg);
  relight(s, m.fur, 27, 31, 18, 12); relight(s, m.leg, 30, 40, 16, 14); contact(s, m.leg, m.fur, 1); contact(s, [m.fur, m.leg], m.furD, 1);
  lynxSpots(s, m, [12, 28, 46, 50], 5); fur(s, m.fur, 1, [12, 28, 46, 44], .45, 9);
  /* the neck and the small head carried at the withers, the ruff hanging below the cheek, a tall ear with its tuft */
  tube(s, [[41.6, 34.4], [46.6, hy + 1.4]], 4.2, 3.6, m.fur);
  tube(s, [[48.4, hy - 3.2], [48.8, hy - 7]], 1.6, .9, m.fur); tube(s, [[48.8, hy - 6.8], [48.7, hy - 9]], .5, .35, m.ear);
  s.poly([[46.4, hy - .6], [45.6, hy + 5.6], [48, hy + 6.4], [50.6, hy + 4.6], [52.4, hy + 3.4]], m.white);
  s.ell(49.6, hy, 3.8, 3.4, m.fur); s.ell(53, hy + 1.6, 2.2, 1.8, m.fur); soft(s, m.fur, 48.4, hy - 1.4, 5, 4.4, { min: 2 }); s.ell(53.4, hy + 2.8, 1.7, 1.1, m.white);
  paint(s, m.white, m.fur, 2, (x, y) => x > 49.6 && y < hy + 4, [45, hy - 2, 54, hy + 7]);
  s.outline();
  for (const y of [hy + 3.2, hy + 5]) stroke(s, 46.8, y, 48.6, y + .8, '#5a4430', .25);
  fe(s, 55, hy + 1.2, .6, .55, '#7a4a3a'); stroke(s, 53.4, hy + 3.2, 55, hy + 3, INK, .25);
  eye(s, 51.2, hy - .6, { rx: .65, ry: .8, iris: '#c8a030', look: .2 }); };

/* =============================== WOLVERINE =============================== */
/* a wolverine: low, broad and heavy-pawed, dark brown with a pale tan band from shoulder to rump and a pale brow band
   across a broad face, small round ears, a bushy tail, long pale claws */
const wvMats = s => mats(s, { fur: ['#4a3428', { lo: .42, hi: .3 }], furD: '#2e2018', band: ['#b08a5a', { lo: .34 }], face: '#6a5040' });
const CLAWW = '#e2d6c0';
/* true anatomy (12 Dec 2026, docs/anatomy/mammals.md wolverine): head and body twice the shoulder height and the whole
   length about 2.5 x the height; short powerful legs (the chest nearly 60% of the shoulder height deep); walking
   near-plantigrade, the heel down and the long-clawed foot flat; the topline arched, rising from the shoulders to its
   height over the hips and dropping to the bushy tail; a broad head about a fifth of head and body, a short muzzle,
   small round ears. The front matches it: broad and low (the body about 0.9 x the shoulder height across), the head
   low in front of the shoulders with the hips rising behind it, the short legs set wide on big clawed feet */
const wolverineF = s => { const m = wvMats(s);
  /* the hind legs and hips behind, wider than the shoulders, the hips the highest point */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 7.4, 50], [32 + d * 8.2, 54], [32 + d * 8.4, 57]], 2.6, 2.4, m.furD); s.ell(32 + d * 8.8, 57.9, 3, 1.5, m.furD); }
  s.ell(32, 43, 9.4, 5.8, m.fur); soft(s, m.fur, 30, 39, 11, 8);
  paint(s, m.fur, m.band, 2, (x, y) => Math.abs(y - 42.4 + (Math.abs(x - 32) - 6) * .2) < 1.2 && Math.abs(x - 32) > 5.6 && Math.abs(x - 32) < 9.4);
  /* the forelegs, short and set wide, on broad feet */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 5.4, 46], [32 + d * 5.8, 52], [32 + d * 6, 57]], 3, 2.6, m.fur); s.ell(32 + d * 6.2, 57.8, 3.6, 1.8, m.fur); }
  relight(s, m.fur, 30, 40, 14, 14); fur(s, m.fur, 1, [20, 36, 44, 56], .7, 3); contact(s, m.fur, m.furD, 1);
  /* the broad head, low in front, small round ears, the pale brow band and the dark mask */
  s.ell(27.6, 42.6, 1.8, 1.7, m.fur); s.ell(36.4, 42.6, 1.8, 1.7, m.fur);
  s.ell(32, 47, 4.8, 4.4, m.face); soft(s, m.face, 30.8, 45.4, 5.6, 5.4); paint(s, m.face, m.band, 3, (x, y) => y > 43.4 && y < 45 && Math.abs(x - 32) > 1.4);
  s.ell(32, 49.4, 2.6, 1.9, m.furD); contact(s, m.face, m.fur, 1); s.outline();
  for (const d of [-1, 1]) for (const k of [-1.6, -.5, .6, 1.7]) { const x = 32 + d * 6.2 + k; stroke(s, x, 58.8, x + d * .2, 60.2, CLAWW, .3); }
  fe(s, 32, 48.8, 1, .7, INK); stroke(s, 32, 49.6, 32, 50.6, '#1a1210', .25);
  eye(s, 29.8, 46.2, { rx: .55, ry: .65 }); eye(s, 34.2, 46.2, { rx: .55, ry: .65 }); };
const wolverineS = s => { const m = wvMats(s);
  /* the far legs, in shadow */
  tube(s, [[22, 44], [25, 50.4], [20.4, 57]], 3, 2.4, m.furD); s.ell(23.6, 58, 3.8, 1.5, m.furD);
  tube(s, [[43.6, 46], [42.6, 51], [44.4, 56.6]], 2.8, 2.4, m.furD); s.ell(46.6, 58, 3.4, 1.5, m.furD);
  /* the bushy tail, hanging from the root behind the hips */
  tube(s, [[13.4, 40.6], [8.4, 42.6], [4, 45], [1.2, 47.2]], 2.6, 2, m.furD); s.ell(8, 43.2, 3.6, 2.8, m.furD); relight(s, m.furD, 8, 41, 6, 6);
  /* the body: the back arched, highest over the hips, the shoulders lower, the chest deep */
  s.ell(29, 44.6, 15.4, 6.4, m.fur); s.ell(19.6, 43.4, 7.4, 5.8, m.fur); s.ell(40.6, 46, 6, 6.2, m.fur); soft(s, m.fur, 27, 39, 18, 10);
  /* the pale band from the shoulder along the flank, rising to meet over the rump above the tail */
  paint(s, m.fur, m.band, 2, (x, y) => Math.abs(y - (43.6 - Math.pow((40 - x) / 26, 1.4) * 6.4)) < 1.5 && x > 13 && x < 41.6);
  /* the near hind leg: the thigh in the body, the shank to the heel on the ground, the long foot flat */
  tube(s, [[20, 44], [24.2, 50.4], [19.4, 57.2]], 3.6, 2.6, m.fur); s.ell(22.6, 58, 4.4, 1.7, m.fur);
  /* the near foreleg: the elbow at the brisket, the forearm to the wrist, the forefoot flat */
  tube(s, [[42, 45], [40.4, 50.6], [42, 56.6]], 3.4, 2.6, m.fur); s.ell(44.6, 58, 3.8, 1.7, m.fur);
  relight(s, m.fur, 26, 38, 20, 14); fur(s, m.fur, 1, [10, 37, 46, 56], .7, 3); contact(s, m.fur, m.furD, 1);
  /* the broad head on a short neck, a short muzzle, a small round ear, the pale brow band over the dark face */
  s.ell(46.8, 42, 1.8, 1.7, m.fur);
  s.ell(49.6, 45.2, 4.2, 4, m.face); s.poly([[51.6, 42.4], [56.2, 45], [56, 47.6], [51, 49]], m.face); soft(s, m.face, 48.6, 43.4, 5, 5);
  paint(s, m.face, m.band, 3, (x, y) => Math.abs(y - (42.6 + (x - 46) * .12)) < 1 && x < 51.4);
  contact(s, m.face, m.fur, 1);
  s.outline();
  for (const x of [24.6, 26, 46.6, 48]) stroke(s, x, 58.6, x + 1.2, 59.8, CLAWW, .35);
  fe(s, 56.2, 45.8, .7, .65, INK); stroke(s, 52.4, 48, 55.4, 47.6, '#1a1210', .25);
  eye(s, 51.4, 44.2, { rx: .55, ry: .65, look: .2 }); };

/* =============================== BEAVER =============================== */
/* a beaver: a round brown body in dense fur, a blunt head with small ears and long orange incisors, small handed
   forepaws, big webbed hind feet, and the flat scaly paddle of a tail lying on the ground behind */
const bvMats = s => mats(s, { fur: ['#7a5234', { lo: .4 }], head: ['#7a5234', { lo: .4 }], furD: '#5a3a24', muz: '#a07a5a', tail: ['#3e3a3a', { lo: .3 }], teeth: '#f0a030', foot: '#3a2a22' });
const scales = (s, m) => grain(s, m, (x, y, l, fx, fy) => ((Math.round(fx * 1.4) + Math.round(fy * 1.4)) % 3 === 0 && l > 0 ? 1 : null));
/* true anatomy (12 Dec 2026, docs/anatomy/mammals.md beaver): on all fours about three times as long as it is high with
   the flat scaly paddle lying behind; the back strongly arched, highest over the hips; short legs, the forelimbs small
   with handed forefeet, the hind feet huge, webbed and flat (plantigrade, heels down); a blunt head about a fifth of
   head and body on a neck so short the head joins the body; eyes and small ears high on the head; orange incisors.
   The front matches it: pear-shaped, widest at the hips behind, the blunt head low in front, the small hands under the
   chin, the big webbed hind feet at either side; the paddle hidden behind */
const beaverF = s => { const m = bvMats(s);
  /* the big webbed hind feet, splayed at either side */
  for (const d of [-1, 1]) { s.ell(32 + d * 9.4, 58.2, 4.2, 1.5, m.foot); }
  /* the body behind the head: widest at the hips, the arched back the highest point */
  s.ell(32, 49.2, 9.6, 8.4, m.fur); soft(s, m.fur, 29.6, 44, 11, 10);
  fur(s, m.fur, 1, [22, 39, 42, 56], .7, 4);
  /* the small forelimbs and handed forefeet under the chin */
  for (const d of [-1, 1]) { tube(s, [[32 + d * 4.4, 53], [32 + d * 3.6, 57.2]], 1.5, 1.2, m.furD); s.ell(32 + d * 3.4, 58, 1.7, 1, m.foot); }
  /* the blunt head low in front, small ears and eyes high on it, the muzzle and the orange incisors */
  s.ell(27.8, 47.4, 1.4, 1.3, m.head); s.ell(36.2, 47.4, 1.4, 1.3, m.head);
  s.ell(32, 51, 5, 4.4, m.head); soft(s, m.head, 30.8, 49.4, 5.6, 5, { min: 2 }); contact(s, m.head, m.fur, 1);
  s.ell(32, 53.6, 3.2, 2.2, m.muz); relight(s, m.muz, 31.4, 53, 3.4, 2.6);
  s.rect(31, 55.4, 2, 2.4, m.teeth, { flat: 3 });
  s.outline();
  stroke(s, 32, 55.4, 32, 57.8, '#a86a18', .22); fe(s, 32, 52.6, 1.1, .7, INK);
  for (const d of [-1, 1]) for (const k of [-2.4, -.8, .8, 2.4]) fe(s, 32 + d * 9.4 + k, 59.2, .3, .3, '#1a1210');
  eye(s, 29.6, 49.6, { rx: .55, ry: .6 }); eye(s, 34.4, 49.6, { rx: .55, ry: .6 }); };
const beaverS = s => { const m = bvMats(s);
  /* the paddle lying flat behind on the ground, seen from the side: a thick scaly slab, its rounded tip a little up */
  s.poly([[19, 53.2], [10, 54.2], [3.4, 54.8], [1.4, 56.2], [2.6, 58.4], [11, 58.8], [19, 58.4]], m.tail); s.edges(m.tail); scales(s, m.tail);
  /* the far hind foot */
  s.ell(30.2, 58.4, 4.4, 1.1, m.foot);
  /* the body: the back arched, highest over the hips, falling to the shoulders and the head */
  s.ell(32.4, 49.6, 15.6, 8.4, m.fur); s.ell(25.6, 48.8, 8.6, 7.9, m.fur); s.ell(43, 51, 6.6, 6.6, m.fur); soft(s, m.fur, 28, 42, 18, 12);
  fur(s, m.fur, 1, [16, 39, 50, 57], .7, 4);
  /* the huge webbed hind foot flat on the ground, heel down, under the hip */
  s.poly([[20.4, 56.8], [26, 56.4], [33.6, 57.2], [34.2, 59], [20.6, 59.2]], m.foot); s.edges(m.foot);
  /* the small forelimb with its handed forefoot */
  tube(s, [[45.6, 52.4], [46, 55.6], [47.4, 57.4]], 1.7, 1.2, m.furD); s.ell(48.2, 58.2, 1.8, 1, m.foot); contact(s, m.furD, m.fur, 1);
  /* the blunt head on its short neck, a small ear and the eye high on it, the muzzle and the incisors */
  s.ell(50.2, 45.4, 1.4, 1.3, m.head);
  s.ell(52.6, 49.4, 4.6, 4.2, m.head); s.ell(57, 51.2, 3, 2.7, m.head); soft(s, m.head, 51.4, 47.6, 5.6, 5, { min: 2 }); contact(s, m.head, m.fur, 1);
  s.ell(57.4, 52.6, 2.4, 1.6, m.muz);
  s.rect(56.8, 53.8, 1.5, 2.4, m.teeth, { flat: 3 });
  s.outline();
  for (const x of [22.6, 25.2, 27.8, 30.4, 33]) fe(s, x, 59.4, .3, .3, '#1a1210');
  fe(s, 59.6, 50.6, .7, .65, INK); eye(s, 54, 47.8, { rx: .55, ry: .6 }); };

/* =============================== BEEHIVE (bees) =============================== */
/* a straw skep on a wooden stand: coiled straw bound with split-cane stitches, a dark arched entrance at its foot, a
   honey drip, and a few bees about it (striped, with pale wings) */
const hiveMats = s => mats(s, { straw: ['#d8a848', { lo: .38 }], wood: '#7a5a3a', woodD: '#5a4028', door: '#2a1a10', honey: ['#f0a020', { hi: .4, gl: .7 }], bee: '#f0c030', beeD: '#2a2018' });
const skep = (s, m, cx, door) => { s.ell(cx, 35, 14.4, 14.6, m.straw); s.poly([[cx - 14.4, 35], [cx + 14.4, 35], [cx + 15.6, 47], [cx - 15.6, 47]], m.straw); soft(s, m.straw, cx - 3, 28, 17, 20);
  grain(s, m.straw, (x, y, l, fx, fy) => { if (l === 0 || fy < 21) return null; const t = ((fy - 21) % 3.4) / 3.4; return Math.max(1, Math.min(4, l + (t < .3 ? 1 : t > .74 ? -1 : 0))); });
  paint(s, m.straw, m.wood, 2, (x, y) => { const row = Math.floor((y - 21) / 3.4); return y > 22 && row % 2 === 0 && ((x - cx + 1.2) % 9 + 9) % 9 < .7 && ((y - 21) % 3.4) > 1; });
  s.ell(cx + 1, 20.6, 2.2, 1.6, m.straw, { flat: 3 });
  if (door === 'front') s.ell(cx, 46, 3.2, 2.6, m.door, { flat: 1 }); else s.poly([[cx + 12, 47], [cx + 15.6, 43], [cx + 15.6, 47]], m.door);
  s.ell(cx + (door === 'front' ? 5 : 10), 45.6, 1, 1.8, m.honey); };
const bee = (s, m, x, y, flip = 1) => { s.ell(x, y, 1.9, 1.3, m.bee); paint(s, m.bee, m.beeD, 1, (px, py) => Math.abs(px - x + flip * .2) < .45 || Math.abs(px - x - flip * 1.1) < .4, [x - 2, y - 2, x + 2, y + 2]); };
const beeWings = (s, pts) => { for (const [x, y] of pts) { fe(s, x - .6, y - 1.6, .9, .7, '#f4f8ff'); fe(s, x + .6, y - 1.8, .9, .7, '#dfe8f4'); } };
const hiveF = s => { const m = hiveMats(s);
  tube(s, [[20, 49], [19.4, 58]], 1.6, 1.4, m.woodD); tube(s, [[44, 49], [44.6, 58]], 1.6, 1.4, m.woodD);
  s.rect(13, 47, 38, 3, m.wood); skep(s, m, 32, 'front');
  for (const [x, y, f] of [[10, 22, 1], [52, 16, -1], [49, 33, -1], [14, 38, 1], [40, 8, 1]]) bee(s, m, x, y, f);
  s.outline(); beeWings(s, [[10, 22], [52, 16], [49, 33], [14, 38], [40, 8]]); };
const hiveS = s => { const m = hiveMats(s);
  tube(s, [[27, 49], [26.6, 58]], 1.6, 1.4, m.woodD); tube(s, [[37, 49], [37.4, 58]], 1.6, 1.4, m.woodD);
  s.rect(15, 47, 32, 3, m.wood); skep(s, m, 29, 'side');
  for (const [x, y, f] of [[50, 40, -1], [55, 30, 1], [8, 26, 1], [46, 12, -1], [14, 44, 1]]) bee(s, m, x, y, f);
  s.outline(); beeWings(s, [[50, 40], [55, 30], [8, 26], [46, 12], [14, 44]]); };

/* =============================== THE SPRITES AND SHADES (companions that hover) =============================== */
/* a glow round a sprite: a few soft fixed motes in its colour (never outlined) */
const motes = (s, pts, c) => { for (const [x, y, r] of pts) fe(s, x, y, r || .7, r || .7, c); };
/* Toast, the harvest sprite: a plump golden teardrop with a toasted crust at its foot, two ears of wheat sprouting from
   its crown, rosy cheeks and a grin, little arms, and crumbs falling below */
const toastMats = s => mats(s, { glow: ['#ffd84a', { lo: .3, hi: .4 }], crust: '#c07a30', wheat: ['#e8c060', { lo: .34 }], stalk: '#b89838', arm: '#f0c040', cheek: '#f09a60', crumb: '#a8682a' });
const toastBody = (s, m, cx, cy, lean) => { s.ell(cx, cy + 6, 11, 11, m.glow); s.poly([[cx - 8.6, cy + 1], [cx + lean, cy - 12], [cx + 8.6, cy + 1]], m.glow); soft(s, m.glow, cx - 3, cy, 13, 16);
  paint(s, m.glow, m.crust, 2, (x, y) => y > cy + 12.6 - Math.abs(x - cx) * .12); };
const wheatEar = (s, m, x0, y0, x1, y1) => { tube(s, [[x0, y0], [x1, y1]], .7, .5, m.stalk); const n = 5; for (let i = 1; i <= n; i++) { const t = .35 + .65 * i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; s.ell(x - .9, y, 1.1, 1.5, m.wheat); s.ell(x + .9, y - .4, 1.1, 1.5, m.wheat); } };
const toastF = s => { const m = toastMats(s);
  wheatEar(s, m, 32, 22, 27, 6); wheatEar(s, m, 33, 22, 38, 7);
  toastBody(s, m, 32, 32, 0);
  tube(s, [[22, 40], [18.6, 44]], 1.4, 1.2, m.arm); tube(s, [[42, 40], [45.4, 44]], 1.4, 1.2, m.arm);
  for (const [x, y] of [[26, 52], [37, 54], [31, 57]]) s.ell(x, y, 1.1, .9, m.crumb);
  s.outline();
  eye(s, 28, 36, { rx: 1.1, ry: 1.5 }); eye(s, 36, 36, { rx: 1.1, ry: 1.5 }); fe(s, 25.4, 39.4, 1.4, .8, '#f09a60'); fe(s, 38.6, 39.4, 1.4, .8, '#f09a60');
  stroke(s, 30.2, 40, 32, 41.2, '#7a4018', .35); stroke(s, 32, 41.2, 33.8, 40, '#7a4018', .35);
  motes(s, [[14, 26], [50, 22], [12, 44, .5], [52, 40, .5]], '#fff0a0'); };
const toastS = s => { const m = toastMats(s);
  wheatEar(s, m, 29, 22, 22, 8); wheatEar(s, m, 30, 23, 28, 6);
  toastBody(s, m, 31, 32, -5);
  tube(s, [[38, 40], [43, 42]], 1.4, 1.2, m.arm);
  for (const [x, y] of [[24, 52], [29, 56], [20, 55]]) s.ell(x, y, 1.1, .9, m.crumb);
  s.outline();
  eye(s, 36.4, 35.6, { rx: 1.1, ry: 1.5, look: .3 }); fe(s, 38.6, 39, 1.3, .8, '#f09a60'); stroke(s, 37, 40.4, 39.6, 40.8, '#7a4018', .35);
  motes(s, [[12, 30], [48, 18], [10, 46, .5], [50, 34, .5]], '#fff0a0'); };

/* Cinder, the forge's fire sprite: a flame in three tongues round a white-hot heart, asleep with its eyes shut, a coal
   it carries like a pillow, and sparks it sneezes */
const cinMats = s => mats(s, { flame: ['#e8602a', { lo: .34, hi: .45, gl: .75 }], core: ['#ffd86a', { hi: .4, gl: .8 }], coal: ['#3a3236', { lo: .3 }], ember: '#f07a2a' });
const cinderBody = (s, m, cx, cy, sw) => { tube(s, [[cx - 6, cy - 1], [cx - 9 + sw, cy - 9], [cx - 8 + sw * 1.6, cy - 17]], 4.6, 1, m.flame); tube(s, [[cx + 6, cy - 1], [cx + 8 + sw, cy - 9], [cx + 6 + sw * 1.6, cy - 14]], 4.2, 1, m.flame);
  tube(s, [[cx, cy - 2], [cx + sw * .6, cy - 12], [cx + 2 + sw * 1.8, cy - 24]], 6, 1, m.flame); s.ell(cx, cy + 5, 11, 10.4, m.flame); soft(s, m.flame, cx - 3, cy - 4, 14, 20);
  s.ell(cx + 1, cy + 6, 6.4, 6, m.core); tube(s, [[cx + 1, cy + 2], [cx + 1 + sw * .4, cy - 6]], 3, 1, m.core); soft(s, m.core, cx - 1, cy + 3, 7, 8, { min: 2 }); };
const cinderF = s => { const m = cinMats(s);
  cinderBody(s, m, 32, 34, 0);
  s.ell(32, 51, 6, 3.4, m.coal); paint(s, m.coal, m.ember, 3, (x, y) => hash(Math.round(x * 2), Math.round(y * 2)) < .18, [26, 48, 38, 55]);
  s.outline();
  stroke(s, 26.6, 39.6, 29.4, 40.2, '#7a2a10', .45); stroke(s, 34.6, 40.2, 37.4, 39.6, '#7a2a10', .45); fe(s, 32, 43, .9, .6, '#7a2a10');
  motes(s, [[16, 20], [48, 14], [14, 36, .5], [51, 30, .5], [44, 6, .5]], '#ffe08a'); };
const cinderS = s => { const m = cinMats(s);
  cinderBody(s, m, 32, 34, -5);
  s.ell(33, 51, 6, 3.4, m.coal); paint(s, m.coal, m.ember, 3, (x, y) => hash(Math.round(x * 2), Math.round(y * 2)) < .18, [27, 48, 39, 55]);
  s.outline();
  stroke(s, 36.6, 40, 39.6, 40.4, '#7a2a10', .45); fe(s, 40.4, 43.2, .7, .5, '#7a2a10');
  motes(s, [[48, 30], [53, 24, .5], [12, 22], [18, 10, .5], [10, 40, .5]], '#ffe08a'); };

/* Bogwisp, the marsh light: a will-o'-the-wisp, a teardrop of pale green flame standing on a round glowing bulb, its tip
   flicking over in a curl with two small tongues licking up beside it, a white-hot heart above its face, a hazy halo of fen
   light round the lot, small round eyes and an "o" of a mouth, and a trail of fading lights drifting behind it over the
   marsh the way it came (lights, not a tail) */
const bogMats = s => mats(s, { wisp: ['#9ccc7e', { lo: .3, hi: .45, gl: .8 }], haze: ['#4e7a52', { lo: .4 }], tongue: ['#c8e88a', { lo: .3, hi: .4, gl: .8 }], heart: ['#eeffd8', { lo: .2 }] });
/* the flame: a bulb at (cx, cy), its tip reaching up h and leaning by lean (the side view leans it back), the halo
   drawn first a little larger in haze */
const bogFlame = (s, m, cx, cy, lean) => { const tip = [[cx + lean * .2, cy - 7], [cx + lean * .6 + 2.6, cy - 16], [cx + lean - .6, cy - 24], [cx + lean - 3.8, cy - 26.8]];
  s.ell(cx, cy + 1, 13, 12.6, m.haze, { flat: 2 }); tube(s, tip.slice(0, 3), 11, 3, m.haze, { flat: 2 });
  for (const d of [-1, 1]) tube(s, [[cx + d * 7, cy - 3], [cx + d * 9.6 + lean * .3, cy - 10], [cx + d * 8.4 + lean * .5, cy - 15]], 2.6, .6, m.tongue);
  s.ell(cx, cy + 1, 10.8, 10.4, m.wisp); tube(s, tip, 9.2, 1, m.wisp); soft(s, m.wisp, cx - 3, cy - 5, 12, 18); relight(s, m.tongue, cx - 4, cy - 9, 12, 8, { min: 2 });
  s.ell(cx - 1 + lean * .25, cy - 7.4, 3.6, 5, m.heart); relight(s, m.heart, cx - 2, cy - 8, 4, 5, { min: 2 }); };
/* the trail: lights drifting behind, each smaller and dimmer than the last, a bright one with a soft one round it */
const bogTrail = (s, pts) => pts.forEach(([x, y], i) => { const r = 1.5 - i * .22; fe(s, x, y, r + .7, r + .7, mix2('#4e7a52', '#9ccc7e', .5 - i * .06)); fe(s, x, y, r, r, mix2('#e8ff90', '#9ccc7e', i * .14)); });
const mix2 = (a, b, t) => A.mix(a, b, Math.max(0, Math.min(1, t)));
const bogF = s => { const m = bogMats(s);
  bogFlame(s, m, 32, 37, 0);
  s.outline();
  eye(s, 28.4, 37.4, { rx: 1.1, ry: 1.4, ink: '#1e3a22' }); eye(s, 35.6, 37.4, { rx: 1.1, ry: 1.4, ink: '#1e3a22' }); fe(s, 32, 42, 1, 1.1, '#1e3a22');
  bogTrail(s, [[44, 53], [49, 56.4], [53.6, 58], [57.4, 58.6]]);
  motes(s, [[10, 22], [54, 18], [9, 42, .6], [16, 54, .5]], '#e8ff90'); };
const bogS = s => { const m = bogMats(s);
  bogFlame(s, m, 38, 36, -7);
  s.outline();
  eye(s, 42.6, 36.4, { rx: 1.1, ry: 1.4, ink: '#1e3a22', look: .3 }); fe(s, 45.4, 40.8, .8, .9, '#1e3a22');
  bogTrail(s, [[24, 45], [18, 48.6], [13, 51], [8.6, 52.4]]);
  motes(s, [[56, 18], [57, 44, .6], [20, 22], [30, 56, .5]], '#e8ff90'); };

/* Bubbles, the brook nixie: a teacup-sized drop of brook water, glassy with a bright window, a curl of wave for hair,
   fin ears, a cheerful face, and bubbles rising round it */
const bubMats = s => mats(s, { water: ['#5ab0e0', { lo: .32, hi: .4, gl: .8 }], curl: ['#8ad0f0', { lo: .3 }], fin: '#3a88c0', cheek: '#ff9a7a' });
const ring = (s, x, y, r, c) => A.fineEach(s, x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py, X, Y) => { const d = Math.hypot(px - x, py - y); if (Math.abs(d - r) < Math.max(.4, .5 / (s.K || 1))) s.ff(X, Y, c); else if (d < r * .45 && px < x && py < y) s.ff(X, Y, '#ffffff'); });
const bubblesF = s => { const m = bubMats(s);
  s.poly([[20, 32], [13, 26], [17, 36]], m.fin); s.poly([[44, 32], [51, 26], [47, 36]], m.fin); s.edges(m.fin);
  tube(s, [[30, 24], [34, 16], [40, 15], [42, 19], [38, 20]], 3.4, 1.4, m.curl);
  s.ell(32, 37, 13, 12.4, m.water); soft(s, m.water, 28, 31, 14, 14);
  s.outline();
  eye(s, 27.6, 36, { rx: 1.3, ry: 1.7, ink: '#12324a' }); eye(s, 36.4, 36, { rx: 1.3, ry: 1.7, ink: '#12324a' }); fe(s, 24.6, 40, 1.4, .8, '#ff9a7a'); fe(s, 39.4, 40, 1.4, .8, '#ff9a7a');
  stroke(s, 30.2, 41, 32, 42.4, '#12324a', .35); stroke(s, 32, 42.4, 33.8, 41, '#12324a', .35);
  ring(s, 14, 18, 2.2, '#bfe8ff'); ring(s, 50, 12, 1.6, '#bfe8ff'); ring(s, 52, 42, 2, '#bfe8ff'); ring(s, 11, 46, 1.4, '#bfe8ff'); };
const bubblesS = s => { const m = bubMats(s);
  s.poly([[22, 40], [11, 34], [13, 44], [10, 50], [21, 46]], m.fin); s.edges(m.fin); s.poly([[34, 34], [28, 30], [31, 38]], m.fin);
  tube(s, [[34, 25], [30, 17], [24, 15], [21, 19], [25, 21]], 3.4, 1.4, m.curl);
  s.ell(34, 37, 12.4, 12, m.water); soft(s, m.water, 30, 31, 14, 14);
  s.poly([[36, 34], [29, 30], [33, 39]], m.fin); s.edges(m.fin);
  s.outline();
  eye(s, 41, 35.6, { rx: 1.3, ry: 1.7, ink: '#12324a', look: .3 }); fe(s, 43.6, 39.6, 1.3, .8, '#ff9a7a'); stroke(s, 41.6, 41.4, 44.6, 41, '#12324a', .35);
  ring(s, 52, 20, 2.2, '#bfe8ff'); ring(s, 56, 32, 1.4, '#bfe8ff'); ring(s, 14, 10, 1.8, '#bfe8ff'); ring(s, 48, 52, 1.4, '#bfe8ff'); };

/* Hollowling, the crowned shade: a small violet ghost in a paper crown, round-headed, its hem torn into points, two
   white glowing eyes and a little wavering mouth, stubby wisps for arms */
const holMats = s => mats(s, { shade: ['#9a7ae0', { lo: .34, hi: .38, gl: .7 }], hem: '#7a5ac0', paper: ['#ece2c4', { lo: .32 }], fold: '#b8a888' });
const crown = (s, m, cx, cy, w, tilt) => { const pts = [[cx - w, cy + 3], [cx - w, cy - 3], [cx - w * .5, cy], [cx, cy - 4], [cx + w * .5, cy], [cx + w, cy - 3], [cx + w, cy + 3]].map(([x, y]) => [x, y + (x - cx) * tilt]);
  s.poly(pts, m.paper); s.edges(m.paper); paint(s, m.paper, m.fold, 2, (x, y) => Math.abs(x - cx) < .4 || Math.abs(Math.abs(x - cx) - w * .5) < .35, [cx - w, cy - 5, cx + w, cy + 5]); };
const holF = s => { const m = holMats(s);
  s.poly([[21, 34], [43, 34], [46, 50], [42, 54], [39, 50], [35.6, 55], [32, 50], [28.4, 55], [25, 50], [22, 54], [18, 50]], m.shade);
  tube(s, [[21, 40], [15, 43]], 2, 1, m.shade); tube(s, [[43, 40], [49, 43]], 2, 1, m.shade);
  s.ell(32, 30, 11.4, 11, m.shade); soft(s, m.shade, 28, 26, 14, 20); paint(s, m.shade, m.hem, 2, (x, y) => y > 48);
  crown(s, m, 32, 19.6, 7.4, 0);
  s.outline();
  fe(s, 27.6, 30.6, 1.6, 2.2, '#ffffff'); fe(s, 36.4, 30.6, 1.6, 2.2, '#ffffff'); fe(s, 27.6, 31.4, .8, 1, '#c8b8ff'); fe(s, 36.4, 31.4, .8, 1, '#c8b8ff');
  stroke(s, 29.6, 37, 31, 36.4, '#3a2a60', .35); stroke(s, 31, 36.4, 32.6, 37, '#3a2a60', .35); stroke(s, 32.6, 37, 34.2, 36.4, '#3a2a60', .35);
  motes(s, [[14, 22, .6], [50, 26, .6], [12, 50, .5]], '#d8c8ff'); };
const holS = s => { const m = holMats(s);
  s.poly([[24, 34], [44, 34], [42, 46], [36, 52], [30, 51], [26, 55], [22, 50], [16, 53], [14, 47], [8, 48], [16, 40]], m.shade);
  tube(s, [[42, 40], [48, 44]], 2, 1, m.shade);
  s.ell(35, 29, 11, 10.6, m.shade); soft(s, m.shade, 31, 25, 14, 20); paint(s, m.shade, m.hem, 2, (x, y) => y > 46 || x < 16);
  crown(s, m, 33, 18.6, 6.6, -.12);
  s.outline();
  fe(s, 40.4, 29.6, 1.6, 2.2, '#ffffff'); fe(s, 40.8, 30.4, .8, 1, '#c8b8ff'); stroke(s, 41, 36, 43.6, 35.6, '#3a2a60', .35);
  motes(s, [[52, 20, .6], [54, 40, .6], [10, 30, .5]], '#d8c8ff'); };

own('chicken', chickenF, chickenS);
own('rock_dove', pigeonF, pigeonS);
own('mallard', mallardF, mallardS);
own('greylag_goose', gooseF, gooseS);
own('red_grouse', grouseF, grouseS);
own('capercaillie', caperF, caperS);
own('turkey', turkeyF, turkeyS);
own('great_bustard', bustardF, bustardS);
own('stormchick', stormF, stormS);
own('rabbit', lagF(false), lagS(false));
own('brown_hare', lagF(true), lagS(true));
own('red_fox', foxF, foxS);
own('lynx', lynxF, lynxS);
own('wolverine', wolverineF, wolverineS);
own('beaver', beaverF, beaverS);
own('bees', hiveF, hiveS);
own('toast', toastF, toastS, { flies: true });
own('cinder', cinderF, cinderS, { flies: true });
own('bogwisp', bogF, bogS, { flies: true });
own('bubbles', bubblesF, bubblesS, { flies: true });
own('hollowling', holF, holS, { flies: true });
/* the farm's hen (D.ANIMALS 'hen') is the chicken's drawing everywhere (docs/creature-polish.md, Farm animals); her own
   view entries still held the old hen sprite for both views, a profile in each, so she takes the chicken's polished
   pair: a true front-on front and the same hen in profile (views matched 12 Dec 2026) */
A.VIEWS.front.hen = A.VIEWS.front.chicken; A.VIEWS.side.hen = A.VIEWS.side.chicken;
})();
