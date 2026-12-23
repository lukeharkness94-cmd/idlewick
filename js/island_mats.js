/* Island-only materials (polish sweep decision 27; owner, 21 Dec 2026: "Island-only late materials", "Masterwork II–III
   and town improvements"). Each late voyage brings home one material found nowhere else: storm glass from Storm Spire,
   cloud silk from Cloud Shoal, crown coral from the Sunken Crown and edge pearls from World's Edge. Masterwork II asks for
   crown coral and Masterwork III for edge pearls (js/custom_weapons.js Q.mwCost); a town's fountain or well asks for storm
   glass and its market roof for cloud silk (js/town_improve.js Q.townImpCost), more the later the town. Drawings in
   js/pixel_island_mats.js. Leaving this file out leaves voyages, the masterwork and the improvements as they were.
   tests/island-mats.cjs. */
(() => {
const Q = window.DQ, D = Q.data;
D.ISLAND_MATS = [
  { id: 'storm_glass', name: 'Storm glass', voyage: 'storm_spire', col: '#9ad0ff', ic: 'gem', val: 180, desc: 'Sand the lightning hit, fused into a twisted tube. It still hums if you hold it to your ear.' },
  { id: 'cloud_silk', name: 'Cloud silk', voyage: 'cloud_shoal', col: '#e8eef8', ic: 'cloth', val: 220, desc: 'Combed off the shoal at dawn and wound on a stick. Weighs about as much as a rumour.' },
  { id: 'crown_coral', name: 'Crown coral', voyage: 'sunken_crown', col: '#e0584a', ic: 'gem', val: 320, desc: 'Coral that grew over the drowned palace’s gilding and kept some of it.' },
  { id: 'edge_pearl', name: 'Edge pearl', voyage: 'worlds_edge', col: '#3a4a8a', ic: 'gem', val: 480, desc: 'A pearl as dark as the sea past the map, with a star in it that moves when you don’t look.' }
];
D.ISLAND_MAT_DROP = { chance: .4, n: [1, 2] };
for (const m of D.ISLAND_MATS) {
  if (!D.ITEMS[m.id]) D.ITEMS[m.id] = { id: m.id, name: m.name, type: 'resource', ic: m.ic, col: m.col, val: m.val, buy: 0, desc: m.desc, island: m.voyage };
  const v = D.VOYAGE && D.VOYAGE[m.voyage]; if (v && !v.loot.some(x => x[0] === m.id)) v.loot.push([m.id, [...D.ISLAND_MAT_DROP.n], D.ISLAND_MAT_DROP.chance]);
}
/* what each asks for: Masterwork II and III by tier, the fountain and the market roof by the town's place on the map */
D.ISLAND_COST = { mw: { 2: { crown_coral: 2 }, 3: { edge_pearl: 2 } }, imp: { well: 'storm_glass', hall: 'cloud_silk' }, impN: i => i < 2 ? 0 : 2 + Math.round((i - 2) * 3 / 5) }; /* owner, 21 Dec 2026: "Only from Saltmere on" */
const townIndex = t => Math.max(0, (D.TOWNS || []).findIndex(x => x.id === t));
const add = (c, more) => { if (!c) return c; const out = { ...c }; for (const [k, n] of Object.entries(more)) out[k] = (out[k] || 0) + n; return out; };
if (Q.mwCost) { const m0 = Q.mwCost; Q.mwCost = (id, n = 1) => { const c = m0(id, n), t = Math.max(1, Math.min(3, n | 0)); return D.ISLAND_COST.mw[t] ? add(c, D.ISLAND_COST.mw[t]) : c; }; }
if (Q.townImpCost) { const t0 = Q.townImpCost; Q.townImpCost = (town, kind) => { const c = t0(town, kind), id = D.ISLAND_COST.imp[kind]; const n = id ? D.ISLAND_COST.impN(townIndex(town)) : 0; return c && n ? add(c, { [id]: n }) : c; }; }
/* the item says where it comes from and what wants it (the every-item-has-a-use rule; tests/item-uses.cjs reads D.DEPTH_USES) */
if (D.DEPTH_USES) D.DEPTH_USES.island = { crown_coral: 2, edge_pearl: 2, storm_glass: 2, cloud_silk: 2 };
const USE_TEXT = { crown_coral: 'Masterwork II on a weapon: two a weapon', edge_pearl: 'Masterwork III on a weapon: two a weapon', storm_glass: 'A town’s fountain or well, from Saltmere on', cloud_silk: 'A town’s market roof, from Saltmere on' };
if (Q.usesOf) { const u0 = Q.usesOf; Q.usesOf = id => { const out = u0(id); if (USE_TEXT[id] && !out.some(x => x.k === 'island')) out.unshift({ k: 'island', text: USE_TEXT[id] }); return out.slice(0, 3); }; }
/* the route to one: its voyage on the Sailing page */
if (Q.sourceOf) { const s0 = Q.sourceOf; Q.sourceOf = id => { const it = D.ITEMS[id], v = it && it.island && D.VOYAGE && D.VOYAGE[it.island];
  return v ? { kind: 'sail', id: v.id, page: 'sailing', skill: 'sailing', lvl: v.lvl, name: v.name } : s0(id); }; }
if (Q.findVerb) { const f0 = Q.findVerb; Q.findVerb = id => D.ITEMS[id] && D.ITEMS[id].island ? 'Sail for' : f0(id); }
/* Silk for the Flags (Highstairs, polish sweep decision 28) asks for the silk; its twist (storm glass) is in js/quest_choices.js */
{ const q = D.QM && D.QM.sr_silk; if (q && !q.obj.some(o => o.key === 'cloud_silk')) { q.obj.push({ ev: 'deliver', key: 'cloud_silk', n: 4, label: 'Bring 4 cloud silk for the flags' });} }
})();
