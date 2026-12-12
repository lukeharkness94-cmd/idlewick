/* js/pixel_boss_profiles.js - the town and tower bosses' (A.BIG in js/pixel_bosses.js) side profiles (owner, 12 Dec 2026: "decide which looks best/most realistic and
   ensure the opposing view matches it like for like", then "Draw 28 profiles"). Each is a true profile facing right,
   drawn on the 64 x 64 source with the bosses' painter (A.BossPainter, A.FORM) and matching the boss's front drawing
   like for like: the same pose, height, proportions, features, held things, colours and detail. Registered in
   A.BIG_VIEWS.side, which the fight stage prefers (js/combat_motion.js fineFoeUrl); the stage mirrors it to face the
   hero. Pictures (cards, lists, the field guide) keep the front drawing. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.BIG_VIEWS) return;
const P = A.BossPainter, F = A.FORM, { tube, grain, glint } = A.bossKit;
const PROFILES = {};

/* ================= Old Tusk, the Boar King (owner, 12 Dec 2026: a four-legged giant wild boar, about 2.2 m to the top
   of the mane; docs/anatomy/hoofed.md oldtusk). The wild boar's skeleton: a front-heavy wedge, the withers raised by a
   bristle mane and a shield of hide over the shoulders, the back falling to a lower, narrow croup (0.87 H), the chest
   0.6 H deep with the elbow at its floor, short legs on four toes (two hooves, the dewclaws low behind), the foreleg's
   carpus at 0.2 H and the hind leg's stifle forward and hock back (0.3 H); the head a long wedge half the withers'
   height, carried low so the tusks lead, the snout ending in a flat disc, small eyes high on the skull, small erect
   ears. The upper tusks curl out and up, carved with notches (his lore: the dates of every failed fence); the old crown
   is a battered circlet caught on the near tusk. The tail hangs straight with a tassel. H = 30 (withers at row 29). */
PROFILES.oldtusk = () => { const s = new P(64, 64), hide = s.mat('#7e5e48', { cool: '#1a1030', warm: '#ffe0b0' }), far = s.mat('#54402f', { cool: '#1a1030' }), mane = s.mat('#33241e'), belly = s.mat('#94765c'),
    snout = s.mat('#9a6a5e'), tusk = s.mat('#f0e6d0'), hoof = s.mat('#2e221c'), sock = s.mat('#46342a'), gold = s.mat('#e8b440'), shield = s.mat('#5e4434', { cool: '#1a1030' });
  /* the far legs, a step into shadow: foreleg a pace back, hind leg a pace forward */
  tube(s, [[41.6, 45], [41.4, 52.6]], 2.7, 2.2, far); tube(s, [[41.4, 52.6], [42, 56.6]], 2, 1.7, far); s.poly([[40, 56.4], [43.6, 56.4], [45, 59.6], [40.2, 59.6]], hoof); s.ell(39.6, 58.2, .9, 1.3, hoof);
  tube(s, [[24, 43], [22.6, 47], [19.6, 51.4]], 3.2, 2.2, far); tube(s, [[19.6, 51.4], [20, 56.6]], 1.9, 1.7, far); s.poly([[18.6, 56.4], [21.8, 56.4], [23.2, 59.6], [18.6, 59.6]], hoof); s.ell(18, 58.2, .9, 1.3, hoof);
  /* the tail, hanging from the end of the croup, a tassel */
  tube(s, [[9.4, 34], [7, 38.6], [6.2, 43]], 1.1, .6, mane); s.ell(6.2, 44.6, 1.3, 2.2, mane);
  /* the trunk: a deep, laterally pressed wedge, high at the shoulder, the belly sagging with age */
  s.poly([[8.6, 37], [11, 33], [18, 31.4], [30, 30], [40, 27.4], [47, 28.6], [51, 35], [50, 42], [46.6, 47.6], [38, 48.6], [28, 49.2], [19, 47], [12.6, 45.4], [9, 41.6]], hide);
  s.ell(14.6, 39.6, 7.4, 7.6, hide); s.ell(41, 37, 10.6, 10.4, hide); s.ell(29, 43, 14, 6.4, hide);
  s.ell(29.6, 46.2, 11, 3.2, belly);
  /* the shield: a thick plate of hide and gristle over the shoulders, scarred */
  s.poly([[33, 29.4], [44, 27], [49.6, 33], [49.4, 41], [44, 44.6], [36.6, 41]], shield);
  /* the near legs: the foreleg from the point of the shoulder back to a high elbow, then a straight column to the carpus
     and the cannon; the hind leg's gaskin back from the stifle to the hock, the cannon upright below */
  tube(s, [[49, 39], [45.4, 46]], 3.8, 3.2, hide); tube(s, [[45.4, 45.6], [45.8, 52.8]], 3.1, 2.4, hide); tube(s, [[45.8, 52.4], [46.4, 56.6]], 2.1, 1.8, sock);
  s.poly([[44.6, 56.2], [48.4, 56.2], [50, 59.6], [44.6, 59.6]], hoof); s.ell(44, 58.2, .9, 1.3, hoof);
  tube(s, [[18.8, 44.6], [16.6, 48], [13.8, 51.2]], 3.4, 2.3, hide); tube(s, [[13.8, 51.2], [14.4, 56.6]], 2, 1.8, sock); s.ell(13, 50.8, 1.6, 1.4, hide);
  s.poly([[13, 56.2], [16.4, 56.2], [18, 59.6], [13, 59.6]], hoof); s.ell(12.4, 58.2, .9, 1.3, hoof);
  /* the bristle mane from the nape to the middle of the back, standing highest over the withers */
  s.poly([[48, 29.6], [44, 27.4], [38, 27.6], [30, 29.4], [22, 31], [18, 32.4], [24, 32.8], [32, 31.6], [40, 30.6], [46, 31.6]], mane);
  for (let i = 0; i < 17; i++) { const x = 48 - i * 1.75, top = x > 44 ? 27.4 + (x - 44) * .1 : x > 36 ? 27.2 : 27.4 + (36 - x) * .2, h = (x > 44 ? 3.4 : x > 33 ? 4.4 : 3.6 - (33 - x) * .16) + (i % 3 === 1 ? .9 : i % 3 === 2 ? -.5 : 0);
    s.poly([[x - 1.4, top + 1.8], [x - .8 - h * .45, top - h + 1], [x + 1, top + 1.4]], mane); }
  /* the head: a long wedge from the poll down to the snout disc, almost no neck; the jowl heavy under the cheek */
  s.poly([[45, 27.6], [49.4, 27.2], [55, 33.6], [61.6, 44.4], [62.4, 47.4], [60.4, 52.4], [56, 52.4], [50.4, 50], [46, 46.6], [44.2, 38]], hide);
  s.ell(49.6, 42.4, 5, 6.4, hide); s.ell(62, 48.6, 1.7, 3.2, snout);
  for (const [x, y] of [[46.6, 47.4], [48.6, 48.8], [50.8, 50]]) s.poly([[x - 1.4, y - 1], [x - .2, y + 2.4], [x + 1.2, y - .4]], mane);
  /* small erect ears at the back of the skull */
  s.poly([[46, 29.4], [46.6, 23.4], [50.4, 28.4]], shield); s.poly([[47.2, 28.8], [47.4, 25.4], [49.2, 28.2]], snout, { flat: 1 });
  /* the tusks: the lower one rising outside the lip; the upper one curling out and up toward the eye, notched */
  s.poly([[59.6, 51.4], [61.2, 46.8], [60.2, 51.8]], tusk);
  tube(s, [[57.4, 50.6], [56.4, 46.2], [54.4, 42.2], [52, 40.2]], 1.5, .55, tusk);
  /* the old crown, a battered circlet slid down the tusk */
  s.poly([[52.6, 44.6], [57.8, 43.4], [58.2, 45], [53, 46.2]], gold); for (const [x, y] of [[53.4, 44.4], [55.4, 43.9], [57.4, 43.4]]) s.poly([[x - .9, y + .3], [x - .2, y - 2], [x + .9, y - .2]], gold);
  /* hide texture: coarse bristle strokes running back along the body */
  grain(s, hide, (x, y, l) => (l >= 2 && (x * 3 + y * 7) % 11 === 0 ? l - 1 : null)); grain(s, shield, (x, y, l) => (l >= 2 && (x + y * 3) % 7 === 0 ? l - 1 : null));
  /* form: the shoulder and the ham as the two great masses, the head lit as a volume, the belly's shadow over the far
     legs, the shield's edge on the barrel; the reflected edge on the shadow side */
  F.vol(s, [hide, shield], 40.4, 36, 11.6, 11.4); F.vol(s, hide, 14.6, 39.4, 7.8, 8); F.vol(s, hide, 28, 41, 13, 7, { lift: -.05 }); F.vol(s, hide, 53.6, 39.6, 9.6, 12.4, { lift: .05 });
  F.vol(s, snout, 62, 48.2, 1.8, 3.2, { lift: .2 }); F.vol(s, belly, 29.6, 46, 11, 3.2, { max: 2 });
  F.cast(s, far, 30, 47.6, 16, 2.6); F.cast(s, hide, 37, 41.4, 3, 4); F.cast(s, hide, 50.4, 48.6, 4, 2.4); F.cast(s, hide, 45.4, 47.2, 2.2, 1.4);
  F.bounce(s, [hide, far, shield, belly, mane, snout, sock]);
  s.outline();
  /* the face: a small, high, angry eye with its red glow; nostrils in the disc; notches on the tusk; scars */
  F.dab(s, 53.4, 35.8, 1.7, 1.2, '#3a2018'); F.gaze(s, 53.6, 35.9, { rx: .95, ry: .8, col: '#ff5a2a', core: '#ffb060', light: '#fff2c0' }); F.ink(s, 51.4, 34, 55.6, 34.8, '#2a1a12', .45);
  for (const x of [47.4, 15.4, 42.6, 21]) F.ink(s, x, 57.4, x + .5, 59.4, '#120c0a', .2);
  F.dab(s, 62.6, 47.4, .45, .7, '#3a2018'); F.dab(s, 62.6, 50, .45, .7, '#3a2018'); F.ink(s, 54, 50.2, 61.4, 51.6, '#2a1a12', .35);
  for (const [x, y] of [[56.6, 47.6], [55.8, 45.6], [54.2, 42.6]]) F.ink(s, x - .5, y + .4, x + .6, y - .3, '#a89878', .22);
  F.ink(s, 38, 33.6, 42.4, 31.8, '#b89878', .25); F.ink(s, 40.4, 37, 44, 35.4, '#b89878', .25); F.dab(s, 55.4, 44.6, .55, .5, '#ff5a2a'); F.dab(s, 55.2, 44.4, .2, .2, '#fff2c0');
  return s; };
/* ================= Grubnash the Goblin Chief, in profile (docs/anatomy/humanoids.md grubnash, Part 1.4): the same
   heavy goblin as his front: the head half a head ahead of the shoulder, the trapezius rising behind it, the barrel
   chest nearly as deep as it is wide, the belly forward and low; the near (right) arm hanging in front of the thigh,
   the fist at the knee; the far (left) arm bent, the fist at the shoulder, the club cocked back over it; the legs
   columns with the knee shown, the left (far) leg taking his weight, the right a half step forward. */
PROFILES.grubnash = () => { const s = new P(64, 64), skin = s.mat('#6f9e4c'), far = s.mat('#5a8a3e'), dark = s.mat('#4a6e34'), belly = s.mat('#9ab86a'), kilt = s.mat('#7a4a2a'), belt = s.mat('#3a2618'),
    brace = s.mat('#8a94a2'), wood = s.mat('#6a4428'), foot = s.mat('#3a2a1e'), pelt = s.mat('#8a7460'), bone = s.mat('#e8dcc0'), ear = s.mat('#7cae54'),
    helm = s.mat('#8a94a2'), horn = s.mat('#efe2c4'), tooth = s.mat('#f4ecd8'), wrap = s.mat('#7a6a50');
  /* the club, cocked back over the shoulder in the far hand */
  tube(s, [[41.4, 29.4], [27.6, 7.6]], 1.35, 1.6, wood); s.poly([[29.4, 9.6], [22.6, 3.8], [22.4, -.4], [28.4, -.6], [32.6, 5.4], [31.6, 10.6]], wood); s.edges(wood);
  /* the far arm: the upper arm down and forward to the elbow, the forearm up to the fist on the haft */
  tube(s, [[30.6, 30], [36.2, 36]], 3.8, 3.2, far);
  /* the far leg, carrying him: thigh down and a little back, the knee over the foot */
  tube(s, [[28.4, 42.4], [27.8, 50.4]], 4.4, 3.9, far); tube(s, [[27.8, 50.4], [27, 56.8]], 3.8, 3.3, far); s.rect(23.6, 53, 7, 3.4, wrap); s.ell(29.4, 58.2, 5.4, 2.2, foot);
  /* the body: the barrel, the trapezius humped behind the head, the belly forward and low over the belt */
  s.ell(30.4, 35, 10.4, 9.6, skin); s.poly([[21, 31], [23, 24.6], [29, 19.6], [35, 21], [40.6, 27.6], [28, 30]], skin); s.ell(34.6, 39.4, 7.4, 5.8, belly);
  s.poly([[21, 42.6], [38.6, 42.6], [40.6, 48.6], [20, 48.6]], kilt); s.edges(kilt); for (let x = 23; x < 39; x += 4.4) s.line(x, 44, x - .4, 48.2, kilt, 1);
  s.rect(20.6, 40.4, 19.4, 3, belt); s.ell(39.6, 41.9, 1.2, 2.1, bone);
  /* the far forearm comes forward past the chest, the fist on the haft at the shoulder */
  tube(s, [[37, 35.6], [41.4, 30.4]], 3.3, 2.9, far); s.ell(41.8, 28.6, 3, 2.9, dark);
  /* the near leg, a half step forward, the knee a little bent */
  tube(s, [[31.6, 42.6], [33.6, 50.2]], 4.6, 4, skin); tube(s, [[33.6, 50.2], [33, 56.8]], 3.9, 3.4, skin); s.ell(34.4, 50, 2, 2, skin); s.rect(29.4, 53, 7.2, 3.4, wrap); s.ell(35.8, 58.2, 5.6, 2.2, foot);
  /* the pelt over the back and shoulders */
  s.poly([[19.6, 31.6], [21.8, 24.6], [28.4, 19.4], [33.6, 20.6], [34.4, 25.6], [31, 29.4], [26, 31], [22, 34]], pelt); s.edges(pelt);
  /* the near arm hanging in front of the thigh, the fist at the knee */
  s.ell(30.6, 31, 4.6, 4.6, skin); tube(s, [[30.8, 32], [32, 39.2]], 3.8, 3.3, skin); tube(s, [[32, 39.2], [34.6, 46]], 3.4, 3, skin); s.rect(30.4, 41.4, 6.6, 3.2, brace, { flat: 3 }); s.ell(35.4, 48.2, 3.1, 3, dark);
  /* the head, half a head ahead of the shoulder: the long ear swept back under the helm, the heavy jaw, the long nose */
  s.poly([[33, 14.6], [13, 9.4], [16.6, 13.4], [32, 20]], ear);
  s.ell(37.6, 17.4, 8.4, 8.2, skin); s.ell(40.4, 21.8, 6.4, 4.4, skin); s.poly([[43.6, 12.6], [53.2, 18.8], [51.6, 20.2], [44.4, 20.4]], skin);
  A.fineEach(s, 27, 4, 48, 13, (px, py, X, Y) => { const nx = (px - 37.4) / 9.6, ny = (py - 12.4) / 7.6; if (nx * nx + ny * ny <= 1 && py <= 12.4) s.sf(X, Y, helm, A.sphere(nx, ny)); });
  s.rect(27.6, 11.4, 19.6, 2, helm); s.poly([[38.6, 7], [37.6, -.6], [40, -.4], [41.6, 6]], horn); s.poly([[33.6, 8.6], [30.4, .2], [33, 0], [36.4, 6.6]], horn);
  s.poly([[44.4, 24], [45.4, 19.8], [46.4, 23.6]], tooth);
  /* form: the head's shadow on the chest and the trapezius, creases at the arm and the belt; the near side lit, the
     far arm and leg a step back; the reflected edge */
  F.vol(s, skin, 29.6, 33.6, 10.6, 9.4); F.vol(s, belly, 33.6, 38.6, 7.4, 5.8, { lift: .12 }); F.vol(s, skin, 37, 15.6, 8.8, 8.8, { pad: 1 });
  F.cast(s, [skin, pelt], 38.6, 26.2, 4.6, 1.8); F.cast(s, skin, 37.4, 13.6, 8, 1.4); F.cast(s, skin, 30, 40.6, 10, 1, 1); F.cast(s, skin, 33.4, 35.4, 1.4, 4); F.cast(s, skin, 32, 49, 6, 1.2);
  F.cyl(s, brace, 30.4, 37, 41.4, 44.6); F.cast(s, [skin, belly], 28.4, 38, 1.6, 7.4); F.cast(s, skin, 27.6, 33, 1.4, 3); F.vol(s, skin, 33.8, 49.6, 2.4, 2, { lift: .2 });
  F.bounce(s, [skin, far, dark, belly, kilt, pelt, ear, wrap, foot]); F.cast(s, far, 39.4, 31, 3, 2.4, 1);
  s.outline();
  for (const [x, y] of [[24.4, 1.4], [28.2, .8], [25, 5.4], [29.6, 5.2], [30.4, 8.6]]) F.dab(s, x, y, .7, .7, '#c8d0d8');
  F.dab(s, 42.4, 16, 2, 1.5, '#2e4a22'); F.gaze(s, 42.8, 16.1, { rx: 1.1, ry: 1.05, col: '#f6d24a', core: '#c89a20', light: '#fff8c0' }); F.dab(s, 43.3, 16.5, .4, .55, '#140c08');
  F.ink(s, 39.6, 13.6, 45, 14.6, '#140c08', .55); F.ink(s, 42.4, 23.4, 45.8, 22.8, '#2a1a10', .35); F.dab(s, 51.8, 19.6, .45, .35, '#2e4a22'); F.ink(s, 36, 17, 36.8, 20.6, '#4a6e34', .3);
  for (const x of [24, 29, 33.6]) F.dab(s, x, 29.8 - (x - 24) * .1, .5, .6, '#5a4a38');
  return s; };

