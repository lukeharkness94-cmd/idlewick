/* First Steps from a fresh hero (owner, 18 Dec 2026): the opener says it opens a choice, the skill guide sits on the
   page under the action instead of over it, the fifth shrimp raises no duplicate toast for the quest in the row, the
   row marks the objective to do now, the first field-guide moment waits until First Steps is done, and the return
   button is a readable "Back to ..." chip. Both routes. */
const { chromium } = require('playwright'), assert = require('assert/strict');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8877/Play%20Idlewick.html';
(async () => {
  const b = await chromium.launch();
  try {
    for (const route of ['kitchen', 'timber']) {
      const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.addInitScript(() => { localStorage.setItem('idlewick.reveals', '1'); localStorage.setItem('idlewick.unlock', '1'); });
      await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForTimeout(600);
      const overlay = () => p.evaluate(() => [...document.querySelectorAll('.modal,.new-moment,.nm-wrap')].some(m => m.getBoundingClientRect().width > 0));
      await p.evaluate(() => { DQ.S.settings.muted = true; DQ.go('quests'); DQ.ui.DO.openquest('first_steps'); });
      const opener = p.locator('#view [data-do=qstart][data-a=first_steps]').first();
      assert.equal((await opener.innerText()).trim(), 'Choose your first job', 'the opener names the choice it opens');
      await opener.click(); await p.locator(`[data-do=openingpick][data-a=${route}]`).click(); await p.waitForTimeout(900);
      assert.equal(await p.evaluate(() => DQ.ui.view), route === 'kitchen' ? 'fishing' : 'woodcutting');
      assert.equal(await overlay(), false, 'no pop-up covers the page after the choice');
      assert.ok(await p.locator('.fv-tips .fv-tip').count() >= 2, 'arrows point at the skill page controls');
      const act = p.locator('#view [data-do=act]').first();
      const [g, a] = await Promise.all([p.locator('.fv-tip', { hasText: /until you stop/ }).boundingBox(), act.boundingBox()]);
      /* never over words or a control (owner, 21 Dec 2026): it sits beside the action, never on it */
      assert.ok(g.y >= a.y + a.height || g.y + g.height <= a.y || g.x >= a.x + a.width || g.x + g.width <= a.x, 'its arrow sits beside the action it points at, not over it');
      await act.click({ timeout: 3000 }); assert.ok(await p.evaluate(() => !!DQ.act), 'the taught action starts with nothing dismissed');
      const rb = p.locator('#pagebar .returnbar [data-do=routeback]');
      assert.equal((await rb.innerText()).trim(), 'Back to First Steps');
      const c = await rb.evaluate(e => { const s = getComputedStyle(e); return [s.color, s.backgroundColor]; });
      assert.deepEqual(c, ['rgb(34, 38, 43)', 'rgb(246, 246, 243)'], 'dark ink on a pale chip');
      await p.evaluate(() => { DQ.act = null; DQ.paused = true; });
      /* the first objective done: no part-done toast for the quest the row shows, and the row marks the next one */
      await p.evaluate(r => { const [ev, key] = r === 'kitchen' ? ['catch', 'shrimp'] : ['chop', 'normal']; DQ.qev(ev, key, 5); DQ.emit('ui'); }, route);
      await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => [...document.querySelectorAll('.note')].filter(n => /part done/.test(n.innerText)).length), 0, 'no duplicate toast');
      assert.equal(await p.locator('#quest-strip .qt-objective.met').count() >= 1, true);
      assert.equal(await p.locator('#quest-strip .qt-objective.qt-now').count(), 1, 'the row marks one objective to do now');
      /* the first field-guide entry is held while First Steps runs, then shown once it is done */
      await p.evaluate(() => { DQ.S.seen.guideFirst = false; DQ.S.mast = {}; DQ.mastTick({ kind: 'fish', id: 'shrimp' }, 25); });
      assert.equal(await p.evaluate(() => !!DQ.S.seen.guideFirstHeld && !(DQ.pendingUnlocks?.() || []).includes('feature:guide-first')), true, 'the field-guide moment waits for First Steps');
      await p.evaluate(() => { DQ.S.q.first_steps.s = 'done'; DQ.emit('ui'); });
      assert.equal(await p.evaluate(() => !DQ.S.seen.guideFirstHeld), true, 'it is released once First Steps is done');
      assert.deepEqual(errs, []);
      console.log('PASS First Steps', route);
      await p.close();
    }
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
