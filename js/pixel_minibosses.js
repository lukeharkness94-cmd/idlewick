/* Idlewick pixel art: the twelve regional mini-bosses at 64 x 64 for the combat stage (owner, 28 Nov 2026: they should
   match the new pixel redesign and Old Tusk's finish). Each keeps the character, palette and silhouette of its 32 x 32
   sprite (js/minibosses.js), designed afresh at the large size with the bosses' painter (js/pixel_bosses.js): materials
   as five-step ramps (cool shadows, warm lights), sphere-lit masses, edge light on flat shapes, the selective outline,
   then the face on top. Feet sit on the bottom rows so they stand on the stage's ground line; animals face right (the
   stage turns them to face the hero). Everything is original and drawn in code. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.BIG) return;
const P = A.BossPainter;
const pane = () => new P(64, 64);
/* a fixed five-step material (outline, shadow, base, light, highlight), for glows and sheens */
const steps = (s, a) => s.mat(a);
const glow = (s, c, hi = '#ffffff', core = '#fff6c0') => s.mat(['#0c0808', '#0c0808', c, core, hi]);
/* cylinder light for a material already laid down: each horizontal run is lit from its left */
const cyl = (s, m, bands = [[.12, 3], [.3, 4], [.48, 3], [.76, 2], [2, 1]]) => { const K = s.K || 1, W = s.W || s.w, H = s.H || s.h; /* across each fine row */
  for (let y = 0; y < H; y++) { let x = 0; while (x < W) { if (s.m[y * W + x] !== m) { x++; continue; } let e = x; while (e + 1 < W && s.m[y * W + e + 1] === m) e++;
  const n = e - x + 1; for (let i = x; i <= e; i++) { const f = n < 3 * K ? .5 : (i - x) / (n - 1); s.l[y * W + i] = bands.find(b => f < b[0])[1]; } x = e + 1; } } };
/* a two- or three-pixel limb from a to b, lit on its upper-left side */
const limb = (s, x0, y0, x1, y1, m, w = 3) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
  for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) s.set(x + a - (w >> 1), y + b - (w >> 1), m, a === 0 || b === 0 ? 3 : a === w - 1 && b === w - 1 ? 1 : 2); } };
const tri = (s, x0, y0, x1, y1, x2, y2, m, lv) => s.poly([[x0, y0], [x1, y1], [x2, y2]], m, lv != null ? { flat: lv } : {});
/* a coloured rim light down the right-hand edge of some materials (a lantern's glow, lava below) between columns x0 and x1 */
const rim = (s, mats, y0, y1, x0, x1, c) => { const K = s.K || 1, W = s.W || s.w; /* one fine pixel down the edge */
  const E = v => Math.ceil(v * K - .5); /* a logical pixel's first fine pixel, at any detail (pixelart.js fineEdge) */
  for (let y = E(y0); y < E(y1 + 1); y++) for (let x = E(x1 + 1) - 1; x >= E(x0); x--) { const i = y * W + x, m = s.m[i]; if (m != null && mats.includes(m) && s.l[i] > 0) { if (s.ff) s.ff(x, y, c); else s.fix(x, y, c); break; } } };
/* a tapered horn or spine along a path, base width w at the first point, lit on its edges */
const horn2 = (s, pts, w, m) => { const L = [], R = [], n = pts.length - 1; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = w * (1 - i / n) / 2 + .3;
  L.push([p[0] - dy / d * h, p[1] + dx / d * h]); R.push([p[0] + dy / d * h, p[1] - dx / d * h]); }); s.poly(L.concat(R.reverse()), m); s.edges(m); };
const eyes2 = (s, k, pts) => { for (const [x, y] of pts) { s.dot(x, y, k, 3); s.dot(x + 1, y, k, 4); s.dot(x, y + 1, k, 2); s.dot(x + 1, y + 1, k, 2); } };
/* shared with the profiles (js/pixel_miniboss_profiles.js), so front and side are drawn with one kit */
A.MINI_KIT = { pane, steps, glow, cyl, limb, tri, rim, horn2, eyes2 }; const K = A.MINI_KIT;

/* ================= Gnarlroot: the first apple tree of Mossbarrow, walked off on its roots ================= */
/* the face sits in the trunk's upper half and both boughs grow out of the trunk below the sawn rim, not out of the
   face's sides (docs/anatomy/humanoids.md: a stump about half as wide as it is tall, roots spread wide); its profile is
   in js/pixel_miniboss_profiles.js */
const gnarlroot = () => { const s = pane(), bark = s.mat('#7a5a3a', { cool: '#1a1030', warm: '#ffe0b0' }), barkD = s.mat('#54392a'), ring = s.mat('#c8a070'), ringD = s.mat('#9a7244'), moss = s.mat('#5f9a45'), leaf = s.mat('#4f8a3a', { warm: '#f0ffb0' }),
    apple = s.mat('#d8443a', { warm: '#ffe8c0' }), shroom = s.mat('#e2c890'), hole = steps(s, ['#120a06', '#1a100a', '#22160e', '#22160e', '#22160e']);
  /* roots for feet, spread on the ground */
  s.poly([[19, 46], [26, 50], [19, 57], [11, 62], [3, 62], [8, 58], [14, 52]], barkD); s.poly([[25, 51], [31, 52], [29, 62], [21, 62]], bark);
  s.poly([[34, 52], [39, 51], [44, 62], [35, 62]], barkD); s.poly([[40, 47], [46, 50], [52, 56], [61, 62], [52, 62], [45, 58], [38, 53]], bark); s.edges(bark); s.edges(barkD);
  /* the living branch, grown from the trunk's upper corner below the rim: twigs, leaves and apples */
  const tube = (...a) => A.HAND.tube(...a); tube(s, [[42, 22], [47, 17.4], [52, 14]], 3, 2, bark); tube(s, [[52, 14], [50, 7]], 1.4, 1, barkD); tube(s, [[52, 14], [59, 9]], 1.4, 1, bark); tube(s, [[51, 12.4], [45, 7]], 1.2, .9, barkD);
  s.ell(50, 4.6, 5, 4, leaf); s.ell(58, 6.6, 4.6, 4, leaf); s.ell(44, 6.4, 3.6, 3.2, leaf); s.ell(55, 2, 3.6, 2.6, leaf);
  /* the trunk: a squat barrel, flared at the root */
  s.poly([[18, 15], [46, 15], [47, 30], [46, 43], [50, 53], [14, 53], [18, 43], [17, 30]], bark); cyl(s, bark);
  for (const [x, a, b] of [[20, 20, 50], [44, 18, 48], [24, 42, 52], [40, 42, 52], [31, 44, 52]]) for (let y = a; y < b; y++) s.dot(x + (y % 7 < 3 ? 0 : 1), y, bark, 1);
  /* the sawn top: bark rim, rings, a crack */
  s.ell(32, 16, 15, 5, bark); s.ell(32, 15, 13, 4, ring, { flat: 3 }); s.ell(32, 15, 9.5, 2.8, ringD, { flat: 2 }); s.ell(32, 15, 6.5, 1.8, ring, { flat: 2 }); s.ell(32, 15, 3, .9, ringD, { flat: 1 });
  s.line(36, 13, 39, 17, ringD, 1); s.line(22, 15, 24, 17, ringD, 1); s.dot(31, 14, ring, 4); s.dot(26, 14, ring, 4);
  /* the hanging arm: a gnarled bough with a fist of twigs */
  s.ell(18.6, 20.6, 3.6, 3.6, bark); tube(s, [[18, 21], [12.4, 30], [9, 41]], 3.2, 2.4, bark); s.ell(8, 43, 3.6, 3.2, barkD); tube(s, [[6, 44], [3, 50]], 1.2, .9, barkD); tube(s, [[8, 45], [8, 51]], 1.2, .9, barkD); tube(s, [[10, 44], [13, 49]], 1.2, .9, barkD);
  /* moss over the shoulders and rim, a bracket fungus */
  s.ell(21, 13, 4.6, 2.2, moss); s.ell(43, 15, 3.6, 1.8, moss); s.ell(16.6, 18.6, 3, 2.2, moss); s.ell(19, 34, 1.8, 3, moss); s.ell(46, 26, 2.4, 2, moss);
  s.poly([[44, 38], [51, 37], [52, 39], [45, 40]], shroom); s.poly([[45, 42], [50, 41], [51, 43], [46, 44]], shroom); s.edges(shroom);
  /* the face: heavy bark brows over knot-hole eyes, a knot nose, a split mouth with splinter teeth */
  s.ell(27, 23.4, 3.2, 2.8, barkD); s.ell(37, 23.4, 3.2, 2.8, barkD); s.ell(27, 23.9, 2.2, 1.8, hole, { flat: 1 }); s.ell(37, 23.9, 2.2, 1.8, hole, { flat: 1 });
  s.poly([[21, 20.4], [26, 18.4], [31, 21.4], [26, 20.4]], barkD, { flat: 1 }); s.poly([[43, 20.4], [38, 18.4], [33, 21.4], [38, 20.4]], barkD, { flat: 1 }); s.ell(32, 27, 2, 2.4, bark);
  s.ell(32, 33, 7, 3.4, barkD); s.ell(32, 33.5, 5.6, 2.2, hole, { flat: 1 });
  for (const x of [28, 32, 35]) tri(s, x, 31.6, x + 1, 34, x + 2, 31.6, ring, 3); tri(s, 30, 35.8, 31, 33.4, 32, 35.8, ring, 2);
  for (const [x, y] of [[52, 8.6], [59, 10.4], [45, 9.6], [13, 47]]) s.ell(x, y, 1.6, 1.6, apple);
  /* form (owner, 6 Dec 2026): the brows' shadow in the knot-hole eyes, the sawn top's rim over the face, the boughs as
     their own tubes; the reflected edge down the shaded side of the trunk */
  const F = A.FORM; F.cast(s, bark, 32, 19.6, 13, 1.2); F.cast(s, bark, 32, 29.6, 5, 1); F.vol(s, leaf, 51, 4.6, 11, 6, { max: 3 });
  F.bounce(s, [bark, barkD, leaf, moss, shroom]);
  s.outline();
  for (const [x, y] of [[52, 8.6], [59, 10.4], [45, 9.6], [13, 47]]) s.dot(x, y - 2, barkD, 0);
  s.dot(51, 7.6, apple, 4); s.dot(58, 9.4, apple, 4); s.dot(44, 8.6, apple, 4); s.dot(12, 46, apple, 4);
  const k = glow(s, '#b8e040', '#ffffff', '#f0ffa0'); eyes2(s, k, [[26, 23.4], [36, 23.4]]);
  return s; };

