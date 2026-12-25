/* Idlewick pixel art: the full gauntlet, by hand (docs/hand-art.md; js/gauntlet.js is what it does). Four things to get
   over, each built by the person you beat for it: Sibbie's climbing wall, with arrows for footholds; Dob's iron bars, the
   fourth one bent; Corwen's beam, with the footprints chalked on; and some of Aldous's steps with his lunch on top. Marro's
   slate stands at the end. And the hero getting over them: running, climbing, swinging and wobbling. A.GAUNTLET hands out
   pictures ready for the page: { url, w, h }. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pal, node } = H, q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const W = P.wood, OK = P.oak, IR = P.iron, RO = P.rope, LI = P.linen, ST = pal('#d8d5cc', '#b3b0aa', '#8b8a8a', '#62636a', '#33343d'), MUD = pal('#8a6a4a', '#6d4f37', '#543b2a', '#3d2a20', '#241812');
const post = (g, x0, x1, top, foot, w = 9) => { g.poly(q(x0,foot, x1,top, x1 + w,top, x0 + w,foot), W.m); g.poly(q(x0,foot, x1,top, x1 + 3,top, x0 + 3,foot), W.l); g.line(q(x1 + w - 2,top + 4, x0 + w - 2,foot - 3), W.d); };

/* Sibbie's: six boards with arrows shot into them to climb by. One went in where nobody will ever put a foot */
const wall = () => { const g = new G(126, 176);
  g.poly(q(88,174, 100,46, 106,46, 98,174), W.d); g.poly(q(99,174, 104,66, 110,68, 120,174, 112,174, 107,96, 105,174), W.d);
  post(g, 8, 10, 8, 174); post(g, 84, 82, 6, 174);
  const y = [14, 39, 64, 88, 113, 138], tilt = [1, -1, 1, 0, -1, 2];
  y.forEach((t, i) => { const a = 4 + (i % 2) * 3, b = 96 - (i % 3) * 3, k = tilt[i], C = i % 2 ? OK : W; g.poly(q(a,t, b,t + k, b + 1,t + 22 + k, a - 1,t + 22), C.m); g.poly(q(a,t, b,t + k, b,t + 4 + k, a,t + 5), C.l); g.poly(q(a - 1,t + 18, b,t + 18 + k, b + 1,t + 22 + k, a - 1,t + 22), C.d); g.line(q(a + 14 + i * 6,t + 11, a + 40 + i * 5,t + 10), C.d); });
  const arrow = (x, v, dx, dy, F) => { g.poly(q(x - 2,v - 2, x + 2,v - 3, x + 2,v + 2, x - 2,v + 2), W.x); g.line(q(x,v, x + dx,v + dy), OK.h); g.line(q(x,v + 1, x + dx,v + dy + 1), OK.d); g.poly(q(x + dx - 7,v + dy - 3, x + dx + 2,v + dy - 4, x + dx + 4,v + dy, x + dx + 2,v + dy + 4, x + dx - 7,v + dy + 3), F.m); g.line(q(x + dx - 7,v + dy - 3, x + dx + 2,v + dy - 4), F.l); };
  for (const [x, v, dx, dy, F] of [[22, 150, 17, -3, P.red], [56, 133, 18, -2, LI], [26, 107, 16, -4, P.red], [60, 93, 17, -3, P.blue], [30, 72, 17, -2, LI], [64, 52, 16, -4, P.red], [32, 33, 17, -3, P.blue]]) arrow(x, v, dx, dy, F);
  arrow(84, 21, 15, -7, P.yellow);
  /* the rope down the front, tied by somebody in a hurry */ g.line(q(48,8, 49,40, 47,78, 50,118, 48,152), RO.l); g.line(q(49,8, 50,40, 48,78, 51,118, 49,152), RO.d); g.poly(q(44,4, 54,3, 55,12, 45,13), RO.m); for (const k of [50, 92, 128]) g.poly(q(46,k, 52,k - 1, 53,k + 4, 47,k + 5), RO.m);
  g.poly(q(45,152, 52,152, 54,162, 44,163), RO.m); return g.outline(rim([[W], [OK], [RO], [P.red], [P.blue], [LI], [P.yellow]])); };

