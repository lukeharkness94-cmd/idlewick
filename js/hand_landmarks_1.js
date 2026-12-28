/* Idlewick pixel art, by hand: what Exploration's walks find, inked onto the map in the map's own hand (programme step 7,
   24 Dec 2026; js/chart_data.js). A.HANDMADE.MARK holds a drawing a place, standing on its bottom row and centred, in map
   pixels: '<town>:way' and '<town>:goods' here with the three great landmarks ('walk_coast', 'walk_pass', 'walk_high') and
   what each leaves for the shelf; the ruins are in js/hand_landmarks_2.js. `ring` is a place nobody has found yet, drawn
   round in pencil. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, pal, rim, pic } = H, INK = '#4b3630', M = H.MARK = H.MARK || {};
const q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
/* a mark is drawn once and kept */
const mark = (key, w, h, f) => { let g = null; M[key] = () => { if (!g) { g = new G(w, h); f(g); if (!g.inked) g.outline(INK); } return g; }; };
H.inkMark = mark;
const SEA = ['#b3cabb', '#9dbcb3', '#86aaa8', '#6d9298'];

/* ---------- Withy Green ---------- */
mark('willowbrook:way', 28, 17, g => { const K = P.stone, V = P.green; g.poly(q(9, 0, 17, 0, 19, 5, 17, 10, 20, 16, 9, 16, 7, 9, 10, 5), SEA[3]); g.poly(q(10, 0, 16, 0, 18, 5, 15, 10, 18, 16, 11, 16, 9, 9, 12, 5), SEA[2]); g.line(q(12, 2, 14, 2), SEA[0]); g.line(q(13, 14, 15, 14), SEA[0]);
  /* eight, bank to bank. The fifth one wobbles */ for (const [x, y, a, b] of [[2, 9, 2.2, 1.7], [6.4, 11, 2, 1.6], [10.6, 8.6, 2, 1.6], [14.6, 10.6, 2, 1.5], [18.6, 7.4, 2, 1.6], [22.4, 9.4, 1.8, 1.5], [26, 6.8, 1.8, 1.6]]) { g.ell(x, y + 1.6, a + .6, b + .4, INK); g.ell(x, y, a, b, K.m); g.ell(x - .4, y - .5, a * .7, b * .6, K.h); }
  g.line(q(17, 12, 20, 12), SEA[0]); g.line(q(4, 4, 4, 1), V.d); g.line(q(5, 5, 6, 2), V.m); g.line(q(23, 15, 24, 12), V.d); g.line(q(22, 15, 21, 13), V.m); g.inked = true; });
mark('willowbrook:goods', 26, 17, g => { const W = P.oak, V = P.green;
  g.poly(q(1, 13, 14, 10, 20, 9, 20, 14, 14, 15, 2, 16), W.m); g.poly(q(1, 13, 14, 10, 20, 9, 20, 10.6, 14, 12, 1, 14.6), W.l); g.line(q(6, 15, 12, 14), W.d);
  /* the root plate, torn up with the turf still on */ g.poly(q(18, 6, 21, 3, 24, 6, 25, 11, 23, 16, 19, 16, 18, 11), P.soil.l); g.poly(q(22, 5, 24, 6, 25, 11, 23, 16, 21, 16), P.soil.m); g.line(q(20, 4, 18, 1), P.soil.m); g.line(q(23, 5, 25, 2), P.soil.m); g.line(q(19, 9, 16, 7), P.soil.m); g.line(q(20, 13, 24, 13), P.soil.d);
  /* a second one under it */ g.poly(q(5, 9, 8, 8, 13, 16, 10, 16), W.d); g.line(q(6, 9, 10, 16), W.m);
  g.ell(2.5, 11, 2.4, 2, V.m); g.ell(5, 7.5, 2.6, 2, V.l); g.ell(8, 6.4, 2, 1.6, V.m); g.px(3, 10, V.h); });

/* ---------- Mossbarrow ---------- */
mark('mossbarrow:way', 24, 19, g => { const V = P.green, S = pal('#efe0b4', '#dcc794', '#c4aa74', '#9b7f52', INK);
  g.poly(q(8, 18, 16, 18, 14, 9, 14.6, 5, 12, 5, 11, 9), S.m); g.poly(q(8, 18, 11, 18, 12, 9, 13, 5, 12, 5, 11, 9), S.l); g.line(q(13, 17, 13, 11), S.d);
  g.poly(q(0, 18, 1, 9, 4, 5, 8, 3, 11, 5, 11, 9, 8, 18), V.m); g.poly(q(1, 9, 4, 5, 8, 3, 10, 4, 7, 8, 4, 12, 1, 14), V.l); g.poly(q(15, 5, 18, 2, 22, 5, 23, 10, 23, 18, 16, 18, 14, 10), V.d); g.poly(q(15, 5, 18, 2, 21, 4, 19, 8, 16, 10), V.m);
  for (const [x, y] of [[3, 15], [5, 11], [8, 7], [18, 13], [20, 9]]) g.px(x, y, V.d); g.px(6, 13, '#f4efdf').px(4, 8, '#f4efdf').px(19, 5, '#f4efdf').px(21, 14, V.m); });
mark('mossbarrow:goods', 25, 16, g => { const Y = P.yellow, R = P.red;
  g.poly(q(1, 15, 3, 7, 23, 5, 24, 15), Y.d); g.poly(q(2, 11, 3, 7, 23, 5, 24, 11, 13, 13), Y.m); for (let x = 3; x < 24; x += 2) { const y = 6 - x * .08 + ((x * 7) % 5) * .5; g.line(q(x, 13, x + .6, y), Y.l); g.px(x + 1, y - 1, Y.h); g.px(x + 1, y, Y.h); }
  /* nobody has weeded it either */ for (const [x, y] of [[6, 10], [15, 8], [20, 11]]) { g.px(x, y, R.l); g.px(x + 1, y, R.m); } });

