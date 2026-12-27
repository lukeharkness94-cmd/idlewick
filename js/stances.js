/* Idlewick: how you stand, and how you come back (programme step 10d, 25 Dec 2026; owner: Defence and Health stay
   attributes, and get choices on the board). Defence opens two ways to stand beside the ordinary one (40 and 70) and Health
   two more kinds of second wind (50 and 80). Each is a trade, never extra power: tests/stances.cjs and the boss runs
   (GUARD=ground WIND=swing node scripts/sim-bosses.cjs, docs/combat-balance.md). Auto picks the guard for each foe, like the
   abilities; the second wind is the player's own and Auto leaves it. Saved in the settings beside the pace. The engine
   asks three things: DQ.guardOut (your hits), DQ.guardIn (theirs) and DQ.windNow (js/engine.js). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, lvl = sk => (S() ? Q.lvl(sk) : 1);
/* out: what your hits are times; plain and special: what theirs are. On a boss, a mini-boss or a tower floor giving ground
   does half as much each way, as Pin Down and Keep Distance do */
D.GUARDS = {
  square: { lvl: 1, name: 'Square on', text: 'Feet planted, looking right at the foe.', out: 1, plain: 1, special: 1 },
  ground: { lvl: 40, name: 'Give ground', text: 'You back off as the foe comes. Blows hurt a quarter less but you hit softer, so fights are longer and your food lasts. Backing off helps a lot less against a boss.', out: .86, plain: .75, special: .75, boss: { out: .93, plain: .92, special: .92 } },
  dig: { lvl: 70, name: 'Dig in', text: 'You wait for the big blow. A boss’s special hurts a quarter less, and ordinary blows hurt a tenth more.', out: 1, plain: 1.1, special: .75 },
};
D.WINDS = {
  half: { lvl: 20, name: 'Back to half', text: 'Once a fight, when your health gets low, you get back to half of it.', times: 1, to: .5 },
  swing: { lvl: 50, name: 'Come back swinging', text: 'You only get back to a third, but your next five blows hit half as hard again.', times: 1, to: 1 / 3, blows: 5, hit: 1.5, log: 'Second wind: you’re back to a third of your health, and you’re cross.' },
  twice: { lvl: 80, name: 'Get up twice', text: 'You get up twice in a fight, and you get back to a third each time.', times: 2, to: 1 / 3, log: 'Second wind: you’re back to a third of your health.' },
};
const GO = ['square', 'ground', 'dig'], WO = ['half', 'swing', 'twice'], T = { guard: [D.GUARDS, GO, 'defence', 'square'], wind: [D.WINDS, WO, 'hitpoints', 'half'] };
const open = (kind, id) => { const [L, , sk] = T[kind]; return !!L[id] && lvl(sk) >= L[id].lvl; };
const chosen = kind => { const id = S() && S().settings[kind]; return open(kind, id) ? id : T[kind][3]; };
const tough = m => !!(m && (m.boss || m.mini || m.tower || m.capt)), tell = m => m && ((m.boss || m.mini || m.capt || {}).special || null);
/* what Auto would do: dig in against a special that still hurts once your abilities have had their say, else stand square.
   A special comes every so many blows; three ordinary blows in five land, for half their biggest on average */
Q.autoGuard = m => { const sp = tell(m); if (!sp || !open('guard', 'dig')) return 'square'; const has = id => Q.ability && Q.ability(id), left = sp.mult * (has('brace') ? .5 : 1) * (has('bash') || has('ward') ? .5 : 1), plain = .3 * (sp.every - 1);
  return left * (1 - D.GUARDS.dig.special) > plain * (D.GUARDS.dig.plain - 1) ? 'dig' : 'square'; };
