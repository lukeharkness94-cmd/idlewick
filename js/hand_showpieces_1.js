/* Idlewick pixel art, by hand: what you make to order (js/commissions.js), part 1: the arms and ironwork. Three weathervanes
   for the church at Withy Green, three things for the hooks over Smeltham's armoury door, three crowns for a town that's
   called the Hollow Crown and hasn't got one. docs/hand-art.md says how they are made. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pal, item, loc } = H;
const q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const VERD = pal('#cfe6cf', '#8fbfa6', '#5f9382', '#3f665f', '#20373a'), GILT = P.gold, IRON = P.iron;
const lay = (g, ps, f) => { const h = new G(); f(h); return g.lay(h.outline(rim(ps.map(p => [p, p.x]), ps[0].x))); };

/* the spike they all stand on: a pole, a ball, and two arms with a knob each way instead of letters */
const spike = (g, lean = 0) => lay(g, [IRON, GILT], h => { h.poly(q(30,40, 34,40, 35,61, 29,61), IRON.m); h.poly(q(30,40, 31.6,40, 31,61, 29,61), IRON.l); h.poly(q(12,49, 52,49 + lean, 52,51 + lean, 12,51), IRON.m); h.line(q(12,49, 51,49 + lean), IRON.l);
  h.ell(11, 50, 2.6, 2.6, GILT.m); h.ell(10.4, 49.4, 1.4, 1.4, GILT.h); h.ell(53, 50 + lean, 2.6, 2.6, GILT.m); h.ell(52.4, 49.4 + lean, 1.4, 1.4, GILT.h); h.ell(32, 43, 4, 3.4, GILT.m); h.ell(31, 42, 2, 1.5, GILT.h); h.poly(q(34,42, 36,43, 34,46, 31,46), GILT.d, GILT); });
/* flat plate, cut out with shears: rivets where the stay goes across */
const rivets = (h, l, p) => { h.dots(l, p.x); h.dots(l.map(([x, y]) => [x, y - 1]), p.h); };

/* the cockerel, crowing at nobody; one tail feather has been bent back by hand */
item('own_vane_cock', () => { const g = new G(), V = VERD, R = P.red; spike(g);
  lay(g, [V, R, GILT], h => { h.poly(q(33,41, 28,37, 21,35, 15,29, 11,18, 14,16, 17,20, 16,10, 20,8, 23,15, 24,7, 28,7, 30,18, 33,25, 38,22, 41,14, 43,8, 48,6, 52,9, 53,13, 50,16, 51,23, 48,32, 41,38), V.m);
    h.poly(q(11,18, 14,16, 17,20, 16,10, 20,8, 23,15, 24,7, 28,7, 29,13, 26,14, 27,24, 21,18, 22,28, 15,24), V.l, V); h.poly(q(41,14, 43,8, 48,6, 47,14, 44,24, 38,30, 34,27, 38,22), V.l, V); h.poly(q(33,41, 28,37, 21,35, 26,33, 36,34, 45,28, 51,18, 51,23, 48,32, 41,38), V.d, V);
    h.line(q(17,20, 23,30), V.d, V); h.line(q(23,15, 28,28), V.d, V); h.line(q(36,28, 41,31, 46,25), V.d, V); h.line(q(37,31, 41,34, 45,30), V.x, V);
    h.poly(q(43,8, 42,4, 45,5, 46,2, 48,4, 51,3, 51,7, 48,6), R.m); h.poly(q(50,14, 53,14, 53,19, 50,18), R.m); h.poly(q(52,9, 58,11, 53,13), GILT.m); h.dots(q(48,9, 49,9), V.x); h.dots(q(49,9), V.h);
    rivets(h, q(33,36, 40,33), V); }); return g; });

