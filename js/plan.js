/* Idlewick: planning layer. Task queue, stop rules, pace, combat abilities, weaknesses and battle forecast. */
(() => {
const DQ = window.DQ, D = DQ.data, { rnd, chance, clamp, fmt, pick } = DQ;
const S = () => DQ.S;
const GT = () => S().gameTime || 0;

/* ---------- Pace ---------- */
DQ.pace = () => D.PACE[(DQ.act && DQ.act.pace) || 'steady'];
DQ.riskFail = p => clamp(1 - (1 - p) * DQ.pace().risk, .05, .99);   // success chance after pace
DQ.buffs = () => (S().buffs || []).filter(b => b.until > GT());
DQ.buffMult = type => DQ.buffs().reduce((a, b) => a * (b.type === type ? b.mult : b.effects?.[type] ?? 1), 1);

/* ---------- Abilities and weaknesses ---------- */
DQ.abilSlots = () => DQ.combatLvl() >= 70 ? 4 : DQ.combatLvl() >= 40 ? 3 : 2;
/* techniques (data3 D.TECH): passives learned by level, summed for a fighting style */
DQ.tech = sty => { const o = { dmg: 0, acc: 0, dr: 0, special: 0, free: 0 }; for (const t of D.TECHNIQUES || []) { if (DQ.lvl(t.skill) < t.lvl) continue; if (t.skill !== 'defence' && t.skill !== sty) continue; for (const k in t.fx) o[k] += t.fx[k]; } return o; };
DQ.abilUnlocked = a => DQ.skillUnlocked(a.skill) && DQ.lvl(a.skill) >= a.lvl;
DQ.ability = id => {
  const a = D.AB[id]; if (!a || !(S().abilities || []).includes(id) || !DQ.abilUnlocked(a)) return false;
  if (a.style && a.style !== DQ.weaponStyle()) return false;
  if (a.needShield && !S().equip.shield) return false;
  return true;
};
DQ.toggleAbility = id => {
  const L = S().abilities = S().abilities || [], a = D.AB[id];
  if (L.includes(id)) { L.splice(L.indexOf(id), 1); S().settings.autoAbil = false; return true; }
  if (!DQ.abilUnlocked(a)) return DQ.toast(a.need ? a.need : `Needs ${D.SK[a.skill].name} ${a.lvl}`, true);
  if (L.length >= DQ.abilSlots()) return DQ.toast(`All ${DQ.abilSlots()} ability slots are full. Remove one first.`, true);
  L.push(id); return true;
};
/* Empty ability slots fill themselves when a fight starts, with abilities you already have (Brace first: later bosses'
   special attacks are built around it). Never replaces a choice; removing an ability yourself turns this off. */
DQ.fillAbilities = () => {
  const st = S(), on = st.abilities = st.abilities || [], free = DQ.abilSlots() - on.length; if (free <= 0 || st.settings.autoAbil === false) return [];
  const sty = DQ.weaponStyle(), order = ['brace', sty === 'melee' ? 'power' : sty === 'ranged' ? 'aimed' : 'focus', sty === 'melee' && st.equip.shield ? 'bash' : null, sty === 'ranged' ? 'pin' : sty === 'magic' ? 'ward' : 'execute', sty === 'ranged' ? 'kite' : null, sty === 'melee' ? 'cleave' : sty === 'ranged' ? 'volley' : 'overcharge', 'fortress', sty === 'melee' ? 'bloodlust' : sty === 'ranged' ? 'deadeye' : 'echo', 'unbreakable'];
  const added = [];
  for (const id of order) { if (added.length >= free) break; const a = id && D.AB[id]; if (!a || on.includes(id) || !DQ.abilUnlocked(a) || (a.style && a.style !== sty)) continue; on.push(id); added.push(a.name); }
  return added;
};
DQ.weakKnown = m => m.boss || m.tower || (S().beast.kills[m.id] || 0) >= D.STUDY_KILLS;
DQ.weakOf = (m, f) => {
  if (m.id === 'hollowking') { const ph = f ? f.phase || 0 : 0; return D.HOLLOW_PHASES[ph]; }
  return D.WEAK[m.id] || { weak: [], resist: [] };
};
DQ.myDtype = () => D.WTYPES[D.weaponType()].dtype; /* a staff's bolt is plain magic; the equipped spell carries the element (4 Dec 2026) */
/* the shared damage-type rule (data3.js D.TYPE_RULES): what the engine applies and what every hint says */
DQ.typeRules = m => D.TYPE_RULES[m && (m.boss || m.tower) ? 'boss' : 'normal'];
DQ.typeMult = (m, kind) => { const R = DQ.typeRules(m); return kind === 'resist' ? R.resist : DQ.ability && DQ.ability('focus') ? R.focus : R.weak; };
const pctUp = x => `+${Math.round((x - 1) * 100)}%`;
DQ.typeRuleText = m => { const R = DQ.typeRules(m); return `Weak spots: ${pctUp(R.weak)} damage (${pctUp(R.focus)} with Elemental Focus). Resisted: ${Math.round(R.resist * 100)}% damage.${m && (m.boss || m.tower) ? ' Bosses feel both less.' : ''}`; };
/* How your current build matches up against a monster: used by the boss intel panel */
DQ.matchup = m => {
  const dt = DQ.myDtype(m), wr = DQ.weakOf(m), out = [];
  if (m.id === 'hollowking') out.push(['info', 'His weakness changes with each phase, so bring more than one kind of weapon.']);
  else if (wr.weak.includes(dt)) out.push(['good', `Your ${D.DTYPES[dt].name.toLowerCase()} damage hits its weakness (${pctUp(DQ.typeMult(m, 'weak'))}).`]);
  else if (wr.resist.includes(dt)) out.push(['bad', `It resists your ${D.DTYPES[dt].name.toLowerCase()} damage (you deal ${Math.round(DQ.typeMult(m, 'resist') * 100)}%).`]);
  else out.push(['info', `It takes your ${D.DTYPES[dt].name.toLowerCase()} damage as normal.`]);
  if (m.boss) {
    const mech = D.BOSSMECH[m.id] && D.BOSSMECH[m.id].mech, st = DQ.weaponStyle();
    const A = id => (S().abilities || []).includes(id);
    if (A('brace')) out.push(['good', 'Brace halves its special attack.']); else out.push(['bad', 'No Brace: its special attack will hit at full strength.']);
    if (mech === 'charge') out.push(st === 'ranged' ? ['good', 'Fighting at range halves the charge.'] : ['bad', 'Up close, the charge hits at full strength.']);
    if (mech === 'freeze') out.push(dt === 'fire' ? ['good', 'Your fire breaks the freeze.'] : ['bad', 'Each slam freezes you for one attack.']);
    if (mech === 'hex') out.push(A('ward') && st === 'magic' ? ['good', 'Arcane Ward can stop the Hex.'] : ['bad', 'Nothing blocks the Hex: bring food.']);
    if (mech === 'flames') out.push(dt === 'frost' ? ['good', 'Frost dampens Wyrmfire by half.'] : ['bad', 'Wyrmfire burns at full strength.']);
    if (mech === 'airborne') out.push(st === 'ranged' && A('pin') ? ['good', 'Pin Down grounds it.'] : st === 'melee' ? ['bad', 'Your blows glance off unless it is pinned.'] : ['info', `Pin Down (Ranged ${D.AB.pin.lvl}) would ground it.`]);
    if (mech === 'enrage') out.push(['info', 'It enrages below half health. Finish it fast or Brace.']);
    if (A('bash') && st === 'melee' && S().equip.shield) out.push(['good', 'Shield Bash stops a special, then is ready again after 8 of its attacks.']);
    if (A('ward') && st === 'magic' && mech !== 'hex') out.push(['good', 'Arcane Ward stops a special, then is ready again after 6 of its attacks.']);
  }
  return out;
};

/* ---------- Stop rules and queue ---------- */
DQ.queueSlots = () => 2 + (DQ.advLvl() >= 20 ? 1 : 0) + (DQ.advLvl() >= 40 ? 1 : 0);
DQ.parseRule = r => { if (!r || r === 'none') return { type: 'none' }; const [t, n] = r.split(':'); return { type: t, n: +n || 0 }; };
DQ.ruleText = (r, a) => {
  const R = DQ.parseRule(r); if (R.type === 'none') return 'until you stop it';
  if (R.type === 'time') return `for ${R.n >= 60 ? R.n / 60 + ' hour' + (R.n > 60 ? 's' : '') : R.n + ' minutes'}`;
  if (R.type === 'count') return `until ${fmt(R.n)} done`;
  return a && a.lvlTarget ? `until level ${a.lvlTarget}` : 'until the next level';
};
DQ.ruleProgress = a => {
  const R = DQ.parseRule(a.rule); if (R.type === 'none') return null;
  if (R.type === 'time') return [Math.min(a.elapsed / 60000, R.n), R.n, 'min'];
  if (R.type === 'count') return [Math.min(a.count, R.n), R.n, ''];
  const sk = DQ.actSkill(a); return sk ? [DQ.lvl(sk), a.lvlTarget, 'lvl'] : null;
};
/* has the task reached the end it was set? `extra` is the action just finishing, whose time isn't counted yet: asked
   before anything more is bought or fetched for it (js/restock.js) */
DQ.ruleMet = (a, extra = 0) => {
  const R = DQ.parseRule(a.rule);
  if (R.type === 'time') return a.elapsed + extra >= R.n * 60000;
  if (R.type === 'count') return a.count >= R.n;
  if (R.type === 'level') { const sk = DQ.actSkill(a); return !!sk && a.lvlTarget > 0 && DQ.lvl(sk) >= a.lvlTarget; }
  return false;
};
/* the goes a task has left before its count or its batch is done, so no more is fetched than it will use */
DQ.goesLeft = a => { const R = DQ.parseRule(a.rule), done = a.count || 0; return Math.max(0, Math.min(R.type === 'count' ? R.n - done : Infinity, a.limit ? a.limit - done : Infinity)); };
DQ.checkRule = () => {
  const a = DQ.act; if (!a) return;
  if (DQ.ruleMet(a)) { const R = DQ.parseRule(a.rule);
    const label = DQ.actLabel();
    const reason = R.type === 'level' ? `${label} stopped at level ${a.lvlTarget}.` : `Finished ${label.toLowerCase()}.`;
    DQ.stopAct(true, reason, true);
  }
};
DQ.queueAdd = (kind, id, rule = 'time:30', pace) => {
  const Q = S().queue = S().queue || [];
  if (Q.length >= DQ.queueSlots()) return DQ.toast(`Your queue is full (${DQ.queueSlots()} tasks). More slots at Hero level 20 and 40.`, true);
  Q.push({ kind, id, rule, pace: pace || S().defPace || 'steady' });
  DQ.sfx('tab'); DQ.toast(`Queued: ${DQ.actLabel({ kind, id })}`); DQ.emit('queue');
  if (!DQ.act) DQ.advanceQueue();
};
DQ.advanceQueue = () => {
  if (DQ.forecasting) return;
  const Q = S().queue || [];
  if (S().recoveryLeft > 0 && Q.length && DQ.restBars(Q[0].kind)) return; /* a queued fight waits until the hero has recovered */
  while (Q.length && !DQ.act) {
    const t = Q.shift();
    let reason;
    if (DQ.startAct(t.kind, t.id, { pace: t.pace, rule: t.rule, quiet: true, queued: true, onBlocked: why => { reason = why; } })) {
      if (!DQ.sim.on) DQ.notify({ kind: 'info', key: 'qnext', icon: 'arrow', col: '#8fc7ff', title: 'Next task in your queue', text: `${DQ.actLabel()} ${DQ.ruleText(t.rule, DQ.act)}.`, sound: false, ttl: 5000 });
    } else {
      reason ||= 'Could not start this task. Check levels, location and supplies.';
      DQ.recordTaskStop(t, reason);
      if (!DQ.sim.on) DQ.notify({ kind: 'warn', key: 'qskip', icon: 'info', col: '#e5b04a', title: `Skipped ${DQ.actLabel(t).toLowerCase()}`, text: reason, sound: false });
    }
  }
  DQ.emit('queue');
};

/* ---------- Supplies: how long until a task runs dry ---------- */
DQ.supplyInfo = a => {
  a = a || DQ.act; if (!a) return null;
  if (a.kind === 'recipe') { const r = D.RECIPES[a.id]; const uses = Object.entries(DQ.recipeIn(r)); if (!uses.length) return null; /* a walk with lunch laid on */ const n = Math.min(...uses.map(([k, q]) => Math.floor(DQ.have(k) / q))); return { n, label: `materials for ${fmt(n)} more`, ms: n * (a.dur || DQ.durFor('recipe', a.id)) }; }
  if (a.kind === 'alch') { const al = DQ.alchSpell(); const n = al ? Math.min(Math.floor(DQ.have(a.id) / DQ.alchNeed(a.id)), Math.floor(DQ.have('rune') / al.runes)) : 0; return { n, label: `${fmt(n)} casts left`, ms: n * (a.dur || 2600) }; }
  if (a.kind === 'fight' || a.kind === 'thieve') {
    const heal = DQ.foods().reduce((t, id) => t + D.ITEMS[id].heal * DQ.have(id), 0);
    const st = DQ.weaponStyle(); let extra = '';
    if (a.kind === 'fight' && st === 'ranged') extra = `, ${fmt(S().ammo.n + (S().ammo.id ? DQ.have(S().ammo.id) : 0))} arrows`;
    if (a.kind === 'fight' && st === 'magic') extra = `, ${fmt(DQ.have('rune'))} runes`;
    return { n: heal, label: `${fmt(heal)} health of food${extra}` };
  }
  return null;
};

/* ---------- Battle forecast: a quick dry run against a monster, then everything is put back ---------- */
/* Dry runs roll their own dice (29 Nov 2026). A forecast or a food estimate simulates fights on a copy of the save; if it
   drew from the game's random numbers, asking for odds mid-fight would shift the real fight's next roll (polish-purity
   caught the Food panel's estimate doing exactly that). The dice are seeded by the situation (what is asked, and the
   save without its settings and what you have seen, so Reduce effects or a first-find record never changes the odds)
   and by how often that exact situation has been asked about, so a repeat is a fresh sample and the n-th ask always
   gives the same answer. Call it before the dry run swaps in its copy of the save. */
const ASKED = new Map();
DQ.ownDice = (what, fn) => {
  /* the bell is the notes' history (whether one rang quietly follows Reduce effects), not the situation */
  const snap = JSON.stringify(Object.assign({}, S(), { settings: null, seen: null, lastSeen: null, bell: null }));
  let h = 7; for (const s of [what, snap]) for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483645;
  const n = ASKED.get(h) || 0; if (ASKED.size > 256) ASKED.clear(); ASKED.set(h, n + 1);
  let seed = (h + n * 7919) % 2147483645 + 1; const R0 = Math.random;
  Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  try { return fn(); } finally { Math.random = R0; }
};
DQ.forecast = (monId, gearId) => {
  const snap = JSON.stringify(S()), act = DQ.act, fight = DQ.fight, hist = JSON.stringify(DQ.hist), m = D.MON[monId];
  if (!m || m.town !== S().town) return null;
  if (gearId && (!DQ.have(gearId) || !DQ.canEquip(gearId).ok || D.ITEMS[gearId].slot === 'ammo')) return null;
  const awayDone = DQ.awayDone;
  DQ.forecasting = true; const res = { trials: 24, wins: 0, deaths: 0, ms: 0, eaten: 0 };
  try { DQ.ownDice('forecast|' + monId + '|' + (gearId || ''), () => {
    for (let t = 0; t < res.trials; t++) {
      DQ.S = JSON.parse(snap); DQ.S.queue = [];
      if (gearId) DQ.equipItem(gearId);
      DQ.fxDirty(); DQ.act = null; DQ.fight = null;
      if (!DQ.startAct('fight', monId, { quiet: true })) { res.blocked = true; break; }
      const k0 = DQ.S.stats.kill; let ms = 0, eaten = 0, died = false;
      while (ms < 20 * 60000) { const sum = DQ.simulate(4000); ms += 4000; eaten += sum.eaten || 0; if (sum.died || !DQ.act) { died = !!sum.died; break; } if (DQ.S.stats.kill > k0) break; }
      if (DQ.S.stats.kill > k0) { res.wins++; res.ms += ms; res.eaten += eaten; } else res.deaths++;
    }
  }); } finally { DQ.S = JSON.parse(snap); DQ.act = act; DQ.fight = fight; DQ.hist = JSON.parse(hist); DQ.forecasting = false; DQ.awayDone = awayDone; DQ.fxDirty(); }
  res.winRate = res.wins / res.trials; res.avgMs = res.wins ? res.ms / res.wins : null; res.foodPerKill = res.wins ? res.eaten / res.wins : null;
  return res;
};

/* ---------- Preparation advice: concrete next steps from the real save (health, owned gear, shop stock, coins, food) ----------
   Ordered by how much each step usually changes a fight. Never claims a purchase is affordable when it is not. */
/* The food for a first fight against a town boss, where the hero can eat D.BOSS_MEALS times (engine.js DQ.mealCap): how
   many meals are packed, how many count, what the best of them heal, and a better dish the hero can cook or catch now.
   Null when nothing limits the eating. */
DQ.mealPlan = m => {
  const cap = DQ.mealCap(m); if (!isFinite(cap)) return null;
  let left = cap, heal = 0, have = 0;
  for (const id of DQ.foods().reverse()) { const n = DQ.have(id), use = Math.min(left, n); have += n; left -= use; heal += use * D.ITEMS[id].heal; }
  const n = cap - left, cook = DQ.bestCookNow && DQ.bestCookNow(), fish = DQ.bestFishHere && DQ.bestFishHere();
  const dishes = [cook && Object.keys(cook.out).sort((a, b) => (D.ITEMS[b].heal || 0) - (D.ITEMS[a].heal || 0))[0], fish && fish.out].filter(Boolean).sort((a, b) => D.ITEMS[b].heal - D.ITEMS[a].heal);
  const better = n && dishes[0] && D.ITEMS[dishes[0]].heal >= heal / n + 2 ? dishes[0] : null;
  return { cap, have, n, heal, better };
};
DQ.prepAdvice = (monId, fc) => {
  const m = D.MON[monId]; if (!m) return [];
  const out = [], max = DQ.maxHp(), hp = Math.ceil(S().hp), town = S().town, coins = S().coins;
  const owned = id => DQ.have(id) || (S().bank && S().bank[id]);
  /* while you are fighting, health rises and falls every fight; resting is advice for when you stop (21 Nov: it flickered with Buy armour).
     That holds mid-fight against this very creature too: Home told a hero halfway through a boss fight to go fishing (14 Dec 2026) */
  if (!(DQ.act && DQ.act.kind === 'fight') && hp < max * .9) { const per = Math.ceil(max / 50) * (1 + DQ.fx().regen), secs = Math.ceil((max - hp) / per * 3); out.push({ key: 'rest', title: 'Rest to full health first', text: `Health ${hp} / ${max}. You recover about ${secs}s outside combat, so catch some food while you wait.`, action: 'go', a: 'fishing' }); }
  const stock = (D.SHOPS[town] || []).filter(id => !DQ.lockedSkillFor(id)), buys = [], who = (m.boss && m.boss.short) || m.name;
  /* abilities: an empty slot, or a boss special nothing in your slots answers, or a slotted ability your weapon cannot use */
  { const L = S().abilities || [], slots = DQ.abilSlots(), style = DQ.weaponStyle();
    const usable = a => DQ.abilUnlocked(a) && (!a.style || a.style === style) && (!a.needShield || S().equip.shield);
    const pref = m.boss && m.boss.special ? ['brace', 'bash', 'ward', 'power', 'aimed', 'focus', 'pin', 'execute', 'kite'] : ['power', 'aimed', 'focus', 'execute', 'pin', 'kite', 'brace', 'bash', 'ward'];
    const best = pref.map(id => D.AB[id]).filter(a => a && usable(a) && !L.includes(a.id));
    const idle = L.map(id => D.AB[id]).filter(a => a && !DQ.ability(a.id));
    const answers = L.some(id => ['brace', 'bash', 'ward'].includes(id) && DQ.ability(id));
    /* its button does the swap (or frees the slot), so Home never parks on a warning it cannot act on (26 Nov replay: a staff hero who switched to a mallet sat on this step for 4½ hours) */
    if (idle.length) out.push({ key: 'abil', title: best[0] ? `Swap ${idle[0].name} for ${best[0].name}` : `Remove ${idle[0].name}`, text: `${idle[0].name} does nothing with this weapon: ${idle[0].style ? `it needs a ${idle[0].style} weapon.` : 'it needs a shield.'}${best[0] ? ` ${best[0].name}: ${best[0].text}` : ''}`, action: 'abilswap', a: idle[0].id, b: best[0] ? best[0].id : '' });
    else if (L.length < slots && best[0]) out.push({ key: 'abil', title: `Slot ${best[0].name}`, text: `${L.length} of ${slots} ability slots used. ${best[0].text}`, action: 'abil', a: best[0].id });
    else if (m.boss && m.boss.special && !answers && best[0] && ['brace', 'bash', 'ward'].includes(best[0].id)) out.push({ key: 'abil', title: `Swap in ${best[0].name}`, text: `Nothing in your slots answers ${m.boss.special.name}. ${best[0].text}`, action: 'go', a: 'combat' });
  }
  for (const slot of ['body', 'legs', 'head', 'shield']) {
    if (S().equip[slot]) continue;
    if (slot === 'shield' && S().equip.weapon && D.ITEMS[S().equip.weapon].two) continue;
    const def = id => (D.ITEMS[id].b || {}).def || 0;
    const mine = Object.keys({ ...S().inv, ...(S().bank || {}) }).filter(id => D.ITEMS[id] && D.ITEMS[id].slot === slot && owned(id) && DQ.canEquip(id).ok).sort((a, b) => def(b) - def(a))[0];
    if (mine) { out.push({ key: 'equip:' + slot, title: `Equip your ${D.ITEMS[mine].name.toLowerCase()}`, text: `Your ${slot === 'shield' ? 'off hand' : slot} slot is empty and you already own one.`, action: DQ.have(mine) ? 'equip' : 'go', a: DQ.have(mine) ? mine : 'bank' }); continue; }
    const buy = stock.filter(id => D.ITEMS[id].slot === slot && D.ITEMS[id].buy && DQ.canEquip(id).ok).sort((a, b) => def(b) - def(a))[0];
    if (buy) buys.push(buy);
  }
  /* one named piece at a time, opened in the shop with it selected (24 Dec 2026): "Upgrade your gear (90 coins)" opened the
     shop on the copper axe and never said which piece it meant */
  const priceOf = id => DQ.buyPrice(id) || D.ITEMS[id].buy, canBuy = id => DQ.purchasePlan ? DQ.purchasePlan([id]).ready : coins >= priceOf(id);
  const oneOf = (ids, worth) => ids.filter(canBuy).sort((a, b) => worth(b) - worth(a))[0] || ids.slice().sort((a, b) => priceOf(a) - priceOf(b))[0];
  const buyRow = (key, id, why) => { const n = D.ITEMS[id].name.toLowerCase(), price = priceOf(id), can = coins >= price;
    return { key, title: can ? `Buy the ${n} (${fmt(price)} coins)` : `Save for the ${n}`, text: `${can ? '' : `${fmt(coins)} / ${fmt(price)} coins. `}${why}`, action: 'bossshop', a: id, afford: can, items: [id] }; };
  if (buys.length) { const id = oneOf(buys, x => (D.ITEMS[x].b || {}).def || 0), slot = D.ITEMS[id].slot;
    out.push(buyRow('buy', id, `Your ${slot === 'shield' ? 'off hand' : slot} slot is empty, and any armour helps, even bronze.`)); }
  /* upgrades: a clearly better weapon or armour piece (20% or more) that you already own, or that the shop here sells */
  { const score = id => { const it = D.ITEMS[id], b = it.b || {}; return it.slot === 'weapon' ? (b.atk || 0) + (b.str || 0) + (b.rng || 0) + (b.mag || 0) : (b.def || 0); };
    const nm = id => D.ITEMS[id].name.toLowerCase(), ups = []; let own = null;
    for (const slot of ['weapon', 'body', 'legs', 'head', 'shield']) {
      const cur = S().equip[slot]; if (!cur || !D.ITEMS[cur]) continue; const cs = score(cur), cstyle = D.ITEMS[cur].style || 'melee';
      const better = id => { const it = D.ITEMS[id]; return it && it.slot === slot && !it.unique && DQ.canEquip(id).ok && (slot !== 'weapon' || (it.style || 'melee') === cstyle) && score(id) >= Math.max(cs * 1.2, cs + 3); };
      const o = Object.keys({ ...S().inv, ...(S().bank || {}) }).filter(id => owned(id) && better(id)).sort((a, b) => score(b) - score(a))[0];
      if (o) { if (!own) own = [o, cur]; continue; }
      const b = stock.filter(id => D.ITEMS[id].buy && better(id)).sort((a, b) => score(b) - score(a))[0]; if (b) ups.push(b);
    }
    if (own) out.push({ key: 'upgrade', title: `Wear your ${nm(own[0])}`, text: `It is clearly stronger than the ${nm(own[1])} you have on, and you already own it.`, action: DQ.have(own[0]) ? 'equip' : 'go', a: DQ.have(own[0]) ? own[0] : 'bank' });
    else if (ups.length) { const id = oneOf(ups, score), cur = S().equip[D.ITEMS[id].slot];
      out.push(buyRow('upgrade', id, `It’s clearly stronger than the ${nm(cur)} you have on.`)); }
  }
  if (DQ.weakKnown(m)) {
    const weak = DQ.weakOf(m).weak, mine = DQ.myDtype(m);
    if (weak.length && !weak.includes(mine)) {
      /* a weapon's damage type: bows pierce; melee weapons use their weapon type; staves are handled as spells below */
      const dtypeOf = it => { if (it.style === 'magic') return null; const W = D.WTYPES[D.weaponKindOf(it)]; return W ? W.dtype : null; }; /* bows and crossbows pierce, throwing knives stab (5 Dec 2026) */
      const fits = id => { const it = D.ITEMS[id]; return it && it.slot === 'weapon' && (weak.includes(dtypeOf(it)) || DQ.elementsOn(id).some(e => weak.includes(e))) && DQ.canEquip(id).ok; };
      /* a bow is only useful with arrows: say so, and where they come from */
      /* the hardest-hitting weapon of that kind you own, and never one a weapon you own clearly outclasses: the upgrade tip
         above would send you straight back to that one, and Home swapped the two for good (a bow hero at Barnacle wore a
         bronze warhammer, then the iron sword, then the warhammer..., with an iron warhammer in the pack; 14 Dec 2026) */
      const wsc = id => { const b = D.ITEMS[id].b || {}; return (b.atk || 0) + (b.str || 0) + (b.rng || 0) + (b.mag || 0); };
      const worn = S().equip.weapon, mine2 = [...Object.keys({ ...S().inv, ...(S().bank || {}) }).filter(id => owned(id) && D.ITEMS[id] && D.ITEMS[id].slot === 'weapon' && !D.ITEMS[id].unique && DQ.canEquip(id).ok), ...(worn && D.ITEMS[worn] ? [worn] : [])];
      const outclassed = id => { const st = D.ITEMS[id].style || 'melee', s = wsc(id); return mine2.some(o => o !== id && (D.ITEMS[o].style || 'melee') === st && wsc(o) >= Math.max(s * 1.2, s + 3)); };
      const have = Object.keys({ ...S().inv, ...(S().bank || {}) }).filter(id => owned(id) && fits(id) && !outclassed(id)).sort((a, b) => wsc(b) - wsc(a))[0], shop = stock.find(id => fits(id) && !outclassed(id));
      const name = D.DTYPES[weak[0]] ? D.DTYPES[weak[0]].name.toLowerCase() : weak[0];
      /* elemental weaknesses are met with a spell, which casts beside any weapon (4 Dec 2026): ready the best one you
         know, or say how far Magic has to go for the first one; a spell you don't know yet is never named */
      let spellFix = null; const spells = DQ.skillUnlocked('magic') ? (D.SPELLS || []).filter(x => weak.includes(D.SPELL_EL[x.id])) : [];
      const readied = DQ.spellOn && DQ.spellOn() && DQ.spellKnown ? DQ.spellKnown() : null;
      if (spells.length && !(readied && weak.includes(D.SPELL_EL[readied.id]))) {
        const known = spells.filter(x => DQ.lvl('magic') >= x.lvl).sort((a, b) => b.lvl - a.lvl)[0], sp = known || spells.slice().sort((a, b) => a.lvl - b.lvl)[0];
        const el = D.DTYPES[D.SPELL_EL[sp.id]].name.toLowerCase(), runes = DQ.have('rune'), enough = runes >= sp.runes * 30;
        spellFix = !known ? { key: 'weak', title: `Train Magic to ${sp.lvl} for ${DQ.aN(el)} spell`, text: `${who} is weak to ${el}. Magic ${DQ.lvl('magic')} / ${sp.lvl}.`, action: 'go', a: 'magic' }
          : { key: 'weak', title: `Ready ${sp.name}`, text: `${who} is weak to ${el}. Your spell casts beside any weapon. ${enough ? `You have ${fmt(runes)} runes (${sp.runes} a cast).` : `You have ${fmt(runes)} runes; a long fight can use ${fmt(sp.runes * 30)} or more. The shop sells Arcane runes.`}`, action: enough ? 'boardspell' : 'journeysupply', a: enough ? sp.id : 'rune' };
      }
      if (have) out.push({ key: 'weak', title: `Switch to your ${D.ITEMS[have].name.toLowerCase()}`, text: `${who} is weak to ${name}: ${pctUp(DQ.typeMult(m, 'weak'))} damage per hit.`, action: DQ.have(have) ? 'equip' : 'go', a: DQ.have(have) ? have : 'bank' });
      else if (spellFix) out.push(spellFix);
      else if (!shop && weak.includes('pierce') && !DQ.skillUnlocked('ranged')) out.push({ key: 'weak', info: true, title: `${who} is weak to arrows`, text: `Ranged is not learned yet. ${DQ.skillTeacher ? DQ.skillTeacher('ranged') : ''}.` });
      else if (shop) out.push({ key: 'weak', title: coins >= D.ITEMS[shop].buy ? `Buy the ${D.ITEMS[shop].name.toLowerCase()} (${fmt(D.ITEMS[shop].buy)} coins)` : `Save for the ${D.ITEMS[shop].name.toLowerCase()}`, text: `${who} is weak to ${name}. ${coins >= D.ITEMS[shop].buy ? 'The shop here sells one.' : `${fmt(coins)} / ${fmt(D.ITEMS[shop].buy)} coins.`}`, action: 'bossshop', a: shop, afford: coins >= D.ITEMS[shop].buy, items:[shop] });
    }
  }
  const heal = DQ.foods().reduce((t, id) => t + D.ITEMS[id].heal * DQ.have(id), 0);
  const need = fc && fc.foodPerKill != null && fc.wins ? Math.ceil(fc.foodPerKill * 1.5) * 3 : Math.round(max * (m.boss ? 2.5 : 1));
  const rawFish = (D.FISH_IDS || []).map(id => 'raw_' + id).find(r => DQ.have(r) && D.RECIPES['cook_' + r.slice(4)] && DQ.skillUnlocked('cooking') && DQ.lvl('cooking') >= D.RECIPES['cook_' + r.slice(4)].lvl);
  const plan = DQ.mealPlan(m);
  if (plan) { const rule = `You can eat ${plan.cap} times the first time you fight ${who}`, go = rawFish ? 'cooking' : 'fishing';
    if (plan.n < plan.cap) out.push({ key: 'food', title: `Bring ${plan.cap} meals`, text: `${rule}, and you’ve ${plan.n ? `packed ${plan.n}` : 'nothing packed'}.${rawFish ? ` You have ${fmt(DQ.have(rawFish))} ${D.ITEMS[rawFish].name.toLowerCase()} to cook.` : ''}`, action: 'go', a: go });
    else if (plan.better && (!fc || fc.winRate < .75)) out.push({ key: 'food', title: 'Bring better food', text: `${rule}, so make them good ones. You could cook ${D.ITEMS[plan.better].name.toLowerCase()}, which heals ${D.ITEMS[plan.better].heal}.`, action: 'go', a: go }); }
  else if (heal < need) out.push({ key: 'food', title: heal ? 'Bring more food' : 'Bring food', text: `Your food restores ${fmt(heal)} health; aim for about ${fmt(need)}.${rawFish ? ` You have ${fmt(DQ.have(rawFish))} ${D.ITEMS[rawFish].name.toLowerCase()} to cook.` : ''}`, action: 'go', a: rawFish ? 'cooking' : 'fishing' });
  /* potions and enchantments: offered only for a boss you are likely to struggle with (or have no forecast for yet) */
  const struggling = m.boss && (!fc || fc.winRate < .8);
  if (struggling) {
    const active = t => DQ.buffs().some(b => b.type === t || b.effects?.[t] != null);
    if (DQ.have('potion_might') && !active('weak')) out.push({ key: 'potion', title: 'Drink a Potion of Might before the fight', text: 'You hit 15% harder for 20 minutes. You have ' + DQ.have('potion_might') + '.', action: 'go', a: 'character' });
    else if (!DQ.have('potion_might') && DQ.skillUnlocked('herbalism') && DQ.recipeLvlOk(D.RECIPES.brew_potion_might)) { const r = D.RECIPES.brew_potion_might, ok = DQ.canMake(r); out.push({ key: 'potion', title: ok ? 'Brew a Potion of Might' : 'Gather for a Potion of Might', text: `+15% damage for 20 minutes. ${Object.entries(r.in).map(([k, n]) => `${DQ.have(k)}/${n} ${D.ITEMS[k].name.toLowerCase()}`).join(', ')}.`, action: 'journeytask', a: 'recipe', b: r.id }); }
    if (DQ.have('potion_haste') && !active('slow')) out.push({ key: 'potion', title: 'Drink a Potion of Haste', text: 'You attack 15% faster for 20 minutes. You have ' + DQ.have('potion_haste') + '.', action: 'go', a: 'character' });
    if (DQ.skillUnlocked('enchanting') && DQ.enchantPlan) { const e = DQ.enchantPlan().find(p => p.ready); if (e) out.push({ key: 'enchant', title: `Enchant your ${e.it.name.toLowerCase()}`, text: `+1 to each bonus, about +${Math.round(e.gain * 100)}%, ${e.runes} runes + ${D.ITEMS[e.need].name.toLowerCase()}`, action: 'enchantgo' }); }
  }
  if (S().hp < max * .9 && DQ.have('potion_heal')) { const r = out.find(x => x.key === 'rest'); if (r) r.text += ` Or drink a Healing draught for 40% at once (you have ${DQ.have('potion_heal')}).`; }
  if (m.boss && DQ.combatLvl() < m.boss.req) out.unshift({ key: 'level', title: `Reach combat ${m.boss.req}`, text: `Combat ${DQ.combatLvl()} / ${m.boss.req}.`, action: 'go', a: 'combat' });
  return out;
};

/* a defeat names the most useful change for next time, from the same advice as the boss card */
const notifyPrep0 = DQ.notify;
/* the one change that would help most against a creature, for a defeat or a retreat: food first; dropping a heal is
   never the headline tip (27 Nov 2026 audit) */
DQ.mostUsefulChange = monId => { const m = D.MON[monId]; if (!m || DQ.forecasting) return '';
  const advice = DQ.prepAdvice(m.id).filter(x => x.key !== 'rest'), tip = advice.find(x => x.key === 'food') || advice.find(x => !/^remove /i.test(x.title || '')) || advice[0];
  return tip ? `Next time: ${tip.title.charAt(0).toLowerCase() + tip.title.slice(1)}.` : ''; };
DQ.notify = o => { if (o && o.kind === 'death' && DQ.lastFoe && !DQ.forecasting) { const m = D.MON[DQ.lastFoe], tip = DQ.mostUsefulChange(DQ.lastFoe); if (m && tip) o = Object.assign({}, o, { text: `${m.name} won this time. ${o.text ? o.text + ' ' : ''}${tip}` }); } return notifyPrep0(o); };

})();

{ const start0 = DQ.startAct; DQ.startAct = (kind, id, o = {}) => { if (kind === 'fight') { const add = DQ.fillAbilities(); if (add.length && !DQ.sim.on) DQ.log(`Ready for the fight: ${add.join(' and ')} slotted into your empty ability slots. Change them under Abilities.`); } return start0(kind, id, o); }; }