/* ---------- Saltmere ---------- */
mark('saltmere:way', 26, 24, g => { const K = P.slate, W = P.wood;
  g.poly(q(9, 21, 8, 15, 10, 10, 8, 5, 12, 2, 18, 1, 22, 3, 24, 9, 23, 14, 25, 21), K.m); g.poly(q(9, 16, 10, 10, 8, 5, 12, 2, 16, 2, 13, 6, 14, 11, 12, 16), K.l); g.poly(q(20, 5, 22, 3, 24, 9, 23, 14, 25, 21, 21, 21, 20, 12), K.d); g.poly(q(8, 5, 12, 2, 18, 1, 22, 3, 22, 5, 17, 4, 12, 5, 9, 6.6), P.green.m); g.poly(q(9, 5, 12, 2, 17, 1.4, 14, 3.6), P.green.l); g.line(q(17, 7, 18, 11, 17, 13), K.d);
  /* the ledge, just over the water */ g.poly(q(1, 19, 5, 15.6, 14, 15, 25, 15.6, 25, 18, 13, 18, 5, 20.6), P.stone.h); g.poly(q(3, 21, 5, 20.6, 13, 18, 25, 18, 25, 21, 12, 21.6), K.x);
  /* two kegs nobody's seen */ for (const x of [15, 19]) { g.poly(q(x, 11.4, x + 3, 11.4, x + 3, 16, x, 16), W.m); g.line(q(x, 12, x, 15), W.l); g.line(q(x, 13, x + 2, 13), P.iron.l); g.line(q(x + 3.4, 11, x + 3.4, 15), INK); }
  g.line(q(0, 23, 5, 23), SEA[0]); g.line(q(10, 23, 16, 23), SEA[0]); });
mark('saltmere:goods', 28, 21, g => { const W = P.wood, L = P.linen;
  /* she lies on her side, and the tide goes in and out of her */ g.poly(q(2, 11, 6, 17, 12, 20, 21, 20, 26, 14, 25, 11, 19, 14, 11, 13), W.m); g.poly(q(2, 11, 11, 13, 19, 14, 25, 11, 24, 14, 18, 16.4, 10, 15.4, 4, 14), W.l); g.poly(q(12, 16, 17, 17, 16, 20, 12, 20), P.dark.d);
  for (const x of [6, 9.5, 19, 22]) g.line([[x, 13], [x + 1, 8 + (x % 3)]], W.d); g.line(q(14, 14, 18, 2), W.d); g.line(q(15, 14, 19, 2), W.m); g.poly(q(18, 3, 25, 6, 21, 9, 17, 8), L.m); g.poly(q(18, 3, 22, 4.6, 19, 7, 17.4, 7), L.l);
  g.line(q(4, 15, 9, 18), W.d); /* a bale that floated clear */ g.poly(q(1, 20, 1, 16.6, 5.4, 16.4, 5.6, 20), P.blue.l); g.poly(q(3.6, 16.4, 5.4, 16.4, 5.6, 20, 3.8, 20), P.blue.m); g.line(q(1, 18, 5, 18), L.l); });

/* ---------- Cold Edge ---------- */
mark('ironpeak:way', 24, 19, g => { const K = P.stone, W = P.wood;
  g.poly(q(1, 15, 3, 8, 7, 4, 12, 1, 18, 4, 21, 9, 23, 15), K.m); g.poly(q(1, 15, 3, 8, 7, 4, 12, 1, 11, 5, 6, 9, 5, 15), K.l); g.poly(q(18, 4, 21, 9, 23, 15, 19, 15), K.d); g.poly(q(7, 4, 12, 1, 15, 2.6, 12, 4.4, 9, 4), P.linen.h);
  g.poly(q(7, 15, 7, 8.6, 9, 6.6, 15, 6.6, 17, 8.6, 17, 15), W.m); g.poly(q(9, 15, 9, 9, 15, 9, 15, 15), '#1f2330'); g.line(q(7, 8, 7, 14), W.l);
  /* the rails, and somebody's lamp on the left */ g.poly(q(9, 15, 15, 15, 18, 18, 5, 18), P.soil.l); g.line(q(10, 15, 7, 18), P.iron.l); g.line(q(14, 15, 16, 18), P.iron.l); g.line(q(8, 16, 16, 16), W.d); g.px(6, 10, '#f7dc92').px(6, 11, P.orange.m); });
mark('ironpeak:goods', 25, 16, g => { const S = P.soil, C = P.black;
  g.poly(q(0, 15, 2, 6, 6, 2, 13, 1, 19, 4, 23, 9, 24, 15), S.l); g.poly(q(0, 6, 2, 6, 6, 2, 13, 1, 19, 4, 22, 8, 12, 5), P.green.m); g.poly(q(2, 6.6, 12, 5, 22, 8, 23, 10, 12, 7, 2, 9), S.m);
  g.poly(q(1, 10, 11, 8, 23, 11, 23.6, 14, 12, 11.6, 1, 13.4), C.d); g.line(q(3, 10, 11, 9), C.l); g.line(q(15, 10, 20, 11), C.l); for (const [x, y] of [[4, 14], [9, 14], [11, 13.4], [18, 14.4]]) { g.ell(x, y, 1.6, 1.2, C.m); g.px(x, y - 1, C.h); } });

