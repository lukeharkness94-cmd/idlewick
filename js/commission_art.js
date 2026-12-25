/* Idlewick: where the pieces made to order stand (js/commissions.js). Each has one place in its town's scene: the harbour
   office's window, a trestle by the brewhouse, a table outside the inn, two hooks on the town wall, the church's spire, a
   plinth in front of the castle, and three who were there already with nothing on: the scarecrow, the ferry's carved lady
   and the stone monk. Every stand is drawn here by hand (docs/hand-art.md) at the town's own two art pixels to one, and the
   piece is its own 64 x 64 drawing held at half size, so what you see on the page is what goes up.
     A.MADE.at[id]        { town, x, base, w, h: its box in the scene; cx, cy: the middle of the page's view; where }
     A.MADE.list(town)    what js/pixel_runtime.js paints in: 'vane:own_vane_hare', 'scarecrow:' with nothing on yet
     A.MADE.stand(K, l)   called by js/town_scene.js while it paints a town
     A.MADE.url(id, d)    the stand with design d in it, for the page; without(id, fn) runs fn with that stand left out */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt, H = A && A.HANDMADE; if (!H || !D.COMMISSION) return;
const { G, P, pal, rim } = H, made = H.made;
const RIM = rim(Object.values(P).map(p => [p]), '#2b1a14');
/* the piece at half size, as the town sees it. from: rows of its own peg or hanger left off once somebody is wearing it */
const half = (id, from = 0, n = 32) => { const f = made.item[id], s = f && f.G && f.G(); const g = new G(n, n); if (!s) return g; let d = s.d; if (from) d = d.map((c, i) => (Math.floor(i / 64) < from ? null : c)); g.d = H.enlarge(d, 64, 64, n, n); return g; };
const inked = g => g.outline(RIM);

