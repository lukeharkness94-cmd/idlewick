/* Idlewick: wary marks, and your round (Thieving 40; programme step 10b, 25 Dec 2026; tests/gathering-places.cjs).
   One meter a mark: every lift makes them a bit warier of you and being caught makes them a lot warier, and it wears off in
   under a minute while you're somewhere else. It took the place of two, alertness and a town's notoriety. Nobody gets warier
   while you're away.
   The round: pick three marks to go round (four at 60, five at 80). Start on any of them and you move on when that one gets
   wary, or after a dozen lifts while you're away; by the time you're back their purses have filled up again, so nobody on it
   pays less than four fifths of what the richest one does. Rich marks for the XP, easy ones for the coins. Saved in S.thief (wary, round, goes); nothing in a forecast. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!Q.thiefState || !Q.depthSys || !ST) return;
const GT = () => (S() && +S().gameTime) || 0, mark = id => D.NODE['thieve:' + id];
const R = D.ROUND = { max: 10, cool: 5000, per: .015, caught: 2, leave: 8, away: 12, open: [[40, 3], [60, 4], [80, 5]], share: .8 };
const TS = () => { const t = Q.thiefState(); if (!t.wary || typeof t.wary !== 'object' || Array.isArray(t.wary)) t.wary = {}; if (!Array.isArray(t.round)) t.round = []; return t; };
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.depth; if (z && typeof z === 'object') { delete z.alert; delete z.noto; } const t = st.thief; if (!t || typeof t !== 'object') return; delete t.wary; t.round = Array.isArray(t.round) ? [...new Set(t.round)].filter(id => mark(id) && Q.thiefJob(mark(id)) === 'pick').slice(0, 5) : []; });
const sys = id => !!S() && Q.depthSys('thieving', id);
/* how wary a mark is of you, 0 to 10 */
Q.wary = id => { const w = TS().wary[id]; return w ? Math.max(0, w.v - (GT() - w.t) / R.cool) : 0; };
Q.depthAlert = Q.wary;
if (Q.successChance) { const s0 = Q.successChance; Q.successChance = (kind, n) => { const p = s0(kind, n); return kind === 'thieve' && n && S() && Q.skillUnlocked('thieving') ? Math.max(.2, p - R.per * Q.wary(n.id)) : p; }; }
/* the round: who's on it, how many it holds, who could be */
Q.roundMax = () => (sys('round') ? R.open.reduce((m, [L, n]) => (Q.lvl('thieving') >= L ? n : m), 0) : 0);
const can = id => { const n = mark(id); return !!n && Q.thiefJob(n) === 'pick' && Q.lvl('thieving') >= n.lvl && Q.townUnlocked(n.town); };
Q.thiefRound = () => TS().round.filter(can).slice(0, Q.roundMax());
Q.roundAdd = id => { const L = Q.thiefRound(); if (!Q.roundMax() || !can(id) || L.includes(id) || L.length >= Q.roundMax()) return false; return ST.atomic(() => { TS().round = [...L, id]; if (L.length) Q.depthUse && Q.depthUse('thieving', 'round'); return true; }); };
Q.roundDrop = id => TS().round.includes(id) && ST.atomic(() => { const t = TS(); t.round = t.round.filter(x => x !== id); return true; });
/* working the round: on one of its marks, with at least one more to go to */
Q.roundOn = (a = Q.act) => { if (!a || a.kind !== 'thieve') return null; const L = Q.thiefRound(); return L.length > 1 && L.includes(a.id) ? L : null; };
/* how many times its own coins a mark on the round pays */
const purse = id => { const n = mark(id); return n ? (n.cmin + n.cmax) / 2 : 0; };
Q.roundPay = id => { const L = Q.thiefRound(); return L.length > 1 && L.includes(id) ? Math.max(1, R.share * Math.max(...L.map(purse)) / purse(id)) : 1; };
if (Q.thiefStep) { const t0 = Q.thiefStep; Q.thiefStep = n => { const st = t0(n); return !st && Q.roundOn() && Q.act.id === n.id ? { xp: 1, coins: Q.roundPay(n.id), loot: 1, pay: 0 } : st; }; }
{ const c0 = Q.depthCycle; if (c0) Q.depthCycle = (a, made, extra) => { const id = a && a.kind === 'thieve' && !Q.forecasting && S() ? a.id : null; c0(a, made, extra); if (!id || !mark(id) || !Q.skillUnlocked('thieving')) return;
  const t = TS(), away = Q.unattended ? Q.unattended() : !!(Q.sim && Q.sim.on); if (!away) t.wary[id] = { v: Math.min(R.max, Q.wary(id) + (made > 0 ? 1 : R.caught)), t: GT() };
  const L = Q.act === a && Q.roundOn(a); if (!L) { t.goes = 0; return; } t.goes = (+t.goes || 0) + 1;
  if (away ? t.goes < R.away : Q.wary(id) < R.leave) return;
  /* on to whoever has calmed down most, the next along when there's nothing in it */
  const at = L.indexOf(id), next = L.map((_, k) => L[(at + 1 + k) % L.length]).slice(0, -1).reduce((b, x) => (b && Q.wary(b) <= Q.wary(x) + .5 ? b : x), null); t.goes = 0; if (!next) return; a.moveTo = next; if (UI.taskChoice && UI.taskChoice.thieving === id) UI.taskChoice.thieving = next;
  ST.say(`On to the next one: ${mark(next).name.toLowerCase()}.`, ''); }; }

