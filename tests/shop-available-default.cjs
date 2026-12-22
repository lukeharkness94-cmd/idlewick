/* Every tier on the shelf (owner, 11 Dec 2026: "I want people to be able to visit every page in the shop and its a
   visual identifier than the button is green and clickable if they can make a purchase"): no Available only switch, no
   one-click Ready now strip; all ten tiers of a family show for a fresh hero; the selected tier's buy button is gold (gold means act now, owner, 22 Dec 2026)
   only when it will buy. Replaces the Part C Task 23 default-on filter. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const fam = await p.evaluate(() => DQ.data.TOOLS[0][0]);
    const open = coins => p.evaluate(([f, c]) => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.coins = c; const U = DQ.ui; U.shopTab = 'buy'; U.shopCategory = 'tools'; U.skillCommissionSelected = null; U.shopToolFamily = f; DQ.go('shop'); U.render(true);
      const btns = [...document.querySelectorAll('#view button[data-do]')].filter(b => /^buy|buy$/.test(b.dataset.do));
      return { toggle: !!document.querySelector('#view .filter-toggle[data-do="shopavailonly"]'), strip: !!document.querySelector('#view .shop-ready-now'), cards: document.querySelectorAll('.shop-tools [data-tool]').length,
        wrong: btns.filter(b => b.classList.contains('primary') === b.disabled).map(b => b.dataset.do + ':' + b.textContent.trim()), enabled: btns.filter(b => !b.disabled).length, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }, [fam, coins]);
    const poor = await open(0);
    assert.equal(poor.toggle, false, 'no Available only switch'); assert.equal(poor.strip, false, 'no one-click strip');
    /* the next three tiers, then "+ N more as you grow" (owner, 19 Dec 2026, polish sweep) */
    assert.equal(poor.cards, 3, 'the next three tiers show');
    const more = await p.evaluate(() => { const b = document.querySelector('#view [data-do="shoptoolmore"]'); const t = b && b.textContent.trim(); b && b.click(); return { t, all: document.querySelectorAll('.shop-tools [data-tool]').length, back: document.querySelector('#view [data-do="shoptoolmore"]')?.textContent.trim() }; });
    assert.equal(more.t, '+ 7 more as you grow'); assert.equal(more.all, 10, 'every tier shows when asked'); assert.equal(more.back, 'Show fewer');
    await p.evaluate(() => document.querySelector('#view [data-do="shoptoolmore"]').click()); assert.deepEqual(poor.wrong, [], 'a buy button is gold exactly when it will buy');
    for (const cat of ['equipment', 'supplies']) {
      const r = await p.evaluate(c => { DQ.S.coins = 1e6; DQ.ui.shopCategory = c; DQ.ui.render(true); const b = [...document.querySelectorAll('#view button[data-do]')].filter(b => /^buy|buy$/.test(b.dataset.do));
        return { wrong: b.filter(x => x.classList.contains('primary') === x.disabled).length, green: b.filter(x => x.classList.contains('primary')).length }; }, cat);
      assert.equal(r.wrong, 0, cat + ': gold exactly when it will buy'); assert.ok(r.green > 0, cat + ': something to buy is gold');
    }
    const rich = await open(5000);
    assert.ok(poor.overflow <= 0 && rich.overflow <= 0 && rich.wrong.length === 0, 'no horizontal overflow');
    assert.deepEqual(errors, []);
    console.log('shop-available-default: every tier shown, gold only when it will buy');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
