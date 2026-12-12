/* Idlewick pixel art: polished batch 3 (docs/creature-polish.md): People, humanoid creatures and giants, their tower floors, and the humanoid companions.
   Reserved and loaded already (index.html; scripts/package-game.py inlines it; tests/art-pixel.cjs and
   tests/creature-polish.cjs load it) so batches running in parallel never edit the same file: draw here with the
   polished kit (A.POLISH, js/pixel_polish.js), following the exemplars in js/pixel_polish_0.js, and register each
   subject with A.POLISH.own(id, front, side, o).

   People follow the bandit (js/pixel_polish_0.js): big-head chibis with two-pixel eyes on one body plan (head, torso,
   arms, legs on the 64 x 64 design source, feet on rows 58-59), each in its own costume and with its own signature:
   the smuggler's keg and turned-up collar, the pirate's striped shirt and gold earring, the bosun's peg leg, eyepatch
   and whistle, the raider's horned helm, braided beard and fur mantle, the bog zombie's moss and glowing eyes, the
   marsh skeleton's rusted helm and reed, the imp's bat wings and pitchfork, the cinder knight's glowing seams and
   burning blade, the void knight's crest, star sigil and starry cape, the tide thief's headscarf, mask and gaff, the
   drowned sailor's square collar, barnacles and anchor, the kobold's miner's lamp and pick, the bog hag's nose, herbs
   and bulb staff, the ash cultist's hood and brazier, the sky pirate's goggles and scarf, the gale hermit's beard and
   kite, the hollow wight's crown and shroud; the companions Biscuit (a hooded hob with a biscuit), Gobbo (a goblin
   with a bindle) and the Frostling (a snow sprite with a snowball). The wreckling is a man of ship's planks, and the
   giants (troll, yeti, cloud giant, the sky and magma golems) are drawn on their own, with their 64 x 64 views.
   The front view faces us; the side view is a true profile facing right, the weapon held out to the right.

   Tower floors (tw_<town>_<n>): each is its base creature in the tower's livery (LIVERY below): the same drawing in the
   tower's colours. Floors of this batch's own subjects are drawn by the same view functions with the floor's palette
   (views written as pal => s => ...); floors of the hand-drawn goblins, scarecrow and bramble witch
   (js/pixel_hand_1.js) are those drawings with their cloth re-dyed. Every floor keeps a 64 x 64 view for the stage.
   Original pixel art drawn in code; texture from A.POLISH.hash, never Math.random. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
const { mats, fe, eye, stroke, soft, fur, bars, tube, relight, contact, slab, grain, paint, knife, hoodHead, hash, swap, scallops } = K;
const mix = (a, b, t) => A.mix(a, b, t);
/* settled on the ground line (as js/pixel_polish_1.js): a boot or a hem that stops a little above design row 61 is set
   down onto it, so the stage stands every figure on the hero's ground line */
const settle = f => s => { f(s); const W = s.W, H = s.H; let low = -1; for (let i = 0; i < s.m.length; i++) if (s.m[i] != null && s.m[i] >= 0) low = Math.max(low, Math.floor(i / W));
  const dn = Math.ceil(62 * s.K) - 1 - low; if (!(dn > 0) || low < 0) return;
  for (let Y = H - 1; Y >= 0; Y--) for (let X = 0; X < W; X++) { const i = Y * W + X, j = (Y - dn) * W + X; s.m[i] = Y - dn >= 0 ? s.m[j] : null; s.l[i] = Y - dn >= 0 ? s.l[j] : 2; }
  const fx = new Map(); for (const [i, c] of s.fixed) { if (Math.floor(i / W) + dn < H) fx.set(i + dn * W, c); } s.fixed = fx; };
const OWNED = [];
const own = (id, front, side, o = {}) => { K.own(id, settle(front), settle(side), o); OWNED.push(id);
  /* the tower floors' 64 x 64 views are finished here already (pixel_big_beasts.js would fine-finish an old floor again) */
  if (o.big) for (const v of ['front', 'side']) if (A.BIG_VIEWS[v][id]) A.BIG_VIEWS[v][id].fin = true; };

/* ---------- small parts ---------- */
/* the hooded head (views matched 12 Dec 2026): the kit's hoodHead, except that the hood's point flops back in both
   views, as the side view shows it: seen from the front it is only the tip rising behind the crown, at the side view's
   height, not a point thrown out to one side */
const hood3 = (s, m, cx, cy, r, o = {}) => { const t = o.turn || 0;
  if (t > 0) { hoodHead(s, m, cx, cy, r, o); return; }
  const pk = o.peak || .4, hm = Object.assign({}, m);
  /* the tip behind the crown first, then the kit's hood over it with its own front point hidden under a second cowl */
  s.poly([[cx - r * .5, cy - r * .9], [cx - r * (.1 + pk * .25), cy - r * 1.32], [cx + r * (.2 + pk * .3), cy - r * 1.2], [cx + r * .55, cy - r * .85]], m.hood);
  s.ell(cx, cy, r * 1.18, r * 1.12, m.hood);
  const ml = o.mantle || 1.5; s.poly([[cx - r * 1.2, cy + r * .2], [cx - r * (1 + (ml - 1.1)), cy + r * ml], [cx + r * (1 + (ml - 1.1)), cy + r * ml], [cx + r * 1.2, cy + r * .2]], m.hood);
  relight(s, m.hood, cx - r * .5, cy - r * .7, r * 1.7, r * 1.9);
  s.ell(cx, cy + r * .12, r * .82, r * .78, m.skin); grain(s, m.skin, (x, y, l, fx, fy) => (fy < cy - r * .38 ? 1 : null)); contact(s, m.skin, m.hood, 0);
  if (o.mask === false) return;
  const L = cx - r * .86, Rr = cx + r * .86; s.poly([[L, cy + r * .1], [Rr, cy + r * .1], [Rr - r * .16, cy + r * .62], [cx, cy + r * .98], [L + r * .16, cy + r * .62]], m.mask); s.edges(m.mask); void hm; };
/* the top half of an ellipse (a cap, a dome, a helmet's bowl), closed along its middle row */
const dome = (s, cx, cy, rx, ry, m, a0 = Math.PI, a1 = 2 * Math.PI) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } s.poly(pts, m); };
/* polished steel on a curved plate: across a limb, a breastplate or a helm (the axis a to b, radius r) the light runs
   from the lit edge through a bright specular band, the plate's own tone and a dark reflected band to a rim of light
   at the shadow edge; the bands meet in a one-pixel checker. o.top: the top of a dome catches the light; o.inside:
   which pixels of the material this plate is */
const LT = [-.6, -.8], BANDS = [[-.86, 3], [-.6, 4], [-.4, 3], [.28, 2], [.66, 1], [.88, 2], [9, 3]];
const cyl = (s, M, a, b, r, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (nx * LT[0] + ny * LT[1] > 0) { nx = -nx; ny = -ny; }
  grain(s, M, (x, y, l, fx, fy) => { if (l === 0) return null; const px = fx + .5, py = fy + .5, t0 = ((px - a[0]) * dx + (py - a[1]) * dy) / (L * L);
    if (t0 < -.2 || t0 > 1.2 || (o.inside && !o.inside(px, py))) return null;
    const off = ((px - a[0]) * nx + (py - a[1]) * ny) / r; if (Math.abs(off) > 1.25) return null;
    const K = s.K || 1, ck = (Math.round(px * K) + Math.round(py * K)) % 2 ? .05 : -.05; let v = 3;
    for (const [th, lv] of BANDS) if (off < th + ck) { v = lv; break; }
    if (o.top != null && t0 < o.top && off < .1) v = Math.max(v, off < -.3 ? 4 : 3);
    return v; }); };
/* a rounded plate (a pauldron, a knee cop): a small specular spot up and to the left, a rim of light low on the right */
const cop = (s, M, cx, cy, rx, ry) => grain(s, M, (x, y, l, fx, fy) => { if (l === 0) return null; const nx = (fx + .5 - cx) / rx, ny = (fy + .5 - cy) / ry, d = nx * nx + ny * ny; if (d > 1.1) return null;
  const K = s.K || 1, ck = (Math.round((fx + .5) * K) + Math.round((fy + .5) * K)) % 2 ? .04 : -.04;
  if ((nx + .38) ** 2 + (ny + .42) ** 2 < .05 + ck) return 4; const lit = -(nx * LT[0] + ny * LT[1]);
  if (lit < -.55 + ck) return 3; if (d > .72 && nx > .35 && ny > -.2) return 3; if (lit > .3 + ck) return 1; return 2; });
/* a helmet's bowl, lit as steel with its crown catching the light */
const helmShade = (s, M, cx, cy, r, o = {}) => cyl(s, M, [cx, cy - r], [cx, cy + r * 1.1], r, Object.assign({ top: .28 }, o));
/* plate armour after the figure is drawn (front or side): breastplate, faulds, arms, greaves and pauldrons */
const plateFront = (s, m, o, B) => { const cx = 32, W = B.W, top = B.sh, hy = B.belt + 4, lt = B.legTop, lx = B.legX;
  if (o.sleeve === 'metal') for (const d of [-1, 1]) cyl(s, m.metal, [cx + d * (W - 1), top + 3], [cx + d * (W + 3.4), hy - 2], 3, { inside: px => d * (px - cx) > W - 1 });
  cyl(s, m.metal, [cx, top], [cx, top + 14], W + .6, { inside: (px, py) => Math.abs(px - cx) < W + .2 && py < top + 14.6 });
  cyl(s, m.metal, [cx, B.belt + 3], [cx, B.belt + 9], W + 2, { inside: (px, py) => py > B.belt + 3 && Math.abs(px - cx) < W + 2.4 });
  if (o.legs === 'greave') for (const d of [-1, 1]) { cyl(s, m.metal, [cx + d * lx, lt], [cx + d * lx, 56], B.legW / 2 + .8, { inside: (px, py) => py > B.belt + 9.6 && Math.abs(px - cx - d * lx) < B.legW });
    cop(s, m.metal, cx + d * lx, 50.6, 3.2, 2.4); }
  if (o.pauldron) for (const d of [-1, 1]) { cop(s, m.metal, cx + d * W, top + 1.4, 5, 3.8); cop(s, m.metal, cx + d * (W + .4), top + 4.6, 4.4, 2.2); } };
const plateSide = (s, m, o, B) => { const W = B.W, sh = B.sh, lt = B.legTop, x0 = 31 - W * .72, x1 = 31 + W * .72, by = B.belt;
  cyl(s, m.metal, [(x0 + x1) / 2 + .6, sh], [(x0 + x1) / 2 + .6, sh + 14], (x1 - x0) / 2 + 1.6, { inside: (px, py) => py < sh + 14.6 && px > x0 - .5 && px < x1 + 2.5 && !(py > sh + 4 && px > x1 - 1) });
  cyl(s, m.metal, [(x0 + x1) / 2, by + 3], [(x0 + x1) / 2, by + 9], (x1 - x0) / 2 + 2, { inside: (px, py) => py > by + 3 && py < by + 9 && px > x0 - 2 && px < x1 + 2.4 });
  if (o.legs === 'greave') { cyl(s, m.metal, [x0 + 11, lt], [x0 + 15, 55], 3.2, { inside: (px, py) => py > by + 9.4 && px > x0 + 8 }); cop(s, m.metal, x0 + 13.6, lt + 4.4, 2.8, 2.4); }
  if (o.sleeve === 'metal') cyl(s, m.metal, [x0 + 7, sh + 2.6], [x1 + 4.4, sh + 9.8], 2.9, { inside: (px, py) => py > sh + 2 && px > x0 + 3 && !(px < x1 - 1 && py > sh + 9) });
  if (o.pauldron) { cop(s, m.metal, x0 + 6, sh + 1.4, 5.2, 3.8); cop(s, m.metal, x0 + 6.4, sh + 4.6, 4.6, 2.2); } };

/* a glowing eye: a coloured oval with a white-hot core (spirits, knights' visors, the dead) */
const glow = (s, cx, cy, c, rx = .9, ry = 1.1) => { fe(s, cx, cy, rx, ry, c); fe(s, cx - rx * .25, cy - ry * .3, Math.max(.4, rx * .45), Math.max(.4, ry * .4), mix(c, '#ffffff', .7)); };
/* a two-pixel chibi eye (the house rule) with its catch-light */
const peye = (s, x, y, o = {}) => eye(s, x, y, Object.assign({ rx: .85, ry: 1.25, light: '#f6ecd8' }, o));
const BROW = '#3a2418', MOUTH = '#2a1414', TOOTH = '#f4ecd8', GOLD = '#e8c050', SPARK = '#ffe8a0';

/* ---------- materials ---------- */
const DEF = { skin: '#d8a07a', hair: '#3a2a1e', coat: '#6a5a48', shirt: '#d8d0b8', trou: '#4a4a54', boot: '#3a2a22', belt: '#3a2818', buckle: '#d8b050', hat: '#2a2a34',
  hatT: '#d8b050', steel: '#b8c0c8', grip: '#5a3a24', metal: '#8a94a2', tabard: '#8a3a3a', cape: '#2a2438', wood: '#7a5232', bone: '#e4dcc4', mask: '#2a2a30', rag: '#5a5a4a',
  x1: '#c8a050', x2: '#7a8a9a', x3: '#e8e0d0', glow: '#ffd060', blade: '#b8c0c8', orb: '#9be07a' };
/* plate steel (owner, 6 Dec 2026, second pass: "give plate armour proper metal ramps ... so it reads as steel"): a
   ramp with a near-white specular, a deep reflected band and a cool outline, for knights' plate and iron helmets */
const steelRamp = b => [mix(b, '#05030a', .8), mix(b, '#120e26', .5), b, mix(b, '#eef0ff', .3), mix(b, '#ffffff', .68)];
const pmats = (s, p) => { const c = Object.assign({}, DEF, p);
  const metal = c.plate ? steelRamp(c.metal) : [c.metal, { hi: .42, gl: .72 }];
  return mats(s, { skin: c.skin, skinD: mix(c.skin, '#2a1830', .28), hair: c.hair, beard: c.beard || c.hair, coat: [c.coat, { hi: .32 }], coatD: mix(c.coat, '#1a1838', .32), shirt: c.shirt,
    trou: c.trou, trouD: mix(c.trou, '#1a1838', .3), boot: c.boot, belt: c.belt, buckle: c.buckle, hat: [c.hat, { hi: .36 }], hatD: mix(c.hat, '#140c18', .3), hatT: c.hatT,
    steel: [c.steel, { hi: .4, gl: .7 }], grip: c.grip, metal, metalD: c.plate ? [mix(c.metal, '#140c20', .38), { hi: .3, gl: .5 }] : mix(c.metal, '#140c20', .45), tabard: c.tabard, cape: [c.cape, { hi: .3 }], capeD: mix(c.cape, '#0a0610', .3),
    wood: c.wood, bone: [c.bone, { lo: .36 }], boneD: mix(c.bone, '#3a3040', .35), mask: c.mask, rag: c.rag, ragD: mix(c.rag, '#141018', .3), x1: c.x1, x2: c.x2, x3: c.x3,
    hood: [c.hood || c.hat, { hi: .3 }], face: c.skin, helm: metal, skull: [c.bone, { lo: .36 }], glowM: [mix(c.glow, '#2a1006', .5), mix(c.glow, '#3a1a08', .25), c.glow, mix(c.glow, '#ffffff', .45), '#ffffff'],
    blade: [c.blade, { hi: .45, gl: .8 }], orb: [mix(c.orb, '#101810', .55), mix(c.orb, '#101810', .25), c.orb, mix(c.orb, '#ffffff', .5), '#ffffff'] }); };

/* ================================ THE PEOPLE MODEL ================================ */
/* one body plan for every chibi: builds 'man' (the bandit's), 'big' (broad), 'stout' (dwarves, kobolds, the frostling:
   wide and short-legged) and 'small' (companions and imps: the same plan with a bigger head on a smaller body) */
const BUILD = {
  man: { hy: 17, hr: 9.6, sh: 27, W: 10, hip: 47.5, legX: 4.8, legW: 5, legTop: 46, belt: 40 },
  big: { hy: 16.6, hr: 9.6, sh: 26.4, W: 12.2, hip: 48, legX: 5.4, legW: 5.6, legTop: 46.4, belt: 40.4 },
  stout: { hy: 19, hr: 9.8, sh: 29, W: 12, hip: 48.4, legX: 5.2, legW: 6, legTop: 47.4, belt: 42 },
  small: { hy: 20, hr: 10.6, sh: 31, W: 8.4, hip: 48.6, legX: 4, legW: 4.4, legTop: 47.6, belt: 43.4 } };

/* ---- the kobold's head (owner, 6 Dec 2026, second pass: "reads cat-like; make it clearly a small scaly reptile-dog"):
   a scaled skull with a long snout and a paler jaw, small horns swept back from under the helmet, spiny ear frills where a
   cat's ears would be, slit-pupilled eyes under a heavy brow ---- */
const koboldFront = (s, m, cx, cy, r) => {
  for (const d of [-1, 1]) { tube(s, [[cx + d * r * .62, cy - 2.2], [cx + d * r * 1.02, cy - 4.6], [cx + d * r * 1.2, cy - 8.2]], 1.25, .4, m.bone);
    s.poly([[cx + d * r * .74, cy - 1.2], [cx + d * r * 1.46, cy - 3], [cx + d * r * 1.2, cy - .2], [cx + d * r * 1.52, cy + 1.4], [cx + d * r * 1.12, cy + 2.2], [cx + d * r * 1.3, cy + 3.8], [cx + d * r * .8, cy + 3.4]], m.x2); }
  relight(s, m.bone, cx - 6, cy - 9, 8, 6, { max: 4 }); relight(s, m.x2, cx - 4, cy - 3, r + 4, 6, { max: 3 });
  s.ell(cx, cy - .6, r * .84, r * .78, m.skin);
  s.poly([[cx - 4.8, cy + 1.4], [cx + 4.8, cy + 1.4], [cx + 4, cy + 6.2], [cx + 2.4, cy + 8.6], [cx - 2.4, cy + 8.6], [cx - 4, cy + 6.2]], m.skin);
  s.poly([[cx - 3.4, cy + 6.6], [cx + 3.4, cy + 6.6], [cx + 2.2, cy + 9.2], [cx - 2.2, cy + 9.2]], m.x3);
  soft(s, m.skin, cx - 2.4, cy - 2, r + 1, r + 2); soft(s, m.x3, cx - 1, cy + 7, 4, 3, { min: 2 });
  scallops(s, m.skin, m.skin, 1, [cx - r, cy - 7, cx + r, cy + 7], 3, 2.4, .9, .26);
  paint(s, m.skin, m.skin, 3, (px, py) => Math.abs(px - cx + .6) < .7 && py > cy + 1 && py < cy + 6.4, [cx - 2, cy, cx + 1, cy + 7]);
  contact(s, m.x3, m.skin, 1); contact(s, m.skin, m.x2, 1); };
const koboldSide = (s, m, cx, cy, r) => {
  tube(s, [[cx - 2.4, cy - 2], [cx - 6, cy - 4.4], [cx - 9.4, cy - 5.2]], 1.25, .4, m.bone); relight(s, m.bone, cx - 8, cy - 7, 6, 4, { max: 4 });
  s.poly([[cx - 3.4, cy - .6], [cx - 8, cy - 1.8], [cx - 6.4, cy + .8], [cx - 8.6, cy + 2.4], [cx - 5.6, cy + 3], [cx - 6.6, cy + 5], [cx - 3, cy + 3.8]], m.x2); relight(s, m.x2, cx - 6, cy - 2, 6, 6, { max: 3 });
  s.ell(cx - .6, cy - .2, r * .8, r * .78, m.skin);
  tube(s, [[cx + 3, cy + 1.6], [cx + 8, cy + 2.8], [cx + 11.2, cy + 3.6]], 3.8, 2.5, m.skin); s.ell(cx + 11.2, cy + 3.8, 2.5, 2.3, m.skin);
  tube(s, [[cx + 1.6, cy + 6], [cx + 6, cy + 6.6], [cx + 9.8, cy + 6.4]], 1.9, 1.2, m.x3);
  soft(s, m.skin, cx + 1, cy - 2, r + 4, r + 1); relight(s, m.x3, cx + 4, cy + 5, 6, 3, { max: 3 });
  scallops(s, m.skin, m.skin, 1, [cx - r, cy - 7, cx + 13, cy + 7], 3, 2.4, .9, .26);
  contact(s, m.x3, m.skin, 1); contact(s, m.skin, m.x2, 1); };
/* the candle helmet: a dented iron pot with a stub of candle stuck on top in its own wax, alight */
const candleHat = (s, m, x0, cy, r) => { const y0 = cy - r * .32, top = y0 - r * .74;
  dome(s, x0, y0, r * 1.02, r * .74, m.metal); s.poly([[x0 - r * 1.12, y0 - .6], [x0 + r * 1.12, y0 - .6], [x0 + r * 1.08, y0 + 1.6], [x0 - r * 1.08, y0 + 1.6]], m.metalD);
  helmShade(s, m.metal, x0, y0 - r * .3, r, { inside: (px, py) => py < y0 - .6 }); paint(s, m.metal, m.metal, 1, (px, py) => Math.hypot(px - x0 - 4, py - y0 + 3.4) < 1.3, [x0 + 2, y0 - 5, x0 + 6, y0 - 1]);
  /* a short stub (owner, 6 Dec 2026, third pass: the flame wants clear space under the top of the picture) */
  s.ell(x0, top + .6, 3, 1.2, m.x1); s.rect(x0 - 1.5, top - 1.4, 3, 2, m.x1); s.ell(x0 + 1.6, top - .4, .9, 1.1, m.x1); s.ell(x0 - 1.6, top + .2, .8, 1, m.x1);
  relight(s, m.x1, x0 - 1.6, top - 1.4, 3, 4, { max: 4 });
  s.poly([[x0, top - 4.8], [x0 + 1.4, top - 2.8], [x0 + .9, top - 1.9], [x0 - .9, top - 1.9], [x0 - 1.4, top - 2.8]], m.glowM, { flat: 3 }); };
