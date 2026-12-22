/* The forge detour before Grubnash (owner, 20 Dec 2026, polish sweep step 3): from Combat 5 Home steps through
   A Miner's Pick, Mining 2, The Cold Forge (which now pays Smithing to level 3), a bronze helm smithed from its bars
   and worn; the Before <boss> checklist offers a piece the hero can smith ahead of buying one; Mossbarrow offers a
   restoration after 10 minutes without a reward (30 elsewhere). Node only: the whole game in tests/page-harness.cjs. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');

const { ctx, loadErrors } = loadPage(compilePage());
assert.deepEqual(loadErrors, [], 'every script loads');
const Q = ctx.DQ, D = Q.data;
Q.ui.render = () => {};

const hero = combat => {
  const S = Q.S = Q.newState('Forge', undefined, 'sword'); Q.paused = true;
  for (const id of ['first_steps', 'goblin_menace', 'hungry_cook']) S.q[id] = { s: 'done', p: D.QM[id].obj.map(o => o.n) };
  const boss = D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === 'grubnash'));
  S.q[boss.id] = { s: 'active', p: boss.obj.map(() => 0) };
  S.unlocked.cooking = true; S.xp.cooking = D.XPF[5]; S.inv.shrimp = 40;
  S.xp.fishing = D.XPF[8]; S.xp.woodcutting = D.XPF[8]; S.stats.chop = 20;
  for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[combat]; S.atkXp = D.XPF[combat];
  return S;
};
const next = () => Q.journeyNext('boss');

/* below Combat 5 there is no detour */
let S = hero(3);
assert.equal(Q.forgeStep(D.MON.grubnash.boss.req), null, 'no detour before Combat 5');
assert.doesNotMatch(next().title, /Miner/);

/* from Combat 5: the pickaxe quest, then Mining 2, then The Cold Forge */
S = hero(6);
assert.ok(Q.combatLvl() >= 5 && Q.combatLvl() < D.MON.grubnash.boss.req, 'combat between 5 and Grubnash');
let n = next();
assert.equal(n.action, 'qstart'); assert.equal(n.a, 'miners_pick'); assert.match(n.title, /A Miner's Pick/);
S.q.miners_pick = { s: 'active', p: [0, 0] };
n = next(); assert.equal(n.action, 'journeytask'); assert.equal(n.a, 'wood', 'first objective: chop the pit props');
S.q.miners_pick = { s: 'ready', p: [10, 4] };
n = next(); assert.equal(n.action, 'qclaim'); assert.equal(n.title, 'Collect your pickaxe');
S.q.miners_pick = { s: 'done', p: [10, 4] }; Q.give('tool_pick_0.5', 1);
assert.ok(Q.skillUnlocked('mining'), 'pickaxe and chops open Mining');
n = next(); assert.equal(n.title, 'Mine copper ore'); assert.match(n.detail, /The Cold Forge/, 'Mining 2 for The Cold Forge');
S.xp.mining = D.XPF[2];
n = next(); assert.equal(n.action, 'qstart'); assert.equal(n.a, 'mq_smithing');
S.q.mq_smithing = { s: 'active', p: [10, 0, 0] };
n = next(); assert.equal(n.a, 'mine'); assert.equal(n.b, 'tin', 'next objective: tin');

/* the quest pays Smithing to level 3 */
assert.deepEqual({ ...D.QM.mq_smithing.reward.xp }, { smithing: D.XPF[3] + 1 });
assert.equal(D.lvlOf(D.XPF[3] + 1), 3);

/* then the helm: smith it from the quest's bars, wear it, and the detour is over */
S.q.mq_smithing = { s: 'done', p: [10, 10, 20] }; S.unlocked.smithing = true; S.xp.smithing = D.XPF[3] + 1; S.inv.bar_bronze = 5;
n = next(); assert.equal(n.title, 'Smith a bronze helm'); assert.equal(n.b, 'smith_bronze_helm');
S.inv.bar_bronze = 3; S.inv.bronze_helm = 1;
n = next(); assert.equal(n.action, 'equip'); assert.equal(n.a, 'bronze_helm');
S.inv.bronze_helm = 0; S.equip.head = 'bronze_helm';
assert.equal(Q.forgeStep(D.MON.grubnash.boss.req), null, 'done once the forge quest is done and a helm is worn');
/* then the road goes on: a first task in a new skill where one is due (owner, 22 Dec 2026, js/skill_tastes.js), else training */
assert.ok(next().taste, 'the detour over, a taste of the next skill: ' + next().title);
S.stats.harvest = 3; S.mast = { 'course:speed:1': 10, 'recipe:craft_leather_coif': 3 }; S.q.mq_crafting = { s: 'done', p: [10, 5] };
assert.match(next().title, /Train for Grubnash/);

/* a dropped helm does not skip the quests; it only ends the smithing part */
S = hero(6); S.equip.head = 'bronze_helm';
assert.equal(next().a, 'miners_pick', 'a worn helm still leaves the pickaxe quest');
S.q.miners_pick = { s: 'done', p: [10, 4] }; S.q.mq_smithing = { s: 'done', p: [10, 10, 20] };
assert.equal(Q.forgeStep(D.MON.grubnash.boss.req), null);

/* short of bars, smelt; out of ore, mine copper then tin to the count wanted */
S = hero(6); S.q.miners_pick = { s: 'done', p: [10, 4] }; S.q.mq_smithing = { s: 'done', p: [10, 10, 20] }; Q.give('tool_pick_0.5', 1);
S.unlocked.smithing = true; S.xp.smithing = D.XPF[3] + 1; S.xp.mining = D.XPF[2];
S.inv.ore_copper = 1; S.inv.ore_tin = 1; S.inv.bar_bronze = 1;
assert.equal(next().b, 'smelt_bronze');
S.inv.ore_copper = 0; S.inv.ore_tin = 0;
assert.equal(next().b, 'copper');

/* the Before Grubnash checklist: a piece the hero can smith comes before the shop */
S = hero(Math.max(8, D.MON.grubnash.boss.req)); S.unlocked.smithing = true; S.xp.smithing = D.XPF[3] + 1; S.inv.bar_bronze = 2;
const a = Q.bossArmour(); assert.equal(a.smith, 'smith_bronze_helm'); assert.equal(a.slot, 'head');
const item = Q.bossChecklist().items.find(i => i.key === 'armour');
assert.match(item.label, /^Smith a bronze full helm/); assert.equal(item.action.do, 'skillrecipe');
S.inv.bar_bronze = 0; assert.ok(!Q.bossArmour().smith, 'nothing to smith with: the shop as before');

/* Mossbarrow's restoration gap is 10 minutes, elsewhere 30 */
assert.equal(Q.BEAT_GAP_TOWN.mossbarrow, 10 * 60e3); assert.equal(Q.BEAT_GAP_MS, 30 * 60e3);
console.log('forge detour: pickaxe, Mining 2, The Cold Forge, Smithing 3 helm, checklist and Mossbarrow gap all pass');
