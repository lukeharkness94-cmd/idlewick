/* Isolated fixture for the reported layout failures. Grants levels, seeds, ores and gear. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({args:['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:720}, reducedMotion:'reduce'});
    const errors = [];
    p.on('pageerror', error => errors.push(error.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click();
    await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started);
    const draw = async (view, options={}) => {
      await p.evaluate(({view,options}) => {
        const UI = DQ.ui;
        if (options.tab) UI.tab.magic = options.tab;
        if (options.fields) UI.estateSection = options.fields;
        if (options.pick) UI.taskChoice[view] = options.pick;
        DQ.go(view); UI.render(false); window.scrollTo(0,0);
      },{view,options});
      await p.evaluate(() => document.fonts.ready);
    };
    const shot = async name => {
      if (!process.env.SHOT_DIR) return;
      fs.mkdirSync(process.env.SHOT_DIR,{recursive:true});
      await p.mouse.move(5,4);
      await p.screenshot({path:`${process.env.SHOT_DIR}/${name}.png`,animations:'disabled'});
    };
    await p.evaluate(() => {
      const Q=DQ,S=Q.S,D=Q.data;
      Q.paused=true; S.tut.hidden=true; S.settings.notify=false; S.settings.muted=true;
      for (let i=0;i<12;i++) Q.closeModal();
      for (const skill of ['farming','crafting','magic']) S.unlocked[skill]=true;
      Q.give('seed_potato',12);
      Q.give('staff_normal',1);
      Q.give('rune',100);
      Q.give('ore_copper',5);
      Q.give('ore_coal',10);
      Q.give('log_normal',6);
      Q.grant('flax',1);
      S.xp.magic=D.XPF[25];
      S.xp.defence=D.XPF[20];
      S.beast.kills.brambleback=5;
      Q.equipItem('staff_normal');
      Q.syncPlots();
      for (let i=0;i<3;i++) Q.plant(i,'potato',{quiet:true});
      Q.fxDirty();
    });
    await draw('fishing');
    assert.match(await p.locator('.activity-metrics').first().evaluate(el=>getComputedStyle(el).fontFamily),/Rubik/, 'the figures under a task are information, so they read in the body face (lettering rule, 5 Dec 2026)');
    await shot('idlewick-activity-type');

    await draw('farming',{fields:'fields'});
    const timer=await p.locator('.plot-act.grow').first().evaluate(el=>({color:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor,fit:el.scrollWidth<=el.clientWidth+1}));
    /* the open-journal look's ink (#23272c) replaced the oak-era brown ink on light panels */assert.equal(timer.color,'rgb(35, 39, 44)');
    assert.equal(timer.bg,'rgba(0, 0, 0, 0)');
    assert.ok(timer.fit);
    await shot('idlewick-farming-readability');
    await p.setViewportSize({width:390,height:844});
    await draw('farming',{fields:'seeds'});
    const replant=p.getByRole('switch',{name:'Replant after harvest'});
    const t=await replant.boundingBox();
    assert.ok(t && t.x+t.width<=390);
    const replantOn = await replant.getAttribute('aria-checked');
    await replant.click();
    assert.notEqual(await replant.getAttribute('aria-checked'),replantOn);
    await shot('idlewick-farming-phone');

    await p.setViewportSize({width:1280,height:720});
    await p.evaluate(()=>DQ.ui.focusTask('crafting','craft_flax_string'));
    const missing=p.locator('.illustrated-card.missing[data-task-id="craft_flax_string"] .choice-state');
    assert.match(await missing.innerText(),/Missing 1 flax fibres/i);
    assert.equal(await missing.evaluate(el=>getComputedStyle(el).color),'rgb(114, 51, 36)');
    await shot('idlewick-missing-material');

    for (const [width,height] of [[1280,720],[390,844]]) {
      await p.setViewportSize({width,height});
      await draw('combat');
      await p.evaluate(()=>DQ.ui.DO.guide('brambleback'));
      const guide=p.locator('.modal .m-card').last();
      const footer=await guide.locator('.m-act').boundingBox();
      assert.ok(footer && footer.y+footer.height<=height-2,'guide actions fit the viewport');
      const maxScroll=await guide.locator('.m-body').evaluate(el=>el.scrollHeight-el.clientHeight);
      assert.ok(maxScroll>0,'long notes can scroll independently');
      await shot(width===1280?'idlewick-field-guide':'idlewick-field-guide-phone');
      await guide.getByRole('button',{name:'Close',exact:true}).click();
    }

    await p.setViewportSize({width:1280,height:720});
    await draw('combat');
    /* the combat levels are in the fighter's journal under Stats, which slides out at 1280 (owner, 7 Dec 2026) */
    await p.evaluate(()=>{DQ.ui.DO.cwjslide(1);DQ.ui.DO.cwjtab('stats');});await p.waitForTimeout(400);
    const train=p.locator('.ss-btn[data-a="magic"][data-b="offense"]').filter({visible:true});
    assert.match(await train.innerText(),/Magic\s*Lv \d+/);
    assert.ok(await train.locator('.ss-copy').evaluate(el=>
      el.scrollWidth<=el.clientWidth+1 && !getComputedStyle(el).gridTemplateColumns.includes(' ')));
    await shot('idlewick-magic-combat-training');

    await p.setViewportSize({width:1440,height:900}); /* 1280x720 is no longer a target (owner, 19 Dec 2026) */
    for (const tab of ['Spellbook','Runes','Alchemy']) {
      await draw('magic',{tab, pick:tab==='Runes'?'craft_runes':undefined});
      assert.equal(await p.locator('.magic-heading h2').count(),1);
      if (tab==='Alchemy') assert.equal(await p.locator('.activity-choices .recipe-categories').count(),0);
      if (tab==='Runes') assert.equal(await p.locator('.activity-preparation [data-dd="method-magic"]').count(),0);
      if (tab!=='Spellbook') {
        const selected=await p.locator('.activity-stage').boundingBox();
        const choices=await p.locator('.activity-choices').boundingBox();
        assert.ok(Math.abs(selected.y-choices.y)<=2,'Magic '+tab+' panel edges align');
      }
      const action=p.locator(tab==='Spellbook'?'.magic-spell-focus .primary':'.activity-caption .task-primary');
      const box=await action.boundingBox();
      assert.ok(box && box.y+box.height<=900,'Magic '+tab+' action fits a 900px window');
      await shot('idlewick-magic-'+tab.toLowerCase());
    }
    assert.deepEqual(errors,[]);
    console.log('PASS activity typography, farm contrast and toggle, missing materials, guide actions, combat labels and three Magic layouts');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exit(1);});