/* ================= The Rookmother: the great crow of the wheat fields =================
   Front view, matching her profile (js/pixel_miniboss_profiles.js; docs/anatomy/birds-reptiles.md, a giant rook): an
   egg of a body about 45% as wide as she is tall, the folded wings lying flat on her flanks, the shaggy thighs close
   together over black legs and feet, the peaked crown, the long pale bill coming at us from its bare pale base with the
   ear of wheat hanging from it, an eye on each side of the head */
const rookmother = () => { const s = pane(), fea = steps(s, ['#0c0b16', '#1d1c2c', '#30303f', '#4c5070', '#7f8ab6']), feaD = steps(s, ['#09080f', '#15141f', '#23232f', '#393c58', '#5c6890']),
    sheen = steps(s, ['#0c0b16', '#2a2a40', '#40445e', '#5c6a98', '#a0b0e0']), beak = s.mat('#b4b8bc', { warm: '#ffffff' }), face = s.mat('#d8d4cc'), leg = steps(s, ['#060608', '#0e0e12', '#1a1a20', '#2c2c36', '#4a4a58']),
    wheat = s.mat('#d8b050', { warm: '#fff2c0' });
  /* the tail fanned low behind the legs */
  s.poly([[27, 50], [37, 50], [39, 58], [36, 60], [32, 60.6], [28, 60], [25, 58]], feaD); for (const x of [29, 32, 35]) s.line(32, 51, x, 59.6, fea, 3);
  /* the body, the wings folded flat on her flanks, primaries crossing below */
  s.ell(32, 39, 10.4, 12.6, fea);
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); s.poly([[X(23.4), 28], [X(21.4), 34], [X(21.6), 44], [X(24.6), 52], [X(29), 56], [X(27), 50], [X(25.4), 42], [X(26), 32]], feaD);
    s.line(X(23), 44, X(27.6), 55, fea, 1); }
  /* the baggy thighs, close together, and the black legs and toes */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); s.poly([[X(26.4), 45], [X(31.4), 45.4], [X(31.6), 51], [X(30.4), 54], [X(29), 52.6], [X(27.6), 54.2], [X(26.4), 51]], fea);
    K.limb(s, X(29), 54, X(29), 59.6, leg, 2); for (const x of [-2.6, 0, 2.6]) s.line(X(29), 59.6, X(29 + x), 61.4, leg, 1); }
  /* the head, its peaked crown, the hackles at the throat */
  s.ell(32, 29, 7.6, 4.4, fea); s.ell(32, 22.6, 6.8, 6, fea); s.poly([[29.2, 18], [32, 15.4], [34.8, 18]], fea); s.ell(30, 19.8, 3, 1.8, sheen);
  for (const [x, y] of [[28, 28], [32, 29], [36, 28], [30, 31], [34, 31]]) K.tri(s, x - 2, y - 2, x + 2, y - 2, x, y + 3, fea);
  /* the bare pale skin at the bill's base and the bill, foreshortened toward us */
  s.ell(32, 25.4, 3.8, 3.2, face); s.poly([[30, 23.6], [34, 23.6], [33.4, 28], [32, 31.4], [30.6, 28]], beak); s.edges(beak); s.line(32, 24.6, 32, 30.6, beak, 1);
  /* the ear of wheat hanging from the bill */
  s.line(29, 26, 35.4, 27, wheat, 2); s.line(35.4, 27, 37.4, 29.4, wheat, 2);
  for (let i = 0; i < 5; i++) s.ell(37.8 + i * .3, 30.4 + i * 1.3, 1.2, .9, wheat); for (const [x, y] of [[36.8, 31.4], [37, 34.4], [39.6, 32.4], [40, 35.8]]) s.line(x, y, x + (x < 38.4 ? -1.4 : 1.4), y + 2.4, wheat, 3);
  const F = A.FORM; F.vol(s, fea, 32, 38, 10.4, 12.6, { pad: 1.1 }); F.vol(s, fea, 32, 22, 6.8, 6, { pad: 1, lift: .06 }); F.cast(s, fea, 32, 31, 5, 1.2, 2); F.vol(s, feaD, 32, 44, 13, 14, { max: 3 });
  F.cast(s, fea, 32, 46, 6, 1.4); F.bounce(s, [fea, feaD, sheen, beak, face]);
  s.outline();
  for (const x of [26.4, 37.6]) { F.dab(s, x, 21.8, 1.1, 1.2, '#30303f'); F.dab(s, x, 21.9, .7, .8, '#c8302a'); F.dab(s, x + (x < 32 ? -.1 : .1), 22.1, .34, .45, '#1a0606'); F.dab(s, x - .3, 21.5, .28, .28, '#ffffff'); }
  F.ink(s, 25, 19.6, 28.4, 20.4, '#09080f', .45); F.ink(s, 39, 19.6, 35.6, 20.4, '#09080f', .45);
  return s; };

/* ================= The Brinemaw: a crab the size of a rowing boat, claws held up in front of its face =================
   Front view, matching its profile (js/pixel_miniboss_profiles.js; docs/anatomy/birds-reptiles.md): the carapace about
   twice as wide as it stands tall, a pie-crust rim of lobes along its front edges, the eyes on short stalks in their
   sockets at the front edge, the mouthparts underneath between the claws (no mouth on the shell), the crusher big and
   blunt, the cutter slimmer, both black-tipped, four walking legs a side out to the sides and down */
const brinemaw = () => { const s = pane(), sh = s.mat('#c8643a', { warm: '#ffe4c0' }), dk = s.mat('#8a3a24'), legM = s.mat('#a84a2c', { warm: '#ffd8b0' }), pale = s.mat('#f0c8a0'), barn = s.mat('#e8e4d8'), weed = s.mat('#4a7a5a'),
    eye = steps(s, ['#080808', '#101010', '#1a1a1a', '#1a1a1a', '#ffffff']), tip = steps(s, ['#080606', '#141010', '#221a18', '#3a302c', '#5a4a44']);
  const tube = (...a) => A.HAND.tube(...a), legW = (pts, m, w) => { tube(s, pts.slice(0, 2), w, w * .9, m); s.ell(pts[1][0], pts[1][1], w * .8, w * .8, m); tube(s, pts.slice(1, 3), w * .7, w * .56, m); tube(s, pts.slice(2, 4), w * .5, .4, m); };
  /* four walking legs a side, hinged out to the knee and down to the pointed tips; the back pairs first */
  for (let i = 3; i >= 0; i--) for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32), m = i % 2 ? dk : legM;
    legW([[X(14 + i * 2.6), 45], [X(5.4 + i * 3.4), 39.6 - i * .8], [X(3 + i * 4.4), 50], [X(2.4 + i * 5), 60.8 - i * .4]], m, 2.2 - i * .1); }
  /* the carapace: a broad low dome, its front edge toward us, the rim's lobes along the front edges */
  s.ell(32, 41.6, 26, 9.6, sh); s.ell(32, 49.6, 17, 2, dk);
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const t = i / 4, x = 32 + d * (11 + t * 13.4), y = 38.6 + t * 3; s.ell(x, y, 2, 1.6, sh); }
  /* barnacles and weed on the shell */
  for (const [x, y] of [[19, 37.4], [44, 36.4], [47, 40]]) { K.tri(s, x - 1.8, y + 1.2, x, y - 1.8, x + 1.8, y + 1.2, barn); s.dot(x, y - .8, barn, 1); }
  s.line(30, 32.6, 28, 38, weed, 3); s.line(31, 32.6, 30.4, 37, weed, 2); s.line(36, 33, 37.6, 37.6, weed, 1);
  /* the eyes on short stalks in their sockets at the front edge */
  for (const x of [27.6, 36.4]) { s.ell(x, 38.6, 2, 1.4, dk); tube(s, [[x, 38.6], [x + (x < 32 ? -.6 : .6), 35.6]], 1, .9, dk); s.ell(x + (x < 32 ? -.6 : .6), 34.6, 1.6, 1.6, eye); }
  /* the mouthparts, closed, underneath between the claws */
  s.poly([[29.4, 47], [34.6, 47], [34, 50.6], [30, 50.6]], legM); s.line(32, 47.2, 32, 50.4, dk, 1);
  /* the cutter (left), slimmer, and the crusher (right), big and blunt, held up in front of the face, fingers inward and
     a little open */
  const cl = s.mat('#d8744a', { warm: '#ffe4c0' });
  tube(s, [[20, 49.6], [17.4, 49]], 2, 1.8, legM); s.ell(16.6, 47.4, 4, 3.4, cl);
  s.poly([[19, 45.2], [25.4, 43.6], [26.4, 44.6], [20, 47]], cl); s.poly([[19.4, 48.6], [25.6, 48.4], [26, 49.6], [19.6, 50.4]], cl);
  s.poly([[24.8, 43.2], [26.6, 43.6], [26.6, 45], [25, 45.2]], tip); s.poly([[24.8, 48.2], [26.4, 48.4], [26.4, 49.8], [24.8, 49.8]], tip);
  tube(s, [[44, 50], [47.6, 49.6]], 2.8, 2.6, legM); s.ell(48, 46.6, 6.4, 5.4, cl);
  s.poly([[44, 42.6], [36.6, 41.6], [35.4, 43], [36.6, 44.2], [43, 45.4]], cl); s.poly([[43.4, 48.4], [36.4, 48.4], [35.6, 49.8], [37, 51], [43.6, 51.6]], cl); s.edges(cl);
  s.poly([[36.8, 41.4], [35, 41.8], [35, 43.6], [36.8, 43.6]], tip); s.poly([[36.6, 48.4], [35.2, 48.6], [35.2, 50.4], [36.8, 50.6]], tip);
  for (const x of [38.4, 40.6]) { s.dot(x, 44.6, cl, 1); s.dot(x, 48, cl, 1); }
  const F = A.FORM; F.vol(s, sh, 30, 39.6, 24, 9.6, { pad: .98 }); F.vol(s, cl, 47.6, 46, 6.6, 5.6, { lift: .14 }); F.vol(s, cl, 17, 47, 4.4, 3.6, { lift: .1 }); F.cast(s, sh, 32, 50.6, 18, 1.6);
  F.bounce(s, [sh, dk, legM, pale, cl]);
  s.outline();
  for (const x of [26.4, 37.2]) F.dab(s, x - .3, 34, .5, .5, '#ffffff');
  const b = s.mat('#a8e0f4'); for (const [x, y] of [[33, 52], [36, 54], [30, 55]]) s.dot(x, y, b, 3);
  return s; };