/* ================= Frostmaw the Ice Troll, in profile (docs/anatomy/humanoids.md troll and frostmaw, Part 1.4): the
   head small, low and half a head ahead of the shoulder, the back humped with the trapezius to the skull and the ice
   growing up and out along it, the barrel chest as deep as it is wide, the belly low; the near (right) arm long, its fist
   at the knee in front of the thigh; the far (left) fist at the shoulder, the ice-headed club cocked back over it; column
   legs a little bent, the near one a half step forward, short broad feet. */
PROFILES.frostmaw = () => { const s = new P(64, 64), fur = s.mat('#cfe4f0'), far = s.mat('#a2bed0'), furD = s.mat('#8aaabd'), belly = s.mat('#e8f4fa'), face = s.mat('#6a8aa8'), horn = s.mat('#e8e0d0'), fang = s.mat('#ffffff'),
    ice = s.mat('#9ad8f4', { warm: '#ffffff' }), crys = s.mat('#a8e0f4', { warm: '#ffffff' }), haft = s.mat('#6a7a8a'), kilt = s.mat('#5a6a8a'), belt = s.mat('#3a4458'), brace = s.mat('#7ae0ff'), foot = s.mat('#6a8a9c');
  /* the club, cocked back over the shoulder */
  tube(s, [[42, 24], [24.4, 9]], 1.3, 1.5, haft); s.poly([[26.4, 11.6], [19.6, 9.6], [16.2, 4.4], [18.6, -.2], [25, .6], [28.8, 5.4], [28.2, 9.6]], crys); s.edges(crys);
  /* the far arm: down and forward to the elbow */
  tube(s, [[30, 25.6], [36.6, 32.6]], 4.6, 4, far);
  /* the far leg, carrying him */
  tube(s, [[25.4, 43.2], [25, 51.2]], 5.4, 4.8, far); tube(s, [[25, 51.2], [24.8, 57]], 4.8, 4.4, far); s.ell(27.6, 58.2, 6.6, 2.6, foot);
  /* ice along the back, growing up and out */
  for (const [x, y, h, a] of [[15.6, 24.6, 8, -.7], [18.4, 18.6, 9, -.55], [22.6, 14.6, 8, -.35], [27.4, 12.4, 6, -.15]]) s.poly([[x - 2.2, y + 3.2], [x - 1.4 + a * h, y - h + 1.4], [x + a * h, y - h], [x + 2.4, y + 2.6]], ice);
  /* the body: the deep barrel, the hump of the back, the belly forward and low */
  s.ell(29.4, 31, 13.4, 11, fur); s.poly([[16.4, 29], [17.6, 20.6], [24.6, 14.4], [32, 13.6], [37.6, 18], [41.4, 26.4], [28, 27]], fur); s.ell(34, 39.4, 9.4, 6.6, belly);
  s.poly([[16.6, 43.4], [39.6, 43.4], [41.6, 49.4], [16, 49.4]], kilt); s.edges(kilt); for (let x = 19.4; x < 40; x += 4.6) s.line(x, 44.4, x - .4, 49, kilt, 1);
  s.rect(16.8, 41, 23.6, 3, belt);
  /* the far forearm up past the chest to the fist on the haft */
  tube(s, [[37, 32.4], [42.4, 25.6]], 4.2, 3.8, far); s.ell(43, 23.6, 3.8, 3.6, furD);
  /* the near leg, a half step forward, the knee a little bent */
  tube(s, [[31, 43.2], [33.4, 51.2]], 5.6, 5, fur); tube(s, [[33.4, 51.2], [32.8, 57]], 5, 4.6, fur); s.ell(34.4, 51, 2.6, 2.4, fur); s.ell(35.4, 58.2, 7, 2.6, foot); for (const t of [38.6, 41]) s.ell(t, 59, 1.6, 1.1, foot);
  /* the near arm, long: the great shoulder, the fist at the knee in front of the thigh */
  s.ell(29.4, 25.6, 6.4, 6.4, fur); tube(s, [[29.6, 27.4], [31.4, 37]], 5, 4.4, fur); tube(s, [[31.4, 37], [34.6, 46]], 4.6, 4, fur); s.rect(29.6, 40.6, 8.8, 3.2, brace, { flat: 3 }); s.ell(35.6, 49.6, 4, 3.8, furD);
  /* the head, small and low, half a head ahead of the shoulder: a horn, the slate face, a tusk */
  s.poly([[36.6, 12.6], [33.4, 3.6], [31.2, 5.6], [33.6, 15.4]], horn);
  s.ell(39, 17.6, 7.6, 7.6, fur); s.ell(42.6, 19.4, 5, 5.4, face); s.ell(37.6, 12, 6, 2, furD, { flat: 3 });
  s.poly([[44, 24], [45, 18.6], [46.2, 23.4]], fang);
  grain(s, [fur, far], (x, y, l) => (l >= 2 && (x * 3 + y * 5) % 9 === 0 ? l + 1 > 4 ? 3 : l + 1 : (x * 7 + y * 3) % 13 === 0 && l > 1 ? l - 1 : null));
  /* form: the head's shadow on the chest, the arm's on the barrel, the belt's crease; the far limbs a step back; the
     reflected edge */
  F.vol(s, fur, 28.4, 29, 13.6, 11.4); F.vol(s, belly, 33, 38.4, 9.4, 6.6, { lift: .1 }); F.vol(s, fur, 38.4, 16.6, 8, 8, { pad: 1 }); F.vol(s, face, 42, 18.6, 5, 5.4, { lift: .1 });
  F.cast(s, [fur, belly], 40.6, 25.8, 4.6, 2); F.cast(s, [fur, belly], 26.8, 36, 1.8, 8); F.cast(s, fur, 28, 49.8, 13, 1.4); F.cast(s, far, 41, 28, 3, 2.6);
  F.cyl(s, brace, 29.6, 38.4, 40.6, 43.8); F.vol(s, fur, 33.8, 50.6, 2.8, 2.2, { lift: .2 });
  F.bounce(s, [fur, far, furD, belly, face, kilt, foot, ice, crys]);
  s.outline();
  F.dab(s, 43.4, 17.2, 2, 1.5, '#3a5a7a'); F.gaze(s, 43.6, 17.3, { rx: 1, ry: .95, col: '#7ae8ff', core: '#3ab8e8', light: '#ffffff' });
  F.ink(s, 40.4, 14.8, 45.4, 15.8, '#0a1838', .55); F.ink(s, 41.6, 22.6, 46, 22.4, '#1e2a3a', .4); F.dab(s, 47.2, 19.6, .5, .4, '#2a3a52');
  for (const [x, y] of [[20.6, 2.6], [25, 3.6], [21.8, 7.2]]) F.dab(s, x, y, .4, .4, '#ffffff');
  return s; };

/* ================= Captain Barnacle, in profile (docs/anatomy/humanoids.md barnacle, Part 1.2): the same drowned
   captain as his front: about 2.5 heads, the body below the chin a real one; chest out and weight back, the spine's S
   (chest forward, the small of the back hollow), the torso a little over half its front width; the near (right) leg in
   its sea boot under him, the far (left) peg a half step forward; the near arm hanging, elbow at the waist and hand at
   mid-thigh; the far arm raised from the shoulder, the cutlass up and forward; the coat's skirt flaring behind; the kelp
   beard hanging from the chin; the tricorn's point forward with the skull pin. */
PROFILES.barnacle = () => { const s = new P(64, 64), skin = s.mat('#7ab8c0', { cool: '#142a48' }), coat = s.mat('#2a4a6a'), arm = s.mat('#2e5070'), far = s.mat('#223c58'), lining = s.mat('#8a2e34'), shirt = s.mat('#d8d0b8', { cool: '#2a3a5a' }),
    hat = s.mat('#26324a'), gold = s.mat('#e6b84a'), kelp = s.mat('#3e7050'), kelpL = s.mat('#62965a'), boot = s.mat('#2e2422'), peg = s.mat('#9a6a42'), steel = s.mat('#6fc7d8', { warm: '#f4ffff' }), barn = s.mat('#e8e4d8'), belt = s.mat('#4a3020'), bone = s.mat('#efe2c4'), trews = s.mat('#3a3a48'), trewsD = s.mat('#2c2c3a');
  /* the far arm raised from the shoulder, the cutlass up and forward */
  s.poly([[44.4, 11.2], [46.6, 12.4], [52.6, 6.2], [57.6, 2.2], [54.6, 6.4], [47.2, 14.2]], steel); s.edges(steel);
  tube(s, [[32.8, 26.6], [38.8, 22.4]], 2.8, 2.5, far); tube(s, [[38.8, 22.4], [43.4, 15.6]], 2.6, 2.3, far); s.ell(43.4, 15.6, 2.6, 1.3, gold); s.ell(44, 13.4, 2.2, 2.1, skin); s.ell(44.4, 12.4, 1.2, 2.8, gold);
  /* the far leg: the thigh forward to the knee, the peg to the ground */
  tube(s, [[31.4, 38.4], [33.8, 47.2]], 2.9, 2.6, trewsD); s.ell(34, 47.8, 2.7, 2, peg); tube(s, [[34.2, 48.6], [35.8, 59.2]], 1.6, 1.2, peg); s.ell(34.6, 50, 2, .9, s.mat('#4a5058'));
  /* the coat's skirt, flaring behind */
  s.poly([[24.6, 34], [33.4, 34], [33, 40], [31.6, 46], [27.6, 52.6], [19.4, 52], [22.4, 42]], coat);
  /* the near leg under him: the thigh, the knee, the shank into the sea boot */
  tube(s, [[29.4, 38.4], [29.4, 47.2]], 3, 2.7, trews); tube(s, [[29.4, 47.2], [29, 54]], 2.6, 2.3, trews);
  tube(s, [[29.4, 50.6], [29, 57]], 3, 2.8, boot); s.ell(29.6, 50.4, 3.6, 1.4, boot); s.ell(31.2, 58.3, 4.8, 1.8, boot);
  /* the torso: the chest out, the small of the back hollow, the coat over it, the shirt and the red lining at the front */
  s.poly([[26, 25.4], [33, 24], [37.6, 26.6], [37.2, 31], [35.2, 35], [27.4, 35.4], [25.8, 31]], coat);
  s.poly([[33.4, 24.4], [37.6, 26.6], [37, 31], [35, 34.6], [34, 34.4], [35.4, 30.4]], shirt); s.poly([[33.4, 24.6], [35.2, 25.2], [33.4, 32]], lining);
  s.poly([[25.6, 34], [35.6, 34], [35.6, 36.6], [25.4, 36.6]], belt); s.ell(35.4, 35.3, 1, 1.6, gold);
  /* the near arm hanging from the shoulder: the elbow at the waist, the hand at mid-thigh */
  s.ell(30.4, 27.6, 3.6, 3.6, arm); tube(s, [[30.4, 28], [29.6, 34.2]], 2.9, 2.6, arm); tube(s, [[29.6, 34.2], [30.8, 38.8]], 2.7, 2.4, arm); s.ell(30.8, 39.4, 2.8, 1.3, gold); s.ell(31.2, 41.8, 2, 2.6, skin);
  /* barnacles on the shoulders and the coat */
  for (const [x, y, r] of [[28.6, 25, 1.4], [31.4, 24.6, 1], [22.4, 47, 1.3], [26.8, 30.4, 1.1], [24.6, 41.6, 1.2]]) s.ell(x, y, r, r * 1.1, barn);
  /* the drowned head, the face forward over the chest, the kelp beard hanging from the chin */
  s.ell(32.6, 15.8, 7.4, 8.2, skin); s.ell(38.6, 18.6, 2.4, 2.6, skin); s.ell(29.4, 16.6, 1.4, 2, skin);
  for (let i = 0; i < 5; i++) { const x = 33.4 + i * 1.5; tube(s, [[x, 20.6], [x + .4 - (i % 2) * .6, 25 + (i % 3)], [x + (i % 2 ? .8 : -.3), 28 + (i % 3) * 1.2 - Math.abs(i - 2) * .5]], 1.15, .35, i % 2 ? kelp : kelpL); }
  /* the tricorn: in profile its front point over the brow, the brim cocked up behind */
  s.poly([[21.4, 7.4], [24.6, 10.8], [43.6, 10.8], [45.6, 7.6], [41.6, 8.2], [38.4, 3], [30, 2.6], [26, 6.4]], hat); s.poly([[24.2, 9.8], [43.8, 9.8], [43.2, 11.4], [24.6, 11.4]], gold);
  s.ell(40.6, 7, 1.7, 2, bone); for (const [x, y, r] of [[27.4, 6.6, 1.1], [24.6, 8, .9], [33, 3.6, 1]]) s.ell(x, y, r, r * 1.1, barn);
  /* form */
  F.vol(s, coat, 30, 36, 9, 17, { lift: -.05 }); F.vol(s, shirt, 35.6, 28.6, 2.4, 6, { lift: .1 }); F.vol(s, arm, 30, 33, 3.6, 9, { lift: .1 });
  F.vol(s, skin, 33.6, 14.6, 7.8, 8.8); F.vol(s, hat, 33, 5, 12, 6); F.vol(s, boot, 30, 54, 4.6, 6); F.cyl(s, peg, 33.4, 37.6, 48, 60); F.cyl(s, trews, 26.6, 32.2, 38, 50);
  F.vol(s, [kelp, kelpL], 36.4, 23, 4.4, 6, { max: 3 });
  for (const [x, y, r] of [[28.6, 25, 1.4], [31.4, 24.6, 1], [22.4, 47, 1.3], [26.8, 30.4, 1.1], [24.6, 41.6, 1.2], [27.4, 6.6, 1.1], [24.6, 8, .9], [33, 3.6, 1]]) F.vol(s, barn, x, y, r, r * 1.1);
  F.cast(s, skin, 33, 11.6, 8, 1.4); F.cast(s, [shirt, lining, coat], 35.6, 24.8, 3, 1.8); F.cast(s, coat, 27, 30, 1.2, 5); F.cast(s, coat, 25.6, 39, 3, 6);
  F.bounce(s, [coat, arm, far, skin, hat, boot, peg, trews]);
  s.outline();
  F.dab(s, 36.8, 15.4, 1.6, 1.6, '#1e4a54'); F.gaze(s, 37, 15.6, { rx: .9, ry: 1.2, col: '#e8f070', core: '#c8d040', light: '#fffff0' });
  F.ink(s, 34.8, 13, 38.8, 13.6, '#163038', .5); F.ink(s, 37.6, 19.8, 40.2, 19.6, '#163038', .4); F.dab(s, 40.8, 17.8, .4, .4, '#4a8a94');
  F.dab(s, 40.4, 6.6, .45, .5, '#2a1e18'); F.ink(s, 40, 7.8, 41.2, 7.8, '#2a1e18', .22);
  for (const [x, y] of [[28.6, 25], [22.4, 47], [26.8, 30.4], [24.6, 41.6], [27.4, 6.6]]) F.ink(s, x - .3, y - .3, x + .3, y - .3, '#a8a294', .15);
  for (const y of [27, 30.4, 33.6]) F.dab(s, 33.8, y, .7, .75, '#e6b84a');
  F.ink(s, 55.4, 3.4, 48.6, 9.4, '#e8ffff', .3);
  return s; };

