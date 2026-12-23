/* Idlewick: Withy Green from its own plan (owner, 13 Dec 2026: "Good, do the other six"; docs/town-identities.md).
   A hamlet, small and spread out: more fields than houses and a dirt lane rather than streets. Low one-storey thatched
   cottages with vegetable gardens behind picket fences, the green with its well, the bakery with its clay oven, a small
   smithy, the mill on its pond and the church with its empty belfry. Hens, ducks on the mill pond, a sheepdog by the
   sheep, cats on the garden walls.
   The opening (js/intro.js) is played here, so the hamlet keeps the old layout's bones: walkers on rows 162 and 244,
   the bell post at the corner of the green, the house plot and every site where they always stood. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.TOWN_ART || !A.TOWN_PLANS) return;
const { Spr, fixed, memo, GLASS, DARK_GLASS, LW, LH } = A.townPx, { glue, shift, spr } = A.TOWN_ART.kit, B = o => A.townBuilding(o);
const W = 640;

/* ---- the cottages: low, one storey, a heavy hipped thatch, and a garden in front behind a white picket fence ---- */
const WALLS = [['plaster', '#e4d8b8'], ['timber', '#d6c49c'], ['stone', '#8a8478'], ['plaster', '#dccca4'], ['timber', '#cbb48c']];
const THATCH = ['#b08a40', '#a8843c', '#bc9448', '#9e7c38'];
const gardenArt = (w, gd, dx, v) => spr(`wbg:${w}:${gd}:${dx}:${v}`, w, gd + 1, s => {
  const soil = s.mat('#5a4028'), path = s.mat('#a89878'), pk = s.mat('#ece6d4', { cool: '#4a4a6a' }), leaf = s.mat('#4a7a3a'), cab = s.mat('#6aa050'), carrot = s.mat(fixed('#e07a30')), fl = [s.mat('#c86a8a'), s.mat('#e8d060'), s.mat('#8a5aa8')];
  const L = 2, R = w - 3, bot = gd - 2; s.rect(L + 1, 0, R - L - 1, bot, soil, { flat: 1 }); s.rect(dx - 1, 0, 3, bot + 2, path, { flat: 3 });
  for (let y = 1, row = 0; y < bot; y += 3, row++) for (let x = L + 3; x < R - 1; x += 3) { if (x >= dx - 3 && x <= dx + 3) continue; const k = (v + row) % 3;
    if (k === 0) s.ell(x, y + .5, 1.2, 1, cab); else if (k === 1) { s.set(x, y, leaf, 3); s.set(x, y + 1, carrot, 2); } else { s.set(x, y + 1, leaf, 2); s.set(x, y, fl[(x + row) % 3], 3); } }
  for (let x = 1; x < w - 1; x += 2) if (x < dx - 2 || x > dx + 2) s.rect(x, bot - 1, 1, 3, pk);
  s.line(1, bot, dx - 3, bot, pk, 2); s.line(dx + 3, bot, w - 2, bot, pk, 2);
  for (let y = 0; y < bot; y += 2) { s.set(1, y, pk, 3); s.set(w - 2, y, pk, 1); } });
const cottage = o => { const v = o.v || 0, b = B({ w: o.w, wh: 12, ns: 11, fs: 4, roof: ['thatch', THATCH[v % 4]], wall: o.wall || WALLS[(v >> 2) % WALLS.length], hip: true, chimney: v & 1 ? 'l' : 'r', lit: !!o.lit, board: !!o.board, flowers: true, dormer: o.w > 36 && !!(v & 8) });
  const gd = o.garden === false ? 0 : o.garden || 9, out = Object.assign(shift(b, 0, 0), { base: b.base, wx: b.wx });
  if (!gd) return Object.assign(out, { c: b.c, w: LW(b.c), h: LH(b.c) });
  const g = gardenArt(LW(b.c), gd, b.door[0], v), c = glue([[b.c, 0, 0], [g, 0, b.base]], LW(b.c), b.base + LH(g)); return Object.assign(out, { c, w: LW(c), h: LH(c) }); };