/* ---------- Mucklefen ---------- */
mark('gloomfen:way', 30, 14, g => { const W = P.wood, D = '#49666c', B = '#5f7f80';
  g.poly(q(2, 5, 10, 2, 22, 3, 28, 7, 24, 12, 10, 13, 3, 10), D); g.poly(q(5, 6, 11, 4, 20, 5, 25, 7, 21, 10, 10, 11, 5, 9), B);
  g.poly(q(0, 10, 8, 6, 9.6, 8, 1, 12.6), W.l); g.poly(q(8, 6, 17, 8, 16.4, 10.4, 8, 8.6), W.m); g.poly(q(16, 8, 28, 3, 29, 5, 17, 10.6), W.l); for (const [x, y] of [[3, 10], [6, 8], [11, 8], [14, 9], [20, 8], [24, 6]]) g.line([[x, y - 1], [x + 1, y + 1]], W.d);
  for (const [x, y] of [[8, 9], [17, 11], [26, 6]]) g.line([[x, y], [x, y + 2]], W.x); g.line(q(12, 11, 15, 11), '#a9c4bf'); });
mark('gloomfen:goods', 24, 17, g => { const Y = P.gold, V = P.green; g.poly(q(0, 16, 3, 12, 10, 10.6, 18, 11, 23, 15, 23, 16), P.soil.m); g.poly(q(3, 12, 10, 10.6, 18, 11, 20, 12.6, 8, 13), P.soil.l);
  for (const [x, y, s, d] of [[4, 13, 7, -1], [8, 12, 10, 0], [12, 13, 9, 1], [16, 12, 10, 0], [20, 14, 7, 1]]) { g.line([[x, y], [x + d, y - s]], V.d); for (const [k, e] of [[.35, -2], [.55, 2], [.8, -1.6]]) { const X = x + d * k, Y0 = y - s * k; g.ell(X + e, Y0, 1.7, 1.1, k > .5 ? Y.l : Y.m); } g.ell(x + d, y - s, 1.4, 1.4, Y.h); } });

/* ---------- Smeltham ---------- */
mark('emberfall:way', 22, 23, g => { const R = pal('#d79a76', '#b87555', '#965745', '#6d3a34', INK);
  g.poly(q(0, 22, 1, 16, 5, 13, 6, 9, 10, 6, 12, 2, 18, 1, 21, 5, 21, 22), R.m); g.poly(q(15, 2, 18, 1, 21, 5, 21, 22, 17, 22, 18, 12), R.d);
  /* a hundred and twelve, from the road to the top */ for (let i = 0; i < 6; i++) { const x = 3 + i * 2.3, y = 20 - i * 3; g.poly([[x, y], [x + 5.4, y], [x + 5.4, y + 2], [x, y + 2]], i % 2 ? R.l : R.h); g.line([[x, y + 2], [x + 5, y + 2]], R.d); }
  g.line(q(16, 1, 16, -3), P.wood.d); });
mark('emberfall:goods', 27, 17, g => { const I = P.iron, S = P.slate, B = P.bronze;
  g.poly(q(1, 16, 4, 11, 9, 8, 13, 5, 18, 8, 23, 12, 26, 16), I.x); const bar = (x, y, a, c, n = 5) => { const r = a * Math.PI / 180, u = Math.cos(r), v = Math.sin(r), at = (i, j) => [x + u * i - v * j, y + v * i + u * j]; g.poly([at(-n, -1.4), at(n, -1.4), at(n, 1.6), at(-n, 1.6)], c.m); g.line([at(-n, -1.2), at(n - 1, -1.2)], c.h); g.line([at(-n, 1.4), at(n, 1.4)], INK); };
  bar(6, 13, -8, I); bar(19, 13, 10, S); bar(12.4, 14, 2, B); bar(9, 9.6, -24, S); bar(17, 9.4, 26, I); bar(12, 6.6, 4, I, 4); bar(15, 3.4, -52, S, 4); /* the reject mark, in red */ for (const [x, y] of [[5, 13], [20, 13], [12, 6]]) g.px(x, y, P.red.l).px(x + 1, y, P.red.l); });

/* ---------- Highstairs ---------- */
mark('skyreach:way', 25, 28, g => { const K = P.slate, S = P.linen, W = pal('#fbfaf2', '#e4e2da', '#c3c4c4', '#8d95a0', INK);
  g.poly(q(0, 27, 2, 19, 6, 15, 7, 11, 11, 9.4, 17, 9.6, 20, 18, 24, 27), K.l); g.poly(q(14, 9.4, 17, 9.6, 20, 18, 24, 27, 16, 27, 16, 17), K.m); g.poly(q(7, 11, 11, 9.4, 17, 9.6, 17, 11, 12, 11.4, 9, 13), S.h);
  g.line(q(4, 25, 11, 23, 6, 20, 13, 18, 9, 15), S.h); g.line(q(4, 26, 11, 24, 7, 21, 13, 19, 10, 16), K.d);
  /* she was there first */ g.poly(q(9, 4, 12, 3.4, 17, 3.4, 18.4, 4.4, 18, 7, 10, 7), W.l); g.line(q(10, 6, 17, 6), W.m); for (const x of [10, 12, 16, 18]) g.line([[x, 7], [x, 8]], W.d); g.poly(q(6, 3, 7, 1, 9.4, 1, 10.6, 4, 9, 5), W.h); g.px(6, 3, W.m).px(6, 4, W.d); g.px(8, 2, INK); g.line(q(9, 1, 11, 0), K.x); g.px(18, 3, W.l); });
mark('skyreach:goods', 25, 17, g => { const K = P.slate, Y = P.yellow, V = P.green;
  g.poly(q(0, 8, 6, 6, 18, 6, 24, 8, 21, 12, 17, 13, 14, 16, 8, 14, 4, 12), K.m); g.poly(q(0, 8, 6, 6, 18, 6, 24, 8, 16, 10, 7, 10), V.l); g.poly(q(7, 10, 16, 10, 14, 16, 8, 14), K.l); g.poly(q(16, 10, 24, 8, 21, 12, 17, 13), K.d);
  for (const [x, y] of [[3, 6], [6.4, 4], [10, 5], [13.4, 3], [17, 5], [20.6, 6]]) { g.line([[x, y], [x, y + 3]], V.d); g.ell(x, y, 1.9, 1.7, Y.l); g.px(x, y, P.orange.d); g.px(x - 1, y - 1, Y.h); } });

