/* node tests/kills-bell.cjs — owner, 5 Dec 2026: only creatures near your level (within 5 of your Combat level) count
   toward Legend Hunter; the Slayer counters went with the other I, II and III ones (26 Dec 2026, js/feats.js). And the bell keeps its newest 100 notes in the save (50 until 26 Dec 2026, when first finds and Field guide entries became the bell's alone). */
const assert = require('node:assert/strict');
const { harness } = require('./engine-harness.cjs');
let tests = 0;
const test = (name, run) => { run(); tests++; console.log('PASS', name); };

/* fight one creature until it falls (the game's own fight loop) */
function defeat(q, id) {
  const k0 = q.S.stats.kill; q.S.hp = q.maxHp();
  assert.ok(q.startAct('fight', id, { quiet: true }), 'fight ' + id + ' starts');
  for (let i = 0; i < 400 && q.S.stats.kill === k0; i++) q.advanceTime(1000, 1000, q.act ? q.act.progress || 0 : 0);
  q.stopAct(true);
  assert.equal(q.S.stats.kill, k0 + 1, id + ' was defeated once');
}
const level = (q, lv) => { for (const k of ['melee', 'defence', 'hitpoints']) q.S.xp[k] = q.data.XPF[lv]; q.S.atkXp = q.data.XPF[lv]; };

test('rats at a high Combat level add to the kill counts but not the near-level count', () => {
  const { q } = harness(); const D = q.data;
  level(q, 40); assert.ok(q.combatLvl() - 5 > D.MON.rat.cl, 'the rat is well below the hero');
  q.S.q.miners_pick = { s: 'active', p: [0, 0] };
  for (let i = 0; i < 3; i++) defeat(q, 'rat');
  assert.equal(q.S.beast.kills.rat, 3, 'the per-creature count still rises');
  assert.equal(q.S.q.miners_pick.p[1], 3, 'the quest kill count still rises');
  assert.equal(q.S.fairKills.n, 0, 'the near-level count does not');
  assert.equal(q.S.fairKills.by.rat || 0, 0);
  assert.ok(!D.ACH.some(a => /^kill_/.test(a.id)), 'no Slayer counter is left');
});

test('near-level and stronger creatures count towards the near-level count', () => {
  const { q } = harness(); const D = q.data;
  const cl = q.combatLvl(); assert.ok(D.MON.rat.cl >= cl - 5, 'a new hero is near the rat');
  q.S.q.miners_pick = { s: 'active', p: [0, 0] };
  defeat(q, 'rat'); defeat(q, 'rat');
  assert.equal(q.S.fairKills.n, 2); assert.equal(q.S.fairKills.by.rat, 2);
  assert.equal(q.S.beast.kills.rat, 2); assert.equal(q.S.q.miners_pick.p[1], 2);
  /* the edge: exactly five below counts, six below does not; a stronger creature always counts */
  level(q, 30); const c = q.combatLvl();
  assert.equal(q.fairKill({ cl: c - 5 }), true); assert.equal(q.fairKill({ cl: c - 6 }), false); assert.equal(q.fairKill({ cl: c + 30 }), true);
});

test('time away counts near-level defeats the same way', () => {
  const { q } = harness(); q.S.hp = q.maxHp(); q.S.inv.bread = 50;
  assert.ok(q.startAct('fight', 'rat', { quiet: true }));
  q.simulate(10 * 60000);
  assert.ok(q.S.beast.kills.rat > 0, 'rats fell while away');
  assert.equal(q.S.fairKills.by.rat, q.S.beast.kills.rat, 'every one near level, every one counted');
});

test('an earned achievement is never taken away, retired or not', () => {
  const { q } = harness(); const D = q.data;
  /* an old save that earned it before the rule keeps it */
  const old = JSON.parse(JSON.stringify(q.S)); delete old.fairKills; old.ach.kill_500 = 123; old.stats.kill = 600; old.beast.kills = { rat: 600 };
  for (const k of ['melee', 'defence', 'hitpoints']) old.xp[k] = D.XPF[40]; old.atkXp = D.XPF[40];
  q.S = q.validateSave(old); q.checkAch();
  assert.equal(q.S.ach.kill_500, 123, 'earned stays earned');
  assert.equal(q.S.fairKills.n, 0, 'rats long outgrown are not seeded');
});

test('an older save is seeded only with defeats that were certainly near level', () => {
  const { q } = harness(); const D = q.data;
  const near = D.MONLIST.find(m => !m.boss && m.cl >= 30 && m.cl <= 36);
  const old = JSON.parse(JSON.stringify(q.S)); delete old.fairKills;
  for (const k of ['melee', 'defence', 'hitpoints']) old.xp[k] = D.XPF[30]; old.atkXp = D.XPF[30];
  old.beast.kills = { rat: 400, [near.id]: 70 }; old.stats.kill = 470;
  const st = q.validateSave(old);
  assert.ok(q.combatLvlOf(st) - 5 <= near.cl, near.id + ' is near level');
  assert.deepEqual(JSON.parse(JSON.stringify(st.fairKills)), { n: 70, by: { [near.id]: 70 } });
  /* a save that already has the counter keeps it as it is */
  const kept = q.validateSave({ ...JSON.parse(JSON.stringify(st)), fairKills: { n: 9, by: { rat: 9, nonsense: 4 } } });
  assert.deepEqual(JSON.parse(JSON.stringify(kept.fairKills)), { n: 9, by: { rat: 9 } });
});