/* the hare, flat out, both back legs off the ground and one ear that never quite caught up */
item('own_vane_hare', () => { const g = new G(), C = P.copper; spike(g, 1);
  lay(g, [C], h => { h.poly(q(4,35, 9,30, 13,25, 19,21, 28,19, 37,20, 43,18, 45,13, 40,8, 34,5, 36,3, 43,5, 48,10, 50,9, 47,3, 49,1, 53,6, 54,12, 60,17, 59,20, 54,22, 49,25, 52,29, 59,33, 58,35, 51,33, 45,29, 41,31, 43,36, 40,37, 36,31, 26,32, 20,33, 14,37, 7,41, 5,39, 11,34, 11,32, 6,36), C.m);
    h.poly(q(13,25, 19,21, 28,19, 37,20, 43,18, 45,13, 50,13, 49,18, 42,23, 32,23, 22,25, 14,30, 9,32), C.l, C); h.poly(q(34,5, 36,3, 43,5, 48,10, 45,11), C.l, C); h.poly(q(20,33, 26,32, 36,31, 45,29, 49,25, 54,22, 50,21, 42,26, 30,28, 21,29, 14,34), C.d, C); h.poly(q(49,1, 53,6, 54,12, 51,11), C.d, C);
    h.poly(q(4,27, 8,24, 11,27, 8,30), C.h); h.line(q(21,23, 26,26, 25,30), C.d, C); h.line(q(26,26, 20,30), C.x, C); h.line(q(43,21, 45,27), C.d, C); h.dots(q(53,15, 54,15), C.x); h.dots(q(53,14), C.h); h.line(q(57,19, 59,19), C.x, C); rivets(h, q(31,27, 36,26), C); });
  /* the stay from the ball up to its middle */ lay(g, [IRON], h => { h.poly(q(31,31, 34,31, 34,41, 31,41), IRON.m); h.line(q(31,32, 31,40), IRON.l); }); return g; });

/* the pig, with wings, looking as surprised as you would */
item('own_vane_pig', () => { const g = new G(), K = pal('#f0c3a6', '#d2957c', '#a96a5c', '#754446', '#3a2128'), W = P.linen; spike(g, -1);
  lay(g, [K], h => { h.poly(q(20,41, 17,41, 18,35, 13,31, 11,25, 12,19, 17,14, 26,12, 36,12, 42,11, 44,6, 48,10, 53,12, 56,17, 60,18, 60,24, 56,25, 52,30, 47,33, 47,41, 43,41, 41,35, 32,37, 26,35, 24,40), K.m);
    h.poly(q(12,19, 17,14, 26,12, 36,12, 42,11, 47,12, 44,16, 34,16, 24,17, 17,22, 14,28, 11,25), K.l, K); h.poly(q(18,35, 13,31, 17,29, 26,32, 38,32, 47,28, 56,24, 52,30, 47,33, 47,41, 43,41, 41,35, 32,37, 26,35, 24,40, 20,41), K.d, K); h.poly(q(42,11, 44,6, 48,10, 46,14), K.d, K);
    h.poly(q(56,17, 60,18, 60,24, 56,25), K.l, K); h.dots(q(58,20, 58,22), K.x); h.line(q(53,26, 56,27), K.x, K); h.ell(51, 17, 2, 2, W.h); h.dots(q(51,16, 51,17), K.x); h.line(q(49,13, 53,13), K.d, K);
    rivets(h, q(26,30, 36,30), K); });
  lay(g, [K], h => { h.line(q(12,22, 8,21, 6,17, 9,15, 11,18, 7,22, 4,23), K.m); });
  lay(g, [W, GILT], h => { h.poly(q(37,25, 31,24, 26,17, 18,11, 11,3, 18,5, 15,1, 24,4, 23,0, 31,5, 37,12, 40,19), W.m); h.poly(q(18,11, 11,3, 18,5, 15,1, 24,4, 23,0, 31,5, 37,12, 33,13, 26,9), W.h, W); h.line(q(18,6, 28,14, 34,22), W.d, W); h.line(q(24,5, 32,12, 37,20), W.d, W); h.poly(q(37,25, 31,24, 27,18, 34,21, 39,20), W.d, W); }); return g; });

/* a curve through the points, closed; a point marked 1 is a corner */
const cv = (p, n = 6) => { const o = [], L = p.length, at = i => p[(i + L) % L]; for (let i = 0; i < L; i++) { const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } } return o; };
const ST = P.steel, MI = P.mithril, LE = P.leather;

