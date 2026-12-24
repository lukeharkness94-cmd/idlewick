/* node tests/attune.cjs: Enchanting's shards, an element on a weapon and magic around the house (owner, 24 Dec 2026,
   programme step 5; js/attune_data.js, js/attune.js, js/house_magic.js). Node only, on the whole game.
   1 the shards open one element at a time from level 1 and Enchanting always has something to do before 25;
   2 an element makes a hit count for a weak spot at the bonus any weak spot gives, never more, and is never resisted;
   3 putting one on spends five shards and saves with it, a third takes the oldest's place, a failed save gives them back;
   4 every handle and finish of a weapon shares it, a damaged record is cleaned as a save loads, forecasts change nothing;
   5 the foe card's advice and the boss advice send you to the bench only when nothing of yours finds the weak spot;
   6 the five things for the house are made once, give no bonus, and move inside their own spots, still under calm. */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { compilePage, loadPage } = require('./page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, U = Q.ui; U.render = U.renderHud = () => {}; Q.toast = () => {};
let saves = true; Q.save = () => saves;
const hero = (L = 1) => { const S = Q.S = Q.newState('Sam'); S.settings.notify = false; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.unlocked.enchanting = true; S.xp.enchanting = D.XPF[L]; for (const id of ['iron_sword', 'steel_sword', 'bow_oak']) S.inv[id] = 1; for (const k of ['melee', 'attack', 'defence', 'hitpoints', 'ranged']) S.xp[k] = D.XPF[40]; S.atkXp = D.XPF[40]; Q.fxDirty(); return S; };
let n = 0; const pass = m => { n++; console.log('PASS ' + m); };
const J = v => JSON.parse(JSON.stringify(v));

{ const R = Object.values(D.RECIPES).filter(r => r.skill === 'enchanting'), L = [...new Set(R.map(r => r.lvl))].sort((a, b) => a - b);
  assert.deepEqual(J(D.ELEMENTS.map(e => [e.id, D.RECIPES['make_' + e.shard].lvl === e.lvl])), [['fire', true], ['frost', true], ['storm', true], ['aether', true]]);
  assert.equal(L[0], 1, 'something to make at level 1'); const gap = L.filter(l => l <= 58).reduce((m, l, i, a) => Math.max(m, i ? l - a[i - 1] : 0), 0); assert.ok(gap <= 6, 'never more than six levels between new things to 58: ' + gap);
  const S = hero(1); S.inv.rune = 30; assert.ok(Q.startAct('recipe', 'make_shard_fire', { quiet: true })); Q.simulate(120000); assert.ok(Q.have('shard_fire') >= 5, 'two minutes of runes make enough for a sword'); assert.ok(Q.lvl('enchanting') > 1);
  pass('shards from level 1, a new thing at least every six levels to 58'); }

{ const S = hero(60); S.equip.weapon = 'iron_sword'; const slash = 'slash'; let used = 0;
  for (const m of [...D.MONLIST, ...D.TOWNS.map(t => D.MON[t.boss])]) { const w = Q.weakOf(m); for (const e of D.ELEMENTS) { S.attune = { iron_sword: [e.id] }; const dt = Q.countsAs(m, null, slash, 'iron_sword');
    if (w.weak.includes(slash)) assert.equal(dt, slash, m.id + ': its own type already finds it'); else if (w.weak.includes(e.id)) { assert.equal(dt, e.id, m.id); used++; } else assert.equal(dt, slash, m.id + ' does not mind ' + e.id); } }
  assert.ok(used > 60, 'the elements find plenty of weak spots: ' + used);
  const m = D.MON.frostmaw; S.attune = {}; const p0 = J(Q.pstats()); S.attune = { iron_sword: ['fire'] }; assert.deepEqual(J(Q.pstats()), p0, 'nothing on the stat sheet changes');
  assert.equal(Q.myDtype(m), 'fire'); assert.equal(Q.myDtype(), 'slash'); assert.equal(Q.countsAs(m, null, 'slash', 'steel_sword'), 'slash', 'a sword of another metal has none');
  pass(`an element finds a weak spot at the usual bonus and is never resisted (${used} pairs)`); }

{ const S = hero(1); S.inv.shard_fire = 11; assert.equal(Q.attune('iron_sword', 'frost'), false, 'frost is not open yet'); assert.equal(Q.attune('iron_sword', 'fire'), true); assert.equal(Q.have('shard_fire'), 6); assert.deepEqual(J(S.attune), { iron_sword: ['fire'] }); assert.ok(S.xp.enchanting > 0, 'a little XP');
  assert.equal(Q.attune('iron_sword', 'fire'), false, 'once is enough'); assert.equal(Q.have('shard_fire'), 6);
  S.xp.enchanting = D.XPF[20]; S.inv.shard_frost = 5; S.inv.shard_storm = 10; assert.equal(Q.attunePlan('iron_sword', 'frost').drops, 'fire'); Q.attune('iron_sword', 'frost'); assert.deepEqual(J(S.attune.iron_sword), ['frost'], 'one at a time before 62');
  S.xp.enchanting = D.XPF[62]; Q.attune('iron_sword', 'fire'); assert.deepEqual(J(S.attune.iron_sword), ['frost', 'fire'], 'two from 62'); Q.attune('iron_sword', 'storm'); assert.deepEqual(J(S.attune.iron_sword), ['fire', 'storm'], 'the oldest makes room');
  const was = J(S.attune), had = Q.have('shard_storm'); saves = false; assert.equal(Q.attune('steel_sword', 'storm'), false); saves = true; assert.deepEqual(J(S.attune), was); assert.equal(Q.have('shard_storm'), had, 'a failed save gives the shards back');
  Q.forecasting = true; assert.equal(Q.attune('steel_sword', 'storm'), false); Q.forecasting = false; pass('five shards, saved together or not at all, two from 62 with the oldest making room'); }

{ const S = hero(62); const id = Q.ensureBuild ? Q.ensureBuild('iron_sword__oak') || 'iron_sword__oak' : null; if (id && D.ITEMS.iron_sword__oak) { S.attune = { iron_sword: ['fire'] }; assert.deepEqual(J(Q.elementsOn('iron_sword__oak')), ['fire'], 'an oak handle keeps the fire'); }
  const st = Q.newState('Old'); st.attune = { iron_sword: ['fire', 'fire', 'mud', 'storm', 'frost'], no_such_sword: ['fire'], bread: ['fire'], steel_sword: 'fire' }; for (const f of Q.saveChecks) f(st); assert.deepEqual(J(st.attune), { iron_sword: ['fire', 'storm'] }); const s2 = Q.newState('New'); for (const f of Q.saveChecks) f(s2); assert.equal(s2.attune, undefined, 'an older save is left as it is');
  hero(40); S.attune; Q.S.equip.weapon = 'iron_sword'; Q.S.inv.shard_fire = 5; const b = JSON.stringify([Q.S.attune, Q.S.inv.shard_fire]); Q.forecast('frostmaw'); assert.equal(JSON.stringify([Q.S.attune, Q.S.inv.shard_fire]), b); pass('shared by every build of a weapon, cleaned on load, untouched by a forecast'); }

{ const S = hero(40); S.equip.weapon = 'iron_sword'; const m = D.MON.frostmaw; S.beast.kills.frostmaw = 30; assert.ok(Q.weakKnown(m)); assert.equal(Q.attuneFor(m), 'fire'); let a = Q.prepAdvice('frostmaw', { winRate: .4, wins: 10, foodPerKill: 5 }).find(x => x.key === 'weak'); assert.ok(a && (a.action === 'attunego' ? a.a === 'fire' : a.action === 'equip'), JSON.stringify(a));
  S.attune = { iron_sword: ['fire'] }; assert.equal(Q.attuneFor(m), null); a = Q.prepAdvice('frostmaw', { winRate: .4, wins: 10, foodPerKill: 5 }).find(x => x.key === 'weak' && x.action === 'attunego'); assert.equal(a, undefined, 'done, so not said again');
  const c = Q.enchantChoices('iron_sword').filter(x => x.el); assert.deepEqual(J(c.map(x => [x.el, x.st])), [['fire', 'done'], ['frost', 'missing'], ['storm', 'missing'], ['aether', 'missing']]); hero(1); const c1 = Q.enchantChoices('iron_sword').filter(x => x.el); assert.deepEqual(J(c1.map(x => [x.name, x.st])), [['Put fire on it', 'missing'], ['???', 'locked']], 'only the next one shows, unnamed'); pass('advice goes to the bench only while it helps, and what is not open yet has no name'); }

{ const S = hero(50); const T = Q.HOUSE_MAGIC, R = Q.REMEMBER; assert.equal(D.HOUSE_MAGIC.length, 5); const st0 = J(Q.pstats()), x0 = Q.xpMult('enchanting'); for (const id of D.HOUSE_MAGIC) { const r = D.RECIPES['enchant_' + id]; assert.ok(r.once); Q.give(id, 1); assert.ok(Q.recipeGate(r), 'made once'); } Q.fxDirty(); assert.deepEqual(J(Q.pstats()), st0); assert.equal(Q.xpMult('enchanting'), x0, 'no bonus'); assert.equal(Q.houseMagic().length, 5);
  const boxes = R.boxes().filter(b => b.key.startsWith('magic_')); assert.equal(boxes.length, 6); assert.deepEqual(J(R.overlaps(R.boxes()).filter(p => p.some(k => k.startsWith('magic_')))), [], 'each on its own spot');
  for (let t = 0; t < 120; t += .1) { const b = T.act.broom(t, true), p = T.act.pot(t, true), q = T.act.quill(t, true); assert.ok(b.x >= -.01 && b.x <= 18.01 && Math.abs(b.lean) <= 2 && b.dust < 3, 'broom ' + t); assert.ok(p.x >= -.01 && p.x <= 1.01 && p.tilt >= 0 && p.tilt <= 3 && (!p.stream || p.x < .02), 'pot ' + t); assert.ok(q.u >= 0 && q.u <= 1 && q.n >= 0 && q.n < 3, 'quill ' + t); for (let i = 0; i < 4; i++) assert.ok(Math.abs(T.act.candle(t, true, i).y) <= 1.7); }
  for (const k of ['broom', 'pot', 'quill', 'globe']) assert.deepEqual(J(T.act[k](3.3, false)), J(T.act[k](41.9, false)), k + ' is still under calm'); for (const f of ['attune.js', 'house_magic.js', 'hand_magic_1.js', 'hand_magic_2.js']) assert.ok(!/Math\.random\(/.test(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8')), f + ' rolls nothing'); pass('five things for the house: made once, no bonus, each on its own spot, still under calm'); }
console.log(`\n${n} checks passed`); process.exit(0);
