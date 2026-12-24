/* Exploration's walks fill in a map (owner, 24 Dec 2026: "A map you fill in", "Help the towns beside it", "Three long
   walks"; js/chart_data.js, js/charts.js, js/ruins.js): three places round every town, found by walking with one of them in
   mind; ruins rebuilt once and changed for nothing; the coast path, the mountain pass and the high road. Older saves keep
   what their walks earned. It replaces tests/staged-ruins.cjs (a ruin was only a shortcut before). Node only. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, C = D.CHART, T = D.TOWNS.map(t => t.id), HOUR = 3600000, copy = o => JSON.parse(JSON.stringify(o));
const base = copy(heroes(Q).find(h => h.name === 'late, books and joinery').save);
base.workers = []; base.houses = {}; base.pets.active = null; Object.assign(base.research, { active: [], notes: false }); delete base.chart; delete base.ruins; base.mast = {}; base.queue = []; base.gameTime = 0;
for (const t of T) { base.towns[t] = { visited: true, boss: true }; } base.unlocked.exploration = true;
base.seen = { ...(base.seen || {}), items: Object.fromEntries(Object.keys(D.ITEMS).map(k => [k, 1])) }; base.settings.autoRestock = false;
const open = (s, lvl = 99) => { const x = copy(s); x.xp.exploration = D.XPF[lvl]; Q.S = Q.checkSave ? Q.checkSave(x) : x; for (const f of Q.saveChecks) f(Q.S); Q.act = null; Q.save = () => true; Q.fxDirty(); return Q.S; };
const walk = (id, n) => { for (let i = 0; i < n; i++) Q.walkDone(id); };
const pass = h => { for (let t = 0; t < h * HOUR; t += 5000) Q.advanceWorld(5000); };
const oneOf = (town, kind) => walk('observe_' + town, Q.placeNeed(town, kind));

/* ---------- the tables ---------- */
for (const [i, t] of T.entries()) { const c = C.towns[t]; assert.ok(c, t); assert.ok(T.includes(c.next) && c.next !== t);
  for (const k of C.kinds) { assert.ok(c[k].name && c[k].line.length > 20, `${t} ${k}`); const [x, y] = c[k].at; assert.ok(x > 6 && x < 484 && y > 10 && y < 244, `${t} ${k} is on the map`); if (i) assert.ok(C.need[k][i] > C.need[k][i - 1], 'later towns take longer'); }
  for (const id of Object.keys(c.cost)) assert.ok(id === 'coins' || D.ITEMS[id], id); assert.ok(D.ITEMS['crop_' + c.crop[0]]);
  const [id2, n2] = Object.entries(c.carry)[0], r = D.RECIPES['observe_' + t], first = D.SURVEYS.find(s => s.town === t).material;
  assert.ok(n2 * D.ITEMS[id2].val <= Math.max(12, r.out[first] * D.ITEMS[first].val) * 1.2, `${t}: the second goods are worth no more than the first (${n2 * D.ITEMS[id2].val})`); }
assert.equal(new Set(T.flatMap(t => C.kinds.map(k => C.towns[t][k].name)).concat(C.long.map(w => w.mark.name))).size, 27, 'every place has its own name');