/* ================= Lanternjack: a drowned wrecker, lantern out on a crooked pole, a boathook in the other hand =================
   Front view, matching his profile (js/pixel_miniboss_profiles.js). Kept at 2.6 m and drawn as a giant (owner, 12 Dec
   2026): a heavy man's build with the head small to the body (shoulders two heads wide), a real body below the chin
   (legs 61% of it, thigh as long as shank, the elbow at the waist, the wrist at the crotch), a long coat to below the
   knee over trousers and sea boots; the lantern held out on its crooked pole with the arm nearly straight, the boathook
   planted in the other hand, the battered top hat */
const lanternjack = () => { const s = pane(), coat = s.mat('#3a5060'), coatD = s.mat('#24323c'), skin = s.mat('#a8c0b8', { warm: '#f0ffe8' }), hat = s.mat('#2c2c38'), band = s.mat('#6a5a3a'), hair = s.mat('#5a6a60'),
    boot = s.mat('#26221e'), trou = s.mat('#30343a'), sleeve = s.mat('#3e5666'), pole = s.mat('#6a5236'), brass = s.mat('#b8923a'), lamp = s.mat('#f4d870', { warm: '#ffffff' }), iron = s.mat('#9aa4ae');
  const tube = (...a) => A.HAND.tube(...a);
  /* the boathook, planted beside his right boot */
  tube(s, [[9, 61], [12.6, 15]], 1.2, 1.1, pole); s.poly([[11.6, 16], [13, 9.6], [16, 7.4], [17.4, 9], [14.8, 10.6], [14, 16]], iron); s.dot(17.6, 11.4, iron, 3);
  /* legs: heavy thighs under the coat, the shanks below its hem, sea boots */
  tube(s, [[23, 38], [22.4, 49], [22, 57.4]], 3.6, 3, trou); tube(s, [[33, 38], [33.6, 49], [34, 57.4]], 3.6, 3, trou);
  s.ell(21.4, 59.4, 4.6, 2.6, boot); s.ell(34.6, 59.4, 4.6, 2.6, boot); s.rect(18.4, 55, 6.6, 3.6, boot); s.rect(31.2, 55, 6.6, 3.6, boot);
  /* the long coat: broad shoulders, open below the belt, a torn hem at the knee */
  s.poly([[16, 23.4], [40, 23.4], [39, 33], [43, 51], [13, 51], [17, 33]], coat); cyl(s, coat);
  s.poly([[26.4, 34], [29.6, 34], [32, 51.4], [24, 51.4]], trou);
  for (const x of [13, 18, 33, 38]) tri(s, x, 50.4, x + 2, 54.6, x + 4, 50.4, coatD);
  s.poly([[22, 23.4], [26.6, 23.4], [27, 33]], coatD); s.poly([[34, 23.4], [29.4, 23.4], [29, 33]], coatD);
  for (const y of [27, 30]) { s.dot(25, y, brass, 4); s.dot(31, y, brass, 4); }
  s.rect(17, 32.4, 22, 2.2, band, { flat: 2 }); s.rect(26.6, 32.2, 2.8, 2.6, brass, { flat: 3 });
  /* his right arm hangs to the boathook: elbow at the waist, the fist at the crotch */
  tube(s, [[18, 25.4], [15.2, 32.6]], 3.6, 3, sleeve); tube(s, [[15.2, 32.6], [13.6, 37.4]], 3, 2.6, sleeve); s.edges(sleeve); s.ell(13.2, 39, 2.2, 2.2, skin);
  /* his left arm reaches out with the lantern pole, nearly straight */
  tube(s, [[38.4, 25.4], [44, 30.4], [48, 34.4]], 3.4, 2.6, sleeve); s.edges(sleeve); s.ell(49, 35.6, 2.2, 2.2, skin);
  tube(s, [[48.4, 41], [52, 10]], 1.1, 1, pole); tube(s, [[52, 10], [57, 7.6]], 1, 1, pole); s.line(57, 8, 57, 11, iron, 1);
  /* the lantern: cap, glass, frame, base */
  s.poly([[53, 12.6], [61, 12.6], [59, 10.6], [55, 10.6]], brass); s.ell(57, 19.4, 4.4, 5.6, lamp); s.rect(53, 25, 9, 2, brass); s.line(54, 13.4, 54, 24.4, brass, 1); s.line(60, 13.4, 60, 24.4, brass, 1);
  /* the high collar and the gaunt drowned face, small on the big frame */
  s.poly([[20, 25], [22, 16.6], [25.4, 22]], coatD); s.poly([[36, 25], [34, 16.6], [30.6, 22]], coatD);
  s.ell(28, 16, 5.4, 6, skin); s.dot(24, 19, skin, 1); s.dot(32, 19, skin, 1);
  for (const x of [25, 27, 29, 31]) s.line(x, 20.6, x + (x % 4 === 1 ? -1 : 0), 23.6 + (x % 3), hair, x % 4 === 1 ? 1 : 2);
  s.line(22.4, 12, 22, 21, hair, 2); s.line(33.6, 12, 34, 20, hair, 2);
  /* the battered stovepipe hat, crown knocked askew */
  s.poly([[18, 12], [38, 11.4], [36.4, 14], [19.6, 14]], hat); s.poly([[22, 12], [34, 11.4], [35.6, 2], [23, 1]], hat); s.edges(hat); s.poly([[22.2, 9.4], [34.2, 8.8], [34.4, 10.8], [22.2, 11.4]], band); s.dot(26, 4, hat, 1); s.dot(31, 6, hat, 1);
  /* form: the coat as one heavy volume, the arms and legs their own tubes, the brim's shadow over the eyes and the
     collar's on the chin, the boots' toes nearest us; the reflected edge */
  const F = A.FORM; F.vol(s, coat, 27, 34, 15, 18, { max: 3 }); F.vol(s, trou, 28, 50, 10, 8, { max: 3 });
  F.vol(s, skin, 27.4, 15.4, 5.6, 6.4, { pad: 1 }); F.cast(s, skin, 28, 13.4, 6, 1.2); F.cast(s, coat, 28, 24.6, 6, 1.6);
  F.vol(s, boot, 21.4, 58.6, 4.6, 3.6); F.vol(s, boot, 34.6, 58.6, 4.6, 3.6); F.cyl(s, hat, 22, 36, 0, 12);
  F.bounce(s, [coat, coatD, skin, boot, hat, trou, sleeve]);
  s.outline();
  /* lantern light: the glass core, and a warm rim on the side that faces it */
  s.dot(57, 18.4, lamp, 4); s.dot(56, 17.4, lamp, 4); s.dot(57, 19.4, lamp, 4);
  rim(s, [coat], 30, 52, 34, 46, '#c8c088'); rim(s, [skin], 13, 22, 28, 34, '#f0e8b0');
  for (const x of [25.8, 30.4]) { F.dab(s, x, 16.4, 1.6, 1.4, '#3a5058'); F.dab(s, x, 16.5, .9, .9, '#d8f8ff'); F.dab(s, x - .3, 16.2, .42, .42, '#ffffff'); } s.line(24.6, 14.4, 26.6, 14.4, hat, 0); s.line(29.4, 14.4, 31.4, 14.4, hat, 0);
  for (const [x, y] of [[19, 15], [37, 14], [24, 15]]) s.fix(x, y + 1, '#7ac8d8');
  return s; };

/* ================= Hoarfang: the white pack leader of the pass, ice along its back =================
   Front view, matching its profile (js/pixel_miniboss_profiles.js; docs/anatomy/mammals.md): a giant frost wolf on a
   dire wolf's build, the head carried low and forward over a narrow keeled chest, elbows in and forefeet a little out,
   the barrel and the haunches showing past the shoulders, the hind feet set wider behind, ice along the spine */
