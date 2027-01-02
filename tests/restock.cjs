/* Restocking while you're away (owner, 22 Dec 2026: "A tenth of your coins", "Fetch more, then go back"; js/restock.js).
   Work that runs out of what it uses buys more from any town reached, food and bait included, for at most a tenth of the
   coins held on leaving; what isn't sold is fetched, and then the task carries on. Runs in Node, no browser. */
const assert = require('assert/strict'), { loadPage, compilePage } = require('./page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, HOUR = 3600e3;
const ALL = D.TOWNS.map(t => t.id);
const hero = (lv = {}, coins = 1000, inv = {}, towns = ALL) => { const S = Q.S = Q.newState('Restock test'); for (const k of Object.keys(D.SK)) S.unlocked[k] = true;
  for (const [k, l] of Object.entries(lv)) S.xp[k] = D.XPF[l]; for (const t of towns) S.towns[t] = S.towns[t] || { visited: true };
  S.inv = {}; S.bank = {}; S.coins = coins; S.seen.items = Object.fromEntries(Object.keys(D.ITEMS).map(id => [id, 1])); Object.assign(S.inv, inv); S.queue = []; S.act = null; Q.act = null; Q.fight = null; Q.fxDirty(); return S; };
const gone = h => Q.simulateAway(h * HOUR, { report: true });
const spent = t => Object.values(t.bought).reduce((n, b) => n + b.cost, 0);
const worked = (r, re) => Object.values(r.activities).filter(a => re.test(a.label)).reduce((n, a) => n + a.worked, 0) / 60000;
const done = []; const check = (name, fn) => { fn(); done.push(name); };

check('cooking with five shrimp left goes fishing for more and comes back to the pan', () => {
  const S = hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 5 }); assert.ok(Q.startAct('recipe', 'cook_shrimp'));
  const r = gone(6); assert.equal(r.stops.length, 0, JSON.stringify(r.stops)); assert.ok(r.trip.fetched.raw_shrimp.times > 1); assert.equal(spent(r.trip), 0, 'nothing sold it');
  assert.ok(worked(r, /^Cooking/) > 60 && worked(r, /^Fishing/) > 60); const own = Q.act.fetch ? Q.act.fetch.back : Q.act; assert.equal(own.id, 'cook_shrimp', 'still the task you left');
  assert.match(Q.tripLines(r.trip).join(' '), /Ran out of raw shrimp \d+ times and caught [\d,]+ more\./);
  assert.match(Q.ui.welcomeBody(r, 6 * HOUR), /Ran out of raw shrimp/); });
check('a bar is mined for, ore and coal both', () => {
  hero({ mining: 60, smithing: 60 }, 0, { ore_iron: 3, ore_coal: 3 }); const id = Object.keys(D.RECIPES).find(k => D.RECIPES[k].out.bar_steel); assert.ok(Q.startAct('recipe', id) || (Object.assign(Q.S.inv, D.RECIPES[id].in), Q.startAct('recipe', id)));
  const r = gone(6); assert.equal(r.stops.length, 0, JSON.stringify(r.stops)); assert.ok(worked(r, /^Mining/) > 10 && worked(r, /^Making/) > 10); });
check('it spends a tenth of the coins held on leaving and no more, at the cheapest reached town', () => {
  hero({ magic: 30 }, 2000, { rune: 6, ore_iron: 5000 }, ['willowbrook']); Q.S.xp.mining = 0; Q.S.seen.items = { rune: 1, ore_iron: 1 }; assert.ok(Q.startAct('alch', 'ore_iron'));
  const r = gone(6); assert.ok(r.trip.bought.rune.n > 0); assert.ok(spent(r.trip) > 100 && spent(r.trip) <= 200, 'spent ' + spent(r.trip)); });
check('what a town far away sells is bought from wherever you stand', () => {
  const salt = Object.values(D.RECIPES).find(r => r.in.salt && r.skill === 'cooking' && !r.once); const inv = Object.fromEntries(Object.entries(salt.in).map(([k, n]) => [k, k === 'salt' ? n : n * 500]));
  hero({ cooking: 99 }, 1e5, inv); assert.ok(!D.SHOPS.willowbrook.includes('salt')); assert.equal(Q.S.town, 'willowbrook'); assert.ok(Q.startAct('recipe', salt.id), salt.id);
  const r = gone(2); assert.ok(r.trip.bought.salt.n > 0); assert.equal(Q.S.town, 'willowbrook', 'and you never left town'); });
