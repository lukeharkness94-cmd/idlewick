/* Town houses (owner, 13 Dec 2026; js/houses.js): one house for sale in each town, bought with coins and materials,
   spent and saved together or not at all, only in a town you have reached; rent comes into the strongbox every hour
   of game time (time away too), at most 24 hours; Collect pays it and starts the count again. The town scene shows the
   plot for sale and then the owned house, its hotspot opens the house's card, the card shows the interior; the plot
   touches no restoration site, street, landmark or bell. Old saves load; forecasts change nothing.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/houses.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, HOUR = 3600000, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      out.eight = D.TOWNS.every(t => D.HOUSES[t.id] && D.HOUSES[t.id].rent > 0) && Object.keys(D.HOUSES).length === D.TOWNS.length;
      /* later towns cost more and pay more; each pays back its coins in 20 to 40 hours of rent */
      const hs = D.TOWNS.map(t => D.HOUSES[t.id]); out.climbs = hs.every((h, i) => !i || (h.cost.coins > hs[i - 1].cost.coins && h.rent > hs[i - 1].rent));
      out.payback = hs.every(h => h.cost.coins / h.rent >= 20 && h.cost.coins / h.rent <= 40);
      out.matsReal = hs.every(h => Object.keys(h.cost).filter(k => k !== 'coins').length >= 2 && Object.keys(h.cost).every(k => k === 'coins' || D.ITEMS[k]));
      /* only a town you have reached */
      out.unreached = DQ.houseWhy('saltmere'); S.coins = 0;
      out.short = DQ.houseWhy('willowbrook');
      S.coins = 20000; DQ.give('log_normal', 50); DQ.give('bar_bronze', 12);
      /* a failed save spends nothing */
      const save0 = DQ.save; DQ.save = () => false; out.failBuy = DQ.houseBuy('willowbrook'); DQ.save = save0;
      out.afterFail = [DQ.S.coins, DQ.have('log_normal'), DQ.have('bar_bronze'), DQ.houseOwned('willowbrook')];
      /* a forecast spends nothing */
      DQ.forecasting = true; out.inForecast = DQ.houseBuy('willowbrook'); DQ.forecasting = false;
      const url0 = DQ.sceneUrl('willowbrook');
      out.bought = DQ.houseBuy('willowbrook'); const S2 = DQ.S;
      out.spent = [S2.coins, DQ.have('log_normal'), DQ.have('bar_bronze')]; out.again = DQ.houseBuy('willowbrook'); out.spentOnce = S2.coins;
      out.sceneChanged = DQ.sceneUrl('willowbrook') !== url0;
      /* rent by game time, whole hours, at most 24 */
      out.zero = DQ.houseBox('willowbrook'); S2.gameTime += 2.5 * HOUR; out.twoAndHalf = DQ.houseBox('willowbrook');
      out.collected = DQ.houseCollect('willowbrook'); out.coinsAfter = S2.coins; out.leftAfter = DQ.houseBox('willowbrook');
      S2.gameTime += .5 * HOUR; out.halfCarried = DQ.houseBox('willowbrook');
      S2.gameTime += 40 * HOUR; out.capped = DQ.houseBox('willowbrook'); out.full = DQ.houseFull('willowbrook');
      out.dot = DQ.actionTargets('houses').length; out.townDot = DQ.nowCount(['projects', 'shop', 'house', 'houses', 'hirelings', 'map']) >= 1;
      DQ.forecasting = true; out.collectInForecast = DQ.houseCollect('willowbrook'); DQ.forecasting = false;
      const c0 = S2.coins; out.collectFull = DQ.houseCollect('willowbrook'); out.paidFull = S2.coins - c0; out.afterFull = DQ.houseBox('willowbrook'); out.dotGone = DQ.actionTargets('houses').length;
      /* time away: the offline catch-up advances game time, and the rent comes with it */
      DQ.stopAct && DQ.stopAct(); const before = DQ.houseBox('willowbrook'); DQ.simulate(3 * HOUR); out.awayRent = DQ.houseBox('willowbrook') - before;
      out.welcome = DQ.ui.welcomeBody ? /wb-rent/.test(DQ.ui.welcomeBody({ coins: 0, xp: {}, items: {}, levels: [], notes: [], kills: 0, eaten: 0, stops: [], restocked: [] }, 3 * HOUR)) : 'none';
      /* old saves: none at all, unknown towns, bad entries and a tick from the future */
      const st = JSON.parse(JSON.stringify(S2)); delete st.houses; for (const f of DQ.saveChecks) f(st); out.noHouses = JSON.stringify(st.houses);
      const st2 = JSON.parse(JSON.stringify(S2)); st2.houses = { willowbrook: { at: 5, last: st2.gameTime + 9e9 }, atlantis: { at: 1, last: 0 }, saltmere: 'x' }; for (const f of DQ.saveChecks) f(st2);
      out.cleaned = Object.keys(st2.houses).join(','); out.clamped = st2.houses.willowbrook.last === st2.gameTime;
      /* nothing overlaps in any town: sites, the town's clear ground (streets, lanes, the square, stairs), the bell post, the landmark */
      const A = DQ.pixelArt, hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3], clash = [];
      for (const T of D.TOWNS) { DQ.sceneUrl(T.id); const m = A.sceneMeta[T.id], h = A.housePlot(T.id), box = [h.x, h.y, h.w, h.h];
        for (const s of A.siteLayout(T.id)) if (hit(box, [s.X - 2, s.Y - 2, 36, 36])) clash.push(T.id + ':' + s.id);
        /* the town's clear ground (streets, lanes, the square, stairs, the quay: A.townClear) and its bell post */
        A.townClear(T.id).forEach((r, i) => { if (hit(box, r)) clash.push(T.id + ':clear' + i + '[' + r + ']'); });
        const B = A.townBell(T.id); if (hit(box, [B.x, B.y, B.w, B.h])) clash.push(T.id + ':bell');
        if (m.landmark && hit(box, [m.landmark.x, m.landmark.y, m.landmark.w, m.landmark.h])) clash.push(T.id + ':landmark');
        if (!m.house) clash.push(T.id + ':not drawn'); }
      out.clash = clash.join(' ');
      out.metaOwned = A.sceneMeta.willowbrook.house.owned; S2.towns.saltmere = S2.towns.saltmere || true; DQ.sceneUrl('saltmere'); out.metaSale = A.sceneMeta.saltmere.house.owned;
      return out; });
    for (const k of ['eight', 'climbs', 'payback', 'matsReal', 'bought', 'sceneChanged', 'full', 'townDot', 'clamped', 'metaOwned']) assert.ok(r[k], k);
    assert.match(r.unreached, /Reach Saltmere/); assert.ok(r.short, 'a short purse refuses');
    assert.equal(r.failBuy, false); assert.deepEqual(r.afterFail, [20000, 50, 12, false], 'a failed save spends nothing');
    assert.equal(r.inForecast, false);
    assert.deepEqual(r.spent, [14000, 10, 2], 'coins and materials spent once'); assert.equal(r.again, false); assert.equal(r.spentOnce, 14000);
    assert.equal(r.zero, 0); assert.equal(r.twoAndHalf, 400); assert.equal(r.collected, 400); assert.equal(r.coinsAfter, 14400); assert.equal(r.leftAfter, 0);
    assert.equal(r.halfCarried, 200, 'the part hour carries on after a collection');
    assert.equal(r.capped, 24 * 200); assert.equal(r.dot, 1); assert.equal(r.collectInForecast, 0);
    assert.equal(r.collectFull, 4800); assert.equal(r.paidFull, 4800); assert.equal(r.afterFull, 0); assert.equal(r.dotGone, 0);
    assert.equal(r.awayRent, 600, 'three hours away bring three hours of rent'); assert.equal(r.welcome, true);
    assert.equal(r.noHouses, '{}'); assert.equal(r.cleaned, 'willowbrook'); assert.equal(r.clash, ''); assert.equal(r.metaSale, false);

    /* upgrades: three in order, each 1, 1.2 and 1.5 times the price, half the rent again and 8 hours more strongbox;
       the waiting rent is paid at the old rate first; a failed save or a forecast spends nothing; the room changes */
    const u = await p.evaluate(() => { const S = DQ.S, D = DQ.data, HOUR = 3600000, out = {}, A = DQ.pixelArt;
      out.costs = [0, 1, 2].map(i => DQ.houseUpCost('willowbrook', i).coins); out.lvl0 = DQ.houseUp('willowbrook'); out.room0 = A.houseRoomUrl('willowbrook', 1);
      S.coins = 0; out.short = DQ.houseUpWhy('willowbrook'); out.notOwned = DQ.houseUpWhy('mossbarrow');
      S.coins = 100000; DQ.give('log_normal', 200); DQ.give('bar_bronze', 60); S.gameTime += 3 * HOUR; DQ.houseCollect('willowbrook'); S.gameTime += 2 * HOUR;
      const save0 = DQ.save; DQ.save = () => false; out.fail = DQ.houseUpgrade('willowbrook'); DQ.save = save0; out.afterFail = [DQ.houseUp('willowbrook'), DQ.S.coins, DQ.houseBox('willowbrook')];
      DQ.forecasting = true; out.inForecast = DQ.houseUpgrade('willowbrook'); DQ.forecasting = false;
      const c0 = DQ.S.coins; out.up1 = DQ.houseUpgrade('willowbrook'); out.paid1 = c0 - DQ.S.coins; out.box1 = DQ.houseBox('willowbrook');
      out.rent1 = DQ.houseRent('willowbrook'); out.cap1 = DQ.houseCap('willowbrook'); out.room1 = A.houseRoomUrl('willowbrook', 1);
      DQ.houseUpgrade('willowbrook'); DQ.houseUpgrade('willowbrook'); out.lvl3 = DQ.houseUp('willowbrook'); out.rent3 = DQ.houseRent('willowbrook'); out.more = DQ.houseUpgrade('willowbrook');
      DQ.S.gameTime += 60 * HOUR; out.capped3 = DQ.houseBox('willowbrook');
      const st = JSON.parse(JSON.stringify(DQ.S)); st.houses.willowbrook.up = 9; for (const f of DQ.saveChecks) f(st); out.clampUp = st.houses.willowbrook.up;
      out.payback = D.TOWNS.every(t => { const h = D.HOUSES[t.id], add = h.rent * D.HOUSE_UPS.rent; return [0, 1, 2].every(i => { const n = DQ.houseUpCost(t.id, i).coins / add; return n >= 50 && n <= 100; }); });
      out.names = D.TOWNS.every(t => (D.HOUSE_UPS.names[t.id] || []).length === 3);
      return out; });
    assert.deepEqual(u.costs, [6000, 7200, 9000]); assert.equal(u.lvl0, 0); assert.ok(u.short); assert.match(u.notOwned, /Buy the house/);
    assert.equal(u.fail, false); assert.equal(u.afterFail[0], 0, 'a failed save upgrades nothing'); assert.equal(u.afterFail[2], 400, 'and leaves the rent waiting');
    assert.equal(u.inForecast, false); assert.equal(u.up1, true); assert.equal(u.paid1, 6000 - 400, 'the waiting rent is paid first'); assert.equal(u.box1, 0);
    assert.equal(u.rent1, 300); assert.equal(u.cap1, 32); assert.notEqual(u.room1, u.room0, 'the room shows the upgrade');
    assert.equal(u.lvl3, 3); assert.equal(u.rent3, 500); assert.equal(u.more, false); assert.equal(u.capped3, 48 * 500); assert.equal(u.clampUp, 3);
    assert.ok(u.payback, 'each upgrade pays back in 50 to 100 hours'); assert.ok(u.names, 'each town names its three upgrades');

    /* the page: the Village's hotspot opens the house's card, which shows its interior, hero and strongbox */
    const ui = await p.evaluate(async () => { const S = DQ.S, out = {}; S.town = 'willowbrook'; DQ.go('projects'); DQ.ui.render(true);
      const spot = document.querySelector('#view .village-scene .house-spot'); out.spot = !!spot && spot.tagName === 'BUTTON' && /timber cottage/i.test(spot.getAttribute('aria-label') || '');
      /* it overlaps no other hotspot on the scene */
      const rb = spot.getBoundingClientRect(), others = [...document.querySelectorAll('#view .village-scene .site-spot:not(.house-spot), #view .village-scene .lw-poke, #view .village-scene [data-do]:not(.house-spot)')].map(e => e.getBoundingClientRect()).filter(b => b.width);
      out.overlaps = others.filter(b => b.left < rb.right - 1 && rb.left < b.right - 1 && b.top < rb.bottom - 1 && rb.top < b.bottom - 1).length;
      spot.click(); await new Promise(res => setTimeout(res, 300));
      out.view = DQ.ui.view; const card = document.querySelector('#view .house-card'); out.card = !!card;
      const bg = card && card.querySelector('.house-scene .hs-bg'); out.interior = !!bg && !!bg.getAttribute('src');
      out.hero = !!card.querySelector('.house-scene .hs-hero'); out.box = !!card.querySelector('.house-scene .hs-box');
      out.collect = !!card.querySelector('[data-do="houserent"]'); out.rows = document.querySelectorAll('#view .houses-row').length;
      const sz = bg.getBoundingClientRect(), k = sz.width / 144; out.whole = Math.abs(k - Math.round(k)) < .02 && Math.abs(sz.height / 48 - k) < .02;
      /* upgrades have had a tab of their own since houses got a purpose (24 Dec 2026) */
      const upsTab = card.querySelector('.house-tabs [data-b="ups"]'); out.tabs = [...card.querySelectorAll('.house-tabs .tab')].map(b => b.textContent).join(); if (upsTab) { upsTab.click(); await new Promise(res => setTimeout(res, 200)); } out.ups = !!document.querySelector('#view .house-card .house-ups');
      /* a town not bought yet: price, needs and Buy */
      document.querySelector('#view .houses-row[data-a="mossbarrow"]').click(); await new Promise(res => setTimeout(res, 200));
      out.saleCard = !!document.querySelector('#view .house-card [data-do="housebuy"]') && !!document.querySelector('#view .house-card .build-needs, #view .house-card .need');
      out.noBoxForSale = !document.querySelector('#view .house-card .hs-box');
      return out; });
    for (const k of ['spot', 'card', 'interior', 'hero', 'box', 'collect', 'ups', 'whole', 'saleCard', 'noBoxForSale']) assert.ok(ui[k], k);
    assert.equal(ui.view, 'houses'); assert.equal(ui.tabs, 'Purpose,Decor,Upgrades'); assert.equal(ui.rows, 8); assert.equal(ui.overlaps, 0, 'the house hotspot overlaps no other hotspot');
    assert.deepEqual(errors, []);
    console.log('PASS houses: bought once and atomically in reached towns, rent by game time capped at 24 h, collected, away rent, three upgrades, old saves, scene and card');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
