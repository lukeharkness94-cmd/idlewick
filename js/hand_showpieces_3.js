/* Idlewick pixel art, by hand: what you make to order (js/commissions.js), part 3: the clothes. Three hats for Granny
   Bramble's scarecrow, three coats for Sorrel's figurehead and three cloaks for the stone monk, each by itself: a hat on
   nothing, a coat on its hanger, a cloak on its peg. js/hand_dress_2.js draws the same nine on the hero.
   docs/hand-art.md says how they are made. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pal, item } = H;
const q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const lay = (g, ps, f) => { const h = new G(); f(h); return g.lay(h.outline(rim(ps.map(p => [p, p.x]), ps[0].x))); };
const BLK = pal('#8d8999', '#615e6d', '#42404e', '#2c2a36', '#15131b'), RUST = P.orange, STRAW = pal('#f8e6a6', '#e2c274', '#bf9850', '#8b683a', '#4e3a26');

/* the stovepipe, with the dent the door put in it, and a straw or two it brought in from the field */
item('stovepipe', () => { const g = new G(), K = BLK;
  lay(g, [K], h => { h.poly(q(3,51, 6,46, 13,44, 24,45, 40,44, 51,43, 59,42, 62,46, 60,52, 53,57, 38,61, 22,61, 9,58), K.m);
    h.poly(q(3,51, 6,46, 13,44, 24,45, 40,44, 38,49, 24,51, 14,55, 9,58), K.l, K); h.poly(q(59,42, 62,46, 60,52, 53,57, 38,61, 22,61, 36,57, 50,53, 57,48), K.d, K); h.line(q(8,48, 13,46, 20,47), K.h, K); });
  /* the straws come out from behind the band */ lay(g, [STRAW], h => { h.line(q(18,42, 12,34, 6,28), STRAW.l); h.line(q(19,42, 13,34, 7,28), STRAW.m); h.line(q(17,43, 9,38, 4,37), STRAW.m); h.dots(q(5,27, 5,25, 8,26, 4,29, 3,36, 3,38), STRAW.l); });
  lay(g, [K, RUST], h => { h.poly(q(15,49, 14,34, 12,20, 13,8, 22,4, 34,3, 43,5, 47,9, 47,14, 42,18, 38,23, 42,28, 46,33, 47,49, 32,52), K.m);
    h.poly(q(15,49, 14,34, 12,20, 13,10, 21,13, 20,24, 22,34, 21,51), K.l, K); h.poly(q(47,12, 42,18, 38,23, 42,28, 46,33, 47,50, 38,52, 39,38, 35,29, 32,22, 37,16), K.d, K);
    /* the dent: its roof in shadow, its floor in the light */ h.poly(q(38,23, 42,28, 46,33, 44,35, 37,31, 32,24), K.l, K); h.line(q(32,23, 38,23), K.x, K); h.line(q(29,19, 33,23, 34,28), K.x, K);
    /* the lid, pushed down on the same side */ h.poly(q(13,8, 22,4, 34,3, 43,5, 47,9, 45,12, 37,14, 34,12, 28,15, 18,13, 13,11), K.l, K); h.poly(q(36,4, 43,5, 47,9, 45,12, 37,14, 34,12, 33,8), K.m, K); h.poly(q(14,9, 22,5, 31,4, 24,8, 16,11), K.h, K); h.line(q(13,12, 18,14, 28,16, 34,13, 37,15, 45,13), K.x, K); h.line(q(34,4, 33,8, 34,12), K.d, K); h.line(q(16,19, 17,30), K.h, K);
    h.poly(q(14,40, 24,43, 38,43, 47,40, 47,48, 38,51, 24,51, 15,48), RUST.m); h.poly(q(14,40, 21,42, 21,51, 15,48), RUST.l); h.poly(q(38,43, 47,40, 47,48, 38,51), RUST.d); h.line(q(24,51, 38,51, 47,48), RUST.x, RUST);
    /* where the ribbon was too short and got pinned */ h.line(q(29,43, 27,51), RUST.d, RUST); h.line(q(30,45, 34,47), P.silver.h); h.dots(q(29,45), P.silver.d); }); return g; });