/* ---- the bakery: a tiled cottage by the green with a beehive clay oven at its end, warm all day ---- */
const ovenArt = lit => spr('wboven' + (lit ? 1 : 0), 17, 17, s => { const clay = s.mat('#b8784a'), st = s.mat('#7a7480'), hole = s.mat(fixed('#1a0e0a')), fire = s.mat(fixed('#ff9a3a')), log = s.mat('#6a4428');
  s.rect(1, 11, 15, 5, st); s.ell(8.5, 9, 7, 6.5, clay); s.rect(6, 1, 3, 3, st); s.ell(8.5, 12, 3, 2.6, hole); s.rect(5.5, 12, 6, 3, hole, { flat: 1 }); if (lit) { s.rect(7, 13, 3, 2, fire, { flat: 3 }); s.set(8, 12, fire, 4); }
  s.courses(st, 2, 4); s.grain(clay, 3, .1); for (const [x, y] of [[0, 15], [2, 14], [14, 15]]) s.rect(x, y, 3, 1, log); });
const bakery = o => { const b = B({ w: o.w, wh: 14, ns: 12, fs: 4, roof: ['tile', '#a8463a'], wall: ['plaster', '#ece0c4'], chimney: 'r', lit: !!o.lit, board: !!o.board, sign: '#d8a040', flowers: true });
  const ov = ovenArt(!!o.lit), dx = 13, c = glue([[ov, 0, b.base - 16], [b.c, dx, 0]], LW(b.c) + dx, LH(b.c)), out = shift(b, dx, 0);
  if (o.lit) out.lamps.push([8, b.base - 4, '#ff9a3a']); return Object.assign(out, { c, w: LW(c), h: LH(c), base: b.base, wx: b.wx + dx }); };

/* ---- the smithy: a small stone shop with an open lean-to on its side, the hearth glowing under it ---- */
const leanArt = lit => spr('wblean' + (lit ? 1 : 0), 20, 22, s => { const sl = s.mat('#4a505e'), wd = s.mat('#5e3c22'), dk = s.mat(fixed('#221a1e')), st = s.mat('#6a6a74'), fire = s.mat(fixed('#ff8a2a')), ir = s.mat('#4a4e5a');
  s.rect(0, 8, 17, 13, dk, { flat: 1 }); s.poly([[0, 3], [19, 7], [19, 10], [0, 6]], sl); s.edges(sl); s.rect(16, 9, 2, 12, wd); s.rect(1, 13, 7, 7, st); s.rect(2, 13, 5, 2, lit ? fire : dk, { flat: lit ? 3 : 1 });
  s.rect(10, 16, 5, 1, ir); s.rect(11, 17, 3, 3, ir); s.rect(9, 20, 7, 1, wd); s.courses(st, 2, 3); });
const smithy = o => { const b = B({ w: o.w, wh: 12, ns: 9, fs: 3, roof: ['slate', '#4a505e'], wall: ['stone', '#7a7c8a'], chimney: 'l', lit: !!o.lit, board: !!o.board });
  const ln = leanArt(!!o.lit), x0 = LW(b.c) - 3, c = glue([[b.c, 0, 0], [ln, x0, b.base - 21]], x0 + 20, LH(b.c)), out = shift(b, 0, 0);
  if (o.lit) out.lamps.push([x0 + 5, b.base - 7, '#ff8a2a']); return Object.assign(out, { c, w: LW(c), h: LH(c), base: b.base, wx: b.wx }); };

/* ---- the mill: two storeys of stone under thatch and a waterwheel turning into the pond ---- */
const wheelArt = () => spr('wbwheel', 16, 18, s => { const wd = s.mat('#6a4a2c'), dk = s.mat('#3e2a18');
  s.ell(8, 9, 7.4, 7.4, wd); s.ell(8, 9, 5.4, 5.4, dk); s.ell(8, 9, 1.6, 1.6, wd); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; s.line(8, 9, 8 + Math.cos(a) * 6.6, 9 + Math.sin(a) * 6.6, wd, k % 2 ? 2 : 3); } });
const mill = o => { const b = B({ w: o.w, wh: 20, ns: 11, fs: 4, roof: ['thatch', '#a8843c'], wall: ['stone', '#8a8478'], chimney: 'l', storeys: 2, lit: !!o.lit, board: !!o.board });
  const wl = wheelArt(), x0 = LW(b.c) - 5, c = glue([[b.c, 0, 0], [wl, x0, b.base - 13]], x0 + 16, b.base + 6), out = shift(b, 0, 0); return Object.assign(out, { c, w: LW(c), h: LH(c), base: b.base, wx: b.wx }); };

