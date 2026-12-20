// Inventory prerequisites keep their tooltips. Only the separate skill control navigates.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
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
    for (const [width,height] of [[1920,1080],[1440,900]]) {
      await p.setViewportSize({width,height});
      for (const page of ['crafting','farming','hunting','smithing']) {
        await p.evaluate(v => {DQ.go(v);DQ.ui.render(true);},page);
        await p.waitForSelector('.unlock-material',{timeout:5000});
        await p.waitForTimeout(350);
        const rows = p.locator('.unlock-material');
        assert.equal(await rows.count(),page==='smithing'?2:1,page);
        // the requirement is itself the route (owner, 18 Dec 2026): no skill button beside it; its hover says where
        // it comes from, and a click selects that source without starting it
        const n = await rows.count();
        for (let i = 0; i < n; i++) {
          const label = p.locator('.unlock-material').nth(i).locator('.need-link').first();
          assert.ok(await label.evaluate(e=>e.scrollWidth<=e.clientWidth+1 && /^text:.+\./.test(e.dataset.tip||'')),page+' one-line requirement with a hover');
          assert.equal(await p.locator('.unlock-material').nth(i).locator('button[data-do=route]:not(.need-link)').count(),0,page+' no separate route button');
          if (await label.evaluate(e=>e.tagName==='BUTTON')) {
            const act = await p.evaluate(()=>JSON.stringify(DQ.S.act||null));
            await label.click();
            assert.notEqual(await p.evaluate(()=>DQ.ui.view),page,page+' the requirement opens its source');
            assert.equal(await p.evaluate(()=>JSON.stringify(DQ.S.act||null)),act,page+' the route starts nothing');
            await p.evaluate(v => {DQ.go(v);DQ.ui.render(true);},page);
            await p.waitForSelector('.unlock-material',{timeout:5000});
          }
        }
        if (process.env.SHOT_DIR) await p.screenshot({path:path.join(process.env.SHOT_DIR,width+'-'+page+'-requirements.png')});
      }
      assert.match(await p.locator('.unlock-material').first().innerText(),/7\s*\/\s*5/);
      // a new hero has not learned Mining: copper ore is no route yet and its hover says what unlocks one
      const copper = p.locator('.unlock-material').first().locator('.need-link');
      assert.equal(await copper.evaluate(e=>e.tagName),'SPAN');
      assert.match(await copper.getAttribute('data-tip'),/Learn Mining first/);
      await copper.click();
      assert.deepEqual(await p.evaluate(()=>[DQ.ui.view,DQ.act,DQ.S.inv.ore_copper]),['smithing',null,7]);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
