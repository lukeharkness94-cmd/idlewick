#!/usr/bin/env node
/* node scripts/sim-orders.cjs [draws=150]: what the Notice board's orders pay (js/orders.js; owner, 24 Dec 2026). The whole game is
   loaded without a screen; at each level every town up to its gate is open and every job in it done, and a run of notes is drawn.
   For each: how long it takes from nothing (gathering what the recipe eats, at the plain speed of the spot, no tools), the coins
   over what a shop would pay for the goods, and the XP it adds to the work's own. The last column is the best single job's coins
   an hour at that level, sold to a shop, for scale. Times leave out travel and choosing. */
const { compilePage, loadPage } = require('../tests/page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, S0 = JSON.stringify(Q.S), draws = +process.argv[2] || 150, GATES = [1, 8, 18, 25, 45, 65, 80, 90], H = 3600000;
Q.save = () => true; Q.itemDiscovered = () => true; Q.recipeDiscovered = () => true;
const hero = L => { Q.S = JSON.parse(S0); const S = Q.S; for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[L]; } S.atkXp = D.XPF[L]; S.stats.kill = 5; S.boats = { skiff: 1 };
  D.TOWNS.forEach((t, i) => { if (GATES[i] <= L) S.towns[t.id] = { visited: true, boss: (GATES[i + 1] || 99) <= L }; });
  for (const q of D.QUESTS) if (!q.guild && S.towns[q.town]) S.q[q.id] = { s: 'done', p: [] }; for (const m of D.HUNT_GROUND) S.beast.kills[m] = 1; Q.fxDirty(); };
/* the plain time to have one of a thing, everything it eats included */
const memo = new Map(); const timeOf = (id, L, deep = 0) => { const k = id + L; if (memo.has(k)) return memo.get(k); if (deep > 5) return Infinity; memo.set(k, Infinity); let best = Infinity;
  for (const kind of ['fish', 'wood', 'mine']) for (const n of D.NODES[kind] || []) if (n.item === id && n.lvl <= L) best = Math.min(best, n.t);
  for (const c of D.CROPS || []) if ((c.item || 'crop_' + c.id) === id && c.lvl <= L) best = Math.min(best, 6000); /* planting and picking; the growing is nobody's time */
  for (const m of (D.HUNT_GROUND || []).map(x => D.MON[x])) for (const [d, [lo, hi], p] of m.drops || []) if (d === id && (m.hl || 1) <= L) best = Math.min(best, 12000 / (p * (lo + hi) / 2)); /* a hunt with the lure it likes */
  for (const r of D.RECIPE_LIST || Object.values(D.RECIPES)) { const n = r.out && r.out[id]; if (!n || r.lvl > L || r.once) continue; let t = r.t; for (const [i, c] of Object.entries(r.in || {})) t += c * timeOf(i, L, deep + 1); best = Math.min(best, t / n); }
  memo.set(k, best); return best; };
const DEED = { smith: () => 9000, lifts: () => 3000, studies: () => 20 * 60000 / 3, tries: () => 18000, walks: () => 30000, laps: () => 9000, kills: () => 12000, voyages: () => 600000 };
const mid = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; }, f = n => Math.round(n).toLocaleString('en');
console.log('level  notes open  people  skills  minutes each (middle, longest)  coins each  extra coins an hour  XP over the work  best job, coins an hour');
for (const L of [3, 12, 25, 45, 60, 75, 95]) { hero(L); const S = Q.S, min = [], over = [], xp = [], coins = [], sk = new Set(), who = new Set(), lost = {}; let tT = 0, cT = 0;
  for (let i = 0; i < draws; i++) { delete S.orders?.swap; const o = Q.orderSlots()[0]; if (!o) break; const each = o.key ? timeOf(o.key, L) : DEED[o.deed](), t = each * o.n, extra = o.coins - (o.key ? D.ITEMS[o.key].val * o.n : 0);
    if (Number.isFinite(t)) { min.push(t / 60000); tT += t; cT += extra; } else lost[o.key] = 1; coins.push(o.coins); sk.add(o.sk); who.add(o.who); if (process.env.LIST) console.log(' ', o.who, o.n, o.key || o.deed, o.coins, o.xp, (t / 60000).toFixed(1) + 'm', o.big ? 'BIG' : ''); Q.orderSwap(0); }
  let job = 0, name = ''; for (const id in D.ITEMS) { const t = timeOf(id, L), c = D.ITEMS[id].val / t * H; if (Number.isFinite(c) && c > job) { job = c; name = id; } }
  console.log(String(L).padEnd(7), String(D.ORDER_NOTES.filter(n => Q.orderOpen(n)).length).padEnd(11), String(who.size).padEnd(7), String(sk.size).padEnd(7), `${mid(min).toFixed(1)}, ${Math.max(...min).toFixed(1)}`.padEnd(32), f(mid(coins)).padEnd(11), f(cT / tT * H).padEnd(20), '1x'.padEnd(17), `${f(job)} (${name})`, Object.keys(lost).length ? 'no time for: ' + Object.keys(lost).join(' ') : ''); }
