/* node tests/unlock-routing.cjs: an unlock leads to the exact thing it names (desktop consistency review, 15 Dec
   2026; owner, 18 Dec 2026: a routine unlock's home is a New dot, a system met elsewhere waits for its page).
   Needs the preview server.
   1 Crafting 2 from Home: no side card for Bronze arrows; the Crafting rail row has a dot, the Arrows tab has one, and
     selecting its row picks the recipe Bronze arrows in its own category;
   2 Thieving 6 and 15 from Home: Burglary and Heists never show a moment over Home; the Thieving rail row has a dot, and
     opening Thieving plays the moment, whose button opens its own tab;
   3 the same unlock on the Thieving page is a full moment at once;
   4 browsing an unlock starts, spends and equips nothing. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  const fresh = async (page, sk, from) => {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(URL); await p.evaluate(() => { localStorage.setItem('idlewick.reveals', '1'); localStorage.setItem('idlewick.unlock', '1'); });
    await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(([page, sk, from]) => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.playtime = 20 * 60e3; S.settings.notify = true; S.settings.muted = true; DQ.paused = true;
      S.unlocked[sk] = true; S.xp[sk] = DQ.data.XPF[from]; DQ.go(page); for (let i = 0; i < 8; i++) DQ.closeModal(); }, [page, sk, from]);
    return p; };
  const reach = (p, sk, L) => p.evaluate(([sk, L]) => { DQ.S.xp[sk] = DQ.data.XPF[L] - 0.5; DQ.addXp(sk, 2, { raw: true }); return DQ.lvl(sk); }, [sk, L]);
  const snap = p => p.evaluate(() => ({ coins: DQ.S.coins, act: DQ.act ? DQ.act.kind : null, pack: JSON.stringify(DQ.S.inv || DQ.S.pack || {}), eq: JSON.stringify(DQ.S.eq || DQ.S.equip || {}) }));
  try {
    /* 1 Crafting 2 from Home */
    let p = await fresh('overview', 'crafting', 1);
    await p.evaluate(() => { DQ.ui.tab = DQ.ui.tab || {}; DQ.ui.tab.crafting = 'Basics'; for (const [id, n] of Object.entries(DQ.data.RECIPES.craft_arrow_bronze.in || {})) DQ.give(id, n); });
    const before = await snap(p);
    assert.equal(await reach(p, 'crafting', 2), 2);
    await p.waitForTimeout(800);
    assert.equal(await p.locator('#notes .note[data-key="feature:crafting:2:Bronze arrows"]').count(), 0, 'no side card for a routine unlock');
    assert.equal(await p.locator('.unlock-moment').count(), 0, 'no moment for a routine unlock');
    assert.equal(await p.locator('#skilldock .dk[data-a="crafting"] .unlock-new-badge').count(), 1, 'the rail row carries the cue');
    await p.locator('#skilldock .dk[data-a="crafting"]').click(); await p.waitForFunction(() => DQ.ui.view === 'crafting');
    const arrows = p.locator('#view [data-do="tab"][data-a="crafting"][data-b="Arrows"]');
    assert.equal(await arrows.locator('.unlock-new-badge').count(), 1, 'its category tab carries the cue');
    await arrows.click();
    const row = p.locator('#view [data-do="taskselect"][data-b="craft_arrow_bronze"]');
    assert.equal(await row.locator('.unlock-new-badge').count(), 1, 'its row carries the cue');
    await row.click();
    const c = await p.evaluate(() => ({ choice: DQ.ui.taskChoice.crafting, cat: DQ.ui.tab.crafting }));
    assert.equal(c.choice, 'craft_arrow_bronze', 'the row selects the recipe it names'); assert.equal(c.cat, 'Arrows', 'in its own category');
    assert.deepEqual(await snap(p), before, 'browsing an unlock starts, spends and equips nothing');
    await p.close();
    /* 2 Thieving 6 and 15 from Home */
    for (const [L, key, tab] of [[6, 'feature:burglary', 'burgle'], [15, 'feature:heists', 'heist']]) {
      p = await fresh('overview', 'thieving', L - 1);
      const b4 = await snap(p);
      assert.equal(await reach(p, 'thieving', L), L);
      await p.waitForTimeout(1200);
      assert.equal(await p.locator('.unlock-moment').count(), 0, key + ': no moment over another page');
      assert.ok(await p.evaluate(k => DQ.waitingUnlocks().includes(k), key), key + ' waits for its page');
      assert.ok(await p.locator('#skilldock .dk[data-a="thieving"] .unlock-new-badge').count(), 'the Thieving rail row carries the cue');
      assert.ok(await p.evaluate(k => DQ.newUnlocks().some(x => x.key === k), key), key + ' is itself New (a second mark keeps its record)');
      await p.evaluate(() => DQ.go('thieving'));
      let found = false;
      for (let t = 0; t < 30 && !found; t++) { await p.waitForTimeout(400);
        const m = await p.evaluate(() => document.querySelector('.unlock-moment')?.textContent.replace(/\s+/g, ' ') || '');
        if (!m) continue;
        if (new RegExp(tab === 'burgle' ? 'Burglary' : 'Heists').test(m)) { found = true; await p.locator('.unlock-moment .um-go').click(); }
        else await p.keyboard.press('Escape'); }
      assert.ok(found, key + ' plays on arrival');
      await p.waitForFunction(() => DQ.ui.view === 'thieving');
      assert.equal(await p.evaluate(() => DQ.ui.thiefTab), tab, key + ' opens its own tab');
      assert.ok(!(await p.evaluate(k => DQ.waitingUnlocks().includes(k), key)), key + ' no longer waits');
      assert.deepEqual(await snap(p), b4, 'browsing an unlock starts, spends and equips nothing');
      await p.close();
    }
    /* 3 on the Thieving page: full moments, one after the other */
    p = await fresh('thieving', 'thieving', 5);
    await reach(p, 'thieving', 6);
    const seen = [];
    for (let t = 0; t < 20 && seen.length < 2; t++) { await p.waitForTimeout(400);
      const m = await p.evaluate(() => { const el = document.querySelector('.unlock-moment'); return el ? el.textContent.replace(/\s+/g, ' ') : ''; });
      if (m && !seen.some(s => s === m)) { seen.push(m); await p.keyboard.press('Escape'); } }
    assert.ok(seen.some(s => /Burglary/.test(s)), 'Burglary is a full moment on its own page: ' + JSON.stringify(seen));
    await p.close();
    assert.deepEqual(errors, []);
    console.log('unlock-routing: ok (Bronze arrows is a dot on its row, tab and rail; Burglary and Heists wait for Thieving, then play)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
