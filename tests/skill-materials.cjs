// Inventory prerequisites keep their tooltips. Only the separate skill control navigates.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click();
    await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => {
      DQ.paused = true;
      const s = DQ.S;
      s.settings.notify = s.settings.storyScenes = false;
      s.tut.hidden = s.settings.muted = true;
      for (let i=0; i<12; i++) DQ.closeModal();
      for (const k of Object.keys(DQ.skillLessons)) s.tut.done['lesson:'+k] = true;
      s.inv.ore_copper = 7;
    });
    for (const [width,height] of [[1920,1080],[1280,720]]) {
      await p.setViewportSize({width,height});
      for (const page of ['crafting','farming','hunting','smithing']) {
        await p.evaluate(v => {DQ.go(v);DQ.ui.render(true);},page);
        await p.waitForSelector('.unlock-material',{timeout:5000});
        await p.waitForTimeout(350);
        const rows = p.locator('.unlock-material');
        assert.equal(await rows.count(),page==='smithing'?2:1,page);
        for (const row of await rows.all()) {
          const label = row.locator('[data-tip^="item:"]').first();
          assert.ok(await label.evaluate(e=>!e.closest('button') && e.scrollWidth<=e.clientWidth+1),page);
          assert.ok(await row.locator('button[data-do=route]').isVisible(),page);
          await label.click();
          assert.equal(await p.evaluate(()=>DQ.ui.view),page);
        }
        if (process.env.SHOT_DIR) await p.screenshot({path:path.join(process.env.SHOT_DIR,width+'-'+page+'-requirements.png')});
      }
      assert.match(await p.locator('.unlock-material').first().innerText(),/7\s*\/\s*5/);
      await p.locator('.unlock-material button[data-a=ore_copper]').click();
      assert.deepEqual(await p.evaluate(()=>[DQ.ui.view,DQ.act,DQ.S.inv.ore_copper]),['mining',null,7]);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
