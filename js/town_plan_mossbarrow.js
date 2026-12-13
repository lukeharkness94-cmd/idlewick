/* Idlewick: Mossbarrow from its own plan (owner, 13 Dec 2026: "Good, do the other six"; docs/town-identities.md).
   The market village, the busiest and most crowded town on the road: one big cobbled market square in the middle,
   ringed by two-storey half-timbered houses packed shoulder to shoulder, their upper floors jutting out and leaning over
   the street. Striped stalls fill the square; the inn hangs its sign on the north side, the seed merchant has sacks at
   the door, sheep and geese wait in the pens on the east side and a carthorse stands in its traces. Wheat and the
   windmill behind. Crowds, geese, sheep, two dogs; no hens. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.TOWN_ART || !A.TOWN_PLANS) return;
const { fixed, LW, LH } = A.townPx, { glue, shift, spr, setts } = A.TOWN_ART.kit, B = o => A.townBuilding(o);
const W = 640;

/* ---- the houses: two storeys of timber frame, the upper floor jettied out over the lower and leaning ---- */
const LIME = ['#e8dcc0', '#d8c8a0', '#e4c8a8', '#d4dcc0', '#ecd4bc', '#e0d4b0'], ROOF = [['tile', '#a8463a'], ['tile', '#b4583c'], ['thatch', '#b89848'], ['tile', '#9a4a3a'], ['thatch', '#a07e38']];
/* the upper part of a drawing moved over by dx (the lean), the lower part kept, and the jetty's shadow on the wall under it */
const lean = (b, cut, dx) => { const K = b.c.fineK || 1, w = LW(b.c) + 2, h = LH(b.c), c = document.createElement('canvas'); c.width = w * K; c.height = h * K; c.lw = w; c.lh = h; c.fineK = K;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(b.c, 0, cut * K, b.c.width, (h - cut) * K, K, cut * K, b.c.width, (h - cut) * K);
  x.drawImage(b.c, 0, 0, b.c.width, cut * K, (1 + dx) * K, 0, b.c.width, cut * K); x.fillStyle = 'rgba(12,8,20,.5)'; x.fillRect((1 + b.wx) * K, cut * K, (LW(b.c) - 2 * b.wx) * K, K);
  const out = shift(b, 1, 0); out.windows = b.windows.map(([a, y, ww, hh]) => [a + (y < cut ? 1 + dx : 1), y, ww, hh]); if (b.chimney) out.chimney = [b.chimney[0] + 1 + dx, b.chimney[1]];
  return Object.assign(out, { c, w, h, base: b.base, wx: b.wx + 1 }); };
const jetty = o => { const v = o.v || 0, wh = 22, b = B({ w: o.w, wh, ns: 12, fs: 4, storeys: 2, wall: ['timber', LIME[v % LIME.length]], roof: ROOF[(v >> 3) % ROOF.length], chimney: v & 1 ? 'l' : 'r', lit: !!o.lit, board: !!o.board, halfbeam: true, flowers: !!(v & 2), sign: o.sign });
  return lean(b, b.base - 12, [-1, 0, 1, 1, -1, 0][(v >> 5) % 6]); };
/* the inn: the biggest frame on the square, with its sign swinging from a bracket */
const signArt = () => spr('mbsign', 14, 18, s => { const ir = s.mat('#3a3436'), wd = s.mat('#6a4428'), gd = s.mat(fixed('#e0b040')), fr = s.mat('#ece0c4');
  s.line(0, 1, 13, 1, ir, 2); s.line(1, 2, 4, 1, ir, 1); s.line(3, 2, 3, 5, ir, 1); s.line(11, 2, 11, 5, ir, 1); s.rect(1, 5, 13, 11, wd); s.rect(2, 6, 11, 9, s.mat('#2a4a6a'), { flat: 2 });
  s.rect(5, 8, 5, 6, gd); s.rect(10, 9, 2, 3, gd, { flat: 2 }); s.rect(5, 7, 5, 2, fr, { flat: 4 }); });
