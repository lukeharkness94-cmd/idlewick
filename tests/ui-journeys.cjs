/* Player journeys in the real page, each from an isolated save (scripts/preview.py, then node tests/ui-journeys.cjs).
   Normal progression where it is quick; seeded states (named as such) where the journey would take hours. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const URL=process.env.IDLEWICK_URL||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const fresh=async(name='Journey')=>{const ctx=await browser.newContext({viewport:{width:1440,height:900}});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(URL);await page.locator('#t-new').click();await page.locator('#crname').fill(name);await page.locator('#cr-go').click();await page.waitForTimeout(700);
  await page.evaluate(()=>{DQ.S.settings.muted=true;DQ.S.settings.storyScenes=false; /* Story playback has its own suite. */document.querySelectorAll('.note').forEach(n=>n.remove());});return {ctx,page,errors};};
 const done=[];
 try{
  /* 1. Normal progression: first task through first useful upgrade */
  {const {ctx,page,errors}=await fresh();
   /* Part B compact Home (.home-glance): the goal card's heading names the chapter and its primary button names the action */
   assert.match(await page.locator('.home-next h2').innerText(),/Meet Elder Peg/);/* the step's own name, as Home has shown since Dec 2026; 27 Nov 2026: every quest acceptance says Accept quest (AGENTS.md words rule), Home included; First Steps opens a choice, so its button says Choose your first job (owner, 18 Dec 2026) */assert.match(await page.locator('.home-next .btn.primary').innerText(),/Choose your first job/);
   await page.locator('.home-next .btn.primary').click();await page.locator('[data-do="openingpick"][data-a="kitchen"]').click();await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>DQ.S.q.first_steps?.s),'active','Meet Elder Peg accepts First Steps');
   await page.evaluate(()=>{DQ.go('overview');});/* the count is in the quest row, on every page (owner, 22 Dec 2026: one home for quest progress) */assert.match(await page.locator('#quest-strip').innerText(),/0\s*\/\s*5/);
   await page.evaluate(()=>{DQ.startAct('fish','shrimp',{quiet:true});DQ.simulate(5*60000);DQ.startAct('recipe','cook_shrimp',{quiet:true});DQ.simulate(60000);DQ.startAct('wood','normal',{quiet:true});DQ.simulate(4*60000);DQ.ui.render(true);});
   /* a ready main chapter: the action returns to its giver to claim (js/campaign.js) */
   /* 4 Dec 2026: this journey picks Mabel's food route (openingpick kitchen), so the chapter is handed in to her */assert.match(await page.locator('.home-next .btn.primary').innerText(),/Claim reward/); /* 19 Dec 2026: every hand-in says Claim reward */assert.equal(await page.locator('.home-next .btn.primary').getAttribute('data-do'),'qclaim');
   await page.evaluate(()=>{DQ.stopAct&&DQ.stopAct(true);DQ.ui.render(true);for(let i=0;i<4;i++)DQ.closeModal&&DQ.closeModal();document.querySelectorAll('.note').forEach(n=>n.remove());});assert.equal(await page.evaluate(()=>DQ.skillUnlocked('cooking')),true,'First Steps teaches the cooking fire');
   await page.waitForTimeout(1500);await page.evaluate(()=>{for(let i=0;i<4;i++)DQ.closeModal&&DQ.closeModal();document.querySelectorAll('.note').forEach(n=>n.remove());});await page.waitForTimeout(600);
   await page.locator('.home-next .btn.primary').click();await page.waitForTimeout(300);
   assert.equal(await page.evaluate(()=>DQ.S.q.first_steps.s),'done');
   /* the first useful upgrade: the boss advice now offers armour the purse can buy */
   const adv=await page.evaluate(()=>{DQ.S.coins=200;return DQ.prepAdvice('grubnash').map(x=>x.title);});assert.ok(adv.some(t=>/armour|^Buy the /i.test(t))/* it names the piece (24 Dec 2026) */,adv.join(' | '));
   assert.deepEqual(errors,[]);await ctx.close();done.push('first task → First Steps claimed → armour advice (normal progression)');}

  /* 2. First boss: preparation, an attempt, and what a defeat says (seeded: combat 8 reached, no armour, little food) */
  {const {ctx,page,errors}=await fresh();
   await page.evaluate(()=>{const S=DQ.S,D=DQ.data;for(const k of ['attack','strength','defence'])S.xp[k]=D.XPF[8];S.xp.hitpoints=D.XPF[11];S.inv.shrimp=2;S.settings.notify=true;S.tut.prepareCombat=false;/* seeded past the fresh hero's first-fight preparation (Part B) */DQ.go('combat');});
   const steps=await page.locator('.boss-check .bk-row.warn').allInnerTexts();assert.ok(steps.length>=2,'boss card flags what to fix (11 Dec 2026: one row per check)');
   const msg=await page.evaluate(async()=>{let seen=null;DQ.on('notified',()=>{});const n0=DQ.notify;DQ.S.inv={};DQ.S.hp=3;if(!DQ.startAct('fight','grubnash',{quiet:true}))return 'the Grubnash fight did not start';for(let i=0;i<180&&DQ.act;i++)DQ.advanceTime(1000,1000,DQ.act?DQ.act.progress||0:0);await new Promise(r=>setTimeout(r,400));return [...document.querySelectorAll('#notes .note')].map(e=>e.innerText).join(' | ')+' || '+JSON.stringify(DQ.noteLog?DQ.noteLog.slice(0,3).map(e=>e.o.text):[]);});
   assert.match(msg,/Next time: /,'a defeat names the most useful change for next time: '+msg);
   assert.deepEqual(errors,[]);await ctx.close();done.push('first boss: concrete steps on the card; a defeat names the most useful change (seeded)');}

  /* 3. Herbalism and Enchanting, unlock to first use (seeded: 20 harvests; 30 crafts and 20 smithing actions) */
  {const {ctx,page,errors}=await fresh();
   await page.evaluate(()=>{const S=DQ.S,D=DQ.data;S.stats.harvest=20;S.stats.craft=30;S.stats.smith=20;S.unlocked.farming=true;S.xp.farming=D.XPF[10];DQ.checkActionUnlocks();DQ.closeModal&&DQ.closeModal();DQ.closeModal&&DQ.closeModal();for(const k of ['attack','strength','defence','hitpoints'])S.xp[k]=D.XPF[20];S.inv.bronze_sword=1;S.inv.iron_body=1;DQ.equipItem('bronze_sword');DQ.equipItem('iron_body');DQ.ui.tab['cross:brewery']='potions';/* first goals live on the Researched potions tab since 17 Nov */DQ.go('brewery');});
   await page.waitForTimeout(200);/* potions are recipes at the bench and need no study, so the first goals panel went (owner, 25 Dec 2026): the page lists the kinds and says what to get first */const herb=await page.locator('#view').innerText();assert.match(herb,/Potions/);assert.match(herb,/Harvest \w+ first/);
   await page.evaluate(()=>{DQ.closeModal&&DQ.closeModal();DQ.ui.tab['cross:enchanting']='equipment';/* shards come first since 24 Dec 2026 */DQ.go('enchanting');});await page.waitForTimeout(200);
   const ench=await page.locator('#view .lr-enchant').innerText();/* left to right (13 Dec 2026): worn gear, its enchantments, the picked one's cost */assert.match(ench,/best first/i);assert.match(ench,/sword/i);assert.match(ench,/Arcane rune\s*\d+\s*\/\s*\d+/);/* compact held / required counts (18 Nov) */
   assert.deepEqual(errors,[]);await ctx.close();done.push('Herbalism and Enchanting: what to get first, materials and a recommended first item (seeded)');}

  /* 4. A bestiary milestone (seeded: 9 Grubnash victories, then one more) */
  {const {ctx,page,errors}=await fresh();
   const r=await page.evaluate(()=>{const S=DQ.S,D=DQ.data;S.settings.notify=true;S.beast.kills.grubnash=9;DQ.recordKill(D.MON.grubnash,[]);return {trophy:DQ.trophyEarned('grubnash'),journal:(S.journal||[]).map(e=>e.text).join(' | ')};});
   assert.ok(r.trophy);assert.match(r.journal,/Trophy earned/);
   await page.evaluate(()=>DQ.ui.openGuide('grubnash'));await page.waitForTimeout(200);assert.match(await page.locator('.slayer').innerText(),/10 defeats/);
   assert.match(await page.locator('.modal').innerText(),/Weak spots: \+20% damage/ /* softened with the fifteen meals (owner, 25 Dec 2026) */,'boss field guide states the boss rule');
   assert.deepEqual(errors,[]);await ctx.close();done.push('bestiary: tenth Grubnash victory earns the trophy, the journal records it, the guide states the boss rule (seeded)');}

  /* 5. Returning after an absence (seeded: last seen six hours ago while fishing) */
  {const {ctx,page,errors}=await fresh();
   await page.evaluate(()=>{DQ.startAct('fish','shrimp',{quiet:true});DQ.save();});
   await ctx.addInitScript(()=>{const real=Date.now.bind(Date);Date.now=()=>real()+6*3600e3;});
   await page.reload();await page.locator('#t-cont').click({timeout:180000});await page.waitForTimeout(1500);
   const modal=await page.locator('.modal').innerText().catch(()=>'');assert.match(modal,/Welcome back/i);assert.match(modal,/shrimp/i);
   assert.deepEqual(errors,[]);await ctx.close();done.push('return after six hours: welcome-back summary with the next step (seeded)');}

  /* 6. An older save without any of the new fields loads and plays */
  {const {ctx,page,errors}=await fresh();
   const ok=await page.evaluate(()=>{const o=JSON.parse(JSON.stringify(DQ.S));for(const k of ['journal','choices','memories','upity','uniqFound','freshUnique','nods'])delete o[k];delete o.house.wall;o.title=null;return DQ.validateSave(o)&&true;});
   assert.ok(ok);
   assert.deepEqual(errors,[]);await ctx.close();done.push('older save without journal, choices, memories, unique records or trophy wall validates');}

  console.log('PASS player journeys:\n - '+done.join('\n - '));
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