/* the flame and its light (third pass): small at the kobold's real size, so it is told by contrast, not size: a deep
   orange skirt, a yellow body and a white-hot core pixel over the dark wick, and the flame's warm light caught on the
   helm's dome either side of the candle. Each mark is set on the fine pixel holding its design point, so it shows at
   every detail. */
const candleMarks = (s, x0, cy, r) => { const top = cy - r * .32 - r * .74, K = s.K || 1, glowId = s.m[Math.floor((top - 3) * K) * s.W + Math.floor(x0 * K)];
  const at = (x, y, c, need) => { const X = Math.floor(x * K), Y = Math.floor(y * K); if (X < 0 || Y < 0 || X >= s.W || Y >= s.H) return; const g = s.gf(X, Y); if (need && (g == null || g < 0)) return; s.ff(X, Y, c); };
  A.fineEach(s, x0 - 1.6, top - 5, x0 + 1.6, top - 1.8, (px, py, X, Y) => { if (glowId == null || s.m[Y * s.W + X] !== glowId || s.l[Y * s.W + X] === 0) return; s.ff(X, Y, py > top - 2.6 ? '#ff7a1a' : '#ffd040'); });
  fe(s, x0, top - 3, .6, .85, '#fffbe8'); at(x0, top - 3, '#ffffff'); stroke(s, x0, top - 2.3, x0, top - 1.5, '#2a1a14', .3);
  /* the flame's light on the helm: a warm glint each side of the candle's foot */
  const wax = s.m[Math.floor((top + .6) * K) * s.W + Math.floor(x0 * K)];
  A.fineEach(s, x0 - 5, top, x0 + 5, top + 3.4, (px, py, X, Y) => { const i = Y * s.W + X, g = s.m[i]; if (g == null || g < 0 || g === wax || g === glowId || s.l[i] === 0 || s.fixed.has(i)) return;
    const d = Math.hypot((px - x0) / 1.25, py - top - .4); if (d > 3.9) return; s.ff(X, Y, d < 3 ? (px < x0 ? '#ffd890' : '#f0a850') : (px < x0 ? '#e0b070' : '#b08050')); });
  at(x0, top - 3, '#ffffff'); };

/* ---- heads, front ---- */
/* a head is lit as its own volume: its skin, helm and skull are materials of their own, so the head's light never
   relights the hands, the armour or the bones below it */
const headM = m => Object.assign({}, m, { skin: m.face, metal: m.helm, bone: m.skull });
const headFront = (s, m0, o, B) => { const m = headM(m0), cx = 32, cy = B.hy, r = B.hr, h = o.head || 'human';
  if (h === 'hood') { hood3(s, Object.assign({}, m, { hood: m.hood }), cx, cy, r, { peak: o.peak || .5, mask: !!o.hoodMask }); return; }
  if (h === 'skull') { s.ell(cx, cy - 1.2, r * .95, r * .9, m.bone); s.ell(cx, cy + 5.6, r * .64, r * .38, m.bone); soft(s, m.bone, cx - 2, cy - 4, r + 2, r + 2); return; }
  if (h === 'helm') { /* a great helm: a domed bucket with a brow band, a raised ridge down the middle and the visor's slit */
    s.poly([[cx - r * .98, cy - 2], [cx - r * .86, cy - r * .7], [cx - r * .4, cy - r * 1.02], [cx + r * .4, cy - r * 1.02], [cx + r * .86, cy - r * .7], [cx + r * .98, cy - 2], [cx + r * .98, cy + r * .84], [cx + r * .56, cy + r * 1.1], [cx - r * .56, cy + r * 1.1], [cx - r * .98, cy + r * .84]], m.metal);
    helmShade(s, m.metal, cx, cy, r);
    s.line(cx - r * .96, cy - 2.4, cx + r * .96, cy - 2.4, m.metalD, 2); s.line(cx - r * .96, cy - 1.6, cx + r * .96, cy - 1.6, m.metal, 1);
    s.line(cx - .5, cy - r * .96, cx - .5, cy + r * 1.04, m.metal, 4); s.line(cx + .5, cy - r * .96, cx + .5, cy + r * 1.04, m.metal, 1); return; }
  if (h === 'kobold') { koboldFront(s, m, cx, cy, r); return; }
  if (o.ears === 'goblin') { s.poly([[cx - r * .7, cy - 1.6], [cx - r * 1.95, cy - 5.4], [cx - r * 1.5, cy - 3], [cx - r * .76, cy + 3]], m.skin); s.poly([[cx + r * .7, cy - 1.6], [cx + r * 1.95, cy - 5.4], [cx + r * 1.5, cy - 3], [cx + r * .76, cy + 3]], m.skin); }
  if (o.hairBack) s.ell(cx, cy + 1, r * 1.12, r * 1.15, m.hair);
  if (!o.bald) s.ell(cx, cy - 2, r * 1.04, r * .92, m.hair);
  s.ell(cx, cy + 1.6, r * .92, r * .83, m.skin);
  if (o.ears !== 'goblin' && !o.hairBack) { s.ell(cx - r * .95, cy + 1.6, 1.6, 2.4, m.skin); s.ell(cx + r * .95, cy + 1.6, 1.6, 2.4, m.skin); }
  soft(s, m.skin, cx - 2.6, cy - 2, r + 1, r + 1); if (!o.bald) relight(s, m.hair, cx - 3, cy - 6, r + 2, r + 2, { max: 3 }); contact(s, m.skin, m.hair, 1); };
/* ---- heads, side (facing right) ---- */
const headSide = (s, m0, o, B) => { const m = headM(m0), cx = 30, cy = B.hy, r = B.hr, h = o.head || 'human';
  if (h === 'hood') { hoodHead(s, Object.assign({}, m, { hood: m.hood }), cx, cy, r, { turn: 3.4, peak: o.peak || .5, mask: !!o.hoodMask }); return; }
  if (h === 'skull') { s.ell(cx, cy - 1.2, r * .92, r * .9, m.bone); s.ell(cx + 4.6, cy + 5.4, r * .5, r * .34, m.bone); s.poly([[cx + 3, cy + 1], [cx + r * .98, cy + .4], [cx + r * .9, cy + 4.6], [cx + 3, cy + 4]], m.bone); soft(s, m.bone, cx - 2, cy - 4, r + 2, r + 2); return; }
  if (h === 'helm') { s.poly([[cx - r * .96, cy + 1], [cx - r * .9, cy - r * .56], [cx - r * .4, cy - r * 1.02], [cx + r * .44, cy - r * 1.02], [cx + r * .92, cy - r * .56], [cx + r * 1.06, cy + 1], [cx + r * 1.02, cy + r * .86], [cx + r * .4, cy + r * 1.1], [cx - r * .7, cy + r * 1.04]], m.metal);
    helmShade(s, m.metal, cx + 1, cy, r * 1.04); s.line(cx - r * .94, cy - 2.4, cx + r * 1.04, cy - 2.4, m.metalD, 2); s.line(cx - r * .94, cy - 1.6, cx + r * 1.04, cy - 1.6, m.metal, 1); return; }
  if (h === 'kobold') { koboldSide(s, m, cx, cy, r); return; }
  if (o.ears === 'goblin') s.poly([[cx - 2, cy - 1.6], [cx - r * 1.5, cy - 7], [cx - r * 1.05, cy - 3], [cx - 1.6, cy + 3]], m.skin);
  if (o.hairBack) s.ell(cx - 1.4, cy + 1, r * 1.04, r * 1.15, m.hair);
  if (!o.bald) s.ell(cx - 1.2, cy - 1.8, r * .98, r * .9, m.hair);
  s.ell(cx + 1.4, cy + 1.4, r * .86, r * .82, m.skin); s.ell(cx + r * .98, cy + 2.4, 1.5, 1.7, m.skin);
  if (o.ears !== 'goblin' && !o.hairBack) s.ell(cx - 1.6, cy + 2, 1.6, 2.3, m.skin);
  soft(s, m.skin, cx - 1, cy - 2, r + 1, r + 1); if (!o.bald) relight(s, m.hair, cx - 4, cy - 6, r + 2, r + 2, { max: 3 }); contact(s, m.skin, m.hair, 1); };

/* ---- hats (drawn over the head; f = 1 front, side faces right) ---- */
const hat = (s, m0, o, B, side) => { const m = headM(m0); const cx = side ? 30 : 32, cy = B.hy, r = B.hr, k = o.hat; if (!k) return;
  if (k === 'bandana') { if (side) { dome(s, cx, cy - 1.4, r * 1.02, r * .82, m.hat); s.poly([[cx - r * .95, cy - 1.6], [cx + r * 1.02, cy - 1.6], [cx + r * .9, cy + .2], [cx - r * .9, cy + .4]], m.hat);
      s.ell(cx - r * 1.02, cy - .6, 1.8, 1.7, m.hat); s.poly([[cx - r * 1.02, cy - .4], [cx - r * 1.02 - 5.4, cy + 3.6], [cx - r * 1.02 - 4.4, cy + 5.2], [cx - r * .9, cy + 1]], m.hat); }
    else { dome(s, cx, cy - 1.2, r * 1.06, r * .86, m.hat); s.poly([[cx - r * 1.04, cy - 1.4], [cx + r * 1.04, cy - 1.4], [cx + r * .98, cy + .4], [cx - r * .98, cy + .4]], m.hat); }
    relight(s, m.hat, cx - 3, cy - 8, r + 3, r + 3); return; }
  if (k === 'tricorn') { if (side) { dome(s, cx - .4, cy - 4.6, 8, 6.6, m.hat); s.poly([[cx - r * 1.36, cy - 8.4], [cx - r * .9, cy - 5.2], [cx, cy - 4.8], [cx + r * .9, cy - 5.2], [cx + r * 1.3, cy - 8], [cx + r * 1.2, cy - 4.4], [cx + r * .6, cy - 2.8], [cx - r * .6, cy - 2.8], [cx - r * 1.2, cy - 4.6]], m.hat); }
    else { s.ell(cx, cy - 8, 7.6, 4.6, m.hat); s.poly([[cx - r * 1.62, cy - 6.4], [cx - r * .8, cy - 9.2], [cx, cy - 8], [cx + r * .8, cy - 9.2], [cx + r * 1.62, cy - 6.4], [cx + r * .8, cy - 4.4], [cx, cy - 2.8], [cx - r * .8, cy - 4.4]], m.hat); }
    relight(s, m.hat, cx - 3, cy - 12, r + 4, 8); s.edges(m.hat); return; }
  if (k === 'cap') { if (side) { dome(s, cx - .6, cy - 2.4, r * 1.04, r * .7, m.hat); s.ell(cx - 1.2, cy - 4.8, r * 1.08, 3, m.hat); s.poly([[cx + r * .6, cy - 3], [cx + r * 1.5, cy - 2], [cx + r * 1.4, cy - .8], [cx + r * .6, cy - 1.4]], m.hatD); }
    else { dome(s, cx, cy - 2.4, r * 1.06, r * .72, m.hat); s.ell(cx, cy - 5, r * 1.16, 3.2, m.hat); s.ell(cx, cy - 1.8, r * .82, 1.4, m.hatD); }
    relight(s, m.hat, cx - 3, cy - 9, r + 3, 7); return; }
  if (k === 'horned' || k === 'miner') { const x0 = side ? cx - .6 : cx; dome(s, x0, cy - 1, r * 1.08, r * .98, m.metal); s.poly([[x0 - r * 1.1, cy - 1.6], [x0 + r * 1.1, cy - 1.6], [x0 + r * 1.06, cy + .8], [x0 - r * 1.06, cy + .8]], m.metalD);
    helmShade(s, m.metal, x0, cy - 1, r * 1.06, { inside: (px, py) => py < cy - 1.6 });
    /* the side view's near horn rises out of the helm's side as the front's do, to the same height; the nasal guard runs
       down the front of the face in both views (views matched 12 Dec 2026) */
    if (k === 'horned') { if (side) { tube(s, [[x0 - 1, cy - 6], [x0 - 3.6, cy - 10.4], [x0 - 2.8, cy - 15.4]], 2.2, .5, m.bone); tube(s, [[cx + r * .9, cy - 1.4], [cx + r * .92, cy + 4]], 1, .8, m.metal); }
      else { tube(s, [[x0 - r * .8, cy - 5], [x0 - r * 1.5, cy - 9], [x0 - r * 1.55, cy - 15]], 2.2, .5, m.bone); tube(s, [[x0 + r * .8, cy - 5], [x0 + r * 1.5, cy - 9], [x0 + r * 1.55, cy - 15]], 2.2, .5, m.bone); }
      if (!side) tube(s, [[x0, cy - 1], [x0, cy + 4.6]], 1.1, .9, m.metal); }
    else { const lx = side ? x0 + r * .66 : x0, ly = cy - r * .62; s.ell(lx, ly, 2.6, 2.4, m.buckle); s.ell(lx + (side ? 1 : 0), ly, 1.6, 1.5, m.glowM, { flat: 3 }); }
    return; }
  if (k === 'goggles') { if (side) { dome(s, cx - .8, cy - .8, r * 1.02, r * .94, m.hat); s.poly([[cx - r * 1, cy - 1], [cx + r * .2, cy - 1], [cx - 1, cy + 7], [cx - r * .9, cy + 7.6]], m.hat); }
    else { dome(s, cx, cy - .8, r * 1.06, r * .96, m.hat); s.poly([[cx - r * 1.04, cy - 1], [cx - r * .7, cy - 1], [cx - r * .78, cy + 7.6], [cx - r * 1.08, cy + 7]], m.hat); s.poly([[cx + r * 1.04, cy - 1], [cx + r * .7, cy - 1], [cx + r * .78, cy + 7.6], [cx + r * 1.08, cy + 7]], m.hat); }
    relight(s, m.hat, cx - 3, cy - 8, r + 3, r + 2); s.line(cx - r, cy - 4.4, cx + r, cy - 4.4, m.belt, 2);
    if (side) { s.ell(cx + 3.6, cy - 5, 2.6, 2.4, m.buckle); s.ell(cx + 3.6, cy - 5, 1.6, 1.5, m.x2, { flat: 3 }); }
    else { for (const d of [-1, 1]) { s.ell(cx + d * 3.8, cy - 5, 2.8, 2.5, m.buckle); s.ell(cx + d * 3.8, cy - 5, 1.7, 1.5, m.x2, { flat: 3 }); } }
    return; }
  if (k === 'candle') { candleHat(s, m, side ? cx - .6 : cx, cy, r); return; }
  if (k === 'crown') { const x0 = side ? cx - .6 : cx, y0 = cy - r * .78, w = side ? 5.4 : 7; s.poly([[x0 - w, y0 + 2], [x0 - w - .6, y0 - 4], [x0 - w * .5, y0 - 1.4], [x0, y0 - 5.6], [x0 + w * .5, y0 - 1.4], [x0 + w + .6, y0 - 4], [x0 + w, y0 + 2]], m.glowM); s.edges(m.glowM); return; }
  if (k === 'icecrown') { const x0 = side ? cx - .6 : cx, y0 = cy - r * .7; for (const [dx, h] of (side ? [[-5, 4], [-1.6, 6.4], [2, 5], [5, 3.4]] : [[-6.4, 3.6], [-3.4, 5.6], [0, 7.4], [3.4, 5.6], [6.4, 3.6]])) s.poly([[x0 + dx - 1.6, y0 + 2], [x0 + dx, y0 - h], [x0 + dx + 1.6, y0 + 2]], m.x3);
    s.ell(x0, y0 + 1.6, side ? 8 : 9, 1.8, m.x3); s.edges(m.x3); }
};

/* the bandana's knot is tied at the back, as the side view shows it (views matched 12 Dec 2026): from the front only
   its tails show, hanging behind the head and peeping out past the ear on one side */
const hatBack = (s, m0, o, B) => { if (o.hat !== 'bandana') return; const m = headM(m0), cx = 32, cy = B.hy, r = B.hr;
  s.poly([[cx + r * .5, cy - 1.4], [cx + r * 1.2, cy + 2.4], [cx + r * 1.36, cy + 5.6], [cx + r * 1.12, cy + 6.6], [cx + r * .6, cy + 3]], m.hat); relight(s, m.hat, cx + r * .8, cy, 5, 7, { max: 3 }); };

/* ---- beards ---- */
const beard = (s, m, o, B, side) => { if (!o.beard) return; const cy = B.hy, st = o.beardStyle || 'full';
  if (side) { const cx = 30;
    if (st === 'long') s.poly([[cx - .4, cy + 3.6], [cx + 3, cy + 4.6], [cx + 9.8, cy + 4.2], [cx + 9, cy + 9], [cx + 6.4, cy + 17], [cx + 4, cy + 21], [cx + 2.6, cy + 13], [cx - .4, cy + 8]], m.beard);
    else if (st === 'braid') { s.poly([[cx - .4, cy + 3.6], [cx + 3, cy + 4.8], [cx + 9.8, cy + 4.4], [cx + 9, cy + 9], [cx + 5, cy + 12], [cx + 1, cy + 9]], m.beard); tube(s, [[cx + 6, cy + 10], [cx + 7.4, cy + 16], [cx + 7, cy + 20]], 1.8, 1.2, m.beard); }
    else s.poly([[cx - .4, cy + 3.6], [cx + 3, cy + 4.8], [cx + 9.8, cy + 4.4], [cx + 9.2, cy + 8], [cx + 6.4, cy + 11], [cx + 2, cy + 10.4], [cx - .2, cy + 7]], m.beard);
    relight(s, m.beard, cx + 2, cy + 2, 10, 12, { max: 3 }); contact(s, m.beard, m.face, 1); return; }
  const cx = 32;
  const top = [[cx - 8.8, cy + 2.6], [cx - 4.6, cy + 4.2], [cx, cy + 3.6], [cx + 4.6, cy + 4.2], [cx + 8.8, cy + 2.6]];
  if (st === 'long') s.poly([...top, [cx + 8.4, cy + 8], [cx + 4.4, cy + 17], [cx, cy + 22], [cx - 4.4, cy + 17], [cx - 8.4, cy + 8]], m.beard);
  else if (st === 'braid') { s.poly([...top, [cx + 8.4, cy + 7], [cx + 4, cy + 11], [cx - 4, cy + 11], [cx - 8.4, cy + 7]], m.beard);
    tube(s, [[cx - 3, cy + 10], [cx - 3.6, cy + 16], [cx - 3, cy + 20]], 1.8, 1.2, m.beard); tube(s, [[cx + 3, cy + 10], [cx + 3.6, cy + 16], [cx + 3, cy + 20]], 1.8, 1.2, m.beard); }
  else s.poly([...top, [cx + 8.4, cy + 6.6], [cx + 4.6, cy + 10.4], [cx, cy + 11.4], [cx - 4.6, cy + 10.4], [cx - 8.4, cy + 6.6]], m.beard);
  relight(s, m.beard, cx - 3, cy + 1, 12, 14, { max: 3 }); contact(s, m.beard, m.face, 1);
  /* the moustache over the mouth */
  s.poly([[cx - 5.4, cy + 5.6], [cx - 2.6, cy + 3.8], [cx, cy + 4.4], [cx + 2.6, cy + 3.8], [cx + 5.4, cy + 5.6], [cx + 2.4, cy + 5.4], [cx, cy + 5.8], [cx - 2.4, cy + 5.4]], m.beard); s.edges(m.beard); };

