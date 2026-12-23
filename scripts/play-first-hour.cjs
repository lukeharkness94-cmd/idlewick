/* First-hour walkthrough: a guided beginner in the real page (Playwright), following Home's Next step, closing pop-ups
   and logging every pop-up, notification, task stop and Next-step change. Automated evidence only: it is not player
   feedback. Start a server (python3 -m http.server 8765), then: MIN=60 node scripts/play-first-hour.cjs */
const { chromium } = require('playwright');
const { writeFileSync } = require('node:fs');
const MIN=+(process.env.MIN||60);
const OPENING=process.env.OPENING||'kitchen';
if (!['kitchen','timber'].includes(OPENING)) throw Error('Invalid OPENING');
/* Next-step actions a guided player follows (Part C Task 17 audit, 26 Nov 2026). Added to the old list:
   huntquest ("Patrol the east farms" and other exact patrols), questcontinue (a quest's Continue), journeytravel
   ("Travel to Mossbarrow"), journeysupply (buy the arrows/runes/food the next step names), journeysell (sell junk for
   a named purchase), route (go to the source of a named material), projectfinish (finish a ready restoration) and
   openproject (open a restoration whose bundles can be delivered; the harness then presses Deliver what you have),
   tasteplant and tasteharvest (the first potatoes, js/skill_tastes.js, 22 Dec 2026).
   guide (a quest's "study it in your field guide": the page opens and is read). Left out: 'go' (plain navigation to a
   page where the player still has to choose), which the dead-end rule in step() handles as a person would. */
