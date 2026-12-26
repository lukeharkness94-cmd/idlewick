/* Desktop layout and its normal actions, on a short laptop at Larger interface size. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await page.locator('#t-new').click();
    await page.locator('#cr-go').click();
    await page.locator('#title').waitFor({state: 'hidden'});
    await page.evaluate(() => {
      DQ.S.settings.notify = false;
      DQ.S.settings.storyScenes = false;
      DQ.S.tut.hidden = true;
      for (let i = 0; i < 12; i++) DQ.closeModal();
      DQ.go('settings');
    });
    const standardZoom = await page.evaluate(() => DQ.zoom);
    await page.getByRole('button', {name: 'Large', exact: true}).click(); /* 115%, called Larger until 26 Dec 2026 */
    assert.ok(Math.abs(await page.evaluate(() => DQ.zoom) / standardZoom - 1.15) < 0.001);
    assert.equal(await page.evaluate(() => DQ.S.settings.uiScale), 1.15);
    await page.waitForFunction(() => {
      const rail = document.querySelector('.sidebar');
      return rail.scrollHeight <= rail.clientHeight + 2;
    });

    const position = async locator => {
      const box = await locator.boundingBox();
      assert.ok(box && box.y >= 0 && box.y + box.height <= 901 && box.x + box.width <= 1441, await locator.getAttribute('class'));
      return box;
    };
    const sameRow = (before, after, action) => assert.ok(Math.abs(before.y - after.y) <= 2, action + ' moved');
    await page.evaluate(() => DQ.go('woodcutting'));
    const work = page.locator('.task-primary');
    const idle = await position(work);
    await work.click();
    await page.waitForFunction(() => DQ.act?.kind === 'wood');
    assert.equal(await page.locator('.activity-scene').getAttribute('data-task'), 'normal');
    sameRow(idle, await position(work), 'Chop and Stop');
    await work.click();
    assert.equal(await page.evaluate(() => DQ.act), null);

    await page.evaluate(() => {
      const S = DQ.S;
      S.coins = 500;
      S.inv.ore_copper = 18;
      S.inv.log_normal = 10;
      S.inv.bread = 5;
      DQ.rememberItem('ore_copper');
      DQ.rememberItem('log_normal');
      DQ.go('shop');
    });
    await page.locator('[data-do="shopcategory"][data-a="tools"]').click();
    /* every skill is listed in the rail's order, whatever is ready (owner, 4 Dec); unlearned ones are locked */
    /* 7 Dec 2026: one Skill dropdown in the rail's order replaces the wall of 20 skill buttons */
    /* 11 Dec 2026: a column of skills like the rail replaces the dropdown */
    const opts = page.locator('.shop-skills [data-do="shopskill"]');
    assert.equal(await opts.count(), 20); /* 5 Dec 2026: the shelf follows the rail's 20 skills; Defence and Health are attributes */
    assert.deepEqual(await opts.evaluateAll(els => els.slice(0, 5).map(e => e.dataset.a)), ['melee', 'ranged', 'magic', 'rod', 'axe']);
    assert.equal(await page.locator('[data-do="shopallskills"]').count(), 0);
    await page.evaluate(() => { DQ.S.unlocked.enchanting = true; DQ.ui.render(false); });
    const pick = v => page.locator(`.shop-skills [data-do="shopskill"][data-a="${v}"]`).click();
    await pick('enchanting');
    assert.match(await page.locator('.shop-skills .shop-skill.on').innerText(), /Enchanting/);
    await pick('axe');
    await page.locator('.shop-action [data-do="buyupgrade"][data-a="tool_axe_0.5"]').click();
    assert.ok(await page.evaluate(() => DQ.toolUpgradeOwned('tool_axe_0.5')));

    await page.evaluate(() => {
      DQ.S.tut.prepareCombat = false;
      DQ.S.beast.kills.goblin = 1;
      DQ.paused = true;
      DQ.go('combat');
    });
    const creature = page.locator('.cw-creature-choice[data-b="goblin"]').first();
    const area = await creature.getAttribute('data-a');
    await creature.click();
    const track = page.locator('.cw-window [data-do="hunttrack"]:visible');
    assert.equal(await track.count(), 1);
    assert.equal(await track.getAttribute('data-a'), 'goblin');
    assert.equal(await track.getAttribute('data-b'), area);
    const guide = page.locator('.cw-mon-art[data-a="goblin"]').first();
    assert.equal(await guide.getAttribute('data-do'), 'guide');
    await track.click();
    assert.deepEqual(await page.evaluate(() => [DQ.act.area, DQ.act.target, DQ.act.track]), [area, 'goblin', true]);
    const retreat = page.locator('.cx-head [data-do="stop"]');
    const autoEat = page.locator('.combat-food [data-do="autoeat"]');
    const retreatBefore = await position(retreat);
    const eatBefore = await position(autoEat);
    assert.ok(await page.locator('.combat-food .food-tile').first().evaluate(tile =>
      tile.getBoundingClientRect().bottom <= tile.parentElement.getBoundingClientRect().bottom + 1), 'the first food row fits in full');
    const pressed = await autoEat.getAttribute('aria-pressed');
    await autoEat.click();
    assert.notEqual(await autoEat.getAttribute('aria-pressed'), pressed);
    await page.evaluate(() => DQ.ui.render(false));
    assert.equal(await page.evaluate(() => scrollY), 0, 'the combat redraw keeps the top bar on screen');
    sameRow(retreatBefore, await position(retreat), 'Retreat');
    sameRow(eatBefore, await position(autoEat), 'Auto-eat');
    await retreat.click();
    assert.equal(await page.evaluate(() => DQ.act), null);

    await page.evaluate(() => {
      DQ.S.q.first_steps = {s: 'active', p: DQ.data.QM.first_steps.obj.map(() => 0)};
      DQ.ui.DO.openquest('first_steps');
    });
    const next = page.locator('.quest-active-actions [data-do="questcontinue"]');
    assert.ok(await next.evaluate(e => e.getBoundingClientRect().bottom < document.querySelector('.quest-story').getBoundingClientRect().top));
    await next.click();
    assert.deepEqual(await page.evaluate(() => [DQ.ui.view, DQ.ui.taskChoice.fishing, DQ.act]), ['fishing', 'shrimp', null]);
    await page.locator('[data-do="routeback"]').click();
    assert.equal(await page.locator('.qdetail .quest').getAttribute('id'), 'q-first_steps');

    // The well accepts Logs or Oak logs. Held stock gets Deliver instead of a source button.
    await page.evaluate(() => {
      delete DQ.S.inv.log_normal;
      delete DQ.S.inv.log_oak;
      DQ.ui.DO.openproject('well');
    });
    const project = page.locator('.project-card');
    /* Keep it short (6 Dec 2026): the card's needs rows carry the count and the route; no separate "Still need" line */
    assert.match(await project.locator('.proj-line').first().innerText(), /Logs[\s\S]*0 \/ \d+/);
    await position(project.locator('.project-actions .primary'));
    await project.locator('[data-do="route"][data-a="log_normal"]').click();
    assert.deepEqual(await page.evaluate(() => [DQ.ui.view, DQ.ui.taskChoice.woodcutting, DQ.act]), ['woodcutting', 'normal', null]);
    await page.locator('[data-do="routeback"]').click();
    assert.match(await page.locator('.project-card h2').innerText(), /well/i);
    /* 18 Dec 2026: a route goes only to a source the hero can work now; oak needs Woodcutting 15, so its tile is not clickable and says what unlocks it */
    assert.equal(await project.locator('[data-do="route"][data-a="log_oak"]').count(), 0, 'no route to a tree the hero cannot chop yet');
    assert.match(await project.locator('[data-tip*="Oak logs"]').first().getAttribute('data-tip'), /Needs Woodcutting 15/);
    assert.deepEqual(errors, []);
    console.log('PASS desktop Larger, Chop and Stop, ready upgrades and purchase, selected Track and combat controls, and exact quest and project routes.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
