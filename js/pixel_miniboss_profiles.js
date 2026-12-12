/* js/pixel_miniboss_profiles.js - the mini-bosses' (js/pixel_minibosses.js) side profiles (owner, 12 Dec 2026: "decide which looks best/most realistic and
   ensure the opposing view matches it like for like", then "Draw 28 profiles"). Each is a true profile facing right,
   drawn on the 64 x 64 source with the bosses' painter (A.BossPainter, A.FORM) and matching the boss's front drawing
   like for like: the same pose, height, proportions, features, held things, colours and detail. Registered in
   A.BIG_VIEWS.side, which the fight stage prefers (js/combat_motion.js fineFoeUrl); the stage mirrors it to face the
   hero. Pictures (cards, lists, the field guide) keep the front drawing. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.BIG_VIEWS) return;
const PROFILES = {};
const K = A.MINI_KIT, pane = K.pane, tube = (...a) => A.HAND.tube(...a), F = () => A.FORM;

/* ================= Gnarlroot: the first apple tree of Mossbarrow, walked off on its roots =================
   A round stump, as deep as it is wide (about half its height), so the profile keeps the front's trunk: the face on its
   leading edge in the upper half (a bark brow over a knot-hole eye, a knot of a nose, the split mouth cut into the
   edge), roots striding out front and back, the near (right) bough hanging from below the rim with its fist of twigs,
   the far living branch rising behind the sawn top with its leaves and apples */
PROFILES.gnarlroot = () => { const s = pane(), bark = s.mat('#7a5a3a', { cool: '#1a1030', warm: '#ffe0b0' }), barkD = s.mat('#54392a'), ring = s.mat('#c8a070'), ringD = s.mat('#9a7244'), moss = s.mat('#5f9a45'), leaf = s.mat('#4f8a3a', { warm: '#f0ffb0' }),
    apple = s.mat('#d8443a', { warm: '#ffe8c0' }), hole = K.steps(s, ['#120a06', '#1a100a', '#22160e', '#22160e', '#22160e']);
  /* the far living branch, rising behind the rim, leaning a little forward */
  tube(s, [[31, 18], [33, 12.4], [37, 8]], 3, 2, barkD); tube(s, [[33, 12.4], [28, 7]], 1.4, 1, barkD); tube(s, [[36, 9], [41, 6]], 1.2, .9, barkD);
  s.ell(37, 4.6, 5, 4, leaf); s.ell(29, 5.6, 4.4, 3.6, leaf); s.ell(43, 6.4, 3.6, 3.2, leaf); s.ell(34, 2, 3.6, 2.6, leaf);
  /* roots striding out behind and in front, the far ones darker */
  s.poly([[20, 46], [14, 52], [8, 57], [2, 62], [10, 62], [17, 57], [23, 52]], barkD); s.poly([[42, 48], [47, 53], [53, 57], [61, 62], [52, 62], [44, 57], [38, 53]], barkD);
  s.poly([[24, 51], [30, 52], [27, 62], [18, 62]], bark); s.poly([[36, 52], [41, 51], [46, 62], [37, 62]], bark); s.edges(bark); s.edges(barkD);
  /* the trunk, flared at the root; the leading edge bulges at the brow and the knot nose */
  s.poly([[17, 15], [47, 15], [48, 19], [49.6, 21], [48, 23], [48.6, 26], [50.6, 27.4], [48.6, 29], [47.4, 31], [48, 38], [47, 43], [50, 53], [14, 53], [18, 43], [16.6, 30]], bark); K.cyl(s, bark);
  for (const [x, a, b] of [[20, 20, 50], [26, 30, 52], [38, 40, 52], [31, 44, 52]]) for (let y = a; y < b; y++) s.dot(x + (y % 7 < 3 ? 0 : 1), y, bark, 1);
  /* the split mouth cut into the leading edge, splinter teeth top and bottom */
  s.poly([[49, 30.6], [43.4, 32.4], [42.6, 33.6], [49, 35.8]], hole, { flat: 1 }); s.line(43, 31.6, 48, 30.4, barkD, 1); s.line(43, 34.6, 48, 36.2, barkD, 1);
  for (const x of [44.6, 46.8]) K.tri(s, x, 31.4, x + .8, 33.4, x + 1.6, 31.2, ring, 3); K.tri(s, 45.6, 35.6, 46.4, 33.6, 47.2, 35.8, ring, 2);
  /* the sawn top: bark rim, rings, a crack */
  s.ell(32, 16, 15, 5, bark); s.ell(32, 15, 13, 4, ring, { flat: 3 }); s.ell(32, 15, 9.5, 2.8, ringD, { flat: 2 }); s.ell(32, 15, 6.5, 1.8, ring, { flat: 2 }); s.ell(32, 15, 3, .9, ringD, { flat: 1 });
  s.line(36, 13, 39, 17, ringD, 1); s.dot(31, 14, ring, 4); s.dot(26, 14, ring, 4);
  /* the brow and the knot-hole eye on the leading edge */
  s.poly([[39, 20.4], [45, 18.4], [50, 20.6], [44, 21.2]], barkD, { flat: 1 }); s.ell(45, 23.6, 2.6, 2.6, barkD); s.ell(45.4, 24, 1.6, 1.7, hole, { flat: 1 }); s.ell(48.4, 27.4, 2, 2, bark);
  /* moss over the rim and the shoulder, the near bough hanging from below the rim with its fist of twigs */
  s.ell(21, 13, 4.6, 2.2, moss); s.ell(42, 14.4, 3.6, 1.8, moss); s.ell(20, 36, 1.8, 3, moss);
  s.ell(30, 21, 3.8, 3.8, barkD); s.ell(30, 21, 3, 3, bark); tube(s, [[30, 21], [33.4, 31], [35, 41]], 3.2, 2.4, bark); s.ell(36, 43, 3.6, 3.2, barkD);
  tube(s, [[34, 44], [32, 51]], 1.2, .9, barkD); tube(s, [[36, 45], [37, 51]], 1.2, .9, barkD); tube(s, [[38, 44], [41, 49]], 1.2, .9, barkD); s.ell(29, 19, 3, 2.2, moss);
  for (const [x, y] of [[38, 8.6], [30, 9.4], [43, 9.6], [41, 47]]) s.ell(x, y, 1.6, 1.6, apple);
  const f = F(); f.cast(s, bark, 32, 19.6, 13, 1.2); f.cast(s, bark, 44, 26, 3, 1); f.vol(s, leaf, 36, 4.6, 10, 6, { max: 3 }); f.bounce(s, [bark, barkD, leaf, moss]);
  s.outline();
  for (const [x, y] of [[38, 8.6], [30, 9.4], [43, 9.6], [41, 47]]) s.dot(x, y - 2, barkD, 0);
  s.dot(37, 7.6, apple, 4); s.dot(29, 8.4, apple, 4); s.dot(42, 8.6, apple, 4); s.dot(40, 46, apple, 4);
  const k = K.glow(s, '#b8e040', '#ffffff', '#f0ffa0'); K.eyes2(s, k, [[45, 23.6]]);
  return s; };
/* ================= Lanternjack: a drowned wrecker kept at 2.6 m and drawn as a giant (owner, 12 Dec 2026) =================
   A true profile facing right on the front's frame: the head small on a heavy body, the chest about 0.6 of the
   shoulders' width deep with a slight stoop, the long coat open over trousers to below the knee, sea boots; the near
   (right) arm hangs to the boathook planted beside him, elbow at the waist and fist at the crotch; the far arm reaches
   forward with the lantern pole, nearly straight; the top hat over a gaunt drowned face with a long nose */
