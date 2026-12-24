/* Idlewick pixel art, by hand: what only a carpenter can put in the cottage (owner, 24 Dec 2026; js/joinery_data.js), five
   pieces of decor at 64 x 64 standing on row 61 like the rest (js/hand_home_1.js), the wraithbark planks, and a picture
   for each piece of furniture as the thing you make: the decor's own drawing. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pic, item, pal } = H, box = (g, x0, y0, x1, y1, c, on) => g.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, on);
const stand = g => { let low = 0; for (let i = 0; i < g.d.length; i++) if (g.d[i]) low = Math.floor(i / g.w); return low === 61 ? g : g.shift(0, 61 - low); };
const out = (g, ps, other) => stand(g.outline(rim(ps.map(p => [p, p.x]), other || ps[0].x)));
const GHOST = (H.JOINER_WOOD && H.JOINER_WOOD.wraithbark) || pal('#f4f1f8', '#d3cfe0', '#a9a6c2', '#7b789b', '#383555');
/* side-on, facing right, a blanket over the back; one rocker has been mended with a lighter piece */
pic('decor:rocking_chair', () => { const g = new G(), W = P.willow, B = P.red;
  g.poly([[4, 52], [10, 57], [22, 60], [38, 60], [51, 57], [60, 50], [61, 53], [52, 60], [38, 63], [21, 63], [8, 60], [3, 54]], W.m); g.line([[4, 53], [10, 57], [22, 60], [38, 60], [51, 57], [60, 51]], W.l); g.poly([[42, 59.5], [51, 57], [52, 60], [43, 62.4]], P.linen.l);
  g.poly([[17, 38], [20.5, 38], [19, 60], [15.6, 59]], W.m); g.line([[17, 39], [16, 58]], W.l); g.poly([[43, 38], [47, 38], [48, 58], [44.6, 59]], W.d); g.line([[44, 39], [45, 58]], W.m); g.line([[18, 50], [46, 50]], W.d); g.line([[18, 51], [46, 51]], W.m);
  g.poly([[13, 35], [49, 35], [51, 37], [49, 40], [14, 40]], W.m); g.line([[13, 35], [49, 35]], W.h); g.line([[14, 39], [49, 39]], W.d);
  g.poly([[17, 36], [13, 36], [6, 6], [9, 4], [12, 6]], W.m); g.line([[8, 5], [15, 35]], W.l); g.ell(8, 5, 2.6, 2.6, W.l);
  g.poly([[17, 26], [44, 25], [47, 27], [44, 29], [18, 29]], W.l); g.line([[18, 28], [45, 28]], W.d); g.poly([[41, 28], [44.4, 28], [45, 36], [42, 36]], W.m);
  g.poly([[5, 12], [14, 10], [20, 29], [22, 45], [17, 46], [12, 43], [9, 28]], B.m); g.poly([[5, 12], [9, 11], [14, 30], [16, 45], [12, 43], [9, 28]], B.l); for (const y of [17, 24, 31, 38]) g.line([[6 + (y - 12) * .22, y], [15 + (y - 12) * .2, y - 1.4]], P.linen.l, B); g.dots([[13, 45], [15, 47], [18, 47], [21, 46]], B.d);
  return out(g, [W, B, P.linen]); });
/* thirteen hours on the dial, because the carpenter lost count; the weights hang uneven behind the glass */
pic('decor:longcase_clock', () => { const g = new G(), W = P.yew, F = P.paper, B = P.gold;
  g.poly([[17, 57], [47, 57], [48, 61], [16, 61]], W.d); box(g, 18, 48, 46, 57, W.m); box(g, 18, 48, 46, 49.4, W.l); box(g, 22, 51, 42, 55, W.d); box(g, 22, 54, 42, 55, W.l);
  box(g, 21, 22, 43, 48, W.m); box(g, 21, 22, 23, 48, W.l); box(g, 41, 22, 43, 48, W.d); box(g, 25, 25, 39, 45, W.x); g.line([[29, 26], [29, 33]], B.d); g.line([[35, 26], [35, 38]], B.d); box(g, 27, 33, 31, 38, B.m); box(g, 27, 33, 28.4, 38, B.l); box(g, 33, 38, 37, 43, B.m); box(g, 33, 38, 34.4, 43, B.l); g.line([[32, 26], [32, 40]], B.l); g.ell(32, 42, 2.6, 2.6, B.h); g.line([[26, 44], [30, 26]], P.glass.m);
  g.poly([[15, 22], [15, 6], [19, 2], [26, 4], [32, 0], [38, 4], [45, 2], [49, 6], [49, 22]], W.m); g.poly([[15, 22], [15, 6], [19, 2], [22, 3], [18, 7], [18, 22]], W.l); g.poly([[49, 22], [49, 6], [45, 2], [46, 7], [46, 22]], W.d); box(g, 14, 20.6, 50, 22, W.l);
  g.ell(32, 12, 9, 9, B.m); g.ell(32, 12, 7.8, 7.8, F.l); for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; g.px(31.6 + Math.sin(a) * 6.2, 11.6 - Math.cos(a) * 6.2, F.x); } g.line([[32, 12], [32, 8]], W.x); g.line([[32, 12], [35, 13]], W.x); g.px(32, 12, P.red.m);
  return out(g, [W, B, F]); });