const LOW = pal('#b8d0dc', '#7ea2b8', '#527a96', '#38566f', '#1d2f42'), GLOW = { h: '#ffe9b4', l: '#f6cb7c', m: '#dba052', d: '#a56c39' }, SNOW = pal('#ffffff', '#e6eef4', '#c3d1de', '#93a5b8', '#4c5a70');
const HESS = pal('#d9bd8c', '#b99a68', '#927649', '#685236', '#382b1f'), PALE = pal('#d8d2e2', '#b4abc6', '#8f86a6', '#676080', '#332d48'), FACE = pal('#e8c49c', '#cf9f74', '#a87a54', '#7a553c', '#3f2a20'), MOSSY = pal('#c4c8bc', '#9ca297', '#777d76', '#545b58', '#2b3133');
const STRAW = pal('#f2dc9c', '#d9b866', '#b08c44', '#7c6032', '#42321f');
const DRAW = {
  /* the harbour office has the only bow window on the quay: blue paint, a slate lid, and a sill deep enough for a pie */
  window: { w: 38, h: 42, back(g) { const S = P.stone, B = LOW, L = P.slate;
      g.poly([[8, 70], [68, 70], [70, 83], [6, 83]], S.m); g.poly([[8, 70], [68, 70], [68, 72], [8, 72]], S.l); g.poly([[44, 72], [69, 72], [70, 83], [46, 83]], S.d); for (const p of [[[8, 77], [30, 77]], [[34, 77], [68, 78]], [[22, 72], [22, 77]], [[40, 72], [40, 77]], [[14, 78], [14, 83]], [[54, 78], [54, 83]]]) g.line(p, S.x, S);
      g.poly([[5, 16], [71, 16], [69, 70], [7, 70]], B.m); g.poly([[11, 19], [65, 19], [65, 66], [11, 66]], GLOW.m); g.poly([[11, 19], [65, 19], [62, 28], [14, 28]], GLOW.d); g.poly([[15, 38], [60, 38], [64, 60], [12, 60]], GLOW.l);
      g.poly([[11, 58], [65, 58], [65, 66], [11, 66]], P.oak.m); g.line([[11, 58], [64, 58]], P.oak.l); }, at: [21, 29], front(g) { const B = LOW, L = P.slate;
      for (const x of [24, 50]) g.poly([[x, 19], [x + 2, 19], [x + 2, 25], [x, 25]], B.m); g.line([[11, 25], [64, 25]], B.m); g.line([[11, 24], [64, 24]], B.l);
      g.poly([[5, 16], [11, 16], [11, 70], [7, 70]], B.l); g.poly([[65, 16], [71, 16], [69, 70], [65, 70]], B.d); g.poly([[4, 66], [72, 66], [72, 70], [4, 70]], B.m); g.line([[4, 66], [71, 66]], B.h);
      g.poly([[0, 17], [9, 3], [67, 3], [75, 17]], L.m); g.poly([[0, 17], [9, 3], [24, 3], [19, 17]], L.l); g.poly([[58, 3], [67, 3], [75, 17], [62, 17]], L.d); for (const y of [8, 12]) g.line([[10 - (y - 3) * .5, y], [66 + (y - 3) * .6, y]], L.x, [L.m, L.d]); g.line([[5, 8], [23, 8]], L.d, [L.l]); g.dots([[30, 10], [44, 14], [52, 5]], L.x);
      /* the card with their hours on, moved to the side */ g.poly([[56, 50], [63, 49], [63, 57], [56, 58]], P.linen.h); g.line([[57, 52], [61, 51]], P.linen.d); g.line([[57, 54], [60, 53.6]], P.linen.d); } },
  /* two trestles and a door off its hinges, with the good cloth on it */
  midwinter: { w: 28, h: 26, back(g) { const O = P.oak, W = P.linen, R = P.red;
      for (const x of [8, 38]) { g.line([[x, 34], [x - 3, 49]], O.d); g.line([[x + 1, 34], [x - 2, 49]], O.m); g.line([[x + 6, 34], [x + 9, 49]], O.m); g.line([[x + 7, 34], [x + 10, 49]], O.d); g.line([[x - 1, 43], [x + 8, 43]], O.d); }
      g.poly([[2, 30], [53, 30], [53, 34], [2, 34]], O.m); g.poly([[4, 29], [51, 29], [52, 33], [49, 40], [44, 36], [38, 41], [31, 37], [23, 41], [15, 36], [9, 41], [3, 34]], W.l); g.poly([[31, 37], [38, 41], [44, 36], [49, 40], [52, 33], [51, 29], [36, 30]], W.m); for (const [a, b] of [[8, 38], [22, 38], [38, 38], [48, 37]]) { g.line([[a - 2, b - 1], [a + 2, b - 1]], R.m, W); g.dots([[a, b]], R.l, W); }
      g.poly([[1, 51], [6, 48], [12, 49], [10, 51]], SNOW.l); g.poly([[43, 51], [47, 48], [54, 50], [54, 51]], SNOW.l); }, at: [12, 0], front(g) { /* Dagna's knife */ g.line([[44, 28], [49, 27]], P.steel.l); g.line([[49, 27], [52, 26]], P.wood.m); } },
  /* the long table, outside for once. Nine chairs wouldn't draw the eye, so there are two, and a candle each */
  longtable: { w: 34, h: 26, back(g) { const O = P.dark, W = P.linen, B = PALE;
      for (const [x, k] of [[2, 1], [57, -1]]) { g.poly([[x, 20], [x + 8, 20], [x + 8, 40], [x, 40]], O.m); g.line([[x + (k > 0 ? 1 : 6), 21], [x + (k > 0 ? 1 : 6), 39]], O.l); g.poly([[x + 2, 23], [x + 6, 23], [x + 6, 30], [x + 2, 30]], O.d); }
      g.line([[9, 38], [9, 49]], O.m); g.line([[10, 38], [10, 49]], O.d); g.line([[56, 38], [56, 49]], O.m); g.line([[57, 38], [57, 49]], O.d);
      g.poly([[4, 31], [63, 31], [65, 37], [64, 44], [58, 41], [50, 45], [40, 42], [30, 45], [20, 42], [11, 45], [3, 42], [2, 37]], W.l); g.poly([[40, 42], [50, 45], [58, 41], [64, 44], [65, 37], [63, 31], [44, 32]], W.m); g.line([[3, 36], [64, 36]], W.m, [W.l]); for (const x of [13, 31, 51]) g.line([[x, 37], [x - 1, 43]], W.d, W); }, at: [18, 1], front(g) {
      for (const x of [10, 55]) { g.poly([[x - 2, 31], [x + 3, 31], [x + 2, 33], [x - 1, 33]], P.gold.m); g.poly([[x, 23], [x + 2, 23], [x + 2, 31], [x, 31]], P.white.h); g.line([[x + 1, 24], [x + 1, 30]], P.white.m); g.dots([[x, 21], [x, 22], [x + 1, 22]], P.orange.l); g.dots([[x, 20]], P.yellow.h); } } },
  /* two hooks, a board with the paint gone where something else used to hang */
  hooks: { w: 24, h: 18, back(g) { const O = P.dark, I = P.black; g.poly([[2, 3], [45, 2], [46, 33], [1, 34]], O.m); g.poly([[2, 3], [45, 2], [45, 5], [2, 6]], O.l); g.poly([[34, 5], [45, 5], [46, 33], [36, 33]], O.d); g.line([[2, 13], [45, 13]], O.d, O); g.line([[2, 23], [46, 23]], O.d, O); for (const [x, y] of [[4, 8], [43, 8], [4, 29], [43, 29]]) g.dots([[x, y], [x + 1, y]], P.iron.l);
      g.poly([[14, 9], [34, 8], [35, 28], [13, 29]], '#7a5c4e'); }, at: [8, 1], front(g) { const I = P.iron; for (const x of [16, 30]) { g.line([[x, 20], [x, 25], [x + 2, 26], [x + 3, 24]], I.l); g.line([[x + 1, 20], [x + 1, 24]], I.d); } } },
  /* the church has a spire already. Peg's bit of bent tin came down in one go */
  vane: { w: 16, h: 16, back() {}, at: [0, 0], front() {} },
  /* the stone everybody gets pointed at */
  crown: { w: 22, h: 31, pad: 6, back(g) { const S = PALE; g.poly([[9, 32], [35, 32], [34, 50], [10, 50]], S.m); g.poly([[9, 32], [16, 32], [16, 50], [10, 50]], S.l); g.poly([[28, 32], [35, 32], [34, 50], [28, 50]], S.d); g.poly([[5, 27], [39, 27], [37, 32], [7, 32]], S.l); g.line([[5, 27], [38, 27]], S.h); g.poly([[28, 28], [39, 28], [37, 32], [28, 32]], S.m); g.poly([[4, 50], [40, 50], [41, 55], [3, 55]], S.m); g.line([[4, 50], [39, 50]], S.l); g.poly([[29, 51], [40, 51], [41, 55], [29, 55]], S.d); g.line([[22, 35], [20, 41], [23, 45]], S.d, [S.m]);
      g.dots([[12, 49], [11, 48], [12, 47], [36, 54], [37, 53]], P.green.m); }, at: [6, -3], front() {} },
  /* he's stuffed with last year's straw and has one good button. The pole has been straightened twice */
  scarecrow: { w: 32, h: 46, pad: 12, bare: 1, back(g) { const S = STRAW, O = P.wood, C = pal('#c98a72', '#a8614e', '#7f4540', '#573034', '#2c1a22'), T = HESS;
      g.poly([[30, 56], [34, 56], [35, 79], [31, 79]], O.m); g.line([[30, 57], [31, 78]], O.l, O); g.poly([[6, 42], [58, 39], [58, 42], [6, 45]], O.m);
      for (const [x, y, k] of [[8, 42, -1], [56, 40, 1]]) for (const [a, b] of [[7, -3], [8, 0], [7, 3], [4, 6]]) g.line([[x, y], [x + a * k, y + b]], S.l); 
      g.poly([[22, 37], [42, 36], [47, 41], [55, 38], [57, 44], [48, 49], [44, 49], [45, 63], [40, 60], [35, 65], [30, 60], [25, 64], [20, 61], [21, 50], [17, 51], [8, 47], [8, 40], [17, 42]], C.m); g.poly([[22, 37], [29, 37], [27, 62], [25, 64], [20, 61], [21, 50], [17, 51], [8, 47], [8, 40], [17, 42]], C.l); g.poly([[38, 37], [42, 36], [47, 41], [55, 38], [57, 44], [48, 49], [44, 49], [45, 63], [40, 60]], C.d);
      g.poly([[29, 47], [35, 47], [35, 53], [29, 53]], P.blue.m); g.line([[28, 47], [28, 53]], P.linen.l); g.line([[29, 46], [35, 46]], P.linen.l); g.dots([[33, 42], [33, 43]], P.gold.l); for (const [a, b] of [[23, 63], [28, 62], [34, 64], [41, 62]]) { g.line([[a, b], [a - 1, b + 4]], S.l); g.line([[a + 2, b], [a + 3, b + 3]], S.m); }
      /* his head: a sack, tied */ g.poly([[24, 20], [28, 16], [37, 16], [41, 21], [41, 30], [37, 36], [28, 36], [23, 30]], T.m); g.poly([[24, 20], [28, 16], [32, 16], [28, 24], [28, 34], [23, 30]], T.l); g.poly([[37, 16], [41, 21], [41, 30], [37, 36], [35, 35], [38, 27]], T.d); g.line([[27, 36], [38, 36]], P.rope.m); g.dots([[29, 25], [30, 25], [29, 26], [30, 26]], T.x); g.line([[35, 24], [37, 26]], T.x); g.line([[37, 24], [35, 26]], T.x); g.line([[28, 31], [31, 32], [35, 32], [38, 30]], T.x); g.dots([[31, 31], [34, 33]], T.x);
      g.line([[22, 28], [18, 30]], S.l); g.line([[42, 27], [46, 25]], S.m); }, at: d => ({ stovepipe: [16, -8], poppyhat: [16, -6], bellhat: [16, -7] })[d], bald(g) { const S = STRAW; for (const [a, b] of [[27, 12], [31, 10], [35, 11], [39, 13]]) g.line([[32, 17], [a, b]], S.l); }, front() {} },
  /* the lady off the front of the ferry. Her paint has gone at the shoulders, and somebody has given her a new nose */
  figurehead: { w: 26, h: 36, bare: 1, back(g) { const O = P.oak, B = pal('#a9c4cf', '#7596ab', '#4f7089', '#374f66', '#1b2a3a'), F = FACE;
      /* a block of the old bow, scrolled */ g.poly([[14, 58], [38, 58], [42, 71], [9, 71]], O.m); g.poly([[14, 58], [21, 58], [18, 71], [9, 71]], O.l); g.poly([[33, 58], [38, 58], [42, 71], [36, 71]], O.d); g.line([[14, 64], [39, 64]], O.x, O); g.ell(26, 65, 4, 3, O.d); g.ell(26, 64.6, 2.4, 1.8, O.l);
      g.poly([[17, 29], [35, 29], [39, 38], [36, 48], [40, 60], [12, 60], [16, 48], [13, 38]], B.m); g.poly([[17, 29], [24, 29], [21, 48], [18, 60], [12, 60], [16, 48], [13, 38]], B.l); g.poly([[31, 29], [35, 29], [39, 38], [36, 48], [40, 60], [33, 60], [31, 46]], B.d); g.poly([[13, 33], [18, 30], [19, 36], [14, 39]], O.l); g.line([[16, 47], [36, 47]], P.gold.m); g.poly([[21, 28], [31, 28], [29, 35], [23, 35]], F.l); g.line([[20, 53], [19, 59]], B.d); g.line([[28, 50], [29, 59]], B.d); },
    at: d => ({ captaincoat: [10, 24], scalecoat: [10, 26], quiltcoat: [10, 25] })[d], from: d => ({ captaincoat: 7, scalecoat: 2, quiltcoat: 0 })[d], front(g) { const F = FACE, Y = P.yellow;
      g.poly([[15, 12], [19, 5], [27, 2], [34, 5], [38, 12], [38, 24], [41, 31], [36, 32], [33, 27], [19, 27], [16, 32], [11, 30], [15, 23]], Y.m); g.poly([[15, 12], [19, 5], [27, 2], [25, 7], [19, 13], [18, 26], [16, 32], [11, 30], [15, 23]], Y.l); g.poly([[34, 5], [38, 12], [38, 24], [41, 31], [36, 32], [34, 24]], Y.d);
      g.poly([[20, 11], [26, 8], [33, 11], [34, 20], [30, 26], [24, 26], [20, 20]], F.l); g.poly([[29, 9], [33, 11], [34, 20], [30, 26], [28, 26], [31, 18]], F.m); g.dots([[23, 16], [30, 16], [23, 17], [30, 17]], F.x); g.line([[22, 14], [24, 13]], Y.d); g.line([[29, 13], [31, 14]], Y.d); g.poly([[26, 15], [28, 15], [29, 20], [25, 20]], P.white.h); g.line([[25, 23], [28, 23]], P.red.m); g.dots([[21, 20], [32, 20]], P.red.l); } },
  /* he has been listening to the wind for four hundred years, and there is moss in one ear */
  monk: { w: 24, h: 36, bare: 1, back(g) { const S = MOSSY; g.poly([[8, 62], [40, 62], [42, 71], [6, 71]], S.m); g.poly([[8, 62], [16, 62], [15, 71], [6, 71]], S.l); g.poly([[33, 62], [40, 62], [42, 71], [34, 71]], S.d); g.line([[8, 62], [39, 62]], S.h);
      g.poly([[16, 26], [32, 26], [38, 36], [37, 50], [39, 62], [9, 62], [11, 50], [10, 36]], S.m); g.poly([[16, 26], [23, 26], [18, 40], [17, 62], [9, 62], [11, 50], [10, 36]], S.l); g.poly([[30, 26], [32, 26], [38, 36], [37, 50], [39, 62], [31, 62], [33, 42]], S.d); g.poly([[13, 42], [24, 46], [35, 42], [34, 48], [24, 51], [14, 48]], S.l); g.line([[14, 48], [24, 51], [34, 48]], S.d); g.poly([[22, 43], [26, 43], [27, 49], [21, 49]], S.h); g.line([[24, 52], [24, 61]], S.d, S); g.line([[15, 53], [14, 61]], S.d, S); g.line([[29, 53], [31, 61]], S.x, S);
      g.poly([[8, 60], [13, 62], [10, 64]], P.green.m); }, at: d => ({ cloudcloak: [6, 21], feathercloak: [5, 18], nightcloak: [5, 12] })[d], size: d => ({ cloudcloak: 44, feathercloak: 38, nightcloak: 40 })[d], from: d => ({ cloudcloak: 8, feathercloak: 8, nightcloak: 0 })[d], front(g, d) { const S = MOSSY; const y = 0;
      g.poly([[17, 9 + y], [21, 5 + y], [28, 5 + y], [32, 9 + y], [32, 19 + y], [28, 26 + y], [21, 26 + y], [17, 19 + y]], S.m); g.poly([[17, 9 + y], [21, 5 + y], [26, 5 + y], [22, 11 + y], [21, 25 + y], [17, 19 + y]], S.l); g.poly([[29, 6 + y], [32, 9 + y], [32, 19 + y], [28, 26 + y], [27, 22 + y], [30, 15 + y]], S.d); g.line([[20, 15 + y], [23, 16 + y]], S.x); g.line([[26, 16 + y], [29, 15 + y]], S.x); g.line([[25, 15 + y], [25, 19 + y]], S.d); g.line([[23, 22 + y], [27, 22 + y]], S.x); g.poly([[15, 12 + y], [17, 11 + y], [17, 18 + y], [15, 17 + y]], S.m); g.poly([[32, 11 + y], [34, 12 + y], [34, 17 + y], [32, 18 + y]], S.d); g.dots([[33, 14 + y], [33, 15 + y], [34, 18 + y], [33, 18 + y]], P.green.m); g.line([[22, 5 + y], [27, 5 + y]], S.h); } }
};