PROFILES.lanternjack = () => { const s = pane(), coat = s.mat('#3a5060'), coatD = s.mat('#24323c'), skin = s.mat('#a8c0b8', { warm: '#f0ffe8' }), hat = s.mat('#2c2c38'), band = s.mat('#6a5a3a'), hair = s.mat('#5a6a60'),
    boot = s.mat('#26221e'), trou = s.mat('#30343a'), sleeve = s.mat('#3e5666'), sleeveD = s.mat('#2c3c48'), pole = s.mat('#6a5236'), brass = s.mat('#b8923a'), lamp = s.mat('#f4d870', { warm: '#ffffff' }), iron = s.mat('#9aa4ae');
  /* the far arm out in front with the lantern pole, and the lantern */
  tube(s, [[30, 25.4], [37, 29.6], [43, 33.6]], 3, 2.4, sleeveD); s.ell(44.4, 34.8, 2.1, 2.1, skin);
  tube(s, [[44, 40.6], [48, 10]], 1.1, 1, pole); tube(s, [[48, 10], [53, 7.6]], 1, 1, pole); s.line(53, 8, 53, 11, iron, 1);
  s.poly([[49, 12.6], [57, 12.6], [55, 10.6], [51, 10.6]], brass); s.ell(53, 19.4, 4.4, 5.6, lamp); s.rect(49, 25, 9, 2, brass); s.line(50, 13.4, 50, 24.4, brass, 1); s.line(56, 13.4, 56, 24.4, brass, 1);
  /* the far leg a half step back, the near leg straight under the hip */
  tube(s, [[26, 38], [24.6, 49], [23.6, 57.4]], 3.4, 2.8, trou); s.ell(25.4, 59.4, 5, 2.6, boot); s.rect(20.6, 55, 6, 3.6, boot);
  tube(s, [[29, 38], [29.6, 49], [30, 57.4]], 3.6, 3, trou); s.ell(32, 59.4, 5.4, 2.6, boot); s.rect(26.8, 55, 6.4, 3.6, boot);
  /* the coat: a deep heavy body leaning a little forward, its skirt open at the front over the trousers, torn at the knee */
  s.poly([[21, 24], [32, 23.4], [35.6, 27], [36, 33], [37, 42], [39, 51], [33.6, 51], [31.4, 36], [27.6, 36], [18, 51], [15, 51], [19, 40], [19.4, 32], [20, 27]], coat); K.cyl(s, coat);
  for (const x of [15, 20, 33]) K.tri(s, x, 50.4, x + 2, 54.6, x + 4, 50.4, coatD);
  s.poly([[32, 24], [35, 26.6], [33.6, 33]], coatD); s.rect(19.4, 32.4, 17, 2.2, band, { flat: 2 }); s.rect(33.6, 32.2, 2.6, 2.6, brass, { flat: 3 });
  for (const y of [27, 30]) s.dot(34, y, brass, 4);
  /* the high collar, the gaunt face with its long nose, the stringy hair */
  s.poly([[22, 25], [23.6, 16], [28, 22]], coatD);
  s.ell(30, 16, 5, 6, skin); s.poly([[34.4, 15.6], [37.4, 18.6], [35.4, 19]], skin); s.dot(34, 20.6, skin, 1);
  for (const x of [30, 32, 34]) s.line(x, 20.6, x - .6, 23.6 + (x % 3), hair, 2);
  s.line(25.4, 12, 25, 21, hair, 2); s.line(27, 12, 27.4, 19, hair, 1);
  /* the near arm hanging to the boathook: elbow at the waist, the fist at the crotch */
  tube(s, [[27, 25.4], [26.6, 32.6]], 3.6, 3, sleeve); tube(s, [[26.6, 32.6], [27, 37.4]], 3, 2.6, sleeve); s.edges(sleeve);
  tube(s, [[33, 61], [19.4, 15]], 1.2, 1.1, pole); s.poly([[18.4, 16], [17.4, 9.6], [14.4, 7.4], [13.2, 9], [15.8, 10.6], [20.4, 16]], iron);
  s.ell(27.4, 39, 2.2, 2.2, skin);
  /* the battered stovepipe hat, crown knocked askew */
  s.poly([[21, 12], [40, 11.4], [38.6, 14], [22.6, 14]], hat); s.poly([[24, 12], [36, 11.4], [37.6, 2], [25, 1]], hat); s.edges(hat); s.poly([[24.2, 9.4], [36.2, 8.8], [36.4, 10.8], [24.2, 11.4]], band);
  const f = F(); f.vol(s, coat, 27, 34, 11, 18, { max: 3 }); f.vol(s, trou, 28, 50, 8, 8, { max: 3 });
  f.vol(s, skin, 29.4, 15.4, 5.4, 6.4, { pad: 1 }); f.cast(s, skin, 31, 13.4, 6, 1.2); f.cast(s, coat, 29, 24.6, 4, 1.4);
  f.vol(s, boot, 32, 58.6, 5.4, 3.6); f.cyl(s, hat, 24, 38, 0, 12);
  f.bounce(s, [coat, coatD, skin, boot, hat, trou, sleeve]);
  s.outline();
  s.dot(53, 18.4, lamp, 4); s.dot(52, 17.4, lamp, 4); s.dot(53, 19.4, lamp, 4);
  K.rim(s, [coat, sleeveD], 24, 52, 33, 42, '#c8c088'); K.rim(s, [skin], 13, 22, 32, 38, '#f0e8b0');
  f.dab(s, 33, 16.4, 1.5, 1.4, '#3a5058'); f.dab(s, 33.3, 16.5, .9, .9, '#d8f8ff'); f.dab(s, 33, 16.2, .42, .42, '#ffffff'); s.line(31.6, 14.4, 34.4, 14.4, hat, 0);
  for (const [x, y] of [[23, 15], [39, 14]]) s.fix(x, y + 1, '#7ac8d8');
  return s; };
/* ================= The Cairn Warden: a golem of cairn stones (docs/anatomy/humanoids.md) =================
   A true profile facing right on the front's courses: the same flat stones seen from the side, a little under two-thirds
   as deep as they are wide; the columnar legs one behind the other on broad flat feet, the hip pivot at 0.45 of its
   height; the near arm hanging at its side from the shoulder pivot with the fist at the knee, the far fist just showing
   ahead of it; the grave-stone in the chest seen edge-on standing proud of the front; the capstone's brow slit and its
   eye on the leading edge; the balanced stones on top */
PROFILES.cairnwarden = () => { const s = pane(), st = s.mat('#8a8f98'), stD = s.mat('#6a6f7a'), stL = s.mat('#a8aeb8'), slab = s.mat('#9a9688', { warm: '#fff4d8' }), moss = s.mat('#6a9a58'), lich = s.mat('#c8c070'),
    dark = K.steps(s, ['#0a0c10', '#12161c', '#1a1e26', '#1a1e26', '#1a1e26']), piv = s.mat('#7a7f8a'), stW = s.mat('#968c82'), stF = s.mat('#5e626c'), S = []; let n = 20;
  const stone = (cx, cy, rx, ry, m, p) => { K.slabStone(s, cx, cy, rx, ry, m, p, ++n); S.push([cx, cy, rx, ry, m]); };
  /* the far arm's fist, just ahead of the near one, and the far leg a little behind */
  stone(28.4, 47.4, 4.2, 3.6, stF); s.ell(27, 36.4, 3.2, 2.6, stF);
  stone(27.6, 58.6, 7.4, 2.8, stF); stone(27, 52, 5.4, 4.4, stF); s.ell(27, 47, 3.2, 2.6, stF); stone(27, 41.6, 5.6, 4.4, stF);
  /* the near leg under the hip */
  stone(32.4, 58.6, 8, 2.8, st); stone(31.6, 52, 5.6, 4.4, stD); s.ell(31.6, 47, 3.4, 2.6, piv); stone(31.6, 41.6, 5.8, 4.4, st); s.ell(31.6, 36.4, 3.4, 2.6, piv);
  /* the body's courses, smaller toward the top */
  stone(31, 33.4, 11, 3.6, stD); stone(31, 27.4, 12, 4, stW); stone(30.6, 21, 10.6, 3.6, stL);
  /* the grave-stone set in the chest, standing proud of the front edge */
  s.ell(40.6, 21.6, 2.4, 3, slab); s.rect(38.2, 21.6, 4.8, 9.6, slab); s.edges(slab); s.ell(40.6, 21.6, 2.4, 3, slab); s.line(42.2, 22, 42.2, 30.6, slab, 1);
  /* the near arm: shoulder pivot, upper arm and forearm on end, elbow pivot, the fist at the knee */
  s.ell(30, 22.4, 4.2, 3.8, piv); stone(31, 29.4, 3.8, 5, stD); s.ell(32.4, 35.6, 3, 2.4, piv); stone(34, 40.4, 3.6, 4.4, st); stone(35.8, 47.2, 4.8, 3.6, stD);
  /* the neck stone, the capstone head, the balanced stones on top */
  s.ell(31, 17.6, 3.4, 2, piv); stone(32, 13.6, 7.4, 3.8, stL); s.poly([[33.4, 13.2], [39.6, 12.8], [39.6, 14.8], [33.4, 15]], dark, { flat: 2 });
  stone(31.4, 8, 5.4, 1.8, stW); stone(32.2, 4.8, 3.8, 1.5, stD); stone(31.6, 2.2, 2.4, 1.1, stL);
  /* moss in the joints and lichen */
  s.ell(28, 19.6, 3.6, 1.4, moss); s.ell(30, 6.4, 3, 1, moss); s.ell(34.6, 44.6, 2.4, 1, moss); s.ell(26, 30.6, 3, 1, moss);
  for (const [x, y] of [[24, 25], [36, 33], [29, 51], [34, 46], [35, 12]]) s.dot(x, y, lich, 3);
  s.line(22, 26, 24, 30, stD, 1); s.line(28, 52, 31, 54, st, 1);
  const f = F(); f.cast(s, [st, stD, stL, piv, stW], 31, 17.4, 9, 1); f.cast(s, [st, stD, piv, stF], 31, 37.6, 10, 1); f.vol(s, slab, 40, 25, 3, 8, { lift: .05 });
  for (const [x, y, rx, ry, m] of S) f.vol(s, m, x, y, rx + .6, ry + .6, { max: 3 });
  f.bounce(s, [st, stD, stL, slab, piv, stW]);
  s.outline();
  f.dab(s, 38.4, 13.9, 1.4, .8, '#3ab0c8'); f.dab(s, 38.6, 13.7, .9, .5, '#d8ffff'); f.dab(s, 38.2, 13.6, .4, .34, '#ffffff');
  return s; };
/* ================= The Drowned Bellringer: a robed spirit with the chapel bell that sank with him =================
   A true profile facing right: the hood over a skull opening to the front, a body under the robe about 0.6 as deep as
   the shoulders are wide; the near (right) arm up on the rope's woollen grip ahead of his brow, the shoulder lifted with
   it; the far arm carrying the bell by its canon a little ahead of the hip; a bell is round, so its outline is the
   front's: canon, crown, waist, flared lip, the clapper inside */
