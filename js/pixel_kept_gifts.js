/* Idlewick pixel art: the two First Steps gifts (js/first_steps_gifts.js), drawn 64 × 64 for the shop's Rare wares shelf
   and the offer itself (js/kept_offers.js). They are kept things, not items, so they have no 16 × 16 pack sprite. Mabel's
   apron: a narrow bib on its neck loop, a waistband with the ties hanging loose, faded blue stripes, a pocket with a spoon
   in it and one stain that never left. Wren's hand axe: a stubby hatchet, its bearded head dark with age and honed bright at
   the edge, a square poll behind, on a worn haft bound with twine. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr || !A.ITEM_BIG) return;
const { Spr, ramp } = A;
const LINEN = ramp('#e9dfca'), STRIPE = ramp('#8fa9bd'), BAND = ramp('#7d97ad'), STAIN = ramp('#b48a5c'), WOOD = ramp('#a8763e'),
  HAFT = ramp('#94683c'), TWINE = ramp('#dcc696'), IRON = ramp('#626a74'), STEEL = ramp('#c9d3da', { gl: .8 });
const each = f => { for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) f(x, y); };
const BIG = {
  mabels_apron: () => { const s = Spr(64, 64), half = y => y < 27 ? 9.5 + Math.max(0, y - 20) ** 1.7 * .16 : 14 + 11 * ((y - 30) / 30) ** .75, hem = x => 59 + Math.round(1.3 * Math.sin(x * .62));
    /* the neck loop: a thin strap up and over, open in the middle */
    each((x, y) => { const d = Math.hypot((x + .5 - 32) / 9.4, (y + .5 - 14) / 12); if (y < 15 && d <= 1.02 && d >= .87) s.tone(x, y, BAND, x < 32 ? 3 : 2); });
    /* the ties, out from the waistband and down in a loose curl */
    for (const side of [-1, 1]) for (let i = 0; i <= 60; i++) { const k = i / 60, x = 32 + side * (14 + 15 * Math.sin(k * 1.75) + (side > 0 ? 0 : 1.5 * k)), y = 28 + (side > 0 ? 19 : 25) * k ** 1.25; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) s.tone(Math.round(x) + a - 1, Math.round(y) + b, BAND, a ? 1 : 3); }
    /* bib and skirt: stripes that follow the cloth, and three soft folds below the band */
    each((x, y) => { if (y < 14 || y > hem(x)) return; const u = x + .5 - 32, h = y >= 27 && y < 30 ? 14 : half(y); if (Math.abs(u) > h) return;
      const k = u / h; if (y >= 27 && y < 30) return s.tone(x, y, BAND, y === 27 ? 3 : y === 29 ? 1 : 2); if (y < 16 || y > hem(x) - 2) return s.tone(x, y, BAND, k < 0 ? 3 : 2);
      const skirt = y >= 30, w = skirt ? k * 4.5 : k * 2.5, f = ((w % 1) + 1) % 1, fold = skirt ? Math.sin(k * 8.5 + 1.2) * Math.min(1, (y - 29) / 8) : 0;
      let lv = k > .72 ? 1 : k < -.55 ? 3 : 2; if (fold < -.72) lv = 1; else if (fold > .8 && lv === 2) lv = 3;
      s.tone(x, y, f < .24 ? STRIPE : LINEN, lv); });
    /* the pocket, and the spoon that lives in it */
    for (let y = 33; y < 43; y++) { s.tone(37, y, WOOD, 3); s.tone(38, y, WOOD, 1); } s.ell(38, 35, 3, 3.6, WOOD);
    for (let y = 42; y < 53; y++) for (let x = 29; x < 45; x++) { if (y > 50 && (x === 29 || x === 44)) continue; s.tone(x, y, y < 44 ? BAND : LINEN, y < 44 ? 3 : x < 31 ? 3 : x > 42 || y > 51 ? 1 : 2); }
    for (let x = 29; x < 45; x++) s.tone(x, 53, LINEN, 0); for (let y = 43; y < 53; y++) { s.tone(28, y, LINEN, 0); s.tone(45, y, LINEN, 0); }
    for (const [x, y] of [[19, 47], [20, 46], [21, 46], [22, 46], [19, 48], [20, 47], [21, 47], [22, 47], [23, 47], [20, 48], [21, 48], [22, 48], [21, 49], [24, 51]]) s.tone(x, y, STAIN, 2);
    return s; },
  wrens_hand_axe: () => { const s = Spr(64, 64), c = Math.cos(.62), n = Math.sin(.62);
    /* its own frame: v runs down the haft, the blade looks to minus u, and the haft leans to the right at the top */
    const from = (x, y) => { const a = x + .5 - 34, b = y + .5 - 34; return [a * c + b * n, -a * n + b * c]; };
    const haft = v => 2.7 + (v > 20 ? (v - 20) * .28 : 0), off = v => Math.sin((v + 24) / 48 * 3.1) * 1.4;
    /* the blade: flat along the top, sweeping down into a deep beard, the edge a shallow curve */
    const k = u => Math.min(1, Math.max(0, (-3.6 - u) / 20)), blade = (u, v) => u <= -3.4 && u >= -25 + .028 * (v + 14) ** 2 && v >= -23.5 - 5 * k(u) ** 1.4 && v <= -11.5 + 12.5 * k(u) ** 1.5;
    const socket = (u, v) => Math.abs(u) <= 4.6 && v >= -25 && v <= -10, poll = (u, v) => u > 4.4 && u <= 11 && v >= -23 && v <= -12.5, head = (u, v) => blade(u, v) || socket(u, v) || poll(u, v);
    each((x, y) => { const [u, v] = from(x, y), w = u - off(v); if (v < -28 || v > 27 || Math.abs(w) > haft(v)) return; const q = w / haft(v), grain = (Math.floor((v + 40) / 5) + Math.floor(q * 2 + 4)) % 4 === 0;
      s.tone(x, y, HAFT, q < -.4 ? 3 : q > .45 ? 1 : grain ? 1 : 2); });
    /* the twine grip, wound on the slant */
    each((x, y) => { const [u, v] = from(x, y), w = u - off(v); if (v < 3 || v > 17 || Math.abs(w) > 3.7) return; const band = (((v + w * .5) % 3.2) + 3.2) % 3.2; s.tone(x, y, TWINE, band < 1 ? 0 : w < -1.4 ? 3 : w > 1.8 ? 1 : 2); });
    each((x, y) => { const [u, v] = from(x, y); if (!head(u, v)) return;
      if (blade(u, v) && !blade(u - 4.2, v)) return s.tone(x, y, STEEL, !blade(u - 1.5, v) ? 4 : blade(u - 3, v) ? 1 : 3);
      const top = !head(u, v - 1.8), low = !head(u, v + 1.8); s.tone(x, y, IRON, top ? 4 : low ? 1 : socket(u, v) ? (u < -2.5 ? 3 : u > 2.8 ? 1 : 2) : poll(u, v) ? (u > 9 ? 1 : 2) : v < -17 ? 3 : 2); });
    /* hammer marks, two nicks in the honed edge, and the haft showing through the eye */
    for (const [u, v] of [[-8, -16], [-12, -20], [-14, -12], [-10, -11], [-17, -17]]) each((x, y) => { const [a, b] = from(x, y); if (Math.hypot(a - u, b - v) < 1.1) s.tone(x, y, IRON, 1); });
    each((x, y) => { const [u, v] = from(x, y); if (Math.abs(u) <= 2.4 && v >= -28 && v < -25) s.tone(x, y, HAFT, u < 0 ? 4 : 3); });
    return s; }
};
for (const id of Object.keys(BIG)) A.ITEM_BIG[id] = BIG[id];
Q.keptArt = (id, alt = '') => { const u = id && A.itemBigUrl(id); return u ? `<img class="pxa item-art px-big" src="${u}" width="64" height="64" alt="${Q.esc(alt)}" draggable="false">` : ''; };
})();
