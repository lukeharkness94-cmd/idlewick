/* Idlewick pixel art, by hand: what the towns' great events leave you (js/town_events_data.js). Five things off the ship at
   Saltmere and three out of the giant's pockets, to stand in your own rooms (row 61, like js/hand_home_1.js), and the eel
   from Withy Green's river: raw, in a pie, and the one with the collar. Its drawing for the water is in js/hand_swim_1.js. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pic, pal, item } = H;
const curve = (p, open, n = 8) => { const o = [], L = p.length, at = i => (open ? p[Math.max(0, Math.min(L - 1, i))] : p[(i + L) % L]);
  for (let i = 0; i < (open ? L - 1 : L); i++) { const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } }
  if (open) o.push(p[L - 1].slice(0, 2)); return o; };
const cv = p => curve(p), op = p => curve(p, true), box = (g, x0, y0, x1, y1, c, on) => g.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, on);
const lay = (g, ps, f) => { const h = new G(); f(h); return g.lay(h.outline(rim(ps.map(p => [p, p.x]), ps[0].x))); };
const stand = g => { let low = 0; for (let i = 0; i < g.d.length; i++) if (g.d[i]) low = Math.floor(i / g.w); return low === 61 ? g : g.shift(0, 61 - low); };
const D = (id, f) => pic('decor:keep_' + id, () => { const g = new G(); f(g); return stand(g); });
const rod = (h, a, b, w, p) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, ny = (b[0] - a[0]) / l * w / 2; h.poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], p.m); h.line([[a[0] + (ny > 0 ? -nx : nx) * .5, a[1] - Math.abs(ny) * .5], [b[0] + (ny > 0 ? -nx : nx) * .5, b[1] - Math.abs(ny) * .5]], p.l, p); };

/* ---------- off the ship ---------- */
/* the wheel, leaning on its stand. One handle is a spoon, and there's string where the hub was */
D('ship_wheel', g => { const W = P.oak, R = P.rope, B = P.bronze, S = P.steel, X = 31, Y = 29;
  lay(g, [P.wood], h => { h.poly([[20, 61], [25, 44], [37, 44], [42, 61], [36, 61], [33, 52], [29, 52], [26, 61]], P.wood.m); h.poly([[20, 61], [25, 44], [28, 44], [24, 61]], P.wood.l); });
  lay(g, [W, S], h => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, c = Math.cos(a), s = Math.sin(a); if (i === 6) { h.line([[X + c * 18, Y + s * 18], [X + c * 24, Y + s * 24]], S.m); h.ell(X + c * 26, Y + s * 26, 2.6, 3.4, S.m); h.ell(X + c * 26 - .5, Y + s * 26 - 1, 1.4, 1.8, S.l); continue; } rod(h, [X + c * 5, Y + s * 5], [X + c * 26, Y + s * 26], 3, W); h.ell(X + c * 25, Y + s * 25, 2.4, 2.4, W.m); h.px(X + c * 25 - 1, Y + s * 25 - 1, W.l); } });
  lay(g, [W, B], h => { h.ell(X, Y, 19, 19, W.m); h.poly(cv([[14, 38], [11, 28], [16, 15], [28, 9], [42, 13], [30, 13], [18, 21], [16, 32]]), W.l, W); h.poly(cv([[49, 22], [50, 34], [41, 46], [28, 48], [40, 42], [47, 33]]), W.d, W); for (let i = 0; i < h.d.length; i++) { const x = i % 64 + .5 - X, y = (i / 64 | 0) + .5 - Y; if (Math.hypot(x, y) < 13.6) h.d[i] = null; } for (const [x, y] of [[20, 16], [44, 20], [43, 41], [18, 39]]) h.ell(x, y, 1.4, 1.4, B.l); });
  lay(g, [W, R], h => { h.ell(X, Y, 5.4, 5.4, W.m); h.ell(X - 1, Y - 1, 3, 3, W.l); h.line([[27, 26], [35, 32]], R.l); h.line([[27, 29], [35, 29]], R.h); h.line([[28, 32], [34, 25]], R.l); h.line([[33, 33], [36, 41], [34, 46]], R.m); }); });