PROFILES.bellringer = () => { const s = pane(), M = K.bellMats(s), { robe, robeD, bone, rope, sally, hood, sleeve } = M, sleeveD = s.mat('#36504a');
  /* the far arm and the bell, behind the robe's front */
  tube(s, [[31, 22], [36, 29], [43.4, 34.6]], 3.2, 2.4, sleeveD); s.ell(44.4, 35.6, 2.1, 2.1, bone); K.bellAt(s, 46, 36.4, M);
  /* the robe: the back hangs straight from the hood, the front over the chest and belly, a wet ragged hem */
  s.poly([[24, 18], [29, 19.6], [35, 21], [38.6, 26], [39, 34], [43, 58], [16, 58], [19, 34], [21, 22]], robe); K.cyl(s, robe);
  for (const x of [16, 21.4, 27, 32.6, 38]) K.tri(s, x, 57, x + 2.5, 62, x + 5, 57, robeD);
  s.line(24, 36, 22, 56, robeD, 1); s.line(34, 36, 37, 56, robeD, 1); s.poly([[19.2, 33], [39, 33], [39.2, 35], [19, 35]], rope, { flat: 2 }); s.ell(38.6, 34, 1.4, 1.6, rope);
  /* the rope from above, the sally in his hand, the tail hanging ahead of him */
  for (let y = 0; y <= 36; y++) { const x = y < 12 ? 39.4 : 39.4 + Math.round(Math.sin((y - 12) / 4) * 1.2); s.dot(x, y, rope, y % 3 ? 2 : 3); s.dot(x + 1, y, rope, y % 3 === 1 ? 1 : 2); }
  for (let y = 3; y < 11; y++) s.rect(38.4, y, 3.4, 1, sally, { flat: y % 2 ? 2 : 3 }); s.ell(40.2, 37, 1.6, 1.4, rope);
  /* the hood over the skull, its opening to the front */
  s.ell(30, 13, 7.6, 8.8, robe); s.poly([[23.6, 9], [25.4, 1], [31, 5.4]], robe); s.ell(34.6, 15, 3.4, 6, hood, { flat: 2 }); s.ell(35.2, 15.4, 2.2, 4, s.mat('#3a4a44'), { flat: 1 });
  /* the near arm up on the sally: the sleeve from the lifted shoulder, the elbow forward, the bony hand round the grip */
  tube(s, [[27.6, 19.6], [29.6, 13], [31.4, 8]], 3.6, 3, sleeve); tube(s, [[31.4, 8], [35, 5.4], [38, 5]], 2.8, 2.4, sleeve); s.edges(sleeve); s.ell(39.4, 5.2, 2.4, 2.2, bone);
  const f = F(); f.vol(s, robe, 28, 38, 12, 22, { max: 3 }); f.vol(s, robe, 29.4, 12, 7.8, 9, { pad: 1 }); f.cast(s, robe, 30, 22.4, 6, 1); f.vol(s, M.brass, 45, 46, 8, 10, { lift: .05 });
  f.bounce(s, [robe, robeD, M.brass, bone, sleeve]);
  s.outline();
  for (const [x0, y0, x1, y1] of [[23, 10, 22, 19], [24.4, 12, 23.6, 22], [33, 20.6, 32.6, 26], [26, 8, 25, 14]]) f.ink(s, x0, y0, x1, y1, '#3a8a5a', .55);
  f.dab(s, 35.8, 14.4, 1.2, 1.1, '#3ac8a0'); f.dab(s, 35.7, 14.2, .75, .6, '#e0fff4'); f.dab(s, 35.4, 14, .34, .3, '#ffffff');
  s.dot(36.6, 17, bone, 2); for (const x of [35.6, 36.8]) s.dot(x, 19, bone, 2);
  for (const [x, y] of [[18, 62], [29, 63], [41, 62], [55, 57], [50, 59]]) s.fix(x, y, '#7ac8d8');
  return s; };
/* ================= Gallowmoth: a death's-head hawkmoth with an emperor moth's eye-spots (docs/anatomy/birds-reptiles.md) =================
   A true profile facing right, hovering: the torpedo body tilted head-up, body length about half the span; the long
   narrow forewings stood up over the back on the upstroke (the far pair just showing past the near), the small
   hindwings behind; the furry thorax with the skull mark on its back, the banded tapering abdomen, a big compound eye,
   short stout antennae; six legs from the thorax hanging toward the ground */
PROFILES.gallowmoth = () => { const s = pane(), wing = s.mat('#d8d0e8', { warm: '#fffaf0' }), wingD = s.mat('#9a8ab8'), hind = s.mat('#b8a8d0'), body = s.mat('#6a5a7a'), fuzz = s.mat('#b8a8c8'),
    spot = s.mat('#e8a03a', { warm: '#fff0c0' }), dot = K.steps(s, ['#1a0e1a', '#1a0e1a', '#2a1a2a', '#2a1a2a', '#ffffff']), eyeM = s.mat('#4a2a6a', { warm: '#d8b0ff' }), skull = s.mat('#e8e0d0'), far = s.mat('#8a7aa6');
  /* the far wings, a little ahead of the near pair */
  s.poly([[41, 24], [39, 12], [36, 4], [32, 1.4], [30, 3.6], [32, 13], [36, 24]], far); s.poly([[37, 28], [28, 24], [20, 25], [18, 29], [24, 33], [34, 32]], far);
  /* the near hindwing, then the near forewing with its dark margin, stood up over the back */
  s.poly([[36, 29], [26, 27], [15, 30], [11, 36], [15, 41], [24, 40], [33, 34]], hind);
  s.poly([[39, 25], [35, 13], [29, 4], [23, 0.6], [19.6, 2.6], [22, 11], [27, 21], [33, 29]], wingD);
  s.poly([[38.4, 25], [34.4, 14], [29, 5.6], [24, 2.6], [21.8, 4], [24, 11.6], [28.4, 21], [33, 28]], wing);
  for (let i = 0; i < 4; i++) s.ell(22.6 + i * 1.2, 4 + i * 4.4, 1.1, 1.1, wingD, { flat: 1 });
  K.cyl(s, wing, [[.5, 3], [2, 2]]);
  for (const [a, b] of [[24, 4], [23, 9], [26, 17], [29, 23]]) s.line(37, 25, a, b, wingD, 1);
  for (const [a, b] of [[13, 33], [15, 39], [22, 39]]) s.line(34, 31, a, b, wingD, 1);
  s.ell(28.6, 12, 4.4, 4.6, spot); s.ell(28.6, 12, 2.3, 2.4, dot); s.ell(19, 34, 2.6, 2.6, spot); s.ell(19, 34, 1.2, 1.2, dot);
  /* the banded abdomen tapering down and back from the thorax */
  tube(s, [[37, 31], [30, 38], [24, 44.6], [20.6, 47.4]], 4.6, 1.2, body);
  /* six legs from the thorax: the near three, the far three a shade back */
  for (const [x0, y0, x1, y1, x2, y2] of [[43, 30.6, 47, 36.4, 48.4, 44], [40.6, 33, 42, 41, 40.4, 50], [38, 33.6, 35, 42.4, 33.6, 53]]) { s.line(x0 - 1, y0, x1 - 2, y1, far, 1); s.line(x1 - 2, y1, x2 - 2, y2, far, 1); }
  for (const [x0, y0, x1, y1, x2, y2] of [[43, 30.6, 47, 36.4, 48.4, 44], [40.6, 33, 42, 41, 40.4, 50], [38, 33.6, 35, 42.4, 33.6, 53]]) { s.line(x0, y0, x1, y1, body, 1); s.line(x1, y1, x2, y2, body, 1); }
  /* the furry thorax with the skull on its back, the head, its eye, the short antennae */
  s.ell(39.6, 27.6, 6, 5.6, fuzz); s.ell(37.4, 25.4, 3, 2.6, skull);
  s.ell(46, 23, 3.8, 3.6, body); s.ell(47, 23, 2.6, 2.8, eyeM);
  K.limb(s, 46.6, 19.6, 50.4, 13, body, 2); K.limb(s, 50.4, 13, 52.4, 12.4, body, 1); for (let i = 0; i < 4; i++) s.line(48 + i * .9, 17.6 - i * 1.6, 49.4 + i * .9, 17.6 - i * 1.6, body, 1);
  const f = F(); f.vol(s, fuzz, 39, 27, 6, 5.6, { lift: .05 }); f.vol(s, body, 45.4, 22.4, 3.8, 3.6, { pad: 1 }); f.cast(s, fuzz, 42.6, 27, 2, 3);
  f.bounce(s, [wing, wingD, hind, body, fuzz, far]);
  s.outline();
  for (const [x, y, r] of [[33.4, 34.4, 2.8], [30.4, 37.6, 2.4], [27.4, 40.6, 1.9], [24.8, 43.2, 1.4]]) f.ink(s, x - r * .7, y - r * .7, x + r * .7, y + r * .7, '#3e3250', .5);
  s.dot(27.8, 11.2, dot, 4); s.dot(18.6, 33.4, dot, 4);
  s.dot(36.6, 25, dot, 2); s.dot(38.2, 25, dot, 2); s.dot(37.4, 26.6, dot, 2); s.dot(46.6, 22, eyeM, 4);
  for (const [x, y] of [[24, 62], [30, 58], [38, 62], [44, 59], [20, 57], [34, 63]]) s.fix(x, y, '#f0e8ff');
  return s; };
