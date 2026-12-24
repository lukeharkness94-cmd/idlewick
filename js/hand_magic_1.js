/* Idlewick pixel art, by hand: Enchanting's shards, the things it does for the house, and an element on a weapon (owner,
   24 Dec 2026; js/attune_data.js, js/attune.js; docs/hand-art.md). Each shard is a different piece of stuff: a cinder with
   a hot heart, a stub of icicles, a branch of melted sand, a sliver that won't stay down. An element on a weapon is drawn
   along the weapon's own axis, on its card (H.ARMS, js/hand_arms_1.js) and in the hand on the fight stage
   (js/combat_motion.js): fire is flames off the edge, frost is rime with icicles, storm a crooked line that jumps about,
   aether a ribbon wound round it.
     H.elementOn(q, at, a, spec, el, t, front)   q the canvas, at where the grip is, a the axis in degrees, spec { u0, u1, w }
       along and across it in art px, t the frame (0 to 2); front false draws what lies behind the weapon, true what lies
       over it. Returns the palettes used, for the outline
     H.withElement(G, kind, els)                 a weapon's 64 x 64 with its elements on, for the cards */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, item, pal } = H, pen = (g, x, y, a) => H.RIGPEN.pen(g, p => p, [x, y], a);
/* the four, as stuff: light to dark, x the outline each takes */
const EL = H.EL = {
  fire: pal('#fbe08a', '#f2a93f', '#dd6a2b', '#a83c24', '#5a2019'), frost: pal('#f3fbfa', '#c3e2ec', '#8dbfd6', '#5c8fb0', '#2b4a68'),
  storm: pal('#fbf6c4', '#ecd968', '#c3a53c', '#877029', '#443a22'), aether: pal('#efd9f7', '#cf9fe6', '#a266c4', '#6d4391', '#33204a') };

/* ---------- the shards ---------- */
/* a cinder: a black crust split open, the heat showing down the crack */
item('shard_fire', () => { const g = new G(64, 64), F = EL.fire, K = pal('#8a7470', '#5f4c4b', '#443536', '#2e2427', '#1a1417');
  g.poly([[29, 5], [37, 16], [41, 13], [47, 27], [44, 41], [48, 50], [37, 59], [22, 57], [15, 47], [19, 36], [15, 27], [24, 18]], K.m);
  g.poly([[29, 5], [24, 18], [15, 27], [19, 36], [15, 47], [20, 50], [25, 37], [22, 28], [29, 19]], K.l); g.poly([[41, 13], [47, 27], [44, 41], [48, 50], [37, 59], [38, 47], [36, 38], [40, 27]], K.d);
  g.poly([[30, 13], [35, 23], [32, 31], [37, 40], [33, 48], [36, 55], [28, 53], [24, 45], [28, 38], [25, 30], [30, 22]], F.d); g.poly([[30, 17], [33, 24], [30, 31], [35, 40], [31, 48], [33, 53], [28, 50], [26, 45], [30, 38], [27, 30], [31, 23]], F.m);
  g.poly([[30, 22], [31, 25], [29, 31], [33, 39], [29, 46], [27, 45], [31, 38], [28, 30]], F.l); g.line([[30, 27], [29, 31], [32, 38], [29, 43]], F.h); g.line([[20, 40], [25, 43]], F.d); g.line([[38, 33], [43, 31]], F.d); g.line([[39, 51], [43, 48]], F.d); g.dots([[19, 29], [20, 28], [27, 12]], K.h);
  return g.outline(rim([[K], [F]])); });
/* a stub of icicles that grew the wrong way up, on a lump of rime */
item('shard_frost', () => { const g = new G(64, 64), C = EL.frost;
  const spike = (x, y, w, tx, ty) => { g.poly([[x - w, y], [tx, ty], [x + w, y]], C.m); g.poly([[x - w, y], [tx, ty], [x - w * .1, y]], C.l); g.poly([[x + w * .45, y], [tx, ty], [x + w, y]], C.d); };
  spike(43, 51, 6, 53, 25); spike(20, 51, 6, 10, 30); spike(31, 53, 9, 34, 4); spike(24, 54, 4.6, 22, 20); spike(40, 54, 4.4, 43, 33); g.line([[31, 46], [33, 15]], C.h); g.line([[17, 46], [12, 34]], C.h);
  g.poly([[9, 52], [13, 47], [18, 49], [23, 46], [29, 50], [35, 47], [41, 50], [47, 46], [53, 51], [54, 56], [46, 60], [17, 60], [9, 57]], C.l); g.poly([[9, 52], [13, 47], [18, 49], [23, 46], [29, 50], [35, 47], [36, 50], [28, 53], [20, 51], [12, 54]], C.h); g.poly([[12, 58], [30, 57], [54, 54], [54, 56], [46, 60], [17, 60]], C.m); g.line([[33, 35], [37, 37]], C.d);
  return g.outline(C.x); });
