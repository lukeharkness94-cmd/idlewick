/* Idlewick: the three ladders (owner, 4 Dec 2026, combat rework step 5: "practice + ranked challenge + new abilities as
   rewards"). Melee has the Duelling circuit, Ranged the Shooting match, Magic the Examination: five ranks each (skill
   20, 40, 60, 75, 90), climbed in order. A go is twelve tries settled at once from the hero's own figures (accuracy and
   defence from Q.pstats, Magic level and robes for the examination) against a fighter, target or paper of the rank's
   level: the circuit is won on touches (more than the other duellist), the match and the examination on 7 of 12. The
   page shows the real chance before you enter. Practice earns the go: 20 warm-ups (a drill at the yard or range or an
   alchemy cast is one, a fight won with that kind of weapon, or with a spell ready, is four); a go spends them, won or
   lost. A rank won for the first time pays XP (a quarter of that level's own XP) and ranks 2 and 4 teach an ability
   found nowhere else. Nothing here runs in a forecast, a simulation or time away. Saved in S.trials. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, { esc, ico } = Q;
const fmt = n => Number(n).toLocaleString('en-GB');
D.TRIAL = { tries: 12, need: 7, prep: 20, win: 4, levels: [20, 40, 60, 75, 90], xpShare: .25, target: .7 };
const R = (name, text) => ({ name, text });
D.TRIALS = {
  melee: { name: 'Duelling circuit', verb: 'Duel', done: 'Circuit', weapon: 'a melee weapon', how: 'Twelve exchanges with blunted steel. Land more touches than the other duellist.',
    warm: 'Practise at the training yard or win fights with a melee weapon.',
    ranks: [R('The yard hand', 'Sweeps the yard and then fights in it. You can see everything coming.'), R('The gate sergeant', 'Has stood on the same gate for twenty years and doesn’t move much.'), R('The harbour champion', 'Learned on the deck of a ship. Leans.'),
      R('The mountain duellist', 'Bows once without a word, and is very quick.'), R('The old master', 'Hasn’t lost for thirty years. She’ll shake your hand first.')] },
  ranged: { name: 'Shooting match', verb: 'Shoot', done: 'Match', weapon: 'a ranged weapon', how: 'Twelve shots at the mark. Seven in the gold wins the round.',
    warm: 'Practise at the archery range or win fights with a ranged weapon.',
    ranks: [R('Fifty paces', 'A straw boss at fifty paces. The pie stall’s on the left.'), R('The swinging ring', 'A hoop on a rope. Shoot at where it’s going.'), R('A hundred paces', 'It’s far enough that you’ve time to lower the bow before it lands.'),
      R('The crosswind', 'On the cliff top. Leave your hat with somebody.'), R('The falling leaf', 'Somebody shakes the tree, and you get one leaf an arrow.')] },
  magic: { name: 'Examination', verb: 'Sit the paper', done: 'Paper', weapon: null, how: 'Twelve workings in front of the examiners. Seven clean ones pass the paper.',
    warm: 'Cast alchemy, or win fights with a staff, a wand or a spell ready.',
    ranks: [R('First paper: a steady flame', 'Light the candle. The examiner sits just behind it.'), R('Second paper: wards', 'Keep the rain off a sheet of paper. They make it rain indoors.'), R('Third paper: bindings', 'Tie a knot in something that isn’t there, and then untie it.'),
      R('Fourth paper: the old tongue', 'Say the long form out loud, with all of the vowels.'), R('The viva', 'Three archmages, and only you get a chair.')] }
};
/* the abilities the ladders teach: ranks 2 and 4 */
const TA = (id, name, ic, skill, rank, style, text) => ({ id, name, ic, skill, lvl: D.TRIAL.levels[rank - 1], style, text, trial: [skill, rank],
  need: `Win rank ${rank} of the ${D.TRIALS[skill].name.toLowerCase()} to learn ${name}.`, needShort: `${D.TRIALS[skill].name} rank ${rank}` });
