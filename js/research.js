/* Idlewick: Research. Projects take real time (and keep running while you are away), cost coins and materials,
   and give permanent benefits. The Alchemy branch unlocks potions you can brew for timed boosts. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { $, $$, ico, fmt, esc } = DQ;
const S = () => DQ.S, GT = () => S().gameTime || 0;
const MIN = 60000;
D.RESEARCH_ADV = 16;                       /* legacy: Scholarship now opens through its skill unlock (DQ.scholarOpen) */
DQ.scholarOpen = () => DQ.skillUnlocked('research');
D.TECH_TIER_ADV = [0, 16, 28, 45, 65];
D.SCHOLAR_TIER = [0, 1, 10, 20, 30];
/* what a study pays. Field notes grow with the Scholarship level (programme step 5, 24 Dec 2026: 99 was 10,300 hours away
   at a flat 150), so the best notes at each level keep the skill's road close to the others' (scripts/sim-skill-hours.cjs);
   a treatise pays what the same hours of notes would at the level it opens, and half as much again */
DQ.noteXp = L => Math.round(D.NOTE_XP.base + D.NOTE_XP.per * L * L);
D.NOTE_XP = { base: 150, per: .7 };
DQ.researchXp = t => t.repeatable ? DQ.noteXp(DQ.lvl ? DQ.lvl('research') : 1) : t.treatise ? Math.round(DQ.noteXp(t.lvl) * t.mins / 5 * 1.5) : t.mins * 30 * t.tier;

/* ---------- Potions: made in the Brewery, drunk from your backpack ---------- */
const potion = (id, name, col, val, drink) => { D.ITEMS[id] = Object.assign({ id, name, col, val, ic: 'bottle', type: 'potion', drink }, {}); };
potion('potion_heal', 'Healing draught', '#e2574c', 40, { heal: .4, text: 'Heals 40% of your health. With Eat automatically on, you drink one a fight when the food’s gone and you’re under 25%' });
potion('potion_haste', 'Potion of Haste', '#5fd0ff', 120, { buff: 'slow', mult: .85, mins: 20, name: 'Haste', text: 'Tasks are 15% faster for 20 minutes' });
potion('potion_might', 'Potion of Might', '#ff8a3a', 150, { buff: 'weak', mult: 1.15, mins: 20, name: 'Might', text: 'You hit 15% harder for 20 minutes' });
potion('potion_fortune', 'Potion of Fortune', '#5cc08a', 400, { buff: 'luck', mult: 1.5, mins: 60, name: 'Fortune', text: 'Drop chances ×1.5 for 60 minutes' });
potion('potion_scholar', "Scholar's tonic", '#c07aff', 600, { buff: 'xp', mult: 1.1, mins: 20, name: 'Scholar', text: '+10% XP from everything for 20 minutes' });
DQ.lateRecipes && DQ.lateRecipes(); /* the hidden recipes that make a draught (js/secret_recipes.js) */
D.POTION_RECIPES = [
  { id: 'potion_heal', tech: 'herbalism', in: { crop_onion: 2, crop_cabbage: 1 }, coins: 30 },
  { id: 'potion_haste', tech: 'quickening', in: { crop_goldleaf: 2, feather: 6 }, coins: 150 },
  { id: 'potion_might', tech: 'warbrew', in: { crop_sunbloom: 2, bar_iron: 1 }, coins: 200 },
  { id: 'potion_fortune', yield: 3, tech: 'fortune', in: { crop_moonmelon: 1, gem_sapphire: 1 }, coins: 500 },
  { id: 'potion_scholar', tech: 'scholar', in: { crop_starfruit: 1, gem_emerald: 1 }, coins: 800 },
];

