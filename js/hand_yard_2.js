/* Idlewick pixel art: what the farm's bench makes of the bigger crops, and what gets baked with it (docs/hand-art.md):
   butter, moonmelon syrup, starfruit wine, shortbread, syrup sponge and starfruit trifle. js/farm_processing_data.js. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, item, pal, loc } = H;
const q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const L = (g, a, c, on) => { for (const l of a) g.line(l, c, on); };
const form = (g, C, m, ls = [], ds = [], hs = []) => { g.poly(m, C.m); for (const l of ls) g.poly(l, C.l, C); for (const d of ds) g.poly(d, C.d, C); for (const h of hs) g.poly(h, C.h, C); };
const oval = (x, y, a, b, deg = 0) => { const t = deg * Math.PI / 180, o = []; for (let i = 0; i < 18; i++) { const s = i * Math.PI / 9, u = Math.cos(s) * a, v = Math.sin(s) * b; o.push([x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)]); } return o; };
const out = (g, ...c) => g.outline(rim(c.map(p => [p]), c[0].x));
const BUT = pal('#fdf3bd', '#f5dc82', '#e0b551', '#a87c33', '#5a3f1f'), BR = pal('#f3d28d', '#dfac5e', '#bf8341', '#8f5930', '#4c2c1c'), PL = pal('#fdf8ea', '#f1e8d6', '#d6c8b2', '#a3937f', '#5b4d42'), GL = pal('#f2faf4', '#c4dcd8', '#93b6b6', '#62878c', '#2c434a');
const SYR = pal('#dfe9ff', '#a9c0ee', '#7590cb', '#4c6399', '#232f54'), WIN = pal('#fff3b4', '#f2d466', '#d3a43a', '#94692a', '#46301b'), CRM = pal('#fffef6', '#f7efdf', '#ddcfbd', '#ac9c8d', '#5a4a44');

/* butter: a pat on a board with a cow's hoofprint pressed in it, and somebody has already had the corner */
item('butter', () => { const g = new G(64, 64), W = P.wood;
  g.poly(q(2,45, 14,36, 52,35, 62,44, 60,51, 48,59, 14,59, 3,52), W.m); g.poly(q(2,45, 14,36, 52,35, 62,44, 48,52, 14,52), W.l); g.poly(q(48,52, 62,44, 60,51, 48,59), W.d); L(g, [q(10,46, 24,45, 38,47), q(30,50, 45,49), q(17,40, 28,40)], W.m, W); L(g, [q(6,53, 14,56, 40,56)], W.d, W);
  form(g, BUT, q(10,28, 22,18, 52,17, 55,24, 54,40, 43,48, 11,46), [q(10,28, 22,18, 52,17, 44,28)], [q(44,28, 52,17, 55,24, 54,40, 43,48)], [q(14,27, 23,20, 38,19, 29,27)]);
  g.poly(q(10,28, 19,28, 20,34, 17,39, 11,40), W.l); g.poly(q(10,40, 11,28, 15,32, 19,33, 18,38, 12,46), BUT.d); g.poly(q(15,32, 19,28, 20,34, 17,40), BUT.m); 
  g.poly(oval(33, 23.4, 3.2, 2.2, -16), BUT.d, BUT); g.poly(oval(38.6, 22.8, 3, 2.2, 16), BUT.d, BUT); L(g, [q(35.6,20.6, 36,26)], BUT.l, BUT); L(g, [q(22,33, 42,34), q(21,38, 30,39), q(24,43, 40,44)], BUT.l, BUT); g.dots(q(12,43, 16,43, 49,33, 48,40), BUT.x);
  /* the knife, with the corner on it */
  const f = loc(20, 56, -14); g.poly(f([[0, -2.4], [17, -2.2], [17, 2], [0, 2.4]]), P.bone.m); g.poly(f([[0, -2.4], [17, -2.2], [17, -.4], [0, -.4]]), P.bone.l); g.poly(f([[17, -2.4], [38, -2.8], [42, 0], [38, 2.6], [17, 2]]), P.iron.l); g.poly(f([[17, .2], [40, .2], [38, 2.6], [17, 2]]), P.iron.m); g.poly(f([[29, -5], [36, -5.4], [38, -1], [30, -.4]]), BUT.l); g.poly(f([[34, -5.2], [36, -5.4], [38, -1], [35, -.8]]), BUT.m); return out(g, BUT, W, P.bone, P.iron); });

