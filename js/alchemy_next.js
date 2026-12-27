/* Idlewick: Alchemy's second choice (Magic 60; programme step 10c, owner, 25 Dec 2026). A cast can still turn a thing into
   coins; logs and ore can go into the next kind up instead, a few of one for one of the next, and never worth more than what
   went in. Only a kind the hero can already gather. The choice is kept for each thing (S.alchTo), so a queue, time away and
   a restock all use it. A cast costs the same runes and teaches the same Magic either way. tests/making-skills.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
const LVL = D.ALCH_TURN_LVL = 60;
const chain = (kind, pre, ids) => ids.slice(0, -1).map((k, i) => [pre + k, { to: pre + ids[i + 1], kind, spot: ids[i + 1] }]);
const T = D.ALCH_TURN = Object.fromEntries([...chain('wood', 'log_', ['normal', 'oak', 'willow', 'maple', 'yew', 'magic', 'elder']),
  ...chain('mine', 'ore_', ['copper', 'iron', 'coal', 'gold', 'mithril', 'adamant', 'runite', 'astralite', 'voidstone']), ['ore_tin', { to: 'ore_iron', kind: 'mine', spot: 'iron' }], ['ore_silver', { to: 'ore_gold', kind: 'mine', spot: 'gold' }]]);
for (const [id, t] of Object.entries(T)) { const a = D.ITEMS[id], b = D.ITEMS[t.to]; if (!a || !b) { delete T[id]; continue; } t.n = Math.max(2, Math.ceil(b.val / a.val)); }
const spot = t => D.NODE[t.kind + ':' + t.spot], sk = t => (t.kind === 'wood' ? 'woodcutting' : 'mining');
Q.alchTurnOpen = id => { const t = T[id]; return !!t && Q.lvl('magic') >= LVL && !!spot(t) && Q.skillUnlocked(sk(t)) && Q.lvl(sk(t)) >= spot(t).lvl; };
Q.alchTurn = id => (S() && S().alchTo && S().alchTo[id] && Q.alchTurnOpen(id) ? T[id] : null);
Q.alchNeed = id => { const t = Q.alchTurn(id); return t ? t.n : 1; };
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.alchTo; if (!z) return; if (typeof z !== 'object' || Array.isArray(z)) { delete st.alchTo; return; } for (const k of Object.keys(z)) if (T[k]) z[k] = 1; else delete z[k]; });
Q.setAlchTurn = (id, on) => { if (Q.forecasting || !T[id] || on && !Q.alchTurnOpen(id)) return false; const z = S().alchTo = S().alchTo || {}, was = z[id]; if (on) z[id] = 1; else delete z[id];
  if (Q.save && Q.save() === false) { if (was) z[id] = 1; else delete z[id]; Q.toast && Q.toast('That couldn’t be saved, so nothing has changed.', true); return false; } return true; };

if (typeof document === 'undefined') return;
const esc = Q.esc, lc = s => String(s).toLowerCase(), nm = id => D.ITEMS[id].name;
/* the picked thing's two ways, above what it costs (UI.V.magic, js/ui_core.js) */
UI.alchWays = id => { if (!Q.alchTurnOpen(id)) return ''; const t = T[id], on = !!Q.alchTurn(id), b = (to, label) => `<button type="button" class="btn sm ${on === !!to ? 'on' : ''}" data-do="alchto" data-a="${id}" data-b="${to}" aria-pressed="${on === !!to}">${esc(label)}</button>`;
  return `<div class="btnrow alch-ways" role="group" aria-label="What this turns into">${b('', 'Coins')}${b('next', nm(t.to))}</div>`; };
UI.DO = UI.DO || {};
UI.DO.alchto = (id, to) => { if (!!Q.alchTurn(id) === !!to) return; if (!Q.setAlchTurn(id, !!to)) return; Q.sfx && Q.sfx('tab'); UI.render(false); };
})();
