/* Idlewick pixel art: 64 x 64 front views for the big creatures (owner, 29 Nov 2026: one pixel size for everything; the
   field guide's large "photo" of a big creature blew its 32 x 32 front view up to 6x). Each matches its 64 x 64 side
   drawing (js/pixel_big_beasts.js): same palette, build and signature detail, seen face on, as menus and the field guide
   show creatures (owner, 28 Nov 2026: front views for menus and guides, side views for fights and scenes). Symmetric
   bodies are drawn as a left half, mirrored, then relit from the top left as one mass (A.HAND.relight) so the light
   stays the game's; one-sided details (a club, a staff) go on after. Feet on row 61; fliers hover. Drawn in code. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.HAND || !A.BIG_VIEWS) return;
const P = A.BossPainter, { mat, tube, glint, dots, slab, eye, relight, swap, grain } = A.HAND;
const pane = () => new P(64, 64);
const fixed = (s, a) => s.mat(a);
/* copy the left half onto the right, mirrored (before the outline) */
const mirror = s => { const W = s.W || s.w, H = s.H || s.h; for (let y = 0; y < H; y++) for (let x = 0; x < W / 2; x++) { const i = y * W + x, j = y * W + W - 1 - x; s.m[j] = s.m[i]; s.l[j] = s.l[i]; } }; /* on the fine grid */
/* at the fine detail the pattern runs over fine pixels, two tall: hair-fine strands at the same density */
const fur = (s, m, k = 7) => grain(s, m, (x, y, l, fx, fy) => { if (!(l > 0)) return null; const K = s.K || 1, X = K > 1 ? Math.floor((fx + .5) * K) : x, Y = K > 1 ? Math.floor((fy + .5) * K / 2) : y; return ((X * 13 + Y * 7 + (X * Y) % 5) % k === 0) ? Math.max(1, l - 1) : null; });
const eyes2 = (s, x, y, col) => { if (s.K > 1) { const cr = Math.max(.3, .9 / s.K); /* a round iris with its catch-light on the fine grid */
    A.fineEach(s, x, y, x + 2, y + 2, (px, py, X, Y) => { const nx = px - x - 1, ny = py - y - 1; if (nx * nx + ny * ny > 1) return; const hl = (px - x - .62) ** 2 + (py - y - .62) ** 2 <= cr * cr; s.ff(X, Y, hl ? A.mix(col, '#ffffff', .55) : nx + ny > .55 ? A.mix(col, '#2a1010', .35) : col); }); return; }
  s.fix(x, y, A.mix(col, '#ffffff', .55)); s.fix(x + 1, y, col); s.fix(x, y + 1, col); s.fix(x + 1, y + 1, A.mix(col, '#2a1010', .35)); };

/* ================= Mountain troll ================= */
const troll = () => { const s = pane(), hide = mat(s, '#8a9a78', { cool: '#1a1838' }), belly = mat(s, '#a8b48e'), moss = mat(s, '#5f8a3c', { warm: '#e8ffb0' }), strap = mat(s, '#6a4a30'), nail = mat(s, '#3a3428'), stone = mat(s, '#8a8a8e'), club = mat(s, '#7a5232'), clubD = mat(s, '#5a3a22'), tusk = mat(s, '#efe2c4');
  /* left half: shoulder hump, long arm to the ground, a short leg */
  s.ell(32, 30, 17, 15, hide); s.ell(18, 22, 9, 8, hide); tube(s, [[16, 24], [10, 38], [8, 52]], 5, 4.4, hide); s.ell(8, 54, 4.6, 3.6, hide);
  tube(s, [[24, 44], [23, 54], [23, 58]], 5.4, 4.6, hide); s.ell(23, 60, 6.4, 2.4, nail, { flat: 1 });
  mirror(s); relight(s, hide, 26, 22, 30, 28);
  s.ell(32, 36, 10, 9, belly); s.poly([[20, 42], [44, 42], [42, 52], [32, 49], [22, 52]], strap); s.edges(strap);
  swap(s, hide, moss, (x, y) => y < 20 + Math.sin(x / 3) * 2 && (x + y) % 3 !== 0); s.ell(14, 16, 2, 1.6, stone); s.ell(48, 15, 1.6, 1.3, stone);
  /* the head low between the shoulders: brow, a great nose, tusks */
  s.ell(32, 22, 9, 8, hide); s.ell(32, 26, 4, 3.6, hide); s.poly([[22, 18], [42, 18], [40, 21], [24, 21]], mat(s, '#5f6e52'));
  /* the club in its right hand (our left), head on the ground */
  tube(s, [[8, 52], [4, 58]], 2, 2.4, club); s.ell(5, 58, 5, 4.4, club); dots(s, [[3, 57], [7, 59]], clubD, 1);
  if (s.K > 1) { fur(s, hide, 10); fur(s, belly, 10); } /* fine warts and creases in the hide */ s.outline();
  s.poly([[27, 31], [28, 26], [29, 31]], tusk); s.poly([[35, 31], [36, 26], [37, 31]], tusk); s.line(26, 31, 38, 31, nail, 0);
  eyes2(s, 27, 20, '#f6d24a'); eyes2(s, 35, 20, '#f6d24a'); s.set(31, 28, nail, 1); s.set(33, 28, nail, 1); return s; };