/* moonmelon syrup: a squat jug with a run down the lip, and half the melon it came from */
item('moonmelon_syrup', () => { const g = new G(64, 64), S = pal('#d9d3c7', '#b3aa9d', '#887f78', '#5f5859', '#2f2a30'), R = pal('#c3dcb0', '#93b487', '#688a69', '#486552', '#22332e'), SD = '#2b2f4a';
  /* the melon behind */
  g.poly(q(36,34, 41,26, 50,23, 59,27, 63,36, 62,47, 56,56, 46,58, 38,53), R.m); g.poly(q(39,35, 43,28, 50,26, 57,30, 60,37, 59,46, 54,53, 46,55, 40,50), SYR.h); g.poly(q(42,36, 46,31, 52,31, 56,36, 56,44, 51,50, 45,49), SYR.l); g.poly(q(46,38, 50,35, 53,40, 50,45, 46,44), SYR.m); for (const [x, y] of [[46, 35], [52, 34], [54, 41], [52, 47], [46, 47], [48, 40], [50, 42]]) g.dots([[x, y], [x, y + 1]], SD); g.poly(q(59,28, 63,36, 62,47, 56,56, 59,46, 60,37), R.d);
  /* the handle, thumbed smooth */
  g.poly(q(32,19, 41,17, 48,21, 49,30, 45,39, 40,42, 38,37, 42,34, 44,28, 43,24, 39,23, 33,25), S.x); g.poly(q(32,20, 41,18, 47,22, 48,30, 44,38, 41,40, 39,38, 43,34, 45,28, 44,23, 39,22, 33,24), S.m); L(g, [q(35,21, 41,19, 46,22, 46,29)], S.l);
  form(g, S, q(9,27, 13,17, 32,17, 38,27, 43,38, 41,52, 34,61, 12,61, 4,52, 2,38), [q(9,27, 13,17, 19,17, 16,29, 12,42, 14,60, 12,61, 4,52, 2,38)], [q(32,17, 38,27, 43,38, 41,52, 34,61, 27,61, 34,50, 35,38, 31,27)]);
  g.poly(q(5,40, 9,35, 16,36, 12,42, 13,48, 6,48), S.h, S); g.poly(oval(23, 14, 13, 5), S.d); g.poly(oval(23, 13, 13, 4.6), S.l); g.poly(oval(23.4, 13.4, 10.4, 3.2), SYR.d); g.poly(oval(22, 12.8, 7.4, 1.9), SYR.m); g.poly(q(11,9, 2,7, 2,13, 7,19, 13,20), S.l); g.poly(q(2,7, 11,9, 12,11, 3,10), S.h);
  /* the run down its side, and the drip that's got away */
  g.poly(q(3,9, 11,10, 13,17, 11,26, 11,34, 10,42, 7,43, 6,36, 6,27, 7,19), SYR.m); g.poly(q(4,10, 7,12, 8,19, 7,27, 8,36, 8,42, 7,43, 6,36, 6,27, 7,19), SYR.l); g.poly(oval(8.6, 58.6, 5.4, 2.4), SYR.m); g.poly(oval(7.4, 58, 3, 1.2), SYR.h);
  g.poly(q(19,39, 31,39, 32,50, 18,50), P.paper.l); g.poly(q(28,39, 31,39, 32,50, 29,50), P.paper.m); g.poly(oval(24.6, 44.6, 4, 3.4), R.m); g.poly(oval(24.6, 44.6, 2.4, 2), SYR.l); g.dots(q(24,44, 26,45), SD); return out(g, S, SYR, R, P.paper); });

/* starfruit wine: green glass, a cork that has been out before, and a slice on the shoulder where a label would go */
item('starfruit_wine', () => { const g = new G(64, 64), B = pal('#b9cf9a', '#7ea06a', '#54784f', '#36543d', '#16271f'), K = P.wood;
  form(g, B, q(19,20, 20,6, 30,6, 31,20, 39,28, 40,57, 36,62, 14,62, 10,57, 11,28), [q(19,20, 20,6, 23,6, 23,21, 16,29, 16,61, 14,62, 10,57, 11,28)], [q(30,6, 31,20, 39,28, 40,57, 36,62, 31,62, 34,56, 33,30, 27,22, 27,6)]);
  g.poly(q(12,33, 38,33, 39,57, 35,61, 14,61, 11,57), WIN.d, B); g.poly(q(12,33, 17,33, 17,61, 14,61, 11,57), WIN.m); g.poly(q(17,33, 31,33, 32,57, 28,61, 17,61), WIN.m); g.poly(q(18,34, 22,34, 22,58, 18,60), WIN.l); L(g, [q(12,33, 38,33)], WIN.h); L(g, [q(14,29, 14,24, 18,20)], B.h, B);
  g.poly(q(18,8, 32,8, 32,12, 18,12), B.l); g.poly(q(27,8, 32,8, 32,12, 27,12), B.m); g.poly(q(20,1, 29,0, 30,7, 20,7), K.l); g.poly(q(26,0, 29,0, 30,7, 26,7), K.m); g.dots(q(22,3, 24,5, 23,2), K.d);
  const star = (x, y, r, deg, a, b) => { const p = []; for (let i = 0; i < 10; i++) { const s = (i * 36 + deg) * Math.PI / 180, k = i % 2 ? r * .52 : r; p.push([x + Math.cos(s) * k, y + Math.sin(s) * k]); } g.poly(p, a); const c = p.map(([u, v]) => [x + (u - x) * .72, y + (v - y) * .72]); g.poly(c, b); };
  star(25, 46, 10, -84, WIN.d, WIN.h); star(25, 46, 5, -84, WIN.l, WIN.h); g.dots(q(25,42, 28,45, 27,49, 23,49, 21,45), WIN.x);
  /* the glass somebody poured to check */
  g.poly(q(43,34, 60,34, 59,44, 54,50, 49,50, 44,44), GL.l); g.poly(q(44,39, 59,39, 58,44, 54,49, 49,49, 45,44), WIN.l); g.poly(q(54,39, 59,39, 58,44, 54,49, 51,49), WIN.m); g.line(q(44,39, 59,39), WIN.h); g.poly(q(50,50, 53,50, 53,58, 50,58), GL.m); g.poly(oval(51.6, 59.6, 7.6, 2.2), GL.l); g.poly(oval(53, 60.2, 5, 1.4), GL.m); g.line(q(45,35, 45,42), GL.h); return out(g, B, WIN, GL, K); });

