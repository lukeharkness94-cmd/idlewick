/* Idlewick pixel art: 64 x 64 side drawings for the big ordinary creatures (stage 10, owner, 29 Nov 2026: "the final
   stage 10" and "all creatures, monsters and the main character should use the same pixel count, just blown up or down
   to represent. I like the count for the creatures"). A creature taller or longer than the hero was drawn at 32 x 32 and
   blown up past the hero's own scale to stand its real size, so its pixels came out chunkier than everyone else's
   (DQ.realScaleReport and the fight stage's scale: the troll at twice the hero's pixel size). Drawn here at 64 x 64, they
   stand the same real size at half the scale, so their pixels match the hero's and the other creatures'.
   Side views only, facing right (the fight stage mirrors them to face the hero; hunting and capture scenes use them
   too); menus, cards and the field guide keep the 32 x 32 front views. Each keeps its creature's character and palette
   from the 32 x 32 drawing, designed afresh with the bosses' painter and the hand kit (js/pixel_bosses.js A.BossPainter,
   js/pixel_hand_1.js A.HAND): five-step ramps with cool shadows and warm lights, sphere-lit masses, tubes lit as
   cylinders, the selective outline, then the face. Feet on row 61 with the outline below; fliers hover (o.flies).
   Everything is original and drawn in code. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.HAND || !A.BIG_VIEWS) return;
const P = A.BossPainter, { mat, tube, glint, dots, slab, eye, relight, rim, contact, swap, grain } = A.HAND;
const pane = () => new P(64, 64);
const fixed = (s, a) => s.mat(a);
/* hair or fur texture: every so often a pixel of a material steps down a shade (or up), on a seeded pattern */
/* at the fine detail the pattern runs over fine pixels, two tall, so the coat shows hair-fine strands (same density) */
const strand = (s, x, y, fx, fy) => { const K = s.K || 1; return K > 1 ? [Math.floor((fx + .5) * K), Math.floor((fy + .5) * K / 2)] : [x, y]; };
const fur = (s, m, k = 7, up = false) => grain(s, m, (x, y, l, fx, fy) => { if (!(l > 0)) return null; const [X, Y] = strand(s, x, y, fx, fy); return ((X * 13 + Y * 7 + (X * Y) % 5) % k === 0) ? (up ? Math.min(4, l + 1) : Math.max(1, l - 1)) : null; });
const eyes2 = (s, x, y, col, o = {}) => { if (s.K > 1) { const K = s.K, cr = Math.max(.3, .9 / K); /* a round iris with its catch-light on the fine grid */
    A.fineEach(s, x, y, x + 2, y + 2, (px, py, X, Y) => { const nx = px - x - 1, ny = py - y - 1, d = nx * nx + ny * ny; if (d > 1) return; const hl = (px - x - .62) ** 2 + (py - y - .62) ** 2 <= cr * cr; s.ff(X, Y, hl ? A.mix(col, '#ffffff', .55) : nx + ny > .55 ? A.mix(col, '#2a1010', o.deep || .35) : col); }); return; }
  s.fix(x, y, A.mix(col, '#ffffff', .55)); s.fix(x + 1, y, col); s.fix(x, y + 1, col); s.fix(x + 1, y + 1, A.mix(col, '#2a1010', o.deep || .35)); };