/* Dob's: seven iron bars to swing along. The fourth is bent, and it was Dob who bent it */
const bars = () => { const g = new G(174, 146); const leg = (x, k) => { g.poly(q(x,144, x + 5,12, x + 10,12, x + 7,144), k ? IR.d : IR.m); if (!k) g.line(q(x + 1,142, x + 6,13), IR.l); };
  leg(18, 1); leg(150, 1); for (const y of [44, 78, 110]) { g.line(q(12,y + 4, 23,y), IR.d); g.line(q(154,y + 4, 165,y), IR.d); }
  g.poly(q(16,8, 160,6, 160,10, 16,12), IR.d); leg(5, 0); leg(158, 0); for (const y of [44, 78, 110]) g.poly(q(11,y + 3, 22,y - 1, 22,y + 2, 11,y + 6), IR.m);
  for (let i = 0; i < 7; i++) { const x = 28 + i * 19; if (i === 3) { g.line(q(x - 2,19, x + 2,26, x + 7,27, x + 10,9), IR.l); g.line(q(x - 2,20, x + 2,27, x + 7,28, x + 10,10), IR.d); } else { g.line(q(x - 4,19, x + 7,8), IR.l); g.line(q(x - 3,20, x + 8,9), IR.d); } }
  g.poly(q(3,16, 169,13, 169,21, 3,24), IR.m); g.line(q(3,16, 169,13), IR.l); g.line(q(4,23, 168,20), IR.d); for (const x of [12, 50, 90, 128, 162]) g.poly(q(x,17, x + 4,17, x + 4,21, x,21), IR.h);
  /* a glove he left */ g.poly(q(114,26, 124,25, 125,40, 122,47, 119,40, 118,48, 115,47, 114,40, 111,44, 109,41, 113,34), P.leather.m); g.poly(q(114,26, 124,25, 124,30, 114,31), P.leather.l);
  for (const x of [1, 14, 146, 154]) g.poly(q(x,145, x + 3,137, x + 13,136, x + 18,145), MUD.d); return g.outline(rim([[IR], [P.leather], [MUD]])); };

/* Corwen's: a beam over the mud, with his own footprints chalked on it, turned out at the proper angle */
const beam = () => { const g = new G(174, 82); g.poly(q(14,80, 26,71, 72,67, 122,68, 154,72, 164,80), MUD.d); g.poly(q(26,78, 48,72, 98,70, 142,74, 150,78), MUD.m); g.line(q(48,75, 74,74), MUD.l); g.line(q(98,76, 118,75), MUD.l);
  for (const x of [16, 134]) { g.poly(q(x,79, x + 8,28, x + 14,28, x + 6,79), W.d); g.poly(q(x + 20,79, x + 10,28, x + 16,28, x + 28,79), W.m); g.line(q(x + 11,29, x + 21,78), W.l); g.poly(q(x + 5,57, x + 23,56, x + 24,61, x + 4,62), W.m); }
  g.poly(q(2,18, 170,14, 172,20, 171,31, 3,34), OK.m); g.poly(q(2,18, 170,14, 172,20, 3,24), OK.l); g.line(q(16,30, 70,28), OK.d); g.line(q(96,27, 154,25), OK.d); g.poly(q(3,24, 8,24, 8,34, 3,34), OK.h);
  for (const [x, k] of [[20, 0], [43, 1], [67, 0], [92, 1], [116, 0], [142, 1]]) { const y = 19 - x * .022; g.poly(k ? q(x,y + 3, x + 12,y + 1, x + 13,y + 3, x + 2,y + 5) : q(x,y - 1, x + 12,y, x + 12,y + 2, x + 1,y + 2), LI.h); }
  /* the practice sword he points with, left on the trestle */ g.poly(q(52,60, 96,54, 97,57, 53,63), W.l); g.poly(q(47,56, 51,55, 55,67, 51,68), P.leather.m); g.line(q(44,63, 50,62), P.leather.l); return g.outline(rim([[OK], [W], [MUD], [P.leather]])); };