/* ================= Yeti ================= */
const yeti = () => { const s = pane(), furM = mat(s, '#e8eef2', { cool: '#2a3a5a', warm: '#ffffff' }), skin = mat(s, '#7a8aa8'), claw = mat(s, '#3a4458'), mouth = fixed(s, ['#1a0c14', '#2a1020', '#5a2030', '#7a3040', '#7a3040']), fang = mat(s, '#f8f4ea');
  s.ell(32, 32, 16, 16, furM); s.ell(32, 16, 10, 9, furM); tube(s, [[18, 22], [12, 36], [10, 46]], 5, 4.2, furM); s.ell(10, 48, 4, 3.6, skin);
  tube(s, [[25, 44], [24, 54], [24, 58]], 5.6, 4.6, furM); s.ell(24, 60, 6.4, 2.4, skin, { flat: 1 }); for (const [x, h] of [[24, 6], [28, 8]]) s.poly([[x - 2, 9], [x, 9 - h], [x + 2, 9]], furM);
  for (const [x, y] of [[16, 30], [14, 40], [20, 48]]) s.poly([[x - 2, y], [x, y + 4], [x + 2, y]], furM);
  mirror(s); relight(s, furM, 26, 20, 26, 28); fur(s, furM, 6);
  s.ell(32, 20, 7, 6, skin); s.ell(32, 24, 4, 2.6, skin); for (const x of [8, 10, 12, 52, 54, 56]) s.set(x, 51, claw, 1);
  s.outline();
  s.poly([[27, 24], [37, 24], [36, 28], [28, 28]], mouth); s.poly([[28, 24], [29, 27], [30, 24]], fang); s.poly([[34, 24], [35, 27], [36, 24]], fang);
  eyes2(s, 28, 18, '#2a3a6a'); eyes2(s, 34, 18, '#2a3a6a'); s.line(27, 16, 30, 17, claw, 0); s.line(37, 16, 34, 17, claw, 0); return s; };