/* ---- weapons and things held: in the right hand (x, y); side views point them right ---- */
const held = (s, m, o, x, y, side) => { const w = o.weapon; if (!w) return;
  if (w === 'dagger') { if (side) knife(s, m, x + .6, y + .2, 1, -.18, 10); else knife(s, m, x + .6, y - .8, .5, -1, 9); return; }
  if (w === 'cutlass' || w === 'sword') { const bl = o.flame ? m.glowM : w === 'sword' && o.bladeCol ? m.blade : m.steel;
    if (side) { if (w === 'cutlass') tube(s, [[x + 1, y - .2], [x + 7, y - 1.6], [x + 12.4, y - 4], [x + 16.6, y - 8]], 1.5, .45, bl); else tube(s, [[x + 1, y - .4], [x + 16.6, y - 7.8]], 1.35, .55, bl);
      s.edges(bl); tube(s, [[x + .6, y - 3], [x + .6, y + 3]], .8, .8, m.buckle); if (w === 'cutlass') tube(s, [[x - .4, y + 2.6], [x + 2.4, y + 2.6], [x + 2.6, y - 1.4]], .45, .45, m.buckle); return; }
    if (w === 'cutlass') tube(s, [[x + .4, y - 1.6], [x + 2.4, y - 8], [x + 5.2, y - 14], [x + 7.2, y - 19]], 1.5, .45, bl); else tube(s, [[x + .4, y - 1.6], [x + 1.4, y - 20]], 1.35, .55, bl);
    s.edges(bl); tube(s, [[x - 2.6, y - 1.6], [x + 3, y - 1.6]], .8, .8, m.buckle); tube(s, [[x, y + 1.4], [x, y + 3.4]], .7, .7, m.grip); s.ell(x, y + 4, .9, .9, m.buckle); return; }
  if (w === 'axe' || w === 'pick') { if (side) { tube(s, [[x - 3, y + 2.6], [x + 9, y - 7]], .9, .9, m.wood);
      if (w === 'axe') { s.poly([[x + 6.4, y - 4.6], [x + 9.6, y - 11.4], [x + 13.6, y - 9.2], [x + 14.4, y - 3.4], [x + 11.6, y - 1.2], [x + 8.4, y - 2.8]], m.steel); s.edges(m.steel); }
      else tube(s, [[x + 3.6, y - 12], [x + 9, y - 7], [x + 14.6, y - 4.4], [x + 17, y - 4.6]], .55, 1.3, m.steel);
      return; }
    tube(s, [[x, y + 6], [x, y - 16]], .9, .9, m.wood);
    if (w === 'axe') { s.poly([[x, y - 15.6], [x + 4.6, y - 19], [x + 8.6, y - 16], [x + 9.2, y - 9.6], [x + 6, y - 7], [x, y - 9.6]], m.steel); s.edges(m.steel); }
    else { tube(s, [[x - 7.6, y - 12], [x, y - 16.4], [x + 7.6, y - 12.4]], .5, .5, m.steel); tube(s, [[x - 3, y - 15], [x, y - 16.6], [x + 3, y - 15]], 1.2, 1.2, m.steel); }
    return; }
  if (w === 'club') { if (side) tube(s, [[x - 1, y + 1.4], [x + 6, y - 4], [x + 12, y - 9.6]], 1.2, 2.8, m.wood); else tube(s, [[x - .6, y + 3], [x + 1.6, y - 6], [x + 3.6, y - 16]], 1.2, 2.8, m.wood);
    relight(s, m.wood, x + 2, y - 10, 8, 12); return; }
  if (w === 'staff') { const top = o.staffTop || 'orb', sx = side ? x + 1.4 : x + .6, y0 = side ? 13 : 14;
    tube(s, [[sx, 59], [sx, y0 + 3]], .95, .95, m.wood);
    if (top === 'orb') { tube(s, [[sx - 2.6, y0 + 4], [sx - 2.2, y0 + .4], [sx, y0 - 1]], .55, .55, m.wood); tube(s, [[sx + 2.6, y0 + 4], [sx + 2.2, y0 + .4], [sx, y0 - 1]], .55, .55, m.wood); s.ell(sx, y0 + 1.4, 2.8, 2.8, m.orb); }
    else if (top === 'brazier') { s.poly([[sx - 3.6, y0 + .6], [sx + 3.6, y0 + .6], [sx + 2.2, y0 + 4], [sx - 2.2, y0 + 4]], m.metal); s.edges(m.metal); s.poly([[sx - 3, y0 + .8], [sx - 1.8, y0 - 4], [sx - .4, y0 - 1.6], [sx + .8, y0 - 6.6], [sx + 2.2, y0 - 1.4], [sx + 3, y0 + .8]], m.glowM); }
    else if (top === 'bulb') { tube(s, [[sx, y0 + 3], [sx - 2, y0], [sx - 1, y0 - 3]], .9, .7, m.wood); s.ell(sx + 1.4, y0 - 1, 2.6, 3, m.orb); }
    else if (top === 'gnarl') { tube(s, [[sx, y0 + 3], [sx + 2.4, y0 - 1], [sx + .6, y0 - 4]], 1.1, .6, m.wood); tube(s, [[sx, y0 + 2], [sx - 2.4, y0 - 2]], .7, .5, m.wood); }
    return; }
  if (w === 'gaff') { if (side) { tube(s, [[x - 4, y + 3.6], [x + 11, y - 6]], .85, .85, m.wood); tube(s, [[x + 11, y - 6], [x + 13.6, y - 8.6], [x + 16.4, y - 8], [x + 17, y - 5], [x + 15.4, y - 3]], .55, .4, m.steel); }
    else { tube(s, [[x, y + 7], [x, y - 17]], .85, .85, m.wood); tube(s, [[x, y - 17], [x, y - 20.6], [x + 2.6, y - 22.6], [x + 5, y - 21], [x + 5, y - 18], [x + 3.4, y - 16.4]], .55, .4, m.steel); }
    return; }
  if (w === 'pitchfork') { if (side) { tube(s, [[x - 4, y + 3], [x + 10, y - 5]], .8, .8, m.wood); tube(s, [[x + 9.4, y - 9], [x + 10.6, y - 1.6]], .55, .55, m.metal);
      for (const t of [-3.4, 0, 3.4]) tube(s, [[x + 10, y - 5 + t * .7], [x + 15.4, y - 7 + t]], .5, .3, m.metal); }
    else { tube(s, [[x, y + 7], [x, y - 14]], .8, .8, m.wood); tube(s, [[x - 3.6, y - 14], [x + 3.6, y - 14]], .55, .55, m.metal); for (const t of [-3.4, 0, 3.4]) tube(s, [[x + t, y - 14], [x + t, y - 20]], .55, .3, m.metal); }
    return; }
  if (w === 'anchor') { const ax = side ? x + 5 : x + 1.4, ay = side ? y + 11 : y + 10; for (let i = 0; i < 4; i++) s.ell(side ? x + 1 + i * 1.1 : x + .3, y + 2 + i * 2, 1, 1.1, m.metalD, { flat: i % 2 ? 1 : 3 });
    tube(s, [[ax, ay - 3], [ax, ay + 5]], .9, .9, m.metal); tube(s, [[ax - 2.4, ay - 1.6], [ax + 2.4, ay - 1.6]], .6, .6, m.metal); s.ell(ax, ay - 4, 1.3, 1.3, m.metal);
    tube(s, [[ax - 4.4, ay + 2], [ax - 3.4, ay + 4.6], [ax, ay + 6], [ax + 3.4, ay + 4.6], [ax + 4.4, ay + 2]], .7, .7, m.metal); return; }
  if (w === 'kite') { const kx = side ? 56 : 54, ky = side ? 9 : 8; stroke(s, x + .4, y - .6, kx - 1, ky + 6, '#e8e0c8', .3);
    s.poly([[kx, ky - 6], [kx + 4.4, ky], [kx, ky + 7], [kx - 4.4, ky]], m.x1); s.edges(m.x1); s.line(kx, ky - 6, kx, ky + 7, m.x2, 1); s.line(kx - 4.4, ky, kx + 4.4, ky, m.x2, 1);
    tube(s, [[kx, ky + 7], [kx - 1.6, ky + 11], [kx + .6, ky + 15]], .35, .35, m.x2); for (const [a, b] of [[kx - 1.4, ky + 10.4], [kx - .2, ky + 13.6]]) s.ell(a, b, 1.2, .8, m.tabard); return; }
  if (w === 'bindle') { if (side) { tube(s, [[x - 1, y + 2], [x + 6, y - 9], [x + 8, y - 13]], .7, .7, m.wood); s.ell(x + 9.4, y - 14.6, 4, 3.6, m.x1); }
    else { tube(s, [[x - .6, y + 2], [x + 3, y - 10], [x + 4.6, y - 15]], .7, .7, m.wood); s.ell(x + 5.6, y - 17, 4, 3.6, m.x1); } relight(s, m.x1, x + 4, y - 18, 6, 6); return; }
  if (w === 'biscuit') { const bx = side ? x + 3 : x + .4, by = side ? y - 1.4 : y - 2.6; s.ell(bx, by, 3.2, 3.2, m.x1); return; }
  if (w === 'snowball') { const bx = side ? x + 3 : x + .4, by = side ? y - 1.6 : y - 2.8; s.ell(bx, by, 3, 3, m.x3); return; }
};
/* marks on held things after the outline (a biscuit's crumbs, a kite's bows) */
const heldMarks = (s, o, x, y, side) => { const w = o.weapon;
  if (w === 'biscuit') { const bx = side ? x + 3 : x + .4, by = side ? y - 1.4 : y - 2.6; for (const [a, b] of [[-1.2, -1], [1, -.6], [-.2, 1.2], [1.4, 1.2]]) fe(s, bx + a, by + b, .35, .35, '#8a5a2a'); }
  if (w === 'bindle') { const bx = side ? x + 9.4 : x + 5.6, by = side ? y - 14.6 : y - 17; for (const [a, b] of [[-1.6, -1], [1.2, -1.6], [0, 1], [2, 1.2], [-2, 1.4]]) fe(s, bx + a, by + b, .45, .45, '#f0e8d8'); }
};

/* ---------- the body, front ---------- */
const bodyFront = (s, m, o, B) => { const cx = 32, W = B.W, sh = B.sh, hip = B.hip, lt = B.legTop, lx = B.legX, lw = B.legW, t = o.torso || 'tunic';
  const sleeve = o.sleeve === 'shirt' ? m.shirt : o.sleeve === 'metal' ? m.metal : o.sleeve === 'rag' ? m.rag : o.sleeve === 'skin' ? m.skin : m.coat;
  /* behind: a cape, a shroud, wings, a tail */
  if (o.cape) s.poly([[cx - W - 1, sh], [cx + W + 1, sh], [cx + W + 6, 59.2], [cx + W / 2, 57.6], [cx, 59.4], [cx - W / 2, 57.6], [cx - W - 6, 59.2]], m.capeD);
  if (o.wings) { for (const d of [-1, 1]) { s.poly([[cx + d * 6, sh + 2], [cx + d * 22, sh - 9], [cx + d * 26, sh - 4], [cx + d * 23, sh + 4], [cx + d * 25, sh + 10], [cx + d * 19, sh + 8], [cx + d * 18, sh + 14], [cx + d * 7, sh + 9]], m.x2); s.edges(m.x2);
    tube(s, [[cx + d * 6, sh + 2], [cx + d * 22, sh - 9]], 1, .6, m.x2); } }
  /* the sky pirate's scarf streams out behind in the wind, as the side view shows it: from the front its tail flies out
     past the shoulder (views matched 12 Dec 2026) */
  if (o.scarf) { tube(s, [[cx - 3, sh + 1], [cx - W - 4, sh + 1.6], [cx - W - 9, sh + 4], [cx - W - 12, sh + 4.6]], 1.9, 1.2, m.tabard); relight(s, m.tabard, cx - W - 8, sh - 1, 10, 6, { max: 3 }); }
  if (o.tail) tube(s, [[cx + 4, hip], [cx + 12, hip + 4], [cx + 17, hip + 1], [cx + 18, hip - 5]], 1.3, .7, m.skin);
  if (o.tail) s.poly([[cx + 18, hip - 9], [cx + 21, hip - 4.6], [cx + 18, hip - 3], [cx + 15.4, hip - 4.6]], m.skin);
  /* legs */
  const lg = o.legs || 'trou', L = cx - lx - lw / 2, R = cx + lx - lw / 2;
  if (lg === 'bones') { for (const x of [cx - lx, cx + lx]) { tube(s, [[x, lt], [x, 55.4]], 1.1, 1, m.bone); s.ell(x, 51, 1.6, 1.4, m.bone); s.ell(x + (x < cx ? -1 : 1), 57.4, 3.4, 1.6, m.bone); } }
  else if (lg === 'robe') { s.ell(cx - lx, 58, 3.6, 2, m.boot); s.ell(cx + lx, 58, 3.6, 2, m.boot); }
  else if (lg === 'claw') { for (const x of [cx - lx, cx + lx]) { tube(s, [[x, lt], [x, 55]], lw / 2, lw / 2.4, m.trou); s.ell(x + (x < cx ? -1 : 1), 57.4, 3.6, 2, m.skin); } }
  else { const legM = lg === 'greave' ? m.metal : m.trou;
    s.rect(L, lt, lw, 55 - lt, legM); if (lg === 'peg') { s.rect(R, lt, lw, 50 - lt, legM); tube(s, [[R + lw / 2, 49.4], [R + lw / 2, 58.6]], 1.6, 1.1, m.wood); }
    else s.rect(R, lt, lw, 55 - lt, legM);
    const bootM = lg === 'bare' ? m.skin : lg === 'greave' ? m.metal : m.boot;
    if (lg === 'greave') { s.ell(L + lw / 2, 50.6, 3.2, 2.4, m.metal); s.ell(R + lw / 2, 50.6, 3.2, 2.4, m.metal); }
    if (lg === 'bare') { s.rect(L, 51, lw, 1.4, m.trouD); s.rect(R, 51, lw, 1.4, m.trouD); s.rect(L + .6, 52, lw - 1.2, 4, m.skin); s.rect(R + .6, 52, lw - 1.2, 4, m.skin); }
    s.ell(L + lw / 2 - .6, 57, 4.4, 3, bootM); s.rect(L - .4, 53, lw + 2, 3, bootM);
    if (lg !== 'peg') { s.ell(R + lw / 2 + .6, 57, 4.4, 3, bootM); s.rect(R - .4, 53, lw + 2, 3, bootM); } }
  /* the torso */
  const top = sh, bot = hip, wl = W, wr = W;
  if (t === 'robe') { s.poly([[cx - wl, top], [cx + wr, top], [cx + wr + 5, 57.6], [cx - wl - 5, 57.6]], m.coat); s.edges(m.coat); if (o.hem) for (let x = cx - wl - 4; x < cx + wr + 4; x += 3.4) s.poly([[x, 56.6], [x + 1.7, 59.4], [x + 3.4, 56.6]], m.coat); }
  else if (t === 'ribs') { tube(s, [[cx, top], [cx, bot - 2]], 1.1, 1, m.bone); for (let i = 0; i < 4; i++) { const y = top + 2.4 + i * 3; tube(s, [[cx - 1, y], [cx - 6.4 + i * .5, y + 1.4], [cx - 5.6 + i * .5, y + 3]], .75, .6, m.bone); tube(s, [[cx + 1, y], [cx + 6.4 - i * .5, y + 1.4], [cx + 5.6 - i * .5, y + 3]], .75, .6, m.bone); }
    s.ell(cx, bot - 1.4, 5.6, 2.6, m.bone); tube(s, [[cx - 8, top + .6], [cx + 8, top + .6]], .9, .9, m.bone); }
  else if (t === 'armour') { slab(s, [[cx - wl, top], [cx + wr, top], [cx + wr + 1.5, bot], [cx - wl - 1.5, bot]], m.metalD);
    s.poly([[cx - wl + .6, top], [cx + wr - .6, top], [cx + wr, top + 9], [cx + 5.4, top + 13], [cx, top + 14.4], [cx - 5.4, top + 13], [cx - wl, top + 9]], m.metal); soft(s, m.metal, cx - 3, top + 3, wl + 2, 12); s.edges(m.metal);
    s.line(cx, top + 1, cx, top + 13.6, m.metal, 3); for (const y of [B.belt + 3.4, B.belt + 6.2]) s.poly([[cx - wl - 1, y], [cx + wr + 1, y], [cx + wr + 1.6, y + 2.6], [cx - wl - 1.6, y + 2.6]], m.metal);
    s.edges(m.metal); if (o.cracks) for (const pts of [[[cx - 5, top + 3], [cx - 3.4, top + 6], [cx - 5.4, top + 9]], [[cx + 4, top + 2], [cx + 5.4, top + 5.6], [cx + 3.4, top + 8.4], [cx + 4.4, top + 11]]]) tube(s, pts, .45, .35, m.glowM, { flat: 3 }); }
  else { const hb = t === 'coat' ? bot + 3.4 : bot; slab(s, [[cx - wl, top], [cx + wr, top], [cx + wr + 1.5, hb], [cx - wl - 1.5, hb]], m.coat); }
  if (t === 'rags' || o.rags) { for (let x = cx - wl - 1; x < cx + wr; x += 3) s.poly([[x, bot - .4], [x + 1.4, bot + 2.6 + hash(x, 3) * 2], [x + 3, bot - .4]], m.coat); }
  if (t === 'coat') { s.poly([[cx - 4, top], [cx + 4, top], [cx, top + 9]], m.shirt); s.line(cx, top + 9, cx, bot + 3.4, m.coatD, 1); s.edges(m.coat); }
  if (t === 'jumper') { s.poly([[cx - 6.6, top - .4], [cx + 6.6, top - .4], [cx + 5, top + 4], [cx, top + 7.6], [cx - 5, top + 4]], m.shirt); s.poly([[cx - 2.4, top + 3.2], [cx + 2.4, top + 3.2], [cx, top + 7]], m.coatD); s.ell(cx, top + 6.6, 1.6, 1.2, m.tabard); }
  if (t === 'armour' && o.tabard !== false) { s.poly([[cx - 4, B.belt + 2], [cx + 4, B.belt + 2], [cx + 4.6, bot + 6], [cx, bot + 7.6], [cx - 4.6, bot + 6]], m.tabard); s.edges(m.tabard); }
  if (o.mantle) { for (let i = 0; i < 7; i++) { const x = cx - W - 1 + i * (2 * W + 2) / 6; s.ell(x, top + 1.4 + (i % 2) * .8, 3.4, 3.2, m.x1); } fur(s, m.x1, 1, [cx - W - 5, top - 3, cx + W + 5, top + 6], .9, 4); }
  if (o.collar) { s.poly([[cx - W + 1, top - 1], [cx - W - 2, top - 6], [cx - 4, top + 2]], m.coat); s.poly([[cx + W - 1, top - 1], [cx + W + 2, top - 6], [cx + 4, top + 2]], m.coat); s.edges(m.coat); }
  if (o.sash) { s.poly([[cx - W, top + 1], [cx - W + 3.4, top - .4], [cx + W + 1.4, bot - 2], [cx + W - 2, bot + .8]], m.x1); s.edges(m.x1); }
  if (o.scarf) s.ell(cx, top + .4, 6, 2.6, m.tabard);
  if (t !== 'robe' && t !== 'ribs' && o.belt !== false) { s.rect(cx - W - .5, B.belt, 2 * W + 1, 3, m.belt); s.rect(cx - 1.5, B.belt, 3, 3, m.buckle); }
  if (t === 'robe' && o.belt !== false) { s.rect(cx - W + .5, B.belt, 2 * W - 1, 2.4, m.belt); }
  if (o.keg) { s.ell(cx - W - .6, B.belt + 5, 3.6, 4.2, m.wood); s.line(cx - W - 4, B.belt + 3.4, cx - W + 2.8, B.belt + 3.4, m.metalD, 1); s.line(cx - W - 4, B.belt + 6.6, cx - W + 2.8, B.belt + 6.6, m.metalD, 1); }
  if (o.pouch) s.ell(cx + W - 3, B.belt + 4.6, 2.6, 2.8, m.x1);
  const torsoM = t === 'ribs' || t === 'armour' ? null : m.coat; if (torsoM) relight(s, torsoM, cx - 4, top + 1, W * 2, 20, { max: 3 });
  /* arms and hands */
  const handM = o.sleeve === 'metal' ? m.metal : o.hands === 'bone' ? m.bone : m.skin, ax = W + 1, hy = B.belt + 4;
  /* views matched 12 Dec 2026 (owner: "the same pose in both views"): the side view's pose is the one. The weapon arm
     is bent with the fist forward at the side view's hand height (sh + 10), so the front shows the same guard the side
     does (the upper arm down to the elbow, the forearm coming toward us); the zombie's arms reach toward us, hands in
     front of the chest at the side view's height */
  const RYs = sh + 10.2;
  if (t === 'ribs') { tube(s, [[cx - 8, top + 1], [cx - 10, top + 8], [cx - 10.4, hy - 1]], .9, .8, m.bone); tube(s, [[cx + 8, top + 1], [cx + 10.6, top + 7], [cx + 11.6, RYs - .6]], .9, .8, m.bone); }
  else if (o.reach) { for (const d of [-1, 1]) { tube(s, [[cx + d * (W - 1), top + 2], [cx + d * (W - .6), top + 4.4], [cx + d * (W - 2.2), top + 5.6]], 3, 3.4, sleeve); s.ell(cx + d * (W - 2.2), top + 5.8, 3.6, 3.4, sleeve); } contact(s, sleeve, m.coat, 1); }
  else { tube(s, [[cx - W + 1, top + 2], [cx - W - 2, top + 10], [cx - ax - 2, hy - 2]], 3, 2.6, sleeve); tube(s, [[cx + W - 1, top + 2], [cx + W + 2.4, top + 7.4], [cx + W + 2.8, RYs - 1]], 3, 2.8, sleeve); }
  if (sleeve === m.metal) { s.ell(cx - (W + 2.2), top + 10, 2.2, 1.8, m.metal); s.ell(cx + W + 2.6, top + 7.6, 2.2, 1.8, m.metal); }
  else if (sleeve !== m.coat) relight(s, sleeve, cx - 4, top + 1, W * 2 + 6, 20, { max: 3 }); else contact(s, m.coat, m.coat, 2);
  if (o.pauldron) for (const d of [-1, 1]) { s.ell(cx + d * (W + .4), top + 4.4, 4.4, 2.8, m.metal); s.ell(cx + d * W, top + 1.4, 5, 3.8, m.metal); soft(s, m.metal, cx + d * W - 2, top - 1, 6, 5); }
  const RX = t === 'ribs' ? cx + 11.8 : o.reach ? cx + W - 2.6 : cx + ax + 2, RY = t === 'ribs' ? RYs : o.reach ? top + 6.8 : RYs;
  if (!o.reach) held(s, m, o, RX, RY, false);
  if (t === 'ribs') { s.ell(cx - 10.4, hy, 1.6, 1.6, m.bone); s.ell(RX, RY, 1.6, 1.6, m.bone); }
  else if (o.reach) { s.ell(cx - W + 2.6, top + 6.8, 2.7, 2.6, handM); s.ell(RX, RY, 2.7, 2.6, handM); contact(s, handM, sleeve, 1); }
  else { s.ell(cx - ax - 2, hy - .6, 2.4, 2.2, handM); s.ell(RX, RY, 2.4, 2.2, handM); }
  return [RX, RY]; };