/* ---------- the Hollow Crown ---------- */
mark('hollow:way', 28, 13, g => { const K = pal('#cbbfd6', '#a698b8', '#83759a', '#5b4e72', INK), B = '#5f7f80';
  g.poly(q(1, 5, 9, 2, 20, 2, 27, 5, 26, 11, 14, 12, 2, 11), B); g.poly(q(4, 9, 13, 11, 24, 10, 20, 12, 8, 12), '#49666c');
  g.poly(q(0, 8, 7, 4.6, 21, 3.4, 27, 5, 26, 8, 20, 6.8, 9, 8, 2, 11), K.l); g.poly(q(2, 11, 9, 8, 20, 6.8, 26, 8, 26, 9.6, 20, 8.6, 9, 10, 3, 12.4), K.d); for (const [x, y] of [[6, 6], [11, 5], [16, 4.4], [21, 4]]) g.line([[x, y], [x + 1, y + 2.4]], K.m);
  /* a post either side, so you know where it is in the dark */ for (const [x, y] of [[8, 1], [20, 0]]) { g.line([[x, y], [x, y + 3]], P.wood.d); g.px(x, y, '#f7dc92'); } });
mark('hollow:goods', 30, 26, g => { const E = P.elder, W = pal('#e9e4d0', '#cfc7b0', '#a79d8a', '#73695f', INK);
  const elder = (x, y, a) => { g.poly([[x - 2, y], [x - 1, y - 8], [x + 1.4, y - 8], [x + 2.4, y]], W.l); g.line([[x + 1, y - 7], [x + 1.6, y - 1]], W.d); g.line([[x, y - 8], [x - 4, y - 13]], W.m); g.line([[x + 1, y - 8], [x + 4, y - 14]], W.m); for (const [i, j, r, s, c] of a) g.ell(x + i, y + j, r, s, E[c]); };
  elder(7, 25, [[-3.4, -13, 3.2, 2.8, 'm'], [3.4, -13.6, 3.4, 2.8, 'd'], [-1, -18, 4, 3.4, 'm'], [3, -18, 2.8, 2.4, 'm'], [-2, -19, 2.6, 2, 'l'], [-4, -14, 1.8, 1.4, 'l']]); elder(22.6, 24, [[-3, -15, 3, 2.6, 'm'], [3.4, -13, 3, 2.6, 'd'], [1, -18.6, 4.2, 3.2, 'm'], [0, -19.6, 2.8, 2, 'l'], [-3.4, -15.6, 1.8, 1.4, 'l']]);
  /* the one the gale had */ g.poly(q(12, 25, 12.6, 21, 16, 21.6, 16.6, 25), W.m); g.poly(q(12.4, 21, 14, 20, 16.2, 21.6, 14.4, 22.4), W.h); g.px(14, 21, W.d); });

/* ---------- the great landmarks ---------- */
mark('walk_coast', 32, 33, g => { const B = P.linen, V = P.green; g.poly(q(0, 32, 4, 29, 14, 28, 27, 29, 31, 32), V.m); g.poly(q(4, 29, 14, 28, 27, 29, 16, 30), V.l); g.poly(q(13, 32, 14, 28.6, 18, 28.6, 20, 32), '#e8d9a6');
  /* two jawbones off one whale */ g.poly(q(3, 30, 3, 21, 5, 12, 9, 5, 14, 1, 16, 2, 12, 8, 9, 15, 8, 23, 8, 30), B.l); g.poly(q(3, 30, 3, 21, 5, 12, 9, 5, 14, 1, 10, 7, 7, 14, 5.4, 22, 5, 30), B.h); g.poly(q(28.6, 30, 28.6, 20, 27, 12, 23, 5, 18, 1, 15.6, 2, 19.6, 8, 22.6, 15, 23.6, 23, 23.6, 30), B.m); g.poly(q(28.6, 30, 28.6, 20, 27, 12, 23, 5, 25, 14, 26.4, 22, 26.4, 30), B.d);
  g.poly(q(12, 3, 16, .6, 19.4, 3, 16, 4.6), B.l); for (const [x, y] of [[6, 17], [5, 25], [26, 18], [25, 26]]) g.px(x, y, B.d); g.line(q(7, 12, 8, 13), B.m);
  /* somebody seeing if their arms reach */ g.line(q(12, 23, 19, 23), P.red.m); g.poly(q(14, 23, 17.4, 23, 17.4, 27, 14, 27), P.red.m); g.ell(15.8, 20.6, 1.6, 1.6, P.skin.m); g.line(q(14, 27, 14, 29), INK); g.line(q(17, 27, 17, 29), INK); g.px(12, 23, P.skin.m).px(19, 23, P.skin.m); });
