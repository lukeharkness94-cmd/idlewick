/* Boss ladder check: node scripts/sim-bosses.cjs
   For each region boss, builds a hero standing exactly at the boss's combat requirement (even melee levels), wearing
   the region's melee armour with a sword of the region's metal (WEAPON=hammer or dagger for another kind), carrying 15 of the best food they could cook, then runs
   the game's own fight forecast. A second row adds 3 levels. Spikes show up as a sudden drop in the win rate.
   Evidence for balancing only; it changes nothing. */
/* The whole shipped game, every script in index.html (25 Dec 2026). The simulator used to load a hand-picked list of files
   that left out js/creature_roster.js, so its towers held the wrong creatures and its Zephyrion was the one from before
   the late gates came down (1,346 health and hits of 46, where the game's has 1,235 and 44). */
const { compilePage, loadPage } = require('../tests/page-harness.cjs');
/* ATH=30: the hero has Athleticism and all three of its stats (Speed, Dodge, Recovery) at that level (js/athletics.js);
   without it they are at 1, where none of them does anything */
const ATH = +process.env.ATH || 0;
const compiled = compilePage();
/* CHAMP_TUNE='{"champ_kettle":{...}}' tries other numbers for the champions (js/champions_data.js reads it as it loads) */
if (process.env.CHAMP_TUNE) compiled.splice(compiled.findIndex(([f]) => f === 'js/champions_data.js'), 0, ['tune', new (require('node:vm').Script)(`DQ.data.CHAMPION_TUNE = ${JSON.stringify(JSON.parse(process.env.CHAMP_TUNE))}`)]);
const { ctx, loadErrors } = loadPage(compiled, process.env.NO_PERKS ? 'js/skill_perks.js' : undefined);
if (loadErrors.length) { console.error('sim-bosses: ' + loadErrors.join('; ')); process.exit(1); }
const q = ctx.DQ, D = q.data; q.notify = q.pulse = q.floatAt = q.flash = q.burstAt = q.burstEl = q.toast = q.go = q.splat = q.save = () => {};
D.rescaleFoes();
/* AUTO=1: the board's Auto picks abilities (and a spell, with runes) for each boss; otherwise the loadouts below stand */
/* HAND=1 runs each boss three ways (mode: plain, auto, hand); see the end of this file */
let mode = null, leanFood = null;
{ const ns = q.newState; q.newState = (...a) => { const s = ns(...a); delete s.inv.bread; /* a new hero starts with five loaves: the food column is the only food (25 Dec 2026) */ s.settings.boardAuto = mode ? mode === 'auto' : !!process.env.AUTO;
  if (ATH) { s.xp.athletics = D.XPF[ATH]; s.ath = { xp: { speed: D.XPF[ATH], dodge: D.XPF[ATH], recovery: D.XPF[ATH] }, best: {} }; } /* GUARD=ground or dig, WIND=swing or twice: how the hero stands and comes back, where the level allows it (js/stances.js) */
  if (process.env.GUARD) s.settings.guard = process.env.GUARD; if (process.env.WIND) s.settings.wind = process.env.WIND; if (process.env.PACE) s.settings.fightPace = process.env.PACE; return s; }; }
if (process.env.MELEE_K) D.STYLE_TUNE.meleeLevel = +process.env.MELEE_K;
/* REPS=12: forecasts per row (24 fights each; 4 = 96 fights, the default) for a steadier figure while tuning */
const REPS = +process.env.REPS || 4;
/* The plain hero holds a sword (13 Dec 2026), the starter kit's weapon, of the metal of the region's first weapon. Every
   kind of one tier has the same stats, so the gear loop above keeps the first on the region's list, a warhammer, which
   already had Grubnash's and Barnacle's weakness. WEAPON=hammer (or dagger) holds that kind instead. */
const plainWeapon = S => { const w = S.equip.weapon && S.equip.weapon.replace(/_[a-z]+$/, '_' + (process.env.WEAPON || 'sword')); if (!w || !D.ITEMS[w] || w === S.equip.weapon) return; const was = S.equip.weapon; S.inv[w] = 1; if (q.canEquip(w).ok) { q.equipItem(w); delete S.inv[was]; } else delete S.inv[w]; };
const cookLvl = id => { const r = Object.values(D.RECIPES).find(r => r.out && r.out[id]); return r ? r.lvl : 1; };
/* RESTORED=1: every building restored in the towns up to the boss's own (the damage and food bonuses, in map order);
   RESTORED=posts: with carved gateposts beside every one of them (js/joinery_data.js, 24 Dec 2026) */
