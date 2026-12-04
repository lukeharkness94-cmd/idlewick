const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
    await page.locator('#t-new').click();
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await page.evaluate(() => {
      DQ.paused = true;
      DQ.S.settings.notify = false;
      DQ.S.settings.storyScenes = false;
      DQ.S.tut.hidden = true;
      for (let i = 0; i < 5; i++) DQ.closeModal();
    });
    const board = page.locator('.home-next');
    assert.equal(await board.getByText('Goal Board').count(), 0);
    await page.evaluate(() => DQ.ui.DO.openingchoice());
    await page.getByRole('button', { name: /Help Mabel feed/ }).waitFor();
    await page.getByRole('button', { name: /Help Wren repair/ }).waitFor();
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-first-steps-1280x720.png') });
    await page.getByRole('button', { name: /Help Wren repair/ }).click();
    await page.evaluate(() => {
      const Q = DQ;
      Q.startAct('wood', 'normal', { quiet: true });
      Q.simulate(30000);
      Q.stopAct(true);
      Q.go('overview');
      Q.ui.render(false);
    });
    const logs = await page.evaluate(() => DQ.have('log_normal'));
    await board.getByRole('button', { name: 'Make Wren’s stool' }).click();
    assert.equal(await page.evaluate(() => DQ.have('log_normal')), logs - 5);
    assert.equal(await page.evaluate(() => DQ.S.q.first_steps.s), 'ready');
    await page.evaluate(() => {
      const Q = DQ;
      Q.claimQuest('first_steps');
      Q.S.q.first_steps = { s: 'done', p: [5, 5] };
      Q.S.towns.willowbrook.boss = true;
      Q.S.towns.mossbarrow = { visited: false, boss: false };
      Q.S.pinnedProject = 'well';
      Q.S.beast.kills.grubnash = 1;
      Q.museumScan({ quiet: true });
      Q.go('overview');
      Q.ui.render(false);
    });
    await board.getByText('Goal Board').waitFor();
    await board.getByRole('button', { name: 'Restore the village well' }).waitFor();
    assert.equal(await board.getByText('Restore the village well', { exact: true }).count(), 1);
    assert.match(await board.innerText(), /Suggested.*Pinned.*Long-term.*Trophy Hall/is);
    const fit = await board.boundingBox();
    assert.ok(fit.x >= 0 && fit.x + fit.width <= 1280 && fit.y + fit.height <= 720, JSON.stringify(fit));
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-goal-board-1280x720.png') });
    await board.getByRole('button', { name: 'Dismiss suggestion' }).click();
    await board.getByRole('button', { name: 'Show suggestion' }).waitFor();
    assert.ok(await page.evaluate(() => JSON.parse(DQ.storage.getItem('dashboard-quest-save-v2')).homeDismissedSuggestion));
    await board.getByRole('button', { name: 'Show suggestion' }).click();
    await board.getByRole('button', { name: 'Dismiss suggestion' }).waitFor();

    // An unanswered story choice stays accessible without spending resources or changing the goal.
    await page.evaluate(() => {
      const Q = DQ;
      Q.openStory('willowbrook_promise');
      const wallNow = Date.now;
      window.restoreDecisionClock = () => { Date.now = wallNow; };
      Date.now = () => wallNow() + 61000;
    });
    await page.locator('.story-modal').waitFor({ state: 'detached' });
    await page.evaluate(() => window.restoreDecisionClock());
    assert.equal(await page.evaluate(() => DQ.S.choices?.story_willowbrook ?? null), null);
    assert.ok(await page.evaluate(() => DQ.openStory('willowbrook_promise')));
    await page.locator('.story-modal [data-do="storychoose"]').first().waitFor();
    await page.locator('.story-controls .decision-deadline').waitFor();
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-decision-1280x720.png'), animations: 'disabled' });
    await page.evaluate(() => { DQ.closeModal(); DQ.ui.DO.tactics(); });
    assert.match(await page.locator('.modal .m-body').innerText(), /Careful[\s\S]*40%[\s\S]*Steady[\s\S]*25%[\s\S]*Push[\s\S]*15%/ /* 4 Dec 2026: the tactics pop-up is the board sheet; each pace states its retreat floor */);
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-tactics-1280x720.png'), animations: 'disabled' });

    const readiness = await page.evaluate(() => {
      const Q = DQ, D = Q.data;
      Q.closeModal();
      const original = Q.S;
      const awards = [];
      for (const [style, starter, weapon] of [['melee', 'sword', 'iron_sword'], ['ranged', 'bow', 'bow_oak'], ['magic', 'staff', 'staff_oak']]) {
        Q.S = Q.newState('Mossbarrow test', undefined, starter);
        Q.S.towns.willowbrook.boss = true;
        Q.S.towns.mossbarrow = { visited: true, boss: false };
        Q.S.town = 'mossbarrow';
        Q.S.q.boar_hunt = { s: 'ready', p: D.QM.boar_hunt.obj.map(objective => objective.n) };
        Q.S.xp[style] = D.XPF[10];
        Q.fxDirty();
        /* 4 Dec 2026: the patrol now pays one of two rewards; the weapon comes with either, once, when the choice is made */
        const offered = Q.questReward(D.QM.boar_hunt); const preview = (offered.items || offered.choice[1].items)[weapon];
        Q.claimQuest('boar_hunt');
        Q.claimQuest('boar_hunt');
        if (Q.questPay) { Q.questPay('boar_hunt', 'b'); Q.questPay('boar_hunt', 'a'); }
        awards.push({ style, preview, copies: Q.have(weapon), usable: Q.canEquip(weapon).ok });
      }
      Q.S.settings.storyScenes = false;
      Q.S.unlocked.cooking = true;
      Q.S.xp.cooking = D.XPF[5];
      Q.give('bread', 1);
      Q.give('sardine', 1);
      const r = D.RECIPES.cook_market_stew;
      const output = D.ITEMS.market_stew.heal;
      const usable = Q.recipeDiscovered(r) && Q.canMake(r);
      Q.S = original;
      Q.fxDirty();
      return { awards, usable, output };
    });
    for (const award of readiness.awards) {
      assert.equal(award.preview, 1, award.style);
      assert.equal(award.copies, 1, award.style);
      assert.ok(award.usable, award.style);
    }
    assert.ok(readiness.usable);
    assert.equal(readiness.output, 14);
    await page.evaluate(() => {
      const Q = DQ;
      Q.S.town = 'mossbarrow';
      Q.S.towns.mossbarrow.visited = true;
      Q.S.q.boar_hunt = { s: 'ready', p: Q.data.QM.boar_hunt.obj.map(objective => objective.n) };
      Q.ui.DO.openquest('boar_hunt');
    });
    const weapon = page.locator('#q-boar_hunt .rewards').getByText('Iron sword', { exact: true });
    await weapon.scrollIntoViewIfNeeded();
    await weapon.waitFor();
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'muse-old-tusk-preparation-1280x720.png'), animations: 'disabled' });


    const data = await page.evaluate(() => {
      const { data: D } = DQ;
      return {
        broken: Object.values(D.RECIPES).flatMap(recipe => [...Object.keys(recipe.in), ...Object.keys(recipe.out)].filter(id => !D.ITEMS[id])),
        scent: Object.values(D.RECIPES).filter(recipe => recipe.out.trap_blend).map(recipe => recipe.id).sort(),
        honeyCake: D.RECIPES.lure_honey_cake?.lvl ?? Object.values(D.RECIPES).find(recipe => recipe.out.honey_cake)?.lvl,
        loreMissing: D.MONLIST.filter(monster => !D.LORE[monster.id]?.note || !D.LORE[monster.id]?.legend).length
      };
    });
    assert.deepEqual(data.broken, []);
    assert.deepEqual(data.scent, ['blend_studied_scent', 'blend_trail_scent']);
    assert.equal(data.honeyCake, 46);
    assert.deepEqual(errors, []);
    console.log(`PASS goal board, story deadline, recipe identifiers and lure paths. ${data.loreMissing} lore pairs still missing.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