mark('walk_pass', 62, 30, g => { const V = pal('#c3cc8f', '#9fae72', '#7c8d58', '#586a45', INK), K = pal('#d3ccba', '#b7ae9d', '#958c80', '#6c655f', INK), T = P.green;
  /* head to the west, toes to the east, hands folded */
  g.poly(q(0, 29, 1, 22, 4, 17, 8, 14, 12, 13, 20, 16, 25, 21, 27, 16, 32, 12, 39, 11, 45, 14, 48, 19, 51, 14, 54, 13, 56, 17, 57, 11, 58.4, 9.6, 59.6, 12, 59, 18, 60.4, 24, 61.6, 29), V.m); g.poly(q(27, 16, 32, 12, 39, 11, 41, 12, 34, 15, 30, 20, 27, 24), V.l); g.poly(q(49, 18, 51, 14, 54, 13, 53, 17, 51, 22), V.l); g.poly(q(0, 29, 6, 26, 24, 26, 40, 24, 60.4, 25, 61.6, 29), V.d); g.poly(q(58.4, 10, 59.6, 12, 59, 18, 60.4, 25, 57.6, 22), V.d);
  /* the face: a brow, a good big nose, a mouth and a chin, all bare rock */ g.poly(q(5, 17, 7, 13, 10, 11, 12, 11, 13, 6, 15, 5, 16.4, 7, 16, 11, 17.4, 10.4, 19, 11.4, 18.6, 13, 20, 12.4, 22, 11, 24, 13, 24, 17, 21, 21, 14, 22, 8, 21), K.m); g.poly(q(5, 17, 7, 13, 10, 11, 12, 11, 13, 6, 15, 5, 15, 8, 13, 13, 9, 15, 7, 19), K.l); g.poly(q(20, 14, 24, 14, 24, 17, 21, 21, 14, 22, 18, 19), K.d); g.line(q(9, 14, 11, 15, 12, 14), INK); g.line(q(18, 13, 17, 14), INK); g.px(15, 11, K.d);
  /* he hasn't had a haircut either */ g.poly(q(1, 22, 3, 16, 6, 13, 8, 13, 7, 17, 9, 21, 13, 23, 10, 26, 3, 26), T.m); g.poly(q(2, 20, 3, 16, 6, 13.4, 5, 18), T.l); for (const [x, y, r] of [[13, 21, 2.4], [10, 23, 2], [16, 23, 1.8]]) { g.ell(x, y, r, r * .9, T.d); g.ell(x - .5, y - .6, r * .6, r * .5, T.m); }
  /* one tree on his chest, that goes up and down if you wait */ g.line(q(36, 11, 36, 8), P.wood.d); g.ell(36, 6, 3.2, 2.8, T.m); g.ell(35, 5, 1.8, 1.4, T.l);
  /* the hands */ g.poly(q(32, 19, 38, 17, 44, 18.6, 43, 21.6, 35, 22.4), K.l); g.line(q(35, 20, 42, 20), K.d); g.line(q(29, 22, 33, 20), V.d); });
mark('walk_high', 30, 38, g => { const K = P.slate, S = P.linen, R = P.red;
  g.poly(q(0, 37, 3, 29, 5, 22, 5, 9, 8, 3, 13, 1, 18, 2, 21, 6, 22, 17, 25, 24, 29, 37), K.m); g.poly(q(0, 37, 3, 29, 5, 22, 5, 9, 8, 3, 11, 2, 9, 8, 9, 22, 7, 30, 6, 37), K.l); g.poly(q(18, 2, 21, 6, 22, 17, 25, 24, 29, 37, 22, 37, 20, 26, 19, 14), K.d);
  /* the back, the seat, and an arm each side */ g.poly(q(9, 20, 9, 8, 11, 5, 16, 5, 18, 8, 18, 20), K.d); g.poly(q(10, 20, 10, 9, 12, 6, 14, 6, 13, 20), K.x); g.poly(q(7, 20, 19, 20, 21, 25, 6, 25), K.h); g.poly(q(6, 25, 21, 25, 21, 30, 7, 30), K.m); g.poly(q(4, 15, 8, 15, 8, 25, 5, 27), K.l); g.poly(q(19, 14, 23, 16, 24, 26, 20, 25), K.m); g.line(q(4, 15, 7, 15), S.h); g.line(q(19, 14, 22, 15), S.h);
  /* snow on the top rail, and on the cushion nobody plumped */ g.poly(q(5, 9, 8, 3, 13, 1, 18, 2, 21, 6, 18, 5, 14, 4, 10, 5, 7, 9), S.h); g.poly(q(8, 20, 17, 20, 19, 22.4, 13, 23, 8, 22.4), S.h);
  g.line(q(8, 30, 9, 34), K.d); g.line(q(14, 30, 13, 36), K.d); /* you, for size */ g.poly(q(12, 19, 14.6, 19, 15, 22, 11.6, 22), R.m); g.px(13, 17, P.skin.m).px(13, 18, P.skin.m).px(14, 18, P.skin.m).px(14, 17, P.skin.d); });