/* Aldous's: brought down from the monastery one at a time. He stopped at the top for lunch and left the basket */
const steps = goat => { const g = new G(154, 132), n = 5, up = []; for (let i = 0; i < n; i++) up.push([4 + i * 12, 130 - i * 18], [4 + i * 12, 112 - i * 18]); up.push([92, 40]); for (let i = 0; i < n; i++) up.push([92 + i * 12, 40 + i * 18], [104 + i * 12, 40 + i * 18]); up.push([150, 130]); g.poly(up, ST.m);
  for (let i = 0; i < n; i++) { const x = 4 + i * 12, y = 112 - i * 18; g.poly(q(x,y, x + 12,y, x + 12,y + 4, x,y + 4), ST.h); g.poly(q(x,y + 4, x + 4,y + 4, x + 4,y + 18, x,y + 18), ST.l, ST); } g.poly(q(52,40, 92,40, 92,44, 52,44), ST.h);
  for (let i = 1; i < n; i++) { const x = 92 + (i - 1) * 12, y = 40 + i * 18; g.poly(q(x,y, x + 12,y, x + 12,y + 4, x,y + 4), ST.l); g.poly(q(x + 7,y + 4, x + 12,y + 4, x + 12,y + 18, x + 7,y + 18), ST.d, ST); }
  /* no two blocks a size */ for (const l of [q(24,112, 52,112, 52,130), q(52,112, 88,112), q(88,112, 88,94, 62,94, 62,112), q(88,94, 118,94, 118,114), q(44,78, 74,78, 74,94), q(74,78, 104,78, 104,94), q(104,114, 134,114, 134,130), q(62,60, 86,60, 86,78)]) g.line(l, ST.d, ST);
  g.poly(q(30,130, 34,123, 42,125, 46,130), P.moss ? P.moss.m : P.green.m); g.poly(q(120,130, 124,121, 132,123, 138,130), P.moss ? P.moss.d : P.green.d);
  if (goat) return g.outline(rim([[ST]])); /* it ate the lunch, then the basket */
  g.poly(q(60,39, 57,25, 83,24, 81,39), RO.m); g.poly(q(60,39, 57,25, 64,25, 66,39), RO.l); g.line(q(59,32, 82,31), RO.d); g.poly(q(55,26, 70,19, 85,25, 83,29, 58,29), P.red.m); g.poly(q(55,26, 70,19, 72,25, 58,29), P.red.l); g.line(q(61,23, 65,10, 75,10, 80,23), RO.d); return g.outline(rim([[ST], [RO], [P.red]])); };

/* Marro's slate and the sandglass that runs slow. The top row is the goat's: a hoof where the name would be */
const slate = () => { const g = new G(68, 104), K = P.slate; g.poly(q(9,103, 16,4, 21,4, 16,103), W.m); g.poly(q(52,103, 45,4, 50,4, 58,103), W.d); g.line(q(10,102, 17,5), W.l); g.poly(q(2,14, 64,11, 66,58, 3,61), W.m); g.line(q(2,14, 64,11), W.l); g.poly(q(7,18, 60,16, 61,54, 8,56), K.d); g.poly(q(7,18, 60,16, 60,19, 7,21), K.x);
  /* the hoof */ g.poly(q(12,31, 13,25, 16,24, 16,31), LI.l); g.poly(q(18,24, 21,25, 22,31, 18,31), LI.l); for (const x of [29, 34, 39]) g.line(q(x,24, x,31), LI.l); g.line(q(27,30, 42,25), LI.l); g.line(q(47,27, 55,26), LI.l);
  for (const [y, a, b] of [[38, 24, 9], [45, 18, 11]]) { g.line(q(12,y, 12 + a,y - 1), LI.d); g.line(q(44,y - 1, 44 + b,y - 1), LI.d); } g.poly(q(11,49, 40,48, 40,52, 11,53), K.m);
  /* the glass, on a nail */ g.line(q(35,61, 35,66), IR.l); g.poly(q(27,66, 43,66, 43,69, 27,69), OK.m); g.poly(q(27,86, 43,86, 43,89, 27,89), OK.d); g.poly(q(29,69, 41,69, 40,74, 36,78, 40,82, 41,86, 29,86, 30,82, 34,78, 30,74), P.glass.m); g.poly(q(31,70, 39,70, 38,74, 35,77, 32,74), '#e6be6a'); g.poly(q(31,86, 35,83, 39,86), '#e6be6a'); return g.outline(rim([[W], [K], [IR], [OK], [P.glass]])); };

