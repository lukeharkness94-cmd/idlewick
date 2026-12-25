/* The fleet in the browser (js/fleet.js; owner, 25 Dec 2026: "Raise a wreck", "Fold into one choice"): the tab opens at
   Sailing 25, the ships you aren't sailing are on the chart, an island sends one there, goods or coins is one click, the
   wreck comes up piece by piece and is patched, the ship moves (and doesn't under calm), and it fits every window. */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Fleet QA'); await p.locator('#cr-go').click(); await p.waitForTimeout(1200);
  const level = n => p.evaluate(n => { DQ.S.xp.sailing = DQ.data.XPF[n] + 5; DQ.ui.render(false); }, n);
  await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; S.tut.hidden = true; for (const k of Object.keys(Q.skillLessons)) S.tut.done['lesson:' + k] = true; S.settings.notify = false; S.settings.muted = true;
    for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[60]; } S.inv = { boat_skiff: 1, boat_cog: 1, boat_sloop: 1 }; S.sailingHull = 'boat_sloop'; S.depth = S.depth || {}; S.depth.used = Object.fromEntries(Object.values(D.DEPTH_SYSTEMS || {}).flat().map(x => [x.id || x, 1])); });
  await p.waitForTimeout(2500); await p.evaluate(() => { for (let i = 0; i < 10; i++) DQ.closeModal(); });

  /* before 25 the tab says when it opens */
  await level(20); await p.evaluate(() => { DQ.go('sailing'); DQ.ui.render(false); }); await p.waitForTimeout(300);
  const tab = p.locator('.sail-tabs [data-a="fleet"]'); assert.ok(await tab.isDisabled(), 'locked before 25'); assert.match(await tab.getAttribute('data-tip'), /Sailing 25/);
  await level(60); await p.waitForTimeout(200); await tab.click(); await p.waitForTimeout(400);
  assert.equal(await p.locator('.fleet-ships .stand-card').count(), 3, 'every ship you have'); assert.equal(await p.locator('.fleet-ship').count(), 2, 'the two you aren’t sailing are out');
  assert.equal(await p.locator('.fleet-isle').count(), await p.evaluate(() => DQ.data.VOYAGES.length), 'every island has its place'); assert.match(await p.locator('.fleet-isle.locked, .fleet-isle[disabled]').first().innerText(), /Level \d+|\?\?\?/, 'a locked one says its level, never its name');

  /* the picked ship: an island sends her, goods or coins is a click, and nothing is spent */
  await p.locator('.fleet-ships [data-a="boat_cog"]').click(); await p.waitForTimeout(200); const coins = await p.evaluate(() => DQ.S.coins);
  const to = await p.evaluate(() => DQ.data.VOYAGES.filter(v => DQ.fleetReach('boat_cog', v.id) && v.id !== DQ.fleetRoute('boat_cog').to)[0].id);
  await p.locator(`[data-do="fleetisle"][data-a="${to}"]`).click(); await p.waitForTimeout(250); assert.equal(await p.evaluate(() => DQ.S.fleet.r.boat_cog.to), to);
  assert.match(await p.locator('.stand-side').innerText(), new RegExp(await p.evaluate(id => DQ.data.VOYAGE[id].name, to)), 'the card says where she goes');
  assert.equal(await p.locator('[data-do="fleetwant"]').count(), 2, 'one choice'); await p.locator('[data-do="fleetwant"][data-a="coins"]').click(); await p.waitForTimeout(200);
  assert.equal(await p.locator('[data-do="fleetwant"][data-a="coins"]').getAttribute('aria-pressed'), 'true'); assert.equal(await p.evaluate(() => DQ.S.coins), coins);
  /* a trip home shows in her card and the purse */
  await p.evaluate(id => { DQ.S.gameTime = (DQ.S.gameTime || 0) + DQ.fleetTrip('boat_cog', id) + 1000; DQ.advanceWorld(0); DQ.ui.render(false); }, to); await p.waitForTimeout(250);
  assert.ok(await p.evaluate(() => DQ.S.coins) > coins, 'she came home with coins'); assert.ok(await p.locator('.fleet-got').isVisible());

  /* she sails, and doesn't under calm */
  const where = () => p.locator('.fleet-ship[data-ship="boat_cog"]').evaluate(e => e.style.transform); const a = await where(); await p.waitForTimeout(700); assert.notEqual(await where(), a, 'she moves');
  /* with the game's clock held, only the bob is left: it goes on until calm stops it */
  await p.evaluate(() => { window.held = DQ.advanceWorld; DQ.advanceWorld = () => {}; }); await p.waitForTimeout(200); const b1 = await where(); await p.waitForTimeout(700); assert.notEqual(await where(), b1, 'a bob on the water');
  await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); }); await p.waitForTimeout(400); const c = await where(); await p.waitForTimeout(700); assert.equal(await where(), c, 'still under calm');
  await p.evaluate(() => { DQ.advanceWorld = window.held; });

  /* the wreck: seen from 72, five pieces, then planks and cloth */
  assert.equal(await p.locator('[data-do="fleetpick"][data-a="wreck"]').count(), 0); await level(72); await p.waitForTimeout(250);
  await p.locator('.fleet-isle[data-a="wreck"]').click(); await p.waitForTimeout(250); assert.match(await p.locator('.stand-side').innerText(), /0 of 5 pieces up/); assert.equal(await p.locator('[data-do="fleetpatch"]').count(), 0);
  await p.evaluate(() => { DQ.S.fleet.w = { g: 0, n: 5, up: false }; DQ.ui.render(false); }); await p.waitForTimeout(250); assert.ok(await p.locator('[data-do="fleetpatch"]').isDisabled(), 'short of planks');
  await p.evaluate(() => { for (const [id, n] of Object.entries(DQ.data.FLEET.late.cost)) DQ.S.bank[id] = n; DQ.ui.render(false); }); await p.waitForTimeout(250); await p.locator('[data-do="fleetpatch"]').click(); await p.waitForTimeout(400);
  assert.equal(await p.locator('.fleet-ships .stand-card').count(), 4, 'a ship of her own'); assert.equal(await p.locator('.fleet-ship').count(), 3); assert.match(await p.locator('.stand-side h2').innerText(), /Late Arrival/);

  /* it fits: the chart, the ships and the choice are all in the window */
  for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 800], [1216, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500);
    const out = await p.evaluate(() => { const H = innerHeight, W = innerWidth, off = []; for (const q of ['.stand-scene-fleet', '.fleet-ships', '[data-do="fleetwant"][data-a="coins"]']) for (const e of document.querySelectorAll(q)) { const r = e.getBoundingClientRect(); if (r.bottom > H + 1 || r.right > W + 1 || r.width < 20) off.push(q + ' ' + Math.round(r.bottom) + '/' + H); } return off; });
    assert.deepEqual(out, [], `${w} × ${h}`); }
  assert.deepEqual(errors, []); await b.close(); console.log('fleet-ui: the tab, routes, goods or coins, the wreck, calm and four window sizes ok');
})().catch(e => { console.error(e); process.exit(1); });
