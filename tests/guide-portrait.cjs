/* The field guide's full page shows the creature large (owner, 29 Nov 2026: "a much larger view"): 192 px on desktop and
   128 px on phones, a whole-number scale of its drawing (6x or 3x a boss's 64 x 64; 4x or 2x on phones). */
const assert = require('node:assert/strict'); const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { for (const [w, h, px] of [[1440, 900, 192], [390, 844, 128]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errors.push(e.message));
      await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
      await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
      for (const id of ['goblin', 'grubnash']) { const r = await p.evaluate(id => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.beast.kills = DQ.S.beast.kills || {}; DQ.S.beast.kills[id] = 40; DQ.ui.openGuide(id);
          const i = document.querySelector('.fguide .gsprite img'), r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), nat: DQ.pixelArt.natOf(i)[0], dev: i.naturalWidth }; }, id);
        await p.waitForTimeout(100); const r2 = await p.evaluate(() => { const i = document.querySelector('.fguide .gsprite img'); /* the styled size: the idle bob scales the box a little mid-breath */ return { w: Math.round(parseFloat(getComputedStyle(i).width)), nat: DQ.pixelArt.natOf(i)[0], dev: i.naturalWidth }; });
        assert.equal(r2.w, px, `${id} at ${w}px wide: ${JSON.stringify(r2)}`); assert.equal(r2.w % r2.nat, 0, 'a whole-number scale of its drawing: ' + JSON.stringify(r2)); assert.equal(r2.dev, r2.w, 'drawn at that scale, one art pixel per design px (5 Dec 2026): ' + JSON.stringify(r2)); }
      await p.close(); }
    assert.deepEqual(errors, []); console.log('PASS field guide portrait: 192 px desktop, 128 px phone, whole-number scales');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