/* ---------- looking for something ---------- */
let S = open(base);
assert.equal(Q.placeLook('willowbrook'), 'way', 'a new hero looks for the quicker way first'); const slow = Q.durFor('recipe', 'observe_willowbrook'), other = Q.durFor('recipe', 'observe_mossbarrow');
walk('observe_willowbrook', Q.placeNeed('willowbrook', 'way') - 1); assert.equal(Q.placeHas('willowbrook', 'way'), false); const xp0 = S.xp.exploration; walk('observe_willowbrook', 1);
assert.ok(Q.placeHas('willowbrook', 'way')); assert.ok(S.xp.exploration > xp0, 'a find pays XP'); assert.equal(Q.durFor('recipe', 'observe_willowbrook'), Math.round(slow * .75)); assert.equal(Q.durFor('recipe', 'observe_mossbarrow'), other, 'only that town’s walks');
assert.equal(Q.placeLook('willowbrook'), 'goods', 'then the next thing, by itself');
assert.ok(Q.setLook('willowbrook', 'ruin')); assert.equal(Q.placeLook('willowbrook'), 'ruin'); assert.equal(Q.setLook('willowbrook', 'way'), false, 'not something already found'); walk('observe_willowbrook', 3); assert.equal(Q.placeCount('willowbrook', 'ruin'), 3); assert.equal(Q.placeCount('willowbrook', 'goods'), 0);
{ const s0 = Q.save; Q.save = () => false; assert.equal(Q.setLook('willowbrook', 'goods'), false); assert.equal(Q.placeLook('willowbrook'), 'ruin', 'a choice that can’t be saved isn’t made'); Q.save = s0; }
/* the second goods, and choosing between the two */
Q.setLook('willowbrook', 'goods'); oneOf('willowbrook', 'goods'); const r1 = D.RECIPES.observe_willowbrook;
assert.deepEqual(copy(Q.recipeOut(r1)), { ore_quartz: 2, feather: 1 }); assert.ok(Q.setCarry('willowbrook', 'log_oak')); assert.deepEqual(copy(Q.recipeOut(r1)), { log_oak: 2, feather: 1 }); assert.equal(Q.walkGoods('willowbrook'), 'log_oak');
assert.equal(Q.setCarry('willowbrook', 'ore_iron'), false); assert.ok(Q.setCarry('willowbrook', 'ore_quartz')); assert.equal(Q.setCarry('mossbarrow', 'crop_wheat'), false, 'not before it’s found');
/* all three found: walks still go on, and look for nothing */
oneOf('willowbrook', 'ruin'); assert.equal(Q.placesFound('willowbrook'), 3); assert.equal(Q.placeLook('willowbrook'), null); walk('observe_willowbrook', 5); assert.equal(Q.placeCount('willowbrook', 'ruin'), Q.placeNeed('willowbrook', 'ruin'));

