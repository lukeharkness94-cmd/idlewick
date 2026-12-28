/* Idlewick: out for a ride on Highstairs' sky whale (js/town_events_data.js, D.VOYAGE.whale). The work scene for that one voyage:
   the landing the Pennywhistles built at the top stair, the cloud below it, and the whale alongside with its rope ashore for
   the hero to haul in. The whale is the town's own (js/hand_events_2.js A.EVENT_PICS.whale). */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, SC = A && A.SCENERY, H = A && A.HANDMADE; if (!SC || !H || !H.G || !SC.places.sail) return;
const { q, odd, air, places } = SC, { G, P, rim, pal } = H, sail0 = places.sail, W = P.oak, R = P.rope, C = pal('#ffffff', '#eaf0f5', '#d0dce7', '#aabfd3', '#8aa3bd');
/* a heap of cloud, flat at the bottom, never the same twice */
const heap = (s, x, y, w, n, c, d) => { for (let i = 0; i < 5; i++) { const u = (i + .5) / 5, r = w * (.16 + odd(n + i, 3) * .1); s.ell ? s.ell(x + (u - .5) * w, y - Math.sin(u * Math.PI) * w * .1, r, r * .62, c) : s.poly([...Array(14)].map((_, k) => [x + (u - .5) * w + Math.cos(k / 14 * 6.283) * r, y - Math.sin(u * Math.PI) * w * .1 + Math.sin(k / 14 * 6.283) * r * .62]), c); } s.poly(q(x - w * .55, y + w * .04, x + w * .5, y + w * .03, x + w * .6, y + w * .14, x - w * .62, y + w * .14), d); };
places.sail = (s, L) => { if (!s.o || s.o.island !== 'whale') return sail0(s, L); const K = L.stone, F = L.fence;
  L.sky(s); if (L.far) L.far(s);
  /* the cloud, near and far */
  s.poly(q(-720, 214, -300, 208, 60, 216, 420, 207, 800, 214, 1440, 208, 1440, 300, -720, 300), C.m); for (let i = 0; i < 17; i++) heap(s, -690 + i * 131 + odd(i, 5) * 40, 216 + odd(i, 6) * 10, 120 + odd(i, 7) * 80, i * 7, C.l, C.m);
  if (A.EVENT_PICS && A.EVENT_PICS.whale) s.put(A.EVENT_PICS.whale, 372, 262);
  for (let i = 0; i < 12; i++) heap(s, 380 + i * 96 + odd(i, 8) * 30, 276 + odd(i, 9) * 12, 130 + odd(i, 10) * 70, 90 + i * 5, C.h, C.l); s.poly(q(330, 286, 1440, 284, 1440, 300, 330, 300), C.l);
  /* the landing: the end of the top stair, squared off, with boards over the last of it */
  s.poly(q(-720, 262, 330, 262, 344, 270, 338, 284, 352, 300, -720, 300), K.m); s.poly(q(-720, 262, 330, 262, 344, 270, -720, 271), K.l); s.poly(q(300, 271, 344, 270, 338, 284, 352, 300, 312, 300, 316, 286), K.d);
  for (let i = 0; i < 24; i++) { const x = -710 + i * 44 + odd(i, 12) * 14; s.line(q(x, 272, x + 4, 285), K.d); s.line(q(x + 20, 286, x + 23, 299), K.d); s.line(q(x - 6, 285, x + 30, 285), K.d); if (i % 3 === 0) s.line(q(x + 6, 274, x + 24, 274), K.h); }
  s.thing(196, 270, 196, 14, g => { g.poly(q(1, 3, 190, 3, 194, 10, 3, 10), W.m); g.poly(q(1, 3, 190, 3, 191, 5, 2, 5), W.l); for (let x = 14; x < 190; x += 17) g.line(q(x, 4, x + 2, 9), W.d); g.poly(q(3, 10, 194, 10, 194, 12, 3, 12), W.d); }, W.x);
  /* the post the lantern sits on (js/work_scenes.js LAMP.sail), with the slack of the rope round it */
  s.thing(334, 272, 24, 40, g => { g.poly(q(5, 3, 18, 3, 19, 39, 4, 39), W.m); g.poly(q(5, 3, 9, 3, 9, 39, 4, 39), W.l); g.poly(q(3, 1, 20, 1, 20, 5, 3, 5), W.l); for (const y of [15, 19, 23]) { g.line(q(3, y + 1, 19, y), R.l); g.line(q(3, y + 2, 19, y + 1), R.d); } }, rim([[W], [R]]));
  /* the rail behind, with their washing on it, a bell to ring if there's nobody about, and the parcels */
  s.thing(-60, 263, 210, 62, g => { for (const x of [6, 70, 134, 198]) { g.poly(q(x, 10, x + 5, 10, x + 5, 61, x, 61), F.m); g.poly(q(x, 10, x + 2, 10, x + 2, 61, x, 61), F.l); g.ell(x + 2.5, 8, 3.4, 3, F.l); } g.line(q(6, 20, 36, 26, 70, 20, 104, 27, 134, 20, 168, 26, 198, 20), R.l); g.line(q(6, 40, 70, 41, 134, 40, 198, 41), R.m);
    for (const [x, w, h, c] of [[14, 13, 20, P.red], [31, 16, 15, P.linen], [51, 10, 22, P.yellow], [82, 18, 17, P.teal], [106, 8, 13, P.linen], [116, 8, 13, P.linen], [146, 15, 24, P.purple], [167, 17, 14, P.orange]]) { const y = 25 - Math.abs((x % 64) - 32) * .12; g.poly(q(x, y, x + w, y + 1, x + w - 1, y + h, x + w * .5, y + h - 2, x + 1, y + h), c.m); g.poly(q(x, y, x + w * .4, y, x + w * .4, y + h - 2, x + 1, y + h), c.l); } }, rim([[F], [R], [P.red], [P.linen], [P.yellow], [P.teal], [P.purple], [P.orange]]));
  s.thing(166, 265, 44, 112, g => { g.poly(q(8, 4, 14, 4, 14, 111, 7, 111), F.m); g.poly(q(8, 4, 10, 4, 10, 111, 7, 111), F.l); g.poly(q(8, 10, 38, 8, 38, 12, 8, 14), F.m); g.line(q(14, 26, 27, 13), F.d); g.line(q(33, 12, 33, 18), R.l); g.poly(q(29, 18, 37, 18, 39, 29, 42, 33, 24, 33, 27, 29), P.gold.m); g.poly(q(29, 18, 32, 18, 31, 29, 28, 33, 24, 33, 27, 29), P.gold.l); g.ell(33, 35, 2, 2, P.gold.d); }, rim([[F], [P.gold], [R]]));
  s.thing(-170, 266, 84, 54, g => { g.poly(q(2, 53, 2, 22, 38, 22, 38, 53), W.m); g.poly(q(2, 22, 38, 22, 38, 26, 2, 26), W.l); g.line(q(2, 38, 37, 38), W.d); g.line(q(14, 26, 14, 52), W.d); g.poly(q(40, 53, 41, 32, 72, 32, 74, 53), P.leather.m); g.poly(q(41, 32, 72, 32, 72, 36, 41, 36), P.leather.l); g.line(q(56, 36, 57, 52), R.l); g.poly(q(8, 22, 10, 8, 32, 6, 33, 22), P.paper.m); g.poly(q(8, 22, 10, 8, 18, 7, 18, 22), P.paper.l); g.line(q(9, 15, 32, 14), P.red.m); g.line(q(21, 7, 21, 21), P.red.m); }, rim([[W], [P.leather], [P.paper], [P.red]])); };
})();