check('a town not reached sells nothing', () => {
  const salt = Object.values(D.RECIPES).find(r => r.in.salt && r.skill === 'cooking' && !r.once); const inv = Object.fromEntries(Object.entries(salt.in).map(([k, n]) => [k, k === 'salt' ? n : n * 500]));
  hero({ cooking: 99 }, 1e5, inv, ['willowbrook']); assert.ok(Q.startAct('recipe', salt.id)); const r = gone(2); assert.ok(!r.trip.bought.salt); assert.match(r.stops[0].reason, /Out of/); });
check('a fight out of food: the hero cooks some and goes back to it', () => {
  hero({ melee: 45, atk: 45, defence: 40, hitpoints: 40, fishing: 60, cooking: 60 }, 0, {}); const foe = D.MONLIST.find(m => m.town === 'ironpeak' && !m.boss && !m.mini && !m.champ && !m.tower); Q.S.town = 'ironpeak';
  assert.ok(Q.startAct('fight', foe.id)); const r = gone(6); const F = Object.entries(r.trip.fetched); assert.ok(F.length, 'no food fetched: ' + JSON.stringify(r.stops)); assert.ok(F.every(([id]) => D.ITEMS[id].heal > 0));
  assert.ok(worked(r, /^Fighting/) > 20, 'fought ' + worked(r, /^Fighting/)); });
check('bread is bought in the middle of an ordinary fight, never for a boss', () => {
  hero({ melee: 8, defence: 5, hitpoints: 12 }, 4000, {}, ['willowbrook']); const foe = D.MONLIST.filter(m => m.town === 'willowbrook' && !m.boss && !m.mini && !m.champ && !m.tower).pop(); assert.ok(Q.startAct('fight', foe.id)); Q.S.hp = Math.ceil(Q.maxHp() * .3);
  Q.sim.on = true; Q.sim.trip = Q.newTrip(); try { assert.equal(Q.buyFood(), true); assert.ok(Q.have('bread') > 0); Q.S.inv = {}; const boss = D.MONLIST.find(m => m.boss && m.town === 'willowbrook'); Q.act = { ...Q.act, id: boss.id }; assert.equal(Q.buyFood(), false); assert.equal(Q.refeed(), false, 'and an unbeaten boss is not gone back to'); } finally { Q.sim.on = false; } });
check('a hunt makes more lures; a chosen bait is topped up and never stops the fishing', () => {
  hero({ hunting: 30, cooking: 30 }, 20000, { grain_mash: 3 }); assert.ok(Q.startAct('hunt', D.HUNT_GROUND[0])); let r = gone(1); assert.ok(r.trip.fetched.grain_mash || r.trip.fetched.root_mash, JSON.stringify(r.trip)); assert.equal(r.stops.length, 0, JSON.stringify([r.stops, r.trip]));
  hero({ fishing: 60, cooking: 30 }, 3000, { cut_bait: 4 }); { const by = Q.depthGather().baitBy; for (const f of D.NODES.fish) by[f.id] = 'cut_bait'; } assert.equal(Q.depthBaitNow('trout'), 'cut_bait', 'bait set'); assert.ok(Q.startAct('fish', 'trout') || Q.startAct('fish', D.NODES.fish[3].id)); r = gone(1);
  assert.ok(r.trip.fetched.cut_bait, JSON.stringify(r.trip)); assert.equal(r.stops.length, 0); });
check('the switch turns it off, and a forecast never shops', () => {
  hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 5 }); Q.S.settings.autoRestock = false; Q.startAct('recipe', 'cook_shrimp'); let r = gone(2); assert.match(r.stops[0].reason, /Out of raw shrimp/); assert.equal(Q.act, null);
  hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 5 }); Q.startAct('recipe', 'cook_shrimp'); Q.forecasting = true; try { assert.equal(Q.supplyOut(Q.act), ''); assert.equal(Q.supplyStart({ kind: 'recipe', id: 'cook_shrimp' }), false); } finally { Q.forecasting = false; } });
