/* Carpentry, Sailing and Beastmastery (Nov 2026): art, drawn in code in the house style (top-left light, ramps from
   the shared palette, coloured outlines). Planks and boats (16 x 16 items), islands (32 x 32), and each skill's
   emblem (32 x 32) and icon (16 x 16). Items are routed through A.itemSprite / A.itemUrl. */
(() => {
const DQ = window.DQ, D = DQ.data, A = DQ.pixelArt; if (!A || !A.itemSprite) return;
const { Spr, ramp, mix, R } = A, rp = c => ramp(c);

/* planks: a short stack, each wood its own colour and a different stack and binding so no two read alike */
const PLANK = { normal: [3, null], oak: [3, 'rope'], willow: [2, 'rope'], maple: [3, 'iron'], yew: [4, 'iron'], magic: [3, 'gold'], elder: [4, 'gold'] };
const plank = (s, w) => {
  const log = D.ITEMS['log_' + w] || { col: '#a07a4f' }, b = rp(mix(log.col, '#ffffff', .12)), d = rp(mix(log.col, '#3a2414', .3));
  const [n, band] = PLANK[w] || [3, null];
  for (let i = 0; i < n; i++) { const y = 13 - i * 3, x0 = 1 + (i % 2), x1 = 15 - ((i + 1) % 2); s.rect(x0, y - 2, x1 - x0, 2, i % 2 ? d : b); s.line(x0, y - 2, x1 - 1, y - 2, null, mix(log.col, '#ffffff', .35)); s.fix(x0 + 3 + i, y - 1, mix(log.col, '#2a1a10', .5)); s.fix(x1 - 4 - i, y - 1, mix(log.col, '#2a1a10', .5)); }
  if (w === 'magic') [[4, 3], [11, 5]].forEach(([x, y]) => s.fix(x, y, '#e0d0ff'));
  if (w === 'elder') s.fix(8, 4, '#f4ffe0');
  if (band) { const c = band === 'rope' ? R.straw : band === 'iron' ? R.iron : R.gold; for (const x of [4, 11]) s.line(x, 14 - n * 3, x, 13, c); }
};
/* boats: hull shapes and rigs grow with the tier */
const boat = (s, tier, col) => {
  const hull = rp(col), dark = rp(mix(col, '#2a1a10', .35)), sail = rp('#f4ecd8');
  const len = [0, 10, 12, 13, 14, 15][tier], x0 = Math.round((16 - len) / 2), y = 11;
  s.poly([[x0, y], [x0 + len, y], [x0 + len - 2, y + 3], [x0 + 2, y + 3]], hull); s.line(x0 + 1, y + 1, x0 + len - 2, y + 1, null, mix(col, '#2a1a10', .45));
  s.rect(0, 15, 16, 1, rp('#4f8fc0'));
  if (tier === 1) { s.line(x0 + 2, y - 3, x0 + 7, y - 1, R.wood); s.fix(x0 + 8, y - 1, '#8a6a42'); return; } /* oars */
  const mast = x0 + Math.floor(len / 2); s.line(mast, 2, mast, y - 1, dark);
  if (tier === 2) s.rect(mast - 3, 3, 6, 6, sail);
  if (tier === 3) s.poly([[mast + 1, 2], [mast + 6, y - 1], [mast + 1, y - 1]], sail);
  if (tier >= 4) { s.poly([[mast + 1, 2], [mast + 5, 5], [mast + 1, 8]], sail); s.poly([[mast - 1, 3], [mast - 5, 6], [mast - 1, 9]], sail); }
  if (tier === 5) { s.line(x0 + 2, 5, x0 + 2, y - 1, dark); s.rect(x0, 5, 3, 3, rp('#c8483c')); s.fix(mast, 1, '#e6b84a'); }
};
const base = A.itemSprite;
A.itemSprite = id => {
  const it = D.ITEMS[id];
  if (it && id.startsWith('plank_')) { const s = Spr(16, 16); plank(s, id.slice(6)); return s; }
  if (it && it.type === 'boat') { const s = Spr(16, 16); boat(s, it.tier, it.col); return s; }
  if (id === 'tool_handsaw') { const s = Spr(16, 16); s.poly([[1, 9], [11, 4], [12, 7], [3, 12]], R.bronze || rp('#c08a4a')); for (let x = 2; x < 11; x += 2) s.fix(x, 10 - Math.round(x / 2), '#5a3a1a'); s.line(2, 9, 11, 5, null, '#f0c890'); s.rect(11, 3, 4, 5, R.wood); s.rect(12, 4, 2, 3, rp('#3a2414')); return s; }
  return base(id);
};
A.itemUrl = id => A.url('item:' + id, () => A.itemSprite(id));

/* the islands: hand-drawn 64 x 64 (js/hand_ships.js, A.HANDMADE.ISLANDS), 32 x 32 to the page's layout */
A.islandUrl = id => { const f = A.HANDMADE && A.HANDMADE.ISLANDS && A.HANDMADE.ISLANDS[id]; if (!f) return null; const u = A.url('island:' + id, () => A.HANDMADE.sprOf(f())); if (A.setLogical) A.setLogical(u, 32, 32); return u; };

/* skill emblems (32 x 32) and icons (16 x 16) */
const EMB = {
  carpentry: s => { s.rect(4, 18, 24, 4, rp('#c08a4a')); s.rect(4, 22, 24, 4, rp('#a06a3a')); s.line(4, 18, 27, 18, null, '#e8c890'); s.poly([[8, 4], [24, 12], [22, 15], [6, 7]], R.steel); for (let x = 9; x < 23; x += 2) s.fix(x, 8 + Math.round((x - 9) / 2.3), '#5a6068'); s.rect(23, 12, 5, 4, R.wood); },
  sailing: s => { s.rect(0, 24, 32, 8, rp('#3f7fb0')); s.line(2, 26, 8, 26, null, '#9cd0f0'); s.line(20, 28, 28, 28, null, '#9cd0f0'); s.poly([[5, 20], [27, 20], [24, 25], [8, 25]], R.wood); s.line(16, 3, 16, 20, R.wood); s.poly([[17, 4], [27, 17], [17, 17]], rp('#f4ecd8')); s.poly([[15, 6], [7, 17], [15, 17]], rp('#e8dcc0')); s.rect(15, 2, 4, 2, rp('#c8483c')); },
  beastmastery: s => { s.ell(16, 20, 8, 7, rp('#d08a5a')); for (const [x, y] of [[7, 9], [13, 6], [19, 6], [25, 9]]) s.ell(x, y, 3, 3.4, rp('#d08a5a')); s.ell(16, 21, 4, 3, rp('#f0c0a0')); s.fix(14, 18, '#ffffff'); s.line(4, 29, 28, 29, null, '#c8a050'); }
};
const ICO = {
  carpentry: s => { s.rect(1, 10, 14, 3, rp('#c08a4a')); s.line(1, 10, 14, 10, null, '#e8c890'); s.poly([[3, 2], [13, 7], [12, 9], [2, 4]], R.steel); s.rect(12, 6, 3, 3, R.wood); },
  sailing: s => { s.rect(0, 13, 16, 3, rp('#3f7fb0')); s.poly([[2, 11], [14, 11], [12, 14], [4, 14]], R.wood); s.line(8, 1, 8, 11, R.wood); s.poly([[9, 2], [14, 9], [9, 9]], rp('#f4ecd8')); },
  beastmastery: s => { s.ell(8, 10, 4, 3.6, rp('#d08a5a')); for (const [x, y] of [[3, 5], [6, 3], [10, 3], [13, 5]]) s.ell(x, y, 1.6, 1.8, rp('#d08a5a')); },
  plank: s => plank(s, 'oak'), boat: s => boat(s, 3, '#b58a52'), island: s => { s.rect(0, 11, 16, 5, rp('#3f7fb0')); s.ell(8, 11, 6, 2, rp('#d8c890')); s.line(7, 11, 8, 3, R.wood); s.ell(8, 3, 3, 1.4, R.leafCrop); }
};
if (A.EMBLEM) Object.assign(A.EMBLEM, EMB);
if (A.ICON) Object.assign(A.ICON, ICO);
})();
