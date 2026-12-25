/* Boss fights, step 9 of the programme (owner, 25 Dec 2026: "15 meals, first win only", "Soften both sides", "Ease floor
   4, label the top"). The whole game in Node (tests/page-harness.cjs):
     1  a first fight against a town boss allows 15 meals, eaten by hand or by Auto-eat; a beaten boss, an ordinary
        creature, a challenge, a champion and a tower floor have no limit
     2  Auto-eat stops at the limit with food still in the pack, live rules and forecasts alike, and the count starts
        again with the next fight; the Healing draught and Second wind still work once the meals are gone
     3  the boss card, the checklist and Home's advice count meals before the first win and healing after it
     4  bosses and tower floors: weak +20% (Focus +40%), resisted 85%, no hidden accuracy, Pin Down and Keep Distance at
        half; ordinary creatures as before; the abilities say so
     5  the Hollow Spire's top floor says it's an optional stretch, no other tower does, and floor 4 is easier than it was */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage());
const Q = ctx.DQ, D = Q.data, UI = Q.ui;
assert.deepEqual(loadErrors, [], 'the game loads');
for (const k of ['notify', 'toast', 'save', 'sfx', 'floatAt']) Q[k] = k === 'save' ? () => true : () => {};
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const hero = (lvl, town) => { Q.S = Q.newState(); const S = Q.S; for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[lvl]; S.atkXp = D.XPF[lvl];
  D.TOWNS.slice(0, D.TOWN[town].idx + 1).forEach(t => { S.towns[t.id] = { visited: true, boss: t.id !== town }; }); S.town = town; S.inv = {}; S.settings.autoEat = true; Q.fxDirty(); S.hp = Q.maxHp(); return S; };
const packed = S => Q.foods().reduce((n, f) => n + Q.have(f), 0);
const done = [], B = D.MON.barnacle;

/* 1 who the limit is for */
let S = hero(30, 'saltmere');
assert.equal(D.BOSS_MEALS, 15); assert.equal(Q.mealCap(B), 15);
for (const m of [D.MON.goblin, D.MONLIST.find(m => m.mini && !m.tower && !m.champ), D.MONLIST.find(m => m.champ), D.MON.tw_shadow]) assert.equal(Q.mealCap(m), Infinity, m.name + ' has no limit');
S.towns.saltmere.boss = true; assert.equal(Q.mealCap(B), Infinity, 'a beaten boss has no limit'); S.towns.saltmere.boss = false;
S.beast.kills.barnacle = 1; assert.equal(Q.mealCap(B), Infinity, 'nor one an older save has a win against'); delete S.beast.kills.barnacle;
done.push('15 meals only before a town boss is first beaten');

/* 2 eating */
S.inv.trout = 40; assert.equal(Q.mealsLeft(), Infinity, 'no fight, no count');
assert.ok(Q.startAct('fight', 'barnacle')); assert.equal(Q.mealsLeft(), 15);
for (let i = 0; i < 15; i++) { S.hp = 1; assert.equal(Q.eat('trout'), true, 'meal ' + (i + 1)); }
S.hp = 1; let said = ''; Q.toast = t => { said = t; }; assert.equal(Q.eat('trout'), false, 'the 16th is refused'); assert.match(said, /15 times/); assert.equal(S.hp, 1); assert.equal(Q.have('trout'), 25, 'and costs nothing'); Q.toast = () => {};
Q.stopAct(true); S.hp = Q.maxHp(); assert.ok(Q.startAct('fight', 'barnacle')); assert.equal(Q.mealsLeft(), 15, 'a new fight starts the count again'); Q.stopAct(true);
/* Auto-eat, in the engine's own dry run: a boss that never falls is fought until the hero stops eating */
{ S = hero(30, 'saltmere'); S.inv.trout = 60; const hp = B.hp; B.hp = 1e7; const real = Q.simulate; let ate = 0;
  Q.simulate = ms => { const r = real(ms); ate = Math.max(ate, 60 - Q.have('trout')); return r; }; const f = Q.forecast('barnacle'); Q.simulate = real; B.hp = hp;
  assert.equal(f.wins, 0); assert.equal(ate, 15, 'Auto-eat takes 15 and no more: ' + ate); assert.equal(Q.have('trout'), 60, 'the forecast costs nothing');
  Q.S.towns.saltmere.boss = true; B.hp = 1e7; ate = 0; Q.simulate = ms => { const r = real(ms); ate = Math.max(ate, 60 - Q.have('trout')); return r; }; Q.forecast('barnacle'); Q.simulate = real; B.hp = hp;
  assert.ok(ate > 15, 'a rematch eats as much as it needs: ' + ate); }
