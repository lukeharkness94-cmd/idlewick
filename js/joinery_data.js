/* Idlewick: joinery, the data (owner, 24 Dec 2026; docs/programme-2026-12-22.md part 5: "one piece per restored building",
   "Steer that bonus"). Every restored building takes one piece from your workshop, picked from three. Carved gateposts make
   the building better at what it already does; the other two change its bonus for a different one. A kind of piece does the
   same thing wherever it stands, so a Tool rack always means Smithing. One town a step up the skill, in that town's wood.
   Also here: the furniture you can make for the cottage instead of buying it. Rules in js/joinery.js, drawings in
   js/hand_joinery_1.js. Loads before js/level_spread.js, so the levels here are the levels. */
(() => {
const D = window.DQ.data, K = (name, fx, sub) => ({ name, fx, sub });
D.JOINERY_KINDS = {
  posts: { name: 'Carved gateposts', own: true, sub: 'An owl on one and a hare on the other. People like walking between them.' },
  bench: K('Long bench', { regen: .05 }, 'Somewhere to sit down. There’s a cushion, and a queue for it.'),
  table: K('Trestle table', { xp_cooking: .05 }, 'Anybody passing will tell you what your bread needs.'),
  rack: K('Tool rack', { xp_smithing: .05 }, 'Everything hung up where you can reach it.'),
  sieve: K('Ore sieve', { xp_mining: .05 }, 'Shovel it in at the top and see what stays.'),
  frame: K('Cold frame', { xp_farming: .05 }, 'Seedlings under glass. You learn a lot by looking in every morning.'),
  dovecote: K('Dovecote', { xp_beastmastery: .05 }, 'Eleven doves, and they all know you by your boots.'),
  books: K('Book cupboard', { xp_research: .05 }, 'Take one, leave one. Mostly people take one.'),
  lectern: K('Lectern', { xp_magic: .05 }, 'A spell book, open at the page everybody gets wrong.'),
  target: K('Archery target', { xp_ranged: .05 }, 'Straw, stuffed tight. Mind the children.'),
  finger: K('Fingerpost', { xp_exploration: .05 }, 'Two arms, pointing at two places. One of them’s right.'),
  cart: K('Handcart', { gather: .03 }, 'Fewer trips. It pulls to the left.'),
  loom: K('Loom', { xp_crafting: .05 }, 'There’s always half a blanket on it.'),
  block: K('Chopping block', { xp_woodcutting: .05 }, 'Everybody who stops to talk splits a log or two.'),
  drying: K('Drying rack', { xp_hunting: .05 }, 'Hides in the wind. Stand upwind.'),
  rods: K('Rod stand', { xp_fishing: .05 }, 'Three rods to borrow, and advice you didn’t ask for.'),
  climb: K('Climbing frame', { xp_athletics: .05 }, 'It’s for the children. You’re allowed after dark.'),
  pell: K('Practice post', { xp_melee: .05 }, 'It’s been stabbed a lot and hasn’t complained.'),
  cradle: K('Boat on trestles', { xp_sailing: .05 }, 'Upside down, waiting for a coat of paint. Good for seeing how a hull goes together.'),
  stall: K('Market stall', { coin: .03 }, 'Open on all days except the one you need it.'),
  horses: K('Pair of sawhorses', { xp_carpentry: .05 }, 'People bring you things to mend and you get better at it.'),
  runes: K('Rune table', { xp_enchanting: .05 }, 'The marks on the top move about when it rains.'),
  locker: K('Locked chest', { xp_thieving: .05 }, 'There’s nothing in it. The lock’s for practising on.'),
  trellis: K('Trellis', { grow: .05 }, 'Roses, or they will be. Everything near it does better.'),
  still: K('Barrel stand', { xp_herbalism: .05 }, 'Rainwater in one and something that needs another week in the other.')
};
/* a town at a time: the Carpentry level its joinery opens at, the wood, and how many planks a piece takes. The gateposts of
   the Hollow Crown are cut from wraithbark */
const T = (lvl, wood, n, best) => ({ lvl, wood, n, best: best || wood });
D.JOINERY_TOWNS = { willowbrook: T(4, 'normal', 8), mossbarrow: T(16, 'oak', 8), saltmere: T(26, 'willow', 10), ironpeak: T(42, 'maple', 10), gloomfen: T(48, 'maple', 14), emberfall: T(60, 'yew', 12), skyreach: T(70, 'magic', 14), hollow: T(90, 'elder', 14, 'wraithbark') };
/* the two other pieces each building offers, and the side of it they stand on (l, r) */
D.JOINERY = {
  well: ['still', 'trellis', 'r'], inn: ['table', 'bench', 'r'], forge: ['rack', 'sieve', 'l'], garden: ['frame', 'dovecote', 'r'], library: ['books', 'lectern', 'r'], watchtower: ['target', 'finger', 'r'],
  market: ['cart', 'loom', 'r'], moss_windmill: ['block', 'frame', 'r'], moss_granary: ['table', 'drying', 'r'], moss_pond: ['rods', 'dovecote', 'l'], moss_tannery: ['drying', 'rack', 'l'], moss_hall: ['climb', 'pell', 'l'],
  jetty: ['cradle', 'stall', 'l'], salt_smokehouse: ['still', 'drying', 'l'], salt_nets: ['loom', 'cradle', 'r'], salt_lighthouse: ['finger', 'books', 'r'], salt_saltpans: ['sieve', 'table', 'l'], salt_boathouse: ['horses', 'rods', 'r'],
  hearth: ['table', 'runes', 'l'], iron_smelter: ['rack', 'sieve', 'l'], iron_lift: ['climb', 'cart', 'r'], iron_furstore: ['drying', 'loom', 'r'], iron_assay: ['stall', 'locker', 'l'], iron_gate: ['pell', 'target', 'l'],
  lanterns: ['lectern', 'finger', 'l'], fen_boardwalk: ['block', 'horses', 'r'], fen_herbary: ['frame', 'trellis', 'l'], fen_stilthouse: ['locker', 'climb', 'r'], fen_eelweir: ['rods', 'cradle', 'r'], fen_shrine: ['runes', 'bench', 'r'],
  cistern: ['still', 'trellis', 'l'], ember_kiln: ['runes', 'sieve', 'l'], ember_armoury: ['pell', 'target', 'l'], ember_baths: ['climb', 'still', 'r'], ember_ward: ['lectern', 'locker', 'r'], ember_forge: ['rack', 'block', 'l'],
  bridge: ['finger', 'horses', 'l'], sky_windchimes: ['dovecote', 'bench', 'r'], sky_terraces: ['frame', 'dovecote', 'l'], sky_scriptorium: ['books', 'lectern', 'r'], sky_eyrie: ['target', 'cart', 'l'], sky_bell: ['bench', 'loom', 'l'],
  refuge: ['stall', 'block', 'l'], hollow_camp: ['rods', 'cart', 'l'], hollow_watch: ['pell', 'stall', 'r'], hollow_archive: ['runes', 'horses', 'r'], hollow_garden: ['trellis', 'cradle', 'r'], hollow_throne: ['books', 'locker', 'r']
};

const say = (lvl, t) => { if (lvl > 1) { const U = D.UNL.carpentry = D.UNL.carpentry || {}; (U[lvl] = U[lvl] || []).push(t); } };
const recipe = (id, lvl, tab, input, output, xp, extra = {}) => { const r = { id, skill: 'carpentry', lvl, in: input, out: output, name: D.ITEMS[Object.keys(output)[0]].name, tab, xp, t: 2200, ev: 'carve', verb: 'Make', ...extra };
  D.RECIPES[id] = r; (D.RLIST.carpentry = D.RLIST.carpentry || []).push(r); return r; };
/* wraithbark planks, the last wood: only the Hollow Crown grows it */
D.ITEMS.plank_wraithbark = { ...D.ITEMS.plank_elder, id: 'plank_wraithbark', name: 'Wraithbark planks', col: '#d3cfe0', val: 259, buy: undefined, wood: 'wraithbark', sub: 'Pale, light and slightly cold. The grain looks back at you.' };
recipe('saw_wraithbark', 92, 'Planks', { log_wraithbark: 1 }, { plank_wraithbark: 1 }, 140, { verb: undefined }); say(92, 'Wraithbark planks');
for (const [id, t] of Object.entries(D.JOINERY_TOWNS)) say(t.lvl, 'Fit joinery in ' + D.TOWN[id].name);

/* furniture: pieces of the cottage's decor you can make at the bench (the shop's price saved), and five only a carpenter
   can have (made: true in js/decor.js). Made once. The item is only the record of it: it takes no place in the pack */
D.FURNITURE = {};
const furn = (id, lvl, name, input, xp) => { const item = 'made_' + id; D.ITEMS[item] = { id: item, name, ic: 'hammer', col: '#c08a52', type: 'tool', val: 0, sub: 'It’s in the cottage. Put it out from the Decor tab.', furniture: id }; D.FURNITURE[id] = lvl;
  recipe('furnish_' + id, lvl, 'Furniture', input, { [item]: 1 }, xp, { t: 20000, once: true, cross: true, furniture: id, note: 'For the cottage. You put it out from the Decor tab there.' }); say(lvl, name); };
furn('coat_pegs', 3, 'Coat pegs', { plank_normal: 5 }, 60);
furn('boot_rack', 8, 'Boot rack', { plank_normal: 8 }, 140);
furn('bread_bin', 12, 'Bread bin', { plank_oak: 5 }, 230);
furn('footstool', 18, 'Footstool', { plank_oak: 6, wool: 3 }, 380);
furn('sawhorse', 24, 'Sawhorse', { plank_willow: 6 }, 560);
furn('washstand', 28, 'Washstand', { plank_willow: 8, ore_quartz: 2 }, 760);
furn('rocking_chair', 32, 'Rocking chair', { plank_willow: 12, cloth: 3 }, 1050);
furn('wheelbarrow', 45, 'Wheelbarrow', { plank_maple: 10, bar_steel: 2 }, 1700);
furn('card_table', 50, 'Card table', { plank_maple: 12, cloth: 4 }, 2100);
furn('mirror', 57, 'Standing mirror', { plank_yew: 10, ore_silver: 4 }, 2700);
furn('longcase_clock', 64, 'Long-case clock', { plank_yew: 16, bar_mithril: 4 }, 3600);
furn('globe', 74, 'Globe', { plank_magic: 10, cloth: 4 }, 4400);
furn('dolls_house', 78, 'Dolls’ house', { plank_magic: 18, cloth: 6 }, 5400);
furn('writing_desk', 86, 'Writing desk', { plank_elder: 20, bar_adamant: 4 }, 7000);
furn('draught_harp', 95, 'Wraithbark harp', { plank_wraithbark: 20, string: 30 }, 9500);
})();