/* the whole of it on a card: over, along, across, up and off */
node('course:gauntlet:85', () => { const g = new G(64, 64); g.poly(q(1,62, 6,57, 58,57, 63,62), P.soil.m); g.line(q(6,57, 57,57), P.soil.l);
  g.poly(q(5,57, 7,16, 11,16, 9,57), W.m); g.poly(q(20,57, 19,15, 23,15, 25,57), W.d); for (const [y, C] of [[18, OK], [28, W], [38, OK], [48, W]]) { g.poly(q(4,y, 24,y + 1, 25,y + 7, 4,y + 7), C.m); g.line(q(4,y, 24,y + 1), C.l); } for (const [x, y, F] of [[9, 45, P.red], [14, 34, P.blue], [9, 24, P.red]]) { g.line(q(x,y, x + 8,y - 2), OK.h); g.poly(q(x + 6,y - 4, x + 11,y - 4, x + 11,y, x + 6,y), F.m); }
  g.line(q(30,57, 31,27), IR.m); g.line(q(31,57, 32,27), IR.d); g.line(q(46,34, 46,27), IR.m); g.poly(q(28,24, 49,23, 49,27, 28,28), IR.m); g.line(q(28,24, 49,23), IR.l); for (const x of [32, 37, 42]) g.line(q(x,27, x + 3,21), IR.l);
  g.poly(q(38,57, 38,50, 43,50, 43,43, 48,43, 48,36, 56,36, 56,43, 60,43, 60,57), ST.m); for (const [x, y, w] of [[38, 50, 5], [43, 43, 5], [48, 36, 8]]) g.poly(q(x,y, x + w,y, x + w,y + 2, x,y + 2), ST.h); g.poly(q(56,38, 56,43, 60,43, 60,57, 55,57), ST.d); g.poly(q(49,35, 49,29, 55,29, 55,35), RO.m); g.poly(q(48,30, 52,26, 56,30), P.red.m); return g.outline(rim([[W], [OK], [IR], [ST], [RO], [P.red], [P.blue], [P.soil]], W.x)); });

/* ---------- the field: the same one, before anybody left hurdles on it, with more sky over it ---------- */
const FW = 1240, FHT = 372;
const field = () => { const SC = A.SCENERY; if (!SC) return null; const p = SC.paint('ironpeak', 'course', 'course', { place: 'gauntlet' }), g = new G(FW, FHT), x0 = 470, up = FHT - p.h; for (let x = 0; x < FW; x++) { const c = p.d[x0 + x]; for (let y = 0; y < up; y++) g.d[y * FW + x] = c; for (let y = 0; y < p.h; y++) g.d[(y + up) * FW + x] = p.d[y * p.w + x0 + x]; } return g; };

/* ---------- the hero, getting over it ---------- */
const RW = 84, RH = 122, OX = 6, OY = 26;
const limb = (g, S, sl, cu, [sx, sy], [ex, ey], [hx, hy]) => { const seg = (ax, ay, bx, by, r, p) => { const d = Math.hypot(bx - ax, by - ay) || 1, u = -(by - ay) / d * r, v = (bx - ax) / d * r; g.poly([[ax + u, ay + v], [bx + u, by + v], [bx - u, by - v], [ax - u, ay - v]], p); };
  seg(ex, ey, hx, hy, 5, S.x || S.e); g.ell(hx, hy, 5.4, 5.4, S.x || S.e); seg(sx, sy, ex, ey, 6.4, sl.x); g.ell(ex, ey, 6.2, 6.2, sl.x); seg(ex, ey, hx, hy, 3.8, S.l); g.ell(hx, hy, 4.2, 4.2, S.l); seg(sx, sy, ex, ey, 5.2, sl.m); g.ell(ex, ey, 5, 5, cu.m); g.ell(sx, sy, 5, 5, sl.m); };
