/* Idlewick pixel art: polished batch 2 (docs/creature-polish.md): small game and birds, the hive, and the wisp and orb
   companions, in the polished style the owner chose (5 Dec 2026, direction A: "go for this style on every single
   animal, creature and animated thing"). Each subject is drawn on the 64 x 64 design source with the polished kit
   (A.POLISH, js/pixel_polish.js) after the exemplars in js/pixel_polish_0.js, in both views: the front for menus, cards
   and the field guide, a true profile facing right for the fight stage and the hunting and capture scenes. Ids, real
   sizes and archetypes are unchanged; only the drawings change. The yard animals, the work scenes' small life and the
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
const chickenF = s => { const m = henMats(s);
  fan(s, 32, 40, 16, -58, -30, 4, 2.6, i => (i % 2 ? m.tailD : m.tail)); fan(s, 32, 40, 16, 30, 58, 4, 2.6, i => (i % 2 ? m.tail : m.tailD));
  tube(s, [[27, 52], [26.4, 58]], 1.3, 1.1, m.leg); tube(s, [[37, 52], [37.6, 58]], 1.3, 1.1, m.leg); grain(s, m.leg, (x, y) => (y % 2 ? 1 : null));
  toesF(s, m.leg, 26.4, -1); toesF(s, m.leg, 37.6, 1);
  s.ell(32, 42, 14.5, 12.5, m.body); tube(s, [[32, 32], [32, 22]], 6.4, 5.6, m.body); soft(s, m.body, 29, 34, 16, 20);
  s.ell(18.6, 42, 4.6, 8.4, m.wing); s.ell(45.4, 42, 4.6, 8.4, m.wing); relight(s, m.wing, 26, 34, 20, 16, { max: 3 });
  scallops(s, m.wing, m.edge, 1, [13, 34, 51, 51], 3.6, 3, 1.2, .4); contact(s, m.body, m.wing, 1);
  fur(s, m.body, 1, [22, 26, 42, 36], .6, 4);
  s.ell(32, 19.5, 6.8, 6.6, m.body); soft(s, m.body, 30, 18, 8, 9, { min: 2 });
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
const pigeonF = s => { const m = pigMats(s);
  tube(s, [[28.5, 53], [28, 58]], 1.4, 1.2, m.leg); tube(s, [[35.5, 53], [36, 58]], 1.4, 1.2, m.leg); toesF(s, m.leg, 28, -1); toesF(s, m.leg, 36, 1);
  s.ell(32, 44, 11, 11, m.body); soft(s, m.body, 30, 40, 12, 13);
  s.ell(22.6, 44, 3.6, 8.6, m.wing); s.ell(41.4, 44, 3.6, 8.6, m.wing); relight(s, m.wing, 28, 38, 16, 14, { max: 3 });
  paint(s, m.wing, m.prim, 1, (x, y) => y > 49, [18, 41, 46, 54]); paint(s, m.wing, m.patch, 3, (x, y) => Math.abs(y - 41.6) < .7, [18, 40, 46, 43]); contact(s, m.body, m.wing, 1);
  s.ell(32, 40, 7.6, 7.4, m.breast); relight(s, m.breast, 30, 37, 8, 8); contact(s, m.breast, m.body, 2);
  tube(s, [[32, 35], [32, 29]], 5.2, 4.4, m.neck); cyl(s, m.neck, 28, 36); s.ell(27.8, 33.6, 1.8, 1.4, m.patch, { flat: 3 }); s.ell(36.2, 33.6, 1.8, 1.4, m.patch, { flat: 3 });
  s.ell(32, 26.6, 5.2, 5, m.head); soft(s, m.head, 30, 25.2, 6, 7);
  s.ell(32, 29.6, 1.4, 1.8, m.beak); s.ell(32, 28, 1.3, .8, m.cere, { flat: 3 });
  s.outline();
  eye(s, 28.8, 25.8, { rx: .75, ry: .9, iris: '#e0c050' }); eye(s, 35.2, 25.8, { rx: .75, ry: .9, iris: '#e0c050' }); };
const pigeonS = s => { const m = pigMats(s);
  tube(s, [[20, 41], [10, 42], [4, 43]], 3.8, 2.6, m.tail); band(s, m.tail, m.tailD, 1, 20, 41, 13, 17);
  tube(s, [[31, 51], [30.4, 58]], 1.3, 1.1, m.leg); tube(s, [[36, 51], [36.6, 58]], 1.3, 1.1, m.leg); toesS(s, m.leg, 30.4, 3.4); toesS(s, m.leg, 36.6, 3.4);
  s.ell(30, 43, 12, 8.6, m.body); s.ell(38, 41, 7, 8, m.breast); soft(s, m.body, 28, 38, 14, 11); relight(s, m.breast, 37, 37, 8, 9);
  tube(s, [[38, 37], [41, 30]], 4.8, 4.2, m.neck); s.ell(39, 33, 2.2, 1.5, m.patch, { flat: 3 });
  s.ell(42.6, 26.4, 5, 4.8, m.head); soft(s, m.head, 41, 25, 6, 6);
  slab(s, [[19, 40], [27, 36.6], [37, 38.4], [36, 45], [27, 48.4], [19, 45]], m.wing); relight(s, m.wing, 26, 37, 13, 11, { max: 3 });
  paint(s, m.wing, m.patch, 3, (x, y) => Math.abs(x - 33.2 + (y - 38) * .3) < .9, [19, 36, 38, 49]);
  paint(s, m.wing, m.prim, 1, (x, y) => x < 25 && y > 39, [17, 36, 26, 49]); contact(s, m.body, m.wing, 1);
  s.poly([[47, 25.2], [50.6, 26.6], [47.2, 28]], m.beak); s.ell(47.6, 25.6, 1, .7, m.cere, { flat: 3 });
  s.outline();
  eye(s, 44, 25.4, { rx: .75, ry: .9, iris: '#e0c050' }); };

/* =============================== MALLARD =============================== */
/* a mallard drake: a glossy green head, a flat yellow bill with a dark nail, a white collar, a chestnut breast, pale grey
   flanks under a brown back, the blue speculum edged in white, a black tail with the curled feather, orange webbed feet */
const malMats = s => mats(s, { head: ['#2a6a4a', { hi: .42, gl: .72 }], ring: '#f2f0e8', breast: ['#7a3a2a', { hi: .3 }], flank: ['#c8c8c4', { lo: .32 }], back: '#7a6a58', wing: '#8a7c6a',
  spec: ['#3a4ab8', { hi: .45, gl: .75 }], tail: '#2a2a30', tailW: '#e8e4dc', bill: ['#e8c838', { hi: .3 }], leg: '#f08a30' });
const mallardF = s => { const m = malMats(s);
  tube(s, [[28, 54], [27.6, 57.5]], 1.2, 1, m.leg); tube(s, [[36, 54], [36.4, 57.5]], 1.2, 1, m.leg); webF(s, m.leg, 27.4); webF(s, m.leg, 36.6);
  s.ell(23, 37, 3, 2.6, m.tail); s.ell(41, 37, 3, 2.6, m.tail);
  s.ell(32, 45, 13, 10, m.flank); soft(s, m.flank, 30, 40, 14, 12);
  s.ell(21, 44, 3.8, 6.6, m.wing); s.ell(43, 44, 3.8, 6.6, m.wing); paint(s, m.wing, m.spec, 3, (x, y) => y > 46 && y < 49, [16, 46, 49, 49]); relight(s, m.wing, 28, 38, 16, 14, { max: 3 }); contact(s, m.flank, m.wing, 1);
  s.ell(32, 41, 8.6, 7, m.breast); relight(s, m.breast, 30, 38, 9, 8); contact(s, m.breast, m.flank, 1);
  tube(s, [[32, 35], [32, 30]], 4.4, 4, m.head); s.ell(32, 34, 4.8, 1.2, m.ring, { flat: 3 });
  s.ell(32, 25.6, 5.8, 5.4, m.head); soft(s, m.head, 30, 23.4, 7, 7);
  s.ell(32, 29.6, 2.8, 2.4, m.bill); s.ell(32, 31.4, 1.2, .7, m.tail, { flat: 2 });
  s.outline();
  eye(s, 28.2, 24.6, { rx: .8, ry: .9 }); eye(s, 35.8, 24.6, { rx: .8, ry: .9 }); fe(s, 31, 28.6, .5, .35, '#7a5a18'); fe(s, 33, 28.6, .5, .35, '#7a5a18'); };