/* ================= Cloud giant ================= */
const cloud_giant = () => { const s = pane(), robe = mat(s, '#4a5a8a', { warm: '#d0e0ff' }), robeD = mat(s, '#36426a'), skin = mat(s, '#e8d0c0'), beard = mat(s, '#eef0f4', { cool: '#3a4a6a', warm: '#ffffff' }), staff = mat(s, '#8a6a42'), gold = mat(s, '#e8c060'), cloud = mat(s, '#dce4ec', { cool: '#5a6a8a', warm: '#ffffff' }), boot = mat(s, '#3a3040');
  s.poly([[24, 22], [32, 22], [32, 58], [16, 58]], robe); tube(s, [[24, 24], [17, 34], [16, 42]], 3.8, 3.2, robe); s.ell(16, 43, 2.8, 2.6, skin); s.ell(26, 59, 4, 2.6, boot);
  mirror(s); relight(s, robe, 26, 30, 18, 32); s.rect(18, 34, 28, 3, gold); s.line(32, 22, 32, 58, robeD, 1);
  s.ell(32, 12, 8, 8.4, skin); s.ell(32, 6, 8.4, 4.4, beard); s.poly([[24, 14], [40, 14], [42, 24], [36, 38], [32, 40], [28, 38], [22, 24]], beard); s.edges(beard); relight(s, beard, 30, 20, 12, 18);
  tube(s, [[52, 4], [52, 61]], 1.6, 1.6, staff); s.ell(52, 5, 3, 3, gold); glint(s, [[51, 4]], '#ffffff');
  for (const [x, y, rx, ry] of [[8, 60, 7, 3], [22, 62, 8, 2.4], [42, 62, 8, 2.4], [56, 60, 7, 3]]) s.ell(x, y, rx, ry, cloud);
  s.outline();
  eye(s, 29, 11, { ink: '#2a2a4a' }); eye(s, 35, 11, { ink: '#2a2a4a' }); s.line(27, 9, 30, 9, beard, 4); s.line(34, 9, 37, 9, beard, 4); s.set(32, 15, skin, 1); return s; };

/* ================= Sky golem / Magma golem ================= */
const golemFront = o => { const s = pane(), st = mat(s, o.stone, { cool: o.cool || '#1a1838' }), stD = mat(s, o.dark);
  s.rect(14, 18, 18, 14, st); s.rect(16, 32, 16, 12, st); s.rect(6, 20, 9, 10, st); s.rect(5, 30, 8, 10, st); s.rect(4, 40, 9, 8, st); s.rect(18, 44, 10, 16, st); s.rect(16, 58, 14, 3, st); s.rect(24, 6, 8, 12, st);
  mirror(s); s.edges(st);
  for (const [x, y, w] of [[14, 25, 36], [16, 38, 32], [5, 29, 8], [51, 29, 8], [4, 39, 9], [51, 39, 9], [18, 51, 10], [36, 51, 10]]) s.rect(x, y, w, 1, stD, { flat: 1 });
  return { s, st, stD }; };
const golem = () => { const { s, st, stD } = golemFront({ stone: '#c8c0a6', dark: '#948c76' }), moss = mat(s, '#6a9a4a', { warm: '#e8ffb0' }), rune = fixed(s, ['#103048', '#2a8ac8', '#5ad0ff', '#a8ecff', '#ffffff']);
  swap(s, st, moss, (x, y) => (y === 6 || y === 18) && x % 3 !== 0); dots(s, [[15, 19], [47, 21], [6, 21]], moss, 3);
  s.outline(); for (const x of [27, 35]) { s.dot(x, 11, rune, 3); s.dot(x + 1, 11, rune, 4); s.dot(x, 12, rune, 2); s.dot(x + 1, 12, rune, 2); }
  for (const [x, y] of [[30, 28], [31, 29], [32, 28], [33, 29], [32, 30]]) s.dot(x, y, rune, 2); glint(s, [[6, 8], [58, 12]], '#cfe8ff'); return s; };
const magma_golem = () => { const { s } = golemFront({ stone: '#6a4a3a', dark: '#4a3228', cool: '#1a0c18' }), lava = fixed(s, ['#3a0c04', '#c83a10', '#ff7a1a', '#ffc04a', '#fff0a0']);
  for (const [x, y] of [[14, 18], [49, 18], [24, 6], [39, 6], [4, 40], [59, 40]]) s.set(x, y, null);
  s.outline(); for (const [x, y, w] of [[15, 25, 34], [17, 38, 30], [24, 13, 16]]) for (let i = 0; i < w; i++) s.dot(x + i, y, lava, (i % 5 === 2) ? 4 : 2);
  s.ell(32, 31, 3, 3, lava); s.dot(32, 30, lava, 4); for (const x of [27, 35]) { s.dot(x, 10, lava, 4); s.dot(x + 1, 10, lava, 3); s.dot(x, 11, lava, 3); }
  glint(s, [[10, 4], [54, 6], [32, 1]], '#ffb04a'); return s; };

