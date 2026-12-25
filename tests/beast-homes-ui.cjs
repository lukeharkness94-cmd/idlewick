/* The beasts' homes in the browser (js/beast_homes.js; owner, 25 Dec 2026: "Who goes out"; it was the ranch, one pen a
   beast): who's at home and who's picked, a drill, the row over pens and homes, sending one out, building a home, one
   button that collects the lot, still under calm, and it fits every window. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html');await p.locator('#t-new').click();await p.locator('#crname').fill('Ranch QA');await p.locator('#cr-go').click();await p.waitForTimeout(1200);
await p.evaluate(()=>{const Q=DQ,D=Q.data,S=Q.S;S.tut.hidden=true;for(const k of Object.keys(Q.skillLessons))S.tut.done['lesson:'+k]=true;S.settings.notify=false;S.settings.muted=true;S.settings.reduceFx=true;for(const sk of D.SKILLS){S.unlocked[sk.id]=true;S.xp[sk.id]=D.XPF[35]+20;}S.coins=100000;S.inv={bread:30,cooked_herring:10};S.pets.owned.bond_wolf={bondXp:0,evolved:false,trainingUntil:0};S.pets.owned.bond_owl={bondXp:300,evolved:false,trainingUntil:0};Q.setPet('bond_wolf');Q.fxDirty();});
await p.waitForTimeout(3000);await p.evaluate(()=>{for(let i=0;i<10;i++)DQ.closeModal();});
await p.evaluate(()=>{DQ.ui.beastMode='beasts';DQ.go('beastmastery');DQ.ui.render(false);});await p.waitForTimeout(400);
assert.equal(await p.locator('.home-beast').count(),2,'both beasts are at home');
assert.match(await p.locator('.home-sign[data-for="bond_wolf"]').innerText(),/With you/,'the companion says so');
assert.match(await p.locator('.hb-food').innerText(),/Food/,'one food box');
const s0=await p.evaluate(()=>({xp:DQ.S.pets.owned.bond_wolf.bondXp,coins:DQ.S.coins,food:Object.values(DQ.S.inv).reduce((a,b)=>a+b,0)}));
await p.locator('.home-beast[data-a="bond_wolf"]').click({position:{x:20,y:20}}).catch(()=>p.evaluate(()=>DQ.ui.DO.beastselect('bond_wolf')));await p.waitForTimeout(200);
await p.locator('[data-do="beastfeed"]').click();await p.waitForTimeout(500);
const s1=await p.evaluate(()=>({xp:DQ.S.pets.owned.bond_wolf.bondXp,coins:DQ.S.coins,food:Object.values(DQ.S.inv).reduce((a,b)=>a+b,0),drills:(DQ.S.pets.drills.bond_wolf||[]).length}));
/* queued drills (13 Dec 2026): feeding queues a drill for one cooked food; its bond XP comes when it ends */
assert.equal(s1.xp,s0.xp,'nothing is paid until the drill ends');assert.equal(s1.coins,s0.coins,'drills cost no coins');assert.equal(s1.food,s0.food-1,'a drill uses one food');assert.equal(s1.drills,1,'one drill queued');
assert.ok(await p.locator('.rs-drills [data-drill-end]').isVisible(),'the sheet counts the drill down');
for(let i=0;i<2;i++){await p.locator('[data-do="beastfeed"]').click();await p.waitForTimeout(250);}
assert.ok(await p.locator('[data-do="beastfeed"]').isDisabled(),'three drills fill the queue');
await p.evaluate(()=>{DQ.advanceWorld(DQ.DRILL.ms+10);});await p.waitForTimeout(300);
const s2=await p.evaluate(()=>({xp:DQ.S.pets.owned.bond_wolf.bondXp,drills:DQ.S.pets.drills.bond_wolf.length}));
assert.ok(s2.xp>s0.xp,'the first drill pays when it ends');assert.equal(s2.drills,2,'the next drill starts');
assert.ok(await p.locator('[data-do="beastfeed"]').isEnabled(),'a free place takes another drill');
/* captures replaced the Trapper's shed (26 Nov 2026): two tabs, The yard and Capture */
await p.locator('.ranch-tabs [data-a="capture"]').click();await p.waitForTimeout(300);assert.ok(await p.locator('#view .lr-cats .capture-head').isVisible(),'capture tab opens');assert.equal(await p.locator('.ranch-tabs button').count(),2);
await p.locator('.ranch-tabs [data-a="yard"]').click();await p.waitForTimeout(300);assert.ok(await p.locator('.stand-scene-home').isVisible(),'the yard returns');
/* the row over the farm's pens and the beasts' homes */
await p.evaluate(()=>{const Q=DQ,S=Q.S;S.farm.pensBought=2;S.farm.animals=[{id:'hen',t:0,stored:2,happy:0,name:'Dot',pen:0}];for(const id of ['thimblefox','bellhare','chimehorn','kelpie','cockatrice'])S.pets.owned['wild_'+id]={bondXp:0};S.homes={built:['meadow'],pick:{},at:{}};S.coins=5000;Q.settleHomes();Q.paused=true;DQ.ui.DO.homego('meadow');});await p.waitForTimeout(400);
const texts=()=>p.locator('.yard-tabs .btn').allInnerTexts();assert.equal((await texts()).length,2+5,'two pens and five homes');assert.match((await texts()).join('|'),/Coop\s+2 ready.*The meadow.*The crag|Coop\s+2 ready.*The crag.*The meadow/s);
assert.equal(await p.locator('.home-beast').count(),2,'the hoofed ones live in the meadow');assert.match(await p.locator('.home-sign[data-for="wild_kelpie"]').innerText(),/Goes out for you/);
await p.evaluate(()=>DQ.ui.DO.beastselect('wild_chimehorn'));await p.waitForTimeout(200);const out=p.locator('[data-do="beastout"]');assert.match(await out.innerText(),/in the kelpie’s place/);await out.click();await p.waitForTimeout(250);assert.deepEqual(await p.evaluate(()=>DQ.homeOut('meadow')),['wild_chimehorn'],'one goes out at this level, the one you say');
/* one button takes the lot, the hen's eggs too */
await p.evaluate(()=>{DQ.S.gameTime+=2*DQ.PEN_MS+1000;DQ.ui.upd();});const iron=await p.evaluate(()=>[DQ.have('ore_iron'),DQ.have('egg'),DQ.yardReady()]);assert.ok(iron[2]>=10,'something of everybody’s: '+iron);await p.locator('[data-do="yardcollect"]').click();await p.waitForTimeout(400);assert.deepEqual(await p.evaluate(()=>[DQ.have('ore_iron'),DQ.have('egg')>=2,DQ.yardReady()]),[iron[0]+8,true,0]);assert.ok(await p.locator('[data-do="yardcollect"]').isDisabled());
/* a home to build: nothing is spent while something's short, then it's paid for once and they move in */
await p.locator('[data-do="homego"][data-a="crag"]').click();await p.waitForTimeout(250);const build=p.locator('[data-do="homebuild"]');assert.ok(await build.isDisabled(),'not without the planks');await p.evaluate(()=>{const c=DQ.data.HOME.crag.cost;for(const k in c)if(k!=='coins')DQ.S.inv[k]=c[k];DQ.ui.render(false);});await build.click();await p.waitForTimeout(400);
assert.ok(await p.evaluate(()=>DQ.homeBuilt('crag')&&DQ.S.coins===3500&&DQ.homeOut('crag')[0]==='wild_cockatrice'));assert.equal(await p.locator('.home-beast').count(),2,'the cockatrice moves in, and the owl with it');
/* a pen's tab opens that pen on the farm, and a home's tab comes back */
await p.locator('.yard-tabs [data-do="farmpen"][data-a="1"]').click();await p.waitForTimeout(300);assert.deepEqual(await p.evaluate(()=>[DQ.ui.view,DQ.ui.farmPen]),['farming',1]);assert.equal(await p.locator('.yard-tabs .btn').count(),7,'the same row');await p.locator('.yard-tabs [data-do="homego"][data-a="meadow"]').click();await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>DQ.ui.view),'beastmastery');
/* still under calm; walking about without it; and it all fits */
const at=()=>p.evaluate(()=>[...document.querySelectorAll('.home-beast')].map(e=>e.style.transform).join());const a0=await at();await p.waitForTimeout(900);assert.equal(await at(),a0,'nobody moves under calm');await p.evaluate(()=>{DQ.S.settings.reduceFx=false;document.documentElement.classList.remove('calm');DQ.ui.render(true);});let moved=false;const base=await at();for(let i=0;i<40&&!moved;i++){await p.waitForTimeout(250);moved=await at()!==base;}assert.ok(moved,'they wander');
for(const [w,h] of [[1920,1080],[1440,900],[1280,800],[1216,740]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(350);const f=await p.evaluate(()=>{const v=document.querySelector('#view'),sc=document.querySelector('.stand-scene-home').getBoundingClientRect(),cut=[...document.querySelectorAll('#view button:not(.home-beast)')].filter(e=>e.offsetHeight&&(e.getBoundingClientRect().bottom>innerHeight+1||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.textContent.trim().slice(0,30)),out=[...document.querySelectorAll('.home-beast img')].filter(e=>{const r=e.getBoundingClientRect();return r.left<sc.left-40||r.right>sc.right+40||r.bottom>sc.bottom+2;}).length,feet=sc.bottom<=innerHeight;return{wide:v.scrollWidth>v.clientWidth+1,cut,out,feet};});assert.deepEqual(f,{wide:false,cut:[],out:0,feet:true},w+' '+JSON.stringify(f));}
assert.deepEqual(errors,[]);await b.close();console.log('PASS the beasts’ homes: who goes out, drills, one row and one Collect, building, still under calm, fits four windows');})();
