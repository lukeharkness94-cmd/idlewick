const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://idlewick.test/', route => route.fulfill({
      contentType: 'text/html', body: fs.readFileSync(path.resolve(__dirname, '../Play Idlewick.html'))
    }));
    await page.goto('http://idlewick.test/');
    await page.locator('#t-new').click();
    await page.locator('#crname').fill('Runesmith');
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => window.DQ?.S?.name === 'Runesmith' && !document.getElementById('crname'));
    const initial=await page.evaluate(() => {
      const Q=DQ,S=Q.S;
      Q.paused=true;
      S.settings.storyScenes=false;
      S.settings.notify=false;
      S.tut.hidden=true;
      for(let i=0;i<12;i++) Q.closeModal();
      S.unlocked.exploration=true;
      const town='willowbrook',id='observe_'+town;
      const old=Q.exportSave();
      if (!Q.importSave(old) || Q.S.ruins || Q.trackRuin(town,true)) throw Error('Legacy or uncharted ruin');
      Q.give('chart_willowbrook',1);
      Q.take('bread',Q.have('bread'));
      if (Q.trackRuin(town,true)) throw Error('Missing bread');
      Q.give('bread',12);
      const walk=Q.durFor('recipe',id);
      if (!Q.startAct('recipe',id)) throw Error('Cannot observe');
      Q.advanceTime(Q.act.dur); Q.stopAct(true);
      if (Q.S.ruins?.[town]?.stage || Q.durFor('recipe',id)!==walk) throw Error('Ordinary walk changed');
      Q.ui.DO.crossrecipe(id); Q.ui.render(true);
      return {other:Q.durFor('recipe','observe_mossbarrow'),sail:Q.durFor('sail','gull_rock')};
    });
    await page.getByRole('button',{name:'Survey ruin on walks'}).click();
    const stage=await page.evaluate(()=>{
      const Q=DQ,id='observe_willowbrook';
      if (Q.act || !Q.startAct('recipe',id)) throw Error('Selection should leave the walk ready to start');
      Q.advanceTime(Q.act.dur); Q.stopAct(true);
      if (!Q.importSave(Q.exportSave())) throw Error('Reload failed');
      Q.ui.render(true);
      return Q.S.ruins.willowbrook;
    });
    assert.deepEqual(stage,{stage:1,tracked:true});
    await page.getByText(/Uncover the towpath/).first().waitFor();
    if(process.env.SHOT_DIR) await page.screenshot({animations:'disabled',path:path.join(process.env.SHOT_DIR,'Idlewick old millrace.png')});
    const end=await page.evaluate(()=>{
      const Q=DQ,id='observe_willowbrook',before=Q.durFor('recipe',id);
      if (!Q.startAct('recipe',id)) throw Error('Cannot resume');
      Q.simulate(Q.act.dur);
      const after=Q.durFor('recipe',id);
      Q.stopAct(true);
      return {site:Q.S.ruins.willowbrook,before,after,other:Q.durFor('recipe','observe_mossbarrow'),sail:Q.durFor('sail','gull_rock')};
    });
    assert.deepEqual(end.site,{stage:2,tracked:false});
    assert.equal(end.after,Math.round(end.before*.75));
    assert.equal(end.other,initial.other);
    assert.equal(end.sail,initial.sail);
    const finished=await page.evaluate(()=>{
      const Q=DQ,S=Q.S,D=Q.data;
      S.xp.exploration=D.XPF[99]; Q.fxDirty();
      for (const t of D.TOWNS) { S.towns[t.id] ||= {}; S.towns[t.id].visited=true; S.towns[t.id].boss=true; }
      for (const t of D.TOWNS.slice(1)) {
        const id='observe_'+t.id;
        Q.give('chart_'+t.id,1); Q.give('bread',3);
        if (!Q.trackRuin(t.id,true) || !Q.startAct('recipe',id)) throw Error('Blocked at '+t.name);
        Q.simulate(Q.act.dur*2); Q.stopAct(true);
        if (S.ruins[t.id].stage!==2) throw Error('Offline stages failed at '+t.name);
      }
      return Object.values(S.ruins).filter(site=>site.stage===2).length;
    });
    assert.equal(finished,8);
    assert.deepEqual(errors,[]);
    console.log('PASS gated, optional stages; import; offline shortcut; independent walk and voyage.',end);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
