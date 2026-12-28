/* World Life in the real page: the tower and museum pages,
   hidden recipes in the crafting menu, and the audio engine through fights and travel (no stacking).
   Needs a preview server: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/world-life.cjs */
const assert=require('node:assert/strict');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html');await p.locator('#t-new').click();await p.locator('#crname').fill('World');await p.locator('#cr-go').click();await p.waitForFunction(()=>window.DQ&&DQ.started&&document.querySelector('#title').hidden,null,{timeout:60000});/* started, not a fixed wait: first draws are slower under load */
await p.evaluate(()=>{const S=DQ.S,D=DQ.data;S.tut.prepareCombat=false;for(const k of Object.keys(S.xp))S.xp[k]=D.XPF[50];for(const s of D.SKILLS)S.unlocked[s.id]=true;S.coins=20000;S.hp=DQ.maxHp();S.inv.shrimp=60;S.inv.log_normal=60;S.settings.notify=false;for(const [id,pr] of Object.entries(D.PROJECTS))if(pr.town==='willowbrook')S.projects[id]=true;DQ.fxDirty();DQ.closeModal&&DQ.closeModal();});
const close=()=>p.evaluate(()=>{for(let i=0;i<4;i++)if(DQ.closeModal&&document.querySelector('.modal'))DQ.closeModal();});
/* museum and tower pages; a rumoured recipe is ??? and a learned one is makeable */
await p.evaluate(()=>{DQ.stopAct(true);DQ.go('museum');});await p.waitForTimeout(400);await close();
assert.ok(await p.locator('.mu-wing').count()>=5,'five wings');assert.ok(await p.locator('.mu-wing .mu-gives').first().innerText(),'wing bonus labelled');
await p.evaluate(()=>DQ.go('tower'));await p.waitForFunction(()=>document.querySelectorAll('.tw-floor').length>=5,null,{timeout:15000}).catch(()=>{});assert.ok(await p.locator('.tw-floor').count()>=5);assert.match(await p.locator('.tw-main .tag').innerText(),/\d+ \(you: \d+\)/i,'recommended strength shown (a sword and the level)');
await p.locator('.tw-floor.next [data-do="towerselect"]').click();/* click Enter only once the redraw after picking the floor has put it there: on a loaded machine a click on the old button was lost (27 Dec 2026) */
const nextId=await p.locator('.tw-floor.next [data-do="towerselect"]').getAttribute('data-a');await p.waitForFunction(id=>document.querySelector(`.tc-action [data-do="towerfight"][data-a="${id}"]`),nextId,{timeout:15000});
await p.locator(`.tc-action [data-do="towerfight"][data-a="${nextId}"]`).click();await p.waitForFunction(()=>DQ.ui.view==='combat'&&DQ.act&&DQ.act.id,null,{timeout:30000});assert.equal(await p.evaluate(()=>DQ.ui.view),'combat');assert.ok(await p.evaluate(()=>DQ.data.MON[DQ.act.id].tower.floor===1));
await p.evaluate(()=>{DQ.stopAct(true);DQ.hearRecipe('stonebread');DQ.ui.tab.cooking='Discovered recipes';DQ.go('cooking');});await p.waitForTimeout(500);await close();
assert.ok(await p.locator('.illustrated-card.locked[data-task-id="secret_stonebread"]').count()===1,'a rumour shows as a locked ??? card');assert.equal(await p.locator('[data-task-id="secret_hunters_feast"]').count(),0,'an unheard recipe is not listed');
await p.evaluate(()=>{DQ.learnRecipe('stonebread');DQ.grant('bread',2);DQ.grant('ore_coal',1);DQ.ui.render(false);});await p.waitForTimeout(300);await close();assert.equal(await p.locator('.illustrated-card.locked[data-task-id="secret_stonebread"]').count(),0,'once learned with discovered ingredients it is an ordinary recipe');
/* audio: start it, then fights, travel and tier changes; one bed at a time, timers bounded */
await p.evaluate(()=>{DQ.S.settings.music=true;DQ.S.settings.sfx=true;DQ.S.settings.ambience=true;DQ.musicStart();});await p.waitForTimeout(400);
const st=()=>p.evaluate(()=>Object.assign(DQ.audioStats(),{mode:DQ.audioState().mode,tier:DQ.audioState().tier}));
let a=await st();if(a.state!=='none'){assert.equal(a.town,'willowbrook');assert.equal(a.tier,'restored');const nodes=a.ambienceNodes;
 for(let i=0;i<4;i++){await p.evaluate(()=>{DQ.startAct('fight','chicken',{quiet:true});DQ.ambienceRefresh();});assert.equal((await st()).mode,'combat');await p.evaluate(()=>{DQ.stopAct(true);DQ.ambienceRefresh();});}
 a=await st();assert.equal(a.mode,'village');assert.equal(a.ambienceNodes,nodes,'fights never add or restart the bed');
 await p.evaluate(()=>{DQ.S.towns.mossbarrow={visited:true,boss:false};DQ.S.town='mossbarrow';DQ.ambienceRefresh();});a=await st();assert.equal(a.town,'mossbarrow');assert.ok(a.ambienceNodes<=nodes+2&&a.ambienceTimers<20,'travel crossfades without stacking');
 await p.evaluate(()=>{DQ.S.settings.ambience=false;DQ.ambienceRefresh();});assert.equal((await st()).ambienceNodes,0,'ambience off stops everything');}
assert.deepEqual(errs,[]);console.log('World Life browser checks passed');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
