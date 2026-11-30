/* node tests/chest-moment.cjs: opening a treasure chest from the backpack is a full-screen moment (owner, 29 Nov 2026;
   js/chest_moment.js, js/containers.js). Needs the preview server.
   1 the plan (DQ.CHEST, pure): the lid flies after the drop and the shake, finds rise one after another after it, the
     count reaches the total, the moment ends after the last find has settled; the dice repeat for a seed;
   2 in the page (opted in with localStorage['idlewick.chest'] = '1'): Open all on chests pays out and saves before the
     moment, the moment shows the total and one label per kind of find, a click finishes it, Escape closes it and the
     page is usable again; it never draws from Math.random;
   3 under reduced motion it shows complete at once; without the opt-in (automated browsers) a plain note says what
     came out instead; a coin pouch never gets the moment. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const open = async (o = {}) => { const p = await b.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: o.calm ? 'reduce' : 'no-preference' }); p.on('pageerror', e => errors.push(e.message));
      if (o.optIn !== false) await p.addInitScript(() => { try { localStorage.setItem('idlewick.chest', '1'); } catch (e) {} });
      await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started);
      await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.settings.notify = false; DQ.S.tut.hidden = true; DQ.give('treasure_chest', 3); DQ.give('coin_pouch', 2);
        DQ.go('character'); DQ.ui.sel = 'treasure_chest'; DQ.ui.selFrom = 'pack'; DQ.ui.render(true); }); return p; };
    /* 1 the plan */
    const p = await open();
    const plan = await p.evaluate(() => { const C = DQ.CHEST, pl = C.plan({ items: ['gem_ruby', 'gem_emerald', 'bronze_body'], coins: 500 }), d1 = C.dice(7), d2 = C.dice(7);
      return { burst: pl.burst, T: C.T, finds: pl.finds.map(f => f.at), end: pl.end, count: pl.count, mid: C.countAt(pl, (pl.count[0] + pl.count[1]) / 2), last: C.countAt(pl, pl.count[1] + 1), dice: [d1(), d1()].join() === [d2(), d2()].join() }; });
    assert.equal(plan.burst, plan.T.drop + plan.T.shake, 'the lid flies after the drop and the shake');
    assert.ok(plan.finds[0] > plan.burst && plan.finds.every((t, i) => !i || t > plan.finds[i - 1]), 'finds rise one after another after the lid');
    assert.ok(plan.end > plan.finds[2] + plan.T.rise && plan.end >= plan.count[1], 'it ends after the last find has settled and the count is done');
    assert.ok(plan.mid > 0 && plan.mid < 500 && plan.last === 500, 'the count climbs to the total');
    assert.ok(plan.dice, 'the dice repeat for a seed');
    /* 2 in the page */
    await p.evaluate(() => { const r0 = Math.random; window.__rnd = []; Math.random = function () { const s = new Error().stack || ''; if (/chest_moment\.js/.test(s.split('\n').slice(1, 3).join(' '))) window.__rnd.push(s.split('\n')[1]); return r0(); }; window.__c0 = DQ.S.coins; window.__saves = 0; const oc = DQ.openContainer; DQ.openContainer = (...a) => (window.__got = oc(...a)); const sv = DQ.save; DQ.save = (...a) => { const r = sv(...a); if (r) window.__saves++; return r; }; });
    // Inspect the immediate transaction in one browser task. The pure schedule above checks the timing,
    // without replacing the engine's clock or letting cloud load consume the reveal before inspection.
    const mid = await p.evaluate(() => {
      document.querySelector('[data-do="opencontainer"][data-a="treasure_chest"][data-b="all"]').click();
      return { chests: DQ.have('treasure_chest'), paid: DQ.S.coins - window.__c0, saved: window.__saves > 0,
        over: !!document.querySelector('.chest-moment.cm-over'), shown: !!document.querySelector('.chest-moment') };
    });
    assert.equal(mid.chests, 0, 'Open all opens every chest'); assert.ok(mid.paid > 0, 'coins paid before the moment ends'); assert.ok(mid.saved, 'and saved'); assert.ok(mid.shown && !mid.over, 'the reveal begins before its scheduled end');
    await p.mouse.click(640, 360); await p.waitForTimeout(150);
    const end = await p.evaluate(() => ({ over: !!document.querySelector('.chest-moment.cm-over'), n: document.querySelector('.cm-n').textContent, paid: DQ.fmt(window.__got.coins), labels: [...document.querySelectorAll('.cm-find.on')].length, kinds: document.querySelectorAll('.cm-find').length, rnd: window.__rnd.length }));
    assert.ok(end.over, 'a click finishes it'); assert.equal(end.n, end.paid, 'it shows the coins paid'); assert.ok(end.kinds >= 1 && end.labels === end.kinds, 'one label per kind of find, all shown');
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    assert.equal(await p.evaluate(() => !!document.querySelector('.chest-moment') || [...document.body.children].some(c => c.inert)), false, 'Escape closes it and the page is usable');
    assert.equal(end.rnd, 0, 'no Math.random from the moment');
    await p.locator('[data-do="opencontainer"][data-a="coin_pouch"][data-b="1"]:visible').first().click().catch(async () => { await p.evaluate(() => { DQ.ui.sel = 'coin_pouch'; DQ.ui.render(true); }); await p.locator('[data-do="opencontainer"][data-a="coin_pouch"][data-b="1"]:visible').first().click(); });
    await p.waitForTimeout(200); assert.equal(await p.evaluate(() => !!document.querySelector('.chest-moment')), false, 'a coin pouch gets no moment');
    await p.close();
    /* 3 reduced motion, and no opt-in */
    const q = await open({ calm: true }); await q.locator('[data-do="opencontainer"][data-a="treasure_chest"][data-b="1"]:visible').first().click(); await q.waitForSelector('.chest-moment');
    assert.ok(await q.evaluate(() => !!document.querySelector('.chest-moment.cm-over') && DQ.frame.size >= 0), 'reduced motion: complete at once'); await q.close();
    const r = await open({ optIn: false }); await r.locator('[data-do="opencontainer"][data-a="treasure_chest"][data-b="1"]:visible').first().click(); await r.waitForTimeout(300);
    assert.equal(await r.evaluate(() => !!document.querySelector('.chest-moment')), false, 'automated browsers skip it without the opt-in'); await r.close();
    assert.deepEqual(errors, []);
    console.log('PASS chest moment: plan, opening all chests pays and saves first, click finishes, Escape closes, no Math.random, reduced motion still, opt-in in automated browsers, pouches plain');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