done.push('by hand and by Auto-eat the 16th meal is refused, a new fight counts again, a rematch has no limit');

/* 3 what the screens say */
S = hero(30, 'saltmere'); S.inv.trout = 9; let card = strip(UI.bossReadiness(B));
assert.match(card, /9 of the 15 meals you can eat/, card);
let tip = Q.prepAdvice('barnacle').find(x => x.key === 'food'); assert.equal(tip.title, 'Bring 15 meals'); assert.match(tip.text, /15 times the first time you fight .+, and you’ve packed 9/);
S.inv.trout = 40; card = strip(UI.bossReadiness(B)); assert.match(card, /15 meals, healing \d+/); assert.ok(card.includes('healing ' + 15 * D.ITEMS.trout.heal), 'only the 15 it can use are counted: ' + card);
assert.ok(!Q.prepAdvice('barnacle').some(x => x.key === 'food' && /Bring 15/.test(x.title)));
/* a pack of poor food when a better dish can be cooked now */
S = hero(30, 'saltmere'); S.inv.shrimp = 30; S.xp.fishing = S.xp.cooking = D.XPF[30]; if (!S.unlocked.cooking) S.unlocked.cooking = true; S.inv.raw_trout = 20; tip = Q.prepAdvice('barnacle').find(x => x.key === 'food');
assert.ok(tip && tip.title === 'Bring better food', 'poor food is worth improving: ' + JSON.stringify(tip)); assert.match(tip.text, /You could cook .+, which heals \d+/);
S.towns.saltmere.boss = true; card = strip(UI.bossReadiness(B)); assert.doesNotMatch(card, /meals/, 'after the first win it is healing again: ' + card);
assert.equal(Q.mealPlan(B), null);
done.push('the boss card and the advice count meals before the first win, and offer better food');

/* 4 the softer rules */
const O = D.MON.oldtusk, G = D.MON.boar, T = D.MON.tw_shadow; S = hero(30, 'saltmere'); S.abilities = [];
assert.deepEqual([O, T].map(m => [Q.typeMult(m, 'weak'), Q.typeMult(m, 'resist'), Q.typeRules(m).acc, Q.typeRules(m).pin, Q.typeRules(m).kite]), Array(2).fill([1.2, .85, 1, .88, .85]));
assert.deepEqual([Q.typeMult(G, 'weak'), Q.typeMult(G, 'resist'), Q.typeRules(G).acc, Q.typeRules(G).pin, Q.typeRules(G).kite], [1.5, .5, 1.1, .75, .7], 'ordinary creatures are unchanged');
assert.match(D.AB.pin.text, /bosses −12%/); assert.match(D.AB.kite.text, /bosses −15%/); assert.match(D.AB.focus.text, /bosses 1\.4×/); assert.match(D.BOSSMECH.oldtusk.text, /a quarter less/);
done.push('weak spots and resistance softer on bosses, half-strength bow guards, and the words say so');

/* 5 the towers */
S = hero(99, 'hollow'); S.towers = { hollow: 4 }; UI.towerSelection = null; UI.view = 'tower'; assert.match(strip(UI.V.tower()), /An optional stretch\. At Combat 108, with 25 good meals packed/);
for (const [town, t] of Object.entries(D.TOWERS)) { if (town === 'hollow') continue; assert.ok(!t.stretch, town); }
const F = D.TOWERS.hollow.floors.map(id => D.MON[id]); assert.ok(F[3].hp < F[4].hp, 'floor 4 has less health than the top');
done.push('the Hollow Spire: its top floor is an optional stretch, floor 4 no longer outdoes it');
console.log('PASS boss meals: ' + done.join('; '));