/* ---------- The tech tree ---------- */
const BR = { gather: ['Gathering', '#7ec36a', 'woodcutting'], craft: ['Artisans', '#e8703a', 'smithing'], combat: ['Combat', '#e0564f', 'attack'], alch: ['Alchemy', '#b08aff', 'bottle'], trade: ['Commerce', '#f3d58a', 'coin'] };
D.TECH_BRANCHES = BR;
const T = (id, br, tier, name, desc, fx, cost, mins, req = []) => ({ id, br, tier, name, desc, fx, cost, mins, req });
D.TECHS = [
  T('sharper1', 'gather', 1, 'Efficient Fieldwork I', 'You handle your tools better: gathering is 3% faster.', { gather: .03 }, { coins: 600, log_normal: 20 }, 10),
  T('hauling1', 'gather', 1, 'Bigger Packs I', '+4 backpack slots.', { pack: 4 }, { coins: 800, log_oak: 15 }, 15),
  T('sharper2', 'gather', 2, 'Efficient Fieldwork II', 'You handle your tools better still: gathering is 3% faster again.', { gather: .03 }, { coins: 6000, bar_iron: 15 }, 45, ['sharper1']),
  T('keen1', 'gather', 2, 'Keen Eyes I', 'Gems, nests and lucky finds turn up 30% more often.', { find: .3 }, { coins: 4000, gem_sapphire: 3 }, 40),
  T('hauling2', 'gather', 3, 'Bigger Packs II', '+4 more backpack slots.', { pack: 4 }, { coins: 30000, cloth: 20 }, 90, ['hauling1']),
  T('sharper3', 'gather', 3, 'Efficient Fieldwork III', 'You hardly look at the tools now: gathering is 4% faster again.', { gather: .04 }, { coins: 50000, bar_mithril: 15 }, 120, ['sharper2']),
  T('keen2', 'gather', 4, 'Keen Eyes II', 'Lucky finds turn up 40% more often again.', { find: .4 }, { coins: 120000, gem_ruby: 4 }, 180, ['keen1']),

  T('bellows', 'craft', 1, 'Forge Heat Studies', 'Learn to read the heat of the metal: +6% Smithing XP.', { xp_smithing: .06 }, { coins: 700, bar_bronze: 10 }, 10),
  T('hands', 'craft', 1, 'Steady Hands', 'Crafting is 6% faster.', { speed_crafting: .06 }, { coins: 700, log_oak: 10 }, 10),
  T('spice', 'craft', 1, 'Heat Control', 'Learn when to lower the heat or lift the pan: 6% less burnt food.', { burn: .06 }, { coins: 500, crop_potato: 20 }, 10),
  T('wastenot', 'craft', 3, 'Productive Methods', 'You waste less: a 5% chance of double yield when gathering and making things.', { dbl: .05 }, { coins: 40000, bar_steel: 20 }, 120, ['bellows']),
  T('mastercraft', 'craft', 4, 'Mastercraft', 'Smithing and Crafting are 8% faster.', { speed_smithing: .08, speed_crafting: .08 }, { coins: 110000, bar_mithril: 20 }, 180, ['hands', 'wastenot']),

  T('medicine', 'combat', 1, 'Field Medicine', 'Food heals 10% more.', { heal: .1 }, { coins: 600, bread: 20 }, 10),
  T('drills1', 'combat', 2, 'Weapon Drills I', 'You deal 2% more damage.', { dmg: .02 }, { coins: 5000, bar_bronze: 20 }, 45),
  T('study1', 'combat', 2, 'Field guide studies I', 'Creature entries unlock 25% sooner.', { study: .25 }, { coins: 4500, feather: 10 }, 40),
  T('drills2', 'combat', 3, 'Weapon Drills II', 'You deal 3% more damage again.', { dmg: .03 }, { coins: 50000, bar_steel: 20 }, 120, ['drills1']),
  T('study2', 'combat', 3, 'Field guide studies II', 'Creature entries unlock another 35% sooner.', { study: .35 }, { coins: 40000, gem_emerald: 3 }, 120, ['study1']),
  T('tactics', 'combat', 3, 'Battle Plans', 'Creatures deal 3% less damage.', { dr: .03 }, { coins: 45000, bar_steel: 15 }, 120, ['medicine']),

  T('herbalism', 'alch', 1, 'Healing draughts', 'Unlocks the Healing draught in the Brewery.', {}, { coins: 900, crop_onion: 10 }, 15),
  T('quickening', 'alch', 2, 'Quickening', 'Unlocks the Potion of Haste.', {}, { coins: 6000, feather: 20 }, 45, ['herbalism']),
  T('warbrew', 'alch', 1, 'War Brewing', 'Unlocks the Potion of Might.', {}, { coins: 6000, bar_iron: 10 }, 45, ['herbalism']) /* Tier I (owner, 13 Dec 2026: the Herbalism gap; scripts/sim-economy.cjs --herb) */,
  T('fortune', 'alch', 3, 'Fortune Lore', 'Brew 3 Potions of Fortune per batch: 3 hours of +50% drops.', {}, { coins: 45000, gem_sapphire: 5 }, 120, ['quickening']),
  T('scholar', 'alch', 4, 'Scholar’s Tonic', "Unlocks Scholar's tonic.", {}, { coins: 150000, gem_diamond: 2 }, 180, ['fortune']),

  T('routes1', 'trade', 2, 'Trade Routes I', '+3% coins from every source.', { coin: .03 }, { coins: 4000, bar_bronze: 20 }, 40),
  T('surveyor', 'trade', 2, "Surveyor's Map", '+1 farm plot.', { plots: 1 }, { coins: 5000, log_oak: 20 }, 45),
  T('routes2', 'trade', 3, 'Trade Routes II', '+4% coins from every source.', { coin: .04 }, { coins: 40000, bar_iron: 25 }, 120, ['routes1']),
  T('guild', 'trade', 3, "Workers' Guild", '+1 worker bed.', { workers: 1 }, { coins: 35000, cloth: 10 }, 100, ['routes1']),
];
D.TECHS.push({...T('field_notes','gather',1,'Field notes','Write down whatever you notice. Once started, your notes fill any free slot and carry on until you stop them.',{}, {coins:35},5),repeatable:true});
D.TECH = Object.fromEntries(D.TECHS.map(t => [t.id, t]));

