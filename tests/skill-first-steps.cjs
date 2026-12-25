/* Isolated hero. Fixture unlocks expose later page controls without representing earned playtime. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ args:['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath:process.env.CHROMIUM_PATH } : {}) });
  try {
    const page = await browser.newPage({ viewport:{ width:1440, height:900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:44138/');
    await page.locator('#t-new').click();
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => DQ.started);
    await page.evaluate(() => {
      const Q = DQ, S = Q.S, D = Q.data;
      Q.paused = true;
      Object.assign(S.settings, { muted:true, notify:false, storyScenes:false });
      S.tut.hidden = true;
      S.inv = { bread:6, raw_shrimp:12, sardine:2, feather:6, old_bone:3 };
      S.coins = 1000;
      S.xp.cooking = D.XPF[8];
      S.unlocked.cooking = true;
      for (let i=0; i<12; i++) Q.closeModal();
      Q.go('fishing');
    });
    const capture = async (view, name, width=1440, height=900) => {
      await page.setViewportSize({ width, height });
      await page.evaluate(view => { DQ.go(view); DQ.ui.render(false); DQ.closeModal(); }, view);
      await page.evaluate(() => document.fonts.ready);
      await page.mouse.move(width - 3, 4);
      await page.evaluate(() => window.scrollTo(0, 0));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), view + ' fits horizontally');
      if (process.env.SHOT_DIR) {
        fs.mkdirSync(process.env.SHOT_DIR, { recursive:true });
        await page.screenshot({ path:`${process.env.SHOT_DIR}/${name}.png`, animations:'disabled' });
      }
    };
    await capture('fishing','idlewick-fishing');
    await page.getByRole('button',{name:'Make bread paste'}).click();
    assert.equal(await page.evaluate(() => DQ.ui.taskChoice.cooking),'cook_bread_paste');
    assert.equal(await page.evaluate(() => DQ.ui.returnTo.page),'fishing');
    const font = await page.evaluate(() => [getComputedStyle(document.querySelector('.task-primary')).fontFamily, getComputedStyle(document.querySelector('#skilldock .dk-n')).fontFamily]);
    // Project Tracker specifies Rubik for both, with different fallback lists.
    for (const family of font) assert.match(family, /^["']?Rubik["']?(?:,|$)/);
    assert.ok(await page.evaluate(() => DQ.startAct('recipe','cook_bread_paste',{quiet:true})));
    await page.evaluate(() => { DQ.simulate(DQ.act.dur + 20); DQ.stopAct(true); DQ.go('fishing'); });
    const bait = page.locator('.activity-preparation .lw-dropdown[data-dd="bait-fishing"]');
    await bait.locator('button').first().click(); await bait.locator('[role="option"][data-value="bread_paste"]').click();
    /* each fish keeps its own bait (25 Dec 2026) */
    assert.equal(await page.evaluate(() => DQ.depthBaitNow(DQ.ui.taskChoice.fishing || document.querySelector('.activity-choices .on[data-task-id]').dataset.taskId)),'bread_paste');
    /* 4 Dec 2026 (desktop action pass, 2 Dec): Start sits in the workbench's fixed controls above the scrolling details, and live preparation stays in view inside those details */
    assert.ok(await page.evaluate(() => { const prep = document.querySelector('.activity-detail .activity-preparation').getBoundingClientRect(), act = document.querySelector('.activity-controls .activity-actions').getBoundingClientRect(); return act.bottom <= prep.top + 1 && prep.height > 0 && prep.bottom <= innerHeight; }));
    await capture('fishing','idlewick-fishing-bait');
    await page.evaluate(() => { DQ.ui.focusTask('cooking','cook_shrimp'); });
    await capture('cooking','idlewick-cooking');
    /* pepper seasoning spends ground pepper (18 Dec 2026, farm processing): hold some so the pick takes */
    await page.evaluate(() => { DQ.give('ground_pepper', 3); DQ.ui.render(false); });
    await page.locator('.activity-preparation .lw-dd-btn').click();
    await page.locator('.lw-dd-opt[data-value="pepper"]').click();
    assert.equal(await page.evaluate(() => DQ.depthSeason().id),'pepper');

    const gameplay = await page.evaluate(() => {
      const Q=DQ,D=Q.data,S=Q.S;
      S.unlocked.farming = true;
      S.farm.plotsBought = 1;
      Q.syncPlots();
      const plot = Q.depthCompost(), soil = Q.depthSoil(plot);
      S.farm.plots.forEach((_,i) => Q.depthState().soil[i] = 1);
      const second = Q.depthCompost();
      S.unlocked.research = true;
      S.beast.kills.goblin = 1;
      Q.startResearch('goblin_counter');
      Q.researchTick(120000);
      const learned = Q.knows(D.MON.goblin,'weak');
      Q.startResearch('pond_lunch');
      Q.researchTick(120000);
      const recipe = Q.recipeGate(D.RECIPES.cook_pond_lunch);
      S.towns.mossbarrow = {visited:true,boss:true};
      S.towns.saltmere = {visited:true};
      S.towns.willowbrook.boss = true;
      S.town='saltmere';
      S.xp.defence=D.XPF[25];
      S.q.crab_cull={s:'done',p:[10,8]};
      const quest = D.QM.salt_smokers_watch, locked=Q.questState(quest);
      S.projects.salt_smokehouse=true;
      S.lastBeatAt=0;
      S.gameTime=1800000;
      const next = Q.regionNext();
      Q.startQuest(quest.id);
      const work = Q.regionNext();
      Q.qev('cook','shrimp',6);
      Q.claimQuest(quest.id);
      Q.claimQuest(quest.id);
      const reward=Q.have('watchman_supper');
      (S.choices ||= {}).reedInletFit='cargo';
      const cargo = Q.voyageLoot('reed_inlet').find(r => r[0]==='cloth');
      const dur = Q.durFor('sail','reed_inlet');
      delete S.choices.reedInletFit;
      const shallow = Q.durFor('sail','reed_inlet');
      return {plot,soil,second,learned,recipe,locked,next,work,reward,cargo,dur,shallow};
    });
    assert.equal(gameplay.soil,1);
    assert.equal(gameplay.second,false);
    assert.equal(gameplay.learned,true);
    assert.equal(gameplay.recipe,'');
    assert.equal(gameplay.locked,'locked');
    assert.equal(gameplay.next.a,'salt_smokers_watch');
    assert.equal(gameplay.work.b,'cook_shrimp');
    assert.equal(gameplay.reward,2);
    assert.deepEqual(gameplay.cargo,['cloth',[2,3],1]);
    assert.ok(Math.abs(gameplay.dur/gameplay.shallow-1.25)<.01);
    await capture('research','idlewick-scholarship');
    await page.evaluate(() => {
      const Q=DQ,S=Q.S;
      S.unlocked.hunting=true;
      S.inv.grain_mash=12;
      S.seen.items.grain_mash=1;
      Q.ui.taskChoice.hunting='chicken';
    });
    await capture('hunting','idlewick-hunting');
    assert.equal(await page.locator('.activity-preparation .hunt-lures').count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS early bait, season and compost; permanent studies; harbour rewards; cargo fits; skill routes and preparation layout');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
