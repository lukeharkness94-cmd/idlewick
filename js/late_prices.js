/* What late gear sells for (owner, 24 Dec 2026: "Lower late gear only"; docs/evidence-2026-12.md, Late selling prices).
   A weapon, a piece of armour or jewellery made at level 60 or later sells for half as much again as its materials plus a
   wage for the time at the bench, so no one job pays for the whole game in an evening. With them the daggers, which sold
   for half as much again a bar as a sword, and Stonebread, which outsold everything until level 60. Prices only come down
   here: what things cost to buy, and what is gathered or found, is as it was. Loaded before the builds of custom_weapons.js copy
   their base's price. tests/late-prices.cjs. */
(() => {
const D = window.DQ.data, I = D.ITEMS, made = Object.values(D.RECIPES || {}).sort((a, b) => a.lvl - b.lvl);
/* coins an hour at a recipe's plain time */
const WAGE = [[60, 105000], [70, 130000], [85, 190000], [99, 260000]];
const wage = L => { let [x0, y0] = WAGE[0]; for (const [x, y] of WAGE) { if (L <= x) return x === x0 ? y : y0 + (y - y0) * (L - x0) / (x - x0); [x0, y0] = [x, y]; } return y0; };
D.LATE_PRICE = { from: 60, over: 1.5, stonebread: 45, wage };
const down = (id, v) => { v = Math.max(1, Math.round(v)); if (I[id] && I[id].val > v) I[id].val = v; };
for (const id of Object.keys(I)) if (/_dagger$/.test(id) && !I[id].named && I[id.replace(/_dagger$/, '_sword')]) down(id, I[id.replace(/_dagger$/, '_sword')].val / 2);
down('stonebread', D.LATE_PRICE.stonebread);
D.lateWorth = r => { const [[, n]] = Object.entries(r.out); return (Object.entries(r.in).reduce((t, [i, c]) => t + ((I[i] || {}).val || 0) * c, 0) * D.LATE_PRICE.over + wage(r.lvl) * r.t / 3600e3) / n; };
const late = made.filter(r => { const o = Object.keys(r.out), it = I[o[0]]; return o.length === 1 && r.lvl >= D.LATE_PRICE.from && it && it.slot && it.slot !== 'ammo' && !r.in.star_shard; });
/* Voidsteel is made from Astral and Starmetal from Voidsteel, so the list is run until it settles */
for (let i = 0; i < 6; i++) for (const r of late) down(Object.keys(r.out)[0], D.lateWorth(r));
})();
