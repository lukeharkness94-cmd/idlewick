/* A taste of each new skill before Grubnash (owner, 22 Dec 2026, second polish sweep: "Taste of new skills";
   js/skill_tastes.js). Between Combat levels Home steps through one short first task in the next skill that can open:
   the farm from Combat 4, the gauntlet from 5, sewing from 6, the hunting ground from 7. Each is walked from its first
   step to its last here; Grubnash's level, food, gear and quests keep their place, a skill already tried is passed over
   and nothing is saved. Node only: the whole game in tests/page-harness.cjs. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage());
assert.deepEqual(loadErrors, [], 'every script loads');
const Q = ctx.DQ, D = Q.data; Q.ui.render = () => {};
const boss = D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === 'grubnash'));
const hero = combat => { /* the forge detour done, a helm on, plenty of food: Home has only training left to say */
  const S = Q.S = Q.newState('Taste', undefined, 'sword'); Q.paused = true;
  for (const id of ['first_steps', 'goblin_menace', 'hungry_cook', 'miners_pick', 'mq_smithing']) S.q[id] = { s: 'done', p: D.QM[id].obj.map(o => o.n) };
  S.q[boss.id] = { s: 'active', p: boss.obj.map(() => 0) }; S.unlocked.cooking = S.unlocked.smithing = true;
  S.xp.cooking = D.XPF[5]; S.xp.smithing = D.XPF[3] + 1; S.xp.fishing = S.xp.woodcutting = D.XPF[8];
  S.inv.shrimp = 60; S.stats.chop = 20; S.stats.kill = 20; S.coins = 200; S.equip.head = 'bronze_helm';
  for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[combat]; S.atkXp = D.XPF[combat]; return S; };
const next = () => Q.journeyNext('boss'), training = (n, why) => assert.match(n.title, /^Train for Grubnash/, why);
const past = { mast: { 'course:speed:1': 10, 'recipe:craft_leather_coif': 3 } };

/* below Combat 4 there is only the road, and Grubnash's level has not moved */
let S = hero(3); training(next(), 'Combat 3 trains'); assert.equal(D.MON.grubnash.boss.req, 8);

/* the farm: chop, buy ten seeds, plant, back to training while they grow, harvest */
S = hero(4); S.stats.chop = 9;
let n = next(); assert.deepEqual([n.sk, n.action, n.a, n.b], ['farming', 'journeytask', 'wood', 'normal']); assert.match(n.detail, /9 \/ 15/);
S.stats.chop = 15; n = next(); assert.deepEqual([n.action, n.a, n.b], ['journeysupply', 'seed_potato', '10']);
S.coins = 3; training(next(), 'a step the hero cannot pay for is not offered'); S.coins = 200;
S.inv.seed_potato = 10; Q.checkActionUnlocks(); assert.ok(Q.skillUnlocked('farming'), 'five seeds teach Farming'); assert.equal(S.inv.seed_potato, 5);
n = next(); assert.deepEqual([n.action, n.a], ['tasteplant', 'potato']); Q.ui.DO.tasteplant('potato');
assert.ok(S.farm.plots.filter(p => p.crop === 'potato').length >= 3, 'every empty plot is planted'); training(next(), 'they grow while you train');
S.gameTime = (S.gameTime || 0) + 30 * 60000; n = next(); assert.equal(n.action, 'tasteharvest'); Q.ui.DO.tasteharvest();
assert.ok(S.stats.harvest > 0 && S.inv.crop_potato > 0, 'the potatoes are in the pack'); training(next(), 'the farm is done');

/* the gauntlet from Combat 5: ten laps of the flour sack */
S = hero(5); S.stats.harvest = 3; Q.checkActionUnlocks();
n = next(); assert.deepEqual([n.sk, n.action, n.a, n.b], ['athletics', 'journeytask', 'course', 'speed:1']);
S.mast = { 'course:speed:1': 10 }; training(next(), 'the gauntlet is done');

/* sewing from Combat 6: Hettie's quest, then three coifs from its cowhide */
S = hero(6); S.stats.harvest = 3; S.mast = { 'course:speed:1': 10 }; Q.checkActionUnlocks();
n = next(); assert.deepEqual([n.sk, n.action, n.a], ['crafting', 'qstart', 'mq_crafting']);
S.unlocked.crafting = true; assert.equal(next().a, 'mq_crafting', 'offered when ten flax opened Crafting first'); S.unlocked.crafting = false;
S.q.mq_crafting = { s: 'active', p: [0, 0] }; n = next(); assert.deepEqual([n.a, n.b], ['wood', 'flax']);
S.inv.flax = 10; S.inv.log_normal = 0; n = next(); assert.deepEqual([n.a, n.b], ['wood', 'normal']);
S.q.mq_crafting = { s: 'ready', p: [10, 5] }; assert.equal(next().action, 'qclaim');
S.q.mq_crafting = { s: 'done', p: [10, 5] }; S.unlocked.crafting = true; S.inv.cowhide = 6; n = next(); assert.deepEqual([n.a, n.b], ['recipe', 'craft_leather_coif']);
S.mast['recipe:craft_leather_coif'] = 3; training(next(), 'sewing is done');

/* the hunting ground from Combat 7: a loaf, ten lures, three animals */
S = hero(7); S.mast = { ...past.mast }; S.stats.harvest = 3; S.q.mq_crafting = { s: 'done', p: [10, 5] }; S.unlocked.crafting = true; S.inv.bread = 0; Q.checkActionUnlocks();
const taste = () => Q.tasteStep();
n = taste(); assert.equal(n.sk, 'hunting'); assert.deepEqual([n.action, n.a], ['journeysupply', 'bread']);
S.inv.bread = 1; n = taste(); assert.deepEqual([n.a, n.b], ['recipe', 'cook_grain_mash']);
S.inv.bread = 0; S.inv.grain_mash = 10; Q.checkActionUnlocks(); assert.ok(Q.skillUnlocked('hunting'), 'lures open Hunting');
const first = D.HUNT_GROUND[0]; n = taste(); assert.deepEqual([n.a, n.b], ['hunt', first]); S.beast.kills[first] = 3; assert.equal(taste(), null, 'nothing left to taste');

/* what comes first still comes first: food, the forge, and the fight once its level is met */
S = hero(5); S.inv = {}; assert.ok(!next().taste, 'food before a taste: ' + next().title);
S = hero(6); delete S.q.miners_pick; delete S.q.mq_smithing; assert.equal(next().a, 'miners_pick', 'the forge detour before a taste');
S = hero(9); assert.ok(!next().taste, 'the boss before a taste: ' + next().title);
/* a skill the hero already knows is passed over */
S = hero(4); S.unlocked.farming = true; S.xp.farming = D.XPF[6]; training(next(), 'a farmer is not sent to plant potatoes');
/* every step names a button that exists */
for (const t of D.TASTES) assert.ok(D.SK[t.sk] && t.from >= 4 && t.from < 8, t.sk);
for (const a of ['tasteplant', 'tasteharvest', 'journeysupply', 'journeytask', 'qclaim', 'qstart']) assert.equal(typeof Q.ui.DO[a], 'function', a);
console.log('PASS a taste of the farm, the gauntlet, sewing and the hunting ground on the way to Grubnash');
