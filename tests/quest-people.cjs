/* Jobs with people in them (owner, 24 Dec 2026: "Change existing quests", "From the quest", "New people's orders"; js/quest_people.js):
   one objective in three of the Working and Errand quests is talking to somebody, taking them something, having them round, walking
   a town or mending a building. A quest taken before this keeps its old objectives, words and pay. A talk is one click from the
   quest, takes what it asks for or nothing at all, and never runs in a forecast; it is how you meet somebody. Eleven jobs leave a
   recipe or something for sale that no shop has. Node only: node tests/quest-people.cjs */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const page = compilePage(), fresh = () => { const Q = loadPage(page).ctx.DQ, S = Q.S; Q.save = () => true; S.settings.notify = false; for (const k of Q.data.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = Q.data.XPF[75]; } for (const t of Q.data.TOWNS) S.towns[t.id] = { visited: true, boss: true }; for (const q of Q.data.QUESTS) S.q[q.id] = Object.assign({ s: 'done', p: [] }, Q.questStamp(q.id)); Q.fxDirty && Q.fxDirty(); const go = Q.startQuest; Q.startQuest = id => { delete Q.S.q[id]; assert.notEqual(go(id), false, id); assert.ok(Q.S.q[id], id + ' is offered'); }; return Q; };
let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

test('one objective in three is something to do with people or places, and all of them are real', () => {
  const Q = fresh(), D = Q.data, tiered = D.QUESTS.filter(q => q.tier === 'working' || q.tier === 'errand'), all = tiered.flatMap(q => q.obj.map(o => [q, o])), kinds = new Set(['talk', 'walk', 'host', 'restored']);
  const mine = all.filter(([, o]) => kinds.has(o.ev)); assert.ok(mine.length / all.length > .3, `${mine.length} of ${all.length}`);
  for (const [q, o] of mine) { const where = q.id + ' ' + o.label; assert.ok(o.n > 0 && o.label, where);
    if (o.ev === 'talk') { assert.ok(Q.folkOf(o.key), where); assert.notEqual(o.key, q.giver, where + ': not the giver'); assert.ok(o.lines.length >= 1 && o.lines.every(l => l.length > 20), where); if (o.give) assert.ok(D.ITEMS[o.give.item] && o.give.n > 0, where); }
    if (o.ev === 'walk') { assert.ok(D.TOWN[o.key], where); assert.ok(Q.lvl('exploration') >= 0); }
    if (o.ev === 'restored') assert.ok(D.TOWN[o.key], where);
    if (o.ev === 'host') { assert.ok(q.host && D.ITEMS[q.host.item] && q.host.lines.length, where); } }
  assert.equal(Q.questRewardProblems().join('\n'), '');
});

test('a quest already taken keeps the job it was; the next hero gets the new one', () => {
  const Q = fresh(), D = Q.data, S = Q.S;
  for (const [id, nw] of Object.entries(D.QUEST_NEW)) { const q = D.QM[id]; delete S.q[id]; const now = [q.obj.length, q.blurb, q.obj.map(o => o.ev).join()]; S.q[id] = { s: 'active', p: [0, 0, 0] }; const was = [q.obj.length, q.blurb, q.obj.map(o => o.ev).join()];
    assert.notEqual(was[1], now[1], id + ' has its own old words'); assert.notEqual(was[2], now[2], id + ' has its old objectives'); assert.ok(!/talk|walk/.test(was[2]), id); delete S.q[id]; assert.equal(q.blurb, now[1]); }
  Q.startQuest('sm_wreckers'); assert.equal(S.q.sm_wreckers.nq, 1); assert.equal(S.q.sm_wreckers.p.length, D.QM.sm_wreckers.obj.length);
});