const inn = o => { const b = jetty(Object.assign({}, o, { v: 3, sign: undefined })), sg = signArt(), c = glue([[b.c, 0, 0], [sg, LW(b.c) - 4, b.base - 30]], LW(b.c) + 10, LH(b.c)); return Object.assign({}, b, { c, w: LW(c) }); };
/* the seed merchant: sacks of seed and a barrow of grain at the door */
const sackArt = () => spr('mbsacks', 30, 10, s => { const sk = s.mat('#c8b080'), sk2 = s.mat('#a89060'), seed = s.mat('#d8c060'), bean = s.mat('#6a8a3a');
  for (const [x, m, top] of [[1, sk, seed], [8, sk2, bean], [15, sk, s.mat('#8a5a3a')], [22, sk2, seed]]) { s.ell(x + 3, 6, 3.4, 3.4, m); s.rect(x, 6, 7, 4, m); s.ell(x + 3, 4, 2.4, 1, top, { flat: 3 }); } });
const seeds = o => { const b = jetty(Object.assign({}, o, { v: 10, sign: '#5a8a3a' })), sk = sackArt(), c = glue([[b.c, 0, 0], [sk, 2, b.base - 8]], LW(b.c), LH(b.c) + 2); return Object.assign({}, b, { c, h: LH(c) }); };
Object.assign(A.TOWN_ART.arch, { jetty, inn, seeds });

/* ---- the market: stalls under striped awnings, each with its own goods; a carthorse in its traces ---- */
const GOODS = { apples: ['#c83a2a', '#e86a4a'], cabbage: ['#4a8a3a', '#8ac060'], bread: ['#c8904a', '#e8b878'], cheese: ['#e0c040', '#f8e080'], eggs: ['#f0ece0', '#ffffff'], wool: ['#e8e4dc', '#c8c0b0'] };
const mstallArt = (col, goods) => spr('mbstall' + col + goods, 28, 22, s => { const wd = s.mat('#6a4a2c'), aw = s.mat(col), wh = s.mat('#f0ece0'), tb = s.mat('#8a6038'), [g0, g1] = GOODS[goods], a = s.mat(g0), b = s.mat(g1);
  s.rect(2, 6, 2, 15, wd); s.rect(24, 6, 2, 15, wd); s.rect(1, 13, 26, 4, tb); s.rect(2, 17, 24, 3, s.mat('#4a3020'), { flat: 1 });
  for (let i = 0; i < 6; i++) { const x0 = 1 + i * 4.4; s.poly([[x0, 1], [x0 + 4.4, 1], [x0 + 4.4 + (i - 2.5) * .5, 8], [x0 + (i - 2.5) * .5, 8]], i % 2 ? wh : aw); }
  for (let i = 0; i < 6; i++) s.ell(3.5 + i * 4.4, 8.5, 2.2, 1.2, i % 2 ? wh : aw);
  for (let x = 4; x < 25; x += 3) { s.ell(x, 12.5, 1.4, 1.2, (x / 3) % 2 < 1 ? a : b); } });
const wagonArt = () => spr('mbwagon', 40, 20, s => { const hs = s.mat('#7a4a2a'), mane = s.mat('#3a2418'), cart = s.mat('#8a6038'), hay = s.mat('#d0a848'), wh = s.mat('#4a3020'), ir = s.mat('#5a5e6a');
  s.ell(8, 10, 6, 3.4, hs); s.rect(3, 11, 2, 6, hs); s.rect(11, 11, 2, 6, hs); s.rect(1, 3, 3, 8, hs); s.ell(2, 4, 2.2, 1.8, hs); s.line(3, 2, 6, 6, mane, 2); s.rect(13, 8, 1, 3, mane);
  s.line(13, 10, 18, 10, wd(s), 2); s.rect(18, 6, 20, 7, cart); s.ell(28, 5, 9, 3.6, hay); s.ell(22, 15, 3.4, 3.4, wh); s.ell(34, 15, 3.4, 3.4, wh); s.set(22, 15, ir, 3); s.set(34, 15, ir, 3); s.grain(hay, 4, .2); });
const wd = s => s.mat('#5e3c22');
Object.assign(A.TOWN_ART.props, {
  mstalls: (K, p) => { for (const [x, y, col, g] of p.at) K.put(y, () => { const c = mstallArt(col, g); K.shadow(x + 14, y - 1, 13, 2.5); K.blit(c, x, y - LH(c)); }); },
  wagon: (K, p) => K.put(p.y, () => { const c = wagonArt(); K.shadow(p.x + 20, p.y - 1, 18, 2.5); K.blit(c, p.x, p.y - LH(c)); })
});
A.TOWN_ART.ground.msquare = (K, b) => { const [X, Y, w, h] = A.TOWN_ART.kit.band(K, b); setts(K, X, Y, w, h, b.col || '#7a7058'); K.f('rgba(6,8,14,.25)', X, Y, w, 2); };

