/* Accepted quests use the existing saved pins, shared objective maths and journal routes. No auto-accept or reward claims.
   Permanent compact row below the menu; the game's own dropdown (UI.dropdown) overlays rather than displacing play; one quest is a plain name. */
(()=>{const Q=window.DQ,U=Q.ui,D=Q.data;let signature='';
const art=o=>{const p=Q.objectivePicture?.(o);if(!p)return `<span class="qt-art qt-fallback" aria-hidden="true">${Q.ico('quest')}</span>`;const unknown=p.mon&&!(Q.S.beast?.kills?.[p.mon]>0);const src=p.id&&Q.itemFineUrl?Q.itemFineUrl(p.id,2):p.url;return `<span class="qt-art${unknown?' unknown':''}" aria-hidden="true"><img src="${src}" width="${p.w>=32?p.w:32}" height="${p.h>=32?p.h:32}" alt="" draggable="false"></span>`;};
/* the quest the row shows: the first pin among accepted quests, else the first accepted */
const shown=()=>{const qs=accepted(),pins=Q.S?.pins||[];return qs.find(q=>pins[0]===q.id)||qs.find(q=>pins.includes(q.id))||qs[0]||null;};
U.trackedQuestId=()=>Q.S?shown()?.id||null:null;
const accepted=()=>D.QUESTS.filter(q=>['active','ready'].includes(Q.questState(q)));
function update(){const box=document.getElementById('quest-strip');if(!box||!Q.S)return;const qs=accepted(),pins=Q.S.pins||[],q=qs.find(q=>pins[0]===q.id)||qs.find(q=>pins.includes(q.id))||qs[0];
 /* a new hero's first instruction is First Steps here too, as on Home (owner, 20 Dec 2026) */
 const first=!qs.length&&D.QM.first_steps&&Q.questState(D.QM.first_steps)==='new';
 const sig=JSON.stringify([qs.map(x=>[x.id,Q.questState(x)]),q?.id,first]);
 if(sig!==signature||!box.firstChild){signature=sig;const focused=box.contains(document.activeElement);box.innerHTML=qs.length?`<div class="qt-choice"><span class="qt-emblem" aria-hidden="true">${Q.ico('quest')}</span>${qs.length>1&&U.dropdown?U.dropdown({id:'questrow',label:'Quest',value:q.id,act:{do:'qtpick',a:'row'},options:qs.map(x=>({value:x.id,label:x.name,note:Q.questState(x)==='ready'?'Ready to return':''}))}):`<b class="qt-name">${Q.esc(q.name)}</b>`}</div><div class="qt-objectives" aria-live="off"></div><button class="btn qt-act" data-do="questcontinue" data-a="${Q.esc(q.id)}">Next step</button><button class="btn" data-do="openquest" data-a="${Q.esc(q.id)}" aria-label="Open tracked quest details" data-qt-details>Details</button>`:first?`<span class="qt-emblem" aria-hidden="true">${Q.ico('quest')}</span><span class="qt-empty">${Q.esc(D.QM.first_steps.name)}</span><button class="btn qt-first" data-do="qstart" data-a="first_steps">Choose your first job</button>`:`<span class="qt-emblem" aria-hidden="true">${Q.ico('quest')}</span><span class="qt-empty">Your next chapter</span><span class="qt-hint">Accept a quest to track your next steps here.</span><button class="btn" data-do="go" data-a="quests">Find a quest</button>`;if(focused)box.querySelector('.lw-dd-btn,button')?.focus({preventScroll:true});}
 if(!q)box.classList.remove('qt-complete');
 if(q){const progress=U.questProgress(q),target=box.querySelector('.qt-objectives'),ready=progress.state==='ready';const html=ready?`<span class="qt-ready" data-view="${Q.esc(q.id)}"><span class="qt-ready-icon" aria-hidden="true">${Q.ico('check')}</span><span><b>Quest complete</b><small>Return to ${Q.esc(q.giver)}</small></span></span>`:(()=>{const now=q.obj.findIndex((o,j)=>progress.values[j]<o.n);return q.obj.map((o,j)=>{const n=progress.values[j],met=n>=o.n,pct=Math.min(100,n/o.n*100);return `<span class="qt-objective${met?' met':''}${j===now?' qt-now':''}"${j===now?' aria-current="step"':''} title="${Q.esc(o.label)} - ${Q.fmt(n)}/${Q.fmt(o.n)}">${art(o)}<span class="qt-objective-copy"><span class="qt-objective-line"><span>${Q.esc(o.label)}</span><b>${met?'&#10003; ':''}${Q.fmt(n)}<em>/${Q.fmt(o.n)}</em></b></span><span class="qt-meter" role="progressbar" aria-label="${Q.esc(o.label)}" aria-valuemin="0" aria-valuemax="${o.n}" aria-valuenow="${n}"><i style="width:${pct}%"></i></span></span></span>`;}).join('');})();box.classList.toggle('qt-complete',ready);if(target.innerHTML!==html)target.innerHTML=html;const action=box.querySelector('.qt-act');const text=ready?'View reward':'Next step';action.dataset.do=ready?'questview':'questcontinue';if(action.textContent!==text)action.textContent=text;/* one way in when it's done: View reward is the details */const more=box.querySelector('[data-qt-details]');if(more)more.hidden=ready;}
 U.prepareControlLanguage?.();}
// Replaces old multi-chip pins; retain the project tracker's independent hook.
U.renderPins=()=>{const pins=document.getElementById('pins');if(pins)pins.replaceChildren();update();U.renderTracker?.();};
/* the quest row uses the game's own dropdown (owner, 18 Dec 2026); picking only changes which quest is tracked */
U.DO.qtpick=(a,id)=>{if(!accepted().some(q=>q.id===id))return;Q.S.pins=[id,...(Q.S.pins||[]).filter(x=>x!==id)].slice(0,3);Q.save();signature='';update();document.querySelector('#quest-strip .lw-dd-btn')?.focus({preventScroll:true});};
Q.on('ui',update);Q.on('quests',()=>{signature='';update();});
const render=U.render;U.render=(...a)=>{const r=render(...a);update();return r;};
U.updateQuestTracker=update;
/* A finished quest's row opens its own card on the Quests page, picked and in view, and hands nothing in: Claim reward is
   on the card (owner, 26 Dec 2026). The card takes the focus, not its button, so a held Enter can't claim by itself. */
/* its words are plain text you can click too: the button beside them is the one for the keyboard */
document.addEventListener('click',e=>{const w=e.target.closest?.('#quest-strip .qt-ready[data-view]');if(w)U.DO.questview(w.dataset.view);});
U.DO.questview=id=>{const q=D.QM[id];if(!q)return;if(U.view!=='quests')U.returnTo={page:U.view,label:U.placeName(U.view)};U.DO.openquest(id);
 document.querySelector('.qrow.on')?.scrollIntoView({block:'nearest'});const card=document.getElementById('q-'+id);if(!card)return;card.tabIndex=-1;card.setAttribute('aria-label',q.name+(Q.questState(q)==='ready'?', ready to hand in':''));card.focus({preventScroll:true});const box=card.closest('.qdetail');if(box)box.scrollTop=0;};
/* A quest objective the running task served is met while the task keeps going (owner, 20 Dec 2026: "Nudge, keep
   working"): the Now card says so and offers the next objective, which a click selects without starting; the quest
   row rings that objective. Held in memory only; it goes when the task changes or the quest moves on. */
let nudge=null;const actKey=()=>Q.act?Q.act.kind+':'+Q.act.id:'';
Q.on('objdone',(qid,i,next)=>{if(Q.sim?.on||Q.forecasting||!actKey())return;nudge={q:qid,i,next,act:actKey()};U.renderHud?.();signature='';update();});
const live=()=>{if(!nudge||!Q.S)return null;const q=D.QM[nudge.q],st=q&&Q.S.q[q.id];
 if(!st||Q.questState(q)!=='active'||actKey()!==nudge.act||Q.objProg(q,st,nudge.next)>=q.obj[nudge.next].n){nudge=null;return null;}return nudge;};
U.nowNudge=()=>{const n=live();if(!n)return '';const q=D.QM[n.q],o=q.obj[n.i],nx=q.obj[n.next];
 return `<span class="now-nudge" role="status"><small>${Q.ico('check')}${Q.esc(o.label)}</small><button class="btn sm" data-do="questcontinue" data-a="${Q.esc(q.id)}" data-tip="text:${Q.esc(q.name)}: select the next part. Your task keeps running until you start it.">Next: ${Q.esc(nx.label)}</button></span>`;};
const ring=()=>{const box=document.getElementById('quest-strip');if(!box)return;const n=live(),on=!!n&&n.q===U.trackedQuestId();if(box.classList.contains('qt-nudge')!==on)box.classList.toggle('qt-nudge',on);
 if(!n&&document.querySelector('#nowcard .now-nudge'))U.renderHud?.();};
Q.on('ui',ring);
})();