check('with someone at the screen nothing is bought or fetched', () => {
  hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 2 }); const u = Q.unattended; Q.unattended = () => !!Q.sim.on; try { Q.startAct('recipe', 'cook_shrimp'); Q.advanceTime(60000); assert.equal(Q.act, null); assert.equal(Q.S.coins, 500); assert.match(Q.S.lastPlannedStop, /Out of raw shrimp/); } finally { Q.unattended = u; } });
check('a brew left alone buys crops the hero has grown, at three times their worth, within the tenth', () => {
  const inv = { crop_goldleaf: 2, ore_moonstone: 3000 }, set = grown => { const S = hero({ herbalism: 60, farming: 60 }, 3e6, inv); S.farm.plots = []; S.mast = grown ? { 'crop:goldleaf': 5 } : {}; assert.ok(Q.startAct('recipe', 'brew_prospector_draught')); return S; };
  let S = set(false); let r = gone(1); assert.ok(!r.trip.bought.crop_goldleaf, 'never grown, never sold'); assert.match(r.stops[0].reason, /Out of goldleaf/);
  S = set(true); const x0 = S.xp.herbalism; r = gone(1); const b = r.trip.bought.crop_goldleaf; assert.ok(b.n > 0); assert.equal(b.cost, b.n * Math.ceil(D.ITEMS.crop_goldleaf.val * 3)); assert.ok(b.cost <= 3e5); assert.equal(r.stops.length, 0, JSON.stringify(r.stops));
  assert.ok(worked(r, /^Making/) > 59, 'brewed the whole hour'); const away = S.xp.herbalism - x0;
  /* the same hour at the screen, with the crops already in the pack */
  S = set(true); S.inv.crop_goldleaf = 1e4; const x1 = S.xp.herbalism; const u = Q.unattended; Q.unattended = () => false; try { for (let t = 0; t < 36000; t++) Q.advanceTime(100, 100, Q.act.progress || 0); } finally { Q.unattended = u; } const live = S.xp.herbalism - x1;
  assert.ok(Math.abs(away - live) / live < .08, `away ${away}, at the screen ${live}`);
  S = set(true); S.coins = 5000; r = gone(2); assert.ok(spent(r.trip) <= 500); assert.equal(r.trip.capped, true); assert.match(Q.tripLines(r.trip).join(' '), /Stopped buying at a tenth of your coins/); });
check('crops are bought for brews only, never at the screen, in a forecast or for more than they fetch', () => {
  const set = () => { const S = hero({ herbalism: 60, farming: 60, cooking: 60 }, 1e6, { crop_goldleaf: 2, ore_moonstone: 99 }); S.farm.plots = []; S.mast = Object.fromEntries(D.CROPS.map(c => ['crop:' + c.id, 5])); return S; };
  set(); const u = Q.unattended; Q.unattended = () => false; try { Q.startAct('recipe', 'brew_prospector_draught'); Q.advanceTime(60000); assert.equal(Q.act, null); assert.equal(Q.S.coins, 1e6); } finally { Q.unattended = u; }
  const dish = Object.values(D.RECIPES).find(r => r.skill === 'cooking' && !r.once && r.lvl <= 60 && r.in.crop_potato && Object.keys(r.in).length === 1); assert.ok(dish);
  set(); Object.assign(Q.S.inv, dish.in); assert.ok(Q.startAct('recipe', dish.id), dish.id); let r = gone(1); assert.ok(!r.trip || !r.trip.bought.crop_potato, 'cooking buys none');
  for (const c of D.CROPS) { assert.ok(!Object.values(D.SHOPS).some(l => l.includes('crop_' + c.id)), c.id + ' is on no shelf'); assert.ok(Q.cropPrice('crop_' + c.id) > Q.sellPrice('crop_' + c.id)); }
  for (const x of Object.values(D.RECIPES).filter(x => x.skill === 'herbalism' && Object.keys(x.in).some(k => Q.cropPrice(k)))) { const cost = Object.entries(x.in).reduce((n, [k, q]) => n + (Q.cropPrice(k) || Q.sellPrice(k)) * q, 0), pay = Object.entries(x.out).reduce((n, [k, q]) => n + Q.sellPrice(k) * q, 0); assert.ok(cost > pay, x.id + ' sells for more than its bought crops'); } });
