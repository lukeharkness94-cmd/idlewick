/* The first village job chooses an order of preparation, then rejoins the same campaign. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
const quest = D.QM.first_steps, original = { obj: quest.obj, blurb: quest.blurb, giver: quest.giver, xp: { ...(quest.reward && quest.reward.xp) } };
/* each route pays XP to the skills it really used and closes in its own giver's words (the older four-step routes
   used both, so they keep the original reward and line) */
const ROUTE_PAY = {
  kitchen: { xp: { fishing: 80, cooking: 80 }, thanks: 'That’s five hot suppers, and nobody’s fallen off a ladder all day, love, so it’s working. The inn wants its kitchen back next, if you’ve a mind to. Or put your coins into something for your head, because that Grubnash has got a club.' },
  timber: { xp: { woodcutting: 160 }, thanks: 'That’s good straight timber, and now I’ve got a stool as well. Twenty logs would mend the well, if you’d like to do it yourself. Or buy something for your head first, pet. Orrin will tell you the same.' }
};
let originalThanks;
const legacy = {
  kitchen: { name: 'Help Mabel feed the repair crew', giver: 'Mabel the Cook', project: 'inn', item: 'shrimp', n: 3,
    text: 'Could you catch five shrimp for me, love, and cook three of them for the repair crew? Then cut five logs for later. The suppers all go towards opening the inn again.',
    objectives: [{ ev:'catch', key:'shrimp', n:5, label:'Catch 5 shrimp' }, { ev:'cook', key:'shrimp', n:3, label:'Cook 3 shrimp' }, { ev:'deliver', key:'shrimp', n:3, label:'Bring 3 cooked shrimp for the repair crew' }, { ev:'chop', key:'normal', n:5, label:'Cut 5 logs for later' }] },
  timber: { name: 'Help Peg repair the well’s winch', giver: 'Elder Peg', project: 'well', item: 'log_normal', n: 3,
    text: 'Could you cut five logs for me, pet, and put three aside for the winch on the well? Then catch five shrimp, and please eat one before you go near those goblins.',
    objectives: [{ ev:'chop', key:'normal', n:5, label:'Cut 5 logs' }, { ev:'deliver', key:'log_normal', n:3, label:'Bring 3 logs for the well’s winch' }, { ev:'catch', key:'shrimp', n:5, label:'Catch 5 shrimp' }, { ev:'cook', key:'shrimp', n:1, label:'Cook a shrimp before your first fight' }] }
};
const routes = {
  kitchen: { ...legacy.kitchen, n: 5,
    text: 'Catch five shrimp, cook five and take them to Mabel for the repair crew. They count towards reopening the inn.',
    objectives: [{ ev:'catch', key:'shrimp', n:5, label:'Catch 5 shrimp' }, { ev:'cook', key:'shrimp', n:5, label:'Cook 5 shrimp' }, { ev:'deliver', key:'shrimp', n:5, label:'Bring 5 cooked shrimp to Mabel' }] },
  timber: { ...legacy.timber, n: 5,
    text: 'Cut five logs and take them to Peg. Brannoc will make her a stool, and use the rest on the well’s winch.',
    objectives: [{ ev:'chop', key:'normal', n:5, label:'Cut 5 logs' }, { ev:'deliver', key:'log_normal', n:5, label:'Bring 5 logs to Peg' }] }
};
const timberLogs = routes.timber;
/* `said` is the same job in the giver's own words, for the quest's card once it is taken; `text` is what the choice says it does */
routes.kitchen.said = 'Thank you for helping! I’ve got fourteen people mending the village and nothing hot to give them. Could you catch five shrimp, cook them and bring them back here to me? Do them over a low heat. It all goes towards opening the inn again.';
routes.timber = { ...timberLogs,
  said: 'Thank you, pet. It’s the winch on the well, you see. It’s worn right through, and Brannoc’s going to fit a new one. Could you cut five logs, and then help him make me a stool? I’d like to sit down while he works.',
  text: 'Cut five logs and make a stool with Brannoc. Peg can sit down while he fits the new winch.',
  objectives: [{ ev: 'chop', key: 'normal', n: 5, label: 'Cut 5 logs' },
    { ev: 'openingwork', key: 'well_stool', n: 1, label: 'Make Peg’s stool with Brannoc' }]
};
const selected = () => {
  const record = S()?.q.first_steps, id = S()?.choices?.openingPriority;
  if (!record || record.openingRouteVersion === 3) return routes[id];
  if (record.openingRouteVersion === 2) return id === 'timber' ? timberLogs : routes[id];
  if (record.openingRoute || record.p?.length === 4) return legacy[record.openingRoute || id];
  return null;
};
Q.applyOpeningRoute = () => {
  const route = selected();
  quest.obj = route ? route.objectives : original.obj;
  quest.blurb = route ? route.said || route.text : original.blurb;
  quest.giver = S()?.q.first_steps?.openingRouteVersion >= 2 ? route?.giver || original.giver : original.giver;
  if (originalThanks === undefined) originalThanks = quest.thanks || '';
  const pay = route && route.objectives.length < 4 ? ROUTE_PAY[Q.openingRouteId()] : null;
  if (quest.reward) quest.reward.xp = { ...(pay ? pay.xp : original.xp) };
  quest.thanks = pay ? pay.thanks : originalThanks;
};
/* the route the hero chose (kitchen or timber), or null before the choice */
Q.openingRouteId = () => { const id = S()?.choices?.openingPriority; return routes[id] ? id : null; };
Q.openingChoiceRequired = () => !S().q.first_steps && !routes[S().choices?.openingPriority];
/* First Steps opens Mabel's and Peg's choice rather than accepting at once, so its button says so (owner, 18 Dec 2026) */
Q.acceptLabel = id => id === 'first_steps' && S() && Q.openingChoiceRequired() ? 'Choose your first job' : 'Accept quest';
/* the first fork (owner, 7 Dec 2026: "could use more width on the page and it be more obvious why it's a choice"): two
   cards side by side, one line saying it is one or the other, and each card's own Accept quest */