/* the poppy hat: soft washed linen, three poppies, and one that's gone to seed */
const EGG = pal('#e3f0e4', '#bcd8d0', '#8db5b1', '#61898d', '#2c4750'), POP = pal('#f59a7c', '#e0573f', '#b53632', '#7c2430', '#43141f'), INK = pal('#6b5a66', '#453745', '#30252f', '#201820', '#140e14'), LEAFY = P.green, SEED = P.sand;
item('poppyhat', () => { const g = new G(), E = EGG, R = POP;
  lay(g, [E], h => { h.poly(q(1,39, 4,32, 12,27, 22,24, 42,23, 53,25, 60,30, 62,37, 60,45, 55,50, 50,47, 44,48, 38,54, 30,57, 23,53, 15,54, 8,51, 3,46), E.m);
    h.poly(q(2,38, 5,32, 12,28, 22,25, 30,30, 20,37, 16,45, 9,46, 4,43), E.l, E); h.poly(q(62,37, 60,45, 55,50, 50,47, 44,48, 38,54, 30,57, 23,53, 15,54, 24,49, 34,48, 41,43, 50,42, 57,40), E.d, E); h.poly(q(3,43, 9,47, 15,54, 8,51, 3,46), E.d, E);
    h.line(q(16,45, 12,49), E.d, E); h.line(q(27,47, 25,51), E.x, E); h.line(q(50,42, 51,46), E.x, E); h.line(q(5,36, 9,32, 15,29), E.h, E); h.line(q(56,34, 60,38), E.d, E); });
  lay(g, [E], h => { h.poly(q(16,36, 15,26, 18,16, 24,9, 33,6, 42,9, 47,16, 49,27, 48,36, 32,40), E.m); h.poly(q(16,36, 15,26, 18,16, 24,9, 33,6, 38,8, 30,13, 25,22, 24,38), E.l, E); h.poly(q(42,9, 47,16, 49,27, 48,36, 40,39, 42,28, 41,17), E.d, E); h.line(q(34,7, 36,14, 35,20), E.d, E); h.line(q(20,17, 24,12), E.h, E); h.line(q(19,20, 18,24), E.h, E); });
  /* the seed head on its stalk */
  lay(g, [SEED, LEAFY], h => { h.line(q(45,34, 52,27, 55,16), LEAFY.m); h.line(q(46,34, 53,27, 56,16), LEAFY.l); h.ell(56, 13, 4.6, 4.6, SEED.m); h.poly(q(51,9, 56,8, 54,14, 52,17), SEED.l, SEED); h.line(q(58,10, 59,13, 58,16), SEED.d, SEED); h.line(q(55,10, 55,16), SEED.d, SEED); h.poly(q(50,6, 52,4, 60,4, 62,6, 60,8, 52,8), SEED.l); h.line(q(52,7, 60,7), SEED.d); h.dots(q(53,5, 56,5, 59,5), SEED.d); });
  lay(g, [LEAFY], h => { h.poly(q(36,38, 43,40, 50,38, 57,41, 50,43, 47,46, 41,43), LEAFY.m); h.line(q(40,40, 47,41, 54,41), LEAFY.d); h.poly(q(8,36, 14,36, 20,41, 16,45, 13,42, 6,43, 9,40), LEAFY.m); h.poly(q(8,36, 14,36, 17,40, 10,40), LEAFY.l, LEAFY); h.line(q(12,38, 18,42), LEAFY.d); });
  /* a small one round the side, only half out */
  lay(g, [R, LEAFY], h => { h.poly(q(8,27, 11,24, 14,25, 17,23, 20,27, 20,33, 16,36, 11,35, 8,32), R.m); h.poly(q(8,27, 11,24, 13,26, 13,33, 11,35, 8,32), R.l, R); h.line(q(15,26, 15,32), R.x, R); h.poly(q(17,24, 20,27, 20,33, 17,35), R.d, R); });
  /* a cup, side on */
  lay(g, [R], h => { h.poly(q(35,27, 39,23, 43,25, 47,23, 52,27, 52,33, 48,38, 40,38, 36,34), R.m); h.poly(q(35,27, 39,23, 43,25, 41,29, 42,37, 40,38, 36,34), R.l, R); h.poly(q(47,23, 52,27, 52,33, 48,38, 45,37, 48,31), R.d, R); h.line(q(43,26, 44,33), R.x, R); h.line(q(37,27, 39,25), R.h, R); });
  /* the big one, open flat */
  lay(g, [R, INK], h => { h.poly(q(19,30, 22,25, 27,23, 32,25, 36,24, 40,28, 40,34, 37,37, 38,42, 33,46, 28,44, 23,46, 19,42, 20,37, 17,34), R.m); h.poly(q(20,30, 22,25, 27,23, 31,26, 30,32, 24,34, 18,34), R.l, R); h.poly(q(20,37, 27,36, 28,44, 23,46, 19,42), R.l, R); h.poly(q(40,30, 40,34, 37,37, 38,42, 33,46, 29,44, 31,38, 35,36, 34,31), R.d, R); h.line(q(31,26, 30,30), R.d, R); h.line(q(28,40, 28,43), R.x, R); h.line(q(36,36, 39,34), R.x, R); h.line(q(21,29, 24,26), R.h, R);
    h.poly(q(26,33, 29,31, 33,32, 34,36, 31,39, 27,38), INK.d); h.poly(q(29,34, 32,34, 32,37, 29,37), LEAFY.h); h.dots(q(31,36), LEAFY.d); h.dots(q(27,31, 25,36, 34,31, 35,38, 30,40), INK.d); }); return g; });

