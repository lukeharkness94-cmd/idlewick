/* Idlewick pixel art: the four island-only materials (polish sweep decision 27; js/island_mats.js), each its own subject
   at 16 x 16 for slots and 64 x 64 for cards (A.ITEM_BIG): storm glass, a twisted tube of lightning-fused sand with a spark
   caught inside; cloud silk, a pale skein wound on a driftwood stick; crown coral, a branching red coral with gilt flecks
   on its stump of palace stone; an edge pearl, a dark pearl with a star in it, in the half of its shell. Light from the
   top left, sphere-lit round forms, outlined by the sprite kit; the finishing pass adds the rest. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr) return;
const { Spr, ramp } = A, rp = (c, o) => ramp(c, o);
const GLASS = rp('#9ad0ff', { gl: .85 }), GLASSD = rp('#5a8ac8'), SILK = rp('#eef2fa', { gl: .9 }), SILKD = rp('#b8c4dc'), WOOD = rp('#8a6038'),
  CORAL = rp('#e0584a', { gl: .75 }), CORALD = rp('#a83a32'), STONE = rp('#a8a090'), PEARL = rp('#3a4a8a', { gl: .7 }), SHELL = rp('#d8c8b0'), SHELLIN = rp('#f0e0e8', { gl: .9 });
const SMALL = {
  storm_glass: () => { const s = Spr(16, 16); s.poly([[3, 13], [5, 14], [13, 4], [11, 2]], GLASSD); s.poly([[4, 12], [5, 13], [12, 4], [11, 3]], GLASS);
    for (const [x, y] of [[6, 10], [8, 8], [10, 6]]) s.dot(x, y, GLASSD); s.fix(8, 9, '#fff6a0'); s.fix(9, 8, '#ffe060'); s.fix(12, 2, '#ffffff'); return s; },
  cloud_silk: () => { const s = Spr(16, 16); s.rect(1, 8, 14, 2, WOOD); s.ell(8, 8, 5, 4, SILK); for (const x of [5, 8, 11]) s.line(x, 5, x - 1, 11, SILKD); s.fix(6, 5, '#ffffff'); return s; },
  crown_coral: () => { const s = Spr(16, 16); s.rect(4, 13, 8, 3, STONE); s.rect(7, 7, 2, 6, CORAL); s.line(7, 9, 3, 5, CORAL); s.line(8, 8, 12, 3, CORAL); s.line(4, 6, 4, 3, CORAL); s.line(11, 4, 13, 6, CORALD);
    for (const [x, y] of [[3, 3], [12, 2], [8, 6]]) s.dot(x, y, CORALD); s.fix(7, 10, '#f0c84a'); s.fix(4, 5, '#f0c84a'); s.fix(11, 4, '#ffe080'); return s; },
  edge_pearl: () => { const s = Spr(16, 16); s.ell(8, 12, 7, 3, SHELL); s.ell(8, 11, 6, 2, SHELLIN, { flat: true }); s.ell(8, 8, 4, 4, PEARL); s.fix(9, 8, '#ffffff'); s.fix(8, 8, '#c8d8ff'); s.fix(10, 8, '#c8d8ff'); s.fix(9, 7, '#c8d8ff'); s.fix(9, 9, '#c8d8ff'); s.fix(6, 6, '#8aa0e8'); return s; }
};
const BIG = {
  storm_glass: () => { const s = Spr(64, 64);
    s.poly([[10, 52], [18, 58], [56, 18], [48, 10]], GLASSD); s.poly([[13, 50], [18, 54], [53, 18], [48, 13]], GLASS);
    for (let i = 0; i < 6; i++) { const x = 18 + i * 6, y = 48 - i * 6; s.line(x - 2, y - 2, x + 3, y + 1, GLASSD); }
    s.ell(32, 33, 4, 4, rp('#fff4a0', { gl: .95 })); s.line(26, 40, 32, 33, rp('#ffe060')); s.line(32, 33, 38, 28, rp('#ffe060')); s.line(38, 28, 36, 24, rp('#ffe060'));
    for (const [x, y] of [[16, 49], [44, 21], [52, 16]]) s.fix(x, y, '#ffffff'); s.fix(30, 31, '#ffffff'); return s; },
  cloud_silk: () => { const s = Spr(64, 64);
    s.rect(4, 32, 56, 6, WOOD); s.rect(4, 32, 56, 1, rp('#b08050')); s.ell(32, 33, 20, 15, SILK);
    for (const x of [18, 25, 32, 39, 46]) s.line(x + 3, 20, x - 3, 46, SILKD);
    s.ell(20, 24, 5, 3, SILK); s.ell(44, 42, 4, 3, SILK); s.line(50, 40, 58, 50, SILKD); s.line(58, 50, 54, 56, SILKD);
    for (const [x, y] of [[22, 21], [26, 20], [30, 22]]) s.fix(x, y, '#ffffff'); return s; },
  crown_coral: () => { const s = Spr(64, 64);
    s.poly([[14, 54], [50, 54], [46, 62], [18, 62]], STONE); s.rect(18, 55, 28, 2, rp('#c8a050'));
    s.rect(28, 26, 7, 29, CORAL); s.poly([[29, 38], [12, 20], [15, 17], [33, 34]], CORAL); s.poly([[33, 32], [50, 12], [53, 15], [36, 36]], CORAL);
    s.rect(13, 8, 4, 12, CORAL); s.rect(48, 6, 4, 9, CORAL); s.poly([[34, 44], [46, 32], [48, 34], [36, 48]], CORALD); s.rect(45, 26, 3, 7, CORALD); s.rect(29, 14, 5, 12, CORAL);
    for (const [x, y] of [[15, 7], [50, 5], [31, 13], [46, 25]]) s.ell(x, y, 2, 2, CORALD, { flat: true });
    for (const [x, y] of [[30, 40], [16, 14], [49, 10], [31, 22], [22, 27], [41, 24]]) { s.fix(x, y, '#f0c84a'); s.fix(x + 1, y, '#ffe080'); } return s; },
  edge_pearl: () => { const s = Spr(64, 64);
    s.ell(32, 46, 27, 13, SHELL); s.ell(32, 43, 23, 9, SHELLIN, { flat: true }); for (const x of [14, 22, 32, 42, 50]) s.line(32, 58, x, 54, rp('#b8a890'));
    s.ell(32, 30, 15, 15, PEARL);
    const st = '#e8f0ff'; s.fix(34, 30, '#ffffff'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) s.fix(34 + dx, 30 + dy, st);
    for (const [x, y] of [[36, 26], [28, 34], [38, 35], [26, 25]]) s.fix(x, y, '#8aa0e8'); s.ell(25, 23, 3, 2, rp('#a8b8f0'), { flat: true }); s.fix(24, 22, '#ffffff'); return s; }
};
const base = A.itemSprite; A.itemSprite = id => SMALL[id] ? SMALL[id]() : base(id);
if (A.ITEM_BIG) for (const id of Object.keys(BIG)) A.ITEM_BIG[id] = BIG[id];
})();
