/* Home's Next step for a hero who only takes the defaults (defaults-only run, 14 Dec 2026).
   1. The Auto board. With the board on Auto the abilities are chosen as each fight
   starts (js/combat_board.js), so the Next step never asks for an ability slot or swap by hand: doing it would turn Auto
   off, and leaving it parked Home on that step for good. The defaults-only run found it at Old Tusk: a sword hero
   switched to a shortbow for the boar's weakness sat on "Swap Power Strike for Aimed Shot". With Auto off the step is
   still offered.
   2. Food. The boss food tip and the Before <boss> checklist's Get food cooked the first dish in the recipe book the
   pack allowed, then sent everyone for shrimp: the run met Frostmaw with sardines (17% forecast; 96% with salmon). They
   now cook what heals most, or catch the best fish here first.
   3. Weak spots. The weakness tip wore the first weapon of the right kind in the pack, and the upgrade tip then sent the
   hero back to the stronger one: a bow hero at Barnacle swapped a bronze warhammer and the iron sword for 48 hours with
   an iron warhammer in the pack. It now names the best one owned, and never one a weapon you own clearly outclasses.
   4. Mid-fight. Halfway through a boss fight Home said "Rest to full health first" and offered fishing.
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
/* weak spots: the best weapon of the kind, and no swap back and forth */
{
  const barnacle = pack => {
    const S = Q.S = Q.newState('Weak spot', undefined, 'bow'); Q.paused = true;
    S.town = 'saltmere';
    S.towns = { willowbrook: { visited: true, boss: true }, mossbarrow: { visited: true, boss: true }, saltmere: { visited: true, boss: false } };
    Object.assign(S.xp, { melee: D.XPF[20], defence: D.XPF[22], hitpoints: D.XPF[21], ranged: D.XPF[19] }); S.atkXp = D.XPF[25];
    for (const id of Object.keys(S.inv)) if (D.ITEMS[id] && D.ITEMS[id].slot === 'weapon') delete S.inv[id];
    for (const id of [...pack, 'iron_sword']) S.inv[id] = 1;
    Q.equipItem('iron_sword'); Q.fxDirty(); S.hp = Q.maxHp();
    return Q.prepAdvice('barnacle');
  };
  const weapons = tips => [...tips].filter(t => t.action === 'equip' && D.ITEMS[t.a] && D.ITEMS[t.a].slot === 'weapon').map(t => t.a).join(',');
  /* the bronze warhammer comes first in the pack, the iron one after it */
  assert.equal(weapons(barnacle(['bronze_hammer', 'iron_hammer'])), 'iron_hammer', 'Barnacle is weak to crush: wear the iron warhammer, not the first hammer in the pack');
  Q.equipItem('iron_hammer'); Q.fxDirty();
  assert.equal(weapons(Q.prepAdvice('barnacle')), '', 'with the iron warhammer on, no tip sends the hero back to the sword');
  /* only a bronze warhammer: the iron sword outclasses it, so the tip does not offer it */
  const bronzeOnly = weapons(barnacle(['bronze_hammer']));
  assert.ok(!bronzeOnly.split(',').includes('bronze_hammer'), 'a warhammer the iron sword outclasses is not offered: ' + bronzeOnly);
  /* and Home's Next step settles: following it a few times never swaps weapons back and forth */
  barnacle(['bronze_hammer', 'iron_hammer']); const worn = [];
  for (let i = 0; i < 4; i++) { const n = Q.journeyNext(); if (n.action !== 'equip') break; Q.equipItem(n.a); Q.fxDirty(); worn.push(n.a); }
  assert.ok(new Set(worn).size === worn.length, 'the Next step never puts a weapon back on: ' + worn);
  /* 4. mid-fight: no "Rest to full health first" (it would send the hero fishing out of the boss fight) */
  Q.S.hp = Math.ceil(Q.maxHp() / 3);
  assert.ok([...Q.prepAdvice('barnacle')].some(t => t.key === 'rest'), 'out of a fight, low health asks for a rest');
  assert.ok(Q.startAct('fight', 'barnacle', { quiet: true }), 'the boss fight starts');
  Q.S.hp = Math.ceil(Q.maxHp() / 3);
  assert.ok(![...Q.prepAdvice('barnacle')].some(t => t.key === 'rest'), 'halfway through the boss fight, no rest tip');
  Q.stopAct && Q.stopAct();
}
console.log('journey-defaults: ok (' + auto.title + ')');