/* ================= Morwenna the Bog Witch, in profile (docs/anatomy/humanoids.md morwenna, Parts 1.5 and 1.6): the
   old body's posture: the upper back rounded into a hump, the head carried well ahead of the shoulders, the trunk
   leaning forward from the hips, the knees a little bent, her weight on the staff planted in front; the robe hangs from
   the hump and the shoulders and falls to the hem over pointed shoes; her near (right) hand holds the candle up in front
   of her, her far (left) grips the staff; the hat's brim wide, its cone bending back at the tip; a hooked nose, a long
   chin, grey hair down her back. */
PROFILES.morwenna = () => { const s = new P(64, 64), robe = s.mat('#4a3a6a'), robeD = s.mat('#33284a'), sleeve = s.mat('#52427a'), far = s.mat('#3e3060'), skin = s.mat('#a8c890', { cool: '#1a3020' }), hat = s.mat('#2e2640'), band = s.mat('#7a5a2a'), hair = s.mat('#4a4a46'),
    wood = s.mat('#5a4030'), orb = s.mat('#9be07a', { warm: '#f0fff0' }), moss = s.mat('#5f8a4a'), cand = s.mat('#efe2c4'), shawl = s.mat('#5a6a3a'), shoe = s.mat('#2a2230');
  /* the staff, planted ahead of her, its root claws round the orb */
  tube(s, [[48.6, 59.6], [47.8, 30], [47.2, 9]], 1.5, 1.2, wood); for (const [x, y] of [[42.6, 4.2], [52, 3], [51.6, 10], [43.4, 9.6]]) tube(s, [[47.2, 8.6], [x, y]], .8, .5, wood);
  s.ell(47.6, 6, 4.4, 4.4, orb);
  /* the far arm reaching forward to the staff */
  tube(s, [[33, 31], [39.4, 36.4]], 3, 2.6, far); tube(s, [[39.4, 36.4], [45, 36]], 2.6, 2.4, far); s.ell(46.4, 36.2, 2.2, 2.4, skin);
  /* the far shoe, the near one a little ahead */
  s.poly([[29, 56.6], [33.6, 56.6], [38.4, 59.6], [28.6, 59.6]], shoe);
  /* the robe: from the hump of the back and the shoulders, leaning forward, to a ragged hem; the bent knee shows */
  s.poly([[23.4, 27.6], [29, 24.6], [35.4, 27.4], [37.2, 34], [38, 41], [40.4, 47.6], [42, 57.4], [18.4, 57.4], [20.4, 46], [19.6, 36]], robe);
  for (let x = 19.4; x < 41.6; x += 4.4) s.poly([[x, 57.8], [x + 2.1, 53.6], [x + 4.4, 57.8]], robeD);
  for (const [x0, x1] of [[24, 21.6], [29, 28], [34.6, 37]]) s.line(x0, 38, x1, 55.6, robeD, 1); s.line(36.4, 44, 40.4, 47.8, robeD, 1);
  s.poly([[37.2, 56.6], [40.6, 56.6], [45.6, 59.6], [36.8, 59.6]], shoe);
  /* the shawl over the hump and the shoulder */
  s.poly([[21.6, 30.6], [25, 25.4], [31, 23.4], [36, 26.6], [36.4, 31], [30, 33.4], [24.6, 34.6]], shawl); for (const x of [24, 28, 32]) s.poly([[x - 1.8, 33.2], [x - .4, 37.2], [x + 1.6, 33]], shawl);
  /* the near arm: the elbow at her side, the forearm up, the long fingers round the candle */
  s.ell(30.6, 30.4, 4, 4.4, sleeve); tube(s, [[30.4, 32], [31.2, 38.6]], 3.2, 2.8, sleeve); tube(s, [[31.2, 38.6], [36, 42]], 2.8, 2.6, sleeve); s.ell(37.6, 42.6, 2.4, 2, skin);
  for (let i = 0; i < 3; i++) tube(s, [[36.4 + i * 1.3, 43], [37 + i * 1.5, 40.6]], .55, .4, skin);
  s.rect(37, 35, 3.4, 6.6, cand);
  /* grey hair down her back from under the hat */
  tube(s, [[29.6, 17], [27, 24], [26.4, 30]], 2, 1.3, hair);
  /* the head, well ahead of the shoulders: a long chin, a hooked nose */
  s.ell(35.4, 21.4, 6.8, 6.8, skin); s.ell(38.6, 26.4, 3, 2.4, skin); s.poly([[39.6, 18.8], [45.6, 23.6], [44.4, 25], [40.4, 23.6]], skin);
  /* the hat: the wide brim tipped forward with the head, the cone bending back at its tip */
  A.fineEach(s, 20, 12, 51, 18, (px, py, X, Y) => { const nx = (px - 35.6) / 13.4, ny = (py - 15 - (px - 35.6) * .06) / 1.9; if (nx * nx + ny * ny <= 1) s.sf(X, Y, hat, 2); });
  s.poly([[29.6, 14.6], [42.6, 14.6], [40.4, 6], [36.2, 1.4], [30.6, -.4], [26.6, 1.6], [31.6, 2.6], [32.4, 7]], hat); s.poly([[30.4, 11.4], [41.8, 11.4], [42.2, 13.4], [29.8, 13.4]], band, { flat: 3 });
  /* moss on the hem */
  for (const [x, y] of [[21, 57.8], [28, 58.4], [35.6, 58]]) s.ell(x, y, 2.4, 1.2, moss);
  /* form */
  F.vol(s, robe, 28, 40, 12, 17); F.vol(s, robeD, 30, 57, 12, 3, { max: 2 }); F.vol(s, shawl, 28.6, 28.6, 8, 6, { lift: .05 });
  F.vol(s, sleeve, 32, 36, 5, 8, { lift: .1 }); F.vol(s, skin, 35, 20.4, 7.6, 7.6); F.vol(s, skin, 42.6, 22.4, 3, 2.4, { lift: .2 }); F.vol(s, skin, 37.4, 42.4, 2.6, 2.2);
  F.vol(s, hat, 34.6, 8, 8, 9); F.vol(s, hat, 35, 15, 14, 3); F.cyl(s, wood, 45.6, 50, 9, 60); F.cyl(s, cand, 36.4, 41, 35, 41.6);
  F.cast(s, skin, 35.4, 16.8, 7, 1.6); F.cast(s, [shawl, robe, sleeve], 36, 29, 3.6, 2.4); F.cast(s, robe, 34.6, 42, 3, 3); F.cast(s, robe, 30, 56.6, 12, 1, 1);
  F.bounce(s, [robe, robeD, sleeve, far, shawl, skin, hat, hair, shoe]);
  s.outline();
  F.dab(s, 39.6, 20.2, 1.6, 1.4, '#5a7a4a'); F.gaze(s, 39.8, 20.4, { rx: .85, ry: 1, col: '#c8f070', core: '#7ab030', light: '#f8fff0' }); F.ink(s, 37.6, 18.2, 41.6, 18.8, '#2a3a1e', .45);
  F.ink(s, 39.2, 26.2, 42.6, 25.6, '#3a4a2a', .4); F.dab(s, 41.6, 26.6, .5, .55, '#e8e0c0'); F.dab(s, 43.6, 23.6, .45, .45, '#6a8a50'); F.dab(s, 36.4, 24, .4, .4, '#6a8a50');
  F.dab(s, 38.6, 32.8, 1.1, 1.8, '#ffb040'); F.dab(s, 38.6, 32.4, .6, 1, '#fff2a0'); F.dab(s, 36, 12.4, .8, .8, '#e6c86a');
  F.dab(s, 46.2, 4.4, 1.2, 1, '#f8fff0'); for (const [x, y] of [[41.4, 2.4], [53, 6.4], [49.4, 12.8]]) F.dab(s, x, y, .4, .4, '#c8f8a0');
  return s; };

/* ================= Pyrrhax the Ember Wyrm, in profile (docs/anatomy/birds-reptiles.md pyrrhax and drake): the
   European dragon on four upright legs, heavy: the body about twice as long as the shoulder is high, the chest deep
   and keeled for the flight muscles, which hump the withers; the neck about 60% of the body, carried up at 50 degrees,
   the head a fifth of the body; the hind leg's thigh forward to the stifle and the hock back, the foreleg's elbow at
   the chest floor; the tail half again the body, curled along the ground. The wing is the bat's: a shoulder of its own
   above the foreleg's, the humerus back to the elbow, the forearm forward and up to the wrist (a clawed thumb), three
   long fingers lying back along the flank with the membrane between them, so the folded wing stands well above the
   back. Horns back from the brow, spines down the neck and back, belly plates with embers in the seams. */
PROFILES.pyrrhax = () => { const s = new P(64, 64), sc = s.mat('#d8503a', { warm: '#ffd890' }), scD = s.mat('#9a2e2a'), bone = s.mat('#7a2232'), boneD = s.mat('#5a1a28'), mem = s.mat('#b8443a', { warm: '#ffb070' }), memD = s.mat('#842a34'),
    belly = s.mat('#f0b448', { warm: '#fff2c0' }), horn = s.mat('#efe2c4'), claw = s.mat('#f4e8d0'), spike = s.mat('#ff9a3a'), fire = s.mat(['#5a1000', '#ff5a1a', '#ffa030', '#ffd860', '#fffbe0']);
  /* the far wing, folded behind the near one: its wrist and leading edge stand a little higher and further on */
  s.poly([[38, 40], [31.6, 32], [41.6, 15.6], [34, 20], [24, 28.6]], memD); tube(s, [[38, 40], [31.6, 32], [41.6, 15.6]], 1.6, 1.1, scD); s.poly([[41, 16.4], [43.4, 12.4], [43, 16.6]], claw);
  /* the far legs, a step into shadow */
  tube(s, [[42.6, 46], [40.6, 51], [43, 55.6]], 3.4, 2.4, scD); tube(s, [[43, 55.6], [44.2, 58.2]], 2, 1.8, scD); s.ell(46, 58.8, 3.6, 1.4, scD);
  tube(s, [[21, 45], [25, 50.4], [20.6, 54.4]], 3.8, 2.2, scD); tube(s, [[20.6, 54.4], [22, 58.2]], 1.9, 1.7, scD); s.ell(24, 58.8, 3.4, 1.4, scD);
  /* the tail, half again the body: down from the croup, round on the ground under the belly, a spade at its tip */
  tube(s, [[12, 43], [4.6, 47.4], [3.2, 54], [8.6, 58.4], [20, 59], [31, 58.4]], 4.4, 1.3, sc); s.poly([[30, 56.2], [36.4, 55.6], [34.6, 59.8], [30.4, 60]], spike);
  /* the body: the haunch, the barrel, the deep keeled chest, the withers humped by the flight muscles */
  s.ell(16.4, 44, 8, 6.8, sc); s.ell(28, 45.6, 14, 6.4, sc); s.ell(39.4, 45, 7, 8.2, sc); s.ell(35.6, 40.6, 7, 4.4, sc);
  /* the neck, up from the front of the chest at 50 degrees */
  tube(s, [[40.6, 43], [45, 36], [49.6, 29.6], [53, 24.6]], 5.6, 3.8, sc);
  /* belly plates from the throat down the chest and along the belly, embers in the seams */
  tube(s, [[53.6, 28], [49.2, 34.6], [45.2, 42], [41.6, 50], [33, 52.2], [22, 51.8]], 2, 2.8, belly); grain(s, belly, (x, y, l) => ((x + y) % 3 === 0 ? 1 : null));
  /* spines down the neck and the back */
  for (const [x, y, h] of [[51.4, 22.2, 3.2], [49, 26.2, 3.6], [46.4, 30.2, 3.8], [43.6, 34.2, 3.6], [40.4, 37, 3.2]]) s.poly([[x - 1.6, y + 1.6], [x - 3 - h * .3, y - h * .6], [x + 1.4, y]], spike);
  /* the near hind leg: the thigh forward to the stifle, the shank back to the hock, the foot forward on the ground */
  tube(s, [[15, 42.6], [20.6, 49.6]], 5.2, 3.6, sc); tube(s, [[20.6, 49.6], [14.6, 54]], 3.2, 2.2, sc); tube(s, [[14.6, 54], [16, 58.2]], 2, 1.8, sc); s.ell(18.2, 58.8, 3.8, 1.5, scD);
  /* the near foreleg: the upper arm back to the elbow at the chest floor, the forearm, the wrist, the foot */
  tube(s, [[42.4, 42.6], [38.6, 49.6]], 4.4, 3.6, sc); tube(s, [[38.6, 49.6], [41.4, 55.4]], 3.2, 2.6, sc); tube(s, [[41.4, 55.4], [42.6, 58.2]], 2.2, 2, sc); s.ell(44.6, 58.8, 4.2, 1.6, scD);
  /* the near wing, folded in a Z: humerus back, forearm forward and up to the wrist, the fingers lying back along the
     flank, the membrane between them scalloped */
  s.poly([[37, 41.6], [28, 35.4], [38.4, 17.6], [30, 22.6], [20, 30], [5.6, 37.6], [8.4, 40.4], [11.6, 44.6], [15, 42.6], [20.6, 46.6], [24.6, 43], [30.6, 44.6]], mem);
  grain(s, mem, (x, y) => (y > 46 - (x - 4) * .62 ? 1 : null));
  tube(s, [[37, 41.6], [28, 35.4]], 2.2, 1.8, sc); tube(s, [[28, 35.4], [38.4, 17.6]], 1.8, 1.3, sc);
  for (const [x, y] of [[5.6, 37.6], [11.6, 44.6], [20.6, 46.6]]) tube(s, [[37.6, 18.6], [x, y]], 1.1, .6, bone);
  s.poly([[38, 18.2], [40.4, 13], [40.6, 18.4]], claw);
  /* the head: a heavy skull, a long snout, the jaw a little open with fire inside; horns back from the brow */
  s.poly([[53, 25.6], [61, 27.6], [60.2, 30.4], [53.6, 29.6]], scD);
  s.ell(53.4, 22.2, 4.8, 4.2, sc); s.poly([[54, 18.8], [61.6, 21.6], [63.4, 24.4], [62.4, 26.8], [54, 26.6]], sc); s.edges(sc);
  s.line(54.4, 27.4, 61.4, 28.2, fire, 3); s.line(55, 28.4, 60, 28.8, fire, 2); for (const x of [56.6, 59.4]) s.dot(x, 27.2, claw, 3);
  s.poly([[51.6, 19.6], [41.6, 12.6], [44.4, 12.4], [54, 18]], horn); s.poly([[50.4, 18.4], [43.6, 10.4], [46.2, 10.6], [52.6, 17]], horn);
  grain(s, sc, (x, y, l) => (l === 3 && y % 3 === 1 && (x + ((y / 3) | 0) * 2) % 4 === 0 ? 2 : null));
  /* form */
  F.vol(s, sc, 17, 44, 9, 9); F.vol(s, sc, 38.6, 44, 7.6, 9); F.vol(s, sc, 53.4, 21.4, 5.6, 5, { pad: 1 });
  F.cast(s, [sc, belly], 50.6, 29.4, 3.6, 2); F.cast(s, [sc, belly], 30, 49, 10, 2); F.cast(s, sc, 36.6, 42.6, 3, 3.6);
  F.vol(s, memD, 34, 26, 8, 14, { max: 2 }); F.vol(s, scD, 32, 52, 14, 6, { max: 2 });
  F.bounce(s, [sc, scD, belly, mem, bone]);
  s.outline();
  F.dab(s, 56.4, 21.2, 1.7, 1.3, '#6a1a14'); F.gaze(s, 56.4, 21.3, { rx: 1, ry: .9, col: '#ffd040', core: '#ff8a20', light: '#ffffff' }); F.dab(s, 56.7, 21.5, .28, .65, '#200800');
  F.ink(s, 53.6, 19.6, 58, 20.2, '#3a0a0a', .4); F.dab(s, 61.6, 22.6, .5, .4, '#3a0a0a');
  for (const [x, y] of [[44.6, 40.4], [42.2, 46.6], [36, 51.8], [27, 52.4], [48.4, 35.4]]) { F.dab(s, x, y, .6, .5, '#ffd860'); F.dab(s, x, y, .3, .25, '#fffbe0'); }
  glint(s, [[63, 29], [62, 30], [63, 31]], '#ffb040'); glint(s, [[60, 14], [57, 11], [62, 17]], '#ff8a3a'); glint(s, [[59, 12]], '#ffd860');
  return s; };