/* the captain's hat on its peg stand. It would fit a horse */
D('ship_hat', g => { const N = P.blue, Y = P.gold, W = P.wood, F = P.white;
  lay(g, [W], h => { box(h, 29, 40, 34, 58, W.m); box(h, 29, 40, 31, 58, W.l); h.poly([[19, 58], [44, 58], [47, 61], [16, 61]], W.m); h.poly([[19, 58], [32, 58], [31, 61], [16, 61]], W.l); });
  lay(g, [F], h => { h.poly(cv([[45, 23], [49, 11], [57, 4], [62, 8], [58, 17], [50, 27]]), F.m); h.poly(cv([[46, 22], [50, 12], [57, 5], [55, 13], [49, 24]]), F.l, F); h.line(op([[48, 24], [53, 13], [59, 7]]), F.d, F); });
  lay(g, [N, Y], h => { h.poly(cv([[2, 34, 1], [7, 25], [18, 15], [31, 9], [45, 14], [57, 25], [62, 34, 1], [50, 42], [32, 45], [14, 42]]), N.m); h.poly(cv([[4, 32], [9, 24], [19, 16], [31, 10], [35, 13], [22, 21], [13, 33]]), N.l, N); h.poly(cv([[46, 16], [58, 27], [61, 34], [50, 41], [40, 43], [49, 32]]), N.d, N);
    h.line(op([[3, 34], [14, 40], [32, 43], [50, 40], [61, 34]]), Y.m); h.line(op([[4, 33], [14, 39], [32, 42], [49, 39]]), Y.l); h.line(op([[8, 25], [19, 16], [31, 10], [45, 15], [56, 25]]), Y.m);
    h.ell(31, 29, 6, 6, Y.m); h.ell(30.5, 28.5, 4, 4, Y.l); h.line([[28, 31], [31, 25], [34, 31]], Y.d); }); });

/* pears, and more pears. Somebody has had a go at the top one with a sword */
D('ship_pears', g => { const T = P.steel, L = pal('#f4e9b0', '#dcca78', '#b0a052', '#76703c', '#34301f'), V = P.green;
  const tin = (x, y, turn, cut) => lay(g, [T, L, V], h => { box(h, x, y, x + 17, y + 17, T.m); h.ell(x + 8.5, y + 17, 8.5, 2.6, T.d); h.ell(x + 8.5, y, 8.5, 2.6, T.l); h.ell(x + 8.5, y, 6.4, 1.6, T.m); box(h, x, y + 4, x + 17, y + 14, L.m); box(h, x, y + 4, x + 5, y + 14, L.l); box(h, x + 13, y + 4, x + 17, y + 14, L.d);
    const c = x + turn; h.ell(c, y + 10.6, 3, 2.8, V.l); h.ell(c, y + 7.4, 1.8, 2, V.l); h.px(c - 1.6, y + 9.6, V.h); h.line([[c, y + 5], [c + 1, y + 4]], P.wood.d);
    if (cut) { h.poly([[x + 2, y - 1], [x + 10, y - 7], [x + 14, y - 5], [x + 9, y + 1]], T.l); h.line([[x + 3, y - 1], [x + 10, y - 6]], T.h); h.line([[x + 4, y + 1], [x + 14, y - .6]], T.x); } });
  tin(3, 43, 9); tin(23, 44, 5); tin(43, 43, 11); tin(12, 25, 7); tin(33, 26, 10); tin(22, 8, 8, true); });

