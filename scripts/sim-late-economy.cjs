/* Late-game coins (programme step 3, 23 Dec 2026): node scripts/sim-late-economy.cjs rates [level ...]
                                                    node scripts/sim-late-economy.cjs player checkin|keen [days] [seed] [out.json]
                                                    node scripts/sim-late-economy.cjs road   (hours of fighting between the town gates)
   The whole game (every script index.html loads, tests/page-harness.cjs) with nobody at the screen.
   rates   what an hour of each task is worth at a level, everything it brings sold, everything it uses paid for at the
           same price; beside it, the rent and the takings a hero of that level could have.
   player  one hero from a new save. checkin plays an hour a day and leaves the longest job running for the other 23;
           keen plays two hours, leaves for four, plays two more and leaves for sixteen. Time away counts by the game's
           own bands (engine.js awayBands), spent on a queue of jobs. Every half hour played they sell what they don't wear, collect rent and
           takings, and buy the cheapest thing they are allowed to, until nothing is left to buy.
   Stand-ins: materials for buildings are bought in at their sale price, but only ones the hero could make or gather by
   then (the same as using your own and not selling them); recipes use only what was really gathered; quests pay their coins when the Hero level opens them; bosses
   are really fought once Combat reaches their gate. Not played: Sailing, Beastmastery, the Bell Raids, guild quests.
   SPEC=market|craft|festival makes every restored town that; a market town is where the hero then sells.
   Evidence only; it changes nothing. */
const { compilePage, loadPage } = require('../tests/page-harness.cjs');
const { writeFileSync } = require('node:fs');
const fmt = n => Math.round(n).toLocaleString('en-GB');
const page = loadPage(compilePage()), Q = page.ctx.DQ, D = Q.data;
if (page.loadErrors.length) throw Error(page.loadErrors.join('\n'));
/* a clock of our own: days pass as the hero lives them */
let clock = Date.UTC(2026, 0, 5, 9); class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
page.ctx.Date = Clock;
/* saving is a full copy of the hero each time; nothing here ever reloads */
Q.save = () => true;
/* two fixed tables asked for thousands of times an hour: each town's sites, and the Hero level curve */
{ const s0 = Q.townSites, memo = new Map(); Q.townSites = t => { let r = memo.get(t); if (!r) memo.set(t, r = s0(t)); return r; };
  const a0 = D.advReq, table = []; D.advReq = L => table[L] ?? (table[L] = a0(L)); }

const price = id => D.ITEMS[id] && Q.sellable(id) ? Q.sellPrice(id) : 0;
const worth = () => { let n = 0; for (const bag of [Q.S.inv, Q.S.bank]) for (const [id, c] of Object.entries(bag)) { const it = D.ITEMS[id]; if (it && it.type !== 'tool') n += c * price(id); } return n; };
const make = recipe => Object.entries(recipe.out).reduce((n, [id, c]) => n + c * price(id), 0) - Object.entries(recipe.in).reduce((n, [id, c]) => n + c * price(id), 0);
const xpPerH = r => r.xp / r.t;
const reached = t => !!Q.S.towns[t];
const setAll = L => { for (const k of D.SKILLS) { Q.S.xp[k.id] = D.XPF[k.id === 'hitpoints' ? Math.max(10, L) : L] || 0; Q.S.unlocked[k.id] = true; } Q.S.atkXp = D.XPF[L] || 0; if (Q.S.ath) for (const k of Object.keys(Q.S.ath.xp || {})) Q.S.ath.xp[k] = D.XPF[L]; };
const GATES = D.MONLIST.filter(m => m.boss && !m.raid).sort((a, b) => D.TOWN[a.town].idx - D.TOWN[b.town].idx);

/* the best gear on the shelves the hero can wear: [slot, item id] */
const STATS = it => Object.values(it.stats || it.st || {}).reduce((n, v) => n + (typeof v === 'number' ? v : 0), 0);
const bestGear = () => { const out = {}; for (const it of Object.values(D.ITEMS)) { if (!it.slot || !it.buy || it.unique || it.slot === 'ammo' || /__|bow|staff|wand|knives|robe|hood/.test(it.id)) continue; if (!Q.canEquip(it.id, true).ok) continue;
  const lv = it.req ? Math.max(0, ...Object.values(it.req).filter(Number.isFinite)) : it.lvl || 0, sc = lv * 1000 + it.buy / 1000; if (!out[it.slot] || sc > out[it.slot][1]) out[it.slot] = [it.id, sc]; }
  return Object.entries(out).map(([s, [id]]) => [s, id]); };
const wear = id => { Q.S.inv[id] = (Q.S.inv[id] || 0) + 1; const r = Q.equipItem(id); if (!r || !r.ok) { if (!--Q.S.inv[id]) delete Q.S.inv[id]; return false; } return true; };

const bestFood = () => Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && r.lvl <= Q.lvl('cooking')).map(r => Object.keys(r.out)[0]).filter(id => D.ITEMS[id] && D.ITEMS[id].heal && D.ITEMS[id].type === 'food').sort((a, b) => D.ITEMS[b].heal - D.ITEMS[a].heal || price(a) - price(b))[0] || 'bread';
const NODE_KIND = { fishing: 'fish', woodcutting: 'wood', mining: 'mine', thieving: 'thieve' };
const nodesFor = sk => D.NODES[NODE_KIND[sk]].filter(n => n.lvl <= Q.lvl(sk) && reached(n.town));
const foes = () => D.MONLIST.filter(m => !m.boss && !m.mini && !m.tower && !m.raid && !m.champion && !m.hl && !/^(tw_|champ_)/.test(m.id) && !(Q.isAnimal && Q.isAnimal(m.id)) && reached(m.town) && m.cl <= Q.combatLvl() + 1);
/* run a job for ms and say what it brought, in coins: the purse's change plus the pack's and the bank's */
function job(kind, id, ms, o = {}) {
  const c0 = Q.S.coins, w0 = worth(); if (o.town) Q.S.town = o.town; if (Q.act) Q.stopAct(true);
  const ok = Q.startAct(kind, id, { quiet: true, area: o.area }); if (!ok) return null;
  const sum = o.away ? Q.simulateAway(ms) : Q.simulate(ms); return { purse: Q.S.coins - c0, goods: worth() - w0, ok, sum }; }

