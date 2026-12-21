/* All-page experience audit. Uses a fresh isolated browser profile. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
 const p=await b.newPage({ viewport: { width: 1920, height: 1080 } }),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/');await p.locator('#t-new').click();await p.locator('#crname').fill('Audit');await p.locator('#cr-go').click();
 await p.evaluate(()=>{DQ.paused=true;DQ.S.settings.muted=true;DQ.S.tut.hidden=true;});
 const pages=await p.evaluate(()=>[...new Set([...Object.keys(DQ.ui.V).filter(k=>!['gather','recipes','balance'].includes(k)),...DQ.data.SKILLS.map(s=>s.page)])]);
 let count=0;
 for(const progressed of [false,true]){
 if(progressed)await p.evaluate(()=>{for(const sk of DQ.data.SKILLS){DQ.S.xp[sk.id]=300000;DQ.S.unlocked[sk.id]=true;}DQ.S.coins=100000;DQ.fxDirty();});
 for(const [width,height]of [[1440,900],[1920,1080],[2560,1440],[3440,1440]])for(const theme of ['dark']){
 await p.setViewportSize({width,height});await p.evaluate(t=>{DQ.applyTheme();},theme);
 for(const page of pages){
 await p.evaluate(id=>DQ.go(id),page);
 const state=await p.evaluate(()=>({error:document.querySelector('#view').textContent.includes('Something went wrong'),overflow:document.documentElement.scrollWidth>innerWidth,duplicate:[...document.querySelectorAll('#subnav [data-do="go"]')].some(e=>(DQ.data.SK[e.dataset.a]&&e.dataset.a!=='exploration')||e.dataset.a==='brewery'),sidebar:[...document.querySelectorAll('.dk')].map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,text:e.querySelector('.dk-n').getBoundingClientRect().bottom,inner:e.querySelector('.dk-info').getBoundingClientRect().bottom};}),dockBottom:document.querySelector('.sidebar').getBoundingClientRect().bottom,dockScroll:getComputedStyle(document.querySelector('.sidebar')).overflowY,rail:innerHeight,topnav:document.querySelectorAll('#topnav .tnav').length,topfit:(()=>{const n=document.querySelector('#topnav');return n?n.scrollWidth<=n.clientWidth+1:false})()}));
 assert.equal(state.error,false,`${page} render`);assert.equal(state.overflow,false,`${page} ${width} ${theme} overflow`);
 if(width>860){assert.equal(state.duplicate,false,`${page} duplicate skill nav`);assert.ok(state.dockBottom<=state.rail+2,`${page} sidebar exceeds navigation`);assert.equal(state.dockScroll,'auto',`${page} shorter windows must allow skill scrolling`);assert.equal(state.topnav,6,`${page} top page menu (six places with Backpack, owner 5 Dec)`);assert.ok(state.topfit,`${page} ${width} top page menu fits`);for(const row of state.sidebar){/* 7 Dec 2026: rows go down to 28px (26 at Larger on a laptop) since the rail gained group headings; name and bar stay whole inside the row */assert.ok(row.inner<=row.bottom+0.5,`${page} sidebar content spills out of its row`);}}
 if(!progressed&&['hunting','exploration','enchanting','brewery'].includes(page))assert.doesNotMatch(await p.locator('#view').innerText(),/Hero level 99/);
 count++;
 }
 }
 }
 await p.setViewportSize({width:1440,height:900});await p.evaluate(()=>{DQ.applyTheme();DQ.go('fishing');});await p.waitForTimeout(900);await p.screenshot({path:'/tmp/idlewick-audit-skills.png'});
 await p.evaluate(()=>{DQ.ui.beastTab='monsters';DQ.go('bestiary');});await p.waitForTimeout(900);await p.screenshot({path:'/tmp/idlewick-audit-guide.png'});
 await p.evaluate(()=>DQ.go('combat'));await p.waitForTimeout(900);await p.screenshot({path:'/tmp/idlewick-audit-combat.png'});
 // Real unlock path and help on demand.
 /* Exercise both explicit Settings choices, independently of the browser automation default. */
 const earn=reveals=>p.evaluate(on=>{DQ.closeModal();DQ.S=DQ.newState('Unlock');DQ.S.settings.muted=true;DQ.S.settings.notify=true;DQ.S.settings.unlockRevealsChosen=true;DQ.S.settings.unlockReveals=on;DQ.S.stats.chop=20;/* 28 Nov 2026: Hunting is learned with three grain mash (a lure), not wooden traps */DQ.S.inv.grain_mash=3;for(const k of ['attack','strength','defence','hitpoints'])DQ.S.xp[k]=DQ.data.XPF[10];DQ.noteLog.length=0;DQ.checkActionUnlocks();return DQ.noteLog.filter(e=>/^unlock:/.test(e.o.key||'')).map(e=>e.o.key);},reveals);
 const quietUnlocks=await earn(false);assert.ok(quietUnlocks.length>0,'the earned unlock is recorded in the bell');assert.equal(await p.locator('.modal, #notes .skill-arrival').count(),0,'turning off reveals keeps unlocks in the bell');
 // Earn the skill away from its own page (owner, 18 Dec 2026: a system unlock waits for its page): the page stays
 // usable, the skill's rail row takes the dot, and the full moment plays when the player next opens Hunting.
 await p.evaluate(()=>DQ.go('overview'));
 await earn(true);await p.waitForTimeout(600);
 assert.ok((await p.evaluate(()=>DQ.waitingUnlocks())).includes('unlock:hunting'),'an off-page skill unlock waits for its page');
 assert.equal(await p.locator('.modal').count(),0,'an off-page unlock leaves the current page usable');
 /* a new hunter opens on the Beginner tier (the progressed pass above left a higher one picked; 21 Dec 2026: arrows never point at a locked tier) */
 await p.evaluate(()=>{DQ.ui.huntTier=undefined;delete DQ.ui.taskChoice.hunting;DQ.go('hunting');});
 await p.locator('.modal.unlock-moment').waitFor({timeout:5000});
 assert.match(await p.locator('.modal.unlock-moment').innerText(),/New skill[\s\S]*Hunting/);
 await p.locator('.modal.unlock-moment').getByText('Later').click();
 await p.waitForFunction(()=>!document.querySelector('.modal'),null,{timeout:5000});
 /* the first visit points at the page's controls with arrows once the moment has gone (owner, 19 Dec 2026) */
 await p.locator('.fv-tips .fv-tip').first().waitFor({timeout:5000});
 assert.match(await p.locator('.fv-tips').innerText(),/Pick an animal/);
 /* Help opens the full guide whenever the player wants it */
 await p.locator('[data-do="pagehelp"]').click();
 assert.match(await p.locator('.modal').innerText(),/Hunting help/);
 await p.evaluate(()=>{DQ.closeModal();DQ.go('overview');DQ.go('hunting');});await p.waitForTimeout(400);
 assert.equal(await p.locator('.modal').count(),0,'revisiting Hunting stays quiet once its moment has been seen');
 assert.deepEqual(errors,[]);console.log(`PASS ${count} page/state/theme/viewport combinations; sidebar fit, unlocks and on-demand help.`);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