/* the front is hinged open: three rooms and a stair, and somebody in the kitchen */
pic('decor:dolls_house', () => { const g = new G(), W = P.magic, R = P.maple, L = P.linen;
  g.poly([[4, 25], [27, 5], [50, 25]], R.m); g.poly([[4, 25], [27, 5], [29, 7], [10, 25]], R.l); for (const [a, b, y] of [[17, 36, 14], [11, 43, 20]]) g.line([[a, y], [b, y]], R.d, R); box(g, 38, 6, 43, 16, P.stone.m); box(g, 38, 6, 40, 16, P.stone.l); g.ell(27, 17, 3.4, 3.4, P.water.l); g.line([[27, 14], [27, 20]], L.l); g.line([[24, 17], [30, 17]], L.l);
  box(g, 7, 25, 47, 60, W.m); box(g, 7, 25, 47, 26.4, W.l); box(g, 9, 28, 26, 41, L.m); box(g, 28, 28, 45, 41, P.blue.l); box(g, 9, 44, 45, 58, P.yellow.l); box(g, 9, 42, 45, 44, W.l);
  box(g, 11, 36, 22, 41, P.red.m); box(g, 11, 36, 15, 38, L.h); box(g, 11, 38, 22, 39, P.red.l); g.line([[23, 31], [23, 41]], P.brown.m); g.line([[31, 29], [31, 36]], P.gold.m); box(g, 35, 35, 42, 41, P.brown.m); box(g, 35, 35, 42, 36, P.brown.l); box(g, 37, 31, 40, 35, P.green.m);
  for (const [x, y] of [[34, 55], [37, 52], [40, 49], [43, 46]]) box(g, x, y, 45, y + 3, P.brown.l); box(g, 11, 52, 21, 58, P.stone.m); box(g, 13, 54, 17, 58, P.fire.m); g.ell(26, 49.5, 2.3, 2.5, P.skin.l); g.poly([[23, 58], [24, 52], [28, 52], [29.4, 58]], P.teal.m); g.dots([[25, 47], [26, 47], [27, 47], [28, 48]], P.brown.d); g.px(27, 50, P.brown.x);
  g.poly([[47, 25], [59, 22], [60, 57], [47, 60]], W.d); g.line([[47, 25], [59, 22]], W.l); for (const y of [30, 45]) { g.poly([[50, y], [56, y - 1.4], [56, y + 7], [50, y + 8]], P.glass.m); g.line([[53, y], [53, y + 7]], W.l); } box(g, 5, 58, 49, 61, W.d); box(g, 5, 58, 49, 59, W.l);
  return out(g, [W, R, L, P.stone]); });
/* eleven drawers; the twelfth is the one with no handle */
pic('decor:writing_desk', () => { const g = new G(), W = P.elder, B = P.gold, L = P.paper;
  box(g, 5, 9, 59, 30, W.m); box(g, 5, 9, 59, 10.6, W.h); box(g, 3, 6.6, 61, 9, W.l); for (let i = 0; i < 6; i++) { const x = 7 + i * 8.6; box(g, x, 12, x + 7, 18, W.d); box(g, x, 12, x + 7, 13, W.l); if (i !== 3) box(g, x + 3, 15, x + 4.4, 16.4, B.m); }
  box(g, 7, 20, 23, 29, W.x); box(g, 25, 20, 39, 29, W.x); box(g, 41, 20, 57, 29, W.x); g.poly([[9, 29], [8, 22], [11, 21], [13, 29]], L.l); g.poly([[13, 29], [14, 22], [17, 22], [17, 29]], L.m); box(g, 19, 23, 21, 29, P.red.m); box(g, 27, 26, 36, 29, L.l); box(g, 27, 26, 36, 27, L.h); g.dots([[30, 28], [33, 28]], P.red.m); box(g, 43, 21, 46, 29, P.blue.m); box(g, 46, 22, 49, 29, P.green.m); box(g, 49, 21, 52, 29, P.brown.m); g.line([[54, 28], [56, 22]], P.brown.l);
  g.poly([[1, 32], [5, 30], [59, 30], [63, 32], [63, 35], [1, 35]], W.l); box(g, 1, 33.6, 63, 35, W.d); g.poly([[25, 32], [27, 30.6], [40, 30.6], [41, 32.6]], L.h); g.poly([[44, 32], [45, 28.4], [49, 28.4], [50, 32]], P.black.m); g.line([[47, 28], [52, 18]], P.white.l); g.line([[48, 27], [53, 19]], P.white.m);
  for (const [x0, x1] of [[4, 22], [42, 60]]) { box(g, x0, 35, x1, 57, W.m); box(g, x0, 35, x0 + 1.6, 57, W.l); box(g, x1 - 1.6, 35, x1, 57, W.d); for (const y of [37, 44, 51]) { box(g, x0 + 3, y, x1 - 3, y + 5, W.d); box(g, x0 + 3, y, x1 - 3, y + 1, W.l); box(g, (x0 + x1) / 2 - 1.4, y + 2, (x0 + x1) / 2 + 1.4, y + 3.4, B.m); } box(g, x0 + 1, 57, x0 + 4, 61, W.d); box(g, x1 - 4, 57, x1 - 1, 61, W.d); }
  return out(g, [W, B, L, P.white]); });