/* ================= Mountain troll: hunched, mossy, dragging a club ================= */
const troll = () => { const s = pane(), hide = mat(s, '#8a9a78', { cool: '#1a1838' }), dark = mat(s, '#5f6e52'), belly = mat(s, '#a8b48e'), moss = mat(s, '#5f8a3c', { warm: '#e8ffb0' }), club = mat(s, '#7a5232'), clubD = mat(s, '#5a3a22'),
    strap = mat(s, '#6a4a30'), tusk = mat(s, '#efe2c4'), nail = mat(s, '#3a3428'), stone = mat(s, '#8a8a8e');
  /* far leg and far arm, a shade darker */
  tube(s, [[22, 42], [20, 52], [21, 58]], 5, 4.2, dark); s.ell(21, 60, 6, 2.4, nail, { flat: 1 });
  tube(s, [[22, 22], [14, 34], [12, 46], [14, 52]], 4.4, 3.6, dark); s.ell(14, 53, 4, 3.4, dark);
  /* the hunched body: a hump of back, a pot belly */
  s.ell(29, 30, 17, 15, hide); s.ell(24, 20, 11, 9, hide); s.ell(36, 37, 10, 9, belly); relight(s, hide, 26, 24, 20, 18);
  /* the near leg, short and thick */
  tube(s, [[34, 42], [36, 51], [35, 58]], 5.6, 4.6, hide); s.ell(36, 60, 7, 2.4, nail, { flat: 1 }); for (const x of [32, 36, 40]) s.set(x, 61, nail, 3);
  /* a loincloth of hide on a strap */
  s.poly([[20, 40], [42, 42], [40, 50], [34, 48], [28, 51], [22, 47]], strap); s.edges(strap); s.line(18, 40, 44, 42, clubD, 2);
  /* the club: a knotted trunk, its head on the ground in front */
  tube(s, [[44, 40], [52, 50], [56, 56]], 2.2, 3, club); s.ell(56, 56, 6, 5, club); for (const [x, y] of [[53, 53], [58, 54], [56, 59], [60, 57]]) s.set(x, y, clubD, 1); s.set(54, 52, club, 4); s.set(55, 52, club, 4);
  /* the near arm, long, its fist round the club */
  tube(s, [[36, 22], [42, 32], [45, 40]], 4.8, 4, hide); s.ell(45, 42, 4.4, 3.8, hide); for (const x of [43, 45, 47]) s.set(x, 45, nail, 1);
  /* moss and lichen on the back, a stone or two grown in */
  swap(s, hide, moss, (x, y) => y < 22 + Math.sin(x / 3) * 3 && x < 34 && (x + y) % 3 !== 0); fur(s, moss, 4, true);
  s.ell(18, 14, 2, 1.6, stone); s.ell(28, 12, 1.6, 1.3, stone); dots(s, [[24, 25], [15, 27], [31, 18]], moss, 3);
  /* the head, thrust forward and low: a heavy brow, a great nose, an underbite with tusks */
  s.ell(48, 22, 9, 8, hide); s.ell(50, 28, 7, 4, hide); s.ell(57, 24, 3.6, 3.2, hide); s.ell(41, 17, 2.4, 3.6, dark); s.poly([[39, 14], [35, 9], [42, 15]], dark);
  s.poly([[42, 17], [55, 16], [55, 19], [43, 19]], dark); relight(s, hide, 34, 26, 26, 22);
  s.outline();
  s.poly([[51, 31], [52, 26], [54, 31]], tusk); s.poly([[55, 31], [56, 27], [57, 31]], tusk); s.line(48, 31, 57, 31, nail, 0);
  eyes2(s, 51, 20, '#f6d24a'); s.set(50, 19, dark, 0); s.set(51, 19, dark, 0); s.set(52, 19, dark, 0); s.set(59, 25, nail, 1);
  glint(s, [[19, 13], [29, 11]], '#c8c8cc'); return s; };

/* ================= Yeti: white fur, a blue-grey face, long arms ================= */
const yeti = () => { const s = pane(), furM = mat(s, '#e8eef2', { cool: '#2a3a5a', warm: '#ffffff' }), furD = mat(s, '#b8c6d2', { cool: '#1a2a4a' }), skin = mat(s, '#7a8aa8'), mouth = fixed(s, ['#1a0c14', '#2a1020', '#5a2030', '#7a3040', '#7a3040']), fang = mat(s, '#f8f4ea'), claw = mat(s, '#3a4458');
  tube(s, [[24, 44], [22, 53], [23, 58]], 5, 4.4, furD); s.ell(23, 60, 6, 2.4, skin, { flat: 1 });
  tube(s, [[26, 18], [18, 30], [16, 44]], 4.6, 4, furD); s.ell(16, 46, 4, 3.6, skin);
  s.ell(31, 32, 15, 16, furM); s.ell(30, 18, 11, 8, furM); s.ell(36, 36, 8, 9, furM);
  tube(s, [[36, 44], [38, 52], [37, 58]], 5.6, 4.6, furM); s.ell(38, 60, 7, 2.4, skin, { flat: 1 }); for (const x of [35, 39, 43]) s.set(x, 61, claw, 2);
  tube(s, [[38, 20], [46, 32], [49, 44]], 5, 4.2, furM); s.ell(49, 46, 4, 3.6, skin); for (const x of [47, 49, 51]) s.set(x, 49, claw, 1);
  /* shaggy fringes */
  for (const [x, y] of [[18, 22], [16, 28], [44, 40], [20, 46], [42, 48], [26, 48], [33, 49]]) s.poly([[x - 2, y], [x, y + 4], [x + 2, y]], furM);
  relight(s, furM, 27, 22, 22, 26); fur(s, furM, 6); fur(s, furD, 6);
  /* head: a crest of fur, the face blue-grey and forward */
  s.ell(42, 14, 9, 8, furM); for (const [x, h] of [[34, 6], [38, 8], [42, 7], [46, 5]]) s.poly([[x - 2, 9], [x, 9 - h], [x + 2, 9]], furM);
  s.ell(47, 17, 6.4, 5.4, skin); s.ell(52, 19, 3, 2.6, skin);
  s.outline();
  s.poly([[45, 21], [53, 21], [52, 24], [46, 24]], mouth); s.poly([[46, 21], [47, 24], [48, 21]], fang); s.poly([[51, 21], [50, 24], [52, 21]], fang);
  eyes2(s, 47, 15, '#2a3a6a', { deep: .2 }); s.set(46, 14, skin, 0); s.set(47, 14, skin, 0); s.set(48, 14, skin, 0); s.set(54, 18, claw, 1);
  return s; };