/* the hat with bells: three points, and the third bell came off a goat */
const TEA = pal('#a9cdbb', '#5f9c8f', '#3f746f', '#2c5355', '#172f33'), OCH = pal('#f4cb7f', '#dc9a45', '#b06d32', '#794528', '#40231c'), MAD = pal('#eaa58a', '#c56a55', '#99463f', '#6b2e33', '#3a181f'), BELL = P.gold;
const bell = (g, x, y) => lay(g, [BELL], h => { h.ell(x, y, 4.6, 4.6, BELL.m); h.poly([[x - 5, y - 5], [x + 2, y - 5], [x - 2, y + 1], [x - 5, y + 2]], BELL.l, BELL); h.poly([[x + 1, y + 2], [x + 5, y - 2], [x + 5, y + 5], [x - 2, y + 5]], BELL.d, BELL); h.dots([[x - 3, y - 2], [x - 2, y - 3]], BELL.h); h.line([[x - 1, y + 1], [x - 1, y + 4]], BELL.x, BELL); h.dots([[x - 2, y + 1], [x, y + 1]], BELL.x, BELL); });
item('bellhat', () => { const g = new G(), T = TEA, O = OCH, R = MAD, L = P.hide;
  /* the right point: longest, down past the band */
  lay(g, [R], h => { h.poly(q(33,48, 34,34, 37,25, 44,18, 52,17, 58,22, 61,31, 61,45, 56,46, 54,37, 51,31, 48,33, 48,48), R.m); h.poly(q(37,30, 40,22, 46,18, 52,17, 55,19, 49,23, 45,30, 44,48, 38,48), R.l, R); h.poly(q(58,22, 61,31, 61,45, 58,46, 58,36, 55,28, 51,24), R.d, R); h.line(q(51,31, 53,27), R.x, R); h.line(q(47,34, 46,44), R.d, R); });
  /* the left one, bent over in the middle */
  lay(g, [T], h => { h.poly(q(15,49, 15,38, 13,33, 10,36, 8,43, 3,41, 3,32, 7,24, 13,19, 20,20, 26,26, 30,36, 30,49), T.m); h.poly(q(3,40, 3,32, 7,24, 13,19, 18,19, 12,25, 8,31, 6,42), T.l, T); h.poly(q(15,49, 15,38, 13,33, 16,31, 21,38, 22,49), T.l, T); h.line(q(13,33, 12,28), T.x, T); h.line(q(8,27, 12,22), T.h, T); h.poly(q(20,20, 26,26, 30,36, 28,36, 22,27), T.d, T); });
  /* the middle one, up and over the front */
  lay(g, [O], h => { h.poly(q(20,50, 20,38, 22,25, 26,13, 33,6, 41,5, 47,10, 47,16, 42,14, 38,17, 38,27, 41,38, 43,50), O.m); h.poly(q(20,50, 20,38, 22,25, 26,13, 33,6, 38,5, 33,11, 29,22, 27,36, 28,50), O.l, O); h.poly(q(42,14, 38,17, 38,27, 41,38, 43,50, 37,50, 36,36, 33,24, 35,14, 42,9, 46,12, 47,16), O.d, O); h.line(q(31,28, 32,40), O.d, O); h.line(q(26,20, 29,13), O.h, O); });
  /* the band: tape, with a tack through it at each seam */
  lay(g, [L], h => { h.poly(q(13,47, 22,49, 34,50, 45,48, 50,46, 51,54, 44,57, 33,59, 20,58, 13,55), L.m); h.poly(q(13,47, 22,49, 27,50, 25,59, 20,58, 13,55), L.l, L); h.poly(q(43,49, 50,46, 51,54, 44,57, 40,58), L.d, L); h.line(q(20,51, 22,56), P.linen.h); h.line(q(22,51, 20,56), P.linen.h); h.line(q(42,51, 44,55), P.linen.m); h.line(q(44,51, 42,55), P.linen.m); });
  bell(g, 6, 46); bell(g, 49, 20);
  /* the goat's */ lay(g, [P.iron], h => { h.poly(q(56,47, 61,47, 62,57, 54,57), P.iron.m); h.poly(q(56,47, 58,47, 57,57, 54,57), P.iron.l); h.line(q(54,57, 61,57), P.iron.d); h.poly(q(57,58, 59,58, 59,60, 57,60), P.iron.d); h.dots(q(60,51, 60,52, 59,53), '#a5623c'); }); return g; });
