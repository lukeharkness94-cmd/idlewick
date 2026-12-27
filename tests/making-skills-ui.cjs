/* What the making skills open late, used as a player would (programme step 10c, 25 Dec 2026; rules in tests/making-skills.cjs).
   A test hero with granted levels and goods, at 1920 x 1080, 1440 x 900, 1280 x 800 and 1216 x 740.
   1 Made to order: locked with its level, then pick, look, make, the thank-you, the town's picture and its hover line, and what
     you keep: a dish on Cooking's list, a piece in the cottage, a coat on the hero
   2 the flask: fill a neck from its dropdown, work, and the row says you're sipping it
   3 casting: a click changes how every spell is cast, on the Spellbook and in the board's picker
   4 alchemy's two ways, and Herbalism's potions on its own bench
   5 nothing on these pages is cut off, nothing scrolls sideways, no page errors */
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Making QA'); await p.locator('#cr-go').click();
    await p.waitForFunction(() => window.DQ && DQ.S && DQ.S.name === 'Making QA', null, { timeout: 60000 });
    const hero = L => p.evaluate(L => { const Q = DQ, S = Q.S, D = Q.data; Q.paused = true; Object.assign(S.settings, { muted: true, notify: false, storyScenes: false }); S.tut.hidden = true; for (const k of Object.keys(Q.skillLessons || {})) S.tut.done['lesson:' + k] = true; for (let i = 0; i < 12; i++) Q.closeModal();
      for (const k of Object.keys(S.xp)) { S.unlocked[k] = true; let x = 0; while (D.lvlOf(x) < L) x = x * 1.003 + 20; S.xp[k] = x; } for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.coins = 5e6; S.gameTime = 40 * 3600000; Q.fxDirty(); S.hp = Q.maxHp(); }, L);
    const shot = n => process.env.SHOT_DIR ? p.screenshot({ path: path.join(process.env.SHOT_DIR, `making-${n}.png`) }) : null, view = p.locator('#view');
    const cat = async (pg, id) => { await p.evaluate(pg => { DQ.closeModal(); DQ.go(pg); DQ.ui.render(true); }, pg); const t = view.locator(`[data-do="benchcat"][data-b="${id}"]`); if ((await t.getAttribute('aria-selected')) !== 'true') await t.click(); };

    /* every stand draws, with nothing on it and with each of the twenty-seven designs */
    assert.deepEqual(await p.evaluate(() => { const M = DQ.pixelArt.MADE, seen = new Set(), bad = []; for (const c of DQ.data.COMMISSIONS) for (const d of ['', ...c.designs.map(x => x.id)]) { try { const u = M.url(c.id, d).url; if (!u || seen.has(u)) bad.push(c.id + ':' + d + ' is nothing new'); seen.add(u); } catch (e) { bad.push(c.id + ':' + d + ' ' + e.message); } } return bad; }), []);
    /* 1. locked, then made */
    await hero(50); await p.evaluate(() => { DQ.go('smithing'); DQ.ui.render(true); }); { const t = view.locator('[data-do="benchcat"]', { hasText: 'Made to order' }); assert.equal(await t.isDisabled(), true); assert.match(await t.textContent(), /60/); }
    await hero(99); await p.evaluate(() => { const Q = DQ, S = Q.S; for (const c of Q.data.COMMISSIONS) for (const x of c.designs) for (const [k, n] of Object.entries(Q.madeCost(x.id))) S.bank[k] = 400; for (const x of Q.data.DEPTH_SYSTEMS.herbalism) Q.depthUse('herbalism', x.id || x); S.bank.rune = 5000; S.bank.potion_haste = 6; S.bank.log_oak = 300; });
    await cat('smithing', 'made'); await view.locator('[data-do="madepick"][data-a="vane"]').click(); await view.locator('[data-do="madelook"][data-a="own_vane_hare"]').click(); assert.equal(await p.evaluate(() => DQ.madeHas('own_vane_hare')), false, 'looking makes nothing'); assert.match(await view.locator('.made-tag').textContent(), /How this would look/); assert.ok(await view.locator('.made-talk img').count(), 'the face of whoever asked');
    const coins = await p.evaluate(() => DQ.S.coins); await view.locator('[data-do="mademake"]').click(); assert.ok(await p.evaluate(() => DQ.madeHas('own_vane_hare'))); assert.ok(await p.evaluate(c => DQ.S.coins > c, coins)); const box = p.locator('.modal, [role="dialog"]').first(); assert.match(await box.textContent(), /Your name’s on the pole/); await shot('thanks');
    await box.getByRole('button', { name: 'Close' }).click(); assert.match(await view.locator('.made-main').textContent(), /on show in Withy Green/); await view.locator('[data-do="madelook"][data-a="own_vane_pig"]').click(); await view.locator('[data-do="mademake"]').click(); await p.evaluate(() => DQ.closeModal()); await view.locator('[data-do="madelook"][data-a="own_vane_hare"]').click(); await view.locator('[data-do="madeshow"]').click(); assert.equal(await p.evaluate(() => DQ.S.made.vane.up), 'own_vane_hare', 'swapped back for nothing');
    /* the town's picture says who made it, and a click comes back */
    await p.evaluate(() => { DQ.S.town = 'willowbrook'; DQ.go('projects'); DQ.ui.render(true); }); const spot = view.locator('.made-spot[data-a="vane"]'); assert.match(await spot.getAttribute('aria-label'), /Hare weathervane, made by Making QA/); await shot('town');
    assert.deepEqual(await p.evaluate(() => { const r = document.querySelector('#view .made-spot').getBoundingClientRect(), out = []; for (const e of document.querySelectorAll('#view .site-spot:not(.made-spot)')) { const q = e.getBoundingClientRect(); if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) out.push(e.getAttribute('aria-label') || e.className); } return out; }), [], 'clear of the other signs'); await spot.click(); assert.ok(await view.locator('.made-main').count());
    /* a dish, a coat and a piece for the cottage */
    await cat('cooking', 'made'); await view.locator('[data-do="mademake"]').click(); await p.evaluate(() => DQ.closeModal()); await view.locator('[data-do="madeuse"]').click(); assert.ok(await view.locator('[data-task-id="cook_pie_boat"]').count(), 'on Cooking’s own list'); assert.equal(await view.locator('[data-task-id="cook_pie_crab"]').count(), 0, 'and not the ones you haven’t made');
    await cat('crafting', 'made'); await view.locator('[data-do="madepick"][data-a="figurehead"]').click(); await view.locator('[data-do="mademake"]').click(); const worn = await p.evaluate(() => { const Q = DQ; Q.closeModal(); const id = Q.S.made.figurehead.up; Q.ui.DO.madeuse(id); return { id, wear: Q.S.look.wear, owned: Q.S.wardrobe.owned.includes(id), view: Q.ui.view }; }); assert.ok(worn.owned, JSON.stringify(worn));

    /* 2. the flask, first with nothing at all to put in it */
    await p.evaluate(() => { DQ.S.bank.potion_haste = 0; }); await cat('brewery', 'flask'); assert.equal(await view.locator('.flask-neck').count(), 3); assert.equal(await view.locator('.flask-neck .lw-dropdown').count(), 0); assert.match(await view.locator('.flask-neck').first().textContent(), /haven’t got a brew/); await p.evaluate(() => { DQ.S.bank.potion_haste = 6; });
    await cat('brewery', 'flask'); assert.equal(await view.locator('.flask-neck').count(), 3); await view.locator('.lw-dropdown[data-dd="flask0"] button').first().click(); await p.locator('.lw-dropdown[data-dd="flask0"] [role="option"][data-value="potion_haste"]').click(); assert.equal(await p.evaluate(() => DQ.S.flask.n[0]), 'potion_haste'); assert.match(await view.locator('.flask-neck').first().textContent(), /6 left/);
    await p.evaluate(() => { DQ.startAct('fish', 'shrimp', { quiet: true }); DQ.ui.render(true); }); assert.match(await view.locator('.flask-neck').first().textContent(), /You’re sipping this brew now/); assert.match(await view.locator('.flask-neck').first().textContent(), /5 left/); await shot('flask'); await p.evaluate(() => DQ.stopAct(true));

    /* 3. casting */
    await p.evaluate(() => { DQ.go('magic'); DQ.ui.render(true); }); assert.equal(await view.locator('.cast-card').count(), 5); await view.locator('.cast-card[data-a="heavy"]').click(); assert.equal(await p.evaluate(() => DQ.spellShape()), 'heavy'); assert.equal(await view.locator('.cast-card.on').getAttribute('data-a'), 'heavy'); await shot('casting');

    /* 4. alchemy, and a potion on the bench */
    await p.locator('[data-do="tab"][data-a="magic"][data-b="Alchemy"]').first().click(); await view.locator('[data-task-id="log_oak"]').first().click(); const ways = view.locator('[data-do="alchto"]'); assert.equal(await ways.count(), 2, 'coins, or the next kind up'); await ways.nth(1).click(); assert.ok(await p.evaluate(() => DQ.S.alchTo && Object.keys(DQ.S.alchTo).length === 1)); await shot('alchemy');
    await p.evaluate(() => { const Q = DQ, r = Q.data.RECIPES.brew_potion_might; for (const k of Object.keys(r.in)) { Q.S.bank[k] = 20; Q.rememberItem(k); } Q.ui.focusTask('brewery', 'brew_potion_might', 'Potions', 'herbalism'); }); await p.waitForTimeout(150); assert.match(await view.locator('[data-do="act"][data-b="brew_potion_might"], .main-action').first().textContent(), /Brew potion of Might/);

    /* 5. every size */
    const fits = async where => { const bad = await p.evaluate(() => { const out = [], v = document.querySelector('#view'); if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways');
      for (const e of v.querySelectorAll('.made-designs button, .made-foot .btn, .made-list button, .flask-neck, .flask-neck button, .cast-card')) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.right > innerWidth + 1) out.push(`"${e.textContent.trim().slice(0, 30)}" is off the side`); if (e.scrollWidth > e.clientWidth + 2) out.push(`"${e.textContent.trim().slice(0, 30)}" is cut`); }
      const go = v.querySelector('.made-foot .btn'); if (go) { const r = go.getBoundingClientRect(); if (r.bottom > innerHeight + 1) out.push('the button is below the window: ' + Math.round(r.bottom)); } return out; }); assert.deepEqual(bad, [], where); };
    for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 800], [1216, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150);
      for (const [pg, id] of [['cooking', 'longtable'], ['smithing', 'hooks'], ['crafting', 'monk']]) { await p.evaluate(id => DQ.ui.openMade(id), id); await p.waitForTimeout(120); await fits(`${id} at ${w}`); await shot(`${id}-${w}`); }
      await cat('brewery', 'flask'); await p.waitForTimeout(100); await fits('flask at ' + w); await shot('flask-' + w); await p.evaluate(() => { DQ.ui.tab.magic = 'Spellbook'; DQ.go('magic'); DQ.ui.render(true); }); await p.waitForTimeout(100); await fits('casting at ' + w); await shot('casting-' + w); }
    assert.deepEqual(errors, []);
    console.log('PASS making skills on screen: made to order from the ask to the town and back, a dish, a coat and a vane kept, the flask filled and sipped, casting, alchemy and potions by clicks, nothing cut at four sizes');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