/* ================= Ember drake / Cloud wyvern (face on, wings up) ================= */
const dragonFront = o => { const s = pane(), sc = mat(s, o.scale, { warm: '#fff0b0' }), bel = mat(s, o.belly), wing = mat(s, o.wing), wingD = mat(s, o.wingD), horn = mat(s, '#efe2c4'), stud = mat(s, o.stud || '#e8b440'), claw = mat(s, '#2a2420');
  slab(s, [[22, 30], [4, 6], [2, 18], [6, 26], [2, 34], [14, 38]], wing); for (const [x, y] of [[4, 8], [3, 20], [4, 30]]) s.line(20, 30, x + 2, y, wingD, 1);
  s.ell(32, 40, 11, 10, sc); tube(s, [[26, 46], [24, 56], [24, 60]], 4, 3.2, sc); for (const x of [21, 24, 27]) s.set(x, 61, claw, 2);
  if (o.quad) { tube(s, [[24, 40], [20, 52], [20, 58]], 3.6, 3, sc); for (const x of [18, 21]) s.set(x, 60, claw, 2); }
  tube(s, [[32, 32], [32, 22]], 5, 4.4, sc); s.ell(32, 16, 7, 6, sc); s.poly([[27, 12], [22, 2], [25, 3], [29, 10]], horn);
  mirror(s); relight(s, sc, 28, 26, 16, 26); s.ell(32, 42, 6, 7, bel); s.ell(32, 20, 4, 3, sc);
  s.outline(); eyes2(s, 27, 14, o.eye); eyes2(s, 35, 14, o.eye); s.set(30, 21, claw, 1); s.set(34, 21, claw, 1);
  for (const y of [28, 31, 34]) s.set(32, y, stud, 3); return s; };
const drake = () => { const s = dragonFront({ scale: '#4aa86a', belly: '#e8dc9a', wing: '#5ab87a', wingD: '#3a8a58', eye: '#ffb03a', quad: true }); glint(s, [[31, 24], [33, 24]], '#ffb04a'); return s; };
const wyvern = () => dragonFront({ scale: '#b8b0e8', belly: '#f4f0ff', wing: '#c8c0f4', wingD: '#9a90d8', eye: '#7a5aff', stud: '#e8c060' });

/* ================= Abyssal horror ================= */
const horror = () => { const s = pane(), flesh = mat(s, '#9a4a7a', { cool: '#1a0c28', warm: '#ffd0e0' }), fleshD = mat(s, '#6a2a5a'), inner = fixed(s, ['#1a0610', '#3a0c20', '#5a1430', '#8a2a48', '#c85a70']), tooth = mat(s, '#f0e4d0'), white = mat(s, '#f4ece0'), sucker = mat(s, '#d88ab0');
  for (const pts of [[[26, 42], [20, 50], [18, 58], [22, 62]], [[20, 38], [10, 44], [6, 52], [10, 56]], [[30, 44], [29, 54], [31, 60]]]) tube(s, pts, 3.4, 1.2, flesh);
  tube(s, [[24, 40], [16, 48], [14, 56]], 3, 1, fleshD); s.ell(32, 24, 19, 17, flesh); mirror(s); relight(s, flesh, 26, 16, 24, 24); fur(s, flesh, 9);
  s.ell(32, 36, 9, 4, inner); for (let x = 24; x <= 38; x += 3) { s.poly([[x, 33], [x + 1, 36], [x + 2, 33]], tooth); s.poly([[x + 1, 40], [x + 2, 37], [x + 3, 40]], tooth); }
  s.outline();
  const E = (x, y, r) => { s.ell(x, y, r, r, white); s.fix(x, y, '#1a0c14'); if (r > 2) { s.fix(x + 1, y, '#1a0c14'); s.fix(x, y + 1, '#1a0c14'); s.fix(x - 1, y - 1, '#ffffff'); } };
  E(25, 20, 3.4); E(39, 20, 3.4); E(32, 12, 2.4); E(18, 28, 1.6); E(46, 28, 1.6); E(32, 26, 1.6);
  dots(s, [[19, 52], [44, 52], [8, 46], [56, 46], [30, 56], [34, 56]], sucker, 3); s.flies = true; return s; };