/* the wavy sword: longer than the person who ordered it, and already labelled for the book */
item('wall_flame', () => { const g = new G(), at = loc(4.5, 59.5, -47), R = P.red;
  lay(g, [ST], h => { const mid = [[20, 0], [24, 1], [31, -2.1], [38.6, 2.2], [46, -2.1], [53, 2], [60, -1.7], [67, 1.3], [73, -.5]], wide = [4, 4.7, 4.8, 4.8, 4.6, 4.4, 4, 3.3, 2], L = mid.map(([u, v], i) => [u, v - wide[i]]), Rr = mid.map(([u, v], i) => [u, v + wide[i]]).reverse(), C = mid.map(([u, v]) => [u, v - .2]).reverse();
    h.poly(at(cv([[20, -4, 1], ...L.slice(1), [78.5, .4, 1], ...Rr.slice(0, -1), [20, 4, 1]])), ST.m); h.poly(at(cv([[20, -4, 1], ...L.slice(1), [78.5, .4, 1], ...C.slice(0, -1), [20, 0, 1]])), ST.l, ST);
    /* the shaded belly of each bend, and the light where the near edge swells */
    for (const [a, b, v, w] of [[21, 28, 2.8, 7], [34, 43, 4.4, 8], [48.6, 57, 4.2, 7.4], [63, 70, 2.8, 5.6]]) h.poly(at([[a, w], [a + 1, v], [(a + b) / 2, v - .6], [b, v - 2], [b + 1, w]]), ST.d, ST);
    for (const [a, b, v] of [[27, 34, -6.9], [42, 49, -6.7], [57, 63, -5.7]]) h.poly(at([[a, v], [b, v - .4], [b, v + 2.2], [a + 2, v + 2.6]]), ST.h, ST); });
  /* two little hooks above the guard, then the guard itself */
  lay(g, [MI], h => { h.poly(at([[17, -2], [20, -6], [25.4, -9.4], [24, -4.6], [23, 0], [24, 4.6], [25.4, 9.4], [20, 6], [17, 2]]), MI.m); h.poly(at([[17, -2], [20, -6], [25.4, -9.4], [24, -4.6], [23, 0]]), MI.l); });
  lay(g, [R], h => { h.poly(at([[2, -2.4], [8, -3.1], [16, -2.4], [16, 2.4], [8, 3.1], [2, 2.4]]), R.m); h.poly(at([[2, -2.4], [8, -3.1], [16, -2.4], [16, -.6], [2, -.6]]), R.l); for (const u of [5, 9, 13]) h.line(at([[u - 1, -3], [u + 1, 3]]), R.d, R); });
  lay(g, [MI], h => { h.poly(at(cv([[14, 0], [13, -5], [10.4, -10], [13, -12.4], [16.6, -9.6], [18, -4.6], [18.4, 0], [18, 4.6], [16.6, 9.6], [13, 12.4], [10.4, 10], [13, 5]])), MI.m); h.poly(at([[14, 0], [13, -5], [10.4, -10], [13, -13], [16.6, -9.6], [16.4, -4], [16.4, 0]]), MI.l, MI); h.poly(at([[14, 1], [13, 5], [10.4, 10], [12.4, 11.4], [15, 6], [15.6, 1]]), MI.d, MI); });
  lay(g, [MI], h => { const [x, y] = at([[.6, 0]])[0]; h.ell(x, y, 3.8, 3.8, MI.m); h.poly([[x - 4, y - 1], [x - 1, y - 4], [x + 3, y - 4], [x, y], [x - 2, y + 3]], MI.l, MI); h.poly([[x + 4, y - 1], [x + 4, y + 4], [x - 2, y + 4], [x + 1, y + 1.4]], MI.d, MI); });
g.line([[25, 48], [28, 45], [32, 45], [35, 49]], P.rope.d);
  lay(g, [P.paper], h => { h.poly([[32, 49], [34.6, 46], [38, 47.6], [43, 57], [37, 60.4], [32.4, 53]], P.paper.l); h.poly([[36, 46.6], [38, 47.6], [43, 57], [40.4, 58.6], [36.4, 51]], P.paper.m); h.line([[36, 55], [38, 54]], P.paper.d); h.line([[37, 57], [40, 55]], P.paper.d); h.dots([[35, 49]], P.paper.x); }); return g; });