const hoarfang = () => { const s = pane(), fur = s.mat('#c8dce8', { cool: '#1a2848' }), furD = s.mat('#8aa4b8', { cool: '#1a2848' }), belly = s.mat('#dce8f0', { cool: '#1a2848' }), ice = s.mat('#8ad0f0', { warm: '#ffffff' }), nose = s.mat('#2a3a4a'),
    mouth = s.mat('#8a2a3a'), fang = s.mat('#ffffff'), ear = s.mat('#d8a0a8');
  const tube = (...a) => A.HAND.tube(...a);
  /* hind legs and the haunches behind, set wider than the forefeet */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); s.ell(X(19.6), 41, 4.6, 6.4, furD); tube(s, [[X(20), 45], [X(19.6), 53], [X(19.2), 59]], 2.6, 2.3, furD); s.ell(X(18.8), 60.2, 3.2, 1.6, furD); }
  /* ice grown along the spine, receding over the back behind the head */
  for (const [x, y, h, w] of [[32, 25, 7, 2.6], [28.6, 26, 5, 2], [35.4, 26, 5, 2], [32, 21.6, 5, 2]]) K.tri(s, x - w, y + 1, x, y - h, x + w, y + 1, ice);
  /* the barrel, wider than the chest, behind the shoulders */
  s.ell(32, 36, 14, 8.4, fur);
  /* the shoulders and forelegs: elbows in under the chest, forearms upright, the feet turned a little out */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); s.ell(X(24.6), 38, 5.6, 7.4, fur);
    tube(s, [[X(25), 40], [X(27.6), 46]], 4, 3.2, fur); tube(s, [[X(27.6), 46], [X(27.4), 54]], 3, 2.7, fur); tube(s, [[X(27.4), 54], [X(26.6), 59]], 2.6, 2.4, fur); s.ell(X(26), 60.2, 3.6, 1.8, fur); }
  /* the narrow keeled chest between them, its pale ruff */
  s.ell(32, 43, 5, 6.6, belly);
  /* the heavy ruff round the neck, hackles up */
  s.ell(32, 32, 12, 7.6, fur);
  for (const [x, y] of [[20.6, 28], [19.6, 33], [21.6, 37.4], [43.4, 28], [44.4, 33], [42.4, 37.4]]) { const o = x < 32 ? -1 : 1; K.tri(s, x, y - 2.4, x + o * 3.6, y + .4, x, y + 2.6, fur); }
  /* ice on the mane over the shoulders */
  for (const [x, y, h, w] of [[22.4, 27.4, 5, 1.7], [41.6, 27.4, 5, 1.7], [19.4, 31, 3.6, 1.4], [44.6, 31, 3.6, 1.4]]) K.tri(s, x - w, y + 1, x + (x < 32 ? -.8 : .8), y - h, x + w, y + 1, ice);
  /* ears laid back along the skull */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); s.poly([[X(26.4), 21.4], [X(18.6), 20.6], [X(24.4), 24.8]], fur); s.poly([[X(25.6), 21.9], [X(20.6), 21.4], [X(24.6), 23.8]], ear); }
  /* the head, broad and low: skull, cheeks, the muzzle coming at us, lips drawn back off the fangs */
  s.ell(32, 25, 7.2, 5.4, fur); s.ell(32, 29.4, 8.4, 4.4, fur); s.ell(32, 30.6, 3.8, 3.6, belly);
  s.poly([[28, 32.6], [36, 32.6], [34.6, 36.4], [29.4, 36.4]], mouth, { flat: 1 });
  for (const x of [29.2, 34.8]) K.tri(s, x - .8, 32.6, x, 35, x + .8, 32.6, fang, 4); for (const x of [30.4, 33.6]) K.tri(s, x - .7, 36.4, x, 34.4, x + .7, 36.4, fang, 3);
  s.poly([[29, 36.2], [35, 36.2], [34, 38], [30, 38]], fur);
  const F = A.FORM; F.vol(s, fur, 32, 36, 14, 8.4, { max: 2 }); for (const d of [-1, 1]) F.vol(s, fur, 32 + d * 7.4, 38, 5.6, 7.4, { lift: .04 }); F.vol(s, fur, 32, 31, 12, 7.6, { lift: .04 }); F.vol(s, fur, 32, 27, 8, 6, { lift: .1, pad: 1 });
  F.cast(s, [fur, belly], 32, 38.6, 7, 1.6); F.cast(s, fur, 32, 46, 10, 1.4); F.vol(s, furD, 32, 50, 16, 12, { max: 2 }); F.vol(s, belly, 32, 42, 5, 6.6, { max: 3 });
  F.bounce(s, [fur, furD, belly]);
  s.outline();
  F.dab(s, 32, 30, 1.7, 1.1, '#2a3a4a'); F.dab(s, 31.4, 29.6, .5, .35, '#6a7a8a');
  for (const x of [28, 36]) { F.dab(s, x, 25.6, 1.5, 1.2, '#5a6a80'); F.dab(s, x, 25.7, .95, .85, '#ffd24a'); F.dab(s, x + .1, 25.8, .36, .52, '#2a1a08'); F.dab(s, x - .3, 25.3, .36, .36, '#ffffff'); }
  F.ink(s, 25.4, 23.4, 29.6, 24.6, '#2a3a4a', .5); F.ink(s, 38.6, 23.4, 34.4, 24.6, '#2a3a4a', .5);
  for (const [x, y] of [[30, 40], [34, 41], [32, 39]]) s.fix(x, y, '#d8f0ff');
  return s; };

/* ================= The Cairn Warden: a walking heap of grave-stones with a carved stone in its chest =================
   Front view on a golem's plan, matching its profile (js/pixel_miniboss_profiles.js; docs/anatomy/humanoids.md): cairn
   stones stacked flat side down and smaller toward the top, every joint a rounded pivot stone between them (shoulder,
   elbow, hip, knee), columnar legs under the shoulder corners on broad flat feet, the hip at 0.45 of its height, the
   fists hanging to the knee, shoulders two head-widths, the carved grave-stone set in the chest and the last flat stones
   balanced on the capstone head */
const slabStone = (s, cx, cy, rx, ry, m, p = 2.8, seed = 0) => { const h = (a, b) => A.POLISH ? A.POLISH.hash(a, b) : .5, pts = [];
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), j = seed ? 1 + (h(seed, i >> 2) - .5) * .14 : 1;
    pts.push([cx + rx * j * Math.sign(c) * Math.pow(Math.abs(c), 2 / p), cy + ry * j * Math.sign(n) * Math.pow(Math.abs(n), 2 / p)]); } s.poly(pts, m);
  if (seed) for (let k = 0; k < rx * ry / 5; k++) { const u = h(seed * 7 + k, 3) * 2 - 1, v = h(seed * 7 + k, 9) * 2 - 1; if (u * u + v * v < .6) s.dot(cx + u * rx, cy + v * ry, m, h(seed, k + 40) < .5 ? 1 : 3); } };