/* ---------- the page ---------- */
if (!UI.V || typeof document === 'undefined') return;
const esc = Q.esc, pic = (id, s) => (Q.artImage ? Q.artImage('thieve', id, s, '', '') : '');
const waryHtml = id => { const v = Q.wary(id), n = Math.round(v / 2), num = sys('alertness'); return `<span class="dp-chip dp-alert ${v >= 6 ? 'hot' : ''}" data-dpk="alert" data-b="wary:${id}" data-tip="text:${esc(`${v < .5 ? 'Not watching you.' : v >= 6 ? 'Watching you closely, so you’ll be caught more often.' : 'Getting wary of you.'} The wariness wears off while you’re somewhere else.`)}">${UI.depthPic ? UI.depthPic('eye') : ''}${num ? `<b>${Math.ceil(v)}/10</b>` : ''}<span class="dp-pips">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></span>`; };
UI.B = UI.B || {}; UI.B.wary = (el, id) => { const v = Q.wary(id), n = Math.round(v / 2), sig = Math.ceil(v) + ':' + n; if (el.dataset.v === sig) return; el.dataset.v = sig; const b = el.querySelector('b'); if (b) b.textContent = `${Math.ceil(v)}/10`; el.querySelectorAll('.dp-pips i').forEach((x, i) => x.classList.toggle('on', i < n)); el.classList.toggle('hot', v >= 6); };
const roundHtml = id => { const max = Q.roundMax(); if (!max) return ''; const L = Q.thiefRound(), n = mark(id), mine = L.includes(id), room = L.length < max, ok = can(id);
  const say = L.length < 2 ? 'Pick at least two marks, and you’ll go from one to the next.' : 'You move on when a mark gets wary, and the poorer ones pay nearly as much as the richest.';
  const faces = Array.from({ length: max }, (_, i) => { const m = L[i]; return m ? `<button type="button" class="tr-face ${m === id ? 'on' : ''}" data-do="roundpick" data-a="${m}" aria-label="${esc(mark(m).name)}" data-tip="text:${esc(mark(m).name)}">${pic(m, 64)}</button>` : '<span class="tr-face none" aria-hidden="true"></span>'; }).join('');
  const btn = !ok ? '' : mine ? `<button class="btn sm" data-do="rounddrop" data-a="${id}">Take ${esc(n.name.toLowerCase())} off</button>` : `<button class="btn sm" data-do="roundadd" data-a="${id}" ${room ? '' : `disabled data-tip="text:${esc(`Your round holds ${max} marks. Take a mark off first.`)}"`}>Add ${esc(n.name.toLowerCase())}</button>`;
  return `<div class="tr-round" data-dpk="round"><div class="tr-head"><b>Your round</b><small>${say}</small></div><div class="tr-faces">${faces}${btn}</div></div>`; };
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { let h = b0(sk, key, o); if (sk !== 'thieving' || !key || !key.startsWith('thieve:') || !Q.skillUnlocked('thieving') || o.part === 'choices') return h; const id = key.slice(7), chip = waryHtml(id), round = Q.thiefJob(mark(id)) === 'pick' ? roundHtml(id) : '', r = h.indexOf('<div class="dp-row">');
  if (r > 0) return h.slice(0, r) + round + h.slice(r, r + 20) + chip + h.slice(r + 20); return `<div class="depth ${o.cls || ''}" data-skill="thieving">${round}<div class="dp-row">${chip}</div></div>`; }; }
Object.assign(UI.DO, {
  roundadd: id => { if (Q.roundAdd(id)) { Q.sfx && Q.sfx('tab'); UI.render(false); } },
  rounddrop: id => { if (Q.roundDrop(id)) { Q.sfx && Q.sfx('tab'); UI.render(false); } },
  roundpick: id => { if (!mark(id)) return; UI.taskChoice.thieving = id; Q.sfx && Q.sfx('tab'); UI.render(false); },
});
})();