/* ---------- rates ---------- */
if (process.argv[2] === 'rates') {
  const levels = process.argv.slice(3).map(Number).filter(Boolean); if (!levels.length) levels.push(30, 50, 70, 85, 99);
  const MIN = 60000, SPAN = 12 * MIN, K = 3600000 / SPAN;
  for (const L of levels) {
    let base = null;
    const fresh = () => { Q.S = base ? structuredClone(base) : Q.newState(); if (!base) { Q.S.settings.notify = false; setAll(L); Q.S.town = 'willowbrook'; Q.S.towns = { willowbrook: { visited: true, boss: false } };
        const cl = Q.combatLvl(); GATES.forEach((b, i) => { if (cl >= b.boss.req && reached(b.town)) { Q.S.towns[b.town].boss = true; const n = D.TOWNS[i + 1]; if (n) Q.S.towns[n.id] = { visited: true, boss: false }; } });
        for (const sk of ['fishing', 'woodcutting', 'mining', 'thieving']) { const t = Object.values(D.ITEMS).filter(it => it.type === 'tool' && it.toolSkill === sk).sort((a, b) => b.tier - a.tier).find(it => Q.toolLevel ? Q.toolLevel(it) <= L : it.tier * 18 <= L + 10); if (t) Q.S.inv[t.id] = 1; }
        Q.fxDirty(); for (const [, id] of bestGear()) wear(id); Q.S.coins = 1e6; Q.S.settings.boardAuto = true;
        /* what being this level pays once (99s and firsts) is settled before anything is measured */
        for (let k = 0; k < 4; k++) { Q.achDirty = true; Q.checkAch(); } base = structuredClone(Q.S); }
      Q.fxDirty(); Q.achDirty = true; Q.checkAch(); };
    fresh(); const rows = [], perH = {}, nodeOf = {};
    /* every spot open: how many an hour, and what an hour sells for */
    for (const sk of Object.keys(NODE_KIND)) { let best = null;
      for (const n of nodesFor(sk).sort((a, b) => b.lvl - a.lvl).slice(0, sk === 'thieving' ? 5 : 99)) { fresh(); const out = n.item, h0 = out ? Q.have(out) : 0, r = job(NODE_KIND[sk], n.id, SPAN, { town: n.town }); if (!r) continue;
        if (out) { const c = (Q.have(out) - h0) * K; if (c > (perH[out] || 0)) { perH[out] = c; nodeOf[out] = n.name; } } const v = (r.purse + r.goods) * K; if (!best || v > best.v) best = { v, name: n.name || n.id, purse: r.purse * K }; }
      if (best) rows.push([sk, best.name, best.v]); }
    /* the seconds of work in one of a thing: gathered, or made from things gathered; null when some part only drops or is
       grown. Things a reached shop sells cost coins instead of time. */
    const shop = new Set(D.TOWNS.filter(t => reached(t.id)).flatMap(t => D.SHOPS[t.id] || [])), REC = Object.values(D.RECIPES).filter(r => r.lvl <= L && !r.once), by = {};
    for (const r of REC) for (const k of Object.keys(r.out)) (by[k] = by[k] || []).push(r);
    const rate = r => { const n = Object.values(r.out)[0], dbl = Math.min(1, Q.dblChance ? Q.dblChance(r.skill) || 0 : 0); return Q.durFor('recipe', r.id) / 1000 / (n * (1 + dbl)); };
    const memo = {}, chain = (id, deep = 0) => { if (id in memo) return memo[id]; if (deep > 6) return null; let best = null; const take = c => { if (c && (!best || c.t + c.coins / 1e3 < best.t + best.coins / 1e3)) best = c; };
      if (perH[id]) take({ t: 3600 / perH[id], coins: 0 });
      if (shop.has(id) && D.ITEMS[id].buy) take({ t: 0, coins: Q.buyPrice(id) });
      for (const r of by[id] || []) take(cost(r, deep + 1)); if (deep === 0) memo[id] = best; return best; };
    const cost = (r, deep = 0) => { let t = rate(r), coins = 0; const n = Object.values(r.out)[0] * (1 + Math.min(1, Q.dblChance ? Q.dblChance(r.skill) || 0 : 0)); for (const [k, c] of Object.entries(r.in)) { const x = chain(k, deep); if (!x) return null; t += x.t * c / n; coins += x.coins * c / n; } return { t, coins }; };
    const bestOf = {}, arb = [];
    for (const r of REC) { const c = cost(r), out = Object.keys(r.out)[0]; if (!c) continue; const v = (price(out) - c.coins) * 3600 / c.t; if (!bestOf[r.skill] || v > bestOf[r.skill].v) bestOf[r.skill] = { v, r, c };
      if (Object.keys(r.in).every(k => shop.has(k)) ) { const spend = Object.entries(r.in).reduce((n, [k, x]) => n + x * Q.buyPrice(k), 0) / Object.values(r.out)[0], gain = price(out) - spend; if (gain > 0) arb.push([r.name, gain, gain * 3600 / rate(r)]); } }
    for (const [sk, b] of Object.entries(bestOf)) rows.push([sk, `${b.r.name} (${(b.c.t).toFixed(0)} s each, sells ${fmt(price(Object.keys(b.r.out)[0]))})`, b.v]);
    { let best = null; for (const m of foes().sort((a, b) => b.cl - a.cl).slice(0, 5)) { fresh(); const f = bestFood(); Q.S.inv[f] = 4000; const r = job('fight', m.id, SPAN, { town: m.town, area: m.area }); if (r && (!best || r.purse + r.goods > best.v)) best = { v: r.purse + r.goods, name: m.name }; } if (best) rows.push(['combat', best.name, best.v * K]); }
    fresh(); const rent = D.TOWNS.filter(t => reached(t.id)).reduce((n, t) => n + D.HOUSES[t.id].rent, 0);
    console.log(`\nLevel ${L} in everything, combat ${Q.combatLvl()}, ${D.TOWNS.filter(t => reached(t.id)).length} towns. Coins an hour of work, every ingredient gathered first:`);
    for (const [sk, name, v] of rows.sort((a, b) => b[2] - a[2])) console.log('  ' + sk.padEnd(13) + String(name).slice(0, 58).padEnd(60) + fmt(v).padStart(11));
    console.log('  rent, every house reached'.padEnd(75) + fmt(rent).padStart(11) + '\n  rent, every upgrade too'.padEnd(76) + fmt(rent * 2.5).padStart(11));
    if (arb.length) console.log('  made wholly from shop goods at a profit: ' + arb.sort((a, b) => b[2] - a[2]).slice(0, 5).map(a => `${a[0]} +${fmt(a[1])} each, ${fmt(a[2])} an hour`).join('; '));
  }
  process.exit(0);
}

