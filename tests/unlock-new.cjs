/* A routine unlock has one home (owner, 18 Dec 2026): no side card or panel, the level note names it, and a New dot sits on
   its row, its category tab and its skill's rail row until that row is explicitly selected. */
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();try{for(const width of [1920,1280]){const p=await b.newPage({viewport:{width,height:width===1920?1080:720}});p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/');await p.locator('#t-new').click();await p.locator('#cr-go').click();await p.waitForFunction(()=>DQ.started&&document.querySelector('#title').hidden);await p.evaluate(()=>{DQ.paused=true;DQ.S.settings.notify=true;DQ.S.settings.muted=DQ.S.tut.hidden=true;for(let i=0;i<12;i++)DQ.closeModal();DQ.S.unlocked.crafting=true;DQ.S.xp.crafting=DQ.data.XPF[1];DQ.go('crafting');for(let i=0;i<12;i++)DQ.closeModal();for(const [id,n] of Object.entries(DQ.data.RECIPES.craft_arrow_bronze.in||{}))DQ.give(id,n);DQ.S.xp.crafting=DQ.data.XPF[2]-.5;DQ.addXp('crafting',2,{raw:true});DQ.ui.render(true);});
const K='feature:crafting:2:Bronze arrows';
assert.equal(await p.locator('.unlock-moment').count(),0,'no moment for a routine unlock');
await p.waitForFunction(()=>document.querySelector('#notes .note[data-key="lvl:crafting"]'));
assert.ok(/Bronze arrows/.test(await p.locator('#notes .note[data-key="lvl:crafting"]').innerText()),'the level note names what opened');
assert.equal(await p.locator(`#notes .note[data-key="${K}"]`).count(),0,'no side card of its own');
assert.equal(await p.locator('.new-unlocks').count(),0,'no "New in this skill" panel');
assert.ok(await p.evaluate(k=>DQ.S.bell.some(n=>n.key===k),K),'the bell keeps it');
assert.equal(await p.locator('#skilldock .dk[data-a="crafting"] .unlock-new-badge[aria-label="New"]').count(),1,'rail row dot');
await p.evaluate(()=>{DQ.go('overview');DQ.go('crafting');DQ.ui.render(true);});assert.ok((await p.evaluate(()=>DQ.newUnlocks('crafting'))).some(x=>x.key===K),'opening the page does not clear it');
await p.evaluate(()=>{DQ.S=DQ.validateSave(JSON.parse(JSON.stringify(DQ.S)));DQ.ui.render(true);});assert.ok((await p.evaluate(()=>DQ.newUnlocks('crafting'))).some(x=>x.key===K),'survives save validation');
const row=p.locator('#view [data-do="taskselect"][data-b="craft_arrow_bronze"]');
if(!(await row.count())){const g=await p.evaluate(()=>DQ.recipeGroup(DQ.data.RECIPES.craft_arrow_bronze).g);const tab=p.locator(`#view [data-do="tab"][data-a="crafting"][data-b="${g}"]`);assert.ok(await tab.locator('.unlock-new-badge').count(),'its category tab carries the dot');await tab.click();await p.evaluate(()=>DQ.ui.render(true));}
assert.ok(await row.locator('.unlock-new-badge').count(),'its row carries the dot');
if(process.env.SHOT_DIR){fs.mkdirSync(process.env.SHOT_DIR,{recursive:true});await p.screenshot({path:process.env.SHOT_DIR+`/new-unlocks-${width}.png`});}
const before=await p.evaluate(()=>JSON.stringify([DQ.S.inv,DQ.S.coins,DQ.S.equip,DQ.act]));await row.click();assert.equal(await p.evaluate(()=>DQ.ui.taskChoice.crafting),'craft_arrow_bronze');
await p.waitForFunction(k=>!DQ.newUnlocks('crafting').some(x=>x.key===k),K);
assert.ok(!(await row.locator('.unlock-new-badge').count()),'its row dot clears');assert.equal(await p.locator('#skilldock .dk[data-a="crafting"] .unlock-new-badge').count(),(await p.evaluate(()=>DQ.newUnlocks('crafting').length))?1:0,'rail dot stays only while something in the skill is still new');
assert.equal(await p.evaluate(()=>JSON.stringify([DQ.S.inv,DQ.S.coins,DQ.S.equip,DQ.act])),before,'selecting spends/starts/equips nothing');assert.deepEqual(errors,[]);await p.close();}console.log('PASS routine unlocks: level note names them, no side card or panel, New dots on row, tab and rail until selected, at desktop/laptop');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