A.MINI_KIT.slabStone = slabStone;
const cairnwarden = () => { const s = pane(), st = s.mat('#8a8f98'), stD = s.mat('#6a6f7a'), stL = s.mat('#a8aeb8'), slab = s.mat('#9a9688', { warm: '#fff4d8' }), moss = s.mat('#6a9a58'), lich = s.mat('#c8c070'), dark = steps(s, ['#0a0c10', '#12161c', '#1a1e26', '#1a1e26', '#1a1e26']),
    piv = s.mat('#7a7f8a'), stW = s.mat('#968c82'), S = []; let n = 0;
  const slabStone = (s, cx, cy, rx, ry, m, p) => { A.MINI_KIT.slabStone(s, cx, cy, rx, ry, m, p, ++n); S.push([cx, cy, rx, ry, m]); };
  /* columnar legs: a thigh stone, the knee pivot, a shin stone, a broad flat foot */
  for (const [x, a, b] of [[21.6, st, stD], [42.4, stD, st]]) { slabStone(s, x, 58.6, 8.6, 2.8, b); slabStone(s, x, 52, 6.4, 4.4, a); s.ell(x, 47, 3.6, 2.6, piv); slabStone(s, x, 41.6, 6.6, 4.4, b); s.ell(x, 36.4, 3.6, 2.6, piv); }
  /* the body: a wide flat base stone at the hips, then two courses, smaller toward the top */
  slabStone(s, 32, 33.4, 16, 3.6, stD); slabStone(s, 32, 27.4, 17.4, 4, stW); slabStone(s, 32, 21, 15.6, 3.6, stL);
  /* the arms: a pivot stone at each shoulder, the upper arm and forearm stones on end, the elbow pivot, a great fist to the knee */
  for (const [x, a, b] of [[11.6, stD, st], [52.4, st, stD]]) { s.ell(x, 22.4, 4.2, 3.8, piv); slabStone(s, x - Math.sign(x - 32) * .4, 29.4, 3.8, 5, a); s.ell(x - Math.sign(x - 32) * .6, 35.6, 3, 2.4, piv);
    slabStone(s, x - Math.sign(x - 32) * .4, 40.4, 3.6, 4.4, b); slabStone(s, x - Math.sign(x - 32) * .2, 47.4, 5, 3.6, a); }
  /* the grave-stone set in the chest, rounded top, a carved ring-cross */
  s.ell(32, 22, 5.6, 3.4, slab); s.rect(26.4, 22, 11.2, 9.6, slab); s.edges(slab); s.ell(32, 22, 5.6, 3.4, slab);
  /* a short neck stone, the capstone head with its brow slit, the flat stones balanced on top */
  s.ell(32, 17.6, 4, 2, piv); slabStone(s, 32, 13.6, 8.4, 3.8, stL); s.rect(25.6, 13.2, 12.8, 1.8, dark, { flat: 2 });
  slabStone(s, 31.4, 8, 6, 1.8, stW); slabStone(s, 32.6, 4.8, 4.2, 1.5, stD); slabStone(s, 31.8, 2.2, 2.6, 1.1, stL);
  /* moss in the joints and lichen */
  s.ell(14, 19.6, 3.6, 1.4, moss); s.ell(49.4, 19.8, 3, 1.3, moss); s.ell(30, 6.4, 3, 1, moss); s.ell(21, 45, 2.4, 1, moss); s.ell(42, 38.6, 2, .9, moss); s.ell(32, 30.6, 4, 1, moss);
  for (const [x, y] of [[40, 25], [45, 33], [22, 51], [53, 46], [37, 12]]) s.dot(x, y, lich, 3);
  /* cracks */
  s.line(16, 26, 18, 30, stD, 1); s.line(44, 28, 46, 31, stD, 1); s.line(8, 46, 11, 49, stD, 1); s.line(40, 52, 44, 54, st, 1);
  /* form: the capstone's brow over the slit, each course shading the one below it; the reflected edge on every stone */
  const F = A.FORM; F.cast(s, [st, stD, stL, piv], 32, 17.4, 10, 1); F.cast(s, [st, stD, piv], 32, 37.6, 14, 1); F.vol(s, slab, 31, 25, 6, 8, { lift: .05 });
  for (const [x, y, rx, ry, m] of S) F.vol(s, m, x, y, rx + .6, ry + .6, { max: 3 });
  F.bounce(s, [st, stD, stL, slab, piv, stW]);
  s.outline();
  const r = '#8af0ff', rd = '#3ab0c8'; for (let y = 22; y <= 30; y++) s.fix(32, y, y < 24 ? r : rd); for (let x = 29; x <= 35; x++) s.fix(x, 25, rd); s.fix(32, 25, r);
  for (const [x, y] of [[30, 23], [34, 23], [30, 27], [34, 27]]) s.fix(x, y, '#2a7a8a');
  for (const x of [28.6, 35.6]) { F.dab(s, x, 14.1, 1.8, .8, '#3ab0c8'); F.dab(s, x - .2, 13.9, 1.2, .5, '#d8ffff'); F.dab(s, x - .7, 13.8, .42, .36, '#ffffff'); }
  return s; };

/* ================= The Drowned Bellringer: a hooded ringer with the chapel bell that sank with him =================
   Front view, matching his profile (js/pixel_miniboss_profiles.js; docs/anatomy/humanoids.md): a robed spirit with a
   real body under the cloth, a skull under the hood; his right arm up on the rope's woollen grip above his head with the
   shoulder lifted with it (the robe's shoulder rises), his left arm down at his side carrying the chapel bell by its
   canon: crown, waist, flared lip and the clapper hanging inside */
const bellMats = s => ({ robe: s.mat('#4a6a5e'), robeD: s.mat('#2c4038'), bone: s.mat('#c8d4c0'), brass: s.mat('#b8923a', { warm: '#fff0b0' }), verd: s.mat('#5aa88a'), weed: s.mat('#3a8a5a'), rope: s.mat('#8a7a50'), sleeve: s.mat('#46645a'),
  sally: s.mat('#a8444a'), hood: steps(s, ['#080c0a', '#0e1412', '#141c18', '#141c18', '#141c18']), inside: steps(s, ['#140e04', '#1e1608', '#281e0c', '#281e0c', '#281e0c']), clap: s.mat('#5a4a20') });
/* the bell, canon at (x, y): the loop, the crown, the waist, the flared lip and its rim, the clapper inside */
const bellAt = (s, x, y, M, w = 1) => { const { brass, verd, inside, clap } = M; s.ell(x, y + 1, 1.8 * w, 1.6, brass); s.ell(x, y + 4.6, 5 * w, 2.4, brass);
  s.poly([[x - 5 * w, y + 4.6], [x + 5 * w, y + 4.6], [x + 4.4 * w, y + 9.6], [x + 6 * w, y + 13.6], [x + 8 * w, y + 16], [x - 8 * w, y + 16], [x - 6 * w, y + 13.6], [x - 4.4 * w, y + 9.6]], brass); s.edges(brass);
  s.ell(x, y + 16.2, 7.6 * w, 1.4, inside, { flat: 1 }); s.rect(x - 8 * w, y + 14.6, 16 * w, 1.2, brass, { flat: 1 }); s.line(x, y + 16.2, x, y + 17, clap, 1); s.ell(x, y + 17.6, 1.4, 1.2, clap);
  for (const [dx, dy] of [[2.4, 7], [-2.6, 11], [3.6, 12.6]]) s.ell(x + dx * w, y + dy, 1 * w, .7, verd); };
A.MINI_KIT.bellMats = bellMats; A.MINI_KIT.bellAt = bellAt;
const bellringer = () => { const s = pane(), M = bellMats(s), { robe, robeD, bone, weed, rope, sally, hood, sleeve } = M, tube = (...a) => A.HAND.tube(...a);
  /* the bell rope from the dark above, the woollen sally in his hand, the tail hanging below it */
  for (let y = 0; y <= 36; y++) { const x = y < 12 ? 14 : 14 + Math.round(Math.sin((y - 12) / 4) * 1.2); s.dot(x, y, rope, y % 3 ? 2 : 3); s.dot(x + 1, y, rope, y % 3 === 1 ? 1 : 2); }
  for (let y = 3; y < 11; y++) s.rect(13, y, 3.4, 1, sally, { flat: y % 2 ? 2 : 3 }); s.ell(14.8, 37, 1.6, 1.4, rope);
  /* the robe on a body: the right shoulder lifted with the raised arm, a wet ragged hem */
  s.poly([[21, 17.4], [26, 20], [36, 20], [40, 22.6], [42, 34], [45, 58], [14, 58], [17, 34], [18, 21]], robe); cyl(s, robe); for (const x of [14, 19, 25, 31, 37]) tri(s, x, 57, x + 2.5, 62, x + 5, 57, robeD);
  s.line(30, 23, 29, 56, robeD, 1); s.line(22, 36, 19, 56, robeD, 1); s.line(38, 36, 41, 56, robeD, 1); s.rect(18.6, 33, 23, 2, rope, { flat: 2 });
  /* his right arm up to the sally: the sleeve from the lifted shoulder, the elbow out, the bony hand round the grip */
  tube(s, [[21, 20], [17.4, 13], [15.4, 7]], 3.6, 2.6, sleeve); s.edges(sleeve); s.ell(14.6, 6, 2.4, 2.2, bone);
  /* his left arm down at his side to the bell's canon */
  tube(s, [[38.4, 23], [41.6, 30], [44.4, 35]], 3.4, 2.6, sleeve); s.edges(sleeve); s.ell(45.2, 36, 2.2, 2.2, bone);
  bellAt(s, 46.6, 36.4, M);
  /* the hood over a skull, its dark opening, fen weed hanging off it */
  s.ell(30, 13, 8.4, 8.8, robe); s.poly([[25, 6], [30.4, 0], [35, 6]], robe); s.ell(30.4, 15, 5.4, 6, hood, { flat: 2 });
  s.ell(30.4, 15.4, 3.6, 4, s.mat('#3a4a44'), { flat: 1 });
  const F = A.FORM; F.vol(s, robe, 29, 38, 15, 22, { max: 3 }); F.vol(s, robe, 29.4, 12, 8.6, 9, { pad: 1 }); F.cast(s, robe, 30, 22.4, 7, 1); F.vol(s, M.brass, 45.6, 46, 8, 10, { lift: .05 });
  F.bounce(s, [robe, robeD, M.brass, bone, sleeve]);
  s.outline();
  for (const [x0, y0, x1, y1] of [[38.6, 10, 40.4, 19], [39.4, 12, 41.6, 22], [25.6, 20, 24.6, 27], [27, 20.4, 26.6, 25], [22.4, 10, 21.6, 16]]) F.ink(s, x0, y0, x1, y1, '#3a8a5a', .55);
  for (const x of [28.1, 32.7]) { F.dab(s, x, 14.4, 1.3, 1.1, '#3ac8a0'); F.dab(s, x - .1, 14.2, .8, .6, '#e0fff4'); F.dab(s, x - .4, 14, .36, .32, '#ffffff'); }
  s.dot(30.4, 17, bone, 2); for (const x of [29, 30.4, 31.8]) s.dot(x, 19, bone, x === 30.4 ? 3 : 2);
  for (const [x, y] of [[16, 62], [27, 63], [42, 62], [55, 57], [44, 59]]) s.fix(x, y, '#7ac8d8');
  return s; };

/* ================= Gallowmoth: a pale moth as wide as a door, eye-spots on its wings, a death's-head on its back =================
   Its back to us with the wings spread (docs/anatomy/birds-reptiles.md: the front drawing works), now with its six legs
   from the thorax; about 1.1 m tall and as wide, so the span is a door's width. Its profile (js/pixel_miniboss_profiles.js)
   is the same moth hovering with the wings stood up over the body */