/* ---------- ruins ---------- */
S = open(base, 9); oneOf('willowbrook', 'way'); oneOf('willowbrook', 'goods'); oneOf('willowbrook', 'ruin'); S.coins = 1e6; S.inv = {}; S.bank = {}; S.xp.exploration = D.XPF[9];
assert.match(Q.ruinWhy('willowbrook'), /Exploration 10/); S.xp.exploration = D.XPF[50]; Q.fxDirty(); assert.ok(Q.ruinWhy('willowbrook'), 'planks and bars are missing'); assert.match(Q.ruinWhy('mossbarrow'), /found/);
const stock = t => { for (const [k, n] of Object.entries(C.towns[t].cost)) if (k !== 'coins') Q.give(k, n); }; stock('willowbrook');
{ const s0 = Q.save; Q.save = () => false; const held = copy(S.inv); assert.equal(Q.ruinSet('willowbrook', 'garden'), false); S = Q.S; assert.equal(S.coins, 1e6); assert.deepEqual(copy(S.inv), held); assert.equal(Q.ruinUse('willowbrook'), null, 'nothing spent when it can’t be saved'); Q.save = s0; }
assert.ok(Q.ruinSet('willowbrook', 'garden')); S = Q.S; assert.equal(S.coins, 1e6 - 400); assert.equal(Q.have('plank_normal'), 0);
/* a garden puts its crop in the bank by game time, and nothing in a forecast */
pass(3); assert.equal(S.bank.crop_potato, 18, 'six potatoes an hour'); Q.forecasting = true; pass(2); Q.forecasting = false; assert.equal(S.bank.crop_potato, 18);
/* a stall: no bread in either town, and changing it costs nothing */
const coins = S.coins; assert.deepEqual(copy(Q.recipeIn(r1)), { bread: 1 }); assert.ok(Q.ruinSet('willowbrook', 'stall')); assert.equal(Q.S.coins, coins); assert.deepEqual(copy(Q.recipeIn(r1)), {}); assert.deepEqual(copy(Q.recipeIn(D.RECIPES.observe_mossbarrow)), {}, 'the next town too'); assert.deepEqual(copy(Q.recipeIn(D.RECIPES.observe_saltmere)), { bread: 1 }); S = Q.S;
S.inv = {}; S.bank = {}; Q.give('chart_willowbrook', 1); assert.ok(Q.canMake(r1), 'a walk with lunch laid on needs nothing'); assert.equal(Q.supplyInfo({ kind: 'recipe', id: r1.id }), null); pass(5); assert.equal(S.bank.crop_potato || 0, 0, 'no potatoes while it’s a stall');
/* a lookout: rare finds in both towns, of every kind, once */
const spot = t => 'survey:' + t, rare = t => Q.depthRareMult('exploration', spot(t)); let was = rare('willowbrook'), moss = rare('mossbarrow'), salt = rare('saltmere'); Q.ruinSet('willowbrook', 'lookout'); assert.equal(rare('willowbrook'), was * 1.5); assert.equal(rare('mossbarrow'), moss * 1.5); assert.equal(rare('saltmere'), salt);
S = Q.S; oneOf('mossbarrow', 'way'); oneOf('mossbarrow', 'goods'); oneOf('mossbarrow', 'ruin'); stock('mossbarrow'); S.coins = 1e6; assert.ok(Q.ruinSet('mossbarrow', 'lookout')); assert.equal(rare('mossbarrow'), moss * 1.5, 'two lookouts beside a town count once'); assert.equal(rare('saltmere'), salt * 1.5);
{ const n = D.NODES.fish.find(x => x.town === 'willowbrook'); if (n) assert.ok(Q.chartMult('fish:' + n.id) >= 1.5, 'fishing there as well'); }
/* at 99 every ruin does more */
assert.equal(Q.mapNamed(), false); Q.S.xp.exploration = D.XPF[99]; Q.fxDirty(); assert.ok(Q.mapNamed()); assert.equal(Q.gardenCrop('willowbrook').n, 12); assert.equal(rare('willowbrook'), was * 2); assert.equal(Q.legendBoost('exploration', spot('saltmere')), 2); assert.equal(Q.legendBoost('exploration', spot('hollow')), 1); assert.equal(Q.legendBoost('fishing', spot('saltmere')), 1);
const d0 = Q.depthDblExtra('exploration', spot('willowbrook')); Q.ruinSet('willowbrook', 'stall'); assert.ok(Math.abs(Q.depthDblExtra('exploration', spot('willowbrook')) - d0 - .1) < 1e-9);

/* ---------- the long walks ---------- */
S = open(base, 89); const coast = D.RECIPES.walk_coast, high = D.RECIPES.walk_high; assert.equal(coast.lvl, 70); assert.equal(D.RECIPES.walk_pass.lvl, 80); assert.equal(high.lvl, 90);
for (const t of T) delete S.seen.items['chart_' + t]; S.inv = {}; S.bank = {}; assert.match(Q.recipeGate(coast), /Chart Withy Green/); for (const t of T) Q.give('chart_' + t, 1); assert.equal(Q.recipeGate(coast), ''); delete S.towns.hollow; assert.match(Q.recipeGate(high), /Reach the Hollow Crown/); S = open(base, 99);
/* the same XP an hour as the best town walk with its quicker way known */
const hollow = D.RECIPES.observe_hollow; assert.ok(Math.abs(coast.xp / coast.t - hollow.xp / (hollow.t * .75)) < 1e-4);
assert.deepEqual(copy(Q.recipeOut(coast)), { ore_quartz: 12, log_ash: 12, ore_silver: 12 }); assert.deepEqual(copy(Q.recipeIn(coast)), { bread: 3 });
oneOf('willowbrook', 'way'); oneOf('willowbrook', 'goods'); Q.setCarry('willowbrook', 'log_oak'); assert.equal(Q.recipeOut(coast).log_oak, 12, 'and what each town’s own walks bring home');
assert.deepEqual([0, 1, 2, 3].map(n => Q.depthKey({ kind: 'recipe', id: 'walk_coast', count: n })), ['survey:willowbrook', 'survey:mossbarrow', 'survey:saltmere', 'survey:willowbrook'], 'each town’s rare find gets its try');
const w = C.walk.walk_coast; assert.equal(Q.decorOwned('keep_whale_tooth'), false); walk('walk_coast', w.need); assert.ok(Q.longFound('walk_coast')); assert.ok(Q.decorOwned('keep_whale_tooth'), 'the landmark leaves something for the shelf'); walk('walk_coast', 3); assert.equal(Q.longCount('walk_coast'), w.need);