/* what lightning leaves in sand: a crooked glass branch, hollow at the thick end */
item('shard_storm', () => { const g = new G(64, 64), C = EL.storm;
  const limb = l => { for (let i = 0; i + 1 < l.length; i++) { const [ax, ay, aw] = l[i], [bx, by, bw] = l[i + 1], n = Math.hypot(bx - ax, by - ay), X = -(by - ay) / n, Y = (bx - ax) / n, s = X * -.6 + Y * -.8 > 0 ? 1 : -1; g.poly([[ax + X * aw, ay + Y * aw], [bx + X * bw, by + Y * bw], [bx - X * bw, by - Y * bw], [ax - X * aw, ay - Y * aw]], C.m); g.poly([[ax + s * X * aw, ay + s * Y * aw], [bx + s * X * bw, by + s * Y * bw], [bx + s * X * bw * .2, by + s * Y * bw * .2], [ax + s * X * aw * .2, ay + s * Y * aw * .2]], C.l); } };
  limb([[36, 33, 3.4], [49, 28, 2.4], [51, 18, 2], [58, 14, .8]]); limb([[31, 24, 3], [20, 20, 2.2], [17, 10, .8]]); limb([[25, 40, 3.4], [13, 37, 2], [8, 28, .8]]); limb([[21, 58, 5.4], [25, 46, 5], [36, 35, 4.4], [30, 22, 3.6], [38, 12, 2.6], [36, 4, .8]]);
  g.ell(20.5, 57.5, 5.4, 3.2, C.d); g.ell(20.5, 57.6, 3.4, 1.8, C.x); g.line([[23, 51], [27, 43]], C.h); g.line([[32, 27], [31, 22]], C.h); g.dots([[29, 48], [30, 46], [39, 34], [35, 16]], C.d); g.line([[44, 32], [47, 31]], C.d);
  return g.outline(C.x); });
/* a sliver as thin as a fingernail that floats, with the two bits that came off it floating after */
item('shard_aether', () => { const g = new G(64, 64), C = EL.aether;
  g.poly([[38, 3], [45, 13], [47, 27], [41, 41], [29, 51], [16, 54], [26, 45], [33, 34], [35, 21]], C.m); g.poly([[38, 3], [35, 21], [33, 34], [26, 45], [16, 54], [25, 49], [35, 39], [40, 26], [41, 13]], C.l); g.poly([[45, 13], [47, 27], [41, 41], [29, 51], [37, 40], [43, 27]], C.d); g.line([[37, 12], [37, 22], [35, 33], [29, 43]], C.h); g.line([[42, 20], [38, 29]], C.d);
  g.poly([[50, 40], [55, 44], [51, 53], [47, 48]], C.m); g.poly([[50, 40], [47, 48], [50, 48]], C.l); g.poly([[18, 24], [22, 28], [19, 36], [14, 31]], C.m); g.poly([[18, 24], [14, 31], [18, 31]], C.l); g.poly([[37, 56], [40, 58], [37, 61], [35, 59]], C.d);
  return g.outline(C.x); });