/* ================= Zephyrion the Storm Roc, in profile (docs/anatomy/birds-reptiles.md zephyrion and eclipse_roc):
   a roc on a golden eagle's plan, hanging in the storm with its wings raised: the body upright at about 50 degrees, the
   head turned in profile with the hooked bill pointing right and a little down (the bill as deep as the head at its
   base, a brow ridge over the eye); the wings rooted at the shoulders high on the back, each a real arm (the leading
   edge from the shoulder to the wrist, the primaries fanning from the hand, the secondaries along the forearm), the far
   one rising behind the near; the legs feathered to the toes, both seen one behind the other, the talons (three
   forward, the hallux back) gripping lightning; the tail straight down and back, square-ended. */
PROFILES.zephyrion = () => { const s = new P(64, 64), body = s.mat('#bfe8ff'), breast = s.mat('#e8f6ff'), far = s.mat('#9ccbe8'), wing = s.mat('#7ab8e0'), wingD = s.mat('#4a86b8'), wingF = s.mat('#5a92c0'), crest = s.mat('#ffffff'),
    beak = s.mat('#f0c040'), beakD = s.mat('#c89020'), toe = s.mat('#e8b838'), talon = s.mat('#3a2e26'), bolt = s.mat('#fff2a0', { warm: '#ffffff' });
  /* the far wing, raised behind the near one: its leading edge and primaries show above and ahead */
  s.poly([[31, 27], [33.6, 14], [36, 3.4], [30, .8], [24.4, 1.4], [26, 10], [27.6, 22]], wingF); for (let i = 0; i < 4; i++) s.poly([[25 + i * 2.6, 2 + i * .6], [27 + i * 2.6, -1.4 + i * .4], [28.6 + i * 2.6, 2.2 + i * .6]], wingF);
  /* the tail, straight down and back, square-ended */
  s.poly([[26.4, 43], [21, 45], [11.4, 57.6], [17.6, 60.4], [26.6, 49.6]], wingD); for (const t of [0, 1, 2]) s.line(23.6 - t * 1.2, 47 + t * .8, 14 + t * 1.6, 58.4 + t * .6, wing, 1);
  /* the far leg, behind the near one */
  tube(s, [[31, 46], [31.6, 52.6]], 2.8, 2.2, far); s.poly([[30.4, 53.4], [34.8, 55.4], [33.4, 56.2], [30, 55.2]], toe); s.poly([[29.4, 54.6], [27.6, 55.8], [29.4, 53.4]], toe);
  /* the body: the breast high, the back sloping down to the rump */
  s.poly([[28, 27], [36.6, 24.6], [40.4, 30], [39.4, 39], [35, 46], [27.6, 47.6], [23.6, 44]], body); s.ell(32.6, 36.6, 8, 10.4, body); s.ell(35.4, 36.4, 4.6, 8.4, breast);
  /* the near leg, feathered to the toes: the trousers to the ankle, the talons round the bolt */
  s.ell(33.6, 47, 4, 4.6, body); tube(s, [[34, 48], [35.2, 54.2]], 2.8, 2.2, body); for (let i = 0; i < 3; i++) s.line(33 + i * .8, 50 + i * 1.6, 36.4, 51 + i * 1.6, far, 1);
  s.poly([[34, 54.6], [39.4, 56.2], [38.4, 57.4], [33.6, 56.6]], toe); s.poly([[33.4, 55], [31, 56.6], [32.6, 54.2]], toe);
  /* the head: a thick feathered neck, the skull, the brow ridge, the great hooked bill */
  s.ell(38.6, 23.6, 5, 5.4, body); s.ell(40, 16.8, 6, 5.4, body);
  s.poly([[44.6, 14.6], [50.4, 15.6], [53, 18.4], [52.6, 22.4], [50.6, 20.4], [45, 20.6]], beak); s.poly([[44.6, 19.6], [50, 20.4], [47.6, 21.8], [44.4, 21.4]], beakD);
  for (const [x, y, l] of [[35.6, 12.6, 8], [37.6, 11.4, 9], [39.8, 11, 7.4], [41.8, 11.6, 5.4]]) s.poly([[x - 1, y + 2], [x - l * .66, y - l * .74], [x + 1.2, y + 1.4]], crest);
  /* the near wing, raised: the leading edge from the shoulder up to the wrist, the primaries fanning back from the hand,
     the secondaries down along the forearm to the flank */
  s.poly([[33, 28], [30.6, 17.6], [27.4, 6.4], [20, 2.6], [10, 1.4], [1.4, 4.6], [4.6, 9.6], [1.6, 13.6], [6.4, 17.4], [3.6, 22], [10, 24.4], [9.6, 29.4], [16.6, 30], [19.6, 35], [26.4, 34.6]], wing);
  for (let i = 0; i < 5; i++) s.poly([[6 + i * 3.6, 22 + i * 1.6], [3.6 + i * 3.8, 28 + i * 1.6], [9.6 + i * 3.6, 24.6 + i * 1.8]], wingD);
  for (let i = 0; i < 4; i++) s.line(26.6 - i * .4, 9 + i * 2, 4 + i * 1.4, 6 + i * 4.6, wingD, 1);
  /* the lightning gripped in the talons, forking down */
  s.line(37.6, 57, 41.6, 53.4, bolt, 4); s.line(41.6, 53.4, 40.2, 52.4, bolt, 3); s.line(40.2, 52.4, 46.4, 46.6, bolt, 4); s.line(35, 57.4, 31.6, 61, bolt, 3);
  /* form: the head and the breast as volumes from the top left, the bill nearest the light, the head's shadow on the
     neck; the near wing's lower edge and the far wing a step back; the reflected edge */
  const F2 = F; F2.vol(s, [body, breast], 32.4, 35.6, 8.6, 11.6); F2.vol(s, body, 39.4, 16, 6.4, 6, { pad: 1 }); F2.vol(s, beak, 48.6, 17.6, 4.2, 3.4, { lift: .25 });
  F2.cast(s, body, 39, 22.8, 4.6, 1.6); F2.vol(s, wing, 18, 14, 18, 15, { max: 3 }); F2.cast(s, body, 33.4, 29.6, 3, 2.4);
  F2.bounce(s, [body, breast, wing, wingD, beak, far, wingF]);
  s.outline();
  F.dab(s, 43, 16.6, 1.6, 1.5, '#7aa8c8'); F.gaze(s, 43.2, 16.8, { rx: .9, ry: 1.05, col: '#f8c030', core: '#10203a', light: '#ffffff' }); F.ink(s, 40.6, 14.4, 45.2, 15, '#2a4a6a', .55);
  F.dab(s, 46.6, 16.8, .45, .35, '#7a5a10'); F.ink(s, 45.6, 19.8, 51.4, 20.6, '#7a5a10', .3);
  for (const [x, y] of [[39.6, 56], [33.2, 56.6], [29.6, 55.6]]) F.dab(s, x, y, .55, .6, '#3a2e26');
  glint(s, [[47, 46], [48, 45], [30, 61], [42, 52]], '#ffffff');
  return s; };

/* ================= The Hollow King, in profile (docs/anatomy/humanoids.md hollowking, Parts 1.4 and 1.6): the same
   giant in plate: the open helm a little ahead of the shoulder, the gorget and the backplate over a barrel chest nearly
   as deep as it is wide; the near arm from the shoulder under its pauldron down to the elbow at the waist, the forearm
   forward to the gauntlets on the pommel in front of him at waist height, the greatsword upright with its point in the
   ground; the column legs side by side under him, the near a little forward, the knees nearly straight; the cape hangs
   from the shoulders down his back and spreads behind him to its torn hem. */
PROFILES.hollowking = () => { const s = new P(64, 64), pl = s.mat('#6a5a90', { cool: '#120c30' }), plD = s.mat('#463a68', { cool: '#0e0a28' }), cape = s.mat('#6a3a8a'), capeD = s.mat('#40205a'), lining = s.mat('#8a2a4a'),
    crown = s.mat('#b08aff', { warm: '#f4eaff' }), gold = s.mat('#c8a048'), bone = s.mat('#ddd4c4', { cool: '#2a2048' }), blade = s.mat('#c0b8e0', { warm: '#ffffff' }), grip = s.mat('#4a3020'),
    hole = s.mat(['#06040c', '#06040c', '#0e0a18', '#0e0a18', '#0e0a18']), glow = s.mat(['#2a1050', '#8a4aff', '#b08aff', '#e0d0ff', '#ffffff']);
  /* the cape: hanging from the shoulders down his back, spreading behind him to a torn hem, the lining at its edge */
  const hem = []; for (let x = 32, i = 0; x >= 4; x -= 4, i++) hem.push([x, i % 2 ? 55.8 : 60.4]);
  s.poly([[24, 22], [31, 21.6], [27, 34], [30, 60.4], ...hem, [4, 60.4], [10, 44], [17, 30]], cape); s.edges(cape);
  s.poly([[24, 22], [16.6, 30], [9.6, 44], [4, 60.4], [8.4, 57], [12.6, 44.6], [19.6, 31]], lining);
  for (const [x0, x1] of [[20, 12], [24, 20], [27, 27]]) s.line(x0, 32, x1, 58, capeD, 1);
  /* the far leg, a little behind the near one */
  tube(s, [[28.4, 41], [28, 50.6]], 4.2, 3.8, plD); tube(s, [[28, 50.6], [27.6, 57.2]], 3.8, 3.6, plD); s.ell(30.4, 58.6, 6, 2.2, plD);
  /* the body: the backplate and breastplate round a barrel chest, the gorget, the faulds below the belt */
  s.ell(31, 30.4, 9.4, 9.4, pl); s.poly([[24.4, 22.4], [34.4, 21.6], [38.6, 26], [39.4, 32], [37, 38], [25, 38.4], [22.6, 30]], pl);
  for (const [x, y, l] of [[37.4, 26.6, 3], [38, 27.6, 4], [37.4, 28.6, 3], [38, 29.6, 2], [38.4, 30.6, 3]]) s.dot(x, y, glow, l);
  s.poly([[23.4, 37.6], [38, 37.6], [40, 46.6], [22.6, 46.6]], plD); s.edges(plD); for (const y of [40.6, 43.4]) s.line(23, y, 39.4, y, plD, 1);
  s.rect(23.2, 36.6, 15.4, 2, gold, { flat: 3 }); s.line(27, 22, 36, 21.6, gold, 3);
  /* the near leg, a half step forward: the greave, the knee cop, the sabaton */
  tube(s, [[32.6, 41], [33.6, 50.6]], 4.4, 4, pl); tube(s, [[33.6, 50.6], [33.2, 57.2]], 4, 3.8, pl); s.ell(34.4, 50.4, 3, 2.8, pl); s.ell(35.6, 58.6, 6.4, 2.2, pl);
  /* the greatsword, upright before him, its point in the ground */
  s.poly([[42.6, 43.4], [46.2, 43.4], [46.2, 57], [44.4, 60.6], [42.6, 57]], blade); s.edges(blade); s.line(44.4, 44.4, 44.4, 57.4, blade, 1);
  s.rect(42, 41.2, 4.8, 2.4, gold); s.rect(43.2, 36, 2.6, 5.4, grip);
  /* the near arm: from the shoulder down to the elbow at the waist, the forearm forward to the pommel */
  tube(s, [[30.6, 27], [29.6, 35.6]], 4, 3.6, pl); s.ell(29.6, 35.6, 3, 2.6, pl); tube(s, [[29.6, 35.6], [41.6, 38]], 3.6, 3.2, pl); s.ell(43, 38.4, 3.6, 3.2, pl); s.ell(44.6, 35.4, 2, 2, glow);
  /* the pauldron: layered lames and a spike */
  s.poly([[28, 20.6], [26.4, 9.6], [32.6, 19.6]], plD); s.ell(30.4, 28.4, 5.6, 3.2, plD); s.ell(30.4, 23.6, 7, 5.8, pl); s.line(25, 27, 35.8, 27, gold, 2); s.line(25.8, 28, 35, 28, gold, 1);
  /* the helm, a little ahead of the shoulder, open at the face: the skull's profile inside */
  s.ell(34.4, 13.4, 7.8, 8.6, pl); s.poly([[37.4, 10.6], [42.4, 10.6], [42, 19.4], [38.6, 22.6], [36.6, 19]], hole, { flat: 2 });
  s.ell(38.4, 15, 3.4, 5, bone); s.poly([[39.6, 14.8], [42, 16.6], [40.6, 18.4]], bone); for (let y = 18.4; y <= 20.4; y += 1) s.dot(39.6, y, bone, 3);
  /* the crown: a band with its crystal points, the near three seen */
  s.rect(26.6, 4.6, 15.6, 3, gold); for (const [x, h] of [[28, 4.4], [32.4, 6.6], [36.8, 5.6], [40.8, 4]]) s.poly([[x - 1.5, 5.6], [x, 5.6 - h], [x + 1.5, 5.6]], crown); s.edges(crown);
  /* form */
  F.vol(s, cape, 18, 40, 18, 24, { max: 3 }); F.vol(s, pl, 33.4, 12, 8.6, 9.2); F.vol(s, bone, 38, 14.6, 3.4, 5.2, { lift: .1 }); F.vol(s, pl, 30.4, 29.4, 10, 10);
  F.cast(s, pl, 33, 22.8, 5, 1.6); F.cast(s, plD, 31, 47.6, 9, 1.2); F.cast(s, pl, 31, 31, 3.4, 4); F.vol(s, pl, 33.8, 49.6, 3.2, 3, { lift: .15 });
  F.bounce(s, [pl, plD, cape, bone, blade]);
  s.outline();
  F.dab(s, 39.4, 14.2, 1.5, 1.6, '#0e0a18'); F.dab(s, 39.6, 14.6, .75, .95, '#b08aff'); F.dab(s, 39.3, 14.2, .4, .4, '#ffffff'); F.dab(s, 41.4, 17.2, .5, .7, '#0e0a18');
  s.dot(32.4, 5, s.mat('#ff7ad0'), 4); s.dot(28, 5, s.mat('#7ad0ff'), 4); s.dot(36.8, 5, s.mat('#7ad0ff'), 4);
  glint(s, [[10, 14], [55, 12], [6, 30], [58, 34], [52, 6], [12, 6]], '#b08aff'); glint(s, [[11, 13], [54, 11]], '#e0d0ff');
  return s; };

