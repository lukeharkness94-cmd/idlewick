const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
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
    await page.evaluate(() => {
      const Q = DQ;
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
