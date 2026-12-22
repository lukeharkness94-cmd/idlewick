/* Hearthside Journal extends the existing journey and screen components; it never starts work on navigation. */
(() => {
const Q=window.DQ,D=Q.data,U=Q.ui,S=()=>Q.S,{esc,ico}=Q;
document.documentElement.classList.add('hearthside');
const questFor=next=>{
 if(D.QM[next.a])return D.QM[next.a];
 if(next.action==='journeytask')return Q.questLinks?.(next.a,next.b)?.[0]?.q||null;
 if(next.action==='go'&&next.a==='quests')return D.QM.first_steps&&Q.questState(D.QM.first_steps)!=='done'?D.QM.first_steps:null;
 return null;
};
const journey0=U.journeyPanel;
U.journeyPanel=()=>{
 const html=journey0(),next=Q.journeyNext(),main=Q.mainQuestProgress?.(),q=main ? D.QM[main.id] : questFor(next);
 if(Q.goalDone()&&!main)return html;
 const t=document.createElement('template');t.innerHTML=html;const panel=t.content.querySelector('.journey');if(!panel)return html;
 if(next.optional){
  const kicker=panel.querySelector('.phead .k');
  if(kicker)kicker.textContent='Optional side story';
 }
 const taskButton=panel.querySelector('.btn.primary');
 if(taskButton&&next.action==='journeytask'){
  const recipe=next.a==='recipe'&&D.RECIPES[next.b],node=D.NODE[next.a+':'+next.b],running=Q.act?.kind===next.a&&Q.act?.id===next.b;
  const verb=recipe?({cooking:'Cook',smithing:recipe.ev==='smelt'?'Smelt':'Forge',crafting:'Craft',carpentry:'Make'}[recipe.skill]||'Make'):({fish:'Fish',wood:'Chop',mine:'Mine',thieve:'Pickpocket'}[next.a]||'Start');
  taskButton.textContent=running?'Open the active task':verb+' '+(recipe?.name||node?.name||next.title);
 }

 const completion=panel.querySelector('.journey-done');if(completion){if(q)completion.remove();else{completion.innerHTML='<b>Done when:</b> '+esc(completion.textContent.trim().replace(/^Done when\s*/i,''));completion.classList.add('hs-completion-hint');}}
 if(!q)return panel.outerHTML;
 const state=Q.questState(q),p=S().q[q.id];
 const person=document.createElement('div');person.className='hs-chapter-person';person.innerHTML=`${Q.folkPortrait(q.giver,64)}<div><small>${q.main?'Main story':'Side story'} · ${esc(D.TOWN[q.town].name)}</small><h3>${esc(q.name)}</h3><small>${esc(q.giver)}</small></div>`;panel.prepend(person);
 const rows=document.createElement('div');rows.className='hs-chapter-steps';rows.setAttribute('aria-label','Chapter progress');
 rows.innerHTML=q.obj.map((o,i)=>{const have=state==='done'?o.n:Math.min(o.n,Q.objProg(q,p,i)),done=have>=o.n;return `<div class="hs-chapter-step"><span>${done?ico('check'):U.objectiveIcon(q,o)}${esc(o.label)}</span><b class="mono" ${p?`data-b="qtxt:${q.id}:${i}"`:''}>${have} / ${o.n}</b></div>`;}).join('');
 const action=panel.querySelector('.btnrow');if(action)panel.insertBefore(rows,action);
 if(next.action==='go'&&next.a==='quests'&&state==='new'){const button=panel.querySelector('.btn.primary');if(button){button.dataset.do='openquest';button.dataset.a=q.id;button.textContent='Meet '+q.giver;}}
 return panel.outerHTML;
};
const i=U.homeSections.indexOf(journey0);if(i>=0)U.homeSections[i]=U.journeyPanel;
const home0 = U.V.overview, activity0 = U.V.activity;
const homeRate = () => {
 const act = Q.act;
 if (!act) return S().lastPlannedStop || 'Nothing running';
 const skill = Q.actSkill(act), node = D.NODE[act.kind + ':' + act.id], recipe = act.kind === 'recipe' && D.RECIPES[act.id];
 const xp = (recipe || node)?.xp;
 const rate = xp && skill && act.kind !== 'thieve' && !recipe?.burn ? `${Q.fmt(xp * Q.xpMult(skill) * 3600000 / Q.actDur(act))} XP/hour estimated` : 'Earnings vary';
 return `${Q.actLabel()} · Running · ${rate}`;
};
/* the board's tracks sit under Home's step from First Steps' hand-in, when Goblin Menace is offered (owner, 19 Dec 2026,
   polish sweep; it waited for Grubnash) */
const goalBoardUnlocked = () => S().q.first_steps?.s === 'done';
/* the step's title always shows (owner, 22 Dec 2026); a button that would only repeat it says the act instead, so nothing is
   said twice and the why line below has something to refer to */
const actLabel = n => n.action === 'equip' ? 'Wear it' : n.action === 'journeytask' && n.a === 'fight' ? (/^Challenge /.test(n.title) ? 'Challenge' : 'Start fighting') :
 ({ journeytask: 'Start', huntquest: 'Start fighting', journeytrain: 'Start fighting', journeytravel: 'Travel', projectfinish: 'Finish it', finishstarter: 'Finish it', questcontinue: 'Continue',
  makeopeningstool: 'Make it', projectgive: 'Deliver it' /* these two do the thing: never "Show me" */ })[n.action] || 'Show me';
const suggestionKey = next => [next.action, next.a, next.b].join('|');
/* Home always shows one concrete step (owner, 19 Dec 2026, polish sweep): "Something else" swaps between the road's
   step and the town's restoration, never to nothing; the choice is saved in S.homeAlt */
U.DO.homesuggestion = (_, how) => {
 if (how === 'late') { if (Q.lateSwap()) U.render(false); return; } /* js/late_goals.js */
 const state = S(), old = state.homeAlt;
 state.homeAlt = !old; delete state.homeDismissedSuggestion;
 if (!Q.save()) state.homeAlt = old;
 U.render(false);
};
const boardTracks = () => {
 const project = D.PROJECTS[S().pinnedProject];
 const quest = (S().pins || []).map(id => D.QM[id]).find(q => q && ['active', 'ready'].includes(Q.questState(q)));
 const pin = project && !S().projects[S().pinnedProject]
  ? `<button class="btn sm" data-do="openproject" data-a="${esc(S().pinnedProject)}">${esc(project.name)}</button>`
  : quest ? `<button class="btn sm" data-do="openquest" data-a="${esc(quest.id)}">${esc(quest.name)}</button>`
  : '<button class="btn sm" data-do="go" data-a="quests">Choose a quest to pin</button>';
 const id = Q.goalLong(), t = LONG[id], c = t.count();
 const pick = U.dropdown ? U.dropdown({ id: 'goal-long', label: 'Long-term', value: id, act: { do: 'goallong', a: '' },
   options: Object.entries(LONG).map(([k, x]) => { const n = x.count(); return { value: k, label: x.label, icon: ico(x.ic), note: `${Q.fmt(n.have)} / ${Q.fmt(n.need)}` }; }) }) : `<b>Long-term</b>`;
 return `<div class="home-board-tracks"><div><b>Pinned</b>${pin}</div><div class="home-long"><b>Long-term</b>${pick}<button class="btn sm" data-do="go" data-a="${t.page}" aria-label="Open ${esc(t.label)}">${ico(t.ic)}${Q.fmt(c.have)} / ${Q.fmt(c.need)}</button></div></div>`;
};
/* the Goal Board's long-term slot (owner, review A4, 13 Dec 2026: "an achievement or collection track the player picks"):
   each track is a real count read from the save and opens its own page; the pick is saved in S.goalLong, Trophy Hall
   until the player chooses */
const LONG = {
 /* the town you stand in, restored (owner, 19 Dec 2026): the default until it is done */
 restore: { get label() { return 'Restore ' + D.TOWN[S().town].name; }, ic: 'house', page: 'projects', count: () => { const all = Q.projectsForTown(S().town).filter(([, p]) => !p.relic); return { have: all.filter(([id]) => S().projects[id]).length, need: all.length }; } },
 trophies: { label: 'Trophy Hall', ic: 'trophy', page: 'museum', count: () => ({ have: Object.keys(S().museum?.got || {}).filter(key => key.startsWith('t:')).length, need: D.MONLIST.filter(m => (m.boss || m.mini) && !m.champ).length }) },
 achievements: { label: 'Achievements', ic: 'medal', page: 'achievements', count: () => ({ have: D.ACH.filter(a => S().ach?.[a.id]).length, need: D.ACH.length }) },
 wings: { label: 'Museum wings', ic: 'museum', page: 'museum', count: () => { const w = Q.museumProgress ? Q.museumProgress() : []; return { have: w.filter(x => x.done).length, need: w.length || (D.WINGS || []).length }; } },
 beasts: { label: 'Beasts kept', ic: 'paw', page: 'beastmastery', count: () => { const all = Q.collectiblePets ? Q.collectiblePets() : D.PETS.filter(p => p.collectible); return { have: all.filter(p => S().pets.owned[p.id]).length, need: all.length }; } },
 guide: { label: 'Creatures met', ic: 'book', page: 'bestiary', count: () => { const all = D.MONLIST.filter(m => !m.tower && !(Q.isAnimal && Q.isAnimal(m.id))); return { have: all.filter(m => (S().beast.kills[m.id] || 0) > 0).length, need: all.length }; } }
};
Q.goalLongTracks = LONG;
Q.goalLong = () => { if (Object.hasOwn(LONG, S().goalLong || '')) return S().goalLong; const c = LONG.restore.count(); return c.need && c.have < c.need ? 'restore' : 'trophies'; };
U.DO.goallong = (_, value) => {
 if (!Object.hasOwn(LONG, value) || !goalBoardUnlocked()) return;
 const state = S(), old = state.goalLong;
 state.goalLong = value;
 if (!Q.save()) state.goalLong = old;
 U.render(false);
};
const lateCards = list => list.length ? `<div class="home-late">${list.map(g => { const c = g.count(); return `<button class="btn home-late-card" data-do="go" data-a="${g.page}"><b>${esc(g.name)}</b><small>${Q.fmt(c.have)} of ${Q.fmt(c.need)} ${esc(g.said)}</small></button>`; }).join('')}</div>` : '';
const homeGlance = () => {
 const town = D.TOWN[S().town], main = Q.mainQuestProgress?.(), board = goalBoardUnlocked();
 const journey = board && S().journey === S().pinnedProject ? 'boss' : S().journey;
 /* every boss beaten: one late-game step, with three goals under it (js/late_goals.js) */
 const late = board ? Q.lateGoals() : [];
 let project = late.length ? null : [journey, !board && S().pinnedProject, !main && Q.closestRestoration()]
   .find(id => D.PROJECTS[id]?.town === town.id && !S().projects[id] && (!board || id !== S().pinnedProject));
 let next = Q.journeyNext(late.length ? 'boss' : project || journey);
 /* the other way forward: the town's restoration when the step is the road's, the road when it is a restoration */
 const altProject = !late.length && !project && board && Q.closestRestoration ? Q.closestRestoration() : null;
 const alt = board ? (project ? Q.journeyNext('boss') : altProject ? Q.journeyNext(altProject) : null) : null;
 const hasAlt = !!(alt && alt.title !== next.title);
 const firstTitle = next.title, swapped = hasAlt && !!S().homeAlt;
 if (swapped) { next = alt; project = project ? null : altProject; }
 const key = suggestionKey(next), show = true;
 const goal = project ? { name: D.PROJECTS[project].name, label: 'Needs met',
   have: Object.keys(D.PROJECTS[project].cost).length - Object.keys(Q.projectNeed(project)).length,
   need: Object.keys(D.PROJECTS[project].cost).length } : board && main && next.a !== main.id ? null : main;
 Q.homeGoalNow = goal; /* the hearth's notice board pins the same goal (js/hearth.js) */
 /* a checklist step (boss_checklist.js): its first open item is the main action, then Skip; the list sits in the card */
 const todo = next.checklist && next.checklist.items.find(i => !i.done && i.action);
 const button = next.checklist ? `${todo ? `<button class="btn primary" data-do="${todo.action.do}" data-a="${esc(todo.action.a)}">${esc(todo.key === 'armour' || todo.key === 'ability' ? todo.label : todo.action.text)}</button>` : ''}<button class="btn" data-do="bossprepskip" data-a="${esc(next.a || '')}">Skip checks</button>`
   : `<button class="btn primary" data-do="${next.action}" data-a="${esc(next.a || '')}" data-b="${esc(next.b || '')}">${next.action === 'qstart' ? DQ.acceptLabel(next.a) /* every acceptance says Accept quest (27 Nov 2026 audit) */ : esc(next.action === 'qclaim' ? 'Claim reward' : next.label && next.label !== next.title ? next.label : project ? next.title : actLabel(next))}</button>`;
 const count = S().inbox?.length || 0;
 const local = (town.id !== 'willowbrook' || S().q.goblin_menace?.s === 'done') && Q.closestRestoration();
 /* decisions waiting: one sign on Home that opens the first (Q.homeDecisionsHtml) */
 const flag = count ? Q.homeDecisionsHtml() :
   S().lastAway && !S().lastAway.gone ? '<button class="btn" data-do="go" data-a="activity">Welcome Back summary</button>' :
   local && local !== project ? `<button class="btn" data-do="openproject" data-a="${local}">${ico('house')}${esc(D.PROJECTS[local].name)}${Q.projectReady(local) ? ' · Ready' : ''}</button>` : '';
 /* kept short (owner, 6 Dec 2026): coins sit in the top bar, an idle hero's "Nothing running" on the rail and Activity in
    the page tabs, so Home says none of them again; the running task keeps its card for its rate. The scene is the
    hearth (js/hearth.js); Step outside goes to Town projects as the top bar's Town does (owner, 13 Dec 2026: "Step
    outside = Town projects"), so Home has no town picture of its own */
 return `<div class="home-glance">
  <section class="panel home-scene is-hearth" data-home-unit="scene">${U.hearth ? U.hearth() : ''}<button class="btn home-viewswap" data-do="hub" data-a="town">${ico('map')}Step outside</button>${U.marketTag ? U.marketTag() : ''}${U.festivalTag ? U.festivalTag() : ''}</section>
  <div class="home-pins${board ? ' is-board' : ''}">
  <section class="panel journey home-next${board ? ' is-board' : ''}" data-home-unit="goal">
  ${board ? '<div class="home-sugg">' : ''}
  ${show ? `<span class="home-k">Next step</span><h2>${esc(goal?.name || next.title || 'Your next step')}</h2>${next.detail ? `<p class="home-why">${esc(next.detail)}</p>` : ''}
  ${goal && next.action !== 'qstart' /* a quest not yet accepted has no progress to show (polish run, 12 Dec 2026) */ ? `<span>${esc(goal.label)} <b>${goal.have} / ${goal.need}</b></span><progress value="${goal.have}" max="${goal.need}" aria-label="${esc(goal.label)}"></progress>` : ''}
  ${next.checklist ? `<h3 class="bc-title">${esc(next.title)}</h3>${U.bossChecklistHtml(next)}` : ''}
  ${project ? `<span>${Object.entries(Q.projectNeed(project)).map(([id, n]) => `${Q.fmt(n)} ${id === 'coins' ? 'coins' : esc(D.ITEMS[id].name)}`).join(' · ')}</span>` : ''}` : ''}
  <div class="btnrow">${show ? button : ''}${hasAlt ? `<button class="btn sm" data-do="homesuggestion" data-a="${esc(key)}" data-tip="text:${esc(swapped ? 'Back to: ' + firstTitle : 'Instead: ' + alt.title)}">Something else</button>` : next.late && late.length > 1 ? `<button class="btn sm" data-do="homesuggestion" data-a="${esc(key)}" data-b="late" data-tip="text:${esc('Instead: ' + late[1].name)}">Something else</button>` : ''}</div>
  ${late.length ? lateCards(late.filter(g => g.id !== next.late).slice(0, 3)) : ''}
  ${board ? `</div>${boardTracks()}` : ''}</section>
</div>
  ${Q.act || flag ? `<div class="home-tray">
  ${Q.act ? `<div class="home-glance-row"><button class="panel home-state" data-home-unit="activity" data-do="nowactivity" data-a="">${ico('clock')}<b data-b="homerate"></b></button></div>` : ''}
  ${flag ? `<div data-home-unit="flag">${flag}</div>` : ''}</div>` : ''}</div>`;
};
U.V.overview = homeGlance;
/* decisions waiting show on Home as one sign (check-in plan, 7 Dec 2026, replacing the 29 Nov card per decision): how many
   wait and the first one's name; it opens that decision, and its scene leads on to the next or back here
   (js/player_feedback.js) */
Q.homeDecisionsHtml = () => { const dec = (Q.S && Q.S.inbox) || [], n = dec.length; if (!n) return ''; const e = dec[0];
  return `<section class="panel home-decisions"><button class="hd-card hd-sign" data-do="openevent" data-a="${Q.esc(e.id)}" style="--c:${Q.esc(e.col || 'var(--brass)')}">${Q.ico(e.ic || 'scroll')}<span><b>${n} ${n === 1 ? 'decision' : 'decisions'} waiting</b><small>${Q.esc(e.title)}${n > 1 ? ' first' : ''}</small></span></button></section>`; };
Q.on && Q.on('inbox', () => { const box = document.querySelector('#view .home-glance [data-home-unit="flag"]'); if (box && box.querySelector('.home-decisions')) { const h = Q.homeDecisionsHtml(); if (h) box.innerHTML = h; } });

U.B.homerate = e => U.set(e, homeRate());
let lastHomeHtml = '', lastHomeCheck = 0;
Q.on('ui', () => {
 if (U.view !== 'overview' || performance.now() - lastHomeCheck < 400) return;
 lastHomeCheck = performance.now();
 const goal = document.querySelector('.home-next');
 if (!goal) return;
 const html = homeGlance();
 if (html === lastHomeHtml) return;
 const next = document.createElement('template');
 next.innerHTML = html;
 const replacement = next.content.querySelector('.home-next');
 /* under the pointer or keyboard focus the card is not swapped (it would steal the click), but its count and bar still
    move, so a patrol reads 3 / 6 while you watch it (Part C Task 22) */
 if (goal.contains(document.activeElement) || goal.matches(':hover')) {
  /* the same card if its headings match once counts are set aside (a step's heading can carry its own count, "Goblin
     Menace · 2 / 6"); its heading, count and bar are then copied across */
  const num = e => (e?.textContent || '').replace(/\d+/g, '#'), h0 = goal.querySelector('h3,h2'), h1 = replacement && replacement.querySelector('h3,h2');
  const same = replacement && num(h1) === num(h0) && num(replacement.querySelector('h3')) === num(goal.querySelector('h3'));
  if (same) { if (h0 && h1 && h0.textContent !== h1.textContent) h0.textContent = h1.textContent; const C = ':scope > span > b, :scope > .home-sugg > span > b' /* the count sits in .home-sugg once the board shows */, b0 = goal.querySelector(C), b1 = replacement.querySelector(C), p0 = goal.querySelector('progress'), p1 = replacement.querySelector('progress');
   if (b0 && b1) b0.textContent = b1.textContent; if (p0 && p1) { p0.value = p1.value; p0.max = p1.max; }
   /* the why line and the main button can carry the count too ("Goblin Menace · 2 / 6"): the same action keeps its place, its words follow */
   const w0 = goal.querySelector('.home-why'), w1 = replacement.querySelector('.home-why'); if (w0 && w1 && w0.textContent !== w1.textContent) w0.textContent = w1.textContent;
   const k0 = goal.querySelector('.btn.primary'), k1 = replacement.querySelector('.btn.primary');
   if (k0 && k1 && k0.dataset.do === k1.dataset.do && k0.dataset.a === k1.dataset.a && k0.textContent !== k1.textContent) k0.textContent = k1.textContent; }
  return;
 }
 lastHomeHtml = html;
 if (replacement?.outerHTML !== goal.outerHTML) { goal.replaceWith(replacement); Q.hearthPlace(); Q.journalLayout?.ribbon(); /* the new title keeps the page's ribbon */ }
});
U.V.activity = () => activity0() + `<section class="home-activity-details" aria-label="Goals and opportunities">${home0()}</section>`;
// The chapter's primary route is labelled; small ingredient/source shortcuts remain icon-first.
const render0=U.render;
U.render=(...args)=>{const result=render0(...args);if(U.view==='quests'){
 const button=document.querySelector('.quest-actions [data-do="questcontinue"]'),q=button&&D.QM[button.dataset.a];
 if(button&&q&&!button.classList.contains('quest-go-words')){const o=Q.unfinishedObjective(q)||q.obj[0];button.classList.remove('route-icon');button.classList.add('hs-continue');button.innerHTML=U.objectiveIcon(q,o)+'<span>Continue: '+esc(o.label)+'</span>';}
}return result;};
})();