/* ================= Old Squeak, King of Rats, in profile (docs/anatomy/mammals.md tw_squeak): a rat rearing on its hind
   legs. The weight on the long plantigrade hind feet (a fifth of his height), heels down; the knee bent forward and hidden
   in the thigh, the shank running back to the heel; the hips flexed so the trunk leans forward about twenty degrees in a
   C-curve from the low pelvis; the tail on the floor behind as a prop. The forelimbs are short and held at the chest: the
   near one hugs the cheese, the far one holds the fork up and a little forward. A long pointed head on a short neck, the
   eye halfway between the nose and the big round ear, buck teeth under the snout; the thimble on his crown, the cloak
   down his back to the floor. */
PROFILES.tw_squeak = () => { const s = new P(64, 64), fur = s.mat('#9a8a70'), far = s.mat('#7e705a'), cream = s.mat('#d8c8b0'), pink = s.mat('#e0a0a0'), pinkD = s.mat('#c08080'), gold = s.mat('#e8c860'), cloak = s.mat('#b0383a'),
    ermine = s.mat('#efe8dc', { cool: '#3a3a5a' }), fork = s.mat('#b8c0cc', { warm: '#ffffff' }), cheese = s.mat('#f0c040'), tooth = s.mat('#f4ecd8');
  /* the tail, from the root under the rump down to the floor and back along it */
  tube(s, [[16, 50.6], [11, 55.6], [5, 58.2], [.6, 58.4]], 2.4, .8, pink);
  /* the cloak down his back to the floor, the ermine hem on the ground behind his heel */
  s.poly([[27.4, 21.6], [33, 23.6], [27, 33], [21.4, 44], [21, 56], [24, 58.6], [6.6, 58.6], [11, 50], [16.6, 36], [22, 25.4]], cloak); s.edges(cloak);
  s.poly([[6.6, 56.2], [21.6, 56.2], [24, 59], [5.4, 59]], ermine); for (const x of [10, 16]) s.dot(x, 57.4, s.mat('#1a1418'), 2);
  /* the far hind foot, a little behind the near one */
  s.poly([[21.6, 56.4], [25.6, 55.8], [31.6, 57.6], [33.2, 59.6], [21, 59.6]], pinkD);
  /* the far arm and the fork it holds up, a little forward, behind the snout */
  tube(s, [[33.4, 27.4], [37.6, 31.6], [41, 30.6]], 2.6, 2.2, far);
  s.line(40, 44, 47.6, 10.4, fork, 3); s.line(41, 44, 48.6, 10.4, fork, 1); s.poly([[44.6, 10.6], [51.6, 12.2], [52, 10.2], [45, 8.6]], fork);
  for (const [x, y] of [[45.6, 9], [47.4, 9.4], [49.2, 9.8], [51, 10.2]]) tube(s, [[x, y], [x + 1.4, y - 6.4]], .5, .45, fork);
  s.ell(41.6, 30.6, 1.8, 2, pinkD);
  /* the trunk leaning forward from the low pelvis: the hips, the belly, the chest under the head */
  s.ell(25, 45.6, 8.6, 8.8, fur); s.ell(30.4, 34, 7.4, 8.6, fur); s.poly([[17.4, 44], [23.6, 27.4], [34, 23], [37.6, 30], [33.4, 47], [26, 54]], fur);
  s.ell(32.4, 40, 3.4, 8.6, cream);
  /* the near hind leg: the thigh with the knee forward inside it, the shank back to the heel, the long foot forward */
  s.ell(27.4, 49.2, 7.6, 6.8, fur); tube(s, [[31.4, 51.6], [26.6, 56.6]], 2.8, 2.2, fur);
  s.poly([[23.6, 56.2], [27.6, 55.6], [34, 57.4], [36.6, 59.6], [23, 59.6]], pink); for (const x of [34.4, 36]) s.dot(x, 59, pink, 3);
  /* the chain of office down the chest */
  for (let i = 0; i <= 6; i++) s.dot(33.2 + i * .5, 24.6 + i * 1.3, gold, i % 2 ? 1 : 3); s.ell(36.4, 33.6, 1.6, 2, gold);
  /* the near arm, short: the elbow at the side, the hand at the chest hugging the cheese */
  s.poly([[33.2, 34.2], [40.6, 33], [41.6, 38.8], [34, 39.6]], cheese); s.edges(cheese); for (const [x, y] of [[36, 37.6], [39, 35]]) s.dot(x, y, cheese, 1);
  tube(s, [[31.4, 28.6], [32.4, 34.6], [36.4, 36.6]], 2.8, 2.3, fur); s.ell(37.4, 36.4, 1.9, 1.7, pink);
  /* the head on a short neck: the big round ear at the back of the skull, the long snout, the buck teeth */
  s.ell(31.6, 9.4, 4.2, 4.6, far);
  s.ell(37.4, 17.2, 6.6, 6.2, fur); s.poly([[39, 12.2], [49.2, 17.6], [50.6, 20], [48.4, 22.2], [39.4, 23.2]], fur); s.edges(fur); s.ell(42, 21.4, 4, 2.4, cream);
  s.ell(50.2, 19.6, 1.6, 1.4, pink); s.rect(45.6, 22, 1.8, 2.6, tooth);
  s.ell(34.4, 9.4, 4.6, 5.2, fur); s.ell(34.8, 9.8, 3, 3.6, pink);
  /* the thimble, a little too small, tipped back on the crown */
  s.poly([[34, 4.4], [41.2, 3.6], [42.2, 10], [35, 10.8]], gold); s.ell(37.6, 4, 3.6, 1.4, gold); s.poly([[33.4, 9.8], [42.6, 8.8], [42.8, 10.8], [33.6, 11.8]], gold, { flat: 1 });
  grain(s, gold, (x, y, l) => (y >= 4 && y <= 9 && (x + y) % 2 === 0 && x % 2 === 0 ? Math.max(1, l - 1) : null));
  /* form: the cloak as one hanging volume, the pear of the body lit from the top left with the belly nearest us, the
     thigh a ball, the head and snout lit, the head's shadow on the chest; the far side a step back; the reflected edge */
  F.vol(s, cloak, 16, 40, 10, 20, { max: 3 }); F.vol(s, fur, 26, 42, 10, 13); F.vol(s, cream, 32, 38.6, 3.4, 8.6, { lift: .12 }); F.vol(s, fur, 26.8, 48.4, 7.6, 6.8, { lift: .08, pad: .95 });
  F.vol(s, fur, 37, 16, 7, 6.6, { pad: 1 }); F.vol(s, fur, 44, 17.6, 6, 4, { lift: .1 }); F.cast(s, [fur, cream], 36, 25.4, 4, 1.8); F.cast(s, fur, 34.6, 13, 2.4, 2.6);
  F.cyl(s, gold, 34, 42, 3, 11); F.cast(s, fur, 30.6, 47, 1.4, 5);
  F.bounce(s, [fur, far, cloak, cream, pink, cheese]);
  s.outline();
  F.dab(s, 42.6, 15.4, 1.6, 1.5, '#5a4a3a'); F.gaze(s, 42.8, 15.5, { rx: .9, ry: 1.1, col: '#1a1a1a', light: '#ffffff' });
  F.ink(s, 48.6, 21.6, 50.2, 21.2, '#3a1a1a', .25);
  for (const [y, d] of [[19.2, -1.6], [20.6, 0], [22, 1.6]]) F.ink(s, 48.6, y, 57.4, y + d, '#e8dcc8', .2);
  s.dot(36.4, 33.6, s.mat('#e0403a'), 4);
  return s; };

/* ================= The Green Knight, in profile (the poem; docs/anatomy/humanoids.md tw_greenknight): the big man in his
   green coat at three heads, standing at ease: the chest deep and the waist slim, the spine's S (chest forward, the
   small of the back hollow), the coat's skirt to mid-thigh, the mantle hanging down his back from the shoulders; the near
   (right) arm hangs with the holly bough held forward of the thigh; the far (left) hand holds the great axe upright ahead
   of him, its butt on the floor and its bearded blade facing forward as high as his head. The green hair falls down his
   back, the beard juts forward over the chest; the near leg a half step ahead, the gold spurs at the heels. */
PROFILES.tw_greenknight = () => { const s = new P(64, 64), skin = s.mat('#b4dc86', { warm: '#f8ffe0' }), hair = s.mat('#3c7a28'), hairD = s.mat('#2a5a1a'), coat = s.mat('#2a7c56', { warm: '#e0ffc0' }), sleeve = s.mat('#2e8a5c'), far = s.mat('#226446'),
    mantle = s.mat('#1c4a3a'), fur = s.mat('#e6ead8', { cool: '#2a3a4a' }), hose = s.mat('#3e7430'), hoseF = s.mat('#2e5c24'), shoe = s.mat('#264a24'), gold = s.mat('#e0b840', { warm: '#fff4c0' }), wood = s.mat('#6a5630'),
    iron = s.mat('#6a7a6e'), steel = s.mat('#b8d0b8', { warm: '#ffffff' }), leaf = s.mat('#2e7a2e', { warm: '#d8ffb0' }), berry = s.mat('#d83030', { warm: '#ffd0c0' });
  const holly = (x, y, a, L = 3.4) => { const c = Math.cos(a), sn = Math.sin(a), pts = [];
    for (const [t, w] of [[0, 0], [.2, .9], [.35, .5], [.55, 1.1], [.72, .55], [.88, .9], [1, 0]]) pts.push([x + c * L * t - sn * w, y + sn * L * t + c * w]);
    for (const [t, w] of [[.88, .9], [.72, .55], [.55, 1.1], [.35, .5], [.2, .9]]) pts.push([x + c * L * t + sn * w, y + sn * L * t - c * w]);
    s.poly(pts, leaf); };
  /* the axe, upright ahead of him in the far hand, the blade forward */
  tube(s, [[41.4, 59.4], [40.6, 3]], 1.05, 1.05, wood); for (let y = 8; y < 58; y += 6.4) s.rect(39.8, y, 2.4, 1.2, iron, { flat: 2 });
  s.poly([[41.6, 4], [44.6, 3.4], [48, .8], [51, 1.2], [53, 5], [53.8, 10], [53.2, 15], [51.2, 19.4], [48.2, 22.4], [46, 21.6], [45.8, 16.6], [44.2, 12.4], [41.6, 12]], steel); s.edges(steel);
  s.poly([[39.4, 6.4], [35.6, 7.6], [39.4, 9.6]], steel); s.rect(39.2, 3.6, 3, 9.6, iron); s.line(47.2, 6.6, 49.2, 13.4, gold, 3); s.line(49.2, 13.4, 48.2, 18.6, gold, 3);
  /* the far arm: the forearm forward to the hand round the haft */
  tube(s, [[30.6, 31], [38.6, 33.6]], 2.6, 2.3, far); s.ell(40.4, 34.2, 1.8, 2.2, skin);
  /* the mantle down his back from the shoulders */
  s.poly([[26.6, 21], [22.4, 22.6], [18.8, 34], [17, 52.6], [27, 52.6], [24.6, 40], [25.4, 30]], mantle); s.poly([[17, 50.8], [26.6, 50.8], [27, 53], [16.8, 53]], fur);
  /* the far leg a little behind, carrying him */
  tube(s, [[29.4, 36], [28, 47]], 3.5, 2.9, hoseF); tube(s, [[28, 47], [25.8, 57.6]], 2.9, 2, hoseF); s.poly([[23.2, 56.4], [27.8, 56.4], [31.8, 58.4], [31.6, 59.6], [23.2, 59.6]], shoe);
  /* the trunk: the deep chest forward, the slim waist, the small of the back hollow; the skirt to mid-thigh */
  s.poly([[27.4, 32.6], [34.2, 32.6], [37.4, 44.2], [23.6, 44.2]], coat);
  s.poly([[25, 21.6], [33.4, 21], [36.6, 24.6], [36.2, 29.4], [34.2, 33.2], [27.4, 33.2], [26.2, 29.4], [24, 25.4]], coat); s.edges(coat);
  s.rect(27, 32, 7.6, 2.2, gold); s.ell(34.4, 33.1, 1, 1.6, gold); for (let x = 24.4; x < 37; x += 2.4) s.dot(x, 43.4, gold, 3);
  /* the near leg, a half step forward, the knee shown */
  tube(s, [[31.4, 36.2], [34.2, 47]], 3.6, 3, hose); tube(s, [[34.2, 47], [33.8, 57.6]], 3, 2, hose); s.ell(35, 46.8, 1.6, 1.8, hose); s.ell(32.6, 51, 1.6, 3, hose);
  s.poly([[31, 56.4], [35.8, 56.4], [40.2, 58.4], [40.2, 59.6], [31, 59.6]], shoe);
  /* the hood thrown back on the shoulders */
  s.ell(28.6, 22.4, 5.2, 2.8, fur);
  /* the near arm hanging, the holly bough held forward of the thigh */
  s.ell(30.4, 25, 3.6, 3.6, sleeve); tube(s, [[30.4, 25], [29.6, 31.2]], 3.2, 2.8, sleeve); tube(s, [[29.6, 31.2], [31.6, 37.2]], 2.8, 2.4, sleeve); s.poly([[29, 35.8], [33.2, 35], [33.6, 36.6], [29.4, 37.4]], fur, { flat: 3 }); s.ell(32.4, 38.8, 1.8, 2, skin);
  tube(s, [[33.4, 39.6], [38.6, 45.6], [41.6, 50.6]], .7, .45, wood); tube(s, [[37.6, 44.4], [36.6, 49.8]], .5, .4, wood); tube(s, [[40, 48], [44.6, 48.6]], .5, .4, wood);
  for (const [x, y, a] of [[34.6, 40.8, .2], [36.6, 42, 2.4], [38.6, 43.4, .5], [37.6, 46.4, 2], [40.6, 46.2, .9], [35.6, 47, 1.9], [42.6, 47.4, .1], [40.4, 50.2, 1.4], [36, 50, 1.5], [44, 50, .7], [42.8, 51.8, 1.2]]) holly(x, y, a);
  for (const [x, y] of [[37.8, 44.6], [38.6, 45.4], [37, 45.6], [40.8, 48.8], [41.6, 49.6], [36.8, 48.8]]) s.ell(x, y, .75, .75, berry);
  /* the head: the hair from the crown down the back to the shoulders, the face forward, the beard jutting over the chest */
  s.ell(30.4, 9.4, 7, 7.2, hair); s.poly([[23.6, 9], [28, 4], [29, 14], [28, 20], [27.4, 24.8], [25.8, 23.6], [24.4, 25], [23, 23.4], [21.8, 24.2], [22.6, 16]], hair);
  s.ell(32.8, 11.8, 5.2, 7.2, skin); s.poly([[36.6, 9.4], [39.4, 13.4], [37.2, 14.6]], skin); s.ell(30.2, 12.6, 1.3, 1.9, skin);
  s.poly([[30.4, 15.4], [36.2, 15.4], [38.2, 18.6], [37.8, 23.6], [35.6, 28.4], [32, 29.4], [29.8, 23.6], [29.6, 18]], hair); s.edges(hair); for (const [x0, x1] of [[33.2, 32.8], [35.6, 35.2]]) s.line(x0, 20.6, x1, 27.6, hairD, 1);
  s.ell(35.6, 16.8, 2, 1.6, skin); s.poly([[34.6, 15.6], [37.6, 15.2], [38.4, 18.2], [36.6, 17.2], [34.4, 17.2]], hairD);
  s.poly([[26, 4.4], [31.6, 1.6], [37, 4.4], [35.6, 6.6], [31, 4.6], [27.6, 6.4]], hair);
  /* form */
  F.vol(s, coat, 30, 27, 7, 7, { pad: 1.05 }); F.vol(s, coat, 30.4, 38.6, 8, 6.4); F.cast(s, [coat, fur], 34.6, 30.4, 3, 2.4); F.vol(s, mantle, 22, 38, 6, 16, { max: 2 });
  F.vol(s, hair, 29.4, 8, 7, 7.2); F.vol(s, hair, 33.4, 22, 4.6, 8, { lift: .1 }); F.vol(s, skin, 32.6, 10.8, 5.2, 7.2, { pad: 1 }); F.cast(s, skin, 33, 8.6, 5, 1.2);
  F.vol(s, sleeve, 30, 30, 4, 8, { lift: .05 }); F.cyl(s, hose, 28, 36.6, 36, 58); F.vol(s, hose, 34.6, 46.6, 1.8, 1.8, { lift: .25 }); F.cast(s, [hose, hoseF], 30.6, 44.8, 7, 1, 1);
  F.cyl(s, wood, 39.4, 42.4, 3, 59); F.vol(s, steel, 47, 9, 7, 10, { lift: .05 }); F.vol(s, fur, 28, 22, 5, 2.8, { lift: .1 });
  F.bounce(s, [skin, hair, coat, sleeve, far, mantle, hose, hoseF, shoe, fur, leaf]);
  s.outline();
  F.dab(s, 35.4, 11.8, 1.4, 1.2, '#4a6e34'); F.gaze(s, 35.8, 12, { rx: .8, ry: .95, col: '#d83a2a', core: '#901a14', light: '#fff0e0' });
  F.ink(s, 33.4, 9.8, 37.4, 10.4, '#2a4a1a', .5); F.ink(s, 35.6, 18.4, 38.2, 18, '#2a4a1a', .3);
  for (const [x0, y0, x1, y1] of [[27, 8, 24, 23], [29, 5, 26, 10], [33, 3.6, 31, 6]]) F.ink(s, x0, y0, x1, y1, '#2a5a1a', .2);
  for (const [x, y] of [[38.6, 45.2], [41.6, 49.4], [36.8, 48.6]]) F.dab(s, x - .2, y - .2, .25, .25, '#ffe0d0');
  for (const x of [23.8, 31.6]) { F.dab(s, x - .6, 58.2, .8, .8, '#e0b840'); F.ink(s, x - .6, 58.2, x + .6, 58.2, '#e0b840', .2); }
  return s; };

