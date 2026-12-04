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
    await page.evaluate(() => {
      const Q=DQ,S=Q.S,D=Q.data,q=D.QM.study_pond_margin;
      Q.paused=true;
      S.settings.storyScenes=false;
      S.settings.notify=false;
      S.tut.hidden=true;
      for(let i=0;i<12;i++) Q.closeModal();
      S.unlocked.research=true;
      const check=(ok,label)=>{if(!ok) throw Error(label);};
      check(D.ITEMS.raw_shrimp && Q.questHidden(q),'lead hidden before study');
      S.research.active.push({id:'pond_lunch',left:100});
      Q.researchTick(100);
      check(Q.techDone('pond_lunch') && !S.q[q.id],'completed study leaves lead unanswered');
      S.research.active.push({id:'goblin_counter',left:100});
      Q.researchTick(100);
      check(Q.techDone('goblin_counter') && !S.q[q.id],'next study completes independently');
      check(Q.importSave(Q.exportSave()),'save import');
      for (const id of ['study_pond_margin','study_torn_sketch']) {
        const lead=D.QM[id];
        check(!Q.questHidden(lead) && Q.questState(lead)==='new',id+' available after import');
        Q.ui.DO.openquest(id);
        check(Q.ui.view==='quests' && Q.ui.questTab==='current' && Q.ui.tab.questSelected===id,id+' journal destination');
        check(document.querySelector('[data-do="qstart"][data-a="'+id+'"]'),id+' can be accepted');
        check(!Q.S.q[id],id+' stays unanswered');
      }
      Q.go('research'); Q.ui.render(true);
    });
    const lead=page.getByRole('button',{name:/The name in the margin/}).first();
    await lead.waitFor();
    if(process.env.SHOT_DIR) await page.screenshot({animations:'disabled',path:path.join(process.env.SHOT_DIR,'Idlewick Scholarship leads.png')});
    await lead.click();
    await page.getByText('The name in the margin',{exact:true}).first().waitFor();
    const result=await page.evaluate(()=>{
      const Q=DQ,id='study_pond_margin', before=Q.have('cut_bait');
      Q.give('raw_shrimp',1);
      Q.startQuest(id);
      Q.claimQuest(id);
      Q.claimQuest(id);
      return {state:Q.S.q[id]?.s,bait:Q.have('cut_bait')-before,expected:Q.data.RECIPES.cook_cut_bait.out.cut_bait};
    });
    assert.equal(result.state,'done');
    assert.equal(result.bait,result.expected);
    assert.deepEqual(errors,[]);
    console.log('PASS study discovery, independent second study, save import, journal link and single payout',result);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
