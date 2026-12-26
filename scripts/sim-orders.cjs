#!/usr/bin/env node
/* node scripts/sim-orders.cjs [draws=150]: what the Notice board's orders pay (js/orders.js; owner, 24 Dec 2026). The whole game is
   loaded without a screen; at each level every town up to its gate is open and every job in it done, and a run of notes is drawn.
   For each: how long it takes from nothing (gathering what the recipe eats, at the plain speed of the spot, no tools), the coins
   over what a shop would pay for the goods, and the XP it adds to the work's own. The last column is the best single job's coins
   an hour at that level, sold to a shop, for scale. Times leave out travel and choosing.
   CRAFT=1 node scripts/sim-orders.cjs [hours=200]: the same notes with craft towns (js/town_spec.js) paying up to 10% more for each town reached:
   what somebody earns an hour, the goods' own worth included, doing every note as it comes, and picking the best of the three and
   swapping the worst every five minutes. Beside it the best job, sold in an ordinary shop and in a fully improved market town. */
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
if (process.env.CRAFT) { const HOURS = +process.argv[2] || 200, RATES = [0, .1, .4, .8], f = n => Math.round(n).toLocaleString('en');
  /* one hero, three notes, one pair of hands: the clock is the work itself */
  const play = (L, up, choosy) => { hero(L); const S = Q.S; let t = 0, coins = 0, plain = 0, n = 0, skip = 0, big = 0; S.gameTime = 0; const by = {};
    const time = o => (o.key ? timeOf(o.key, L) : DEED[o.deed]()) * o.n, rate = o => { const x = time(o); return Number.isFinite(x) ? o.coins * (1 + up) / x : 0; };
    while (t < HOURS * H) { S.gameTime = t; let list = Q.orderSlots(), order = list.map((o, i) => [rate(o), i]).sort((a, b) => b[0] - a[0]);
      if (choosy && order.length > 1 && Q.orderSwapWait() <= 0) { Q.orderSwap(order[order.length - 1][1]); list = Q.orderSlots(); order = list.map((o, i) => [rate(o), i]).sort((a, b) => b[0] - a[0]); }
      const i = choosy ? order[0][1] : 0, o = list[i], x = time(o); if (!Number.isFinite(x)) { skip++; delete S.orders.swap; if (!Q.orderSwap(i) || skip > 20000) break; continue; }
      t += x; n++; const c = o.coins * (1 + up); coins += c; plain += o.key ? D.ITEMS[o.key].val * o.n : 0; big = Math.max(big, c); const k = o.key || o.deed; by[k] = (by[k] || 0) + c;
      if (o.key) Q.give(o.key, o.n); else o.done = o.n; const s0 = S.coins; if (!Q.orderHand(i)) throw Error('not handed over: ' + k); S.coins = s0; }
    return { hour: coins / t * H, goods: plain / t * H, each: coins / n, n: n / t * H, skip: skip / (n + skip), big, top: Object.entries(by).sort((a, b) => b[1] - a[1])[0] || ['', 0], share: Math.max(...Object.values(by)) / coins }; };
  /* the bonus is the same share of every order, so it never changes which is best: each level is played once and scaled */
  console.log('level  craft bonus | as they come: coins an hour, an order | picking the best: coins an hour, an order, orders an hour, top earner | best job in a shop, in a market town');
  for (const L of (process.env.LEVELS || '25,45,65,80,95').split(',').map(Number)) { hero(L); let job = 0, name = ''; for (const id in D.ITEMS) { const c = D.ITEMS[id].val / timeOf(id, L) * H; if (Number.isFinite(c) && c > job) { job = c; name = id; } }
    const a = play(L, 0, false), b = play(L, 0, true), most = GATES.filter(g => g <= L).length / 10;
    for (const up of [...new Set([...RATES.filter(r => r < most), most])]) console.log(String(L).padEnd(6), `${Math.round(up * 100)}%${up === most ? ' (every town reached)' : ''}`.padEnd(26), f(a.hour * (1 + up)).padStart(9), f(a.each * (1 + up)).padStart(8), ' | ', f(b.hour * (1 + up)).padStart(9), f(b.each * (1 + up)).padStart(8), b.n.toFixed(1).padStart(6), `${b.top[0]} ${Math.round(b.share * 100)}%`, ' | ', f(job).padStart(8), f(job * 1.15).padStart(8), name, up ? '' : `(biggest order ${f(b.big)}; notes it can't time ${Math.round(a.skip * 100)}%)`); }
  process.exit(0); }
const mid = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; }, f = n => Math.round(n).toLocaleString('en');
console.log('level  notes open  people  skills  minutes each (middle, longest)  coins each  extra coins an hour  XP over the work  best job, coins an hour');
for (const L of [3, 12, 25, 45, 60, 75, 95]) { hero(L); const S = Q.S, min = [], over = [], xp = [], coins = [], sk = new Set(), who = new Set(), lost = {}; let tT = 0, cT = 0;
  for (let i = 0; i < draws; i++) { delete S.orders?.swap; const o = Q.orderSlots()[0]; if (!o) break; const each = o.key ? timeOf(o.key, L) : DEED[o.deed](), t = each * o.n, extra = o.coins - (o.key ? D.ITEMS[o.key].val * o.n : 0);
    if (Number.isFinite(t)) { min.push(t / 60000); tT += t; cT += extra; } else lost[o.key] = 1; coins.push(o.coins); sk.add(o.sk); who.add(o.who); if (process.env.LIST) console.log(' ', o.who, o.n, o.key || o.deed, o.coins, o.xp, (t / 60000).toFixed(1) + 'm', o.big ? 'BIG' : ''); Q.orderSwap(0); }
  let job = 0, name = ''; for (const id in D.ITEMS) { const t = timeOf(id, L), c = D.ITEMS[id].val / t * H; if (Number.isFinite(c) && c > job) { job = c; name = id; } }
  console.log(String(L).padEnd(7), String(D.ORDER_NOTES.filter(n => Q.orderOpen(n)).length).padEnd(11), String(who.size).padEnd(7), String(sk.size).padEnd(7), `${mid(min).toFixed(1)}, ${Math.max(...min).toFixed(1)}`.padEnd(32), f(mid(coins)).padEnd(11), f(cT / tT * H).padEnd(20), '1x'.padEnd(17), `${f(job)} (${name})`, Object.keys(lost).length ? 'no time for: ' + Object.keys(lost).join(' ') : ''); }
