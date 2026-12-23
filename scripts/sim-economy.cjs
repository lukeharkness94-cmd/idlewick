/* Economy pacing simulator: node scripts/sim-economy.cjs [hours] [--no-economy] [--houses] [--errands]
   A steady, sensible player: rotates the gathering skills every 15 minutes on the best node in the current town,
   sells everything it gathers every 30 minutes, and reaches new towns at Hero-level checkpoints (a stand-in for
   combat progress, which this bot does not simulate). Reports coins against the game's real prices.
   --houses (13 Dec 2026, js/houses.js): the bot also buys each reached town's house as soon as the purse covers its
   coins and the market value of its materials (bought in at their sale value, a stand-in for gathering them), and
   collects the rent every 30 minutes; the rows then show houses owned and rent an hour.
   --errands (22 Dec 2026, js/daily.js): each day's three errands, a day standing for two hours of play, paid at the bot's
   mean gathering level; the rows show what a day's three pay and how many minutes of that hour's income that is.
   --herb (13 Dec 2026, docs/handoff-archive.md (proposals) §1): the Herbalism gap, the time from the Herbalism unlock to the first
   Potion of Might. Scholarship and Herbalism count as open from Hero HERB_AT (default 12, Scholarship's own Hero gate;
   Herbalism's Farming 10 is assumed reached by then). From then the bot keeps its study slots busy on the way to War
   Brewing: Healing draughts first, then the Tier I study with the most XP it can pay for (field notes when none), then
   War Brewing once Scholarship allows; coins come from its purse and materials are bought in at their sale value. The
   potion also needs two sunbloom: the farm below grows them once Farming reaches sunbloom's level and a reached town sells
   its seeds (Mossbarrow from 13 Dec 2026), so the first Might is the later of War Brewing done and that pair picked. Coin rows then include what the studies cost.
   Deterministic (seeded random). No browser, no dependencies. Evidence for balancing only; it changes nothing. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const hours = Number(process.argv.find(a => /^\d+(\.\d+)?$/.test(a)) || 24), noEconomy = process.argv.includes('--no-economy'), withHouses = process.argv.includes('--houses'), withHerb = process.argv.includes('--herb'), withErrands = process.argv.includes('--errands');
const root = path.join(__dirname, '..', 'js');
function boot() {
  let seed = 11; const math = Object.create(Math); math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {} });
  const store = new Map();
  const ctx = vm.createContext({ console, Math: math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), escape, unescape,
    localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), addEventListener() {} } });
  ctx.window = ctx;
  const load = n => vm.runInContext(fs.readFileSync(path.join(root, n + '.js'), 'utf8'), ctx, { filename: n });
  ['util', 'data', 'creatures_expanded', 'skill_expansion_data', 'data2', 'data3', ...(noEconomy ? [] : ['economy']), 'state', 'audio'].forEach(load);
  /* pre-tuning comparison: the engine still reads D.ECONOMY, so supply the original gathering values */
  if (noEconomy) ctx.DQ.data.ECONOMY = { version: 0, gatherCoinScale: 1, gatherTownScale: [1, 3, 8, 20, 50, 50, 50, 50], fishPouchChance: .008, fishChestChance: .001, woodNestChance: .008, mineGemChance: .04, mineCoinChance: .004 };
  const q = ctx.DQ; q.notify = q.pulse = q.floatAt = q.flash = q.burstAt = q.burstEl = q.toast = q.go = () => {};
  ['engine', 'systems', 'plan', 'meta', 'mastery'].forEach(load);
  q.ui = { V: {}, DO: {}, B: {}, homeSections: [], render() {}, tabState: () => null }; q.tips = { item: () => '' }; q.goals = () => [];
  ['research', 'journey', 'local_standing', ...(process.env.NO_PERKS ? [] : ['skill_perks'])].forEach(load);
  /* builds cost materials as well as coins since 28 Nov 2026 (build_costs.js): the table below lists their coin part */
  load('build_costs');
  /* the game loads this last, after every ladder is defined: each gathering spot and recipe on its own level */
  if (!process.env.NO_SPREAD) load('level_spread');
  /* skill depth (29 Nov 2026): quality, spot events, rare finds and by-products ride on every gathering action; NO_DEPTH=1 to compare */
  if (!process.env.NO_DEPTH) { load('depth'); load('depth_gather'); }
  load('thieving_jobs'); /* burglaries and heists: approaches, kits (11 Dec 2026) */
  if (withErrands) load('daily'); /* the day's errands (22 Dec 2026): only when asked, so the default run is unchanged */
  if (withHouses) { load('houses'); /* town houses and their rent (13 Dec 2026): only when asked, so the default run is unchanged */
    /* planks come with Carpentry (skills_new_data.js, not loaded here): price the ones a house asks for as that file does */
    const D = q.data; for (const h of Object.values(D.HOUSES)) for (const k of Object.keys(h.cost)) if (!D.ITEMS[k] && k.startsWith('plank_')) { const log = D.ITEMS['log_' + k.slice(6)];
      D.ITEMS[k] = { id: k, name: 'Plank', type: 'resource', val: Math.round(log.val * 1.15) + 1, buy: Math.round(log.buy * 2.4) }; } }
  q.S = q.newState(); q.fxDirty(); return q;
}
const q = boot(), D = q.data, S = q.S; S.settings.notify = false;
const TOWN_AT = { willowbrook: 1, mossbarrow: 12, saltmere: 22, ironpeak: 38, gloomfen: 52, emberfall: 66, skyreach: 84, hollow: 96 };
const KIND = { fishing: 'fish', woodcutting: 'wood', mining: 'mine' };
/* houses: buy what is affordable (materials bought in at their sale value), collect every 30 minutes */
let rentIn = 0, housesSpent = 0; const matValue = cost => Object.entries(cost).reduce((n, [k, c]) => n + (k === 'coins' ? 0 : c * (D.ITEMS[k].val || 0)), 0);
const houseTurn = () => { for (const t of D.TOWNS) { if (!S.towns[t.id] || q.houseOwned(t.id)) continue; const h = D.HOUSES[t.id], mv = matValue(h.cost);
    if (S.coins < h.cost.coins + mv) continue; const c0 = S.coins; S.coins -= mv; for (const [k, n] of Object.entries(h.cost)) if (k !== 'coins') q.give(k, n); if (q.houseBuy(t.id)) housesSpent += c0 - S.coins; else S.coins = c0; }
  for (const t of q.housesOwned()) rentIn += q.houseCollect(t); };