/* the captain's coat: one sleeve has gone in the pocket by itself, and one button's a wooden one off something else */
const NAVY = pal('#8d9fc0', '#4f668f', '#34486e', '#232f50', '#11182c'), GILT = P.gold, BUFF = pal('#f6eed8', '#e4d6b4', '#c2ad88', '#94805f', '#4d4033');
const hook = (g, y = 0) => lay(g, [P.iron, P.wood], h => { h.line(q(30,4 + y, 31,2 + y, 33,1 + y, 35,3 + y, 34,6 + y, 32,8 + y, 32,12 + y), P.iron.l); h.line(q(35,4 + y, 35,6 + y, 33,8 + y, 33,12 + y), P.iron.d); });
const button = (h, x, y, c = GILT) => { h.ell(x + .5, y + .5, 1.6, 1.6, c.m); h.dots([[x - 1, y], [x, y - 1], [x, y]], c.h); h.dots([[x + 1, y + 1]], c.d); };
item('captaincoat', () => { const g = new G(), C = NAVY, L = BUFF; hook(g);
  lay(g, [P.wood], h => { h.poly(q(21,15, 30,10, 36,10, 45,15, 44,18, 22,18), P.wood.m); h.line(q(23,14, 31,10), P.wood.l); });
  /* the lining, down the back and behind the collar */ lay(g, [L], h => { h.poly(q(24,12, 32,17, 41,12, 42,18, 38,30, 38,60, 27,60, 28,30, 23,18), L.d); h.poly(q(27,42, 37,42, 38,59, 27,59), L.x); });
  /* the far sleeve, bent */ lay(g, [C, GILT], h => { h.poly(q(44,15, 50,16, 55,22, 61,33, 60,38, 51,45, 46,41, 53,34, 47,27), C.m); h.poly(q(55,22, 61,33, 60,38, 51,45, 49,43, 57,35, 52,24), C.d, C); h.line(q(48,18, 53,26), C.l, C); h.line(q(53,34, 57,35), C.x, C); });
  /* the two halves, to the tails */
  lay(g, [C, L], h => { h.poly(q(41,13, 48,15, 48,28, 46,38, 51,48, 55,60, 46,61, 36,60, 34,40, 33,34), C.m); h.poly(q(48,15, 48,28, 46,38, 51,48, 55,60, 48,61, 45,48, 42,38, 44,26, 44,15), C.d, C);
    /* the tail turned back, buttoned to itself */ h.poly(q(33,40, 40,45, 47,58, 46,61, 34,60), L.m); h.poly(q(33,40, 38,44, 40,60, 34,60), L.l, L); h.line(q(36,42, 41,46, 47,58), L.x); });
  lay(g, [C], h => { h.poly(q(24,13, 17,15, 17,27, 19,38, 14,48, 10,60, 20,61, 30,60, 31,40, 33,34), C.m); h.poly(q(24,13, 17,15, 17,27, 19,38, 14,48, 10,60, 16,61, 20,47, 24,38, 22,26, 22,16), C.l, C); h.line(q(26,42, 23,59), C.d, C); h.line(q(20,38, 26,40, 31,40), C.x, C); });
  /* the near sleeve and its cuff */
  lay(g, [C, GILT], h => { h.poly(q(21,14, 15,15, 9,21, 5,36, 5,42, 14,43, 17,32, 20,24), C.m); h.poly(q(15,15, 9,21, 5,36, 5,42, 9,42, 11,30, 17,18), C.l, C); h.line(q(19,20, 16,31, 14,41), C.d, C); h.poly(q(3,40, 16,42, 15,50, 3,48), GILT.m); h.poly(q(3,40, 8,41, 7,49, 3,48), GILT.l); h.line(q(4,40, 15,42), GILT.h); h.line(q(12,42, 12,49), GILT.d); h.line(q(4,48, 14,50), GILT.d); button(h, 9, 45, C); });
  /* the front, buttoned over to both sides */
  lay(g, [C, GILT], h => { h.poly(q(24,12, 32,18, 41,12, 44,20, 40,38, 26,38, 21,20), C.m); h.poly(q(24,12, 30,17, 28,26, 29,38, 26,38, 21,20), C.l, C); h.poly(q(41,12, 44,20, 40,38, 36,38, 38,24, 37,15), C.d, C); h.line(q(33,18, 33,38), C.x, C); h.line(q(21,20, 26,38, 40,38, 44,20), GILT.m, C); 
    h.poly(q(23,8, 28,9, 32,18, 28,17, 22,14), C.m); h.poly(q(42,8, 37,9, 33,18, 37,17, 43,14), C.d); h.line(q(23,8, 28,9, 32,18), GILT.l); h.line(q(42,8, 37,9, 34,17), GILT.m); h.poly(q(23,9, 26,10, 27,14, 22,13), C.l, C); });
  lay(g, [GILT, P.red], h => { for (const [x, y] of q(25,22, 26,27, 28,32, 39,22, 37,32)) button(h, x, y); button(h, 38, 27, P.red); });
  /* the pocket, with the cuff in it */
  lay(g, [C, GILT], h => { h.poly(q(43,40, 51,39, 52,43, 44,46), GILT.m); h.line(q(43,40, 50,39), GILT.l); h.poly(q(41,45, 53,43, 55,50, 43,51), C.m); h.poly(q(50,44, 53,43, 55,50, 51,50), C.d); h.line(q(41,45, 53,43), C.l); });
  lay(g, [GILT], h => { button(h, 48, 48); }); return g; });