/* ================= The Keeper of the Lamp, in profile (owner, 12 Dec 2026: his giant size and proportions;
   docs/anatomy/humanoids.md tw_keeper, Part 1.4): the heavy old body in profile: the head small and carried a little
   ahead of the shoulders with a slight stoop, the trapezius sloping from the back of the cap to the shoulder, the barrel
   chest nearly as deep as it is wide and the belly forward and low; column legs, the near one a half step ahead. His far
   (left) arm is raised forward of him, the elbow out ahead of the chest and the lamp held up before his face to light
   the way; the near (right) arm hangs with the oil can. The pea coat to the hip, the cap's peak forward, the beard
   jutting from the jaw, the pipe. */
PROFILES.tw_keeper = () => { const s = new P(64, 64), coat = s.mat('#3a4a60'), coatD = s.mat('#283448'), sleeve = s.mat('#40526a'), far = s.mat('#324058'), skin = s.mat('#d8b8a0'), nose = s.mat('#e0907a'), beard = s.mat('#e8eaec', { cool: '#3a4a6a' }), cap = s.mat('#222a38'),
    brass = s.mat('#c8983a'), boot = s.mat('#2a2420'), trouser = s.mat('#4a4a52'), trouserF = s.mat('#3c3c44'), lamp = s.mat(['#6a4a10', '#f4c860', '#f4e08a', '#fff4c0', '#ffffff']), pipe = s.mat('#6a4428'), scarf = s.mat('#9a3a34');
  /* the far arm raised forward: the elbow ahead of the chest, the lamp held up before his face */
  tube(s, [[30.6, 23.6], [39.2, 21]], 3.4, 3.1, far); tube(s, [[39.2, 21], [44.2, 16.4]], 3.1, 2.7, far); s.ell(45, 15.4, 2.3, 2.2, skin);
  s.rect(40.8, 12.8, 8.4, 1.6, brass); s.rect(41.4, 6.8, 7.2, 6, lamp, { flat: 3 }); s.ell(45, 9.8, 2, 2.4, lamp, { flat: 4 }); s.line(41.2, 6.6, 41.2, 12.8, brass, 2); s.line(48.8, 6.6, 48.8, 12.8, brass, 2);
  s.poly([[40.6, 6.8], [45, 3.8], [49.4, 6.8]], brass); s.line(44.8, 6.8, 44.8, 12.8, brass, 2);
  /* the far leg a little behind, carrying him */
  tube(s, [[29, 35.6], [28.2, 46.4]], 4.2, 3.6, trouserF); tube(s, [[28.2, 46.4], [27, 56.6]], 3.6, 3.2, trouserF); s.poly([[23.6, 54.4], [30, 54.4], [33.4, 57.4], [33.4, 59.6], [23.2, 59.6]], boot);
  /* the coat: the back nearly straight with a slight stoop, the barrel chest and the belly forward and low, to the hip */
  s.poly([[23.4, 22.6], [29.6, 20.2], [35.6, 22.4], [38.4, 28], [40.2, 34.6], [39.6, 42.6], [22.4, 42.6], [21.6, 32]], coat); s.ell(33.4, 35, 6.8, 7.6, coat); s.edges(coat);
  s.poly([[33.6, 22.6], [36.6, 23.4], [37, 31], [35.4, 33.6]], coatD); for (const y of [26.6, 30.6, 34.6, 38.6]) s.ell(37.6 + (y > 30 ? 1.4 : 0), y, .9, .9, brass);
  s.rect(22.4, 41.6, 17.4, 1.2, coatD, { flat: 1 });
  /* the near leg a half step ahead, the knee shown; the boot broad */
  tube(s, [[31.4, 35.6], [33, 46.4]], 4.4, 3.8, trouser); tube(s, [[33, 46.4], [32.6, 56.6]], 3.8, 3.4, trouser); s.ell(34, 46.2, 2, 2, trouser);
  s.poly([[28.6, 54.4], [35.4, 54.4], [39.4, 57.2], [39.6, 59.6], [28.4, 59.6]], boot);
  /* the near arm hanging, the oil can in his fist */
  s.ell(29.4, 25, 4.2, 4, sleeve); tube(s, [[29.4, 25], [28.6, 30.8]], 3.6, 3.2, sleeve); tube(s, [[28.6, 30.8], [30, 36.6]], 3.2, 2.8, sleeve); s.ell(30.6, 38.4, 2.4, 2.2, skin);
  s.ell(30.6, 45, 4.2, 3.8, brass); s.rect(27.2, 40, 6.8, 2, brass); s.poly([[27.2, 40], [30.6, 38.4], [34, 40]], brass); tube(s, [[34.4, 44], [38.8, 40.4], [40.8, 39.6]], 1.1, .6, brass);
  /* the scarf, the head a little ahead of the shoulders: the cap's peak forward, the beard jutting from the jaw */
  s.ell(32.6, 21.6, 4.6, 2, scarf);
  s.ell(32.6, 12.6, 6, 6.8, skin); s.poly([[26.4, 8.6], [31, 8.6], [31.4, 12], [30.8, 17.6], [27.6, 18.4], [26.4, 14]], beard); s.ell(30.4, 13.4, 1.3, 1.8, skin); s.poly([[30.6, 15], [37.4, 14.4], [39.8, 18.4], [39, 23.6], [34.6, 27.4], [30.4, 25], [29.6, 19]], beard); s.edges(beard);
  s.ell(37.4, 17.2, 2.6, 1.6, beard); s.ell(38.4, 14.4, 1.8, 1.7, nose); s.ell(35, 10.8, 2.6, 1, beard, { flat: 3 });
  s.line(38, 18.6, 41.8, 19.8, pipe, 2); s.rect(41.4, 16.8, 2, 3, pipe);
  s.ell(32, 6, 7, 3, cap); s.rect(25.4, 5.6, 13.6, 3.4, cap); s.poly([[37, 9], [42.4, 9.4], [41.8, 10.8], [36.6, 10.8]], coatD); s.ell(37.6, 7, .8, 1.2, brass);
  /* form */
  F.vol(s, coat, 30, 31, 9, 12, { pad: 1.2 }); F.vol(s, coat, 34, 35, 6.8, 7.6, { lift: .12, pad: 1 }); F.vol(s, beard, 34.4, 20.6, 5, 7, { lift: .1 }); F.vol(s, beard, 28.6, 12.6, 2.6, 5); F.vol(s, skin, 32, 12, 6, 6.6, { pad: 1 });
  F.cast(s, [coat, coatD, scarf], 35, 25.4, 3.6, 2.4); F.cast(s, skin, 33, 10.8, 6, 1.2); F.vol(s, brass, 30, 44, 5, 4.4); F.vol(s, sleeve, 29, 30, 4, 7); F.vol(s, cap, 31, 6, 7, 3.4);
  F.cyl(s, trouser, 28, 37, 35, 55); F.vol(s, trouser, 33.6, 46.2, 2, 2, { lift: .2 }); F.cast(s, [trouser, trouserF], 31, 43.6, 7, 1, 1);
  F.bounce(s, [coat, coatD, sleeve, far, trouser, trouserF, boot, beard, brass, skin, scarf]);
  s.outline();
  F.dab(s, 35.8, 12.8, 1.2, 1.1, '#b89078'); F.gaze(s, 36, 13, { rx: .65, ry: .9, col: '#1e1418', light: '#ffffff' });
  for (const y of [26.6, 30.6, 34.6, 38.6]) F.dab(s, 37.4 + (y > 30 ? 1.4 : 0), y - .2, .3, .3, '#fff0b0');
  for (const a of [-1.6, -.9, -.2, .5]) for (let r = 6; r <= 10; r++) { const x = Math.round(45 + Math.cos(a) * r), y = Math.round(9.8 + Math.sin(a) * r); if (x < 64 && y >= 0 && s.get(x, y) == null) s.fix(x, y, r < 8 ? '#fff4b0' : '#e8c860'); }
  glint(s, [[43, 15], [44, 13]], '#a8b0c0'); glint(s, [[41, 41], [41, 43]], '#6ab8e0');
  return s; };

/* ================= Jarl Rimebeard, in profile (owner, 12 Dec 2026: a frost giant with heavy anatomy;
   docs/anatomy/humanoids.md tw_rimebeard, Part 1.4): the heavy body in profile: the head small, low and half a head
   ahead of the shoulder, the trapezius rising from the back of the helm under the mantle, the barrel chest as deep as it
   is wide and the belly low; the short column legs a little bent, the near one a half step ahead. The round shield is
   held out ahead of him on the far fist, so it is seen nearly edge-on, a tall lens with its boss and the frost on its
   rim; Avalanche lies over the near shoulder, the haft from the near fist at the chest, the snow-packed head behind
   his back. The beard juts forward and hangs in icicles; the helm's horns sweep up and forward. */
