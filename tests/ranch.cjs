/* The Beastmastery ranch: pens for owned beasts, a food shelf, feeding that trains, and the shed/field tabs. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({...(fs.existsSync(process.env.CHROMIUM_PATH||'/usr/bin/chromium')?{executablePath:process.env.CHROMIUM_PATH||undefined}:{}),headless:true,args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html');await p.locator('#t-new').click();await p.locator('#crname').fill('Ranch QA');await p.locator('#cr-go').click();await p.waitForTimeout(1200);
await p.evaluate(()=>{const Q=DQ,D=Q.data,S=Q.S;S.tut.hidden=true;for(const k of Object.keys(Q.skillLessons))S.tut.done['lesson:'+k]=true;S.settings.notify=false;S.settings.muted=true;S.settings.calm=true;for(const sk of D.SKILLS){S.unlocked[sk.id]=true;S.xp[sk.id]=D.XPF[35]+20;}S.coins=100000;S.inv={bread:30,cooked_herring:10};S.pets.owned.bond_wolf={bondXp:0,evolved:false,trainingUntil:0};S.pets.owned.bond_owl={bondXp:300,evolved:false,trainingUntil:0};Q.setPet('bond_wolf');Q.fxDirty();});
await p.waitForTimeout(3000);await p.evaluate(()=>{for(let i=0;i<10;i++)DQ.closeModal();});
await p.evaluate(()=>{DQ.ui.beastMode='beasts';DQ.go('beastmastery');DQ.ui.render(false);});await p.waitForTimeout(400);
assert.equal(await p.locator('.pen:not(.empty)').count(),2,'one pen per owned beast');
assert.ok(await p.locator('.pen.empty').count()>=1,'empty pens wait for more beasts');
assert.ok(await p.locator('.shelf-food').count()>=1,'food shelf lists what you carry');
assert.ok(await p.locator('.pen-flag').isVisible(),'companion pen is flagged');
const s0=await p.evaluate(()=>({xp:DQ.S.pets.owned.bond_wolf.bondXp,coins:DQ.S.coins,food:Object.values(DQ.S.inv).reduce((a,b)=>a+b,0)}));
await p.locator('.pen[data-id="bond_wolf"]').click();await p.waitForTimeout(200);
await p.locator('[data-do="beastfeed"]').click();await p.waitForTimeout(500);
const s1=await p.evaluate(()=>({xp:DQ.S.pets.owned.bond_wolf.bondXp,coins:DQ.S.coins,food:Object.values(DQ.S.inv).reduce((a,b)=>a+b,0),drills:(DQ.S.pets.drills.bond_wolf||[]).length}));
/* queued drills (13 Dec 2026): feeding queues a drill for one cooked food; its bond XP comes when it ends */
assert.equal(s1.xp,s0.xp,'nothing is paid until the drill ends');assert.equal(s1.coins,s0.coins,'drills cost no coins');assert.equal(s1.food,s0.food-1,'a drill uses one food');assert.equal(s1.drills,1,'one drill queued');
assert.ok(await p.locator('.pen.ps-drill[data-id="bond_wolf"]').count()===1,'pen shows the drill running');
assert.ok(await p.locator('.rs-drills [data-drill-end]').isVisible(),'the sheet counts the drill down');
for(let i=0;i<2;i++){await p.locator('[data-do="beastfeed"]').click();await p.waitForTimeout(250);}
assert.ok(await p.locator('[data-do="beastfeed"]').isDisabled(),'three drills fill the queue');
await p.evaluate(()=>{DQ.advanceWorld(DQ.DRILL.ms+10);});await p.waitForTimeout(300);
const s2=await p.evaluate(()=>({xp:DQ.S.pets.owned.bond_wolf.bondXp,drills:DQ.S.pets.drills.bond_wolf.length}));
assert.ok(s2.xp>s0.xp,'the first drill pays when it ends');assert.equal(s2.drills,2,'the next drill starts');
assert.ok(await p.locator('[data-do="beastfeed"]').isEnabled(),'a free place takes another drill');
/* wooden-trap fieldwork moved from the ranch to Hunting (16 Nov Hunting/Crafting slice): the ranch keeps its shed tab only */
/* captures replaced the Trapper's shed (26 Nov 2026): two tabs, Ranch and Capture */
await p.locator('.ranch-tabs [data-a="capture"]').click();await p.waitForTimeout(300);assert.ok(await p.locator('#view .lr-cats .capture-head').isVisible(),'capture tab opens');assert.equal(await p.locator('.ranch-tabs [data-a="field"], .ranch-tabs [data-a="shed"]').count(),0,'no shed or fieldwork tab on the ranch');
await p.locator('.ranch-tabs [data-a="ranch"]').click();await p.waitForTimeout(300);assert.ok(await p.locator('.pen-grid').isVisible(),'ranch tab returns');
assert.deepEqual(errors,[]);await b.close();console.log('PASS ranch: pens, shelf, feeding queues drills that pay as they end, ranch and capture tabs');})();
