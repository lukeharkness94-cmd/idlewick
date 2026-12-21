/* Any style, and the three ladder stories (owner, 4 Dec 2026; js/ladder_stories.js):
   1  no ordinary quest asks for one way of fighting: the only style-bound quests are the level-99 mastery guilds'
      and the three ladder stories; no quest waits on a Melee, Ranged or Magic level through its objectives
   2  each ladder has one story from its own keeper, who has a portrait, a voice, a letter and notes
   3  a ladder story is offered at the ladder's first rank (skill 20), counts warm-ups and a won round, and pays
      that skill's XP and coins; it has no tier, so Questmaster does not count it
   3b each ladder's keeper tells one story across the five ranks, a line on each rank won
   4  Continue opens the ladder's tab and starts nothing
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/ladder-stories.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.save = () => true;
      
      const styles = ['melee', 'ranged', 'magic'], ids = styles.map(s => 'ladder_' + s);
      out.bound = D.QUESTS.filter(q => (q.obj || []).some(o => /^(melee|ranged|magic):/.test(String(o.key)) || ['warmup', 'trialwin'].includes(o.ev))).filter(q => !q.guild && !q.ladder).map(q => q.id);
      out.levelBound = D.QUESTS.filter(q => !q.guild && !q.ladder && DQ.questSkillNeeds(q).some(n => ['melee', 'ranged', 'magic', 'defence', 'health'].includes(n.sk))).map(q => q.id);
      out.listed = DQ.styleBoundQuests().filter(id => !D.QM[id].guild && !D.QM[id].ladder);
      out.three = ids.every(id => D.QM[id] && D.QM[id].ladder && !D.QM[id].tier && D.QM[id].rtype === 'plain');
      out.folk = ids.map(id => { const q = D.QM[id], f = DQ.folkOf(q.giver); return !!(f && DQ.folkPersonality(q.giver) && D.FOLK_LETTERS[f.id] && f.notes.some(n => n[0] === id) && DQ.folkPortrait(q.giver, 32)); });
      out.problems = DQ.questRewardProblems(); out.goal = DQ.questmasterGoal();
      out.locked = ids.map(id => DQ.questUnlocked(D.QM[id])); out.why = DQ.questBlockers(D.QM.ladder_ranged).join('|');
      for (const s of styles) { S.unlocked[s] = true; S.xp[s] = D.XPF[25]; }
      out.townless = ids.map(id => DQ.questUnlocked(D.QM[id])); for (const t of D.TOWNS) S.towns[t.id] = S.towns[t.id] || true;
      out.open = ids.map(id => DQ.questUnlocked(D.QM[id]));
      DQ.startQuest('ladder_melee'); DQ.forecasting = true; DQ.trialWarm('melee', 4); DQ.forecasting = false; out.forecast = S.q.ladder_melee.p[0];
      for (let i = 0; i < 5; i++) DQ.trialWarm('melee', 4); DQ.trialWarm('ranged', 4); out.warm = S.q.ladder_melee.p.join();
      let k = 0; const lost = DQ.trialGo('melee', 1, () => 0.99); out.lost = lost && lost.won; out.afterLoss = S.q.ladder_melee.p.join();
      S.trials.melee.prep = D.TRIAL.prep; k = 0; const won = DQ.trialGo('melee', 1, () => (k++ < 12 ? 0.01 : 0.99)); out.won = won && won.won; out.state = S.q.ladder_melee.s;
      const xp0 = S.xp.melee, c0 = S.coins; DQ.claimQuest('ladder_melee'); out.paid = [S.xp.melee - xp0 > 0, S.coins - c0]; out.done = S.q.ladder_melee.s;
      out.story = [DQ.trialStory('melee', 1).length > 20, DQ.trialStory('melee', 2), /tr-story/.test(DQ.trialPanel('melee')) || /tr-story/.test(DQ.trialStoryHtml('melee', 1)), Object.values(D.TRIAL_STORY).every(a => a.length === 5)];
      DQ.startQuest('ladder_magic'); const act = JSON.stringify(S.act || null); DQ.ui.DO.questcontinue('ladder_magic'); out.page = S.page || DQ.page; out.tab = DQ.ui.tab.magic; out.started = JSON.stringify(S.act || null) !== act;
      return out; });
    assert.deepEqual(r.bound, [], 'ordinary quests asking for one style'); assert.deepEqual(r.levelBound, [], 'ordinary quests waiting on a fighting level'); assert.deepEqual(r.listed, []);
    assert.ok(r.three, 'three ladder stories, untiered, plain reward'); assert.deepEqual(r.folk, [true, true, true]); assert.deepEqual(r.problems, []); assert.equal(r.goal, 80); /* seven late quests added 21 Dec 2026 */
    assert.deepEqual(r.locked, [false, false, false]); assert.match(r.why, /Learn Ranged|Ranged level 20/); assert.deepEqual(r.townless, [true, false, false], 'each keeper is met in their own town'); assert.deepEqual(r.open, [true, true, true]);
    assert.equal(r.forecast, 0, 'a forecast counts nothing'); assert.equal(r.warm, '20,0'); assert.equal(r.lost, false); assert.equal(r.afterLoss, '20,0');
    assert.equal(r.won, true); assert.equal(r.state, 'ready'); assert.deepEqual(r.paid, [true, 400]); assert.equal(r.done, 'done');
    assert.deepEqual(r.story, [true, '', true, true], 'a rank won tells its line; one not won tells nothing'); assert.equal(r.tab, 'Examination'); assert.equal(r.started, false);
    assert.deepEqual(errors, []);
    console.log('ladder-stories: any style for ordinary quests; three ladder stories offered at 20, counted and paid; ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
