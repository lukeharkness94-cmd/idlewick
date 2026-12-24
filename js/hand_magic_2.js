/* Idlewick pixel art, by hand: magic around the house, as it stands in the hearth (js/house_magic.js; owner, 24 Dec 2026).
   Three art px to a room px, like the rest of the room (js/hand_rooms_1.js). H.HOUSE: broom(lean) the besom held up by
   nobody, leaning -2 to 2; dust(n) what it raises; candle(i, t) one of four, each burnt down its own way; stool() with a
   cup and saucer; pot(tilt) 0 upright to 3 pouring; stream(n); quill(n) the pen upright, n the slant; globe(..) */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim } = H, pen = (g, x, y, a) => H.RIGPEN.pen(g, p => p, [x, y], a), kept = new Map(), once = (k, f) => { let v = kept.get(k); if (!v) kept.set(k, v = f()); return v; };
const broom = lean => once('broom' + lean, () => { const g = new G(120, 126), f = pen(g, 60 - lean * 14, 6 + Math.abs(lean) * 3, 90 - lean * 14), S = P.rope, L = f.lit;
  f.stick([0, 0, 2, 22, 1.8, 2, 46, -1, 2.2, 74, 0, 2.4], P.oak); f.d([15, 1, 16, 1, 38, 0, 39, 0], P.oak.d); const sw = -lean * 3.4;
  f.p([68, -5, 76, -9, 94, -14 + sw * .5, 110, -15 + sw, 113, -5 + sw, 111, 3 + sw, 114, 12 + sw, 104, 14 + sw, 90, 12 + sw * .5, 76, 8, 68, 5], S.m);
  f.p([68, 5 * L, 76, 8 * L, 92, 12 * L + sw * .5, 105, 13 * L + sw, 105, 5 * L + sw, 84, 3 * L, 70, 1.6 * L], S.l); f.p([68, -5 * L, 76, -8 * L, 94, -13 * L + sw * .5, 108, -13.6 * L + sw, 105, -8 * L + sw, 82, -4 * L], S.d);
  for (const [a, b] of [[-6, -10], [-2, -4], [2, 3], [5, 9]]) f.n([80, a, 95, (a + b) / 2 + sw * .5, 109, b + sw], S.d); f.n([82, 5.6 * L, 102, 9 * L + sw], S.h); f.wrap(66, 71, 5, P.red, 1); f.wrap(77, 80, 8.4, P.red, 1);
  f.p([73, -3, 77, 0, 73, 3.2, 69.4, 0], H.EL.storm.l); f.p([73, -3, 77, 0, 73, .4], H.EL.storm.h); return g.outline(rim([[P.oak], [S], [P.red], [H.EL.storm]])); });
const dust = n => once('dust' + n, () => { const g = new G(36, 18), C = P.stone, r = [2.6, 3.6, 3][n]; g.ell(10 - n, 13 - n, r + 1, r, C.l); g.ell(18, 11 - n * 1.6, r + .8, r, C.l); g.ell(26 + n * 1.6, 13 - n, r, r - .6, C.m); g.ell(17, 10 - n * 1.6, r - .8, r - 1.2, C.h); return n === 2 ? g : g.outline(C.d); });
const candle = (i, t) => once('candle' + i + t, () => { const g = new G(30, 66); H.floatCandle(g, 15, 24, [30, 17, 24, 12][i], [5, 4.4, 5, 4.4][i], [1, -1, 2, 0][i], t); return g.outline(rim([[P.white], [H.EL.fire], [P.black]])); });
const stool = full => once('stool' + full, () => { const g = new G(66, 48), W = P.wood, C = P.white;
  for (const [a, b] of [[13, 6], [49, 58]]) { g.poly([[a, 27], [a + 5, 27], [b + 4, 46], [b, 46]], W.d); g.line([[a + 1, 28], [b + 1, 45]], W.m); } g.poly([[17, 36], [50, 36], [51, 39], [16, 39]], W.d); g.poly([[4, 22], [61, 22], [62, 28], [3, 28]], W.m); g.poly([[4, 22], [61, 22], [61, 24], [4, 24]], W.l); g.line([[24, 25], [30, 25]], W.d); g.line([[41, 26], [52, 26]], W.d);
  g.poly([[8, 18], [33, 18], [29, 22], [12, 22]], C.m); g.poly([[8, 18], [33, 18], [32, 19.6], [9, 19.6]], C.l); g.poly([[12, 6], [29, 6], [28, 14], [24, 19], [16, 19], [13, 14]], C.m); g.poly([[12, 6], [19, 6], [18, 19], [16, 19], [13, 14]], C.l); g.poly([[28, 8], [33, 8], [33, 14], [27, 15], [28, 13], [31, 12], [31, 10], [28, 10]], C.d); g.poly([[13, 6], [28, 6], [26, 8], [15, 8]], full ? P.brown.l : C.d); g.line([[14, 12], [27, 12]], P.blue.m);
  return g.outline(rim([[W], [C], [P.blue], [P.brown]])); });