const gallowmoth = () => { const s = pane(), wing = s.mat('#d8d0e8', { warm: '#fffaf0' }), wingD = s.mat('#9a8ab8'), hind = s.mat('#b8a8d0'), body = s.mat('#6a5a7a'), fuzz = s.mat('#b8a8c8'),
    spot = s.mat('#e8a03a', { warm: '#fff0c0' }), dot = steps(s, ['#1a0e1a', '#1a0e1a', '#2a1a2a', '#2a1a2a', '#ffffff']), eyeM = s.mat('#4a2a6a', { warm: '#d8b0ff' }), skull = s.mat('#e8e0d0');
  for (const side of [-1, 1]) { const X = x => 32 + side * (x - 32);
    /* hindwing, then forewing with a dark margin, scalloped */
    s.poly([[X(30), 32], [X(16), 34], [X(7), 42], [X(9), 54], [X(17), 59], [X(23), 56], [X(29), 46]], hind);
    s.poly([[X(30), 25], [X(20), 10], [X(9), 2], [X(2), 5], [X(0), 14], [X(3), 24], [X(10), 31], [X(29), 33]], wingD);
    s.poly([[X(30), 25], [X(20), 12], [X(10), 5], [X(4), 8], [X(3), 15], [X(5), 23], [X(11), 29], [X(29), 31]], wing);
    for (let i = 0; i < 4; i++) s.ell(X(3 + i * 0), 8 + i * 5.5, 1.2, 1.2, wingD, { flat: 1 }); }
  cyl(s, wing, [[.5, 3], [2, 2]]);
  for (const side of [-1, 1]) { const X = x => 32 + side * (x - 32);
    for (const [a, b] of [[10, 6], [6, 14], [6, 22], [12, 28]]) s.line(X(29), 27, X(a), b, wingD, 1);
    for (const [a, b] of [[9, 46], [14, 56], [20, 57]]) s.line(X(29), 36, X(a), b, wingD, 1);
    s.ell(X(14), 17, 5, 5, spot); s.ell(X(14), 17, 2.6, 2.6, dot); s.ell(X(14), 49, 3, 3, spot); s.ell(X(14), 49, 1.4, 1.4, dot); }
  /* the body: a fuzzy thorax with the death's-head, a banded abdomen */
  s.ell(32, 44, 4.6, 11, body); for (let y = 37; y < 55; y += 3) s.line(28, y, 36, y, body, 1);
  s.ell(32, 30, 6, 6.4, fuzz); s.ell(32, 30, 3.4, 3, skull);
  /* head, big compound eyes, feathered antennae */
  s.ell(32, 21, 4.6, 4, body); s.ell(28.5, 21, 2.6, 2.8, eyeM); s.ell(35.5, 21, 2.6, 2.8, eyeM);
  for (const side of [-1, 1]) { const X = x => 32 + side * (x - 32); s.line(X(30), 17, X(23), 3, body, 2); for (let i = 0; i < 5; i++) s.line(X(29 - i * 1.4), 15 - i * 2.4, X(27 - i * 1.4), 15 - i * 2.4, body, 1); }
  /* six legs from the thorax (never the abdomen), hanging past the abdomen towards the ground: femur out, tibia down */
  for (const side of [-1, 1]) { const X = x => 32 + side * (x - 32);
    for (const [x0, y0, x1, y1, x2, y2] of [[28.4, 31, 22, 36, 19.4, 44], [28.6, 33, 23.4, 40, 22.4, 50], [29.4, 34.4, 26.4, 42, 26.4, 53]]) { s.line(X(x0), y0, X(x1), y1, body, 1); s.line(X(x1), y1, X(x2), y2, body, 1); } }
  /* form: the furry thorax and the head as spheres, the abdomen a banded tube nearest us, the head's shadow on the
     thorax; the reflected edge, pale on the pale wings */
  const F = A.FORM; F.vol(s, fuzz, 31.4, 29.4, 6, 6.4, { lift: .05 }); F.vol(s, body, 31.4, 20.4, 4.6, 4, { pad: 1 }); F.cast(s, fuzz, 32, 25, 4, 1.2);
  F.bounce(s, [wing, wingD, hind, body, fuzz]);
  s.outline();
  for (const side of [-1, 1]) { const X = x => 32 + side * (x - 32); s.dot(X(13), 16, dot, 4); s.dot(X(13), 48, dot, 4); }
  s.dot(31, 29, dot, 2); s.dot(33, 29, dot, 2); s.dot(32, 31, dot, 2); s.dot(27, 20, eyeM, 4); s.dot(34, 20, eyeM, 4);
  for (const [x, y] of [[24, 62], [30, 58], [38, 62], [44, 59], [20, 57], [34, 63]]) s.fix(x, y, '#f0e8ff');
  return s; };

/* ================= Slagmaw: a toad of half-cooled rock, lava in its cracks and its grin =================
   Front view, matching its profile (js/pixel_miniboss_profiles.js; the common toad's plan): about 1.6 times as wide as
   it is high, the eyes on top at the corners of the flat skull, the mouth across the whole face, the short forelimbs
   upright under the front with the fingers turned in, the folded hind legs out at the sides, knees wide, feet flat */
const slagmaw = () => { const s = pane(), rock = s.mat('#4a3a3a', { warm: '#ffd0a0' }), rockD = s.mat('#2c2224'), rockL = s.mat('#5e4a48', { warm: '#ffd0a0' }), lava = s.mat('#f08a2a', { warm: '#fff2a0' }), hot = s.mat('#ffd060', { warm: '#ffffff' }),
    seam = steps(s, ['#3a1408', '#c8501a', '#f07a24', '#ffb040', '#ffe080']);
  const tube = (...a) => A.HAND.tube(...a), crust = (...a) => (A.MINI_CRUST || (() => {}))(s, seam, ...a);
  /* the body and the eye domes at the corners of the skull */
  s.ell(32, 46, 26, 13.4, seam); s.ell(18, 35.6, 6, 5, seam); s.ell(46, 35.6, 6, 5, seam);
  crust([rock, rockL, rock], [5, 29, 60, 60], 5.2, 2.9, 3);
  /* the folded hind legs out at the sides: knee wide, the foot flat on the ground pointing forward */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); tube(s, [[X(11), 47], [X(6), 53.6], [X(10), 58.6]], 4, 3, seam); s.poly([[X(6), 58.4], [X(15), 58.6], [X(17.6), 61.6], [X(4), 61.6]], seam); }
  crust([rockL], [1, 44, 20, 62], 3.4, 2.1, 9, .7); crust([rockL], [44, 44, 63, 62], 3.4, 2.1, 9, .7);
  /* the forelimbs, short and upright under the front, the four fingers turned in */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); tube(s, [[X(23), 50], [X(22), 55], [X(23.4), 59.4]], 3.4, 2.8, seam); s.ell(X(24.6), 60.4, 3.6, 1.3, rock);
    for (const k of [0, 1.6, 3.2]) s.line(X(23 + k), 60.4, X(25 + k), 61.6, rock, 1); }
  crust([rockL], [17, 47, 28, 60], 3, 1.9, 5, .7); crust([rockL], [36, 47, 47, 60], 3, 1.9, 5, .7);
  /* the grin: the mouth across the whole face, molten inside */
  s.poly([[8, 43], [20, 47.4], [32, 48.6], [44, 47.4], [56, 43], [52, 48], [32, 51.6], [12, 48]], lava); s.poly([[17, 48.4], [32, 50.6], [47, 48.4], [32, 51]], hot, { flat: 3 });
  const F = A.FORM; F.cast(s, [rock, rockL], 32, 62.4, 30, 4.4, 1); F.cast(s, [rock], 32, 32, 26, 3, 1); F.bounce(s, [rock, rockL, rockD]);
  s.outline();
  /* molten eyes with level slits under their ridges */
  for (const x of [18, 46]) { s.ell(x, 35, 3, 2.6, hot); s.line(x - 2, 35, x + 2, 35, rockD, 0); s.dot(x - 1, 34, hot, 4); s.line(x - 4, 31.6, x + 3, 31.6, rockD, 1); }
  s.line(13, 48, 12.6, 52, lava, 3); s.dot(12.6, 53, hot, 3);
  for (const [x, y] of [[30, 30], [32, 28], [31, 26]]) s.fix(x, y, '#8a8088');
  return s; };

/* ================= The Ashen Matriarch: the old mother of the ridge drakes, low and smoking, ash shedding from her wings =================
   Front view, matching her profile (js/pixel_miniboss_profiles.js; docs/anatomy/birds-reptiles.md, as the drake but
   old): the head carried low at shoulder height on a thick neck, heavy jowls, worn horns sweeping back from the brow;
   the chest about 40% of the shoulder height wide, forelegs straight down under the shoulders, the hind feet just
   outside them; both bat wings half raised from roots above the shoulders, each an arm, a wrist with its thumb claw and
   three fingers holding a scarred, torn membrane back to the flank; ash on the worn scales */
const drakeMats = s => ({ sc: s.mat('#8a3a3a', { warm: '#ffd8b0' }), scD: s.mat('#5a2228'), ash: s.mat('#b0a8a8'), horn: s.mat('#e0d4c0'), hornD: s.mat('#a89880'), belly: s.mat('#d8a070'), bone: s.mat('#4a1c24'), mem: s.mat('#6a2c34'),
  memD: s.mat('#4e2028'), claw: s.mat('#2a1a1a'), tooth: s.mat('#f0e8d8') });
