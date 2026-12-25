/* Idlewick pixel art: the herd, by hand (docs/hand-art.md; js/herd.js is where it goes). Six deer on their way somewhere,
   small enough for the map: the old stag with half an antler gone, hinds, and a calf that's stopped to look at something.
   A.HERD.herd() is the picture for the map; the big one, for the page, has them on a rise with the same faces. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pal, pic } = H;
const C = pal('#f0c893', '#cf9660', '#a36b42', '#714530', '#33201b'), O = pal('#d9a878', '#b27c50', '#875839', '#5d3a2b', '#2a1a17'), AN = '#e9d9ae', CR = '#f6ead0';
/* one deer facing right, its feet on `foot`: s its size, up whether its head's up, a antlers (1 whole, 2 one broken) */
const deer = (g, x, foot, s, { up = 1, a = 0, c = C, step = 0 } = {}) => { const p = L => L.map(([u, v]) => [x + u * s, foot + v * s]);
  g.poly(p([[2.2, -6], [3, -6], [2.6 + step, 0], [1.9 + step, 0]]), c.d); g.poly(p([[8.6, -6], [9.4, -6], [9.4 - step, 0], [8.7 - step, 0]]), c.d);
  g.poly(p([[.4, -10], [2, -11.4], [8.6, -11], [10.4, -10.4], [10.6, -7.2], [8.6, -5.4], [3, -5.6], [.6, -6.8]]), c.m); g.poly(p([[.8, -10.4], [2, -11.4], [8.6, -11], [10, -10.4], [6, -9.2], [1.4, -9]]), c.l); g.poly(p([[2.6, -6.4], [8.4, -6.2], [8.4, -5.4], [3, -5.6]]), CR);
  g.poly(p([[.2, -10.4], [1.4, -11], [1.2, -8.4], [.2, -8.6]]), CR); g.poly(p([[1.2, -7], [2.6, -6.6], [2 - step, 0], [1.2 - step, 0], [.9, -4]]), c.m); g.poly(p([[9, -7], [10.4, -7.4], [10.2 + step, 0], [9.4 + step, 0]]), c.m);
  const n = up ? [[8.8, -10.8], [11, -15.4], [13, -15], [11.6, -9.4], [10.2, -8]] : [[8.8, -10.8], [12.4, -9.4], [14.6, -4.6], [12.8, -3.8], [10, -7.4]]; g.poly(p(n), c.l); g.poly(p(up ? [[11.6, -9.4], [13, -15], [12.2, -15], [10.4, -9], [10.2, -8]] : [[10, -7.4], [12.8, -3.8], [13.6, -4.2], [11, -8.4]]), c.m);
  const h = up ? [11.6, -16] : [13.6, -4]; g.poly(p([[h[0] - 1.4, h[1] - .6], [h[0] + .8, h[1] - 1.4], [h[0] + 3.6, h[1] + .6], [h[0] + 3.2, h[1] + 1.7], [h[0], h[1] + 1.8]]), c.l); g.poly(p([[h[0] - 1.2, h[1] - .8], [h[0] - 3.2, h[1] - 1.6], [h[0] - 1, h[1] + .4]]), c.m); g.dots(p([[h[0] + 1.1, h[1] - .1]]), c.x); g.dots(p([[h[0] + 3.4, h[1] + .9]]), c.x);
  if (a) { const y = h[1] - 1, X = h[0]; g.line(p([[X - .2, y], [X - 1.6, y - 3.4], [X - .8, y - 6.4]]), AN); g.line(p([[X - 1.5, y - 2.8], [X - 3.4, y - 4.6]]), AN); g.line(p([[X - 1.3, y - 4.4], [X + .8, y - 5]]), AN); g.line(p([[X + .4, y], [X + 1.8, y - 2.6]]), AN); if (a === 1) { g.line(p([[X + 1.8, y - 2.6], [X + 2.8, y - 6]]), AN); g.line(p([[X + 2, y - 3.6], [X + 4.2, y - 4.6]]), AN); } } };
const ALL = [[3, 28, .92, { c: O }], [16, 24, .86, { up: 0, c: O }], [30, 26, .95, { step: .5 }], [47, 29, 1.12, { a: 2, step: .6 }], [11, 35, 1, { step: .4 }], [28, 35, .66, { up: 1 }], [37, 36, 1, { up: 0, c: O }]],
  /* the map's own pixels are bigger, so four of them stand for the lot */ FOUR = [[2, 21, .92, { c: O }], [26, 23, 1.05, { a: 2, step: .6 }], [16, 28, .62, {}], [3, 30, .9, { up: 0, step: .4 }]];
const few = (list, w, h, k) => { const g = new G(Math.round(w * k), Math.round(h * k)); for (const [x, f, s, o] of list) { const t = new G(g.w, g.h); deer(t, x * k, f * k, s * k, o); t.outline(rim([[C], [O], [pal(CR, CR, CR, CR, C.x)], [pal(AN, AN, AN, AN, '#5c4633')]], C.x)); for (let i = 0; i < t.d.length; i++) if (t.d[i]) g.d[i] = t.d[i]; } return g; };
const map = () => few(FOUR, 46, 32, 1), big = () => few(ALL, 70, 38, 3.4);
pic('herd:map', map); pic('herd:big', big);
const ST = () => Q.standing;
A.HERD = { herd: () => ST().pic('card:herd', map), big: () => ST().pic('card:herd:big', big) };
})();
