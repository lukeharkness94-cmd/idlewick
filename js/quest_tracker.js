/* Accepted quests use the existing saved pins, shared objective maths and journal routes. No auto-accept or reward claims.
   Permanent compact row below the menu; native select is keyboard accessible and overlays rather than displacing play. */
(()=>{const Q=window.DQ,U=Q.ui,D=Q.data;let signature='';
const accepted=()=>D.QUESTS.filter(q=>['active','ready'].includes(Q.questState(q)));
function update(){const box=document.getElementById('quest-strip');if(!box||!Q.S)return;const qs=accepted(),pins=Q.S.pins||[],q=qs.find(q=>pins[0]===q.id)||qs.find(q=>pins.includes(q.id))||qs[0];
 const sig=JSON.stringify([qs.map(x=>[x.id,Q.questState(x)]),q?.id]);
 if(sig!==signature||!box.firstChild){signature=sig;const focused=box.contains(document.activeElement);box.innerHTML=qs.length?`<label class="qt-choice"><span>Quest</span><select id="qt-select" aria-label="Tracked quest">${qs.map(x=>`<option value="${Q.esc(x.id)}"${q.id===x.id?' selected':''}>${Q.esc(x.name)}${Q.questState(x)==='ready'?' - ready to return':''}</option>`).join('')}</select></label><div class="qt-objectives" aria-live="off"></div><button class="btn" data-do="questcontinue" data-a="${Q.esc(q.id)}">Next step</button><button class="btn" data-do="openquest" data-a="${Q.esc(q.id)}" aria-label="Open tracked quest details">Details</button>`:`<span class="qt-empty">No accepted quests</span><span class="qt-hint">Accept a quest to track your next steps here.</span><button class="btn" data-do="go" data-a="quests">Find a quest</button>`;if(focused)box.querySelector('select,button')?.focus({preventScroll:true});}
 if(q){const progress=U.questProgress(q),target=box.querySelector('.qt-objectives'),ready=progress.state==='ready';const html=ready?`<span class="qt-ready">Ready to return to ${Q.esc(q.giver)}</span>`:q.obj.map((o,j)=>`<span class="qt-objective${progress.values[j]>=o.n?' met':''}" title="${Q.esc(o.label)}"><span>${Q.esc(o.label)}</span><b>${Q.fmt(progress.values[j])}/${Q.fmt(o.n)}</b></span>`).join('');if(target.innerHTML!==html)target.innerHTML=html;const action=box.querySelector('[data-do=questcontinue]');const text=ready?'Return to giver':'Next step';if(action.textContent!==text)action.textContent=text;}
 U.prepareControlLanguage?.();}
// Replaces old multi-chip pins; retain the project tracker's independent hook.
U.renderPins=()=>{const pins=document.getElementById('pins');if(pins)pins.replaceChildren();update();U.renderTracker?.();};
document.addEventListener('change',e=>{if(e.target.id!=='qt-select')return;const id=e.target.value;if(!accepted().some(q=>q.id===id))return;Q.S.pins=[id,...(Q.S.pins||[]).filter(x=>x!==id)].slice(0,3);Q.save();signature='';update();});
Q.on('ui',update);Q.on('quests',()=>{signature='';update();});
const render=U.render;U.render=(...a)=>{const r=render(...a);update();return r;};
U.updateQuestTracker=update;
})();