const TOWN_FX = { 1: [[.02, .05], [.02, .08], [.03, .08], [.04, .08], [.07, .11], [.08, .16], [.08, .16], [.09, .19]], posts: [[.03, .07], [.03, .11], [.045, .11], [.06, .11], [.10, .15], [.115, .22], [.115, .22], [.13, .26]] }[process.env.RESTORED];
let townFx = null; if (TOWN_FX) { const fx0 = q.fx; q.fx = () => { const f = fx0(); return townFx ? { ...f, dr: (f.dr || 0) + townFx[0], heal: (f.heal || 0) + townFx[1] } : f; }; }
const run = (boss, extra, useCounter) => {
  if (TOWN_FX) townFx = TOWN_FX[Math.max(0, D.TOWNS.findIndex(t => t.id === boss.town))];
  q.S = q.newState(); const S = q.S; S.settings.combatTactic = process.env.TACTICS || 'automatic'; S.settings.notify = false; q.fxDirty();
  const req = (boss.tower ? D.TOWERS[boss.tower.town].rec : (boss.boss || boss.mini).req) + extra; let L = 1;
  /* a new hero starts with Health 10, so only Health has that floor: Grubnash's gate (combat 8) is Melee and Defence 7 */
  const setL = n => ['attack', 'strength', 'defence', 'hitpoints'].forEach(k => { S.xp[k] = D.XPF[k === 'hitpoints' ? Math.max(10, n) : n] || 0; });
  while (L < 99) { setL(L); if (q.combatLvl() >= req) break; L++; }
  if (q.lvl('hitpoints') < 10) S.xp.hitpoints = D.XPF[10];
  if (process.env.MAGIC) { S.unlocked.magic = true; S.xp.magic = D.XPF[process.env.MAGIC === 'gate' ? Math.min(99, boss.boss ? boss.boss.req : boss.mini.req) : +process.env.MAGIC]; if (process.env.SHAPE) { /* a sword and a spell kept ready, cast one of the four ways (js/spell_shapes.js); SHAPE=plain for the book's */ S.inv.rune = 99999; S.spellOn = true; S.spell = D.SPELLS.filter(x => q.lvl('magic') >= x.lvl).pop().id; if (process.env.SHAPE !== 'plain') { if (q.lvl('magic') < D.SPELL_SHAPE[process.env.SHAPE].lvl) D.SPELL_SHAPE[process.env.SHAPE].lvl = 1; S.spellShape = process.env.SHAPE; } } }
  if (boss.tower) S.towers = { [boss.tower.town]: boss.tower.floor - 1 };
  if (boss.champ) S.beast.kills[boss.base || boss.champ.base || boss.champ] = D.CHAMPION_RULE.after; /* a champion can only be fought once its kind has been beaten that often */
  S.town = boss.town; D.TOWNS.slice(0, D.TOWN[boss.town].idx + 1).forEach(t => { S.towns[t.id] = { visited: true, boss: t.id !== boss.town }; });
  const gear = (D.TOWN_GEAR[boss.town] || []).concat(D.TOWN_GEAR[D.TOWNS[Math.max(0, D.TOWN[boss.town].idx - 1)].id] || []);
  const slots = {};
  for (const id of gear) { const it = D.ITEMS[id]; if (!it || new RegExp(process.env.SKIP || "bow_|staff_|_dagger").test(id)) continue; S.inv[id] = (S.inv[id] || 0) + 1; if (!q.canEquip(id).ok) { delete S.inv[id]; continue; } const sc = (it.atk || 0) + (it.str || 0) + (it.def || 0); if (!slots[it.slot] || sc > slots[it.slot][1]) slots[it.slot] = [id, sc]; }
  Object.values(slots).forEach(([id]) => q.equipItem(id));
  plainWeapon(S);
  /* ATTUNE=1: the element this boss is weak to on the plain hero's sword (js/attune.js), or ATTUNE=fire for one element on every boss */
  if (process.env.ATTUNE && S.equip.weapon) { const e = D.ELEMENT[process.env.ATTUNE] ? process.env.ATTUNE : (boss.id === 'hollowking' ? D.HOLLOW_PHASES.flatMap(p => p.weak) : (D.WEAK[boss.id] || { weak: [] }).weak).find(w => D.ELEMENT[w]); if (e) S.attune = { [S.equip.weapon]: [e] }; }
  /* HELM=wardens_greathelm: the same hero in that helm, where its level allows it (22 Dec 2026); HELM_FLAT=6 holds its
     Defence at that figure, as it was before it grew with the hero's Defence (js/ledger_rewards.js) */
  if (process.env.HELM && D.ITEMS[process.env.HELM]) { const h = process.env.HELM; if (process.env.HELM_FLAT) Object.defineProperty(D.ITEMS[h], 'b', { value: { def: +process.env.HELM_FLAT }, configurable: true, writable: true, enumerable: true }); S.inv[h] = 1; if (q.canEquip(h).ok) q.equipItem(h); else delete S.inv[h]; }
  const food = D.FISH_IDS.filter(id => D.ITEMS[id] && cookLvl(id) <= L).sort((a, b) => D.ITEMS[b].heal - D.ITEMS[a].heal)[0] || 'shrimp';
  S.inv[food] = leanFood != null ? leanFood : process.env.FOOD != null ? +process.env.FOOD : 15; const how = useCounter ? counter(boss) : 'melee'; if (process.env.NOABIL) S.abilities = []; S.abilities = (S.abilities || []).filter(a => D.AB[a] && q.abilUnlocked(D.AB[a])).slice(0, q.abilSlots()); if (!process.env.NOABIL) { q.fxDirty(); q.fillAbilities(); } S.hp = q.maxHp(); q.fxDirty();
  if (mode === 'hand') handBoard(boss);
  if (process.env.ABIL) S.abilities = process.env.ABIL.split(',').filter(x => D.AB[x] && q.abilUnlocked(D.AB[x])).slice(0, q.abilSlots()); /* ABIL=power,brace,execute: exactly these abilities */
  const fs4 = Array.from({ length: REPS }, () => q.forecast(boss.id)), f = fs4[0] && { trials: 24 * REPS, wins: fs4.reduce((n, x) => n + x.wins, 0), ms: fs4.reduce((n, x) => n + x.ms, 0), eaten: fs4.reduce((n, x) => n + x.eaten, 0) };
  if (f) { f.winRate = f.wins / f.trials; f.avgMs = f.wins ? f.ms / f.wins : null; f.foodPerKill = f.wins ? f.eaten / f.wins : null; }
  if (process.env.DEBUG === boss.id && !extra) console.log('run():', JSON.stringify(q.S.equip), q.S.abilities, Object.keys(q.S.inv).filter(k=>q.S.inv[k]), q.maxHp(), q.lvl('attack'), q.lvl('defence'));
  if (process.env.ADVICE === boss.id && !extra) { q.S.hp = Math.ceil(q.maxHp() * .6); console.log(JSON.stringify(q.prepAdvice(boss.id, f).map(x => x.title + ' — ' + x.text), null, 1)); q.S.hp = q.maxHp(); }
  return { how, combat: q.combatLvl(), L, hp: q.maxHp(), food, heal: D.ITEMS[food].heal, win: f ? Math.round(f.wins / f.trials * 100) : null, fpk: f && f.foodPerKill != null ? f.foodPerKill.toFixed(1) : '-', t: f && f.avgMs ? Math.round(f.avgMs / 1000) + 's' : '-', gear: Object.values(slots).map(x => x[0]).join(' ') };
};
/* Counter loadout: what the boss's field guide recommends. Elemental weakness -> staff and that spell; pierce -> bow and
   arrows; a melee type -> the matching weapon; Hollow King (changes form) -> magic. The counter skill is set so combat
   level stays at the requirement (1.33x the melee level, as the combat formula weighs it), and fitting abilities are slotted. */
