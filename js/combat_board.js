/* Idlewick: the fighter's board (owner, 4 Dec 2026). One place says how the hero fights: the weapon in hand, one spell
   cast beside it, the ability slots and the pace. **Auto** (on for a new hero) sets the abilities and the spell for
   each foe as the fight starts: an answer to a boss's special first, then the hardest-hitting abilities the weapon can
   use, and the known spell that does most against what the hero knows of the creature. Changing a slot or the spell by
   hand turns Auto off; the board button turns it back on. The pace chosen here is the pace fights start at.
   Evidence that Auto alone clears every boss: AUTO=1 node scripts/sim-bosses.cjs (docs/combat-balance.md). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, esc = Q.esc || (s => String(s)), ico = Q.ico;
Q.boardAuto = () => S().settings.boardAuto !== false;
Q.fightPace = () => D.PACE[S().settings.fightPace] ? S().settings.fightPace : (D.PACE[S().defPace] ? S().defPace : 'steady');
const GUARD = { melee: ['brace', 'bash', 'ward'], ranged: ['brace', 'ward', 'bash'], magic: ['ward', 'brace', 'bash'] };
const HIT = { melee: ['power', 'execute', 'cleave', 'bloodlust'], ranged: ['aimed', 'pin', 'volley', 'deadeye', 'kite'], magic: ['focus', 'overcharge', 'echo'] };
const LATE = ['fortress', 'unbreakable'];
/* the abilities Auto would slot against a creature, best first */
Q.boardAbilities = m => { const sty = Q.weaponStyle(), slots = Q.abilSlots ? Q.abilSlots() : 0;
  const usable = id => { const a = D.AB[id]; return a && Q.abilUnlocked(a) && (!a.style || a.style === sty) && (!a.needShield || S().equip.shield); };
  const special = !!(m && (m.boss || m.mini) && (m.boss || m.mini).special), g = GUARD[sty].filter(usable), h = HIT[sty].filter(usable), l = LATE.filter(usable);
  /* against a special, both answers a weapon allows come first (Brace halves it, a shield bash or ward stops it), then the hardest hitters */
  const order = special ? [...g.slice(0, 2), ...h, ...l, ...g.slice(2)] : [...h, ...l, ...g];
  return order.filter(Boolean).slice(0, slots); };
/* the spell Auto would cast: of the spells known and affordable, the one that does most against what is known of the foe */
Q.boardSpell = m => { if (!Q.skillUnlocked('magic')) return null; const known = D.SPELLS.filter(sp => Q.lvl('magic') >= sp.lvl && Q.have('rune') >= Q.spellCost(sp)); if (!known.length) return null;
  const wr = m && Q.weakKnown && Q.weakKnown(m) ? Q.weakOf(m, null) : { weak: [], resist: [] };
  const worth = sp => { const el = D.SPELL_EL[sp.id]; return Q.spellMax(sp) * (wr.weak.includes(el) ? Q.typeMult(m, 'weak') : wr.resist.includes(el) ? Q.typeMult(m, 'resist') : 1); };
  return known.slice().sort((a, b) => worth(b) - worth(a) || a.runes - b.runes)[0]; };
Q.autoBoard = m => { if (!Q.boardAuto() || !m) return false; const st = S();
  const ab = Q.boardAbilities(m); if (ab.length) st.abilities = ab;
  const sp = Q.boardSpell(m); if (sp) { st.spell = sp.id; st.spellOn = true; }
  return true; };
/* a fight starts at the board's pace, with the board Auto set for this foe */
{ const start0 = Q.startAct; Q.startAct = (kind, id, o = {}) => { if (kind === 'fight') { const m = D.MON[id]; if (m) Q.autoBoard(m); if (!o.pace) o = Object.assign({}, o, { pace: Q.fightPace() }); } return start0(kind, id, o); }; }
/* a choice made by hand keeps the board as the player set it */
const manual = () => { if (!Q.boardAuto()) return; S().settings.boardAuto = false; if (!Q.sim.on) Q.toast && Q.toast('Auto is off: your board stays as you set it. Turn it back on from the board button.'); };
UI.DO = UI.DO || {};
for (const k of ['abil', 'abilswap', 'spell', 'spelltoggle', 'artspell']) { const f0 = UI.DO[k]; if (f0) UI.DO[k] = (...a) => { manual(); return f0(...a); }; }