Q.guardNow = m => (Q.boardAuto && Q.boardAuto() ? Q.autoGuard(m) : chosen('guard'));
const G = m => { const g = D.GUARDS[Q.guardNow(m)]; return g.boss && tough(m) ? g.boss : g; };
Q.guardOut = m => G(m).out;
Q.guardIn = (m, special) => G(m)[special ? 'special' : 'plain'];
Q.windNow = () => D.WINDS[chosen('wind')];
(Q.saveChecks = Q.saveChecks || []).push(st => { const s = st && st.settings; if (!s) return; if (s.guard != null && !D.GUARDS[s.guard]) delete s.guard; if (s.wind != null && !D.WINDS[s.wind]) delete s.wind; });
/* a saved preparation keeps both */
{ const cap = Q.loadoutCapture; if (cap) Q.loadoutCapture = (...a) => Object.assign(cap(...a), { guard: chosen('guard'), wind: chosen('wind') }); }
{ const app = Q.loadoutApply; if (app) Q.loadoutApply = (lo, o) => { const r = app(lo, o); if (lo && r !== false && (lo.guard || lo.wind)) { if (D.GUARDS[lo.guard]) S().settings.guard = lo.guard; if (D.WINDS[lo.wind]) S().settings.wind = lo.wind; Q.save && Q.save(); } return r; }; }
/* what opens, said with the level (js/plain_words.js) */
const tell1 = (sk, L, line) => { const u = D.UNL[sk] = D.UNL[sk] || {}; (u[L] = u[L] || []).push(line); };
tell1('defence', 40, 'Guard: Give ground'); tell1('defence', 70, 'Guard: Dig in'); tell1('hitpoints', 50, 'Second wind: Come back swinging'); tell1('hitpoints', 80, 'Second wind: Get up twice');

/* ---------- on the board: two rows of three, from twenty levels before the first of them opens ---------- */
const esc = Q.esc || (s => String(s));
/* at the Careful pace you come back a little over the 40% you'd retreat at, so a third is nearly half */
const said = t => (Q.fightPace && Q.fightPace() === 'careful' ? t.replace('a third', 'nearly half') : t);
const row = kind => { const [L, order, sk] = T[kind], auto = kind === 'guard' && Q.boardAuto(), f = Q.fight && D.MON[Q.fight.id], cur = auto ? Q.autoGuard(f) : chosen(kind), label = kind === 'guard' ? 'Guard' : 'Second wind';
  return `<h3>${label}</h3><div class="cb-row" role="group" aria-label="${label}">${order.map(id => { const o = L[id]; if (!open(kind, id)) return `<button class="btn muse-choice cb-shut" disabled><b>???</b><span>${esc(D.SK[sk].name)} ${o.lvl}, ${o.lvl - lvl(sk)} to go</span></button>`;
    return `<button class="btn muse-choice ${cur === id ? 'on' : ''}" data-do="board${kind}" data-a="${id}" aria-pressed="${cur === id}"><b>${esc(o.name)}</b><span>${esc(said(o.text))}</span></button>`; }).join('')}</div>`; };
UI.stanceRows = () => (lvl('defence') >= 20 ? row('guard') : '');
UI.windRows = () => (lvl('hitpoints') >= D.SECOND_WIND.lvl ? row('wind') : '');
UI.DO = UI.DO || {};
const pick = (kind, id) => { if (!open(kind, id)) return; const st = S().settings, was = JSON.stringify([st.guard, st.wind, st.boardAuto]);
  if (kind === 'guard' && Q.boardAuto()) { st.boardAuto = false; if (!Q.sim.on && Q.toast) Q.toast('Auto is off, so your board stays as you set it. You can turn it back on from the board button.'); }
  st[kind] = id; if (Q.save && Q.save() === false) { const [g, w, a] = JSON.parse(was); st.guard = g == null ? undefined : g; st.wind = w == null ? undefined : w; st.boardAuto = a == null ? undefined : a; }
  if (document.querySelector('.modal .cb-sheet') && UI.DO.board) UI.DO.board(); UI.render && UI.render(false); };
UI.DO.boardguard = id => pick('guard', id);
UI.DO.boardwind = id => pick('wind', id);
})();
