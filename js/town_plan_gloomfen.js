/* Idlewick: Mucklefen from its own plan (owner, 13 Dec 2026: "Good, do the other six"; docs/town-identities.md).
   The marsh town stands on the water: boardwalks instead of cobbles and nothing on dry ground. Huts on stilts along
   three boardwalks joined by crossings; the eel smokehouse with its racks and smoking louvres, the apothecary hung with
   drying herbs, the ferry raft on its rope across the channel, and out on its own islet the witch's crooked tower.
   Frogs, a heron, fireflies and one black cat; no dogs, no hens. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.TOWN_ART || !A.TOWN_PLANS) return;
const { fixed, memo, Spr, GLASS, LW, LH } = A.townPx, { glue, shift, spr, band } = A.TOWN_ART.kit, B = o => A.townBuilding(o);
const W = 640, ST = 5;

/* ---- the huts: plank and log walls under moss or reed thatch, raised on stilts with a ladder down to the boardwalk ---- */
const WALLS = [['plank', '#6a5a40'], ['plank', '#5a4c36'], ['log', '#5e4a32'], ['plank', '#74644a']], ROOFS = [['moss', '#4e6a36'], ['thatch', '#6a6438'], ['moss', '#3e5a30'], ['thatch', '#7a6a3a']];
const ladderArt = h => spr('gfladder' + h, 5, h + 2, s => { const wd = s.mat('#6a4a2c'); s.rect(0, 0, 1, h + 1, wd); s.rect(4, 0, 1, h + 1, wd); for (let y = 1; y < h + 1; y += 2) s.rect(1, y, 3, 1, wd, { flat: 3 }); });
/* each hut stands on its own height of stilts (4 to 8), so no two rooflines in a row agree */
const stilt = o => { const v = o.v || 0, st = o.st > 1 ? o.st : ST - 1 + ((v >> 4) % 5), b = B({ w: o.w, wh: 12, ns: 10 + ((v >> 6) % 3), fs: 4, roof: ROOFS[v % 4], wall: WALLS[(v >> 2) % 4], stilts: st, chimney: v & 1 ? 'l' : 'r', lit: !!o.lit, board: !!o.board, sign: o.sign, flowers: false });
  const ld = ladderArt(st), c = glue([[b.c, 0, 0], [ld, b.door[0] - 2, b.base]], LW(b.c), LH(b.c)); return Object.assign(shift(b, 0, 0), { c, w: LW(c), h: LH(c), base: b.base + st, wx: b.wx, st }); };
/* the apothecary: a hut like the others, crooked, hung with bundles of drying herbs and a green lamp by the door */
const herbsArt = w => spr('gfherbs' + w, w, 7, s => { const tw = s.mat('#8a7a5a'), cols = ['#5a8a3a', '#8a6a9a', '#a8a040', '#4a7a5a', '#b86a4a'].map(c => s.mat(c));
  s.line(0, 0, w - 1, 0, tw, 2); for (let x = 2, i = 0; x < w - 2; x += 4, i++) { s.line(x, 1, x, 2, tw, 1); s.ell(x, 4, 1.4, 2.4, cols[i % 5]); } });
const apothecary = o => { const b = stilt(Object.assign({}, o, { v: 6, sign: '#6aa050' })), hb = herbsArt(LW(b.c) - 6), y = b.base - b.st - 13, c = glue([[b.c, 0, 0], [hb, 3, y]], LW(b.c), LH(b.c));
  b.lamps.push([b.door[0] + 5, b.base - b.st - 9, '#b8f088']); return Object.assign(b, { c }); };