D.TRIAL_ABIL = [
  TA('feint', 'Feint', 'attack', 'melee', 2, 'melee', 'Every 4th attack: cannot miss'),
  TA('counter', 'Counterstroke', 'shield', 'melee', 4, 'melee', 'After you turn a blow aside: next attack +50% damage'),
  TA('steady', 'Steady Aim', 'bow', 'ranged', 2, 'ranged', 'First shot of a fight: sure hit, 2× damage'),
  TA('longshot', 'Long Shot', 'arrow_ammo', 'ranged', 4, 'ranged', 'Foes above 70% health: +25% damage'),
  TA('attune', 'Attunement', 'magic', 'magic', 2, null, 'Your readied spell: casts 25% sooner'),
  TA('thrift', 'Rune Thrift', 'ring_logo', 'magic', 4, null, 'Every 3rd cast: uses no runes')
];
for (const a of D.TRIAL_ABIL) if (!D.AB[a.id]) { D.ABIL.push(a); D.AB[a.id] = a; }
/* ---------- state ---------- */
const blank = () => ({ rank: 0, prep: 0, best: {} });
const Z = sk => { const s = S(); if (!s.trials || typeof s.trials !== 'object' || Array.isArray(s.trials)) s.trials = {}; const z = s.trials[sk]; if (!z || typeof z !== 'object') return (s.trials[sk] = blank()); if (!z.best || typeof z.best !== 'object') z.best = {}; return z; };
(Q.saveChecks = Q.saveChecks || []).push(st => { const t = st.trials; if (t === undefined) return; if (!t || typeof t !== 'object' || Array.isArray(t)) { st.trials = {}; return; }
  for (const k of Object.keys(t)) { const z = t[k]; if (!D.TRIALS[k] || !z || typeof z !== 'object') { delete t[k]; continue; }
    z.rank = Math.max(0, Math.min(5, Math.floor(Number(z.rank) || 0))); z.prep = Math.max(0, Math.min(D.TRIAL.prep, Math.floor(Number(z.prep) || 0))); if (!z.best || typeof z.best !== 'object' || Array.isArray(z.best)) z.best = {}; } });
Q.trialRank = sk => (S() && D.TRIALS[sk] ? Z(sk).rank : 0);
Q.trialPrep = sk => (S() && D.TRIALS[sk] ? Z(sk).prep : 0);
const unlocked0 = Q.abilUnlocked; Q.abilUnlocked = a => a && a.trial ? Q.skillUnlocked(a.skill) && Q.trialRank(a.trial[0]) >= a.trial[1] : unlocked0(a);
/* ---------- warm-ups ---------- */
const warm = (sk, n) => { if (Q.forecasting || !S() || !D.TRIALS[sk] || !Q.skillUnlocked(sk)) return; const z = Z(sk); z.prep = Math.min(D.TRIAL.prep, z.prep + n); try { Q.qev && Q.qev('warmup', sk, n); } catch (e) {} };
Q.trialWarm = warm;
{ const ext = Q.KIND_EXT && Q.KIND_EXT.drill; if (ext && !ext._trial) { const d0 = ext.done; ext._trial = 1; ext.done = a => { const before = a.count, r = d0(a); if (a.count > before) warm(String(a.id).split(':')[0], 1); return r; }; } }
if (Q.depthCycle) { const c0 = Q.depthCycle; Q.depthCycle = (a, made, extra) => { const r = c0(a, made, extra); try { if (a && a.kind === 'alch' && made > 0) warm('magic', 1); } catch (e) {} return r; }; }
(Q.killHooks = Q.killHooks || []).push(() => { const st = Q.weaponStyle ? Q.weaponStyle() : 'melee'; warm(st, D.TRIAL.win); if (st !== 'magic' && Q.castSpell && Q.castSpell()) warm('magic', D.TRIAL.win); });
/* ---------- the odds ---------- */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hitChance = (acc, def) => clamp(acc > def ? 1 - (def + 2) / (2 * (acc + 1)) : acc / (2 * (def + 1)), .05, .95);
/* a fighter of level T in the gear of that level: the figures a hero of that level has in bought armour */
const oppAcc = T => (T + 8) * (64 + .9 * T), oppDef = T => (T + 8) * (64 + Math.min(158, 2.4 * T));
const holds = sk => { const t = D.TRIALS[sk]; return !t.weapon || (!!S().equip.weapon && Q.weaponStyle() === sk); };
/* [your chance each try, theirs (the circuit only)] */
Q.trialChances = (sk, rank) => { const T = D.TRIAL.levels[rank - 1], ps = Q.pstats();
  if (sk === 'melee') return [hitChance(ps.acc, oppDef(T)), hitChance(oppAcc(T), ps.defRoll)];
  if (sk === 'ranged') return [hitChance(ps.acc, oppDef(T) * D.TRIAL.target), 0];
  const L = Q.lvl('magic'); return [hitChance((L + 8) * (64 + .9 * L + (Q.bonus().mag || 0) / 2), oppDef(T) * D.TRIAL.target), 0]; };