/* ================= Cloud giant: an old giant in a blue robe, a staff, cloud about his feet ================= */
const cloud_giant = () => { const s = pane(), robe = mat(s, '#4a5a8a', { warm: '#d0e0ff' }), robeD = mat(s, '#36426a'), skin = mat(s, '#e8d0c0'), beard = mat(s, '#eef0f4', { cool: '#3a4a6a', warm: '#ffffff' }), staff = mat(s, '#8a6a42'), gold = mat(s, '#e8c060'), cloud = mat(s, '#dce4ec', { cool: '#5a6a8a', warm: '#ffffff' }), boot = mat(s, '#3a3040');
  s.ell(22, 58, 4, 3, boot); s.ell(36, 58, 5, 3, boot);
  /* the robe, a long A, with a sash */
  s.poly([[20, 22], [36, 22], [42, 58], [14, 58]], robe); s.poly([[18, 40], [27, 40], [24, 58], [14, 58]], robeD); s.edges(robe); s.edges(robeD);
  s.rect(19, 34, 20, 3, gold); s.poly([[33, 36], [36, 36], [38, 46], [35, 46]], gold);
  for (const x of [22, 30, 36]) s.line(x, 40, x + (x - 28) / 6, 57, robeD, 1);
  /* the far arm behind, the near arm forward to the staff */
  tube(s, [[22, 24], [16, 34], [16, 40]], 3.6, 3, robeD); s.ell(16, 41, 2.6, 2.4, skin);
  tube(s, [[46, 4], [50, 61]], 1.6, 1.6, staff); s.ell(46, 5, 3, 3, gold); glint(s, [[45, 4]], '#ffffff');
  tube(s, [[33, 24], [41, 31], [47, 31]], 3.8, 3, robe); s.ell(48, 31, 2.8, 2.6, skin);
  /* the head: a big nose, bushy brows, a long beard swept forward */
  s.ell(30, 12, 8, 8.4, skin); s.ell(38, 14, 2.6, 2.4, skin); s.ell(27, 6, 8, 4.4, beard); s.poly([[22, 6], [20, 16], [24, 12]], beard);
  s.poly([[28, 15], [40, 16], [42, 26], [36, 36], [30, 30], [26, 20]], beard); s.edges(beard); relight(s, beard, 32, 18, 12, 14);
  /* cloud wisps round the feet */
  for (const [x, y, rx, ry] of [[8, 59, 6, 3.4], [16, 61, 6, 2.6], [30, 62, 8, 2.2], [46, 60, 7, 3], [56, 61, 6, 2.6]]) s.ell(x, y, rx, ry, cloud);
  s.outline();
  s.set(33, 9, beard, 4); s.set(34, 9, beard, 4); s.set(35, 9, beard, 3); eye(s, 34, 10, { ink: '#2a2a4a' }); s.set(36, 18, skin, 1);
  return s; };

/* ================= Sky golem: stacked cloud-stone, a blue rune eye ================= */
const golemBody = (s, o) => { const st = mat(s, o.stone, { cool: o.cool || '#1a1838' }), stD = mat(s, o.dark), seam = o.seam;
  /* far leg, far arm */
  s.rect(18, 44, 9, 16, stD); s.edges(stD); s.rect(12, 26, 8, 10, stD); s.rect(11, 36, 8, 10, stD); s.edges(stD);
  /* the body blocks */
  s.rect(16, 18, 26, 14, st); s.rect(18, 32, 22, 12, st); s.rect(14, 12, 18, 7, st); s.edges(st);
  s.rect(28, 44, 10, 16, st); s.rect(26, 58, 14, 3, st); s.edges(st);
  /* the near arm, a pillar of three stones */
  s.rect(38, 20, 9, 10, st); s.rect(40, 30, 8, 10, st); s.rect(41, 40, 9, 8, st); s.edges(st);
  /* the head, a smaller block forward on the shoulders */
  s.rect(32, 6, 14, 12, st); s.edges(st);
  for (const [x, y, w, h] of [[16, 25, 26, 1], [18, 38, 22, 1], [28, 51, 10, 1], [38, 29, 9, 1], [40, 39, 8, 1], [32, 12, 3, 1]]) s.rect(x, y, w, h, stD, { flat: 1 });
  return { st, stD, seam }; };
