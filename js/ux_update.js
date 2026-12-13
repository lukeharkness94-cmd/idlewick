/* Context-preserving navigation and compact, illustrated UI refinements. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,ico,fmt}=Q;
const pagePx=v=>Q.toPage?Q.toPage(v):v;
const calm=()=>S().settings.reduceFx||matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Configure both recipe category axes before navigation; never start or unlock an activity implicitly. */
const focus0=UI.focusTask;
UI.focusTask=(page,id,tab,sk)=>{const r=D.RECIPES[id];if(r){const g=Q.recipeGroup(r);sk=r.skill;tab=g.g;UI.tab[sk+'sub']=g.s||null;UI.tab[sk+'ready']=false;}
 UI.routePreview={page,id,skill:sk||D.NODE[(Object.keys(D.NODES).find(k=>D.NODE[k+':'+id])||'')+':'+id]?.skill};return focus0(page,id,tab,sk);};
const locked0=UI.lockedPage;
UI.lockedPage=sk=>{const h=locked0(sk),r=UI.routePreview;if(!r||r.skill!==sk||r.page!==UI.view)return h;
 const recipe=D.RECIPES[r.id],node=Object.values(D.NODE).find(n=>n.id===r.id&&n.skill===sk);if(!recipe&&!node)return h;
 const hidden=recipe&&!Q.recipeDiscovered(recipe),name=hidden?'???':recipe?.name||node.name,art=hidden?'':recipe?Q.itemIco(D.ITEMS[Object.keys(recipe.out)[0]]):Q.artImage(node.kind||({fishing:'fish',mining:'mine',woodcutting:'wood',thieving:'thieve'}[sk]),r.id,64);
 return h+`<section class="panel routed-locked" data-routed-task="${r.id}"><h3>${esc(name)}</h3>${art}<p>${esc(hidden?Q.recipeDiscovery(recipe).reason:Q.unlockHow(sk))}</p><button class="btn" disabled>${esc(name)} · learn ${D.SK[sk].name} first</button></section>`;};