/* ---------- state and progress ---------- */
const R = () => (S().research = S().research || { done: {}, active: [] });
const NOTES = 'field_notes', isNote = a => D.TECH[a.id]?.repeatable;
/* Field notes fill the free slots by themselves once started (S.research.notes) and step aside for a real study */
const fillNotes = () => { const r = R(), t = D.TECH[NOTES]; if (!r.notes || !DQ.scholarOpen()) return; while (r.active.length < DQ.researchSlots() && S().coins >= t.cost.coins) { S().coins -= t.cost.coins; r.active.push({ id: NOTES, left: t.mins * MIN }); } };
DQ.notesOn = () => !!R().notes;
DQ.stopNotes = () => { const r = R(); r.notes = false; r.active = r.active.filter(a => !isNote(a)); DQ.sfx && DQ.sfx('stop'); DQ.emit('research'); return true; };
/* slots a real study could take now: the empty ones and the ones with notes in */
DQ.studySlotsFree = () => Math.max(0, DQ.researchSlots() - R().active.filter(a => !isNote(a)).length);
DQ.techDone = id => !!R().done[id];
DQ.researchSlots = () => 1 + (DQ.lvl('research') >= 20 || DQ.advLvl() >= 40 ? 1 : 0);
DQ.techReason = t => {
  if (DQ.techDone(t.id)) return 'done'; if (R().active.some(a => a.id === t.id) || (t.repeatable && R().notes)) return 'active';
  if (!DQ.scholarOpen()) return 'Learn Scholarship first';
  const need = t.lvl || D.SCHOLAR_TIER[t.tier]; if (DQ.lvl('research') < need) return `Scholarship ${need}`;
  const gate = t.gate && t.gate(); if (gate) return gate;
  const miss = t.req.find(r => !DQ.techDone(r)); if (miss) return `Needs ${D.TECH[miss].name}`;
  return '';
};
DQ.techCanAfford = t => Object.entries(t.cost).every(([k, n]) => k === 'coins' ? S().coins >= n : DQ.have(k) >= n);
DQ.startResearch = id => {
  const t = D.TECH[id], why = t ? DQ.techReason(t) : 'Unknown project'; if (!t || why) return DQ.toast(why ? `Not yet: ${why}` : 'Unknown project', true);
  if (!(t.repeatable ? DQ.researchSlots() - R().active.length : DQ.studySlotsFree())) return DQ.toast('Your research slots are busy', true);
  if (!DQ.techCanAfford(t)) return DQ.toast('You are missing coins or materials', true);
  Object.entries(t.cost).forEach(([k, n]) => { if (k === 'coins') S().coins -= n; else DQ.take(k, n); });
  /* the notes with the longest still to go make room */
  if (R().active.length >= DQ.researchSlots()) { const n = R().active.filter(isNote).sort((a, b) => b.left - a.left)[0]; R().active.splice(R().active.indexOf(n), 1); }
  R().active.push({ id, left: t.mins * MIN }); if (t.repeatable) { R().notes = true; fillNotes(); } DQ.sfx('start'); DQ.log(`Research begins: ${t.name}.`, 'quest'); DQ.emit('research'); return true;
};
DQ.researchTick = dt => {
  fillNotes(); const A = R().active; if (!A.length) return;
  for (let i = A.length - 1; i >= 0; i--) {
    A[i].left -= dt * (DQ.researchRate ? DQ.researchRate() : 1); if (A[i].left > 0) continue;
    const t = D.TECH[A[i].id]; if (!t) { A.splice(i, 1); continue; }
    /* a page of notes ends and the next begins in the same slot, with no note on screen */
    if (t.repeatable) { const over = A[i].left, go = R().notes && S().coins >= t.cost.coins; if (go) { S().coins -= t.cost.coins; A[i].left = Math.max(1000, t.mins * MIN + over); } else A.splice(i, 1);
      DQ.addXp('research', DQ.researchXp(t)); if (DQ.sim.on) (DQ.awayDone = DQ.awayDone || []).push(t.name); DQ.qev('study', t.id); if (!go) DQ.emit('research'); continue; }
    A.splice(i, 1); R().done[t.id] = 1; DQ.addXp('research',DQ.researchXp(t)); if (DQ.sim.on) (DQ.awayDone = DQ.awayDone || []).push(t.name); DQ.fxDirty(); DQ.syncPlots && DQ.syncPlots(); DQ.achDirty = true;
    DQ.log(`Research complete: ${t.name}.`, 'quest');
    if (!DQ.forecasting) DQ.notify({ kind: 'unlock', key: 'tech:' + t.id, icon: 'rune', col: BR[t.br][1], title: 'Research complete', text: `${t.name}. ${t.desc}`, action: { label: 'Open Scholarship', fn: () => DQ.go('research') }, sound: 'unlock', ttl: 12000 });
    DQ.qev('study',t.id); DQ.emit('research');
  }
  fillNotes(); /* a finished study's slot goes straight back to the notes */
};
const adv = DQ.advanceWorld;
DQ.advanceWorld = dt => { adv(dt); if (dt <= 5000) DQ.researchTick(dt); };