const golem = () => { const s = pane(), m = golemBody(s, { stone: '#c8c0a6', dark: '#948c76' }), moss = mat(s, '#6a9a4a', { warm: '#e8ffb0' }), rune = fixed(s, ['#103048', '#2a8ac8', '#5ad0ff', '#a8ecff', '#ffffff']);
  swap(s, m.st, moss, (x, y) => (y === 6 || y === 12 || y === 18) && x % 3 !== 0); dots(s, [[17, 19], [19, 13], [42, 21], [44, 31]], moss, 3);
  for (const [x, y] of [[22, 27], [26, 29], [30, 34], [34, 36]]) s.set(x, y, m.stD, 1);
  s.outline();
  s.dot(42, 10, rune, 3); s.dot(43, 10, rune, 4); s.dot(42, 11, rune, 2); s.dot(43, 11, rune, 2); /* the eye */
  for (const [x, y] of [[24, 21], [25, 22], [26, 21], [25, 20], [29, 35], [30, 36]]) s.dot(x, y, rune, 2);
  glint(s, [[52, 8], [8, 14], [55, 30]], '#cfe8ff'); s.ell(10, 8, 2, 1.6, mat(s, '#c8c0a6')); return s; };
/* ================= Magma golem: dark rock split by running lava ================= */
const magma_golem = () => { const s = pane(), m = golemBody(s, { stone: '#6a4a3a', dark: '#4a3228', cool: '#1a0c18' }), lava = fixed(s, ['#3a0c04', '#c83a10', '#ff7a1a', '#ffc04a', '#fff0a0']);
  /* round the blocks' corners into boulders */
  for (const [x, y] of [[16, 18], [41, 18], [14, 12], [31, 12], [32, 6], [45, 6], [18, 43], [39, 43], [38, 20], [49, 40]]) s.set(x, y, null);
  s.outline();
  /* lava in the cracks between the stones and a glowing core */
  for (const [x, y, w] of [[17, 25, 24], [19, 38, 20], [29, 51, 8], [39, 29, 7], [41, 39, 7], [33, 17, 12]]) for (let i = 0; i < w; i++) s.dot(x + i, y, lava, (i % 5 === 2) ? 4 : 2);
  s.ell(28, 31, 3, 3, lava); s.dot(28, 30, lava, 4); s.dot(27, 31, lava, 4);
  s.dot(42, 10, lava, 4); s.dot(43, 10, lava, 3); s.dot(42, 11, lava, 3); s.dot(43, 11, lava, 2);
  glint(s, [[50, 4], [46, 1], [12, 8], [55, 20]], '#ffb04a'); glint(s, [[52, 2]], '#ffe0a0'); return s; };

/* ================= Ember drake: a small dragon on all fours, wings half raised ================= */
const drakeBody = (s, o) => { const sc = mat(s, o.scale, { warm: o.warm || '#fff0b0' }), scD = mat(s, o.dark), bel = mat(s, o.belly), wing = mat(s, o.wing), wingD = mat(s, o.wingD), horn = mat(s, '#efe2c4'), stud = mat(s, o.stud || '#e8b440'), claw = mat(s, '#2a2420');
  /* the far wing, raised behind */
  slab(s, [[22, 26], [14, 4], [10, 10], [6, 6], [6, 16], [2, 16], [10, 26]], wingD);
  /* far legs */
  tube(s, [[20, 40], [18, 50], [19, 58]], 3.6, 3, scD); tube(s, [[40, 40], [42, 50], [41, 58]], 3.6, 3, scD);
  /* tail with its spade */
  tube(s, [[14, 38], [6, 44], [4, 52], [10, 56]], 4, 1.6, sc); s.poly([[8, 54], [14, 52], [12, 60]], stud);
  /* body, belly */
  s.ell(28, 38, 14, 9, sc); s.ell(30, 42, 10, 5, bel); relight(s, sc, 26, 32, 18, 14);
  /* near legs */
  tube(s, [[24, 42], [24, 52], [26, 58]], 4.2, 3.4, sc); tube(s, [[38, 42], [40, 51], [44, 58]], 4.2, 3.4, sc);
  for (const x of [24, 27, 42, 45]) s.set(x, 60, claw, 2);
  /* neck and head */
  tube(s, [[38, 34], [44, 26], [48, 18]], 4.4, 3.6, sc); s.ell(51, 16, 6.4, 4.8, sc); s.ell(57, 18, 4, 2.8, sc); s.poly([[48, 12], [42, 4], [46, 6], [50, 11]], horn); s.poly([[52, 12], [50, 4], [53, 6], [54, 11]], horn);
  s.poly([[42, 32], [48, 22], [50, 24], [44, 34]], bel);
  /* the near wing, half raised, membrane in panels */
  slab(s, [[30, 32], [26, 12], [32, 4], [34, 14], [40, 8], [40, 20], [46, 18], [38, 32]], wing);
  for (const [a, b] of [[[30, 32], [32, 5]], [[33, 31], [40, 9]], [[36, 31], [45, 19]]]) s.line(a[0], a[1], b[0], b[1], scD, 1);
  /* studs down the spine */
  for (const [x, y] of [[16, 32], [20, 30], [24, 29], [28, 29], [33, 29], [40, 28], [44, 23]]) s.set(x, y, stud, 3);
  s.outline();
  eyes2(s, 52, 14, o.eye || '#ffd84a'); s.set(59, 18, claw, 1); s.line(53, 20, 60, 20, claw, 0);
  return s; };