/* the axe with two heads: the smaller one has had a bite taken out of it by an anvil */
item('wall_axe', () => { const g = new G(), at = loc(25, 60.5, -80), W = P.maple, I = P.iron;
  lay(g, [W], h => { h.poly(at([[0, -2.6], [14, -2.2], [30, -2.8], [56, -2.2], [56, 2.2], [30, 2.6], [14, 2.4], [0, 3]]), W.m); h.poly(at([[0, -2.6], [14, -2.2], [30, -2.8], [56, -2.2], [56, -.4], [14, -.4], [0, -.6]]), W.l); h.line(at([[19, 1], [26, 1.6]]), W.d); });
  lay(g, [LE], h => { h.poly(at([[4, -3.4], [18, -3], [18, 3.2], [4, 3.6]]), LE.m); h.poly(at([[4, -3.4], [18, -3], [18, -1], [4, -1]]), LE.l); for (const u of [6, 10, 14]) h.line(at([[u, -3], [u + 2, 3]]), LE.d, LE); });
  lay(g, [I], h => { h.poly(at([[-1, -3.6], [2.6, -3.6], [2.6, 4], [-1, 4]]), I.m); h.poly(at([[-1, -3.6], [2.6, -3.6], [2.6, -1], [-1, -1]]), I.l); });
  lay(g, [MI, ST], h => { /* the big head, on the left */
    h.poly(at(cv([[43, -3, 1], [45, -11], [52.4, -22, 1], [46, -26.4], [37, -28], [27, -26.4], [18.4, -21, 1], [28, -12], [33, -3, 1]])), MI.m); h.poly(at([[43, -3], [45, -11], [52.4, -22], [44, -20], [39, -11], [39, -3]]), MI.l, MI); h.poly(at([[33, -3], [28, -12], [18.4, -21], [28, -20], [34, -13], [36, -3]]), MI.d, MI);
    h.poly(at(cv([[52.4, -22, 1], [46, -26.4], [37, -28], [27, -26.4], [18.4, -21, 1], [27, -22.4], [36, -23.6], [45, -22.6]])), ST.l, MI); h.poly(at([[34, -23], [34, -29], [24, -28], [18, -21], [27, -22.4]]), ST.m, ST);
    /* the small one, with a longer beard */
    h.poly(at(cv([[43, 3, 1], [44, 10], [49, 19, 1], [43, 22.6], [35, 23.4], [25, 21.4], [16.6, 15.6, 1], [27, 10.6], [33, 3, 1]])), MI.m); h.poly(at([[43, 3], [44, 10], [49, 19], [43, 18], [40, 10], [40, 3]]), MI.l, MI); h.poly(at([[33, 3], [27, 10.6], [16.6, 15.6], [27, 17], [33, 11], [36, 3]]), MI.d, MI);
    h.poly(at(cv([[49, 19, 1], [43, 22.6], [35, 23.4], [25, 21.4], [16.6, 15.6, 1], [26, 17.6], [35, 19.2], [43, 18.6]])), ST.l, MI); h.poly(at([[33, 18], [33, 25], [24, 23], [16, 15.6], [26, 17.6]]), ST.m, ST); h.poly(at([[40, 25], [35.6, 25], [36.4, 20.6], [39, 21]]), null);
    /* the maker's own mark: a kite in a kite */ h.poly(at([[42, -13], [38, -9.6], [35, -13], [38, -16.4]]), MI.x, MI); h.poly(at([[40, -13], [38, -11.4], [37, -13], [38, -14.6]]), MI.l, MI); });
  lay(g, [I], h => { h.poly(at([[31.6, -4], [44.6, -4], [44.6, 4], [31.6, 4]]), I.m); h.poly(at([[31.6, -4], [44.6, -4], [44.6, -1], [31.6, -1]]), I.l); h.poly(at([[31.6, 2], [44.6, 2], [44.6, 4], [31.6, 4]]), I.d); h.dots(at([[34, 0], [42, 0]]), I.x); }); return g; });