/* ---------- a player ---------- */
const who = process.argv[3] || 'checkin', DAYS = +process.argv[4] || 30, SEED = +process.argv[5] || 7, OUT = process.argv[6];
{ let seed = SEED * 7919 % 2147483647; page.ctx.Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const HOUR = 3600000, plan = who === 'keen' ? [['live', 2], ['away', 4], ['live', 2], ['away', 16]] : [['live', 1], ['away', 23]];
Q.S = Q.newState('Sample'); const S = () => Q.S; S().settings.notify = false; S().settings.boardAuto = true; S().q.first_steps = { s: 'done', p: [] };
if (!S().towns.willowbrook) S().towns.willowbrook = { visited: true, boss: false }; S().town = 'willowbrook'; Q.fxDirty();
/* how the hero's hours are shared out: a player who does a bit of everything */
const SHARE = { combat: 22, mining: 13, woodcutting: 10, fishing: 9, thieving: 6, smithing: 8, crafting: 7, cooking: 6, carpentry: 4, enchanting: 4, herbalism: 3, exploration: 5, athletics: 3 };
const spent = Object.fromEntries(Object.keys(SHARE).map(k => [k, 0])); const did = {}; let worked = 0, played = 0, day = 0;
const inn = {}, out = {}, note = (m, k, v) => { if (v) m[k] = (m[k] || 0) + v; };
const REC = Object.values(D.RECIPES).filter(r => !(D.SECRET_RECIPES || []).some?.(s => s.id === r.id) && !/^secret_/.test(r.id));
const shopHas = id => D.TOWNS.some(t => reached(t.id) && (D.SHOPS[t.id] || []).includes(id)) && D.ITEMS[id].buy > 0;
const maker = {}; for (const r of REC) for (const k of Object.keys(r.out)) (maker[k] = maker[k] || []).push(r);
const nodeFor = {}; for (const [sk, kind] of Object.entries(NODE_KIND)) for (const n of D.NODES[kind]) if (n.item) nodeFor[n.item] = [sk, kind, n];
const open = sk => Q.skillUnlocked(sk);
/* the next job on the way to n goes of a recipe: gather, make a part, or the recipe itself; null when a part only drops */
const step = (r, n, deep = 0) => { if (deep > 6 || r.lvl > Q.lvl(r.skill) || !open(r.skill) || Q.recipeGate && Q.recipeGate(r)) return null;
  for (const [id, c] of Object.entries(r.in)) { const short = c * n - Q.have(id); if (short <= 0) continue;
    const g = nodeFor[id]; if (g && reached(g[2].town) && g[2].lvl <= Q.lvl(g[0]) && open(g[0])) return { sk: g[0], kind: g[1], id: g[2].id, town: g[2].town };
    if (shopHas(id) && Q.buyPrice(id) * short < S().coins * .2 && Q.buyPrice(id) < 50) { S().coins -= Q.buyPrice(id) * short; note(out, 'supplies', Q.buyPrice(id) * short); Q.give(id, short); continue; }
    let sub = null; for (const m of (maker[id] || []).filter(m => m !== r).sort((a, b) => a.lvl - b.lvl)) { sub = step(m, Math.ceil(short / m.out[id]), deep + 1); if (sub) break; } if (!sub) return null; return sub; }
  return { sk: r.skill, kind: 'recipe', id: r.id }; };
/* nobody spends most of their time on one skill: past the first twenty hours a skill with more than CAP of all the work rests (CAP=1 for no limit) */
const CAP = +(process.env.CAP || .18), tooMuch = sk => sk !== 'combat' && worked > 20 && (did[sk] || 0) > CAP * worked;
let foeDown = 0, tried = {};
const planFor = (sk, hours) => {
  if (sk === 'combat') { const f = bestFood(), n = Q.have(f); if (n < 60) { const r = (maker[f] || [])[0], s = r && step(r, 200); if (s) return s; if (S().coins > 500) { const p = Math.max(1, price('bread')); Q.give('bread', 60); S().coins -= 60 * Q.buyPrice('bread'); note(out, 'supplies', 60 * Q.buyPrice('bread')); } }
    const L = foes().sort((a, b) => b.cl - a.cl), m = L[Math.min(L.length - 1, foeDown)]; return m && { sk, kind: 'fight', id: m.id, town: m.town, area: m.area }; }
  if (NODE_KIND[sk]) { if (!open(sk)) return null; const n = nodesFor(sk).sort((a, b) => b.lvl - a.lvl)[0]; return n && { sk, kind: NODE_KIND[sk], id: n.id, town: n.town }; }
  if (sk === 'athletics') { if (!open(sk) || !D.ATH) return null; const rows = Object.values(D.ATH).flatMap(c => c && c.rows || []).filter(r => r.lvl <= Q.lvl(sk)).sort((a, b) => b.lvl - a.lvl); return rows[0] && { sk, kind: 'course', id: rows[0].id }; }
  if (!open(sk)) return null;
  for (const r of REC.filter(r => r.skill === sk && r.lvl <= Q.lvl(sk) && !(r.once && Q.have(Object.keys(r.out)[0]))).sort((a, b) => (b.once ? 1 : 0) - (a.once ? 1 : 0) || b.lvl - a.lvl).slice(0, 12)) {
    const goes = r.once ? 1 : Math.max(10, Math.ceil(hours * HOUR / Math.max(500, Q.durFor('recipe', r.id)))); for (const g of [goes, Math.ceil(goes / 4), 200, 40]) { if (g > goes) continue; const s = step(r, g); if (s && !tooMuch(s.sk)) return s; } }
  return null; };
const KIND = id => { const it = D.ITEMS[id]; if (/^ore_/.test(id)) return 'ore'; if (/^raw_/.test(id)) return 'raw fish and meat'; if (/^log_/.test(id)) return 'logs'; if (/^(bar_|plank_)/.test(id)) return 'bars and planks'; if (/^gem_/.test(id)) return 'gems'; if (/^rare_/.test(id)) return 'rare finds'; if (it.slot) return 'gear made or found'; if (it.type === 'food' || it.type === 'potion' || it.drink) return 'food and drink'; return 'everything else'; };
const KEEP = id => { const it = D.ITEMS[id]; if (it.type === 'tool' || /^(chart_|seed_|egg|chest|pouch)/.test(id)) return Infinity; if (id === bestFood()) return 400; if (/^(ore_|log_|bar_|plank_|raw_|crop_|gem_)/.test(id)) return 6000; if (it.slot && it.slot !== 'ammo') return /^(astral|voidsteel)_/.test(id) ? 60 : 0; return it.type === 'resource' ? 6000 : 200; };
const SPEC = process.env.SPEC, specs = () => { if (SPEC) for (const t of D.TOWNS) if (Q.townSpecOpen && Q.townSpecOpen(t.id) && !Q.townSpec(t.id)) S().townSpec[t.id] = { id: SPEC, at: 0 }; };
const sellUp = () => { specs(); const at = S().town, best = SPEC === 'market' && D.TOWNS.map(t => t.id).filter(t => Q.townSpec(t)).sort((a, b) => Q.townSpecRate(b) - Q.townSpecRate(a))[0]; if (best) S().town = best; try { sellAt(); } finally { S().town = at; } };
const sellAt = () => { for (const [bag, name] of [[S().bank, 'bank'], [S().inv, 'pack']]) for (const id of Object.keys(bag)) { const extra = Math.min(bag[id], Q.have(id) - KEEP(id)); if (!(extra > 0) || !(price(id) > 0)) continue; const c = S().coins; Q.sell(id, extra, name); note(inn, 'sold: ' + KIND(id), S().coins - c); } };
/* everything there is to buy, cheapest first; materials a purchase needs come from the pack, or are bought in */
const FURN = D.ROOMS.flatMap(r => r.furn.map(f => [r.id, f])), buyIn = cost => Object.entries(cost).reduce((n, [k, c]) => n + (k === 'coins' ? c : Math.max(0, c - Q.have(k)) * price(k)), 0);
/* a material can be bought in only when the hero could have made or gathered it: the spot or recipe is open to them, all the way down. What only drops, grows or comes home by ship counts as found */
const able = (id, deep = 0) => { if (id === 'coins' || deep > 6) return true; const g = nodeFor[id]; if (g && reached(g[2].town) && open(g[0]) && g[2].lvl <= Q.lvl(g[0])) return true; if (shopHas(id)) return true; const m = maker[id] || []; if (!g && !m.length) return true;
  return m.some(r => open(r.skill) && r.lvl <= Q.lvl(r.skill) && Object.keys(r.in).every(k => able(k, deep + 1))); };
const wants = () => { const L = [], add = (cat, cost, go) => { if (cost) L.push({ cat, cost, go, total: buyIn(cost), wait: Object.keys(cost).find(k => Q.have(k) < cost[k] && !able(k)) }); };
  for (const it of Object.values(D.ITEMS)) if (it.type === 'tool' && it.toolSkill && shopHas(it.id) && !Q.have(it.id) && !Q.shopBuyLock(it.id) && (!Q.toolPrevTier(it.id) || Q.have(Q.toolPrevTier(it.id)))) add('tools', { coins: Q.buyPrice(it.id), ...(Q.shopMaterialCost(it.id) || {}) }, () => { for (const t of D.TOWNS) if (reached(t.id) && (D.SHOPS[t.id] || []).includes(it.id)) { S().town = t.id; if (!Q.shopBuyLock(it.id) && Q.buy(it.id, 1)) return true; } return false; });
  for (const sk of Object.keys(D.SKILL_COMMISSIONS)) { const c = Q.skillCommission(sk); if (c.valid && open(sk) && Q.lvl(sk) >= c.need) add('workshop ranks', c.cost, () => Q.buySkillCommission(sk)); }
  for (const k of ['anvil', 'hammer']) { const c = Q.smithGear(k); if (c.valid && open('smithing') && Q.lvl('smithing') >= c.need) add('anvils and hammers', c.cost, () => Q.buySmithGear(k)); }
  const H = S().house; if (!H.owned) { if (Q.advLvl() >= D.HOUSE.adv) add('cottage', Q.buildCost('house'), () => Q.buyHouse()); }
  else { for (const r of D.ROOMS) if (!H.rooms[r.id]) add('cottage', Q.buildCost('room', r.id), () => Q.buildRoom(r.id));
    for (const [room, f] of FURN) { const t = H.furn[f.id] || 0; if (H.rooms[room] && f.costs[t]) add('cottage', f.costs[t], () => { Q.furnish(f.id); return (H.furn[f.id] || 0) > t; }); }
    for (const p of D.DECOR_LIST) if (!p.keep && !((S().decor || {}).owned || {})[p.id]) add('looks', { coins: p.price }, () => Q.decorBuy(p.id)); }
  for (const p of Object.values(D.WARDROBE_PIECE)) if (reached(p.town) && !Q.wardrobeOwns(p.id)) add('looks', { coins: p.price }, () => { S().town = p.town; return Q.wardrobeWear(p.kind, p.id); });
  if (open('farming')) { add('farm', Q.buildCost('plot'), () => Q.buyPlot()); add('farm', Q.buildCost('pen'), () => Q.buyPen()); }
  for (const [id, p] of Object.entries(D.PROJECTS)) if (!S().projects[id] && reached(p.town) && !p.relic && !(Q.projectState && Q.projectState(id)?.locked)) add('restoration', Q.projectNeed(id), () => { S().town = p.town; return Q.finishProject(id); });
  for (const t of D.TOWNS) { const g = reached(t.id) && Q.gateState(t.id); if (g && g.ready) add('grand openings', g.cost, () => { const ok = Q.grandOpening(t.id); if (ok) log.push(`day ${day + 1}, ${fmt(worked)} h of work: ${t.name}'s grand opening, combat ${Q.combatLvl()}`); return ok; }); }
  for (const t of D.TOWNS) if (reached(t.id)) { if (!Q.houseOwned(t.id)) add('town houses', D.HOUSES[t.id].cost, () => Q.houseBuy(t.id)); else { const c = Q.houseUpCost(t.id); if (c) add('house upgrades', c, () => { const b = Q.houseBox ? Q.houseBox(t.id) : 0; const ok = Q.houseUpgrade(t.id); if (ok && b > 0) { note(inn, 'rent', b); note(out, 'house upgrades', b); } return ok; }); }
    if (Q.townImpOpen(t.id)) for (const k of D.TOWN_IMPROVE.kinds) if (!Q.townImpHas(t.id, k)) add('town improvements', Q.townImpCost(t.id, k), () => Q.townImpBuild(t.id, k)); }
  if (open('research') && S().research.active.length < Q.researchSlots()) for (const t of D.TECHS) if (!t.repeatable && !Q.techReason(t)) add('studies', t.cost, () => Q.startResearch(t.id));
  if (S().equip.weapon === 'astral_sword' || /^astral_sword__/.test(S().equip.weapon || '')) { const b = Q.buildOf(S().equip.weapon); if (b && b.mw < 3 && ((S().smithGear || {}).anvil || 0) >= Q.mwAnvil(S().equip.weapon)) add('masterwork', Q.mwCost(S().equip.weapon, b.mw + 1), () => Q.finishWeapon(S().equip.weapon, 'worn').ok); }
  return L.sort((a, b) => a.total - b.total); };
let firstEmpty = null, lastWant = []; const doneAt = {}, stuck = new Set();
const spend = () => { for (let i = 0; i < 400; i++) { const L = wants().filter(w => !stuck.has(w.cat + JSON.stringify(w.cost))); lastWant = L; const w = L.find(x => !x.wait); if (!w) break; if (w.total > S().coins) break;
    const c0 = S().coins, t0 = S().town; let mats = 0; for (const [k, n] of Object.entries(w.cost)) if (k !== 'coins') { const miss = n - Q.have(k); if (miss > 0) { mats += miss * price(k); S().coins -= miss * price(k); Q.give(k, miss); } }
    const r0 = inn.rent || 0, ok = w.go(); S().town = t0; if (!ok) { S().coins = c0 - 0; stuck.add(w.cat + JSON.stringify(w.cost)); continue; } note(out, w.cat, c0 - S().coins); doneAt[w.cat] = worked; Q.fxDirty(); }
  };
/* when no new study is open yet, the free slots copy field notes, the one study that repeats */
const notes = () => { if (!open('research')) return; for (let k = 0; k < 3 && S().research.active.length < Q.researchSlots(); k++) { const t = D.TECH.field_notes, c0 = S().coins; if (!t || Q.techReason(t) || buyIn(t.cost) > S().coins * .05) return; for (const [id, n] of Object.entries(t.cost)) if (id !== 'coins' && Q.have(id) < n) { S().coins -= (n - Q.have(id)) * price(id); Q.give(id, n - Q.have(id)); } if (!Q.startResearch(t.id)) return; note(out, 'studies', c0 - S().coins); } };
const errands = () => {}; /* the Notice board's orders pay about a fifth over the goods' price for work done by hand (scripts/sim-orders.cjs): left out */
const questDone = new Set(); const quests = () => { const h = Q.advLvl(); for (const q of D.QUESTS) if (!questDone.has(q.id) && q.adv <= h && (!q.town || reached(q.town)) && q.reward && q.reward.coins && !/^gq_|guild/.test(q.id) && !(q.guild)) { questDone.add(q.id); S().coins += q.reward.coins; note(inn, 'quests', q.reward.coins); } };
const rent = () => { for (const t of Q.housesOwned()) note(inn, 'rent', Q.houseCollect(t)); };
const farm = () => { if (!open('farming')) return; S().farm.plots.forEach((p, i) => { if (Q.plotRipe(p)) Q.harvest(i, {}); }); const c = D.CROPS.filter(c => c.lvl <= Q.lvl('farming') && shopHas('seed_' + c.id)).sort((a, b) => b.lvl - a.lvl)[0]; if (!c) return;
  S().farm.plots.forEach((p, i) => { if (p.crop) return; const s = 'seed_' + c.id; if (!Q.have(s)) { const k = Q.buyPrice(s); if (S().coins < k * 4) return; S().coins -= k; note(out, 'supplies', k); Q.give(s, 1); } Q.plant(i, c.id, { quiet: true }); }); };
const dress = () => { for (const [slot, id] of bestGear()) { const now = S().equip[slot]; if (now === id || /^astral_sword__/.test(now || '') && slot === 'weapon') continue; const a = D.ITEMS[id], b = now && D.ITEMS[now]; if (b && (b.buy || 0) >= a.buy) continue;
    if (Q.have(id)) { Q.equipItem(id); continue; } if (!shopHas(id) || Q.buyPrice(id) > S().coins * .4) continue; const k = Q.buyPrice(id); S().coins -= k; note(out, 'gear', k); wear(id); } };
const unlockAll = () => { if (Q.advLvl() >= 6) for (const k of D.SKILLS) if (!S().unlocked[k.id]) { const at = { farming: 5, hunting: 7, research: 12, enchanting: 20, carpentry: 12, herbalism: 12, sailing: 25, beastmastery: 20, magic: 15, ranged: 10, thieving: 13, exploration: 8, athletics: 8 }[k.id] || 6; if (Q.advLvl() >= at) { S().unlocked[k.id] = true; S().xp[k.id] = S().xp[k.id] || 0; Q.fxDirty(); } } };
const bosses = () => { for (const b of GATES) { if (!reached(b.town) || S().towns[b.town].boss || Q.combatLvl() < b.boss.req) continue; if ((tried[b.id] || 0) >= worked - 1 && tried[b.id] !== undefined) continue; tried[b.id] = worked; const f = bestFood(); if (Q.have(f) < 15) Q.give(f, 15); S().hp = Q.maxHp(); S().recoveryLeft = 0; S().town = b.town;
    const c = S().coins, r = Q.startAct('fight', b.id, { quiet: true }) && Q.simulate(5 * 60000); if (Q.act) Q.stopAct(true); worked += 5 / 60; note(inn, 'fights', S().coins - c); if (S().towns[b.town].boss) { const n = D.TOWNS[D.TOWN[b.town].idx + 1]; if (n && !S().towns[n.id]) S().towns[n.id] = { visited: true, boss: false }; log.push(`day ${day + 1}, ${fmt(worked)} h of work: ${b.name} beaten at combat ${Q.combatLvl()}`); } } };
/* the skill a missing material waits for: its spot's, its recipe's, or that of the first part of it out of reach */
const lacking = (id, deep = 0) => { if (deep > 6) return null; const g = nodeFor[id]; if (g && reached(g[2].town)) return g[2].lvl > Q.lvl(g[0]) ? g[0] : null; const r = (maker[id] || []).slice().sort((a, b) => a.lvl - b.lvl)[0]; if (!r) return null; if (r.lvl > Q.lvl(r.skill)) return r.skill; for (const k of Object.keys(r.in)) { const x = lacking(k, deep + 1); if (x) return x; } return null; };
let turn = 0; const chase = () => { const n = {}; for (const w of lastWant) if (w.wait) { const sk = lacking(w.wait); if (sk && open(sk)) n[sk] = (n[sk] || 0) + 1; } return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
const log = [], rows = [];
/* ---------- road: nothing but fighting, fed and dressed, from a new hero to the last gate ---------- */
if (process.argv[2] === 'road') { unlockAll(); for (const k of D.SKILLS) S().unlocked[k.id] = true; S().xp.cooking = D.XPF[99]; Q.fxDirty(); let at = 0, h = 0; const row = [];
  while (h < 220 && at < GATES.length) { S().coins = 5e6; dress(); const f = bestFood(); if (Q.have(f) < 2000) Q.give(f, 4000); const L = foes().sort((a, b) => b.cl - a.cl), m = L[Math.min(L.length - 1, foeDown)]; S().hp = Q.maxHp(); S().recoveryLeft = 0; if (!Q.act || Q.act.id !== m.id) { if (Q.act) Q.stopAct(true); S().town = m.town; Q.startAct('fight', m.id, { quiet: true, area: m.area }); }
    Q.simulate(15 * 60000); h += .25; if (!Q.act) foeDown = Math.min(8, foeDown + 1); else if (foeDown) foeDown--;
    while (at < GATES.length && Q.combatLvl() >= GATES[at].boss.req) { const b = GATES[at]; row.push([b, h]); S().towns[b.town].boss = true; const n = D.TOWNS[D.TOWN[b.town].idx + 1]; if (n) S().towns[n.id] = { visited: true, boss: false }; at++; } }
  /* the work in a town's own quests (guilds left out): kills timed in real fights at that town's gate level, the rest at the game's own pace for the job. Restorations, hosting, crops and visits are not timed */
  const quests = t => D.QUESTS.filter(q => q.town === t && !q.guild && !/^(al|af)_/.test(q.id)), questHours = t => { let n = 0; const g = GATES.find(b => b.town === t); for (const [k, v] of Object.entries({ melee: 1, defence: 1, hitpoints: 1 })) S().xp[k] = D.XPF[Math.max(1, Math.round(g.boss.req * .87))]; S().atkXp = D.XPF[Math.max(1, Math.round(g.boss.req * .87))]; Q.fxDirty(); dress();
    for (const q of quests(t)) for (const o of q.obj || []) { let secs = 0;
      if (o.ev === 'kill' && D.MON[o.key]) { const m = D.MON[o.key], food = bestFood(); if (Q.have(food) < 500) Q.give(food, 1000); S().hp = Q.maxHp(); S().recoveryLeft = 0; if (Q.act) Q.stopAct(true); S().town = m.town; Q.startAct('fight', m.id, { quiet: true, area: m.area }); const k0 = (S().beast.kills || {})[m.id] || 0; Q.simulate(6 * 60000); const k = ((S().beast.kills || {})[m.id] || 0) - k0; secs = o.n * (k ? 360 / k : 60); }
      else { const kind = { mine: 'mine', chop: 'wood', catch: 'fish', thieve: 'thieve' }[o.ev]; const node = kind && (D.NODES[kind].find(x => x.id === o.key) || D.NODES[kind].find(x => x.item === o.key)); const r = !kind && (Object.values(D.RECIPES).find(r => r.out && (r.out[o.key] || r.id === o.key) && r.t) || null); const g2 = nodeFor[o.key];
        if (node) secs = o.n * Q.durFor(kind, node.id) / 1000; else if (o.ev === 'deliver' && g2) secs = o.n * Q.durFor(g2[1], g2[2].id) / 1000; else if (r) secs = o.n * Q.durFor('recipe', r.id) / 1000; else if (/smith|craft|cook|smelt|brew|carve|catch/.test(o.ev)) secs = o.n * 5; }
      n += secs || 0; } return n / 3600; };
  /* the best-paid fighting stat in those quests against the XP that stat needs between the two gates (the stat level at a gate is about 87% of its combat level) */
  const questShare = (b, from) => { const x = {}; for (const q of quests(b.town)) for (const [k, v] of Object.entries((q.reward && q.reward.xp) || {})) x[k] = (x[k] || 0) + v; const at = c => D.XPF[Math.max(1, Math.round(c * .87))]; return Math.round(100 * (x.melee || 0) / (at(b.boss.req) - at(from))); };
  console.log('gate                          combat   hours of fighting   since the last   quests in that town   hours of work in them   their XP, of what the gate needs'); let was = 0, before = 1; for (const [b, t] of row) { console.log(b.name.slice(0, 28).padEnd(30) + String(b.boss.req).padEnd(9) + t.toFixed(1).padStart(8) + (t - was).toFixed(1).padStart(21) + String(quests(b.town).length).padStart(14) + questHours(b.town).toFixed(1).padStart(24) + (questShare(b, before) + '%').padStart(33)); was = t; before = b.boss.req; } if (at < GATES.length) console.log(`stopped at ${h} h, combat ${Q.combatLvl()}`); process.exit(0); }
/* one job; its share of the hours goes to the skill that did the work */
const run = (hours, away, credit) => { const total = Object.values(spent).reduce((a, b) => a + b, 0) + 1; const order = Object.keys(SHARE).sort((a, b) => spent[a] / SHARE[a] - spent[b] / SHARE[b]); const goal = ++turn % 2 ? chase() : null; if (goal) order.unshift(goal); /* every other job goes to what the next purchase waits for */
  const real = hours * HOUR; let p = null, wanted = null, c = 0;
  /* made things are planned half an hour at a time; left alone, a hero is only set to make something the pack can feed for
     three quarters of an hour. What can't start is passed over for the next idea; left with none, they gather */
  const fits = (sk, x) => { if (!x) return false; if (away && x.kind === 'recipe') { const r = D.RECIPES[x.id]; if (r.once || Math.min(...Object.entries(r.in).map(([k, n]) => Q.have(k) / n)) * Q.durFor('recipe', x.id) < .75 * HOUR) return false; } return !(away && sk === 'combat' && x.kind !== 'fight'); };
  const go = x => { if (x.town) S().town = x.town; if (Q.act) Q.stopAct(true); if (x.kind === 'fight') { S().hp = Q.maxHp(); if (S().recoveryLeft) S().recoveryLeft = 0; } c = S().coins; return Q.startAct(x.kind, x.id, { quiet: true, area: x.area }); };
  for (const sk of [...order, ...order.filter(k => NODE_KIND[k])]) { const x = planFor(sk, away ? 1 : .5); if (x && tooMuch(x.sk) && !(NODE_KIND[sk] && order.every(k => tooMuch(k)))) continue; if (fits(sk, x) && go(x)) { p = x; wanted = sk; break; } } if (!p) { log.push(`day ${day + 1}: nothing could start`); return; }
  const sum = away ? Q.simulate(credit * HOUR, real) : Q.simulate(real); const h0 = away ? credit : hours, h = !Q.act ? Math.min(h0, Math.max(.01, sum.actions * (p.kind === 'fight' ? Q.combatInterval() : Q.durFor(p.kind, p.id)) / HOUR)) : h0; if (p.kind === 'fight') { if (!Q.act) foeDown = Math.min(8, foeDown + 1); else if (foeDown) foeDown--; }
  did[p.sk] = (did[p.sk] || 0) + h; spent[p.sk] += h; if (wanted !== p.sk) spent[wanted] += h / 3; if (process.env.JOBS) console.error(`${worked.toFixed(1)}h ${away ? 'away' : 'live'} for ${wanted}: ${p.kind} ${p.id} ${h.toFixed(1)}h, ${sum.actions} goes, level ${Q.lvl(p.sk)}`); worked += h; clock += real * h / h0; const got = S().coins - c, ach = sum.achCoins || 0; note(inn, 'achievements', ach); note(inn, p.sk === 'combat' ? 'fights' : p.sk === 'thieving' ? 'thieving' : 'found while working', got - ach); };
const tidy = () => { unlockAll(); quests(); rent(); farm(); dress(); sellUp(); bosses(); spend(); notes(); };
const t0 = process.hrtime.bigint(); let prev = { inn: {}, out: {} };
for (day = 0; day < DAYS; day++) { stuck.clear();
  for (const [how, h] of plan) { if (how === 'live') { for (let k = 0; k < h * 2; k++) { tidy(); let left = .5; for (let j = 0; j < 4 && left > .05; j++) { const w0 = worked; run(left, false); left -= Math.max(worked - w0, .01); } played += .5; } tidy(); } else { /* the time credited by the game's own bands, spent on a queue of up to five jobs */
      const full = 2 + (Q.awayStamina() || 0) / HOUR, credit = Math.min(h, full) + Math.min(6, Math.max(0, h - full)) * .5 + Math.min(16, Math.max(0, h - full - 6)) * .25; let left = credit; const end = clock + h * HOUR;
      for (let k = 0; k < 5 && left > .05; k++) { const w0 = worked, c = k === 4 ? left : Math.min(left, Math.max(credit / 3, .5)); run(h * c / credit, true, c); left -= Math.max(worked - w0, .01); } clock = end; } }
  const diff = (a, b) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v - (b[k] || 0)]).filter(([, v]) => v)), ready = lastWant.filter(w => !w.wait), left = ready.reduce((n, w) => n + w.total, 0), blocked = lastWant.filter(w => w.wait);
  rows.push({ day: day + 1, worked, played, hero: Q.advLvl(), combat: Q.combatLvl(), towns: D.TOWNS.filter(t => Q.townUnlocked(t.id)).length, coins: S().coins, stock: worth(), rent: Q.housesRentHour(), inn: diff(inn, prev.inn), out: diff(out, prev.out), left, blocked: blocked.length, blockedCoins: blocked.reduce((n, w) => n + (w.cost.coins || 0), 0), next: ready[0] ? ready[0].cat + ' ' + fmt(ready[0].total) : blocked[0] ? `nothing yet (${blocked.length} wait for a skill: ${[...new Set(blocked.map(w => w.wait))].slice(0, 3).join(', ')})` : 'nothing', lv: Object.fromEntries(D.SKILLS.map(k => [k.id, Q.lvl(k.id)])) }); prev = { inn: { ...inn }, out: { ...out } };
  if (process.env.LIVE) { const r = rows[rows.length - 1]; console.error(`day ${r.day} work ${r.worked.toFixed(0)}h hero ${r.hero} cb ${r.combat} towns ${r.towns} coins ${fmt(r.coins)} rent/h ${fmt(r.rent)} next ${r.next} | ${Number(process.hrtime.bigint() - t0) / 1e9 | 0}s`); }
}
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
console.log(`${who}, ${DAYS} days, seed ${SEED}: ${fmt(played)} h at the screen, ${fmt(worked)} h of work done`); console.log(log.join('\n'));
console.log('\nday  work h  hero  combat  towns  coins held   earned/day   rent/day  rent %  spent/day   next to buy');
for (const r of rows) if (r.day <= 3 || r.day % Math.max(1, Math.round(DAYS / 15)) === 0) console.log([String(r.day).padEnd(4), fmt(r.worked).padStart(6), String(r.hero).padStart(5), String(r.combat).padStart(7), String(r.towns).padStart(6), fmt(r.coins).padStart(12), fmt(sum(r.inn)).padStart(12), fmt(r.inn.rent || 0).padStart(10), (100 * (r.inn.rent || 0) / Math.max(1, sum(r.inn))).toFixed(1).padStart(7), fmt(sum(r.out)).padStart(11), '  ' + r.next].join(' '));
console.log('\nearned in all: ' + Object.entries(inn).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${fmt(v)}`).join('; ')); console.log('spent in all: ' + Object.entries(out).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${fmt(v)}`).join('; '));
console.log('still to buy: ' + (lastWant.length ? lastWant.map(w => `${w.cat} ${fmt(w.total)}${w.wait ? ' (needs ' + w.wait + ')' : ''}`).join('; ').slice(0, 600) : 'nothing') + (stuck.size ? `\ncould not buy: ${[...stuck].join(' | ').slice(0, 600)}` : ''));
console.log('hours by skill: ' + Object.entries(did).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ')); console.log('levels: ' + Object.entries(rows[rows.length - 1].lv).map(([k, v]) => `${k} ${v}`).join(', '));
if (OUT) writeFileSync(OUT, JSON.stringify({ who, DAYS, SEED, rows, inn, out, log }, null, 1));
