/* Idlewick: the Hollow Crown from its own plan (owner, 13 Dec 2026: "Good, do the other six"; docs/town-identities.md).
   The fallen kingdom: vast and mostly empty, grand buildings far too big for the few people left. Palace stone in great
   cracked flags, the castle and its two palace wings with rows of tall dark windows, a processional way between
   colonnades (some columns standing, some broken, some down), flooded courtyards, collapsed towers, a few empty
   townhouses and one lit inn; the gravedigger's yard by the graves. Crows, bats, will-o'-the-wisps and one stray dog. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.TOWN_ART || !A.TOWN_PLANS) return;
const { Spr, fixed, mix, hash2, GLASS, DARK_GLASS, LW, LH } = A.townPx, { spr, band, rec, shift, glue } = A.TOWN_ART.kit, B = o => A.townBuilding(o);
const W = 640, PURPLE = ['#3a2a5a', '#6a4aa8', '#a888e8', '#c8b0ff', '#ece0ff'];

/* ---- a palace wing: three storeys of dressed stone, tall pointed windows (almost all dark), the roof fallen in ---- */
const palace = o => { const v = o.v || 0, w = o.w, H = 74, s = new Spr(w + 4, H), wx = 2, base = H - 1, out = { windows: [] };
  const st = s.mat('#5a5066'), cn = s.mat('#6e6480'), rf = s.mat('#2a2234'), hole = s.mat(fixed('#0c0a12')), wd = s.mat('#3a2e2a'), dk = s.mat(DARK_GLASS), lt = s.mat(PURPLE);
  s.rect(wx, 6, w, 12, rf, { flat: 1 }); for (let x = wx + 2; x < wx + w; x += 5) s.line(x, 6, x, 17, rf, hash2(x, 1) > .5 ? 2 : 1);
  for (const [a, b] of [[.18, .3], [.62, .7]]) { const x0 = Math.round(wx + w * a), x1 = Math.round(wx + w * b); s.rect(x0, 7, x1 - x0, 10, hole, { flat: 1 }); for (let x = x0 + 1; x < x1; x += 3) s.line(x, 7, x + 2, 16, wd, 2); } /* the roof fallen in onto the rafters */
  s.rect(wx, 18, w, base - 18, st); s.courses(st, 4, 9, wx, 18, wx + w, base); s.grain(st, v + 7, .07); s.rect(wx - 1, 16, w + 2, 3, cn); s.rect(wx - 1, 42, w + 2, 2, cn, { flat: 3 });
  const n = Math.max(3, Math.floor((w - 8) / 12)); let lit = o.lit ? 2 : 0;
  for (let i = 0; i < n; i++) { const X = Math.round(wx + 5 + i * (w - 14) / (n - 1)); for (const [Y, h] of [[22, 15], [48, 18]]) { const on = lit > 0 && hash2(i * 7 + Y, v) > .7; if (on) lit--; const m = on ? lt : dk;
      s.rect(X, Y + 3, 5, h - 3, m, { flat: on ? 3 : 1 }); s.poly([[X, Y + 3], [X + 2.5, Y], [X + 5, Y + 3]], m, { flat: on ? 3 : 1 }); s.line(X + 2, Y + 1, X + 2, Y + h - 1, s.mat('#3a3044'), 1); if (on) out.windows.push([X, Y + 3, 5, h - 3]); } }
  const dx = wx + Math.round(w / 2) - 5; s.rect(dx, base - 18, 10, 18, hole, { flat: 1 }); s.poly([[dx, base - 18], [dx + 5, base - 24], [dx + 10, base - 18]], hole, { flat: 1 }); s.rect(dx - 2, base - 24, 2, 24, cn); s.rect(dx + 10, base - 24, 2, 24, cn);
  for (let k = 0; k < 4; k++) { const cx = Math.round(wx + w * (k + .5) / 4) + 3; s.clear(cx, 6); s.clear(cx + 1, 6); s.clear(cx + 1, 7); }
  return rec(s, base, wx, out); };
/* an empty townhouse: stone, its roof holed, its windows dark; and the one inn, lit, with a warm lantern */
const shell = o => { const v = o.v || 0, b = B({ w: o.w, wh: 20, ns: 12, fs: 4, storeys: 2, roof: ['slate', '#2a2234'], wall: ['stone', v & 1 ? '#5a5066' : '#4a4458'], chimney: v & 2 ? 'l' : 'r', ruin: !o.lit, lit: !!o.lit, board: !o.lit });
  return Object.assign(shift(b, 0, 0), { c: b.c, w: LW(b.c), h: LH(b.c), base: b.base, wx: b.wx }); };