const counter = boss => {
  const S = q.S, w = D.WEAK[boss.id] || { weak: [] }, tier = D.TOWN[boss.town].idx;
  const el = w.weak.find(t => Object.values(D.SPELL_EL).includes(t)) || (boss.id === 'hollowking' ? 'aether' : null);
  const L = q.lvl('attack'), C = Math.min(99, Math.round(L * (+process.env.CSCALE || 1))); /* one scale for every style now: CSCALE is no longer needed */
  const region = new Set([...(D.TOWN_GEAR[boss.town] || []), ...(D.TOWN_GEAR[D.TOWNS[Math.max(0, tier - 1)].id] || []), ...['arrow_bronze', 'arrow_iron', 'arrow_steel', 'arrow_mithril', 'arrow_adamant', 'arrow_rune', 'arrow_astral'].slice(0, tier + 1)]);
  const pick = re => Object.keys(D.ITEMS).filter(id => re.test(id) && region.has(id)).map(id => { S.inv[id] = 1; const ok = q.canEquip(id).ok; delete S.inv[id]; return ok ? id : null; }).filter(Boolean).pop();
  if (el && !w.weak.includes('pierce') || boss.id === 'hollowking') {
    S.unlocked.magic = true; S.xp.magic = D.XPF[C]; q.fxDirty();
    const sp = D.SPELLS.filter(x => D.SPELL_EL[x.id] === el && q.lvl('magic') >= x.lvl).pop() || D.SPELLS.filter(x => q.lvl('magic') >= x.lvl).pop();
    const staff = pick(/^staff_/); S.inv[staff] = 1; q.equipItem(staff); S.spell = sp.id; S.inv.rune = 5000; S.abilities = ['brace', 'focus', 'ward'];
    return `magic, ${staff}, ${sp.name}`;
  }
  if (w.weak.includes('pierce')) {
    S.unlocked.ranged = true; S.xp.ranged = D.XPF[C]; q.fxDirty();
    const bow = pick(/^bow_/), arrow = pick(/^arrow_/); S.inv[bow] = 1; q.equipItem(bow); S.inv[arrow] = 3000; q.equipItem(arrow); S.abilities = ['brace', 'pin', 'aimed', 'kite'];
    return `ranged, ${bow}, ${arrow}`;
  }
  const want = w.weak.includes('crush') ? /_hammer$/ : w.weak.includes('stab') ? /_dagger$/ : /_sword$/, wpn = pick(new RegExp('^(bronze|iron|steel|mithril|adamant|rune)' + want.source));
  if (wpn) { S.inv[wpn] = 1; q.equipItem(wpn); } S.abilities = ['power', 'bash', 'brace'];
  return `melee, ${wpn || S.equip.weapon}`;
};
if (process.env.BOSS) Object.assign(D.MON.grubnash, JSON.parse(process.env.BOSS));
/* EDGE='{"oldtusk":{"hp":2,"hit":1.4}}' tries a boss edge (D.BOSS_EDGE, js/data3.js) in place of the shipped one: it
   scales the boss's health and hits from its unedged numbers, as data3.js does */
