/* Queued drills and "Room for One More" (owner, 13 Dec 2026; js/beastmastery.js, js/beast_homes.js, js/room_for_one_more.js):
   1  no cooldown: feeding a beast in the yard queues a drill (one cooked food, no coins); up to three a beast; a fourth
      is refused without a deduction; drills chain ten minutes apart on game time
   2  a drill pays its bond XP and some Beastmastery XP when it ends, live or while away (Welcome Back lists it), never
      in a forecast; an empty queue takes another drill at once
   3  the second companion slot opens at Beastmastery 75 by level alone; "Room for One More" from Granny Bramble is
      offered at 75, untiered with a plain reward, counts a second companion already at your side, pays on hand-in,
      and Continue opens the yard without starting anything
   4  the second companion shows beside the first: the HUD, Hero's paper doll, its sign at home, the Collection
      card, and the first basket by the hearth's rug
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/beast-drills.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; S.settings.muted = true; S.settings.calm = true; for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const k of Object.keys(DQ.skillLessons || {})) S.tut.done['lesson:' + k] = true;
      S.unlocked.beastmastery = true; S.xp.beastmastery = D.XPF[40]; S.inv = { bread: 20 }; S.coins = 500; S.towns.mossbarrow = { visited: true, boss: false };
      for (const id of ['wild_thimblefox', 'wild_cockatrice', 'wild_bellhare']) S.pets.owned[id] = { bondXp: 0, evolved: false };
      DQ.migrateBeasts(S); DQ.setPet('wild_thimblefox'); DQ.fxDirty(); });
    /* 1 and 2: drills */
    const d = await p.evaluate(() => { const S = DQ.S, out = {}, id = 'wild_cockatrice', t0 = S.gameTime || 0;
      DQ.ui.beastSelected = id; DQ.ui.beastMode = 'beasts'; DQ.go('beastmastery'); DQ.ui.render(false);
      out.button = (document.querySelector('[data-do="beastfeed"]') || {}).textContent || '';
      out.costLine = (document.querySelector('.rs-drills') || {}).textContent || ''; out.gives = (document.querySelector('#view').textContent.match(/\+\d+ bond/g) || []).length;
      for (let i = 0; i < 3; i++) DQ.ui.DO.beastfeed(id);
      out.spent = [20 - DQ.have('bread'), 500 - S.coins]; out.ends = S.pets.drills[id].map(x => x.ends - t0).join();
      const before = JSON.stringify(S); out.fourth = DQ.trainBeast(id); out.same = JSON.stringify(S) === before;
      DQ.ui.render(false); out.full = document.querySelector('[data-do="beastfeed"]').disabled; out.pips = document.querySelectorAll('.rs-pips i.on, .rs-pips i.run').length; out.counting = !!document.querySelector('.rs-drills [data-drill-end]');
      DQ.forecasting = true; DQ.advanceWorld(DQ.DRILL.ms * 3); out.forecast = (S.pets.drills[id] || []).length; DQ.forecasting = false; S.gameTime = t0;
      const xp0 = S.pets.owned[id].bondXp, bm0 = S.xp.beastmastery;
      DQ.advanceWorld(DQ.DRILL.ms); out.live = [S.pets.owned[id].bondXp - xp0, S.xp.beastmastery > bm0, S.pets.drills[id].length];
      out.again = DQ.beastTraining(id).ok;
      const sum = DQ.simulate(DQ.DRILL.ms * 2 + 1000, DQ.DRILL.ms * 2 + 1000); out.away = [S.pets.drills[id] === undefined, Math.round((sum.beasts && sum.beasts[id] && sum.beasts[id].xp) || 0), /Your beasts:.*bond XP/.test(DQ.ui.welcomeBody(sum, DQ.DRILL.ms * 2 + 1000))];
      return out; });
    /* what a drill gives is on its card, once (owner, 22 Dec 2026) */
    /* the button says what it uses and what it gives (25 Dec 2026, one card a beast) */ assert.match(d.button, /^Drill with bread, \+\d+ bond$/); assert.match(d.costLine, /Ten minutes each/); assert.equal(d.gives, 1, 'the bond a drill gives is said once');
    assert.deepEqual(d.spent, [3, 0], 'one cooked food a drill, no coins'); assert.equal(d.ends, [1, 2, 3].map(n => n * 600000).join(), 'drills chain ten minutes apart');
    assert.equal(d.fourth, false); assert.equal(d.same, true, 'a fourth drill changes nothing'); assert.equal(d.full, true); assert.equal(d.pips, 3); assert.equal(d.counting, true, 'and the running one counts down');
    assert.equal(d.forecast, 3, 'a forecast pays no drill'); assert.ok(d.live[0] > 0 && d.live[1] && d.live[2] === 2, 'a drill pays when it ends: ' + d.live); assert.equal(d.again, true, 'a free place takes a drill at once');
    assert.deepEqual([d.away[0], d.away[1] > 0, d.away[2]], [true, true, true], 'time away pays the drills that ended and Welcome Back says so');
    /* 3: the quest */
    const q = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}, id = 'room_for_one_more', Q = D.QM[id];
      out.shape = [!!Q, Q && Q.giver, Q && Q.town, Q && !Q.tier, Q && Q.rtype]; out.problems = DQ.questRewardProblems();
      const f = DQ.folkOf('Granny Bramble'); out.folk = !!(f && f.notes.some(n => n[0] === id) && DQ.folkPortrait('Granny Bramble', 32));
      out.locked = DQ.questState(Q); out.why = DQ.questBlockers(Q).join('|'); out.slotShut = DQ.setPet2('wild_cockatrice');
      S.xp.beastmastery = D.XPF[75]; DQ.fxDirty(); out.open = DQ.questState(Q);
      out.slot = DQ.setPet2('wild_cockatrice'); out.questDone = (S.q[id] || {}).s || 'untouched';
      DQ.startQuest(id); out.ready = DQ.questState(Q);
      const bm = S.xp.beastmastery, c = S.coins; DQ.claimQuest(id); out.paid = [S.xp.beastmastery - bm >= 100000, S.coins - c]; out.done = DQ.questState(Q);
      out.goal = DQ.questmasterGoal ? DQ.questmasterGoal() : 80;
      return out; });
    assert.deepEqual(q.shape, [true, 'Granny Bramble', 'mossbarrow', true, 'plain'], 'an untiered side quest with a plain reward'); assert.deepEqual(q.problems, []); assert.equal(q.folk, true);
    assert.equal(q.locked, 'locked'); assert.match(q.why, /Beastmastery level 75/); assert.equal(q.slotShut, false, 'no second slot before 75');
    assert.equal(q.open, 'new'); assert.equal(q.slot, true, 'the slot opens by level, not by the quest'); assert.equal(q.questDone, 'untouched');
    assert.equal(q.ready, 'ready', 'a second companion already along counts'); assert.deepEqual(q.paid, [true, 2500]); assert.equal(q.done, 'done'); assert.equal(q.goal, 80, 'Questmaster still counts 80');
    /* Continue on a fresh copy of the quest opens the yard and starts nothing */
    const c = await p.evaluate(() => { const S = DQ.S, id = 'room_for_one_more'; S.q[id] = { s: 'active', p: [0] }; DQ.setPet2(null); const act = JSON.stringify(S.act || null); DQ.ui.DO.questcontinue(id); return { view: DQ.ui.view, started: JSON.stringify(S.act || null) !== act, prog: DQ.objProg(DQ.data.QM[id], S.q[id], 0) }; });
    assert.equal(c.view, 'beastmastery'); assert.equal(c.started, false); assert.equal(c.prog, 0, 'no second companion, no progress');
    /* 4: the second companion beside the first */
    const s = await p.evaluate(async () => { const S = DQ.S, out = {}; DQ.setPet2('wild_cockatrice'); DQ.ui.renderHud(); out.hud = document.querySelectorAll('.hud-pet').length;
      DQ.ui.render(false); out.flag = (document.querySelector('.home-sign[data-for="wild_cockatrice"]') || {}).textContent || '';
      out.doll = /fig-pet2/.test(DQ.ui.heroFigure());
      const bed = DQ.hearthKeep().filter(k => /^bed:/.test(k.key)); out.bed = bed.length && bed[0].id; out.bedLabel = bed.length ? bed[0].label : '';
      return out; });
    assert.equal(s.hud, 2, 'two companions in the HUD'); assert.match(s.flag, /With you/); assert.equal(s.doll, true, 'the paper doll shows both');
    assert.equal(s.bed, 'wild_cockatrice', 'the second companion has the first basket'); assert.match(s.bedLabel, /second companion/);
    assert.deepEqual(errors, []);
    console.log('beast-drills: drills queue, pay on game time live and away, never in forecasts; Room for One More offered at 75 and paid; the second companion shown beside the first; ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
