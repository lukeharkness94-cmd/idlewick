/* The desktop top bar (owner, 28 Nov 2026: "we do need shop") lights Shop on the shop page and Town on the Town pages,
   after every render, not only when the bar is first drawn. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const on = pg => p.evaluate(pg => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.go(pg); DQ.ui.render(true); return [...document.querySelectorAll('#topnav .tnav.on')].map(e => e.dataset.a); }, pg);
    assert.deepEqual(await on('shop'), ['shop'], 'Shop is lit on the shop page');
    assert.deepEqual(await on('projects'), ['town'], 'Town is lit on Town projects');
    assert.deepEqual(await on('shop'), ['shop'], 'and Shop again after moving within Town');
    assert.deepEqual(await on('quests'), ['quests']);
    assert.deepEqual(errors, []);
    console.log('topnav-shop: Shop and Town light correctly');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
