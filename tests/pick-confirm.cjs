/* Pick, then confirm (owner, 11 Dec 2026; js/pick_confirm.js): every quest decision (a working quest's twist, the
   choice of two rewards on the hand-in card and under Decisions waiting, a side story's approach, a story scene's
   decision) only highlights an option on click, says what each option does, and commits through one confirm button
   that names the highlighted option. A twist left for a minute takes the highlighted option, else the default.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/pick-confirm.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; S.settings.storyScenes = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[40]; } S.q.first_steps = { s: 'done', p: [] }; });
    const close = () => p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); });

    /* 1. the twist: a highlight changes nothing, says what it does, and is what the minute's timer takes */
    await p.evaluate(() => { const S = DQ.S, q = DQ.data.QM.boar_hunt; S.q.boar_hunt = { s: 'active', p: q.obj.map(() => 0) }; DQ.questTwistSettle(); DQ.ui.tab.questSelected = 'boar_hunt'; DQ.go('quests'); });
    await close(); await p.waitForTimeout(300);
    const tw = p.locator('.quest-twist .pick-confirm'); assert.equal(await tw.count(), 1, 'the twist is a pick-then-confirm box');
    const subs = await tw.locator('.pc-opt small').allInnerTexts(); assert.ok(subs.length === 2 && subs.every(s => s.trim().length > 4), 'each twist option says what it does');
    await tw.locator('.pc-opt').nth(1).click(); await p.waitForTimeout(150);
    assert.equal(await p.evaluate(() => DQ.questTwistPick('boar_hunt')), null, 'highlighting does not choose');
    assert.match(await tw.locator('.pc-go').innerText(), /^Choose: /, 'the confirm button names the highlighted option');
    const timed = await p.evaluate(() => { const S = DQ.S; S.gameTime = (S.gameTime || 0) + 61000; DQ.questTwistSettle(); return DQ.questTwistPick('boar_hunt'); });
    assert.equal(timed, 'b', 'a twist left for a minute takes the highlighted option');
    /* and with nothing highlighted, the timer keeps its default */
    const def = await p.evaluate(() => { const S = DQ.S, q = DQ.data.QM.crab_cull; S.q.crab_cull = { s: 'active', p: q.obj.map(() => 0) }; DQ.questTwistSettle(); S.gameTime += 61000; DQ.questTwistSettle(); return [DQ.questTwistPick('crab_cull'), DQ.questTwistBest('crab_cull')]; });
    assert.equal(def[0], def[1], 'no highlight: the timer picks the default');

    /* 2. the choice of two rewards on the hand-in card */
    await p.evaluate(() => { const S = DQ.S, D = DQ.data, q = D.QM.boar_hunt; S.q.boar_hunt.s = 'active'; S.q.boar_hunt.p = D.QM.boar_hunt.obj.map(o => o.n); S.q.boar_hunt.p[3] -= 1; DQ.qev('cook', D.QM.boar_hunt.obj[3].key, 1); DQ.ui.tab.questSelected = 'boar_hunt'; DQ.paused = false; DQ.go('quests'); });
    await close(); await p.waitForTimeout(800);   /* the tick marks the quest ready */
    assert.equal(await p.evaluate(() => DQ.questState(DQ.data.QM.boar_hunt)), 'ready');
    await p.evaluate(() => DQ.ui.DO.qclaim('boar_hunt')); await p.waitForTimeout(400);
    const rw = p.locator('.qrv-choice .pick-confirm'); assert.equal(await rw.count(), 1, 'the reward is a pick-then-confirm box');
    const coins = await p.evaluate(() => DQ.S.coins);
    await rw.locator('.pc-opt').nth(0).click(); await p.waitForTimeout(150);
    assert.ok(await p.evaluate(() => DQ.questPayPending('boar_hunt')), 'highlighting a reward pays nothing');
    assert.equal(await p.evaluate(() => DQ.S.coins), coins);
    /* Decide later: it waits under Decisions waiting, where the card opens the same picker */
    await p.evaluate(() => { DQ.ui.DO.qrevealdone(); DQ.go('activity'); }); await close(); await p.waitForTimeout(400);
    assert.equal(await p.locator('#view .pick-confirm').count(), 0, 'the Activity list does not take choices itself');
    await p.locator('#view .event [data-do="openevent"]').first().click(); await p.waitForTimeout(400);
    const ib = p.locator('.modal .pick-confirm'); assert.equal(await ib.count(), 1, 'the waiting decision opens the picker');
    await ib.locator('.pc-opt').nth(1).click(); await p.waitForTimeout(150);
    assert.ok(await p.evaluate(() => DQ.questPayPending('boar_hunt')), 'highlighting in the waiting decision pays nothing');
    await ib.locator('.pc-go').click(); await p.waitForTimeout(300);
    assert.ok(!(await p.evaluate(() => DQ.questPayPending('boar_hunt'))), 'confirm pays the reward');
    assert.equal(await p.evaluate(() => DQ.S.q.boar_hunt.pick), 'b', 'the highlighted reward is the one paid');
    await close();

    /* 3. a side story's approach */
    await p.evaluate(() => { DQ.go('quests'); DQ.startQuest('wren_field_notes'); }); await p.waitForTimeout(300);
    const sd = p.locator('.muse-side-choice .pick-confirm'); assert.equal(await sd.count(), 1, 'the side story is a pick-then-confirm box');
    await sd.locator('.pc-opt').nth(1).click(); await p.waitForTimeout(150);
    assert.ok(!(await p.evaluate(() => DQ.S.q.wren_field_notes)), 'highlighting an approach does not accept the quest');
    assert.ok((await sd.locator('.pc-opt.on b').innerText()).length > 3, 'the highlighted option keeps its words');
    await sd.locator('.pc-go').click(); await p.waitForTimeout(300);
    assert.deepEqual(await p.evaluate(() => [DQ.S.q.wren_field_notes?.s, DQ.S.choices['route:wren_field_notes']]), ['active', 'runes']);
    await close();

    /* 4. a story scene's decision */
    const sid = await p.evaluate(() => { DQ.S.settings.storyScenes = true; const defs = DQ.data.STORY_SCENES; const id = Object.keys(defs).find(k => defs[k].choices?.length && k !== 'opening_home'); defs[id].eligible = () => true; DQ.ui.DO.storyopen(id); return id; });
    await p.waitForTimeout(400);
    const st = p.locator('.story-modal .pick-confirm'); assert.equal(await st.count(), 1, 'the story decision is a pick-then-confirm box');
    const key = await p.evaluate(id => DQ.data.STORY_SCENES[id].choiceKey || 'story_' + id, sid);
    await st.locator('.pc-opt:not(:disabled)').last().click(); await p.waitForTimeout(150);
    assert.equal(await p.evaluate(k => DQ.S.choices[k] ?? null, key), null, 'highlighting a story decision does not decide it');
    await st.locator('.pc-go').click(); await p.waitForTimeout(300);
    assert.ok(await p.evaluate(k => DQ.S.choices[k] ?? null, key), 'confirm decides it');

    assert.deepEqual(errors, []);
    console.log('pick-confirm: twist, reward, waiting decision, side story and story scene all pick then confirm');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