/* ================= Storm elemental ================= */
const storm_elemental = () => { const s = pane(), cloud = mat(s, '#a8c8e8', { cool: '#1a2a5a', warm: '#ffffff' }), cloudD = mat(s, '#6a8ab0'), core = fixed(s, ['#0a1830', '#4a8ae8', '#8ad0ff', '#dff4ff', '#ffffff']), bolt = fixed(s, ['#3a3010', '#e8c040', '#ffe880', '#fffad0', '#ffffff']);
  for (const [x, y, rx, ry] of [[24, 14, 11, 9], [12, 22, 8, 7], [22, 26, 12, 10], [28, 38, 8, 8], [30, 48, 5, 6], [31, 56, 3, 4]]) s.ell(x, y, rx, ry, cloud);
  s.ell(20, 30, 7, 3.4, cloudD); mirror(s); relight(s, cloud, 26, 14, 26, 28);
  if (s.K > 1) { fur(s, cloud, 8); fur(s, cloudD, 7); } /* fine wisps in the cloud */ s.outline(); s.ell(32, 24, 5, 4, core); for (const x of [26, 37]) { s.dot(x, 18, core, 4); s.dot(x + 1, 18, core, 4); s.dot(x, 19, core, 3); s.dot(x + 1, 19, core, 2); }
  for (const pts of [[[32, 59], [29, 61], [32, 62], [30, 63]], [[10, 30], [6, 38], [9, 39], [4, 48]], [[54, 30], [58, 38], [55, 39], [60, 48]]]) for (let i = 1; i < pts.length; i++) s.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], bolt, 3);
  glint(s, [[4, 10], [60, 8], [8, 56], [56, 54]], '#cfe8ff'); s.flies = true; return s; };

/* ================= Elephant seal ================= */
const elephant_seal = () => { const s = pane(), hide = mat(s, '#8a7462', { cool: '#1a1830', warm: '#ffe8d0' }), hideD = mat(s, '#64523f'), flip = mat(s, '#4a3a2e'), scar = mat(s, '#c8a490'), mouth = fixed(s, ['#1a0c0c', '#3a1818', '#6a2a2a', '#8a3a3a', '#8a3a3a']);
  s.ell(32, 50, 26, 12, hide); s.ell(32, 36, 16, 14, hide); s.poly([[6, 52], [14, 50], [12, 62], [2, 60]], flip); mirror(s); relight(s, hide, 26, 34, 28, 26);
  s.ell(32, 22, 10, 9, hide); s.ell(32, 30, 4, 3, hide); tube(s, [[32, 26], [32, 34], [31, 38]], 4, 3, hide);
  for (let x = 8; x < 56; x++) s.set(x, 61, hideD, 1); s.line(24, 34, 28, 40, scar, 3); s.line(40, 36, 37, 42, scar, 3);
  if (s.K > 1) { fur(s, hide, 7); fur(s, hideD, 7); } /* fine creases in the hide */ s.outline(); s.ell(32, 40, 3, 1.4, mouth); eye(s, 27, 19, { ink: '#1a0c0c' }); eye(s, 36, 19, { ink: '#1a0c0c' }); dots(s, [[31, 36], [33, 36]], hideD, 1); return s; };

/* ================= Polar bear ================= */
const polar_bear = () => { const s = pane(), furM = mat(s, '#f2ead8', { cool: '#3a4a6a', warm: '#ffffff' }), nose = mat(s, '#1a1a22'), pad = mat(s, '#2a2a34');
  s.ell(32, 34, 20, 14, furM); tube(s, [[22, 40], [21, 52], [21, 58]], 6, 5, furM); s.ell(21, 60, 6.6, 2.4, furM, { flat: 2 }); for (const x of [17, 20, 23]) s.set(x, 61, pad, 1);
  s.ell(32, 28, 10, 9, furM); s.ell(24, 21, 2.6, 2.4, furM); mirror(s); relight(s, furM, 26, 22, 24, 22); fur(s, furM, 9);
  s.ell(32, 33, 5, 4, furM);
  if (s.K > 1) { fur(s, furM, 11); fur(s, furM, 13); } /* a second, finer coat */ s.outline(); s.ell(32, 32, 2.2, 1.6, nose); s.set(31, 31, nose, 3); s.line(30, 36, 34, 36, pad, 0); eye(s, 28, 27, { ink: '#1a1a22' }); eye(s, 35, 27, { ink: '#1a1a22' }); return s; };

