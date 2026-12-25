/* Idlewick: what a skill's own level gives (owner, 24 and 25 Dec 2026, docs/layer-audit-2026-12-24.md).
   Every skill has one steady gain that grows evenly with its level (D.STEADY): what the small named perks used to add up
   to by 99, in one line on the skill's page instead of a name every few levels. The new things to do, make and catch are
   the skill's own (js/depth.js and the files it names). Effects are small and data-driven. Economy evidence:
   docs/evidence-2026-12.md. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || {}, S = () => DQ.S;
const chance = p => Math.random() < p;

/* what each skill's level adds up to by 99, growing evenly from nothing at level 1 */
D.STEADY = {
  fishing: { dbl: .05, find: .05 }, woodcutting: { dbl: .06, find: .15, speed: .02 }, mining: { dbl: .06, find: .15 }, thieving: { coin: .03 },
  farming: { grow: .14, animal: .06, xp: .06 }, hunting: { study: .3, xp: .06, coin: .009 },
  cooking: { burn: .03 }, smithing: { speed: .04, dbl: .01 }, crafting: { speed: .03 }, carpentry: { dbl: .07, speed: .04 }, herbalism: { brew: .27, grow: .05, xp: .1 }, enchanting: { dmg: .02, dr: .012 },
  research: { rate: .22, xpAll: .04 }, sailing: { speed: .07, coin: .02 }, exploration: { find: .24, xpAll: .012, coin: .012 }, beastmastery: { xp: .17, animal: .03 }, athletics: { speed: .1, xp: .06 },
  melee: { xp: .08 }, ranged: { xp: .08 }, magic: { xp: .1 }, defence: { xp: .05 }, hitpoints: { regen: .6, xp: .09 } };
const DBL_NOUN = { fishing: 'a double catch', woodcutting: 'double logs', mining: 'double ore', farming: 'a double harvest', thieving: 'double coins', hunting: 'double drops', cooking: 'double dishes', smithing: 'double pieces', crafting: 'double pieces', carpentry: 'double pieces', herbalism: 'a double brew', sailing: 'double loot', exploration: 'double finds' };
const pct = v => { const n = Math.round(v * 1000) / 10; return (Number.isInteger(n) ? n : n.toFixed(1)) + '%'; };
DQ.perkText = (fx, sk) => Object.entries(fx).map(([k, v]) => {
  const n = D.SK[sk] ? D.SK[sk].name : '';
  return { xp: `${n} XP +${pct(v)}`, speed: `${n} ${pct(v)} faster`, dbl: `Chance of ${DBL_NOUN[sk] || 'a double yield'} +${pct(v)}`, find: `Chance of a lucky find +${pct(v)}`, coin: `Coins +${pct(v)}`, grow: `Crops grow ${pct(v)} faster`, animal: `Animals produce +${pct(v)}`, burn: `Burnt food −${pct(v)}`, heal: `Food heals +${pct(v)}`, regen: `Health regen +${pct(v)}`, dr: `Damage taken −${pct(v)}`, dmg: `Damage +${pct(v)}`, study: `Creature field guide +${pct(v)}`, xpAll: `XP in every skill +${pct(v)}`, rate: `Study speed +${pct(v)}`, brew: `Chance of a double brew +${pct(v)}` }[k] || `${k} +${pct(v)}`;
}).map((w, i) => i && !/^[A-Z]{2}/.test(w) && !Object.values(D.SK).some(x => x.name === w.split(' ')[0]) ? w[0].toLowerCase() + w.slice(1) : w).join(', ');

/* Scholarship's real level gates belong in its unlock list too */
const unl = (sk, l, name) => { const lv = D.UNL[sk] = D.UNL[sk] || {}; (lv[l] = lv[l] || []).includes(name) || lv[l].push(name); };
(D.SCHOLAR_TIER || []).forEach((l, i) => { if (l > 1) unl('research', l, `Tier ${['', 'I', 'II', 'III', 'IV'][i]} studies`); });
unl('research', 20, 'Second study slot');

/* what a skill's level gives now; cached by level */
const cache = {};
DQ.skillPerkFx = sk => {
  const L = DQ.skillUnlocked && !DQ.skillUnlocked(sk) ? 0 : DQ.lvl(sk), c = cache[sk];
  if (c && c.L === L) return c.fx;
  const fx = {};
  if (D.STEADY[sk] && L > 1) for (const [k, v] of Object.entries(D.STEADY[sk])) fx[k] = v * Math.min(98, L - 1) / 98;
  cache[sk] = { L, fx }; return fx;
};
const own = (sk, k) => DQ.skillPerkFx(sk)[k] || 0;
const GLOBAL = ['find', 'coin', 'grow', 'animal', 'burn', 'heal', 'regen', 'dr', 'dmg', 'study', 'xpAll'];

