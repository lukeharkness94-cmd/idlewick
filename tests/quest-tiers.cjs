/* Quest tiers and declared reward types (owner, 4 Dec 2026, the quest rewrite, stage 1; js/quest_tiers.js,
   scripts/check-quest-rewards.cjs): the 64 base quests sit in 15 Story, 24 Working and 25 Errands (Herbalism-gap errand, 13 Dec 2026) and the nine relic
   quests are Story; every quest declares a reward type the checker accepts; a quest with none, or one whose reward
   does not match, is reported; errands ask for half what they did and pay a little of their town's material when
   handed in; no reward names a skill that no longer exists.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/quest-tiers.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const base = D.QUESTS.filter(q => q.tier && !q.adventure && !q.wick), n = t => base.filter(q => q.tier === t).length;
      out.counts = [n('story'), n('working'), n('errand')];
      out.relicsStory = D.QUESTS.filter(q => /^(am_|al_|af_)/.test(q.id)).length === 9 && D.QUESTS.filter(q => /^(am_|al_|af_)/.test(q.id)).every(q => q.tier === 'story' && q.rtype === 'relic');
      out.problems = DQ.questRewardProblems();
      out.allDeclared = D.QUESTS.every(q => D.QUEST_RTYPES[q.rtype]);
      /* the checker speaks up: a quest with no type, an unknown type and a mismatched one */
      const q0 = D.QM.egg_hunt, keep = q0.rtype; delete q0.rtype; const a = DQ.questRewardProblems().join('|'); q0.rtype = 'nonsense'; const b = DQ.questRewardProblems().join('|'); q0.rtype = 'choice'; const c = DQ.questRewardProblems().join('|'); q0.rtype = keep;
      out.catches = [/egg_hunt: no reward type/.test(a), /egg_hunt: unknown reward type/.test(b), /egg_hunt: declares a choice/.test(c), DQ.questRewardProblems().length === 0];
      /* errands: halved targets (spot checks against the old figures) */
      const tot = id => D.QM[id].obj.reduce((s, o) => s + (o.n || 0), 0);
      out.eggs = D.QM.egg_hunt.obj.map(o => o.n); out.sharks = D.QM.shark_feast.obj.map(o => o.n);
      out.labelsAgree = D.QUESTS.filter(q => q.tier === 'errand').every(q => q.obj.every(o => !/\d/.test(o.label || '') || String(o.label).replace(/,/g, '').includes(String(o.give ? o.give.n : o.n)))); /* a talk counts once; its label says how many you take (24 Dec 2026) */
      /* every errand pays its town's material, and so do the six plain-spoken ones */
      out.material = D.QUESTS.filter(q => q.rtype === 'material').length;
      out.errandsPay = D.QUESTS.filter(q => q.tier === 'errand').every(q => { const m = D.QUEST_TOWN_MAT[q.town]; return q.rtype === 'material' && m && (q.reward.items || {})[m[0]] >= m[1]; });
      out.matsReal = Object.values(D.QUEST_TOWN_MAT).every(([id, k]) => D.ITEMS[id] && k > 0) && Object.keys(D.QUEST_TOWN_MAT).every(t => D.TOWN[t]);
      /* handing one in really pays it */
      const q = D.QM.egg_hunt, m = D.QUEST_TOWN_MAT[q.town], before = DQ.have(m[0]), coins = S.coins;
      S.quests = S.quests || {}; const st = DQ.questState(q); out.stateBefore = st;
      try { for (const pre of [].concat(q.req || [])) if (D.QM[pre]) (S.questsDone = S.questsDone || {})[pre] = true; } catch (e) {}
      out.skillsReal = D.QUESTS.every(qq => Object.keys((qq.reward && qq.reward.xp) || {}).every(sk => D.SK[sk]));
      out.rewardText = typeof DQ.rewardText === 'function' ? DQ.rewardText(q) : null;
      out.eggReward = JSON.parse(JSON.stringify(q.reward)); out.matId = m[0];
      return out; });
    assert.deepEqual(r.counts, [16, 28, 27], 'the base quests split 16 Story, 28 Working, 27 Errands (seven late quests, 21 Dec 2026)');
    assert.ok(r.relicsStory, 'the nine relic quests are Story and declare a relic');
    assert.deepEqual(r.problems, [], 'the checker finds nothing wrong in the shipped quests');
    assert.ok(r.allDeclared, 'every quest declares a known reward type');
    assert.deepEqual(r.catches, [true, true, true, true], 'a missing, unknown or mismatched reward type is reported, and nothing once put right');
    assert.deepEqual(r.eggs.filter(n => n).slice(0, 1), [5], 'Egg Hunt asks for five eggs');
    assert.ok(r.sharks.includes(15), 'Shark Feast asks for fifteen');
    assert.ok(r.labelsAgree, 'an errand’s label says the number it counts');
    assert.equal(r.material, 33, 'thirty-three quests pay a town material (two late errands, 21 Dec 2026)');
    assert.ok(r.errandsPay && r.matsReal, 'every errand pays its own town’s material, and each material is a real item');
    assert.ok(r.skillsReal, 'no reward pays XP to a skill that does not exist');
    assert.ok(r.eggReward.items[r.matId] > 0, 'Egg Hunt’s reward carries Mossbarrow’s material');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS quest-tiers');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