/* a face in the pillar that wasn't carved; two strings are longer than they need to be */
pic('decor:draught_harp', () => { const g = new G(), W = GHOST, B = P.silver;
  for (let i = 0; i < 9; i++) { const x = 20 + i * 3.6; g.line([[x, 13 + Math.abs(i - 3) * .9], [x, 53 - i * 4.1]], i % 3 ? B.l : P.gold.l); }
  g.poly([[10, 9], [15, 7], [17, 14], [17, 53], [14, 57], [10, 56], [11, 30]], W.m); g.poly([[10, 9], [13, 8], [13, 56], [10, 56], [11, 30]], W.l); g.line([[16, 15], [16, 53]], W.d); g.dots([[13, 26], [15, 26]], W.x); g.line([[13, 30], [15, 30]], W.x); g.line([[12, 23], [15, 24]], W.d);
  g.poly([[9, 10], [12, 4], [19, 3], [26, 7], [35, 12], [45, 11], [53, 5], [58, 7], [57, 13], [48, 18], [36, 18], [25, 13], [17, 11], [13, 13]], W.m); g.poly([[9, 10], [12, 4], [19, 3], [26, 7], [35, 12], [45, 11], [53, 5], [55, 6], [46, 14], [35, 15], [25, 10], [17, 7], [13, 10]], W.l); g.ell(12, 7, 2.2, 2.2, W.d); g.px(12, 6, W.h);
  g.poly([[55, 11], [58, 12], [58, 18], [22, 60], [14, 60], [12, 56], [19, 54]], W.m); g.poly([[55, 11], [57, 12], [20, 57], [12, 56], [19, 54]], W.l); g.poly([[58, 14], [58, 18], [22, 60], [18, 60]], W.d); for (const [x, y] of [[46, 25], [38, 35], [30, 44]]) g.ell(x, y, 1.7, 1.7, W.x);
  g.poly([[7, 57], [29, 57], [33, 61], [4, 61]], W.m); box(g, 7, 57, 29, 58.2, W.l); g.line([[24, 12], [26, 16], [24, 19]], B.l); g.line([[49, 18], [52, 22], [51, 25]], B.l);
  return out(g, [W, B, P.gold]); });
/* sawn and stacked: whichever way up you put them, the grain looks at you */
item('plank_wraithbark', () => { const g = new G(64, 64), W = GHOST, C = pal('#ffffff', '#e6eef0', '#bccdd6', '#8b9eb0', '#383555');
  const board = (x, y, w, u) => { g.poly([[x, y], [x + 10, y - 8], [x + w, y - 8 - u], [x + w - 10, y - u]], W.l); g.poly([[x + 5, y - 1], [x + 13, y - 8], [x + w, y - 8 - u], [x + w - 10, y - u]], C.l); g.poly([[x, y], [x + w - 10, y - u], [x + w - 10, y + 7 - u], [x, y + 7]], W.m); g.poly([[x + w - 10, y - u], [x + w, y - 8 - u], [x + w, y - 1 - u], [x + w - 10, y + 7 - u]], C.m); g.line([[x, y], [x + w - 10, y - u]], W.h); g.line([[x + 1, y + 6], [x + w - 11, y + 6 - u]], W.d); };
  board(3, 53, 57, 3); board(7, 40, 55, -2); board(2, 26, 56, 4);
  /* the knots: two eyes and a mouth, on every one */
  for (const [x, y, s] of [[20, 56, 0], [28, 44, 1], [19, 29, 0]]) { g.poly([[x, y - 2], [x + 3, y - 2], [x + 2, y + 1], [x, y + 1]], W.x); g.poly([[x + 8, y - 2 - s], [x + 11, y - 2 - s], [x + 11, y + 1 - s], [x + 9, y + 1 - s]], W.x); g.line([[x + 4, y + 3], [x + 7, y + 3]], W.d); g.line([[x - 6, y], [x - 3, y - 1]], W.d); g.line([[x + 14, y - 1], [x + 20, y - 1]], W.d); }
  g.line([[22, 17], [40, 15]], C.d); g.line([[16, 22], [30, 20]], C.d); g.line([[34, 35], [50, 37]], C.d); g.line([[30, 47], [44, 46]], C.d);
  return g.outline(rim([[W, W.x], [C, C.x]], W.x)); });
/* a piece you make is pictured by what it is */
const D = Q.data; for (const id in (D && D.FURNITURE) || {}) { const d = H.made.pic['decor:' + id]; if (d) item('made_' + id, d); }
})();