if (process.env.EDGE) for (const [id, e] of Object.entries(JSON.parse(process.env.EDGE))) { const m = D.MON[id]; if (!m.unedged) m.unedged = { hp: m.hp, max: m.max }; m.edged = true; m.hp = Math.round(m.unedged.hp * (e.hp || 1)); m.max = Math.max(1, Math.round(m.unedged.max * (e.hit || 1))); D.BOSS_EDGE[id] = e; }
/* BOSSES='{"oldtusk":{"max":8}}' overrides any boss's stats for tuning experiments */
if (process.env.BOSSES) for (const [id, o] of Object.entries(JSON.parse(process.env.BOSSES))) { if (o.mult) { D.MON[id].boss.special.mult = o.mult; delete o.mult; } if (o.every) { D.MON[id].boss.special.every = o.every; delete o.every; } Object.assign(D.MON[id], o); }
/* WEAK=1.15, FOCUS=1.3 and RESIST=.8: try another weak-spot bonus or resistance against bosses and tower floors
   (D.TYPE_RULES.boss, js/data3.js) */
if (process.env.RESIST) D.TYPE_RULES.boss.resist = +process.env.RESIST; if (process.env.WEAK) D.TYPE_RULES.boss.weak = +process.env.WEAK; if (process.env.FOCUS) D.TYPE_RULES.boss.focus = +process.env.FOCUS;
/* COMPARE=1: is preparation a real choice? For each boss, four builds at the requirement (96 forecast fights each):
   general  - region melee gear, the melee abilities you would have, 15 food
   counter  - the field guide's recommendation (see counter())
   alt      - general, plus what a melee player can prepare without a new style: Potion of Might and Haste, +3 enchantments
              on weapon and body armour, a defensive unique (Warden’s greathelm once The Silent Bells is possible), the
              Gobbo companion's heckle, and 25 food
   over     - general at +5 levels in every melee skill
   Preparation cost is estimated from the game's own numbers: XP to train, shop prices, gems, food. */