/* one hammock, one blanket, and the eleventh boot */
D('ship_hammock', g => { const W = P.wood, C = P.linen, B = P.red, R = P.rope, L = P.leather;
  lay(g, [W], h => { rod(h, [6, 14], [5, 61], 4, W); rod(h, [58, 14], [59, 61], 4, W); rod(h, [2, 60], [11, 60], 3, W); rod(h, [53, 60], [62, 60], 3, W); });
  for (const [a, b] of [[[7, 20], [17, 34]], [[7, 20], [15, 38]], [[57, 20], [47, 34]], [[57, 20], [49, 38]]]) g.line([a, b], R.l); g.ell(7, 20, 1.6, 1.6, R.m); g.ell(57, 20, 1.6, 1.6, R.m);
  lay(g, [C], h => { h.poly(cv([[12, 33, 1], [22, 38], [32, 39], [42, 38], [52, 33, 1], [50, 43], [41, 51], [31, 53], [20, 50], [13, 42]]), C.m); h.poly(cv([[13, 35, 1], [22, 40], [31, 41], [24, 46], [17, 45]]), C.l, C); h.poly(cv([[50, 37], [48, 44], [40, 51], [30, 52], [40, 46]]), C.d, C); });
  lay(g, [B], h => { h.poly(cv([[27, 34, 1], [39, 33], [49, 31, 1], [47, 40], [44, 49], [40, 52, 1], [36, 46], [30, 41]]), B.m); h.poly(cv([[28, 35, 1], [38, 34], [42, 34], [40, 41], [34, 43]]), B.l, B); h.line([[41, 34], [43, 48]], B.d); h.line([[31, 40], [46, 38]], P.yellow.m); });
  lay(g, [L], h => { h.poly([[24, 54], [30, 54], [30, 58], [37, 59], [38, 61], [24, 61]], L.m); h.poly([[24, 54], [26, 54], [26, 60], [24, 60]], L.l); box(h, 24, 60, 38, 61.6, L.d); }); });

/* a front door with nobody's house behind it. It has a letterbox, and there is a letter in it */
D('ship_door', g => { const T = P.teal, W = P.oak, B = P.bronze, S = P.stone;
  lay(g, [W], h => { box(h, 13, 4, 51, 59, W.m); box(h, 13, 4, 16, 59, W.l); box(h, 47, 4, 51, 59, W.d); box(h, 13, 4, 51, 7, W.l); });
  lay(g, [T], h => { h.poly([[17, 8], [46, 8], [46, 58], [17, 58]], T.m); box(h, 17, 8, 20, 58, T.l); box(h, 42, 8, 46, 58, T.d); for (const [x, y, X, Y] of [[22, 12, 30, 27], [33, 12, 41, 27], [22, 38, 30, 54], [33, 38, 41, 54]]) { box(h, x, y, X, Y, T.d); h.line([[x, Y - .5], [X - .5, Y - .5], [X - .5, y]], T.l); } });
  lay(g, [B, P.paper], h => { box(h, 25, 31, 38, 35, B.m); box(h, 25, 31, 38, 32, B.l); h.poly([[28, 33], [36, 32], [37, 38], [29, 39]], P.paper.l); h.line([[29, 34], [33, 36], [36, 33]], P.paper.d); });
  lay(g, [B], h => { h.ell(43.5, 34, 2, 2, B.m); h.px(42.5, 33, B.h); h.ell(31.5, 17, 2.6, 3, B.m); h.ell(31.5, 18, 1.2, 1.2, B.x); });
  lay(g, [S], h => { h.poly([[8, 58], [56, 58], [59, 61.6], [5, 61.6]], S.m); h.poly([[8, 58], [30, 58], [27, 60], [6, 61]], S.l); }); });

/* ---------- out of the giant's pockets ---------- */
/* one of his buttons, laid on a stump. It has a teacup on it, for size */
D('giant_button', g => { const N = pal('#c9905e', '#a26a42', '#7b4c31', '#553426', '#2a1a16'), W = P.oak, C = P.white, R = P.rope;
  lay(g, [W], h => { h.poly(cv([[20, 42, 1], [44, 42, 1], [45, 54], [50, 61, 1], [14, 61, 1], [19, 54]]), W.m); h.poly(cv([[20, 42, 1], [27, 42, 1], [25, 54], [22, 61, 1], [14, 61, 1], [19, 54]]), W.l, W); h.line([[33, 47], [34, 59]], W.d); h.line([[39, 46], [41, 58]], W.d); });
  lay(g, [N], h => { h.ell(32, 40, 29, 9, N.d); h.ell(32, 37, 29, 9, N.m); h.poly(cv([[4, 37], [12, 31], [30, 28], [42, 29], [24, 32], [10, 37]]), N.l, N); h.ell(32, 37, 21, 5.6, N.d); h.ell(32, 37.6, 20.4, 5.2, N.m); for (const [x, y] of [[26, 35], [38, 35], [25, 39], [39, 39]]) h.ell(x, y, 2.6, 1.3, N.x); });
  g.line([[26, 35], [39, 39]], R.l); g.line([[26, 36], [39, 40]], R.m); g.line([[38, 35], [40, 28], [44, 24]], R.l);
  lay(g, [C, P.blue], h => { h.ell(12, 34, 6, 1.8, C.d); h.poly(cv([[7, 26, 1], [17, 26, 1], [16, 31], [13, 34], [10, 33], [8, 31]]), C.m); h.poly([[7, 26], [11, 26], [11, 33], [9, 31]], C.h); h.line([[8, 28], [16, 28]], P.blue.m); h.line([[17, 28], [19, 29], [16, 31]], C.d); h.ell(12, 26, 5, 1.2, P.wood.m); }); });

