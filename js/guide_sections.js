/* The field guide's chapters and sections (owner, 7 Dec 2026; docs/field-guide-plan.md). One approach per chapter, the
   same section headers throughout: creatures by family, fish by habitat, trees and rocks by tier or kind, recipes by what
   they are for, practice by style or course. Every entry lands in exactly one section (tests/guide-sections.cjs).
   Pure tables and lookups: nothing here reads or writes the save. Loaded before js/guide_materials.js. */
(() => {
const Q = window.DQ, D = Q.data, ids = s => s.trim().split(/\s+/);
/* creatures by family; the families the owner named plus the three agreed for the ones that fit none (7 Dec 2026) */
const FAMILIES = [
  ['Farm & field beasts', 'chicken cow rabbit brown_hare sheep aurochs bison water_buffalo cape_buffalo gaur giant_eland'],
  ['Woodland beasts', 'boar red_deer roe_deer fallow_deer red_fox lynx black_bear brown_bear wolverine elk moose wolf dire_wolf brambleback'],
  ['Mountain & ice beasts', 'mountain_goat ibex argali woolly_yak musk_ox reindeer polar_bear icewolf yeti'],
  ['Birds & sky creatures', 'pheasant rock_dove mallard greylag_goose red_grouse capercaillie turkey great_bustard bat rimewing harpy'],
  ['Water creatures', 'seal walrus elephant_seal beaver rilljaw reef_serpent bogsnapper giant_leech'],
  ['Small things', 'rat lanternmoth thicket_spider mossback_spider furnacemite'],
  ['Plants & fungi', 'tattercap rootbound reedstalker nullbloom'],
  ['Undead & spirits', 'scarecrow barrow_ghoul drowned_sailor ice_wight zombie skeleton fen_ghoul wraith murkbell kelplantern snowcoil ashveil ember_wraith shade paleorbit hollow_wight threadsaint voidknight echohusk'],
  ['Humanoids', 'goblin goblin_slinger goblin_hexer goblin_brute goblin_raider poacher grave_robber bramble_witch bandit smuggler pirate tide_thief pirate_bosun sea_hag raider kobold bog_hag emberlord ash_cultist galehermit sky_pirate'],
  ['Constructs, giants & elementals', 'mudling wreckling cairnmimic siltmarionette cinderloom thunderloom storm_elemental golem magma_golem troll cloud_giant'],
  ['Mythic beasts', 'drake hound wyvern horror imp void_stalker'],
  ['Legends: bosses', 'grubnash oldtusk barnacle frostmaw morwenna pyrrhax zephyrion hollowking'],
  ['Legends: challengers', 'gnarlroot rookmother brinemaw lanternjack hoarfang cairnwarden bellringer gallowmoth slagmaw ashmatriarch stormram cloudbreaker'],
  ['Legends: champions', 'champ_kettle champ_greymuzzle champ_spratt champ_shackles champ_rattlesby champ_cinderjaw champ_shriek champ_stayed']
];
const FAM = {}; for (const [f, s] of FAMILIES) for (const id of ids(s)) FAM[id] = f;
/* a creature added later without a row still lands somewhere sensible; the test insists on a row */
const ARCH = { biped: 'Humanoids', spirit: 'Undead & spirits', flier: 'Birds & sky creatures', crawler: 'Small things', swarm: 'Small things', giant: 'Constructs, giants & elementals', blob: 'Constructs, giants & elementals', plant: 'Plants & fungi' };
const creature = m => FAM[m.id] || (m.boss ? 'Legends: bosses' : m.mini ? 'Legends: challengers' : (() => { try { const a = Q.COMBAT_MOTION.archetypeOf(m); return ARCH[a && a.arch] || 'Mythic beasts'; } catch (e) { return 'Mythic beasts'; } })());
const HABITAT = {}; for (const [h, s] of [['Freshwater', 'minnow perch carp pike trout bream salmon catfish char grayling'], ['Coast', 'shrimp sardine herring mackerel flounder lobster'], ['Deep water', 'tuna swordfish monkfish shark anglerfish'], ['Rare & strange', 'bogpuffer bogray cinderfish basaltjaw skyfin stormray voideel ghostfin']]) for (const id of ids(s)) HABITAT[id] = h;
const ROCK = {}; for (const [h, s] of [['Ores', 'copper tin iron coal silver gold mithril bogiron adamant runite astralite voidstone'], ['Gems', 'quartz amber jet jade bloodstone moonstone'], ['Stone & crystal', 'flint obsidian skyglass nullite']]) for (const id of ids(s)) ROCK[id] = h;
const CROP = {}; for (const [h, s] of [['Vegetables', 'potato onion cabbage wheat pumpkin'], ['Fruit', 'strawberry moonmelon starfruit'], ['Herbs & flowers', 'goldleaf sunbloom'], ['Hybrids', 'butterspud rosehead honeyberry']]) for (const id of ids(s)) CROP[id] = h;
const band = l => l < 30 ? 'Levels 1–29' : l < 60 ? 'Levels 30–59' : 'Levels 60–99', BANDS = ['Levels 1–29', 'Levels 30–59', 'Levels 60–99'];
const tree = x => x.id === 'flax' ? 'Special timbers' : x.lvl < 30 ? 'Common trees' : x.lvl < 60 ? 'Seasoned trees' : 'Old-growth trees';
/* recipes by what they are for, the same split as each skill's own page */
const RECIPE = {
  cooking: r => r.tab === 'Cook' ? (/^(roast|mutton|venison|beef|bear)\b|steak|chop/i.test(r.name) ? 'Roasts & game' : 'Fish')
    : r.tab === 'Farmhouse' ? (/feed|provision|packed|lunch|picnic|travelling|loaves/i.test(r.name) ? 'Provisions & feed' : 'Farmhouse dishes')
    : r.tab === 'Travel meals' ? 'Provisions & feed' : r.tab === 'Lures' ? 'Hunting lures' : /bait/i.test(r.tab || '') ? 'Bait' : 'Farmhouse dishes',
  crafting: r => ({ Tools: 'Tools', Bows: 'Weapons', Staves: 'Weapons', Crossbows: 'Weapons', Wands: 'Weapons', Arrows: 'Weapons', Leather: 'Armour', Shields: 'Armour', Armour: 'Armour', Jewellery: 'Jewellery' })[r.tab] || 'Supplies & materials',
  smithing: r => ['Bars', 'Weapons', 'Armour', 'Tools'].includes(r.tab) ? r.tab : 'Other',
  carpentry: r => r.tab || 'Recipes'
};
const ORDER = {
  creatures: FAMILIES.map(f => f[0]), fish: ['Freshwater', 'Coast', 'Deep water', 'Rare & strange'],
  wood: ['Common trees', 'Seasoned trees', 'Old-growth trees', 'Special timbers'], mine: ['Ores', 'Gems', 'Stone & crystal'],
  thieve: ['Pickpocketing', 'Burglaries', 'Heists'], sail: BANDS, train: BANDS, capture: BANDS, crop: ['Vegetables', 'Fruit', 'Herbs & flowers', 'Hybrids'], animal: ['Animals'], brew: ['Potions'],
  'recipe:cooking': ['Fish', 'Roasts & game', 'Farmhouse dishes', 'Provisions & feed', 'Hunting lures', 'Bait'],
  'recipe:crafting': ['Tools', 'Weapons', 'Armour', 'Jewellery', 'Supplies & materials'],
  'recipe:smithing': ['Bars', 'Weapons', 'Armour', 'Tools', 'Other'],
  'recipe:carpentry': ['Planks', 'Boat fittings', 'Workshop'], 'recipe:enchanting': ['Shards', 'Gems', 'For the house', 'Infusions'],
  'recipe:herbalism': ['Decoctions', 'Field supplies', 'Work draughts'], 'recipe:exploration': ['Surveys', 'Walks', 'Long walks'], 'recipe:magic': ['Runes']
};
/* which section an entry of a chapter goes in; e is the guide's entry (js/guide_materials.js) */
const of = (topic, e) => {
  if (topic === 'creatures') return creature(e.m);
  if (topic === 'fish') return HABITAT[e.key] || 'Rare & strange';
  if (topic === 'wood') return tree({ id: e.key, lvl: e.lvl });
  if (topic === 'mine') return ROCK[e.key] || 'Ores';
  if (topic === 'thieve') { const j = ((D.NODE['thieve:' + e.key] || {}).job) || 'pick'; return j === 'heist' ? 'Heists' : j === 'burgle' ? 'Burglaries' : 'Pickpocketing'; }
  if (topic === 'crop') return CROP[e.key] || 'Vegetables';
  if (topic === 'animal') return 'Animals';
  if (topic === 'brew') return 'Potions';
  if (topic === 'sail' || topic === 'train' || topic === 'capture') return band(e.lvl);
  if (topic === 'drill') return (D.SK[String(e.key).split(':')[0]] || {}).name || 'Practice';
  if (topic === 'course') return e.course || 'Courses';
  if (topic.startsWith('recipe:')) { const r = D.RECIPES[e.key] || {}, sk = topic.slice(7); return (RECIPE[sk] || (x => x.tab || 'Recipes'))(r); }
  return 'Entries'; };
const order = (topic, names) => { const o = ORDER[topic] || [], known = o.filter(n => names.includes(n)); return known.concat(names.filter(n => !o.includes(n))); };
Q.GUIDE_SECTIONS = { FAMILIES, FAM, of, order, creature };
})();