check('with something waiting in the queue, running out ends an open-ended task', () => {
  hero({ fishing: 10, cooking: 10, woodcutting: 10 }, 500, { raw_shrimp: 5 }); Q.startAct('recipe', 'cook_shrimp'); Q.S.queue = [{ kind: 'wood', id: 'normal', rule: 'none', pace: 'steady' }]; let r = gone(2);
  assert.equal(Object.keys(r.trip.fetched).length, 0); assert.equal(Q.act.kind, 'wood');
  hero({ fishing: 10, cooking: 10, woodcutting: 10 }, 500, { raw_shrimp: 5 }); Q.startAct('recipe', 'cook_shrimp', { rule: 'time:60' }); Q.S.queue = [{ kind: 'wood', id: 'normal', rule: 'none', pace: 'steady' }]; r = gone(6);
  assert.ok(r.trip.fetched.raw_shrimp, 'a task with an end set is kept going to it'); assert.equal(Q.act.kind, 'wood'); assert.ok(worked(r, /^Cooking/) >= 59 && worked(r, /^Cooking/) <= 61, 'cooked ' + worked(r, /^Cooking/)); });
check('a queued task short of materials fetches them first', () => {
  hero({ fishing: 10, cooking: 10, woodcutting: 10 }, 500, {}); Q.startAct('wood', 'normal', { rule: 'time:10' }); Q.S.queue = [{ kind: 'recipe', id: 'cook_shrimp', rule: 'time:30', pace: 'steady' }]; const r = gone(2); assert.ok(worked(r, /^Cooking/) >= 29, JSON.stringify(r.stops)); });
check('a trip survives a save, and a broken one gives the task back', () => {
  hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 2 }); Q.startAct('recipe', 'cook_shrimp'); Q.sim.on = true; Q.sim.trip = Q.newTrip(); try { Q.advanceTime(12000); } finally { Q.sim.on = false; } assert.ok(Q.act.fetch, 'out fishing');
  const s = JSON.parse(JSON.stringify(Q.S)); Q.S = s; Q.act = null; Q.resumeAfterLoad(); assert.equal(Q.act.kind, 'fish'); assert.equal(Q.act.fetch.back.id, 'cook_shrimp'); const r = gone(1); assert.ok(worked(r, /^Cooking/) > 1);
  const bad = { act: { kind: 'fish', id: 'shrimp', fetch: { back: { kind: 'recipe', id: 'cook_shrimp' }, steps: [{ kind: 'mine', id: 'nowhere', item: 'gone' }], now: null, for: 'gone' } } }; for (const c of Q.saveChecks) { try { c(bad); } catch {} } assert.equal(bad.act.id, 'cook_shrimp'); });
check('a stop is a stop: the trip goes with the task', () => { hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 2 }); Q.startAct('recipe', 'cook_shrimp'); Q.sim.on = true; Q.sim.trip = Q.newTrip(); try { Q.advanceTime(12000); } finally { Q.sim.on = false; } assert.ok(Q.act.fetch); Q.stopAct(true); assert.equal(Q.act, null); assert.equal(Q.S.act, null); });
/* 26 Dec 2026: a task that has just finished what it was set buys and fetches nothing, and one that hasn't fetches only what it has left to do */
const mash = Object.values(D.RECIPES).find(r => r.name === 'Grain mash').id, wood = { kind: 'wood', id: 'normal', rule: 'none', pace: 'steady' };
check('a finished count buys nothing more, with exactly enough or one to spare', () => { for (const n of [50, 51]) { hero({ cooking: 30, fishing: 30 }, 10000, { bread: n }); Q.startAct('recipe', mash, { rule: 'count:50' }); Q.S.queue = [{ kind: 'fish', id: 'shrimp', rule: 'none', pace: 'steady' }]; const r = gone(1);
  assert.equal(spent(r.trip), 0, n + ' loaves'); assert.equal(Q.have('bread'), n - 50); assert.equal(Q.act.kind, 'fish'); assert.ok(r.stops[0].done && /Finished/.test(r.stops[0].reason)); } });
check('a count fetches only what is left of it, and never does one go too many', () => { hero({ fishing: 10, cooking: 10, woodcutting: 10 }, 500, { raw_shrimp: 50 }); Q.startAct('recipe', 'cook_shrimp', { rule: 'count:50' }); Q.S.queue = [{ ...wood }]; let r = gone(1);
  assert.deepEqual(Object.keys(r.trip.fetched), []); assert.equal(Q.S.stats.cook + Q.S.stats.burn, 50); assert.equal(Q.act.kind, 'wood');
  hero({ fishing: 10, cooking: 10, woodcutting: 10 }, 500, { raw_shrimp: 10 }); Q.startAct('recipe', 'cook_shrimp', { rule: 'count:50' }); Q.S.queue = [{ ...wood }]; r = gone(1); assert.equal(r.trip.fetched.raw_shrimp.n, 40); assert.equal(Q.S.stats.cook + Q.S.stats.burn, 50); });