/* plug into the existing effect hooks */
const xp0 = DQ.extraXp; DQ.extraXp = sk => (xp0 ? xp0(sk) : 1) + own(sk, 'xp');
const sp0 = DQ.extraSpeed; DQ.extraSpeed = sk => (sp0 ? sp0(sk) : 0) + own(sk, 'speed');
const dbl0 = DQ.dblChance; DQ.dblChance = sk => dbl0(sk) + own(sk, 'dbl');
const fx0 = DQ.fx;
DQ.fx = () => { const f = fx0(); if (!f._skillPerks) { f._skillPerks = true; for (const sk of Object.keys(D.STEADY)) { const p = DQ.skillPerkFx(sk); for (const k of GLOBAL) if (p[k]) f[k] = (f[k] || 0) + p[k]; } } return f; };
DQ.on && DQ.on('lvl', () => DQ.fxDirty && DQ.fxDirty());
DQ.researchRate = () => 1 + own('research', 'rate');
const brew0 = DQ.brew;
if (brew0) DQ.brew = id => { const ok = brew0(id); if (ok && chance(own('herbalism', 'brew'))) { DQ.give(id, 1); if (!DQ.sim.on) DQ.toast(`There was enough left for a second ${(D.ITEMS[id] || { name: 'potion' }).name.toLowerCase()}`); } return ok; };

/* ---------- the skill page says what is next, and how often a go turns out lucky (js/depth.js) ---------- */
const luckPct = sk => pct(DQ.luckChance(sk));
UI.floLine = sk => DQ.luckChance(sk) ? `<span class="flo-chance" title="${DQ.esc(DQ.luckTip(sk))}">${luckPct(sk)} chance of ${DQ.esc(DQ.luckWord(sk))}</span>` : '';
/* the next level's perks in sentences, for tooltips (owner, 12 Dec 2026: natural language; js/plain_words.js) */
const nextSay = nx => { const sh = UI.unlockShort ? UI.unlockShort(nx) : ''; if (!sh) return ''; const all = UI.unlockParts(nx);
  return `At ${D.SK[nx.sk] ? D.SK[nx.sk].name + ' ' : ''}level ${nx.lvl}: ${DQ.perkSay ? all.map(x => DQ.perkSay(x, nx.sk)).join(' ') : sh}`; };
const fxSay = (fx, sk) => { const t = DQ.perkText(fx, sk); return DQ.statSay ? (s => s[0].toUpperCase() + s.slice(1) + '.')(DQ.statSay(t, sk)) : t; };
UI.goalLine = sk => { const nx = UI.nextUnlock && UI.nextUnlock(sk); if (!nx) return ''; const short = UI.unlockBrief ? UI.unlockBrief(nx) : UI.unlockShort ? UI.unlockShort(nx) : nx.what;
  return `<button class="sk-goal" data-do="perktrack" data-a="${sk}" title="${DQ.esc(nextSay(nx) || `${D.SK[sk].name} level ${nx.lvl}`)}"><span>Next at Lv ${nx.lvl}</span>${short ? ` <b>${DQ.esc(short)}</b>` : ''}</button>`; };
/* what the skill's level gives now, the lucky extra, and what it opens as it grows (reference detail, so a pop-up) */
UI.DO = UI.DO || {};
UI.DO.perktrack = sk => {
  const s = D.SK[sk], now = UI.perkSum ? UI.perkSum(sk) : DQ.skillPerkFx(sk) /* the same sum the skill's page shows (js/activity_refine.js) */, milestones = D.NONCOMBAT_LADDERS?.[sk];
  const luck = DQ.luckChance(sk) ? `<p class="pk-flo">${DQ.esc(DQ.luckTip(sk))}.</p>` : '';
  const ladder = milestones ? '<h3>Skill milestones</h3><ol class="skill-depth-path">'+milestones.map(step =>
    '<li class="'+(step.bespoke?'skill-decision':'')+'"><small>Lv '+step.lvl+'</small><b>'+DQ.esc(step.name)+'</b><span>'+DQ.esc(step.text)+'</span></li>'
  ).join('')+'</ol>' : '';
  DQ.modal({ title: `${s.name} perks`, wide: true, body: `${ladder}<p class="pk-now">${Object.keys(now).length ? `Your perks so far: ${DQ.esc(fxSay(now, sk).replace(/^You/, 'you'))} ${DQ.lvl(sk) < 99 ? 'They grow a little with every level.' : ''}` : 'No perks yet. They start at level 2 and grow a little with every level.'}</p>${luck}` });
};
if (UI && UI.skillHero) {
  const hero0 = UI.skillHero;
  UI.skillHero = (sk, extra = '') => {
    const h = hero0(sk, extra), i = h.lastIndexOf('</section>'), nx = UI.nextUnlock && UI.nextUnlock(sk), luck = DQ.luckChance(sk);
    if (i < 0 || (!nx && !luck)) return h;
    const next = nx ? `<button class="sh-next-btn" data-do="perktrack" data-a="${sk}"${nextSay(nx) ? ` data-tip="text:${DQ.esc(nextSay(nx))}"` : ''}><span class="sh-next-k">Next at Lv ${nx.lvl}</span>${(s => s ? ` <b>${DQ.esc(s)}</b>` : '')(UI.unlockBrief ? UI.unlockBrief(nx) : UI.unlockShort ? UI.unlockShort(nx) : '')}</button>` : '';
    const flo = luck ? `<span class="sh-flo" title="${DQ.esc(DQ.luckTip(sk))}">${luckPct(sk)} chance of ${DQ.esc(DQ.luckWord(sk))}</span>` : '';
    return h.slice(0, i) + `<div class="sh-next">${next}${flo}</div>` + h.slice(i);
  };
}
})();