PROFILES.tw_rimebeard = () => { const s = new P(64, 64), fur = s.mat('#8a7a6a'), furL = s.mat('#a89a88'), mail = s.mat('#5a6a7a'), skin = s.mat('#c8b0a8', { cool: '#2a3a5a' }), far = s.mat('#a89090', { cool: '#2a3a5a' }), beard = s.mat('#d8ecf6', { cool: '#2a4a6a' }), ice = s.mat('#a8d8f0', { warm: '#ffffff' }),
    steel = s.mat('#b8c4cc', { warm: '#ffffff' }), horn = s.mat('#e0d4c0'), wood = s.mat('#7a5232'), leather = s.mat('#4a3424'), leatherF = s.mat('#3a2a1e'), gold = s.mat('#d8a840'), snow = s.mat('#eef6fa', { cool: '#5a7a9a' }), iron = s.mat('#6a7480');
  /* Avalanche's head behind his back, the haft over the near shoulder */
  tube(s, [[38.4, 30.6], [17.6, 10.6]], 1.4, 1.3, wood);
  s.poly([[10.6, 9.6], [17.4, 2.4], [24.4, 8.8], [17.6, 16]], iron); s.poly([[10, 8.8], [17.2, 1.4], [19.6, 3.6], [12.4, 11]], snow); s.edges(iron);
  for (const [x, y, h] of [[13.2, 13.2, 4.4], [16, 15.6, 5.2], [19, 15.6, 3.6]]) s.poly([[x - 1, y], [x, y + h], [x + 1, y]], ice);
  /* the far arm reaching forward, the shield on its fist seen nearly edge-on */
  tube(s, [[30, 24.4], [36, 32]], 4.6, 4.2, far); tube(s, [[36, 32], [43.6, 35]], 4.2, 3.8, far);
  /* the far leg a little behind */
  tube(s, [[29, 34], [27.6, 46]], 5.2, 4.8, leatherF); tube(s, [[27.6, 46], [26.4, 55]], 4.6, 4.2, leatherF); s.ell(26.4, 57.6, 6.6, 3.4, fur);
  /* the trunk: the mail over the barrel chest, the belly low, the skirt to mid-thigh, the belt under the belly */
  s.ell(32, 30, 11.4, 10.4, mail); s.poly([[22, 34], [41.6, 34], [42.4, 44.2], [20.6, 44.2]], mail); s.edges(mail);
  s.rect(21, 36, 21.6, 3.2, leather); s.rect(39.6, 35.4, 3.2, 4.4, gold);
  /* the near leg, a half step ahead, the knee shown */
  tube(s, [[33.4, 34], [35.4, 46]], 5.4, 5, leather); tube(s, [[35.4, 46], [35, 55]], 4.8, 4.4, leather); s.ell(36.6, 45.8, 2.6, 2.4, leather);
  s.ell(36.4, 57.6, 7, 3.4, fur); for (const x of [31.6, 35, 38.6]) s.line(x, 54.6, x + .8, 59.4, furL, 1);
  /* the fur mantle over the shoulders and down the back, the trapezius under it rising to the helm */
  s.poly([[19.6, 22], [26, 15.6], [34.6, 16.6], [39.6, 21.4], [38.4, 26.6], [30, 28], [21.4, 30.6]], fur); for (let i = 0; i < 6; i++) s.ell(21.4 + i * 3.4, 28.4 - i * .4 + (i % 2), 2.4, 3, i % 2 ? fur : furL);
  /* the near arm, long: the elbow down at the side, the forearm up to the fist on the haft at the chest */
  s.ell(30.6, 25, 5.2, 4.8, skin); tube(s, [[30.6, 25.6], [31.6, 35.2]], 5, 4.4, skin); tube(s, [[31.6, 35.2], [37.4, 30.4]], 4.4, 3.8, skin); s.ell(38.6, 30.4, 3.4, 3.2, skin); s.rect(28.6, 30.6, 5.6, 2.2, gold, { flat: 3 });
  s.line(38.2, 32.4, 40.2, 34.4, wood, 2);
  /* the shield ahead of him, nearly edge-on: the rim, a sliver of its painted face, the boss, frost and icicles */
  s.ell(46.6, 37, 3.4, 11, steel); s.ell(46, 37, 2.2, 9.6, wood); s.ell(48.6, 37, 2.4, 3, steel); s.ell(46.4, 26.8, 2.4, 1.6, ice, { flat: 3 });
  for (const [x, h] of [[44.6, 5], [46.6, 6.4], [48.4, 4]]) s.poly([[x - 1, 47], [x, 47.4 + h], [x + 1, 47]], ice);
  /* the head, small, low and ahead of the shoulder: the horned helm with its nasal, the beard jutting and frozen */
  s.ell(36.4, 14.6, 6, 7.6, skin);
  A.fineEach(s, 27, 3, 45, 12.6, (px, py, X, Y) => { const nx = (px - 36) / 7.6, ny = (py - 11.4) / 8; if (nx * nx + ny * ny <= 1) s.sf(X, Y, steel, A.sphere(nx, ny)); });
  s.rect(28.4, 10.6, 15.6, 2, steel); s.poly([[42.4, 10.6], [44.2, 10.6], [43.8, 17], [42.6, 17]], steel); s.dot(36, 5.6, gold, 4);
  tube(s, [[33.4, 8.6], [29.4, 4.6], [30, .8]], 2.2, .9, horn); tube(s, [[38.2, 7.4], [41.4, 3.2], [45.4, 1.6]], 2.3, .9, horn);
  s.poly([[36, 16.6], [43, 16.2], [45.4, 20.6], [44.6, 27], [41, 32.4], [36.6, 33.6], [34.4, 25]], beard); s.edges(beard); for (const x of [39, 42]) s.line(x, 20.6, x - .6, 30.6, beard, 1);
  for (const [x, y, h] of [[37.6, 32.6, 5.6], [40.4, 31.6, 5], [43, 28.6, 4.4]]) s.poly([[x - 1, y], [x, y + h], [x + 1, y]], ice);
  s.ell(41.6, 18.4, 3, 1.4, beard, { flat: 3 });
  /* form */
  F.cast(s, skin, 37, 12.6, 6, 1.6); F.cast(s, mail, 38, 34, 5, 3); F.vol(s, [fur, furL], 28, 22, 12, 8, { max: 3 }); F.vol(s, mail, 31, 29.4, 11.4, 10.4, { pad: .98 });
  grain(s, mail, (x, y, l) => ((x + y * 2) % 4 === 0 ? Math.max(1, l - 1) : null)); F.vol(s, wood, 45.6, 36, 2.4, 9, { lift: .05 });
  F.vol(s, skin, 31, 30, 5, 7); F.cyl(s, leather, 30, 41, 34, 55); F.vol(s, leather, 36, 45.6, 2.6, 2.4, { lift: .2 }); F.cast(s, [leather, leatherF], 32, 45, 9, 1.2, 1);
  F.vol(s, snow, 15, 5, 5, 3, { lift: .1 });
  F.bounce(s, [fur, furL, mail, skin, far, leather, leatherF, wood, steel, beard, iron]);
  s.outline();
  F.dab(s, 40.6, 14.4, 1.4, 1.2, '#3a2a28'); F.dab(s, 40.8, 14.5, .95, .9, '#6ac8ff'); F.dab(s, 40.5, 14.2, .45, .4, '#ffffff');
  F.ink(s, 38.4, 12.6, 42, 13.2, '#e8f4fa', .55);
  glint(s, [[5, 22], [60, 20], [3, 52], [58, 54], [8, 1]], '#e8f8ff');
  return s; };

/* ================= The Drowned Abbot, in profile (docs/anatomy/humanoids.md tw_abbot, Parts 1.5 and 1.6): the old
   body's posture: the upper back rounded into a hump, the head carried well ahead of the shoulders and low, the trunk
   leaning forward from the hips, the knees a little bent, his weight on the crozier planted ahead of him in the far
   (left) hand, the crook turned forward. The mitre seen side-on shows both its peaks, front and back, with the cleft
   between them and the lappets hanging behind; the chasuble hangs from the hump and the shoulders, front and back, over
   the arms; the wet alb to a dripping hem; the near (right) hand holds the censer out on its chain. */
PROFILES.tw_abbot = () => { const s = new P(64, 64), robe = s.mat('#3a5a52'), robeD = s.mat('#223832'), cope = s.mat('#5a3a4a'), bone = s.mat('#b8c8b4', { cool: '#1a3a3a' }), weed = s.mat('#3a8a5a'),
    gold = s.mat('#c8a848'), mitre = s.mat('#d8d0b0'), barn = s.mat('#e8e4d8'), hole = s.mat(['#081410', '#081410', '#0e1c18', '#0e1c18', '#0e1c18']), sleeve = s.mat('#44665c'), far = s.mat('#36564c');
  /* the crozier planted ahead of him, the crook turned forward */
  tube(s, [[47.4, 59.6], [46.4, 7.4]], 1.1, 1, gold); tube(s, [[46.4, 8.4], [46.8, 3.4], [50.4, 1.2], [54, 3], [54, 7], [51, 8]], 1.4, 1.1, gold); s.ell(46.4, 10.6, 1.8, 1.2, gold);
  /* the far arm reaching forward from under the chasuble to the crozier */
  tube(s, [[33.6, 31.6], [42, 32.6]], 2.4, 2.2, far); s.ell(46, 32.6, 2, 2.2, bone);
  /* the feet: the far one behind, the near one ahead */
  s.ell(26.4, 58.8, 3.4, 1.6, bone); s.ell(36.6, 58.8, 3.6, 1.6, bone);
  /* the wet alb, the knees bent forward under it, to a ragged hem trailing a little behind */
  const hem = []; for (let x = 41.4, i = 0; x >= 17.6; x -= 3.4, i++) hem.push([x, i % 2 ? 56.6 : 58.8]);
  s.poly([[26, 27], [36, 27], [37.4, 40], [39.6, 47.6], [41.4, 58.8], ...hem, [17.6, 58.8], [21, 46], [22.4, 36]], robe); s.edges(robe);
  for (const [x0, x1] of [[25, 23.4], [31, 31.6]]) s.line(x0, 48, x1, 56.6, robeD, 1); s.line(33.6, 45.4, 39.4, 48, robeD, 1);
  /* the chasuble from the hump and the shoulder, falling front and back over the arms */
  s.poly([[22.4, 26.6], [25.6, 21.4], [31.6, 20.4], [36.6, 23.6], [38.6, 30], [39.4, 44.6], [34, 47.6], [25.6, 47.4], [19.6, 45.6], [20.4, 34]], cope); s.edges(cope);
  s.poly([[36.4, 24], [38.4, 30], [39.2, 44.6], [37, 45.6], [36.2, 30.6], [34.6, 25]], gold);
  for (const [x, y, l] of [[21, 44.6, 10], [28, 47.4, 8], [36, 46.6, 9]]) tube(s, [[x, y], [x + 1, y + l / 2], [x - 1, y + l]], .9, .5, weed);
  /* the near hand from under the chasuble, the censer held out on its chain */
  tube(s, [[33.4, 38.6], [37.4, 40.6]], 2.4, 2.2, sleeve); s.ell(38.6, 41, 2, 2, bone);
  for (let y = 43; y <= 47; y++) s.dot(39 + (y % 2), y, gold, 3);
  s.ell(39.4, 51, 4.2, 3.6, gold); s.rect(36.4, 47.2, 6, 2, gold); s.poly([[36.4, 47.2], [39.4, 44.4], [42.4, 47.2]], gold); for (const x of [37.4, 39.4, 41.4]) s.dot(x, 51, hole, 2);
  /* the lappets of the mitre hanging behind the neck */
  tube(s, [[32.4, 12.6], [30.8, 18.6], [30.4, 23]], .9, .8, mitre); tube(s, [[33.6, 12.6], [32.4, 18], [32.6, 22]], .9, .8, weed);
  /* the head, carried low and well ahead of the shoulders: the drowned face, the jaw fallen open */
  s.ell(36.8, 17, 5.6, 6.8, bone); s.ell(40.4, 21.6, 2.8, 2.6, bone); s.poly([[40.6, 14.6], [43.4, 17.6], [41, 18.6]], bone);
  for (const [x, y] of [[36.6, 19.4], [35, 17.4]]) s.dot(x, y, barn, 4);
  /* the mitre side-on: both peaks, front and back, the cleft between, the circlet */
  s.poly([[31.6, 12.6], [31.6, 7], [33.4, 2.2], [36.6, 6.4], [38.6, 1.6], [42, 7.2], [42, 12.6]], mitre); s.edges(mitre); s.rect(31.6, 10.6, 10.4, 2, gold, { flat: 3 });
  s.line(33.4, 3.4, 33.2, 10.6, gold, 2); s.line(38.6, 2.8, 39.2, 10.6, gold, 2);
  tube(s, [[41.4, 7.4], [43.6, 11], [43.2, 15.4]], .9, .6, weed);
  /* form */
  F.vol(s, robe, 28, 44, 12, 16); F.vol(s, cope, 28.6, 33, 11, 14, { lift: .08 }); F.vol(s, bone, 36.4, 16.4, 5.6, 6.8);
  F.cast(s, bone, 37, 13.6, 5.6, 1.6); F.cast(s, cope, 35, 24, 3, 2); F.vol(s, mitre, 36.6, 7, 6, 6); F.vol(s, gold, 38.6, 50, 4.2, 3.6);
  F.bounce(s, [robe, robeD, cope, bone, mitre, sleeve, far]);
  s.outline();
  F.dab(s, 39.6, 16, 1.6, 1.8, '#0e1c18'); F.dab(s, 39.8, 16.4, .75, .95, '#3ac8a0'); F.dab(s, 39.5, 16, .4, .45, '#e0fff4');
  F.dab(s, 41.6, 22.4, 1.2, 1.6, '#0e1c18'); F.dab(s, 42.4, 21, .45, .5, '#c8d4c0');
  glint(s, [[38, 56], [40, 57], [37, 58], [39, 59], [36, 60], [41, 60], [38, 61], [35, 61], [40, 62]], '#9ab8b0'); glint(s, [[39, 57], [38, 59]], '#c8dcd8');
  for (const [x, y] of [[44, 17], [48, 13], [43, 3], [26, 8]]) glint(s, [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], '#9af0d0');
  glint(s, [[20, 60], [30, 60], [42, 61]], '#6ab8c8');
  return s; };

/* ================= Forge-Mother Ashka, in profile (docs/anatomy/humanoids.md tw_ashka, Part 1.4): the heavy smith in
   profile: the chest deep, the belly forward under the apron, the back of the neck thick; the legs set in a wide
   stance, the near one forward, the knees a little bent and shown. The near (right) arm is cocked for the blow from a
   lifted shoulder: the elbow up and back above the shoulder, the fist up behind the head, choked up on the sledge with
   its head high; the far (left) arm reaches forward and down with the tongs, the billet held out ahead of her. The apron
   hangs from the neck strap and the waist tie; the flame hair rises from the crown and sweeps back. */