/* ---------- effects feed the same bonus table as furniture and pets ---------- */
DQ.techFx = f => {
  Object.keys(R().done).forEach(id => { const t = D.TECH[id]; if (!t) return;
    Object.entries(t.fx).forEach(([k, v]) => { if (k.startsWith('xp_')) f.xp[k.slice(3)] = (f.xp[k.slice(3)] || 0) + v; else if (k.startsWith('speed_')) f.speed[k.slice(6)] = (f.speed[k.slice(6)] || 0) + v; else f[k] = (f[k] || 0) + v; }); });
};

/* ---------- potions ---------- */
DQ.addBuff = (type, mult, ms, name, text, maxMs = 3 * 60 * MIN) => {
  const old = DQ.buffs().find(b => b.name === name), left = old ? old.until - GT() : 0;
  S().buffs = DQ.buffs().filter(b => b.name !== name).concat({ type, mult, until: GT() + Math.min(maxMs, left + ms), name, text });
};
DQ.drink = id => {
  const it = D.ITEMS[id], d = DQ.brewedEffect?.(id) || it?.drink; if (!d || !DQ.have(id)) return;
  if (d.heal) { if (S().hp >= DQ.maxHp()) return DQ.toast('You are already at full health', true); S().hp = Math.min(DQ.maxHp(), S().hp + Math.round(DQ.maxHp() * d.heal)); }
  else if (d.effects) {
    // Preparations replace others in their own group and use the same game-time clock as a potion.
    const until = GT() + d.mins * MIN;
    S().buffs = DQ.buffs().filter(b => b.preparation !== d.group)
      .concat({ effects: d.effects, until, name: d.name, text: d.text, preparation: d.group });
  } else DQ.addBuff(d.buff, d.mult, d.mins * MIN, d.name, d.text);
  DQ.take(id, 1); DQ.sfx('eat'); DQ.toast(d.heal ? 'You feel better' : `${d.name}: ${d.text}`); DQ.emit('shop');
};
DQ.canBrew = r => DQ.techDone(r.tech);
DQ.brew = id => {
  const r = D.POTION_RECIPES.find(x => x.id === id); if (!r || !DQ.canBrew(r)) return;
  if (S().coins < r.coins || !Object.entries(r.in).every(([k, n]) => DQ.have(k) >= n)) return DQ.toast('You are missing coins or ingredients', true);
  S().coins -= r.coins; Object.entries(r.in).forEach(([k, n]) => DQ.take(k, n)); DQ.give(id, r.yield || 1); DQ.recordBrew?.(id,r.yield || 1,DQ.lvl('herbalism'),1); DQ.sfx('sizzle'); DQ.emit('shop'); return true;
};