const drake = () => { const s = pane(); drakeBody(s, { scale: '#4aa86a', dark: '#357a4c', belly: '#e8dc9a', wing: '#5ab87a', wingD: '#3a8a58', eye: '#ffb03a' }); glint(s, [[61, 16], [62, 14]], '#ffb04a'); return s; };

/* ================= Cloud wyvern: two legs, wings for arms, a long stinging tail ================= */
const wyvern = () => { const s = pane(), sc = mat(s, '#b8b0e8', { warm: '#ffffff' }), scD = mat(s, '#8a80c8'), bel = mat(s, '#f4f0ff'), wing = mat(s, '#c8c0f4', { warm: '#ffffff' }), wingD = mat(s, '#9a90d8'), horn = mat(s, '#f2e6c8'), gold = mat(s, '#e8c060'), claw = mat(s, '#3a3458');
  slab(s, [[24, 24], [20, 2], [14, 8], [8, 4], [6, 14], [0, 14], [12, 28]], wingD);
  tube(s, [[16, 40], [8, 44], [4, 52], [2, 58]], 3.6, 1.4, sc); s.poly([[0, 56], [6, 56], [3, 62]], gold); s.poly([[1, 58], [-2, 54], [4, 56]], gold);
  tube(s, [[26, 42], [24, 52], [26, 58]], 3.6, 3, scD); for (const x of [24, 27, 29]) s.set(x, 60, claw, 2);
  s.ell(30, 36, 12, 10, sc); s.ell(33, 40, 7, 6, bel); relight(s, sc, 28, 30, 16, 14);
  tube(s, [[34, 42], [36, 50], [38, 58]], 4.2, 3.4, sc); for (const x of [36, 39, 42]) s.set(x, 60, claw, 2);
  tube(s, [[38, 30], [44, 22], [47, 14]], 4, 3.2, sc); s.ell(50, 12, 6, 4.4, sc); s.ell(56, 14, 3.6, 2.4, sc); s.poly([[46, 8], [40, 0], [44, 2], [49, 7]], horn);
  slab(s, [[30, 28], [26, 12], [30, 4], [34, 12], [38, 8], [38, 18], [42, 20], [36, 30]], wing);
  for (const [a, b] of [[[30, 28], [30, 5]], [[33, 28], [37, 9]], [[35, 29], [41, 20]]]) s.line(a[0], a[1], b[0], b[1], scD, 1);
  for (const [x, y] of [[20, 30], [24, 27], [29, 26], [42, 22]]) s.set(x, y, gold, 3);
  s.outline();
  eyes2(s, 51, 10, '#7a5aff', { deep: .2 }); s.line(52, 16, 58, 16, claw, 0); return s; };

/* ================= Abyssal horror: a floating mass of eyes and tentacles ================= */
const horror = () => { const s = pane(), flesh = mat(s, '#9a4a7a', { cool: '#1a0c28', warm: '#ffd0e0' }), fleshD = mat(s, '#6a2a5a'), inner = fixed(s, ['#1a0610', '#3a0c20', '#5a1430', '#8a2a48', '#c85a70']), tooth = mat(s, '#f0e4d0'), sucker = mat(s, '#d88ab0');
  /* tentacles below, the far ones darker */
  for (const [x0, pts, m] of [[22, [[22, 40], [16, 48], [14, 56], [18, 60]], fleshD], [40, [[40, 40], [46, 48], [44, 56], [48, 60]], fleshD], [28, [[28, 42], [26, 52], [30, 58], [26, 62]], flesh], [34, [[34, 42], [36, 50], [34, 56], [38, 61]], flesh], [18, [[18, 36], [8, 40], [4, 48], [8, 52]], flesh], [44, [[44, 36], [54, 40], [58, 48], [54, 52]], flesh]])
    tube(s, pts, 3.4, 1.2, m);
  /* the mantle */
  s.ell(31, 24, 18, 16, flesh); s.ell(26, 14, 9, 7, flesh); relight(s, flesh, 26, 16, 22, 22); fur(s, flesh, 9);
  /* a maw on its underside, ringed in teeth */
  s.ell(31, 36, 8, 4, inner); for (let x = 24; x <= 38; x += 3) { s.poly([[x, 33], [x + 1, 36], [x + 2, 33]], tooth); s.poly([[x + 1, 40], [x + 2, 37], [x + 3, 40]], tooth); }
  s.outline();
  /* eyes, many and mismatched; suckers on the tentacles */
  const E = (x, y, r) => { s.ell(x, y, r, r, mat(s, '#f4ece0')); s.fix(x, y, '#1a0c14'); if (r > 2) { s.fix(x + 1, y, '#1a0c14'); s.fix(x, y + 1, '#1a0c14'); s.fix(x + 1, y + 1, '#3a1a2a'); s.fix(x - 1, y - 1, '#ffffff'); } };
  E(40, 18, 3.4); E(30, 12, 2.4); E(22, 22, 2); E(46, 26, 1.6); E(34, 24, 1.6);
  dots(s, [[15, 49], [46, 49], [27, 53], [36, 52], [8, 44], [56, 44]], sucker, 3);
  s.flies = true; return s; };