const binom = (n, p) => { const out = [1]; for (let i = 0; i < n; i++) { out.push(0); for (let k = out.length - 1; k >= 0; k--) out[k] = out[k] * (1 - p) + (k ? out[k - 1] * p : 0); } return out; };
Q.trialOdds = (sk, rank) => { const [p, q] = Q.trialChances(sk, rank), n = D.TRIAL.tries, a = binom(n, p);
  if (sk !== 'melee') return a.slice(D.TRIAL.need).reduce((x, y) => x + y, 0);
  const b = binom(n, q); let w = 0; for (let i = 1; i <= n; i++) for (let j = 0; j < i; j++) w += a[i] * b[j]; return w; };
const oddsWord = o => { const pc = Math.round(o * 20) * 5; return pc <= 5 ? 'Under 10% to win' : pc >= 95 ? 'Over 90% to win' : `About ${pc}% to win`; };
/* why you cannot enter this rank now ('' if you can) */
Q.trialWhy = (sk, rank) => { const t = D.TRIALS[sk]; if (!t || rank < 1 || rank > 5) return 'No such rank.'; if (Q.forecasting) return 'Not in a forecast.'; if (Q.S.recoveryLeft > 0) return `Too battered for another ${Q.fmtTime(Q.S.recoveryLeft)}.`; if (!Q.skillUnlocked(sk)) return `Learn ${D.SK[sk].name} first.`;
  const z = Z(sk), T = D.TRIAL.levels[rank - 1]; if (rank > z.rank + 1) return `Win rank ${rank - 1} first.`; if (Q.lvl(sk) < T) return `Needs ${D.SK[sk].name} ${T}.`;
  if (!holds(sk)) return `Equip ${t.weapon} to enter.`; if (sk === 'magic' && !Q.spellKnown()) return 'Learn a spell first.';
  if (Q.fight) return 'Finish the fight first.'; if (z.prep < D.TRIAL.prep) return `Warm up first: ${z.prep} / ${D.TRIAL.prep}. ${t.warm}`; return ''; };
Q.trialXp = rank => { const T = D.TRIAL.levels[rank - 1]; return Math.round(((D.XPF[T + 1] || 0) - (D.XPF[T] || 0)) * D.TRIAL.xpShare); };
/* one go: twelve tries, settled now. `roll` is the test's own dice */
Q.trialGo = (sk, rank, roll) => { if (Q.trialWhy(sk, rank)) return null; const z = Z(sk), [p, q] = Q.trialChances(sk, rank), n = D.TRIAL.tries, rnd = roll || Math.random;
  const mine = Array.from({ length: n }, () => rnd() < p), theirs = sk === 'melee' ? Array.from({ length: n }, () => rnd() < q) : null;
  const a = mine.filter(Boolean).length, b = theirs ? theirs.filter(Boolean).length : 0, won = sk === 'melee' ? a > b : a >= D.TRIAL.need, score = sk === 'melee' ? a - b : a, first = won && rank > z.rank;
  const before = JSON.parse(JSON.stringify(S()));
  z.prep = 0; if (!(rank in z.best) || score > z.best[rank]) z.best[rank] = score;
  let xp = 0; const learned = [];
  if (first) { z.rank = rank; xp = Q.trialXp(rank); Q.addXp(sk, xp, { raw: true }); for (const ab of D.TRIAL_ABIL) if (ab.trial[0] === sk && ab.trial[1] === rank) learned.push(ab); }
  if (Q.save && Q.save() === false) { Q.S = before; Q.fxDirty && Q.fxDirty(); Q.toast && Q.toast('Could not save, so that go didn’t count.', true); return null; }
  if (won) { try { Q.qev && Q.qev('trialwin', sk, 1); if (rank === 5) Q.qev('trialtop', sk, 1); } catch (e) {} }
  if (Q.log) Q.log(`${D.TRIALS[sk].name}, ${D.TRIALS[sk].ranks[rank - 1].name}: ${won ? 'won' : 'lost'} ${sk === 'melee' ? `${a} touches to ${b}` : `${a} of ${n}`}.${learned.length ? ' You learn ' + learned.map(x => x.name).join(' and ') + '.' : ''}`, won ? 'good' : '');
  return { sk, rank, mine, theirs, a, b, won, first, xp, learned: learned.map(x => x.id) }; };