Object.assign(A.TOWN_ART.arch, { thatch: cottage, bakery, smithy, mill });

/* ---- the church: a long stone nave and a square tower whose belfry stands open and empty ---- */
A.TOWN_ART.landmark.church = () => memo('lm:church', () => {
  const nave = B({ w: 54, wh: 18, ns: 14, fs: 5, roof: ['slate', '#46505e'], wall: ['stone', '#8a8a92'], lit: true, door: 6 }), base = 78;
  const tw = spr('wbtower', 28, 80, s => { const st = s.mat('#8e8e96'), sl = s.mat('#3e4654'), dk = s.mat(fixed('#14101a')), gl = s.mat(GLASS), wd = s.mat('#5a3a24'), gold = s.mat(fixed('#e0b040'));
    s.rect(3, 22, 22, 56, st); s.courses(st, 3, 6, 3, 22, 25, 78); s.grain(st, 5, .06);
    s.poly([[1, 23], [14, 3], [27, 23]], sl); s.edges(sl); s.line(14, 0, 14, 4, gold, 3); s.line(12, 1, 16, 1, gold, 2);
    s.rect(9, 30, 10, 11, dk, { flat: 1 }); s.ell(13.5, 30, 5, 3, dk, { flat: 1 }); s.rect(8, 41, 12, 1, st, { flat: 3 }); /* the belfry: open, and nothing in it */
    s.rect(12, 50, 4, 8, gl); s.ell(13.5, 50, 2, 2, gl); s.rect(10, 68, 8, 10, wd); s.ell(13.5, 68, 4, 2.5, wd); s.set(16, 73, gold, 3); });
  const ny = base - nave.base, w = 26 + LW(nave.c), c = glue([[nave.c, 24, ny], [tw, 0, base - 78]], w, base + 2);
  return { c, w, h: base + 2 }; });

/* ---- the fields behind the hamlet: strips of wheat, greens, furrows and pumpkins between hedgerows (b.kinds: Mossbarrow's
   are mostly wheat) ---- */
A.TOWN_ART.ground.wbfields = (K, b) => { const { f, FQ, TK, rnd, put, blit } = K, dirt = '#5e4630', kinds = b.kinds || ['greens', 'wheat', 'furrow', 'pumpkin', 'wheat', 'greens', 'fallow'];
  let px = -6; for (let k = 0; px < W; k++) { const pw = (b.pw || 70) + Math.floor(rnd() * 46), kind = kinds[k % kinds.length], y0 = b.y0 + 4 + (k % 2) * 3, ph = b.y1 - y0 - 8;
    f('#3e2e20', px, y0, pw, ph); f(dirt, px + 1, y0 + 1, pw - 2, ph - 2);
    for (let r = y0 + 3; r < y0 + ph - 3; r += kind === 'wheat' ? 3 : 5) for (let q = px + 3; q < px + pw - 3; q += kind === 'wheat' ? FQ : 1) {
      if (kind === 'wheat') { const v = A.townPx.hash2(Math.round(q * TK), r); f(v > .5 ? '#a48838' : '#86682a', q, r, FQ, 2); if (v > .86) f('#c8aa5a', q, r - 1, FQ, 1); }
      else if (kind === 'greens') { if ((q - px) % 5 === 0) { f('#22381e', q - 1, r, 4, 3); f('#467a38', q, r, 3, 2); f('#6aa050', q, r, 1, 1); if (TK > 1) f('#8ac060', q, r, FQ, FQ); } }
      else if (kind === 'pumpkin') { if ((q - px) % 7 === 0) { f('#2a1c14', q - 1, r, 5, 4); f('#b05e26', q, r, 3, 3); f('#d8884a', q, r, 1, 1); f('#4a7a3a', q + 1, r - 1, 1, 1); } }
      else if (kind === 'fallow') { if ((q - px) % 3 === 0) f(A.townPx.hash2(q, r) > .5 ? '#4a6a34' : '#3a5a2c', q, r, 2, 2); }
      else if ((r - y0) % 5 === 3) f('#3e2e20', q, r, 1, 1); }
    const hx = px, hw = pw, hy = b.y1 - 2; put(hy + 2, () => { for (let q = hx; q < hx + hw; q += 9) blit(A.townPx.bush('#33582e', q % 2), q - 4, hy - 10); });
    if (kind === 'wheat' && rnd() < .7) { const hx2 = px + 10 + rnd() * (pw - 30), hy2 = y0 + 8 + rnd() * (ph - 26); put(hy2 + 11, () => blit(A.townPx.hay(), hx2, hy2)); }
    px += pw + 8; } };