/* ================= The Ashen Matriarch: an old drake (docs/anatomy/birds-reptiles.md) =================
   A true profile facing right on the front's frame: body length about twice the shoulder height, the thick neck carried
   low so the head sits at shoulder height, heavy jowls, worn horns swept back along the neck; the wing's own root on the
   hump above and behind the shoulder, half raised: arm, elbow, wrist with its thumb claw and three fingers holding a
   scarred, torn membrane back to the flank (the far wing just showing behind); upright legs, the hind ones digitigrade
   with the hock clear, clawed feet; broken ash-grey spines down the back, the tail curled on the ground */
PROFILES.ashmatriarch = () => { const s = pane(), M = K.drakeMats(s), { sc, scD, ash, horn, hornD, belly, claw, tooth } = M, hd = s.mat('#8c3c3a', { warm: '#ffd8b0' });
  /* the far wing, behind and a little ahead */
  K.batWing(s, [39, 40], [31, 32], [41, 14], [[33, 3], [22, 7], [15, 20]], [24, 44], M, M.memD);
  /* the far legs and horn, a shade back */
  tube(s, [[40, 46], [39, 53], [41.6, 58.6]], 3, 2.4, scD); s.ell(44, 60, 3, 1.6, scD); tube(s, [[20, 45], [25, 52], [20, 56.4], [22, 60]], 3.4, 2.2, scD); s.ell(24.4, 60.4, 2.8, 1.4, scD);
  K.horn2(s, [[55, 37], [51, 34.4], [47, 32.4], [44.6, 29]], 3, hornD);
  /* the tail curled on the ground behind her */
  tube(s, [[12, 47.6], [6.4, 51], [3, 55.6], [.6, 59.6]], 3.6, 1.2, sc); for (const [x, y] of [[6, 50.4], [3, 54.6]]) K.tri(s, x - 1.4, y, x - 1.6, y - 2.8, x + .6, y - .6, ash);
  /* the body: the hump over the withers, the deep keeled chest, the belly plates */
  s.ell(27, 47, 17, 8, sc); s.ell(36, 42.6, 7, 4.6, sc); s.poly([[30, 52], [43, 50], [42, 54.6], [30, 55]], belly); for (const x of [32, 35, 38, 41]) s.line(x, 52, x, 54.6, sc, 2);
  for (const [x, y, h] of [[15, 41.4, 3], [19, 40, 4], [23, 39.4, 2], [27, 38.8, 4.4], [31, 38.4, 3]]) K.tri(s, x - 1.6, y + 1, x + .2, y - h, x + 1.8, y + 1, ash);
  /* the near legs: the hind leg's thigh, knee, hock and foot; the foreleg straight under the shoulder */
  s.ell(18, 47.4, 5, 5.4, sc); tube(s, [[18, 48], [22.4, 53.4], [17.6, 57], [19.2, 60.4]], 3.4, 2.2, sc); s.ell(22, 60.6, 3, 1.4, sc);
  s.ell(39, 46.4, 4.6, 5, sc); tube(s, [[39, 47], [37.6, 53.4], [39.4, 58.6]], 3.6, 2.8, sc); s.ell(42, 60, 3.4, 1.8, sc);
  for (const x of [20.6, 23, 25.4, 40.4, 42.8, 45.2]) s.dot(x, 61.6, claw, 2);
  /* the thick neck carried low, the head at shoulder height */
  tube(s, [[38, 43.6], [45, 41.6], [51, 41.4]], 6, 4.6, sc); for (const [x, y] of [[44, 46], [47.4, 45.4]]) s.line(x, y, x + 2.4, y, belly, 3);
  /* the head: brow, long snout, heavy jowl, the jaw with its old teeth */
  s.ell(54, 41.1, 5.9, 5.3, M.bone);
  s.ell(54, 40.6, 5, 4.4, hd); s.poly([[56, 37.6], [62.6, 40.4], [63.4, 43], [56, 44]], hd); s.ell(52.4, 44.4, 3.4, 3, hd); s.poly([[54, 44], [62, 44.4], [60.4, 46.8], [54.6, 47]], scD); s.edges(hd);
  for (const x of [56.6, 59.4]) { s.dot(x, 44.4, tooth, 3); s.dot(x, 45.2, tooth, 2); }
  /* the worn horn from the brow, swept back along the neck, the tip curling up */
  K.horn2(s, [[53, 37], [48.4, 35], [44.6, 33], [42, 29.6]], 4, horn); for (const [x, y] of [[48, 35], [45, 33.4]]) s.line(x, y, x + .6, y + 1.6, hornD, 1);
  /* the near wing, half raised from its root over the shoulder */
  K.batWing(s, [36, 40], [26, 33], [36, 14], [[25, 2.6], [12, 9], [5, 24]], [18, 44], M, M.mem, [[15, 12, 1], [12, 22, 1.2], [23, 8, .8]]);
  const f = F(); f.vol(s, hd, 55, 40.4, 6, 4.4, { pad: 1, lift: .08 }); f.cast(s, sc, 50, 46, 3, 1.4); f.vol(s, scD, 30, 58, 12, 5, { max: 2 }); f.vol(s, sc, 27, 46, 17, 8.4, { pad: .96 });
  f.vol(s, M.mem, 20, 20, 17, 22, { max: 3 }); f.bounce(s, [sc, scD, belly, M.mem, horn, hornD, hd]);
  s.outline();
  f.dab(s, 55.6, 39.8, 1.5, 1.1, '#3a1418'); f.dab(s, 55.7, 39.9, .95, .75, '#ffd24a'); f.dab(s, 56, 40, .3, .55, '#2a1008'); f.dab(s, 55.3, 39.6, .36, .32, '#ffffff'); s.line(53, 38.2, 57.6, 38.4, scD, 0); s.dot(62.4, 41.4, claw, 2);
  for (const [x, y] of [[62, 36], [60, 34], [63, 32], [58, 31]]) s.fix(x, y, '#8a8080');
  for (const [x, y] of [[8, 30], [3, 38], [36, 5], [26, 30], [2, 22], [45, 20]]) s.fix(x, y, '#c8c0c0');
  for (const [x, y] of [[10, 34], [40, 26], [1, 30], [24, 18]]) s.fix(x, y, '#ffb040');
  return s; };
/* ================= Hoarfang: a giant frost wolf on a dire wolf's heavier build (docs/anatomy/mammals.md) =================
   2.0 m to the top of the head, withers 1.7 m: head and body 1.5 x the withers, chest half their depth, the elbow at the
   chest floor, wrist and hock clear, the tail hanging to the hock; forearm and cannon thick for its weight */