/* ---------- the three long walks as they stand in the list, the size of the towns above them ---------- */
{ const V = P.green, K = P.stone, road = (g, L) => { g.line(L.map(([x, y]) => [x, y + 1]), '#a9865a'); g.line(L, '#e8cf9a'); g.line(L.map(([x, y]) => [x + 1, y]), '#e8cf9a'); };
  /* the coast path: white cliffs, the path along the top, a finger of rock nobody's built on */
  mark('walk_coast:card', 32, 26, g => { g.poly(q(1, 21, 31, 21, 30, 25, 3, 25), SEA[2]); g.line(q(4, 23, 9, 23), SEA[0]); g.line(q(20, 24, 26, 24), SEA[0]); g.poly(q(1, 10, 8, 7, 16, 8, 21, 11, 21, 22, 17, 22, 15, 24, 9, 22, 5, 24, 1, 22), '#efe4cf'); g.poly(q(16, 11, 21, 11, 21, 22, 17, 22), '#d3c3a4'); g.line(q(6, 13, 6, 20), '#d3c3a4'); g.line(q(11, 12, 11, 19), '#d3c3a4'); g.poly(q(1, 10, 1, 7, 7, 4, 15, 5, 21, 9, 21, 12, 15, 11, 8, 10), V.m); g.poly(q(1, 10, 1, 7, 7, 4, 12, 4.6, 6, 8), V.l); road(g, q(1, 9, 7, 7, 13, 8, 19, 10)); g.poly(q(25, 22, 25, 14, 27, 12, 29, 15, 29, 22), '#efe4cf'); g.poly(q(27, 13, 29, 15, 29, 22, 27.6, 22), '#d3c3a4'); g.line(q(25, 13, 28, 13), V.m); });
  /* the mountain pass: two tops with the road going up between them */
  mark('walk_pass:card', 32, 26, g => { g.poly(q(0, 25, 8, 6, 12, 2, 17, 12, 20, 25), K.m); g.poly(q(0, 25, 8, 6, 12, 2, 11, 12, 7, 25), K.l); g.poly(q(12, 2, 15, 8, 12, 9, 10, 7, 8, 9, 8.6, 5), P.white.l); g.poly(q(15, 25, 22, 9, 25, 6, 31, 20, 31, 25), K.d); g.poly(q(15, 25, 22, 9, 25, 6, 24, 14, 20, 25), K.m); g.poly(q(25, 6, 28, 13, 25, 12, 22, 13, 22.6, 9), P.white.m); road(g, q(8, 25, 14, 22, 10, 19, 17, 16, 14, 13, 18, 11)); });
  /* the high road: along the top of the cloud, with a rope where you'd want one */
  mark('walk_high:card', 32, 26, g => { const W = P.white; g.poly(q(3, 18, 9, 7, 13, 5, 19, 8, 24, 4, 30, 12, 30, 19), K.m); g.poly(q(3, 18, 9, 7, 13, 5, 12, 11, 8, 18), K.l); g.poly(q(19, 8, 24, 4, 25, 11, 21, 17), K.l); g.line(q(5, 12, 9, 8, 13, 8, 19, 11, 24, 8, 28, 12), '#a9865a'); g.line(q(5, 11, 9, 7, 13, 7, 19, 10, 24, 7, 28, 11), '#e8cf9a'); for (const [x, y] of [[9, 4], [14, 4], [19, 6]]) g.line(q(x, y, x, y + 3), P.wood.d); g.line(q(9, 4, 14, 5, 19, 6), P.red.m);
    for (const [x, y, a, b] of [[5, 20, 5, 4], [13, 19, 6, 4], [22, 20, 6, 4.6], [28, 21, 3.4, 3.4]]) g.ell(x, y, a, b, W.m); for (const [x, y, a, b] of [[4, 19, 3.4, 2.4], [12, 18, 4, 2.4], [21, 18.6, 4, 2.8]]) g.ell(x, y, a, b, W.l); }); }

/* the ship aground at Saltmere (js/town_events.js), for her row in the list and the map */
{ const W = P.wood, S = P.linen; mark('ship:card', 32, 26, g => { g.line(q(12, 2, 12, 15), W.d); g.line(q(20, 8, 20, 15), W.d); g.poly(q(6, 4, 18, 2, 18, 11, 15, 9, 13, 12, 10, 9, 7, 11), S.l); g.poly(q(13, 3, 18, 2, 18, 11, 15, 9, 14, 11), S.m); g.poly(q(2, 11, 9, 13, 10, 16, 20, 16, 28, 11, 26, 19, 22, 24, 6, 24, 3, 19), W.m); g.poly(q(2, 11, 9, 13, 10, 16, 20, 16, 28, 11, 27, 14, 20, 18, 9, 18, 3, 14), W.l); g.poly(q(4, 21, 23, 21, 22, 24, 6, 24), W.d); g.line(q(28, 11, 31, 8), P.white.l); g.dots(q(5, 14, 7, 15), P.yellow.l); g.dots(q(11, 19, 15, 19), P.yellow.m); g.line(q(1, 24, 6, 23, 12, 25, 18, 24, 25, 25, 30, 24), SEA[0]); g.line(q(3, 25, 28, 25), SEA[2]); });
  const V = P.green, K = P.stone, T = pal('#f1dc9c', '#d8b765', '#b08a45', '#7d5f34', '#382a1c'); /* the giant with his chin on his arms, and the Tansleys on their island: for the two announcements */
  mark('giant:card', 32, 26, g => { g.poly(q(0, 25, 0, 17, 3, 11, 8, 7, 14, 5, 20, 5, 26, 8, 30, 13, 31, 18, 31, 25), V.m); g.poly(q(0, 25, 0, 17, 3, 11, 8, 7, 14, 5, 16, 5, 10, 9, 6, 14, 4, 20, 4, 25), V.l); g.poly(q(26, 8, 30, 13, 31, 18, 31, 25, 27, 25, 28, 17), V.d); g.line(q(20, 5, 20, 2), P.wood.d); g.ell(20, 2, 3, 2, V.m); g.ell(19, 1.6, 1.6, 1, V.l);
    g.poly(q(9, 12, 12, 10, 20, 10, 23, 12, 23, 18, 21, 21, 11, 21, 9, 18), K.m); g.poly(q(9, 12, 12, 10, 14, 10, 12, 15, 12, 21, 11, 21, 9, 18), K.l); g.line(q(10, 12, 14, 12), V.d); g.line(q(18, 12, 22, 12), V.d); g.dots(q(12, 14, 13, 14, 19, 14, 20, 14), P.white.l); g.dots(q(13, 14, 19, 14), K.x); g.poly(q(15, 13, 17, 13, 18, 17, 15, 17), K.l); g.line(q(16, 18, 18, 18), K.d); g.line(q(13, 20, 18, 20), K.d);
    g.poly(q(3, 22, 13, 21, 17, 23, 28, 21, 29, 25, 3, 25), K.l); g.line(q(5, 25, 28, 25), K.d); g.line(q(16, 23, 20, 24), K.d); for (const [x, y] of [[6, 7], [26, 10], [11, 5]]) { g.poly(q(x - 1, y - 1, x + 2, y - 1, x + 2, y + 1, x - 1, y + 1), P.white.l); g.dots(q(x - 1, y), K.x); } });
  mark('river:card', 32, 26, g => { g.poly(q(0, 15, 8, 13, 24, 14, 31, 13, 31, 25, 0, 25), SEA[2]); g.line(q(2, 17, 6, 17), SEA[0]); g.line(q(25, 16, 29, 16), SEA[0]); g.line(q(3, 23, 9, 23), SEA[0]); g.line(q(22, 24, 27, 24), SEA[0]); g.poly(q(5, 20, 10, 17, 24, 17, 28, 20, 23, 23, 9, 23), V.m); g.line(q(6, 21, 10, 23, 23, 23), V.d); g.poly(q(9, 10, 22, 10, 22, 20, 9, 20), P.white.m); g.poly(q(9, 10, 12, 10, 12, 20, 9, 20), P.white.l); g.poly(q(6, 11, 11, 3, 21, 3, 25, 11), T.m); g.poly(q(6, 11, 11, 3, 14, 3, 11, 11), T.l); g.poly(q(18, 4, 21, 3, 25, 11, 21, 11), T.d); g.poly(q(18, 1, 20, 1, 20, 4, 18, 4), P.red.m); g.poly(q(15, 14, 17, 14, 17, 20, 15, 20), P.blue.m); g.poly(q(19, 13, 21, 13, 21, 16, 19, 16), P.yellow.l); g.poly(q(11, 13, 13, 13, 13, 16, 11, 16), P.yellow.l); }); }

