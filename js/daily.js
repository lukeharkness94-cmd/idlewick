/* Optional daily errands use the quest event stream and carry no streak or completion bonus. */
(() => {
  const Q = window.DQ, D = Q.data, UI = Q.ui, { esc, fmt } = Q;
  /* One gathering, one making and one fighting or exploring errand a day (v4 prompt: "THREE daily quests per day,
     drawn from three DIFFERENT systems"), each picked from what the hero can do that day. A kind with nothing open yet
     is left out rather than filled from another kind, and the board says what opens it. */
  const animal = id => Q.isAnimal ? Q.isAnimal(id) : !!(D.MON[id] && D.MON[id].hl);
  const craftedBy = sk => key => Object.values(D.RECIPES).some(r => r.skill === sk && r.out && r.out[key]);
  const errands = D.DAILY_ERRANDS = [
    { id: 'fish', kind: 'gather', event: 'catch', skill: 'fishing', task: 'shrimp', label: 'Make 8 catches', target: 8, reward: 15 },
    { id: 'chop', kind: 'gather', event: 'chop', skill: 'woodcutting', task: 'normal', label: 'Chop 8 logs', target: 8, reward: 15 },
    { id: 'mine', kind: 'gather', event: 'mine', skill: 'mining', task: 'copper', label: 'Mine 8 ore', target: 8, reward: 20 },
    { id: 'steal', kind: 'gather', event: 'thieve', skill: 'thieving', task: null, label: 'Steal 6 times', target: 6, reward: 20 },
    { id: 'harvest', kind: 'gather', event: 'harvest', skill: 'farming', task: null, label: 'Harvest 2 crops', target: 2, reward: 20 },
    { id: 'cook', kind: 'make', event: 'cook', skill: 'cooking', task: 'cook_shrimp', label: 'Cook 4 meals', target: 4, reward: 20 },
    { id: 'smelt', kind: 'make', event: 'smelt', skill: 'smithing', task: null, label: 'Smelt 4 bars', target: 4, reward: 20 },
    { id: 'smith', kind: 'make', event: 'smith', skill: 'smithing', task: null, label: 'Smith 3 pieces', target: 3, reward: 25 },
    { id: 'craft', kind: 'make', event: 'craft', skill: 'crafting', task: null, label: 'Craft 3 things', target: 3, reward: 20, match: craftedBy('crafting') },
    { id: 'carve', kind: 'make', event: 'carve', skill: 'carpentry', task: null, label: 'Carve 3 pieces', target: 3, reward: 25 },
    { id: 'kill', kind: 'fight', event: 'kill', skill: 'combat', task: null, label: 'Defeat 6 creatures', target: 6, reward: 25, match: key => !animal(key) },
    { id: 'hunt', kind: 'fight', event: 'kill', skill: 'hunting', task: null, label: 'Hunt 3 animals', target: 3, reward: 25, match: key => animal(key) },
    { id: 'survey', kind: 'fight', event: 'survey', skill: 'exploration', task: null, label: 'Make 2 surveys', target: 2, reward: 25 },
  ];
  const KINDS = ['gather', 'make', 'fight'];
  const OPENS = { gather: 'Gathering errands start once you learn a gathering skill.', make: 'Making errands start once you learn Cooking, Smithing or Crafting.', fight: 'Fighting errands start after your first victory.' };
  const BY_ID = Object.fromEntries(errands.map(e => [e.id, e]));
  const dayId = now => Math.floor(now / 86400000);
  const available = e => e.skill === 'combat' ? !(Q.openingCombatNeed && Q.openingCombatNeed()) && Q.S.stats.kill > 0 : Q.skillUnlocked(e.skill);
  /* the pure pick: one per kind from what is open, each kind turning over by the day */
  Q.dailyPick = (day, can = available) => KINDS.flatMap((kind, i) => {
    const open = errands.filter(e => e.kind === kind && can(e));
    return open.length ? [open[(day + i * 2) % open.length]] : [];
  });
  const stateFor = now => {
    const day = dayId(now);
    if (!Q.S.dailyErrands || Q.S.dailyErrands.day < day) {
      Q.S.dailyErrands = { day, rows: Q.dailyPick(day).map(e => ({ id: e.id, have: 0, paid: false })) };
    }
    return Q.S.dailyErrands;
  };
  Q.dailyOffers = (now = Date.now()) => stateFor(now).rows.flatMap(row => {
    const errand = BY_ID[row.id];
    return errand ? [{ ...errand, ...row }] : [];
  });
  Q.dailyMissing = (now = Date.now()) => { const have = new Set(Q.dailyOffers(now).map(e => e.kind)); return KINDS.filter(k => !have.has(k)); };

  const questEvent = Q.qev;
  Q.qev = (event, key, count = 1) => {
    const result = questEvent(event, key, count);
    if (!Q.forecasting && Number.isSafeInteger(count) && count > 0) {
      if (!errands.some(e => e.event === event)) return result;
      for (const row of stateFor(Date.now()).rows) {
        const errand = BY_ID[row.id];
        if (!errand || row.paid || errand.event !== event || (errand.match && !errand.match(key))) continue;
        row.have = Math.min(errand.target, row.have + count);
        if (row.have === errand.target) {
          row.paid = true;
          Q.addCoins(errand.reward);
          Q.log(`Daily errand complete. Earned ${fmt(errand.reward)} coins.`, 'good');
        }
      }
    }
    return result;
  };
  const quests = UI.V.quests;
  UI.V.quests = () => {
    const daily = UI.tab.dailyErrands;
    const toggle = `<button class="btn" data-do="dailyerrands">${daily ? 'Quest journal' : 'Daily errands'}</button>`;
    if (!daily) return quests().replace('<nav class="tabs" aria-label="Quest status">', '<nav class="tabs" aria-label="Quest status">' + toggle);
    return `<section class="panel daily-errands"><div class="phead"><h2>Daily errands</h2>${toggle}</div><p>One gathering, one making and one fighting job a day. Each pays when you finish it.${Q.dailyMissing().map(k => ' ' + OPENS[k]).join('')}</p><div class="daily-list">${Q.dailyOffers().map(e =>
      `<section class="panel"><h3>${esc(e.label)}</h3><p>${e.have} / ${e.target} · ${e.paid ? '✓ Paid' : fmt(e.reward) + ' coins'}</p><progress value="${e.have}" max="${e.target}" aria-label="${esc(e.label)}"></progress>${e.paid ? '' :
        `<button class="btn" data-do="dailyroute" data-a="${e.id}">Open ${esc(D.SK[e.skill]?.name || 'Combat')}</button>`}</section>`).join('')}</div></section>`;
  };
  UI.DO.dailyerrands = () => { UI.tab.dailyErrands = !UI.tab.dailyErrands; UI.render(false); };
  const openQuest = UI.DO.openquest;
  UI.DO.openquest = (...args) => {
    UI.tab.dailyErrands = false;
    return openQuest(...args);
  };
  UI.DO.dailyroute = id => {
    const e = BY_ID[id];
    if (!e) return;
    if (!e.task) Q.go(D.SK[e.skill]?.page || e.skill);
    else UI.focusTask(e.skill, e.task);
  };
})();
