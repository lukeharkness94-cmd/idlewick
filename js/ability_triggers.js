/* Idlewick: ability triggers and the Opening Move (owner, 13 Dec 2026: "Each ability gets a trigger the player sets in
   setup ... plus one Opening Move slot ... every triggered ability shows a callout naming the plan").
   Each slotted ability has a trigger from a short list that fits it (TRIG, OPTIONS):
     bursts (Power Strike, Aimed Shot, Feint, Volley, Cleave, Overcharge) earn a charge on their rhythm (every Nth attack)
       and spend it on their trigger: at once (today's rhythm), first blow then the rhythm, once the foe is below half or
       a quarter, or as the foe winds up its special. Charges wait, at most T.hold at a time. A burst spent on the wind-up
       also knocks the special off its stride (T.stagger less damage and no freeze or hex after it), so it is the boss answer an offensive slot can give.
     answers (Shield Bash, Arcane Ward) block a special on its wind-up (today) or only once your health is below 75% or
       half, keeping their cooldown for when it matters.
     everything else acts as it always has (one option, a plain label).
   The Opening Move is one ability used as the first action of every fight, slotted or not: a burst on the first blow,
   Steady Aim's opening shot, or a Shield Bash that costs the foe its first attack.
   Auto picks triggers too: the chosen preset's set (Balanced is today's rhythm), and no Opening Move, so Auto and the
   plain hero fight exactly as before; the hand-set board is where the extra lies (HAND=1 node scripts/sim-bosses.cjs,
   docs/combat-balance.md). The presets (Balanced, Finish strong, Guarded) are starting trigger sets.
   One set of rules for live play, time away, forecasts and simulations; the callout on the stage is presentation only,
   never in a simulation or forecast, timed with UI.afterImpact, a still label under calm. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, esc = Q.esc || (s => String(s));
const T = Q.TRIG_T = { hold: 2, stagger: .5, show: 2.2 };
const BURST = { power: 4, aimed: 3, feint: 4, volley: 4, cleave: 5, overcharge: 5 };
const ANSWER = { bash: 1, ward: 1 };
const ord = n => n + (n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
/* a bow's burst counts shots, everything else attacks: "Every 3rd shot", "Every 4th attack" */
const beat = id => (D.AB[id] && D.AB[id].style === 'ranged') ? 'shot' : 'attack';
/* name: the dropdown's line; why: the callout's reason after "Your plan: <ability> · " */
const TRIG = {
  every: { name: id => `Every ${ord(BURST[id])} ${beat(id)}`, note: 'The ability’s usual rhythm' },
  first: { name: id => `First ${beat(id) === 'shot' ? 'shot' : 'blow'}, then every ${ord(BURST[id])}`, note: 'Opens the fight with this ability', why: 'first blow' },
  below50: { name: () => 'Foe below half', note: 'Saves the ability for the second half', why: 'foe below half' },
  below25: { name: () => 'Foe below a quarter', note: 'Saves the ability to finish', why: 'foe nearly down' },
  tell: { name: id => BURST[id] ? 'Foe’s special wind-up' : 'Foe’s special', note: id => BURST[id] ? `Lands as the foe winds up: the special does ${Math.round(T.stagger * 100)}% less, no hex or freeze` : 'As the foe winds up a special', why: 'special incoming' },
  hp75: { name: () => 'My health below 75%', note: 'Keeps the ability for when you are hurt', why: 'you’re hurt' },
  hp50: { name: () => 'My health below half', note: 'Keeps the ability for real trouble', why: 'you’re hurt' },
  always: { name: () => 'Always', note: '' }
};
D.ABIL_TRIG = TRIG;
Q.trigOptions = id => BURST[id] ? ['every', 'first', 'below50', 'below25', 'tell'] : ANSWER[id] ? ['tell', 'hp75', 'hp50'] : id === 'brace' ? ['tell'] : ['always'];
/* the presets are starting trigger sets */
const PRESET = { automatic: { burst: 'every', answer: 'tell' }, finish: { burst: 'below50', answer: 'tell' }, guarded: { burst: 'tell', answer: 'tell' } };
Q.presetTrig = (id, preset = Q.combatTactic ? Q.combatTactic() : 'automatic') => { const p = PRESET[preset] || PRESET.automatic, o = Q.trigOptions(id); return BURST[id] ? p.burst : ANSWER[id] ? p.answer : o[0]; };
const board = () => { const st = S().settings; if (!st.abilTrig || typeof st.abilTrig !== 'object') st.abilTrig = {}; return st; };
Q.abilTrig = id => { const o = Q.trigOptions(id); if (Q.boardAuto && Q.boardAuto()) return Q.presetTrig(id); const t = (S().settings.abilTrig || {})[id]; return o.includes(t) ? t : Q.presetTrig(id); };
Q.trigName = id => TRIG[Q.abilTrig(id)].name(id);
/* the Opening Move: any burst, Steady Aim or Shield Bash the hero has learned and the weapon can use */
const OPENERS = ['power', 'aimed', 'feint', 'volley', 'cleave', 'overcharge', 'steady', 'bash'];
Q.openerFits = id => { const a = D.AB[id]; return !!a && OPENERS.includes(id) && Q.abilUnlocked(a) && (!a.style || a.style === Q.weaponStyle()) && (!a.needShield || !!S().equip.shield); };
Q.openers = () => OPENERS.filter(id => D.AB[id] && Q.abilUnlocked(D.AB[id]) && (!D.AB[id].style || D.AB[id].style === Q.weaponStyle()));
Q.openMove = () => { if (Q.boardAuto && Q.boardAuto()) return null; const id = S().settings.openMove; return id && Q.openerFits(id) ? id : null; };

