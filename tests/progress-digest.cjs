const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await page.locator('#t-new').click();
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const checks = await page.evaluate(() => {
      const Q = DQ, S = Q.S;
      Q.paused = true;
      S.settings.storyScenes = false;
      S.settings.unlockReveals = true;
      Q.grant('raw_shrimp', 7);
      Q.grant('raw_shrimp', 5);
      Q.grant('gem_sapphire', 1);
      Q.notify({ kind: 'adv', key: 'adv', title: 'Hero level 5', to: 5 });
      Q.notify({ kind: 'level', key: 'lvl:fishing', title: 'Fishing level 2', to: 2 });
      const routineModal = !!document.querySelector('.modal');
      /* 7 Dec 2026: a first rare find is a big moment (DQ.NOTE_TIERS) and may open its own pop-up */
      Q.notify({ kind: 'unlock', key: 'unique:sapphire', title: 'A Sapphire' });
      for (let i = 0; i < 6; i++) Q.closeModal();
      Q.modal({ title: 'Keep this open', body: '' });
      Q.notify({ kind: 'unlock', key: 'unlock:mining', title: 'Mining unlocked' });
      const protectedModal = document.querySelector('.modal h2').textContent;
      Q.closeModal();
      const caught = Q.have('raw_shrimp');
      const loot = Q.noteLog.filter(row => row.o.kind === 'loot').map(row => row.o.text);
      Q.startAct('fish', 'shrimp', { quiet: true });
      Q.ui.DO.plan();
      return { routineModal, protectedModal, loot, caught, unread: Q.unreadNotes, logged: Q.noteLog.some(row => row.o.key === 'lvl:fishing') };
    });
    assert.equal(checks.routineModal, false);
    assert.equal(checks.protectedModal, 'Keep this open');
    assert.equal(checks.caught, 12);
    /* 4 Dec 2026: there is no digest; gained items are not batched into an 'Items gained' entry */
    assert.deepEqual(checks.loot, []);
    assert.ok(checks.logged, 'the level is in the bell\'s history');
    await page.locator('#plan-target-level').fill('3');
    await page.locator('[data-do="setlevelstop"]').click();
    assert.equal(await page.evaluate(() => DQ.S.act.lvlTarget), 3);
    await page.evaluate(() => {
      DQ.closeModal();
      DQ.simulate(120000);
      DQ.go('overview');
      DQ.ui.renderHud();
    });
    assert.equal(await page.evaluate(() => DQ.act), null);
    assert.equal(await page.evaluate(() => DQ.lvl('fishing')), 3);
    assert.match(await page.locator('[data-home-unit="activity"], #nowcard').allTextContents().then(text => text.join(' ')), /stopped at level 3/);
    /* read as it opens: a note that lands while the list is up is a new one (26 Dec 2026) */
    assert.equal(await page.evaluate(() => { DQ.openBell(); return DQ.unreadNotes; }), 0);
    await page.locator('.bell-list').getByText('Fishing level 2').first().waitFor();
    assert.equal(await page.locator('.bell-list').getByText('Items gained').count(), 0);
    console.log('PASS levels and finds without a digest, no modal replacement, and a saved level-3 stop rule');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