const xpRate = (boss, setup, sk) => { q.S = q.newState(); const S = q.S; S.settings.combatTactic = process.env.TACTICS || 'automatic'; S.settings.notify = false; setup(S); q.fxDirty(); const reg = D.MONLIST.filter(m => m.town === boss.town && !m.boss).sort((a, b) => b.cl - a.cl)[0]; S.town = boss.town; D.TOWNS.slice(0, D.TOWN[boss.town].idx + 1).forEach(t => { S.towns[t.id] = { visited: true, boss: t.id !== boss.town }; }); S.inv.shark = 500; S.hp = q.maxHp(); const x0 = S.xp[sk]; if (!q.startAct('fight', reg.id, { quiet: true })) return 0; q.simulate(20 * 60000); return (S.xp[sk] - x0) * 3; };
const compare = boss => {
  const rows = [], base = run(boss, 0, false);
  const L = q.lvl('attack');
  const lv0 = base.L, general = (S2, extraLv = 0) => { for (const k of ['attack', 'strength', 'defence', 'hitpoints']) S2.xp[k] = D.XPF[Math.min(99, (k === 'hitpoints' ? Math.max(10, lv0) : lv0) + extraLv)] || 0; };
  const res = (label, setupFn, costText) => {
    q.S = q.newState(); const S = q.S; S.settings.combatTactic = process.env.TACTICS || 'automatic'; S.settings.notify = false; q.fxDirty(); setupFn(S);
    S.hp = q.maxHp(); q.fxDirty(); if (process.env.DEBUG === boss.id && label === 'general') console.log('general:', JSON.stringify(S.equip), S.abilities, Object.keys(S.inv).filter(k=>S.inv[k]), q.maxHp(), q.lvl('attack'), q.lvl('defence')); const fs4 = Array.from({ length: REPS }, () => q.forecast(boss.id)); const w = fs4.reduce((n, x) => n + (x ? x.wins : 0), 0), e = fs4.reduce((n, x) => n + (x ? x.eaten : 0), 0);
    rows.push(`    ${label.padEnd(9)} win ${String(Math.round(w / (24 * REPS) * 100)).padStart(3)}%  food/win ${w ? (e / w).toFixed(1) : '-'}  | ${costText}`);
  };
  const town = S => { S.town = boss.town; D.TOWNS.slice(0, D.TOWN[boss.town].idx + 1).forEach(t => { S.towns[t.id] = { visited: true, boss: t.id !== boss.town }; }); };
  const gearUp = (S, extraIds = []) => {
    const gear = (D.TOWN_GEAR[boss.town] || []).concat(D.TOWN_GEAR[D.TOWNS[Math.max(0, D.TOWN[boss.town].idx - 1)].id] || []), slots = {};
    for (const id of gear) { const it = D.ITEMS[id]; if (!it || /bow_|staff_|_dagger/.test(id)) continue; S.inv[id] = 1; if (!q.canEquip(id).ok) { delete S.inv[id]; continue; } const sc = (it.b.atk || 0) + (it.b.str || 0) + (it.b.def || 0); if (!slots[it.slot] || sc > slots[it.slot][1]) slots[it.slot] = [id, sc]; }
    Object.values(slots).forEach(([id]) => q.equipItem(id)); plainWeapon(S); for (const id of extraIds) { S.inv[id] = 1; q.equipItem(id); }
    S.abilities = ['power', 'brace', 'bash', 'second'].filter(a => D.AB[a] && q.abilUnlocked(D.AB[a])).slice(0, q.abilSlots());
  };
  const foodFor = (S, n) => { const ck = id => { const r = Object.values(D.RECIPES).find(r => r.out && r.out[id]); return r ? r.lvl : 1; }; const f = D.FISH_IDS.filter(id => D.ITEMS[id] && ck(id) <= lv0).sort((a, b) => D.ITEMS[b].heal - D.ITEMS[a].heal)[0] || 'shrimp'; S.inv[f] = n; return f; };
  res('general', S => { general(S); town(S); gearUp(S); foodFor(S, 15); }, 'region gear and 15 food: no extra preparation');
  /* the counter (reuses the simulator's own counter loadout at the same level) */
  { const c = run(boss, 0, true); rows.push(`    ${'counter'.padEnd(9)} win ${String(c.win).padStart(3)}%  food/win ${c.fpk}  | ${c.how}; train the style to ${lv0} (${Math.round(D.XPF[lv0] / 1000)}k XP from scratch)`); }
  const helm = D.TOWN[boss.town].idx >= 2 ? ['wardens_greathelm'] : [];
  res('alt', S => { general(S); town(S); S.unlocked.enchanting = true; S.xp.enchanting = D.XPF[40]; gearUp(S, helm); foodFor(S, 25);
    for (const id of [S.equip.weapon, S.equip.body].filter(Boolean)) S.enchants[id] = 3;
    S.gameTime = S.gameTime || 0; S.buffs = [{ type: 'weak', mult: 1.15, until: S.gameTime + 20 * 60000, name: 'Might' }, { type: 'slow', mult: .85, until: S.gameTime + 20 * 60000, name: 'Haste' }];
    S.pets.owned.gobbo = { aff: 0, found: 1 }; S.pets.active = 'gobbo'; },
    `Might + Haste (${D.ITEMS.potion_might.val + D.ITEMS.potion_haste.val} coins of potions), +3 enchants (2 sapphires, 2 emeralds, 2 rubies), ${helm.length ? "Warden’s greathelm (The Silent Bells), " : ''}Gobbo, 25 food`);
  if (process.env.PARTS) {
    res('+potions', S => { general(S); town(S); gearUp(S); foodFor(S, 15); S.gameTime = S.gameTime || 0; S.buffs = [{ type: 'weak', mult: 1.15, until: S.gameTime + 20 * 60000, name: 'Might' }, { type: 'slow', mult: .85, until: S.gameTime + 20 * 60000, name: 'Haste' }]; }, 'Might + Haste only');
    /* Might alone (13 Dec 2026): the first Might potion now comes about four hours in (sunbloom at Farming 14) */
    res('+might', S => { general(S); town(S); gearUp(S); foodFor(S, 15); S.gameTime = S.gameTime || 0; S.buffs = [{ type: 'weak', mult: 1.15, until: S.gameTime + 20 * 60000, name: 'Might' }]; }, 'Might only');
    res('+enchant', S => { general(S); town(S); S.unlocked.enchanting = true; S.xp.enchanting = D.XPF[40]; gearUp(S); foodFor(S, 15); for (const id of [S.equip.weapon, S.equip.body].filter(Boolean)) S.enchants[id] = 3; }, '+3 enchants only');
    if (helm.length) res('+helm', S => { general(S); town(S); gearUp(S, helm); foodFor(S, 15); }, "Warden’s greathelm only");
    res('+food', S => { general(S); town(S); gearUp(S); foodFor(S, 25); }, '25 food only');
    res('+gobbo', S => { general(S); town(S); gearUp(S); foodFor(S, 15); S.pets.owned.gobbo = { aff: 0, found: 1 }; S.pets.active = 'gobbo'; }, 'Gobbo only');
    res('noabil', S => { general(S); town(S); gearUp(S); foodFor(S, 15); S.abilities = []; }, 'general without any abilities (the old "plain melee")');
  }
  res('over', S => { general(S, 5); town(S); gearUp(S); foodFor(S, 15); }, `+5 levels in 4 skills (${Math.round(4 * ((D.XPF[Math.min(99, lv0 + 5)] || 0) - (D.XPF[lv0] || 0)) / 1000)}k XP)`);
  return rows.join('\n');
};
/* PARITY=1: are the three styles on par at the same combat level? Each hero has the combat level of the region's
   boss requirement, made from its own style (the combat formula counts Ranged and Magic at 1.5x, so a mage at the same
   combat level has a higher Magic level than a fighter's Attack). Same armour, best weapon (and arrows or spell) of the
   region and the one before, 15 food, the style's own abilities, no weakness or resistance on the target. */