/* ================= Storm elemental: a hanging thundercloud with lightning in it ================= */
const storm_elemental = () => { const s = pane(), cloud = mat(s, '#a8c8e8', { cool: '#1a2a5a', warm: '#ffffff' }), cloudD = mat(s, '#6a8ab0'), core = fixed(s, ['#0a1830', '#4a8ae8', '#8ad0ff', '#dff4ff', '#ffffff']), bolt = fixed(s, ['#3a3010', '#e8c040', '#ffe880', '#fffad0', '#ffffff']);
  /* a heavy head of cloud tapering to a twisting tail */
  for (const [x, y, rx, ry] of [[24, 14, 11, 9], [38, 12, 12, 10], [48, 18, 8, 7], [16, 22, 8, 7], [32, 24, 14, 10], [30, 36, 10, 8], [32, 46, 6, 6], [30, 54, 3.4, 4]]) s.ell(x, y, rx, ry, cloud);
  for (const [x, y, rx, ry] of [[22, 28, 8, 4], [40, 28, 8, 4], [30, 42, 6, 3]]) s.ell(x, y, rx, ry, cloudD);
  relight(s, cloud, 28, 14, 24, 26);
  if (s.K > 1) { fur(s, cloud, 9, true); fur(s, cloudD, 8, true); } /* fine wisps in the cloud */ s.outline();
  /* eyes of lightning, a crackling core, bolts down to the ground */
  s.ell(34, 22, 5, 4, core); for (const [x, y] of [[29, 17], [39, 17]]) { s.dot(x, y, core, 4); s.dot(x + 1, y, core, 4); s.dot(x, y + 1, core, 3); s.dot(x + 1, y + 1, core, 2); }
  for (const pts of [[[30, 58], [26, 60], [29, 62], [25, 63]], [[46, 26], [52, 34], [49, 36], [55, 44]], [[16, 28], [10, 36], [13, 37], [8, 46]]]) for (let i = 1; i < pts.length; i++) s.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], bolt, 3);
  glint(s, [[4, 12], [58, 8], [60, 40], [6, 52], [52, 54]], '#cfe8ff');
  s.flies = true; return s; };

/* ================= Elephant seal: four and a half metres of blubber, its trunk-nose raised ================= */
const elephant_seal = () => { const s = pane(), hide = mat(s, '#8a7462', { cool: '#1a1830', warm: '#ffe8d0' }), hideD = mat(s, '#64523f'), scar = mat(s, '#c8a490'), flip = mat(s, '#4a3a2e'), mouth = fixed(s, ['#1a0c0c', '#3a1818', '#6a2a2a', '#8a3a3a', '#8a3a3a']);
  /* the long body lying along the ground, the forequarters reared */
  s.ell(24, 50, 22, 11, hide); s.ell(8, 54, 8, 6, hide); s.poly([[0, 56], [6, 50], [6, 62], [0, 62]], flip);
  s.ell(42, 42, 12, 12, hide); s.ell(50, 30, 8, 9, hide); relight(s, hide, 30, 36, 30, 26);
  for (let x = 6; x < 56; x++) { const y = 60 - Math.round(Math.max(0, 1 - Math.abs(x - 30) / 28) * 2); s.set(x, y, hideD, 1); s.set(x, y + 1, hideD, 1); }
  /* folds and scars on the chest shield */
  for (const [x, y] of [[40, 34], [44, 38], [38, 44], [46, 46]]) s.line(x, y, x + 3, y + 1, hideD, 1); s.line(43, 30, 47, 36, scar, 3); s.line(36, 38, 40, 41, scar, 3);
  /* the fore flipper */
  slab(s, [[40, 50], [48, 52], [52, 60], [42, 60]], flip);
  /* the nose: a heavy drooping proboscis */
  s.ell(57, 30, 5, 4, hide); tube(s, [[58, 30], [62, 34], [61, 40]], 3.4, 2.4, hide);
  if (s.K > 1) { fur(s, hide, 8); fur(s, hideD, 8); } /* fine creases in the hide */ s.outline();
  s.ell(55, 37, 2, 1.2, mouth); eye(s, 52, 26, { ink: '#1a0c0c' }); s.set(51, 25, hideD, 1); dots(s, [[60, 39], [62, 37]], hideD, 1);
  return s; };

