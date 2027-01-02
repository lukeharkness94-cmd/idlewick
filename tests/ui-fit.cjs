/* One-screen fit: at a 1440 x 900 laptop window the left column shows every skill without
   scrolling, and activity pages keep the action panel still while only the list of choices scrolls.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/ui-fit.cjs */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(process.env.INTEGRATION_CANDIDATE)await p.addInitScript(()=>window.__IDLEWICK_INTEGRATION_TEST__=true);await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html');
  await p.locator('#t-new').click();await p.locator('#crname').fill('Fit');await p.locator('#cr-go').click();await p.waitForTimeout(700);
  await p.evaluate(()=>{for(const sk of Object.keys(DQ.S.xp)){DQ.S.xp[sk]=30000;DQ.S.unlocked[sk]=true;}DQ.S.tut.hidden=true;DQ.S.settings.notify=false;DQ.fxDirty();DQ.ui.renderDock();DQ.closeModal&&DQ.closeModal();});
  for(const [w,h] of [[1440,900]]){
   await p.setViewportSize({width:w,height:h});
   for(const running of [false,true]){
    await p.evaluate(r=>{DQ.go('mining');DQ.closeModal&&DQ.closeModal();if(r&&!DQ.act){const b=document.querySelector('#view [data-do="act"]');b&&b.click();}if(!r&&DQ.act)DQ.stopAct();DQ.ui.renderHud();},running);
    /* wait for the page to settle (13 Dec 2026: a fixed 1.3 s was too short on a busy machine, where a task's start
       redraws the page again a second or more later): the mining page, the task in the state asked for, and the action
       panel and list unchanged over five polls */
    await p.waitForFunction(r=>{const s=document.querySelector('.workspace-focus'),l=document.querySelector('.illustrated-choices');if(DQ.ui.view!=='mining'||!s||!l||!!DQ.act!==r)return false;
     const sig=[s.getBoundingClientRect().top,l.scrollHeight,innerWidth,innerHeight].join();if(window.__fitSig!==sig){window.__fitSig=sig;window.__fitN=0;return false;}return ++window.__fitN>=5;},running,{timeout:60000,polling:100});
    const m=await p.evaluate(()=>{const sb=document.querySelector('.sidebar'),list=document.querySelector('.illustrated-choices'),stage=document.querySelector('.workspace-focus');
     return {rows:document.querySelectorAll('#skilldock .dk').length,combat:document.querySelectorAll('#combatnav .cg-tile').length,side:sb.scrollHeight<=sb.clientHeight+1,doc:document.documentElement.scrollHeight<=innerHeight+1,list:list.scrollHeight>list.clientHeight,listScroll:getComputedStyle(list).overflowY,stageTop:stage.getBoundingClientRect().top};});
    assert.equal(m.rows,17,'every skill in the left column (Athleticism joined them, 4 Dec 2026)');assert.equal(m.combat,3,'Melee, Ranged and Magic in the Combat group; Defence and Health are attributes on the Combat page (4 Dec)');
    assert.ok(m.side,`${w}x${h} left column fits without scrolling (running=${running})`);
    assert.ok(m.doc,`${w}x${h} the page itself does not scroll on an activity page`);
    assert.equal(m.listScroll,'auto',`${w}x${h} the list of choices scrolls inside its panel when it is long`);
    /* measured either side of the scroll in one step, so a redraw can't come between them */
    const still=await p.evaluate(()=>{const s=document.querySelector('.workspace-focus'),l=document.querySelector('.illustrated-choices'),before=s.getBoundingClientRect().top;l.scrollTop=l.scrollHeight;return {before,after:s.getBoundingClientRect().top,moved:l.scrollTop>0};});
    if(m.list)assert.ok(still.moved,`${w}x${h} the list scrolled`); /* a list that fits its panel has nothing to scroll */
    assert.equal(still.after,still.before,'the action panel stays still while the list scrolls');
   }
  }
  await p.evaluate(()=>{DQ.stopAct(true);DQ.paused=true;});
  /* every desktop page: the window itself never scrolls; Quests is a list beside the selected quest */
  await p.setViewportSize({width:1440,height:900});
  for(const page of ['overview','activity','journal','quests','people','combat','bestiary','map','exploration','projects','house','houses','hirelings','character','tools','bank','skillsummary','mastery','achievements','museum','tower','shop','hunting','magic','brewery','enchanting','research','settings']){
   await p.evaluate(v=>{DQ.go(v);DQ.closeModal&&DQ.closeModal();},page);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),`${page}: the window does not scroll`);
  }
  /* Combat: the fight, the fighting style and the creatures stay on screen; everything else scrolls beneath */
  await p.evaluate(()=>{DQ.go('combat');DQ.closeModal&&DQ.closeModal();});await p.waitForTimeout(1300);
  const vis=sel=>p.locator(sel).first().evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight-30&&r.height>20;});
  for(const sel of ['.ready-line','.encounter-arena','.combat-abils','.combat-food'])assert.ok(await vis(sel),`combat: ${sel} on screen`);
  /* 7 Dec 2026 (owner, option 3): on a page under 1600 x 1000 design px the fighter's journal slides out over the stage
     from "Your fighter" instead of taking a column; open, it is on screen with its Stats tab one click away */
  if(await p.locator('#view .cwj-toggle').isVisible()){assert.equal(await p.locator('#view .combat-targets').evaluate(e=>getComputedStyle(e).visibility),'hidden','the journal waits off the stage until it is asked for');await p.locator('#view .cwj-toggle').click();await p.waitForTimeout(350);}
  assert.ok(await vis('.combat-targets')&&await p.locator('#view .combat-targets').evaluate(e=>getComputedStyle(e).visibility==='visible'&&e.getBoundingClientRect().left>=0),'combat: the fighter journal on screen');
  await p.locator('#view .cwj-tabs [data-a="stats"]').click();assert.ok(await vis('.style-strip'),'combat: .style-strip on the Stats tab');
  await p.locator('#view .cwj-tabs [data-a="gear"]').click();if(await p.locator('#view .cwj-close').isVisible())await p.locator('#view .cwj-close').click();
  /* what you act on is on screen: each combat skill's level on the style strip, ability slots and food beneath it */
  assert.ok(await p.locator('.style-strip [data-b="lvl:attack"], .style-strip [data-b^="lvl:"]').count()>=3,'combat skill levels on the style strip');
  /* with nothing slotted the panel shows one line (Auto picks, or the first ability's level) in place of empty tiles (7 Dec 2026) */
  assert.ok(await p.locator('.combat-abils :is(.ab-tile,.ab-none,.ab-next)').count()>=1,'ability slots on screen');assert.ok(await p.locator('.combat-food [data-do="autoeat"]').count()===1,'food settings on screen');
  assert.equal(await p.locator('.combat-col').evaluate(e=>getComputedStyle(e).display),'none','the full combat panels stay as pop-up sources');
  assert.equal(await p.locator('.combat-side').evaluate(e=>getComputedStyle(e).display),'none','preparation, boss and loot live in pop-ups');
  for(const key of ['skills','abilities','prep','boss','loot']){if(key==='skills')await p.evaluate(()=>{DQ.ui.DO.cwjslide(1);DQ.ui.DO.cwjtab('stats');});await p.locator(`[data-do="combatmore"][data-a="${key}"]`).first().click();if(key==='skills')await p.evaluate(()=>{DQ.ui.DO.cwjslide(0);DQ.ui.DO.cwjtab('gear');});assert.equal(await p.locator('.modal .combat-pop .panel, .modal .combat-pop .intel').count()>0,true,`${key} pop-up`);await p.evaluate(()=>DQ.closeModal());}
  await p.evaluate(()=>{DQ.ui.questTab='upcoming';DQ.go('quests');});
  assert.ok(await p.locator('.qlist .qrow').count()>1,'quest list rows');assert.equal(await p.locator('.qdetail .quest').count(),1,'one quest in full');
  /* readability floor: desktop scaling never drops below 85%, and no visible text renders under 11 screen pixels */
  await p.setViewportSize({width:1440,height:900});
  assert.ok(await p.evaluate(()=>DQ.zoom>=0.85),'desktop zoom keeps a readability floor');
  for(const page of ['overview','quests','people','combat','fishing','smithing','character','shop','house','research']){
   await p.evaluate(v=>{DQ.go(v);DQ.closeModal&&DQ.closeModal();},page);await p.waitForTimeout(120);
   const small=await p.evaluate(()=>{for(const el of document.querySelectorAll('#app *')){if(el.closest('svg'))continue;if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1))continue;const r=el.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue;const fs=parseFloat(getComputedStyle(el).fontSize)*DQ.zoom;if(fs<10.9)return (el.className||el.tagName)+' '+fs.toFixed(1)+'px: '+el.textContent.trim().slice(0,30);}return '';});
   assert.equal(small,'',`${page}: readable text at 1440x900`);
  }
  await p.evaluate(()=>{DQ.go('combat');DQ.closeModal&&DQ.closeModal();});
  /* nothing is picked until the player picks it, and danger and food follow that pick (owner, 1 Jan 2027) */
  assert.match(await p.locator('.ready-line').innerText(),/Pick a creature to see how long|No food packed/);
  await p.locator('#view .cw-creature-choice').first().click();await p.waitForTimeout(200);
  assert.ok(await p.locator('.ready-line .rl-i').count()>=2,'the ready line shows danger, food and gear at a glance');
  /* with every ability unlocked, the ability panel, the fighting style and food are whole on screen at 1440x900: nothing to act on sits in a scroll */
  const fitAll=await p.evaluate(async()=>{const D=DQ.data;for(const k of ['attack','strength','defence','hitpoints','ranged','magic'])DQ.S.xp[k]=D.XPF[70];DQ.S.inv.shrimp=5;DQ.S.inv.bread=5;DQ.ui.render(true);await new Promise(r=>setTimeout(r,200));
    const ar=document.querySelector('.encounter-arena').getBoundingClientRect(),inside=[...document.querySelectorAll('#av-you .cm-fighter,#av-foe .cm-fighter')].every(i=>{const r=i.getBoundingClientRect();return r.bottom<=ar.bottom+1&&r.bottom>=ar.top+ar.height*.5&&r.left>=ar.left-1;});/* fighters are drawn at their real size (owner, 28 Nov 2026): a towering boss may be cropped at its back or crown, but every fighter stands on the stage's ground */if(!inside)return ['fighters outside the stage rl'+Math.round(document.querySelector('.ready-line').getBoundingClientRect().height)+' hud'+Math.round(document.querySelector('.combat-hud').getBoundingClientRect().height)+' abil'+Math.round(document.querySelector('.combat-abils').scrollHeight)+' train'+Math.round(document.querySelector('.hud-train').scrollHeight)+' food'+Math.round(document.querySelector('.combat-food').scrollHeight)+' '+Math.round(ar.top)+'-'+Math.round(ar.bottom)+' '+[...document.querySelectorAll('#av-you img,#av-foe img')].map(i=>{const r=i.getBoundingClientRect();return Math.round(r.top)+'-'+Math.round(r.bottom)}).join(',')];
    return ['.combat-abils','.combat-food','.ready-line'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return r.bottom<=innerHeight+1&&e.scrollHeight<=e.clientHeight+2?'':s+' '+Math.round(r.bottom)+'/'+innerHeight+' sh'+e.scrollHeight+'/'+e.clientHeight;}).filter(Boolean);});
  assert.deepEqual(fitAll,[],'combat actions fully on screen at 1440x900: '+fitAll.join('; '));
  /* Where to fight: with a quest target, two areas, two challenges and the boss (Mossbarrow, the fullest town), every
     destination and its button is whole inside the column at 1440x900: the column never scrolls and clips nothing */
  const where=await p.evaluate(async()=>{const S=DQ.S,D=DQ.data;S.towns.willowbrook.boss=true;S.towns.mossbarrow={visited:true,boss:false};S.town='mossbarrow';const q=D.QM.mb_gnarlroot;S.q[q.id]={s:'active',p:q.obj.map(()=>0)};DQ.fxDirty();DQ.go('combat');DQ.ui.render(true);for(let i=0;i<6;i++)DQ.closeModal();await new Promise(r=>setTimeout(r,400));
    /* 20 Nov (owner): areas, creatures and the quest target live in the stage's Where to fight window; challenges and the boss in the column */
    const col=document.querySelector('.combat-targets'),next=document.querySelector('.cw-next'),win=document.querySelector('.cw-window'),inside=(box,sel)=>{const cr=box.getBoundingClientRect();return [...box.querySelectorAll(sel)].filter(e=>e.offsetWidth).filter(e=>{const r=e.getBoundingClientRect();return r.bottom>Math.min(cr.bottom,innerHeight)+1||r.right>cr.right+1||r.top<cr.top-1;}).map(e=>(e.className||e.tagName).toString().slice(0,24));};
    const bad=[...inside(col,'button'),...(next?inside(next,'button,.wh-mini,.boss-foot'):['no next panel']),...(win?inside(win,'button,.cw-area,.cw-mon,.cw-quest'):['no window'])];
    return {bad,scroll:Math.max(col.scrollHeight-col.clientHeight,win?win.scrollHeight-win.clientHeight:0),areas:win?win.querySelectorAll('.cw-area [data-do="huntarea"]').length:0,heads:win?win.querySelectorAll('.cw-mon').length:0,minis:document.querySelectorAll('.combat-x .wh-mini').length,quest:win?win.querySelectorAll('.cw-quest').length:0,boss:document.querySelectorAll('.combat-x .boss-foot').length};});
  assert.deepEqual(where.bad,[],'where to fight: everything inside the column '+JSON.stringify(where));assert.ok(where.scroll<=2,'where to fight never scrolls '+JSON.stringify(where));
  assert.ok(where.areas===2&&where.heads>=8&&where.minis===2&&where.quest===1&&where.boss===1,'areas, creatures, challenges, quest target and boss all present '+JSON.stringify(where));
  assert.deepEqual(errors,[]);
  /* wide and ultrawide screens: the world map (legend and region list included), Inventory with its preparations and
     the clickable village all sit inside the window */
  for(const [w,h] of [[1920,1080],[2560,1080],[3440,1440]]){
   await p.setViewportSize({width:w,height:h});
   for(const [page,sel] of [['map','.mappanel .region-list'],['character','.loadouts'],['projects','.village-pan']]){ /* the Village pans (5 Dec 2026): its window, not the whole-scale scene inside it, sits on screen */
    await p.evaluate(g=>{DQ.closeModal&&DQ.closeModal();DQ.go(g);},page);await p.waitForTimeout(800); // Let staggered page-entry transforms finish before measuring scroll bounds.
    const r=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect(),v=document.getElementById('view');return {bottom:b.bottom,vh:innerHeight,doc:document.documentElement.scrollHeight<=innerHeight+1,viewOver:v.scrollHeight-v.clientHeight};},sel);
    assert.ok(r,`${page}: ${sel} present at ${w}x${h}`);assert.ok(r.doc,`${page}: window does not scroll at ${w}x${h}`);
    assert.ok(r.bottom<=r.vh+1&&r.viewOver<=8,`${page}: ${sel} fully on screen at ${w}x${h} (bottom ${Math.round(r.bottom)} of ${r.vh}, overflow ${r.viewOver})`);
   }
  }
  /* the top menu never runs into the coins, backpack and settings, from a Retina Mac's 1440 up (windows below it are no
     longer a target; owner, 19 Dec 2026) */
  for(const w of [1440,1600,1920]){
   await p.setViewportSize({width:w,height:900});await p.evaluate(()=>{DQ.closeModal&&DQ.closeModal();DQ.go('overview');});await p.waitForTimeout(250);
   const t=await p.evaluate(()=>{const n=[...document.querySelectorAll('#topnav .tnav')].map(e=>e.getBoundingClientRect()),st=document.querySelector('#hud .h-stats').getBoundingClientRect(),hn=document.querySelector('#hud .h-name').getBoundingClientRect();return {navR:Math.max(...n.map(r=>r.right)),navL:Math.min(...n.map(r=>r.left)),stats:st.left,name:hn.right};});
   assert.ok(t.navR<=t.stats-4&&t.navL>=t.name,`top menu fits between the hero and the counters at ${w}px (${JSON.stringify(t)})`);
  }
  console.log('PASS one-screen fit: every skill visible at laptop heights; activity pages scroll only their list of choices; no desktop page scrolls the window; Quests is list + detail; Combat is choose, ready, fight and one action bar (train, abilities, food) with nothing actionable in a scroll; readable text at 1440x900; the map, Inventory and village fit at 1920x1080, 2560x1080 and 3440x1440; the top menu fits from 1440px windows up.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