const ALLOW_LIST=['makeopeningstool','guide','tasteplant','tasteharvest','journeytask','qstart','qclaim','act','huntarea','journeyfight','journeytrain','finishstarter','equip','abil','huntquest','questcontinue','journeytravel','journeysupply','journeysell','route','projectfinish','openproject','bossabil','bossautoeat','bossprepskip','abilswap','localroute','projectgive'];
(async()=>{const b=await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {const p=await b.newPage({viewport:{width:1920,height:1080}});const errs=[];p.on('pageerror',e=>errs.push('page: '+e.message+' '+String(e.stack||'').split('\n').slice(1,4).map(l=>l.trim().replace(/http:.*\/js\//,'')).join(' < ')));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html');await p.locator('#t-new').click();await p.locator('#crname').fill('Luke');await p.locator('#cr-go').click();await p.waitForTimeout(800);
if(process.env.SEED)await p.evaluate(seed=>{let x=(+seed>>>0)||1;Math.random=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};},process.env.SEED);
await p.evaluate(()=>{window.TIERS={};window.TIER_ITEMS={};DQ.on('loot',(m,drops)=>{if(DQ.sim.on||DQ.forecasting)return;for(const d of drops||[]){const k=d.rar?d.rar[0]:'none';TIERS[k]=(TIERS[k]||0)+1;(TIER_ITEMS[k]=TIER_ITEMS[k]||{})[d.id]=(TIER_ITEMS[k][d.id]||0)+(d.n||1);}});window.KILLS={};DQ.on('loot',m=>{if(!DQ.sim.on&&!DQ.forecasting)KILLS[m.id]=(KILLS[m.id]||0)+1;});});
await p.evaluate(({ALLOW,OPENING})=>{window.ALLOW=ALLOW;window.LOG=[];window.T0=0;const n0=DQ.notify;DQ.notify=o=>{if(!DQ.sim.on&&!DQ.forecasting)LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'note:'+o.kind+(DQ.notificationTier?':'+DQ.notificationTier(o):''),s:o.title});return n0(o);};
 const m0=DQ.modal;DQ.modal=o=>{LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'MODAL',s:o.title});return m0(o);};
 const sa=DQ.stopAct;DQ.stopAct=(...a)=>{if(!DQ.sim.on&&!DQ.forecasting)LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'STOP',s:JSON.stringify(a).slice(0,80)+' act '+(DQ.act?DQ.act.kind+':'+DQ.act.id:'-')+' '+(new Error().stack.split('\n').slice(2,5).map(l=>l.trim().replace(/http:.*\/js\//,'')).join(' < '))+' hp '+Math.round(DQ.S.hp)+'/'+DQ.maxHp()+' food '+(DQ.foods?DQ.foods().reduce((n,id)=>n+DQ.have(id),0):'?')});return sa(...a);};
 const st0=DQ.startAct;DQ.startAct=(k,i,o)=>{if(k==='fight'&&i==='grubnash'&&!DQ.forecasting)LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'START',s:new Error().stack.split('\n').slice(2,7).map(l=>l.trim().replace(/http:.*\/js\//,'')).join(' < ')+' hp '+Math.round(DQ.S.hp)});return st0(k,i,o);};
 /* with nothing on Home to follow, a person fights the best ordinary creature here they can beat */
 window.spar=()=>{const c=DQ.combatLvl();const m=DQ.data.MONLIST.filter(m=>m.town===DQ.S.town&&!m.boss&&!m.mini&&!m.hl&&!m.champ&&m.cl<=Math.max(c-1,3)).sort((a,b)=>b.cl-a.cl)[0];return !!m&&DQ.startAct('fight',m.id,{quiet:true});};
 /* Home asked for a spot above the hero's level: a person works the best one they can until it opens */
 window.nodeLock=(kind,id)=>{const sk={fish:'fishing',wood:'woodcutting',mine:'mining'}[kind],n=sk&&(DQ.data.NODES[kind]||[]).find(x=>x.id===id);return n&&n.lvl>DQ.lvl(sk)?n:null;};
 window.lower=(kind,id)=>{const n=nodeLock(kind,id);if(!n)return null;const best=DQ.data.NODES[kind].filter(x=>x.lvl<=DQ.lvl(n.skill)).sort((a,b)=>b.lvl-a.lvl).find(x=>DQ.startAct(kind,x.id,{quiet:true}));LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'TOO EARLY',s:kind+' '+id+' needs '+n.lvl+', the hero has '+DQ.lvl(n.skill)});return best?best.id:null;};
 window.step=()=>{const before=document.querySelector('.modal');const choice=before?.querySelector('[data-do="openingpick"][data-a="'+OPENING+'"]');if(choice){choice.click();return 'picked '+OPENING+' opening';}if(before&&before.classList.contains('story-modal')){const sk=before.querySelector('[data-do="storyskip"]')||before;sk.click();if(document.querySelector('.story-modal')&&DQ.closeModal)DQ.closeModal();return 'skipped story scene';}if(before){const btn=before.querySelector('.m-act .btn.primary')||before.querySelector('.m-act .btn');btn&&btn.click();return 'closed modal';}
  {DQ.go('overview');const j0=document.querySelector('#view .journey [data-do].btn.primary, #view .journey .btn.primary, #view [data-do].btn.primary');if(DQ.act&&j0&&j0.dataset.do==='journeytask'&&DQ.act.kind===j0.dataset.a&&DQ.act.id===j0.dataset.b)return null;if(DQ.act&&j0&&j0.dataset.do==='journeytask'&&DQ.act.kind===j0.dataset.a&&nodeLock(j0.dataset.a,j0.dataset.b))return null;if(DQ.act&&j0&&j0.dataset.do==='huntquest'&&(DQ.act.id===j0.dataset.a||DQ.act.target===j0.dataset.a))return null;
   /* what a person does when Home's button only opens a page with nothing to press there: note it, then Something else (at once when idle, after two minutes when a job runs) */
   const title0=((document.querySelector('.home-next .home-sugg h2, .home-next h2, #view .journey h2')||{}).textContent||'').trim(),shopStep=j0&&j0.dataset.do==='go'&&j0.dataset.a==='shop'&&/^(Upgrade your gear|Buy armour|Buy what armour|Buy the )/.test(title0);
   if(shopStep){const b=DQ.regionBoss&&DQ.regionBoss(),row=/^Buy the /.test(title0)?{items:Object.keys(DQ.data.ITEMS).filter(id=>DQ.data.ITEMS[id].buy&&!DQ.data.ITEMS[id].unique&&title0.startsWith('Buy the '+DQ.data.ITEMS[id].name.toLowerCase()+' (')).slice(0,1)}:b&&DQ.prepAdvice(b.id).find(x=>(x.key==='upgrade'||x.key==='buy')&&x.items);j0.click();const seen=(row?row.items:[]).filter(id=>document.querySelector('#view [data-a="'+id+'"]')),got=(row?row.items:[]).filter(id=>DQ.buy(id,1));if(got.length)return 'click go shop "'+title0+'" then bought '+got.join(', ')+(seen.length?'':' (NOT SHOWN on the page the button opened)');DQ.go('overview');}
   const skip=document.querySelector('#view [data-do="bossprepskip"]');
   if(j0&&!ALLOW.includes(j0.dataset.do)&&!skip){const k=title0+' > '+j0.dataset.do+' '+(j0.dataset.a||'');window.STUCK=window.STUCKON===k?(window.STUCK||0)+1:1;window.STUCKON=k;if(!DQ.act||window.STUCK>4){(window.DEAD=window.DEAD||{})[k]=(window.DEAD[k]||0)+1;window.STUCK=0;const alt=document.querySelector('#view [data-do="homesuggestion"]');const t=+(DQ.S.playtime/60000).toFixed(1);LOG.push({t,k:'DEAD END',s:k+' "'+j0.textContent.trim().slice(0,30)+'"'});if(alt&&!window.JUSTALT){window.JUSTALT=1;alt.click();return 'DEAD END at '+k+', Something else';}window.JUSTALT=0;if(!DQ.act){spar();return 'NOTHING TO PRESS ('+k+'), fighting instead';}}}else window.JUSTALT=0;if(j0&&!ALLOW.includes(j0.dataset.do)&&skip){skip.click();return 'click bossprepskip (the remaining check opens the shop or cooking; a scripted player skips it)';}if(DQ.act&&j0&&!ALLOW.includes(j0.dataset.do)){const k=j0.dataset.do+' '+(j0.dataset.a||'');if(!(window.PASSED=window.PASSED||{})[k]){PASSED[k]=1;LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'PASSED OVER',s:k+' "'+j0.textContent.trim().slice(0,40)+'"'});}}if(DQ.act&&(!j0||!ALLOW.includes(j0.dataset.do)))return null;const j=document.querySelector('#view .journey [data-do].btn.primary, #view .journey .btn.primary, #view [data-do].btn.primary');if(j){const d=j.dataset.do+' '+(j.dataset.a||'')+' "'+j.textContent.trim().slice(0,40)+'"';
    /* the same button, the same job, six presses in a row (two minutes): it is waiting on something, so do something else */
    const pk=title0+d+(DQ.act?DQ.act.kind+DQ.act.id:'');window.SAME=window.SAMEKEY===pk?(window.SAME||0)+1:0;window.SAMEKEY=pk;const alt=document.querySelector('#view [data-do="homesuggestion"]');if(window.SAME>=6&&alt){window.SAME=0;LOG.push({t:+(DQ.S.playtime/60000).toFixed(1),k:'NO PROGRESS',s:title0+' > '+d});if(!DQ.act&&window.WAITED===title0){spar();return 'STILL WAITING ('+title0+'), fighting meanwhile';}window.WAITED=title0;alt.click();return 'NO PROGRESS at '+title0+' > '+d+', Something else';}
    j.click();
    if(j.dataset.do==='journeytask'&&!(DQ.act&&DQ.act.kind===j.dataset.a&&DQ.act.id===j.dataset.b)){const l=lower(j.dataset.a,j.dataset.b);if(l)return 'TOO EARLY at '+title0+' > '+d+', working '+l+' until it opens';}
    if(j.dataset.do==='route'){const tp=document.querySelector('#view .task-primary:not([disabled])');if(tp&&!/stop/i.test(tp.textContent)){tp.click();return 'click '+d+' then '+tp.textContent.trim().slice(0,30);}}
    /* a quest's animal: Home's button opens the Hunting page with it picked, and Hunt starts it, whatever is running */
    if(j.dataset.do==='huntquest'&&DQ.ui.view==='hunting'){const hb=[...document.querySelectorAll('#view .task-primary:not([disabled]), #view .btn.primary:not([disabled])')].find(b=>/^hunt/i.test(b.textContent.trim()));if(hb){hb.click();return 'click '+d+' then '+hb.textContent.trim().slice(0,30);}}
    if(j.dataset.do==='journeysupply'){const qb=document.querySelector('#view [data-do="buy"][data-a="'+j.dataset.a+'"][data-b="'+(j.dataset.b||1)+'"]:not([disabled])');if(qb){const had=DQ.have(j.dataset.a);DQ.ui.DO.buy(j.dataset.a,j.dataset.b||1);return 'click '+d+' then buy '+(DQ.have(j.dataset.a)-had);}} /* the shop's own Buy, as a player presses it (22 Dec 2026) */
    if(j.dataset.do==='localroute'){const lb=document.querySelector('#view [data-do="localbuy"]:not([disabled])');if(lb){lb.click();return 'click '+d+' then '+lb.textContent.trim().slice(0,30);}}
    if(!DQ.act&&!document.querySelector('.modal')){const c=document.querySelector('#view [data-do="projectgive"]:not([disabled]), #view .task-primary:not([disabled]), #view [data-do="huntarea"], #view [data-do="qstart"]');if(c){c.click();return 'click '+d+' then '+c.textContent.trim().slice(0,30);}}
    return 'click '+d;}}
  return null;};
 window.run=sec=>{for(let i=0;i<sec;i++){DQ.S.playtime+=1000;DQ.advanceTime(1000,1000,DQ.act?DQ.act.progress||0:0);if(i%10===0)DQ.emit('ui');}};},{ALLOW:ALLOW_LIST,OPENING});
const readState = () => p.evaluate(() => ({
  hero: DQ.advLvl(), combat: DQ.combatLvl(), coins: DQ.S.coins,
  hp: [Math.round(DQ.S.hp), DQ.maxHp()], inventorySlots: Object.keys(DQ.S.inv).length,
  inventory: DQ.S.inv, activity: DQ.act ? { kind: DQ.act.kind, id: DQ.act.id } : null,
  lv: Object.fromEntries(Object.keys(DQ.S.xp).filter(k => DQ.S.xp[k] > 0).map(k => [k, DQ.lvl(k)])),
  quests: DQ.S.q, stats: DQ.S.stats, next: DQ.journeyNext(),
}));
const initial = await readState();
let lastNext='';const acts=[], snapshots=[], diary=[];
for(let m=0;m<MIN*2;m++){ // half-minute steps
 for(let k=0;k<3;k++){const r=await p.evaluate(()=>step());if(r){acts.push((m/2).toFixed(1)+'m '+r);await p.waitForTimeout(150);}else break;}
 await p.evaluate(()=>run(30));
 /* two drawn frames between steps, or the browser never frees the pictures it has finished with and a two-hour run grows to several GB */
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const nx=await p.evaluate(()=>{DQ.go('overview');const h=document.querySelector('#view .journey h2, #view .journey h3, #view h2');return (h?h.textContent.trim():'')+' | act: '+(DQ.act?DQ.actLabel():'none');});
 const minute=(m+1)/2;
 if ([5, 15, 30, 45, 60, MIN].includes(minute)) snapshots.push({ minute, ...await readState() });
 /* the diary (23 Dec 2026): what the hero is doing each half minute and how many things have been done, opened or asked */
 diary.push(await p.evaluate(minute=>({ minute, act: DQ.act ? DQ.act.kind+':'+DQ.act.id : null, sk: DQ.act ? DQ.actSkill(DQ.act) : null, hero: DQ.advLvl(), combat: DQ.combatLvl(), coins: DQ.S.coins,
  lv: Object.fromEntries(Object.keys(DQ.S.xp).filter(k => DQ.S.xp[k] > 0).map(k => [k, DQ.lvl(k)])), open: DQ.data.SKILLS.filter(k => DQ.skillUnlocked(k.id)).map(k => k.id), done: Object.values(DQ.S.q).filter(q => q.s === 'done').length,
  active: Object.values(DQ.S.q).filter(q => q.s === 'active' || q.s === 'ready').length, waiting: (DQ.S.inbox || []).length, projects: Object.keys(DQ.S.projects).length, kinds: Object.keys(DQ.S.beast.kills || {}).length }), minute));
 if(nx!==lastNext){acts.push((m/2).toFixed(1)+'m NEXT: '+nx);lastNext=nx;}
}
const log=await p.evaluate(()=>LOG);const st=await p.evaluate(()=>({hero:DQ.advLvl(),combat:DQ.combatLvl(),coins:DQ.S.coins,lv:Object.fromEntries(Object.keys(DQ.S.xp).filter(k=>DQ.S.xp[k]>0).map(k=>[k,DQ.lvl(k)])),q:Object.entries(DQ.S.q).map(([k,v])=>k+':'+v.s).join(' ')}));
console.log('== ACTIONS');acts.forEach(a=>console.log(a));console.log('== LOG');log.forEach(l=>console.log(l.t+'m',l.k,l.s));console.log('== STATE',JSON.stringify(st));const tiers=await p.evaluate(()=>({TIERS,TIER_ITEMS,KILLS}));console.log('== LOOT TIERS',JSON.stringify(tiers));console.log('errors',errs);
if (process.env.EVIDENCE) {
 const events = log.filter(e => e.k === 'MODAL' || e.k.startsWith('note:'));
 const counts = windows => {
  const result={};
  for (const e of events.filter(windows)) {
   const key=e.k === 'MODAL' ? 'modal' : e.k.split(':')[1];
   result[key]=(result[key] || 0)+1;
  }
  return result;
 };
 const windows = [[0, 5], [5, 15], [15, 30], [30, Infinity]].map(([start, end]) => ({
  start, end: Math.min(end, MIN), counts: counts(e => e.t >= start && e.t < end),
 })).filter(w => w.start < MIN);
 writeFileSync(process.env.EVIDENCE, JSON.stringify({ initial, snapshots, diary, actions: acts, log, events: events.length,
  counts: counts(() => true), windows, lootTiers: tiers, errors: errs }, null, 2) + '\n');
}
if (errs.length) process.exitCode=1;
} finally { await b.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