/* the ball on a chain; somebody has put a cork on one of the spikes, for the children */
item('wall_flail', () => { const g = new G(), at = loc(7, 60, -74), W = P.dark, I = P.iron, K = P.sand, bx = 43, by = 41;
  lay(g, [W], h => { h.poly(at([[-1, -3.6], [6, -3], [24, -2.6], [40, -3.2], [40, 3], [24, 2.6], [6, 3.4], [-1, 4]]), W.m); h.poly(at([[-1, -3.6], [6, -3], [24, -2.6], [40, -3.2], [40, -1], [-1, -1]]), W.l); h.line(at([[26, 1], [34, 1.6]]), W.d); });
  lay(g, [P.red], h => { h.poly(at([[5, -4], [18, -3.6], [18, 3.6], [5, 4.2]]), P.red.m); h.poly(at([[5, -4], [18, -3.6], [18, -1.4], [5, -1.4]]), P.red.l); for (const u of [7, 11, 15]) h.line(at([[u + 1, -3.6], [u, 4]]), P.red.d, P.red); });
  lay(g, [I], h => { h.poly(at([[37, -4], [46, -3], [49, 0], [46, 3], [37, 4]]), I.m); h.poly(at([[37, -4], [46, -3], [49, 0], [37, -.6]]), I.l); h.dots(at([[40, 1]]), I.x); });
  /* links: one flat on, one edge on, and so round to the ball */
  const ring = (x, y, a, b) => lay(g, [I], h => { h.ell(x, y, a, b, I.l); h.poly([[x, y - b], [x + a, y - b], [x + a, y + b], [x - 1, y + b]], I.m, I); h.ell(x, y, a - 2, b - 2, null); }), bar = (x0, y0, x1, y1) => lay(g, [I], h => { const n = 6; for (let i = 0; i <= n; i++) h.ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1.6, 1.6, I.m); h.line([[x0 - .5, y0 - 1], [x1 - .5, y1 - 1]], I.l); });
  ring(21, 9, 4, 4); bar(25, 7, 30, 5); ring(34, 6, 4.4, 4); bar(38, 8, 41, 12); ring(43, 16, 3.8, 4.4); bar(43, 21, 43, 26);
  const spike = (deg, n = 19, w = 5, dull) => lay(g, [ST], h => { const s = loc(bx, by, deg); h.poly(s([[8, -w], [n, 0], [8, w]]), ST.m); h.poly(s([[8, deg > 60 && deg < 240 ? 0 : -w], [n, 0], [8, deg > 60 && deg < 240 ? w : 0]]), dull ? ST.d : ST.l); });
  spike(-34, 20); spike(-148, 20); spike(10, 19, 5, 1); spike(172, 19); spike(54, 20, 5, 1); spike(96, 20, 5, 1); spike(136, 17);
  lay(g, [K], h => { const s = loc(bx, by, 136); h.poly(s([[14, -3], [22, -4], [22, 4], [14, 3]]), K.m); h.poly(s([[14, 0], [22, 0], [22, 4], [14, 3]]), K.l); h.dots(s([[18, 1], [20, -2], [16, -1]]), K.d); });
  lay(g, [I], h => { h.ell(bx, by, 12, 12, I.m); h.poly([[bx - 12, by - 1], [bx - 9, by - 8], [bx - 2, by - 12], [bx + 5, by - 11], [bx + 1, by - 6], [bx - 6, by - 2], [bx - 8, by + 4]], I.l, I); h.poly([[bx + 12, by - 4], [bx + 12, by + 6], [bx + 4, by + 12], [bx - 6, by + 12], [bx + 1, by + 7], [bx + 7, by + 2]], I.d, I); h.line([[bx - 10, by + 4], [bx - 3, by + 7], [bx + 5, by + 4]], I.d, I); });
  /* the three that point at you */
  for (const [x, y, tx, ty] of [[bx - 1, by - 5, -1.4, -5], [bx + 5, by + 4, 5, 3], [bx - 5, by + 4, -5, 2.6]]) lay(g, [ST], h => { const r = loc(x, y, Math.atan2(ty, tx) * 180 / Math.PI); h.poly(r([[-2, -3.4], [1, -3.4], [6, 0], [1, 3.4], [-2, 3.4], [-3, 0]]), ST.l); h.poly(r(tx < -2 ? [[-3, 0], [6, 0], [1, -3.4], [-2, -3.4]] : [[-3, 0], [6, 0], [1, 3.4], [-2, 3.4]]), ST.d); });
  return g; });

