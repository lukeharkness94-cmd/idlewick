/* Mastery of each thing you do (Nov 2026): every tree, fish, ore, target, recipe and other repeatable task has its own
   five stars, earned by doing it. Each star makes that one task 2% faster; the third and fifth stars add a 5% and 10%
   chance of an extra item (gathering and recipes). Counts live in S.mast under "kind:id". Fights are excluded: creatures
   have the field guide. Rules only; forecasts run on a snapshot, so nothing here needs to guard against them. */
(() => {
const DQ = window.DQ, D = DQ.data, S = () => DQ.S;
const STEPS = D.MASTERY_STEPS = [25, 100, 300, 750, 1500];
/* the first entry's moment says what opened and why (owner, 18 Dec 2026): headline "Field guide unlocked", what the hero
   did to earn it and what the guide tracks; the thing itself is a small picture underneath */
const PAST = { Catch: 'caught', Chop: 'chopped', Mine: 'mined', Pick: 'picked', Harvest: 'harvested', Collect: 'collected', Brew: 'brewed', Sail: 'sailed', 'Set traps': 'set traps at', Defeat: 'defeated', Practise: 'practised', Cook: 'cooked', Smith: 'smithed', Craft: 'crafted', Enchant: 'enchanted', Build: 'built', Make: 'made', Smelt: 'smelted' };
const guideFirst = (kind, id) => { const a = { kind, id }, name = DQ.mastName(kind, id) || id;
      const verb = DQ.mastVerb(a.kind, a.id), done = PAST[verb] || (verb.toLowerCase() + 'ed');
      const thing = (D.NODE[a.kind + ':' + a.id] || {}).name || (a.kind === 'recipe' && D.RECIPES[a.id] ? D.RECIPES[a.id].name : name);
      const art = a.kind === 'recipe' && D.RECIPES[a.id] ? { kind: 'item', id: Object.keys(D.RECIPES[a.id].out)[0] } : { kind: a.kind, id: a.id };
      DQ.notify({ kind: 'unlock', key: 'feature:guide-first', icon: 'guide', col: '#f3d58a', title: 'Field guide unlocked', name: 'Field guide unlocked', ribbon: 'New feature', keepName: true,
        text: `You’ve ${done} ${thing} ${STEPS[0]} times, which fills your first entry. The field guide keeps count of everything you fight, catch, gather and make, and each entry you fill makes you quicker at it.`,
        detail: { name: thing, art }, sound: false,
        action: { label: 'See the page', fn: () => { DQ.ui.guideTopic = a.kind === 'recipe' ? 'recipe:' + D.RECIPES[a.id].skill : a.kind; (DQ.ui.guideSel = DQ.ui.guideSel || {})[DQ.ui.guideTopic] = a.id; DQ.go('bestiary'); } } });
};
DQ.on && DQ.on('ui', () => { const h = DQ.S?.seen?.guideFirstHeld; if (!h || DQ.S.q.first_steps?.s !== 'done' || DQ.sim?.on || DQ.forecasting) return; delete DQ.S.seen.guideFirstHeld; guideFirst(h.kind, h.id); });
const YIELD_KINDS = ['fish', 'wood', 'mine', 'recipe', 'crop'];
/* what an entry speeds up, by kind; potions have no timer, so their entries are a chance of a second bottle */
const SPEED_WORD = { crop: 'faster growth', animal: 'faster produce', sail: 'faster voyage' };
const key = (kind, id) => kind + ':' + id;
DQ.mastCount = (kind, id) => ((S().mast || {})[key(kind, id)]) || 0;
DQ.mastStars = (kind, id) => { const n = DQ.mastCount(kind, id); let s = 0; while (s < STEPS.length && n >= STEPS[s]) s++; return s; };
DQ.mastSpeed = (kind, id) => kind === 'fight' || kind === 'brew' ? 0 : .02 * DQ.mastStars(kind, id);
DQ.mastExtra = (kind, id) => { if (kind === 'brew') return .02 * DQ.mastStars(kind, id); if (!YIELD_KINDS.includes(kind)) return 0; const s = DQ.mastStars(kind, id); return s >= 5 ? .1 : s >= 3 ? .05 : 0; };
DQ.mastInfo = (kind, id) => { const n = DQ.mastCount(kind, id), stars = DQ.mastStars(kind, id), next = STEPS[stars] || null, prev = stars ? STEPS[stars - 1] : 0;
  return { n, stars, next, pct: next ? Math.round((n - prev) / (next - prev) * 100) : 100, speed: Math.round(DQ.mastSpeed(kind, id) * 100), extra: Math.round(DQ.mastExtra(kind, id) * 100), yields: YIELD_KINDS.includes(kind) || kind === 'brew' }; };
DQ.mastPerk = (kind, star) => star === 3 && YIELD_KINDS.includes(kind) ? '2% faster and a 5% chance of an extra one' : star === 5 && YIELD_KINDS.includes(kind) ? '2% faster and a 10% chance of an extra one' : '2% faster';
DQ.mastTotal = () => Object.keys(S().mast || {}).reduce((t, k) => { const i = k.indexOf(':'); return t + DQ.mastStars(k.slice(0, i), k.slice(i + 1)); }, 0);
DQ.mastName = (kind, id) => kind === 'crop' ? (D.CROP[id] || {}).name : kind === 'animal' ? (D.ANIMAL[id] || {}).name : kind === 'brew' ? (D.ITEMS[id] || {}).name : (DQ.actLabel ? DQ.actLabel({ kind, id }) : id);
DQ.mastTick = (a, n = 1) => {
  if (!a || a.kind === 'fight' || a.kind === 'alch') return;
  const M = S().mast = S().mast || {}, k = key(a.kind, a.id), before = DQ.mastStars(a.kind, a.id);
  M[k] = (M[k] || 0) + n;
  const after = DQ.mastStars(a.kind, a.id);
  if (after > before && DQ.recipeOnStudy && !DQ.forecasting) DQ.recipeOnStudy(a.kind, a.id, after);
  if (after > before && !DQ.sim.on && !DQ.forecasting) {
    const name = DQ.mastName(a.kind, a.id) || a.id;
    DQ.sfx && DQ.sfx('perk');
    /* the very first field-guide entry is a moment of its own (owner, 6 Dec 2026: "you just unlocked the first level of
       something in the field guide so now you know more about it. Every time you mine ore/fish etc, it'll increase your
       knowledge"); js/new_moment.js shows it, once per hero */
    if (before === 0 && DQ.mastTotal() === after && !S().seen.guideFirst) { S().seen.guideFirst = true;
      /* held until First Steps is handed in, so the opening runs without a full-screen interruption (owner, 18 Dec 2026);
         the save keeps what it was for, so a reload never loses it */
      if (S().q.first_steps?.s !== 'done') { S().seen.guideFirstHeld = { kind: a.kind, id: a.id }; return; }
      guideFirst(a.kind, a.id); return; }
    DQ.notify({ kind: 'info', key: 'mast:' + k, icon: 'book', col: '#f3d58a', title: `Field guide: ${name}`, text: `Entry ${after} of ${STEPS.length}, ${DQ.ENTRY_NAMES[after - 1]}: ${DQ.entryPerk(a.kind, after)}.`, sound: false, ttl: 7000, action: { label: 'Open the page', fn: () => { DQ.ui.guideTopic = a.kind === 'recipe' ? 'recipe:' + D.RECIPES[a.id].skill : a.kind; (DQ.ui.guideSel = DQ.ui.guideSel || {})[DQ.ui.guideTopic] = a.id; DQ.go('bestiary'); } } });
  }
};
/* ---------- how it shows (Dec 2026, from the player: visible without more text, systems or colours) ----------
   One thin bar, in the brass the game already uses, along the bottom of the thing you are working on: its fill is the
   progress to the next field-guide entry. The selected task also shows five pips. Details live in the tooltip and on
   the field guide page. DQ.studyBar is shared with creatures (js/where.js). */
DQ.ENTRY_NAMES = ['Notes', 'Quicker hands', 'Keen eye', 'Second nature', 'Mastered'];
DQ.entryPerk = (kind, star) => { if (kind === 'brew') return `${star * 2}% chance of a double`; const y = YIELD_KINDS.includes(kind), w = SPEED_WORD[kind] || 'faster'; return `${star === 1 ? 'Shows its uses, ' : ''}${star * 2}% ${w}${y && star >= 5 ? ', 10% chance of a double' : y && star >= 3 ? ', 5% chance of a double' : ''}`; };
DQ.studyBar = (pct, full, tip) => `<i class="study-bar ${full ? 'full' : pct >= 90 ? 'near' : ''}" style="--p:${Math.max(0, Math.min(100, Math.round(pct)))}%" ${tip ? `data-tip="text:${DQ.esc(tip)}"` : ''} aria-hidden="true"></i>`;
/* the verb for "N more": Catch 54 more, Mine 12 more, Cook 30 more (owner, 22 Nov) */
const RECIPE_VERB = { cooking: 'Cook', smithing: 'Smith', crafting: 'Craft', herbalism: 'Brew', enchanting: 'Enchant', carpentry: 'Build', magic: 'Make', farming: 'Make', exploration: 'Go on' };
DQ.mastVerb = (kind, id) => { if (kind === 'recipe') { const r = D.RECIPES[id]; if (r && /^smelt_/.test(r.id)) return 'Smelt'; return (r && RECIPE_VERB[r.skill]) || 'Make'; }
  if (kind === 'thieve' && D.THIEF_JOB) { const n = D.NODE['thieve:' + id]; return (D.THIEF_JOB[(n && n.job) || 'pick'] || D.THIEF_JOB.pick).verb; }
  return ({ fish: 'Catch', wood: 'Chop', mine: 'Mine', thieve: 'Pick', crop: 'Harvest', animal: 'Collect', brew: 'Brew', sail: 'Sail', train: 'Set traps', fight: 'Defeat', drill: 'Practise' })[kind] || 'Do'; };
/* the line under an action button keeps one line (text fit, 29 Nov 2026): the first entry's "Shows its uses" is left to the
   tooltip (DQ.mastTip, full) */
DQ.mastNext = (kind, id, full) => { const m = DQ.mastInfo(kind, id), discovery = DQ.studyDiscovery?.(kind, id), v = DQ.mastVerb(kind, id);
  const entry = m.next ? `${v} ${DQ.fmt(m.next - m.n)} more, ${full ? DQ.entryPerk(kind, m.stars + 1) : DQ.entryPerk(kind, m.stars + 1).replace(/^Shows its uses, /, '')}` : `Complete, ${m.speed}% faster${m.extra ? `, ${m.extra}% chance of a double` : ''}`;
  /* the line says whatever comes first, matching the bar (which fills to the next entry); a recipe further off waits in
     the tooltip */
  if (discovery && (!m.next || discovery.left <= m.next - m.n)) return `${v} ${DQ.fmt(discovery.left)} more, a recipe`;
  return discovery && full ? `${entry}, a recipe after ${DQ.fmt(discovery.left)}` : entry; };
DQ.mastTip = (kind, id) => { const m = DQ.mastInfo(kind, id); return `Field guide ${m.next ? `${m.stars}/${STEPS.length}` : 'complete'}, ${DQ.mastNext(kind, id, true).replace(/^Complete, /, '')}`; };
/* a thing you make once has no entries to fill (24 Dec 2026) */
const oneOff = (kind, id) => kind === 'recipe' && !!(DQ.data.RECIPES[id] || {}).once;
DQ.mastBadge = (kind, id) => { if (kind === 'fight' || kind === 'alch' || oneOff(kind, id)) return ''; const m = DQ.mastInfo(kind, id); return DQ.studyBar(m.pct, !m.next); };
DQ.mastLine = (kind, id) => { if (kind === 'fight' || kind === 'alch' || oneOff(kind, id)) return ''; const m = DQ.mastInfo(kind, id);
  /* a labelled line (owner, 22 Nov: make it obvious this is the field guide, and say what to do: "Catch 54 more") */
  return `<div class="mast-line ${m.next ? (m.pct >= 90 ? 'near' : '') : 'max'}" data-tip="text:${DQ.esc(DQ.mastTip(kind, id))}" role="group" aria-label="${DQ.esc(DQ.mastTip(kind, id))}"><span class="mast-k">${DQ.ico ? DQ.ico('book') : ''}Field guide <b>${m.stars}/${STEPS.length}</b></span><span class="mast-pips">${Array.from({ length: STEPS.length }, (_, i) => `<i class="${i < m.stars ? 'on' : ''}"></i>`).join('')}</span><span class="bar"><i style="width:${m.pct}%"></i></span><small class="mast-next">${DQ.esc(DQ.mastNext(kind, id))}</small></div>`; };
/* crops and livestock are not tasks: their entries fill as you harvest and collect, and speed up growth and produce */
const grow0 = DQ.growDur; if (grow0) DQ.growDur = c => Math.round(grow0(c) * (1 - DQ.mastSpeed('crop', c.id)));
const period0 = DQ.animalPeriod; if (period0) DQ.animalPeriod = a => period0(a) * (1 - DQ.mastSpeed('animal', a.id));
const harvest0 = DQ.harvest; if (harvest0) DQ.harvest = (i, o = {}) => { const p = S().farm.plots[i], cid = p && p.crop, ok = harvest0(i, o);
  if (ok && cid) { DQ.mastTick({ kind: 'crop', id: cid },o.by ? .25 : 1); if (!o.by && DQ.chance(DQ.mastExtra('crop', cid))) DQ.grant('crop_' + cid, 1); } return ok; };
const collect0 = DQ.collect; if (collect0) DQ.collect = (i, o = {}) => { const a = S().farm.animals[i], id = a && a.id, n = collect0(i, o); if (n && id) DQ.mastTick({ kind: 'animal', id }, n*(o.by ? .25 : 1)); return n; };
/* the task itself gets faster */
const dur0 = DQ.durFor;
DQ.durFor = (kind, id) => { const d = dur0(kind, id), s = DQ.mastSpeed(kind, id); return s ? Math.max(200, Math.round(d * (1 - s))) : d; };
})();