check('time and level ends are seen before anything is fetched', () => { for (const rule of ['time:30', 'level']) { hero({ fishing: 10, cooking: 10 }, 500, { raw_shrimp: 5 }); Q.startAct('recipe', 'cook_shrimp', { rule }); const a = Q.act; if (rule === 'level') Q.S.xp.cooking = D.XPF[11]; else a.elapsed = 30 * 60000 - 1; assert.equal(Q.supplyOut(a), 'done', rule); assert.equal(Q.act, a); } });
check('“until next level” with nothing in the pack fetches, then works to the level, through a reload too', () => { hero({ fishing: 10, cooking: 10, woodcutting: 10 }, 500, {}); Q.startAct('wood', 'normal', { rule: 'time:10' }); Q.S.queue = [{ kind: 'recipe', id: 'cook_shrimp', rule: 'level', pace: 'steady' }];
  Q.sim.on = true; Q.sim.trip = Q.newTrip(); try { for (let i = 0; i < 90 && !Q.act.fetch; i++) Q.advanceTime(10000, 10000, Q.act.progress || 0); } finally { Q.sim.on = false; } assert.ok(Q.act.fetch, 'fetching'); assert.equal(Q.act.fetch.back.lvlTarget, 11);
  Q.S = JSON.parse(JSON.stringify(Q.S)); Q.act = null; Q.resumeAfterLoad(); gone(3); assert.equal(Q.lvl('cooking'), 11); assert.match(Q.S.lastPlannedStop, /level 11/); });
check('a batch says what came out of it', () => { hero({ cooking: 1 }, 0, { raw_shrimp: 87 }); Q.startAct('recipe', 'cook_shrimp', { limit: 87 }); gone(1); const say = Q.S.lastPlannedStop, [, made, burnt] = say.match(/^(\d+) shrimp made and (\d+) burnt/) || []; assert.ok(burnt > 0, say); assert.equal(+burnt, Q.have('burnt'));
  assert.ok(Q.have('shrimp') - made >= 0 && Q.have('shrimp') - made <= D.DEPTH_PRIZE_N, `${say} ${Q.have('shrimp')} in the pack`); }); /* a lucky extra on the very last go lands after the note */
check('the food plan says when no amount of food is enough, and answers for the creature and gear in front of you at once', () => { hero({ melee: 5, defence: 1, hitpoints: 10, cooking: 20 }, 0, { trout: 2000 }); const S = Q.S, focus = Q.combatFocus, pick = Q.combatPick, modal = Q.modal; let foe = 'troll', body = ''; S.town = 'ironpeak'; S.armourWorn = 1; S.hp = Q.maxHp(); Q.combatFocus = Q.combatPick = () => D.MON[foe]; /* the plan follows the creature picked (1 Jan 2027) */ Q.modal = o => { body = o.body; };
  try { assert.ok(Q.expedition().died); Q.ui.DO.planfood('60'); assert.match(body, /beats you however much you eat/); assert.doesNotMatch(body, /You are ready/); assert.equal(Q.forecast('troll').wins, 0);
    hero({ melee: 8, defence: 5, hitpoints: 10 }, 0, { trout: 300 }); Q.S.armourWorn = 1; Q.S.town = 'willowbrook'; Q.S.hp = Q.maxHp(); foe = 'chicken'; const easy = Q.expedition().perMin; foe = 'goblin_brute'; const hard = Q.expedition().perMin; assert.ok(hard > easy * 2, `${easy} then ${hard} at once`);
    const real = Date.now; Date.now = () => real() + 60000; try { assert.equal(Q.expedition().perMin, hard, 'the same a minute later'); } finally { Date.now = real; } } finally { Q.combatFocus = focus; Q.combatPick = pick; Q.modal = modal; } });
console.log(`restock: ${done.length} checks passed\n  ` + done.join('\n  ')); process.exit(0);