PROFILES.hoarfang = () => { const s = pane(), fur = s.mat('#c8dce8', { cool: '#1a2848' }), furD = s.mat('#8aa4b8', { cool: '#1a2848' }), belly = s.mat('#dce8f0', { cool: '#1a2848' }), ice = s.mat('#8ad0f0', { warm: '#ffffff' }), nose = s.mat('#2a3a4a'),
    mouth = s.mat('#8a2a3a'), fang = s.mat('#ffffff'), ear = s.mat('#d8a0a8');
  /* far legs: the foreleg a step back, the hind leg a step forward */
  tube(s, [[45, 36], [41, 44]], 3.6, 3, furD); tube(s, [[41, 44], [41.6, 54], [43, 59]], 2.8, 2.4, furD); s.ell(44.4, 60.2, 3.4, 1.7, furD);
  s.ell(21, 37, 5.6, 6.6, furD); tube(s, [[23, 42], [26, 45], [17, 52]], 3.6, 2.6, furD); tube(s, [[17, 52], [18, 59]], 2.5, 2.3, furD); s.ell(20.4, 60.2, 3.4, 1.7, furD);
  /* the tail, bushy, hanging to the hock */
  s.poly([[8, 28.6], [10, 30.6], [7, 36], [5.4, 43], [4.6, 49], [2.6, 51.6], [.6, 48], [.6, 41], [2.4, 34], [5, 29.6]], furD);
  for (const [x, y] of [[1.4, 40], [1.2, 45]]) K.tri(s, x + 1.4, y - 2, x - 1.2, y + .4, x + 1.6, y + 1.6, furD);
  /* the body: a deep keeled chest, the loin tucked up, the croup a little under the withers */
  s.poly([[7, 31], [12, 27.5], [24, 27], [36, 25], [44, 23], [50, 26], [53, 33], [51, 41], [46, 45.5], [38, 44.5], [28, 41], [19, 41], [11, 40], [7, 36]], fur);
  s.ell(14, 34, 7.4, 7.6, fur); s.ell(46, 34, 7, 10, fur);
  /* near hind leg: the thigh (in its winter trousers) forward to the stifle, the shank back to the hock, the cannon near
     upright, the toes forward */
  s.ell(15, 37.6, 6.8, 7.6, fur); s.poly([[8, 38], [13, 45], [10, 48], [7, 44]], fur); tube(s, [[19, 41], [21, 44.6], [11, 52]], 3.8, 2.6, fur); tube(s, [[11, 52], [11.6, 58.6]], 2.5, 2.3, fur); s.ell(14, 60.2, 3.8, 1.8, fur);
  /* near foreleg: the upper arm back to the elbow at the chest floor, the forearm upright, a short sloped pastern */
  tube(s, [[51, 35], [47, 44]], 4.4, 3.4, fur); tube(s, [[47, 44], [47.6, 54]], 3.1, 2.7, fur); tube(s, [[47.6, 54], [49, 59]], 2.6, 2.4, fur); s.ell(50.6, 60.2, 3.8, 1.8, fur);
  /* the neck under a heavy ruff, the head carried low and forward */
  s.poly([[42, 23], [49, 20], [54, 20.6], [57, 26], [56, 33], [53, 40], [48, 38]], fur);
  for (const [x, y] of [[44, 24], [48, 21.5], [52, 21], [41, 27], [46, 27]]) K.tri(s, x - 3, y + 2, x - 1, y - 4, x + 3, y + 2, fur);
  for (const [x, y] of [[52, 38], [55, 35], [49, 40]]) K.tri(s, x - 2.4, y - 2, x + 2, y - 2, x - 1, y + 3.4, fur);
  /* the head: a broad skull with a raised crown, the muzzle half the head, the lips drawn back in a snarl */
  s.ell(52.6, 24, 4.8, 4.6, fur); s.poly([[54, 20.4], [57, 21.6], [62.6, 24.6], [63.8, 26.8], [62.6, 27.8], [55, 28.6]], fur); s.edges(fur);
  s.poly([[55.4, 28.2], [62.8, 27.6], [62, 29.6], [56, 30.4]], mouth, { flat: 1 }); s.poly([[53, 28.6], [61.4, 30.2], [60, 32], [53.6, 32]], fur);
  K.tri(s, 57.6, 27.8, 58.4, 30, 59.2, 27.8, fang, 4); K.tri(s, 61, 27.6, 61.6, 29.4, 62.2, 27.6, fang, 4); K.tri(s, 58.8, 30.4, 59.6, 28.6, 60.4, 30.4, fang, 3);
  /* ears laid back */
  s.poly([[50.6, 20.6], [44.6, 17.4], [48.6, 22.6]], furD); s.poly([[53, 20.2], [46.4, 15.8], [50, 22.4]], fur); s.poly([[51.8, 19.8], [48, 17.2], [50, 21.4]], ear);
  /* ice grown along the spine, from the withers to the croup */
  for (const [x, y, h] of [[13, 28, 4], [18, 27.6, 5.6], [23, 27.2, 7], [28, 26.6, 5.6], [33, 26, 6.6], [38, 25, 4.6]]) K.tri(s, x - 2, y + 1, x + .6, y - h, x + 2.4, y + 1, ice);
  const f = F(); f.vol(s, fur, 30, 32, 21, 12); f.vol(s, fur, 46, 34, 7, 10, { lift: .06 }); f.vol(s, fur, 15, 37, 7, 8, { lift: .04 }); f.vol(s, fur, 55, 24, 6.4, 4.6, { lift: .1, pad: 1 });
  f.cast(s, fur, 30, 44, 12, 2.4); f.cast(s, fur, 53, 31, 4, 1.2); f.vol(s, furD, 30, 50, 16, 12, { max: 2 }); 
  f.bounce(s, [fur, furD, belly]);
  s.outline();
  /* fur in clumps over the shoulder, the flank and the thigh */
  s.dot(63, 25, nose, 2); s.dot(62.4, 25, nose, 4);
  f.dab(s, 56.4, 23, 1.5, 1.2, '#5a6a80'); f.dab(s, 56.5, 23.1, .95, .85, '#ffd24a'); f.dab(s, 56.8, 23.3, .36, .52, '#2a1a08'); f.dab(s, 56.1, 22.7, .36, .36, '#ffffff'); f.ink(s, 54, 21, 58.4, 22, '#2a3a4a', .5);
  f.ink(s, 57, 25.8, 60.6, 26.2, '#8aa4b8', .35);
  for (const [x, y] of [[61, 36], [63, 37], [59, 38]]) s.fix(x, y, '#d8f0ff');
  return s; };
/* ================= The Stormcrown Ram: a mountain ram on an argali's frame (docs/anatomy/hoofed.md) =================
   Withers H 2.1 m (36 px), the head top 2.6 m: trunk 1.15 H, chest 0.45 H deep with the elbow at its floor, carpus
   0.3 H, hock 0.4 H, a thick neck at 35 degrees, the head 0.35 H with a Roman nose; a short wild coat (no fleece), a pale
   ruff and rump; cloven hooves with dewclaws; the horn leaves the skull above and behind the eye, goes back, down round
   the ear and forward past the cheek in more than one turn, with lightning running along its spiral */
const ramMats = s => ({ coat: s.mat('#b4a88e', { cool: '#2a2440', warm: '#fff0d0' }), coatD: s.mat('#8a7e68', { cool: '#2a2440' }), pale: s.mat('#ece4cc', { cool: '#3a3a5a' }), leg: s.mat('#d8ceb4', { cool: '#3a3a5a' }),
  hoof: s.mat('#2a241e'), horn: s.mat('#c8a04a', { warm: '#fff4c0' }), hornD: s.mat('#8a6a2a'), bolt: s.mat('#8adcff', { warm: '#ffffff' }) });
const zig = (s, pts, m, w = 1) => { for (let i = 1; i < pts.length; i++) s.thick(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], m, w); };
PROFILES.stormram = () => { const s = pane(), { coat, coatD, pale, leg, hoof, horn, hornD, bolt } = ramMats(s);
  const hoofAt = (x, m) => { s.poly([[x - 2.2, 61], [x - 1.4, 58.8], [x + 1.6, 58.8], [x + 2.6, 61]], m); s.line(x + .4, 59.4, x + .6, 60.6, m, 0); };
  /* far legs: the foreleg back, the hind leg forward */
  tube(s, [[41, 36], [38, 42]], 3, 2.4, coatD); tube(s, [[38, 42], [38, 50], [38.2, 57], [39.4, 59.4]], 1.9, 1.4, coatD); hoofAt(39.8, hoof);
  tube(s, [[16, 33], [20, 41], [13.6, 47.4], [14, 57], [15.4, 59.4]], 3.4, 1.4, coatD); hoofAt(15.8, hoof);
  /* the body: a level back over a deep chest, the loin tucked, the croup rounded down to a short tail */
  s.poly([[5, 32], [8, 27], [20, 25.6], [32, 25.2], [39, 23.6], [45, 25], [48, 32], [47, 37], [43.6, 41.4], [34, 42], [24, 41.2], [17, 40.4], [10, 39], [5.4, 36]], coat);
  s.ell(11, 33, 6.4, 6.6, coat); s.ell(42, 32, 6, 8.4, coat);
  s.poly([[22, 41.6], [34, 42.2], [42, 41.6], [34, 42.8], [24, 42.4]], pale); s.ell(6.6, 32.6, 2.8, 4.6, pale); s.ell(4.8, 30.6, 1.2, 2.4, coatD);
  /* near hind leg: thigh forward to the stifle at the belly line, gaskin back to the hock, the cannon upright */
  s.ell(12, 35, 5.6, 6.8, coat); tube(s, [[13, 36], [16, 41]], 4.2, 3, coat); tube(s, [[16, 41], [8.6, 47.4]], 2.8, 1.8, coat);
  tube(s, [[8.6, 47.4], [8.8, 57], [10.2, 59.4]], 1.6, 1.4, leg); s.dot(8, 57.6, hoof, 2); hoofAt(10.6, hoof);
  /* near foreleg: the upper arm back to the elbow at the chest floor, forearm upright to the carpus, the cannon */
  tube(s, [[46, 33], [42, 41]], 3.6, 2.6, coat); tube(s, [[42, 41], [42, 50]], 2.2, 1.8, coat); s.ell(42, 50, 1.9, 1.5, leg);
  tube(s, [[42, 50], [42.2, 57], [43.6, 59.4]], 1.5, 1.35, leg); s.dot(41.4, 57.6, hoof, 2); hoofAt(44, hoof);
  /* the neck, thick and rising from the front of the chest at 35 degrees, a pale ruff along the throat */
  s.poly([[39, 24], [45, 20], [50.6, 17.4], [54, 20.6], [52, 27], [48, 35], [44, 39], [41.6, 33]], coat);
  s.poly([[45, 37.6], [49, 31], [52.4, 25], [53, 28], [49.6, 34], [46.6, 39]], pale);
  /* the head: a broad brow, the Roman nose down to a pale muzzle */
  s.ell(53, 19.4, 4.4, 4, coat); s.poly([[51.6, 15.8], [56, 16.4], [60.6, 20.6], [63.4, 24.6], [62.8, 27.4], [59.4, 27.6], [55, 24.6], [50.4, 21.6]], coat); s.edges(coat);
  s.ell(61, 25.6, 2.6, 2.2, pale); s.poly([[55, 24.4], [60, 27.6], [58, 28.2], [54, 25.6]], pale);
  /* the ear, small and level, below and behind the horn's root */
  s.poly([[50.4, 21], [46, 22.6], [50, 23]], coatD);
  /* the far horn's root over the brow, then the near horn: back, down round the ear, forward past the cheek, the tip out */
  K.horn2(s, [[53.6, 15.6], [52, 13.6], [50, 13]], 3.4, hornD);
  K.horn2(s, [[53.2, 16.6], [50.6, 13.4], [46.8, 13], [43.6, 15.4], [42.2, 19.4], [43, 23.6], [45.8, 26.6], [49.6, 27.4], [52.6, 25.8], [54.4, 23.4], [56.2, 22.6]], 9, horn);
  for (const [x0, y0, x1, y1] of [[50.2, 11.6, 50.6, 14.6], [47, 11.4, 47.2, 14.4], [43.6, 13.6, 45.2, 15.8], [41, 18.6, 43.4, 19.4], [41.6, 23.6, 43.6, 22.8], [44.8, 27, 46, 25.4], [49, 28.4, 49.2, 26.8], [52.4, 26.8, 51.8, 25.6]]) s.line(x0, y0, x1, y1, hornD, 2);
  const f = F(); f.vol(s, coat, 26, 32, 22, 11); f.vol(s, coat, 42, 32, 6, 8.4, { lift: .06 }); f.vol(s, coat, 12, 35, 6, 7, { lift: .04 }); f.vol(s, coat, 56, 21, 7, 6, { lift: .1, pad: 1 });
  f.vol(s, horn, 47.6, 20.6, 7, 8, { lift: .12, pad: 1.1 }); f.cast(s, coat, 47, 30, 3, 2.4); f.cast(s, coat, 19.6, 37, 2, 4.4); f.cast(s, [coat, pale], 30, 43, 12, 1.4); f.vol(s, coatD, 28, 46, 16, 14, { max: 2 });
  f.bounce(s, [coat, coatD, pale, leg, horn]);
  s.outline();
  /* lightning running along the spiral and leaping off the tip */
  zig(s, [[50.6, 10.2], [48.6, 11.4], [46.4, 9.8], [44, 12], [41.6, 11.8], [40.6, 15.4], [38.8, 17.2]], bolt); zig(s, [[39.6, 21], [38.6, 24], [40.4, 25.4], [40.6, 28.4], [43.4, 28.6], [45.6, 31]], bolt); zig(s, [[57.4, 22], [59.6, 19.6], [58.4, 18.6], [61, 15.4]], bolt);
  zig(s, [[47, 11], [48.6, 8], [47.2, 7.2], [49, 4.6]], bolt);
  for (const [x, y] of [[61, 15.4], [49, 4.6]]) s.fix(x, y, '#ffffff'); for (const [x, y] of [[39.4, 24], [52.6, 31], [62.4, 18], [45, 6.4], [51, 7]]) s.fix(x, y, '#c8f0ff');
  f.dab(s, 55.8, 19.8, 1.4, 1, '#3a2a1e'); f.dab(s, 55.9, 19.9, .95, .7, '#ffe060'); f.dab(s, 56, 20, .7, .28, '#2a1a08'); f.dab(s, 55.4, 19.6, .32, .28, '#ffffff');
  s.dot(62.6, 24.6, hoof, 2); s.line(59.6, 27, 62.4, 26.6, hoof, 1);
  return s; };