/* his spoon. It was a shovel, and the handle still has the farmer's knot on it */
D('giant_spoon', g => { const S = P.steel, W = P.maple, R = P.red;
  lay(g, [W], h => { h.poly(cv([[37, 3], [43, 2], [45, 6], [38, 32], [32, 36, 1], [28, 33, 1]]), W.m); h.line(op([[39, 4], [35, 20], [30, 33]]), W.l); h.line(op([[43, 6], [39, 22], [33, 35]]), W.d); });
  lay(g, [S], h => { h.poly(cv([[21, 34], [31, 30], [40, 35], [43, 45], [38, 57], [27, 61], [16, 55], [14, 43]]), S.m); h.poly(cv([[18, 40], [27, 33], [36, 37], [38, 46], [34, 54], [26, 57], [19, 51]]), S.d, S); h.poly(cv([[15, 44], [21, 35], [30, 31], [22, 38], [18, 47], [20, 55]]), S.l, S); h.poly(cv([[27, 55], [35, 52], [37, 45], [36, 54], [30, 58]]), S.l, S); h.line([[24, 40], [21, 46]], S.m); });
  lay(g, [R], h => { h.poly([[33, 19], [43, 20], [42, 25], [32, 24]], R.m); h.poly([[33, 19], [37, 19], [36, 24], [32, 24]], R.l); h.poly([[42, 21], [49, 19], [51, 23], [44, 24]], R.m); h.poly([[42, 23], [48, 27], [47, 31], [41, 25]], R.d); });
  g.dots([[24, 49], [28, 46], [31, 49], [27, 51]], P.green.m); g.dots([[29, 50], [25, 45]], P.orange.m); });

/* one sock, darned twice by somebody who had to stand on a ladder. The cat has moved in */
D('giant_sock', g => { const S = pal('#f3e3c0', '#d9bf90', '#b0915f', '#7b6343', '#382b20'), R = P.red, B = P.blue, K = pal('#8b8794', '#5d5a68', '#403e4b', '#2b2a35', '#16151c');
  lay(g, [K], h => { h.poly([[17, 13], [19, 3], [24, 9], [31, 9], [36, 3], [38, 13], [36, 20], [19, 20]], K.m); h.poly([[17, 13], [19, 3], [23, 9], [22, 18]], K.l, K); });
  g.dots([[23, 13], [24, 13], [31, 13], [32, 13]], P.yellow.l); g.dots([[24, 14], [32, 14]], K.x); g.dots([[27, 16], [28, 16]], '#d98f92'); g.line([[17, 16], [11, 15]], K.l); g.line([[38, 16], [44, 15]], K.l);
  lay(g, [S, R, B], h => { h.poly(cv([[11, 17, 1], [28, 19], [44, 17, 1], [44, 34], [47, 43], [59, 48], [62, 56], [57, 61, 1], [24, 61, 1], [14, 58], [10, 48], [12, 34]]), S.m); h.poly(cv([[11, 18, 1], [21, 20], [20, 36], [19, 50], [25, 60, 1], [15, 58], [10, 48], [12, 34]]), S.l, S); h.poly(cv([[40, 22], [44, 18, 1], [44, 34], [47, 43], [40, 42]]), S.d, S);
    h.poly(cv([[11, 17, 1], [28, 19], [44, 17, 1], [44, 25, 1], [28, 27], [11, 25, 1]]), R.m); h.poly(cv([[11, 17, 1], [20, 18], [20, 26], [11, 25, 1]]), R.l, R); for (const x of [16, 22, 28, 34, 40]) h.line([[x, 19], [x, 26]], R.d, R);
    h.poly(cv([[50, 45, 1], [59, 48], [62, 56], [57, 61, 1], [48, 61, 1], [51, 53]]), R.m); h.poly([[24, 37], [35, 36], [36, 46], [25, 47]], B.m); h.poly([[24, 37], [29, 37], [29, 42], [24, 42]], B.l); for (const [a, b] of [[[23, 39], [26, 39]], [[34, 40], [38, 40]], [[28, 35], [28, 38]], [[31, 45], [31, 49]]]) h.line([a, b], S.x);
    h.line([[17, 57], [30, 58], [46, 57]], S.d, S); }); });