/* ---------- the Research page ---------- */
const costChips = c => UI.needTiles(c);
const dur = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + m % 60 + 'm' : ''}` : `${m}m`;
/* Scholarship reads left to right (owner, 11 Dec 2026, "a left-to-right ethos of clicking"; 13 Dec: yes to Scholarship):
   the tiers in a column with the study slots under them, that tier's studies, and the picked study's detail and Start
   (css/journal.css .lr-study). UI.tab.researchChoice is the picked study and its tier follows it; UI.tab.researchTier
   is the tier picked by hand. */
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
/* the first column: the four tiers, then the shelves js/treatises.js adds ({ n, name, lvl, art }) */
D.STUDY_SHELVES = [1, 2, 3, 4].map(n => ({ n, name: `Tier ${ROMAN[n]}`, lvl: D.SCHOLAR_TIER[n], mark: ROMAN[n] }));
const SHELF = n => D.STUDY_SHELVES.find(x => x.n === n);
/* each study wears the emblem of what it helps, drawn at the card's 64 px (the emblems' fine 2x drawing): gathering,
   the crafts, combat, brewing, travel */
const BR_ART = { gather: 'woodcutting', craft: 'smithing', combat: 'melee', alch: 'herbalism', trade: 'exploration' };
const studyArt = (t, px = 64) => t.art ? t.art(px) : DQ.artImage('skill', BR_ART[t.br] || 'research', px);
const studyState = t => { const why = DQ.techReason(t); return why === 'done' ? 'done' : why === 'active' ? 'active' : why ? 'locked' : 'open'; };
const tierOpen = n => DQ.lvl('research') >= SHELF(n).lvl;
const ORDER = { active: 0, open: 1, done: 2, locked: 3 };
const tierStudies = n => D.TECHS.filter(t => t.tier === n).map((t, i) => ({ t, i, st: studyState(t) })).sort((a, b) => ORDER[a.st] - ORDER[b.st] || a.i - b.i);
const slotFree = () => DQ.studySlotsFree() > 0;
const studyCard = (t, st, on) => {
  const lock = st === 'locked', why = lock ? DQ.techReason(t) : '', short = DQ.techCanAfford(t) ? '' : 'Missing materials';
  const state = st === 'done' ? `${ico('check')} ${t.treatise ? 'Written' : 'Studied'}` : st === 'active' ? '' : short;
  return `<button class="illustrated-card study-card ${on ? 'selected' : ''} ${lock ? 'locked' : ''} ${st === 'active' ? 'active' : ''} ${st === 'open' && short ? 'missing' : ''}" data-task-id="${t.id}" data-page="research" data-do="researchpick" data-a="${t.id}" aria-pressed="${on}" ${lock ? `data-tip="text:${esc(why)}"` : ''}><span class="choice-art ${lock ? 'blackout' : ''}"${lock ? ' aria-hidden="true"' : ''}>${studyArt(t)}</span><b>${lock ? '???' : esc(t.name)}</b><small>${lock ? `${ico('lock')}<span>${esc(why)}</span>` : `${dur(t.mins)}, +${fmt(Math.round(DQ.researchXp(t) * DQ.xpMult('research')))} XP`}</small>${lock ? '' : `<span class="choice-state">${state}</span>`}${st === 'active' ? `<span class="bar prog"><i data-b="rbar:${t.id}"></i></span>` : ''}</button>`;
};
const studyDetail = t => {
  const st = studyState(t), can = st === 'open' && DQ.techCanAfford(t) && slotFree(), why = st === 'locked' ? DQ.techReason(t) : '';
  const notes = st === 'active' && t.repeatable;
  const label = notes ? 'Stop taking notes' : st === 'done' ? (t.treatise ? 'Written' : 'Studied') : st === 'active' ? (t.treatise ? 'Writing' : 'Studying') : st === 'locked' ? 'Locked' : `Start (${dur(t.mins)})`;
  const note = st === 'locked' ? `<p class="locked-why">${ico('lock')} ${esc(why)}</p>` : st === 'open' && !slotFree() ? '<p class="bad">Every study slot is busy.</p>' : '';
  const bar = st === 'active' ? `<span class="bar prog activity-progress"><i data-b="rbar:${t.id}"></i></span><small class="mono study-left" data-b="rleft:${t.id}"></small>` : '';
  return `<section class="panel activity-stage study-stage" style="--c:${BR[t.br][1]}"><div class="activity-caption"><div class="activity-controls"><div class="phead lr-named"><div class="lr-portrait study-portrait ${why ? 'blackout' : ''}" aria-hidden="true">${studyArt(t, 128)}</div><h2>${why ? '???' : esc(t.name)}</h2></div></div><div class="activity-detail"><div class="task-summary">${why ? '' : `<p class="study-benefit">${esc(t.desc)}</p>`}<p class="activity-metrics">+${fmt(Math.round(DQ.researchXp(t) * DQ.xpMult('research')))} Scholarship XP, ${dur(t.mins)}</p>${st === 'done' || st === 'active' ? '' : `<div class="recipe-ingredients">${Object.entries(t.cost).map(([k, n]) => UI.needTile(k, n, { live: true })).join('')}</div>`}${note}</div>${bar}<div class="activity-actions"><button class="btn primary task-primary" data-do="${notes ? 'notesstop' : 'rstart'}" data-a="${t.id}" ${can || notes ? '' : 'disabled'}>${label}</button></div>${why ? '' : (t.extra ? t.extra(st) : '') + studyLeads(t)}</div></div></section>`;
};
/* what the picked study leads to (owner, 21 Dec 2026, polish sweep): the studies that need it, ??? while still locked */
const studyLeads = t => {
  const leads = D.TECHS.filter(x => (x.req || []).includes(t.id));
  if (!leads.length) return '';
  return `<div class="study-next"><span class="lr-label">Leads to</span><div class="study-next-row">${leads.map(x => { const lock = studyState(x) === 'locked';
    return `<button type="button" class="study-next-card ${lock ? 'locked' : ''}" data-do="researchpick" data-a="${x.id}"${lock ? ` data-tip="text:${esc(DQ.techReason(x))}"` : ''}><span class="study-next-pic ${lock ? 'blackout' : ''}" aria-hidden="true">${studyArt(x)}</span><span><b>${lock ? '???' : esc(x.name)}</b><small>${esc(SHELF(x.tier).name)}, Scholarship ${x.lvl || D.SCHOLAR_TIER[x.tier]}</small></span></button>`; }).join('')}</div></div>`;
};
const studySlots = () => {
  const slots = DQ.researchSlots(), A = R().active;
  /* the desk under the picked study (owner, 21 Dec 2026, polish sweep): one card a slot, a study's picture and its time left */
  return `<div class="lr-sum study-slots" id="active-research"><span class="lr-label">Study slots: ${A.length} of ${slots} in use</span><div class="study-slot-row">${Array.from({ length: slots }, (_, i) => { const a = A[i], t = a && D.TECH[a.id];
    return t ? `<button type="button" class="study-slot" data-do="researchpick" data-a="${t.id}" style="--c:${BR[t.br][1]}"><span class="study-slot-pic">${studyArt(t)}</span><b>${esc(t.name)}</b><span class="bar"><i data-b="rbar:${t.id}"></i></span><small class="mono" data-b="rleft:${t.id}"></small></button>` : `<span class="study-slot empty"><span class="study-slot-pic">${DQ.artImage('skill', 'research', 64)}</span><b>Free slot</b><small>Pick a study and press Start, or leave Field notes running</small></span>`; }).join('')}</div></div>`;
};
const studyPage = () => {
  const picked = D.TECH[UI.tab.researchChoice];
  const TIERS = D.STUDY_SHELVES.map(x => x.n), tier = picked ? picked.tier : TIERS.includes(UI.tab.researchTier) ? UI.tab.researchTier : (TIERS.find(n => tierOpen(n) && tierStudies(n).some(x => x.st === 'open' && DQ.techCanAfford(x.t))) || 1);
  const list = tierStudies(tier), pick = (picked && picked.tier === tier ? list.find(x => x.t === picked) : null) || list.find(x => x.st === 'active') || list.find(x => x.st === 'open' && DQ.techCanAfford(x.t)) || list.find(x => x.st === 'open') || list[0];
  UI.tab.researchTier = tier; UI.tab.researchChoice = pick ? pick.t.id : null;
  const tierBtn = n => { const ts = D.TECHS.filter(t => t.tier === n && !t.repeatable), done = ts.filter(t => DQ.techDone(t.id)).length, open = tierOpen(n), on = n === tier, here = R().active.some(a => D.TECH[a.id]?.tier === n);
    return `<button type="button" style='grid-template-areas:"art name name" "art level count" "art progress progress"!important;grid-template-columns:40px minmax(0,1fr) auto!important' class="lr-cat ${on ? 'on' : ''} ${open ? '' : 'locked'}" role="tab" aria-selected="${on}" data-do="researchtier" data-a="${n}"${open ? '' : ` data-tip="text:Opens at Scholarship ${SHELF(n).lvl}"`}><span class="tier-emblem" aria-hidden="true">${SHELF(n).art ? SHELF(n).art(40) : `${DQ.artImage('skill','research',40)}<b>${SHELF(n).mark}</b>`}</span><span class="lr-c-name">${esc(SHELF(n).name)}${here ? '<i class="lr-dot" aria-label="Studying here"></i>' : ''}</span><small class="mono">${open ? '' : ico('lock')}Lv ${SHELF(n).lvl}</small>${open ? `<small class="lr-c-count" data-tip="text:${done} of ${ts.length} ${n > 4 ? 'written' : 'studied'}">${done}/${ts.length}</small>` : ''}</button>`; };
  const nav = `<nav class="lr-cats panel" role="tablist" aria-label="Studies by kind"><div class="phead"><h2>Shelves</h2></div>${TIERS.map(tierBtn).join('')}<span class="lr-push" aria-hidden="true"></span>${UI.studyLeads ? UI.studyLeads() : ''}</nav>`;
  const cards = `<section class="panel activity-choices"><div class="phead"><h2>${tier > 4 ? 'Books' : 'Studies'}</h2></div><div class="illustrated-choices study-list">${list.map(x => studyCard(x.t, x.st, pick && x.t === pick.t)).join('') || UI.emptyState('scroll', 'Not a page turned.', 'No studies in this tier.')}</div></section>`;
  return `<div class="activity-workspace task-panel lr-flow lr-recipes lr-study">${nav}<div class="study-desk">${pick ? studyDetail(pick.t) : ''}${studySlots()}</div>${cards}</div><section data-reference="true" class="panel reference-panel" id="research-progress"><h3>Skill progress</h3>${UI.skillHero('research')}</section>`;
};
UI.B.rbar = (e, id) => { const a = R().active.find(x => x.id === id), t = D.TECH[id]; if (a) { const w = (100 - a.left / (t.mins * MIN) * 100).toFixed(1) + '%'; if (e.style.width !== w) e.style.width = w; } };
UI.B.rleft = (e, id) => { const a = R().active.find(x => x.id === id); UI.set(e, a ? `${DQ.fmtTime(Math.max(0, a.left))} left` : ''); };
const researchPage = (potions = false) => {
  const unlocked = D.POTION_RECIPES.filter(DQ.canBrew);
  const selectedPotion = unlocked.find(r => r.id === UI.tab.potionChoice) || unlocked[0];
  const brewery = `<section class="panel brewery"><div class="phead"><h2>${ico('bottle')} Brewery</h2><small>${unlocked.length ? 'Brew potions, then drink them from your backpack' : 'Research Herbalism to open it'}</small></div>${unlocked.length ? `<label class="page-picker" for="potion-choice">Potion${UI.choiceButtons(`<select id="potion-choice" data-in="potion-choice">${unlocked.map(r=>`<option value="${r.id}" ${r === selectedPotion ? 'selected' : ''}>${esc(D.ITEMS[r.id].name)}</option>`).join('')}</select>`)}</label><div class="srows">${[selectedPotion].map(r => { const it = D.ITEMS[r.id], ok = S().coins >= r.coins && Object.entries(r.in).every(([k, n]) => DQ.have(k) >= n); return `<div class="srow ${ok ? '' : 'cant'}">${UI.itm(r.id, DQ.have(r.id))}<div class="sr-t"><b>${esc(it.name)}</b><small>${esc(DQ.brewPreview?.(r.id,1) || it.drink.text)}${r.yield ? `. Makes ${r.yield} bottles per batch` : ''}</small><span class="rws">${costChips(Object.assign({ coins: r.coins }, r.in))}</span></div><span class="btnrow"><button class="btn sm ${ok ? 'primary' : ''}" data-do="brew" data-a="${r.id}" ${ok ? '' : 'disabled'}>Brew</button>${DQ.have(r.id) ? `<button class="btn sm" data-do="drink" data-a="${r.id}">Drink (${DQ.have(r.id)})</button>` : ''}</span></div>`; }).join('')}</div>` : '<p class="dim" style="margin:0">Nothing to brew yet.</p>'}</section>`;
  if (potions) return brewery;
  return studyPage();
};
UI.V.research = () => researchPage();
UI.V.brewery = () => researchPage(true);
Object.assign(UI.DO, { notesstop: () => { DQ.stopNotes(); UI.render(false); }, rstart: a => { if (DQ.startResearch(a)) { UI.tab.researchChoice = a; UI.render(false); } },
  researchpick: a => { if (!D.TECH[a]) return; UI.tab.researchChoice = a; DQ.sfx && DQ.sfx('tab'); UI.render(false); },
  researchtier: a => { UI.tab.researchTier = +a; UI.tab.researchChoice = null; UI.render(false); }, brew: a => { if (DQ.brew(a)) UI.render(false); }, drink: a => { DQ.drink(a); UI.renderHud(); UI.render(false); } });
DQ.on('research', () => { if (['research', 'brewery'].includes(UI.view)) UI.refresh && UI.refresh(); });

/* locked until the Research hall opens, with a preview */
const rpage = UI.V.research;
UI.V.research = () => !DQ.scholarOpen() ? UI.lockedPage('research') : rpage();
const prevR = UI.render; UI.render = fresh => { prevR(fresh); if (UI.view === 'research' && DQ.scholarOpen()) { S().seenTabs = S().seenTabs || {}; S().seenTabs.research = 1; } };

/* Up next suggests a project when a slot is free */
const goals = DQ.goals;
DQ.goals = (...a) => {
  const g = goals(...a); if (!DQ.scholarOpen() || !DQ.studySlotsFree()) return g;
  const ready = D.TECHS.filter(t => !DQ.techReason(t) && DQ.techCanAfford(t)); if (!ready.length) return g;
  return [{ id: 'research', cat: 'Research', icon: 'rune', col: '#b08aff', title: 'Start a research project', sub: `${ready.length} project${ready.length > 1 ? 's' : ''} ready, such as ${ready[0].name}`, pct: 1, ready: true, go: 'research' }].concat(g);
};

/* potions in the item panel, the quick bar and tooltips */
const tipB = DQ.tips.item;
DQ.tips.item = id => { const h = tipB(id), it = D.ITEMS[id]; return h && it && it.drink ? h.replace('<div class="dim">Worth', `<div class="ok">${esc(DQ.brewedEffect?.(id)?.text || it.drink.text)}</div><div class="dim">Worth`) : h; };
const detail0 = UI.detail;
UI.detail = (id, from) => { const h = detail0(id, from), it = id && D.ITEMS[id]; return it && it.drink && DQ.have(id) ? h.replace('<div class="btnrow wrap">', `<div class="btnrow wrap"><button class="btn primary" data-do="drink" data-a="${id}">${it.drink.verb || 'Drink'} ${esc(it.name.toLowerCase())}</button>`) : h; };
const sel0 = UI.selbarHtml;
UI.selbarHtml = (id, from) => { const h = sel0(id, from), it = id && D.ITEMS[id]; return it && it.drink && DQ.have(id) ? h.replace('<span class="sb-b">', `<span class="sb-b"><button class="btn sm primary" data-do="drink" data-a="${id}">${it.drink.verb || 'Drink'} ${esc(it.name.toLowerCase())}</button>`).replace(/<span class="sb-l">[\s\S]*?<\/span><\/span>/, `<span class="sb-l"><span class="ok">${esc(DQ.brewedEffect?.(id)?.text || it.drink.text)}</span></span></span>`) : h; };
})();
