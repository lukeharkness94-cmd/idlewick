/* The tracker is visible across pages. Verify the strip for every restoration, then use a real material route. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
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
      const s = DQ.S;
      DQ.paused = true;
      s.settings.notify = s.settings.storyScenes = false;
      s.settings.muted = s.tut.hidden = true;
      for (const k of Object.keys(DQ.skillLessons)) s.tut.done['lesson:' + k] = true;
      for (let i=0; i<12; i++) DQ.closeModal();
      for (const sk of Object.keys(s.xp)) { s.xp[sk] = DQ.data.XPF[30]; s.unlocked[sk] = true; }
      s.coins = 25000;
      s.towns.mossbarrow = { visited: true, boss: false }; /* where birch grows */
      s.inv.log_birch = 12; /* the market takes birch (28 Dec 2026) */
      s.inv.ore_copper = 1;
      DQ.fxDirty();
      DQ.ui.DO.toolfamily('axe');
      DQ.ui.shopSelected.buy = 'tool_axe_0';
      DQ.go('shop');
      DQ.ui.render(true);
    });
    for (const [width,height] of [[1920,1080],[1440,900]]) {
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
            if (strip.querySelectorAll('.rw-need').length !== Object.keys(DQ.data.PROJECTS[id].cost).length || strip.querySelectorAll('.rw-need button').length) problems.push('needs');
            for (const stack of strip.querySelectorAll('.rw-stack')) {
              const box = stack.closest('.rw-need').getBoundingClientRect();
              if (stack.scrollWidth > stack.clientWidth + 1 || stack.getBoundingClientRect().right > box.right) problems.push(stack.innerText);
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
    /* the need itself is the route to its source (owner, 18 Dec 2026), with no separate source button */
    const need = p.locator('#rw-strip .rw-need[data-b$=":log_birch"]');
    assert.equal(await need.locator('b').innerText(), '12 / 12');
    assert.equal(await p.locator('#rw-strip .rw-source').count(), 0, 'no separate source button');
    assert.match(await need.getAttribute('data-tip'), /Chop (it|birch logs) in Woodcutting .*Click to go there/);
    await need.click();
    assert.deepEqual(await p.evaluate(() => [DQ.ui.view,DQ.act,DQ.S.inv.log_birch,DQ.S.pinnedProject]), ['woodcutting',null,12,'market']);
    assert.deepEqual(errors, []);
    console.log('PASS the material itself routes to its source on a fully stocked requirement');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