/* ================= Cloudbreaker: a whale of the cloud sea on a humpback's plan (docs/anatomy/birds-reptiles.md) =================
   3.8 m deep in the body, 16 m long: long and low in the box. The head about 30% of the length with a long jaw line
   curving up to the eye at its corner, the mouth a little open on baleen; throat pleats under the chin; flippers a third
   of the length, rooted low behind the head, knobbled on the leading edge; a small fin on a hump two-thirds back; the
   tail stock narrowing to horizontal flukes, seen edge-on from the side; two blowholes behind the head */
PROFILES.cloudbreaker = () => { const s = pane(), back = s.mat('#4a6ea8', { warm: '#e8f4ff' }), belly = s.mat('#d8e4f4'), fin = s.mat('#3a5484'), flip = s.mat('#c8d8ee', { cool: '#2a3a6a' }), cloud = s.mat('#eef2fa', { cool: '#3a4a7a' }), cloudD = s.mat('#b8c4dc', { cool: '#3a4a7a' }),
    mouth = K.steps(s, ['#140810', '#1e0c18', '#2a1222', '#2a1222', '#2a1222']), spot = s.mat('#9ac8ff', { warm: '#ffffff' });
  /* the cloud sea behind it */
  for (const [x, y, rx, ry, m] of [[3, 59.4, 3.4, 1.8, 1], [7.6, 58.4, 3.6, 2.6, 0], [12.4, 59.6, 3, 1.6, 1], [16, 60, 2.6, 1.2, 0], [53, 60.2, 2.6, 1.2, 1], [57.4, 59.2, 3.4, 2.2, 0], [62, 60, 2.4, 1.4, 1]]) s.ell(x, y, rx, ry, m ? cloudD : cloud);
  /* the far flipper, behind the body */
  s.poly([[42, 56.4], [34, 58.4], [27, 60], [29, 60.6], [37, 59.4], [44, 57.8]], fin);
  /* the flukes, edge-on: a thin blade behind the narrowing tail stock, lifted a little */
  s.poly([[9, 50.4], [4, 48.8], [.6, 47.6], [1.4, 49.4], [5, 51], [9, 52]], fin); s.edges(fin);
  /* the body: the head's flat rostrum, the back rising to a hump, the tail stock narrowing; the pale throat and belly */
  s.poly([[63.4, 51.8], [57, 49.2], [50, 47], [42, 45.8], [32, 45.8], [24, 46.4], [16, 48.4], [9, 50.4], [9, 52], [16, 54.8], [26, 58], [36, 59.2], [46, 59], [54, 57.4], [60, 55.6], [63, 54]], back);
  s.poly([[62.6, 54.2], [56, 56.6], [48, 58.6], [38, 59.4], [28, 58.6], [20, 56.4], [26, 58.4], [36, 59.6], [46, 59.4], [54, 57.8], [60, 55.8]], belly);
  /* the mouth a little open on the baleen, the jaw line curving up to the eye */
  s.poly([[63.4, 52.6], [58, 52.4], [52, 52.6], [48.6, 52], [52, 53.4], [58, 53.8], [63, 53.6]], mouth, { flat: 2 });
  /* the small fin on its hump, two-thirds back */
  s.poly([[19, 46.8], [21.6, 44.4], [23.4, 43.6], [24, 44.4], [24.6, 46.4]], fin);
  /* the near flipper: long, rooted low behind the head, lying back along the belly, knobbled on its leading edge */
  s.poly([[45.6, 55.4], [43, 58.2], [36, 60.2], [28, 61.4], [26, 61], [30, 59.4], [38, 57], [43.4, 54.4]], flip);
  for (const x of [32, 36, 40]) s.ell(x, 59.8 - (x - 30) * .22, .8, .7, flip);
  const f = F(); f.vol(s, back, 36, 50, 26, 9, { pad: 1.2 }); f.vol(s, back, 54, 50.6, 9, 5, { lift: .08, pad: 1 }); f.vol(s, belly, 40, 58, 18, 4, { max: 3 }); f.vol(s, flip, 37, 58, 9, 3, { lift: .1 });
  f.cast(s, belly, 42, 57, 4, 1.6); f.bounce(s, [back, belly, fin, flip, cloud, cloudD]);
  s.outline();
  /* throat pleats from the chin back to the navel, knobs on the rostrum and the jaw, the blowholes, pale spots */
  for (let x = 51; x <= 62.4; x += .7) f.ink(s, x, 52.5, x - .3, 53.3 - (x < 53 ? .3 : 0), (x * 10) % 14 < 7 ? '#c8bca0' : '#9a8e74', .16);
  for (let i = 0; i < 6; i++) f.ink(s, 61 - i * 1.4, 55 + i * .5, 46 - i * 2, 58.2 + i * .2, '#a8b8d4', .25);
  for (const [x, y] of [[61, 51], [58.4, 50], [55.8, 49], [61.4, 54.6], [58.6, 55.6]]) f.dab(s, x, y, .45, .4, '#8aa8d8');
  f.ink(s, 46.4, 46.4, 47.8, 46.6, '#1a2848', .35); f.ink(s, 46.4, 47.2, 47.8, 47.2, '#1a2848', .3);
  for (const [x, y] of [[30, 49], [36, 48.4], [22, 50.4], [40, 50.6], [27, 52.6]]) s.dot(x, y, spot, 3);
  f.dab(s, 48.4, 51.6, 1.2, 1, '#2a3e64'); f.gaze(s, 48.4, 51.7, { rx: .75, ry: .8, col: '#0c1424', light: '#ffffff' });
  for (const [x, y] of [[4, 44], [10, 46], [60, 46]]) s.fix(x, y, '#c8d4ec');
  return s; };

/* ================= The Rookmother: a giant rook (docs/anatomy/birds-reptiles.md) =================
   The body an egg tipped up 35 degrees, about twice as long as deep; the head 22% of the body with a peaked crown; the
   bill long, straight and slender, grey-white, with the bare pale skin round its base; shaggy thighs ("baggy
   trousers"); black legs, a quarter of the height, under the middle of the body, three toes forward and one back; the
   folded wing a flat Z on the flank, its wrist at the breast and the primaries over the rump to the tail's tip; a
   rounded tail. An ear of the fields' wheat in her bill */