UI.DO.openingchoice = () => Q.modal({ wide: true, title:'Where can you help first?', body:`<p class="muse-fork-lead">Peg has a winch to replace and Mabel has fourteen people to feed. <b>Pick one to start.</b> You keep something either way.</p><div class="muse-choices muse-fork">${Object.entries(routes).map(([id,r]) => `<div class="muse-choice" data-route="${id}">${Q.folkPortrait(r.giver,64)}<b class="mc-name">${r.name}</b><span class="mc-text">${r.text}</span>${Q.forkRewardHtml ? Q.forkRewardHtml(id) : ''}<span class="mc-foot">${Q.skillUnlocked && Q.skillUnlocked('cooking') ? '' : '<small>Teaches basic Cooking</small>'}<button class="btn primary" data-do="openingpick" data-a="${id}" aria-label="Accept quest: ${Q.esc ? Q.esc(r.name) : r.name}">Accept quest</button></span></div>`).join('<span class="muse-or" aria-hidden="true">or</span>')}</div>` });
const start = Q.startQuest;
Q.startQuest = id => {
  if (id === 'first_steps' && !S().q[id] && !routes[S().choices?.openingPriority]) {
    if (Q.forecasting || Q.sim?.on) return;
    return UI.DO.openingchoice();
  }
  Q.applyOpeningRoute(); return start(id);
};
UI.DO.openingpick = id => {
  if (!Object.hasOwn(routes,id) || S().q.first_steps || Q.forecasting) return;
  const before = JSON.parse(JSON.stringify(S()));
  (S().choices ||= {}).openingPriority = id;
  S().unlocked.cooking = true;
  Q.closeModal();
  Q.startQuest('first_steps');
  if (!S().q.first_steps) { Q.S = before; Q.applyOpeningRoute(); UI.DO.openingchoice(); return; }
  S().q.first_steps.openingRoute = id;
  S().q.first_steps.openingRouteVersion = 3;
  if (!Q.save()) { Q.S = before; Q.applyOpeningRoute(); UI.DO.openingchoice(); return; }
  UI.DO.questcontinue('first_steps');
};
const stoolReady = () => S().q.first_steps?.s === 'active' &&
  Q.unfinishedObjective(quest)?.key === 'well_stool' && S().town === 'willowbrook';