/* ---------- what each leaves for the shelf: decor, 64 x 64, standing on row 61 like the rest (js/hand_home_1.js) ---------- */
const stand = g => { let low = 0; for (let i = 0; i < g.d.length; i++) if (g.d[i]) low = Math.floor(i / g.w); return low === 61 ? g : g.shift(0, 61 - low); };
/* the whale's tooth: on two pegs, and whoever had it before was at sea a long time */
pic('decor:keep_whale_tooth', () => { const g = new G(), B = pal('#fbf3dc', '#ecdcb6', '#cdb58a', '#9a8059', '#4f3d2c'), W = P.oak, D = '#6b5138';
  g.poly(q(8, 54, 56, 54, 58, 60, 6, 60), W.m); g.poly(q(8, 54, 56, 54, 56.6, 56, 7.4, 56), W.l); g.line(q(20, 58, 34, 58), W.d); g.poly(q(17, 54, 17, 44, 21, 41, 24, 44, 24, 54), W.d); g.poly(q(41, 54, 41, 40, 45, 37, 48, 40, 48, 54), W.d); g.poly(q(17, 54, 17, 44, 19, 42.6, 19.4, 54), W.m); g.poly(q(41, 54, 41, 40, 43, 38.6, 43.4, 54), W.m);
  g.poly(q(3, 24, 5, 21, 9, 24, 16, 29, 26, 31, 38, 28, 50, 20, 57, 15, 61, 18, 62, 25, 60, 32, 52, 39, 40, 45, 28, 47, 17, 44, 9, 36), B.m); g.poly(q(3, 24, 5, 21, 9, 24, 16, 29, 26, 31, 38, 28, 50, 20, 57, 15, 60, 17, 52, 25, 40, 34, 27, 37, 15, 34, 7, 28), B.l); g.poly(q(9, 24, 16, 29, 26, 31, 38, 28, 50, 20, 55, 16.4, 50, 23, 38, 31, 26, 33.4, 15, 31), B.h);
  g.poly(q(57, 15, 61, 18, 62, 25, 60, 32, 57, 29, 56, 21), B.d); g.ell(59, 24, 1.8, 5, D); g.line(q(20, 44, 28, 45.6, 39, 43.6), B.d, B); g.line(q(12, 38, 16, 42), B.d);
  /* the boat: hull, two sails, a flag and four waves, scratched in and inked */ g.line(q(27, 38, 30, 42, 41, 40, 44, 34), D, B); g.line(q(27, 38, 35, 37.6, 44, 34), D, B); g.line(q(33, 38, 31, 28), D, B); g.line(q(39, 36, 37, 25), D, B); g.line(q(31, 29, 25, 36, 32, 36), D, B); g.line(q(37, 26, 42, 32, 39, 34), D, B); g.line(q(37, 25, 41, 25), P.red.m, [...Object.values(B), D]); g.line(q(37, 26, 40, 26), P.red.m, [...Object.values(B), D]); g.line(q(20, 40, 22, 38, 24, 40), D, B); g.line(q(46, 36, 48, 34, 50, 35), D, B);
  return stand(g.outline(rim([[B], [W], [P.red]], '#4f3d2c'))); });
