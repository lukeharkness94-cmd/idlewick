/* Owner, 30 Nov 2026. Prepared activities continue past old regional ceilings within the 24-hour budget.
   24 Dec 2026: work that runs out restocks itself while you're away (tests/restock.cjs), so the supplies stop is checked
   with that setting off, where it still holds. */
const assert = require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({ viewport: { width: 1920, height: 1080 } });await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/');
  await p.locator('#t-new').click();await p.locator('#cr-go').click();await p.waitForFunction(()=>DQ.started);
  const result=await p.evaluate(()=>{
   const Q=DQ;Q.paused=true;Q.S.settings.notify=false;Q.S.settings.muted=true;
   Q.S.xp.fishing=Q.data.XPF[30];Q.startAct('fish','shrimp',{quiet:true});
   const sum=Q.simulateAway(60000,{report:true});
   const continued=!!Q.act&&sum.xp.fishing>0&&!sum.ceiling;
   Q.stopAct(true);Q.S.settings.autoRestock=false;Q.S.unlocked.cooking=true;Q.S.inv.raw_shrimp=2;
   Q.startAct('recipe','cook_shrimp',{quiet:true});const cooked=Q.simulateAway(60000,{report:true});
   return{continued,max:Q.offlineEff(48*3600000),suppliesStop:!Q.act&&Q.have('raw_shrimp')===0,stop:cooked.stop?.reason||''};
  });
  assert.ok(result.continued);assert.equal(result.max,9*3600000);
  assert.ok(result.suppliesStop);console.log('PASS prepared offline work continues, supplies still stop recipes and the taper caps credited work at nine hours');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