test('Legend Hunter counts only legends uncovered near your level', () => {
  const { q, load } = harness(); const D = q.data;
  load('lore'); load('bestiary');
  const five = D.MONLIST.filter(m => !m.boss && !m.hl).slice(0, 5);
  five.forEach(m => { q.S.beast.kills[m.id] = 100; });
  const lh = D.ACH.find(a => a.id === 'legend_hunter');
  assert.match(lh.desc, /near your level/);
  assert.equal(q.researchTotals().byRank[6], 5, 'the field guide still shows five legends');
  assert.equal(lh.val(), 0, 'none of them was uncovered near level');
  five.forEach(m => { q.S.fairKills.by[m.id] = 100; });
  assert.equal(lh.val(), 5);
});

test('forecasts leave the kill counter and the bell alone', () => {
  const { q, load } = harness(); load('fx');
  const before = JSON.stringify([q.S.fairKills, q.S.bell]);
  const f = q.forecast('rat'); assert.ok(f && f.wins > 0, 'the forecast fought rats');
  assert.equal(JSON.stringify([q.S.fairKills, q.S.bell]), before, 'a fight forecast changes neither');
  q.forecasting = true; q.notify({ kind: 'info', key: 'beast:rat', title: 'Forecast note' }); q.forecasting = false;
  const sim0 = q.sim; q.sim = { on: true, notes: [] }; q.notify({ kind: 'info', key: 'beast:rat', title: 'Simulated note' }); q.sim = sim0;
  assert.equal(JSON.stringify([q.S.fairKills, q.S.bell]), before);
});

test('the bell keeps its newest 100 notes through a save and a load', () => {
  const { q, load } = harness(); load('fx'); q.ui.view = 'quests';
  for (let i = 0; i < 110; i++) q.notify({ kind: 'info', key: 'beast:rat', icon: 'book', col: '#d8a64a', title: 'Note ' + i, text: 'Line <b>' + i + '</b>', action: { label: 'Go', fn: () => {} } });
  assert.equal(q.S.bell.length, 100, 'capped at 100');
  assert.equal(q.S.bell[0].title, 'Note 109', 'newest first');
  assert.equal(q.S.bell[0].text, 'Line 109', 'plain words, no markup');
  assert.ok(q.S.bell.every(r => Object.values(r).every(v => typeof v !== 'function' && typeof v !== 'object')), 'plain data only');
  assert.ok(q.save());
  q.S = q.newState('Other'); q.noteLog.length = 0;
  assert.ok(q.load(), 'loads');
  assert.equal(q.S.bell.length, 100);
  assert.equal(q.noteLog.length, 100, 'the bell shows the saved history');
  assert.equal(q.noteLog[0].o.title, 'Note 109'); assert.equal(q.noteLog[99].o.title, 'Note 10');
  /* new notes after the load keep going on top, still capped */
  q.notify({ kind: 'info', key: 'beast:rat', title: 'After load' });
  assert.equal(q.S.bell[0].title, 'After load'); assert.equal(q.S.bell.length, 100);
});

test('what went only to the bell stays unread until the bell is opened, through a reload too', () => {
  const { q, load } = harness(); load('fx'); q.ui.view = 'quests'; const rung = []; q.on('bell', o => rung.push(o.key));
  q.S.bellSeen = Date.now() - 5000;
  for (const key of ['discovery:ore_tin', 'research:rat', 'mast:fish:shrimp']) q.notify({ kind: 'info', key, title: key });
  assert.equal(q.unreadNotes, 3); assert.deepEqual(rung, ['discovery:ore_tin', 'research:rat', 'mast:fish:shrimp'], 'the bell rings for each');
  /* an ordinary level and a stopped task already show on the rail: kept, never counted */
  q.notify({ kind: 'info', key: 'lvlq:mining', title: 'Mining 4' }); q.notify({ kind: 'info', key: 'stopped', title: 'Stopped' });
  assert.equal(q.unreadNotes, 3); assert.equal(q.noteLog.length, 5);
  assert.ok(q.save()); assert.ok(q.load()); assert.equal(q.unreadNotes, 3, 'still unread after a reload');
  let html = ''; q.modal = o => { html = o.body; }; q.openBell();
  assert.match(html, /New since you last looked \(3\)/); assert.ok(html.indexOf('mast:fish:shrimp') < html.indexOf('Earlier') && html.indexOf('Mining 4') > html.indexOf('Earlier'), 'new ones first');
  assert.equal(q.unreadNotes, 0, 'opening it reads them'); assert.ok(q.save()); assert.ok(q.load()); assert.equal(q.unreadNotes, 0, 'and they stay read');
  const old = JSON.parse(JSON.stringify(q.S)); delete old.bellSeen; q.S = q.validateSave(old); q.restoreBell(); assert.equal(q.unreadNotes, 0, 'an older save does not light up with its whole history');
});

test('older or damaged bell data loads without trouble', () => {
  const { q } = harness();
  const old = JSON.parse(JSON.stringify(q.S)); delete old.bell;
  assert.deepEqual(JSON.parse(JSON.stringify(q.validateSave(old).bell)), []);
  const bad = JSON.parse(JSON.stringify(q.S));
  bad.bell = [{ t: 5, title: 'Fine', text: 'ok', kind: 'info' }, 'x', null, { t: 6 }, { title: '<img src=x onerror=1>Hi', col: 'red;x' }, ...Array.from({ length: 130 }, (_, i) => ({ t: 9, title: 'n' + i }))];
  const st = q.validateSave(bad);
  assert.equal(st.bell.length, 100); assert.equal(st.bell[0].title, 'Fine'); assert.equal(st.bell[1].title, 'Hi'); assert.equal(st.bell[1].col, '');
});

console.log(`${tests} kill-achievement and bell checks passed`);