/* ---------- the body, side (facing right; the bandit's stride) ---------- */
const bodySide = (s, m, o, B) => { const t = o.torso || 'tunic', W = B.W, sh = B.sh, hip = B.hip, lt = B.legTop, st = B === BUILD.stout || B === BUILD.small ? .8 : 1;
  const sleeve = o.sleeve === 'shirt' ? m.shirt : o.sleeve === 'metal' ? m.metal : o.sleeve === 'rag' ? m.rag : o.sleeve === 'skin' ? m.skin : m.coat;
  const x0 = 31 - W * .72, x1 = 31 + W * .72, by = B.belt;
  if (o.cape) s.poly([[x0 + 1, sh - .4], [x0 + 6, sh - .4], [x0 + 3, 58], [x0 - 4, 59.2], [x0 - 8, 57], [x0 - 9, 52]], m.capeD);
  if (o.wings) { s.poly([[x0 + 4, sh + 2], [x0 - 10, sh - 10], [x0 - 15, sh - 6], [x0 - 12, sh + 2], [x0 - 15, sh + 7], [x0 - 9, sh + 6], [x0 - 8, sh + 12], [x0 + 3, sh + 9]], m.x2); s.edges(m.x2); tube(s, [[x0 + 4, sh + 2], [x0 - 10, sh - 10]], 1, .6, m.x2); }
  if (o.tail) { tube(s, [[x0 + 1, hip - 2], [x0 - 6, hip + 2], [x0 - 11, hip - 1], [x0 - 12, hip - 6]], 1.3, .7, m.skin); s.poly([[x0 - 12, hip - 10], [x0 - 9.6, hip - 5.6], [x0 - 12, hip - 4], [x0 - 14.6, hip - 6]], m.skin); }
  if (o.lizardTail) tube(s, [[x0 + 2, hip - 2], [x0 - 5, hip + 4], [x0 - 11, hip + 9], [x0 - 15, hip + 10.4]], 3, .8, m.skin);
  /* back arm, in shadow */
  if (t === 'ribs') tube(s, [[x0 + 3, sh + 1], [x0 + 1, sh + 7], [x0 + 1.4, by]], .9, .8, m.boneD);
  else if (!o.reach) { tube(s, [[x0 + 3, sh], [x0 - 1, sh + 7], [x0 - 1, by]], 2.6, 2.3, o.sleeve === 'metal' ? m.metalD : m.coatD); s.ell(x0 - 1, by + 1.4, 2.1, 2, o.sleeve === 'metal' ? m.metalD : m.skinD); }
  else { tube(s, [[x0 + 5, sh + 1], [x0 + 12, sh + 4], [x0 + 19, sh + 5]], 2.5, 2.2, o.sleeve === 'rag' ? m.ragD : m.coatD); s.ell(x0 + 20, sh + 5.4, 2.2, 2.1, m.skinD); }
  /* legs mid-stride: the back one in shadow */
  const lg = o.legs || 'trou';
  if (lg === 'bones') { tube(s, [[x0 + 4, lt], [x0 + 1, 51], [x0, 56]], 1.1, 1, m.boneD); s.ell(x0 - .6, 57.6, 3, 1.4, m.boneD); tube(s, [[x0 + 7, lt], [x0 + 10, 51], [x0 + 12, 56]], 1.1, 1, m.bone); s.ell(x0 + 13.4, 57.6, 3.2, 1.5, m.bone); s.ell(x0 + 10, 51, 1.5, 1.4, m.bone); }
  else if (lg === 'robe') { s.ell(x0 + 1, 58, 3.4, 1.9, m.boot); s.ell(x1 + 2, 58, 3.8, 2, m.boot); }
  /* clawed feet (the kobold, the imp), as the front view has them: bare scaled feet, toes forward */
  else if (lg === 'claw') { tube(s, [[x0 + 5, lt - 1], [x0 + 1, lt + 4], [x0, 55]], 2.8 * st + .2, 2.4 * st, m.trouD); s.ell(x0 + .6, 57.4, 3.8, 2, m.skinD);
    tube(s, [[x0 + 9, lt - 1], [x0 + 13, lt + 4], [x0 + 15, 55]], 2.9 * st + .2, 2.5 * st, m.trou); s.ell(x0 + 16.4, 57.4, 4, 2.1, m.skin); }
  else { const lb = lg === 'greave' ? m.metalD : m.trouD, lf = lg === 'greave' ? m.metal : m.trou, bootM = lg === 'bare' ? m.skin : lg === 'greave' ? m.metalD : m.boot;
    tube(s, [[x0 + 5, lt - 1], [x0 + 1, lt + 4], [x0, 54]], 2.8 * st + .2, 2.5 * st + .2, lb); s.ell(x0 - .5, 57, 4, 2.8, lg === 'bare' ? m.skinD : bootM); s.rect(x0 - 3.5, 53, 6, 3, lg === 'bare' ? m.skinD : bootM);
    if (lg === 'peg') tube(s, [[x0 + 9, lt - 1], [x0 + 12, lt + 4]], 2.9, 2.6, lf), tube(s, [[x0 + 12, lt + 4], [x0 + 13.4, 58.6]], 1.6, 1.1, m.wood);
    else { tube(s, [[x0 + 9, lt - 1], [x0 + 13, lt + 4], [x0 + 15, 54]], 2.9 * st + .2, 2.6 * st + .2, lf); s.ell(x0 + 17, 57, 4.4, 2.9, bootM); s.rect(x0 + 12.5, 53, 6, 3, bootM); }
    if (lg === 'bare') { s.rect(x0 + 12, 50.6, 5.6, 1.4, m.trouD); s.rect(x0 - 3, 50.6, 5.6, 1.4, m.trouD); }
    if (lg === 'greave') s.ell(x0 + 13.6, lt + 4.4, 2.8, 2.4, m.metal); }
  /* torso */
  if (t === 'robe') { s.poly([[x0, sh], [x1, sh], [x1 + 5, 57.6], [x0 - 4, 57.6]], m.coat); s.edges(m.coat); if (o.hem) for (let x = x0 - 3; x < x1 + 4; x += 3.4) s.poly([[x, 56.6], [x + 1.7, 59.4], [x + 3.4, 56.6]], m.coat); }
  else if (t === 'ribs') { tube(s, [[x0 + 4, sh], [x0 + 3, sh + 8], [x0 + 4.4, hip - 2]], 1.1, 1, m.bone); for (let i = 0; i < 4; i++) { const y = sh + 2.4 + i * 3; tube(s, [[x0 + 4, y], [x0 + 9 - i * .4, y + 1], [x0 + 10 - i * .6, y + 3]], .75, .6, m.bone); } s.ell(x0 + 5, hip - 1.4, 4.4, 2.6, m.bone); }
  else if (t === 'armour') { slab(s, [[x0, sh], [x1, sh], [x1 + 1.5, hip], [x0 - 1, hip]], m.metalD);
    s.poly([[x0 + 1, sh], [x1 - 1, sh], [x1 + 2, sh + 6], [x1 + 1.4, sh + 12], [x0 + 6, sh + 14.4], [x0 + .4, sh + 12]], m.metal); soft(s, m.metal, x1 - 4, sh + 3, 10, 12); s.edges(m.metal);
    for (const y of [by + 3.4, by + 6.2]) s.poly([[x0 - 1, y], [x1 + 1.4, y], [x1 + 2, y + 2.6], [x0 - 1.6, y + 2.6]], m.metal); s.edges(m.metal);
    if (o.cracks) tube(s, [[x1 - 3, sh + 2], [x1 - 1.4, sh + 5.6], [x1 - 3.4, sh + 8.4], [x1 - 2, sh + 11]], .45, .35, m.glowM, { flat: 3 }); }
  else { const hb = t === 'coat' ? hip + 3.4 : hip; slab(s, [[x0, sh], [x1, sh], [x1 + 1.5, hb], [x0 - 1, hb]], m.coat);
    if (t === 'coat') { s.poly([[x0 - 1, hip], [x0 + 3, hip], [x0 - 3, hip + 6], [x0 - 5, hip + 5]], m.coat); s.poly([[x1 - 3.4, sh], [x1, sh], [x1 + .6, sh + 8], [x1 - 2.2, sh + 7]], m.shirt); }
    s.edges(m.coat); }
  if (t === 'rags' || o.rags) for (let x = x0 - 1; x < x1; x += 3) s.poly([[x, hip - .4], [x + 1.4, hip + 2.6 + hash(x, 5) * 2], [x + 3, hip - .4]], m.coat);
  if (t === 'jumper') { s.poly([[x0 - 2, sh - 1], [x0 + 5, sh - 1], [x0 + 4, sh + 6], [x0 - 1.4, sh + 6.6]], m.shirt); s.poly([[x1 - 3, sh], [x1, sh], [x1 - 1, sh + 5]], m.shirt); }
  if (t === 'armour' && o.tabard !== false) { s.poly([[x1 - 4, by + 2], [x1 + .6, by + 2], [x1 + 2, hip + 6], [x1 - 3.4, hip + 7]], m.tabard); s.edges(m.tabard); }
  if (o.mantle) { for (let i = 0; i < 5; i++) s.ell(x0 + i * (x1 - x0) / 4, sh + 1 + (i % 2) * .8, 3.4, 3.2, m.x1); fur(s, m.x1, 1, [x0 - 5, sh - 3, x1 + 5, sh + 6], .9, 4); }
  if (o.collar) { s.poly([[x0 + 1, sh], [x0 - 1, sh - 7], [x0 + 6, sh + 1]], m.coat); s.edges(m.coat); }
  if (o.sash) { s.poly([[x0, sh + 1], [x0 + 3, sh], [x1 + 1.4, hip - 2], [x1 - 1.6, hip + .6]], m.x1); s.edges(m.x1); }
  if (o.scarf) { s.ell(x0 + 5, sh + .4, 5.4, 2.4, m.tabard); tube(s, [[x0 + 1, sh + 1], [x0 - 6, sh + 2], [x0 - 12, sh + 5]], 1.8, 1.2, m.tabard); }
  if (t !== 'robe' && t !== 'ribs' && o.belt !== false) { s.rect(x0 - 1, by, x1 - x0 + 2.5, 3, m.belt); s.rect(x1 - 3, by, 3, 3, m.buckle); }
  if (t === 'robe' && o.belt !== false) s.rect(x0 + .5, by, x1 - x0, 2.4, m.belt);
  if (o.keg) { s.ell(x0 + 1.4, by + 5, 3.6, 4.2, m.wood); s.line(x0 - 2, by + 3.4, x0 + 4.8, by + 3.4, m.metalD, 1); s.line(x0 - 2, by + 6.6, x0 + 4.8, by + 6.6, m.metalD, 1); }
  /* the pouch on the near hip, where the front view hangs it (views matched 12 Dec 2026) */
  if (o.pouch) s.ell(x0 + W * .72 + 2, by + 4.6, 2.5, 2.7, m.x1);
  /* the torso lit as one solid under the top-left light, as the front view's is (views matched 12 Dec 2026: the same
     shading in both views), before the near arm goes over it */
  if (t !== 'ribs' && t !== 'armour') { const F = A.POLISH_3D, rb = t === 'robe';
    if (F) F.form(s, [m.coat, m.shirt], (x0 + x1) / 2 - 1, (sh + hip) / 2 + (rb ? 4 : 0), (x1 - x0) / 2 + (rb ? 4 : 1.6), (hip - sh) / 2 + (rb ? 8 : 4), { spec: false, max: 3, hi: .56, clip: (px, py) => py > sh - 1 && py < (rb ? 60 : hip + 6) && px > x0 - 8 && px < x1 + 7 });
    else relight(s, m.coat, x0 + 2, sh + 1, 18, 20, { max: 3 }); }
  /* the near arm, forward, the weapon in the hand */
  const handM = o.sleeve === 'metal' ? m.metal : o.hands === 'bone' ? m.bone : m.skin;
  let hx = x1 + 6.4, hy2 = sh + 10.2;
  if (t === 'ribs') { tube(s, [[x0 + 5, sh + 1], [x0 + 8, sh + 6], [x1 + 4, sh + 9]], .9, .8, m.bone); hx = x1 + 5; hy2 = sh + 9.6; }
  else if (o.reach) { tube(s, [[x0 + 6, sh + 2], [x1 + 3, sh + 5], [x1 + 10, sh + 6]], 2.8, 2.5, sleeve); hx = x1 + 11.4; hy2 = sh + 6.4; }
  else tube(s, [[x0 + 7, sh + 2], [x1, sh + 8], [x1 + 5, sh + 10]], 2.8, 2.5, sleeve);
  /* (a coat sleeve over the coat is told by its tube's own light and the outline: a contact shadow of the coat on itself
     would sink every coat pixel to its darkest step, which left the side views a step darker than the fronts) */
  if (sleeve !== m.coat) { relight(s, sleeve, x0 + 4, sh + 1, 20, 18, { max: 3 }); contact(s, sleeve, m.coat, 1); }
  if (sleeve === m.metal) s.ell(x1 + .4, sh + 8, 2.2, 1.9, m.metal);
  if (o.pauldron) { s.ell(x0 + 6.4, sh + 4.4, 4.6, 2.8, m.metal); s.ell(x0 + 6, sh + 1.4, 5.2, 3.8, m.metal); soft(s, m.metal, x0 + 4, sh - 1, 6, 5); }
  held(s, m, o, hx, hy2, true);
  if (t === 'ribs') s.ell(hx, hy2, 1.6, 1.6, m.bone); else s.ell(hx, hy2, 2.3, 2.2, handM);
  return [hx, hy2]; };

/* ---------- faces, after the outline ---------- */
const faceFront = (s, o, B) => { const cx = 32, cy = B.hy, h = o.head || 'human', ey = cy + (o.eyeY || 0);
  if (h === 'skull') { fe(s, cx - 3.8, cy - .4, 2, 2.3, '#1e1418'); fe(s, cx + 3.8, cy - .4, 2, 2.3, '#1e1418'); if (o.glow) { glow(s, cx - 3.8, cy - .2, o.glow, .7, .8); glow(s, cx + 3.8, cy - .2, o.glow, .7, .8); }
    fe(s, cx, cy + 3, .9, 1.2, '#2a2024'); for (let i = -2; i <= 2; i++) stroke(s, cx + i * 1.4, cy + 5.2, cx + i * 1.4, cy + 7, '#6a6050', .25); stroke(s, cx - 3.6, cy + 6.1, cx + 3.6, cy + 6.1, '#6a6050', .25); return; }
  if (h === 'helm') { fe(s, cx, cy + .2, 7.4, 1.4, '#120c16'); glow(s, cx - 3.4, cy + .2, o.glow || '#ff8a3a', 1.1, .8); glow(s, cx + 3.4, cy + .2, o.glow || '#ff8a3a', 1.1, .8);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) fe(s, cx + d * 2.4, cy + 4 + i * 1.6, .45, .45, '#120c16'); return; }
  if (h === 'hood' && o.hoodDark) { fe(s, cx, cy + 1.2, B.hr * .84, B.hr * .8, '#1a0e10'); glow(s, cx - 3.2, cy + 1, o.glow, .8, .9); glow(s, cx + 3.2, cy + 1, o.glow, .8, .9); return; }
  if (o.glowEyes) { glow(s, cx - 3.8, ey + 1.4, o.glowEyes, .95, 1.15); glow(s, cx + 3.8, ey + 1.4, o.glowEyes, .95, 1.15); }
  else if (h === 'kobold') { for (const d of [-1, 1]) { fe(s, cx + d * 3.9, ey + .2, 1.25, 1.3, '#f0c040'); fe(s, cx + d * 3.9, ey + .4, .35, 1.1, '#1e1418'); fe(s, cx + d * 3.5, ey - .4, .4, .4, '#fff8d8');
    stroke(s, cx + d * 5.8, ey - 2, cx + d * 2.2, ey - 1.2, '#4a1a10', .5); } }
  else { if (!o.patch) peye(s, cx - 3.8, ey + 1, o.eye || {}); peye(s, cx + 3.8, ey + 1, o.eye || {}); }
  if (o.patch) { fe(s, cx - 3.8, ey + 1, 2.2, 2, '#1a1414'); stroke(s, cx - 9, ey - 3, cx + 6, ey - 4.6, '#1a1414', .35); }
  if (o.brows !== false && h !== 'kobold') { const bc = o.browCol || BROW, a = o.scowl ? 1 : -.2; stroke(s, cx - 5.6, ey - 1.6, cx - 2.2, ey - 1.6 + a * .8, bc, .45); stroke(s, cx + 5.6, ey - 1.6, cx + 2.2, ey - 1.6 + a * .8, bc, .45); }
  const my = cy + (o.beard ? 5.6 : 5.4);
  if (o.mouth === 'grin') { stroke(s, cx - 3.4, my, cx + 3.4, my, MOUTH, .45); stroke(s, cx - 3.4, my, cx - 4, my - .8, MOUTH, .35); stroke(s, cx + 3.4, my, cx + 4, my - .8, MOUTH, .35); fe(s, cx - 1.4, my + .7, .5, .6, TOOTH); fe(s, cx + 1.6, my + .7, .5, .6, TOOTH); }
  else if (o.mouth === 'open') { fe(s, cx, my + .4, 1.8, 1.3, MOUTH); fe(s, cx - .6, my - .2, .5, .4, TOOTH); }
  else if (o.mouth === 'fang') { stroke(s, cx - 2.6, my, cx + 2.6, my, MOUTH, .4); fe(s, cx - 1.6, my + .8, .4, .7, TOOTH); fe(s, cx + 1.6, my + .8, .4, .7, TOOTH); }
  else if (o.mouth !== false && !o.beard && !(h === 'hood' && o.hoodMask)) stroke(s, cx - 1.6, my, cx + 1.6, my + .2, MOUTH, .4);
  if (h === 'kobold') { fe(s, cx - 1.3, cy + 5, .45, .55, '#2a1410'); fe(s, cx + 1.3, cy + 5, .45, .55, '#2a1410');
    stroke(s, cx - 4, cy + 6.2, cx - 2.2, cy + 6.8, MOUTH, .35); stroke(s, cx - 2.2, cy + 6.8, cx + 2.2, cy + 6.8, MOUTH, .35); stroke(s, cx + 2.2, cy + 6.8, cx + 4, cy + 6.2, MOUTH, .35);
    fe(s, cx - 1.6, cy + 7.4, .3, .55, TOOTH); fe(s, cx + 1.6, cy + 7.4, .3, .55, TOOTH); }
  if (o.earring) fe(s, cx + B.hr * .98, cy + 4.6, .7, .8, GOLD);
  if (o.nose) { fe(s, cx, cy + 3.4, 1.6, 2, o.nose); fe(s, cx + .8, cy + 4.2, .5, .5, '#5a7040'); }
  if (o.blush) { fe(s, cx - 6, cy + 3.6, 1.2, .6, o.blush); fe(s, cx + 6, cy + 3.6, 1.2, .6, o.blush); } };
const faceSide = (s, o, B) => { const cx = 30, cy = B.hy, h = o.head || 'human', ey = cy + (o.eyeY || 0);
  if (h === 'skull') { fe(s, cx + 5, cy - .4, 1.8, 2.2, '#1e1418'); if (o.glow) glow(s, cx + 5, cy - .2, o.glow, .7, .8); fe(s, cx + 8.6, cy + 2.6, .8, 1, '#2a2024'); for (let i = 0; i < 3; i++) stroke(s, cx + 5 + i * 1.3, cy + 4.6, cx + 5 + i * 1.3, cy + 6.4, '#6a6050', .25); return; }
  if (h === 'helm') { fe(s, cx + 6.4, cy + .2, 3.6, 1.3, '#120c16'); glow(s, cx + 6.6, cy + .2, o.glow || '#ff8a3a', 1.1, .8); for (let i = 0; i < 3; i++) fe(s, cx + 7.4, cy + 4 + i * 1.6, .45, .45, '#120c16'); return; }
  if (h === 'hood' && o.hoodDark) { fe(s, cx + 3.4, cy + 1.2, B.hr * .64, B.hr * .8, '#1a0e10'); glow(s, cx + 5.4, cy + 1, o.glow, .8, .9); return; }
  if (o.glowEyes) glow(s, cx + 6, ey + 1.4, o.glowEyes, .95, 1.15);
  else if (h === 'kobold') { fe(s, cx + 3.4, ey - .2, 1.2, 1.3, '#f0c040'); fe(s, cx + 3.6, ey, .35, 1.1, '#1e1418'); fe(s, cx + 3, ey - .8, .4, .4, '#fff8d8'); stroke(s, cx + 1.4, ey - 1.8, cx + 5.4, ey - 1.2, '#4a1a10', .5);
    fe(s, cx + 12.4, cy + 3, .5, .45, '#2a1410'); stroke(s, cx + 3.4, cy + 5.2, cx + 12, cy + 5.4, MOUTH, .35); fe(s, cx + 9.4, cy + 5.9, .3, .6, TOOTH); fe(s, cx + 6.4, cy + 5.8, .3, .5, TOOTH); }
  else peye(s, cx + 6, ey + 1, o.eye || {});
  if (o.patch) { stroke(s, cx - 8, ey - 3, cx + 9, ey - 4.4, '#1a1414', .35); }
  if (o.brows !== false && h !== 'kobold') stroke(s, cx + 4.2, ey - 1.6, cx + 7.8, ey - 1.6 + (o.scowl ? .8 : -.2), o.browCol || BROW, .45);
  const my = cy + 5.6;
  if (o.mouth === 'grin') { stroke(s, cx + 5, my, cx + 9.2, my - .4, MOUTH, .45); fe(s, cx + 7.4, my + .7, .5, .6, TOOTH); }
  else if (o.mouth === 'open') fe(s, cx + 7.6, my + .4, 1.3, 1.2, MOUTH);
  else if (o.mouth === 'fang') { stroke(s, cx + 5, my, cx + 9, my, MOUTH, .4); fe(s, cx + 7.6, my + .8, .4, .7, TOOTH); }
  else if (o.mouth !== false && !o.beard && !(h === 'hood' && o.hoodMask)) stroke(s, cx + 6.4, my, cx + 8.6, my - .2, MOUTH, .4);
  if (o.earring) fe(s, cx - 1.6, cy + 4.6, .7, .8, GOLD);
  if (o.nose) { s.ff && fe(s, cx + 10.4, cy + 3, 1.8, 1.4, o.nose); fe(s, cx + 11, cy + 3.4, .5, .5, '#5a7040'); }
  if (o.blush) fe(s, cx + 5, cy + 3.6, 1.2, .6, o.blush); };