/* the Herbalism gap (--herb): studies toward War Brewing, paid from the purse */
const HERB_AT = Number(process.env.HERB_AT || 12), herb = { open: null, heal: null, warbrew: null, gloomfen: null, spent: 0, farm: null, sunSeed: null, sunbloom: null, seeds: 0, flv: {} };
const buyIn = cost => Object.entries(cost).reduce((n, [k, c]) => n + (k === 'coins' ? c : c * (D.ITEMS[k].val || 0)), 0);
const study = t => { const c0 = S.coins, price = buyIn(t.cost); if (S.coins < price) return false; S.coins -= price - (t.cost.coins || 0);
  for (const [k, n] of Object.entries(t.cost)) if (k !== 'coins') q.give(k, n); if (q.startResearch(t.id)) { herb.spent += c0 - S.coins; return true; } S.coins = c0; return false; };
const herbTurn = m => {
  if (q.advLvl() < HERB_AT) return; if (herb.open === null) { herb.open = m; S.unlocked.research = true; S.unlocked.herbalism = true; S.xp.research = S.xp.research || 0; q.fxDirty(); }
  const R = S.research; if (herb.heal === null && q.techDone('herbalism')) herb.heal = m; if (herb.warbrew === null && q.techDone('warbrew')) herb.warbrew = m;
  if (herb.gloomfen === null && S.towns.gloomfen) herb.gloomfen = m;
  while (herb.warbrew === null && R.active.length < q.researchSlots()) {
    const open = t => !q.techReason(t) && !R.active.some(a => a.id === t.id);
    const next = [D.TECH.herbalism, D.TECH.warbrew].find(open) || D.TECHS.filter(t => t.tier === 1 && !t.repeatable && open(t) && S.coins >= buyIn(t.cost)).sort((a, b) => q.researchXp(b) - q.researchXp(a))[0] || D.TECH.field_notes;
    if (!next || !open(next) || !study(next)) break;
  }
};
/* the farm (--herb): three plots kept planted with the best crop the hero may grow whose seeds a reached town sells,
   bought from the purse; ripe plots are picked at a check-in every FARM_EVERY minutes (default 15). Farming opens at
   Hero 5 (its own gate: chops and potato seeds come at once). The first sunbloom pair is the Might potion's crop. */
