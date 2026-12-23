/* Idlewick: the Wanted board's region pieces (owner, 7 Dec 2026: "a unique piece of loot", a mix of weapons, armour and
   trinkets). Finishing every warrant of a region (js/wanted.js) hands over that region's piece once: three weapons (one
   per style), three armour and two trinkets. Like the named weapons (js/rare_weapons.js) the stats sit a little under the
   smithed piece of the same level (92%), so wearing one is a choice; what makes each worth it is its signature, with its
   own numbers: weapons through `unique.fx` (DQ.rareFx, engine.js), armour and trinkets through their `unique.key`
   (DQ.uniqueFx: wpurse, tracker, steady, keen, mend). Nothing here is crafted, sold, dropped or given by a quest; the
   region's finished warrants are the only source. Art: js/pixel_items_weapons.js, _armour.js and the big sets.
   Balance evidence: node scripts/sim-uniques.cjs. Data only (the simulators load it). */
(() => {
const DQ = window.DQ, D = DQ.data, ITEMS = D.ITEMS;
/* armour measured against the smithed defence ladder of its slot */
const LADDER = { head: ['bronze_helm', 'iron_helm', 'steel_helm', 'mithril_helm', 'adamant_helm', 'rune_helm', 'astral_helm', 'voidsteel_helm', 'starmetal_helm'],
  body: ['bronze_body', 'iron_body', 'steel_body', 'mithril_body', 'adamant_body', 'rune_body', 'astral_body', 'voidsteel_body', 'starmetal_body'],
  shield: ['bronze_shield', 'iron_shield', 'steel_shield', 'mithril_shield', 'adamant_shield', 'rune_shield', 'astral_shield', 'voidsteel_shield', 'starmetal_shield'] };
const reqOf = it => Object.values(it.req || {})[0] || 1;
const armour = (slot, L, k = .92) => { const rungs = LADDER[slot].map(id => ITEMS[id]).filter(Boolean); let lo = rungs[0], hi = rungs[rungs.length - 1], t = 0, past = 1;
  if (L >= reqOf(hi)) { lo = hi; past = 1 + (L - reqOf(hi)) * .006; }
  else for (let i = 0; i < rungs.length - 1; i++) if (L >= reqOf(rungs[i]) && L < reqOf(rungs[i + 1])) { lo = rungs[i]; hi = rungs[i + 1]; t = (L - reqOf(lo)) / (reqOf(hi) - reqOf(lo)); break; }
  const def = Math.max(1, Math.round(((lo.b.def || 0) + ((hi.b.def || 0) - (lo.b.def || 0)) * t) * past * k));
  return { b: { def }, val: Math.min(60000, Math.max(150, Math.round(((lo.val || 1) + ((hi.val || 1) - (lo.val || 1)) * t) * past * 3))) }; };
const ICON = { ring: 'ring', amulet: 'amulet', head: 'helm', body: 'body', shield: 'shield' };
/* [id, name, town, kind (a weapon kind or a slot), level, colour, signature, what it is good for, flavour] */
const P = [
  ['tally_ring', 'Tally ring', 'willowbrook', 'ring', 8, '#b8923a',
    { key: 'wpurse', name: 'Tally', purse: .25, coin: .05, text: 'Warrant purses +25%, coins from victories +5%' },
    'Good for working through the other towns’ warrants.', 'The old watch sergeant counted raids on it, one notch for each. Orrin uses the gatepost.', { atk: 1, def: 1 }],
  ['reeves_longbow', 'Reeve’s longbow', 'mossbarrow', 'bow', 18, '#6e5a2e',
    { key: 'served', name: 'Served', fx: 'every', n: 5, m: 1.6, sure: 1, text: 'Every 5th shot: a sure hit for +60% damage' },
    'Long fights against things that dodge.', 'The reeve’s seal is still on the grip. It has been stamped “not to be lent”.'],
  ['watch_tricorn', 'Watch tricorn', 'saltmere', 'head', 25, '#2e3a5a',
    { key: 'tracker', name: 'Night watch', cut: .5, text: 'Tracking a creature takes half the time' },
    'Tracking one creature over and over.', 'Salt-stained, and it smells of lamp oil. The harbour watch carried it on nights.'],
  ['bailiffs_maul', 'Bailiff’s maul', 'ironpeak', 'hammer', 45, '#4a4a52',
    { key: 'distraint', name: 'Distraint', fx: 'crit', p: .14, m: 2.2, text: '14% chance to strike for +120% damage' },
    'Short fights where one big blow ends it.', 'The bailiff’s seal is on the face of it, so whatever you hit gets a receipt.'],
  ['lantern_shield', 'Lantern shield', 'gloomfen', 'shield', 65, '#4e6a3a',
    { key: 'steady', name: 'Steady light', cap: .18, text: 'No ordinary blow takes more than 18% of your health' },
    'Creatures that hit hard and rarely.', 'The fen wardens hung a lantern on the front so that lost people could find them.'],
  ['magistrates_brand', 'Magistrate’s brand', 'emberfall', 'staff', 85, '#c8642a',
    { key: 'sentence', name: 'Sentence', fx: 'opener', n: 2, m: 1.5, text: 'First 2 bolts each fight: sure hits, +50% damage' },
    'Many quick fights in a row.', 'Made for marking contraband. It leaves a small neat scorch.'],
  ['cloudwatch_coat', 'Cloudwatch coat', 'skyreach', 'body', 95, '#a8b8cc',
    { key: 'keen', name: 'Cloudwatch', miss: .08, text: 'Enemies hit you 8% less often' },
    'Long fights against many small hits.', 'The monks who watch the high walls wear these. The collar’s fur, and it’s needed.'],
  ['last_warrant', 'The last warrant', 'hollow', 'amulet', 97, '#c8c8d0',
    { key: 'mend', name: 'Served in full', heal: .05, text: 'Each victory restores 5% of your health' },
    'Long runs of fights without eating.', 'The last warrant written at the Hollow Crown. Somebody has scratched the name out.', { atk: 4, def: 6, mag: 4 }],
];
D.WANTED_PIECES = {}; D.UNIQUE_USE = D.UNIQUE_USE || {};
for (const [id, name, town, kind, L, col, u, use, flavour, tb] of P) {
  const K = D.RARE_KIND && D.RARE_KIND[kind], base = { id, name, col, type: 'gear', rare: 1, unique: u, flavour, named: 1, wanted: town };
  if (K) { const s = D.rareStat(kind, L); ITEMS[id] = Object.assign(base, { ic: K.ic, slot: 'weapon', style: K.style, req: { [K.skill]: L }, b: s.b, val: s.val }, K.wtype ? { wtype: K.wtype } : {}); }
  else if (LADDER[kind]) { const s = armour(kind, L); ITEMS[id] = Object.assign(base, { ic: ICON[kind], slot: kind, req: { defence: L }, b: s.b, val: s.val }); }
  else ITEMS[id] = Object.assign(base, { ic: ICON[kind], slot: kind, b: tb || {}, val: Math.max(150, L * 60) });
  D.UNIQUE_USE[u.key] = use; D.WANTED_PIECES[town] = id;
}
})();