/* ================= Polar bear: long and low, head down, walking ================= */
const polar_bear = () => { const s = pane(), furM = mat(s, '#f2ead8', { cool: '#3a4a6a', warm: '#ffffff' }), furD = mat(s, '#cfc4a8', { cool: '#2a3450' }), nose = mat(s, '#1a1a22'), pad = mat(s, '#2a2a34');
  /* far legs */
  tube(s, [[14, 42], [13, 52], [14, 58]], 4.6, 4, furD); tube(s, [[40, 42], [42, 52], [41, 58]], 4.4, 3.8, furD); for (const [x] of [[14], [41]]) s.ell(x, 60, 5, 2, furD, { flat: 1 });
  /* the long body, high at the shoulder hump and the rump */
  s.ell(28, 38, 22, 11, furM); s.ell(14, 36, 10, 10, furM); s.ell(40, 34, 10, 10, furM); s.ell(8, 34, 3, 3, furM);
  /* near legs, thick, the paws broad */
  tube(s, [[18, 42], [20, 52], [19, 58]], 5.4, 4.6, furM); tube(s, [[44, 40], [46, 50], [48, 58]], 5, 4.4, furM);
  s.ell(20, 60, 6, 2.2, furM, { flat: 2 }); s.ell(49, 60, 6, 2.2, furM, { flat: 2 }); for (const x of [16, 19, 22, 45, 48, 51]) s.set(x, 61, pad, 1);
  /* neck low, the long head forward and down */
  tube(s, [[46, 34], [52, 38], [56, 40]], 6, 4.6, furM); s.ell(55, 40, 5.6, 4.6, furM); s.ell(61, 43, 2.6, 2.4, furM); s.ell(50, 34, 2, 2, furM);
  relight(s, furM, 30, 30, 32, 18); fur(s, furM, 9); contact(s, furM, furD);
  for (let x = 12; x < 44; x += 4) s.set(x, 46 - Math.round(Math.sin(x / 5)), furD, 1);
  if (s.K > 1) { fur(s, furD, 8); fur(s, furM, 11); } /* the fine coat on the shaded side too */ s.outline();
  s.ell(63, 43, 1.2, 1.4, nose); s.set(62, 42, nose, 2); eye(s, 56, 38, { ink: '#1a1a22' }); s.set(59, 46, pad, 0); s.set(60, 46, pad, 0);
  return s; };

/* ================= Kraken calf: a young kraken in the shallows, mantle up, arms spread ================= */
const kraken_calf = () => { const s = pane(), skin = mat(s, '#9a4a7a', { cool: '#1a0c30', warm: '#ffd0d8' }), skinD = mat(s, '#6a2a58'), under = mat(s, '#e8a8b8'), water = fixed(s, ['#0a1a30', '#2a5a8a', '#4a8ac0', '#a8d8f0', '#ffffff']);
  /* the far arms, then the near ones curling out across the ground */
  for (const pts of [[[20, 46], [10, 50], [4, 56], [8, 60]], [[26, 48], [22, 56], [16, 60]], [[36, 48], [46, 52], [54, 50], [58, 46]]]) tube(s, pts, 3.2, 1, skinD);
  for (const pts of [[[24, 50], [18, 56], [10, 61], [2, 60]], [[32, 50], [34, 58], [44, 61], [52, 59]], [[38, 48], [50, 56], [60, 60], [63, 56]], [[28, 50], [26, 58], [30, 62]]]) tube(s, pts, 3.8, 1.2, skin);
  /* the mantle, tall and soft, leaning back; the head below it with its great eye */
  s.ell(26, 22, 12, 17, skin); s.ell(32, 40, 11, 9, skin); relight(s, skin, 22, 18, 18, 30); fur(s, skin, 11);
  s.ell(30, 44, 7, 4, under); s.poly([[40, 36], [46, 34], [46, 38]], skin); /* the siphon */
  /* fins at the mantle's tip */
  slab(s, [[15, 10], [8, 14], [6, 22], [14, 18]], skinD); slab(s, [[37, 10], [44, 14], [46, 22], [38, 18]], skinD);
  s.outline();
  s.ell(37, 38, 3.4, 3.2, mat(s, '#f6e8c0')); s.fix(37, 38, '#1a0c14'); s.fix(38, 38, '#1a0c14'); s.fix(37, 39, '#1a0c14'); s.fix(38, 39, '#3a1a2a'); s.fix(36, 37, '#ffffff');
  dots(s, [[12, 57], [40, 59], [54, 58], [20, 55], [58, 56]], under, 3);
  /* shallow water lapping over the arms */
  for (let x = 0; x < 64; x++) if ((x + 2) % 7 < 4) s.dot(x, 62 + (x % 2), water, (x % 7 === 1) ? 4 : 2);
  return s; };