/* the eel smokehouse: a long low tarred shed under turf, two louvres smoking, eels hung on the rack outside */
const smokeArt = (w, lit) => spr('gfsmoke' + w + (lit ? 1 : 0), w + 4, 34, s => { const tar = s.mat('#2e2a26'), turf = s.mat('#4a5a2e'), lv = s.mat('#5a4a36'), dk = s.mat(fixed('#120e0c')), eel = s.mat('#6a6a4a'), wd = s.mat('#6a4a2c'), gl = s.mat(lit ? GLASS : ['#0c0e16', '#161a26', '#20283a', '#3a4a64', '#5a6c88']);
  s.rect(2, 16, w, 13, tar); for (let x = 2; x < w + 2; x += 3) s.line(x, 16, x, 28, tar, 1); s.poly([[0, 17], [6, 6], [w - 4, 6], [w + 3, 17]], turf); s.grain(turf, 2, .2);
  for (const lx of [Math.round(w * .3), Math.round(w * .7)]) { s.rect(lx, 2, 6, 5, lv); s.rect(lx + 1, 3, 4, 2, dk, { flat: 1 }); s.poly([[lx - 1, 2], [lx + 3, 0], [lx + 7, 2]], turf); }
  s.rect(Math.round(w / 2) - 2, 21, 5, 8, dk, { flat: 1 }); s.rect(6, 20, 4, 3, gl);
  s.rect(w - 2, 18, 1, 11, wd); s.rect(w + 2, 18, 1, 11, wd); s.line(w - 2, 18, w + 2, 18, wd, 3); for (let i = 0; i < 3; i++) s.line(w - 1 + i * 1.4, 19, w - 1 + i * 1.4, 24 + (i % 2) * 2, eel, 2); });
const smokehut = o => { const c = smokeArt(o.w, !!o.lit), lx = [Math.round(o.w * .3), Math.round(o.w * .7)];
  return { c, w: LW(c), h: LH(c), base: 29, wx: 2, windows: o.lit ? [[6, 20, 4, 3]] : [], chimney: o.lit ? [lx[0] + 3, 1] : null, door: [Math.round(o.w / 2), 29], lamps: [] }; };
Object.assign(A.TOWN_ART.arch, { stilt, apothecary, smokehut });

/* ---- the witch's tower: stacked rings of stone and timber, each a little off the one below, under a bent hat ---- */
A.TOWN_ART.landmark.witchtower = () => memo('lm:witchtower', () => { const w = 44, h = 104, s = new Spr(w, h), st = s.mat('#5a5462'), tb = s.mat('#4a3a2e'), rf = s.mat('#2e2a3e'), mud = s.mat('#3a3424'),
    gl = s.mat(fixed('#b8f088')), dk = s.mat(fixed('#0e0c12')), cl = s.mat('#4a4a3a'), moss = s.mat('#4a6a36');
  s.ell(22, 98, 20, 5, mud); s.ell(22, 97, 17, 3.6, moss, { flat: 2 });
  let cx = 22; const lean = [0, 1, 1, 2, 1, 2];
  for (let i = 0; i < 6; i++) { const y = 94 - (i + 1) * 11, ww = 16 - i; cx += lean[i]; s.rect(cx - ww / 2, y, ww, 11, i % 2 ? tb : st); if (i % 2) for (let x = Math.round(cx - ww / 2); x < cx + ww / 2; x += 3) s.line(x, y, x, y + 10, tb, 1); }
  s.courses(st, 3, 5); s.grain(st, 7, .08);
  const top = 94 - 66; s.poly([[cx - 12, top + 2], [cx + 12, top + 2], [cx + 4, top - 14], [cx + 10, top - 22], [cx + 14, top - 20], [cx + 5, top - 12]], rf); s.edges(rf); s.line(cx - 12, top + 2, cx + 12, top + 2, rf, 1);
  s.rect(cx - 2, top + 10, 4, 5, gl, { flat: 3 }); s.rect(cx - 4, 50, 3, 4, gl, { flat: 3 }); s.rect(20, 86, 5, 8, dk, { flat: 1 }); s.ell(22.5, 86, 2.5, 1.6, dk, { flat: 1 });
  s.ell(34, 92, 4, 3, cl); s.ell(34, 90, 3, 1, s.mat(fixed('#7ac060')), { flat: 3 });
  s.outline(); return { c: s.canvas(), w, h, lamps: [[cx, top + 12], [cx - 3, 52], [34, 89]] }; });