/* the scale coat: bogscale, lapped like a roof, with a slate where it ran short */
const SCL = pal('#c3d58c', '#8fae5e', '#638349', '#43603d', '#1c2e25'), SLT = P.slate;
/* one scale, hung from its top edge; t is how the light falls on that part of the coat */
const scale = (h, x, y, w, t, flat) => { const C = SCL; const [a, b, c] = [[C.l, C.h, C.m], [C.m, C.l, C.d], [C.d, C.m, C.x]][t], z = w * 1.05; h.poly([[x, y], [x + w, y], [x + w, y + z * .55], [x + w * .55, y + z], [x + w * .4, y + z], [x, y + z * .5]], a); if (!flat) h.poly([[x, y], [x + w * .45, y], [x + w * .3, y + z * .7], [x, y + z * .5]], b, [a]); h.line([[x, y + z * .5], [x + w * .4, y + z], [x + w * .55, y + z], [x + w - 1, y + z * .55]], c); };
item('scalecoat', () => { const g = new G(), C = SCL, L = P.leather;
  /* sleeves of plain cloth, with two rows over the shoulder where the rain lands, and leather at the wrist */
  lay(g, [C, L], h => { h.poly(q(18,12, 11,15, 5,27, 2,39, 11,43, 15,32, 19,25), C.m); h.poly(q(11,15, 5,27, 2,39, 6,41, 9,29, 14,20), C.l, C); h.line(q(12,29, 9,40), C.d, C); h.poly(q(1,37, 12,41, 11,48, 1,44), L.l); h.line(q(1,43, 10,47), L.d); h.line(q(7,40, 6,45), L.m); for (const [x, y, w, t] of [[7, 20, 8, 0], [13, 21, 7, 1], [11, 13, 9, 0]]) scale(h, x, y, w, t, w === 7); });
  lay(g, [C, L], h => { h.poly(q(47,13, 54,17, 60,31, 62,42, 53,45, 49,33, 45,26), C.m); h.poly(q(54,17, 60,31, 62,42, 57,44, 54,31, 50,22), C.d, C); h.line(q(51,30, 54,42), C.d, C); h.poly(q(52,42, 62,39, 63,46, 53,49), L.m); h.line(q(53,48, 62,45), L.d); h.line(q(52,43, 58,41), L.l); for (const [x, y, w, t] of [[50, 22, 8, 2], [44, 22, 7, 1], [47, 14, 8, 1]]) scale(h, x, y, w, t, w === 7); });
  lay(g, [C, L, SLT], h => { h.poly(q(18,11, 32,8, 46,12, 49,24, 47,36, 51,55, 13,55, 17,36, 15,23), C.d);
    const rows = [[49, [[12, 0], [20, 0], [28, 1], [36, 1], [44, 2]]], [42, [[15, 0], [23, 1], [31, 1], [39, 2]]], [35, [[14, 0], [21, 0], [29, 1], [37, 1], [43, 2]]], [28, [[16, 0], [24, 1], [32, 1], [40, 2]]], [21, [[14, 0], [21, 0], [29, 1], [36, 1], [43, 2]]], [14, [[17, 0], [25, 0], [33, 1], [40, 2]]]];
    for (const [y, r] of rows) for (const [x, t] of r) scale(h, x, y + (x > 30 ? 1 : 0), 8, t, y === 42 || y === 21 || (y + x) % 5 === 0);
    /* the slate, square, on one nail, with a corner gone */ h.poly(q(30,28, 41,29, 40,39, 35,39, 31,37), SLT.x); h.poly(q(31,29, 40,30, 39,38, 36,38, 34,35, 32,36), SLT.m); h.poly(q(31,29, 36,29, 34,35, 32,36), SLT.l, SLT); h.line(q(37,33, 38,37), SLT.d, SLT); h.dots(q(35,31), P.copper.l); h.dots(q(35,32), SLT.x); });
  lay(g, [L], h => { h.poly(q(20,12, 22,5, 29,3, 38,3, 44,6, 46,13, 39,17, 33,14, 26,17), L.m); h.poly(q(20,12, 22,5, 29,3, 28,10, 26,17), L.l, L); h.poly(q(38,3, 44,6, 46,13, 39,17, 38,10), L.d, L); h.poly(q(28,6, 33,5, 38,6, 36,11, 33,14, 30,11), L.x); });
  return g; });