const rookMats = s => ({ fea: K.steps(s, ['#0c0b16', '#1d1c2c', '#30303f', '#4c5070', '#7f8ab6']), feaD: K.steps(s, ['#09080f', '#15141f', '#23232f', '#393c58', '#5c6890']),
  sheen: K.steps(s, ['#0c0b16', '#2a2a40', '#40445e', '#5c6a98', '#a0b0e0']), beak: s.mat('#b4b8bc', { warm: '#ffffff' }), face: s.mat('#d8d4cc'), leg: K.steps(s, ['#060608', '#0e0e12', '#1a1a20', '#2c2c36', '#4a4a58']),
  wheat: s.mat('#d8b050', { warm: '#fff2c0' }) });
PROFILES.rookmother = () => { const s = pane(), { fea, feaD, sheen, beak, face, leg, wheat } = rookMats(s);
  /* the far leg, a step behind */
  K.limb(s, 28, 51, 27.4, 59, leg, 2); for (const [x, y] of [[31, 61], [24.6, 60.6]]) s.line(27.4, 59.4, x, y, leg, 1);
  /* the tail, rounded, down behind */
  s.poly([[19, 45], [12, 51], [5.4, 56.4], [3.6, 58.6], [5.4, 59.8], [8.6, 59], [16, 53.6], [23, 49]], feaD);
  for (const [x0, y0, x1, y1] of [[18, 48, 5, 58.6], [20, 49, 7.6, 59.4]]) s.line(x0, y0, x1, y1, fea, 3);
  /* the body: an egg tipped up, the breast deepest, the back down to the rump */
  s.poly([[42, 24.6], [36, 28], [28, 34], [21, 41], [17.6, 46], [20, 50.4], [27, 51.6], [34, 49.4], [40, 45], [44.4, 38.6], [46, 31]], fea);
  /* the baggy thigh feathers and the near leg: a black tarsus, three toes forward, one back */
  s.poly([[27, 45], [35, 45.4], [36, 51], [34.6, 54.4], [33, 53], [31.6, 55], [30, 53.4], [28.4, 54.6], [27, 51]], fea);
  K.limb(s, 32, 54, 32.6, 59.4, leg, 2); for (const [x, y] of [[37.6, 61.2], [36, 61.6], [27.6, 61]]) s.line(32.6, 59.6, x, y, leg, 1); for (const y of [55.4, 57.2]) s.dot(32.4, y, leg, 3);
  /* the folded wing on the flank: the wrist at the breast, the coverts, the long primaries over the rump to the tail tip */
  s.poly([[42, 28], [36, 30.4], [28, 36], [21, 43], [13, 50.4], [5, 57.4], [9.6, 56.6], [18, 51], [27, 46.6], [35, 42.6], [40.4, 37.4], [43, 32]], feaD);
  s.poly([[42, 28], [36, 30.4], [29, 35.4], [25.6, 39.6], [31, 40.6], [37, 38.6], [41.6, 34]], fea);
  for (let i = 0; i < 4; i++) s.line(30 - i * 1.6, 40.6 + i * .6, 7 + i * 1.4, 57.2 - i * .4, i % 2 ? fea : feaD, 1);
  /* the neck, feathered thick, and the head with its peaked crown */
  s.poly([[39, 27], [43, 21], [48, 19], [50, 27], [47, 33], [42, 34]], fea); s.ell(47.4, 22.4, 5, 4.6, fea); s.poly([[44.4, 18.6], [46.6, 16.6], [49.4, 18], [48, 19.6]], fea); s.ell(46, 20.6, 2.6, 1.6, sheen);
  /* the hackles at the throat */
  for (const [x, y] of [[46, 28], [44, 31], [42, 34]]) K.tri(s, x - 2, y - 2, x + 2, y - 2, x - .6, y + 3, fea);
  /* the bare pale skin at the bill's base and the long straight bill */
  s.poly([[50, 20], [53.4, 20.4], [54, 25.2], [49.4, 25.4], [49, 22.6]], face); s.poly([[52.4, 20.8], [57, 21.8], [61.6, 23.4], [62.6, 24.4], [61, 24.6], [56.4, 24.8], [52.6, 24.6]], beak); s.edges(beak); s.line(53.4, 22.9, 61.6, 23.9, beak, 1);
  /* the ear of wheat, held crosswise */
  s.line(54, 21.4, 57.6, 25.4, wheat, 2); s.line(57.6, 25.4, 59, 28, wheat, 2);
  for (let i = 0; i < 5; i++) { s.ell(59.4 + i * .3, 29 + i * 1.3, 1.2, .9, wheat); } for (const [x, y] of [[58.4, 30], [58.6, 33], [61.2, 31], [61.6, 34.4]]) s.line(x, y, x + (x < 60 ? -1.4 : 1.4), y + 2.4, wheat, 3);
  const f = F(); f.vol(s, fea, 33, 38, 13, 13, { pad: 1.2 }); f.vol(s, fea, 47.4, 22, 5.4, 5, { pad: 1, lift: .06 }); f.cast(s, fea, 44, 27.6, 4, 1.6); f.vol(s, feaD, 24, 44, 18, 14, { max: 3 });
  f.cast(s, fea, 31, 46, 5, 1.4); f.bounce(s, [fea, feaD, sheen, beak, face]);
  s.outline();
  /* feathers scalloped over the breast and the coverts */
  for (const [x, y] of [[40, 38], [43, 34], [37, 42], [38, 32], [33, 37], [30, 44]]) if (s.get(x, y) === fea) { s.dot(x, y, fea, 1); s.dot(x + 1, y - 1, fea, 3); }
  f.dab(s, 49.6, 21.4, 1.3, 1.2, '#30303f'); f.dab(s, 49.6, 21.5, .85, .8, '#c8302a'); f.dab(s, 49.8, 21.7, .4, .45, '#1a0606'); f.dab(s, 49.3, 21.1, .32, .32, '#ffffff'); f.ink(s, 46.8, 20, 50.6, 20.4, '#09080f', .45);
  f.ink(s, 55.4, 22, 56.4, 22.2, '#5a5e64', .25);
  return s; };

/* ================= The Brinemaw: a crab the size of a rowing boat (docs/anatomy/birds-reptiles.md) =================
   Seen from its side it is narrow: the carapace's edge, about 40% as deep as it is long, its pie-crust rim; eyes on
   short stalks in their sockets at the front edge; ten legs: the claws held in front of the face (the crusher near us,
   big and blunt, the cutter behind it, slimmer, black-tipped), four walking legs a side, the near ones over the far,
   each hinged in one plane; the mouthparts underneath between the claws; 1.6 m to the top of the shell */
const crabMats = s => ({ sh: s.mat('#c8643a', { warm: '#ffe4c0' }), dk: s.mat('#8a3a24'), legM: s.mat('#a84a2c', { warm: '#ffd8b0' }), pale: s.mat('#f0c8a0'), barn: s.mat('#e8e4d8'), weed: s.mat('#4a7a5a'),
  tip: K.steps(s, ['#080606', '#141010', '#221a18', '#3a302c', '#5a4a44']) });
