/* Shared experience rules: short help on demand, one skill menu, clear battle preparation. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,{esc,ico}=Q,S=()=>Q.S;
UI.DO.pagehelp=()=>{
 const sk=D.SKILLS.find(s=>s.page===UI.view),lesson=Q.skillLessons[sk?.id||UI.view];
 const body=`<div class="help-read">${lesson?`<p>${esc(lesson.text)}</p>${lesson.towards?`<p>${esc(lesson.towards)}</p>`:''}<p><b>Try this:</b> ${esc(lesson.goal)}</p>`:UI.skillGuide?.(sk?.id)||''}</div>`; /* parchment for reading (Materials by role) */
 Q.modal({title:`${sk?.name||lesson?.title||Q.cap(UI.view)} help`,body,actions:[{label:'Got it',primary:true}]});
};
/* The field guide (Nov 2026, from the player: "the whole field guide, bestiary thing is a little confusing"): one name,
   one sentence on how it fills in, plain words instead of stamps, and any creature a quest asks you to study shown
   first, by name, with a button. */
const combat=UI.V.combat;
UI.battleBrief=()=>{
 const m=Q.combatFocus(),known=Q.weakKnown(m),seen=!!(Q.fight&&Q.fight.id===m.id)||(S().beast.kills[m.id]||0)>0,dg=Q.dangerOf(m);
 const needs=t=>t==='pierce'?'ranged':['fire','frost','storm','aether'].includes(t)?'magic':null;
 const counters=known?Q.weakOf(m).weak.map(t=>{const sk=needs(t),locked=sk&&!Q.skillUnlocked(sk);return `${D.DTYPES[t].name} (${ {stab:'a dagger or knives',slash:'a sword',crush:'a warhammer',pierce:'a bow or crossbow',fire:'a fire spell',frost:'a frost spell',storm:'a storm spell',aether:'an aether spell'}[t]}${locked?`, once you learn ${D.SK[sk].name}`:''})`;}).join(', '):'';
 const tips=known?Q.matchup(m).slice(0,2).map(([kind,line])=>`<span class="${kind==='good'?'ok':kind==='bad'?'bad':'dim'}">${esc(line)}</span>`).join(''):`<span>Beat this creature ${D.STUDY_KILLS} times to learn its weak spots.</span>`;
 const intel=`<section class="panel battle-brief"><div class="phead"><h3>${seen?esc(m.name):'Unknown creature'}: preparation</h3><button class="btn sm" data-do="guide" data-a="${m.id}">Field guide</button></div><p class="danger ${dg.key}"><b>${dg.label}</b>, ${esc(dg.why)}</p><div class="battle-facts"><span>Level <b>${m.cl}</b></span><span>Health <b>${m.hp}</b></span><span>Hits up to <b>${m.max}</b></span></div><div class="battle-advice">${counters?`<span class="ok">Try ${esc(counters)}</span>`:''}${tips}</div><div class="btnrow"><button class="btn sm" data-do="go" data-a="character">Equipment</button></div></section>`;
 return intel;
};
UI.V.combat=()=>combat().replace('<!--battle-brief-->',()=>UI.battleBrief());
const render=UI.render;
UI.render=fresh=>{
 render(fresh);
 /* a focused card (from a level-up note) keeps its highlight across re-renders until it has played */
 const sp=UI.spot;if(sp){if(Date.now()>sp.until)UI.spot=null;else{const el=document.querySelector(`.illustrated-card[data-b="${sp.id}"]`);if(el)el.classList.add('spotlight');}}
 const view=document.getElementById('view');if(!view)return;
 const skill=D.SKILLS.find(s=>s.page===UI.view);
 if(UI.view==='combat'){view.querySelector('.howfight')?.remove();}
 placeHelp(view,skill);
};
/* "How to use <skill>" lives in the top bar beside the bell (owner, 12 Dec 2026: no blank space; it took a row of its
   own or floated over the page), shown only on a skill page or Combat. */
function placeHelp(view=document.getElementById('view'),skill=D.SKILLS.find(s=>s.page===UI.view)){
 const btns=document.querySelector('#hud .h-btns');btns?.querySelector('.hud-help')?.remove();
 if(!view||!btns)return;
 const on=(skill&&Q.skillUnlocked(skill.id)||UI.view==='combat')&&!view.querySelector('.locked-page');
 if(on)view.querySelectorAll('.guidep').forEach(e=>e.remove());
 /* the button always holds its place, hidden where there is no guide, so the page menu beside it never shifts; the info
    mark keeps it apart from the Journal's book (polish run, 12 Dec 2026) */
 const name=`How to use ${skill?.name||'Combat'}`,b=document.createElement('button');
 b.className='iconb hud-help';b.innerHTML=ico('info');
 if(on){b.dataset.do='pagehelp';b.setAttribute('aria-label',name);b.dataset.tip='text:'+name;}
 else{b.style.visibility='hidden';b.tabIndex=-1;b.setAttribute('aria-hidden','true');}
 btns.insertBefore(b,btns.querySelector('.bellb')||btns.firstChild);
}
const hud=UI.renderHud;if(hud)UI.renderHud=(...a)=>{const r=hud(...a);placeHelp();return r;};
})();