/* the quilted coat: it stands up by itself with its arms out, and there's a feather getting away */
const QLT = pal('#ee9d84', '#d0594b', '#a63c3c', '#762834', '#3a1420');
item('quiltcoat', () => { const g = new G(), C = QLT, L = P.wood, W = P.white;
  /* both arms, straight out, and the wrists with them */
  lay(g, [C, OCH], h => { h.poly(q(21,16, 15,14, 10,15, 6,17, 3,20, 2,27, 3,35, 7,38, 11,37, 15,39, 21,36), C.m); h.poly(q(21,16, 15,14, 10,15, 6,17, 5,23, 12,23, 21,24), C.l, C); h.poly(q(4,35, 7,38, 11,37, 15,39, 21,36, 21,31, 14,33, 8,32), C.d, C); h.line(q(21,17, 14,26, 9,37), C.x, C); h.line(q(8,16, 14,26, 21,33), C.x, C); h.dots(q(12,17, 13,17, 11,18), C.h);
    h.poly(q(4,18, 7,17, 6,26, 8,38, 4,37, 1,33, 1,23), OCH.m); h.poly(q(4,18, 6,18, 4,26, 4,31, 1,31, 1,23), OCH.l); h.line(q(5,28, 6,36), OCH.d); });
  lay(g, [C, OCH], h => { h.poly(q(44,17, 49,14, 54,16, 58,16, 61,20, 62,27, 61,34, 57,37, 53,36, 49,38, 44,36), C.m); h.poly(q(44,17, 49,14, 53,16, 51,22, 44,24), C.l, C); h.poly(q(61,25, 61,34, 57,37, 53,36, 49,38, 44,36, 44,30, 51,31, 57,29), C.d, C); h.line(q(44,18, 51,26, 55,36), C.x, C); h.line(q(57,17, 51,26, 44,33), C.x, C); h.poly(q(57,16, 60,18, 63,24, 62,33, 58,37, 56,36, 59,27), OCH.m); h.poly(q(60,20, 63,24, 62,33, 58,37, 57,36, 61,28), OCH.d); });
  /* the body, a barrel of it */
  lay(g, [C], h => { h.poly(q(20,13, 32,11, 45,13, 50,19, 48,25, 52,31, 49,38, 52,45, 50,54, 44,60, 33,61, 22,60, 14,56, 12,48, 15,41, 12,34, 15,27, 14,19), C.m); h.poly(q(20,13, 29,12, 28,22, 23,33, 25,45, 22,60, 14,56, 12,48, 15,41, 12,34, 15,27, 14,19), C.l, C); h.poly(q(46,14, 50,19, 48,25, 52,31, 49,38, 52,45, 50,54, 44,60, 37,61, 43,50, 41,40, 44,30, 42,20), C.d, C);
    /* the underside of each pad */ for (const l of [q(29,30, 22,37, 22,33, 27,30), q(28,44, 21,51, 21,47, 26,44)]) h.poly(l, C.m, C); for (const l of [q(28,17, 22,24, 22,21, 26,17)]) h.poly(l, C.m, C);
    for (const l of [q(14,17, 22,24, 29,30), q(13,31, 21,37, 29,44), q(13,45, 21,51, 28,59), q(29,16, 22,24, 15,28), q(29,30, 21,37, 14,42), q(29,44, 21,51, 16,58), q(37,16, 43,23, 50,27), q(37,31, 44,36, 51,40), q(37,45, 44,50, 51,53), q(50,16, 43,23, 37,31), q(52,30, 44,36, 37,45), q(52,43, 44,50, 38,59)]) h.line(l, C.x, C);
    for (const [x, y] of q(16,24, 20,29, 14,37, 19,42, 14,50, 19,56)) h.line([[x, y + 1], [x + 1, y], [x + 2, y]], C.h, C); for (const [x, y] of q(39,24, 39,37, 40,51)) h.line([[x, y + 1], [x + 1, y], [x + 3, y - 1]], C.l, C);
    /* the front, lapped over and left plain */ h.poly(q(29,12, 37,12, 37,61, 29,61), C.m, C); h.poly(q(29,12, 32,12, 31,61, 29,61), C.l, C); h.line(q(29,12, 29,61), C.x, C); h.line(q(37,12, 37,61), C.x, C); });
  /* where a seam's gone */ lay(g, [W], h => { h.poly(q(42,39, 45,37, 49,39, 48,43, 45,44, 42,43), W.h); h.line(q(44,43, 48,42), W.m); h.dots(q(45,40, 46,40), W.m); });
  lay(g, [W], h => { h.poly(q(55,55, 56,50, 59,46, 62,44, 62,49, 60,53, 57,56), W.h); h.poly(q(60,53, 57,56, 55,55, 60,48), W.m, W); h.line(q(54,58, 56,54, 60,48), W.d); });
  /* a collar like a bolster */
  lay(g, [C], h => { h.poly(q(18,13, 17,7, 22,3, 32,2, 43,3, 48,7, 47,13, 41,17, 32,16, 23,17), C.m); h.poly(q(18,13, 17,7, 22,3, 32,2, 38,3, 28,7, 23,11, 23,17), C.l, C); h.poly(q(48,7, 47,13, 41,17, 33,16, 40,12, 44,6), C.d, C); h.poly(q(24,7, 32,5, 41,7, 39,11, 32,12, 26,11), C.x); h.line(q(20,9, 22,15), C.d, C); h.line(q(29,12, 29,16), C.x, C); h.line(q(38,12, 38,16), C.x, C); h.dots(q(21,6, 22,5, 23,5), C.h); });
  lay(g, [L, P.rope], h => { for (const [x, y, k] of [[29, 22, 0], [30, 34, 1], [29, 47, 0]]) { h.line([[x - 4, y + 1], [x, y + 1]], P.rope.m); h.poly([[x, y], [x + 7, y + k], [x + 8, y + 2 + k], [x + 7, y + 3 + k], [x, y + 3], [x - 1, y + 1]], L.l); h.line([[x, y + 2], [x + 7, y + 2 + k]], L.d); } }); return g; });
