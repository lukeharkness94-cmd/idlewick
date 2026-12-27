/* Exploration's page as a map you fill in (owner, 24 Dec 2026; js/chart_page.js, css/chart.css): one row a town and a long
   walk, what a walk looks for, what it found on that town's piece of the map, the ruin's three uses with the cost and the
   free change, the hero moving along a long walk, and everything found drawn on the world map. This file tested the old
   staged ruins (a ruin was only a shortcut, surveyed on walks); the rules now have tests/charts.cjs. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
(async () => { const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try { const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; page.on('pageerror', e => errors.push(e.message)); page.setDefaultTimeout(20000);
    await page.route('http://idlewick.test/', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.resolve(__dirname, '../Play Idlewick.html')) }));
    await page.goto('http://idlewick.test/'); await page.locator('#t-new').click(); await page.locator('#cr-go').click(); await page.waitForFunction(() => window.DQ?.S && !document.getElementById('crname'));
    const go = (f, a) => page.evaluate(f, a), rows = async () => { const l = page.locator('.walk-list .illustrated-card'); await l.first().waitFor(); /* read once drawn: innerText of a card not yet laid out is its raw text, words run together (27 Dec 2026) */ return l.allInnerTexts(); };
    await go(() => { const Q = DQ, S = Q.S, D = Q.data; Object.assign(S.settings, { storyScenes: false, notify: false }); S.tut.hidden = true; Q.closeModal(); S.unlocked.exploration = true;
      S.towns.mossbarrow = { visited: true, boss: true }; S.towns.willowbrook.boss = true; Q.give('bread', 5); Q.give('feather', 4); S.xp.exploration = D.XPF[8]; Q.go('exploration'); Q.ui.focusTask('exploration', 'observe_willowbrook'); });
    assert.match((await rows())[0], /Withy Green\s+No chart yet/); assert.match((await rows())[1], /Mossbarrow/);
    /* the chart comes first, and then the same row is the walks */
    await page.getByRole('button', { name: 'Chart Withy Green' }).click(); await go(() => { DQ.simulate(DQ.act.dur + 50); DQ.ui.render(true); });
    assert.match((await rows())[0], /Withy Green\s+Nothing found yet/); await page.getByRole('heading', { name: 'What are you looking for?' }).waitFor();
    assert.deepEqual(await page.locator('.ch-look[aria-pressed]').evaluateAll(L => L.map(b => b.getAttribute('aria-pressed'))), ['true', 'false', 'false'], 'the quicker way first');
    assert.equal(await page.locator('.ch-side .rw-progress').getByRole('button', { name: 'Perks' }).count(), 1, 'the skill’s level and Perks stand under what was found, once');
    /* picking what to look for starts nothing */
    await page.locator('.ch-look').filter({ hasText: 'An old ruin' }).click(); assert.equal(await go(() => DQ.placeLook('willowbrook')), 'ruin'); assert.equal(await go(() => DQ.act), null);
    await go(() => { DQ.give('bread', 60); DQ.S.chart.t.willowbrook.ruin = DQ.placeNeed('willowbrook', 'ruin') - 1; DQ.ui.render(true); }); await page.getByText('1 more walk', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Walk round Withy Green' }).click(); assert.equal(await go(() => DQ.act.id), 'observe_willowbrook'); await go(() => { DQ.simulate(DQ.act.dur + 50); DQ.ui.render(true); });
    assert.match((await rows())[0], /1 of 3 found/); assert.ok((await page.locator('.ch-map').getAttribute('aria-label')).includes('old millrace'), 'it is on the map'); assert.equal(await page.locator('.ch-map .ch-name').filter({ hasText: 'Old millrace' }).count(), 1);
    assert.match(await page.locator('#nowcard').innerText(), /1 walk\b/); await go(() => { DQ.stopAct(true); DQ.S.xp.exploration = DQ.data.XPF[12]; DQ.fxDirty(); DQ.ui.render(true); });
    /* the ruin: three uses, what it costs, and a change for nothing */
    assert.equal(await page.locator('.ch-use').count(), 3); const build = page.locator('.ch-build'); assert.ok(await build.isDisabled(), 'planks and bars are missing');
    await go(() => { const c = DQ.data.CHART.towns.willowbrook.cost; for (const [id, n] of Object.entries(c)) if (id === 'coins') DQ.S.coins = n + 5; else DQ.give(id, n); DQ.ui.render(true); });
    await page.locator('.ch-use').filter({ hasText: 'Garden' }).click(); assert.equal(await go(() => DQ.ruinUse('willowbrook')), null, 'picking builds nothing'); assert.match(await build.innerText(), /Build a garden/);
    /* more than half the coins: held, as every big buy is */
    await build.hover(); await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up(); await page.waitForTimeout(150);
    assert.deepEqual(await go(() => [DQ.ruinUse('willowbrook'), DQ.S.coins]), ['garden', 5]); assert.equal(await build.count(), 0, 'nothing to press for the use it has');
    await page.locator('.ch-use').filter({ hasText: 'Market stall' }).click(); await page.getByRole('button', { name: 'Make the ruin a market stall' }).click(); assert.deepEqual(await go(() => [DQ.ruinUse('willowbrook'), DQ.S.coins]), ['stall', 5]);
    await page.getByText('The stall does lunch').waitFor(); assert.equal(await page.locator('.ch-do .need-tile').count(), 0, 'no bread needed');
    /* nothing you act on is outside the window, and the page never scrolls */
    for (const [width, height] of [[1920, 1080], [1440, 900]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(350); await go(() => DQ.ui.render(true)); await page.waitForTimeout(150);
      const off = await go(() => [...document.querySelectorAll('.lr-walk .task-primary,.lr-walk .ch-look,.lr-walk .ch-use')].filter(e => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight || r.right > innerWidth || r.height < 30; }).map(e => e.innerText)); assert.deepEqual(off, [], `${width} x ${height}`);
      assert.ok(await go(() => document.body.scrollHeight <= document.body.clientHeight + 1), 'no hidden scroll under the page'); }
    await page.setViewportSize({ width: 1920, height: 1080 });
    /* a long walk, with the hero moving along it */
    await go(() => { const Q = DQ, D = Q.data; for (const t of D.TOWNS) { Q.S.towns[t.id] = { visited: true, boss: true }; Q.give('chart_' + t.id, 1); } Q.S.xp.exploration = D.XPF[75]; Q.fxDirty(); Q.ui.openChart('walk_coast'); });
    await page.getByRole('button', { name: 'Walk the coast path' }).click(); const where = () => page.locator('.ch-hero').evaluate(e => e.style.left + e.style.top); const a = await where(); await go(() => { DQ.act.dur = 8000; }); await page.waitForTimeout(1800); assert.notEqual(await where(), a, 'the hero moves');
    await go(() => { DQ.stopAct(true); DQ.S.chart.w.walk_coast = 40; DQ.go('map'); }); await page.waitForTimeout(400);
    const map = await page.locator('.pxmap').first().innerHTML(); for (const say of ['Old millrace', 'Whalebone Arch']) assert.ok(map.includes(say), `${say} is on the world map`);
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'exploration-world-map.png') });
    assert.deepEqual(errors, []); console.log('PASS Exploration’s page: charts, places, a ruin built and changed, a long walk moving, and the world map');
  } finally { await browser.close(); } })().catch(e => { console.error(e); process.exitCode = 1; });