A.MINI_KIT.drakeMats = drakeMats;
/* a bat wing: root, elbow, wrist (thumb claw), finger tips; the membrane from the tips back to the flank point */
const batWing = (s, root, elbow, wrist, tips, flank, M, m = M.mem, holes = []) => { const { bone, claw } = M, edge = [];
  /* the trailing edge sags between each finger tip and the next (and the last tip and the flank) toward the wrist */
  [...tips, flank].forEach((t, i, a) => { edge.push(t); const n = a[i + 1]; if (n) edge.push([(t[0] + n[0]) / 2 * .72 + wrist[0] * .28, (t[1] + n[1]) / 2 * .72 + wrist[1] * .28]); });
  s.poly([wrist, ...edge, root, elbow], m); s.edges(m);
  for (const [x, y, r] of holes) for (let dy = -r; dy <= r; dy += .5) for (let dx = -r; dx <= r; dx += .5) if (dx * dx + dy * dy <= r * r) s.set(Math.round(x + dx), Math.round(y + dy), null);
  s.thick(root[0], root[1], elbow[0], elbow[1], bone, 2); s.thick(elbow[0], elbow[1], wrist[0], wrist[1], bone, 2); for (const t of tips) s.thick(wrist[0], wrist[1], t[0], t[1], bone, 1);
  s.dot(wrist[0], wrist[1] - 1.4, claw, 2); };
A.MINI_KIT.batWing = batWing;
const ashmatriarch = () => { const s = pane(), M = drakeMats(s), { sc, scD, ash, horn, hornD, belly, claw, tooth } = M, hd = s.mat('#8c3c3a', { warm: '#ffd8b0' }), tube = (...a) => A.HAND.tube(...a);
  /* both wings half raised, mirrored, membranes scarred and torn */
  batWing(s, [25, 41], [17, 32], [12, 14], [[3, 5], [1, 20], [5, 33]], [18, 46], M, M.mem, [[6, 13, 1], [8, 26, 1.2]]);
  batWing(s, [39, 41], [47, 32], [52, 14], [[61, 5], [63, 20], [59, 33]], [46, 46], M, M.mem, [[58, 18, 1], [55, 28, 1]]);
  /* the tail curling round on the ground behind her right foot */
  tube(s, [[40, 52], [50, 57], [56, 59.4], [61, 58]], 3, 1, scD); for (const [x, y] of [[50, 54], [55, 56.4]]) tri(s, x - 1, y, x, y - 2.6, x + 1.6, y, ash);
  /* hind feet just outside the forelegs, a step behind */
  tube(s, [[19, 50], [17.6, 56], [17, 60]], 3, 2.4, scD); tube(s, [[45, 50], [46.4, 56], [47, 60]], 3, 2.4, scD);
  for (const x of [14.6, 17, 19.4, 44.6, 47, 49.4]) s.dot(x, 61, claw, 2);
  /* the deep keeled chest and the shoulders, an ash-crusted ridge showing over the back */
  for (let i = 0; i < 5; i++) tri(s, 21 + i * 5, 38 - (i === 2 ? 2 : i % 2), 23.4 + i * 5, 33 - (i === 2 ? 2 : i % 2), 26 + i * 5, 38 - (i === 2 ? 2 : i % 2), ash);
  s.ell(32, 45, 12.4, 8, sc); s.poly([[29.4, 52], [34.6, 52], [34, 57.4], [30, 57.4]], belly); for (const y of [54, 56]) s.line(29.8, y, 34.2, y, belly, 1);
  /* forelegs straight down under the shoulders: upper arm, elbow, forearm, a clawed hand */
  s.ell(22.4, 46, 4.6, 5, sc); tube(s, [[22.4, 47], [22, 54], [22.4, 59.4]], 3.4, 2.8, sc); s.ell(41.6, 46, 4.6, 5, sc); tube(s, [[41.6, 47], [42, 54], [41.6, 59.4]], 3.4, 2.8, sc);
  for (const x of [19.4, 22.4, 25.4, 38.6, 41.6, 44.6]) s.dot(x, 62, claw, 2); s.line(19, 61, 26, 61, sc, 1); s.line(38, 61, 45, 61, sc, 1);
  /* the thick neck and the head carried low, heavy jowls at the hinge of the jaw, the long snout coming at us */
  for (const [x, y, rx, ry] of [[32, 39.4, 7.4, 5.6], [25.4, 44.4, 3.2, 3.4], [38.6, 44.4, 3.2, 3.4], [32, 47.4, 5, 2.8]]) s.ell(x, y + .5, rx + .9, ry + .9, M.bone);
  s.ell(32, 39.4, 7.4, 5.6, hd); s.ell(25.4, 44.4, 3.2, 3.4, hd); s.ell(38.6, 44.4, 3.2, 3.4, hd);
  s.poly([[26.4, 42], [37.6, 42], [36.6, 48.4], [27.4, 48.4]], hd); s.ell(32, 47.4, 5, 2.8, hd); s.edges(hd);
  s.poly([[27.6, 48.4], [36.4, 48.4], [35.4, 50.6], [28.6, 50.6]], scD);
  for (const x of [29, 31.4, 33.6, 35]) s.dot(x, 49, tooth, x === 29 || x === 35 ? 3 : 2); s.dot(30.4, 46, claw, 2); s.dot(33.6, 46, claw, 2);
  /* worn horns from the brow, sweeping back and out, ridged, the tips curling up */
  horn2(s, [[28, 37], [22, 34], [18, 30], [17, 25.6]], 4, horn); horn2(s, [[36, 37], [42, 34], [46, 30], [47, 25.6]], 4, horn);
  for (const [x, y] of [[23, 34], [20, 31.6], [41, 34], [44, 31.6]]) s.line(x, y, x + (x < 32 ? 1 : -1), y + 1.6, hornD, 1);
  const F = A.FORM; F.vol(s, hd, 32, 43, 8, 6.6, { pad: 1, lift: .08 }); F.cast(s, sc, 32, 51, 5, 1.2); F.vol(s, sc, 32, 45, 12.4, 8, { pad: .96 }); F.vol(s, M.mem, 32, 22, 31, 22, { max: 3 });
  F.bounce(s, [sc, scD, belly, M.mem, horn, hornD, hd]);
  s.outline();
  for (const x of [27.4, 36.6]) { F.dab(s, x, 40.4, 1.5, 1.1, '#3a1418'); F.dab(s, x, 40.5, .95, .75, '#ffd24a'); F.dab(s, x, 40.6, .3, .55, '#2a1008'); F.dab(s, x - .3, 40.2, .36, .32, '#ffffff'); }
  s.line(25.4, 38.6, 29.4, 39.6, scD, 0); s.line(34.6, 39.6, 38.6, 38.6, scD, 0);
  for (const [x, y] of [[30, 33], [34, 31], [31, 29], [35, 27]]) s.fix(x, y, '#8a8080');
  for (const [x, y] of [[8, 28], [14, 36], [4, 40], [58, 38], [52, 4], [12, 3], [60, 30]]) s.fix(x, y, '#c8c0c0');
  for (const [x, y] of [[10, 38], [54, 40], [2, 30], [62, 26]]) s.fix(x, y, '#ffb040');
  return s; };

/* ================= The Stormcrown Ram: a great mountain ram, lightning caught between its curled horns =================
   Front view, matching its profile (js/pixel_miniboss_profiles.js; docs/anatomy/hoofed.md, argali): a short wild coat
   over a deep chest, the barrel bulging past the shoulders, forelegs straight down from the points of the shoulder to
   cloven hooves, the hind feet a little wider behind; the long face coming at us with the eyes on its sides; the horns
   the widest thing, each leaving the brow, sweeping back, down round the ear and forward past the cheek, tips out, the
   lightning running round them */
