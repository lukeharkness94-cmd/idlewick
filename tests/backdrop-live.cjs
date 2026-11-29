/* The live town behind the page (owner, 29 Nov 2026, "do 2-5": moving town backdrops; js/backdrop.js):
   1 where the backdrop is the town, a fixed layer behind the page holds its picture with town_life on it (hour, weather)
   2 it never takes a click and sits behind the interface
   3 Combat and skill pages keep their own still scenes: the layer goes, and comes back on a town page
   4 under Reduce effects nothing moves, but the layer and the hour's light stay
   5 automated browsers keep the still picture unless asked (localStorage['idlewick.backdropLife'] = '1') */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  const open = async (flag, size = { width: 1440, height: 900 }) => {
    const ctx = await b.newContext({ viewport: size }); const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
    if (flag) await p.addInitScript(() => localStorage.setItem('idlewick.backdropLife', '1'));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.settings.notify = false; DQ.paused = true; DQ.townTimeOverride = 22; DQ.townWeatherOverride = 'rain'; DQ.go('quests'); DQ.ui.render(true); });
    return { ctx, p }; };
  try {
    /* 5: off by default under automation */
    { const { ctx, p } = await open(false); await p.waitForTimeout(600);
      assert.equal(await p.evaluate(() => DQ.backdropLive()), null, 'automated browsers keep the still backdrop');
      assert.equal(await p.locator('#backdrop-live').count(), 0); await ctx.close(); }
    const { ctx, p } = await open(true);
    /* 1 */
    await p.waitForFunction(() => DQ.backdropLive(), null, { timeout: 8000 });
    const live = await p.evaluate(() => DQ.backdropLive());
    assert.deepEqual([live.town, live.layers, live.phase], ['willowbrook', 2, 'night'], 'the town, its two life layers and the hour ' + JSON.stringify(live));
    assert.ok(await p.evaluate(() => document.documentElement.classList.contains('backdrop-live')), 'the still CSS picture steps aside');
    await p.waitForFunction(() => DQ.townLifeLive().some(l => l.drops > 20), null, { timeout: 8000 }).catch(() => {});
    assert.ok(await p.evaluate(() => DQ.townLifeLive().some(l => l.drops > 20)), 'rain falls on the town behind the page');
    /* 2 */
    const st = await p.evaluate(() => { const el = document.querySelector('#backdrop-live'), cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const btn = document.querySelector('#topnav .tnav, .tnav'), br = btn.getBoundingClientRect();
      return { pe: cs.pointerEvents, z: cs.zIndex, pos: cs.position, w: Math.round(r.width), vw: innerWidth, hit: document.elementFromPoint(br.x + br.width / 2, br.y + br.height / 2)?.closest('#backdrop-live') ? 'layer' : 'ui' }; });
    assert.deepEqual([st.pe, st.z, st.pos, st.hit], ['none', '-1', 'fixed', 'ui'], 'behind the page, never clicked ' + JSON.stringify(st));
    assert.ok(Math.abs(st.w - st.vw) <= 2, 'it covers the window ' + JSON.stringify(st));
    /* 3 */
    await p.evaluate(() => { DQ.go('combat'); DQ.ui.render(true); }); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => DQ.backdropLive()), null, 'Combat shows its own area scene');
    assert.equal(await p.evaluate(() => document.documentElement.classList.contains('backdrop-live')), false);
    await p.evaluate(() => { DQ.go('shop'); DQ.ui.render(true); }); await p.waitForFunction(() => DQ.backdropLive(), null, { timeout: 8000 });
    assert.equal(await p.locator('#backdrop-live').count(), 1, 'one layer, never stacked');
    /* 4 */
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); }); await p.waitForTimeout(300);
    const a = await p.evaluate(() => JSON.stringify(DQ.townLifeLive().map(l => l.animals))); await p.waitForTimeout(1200);
    assert.equal(await p.evaluate(() => JSON.stringify(DQ.townLifeLive().map(l => l.animals))), a, 'under Reduce effects nothing moves');
    assert.equal((await p.evaluate(() => DQ.backdropLive())).phase, 'night', 'the hour\'s light stays');
    await ctx.close();
    assert.deepEqual(errors, []);
    console.log('PASS backdrop live: the town behind the page lives, steps aside for Combat and skills, stills under calm');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