/* ================= Kraken calf ================= */
const kraken_calf = () => { const s = pane(), skin = mat(s, '#9a4a7a', { cool: '#1a0c30', warm: '#ffd0d8' }), skinD = mat(s, '#6a2a58'), under = mat(s, '#e8a8b8'), water = fixed(s, ['#0a1a30', '#2a5a8a', '#4a8ac0', '#a8d8f0', '#ffffff']), white = mat(s, '#f6e8c0');
  for (const pts of [[[26, 46], [14, 54], [6, 60], [2, 56]], [[28, 48], [22, 58], [16, 62]], [[30, 48], [30, 58], [26, 62]]]) tube(s, pts, 3.6, 1.2, skin);
  tube(s, [[24, 44], [16, 48], [10, 46]], 3, 1, skinD); s.ell(32, 22, 13, 18, skin); s.ell(32, 42, 12, 8, skin); slab(s, [[20, 16], [11, 20], [9, 28], [18, 24]], skinD);
  mirror(s); relight(s, skin, 26, 16, 18, 30); fur(s, skin, 11); s.ell(32, 46, 6, 3, under);
  s.outline(); for (const x of [25, 39]) { s.ell(x, 38, 3.4, 3.2, white); s.fix(x, 38, '#1a0c14'); s.fix(x + 1, 38, '#1a0c14'); s.fix(x, 39, '#1a0c14'); s.fix(x - 1, 37, '#ffffff'); }
  dots(s, [[8, 58], [56, 58], [20, 60], [44, 60]], under, 3); for (let x = 0; x < 64; x++) if ((x + 2) % 7 < 4) s.dot(x, 62 + (x % 2), water, (x % 7 === 1) ? 4 : 2); return s; };

/* ================= Eclipse roc ================= */
const eclipse_roc = () => { const s = pane(), feather = mat(s, '#2a2a40', { cool: '#0a0a1a', warm: '#c8c0ff' }), featherD = mat(s, '#1a1a2a'), breast = mat(s, '#4a4a64'), beak = mat(s, '#e8c060'), talon = mat(s, '#d8a840'), dk = fixed(s, ['#0a0a12', '#0a0a12', '#141420', '#141420', '#141420']);
  A.fineEach(s, 16, 0, 48, 30, (px, py, X, Y) => { const d = Math.hypot(px - 32, py - 14); if (d <= 11) s.sf(X, Y, dk, 2); else if (d <= 12.6) s.ff(X, Y, d < 11.8 ? '#ffe8a0' : '#e8803a'); }); /* on the fine grid */
  slab(s, [[24, 28], [2, 8], [0, 22], [4, 34], [10, 42], [22, 44]], feather); for (const [x, y] of [[3, 14], [2, 26], [6, 36]]) s.line(22, 32, x + 3, y, featherD, 1);
  s.ell(32, 38, 11, 13, feather); tube(s, [[28, 50], [27, 58]], 2.2, 1.8, talon); s.line(27, 59, 23, 61, talon, 2); s.line(27, 59, 28, 61, talon, 2);
  mirror(s); relight(s, feather, 26, 30, 24, 26); s.ell(32, 40, 6, 9, breast);
  s.ell(32, 20, 6, 6, feather); s.poly([[29, 23], [35, 23], [32, 30]], beak); s.edges(beak);
  s.outline(); eyes2(s, 28, 18, '#ffc040'); eyes2(s, 35, 18, '#ffc040'); s.set(32, 29, beak, 0); return s; };

const FRONT = { troll, yeti, cloud_giant, golem, magma_golem, drake, wyvern, horror, storm_elemental, elephant_seal, polar_bear, kraken_calf, eclipse_roc };
for (const [id, f] of Object.entries(FRONT)) A.BIG_VIEWS.front[id] = () => A.fineFinish(f());
})();
