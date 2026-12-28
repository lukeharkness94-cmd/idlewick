/* Decorating split in two (owner, 4 Dec 2026; js/data2.js D.ROOMS, js/decor.js).
   Fittings: the cottage's tiered pieces, each a stat bonus; coins total 41,100 / 140,000 / 650,000 by tier (831,100 in
   all), and no tier-3 fitting asks for mithril or ember cores.
   Decor: 42 pieces at 250 to 5,000 coins and nine you make, four of them from what a town's event brings, six spots in each of the seven rooms, every drawing different; bought once
   (spend and save together or not at all), then placed, moved, swapped and taken down for nothing; it changes no stat;
   a bad save is cleaned (unknown ids dropped, a piece in at most one spot); nothing happens in a forecast.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/decor.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, A = DQ.pixelArt, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const k of Object.keys(S.xp)) { S.xp[k] = Math.max(S.xp[k], 30000); S.unlocked[k] = true; } /* fixture: Hero level past the cottage's 14 */
      /* fittings */
      const fits = D.ROOMS.flatMap(x => x.furn); out.fittings = fits.length;
      out.totals = [0, 1, 2].map(t => fits.reduce((a, f) => a + f.costs[t].coins, 0));
      out.tier3Bad = fits.filter(f => Object.keys(f.costs[2]).some(k => /mithril|ember_core/.test(k))).map(f => f.id);
      out.realMats = fits.every(f => f.costs.every(c => Object.keys(c).every(k => k === 'coins' || D.ITEMS[k])));
      /* the catalogue */
      /* the 34 keepsakes suppers bring (24 Dec 2026, tests/suppers.cjs) are nobody's to sell: counted apart, but drawn like the rest */
      const ALL = D.DECOR_LIST, L = ALL.filter(d => !d.keep); out.pieces = L.length; out.keeps = ALL.length - L.length; out.rooms = D.ROOMS.length; out.slots = D.DECOR_SLOTS.length;
      out.perRoom = D.ROOMS.map(x => L.filter(d => d.room === x.id && !d.made).length);
      out.prices = [Math.min(...L.filter(d => !d.made).map(d => d.price)), Math.max(...L.map(d => d.price))]; out.made = L.filter(d => d.made).length;
      out.words = L.every(d => d.name && d.line && d.line.length > 8) && new Set(L.map(d => d.name)).size === L.length && new Set(L.map(d => d.id)).size === L.length;
      out.notItems = L.every(d => !D.ITEMS[d.id]);
      const urls = ALL.map(d => A.decorUrl(d.id)); out.drawn = urls.every(u => /^data:image\/png/.test(u)); out.distinct = new Set(urls).size;
      out.notFittings = new Set([...urls, ...fits.map(f => A.furnUrl(f.id, f.ic))]).size === urls.length + fits.length;
      out.roomPics = new Set(D.ROOMS.map(x => A.decorRoomUrl(x.id))).size;
      /* no spot covers another spot or a fitting, and all lie inside the picture (in picture pixels, so at every scale) */
      const B = D.DECOR_ROOM.box, boxes = [...D.DECOR_SLOTS, ...D.DECOR_FIT], hit = (a, b) => a.x < b.x + B && b.x < a.x + B && a.y < b.y + B && b.y < a.y + B;
      out.overlaps = 0; boxes.forEach((a, i) => boxes.forEach((b, j) => { if (i < j && hit(a, b)) out.overlaps++; }));
      out.inside = boxes.every(b => b.x >= 0 && b.y >= 0 && b.x + B <= D.DECOR_ROOM.w && b.y + B <= D.DECOR_ROOM.h);
      /* buying */
      const snap = () => JSON.stringify([DQ.pstats(), DQ.fx(), S.xp, S.inv, S.bank, S.house, S.unlocked]);
      S.coins = 0; out.noHouse = DQ.decorBuyWhy('fern_pot'); S.house.owned = true; S.house.rooms = { parlour: true, kitchen: true }; S.house.furn = { fireplace: 1 }; DQ.fxDirty();
      const stats0 = snap();
      S.coins = 100; out.shortWhy = DQ.decorBuyWhy('fern_pot'); out.shortBuy = DQ.decorBuy('fern_pot'); out.shortCoins = S.coins; out.shortOwned = DQ.decorOwned('fern_pot');
      S.coins = 5000; DQ.forecasting = true; out.forecastBuy = DQ.decorBuy('fern_pot'); DQ.forecasting = false; out.forecastCoins = S.coins;
      const save0 = DQ.save; DQ.save = () => false; out.failBuy = DQ.decorBuy('fern_pot'); out.failCoins = DQ.S.coins; out.failOwned = DQ.decorOwned('fern_pot'); DQ.save = save0;
      out.buy = DQ.decorBuy('fern_pot'); out.coins = DQ.S.coins; out.owned = DQ.decorOwned('fern_pot'); out.again = DQ.decorBuy('fern_pot'); out.coinsAgain = DQ.S.coins;
      DQ.S.coins = 20000; for (const id of ['mantel_clock', 'teapot', 'cat_bed']) DQ.decorBuy(id); const paid = DQ.S.coins;
      /* placing, moving, swapping, taking down */
      const owned = () => Object.keys(DQ.S.decor.owned).sort().join(), placed = () => Object.values(DQ.S.decor.rooms).flat().filter(Boolean).sort().join(), own0 = owned();
      out.unbuilt = DQ.decorPlaceWhy('bedroom', 0, 'fern_pot'); out.unowned = DQ.decorPlaceWhy('parlour', 0, 'globe'); out.badSpot = DQ.decorPlaceWhy('parlour', 6, 'fern_pot');
      out.place = DQ.decorPlace('parlour', 0, 'fern_pot') && DQ.decorPlace('parlour', 1, 'mantel_clock') && DQ.decorPlace('kitchen', 5, 'teapot'); out.afterPlace = placed();
      out.move = DQ.decorPlace('parlour', 4, 'fern_pot'); out.afterMove = JSON.stringify(DQ.decorRoom('parlour'));
      out.swap = DQ.decorPlace('parlour', 1, 'teapot'); out.afterSwap = JSON.stringify([DQ.decorRoom('parlour'), DQ.decorRoom('kitchen')]); out.swapPlaced = placed();
      DQ.save = () => false; out.failPlace = DQ.decorPlace('parlour', 2, 'cat_bed'); out.failRoom = JSON.stringify(DQ.decorRoom('parlour')); DQ.save = save0;
      out.remove = DQ.decorPlace('parlour', 4, null); out.afterRemove = placed(); out.where = JSON.stringify([DQ.decorWhere('fern_pot'), DQ.decorWhere('teapot')]);
      out.ownedKept = owned() === own0; out.free = DQ.S.coins === paid;
      DQ.forecasting = true; out.forecastPlace = DQ.decorPlace('parlour', 3, 'cat_bed'); DQ.forecasting = false;
      DQ.fxDirty(); out.sameStats = snap() === stats0;
      /* the save check */
      const st = JSON.parse(JSON.stringify(DQ.S)); st.decor = { owned: { fern_pot: true, teapot: 1, nonsense: true, globe: false }, rooms: { parlour: ['fern_pot', 'nonsense', 'globe', 'fern_pot', null, 'teapot', 'teapot'], kitchen: ['teapot', 'fern_pot'], nowhere: ['fern_pot'], bedroom: 'x' } };
      for (const f of DQ.saveChecks) f(st); out.cleaned = JSON.stringify(st.decor);
      const st2 = JSON.parse(JSON.stringify(DQ.S)); st2.decor = 'rubbish'; for (const f of DQ.saveChecks) f(st2); out.cleaned2 = JSON.stringify(st2.decor);
      const st3 = JSON.parse(JSON.stringify(DQ.S)); delete st3.decor; out.oldSave = !!DQ.validateSave && (() => { try { const v = DQ.validateSave(st3); return JSON.stringify(v.decor) + '|' + JSON.stringify(v.house.furn); } catch (e) { return 'threw ' + e.message; } })();
      /* the page */
      DQ.ui.tab.houseRoom = 'parlour'; DQ.ui.tab.houseView = 'fittings'; DQ.go('house'); DQ.ui.render(true); for (let i = 0; i < 6; i++) DQ.closeModal();
      out.tabs = [...document.querySelectorAll('#view .house-tabs .tab')].map(b => b.textContent).join('|'); out.noSelect = !document.querySelector('#view select, #view details');
      out.spots = document.querySelectorAll('#view .room-scene button.decor-spot[aria-label]').length; out.label = document.querySelector('#view .decor-spot[data-a="1"]').getAttribute('aria-label');
      document.querySelector('#view .decor-spot[data-a="2"]').click();
      out.onDecor = DQ.ui.tab.houseView === 'decor' && DQ.ui.tab.decorSlot === 2; out.cards = document.querySelectorAll('#view .decor-grid .decor-card').length; out.focus = document.activeElement && document.activeElement.getAttribute('data-a');
      out.ownedFirst = [...document.querySelectorAll('#view .decor-card[data-decor]')].slice(0, 4).every(c => DQ.decorOwned(c.dataset.decor));
      document.querySelector('#view .decor-card[data-decor="cat_bed"] [data-do="decorput"]').click(); out.clickPlaced = DQ.decorRoom('parlour')[2];
      out.shown = !!document.querySelector('#view .room-scene img.rs-piece[src="' + A.decorUrl('cat_bed', +(document.querySelector('#view .room-scene .rs-bg') || {}).dataset.rk || 1) + '"]') /* drawn at the scene's own scale (5 Dec 2026, one pixel size) */ && !!document.querySelector('#view .room-scene img.rs-fit');
      document.querySelector('#view .decor-none [data-do="decorput"]').click(); out.clickCleared = DQ.decorRoom('parlour')[2];
      const sr = document.querySelector('#view .room-scene').getBoundingClientRect(), bs = [...document.querySelectorAll('#view .room-scene .decor-spot')].map(b => b.getBoundingClientRect());
      out.domInside = bs.every(b => b.left >= sr.left - 1 && b.right <= sr.right + 1 && b.top >= sr.top - 1 && b.bottom <= sr.bottom + 1 && b.width >= 48 / 1 * DQ.zoom - 1);
      out.domOverlap = bs.some((a, i) => bs.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
      out.wholeScale = Math.abs(sr.width / DQ.zoom / D.DECOR_ROOM.w - Math.round(sr.width / DQ.zoom / D.DECOR_ROOM.w)) < .01;
      out.says = /only for looks/.test(document.querySelector('#view .decor-bar').textContent); out.noFurnitureWord = !/furnitur|furnish/i.test(document.querySelector('#view').textContent);
      DQ.ui.tab.houseView = 'fittings'; DQ.ui.render(true); out.fitSays = /Fittings give permanent bonuses/.test(document.querySelector('#view').textContent);
      return out; });
    assert.equal(r.fittings, 21); assert.deepEqual(r.totals, [41100, 140000, 650000], 'fittings coin totals by tier'); assert.equal(r.totals[0] + r.totals[1] + r.totals[2], 831100);
    assert.deepEqual(r.tier3Bad, [], 'no tier-3 fitting asks for mithril or ember cores'); assert.ok(r.realMats, 'every fitting material is a real item');
    assert.equal(r.pieces, 51, 'four of them wait for a town’s event (28 Dec 2026)'); assert.equal(r.keeps, 54, 'the 34, the three the long walks bring (js/chart_data.js), the eight off the ship and the giant (28 Dec 2026, js/town_events_data.js) and the nine made to order at the forge (25 Dec 2026, js/commissions.js)'); assert.equal(r.made, 9, 'nine only a carpenter can make (js/joinery_data.js, and four from the events)'); assert.equal(r.rooms, 7); assert.equal(r.slots, 6); assert.deepEqual(r.perRoom, [6, 6, 6, 6, 6, 6, 6]);
    assert.ok(r.prices[0] >= 250 && r.prices[1] <= 5000, 'prices ' + r.prices); for (const k of ['words', 'notItems', 'drawn', 'notFittings', 'inside']) assert.ok(r[k], k);
    assert.equal(r.distinct, 105, 'every drawing is different, keepsakes too'); assert.equal(r.roomPics, 7); assert.equal(r.overlaps, 0);
    assert.match(r.noHouse, /cottage/); assert.match(r.shortWhy, /200 more coins/); assert.equal(r.shortBuy, false); assert.equal(r.shortCoins, 100); assert.equal(r.shortOwned, false);
    assert.equal(r.forecastBuy, false); assert.equal(r.forecastCoins, 5000);
    assert.equal(r.failBuy, false, 'a failed save buys nothing'); assert.equal(r.failCoins, 5000); assert.equal(r.failOwned, false);
    assert.equal(r.buy, true); assert.equal(r.coins, 4700); assert.equal(r.owned, true); assert.equal(r.again, false); assert.equal(r.coinsAgain, 4700);
    assert.match(r.unbuilt, /Build the room/); assert.match(r.unowned, /Buy it first/); assert.match(r.badSpot, /No such spot/);
    assert.ok(r.place); assert.equal(r.afterPlace, 'fern_pot,mantel_clock,teapot');
    assert.ok(r.move); assert.equal(r.afterMove, '[null,"mantel_clock",null,null,"fern_pot",null]');
    assert.ok(r.swap); assert.equal(r.afterSwap, '[[null,"teapot",null,null,"fern_pot",null],[null,null,null,null,null,"mantel_clock"]]'); assert.equal(r.swapPlaced, 'fern_pot,mantel_clock,teapot');
    assert.equal(r.failPlace, false); assert.equal(r.failRoom, '[null,"teapot",null,null,"fern_pot",null]');
    assert.ok(r.remove); assert.equal(r.afterRemove, 'mantel_clock,teapot'); assert.equal(r.where, '[null,{"room":"parlour","slot":1}]');
    assert.ok(r.ownedKept, 'placing never changes what is owned'); assert.ok(r.free, 'placing is free'); assert.equal(r.forecastPlace, false);
    assert.ok(r.sameStats, 'decor changes no stat, bonus, XP, item or fitting');
    assert.equal(r.cleaned, '{"owned":{"fern_pot":true,"teapot":true},"rooms":{"parlour":["fern_pot",null,null,null,null,"teapot"]}}');
    assert.equal(r.cleaned2, '{"owned":{},"rooms":{}}'); assert.equal(r.oldSave, '{"owned":{},"rooms":{}}|{"fireplace":1}', 'an older save keeps its fittings and gains empty decor');
    assert.equal(r.tabs, 'Fittings|Decor'); assert.equal(r.spots, 6); assert.equal(r.label, 'Shelf, middle: Teapot and cosy'); assert.equal(r.cards, 48); assert.equal(r.focus, '2');
    for (const k of ['noSelect', 'onDecor', 'ownedFirst', 'shown', 'domInside', 'wholeScale', 'says', 'noFurnitureWord', 'fitSays']) assert.ok(r[k], k);
    assert.equal(r.clickPlaced, 'cat_bed'); assert.equal(r.clickCleared, null); assert.equal(r.domOverlap, false);
    /* keyboard: a spot is a real button, Enter on it picks it */
    await p.evaluate(() => { DQ.ui.tab.houseView = 'decor'; DQ.ui.tab.decorSlot = 0; DQ.ui.render(true); document.querySelector('#view .decor-spot[data-a="4"]').focus(); }); await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => DQ.ui.tab.decorSlot), 4, 'Enter on a spot picks it');
    assert.deepEqual(errors, []);
    console.log('PASS decor: fittings total 41,100 / 140,000 / 650,000; 51 different pieces, 6 spots x 7 rooms; atomic purchase; free placing that conserves ownership; no stat changes; bad saves cleaned');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