UI.DO.route=id=>{const src=Q.sourceOf(id);if(!src)return;if(UI.view!==src.page)UI.returnTo={page:UI.view,label:({projects:'Town projects',quests:'Quests',character:'Inventory'})[UI.view]||D.SK[UI.view]?.name||'previous task'};
 if(src.kind==='shop'){UI.shopSelected.buy=id;UI.shopTab='buy';UI.sel=id;UI.routeShopItem=id;}
 if(src.kind==='farm'){UI.seed=id.replace(/^crop_|^seed_/,'');UI.farmRoute=UI.seed;UI.estateTab='seeds';UI.estateSection='seeds';const seeds=D.CROPS.filter(c=>Q.have('seed_'+c.id));UI.estateSeedPage=Math.max(0,Math.floor(seeds.findIndex(c=>c.id===UI.seed)/(innerWidth<=860?4:6)));}
 if(src.kind==='animal'){UI.farmAnimal=D.ANIMALS.find(a=>a.prod===id)?.id;UI.estateTab='animals';UI.estateSection='animals';UI.estateMarketPage=Math.max(0,Math.floor(D.ANIMALS.findIndex(a=>a.id===UI.farmAnimal)/(innerWidth<=860?3:4)));}
 if (document.querySelector('.modal[data-more]')) Q.closeModal();
 UI.routeSource={...src,item:id};
 if(src.kind==='hunt')UI.DO.huntground(src.id);
 else if(src.kind==='fight')Q.go('combat');
 else if(src.kind==='ship'){UI.tab.sailingDock='yard';UI.tab.shipyardHull=src.id;Q.go('sailing');}
 else if(src.id)UI.focusTask(src.page,src.id,D.RECIPES[src.id]?.tab,src.skill);
 else Q.go(src.page);
 UI.render(false);
};
/* Travel is explicit and visible. Once it completes, return to the selected task without starting it. */
UI.DO.routetravel=town=>{const src=UI.routeSource;if(!src||!Q.townUnlocked(town))return;UI.travelReturn={...src};Q.go('map');UI.travelAnim(town);};
const travel0=Q.travel;
Q.travel=town=>{const out=travel0(town),r=UI.travelReturn;if(r&&S().town===town){UI.travelReturn=null;if(r.kind==='shop'){UI.shopSelected.buy=r.item;UI.shopTab='buy';UI.sel=r.item;}UI.routeSource=r;if(r.kind==='fight')Q.go('combat');else if(r.id)UI.focusTask(r.page,r.id,D.RECIPES[r.id]?.tab,r.skill);else Q.go(r.page);}return out;};
const taskmap0=UI.DO.taskmap;
UI.DO.taskmap=town=>{const page=UI.view,id=UI.taskChoice[page],node=Object.values(D.NODE).find(n=>n.id===id&&n.skill===page);UI.routeSource={page,id,skill:page,town,kind:node?.kind};if(Q.townUnlocked(town))return UI.DO.routetravel(town);return taskmap0(town);};
/* A defeated creature has a short exit before the next silhouette arrives; no combat timing changes. */
Q.on('beaststrike',()=>{const el=document.querySelector('.battle-companion');if(el&&!calm())el.animate([{transform:'translateX(0)'},{transform:'translateX(12px)',offset:.4},{transform:'translateX(0)'}],{duration:400});});
Q.on('foedefeated',m=>{const show=()=>{if(UI.view!=='combat'||Q.sim.on)return;const foe=document.getElementById('av-foe');if(!foe)return;const rect=foe.getBoundingClientRect(),layer=document.getElementById('toastlayer')||document.body;
 const label=document.createElement('div');label.className='defeat-caption';label.textContent=m.name+' defeated';label.setAttribute('role','status');label.style.left=pagePx(rect.left+rect.width/2)+'px';label.style.top=pagePx(Math.max(120,rect.top-24))+'px';layer.appendChild(label);setTimeout(()=>label.remove(),1100);
 /* the fade copies only the creature's picture at its drawn size and stays inside the fight stage (27 Nov 2026 audit:
    a copy of the whole card in the toast layer lost the stage's sprite sizing, grew 2-3x and covered the Food panel
    and pop-ups); the original hides while it plays, until the next creature is drawn */
 if(calm()||document.querySelector('.modal'))return;const arena=foe.closest('.encounter-arena'),spr=foe.querySelector('img,canvas');if(!arena||!spr)return;const sr=spr.getBoundingClientRect(),ar=arena.getBoundingClientRect(),z=Q.zoom||1;
 const ghost=spr.cloneNode(true);ghost.removeAttribute('id');ghost.className='foe-death-ghost';Object.assign(ghost.style,{position:'absolute',left:(sr.left-ar.left)/z+'px',top:(sr.top-ar.top)/z+'px',width:sr.width/z+'px',height:sr.height/z+'px',margin:'0',maxWidth:'none',maxHeight:'none'});arena.appendChild(ghost);spr.style.visibility='hidden';ghost.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(22px) rotate(8deg)'}],{duration:480,easing:'ease-in',fill:'forwards'});setTimeout(()=>{ghost.remove();/* the next foe of the same kind keeps this element (no redraw): show it again, fading in (27 Nov 2026: it stayed hidden) */if(spr.isConnected&&DQ.fight&&foe.dataset.a===DQ.fight.id){spr.style.visibility='';spr.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'});}},510);
 /* the next creature fades in when it is drawn (UI.updateEncounter, after the hold) */
};UI.afterImpact(show);
});
/* One Scholarship family card, with visible rank buttons and the selected rank's unchanged cost/action. */
const research0=UI.V.research;UI.researchRanks={};
UI.V.research=()=>{const h=research0();if(!h.includes('scholarship-grid'))return h;const box=document.createElement('template');box.innerHTML=h;const grid=box.content.querySelector('.scholarship-grid');if(!grid)return h;
 const cards=[...grid.children],groups=new Map();D.TECHS.forEach((t,i)=>{const base=t.name.replace(/\s+(I|II|III|IV)$/,'');const key=t.br+':'+base;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({t,card:cards[i]});});
 grid.innerHTML='';for(const [key,rows]of groups){if(rows.length===1){if(rows[0].card)grid.appendChild(rows[0].card);continue;}
 const selected=rows.find(x=>x.t.id===UI.researchRanks[key])||rows.find(x=>S().research.active.some(a=>a.id===x.t.id))||rows.find(x=>!Q.techDone(x.t.id))||rows[rows.length-1];const family=document.createElement('section');family.className='tech-family';family.innerHTML=`<div class="tech-ranks" role="group" aria-label="${esc(key.split(':')[1])} ranks">${rows.map(({t})=>`<button class="btn sm ${t.id===selected.t.id?'on':''}" data-do="researchrank" data-a="${esc(key)}" data-b="${t.id}">${Q.techDone(t.id)?'✓ ':''}${esc(t.name.match(/\b(I|II|III|IV)$/)?.[1]||t.name)} · Tier ${t.tier}</button>`).join('')}</div>`;if(selected.card)family.appendChild(selected.card);grid.appendChild(family);}
 if(innerWidth<=860){const children=[...grid.children],page=Math.max(0,Math.min(UI.researchPhonePage||0,children.length-1));children.forEach((e,i)=>{e.hidden=i!==page;});const nav=document.createElement('div');nav.className='scholarship-phone-controls';nav.dataset.mode=UI.researchPhoneMode||'projects';nav.innerHTML=`<div class="btnrow"><button class="btn sm" data-do="researchphonemode" data-a="projects">Discoveries · Lv ${Q.lvl('research')}</button><button class="btn sm" data-do="researchphonemode" data-a="slots">Study slots ${S().research.active.length}/${Q.researchSlots()}</button></div><div class="btnrow"><button class="btn sm" data-do="researchphonepage" data-a="${page-1}" ${page?'':'disabled'}>Previous</button><span>${page+1} / ${children.length}</span><button class="btn sm" data-do="researchphonepage" data-a="${page+1}" ${page+1<children.length?'':'disabled'}>Next</button></div>`;grid.before(nav);}
 return box.innerHTML;};