/* all four pressed into one block, a side each, none of them quite the same height */
item('shard_prism', () => { const g = new G(64, 64), F = EL.fire, I = EL.frost, S = EL.storm, E = EL.aether;
  g.poly([[13, 24], [23, 8], [25, 50], [16, 46]], F.m); g.poly([[13, 24], [23, 8], [23.6, 20], [14, 32]], F.l); g.poly([[15, 39], [24.6, 40], [25, 50], [16, 46]], F.d);
  g.poly([[23, 8], [33, 3], [34, 58], [25, 50]], S.m); g.poly([[23, 8], [33, 3], [33.4, 16], [23.6, 21]], S.l); g.poly([[24.8, 42], [34, 46], [34, 58], [25, 50]], S.d);
  g.poly([[33, 3], [43, 12], [42, 53], [34, 58]], I.l); g.poly([[33, 3], [43, 12], [42.8, 22], [33.4, 15]], I.h); g.poly([[34, 45], [42.4, 41], [42, 53], [34, 58]], I.m);
  g.poly([[43, 12], [51, 27], [49, 44], [42, 53]], E.m); g.poly([[43, 12], [51, 27], [50.4, 33], [42.8, 22]], E.l); g.poly([[42.4, 42], [49.6, 38], [49, 44], [42, 53]], E.d);
  g.line([[23, 9], [25, 49]], F.d); g.line([[33, 4], [34, 57]], S.d); g.line([[43, 13], [42, 52]], I.d); g.line([[18, 28], [18.6, 35]], F.h); g.line([[28, 24], [28.6, 34]], S.h); g.dots([[38, 27], [38, 28], [39, 29]], '#ffffff');
  return g.outline(rim([[F], [S], [I], [E]])); });

