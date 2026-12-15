/* The tracker is visible across pages. Verify the strip for every restoration, then use a real material route. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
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
      const s = DQ.S;
      DQ.paused = true;
      s.settings.notify = s.settings.storyScenes = false;
      s.settings.muted = s.tut.hidden = true;
      for (const k of Object.keys(DQ.skillLessons)) s.tut.done['lesson:' + k] = true;
      for (let i=0; i<12; i++) DQ.closeModal();
      for (const sk of Object.keys(s.xp)) { s.xp[sk] = DQ.data.XPF[30]; s.unlocked[sk] = true; }
      s.coins = 25000;
      s.inv.log_normal = 12;
      s.inv.ore_copper = 1;
      DQ.fxDirty();
      DQ.ui.DO.toolfamily('axe');
      DQ.ui.shopSelected.buy = 'tool_axe_0';
      DQ.go('shop');
      DQ.ui.render(true);
    });
    for (const [width,height] of [[1920,1080],[1440,900],[1280,720]]) {
      await p.setViewportSize({width,height});
      await p.evaluate(() => document.fonts.ready.then(() => true));
      const result = await p.evaluate(() => {
        const strip = document.querySelector('#rw-strip'), bad = [];
        const ids = Object.keys(DQ.data.PROJECTS);
        const stock = {...DQ.S.inv};
        for (const covered of [false,true]) {
          if (covered) for (const project of Object.values(DQ.data.PROJECTS)) {
            for (const item of Object.keys(project.cost)) if (item !== 'coins') DQ.S.inv[item] = 50000;
          }
          for (const id of ids) {
            DQ.S.pinnedProject = id;
            DQ.ui.renderTracker(true);
            const problems = [];
            if (strip.scrollWidth > strip.clientWidth + 1 || strip.getBoundingClientRect().right > innerWidth+1) problems.push('strip');
            if (strip.querySelectorAll('.rw-need > button').length !== Object.keys(DQ.data.PROJECTS[id].cost).length) problems.push('buttons');
            for (const stack of strip.querySelectorAll('.rw-stack')) {
              const button = stack.nextElementSibling;
              if (stack.scrollWidth > stack.clientWidth + 1 || stack.getBoundingClientRect().right > button.getBoundingClientRect().left || button.clientWidth < 24) problems.push(stack.innerText);
            }
            if (problems.length) bad.push([id,covered,problems]);
          }
        }
        DQ.S.inv = stock;
        DQ.S.pinnedProject = 'market';
        DQ.ui.renderTracker(true);
        return {count:ids.length, bad};
      });
      assert.deepEqual(result.bad, [], 'Tracker fit at '+width+' '+JSON.stringify(result.bad));
      console.log('PASS',result.count,'project strips with partial and stocked inventories at',width);
      if (process.env.SHOT_DIR) await p.screenshot({path:path.join(process.env.SHOT_DIR,width+'-tracked-shop.png')});
    }
    const need = p.locator('#rw-strip .rw-need[data-tip="item:log_normal"]');
    assert.equal(await need.locator('b').innerText(), '12 / 12');
    await need.locator('.rw-stack').click();
    assert.equal(await p.evaluate(() => DQ.ui.view),'shop');
    await need.locator('button[data-do=rwsource]').click();
    assert.deepEqual(await p.evaluate(() => [DQ.ui.view,DQ.act,DQ.S.inv.log_normal,DQ.S.pinnedProject]), ['woodcutting',null,12,'market']);
    assert.deepEqual(errors, []);
    console.log('PASS passive material with a separate source on a fully stocked requirement');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
