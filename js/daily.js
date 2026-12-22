/* Optional daily errands use the quest event stream and carry no streak or completion bonus. */
(() => {
  const Q = window.DQ, D = Q.data, UI = Q.ui, { esc, fmt } = Q;
  /* One gathering, one making and one fighting or exploring errand a day (v4 prompt: "THREE daily quests per day,
     drawn from three DIFFERENT systems"), each picked from what the hero can do that day. A kind with nothing open yet
     is left out rather than filled from another kind, and the board says what opens it. */
  const animal = id => Q.isAnimal ? Q.isAnimal(id) : !!(D.MON[id] && D.MON[id].hl);
  const craftedBy = sk => key => Object.values(D.RECIPES).some(r => r.skill === sk && r.out && r.out[key]);
  const errands = D.DAILY_ERRANDS = [
    { id: 'fish', kind: 'gather', event: 'catch', skill: 'fishing', task: 'shrimp', label: 'Catch 8 fish', target: 8, top: 40, reward: 15 },
    { id: 'chop', kind: 'gather', event: 'chop', skill: 'woodcutting', task: 'normal', label: 'Chop 8 logs', target: 8, top: 40, reward: 15 },
    { id: 'mine', kind: 'gather', event: 'mine', skill: 'mining', task: 'copper', label: 'Mine 8 ore', target: 8, top: 40, reward: 20 },
    { id: 'steal', kind: 'gather', event: 'thieve', skill: 'thieving', task: null, label: 'Steal 6 times', target: 6, top: 30, reward: 20 },
    { id: 'harvest', kind: 'gather', event: 'harvest', skill: 'farming', task: null, label: 'Harvest 2 crops', target: 2, top: 8, reward: 20 },
    { id: 'cook', kind: 'make', event: 'cook', skill: 'cooking', task: 'cook_shrimp', label: 'Cook 4 meals', target: 4, top: 20, reward: 20 },
    { id: 'smelt', kind: 'make', event: 'smelt', skill: 'smithing', task: null, label: 'Smelt 4 bars', target: 4, top: 20, reward: 20 },
    { id: 'smith', kind: 'make', event: 'smith', skill: 'smithing', task: null, label: 'Smith 3 pieces', target: 3, top: 12, reward: 25 },
    { id: 'craft', kind: 'make', event: 'craft', skill: 'crafting', task: null, label: 'Craft 3 things', target: 3, top: 12, reward: 20, match: craftedBy('crafting') },
    { id: 'carve', kind: 'make', event: 'carve', skill: 'carpentry', task: null, label: 'Carve 3 pieces', target: 3, top: 12, reward: 25 },
    { id: 'kill', kind: 'fight', event: 'kill', skill: 'combat', task: null, label: 'Defeat 6 creatures', target: 6, top: 25, reward: 25, match: key => !animal(key) },
    { id: 'hunt', kind: 'fight', event: 'kill', skill: 'hunting', task: null, label: 'Hunt 3 animals', target: 3, top: 9, reward: 25, match: key => animal(key) },
    { id: 'survey', kind: 'fight', event: 'survey', skill: 'exploration', task: null, label: 'Make 2 surveys', target: 2, top: 5, reward: 25 },
  ];
  /* an errand grows with you (owner, 22 Dec 2026: "Grow with your level"): `target` and `reward` are level 1's, `top` the
     amount at 99, and the pay climbs with the square of the level, so a day's three come to about 3 to 6 minutes of
     what a hero of that level earns (docs/economy-evidence.md). Set when the day's errands are drawn, so a level gained
     in the afternoon does not move them. */
  const tidy = n => n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50;
  const levelFor = e => Math.max(1, Math.min(99, e.skill === 'combat' ? Q.combatLvl() - 2 /* a new hero is Combat 3 */ : Q.lvl(e.skill)));
  Q.dailySize = (e, lvl = levelFor(e)) => { const n = e.target + (e.top - e.target) * (lvl - 1) / 98; return { n: n > 20 ? Math.round(n / 5) * 5 : Math.round(n), pay: tidy(e.reward * (1 + ((lvl - 1) / 5.5) ** 2)) }; };
  const KINDS = ['gather', 'make', 'fight'];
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
      Q.S.dailyErrands = { day, rows: Q.dailyPick(day).map(e => ({ id: e.id, have: 0, paid: false, ...Q.dailySize(e) })) };
    } else if (Q.S.dailyErrands.rows.length < KINDS.length) {
      /* a kind that opens during the day fills its slot that day (13 Dec 2026: the board said "Win your first fight"
         after the win), in the kinds' order; the others keep their rows */
      const st = Q.S.dailyErrands, has = new Set(st.rows.map(r => BY_ID[r.id] && BY_ID[r.id].kind)), add = Q.dailyPick(day).filter(e => !has.has(e.kind));
      if (add.length) st.rows = KINDS.flatMap(k => st.rows.filter(r => BY_ID[r.id] && BY_ID[r.id].kind === k).concat(add.filter(e => e.kind === k).map(e => ({ id: e.id, have: 0, paid: false, ...Q.dailySize(e) }))));
    }
    return Q.S.dailyErrands;
  };
  Q.dailyOffers = (now = Date.now()) => stateFor(now).rows.flatMap(row => {
    const errand = BY_ID[row.id];
    if (!errand) return [];
    const target = row.n || errand.target, reward = row.pay || errand.reward;
    return [{ ...errand, ...row, target, reward, label: errand.label.replace(/\d+/, target) }];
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
        const target = row.n || errand.target, reward = row.pay || errand.reward;
        row.have = Math.min(target, row.have + count);
        if (row.have === target) {
          row.paid = true;
          Q.addCoins(reward);
          Q.log(`Daily errand complete. Earned ${fmt(reward)} coins.`, 'good');
        }
      }
    }
    return result;
  };
  /* ---------- the board (owner, 13 Dec 2026: "titles touch the card edges, there are no pictures, and most of the page
     is empty") ----------
     Three slots, gathering, making, fighting, each a card in the choice cards' style: the picture of the thing it asks
     for at 64 px, the errand in one line, the count as done / needed, the pay, and one route button that selects that
     exact target on its page without starting it. A kind with nothing open keeps its slot as a locked card saying
     what opens it. The target is read from the live save: the hero's best open spot, recipe, creature or animal for
     that errand; nothing locked is named (unmet creatures and animals stay silhouettes). */
  const S = () => Q.S, A = Q.pixelArt;
  const KIND_NAME = { gather: 'Gathering', make: 'Making', fight: 'Fighting' };
  const KIND_EMBLEM = { gather: 'mining', make: 'smithing', fight: 'melee' };
  const OPENS_SHORT = { gather: 'Learn a gathering skill', make: 'Learn Cooking, Smithing or Crafting', fight: 'Win your first fight' };
  const NODE_KIND = { fish: 'fish', chop: 'wood', mine: 'mine', steal: 'thieve' };
  const best = list => list.reduce((a, b) => (!a || (b.lvl || 0) >= (a.lvl || 0) ? b : a), null);
  const recipeOpen = r => Q.skillUnlocked(r.skill) && Q.lvl(r.skill) >= (r.lvl || 1) && (!Q.recipeDiscovered || Q.recipeDiscovered(r)) && !(Q.recipeGate && Q.recipeGate(r)) && !(r.secret && Q.recipeUsable && !Q.recipeUsable(r)) && (!r.town || r.town === S().town);
  const outOf = r => Object.keys(r.out || {})[0];
  const pic = (kind, id, alt, hidden) => { const h = Q.artImage(kind, id, 64, hidden ? 'sil' : '', hidden ? 'Unknown' : alt); return hidden ? `<span class="blackout" aria-hidden="true">${h}</span>` : h; };
  /* what one errand points at today: { page, id, name, art, go } */
  Q.dailyTarget = e => {
    const nk = NODE_KIND[e.id];
    if (nk) {
      const nodes = D.NODES[nk] || [], n = best(nodes.filter(x => Q.nodeHere(x) && Q.lvl(x.skill) >= x.lvl)) || nodes[0];
      const page = D.SK[n.skill].page;
      return { page, id: n.id, name: n.name, art: pic(nk, n.id, n.name), go: () => UI.focusTask(page, n.id, null, n.skill) };
    }
    if (e.id === 'harvest') {
      const plot = (S().farm.plots || []).find(p => p.crop), seed = Object.keys(S().inv || {}).find(k => k.startsWith('seed_') && D.ITEMS['crop_' + k.slice(5)] && Q.have(k) > 0);
      const crop = plot ? 'crop_' + plot.crop : seed ? 'crop_' + seed.slice(5) : 'crop_' + D.CROPS[0].id;
      return { page: 'farming', id: crop, name: 'Your farm', art: pic('item', crop, D.ITEMS[crop].name), go: () => Q.go('farming') };
    }
    if (e.kind === 'make' || e.id === 'survey') {
      const all = Object.values(D.RECIPES).filter(r => r.ev === e.event && r.skill === e.skill && D.ITEMS[outOf(r)]), opened = all.filter(recipeOpen),
        meals = e.id === 'cook' ? opened.filter(r => D.ITEMS[outOf(r)].heal) : [], open = meals.length ? meals : opened; /* a meal is food, not a lure's mash */
      const r = best(open.filter(Q.canMake)) || best(open) || all[0];
      const page = D.SK[r.skill].page, out = outOf(r), name = r.name || D.ITEMS[out].name;
      return { page, id: r.id, name, art: pic('item', out, D.ITEMS[out].name), go: () => UI.focusTask(page, r.id, r.tab, r.skill) };
    }
    if (e.id === 'hunt') {
      const ground = D.HUNT_GROUND || [], id = [...ground].reverse().find(k => D.MON[k] && !(Q.KIND_EXT && Q.KIND_EXT.hunt && Q.KIND_EXT.hunt.check(k))) || ground[0], m = D.MON[id], known = (S().beast.kills[id] || 0) > 0;
      return { page: 'hunting', id, name: known ? m.name : D.SK.hunting.name, art: pic('creature', id, m.name, !known), go: () => UI.DO.huntground(id) };
    }
    /* a fight: the strongest ordinary creature here within reach of the hero's Combat level, else the weakest */
    const here = D.MONLIST.filter(m => m.town === S().town && !m.boss && !m.mini && !m.tower && !animal(m.id)).sort((a, b) => a.cl - b.cl);
    const m = [...here].reverse().find(x => x.cl <= Q.combatLvl() + 3) || here[0];
    if (!m) return { page: 'combat', id: null, name: 'Combat', art: pic('skill', 'melee', 'Combat'), go: () => Q.go('combat') };
    const known = Q.monName(m) !== 'Unknown creature';
    return { page: 'combat', id: m.id, name: known ? m.name : 'Combat', art: pic('creature', m.id, m.name, !known), go: () => { UI.taskChoice.combat = m.id; Q.go('combat'); } };
  };
  /* when the board turns over: the day is counted in UTC (dayId) */
  const turnsIn = (now = Date.now()) => { const min = Math.max(1, Math.ceil(((dayId(now) + 1) * 86400000 - now) / 60000)); return min >= 60 ? `${Math.round(min / 60)} h` : `${min} min`; };
  const card = e => {
    const t = Q.dailyTarget(e), done = e.paid, pct = Math.round(100 * e.have / e.target);
    return `<article class="errand-card ${done ? 'done' : ''}" data-kind="${e.kind}" data-errand="${e.id}"><small class="errand-kind">${KIND_NAME[e.kind]}</small>
      <span class="errand-art">${t.art}${done ? `<span class="errand-seal" aria-hidden="true">${Q.ico('check')}</span>` : ''}</span>
      <b class="errand-line">${esc(e.label)}</b>
      <span class="errand-count"><span class="bar"><i style="width:${pct}%"></i></span><span class="mono">${e.have} / ${e.target}</span></span>
      <span class="errand-pay">${done ? `<span class="errand-paid">Paid</span>` : ''}${UI.money(e.reward)}</span>
      ${done ? '' : `<button class="btn errand-route" data-do="dailyroute" data-a="${e.id}" aria-label="${esc(t.name)}: ${esc(D.SK[t.page]?.name || 'Combat')}" data-tip="text:${esc(t.name)}">${UI.activityIcon(t.page)}<span>${esc(t.name)}</span></button>`}</article>`;
  };
  const lockedCard = kind => `<article class="errand-card locked" data-kind="${kind}"><small class="errand-kind">${KIND_NAME[kind]}</small>
      <span class="errand-art">${pic('skill', KIND_EMBLEM[kind], '', true)}</span><b class="errand-line">???</b><small class="errand-why">${Q.ico('lock')}<span>${OPENS_SHORT[kind]}</span></small></article>`;
  /* the Notice board's Today tab (js/notice_board.js) */
  UI.dailyCardsHtml = () => { const offers = Q.dailyOffers(), by = Object.fromEntries(offers.map(e => [e.kind, e])); return `<div class="daily-list">${KINDS.map(k => by[k] ? card(by[k]) : lockedCard(k)).join('')}</div>`; };
  UI.dailyTurnsIn = () => turnsIn();
  /* selects the errand's target on its page, never starts it; Back returns to the board */
  UI.DO.dailyroute = id => {
    const e = BY_ID[id];
    if (!e) return;
    UI.returnTo = { page: 'noticeboard', label: 'Notice board' };
    Q.dailyTarget(e).go();
  };
})();