const mallardS = s => { const m = malMats(s);
  tube(s, [[30, 51], [30, 57.4]], 1.2, 1, m.leg); webS(s, m.leg, 30); tube(s, [[36, 51], [36.4, 57.4]], 1.2, 1, m.leg); webS(s, m.leg, 36.4);
  s.poly([[16, 39], [9, 40.6], [10, 44.6], [17, 46]], m.tail); s.edges(m.tail); s.poly([[10, 41], [12, 38.4], [14, 39]], m.tail);
  tube(s, [[14, 39.6], [13.6, 36], [16, 35.4]], .8, .6, m.tail);
  s.ell(30, 44, 15, 7.6, m.flank); soft(s, m.flank, 28, 40, 16, 9);
  s.ell(43, 42.6, 6.6, 6.4, m.breast); relight(s, m.breast, 41, 39, 8, 8); contact(s, m.breast, m.flank, 1);
  slab(s, [[15, 40.6], [24, 37.4], [38, 38], [39, 41.6], [28, 45], [17, 44.6]], m.wing); relight(s, m.wing, 26, 37, 14, 8, { max: 3 });
  paint(s, m.wing, m.spec, 3, (x, y) => x > 18 && x < 25 && y > 40, [17, 38, 26, 46]); paint(s, m.wing, m.tailW, 3, (x, y) => (x > 25 && x < 26.2 || x > 17.4 && x < 18.4) && y > 40, [17, 38, 27, 46]);
  s.poly([[23, 37.6], [33, 35.6], [40, 37], [38, 39], [25, 39.6]], m.back); s.edges(m.back); contact(s, m.flank, m.wing, 1);
  s.ell(15.6, 44.8, 2.8, 1.6, m.tailW, { flat: 3 });
  tube(s, [[44, 37], [46, 30]], 4.4, 4, m.head); s.ell(45, 34.6, 3.8, 1.2, m.ring, { flat: 3 });
  s.ell(47.4, 25.4, 6.2, 5.2, m.head); soft(s, m.head, 46, 23, 7, 7);
  s.poly([[51.6, 24.6], [57.6, 26.6], [59.4, 28.6], [57.6, 29.6], [51.6, 28.6]], m.bill); s.edges(m.bill); s.ell(58.6, 28.6, 1, .9, m.tail, { flat: 2 });
  s.outline();
  eye(s, 49, 24.2, { rx: .8, ry: .9 }); stroke(s, 52, 27.4, 57, 28.2, '#9a7a18', .3); };

/* =============================== GREYLAG GOOSE =============================== */
/* a big grey-brown goose: a long neck furrowed in lines, an orange bill with a pale nail, the back and wings barred
   with cream feather edges, a white stern and belly, pink legs and webbed feet */
const gooMats = s => mats(s, { body: ['#9a8e7e', { lo: .34 }], neck: '#8a7e6e', wing: '#7a6e60', edge: '#e2d8c4', belly: ['#e8e2d6', { lo: .3 }], tail: '#5e564c', bill: ['#f08a40', { hi: .3 }], nail: '#f4e8d0', leg: '#e89a90' });
const gooseF = s => { const m = gooMats(s);
  tube(s, [[28, 54], [27.6, 57.5]], 1.4, 1.2, m.leg); tube(s, [[36, 54], [36.4, 57.5]], 1.4, 1.2, m.leg); webF(s, m.leg, 27.4); webF(s, m.leg, 36.6);
  s.ell(32, 44, 13, 11, m.body); soft(s, m.body, 30, 40, 14, 13);
  s.ell(32, 50, 8, 5.4, m.belly); relight(s, m.belly, 30, 46, 9, 7);
  s.ell(20.6, 43, 3.8, 8, m.wing); s.ell(43.4, 43, 3.8, 8, m.wing); relight(s, m.wing, 28, 36, 18, 16, { max: 3 });
  scallops(s, m.wing, m.edge, 3, [16, 35, 48, 51], 3.6, 3, 1.2, .38); contact(s, m.body, m.wing, 1);
  tube(s, [[32, 36], [32, 26], [32, 19]], 4.6, 3.4, m.neck); cyl(s, m.neck, 18, 37); grain(s, m.neck, (x, y, l, fx, fy) => (fx > 30.2 && fx < 33.4 && fy > 23 && fy < 35 && ((Math.round(fy * 2) + Math.round(fx)) % 7 === 0) ? Math.max(1, l - 1) : null));
  s.ell(32, 15.6, 4.8, 4.6, m.neck); soft(s, m.neck, 31, 14, 5, 6, { min: 2 });
  s.ell(32, 20.4, 2.2, 3.4, m.bill); s.ell(32, 23.4, 1.3, .9, m.nail, { flat: 3 });
  s.outline();
  eye(s, 29, 15, { rx: .7, ry: .9 }); eye(s, 35, 15, { rx: .7, ry: .9 }); };