const FARM_EVERY = Number(process.env.FARM_EVERY || 15), seedShops = () => D.TOWNS.filter(t => S.towns[t.id]).flatMap(t => D.SHOPS[t.id] || []);
const farmTurn = m => {
  if (q.advLvl() < 5) return; if (!S.unlocked.farming) { S.unlocked.farming = true; S.xp.farming = S.xp.farming || 0; q.fxDirty(); q.syncPlots(); herb.farm = m; }
  if (m % FARM_EVERY) return;
  S.farm.plots.forEach((pl, i) => { if (q.plotRipe(pl)) q.harvest(i, {}); });
  if (herb.sunbloom === null && (S.inv.crop_sunbloom || 0) >= 2) herb.sunbloom = m;
  const sold = new Set(seedShops()), best = D.CROPS.filter(c => c.lvl <= q.lvl('farming') && sold.has('seed_' + c.id)).sort((a, b) => b.lvl - a.lvl)[0];
  if (herb.sunSeed === null && sold.has('seed_sunbloom') && q.lvl('farming') >= D.CROP.sunbloom.lvl) herb.sunSeed = m;
  if (!best) return; S.farm.next = best.id;
  S.farm.plots.forEach((pl, i) => { if (pl.crop) return; if (!q.have('seed_' + best.id)) { const at = S.town; S.town = D.TOWNS.filter(t => S.towns[t.id] && (D.SHOPS[t.id] || []).includes('seed_' + best.id)).pop().id;
    const c0 = S.coins; if (q.buy('seed_' + best.id, 1)) herb.seeds += c0 - S.coins; S.town = at; } q.plant(i, best.id, { quiet: true }); });
};
let earned = 0; const sellAll = () => { for (const [id, n] of Object.entries({ ...S.inv })) { const it = D.ITEMS[id]; if (it && it.val > 0 && n > 0 && it.type !== 'tool') { const c = S.coins; q.sell(id, n, 'pack'); earned += S.coins - c; } } };
/* the day's errands (--errands): the mean of each kind's pay at the bot's level, added to the purse every two hours */
let dayPay = 0, errandsPaid = 0; const errandTurn = m => { const lv = Math.round(Object.keys(KIND).reduce((n, s) => n + q.lvl(s), 0) / 3);
  dayPay = ['gather', 'make', 'fight'].reduce((n, k) => { const e = D.DAILY_ERRANDS.filter(x => x.kind === k); return n + e.reduce((t, x) => t + q.dailySize(x, lv).pay, 0) / e.length; }, 0);
  if (m % 120 === 0) { S.coins += Math.round(dayPay); errandsPaid += Math.round(dayPay); } };
const rows = [], marks = [0.5, 1, 2, 4, 8, 12, 16, 24, 36, 48].filter(h => h <= hours);
let last = { t: 0, coins: 0 };
for (let m = 1; m <= hours * 60; m++) {
  const hero = q.advLvl();
  for (const [t, lv] of Object.entries(TOWN_AT)) if (hero >= lv && !S.towns[t]) { S.towns[t] = { visited: true, boss: false }; const prev = D.TOWNS[D.TOWN[t].idx - 1]; if (prev && S.towns[prev.id]) S.towns[prev.id].boss = true; }
  S.town = D.TOWNS.filter(t => S.towns[t.id]).pop().id;
  if (!q.act || m % 15 === 1) {
    const skills = ['fishing', 'woodcutting', 'mining'].filter(s => q.skillUnlocked(s)), sk = skills[Math.floor(m / 15) % skills.length], kind = KIND[sk];
    const nodes = D.NODES[kind].filter(n => n.lvl <= q.lvl(sk)), here = nodes.filter(n => n.town === S.town).sort((a, b) => b.lvl - a.lvl)[0] || nodes.sort((a, b) => b.lvl - a.lvl)[0];
    if (here) { S.town = here.town; q.startAct(kind, here.id, { quiet: true }); }
  }
  q.simulate(60000);
  if (m % 30 === 0) sellAll();
  if (withHouses && m % 30 === 0) houseTurn();
  if (withErrands && m % 30 === 0) errandTurn(m);
  if (withHerb) { farmTurn(m); herbTurn(m); if (m % 60 === 0) herb.flv[m / 60] = q.lvl('farming'); }
  const h = m / 60;
  if (marks.includes(h)) { rows.push({ h, hero: q.advLvl(), town: S.town, coins: Math.round(S.coins), perHour: Math.round((S.coins - last.coins) / (h - last.t)), houses: withHouses ? q.housesOwned().length : 0, rent: withHouses ? q.housesRentHour() : 0, spent: housesSpent, rentIn, dayPay: Math.round(dayPay) }); last = { t: h, coins: S.coins }; }
}
if (withErrands) { console.log('Daily errands: a day\'s three, one day standing for two hours of play');
  console.log('hour  a day\'s three pay  minutes of that hour\'s income'); for (const r of rows) console.log(String(r.h).padEnd(6) + String(r.dayPay).padEnd(19) + (r.dayPay / r.perHour * 60).toFixed(1)); console.log(`paid in all: ${errandsPaid}\n`); }