/* ---- the fen: open water with mud islets and reed beds; boardwalks of planks on posts; the ferry on its rope ---- */
Object.assign(A.TOWN_ART.ground, {
  islets: (K, p) => { const { f, FQ, rnd } = K; for (const [cx, cy, rx, ry] of p.at) for (let y = -ry; y <= ry; y += FQ) { const k = 1 - (y * y) / (ry * ry); if (k <= 0) continue; const hw = rx * Math.sqrt(k) + Math.sin(y * 1.7 + cx) * 1.2;
      f(y > ry - 1.5 ? '#1e2a1c' : '#2c3a26', cx - hw, cy + y, hw * 2, FQ); if (y < ry - 2 && rnd() < .35) f(rnd() < .5 ? '#3e5030' : '#24301e', cx - hw + rnd() * hw * 2, cy + y, 2, FQ); } },
  boardwalk: (K, b) => { const { f, FQ, TK } = K, [X, Y, w, h] = band(K, b), vert = h > w, wood = '#7a5e3e', dk = '#3e2c1c', lt = '#9a7a52';
    f('rgba(6,10,14,.45)', X + 1, Y + 2, w, h); f(dk, X, Y, w, h);
    if (!vert) { for (let q = X; q < X + w; q += 3) { const v = A.townPx.hash2(q, Y); f(v > .85 ? '#6a4e32' : wood, q, Y + 1, 2, h - 2); f(lt, q, Y + 1, TK > 1 ? FQ : 1, h - 2); if (v > .7 && TK > 1) f(dk, q + 1, Y + 2 + v * (h - 4), FQ, FQ); }
      for (let q = X + 4; q < X + w; q += 22) { f(dk, q, Y + h, 2, 3); f('#5a4230', q, Y + h, 1, 2); } }
    else { for (let y = Y; y < Y + h; y += 3) { f(wood, X + 1, y, w - 2, 2); f(lt, X + 1, y, w - 2, TK > 1 ? FQ : 1); } for (let y = Y + 6; y < Y + h; y += 22) { f(dk, X - 1, y, 1, 3); f(dk, X + w, y, 1, 3); } } },
  deck: (K, p) => { for (const [X, Y, w, h] of p.at) A.TOWN_ART.ground.boardwalk(K, { x0: X, y0: Y, x1: X + w, y1: Y + h }); }
});
const ferryArt = () => spr('gfferry', 40, 14, s => { const wd = s.mat('#7a5e3e'), dk = s.mat('#4a3422'), pole = s.mat('#a8865a'), rp = s.mat('#c8b890');
  s.rect(2, 7, 36, 5, wd); for (let x = 3; x < 38; x += 3) s.line(x, 7, x, 11, dk, 1); s.rect(2, 12, 36, 1, dk); s.line(30, 0, 24, 11, pole, 3); s.line(0, 5, 39, 5, rp, 2); s.rect(8, 4, 2, 4, dk); s.rect(30, 4, 2, 4, dk); });
Object.assign(A.TOWN_ART.props, {
  ferry: (K, p) => { K.put(p.y, () => { const { f } = K; f('#c8b890', p.x0, p.y - 9, p.x1 - p.x0, 1); f('rgba(10,10,20,.4)', p.x0, p.y - 8, p.x1 - p.x0, 1); f('#3e2c1c', p.x1, p.y - 12, 2, 6); const c = ferryArt(); K.blit(c, p.x, p.y - LH(c)); f('rgba(200,240,255,.25)', p.x + 2, p.y, 36, 1); }); },
  racks: (K, p) => { for (const [x, y] of p.at) K.put(y, () => { const { f } = K; f('#2a1c14', x - 1, y - 12, 2, 13); f('#2a1c14', x + 13, y - 12, 2, 13); f('#6a4a2c', x, y - 11, 1, 11); f('#6a4a2c', x + 14, y - 11, 1, 11); f('#4a3422', x - 1, y - 12, 16, 1);
    for (let i = 0; i < 5; i++) { f('#3a3a2e', x + 1 + i * 3, y - 11, 1, 6 + (i % 2) * 2); f('#7a7a5a', x + 1 + i * 3, y - 11, 1, 2); } }); }
});