const hinn = o => { const b = B({ w: o.w, wh: 22, ns: 13, fs: 5, storeys: 2, roof: ['shingle', '#3a2e3e'], wall: ['timber', '#c8b89a'], chimney: 'r', lit: true, sign: '#c89040', flowers: true, halfbeam: true });
  const out = Object.assign(shift(b, 0, 0), { c: b.c, w: LW(b.c), h: LH(b.c), base: b.base, wx: b.wx }); out.lamps = b.windows.map(([x, y, w, h]) => [x + w / 2, y + h / 2, '#ffc070']); out.windows = []; return out; };
/* a collapsed tower: the stump of a round tower, its top broken off, the fallen courses in a heap */
const ruintower = o => { const w = o.w, H = 56, s = new Spr(w + 16, H), wx = 8, base = H - 1, st = s.mat('#5a5066'), rb = s.mat('#4a4458'), hole = s.mat(fixed('#0c0a12'));
  const cx = wx + w / 2, top = 12; s.rect(wx, top + 6, w, base - top - 6, st); s.ell(cx, base - 2, w / 2, 3, st);
  for (let x = wx; x < wx + w; x++) { const j = Math.round(Math.abs(Math.sin(x * 1.7)) * 7 + (x - wx) / w * 8); for (let y = top; y < top + j; y++) s.clear(x, y + 6); }
  s.courses(st, 4, 6); s.rect(cx - 2, 28, 4, 8, hole, { flat: 1 }); s.ell(cx, 28, 2, 1.4, hole, { flat: 1 });
  for (let i = 0; i < 14; i++) s.ell(wx - 6 + hash2(i, w) * (w + 12), base - 2 - hash2(w, i) * 6, 2 + hash2(i, 3) * 2.4, 1.6 + hash2(3, i) * 1.4, i % 2 ? rb : st);
  return rec(s, base, wx, { windows: [] }); };
Object.assign(A.TOWN_ART.arch, { palace, shell, hinn, ruintower });

/* ---- the ground: palace flags, the flooded courts, the colonnades ---- */
const columnArt = k => spr('hcol' + k, 10, k === 2 ? 8 : 30, s => { const st = s.mat('#6e6480');
  if (k === 2) { s.rect(0, 2, 10, 4, st); s.ell(1, 4, 1.4, 2.2, st); s.ell(9, 4, 1.4, 2.2, st); for (let x = 2; x < 9; x += 2) s.line(x, 2, x, 5, st, 1); return; }
  const h = k === 1 ? 14 : 26, y0 = 30 - h - 1; s.rect(2, y0 + 2, 6, h - 2, st); for (let x = 3; x < 8; x += 2) s.line(x, y0 + 3, x, 28, st, 1); s.rect(1, 27, 8, 2, st); if (!k) s.rect(0, y0, 10, 3, st); else for (let x = 2; x < 8; x++) if (hash2(x, 5) > .5) s.clear(x, y0 + 2); });
const statueArt = () => spr('hstatue', 16, 28, s => { const st = s.mat('#6a6478'), mo = s.mat('#4a6a4a'); s.rect(2, 22, 12, 6, st); s.rect(5, 8, 6, 14, st); s.ell(8, 6, 2.6, 2.6, st); s.poly([[4, 12], [1, 16], [2, 17], [5, 14]], st); s.rect(7, 3, 2, 1, s.mat(fixed('#c8a848'))); for (let i = 0; i < 6; i++) s.set(3 + hash2(i, 2) * 10, 10 + hash2(2, i) * 16, mo, 2); });
Object.assign(A.TOWN_ART.ground, {
  flags2: (K, b) => { const { f, FQ, TK, rnd } = K, [X, Y, w, h] = band(K, b), c = b.col || '#3e3848', dk = mix(c, '#0a0a14', .45), lt = mix(c, '#fff2c8', .12); f(dk, X, Y, w, h);
    for (let y = Y; y < Y + h; y += 9) for (let q = X - ((y / 9) % 2 ? 6 : 0); q < X + w; q += 13) { const v = hash2(q, y), x0 = Math.max(X, q), x1 = Math.min(X + w, q + 12); if (x1 <= x0) continue;
      f(v > .85 ? mix(c, '#1a1838', .2) : v < .1 ? lt : c, x0, y, x1 - x0, 8); f(lt, x0, y, x1 - x0, TK > 1 ? FQ : 1);
      if (v > .78) { const d = hash2(y, q) > .5 ? 1 : -1, cx = x0 + 3 + hash2(q + 1, y) * 6; for (let t = 0; t < 5; t += FQ) f(dk, cx + d * t * .7 + Math.sin(t * 3 + q) * .4, y + 1.5 + t, FQ, FQ); } if (v < .2) f('#3e5a3a', x0 + 1, y + 7, 3, 1); } },
  court: (K, b) => { const { f } = K, [X, Y, w, h] = band(K, b); f('#2a2432', X - 3, Y - 3, w + 6, h + 6); f('#6e6480', X - 3, Y - 3, w + 6, 2); f('#4e4660', X - 3, Y + h + 1, w + 6, 2); K.water(X, Y, w, h, '#1e2238', false); f('rgba(200,176,255,.06)', X, Y, w, 3); }
});
Object.assign(A.TOWN_ART.props, {
  columns: (K, p) => { for (const [x, y, k] of p.at) K.put(y, () => { const c = columnArt(k || 0); if (k !== 2) K.shadow(x + 5, y - 1, 5, 1.5); K.blit(c, x, y - LH(c)); }); },
  statue: (K, p) => K.put(p.y, () => { const c = statueArt(); K.f('rgba(10,8,20,.4)', p.x + 1, p.y, 14, 2); K.blit(c, p.x, p.y - LH(c)); })
});

