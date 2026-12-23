/* Idlewick: seven more legendary finds (owner, 4 Dec 2026: "Add seven, Muse's numbers"). Scholarship, Beastmastery,
   Melee, Ranged, Magic and Athleticism each hide one, and Defence and Health share the old fighter's. No method, no
   weather and no lead quest: from level 80 every finished action in the skill (a study, a session or capture try, a
   lap, a creature beaten with that kind of weapon; any win for the old fighter's) is a 1 in 2,000 chance, and a count
   you can see guarantees it by 2,500. Found once; the museum's Lucky finds wing takes it like every legend (it is a
   D.DEPTH_RARE entry, so its art, its museum entry and its donate button come from js/depth.js). Saved in
   S.depth.legendCount = { id: actions so far }. Never in a forecast. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || (DQ.ui = {}), S = () => DQ.S;
const esc = DQ.esc || (s => String(s)), fmt = n => Number(n).toLocaleString('en-GB');
D.LEGEND7 = { chance: 1 / 2000, pity: 2500, lvl: 80 };
const L = (key, skills, art, id, name, per, text) => ({ key, skills, art, id, name, per, text });
D.LEGENDS7 = [
  L('research', ['research'], 'research', 'legend_research', 'The index nobody finished', 'study', 'Volume one of an index to everything. It goes from “Aardvark” to “Abbot”.'),
  L('beastmastery', ['beastmastery'], 'beastmastery', 'legend_beastmastery', 'The first collar', 'session', 'Too small for anything you’ve caught. It’s been chewed all the way round, and mended.'),
  L('melee', ['melee'], 'melee', 'legend_melee', 'Champion’s knuckle wrap', 'win', 'Stiff with a hundred years of somebody else’s sweat. It’ll need a wash.'),
  L('ranged', ['ranged'], 'ranged', 'legend_ranged', 'The arrow that came back', 'win', 'You shot it years ago and never found it. This morning it was in the middle of the target, with moss on.'),
  L('magic', ['magic'], 'magic', 'legend_magic', 'A spark that wouldn’t go out', 'win', 'It’s been burning in that jar for longer than anybody has been looking after the jar. Don’t shake it.'),
  L('athletics', ['athletics'], 'athletics', 'legend_athletics', 'Founder’s lap stone', 'lap', 'The first runner carried it on every lap. It’s a perfectly ordinary pebble with a thumb mark worn in it.'),
  L('veteran', ['defence', 'hitpoints'], 'defence', 'legend_veteran', 'The dented tankard', 'win', 'It turned a blade once. There are nine of these about, and this is the one with the dent.')
].filter(x => x.skills.every(sk => D.SK[sk]));   /* a skill that is not in this build hides nothing */
const BY = {}; for (const x of D.LEGENDS7) BY[x.key] = x;
for (const x of D.LEGENDS7) {
  if (!D.ITEMS[x.id]) D.ITEMS[x.id] = { id: x.id, name: x.name, type: 'curio', ic: 'star', col: '#c8a0ff', val: 2500, buy: 0, rare: true, desc: x.text, depthLegend: x.art, legend7: x.key };
  if (D.DEPTH_RARE) D.DEPTH_RARE[x.id] = { item: x.id, spot: null, skill: x.art, legend: true };
}
const Z = () => { const z = DQ.depthState(); if (!z.legendCount || typeof z.legendCount !== 'object' || Array.isArray(z.legendCount)) z.legendCount = {}; return z; };
(DQ.saveChecks = DQ.saveChecks || []).push(st => { const z = st.depth; if (!z || typeof z !== 'object') return; const c = z.legendCount;
  if (!c || typeof c !== 'object' || Array.isArray(c)) { z.legendCount = {}; return; }
  for (const k of Object.keys(c)) { const x = D.LEGENDS7.find(y => y.id === k), old = !x && D.DEPTH_RARE && D.DEPTH_RARE[k] && D.DEPTH_RARE[k].legend; /* the older legends count their tries here too */ if (!x && !old) delete c[k]; else c[k] = Math.max(0, Math.min(x ? D.LEGEND7.pity : D.DEPTH_LEGEND_GUARANTEE || 2500, Math.floor(Number(c[k]) || 0))); } });
