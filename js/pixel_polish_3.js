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
   with a bindle) and the Frostling (an ice-troll pup, as its lore says, with a snowball). The wreckling is a man of ship's planks, and the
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
/* True anatomy (owner, 12 Dec 2026: "redraw to make them more anatomically accurate"; docs/anatomy/humanoids.md Part 1):
   the chibi head stays, and the body from the chin down is a real body scaled evenly over the chin-to-sole length B.
   Each landmark is its real share of B above the sole: shoulder joint .94, elbow .72, waist .69, hip joint .61, wrist
   .56, crotch .54, fingertips .43, knee .33, ankle .045. Widths may be thickened (up to about 1.3 x), lengths never.
   The builds: 'man' (2.5 heads), 'big' (the bosun: shoulders 1.2 x, chest depth .72 of its width), 'stout' (the dwarf:
   a full trunk on short legs, hip at .45 B and knee at .24 B, the arms shortened), 'kobold' (a reptile head on the man's
   plan), 'small' (companions and imps, 2 heads, thin limbs), 'child' (Gobbo: a toddler's shorter legs, hip at .58 B) and
   'giant' (the cinder and void knights at 2.2-2.3 m: a smaller head on a heavier body, owner's decision). px is the
   profile's plumb line (ear, shoulder, hip, ankle), hx the profile head's centre, dr the side torso's depth over its
   front width. */
const SOLE = 60;
const build = (hy, hr, o = {}) => { const chin = o.chin || hy + hr * .83 + 1.6, Bh = SOLE - chin, f = Object.assign({ shJ: .94, elb: .72, belt: .69, hipJ: .61, wri: .56, crotch: .54, ft: .43, kn: .33, ank: .045 }, o.f || {});
  const B = { hy, hr, chin, hx: 30, px: 29.4, W: 6.6, hw: 5, lx: 2.7, legR: [2.5, 1.9, 2.1, 1.5], armR: [2, 1.6], hand: 1.9, dr: .6, foot: 1 };
  for (const k of Object.keys(f)) B[k] = SOLE - f[k] * Bh;
  B.sh = B.shJ - 1.2; Object.assign(B, o); delete B.f; B.hip = B.hipJ; B.legTop = B.hipJ; B.legX = B.lx; B.legW = B.legR[0] * 2; return B; };