/* shortbread: fingers stacked crooked, pricked with a fork, sugar everywhere */
item('shortbread', () => { const g = new G(64, 64), S = pal('#fff0c4', '#f2d592', '#d6ab61', '#a07440', '#54371f');
  g.poly(oval(32, 53, 30, 9), PL.d); g.poly(oval(32, 51, 30, 9), PL.l); g.poly(oval(32, 51.4, 24, 6), PL.h); L(g, [q(8,55, 20,59, 40,59)], PL.m, PL); g.poly(oval(14, 50, 2, 1), P.blue.l); g.poly(oval(50, 51, 2, 1), P.blue.l);
  const bar = (x, y, deg, l, bite) => { const f = loc(x, y, deg), h = 8, t = 6; g.poly(f([[-1, -h - 1], [l + 1, -h - 1], [l + 1, t + 1], [-1, t + 1]]), S.x); g.poly(f([[0, -h], [l, -h], [l, 0], [0, 0]]), S.l); g.poly(f([[0, 0], [l, 0], [l, t], [0, t]]), S.d); g.poly(f([[0, 0], [l, 0], [l, 2], [0, 2]]), S.m); g.poly(f([[1, -h], [l - 1, -h], [l - 6, -h + 2.4], [4, -h + 2.4]]), S.h, S);
    for (let u = 5; u < l - 3; u += 6) g.dots(f([[u, -5], [u + 1.4, -2.4]]), S.d); if (bite) { g.poly(f([[l - 6, -h - 2], [l + 3, -h - 2], [l + 3, t + 2], [l - 3, t + 2], [l - 6, 3], [l - 4, 0], [l - 8, -3]]), null); g.line(f([[l - 6, -h], [l - 8, -3], [l - 4, 0], [l - 6, 3], [l - 3, t]]), S.x); } };
  bar(9, 46, 3, 45); bar(13, 34, -9, 42, true); bar(12, 21, 8, 38); g.dots(q(16,14, 22,16, 27,14, 33,17, 39,18, 44,20, 20,29, 30,26, 38,25, 14,39, 24,42, 36,41, 48,43, 56,49, 9,50, 58,52, 52,55, 28,57), PL.h); g.dots(q(55,46, 58,48, 57,45), S.m); return out(g, S, PL); });

