/* Candidate selling prices for the late game (programme step 4, 24 Dec 2026). Nothing in the game reads this: the coin
   simulation tries a plan with PRICES=<name> node scripts/sim-late-economy.cjs ... so the owner can choose from numbers.
     outliers  only the prices that stand out: one-bar blades sell for what a bar's worth of sword does, and Stonebread
     gear      weapons and armour made at level 60 and up sell for half as much again as their materials plus the same wage;
               nothing you gather, cook or find changes
     third     outliers, and late goods sell for the work in them: a gathered thing by a gentle curve past level 55, a made
               thing for half as much again as its ingredients plus a wage that rises with its level
   Prices only ever go down. What things cost to buy, and what is found rather than made without end, stay as they are. */
const at = (table, L) => { let [x0, y0] = table[0]; for (const [x, y] of table) { if (L <= x) return x === x0 ? y : y0 + (y - y0) * (L - x0) / (x - x0); [x0, y0] = [x, y]; } return y0; };
/* coins an hour at the action's plain time, before tools and doubles (about five times this with the best of both) */
const GATHER = [[55, 53000], [70, 75000], [80, 95000], [90, 120000], [99, 150000]];
const WAGE = [[1, 20000], [20, 30000], [30, 45000], [50, 80000], [70, 130000], [85, 190000], [99, 260000]];
const RARE_IN = ['star_shard'];
exports.apply = (D, plan) => { if (!plan) return []; const I = D.ITEMS, was = {}, changed = [];
  const down = (id, v) => { const it = I[id]; v = Math.max(1, Math.round(v)); if (!it || !(it.val > v)) return; if (!(id in was)) was[id] = it.val; it.val = v; };
  const family = Object.values(D.RECIPES).filter(r => /_dagger$/.test(Object.keys(r.out)[0]));
  if (plan === 'outliers' || plan === 'third' || plan === 'gear') { for (const r of family) { const id = Object.keys(r.out)[0], sword = I[id.replace(/_dagger$/, '_sword')]; if (sword) down(id, sword.val / 2); }
    if (I.stonebread) down('stonebread', 45); }
  if (plan === 'third' || plan === 'gear') { if (plan === 'third') for (const k of ['fish', 'wood', 'mine']) for (const n of D.NODES[k]) if (n.lvl > 55) down(n.item, at(GATHER, n.lvl) * n.t / 3600e3);
    /* some things are made from higher-level things (Voidsteel from astral), so the list is run until it settles */
    for (let pass = 0; pass < 6; pass++) for (const r of Object.values(D.RECIPES).sort((a, b) => a.lvl - b.lvl)) { const ins = Object.entries(r.in); if (ins.some(([i]) => RARE_IN.includes(i))) continue; const out = Object.entries(r.out); if (out.length !== 1) continue; const [id, n] = out[0];
      if (plan === 'gear' && !(r.lvl >= 60 && I[id] && I[id].slot && I[id].slot !== 'ammo')) continue;
      down(id, (ins.reduce((t, [i, c]) => t + (I[i] ? I[i].val || 0 : 0) * c, 0) * 1.5 + at(WAGE, r.lvl) * r.t / 3600e3) / n); } }
  for (const [id, v] of Object.entries(was)) changed.push([id, v, I[id].val]); return changed; };