/* ---------- played for real: live and away agree, and a forecast finds nothing ---------- */
const run = steps => { S = open(base, 60); S.inv = { bread: 60 }; S.bank = {}; Q.give('chart_willowbrook', 1); assert.ok(Q.startAct('recipe', 'observe_willowbrook', { quiet: true })); for (let i = 0; i < steps; i++) Q.simulate(HOUR / 4 / steps); return copy(Q.S.chart.t.willowbrook); };
const away = run(1); assert.ok(away.way === Q.placeNeed('willowbrook', 'way') && away.goods > 0, JSON.stringify(away)); assert.ok(Q.have('ore_quartz') + (Q.S.bank.ore_quartz || 0) >= 60); assert.deepEqual(run(900), away, 'a second at a time and all at once find the same');
S = open(base, 60); S.inv = { bread: 60 }; Q.give('chart_willowbrook', 1); const before = JSON.stringify(Q.S.chart); Q.startAct('recipe', 'observe_willowbrook', { quiet: true }); Q.forecast(D.MONLIST[0].id); assert.equal(JSON.stringify(Q.S.chart), before, 'a forecast leaves the map alone');

/* ---------- older saves ---------- */
const old = copy(base); old.ruins = { willowbrook: { stage: 2, tracked: false }, saltmere: { stage: 1, tracked: true } }; old.mast = { 'recipe:observe_willowbrook': 2, 'recipe:observe_mossbarrow': 40, 'recipe:observe_ironpeak': 400 };
old.depth = { ...(old.depth || {}), own: { exploration: 'survey:gloomfen' }, method: { exploration: 'carto' } }; S = open(old);
assert.equal(S.ruins, undefined); assert.ok(Q.placeHas('willowbrook', 'way'), 'a finished ruin was that town’s shortcut, and still is'); assert.equal(Q.placeCount('willowbrook', 'goods'), 2);
assert.ok(Q.placeHas('mossbarrow', 'way') && Q.placeHas('mossbarrow', 'goods')); assert.equal(Q.placeCount('mossbarrow', 'ruin'), 8, 'every walk already taken counts'); assert.equal(Q.placesFound('ironpeak'), 3); assert.equal(Q.ruinUse('ironpeak'), null);
assert.equal(Q.ruinUse('gloomfen'), 'lookout', 'your own region is the ruin there, rebuilt'); assert.equal(S.depth.own.exploration, undefined); assert.equal(Q.depthMethod('exploration').id === 'carto', false);
/* loading it again changes nothing, and nonsense is dropped */
const once = copy(S.chart); S = open(S); assert.deepEqual(copy(S.chart), once);
const odd = copy(base); odd.chart = { t: { willowbrook: { way: -4, goods: 1e9, ruin: 'x', look: 'gold', use: 'castle', carry: true }, atlantis: { way: 3 }, hollow: { use: 'stall' } }, w: { walk_coast: 999, walk_moon: 3 } }; S = open(odd);
assert.deepEqual(copy(S.chart), { t: { willowbrook: { way: 0, goods: 12, ruin: 0, carry: true } }, w: { walk_coast: 40 } });
console.log('PASS charts: places, goods, ruins and their uses, the long walks, older saves');