/* ---------- the eel ---------- */
/* a withy eel in the trap it came up in: osier hoops, and most of it already on the way out */
const E = pal('#f0e6b2', '#a8a866', '#6b7444', '#46502f', '#20261b');
item('raw_withyeel', () => { const g = new G(), W = pal('#e6c284', '#c29656', '#966c3c', '#68492d', '#33231a');
  lay(g, [W], h => { h.poly(cv([[3, 31, 1], [17, 23], [31, 22, 1], [32, 44, 1], [17, 44], [4, 38, 1]]), W.d); for (const y of [25, 28.5, 32, 35.5, 39, 42]) h.line(op([[4, 31 + (y - 25) * .4], [17, y - 1], [31, y]]), W.l); for (const x of [10, 17, 24]) h.line(op([[x, 27 - (x - 10) * .2], [x + 1.6, 34], [x, 42 + (x - 10) * .1]]), W.m); h.ell(31.5, 33, 4, 11.4, W.m); h.ell(32, 33, 2.4, 9.4, W.x); });
  lay(g, [E], h => { const L = op([[32, 34], [41, 37], [50, 33], [54, 23], [47, 14], [37, 12], [29, 9]]); for (let i = 0; i < L.length; i++) h.ell(L[i][0], L[i][1], i < 6 ? 4 : 4.6, i < 6 ? 4 : 4.6, E.m); for (let i = 0; i < L.length - 6; i++) h.ell(L[i][0] + (L[i][0] > 48 ? 2.4 : .6), L[i][1] + (i < 16 ? 2.6 : i < 30 ? .8 : -2), 1.6, 1.6, E.d, E); for (let i = 3; i < L.length - 4; i++) h.ell(L[i][0] - (L[i][0] > 48 ? 2.6 : 0), L[i][1] - (i < 14 ? 2.6 : i < 30 ? 0 : -2.8), 1.2, 1.2, E.l, E);
    h.poly(cv([[34, 5], [27, 4], [18, 7], [15, 10, 1], [20, 14], [29, 16], [36, 16]]), E.m); h.poly(cv([[15, 10, 1], [22, 11], [31, 12], [35, 15], [28, 16], [20, 14]]), E.h, E); h.line([[16, 10], [23, 11]], E.x); h.poly(cv([[44, 8], [54, 11], [60, 21], [59, 28], [56, 20], [50, 13]]), E.d); h.line(op([[47, 10], [55, 15], [58, 23]]), E.l, E); });
  g.ell(24, 7.5, 2, 2, '#f6d56a'); g.dots([[23, 7]], '#16151c'); g.dots([[42, 45], [46, 48], [40, 50], [51, 43]], '#8fc3cf'); return g; });