PROFILES.tw_ashka = () => { const s = new P(64, 64), skin = s.mat('#8a4a3a', { warm: '#ffd0a0' }), far = s.mat('#743c30', { warm: '#ffc090' }), hair = s.mat('#e0602a', { warm: '#ffe080' }), apron = s.mat('#6a4430'), shirt = s.mat('#a8a090'), trouser = s.mat('#4a3a34'), trouserF = s.mat('#3a2e2a'),
    boot = s.mat('#2e221c'), glove = s.mat('#3a2a20'), iron = s.mat('#5a5a66', { warm: '#d8e0ff' }), wood = s.mat('#7a5232'), brass = s.mat('#c8a04a'), lens = s.mat('#8ad0e0', { warm: '#ffffff' }), strap = s.mat('#4a2e20'),
    hot = s.mat(['#6a1800', '#ff6a1a', '#ffb040', '#ffe080', '#ffffff']);
  /* the far leg back, the far arm forward and down with the tongs, the billet held out ahead */
  tube(s, [[29.4, 35.4], [26.4, 46.4]], 4.4, 4, trouserF); tube(s, [[26.4, 46.4], [23.6, 56.4]], 3.8, 3.2, trouserF); s.poly([[19, 54.4], [26.6, 54.4], [30, 57.4], [30, 59.6], [18.6, 59.6]], boot);
  tube(s, [[33.4, 25], [38.6, 31]], 4.4, 4, far); tube(s, [[38.6, 31], [42.6, 36.4]], 4, 3.6, far); s.ell(44, 37.8, 3.2, 3, glove);
  s.line(45, 39.4, 53, 43.6, iron, 2); s.line(44.4, 40.6, 52, 45, iron, 1); s.rect(51.6, 42, 10.4, 4, hot, { flat: 3 }); s.line(51.6, 42, 61.6, 42, hot, 4);
  /* the body: the deep chest and the belly forward in the shirt, the broad back */
  s.ell(31.4, 30.4, 8.6, 10, shirt); s.poly([[24, 23.6], [36, 22.6], [39.6, 30], [39.4, 37], [23.4, 37], [22.6, 30]], shirt);
  /* the near leg forward, the knee shown */
  tube(s, [[32.6, 35.4], [36.2, 46.2]], 4.6, 4.2, trouser); tube(s, [[36.2, 46.2], [36.4, 56.4]], 4, 3.4, trouser); s.ell(37.4, 46, 2.4, 2.2, trouser);
  s.poly([[32.4, 54.4], [39.6, 54.4], [43.4, 57.4], [43.6, 59.6], [32, 59.6]], boot);
  /* the apron: the strap from the neck, the bib over the chest, the tie at the waist, falling to the knee in front */
  s.poly([[34.6, 23.6], [38.4, 24.4], [40.4, 31.4], [41.6, 36], [43.4, 47.6], [30.6, 47.6], [33.4, 36], [33.6, 28]], apron); s.edges(apron);
  s.line(33, 18.4, 35, 24, strap, 2); s.rect(23.4, 33.4, 18.2, 1.8, strap); s.ell(23.6, 34.6, 1.6, 2.4, strap); s.dot(37, 24.6, brass, 4); s.dot(42.6, 46.4, brass, 4);
  for (const [x, y] of [[37, 31], [39, 44], [35, 40]]) s.dot(x, y, apron, 0);
  /* the near arm cocked for the blow: the elbow up and back above the shoulder, the fist up behind the head */
  tube(s, [[28.6, 22.4], [23, 15.4]], 4.8, 4.4, skin); s.ell(23.6, 17.2, 4, 3.6, skin); tube(s, [[23, 15.4], [24.6, 8.6]], 4.4, 3.8, skin); s.ell(24.8, 7.4, 3.4, 3, glove);
  tube(s, [[25, 5.6], [24, 25]], 1.1, 1.2, wood); s.rect(16.4, .4, 17, 6.4, iron); s.rect(31.4, 1.2, 2, 4.8, hot, { flat: 3 }); s.rect(16.4, .4, 2, 6.4, iron, { flat: 1 });
  s.ell(29, 23.6, 4.4, 4, shirt);
  /* the head: the flame hair rising from the crown and sweeping back, the goggles up on the brow, the strong jaw */
  for (const [x, y, h, d] of [[27.4, 8, 8, -2], [31, 5, 9, -1], [34.6, 5, 8, 0], [37.4, 7.4, 6, .6]]) s.poly([[x - 2.6, y + 3], [x + d, y - h + 3], [x + 2.6, y + 3]], hair);
  s.ell(31.6, 9.6, 7.4, 5.2, hair); s.ell(33.6, 14, 5.8, 7.2, skin); s.poly([[37.6, 12], [40.4, 15.2], [38.4, 16.4]], skin); s.ell(36, 19.6, 2.6, 1.6, skin); s.ell(29.6, 14.6, 1.4, 3.4, hair);
  s.poly([[28, 8.4], [38.6, 7.4], [38.8, 9.2], [28.2, 10.2]], strap); s.ell(37.6, 8.4, 1.6, 2.2, brass); s.ell(38.2, 8.4, .8, 1.3, lens);
  /* form */
  F.vol(s, apron, 37, 38, 6, 12, { lift: .05 }); F.vol(s, shirt, 31, 29, 9, 9); F.cast(s, [shirt, apron], 36, 23.4, 3, 2); F.cast(s, skin, 34, 10.8, 5.8, 1.2);
  F.vol(s, skin, 33, 13, 5.8, 7.2, { pad: 1 }); F.vol(s, skin, 24, 14, 5, 8, { lift: .15 }); F.vol(s, shirt, 28.4, 23, 4.4, 4, { lift: .1 });
  F.cyl(s, trouser, 31.6, 41, 46, 56); F.vol(s, trouser, 37, 45.8, 2.4, 2.2, { lift: .2 }); F.cast(s, [trouser, trouserF], 32, 48.6, 8, 1, 1);
  F.bounce(s, [skin, far, apron, shirt, trouser, trouserF, boot, glove, hair]);
  s.outline();
  F.dab(s, 36.6, 13.8, 1.3, 1.2, '#5a2a20'); F.gaze(s, 36.8, 14, { rx: .7, ry: .95, col: '#ffb030', core: '#c86a10', light: '#ffffff' });
  F.ink(s, 35, 12, 38, 11.4, '#3a1a10', .45); F.ink(s, 37.2, 18.4, 39.2, 18.2, '#3a1a10', .3); F.dab(s, 35.4, 16.2, .3, .3, '#6a3020');
  glint(s, [[50, 40], [53, 39], [57, 40], [51, 37], [61, 41], [55, 36], [15, 3], [14, 5]], '#ffd060'); glint(s, [[49, 41], [54, 38], [59, 39]], '#ffffff');
  return s; };

/* ================= The Last Bellringer, in profile (owner, 12 Dec 2026: his giant size and proportions;
   docs/anatomy/humanoids.md tw_bellringer, Parts 1.4 and 1.5): the old body's posture on a giant's frame: the upper
   back rounded into a hump, the head carried low and well ahead of the shoulders, the trunk leaning forward from the hips,
   the knees a little bent under the habit, the near sandal a step ahead. The near (right) arm is raised to cup a hand
   behind the ear, the upper arm out toward us and the elbow below the hand; the far (left) arm holds the great bell up
   ahead of him by its handle. The beard hangs forward from the chin, the cowl lies in a roll over the hump. */
PROFILES.tw_bellringer = () => { const s = new P(64, 64), robe = s.mat('#b8a888'), robeD = s.mat('#8a7a5a'), skin = s.mat('#e0c8a8'), beard = s.mat('#f0ece0', { cool: '#4a4a6a' }), brass = s.mat('#d0a448', { warm: '#fff0b0' }),
    iron = s.mat('#4a4a52'), wood = s.mat('#6a5a3a'), rope = s.mat('#a08050'), sleeve = s.mat('#c2b294'), far = s.mat('#a49474');
  const { column } = A.bossKit;
  /* the far arm reaching forward and up to the bell's handle */
  tube(s, [[33.4, 24], [40.6, 25]], 3.4, 3.2, far); tube(s, [[40.6, 25], [45.6, 16.6]], 3.2, 2.6, far); s.ell(46.6, 13.6, 2.8, 2.6, skin);
  /* the bell, held up ahead of him by its handle */
  s.rect(44.8, 4.4, 3.6, 13.6, wood); s.ell(46.6, 4.6, 2.2, 1.6, wood);
  s.ell(46.6, 22.4, 6.6, 4.4, brass); s.poly([[40, 22.4], [53.2, 22.4], [54.6, 31], [58.4, 36.2], [34.8, 36.2], [38.6, 31]], brass); s.rect(34.6, 35.4, 24, 2, brass);
  column(s, brass, 46.6, 12); s.line(34.8, 36.4, 58.2, 36.4, brass, 1); s.line(39, 28.4, 54.2, 28.4, brass, 1); s.ell(46.6, 39.2, 2.2, 2, iron);
  /* the habit: from the hump and the shoulders, the trunk leaning forward, to the ankles; folds over the bent knees */
  s.poly([[21.6, 25.4], [25.4, 19.6], [31.6, 19], [36, 23.4], [36.4, 32], [38.4, 44], [41, 57.4], [17, 57.4], [18.4, 44], [19.4, 34]], robe); s.edges(robe);
  for (const [x0, x1] of [[23, 21.4], [29, 28.6]]) s.line(x0, 36, x1, 56.6, robeD, 1); s.line(33.4, 42, 38.6, 45, robeD, 1);
  s.ell(25.4, 58.6, 4, 1.6, skin); s.line(21.6, 58.6, 29, 58.6, wood, 2); s.ell(36.4, 58.6, 4.4, 1.6, skin); s.line(32.4, 58.6, 40.8, 58.6, wood, 2);
  s.poly([[19.2, 31.6], [36.4, 31.6], [36.4, 33.8], [19, 33.8]], rope); tube(s, [[35.6, 34], [37, 41], [36.4, 46]], 1, .8, rope); s.ell(36.4, 47, 1.6, 1.6, rope);
  /* the cowl in a roll over the hump */
  s.ell(27.6, 21.6, 7, 3.8, robeD);
  /* the head, low and well ahead of the shoulders: the bald crown, the fringe, the ear, the beard hanging forward */
  s.ell(34.4, 13.4, 6, 6.8, skin); s.ell(30.6, 12.4, 2.4, 3.4, beard); s.ell(31.6, 14, 1.6, 2.6, skin); s.poly([[38.6, 12], [41.4, 15.6], [39.4, 16.6]], skin);
  s.poly([[33, 16.6], [39.6, 16.6], [41, 20.6], [40, 28.6], [37.6, 33.6], [34.8, 27], [33, 20.6]], beard); s.edges(beard); s.ell(38.4, 18.4, 2.6, 1.4, beard);
  for (const x of [36.6, 38.6]) s.line(x, 21, x - .4, 29.6, beard, 1); s.ell(37, 11.6, 2, 1, beard, { flat: 3 });
  /* the near arm raised to cup a hand behind the ear: the upper arm out toward us, the elbow below the hand, the wide
     sleeve hanging from it, the forearm bare */
  s.ell(29.4, 24.6, 4.4, 4.2, sleeve); tube(s, [[29.4, 24.4], [28.6, 22.2]], 3.6, 3.4, sleeve); s.poly([[25.4, 21.6], [32.4, 21.4], [31, 29.6], [26, 28]], sleeve);
  tube(s, [[28.6, 21.6], [30.4, 14.6]], 2.2, 1.8, skin); s.ell(30.6, 13.2, 2, 2.4, skin);
  /* form */
  F.vol(s, robe, 27, 40, 11, 19); F.vol(s, robeD, 27, 21, 7, 3.8, { max: 3 }); F.vol(s, skin, 33.6, 12.4, 6, 6.8, { pad: 1 }); F.vol(s, beard, 37.4, 24, 4, 9, { lift: .1 });
  F.cast(s, robe, 36, 34.6, 3, 2); F.vol(s, sleeve, 29, 24, 4, 6, { lift: .1 });
  F.bounce(s, [robe, robeD, skin, beard, brass, sleeve, far]);
  s.outline();
  F.dab(s, 37.6, 13.2, 1.1, 1, '#b89878'); F.gaze(s, 37.8, 13.4, { rx: .6, ry: .85, col: '#3a5a8a', light: '#ffffff' }); F.ink(s, 39.2, 18, 40.6, 17.8, '#6a4a3a', .25);
  const ring = (cx, cy, r, a0, a1) => { const p = []; for (let a = a0; a <= a1; a += .12) p.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]); glint(s, p.filter(([x, y]) => s.get(x, y) == null), '#bfe8ff'); };
  ring(46.6, 32, 14, -.4, .9); ring(46.6, 32, 18, -.2, .6);
  return s; };

/* ================= The King's Shadow, in profile (docs/anatomy/humanoids.md tw_shadow, Part 1.6): the crowned shade
   side-on: the head with its crown ring (one eye burning), the shoulder corner under a spiked pauldron, the chest and
   back drawn in at the waist under the cloth, the robe falling from the shoulder in long pipe folds and pooling behind
   it on the floor as a train of slack folds and tendrils. The near (right) arm is raised forward with the flame of night
   above the hand, the sleeve wound round the forearm; the far (left) hand holds the long thin blade down and forward.
   The eclipse burns behind its head. */
PROFILES.tw_shadow = () => { const s = new P(64, 64), sh = s.mat(['#9a7aff', '#211a38', '#3a2e5a', '#54447e', '#6e5aa0']), dk = s.mat(['#7a5ad8', '#120e20', '#1e1830', '#2c2446', '#3c3260']),
    crown = s.mat(['#3a2a6a', '#5a4a8a', '#7a6ab0', '#b8a0f0', '#e8d8ff']), glow = s.mat(['#2a1050', '#8a4aff', '#b08aff', '#e0d0ff', '#ffffff']), shF = s.mat(['#8a6af0', '#1a1430', '#2e2448', '#423866', '#544a80']);
  const { fineEach } = A.bossKit;
  /* the eclipse behind the head */
  fineEach(s, 18, 0, 48, 30, (px, py, X, Y) => { const d = Math.hypot(px - 32, py - 13); if (d <= 10) s.sf(X, Y, dk, 2); else if (d <= 11.6) s.ff(X, Y, d < 10.8 ? '#e0d0ff' : '#8a4aff'); });
  /* the far arm: the hand forward, the long thin blade held down and forward */
  tube(s, [[30.6, 27], [35.4, 33]], 2.8, 2.4, shF); tube(s, [[35.4, 33], [39.6, 37]], 2.4, 2.2, shF);
  s.poly([[39.6, 39.6], [42.6, 38.4], [54.6, 60.6], [51.6, 61.4]], dk); s.edges(dk); s.poly([[38.6, 37], [43.6, 39.6], [42.8, 41.2], [37.8, 38.6]], crown); s.ell(40.4, 38.4, 2, 1.8, dk);
  /* the pool on the floor and the train of slack folds behind */
  s.ell(30, 60.4, 22, 2.4, dk, { flat: 1 });
  s.poly([[9, 55.6], [40, 56], [45.6, 60.4], [41, 61.2], [37, 59.4], [32, 61.4], [27, 59.4], [22, 61.4], [17, 59.4], [12, 61.2], [6, 61], [3, 59.2]], sh);
  /* the robe from the shoulder: the chest and back drawn in at the waist, long pipe folds to the floor, the train behind */
  s.poly([[26.4, 22.4], [35.6, 22.6], [37.2, 30], [35.6, 36.6], [38, 46], [40.6, 57], [9, 57], [16.4, 48], [22.6, 38], [26.2, 36.6], [25, 30]], sh); s.edges(sh);
  for (const [x0, x1] of [[33, 36], [29.4, 29], [26, 20], [24, 13]]) s.line(x0, 38, x1, 57, dk, 2); s.line(26.4, 36.4, 35.4, 36.4, dk, 1);
  /* the pauldron on the near shoulder, its spike swept back */
  s.poly([[27, 25], [23, 15.4], [33.4, 24]], dk); s.ell(31, 25, 5, 3.8, sh);
  /* the near arm raised forward, the sleeve wound round the forearm, the flame above the hand */
  tube(s, [[31.4, 26.4], [37.6, 21.4]], 3, 2.6, sh); tube(s, [[37.6, 21.4], [41.6, 14.4]], 2.6, 2.2, sh); for (const [y, x] of [[19.6, 39], [17.4, 40.2]]) s.line(x - 1.8, y - .6, x + 1.8, y + 1, dk, 1);
  s.ell(42.2, 13, 2.2, 2.2, dk); s.ell(42.6, 6.6, 3.4, 3.8, glow); s.poly([[39.6, 5.6], [42.6, -1.4], [45.6, 5.6]], glow);
  /* the head, side-on: smooth, the crown ring, one eye */
  s.ell(32.6, 14, 5.6, 7.2, dk); s.ell(36.4, 16.4, 2.4, 3, dk); s.rect(26.8, 6.4, 11.8, 2, crown); for (const [x, h] of [[27.4, 4], [30.4, 3], [33.4, 6.4], [36.6, 3.6]]) s.poly([[x - 1.2, 7.4], [x, 7.4 - h], [x + 1.2, 7.4]], crown);
  /* form */
  F.vol(s, sh, 27, 40, 13, 22); F.vol(s, sh, 30.4, 29, 6, 7, { lift: .05 }); F.vol(s, sh, 30.4, 24.4, 5, 3.8, { lift: .1 }); F.vol(s, dk, 32, 13, 5.6, 7.4, { pad: 1 });
  F.cast(s, sh, 34, 23.4, 3, 1.8); F.bounce(s, [sh, dk, shF]);
  s.outline();
  F.dab(s, 36.2, 13.8, 1.3, 1.1, '#8a4aff'); F.dab(s, 36.3, 13.7, .8, .65, '#e0d0ff'); F.dab(s, 36, 13.5, .35, .35, '#ffffff');
  for (const x of [27.4, 33.4]) s.dot(x, 7.4 - (x === 33.4 ? 6.4 : 4), glow, 4);
  glint(s, [[6, 30], [58, 20], [8, 44], [56, 46], [48, 6], [4, 22]], '#b08aff'); glint(s, [[42, 0], [41, 3]], '#ffffff');
  return s; };

for (const [id, f] of Object.entries(PROFILES)) { const g = () => A.fineFinish(f()); g.hand = true; g.profile = true; A.BIG_VIEWS.side[id] = g; }
A.PROFILES_BOSS = () => Object.keys(PROFILES);
})();