/* ---------- the page ---------- */
let sel = {};
const pips = (row, cls) => `<span class="tr-pips ${cls}" aria-hidden="true">${row.map(h => `<i class="${h ? 'hit' : ''}"></i>`).join('')}</span>`;
const LINES = { melee: { win: 'You bow, and so do they, and they ask you to show them that last one again.', lose: 'They’re very nice about it and show you what you did with your feet.', draw: 'Level on touches. The circuit doesn’t do draws, so the rank stays with them.' },
  ranged: { win: 'Somebody at the pie stall claps.', lose: 'The straw boss needs a new hat, but it’s still up.' }, magic: { win: 'The examiners write something down and nod.', lose: 'One of the examiners puts out a small fire on their sleeve and moves you to the next question.' } };
const resultSheet = r => { const t = D.TRIALS[r.sk], rk = t.ranks[r.rank - 1], n = D.TRIAL.tries, draw = r.sk === 'melee' && r.a === r.b;
  const tally = r.sk === 'melee' ? `${r.a} touches to ${r.b}` : `${r.a} of ${n}${r.sk === 'ranged' ? ' in the gold' : ' clean'}`;
  const got = r.first ? `<div class="tr-got"><span class="chip good">${ico(r.sk)}+${fmt(r.xp)} ${esc(D.SK[r.sk].name)} XP</span>${r.learned.map(id => `<span class="chip good">${ico(D.AB[id].ic)}New ability: ${esc(D.AB[id].name)}</span>`).join('')}</div>${r.learned.map(id => `<p class="sm">${esc(D.AB[id].name)}: ${esc(D.AB[id].text)}. Slot it under Abilities on the Combat page.</p>`).join('')}` : r.won ? '<p class="sm dim">You hold this rank already, so this one was for practice.</p>' : `<p class="sm dim">${esc(t.warm)} Twenty warm-ups earn another go.</p>`;
  return `<div class="tr-result ${r.won ? 'won' : 'lost'}"><p class="tr-verdict"><b>${r.won ? 'Won' : draw ? 'Drawn' : 'Lost'}</b>, ${tally}</p>
    <div class="tr-rows"><div><small class="k">You</small>${pips(r.mine, 'me')}</div>${r.theirs ? `<div><small class="k">${esc(rk.name)}</small>${pips(r.theirs, 'them')}</div>` : ''}</div>
    <p>${esc(r.won ? LINES[r.sk].win : draw ? LINES[r.sk].draw : LINES[r.sk].lose)}</p>${got}${r.first && Q.trialStoryHtml ? Q.trialStoryHtml(r.sk, r.rank) : ''}</div>`; };