/* pose: run (the walk's four steps), climb, hang (two reaches each), wobble (four steps, arms out) */
const runner = (o, pose, n) => { const HERO = H.HERO /* js/hand_hero.js loads later */, wk = pose === 'climb' ? (n ? 0 : 2) : pose === 'hang' ? (n ? 1 : 3) : n, b = HERO.side({ ...o, weapon: null, shield: null, walk: wk, noArm: pose !== 'run' }), g = new G(RW, RH); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) g.d[(y + OY) * RW + x + OX] = b.d[y * b.w + x]; if (pose === 'run') return g;
  const L = Q.heroRigLook ? Q.heroRigLook() : { sleeve: o.tunic }, S = HERO.SKIN[o.skin ?? 0] || HERO.SKIN[0], T = HERO.tones(L.sleeve || o.tunic || '#3f7fbf'), C = HERO.LIN, sh = [OX + 33, OY + 50];
  if (pose === 'climb') { limb(g, S, T, C, [sh[0] + 5, sh[1]], [sh[0] + 17, sh[1] - (n ? 2 : 8)], [sh[0] + 27, sh[1] - (n ? 10 : 24)]); limb(g, S, T, C, sh, [sh[0] + 13, sh[1] - (n ? 9 : 1)], [sh[0] + 24, sh[1] - (n ? 27 : 9)]); }
  else if (pose === 'hang') { const f = n ? 13 : -5, k = n ? -7 : 13; limb(g, S, T, C, [sh[0] + 2, sh[1]], [sh[0] + 2 + f * .5, sh[1] - 24], [sh[0] + 2 + f, 7]); limb(g, S, T, C, sh, [sh[0] + k * .5, sh[1] - 24], [sh[0] + k, 7]); }
  else { const w = [0, 3, 0, -3][n]; limb(g, S, T, C, [sh[0] + 6, sh[1]], [sh[0] + 18, sh[1] - 1 - w], [sh[0] + 30, sh[1] - 4 - w * 2]); limb(g, S, T, C, sh, [sh[0] - 11, sh[1] + 1 + w], [sh[0] - 24, sh[1] - 3 + w * 2]); }
  return g; };

const page = () => Q.standing, made = { wall, bars, beam, steps: () => steps(false), stepsgoat: () => steps(true), slate };
A.GAUNTLET = { sizes: { wall: [126, 176], bars: [174, 146], beam: [174, 82], steps: [154, 132], slate: [68, 104] }, runner: { w: RW, h: RH, foot: 0, x: OX + 36 }, G: made,
  scene: () => page().pic('gaunt:field', field), piece: k => page().pic('gaunt:' + k, made[k]),
  small: () => { const f = A.NODE_BIG && A.NODE_BIG['course:gauntlet:85']; return f && f.G ? page().pic('card:gaunt:small', () => f.G(), .5) : null; },
  goat: () => { const f = A.VIEWS && A.VIEWS.side && A.VIEWS.side.goat; return f && f.G ? page().pic('card:gaunt:goat', () => f.G()) : null; },
  goatFace: () => { const f = A.VIEWS && A.VIEWS.side && A.VIEWS.side.goat; return f && f.G ? page().pic('card:gaunt:goatface', () => { const s = f.G(), g = new G(48, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) g.d[y * 48 + x] = s.at(x + 18, y + 2); return g; }) : null; },
  hero: (pose, n) => { const o = Q.heroOpts && Q.heroOpts(Q.S && Q.S.look); return o && H.HERO ? page().pic(`card:gaunt:run:${pose}:${n}:${JSON.stringify(o)}`, () => runner(o, pose, n)) : null; } };
})();
