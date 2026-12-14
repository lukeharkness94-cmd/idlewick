/* Home's Next step for a hero who only takes the defaults (defaults-only run, 14 Dec 2026).
   1. The Auto board. With the board on Auto the abilities are chosen as each fight
   starts (js/combat_board.js), so the Next step never asks for an ability slot or swap by hand: doing it would turn Auto
   off, and leaving it parked Home on that step for good. The defaults-only run found it at Old Tusk: a sword hero
   switched to a shortbow for the boar's weakness sat on "Swap Power Strike for Aimed Shot". With Auto off the step is
   still offered.
   2. Food. The boss food tip and the Before <boss> checklist's Get food cooked the first dish in the recipe book the
   pack allowed, then sent everyone for shrimp: the run met Frostmaw with sardines (17% forecast; 96% with salmon). They
   now cook what heals most, or catch the best fish here first.
   Node only: the whole game in tests/page-harness.cjs. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');

const { ctx, loadErrors } = loadPage(compilePage());
assert.deepEqual(loadErrors, [], 'every script loads');
const Q = ctx.DQ, D = Q.data;
/* the stand-in page cannot draw a page */
Q.ui.render = () => {};

const oldTusk = boardAuto => {
  const S = Q.S = Q.newState('Auto board', undefined, 'sword'); Q.paused = true;
  S.settings.boardAuto = boardAuto;
  S.town = 'mossbarrow';
  S.towns = { willowbrook: { visited: true, boss: true }, mossbarrow: { visited: true, boss: false } };
  for (const id of ['first_steps', 'goblin_menace', 'hungry_cook', 'chiefs_end', 'boar_hunt']) S.q[id] = { s: 'done', p: D.QM[id].obj.map(o => o.n) };
  S.q.king_of_the_wood = { s: 'active', p: D.QM.king_of_the_wood.obj.map(() => 0) };
  Object.assign(S.xp, { melee: 9436, defence: 7990, hitpoints: 10304, ranged: 601, cooking: 3502, fishing: 1405 });
  S.atkXp = 9636; S.unlocked.ranged = true; S.unlocked.cooking = true;
  for (const [id, n] of Object.entries({ bow_normal: 1, iron_body: 1, bronze_legs: 1, iron_shield: 1, bronze_helm: 1, bronze_sword: 1, sardine: 13 })) S.inv[id] = n;
  for (const id of ['bow_normal', 'iron_body', 'bronze_legs', 'bronze_helm']) Q.equipItem(id);
  S.abilities = ['power', 'bash']; S.bossPrep = { grubnash: 'tried', oldtusk: 'tried' };
  Q.fxDirty(); S.hp = Q.maxHp();
  assert.ok(Q.combatLvl() >= D.MON.oldtusk.boss.req, 'at the Old Tusk gate: combat ' + Q.combatLvl());
  return Q.journeyNext();
};

/* Auto off: the hand-set board still hears that Power Strike does nothing with a bow */
const manual = oldTusk(false);
assert.ok(['abil', 'abilswap'].includes(manual.action), 'with Auto off the Next step offers the ability fix: ' + JSON.stringify(manual));
/* Auto on (a new hero's default): the step moves past it, and the forecast already counts Auto's pick */
const auto = oldTusk(true);
assert.ok(!['abil', 'abilswap'].includes(auto.action), 'with Auto on the Next step leaves abilities to Auto: ' + JSON.stringify(auto));
assert.ok(Q.boardAuto(), 'reading the Next step leaves Auto on');

/* food: the dish that heals most, not the first in the book */
{
  const S = Q.S = Q.newState('Food', undefined, 'sword'); Q.paused = true;
  S.unlocked.cooking = true; S.xp.cooking = D.XPF[40]; S.xp.fishing = D.XPF[40];
  S.inv.raw_shrimp = 20; S.inv.raw_sardine = 3; delete S.inv.bread; Q.fxDirty();
  const firstInBook = Object.values(D.RECIPES).find(r => r.skill === 'cooking' && Q.canMake(r) && Object.keys(r.out).some(id => D.ITEMS[id] && D.ITEMS[id].heal));
  assert.equal(firstInBook.id, 'cook_shrimp', 'the book lists shrimp first (what the old pick took)');
  assert.equal(Q.bestCookNow().id, 'cook_sardine', 'sardines heal more than shrimp');
  let focused = null; const focus0 = Q.ui.focusTask; Q.ui.focusTask = (page, id) => { focused = id; };
  Q.ui.DO.bossfood(); Q.ui.focusTask = focus0;
  assert.equal(focused, 'cook_sardine', 'the checklist\'s Get food opens the dish that heals most');
  const fish = Q.bestFishHere();
  assert.ok(fish && fish.heal > D.ITEMS.sardine.heal, 'at Fishing and Cooking 40 a better fish than sardine bites here: ' + (fish && fish.out));
  const shrimpOrBetter = Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && r.lvl <= Q.lvl('cooking') && Object.keys(r.in || {}).length === 1)
    .map(r => [Object.keys(r.in)[0], D.ITEMS[Object.keys(r.out)[0]]]).filter(([raw, it]) => it && it.heal && (D.NODES.fish || []).some(n => n.item === raw && n.lvl <= Q.lvl('fishing') && Q.nodeHere(n)));
  assert.ok(shrimpOrBetter.every(([, it]) => it.heal <= fish.heal), 'it is the best one catchable here');
}
console.log('journey-defaults: ok (' + auto.title + ')');
