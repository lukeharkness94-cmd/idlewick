/* Owner-approved interaction language, 16 Dec 2026. Presentation only: existing handlers own all mutations.
   Never infer a purchase/start from its text or from .primary alone. Role maps use the actual action key.
   World hotspots and equipment slots retain their art/rarity language. Safe to omit this file. */
(()=>{
const Q=window.DQ,U=Q.ui;
const sets=s=>new Set(s.split(' '));
const commit=sets('yardcollect homebuild fleetpatch gauntrace gauntrun mademake madeshow minefit potempty herdfollow ruinset townspec supperhost workstart joinfit attune tasteplant tasteharvest housesafe raidstart museumgive forgego commissionhead poke resetguides combatequip housebuy houseup townimp collect petanimal petpet setpet2 equipcopy planfoodgo depthpotset filltrough makefeed refreshboard recoverloot depositall sellall sellspare sell deposit withdraw userecipe villageproceeds act rstart plot plantall harvestall buyplot buypen buyanimal collectall collectanimal feedall quickfeed enchant enchantgem infuse buy buyupgrade buyrare buyfood buysupply buyseed buytool buyhouse hire projectgive projectnext completeproject finishproject yardfit yardbuild yardrepair pcgo sailinglaunch sailstart hunttrack huntstart capturestart trialstart trialenter wantedtake claimquest acceptquest qaccept qclaim eat equip unequip bankdeposit bankwithdraw brew researchstart repairhouse qstart qclaim projectfinish resume buycommission rarebuy localbuy buysmithgear signcarve beasttrain beastsend beastfeed returnpet pencollect collectpen collectall drink trophy opencontainer decorbuy decorput orderhand depthdeliver depthdonate houserent loapply losave guildwear inscribepiece refitenchant furnish buildroom assign buypet wear report travel routetravel rmtravel wantedhand workerfill repair setpet trialgo towerfight farmmarket dlsave export savenow depthcompost journeytask journeytravel journeytrain');
const select=sets('showput beastout homego fleetpick fleetisle fleetwant gauntpick boardguard boardwind benchcat castshape alchto madepick madelook flaskpick flaskbrew grovepick groveplan grovenext minepick mineuse mineore potpick potwater roundadd rounddrop roundpick keepyoung walklook walkcarry ruinpick houseuse houseinvite househang worksk workrule workloop joinsite joinpick beastfood raidpick raidtwist boardtab townimppick forgepart forgekind forgemetal forgeinfuse forgewood forgefinish forgeoil forgefrom barbercut barberdye captureplan capturetier captureanswer beasttier beastpage beasttarget signpick signmotif boardauto boardpace boardtactic boardspell combatgearslot rmtown trialpick setplotplan plotplan depthmethod depthbait depthpot decorslot guidetown farmpick guidepick guidetopic huntkit huntlure hunttier fieldcraft localpick localqty settactic toggleguides devtog tasksound sndcat shopshowowned rareselect smithgearpick thiefway choose style qselect sel setlevelstop queuepick tailorpick tailorkind tailorover workerbatches workerfinite workerendless museumpick abil abilswap artspell eatstep pin rwpick qtselect pcpick fieldfocus yardselect guildselect beastselect rmpick mapsel seedpick beasttab tab taskselect researchpick researchtier enchantpick enchantitem spell spellpick artpick seed plotpick athtab styletab estatesection beastmode beasttab huntmode guildmode shoptab shopcategory shopskill shopselect housepick yardhull yardpart settingsgroup cwchoose huntarea huntground shophidelocked readyonly rwunlocked cwjtab crossview cwtab artstab thieftab sailingdock achfilter guidefilter qtab autoeat autoreplant spelltoggle set numbernotation uiscale townclock townweather quillcursor hapt');
const nav=sets('showmuseum homecatch gauntgo gaunttitle madeuse madeopen qtalk townspecpick supperread supperkeep workadd workup workdel housepick joingo focusrecipe attunego enchantgo depthown depthneworder boardfight tuckguide museumall farmmarket farmcare rwclear discovery captureworked beasttitle signs cwpeek rmclose routefight huntexplore capturepick collectiontitle orderroute orderswap noticeopen planfoodfish folk guidemore shoptoolmore guidenext guideclear bossprepskip hub homesuggestion yardbuy introreplay copystory journalmore returnpick choosegoal loprev copybuild projectshop openingpick tactics introskip ulsave import bkrestore awaydismiss bklater rwchoose rwproject qtitle beastpenpage ranchpick beastgo routeback chartopen copystring pastestring saveexit plan bell mute shoprecovery commissionrank voyagefit storychoose storyadvance storyskip storyopen storypage restorationdismiss storyarchive dismiss showitem desel unpin folkfrom magicrunes share achall dismissnotice qup qdel qclear decide scoutboss forecast wanteddrop workerrequest worldclose newunlock go route taskmap perktrack skillupgrades skillrecipe shopseeds shipyardopen projectcrew projectpick projectpin pinproject pinquest board gateview rmopen guide projectsource openevent eventback nextdecision combatmore combatgearpick cwjslide planfood queueadd lockedmore rwtips guildquest huntquest questcontinue openquest openproject estatepage estatetab eggways bedsgo guidemat guideregion guidefilt letteropen houseroom nowactivity crossrecipe destination storynext qrevealdone qhost introstart towerselect grandopen combatgear spellpick');
const selectors='button';
function role(e){const act=e.dataset.do;
 if(e.closest('#hud,.sidebar')||e.matches('.cr-mirror .swatch:not(.txt-swatch),.forge-hit,.ys-hit,.need-tile,.need-link,.rw-need,.map-pin,.town-hotspot,.project-hotspot,.hearth-spot,.site-spot,.stand-spot,.tc-room,.lw-poke,.lr-portrait,.inv-slot,.equip-slot,.slot,.eq,.plot,.dk,.dk-discover,.tnav,#title .tmenu>.tbtn')||e.closest('.town-scene,.worldmap,.inventory-grid,.inv-grid'))return 'art';
 if(e.classList.contains('danger')||['newgame','lodelete','sellanimal'].includes(act))return'danger';
 /* a pop-up's own buttons say what they do (DQ.modal, js/fx.js; the big moments) */
 if(e.dataset.uiAct)return e.dataset.uiAct==='plain'?'secondary':e.dataset.uiAct;
 if(act==='stop'||act==='notesstop'||act==='workstop'||act==='act'&&Q.act?.kind===e.dataset.a&&Q.act?.id===e.dataset.b)return'running';
 /* A selected empty plot's action is the only prominent planting button; bulk work stays secondary. */
 if(act==='plantall'||act==='harvestall')return'secondary';
 /* Peg at the well: the one way on from the opening's conversation is its gold way in (owner, 21 Dec 2026). */
 if(act==='storynext'&&e.closest('.op-talk'))return'commit';
 /* Home's one step is its gold button wherever it leads (owner, 19 Dec 2026) */
 if(e.classList.contains('primary')&&e.closest('.home-next .btnrow'))return'commit';
 /* a button that can stay pressed is a choice, wherever it leads: it shows blue while it is chosen (22 Dec 2026) */
 if(nav.has(act))return e.hasAttribute('aria-pressed')?'select':'navigation';
 /* a project's row has a pale Deliver: its one gold button is Deliver what you have (owner, 22 Dec 2026) */
 if(act==='projectgive'&&e.dataset.b==='each')return'secondary';
 /* the fight's food is a tray of things to choose from, white like every other card (owner, 22 Dec 2026) */
 if(act==='eat'&&e.classList.contains('food-tile'))return'secondary';
 if(act==='huntarea')return Q.act?.kind==='fight'&&Q.act.area===e.dataset.a?'running':'commit';
 if(act==='projectnext'){const p=Q.data.PROJECTS[e.dataset.a];if(p){const next=Q.journeyNext(e.dataset.a);return ['projectgive','projectfinish','projectwork','travel','journeytravel','journeytask'].includes(next.action)?'commit':'navigation';}}
 if(commit.has(act))return'commit';
 if(select.has(act)||e.getAttribute('role')==='tab'||e.getAttribute('role')==='switch'||e.classList.contains('illustrated-card')||e.classList.contains('lr-cat')||e.classList.contains('qrow'))return'select';
 /* Unmapped controls are neutral, not accidentally promoted by old primary styling. */
 return'secondary';
}
function stamp(e,k,v){if(e.dataset[k]!==v)e.dataset[k]=v;}
function prepare(root){if(!root)return;for(const e of root.querySelectorAll(selectors)){
 const r=role(e);if(r==='art'){e.dataset.uiArt='true';continue;}stamp(e,'uiRole',r);
 const a=e.getAttribute('aria-selected'),p=e.getAttribute('aria-pressed'),c=e.getAttribute('aria-checked');
 const chosen=a!==null?a==='true':p!==null?p==='true':c!==null?c==='true':e.classList.contains('on')||e.classList.contains('selected')||e.getAttribute('aria-current')==='page';
 stamp(e,'uiSelected',String(e.dataset.uiRole==='select'&&chosen));
 stamp(e,'uiSize',e.classList.contains('task-primary')||e.closest('.activity-actions')&&e.dataset.uiRole==='commit'?'regular':'compact');
 }}
function organiseMagic(){const stage=document.querySelector('#view .magic-task .activity-stage');if(!stage)return;
 const controls=stage.querySelector('.activity-controls'),summary=stage.querySelector('.task-summary'),actions=controls?.querySelector('.activity-actions');
 if(actions&&summary&&!controls.querySelector('.magic-decision')){const group=document.createElement('div');group.className='magic-decision';for(const e of [summary.querySelector('.alchemy-outcome'),summary.querySelector('.activity-metrics'),summary.querySelector('.recipe-ingredients')||summary.querySelector('.alchemy-needs')])if(e)group.append(e);if(!group.querySelector('.need-tile')){const tile=summary.querySelector('.need-tile');if(tile){const row=tile.parentElement;if(row!==summary)group.append(row);}}actions.before(group);}
}
function refresh(){organiseMagic();prepare(document.getElementById('view'));prepare(document.getElementById('pagebar'));prepare(document.getElementById('quest-strip'));prepare(document.getElementById('rw-strip'));prepare(document.getElementById('hud'));prepare(document.getElementById('title'));prepare(document.querySelector('.sidebar')); for(const m of document.querySelectorAll('.modal,[role=dialog],.sheet'))prepare(m);}
const render=U.render;U.render=(...a)=>{const r=render(...a);refresh();return r;};
const modal=Q.modal;Q.modal=(...a)=>{const r=modal(...a);prepare(document.querySelector('.modal:last-of-type'));return r;};
/* Incremental controls, e.g. selected plot Plant->Harvest, can change without a full page render. */
const upd=U.upd;U.upd=(...a)=>{const r=upd(...a);refresh();return r;};
U.prepareControlLanguage=refresh;
/* Late-mounted menus/dialogs and combat slots must not escape the shared presentation hook. */
let scheduled=false;new MutationObserver(list=>{if(!list.some(m=>[...m.addedNodes].some(n=>n.nodeType===1)))return;if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh();window.DQ?.placeNotes?.();});}).observe(document.body,{childList:true,subtree:true});
})();