const open = x => x.skills.every(sk => D.SK[sk] && (!DQ.skillUnlocked || DQ.skillUnlocked(sk)) && DQ.lvl(sk) >= D.LEGEND7.lvl);
DQ.legend7Open = key => !!BY[key] && open(BY[key]);
DQ.legend7Found = key => !!BY[key] && !!Z().found[BY[key].id];
DQ.legend7Count = key => (BY[key] && Z().legendCount[BY[key].id]) || 0;
const silent = () => DQ.sim && DQ.sim.on;
/* one finished action: count it, roll, and at the count's end hand it over */
DQ.legend7Tick = key => { const x = BY[key]; if (!x || DQ.forecasting || !S() || !open(x)) return false; const z = Z(); if (z.found[x.id]) return false;
  const n = z.legendCount[x.id] = Math.min(D.LEGEND7.pity, (z.legendCount[x.id] || 0) + 1);
  DQ.depthAwayLegend && DQ.depthAwayLegend(x.id, x.art);
  if (n < D.LEGEND7.pity && !(DQ.chance && DQ.chance(D.LEGEND7.chance))) return false;
  DQ.depthAwayLegend && DQ.depthAwayLegend(x.id, x.art, x.name);
  DQ.give(x.id, 1); z.found[x.id] = { t: Date.now(), town: S().town }; delete z.legendCount[x.id];
  if (DQ.log) DQ.log(`A legendary find: ${x.name}!`, 'quest');
  if (!silent() && DQ.notify) DQ.notify({ key: 'depthlegend:' + x.key, art: { kind: 'item', id: x.id }, kind: 'unlock', icon: 'star', col: '#c8a0ff', title: 'Legendary find!', text: x.name + '. The museum would love it.', ttl: 14000, burst: true, sound: false, action: { label: 'Backpack', fn: () => DQ.go && DQ.go('character') } });
  return true; };
/* studies, sessions, capture tries and laps finish through the depth cycle; fights through the kill hooks */
if (DQ.depthCycle) { const c0 = DQ.depthCycle; DQ.depthCycle = (a, made, extra) => { const r = c0(a, made, extra);
  try { if (a && made > 0 && !DQ.forecasting) { const sk = (extra && extra.sk) || (DQ.actSkill && DQ.actSkill(a)); if (sk === 'research' || sk === 'beastmastery' || sk === 'athletics') DQ.legend7Tick(sk); } } catch (e) {}
  return r; }; }
(DQ.killHooks = DQ.killHooks || []).push(() => { const st = DQ.weaponStyle ? DQ.weaponStyle() : 'melee'; if (BY[st]) DQ.legend7Tick(st); DQ.legend7Tick('veteran'); });
/* the level that opens each is announced like any unlock */
const unl = (sk, text) => { if (!D.UNL || !D.SK[sk]) return; ((D.UNL[sk] = D.UNL[sk] || {})[D.LEGEND7.lvl] = D.UNL[sk][D.LEGEND7.lvl] || []).push(text); };
const PER = { study: 'study', session: 'capture try', win: 'win', lap: 'lap' };
const WITH = { melee: 'a melee weapon', ranged: 'a bow, crossbow or knives', magic: 'a staff or wand' };
for (const x of D.LEGENDS7) for (const sk of x.skills) unl(sk, x.key === 'veteran' ? 'A legendary find: every win is a 0.05% chance once Defence and Health reach 80' : `A legendary find: every ${PER[x.per]}${WITH[x.key] ? ` with ${WITH[x.key]}` : ''} is a 0.05% chance`);
/* the count you can see: a chip on the skill's page, and the old fighter's on the board sheet */
const pic = id => `<span class="activity-item-art dp-ipic" style="--art-size:32px">${DQ.itemIco ? DQ.itemIco(D.ITEMS[id]).replace(/data-tip="[^"]*"/, '') : ''}</span>`;
UI.legend7Chip = key => { const x = BY[key]; if (!x || !S() || !open(x)) return ''; const got = DQ.legend7Found(key), n = DQ.legend7Count(key), P = D.LEGEND7.pity, word = x.per === 'win' ? (key === 'veteran' ? 'wins' : `${D.SK[key].name} wins`) : x.per === 'study' ? 'studies' : x.per === 'lap' ? 'laps' : 'sessions';
  return got ? `<span class="dp-chip dp-leg got l7" data-dpk="legend7" data-tip="text:${esc(x.name)}, found">${pic(x.id)}<b>${key === 'veteran' ? 'Old fighter’s legend' : 'Legend'} found</b></span>`
    : `<span class="dp-chip dp-leg on l7" data-dpk="legend7" data-tip="text:${esc(`A legendary find hides in ${key === 'veteran' ? 'every fight you win' : 'this skill'}. Each ${PER[x.per]} is a 0.05% chance, and it is yours by ${fmt(P)} ${word} at the latest.`)}">${DQ.ico ? DQ.ico('star') : ''}<b>${key === 'veteran' ? 'Old fighter’s legend' : 'Legend'} ${fmt(n)} / ${fmt(P)} ${esc(word)}</b></span>`; };
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { const h = b0(sk, key, o); if (o.part === 'choices' || !BY[sk]) return h;
  const chips = UI.legend7Chip(sk) + (sk === 'melee' || sk === 'ranged' || sk === 'magic' ? UI.legend7Chip('veteran') : ''); if (!chips) return h;
  const at = h.indexOf('<div class="dp-row">'); if (at >= 0) return h.slice(0, at + 20) + chips + h.slice(at + 20);
  return `<div class="depth ${o.cls || ''}" data-skill="${sk}"><div class="dp-row">${chips}</div></div>`; }; }
})();