/* ---------- the engine's questions (js/engine.js) ---------- */
const plan = (id, why) => { if (!Q.sim.on && !Q.forecasting) Q.emit('abilplan', { id, why }); };
Q.planned = plan;
const foeTells = f => { const m = D.MON[f.id], b = m && (m.boss || m.mini); return !!(b && b.special && (f.ma + 1) % b.special.every === 0); };
/* is the opening move this ability, on this attack? */
Q.opensWith = id => { const f = Q.fight; return !!(f && f.pa === 1 && Q.openMove() === id); };
Q.tacticalAbility = id => Q.ability(id);
Q.burstReady = (id, n) => {
  const f = Q.fight; if (!f) return false;
  const t = Q.abilTrig(id), B = f.bursts || (f.bursts = {});
  /* the opening move spends the first blow; a slotted "first blow" trigger then waits for its rhythm */
  if (f.pa === 1 && Q.openMove() === id && !f.opened) { f.opened = 1; B[id] = { c: 0, at: 1 }; plan(id, 'open'); return true; }
  if (!Q.ability(id)) return false;
  if (t === 'every') return f.pa % n === 0;
  const b = B[id] || (B[id] = { c: t === 'first' ? 1 : 0, at: 0 });
  /* a charge comes on the rhythm, whether or not the ability was asked this attack */
  b.c = Math.min(T.hold, b.c + Math.floor(f.pa / n) - Math.floor(b.at / n)); b.at = f.pa;
  if (b.c <= 0) return false;
  const hp = f.hp / D.MON[f.id].hp, due = t === 'first' ? true : t === 'below50' ? hp <= .5 : t === 'below25' ? hp <= .25 : t === 'tell' ? foeTells(f) : true;
  if (!due) return false;
  b.c--; if (t === 'tell') f.stagger = 1;
  if (t !== 'first' || f.pa === 1) plan(id, t); return true;
};
/* Shield Bash and Arcane Ward on their trigger (the cooldown is the engine's) */
Q.answerNow = id => { const t = Q.abilTrig(id), hp = S().hp / Q.maxHp(); const ok = t === 'hp75' ? hp < .75 : t === 'hp50' ? hp < .5 : true; if (ok) plan(id, t); return ok; };

/* ---------- loadouts keep the board's triggers and opening move ---------- */
{ const cap = Q.loadoutCapture; if (cap) Q.loadoutCapture = (...a) => Object.assign(cap(...a), { trig: Object.assign({}, S().settings.abilTrig || {}), open: S().settings.openMove || null }); }
{ const app = Q.loadoutApply; if (app) Q.loadoutApply = (lo, o) => { const r = app(lo, o); if (lo && lo.trig && typeof lo.trig === 'object') { board().abilTrig = Object.fromEntries(Object.entries(lo.trig).filter(([k, v]) => D.AB[k] && Q.trigOptions(k).includes(v))); board().openMove = lo.open && D.AB[lo.open] ? lo.open : null; Q.save && Q.save(); } return r; }; }

