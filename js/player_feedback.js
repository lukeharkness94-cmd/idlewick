/* Live player feedback: preserve existing actions, saves and simulation rules. */
(() => {
const Q=window.DQ,D=Q.data,U=Q.ui,S=()=>Q.S,{esc,ico}=Q;
const calm=()=>S().settings.reduceFx||matchMedia('(prefers-reduced-motion: reduce)').matches;
// Delivery quests include the actual gathering/production prerequisites, not just their headline activity.
const needs=Q.questSkillNeeds;
Q.questSkillNeeds=q=>{
 const out=new Map(needs(q).map(n=>[n.sk,n.lvl]));
 const visit=(id,n,path=new Set())=>{if(Q.have(id)>=n||path.has(id))return;const src=Q.sourceOf(id);if(!src)return;
  if(src.kind==='shop'&&Q.townUnlocked(src.town))return;
  path=new Set(path);path.add(id);if(src.skill)out.set(src.skill,Math.max(out.get(src.skill)||1,src.lvl||1));
  const r=src.kind==='recipe'&&D.RECIPES[src.id];if(r)for(const[k,v]of Object.entries(r.in))visit(k,v,path);
 };
 for(const o of q.obj||[]){if(o.ev==='deliver')visit(o.key,o.n);else{const task=Q.questObjectiveTasks(o)[0],r=task?.kind==='recipe'&&D.RECIPES[task.id];if(r)for(const[k,n]of Object.entries(r.in))visit(k,n);}}
 return [...out].map(([sk,lvl])=>({sk,lvl}));
};
// Only ordinary level unlocks appear in the level-up list. Found patterns have their own shelf.
for(const [sk,levels]of Object.entries(D.UNL))for(const [lv,names]of Object.entries(levels)){levels[lv]=names.filter(name=>!(D.SECRET_RECIPES||[]).some(r=>D.RECIPES[r.rec]?.name===name));if(!levels[lv].length)delete levels[lv];}
// Live Guide progress: update only fills/pips, without rebuilding the activity or its controls.
for(const key of ['mastBadge','mastLine']){const fn=Q[key];Q[key]=(kind,id)=>fn(kind,id).replace(/^<([a-z]+) /,`<$1 data-study-kind="${kind}" data-study-id="${id}" `);}
Q.on('ui',()=>{for(const el of document.querySelectorAll('[data-study-kind]')){const m=Q.mastInfo(el.dataset.studyKind,el.dataset.studyId);el.style.setProperty('--p',m.pct+'%');el.classList.toggle('full',!m.next);el.classList.toggle('max',!m.next);el.classList.toggle('near',!!m.next&&m.pct>=90);const fill=el.querySelector('.bar>i');if(fill)fill.style.width=m.pct+'%';el.querySelectorAll('.mast-pips>i').forEach((p,i)=>p.classList.toggle('on',i<m.stars));el.dataset.tip='text:'+Q.mastTip(el.dataset.studyKind,el.dataset.studyId);if(el.classList.contains('mast-line')){el.setAttribute('aria-label',Q.mastTip(el.dataset.studyKind,el.dataset.studyId));/* the count and the next step follow the bar (playtest 12 Dec 2026: "Catch 25 more" stayed put while the bar filled) */const nx=el.querySelector('.mast-next'),t=Q.mastNext(el.dataset.studyKind,el.dataset.studyId);if(nx&&nx.textContent!==t)nx.textContent=t;const st=el.querySelector('.mast-k>b'),sv=m.stars+'/'+el.querySelectorAll('.mast-pips>i').length;if(st&&st.textContent!==sv)st.textContent=sv;}}});
// Ordinary DPS is an estimate against the selected enemy, not a promise about abilities or boss phases.
/* what deals each damage type: weapon kinds, spells and combat arts (read from the data, so new ones appear by themselves) */
/* a spell or art you have not learned yet is never named (AGENTS §4, locked content): it is counted as "more to learn" */
Q.dtypeSources=dt=>{const D0=D.DTYPES[dt];if(!D0)return'';const has=(sk,lv)=>(!Q.skillUnlocked||Q.skillUnlocked(sk))&&Q.lvl(sk)>=lv;let hidden=0;const w=Object.values(D.WTYPES).filter(x=>x.dtype===dt).map(x=>x.plural||x.name+'s'),sp=(D.SPELLS||[]).filter(s=>D.SPELL_EL[s.id]===dt).filter(s=>has('magic',s.lvl)||(hidden++,false)).map(s=>s.name+' (spell)'),ar=Object.entries(D.ARTS||{}).flatMap(([st,l])=>l.filter(a=>a.dtype===dt).filter(a=>has(st,a.lvl)||(hidden++,false)).map(a=>`${a.name} (${st==='melee'?'technique':'shot'})`));const all=[...w,...sp,...ar];return `${D0.name}: ${all.length?all.join(', ')+(hidden?', and more to learn':''):'nothing you know yet'}`;};
Q.damageEstimate=(m=Q.combatFocus?.())=>{
 const p=Q.pstats(),w=D.WTYPES[D.weaponType()],dtype=Q.countsAs(m,Q.fight,p.dtype||w.dtype),wr=m?Q.weakOf(m,Q.fight):{weak:[],resist:[]},weak=wr.weak.includes(dtype),resist=wr.resist.includes(dtype),mult=m?(weak?Q.typeMult(m,'weak'):resist?Q.typeMult(m,'resist'):1):1;
 const acc=p.acc*w.acc*(weak?Q.typeRules(m).acc:1),def=m?(m.def+8)*(64+m.def):0,chance=m?Q.clamp(acc>def?1-(def+2)/(2*(acc+1)):acc/(2*(def+1)),.05,.95):1;
 const max=Math.max(1,Math.round(p.max*w.dmg*mult*(m?1+Q.beastBonus(m.id):1)*(m?.boss||m?.mini?Q.buffMult('boss'):1))),seconds=Q.combatInterval()/1000;
 /* the equipped spell, on its own timer */
 const sp=Q.castSpell&&Q.castSpell(),el=sp&&D.SPELL_EL[sp.id],sw=sp&&m?(wr.weak.includes(el)?Q.typeMult(m,'weak'):wr.resist.includes(el)?Q.typeMult(m,'resist'):1):1,sh=Q.spellShare(),smax=sp?Math.max(1,Math.round(Q.spellMax(sp)*sw*sh.k)):0,sAcc=(Q.lvl('magic')*((D.STYLE_TUNE&&D.STYLE_TUNE.level)||1)+8)*(64+Q.bonus().atk),sch=sp?(sh.sure?1:m?Q.clamp(sAcc>def?1-(def+2)/(2*(sAcc+1)):sAcc/(2*(def+1)),.05,.95):1):0,sdps=sp?(1+smax)/2*sch/(Q.spellEvery(sp)/1000):0;
 return {dps:(1+max)/2*chance/seconds+sdps,max,chance,seconds,spell:sp,spellMax:smax,spellDps:sdps};
};
Q.combatGrowth=(sk,from)=>{if(!['melee','ranged','magic'].includes(sk)||Q.weaponStyle()!==sk)return '';const now=Q.pstats(),xp=S().xp[sk];let before;try{S().xp[sk]=D.XPF[from];Q.fxDirty();before=Q.pstats();}finally{S().xp[sk]=xp;Q.fxDirty();}const a0=Math.round(before.acc),a1=Math.round(now.acc);return now.max>before.max?`Your max hit rises from ${before.max} to ${now.max}${a1>a0?` and your accuracy from ${a0} to ${a1}`:''}.`:a1>a0?`Your accuracy rises from ${a0} to ${a1}. Your max hit catches up at a later level.`:'';};
U.B.dps=e=>{const d=Q.damageEstimate(),dt=Q.myDtype&&D.DTYPES[Q.myDtype()],line=`Hits up to ${d.max}, ${Math.round(d.chance*100)}% to hit${d.spell?`, ${d.spell.name} ${d.spellMax}`:''}`;U.set(e,line);
 /* short windows hide this line to keep the doll whole; the weapon button's tooltip carries it there (27 Nov 2026) */
 const w=e.closest('.hud-train')?.querySelector('.ss-weapon');if(w){const P=Q.pstats(),tip=`text:Your hit is Attack ${P.base} + ${P.gear} from gear. ${line}, ${d.dps.toFixed(2)} damage a second. Every weapon of a tier hits the same; its kind trains Melee, Ranged or Magic`;if(w.dataset.tip!==tip)w.dataset.tip=tip;}};
// Preserve the arena, training bars and equipment controls across consecutive opponents and level ticks.
let encounterTimer;
U.afterImpact=(fn,delay=0)=>{
 const earliest=performance.now()+delay;
 const run=()=>{const wait=Math.max(earliest,U.impactUntil||0)-performance.now();if(wait>1){setTimeout(run,wait);return;}
  const flights=[...(U.impactFlights||[])];if(flights.length){Promise.allSettled(flights.map(a=>a.finished)).then(run);return;}fn();};
 setTimeout(run,delay);
};
/* force: the next blow is already being struck, so the creature it is meant for comes on now (js/combat_motion.js) */
U.updateEncounter=force=>{const now=force===true;
 if(U.view!=='combat'||!document.querySelector('.encounter-arena'))return;
 clearTimeout(encounterTimer);if(Q.bossHold&&!Q.act)return;const wait=now?0:Math.max(0,Math.max(U.impactUntil||0,U.deathHold||0)-performance.now());
 if(wait){encounterTimer=setTimeout(U.updateEncounter,wait+40);return;}
 if(!now&&U.impactFlights?.size){Promise.allSettled([...U.impactFlights].map(a=>a.finished)).then(U.updateEncounter);return;}
 const temp=document.createElement('template');temp.innerHTML=U.V.combat();
 const lastSide=r=>{const a=r.querySelectorAll('.encounter-arena>.side');return a[a.length-1]||null;},old=lastSide(document),fresh=lastSide(temp.content);
 if(old&&fresh&&old.querySelector('#av-foe')?.dataset.a!==fresh.querySelector('#av-foe')?.dataset.a){old.replaceWith(fresh);if(!calm()&&!now)fresh.querySelector('#av-foe')?.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'});}
 /* 7 Dec 2026: the same creature's name once it is met (the side stays, so its fighter keeps moving) */
 else if(old&&fresh){const n0=old.querySelector('.nm'),n1=fresh.querySelector('.nm');if(n0&&n1&&n0.innerHTML!==n1.innerHTML){n0.innerHTML=n1.innerHTML;const a0=old.querySelector('#av-foe'),a1=fresh.querySelector('#av-foe');if(a0&&a1)for(const k of ['aria-label','data-tip'])if(a1.hasAttribute(k))a0.setAttribute(k,a1.getAttribute(k));const r0=a0?.querySelector('[role="img"]'),r1=a1?.querySelector('[role="img"]');if(r0&&r1)r0.setAttribute('aria-label',r1.getAttribute('aria-label')||'');}}
 const mid=document.querySelector('.encounter-arena>.mid'),nextMid=temp.content.querySelector('.encounter-arena>.mid');if(mid&&nextMid&&!!mid.querySelector('[data-prog]')!==!!nextMid.querySelector('[data-prog]'))mid.innerHTML=nextMid.innerHTML;
 const prog=mid?.querySelector('[data-prog]');if(prog&&Q.act?.kind==='fight')prog.dataset.prog='fight:'+Q.act.id;
 const targets=document.querySelector('.combat-targets .hunt-areas'),nextTargets=temp.content.querySelector('.combat-targets .hunt-areas');if(targets&&nextTargets&&targets.innerHTML!==nextTargets.innerHTML)targets.innerHTML=nextTargets.innerHTML;
 const heroLevel=document.querySelector('.encounter-arena .lvchip.you');if(heroLevel)heroLevel.textContent='Combat '+Q.combatLvl();
 U.updateCombatHeader?.();U.collectProg();U.upd();
};
/* the next creature waits until the killing blow has visibly landed and the defeated one has faded (27 Nov 2026 audit:
   on a busy frame the swing started after the redraw, so the blow and the "slain" flash landed on the new creature).
   The hold starts when the kill is announced (at most 1.1 s), then shortens to the death fade once the impact shows;
   fight timing is unchanged (the next creature is tracked first). */
Q.on('slain',()=>{if(Q.sim.on||Q.forecasting||calm()||Q.combatMotion?.controlsStage())return;const end=performance.now()+1100;U.deathHold=end;U.afterImpact(()=>{if(U.deathHold===end)U.deathHold=Math.min(end,performance.now()+480);},Q.battleTiming?.impact||390);});
Q.on('splat',(side,text,kind,delay=0)=>{if(side==='foe'&&/^\d/.test(String(text))&&!/miss|el-/.test(kind)&&!Q.sim.on&&!Q.forecasting&&!calm())U.impactUntil=Math.max(U.impactUntil||0,performance.now()+Math.max(0,delay-180)+(Q.battleTiming?.impact||390));});
for(const key of ['fhp','fhptxt']){const bind=U.B[key];U.B[key]=(e,...a)=>{if(performance.now()<(U.impactUntil||0)||U.impactFlights?.size)return;bind(e,...a);};}
const render=U.render;
U.render=(...args)=>{const result=render(...args);
 const summary=document.querySelector('.activity-caption .task-summary'),ingredients=summary?.querySelector('.recipe-ingredients');if(ingredients&&!summary.closest('.study-stage,.ench-stage'))summary.prepend(ingredients);
 if(U.view==='combat'){const head=document.querySelector('.hud-train .kit-head');if(head&&!head.querySelector('[data-b="dps"]'))head.insertAdjacentHTML('afterend',`<small class="combat-dps" data-b="dps" data-tip="text:About how much damage your ordinary hits do to this creature each second, allowing for misses, speed and damage type. Abilities, companions and special phases aren’t counted."></small>`);const el=document.querySelector('[data-b="dps"]');if(el)U.B.dps(el);}
 if(U.view==='projects'){
  document.querySelectorAll('.local-project-payoff .tag').forEach(e=>e.remove());
  const wrap=document.querySelector('#view .village-map>.phead');if(wrap&&!wrap.querySelector('.village-progress')){
   /* kept short (owner, 6 Dec 2026): one chip for how far the town has come and what finishing it earns; standing
      (10 a building, so the same count) goes in its tooltip, never a second bar */
   const town=S().town,have=Q.localStanding(town),max=Object.values(D.PROJECTS).filter(p=>p.town===town&&!p.relic).length*10;
   const r=D.TOWN_RESTORED&&D.TOWN_RESTORED[town],all=Q.townSites(town),done=all.filter(id=>S().projects[id]).length,whole=Q.townRestored(town);
   wrap.querySelector('small')?.remove();
   const tip=`Local standing ${have} / ${max}: restored buildings open local supplies.${r?` ${whole?'Every building restored':'Restore every building'}: ${r.text}.`:''}`;
   wrap.insertAdjacentHTML('beforeend',`<div class="town-reward village-progress ${whole?'done':''}" role="group" aria-label="Village restoration" data-tip="text:${esc(tip)}">${ico('house')}<b>${whole?(Q.townRewardActive(town)?'Town restored':'Paused: repair'):`${done} / ${all.length} restored`}</b>${r?`<span>${esc(r.text)}</span>`:''}</div>`);
  }

 }
 return result;
};
// Rare opportunities get a full scene when opened, with the outcome in exactly the same place.
const inbox=U.inboxHtml;
U.eventScene=id=>{const t=document.createElement('template');t.innerHTML=inbox();const card=[...t.content.children].find(e=>e.dataset.eventId===String(id));return card?.outerHTML||'<p>You’ve already dealt with this.</p>';};
/* the button on a waiting row: something for sale (js/kept_offers.js) is an offer, not an encounter */
const kept=id=>{const e=(S().inbox||[]).find(x=>String(x.id)===String(id));return !!e&&(D.KEPT_OFFERS||[]).some(o=>o.key===e.type);};
const openWord=id=>kept(id)?'See the offer':'Explore this encounter';
U.DO.openevent=id=>{const event=S().inbox.find(e=>String(e.id)===String(id));if(!event)return;U.activeEvent=String(id);/* world events (world_events.js) bring their own art and town, and close with Decide later: the event keeps waiting */const world=event.type==='world',town=D.TOWN[event.town]?event.town:S().town;const m=Q.modal({title:event.title,wide:true,body:`<section class="encounter-moment" style="--event-scene:url('${Q.sceneUrl(town)}')"><div class="event-panorama" aria-hidden="true"><span class="event-subject">${U.eventArt?.(event)||(event.art&&Q.keptArt(event.art))||(event.item&&D.ITEMS[event.item]?Q.itemIco(D.ITEMS[event.item]):event.type==='chest'&&D.ITEMS.treasure_chest?Q.itemIco(D.ITEMS.treasure_chest):ico(event.ic))}</span></div><div class="events" id="inboxbox">${U.eventScene(id)}</div></section>`,actions:[world?{label:'Decide later'}:{label:'Return to the adventure',primary:true}]});m.classList.add('event-fullscreen');m.dataset.eventId=String(id);if(S().q.first_steps?.s==='done')U.deferDecision(m,()=>(S().inbox||[]).some(e=>String(e.id)===String(id)));if(world){m.classList.add('world-moment');m.querySelector('.ev-opt:not([disabled])')?.focus({preventScroll:true});}};
/* once a scene's choice is made, it leads on (owner, 29 Nov 2026: "when i chose the action on one, it wasn't easy to get
   back"): the next decision waiting, or back to the page you opened it from, both plain buttons where the old one was */
const pageName=v=>({overview:'Home',activity:'Activity'})[v]||(D.SK&&D.SK[v]?D.SK[v].name:'the page');
const leadOn=()=>{const m=document.querySelector('.modal.event-fullscreen');if(!m||!m.dataset.eventId)return;const id=m.dataset.eventId;if((S().inbox||[]).some(e=>String(e.id)===id))return;
 const act=m.querySelector('.m-act');if(!act||act.dataset.led===id)return;act.dataset.led=id;const rest=(S().inbox||[]).filter(e=>String(e.id)!==id),next=rest[0];
 act.innerHTML=`<button class="btn ${next?'':'primary'}" data-lead="back">Back to ${Q.esc(pageName(U.view))}</button>${next?`<button class="btn primary" data-lead="next">Next decision (${rest.length} left)</button>`:''}`;
 act.querySelector('[data-lead="back"]').onclick=()=>Q.closeModal();if(next)act.querySelector('[data-lead="next"]').onclick=()=>{Q.closeModal();U.DO.openevent(next.id);};
 (act.querySelector('.primary')||act.querySelector('.btn')).focus({preventScroll:true});};
Q.on('inbox',()=>setTimeout(leadOn,0));
U.inboxHtml=()=>{if(document.querySelector('.encounter-moment'))return U.eventScene(U.activeEvent);const t=document.createElement('template');t.innerHTML=inbox();for(const event of t.content.querySelectorAll('.event')){const opts=event.querySelector('.ev-opts')||event.querySelector('.pick-confirm');if(opts){const b=document.createElement('button');b.className='btn primary';b.textContent=openWord(event.dataset.eventId);b.dataset.do='openevent';b.dataset.a=event.dataset.eventId;opts.replaceWith(b);}}return t.innerHTML;};
const inboxPanel=U.inboxPanel;U.inboxPanel=()=>{const h=inboxPanel(),t=document.createElement('template');t.innerHTML=h;for(const event of t.content.querySelectorAll('.event')){const id=event.dataset.eventId;(event.querySelector('.ev-opts')||event.querySelector('.pick-confirm'))?.replaceWith(Object.assign(document.createElement('button'),{className:'btn primary',textContent:openWord(id)}));const button=event.querySelector('.btn.primary:not([data-do])')||event.querySelector('button');if(button){button.dataset.do='openevent';button.dataset.a=id;}}return t.innerHTML;};
})();