/* ---------- a person: the two views from one spec ---------- */
/* the materials of the head and hands (faces, skin, hair, helms, hoods, hats): the tower floors' grain stays off them */
/* solid form for a figure facing us (owner, 6 Dec 2026, third pass: "a little more 3d too using clever lighting"):
   the body after it is drawn: the torso a barrel turning away on its right, each arm and leg a cylinder (the right-hand
   ones a step darker), boots and hands small balls, the belt's and the arms' shadows on what lies below; the head
   afterwards: the face a ball lit from the top left with a small specular on the cheek, the hair, hood or hat's shadow
   over the brow and the chin's on the chest; reflected light along the shadow-side rim (A.POLISH_3D, js/pixel_polish_0.js) */
const solidBody = (s, m, o, B) => { const F = A.POLISH_3D; if (!F) return; const cx = 32, W = B.W, sh = B.sh, hip = B.hip, lt = B.legTop, lx = B.legX, lw = B.legW, t = o.torso || 'tunic';
  const cloth = [m.coat, m.rag, m.shirt].filter(x => x != null);
  if (t !== 'armour' && t !== 'ribs') F.form(s, cloth, cx - 1.6, (sh + hip) / 2 + (t === 'robe' ? 4 : 0), W + (t === 'robe' ? 4 : 1.4), (hip - sh) / 2 + (t === 'robe' ? 8 : 4), { spec: false, max: 3, hi: .56, clip: (px, py) => py > sh - 1 && py < (t === 'robe' ? 60 : hip + 4) && Math.abs(px - cx) < W + (t === 'robe' ? 6 : 1.4) });
  const leg = o.legs === 'greave' ? null : m.trou;
  if (leg != null && o.legs !== 'robe' && o.legs !== 'bones') { F.form(s, leg, cx - lx - .4, (lt + 55) / 2, lw / 2 + 1, (55 - lt) / 2 + 3, { spec: false, max: 3, clip: px => px < cx });
    F.form(s, leg, cx + lx - .4, (lt + 55) / 2, lw / 2 + 1, (55 - lt) / 2 + 3, { spec: false, max: 2, clip: px => px >= cx }); F.cast(s, [m.coat, m.belt, m.rag], leg, 1.4, .3); }
  if (o.legs !== 'greave') for (const d of [-1, 1]) F.form(s, m.boot, cx + d * lx - .6, 56, 4.6, 3.4, { spec: d < 0 ? .05 : false, max: d < 0 ? 4 : 3, clip: px => d * (px - cx) > 0 });
  if (o.sleeve !== 'metal' && t !== 'ribs') { const sl = o.sleeve === 'shirt' ? m.shirt : o.sleeve === 'rag' ? m.rag : o.sleeve === 'skin' ? m.skin : m.coat;
    for (const d of [-1, 1]) F.form(s, sl, cx + d * (W + 1.6) - .6, sh + 8, 3.6, 10, { spec: false, max: d < 0 ? 3 : 2, clip: px => d * (px - cx) > W - 1.4 }); }
  if (o.reach) for (const d of [-1, 1]) F.form(s, m.skin, cx + d * (W - 2.6) - .4, sh + 6, 3, 3, { spec: .06, max: 4, reach: 1.1, clip: px => d * (px - cx) > 0 });
  else for (const d of [-1, 1]) F.form(s, m.skin, cx + d * (W + 3) - .4, d < 0 ? B.belt + 3 : sh + 10.2, 2.8, 2.8, { spec: d < 0 ? .08 : false, max: d < 0 ? 4 : 3, reach: 1.1, clip: px => d * (px - cx) > W - 1 }); };
const solidHead = (s, m, o, B) => { const F = A.POLISH_3D; if (!F) return; const cx = 32, cy = B.hy, r = B.hr, h = o.head || 'human', under = [m.coat, m.rag, m.shirt, m.metal, m.x1, m.tabard, m.bone];
  if (h === 'human' || h === 'hood') { F.form(s, m.face, cx - 1, cy + 1.2, r * .98, r * .92, { spec: .035, hi: .6 }); F.cast(s, [m.hair, m.hat, m.hood, m.helm, m.hatD], m.face, 1.3, .3); }
  if (h === 'kobold') F.form(s, m.face, cx - 1, cy + 1, r, r * 1.05, { spec: .03, max: 3 });
  if (!o.bald && h === 'human') F.form(s, m.hair, cx - 1.2, cy - 2, r * 1.06, r, { spec: false, max: 3 });
  if (h === 'hood') F.form(s, m.hood, cx - 1.2, cy - 1, r * 1.3, r * 1.4, { spec: false, max: 3, hi: .58 });
  if (o.beard) F.form(s, m.beard, cx - 1, cy + 8, 9, 8, { spec: false, max: 3 });
  F.cast(s, [m.face, m.beard, m.hood, m.helm, m.skull, m.hair], under, 2, .4, 1, [0, cy + r * .6, 64, cy + r * 1.8]);
  F.bounce(s, [m.face, m.coat, m.trou, m.rag, m.shirt, m.hood, m.beard, m.boot]); };
/* the same solid form for the head in profile (views matched 12 Dec 2026): the face a ball lit from the top left with
   its specular on the cheek, the hair, hood or hat's shadow over the brow, the head's shadow on the shoulders */
const solidHeadSide = (s, m, o, B) => { const F = A.POLISH_3D; if (!F) return; const cx = 30, cy = B.hy, r = B.hr, h = o.head || 'human', under = [m.coat, m.rag, m.shirt, m.metal, m.x1, m.tabard, m.bone];
  if (h === 'human') { F.form(s, m.face, cx + .6, cy + 1.2, r * .94, r * .9, { spec: .035, hi: .6 }); F.cast(s, [m.hair, m.hat, m.hood, m.helm, m.hatD], m.face, 1.3, .3); }
  if (h === 'hood') { F.form(s, m.face, cx + 2.6, cy + 1.2, r * .7, r * .86, { spec: .035, hi: .6 }); F.cast(s, [m.hood], m.face, 1.3, .3); }
  if (h === 'kobold') F.form(s, m.face, cx + 2, cy + 1, r + 2, r * 1.05, { spec: .03, max: 3 });
  if (!o.bald && h === 'human') F.form(s, m.hair, cx - 2, cy - 2, r * 1.06, r, { spec: false, max: 3 });
  if (h === 'hood') F.form(s, m.hood, cx - 1.6, cy - 1, r * 1.3, r * 1.4, { spec: false, max: 3, hi: .58 });
  if (o.beard) F.form(s, m.beard, cx + 4, cy + 8, 7, 8, { spec: false, max: 3 });
  F.cast(s, [m.face, m.beard, m.hood, m.helm, m.skull, m.hair], under, 2, .4, 1, [0, cy + r * .6, 64, cy + r * 1.8]);
  F.bounce(s, [m.face, m.coat, m.trou, m.rag, m.shirt, m.hood, m.beard, m.boot]); };
const headMats = m => [m.face, m.skin, m.skinD, m.hair, m.beard, m.helm, m.skull, m.hood, m.hat, m.hatD, m.hatT, m.mask, m.glowM];
const person = (o, extra = {}) => { const B = BUILD[o.build || 'man'];
  const front = p => s => { const m = pmats(s, Object.assign({}, o.c, p)); s.noGrain = headMats(m); if (extra.backF) extra.backF(s, m, B);
    const hand = bodyFront(s, m, o, B); solidBody(s, m, o, B); if (o.torso === 'armour') plateFront(s, m, o, B); hatBack(s, m, o, B); headFront(s, m, o, B); beard(s, m, o, B, false); hat(s, m, o, B, false); if (extra.front) extra.front(s, m, B);
    solidHead(s, m, o, B); s.outline(); faceFront(s, o, B); heldMarks(s, o, hand[0], hand[1], false); if (extra.markF) extra.markF(s, m, B); };
  const side = p => s => { const m = pmats(s, Object.assign({}, o.c, p)); s.noGrain = headMats(m); if (extra.backS) extra.backS(s, m, B);
    const hand = bodySide(s, m, o, B); if (o.torso === 'armour') plateSide(s, m, o, B); headSide(s, m, o, B); beard(s, m, o, B, true); hat(s, m, o, B, true); if (extra.side) extra.side(s, m, B);
    solidHeadSide(s, m, o, B); s.outline(); faceSide(s, o, B); heldMarks(s, o, hand[0], hand[1], true); if (extra.markS) extra.markS(s, m, B); };
  return { front, side }; };

/* =============================== THE CAST =============================== */
const PEOPLE = {
  /* Saltmere's smuggler: a turned-up collar on a long slate coat, a red bandana, a stubbly beard, a little keg of
     something undeclared at the hip and a dagger held low */
  smuggler: person({ c: { skin: '#c8987a', hair: '#4a3a2a', beard: '#4a3a2a', coat: '#4a5a6a', trou: '#3a3a44', hat: '#8a3a3a', wood: '#8a5a32' }, torso: 'coat', collar: true, hat: 'bandana', beard: 1, keg: 1, weapon: 'dagger', scowl: 1, earring: 1 }),
  /* a pirate: black tricorn with a gold edge, a red coat open on a striped shirt, a black beard, a gold earring and a cutlass */
  pirate: person({ c: { skin: '#c88a6a', hair: '#2a1e18', beard: '#2a1e18', coat: '#8a3a3a', shirt: '#e8e0d0', trou: '#3a3a4a', hat: '#2a2a34', hatT: '#e0b850' }, torso: 'coat', hat: 'tricorn', beard: 1, weapon: 'cutlass', earring: 1, stripes: '#b83a3a' },
    { front: (s, m, B) => bars(s, m.shirt, m.tabard, 1, 0, 1, 2.4, 1, [26, B.sh, 38, B.sh + 10]), side: (s, m, B) => bars(s, m.shirt, m.tabard, 1, 0, 1, 2.4, 1, [36, B.sh, 46, B.sh + 10]) }),
  /* the bosun: broad, a feathered tricorn, an eyepatch, a peg leg, the bosun's whistle on its chain and a cutlass */
  pirate_bosun: person({ build: 'big', c: { skin: '#c8906a', hair: '#3a2a20', beard: '#3a2a20', coat: '#7a3a2a', shirt: '#d8d0b8', trou: '#2e2e3a', hat: '#2a2020', hatT: '#e0b850', tabard: '#e8e4d8', metal: '#c8c8b8' }, torso: 'coat', hat: 'tricorn', beard: 1, beardStyle: 'braid', patch: 1, legs: 'peg', weapon: 'cutlass', sash: 1, c2: 1 },
    { front: (s, m, B) => { tube(s, [[26, B.sh + 1], [31, B.sh + 8], [36, B.sh + 1]], .35, .35, m.metal); tube(s, [[30, B.sh + 8.6], [34.4, B.sh + 9.4]], .8, .5, m.metal); },
      side: (s, m, B) => { tube(s, [[33, B.sh + 1], [36, B.sh + 7]], .35, .35, m.metal); tube(s, [[35.6, B.sh + 7.6], [39.4, B.sh + 8.2]], .8, .5, m.metal); } }),
  /* the dwarf raider: a horned iron helm over a braided ginger beard, a fur mantle, a long-handled axe */
  raider: person({ build: 'stout', c: { skin: '#e0a880', hair: '#c08a3a', beard: '#c08a3a', coat: '#7a6a4a', trou: '#4a3e30', metal: '#8a8a8a', plate: 1, bone: '#e8dcc0', x1: '#8a6a4a', boot: '#3a2a20' }, hat: 'horned', beard: 1, beardStyle: 'braid', mantle: 1, weapon: 'axe', scowl: 1 }),
  /* the bog zombie: greenish, in rags, moss on its shoulders, arms reaching, glowing eyes and a slack mouth */
  zombie: person({ bald: 1, c: { skin: '#8aaa78', hair: '#3a4a2e', coat: '#5a5a4a', trou: '#4a4a3a', boot: '#3a3a2e', x1: '#4a7a3a' }, torso: 'rags', sleeve: 'rag', reach: 1, glowEyes: '#e8f070', mouth: 'open', brows: false, belt: false },
    { front: (s, m, B) => { for (const [x, y] of [[23, B.sh + 1], [26, B.sh - .4], [39, B.sh], [42, B.sh + 1.4]]) s.ell(x, y, 2.4, 1.6, m.x1); fur(s, m.x1, 1, [20, B.sh - 3, 45, B.sh + 4], .8, 7); tube(s, [[34.4, B.sh + 3], [35, B.sh + 12]], .6, .4, m.x1); },
      side: (s, m, B) => { for (const [x, y] of [[26, B.sh], [30, B.sh - .4], [34, B.sh + .6]]) s.ell(x, y, 2.4, 1.6, m.x1); tube(s, [[28, B.sh + 3], [27.4, B.sh + 13]], .6, .4, m.x1); } }),
  /* the marsh skeleton: bones, a rusted kettle helm, a strip of old cloth and a notched sword */
  skeleton: person({ head: 'skull', torso: 'ribs', legs: 'bones', hands: 'bone', c: { bone: '#e4dcc4', metal: '#8a6a4a', coat: '#5a5a48', steel: '#a8aaa0', x1: '#5a7a3a' }, weapon: 'sword', glow: '#7ae0a0' },
    { front: (s, m, B) => { dome(s, 32, B.hy - 3, 10.4, 7.4, m.metal); s.ell(32, B.hy - 3.4, 12, 1.6, m.metal); soft(s, m.metal, 29, B.hy - 8, 10, 6); s.poly([[28, 44], [36, 44], [37, 51], [33, 49], [30, 52], [27.6, 48]], m.coat); tube(s, [[24, B.sh + 1], [26, B.sh + 6], [25, B.sh + 12]], .5, .4, m.x1); },
      side: (s, m, B) => { dome(s, 29.4, B.hy - 3, 10, 7.2, m.metal); s.ell(29.4, B.hy - 3.4, 11.6, 1.6, m.metal); soft(s, m.metal, 27, B.hy - 8, 10, 6); s.poly([[32, 44], [38, 44], [38.6, 51], [35, 49], [32.6, 51]], m.coat); } }),
  /* the tide thief: a knotted headscarf, a dark cloth mask, rolled trousers and bare feet, a gaff hook for the tide pools */
  tide_thief: person({ c: { skin: '#c8a080', hair: '#2a2420', coat: '#4a6a7a', shirt: '#d8ccb0', trou: '#5a6a6a', hat: '#2a4a5a', mask: '#2a2a30', x1: '#8a7a5a' }, hat: 'bandana', legs: 'bare', weapon: 'gaff', pouch: 1, sleeve: 'shirt', torso: 'vest' },
    /* an open vest over the shirt: a strip of shirt down the front in both views (views matched 12 Dec 2026) */
    { front: (s, m, B) => { s.poly([[23.6, B.hy + 2.4], [40.4, B.hy + 2.4], [39.6, B.hy + 7], [32, B.hy + 9.4], [24.4, B.hy + 7]], m.mask); s.edges(m.mask); K.swap(s, m.coat, m.shirt, (x, y) => y >= B.sh && y < B.belt && Math.abs(x - 32) < 3.6 - (y - B.sh) * .1); },
      side: (s, m, B) => { s.poly([[29, B.hy + 2.4], [39.8, B.hy + 2], [39.4, B.hy + 6.6], [33, B.hy + 9], [29, B.hy + 6]], m.mask); s.edges(m.mask); K.swap(s, m.coat, m.shirt, (x, y) => y >= B.sh && y < B.belt && x > 35.4 + (y - B.sh) * .1); } }),
  /* the drowned sailor: a sailor's square collar and flat cap, blue-grey skin, barnacles and kelp, and the little
     anchor it still drags on a chain */
  drowned_sailor: person({ c: { skin: '#8aaab0', hair: '#2a3a3a', coat: '#3a5a6a', shirt: '#d8e0e0', tabard: '#b83a3a', trou: '#2e4050', hat: '#2a3a4a', metal: '#6a7a7a', x1: '#3a7a5a', x3: '#e8e4d8' }, torso: 'jumper', hat: 'cap', glowEyes: '#bfeff0', mouth: 'open', brows: false, weapon: 'anchor', rags: 1 },
    { front: (s, m, B) => { for (const [x, y] of [[22, B.sh + 2], [24, B.sh + 4.4], [41, B.sh + 3], [27, 44]]) s.ell(x, y, 1.6, 1.4, m.x3); tube(s, [[24, B.sh], [22, B.sh + 7], [23, B.sh + 13]], .8, .5, m.x1); tube(s, [[37, B.hy - 7], [40, B.hy - 3], [40.6, B.hy + 2]], .7, .4, m.x1); },
      /* the kerchief knot at the throat and the kelp down the near temple, where the front view has them (views matched 12 Dec 2026) */
      side: (s, m, B) => { for (const [x, y] of [[25, B.sh + 2], [27, B.sh + 5], [24.4, 44]]) s.ell(x, y, 1.6, 1.4, m.x3); s.ell(37.4, B.sh + 1.6, 1.4, 1.3, m.tabard); tube(s, [[31.6, B.hy - 7], [32.8, B.hy - 3], [32.4, B.hy + 2]], .7, .4, m.x1); } }),
  /* the kobold miner: a little scaled digger in a miner's helmet with a lamp, a lizard's tail and a pick */
  kobold: person({ build: 'stout', head: 'kobold', c: { skin: '#a4502e', x3: '#e0b07a', x2: '#6a2a1c', bone: '#d8c8a0', x1: '#efe0b4', coat: '#5a4a3a', trou: '#4a3a2e', metal: '#8a929c', plate: 1, buckle: '#b08a3a', glow: '#ffc850', boot: '#3a2a22' }, hat: 'candle', weapon: 'pick', lizardTail: 1, legs: 'claw' },
    { /* the tail curls out from behind in the front view too; the scales run down the arms, legs and tail */
      backF: (s, m, B) => { tube(s, [[36, B.hip - 2], [43, B.hip + 3], [48, B.hip + 8], [51.6, B.hip + 8.4]], 2.8, .8, m.skin); },
      front: (s, m, B) => scallops(s, m.skin, m.skin, 1, [12, B.sh, 54, 60], 3, 2.4, .8, .26),
      side: (s, m, B) => scallops(s, m.skin, m.skin, 1, [4, B.sh, 54, 60], 3, 2.4, .8, .26),
      markF: (s, m, B) => candleMarks(s, 32, B.hy, B.hr), markS: (s, m, B) => candleMarks(s, 29.4, B.hy, B.hr) }),
  /* the bog hag: hunched under a mossy hood, a long warty nose, a ragged robe, herbs at the belt and a bulb staff */
  bog_hag: person({ head: 'hood', c: { skin: '#8a9a6a', hood: '#3a4a2a', coat: '#4a5a3a', boot: '#2a2a22', wood: '#5a4030', orb: '#9be07a', x1: '#7a9a4a', belt: '#4a3a22' }, torso: 'robe', hem: 1, legs: 'robe', weapon: 'staff', staffTop: 'bulb', nose: '#8a9a6a', mouth: 'grin', scowl: 1, eyeY: -.6 },
    { front: (s, m, B) => { for (const x of [25, 28.4, 37]) tube(s, [[x, B.belt + 1], [x - .6, B.belt + 6]], .9, .5, m.x1); s.ell(40.6, B.sh + 1, 2.4, 2, m.x1); },
      side: (s, m, B) => { for (const x of [27.6, 31]) tube(s, [[x, B.belt + 1], [x - .6, B.belt + 6]], .9, .5, m.x1); s.ell(30.4, B.sh + 1, 2.4, 2, m.x1); } }),
  /* the ash cultist: a deep hood with only the eyes alight, an ash-red robe with a grey sash and a brazier staff */
  ash_cultist: person({ head: 'hood', hoodDark: 1, glow: '#ffb04a', c: { skin: '#c8a080', hood: '#3a1a1a', coat: '#8a3a2a', boot: '#2a1a16', x1: '#8a8480', metal: '#4a4248', glow: '#ffb04a', wood: '#3a2a22' }, torso: 'robe', legs: 'robe', sash: 1, belt: false, weapon: 'staff', staffTop: 'brazier' }),
  /* the sky pirate: a leather flying cap with brass goggles, a long red scarf in the wind, a blue coat and a cutlass */
  sky_pirate: person({ c: { skin: '#d8b090', hair: '#6a4a2a', coat: '#5a6a8a', trou: '#4a4038', hat: '#7a5232', buckle: '#c8a050', belt: '#5a3a22', tabard: '#b83a3a', x2: '#9ad8f0' }, torso: 'coat', hat: 'goggles', scarf: 1, weapon: 'cutlass', blush: '#e08a7a' }),
  /* the gale hermit: a weathered hood, a long white beard blown aside, a patched robe and a kite on a string */
  galehermit: person({ head: 'hood', c: { skin: '#d8b898', hood: '#8a8870', coat: '#a5a28d', beard: '#eceae4', boot: '#5a4a3a', x1: '#e8c050', x2: '#7a5a3a', tabard: '#c84a3a', belt: '#6a5a3a' }, torso: 'robe', hem: 1, legs: 'robe', beard: 1, beardStyle: 'long', weapon: 'kite', mouth: false }),
  /* the companions: Biscuit, a hooded hob with a biscuit; Gobbo, a goblin with his bindle; the Frostling, a snow sprite */
  biscuit: person({ build: 'small', head: 'hood', c: { skin: '#b08a5a', hood: '#8a5a3a', coat: '#7a8a4a', trou: '#5a4a30', x1: '#d8a058', boot: '#4a3020' }, weapon: 'biscuit', mouth: 'grin', blush: '#d87a5a', peak: .7 },
    { front: (s, m, B) => { s.poly([[22.4, B.hy - 1], [15, B.hy - 4], [22, B.hy + 3]], m.skin); s.poly([[41.6, B.hy - 1], [49, B.hy - 4], [42, B.hy + 3]], m.skin); },
      side: (s, m, B) => { s.poly([[23, B.hy - 1], [16, B.hy - 5], [22.6, B.hy + 3]], m.skin); } }),
  gobbo: person({ build: 'small', ears: 'goblin', bald: 1, c: { skin: '#8fbf6a', coat: '#8a5a3a', trou: '#5a4a3a', x1: '#4a6a9a', wood: '#8a6a40' }, weapon: 'bindle', mouth: 'grin', pouch: 0 }),
  frostling: person({ build: 'stout', bald: 1, c: { skin: '#cfe6f2', beard: '#f4fbff', coat: '#7a9ab8', trou: '#5a7a98', x3: '#f0faff', boot: '#4a6a88', belt: '#4a6a88', buckle: '#bfeff8' }, beard: 1, beardStyle: 'long', hat: 'icecrown', weapon: 'snowball', glowEyes: '#7ae8ff', mouth: false })
};
/* the knights: full armour, a closed helm with a glowing slit; the cinder knight's seams burn and his blade is alight,
   the void knight wears a tall crest, a star on the breast and a cape of stars, the hollow wight a crown over an empty
   helm and a shroud that frays away */
