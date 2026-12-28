/* What First Steps leaves you with (owner, 4 Dec 2026; js/first_steps_gifts.js):
   1  the choice shows both routes' rewards in full
   2  Mabel's route keeps her apron (Cooking XP +5%) and teaches her fish stew; Peg's keeps her hand axe
      (Woodcutting 5% faster); neither is a pack item
   3  from Mossbarrow the other is on Mossbarrow's Rare wares shelf for 2,500 coins, bought atomically; short of coins
      nothing happens, and it stays there until it is bought (owner, 28 Dec 2026: no decisions waiting)
   4  an older hero who finished First Steps gets their route's gift on load; nothing is granted in a forecast
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/first-steps-gifts.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.save = () => true;
      DQ.ui.DO.openingchoice(); await new Promise(r => setTimeout(r, 200)); out.shown = [...document.querySelectorAll('.muse-choice .fork-gift')].map(e => e.textContent);
      out.x0 = DQ.extraXp('cooking'); out.s0 = DQ.extraSpeed('woodcutting');
      DQ.ui.DO.openingpick('kitchen'); for (let i = 0; i < 12; i++) DQ.closeModal();
      DQ.give('shrimp', 5); S.q.first_steps.p = D.QM.first_steps.obj.map(o => o.n); S.q.first_steps.s = 'ready';
      DQ.forecasting = true; DQ.forkGrant('axe'); DQ.forecasting = false; out.forecast = DQ.forkHas('axe');
      DQ.claimQuest('first_steps'); out.done = S.q.first_steps.s; out.apron = DQ.forkHas('apron'); out.axe = DQ.forkHas('axe'); out.items = !!(D.ITEMS.apron || D.ITEMS.mabels_apron);
      out.x1 = Math.round((DQ.extraXp('cooking') - out.x0) * 100) / 100; out.stew = !!(S.recipes && S.recipes.known && S.recipes.known.mabels_stew); out.stewOut = D.SECRET_RECIPES.find(x => x.id === 'mabels_stew').output;
      DQ.forkOffer(); out.early = DQ.keptOffers('mossbarrow').length;
      S.towns.mossbarrow = true; DQ.forkOffer(); DQ.forkOffer(); out.rows = DQ.keptOffers('mossbarrow').length;
      S.coins = 100; out.poor = [DQ.keptBuy('forkgift'), S.coins, DQ.forkHas('axe')];
      S.coins = 3000; out.buy = [!!DQ.keptBuy('forkgift'), S.coins, DQ.forkHas('axe'), DQ.keptOffers('mossbarrow').length];
      out.s1 = Math.round((DQ.extraSpeed('woodcutting') - out.s0) * 100) / 100; DQ.forkOffer(); out.again = DQ.keptOffers('mossbarrow').length;
      /* an older save: First Steps done by the timber route, nothing kept yet */
      const old = JSON.parse(JSON.stringify(S)); delete old.fork; old.q.first_steps.openingRoute = 'timber'; old.choices.openingPriority = 'timber'; for (const c of DQ.saveChecks) c(old); out.old = [!!old.fork.axe, !!old.fork.apron];
      /* it waits on the shelf until it is bought, once however often it is offered */
      delete S.fork.axe; DQ.forkOffer(); DQ.forkOffer(); out.gone = DQ.keptOffers('mossbarrow').length;
      S.town = 'mossbarrow'; S.coins = 9000; DQ.ui.shopTab = 'rare'; DQ.go('shop'); DQ.ui.render(false); await new Promise(r => setTimeout(r, 200));
      return out; });
    assert.equal(r.shown.length, 2); assert.match(r.shown[0], /Mabel’s apron \(Cooking XP \+5%\) and Mabel’s fish stew recipe/); assert.match(r.shown[1], /Peg’s hand axe \(Woodcutting 5% faster\)/);
    assert.equal(r.forecast, false); assert.equal(r.done, 'done'); assert.equal(r.apron, true); assert.equal(r.axe, false); assert.equal(r.items, false);
    assert.equal(r.x1, .05); assert.equal(r.stew, true); assert.equal(r.stewOut, 'market_stew');
    assert.equal(r.early, 0, 'not before Mossbarrow'); assert.equal(r.rows, 1); assert.deepEqual(r.poor, [false, 100, false]); assert.deepEqual(r.buy, [true, 500, true, 0]);
    assert.equal(r.s1, .05); assert.equal(r.again, 0); assert.deepEqual(r.old, [true, false]); assert.equal(r.gone, 1);
    /* bought from the shelf by clicking, and gone from it afterwards */
    const card = p.locator('#view .illustrated-card', { hasText: 'Peg’s hand axe' }); assert.equal(await card.count(), 1, 'on the Rare wares shelf'); assert.match(await card.innerText(), /2,500/); await card.click(); await p.waitForTimeout(150);
    assert.match(await p.locator('#view').innerText(), /Woodcutting 5% faster/); assert.match(await p.locator('#view').innerText(), /Elder Peg left this here for you/);
    await p.locator('#view button[data-do="rarebuy"]').first().click(); await p.waitForTimeout(700);
    assert.deepEqual(await p.evaluate(() => [DQ.S.coins, DQ.forkHas('axe'), document.querySelector('#view').innerText.includes('hand axe')]), [6500, true, false]);
    assert.deepEqual(errors, []);
    console.log('first-steps-gifts: both rewards shown; apron and stew, or hand axe; the other for 2,500 from Mossbarrow, now or later off the shelf; ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
