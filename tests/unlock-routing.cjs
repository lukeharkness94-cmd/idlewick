/* node tests/unlock-routing.cjs: an unlock's button opens the exact thing it names (desktop consistency review, 15 Dec
   2026; AGENTS.md "Skill unlocks follow the current page"). Needs the preview server.
   1 Crafting 2 from Home: the "Bronze arrows" card selects the recipe Bronze arrows (12) in its own category, though the
     unlock list drops the batch count and the Basics category was open;
   2 Thieving 6 and 15 from Home: Burglary and Heists are side cards, never a full-screen moment over another page, and
     their buttons open their own tab;
   3 the same unlocks on the Thieving page are full moments, one after the other;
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
  /* waits for a side card with this key, clearing others that stand in its way */
  const sideCard = async (p, key) => { for (let t = 0; t < 30; t++) {
      const got = await p.evaluate(k => { const n = [...document.querySelectorAll('#notes .note')]; const hit = n.find(x => x.dataset.key === k); if (!hit) n.forEach(x => x.remove()); return { hit: !!hit, moment: !!document.querySelector('.unlock-moment') }; }, key);
      assert.ok(!got.moment, `no full-screen moment over another page while waiting for ${key}`);
      if (got.hit) return; await p.waitForTimeout(400); }
    assert.fail('side card never showed: ' + key); };
  try {
    /* 1 Crafting 2 from Home */
    let p = await fresh('overview', 'crafting', 1);
    await p.evaluate(() => { DQ.ui.tab = DQ.ui.tab || {}; DQ.ui.tab.crafting = 'Basics'; });
    const before = await snap(p);
    assert.equal(await reach(p, 'crafting', 2), 2);
    await sideCard(p, 'feature:crafting:2:Bronze arrows');
    await p.locator('#notes .note[data-key="feature:crafting:2:Bronze arrows"] button').first().click();
    await p.waitForFunction(() => DQ.ui.view === 'crafting');
    const c = await p.evaluate(() => ({ choice: DQ.ui.taskChoice.crafting, cat: DQ.ui.tab.crafting }));
    assert.equal(c.choice, 'craft_arrow_bronze', 'the card selects the recipe it names'); assert.equal(c.cat, 'Arrows', 'in its own category');
    assert.deepEqual(await snap(p), before, 'browsing an unlock starts, spends and equips nothing');
    await p.close();
    /* 2 Thieving 6 and 15 from Home */
    for (const [L, key, tab] of [[6, 'feature:burglary', 'burgle'], [15, 'feature:heists', 'heist']]) {
      p = await fresh('overview', 'thieving', L - 1);
      const b4 = await snap(p);
      assert.equal(await reach(p, 'thieving', L), L);
      await sideCard(p, key);
      await p.locator(`#notes .note[data-key="${key}"] button`).first().click();
      await p.waitForFunction(() => DQ.ui.view === 'thieving');
      assert.equal(await p.evaluate(() => DQ.ui.thiefTab), tab, key + ' opens its own tab');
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
    console.log('unlock-routing: ok (Bronze arrows opens its recipe; Burglary and Heists are side cards elsewhere, moments on Thieving)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