PROFILES.brinemaw = () => { const s = pane(), { sh, dk, legM, pale, barn, weed, tip } = crabMats(s);
  /* a walking leg: from the shell's lower edge out to the knee, down to the ankle, the pointed dactyl to the ground */
  const legW = (pts, m, w) => { tube(s, pts.slice(0, 2), w, w * .9, m); s.ell(pts[1][0], pts[1][1], w * .8, w * .8, m); tube(s, pts.slice(1, 3), w * .7, w * .56, m); tube(s, pts.slice(2, 4), w * .5, .4, m); };
  /* the far legs and the far (cutter) claw, behind */
  for (const [bx, kx, ax, tx] of [[18, 13, 10, 7], [24, 20, 18.6, 17], [30, 28.6, 28.6, 29], [36, 37.4, 39.6, 42]]) legW([[bx + 1.4, 44], [kx + 1.4, 40.6], [ax + 1.6, 51], [tx + 1.4, 59.6]], dk, 1.8);
  tube(s, [[40, 42], [45, 38.6], [49, 36.4]], 2, 1.8, dk); s.ell(53, 35, 4.6, 2.8, dk); s.poly([[56, 34], [62, 33.4], [62.6, 34.6], [57, 36.4]], dk); s.poly([[55.6, 32.6], [61, 31.4], [62, 32.6], [56.6, 33.8]], dk);
  /* the carapace from the side: a low dome, deepest near the front, the rim's lobes along its edge, a flat underside */
  s.poly([[9, 44.6], [11, 39], [16, 35.4], [24, 33.2], [34, 33], [41, 34.6], [45, 37.6], [46, 42], [44, 45.6], [36, 46.6], [20, 46.6], [12, 46]], sh);
  for (let x = 14; x <= 42; x += 3.4) s.ell(x, 44.6 - (x > 38 ? (x - 38) * .7 : 0), 1.7, 1.2, sh);
  s.poly([[14, 46], [42, 46], [40, 47.4], [16, 47.4]], pale);
  /* the mouthparts underneath, at the front, between the claws */
  s.poly([[41, 45], [45.4, 44], [45, 47.4], [41.6, 47.6]], pale); s.line(43.4, 44.6, 43.4, 47.2, dk, 1);
  /* barnacles and weed picked up on the harbour steps */
  for (const [x, y] of [[20, 35.6], [30, 33.8]]) { K.tri(s, x - 1.8, y + 1.2, x, y - 1.8, x + 1.8, y + 1.2, barn); s.dot(x, y - .8, barn, 1); }
  s.line(25, 33.4, 23, 39, weed, 3); s.line(26, 33.4, 26, 37.6, weed, 2); s.line(36, 33.6, 38, 38, weed, 1);
  /* the eye on its short stalk, in its socket at the front edge */
  s.ell(44.6, 36.4, 1.6, 1.4, dk); tube(s, [[44.6, 36.4], [46.4, 34.6]], 1, .9, dk); s.ell(46.8, 34, 1.5, 1.5, K.steps(s, ['#080808', '#101010', '#1a1a1a', '#1a1a1a', '#ffffff']));
  /* the near walking legs, over the far */
  for (const [bx, kx, ax, tx] of [[16, 10, 6.6, 3.6], [22, 17, 15, 13.4], [28, 25.4, 25, 24.6], [34, 34.6, 36.6, 38.4]]) legW([[bx, 45.4], [kx, 42.4], [ax, 52.4], [tx, 60.8]], legM, 2.2);
  /* the crusher, held in front of the face: arm, wrist, the swollen palm, the fixed finger and the hinged one */
  tube(s, [[40, 44], [46, 42.4]], 2.8, 2.6, legM); s.ell(48.4, 41.4, 2.8, 2.6, sh); s.ell(54.6, 41, 5.6, 4.2, sh);
  s.poly([[58.4, 41.4], [63.4, 42], [63.6, 43.6], [58.6, 44.6]], sh); s.poly([[57.6, 37.4], [62.4, 37.6], [63.6, 39.2], [62.6, 40.2], [58.4, 40]], sh); s.edges(sh);
  for (const x of [59.6, 61.4]) { s.dot(x, 41.4, pale, 3); s.dot(x, 40.2, pale, 3); }
  s.poly([[62.2, 37.6], [63.6, 38.6], [63.6, 40], [62.4, 39.6]], tip); s.poly([[62.4, 42], [63.6, 42.2], [63.6, 43.6], [62.4, 43.4]], tip);
  const f = F(); f.vol(s, sh, 27, 38, 19, 9, { pad: 1 }); f.vol(s, sh, 54, 40.4, 6, 4.4, { lift: .1 }); f.cast(s, pale, 28, 47, 14, 1);
  f.bounce(s, [sh, dk, legM, pale]);
  s.outline();
  f.dab(s, 46.4, 33.6, .5, .5, '#ffffff');
  for (const [x, y] of [[50, 47], [52, 45], [8, 41]]) s.fix(x, y, '#a8e0f4');
  return s; };

/* ================= Slagmaw: a toad of half-cooled rock (docs/anatomy/humanoids.md, the common toad's plan) =================
   1.8 m high and 3.2 m long at rest: the body about twice as long as it is high, rising to a hump over the hips; a
   wide flat skull with the eye on top under a bony ridge and a gland behind it; the mouth line reaching back behind the
   eye; the forelimb short and upright under the front, its four fingers turned in; the hind limb folded flat in a Z
   (thigh forward, shank back, the long foot forward on the ground); crust plates over a molten body, lava in the seams */
const slagMats = s => ({ rock: s.mat('#4a3a3a', { warm: '#ffd0a0' }), rockD: s.mat('#2c2224'), rockL: s.mat('#5e4a48', { warm: '#ffd0a0' }), lava: s.mat('#f08a2a', { warm: '#fff2a0' }), hot: s.mat('#ffd060', { warm: '#ffffff' }),
  seam: K.steps(s, ['#3a1408', '#c8501a', '#f07a24', '#ffb040', '#ffe080']) });
/* crust plates over the molten body, each lit as a sphere, only where the body is: the seams are left glowing */
const crust = (s, under, pts, inset = 0) => { const n = Math.round(inset * (s.K || 1)), deep = (X, Y) => { for (let d = 1; d <= n; d++) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (s.gf(X + a, Y + b) !== under) return false; return true; };
  const hits = []; for (const [cx, cy, r, m] of pts) A.fineEach(s, Math.floor(cx - r), Math.floor(cy - r), Math.floor(cx + r) + 1, Math.floor(cy + r) + 1, (px, py, X, Y) => { const nx = (px - cx) / r, ny = (py - cy) / (r * .86); if (nx * nx + ny * ny <= 1 && s.gf(X, Y) === under && deep(X, Y)) hits.push([X, Y, m, A.sphere(nx * .8, ny * .8)]); });
  for (const [X, Y, m, l] of hits) s.sf(X, Y, m, l); };
/* a close crust of plates over everything molten inside the box, set by the hash, leaving thin glowing seams */
const crustAll = (s, under, mats, box, step = 4.2, r = 2.7, seed = 1, inset = 0) => { const h = A.POLISH.hash, pts = [];
  for (let y = box[1], j = 0; y < box[3]; y += step * .82, j++) for (let x = box[0] + (j % 2 ? step / 2 : 0); x < box[2]; x += step) { const a = h(Math.round(x * 7 + seed), Math.round(y * 11)), b = h(Math.round(y * 5 + seed), Math.round(x * 13));
    pts.push([x + (a - .5) * 1.4, y + (b - .5) * 1.2, r * (.9 + a * .25), mats[Math.floor(b * mats.length) % mats.length]]); }
  crust(s, under, pts, inset); };
A.MINI_CRUST = crustAll;
PROFILES.slagmaw = () => { const s = pane(), { rock, rockD, rockL, lava, hot, seam } = slagMats(s);
  /* the far forelimb, a step behind */
  tube(s, [[42, 50], [41, 55.4], [43, 59.6]], 3, 2.6, rockD); s.ell(44.4, 60.4, 3, 1.2, rockD);
  /* the body: the flat head, the back rising to the hump over the hips, the rump down to the ground, the low belly */
  s.poly([[63, 49], [60, 44.6], [55, 41], [48, 38.6], [40, 35], [30, 30], [22, 28.4], [14, 30], [7.6, 36], [4.4, 44], [5, 52], [10, 57.4], [20, 58.6], [34, 58.6], [46, 57.4], [54, 55], [60, 52.4]], seam);
  /* the eye dome on top of the skull and the gland behind it */
  s.ell(51, 37, 4.4, 3.6, seam); s.ell(43.4, 38, 5, 3.4, seam);
  crustAll(s, seam, [rock, rockL, rock], [3, 27, 64, 60], 5.2, 2.9, 3);
  /* the hind limb folded flat in a Z: thigh forward to the knee, the shank back to the heel, the long foot forward */
  tube(s, [[16, 44], [30, 50.4]], 5, 3.6, seam); tube(s, [[30, 50.4], [15, 56]], 3.4, 2.8, seam); s.poly([[13, 55], [22, 58.6], [33, 59.6], [37, 61.4], [30, 61.6], [14, 61.4]], seam);
  crustAll(s, seam, [rockL], [12, 42, 38, 62], 3.4, 2.1, 9, .7);
  for (const x of [31, 34, 36.6]) s.line(x, 60, x + 1.4, 61.6, rockD, 1);
  /* the near forelimb, short and upright under the front, the fingers turned in */
  tube(s, [[50, 48], [47.4, 55], [49, 59.4]], 3.6, 3, seam); crustAll(s, seam, [rockL], [44, 46, 54, 60], 3, 1.9, 5, .7); s.ell(50, 60.4, 3.4, 1.3, rock); for (const x of [51.6, 53.4]) s.line(x - 1.6, 60.6, x, 61.6, rock, 1);
  /* the mouth line, molten, from the snout back behind the eye */
  s.poly([[63.4, 48.4], [58, 49.4], [50, 49.6], [44, 48], [41.6, 46.6], [44, 50.4], [50, 51.6], [58, 51.2], [63, 49.8]], lava); s.poly([[60, 50.2], [50, 50.6], [45, 49.4], [50, 51], [58, 50.8]], hot, { flat: 3 });
  const f = F(); f.cast(s, [rock, rockL], 30, 62.4, 30, 4.4, 1); f.cast(s, [rock], 40, 30, 30, 3.4, 1); f.bounce(s, [rock, rockL, rockD]);
  s.outline();
  /* the molten eye with its level slit, under the ridge */
  s.ell(52, 36.4, 2.6, 2.2, hot); s.line(50.4, 36.4, 53.6, 36.4, rockD, 0); s.dot(51, 35.4, hot, 4); s.line(48.4, 33.6, 54, 34, rockD, 1);
  /* molten spit at the lip, a wisp of smoke from the hump */
  s.line(55, 51.6, 54.6, 55, lava, 3); s.dot(54.6, 56, hot, 3);
  for (const [x, y] of [[24, 25.6], [26, 23.6], [25, 21.4]]) s.fix(x, y, '#8a8088');
  return s; };

for (const [id, f] of Object.entries(PROFILES)) { const g = () => A.fineFinish(f()); g.hand = true; g.profile = true; A.BIG_VIEWS.side[id] = g; }
A.PROFILES_MINIBOSS = () => Object.keys(PROFILES);
})();
