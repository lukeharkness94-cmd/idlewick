/* Approved Muse changes. Runs real engine paths on isolated browser saves. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
 try {
  const page = await browser.newPage({viewport:{width:1440,height:900}}), errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('console', m=>{if(m.text().startsWith('CHECK'))console.log(m.text());});
  await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
  await page.locator('#t-new').click(); await page.locator('#cr-go').click();
  await page.waitForFunction(()=>DQ.started);
  const results = await page.evaluate(() => {
   const Q=DQ,D=Q.data,UI=Q.ui, results=[];
   Q.paused=true;Q.S.settings.notify=false;Q.S.settings.muted=true;Q.S.settings.storyScenes=false;Q.S.tut.hidden=true;
   for(let i=0;i<15;i++)Q.closeModal();
   const fresh=JSON.stringify(Q.S);
   const reset=()=>{Q.S=JSON.parse(fresh);Q.act=null;Q.fight=null;Q.sim={on:false};Q.fxDirty();Q.invDirty=true;Q.applyOpeningRoute();for(let i=0;i<8;i++)Q.closeModal();};
   const check=(name,ok)=>{if(!ok)throw Error(name);results.push(name);console.log('CHECK '+name);};
   const grantLevel=(skill,level)=>{Q.S.unlocked[skill]=true;Q.S.xp[skill]=D.XPF[level];Q.fxDirty();};
   const work=(kind,id,done)=>{
    if(done())return 0;
    if(!Q.startAct(kind,id,{quiet:true}))throw Error('Blocked '+kind+':'+id);
    let elapsed=0, n=0;
    while(!done()&&Q.act&&n++<1000){const dt=Q.act.dur;Q.simulate(dt);elapsed+=dt;}
    Q.stopAct(true); if(!done())throw Error('Unfinished '+kind+':'+id);
    return elapsed;
   };
   for(const route of ['kitchen','timber']){
    reset(); UI.DO.openingpick(route);
    check('opening accepts '+route,Q.S.q.first_steps?.openingRoute===route);
    let ms=0;
    for(const objective of D.QM.first_steps.obj){
     if(objective.ev==='catch')ms+=work('fish','shrimp',()=>Q.S.q.first_steps.p[D.QM.first_steps.obj.indexOf(objective)]>=objective.n);
     if(objective.ev==='openingwork')check('Wren’s stool crafted out of gathered logs',UI.DO.makeopeningstool());
     if(objective.ev==='chop')ms+=work('wood','normal',()=>Q.S.q.first_steps.p[D.QM.first_steps.obj.indexOf(objective)]>=objective.n);
     if(objective.ev==='cook'){
      ms+=work('fish','shrimp',()=>Q.have('raw_shrimp')>=12);
      ms+=work('recipe','cook_shrimp',()=>Q.S.q.first_steps.p[D.QM.first_steps.obj.indexOf(objective)]>=objective.n);
     }
    }
    check('opening ready '+route,Q.S.q.first_steps.s==='ready');
    Q.claimQuest('first_steps');
    check('opening credits real project '+route,Q.S.q.first_steps.s==='done'&&Q.S.projectGiven[route==='kitchen'?'inn':'well'][route==='kitchen'?'shrimp':'log_normal']===5);
    results.push('opening '+route+' completed in '+Math.round(ms/1000)+'s of simulated work');
   }
   reset();Q.S.choices={openingPriority:'timber'};Q.S.q.first_steps={s:'active',p:[4,0,2,0],openingRoute:'timber'};
   Q.applyOpeningRoute();check('accepted legacy timber keeps its four objectives',D.QM.first_steps.obj.length===4&&Q.S.q.first_steps.p[2]===2);
   reset();grantLevel('melee',60);Q.S.abilities=['power'];Q.fight={id:'grubnash',hp:D.MON.grubnash.hp};
   /* 13 Dec 2026: the presets are starting trigger sets (js/ability_triggers.js); Finish strong holds bursts as charges until half */
   Q.S.settings.combatTactic='finish';Q.fight.pa=4;check('finish preset holds burst',!Q.burstReady('power',4));
   Q.fight.hp=1;Q.fight.pa=6;check('finish preset releases the held burst',Q.burstReady('power',4));Q.fight.pa=7;check('held burst spent once',!Q.burstReady('power',4));
   Q.S.settings.combatTactic='automatic';Q.fight={id:'grubnash',hp:D.MON.grubnash.hp,pa:8};check('automatic keeps the rhythm',Q.tacticalAbility('power')&&Q.burstReady('power',4));
   Q.fight=null;

   reset();grantLevel('hunting',20);Q.give('grain_mash',3);const quarry=D.HUNT_GROUND[0];
   UI.DO.huntlure(quarry+'|grain_mash');check('quarry setup saved',Q.S.hunt.lureSel[quarry]==='grain_mash');
   Q.take('grain_mash',3);check('selected lure does not silently substitute',Q.huntLure(quarry)===null&&!!Q.huntKitNeed(quarry));
   Q.save();Q.load();check('quarry choice survives reload',Q.S.hunt.lureSel[quarry]==='grain_mash');

   reset();Q.S.pets.owned.cinder={};Q.S.pets.active='cinder';Q.sim={on:true};Q.fxHit('bellows');
   check('observed companion activation reported',Q.sim.companionWork.cinder.tricks.Bellows===1);
   Q.forecasting=true;Q.fxHit('bellows');Q.forecasting=false;check('forecast adds no companion credit',Q.sim.companionWork.cinder.tricks.Bellows===1);Q.sim.on=false;

   reset();check('boss initially unscouted',!Q.scoutKnown('grubnash'));
   check('scout starts through normal activity',Q.startAct('scout','grubnash',{quiet:true}));
   Q.simulate(10000);
   const scoutProgress = Q.act.progress;
   check('an in-progress scout can be saved',Q.save());
   check('an in-progress scout can be loaded without recovery',Q.load()&&!Q.saveHealth);
   Q.resumeAfterLoad();
   check('scouting resumes with the same boss and progress',Q.act?.kind==='scout'&&Q.act.id==='grubnash'&&Q.act.progress===scoutProgress);
   Q.simulate(Q.act.dur-scoutProgress);check('scouting completes while away',Q.scoutKnown('grubnash')&&!Q.act);

   reset();grantLevel('thieving',40);Q.S.hp=Q.maxHp();const hp=Q.S.hp;
   const dice=Q.chance;Q.chance=()=>false;
   Q.startAct('thieve',D.NODES.thieve[0].id,{quiet:true});Q.simulate(30000);Q.chance=dice;
   check('unattended failed theft causes no injury',Q.S.hp>=hp&&!Q.sim.died);
   Q.stopAct(true);

   reset();
   // By-product links now require a reachable spot. A fresh hero sees the lock.
   check('resin waits for an eligible tree', !Q.depthByproductSource('resin') && !!Q.depthByproductLock('resin'));
   for (const skill of ['woodcutting','fishing','mining','hunting']) grantLevel(skill,99);
   for (const town of D.TOWNS) Q.S.towns[town.id]={visited:true,boss:true};
   for (const [material, kind, skill, level] of [
    ['resin','wood','woodcutting',50], ['sap','wood','woodcutting',50],
    ['fish_oil','fish','fishing',60], ['ore_dust','mine','mining',80], ['sinew','hunt','hunting',60]
   ]) {
    const source = Q.sourceOf(material);
    check(material+' links to an eligible spot and names the unlock level',
      source?.kind===kind&&source.skill===skill&&source.lvl>=level&&Q.depthSpot(kind+':'+source.id)?.lvl>=50);
   }
   const resin = Q.sourceOf('resin');
   UI.DO.route('resin');
   check('resin link selects its tree without starting work',UI.view==='woodcutting'&&UI.taskChoice.woodcutting===resin.id&&!Q.act);

   reset();const rare=Object.values(D.DEPTH_RARE).find(r=>r.spot==='fish:shrimp');
   Q.depthState().rareProgress={[rare.item]:3999};Q.startAct('fish','shrimp',{quiet:true});Q.simulate(Q.act.dur);Q.stopAct(true);
   check('rare guaranteed on eligible action',!!Q.depthState().found[rare.item]&&Q.have(rare.item)>=1);
   check('rare progress appears in guide',UI.rareProgressHtml('fish','shrimp').includes('Rare find recorded'));
   grantLevel('fishing',90);check('legend quest available at its gate',Q.questState(D.QM.legend_lead_fishing)==='new');
   Q.startQuest('legend_lead_fishing');
   const lead=Q.depthState().legendLeads ||= {};lead.fishing={notes:50,proof:50,search:249};
   const method=D.DEPTH_CFG.fishing.legend.method;Q.depthState().method.fishing=method;
   const now=Q.depthNow,condition=Q.depthCondOf('fish:shrimp');Q.depthNow=()=>({weather:condition,phase:condition});
   const spot=D.NODES.fish.find(n=>Q.nodeHere(n)&&Q.depthLegendOk('fishing','fish:'+n.id));
   if(!spot)throw Error('No eligible fishing legend spot');
   Q.startAct('fish',spot.id,{quiet:true});Q.simulate(Q.act.dur);Q.stopAct(true);Q.depthNow=now;
   check('legend trail earns real collection item',!!Q.depthState().found[D.DEPTH_CFG.fishing.legend.id]);
   check('legend journal reflects completion',Q.questState(D.QM.legend_lead_fishing)==='ready');

   reset();Q.S.q.first_steps={s:'done',p:[5,5]};grantLevel('exploration',5);Q.S.xp.fishing=D.XPF[5];
   UI.DO.sidestorypick('wren_field_notes','field');check('side route accepted',Q.S.q.wren_field_notes?.s==='active');
   Q.give('chart_willowbrook',1);Q.qev('catch','shrimp',5);check('side route completes its own objectives',Q.questState(D.QM.wren_field_notes)==='ready');
   Q.claimQuest('wren_field_notes');check('side story teaches permanent recipe',Q.recipeKnown('wren_supper'));

   /* a restored town's occasion is now its festival (11 Dec 2026): funded once, it comes back every week */
   reset();for(const id of ['well','inn'])Q.S.projects[id]=true;Q.S.coins=5000;check('restored town offers its festival',Q.worldFire('festival',{quiet:true}));
   const invitation=Q.S.inbox.find(e=>e.ev==='festival');check('the festival is the town occasion',/Mabel/.test(invitation.text));Q.save();Q.load();
   check('festival persists through reload',Q.S.inbox.some(e=>e.id===invitation.id));

   reset();grantLevel('fishing',30);Q.startAct('fish','shrimp',{quiet:true});const sum=Q.simulate(60000,60000,{report:true});
   check('offline work passes former regional ceiling',sum.xp.fishing>0&&!sum.ceiling&&Q.act?.kind==='fish');
   check('24 hours credit nine hours of work',Q.offlineEff(48*3600000)===9*3600000);

   reset();Q.S.coins=500;const offer=Q.projectLabourOffer('well'),before=Q.S.coins;
   check('crew can be hired',Q.hireProjectCrew('well'));
   check('crew spends quoted coins and credits timber',Q.S.coins===before-offer.coins&&Q.S.projectGiven.well.log_normal===offer.n);
   check('crew cannot be purchased twice',!Q.hireProjectCrew('well'));
   reset();Q.S.coins=500;const save=Q.save;Q.save=()=>false;check('crew failed save refuses purchase',!Q.hireProjectCrew('well'));Q.save=save;
   check('crew failed save conserves coins and materials',Q.S.coins===500&&!Q.S.projectGiven.well&&!Q.S.projectLabour?.well);
   return results;
  });
  for(const result of results)console.log('PASS',result);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