/* ---------- the board button and its sheet ---------- */
/* the presets are starting trigger sets (js/ability_triggers.js) */
const TACTICS = () => [['automatic', 'Balanced', 'Attack abilities on their usual rhythm.'], ['finish', 'Finish strong', 'Attack abilities wait until the foe is below half.'], ['guarded', 'Guarded', 'Attack abilities land on the foe’s special. Retreats under half health once the food runs out.']];
UI.tacticsButton = () => { const auto = Q.boardAuto(), p = D.PACE[Q.fightPace()].name, lab = `${auto ? 'Auto' : 'Custom'}, ${p}`;
  return `<button class="btn sm cb-open" data-do="board" aria-label="Your board: ${lab}" data-tip="text:Your board: ${auto ? 'Auto picks abilities and a spell for each foe' : 'you set abilities and spell yourself'}, ${p} pace">${ico('shield')}<span class="muse-tactic-label">${lab}</span></button>`; };
const floorPct = k => Math.round(Q.RETREAT_FLOORS[k] * 100);
const PACE_TEXT = { careful: 'Slower blows, less damage taken.', steady: 'The normal pace.', push: 'Faster blows, more damage taken.' };
const sheet = inline => { const auto = Q.boardAuto(), pace = Q.fightPace(), W = D.ITEMS[S().equip.weapon], sp = Q.castSpell && Q.spellOn() ? Q.spellKnown() : null, ab = (S().abilities || []).map(id => D.AB[id]).filter(Boolean);
  const now = `<div class="cb-now"><span>${W ? Q.itemIco(W) : ico('attack')}<b>${esc(W ? W.name : 'Bare hands')}</b></span><span>${ico('magic')}<b>${sp ? esc(sp.name) : 'No spell'}</b></span>${ab.map(a => `<span>${ico(a.ic)}<b>${esc(a.name)}</b></span>`).join('') || '<span><b>No abilities yet</b></span>'}</div>`;
  return `<div class="cb-sheet">${inline ? '' : now}
    <button class="tog cb-auto ${auto ? 'on' : ''}" data-do="boardauto" aria-pressed="${auto}"><span class="sw"></span>Auto</button>
    <p class="cb-note">${auto ? `Picks your abilities, their triggers${Q.lvl('defence') >= 70 ? ', your guard' : ''} and your spell for each foe.` : 'You pick abilities, triggers and spell. Empty slots still fill.'}</p>
    <h3>Pace</h3><div class="cb-row" role="group" aria-label="Pace">${Object.keys(D.PACE).map(k => `<button class="btn muse-choice ${pace === k ? 'on' : ''}" data-do="boardpace" data-a="${k}" aria-pressed="${pace === k}"><b>${D.PACE[k].name}</b><span>${PACE_TEXT[k]} Retreats at ${floorPct(k)}% health.</span></button>`).join('')}</div>
    ${UI.stanceRows ? UI.stanceRows() : ''}
    <h3>Abilities</h3><div class="cb-row" role="group" aria-label="How abilities are used">${TACTICS().map(([id, name, text]) => `<button class="btn muse-choice ${Q.combatTactic() === id ? 'on' : ''}" data-do="boardtactic" data-a="${id}" aria-pressed="${Q.combatTactic() === id}"><b>${name}</b><span>${text}</span></button>`).join('')}</div>
    ${UI.trigRows ? UI.trigRows() : ''}
    ${UI.windRows && UI.windRows() || `<p class="cb-note">${Q.lvl('hitpoints') >= D.SECOND_WIND.lvl ? 'Second wind: once a fight you get back to half health instead of retreating.' : `Second wind arrives at Health ${D.SECOND_WIND.lvl}.`}</p>`}</div>`; };