const KNIGHTS = {
  emberlord: person({ head: 'helm', glow: '#ff8a3a', c: { plate: 1, metal: '#7a6862', tabard: '#a03a2a', coat: '#4a3a36', trou: '#4a3a36', glow: '#ff8a3a', buckle: '#c8803a', belt: '#3a2a24' }, torso: 'armour', cracks: 1, sleeve: 'metal', legs: 'greave', pauldron: 1, weapon: 'sword', flame: 1 },
    {
      markF: (s, m, B) => { for (const [x, y] of [[44, 14], [48, 9], [40, 10], [51, 16]]) fe(s, x, y, .45, .45, SPARK); }, markS: (s, m, B) => { for (const [x, y] of [[50, 22], [56, 18], [46, 17]]) fe(s, x, y, .45, .45, SPARK); } }),
  voidknight: person({ head: 'helm', glow: '#c8a8ff', c: { plate: 1, metal: '#5e4e8a', tabard: '#2a1e3a', cape: '#2a1e3a', coat: '#3a2a54', trou: '#3a2a54', blade: '#9a6ae8', buckle: '#8a7ab8', x1: '#c8a8ff' }, torso: 'armour', sleeve: 'metal', legs: 'greave', pauldron: 1, cape: 1, weapon: 'sword', bladeCol: 1 },
    { front: (s, m, B) => { s.poly([[30.4, B.hy - 8.6], [30.6, B.hy - 15.6], [32, B.hy - 17], [33.4, B.hy - 15.6], [33.6, B.hy - 8.6]], m.tabard); s.edges(m.tabard); s.poly([[32, B.sh + 10], [33.4, B.sh + 12.6], [32, B.sh + 15.2], [30.6, B.sh + 12.6]], m.x1); },
      side: (s, m, B) => { s.poly([[24, B.hy - 6], [26, B.hy - 12], [31, B.hy - 16.4], [36, B.hy - 14.6], [34, B.hy - 9]], m.tabard); s.edges(m.tabard); },
      markF: (s, m, B) => { for (const [x, y] of [[17, 50], [46, 54], [20, 57], [44, 47]]) fe(s, x, y, .4, .4, '#e8d8ff'); }, markS: (s, m, B) => { for (const [x, y] of [[16, 50], [19, 56], [14, 54]]) fe(s, x, y, .4, .4, '#e8d8ff'); } }),
  hollow_wight: person({ head: 'helm', glow: '#b08aff', hat: 'crown', c: { plate: 1, metal: '#6a6488', tabard: '#2a2438', cape: '#3a3050', coat: '#2e2840', trou: '#2e2840', blade: '#a89ad8', glow: '#b08aff', rag: '#3a3050' }, torso: 'armour', tabard: false, sleeve: 'metal', legs: 'greave', cape: 1, rags: 1, weapon: 'sword', bladeCol: 1 },
    { front: (s, m, B) => { s.poly([[21, B.sh - 1], [43, B.sh - 1], [45, B.sh + 8], [40, B.sh + 6], [36, B.sh + 10], [32, B.sh + 7], [28, B.sh + 10], [24, B.sh + 6], [19, B.sh + 8]], m.cape); s.edges(m.cape); },
      side: (s, m, B) => { s.poly([[23, B.sh - 1], [38, B.sh - 1], [39, B.sh + 8], [35, B.sh + 6], [31, B.sh + 10], [27, B.sh + 6], [22, B.sh + 8]], m.cape); s.edges(m.cape); },
      markF: (s, m, B) => { for (const [x, y] of [[16, 56], [48, 52], [14, 50]]) fe(s, x, y, .45, .45, '#d8c8ff'); }, markS: (s, m, B) => { for (const [x, y] of [[15, 54], [12, 49]]) fe(s, x, y, .45, .45, '#d8c8ff'); } })
};
/* the fire imp: a small red devil with horns, bat wings, a spade tail, a toothy grin and a pitchfork with hot tines */
const IMP = person({ build: 'small', ears: 'goblin', bald: 1, c: { skin: '#e8603a', coat: '#a03a2a', trou: '#7a2a20', x2: '#701e18', metal: '#ffb04a', wood: '#3a2a22', boot: '#4a1a14', bone: '#f0d8a8' }, wings: 1, tail: 1, legs: 'claw', weapon: 'pitchfork', mouth: 'fang', glowEyes: '#ffe070', belt: false, torso: 'tunic' },
  { front: (s, m, B) => { tube(s, [[27, B.hy - 7], [24.6, B.hy - 11], [24, B.hy - 14]], 1.6, .4, m.bone); tube(s, [[37, B.hy - 7], [39.4, B.hy - 11], [40, B.hy - 14]], 1.6, .4, m.bone); },
    side: (s, m, B) => { tube(s, [[30, B.hy - 7.6], [29, B.hy - 12], [26.6, B.hy - 14.6]], 1.6, .4, m.bone); },
    markF: (s, m, B) => { for (const [x, y] of [[46.4, 24], [41, 23.4], [44.6, 21.6]]) fe(s, x, y, .4, .4, SPARK); }, markS: (s, m, B) => { for (const [x, y] of [[56, 33], [57.6, 37], [54, 31]]) fe(s, x, y, .4, .4, SPARK); } });

/* ================================ THE WRECKLING ================================ */
/* a man of ship's planks: a barrel for a head with a porthole eye, plank ribs bound with rope and iron bands,
   barnacles on the shoulders, a mast-stump forearm and the cannonball it throws */
const WRECK = { plank: '#9a765b', plankD: '#6a5040', rope: '#c8b080', iron: '#5a5a62', barn: '#e8e4d8', glow: '#7ae8ff', ball: '#4a4a52' };
const wreckM = (s, p) => { const c = Object.assign({}, WRECK, p); return mats(s, { plank: [c.plank, { lo: .4 }], plankD: c.plankD, rope: c.rope, iron: [c.iron, { hi: .4 }], barn: c.barn, ball: [c.ball, { hi: .45, gl: .7 }], glowM: [mix(c.glow, '#101820', .5), mix(c.glow, '#101820', .2), c.glow, mix(c.glow, '#ffffff', .5), '#ffffff'] }); };
const planks = (s, m, box, gap = 3.2) => paint(s, [m.plank, m.plankD], m.plankD, 1, (x, y) => ((y - box[1]) % gap + gap) % gap < .55, box);
const wreckFront = p => s => { const m = wreckM(s, p);
  tube(s, [[25, 44], [24.6, 57]], 3.2, 2.8, m.plankD); tube(s, [[39, 44], [39.4, 57]], 3.2, 2.8, m.plank); s.ell(24.4, 58, 4, 1.8, m.plankD); s.ell(39.6, 58, 4, 1.8, m.plankD);
  slab(s, [[19, 25], [45, 25], [43, 46], [21, 46]], m.plank); A.POLISH_3D.form(s, m.plank, 30.6, 35, 14, 13, { spec: false, max: 3, hi: .58 }); planks(s, m, [19, 25, 45, 46]); s.rect(19.6, 30, 25, 2, m.iron); s.rect(20.6, 40, 23, 2, m.iron);
  /* views matched 12 Dec 2026: the throwing arm comes toward us with the cannonball held up before the chest, at the
     height the side view holds it out */
  tube(s, [[18, 27], [14, 35], [14, 42]], 3, 2.8, m.plankD); tube(s, [[46, 27], [50, 31.4], [49.6, 34.4]], 3.2, 3, m.plank); s.rect(47.4, 30.4, 4.6, 1.6, m.rope);
  s.ell(14, 44, 2.6, 2.4, m.plankD);
  s.ell(32, 15, 9.6, 10, m.plank); A.POLISH_3D.form(s, m.plank, 30.6, 14, 10, 10.4, { spec: .03, max: 4, clip: (px, py) => py < 25 }); planks(s, m, [22, 5, 42, 25], 2.8); s.rect(22.6, 9, 18.8, 1.6, m.iron); s.rect(22.6, 20, 18.8, 1.6, m.iron);
  A.POLISH_3D.form(s, m.iron, 30.6, 14, 10, 10.4, { spec: false, reach: 1.1, clip: (px, py) => py < 23 && Math.abs(py - 15) > 3 });
  s.ell(32, 15, 4, 4, m.iron); s.ell(32, 15, 2.6, 2.6, m.glowM, { flat: 2 });
  for (const [x, y] of [[20, 26], [23, 24.4], [43, 26], [41, 24.6], [44.6, 28]]) s.ell(x, y, 1.8, 1.5, m.barn);
  A.POLISH_3D.form(s, m.plank, 49, 31, 4, 5, { spec: false, max: 2, clip: px => px > 46 }); s.ell(48.4, 36, 3.8, 3.8, m.ball); A.POLISH_3D.bounce(s, [m.plank, m.plankD]);
  s.outline(); glow(s, 32, 15, '#d8faff', 1, 1); for (const [x, y] of [[20, 26], [43, 26]]) fe(s, x, y - .3, .5, .4, '#3a3a40'); };
const wreckSide = p => s => { const m = wreckM(s, p);
  tube(s, [[28, 44], [24, 51], [23, 57]], 3, 2.6, m.plankD); s.ell(22.6, 58, 4, 1.8, m.plankD); tube(s, [[33, 44], [37, 51], [39, 57]], 3.2, 2.8, m.plank); s.ell(40, 58, 4.2, 1.8, m.plankD);
  tube(s, [[25, 27], [21, 35], [22, 41]], 2.8, 2.6, m.plankD);
  /* the plank body lit as a solid, as the front's is (views matched 12 Dec 2026) */
  slab(s, [[23, 25], [39, 25], [38, 46], [24, 46]], m.plank); A.POLISH_3D.form(s, m.plank, 29.6, 35, 10, 13, { spec: false, max: 3, hi: .58 }); planks(s, m, [23, 25, 39, 46]); s.rect(23.6, 30, 15, 2, m.iron); s.rect(24, 40, 14, 2, m.iron);
  tube(s, [[33, 28], [39, 34], [46, 35]], 3.2, 3, m.plank); s.rect(41, 33.6, 1.6, 3.4, m.rope); s.ell(50.4, 34.6, 3.8, 3.8, m.ball);
  s.ell(31, 15, 9, 10, m.plank); A.POLISH_3D.form(s, m.plank, 30, 14, 9.4, 10.4, { spec: .03, max: 4, clip: (px, py) => py < 25 }); planks(s, m, [22, 5, 40, 25], 2.8); s.rect(22, 9, 18, 1.6, m.iron); s.rect(22, 20, 18, 1.6, m.iron);
  A.POLISH_3D.form(s, m.iron, 30, 14, 9.4, 10.4, { spec: false, reach: 1.1, clip: (px, py) => py < 23 && Math.abs(py - 15) > 3 });
  s.ell(36.6, 15, 3.4, 4, m.iron); s.ell(37.2, 15, 2, 2.6, m.glowM, { flat: 2 });
  for (const [x, y] of [[25, 25], [28, 24], [24, 28], [36, 26]]) s.ell(x, y, 1.8, 1.5, m.barn); A.POLISH_3D.bounce(s, [m.plank, m.plankD]);
  s.outline(); glow(s, 37.4, 15, '#d8faff', .8, 1); for (const [x, y] of [[25, 25], [36, 26]]) fe(s, x, y - .3, .5, .4, '#3a3a40'); };

/* ================================ THE GIANTS ================================ */
/* drawn to fill the box like their old drawings, and at 64 x 64 for the stage (big) */
/* the mountain troll: a hunched green-grey brute, the head sunk low between huge shoulders, an underbite with tusks,
   long arms to the knuckles, a loincloth, moss on the back and a tree-root club */
const TROLL = { hide: '#8a9a78', belly: '#a8b08a', cloth: '#5a4a3a', moss: '#5a7a3a', club: '#7a5a3a', tusk: '#efe4c8', nail: '#d8d0b0', eye: '#f0d040' };
const trollM = (s, p) => { const c = Object.assign({}, TROLL, p); return mats(s, { hide: [c.hide, { lo: .4 }], head: [c.hide, { lo: .4 }], hideD: mix(c.hide, '#1a2030', .3), belly: c.belly, cloth: c.cloth, moss: c.moss, club: [c.club, { lo: .4 }], tusk: c.tusk, ice: c.ice || '#bfe8f8' }); };
/* views matched 12 Dec 2026: the side view's hunch is the troll's pose, so the front's head sits as low as the side's,
   sunk forward between the shoulders (hd: how far it drops from where it stood) */
const trollFront = p => s => { const m = trollM(s, p), c = Object.assign({}, TROLL, p), hd = 6.4; s.noGrain = [m.head, m.tusk];
  tube(s, [[23, 44], [21, 52], [21, 57]], 5.2, 4.8, m.hideD); tube(s, [[41, 44], [43, 52], [43, 57]], 5.2, 4.8, m.hide); s.ell(20, 58, 6.4, 2.6, m.hideD); s.ell(44, 58, 6.4, 2.6, m.hide);
  s.ell(32, 36, 17, 14, m.hide); s.ell(32, 40, 10, 8, m.belly); soft(s, m.hide, 27, 28, 22, 18, { max: 3 }); contact(s, m.belly, m.hide, 1);
  s.poly([[19, 43], [45, 43], [44, 52], [38, 50], [32, 53], [26, 50], [20, 52]], m.cloth); s.edges(m.cloth); s.rect(19, 42, 26, 2.4, m.hideD);
  tube(s, [[16, 26], [9, 37], [8, 47]], 5.4, 4.4, m.hide); s.ell(8, 50, 4.4, 4, m.hide);
  tube(s, [[53, 56], [55, 40], [57, 24]], 2.2, 4.2, m.club); relight(s, m.club, 53, 30, 8, 18);
  tube(s, [[48, 26], [55, 36], [55, 45]], 5.4, 4.4, m.hide); s.ell(55, 47.6, 4.6, 4.2, m.hide); contact(s, m.hide, m.club, 1);
  s.ell(32, 23 + hd, 9.6, 8.6, m.head); s.ell(32, 27.6 + hd, 7.4, 4.6, m.head); soft(s, m.head, 29, 20 + hd, 11, 10); contact(s, m.head, m.hide, 1);
  /* solid form: the barrel chest and belly, each long arm a cylinder (the right in shadow), the head sunk between the
     shoulders with its brow lit, sockets under the brow and its shadow on the chest */
  { const F = A.POLISH_3D; F.form(s, m.hide, 31, 35, 17, 15, { spec: false, max: 3, clip: (px, py) => px > 16 && px < 48 }); F.form(s, m.belly, 31, 39.4, 10, 8, { spec: .02, max: 4, min: 2 });
    F.form(s, m.hide, 9.6, 40, 5.6, 14, { spec: false, max: 3, clip: px => px <= 16 }); F.form(s, m.hide, 54, 40, 5.6, 14, { spec: false, max: 2, clip: px => px >= 48 });
    F.form(s, m.head, 31, 23.4 + hd, 10, 9, { spec: .025 }); F.socket(s, m.head, 28, 21.6 + hd, 2.2, 1.8); F.socket(s, m.head, 36, 21.6 + hd, 2.2, 1.8);
    F.cast(s, m.head, [m.hide, m.belly], 2.4, .4); F.cast(s, m.cloth, m.hideD, 1.4, .3); F.cast(s, m.cloth, m.hide, 1.4, .3, 1, [16, 40, 48, 64]); }
  s.ell(19, 23, 6, 4, m.moss); s.ell(45, 23, 6, 4, m.moss); s.ell(24, 20.4, 3.4, 2.4, m.moss); fur(s, m.moss, 1, [12, 18, 52, 28], 1, 3);
  if (c.ice) for (const [x, h] of [[19, 7], [24, 6], [40, 6], [45, 7]]) s.poly([[x - 1.6, 21], [x, 21 - h], [x + 1.6, 21]], m.ice);
  A.POLISH_3D.cast(s, m.moss, m.hide, 1.4, .3); A.POLISH_3D.bounce(s, [m.hide, m.head, m.belly, m.cloth]);
  s.outline();
  { const y = hd; fe(s, 28, 21.4 + y, 1.5, 1.1, c.eye); fe(s, 36, 21.4 + y, 1.5, 1.1, c.eye); fe(s, 28.2, 21.6 + y, .6, .7, '#1e1418'); fe(s, 36.2, 21.6 + y, .6, .7, '#1e1418');
    stroke(s, 25, 19 + y, 30, 20 + y, '#2a3020', .6); stroke(s, 39, 19 + y, 34, 20 + y, '#2a3020', .6); fe(s, 32, 24.4 + y, 1.6, 1, '#3a4030');
    stroke(s, 26.6, 28.4 + y, 37.4, 28.4 + y, '#2a1a18', .5); for (const x of [27.6, 36.4]) stroke(s, x, 28.6 + y, x, 25.8 + y, '#efe4c8', .6); stroke(s, 30, 28.6 + y, 30, 27.8 + y, TOOTH, .4); stroke(s, 34, 28.6 + y, 34, 27.8 + y, TOOTH, .4); }
  for (const x of [5.6, 8, 10.4]) fe(s, x, 53.4, .6, .5, '#d8d0b0'); for (const x of [17, 20, 23, 41, 44, 47]) fe(s, x, 59.6, .6, .5, '#3a4030'); };
const trollSide = p => s => { const m = trollM(s, p), c = Object.assign({}, TROLL, p); s.noGrain = [m.head, m.tusk];
  tube(s, [[22, 44], [18, 51], [18, 57]], 5, 4.6, m.hideD); s.ell(18.6, 58, 6, 2.6, m.hideD);
  tube(s, [[24, 27], [20, 38], [21, 47]], 4.6, 4, m.hideD); s.ell(21, 49.6, 4, 3.6, m.hideD);
  s.ell(27, 36, 15, 13, m.hide); s.ell(36, 31, 10, 10, m.hide); s.ell(35, 41, 8, 7, m.belly); soft(s, m.hide, 24, 26, 20, 18, { max: 3 }); contact(s, m.belly, m.hide, 1);
  s.poly([[16, 43], [40, 43], [41, 51], [34, 49], [28, 52], [20, 49], [15, 51]], m.cloth); s.edges(m.cloth);
  tube(s, [[32, 44], [36, 51], [37, 57]], 5.2, 4.8, m.hide); s.ell(39.6, 58, 6.6, 2.6, m.hide);
  s.ell(20, 26, 8, 5, m.moss); s.ell(28, 23.4, 6, 4, m.moss); fur(s, m.moss, 1, [10, 19, 36, 31], 1, 3);
  if (c.ice) for (const [x, h] of [[16, 7], [22, 8], [28, 6]]) s.poly([[x - 1.6, 23], [x, 23 - h], [x + 1.6, 23]], m.ice);
  s.ell(45, 30, 8.6, 7.6, m.head); s.ell(51, 34, 5.6, 4.4, m.head); s.poly([[40, 26], [52, 25], [55, 30], [50, 31]], m.head); soft(s, m.head, 43, 26, 10, 9); contact(s, m.head, m.hide, 1);
  tube(s, [[44, 58], [52, 40], [60, 25]], 2.2, 4.2, m.club); relight(s, m.club, 55, 34, 8, 18);
  tube(s, [[36, 33], [42, 41], [48, 45]], 5, 4.2, m.hide); s.ell(49.6, 46, 4.6, 4.2, m.hide); contact(s, m.hide, m.club, 1);
  s.outline();
  fe(s, 49, 28.6, 1.5, 1.1, c.eye); fe(s, 49.4, 28.8, .6, .7, '#1e1418'); stroke(s, 45.6, 26.2, 51.6, 26.8, '#2a3020', .6); fe(s, 55, 31, .9, .7, '#3a4030');
  stroke(s, 47, 36.4, 55, 35.6, '#2a1a18', .5); stroke(s, 53.4, 36, 54, 32.6, '#efe4c8', .6); stroke(s, 50, 36.2, 50, 35.2, TOOTH, .4);
  for (const x of [48, 50.4, 52.4]) fe(s, x, 49.6, .6, .5, '#d8d0b0'); for (const x of [43, 45.6, 15, 17.6]) fe(s, x, 59.6, .6, .5, '#3a4030'); };

/* the yeti: white shaggy fur in clumps, ice crusted along the shoulders, a blue leathery face with a fanged roar,
   long arms ending in dark claws */
const YETI = { fur: '#eef2f4', face: '#7a9ab8', ice: '#9ad8f4', claw: '#2a3040', mouth: '#5a2030' };
/* the yeti's white coat is modelled by its shadows (third pass, as batch 1's pale coats): cream with cool blue-lilac
   shadow planes, a cool reflected edge and its underside in shadow (A.POLISH_3D.pale, paleEdge after the outline) */