const BUILD = {
  man: build(17, 9.6),
  big: build(16.6, 9.6, { W: 8.4, hw: 6.2, lx: 3.3, legR: [2.9, 2.2, 2.4, 1.8], armR: [2.5, 2], hand: 2.2, dr: .72 }),
  stout: build(19.5, 9.8, { f: { elb: .66, belt: .62, hipJ: .45, wri: .5, crotch: .42, ft: .4, kn: .24 }, W: 8.2, hw: 6.4, lx: 3.4, legR: [3, 2.5, 2.6, 2], armR: [2.6, 2.2], hand: 2.3, dr: .72, foot: 1.1 }),
  kobold: build(19, 9.6, { chin: 28.4, W: 6, hw: 4.8, lx: 3, legR: [2.6, 2, 2.1, 1.6], armR: [1.9, 1.5], hand: 1.8 }),
  small: build(20, 10.6, { W: 5.2, hw: 4, lx: 2.2, legR: [2, 1.5, 1.6, 1.2], armR: [1.6, 1.3], hand: 1.7 }),
  child: build(20, 10.6, { f: { hipJ: .58, kn: .3, crotch: .52 }, W: 5.8, hw: 4.6, lx: 2.4, legR: [2.3, 1.8, 1.9, 1.5], armR: [1.7, 1.4], hand: 1.8 }),
  /* the frostling, a troll pup (Part 6): a pup's big head on the troll's plan, short heavy legs (hip at .5 B), arms to
     the knee, a barrel chest and belly (depth .85 of its width) */
  pup: build(18, 11.2, { f: { elb: .62, belt: .6, hipJ: .5, wri: .41, crotch: .46, ft: .3, kn: .26 }, W: 7.4, hw: 6.2, lx: 3.6, legR: [3.3, 2.8, 2.9, 2.5], armR: [2.5, 2.3], hand: 2.5, dr: .85, foot: 1.15 }),
  giant: build(13.6, 8, { chin: 22, W: 9.2, hw: 6.8, lx: 3.6, legR: [3.3, 2.6, 2.8, 2.2], armR: [2.9, 2.4], hand: 2.5, dr: .66, foot: 1.1 }) };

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
const headSide = (s, m0, o, B) => { const m = headM(m0), cx = B.hx, cy = B.hy, r = B.hr, h = o.head || 'human';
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
const hat = (s, m0, o, B, side) => { const m = headM(m0); const cx = side ? B.hx : 32, cy = B.hy, r = B.hr, k = o.hat; if (!k) return;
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
  if (side) { const cx = B.hx;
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

/* ---------- the body (true anatomy, owner 12 Dec 2026; docs/anatomy/humanoids.md Part 1) ---------- */
/* Below the chin every chibi is a real body scaled evenly over the chin-to-sole length B (build() above): the shoulder
   joint at 0.94 B, the elbow at the waist (0.72), the hip joint at 0.61, the wrist at the crotch (0.56), the fingertips
   at mid-thigh (0.43), the knee a third of the way up with thigh and shank equal. The arm hangs from a shoulder corner
   (the trapezius slopes from the neck to it); in profile the torso is 0.6 of its front width (the build's dr) with an
   S-curve spine (chest forward, lumbar hollow, buttocks behind) and the ear, shoulder, hip and ankle on one plumb line
   (B.px). Front and side are one pose: the weapon arm's elbow at the waist with the fist forward at elbow height. */
const sleeveOf = (m, o) => o.sleeve === 'shirt' ? m.shirt : o.sleeve === 'metal' ? m.metal : o.sleeve === 'rag' ? m.rag : o.sleeve === 'skin' ? m.skin : m.coat;
const handOf = (m, o) => o.sleeve === 'metal' ? m.metal : o.hands === 'bone' ? m.bone : m.skin;
const mirror = (half, cx) => [...half, ...half.slice().reverse().map(([x, y]) => [2 * cx - x, y])];
/* the front torso: the neck's base, the trapezius down to a shoulder corner, the chest, the waist in at the belt and the
   hips out over the hip joints, down to a hem (flare: how far the hem stands out past the hips) */
const torsoF = (B, hem, flare = 0, cx = 32) => mirror([[cx + 2.4, B.sh - .8], [cx + B.W - 1.5, B.sh + .1], [cx + B.W, B.shJ + .4], [cx + B.W - .3, B.elb - 1.2], [cx + B.W - 1.1, B.belt], [cx + B.hw, B.hipJ + .4], [cx + B.hw + flare, hem]], cx);
/* a bat's wing (the imp; Part 7: the membrane on the arm and four long fingers, a short clawed thumb free at the leading
   edge, the trailing edge from the fifth finger to the leg at the ankle): root at the shoulder blade, elbow, wrist, the
   tips of fingers 2-5 and the anchor on the leg; the membrane's edge between two tips curves in toward the wrist */
const batWing = (s, m, root, elbow, wrist, tips, anchor, mem, bone) => { const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const edge = [root, elbow, wrist]; const ends = [...tips, anchor];
  for (let i = 0; i < ends.length; i++) { edge.push(ends[i]); if (i + 1 < ends.length) edge.push(lerp(lerp(ends[i], ends[i + 1], .5), i + 1 === ends.length - 1 ? root : wrist, .26)); }
  s.poly(edge, mem); s.edges(mem);
  tube(s, [root, elbow, wrist], 1.1, .8, bone); for (const t of tips) tube(s, [wrist, t], .6, .3, bone);
  tube(s, [wrist, lerp(wrist, lerp(elbow, tips[0], .5), .5)], .55, .35, bone); };

/* ---- legs, front ---- */
const legsFront = (s, m, o, B) => { const cx = 32, lg = o.legs || 'trou', { hipJ, kn, ank, lx } = B, R = B.legR, wide = o.wide ? 1.4 : 0, ft = B.foot || 1;
  for (const d of [-1, 1]) { const hx = cx + d * lx, kx = cx + d * (lx - .3 + wide * .5), ax = cx + d * (lx - .1 + wide);
    if (lg === 'robe') { s.ell(ax + d * .5, 58.8, 2.8, 1.7, m.boot); continue; }
    if (lg === 'bones') { tube(s, [[hx, hipJ - .2], [kx, kn - .9]], 1, .85, m.bone); s.ell(kx, kn - .2, 1.3, 1.2, m.bone);
      tube(s, [[kx - d * .4, kn + .8], [ax - d * .4, ank]], .8, .6, m.bone); tube(s, [[kx + d * .8, kn + 1], [ax + d * .6, ank - .4]], .48, .4, m.bone); s.ell(ax + d * .9, 59, 2.6, 1.2, m.bone); continue; }
    if (lg === 'lizard') { /* sprawled: the thigh out to the side, the knee wide, the shank down to a long-toed foot turned out */
      const KX = cx + d * (lx + 3.4), AX = cx + d * (lx + 2.6); tube(s, [[hx, hipJ - .6], [KX, kn - 1.6]], R[0], R[1] + .4, m.trou);
      tube(s, [[KX, kn - 1.6], [AX + d * .3, kn + 3], [AX, ank]], R[1] + .7, R[3] + .4, m.skin); s.ell(AX + d * 1.2, 59, 3.2, 1.5, m.skin); continue; }
    const legM = lg === 'greave' ? m.metal : m.trou;
    tube(s, [[hx, hipJ - 1.6], [kx, kn]], R[0], R[1], legM);
    if (lg === 'peg' && d > 0) { s.ell(kx, kn + .8, R[1] + .6, 1.3, m.belt); tube(s, [[kx, kn + 1.2], [ax, 59.6]], 1.4, 1, m.wood); continue; }
    const shank = lg === 'bare' ? m.skin : legM;
    tube(s, [[kx, kn], [kx + d * .1, kn + 3.2], [ax, ank]], R[1] + .1, R[3], shank); s.ell(kx + d * .05, kn + 3.6, R[2], 2.6, shank);
    if (lg === 'bare') { s.ell(kx, kn + 1.4, R[1] + .7, 1.1, m.trou); s.ell(ax + d * .7, 59, 2.4 * ft, 1.4, m.skin); continue; }
    if (lg === 'claw') { s.ell(ax + d * .7, 59, 2.6 * ft, 1.5, m.skin); continue; }
    if (lg === 'greave') { s.ell(kx, kn, R[1] + 1, R[1] + .5, m.metal); s.ell(ax + d * .6, 58.8, 2.6 * ft, 1.8, m.metal); continue; }
    /* boots to below the knee, a foot turned a little out */
    tube(s, [[ax, kn + 3.6], [ax, ank]], R[2] + .5, R[3] + .7, m.boot); s.ell(ax + d * .7, 58.8, 2.7 * ft, 1.8, m.boot); } };

/* ---- legs, side (facing right): the near leg forward and lit, the far leg back in shadow; knees bend forward ---- */
const legSide = (s, m, o, B, near) => { const lg = o.legs || 'trou', { hipJ, kn, ank, px } = B, R = B.legR, ft = B.foot || 1, st = o.stoop ? 1 : 0, k = near ? 1 : 0;
  const hx = px + (near ? .6 : -.6), kx = near ? px + 3.2 + st * 1.4 : px - 1.4 + st * 1.2, ax = near ? px + 3.8 : px - 4.6, ay = near ? ank : ank - .3;
  const dk = (a, b) => (k ? a : b);
  const legM = lg === 'greave' ? dk(m.metal, m.metalD) : dk(m.trou, m.trouD), skin = dk(m.skin, m.skinD), boot = m.boot;
  const foot = (M, toe = 5.2) => s.poly([[ax - 1.8, 56.2], [ax + 1.2, 56], [ax + 2.6, 57.2], [ax + toe * ft, 58.2], [ax + (toe + .2) * ft, 59.8], [ax - 2.2, 59.8]], M);
  if (lg === 'robe') { s.ell(ax + 1.4, 58.8, 3.2, 1.7, boot); return; }
  if (lg === 'bones') { const b = dk(m.bone, m.boneD); tube(s, [[hx, hipJ - .4], [kx, kn - .8]], 1, .85, b); s.ell(kx + .5, kn - .2, 1.1, 1.2, b);
    tube(s, [[kx, kn + .6], [ax, ay]], .85, .6, b); tube(s, [[kx - .9, kn + 1], [ax - .8, ay - .6]], .45, .4, b); s.poly([[ax - 1.6, 58], [ax + 4.4, 59], [ax + 4.4, 59.8], [ax - 1.8, 59.8]], b); return; }
  if (lg === 'lizard') { const KX = near ? px + 4.4 : px + .6, AX = near ? px + 3.4 : px - 2.8;
    tube(s, [[hx, hipJ - .6], [KX, kn - 2]], R[0], R[1] + .4, legM); tube(s, [[KX, kn - 2], [AX, ank]], R[1] + .7, R[3] + .4, skin);
    s.poly([[AX - 1.6, 57], [AX + 1.6, 56.8], [AX + 6.4, 58.6], [AX + 6.6, 59.8], [AX - 2, 59.8]], skin); return; }
  tube(s, [[hx, hipJ - 1.4], [kx, kn]], R[0], R[1], legM);
  if (lg === 'peg' && near) { s.ell(kx + .2, kn + .8, R[1] + .5, 1.3, m.belt); tube(s, [[kx + .2, kn + 1.2], [kx + 1, 59.6]], 1.4, 1, m.wood); return; }
  const shank = lg === 'bare' ? skin : legM;
  tube(s, [[kx, kn], [kx - .7, kn + 3.4], [ax, ay]], R[1] + .1, R[3], shank); s.ell(kx - .9, kn + 3.4, R[2], 2.6, shank);
  if (lg === 'bare') { s.ell(kx - .2, kn + 1.4, R[1] + .7, 1.1, legM); foot(skin, 4.4); return; }
  if (lg === 'claw') { foot(skin, 4.8); return; }
  if (lg === 'greave') { s.ell(kx + .5, kn, R[1] + .8, R[1] + .6, legM); s.poly([[ax - 1.8, 56], [ax + 1.4, 56], [ax + 6 * ft, 58.8], [ax + 6 * ft, 59.8], [ax - 2.2, 59.8]], legM); return; }
  tube(s, [[kx - .8, kn + 3.6], [ax, ay]], R[2] + .5, R[3] + .7, boot); foot(boot); };

/* ---- the torso, front ---- */
const torsoFront = (s, m, o, B) => { const cx = 32, t = o.torso || 'tunic', { W, hw, sh, shJ, elb, belt, hipJ, crotch, kn } = B;
  if (t === 'robe') { /* hung from the shoulder points, falling in pipe folds to the ground */
    s.poly(mirror([[cx + 2.4, sh - .8], [cx + W - 1.5, sh + .1], [cx + W, shJ + .4], [cx + W + .2, belt], [cx + W + 2, 50], [cx + W + 3.4, 58.4]], cx), m.coat); s.edges(m.coat);
    if (o.hem) for (let x = cx - W - 3.4; x < cx + W + 3; x += 3.4) s.poly([[x, 57.4], [x + 1.7, 59.6], [x + 3.4, 57.4]], m.coat); return; }
  if (t === 'ribs') { const b = m.bone, r0 = shJ + 1.2, r1 = elb + .6;
    tube(s, [[cx, sh - 1.4], [cx, hipJ - 1]], .9, .9, b);
    for (let i = 0; i < 4; i++) { const y = r0 + i * (r1 - r0) / 3.4, w = W - 2.8 + i * .55; for (const d of [-1, 1]) tube(s, [[cx + d * .8, y], [cx + d * w, y + 1], [cx + d * (w - .8), y + 2.4]], .72, .55, b); }
    tube(s, [[cx, shJ + .6], [cx, r0 + 5]], .85, .7, b);
    for (const d of [-1, 1]) tube(s, [[cx + d * (W - .4), shJ - .2], [cx + d * 1.2, shJ + .6]], .7, .6, b);
    s.poly([[cx - hw + .4, belt + .4], [cx + hw - .4, belt + .4], [cx + hw - .2, hipJ + .2], [cx + 1.6, crotch], [cx - 1.6, crotch], [cx - hw + .2, hipJ + .2]], b); return; }
  if (t === 'armour') { s.poly(torsoF(B, hipJ + 3.4, 1), m.metalD); s.edges(m.metalD);
    /* the breastplate's peascod: shoulders to a pinched waist, a ridge down the middle; faulds over the hips */
    s.poly([[cx - W + .3, shJ - .8], [cx + W - .3, shJ - .8], [cx + W - .2, elb - 1.4], [cx + W - 1.3, belt + .2], [cx + 3, belt + 1.4], [cx, belt + 2.2], [cx - 3, belt + 1.4], [cx - W + 1.3, belt + .2], [cx - W + .2, elb - 1.4]], m.metal);
    s.ell(cx, sh + .4, 3.4, 1.8, m.metal);
    for (const [y0, y1, w] of [[belt + 1.8, belt + 3.6, 0], [belt + 3.4, hipJ + 1.2, .6]]) s.poly([[cx - hw - w, y0], [cx + hw + w, y0], [cx + hw + w + .5, y1], [cx - hw - w - .5, y1]], m.metal);
    for (const d of [-1, 1]) s.poly([[cx + d * .6, hipJ + 1], [cx + d * (hw + 1.2), hipJ + 1], [cx + d * (hw + 1.6), hipJ + 4.6], [cx + d * 1.4, hipJ + 4.6]], m.metal);
    s.edges(m.metal);
    if (o.cracks) for (const pts of [[[cx - 4, shJ + 1.6], [cx - 2.8, shJ + 4], [cx - 4.2, elb - 1]], [[cx + 3.2, shJ + 1], [cx + 4.2, shJ + 3.6], [cx + 2.8, elb - 1.6], [cx + 3.6, belt]]]) tube(s, pts, .45, .35, m.glowM, { flat: 3 });
    if (o.tabard !== false) { s.poly([[cx - 3.2, belt + 1.6], [cx + 3.2, belt + 1.6], [cx + 3.8, hipJ + 7], [cx, hipJ + 8.4], [cx - 3.8, hipJ + 7]], m.tabard); s.edges(m.tabard); }
    return; }
  const coat = t === 'coat', hem = coat ? hipJ + (kn - hipJ) * .55 : crotch + 1.4;
  if (coat) { s.poly(torsoF(B, crotch - .6, .5), m.coat); for (const d of [-1, 1]) s.poly([[cx + d * .3, crotch - 1.6], [cx + d * (hw + .5), crotch - 1.6], [cx + d * (hw + 1.8), hem], [cx + d * 1.3, hem]], m.coat); s.edges(m.coat);
    s.poly([[cx - 2.6, sh - .6], [cx + 2.6, sh - .6], [cx, sh + 7.4]], m.shirt); s.line(cx, sh + 7.4, cx, crotch - 1.4, m.coatD, 1); }
  else slab(s, torsoF(B, hem, .3), m.coat);
  if (t === 'rags' || o.rags) for (let x = cx - hw - 1; x < cx + hw; x += 2.6) s.poly([[x, hem - .4], [x + 1.3, hem + 1.8 + hash(x, 3) * 2], [x + 2.6, hem - .4]], m.coat);
  if (t === 'jumper') { s.poly([[cx - 5.2, sh - .6], [cx + 5.2, sh - .6], [cx + 3.8, sh + 3.4], [cx, sh + 6.6], [cx - 3.8, sh + 3.4]], m.shirt); s.poly([[cx - 2, sh + 2.8], [cx + 2, sh + 2.8], [cx, sh + 6]], m.coatD); s.ell(cx, sh + 5.6, 1.4, 1.1, m.tabard); } };
/* the things worn over the torso, front */
const dressFront = (s, m, o, B) => { const cx = 32, t = o.torso || 'tunic', { W, hw, sh, shJ, belt, hipJ } = B;
  if (o.mantle) { for (let i = 0; i < 7; i++) { const x = cx - W - 1.4 + i * (2 * W + 2.8) / 6; s.ell(x, sh + 1.2 + (i % 2) * .8, 3.2, 3, m.x1); } fur(s, m.x1, 1, [cx - W - 5, sh - 3, cx + W + 5, sh + 6], .9, 4); }
  if (o.collar) for (const d of [-1, 1]) { s.poly([[cx + d * 2.6, sh - .6], [cx + d * (W - .2), sh - 5.4], [cx + d * (W + .6), sh + .4], [cx + d * 1.2, sh + 2.4]], m.coat); } if (o.collar) s.edges(m.coat);
  if (o.sash) { s.poly([[cx - W + .4, shJ - .4], [cx - W + 3, shJ - 1.4], [cx + hw + .8, hipJ - 1], [cx + hw - 1.8, hipJ + 1.2]], m.x1); s.edges(m.x1); }
  if (o.scarf) s.ell(cx, sh + .2, 5.4, 2.4, m.tabard);
  if (t !== 'ribs' && t !== 'armour' && o.belt !== false) { s.rect(cx - W + .8, belt - .6, 2 * W - 1.6, 2.6, m.belt); s.rect(cx - 1.3, belt - .6, 2.6, 2.6, m.buckle); }
  if (o.keg) { s.ell(cx - hw - 1.4, hipJ + .4, 3, 3.6, m.wood); s.line(cx - hw - 4.2, hipJ - 1, cx - hw + 1.4, hipJ - 1, m.metalD, 1); s.line(cx - hw - 4.2, hipJ + 1.8, cx - hw + 1.4, hipJ + 1.8, m.metalD, 1); }
  if (o.pouch) s.ell(cx + hw - .4, hipJ + .8, 2.2, 2.4, m.x1); };

/* ---- arms, front: the hanging arm (our left) from its shoulder corner, the weapon arm (our right) bent with the fist
   toward us at elbow height; returns the weapon hand and the other hand ---- */
const armsFront = (s, m, o, B, R0) => { const cx = 32, t = o.torso || 'tunic', { W, shJ, elb, wri } = B, AR = B.armR, hr = B.hand, sl = sleeveOf(m, o), hm = handOf(m, o);
  if (t === 'ribs') { const b = m.bone;
    tube(s, [[cx - W, shJ], [cx - W - .9, elb]], .95, .8, b); tube(s, [[cx - W - 1.3, elb + .4], [cx - W - 1.1, wri]], .55, .5, b); tube(s, [[cx - W - .3, elb + .5], [cx - W - .2, wri]], .5, .45, b);
    tube(s, [[cx + W, shJ], [cx + W + 1.2, elb - .4]], .95, .8, b); tube(s, [[cx + W + 1.2, elb - .4], [cx + W + 2, elb + .8]], .7, .6, b);
    const L = [cx - W - .7, wri + 1.6], R = [cx + W + 2.2, elb + 1.2]; held(s, m, o, R[0], R[1], false); s.ell(...L, 1.3, 1.8, b); s.ell(...R, 1.6, 1.6, b); return { R, L }; }
  if (o.reach) { const P = []; for (const d of [-1, 1]) { const y0 = shJ + (d < 0 && o.slump ? 1 : 0);
      tube(s, [[cx + d * (W - .2), y0], [cx + d * (W + .6), y0 + 3], [cx + d * (W - 1.2), y0 + 4.6]], AR[0] + .3, AR[1] + .6, sl); P.push([cx + d * (W - 1.6), y0 + 5.2]); }
    for (const p of P) s.ell(...p, hr + .6, hr + .5, hm); contact(s, hm, sl, 1); return { R: P[1], L: P[0] }; }
  tube(s, [[cx - W + .2, shJ], [cx - W - .9, elb], [cx - W - .7, wri]], AR[0], AR[1], sl);
  let R;
  if (o.raise) { tube(s, [[cx + W - .2, shJ], [cx + W + 2.6, elb - 2], [cx + W + 3.6, shJ - 1.6]], AR[0], AR[1], sl); R = [cx + W + 3.8, shJ - 2.6]; }
  else { tube(s, [[cx + W - .2, shJ], [cx + W + 1.1, elb - .4], [cx + W + 1.8, elb + .8]], AR[0], AR[1] + .2, sl); R = [cx + W + 2, elb + 1.4]; }
  if (sl === m.metal) for (const [x, y] of [[cx - W - .9, elb], [cx + W + 1.1, elb - .4]]) s.ell(x, y, AR[0] + .4, AR[0], m.metal);
  let L = [cx - W - .6, wri + hr * .9];
  if (o.twoHand) { tube(s, [[cx - W - .9, elb], [R[0] - 4, R[1] + 3], [R[0] - .4, R[1] + 4]], AR[1], AR[1] - .1, sl); L = [R[0] - .2, R[1] + 4.4]; }
  held(s, m, o, R[0], R[1], false);
  s.ell(...L, hr, hr * 1.15, hm); s.ell(...R, hr + .2, hr, hm); return { R, L }; };

/* ---- the front view ---- */
const bodyFront = (s, m, o, B) => { const cx = 32, { W, sh, shJ, hipJ, lx, ank } = B;
  if (o.cape) s.poly([[cx - W, sh + .4], [cx + W, sh + .4], [cx + W + 5, 59.2], [cx + W / 2, 57.6], [cx, 59.4], [cx - W / 2, 57.6], [cx - W - 5, 59.2]], m.capeD);
  if (o.wings) for (const d of [-1, 1]) batWing(s, m, [cx + d * 2.6, shJ + 1], [cx + d * 9, shJ - 4.4], [cx + d * 14.6, shJ - 9], [[cx + d * 18.6, shJ - 15], [cx + d * 24.4, shJ - 8.6], [cx + d * 24, shJ + 1.4], [cx + d * 19, shJ + 9]], [cx + d * (lx + 2.4), ank - 4], m.x2, m.coat);
  /* the scarf streams out behind past the shoulder, as the side view has it */
  if (o.scarf) { tube(s, [[cx - 3, sh + 1], [cx - W - 4, sh + 1.6], [cx - W - 9, sh + 4], [cx - W - 12, sh + 4.6]], 1.9, 1.2, m.tabard); relight(s, m.tabard, cx - W - 8, sh - 1, 10, 6, { max: 3 }); }
  /* a tail from the sacrum, behind the hips, curling out past the leg */
  if (o.tail) { tube(s, [[cx + 2, hipJ + 1], [cx + 8, hipJ + 6], [cx + 13, hipJ + 3.4], [cx + 14, hipJ - 2.4]], 1.3, .7, m.skin); s.poly([[cx + 14, hipJ - 6.6], [cx + 16.8, hipJ - 2.2], [cx + 14, hipJ - .8], [cx + 11.4, hipJ - 2.4]], m.skin); }
  legsFront(s, m, o, B); torsoFront(s, m, o, B); dressFront(s, m, o, B);
  if (o.torso !== 'ribs' && o.torso !== 'armour') relight(s, m.coat, cx - 4, sh + 1, W * 2, 20, { max: 3 });
  const H = armsFront(s, m, o, B);
  if (o.pauldron) for (const d of [-1, 1]) { s.ell(cx + d * (W + .4), shJ + 2.4, 4, 2.6, m.metal); s.ell(cx + d * W, shJ - .2, 4.6, 3.4, m.metal); soft(s, m.metal, cx + d * W - 2, shJ - 3, 6, 5); }
  return H; };

/* ---- the side view, facing right ---- */
const bodySide = (s, m, o, B) => { const t = o.torso || 'tunic', { W, sh, shJ, elb, belt, hipJ, crotch, kn, wri, px } = B, AR = B.armR, hr = B.hand, st = o.stoop ? 1 : 0;
  const bk = W * B.dr, fr = W * B.dr, sx = px + st * 1.8, sl = sleeveOf(m, o), hm = handOf(m, o);
  const slD = sl === m.metal ? m.metalD : sl === m.rag ? m.ragD : sl === m.skin ? m.skinD : sl === m.shirt ? m.shirt : m.coatD;
  if (o.cape) s.poly([[px - bk + 1, sh - .4], [px - bk + 4, sh - .4], [px - bk + 1.6, 58], [px - bk - 4, 59.4], [px - bk - 8, 57.4], [px - bk - 8.4, 50]], m.capeD);
  /* the far wing half-spread behind the back */
  if (o.wings) batWing(s, m, [px - bk + 1.6, shJ + 1], [px - bk - 4, shJ - 3.4], [px - bk - 1.6, shJ - 10.4], [[px - bk - 9, shJ - 14], [px - bk - 14, shJ - 7], [px - bk - 13, shJ + 2], [px - bk - 8.6, shJ + 8]], [px - 2.6, B.ank - 4], m.x2, m.coat);
  if (o.tail) { tube(s, [[px - bk + 1, hipJ - .4], [px - bk - 5, hipJ + 4], [px - bk - 10, hipJ + 1], [px - bk - 11, hipJ - 4]], 1.3, .7, m.skin); s.poly([[px - bk - 11, hipJ - 8.2], [px - bk - 8.6, hipJ - 3.8], [px - bk - 11, hipJ - 2.2], [px - bk - 13.6, hipJ - 4]], m.skin); }
  /* the kobold's tail from the sacrum, thick at the root and as long as the legs, its end on the ground behind */
  if (o.lizardTail) tube(s, [[px - bk + 1.6, hipJ - 1], [px - bk - 4, hipJ + 4.4], [px - bk - 10, 56], [px - bk - 17, 58.6], [px - bk - 22, 59]], 3, .6, m.skin);
  /* the near hand first (the far arm reaches to the haft beside it) */
  let hx = sx + 7.6, hy = elb - .9;
  if (o.reach) { hx = sx + 13.2; hy = shJ + 2.4; } else if (o.raise) { hx = sx + 6.4; hy = shJ - 3.6; } else if (t === 'ribs') { hx = sx + 6.8; hy = elb - .6; }
  /* the far arm, in shadow behind */
  if (t === 'ribs') tube(s, [[sx - .6, shJ + .3], [sx - 2, elb], [sx - 1.6, wri]], .9, .5, m.boneD);
  else if (o.reach) { tube(s, [[sx - .6, shJ - .4], [sx + 5.6, shJ + .4], [sx + 11, shJ + .8]], AR[0], AR[1] + .1, slD); s.ell(sx + 12, shJ + .9, hr, hr - .2, m.skinD); }
  else if (o.twoHand) { tube(s, [[sx - .6, shJ + .3], [sx - .4, elb + .8], [hx - 3.6, hy + 2.8]], AR[0], AR[1], slD); s.ell(hx - 3.4, hy + 3, hr - .1, hr - .2, sl === m.metal ? m.metalD : m.skinD); }
  else { tube(s, [[sx - .6, shJ + .3], [sx - 2.3, elb], [sx - 1.7, wri]], AR[0], AR[1], slD); s.ell(sx - 1.6, wri + hr * .9, hr - .1, hr, sl === m.metal ? m.metalD : hm === m.bone ? m.boneD : m.skinD); }
  legSide(s, m, o, B, false); legSide(s, m, o, B, true);
  /* the torso's profile: the nape, the rounded thoracic back (a hump when stooped), the lumbar hollow, the buttocks; in
     front the chest, the belly and the hip */
  const back = [[px - 1.4 + st * 1.4, sh - 1.4], [px - bk + .5 + st, sh + .6], [px - bk - st * 1.6, shJ + 2.6], [px - bk + .2, elb], [px - bk + 1.1, belt + .4], [px - bk - .3, hipJ + 1.2]];
  const front = [[px + 2.4 + st * 2, sh - .8], [px + fr - .3 + st * 1.6, shJ + .4], [px + fr + .3 + st, shJ + 3.6], [px + fr - .3, belt], [px + fr + .1, hipJ + .6]];
  const rev = a => a.slice().reverse();
  if (t === 'robe') { s.poly([...back.slice(0, 4), [px - bk - 1.4, 50], [px - bk - 3.4, 58.4], [px + fr + 3.6, 58.4], [px + fr + 2, 50], [px + fr + .4, belt], ...rev(front.slice(0, 3))], m.coat); s.edges(m.coat);
    if (o.hem) for (let x = px - bk - 3; x < px + fr + 3.4; x += 3.4) s.poly([[x, 57.4], [x + 1.7, 59.6], [x + 3.4, 57.4]], m.coat); }
  else if (t === 'ribs') { const b = m.bone;
    tube(s, [[px - 1.2, sh - 1], [px - 2.8, shJ + 3], [px - 1.8, belt], [px - 2.6, hipJ - .6]], .95, .9, b);
    for (let i = 0; i < 4; i++) { const y = shJ + 1 + i * 2.2; tube(s, [[px - 2.6, y], [px + 1, y + 1.2], [px + 3.4 - i * .2, y + 2.6]], .72, .55, b); }
    tube(s, [[px + 3, shJ + .8], [px + 3.4, shJ + 6]], .8, .7, b); s.poly([[px - 3.6, belt + .4], [px + 2.2, belt + .2], [px + 2.6, hipJ + .4], [px + .6, crotch], [px - 2.4, hipJ + 1.6]], b); }
  else if (t === 'armour') { s.poly([...back, [px - bk + .4, hipJ + 3.4], [px + fr + .6, hipJ + 3.4], ...rev(front)], m.metalD); s.edges(m.metalD);
    s.poly([[px - bk + .6, sh + .4], [px + 1.6, sh - .6], [px + fr + .4, shJ + .2], [px + fr + 1.2, shJ + 3.6], [px + fr + .2, belt + .4], [px + 1, belt + 2], [px - bk + 1.2, belt + .8], [px - bk - .2, shJ + 3]], m.metal);
    for (const [y0, y1] of [[belt + 1.8, belt + 3.6], [belt + 3.4, hipJ + 1.2]]) s.poly([[px - bk, y0], [px + fr + .4, y0], [px + fr + 1, y1], [px - bk - .4, y1]], m.metal);
    s.poly([[px - .6, hipJ + 1], [px + fr + 1.2, hipJ + 1], [px + fr + 1.8, hipJ + 4.6], [px, hipJ + 4.6]], m.metal); s.edges(m.metal);
    if (o.cracks) tube(s, [[px + fr - 2, shJ + 1], [px + fr - .6, shJ + 3.4], [px + fr - 2.2, elb - 1], [px + fr - 1, belt]], .45, .35, m.glowM, { flat: 3 });
    if (o.tabard !== false) { s.poly([[px + fr - 3, belt + 1.6], [px + fr + .4, belt + 1.6], [px + fr + 2, hipJ + 7], [px + fr - 2.6, hipJ + 8]], m.tabard); s.edges(m.tabard); } }
  else { const coat = t === 'coat', hem = coat ? hipJ + (kn - hipJ) * .55 : crotch + 1.4;
    slab(s, [...back, [px - bk + .6, hem], [px + fr - .2, hem], ...rev(front)], m.coat);
    if (coat) { s.poly([[px - bk - .2, hipJ], [px + fr, hipJ], [px + fr + 1, hem], [px - bk - 2.8, hem - .4]], m.coat); s.poly([[px + fr - 2.4, sh - .4], [px + fr - .2, shJ], [px + fr + .2, shJ + 5], [px + fr - 1.8, shJ + 4.4]], m.shirt); }
    s.edges(m.coat);
    if (t === 'rags' || o.rags) for (let x = px - bk; x < px + fr; x += 2.6) s.poly([[x, hem - .4], [x + 1.3, hem + 1.8 + hash(x, 5) * 2], [x + 2.6, hem - .4]], m.coat);
    if (t === 'jumper') { s.poly([[px - bk - 1, sh - 1], [px - 1, sh - 1], [px - 1.6, sh + 5], [px - bk - .4, sh + 5.6]], m.shirt); s.poly([[px + fr - 2.4, sh], [px + fr, sh], [px + fr - .8, sh + 4.4]], m.shirt); } }
  if (o.mantle) { for (let i = 0; i < 5; i++) s.ell(px - bk + i * (bk + fr) / 4, sh + 1 + (i % 2) * .8, 3.2, 3, m.x1); fur(s, m.x1, 1, [px - bk - 5, sh - 3, px + fr + 5, sh + 6], .9, 4); }
  if (o.collar) { s.poly([[px - .6, sh - .6], [px - bk - .6, sh - 6.4], [px - bk + .4, sh + .8], [px + 1, sh + 1.6]], m.coat); s.edges(m.coat); }
  if (o.sash) { s.poly([[px - bk + .4, shJ - .6], [px - bk + 2.6, shJ - 1.2], [px + fr + .6, hipJ - .8], [px + fr - 1.4, hipJ + 1.2]], m.x1); s.edges(m.x1); }
  if (o.scarf) { s.ell(px + 1, sh + .2, 4.6, 2.3, m.tabard); tube(s, [[px - 2, sh + 1], [px - 8, sh + 2], [px - 14, sh + 5]], 1.8, 1.2, m.tabard); }
  if (t !== 'robe' && t !== 'ribs' && t !== 'armour' && o.belt !== false) { s.rect(px - bk + .6, belt - .6, bk + fr - .6, 2.6, m.belt); s.rect(px + fr - 2.6, belt - .6, 2.4, 2.6, m.buckle); }
  if (t === 'robe' && o.belt !== false) s.rect(px - bk + .4, belt - .6, bk + fr, 2.2, m.belt);
  if (o.keg) { s.ell(px - bk + 1, hipJ + .4, 3, 3.6, m.wood); s.line(px - bk - 2, hipJ - 1, px - bk + 4, hipJ - 1, m.metalD, 1); s.line(px - bk - 2, hipJ + 1.8, px - bk + 4, hipJ + 1.8, m.metalD, 1); }
  if (o.pouch) s.ell(px + fr - .6, hipJ + .8, 2.2, 2.4, m.x1);
  /* the torso lit as one solid under the top-left light, as the front view's is, before the near arm goes over it */
  if (t !== 'ribs' && t !== 'armour') { const F = A.POLISH_3D, rb = t === 'robe', y1 = rb ? 59 : crotch + 5;
    if (F) F.form(s, [m.coat, m.shirt], px + .6, (sh + y1) / 2, bk + (rb ? 3.4 : 1.6), (y1 - sh) / 2 + 2, { spec: false, max: 3, hi: .56, clip: (x, y) => y > sh - 1 && y < y1 && x > px - bk - 8 && x < px + fr + 6 });
    else relight(s, m.coat, px - bk + 2, sh + 1, 18, 20, { max: 3 }); }
  /* the near arm from its shoulder, the elbow at the waist, the forearm forward and the weapon in the fist */
  if (t === 'ribs') { tube(s, [[sx, shJ], [sx + 1.2, elb]], .95, .8, m.bone); tube(s, [[sx + 1.2, elb], [hx - 1, hy]], .65, .55, m.bone); }
  else if (o.reach) tube(s, [[sx + .4, shJ], [sx + 6.4, shJ + 1.6], [sx + 12, shJ + 2.2]], AR[0] + .1, AR[1] + .2, sl);
  else if (o.raise) { /* raised over the beard: raiseSide, after the head */ }
  else tube(s, [[sx + .2, shJ], [sx + 1.4, elb], [sx + 6.6, elb - .8]], AR[0], AR[1], sl);
  if (sl !== m.coat) { relight(s, sl, px - 2, sh + 1, 20, 18, { max: 3 }); contact(s, sl, m.coat, 1); }
  if (sl === m.metal) s.ell(sx + 1.4, elb, AR[0] + .4, AR[0], m.metal);
  if (o.pauldron) { s.ell(sx + .4, shJ + 2.4, 4, 2.6, m.metal); s.ell(sx, shJ - .2, 4.6, 3.4, m.metal); soft(s, m.metal, sx - 2, shJ - 3, 6, 5); }
  if (o.raise) return { R: [hx, hy] };
  held(s, m, o, hx, hy, true);
  if (t === 'ribs') s.ell(hx, hy, 1.5, 1.5, m.bone); else s.ell(hx, hy, hr + .2, hr, hm);
  return { R: [hx, hy] }; };
/* the near arm raised (the kite line's hand, elbow below the hand), drawn over the beard it is nearer than */
const raiseSide = (s, m, o, B) => { const sx = B.px + (o.stoop ? 1.8 : 0), hx = sx + 6.4, hy = B.shJ - 3.6, sl = sleeveOf(m, o);
  tube(s, [[sx + .2, B.shJ], [sx + 3.4, B.elb - 1.6], [hx - .4, hy + 1]], B.armR[0], B.armR[1], sl); held(s, m, o, hx, hy, true); s.ell(hx, hy, B.hand + .2, B.hand, handOf(m, o)); };

/* plate armour lit as steel after the figure is drawn: breastplate, faulds, arms, legs and pauldrons */
const plateFront = (s, m, o, B) => { const cx = 32, { W, hw, shJ, elb, belt, hipJ, kn, ank, lx } = B;
  if (o.sleeve === 'metal') for (const d of [-1, 1]) cyl(s, m.metal, [cx + d * (W - .2), shJ], [cx + d * (W + 1), B.wri], B.armR[0] + .6, { inside: px => d * (px - cx) > W - 1 });
  cyl(s, m.metal, [cx, shJ - 1], [cx, belt + 2.2], W + .2, { inside: (px, py) => Math.abs(px - cx) < W && py < belt + 2.4 });
  cyl(s, m.metal, [cx, belt + 1.8], [cx, hipJ + 4.6], hw + 1.6, { inside: (px, py) => py > belt + 1.6 && py < hipJ + 4.8 && Math.abs(px - cx) < hw + 2 });
  if (o.legs === 'greave') for (const d of [-1, 1]) { cyl(s, m.metal, [cx + d * lx, hipJ + 4], [cx + d * lx, ank], B.legR[0] + .8, { inside: (px, py) => py > hipJ + 4.6 && d * (px - cx) > 0 });
    cop(s, m.metal, cx + d * (lx - .3), kn, B.legR[1] + 1, B.legR[1] + .5); }
  if (o.sleeve === 'metal') for (const [x, y] of [[cx - W - .9, elb], [cx + W + 1.1, elb - .4]]) cop(s, m.metal, x, y, B.armR[0] + .4, B.armR[0]);
  if (o.pauldron) for (const d of [-1, 1]) { cop(s, m.metal, cx + d * W, shJ - .2, 4.6, 3.4); cop(s, m.metal, cx + d * (W + .4), shJ + 2.4, 4, 2); } };
const plateSide = (s, m, o, B) => { const { W, shJ, elb, belt, hipJ, kn, ank, px, sh } = B, bk = W * B.dr, fr = W * B.dr;
  cyl(s, m.metal, [px + 1, sh], [px + 1, belt + 2], bk + 1.4, { inside: (x, y) => y < belt + 2.4 && x > px - bk - .5 && x < px + fr + 2 && !(x < px + 3 && y > shJ + 1.4 && y < belt) });
  cyl(s, m.metal, [px, belt + 1.8], [px, hipJ + 4.6], bk + 1.8, { inside: (x, y) => y > belt + 1.6 && y < hipJ + 4.8 && x > px - bk - 1 && x < px + fr + 2.2 });
  if (o.legs === 'greave') { cyl(s, m.metal, [px + .6, hipJ + 4], [px + 3.2, kn], B.legR[0] + .6, { inside: (x, y) => y > hipJ + 4.6 && y < kn && x > px - .6 }); cyl(s, m.metal, [px + 3.2, kn], [px + 3.8, ank], B.legR[2] + .4, { inside: (x, y) => y >= kn && x > px + .4 });
    cop(s, m.metal, px + 3.7, kn, B.legR[1] + .8, B.legR[1] + .6); }
  if (o.sleeve === 'metal') cop(s, m.metal, px + 1.4, elb, B.armR[0] + .4, B.armR[0]);
  if (o.pauldron) { cop(s, m.metal, px, shJ - .2, 4.6, 3.4); cop(s, m.metal, px + .4, shJ + 2.4, 4, 2); } };

/* the knees, the robe's folds and the coat's creases after the light: a kneecap catching the light over a crease
   behind it (front: under it), so every leg shows its knee */
const kneesFront = (s, m, o, B) => { const cx = 32, lg = o.legs || 'trou', { kn, lx } = B, R = B.legR; if (!['trou', 'bare', 'peg'].includes(lg)) return;
  for (const d of [-1, 1]) { const kx = cx + d * (lx - .3 + (o.wide ? .7 : 0)), M = lg === 'bare' ? m.trou : m.trou;
    paint(s, M, M, 3, (px, py) => ((px - kx + .3) / (R[1] * .55)) ** 2 + ((py - kn + .7) / .9) ** 2 < 1, [kx - 3, kn - 3, kx + 3, kn + 2]);
    paint(s, M, M, 1, (px, py) => Math.abs(py - kn - 1) < .4 && Math.abs(px - kx) < R[1] * .7, [kx - 3, kn - 1, kx + 3, kn + 3]); } };
const kneesSide = (s, m, o, B) => { const lg = o.legs || 'trou', { kn, px } = B, R = B.legR, st = o.stoop ? 1 : 0; if (!['trou', 'bare', 'peg'].includes(lg)) return;
  for (const near of [true, false]) { const kx = near ? px + 3.2 + st * 1.4 : px - 1.4 + st * 1.2, M = near ? m.trou : m.trouD;
    paint(s, M, M, near ? 3 : 2, (x, y) => Math.abs(x - kx - R[1] * .55) < .6 && Math.abs(y - kn + .6) < 1.2, [kx - 1, kn - 3, kx + 4, kn + 2]);
    paint(s, M, M, 1, (x, y) => Math.abs(x - kx + R[1] * .6) < .55 && Math.abs(y - kn - .4) < 1, [kx - 4, kn - 2, kx + 1, kn + 3]); } };
const robeFolds = (s, m, o, B, side) => { if (o.torso !== 'robe') return; const { belt, W, px } = B, cx = side ? px + .4 : 32, n = side ? [-2.6, 1.8] : [-W + 2, -1.4, 2.2, W - 1.4];
  for (const f of n) paint(s, m.coat, m.coat, 1, (x, y) => y > belt + 2 && y < 57.4 && Math.abs(x - cx - f * (1 + (y - belt) / 40)) < .42, [cx - W - 6, belt, cx + W + 6, 59]); };

/* the front view's solid form: the torso a barrel turning away on its right, each limb a cylinder (the right-hand ones a
   step darker), boots and hands small balls, the belt's shadow on the legs, after the figure is drawn */
const solidBody = (s, m, o, B, H) => { const F = A.POLISH_3D; if (!F) return; const cx = 32, { W, sh, shJ, crotch, hipJ, ank, lx, wri } = B, R = B.legR, AR = B.armR, t = o.torso || 'tunic', rb = t === 'robe';
  const cloth = [m.coat, m.rag, m.shirt].filter(x => x != null);
  if (t !== 'armour' && t !== 'ribs') { const y1 = rb ? 59 : crotch + 5; F.form(s, cloth, cx - 1.4, (sh + y1) / 2, W + (rb ? 3.4 : .8), (y1 - sh) / 2 + 2, { spec: false, max: 3, hi: .56, clip: (px, py) => py > sh - 1 && py < y1 && Math.abs(px - cx) < W + (rb ? 6 : 1.4) }); }
  const lg = o.legs || 'trou';
  if (!['robe', 'bones', 'greave'].includes(lg)) { for (const d of [-1, 1]) F.form(s, m.trou, cx + d * lx - .4, (hipJ + ank) / 2, R[0] + 1, (ank - hipJ) / 2 + 2, { spec: false, max: d < 0 ? 3 : 2, clip: (px, py) => d * (px - cx) > 0 && py > hipJ - 3 });
    F.cast(s, [m.coat, m.belt, m.rag], m.trou, 1.4, .3); }
  if (!['greave', 'bones'].includes(lg)) for (const d of [-1, 1]) F.form(s, [m.boot], cx + d * lx, 57.6, 3.6, 3.4, { spec: d < 0 ? .05 : false, max: d < 0 ? 4 : 3, clip: px => d * (px - cx) > 0 });
  if (o.sleeve !== 'metal' && t !== 'ribs') { const sl = sleeveOf(m, o);
    for (const d of [-1, 1]) F.form(s, sl, cx + d * (W + .6) - .4, (shJ + wri) / 2, AR[0] + 1.4, (wri - shJ) / 2 + 2, { spec: false, max: d < 0 ? 3 : 2, clip: px => d * (px - cx) > W - 1.6 }); }
  if (H && t !== 'ribs') { const hm = handOf(m, o); for (const [p, d] of [[H.L, -1], [H.R, 1]]) if (p) F.form(s, hm, p[0] - .4, p[1] - .3, B.hand + 1, B.hand + 1, { spec: d < 0 ? .08 : false, max: d < 0 ? 4 : 3, reach: 1.1, clip: (px, py) => Math.hypot(px - p[0], py - p[1]) < B.hand + 1.4 }); } };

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
  else if (o.mouth === 'tusk') { stroke(s, cx - 3.4, my, cx + 3.4, my, MOUTH, .45); for (const d of [-1, 1]) stroke(s, cx + d * 2.4, my + .2, cx + d * 2.8, my - 1.8, TOOTH, .55); }
  else if (o.mouth === 'fang') { stroke(s, cx - 2.6, my, cx + 2.6, my, MOUTH, .4); fe(s, cx - 1.6, my + .8, .4, .7, TOOTH); fe(s, cx + 1.6, my + .8, .4, .7, TOOTH); }
  else if (o.mouth !== false && !o.beard && !(h === 'hood' && o.hoodMask)) stroke(s, cx - 1.6, my, cx + 1.6, my + .2, MOUTH, .4);
  if (h === 'kobold') { fe(s, cx - 1.3, cy + 5, .45, .55, '#2a1410'); fe(s, cx + 1.3, cy + 5, .45, .55, '#2a1410');
    stroke(s, cx - 4, cy + 6.2, cx - 2.2, cy + 6.8, MOUTH, .35); stroke(s, cx - 2.2, cy + 6.8, cx + 2.2, cy + 6.8, MOUTH, .35); stroke(s, cx + 2.2, cy + 6.8, cx + 4, cy + 6.2, MOUTH, .35);
    fe(s, cx - 1.6, cy + 7.4, .3, .55, TOOTH); fe(s, cx + 1.6, cy + 7.4, .3, .55, TOOTH); }
  if (o.earring) fe(s, cx + B.hr * .98, cy + 4.6, .7, .8, GOLD);
  if (o.nose) { fe(s, cx, cy + 3.4, 1.6, 2, o.nose); fe(s, cx + .8, cy + 4.2, .5, .5, '#5a7040'); }
  if (o.blush) { fe(s, cx - 6, cy + 3.6, 1.2, .6, o.blush); fe(s, cx + 6, cy + 3.6, 1.2, .6, o.blush); } };
const faceSide = (s, o, B) => { const cx = B.hx, cy = B.hy, h = o.head || 'human', ey = cy + (o.eyeY || 0);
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
  else if (o.mouth === 'tusk') { stroke(s, cx + 4.6, my, cx + 9.4, my - .2, MOUTH, .45); stroke(s, cx + 8, my + .2, cx + 8.6, my - 1.8, TOOTH, .55); }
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
const solidHeadSide = (s, m, o, B) => { const F = A.POLISH_3D; if (!F) return; const cx = B.hx, cy = B.hy, r = B.hr, h = o.head || 'human', under = [m.coat, m.rag, m.shirt, m.metal, m.x1, m.tabard, m.bone];
  if (h === 'human') { F.form(s, m.face, cx + .6, cy + 1.2, r * .94, r * .9, { spec: .035, hi: .6 }); F.cast(s, [m.hair, m.hat, m.hood, m.helm, m.hatD], m.face, 1.3, .3); }
  if (h === 'hood') { F.form(s, m.face, cx + 2.6, cy + 1.2, r * .7, r * .86, { spec: .035, hi: .6 }); F.cast(s, [m.hood], m.face, 1.3, .3); }
  if (h === 'kobold') F.form(s, m.face, cx + 2, cy + 1, r + 2, r * 1.05, { spec: .03, max: 3 });
  if (!o.bald && h === 'human') F.form(s, m.hair, cx - 2, cy - 2, r * 1.06, r, { spec: false, max: 3 });
  if (h === 'hood') F.form(s, m.hood, cx - 1.6, cy - 1, r * 1.3, r * 1.4, { spec: false, max: 3, hi: .58 });
  if (o.beard) F.form(s, m.beard, cx + 4, cy + 8, 7, 8, { spec: false, max: 3 });
  F.cast(s, [m.face, m.beard, m.hood, m.helm, m.skull, m.hair], under, 2, .4, 1, [0, cy + r * .6, 64, cy + r * 1.8]);
  F.bounce(s, [m.face, m.coat, m.trou, m.rag, m.shirt, m.hood, m.beard, m.boot]); };
const headMats = m => [m.face, m.skin, m.skinD, m.hair, m.beard, m.helm, m.skull, m.hood, m.hat, m.hatD, m.hatT, m.mask, m.glowM];
const person = (o, extra = {}) => { const B0 = BUILD[o.build || 'man'];
  /* an old body (docs/anatomy/humanoids.md 1.5): the head carried ahead of the shoulders and lower, the upper back rounded */
  const B = o.stoop ? Object.assign({}, B0, { hy: B0.hy + 2, hx: B0.hx + 3.4 }) : B0;
  const front = p => s => { const m = pmats(s, Object.assign({}, o.c, p)); s.noGrain = headMats(m); if (extra.backF) extra.backF(s, m, B);
    const H = bodyFront(s, m, o, B); solidBody(s, m, o, B, H); kneesFront(s, m, o, B); robeFolds(s, m, o, B, false); if (o.torso === 'armour') plateFront(s, m, o, B); hatBack(s, m, o, B); headFront(s, m, o, B); beard(s, m, o, B, false); hat(s, m, o, B, false); if (extra.front) extra.front(s, m, B);
    solidHead(s, m, o, B); s.outline(); faceFront(s, o, B); heldMarks(s, o, H.R[0], H.R[1], false); if (extra.markF) extra.markF(s, m, B); };
  const side = p => s => { const m = pmats(s, Object.assign({}, o.c, p)); s.noGrain = headMats(m); if (extra.backS) extra.backS(s, m, B);
    const H = bodySide(s, m, o, B); kneesSide(s, m, o, B); robeFolds(s, m, o, B, true); if (o.torso === 'armour') plateSide(s, m, o, B); headSide(s, m, o, B); beard(s, m, o, B, true); hat(s, m, o, B, true); if (o.raise) raiseSide(s, m, o, B); if (extra.side) extra.side(s, m, B);
    solidHeadSide(s, m, o, B); s.outline(); faceSide(s, o, B); heldMarks(s, o, H.R[0], H.R[1], true); if (extra.markS) extra.markS(s, m, B); };
  return { front, side }; };

/* =============================== THE CAST =============================== */
const PEOPLE = {
  /* Saltmere's smuggler: a turned-up collar on a long slate coat, a red bandana, a stubbly beard, a little keg of
     something undeclared at the hip and a dagger held low */
  smuggler: person({ c: { skin: '#c8987a', hair: '#4a3a2a', beard: '#4a3a2a', coat: '#4a5a6a', trou: '#3a3a44', hat: '#8a3a3a', wood: '#8a5a32' }, torso: 'coat', collar: true, hat: 'bandana', beard: 1, keg: 1, weapon: 'dagger', scowl: 1, earring: 1 }),
  /* a pirate: black tricorn with a gold edge, a red coat open on a striped shirt, a black beard, a gold earring and a cutlass */
  pirate: person({ c: { skin: '#c88a6a', hair: '#2a1e18', beard: '#2a1e18', coat: '#8a3a3a', shirt: '#e8e0d0', trou: '#3a3a4a', hat: '#2a2a34', hatT: '#e0b850' }, torso: 'coat', hat: 'tricorn', beard: 1, weapon: 'cutlass', earring: 1, stripes: '#b83a3a', wide: 1 },
    { front: (s, m, B) => bars(s, m.shirt, m.tabard, 1, 0, 1, 2.4, 1, [26, B.sh, 38, B.sh + 10]), side: (s, m, B) => bars(s, m.shirt, m.tabard, 1, 0, 1, 2.4, 1, [B.px, B.sh, B.px + 8, B.sh + 10]) }),
  /* the bosun: broad, a feathered tricorn, an eyepatch, a peg leg, the bosun's whistle on its chain and a cutlass */
  pirate_bosun: person({ build: 'big', c: { skin: '#c8906a', hair: '#3a2a20', beard: '#3a2a20', coat: '#7a3a2a', shirt: '#d8d0b8', trou: '#2e2e3a', hat: '#2a2020', hatT: '#e0b850', tabard: '#e8e4d8', metal: '#c8c8b8' }, torso: 'coat', hat: 'tricorn', beard: 1, beardStyle: 'braid', patch: 1, legs: 'peg', weapon: 'cutlass', sash: 1, c2: 1 },
    { front: (s, m, B) => { tube(s, [[26, B.sh + 1], [31, B.sh + 8], [36, B.sh + 1]], .35, .35, m.metal); tube(s, [[30, B.sh + 8.6], [34.4, B.sh + 9.4]], .8, .5, m.metal); },
      side: (s, m, B) => { tube(s, [[B.px + 2, B.sh + 1], [B.px + 4, B.sh + 7]], .35, .35, m.metal); tube(s, [[B.px + 3.8, B.sh + 7.6], [B.px + 7.4, B.sh + 8.2]], .8, .5, m.metal); } }),
  /* the dwarf raider: a horned iron helm over a braided ginger beard, a fur mantle, a long-handled axe */
  raider: person({ build: 'stout', c: { skin: '#e0a880', hair: '#c08a3a', beard: '#c08a3a', coat: '#7a6a4a', trou: '#4a3e30', metal: '#8a8a8a', plate: 1, bone: '#e8dcc0', x1: '#8a6a4a', boot: '#3a2a20' }, hat: 'horned', beard: 1, beardStyle: 'braid', mantle: 1, weapon: 'axe', scowl: 1 }),
  /* the bog zombie: greenish, in rags, moss on its shoulders, arms reaching, glowing eyes and a slack mouth */
  zombie: person({ bald: 1, c: { skin: '#8aaa78', hair: '#3a4a2e', coat: '#5a5a4a', trou: '#4a4a3a', boot: '#3a3a2e', x1: '#4a7a3a' }, torso: 'rags', sleeve: 'rag', reach: 1, slump: 1, glowEyes: '#e8f070', mouth: 'open', brows: false, belt: false },
    { front: (s, m, B) => { for (const [x, y] of [[32 - B.W - .6, B.sh + 1.4], [32 - B.W + 2.4, B.sh - .2], [32 + B.W - 2.4, B.sh], [32 + B.W + .6, B.sh + 1.4]]) s.ell(x, y, 2.4, 1.6, m.x1); fur(s, m.x1, 1, [20, B.sh - 3, 45, B.sh + 4], .8, 7); tube(s, [[34.4, B.sh + 3], [35, B.sh + 11]], .6, .4, m.x1); },
      side: (s, m, B) => { for (const [x, y] of [[B.px - 3.4, B.sh + .4], [B.px, B.sh - .4], [B.px + 3, B.sh + .6]]) s.ell(x, y, 2.4, 1.6, m.x1); tube(s, [[B.px - 2, B.sh + 3], [B.px - 2.4, B.sh + 11]], .6, .4, m.x1); } }),
  /* the marsh skeleton: bones, a rusted kettle helm, a strip of old cloth and a notched sword */
  skeleton: person({ head: 'skull', torso: 'ribs', legs: 'bones', hands: 'bone', c: { bone: '#e4dcc4', metal: '#8a6a4a', coat: '#5a5a48', steel: '#a8aaa0', x1: '#5a7a3a' }, weapon: 'sword', glow: '#7ae0a0' },
    { front: (s, m, B) => { dome(s, 32, B.hy - 3, 10.4, 7.4, m.metal); s.ell(32, B.hy - 3.4, 12, 1.6, m.metal); soft(s, m.metal, 29, B.hy - 8, 10, 6); s.poly([[28.4, B.belt + 1.4], [35.6, B.belt + 1.4], [36.4, B.hipJ + 6], [33, B.hipJ + 4.4], [30.2, B.hipJ + 7], [27.8, B.hipJ + 3.6]], m.coat); tube(s, [[32 - B.W + 1, B.sh + 1], [32 - B.W + 2.6, B.sh + 6], [32 - B.W + 2, B.sh + 11]], .5, .4, m.x1); },
      side: (s, m, B) => { dome(s, 29.4, B.hy - 3, 10, 7.2, m.metal); s.ell(29.4, B.hy - 3.4, 11.6, 1.6, m.metal); soft(s, m.metal, 27, B.hy - 8, 10, 6); s.poly([[B.px - 1, B.belt + 1.4], [B.px + 4.4, B.belt + 1.4], [B.px + 5, B.hipJ + 6], [B.px + 2, B.hipJ + 4.4], [B.px - .4, B.hipJ + 6.4]], m.coat); } }),
  /* the tide thief: a knotted headscarf, a dark cloth mask, rolled trousers and bare feet, a gaff hook for the tide pools */
  tide_thief: person({ c: { skin: '#c8a080', hair: '#2a2420', coat: '#4a6a7a', shirt: '#d8ccb0', trou: '#5a6a6a', hat: '#2a4a5a', mask: '#2a2a30', x1: '#8a7a5a' }, hat: 'bandana', legs: 'bare', weapon: 'gaff', pouch: 1, sleeve: 'shirt', torso: 'vest', twoHand: 1 },
    /* an open vest over the shirt: a strip of shirt down the front in both views (views matched 12 Dec 2026) */
    { front: (s, m, B) => { s.poly([[23.6, B.hy + 2.4], [40.4, B.hy + 2.4], [39.6, B.hy + 7], [32, B.hy + 9.4], [24.4, B.hy + 7]], m.mask); s.edges(m.mask); K.swap(s, m.coat, m.shirt, (x, y) => y >= B.sh && y < B.belt && Math.abs(x - 32) < 3.6 - (y - B.sh) * .1); },
      side: (s, m, B) => { s.poly([[29, B.hy + 2.4], [39.8, B.hy + 2], [39.4, B.hy + 6.6], [33, B.hy + 9], [29, B.hy + 6]], m.mask); s.edges(m.mask); K.swap(s, m.coat, m.shirt, (x, y) => y >= B.sh && y < B.belt && x > B.px + 1.6 + (y - B.sh) * .1); } }),
  /* the drowned sailor: a sailor's square collar and flat cap, blue-grey skin, barnacles and kelp, and the little
     anchor it still drags on a chain */
  drowned_sailor: person({ c: { skin: '#8aaab0', hair: '#2a3a3a', coat: '#3a5a6a', shirt: '#d8e0e0', tabard: '#b83a3a', trou: '#2e4050', hat: '#2a3a4a', metal: '#6a7a7a', x1: '#3a7a5a', x3: '#e8e4d8' }, torso: 'jumper', hat: 'cap', glowEyes: '#bfeff0', mouth: 'open', brows: false, weapon: 'anchor', rags: 1 },
    { front: (s, m, B) => { for (const [x, y] of [[32 - B.W - .4, B.sh + 2.4], [32 - B.W + 1.6, B.sh + 4.8], [32 + B.W - .6, B.sh + 3], [29, B.hipJ + 1.4]]) s.ell(x, y, 1.6, 1.4, m.x3); tube(s, [[32 - B.W + 1, B.sh], [32 - B.W - .6, B.sh + 6], [32 - B.W - .2, B.sh + 11]], .8, .5, m.x1); tube(s, [[37, B.hy - 7], [40, B.hy - 3], [40.6, B.hy + 2]], .7, .4, m.x1); },
      /* the kerchief knot at the throat and the kelp down the near temple, where the front view has them (views matched 12 Dec 2026) */
      side: (s, m, B) => { for (const [x, y] of [[B.px - 3, B.sh + 2.4], [B.px - 1.6, B.sh + 5], [B.px - 2.6, B.hipJ + 1.4]]) s.ell(x, y, 1.6, 1.4, m.x3); s.ell(B.px + 3.6, B.sh + 1.2, 1.4, 1.3, m.tabard); tube(s, [[31.6, B.hy - 7], [32.8, B.hy - 3], [32.4, B.hy + 2]], .7, .4, m.x1); } }),
  /* the kobold miner: a little scaled digger in a miner's helmet with a lamp, a lizard's tail and a pick */
  kobold: person({ build: 'kobold', head: 'kobold', c: { skin: '#a4502e', x3: '#e0b07a', x2: '#6a2a1c', bone: '#d8c8a0', x1: '#efe0b4', coat: '#5a4a3a', trou: '#4a3a2e', metal: '#8a929c', plate: 1, buckle: '#b08a3a', glow: '#ffc850', boot: '#3a2a22' }, hat: 'candle', weapon: 'pick', lizardTail: 1, legs: 'lizard', twoHand: 1 },
    { /* the tail curls out from behind in the front view too; the scales run down the arms, legs and tail */
      backF: (s, m, B) => { tube(s, [[34, B.hipJ + .6], [39, B.hipJ + 6], [44, 56.4], [50, 58.6], [55, 59]], 2.8, .6, m.skin); },
      front: (s, m, B) => scallops(s, m.skin, m.skin, 1, [12, B.sh, 54, 60], 3, 2.4, .8, .26),
      side: (s, m, B) => scallops(s, m.skin, m.skin, 1, [4, B.sh, 54, 60], 3, 2.4, .8, .26),
      markF: (s, m, B) => candleMarks(s, 32, B.hy, B.hr), markS: (s, m, B) => candleMarks(s, B.hx - .6, B.hy, B.hr) }),
  /* the bog hag: hunched under a mossy hood, a long warty nose, a ragged robe, herbs at the belt and a bulb staff */
  bog_hag: person({ head: 'hood', c: { skin: '#8a9a6a', hood: '#3a4a2a', coat: '#4a5a3a', boot: '#2a2a22', wood: '#5a4030', orb: '#9be07a', x1: '#7a9a4a', belt: '#4a3a22' }, torso: 'robe', hem: 1, legs: 'robe', weapon: 'staff', staffTop: 'bulb', nose: '#8a9a6a', mouth: 'grin', scowl: 1, eyeY: -.6, stoop: 1 },
    { front: (s, m, B) => { for (const x of [25, 28.4, 37]) tube(s, [[x, B.belt + 1], [x - .6, B.belt + 6]], .9, .5, m.x1); s.ell(40.6, B.sh + 1, 2.4, 2, m.x1); },
      side: (s, m, B) => { for (const x of [27.6, 31]) tube(s, [[x, B.belt + 1], [x - .6, B.belt + 6]], .9, .5, m.x1); s.ell(30.4, B.sh + 1, 2.4, 2, m.x1); } }),
  /* the ash cultist: a deep hood with only the eyes alight, an ash-red robe with a grey sash and a brazier staff */
  ash_cultist: person({ head: 'hood', hoodDark: 1, glow: '#ffb04a', c: { skin: '#c8a080', hood: '#3a1a1a', coat: '#8a3a2a', boot: '#2a1a16', x1: '#8a8480', metal: '#4a4248', glow: '#ffb04a', wood: '#3a2a22' }, torso: 'robe', legs: 'robe', sash: 1, belt: false, weapon: 'staff', staffTop: 'brazier' }),
  /* the sky pirate: a leather flying cap with brass goggles, a long red scarf in the wind, a blue coat and a cutlass */
  sky_pirate: person({ c: { skin: '#d8b090', hair: '#6a4a2a', coat: '#5a6a8a', trou: '#4a4038', hat: '#7a5232', buckle: '#c8a050', belt: '#5a3a22', tabard: '#b83a3a', x2: '#9ad8f0' }, torso: 'coat', hat: 'goggles', scarf: 1, weapon: 'cutlass', blush: '#e08a7a' }),
  /* the gale hermit: a weathered hood, a long white beard blown aside, a patched robe and a kite on a string */
  galehermit: person({ head: 'hood', c: { skin: '#d8b898', hood: '#8a8870', coat: '#a5a28d', beard: '#eceae4', boot: '#5a4a3a', x1: '#e8c050', x2: '#7a5a3a', tabard: '#c84a3a', belt: '#6a5a3a' }, torso: 'robe', hem: 1, legs: 'robe', beard: 1, beardStyle: 'long', weapon: 'kite', mouth: false, stoop: 1, raise: 1 }),
  /* the companions: Biscuit, a hooded hob with a biscuit; Gobbo, a goblin with his bindle; the Frostling, a snow sprite */
  biscuit: person({ build: 'small', head: 'hood', c: { skin: '#b08a5a', hood: '#8a5a3a', coat: '#7a8a4a', trou: '#5a4a30', x1: '#d8a058', boot: '#4a3020' }, weapon: 'biscuit', mouth: 'grin', blush: '#d87a5a', peak: .7 },
    { front: (s, m, B) => { s.poly([[22.4, B.hy - 1], [15, B.hy - 4], [22, B.hy + 3]], m.skin); s.poly([[41.6, B.hy - 1], [49, B.hy - 4], [42, B.hy + 3]], m.skin); },
      side: (s, m, B) => { s.poly([[23, B.hy - 1], [16, B.hy - 5], [22.6, B.hy + 3]], m.skin); } }),
  gobbo: person({ build: 'child', ears: 'goblin', bald: 1, c: { skin: '#8fbf6a', coat: '#8a5a3a', trou: '#5a4a3a', x1: '#4a6a9a', wood: '#8a6a40' }, weapon: 'bindle', mouth: 'grin', pouch: 0 }),
  /* the Frostling, an ice troll pup from Frostmaw's cave (owner, 12 Dec 2026: a troll pup, not a bearded old man): a pup's
     big head with stubby tusks under a crest of frost, a shaggy fur wrap, bare heavy legs set wide, long arms to the knee
     and a snowball */
  frostling: person({ build: 'pup', bald: 1, c: { skin: '#cfe6f2', coat: '#5a7898', trou: '#bcd8e8', x3: '#f0faff', boot: '#4a6a88', belt: '#4a6a88', buckle: '#bfeff8' }, sleeve: 'skin', legs: 'claw', wide: 1, rags: 1, belt: false, hat: 'icecrown', weapon: 'snowball', glowEyes: '#7ae8ff', mouth: 'tusk', brows: false })
};
/* the knights: full armour, a closed helm with a glowing slit; the cinder knight's seams burn and his blade is alight,
   the void knight wears a tall crest, a star on the breast and a cape of stars, the hollow wight a crown over an empty
   helm and a shroud that frays away */
const KNIGHTS = {
  emberlord: person({ build: 'giant', head: 'helm', glow: '#ff8a3a', c: { plate: 1, metal: '#7a6862', tabard: '#a03a2a', coat: '#4a3a36', trou: '#4a3a36', glow: '#ff8a3a', buckle: '#c8803a', belt: '#3a2a24' }, torso: 'armour', cracks: 1, sleeve: 'metal', legs: 'greave', pauldron: 1, weapon: 'sword', flame: 1 },
    {
      markF: (s, m, B) => { for (const [x, y] of [[44, 14], [48, 9], [40, 10], [51, 16]]) fe(s, x, y, .45, .45, SPARK); }, markS: (s, m, B) => { for (const [x, y] of [[50, 22], [56, 18], [46, 17]]) fe(s, x, y, .45, .45, SPARK); } }),
  voidknight: person({ build: 'giant', head: 'helm', glow: '#c8a8ff', c: { plate: 1, metal: '#5e4e8a', tabard: '#2a1e3a', cape: '#2a1e3a', coat: '#3a2a54', trou: '#3a2a54', blade: '#9a6ae8', buckle: '#8a7ab8', x1: '#c8a8ff' }, torso: 'armour', sleeve: 'metal', legs: 'greave', pauldron: 1, cape: 1, weapon: 'sword', bladeCol: 1 },
    { front: (s, m, B) => { s.poly([[30.4, B.hy - 8.6], [30.6, B.hy - 15.6], [32, B.hy - 17], [33.4, B.hy - 15.6], [33.6, B.hy - 8.6]], m.tabard); s.edges(m.tabard); s.poly([[32, B.sh + 10], [33.4, B.sh + 12.6], [32, B.sh + 15.2], [30.6, B.sh + 12.6]], m.x1); },
      side: (s, m, B) => { s.poly([[24, B.hy - 6], [26, B.hy - 12], [31, B.hy - 16.4], [36, B.hy - 14.6], [34, B.hy - 9]], m.tabard); s.edges(m.tabard); },
      markF: (s, m, B) => { for (const [x, y] of [[17, 50], [46, 54], [20, 57], [44, 47]]) fe(s, x, y, .4, .4, '#e8d8ff'); }, markS: (s, m, B) => { for (const [x, y] of [[16, 50], [19, 56], [14, 54]]) fe(s, x, y, .4, .4, '#e8d8ff'); } }),
  hollow_wight: person({ head: 'helm', glow: '#b08aff', hat: 'crown', c: { plate: 1, metal: '#6a6488', tabard: '#2a2438', cape: '#3a3050', coat: '#2e2840', trou: '#2e2840', blade: '#a89ad8', glow: '#b08aff', rag: '#3a3050' }, torso: 'armour', tabard: false, sleeve: 'metal', legs: 'greave', cape: 1, rags: 1, weapon: 'sword', bladeCol: 1 },
    { front: (s, m, B) => { const L = 32 - B.W - 3.6, R = 32 + B.W + 3.6; s.poly([[L + 1.6, B.sh - 1], [R - 1.6, B.sh - 1], [R, B.sh + 8], [R - 4.6, B.sh + 6], [36, B.sh + 10], [32, B.sh + 7], [28, B.sh + 10], [L + 4.6, B.sh + 6], [L, B.sh + 8]], m.cape); s.edges(m.cape); },
      side: (s, m, B) => { const p = B.px; s.poly([[p - 6.4, B.sh - 1], [p + 6.4, B.sh - 1], [p + 7.4, B.sh + 8], [p + 3.4, B.sh + 6], [p - .4, B.sh + 10], [p - 4.4, B.sh + 6], [p - 8, B.sh + 8]], m.cape); s.edges(m.cape); },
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
/* True anatomy (owner, 12 Dec 2026; built on the human body, docs/anatomy/humanoids.md Part 1): the hips sit at 61% of
   chin-to-sole, so the legs are longer than the plank chest, each a post bent at an iron-hooped knee; the chest is a
   crate on a narrower hooped keg of a pelvis, the free arm hangs from the shoulder to a hand at the hip */
const wreckFront = p => s => { const m = wreckM(s, p);
  tube(s, [[26.4, 40], [25.8, 48.6], [25.4, 57]], 3.2, 2.8, m.plankD); tube(s, [[37.6, 40], [38.2, 48.6], [38.6, 57]], 3.2, 2.8, m.plank); s.ell(24.4, 58.2, 4, 1.8, m.plankD); s.ell(39.6, 58.2, 4, 1.8, m.plankD);
  s.rect(22.6, 47.6, 6.4, 1.6, m.iron); s.rect(35, 47.6, 6.4, 1.6, m.iron);
  slab(s, [[23, 36.4], [41, 36.4], [40.4, 43], [23.6, 43]], m.plankD); s.rect(23.4, 39.6, 17.4, 1.6, m.iron);
  slab(s, [[19, 25], [45, 25], [42.4, 38], [21.6, 38]], m.plank); A.POLISH_3D.form(s, m.plank, 30.6, 32, 14, 10, { spec: false, max: 3, hi: .58 }); planks(s, m, [19, 25, 45, 38]); s.rect(19.6, 29.6, 25, 2, m.iron); s.rect(21, 35.4, 22, 1.8, m.iron);
  /* views matched 12 Dec 2026: the throwing arm comes toward us with the cannonball held up before the chest, at the
     height the side view holds it out */
  tube(s, [[18.4, 27], [16.2, 34.6], [16.6, 41]], 3, 2.8, m.plankD); tube(s, [[46, 27], [50, 31.4], [49.6, 34.4]], 3.2, 3, m.plank); s.rect(47.4, 30.4, 4.6, 1.6, m.rope);
  s.ell(16.8, 43, 2.6, 2.4, m.plankD);
  s.ell(32, 15, 9.6, 10, m.plank); A.POLISH_3D.form(s, m.plank, 30.6, 14, 10, 10.4, { spec: .03, max: 4, clip: (px, py) => py < 25 }); planks(s, m, [22, 5, 42, 25], 2.8); s.rect(22.6, 9, 18.8, 1.6, m.iron); s.rect(22.6, 20, 18.8, 1.6, m.iron);
  A.POLISH_3D.form(s, m.iron, 30.6, 14, 10, 10.4, { spec: false, reach: 1.1, clip: (px, py) => py < 23 && Math.abs(py - 15) > 3 });
  s.ell(32, 15, 4, 4, m.iron); s.ell(32, 15, 2.6, 2.6, m.glowM, { flat: 2 });
  for (const [x, y] of [[20, 26], [23, 24.4], [43, 26], [41, 24.6], [44.6, 28]]) s.ell(x, y, 1.8, 1.5, m.barn);
  A.POLISH_3D.form(s, m.plank, 49, 31, 4, 5, { spec: false, max: 2, clip: px => px > 46 }); s.ell(48.4, 36, 3.8, 3.8, m.ball); A.POLISH_3D.bounce(s, [m.plank, m.plankD]);
  s.outline(); glow(s, 32, 15, '#d8faff', 1, 1); for (const [x, y] of [[20, 26], [43, 26]]) fe(s, x, y - .3, .5, .4, '#3a3a40'); };
const wreckSide = p => s => { const m = wreckM(s, p);
  tube(s, [[29, 40], [27.4, 48.6], [25.8, 57]], 3, 2.6, m.plankD); s.ell(27.2, 58.2, 4, 1.8, m.plankD); tube(s, [[32.6, 40], [35, 48.4], [34.2, 57]], 3.2, 2.8, m.plank); s.ell(36.6, 58.2, 4.2, 1.8, m.plankD);
  s.rect(24.8, 47.8, 5.2, 1.6, m.iron); s.rect(32.4, 47.6, 5.2, 1.6, m.iron);
  tube(s, [[25, 27], [23.4, 34.4], [24.4, 41]], 2.8, 2.6, m.plankD); s.ell(24.8, 43, 2.4, 2.2, m.plankD);
  slab(s, [[24.4, 36.4], [37.6, 36.4], [37, 43], [25, 43]], m.plankD); s.rect(24.6, 39.6, 12.6, 1.6, m.iron);
  /* the plank body lit as a solid, as the front's is (views matched 12 Dec 2026) */
  slab(s, [[23, 25], [38, 25], [39.6, 31], [38.4, 38], [24, 38]], m.plank); A.POLISH_3D.form(s, m.plank, 29.6, 32, 10, 10, { spec: false, max: 3, hi: .58 }); planks(s, m, [23, 25, 40, 38]); s.rect(23.6, 29.6, 15.6, 2, m.iron); s.rect(24, 35.4, 14.6, 1.8, m.iron);
  tube(s, [[33, 28], [39, 34], [46, 35]], 3.2, 3, m.plank); s.rect(41, 33.6, 1.6, 3.4, m.rope); s.ell(50.4, 34.6, 3.8, 3.8, m.ball);
  s.ell(31, 15, 9, 10, m.plank); A.POLISH_3D.form(s, m.plank, 30, 14, 9.4, 10.4, { spec: .03, max: 4, clip: (px, py) => py < 25 }); planks(s, m, [22, 5, 40, 25], 2.8); s.rect(22, 9, 18, 1.6, m.iron); s.rect(22, 20, 18, 1.6, m.iron);
  A.POLISH_3D.form(s, m.iron, 30, 14, 9.4, 10.4, { spec: false, reach: 1.1, clip: (px, py) => py < 23 && Math.abs(py - 15) > 3 });
  s.ell(36.6, 15, 3.4, 4, m.iron); s.ell(37.2, 15, 2, 2.6, m.glowM, { flat: 2 });
  for (const [x, y] of [[25, 25], [28, 24], [24, 28], [36, 26]]) s.ell(x, y, 1.8, 1.5, m.barn); A.POLISH_3D.bounce(s, [m.plank, m.plankD]);
  s.outline(); glow(s, 37.4, 15, '#d8faff', .8, 1); for (const [x, y] of [[25, 25], [36, 26]]) fe(s, x, y - .3, .5, .4, '#3a3a40'); };

/* ================================ THE GIANTS ================================ */
/* a knee on a heavy leg: the kneecap catching the light over a crease under it (front) or behind it (side, d 1) */
const kneeCap = (s, M, x, y, r, side) => { paint(s, M, M, 3, (px, py) => ((px - x + .4) / (r * .5)) ** 2 + ((py - y + .6) / 1) ** 2 < 1, [x - r, y - 3, x + r, y + 2]);
  paint(s, M, M, 1, side ? (px, py) => Math.abs(px - x + r * .7) < .55 && Math.abs(py - y - .6) < 1.2 : (px, py) => Math.abs(py - y - 1.4) < .45 && Math.abs(px - x) < r * .6, [x - r - 1, y - 2, x + r + 1, y + 3]); };
/* drawn to fill the box like their old drawings, and at 64 x 64 for the stage (big) */
/* the mountain troll: a hunched green-grey brute, the head sunk low between huge shoulders, an underbite with tusks,
   long arms to the knuckles, a loincloth, moss on the back and a tree-root club */
const TROLL = { hide: '#8a9a78', belly: '#a8b08a', cloth: '#5a4a3a', moss: '#5a7a3a', club: '#7a5a3a', tusk: '#efe4c8', nail: '#d8d0b0', eye: '#f0d040' };
const trollM = (s, p) => { const c = Object.assign({}, TROLL, p); return mats(s, { hide: [c.hide, { lo: .4 }], head: [c.hide, { lo: .4 }], hideD: mix(c.hide, '#1a2030', .3), belly: c.belly, cloth: c.cloth, moss: c.moss, club: [c.club, { lo: .4 }], tusk: c.tusk, ice: c.ice || '#bfe8f8' }); };
/* views matched 12 Dec 2026: the side view's hunch is the troll's pose, so the front's head sits as low as the side's,
   sunk forward between the shoulders (hd: how far it drops from where it stood) */
const trollFront = p => s => { const m = trollM(s, p), c = Object.assign({}, TROLL, p), hd = 6.4; s.noGrain = [m.head, m.tusk];
  /* columnar legs (Part 1.4): the thigh to a knee a little bent, the shank thick to the ankle, short broad feet set
     beyond the hips */
  for (const [d, M] of [[-1, m.hideD], [1, m.hide]]) { tube(s, [[32 + d * 9, 44], [32 + d * 10.4, 51.4]], 5.4, 4.6, M); s.ell(32 + d * 10.4, 51.2, 4.4, 3.4, M); tube(s, [[32 + d * 10.4, 52], [32 + d * 10.8, 57.4]], 4.6, 4.6, M); s.ell(32 + d * 11.6, 58.2, 6.2, 2.4, M); }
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
  kneeCap(s, m.hideD, 21.6, 51, 4); kneeCap(s, m.hide, 42.4, 51, 4);
  s.outline();
  { const y = hd; fe(s, 28, 21.4 + y, 1.5, 1.1, c.eye); fe(s, 36, 21.4 + y, 1.5, 1.1, c.eye); fe(s, 28.2, 21.6 + y, .6, .7, '#1e1418'); fe(s, 36.2, 21.6 + y, .6, .7, '#1e1418');
    stroke(s, 25, 19 + y, 30, 20 + y, '#2a3020', .6); stroke(s, 39, 19 + y, 34, 20 + y, '#2a3020', .6); fe(s, 32, 24.4 + y, 1.6, 1, '#3a4030');
    stroke(s, 26.6, 28.4 + y, 37.4, 28.4 + y, '#2a1a18', .5); for (const x of [27.6, 36.4]) stroke(s, x, 28.6 + y, x, 25.8 + y, '#efe4c8', .6); stroke(s, 30, 28.6 + y, 30, 27.8 + y, TOOTH, .4); stroke(s, 34, 28.6 + y, 34, 27.8 + y, TOOTH, .4); }
  for (const x of [5.6, 8, 10.4]) fe(s, x, 53.4, .6, .5, '#d8d0b0'); for (const x of [17, 20, 23, 41, 44, 47]) fe(s, x, 59.6, .6, .5, '#3a4030'); };
const trollSide = p => s => { const m = trollM(s, p), c = Object.assign({}, TROLL, p); s.noGrain = [m.head, m.tusk];
  tube(s, [[22, 44], [19.6, 51]], 5, 4.4, m.hideD); tube(s, [[19.6, 51], [17.8, 57.4]], 4.4, 4.4, m.hideD); s.ell(18.6, 58.2, 6, 2.4, m.hideD);
  tube(s, [[24, 27], [20, 38], [21, 47]], 4.6, 4, m.hideD); s.ell(21, 49.6, 4, 3.6, m.hideD);
  s.ell(27, 36, 15, 13, m.hide); s.ell(36, 31, 10, 10, m.hide); s.ell(35, 41, 8, 7, m.belly); soft(s, m.hide, 24, 26, 20, 18, { max: 3 }); contact(s, m.belly, m.hide, 1);
  s.poly([[16, 43], [40, 43], [41, 51], [34, 49], [28, 52], [20, 49], [15, 51]], m.cloth); s.edges(m.cloth);
  tube(s, [[32, 44], [36.4, 50.6]], 5.4, 4.6, m.hide); s.ell(36.2, 50.8, 4.2, 3.6, m.hide); tube(s, [[36.2, 51.4], [36.6, 57.4]], 4.6, 4.6, m.hide); s.ell(39.4, 58.2, 6.4, 2.4, m.hide);
  s.ell(20, 26, 8, 5, m.moss); s.ell(28, 23.4, 6, 4, m.moss); fur(s, m.moss, 1, [10, 19, 36, 31], 1, 3);
  if (c.ice) for (const [x, h] of [[16, 7], [22, 8], [28, 6]]) s.poly([[x - 1.6, 23], [x, 23 - h], [x + 1.6, 23]], m.ice);
  s.ell(45, 30, 8.6, 7.6, m.head); s.ell(51, 34, 5.6, 4.4, m.head); s.poly([[40, 26], [52, 25], [55, 30], [50, 31]], m.head); soft(s, m.head, 43, 26, 10, 9); contact(s, m.head, m.hide, 1);
  tube(s, [[44, 58], [52, 40], [60, 25]], 2.2, 4.2, m.club); relight(s, m.club, 55, 34, 8, 18);
  tube(s, [[36, 33], [42, 41], [48, 45]], 5, 4.2, m.hide); s.ell(49.6, 46, 4.6, 4.2, m.hide); contact(s, m.hide, m.club, 1);
  kneeCap(s, m.hide, 36.8, 50.8, 4, 1);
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
  /* both long arms hang outside the legs to the knee (an ape's arms, longer than its legs) */
  tube(s, [[17, 27], [10, 38], [9, 49]], 5.6, 5, m.fur); s.ell(9, 51, 4.6, 4, m.fur); tube(s, [[47, 27], [54, 38], [55, 49]], 5.6, 5, m.furD); s.ell(55, 51, 4.6, 4, m.furD);
  /* the gorilla's conical crown (the sagittal crest) */
  s.poly([[26, 15 + y], [32, 8 + y], [38, 15 + y]], m.head); s.ell(32, 21 + y, 10.6, 9.6, m.head); soft(s, m.head, 29, 17 + y, 12, 11); fur(s, m.head, 1, [20, 11 + y, 44, 31 + y], 1, 8);
  fur(s, m.fur, 1, [5, 12, 60, 56], 1.1, 5); fur(s, m.furD, 1, [14, 42, 50, 59], .8, 9);
  s.ell(32, 24 + y, 6.6, 6, m.face); soft(s, m.face, 30, 22 + y, 8, 8);
  /* solid form: the shaggy body a ball, the arms cylinders, the head's fur cap lit on its top plane, the leathery face
     its own forward volume with sockets and its shadow on the chest */
  { const F = A.POLISH_3D; F.form(s, m.fur, 31, 35, 16.6, 15, { spec: false, max: 3, clip: (px, py) => px > 15 && px < 47 && py > 28 });
    F.form(s, m.fur, 9.6, 40, 5.6, 14, { spec: false, max: 3, clip: px => px <= 15 }); F.form(s, m.furD, 54.4, 40, 5.6, 14, { spec: false, max: 3, clip: px => px >= 47 });
    F.form(s, m.head, 31, 20 + y, 11, 10, { spec: false, max: 3 }); F.form(s, m.face, 31.4, 23.6 + y, 6.8, 6.4, { spec: .05 }); F.socket(s, m.face, 29.2, 21.6 + y, 1.6, 1.4); F.socket(s, m.face, 34.8, 21.6 + y, 1.6, 1.4);
    F.cast(s, [m.head, m.face], m.fur, 2.4, .4); fur(s, m.fur, 1, [5, 12, 60, 56], 1.1, 5); fur(s, m.head, 1, [20, 11 + y, 44, 31 + y], 1, 8); F.bounce(s, [m.fur, m.head, m.furD]); }
  fur(s, m.furD, 1, [48, 30, 60, 55], 1, 6);
  for (const [x, h] of [[17, 8.6], [21, 7], [43, 7], [47, 8.6], [12, 5.6], [52, 5.6]]) s.poly([[x - 1.8, 25.8], [x, 25.8 - h], [x + 1.8, 25.8]], m.ice); s.edges(m.ice);
  s.outline();
  peye(s, 29.2, 21.6 + y, { rx: .9, ry: 1 }); peye(s, 34.8, 21.6 + y, { rx: .9, ry: 1 }); stroke(s, 27, 19.4 + y, 31, 20.6 + y, '#2a3a5a', .55); stroke(s, 37, 19.4 + y, 33, 20.6 + y, '#2a3a5a', .55);
  fe(s, 32, 23.6 + y, 1.2, .7, '#2a3a5a'); fe(s, 32, 27.4 + y, 3.6, 1.8, c.mouth); for (const x of [29.6, 34.4]) stroke(s, x, 25.8 + y, x, 27.6 + y, TOOTH, .45);
  for (const x of [6.4, 9, 11.6]) stroke(s, x, 54.4, x, 56, c.claw, .5); for (const x of [52.4, 55, 57.6]) stroke(s, x, 54.4, x, 56, c.claw, .5); for (const x of [18.6, 22, 25.4, 38.6, 42, 45.4]) fe(s, x, 60, .7, .5, c.claw); };
const yetiSide = p => s => { const m = yetiM(s, p), c = Object.assign({}, YETI, p); s.noGrain = [m.head, m.face];
  tube(s, [[24, 44], [20, 51], [20, 57]], 5.4, 5, m.furD); s.ell(20.4, 58, 6.4, 2.8, m.furD); tube(s, [[22, 28], [18, 39], [19, 49]], 5, 4.6, m.furD); s.ell(19.6, 51, 4.2, 3.8, m.furD);
  s.ell(30, 36, 15, 14, m.fur); soft(s, m.fur, 26, 28, 20, 18, { max: 3 });
  tube(s, [[34, 44], [38, 51], [39, 57]], 5.6, 5.2, m.fur); s.ell(41, 58, 6.6, 2.8, m.fur);
  /* the same gorilla's head as the front's (Part 6: an ape's short muzzle, not a bear's snout): the conical crown rising
     to the back, the heavy brow ridge, a flat face with a short muzzle; the head carried forward, no neck */
  s.poly([[33, 18], [36.6, 12], [42, 14.6]], m.head); s.ell(41, 23, 9.6, 9, m.head); soft(s, m.head, 39, 19, 11, 10); fur(s, m.head, 1, [31, 13, 51, 32], 1, 8);
  /* the near arm, an ape's: longer than the leg, hanging a little forward to the knuckles at the knee */
  tube(s, [[36, 29], [41, 39], [43.4, 49]], 5.4, 4.8, m.fur); s.ell(44, 51.4, 4.4, 4, m.fur);
  fur(s, m.fur, 1, [10, 14, 60, 56], 1.1, 5); fur(s, m.furD, 1, [12, 40, 30, 59], .8, 9);
  s.ell(47, 25, 5, 5.8, m.face); s.ell(49.4, 27.8, 2.6, 2.4, m.face); soft(s, m.face, 46, 23, 7, 7);
  for (const [x, h] of [[22, 8], [27, 9], [32, 7], [17, 5]]) s.poly([[x - 1.8, 25], [x, 25 - h], [x + 1.8, 25]], m.ice); s.edges(m.ice);
  s.outline();
  peye(s, 47.4, 22.8, { rx: .9, ry: 1 }); stroke(s, 44.6, 20.6, 50.4, 20.8, '#2a3a5a', .7); fe(s, 51.2, 26, .6, .55, '#2a3a5a');
  fe(s, 48.8, 29.6, 2, 1.3, c.mouth); stroke(s, 48, 28.4, 48, 29.8, TOOTH, .45); stroke(s, 50.2, 28.4, 50.2, 29.8, TOOTH, .45);
  for (const x of [41.8, 44, 46.2]) stroke(s, x, 54, x + .3, 55.6, c.claw, .5); for (const x of [42, 45, 22, 25]) fe(s, x, 60, .7, .5, c.claw); };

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
/* True anatomy (owner, 12 Dec 2026; docs/anatomy/humanoids.md Part 6): a giant, not a tall man in a robe: three heads
   tall, shoulders nearly two head-widths either side, heavy arms from real shoulder corners (the free hand hangs past
   the hip, the other grips the staff at the chest), the robe falling from those shoulder points to mid-shin over a
   deep chest, and below it two columnar legs on broad feet; the clouds lie low at his heels, not over his feet */
const giantFront = p => s => { const m = giantM(s, p); s.noGrain = [m.face, m.skin, m.beard, m.hair];
  tube(s, [[53, 59], [53, 6]], 1.1, 1.1, m.staff); s.ell(53, 5, 2.4, 2.4, m.gold); s.ell(53, 10, 1.8, 1, m.gold);
  for (const [x, r] of [[11, 3.4], [17, 3.6], [47, 3.6], [53, 3.4]]) s.ell(x, 58.6, r, 2, m.cloud);
  /* the legs below the hem: columns as wide as the knee, broad feet turned a little out */
  tube(s, [[26.4, 51], [26, 57.4]], 3.4, 3.2, m.robe2); tube(s, [[37.6, 51], [38, 57.4]], 3.4, 3.2, m.robe2);
  s.ell(25, 58.6, 4.6, 1.9, m.staff); s.ell(39, 58.6, 4.6, 1.9, m.staff);
  s.poly([[26, 21.6], [38, 21.6], [46.4, 24.4], [48.4, 27], [47, 38], [49, 53.4], [15, 53.4], [17, 38], [15.6, 27], [17.6, 24.4]], m.robe); s.edges(m.robe);
  s.poly([[29, 26], [35, 26], [36.6, 53.4], [27.4, 53.4]], m.robe2); relight(s, m.robe, 28, 26, 22, 30, { max: 3 });
  s.rect(17, 34, 30, 2.6, m.belt);
  /* the free arm hangs from its shoulder ball to a hand past the hip; the staff arm bends at the elbow to the chest */
  tube(s, [[18.4, 25.6], [15.6, 33.4], [16.2, 41]], 4.2, 3.4, m.robe); s.ell(16.4, 43.2, 3, 2.8, m.skin);
  tube(s, [[45.6, 25.6], [49.4, 32.4], [52, 35.6]], 4.2, 3.4, m.robe); s.ell(53, 36.4, 3, 3, m.skin);
  { const F = A.POLISH_3D; F.form(s, m.robe, 29, 36, 20, 21, { spec: false, max: 3, hi: .5 }); F.form(s, m.robe2, 31, 40, 5, 15, { spec: false, max: 3 });
    F.form(s, m.robe, 18, 33, 4.6, 9, { spec: false, max: 3, reach: 1.3, clip: px => px < 21 });
    F.form(s, m.robe, 49, 30, 5, 5, { spec: false, max: 2, reach: 1.3, clip: (px, py) => px > 44 && py < 38 }); F.cast(s, m.belt, [m.robe, m.robe2], 1.4, .3);
    F.cast(s, m.robe, m.robe2, 1.4, .3); }
  s.ell(32, 14, 8.6, 8.6, m.hair); s.ell(32, 15, 6.6, 6.4, m.face); soft(s, m.face, 30, 12, 8, 8);
  { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; pts.push([32 + 8.8 * Math.cos(a), 13.6 + 8.4 * Math.sin(a)]); }
    s.poly([...pts, [40.8, 15.4], [38.6, 12.6], [35, 10.8], [31, 11.4], [27.6, 10.6], [25, 12.6], [23.2, 15.4]], m.hair); }
  crown(s, m, 30.6, 12.4, 9.6, 8.6, 30.6, 5.4); A.POLISH_3D.form(s, m.face, 31, 15.6, 6.6, 6.4, { spec: .04, max: 4 }); A.POLISH_3D.cast(s, m.hair, m.face, 1.4, .3);
  s.poly([[24.6, 16], [39.4, 16], [39, 22], [36, 31], [32, 38], [28, 31], [25, 22]], m.beard); relight(s, m.beard, 29, 14, 12, 18, { max: 3 }); s.ell(29.4, 19, 3, 1.4, m.beard); s.ell(34.6, 19, 3, 1.4, m.beard);
  A.POLISH_3D.form(s, m.beard, 31, 23, 8, 13, { spec: false, max: 3, hi: .5, clip: (px, py) => py > 20 }); A.POLISH_3D.cast(s, m.beard, m.robe, 1.8, .4);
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
/* the profile: the head carried a little forward over a deep chest (the robe bellies forward of the plumb line from
   the ear and tucks in at the back), the near arm bent to the staff before him, the far arm hidden but for its hand at
   the back of the hip, and both columnar legs below the hem on broad feet pointing right */
const giantSide = p => s => { const m = giantM(s, p); s.noGrain = [m.face, m.skin, m.beard, m.hair];
  for (const [x, r] of [[12, 3.4], [18, 3.6], [44, 3.6], [50, 3.4]]) s.ell(x, 58.6, r, 2, m.cloud);
  tube(s, [[28, 51], [27.6, 57.4]], 3.2, 3, m.robe2); s.ell(29.6, 58.6, 4.6, 1.8, m.staff);
  tube(s, [[32.4, 51], [33, 57.4]], 3.4, 3.2, m.robe2); s.ell(35.6, 58.6, 5, 1.9, m.staff);
  tube(s, [[24.4, 26], [21.6, 33], [22.4, 40]], 3.6, 3, m.robe2); s.ell(22.6, 42, 2.6, 2.4, m.skin);
  s.poly([[25, 21.6], [35, 21.6], [39.4, 25], [42, 30], [42.4, 38], [44, 53.4], [18, 53.4], [20, 38], [20.4, 29], [22, 24]], m.robe); s.edges(m.robe);
  s.poly([[37, 26], [41, 28], [42.6, 38], [44, 53.4], [38.4, 53.4]], m.robe2); relight(s, m.robe, 26, 26, 22, 30, { max: 3 });
  s.rect(19.6, 34, 23.6, 2.6, m.belt);
  tube(s, [[48, 59], [48, 6]], 1.1, 1.1, m.staff); s.ell(48, 5, 2.4, 2.4, m.gold); s.ell(48, 10, 1.8, 1, m.gold);
  tube(s, [[30.4, 25.6], [33.6, 33], [45, 35.4]], 4.2, 3.4, m.robe); s.ell(47.6, 35.4, 3, 3, m.skin);
  { const F = A.POLISH_3D; F.form(s, m.robe, 30, 37, 13, 18, { spec: false, max: 3 }); F.form(s, m.robe, 34, 30, 7, 6, { spec: false, max: 3, reach: 1.3, clip: (px, py) => py < 38 && px > 26 });
    F.cast(s, m.robe, m.robe2, 1.4, .3); F.cast(s, m.belt, [m.robe, m.robe2], 1.4, .3); }
  /* the hair: a crown over the brow that falls in long locks behind the neck to the shoulders, lit from the top-left */
  s.poly([[36.6, 9.6], [33, 6.4], [27, 6.2], [22.6, 9.6], [21, 16], [20.4, 23], [23, 25.4], [27.4, 24.6], [29, 19], [31, 13]], m.hair); s.ell(29.6, 11.4, 7, 5.6, m.hair);
  crown(s, m, 28.4, 11.6, 8.6, 9.6, 33.4, 6.4); paint(s, m.hair, m.hair, 1, (px, py) => Math.abs((px + py * .22 + 40) % 2.6 - 1.3) < .3 && py > 14, [20, 14, 29, 26]);
  s.ell(32.6, 15, 5.4, 6.2, m.face); s.ell(37.6, 16.4, 1.4, 1.6, m.face); soft(s, m.face, 31, 12, 8, 8); s.ell(29.8, 15.2, 1.3, 1.9, m.skin);
  s.poly([[27.4, 10.4], [31, 7.4], [36, 7.8], [37.6, 10.4], [34.6, 9.8], [31, 11.2], [28.6, 12.4]], m.hair); crown(s, m, 28.4, 11.6, 8.6, 9.6, 33.4, 6.4); A.POLISH_3D.cast(s, m.hair, m.face, 1.2, .3);
  s.poly([[30, 17], [38.6, 17.4], [39.4, 22], [38.4, 30], [36, 37], [32, 30], [29.6, 22]], m.beard); sideBeard(s, m.beard);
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
/* True anatomy (owner, 12 Dec 2026; docs/anatomy/humanoids.md Part 6: "a graviportal plan: columnar legs, feet as pads,
   short thick segments, block joints that pivot"): each segment is a block and each joint a rounded stone between two
   blocks, so the golem has a shoulder ball the arm hangs from and a hip ball the leg swings on, an elbow and a knee; a
   small head (3 heads tall), shoulders two head-widths, arms to the knee, legs straight under the shoulder corners on
   flat wide feet. Pivot stones are laid first so the blocks either side overlap them and they show in the gaps. */
const golemFront = p => s => { const m = golemM(s, p), c = Object.assign({}, GOLEM, p);
  const leg = d => [[32 + d * 6.4, 42.8, 3.4, 3, 1], [32 + d * 6.6, 50.4, 3.4, 2.3, 1], [32 + d * 6.6, 46.4, 4.8, 3.4], [32 + d * 6.8, 54.6, 4.8, 3], [32 + d * 7.4, 58.6, 7, 1.9]];
  const arm = d => [[32 + d * 13.4, 23.6, 4.6, 4.4, 1], [32 + d * 16, 35.4, 3, 2.6, 1], [32 + d * 15.6, 30, 3.9, 4.6], [32 + d * 16.4, 41.2, 4.2, 4.4], [32 + d * 16.8, 48.2, 5.2, 4]];
  stones(s, m, c, [
    /* legs: the hip balls and knees first, then the thigh and shin blocks and the flat feet */
    ...leg(-1), ...leg(1),
    /* the pelvis block over the hip balls, the belly, the chest: two great slabs */
    [32, 39.4, 9.4, 3.2, 1], [32, 34.4, 7.6, 3.4], [25.4, 27.6, 7.4, 6.4], [38.6, 27.8, 7.2, 6.2],
    /* the arms: the shoulder ball, the upper-arm block, the elbow, the forearm and the fist at the knee */
    ...arm(-1), ...arm(1),
    /* the small head on the trapezius, its brow stone */
    [32, 21, 5.4, 2.6, 1], [32, 13.6, 6.4, 6.2], [32, 8.8, 4.6, 2.2, 1]]);
  joints(s, m, c, [32, 32, 20, 16]);
  /* the head's cast shadow on the chest, the brow's on the eyes */
  paint(s, [m.stone, m.stoneD], m.stone, 1, (px, py) => ((px - 32.8) / 6) ** 2 + ((py - 21.6) / 1.5) ** 2 < 1, [25, 19, 40, 24]);
  paint(s, m.stone, m.stone, 1, (px, py) => py > 11 && py < 14 && Math.abs(px - 32) < 5.4 && Math.abs(px - 32) > .8, [25, 10, 39, 15]);
  s.rect(29, 16.6, 6.2, 1, m.stoneD, { flat: 0 });
  cracks(s, m, c, [[[20, 25.6], [22.6, 28.6], [21.6, 31.6]], [[44, 25.4], [41.4, 28.4], [43, 31.2]], [[27, 33.6], [29.6, 35.6]], [[14.6, 46.6], [17.6, 49.2]], [[29.6, 11], [28.4, 13.4]]]);
  if (c.seam) s.ell(32, 29.6, 3.4, 3.4, m.core, { flat: 3 });
  else { s.ell(19.4, 20.2, 3.4, 1.5, m.moss); s.ell(28, 7.4, 2.6, 1.2, m.moss); s.ell(46.4, 36, 2, 1.2, m.moss); s.ell(25.4, 50.8, 2, 1, m.moss); s.ell(38.6, 41.8, 2, 1, m.moss); fur(s, m.moss, 1, [5, 6, 50, 56], 1, 3); }
  s.outline(); glow(s, 29.4, 13, c.rune, 1.2, .9); glow(s, 34.6, 13, c.rune, 1.2, .9);
  if (c.seam) glow(s, 32, 29.6, '#fff8c0', 2, 2);
  else for (const [a, b, d, e] of [[23, 25.6, 23, 29.6], [23, 27.6, 26, 25.6], [41, 25.6, 41, 29.6], [41, 27.6, 38, 29.6]]) stroke(s, a, b, d, e, c.rune, .4); };
/* the profile: the same blocks and pivots seen from the left, the head carried forward of the shoulder ball, the chest
   deep, the near arm hanging from its shoulder ball a little forward of the body to the fist at the knee, the far arm and
   leg in the dark behind */
const golemSide = p => s => { const m = golemM(s, p), c = Object.assign({}, GOLEM, p);
  stones(s, m, c, [
    /* the far leg and the far arm, in the dark behind */
    [28, 43, 3.2, 2.8, 1], [27.4, 50.4, 3.2, 2.2, 1], [27.6, 46.6, 4.4, 3.2, 1], [27, 54.6, 4.4, 3, 1], [27.6, 58.6, 6.4, 1.8, 1],
    [27.4, 24.4, 4, 4, 1], [27.6, 30.2, 3.4, 4.2, 1], [28.4, 41.2, 3.8, 4, 1], [29, 48, 4.6, 3.8, 1],
    /* the body: the pelvis, the belly, the deep chest, the back over it */
    [30, 39.4, 6.6, 3.2, 1], [31, 34.4, 6.4, 3.6], [24.8, 28.4, 5.4, 6.4], [33, 28, 7.4, 6.6],
    /* the near leg: hip ball and knee, the thigh and shin blocks, the flat foot */
    [32, 43, 3.4, 3, 1], [33, 50.4, 3.2, 2.3, 1], [32.6, 46.6, 4.6, 3.4], [33.4, 54.6, 4.6, 3], [35.4, 58.6, 7, 1.9],
    /* the near arm: shoulder ball, upper arm, elbow, forearm and fist */
    [31.4, 24, 4.4, 4.4, 1], [33.4, 35.6, 2.8, 2.6, 1], [32.4, 30, 3.8, 4.6], [34.6, 41.4, 4, 4.4], [36, 48.4, 5, 4],
    /* the small head forward of the shoulders, the brow stone and the jutting jaw */
    [36.4, 21, 4, 2.4, 1], [37.4, 14, 6, 6], [38.4, 9.2, 4.4, 2, 1], [42.2, 16.8, 2.2, 2.4, 1]]);
  joints(s, m, c, [30, 32, 16, 16]);
  paint(s, [m.stone, m.stoneD], m.stone, 1, (px, py) => ((px - 38) / 5) ** 2 + ((py - 21.4) / 1.4) ** 2 < 1, [32, 19, 44, 24]);
  paint(s, m.stone, m.stone, 1, (px, py) => py > 11.4 && py < 14.4 && px > 39.6 && px < 43.4, [38, 10, 45, 15]);
  s.rect(40.6, 17.4, 3.6, 1, m.stoneD, { flat: 0 });
  cracks(s, m, c, [[[21.4, 26.6], [23.6, 29.4], [22.6, 32.2]], [[31, 26], [33.2, 28.6]], [[29, 33], [31.4, 35.6]], [[34.6, 46.6], [37.4, 49.2]], [[35.4, 11], [34.2, 13.4]]]);
  if (c.seam) s.ell(36.4, 29.6, 2.8, 3.2, m.core, { flat: 3 });
  else { s.ell(26, 22, 3.2, 1.5, m.moss); s.ell(34.4, 7.8, 2.6, 1.2, m.moss); s.ell(21.6, 30, 2, 1.2, m.moss); s.ell(33.4, 50.8, 2, 1, m.moss); fur(s, m.moss, 1, [12, 6, 50, 56], 1, 3); }
  s.outline(); glow(s, 41.4, 13, c.rune, 1.2, .9);
  if (c.seam) glow(s, 36.4, 29.6, '#fff8c0', 1.6, 2); else for (const [a, b, d, e] of [[37.4, 25.6, 37.4, 29.6], [37.4, 27.6, 39.6, 25.6]]) stroke(s, a, b, d, e, c.rune, .4); };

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