const stoolStep = () => Q.have('log_normal') < 5
  ? { title: 'Cut timber for Peg’s stool', detail: `You have ${Q.have('log_normal')} of 5 logs in your pack and bank.`,
    action: 'journeytask', a: 'wood', b: 'normal' }
  : { title: 'Make Peg’s stool', detail: 'Work with Brannoc at the well. Uses 5 logs.',
    action: 'makeopeningstool' };
UI.DO.makeopeningstool = () => {
  if (Q.forecasting || Q.sim?.on || !stoolReady() || Q.have('log_normal') < 5) return false;
  const before = JSON.parse(JSON.stringify(S()));
  if (!Q.take('log_normal', 5)) return false;
  Q.qev('openingwork', 'well_stool');
  if (!Q.save()) {
    Q.S = before;
    Q.invDirty = true;
    Q.toast(Q.saveHealth || 'Could not save the stool. Your logs are still in your pack or bank.', true);
    UI.render(false);
    return false;
  }
  Q.sfx('wood');
  Q.log('Brannoc gives the stool to Peg and puts the rest of the timber by for the well.');
  UI.render(false);
  return true;
};
/* the quest page's Continue button names this step in words: there is no activity icon for making Peg's stool */
Q.openingStoolStep = () => stoolReady() ? stoolStep() : null;
const journeyNext = Q.journeyNext;
Q.journeyNext = (goal = S().journey || 'boss') => goal === 'boss' && stoolReady() ? stoolStep() : journeyNext(goal);
const continueQuest = UI.DO.questcontinue;
UI.DO.questcontinue = id => {
  if (id !== 'first_steps' || !stoolReady()) return continueQuest(id);
  const next = stoolStep();
  if (next.action === 'journeytask') return UI.DO.journeytask(next.a, next.b);
  return Q.modal({ title: next.title, body: '<p>Brannoc shows you how to fit the legs. It’s for Peg, who has been standing up since breakfast.</p>',
    actions: [{ label: 'Make stool with 5 logs', primary: true, fn: UI.DO.makeopeningstool }, { label: 'Close' }] });
};
const claim = Q.claimQuest;
Q.claimQuest = (id, ...args) => {
  Q.applyOpeningRoute();
  const route = id === 'first_steps' && S().q[id]?.openingRoute && selected();
  const wasReady = route && S().q[id].s === 'ready';
  const before = wasReady ? JSON.parse(JSON.stringify(S())) : null;
  const result = claim(id, ...args);
  if (wasReady && S().q[id].s === 'done' && !S().q[id].openingGiven) {
    S().q[id].openingGiven = true;
    if (!S().projects[route.project]) {
      const given = S().projectGiven[route.project] ||= {};
      given[route.item] = Math.min(D.PROJECTS[route.project].cost[route.item], (given[route.item] || 0) + route.n);
    }
    Q.journal?.('quest', `${route.giver} has used what you brought. “${D.PROJECTS[route.project].name}” has begun.`, 'house');
    if (!Q.save()) { Q.S = before; Q.xpAliases?.(Q.S); Q.fxDirty(); Q.toast('Your quest reward could not be saved. Please try claiming it again.', true); }
    Q.emit('project');
  }
  return result;
};
const render = UI.render;
UI.render = (...args) => { Q.applyOpeningRoute(); return render(...args); };
const resume = Q.resumeAfterLoad;
Q.resumeAfterLoad = (...args) => { Q.applyOpeningRoute(); return resume(...args); };
// The welcome scene describes the selected job and refers to the same next steps as the quest journal.
const frames = D.STORY_SCENES.willowbrook_welcome.frames;
D.STORY_SCENES.willowbrook_welcome.frames = () => {
  const result = frames(), route = selected();
  if (route) result[result.length - 1] = { ...result[result.length - 1], text: route.text };
  return result;
};
})();