/* ---- the plan ---- */
A.TOWN_PLANS.willowbrook = {
  bands: [{ k: 'grass', y0: 0, col: '#2f5434', flowers: 1.2 }, { k: 'wbfields', y0: 0, y1: 100 }, { k: 'grass', x0: 6, y0: 66, x1: 104, y1: 100, col: '#3a6038' },
    { k: 'dirt', y0: 152, y1: 172, col: '#6a5236', verge: '#3e5e34', edge: '#3a5a30' }, { k: 'grass', x0: 210, y0: 174, x1: 410, y1: 234, col: '#36603a', flowers: 2.4 }, /* the green */
    { k: 'dirt', y0: 236, y1: 254, col: '#6a5236', edge: '#3a5a30' }, { k: 'pond', cx: 560, cy: 328, rx: 56, ry: 22, lilies: [[-30, -4], [-12, 8], [20, -6], [34, 6]] }],
  rows: [{ t: 'thatch', base: 148, x0: 4, x1: 500, w: [26, 34], space: [40, 76], gaps: [[140, 192], [448, 498]], o: { garden: false } },
    { t: 'thatch', base: 226, x0: 64, x1: 636, w: [26, 34], space: [12, 26], gaps: [[140, 212], [262, 410], [410, 454], [562, 610]], o: { garden: 8 } },
    { t: 'thatch', base: 300, x0: 50, x1: 500, w: [26, 34], space: [16, 30], gaps: [[170, 214], [284, 328], [430, 474]] }],
  plots: [{ t: 'bakery', x: 362, base: 226, w: 34 }, { t: 'smithy', x: 8, base: 300, w: 26 }, { t: 'mill', x: 588, base: 300, w: 28 }],
  props: [{ t: 'fence', x0: 8, x1: 104, y: 70 }, { t: 'fence', x0: 8, x1: 104, y: 100 },
    { t: 'trees', kind: 'oak', at: [[110, 108, 1], [600, 106, 0], [412, 110, 1], [196, 112, 0], [16, 360, 1], [120, 352, 0], [236, 358, 1], [330, 354, 0], [430, 360, 1]] },
    { t: 'bushes', at: [[60, 232, 1], [454, 232, 0], [612, 234, 1], [100, 318, 0], [300, 320, 1], [468, 318, 0]] },
    { t: 'graves', at: [[600, 136, 1], [614, 140, 0], [626, 134, 1]] }, { t: 'washline', x: 160, y: 334, n: 3 }, { t: 'hay', at: [[380, 336], [396, 342]] }],
  landmark: { kind: 'church', x: 512, base: 146 },
  sites: { well: [304, 192], inn: [28, 196], forge: [176, 268], garden: [416, 196], library: [436, 268], watchtower: [148, 114], bell: [570, 196], lamps: [290, 268], star: [456, 114] },
  spare: [[36, 268]],
  house: { x: 150, base: 228, w: 44, look: { style: 'thatch', w: 44, v: 6, garden: false } },
  bell: { x: 270, y: 166, w: 16, h: 24 },
  lamps: [[124, 176], [430, 176], [250, 258], [520, 258]],
  traps: [[30, 96], [250, 96], [470, 96]],
  folk: { at: [[318, 232], [292, 230], [220, 180], [470, 178], [560, 258], [120, 256]], n: [2, 5] },
  walk: [[[4, 162], [630, 162]], [[4, 244], [630, 244]]],
  yards: [[20, 160, 320, 334], [330, 420, 318, 330]], pens: [[12, 96, 82]], ponds: [[548, 328, 40]],
  life: { cats: [[70, 130, 232], [470, 540, 308]], dogs: [[14, 120, 110, '#2a2628']], crabs: [], gulls: 0, ravens: 0, goats: [] },
  clear: [[0, 152, W, 20], [0, 236, W, 18], [270, 166, 16, 24]]
};
})();