const GO = P.gold, hoop = (cx, cy, rx, ry, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
/* the plain crown. It has nothing on it but a dent, and it has very nearly gone through the cushion */
item('crown_band', () => { const g = new G(), R = P.red;
  lay(g, [R], h => { h.poly(cv([[1, 27, 1], [12, 25], [32, 22], [52, 25], [63, 28, 1], [59, 41], [62, 58, 1], [49, 57], [32, 61], [15, 58], [2, 60, 1], [5, 43]]), R.m);
    h.poly([[1, 27], [14, 24], [13, 40], [11, 50], [8, 58], [2, 60], [5, 43]], R.l, R); h.poly([[63, 28], [52, 25], [51, 44], [54, 58], [62, 58], [59, 41]], R.d, R); h.poly([[12, 55], [22, 53], [34, 56], [48, 53], [55, 58], [32, 62], [8, 59]], R.d, R);
    h.line([[10, 49], [6, 56]], R.d, R); h.line([[54, 48], [59, 55]], R.x, R); h.line([[19, 55], [16, 58]], R.x, R); h.line([[45, 55], [48, 57]], R.x, R); });
  for (const [x, y] of [[3.4, 27], [60.6, 28], [4, 58], [60, 57]]) lay(g, [GO], h => { h.ell(x, y, 2.6, 2.6, GO.m); h.ell(x - .6, y - .6, 1.4, 1.4, GO.h); });
  /* a hoop you can see through: the far wall, the cushion pushed up in the middle, the near wall */
  lay(g, [GO, R], h => { h.poly([[7, 16], [10, 15], [13, 11], [18, 6.4], [24, 9], [31.4, 4.6], [39, 9], [46, 6.4], [51, 11], [54, 15], [57.4, 16], ...hoop(32, 31, 24, 11, 0, -180)], GO.d); h.poly([[6, 14], [18, 5], [24, 8], [27, 22], [14, 26], [8, 32]], GO.x, GO); h.poly([[39, 9], [46, 6], [58, 15], [56, 30], [46, 24]], GO.m, GO); h.ell(32, 31, 20.6, 10.6, R.m); h.poly([[13, 30], [22, 24], [38, 23], [33, 30], [20, 36]], R.d, R); h.poly([[34, 28], [46, 27], [50, 34], [36, 38]], R.l, R); });
  lay(g, [GO], h => { const top = [[6.6, 15], [9.6, 22.6], [13, 26], [18, 24.4], [24, 29.4], [31, 25], [38, 29.4], [45, 24.8], [50, 26.4], [54.6, 22.6], [57.4, 15]]; h.poly([...top, ...hoop(32, 34, 24, 12.6, 0, 180)], GO.m);
    h.poly([[6, 14], [18, 23], [19, 47], [8, 40]], GO.l, GO); h.poly([[18, 24], [24, 28.6], [25, 48], [19, 47]], GO.h, GO); h.poly([[24, 28], [31, 24.6], [32, 48], [25, 49]], GO.l, GO); h.poly([[45, 24], [58, 14], [57, 38], [44, 47]], GO.d, GO); h.line([[31, 27], [31, 45]], GO.d, GO);
    /* how thick it is, along the top edge */ h.line(top.slice(0, 6), GO.h, GO); h.line(top.slice(5), GO.l, GO);
    h.ell(43, 36.6, 3.8, 3.4, GO.d, GO); h.poly([[38, 37], [39, 33], [43, 32], [47, 33.4], [43, 35], [41, 38]], GO.x, [GO.d]); h.line([[41, 41], [44, 41], [47, 38]], GO.l, GO); }); return g; });

/* the candle crown: five points, five candles, and one of them has gone out */
item('crown_candle', () => { const g = new G(), B = P.runite, W = pal('#fffaea', '#f3e6c6', '#d9c094', '#a98a62', '#5d4530'), F = P.fire;
  const candle = (x, top, bot, w, lean, lit) => { const t = x + lean; lay(g, [W], h => { h.poly([[t - w, top + 1], [t - w + 1.4, top], [t + w - 1, top - .4], [t + w, top + 1], [x + w, bot], [x - w, bot]], W.l); h.poly([[t + w * .3, top], [t + w, top + 1], [x + w, bot], [x + w * .3, bot]], W.m); h.poly([[t - w, top + 1], [t - w + 1.4, top], [t, top], [t - w + 1.6, top + 5], [t - w, top + 7]], W.h, W); });
      g.line([[t, top - 1], [t, top - 2]], P.black.d);
      if (lit) lay(g, [F], h => { const n = lit; h.poly(cv([[t - .4, top - 12 * n, 1], [t + 2, top - 7.6 * n], [t + 3.6, top - 4], [t + 1.6, top - 1], [t - 1.6, top - 1], [t - 3.2, top - 4], [t - 2.4, top - 7 * n]]), F.m); h.poly(cv([[t - .2, top - 8 * n, 1], [t + 1.8, top - 4], [t + .4, top - 1.4], [t - 1.6, top - 3]]), F.h, F); }); };
  /* one point of the crown: wide at the foot, hollow at the sides, a little cup on its tip */
  const point = (x, y, w, c, lean = 0) => lay(g, [GO], h => { const t = x + lean; h.poly(cv([[t - 1.6, y, 1], [t + 1.6, y, 1], [t + 3, 41], [x + w * .6, 46], [x + w, 50, 1], [x + w, 55, 1], [x - w, 55, 1], [x - w, 50, 1], [x - w * .6, 46], [t - 3, 41]]), c[1]); h.poly([[t - 6, y], [t, y], [x - 1, 56], [x - w - 1, 56], [x - w - 1, 48]], c[0], GO); });
  const cup = (x, y, w, c) => lay(g, [GO], h => { h.poly([[x - w, y - 1], [x + w, y - 1], [x + w - 1.6, y + 2.6], [x - w + 1.6, y + 2.6]], c[1]); h.poly([[x - w, y - 1], [x, y - 1], [x - .6, y + 2.6], [x - w + 1.6, y + 2.6]], c[0]); });
  const back = [GO.d, GO.d], near = [GO.l, GO.m], off = [GO.m, GO.d];
  /* the two on the far side */
  point(20, 29, 10, back); point(44, 29, 10, back); candle(20, 15, 28, 2.6, -.8, 1); candle(44, 17, 28, 2.6, 1.4, 0); cup(20, 28, 4.2, off); cup(44, 28, 4.2, off);
  lay(g, [P.stone], h => { h.poly(cv([[45.4, 14], [43.6, 10], [46, 7], [44.4, 2.6, 1], [48.6, 5], [47.4, 9], [47.2, 12]]), P.stone.h); });
  point(8.6, 34, 11, near, -1.6); point(55.4, 34, 11, off, 1.6); point(32, 36, 12.6, near); g.clear(0, 0, 3, 64); g.clear(61, 0, 64, 64);
  lay(g, [B, GO], h => { h.poly([...hoop(32, 48, 28, 5.4, 180, 0), ...hoop(32, 54.6, 27, 6.4, 0, 180)], GO.m); h.poly([[3, 45], [24, 51], [24, 63], [3, 57]], GO.l, GO); h.poly([[44, 50], [62, 44], [62, 58], [44, 62]], GO.d, GO);
    h.poly([...hoop(32, 50.4, 29, 5.6, 180, 0), ...hoop(32, 53.4, 29, 5.8, 0, 180)], B.m, GO); h.poly([[3, 46], [23, 52], [23, 61], [3, 57]], B.l, B); h.poly([[45, 52], [62, 46], [62, 57], [45, 61]], B.d, B); });
  candle(6.8, 23, 33, 3, 0, .95); candle(32, 21, 35, 3.6, -.4, 1); candle(57.2, 26, 33, 2.8, 0, .9); cup(6.8, 34, 4.8, near); cup(57.2, 34, 4.6, off); cup(32, 36, 5.6, near);
  /* what has run down */ lay(g, [W], h => { for (const [x, y0, y1, r] of [[29.6, 29, 42, 1.1], [33.6, 32, 38, 1], [9, 28, 38, 1.1]]) { h.poly([[x - r, y0], [x + r, y0], [x + r, y1], [x - r, y1]], W.l); h.ell(x, y1, r + .8, r + 1.2, W.l); } }); for (let y = 38; y < 58; y++) for (const [x, n] of [[3, 2], [60, 61]]) if (g.at(x, y) && !g.at(n, y)) g.px(x, y, y > 48 && y < 57 ? B.x : GO.x); return g; });

/* the oak-leaf crown, and something has had a bite out of the front leaf, which must have been a surprise to it */
item('crown_oak', () => { const g = new G(), E = P.emerald, T = GO;
  /* an oak leaf, from its stalk up; the two sides never match */
  const leaf = (x, y, deg, n, w, c, bite) => lay(g, [T], h => { const q = loc(x, y, deg), s = p => p.map(([u, v]) => [u * n, v * w]);
    const L = s([[.06, -.14], [.16, -.52], [.27, -.6], [.34, -.32], [.44, -.86], [.57, -.98], [.62, -.46], [.72, -.8], [.84, -.7], [.88, -.32]]), Rr = s([[.92, .3], [.9, .62], [.78, .84], [.7, .44], [.62, .94], [.48, .98], [.41, .38], [.3, .66], [.18, .56], [.08, .16]]);
    h.poly(q(cv([[-2, 0, 1], ...L, [n, 0], ...Rr], 4)), c[1]); h.poly(q(cv([[-2, 0, 1], ...L, [n, 0, 1]], 4)), c[0], T); h.line(q([[0, 0], [n * .86, 0]]), c[2], T); for (const [a, b, v] of [[.2, .44, -.6], [.44, .66, -.5], [.22, .5, .6], [.5, .72, .5]]) h.line(q(s([[a, 0], [b, v]])), c[2], T); if (bite) for (const [a, v, r] of bite) { const [X, Y] = q(s([[a, v]]))[0]; h.ell(X, Y, r, r, null); } });
  const acorn = (x, y, deg, k = 1) => lay(g, [E, T], h => { const q0 = loc(x, y, deg), q = p => q0(p.map(([u, v]) => [u * k, v * k])); h.poly(q(cv([[2, -3.6], [6, -3.6], [9.4, -1.8], [11.6, 0, 1], [9.4, 1.8], [6, 3.6], [2, 3.6]])), E.m); h.poly(q([[2, 0], [9, 0], [8, 3], [2, 4]]), E.l, E); h.poly(q(cv([[-3, -.8], [-1, -4], [3, -4.8], [3.4, 0], [3, 4.8], [-1, 4], [-3, .8]])), T.m); h.poly(q([[-3, .8], [-1, 4], [3, 5], [3, 1], [-2, 0]]), T.l, T); });
  /* the far side of the twig */
  lay(g, [T], h => { h.poly([...hoop(32, 45, 25, 5, 180, 360), ...hoop(32, 50, 25, 5, 0, -180)], T.d); });
  leaf(21, 49, -106, 35, 8, [T.m, T.d, T.x]); leaf(43, 49, -72, 33, 8, [T.m, T.d, T.x]);
  leaf(14, 50, -108, 26, 7.2, [T.h, T.l, T.d]); leaf(50, 50, -72, 25, 7.2, [T.l, T.m, T.d]);
  leaf(32, 53, -91, 49, 10.6, [T.h, T.l, T.m], [[.6, 1, 3]]);
  /* two twigs twisted together make the band */
  lay(g, [T], h => { h.poly([...hoop(32, 46, 26, 7, 180, 0), ...hoop(32, 51, 25.4, 8, 0, 180)], T.m); h.poly([[4, 44], [22, 50], [22, 62], [4, 56]], T.l, T); h.poly([[46, 50], [60, 44], [60, 58], [44, 62]], T.d, T); for (const [x, y] of [[8, 48], [15, 51], [28, 53], [35, 53], [51, 50]]) h.line([[x, y], [x + 4, y + 6]], T.x, T); });
  acorn(23, 49, 100); acorn(43, 50, 74, .92); return g; });
/* your own copy of each stands in the cottage as decor, from the same drawing */
for (const id of ['own_vane_cock', 'own_vane_hare', 'own_vane_pig', 'wall_flame', 'wall_axe', 'wall_flail', 'crown_band', 'crown_candle', 'crown_oak']) H.pic('decor:' + id, H.made.item[id].G);
})();