Q.trialPanel = sk => { const t = D.TRIALS[sk], z = Z(sk), L = Q.lvl(sk); let cur = sel[sk]; if (!(cur >= 1 && cur <= 5)) cur = sel[sk] = Math.min(5, z.rank + 1);
  const state = i => i <= z.rank ? 'won' : i === z.rank + 1 && L >= D.TRIAL.levels[i - 1] ? 'open' : 'locked';
  const cards = t.ranks.map((rk, n) => { const i = n + 1, s = state(i), T = D.TRIAL.levels[n], ab = D.TRIAL_ABIL.find(a => a.trial[0] === sk && a.trial[1] === i);
    const cap = s === 'won' ? `Won${i in z.best ? `, best ${sk === 'melee' ? (z.best[i] > 0 ? '+' : '') + z.best[i] : z.best[i] + ' of ' + D.TRIAL.tries}` : ''}` : s === 'open' ? oddsWord(Q.trialOdds(sk, i)) : L < T ? `${ico('lock')}Lv ${T}` : `${ico('lock')}Win rank ${i - 1}`;
    return `<button type="button" class="illustrated-card art-card tr-card ${s} ${i === cur ? 'selected' : ''}" data-do="trialpick" data-a="${sk}" data-b="${i}" aria-pressed="${i === cur}"><span class="tr-rank">${s === 'won' ? ico('trophy') : ''}Rank ${i}</span><b>${esc(rk.name)}</b><small>${cap}</small>${ab ? `<small class="tr-teach">${s === 'won' ? 'Learned' : 'Teaches'}: ${esc(ab.name)}</small>` : ''}</button>`; }).join('');
  const rk = t.ranks[cur - 1], T = D.TRIAL.levels[cur - 1], s = state(cur), why = Q.trialWhy(sk, cur), ab = D.TRIAL_ABIL.find(a => a.trial[0] === sk && a.trial[1] === cur), [p, q] = Q.trialChances(sk, cur), pc = x => Math.round(x * 100) + '%';
  const figures = s === 'locked' && L < T ? '' : sk === 'melee' ? `<p class="sm">You land ${pc(p)} of your attacks. They land ${pc(q)} of theirs.</p>` : `<p class="sm">You ${sk === 'ranged' ? 'hit the gold' : 'get a working clean'} ${pc(p)} of the time. You need ${D.TRIAL.need} of ${D.TRIAL.tries}.</p>`;
  const reward = s === 'won' ? '' : `<p class="sm">First win: ${fmt(Q.trialXp(cur))} ${esc(D.SK[sk].name)} XP${ab ? ` and the ability ${esc(ab.name)} (${esc(ab.text)})` : ''}.</p>`;
  const prep = `<div class="tr-prep" data-tip="text:${esc(t.warm)} A drill or a cast is one warm-up, a fight won is ${D.TRIAL.win}. A go uses them all."><small class="k">Warm-ups</small><span class="bar"><i style="width:${Math.round(z.prep / D.TRIAL.prep * 100)}%"></i></span><b class="mono">${z.prep} / ${D.TRIAL.prep}</b></div>`;
  return `<div class="arts-page tr-page"><section class="panel arts-focus tr-focus"><div class="arts-portrait" aria-hidden="true">${Q.artImage('skill',sk,64)}</div><span class="k">Rank ${cur}</span><h2 data-tip="text:${esc(t.how)}">${esc(rk.name)}</h2><p>${esc(rk.text)}</p>${figures}${reward}${s === 'won' && Q.trialStoryHtml ? Q.trialStoryHtml(sk, cur) : ''}${prep}
    <button class="btn primary tr-go" data-do="trialgo" data-a="${sk}" data-b="${cur}" ${why ? 'disabled' : ''}>${esc(t.verb)}${why ? '' : `, ${oddsWord(Q.trialOdds(sk, cur)).toLowerCase()}`}</button>${why ? `<small class="warn tr-why">${esc(why)}</small>` : ''}</section>
  <section class="panel arts-book"><div class="illustrated-choices arts-grid tr-grid">${cards}</div></section></div>`; };
UI.DO = UI.DO || {};
UI.DO.trialpick = (sk, i) => { sel[sk] = Number(i); UI.render && UI.render(false); };
UI.DO.trialgo = (sk, i) => { const r = Q.trialGo(sk, Number(i)); if (!r) { const why = Q.trialWhy(sk, Number(i)); if (why && Q.toast) Q.toast(why, true); return; }
  Q.sfx && Q.sfx(r.won ? (r.first ? 'perk' : 'craft') : 'miss'); if (r.first) sel[sk] = Math.min(5, r.rank + 1);
  UI.render && UI.render(false); UI.renderHud && UI.renderHud();
  Q.modal({ title: `${D.TRIALS[sk].name}, ${D.TRIALS[sk].ranks[r.rank - 1].name}`, body: resultSheet(r) }); };
UI.trialTabName = sk => D.TRIALS[sk] ? D.TRIALS[sk].name : '';
})();