const paleUp = (s, ids, o) => { const P = A.POLISH_3D; for (const id of ids) P.pale(s, id, o); const o0 = s.outline.bind(s); s.outline = (...a) => { const r = o0(...a); P.paleEdge(s, ids); return r; }; };
const yetiM = (s, p) => { const c = Object.assign({}, YETI, p), m = mats(s, { fur: [c.fur, { lo: .36, cool: '#5a6a9a' }], head: [c.fur, { lo: .36, cool: '#5a6a9a' }], furD: [mix(c.fur, '#4a5a80', .22), { lo: .36, cool: '#3a4a7a' }], face: [c.face, { hi: .35 }], ice: [c.ice, { hi: .5, gl: .8 }], claw: c.claw });
  paleUp(s, [m.fur, m.head], { cool: '#5a6ab0', warm: '#a8a8a0', cream: .16 }); return m; };
/* views matched 12 Dec 2026: the side view's stoop is the yeti's pose, so the front's head sits as low as the side's,
   the ice runs along the same ridge of the back, and the near arm (the side view's forward one, on our right) reaches
   toward us with its claws, its hand in front of the belly */
const yetiFront = p => s => { const m = yetiM(s, p), c = Object.assign({}, YETI, p), y = 2; s.noGrain = [m.head, m.face];
  tube(s, [[24, 44], [23, 57]], 5.6, 5.2, m.furD); tube(s, [[40, 44], [41, 57]], 5.6, 5.2, m.furD); s.ell(22.4, 58, 6.6, 2.8, m.furD); s.ell(41.6, 58, 6.6, 2.8, m.furD);
  s.ell(32, 36, 16.6, 15, m.fur); soft(s, m.fur, 27, 28, 22, 20, { max: 3 });
  tube(s, [[17, 27], [10, 38], [9, 49]], 5.6, 5, m.fur); s.ell(9, 51, 4.6, 4, m.fur); tube(s, [[47, 27], [53, 33]], 5.6, 5.2, m.fur);
  s.ell(32, 21 + y, 10.6, 9.6, m.head); soft(s, m.head, 29, 17 + y, 12, 11); fur(s, m.head, 1, [20, 11 + y, 44, 31 + y], 1, 8);
  fur(s, m.fur, 1, [5, 12, 60, 56], 1.1, 5); fur(s, m.furD, 1, [14, 42, 50, 59], .8, 9);
  s.ell(32, 24 + y, 6.6, 6, m.face); soft(s, m.face, 30, 22 + y, 8, 8);
  /* solid form: the shaggy body a ball, the arms cylinders, the head's fur cap lit on its top plane, the leathery face
     its own forward volume with sockets and its shadow on the chest */
  { const F = A.POLISH_3D; F.form(s, m.fur, 31, 35, 16.6, 15, { spec: false, max: 3, clip: (px, py) => px > 15 && px < 47 && py > 28 });
    F.form(s, m.fur, 9.6, 40, 5.6, 14, { spec: false, max: 3, clip: px => px <= 15 }); F.form(s, m.fur, 52, 32, 5.6, 8, { spec: false, max: 2, clip: px => px >= 47 });
    F.form(s, m.head, 31, 20 + y, 11, 10, { spec: false, max: 3 }); F.form(s, m.face, 31.4, 23.6 + y, 6.8, 6.4, { spec: .05 }); F.socket(s, m.face, 29.2, 21.6 + y, 1.6, 1.4); F.socket(s, m.face, 34.8, 21.6 + y, 1.6, 1.4);
    F.cast(s, [m.head, m.face], m.fur, 2.4, .4); fur(s, m.fur, 1, [5, 12, 60, 56], 1.1, 5); fur(s, m.head, 1, [20, 11 + y, 44, 31 + y], 1, 8); F.bounce(s, [m.fur, m.head, m.furD]); }
  /* the near forearm coming toward us, its hand in front of the belly (its own volume, the body's shadow round it) */
  tube(s, [[52.6, 33], [51.6, 38.6], [49.4, 42.6]], 5.2, 4.8, m.furD); s.ell(48.4, 45, 4.8, 4, m.furD);
  { const F = A.POLISH_3D; F.form(s, m.furD, 50, 40, 5.6, 7.6, { spec: false, max: 3, lift: 1, clip: (px, py) => py < 50 }); fur(s, m.furD, 1, [43, 32, 57, 49], 1, 6); contact(s, m.furD, m.fur, 1); }
  for (const [x, h] of [[17, 8.6], [21, 7], [43, 7], [47, 8.6], [12, 5.6], [52, 5.6]]) s.poly([[x - 1.8, 25.8], [x, 25.8 - h], [x + 1.8, 25.8]], m.ice); s.edges(m.ice);
  s.outline();
  peye(s, 29.2, 21.6 + y, { rx: .9, ry: 1 }); peye(s, 34.8, 21.6 + y, { rx: .9, ry: 1 }); stroke(s, 27, 19.4 + y, 31, 20.6 + y, '#2a3a5a', .55); stroke(s, 37, 19.4 + y, 33, 20.6 + y, '#2a3a5a', .55);
  fe(s, 32, 23.6 + y, 1.2, .7, '#2a3a5a'); fe(s, 32, 27.4 + y, 3.6, 1.8, c.mouth); for (const x of [29.6, 34.4]) stroke(s, x, 25.8 + y, x, 27.6 + y, TOOTH, .45);
  for (const x of [6.4, 9, 11.6]) stroke(s, x, 54.4, x, 56, c.claw, .5); for (const x of [46.2, 48.4, 50.6]) stroke(s, x, 48.2, x, 50, c.claw, .5); for (const x of [18.6, 22, 25.4, 38.6, 42, 45.4]) fe(s, x, 60, .7, .5, c.claw); };
const yetiSide = p => s => { const m = yetiM(s, p), c = Object.assign({}, YETI, p); s.noGrain = [m.head, m.face];
  tube(s, [[24, 44], [20, 51], [20, 57]], 5.4, 5, m.furD); s.ell(20.4, 58, 6.4, 2.8, m.furD); tube(s, [[22, 28], [18, 39], [19, 49]], 5, 4.6, m.furD); s.ell(19.6, 51, 4.2, 3.8, m.furD);
  s.ell(30, 36, 15, 14, m.fur); soft(s, m.fur, 26, 28, 20, 18, { max: 3 });
  tube(s, [[34, 44], [38, 51], [39, 57]], 5.6, 5.2, m.fur); s.ell(41, 58, 6.6, 2.8, m.fur);
  s.ell(41, 23, 9.6, 9, m.head); soft(s, m.head, 39, 19, 11, 10); fur(s, m.head, 1, [31, 13, 51, 32], 1, 8);
  tube(s, [[36, 29], [44, 38], [51, 42]], 5.4, 4.8, m.fur); s.ell(53, 43.6, 4.4, 4, m.fur);
  fur(s, m.fur, 1, [10, 14, 60, 56], 1.1, 5); fur(s, m.furD, 1, [12, 40, 30, 59], .8, 9);
  s.ell(47, 25, 5.4, 5.6, m.face); s.ell(51.4, 27, 3, 3, m.face); soft(s, m.face, 46, 23, 7, 7);
  for (const [x, h] of [[22, 8], [27, 9], [32, 7], [17, 5]]) s.poly([[x - 1.8, 25], [x, 25 - h], [x + 1.8, 25]], m.ice); s.edges(m.ice);
  s.outline();
  peye(s, 47.6, 22.6, { rx: .9, ry: 1 }); stroke(s, 45.4, 20.4, 49.6, 21.4, '#2a3a5a', .55); fe(s, 53.6, 25.6, .7, .6, '#2a3a5a');
  fe(s, 51, 29.4, 2.6, 1.6, c.mouth); stroke(s, 49.6, 28, 49.6, 29.6, TOOTH, .45); stroke(s, 52.4, 28, 52.4, 29.6, TOOTH, .45);
  for (const x of [52, 54.4, 56.6]) stroke(s, x, 46.8, x + .6, 48.4, c.claw, .5); for (const x of [42, 45, 22, 25]) fe(s, x, 60, .7, .5, c.claw); };

/* the cloud giant: a tall old giant in sky-blue robes with a white beard to his belt, a gold-capped staff and cloud
   curling round his feet */
const CGIANT = { skin: '#dce4ec', robe: '#5a6aa8', robe2: '#3a4a7a', beard: '#f4f6f8', gold: '#e0b850', staff: '#8a6a40', cloud: '#f2f6fa', belt: '#e0b850' };
const giantM = (s, p) => { const c = Object.assign({}, CGIANT, p), R = mats(s, { skin: c.skin, face: c.skin, robe: [c.robe, { hi: .3 }], robe2: c.robe2, beard: [c.beard, { lo: .36, cool: '#6a7aa0' }],
  hair: [mix(c.beard, '#7a8aa8', .2), mix(c.beard, '#4a5a88', .42), mix(c.beard, '#8a98b4', .2), mix(c.beard, '#ffffff', .4), '#ffffff'], gold: [c.gold, { hi: .4, gl: .7 }], staff: c.staff, cloud: [c.cloud, { lo: .3, cool: '#8a9ac0' }], belt: c.belt });
  /* the white beard and the cloud at his feet are modelled by their shadows (third pass) */
  const m = Object.assign({}, R); paleUp(s, [m.beard, m.cloud], { cool: '#5a6ab0', warm: '#a8a8a0', cream: .14 }); return m; };
/* the cloud giant's crown of hair (owner, 6 Dec 2026, third pass: "hair still very white and flat on top; give the crown
   volume"): a dome lit from the top left, its lit locks near white and its shadow planes a cool grey-blue, a parting at
   (px, py) and strands that fan from it down and round the head, each with a dark groove and a lit sheen on the lit side */
const crown = (s, m, cx, cy, rx, ry, px0, py0) => { const F = A.POLISH_3D; F.form(s, m.hair, cx, cy, rx, ry, { spec: false, max: 3, hi: .56, mid: .3, reach: 1.4 });
  grain(s, m.hair, (x, y, l, fx, fy) => { if (l === 0) return null; const px = fx + .5, py = fy + .5, a = Math.atan2(px - px0, py - py0 + 1.2), u = a / (Math.PI / 13) + 40, f = u - Math.floor(u);
    if (Math.abs(px - px0) < .45 && py < py0 + 4.6) return 1;
    if (f < .2) return Math.max(1, l - 1);
    if (f > .48 && f < .66 && l >= 2 && px < cx + rx * .3) return Math.min(3, l + 1);
    return null; }); };
const giantFront = p => s => { const m = giantM(s, p); s.noGrain = [m.face, m.skin, m.beard, m.hair];
  tube(s, [[53, 59], [53, 6]], 1.1, 1.1, m.staff); s.ell(53, 5, 2.4, 2.4, m.gold); s.ell(53, 10, 1.8, 1, m.gold);
  s.poly([[21, 23], [43, 23], [49, 57], [15, 57]], m.robe); s.edges(m.robe); s.poly([[29, 26], [35, 26], [37, 57], [27, 57]], m.robe2); relight(s, m.robe, 28, 26, 22, 30, { max: 3 });
  s.rect(19, 38, 26, 2.6, m.belt);
  tube(s, [[21, 25], [16, 34], [15, 42]], 3.6, 3.2, m.robe); s.ell(15, 44, 2.8, 2.6, m.skin); tube(s, [[43, 25], [49, 31], [52, 34]], 3.6, 3.2, m.robe); s.ell(53, 35, 2.8, 2.8, m.skin);
  { const F = A.POLISH_3D; F.form(s, m.robe, 30.4, 38, 16, 20, { spec: false, max: 3, clip: (px, py) => py > 26 || (px > 22 && px < 42) }); F.form(s, m.robe2, 31, 42, 5, 16, { spec: false, max: 3 });
    F.form(s, m.robe, 49, 30, 5, 4, { spec: false, max: 2, reach: 1.3, clip: (px, py) => px > 42 && py < 37 }); F.cast(s, m.belt, [m.robe, m.robe2], 1.4, .3); }
  s.ell(32, 14, 8.6, 8.6, m.hair); s.ell(32, 15, 6.6, 6.4, m.face); soft(s, m.face, 30, 12, 8, 8);
  { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; pts.push([32 + 8.8 * Math.cos(a), 13.6 + 8.4 * Math.sin(a)]); }
    s.poly([...pts, [40.8, 15.4], [38.6, 12.6], [35, 10.8], [31, 11.4], [27.6, 10.6], [25, 12.6], [23.2, 15.4]], m.hair); }
  crown(s, m, 30.6, 12.4, 9.6, 8.6, 30.6, 5.4); A.POLISH_3D.form(s, m.face, 31, 15.6, 6.6, 6.4, { spec: .04, max: 4 }); A.POLISH_3D.cast(s, m.hair, m.face, 1.4, .3);
  s.poly([[24.6, 16], [39.4, 16], [39, 22], [36, 33], [32, 41], [28, 33], [25, 22]], m.beard); relight(s, m.beard, 29, 14, 12, 18, { max: 3 }); s.ell(29.4, 19, 3, 1.4, m.beard); s.ell(34.6, 19, 3, 1.4, m.beard);
  A.POLISH_3D.form(s, m.beard, 31, 24, 8, 14, { spec: false, max: 3, hi: .5, clip: (px, py) => py > 20 }); A.POLISH_3D.cast(s, m.beard, m.robe, 1.8, .4);
  for (const [x, r] of [[13, 4], [19, 4.6], [26, 4], [33, 4.6], [40, 4], [46, 4.6], [51, 3.6]]) s.ell(x, 57.4, r, 2.8, m.cloud);
  A.POLISH_3D.bounce(s, [m.robe, m.robe2, m.beard, m.hair]);
  s.outline();
  peye(s, 29.2, 14.4, { rx: .8, ry: 1.1 }); peye(s, 34.8, 14.4, { rx: .8, ry: 1.1 }); stroke(s, 27, 12, 31, 12.6, '#a8b0c0', .6); stroke(s, 37, 12, 33, 12.6, '#a8b0c0', .6); fe(s, 32, 17, .8, .6, '#b8a898'); };
/* the side view's beard (third pass, owner: "cream lit locks on the top left, cool lilac only in the grooves and
   underside"): it falls from the jaw in locks that lean a little forward; each lock's left side is lit cream, its right
   side the cream base, the grooves between them and the shadow under the jaw cool lilac (the beard's pale ramp), the
   front edge and the tip turned away in shadow, and a few strand tips low on the locks catch the light */
const sideBeard = (s, M) => A.bossGrain(s, M, (x, y, l, fx, fy) => { if (l === 0) return null; const px = fx + .5, py = fy + .5, t = Math.max(0, Math.min(1, (py - 17) / 23));
  const u = (px - 29.6 - (py - 17) * .2) / 2.5, f = u - Math.floor(u), lock = Math.floor(u), K = s.K || 1, ck = (Math.round(px * K) + Math.round(py * K)) % 2;
  if (py < 18.2 && px > 31.4) return 1;
  if (py > 19.6 + hash(lock * 5 + 1, 9) * 5 && (f < .1 || (f < .17 && ck))) return 1;
  const right = 38.6 - Math.max(0, py - 24) * .26;
  if (px > right - .9 && py > 20) return ck || px > right - .4 ? 1 : 2;
  if (t > .82) return f < .5 ? 2 : 1;
  if (py > 26 && f > .3 && f < .44 && hash(lock * 7 + 3, Math.floor(py * 1.2)) < .22) return 4;
  return f < .58 && t < .72 && px < 37 ? 3 : 2; });
const giantSide = p => s => { const m = giantM(s, p); s.noGrain = [m.face, m.skin, m.beard, m.hair];
  tube(s, [[22, 25], [18, 34], [19, 41]], 3.4, 3, m.robe2); s.ell(19, 43, 2.6, 2.4, m.skin);
  s.poly([[22, 23], [38, 23], [44, 57], [14, 57]], m.robe); s.edges(m.robe); s.poly([[34, 26], [39, 26], [43, 57], [36, 57]], m.robe2); relight(s, m.robe, 26, 26, 22, 30, { max: 3 });
  s.rect(20, 38, 20, 2.6, m.belt);
  tube(s, [[48, 59], [48, 6]], 1.1, 1.1, m.staff); s.ell(48, 5, 2.4, 2.4, m.gold); s.ell(48, 10, 1.8, 1, m.gold);
  tube(s, [[30, 25], [38, 31], [46, 33]], 3.6, 3.2, m.robe); s.ell(47.6, 33.4, 2.8, 2.8, m.skin);
  /* the hair: a crown over the brow that falls in long locks behind the neck to the shoulders, lit from the top-left */
  s.poly([[36.6, 9.6], [33, 6.4], [27, 6.2], [22.6, 9.6], [21, 16], [20.4, 23], [23, 25.4], [27.4, 24.6], [29, 19], [31, 13]], m.hair); s.ell(29.6, 11.4, 7, 5.6, m.hair);
  crown(s, m, 28.4, 11.6, 8.6, 9.6, 33.4, 6.4); paint(s, m.hair, m.hair, 1, (px, py) => Math.abs((px + py * .22 + 40) % 2.6 - 1.3) < .3 && py > 14, [20, 14, 29, 26]);
  s.ell(32.6, 15, 5.4, 6.2, m.face); s.ell(37.6, 16.4, 1.4, 1.6, m.face); soft(s, m.face, 31, 12, 8, 8); s.ell(29.8, 15.2, 1.3, 1.9, m.skin);
  s.poly([[27.4, 10.4], [31, 7.4], [36, 7.8], [37.6, 10.4], [34.6, 9.8], [31, 11.2], [28.6, 12.4]], m.hair); crown(s, m, 28.4, 11.6, 8.6, 9.6, 33.4, 6.4); A.POLISH_3D.cast(s, m.hair, m.face, 1.2, .3);
  s.poly([[30, 17], [38.6, 17.4], [39.4, 22], [38, 31], [35, 40], [31, 31], [29.6, 22]], m.beard); sideBeard(s, m.beard);
  for (const [x, r] of [[12, 4], [18, 4.6], [25, 4], [32, 4.6], [39, 4], [45, 4.6]]) s.ell(x, 57.4, r, 2.8, m.cloud);
  s.outline(); peye(s, 34.6, 14.4, { rx: .8, ry: 1.1 }); stroke(s, 32.6, 12, 36.6, 12.6, '#a8b0c0', .6); };

/* the golems: a body built of stones over a core that shows in every joint; the sky golem pale with moss, a carved
   rune on the breast and glowing cyan eyes, the magma golem dark basalt with lava in its joints and cracks and a molten
   heart. Each stone is its own rounded boulder (a big chest and shoulder mass, smaller belly and hip stones, arms of
   stacked boulders), lit as a solid from the top left; joints sink into dark occlusion (on the magma golem the lava in
   them lights its neighbours), the chest mass carries one core shadow and the head casts onto it. */
const GOLEM = { stone: '#c8c0a8', moss: '#6a8a4a', rune: '#7ae8ff', core: '#3a3830', seam: null };
const golemM = (s, p) => { const c = Object.assign({}, GOLEM, p); return mats(s, { stone: [c.stone, { lo: .4 }], stoneD: [mix(c.stone, '#1a1830', .26), { lo: .4 }], moss: c.moss,
  heat: [mix(c.stone, '#2a0800', .2), mix(c.stone, c.rune, .28), mix(c.stone, c.rune, .5), mix(c.rune, '#ffffff', .2), '#fff0c0'],
  core: c.seam ? [mix(c.rune, '#2a0800', .55), mix(c.rune, '#3a1000', .3), c.rune, mix(c.rune, '#ffffff', .45), '#fff8d0'] : [mix(c.core, '#000000', .3), mix(c.core, '#000000', .15), c.core, c.core, c.core],
  rune: [mix(c.rune, '#101820', .5), mix(c.rune, '#101820', .2), c.rune, mix(c.rune, '#ffffff', .5), '#ffffff'] }); };
/* a boulder lit as a solid, as A.POLISH_3D.form does (the same light, thresholds and reflected rim), but walked only
   over the stone's own box so twenty stones cost what one whole-sprite pass would */
const LV3 = (() => { const v = [-.52, -.64, .56], n = Math.hypot(...v); return v.map(x => x / n); })();
const lightStone = (s, M, cx, cy, rx, ry, spec, inside) => { const W = s.W, H = s.H, ex = rx * 1.12, ey = ry * 1.12;
  A.fineEach(s, cx - ex * 1.3, cy - ey * 1.3, cx + ex * 1.3, cy + ey * 1.3, (px, py, X, Y) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = Y * W + X; if (s.m[i] !== M || !(s.l[i] > 0) || !inside(px, py)) return;
    let nx = (px - cx) / ex, ny = (py - cy) / ey; const d = Math.hypot(nx, ny); if (d > 1.4) return; if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), v = nx * LV3[0] + ny * LV3[1] + nz * LV3[2], c = (X + Y) % 2 ? .045 : -.045;
    let st = v > .48 + c ? 3 : v > .1 + c ? 2 : 1; if (spec && (nx + .36) ** 2 + (ny + .44) ** 2 < .02) st = 4;
    if (st === 1 && d > .84 && nx * .6 + ny * .55 > .3) st = 2; s.l[i] = st; }); };