/* ---------- the board sheet's part: a trigger per slotted ability and the Opening Move ---------- */
const ico = Q.ico || (() => '');
UI.trigRows = () => { const on = (S().abilities || []).map(id => D.AB[id]).filter(Boolean);
  const rows = on.map(a => { const o = Q.trigOptions(a.id), cur = Q.abilTrig(a.id);
    const ctl = o.length > 1 ? UI.dropdown({ id: 'trig-' + a.id, label: 'When', value: cur, act: { do: 'boardtrig', a: a.id },
      options: o.map(k => { const n = TRIG[k].note; return { value: k, label: TRIG[k].name(a.id), note: typeof n === 'function' ? n(a.id) : n }; }) })
      : `<span class="cb-trig-one">${esc(TRIG[cur].name(a.id))}</span>`;
    return `<div class="cb-trig" data-tip="text:${esc(a.name)}: ${esc(a.text)}"><span class="cb-trig-n">${ico(a.ic)}<b>${esc(a.name)}</b></span>${ctl}</div>`; }).join('');
  const ops = Q.openers(), cur = Q.openMove();
  const open = ops.length ? UI.dropdown({ id: 'openmove', label: 'Open with', value: cur || 'none', act: { do: 'boardopen', a: 'x' },
    options: [{ value: 'none', label: 'Nothing', note: 'Your first blow is an ordinary one' }].concat(ops.map(id => ({ value: id, label: D.AB[id].name, icon: ico(D.AB[id].ic),
      note: id === 'bash' ? (S().equip.shield ? 'Costs the foe its first attack' : 'Needs a shield') : id === 'steady' ? 'A sure first shot, 2× damage' : 'Your first blow uses this ability' }))) }) : '';
  return `${rows ? `<div class="cb-trigs" role="group" aria-label="Triggers">${rows}</div>` : '<p class="cb-note">Slot an ability to set when it acts.</p>'}
    ${open ? `<div class="cb-trig cb-open-move" data-tip="text:One ability used as the first action of every fight, slotted or not"><span class="cb-trig-n">${ico('star')}<b>Opening move</b></span>${open}</div>` : ''}`; };
/* a choice by hand keeps the board as the player set it (Auto steps aside, as for abilities and the spell) */
const hand = fn => { const st = board(), snap = JSON.stringify([st.abilTrig, st.openMove, st.boardAuto]);
  if (Q.boardAuto()) { /* keep what Auto was using as the starting point */ for (const id of S().abilities || []) st.abilTrig[id] = Q.abilTrig(id); st.boardAuto = false; }
  fn(st); if (Q.save && Q.save() === false) { const [a, o, b] = JSON.parse(snap); st.abilTrig = a; st.openMove = o; st.boardAuto = b; }
  if (document.querySelector('.modal .cb-sheet') && UI.DO.board) UI.DO.board(); UI.render && UI.render(false); };
UI.DO = UI.DO || {};
UI.DO.boardtrig = (id, t) => { if (!D.AB[id] || !Q.trigOptions(id).includes(t)) return; hand(st => { st.abilTrig[id] = t; }); };
UI.DO.boardopen = (_, id) => { if (id !== 'none' && !Q.openers().includes(id)) return; hand(st => { st.openMove = id === 'none' ? null : id; }); };
/* a preset rewrites the triggers to its set */
{ const f0 = UI.DO.boardtactic; if (f0) UI.DO.boardtactic = id => { const st = board(); if (!Q.boardAuto()) for (const a of S().abilities || []) st.abilTrig[a] = Q.presetTrig(a, id); return f0(id); }; }
/* what a slotted ability's tile says it does: its trigger */
Q.trigShort = id => { const t = Q.abilTrig(id); return t === 'always' ? null : TRIG[t].name(id); };

/* ---------- the callout on the stage ---------- */
if (typeof document === 'undefined' || !document.documentElement || !UI) return;
const calm = () => document.documentElement.classList.contains('calm') || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
let gone = 0;
Q.planText = ({ id, why }) => { const a = D.AB[id]; if (!a) return ''; if (why === 'open') return `Opening move: ${a.name}`; const w = why && TRIG[why] && TRIG[why].why; return `Your plan: ${a.name}${w ? `, ${w}` : ''}`; };
/* one flat line over the stage as a blow lands, gone by itself (js/attune.js uses it too) */
Q.stageSay = (icon, text) => {
  const show = () => { const arena = document.querySelector('#view .encounter-arena'); if (!arena) return;
    let el = arena.querySelector(':scope>.cw-plan'); if (!el) { arena.insertAdjacentHTML('beforeend', '<div class="cw-plan" role="status" aria-live="polite"></div>'); el = arena.querySelector(':scope>.cw-plan'); }
    el.innerHTML = `${icon}<span>${esc(text)}</span>`; el.classList.toggle('still', calm()); el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
    const t = ++gone; setTimeout(() => { if (t === gone && el.isConnected) { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => { if (t === gone) el.remove(); }, 260); } }, T.show * 1000); };
  UI.afterImpact ? UI.afterImpact(show, Q.battleTiming?.impact || 390) : show(); };
Q.on && Q.on('abilplan', e => { if (Q.sim.on || Q.forecasting) return; const text = Q.planText(e); if (text) Q.stageSay(ico(D.AB[e.id].ic), text); });
})();