/* ---------- what it does for the house, as cards ---------- */
/* the drawing moved in from the edges of a bigger sheet, so nothing is cut off */
const small = g => { const o = new G(64, 64); let x0 = 99, y0 = 99, x1 = 0, y1 = 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.at(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return o.lay(g, Math.round((63 - x0 - x1) / 2), Math.round((63 - y0 - y1) / 2)); };
/* a besom that has worn down on one side from sweeping the same way every day */
item('magic_broom', () => { let g = new G(72, 72); const f = pen(g, 60, 3, 128), S = P.rope, Y = EL.storm;
  f.stick([4, 0, 1.8, 16, 1.4, 1.8, 30, -.8, 2, 44, 0, 2.2], P.oak); f.d([12, 1, 13, 1, 24, 0], P.oak.d);
  f.p([38, -4, 44, -6.4, 58, -11, 70, -12, 74, -5, 72, 2, 75, 8, 66, 10.6, 56, 9, 44, 6, 38, 4], S.m); const L = f.lit; f.p([38, 4 * L, 44, 6 * L, 58, 9.4 * L, 67, 10 * L, 66, 4 * L, 52, 3 * L, 40, 1.4 * L], S.l); f.p([38, -4 * L, 44, -6 * L, 58, -9 * L, 68, -10 * L, 66, -6 * L, 50, -3 * L], S.d);
  for (const [a, b] of [[-7, -9], [-3, -4], [1, 1.6], [5, 7]]) f.n([48, a * .6, 70, b], S.d); f.n([50, 4.6 * L, 66, 8 * L], S.h); f.wrap(37, 41, 4, P.red, 1); f.wrap(45, 48, 6, P.red, 1); f.p([41.6, -2.4, 45, 0, 41.6, 2.6, 39, 0], Y.l); f.p([41.6, -2.4, 45, 0, 41.6, .4], Y.h);
  g = small(g); return g.outline(rim([[P.oak], [S], [P.red], [Y], [P.stone]])); });
/* a candle hanging in nothing: the wax that ran, set in the air under it */
const candle = H.floatCandle = (g, x, y, h, w, lean, t = 0) => { const W = P.white, F = EL.fire, k = [0, 1, -1][t % 3];
  g.poly([[x - w, y], [x + w, y - 1], [x + w, y + h], [x + w * .5, y + h + 3], [x + w * .2, y + h], [x - w * .5, y + h + 1], [x - w, y + h - 2]], W.m); g.poly([[x - w, y], [x - w * .1, y - .4], [x - w * .1, y + h], [x - w * .5, y + h + 1], [x - w, y + h - 2]], W.l); g.poly([[x + w * .5, y], [x + w, y - 1], [x + w, y + h], [x + w * .5, y + h + 3]], W.d); g.poly([[x - w, y + 1], [x - w - 1.4, y + 4], [x - w - .6, y + h * .5], [x - w + 1, y + 6]], W.l);
  g.line([[x, y - 1], [x + lean * .3, y - 3]], P.black.d); g.poly([[x - 2.6, y - 4], [x - 1 + k * .6, y - 9], [x + lean + k, y - 14 - Math.abs(k)], [x + 2.4, y - 7.6], [x + 2.4, y - 4], [x, y - 2.6]], F.m); g.poly([[x - 1.6, y - 4], [x + k * .4, y - 8], [x + 1.4, y - 5], [x + .4, y - 3]], F.h); };
item('magic_candles', () => { const g = new G(64, 64); candle(g, 32, 21, 30, 5, 1); candle(g, 13, 33, 16, 4, -1, 1); candle(g, 51, 30, 21, 4, 2, 2); return g.outline(rim([[P.white], [EL.fire], [P.black]])); });
/* a stout brown pot with a mended lid, up on its own, pouring */
item('magic_teapot', () => { const g = new G(64, 64), C = P.maple, T = P.brown;
  g.poly([[7, 24], [12, 21], [17, 27], [22, 32], [21, 38], [14, 33]], C.m); g.poly([[7, 24], [12, 21], [17, 27], [22, 32], [17, 32], [11, 26]], C.l); g.poly([[45, 17], [54, 13], [59, 20], [56, 30], [47, 35], [46, 31], [53, 27], [55, 20], [52, 17], [47, 20]], C.d); g.line([[46, 17], [54, 14], [57, 18]], C.m);
  g.ell(33, 28, 15, 13, C.m); g.poly([[20, 21], [27, 15], [38, 14], [36, 18], [26, 22], [22, 30], [18, 30]], C.l); g.poly([[47, 24], [48, 31], [43, 38], [34, 41], [27, 40], [36, 37], [43, 31]], C.d); g.poly([[24, 16], [40, 12], [42, 16], [26, 20]], C.d); g.poly([[25, 15], [30, 10], [37, 9], [41, 13], [33, 16]], C.m); g.poly([[25, 15], [30, 10], [35, 9.6], [31, 14]], C.l); g.ell(32, 8, 2.6, 2.6, P.linen.m); g.dots([[31, 7]], P.linen.h);
  g.line([[36, 10], [38, 12], [37, 14]], P.linen.l); g.poly([[29, 24], [35, 22], [38, 28], [33, 33], [28, 30]], P.linen.m); g.poly([[29, 24], [35, 22], [35, 25], [30, 28]], P.linen.l); g.dots([[29, 27], [33, 32], [37, 26]], P.linen.x);
  g.poly([[7, 25], [10, 26], [11, 34], [11, 45], [8, 45], [8, 34]], T.l); g.line([[8, 30], [9, 44]], T.h);
  g.poly([[3, 45], [18, 45], [17, 53], [13, 58], [7, 58], [4, 53]], P.white.m); g.poly([[3, 45], [9, 45], [8, 57], [7, 58], [4, 53]], P.white.l); g.poly([[17, 47], [21, 47], [21, 52], [16, 54], [17, 51], [19, 50], [19, 49], [17, 49]], P.white.d); g.poly([[4, 45], [17, 45], [15, 47], [6, 47]], T.m); g.line([[5, 50], [16, 50]], P.blue.m);
  return g.outline(rim([[C], [T], [P.linen], [P.white], [P.blue]])); });
/* a goose feather with ink up to its elbow, halfway down a page */
item('magic_quill', () => { const g = new G(64, 64), W = P.white, I = P.ink || P.blue, f = pen(g, 20, 48, -52);
  g.poly([[4, 41], [38, 36], [47, 55], [12, 61]], W.m); g.poly([[4, 41], [38, 36], [40, 40], [6, 45]], W.l); g.poly([[10, 57], [46, 52], [47, 55], [12, 61]], W.d); for (const [a, b, c, d] of [[9, 46, 24, 43.6], [11, 50, 18, 49], [29, 43, 36, 42]]) g.line([[a, b], [(a + c) / 2, (b + d) / 2 + 1], [c, d]], P.blue.d);
  f.p([10, -1, 18, -7, 32, -10, 46, -8, 57, -1, 52, 1, 46, 7, 41, 5, 37, 9, 31, 6, 25, 7.6, 16, 4], P.blue.m); const L = f.lit; f.p([10, 0, 18, 6 * L, 30, 8 * L, 45, 6.6 * L, 57, -1, 30, 0], P.blue.l); f.n([-1, 0, 50, -.4], W.l); f.n([0, 1, 14, 1], W.d); for (const u of [20, 27, 34, 41]) { f.n([u, 0, u + 5, 5.6], P.blue.d); f.n([u, 0, u + 5, -6], P.blue.d); } f.p([-3, 0, 2, -1.4, 3, 1.4], P.blue.x); f.n([36, 4.4 * L, 44, 5 * L], P.blue.h);
  g.dots([[30, 56], [32, 57], [31, 58]], P.blue.d); return g.outline(rim([[W], [P.blue]])); });
/* the globe: one crooked house under glass, and whatever the sky is doing */
item('magic_globe', () => { const g = new G(64, 64); H.globe(g, 32, 28, 23, 'snow', 0); return g.outline(rim([[P.oak], [P.ice], [P.gold], [P.red], [P.slate]])); });
/* one drawing for the card and the windowsill: the sky inside is the day's own (weather clear, rain, snow, mist; t the frame) */
H.globe = (g, x, y, r, weather, t = 0, dark = 0) => { const s = r / 23, D = P.slate, sky = dark > .5 ? '#3a4a6b' : { clear: '#9ccbe0', rain: '#7f97a8', snow: '#b9ccd8', mist: '#c2cac8' }[weather] || '#9ccbe0', X = v => x + v * s, Y = v => y + v * s, p = (l, c, on) => g.poly(l.map(([a, b]) => [X(a), Y(b)]), c, on);
  p([[-17, 19], [17, 19], [20, 31], [-20, 31]], P.oak.m); p([[-17, 19], [-2, 19], [-4, 31], [-20, 31]], P.oak.l); p([[10, 19], [17, 19], [20, 31], [11, 31]], P.oak.d); p([[-15, 23], [15, 23], [15, 25], [-15, 25]], P.gold.m);
  g.ell(x, y, r, r, sky); const inside = [sky]; p([[-23, 9], [-10, 6], [6, 9], [23, 7], [23, 24], [-23, 24]], weather === 'snow' ? P.ice.h : P.green.m, inside); p([[-23, 14], [0, 12], [23, 15], [23, 24], [-23, 24]], weather === 'snow' ? P.ice.l : P.green.d, [P.ice.h, P.green.m]);
  p([[-8, -3], [7, -4], [8, 11], [-7, 12]], P.linen.l); p([[2, -3.6], [7, -4], [8, 11], [3, 11.4]], P.linen.m); p([[-12, -2], [-4, -13], [5, -14], [12, -4]], P.red.m); p([[-12, -2], [-4, -13], [-1, -13.4], [-4, -2.6]], P.red.l); if (weather === 'snow') p([[-9, -6], [-4, -13], [5, -14], [8, -10], [1, -10]], P.ice.h); p([[4, -14], [4, -19], [7.4, -19], [7.4, -11]], P.stone.m); p([[-4, 3], [0, 3], [0, 11.6], [-4, 11.8]], P.wood.d); p([[2.4, 1], [6, .8], [6, 5], [2.4, 5.2]], dark > .3 ? P.gold.l : P.slate.d);
  if (weather === 'clear' && dark < .5) { g.ell(X(-13), Y(-11), 4 * s, 4 * s, P.gold.l, inside); } if (weather === 'clear' && dark >= .5) g.ell(X(-13), Y(-11), 3.4 * s, 3.4 * s, P.white.l, inside);
  if (weather !== 'clear') { const c = weather === 'rain' ? P.slate : P.ice; g.ell(X(-10), Y(-15), 7 * s, 3.4 * s, c.m, inside); g.ell(X(8), Y(-18), 8 * s, 3 * s, c.m, inside); g.ell(X(-10), Y(-16), 5 * s, 2 * s, c.l, [c.m]); }
  if (weather === 'mist') for (const [a, b, c] of [[-20, 8, 26], [-6, 3, 24], [-18, -3, 14]]) g.line([[X(a + t), Y(b)], [X(a + c + t), Y(b)]], P.white.l);
  if (weather === 'snow' || weather === 'rain') for (let i = 0; i < 11; i++) { const a = -18 + (i * 7.3) % 36, b = -14 + (i * 11 + t * (weather === 'rain' ? 9 : 5)) % 27; if (Math.hypot(a, b) > 20) continue; if (weather === 'rain') g.line([[X(a), Y(b)], [X(a - .8), Y(b + 3)]], P.water.h); else g.px(Math.round(X(a)), Math.round(Y(b)), '#ffffff'); }
  p([[-19, -6], [-15, -14], [-12.6, -13], [-16.6, -4]], P.ice.h); p([[-19.6, -2], [-17.4, -2], [-17.6, 2], [-19, 2]], P.ice.h); return g; };

/* ---------- an element on a weapon ---------- */
const TONGUE = [[.1, 11, -3], [.27, 7, 2], [.42, 13, -2], [.58, 8, 3], [.73, 11, -1], [.9, 7, 2]];
H.elementOn = (q, [ox, oy], a, spec, el, t = 0, front = false) => { const C = EL[el]; if (!C) return []; const { u0, u1, w = 3, s = 1 } = spec, r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), n = u1 - u0, bend = spec.bend || (() => 0), at = (u, v0) => { const v = v0 + bend(u); return [ox + u * c - v * sn, oy + u * sn + v * c]; }, few = n < 26 * s;
  /* flames stand up whichever way the blade lies; the ones over the metal are small, so it can still be read */
  if (el === 'fire') { TONGUE.forEach(([f, h0, lean], i) => { if ((i % 3 === 1) !== front || (few && i > 1 && i < 4)) return; const u = u0 + n * f, side = i % 2 ? 1 : -1, [x, y] = at(u, side * w * .5), h = (h0 + [0, 3, -2][(i + t) % 3]) * s * (front ? .75 : 1), l = lean * s + [0, 1.6, -1.4][(i * 2 + t) % 3] * s, b = 3.1 * s;
      q.poly([[x - b, y + 2 * s], [x - b * .9, y - h * .3], [x + l * .3 - b * .2, y - h * .62], [x + l, y - h], [x + b * .75, y - h * .42], [x + b, y + 2 * s]], C.m); q.poly([[x - b * .6, y + 2 * s], [x - b * .4, y - h * .22], [x + l * .4, y - h * .62], [x + b * .5, y - h * .1], [x + b * .5, y + 2 * s]], C.l); q.poly([[x - b * .3, y + 2 * s], [x, y - h * .28], [x + b * .3, y + 2 * s]], C.h); }); return [[C]]; }
  /* rime along both edges, and icicles off whichever one is underneath */
  if (el === 'frost') { if (!front) { for (const [f, h] of few ? [[.3, 8], [.75, 6]] : [[.16, 9], [.38, 6], [.62, 10], [.84, 6]]) { const lo = c >= 0 ? 1 : -1, [x, y] = at(u0 + n * f, lo * w * .7), b = 1.9 * s; q.poly([[x - b, y - s], [x + b, y - s], [x + .4 * s, y + h * s]], C.m); q.poly([[x - b, y - s], [x, y - s], [x + .4 * s, y + h * s]], C.h); } return [[C]]; }
    for (const [f, side, L, d] of few ? [[.2, 1, 8, 2.4], [.55, -1, 9, 2.2], [.85, 1, 6, 2]] : [[.08, 1, 8, 2.4], [.3, -1, 10, 2.2], [.52, 1, 9, 2.6], [.74, -1, 8, 2], [.92, 1, 5, 1.8]]) { const u = u0 + n * f, l = L * s / 2, v0 = side * w, v1 = side * (w - d * s); q.poly([at(u - l, v0), at(u + l, v0), at(u + l * .6, v1), at(u + l * .1, v1 + side * .7 * s), at(u - l * .5, v1 - side * .4 * s)], C.l); q.poly([at(u - l, v0), at(u + l * .5, v0), at(u + l * .2, v0 - side * d * s * .45), at(u - l * .6, v0 - side * d * s * .4)], C.h); } return [[C]]; }
  /* a crooked line that has jumped somewhere else by the next frame */
  if (el === 'storm') { if (!front) return []; const J = [[-1, .8, -.5, 1.1, -.9, .4, -1.1, .2], [.7, -1.1, .9, -.4, 1.1, -.8, .5, -.2], [-.4, 1.1, -1.1, .3, .8, -1, .9, .1]][t % 3], M = Math.max(4, Math.min(8, Math.round(n / (6 * s)) + 1)), us = [...Array(M)].map((_, i) => u0 + n * i / (M - 1)), p = us.map((u, i) => at(u, J[i] * (w + 1.2 * s))); const bolt = (l, k) => { for (let i = 0; i + 1 < l.length; i++) { const [x, y] = l[i], [X, Y] = l[i + 1], L = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / L * k, ny = (X - x) / L * k; q.poly([[x + nx, y + ny], [X + nx, Y + ny], [X - nx, Y - ny], [x - nx, y - ny]], C.l); } q.line(l.map(([x, y]) => [x - .5, y - .5]), C.h); };
    const i = 1 + t % Math.max(1, M - 2), m = J[i] > 0 ? 1 : -1; if (!few) bolt([p[i], at(us[i] + 4 * s, m * (w + 4 * s)), at(us[i] + 2 * s, m * (w + 8 * s))], .5 * s); bolt(p, .9 * s); return [[C, C.d]]; }
  /* a ribbon wound round it, the turns behind the metal darker */
  const pts = [], N = Math.round(n / (1.5 * s)); for (let i = 0; i <= N; i++) { const u = u0 + n * i / N, g = (u - u0) / (8.5 * s) * Math.PI * .8 + t * 2.09; pts.push([u, Math.sin(g) * (w + 2.4 * s), Math.cos(g)]); }
  for (let i = 0; i + 1 < pts.length; i++) { const [u, v, z] = pts[i], [U, V] = pts[i + 1]; if ((z > -.1) !== front) continue; const k = (1.5 + .5 * z) * s; q.poly([at(u, v - k), at(U, V - k), at(U, V + k), at(u, v + k)], front ? C.l : C.d); if (front && z > .55) q.line([at(u, v - .4), at(U, V - .4)], C.h); } return [[C]]; };

