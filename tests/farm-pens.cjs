/* The farmyard (owner, 11 Dec 2026; js/farm_pens.js): three pens, the coop (2 animals) with the farm, the paddock (4)
   and the barnyard (6) built for rising, rarer materials; any animal in any pen.
   (1) a new farm has the coop only: two animals fit, a third is refused until the paddock is built;
   (2) the paddock and barnyard cost what D.BUILD says, the build spends them and the barnyard is the last;
   (3) an older save (one animal a pen, up to six pens) keeps every animal: two fit the coop, six the coop and paddock;
   (4) each yard shows its own animals, Collect empties only that yard, and a click selects an animal on the right;
   (5) the animals wander on the one clock and stand still under calm, and the page draws without errors. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true;
      S.unlocked.farming = true; S.xp.farming = D.XPF[45]; S.towns.mossbarrow = { visited: true, boss: false }; S.coins = 100000; S.farm.feed = 50; });

    /* (1) the coop holds two */
    let r = await p.evaluate(() => { const F = DQ.S.farm; const fresh = DQ.newState(); DQ.buyAnimal('hen'); DQ.buyAnimal('hen'); const two = F.animals.length; DQ.buyAnimal('hen');
      return { pens: fresh.farm.pensBought, slots: DQ.penSlots(), two, three: F.animals.length, inCoop: F.animals.every(a => a.pen === 0) }; });
    assert.deepEqual(r, { pens: 1, slots: 2, two: 2, three: 2, inCoop: true }, 'the coop holds two and a third waits for the paddock: ' + JSON.stringify(r));

    /* (2) building */
    r = await p.evaluate(() => { const D = DQ.data, S = DQ.S, F = S.farm, c1 = DQ.buildCost('pen');
      DQ.give('plank_oak', 25); DQ.give('bar_iron', 10); const coins = S.coins; DQ.buyPen(); const built1 = F.pensBought === 2 && S.coins === coins - c1.coins && !DQ.have('plank_oak') && !DQ.have('bar_iron');
      DQ.buyAnimal('cow'); DQ.buyAnimal('sheep'); const cowPen = F.animals[2].pen;
      const c2 = DQ.buildCost('pen'); DQ.give('plank_yew', 40); DQ.give('bar_adamant', 12); DQ.buyPen();
      return { c1, c2, built1, cowPen, pens: F.pensBought, slots: DQ.penSlots(), last: DQ.buildCost('pen') }; });
    assert.deepEqual(r.c1, { coins: 3000, plank_oak: 25, bar_iron: 10 }, 'the paddock costs coins, oak planks and iron bars');
    assert.deepEqual(r.c2, { coins: 25000, plank_yew: 40, bar_adamant: 12 }, 'the barnyard costs more, in yew and adamant');
    assert.ok(r.built1 && r.cowPen === 1 && r.pens === 3 && r.slots === 12 && r.last === null, 'the build spends its needs, new animals go where there is room, and the barnyard is the last: ' + JSON.stringify(r));

    /* (2b) with the next pen's plan open or shut, buying an animal is always in reach (owner, 28 Dec 2026, on a MacBook Air: the plan lay over the yard's foot) */
    for (const [w, h] of [[1470, 840], [1440, 900], [1920, 1080]]) { const q = await b.newPage({ viewport: { width: w, height: h } }); await q.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await q.locator('#t-new').click(); await q.locator('#cr-go').click(); await q.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
      await q.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data; S.settings.notify = false; S.tut.hidden = true; S.unlocked.farming = true; S.xp.farming = D.XPF[22]; S.towns.mossbarrow = { visited: true, boss: false }; S.coins = 20000; DQ.buyAnimal('hen'); DQ.go('farming'); DQ.ui.DO.estatesection('pens'); });
      for (const open of [false, true]) { if (open) await q.locator('[data-do="penexpand"]').click(); await q.waitForFunction(() => { for (let i = 0; i < 9; i++) DQ.closeModal(); const e = document.querySelector('.estate-supplies [data-do="farmmarket"]'), r = e && e.getBoundingClientRect(), t = r && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)); }, null, { timeout: 6000 }); /* the page settles after a section is picked */
        const hits = await q.evaluate(() => { for (let i = 0; i < 9; i++) DQ.closeModal(); /* any 'new' moment the granted levels raised */ const top = e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)); }, box = s => document.querySelector(s).getBoundingClientRect();
          const buy = document.querySelector('.yard:not([hidden]) [data-do="yardbuy"]'), plan = box('.pen-expansion'); return { over: box('.farm-pens .yard:not([hidden])').bottom <= plan.top + 1, side: top(document.querySelector('.estate-supplies [data-do="farmmarket"]')), buy: top(buy) || (buy.scrollIntoView({ block: 'nearest' }), top(buy)) }; });
        assert.deepEqual(hits, { over: true, side: true, buy: true }, `an animal can be bought at ${w} x ${h} with the plan ${open ? 'open' : 'shut'}`); }
      await q.close(); }

    /* (3) an older save */
    r = await p.evaluate(() => { const D = DQ.data, out = {};
      for (const [n, had] of [[1, 2], [2, 2], [3, 4], [6, 6], [0, 5]]) { const st = JSON.parse(JSON.stringify(DQ.S)); delete st.farm.penV; st.farm.pensBought = had;
        st.farm.animals = Array.from({ length: n }, (_, i) => ({ id: 'hen', t: 0, stored: 0, happy: 0, name: 'Hen ' + i })); const v = DQ.validateSave(st);
        const keep = DQ.S; DQ.S = v; const fits = v.farm.animals.length <= DQ.penSlots(); DQ.S = keep;
        out[n + '/' + had] = { pens: v.farm.pensBought, kept: v.farm.animals.length === n, fits, v2: v.farm.penV === 2, placed: v.farm.animals.every(a => Number.isInteger(a.pen)) }; }
      return out; });
    for (const [k, v] of Object.entries(r)) assert.ok(v.kept && v.fits && v.v2 && v.placed, 'an older save keeps every animal in a pen: ' + k + ' ' + JSON.stringify(v));
    assert.equal(r['2/2'].pens, 1, 'two animals in the two old free pens fit the coop');
    assert.equal(r['6/6'].pens, 2, 'six animals fit the coop and the paddock');
    assert.equal(r['0/5'].pens, 2, 'a hero who paid for a third pen keeps the paddock');

    /* (4) the yards on the page */
    await p.evaluate(() => { const F = DQ.S.farm; F.animals.forEach((a, i) => { a.stored = i < 2 ? 2 : 1; }); DQ.ui.estateSection = 'pens'; DQ.ui.estateTab = 'animals'; DQ.go('farming'); DQ.ui.render(true); });
    await p.waitForFunction(() => { const im = [...document.querySelectorAll('#view .yard:not([hidden]) .farm-an > img')]; return im.length && im.every(i => +i.dataset.realScale >= 1); }, null, { timeout: 8000 }).catch(() => {});
    r = await p.evaluate(() => { const yards = [...document.querySelectorAll('#view .yard:not(.yard-next)')];
      return { yards: yards.length, per: yards.map(y => y.querySelectorAll('.farm-an').length), k: DQ.ui.yardK, next: !!document.querySelector('#view .yard-next'),
        sized: [...document.querySelectorAll('#view .yard:not([hidden]) .farm-an > img')].every(i => +i.dataset.realScale >= 1) }; });
    assert.deepEqual({ yards: r.yards, per: r.per, next: r.next }, { yards: 3, per: [2, 2, 0], next: false }, 'each pen is its own yard with its animals: ' + JSON.stringify(r));
    assert.ok(Number.isInteger(r.k) && r.k >= 2 && r.k <= 8 && r.sized, 'the yards draw at a whole-number scale and each animal at its real size: ' + JSON.stringify(r));
    await p.locator('#view [data-do=farmpen][data-a="0"]').click();
    /* one button over the row collects every pen, and the beasts' homes with them (owner, 25 Dec 2026; it was one a pen) */
    assert.equal(await p.locator('#view [data-do="collectpen"], #view [data-do="collectall"]').count(), 0); await p.locator('#view [data-do="yardcollect"]').click();
    r = await p.evaluate(() => DQ.S.farm.animals.map(a => a.stored));
    assert.deepEqual(r, [0, 0, 0, 0], 'Collect everything empties every yard');
    await p.locator('#view [data-do=farmpen][data-a="1"]').click();
    await p.locator('#view .farm-an[data-i="2"]').click(); await p.waitForTimeout(200);
    r = await p.evaluate(() => ({ sel: DQ.ui.farmSel, panel: document.querySelector('#view .farm-sel')?.dataset.i, name: document.querySelector('#view .farm-sel .fs-t b')?.textContent }));
    assert.ok(r.sel === 2 && r.panel === '2', 'a click selects the animal: ' + JSON.stringify(r));
    assert.equal(r.name, await p.evaluate(() => DQ.S.farm.animals[2].name), 'the panel on the right names the selected animal');
    const ink = await p.evaluate(() => { const lum = c => { const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
      const el = document.querySelector('#view .yard .yard-name b'), bg = getComputedStyle(el.closest('.yard')).backgroundColor, fg = getComputedStyle(el).color; const a = lum(fg), c = lum(bg); return (Math.max(a, c) + .05) / (Math.min(a, c) + .05); });
    assert.ok(ink >= 4.5, 'a yard\'s caption reads in dark ink on parchment: ' + ink.toFixed(2));

    /* (5) the wander, and calm */
    const where = () => p.evaluate(() => [...document.querySelectorAll('#view .farm-an')].map(e => e.style.left + ',' + e.style.top).join(' '));
    const a0 = await where(); await p.waitForTimeout(6000); const a1 = await where();
    assert.notEqual(a0, a1, 'the animals wander their yards');
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.ui.render(true); }); await p.waitForTimeout(1200);
    const c0 = await where(); await p.waitForTimeout(2500); const c1 = await where();
    assert.equal(c0, c1, 'under calm the animals stand still');
    assert.deepEqual(errors, []);
    console.log('farm-pens: 5 checks passed');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
