/* Earned content stays New until explicitly selected. Page opens and automatic task choices do not acknowledge it. */
(() => {
const Q=window.DQ,D=Q.data,U=Q.ui,P='newUnlock:';
const store=()=>Q.S.seen||(Q.S.seen={});
const parse=key=>{const m=String(key).match(/^feature:([^:]+):(\d+):([\s\S]+)$/);if(m&&D.SK[m[1]])return {sk:m[1],level:+m[2],name:m[3],key};const v=store()[P+key];return v&&typeof v==='object'&&D.SK[v.sk]?{...v,key}:null;};
Q.newUnlocks=sk=>Object.keys(store()).filter(k=>k.startsWith(P)&&store()[k]).map(k=>parse(k.slice(P.length))).filter(x=>x&&(!sk||x.sk===sk));
Q.ackUnlock=key=>{delete store()[P+key];paint();};
Q.markNewUnlock=o=>{if(!o||Q.forecasting)return;const x=parse(o.key);if(x)store()[P+x.key]=true;else if(D.SK[o.skill]&&/^(sysopen:|feature:)/.test(o.key||''))store()[P+o.key]={sk:o.skill,name:o.sysName||o.name||o.title,system:true};};
const record=Q.bellRecord;
Q.bellRecord=(o,...a)=>{Q.markNewUnlock(o);return record(o,...a);};
const destination=x=>x.system?{kind:'system',id:x.key,go:()=>{if(x.key==='feature:burglary')U.thiefTab='burgle';if(x.key==='feature:heists')U.thiefTab='heist';Q.go(D.SK[x.sk].page);}}:Q.unlockDestination?.(x.sk,x.level,x.name);
Q.ackUnlockDestination=(kind,id)=>{for(const x of Q.newUnlocks()){const r=destination(x);if(r?.kind===kind&&r.id===id)delete store()[P+x.key];}paint();};
const targets=(x,r)=>{
 const all=[...document.querySelectorAll('#view [data-do], .modal [data-do]')];if(!r)return [];
 return all.filter(e=>{if(e.classList.contains('locked')||e.disabled||e.getAttribute('aria-disabled')==='true')return false;const a=e.dataset.a,b=e.dataset.b,k=e.dataset.do;
 if(k==='newunlock')return false;
 if(['recipe','node','sail','course','fieldwork'].includes(r.kind))return k==='taskselect'&&b===String(r.id);
 if(r.kind==='crop')return k==='seed'&&a===r.id;
 if(r.kind==='animal')return k==='buyanimal'&&a===r.id;
 if(r.kind==='spell')return k==='spell'&&a===r.id;
 if(r.kind==='art')return k==='artpick'&&b===r.id;
 if(r.kind==='ability')return k==='abil'&&a===r.id;
 if(r.kind==='study-tier')return k==='researchtier'&&a===String(r.id);
 return false;});
};
function paint(){
 const view=document.getElementById('view');if(!view)return;
 view.querySelector('.new-unlocks')?.remove();document.querySelectorAll('.unlock-new-badge').forEach(e=>e.remove());
 const rows=Q.newUnlocks().filter(x=>D.SK[x.sk].page===U.view);if(!rows.length)return;
 const box=document.createElement('section');box.className='panel new-unlocks';box.setAttribute('aria-label','Newly unlocked choices');
 box.innerHTML='<h2>New in this skill</h2><div class="btnrow wrap">'+rows.map(x=>`<button class="btn sm" data-do="newunlock" data-a="${Q.esc(x.key)}"><span class="unlock-new-label">New</span> ${Q.esc(x.name)}</button>`).join('')+'</div>';
 view.prepend(box);
 for(const x of rows)for(const e of targets(x,destination(x))){const badge=document.createElement('span');badge.className='unlock-new-badge';badge.textContent='New';e.appendChild(badge);}
}
U.DO.newunlock=key=>{const x=parse(key);if(!x)return;const r=destination(x);if(!r)return;Q.ackUnlock(key);r.go();paint();};
document.addEventListener('click',e=>{const el=e.target.closest('[data-do]');if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;
 const hit=Q.newUnlocks().filter(x=>targets(x,destination(x)).includes(el));for(const x of hit)delete store()[P+x.key];if(hit.length)requestAnimationFrame(paint);
},true);
const render=U.render;U.render=(...a)=>{const r=render(...a);paint();return r;};
let queued=false,last='';Q.on('ui',()=>{const key=U.view+JSON.stringify(Q.newUnlocks());if(key===last||queued)return;last=key;queued=true;requestAnimationFrame(()=>{queued=false;paint();});});
})();