const parity = boss => {
  const out = [], town = boss.town, tier = D.TOWN[town].idx, req = boss.boss.req;
  const region = new Set([...(D.TOWN_GEAR[town] || []), ...(D.TOWN_GEAR[D.TOWNS[Math.max(0, tier - 1)].id] || []), ...['arrow_bronze', 'arrow_iron', 'arrow_steel', 'arrow_mithril', 'arrow_adamant', 'arrow_rune', 'arrow_astral'].slice(0, tier + 1)]);
  const savedWeak = D.WEAK[boss.id], savedMech = boss.id === 'hollowking' ? D.HOLLOW_PHASES : null;
  D.WEAK[boss.id] = { weak: [], resist: [] }; if (savedMech) D.HOLLOW_PHASES = D.HOLLOW_PHASES.map(() => ({ weak: [], resist: [] }));
  for (const style of ['melee', 'ranged', 'magic']) {
    q.S = q.newState(); const S = q.S; S.settings.combatTactic = process.env.TACTICS || 'automatic'; S.settings.notify = false; S.town = town; D.TOWNS.slice(0, tier + 1).forEach(t => { S.towns[t.id] = { visited: true, boss: t.id !== town }; });
    /* the levels that make exactly this combat level for this style */
    let L = 10; const set = n => { S.xp.defence = D.XPF[n]; S.xp.hitpoints = D.XPF[n]; if (style === 'melee') { S.xp.attack = D.XPF[n]; S.xp.strength = D.XPF[n]; } else { S.unlocked[style] = true; S.xp[style] = D.XPF[n]; } };
    while (L < 99) { set(L); q.fxDirty(); if (q.combatLvl() >= req) break; L++; }
    const pick = re => Object.keys(D.ITEMS).filter(id => re.test(id) && region.has(id)).map(id => { S.inv[id] = 1; const ok = q.canEquip(id).ok; delete S.inv[id]; return ok ? id : null; }).filter(Boolean);
    for (const slot of ['head', 'body', 'legs']) { const best = pick(new RegExp(`_${({ head: 'helm', body: 'body', legs: 'legs' })[slot]}$`)).filter(id => !/robe_/.test(id)).sort((a, b) => (D.ITEMS[b].b.def || 0) - (D.ITEMS[a].b.def || 0))[0]; if (best) { S.inv[best] = 1; q.equipItem(best); } }
    let wpn;
    if (style === 'melee') wpn = pick(/^(bronze|iron|steel|mithril|adamant|rune|astral)_(sword|hammer)$/).sort((a, b) => (D.ITEMS[b].b.atk + D.ITEMS[b].b.str) - (D.ITEMS[a].b.atk + D.ITEMS[a].b.str))[0];
    if (style === 'ranged') { wpn = pick(/^bow_/).pop(); const ar = pick(/^arrow_/).pop(); S.inv[ar] = 5000; q.equipItem(ar); }
    if (style === 'magic') { wpn = pick(/^staff_/).pop(); S.inv.rune = 99999; const sp = D.SPELLS.filter(x => q.lvl('magic') >= x.lvl).pop(); S.spell = sp.id; }
    S.inv[wpn] = 1; q.equipItem(wpn);
    /* nothing in the game is two-handed: an archer or mage can carry a shield too */
    if (!S.equip.shield && !process.env.NOSHIELD) { const sh = pick(/_shield$/).sort((a, b) => D.ITEMS[b].b.def - D.ITEMS[a].b.def)[0]; if (sh) { S.inv[sh] = 1; q.equipItem(sh); } }
    S.abilities = (style === 'melee' ? ['power', 'brace', 'bash', 'second'] : style === 'ranged' ? ['aimed', 'brace', 'pin', 'kite'] : ['brace', 'ward', 'focus', 'second']).filter(a => D.AB[a] && q.abilUnlocked(D.AB[a])).slice(0, q.abilSlots());
    const f = D.FISH_IDS.filter(id => { if (!D.ITEMS[id]) return false; /* the withy eel is only ever eaten as a pie */ const r = Object.values(D.RECIPES).find(r => r.out && r.out[id]); return !r || r.lvl <= L; }).sort((a, b) => D.ITEMS[b].heal - D.ITEMS[a].heal)[0]; S.inv[f] = 15; S.hp = q.maxHp(); q.fxDirty();
    const ps = q.pstats(), interval = q.combatInterval(), dps = ps.max / 2 * (q.weaponStyle() === 'magic' ? 1 : 1) / (interval / 1000);
    const fs4 = [0, 1, 2, 3].map(() => q.forecast(boss.id)), w = fs4.reduce((n, x) => n + x.wins, 0), ms = fs4.reduce((n, x) => n + x.ms, 0);
    out.push(`    ${style.padEnd(7)} combat ${q.combatLvl()} · ${wpn}${style === 'magic' ? ' + ' + S.spell : ''} · max hit ${ps.max} every ${(interval / 1000).toFixed(2)}s (≈${dps.toFixed(1)} dmg/s before accuracy) · win ${Math.round(w / 96 * 100)}% · ${w ? Math.round(ms / w / 1000) + 's per win' : '-'}`);
  }
  D.WEAK[boss.id] = savedWeak; if (savedMech) D.HOLLOW_PHASES = savedMech;
  return out.join('\n');
};
/* HAND=1 (13 Dec 2026, ability triggers): the board three ways at each boss's gate, with the same gear and food:
   plain  - the abilities as the game fills them, no Auto (the rows above)
   auto   - the board's Auto (its abilities and spell, the Balanced preset's triggers, no Opening Move)
   hand   - a hand-set board: Auto's abilities, each burst on the boss's special wind-up, each answer on its special,
            and an Opening Move: the better of the first burst the weapon has and a shield bash, the two a player
            would try (HAND_OPEN fixes one)
   Each at the gate's 15 food and lean (LEAN food, default 8), where Auto is not already at 90%+.
   Acceptance (owner, 13 Dec 2026): hand-set at least 10 points over Auto wherever Auto is under 90%. */