/* the cloud cloak: pinned at the neck, off its peg at one side already, with a pebble tied to the corner to keep it there */
const CLD = pal('#ffffff', '#eaf1f6', '#c6d6e4', '#97aec8', '#46597c'), PEG = P.wood;
item('cloudcloak', () => { const g = new G(), C = CLD;
  lay(g, [PEG], h => { h.poly(q(13,3, 34,2, 35,9, 14,10), PEG.m); h.poly(q(13,3, 34,2, 34,4, 14,6), PEG.l); h.dots(q(16,7, 32,6), PEG.x); });
  /* the inside of it, where the hem has come up */
  lay(g, [C], h => { h.poly(q(30,30, 46,30, 60,22, 62,27, 58,34, 54,42, 47,44, 43,51, 35,51, 30,57, 22,55, 14,58, 12,48), C.d); h.line(q(44,34, 47,43), C.x, C); h.line(q(33,38, 34,50), C.x, C); });
  /* the outside */
  lay(g, [C], h => { h.poly(q(19,10, 25,7, 31,10, 36,17, 43,20, 51,19, 57,15, 62,17, 62,23, 57,27, 55,33, 49,33, 46,40, 40,39, 37,46, 31,45, 27,53, 21,50, 16,56, 8,54, 7,45, 11,34, 14,22), C.m);
    h.poly(q(19,10, 25,7, 28,9, 25,20, 21,34, 17,46, 12,54, 8,54, 7,45, 11,34, 14,22), C.l, C); h.poly(q(31,11, 36,17, 43,20, 51,19, 57,15, 62,17, 60,20, 53,24, 43,26, 35,24), C.l, C); h.poly(q(13,28, 15,21, 19,11, 22,10, 18,24, 13,38, 10,42), C.h, C); h.poly(q(43,20, 51,19, 57,15, 60,16, 53,21, 45,23), C.h, C);
    h.poly(q(28,24, 33,33, 31,45, 27,53, 24,51, 28,38), C.d, C); h.poly(q(37,29, 46,34, 46,40, 40,39), C.d, C); h.line(q(29,14, 37,27, 48,32), C.d, C); h.line(q(26,18, 21,38, 16,50), C.d, C); h.line(q(33,16, 41,23, 53,27), C.d, C); });
  /* the string and the pebble */ g.line(q(9,55, 8,57), P.rope.d); lay(g, [P.stone], h => { h.poly(q(5,57, 9,56, 12,58, 11,61, 6,62, 4,60), P.stone.m); h.poly(q(5,57, 9,56, 9,58, 5,60), P.stone.l); }); g.line(q(7,57, 9,61), P.rope.l);
  /* the collar, open at the neck, on its loop */
  lay(g, [C], h => { h.poly(q(15,11, 18,7, 27,5, 35,7, 39,11, 38,17, 32,22, 28,27, 24,22, 17,18), C.m); h.poly(q(15,11, 18,7, 24,6, 20,12, 24,17, 28,23, 28,27, 24,22, 17,18), C.l, C); h.poly(q(39,11, 38,17, 32,22, 28,27, 28,23, 32,17, 35,12), C.d, C); h.poly(q(20,10, 25,8, 32,8, 35,11, 32,16, 28,21, 23,16), C.x); h.poly(q(21,10, 25,9, 32,9, 34,11, 28,12), C.d); h.line(q(16,13, 21,18), C.h, C); });
  lay(g, [PEG], h => { h.poly(q(25,4, 30,4, 30,8, 25,8), PEG.l); h.line(q(25,7, 29,7), PEG.d); });
  /* the brooch: a gold kite, and a good long pin right through */
  lay(g, [P.gold], h => { h.line(q(19,30, 38,20), P.gold.l); h.dots(q(38,20, 39,20, 39,19), P.gold.m); h.poly(q(23,22, 31,20, 35,25, 28,32, 23,28), P.gold.m); h.poly(q(23,22, 31,20, 29,25, 24,27), P.gold.h, P.gold); h.poly(q(35,25, 28,32, 25,29, 30,27), P.gold.d, P.gold); h.line(q(19,30, 23,28), P.gold.h); }); return g; });

/* the feather cloak: crane, row over row, and one off a hen that got into the basket */
const CRN = pal('#fffaf0', '#e9e4dc', '#c5c1c1', '#928f9c', '#454355'), TIP = pal('#77738a', '#514d61', '#3a3749', '#2a2737', '#181623'), HEN = pal('#e8ac73', '#c67a45', '#98522f', '#673526', '#36201b');
/* one feather from its quill at x, y, pointing deg (90 is straight down): t is the light on it */
const plume = (h, x, y, deg, n, w, t, own) => { const at = H.loc(x, y, deg), C = own || CRN, T = own ? own : TIP, a = [C.l, C.m, C.d][t], b = [C.h, C.l, C.m][t], c = [T.l, T.m, T.d][t];
  h.poly(at([[0, -w * .4], [n * .55, -w * .5], [n * .86, -w * .42], [n, 0], [n * .86, w * .42], [n * .55, w * .5], [0, w * .4]]), a); h.poly(at([[0, w * .4], [n * .55, w * .5], [n * .7, w * .1], [0, 0]]), b); h.poly(at([[n * .8, w * .55], [n * .86, 0], [n * .74, -w * .55], [n * .86, -w * .42], [n, 0], [n * .86, w * .42]]), c); h.line(at([[n * .2, 0], [n * .82, 0]]), own ? C.d : [C.m, C.d, CRN.x][t]); };