/* where each kind's working end lies on its card, measured from where the grip starts (or along a hammer's head and a bow's
   string, whose limb bends away from it), and how thick it is there */
const CARD = { sword: { u0: 24, u1: 58, w: 5 }, dagger: { u0: 22, u1: 52, w: 5 }, hammer: { u0: 4, u1: 38, w: 7, head: 1 }, bow: { u0: 5, u1: 50, w: 3.4, head: 1, bend: u => 25 - 22 * ((u - 27) / 27) ** 2 }, crossbow: { u0: 20, u1: 44, w: 5 }, staff: { u0: 21, u1: 53, w: 5 }, wand: { u0: 24, u1: 57, w: 4 }, knives: { u0: 16, u1: 46, w: 3 } };
const kindOf = id => /knives/.test(id) ? 'knives' : /hammer/.test(id) ? 'hammer' : /crossbow/.test(id) ? 'crossbow' : /bow/.test(id) ? 'bow' : /wand/.test(id) ? 'wand' : /staff/.test(id) ? 'staff' : /dagger/.test(id) ? 'dagger' : 'sword';
/* with two on one weapon the first has the half by the grip and the second the half by the tip */
H.elementSpans = (s, els) => els.length < 2 ? [[els[0], s]] : [[els[0], { ...s, u1: s.u0 + (s.u1 - s.u0) * .47 }], [els[1], { ...s, u0: s.u0 + (s.u1 - s.u0) * .56 }]];
H.withElement = (g0, id, els) => { const k = kindOf(id), S = CARD[k], F = H.ARMS && H.ARMS[k]; if (!S || !F || !els.length) return g0; const [at, b] = S.head ? F.blade : F.grip, ang = Math.atan2(b[1] - at[1], b[0] - at[0]) * 180 / Math.PI;
  const layer = front => { const g = new G(64, 64); const pals = []; for (const [e, s] of H.elementSpans(S, els)) pals.push(...H.elementOn(g, at, ang, s, e, 0, front)); return pals.length ? g.outline(rim(pals)) : g; };
  return new G(64, 64).lay(layer(false)).lay(g0).lay(layer(true)); };
})();
