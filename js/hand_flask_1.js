/* Idlewick pixel art, by hand: the blending flask (js/flask.js). One squat pewter bottle in a leather jacket with a neck for
   each brew that's in it, two to start with and a third let in later by somebody who'd not done it before. docs/hand-art.md. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pal, item, loc } = H;
const q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const T = pal('#dfe2dc', '#b4bab9', '#8a9196', '#626974', '#333846'), L = P.leather, C = P.oak, R = P.rope || P.linen;
const lay = (g, ps, f) => { const h = new G(); f(h); return g.lay(h.outline(rim(ps.map(p => [p, p.x]), ps[0].x))); };
/* a neck with its cork; lean is how far the top has gone over */
const neck = (g, x, y, lean, M) => lay(g, [M, C], h => { h.poly(q(x - 3 + lean,y - 11, x + 3 + lean,y - 11, x + 3 + lean * .8,y - 5, x - 3 + lean * .8,y - 5), C.m); h.poly(q(x - 3 + lean,y - 11, x - 1 + lean,y - 11, x - 1 + lean * .8,y - 5, x - 3 + lean * .8,y - 5), C.l); h.dots(q(x + 1 + lean,y - 9, x + lean,y - 7), C.d);
  h.poly(q(x - 5 + lean,y - 6, x + 5 + lean,y - 6, x + 5 + lean,y - 3, x + 4,y + 6, x - 4,y + 6, x - 5 + lean,y - 3), M.m); h.poly(q(x - 5 + lean,y - 6, x - 2 + lean,y - 6, x - 2,y + 6, x - 4,y + 6, x - 5 + lean,y - 3), M.l); h.poly(q(x + 3 + lean,y - 6, x + 5 + lean,y - 6, x + 5 + lean,y - 3, x + 4,y + 6, x + 2,y + 6), M.d); h.line(q(x - 5 + lean,y - 3, x + 5 + lean,y - 3), M.d, M); });
const body = (g, necks) => {
  /* the strap goes round the back */
  lay(g, [L], h => { h.poly(q(8,34, 3,24, 5,12, 13,6, 15,8, 8,14, 7,24, 12,33), L.m); h.poly(q(8,34, 3,24, 5,12, 7,14, 5,24, 10,33), L.l, L); h.poly(q(55,34, 60,26, 59,14, 52,7, 50,9, 56,16, 57,25, 52,33), L.d); });
  necks(g);
  lay(g, [T, L, P.gold], h => { h.poly(q(14,24, 24,21, 42,21, 50,24, 57,33, 58,44, 53,55, 44,60, 20,60, 11,55, 6,44, 7,33), T.m); h.poly(q(14,24, 24,21, 40,21, 30,24, 20,28, 13,36, 8,40, 7,33), T.l, T); h.poly(q(50,24, 57,33, 58,44, 55,50, 53,36, 47,27), T.d, T); h.line(q(17,26, 25,23.5), T.h, T);
    /* the jacket, laced up one side where it shrank */
    h.poly(q(7,36, 20,33, 44,33, 57,36, 58,44, 53,55, 44,60, 20,60, 11,55, 6,44), L.m); h.poly(q(7,36, 20,33, 34,33, 22,38, 14,46, 13,56, 11,55, 6,44), L.l, L); h.poly(q(57,36, 58,44, 53,55, 44,60, 26,60, 40,55, 49,47, 52,35), L.d, L); h.line(q(8,38, 21,35, 44,35, 56,38), L.d, L);
    h.poly(q(40,34, 43,34, 43,60, 40,60), T.d); for (const y of [38, 43, 48, 53]) h.line(q(38,y, 45,y + 3), P.linen.l); for (const y of [38, 43, 48, 53]) h.dots(q(37,y, 46,y + 3), L.x);
    /* the maker's leaf, pressed in with a thumb */ h.poly(q(19,50, 21,43, 27,41, 30,43, 28,49, 23,52), L.d); h.line(q(20,51, 28,43), L.x, L); h.dots(q(8,34, 56,34), P.gold.m); }); return g; };
item('flask_2', () => body(new G(), g => { neck(g, 23, 18, -2, T); neck(g, 41, 18, 2, T); }));
item('flask_3', () => body(new G(), g => { neck(g, 19, 19, -4, T); neck(g, 45, 19, 3, T); neck(g, 32, 17, .5, P.copper); }));
})();
