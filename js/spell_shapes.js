/* Idlewick: how you cast a spell (programme step 10c; owner, 25 Dec 2026: "Shape your spells ... a choice of style, not
   extra power"). At Magic 30, 50, 70 and 85 the hero learns a way of casting that suits any spell they keep ready:
     heavy    saved up: half as often, a little over twice the hit, two casts' runes at once
     linger   never misses; a good third less damage, spread over three blows
     thrift   three quarters of the damage, and every other cast costs nothing
     twin     two half bolts, the second in another element the hero knows (the creature's weak spot, once it's been found)
   One way at a time, for whichever spell is ready, chosen on Magic's Spellbook or in the board's spell list and changed for
   nothing. Auto still picks the spell and leaves this alone. The fight itself is in js/engine.js (D.SPELL_SHAPE's k is a
   bolt's share of the hit). Saved as S.spellShape. tests/making-skills.cjs; docs/combat-balance.md has the numbers. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
D.SPELL_SHAPE = {
  heavy: { id: 'heavy', lvl: 30, name: 'Heavy', k: 2.1, slow: 2, runes: 2, line: 'You save the spell up. It comes half as often and hits more than twice as hard.' },
  linger: { id: 'linger', lvl: 50, name: 'Lingering', k: .62, sure: true, over: 3, line: 'The spell never misses. It does a good third less damage, spread over three blows.' },
  thrift: { id: 'thrift', lvl: 70, name: 'Thrifty', k: .75, free: 2, line: 'Every other cast is free, and each one does a quarter less damage.' },
  twin: { id: 'twin', lvl: 85, name: 'Twin', k: .5, twin: true, line: 'Two bolts at half strength. The second is another element you know.' }
};
const LIST = Object.values(D.SPELL_SHAPE), known = id => { const x = D.SPELL_SHAPE[id]; return !!x && Q.lvl('magic') >= x.lvl; };
(Q.saveChecks = Q.saveChecks || []).push(st => { if (st.spellShape && !D.SPELL_SHAPE[st.spellShape]) delete st.spellShape; });
Q.spellShape = () => { const id = S() && S().spellShape; return id && known(id) ? id : null; };
const now = () => D.SPELL_SHAPE[Q.spellShape()] || null;
Q.spellCost = sp => sp.runes * ((now() || {}).runes || 1);
/* the second bolt: the element that hurts this creature most of those the hero knows, as far as they've found out */
Q.spellTwin = (sp, m) => { const own = D.SPELL_EL[sp.id], els = [...new Set(D.SPELLS.filter(x => Q.lvl('magic') >= x.lvl).map(x => D.SPELL_EL[x.id]))].filter(e => e !== own); if (!els.length) return own;
  const wr = m && Q.weakKnown && Q.weakKnown(m) ? Q.weakOf(m, null) : { weak: [], resist: [] }; return els.find(e => wr.weak.includes(e)) || els.filter(e => !wr.resist.includes(e)).pop() || els[els.length - 1]; };
Q.setSpellShape = id => { if (Q.forecasting || id && !known(id)) return false; const before = S().spellShape; if (id) S().spellShape = id; else delete S().spellShape;
  if (Q.save && Q.save() === false) { if (before) S().spellShape = before; else delete S().spellShape; Q.toast && Q.toast('That couldn’t be saved, so nothing has changed.', true); return false; } return true; };
/* what the page shows: a bolt's biggest hit and what a cast costs, cast the way it's cast now */
Q.spellTop = sp => Math.max(1, Math.round(Q.spellMax(sp) * ((now() || {}).k || 1)));
Q.spellRunesSay = sp => { const n = Q.spellCost(sp), z = now(); return `${n} rune${n === 1 ? '' : 's'} ${z && z.free ? 'every other cast' : 'a cast'}`; };
Q.spellCasts = sp => Math.floor(Q.have('rune') / Q.spellCost(sp)) * ((now() || {}).free || 1);
/* the average damage a second, for the estimate on the Combat page: [share of the hit, always lands] */
Q.spellShare = () => { const z = now(); return z ? { k: z.k * (z.twin ? 2 : 1), sure: !!z.sure } : { k: 1, sure: false }; };

if (!UI.V || typeof document === 'undefined') return;
const esc = Q.esc, ico = n => (Q.ico ? Q.ico(n) : ''), A = Q.pixelArt;
UI.spellShapes = () => { if (Q.lvl('magic') < LIST[0].lvl) return ''; const cur = Q.spellShape(), next = LIST.find(x => !known(x.id));
  const card = (id, name, line, on, off) => `<button type="button" class="illustrated-card cast-card ${on ? 'on' : ''}" data-do="castshape" data-a="${id}" aria-pressed="${!!on}" ${off ? 'disabled' : ''}><b>${off ? ico('lock') : ''}${esc(name)}</b><small>${esc(line)}</small></button>`;
  return `<div class="cast-ways" role="group" aria-label="How you cast the spell"><h3>How you cast the spell</h3><div class="cast-cards">${card('', 'As it’s written', 'Straight out of the book.', !cur)}${LIST.filter(x => known(x.id)).map(x => card(x.id, x.name, x.line, cur === x.id)).join('')}${next ? card(next.id, `Magic ${next.lvl}`, 'Another way of casting opens here.', false, true) : ''}</div></div>`; };
const v0 = UI.V.magic; if (v0) UI.V.magic = (...a) => { const h = v0(...a), at = 'in a fight, with any weapon.</p>', i = h.indexOf('magic-spell-focus'), j = i < 0 ? -1 : h.indexOf(at, i), w = j < 0 ? '' : UI.spellShapes(); return w ? h.slice(0, j) + at + w + h.slice(j + at.length) : h; };
UI.DO = UI.DO || {};
UI.DO.castshape = id => { if ((Q.spellShape() || '') === (id || '')) return; if (!Q.setSpellShape(id || null)) return; Q.sfx && Q.sfx('tab'); const m = document.querySelector('.modal .cb-spells'); if (m && UI.DO.spellpick) UI.DO.spellpick(); UI.render(false); };
})();