UI.DO.skillpicker=()=>Q.modal({title:'Choose a skill',body:`<div class="phone-skill-picker">${UI.skillDockVisible().map(s=>`<button class="btn" data-do="pickphoneskill" data-a="${s.page}">${Q.artImage('skill',s.id,32)}<span>${esc(s.name)}</span></button>`).join('')}${UI.lockedSkillsLink('pickphoneskill')}</div>`,actions:[{label:'Close'}]});UI.DO.pickphoneskill=page=>{Q.closeModal();Q.go(page);};
UI.DO.researchphonemode=a=>{UI.researchPhoneMode=a;UI.render(false);};UI.DO.researchphonepage=a=>{UI.researchPhonePage=Math.max(0,+a);UI.render(false);};
UI.DO.researchrank=(key,id)=>{UI.researchRanks[key]=id;UI.render(false);};
/* Existing item requirement chips become direct routes, not dead text. */
const render0=UI.render;
UI.render=fresh=>{render0(fresh);document.documentElement.classList.toggle('compact-skill-navigation',innerWidth<=860&&UI.hubOf(UI.view).id==='skills');document.documentElement.classList.toggle('compact-hud',innerWidth<=860);const view=document.getElementById('view');if(!view)return;
 if(innerWidth<=860&&UI.hubOf(UI.view).id==='skills'){const bar=document.getElementById('routebar')||view;const btn=document.createElement('button');btn.className='btn sm mobile-skill-switch';btn.dataset.do='skillpicker';btn.textContent='Choose skill';bar.appendChild(btn);const combat=document.createElement('button');combat.className='btn sm mobile-combat-switch';combat.dataset.do='go';combat.dataset.a='combat';combat.textContent='Combat';bar.appendChild(combat);}
 const yieldBox=view.querySelector('.scene-yield');if(yieldBox){yieldBox.closest('.activity-stage')?.appendChild(yieldBox);yieldBox.classList.add('yield-tray');}
 if(UI.view==='combat'&&Q.beastActive()){const arena=view.querySelector('.encounter-arena');if(arena&&!arena.querySelector('.battle-companion')){const el=document.createElement('span'),id=Q.beastActive();el.className='battle-companion';el.innerHTML=Q.petSprite(D.PET[id],128)+`<small>${esc(D.PET[id].name)} · Bond ${Q.petLevel(id)}</small>`;arena.appendChild(el);}
  /* the companion stands beside the hero at the fighters' own pixel scale (Nov 2026, from the player: "why is my companion so
     small?"): about two thirds of the hero's height, whole-number scale, feet on the hero's ground line */
  const comp=arena&&arena.querySelector('.battle-companion');if(comp&&arena.querySelector('.cm-hero')){
   /* the fight stage (js/combat_motion.js): the companion at the whole-number scale of its real size beside the hero, on the hero's ground line, just behind them */
   const z=Q.zoom||1,ar=arena.getBoundingClientRect(),hb=arena.querySelector('.cm-hero').getBoundingClientRect(),img=comp.querySelector('img'),k=Math.max(1,Math.round(parseFloat(getComputedStyle(arena).getPropertyValue('--k'))||3)),id=Q.beastActive(),real=Q.realSize?Q.realSize('beast',id).h:.8,s=Q.stageScale?Q.stageScale({real:Math.min(real,1.4),drawn:26,heroK:k}):2,sz=32*Math.max(1,s);
   if(img){img.style.width=img.style.height=sz+'px';img.style.maxWidth=img.style.maxHeight='none';}comp.style.bottom=((ar.bottom-hb.bottom)/z-3*(sz/32))+'px';comp.style.transform='none';comp.classList.add('placed');Q.combatMotion&&Q.combatMotion.layout();}else if(comp){const z=Q.zoom||1,ar=arena.getBoundingClientRect(),hero=[...arena.querySelectorAll('img')].filter(e=>!comp.contains(e)&&e.getBoundingClientRect().height>40).sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left)[0];
   if(hero){const hr=hero.getBoundingClientRect(),hh=hr.height/z,k=Math.max(2,Math.round(hh*.62/32)),sz=32*k,img=comp.querySelector('img');if(img){img.style.width=img.style.height=sz+'px';img.style.maxWidth=img.style.maxHeight='none';}
    comp.style.left=((hr.right-ar.left)/z-sz*.15)+'px';comp.style.bottom=((ar.bottom-hr.bottom)/z-4)+'px';comp.style.transform='none';comp.classList.add('placed');}}}
 const src=UI.routeSource;if(src&&src.page===UI.view){const n=D.NODE[src.kind+':'+src.id],needs=src.town&&src.town!==S().town&&(src.kind==='shop'||src.kind==='fight'||src.kind==='recipe'&&D.RECIPES[src.id]?.town||(n&&!Q.nodeHere(n)));if(needs&&!view.querySelector('.route-travel')){const row=document.createElement('div');row.className='route-travel';row.innerHTML=`<span>${esc(D.ITEMS[src.item]?.name||src.name||'This activity')} · ${esc(D.TOWN[src.town].name)}</span><button class="btn primary" data-do="routetravel" data-a="${src.town}" ${Q.townUnlocked(src.town)?'':'disabled'}>${Q.townUnlocked(src.town)?'Travel & return to this task':'Road not open yet'}</button>`;view.prepend(row);}}
 for(const e of view.querySelectorAll('[data-tip^="item:"]')){if(e.matches('.need-tile')||e.closest('button,a')||e.closest('.activity-scene')/* the target in a work scene is part of the picture, not a control (27 Nov 2026 audit) */||e.querySelector('button,a,[data-tip^="item:"]')||e.matches('input'))continue;/* a wrapper whose picture carries the same tip leaves the route to the picture: one outlined control, not one inside another (shape rule, 26 Nov) */const id=e.dataset.tip.slice(5),src=Q.sourceOf(id);if(!src)continue;if(e.closest('.scene-yield')||(src.page===UI.view&&src.id!=null&&view.querySelector('.activity-scene')?.dataset.task===String(src.id)))continue;/* a link that only leads back to what is on screen is no link: a plain picture (owner, 12 Dec 2026) *//* one route per item: skip when its row already has a route button for it (review 20 Nov) */if(e.closest('.blackout,.sil,[aria-hidden="true"]'))continue;/* never link (or name) a concealed picture */const row=e.parentElement&&(e.parentElement.closest('.need-tile,.need,.need-row,.req,.needs,li,.activity-caption p,.rw')||e.parentElement);if(row&&row.querySelector('[data-do="route"]'))continue;/* the row already has its route (one per requirement) */e.classList.add('requirement-route');e.setAttribute('role','button');e.tabIndex=0;e.dataset.do='route';e.dataset.a=id;e.setAttribute('aria-label',`Obtain ${D.ITEMS[id]?.name||id}`);}
 if(UI.view==='shop'&&UI.routeShopItem){UI.shopSelected.buy=UI.routeShopItem;UI.sel=UI.routeShopItem;}
};
})();
