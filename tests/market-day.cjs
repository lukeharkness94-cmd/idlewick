/* Market day (owner, 4 Dec 2026; js/market_day.js): one town a day, in the map's order, by the player's calendar date.
   Checks: the rotation (eight days, eight towns, the same date always the same town, nothing saved); a town not
   reached yet has no market day; in the market town shelf prices are 10% lower and sales pay 10% more, and nowhere
   else; a buy price is never under 1 and no item sells for more than it costs there, at Thieving 1 and 99, in every
   town, so buying and selling back never makes a coin; the purchase takes exactly the price shown; forecasts and
   time away use the plain prices; automated browsers get plain prices unless localStorage['idlewick.market'] = '1';
   the shop header's tag, the pointer in another town's shop and the map's row and tooltip.
   Needs the preview server (IDLEWICK_URL, default port 8765). Isolated test hero with granted towns, coins and items. */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Market QA'); await p.locator('#cr-go').click();
    await p.waitForTimeout(600);
    await p.evaluate(() => { const S = DQ.S; DQ.paused = true; Object.assign(S.settings, { muted: true, notify: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal && DQ.closeModal();
      /* the day whose turn is town i: any date works, the rule is the day number mod 8 */
      window.dayFor = id => { const d = new Date(2026, 11, 4); for (let i = 0; i < 8; i++) { if (DQ.marketTurn(d) === id) return d; d.setDate(d.getDate() + 1); } }; });
    /* 1. automated browsers: no market day at all until the flag is set, whatever the date */
    const r1 = await p.evaluate(() => { DQ.marketDate = dayFor('willowbrook'); const off = DQ.marketTown(); localStorage.setItem('idlewick.market', '1'); return { off, on: DQ.marketTown(), here: DQ.marketHere() }; });
    assert.deepEqual(r1, { off: null, on: 'willowbrook', here: true });
    /* 2. rotation: eight days in a row are the eight towns in the map's order; a date always gives the same town; the
       real clock is used when nothing overrides it; nothing is written to the save */
    const r2 = await p.evaluate(() => { const D = DQ.data, snap = JSON.stringify(DQ.S), d = dayFor('willowbrook'), seq = []; for (let i = 0; i < 16; i++) { seq.push(DQ.marketTurn(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 13, 30))); }
      const sameDay = DQ.marketTurn(new Date(2027, 0, 9, 0, 0, 1)) === DQ.marketTurn(new Date(2027, 0, 9, 23, 59, 59)); const keep = DQ.marketDate; DQ.marketDate = null; const real = DQ.marketTurn() === DQ.marketTurn(new Date()); DQ.marketDate = keep;
      DQ.marketTown(); DQ.buyPrice('bread'); DQ.sellPrice('bread'); return { seq, towns: D.TOWNS.map(t => t.id), sameDay, real, saved: JSON.stringify(DQ.S) === snap }; });
    assert.deepEqual(r2.seq, [...r2.towns, ...r2.towns]); assert.equal(r2.sameDay, true); assert.equal(r2.real, true); assert.equal(r2.saved, true);
    /* 3. a town the hero has not reached has no market day; once reached it has, and only while standing in it */
    const r3 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, id = D.SHOPS.willowbrook.find(k => D.ITEMS[k].buy >= 20 && D.ITEMS[k].type !== 'tool'); DQ.marketDate = dayFor('saltmere'); const locked = DQ.marketTown(), plain = [DQ.buyPrice(id), DQ.sellPrice(id)];
      S.towns.mossbarrow = { visited: true, boss: false }; S.towns.saltmere = { visited: true, boss: false }; const away = { town: DQ.marketTown(), here: DQ.marketHere(), p: [DQ.buyPrice(id), DQ.sellPrice(id)] };
      DQ.marketDate = dayFor('willowbrook'); const here = [DQ.buyPrice(id), DQ.sellPrice(id)]; return { id, locked, plain, away, here, base: [D.ITEMS[id].buy, D.ITEMS[id].val] }; });
    assert.equal(r3.locked, null); assert.deepEqual(r3.away, { town: 'saltmere', here: false, p: r3.plain });
    assert.equal(r3.here[0], Math.max(1, Math.round(r3.plain[0] * .9)), JSON.stringify(r3)); assert.ok(r3.here[1] >= r3.plain[1] && r3.here[1] <= Math.round(r3.plain[1] * 1.1) && r3.here[1] <= r3.here[0], JSON.stringify(r3));
    /* 4. every item, in every town on its day, at Thieving 1 and 99: the buy price is at least 1 and at most the plain
       one, the sale price is at least the plain one and at most +10%, and nothing sells for more than it costs, so a
       round trip never makes a coin (bought and sold through the real functions for every shelf item) */
    const r4 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, bad = [], x0 = S.xp.thieving, u0 = S.unlocked.thieving, town0 = S.town; let n = 0, trips = 0, cheaper = 0, dearer = 0;
      for (const t of D.TOWNS) S.towns[t.id] = S.towns[t.id] || { visited: true, boss: false };
      for (const L of [1, 99]) { S.unlocked.thieving = true; S.xp.thieving = D.XPF[L]; DQ.fxDirty && DQ.fxDirty();
        for (const t of D.TOWNS) { S.town = t.id; DQ.marketDate = dayFor(t.id === 'willowbrook' ? 'hollow' : 'willowbrook'); const plain = Object.fromEntries(Object.keys(D.ITEMS).map(id => [id, [DQ.buyPrice(id), DQ.sellPrice(id)]]));
          DQ.marketDate = dayFor(t.id); if (!DQ.marketHere()) bad.push('no market in ' + t.id);
          for (const id of Object.keys(D.ITEMS)) { const it = D.ITEMS[id], [b0, s0] = plain[id], b1 = DQ.buyPrice(id), s1 = DQ.sellPrice(id); n++;
            if (it.buy > 0 && !(b1 >= 1 && b1 <= b0)) bad.push(`buy ${id} ${b0}->${b1}`); if (!(s1 >= s0 && s1 >= 0 && s1 <= Math.round(s0 * 1.1))) bad.push(`sell ${id} ${s0}->${s1}`);
            if (it.buy > 0 && s1 > b1 && s0 <= b0) bad.push(`loop ${id} buy ${b1} sell ${s1}`); if (it.buy > 0 && s0 > b0 && (b1 !== b0 || s1 !== s0)) bad.push(`left alone ${id}`); if (b1 < b0) cheaper++; if (s1 > s0) dearer++; }
          for (const id of D.SHOPS[t.id] || []) { const it = D.ITEMS[id]; if (!it || !(it.buy > 0) || it.type === 'tool' || DQ.lockedSkillFor(id) || DQ.shopBuyLock(id) || !DQ.sellable(id) || Object.keys(DQ.shopMaterialCost ? DQ.shopMaterialCost(id) : {}).length) continue;
            S.coins = 1e7; const h0 = DQ.have(id); if (DQ.buy(id, 1) !== true) continue; const paid = 1e7 - S.coins; if (paid !== DQ.buyPrice(id)) bad.push(`paid ${id} ${paid}`); DQ.sell(id, 1); trips++; if (S.coins > 1e7 || DQ.have(id) !== h0) bad.push(`profit ${id} ${S.coins - 1e7}`); } } }
      S.xp.thieving = x0; S.unlocked.thieving = u0; S.town = town0; DQ.fxDirty && DQ.fxDirty(); return { bad: bad.slice(0, 12), n, trips, cheaper, dearer }; });
    assert.deepEqual(r4.bad, [], JSON.stringify(r4)); assert.ok(r4.n > 4000 && r4.trips > 100 && r4.cheaper > 500 && r4.dearer > 500, JSON.stringify(r4));
    /* 5. forecasts and time away use the plain prices */
    const r5 = await p.evaluate(() => { const S = DQ.S, id = 'bread'; S.town = 'willowbrook'; DQ.marketDate = dayFor('willowbrook'); const on = [DQ.buyPrice(id), DQ.sellPrice(id)]; DQ.forecasting = true; const fc = [DQ.buyPrice(id), DQ.sellPrice(id), DQ.marketTown()]; DQ.forecasting = false;
      const s0 = DQ.sim.on; DQ.sim.on = true; const away = [DQ.buyPrice(id), DQ.sellPrice(id), DQ.marketTown()]; DQ.sim.on = s0; DQ.marketDate = dayFor('hollow'); const plain = [DQ.buyPrice(id), DQ.sellPrice(id), null]; DQ.marketDate = dayFor('willowbrook'); return { on, fc, away, plain }; });
    assert.deepEqual(r5.fc, r5.plain); assert.deepEqual(r5.away, r5.plain); assert.ok(r5.on[0] < r5.plain[0] || r5.plain[0] <= 5, JSON.stringify(r5));
    /* 6. the page: the tag in the market town's shop header, every price on the page the discounted one, the click
       paying exactly that; another town's shop points to the market town; the map's row and tooltip say so */
    const r6 = await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.coins = 5000; S.town = 'willowbrook'; DQ.marketDate = dayFor('willowbrook'); DQ.ui.shopTab = 'buy'; DQ.ui.shopCategory = 'supplies'; DQ.go('shop'); DQ.ui.render(false);
      const v = document.querySelector('#view'), tag = v.querySelector('.shop-upgrade-header .market-tag'), out = { tag: tag && tag.textContent.trim(), tip: tag && tag.dataset.tip, else0: !!v.querySelector('.market-tag.else') };
      const btn = [...v.querySelectorAll('.inline-buy button[data-do="buy"][data-b="1"]:not([disabled])')][0], id = btn.dataset.a, shown = +btn.querySelector('[data-coins]').dataset.coins; out.shown = shown === DQ.buyPrice(id); out.less = shown < D.ITEMS[id].buy || D.ITEMS[id].buy <= 5;
      const c0 = S.coins, h0 = DQ.have(id); btn.click(); out.paid = c0 - S.coins === shown && DQ.have(id) === h0 + 1;
      S.town = 'mossbarrow'; DQ.go('shop'); DQ.ui.render(false); const e = document.querySelector('#view .shop-upgrade-header .market-tag.else'); out.elsewhere = e && e.textContent.trim(); out.plainThere = DQ.buyPrice(id) >= shown;
      DQ.ui.mapSel = 'willowbrook'; DQ.go('map'); DQ.ui.render(false); const row = document.querySelector('#view .region-row[data-a="willowbrook"]'); out.row = row && row.querySelector('small').textContent; out.rowTip = row && row.dataset.tip; out.marker = !!document.querySelector('#view .mt[data-a="willowbrook"][data-tip]'); out.rw = !!document.querySelector('#view .market-rw');
      out.others = document.querySelectorAll('#view .region-row[data-market]').length; DQ.marketDate = dayFor('hollow'); DQ.ui.render(false); out.gone = !document.querySelector('#view [data-a="willowbrook"][data-market], #view .market-rw') && document.querySelectorAll('#view .region-row[data-market]').length === 1; return out; });
    const line = 'text:Market day in Willowbrook: shop prices 10% off, sales pay 10% more';
    assert.deepEqual(r6, { tag: 'Market day', tip: line, else0: false, shown: true, less: true, paid: true, elsewhere: 'Market day in Willowbrook', plainThere: true, row: 'Market day · Open road', rowTip: line, marker: true, rw: true, others: 1, gone: true });
    assert.deepEqual(errors, []);
    console.log(`PASS market day: eight towns in order by the calendar date, nothing saved, none for a town not reached, 10% off and 10% more only in the market town, ${r4.n} item prices checked at Thieving 1 and 99 (buy >= 1, sale never above the shelf price), ${r4.trips} buy-and-sell-back trips made no coin, plain prices in forecasts and time away, off in automated browsers without the flag, shop tag, pointer from other shops, map row and tooltip.`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