/* ================= Eclipse roc: a vast dark bird, a burning ring behind its head ================= */
const eclipse_roc = () => { const s = pane(), feather = mat(s, '#2a2a40', { cool: '#0a0a1a', warm: '#c8c0ff' }), featherD = mat(s, '#1a1a2a'), breast = mat(s, '#4a4a64'), beak = mat(s, '#e8c060'), talon = mat(s, '#d8a840'), dk = fixed(s, ['#0a0a12', '#0a0a12', '#141420', '#141420', '#141420']);
  /* the eclipse: a black disc ringed in fire */
  A.fineEach(s, 34, 0, 64, 26, (px, py, X, Y) => { const d = Math.hypot(px - 50, py - 12); if (d <= 9) s.sf(X, Y, dk, 2); else if (d <= 10.6) s.ff(X, Y, d < 9.8 ? '#ffe8a0' : '#e8803a'); }); /* on the fine grid */
  /* the far wing raised high behind */
  slab(s, [[24, 26], [6, 2], [2, 10], [4, 20], [10, 30]], featherD); for (const [x, y] of [[6, 4], [3, 12], [5, 21]]) s.line(x, y, x + 10, y + 12, feather, 1);
  /* legs, feathered thighs, golden talons */
  tube(s, [[28, 44], [27, 54], [28, 58]], 2.4, 1.8, talon); tube(s, [[36, 44], [37, 54], [38, 58]], 2.4, 1.8, talon);
  for (const [x, d] of [[28, -1], [38, 1]]) { s.line(x, 59, x - 4, 61, talon, 2); s.line(x, 59, x + 4 * d + (d < 0 ? 6 : 0), 61, talon, 2); s.line(x, 59, x + 1, 61, talon, 2); }
  s.ell(28, 42, 5, 5, featherD); s.ell(36, 42, 5, 5, feather);
  /* body and long tail */
  slab(s, [[16, 36], [2, 48], [0, 56], [8, 54], [6, 60], [20, 46]], featherD);
  s.ell(32, 32, 13, 12, feather); s.ell(38, 30, 7, 8, breast); relight(s, feather, 28, 26, 20, 20);
  /* the near wing folded half open along the body */
  slab(s, [[22, 22], [14, 30], [8, 44], [14, 46], [20, 42], [26, 46], [32, 40], [34, 26]], feather);
  for (const [x, y] of [[12, 42], [17, 41], [22, 42], [26, 41]]) s.line(x, y, x + 6, y - 10, featherD, 1);
  /* neck and head under the eclipse, a hooked golden beak */
  tube(s, [[38, 24], [44, 16], [46, 12]], 5, 4, feather); s.ell(48, 11, 5.6, 5, feather); s.poly([[52, 8], [60, 10], [60, 14], [57, 16], [56, 13], [52, 13]], beak); s.edges(beak);
  for (const [x, y] of [[42, 6], [40, 8], [44, 5]]) s.poly([[x, y + 3], [x - 3, y], [x + 1, y + 1]], feather);
  s.outline();
  eyes2(s, 49, 9, '#ffc040'); s.set(58, 14, beak, 0); glint(s, [[30, 22], [36, 24]], '#8a8ab8');
  return s; };

const SIDE = { troll, yeti, cloud_giant, golem, magma_golem, drake, wyvern, horror, storm_elemental, elephant_seal, polar_bear, kraken_calf, eclipse_roc };
for (const [id, f] of Object.entries(SIDE)) A.BIG_VIEWS.side[id] = () => A.fineFinish(f());
A.BIG_BEASTS = Object.keys(SIDE);
/* the tower floors' 64 x 64 views are their 32 x 32 drawings at twice the detail (pixel_views.js): the fine finish
   rounds their old-size blocks (2k fine pixels each) the same way */
const floorFinish = () => { for (const v of ['front', 'side']) for (const [id, f] of Object.entries(A.BIG_VIEWS[v])) if (/^tw_[a-z]+_\d$/.test(id) && !f.fin) {
  const g = () => A.fineFinish(f(), 2 * (A.scaleNow ? A.scaleNow() : 1)); g.fin = true; A.BIG_VIEWS[v][id] = g; } };
floorFinish(); if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', floorFinish);
})();