const open = () => Q.modal({ title: 'Your board', wide: true, body: sheet() });
UI.boardSheet = sheet;
const keep = fn => { const snap = JSON.stringify(S().settings); fn(); if (Q.save && Q.save() === false) S().settings = JSON.parse(snap); if (document.querySelector('.modal .cb-sheet')) open(); UI.render(false); };
UI.DO.board = UI.DO.tactics = open;
UI.DO.boardauto = () => keep(() => { S().settings.boardAuto = !Q.boardAuto(); if (Q.boardAuto() && Q.fight) Q.autoBoard(D.MON[Q.fight.id]); });
UI.DO.boardpace = k => { if (!D.PACE[k]) return; keep(() => { S().settings.fightPace = k; if (Q.act && Q.act.kind === 'fight') { Q.act.pace = k; if (S().act) S().act.pace = k; Q.act.dur = Q.actDur(Q.act); } }); };
UI.DO.boardtactic = id => { if (!TACTICS().some(t => t[0] === id)) return; keep(() => { S().settings.combatTactic = id; }); };

/* ---------- the spell slot: any weapon, one spell ---------- */
const secs = ms => (ms / 1000).toFixed(1).replace(/\.0$/, '');
UI.spellLabel = () => { const sp = Q.spellKnown && Q.skillUnlocked('magic') ? Q.spellKnown() : null; if (!sp) return null; const on = Q.spellOn(), dry = on && Q.have('rune') < Q.spellCost(sp);
  return { sp, on, dry, name: on ? sp.name : 'No spell', small: !on ? 'Spell' : dry ? 'Out of runes' : `${Q.spellCost(sp)} rune${Q.spellCost(sp) > 1 ? 's' : ''}, ${secs(Q.spellEvery(sp))}s`,
    tip: on ? `Spell: ${sp.name} hits up to ${Q.spellTop(sp)} every ${secs(Q.spellEvery(sp))} seconds for ${Q.spellRunesSay(sp)}, beside your weapon${dry ? '. You are out of runes, so the spell rests' : ''}. Click to choose another.` : 'No spell: your weapon fights alone and your runes are kept. Click to choose a spell.' }; };
const picker = () => { const cur = Q.spellOn() ? (Q.spellKnown() || {}).id : null, runes = Q.have('rune');
  const cards = D.SPELLS.map(sp => { const known = Q.lvl('magic') >= sp.lvl, el = D.DTYPES[D.SPELL_EL[sp.id]];
    return known ? `<button class="btn muse-choice cb-spell ${cur === sp.id ? 'on' : ''}" data-do="boardspell" data-a="${sp.id}" aria-pressed="${cur === sp.id}" style="--c:${el.col}"><b>${ico(el.ic)}${esc(sp.name)}</b><span>${esc(el.name)}, hits up to ${Q.spellTop(sp)}, ${Q.spellRunesSay(sp)}</span></button>`
      : `<button class="btn muse-choice cb-spell locked" disabled><b>???</b><span>${(g => g > 0 ? `Magic ${sp.lvl}, ${g} to go` : `Magic ${sp.lvl}`)(sp.lvl - Q.lvl('magic'))}</span></button>`; }).join('');
  return `<p class="cb-note">Your spell casts by itself every ${secs(Q.spellEvery(Q.spellKnown()))} seconds, beside any weapon. You have ${Q.fmt ? Q.fmt(runes) : runes} Arcane runes.</p><div class="cb-row cb-spells">${cards}<button class="btn muse-choice cb-spell ${cur ? '' : 'on'}" data-do="boardspell" data-a="none" aria-pressed="${!cur}"><b>No spell</b><span>Keep your runes.</span></button></div>${UI.spellShapes ? UI.spellShapes() : ''}`; };
UI.DO.spellpick = () => Q.modal({ title: 'Choose a spell', wide: true, body: picker() });
UI.DO.boardspell = id => { manual(); if (id === 'none') S().spellOn = false; else if (D.SPELLS.some(s => s.id === id && Q.lvl('magic') >= s.lvl)) { S().spell = id; S().spellOn = true; } Q.save && Q.save(); Q.closeModal(); UI.render(false); };
})();
