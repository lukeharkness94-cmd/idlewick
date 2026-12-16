/* Owner-approved interaction language, 16 Dec 2026. Presentation only: existing handlers own all mutations.
   Never infer a purchase/start from its text or from .primary alone. Role maps use the actual action key.
   World hotspots and equipment slots retain their art/rarity language. Safe to omit this file. */
(()=>{
const Q=window.DQ,U=Q.ui;
const sets=s=>new Set(s.split(' '));
const commit=sets('act rstart plot plantall harvestall buyplot buypen buyanimal collectall collectanimal feedall quickfeed enchant enchantgem infuse buy buyupgrade buyrare buyfood buysupply buyseed buytool buyhouse hire projectgive projectnext completeproject finishproject yardfit yardbuild yardrepair pcgo sailinglaunch sailstart hunttrack huntstart capturestart trialstart trialenter wantedtake claimquest acceptquest qaccept qclaim eat equip unequip bankdeposit bankwithdraw brew researchstart repairhouse qstart qclaim projectfinish resume buycommission rarebuy localbuy buysmithgear signcarve beasttrain beastsend beastfeed returnpet pencollect collectpen collectall drink trophy opencontainer decorbuy decorput depthdeliver depthdonate houserent loapply losave guildwear inscribepiece refitenchant furnish buildroom assign buypet wear report travel routetravel rmtravel wantedhand workerfill repair setpet trialgo towerfight huntgo farmmarket dlsave export savenow depthcompost journeytask journeytravel journeytrain');
const select=sets('pcpick fieldfocus yardselect guildselect beastselect rmpick mapsel seedpick beasttab tab taskselect researchpick researchtier enchantpick enchantitem spell spellpick artpick seed plotpick athtab styletab estatesection beastmode beasttab huntmode guildmode shoptab shopcategory shopskill shopselect housepick yardhull settingsgroup cwchoose huntarea huntground shophidelocked readyonly rwunlocked cwjtab crossview cwtab artstab thieftab voyagemode coltab achfilter guidefilter qtab autoeat autoreplant spelltoggle set numbernotation uiscale townclock townweather quillcursor hapt');
const nav=sets('go route taskmap perktrack skillupgrades skillrecipe shopseeds shipyardopen projectcrew projectpick projectpin pinproject pinquest board gateview rmopen guide projectsource openevent eventback nextdecision combatmore combatgearpick cwjslide planfood queueadd lockedmore rwtips sailingdock guildquest huntquest questcontinue openquest openproject estatepage estatetab eggways bedsgo guidemat guideregion guidefilt letteropen houseroom nowactivity crossrecipe destination storynext qrevealdone qhost introstart towerselect grandopen combatgear spellpick');
const selectors='button.btn,button.linkish,button.chip,button.route-chip,button.route-icon,button.choice-button,button.filter-toggle,button.tog,button.illustrated-card,button.lr-cat,button.tab,button.stab,button.spell,button.qrow,button.tr-card,button.yard-hull,button.barber-cut,button.tailor-piece,button.ath-kind,button.research-tier,button.guild-row,button.seed-choice,button.seedpick';
function role(e){const act=e.dataset.do;
 if(e.classList.contains('danger')||act==='newgame')return'danger';
 if(act==='stop'||act==='act'&&Q.act?.kind===e.dataset.a&&Q.act?.id===e.dataset.b)return'running';
 /* A selected empty plot's action is the only prominent planting button; bulk work stays secondary. */
 if(act==='plantall'||act==='harvestall')return'secondary';
 if(nav.has(act))return'navigation';
 if(act==='huntarea')return Q.act?.kind==='fight'&&Q.act.area===e.dataset.a?'running':'commit';
 if(act==='projectnext'){const p=Q.data.PROJECTS[e.dataset.a];if(p){const next=Q.journeyNext(e.dataset.a);return ['projectgive','projectfinish','projectwork','travel','journeytravel','journeytask'].includes(next.action)?'commit':'navigation';}}
 if(commit.has(act))return'commit';
 if(select.has(act)||e.getAttribute('role')==='tab'||e.getAttribute('role')==='switch'||e.classList.contains('illustrated-card')||e.classList.contains('lr-cat')||e.classList.contains('qrow'))return'select';
 /* Unmapped controls are neutral, not accidentally promoted by old primary styling. */
 return'secondary';
}
function stamp(e,k,v){if(e.dataset[k]!==v)e.dataset[k]=v;}
function prepare(root){if(!root)return;for(const e of root.querySelectorAll(selectors)){
 stamp(e,'uiRole',role(e));
 const a=e.getAttribute('aria-selected'),p=e.getAttribute('aria-pressed'),c=e.getAttribute('aria-checked');
 const chosen=a!==null?a==='true':p!==null?p==='true':c!==null?c==='true':e.classList.contains('on')||e.classList.contains('selected');
 stamp(e,'uiSelected',String(e.dataset.uiRole==='select'&&chosen));
 stamp(e,'uiSize',e.classList.contains('task-primary')||e.closest('.activity-actions')&&e.dataset.uiRole==='commit'?'regular':'compact');
 }}
function organiseMagic(){const stage=document.querySelector('#view .magic-task .activity-stage');if(!stage)return;
 const controls=stage.querySelector('.activity-controls'),summary=stage.querySelector('.task-summary'),actions=controls?.querySelector('.activity-actions');
 if(actions&&summary&&!controls.querySelector('.magic-decision')){const group=document.createElement('div');group.className='magic-decision';for(const e of [summary.querySelector('.alchemy-outcome'),summary.querySelector('.activity-metrics'),summary.querySelector('.recipe-ingredients')||summary.querySelector('.alchemy-needs')])if(e)group.append(e);if(!group.querySelector('.need-tile')){const tile=summary.querySelector('.need-tile');if(tile){const row=tile.parentElement;if(row!==summary)group.append(row);}}actions.before(group);}
}
function refresh(){organiseMagic();prepare(document.getElementById('view'));prepare(document.getElementById('pagebar'));for(const m of document.querySelectorAll('.modal'))prepare(m);}
const render=U.render;U.render=(...a)=>{const r=render(...a);refresh();return r;};
const modal=Q.modal;Q.modal=(...a)=>{const r=modal(...a);prepare(document.querySelector('.modal:last-of-type'));return r;};
/* Incremental controls, e.g. selected plot Plant->Harvest, can change without a full page render. */
const upd=U.upd;U.upd=(...a)=>{const r=upd(...a);refresh();return r;};
U.prepareControlLanguage=refresh;
})();