let handOpen = null;
function handBoard(boss) {
  const S = q.S, ab = q.boardAbilities(boss); if (ab.length) S.abilities = ab; S.settings.boardAuto = false; S.settings.abilTrig = {};
  for (const id of S.abilities) { const o = q.trigOptions(id); S.settings.abilTrig[id] = o.includes(process.env.HAND_TRIG) ? process.env.HAND_TRIG : o.includes('tell') ? 'tell' : o[0]; }
  const ops = q.openers().filter(q.openerFits), want = process.env.HAND_OPEN || handOpen;
  S.settings.openMove = want === 'none' ? null : ops.includes(want) ? want : ops.find(id => id !== 'bash' && id !== 'steady') || ops[0] || null;
}
if (process.env.HAND) {
  if (process.env.STAGGER) q.TRIG_T.stagger = +process.env.STAGGER; /* tuning: how much a burst on the wind-up takes off the special */
  const lean = process.env.LEAN != null ? +process.env.LEAN : 8, list = D.MONLIST.filter(m => m.boss && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)));
  console.log(`Board at each boss's gate, same gear and food (${24 * REPS} forecast fights a cell): win % plain / Auto / hand-set`);
  console.log('boss          req  food 15: plain  auto  hand  (+)   | food ' + String(lean).padEnd(2) + ': plain  auto  hand  (+)   | hand-set board');
  const cell = (b, food) => { leanFood = food; const r = {}; for (const md of ['plain', 'auto', 'hand']) { mode = md; r[md] = run(b, 0).win; }
    if (!process.env.HAND_OPEN) { handOpen = 'bash'; const w = run(b, 0).win; if (w > r.hand) { r.hand = w; r.open = 'bash'; } handOpen = null; } mode = null; leanFood = null; return r; };
  for (const b of list) {
    const g = cell(b, 15), l = cell(b, lean); mode = 'hand'; leanFood = 15; handOpen = g.open || null; run(b, 0); handOpen = null; mode = null; leanFood = null;
    const desc = q.S.abilities.map(id => `${D.AB[id].name} (${q.trigName(id)})`).join(', ') + (q.S.settings.openMove ? `; opens with ${D.AB[q.S.settings.openMove].name}` : '');
    const d = x => (x.hand - x.auto >= 0 ? '+' : '') + (x.hand - x.auto), ok = x => x.auto >= 90 ? 'auto 90+' : x.hand - x.auto >= 10 ? 'ok' : 'SHORT';
    console.log(`${b.id.padEnd(13)} ${String(b.boss.req).padEnd(4)}          ${String(g.plain).padStart(3)}   ${String(g.auto).padStart(3)}   ${String(g.hand).padStart(3)}  ${d(g).padStart(4)} ${ok(g).padEnd(8)}|          ${String(l.plain).padStart(3)}   ${String(l.auto).padStart(3)}   ${String(l.hand).padStart(3)}  ${d(l).padStart(4)} ${ok(l).padEnd(8)}| ${desc}`);
  }
  process.exit(0);
}
if (process.env.PARITY) {
  console.log('Style parity at each boss requirement, against the boss with its weaknesses and resistances removed (96 forecast fights):');
  for (const b of D.MONLIST.filter(m => m.boss && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)))) { console.log(`  ${b.id} (combat ${b.boss.req})`); console.log(parity(b)); }
  process.exit(0);
}
if (process.env.COMPARE) {
  console.log('Preparation choices at each boss requirement (96 forecast fights per row):');
  for (const b of D.MONLIST.filter(m => m.boss && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)))) { console.log(`  ${b.id} (combat ${b.boss.req})`); console.log(compare(b)); }
  process.exit(0);
}
if (process.env.COUNTER) {
  console.log('Counter loadouts (field-guide advice), at the requirement and +3 levels:');
  for (const b of D.MONLIST.filter(m => m.boss && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)))) { const a = run(b, 0, true), c = process.env.GATE_ONLY ? { win: '-' } : run(b, 3, true), p = process.env.GATE_ONLY ? { win: '-' } : run(b, 0, false); console.log(`  ${b.id.padEnd(12)} combat ${String(a.combat).padEnd(4)} ${a.how.padEnd(44)} win ${String(a.win).padStart(3)}%  food/kill ${String(a.fpk).padEnd(5)} +3: ${String(c.win).padStart(3)}%  | plain melee ${p.win}%  (hp ${b.hp}, max ${b.max})`); }
  process.exit(0);
}
console.log('boss          req  combat lv  hp  food (heal)          win%  food/kill  time   +3 levels');
/* mini-bosses (js/minibosses.js) sit on the same ladder, in level order with the bosses */
/* TOWERS=1: every tower floor at the tower's recommended combat level, and 10 levels under it */
if (process.env.TOWERS) { console.log('tower floor                      rec  win% at rec  food/kill  win% 10 under');
  for (const T of Object.values(D.TOWERS).filter(t => !process.env.ONLY || process.env.ONLY.split(',').includes(t.town))) for (const id of T.floors) { const b = D.MON[id], a = run(b, 0), u = run(b, -10); console.log(`${(T.town + ' ' + b.tower.floor + (b.tower.floor === T.floors.length ? ' boss' : '')).padEnd(32)} ${String(T.rec).padEnd(4)} ${String(a.win).padEnd(12)} ${String(a.fpk).padEnd(10)} ${u.win}`); }
  process.exit(0); }