/* the pie: a lid that didn't quite meet, and a tail coming out for some air */
item('eel_pie', () => { const g = new G(), T = P.blue, B = pal('#fbe3a4', '#eebb68', '#cc8840', '#935a2e', '#47291c');
  lay(g, [T, P.white], h => { h.poly(cv([[5, 38, 1], [59, 38, 1], [56, 51], [45, 58], [19, 58], [8, 51]]), T.m); h.poly(cv([[5, 38, 1], [18, 39], [20, 57], [9, 52]]), T.l, T); h.poly(cv([[48, 40], [59, 38, 1], [55, 52], [44, 58]]), T.d, T); h.line(op([[7, 46], [20, 50], [44, 50], [57, 46]]), P.white.m); });
  lay(g, [B], h => { h.poly(cv([[2, 38], [7, 29], [19, 22], [33, 19], [47, 22], [57, 29], [62, 38], [52, 44], [32, 46], [12, 44]]), B.m); h.poly(cv([[6, 35], [14, 27], [30, 21], [40, 22], [28, 28], [16, 36]]), B.l, B); h.poly(cv([[14, 29], [24, 24], [33, 22], [25, 27], [17, 31]]), B.h, B); h.poly(cv([[50, 25], [58, 32], [61, 38], [50, 43], [40, 45], [51, 37]]), B.d, B); for (const [x, y] of [[6, 39], [13, 42], [21, 44], [30, 45], [39, 45], [48, 43], [56, 40]]) { h.ell(x, y, 3.6, 2.4, B.l); h.line([[x + 3, y - 1], [x + 2, y + 2]], B.d); } });
  lay(g, [B, E], h => { h.ell(38, 30, 7, 3.4, B.x); });
  lay(g, [E], h => { const L = op([[37, 31], [38, 21], [44, 14], [52, 13], [56, 7]]); L.forEach(([x, y], i) => { const r = 4.2 - i / L.length * 3; h.ell(x, y, r, r, E.m); }); L.forEach(([x, y], i) => { const r = 1.8 - i / L.length * 1.2; h.ell(x - 1.4, y - .8, r, r, E.l, E); }); h.poly(cv([[43, 10], [50, 9], [57, 3, 1], [59, 8], [54, 15], [51, 12]]), E.d); });
  for (const [x, y] of [[21, 16], [29, 12]]) g.line(op([[x, y], [x - 2, y - 4], [x + 1, y - 8]]), '#d9d5cc'); g.line([[18, 33], [23, 31]], B.d); g.line([[24, 37], [29, 35]], B.d); return g; });
/* it was wearing a brass collar with a name on it. You can't read the name */
item('rare_fish_withyeel', () => { const g = new G(), Y = P.gold, C = pal('#fffbe6', '#e4dfc6', '#b9b498', '#837f6b', '#3b3930');
  lay(g, [C], h => { const L = op([[13, 19], [21, 13], [33, 13], [42, 21], [40, 33], [28, 38], [18, 44], [22, 54], [37, 55], [51, 49], [59, 38]]); L.forEach(([x, y], i) => { const r = i > 56 ? 6 - (i - 56) * .17 : 6; h.ell(x, y, Math.max(1.4, r), Math.max(1.4, r), C.m); }); L.forEach(([x, y], i) => h.ell(x - 1.4, y - 2, Math.max(.8, 2.8 - i * .025), Math.max(.8, 2.8 - i * .025), C.l, C)); L.slice(20).forEach(([x, y]) => h.ell(x + 1.4, y + 3.4, 1.6, 1.4, C.d, C));
    h.poly(cv([[25, 9], [15, 9], [6, 16], [3, 23, 1], [9, 27], [19, 25], [27, 21]]), C.m); h.poly(cv([[23, 10], [15, 10], [8, 16], [14, 16], [22, 13]]), C.l, C); h.line(op([[3, 23], [10, 23], [16, 21]]), C.x); });
  g.ell(14, 16, 2.6, 2.6, '#e58f9a'); g.dots([[13, 15], [14, 15], [13, 16]], '#3a1c24');
  lay(g, [Y], h => { h.poly(cv([[25, 6], [30, 5], [33, 12], [32, 20], [27, 22], [28, 13]]), Y.m); h.line(op([[27, 7], [30, 13], [29, 20]]), Y.h); h.ell(33, 25, 5, 5, Y.m); h.ell(32.4, 24.4, 3.4, 3.4, Y.l); h.line([[30, 24], [32, 23], [33, 25], [35, 24]], Y.d); h.line([[31, 26], [34, 27]], Y.d); }); return g; });
})();