const pot = tilt => once('pot' + tilt, () => { const g = new G(72, 60), C = P.maple, L = P.linen, r = -tilt * 13 * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), T = l => l.map(([x, y]) => [38 + x * co - y * si, 31 + x * si + y * co]), p = (l, c) => g.poly(T(l), c);
  p([[-29, -10], [-24, -13], [-18, -6], [-11, 0], [-12, 7], [-21, 2]], C.m); p([[-29, -10], [-24, -13], [-18, -6], [-11, 0], [-16, 0], [-24, -7]], C.l); p([[12, -12], [21, -16], [27, -9], [24, 2], [14, 7], [13, 3], [20, -1], [22, -9], [19, -12], [14, -9]], C.d);
  p([[-15, 0], [-13, -8], [-6, -14], [6, -15], [13, -9], [15, -1], [13, 8], [6, 13], [-6, 13], [-13, 8]], C.m); p([[-15, 0], [-13, -8], [-6, -14], [4, -15], [1, -11], [-7, -7], [-10, 1], [-13, 4]], C.l); p([[15, -1], [13, 8], [6, 13], [-6, 13], [2, 9], [10, 3]], C.d); p([[-9, -13], [8, -15], [9, -12], [-8, -9]], C.d); p([[-8, -14], [-3, -19], [4, -20], [8, -16], [0, -13]], C.m); p([[-8, -14], [-3, -19], [2, -19.6], [-2, -15]], C.l);
  const [[kx, ky]] = T([[-1, -22]]); g.ell(kx, ky, 2.8, 2.8, L.m); g.px(kx - 1, ky - 1, L.h); p([[-4, -5], [2, -7], [6, -1], [0, 4], [-5, 1]], L.m); p([[-4, -5], [2, -7], [3, -4], [-3, -1]], L.l); return g.outline(rim([[C], [L]])); });
/* the pen by itself: a slim goose feather, upright over the page */
const quill = n => once('quill' + n, () => { const g = new G(36, 36), f = pen(g, 7, 33, -58 + n * 8), C = P.white, L = f.lit; f.p([9, -1, 14, -4.6, 22, -6, 31, -4, 34, 0, 30, 2.6, 25, 5, 21, 4, 17, 5, 11, 2.4], C.m); f.p([9, 0, 13, 4 * L, 21, 4.8 * L, 30, 3 * L, 34, 0, 20, 0], C.l); f.p([-1, -1, 11, -1, 11, 1, -1, 1], C.l); f.n([10, 0, 31, 0], C.h); for (const u of [15, 20, 25]) f.n([u, 0, u + 3, -4 * L], C.d); f.p([-3, 0, 1, -1.3, 2, 1.3], P.blue.d); return g.outline(rim([[C], [P.blue]])); });
const globe = (weather, t, dark) => once(['globe', weather, t, dark].join(), () => { const g = new G(48, 48); H.globe(g, 24, 20, 17, weather, t, dark ? 1 : 0); return g.outline(rim([[P.oak], [P.ice], [P.gold], [P.red], [P.slate]])); });
H.HOUSE = { broom, dust, candle, stool, pot, quill, globe };
for (const [k, f] of [['house:broom', () => broom(1)], ['house:pot', () => pot(2)], ['house:stool', () => stool(1)], ['house:quill', () => quill(0)], ['house:globe', () => globe('rain', 0, 0)], ['house:candle', () => candle(0, 0)]]) H.pic(k, f);
})();