const gooseS = s => { const m = gooMats(s);
  tube(s, [[29, 51], [29, 57.4]], 1.4, 1.2, m.leg); webS(s, m.leg, 29); tube(s, [[35, 51], [35.4, 57.4]], 1.4, 1.2, m.leg); webS(s, m.leg, 35.4);
  s.poly([[16, 37], [9, 36.6], [8, 40], [15, 43]], m.tail); s.edges(m.tail);
  s.ell(28, 42, 15, 9.6, m.body); soft(s, m.body, 26, 37, 16, 12);
  s.poly([[13, 43], [22, 49], [36, 51.4], [42, 47], [40, 44], [26, 45]], m.belly); relight(s, m.belly, 26, 42, 16, 10); s.ell(13.6, 44, 3.2, 2.2, m.belly);
  slab(s, [[13, 38.6], [23, 34.4], [36, 35.2], [40, 40], [32, 45], [16, 44]], m.wing); relight(s, m.wing, 26, 35, 14, 10, { max: 3 });
  scallops(s, m.wing, m.edge, 3, [13, 34, 41, 46], 3.6, 3, 1.2, .38); contact(s, m.body, m.wing, 1);
  tube(s, [[39, 38], [43, 28], [45, 19]], 4.6, 3.4, m.neck); grain(s, m.neck, (x, y, l, fx, fy) => (fy > 22 && fy < 36 && Math.round(fy + fx * .3) % 3 === 0 && fx > 42 ? 1 : null));
  s.ell(46.6, 15, 5.2, 4.2, m.neck); soft(s, m.neck, 45, 13, 6, 6, { min: 2 });
  s.poly([[50.6, 13.6], [56.6, 15], [58.6, 16.6], [56.4, 18], [50.6, 18]], m.bill); s.edges(m.bill); s.ell(58, 16.6, 1, .9, m.nail, { flat: 3 });
  s.outline();
  eye(s, 48.4, 14, { rx: .7, ry: .9 }); stroke(s, 51, 16.4, 56, 16.6, '#a85a28', .3); };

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
const capMats = s => mats(s, { body: ['#3e4048', { lo: .42 }], fan: '#2e3036', fanD: '#24262c', breast: ['#2a5a48', { hi: .45, gl: .75 }], wing: '#6a5038', comb: ['#d82a2a', { hi: .32 }], beak: ['#ece2c4', { lo: .3 }], beard: '#26282e', leg: '#7a7880' });
const spots = (s, m, on, cx, cy, r) => paint(s, on, m, 4, (px, py) => { const a = Math.atan2(px - cx, cy - py), d = Math.hypot(px - cx, py - cy); return Math.abs(d - r) < .9 && Math.abs(((a * 180 / Math.PI) % 12 + 12) % 12 - 6) < 1.6; });
const caperF = s => { const m = capMats(s);
  fan(s, 32, 44, 26, -72, 72, 11, 3.4, i => (i % 2 ? m.fanD : m.fan)); spots(s, m.beak, [m.fan, m.fanD], 32, 44, 23.6);
  s.ell(28, 56, 2.6, 3, m.leg); s.ell(36, 56, 2.6, 3, m.leg); toesF(s, m.leg, 28, -1); toesF(s, m.leg, 36, 1);
  s.ell(32, 45, 12, 10.6, m.body); soft(s, m.body, 30, 40, 13, 13);
  s.ell(21, 44, 3.6, 7.4, m.wing); s.ell(43, 44, 3.6, 7.4, m.wing); relight(s, m.wing, 28, 38, 18, 14, { max: 3 }); s.ell(21.4, 38.6, 1.4, 1.2, m.beak, { flat: 4 }); s.ell(42.6, 38.6, 1.4, 1.2, m.beak, { flat: 4 });
  s.ell(32, 40, 7.6, 6.4, m.breast); relight(s, m.breast, 30, 37, 8, 7); contact(s, m.breast, m.body, 1);
  tube(s, [[32, 34], [32, 27]], 5.4, 4.8, m.body); s.ell(32, 23, 5.8, 5.6, m.body); soft(s, m.body, 30, 21, 7, 7, { min: 2 });
  for (const x of [28, 30, 32, 34, 36]) tube(s, [[x, 28], [x + (x - 32) * .2, 32.4]], 1, .5, m.beard);
  s.ell(27.6, 20.6, 2.2, 1.2, m.comb); s.ell(36.4, 20.6, 2.2, 1.2, m.comb);
  s.ell(32, 25.4, 2.4, 2.8, m.beak);
  s.outline();
  eye(s, 28, 22.4, { rx: .75, ry: .9 }); eye(s, 36, 22.4, { rx: .75, ry: .9 }); stroke(s, 32, 25, 32, 27.6, '#a89870', .3); };