/* ---- the plan ---- */
const COLS = [];
for (let x = 14; x < 630; x += 30) { if (Math.abs(x - 320) < 20 || (x > 200 && x < 250) || (x > 390 && x < 440)) continue; COLS.push([x, 142, hash2(x, 1) > .75 ? 1 : hash2(x, 2) > .85 ? 2 : 0], [x + 6, 180, hash2(x, 3) > .7 ? 1 : hash2(x, 4) > .8 ? 2 : 0]); }
A.TOWN_PLANS.hollow = {
  bands: [{ k: 'grass', y0: 0, col: '#2e2636' }, { k: 'flags2', y0: 120, y1: 360, col: '#3e3848' }, { k: 'flags2', y0: 146, y1: 168, col: '#4a4456' }, { k: 'flags2', y0: 266, y1: 286, col: '#4a4456' },
    { k: 'flags2', x0: 310, y0: 168, x1: 330, y1: 266, col: '#4a4456' }, { k: 'court', x0: 34, y0: 194, x1: 226, y1: 250 }, { k: 'court', x0: 420, y0: 194, x1: 612, y1: 250 }],
  rows: [{ t: 'shell', base: 340, x0: 360, x1: 470, w: [28, 34], space: [10, 20] }],
  plots: [{ t: 'palace', x: 8, base: 128, w: 196, lit: true }, { t: 'palace', x: 440, base: 128, w: 192, v: 3, lit: true }, { t: 'hinn', x: 290, base: 336, w: 50 },
    { t: 'ruintower', x: 570, base: 340, w: 28 }, { t: 'ruintower', x: 520, base: 246, w: 26 }, { t: 'shell', x: 100, base: 338, w: 32, v: 1 }],
  props: [{ t: 'columns', at: COLS }, { t: 'statue', x: 120, y: 236 }, { t: 'graves', at: [[14, 340, 1], [28, 336, 0], [44, 342, 1], [60, 338, 0], [16, 356, 0], [34, 358, 1], [52, 354, 0], [70, 356, 1]] },
    { t: 'trees', kind: 'dead', at: [[20, 60, 1], [150, 40, 0], [400, 36, 0], [560, 58, 1], [600, 24, 0], [88, 356, 0], [520, 356, 1]] }, { t: 'stumps', at: [[200, 340], [610, 300]] }],
  landmark: { kind: 'castle', x: 255, base: 126 },
  sites: { hollow_throne: [210, 88], hollow_archive: [400, 88], refuge: [254, 190], hollow_watch: [362, 194], hollow_camp: [156, 292], hollow_garden: [44, 290] }, spare: [[500, 290]],
  house: { x: 480, base: 340, w: 34, look: { style: 'shell', w: 34, v: 2 } },
  bell: { x: 230, y: 296, w: 16, h: 24 },
  lamps: [[160, 172], [480, 172], [276, 332], [354, 332]],
  traps: [[30, 110], [330, 110], [620, 110]],
  folk: { at: [[330, 290], [318, 342], [20, 330], [560, 280]], n: [1, 4] },
  walk: [[[4, 156], [636, 156]], [[4, 276], [636, 276]], [[320, 156], [320, 276]], [[4, 156], [320, 156], [320, 276], [636, 276]]],
  life: { hens: false, cats: [], dogs: [[120, 300, 284, '#6a5040']], crabs: [], gulls: 0, ravens: 4, bats: 4, wisps: 5, goats: [] },
  style: { stars: true },
  clear: [[0, 146, W, 22], [0, 266, W, 20], [310, 168, 20, 98], [230, 296, 16, 24]]
};
})();