/* the stone giant: he fell asleep before the shepherd had finished his feet */
pic('decor:keep_stone_giant', () => { const g = new G(), K = pal('#d8d3c6', '#b3ada1', '#8d867d', '#645e59', '#33302f'), M_ = P.green;
  g.poly(q(2, 60, 3, 54, 10, 52, 54, 52, 61, 55, 62, 60), K.d); g.poly(q(3, 54, 10, 52, 54, 52, 61, 55, 40, 56, 12, 56), K.m);
  /* sat against nothing, chin down, arms round his knees */ g.poly(q(14, 54, 13, 40, 16, 30, 22, 26, 32, 25, 40, 28, 45, 36, 46, 54), K.m); g.poly(q(14, 54, 13, 40, 16, 30, 22, 26, 25, 26, 21, 34, 19, 44, 20, 54), K.l); g.poly(q(38, 28, 40, 28, 45, 36, 46, 54, 40, 54, 41, 40), K.d);
  g.poly(q(18, 20, 20, 11, 26, 6, 34, 6, 40, 10, 42, 18, 41, 26, 36, 32, 28, 33, 21, 30), K.m); g.poly(q(18, 20, 20, 11, 26, 6, 31, 6, 25, 12, 23, 20, 24, 28, 21, 30), K.l); g.poly(q(38, 9, 40, 10, 42, 18, 41, 26, 36, 32, 35, 26, 38, 18), K.d);
  g.line(q(24, 19, 28, 20, 30, 19), K.x); g.line(q(34, 19, 37, 20, 40, 18), K.x); g.line(q(23, 16, 30, 16), K.d); g.line(q(33, 16, 40, 15), K.d); g.poly(q(30, 18, 34, 18, 36, 25, 33, 27, 29, 25), K.l); g.line(q(30, 26, 33, 27, 36, 25), K.d); g.line(q(28, 29, 32, 30, 36, 29), K.x); g.ell(18.6, 21, 2.4, 3, K.m); g.px(19, 21, K.d);
  g.poly(q(22, 54, 22, 42, 26, 37, 32, 38, 34, 43, 34, 54), K.l); g.poly(q(29, 38, 32, 38, 34, 43, 34, 54, 30, 54), K.m); g.poly(q(36, 54, 36, 43, 40, 39, 45, 41, 47, 46, 47, 54), K.m); g.poly(q(43, 40, 45, 41, 47, 46, 47, 54, 44, 54), K.d); g.poly(q(14, 40, 18, 38, 27, 44, 38, 45, 44, 44, 45, 48, 38, 50, 26, 49, 16, 45), K.l); g.line(q(17, 45, 26, 49, 38, 50, 44, 48), K.d); for (const x of [36, 39, 42]) g.line(q(x, 45, x, 48), K.d);
  g.poly(q(20, 56, 21, 53, 33, 53, 34, 56), K.m); g.line(q(24, 54, 24, 55), K.d); g.line(q(28, 54, 28, 55), K.d); /* moss, where the shepherd left him out */ g.ell(28, 7, 6, 2, M_.m); g.ell(26, 6.4, 3.4, 1.4, M_.l); g.ell(15, 33, 2.6, 2.2, M_.m); g.px(14, 32, M_.h); g.ell(52, 53, 4, 1.8, M_.m); g.ell(51, 52.6, 2.2, 1, M_.l);
  return stand(g.outline(rim([[K], [M_]], K.x))); });
/* the very small chair, and who's in it */
pic('decor:keep_little_chair', () => { const g = new G(), K = P.slate, W = P.oak, S = P.linen;
  g.poly(q(10, 60, 11, 55, 53, 55, 54, 60), W.m); g.poly(q(11, 55, 53, 55, 53.4, 57, 10.6, 57), W.l);
  g.poly(q(16, 55, 17, 15, 21, 7, 28, 4, 35, 4, 42, 7, 46, 15, 47, 55), K.m); g.poly(q(16, 55, 17, 15, 21, 7, 28, 4, 30, 4, 24, 10, 22, 18, 22, 55), K.l); g.poly(q(39, 6, 42, 7, 46, 15, 47, 55, 42, 55, 42, 18), K.d); g.poly(q(24, 38, 24, 18, 27, 12, 31.5, 10, 36, 12, 39, 18, 39, 38), K.d); g.poly(q(26, 38, 26, 19, 28, 14, 31, 12, 30, 20, 29, 38), K.x);
  g.poly(q(20, 38, 43, 38, 46, 45, 17, 45), K.h); g.poly(q(17, 45, 46, 45, 46, 55, 17, 55), K.m); g.poly(q(40, 45, 46, 45, 46, 55, 41, 55), K.d); g.poly(q(12, 32, 21, 32, 21, 48, 13, 50), K.l); g.poly(q(19, 32, 21, 32, 21, 48, 19, 48.4), K.m); g.poly(q(42, 32, 51, 32, 50, 50, 42, 48), K.m); g.poly(q(48, 32, 51, 32, 50, 50, 47, 49.4), K.d); g.poly(q(11, 30, 21, 30, 21, 33, 11, 33), K.h); g.poly(q(42, 30, 52, 30, 52, 33, 42, 33), K.h);
  g.poly(q(17, 15, 21, 7, 28, 4, 35, 4, 42, 7, 45, 13, 38, 10, 32, 8, 25, 10, 20, 15), S.h); g.line(q(30, 48, 33, 52), K.d); g.line(q(18, 50, 18, 54), K.x);
  /* the beetle */ const B = P.teal; g.ell(32, 34, 5, 4.4, B.d); g.ell(31, 33, 3.6, 3, B.m); g.line(q(32, 30, 32, 38), B.x); g.px(29, 31, B.h).px(30, 31, B.l); g.ell(32, 28.4, 2.6, 1.8, B.x); g.line(q(30, 27, 28, 24), B.x); g.line(q(34, 27, 36, 24), B.x); g.line(q(27, 35, 25, 38), B.x); g.line(q(37, 35, 39, 38), B.x); g.line(q(28, 37, 27, 40), B.x); g.line(q(36, 37, 37, 40), B.x); g.px(31, 28, '#f6eeda').px(33, 28, '#f6eeda');
  return stand(g.outline(rim([[K], [W], [S, '#5f6b78'], [B]], K.x))); });

/* a place that's only a rumour: once round in pencil, not very round */
M.ring = (() => { let g = null; return () => { if (g) return g; g = new G(20, 17); const PEN = '#6f665f'; for (let a = 0; a < 52; a++) { if (a % 9 > 6) continue; const u = a / 52 * 6.283, r = 8.4 + Math.sin(a * 1.7) * .35; g.px(Math.round(9.5 + Math.cos(u) * r), Math.round(8 + Math.sin(u) * r * .82), PEN); } return g; }; })();
})();