const caperS = s => { const m = capMats(s);
  fan(s, 18, 42, 26, -64, -6, 9, 3.2, i => (i % 2 ? m.fanD : m.fan)); spots(s, m.beak, [m.fan, m.fanD], 18, 42, 23.4);
  tube(s, [[31, 51], [30.6, 58]], 1.6, 1.3, m.leg); tube(s, [[37, 51], [37.4, 58]], 1.6, 1.3, m.leg); toesS(s, m.leg, 30.6); toesS(s, m.leg, 37.4);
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
const turkeyF = s => { const m = turMats(s);
  fan(s, 32, 44, 28, -80, 80, 13, 3.4, i => (i % 2 ? m.fan : m.fanB)); band(s, [m.fan, m.fanB], m.fanB, 1, 32, 44, 18.5, 20.5); band(s, [m.fan, m.fanB], m.tip, 3, 32, 44, 24.6, 30);
  tube(s, [[28, 53], [27.6, 58]], 1.5, 1.3, m.leg); tube(s, [[36, 53], [36.4, 58]], 1.5, 1.3, m.leg); toesF(s, m.leg, 27.6, -1); toesF(s, m.leg, 36.4, 1);
  s.ell(32, 44, 12.6, 11, m.body); soft(s, m.body, 30, 39, 14, 13);
  s.ell(20.6, 47, 3.6, 7.6, m.wing); s.ell(43.4, 47, 3.6, 7.6, m.wing); relight(s, m.wing, 28, 40, 18, 14, { max: 3 }); bars(s, m.wing, m.wbar, 3, 0, 1, 3, .9, [16, 48, 48, 56]);
  scallops(s, m.body, m.scal, 3, [21, 34, 43, 53], 3.6, 3, 1.3, .4); contact(s, m.body, m.wing, 1);
  tube(s, [[32, 40], [32.4, 47]], 1.4, .7, m.beard);
  tube(s, [[32, 34], [32, 26]], 2.8, 2.4, m.head); s.ell(32, 22.4, 4.4, 4.6, m.head); relight(s, m.head, 31, 20, 5, 6); cyl(s, m.head, 27, 35);
  s.ell(30.4, 30, 2, 3.6, m.red); s.ell(33.6, 30.6, 2, 3.4, m.red);
  s.ell(32, 25.8, 1.3, 1.6, m.beak); tube(s, [[33, 23.6], [34, 27], [33.4, 29.6]], .9, .7, m.red);
  s.outline();
  eye(s, 29.4, 22, { rx: .7, ry: .85 }); eye(s, 34.6, 22, { rx: .7, ry: .85 }); };
const turkeyS = s => { const m = turMats(s);
  fan(s, 20, 42, 26, -70, 0, 10, 3.2, i => (i % 2 ? m.fan : m.fanB)); band(s, [m.fan, m.fanB], m.fanB, 1, 20, 42, 17, 19); band(s, [m.fan, m.fanB], m.tip, 3, 20, 42, 22.6, 28);
  tube(s, [[31, 51], [30.6, 58]], 1.5, 1.3, m.leg); tube(s, [[37, 51], [37.6, 58]], 1.5, 1.3, m.leg); toesS(s, m.leg, 30.6); toesS(s, m.leg, 37.6);
  s.ell(31, 43, 13.6, 10, m.body); s.ell(40, 40, 7.4, 8, m.body); soft(s, m.body, 29, 37, 15, 13);
  scallops(s, m.body, m.scal, 3, [20, 32, 47, 52], 3.6, 3, 1.3, .4);
  s.poly([[19, 41], [29, 37.6], [38, 40], [36, 51], [26, 54], [20, 50]], m.wing); s.edges(m.wing); relight(s, m.wing, 26, 40, 13, 12, { max: 3 }); bars(s, m.wing, m.wbar, 3, .3, 1, 3, .9, [19, 45, 38, 55]); contact(s, m.body, m.wing, 1);
  tube(s, [[45, 40], [45.4, 47.6]], 1.3, .6, m.beard);
  tube(s, [[42, 34], [45, 25], [46.4, 20]], 2.8, 2.2, m.head); s.ell(47.6, 17.6, 3.8, 3.8, m.head); relight(s, m.head, 46.6, 16, 5, 5);
  tube(s, [[47, 22], [47.6, 28], [46.4, 32]], 1.6, 1.2, m.red);
  s.poly([[50.6, 17.4], [53.6, 18.6], [50.8, 20]], m.beak); tube(s, [[50, 16], [52.4, 18.4], [52.6, 22.4]], .8, .7, m.red);
  s.outline();
  eye(s, 48.4, 16.8, { rx: .7, ry: .85 }); };

/* =============================== GREAT BUSTARD =============================== */
/* a tall heavy bustard on long legs: a pale grey head and neck with white whisker plumes swept back from the chin, a
   chestnut breast band, a buff back barred black, white underparts and wing panels, a short barred tail */
const busMats = s => mats(s, { head: ['#b8b8b4', { lo: .32 }], neck: '#a8a8a4', chest: ['#b06a3a', { hi: .3 }], back: ['#c09a5a', { lo: .36 }], bar: '#3a2a1a', belly: ['#ece8dc', { lo: .3 }], white: '#f4f2ea', beak: '#8a8478', leg: '#8a8068', whisk: '#f8f6f0' });
const bustardF = s => { const m = busMats(s);
  tube(s, [[28.4, 46], [28, 58]], 1.8, 1.4, m.leg); tube(s, [[35.6, 46], [36, 58]], 1.8, 1.4, m.leg); grain(s, m.leg, (x, y) => (y % 2 ? 1 : null)); toesF(s, m.leg, 28, -1); toesF(s, m.leg, 36, 1);
  s.ell(32, 38, 12, 11, m.back); soft(s, m.back, 30, 34, 13, 13);
  s.ell(20.4, 38, 3.6, 8, m.back); s.ell(43.6, 38, 3.6, 8, m.back); scallops(s, m.back, m.bar, 1, [14, 28, 50, 46], 3.4, 2.8, 1.2, .4); paint(s, m.back, m.white, 3, (x, y) => y > 43 && (x < 23 || x > 41), [14, 40, 50, 48]);
  s.ell(32, 42, 8.6, 7.6, m.belly); relight(s, m.belly, 30, 39, 9, 9);
  s.ell(32, 32, 8.6, 4, m.chest); relight(s, m.chest, 30, 30, 9, 5);
  tube(s, [[32, 30], [32, 21]], 4.6, 4, m.neck); cyl(s, m.neck, 19, 31); s.ell(32, 16.4, 5, 5, m.head); soft(s, m.head, 31, 15, 6, 6);
  s.ell(32, 20.2, 1.4, 1.8, m.beak);
  s.outline();
  for (const d of [-1, 1]) { stroke(s, 32 + d * 2, 21.6, 32 + d * 7.6, 22.6, '#f8f6f0', .55); stroke(s, 32 + d * 2.2, 22.6, 32 + d * 7, 24.6, '#f8f6f0', .5); stroke(s, 32 + d * 1.8, 23.4, 32 + d * 5.6, 26.2, '#f8f6f0', .45); }
  eye(s, 29, 15.8, { rx: .75, ry: .9, iris: '#a85a20' }); eye(s, 35, 15.8, { rx: .75, ry: .9, iris: '#a85a20' }); };
const bustardS = s => { const m = busMats(s);
  s.poly([[18, 33], [10, 31], [9, 35.4], [18, 39]], m.back); bars(s, m.back, m.bar, 1, 1, .2, 2.8, .8, [8, 30, 19, 40]);
  tube(s, [[30, 44], [31, 51], [29.6, 58]], 1.8, 1.4, m.leg); tube(s, [[36, 44], [37.6, 51], [37, 58]], 1.8, 1.4, m.leg); grain(s, m.leg, (x, y) => (y % 2 ? 1 : null)); toesS(s, m.leg, 29.6); toesS(s, m.leg, 37);
  s.ell(30, 37, 14, 8.6, m.back); s.ell(39, 36, 7, 8.4, m.back); soft(s, m.back, 28, 32, 16, 12);
  bars(s, m.back, m.bar, 1, .9, .45, 3.1, .75, [14, 28, 44, 46]);
  s.poly([[17, 40], [28, 46.4], [40, 45], [44, 40], [40, 39], [28, 42]], m.belly); relight(s, m.belly, 28, 40, 14, 8);
  paint(s, m.back, m.white, 3, (x, y) => y > 40 && x < 28, [14, 38, 30, 47]);
  s.ell(41.6, 35, 5, 5, m.chest); relight(s, m.chest, 40, 33, 6, 6);
  tube(s, [[41, 34], [44, 24], [45.4, 17]], 4.6, 3.8, m.neck); s.ell(46.6, 13.6, 4.8, 4.4, m.head); soft(s, m.head, 45.6, 12, 6, 6);
  s.poly([[50.6, 13.2], [54.4, 14.6], [50.6, 16]], m.beak); s.edges(m.beak);
  s.outline();
  for (const [x, y, L] of [[48, 17.4, 8], [47, 18.6, 7.4], [46.6, 19.6, 6]]) stroke(s, x, y, x - L, y + 1.6 + (19.6 - y) * .6, '#f8f6f0', .5);
  eye(s, 48.4, 12.8, { rx: .75, ry: .9, iris: '#a85a20' }); };

/* =============================== STORMCHICK =============================== */
/* a roc hatchling already the size of a goose: a ball of pale sky-blue down, a big head with wide eyes, a stub of a
   beak, a crest that forks like lightning, stubby wings, and feet far too big for it, crackling with small sparks */
const stcMats = s => mats(s, { down: ['#bfe0f4', { lo: .34 }], wing: '#9ac4e2', crest: ['#fff09a', { hi: .4, gl: .8 }], beak: ['#f0a830', { hi: .3 }], leg: '#f0b040', spark: '#fff8c0' });
const bolt = (s, m, pts, w) => { for (let i = 1; i < pts.length; i++) tube(s, [pts[i - 1], pts[i]], w, w * .8, m); };
const stormF = s => { const m = stcMats(s);
  bolt(s, m.crest, [[32, 18], [29, 12], [33, 10], [30, 3]], 1.4); bolt(s, m.crest, [[34, 18], [37, 13], [35, 11], [39, 6]], 1.1);
  tube(s, [[27, 52], [26.6, 57.6]], 2, 1.8, m.leg); tube(s, [[37, 52], [37.4, 57.6]], 2, 1.8, m.leg);
  for (const x of [26.6, 37.4]) { tube(s, [[x, 58.4], [x - 4.4, 60]], 1.1, .9, m.leg); tube(s, [[x, 58.4], [x + 4.4, 60]], 1.1, .9, m.leg); tube(s, [[x, 58.4], [x, 60.6]], 1.1, .9, m.leg); }
  s.ell(32, 43, 14, 11.6, m.down); s.ell(32, 27, 11, 10, m.down); soft(s, m.down, 29, 28, 16, 22);
  s.ell(18.4, 42, 3.6, 6, m.wing); s.ell(45.6, 42, 3.6, 6, m.wing); relight(s, m.wing, 26, 36, 18, 14, { max: 3 }); contact(s, m.down, m.wing, 1);
  fur(s, m.down, 1, [18, 20, 46, 54], .8, 11); fur(s, m.down, 4, [22, 18, 38, 28], .5, 5);
  s.poly([[29.4, 30.4], [34.6, 30.4], [32, 34]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 27, 26.4, { rx: 1.6, ry: 1.9, white: '#ffffff', iris: '#3a6aa8' }); eye(s, 37, 26.4, { rx: 1.6, ry: 1.9, white: '#ffffff', iris: '#3a6aa8' });
  for (const [x, y] of [[14, 22], [50, 18], [12, 34], [52, 32]]) { fe(s, x, y, .5, 1.4, '#fff8c0'); fe(s, x, y, 1.4, .5, '#fff8c0'); } };
const stormS = s => { const m = stcMats(s);
  bolt(s, m.crest, [[36, 19], [31, 14], [35, 12], [29, 5]], 1.4); bolt(s, m.crest, [[34, 20], [27, 17], [29, 14], [22, 11]], 1.1);
  tube(s, [[29, 52], [28.4, 57.6]], 2, 1.8, m.leg); tube(s, [[35, 52], [35.6, 57.6]], 2, 1.8, m.leg);
  for (const x of [28.4, 35.6]) { tube(s, [[x, 58.4], [x + 6, 60]], 1.1, .9, m.leg); tube(s, [[x, 58.4], [x + 4.4, 60.6]], 1, .8, m.leg); tube(s, [[x, 58.4], [x - 3.4, 59.8]], 1, .8, m.leg); }
  s.ell(14, 40, 4, 3.4, m.down);
  s.ell(30, 43, 14, 11, m.down); s.ell(37, 28, 10.6, 9.6, m.down); soft(s, m.down, 30, 28, 17, 22);
  s.ell(27, 42, 6.4, 5, m.wing); relight(s, m.wing, 25, 39, 8, 6, { max: 3 }); contact(s, m.down, m.wing, 1);
  fur(s, m.down, 1, [14, 22, 46, 54], .8, 11); fur(s, m.down, 4, [28, 19, 42, 28], .5, 5);
  s.poly([[46.4, 27.4], [51.6, 29.6], [46.6, 31.8]], m.beak); s.edges(m.beak);
  s.outline();
  eye(s, 42.4, 26.4, { rx: 1.6, ry: 1.9, white: '#ffffff', iris: '#3a6aa8', look: .4 });
  for (const [x, y] of [[12, 26], [52, 16], [10, 50], [54, 40]]) { fe(s, x, y, .5, 1.4, '#fff8c0'); fe(s, x, y, 1.4, .5, '#fff8c0'); } };


/* =============================== RABBIT AND BROWN HARE =============================== */
/* a rabbit: grey-brown, round and crouched, ears shorter than a hare's with pink insides, a white scut, a pale belly;
   the brown hare: tawny and long-limbed, longer ears with black tips, amber eyes, long hind feet, a black-topped tail */
const lagMats = (s, hare) => mats(s, hare
  ? { fur: ['#a8784a', { lo: .38 }], head: ['#a8784a', { lo: .38 }], leg: ['#a8784a', { lo: .38 }], furD: '#7a5636', belly: ['#e8dcc4', { lo: .3 }], ear: '#b0805a', inner: '#d8a898', tip: '#2a1e18', tail: '#f0ece4' }
  : { fur: ['#8a7c6c', { lo: .38 }], head: ['#8a7c6c', { lo: .38 }], leg: ['#8a7c6c', { lo: .38 }], furD: '#665a4e', belly: ['#e2d8c8', { lo: .3 }], ear: '#948676', inner: '#e0a8a8', tip: '#665a4e', tail: '#f6f2ec' });
/* the front (views matched 12 Dec 2026, to the side): the same crouch head-on, the head forward and low between the
   shoulders, the arched back rising round it, the forelegs straight down with the pale chest between them, the
   haunches either side and the long hind feet pointing at us; the scut is hidden behind */
const lagF = hare => s => { const m = lagMats(s, hare), lift = hare ? 3 : 0, hy = hare ? 31 : 35, iris = hare ? '#d89a30' : null, eT = hy - (hare ? 27 : 22.5);
  s.ell(32, 46 - lift, 10, 10.4 + lift * .2, m.fur);
  s.ell(23.6, 51, 5.4, 7.2, m.fur); s.ell(40.4, 51, 5.4, 7.2, m.fur); soft(s, m.fur, 29, 38 - lift, 14, 16);
  s.ell(23.2, 57.8, 3.4, 1.8, m.furD); s.ell(40.8, 57.8, 3.4, 1.8, m.furD); contact(s, m.fur, m.furD, 1);
  s.ell(32, hy + 13, 5.8, 7.6 + lift * .4, m.belly); relight(s, m.belly, 30.6, hy + 9, 6, 9);
  fur(s, m.fur, 1, [17, 38 - lift, 47, 56], .7, 3);
  tube(s, [[28.4, hy + 8], [28.2, 52], [28.2, 57.4]], 2, 1.7, m.leg); tube(s, [[35.6, hy + 8], [35.8, 52], [35.8, 57.4]], 2, 1.7, m.leg);
  s.ell(28, 58, 2.4, 1.4, m.leg); s.ell(36, 58, 2.4, 1.4, m.leg); cyl(s, m.leg, hy + 6, 58); contact(s, m.leg, m.fur, 1); contact(s, m.leg, m.belly, 1);
  for (const d of [-1, 1]) { tube(s, [[32 + d * 2.6, hy - 4], [32 + d * 4.2, hy - 13], [32 + d * 4, eT]], 2.6, 2, m.ear); paint(s, m.ear, m.inner, 2, (x, y) => Math.abs(x - (32 + d * 3.9)) < 1 && y > eT + 2.4 && y < hy - 6);
    if (hare) paint(s, m.ear, m.tip, 1, (x, y) => y < eT + 3.4); }
  /* the head over the chest, in the fur's colour as its own part so it casts onto the body below it */
  s.ell(32, hy, 7.2, 6.4, m.head); soft(s, m.head, 30, hy - 2, 8, 8, { min: 2 }); contact(s, m.head, m.fur, 1);
  s.ell(29.6, hy + 3.2, 3, 2.4, m.belly); s.ell(34.4, hy + 3.2, 3, 2.4, m.belly);
  s.outline();
  eye(s, 27.6, hy - 1.2, { rx: 1.3, ry: 1.6, iris }); eye(s, 36.4, hy - 1.2, { rx: 1.3, ry: 1.6, iris });
  fe(s, 32, hy + 1.8, 1.4, .9, '#d08a8a'); stroke(s, 32, hy + 2.4, 32, hy + 3.8, '#5a4038', .3); stroke(s, 32, hy + 3.8, 30.8, hy + 4.6, '#5a4038', .3); stroke(s, 32, hy + 3.8, 33.2, hy + 4.6, '#5a4038', .3);
  for (const d of [-1, 1]) { stroke(s, 32 + d * 3.4, hy + 2.8, 32 + d * 9, hy + 1.8, '#ece4d8', .25); stroke(s, 32 + d * 3.4, hy + 3.8, 32 + d * 8.6, hy + 4.8, '#ece4d8', .25); }
  for (const x of [27.6, 29.6, 34.4, 36.4]) fe(s, x, 59, .4, .4, '#4a3a30'); };
const lagS = hare => s => { const m = lagMats(s, hare), lift = hare ? 3 : 0;
  s.ell(15, 44 - lift, 3.6, 3.6, m.tail); if (hare) s.ell(15.4, 41.6 - lift, 2.6, 1.8, m.tip);
  tube(s, [[38, 46 - lift], [39, 52], [38.6, 57.6]], 1.8, 1.6, m.furD); s.ell(40, 58, 2.6, 1.4, m.furD);
  s.ell(28, 46 - lift, 13, 10.4 + lift * .2, m.fur); s.ell(20.6, 49, 7.4, 8, m.fur); soft(s, m.fur, 26, 38 - lift, 15, 13);
  s.poly([[17, 54.6], [32, 56.8], [33, 59.6], [18, 59.6]], m.fur); relight(s, m.fur, 26, 40 - lift, 15, 14); contact(s, m.fur, m.furD, 1);
  s.poly([[24, 55], [40, 50], [44, 46], [42, 54], [30, 57]], m.belly); relight(s, m.belly, 30, 48, 10, 8);
  tube(s, [[42, 44 - lift], [43, 52], [43.6, 57.6]], 2, 1.8, m.fur); s.ell(45, 58.2, 2.8, 1.5, m.fur);
  fur(s, m.fur, 1, [12, 36 - lift, 40, 56], .7, 3);
  const hx = hare ? 44 : 42, hy = hare ? 31 : 35;
  tube(s, [[hx - 4, hy - 4], [hx - 9, hy - 14], [hx - 13, hy - (hare ? 26 : 22)]], 2.6, 2, m.ear); paint(s, m.ear, m.inner, 2, (x, y) => y > hy - 21 && y < hy - 6 && x > hx - 12 && x < hx - 5);
  tube(s, [[hx - 2, hy - 4], [hx - 5, hy - 14], [hx - 6.6, hy - (hare ? 28 : 23)]], 2.6, 2, m.ear); if (hare) paint(s, m.ear, m.tip, 1, (x, y) => y < hy - 23.6);
  s.ell(hx, hy, 7, 6.4, m.fur); s.ell(hx + 5, hy + 2.6, 4, 3.6, m.fur); soft(s, m.fur, hx - 1, hy - 2, 9, 8, { min: 2 }); s.ell(hx + 5.6, hy + 4, 2.6, 2, m.belly);
  s.outline();
  eye(s, hx + 1.6, hy - 1.4, { rx: 1.3, ry: 1.6, iris: hare ? '#d89a30' : null, look: .3 });
  fe(s, hx + 8.6, hy + 1.6, .9, .9, '#d08a8a'); stroke(s, hx + 6, hy + 3, hx + 12, hy + 1.6, '#ece4d8', .25); stroke(s, hx + 6, hy + 3.8, hx + 11.6, hy + 4.6, '#ece4d8', .25); };

/* =============================== RED FOX =============================== */
/* a red fox: russet coat, white bib, cheeks and tail tip, black stockings and ear backs, a narrow black-nosed muzzle
   and amber eyes; standing, the brush streaming behind */
const foxMats = s => mats(s, { fur: ['#d0682a', { lo: .38 }], head: ['#d0682a', { lo: .38 }], tail: ['#d0682a', { lo: .38 }], leg: ['#c0602a', { lo: .38 }], furD: '#9a4a1e', white: ['#f4eee2', { lo: .2 }], mask: ['#f4eee2', { lo: .2 }], sock: '#2a1e1c', ear: '#2a1e1c' });
/* the front (views matched 12 Dec 2026, to the side): standing head-on as it stands in profile, the black-stockinged
   forelegs straight under a white bib, the hind legs just showing behind them; the brush streams straight back, hidden
   behind the body */
const foxF = s => { const m = foxMats(s);
  tube(s, [[24.6, 46], [24.2, 52], [24.4, 57.4]], 1.8, 1.5, m.furD); tube(s, [[39.4, 46], [39.8, 52], [39.6, 57.4]], 1.8, 1.5, m.furD);
  tube(s, [[24.3, 52.4], [24.4, 57.4]], 1.6, 1.5, m.sock); tube(s, [[39.7, 52.4], [39.6, 57.4]], 1.6, 1.5, m.sock); s.ell(24.2, 57.9, 2.2, 1.2, m.sock); s.ell(39.8, 57.9, 2.2, 1.2, m.sock);
  s.ell(32, 41, 9.4, 7.2, m.fur); soft(s, m.fur, 29.6, 37, 11, 9);
  fur(s, m.fur, 1, [22, 34, 42, 48], .6, 3);
  s.poly([[26.6, 35], [37.4, 35], [35.4, 46.6], [32, 48], [28.6, 46.6]], m.white); soft(s, m.white, 30, 38, 7, 10, { min: 2 });
  tube(s, [[28.6, 44], [28.4, 51], [28.4, 57.6]], 1.9, 1.6, m.sock); tube(s, [[35.4, 44], [35.6, 51], [35.6, 57.6]], 1.9, 1.6, m.sock);
  s.ell(28.2, 58.2, 2.4, 1.3, m.sock); s.ell(35.8, 58.2, 2.4, 1.3, m.sock); relight(s, m.sock, 30, 44, 8, 14, { max: 3 }); contact(s, m.sock, m.white, 1);
  s.poly([[23, 27.4], [24, 13.4], [30.4, 23.4]], m.head); s.poly([[41, 27.4], [40, 13.4], [33.6, 23.4]], m.head); s.poly([[24.8, 24.4], [25, 16.4], [28.6, 23.4]], m.ear); s.poly([[39.2, 24.4], [39, 16.4], [35.4, 23.4]], m.ear);
  s.ell(32, 28.4, 9.4, 7.4, m.head);
  s.poly([[23, 29.4], [28, 33.4], [32, 38.4], [36, 33.4], [41, 29.4], [38, 36.4], [32, 40.4], [26, 36.4]], m.mask); soft(s, m.mask, 30, 32.4, 9, 7, { min: 2 });
  s.poly([[29, 31.4], [35, 31.4], [32, 38.8]], m.head); soft(s, m.head, 30, 24.4, 11, 11, { min: 2 }); contact(s, m.head, m.white, 1);
  s.outline();
  fe(s, 32, 38, 1.3, .9, INK); eye(s, 27.6, 28.8, { rx: .9, ry: 1.1, iris: '#e0a030' }); eye(s, 36.4, 28.8, { rx: .9, ry: 1.1, iris: '#e0a030' });
  stroke(s, 32, 38.8, 32, 39.8, INK, .3); };
const foxS = s => { const m = foxMats(s);
  tube(s, [[18, 38], [10, 36], [4, 30]], 4, 4.6, m.fur); tube(s, [[6.4, 32], [2.6, 27]], 3.6, 2.6, m.white); relight(s, m.fur, 12, 30, 10, 8);
  tube(s, [[22, 42], [21, 50], [21.6, 57.6]], 1.8, 1.4, m.sock); tube(s, [[40, 43], [41, 50], [40.4, 57.6]], 1.7, 1.4, m.sock);
  s.ell(30, 39, 13, 6.6, m.fur); s.ell(20, 41, 6, 7, m.fur); soft(s, m.fur, 28, 35, 15, 9);
  s.poly([[30, 44], [44, 42], [46, 36], [40, 46], [30, 46]], m.white);
  tube(s, [[17, 44], [18, 51], [16.6, 57.6]], 2, 1.6, m.furD); tube(s, [[16.6, 52], [16.6, 57.6]], 1.6, 1.5, m.sock);
  tube(s, [[44, 40], [45, 49], [45, 57.6]], 2, 1.6, m.sock); s.ell(46, 58.2, 2.4, 1.3, m.sock); s.ell(17.6, 58.2, 2.4, 1.3, m.sock); s.ell(41.4, 58.2, 2.2, 1.2, m.sock);
  fur(s, m.fur, 1, [16, 32, 44, 46], .6, 3);
  tube(s, [[42, 38], [46, 32]], 5, 4.4, m.fur);
  s.poly([[44, 25], [45, 13], [50, 23]], m.fur); s.poly([[45.6, 22.4], [45.8, 16], [48.4, 22]], m.ear);
  s.ell(48.6, 28.6, 6.4, 5.4, m.fur); s.poly([[51, 25.6], [60.4, 30], [60, 32.4], [52, 33.6]], m.fur); soft(s, m.fur, 47, 26, 8, 7, { min: 2 });
  s.poly([[47, 32], [53, 33.6], [60, 32.4], [56, 35], [49, 36]], m.white);
  s.outline();
  fe(s, 60.4, 30.8, 1, .9, INK); eye(s, 51.6, 27.2, { rx: .9, ry: 1.1, iris: '#e0a030', look: .3 }); stroke(s, 53, 33.6, 58.6, 32.6, '#5a2a16', .3); };

/* =============================== LYNX =============================== */
/* a Eurasian lynx: long-legged and short-backed, grey-tawny with dark spots, a flared cheek ruff, tall ears tipped with
   black tufts, big furred paws and a short black-tipped bobtail */
const lynMats = s => mats(s, { fur: ['#b89a72', { lo: .36 }], leg: ['#b89a72', { lo: .36 }], furD: '#8a7050', spot: '#5a4430', white: ['#ece4d4', { lo: .3 }], ear: '#3a2a20' });
const lynxSpots = (s, m, box, seed) => paint(s, [m.fur, m.furD], m.spot, 1, (px, py) => { const gy = Math.round(py / 3.2), off = (gy % 2) * 1.8, gx = Math.round((px - off) / 3.6); return hash(gx + seed, gy * 7) < .45 && Math.hypot(px - gx * 3.6 - off, py - gy * 3.2) < .85; }, box);
/* the front (views matched 12 Dec 2026, to the side): standing head-on as in profile, long forelegs on big furred paws
   under a white chest, the hind legs showing behind them in shadow, the flared ruff and the tufted ears; the bobtail is
   hidden behind */
const lynxF = s => { const m = lynMats(s);
  tube(s, [[23.4, 44], [23, 51], [23.4, 57.4]], 2.4, 2.1, m.furD); tube(s, [[40.6, 44], [41, 51], [40.6, 57.4]], 2.4, 2.1, m.furD); s.ell(23.2, 57.8, 3, 1.6, m.furD); s.ell(40.8, 57.8, 3, 1.6, m.furD);
  s.ell(32, 39.4, 10, 7.6, m.fur); soft(s, m.fur, 29.6, 35, 12, 10);
  s.poly([[27, 35], [37, 35], [35.4, 46.4], [32, 47.6], [28.6, 46.4]], m.white); relight(s, m.white, 30, 38, 7, 9);
  tube(s, [[28, 42], [27.8, 50], [27.8, 57]], 2.5, 2.3, m.leg); tube(s, [[36, 42], [36.2, 50], [36.2, 57]], 2.5, 2.3, m.leg);
  s.ell(27.6, 57.8, 3.4, 1.9, m.leg); s.ell(36.4, 57.8, 3.4, 1.9, m.leg); cyl(s, m.leg, 41, 57); contact(s, m.leg, m.white, 1); contact(s, m.leg, m.fur, 1); contact(s, m.fur, m.furD, 1);
  lynxSpots(s, { fur: m.fur, furD: m.leg, spot: m.spot }, [18, 36, 46, 56], 3); lynxSpots(s, { fur: m.furD, furD: m.furD, spot: m.spot }, [18, 44, 46, 56], 6); fur(s, m.fur, 1, [20, 34, 44, 48], .5, 7);
  tube(s, [[25, 22], [23.6, 13]], 2.6, 1.6, m.fur); tube(s, [[39, 22], [40.4, 13]], 2.6, 1.6, m.fur); tube(s, [[23.6, 13.4], [23.2, 8.2]], .7, .5, m.ear); tube(s, [[40.4, 13.4], [40.8, 8.2]], .7, .5, m.ear);
  s.poly([[22, 27], [18, 36], [24, 35], [26, 39], [32, 38], [38, 39], [40, 35], [46, 36], [42, 27]], m.white); relight(s, m.white, 28, 29, 14, 10);
  s.ell(32, 27, 8.6, 7.6, m.fur); soft(s, m.fur, 30, 24, 10, 9, { min: 2 });
  s.ell(32, 32.6, 4.6, 3.2, m.white); s.outline();
  for (const d of [-1, 1]) { stroke(s, 32 + d * 6.6, 26.4, 32 + d * 8.6, 29.6, '#5a4430', .3); stroke(s, 32 + d * 1.4, 21, 32 + d * 2, 24, '#5a4430', .3); }
  fe(s, 32, 31.4, 1.2, .8, '#7a4a3a'); stroke(s, 32, 32, 32, 33.4, INK, .3); stroke(s, 32, 33.4, 30.6, 34.2, INK, .3); stroke(s, 32, 33.4, 33.4, 34.2, INK, .3);
  eye(s, 28.2, 26.8, { rx: 1, ry: 1.2, iris: '#c8a030' }); eye(s, 35.8, 26.8, { rx: 1, ry: 1.2, iris: '#c8a030' }); };
const lynxS = s => { const m = lynMats(s);
  tube(s, [[16, 34], [12, 33], [10, 35]], 2.4, 2, m.fur); s.ell(9.6, 35.4, 2, 2, m.ear);
  tube(s, [[22, 40], [24, 48], [22.4, 57.4]], 2.4, 2, m.furD); tube(s, [[39, 40], [40, 50], [39.6, 57.4]], 2.2, 2, m.furD); s.ell(23.6, 58, 3, 1.6, m.furD); s.ell(41, 58, 3, 1.6, m.furD);
  s.ell(28, 37, 12.4, 7, m.fur); s.ell(19, 38, 6, 7, m.fur); s.ell(38, 37, 6.4, 7.4, m.fur); soft(s, m.fur, 26, 32, 15, 10);
  s.poly([[24, 42], [40, 43], [44, 40], [42, 45], [26, 45]], m.white);
  tube(s, [[18, 40], [17, 47], [19, 52], [17.6, 57.4]], 3, 2.4, m.fur); tube(s, [[43, 40], [44, 49], [44.4, 57.4]], 2.6, 2.4, m.fur); s.ell(19.6, 58, 3.4, 1.8, m.fur); s.ell(46, 58, 3.4, 1.8, m.fur);
  relight(s, m.fur, 26, 32, 18, 16); contact(s, m.fur, m.furD, 1);
  lynxSpots(s, m, [10, 30, 46, 56], 5); fur(s, m.fur, 1, [10, 30, 46, 56], .45, 9);
  tube(s, [[44, 32], [44.6, 20], [44.4, 14]], 2.6, 1.6, m.fur); tube(s, [[44.4, 14.4], [44.2, 8.6]], .7, .5, m.ear);
  s.poly([[41, 26], [40, 36], [45, 39], [50, 37], [48, 30]], m.white);
  s.ell(48, 27, 7, 6.4, m.fur); s.ell(53.6, 29.4, 3.8, 3, m.fur); soft(s, m.fur, 46, 24, 9, 8, { min: 2 }); s.ell(54, 31, 2.6, 1.8, m.white);
  s.outline();
  fe(s, 57.2, 28.6, .9, .8, '#7a4a3a'); stroke(s, 55, 31.6, 57.4, 31.2, INK, .3); stroke(s, 44.4, 28, 45.6, 31, '#5a4430', .3);
  eye(s, 50.6, 25.8, { rx: 1, ry: 1.2, iris: '#c8a030', look: .3 }); };

/* =============================== WOLVERINE =============================== */
/* a wolverine: low, broad and heavy-pawed, dark brown with a pale tan band from shoulder to rump and a pale brow band
   across a broad face, small round ears, a bushy tail, long pale claws */
const wvMats = s => mats(s, { fur: ['#4a3428', { lo: .42, hi: .3 }], furD: '#2e2018', band: ['#b08a5a', { lo: .34 }], face: '#6a5040' });
const CLAWW = '#e2d6c0';
const wolverineF = s => { const m = wvMats(s);
  tube(s, [[20, 46], [17, 56]], 4, 3.6, m.furD); tube(s, [[44, 46], [47, 56]], 4, 3.6, m.furD); s.ell(16.4, 57.6, 4.4, 2, m.furD); s.ell(47.6, 57.6, 4.4, 2, m.furD);
  s.ell(32, 44, 16, 10, m.fur); soft(s, m.fur, 29, 39, 18, 12);
  paint(s, m.fur, m.band, 2, (x, y) => Math.abs(y - (40 + Math.abs(x - 32) * .25)) < 1.7 && Math.abs(x - 32) > 9);
  tube(s, [[25, 46], [24, 57]], 3.6, 3.2, m.fur); tube(s, [[39, 46], [40, 57]], 3.6, 3.2, m.fur); s.ell(23.6, 57.6, 4.4, 2.2, m.fur); s.ell(40.4, 57.6, 4.4, 2.2, m.fur);
  relight(s, m.fur, 30, 38, 18, 16); fur(s, m.fur, 1, [14, 36, 50, 56], .7, 3);
  s.ell(24, 34, 3, 2.8, m.fur); s.ell(40, 34, 3, 2.8, m.fur);
  s.ell(32, 40.4, 10, 7.4, m.face); soft(s, m.face, 30, 37.4, 11, 9); paint(s, m.face, m.band, 3, (x, y) => y > 34.6 && y < 37 && Math.abs(x - 32) > 2);
  s.ell(32, 44.2, 4.6, 3.2, m.furD); s.outline();
  for (const x of [20.6, 22.6, 24.6, 26.6, 37.4, 39.4, 41.4, 43.4]) stroke(s, x, 58.6, x + (x < 32 ? -.4 : .4), 60.4, CLAWW, .4);
  fe(s, 32, 43.2, 1.8, 1.2, INK); stroke(s, 32, 44.4, 32, 45.8, '#1a1210', .3);
  eye(s, 27.6, 38.8, { rx: .8, ry: .9 }); eye(s, 36.4, 38.8, { rx: .8, ry: .9 }); };
const wolverineS = s => { const m = wvMats(s);
  tube(s, [[12, 40], [6, 42], [3, 47]], 3.6, 3, m.furD); relight(s, m.furD, 8, 40, 6, 6);
  tube(s, [[20, 46], [22, 52], [21, 57]], 3, 2.8, m.furD); tube(s, [[40, 46], [41, 52], [40.6, 57]], 3, 2.6, m.furD); s.ell(22.6, 57.8, 3.6, 1.8, m.furD); s.ell(42.4, 57.8, 3.6, 1.8, m.furD);
  s.ell(28, 42, 16, 8.6, m.fur); s.ell(18, 42, 7.6, 8.6, m.fur); soft(s, m.fur, 26, 36, 18, 11);
  paint(s, m.fur, m.band, 2, (x, y) => Math.abs(y - (39 + Math.pow((x - 28) / 14, 2) * 5)) < 1.8 && x > 14 && x < 42);
  tube(s, [[16, 46], [15, 52], [16, 57]], 3.4, 3, m.fur); tube(s, [[38, 46], [38, 52], [38.6, 57]], 3.4, 3, m.fur); s.ell(17.6, 57.8, 4, 2, m.fur); s.ell(40.4, 57.8, 4.2, 2, m.fur);
  relight(s, m.fur, 26, 36, 20, 16); fur(s, m.fur, 1, [10, 34, 44, 56], .7, 3);
  s.ell(44.4, 34.6, 2.6, 2.4, m.fur);
  s.ell(47, 40, 7.4, 6.6, m.face); s.poly([[50, 37], [57, 41], [56.4, 45], [50, 46]], m.face); soft(s, m.face, 46, 37, 8, 8);
  paint(s, m.face, m.band, 3, (x, y) => Math.abs(y - (36.4 + (x - 44) * .1)) < 1.3 && x < 51);
  s.outline();
  for (const x of [20, 21.6, 42.6, 44.2]) stroke(s, x, 58.6, x + 1.4, 60.2, CLAWW, .4);
  fe(s, 56.6, 41.6, 1, .9, INK); stroke(s, 51.6, 45, 55.6, 44.6, '#1a1210', .3);
  eye(s, 50.6, 38.6, { rx: .8, ry: .9, look: .2 }); };

/* =============================== BEAVER =============================== */
/* a beaver: a round brown body in dense fur, a blunt head with small ears and long orange incisors, small handed
   forepaws, big webbed hind feet, and the flat scaly paddle of a tail lying on the ground behind */
const bvMats = s => mats(s, { fur: ['#7a5234', { lo: .4 }], head: ['#7a5234', { lo: .4 }], furD: '#5a3a24', muz: '#a07a5a', tail: ['#3e3a3a', { lo: .3 }], teeth: '#f0a030', foot: '#3a2a22' });
const scales = (s, m) => grain(s, m, (x, y, l, fx, fy) => ((Math.round(fx * 1.4) + Math.round(fy * 1.4)) % 3 === 0 && l > 0 ? 1 : null));
/* the front (views matched 12 Dec 2026, to the side): on all fours head-on, the blunt head low in front of the round
   back, small ears, the long orange incisors, short forelegs on dark handed paws and the big webbed hind feet at either
   side; the paddle lies flat behind, hidden by the body */
const beaverF = s => { const m = bvMats(s);
  s.ell(19.6, 57.6, 4.6, 2.2, m.foot); s.ell(44.4, 57.6, 4.6, 2.2, m.foot);
  s.ell(32, 45, 14.4, 12.4, m.fur); soft(s, m.fur, 29, 37, 16, 15);
  fur(s, m.fur, 1, [17, 33, 47, 56], .7, 4);
  tube(s, [[26.4, 49], [26.2, 56.6]], 2.4, 2, m.furD); tube(s, [[37.6, 49], [37.8, 56.6]], 2.4, 2, m.furD); s.ell(26, 57.8, 3, 1.6, m.foot); s.ell(38, 57.8, 3, 1.6, m.foot);
  s.ell(24.6, 36, 2.4, 2.2, m.head); s.ell(39.4, 36, 2.4, 2.2, m.head);
  s.ell(32, 42, 8.6, 7.4, m.head); soft(s, m.head, 30, 39, 10, 9, { min: 2 }); contact(s, m.head, m.fur, 1);
  s.ell(32, 46, 5, 3.4, m.muz); relight(s, m.muz, 31, 45, 5, 4);
  s.rect(30.6, 48, 2.8, 3.2, m.teeth, { flat: 3 });
  s.outline();
  stroke(s, 32, 48, 32, 51, '#a86a18', .25); fe(s, 32, 44.4, 1.8, 1.1, INK);
  eye(s, 27.8, 40, { rx: .9, ry: 1 }); eye(s, 36.2, 40, { rx: .9, ry: 1 }); };
const beaverS = s => { const m = bvMats(s);
  s.poly([[18, 52], [4, 51], [2, 54.6], [4, 58], [18, 57.6]], m.tail); s.edges(m.tail); scales(s, m.tail);
  s.ell(22, 57.6, 5, 2.2, m.foot); s.ell(40, 57.8, 3.6, 1.8, m.foot);
  s.ell(28, 45, 14, 12.4, m.fur); s.ell(22, 48.6, 8, 9, m.fur); soft(s, m.fur, 26, 37, 16, 15);
  tube(s, [[40, 50], [40.6, 57]], 2.4, 2, m.furD);
  s.ell(43, 41, 8, 7.4, m.fur); s.ell(49.4, 44.4, 5, 4.2, m.fur); soft(s, m.fur, 42, 38, 9, 9, { min: 2 }); s.ell(40.6, 34.8, 2.2, 2, m.fur);
  s.ell(50.6, 46.4, 3.6, 2.6, m.muz);
  fur(s, m.fur, 1, [16, 33, 48, 56], .7, 4);
  s.rect(51, 47.8, 1.8, 3, m.teeth, { flat: 3 });
  s.outline();
  fe(s, 54, 43.6, 1.1, 1, INK); eye(s, 46.6, 39.6, { rx: .9, ry: 1 }); };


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
