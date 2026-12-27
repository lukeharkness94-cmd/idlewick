/* Auto-eat's food (owner, 27 Dec 2026: "choose which food you're eating ... a dropdown on everything you've got you can eat
   in your bag", then "you choose what auto-eat does and then if you run out of that, a piece of text shows in the box to
   show 'pick food to auto eat'", "Best fit"). The whole game in Node (tests/page-harness.cjs):
     1  no pick is Best fit: Auto-eat eats as it always did
     2  a picked food is the only one Auto-eat eats; with none of it left it eats nothing, other food or not, and the
        retreat says which food ran out
     3  the Food panel's dropdown lists Best fit and every food held, and asks for another once the pick runs out
     4  an id that is not a food reads as Best fit */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage());
const Q = ctx.DQ, D = Q.data;
assert.deepEqual(loadErrors, [], 'the game loads');
for (const k of ['notify', 'toast', 'save', 'sfx', 'floatAt', 'log']) Q[k] = k === 'save' ? () => true : () => {};
const hero = () => { Q.S = Q.newState(); const S = Q.S; for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[20]; S.atkXp = D.XPF[20];
  S.inv = { shrimp: 40, bread: 5 }; S.settings.autoEat = true; if (S.tut) S.tut.prepareCombat = false; Q.fxDirty(); S.hp = Q.maxHp(); return S; };
/* a creature that never falls and hits hard, fought for a while in the engine's own dry run */
const tough = id => { const m = D.MON[id], keep = { hp: m.hp, maxHit: m.maxHit, hs: m.hs }; m.hp = 1e9; m.hs = 1e9; m.maxHit = Math.max(m.maxHit || 0, 8); return () => Object.assign(m, keep); };
const fight = (S, ms) => { Q.startAct('fight', 'goblin'); assert.equal(S.act && S.act.kind, 'fight', 'the fight starts'); const back = tough('goblin'); if (Q.fight) Q.fight.hp = 1e9; try { Q.simulate(ms); } finally { back(); Q.stopAct(true); } };
const done = [];

/* 1 Best fit */
let S = hero(); assert.equal(S.settings.eatPick, '', 'a new hero starts on Best fit'); assert.equal(Q.eatPick(), '');
fight(S, 10 * 60000); assert.ok(Q.have('shrimp') < 40 || Q.have('bread') < 5, 'Best fit eats');
done.push('no pick eats as before');

/* 2 a pick */
S = hero(); S.settings.eatPick = 'bread'; let why = ''; const stop = Q.stopAct; Q.stopAct = (q, w) => { if (w) why = w; return stop(q, w); };
fight(S, 30 * 60000); Q.stopAct = stop;
assert.equal(Q.have('bread'), 0, 'every bread is eaten'); assert.equal(Q.have('shrimp'), 40, 'and no shrimp, though the bag holds 40');
assert.match(why + ' ' + JSON.stringify(S.lastStop || ''), /bread/i, 'the retreat names the bread: ' + why);
done.push('a picked food is the only one Auto-eat eats, and the retreat says it ran out');

/* 3 the panel */
S = hero(); S.settings.eatPick = '';
const html = () => Q.ui.foodPanelHtml();
{
  let h = html(); assert.match(h, /data-dd="eatpick"/); assert.match(h, /Best fit/); assert.match(h, /Shrimp/); assert.match(h, /Bread/); assert.doesNotMatch(h, /Pick food to auto-eat/);
  S.settings.eatPick = 'trout'; h = html(); assert.match(h, /Auto-eat:<\/span> Pick food/); assert.match(h, /No trout left/);
  Q.ui.render = () => {}; Q.ui.DO.eatpick('x', 'bread'); assert.equal(S.settings.eatPick, 'bread'); Q.ui.DO.eatpick('x', ''); assert.equal(S.settings.eatPick, '');
  done.push('the dropdown lists Best fit and the food held, and asks again once the pick runs out');
}

/* 4 */
S.settings.eatPick = 'bronze_sword'; assert.equal(Q.eatPick(), ''); S.settings.eatPick = 'nonsense'; assert.equal(Q.eatPick(), '');
done.push('an id that is not a food reads as Best fit');
console.log('eat-pick:\n  ' + done.join('\n  '));
