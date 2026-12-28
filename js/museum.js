/* The museum (Dec 2026, World Life): the field guide's collection hub. Five wings, each a list of things met, tamed,
   found or beaten. An entry is recorded once, the first time its condition is true (S.museum.got[key] = when), so it
   can never unlock twice; a finished wing gives one small permanent bonus (S.museum.wings). Everything is data:
   D.WINGS. Entries are read from what the save already knows, so nothing here can be granted for free. */
(() => {
const DQ = window.DQ, D = DQ.data, S = () => DQ.S;
const lore = id => { const L = (D.LORE || {})[id]; return L ? (L.note || '').split('. ')[0] + '.' : ''; };
const held = id => DQ.have(id) > 0 || ((S().bank || {})[id] || 0) > 0;
D.WINGS = [
  { id: 'creatures', name: 'Hall of Creatures', bonus: { xpAll: .01 }, gives: 'XP in every skill +1%',
    /* animals that have left the one hunting ground (26 Nov 2026) only count once you have caught one */
    /* each creature's entry asks for one of its own drops, given from the pack (owner, 21 Dec 2026, polish sweep decision
       24: "Donate one drop each", "Its most common own drop"); one with no drop of its own fills on the first defeat */
    entries: () => D.MONLIST.filter(m => !m.boss && !m.mini && (!DQ.animalListed || DQ.animalListed(m))).map(m => ({ key: 'c:' + m.id, name: m.name, text: lore(m.id), mon: m.id, have: () => (S().beast.kills[m.id] || 0) > 0 && (!DQ.hallDrop(m.id) || DQ.hallGiven(m.id)) })) },
  { id: 'beasts', name: 'The Menagerie', bonus: { coin: .02 }, gives: 'Coins +2%',
    entries: () => (DQ.collectiblePets ? DQ.collectiblePets() : D.PETS).flatMap(p => [{ key: 'b:' + p.id, name: p.name, text: p.text, pet: p.id, have: () => !!S().pets.owned[p.id] }]
      .concat((D.BEAST_SPECIES || {})[p.id] ? [{ key: 'e:' + p.id, name: D.BEAST_SPECIES[p.id].evolution, text: `${p.name}, at Bond 10.`, pet: p.id, evolved: true, have: () => !!(S().pets.owned[p.id] && S().pets.owned[p.id].evolved) }] : [])) },
  { id: 'relics', name: 'Relic Room', bonus: { find: .02 }, gives: 'Chance of a lucky find +2%',
    entries: () => Object.values(D.ITEMS).filter(it => it.type === 'relic').map(it => ({ key: 'r:' + it.id, name: it.name, text: it.desc || '', item: it.id, have: () => held(it.id) || Object.entries(D.PROJECTS || {}).some(([pid, p]) => p.relic === it.id && S().projects[pid]) })) },
  { id: 'trophies', name: 'Trophy Hall', bonus: { dmg: .01 }, gives: 'Damage +1%',
    entries: () => D.MONLIST.filter(m => (m.boss || m.mini) && !m.champ).sort((a, b) => a.cl - b.cl).map(m => ({ key: 't:' + m.id, name: m.name, text: (m.mini && m.mini.won) || lore(m.id), mon: m.id, tower: !!m.tower, have: () => (S().beast.kills[m.id] || 0) > 0 })) },
  { id: 'curios', name: 'Curiosities', bonus: { speedAll: .01 }, gives: 'Every task 1% faster',
    entries: () => (D.CURIOS || []).map(c => ({ key: 'x:' + c.id, name: c.name, text: c.text, ic: c.ic, art: k => (DQ.curioUrl ? DQ.curioUrl(c.id, k) : ''), have: () => !!((S().museum || {}).curios || {})[c.id] })) },
];
/* odd things that turn up at work (js/stray_finds.js), and the first hidden recipe (js/secret_recipes.js) */
D.CURIOS = [
  { id: 'star', name: 'A fallen star', ic: 'gem', text: 'Still warm, and a lot heavier than it looks.' },
  { id: 'traveller', name: 'A stranger’s map', ic: 'map', text: 'Most of the coast is on the wrong side. They’ve signed it, too.' },
  { id: 'bandits', name: 'The toll board', ic: 'sword', text: 'There’s a different toll on each side.' },
  { id: 'raid', name: 'A bent gate bar', ic: 'attack', text: 'It held. Mostly.' },
  { id: 'merchant', name: 'The mule’s bell', ic: 'shop', text: 'The mule has a new one.' },
  { id: 'festival', name: 'Festival ribbon', ic: 'star', text: 'Everybody danced, the smith included.' },
  { id: 'recipes', name: 'A cook’s secret', ic: 'book', text: 'The first recipe that nobody sold you.' },
];
/* the Hall of Creatures' wish: the creature's most likely drop that is a material, never coins, a container, gear or a
   named weapon; one under a 5% chance asks for nothing, so no entry is a long grind */
const NOT_WANTED = new Set(['coin_pouch', 'treasure_chest', 'coins']);
const wantCache = {};
DQ.hallDrop = id => { if (id in wantCache) return wantCache[id]; const m = D.MON[id]; let best = null;
  for (const [iid, , p] of (m && m.drops) || []) { const it = D.ITEMS[iid]; if (!it || NOT_WANTED.has(iid) || it.slot || it.unique || it.type === 'gear' || it.type === 'ammo' || it.type === 'container' || p < .05) continue;
    if (!best || p > best.p) best = { id: iid, p }; }
  return (wantCache[id] = best); };
DQ.hallGiven = id => !!(M().gifts || {})[id];
/* give the drop: one from the pack (or the bank), recorded and saved together or not at all */
DQ.museumGive = id => { const want = DQ.hallDrop(id); if (DQ.forecasting || !want || DQ.hallGiven(id) || !(S().beast.kills[id] > 0) || DQ.have(want.id) < 1) return false;
  const before = JSON.parse(JSON.stringify(S())); DQ.take(want.id, 1); M().gifts[id] = Date.now(); DQ.museumScan();
  if (DQ.save && !DQ.save()) { DQ.S = before; DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; return false; }
  return true; };
const M = () => { const st = S(); if (!st.museum || typeof st.museum !== 'object') st.museum = { got: {}, wings: {}, curios: {}, gifts: {} }; st.museum.got = st.museum.got || {}; st.museum.wings = st.museum.wings || {}; st.museum.curios = st.museum.curios || {}; if (!st.museum.gifts || typeof st.museum.gifts !== 'object' || Array.isArray(st.museum.gifts)) st.museum.gifts = {}; return st.museum; };
DQ.museumCurio = id => { if (DQ.forecasting || !(D.CURIOS || []).some(c => c.id === id)) return false; if (M().curios[id]) return false; M().curios[id] = Date.now(); DQ.museumScan(); return true; };
DQ.museumHas = key => !!M().got[key];
DQ.museumWing = id => !!M().wings[id];
/* record whatever has newly become true. quiet: say nothing (first run on an old save, or catching up after time away) */
DQ.museumScan = (o = {}) => {
  if (DQ.forecasting || !DQ.S || !DQ.S.beast) return []; const first = !S().museum, mu = M(), fresh = [], quiet = o.quiet || first || (DQ.sim && DQ.sim.on);
  for (const w of D.WINGS) { const list = w.entries(); let all = list.length > 0;
    for (const e of list) { if (mu.got[e.key]) continue; if (e.have()) { mu.got[e.key] = Date.now(); fresh.push({ wing: w, entry: e }); } else all = false; }
    if (all && !mu.wings[w.id]) { mu.wings[w.id] = Date.now(); if (DQ.fxDirty) DQ.fxDirty();
      if (!quiet) DQ.notify({ kind: 'unlock', key: 'wing:' + w.id, icon: 'museum', col: '#f3d58a', title: `${w.name} complete`, text: `${w.gives}, for good.`, sound: 'gem', burst: true, ttl: 12000 });
      if (DQ.journal) DQ.journal('museum', `${w.name} complete: ${w.gives}.`, 'museum'); } }
  if (fresh.length && !quiet) { const f = fresh[0]; DQ.notify({ kind: 'info', key: 'museum', icon: 'museum', col: '#f3d58a', title: `Museum: ${f.entry.name}`, text: fresh.length > 1 ? `and ${fresh.length - 1} more, in the ${f.wing.name}.` : `New in the ${f.wing.name}.`, sound: false, ttl: 6000, action: { label: 'Open the Museum', fn: () => DQ.go('museum') } }); }
  if (fresh.length && DQ.fxDirty) DQ.fxDirty();
  return fresh;
};
/* wing bonuses */
const fx0 = DQ.fx;
DQ.fx = () => { const f = fx0(); if (!f._museum) { f._museum = true; const got = (S().museum || {}).wings || {}; for (const w of D.WINGS) if (got[w.id]) for (const [k, v] of Object.entries(w.bonus)) f[k] = (f[k] || 0) + v; } return f; };
DQ.museumProgress = () => D.WINGS.map(w => { const list = w.entries(); return { wing: w, list, got: list.filter(e => DQ.museumHas(e.key)).length, total: list.length, done: DQ.museumWing(w.id) }; });
})();