item('feathercloak', () => { const g = new G(), W = PEG;
  lay(g, [W], h => { h.poly(q(29,1, 35,1, 35,10, 29,10), W.m); h.line(q(30,1, 30,9), W.l); h.poly(q(14,11, 31,7, 50,11, 50,14, 14,14), W.m); });
  const row = (y, list) => { for (const [x, d, n, w, t, own] of list) lay(g, [CRN, TIP, HEN], h => plume(h, x, y, d, n, w, t, own)); };
  row(33, [[12, 106, 26, 9, 0], [52, 73, 24, 9, 2], [18, 100, 28, 9, 0], [47, 80, 27, 9, 2], [25, 95, 25, 9, 0], [41, 85, 28, 9, 1], [33, 90, 27, 9, 1]]);
  row(20, [[15, 112, 23, 9, 0], [50, 69, 23, 9, 2], [21, 102, 25, 9, 0], [44, 78, 25, 9, 2], [28, 95, 23, 9, 0], [36, 87, 26, 9, 1]]);
  lay(g, [CRN, TIP, HEN], h => plume(h, 40, 24, 83, 21, 8, 1, HEN));
  row(11, [[18, 122, 18, 9, 0], [46, 58, 18, 9, 2], [24, 107, 19, 9, 0], [41, 73, 19, 9, 1], [32, 91, 20, 9, 0]]);
  /* a cord round the neck of it */ lay(g, [P.leather], h => { h.poly(q(21,9, 32,12, 44,9, 45,13, 33,16, 20,13), P.leather.m); h.line(q(21,10, 32,13), P.leather.l); h.line(q(24,14, 22,19), P.leather.l); h.line(q(26,14, 27,18), P.leather.m); }); return g; });

/* the night cloak: the lining is the colour the sky was an hour before, and one star's hanging by its thread */
const NGT = pal('#7886b8', '#3f4c80', '#2b3561', '#1e2547', '#0f1329'), DSK = pal('#f2b69a', '#cf7f7a', '#9d5567', '#6c3a52', '#2e1a2c'), STA = pal('#fff8e2', '#f3e4b8', '#d8bf87', '#9d8359', '#4a3c30');
/* a star is so many stitches: four long, or four short */
const star = (h, x, y, big, c = STA.l) => { h.dots([[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]], c); if (big) h.dots([[x, y - 3], [x, y - 2], [x, y + 2], [x, y + 3], [x - 3, y], [x - 2, y], [x + 2, y], [x + 3, y]], c); h.dots([[x, y]], STA.m); };
item('nightcloak', () => { const g = new G(), C = NGT, L = DSK;
  lay(g, [PEG], h => { h.poly(q(20,2, 44,3, 44,9, 20,8), PEG.m); h.line(q(20,3, 43,4), PEG.l); h.dots(q(23,6, 41,7), PEG.x); });
  lay(g, [C, L], h => { h.poly(q(22,17, 41,17, 47,22, 51,34, 54,48, 57,59, 47,61, 38,59, 29,62, 19,60, 8,61, 10,46, 14,31, 17,22), C.m);
    h.poly(q(22,17, 26,17, 21,33, 19,47, 17,60, 8,61, 10,46, 14,31, 17,22), C.l, C); h.poly(q(34,20, 41,17, 47,22, 51,34, 54,48, 57,59, 47,61, 45,45, 40,31), C.d, C); h.line(q(25,24, 23,40, 24,60), C.x, C); h.line(q(30,34, 32,48, 30,61), C.d, C); h.line(q(15,36, 12,54), C.d, C);
    /* the front edge, turned back */ h.poly(q(33,18, 38,27, 42,38, 44,50, 47,61, 38,59, 38,47, 36,34), L.m); h.poly(q(33,18, 37,26, 40,38, 41,49, 42,60, 38,59, 38,47, 36,34), L.l, L); h.line(q(34,20, 38,27, 42,38, 44,50, 47,60), L.x); });
  /* the hood, hung on the peg by its loop and flopped to one side */
  lay(g, [C, L], h => { h.poly(q(19,22, 16,17, 17,11, 23,6, 32,3, 41,5, 47,11, 48,18, 43,24, 32,25), C.m); h.poly(q(19,22, 16,17, 17,11, 23,6, 32,3, 38,4, 29,8, 23,12, 21,18, 24,23), C.l, C); h.poly(q(41,5, 47,11, 48,18, 43,24, 34,25, 41,18, 42,11), C.d, C); h.poly(q(21,21, 20,15, 24,11, 31,11, 35,15, 35,21, 30,25, 25,25), L.x); h.line(q(20,15, 24,11, 31,11, 35,15, 35,21), L.d); h.line(q(21,21, 20,15, 24,11, 28,11), L.m); h.line(q(20,9, 25,6), C.h, C); h.line(q(37,8, 40,14), C.x, C); });
  star(g, 15, 30, 0); star(g, 21, 38, 1); star(g, 14, 48, 0); star(g, 28, 32, 0); star(g, 29, 53, 1); star(g, 19, 55, 0); star(g, 48, 33, 0); star(g, 51, 48, 1); star(g, 42, 10, 0);
  g.dots(q(17,32, 18,34, 20,43, 22,43, 24,46, 26,49, 18,25), C.h, C); g.dots(q(33,40, 11,40, 48,42, 34,56, 47,26, 12,57, 25,34), STA.m, C);
  lay(g, [P.silver], h => { h.ell(33, 25, 3.2, 3, P.silver.m); h.poly(q(30,22, 34,22, 31,26), P.silver.h, P.silver); h.dots(q(34,26, 35,26, 34,27), P.silver.d); });
  /* the loose one */ g.line(q(57,59, 60,55, 61,51), STA.d); lay(g, [STA], h => star(h, 59, 48, 0)); return g; });
})();
