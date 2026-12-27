/* Earned content stays New until explicitly selected. Page opens, hover and automatic task choices do not acknowledge it.
   "New" means one thing (owner, 18 Dec 2026, Pass 1): one readable New label in the row's own top-right slot while the
   row is on the page; while it is out of sight, one quiet ring on the nearest closed tab, else on its skill's rail row;
   never both, and never on an ancestor of a row that is showing. The bell keeps the record. */
(() => {
const Q=window.DQ,D=Q.data,U=Q.ui,P='newUnlock:';
const store=()=>Q.S.seen||(Q.S.seen={});
const parse=key=>{const m=String(key).match(/^feature:([^:]+):(\d+):([\s\S]+)$/);if(m&&D.SK[m[1]])return {sk:m[1],level:+m[2],name:m[3],key};const v=store()[P+key];return v&&typeof v==='object'&&(D.SK[v.sk]||v.page)?{...v,key}:null;};
/* only things with a row to pick carry a dot (a perk or a piece of gear has none, so its dot could never clear; the level note names it) */
const ROWS=new Set(['recipe','node','sail','course','fieldwork','crop','animal','spell','art','ability','study-tier','method','tier']);
const hasRow=x=>x.system||!Q.unlockDestination||ROWS.has(Q.unlockDestination(x.sk,x.level,x.name)?.kind);
Q.newUnlocks=sk=>Object.keys(store()).filter(k=>k.startsWith(P)&&store()[k]).map(k=>parse(k.slice(P.length))).filter(x=>x&&(!sk||x.sk===sk)&&hasRow(x));
const pageOf=x=>x.page||D.SK[x.sk]?.page;
Q.ackUnlock=key=>{delete store()[P+key];paint();};
Q.markNewUnlock=o=>{if(!o||Q.forecasting)return;const x=parse(o.key);if(x){if(!x.system&&hasRow(x))store()[P+x.key]=true;}else if((D.SK[o.skill]||o.page)&&/^(sysopen:|feature:)/.test(o.key||''))store()[P+o.key]={sk:D.SK[o.skill]?o.skill:null,page:o.page||D.SK[o.skill].page,name:o.sysName||o.name||o.title,system:true};};
const record=Q.bellRecord;
Q.bellRecord=(o,...a)=>{Q.markNewUnlock(o);return record(o,...a);};
const destination=x=>x.system?{kind:'system',id:x.key,go:()=>{if(x.key==='feature:burglary')U.thiefTab='burgle';if(x.key==='feature:heists')U.thiefTab='heist';Q.go(pageOf(x));}}:Q.unlockDestination?.(x.sk,x.level,x.name);
Q.ackUnlockDestination=(kind,id)=>{for(const x of Q.newUnlocks()){const r=destination(x);if(r?.kind===kind&&r.id===id)delete store()[P+x.key];}paint();};
const targets=(x,r)=>{
 const all=[...document.querySelectorAll('#view [data-do], .modal [data-do]')];if(!r)return [];
 const q=v=>Q.esc(String(v));
 /* a method chosen from a dropdown: its option in the list (the list is drawn while it is open) */
 const opts=r.kind==='method'?[...document.querySelectorAll(`#view .lw-dropdown[data-do-act="depthmethod"][data-act-a="${q(x.sk)}"] .lw-dd-opt[data-value="${q(r.id)}"]`)]:[];
 return opts.concat(all.filter(e=>{/* a row short of materials still shows it is new: the level that opened it is met */const a=e.dataset.a,b=e.dataset.b,k=e.dataset.do;
 if(k==='newunlock')return false;
 if(['recipe','node','sail','course','fieldwork'].includes(r.kind))return k==='taskselect'&&b===String(r.id);
 if(r.kind==='crop')return k==='seed'&&a===r.id;
 if(r.kind==='animal')return k==='buyanimal'&&a===r.id;
 if(r.kind==='spell')return k==='spell'&&a===r.id;
 if(r.kind==='art')return k==='artpick'&&b===r.id;
 if(r.kind==='ability')return k==='abil'&&a===r.id;
 if(r.kind==='study-tier')return k==='researchtier'&&a===String(r.id);
 if(r.kind==='method')return k==='depthmethod'&&a===x.sk&&b===String(r.id);
 if(r.kind==='tier')return (k==='hunttier'||k==='capturetier')&&a===String(r.id);
 return false;}));
};
/* New is only on what the hero can do now (owner, 27 Dec 2026): a recipe whose ingredients nobody has found yet, or a thing in a
   town not reached, waits, and is marked New the day it opens. Being short of materials is not a lock */
const can=r=>{if(!r)return true;const c=r.kind==='recipe'&&D.RECIPES[r.id];if(c)return !Q.recipeDiscovery?.(c)&&!Q.recipeGate?.(c)&&(!Q.recipeLvlOk||Q.recipeLvlOk(c));
 const t=r.kind==='fieldwork'?String(r.id).replace(/^lure:/,''):r.kind==='node'?(D.NODE[r.id]||Object.values(D.NODE).find(n=>n.id===r.id))?.town:null;return !t||!D.TOWN[t]||Q.townUnlocked(t);};
const shut=e=>e.classList.contains('locked')||e.getAttribute('aria-disabled')==='true'||e.disabled;
const LABEL='<span class="unlock-new-badge" role="img" aria-label="New">New</span>',CUE='<span class="unlock-new-badge nl-cue" role="img" aria-label="Something new inside"></span>';
const dot=(e,cue)=>{if(!e||e.querySelector(':scope > .unlock-new-badge, :scope .dk-top > .unlock-new-badge'))return;const at=e.querySelector('.dk-top')||e;const lv=at.querySelector(':scope > b.mono');at.insertAdjacentHTML('beforeend',cue?CUE:LABEL);if(lv)at.appendChild(lv);};
/* the category tab a recipe sits under (and its type tab), so a new one inside a closed category still shows */
const parents=(x,r)=>{if(r&&r.kind==='method')return [...document.querySelectorAll(`#view .lw-dropdown[data-do-act="depthmethod"][data-act-a="${Q.esc(String(x.sk))}"] .lw-dd-btn`)];if(!r||r.kind!=='recipe'||!D.RECIPES[r.id]||!Q.recipeGroup)return [];const g=Q.recipeGroup(D.RECIPES[r.id]),sk=x.sk,q=v=>Q.esc(String(v));
 return [...document.querySelectorAll(`#view [data-do="tab"][data-a="${q(sk)}"][data-b="${q(g.g)}"]`),...(g.s?document.querySelectorAll(`#view [data-do="tab"][data-a="${q(sk+'sub')}"][data-b="${q(g.s)}"]`):[])];};
function paint(){
 if(!document.getElementById('view'))return;
 document.querySelectorAll('.unlock-new-badge').forEach(e=>e.remove());
 const all=Q.newUnlocks();if(!all.length)return;
 const rail=new Set();
 for(const x of all){
  const r=destination(x);if(!x.system&&!can(r))continue;
  const here=pageOf(x)===U.view||(U.view==='combat'&&['melee','ranged','magic'].includes(pageOf(x)));
  if(here){const rows=targets(x,r);
   /* the row is showing: its label is the only mark */
   if(rows.length){rows.filter(e=>!shut(e)).forEach(e=>dot(e));continue;}
   /* hidden under a closed tab or a method's dropdown: the nearest one (the type tab before its category) */
   const up=parents(x,r).filter(e=>e.getAttribute('aria-selected')!=='true'&&!e.classList.contains('on'));if(up.length){dot(up[up.length-1],true);continue;}
   if(parents(x,r).length)continue;}
  rail.add(pageOf(x));
 }
 for(const p of rail)for(const e of document.querySelectorAll(`#skilldock .dk[data-a="${Q.esc(p)}"], #combatnav [data-a="${Q.esc(p)}"]`))dot(e,true);
}
U.DO.newunlock=key=>{const x=parse(key);if(!x)return;const r=destination(x);if(!r)return;Q.ackUnlock(key);r.go();paint();};
document.addEventListener('click',e=>{const el=e.target.closest('[data-do]');if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;
 const hit=Q.newUnlocks().filter(x=>targets(x,destination(x)).includes(el));for(const x of hit)delete store()[P+x.key];if(hit.length)requestAnimationFrame(paint);
},true);
const render=U.render;U.render=(...a)=>{const r=render(...a);paint();return r;};
for(const f of ['renderDock','renderRail']){const f0=U[f];if(f0)U[f]=(...a)=>{const r=f0(...a);paint();return r;};}
let queued=false,last='';Q.on('ui',()=>{const all=Q.newUnlocks(),key=U.view+JSON.stringify(all.map(x=>[x.key,x.system||can(destination(x))]));if(key===last||queued)return;last=key;queued=true;requestAnimationFrame(()=>{queued=false;paint();});});

/* choosing a method from its dropdown is the explicit selection that clears its dot */
const dm=U.DO.depthmethod;if(dm)U.DO.depthmethod=(sk,id,...a)=>{const r=dm(sk,id,...a);for(const x of Q.newUnlocks(sk)){const d=destination(x);if(d&&d.kind==='method'&&String(d.id)===String(id))delete store()[P+x.key];}paint();return r;};
})();