/* ---------- where each one stands ---------- */
const at = {
  window: { town: 'saltmere', x: 544, base: 253, where: 'The bow window at the harbour office in Saltmere' },
  midwinter: { town: 'ironpeak', x: 353, base: 252, where: 'The trestle by the brewhouse in Cold Edge' },
  longtable: { town: 'hollow', x: 247, base: 316, where: 'The long table outside the inn at the Hollow Crown' },
  hooks: { town: 'emberfall', x: 96, base: 114, flat: 1, where: 'The two hooks on the town wall in Smeltham' },
  vane: { town: 'willowbrook', x: 519.5, base: 70, over: 146, flat: 1, where: 'The church spire in Withy Green' },
  crown: { town: 'hollow', x: 263, base: 144, where: 'The stone by the castle steps at the Hollow Crown' },
  scarecrow: { town: 'mossbarrow', x: 268, base: 66, where: 'The scarecrow in the ploughed field in Mossbarrow' },
  figurehead: { town: 'gloomfen', x: 577, base: 270, where: 'The carved lady at the end of the boardwalk in Mucklefen' },
  monk: { town: 'skyreach', x: 380, base: 158, where: 'The stone monk at the top of the stairs in Highstairs' }
};
for (const [id, a] of Object.entries(at)) { const o = DRAW[id]; a.w = o.w; a.h = o.h; a.y = a.base - o.h; a.cx = a.x + a.w / 2; a.cy = a.y + a.h / 2; a.bare = !!o.bare; }