test('a talk is one click, takes what it asks for once, and finishes the job', () => {
  const Q = fresh(), D = Q.data, S = new Proxy({}, { get: (_, k) => Q.S[k] }); /* a failed save puts a copy back, so always read the present one */ for (const id of Object.keys(S.q)) if (D.QM[id].giver === 'Sergeant Orrin') delete S.q[id]; Q.startQuest('hungry_cook'); const i = D.QM.hungry_cook.obj.findIndex(o => o.ev === 'talk'), o = D.QM.hungry_cook.obj[i];
  assert.equal(Q.folkMet().some(f => f.n === o.key), false, 'not met yet'); assert.match(Q.talkWhy('hungry_cook', i), /You need 2 shrimp/); assert.equal(Q.questTalk('hungry_cook', i), false);
  Q.give('shrimp', 3); Q.forecasting = true; assert.equal(Q.questTalk('hungry_cook', i), false, 'never in a forecast'); Q.forecasting = false;
  Q.save = () => false; assert.equal(Q.questTalk('hungry_cook', i), false, 'a failed save takes nothing'); assert.equal(Q.have('shrimp'), 3); assert.equal(S.q.hungry_cook.p[i], 0); Q.save = () => true;
  assert.ok(Q.questTalk('hungry_cook', i)); assert.equal(Q.have('shrimp'), 1); assert.equal(S.q.hungry_cook.p[i], 1); assert.equal(Q.questTalk('hungry_cook', i), false, 'once'); assert.equal(Q.have('shrimp'), 1);
  assert.ok(Q.folkMet().some(f => f.n === o.key), 'talking is how you meet them'); assert.equal(S.q.hungry_cook.s, 'active');
  Q.qev('cook', 'shrimp', 8); assert.equal(S.q.hungry_cook.s, 'ready');
  Q.startQuest('sm_wreckers'); Q.qev('kill', D.QM.sm_wreckers.obj[0].key, 5); assert.equal(S.q.sm_wreckers.s, 'active'); assert.ok(Q.questTalk('sm_wreckers', 1)); assert.equal(S.q.sm_wreckers.s, 'ready', 'a talk can be the last thing');
});

test('walks, visitors and mended buildings count', () => {
  const Q = fresh(), S = Q.S, D = Q.data; const by = ev => Object.keys(D.QUEST_NEW).find(id => D.QM[id].obj.some(o => o.ev === ev));
  const w = by('walk'); Q.startQuest(w); const wi = D.QM[w].obj.findIndex(o => o.ev === 'walk'), wo = D.QM[w].obj[wi]; Q.qev('walk', wo.key, 1); assert.equal(Q.objProg(D.QM[w], S.q[w], wi), 1); Q.qev('walk', 'nowhere', 1); assert.equal(Q.objProg(D.QM[w], S.q[w], wi), 1);
  const h = by('host'); if (h) { Q.startQuest(h); const q = D.QM[h], hi = q.obj.findIndex(o => o.ev === 'host'); assert.match(Q.hostWhy(h), /You need/); Q.give(q.host.item, q.host.n); assert.ok(Q.hostVisitor(h)); assert.equal(Q.objProg(q, S.q[h], hi), 1); }
  const m = by('restored'); if (m) { Q.startQuest(m); const q = D.QM[m], ri = q.obj.findIndex(o => o.ev === 'restored'), t = q.obj[ri].key; assert.equal(Q.objProg(q, S.q[m], ri), 0); const p = Object.entries(D.PROJECTS).find(([, x]) => x.town === t && !x.relic)[0]; S.projects[p] = true; assert.equal(Q.objProg(q, S.q[m], ri), 1); }
});

test('eleven jobs leave a recipe or something for sale, and say so before you take them', () => {
  const Q = fresh(), S = Q.S, D = Q.data, L = D.QUEST_LEAVES; assert.equal(Object.keys(L).length, 11);
  for (const [id, l] of Object.entries(L)) { const q = D.QM[id], said = Q.questLeaves(q).filter(x => !/orders on the Notice board$/.test(x.name)); /* a first job also says who will start asking (tests/orders.cjs) */ assert.equal(said.length, 1); assert.ok(Q.rewardText(Q.questReward(q), q).includes(said[0].name), id);
    if (l.recipe) { const r = D.SECRET[l.recipe], rec = D.RECIPES[r.rec]; assert.equal(Q.recipeUsable(rec), false, id); S.q[id] = Object.assign({ s: 'ready', p: [] }, Q.questStamp(id)); Q.claimQuest(id); assert.equal(Q.recipeUsable(rec), true, id); }
    else { const o = D.LOCAL_SUPPLIES.find(x => x.quest === id); S.town = o.town; delete S.q[id]; assert.match(Q.localSupplyReason(o), /^Finish “/, id); S.q[id] = { s: 'done', p: [] }; assert.equal(Q.localSupplyReason(o), '', id);
      assert.ok(o.price > D.ITEMS[o.item].val, id + ' can’t be sold back at a profit'); assert.ok(!Object.values(D.SHOPS).some(s => s.includes(o.item)), id + ': no shop has it'); } }
  /* a hero who finished one long ago has the recipe on loading */
  const st = JSON.parse(JSON.stringify(S)); st.q.sr_tea = { s: 'done', p: [1] }; if (st.recipes) delete st.recipes.known.moonmelon_tea; for (const f of Q.saveChecks) f(st); assert.ok(st.recipes.known.moonmelon_tea);
});
console.log(`PASS quest-people (${n})`);