const stormram = () => { const s = pane(), coat = s.mat('#b4a88e', { cool: '#2a2440', warm: '#fff0d0' }), coatD = s.mat('#8a7e68', { cool: '#2a2440' }), pale = s.mat('#ece4cc', { cool: '#3a3a5a' }), leg = s.mat('#d8ceb4', { cool: '#3a3a5a' }),
    hoof = s.mat('#2a241e'), horn = s.mat('#c8a04a', { warm: '#fff4c0' }), hornD = s.mat('#8a6a2a'), bolt = s.mat('#8adcff', { warm: '#ffffff' });
  const tube = (...a) => A.HAND.tube(...a), zig = pts => { for (let i = 1; i < pts.length; i++) s.thick(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], bolt, 1); };
  const hoofAt = (x, m) => { s.poly([[x - 2.2, 61], [x - 1.8, 58.8], [x + 1.8, 58.8], [x + 2.2, 61]], m); s.line(x, 59.2, x, 61, m, 0); };
  /* hind legs behind, set a little wider */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); tube(s, [[X(23), 43], [X(23.4), 50], [X(23.4), 57.4]], 2.2, 1.4, coatD); hoofAt(X(23.4), hoof); }
  /* the barrel, wider than the chest, the rump's pale patch just showing below it */
  s.ell(32, 37, 11.4, 6.8, coat); s.ell(32, 43, 6, 1.6, pale);
  /* forelegs: straight from the points of the shoulder, the carpus a knob, the cannon slim, dewclaws behind */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); s.ell(X(27), 35, 4.4, 6, coat);
    tube(s, [[X(27.4), 37], [X(27.6), 50]], 2.4, 1.9, coat); s.ell(X(27.6), 50, 2, 1.5, leg); tube(s, [[X(27.6), 50], [X(27.6), 57.4]], 1.6, 1.4, leg); hoofAt(X(27.6), hoof); }
  /* the chest between them and the pale ruff hanging from the throat */
  s.ell(32, 37, 5, 6.4, coat); s.poly([[30, 29], [34, 29], [34.6, 34], [33.2, 39], [32, 40.4], [30.8, 39], [29.4, 34]], pale);
  /* the neck rising behind the head */
  s.ell(32, 27, 5.4, 5, coat);
  /* the horns: from the brow, back and out, down round the ear and forward past the cheek, the tips turned out */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32);
    s.poly([[X(24.6), 21.4], [X(20.6), 22.2], [X(24.4), 23.6]], coatD);
    K.horn2(s, [[X(29.4), 15], [X(26.4), 12], [X(22.4), 12.2], [X(19.2), 15], [X(18), 19.4], [X(18.8), 23.6], [X(21.4), 26.4], [X(24.2), 26.4], [X(25), 23.8], [X(23), 22.2], [X(20.4), 23.4], [X(17.6), 27], [X(15.4), 29.6]], 8.4, horn); }
  /* the head: the broad brow between the horn roots, the long face foreshortened toward us, a pale muzzle */
  s.poly([[27.4, 14.6], [30, 13.4], [34, 13.4], [36.6, 14.6], [37, 18.4], [35.6, 23], [34.8, 28.2], [33.6, 30], [30.4, 30], [29.2, 28.2], [28.4, 23], [27, 18.4]], coat); s.edges(coat); s.poly([[29.4, 26], [34.6, 26], [34.2, 29.2], [33.2, 30.4], [30.8, 30.4], [29.8, 29.2]], pale);
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32);
    for (const [x0, y0, x1, y1] of [[26.6, 10.4, 26.8, 13.6], [22.6, 10.6, 23.2, 13.6], [18.6, 13.4, 20.4, 15.4], [16.4, 19, 18.8, 19.6], [17, 23.8, 19, 23], [20.8, 28, 21.4, 26.2], [24.4, 27.4, 23.6, 25.8]]) s.line(X(x0), y0, X(x1), y1, hornD, 2); }
  const F = A.FORM; F.vol(s, coat, 32, 37, 11.4, 6.8, { max: 3 }); for (const d of [-1, 1]) F.vol(s, coat, 32 + d * 5, 35, 4.4, 6, { lift: .04 });
  F.vol(s, coat, 32, 21, 5.4, 8, { lift: .1, pad: 1 }); for (const d of [-1, 1]) F.vol(s, horn, 32 + d * 11.6, 20, 7.6, 8.4, { lift: .12, pad: 1.1 });
  F.cast(s, [coat, pale], 32, 30.4, 5, 1.4); F.cast(s, coat, 32, 44, 8, 1.4); F.vol(s, coatD, 32, 50, 14, 10, { max: 2 });
  F.bounce(s, [coat, coatD, pale, leg, horn]);
  s.outline();
  /* the lightning running round both spirals and a crown of it between the horn roots */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32); zig([[X(27.4), 10.6], [X(24.6), 11.4], [X(22.6), 9.8], [X(19.6), 12], [X(16.8), 12.4], [X(15.6), 15.6], [X(13.6), 17.4]]); zig([[X(14.4), 21], [X(13.4), 24.4], [X(15.2), 25.4], [X(15.4), 28.4], [X(12.6), 31.4]]); }
  zig([[30.4, 12.6], [31.4, 9.6], [30, 8.6], [32, 4.6]]); zig([[33.6, 12.6], [34.6, 9.4], [33.4, 8.4], [35.2, 5.6]]);
  for (const [x, y] of [[32, 4.6], [35.2, 5.6], [12.6, 31.4], [51.4, 31.4]]) s.fix(x, y, '#ffffff'); for (const [x, y] of [[28, 6], [37, 7], [10.6, 27], [53.4, 27], [11, 14], [53, 14]]) s.fix(x, y, '#c8f0ff');
  for (const x of [28.6, 35.4]) { F.dab(s, x, 20.4, 1.1, 1, '#3a2a1e'); F.dab(s, x, 20.5, .75, .65, '#ffe060'); F.dab(s, x, 20.6, .6, .26, '#2a1a08'); F.dab(s, x - .3, 20.2, .28, .26, '#ffffff'); }
  F.ink(s, 30.4, 27.4, 31.2, 28.4, '#2a241e', .3); F.ink(s, 33.6, 27.4, 32.8, 28.4, '#2a241e', .3); F.ink(s, 31.2, 29.6, 32.8, 29.6, '#6a5a48', .25);
  return s; };

/* ================= Cloudbreaker: a great finned thing that swims the cloud sea =================
   Front view, matching its profile (js/pixel_miniboss_profiles.js; docs/anatomy/birds-reptiles.md, a humpback's plan):
   the broad rounded head coming at us, the wide jaw line curving up to an eye at each corner, the mouth a little open on
   its baleen, the long knobbled flippers out to the sides like wings, the small fin and the flukes behind it, edge-on */
const cloudbreaker = () => { const s = pane(), back = s.mat('#4a6ea8', { warm: '#e8f4ff' }), belly = s.mat('#d8e4f4'), fin = s.mat('#3a5484'), flip = s.mat('#c8d8ee', { cool: '#2a3a6a' }), cloud = s.mat('#eef2fa', { cool: '#3a4a7a' }), cloudD = s.mat('#b8c4dc', { cool: '#3a4a7a' }),
    mouth = steps(s, ['#140810', '#1e0c18', '#2a1222', '#2a1222', '#2a1222']), spot = s.mat('#9ac8ff', { warm: '#ffffff' });
  /* the cloud sea under it */
  for (const [x, y, rx, ry, m] of [[4, 60, 3, 1.4, 1], [9, 59.6, 3.4, 2, 0], [14, 60.2, 2.6, 1.2, 1], [50, 60.2, 2.6, 1.2, 1], [55, 59.4, 3.4, 2.2, 0], [60.4, 60, 3, 1.4, 1]]) s.ell(x, y, rx, ry, m ? cloudD : cloud);
  /* behind the head: the flukes, edge-on, their tips past the body, and the small fin on the hump */
  s.poly([[17, 50.6], [32, 49.8], [47, 50.6], [47, 51.6], [32, 51.4], [17, 51.6]], fin); s.poly([[31, 46], [32, 43.6], [33, 46]], fin);
  /* the flippers, rooted low behind the head, out to the sides, knobbled on the leading edge, the tips down */
  for (const d of [-1, 1]) { const X = x => 32 + d * (x - 32);
    s.poly([[X(26), 54.6], [X(18), 55.4], [X(10), 56.6], [X(3.6), 58.4], [X(2.4), 59.4], [X(6), 59.4], [X(14), 58.4], [X(22), 57.6], [X(27), 57.2]], flip);
    for (const x of [8, 12, 16, 20]) s.ell(X(x), 55.2 + (26 - x) * .115, .8, .7, flip); }
  /* the head: broad and rounded, the flat rostrum on top, the pale throat below the mouth */
  s.ell(32, 52, 9, 7, back); s.ell(32, 57.2, 7, 2.6, belly);
  /* the mouth a little open, the jaw line curving up at each corner to the eye */
  s.poly([[24.4, 51], [28, 53.2], [32, 53.8], [36, 53.2], [39.6, 51], [37.6, 53.8], [32, 54.8], [26.4, 53.8]], mouth, { flat: 2 });
  const F = A.FORM; F.vol(s, back, 32, 51, 9, 7, { pad: 1, lift: .06 }); F.vol(s, belly, 32, 57.4, 7, 2.6, { max: 3 }); for (const d of [-1, 1]) F.vol(s, flip, 32 + d * 15, 57, 12, 3, { lift: .1 });
  F.bounce(s, [back, belly, fin, flip, cloud, cloudD]);
  s.outline();
  for (let x = 26; x <= 38; x += .7) { const y = 53 - Math.abs(x - 32) * .2; F.ink(s, x, y, x, y + .8, (x * 10) % 14 < 7 ? '#c8bca0' : '#9a8e74', .16); }
  for (const x of [29, 32, 35]) F.dab(s, x, 47.6 + Math.abs(x - 32) * .1, .45, .4, '#8aa8d8');
  F.ink(s, 31, 45.8, 31.6, 46.2, '#1a2848', .3); F.ink(s, 33, 45.8, 32.4, 46.2, '#1a2848', .3);
  for (const [x, y] of [[29, 50], [35, 49.6], [27.6, 48]]) s.dot(x, y, spot, 3);
  for (const x of [23.8, 40.2]) { F.dab(s, x, 50.2, .9, .9, '#2a3e64'); F.gaze(s, x, 50.3, { rx: .6, ry: .7, col: '#0c1424', light: '#ffffff' }); }
  for (const [x, y] of [[8, 46], [16, 44], [56, 45]]) s.fix(x, y, '#c8d4ec');
  return s; };

Object.assign(A.BIG, { gnarlroot, rookmother, brinemaw, lanternjack, hoarfang, cairnwarden, bellringer, gallowmoth, slagmaw, ashmatriarch, stormram, cloudbreaker });
/* the fight stage draws a creature at its own scale through its side view (combat_motion.js fineFoeUrl): the bosses,
   tower bosses and mini-bosses register their 64 x 64 drawing as that view, so on the stage it is painted at the
   stage's detail (one art pixel per design px) instead of blown up */
A.BIG_VIEWS = A.BIG_VIEWS || { front: {}, side: {} };
for (const id of Object.keys(A.BIG)) if (!A.BIG_VIEWS.side[id]) A.BIG_VIEWS.side[id] = () => A.bigSprite(id);
A.MINI_BIG = ['gnarlroot', 'rookmother', 'brinemaw', 'lanternjack', 'hoarfang', 'cairnwarden', 'bellringer', 'gallowmoth', 'slagmaw', 'ashmatriarch', 'stormram', 'cloudbreaker'];
})();