const kept = {}, whole = (id, d) => { const key = id + ':' + (d || ''); if (kept[key]) return kept[key]; const o = DRAW[id], g = new G(o.w * 2, o.h * 2), pad = o.pad || 0, part = f => { const p = new G(g.w, g.h); f(p); inked(p); g.lay(p, 0, pad); };
  part(p => o.back(p)); if (d) { const [x, y] = typeof o.at === 'function' ? o.at(d) : o.at; g.lay(half(d, o.from ? o.from(d) : 0, o.size ? o.size(d) : 32), x, y + pad); } else if (o.bald) part(p => o.bald(p)); part(p => o.front(p, d)); return (kept[key] = g); };
const pics = {}, canvasOf = (id, d) => { const k = id + ':' + (d || ''); if (pics[k]) return pics[k]; const g = whole(id, d), c = document.createElement('canvas'); c.width = g.w; c.height = g.h; const x = c.getContext('2d'), im = x.createImageData(g.w, g.h); g.d.forEach((v, i) => { if (!v) return; const n = parseInt(v.slice(1), 16); im.data.set([n >> 16, n >> 8 & 255, n & 255, 255], i * 4); }); x.putImageData(im, 0, 0); return (pics[k] = { c, url: c.toDataURL(), w: g.w, h: g.h }); };
let hidden = null;
A.MADE = { at, whole,
  list: town => { const up = Q.madeShown ? Q.madeShown(town) : {}; return D.COMMISSIONS.filter(c => c.town === town && c.id !== hidden && (up[c.id] || at[c.id].bare)).map(c => c.id + ':' + (up[c.id] || '')); },
  without: (id, fn) => { hidden = id; try { return fn(); } finally { hidden = null; } },
  url: (id, d) => { const p = canvasOf(id, d), a = at[id]; return { url: p.url, w: p.w, h: p.h, x: a.x, y: a.y }; },
  stand: (K, list) => { for (const s of list || []) { const [id, d] = s.split(':'), a = at[id]; if (!a || a.town !== K.town) continue; const p = canvasOf(id, d); K.put((a.over || a.base) + .2, () => { if (!a.flat) K.shadow(a.x + a.w / 2, a.base - .5, a.w / 2, 2, .3); K.x.drawImage(p.c, K.sn(a.x), K.sn(a.y), a.w, a.h); }); } } };
})();