/* stones: [cx, cy, rx, ry, dark], drawn back to front; each sits in its own dark joint, then is lit as a boulder */
const stones = (s, m, c, list) => {
  for (const [cx, cy, rx, ry, dark] of list) { const M = dark ? m.stoneD : m.stone, k = rx + ry, sd = Math.floor(cx * 13 + cy * 7);
    /* a squared, slightly uneven boulder: a superellipse whose radius wanders a little round it, seeded by its place */
    const rad = a => { const ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a)); return Math.pow(Math.pow(ca, 3) + Math.pow(sa, 3), -1 / 3) * (1 + .07 * Math.sin(a * 3 + sd) + .05 * Math.sin(a * 5 + sd * .7)); };
    const R = new Float32Array(65); for (let i = 0; i <= 64; i++) R[i] = rad(i / 64 * Math.PI * 2 - Math.PI);
    const radAt = a => { const t = (a + Math.PI) / (Math.PI * 2) * 64, i = Math.floor(t); return R[i] + (R[Math.min(64, i + 1)] - R[i]) * (t - i); };
    const within = (px, py, gx, gy, g, f) => { const ux = (px - gx) / (rx + g), uy = (py - gy) / (ry + g); return Math.hypot(ux, uy) <= radAt(Math.atan2(uy, ux)) * f; };
    const inside = (px, py) => within(px, py, cx, cy, 0, 1.04);
    const fill = (gx, gy, g, mat) => { const ex = (rx + g) * 1.25, ey = (ry + g) * 1.25; A.fineEach(s, gx - ex, gy - ey, gx + ex, gy + ey, (px, py, X, Y) => { if (X < 0 || Y < 0 || X >= s.W || Y >= s.H) return; if (within(px, py, gx, gy, g, 1)) s.sf(X, Y, mat, 2); }); };
    fill(cx + .25, cy + .3, .9, m.core); fill(cx, cy, 0, M);
    lightStone(s, M, cx, cy, rx, ry, k > 9, inside);
    /* chips and pits on the face of the stone, from its own hash */
    paint(s, M, M, 1, (px, py) => { const h = hash(Math.floor(px * 1.6 + cx * 7), Math.floor(py * 1.6 + cy * 5)); return h < .045 && ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 < .6; }, [cx - rx, cy - ry, cx + rx, cy + ry]);
    paint(s, M, M, 3, (px, py) => { const h = hash(Math.floor(px * 1.6 + cx * 3), Math.floor(py * 1.6 + cy * 9)); return h < .03 && (px - cx) / rx + (py - cy) / ry < -.4; }, [cx - rx, cy - ry, cx + rx, cy + ry]); } };
/* after the stones: the core's rim on the silhouette goes (the stones make the outline), stone beside a joint on its
   lower or right side sinks into occlusion (or, beside lava, takes its glow), and the body's mass gets a core shadow */
const joints = (s, m, c, body) => { const W = s.W, H = s.H, K = s.K || 1, S = [m.stone, m.stoneD];
  { /* core within n steps of empty space goes, found in one breadth-first walk from the empty pixels */
    const n = Math.ceil(1.3 * K), dist = new Int16Array(W * H).fill(-1), q = []; for (let i = 0; i < W * H; i++) if (s.m[i] == null) { dist[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) { const i = q[h], X = i % W, dd = dist[i]; if (dd >= n) continue;
      for (const j of [X > 0 ? i - 1 : -1, X + 1 < W ? i + 1 : -1, i - W, i + W]) { if (j < 0 || j >= W * H || dist[j] >= 0 || s.m[j] !== m.core) continue; dist[j] = dd + 1; q.push(j); } }
    for (let i = 0; i < W * H; i++) if (dist[i] > 0) s.m[i] = null;
    /* pixels at the sprite's border count as next to empty space */ }
  const w = Math.max(1, Math.round(K * .6)), occ = [], hot = [];
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (!S.includes(s.m[i]) || !(s.l[i] > 0)) continue;
    let near = false, any = false; for (let j = 1; j <= w && !near; j++) { if (X + j < W && s.m[i + j] === m.core) near = true; if (Y + j < H && s.m[i + j * W] === m.core) near = true; }
    for (let j = 1; j <= w && !any; j++) for (const [a, b] of [[j, 0], [-j, 0], [0, j], [0, -j]]) { const X2 = X + a, Y2 = Y + b; if (X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H && s.m[Y2 * W + X2] === m.core) any = true; }
    let touch = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X2 = X + a, Y2 = Y + b; if (X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H && s.m[Y2 * W + X2] === m.core) touch = true; }
    if (c.seam && touch) hot.push(i); else if (near) occ.push(i); }
  for (const i of occ) s.l[i] = 1; for (const i of hot) { s.m[i] = m.heat; s.l[i] = 2; }
  /* the body's one core shadow: the planes of the whole mass turned from the light drop a step */
  const [bx, by, brx, bry] = body; A.bossGrain(s, m.stone, (x, y, l, fx, fy) => { if (l === 0) return null; const nx = (fx + .5 - bx) / brx, ny = (fy + .5 - by) / bry; if (nx * nx + ny * ny > 1.1) return null;
    return nx * .62 + ny * .5 > .42 + (ck2(s, fx, fy) ? .05 : -.05) ? Math.max(1, l - 1) : null; });
  A.bossGrain(s, m.stoneD, (x, y, l, fx, fy) => { const nx = (fx + .5 - bx) / brx, ny = (fy + .5 - by) / bry; if (l === 0 || nx * nx + ny * ny > 1.1) return null; return nx * .62 + ny * .5 > .42 ? Math.max(1, l - 1) : null; }); };
const ck2 = (s, fx, fy) => { const k = s.K || 1; return (Math.round((fx + .5) * k - .5) + Math.round((fy + .5) * k - .5)) % 2; };
const cracks = (s, m, c, list) => { if (!c.seam) return; for (const pts of list) tube(s, pts, .45, .3, m.core, { flat: 3 }); };
const golemFront = p => s => { const m = golemM(s, p), c = Object.assign({}, GOLEM, p);
  stones(s, m, c, [
    /* legs: thigh boulders over broad feet */
    [24.4, 50.4, 5.2, 4.6, 1], [39.6, 50.4, 5.2, 4.6, 1], [23.8, 57, 6.6, 2.9], [40.2, 57, 6.6, 2.9],
    /* hips and belly */
    [32, 44.6, 9.6, 3.8, 1], [26.6, 39.2, 5.8, 4.2], [37.6, 39.6, 5.2, 4], [32, 34.6, 3.4, 2.8, 1],
    /* arms: stacked boulders, the fists the biggest */
    [11.2, 35.6, 4.4, 4.6, 1], [52.8, 35.6, 4.4, 4.6, 1], [10.2, 43.4, 5.2, 4.2], [53.8, 43.4, 5.2, 4.2], [10.6, 50.6, 6, 4.4], [53.4, 50.6, 6, 4.4],
    /* the chest mass: two great slabs and the shoulders over them */
    [24.6, 29.4, 8.4, 6.4], [39.4, 29.6, 8.2, 6.2], [13.4, 27, 6.4, 5.4], [50.6, 27.2, 6.2, 5.2],
    /* the head, a brow stone over it */
    [32, 16, 7.6, 7.2], [32, 10.6, 5.4, 2.6, 1]]);
  joints(s, m, c, [32, 34, 22, 16]);
  /* the head's cast shadow on the chest, the brow's on the eyes */
  paint(s, [m.stone, m.stoneD], m.stone, 1, (px, py) => ((px - 32.8) / 7) ** 2 + ((py - 24.4) / 1.7) ** 2 < 1, [24, 22, 41, 27]);
  paint(s, m.stone, m.stone, 1, (px, py) => py > 13 && py < 16.6 && Math.abs(px - 32) < 6.2 && Math.abs(px - 32) > .8, [25, 12, 39, 17]);
  s.rect(28.4, 19.4, 7.4, 1.1, m.stoneD, { flat: 0 });
  cracks(s, m, c, [[[20, 26.6], [22.6, 29.6], [21.6, 32.6]], [[44, 26.4], [41.4, 29.4], [43, 32.2]], [[24, 37.6], [26.6, 40.6]], [[9, 49], [12, 51.6]], [[29, 12.6], [27.6, 15]]]);
  if (c.seam) s.ell(32, 31.8, 3.6, 3.6, m.core, { flat: 3 });
  else { s.ell(17.4, 22.8, 3.8, 1.6, m.moss); s.ell(27.4, 9, 3, 1.4, m.moss); s.ell(45.6, 37, 2.2, 1.3, m.moss); s.ell(9.4, 23, 2.4, 1.3, m.moss); s.ell(36.6, 54.8, 2.2, 1.1, m.moss); fur(s, m.moss, 1, [5, 6, 50, 56], 1, 3); }
  s.outline(); glow(s, 28.8, 15, c.rune, 1.4, 1); glow(s, 35.2, 15, c.rune, 1.4, 1);
  if (c.seam) glow(s, 32, 31.8, '#fff8c0', 2, 2);
  else for (const [a, b, d, e] of [[23, 27, 23, 31.4], [23, 29.2, 26, 27], [41, 27, 41, 31.4], [41, 29.2, 38, 31.4]]) stroke(s, a, b, d, e, c.rune, .4); };
/* views matched 12 Dec 2026: the front's build and stance are the golem's (owner: "the front is a squat mass of
   boulders while the side is a thin column of stones"), so the profile is the same mass seen from its left: a deep
   chest of two great slabs under a shoulder boulder, the same belly, hip and thigh stones, and the arms of stacked
   boulders hanging a little forward of the body to fists as big as the front's, the far arm in the dark behind */
const golemSide = p => s => { const m = golemM(s, p), c = Object.assign({}, GOLEM, p);
  stones(s, m, c, [
    /* the far leg and the far arm, in the dark behind */
    [26.4, 50.4, 5.2, 4.6, 1], [26, 57, 6.6, 2.8, 1], [31.6, 35, 4.4, 4.6, 1], [34, 43, 5, 4.2, 1], [35, 50.6, 5.8, 4.4, 1],
    /* the body: the hunched back, the hips and belly, the great chest */
    [19.8, 30.8, 7.6, 7.4], [28.6, 44.8, 9, 3.8, 1], [26.6, 39.4, 6.6, 4.6], [35.4, 39.6, 5.2, 4.2], [31, 29.8, 10, 7],
    /* the near leg */
    [33.2, 50.4, 5.4, 4.8, 1], [36, 57, 7, 2.9],
    /* the shoulder boulder over the chest */
    [29.4, 25.4, 7.2, 5.8],
    /* the head, its brow stone and jutting jaw */
    [35.6, 16.4, 7.4, 7.2], [36.8, 10.8, 5.2, 2.5, 1], [42.2, 19, 2.4, 2.8, 1],
    /* the near arm: upper arm, forearm and the great fist, hanging a little forward of the body */
    [37, 34.4, 4.6, 5, 1], [40.4, 42.4, 5.4, 4.4], [42.4, 50.2, 6.4, 4.6]]);
  joints(s, m, c, [30, 34, 20, 16]);
  paint(s, [m.stone, m.stoneD], m.stone, 1, (px, py) => ((px - 36.4) / 6.4) ** 2 + ((py - 24.8) / 1.6) ** 2 < 1, [29, 22, 44, 27]);
  paint(s, m.stone, m.stone, 1, (px, py) => py > 13.4 && py < 17 && px > 38 && px < 43.6, [37, 12, 45, 18]);
  s.rect(39.6, 20, 4.4, 1.1, m.stoneD, { flat: 0 });
  cracks(s, m, c, [[[15.6, 28.6], [18.2, 31.4], [17.2, 34.4]], [[24.4, 28], [26.6, 30.6]], [[24.6, 37.6], [27, 40.6]], [[40.4, 48.8], [43.4, 51.4]], [[33.6, 13], [32.2, 15.4]]]);
  if (c.seam) s.ell(36, 31.4, 3, 3.4, m.core, { flat: 3 });
  else { s.ell(27.6, 20.6, 3.6, 1.6, m.moss); s.ell(32.6, 9.4, 3, 1.4, m.moss); s.ell(15.4, 31.4, 2.2, 1.3, m.moss); s.ell(35.6, 55, 2.2, 1.1, m.moss); fur(s, m.moss, 1, [12, 6, 50, 56], 1, 3); }
  s.outline(); glow(s, 40.2, 15.4, c.rune, 1.4, 1);
  if (c.seam) glow(s, 36, 31.4, '#fff8c0', 1.6, 2); else for (const [a, b, d, e] of [[36.4, 27, 36.4, 31.4], [36.4, 29.2, 39, 27]]) stroke(s, a, b, d, e, c.rune, .4); };

/* ================================ REGISTRATION ================================ */
for (const [id, P] of Object.entries(PEOPLE)) own(id, P.front({}), P.side({}));
for (const [id, P] of Object.entries(KNIGHTS)) own(id, P.front({}), P.side({}));
own('imp', IMP.front({}), IMP.side({}));
own('wreckling', wreckFront({}), wreckSide({}));
own('troll', trollFront({}), trollSide({}), { big: true });
own('yeti', yetiFront({}), yetiSide({}), { big: true });
own('cloud_giant', giantFront({}), giantSide({}), { big: true });
own('golem', golemFront({}), golemSide({}), { big: true });
own('magma_golem', golemFront({ stone: '#4a3a36', rune: '#ffb040', seam: 1 }), golemSide({ stone: '#4a3a36', rune: '#ffb040', seam: 1 }), { big: true });

/* ================================ TOWER FLOORS ================================ */
/* each tower dresses its floors in its own livery (the tower boss's colours): the base creature's drawing with its
   cloth, metal or hide re-dyed */
/* the Hollow tower's livery: grave-violet steel and a shroud of dusk (owner, 6 Dec 2026, second pass: "the Hollow tower
   floor is very dark; lift its palette so its form reads on the dark fight stage while keeping its mood") */
const HOLLOW = { metal: '#5a4e86', cape: '#3c3060', coat: '#463a6c', trou: '#463a6c', rag: '#4a3e6e', glow: '#e4d4ff', blade: '#c0a2ff' };
const FLOORS = {
  tw_saltmere_3: () => own('tw_saltmere_3', PEOPLE.pirate.front({ coat: '#2e4a6a', hat: '#1e2a3a', hatT: '#f0d870', tabard: '#2e4a6a', trou: '#4a4038' }), PEOPLE.pirate.side({ coat: '#2e4a6a', hat: '#1e2a3a', hatT: '#f0d870', tabard: '#2e4a6a', trou: '#4a4038' }), { big: true }),
  tw_saltmere_4: () => own('tw_saltmere_4', wreckFront({ plank: '#7a6a58', plankD: '#4a3e34', glow: '#f4e08a', rope: '#e0c860' }), wreckSide({ plank: '#7a6a58', plankD: '#4a3e34', glow: '#f4e08a', rope: '#e0c860' }), { big: true }),
  tw_ironpeak_2: () => own('tw_ironpeak_2', yetiFront({ fur: '#d8e6f2', face: '#4a6a98', ice: '#c8f0ff' }), yetiSide({ fur: '#d8e6f2', face: '#4a6a98', ice: '#c8f0ff' }), { big: true }),
  tw_ironpeak_3: () => own('tw_ironpeak_3', trollFront({ hide: '#7a9aa8', belly: '#a8c0c8', cloth: '#4a5a6a', moss: '#a8c8e0', ice: '#c8f0ff', eye: '#bfefff' }), trollSide({ hide: '#7a9aa8', belly: '#a8c0c8', cloth: '#4a5a6a', moss: '#a8c8e0', ice: '#c8f0ff', eye: '#bfefff' }), { big: true }),
  tw_emberfall_3: () => own('tw_emberfall_3', KNIGHTS.emberlord.front({ metal: '#5a5a62', tabard: '#e0703a', glow: '#ffd060' }), KNIGHTS.emberlord.side({ metal: '#5a5a62', tabard: '#e0703a', glow: '#ffd060' }), { big: true }),
  tw_skyreach_3: () => own('tw_skyreach_3', giantFront({ robe: '#c8bc98', robe2: '#a89a70', gold: '#c8a04a', belt: '#c8a04a', cloud: '#e8f4ff' }), giantSide({ robe: '#c8bc98', robe2: '#a89a70', gold: '#c8a04a', belt: '#c8a04a', cloud: '#e8f4ff' }), { big: true }),
  tw_skyreach_4: () => own('tw_skyreach_4', PEOPLE.galehermit.front({ hood: '#6a8aa8', coat: '#a8c8e0', x1: '#c8a04a', tabard: '#5a7ab8' }), PEOPLE.galehermit.side({ hood: '#6a8aa8', coat: '#a8c8e0', x1: '#c8a04a', tabard: '#5a7ab8' }), { big: true }),
  tw_hollow_3: () => own('tw_hollow_3', KNIGHTS.hollow_wight.front(HOLLOW), KNIGHTS.hollow_wight.side(HOLLOW), { big: true })
};
/* the floors' 64 x 64 views carry the floors' surface grain (as pixel_views.js gave the old ones: the fight stage's fine
   detail, not flat blocks): short two-tall strokes one step down their own ramp (one step up in the shadow), by a fixed hash, only
   inside a colour (never its edge, an outline or a fixed mark), added to the finished picture. The grain is cloth and
   hide: it stays off faces, heads and hands (owner, 6 Dec 2026, second pass: "the floor grain reads speckly on faces"),
   the drawing's s.noGrain materials, or, for the hand-drawn floors, their skin (o.skins: the base colours) and the
   head at the top of the figure (o.head) */
const floorGrain = (s, ramps, o = {}) => { const t = s && (s.big && s.K > 1 ? s.big : s); if (!t || !t.render || t.grained || !ramps) return s; const down = new Map(), skip = new Set();
  for (const i of (s.noGrain || [])) if (ramps[i]) for (const c of ramps[i]) if (c) skip.add(String(c).toLowerCase());
  const skins = (o.skins || []).flatMap(k => [k, mix(k, '#1a3020', .32)]).map(k => String(k).toLowerCase());
  for (const r of ramps) if (skins.includes(String(r[2]).toLowerCase())) for (const c of r) if (c) skip.add(String(c).toLowerCase());
  for (const r of ramps) for (let i = 1; i < 5; i++) if (r[i] && !down.has(String(r[i]).toLowerCase())) down.set(String(r[i]).toLowerCase(), i === 1 ? r[2] : r[i - 1]);
  const r0 = t.render; t.grained = true;
  t.render = q => { const src = r0.call(t, q); if (!src || !src.length) return src; const W = t.w * t.h === src.length ? t.w : Math.round(Math.sqrt(src.length)), H = Math.floor(src.length / W), out = src.slice();
    const at = (X, Y) => src[Y * W + X]; let top = 0; if (o.head) { while (top < H && !src.slice(top * W, top * W + W).some(Boolean)) top++; } const headEnd = o.head ? top + (H - top) * o.head : -1;
    for (let Y = 1; Y < H - 1; Y++) { if (Y < headEnd) continue; const band = Y >> 1; for (let X = 1; X < W - 1; X++) { const c = at(X, Y); if (!c || hash(band, X * 7 + 3) * 9 >= 1 || skip.has(String(c).toLowerCase())) continue;
      const d = down.get(String(c).toLowerCase()); if (!d || at(X - 1, Y) !== c || at(X + 1, Y) !== c || at(X, Y - 1) !== c || at(X, Y + 1) !== c) continue; out[Y * W + X] = d; } }
    return out; };
  return s; };
const grainBig = id => { for (const v of ['front', 'side']) { const g = A.BIG_VIEWS[v][id]; if (!g) continue;
  const h = () => { const s = g(); return floorGrain(s, s && (s.mats || (s.big && s.big.mats))); }; Object.assign(h, g); h.fin = true; A.BIG_VIEWS[v][id] = h; } };
for (const [id, f] of Object.entries(FLOORS)) { f(); grainBig(id); }
/* the floors of the hand-drawn creatures (js/pixel_hand_1.js): the hand drawing with its cloth re-dyed in the tower's
   livery. A material is matched by its base colour (the middle of its ramp) and given the livery colour's ramp. */
const SKIN = { tw_willowbrook_1: ['#7aa65a'], tw_willowbrook_2: ['#7fae5c'], tw_willowbrook_4: ['#628f44', '#7aa056'], tw_mossbarrow_1: [], tw_mossbarrow_3: ['#d0a088'] };
const DYE = {
  tw_willowbrook_1: ['goblin_hexer', { '#5c3a6e': '#7a6a48', '#48305e': '#5a4c34', '#b03a3a': '#e8c860', '#e2d4b4': '#c8b48a' }],
  tw_willowbrook_2: ['goblin_raider', { '#8a3e2e': '#8a7a50', '#683331': '#6a5c3c', '#3e3428': '#5a4a30', '#8a5232': '#e8c860' }],
  tw_willowbrook_4: ['goblin_brute', { '#6a4a2e': '#9a8a62', '#523b31': '#7a6c4a', '#4a4a56': '#e8c860' }],
  tw_mossbarrow_1: ['scarecrow', { '#7a4a3a': '#3f6a40', '#583428': '#2c4c30', '#8a3a2a': '#c8b060', '#6a7a4a': '#8a6a3a' }],
  tw_mossbarrow_3: ['bramble_witch', { '#6a2a4a': '#2e5a36', '#3e4e2a': '#4a3a2a', '#3a1a3a': '#c8b060' }]
};
const dye = (s, map) => { for (const t of [s, s && s.big]) if (t && t.mats) t.mats = t.mats.map(r => { const n = map[String(r[2]).toLowerCase()]; if (!n) return r; const q = A.ramp(n); return [q.out, q.lo, q.base, q.hi, q.gl]; }); return s; };
const DYED = [];
for (const [id, [base, map]] of Object.entries(DYE)) { const fF = A.VIEWS.front[base], fS = A.VIEWS.side[base]; if (!fF || !fS) continue;
  const mk = (f, k) => { const g = k ? () => { let ramps = null; const s = A.atScale(k, () => { const d = dye(f(), map); ramps = d && (d.mats || (d.big && d.big.mats)); return d; }); return floorGrain(s, ramps, { head: id === 'tw_mossbarrow_1' ? .3 : 0, skins: SKIN[id] }); } : () => dye(f(), map); g.hand = true; g.dyed = base; if (k) g.fin = true; return g; };
  A.VIEWS.front[id] = mk(fF); A.VIEWS.side[id] = mk(fS); A.BIG_VIEWS = A.BIG_VIEWS || { front: {}, side: {} }; A.BIG_VIEWS.front[id] = mk(fF, 2); A.BIG_VIEWS.side[id] = mk(fS, 2); DYED.push(id); }
A.POLISH3 = { owned: () => OWNED.slice(), dyed: () => DYED.slice(), floors: () => [...Object.keys(FLOORS), ...Object.keys(DYE)] };
})();