const price = id => D.ITEMS[id] && D.ITEMS[id].buy;
const reach = c => { const r = rows.find(x => x.coins >= c); return r ? r.h + 'h' : '> ' + hours + 'h'; };
console.log(`Idlewick economy simulation · ${hours}h active play · reward cuts ${noEconomy ? 'OFF (pre-tuning values)' : 'ON (current)'}${withHouses ? ' · buying houses' : ''}`);
console.log('hour  hero  town         coins     coins/hr' + (withHouses ? '  houses  rent/hr  spent on houses  rent collected' : ''));
for (const r of rows) console.log(String(r.h).padEnd(6) + String(r.hero).padEnd(6) + r.town.padEnd(13) + String(r.coins).padEnd(10) + (withHouses ? String(r.perHour).padEnd(10) + String(r.houses).padEnd(8) + String(r.rent).padEnd(9) + String(r.spent).padEnd(17) + r.rentIn : r.perHour));
const goals = [
  ['Tier 2 tool', price('tool_axe_2')], ['Tier 3 tool', price('tool_axe_3')], ['Tier 4 tool', price('tool_axe_4')], ['Cottage (+ 40 logs, 5 bronze bars)', D.HOUSE.price],
  ['Kitchen (+ 20 oak logs, 10 bronze bars)', (D.ROOMS.find(r => r.id === 'kitchen') || {}).price], ['Workshop (+ 20 oak planks, 15 iron bars)', (D.ROOMS.find(r => r.id === 'workshop') || {}).price],
  ...Object.entries(D.PROJECTS).filter(([, p]) => p.cost.coins >= 1000).map(([id, p]) => ['Project: ' + p.name, p.cost.coins]),
  ['Scholarship tier III project (typical)', Math.round((D.TECHS.filter(t => t.tier === 3 && t.cost.coins).map(t => t.cost.coins).sort((a, b) => a - b)[2]) || 0)]
].filter(g => g[1]);
console.log('\nFirst time the purse covers each price (spending nothing):');
for (const [name, c] of goals) console.log('  ' + name.padEnd(46) + String(c).padStart(7) + '  ' + reach(c));
if (withHerb) {
  const sun = D.CROP && D.CROP.sunbloom, grow = sun ? Math.round(sun.secs / 60) : 0, fmtM = n => n === null ? 'not in ' + hours + 'h' : (n / 60).toFixed(1) + 'h';
  const warb = D.TECH.warbrew, might = herb.warbrew === null || herb.sunbloom === null ? null : Math.max(herb.warbrew, herb.sunbloom);
  const shops = D.TOWNS.filter(t => (D.SHOPS[t.id] || []).includes('seed_sunbloom')).map(t => t.name).join(', ');
  console.log(`\nHerbalism gap (War Brewing: Tier ${warb.tier}, Scholarship ${D.SCHOLAR_TIER[warb.tier]}, ${warb.cost.coins} coins${Object.entries(warb.cost).filter(([k]) => k !== 'coins').map(([k, n]) => ' + ' + n + ' ' + k).join('')}, ${warb.mins} min):`);
  console.log(`  Scholarship and Herbalism open (Hero ${HERB_AT})   ${fmtM(herb.open)}`);
  console.log(`  Healing draughts researched                ${fmtM(herb.heal)}`);
  console.log(`  War Brewing researched                     ${fmtM(herb.warbrew)}   (${herb.open === null || herb.warbrew === null ? '-' : ((herb.warbrew - herb.open) / 60).toFixed(1) + 'h after the unlock'})`);
  console.log(`  Mucklefen reached                           ${fmtM(herb.gloomfen)}`);
  console.log(`  Sunbloom plantable (Farming ${sun.lvl}; seeds: ${shops})   ${fmtM(herb.sunSeed)}   (${grow} min to grow)`);
  console.log(`  First two sunbloom picked                  ${fmtM(herb.sunbloom)}`);
  console.log(`  First Potion of Might                      ${fmtM(might)}   (${might === null || herb.open === null ? '-' : ((might - herb.open) / 60).toFixed(1) + 'h after the unlock'})`);
  console.log(`  Farming level by hour (three plots, picked every ${FARM_EVERY} min): ${Object.entries(herb.flv).filter(([h]) => [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24].includes(+h)).map(([h, l]) => h + 'h ' + l).join(', ')}`);
  console.log(`  Spent on studies (coins, materials at sale value): ${herb.spent}; on seeds: ${herb.seeds}`);
}