/* CHAMPS=1: the champions (js/champions_data.js), each at its creature's level (where it is challenged from): the plain
   hero as above, 3 levels on, and the field guide's counter build (prepared) */
if (process.env.CHAMPS) { console.log('champion           req  lvl  hp/max     plain  +3    prepared  food/kill');
  for (const b of D.MONLIST.filter(m => m.champ && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)))) { const a = run(b, 0), c = run(b, 3), p = run(b, 0, true); console.log(`${b.id.padEnd(18)} ${String(b.mini.req).padEnd(4)} ${String(b.cl).padEnd(4)} ${(b.hp + '/' + b.max).padEnd(10)} ${String(a.win + '%').padEnd(6)} ${String(c.win + '%').padEnd(5)} ${String(p.win + '%').padEnd(9)} ${p.fpk}  (${p.how})`); }
  process.exit(0); }
for (const b of D.MONLIST.filter(m => (m.boss || m.mini) && !m.tower && !m.champ && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id))).sort((x, y) => x.cl - y.cl)) {
  const a = run(b, 0), c = process.env.GATE_ONLY ? { win: '-' } : run(b, 3); /* GATE_ONLY=1 skips the +3 levels column */
  console.log(`${(b.mini ? '·' + b.id : b.id).padEnd(13)} ${String((b.boss || b.mini).req).padEnd(4)} ${String(a.combat).padEnd(6)} ${String(a.L).padEnd(3)} ${String(a.hp).padEnd(3)} ${(a.food + ' (' + a.heal + ')').padEnd(20)} ${String(a.win).padEnd(5)} ${String(a.fpk).padEnd(10)} ${a.t.padEnd(6)} ${c.win}%  ${process.env.GEAR ? a.gear : ""}`);
}