/* ---- the plan ---- */
const ISLETS = [[60, 40, 40, 14], [250, 30, 46, 12], [420, 46, 34, 10], [580, 92, 30, 9], [200, 150, 26, 7], [470, 236, 30, 8], [120, 236, 24, 7], [560, 330, 40, 10], [300, 344, 36, 8]];
A.TOWN_PLANS.gloomfen = {
  bands: [{ k: 'water', y0: 0, col: '#1e3a34', foam: false, meta: false }, { k: 'islets', at: ISLETS },
    { k: 'deck', at: [[146, 96, 40, 12], [416, 96, 40, 12], [226, 180, 40, 10], [466, 180, 40, 10], [176, 330, 40, 8], [426, 330, 40, 8], [376, 228, 22, 10], [196, 262, 44, 8], [36, 180, 64, 10], [416, 262, 40, 8]] },
    { k: 'boardwalk', y0: 110, y1: 121 }, { k: 'boardwalk', y0: 190, y1: 201 }, { k: 'boardwalk', x0: 56, y0: 270, x1: 604, y1: 281 },
    { k: 'boardwalk', x0: 96, y0: 121, x1: 104, y1: 190 }, { k: 'boardwalk', x0: 326, y0: 201, x1: 334, y1: 270 }, { k: 'boardwalk', x0: 536, y0: 121, x1: 544, y1: 270 }],
  rows: [{ t: 'stilt', base: 109, x0: 4, x1: 540, w: [24, 32], space: [22, 46], gaps: [[140, 192], [410, 462]] },
    { t: 'stilt', base: 189, x0: 110, x1: 636, w: [24, 32], space: [20, 40], gaps: [[220, 272], [460, 512], [526, 552]] },
    { t: 'stilt', base: 269, x0: 60, x1: 600, w: [24, 30], space: [22, 44], gaps: [[190, 246], [320, 342], [410, 466]] }],
  plots: [{ t: 'smokehut', x: 40, base: 189, w: 52 }, { t: 'apothecary', x: 424, base: 269, w: 30 }],
  props: [{ t: 'reeds', at: [[20, 30], [90, 50], [230, 22], [280, 40], [400, 52], [440, 40], [10, 150], [180, 156], [250, 160], [600, 160], [140, 240], [480, 244], [20, 300], [120, 310], [260, 320], [360, 300], [500, 300], [620, 310], [590, 340], [330, 356], [40, 350]] },
    { t: 'racks', at: [[340, 104], [610, 186], [290, 266]] }, { t: 'ferry', x: 60, y: 344, x0: 0, x1: 150 }, { t: 'shrooms', at: [[46, 44], [262, 34], [574, 96]] },
    { t: 'trees', kind: 'fen', at: [[40, 46, 1], [236, 36, 0], [410, 54, 0], [110, 238, 0]] }],
  landmark: { kind: 'witchtower', x: 556, base: 100 },
  sites: { lanterns: [150, 66], fen_herbary: [420, 66], fen_stilthouse: [230, 150], fen_shrine: [470, 150], fen_boardwalk: [180, 300], fen_eelweir: [430, 300] }, spare: [[300, 66]],
  house: { x: 200, base: 269, w: 30, look: { style: 'stilt', w: 30, v: 9 } },
  bell: { x: 380, y: 210, w: 16, h: 24 },
  lamps: [[60, 121], [300, 121], [500, 121], [160, 201], [420, 201], [620, 201], [120, 281], [380, 281], [560, 281]],
  traps: [[20, 260], [380, 352], [620, 260]],
  folk: { at: [[300, 116], [460, 196], [180, 196], [250, 276], [520, 276], [90, 350]], n: [2, 5] },
  walk: [[[4, 116], [636, 116]], [[4, 196], [636, 196]], [[60, 276], [600, 276]], [[100, 116], [100, 196]], [[330, 196], [330, 276]], [[540, 116], [540, 276]],
    [[4, 116], [100, 116], [100, 196], [330, 196], [330, 276], [600, 276]]],
  ponds: [[300, 236, 22], [60, 320, 26]], water: [[0, 0, W, 56], [0, 124, W, 24], [0, 204, W, 22], [0, 290, W, 70]], /* the open water between the huts, for the glints */
  life: { hens: false, cats: [[360, 420, 196, '#2a2628']], frogs: [[30, 90, 46], [220, 280, 36], [190, 214, 152], [540, 600, 334], [276, 326, 346]], herons: [[600, 236]], crabs: [], gulls: 0, ravens: 0, goats: [] },
  style: { swamp: true },
  clear: [[0, 110, W, 11], [0, 190, W, 11], [56, 270, 548, 11], [96, 121, 8, 69], [326, 201, 8, 69], [536, 121, 8, 149], [380, 210, 16, 24]]
};
})();
