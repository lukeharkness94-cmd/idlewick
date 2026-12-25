/* Connected base-game supplies and optional field projects. No extra scheduler or spendable currency. */
(() => {
const Q=window.DQ,D=Q.data,U=Q.ui,S=()=>Q.S,{esc,ico}=Q;
const known=id=>!!(S().seen.items?.[id]||Q.have(id)>0);
Q.surveyKnown=town=>known('chart_'+town);
// A permanent survey cannot be repeated: its earned record must count even if the request is accepted later.
const objectiveProgress0=Q.objProg;
Q.objProg=(q,st,i)=>{const o=q.obj[i],n=objectiveProgress0(q,st,i);return st&&o.ev==='survey'&&known(o.key)?Math.max(n,Math.min(1,o.n)):n;};
Q.recipeGate=r=>{
 if(!r?.cross)return '';
 if(r.once&&known(Object.keys(r.out)[0]))return 'Already completed, kept permanently';
 /* a survey works from anywhere once its town is unlocked (owner, 26 Nov 2026) */
 if(r.town&&!Q.townUnlocked(r.town))return 'Reach '+D.TOWN[r.town].name+' first';
 if(r.chart&&!known(r.chart))return 'Complete the '+D.ITEMS[r.chart].name+' first';
 if(r.project&&!S().projects[r.project])return D.PROJECTS[r.project].name+' first';if(r.project&&S().damaged?.[r.project])return 'Repair the damaged building first';/* project names are already verbs ("Rekindle the village forge"); "Restore Rekindle…" doubled them (27 Nov 2026 audit) */
 if(r.facility&&!known(r.facility)&&!(r.facility==='workshop_jig'&&(S().house.furn.toolrack||0)>0))return 'Make '+D.ITEMS[r.facility].name+' in Carpentry';
 if(r.study&&!Q.techDone(r.study))return 'Study '+D.TECH[r.study].name+' in Scholarship';
 if(r.lead==='plans'&&Q.mastCount('thieve','merchant')<25&&!Q.surveyKnown('mossbarrow'))return 'Pick 25 merchants’ pockets, or survey Mossbarrow';
 if(r.lead==='museum'&&D.SURVEYS.filter(s=>Q.surveyKnown(s.town)).length<3&&!(D.WINGS||[]).some(w=>Q.museumWing?.(w.id)))return 'Finish any museum wing, or survey three towns';
 if(r.lead==='tower'&&(Q.towerFloor?.('saltmere')||0)<3&&!Q.surveyKnown('saltmere'))return 'Clear floor 3 of Saltmere’s tower, or survey Saltmere';
 if(r.lead==='guild'&&Q.guildState?.('enchanting')!=='specialist')return 'Finish the Enchanting guild’s second quest';
 return '';
};
// Prefer an unlocked charted observation when the ordinary gathering source is still inaccessible.
if(Q.sourceOf){const source0=Q.sourceOf,ingredient0=Q.ingredientDiscovery;Q.sourceOf=id=>{const src=source0(id);if(src&&['fish','wood','mine','thieve'].includes(src.kind)&&(!Q.skillUnlocked(src.skill)||Q.lvl(src.skill)<src.lvl||!Q.nodeHere(D.NODE[src.kind+':'+src.id]))){const alt=Object.values(D.RECIPES).find(r=>r.cross&&r.chart&&r.out[id]&&!Q.recipeGate(r)&&Q.skillUnlocked(r.skill)&&Q.recipeLvlOk(r)&&Object.keys(r.in).every(Q.itemDiscovered));if(alt)return{kind:'recipe',id:alt.id,page:D.SK[alt.skill].page,skill:alt.skill,lvl:alt.lvl,town:alt.town,name:alt.name};}return src;};Q.ingredientDiscovery=id=>{const base=ingredient0(id),src=Q.sourceOf(id);return src?.kind==='recipe'&&D.RECIPES[src.id]?.chart?{...base,...src,item:id,label:D.SK[src.skill].name+' '+src.lvl+', '+src.name}:base;};}
const studies=[
 {id:'rune_patterns',br:'craft',tier:2,name:'Practical rune patterns',desc:'Enchanting can turn two sapphires into an emerald.',cost:{coins:250,ore_quartz:5,bar_bronze:2},mins:5,req:[],fx:{},evidence:['mine','quartz',25]},
 {id:'field_mixtures',br:'alch',tier:1,name:'Field mixtures',desc:'Herbalism can make scent blend from potatoes and cabbage.',cost:{coins:150,crop_cabbage:4},mins:5,req:[],fx:{},evidence:['crop','potato',25]}
];
for(const t of studies){D.TECHS.push(t);D.TECH[t.id]=t;}
const techWhy=Q.techReason;Q.techReason=t=>techWhy(t)||(t.evidence&&Q.mastCount(t.evidence[0],t.evidence[1])<t.evidence[2]?`Field guide ${Q.mastCount(t.evidence[0],t.evidence[1])}/${t.evidence[2]} ${t.evidence[1]}`:'');
const recipe={id:'blend_studied_scent',skill:'herbalism',lvl:20,in:{crop_potato:2,crop_cabbage:1},out:{trap_blend:3},name:'Studied scent blend',tab:'Field supplies',xp:55,t:4000,ev:'brew',cross:true,study:'field_mixtures'};D.RECIPES[recipe.id]=recipe;D.RLIST.herbalism.push(recipe);
// Optional discoveries reuse the current side-quest journal and its exact objective routes.
const request={id:'wren_field_notes',town:'willowbrook',adv:4,req:'first_steps',main:false,name:'A map worth following',giver:'Elder Peg',spoken:true,blurb:'My old map’s no good any more, pet. It’s got the pond where Mabel’s kitchen is now. Would you have a walk round Withy Green and draw me a new one? You’ll want to make a batch of runes as well.',thanks:'Oh, that’s much better. You’ve even put my gate on it! You keep it, pet. I know where everything is, I only wanted somebody to write it down.',obj:[{ev:'craft',key:'rune',n:1,label:'Make one batch of runes'},{ev:'survey',key:'chart_willowbrook',n:1,label:'Survey Withy Green'}],reward:{coins:120,items:{bread:4}}};D.QUESTS.push(request);D.QM[request.id]=request;
const page0=Q.objPage;Q.objPage=(q,o)=>o.ev==='survey'?'exploration':page0(q,o);
const continue0=U.DO.questcontinue;U.DO.questcontinue=id=>{const q=D.QM[id],i=q?.obj.findIndex((o,i)=>Q.objProg(q,S().q[id],i)<o.n),o=q?.obj[i];if(o?.ev==='survey')return U.focusTask('exploration','survey_'+o.key.slice(6),'Surveys','exploration');return continue0?.(id);};
// Existing tasks supply online, offline, queued, Guide and worker behaviour.
const dur0=Q.durFor;Q.durFor=(kind,id)=>Math.max(200,Math.round(dur0(kind,id)*(kind==='recipe'&&D.RECIPES[id]?.once&&D.RECIPES[id]?.skill==='exploration'&&known('survey_frame') ? .75 : 1)));
const label0=Q.actLabel;Q.actLabel=a=>{a=a||Q.act;const r=a?.kind==='recipe'&&D.RECIPES[a.id];return r?.cross?`${r.skill==='exploration'?'Surveying':'Making'} ${r.name.toLowerCase()}`:label0(a);};
const dbl0=Q.dblChance;Q.dblChance=sk=>dbl0(sk)+(sk==='fishing'?Math.max(0,Q.buffMult('fishingBait')-1):0);
const trap0=Q.fieldTrap;Q.fieldTrap=()=>{const t=trap0();return t?{...t,break:t.break*Q.buffMult('trapCare')}:null;};
const focus0=Q.fieldFocus;Q.fieldFocus=town=>focus0(town)||(Q.surveyKnown(town)&&Q.fieldMaterials(town).includes(S().hunt.fieldFocus)&&Q.itemDiscovered(S().hunt.fieldFocus)?S().hunt.fieldFocus:null);
const odds0=Q.fieldLootOdds;Q.fieldLootOdds=town=>{const rows=odds0(town);if(!Q.fieldTrap()?.focus&&Q.fieldFocus(town)){const total=rows.length+1;return rows.map(r=>({...r,weight:r.id===Q.fieldFocus(town)?2:1,pct:100*(r.id===Q.fieldFocus(town)?2:1)/total}));}return rows;};
const focusDo=U.DO.fieldfocus;U.DO.fieldfocus=id=>{const town=String(U.taskChoice.hunting||'lure:'+S().town).slice(5);if(!Q.fieldTrap()?.focus&&Q.surveyKnown(town)){if(id&&(!Q.fieldMaterials(town).includes(id)||!Q.itemDiscovered(id)))return;const before=S().hunt.fieldFocus;S().hunt.fieldFocus=id||null;if(!Q.save())S().hunt.fieldFocus=before;U.render(false);return;}return focusDo(id);};
const huntPage=U.V.hunting;U.V.hunting=()=>{let h=huntPage();const town=String(U.taskChoice.hunting||'lure:'+S().town).slice(5);if(U.huntMode==='quarry'||Q.fieldTrap()?.focus||!Q.surveyKnown(town))return h;const buttons=Q.fieldLootOdds(town).filter(r=>Q.itemDiscovered(r.id)).map(r=>`<button class="btn route-icon ${Q.fieldFocus(town)===r.id?'on':''}" data-do="fieldfocus" data-a="${r.id}" aria-label="Favour ${esc(D.ITEMS[r.id].name)}" data-tip="text:${esc(D.ITEMS[r.id].name)}, ${Math.round(r.pct)}% of material hauls">${Q.itemIco(D.ITEMS[r.id])}</button>`).join('');return h.replace('<div class="field-gear">',`<div class="field-focus"><small>Charted material focus</small><button class="btn sm" data-do="fieldfocus" data-a="">Mixed</button>${buttons}</div><div class="field-gear">`);};
const train0=Q.beastTraining;Q.beastTraining=(...args)=>{const t=train0(...args);return{...t,xp:Math.round((t.xp||0)*(known('training_frame')?1.2:1)*Q.buffMult('bondTraining'))};};
const sail0=Q.KIND_EXT.sail;Q.KIND_EXT.sail={...sail0,check:id=>sail0.check(id)||(D.VOYAGE[id]?.chart&&!known(D.VOYAGE[id].chart)?'Complete '+D.ITEMS[D.VOYAGE[id].chart].name+' in Exploration':''),done:a=>{const grant=Q.grant;Q.grant=(id,n=1)=>grant(id,n*(Q.buffMult('sailingCargo')>1&&Q.chance(.25)?2:1));try{return sail0.done(a);}finally{Q.grant=grant;}}};
const harvesting=new Set(),plant0=Q.plant;
Q.plant=(i,crop,o={})=>{const plan=S().farm.plots[i]?.nextCrop;if(harvesting.has(i)&&known('irrigation_frame')&&plan){if(!Q.have('seed_'+plan))return false;crop=plan;}return plant0(i,crop,o);};
const harvest0=Q.harvest;Q.harvest=(i,o={})=>{const p=S().farm.plots[i],ripe=p&&Q.plotRipe(p);harvesting.add(i);try{const result=harvest0(i,o);if(ripe&&known('irrigation_frame')&&p.nextCrop&&!p.crop)Q.plant(i,p.nextCrop,{quiet:true,by:o.by});return result;}finally{harvesting.delete(i);}};
U.DO.plotplan=i=>{if(!known('irrigation_frame')||!S().farm.plots[+i])return;Q.modal({title:'Next crop for plot '+(+i+1),body:`<p>The current crop keeps growing. Seeds are spent when this plot is replanted.</p><div class="btnrow wrap">${D.CROPS.filter(c=>Q.lvl('farming')>=c.lvl&&(Q.itemDiscovered('seed_'+c.id)||Q.itemDiscovered('crop_'+c.id))).map(c=>`<button class="btn" data-do="setplotplan" data-a="${i}" data-b="${c.id}">${Q.itemIco(D.ITEMS['crop_'+c.id])}${esc(c.name)}</button>`).join('')}<button class="btn" data-do="setplotplan" data-a="${i}" data-b="">Use global setting</button></div>`});};
U.DO.setplotplan=(i,crop)=>{const p=S().farm.plots[+i];if(!known('irrigation_frame')||!p||crop&&(!D.CROP[crop]||Q.lvl('farming')<D.CROP[crop].lvl))return;const old=p.nextCrop;p.nextCrop=crop||null;if(!Q.save())p.nextCrop=old;Q.closeModal();U.render(false);};
if(U.render){const render0=U.render;U.render=function(...args){const out=render0.apply(this,args);if(U.view==='farming'&&known('irrigation_frame'))for(const el of document.querySelectorAll('.plots .plot[data-i]')){if(el.querySelector('[data-do="plotplan"]'))continue;const i=el.dataset.i,plan=S().farm.plots[+i]?.nextCrop;el.insertAdjacentHTML('beforeend',`<button class="plot-plan btn route-icon" data-do="plotplan" data-a="${i}" aria-label="Planting plan for plot ${+i+1}" data-tip="text:${plan?'Next crop: '+esc(D.CROP[plan].name):'Choose this plot’s planting plan'}">${ico('gear')}</button>`);}return out;};}
// Quick feed no longer consumes the entire pantry. Normal recipes support larger planned batches.
Q.makeFeed=()=>{const id=['crop_potato','crop_onion','crop_cabbage','crop_wheat'].find(k=>Q.have(k)>0);if(!id)return Q.toast('Gather potatoes, onions, cabbages or wheat first',true);const n=Math.min(5,Q.have(id)),before=JSON.parse(JSON.stringify(S()));Q.take(id,n);S().farm.feed+=n*3;if(!Q.save()){Q.S=before;Q.xpAliases?.(Q.S);Q.fxDirty();return false;}Q.toast(`Added ${n*3} feed using ${n} ${D.ITEMS[id].name.toLowerCase()}.`);Q.emit('farm');return true;};
// Refit consumes a source rank once; item IDs (including spare copies) share that rank in existing saves.
/* decision 30 (owner, 21 Dec 2026: "Same slot, better piece"): a refit is offered only onto a worn piece for the same slot that needs a higher level */
const gearLv=id=>Math.max(0,...Object.values((D.ITEMS[id]||{}).req||{}).filter(n=>typeof n==='number'));
Q.refitBetter=(from,to)=>!!(D.ITEMS[from]&&D.ITEMS[to]&&D.ITEMS[from].slot===D.ITEMS[to].slot&&gearLv(to)>gearLv(from));
Q.refitOptions=()=>Object.entries(S().enchants||{}).filter(([id,rank])=>rank>0&&(Q.have(id)>0||Object.values(S().equip).includes(id))).flatMap(([from,rank])=>Object.values(S().equip).filter(to=>to!==from&&D.ITEMS[to]?.type==='gear'&&(S().enchants[to]||0)<rank&&Q.refitBetter(from,to)).map(to=>({from,to,rank,cost:{coins:rank*75,rune:rank*5}})));
Q.refitEnchantment=(from,to)=>{if(Q.forecasting||!Q.skillUnlocked('enchanting'))return false;const o=Q.refitOptions().find(o=>o.from===from&&o.to===to);if(!o||!Q.canAfford(o.cost))return false;const before=JSON.parse(JSON.stringify(S()));S().coins-=o.cost.coins;Q.take('rune',o.cost.rune);delete S().enchants[from];S().enchants[to]=o.rank;Q.fxDirty();if(!Q.save()){Q.S=before;Q.xpAliases?.(Q.S);Q.fxDirty();return false;}Q.emit('shop');return true;};

// Keep preparatory resources visible in the ordinary inventory use hints.
U.DO.runesupply=()=>{U.returnTo={page:'magic',label:'Magic'};U.routeShopItem='rune';U.shopSelected.buy='rune';U.shopTab='buy';Q.go('shop');};
/* the spellbook's rune requirement already carries its own route; no second or third buy button (20 Nov) */
const uses0=Q.usesOf;Q.usesOf=id=>{const it=D.ITEMS[id],out=uses0?uses0(id):[];if(it?.drink&&it.crossArt)out.unshift({k:'preparation',text:it.drink.text,go:{do:'go',a:id==='trail_ration'?'sailing':id==='reed_bait'?'fishing':id==='calming_draught'?'beastmastery':id==='field_ward'?'combat':'hunting',label:'Prepare'}});return out.slice(0,3);};
// Optional collection recognition uses the existing worn-title field, never another reward currency.
const collectionTitles={curator:'Field curator',mapmaker:'Mapmaker'};
Q.collectionTitleEligible=id=>id==='curator'?(D.WINGS||[]).some(w=>Q.museumWing?.(w.id)):id==='mapmaker'&&D.SURVEYS.every(s=>Q.surveyKnown(s.town));
const setTitle0=Q.setTitle,heroTitle0=Q.heroTitle;
Q.setTitle=id=>{if(typeof id==='string'&&id.startsWith('collection:')){if(!Q.collectionTitleEligible(id.slice(11)))return false;S().title=id;Q.emit('title');return true;}return setTitle0(id);};
Q.heroTitle=()=>typeof S().title==='string'&&S().title.startsWith('collection:')?(Q.collectionTitleEligible(S().title.slice(11))?collectionTitles[S().title.slice(11)]:''):heroTitle0();
U.DO.collectiontitle=id=>{if(!Q.collectionTitleEligible(id))return;const before=S().title;Q.setTitle(before==='collection:'+id?'':'collection:'+id);if(!Q.save()){S().title=before;Q.emit('title');}U.renderHud();U.render(false);};
/* the museum's side shows the next three to find (check-in plan item 5); a collection title appears there only once earned */
if(U.V.museum){const museum0=U.V.museum;U.V.museum=()=>{const got=Object.entries(collectionTitles).filter(([id])=>Q.collectionTitleEligible(id));return got.length?museum0().replace('</aside>',`<div class="collection-titles"><h3>Titles</h3>${got.map(([id,label])=>`<button class="btn" data-do="collectiontitle" data-a="${id}" data-tip="text:${id==='curator'?'For finishing a museum wing':'For recording all eight regional surveys'}">${S().title==='collection:'+id?'Wearing ':''}${label}</button>`).join('')}</div></aside>`):museum0();};}
// Both new skill workspaces reuse the normal recipe UI, exact source routes and finite-worker links.
U.DO.crossstudy=id=>{const t=D.TECH[id];if(!t)return;U.tab.researchChoice=id;Q.go('research');U.revealCard(document.querySelector('#view .study-card[data-task-id="'+id+'"]'));};
if(U.openMenuAction){const action0=U.openMenuAction;U.openMenuAction=t=>{if(t?.page==='research'){U.DO.crossstudy(t.id);return true;}return action0(t);};}
U.DO.crossguild=()=>U.openGuild?.('enchanting');
U.DO.crossmerchant=()=>U.focusTask('thieving','merchant',null,'thieving');
U.recipeGateLinks=r=>{if(!r.cross)return '';const button=(act,id,page,label)=>`<button class="btn route-icon skill-route" data-do="${act}" data-a="${id}" aria-label="${esc(label)}" data-tip="text:${esc(label)}">${U.activityIcon(page)}<span class="route-label">${esc(label)}</span></button>`;let h='';if(r.study&&!Q.techDone(r.study))h+=button('crossstudy',r.study,'research','Study '+D.TECH[r.study].name);if(r.facility&&!known(r.facility))h+=U.routeChip(r.facility);if(r.project&&(!S().projects[r.project]||S().damaged?.[r.project]))h+=button('openproject',r.project,'projects','Restore '+D.PROJECTS[r.project].name);if(r.chart&&!known(r.chart))h+=U.routeChip(r.chart);if(Q.recipeGate(r)){if(r.lead==='plans')h+=button('crossmerchant','','thieving','Merchant field-guide observations')+button('crossrecipe','survey_mossbarrow','exploration','Alternative: Mossbarrow survey');if(r.lead==='museum')h+=button('go','museum','museum','Complete a museum wing')+button('go','exploration','exploration','Alternative: survey three regions');if(r.lead==='tower')h+=button('crossrecipe','survey_saltmere','exploration','Alternative: complete the coastal survey');if(r.lead==='guild')h+=button('crossguild','','mastery','Enchanting guild specialist pursuit');}return h?'<div class="btnrow cross-gate-links">'+h+'</div>':'';};
U.DO.crossrecipe=id=>{const r=D.RECIPES[id];if(r)U.focusTask(D.SK[r.skill].page,id);};
if(U.V.recipes){const explorer=U.V.exploration;U.DO.crossview=(page,mode)=>{U.tab['cross:'+page]=mode;U.render(false);};
 U.V.exploration=()=>{if(!Q.skillUnlocked('exploration'))return U.lockedPage('exploration');const atlas=U.tab['cross:exploration']==='atlas';return `<nav class="btnrow cross-tabs"><button class="btn ${!atlas?'on':''}" data-do="crossview" data-a="exploration" data-b="surveys">${ico('map')}Walks</button><button class="btn ${atlas?'on':''}" data-do="crossview" data-a="exploration" data-b="atlas">${ico('book')}Atlas</button></nav>`+(atlas?explorer():U.V.recipes('exploration'));};
 U.V.brewery=()=>Q.skillUnlocked('herbalism')?U.V.recipes('herbalism'):U.lockedPage('herbalism');
 const recipeWorkspaces = {exploration:['exploration','surveys'],enchanting:['enchanting','inscribe']};
 U.selectRecipeWorkspace = skill => { const workspace = recipeWorkspaces[skill]; if(workspace) U.tab['cross:'+workspace[0]]=workspace[1]; };
 const focus=U.focusTask;U.focusTask=(page,id,...rest)=>{const r=D.RECIPES[id];if(r?.town)U.routeSource={kind:'recipe',id,page,skill:r.skill,town:r.town,name:r.name};if(r){U.selectRecipeWorkspace(r.skill);if(r.skill==='herbalism')U.taskChoice.herbalism=id;}return focus(page,id,...rest);};
 const enchant=U.V.enchanting;U.V.enchanting=()=>{const h=enchant();if(!Q.skillUnlocked('enchanting'))return h;const runes=U.tab['cross:enchanting']!=='equipment',/* the shards, Enchanting's everyday job, come first (24 Dec 2026) */tabs=`<nav class="btnrow cross-tabs"><button class="btn ${runes?'on':''}" data-do="crossview" data-a="enchanting" data-b="inscribe">${ico('gem')}Shards &amp; gems</button><button class="btn ${!runes?'on':''}" data-do="crossview" data-a="enchanting" data-b="equipment">${ico('shield')}Equipment</button></nav>`;if(runes)return tabs+U.V.recipes('enchanting');return tabs+h;};U.DO.refitenchant=(a,b)=>{if(Q.refitEnchantment(a,b))U.render(false);};
}
})();