/* ---- the plan ---- */
A.TOWN_PLANS.mossbarrow = {
  bands: [{ k: 'grass', y0: 0, col: '#3c5428', flowers: .6 }, { k: 'wbfields', y0: 0, y1: 98, kinds: ['wheat', 'wheat', 'furrow', 'wheat', 'greens', 'wheat'], pw: 90 },
    { k: 'msquare', y0: 142, y1: 158, col: '#6e6a5e' }, { k: 'msquare', y0: 274, y1: 290, col: '#6e6a5e' }, { k: 'msquare', x0: 124, y0: 158, x1: 140, y1: 274, col: '#6e6a5e' }, { k: 'msquare', x0: 500, y0: 158, x1: 516, y1: 274, col: '#6e6a5e' },
    { k: 'msquare', x0: 140, y0: 158, x1: 500, y1: 274, col: '#7e7660' }, { k: 'grass', x0: 518, y0: 222, x1: 640, y1: 272, col: '#4a5a30' }],
  rows: [{ t: 'jetty', base: 140, x0: 0, x1: 640, w: [22, 30], gaps: [[296, 342], [376, 436]] },
    { t: 'jetty', base: 206, x0: 0, x1: 122, w: [22, 30] }, { t: 'jetty', base: 206, x0: 518, x1: 640, w: [22, 30] },
    { t: 'jetty', base: 340, x0: 0, x1: 640, w: [22, 30], gaps: [[152, 202], [292, 352]] }],
  plots: [{ t: 'inn', x: 382, base: 140, w: 42 }, { t: 'seeds', x: 160, base: 340, w: 32 }],
  props: [{ t: 'mstalls', at: [[150, 200, '#b0402e', 'apples'], [196, 200, '#3a6ab0', 'bread'], [242, 202, '#d8a030', 'cheese'], [352, 200, '#4a8a3a', 'cabbage'], [398, 202, '#8a4a9a', 'eggs'], [444, 200, '#b0402e', 'wool'],
      [150, 268, '#3a6ab0', 'cabbage'], [300, 268, '#d8a030', 'apples'], [350, 268, '#4a8a3a', 'eggs'], [460, 268, '#8a4a9a', 'cheese']] },
    { t: 'wagon', x: 222, y: 270 }, { t: 'fence', x0: 520, x1: 638, y: 228 }, { t: 'fence', x0: 520, x1: 638, y: 272 }, { t: 'barrels', x: 104, y: 160, n: 2 }, { t: 'crates', x: 470, y: 296, n: 2 }, { t: 'hay', at: [[600, 250], [612, 262]] }],
  landmark: { kind: 'windmill', x: 560, base: 108 },
  sites: { market: [196, 216], moss_pond: [416, 220], moss_hall: [304, 104], moss_tannery: [44, 226], moss_windmill: [70, 56], moss_granary: [220, 56] }, spare: [[460, 56]],
  house: { x: 300, base: 340, w: 32, look: { style: 'jetty', w: 32, v: 12 } },
  bell: { x: 476, y: 162, w: 16, h: 24 },
  lamps: [[118, 160], [520, 160], [118, 292], [520, 292], [290, 160]],
  traps: [[30, 92], [330, 92], [600, 120]],
  folk: { at: [[180, 216], [232, 212], [282, 216], [330, 213], [380, 215], [430, 212], [172, 236], [300, 238], [450, 240], [330, 182], [262, 178], [214, 244], [392, 244], [160, 150]], n: [6, 14] },
  walk: [[[4, 150], [636, 150]], [[4, 282], [636, 282]], [[132, 150], [132, 282]], [[508, 150], [508, 282]], [[132, 214], [508, 214]], [[4, 150], [132, 150], [132, 214], [508, 214], [508, 282], [636, 282]]],
  pens: [[524, 632, 244]],
  life: { hens: false, cats: [[20, 110, 212]], dogs: [[150, 330, 290, '#8a5a30'], [360, 600, 290, '#c8b89a']], geese: [[524, 630, 262], [380, 470, 262]], crabs: [], gulls: 0, ravens: 0, goats: [] },
  style: { fields: false },
  clear: [[0, 142, W, 16], [0, 274, W, 16], [124, 142, 16, 148], [500, 142, 16, 148], [124, 206, 392, 16], [476, 162, 16, 24]]
};
})();