/* syrup sponge: turned out of the basin a bit lopsided, with the syrup finding its own way down */
item('syrup_sponge', () => { const g = new G(64, 64);
  g.poly(oval(32, 54, 31, 8.4), PL.d); g.poly(oval(32, 52, 31, 8.4), PL.l); g.poly(oval(32, 52.4, 25, 5.6), PL.h); g.poly(oval(30, 53, 24, 5), SYR.m); g.poly(oval(27, 52.6, 19, 3.4), SYR.l);
  form(g, BR, q(13,50, 16,28, 22,15, 34,11, 45,15, 50,28, 52,50, 42,54, 22,54), [q(13,50, 16,28, 22,15, 29,12, 24,30, 23,54)], [q(45,15, 50,28, 52,50, 42,54, 39,54, 43,40, 42,22)]); g.dots(q(18,42, 20,37, 27,46, 31,41, 36,48, 34,36, 46,44, 45,35, 29,50, 40,42), BR.d); g.dots(q(19,43, 28,47, 32,42, 37,49, 22,33), BR.h);
  /* the syrup */
  g.poly(q(18,25, 21,14, 27,9, 35,8, 44,11, 48,21, 50,30, 49,36, 46,37, 45,30, 42,28, 41,40, 40,45, 37,45, 36,38, 34,29, 30,28, 29,34, 26,35, 24,29, 21,31, 20,39, 17,39), SYR.m); g.poly(q(18,25, 21,14, 27,9, 35,8, 32,14, 25,18, 22,27, 20,31, 19,38, 17,39), SYR.l); g.poly(q(44,11, 48,21, 50,30, 49,36, 47,36, 46,26, 41,17), SYR.d); g.poly(q(24,15, 28,11, 34,10, 31,13, 26,17), SYR.h); L(g, [q(37,30, 38,41)], SYR.l, SYR);
  /* a pale slice of the melon on top, with its pips in */
  const M = pal('#c3dcb0', '#93b487', '#688a69', '#486552', '#22332e'); g.poly(q(25,9, 29,2, 38,0, 45,5, 45,11, 36,8), M.m); g.poly(q(27,9, 30,4, 37,2, 43,6, 43,10, 36,7), SYR.h); g.dots(q(32,5, 35,4, 38,5, 41,7), '#2b2f4a');
  /* the spoon it came with */
  const f = loc(61, 32, 112); g.poly(f([[0, -1.6], [20, -1.4], [20, 1.4], [0, 1.6]]), P.iron.l); g.poly(f([[0, 0], [20, 0], [20, 1.4], [0, 1.6]]), P.iron.m); g.poly(f([[19, -2], [24, -4], [29, -2.6], [30, 0], [29, 2.6], [24, 4], [19, 2]]), P.iron.m); g.poly(f([[21, -1.6], [25, -2.6], [28, -1], [26, 1], [21, 1]]), P.iron.l); return out(g, BR, SYR, PL, M, P.iron); });

/* starfruit trifle: in the good glass bowl, so you can see every layer and whoever's been at it */
item('starfruit_trifle', () => { const g = new G(64, 64), J = pal('#ffd98e', '#f0a84c', '#cb7a34', '#8c4a2a', '#43211a');
  g.poly(q(22,54, 42,54, 45,59, 51,62, 13,62, 19,59), GL.m); g.poly(q(22,54, 30,54, 27,60, 13,62, 19,59), GL.l); g.poly(q(28,49, 36,49, 37,55, 27,55), GL.d);
  const bowl = q(4,18, 60,18, 58,32, 51,43, 41,50, 23,50, 13,43, 6,32); g.poly(bowl, GL.l); 
  g.poly(q(6,24, 58,24, 57,31, 51,34, 40,32, 26,35, 12,33, 7,31), WIN.l, GL); g.poly(q(7,31, 12,33, 26,35, 40,32, 51,34, 57,31, 53,39, 46,43, 30,41, 16,43, 10,38), BR.l, GL); g.poly(q(10,38, 16,43, 30,41, 46,43, 53,39, 50,44, 41,49, 23,49, 13,43), J.m, GL); g.poly(q(10,38, 16,43, 24,42, 26,49, 23,49, 13,43), J.l, GL); g.dots(q(13,36, 20,38, 28,38, 35,37, 43,39, 50,37, 24,37, 40,36), BR.d); L(g, [q(8,22, 9,31, 14,40, 20,46)], GL.h);
  /* cream, piled on without much of a plan */
  g.poly(q(3,19, 6,13, 13,12, 17,7, 25,9, 30,4, 38,6, 43,10, 50,9, 55,14, 61,17, 60,22, 50,24, 40,22, 28,25, 14,22, 5,23), CRM.l); g.poly(q(6,18, 9,14, 15,14, 19,9, 25,11, 22,16, 12,19), CRM.h, CRM); g.poly(q(30,24, 40,22, 50,24, 60,22, 61,17, 54,18, 46,17, 40,20, 31,20), CRM.m, CRM); g.poly(q(44,12, 50,11, 54,15, 49,15), CRM.m, CRM);
  const star = (x, y, r, deg) => { const p = []; for (let i = 0; i < 10; i++) { const s = (i * 36 + deg) * Math.PI / 180, k = i % 2 ? r * .55 : r; p.push([x + Math.cos(s) * k, y + Math.sin(s) * k * .86]); } g.poly(p, WIN.d); g.poly(p.map(([u, v]) => [x + (u - x) * .74, y + (v - y) * .74]), WIN.h); g.poly(p.map(([u, v]) => [x + (u - x) * .34, y + (v - y) * .34]), WIN.l); };
  star(20, 11, 7.6, -80); star(33, 8, 8, -100); star(45, 13, 7, -60); g.dots(q(27,17, 38,18, 12,17, 52,18), P.emerald.m); return out(g, GL, CRM, WIN, J, BR); });
})();
