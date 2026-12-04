// Compare a pre-pass standalone build and the current one in isolated browsers.
// Baseline fixture grants are used only for compatibility, never for the defaults run.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const [oldFile,outputDir] = process.argv.slice(2);
if (!oldFile || !outputDir) throw Error('Pass the baseline HTML and an evidence directory.');
fs.mkdirSync(outputDir,{recursive:true});
const excluded = ['melee','ranged','magic','defence','hitpoints'];
async function open(browser,file) {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  await page.route('http://idlewick.test/',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(file)}));
  await page.goto('http://idlewick.test/');
  await page.locator('#t-new').click();
  await page.locator('#cr-go').click();
  await page.waitForFunction(()=>DQ.started);
  await page.evaluate(()=>{DQ.paused=true;DQ.S.settings.notify=false;DQ.S.settings.storyScenes=false;DQ.S.tut.hidden=true;for(let i=0;i<12;i++)DQ.closeModal();});
  return page;
}
function registry(skip) {
  const D=DQ.data;
  return {items:Object.keys(D.ITEMS),quests:D.QUESTS.map(q=>q.id),skills:Object.fromEntries(D.SKILLS.filter(s=>!skip.includes(s.id)).map(s=>[s.id,{
    recipes:(D.RLIST[s.id]||[]).map(r=>({id:r.id,lvl:r.lvl,in:r.in,out:r.out})),
    spots:Object.values(D.DEPTH_RARE).filter(x=>x.skill===s.id && x.spot).map(x=>DQ.depthSpot(x.spot)),
    rewards:(D.DEPTH_REWARDS||D.DEPTH)[s.id], legend:D.DEPTH_CFG[s.id]?.legend?.id||null,
    ladder:D.DEPTH[s.id],unlocks:D.UNL[s.id]||{}
  }]))};
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const old=await open(browser,oldFile), before=await old.evaluate(registry,excluded);
    const save=await old.evaluate(()=>{
      const Q=DQ,S=Q.S;
      Q.give('raw_shrimp',4);Q.give('bread',3);
      Q.give('legend_fishing',1);Q.depthState().found.legend_fishing={t:Date.now(),town:S.town};
      Q.startQuest('first_steps');Q.ui.DO.openingpick('kitchen');
      Q.startAct('fish','shrimp');Q.advanceTime(Q.act.dur);
      S.xp.fishing += Q.data.advReq(3);
      Q.queueAdd('wood','normal','time:30');
      return Q.exportSave();
    });
    await old.close();
    const page=await open(browser,path.join(__dirname,'../Play Idlewick.html'));
    const after=await page.evaluate(registry,excluded), report={};
    for (const id of Object.keys(before.skills)) {
      const a=before.skills[id],b=after.skills[id];
      for (const key of ['recipes','spots','rewards','legend']) assert.deepEqual(b[key],a[key],id+' '+key);
      for(const [lvl,names] of Object.entries(a.unlocks)) for(const name of names) assert.ok(b.unlocks[lvl]?.includes(name),id+' lost '+name);
      assert.equal(b.ladder.length,8,id);
      assert.equal(b.ladder.filter(s=>s.bespoke).length,3,id);
      assert.ok(b.ladder.every((s,i)=>!i||s.lvl>=b.ladder[i-1].lvl),id+' milestone order');
      report[id]={recipes:b.recipes.length,spots:b.spots.length,legend:b.legend,
        before:a.ladder.map(s=>[s.lvl,s.name]),after:b.ladder.map(s=>[s.lvl,s.name]),rewards:a.rewards.map(s=>[s.lvl,s.name])};
    }
    for(const key of ['items','quests']) assert.ok(before[key].every(id=>after[key].includes(id)),'lost '+key);
    const loaded=await page.evaluate(save=>{
      if(!DQ.importSave(save))throw Error('Import failed');
      return JSON.parse(decodeURIComponent(escape(atob(DQ.exportSave()))));
    },save);
    const orig=JSON.parse(Buffer.from(save,'base64').toString('utf8'));
    for (const key of ['xp','inv','bank','equip','research','q','queue','act','unlocked','depth','seen','towns']) {
      if (!(key in orig)) continue;
      assert.deepEqual(Object.fromEntries(Object.keys(orig[key]).map(k=>[k,loaded[key][k]])),Object.fromEntries(Object.entries(orig[key])),'legacy '+key);
    }
    assert.ok(loaded.queue.length && loaded.act && loaded.q.first_steps);
    const resumed=await page.evaluate(()=>{
      DQ.resumeAfterLoad();
      if(!DQ.act) throw Error('Fishing could not resume');
      const start=DQ.have('raw_shrimp'),a=DQ.act;
      DQ.simulate(a.dur*2);return {kind:a.kind,produced:DQ.have('raw_shrimp')-start};
    });
    assert.ok(resumed.produced>0,'legacy activity did not resume');
    await page.evaluate(()=>{DQ.go('fishing');DQ.ui.DO.perktrack('fishing');});
    assert.equal(await page.locator('.skill-depth-path li').count(),8);
    for (const skill of Object.keys(report)) {
      await page.evaluate(id=>DQ.ui.DO.perktrack(id),skill);
      assert.equal(await page.locator('.skill-depth-path li').count(),8,skill);
      assert.equal(await page.locator('.skill-depth-path .skill-decision').count(),3,skill);
      const close=page.locator('.modal .m-act button').last();
      const bounds=await close.boundingBox();
      assert.ok(bounds && bounds.y+bounds.height<=900 && bounds.x+bounds.width<=1440,skill+' footer');
      await page.screenshot({path:path.join(outputDir,skill==='fishing'?'Fishing milestones.png':skill+' milestones.png'),animations:'disabled'});
    }
    fs.writeFileSync(path.join(outputDir,'Reachability.json'),JSON.stringify({skills:report,items:[before.items.length,after.items.length],
      newQuests:after.quests.filter(id=>!before.quests.includes(id)),resumed},null,2));
    console.log('PASS baseline registry, unlock order, all 16 ladders, legacy save and resumed work');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
