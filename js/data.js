/* Idlewick: game content. Pure data plus generators; no UI here. */
(() => {
const DQ = window.DQ, { cap } = DQ;
const D = DQ.data = {};

/* ---------- Experience table ---------- */
const XPF = [0, 0];
{ let a = 0; for (let l = 1; l < 99; l++) { a += Math.floor(l + 300 * Math.pow(2, l / 7)); XPF[l + 1] = Math.floor(a / 4); } }
/* Skill levels follow a steeper curve than the classic table: quick at first, a real grind later.
   XPF_RAW is the classic table, still used for Hero level. */
const XPF_RAW = D.XPF_RAW = XPF.slice();
for (let l = 2; l <= 99; l++) XPF[l] = Math.round(XPF_RAW[l] * (1 + 9 * Math.pow(Math.min(1, Math.max(0, (l - 3) / 37)), 1.25)));
/* Above 60 the curve tapers (owner, 21 Dec 2026): each level still costs about 5% more than the one before, but the
   10x multiplier eases by 5% a level, so a focused skill reaches 99 in about 150 to 250 hours, not 400 to 1,000. */
for (let l = 61; l <= 99; l++) XPF[l] = XPF[l - 1] + Math.round((XPF_RAW[l] - XPF_RAW[l - 1]) * 10 * Math.pow(.95, l - 60));
D.XPF = XPF;
D.lvlOf = xp => { let l = 1; while (l < 99 && xp >= XPF[l + 1]) l++; return l; };
D.ADV_MULT = 10;
/* Hero level L needs advReq(L) total xp. Early levels are cheap so level 2 arrives in a minute or two. */
D.advReq = L => L <= 1 ? 0 : Math.round(XPF_RAW[L] * Math.min(10, 2 + (L - 2) * .62));

/* ---------- Skills ---------- */
D.SKILLS = [
  { id: 'fishing',     name: 'Fishing',     col: '#4fb3c8', group: 'gather',  page: 'fishing',     unlock: 0,  blurb: 'Catch fish to cook or sell.' },
  { id: 'woodcutting', name: 'Woodcutting', col: '#82b957', group: 'gather',  page: 'woodcutting', unlock: 0,  blurb: 'Chop trees for logs. You need them for planks, bows, staves and fires.' },
  { id: 'mining',      name: 'Mining',      col: '#a7b4c0', group: 'gather',  page: 'mining',      unlock: 6,  blurb: 'Dig ore, coal and gems out of the rock.' },
  { id: 'thieving',    name: 'Thieving',    col: '#9b87e0', group: 'gather',  page: 'thieving',    unlock: 13, quest: 'mq_thieving',  blurb: 'Pick pockets, burgle houses and open strongboxes.' },
  { id: 'farming',     name: 'Farming',     col: '#b8864f', group: 'gather',  page: 'farming',     unlock: 10,  blurb: 'Grow crops and keep animals.' },
  { id: 'cooking',     name: 'Cooking',     col: '#f2b44a', group: 'artisan', page: 'cooking',     unlock: 3,  blurb: 'Cook raw food into meals that heal you in a fight.' },
  { id: 'smithing',    name: 'Smithing',    col: '#e8703a', group: 'artisan', page: 'smithing',    unlock: 4, quest: 'mq_smithing',  blurb: 'Smelt ore into bars and hammer them into weapons and armour.' },
  { id: 'crafting',    name: 'Crafting',    col: '#d98ad1', group: 'artisan', page: 'crafting',    unlock: 15, quest: 'mq_crafting', blurb: 'Sew leather, cut jewellery, carve bows and staves.' },
  { id: 'magic',       name: 'Magic',       col: '#7d89f5', group: 'artisan', page: 'magic',       unlock: 0,  blurb: 'Fight with staves and wands, or cast with any weapon. Alchemy turns items into coins.' },
  { id:'research', name:'Scholarship', col:'#b79862', group:'artisan', page:'research', unlock:16, blurb:'Each study teaches you a recipe or a lasting bonus, and runs while you do other things.' },
  { id: 'melee',       name: 'Melee',       col: '#df5b4a', group: 'combat',  page: 'combat',      unlock: 0,  blurb: 'Fight with swords, daggers and hammers. It levels as you use them.' },
  { id: 'defence',     name: 'Defence',     col: '#5f93df', group: 'combat',  page: 'combat',      unlock: 0,  blurb: 'Avoid blows and wear heavier armour.' },
  { id: 'ranged',      name: 'Ranged',      col: '#b5d84b', group: 'combat',  page: 'combat',      unlock: 0,  blurb: 'Fight with bows, crossbows and throwing knives. It levels as you use them.' },
  { id: 'hitpoints',   name: 'Health',   col: '#f0607a', group: 'combat',  page: 'combat',      unlock: 0,  blurb: 'How much damage you can take before you fall.' },
];
D.SK = Object.fromEntries(D.SKILLS.map(s => [s.id, s]));
/* Melee replaced Attack and Strength (Nov 2026, from the player: you level the weapon family you fight with). Old ids still
   resolve to it, so gear requirements, abilities, quests and old saves keep working. */
D.SKILL_ALIAS = { attack: 'melee', strength: 'melee' }; D.SK.attack = D.SK.strength = D.SK.melee;
/* quest and other XP rewards written for Attack and Strength pay Melee: half their sum, the same pace as before now that one
   skill does the work of two. Runs once everything has loaded (quests are added by several files). */
D.foldMelee = () => { const fold = xp => { if (!xp || (xp.attack == null && xp.strength == null)) return; xp.melee = (xp.melee || 0) + Math.round(((xp.attack || 0) + (xp.strength || 0)) / 2); delete xp.attack; delete xp.strength; };
  (D.QUESTS || []).forEach(q => fold(q.reward && q.reward.xp)); };
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => D.foldMelee());
D.GROUPS = { gather: 'Gathering', artisan: 'Artisan', combat: 'Combat' };

/* ---------- Items ---------- */
const ITEMS = D.ITEMS = {};
const mk = (id, o) => { ITEMS[id] = Object.assign({ id, val: 1, ic: 'bit', col: '#aab', type: 'drop' }, o); return ITEMS[id]; };

const TIERS = D.TIERS = [
  { id: 'bronze',  name: 'Bronze',  col: '#c58a5a', equip: 1,  bar: 1,  P: 4,  base: 20,    barXp: 6 },
  { id: 'iron',    name: 'Iron',    col: '#9aa3ad', equip: 10, bar: 15, P: 9,  base: 110,   barXp: 12 },
  { id: 'steel',   name: 'Steel',   col: '#cdd5dc', equip: 20, bar: 30, P: 16, base: 420,   barXp: 17 },
  { id: 'mithril', name: 'Mithril', col: '#6c7fe0', equip: 30, bar: 50, P: 25, base: 1300,  barXp: 30 },
  { id: 'adamant', name: 'Adamant', col: '#4fbf7a', equip: 40, bar: 70, P: 36, base: 4000,  barXp: 38 },
  { id: 'rune',    name: 'Runite',  col: '#46c8d8', equip: 50, bar: 85, P: 50, base: 12000, barXp: 50 },
  { id: 'astral',  name: 'Astral',  col: '#e2d4ff', equip: 60, bar: 92, P: 66, base: 36000, barXp: 65 },
];

/* Fish: id, name, colour, town, lvl, xp, ms, cookLvl, cookXp, heal, sell */
/* heal climbs one a fish in Cooking order, never level with the fish below (owner, 4 Dec 2026: a strict ladder) */
const FISH = [
  ['shrimp', 'Shrimp', '#f0a47c', 'willowbrook', 1, 10, 2000, 1, 30, 3, 4],
  ['sardine', 'Sardine', '#b9c7d6', 'willowbrook', 5, 20, 2100, 5, 40, 5, 7],
  ['herring', 'Herring', '#9fb4c8', 'willowbrook', 10, 30, 2200, 10, 50, 7, 10],
  ['trout', 'Trout', '#c9ae7a', 'saltmere', 20, 50, 2400, 15, 70, 9, 16],
  ['salmon', 'Salmon', '#ef8a6e', 'saltmere', 30, 70, 2600, 25, 90, 13, 30],
  ['tuna', 'Tuna', '#7a98c8', 'saltmere', 35, 80, 2700, 30, 100, 15, 42],
  ['lobster', 'Lobster', '#e0573f', 'ironpeak', 40, 90, 2800, 40, 120, 17, 65],
  ['swordfish', 'Swordfish', '#8aa6bd', 'ironpeak', 50, 100, 3000, 45, 140, 19, 100],
  ['monkfish', 'Monkfish', '#a99478', 'gloomfen', 62, 110, 3000, 62, 150, 21, 150],
  ['shark', 'Shark', '#7f9fb8', 'emberfall', 76, 110, 3200, 80, 210, 25, 300],
  ['anglerfish', 'Anglerfish', '#c8a85a', 'emberfall', 82, 125, 3400, 84, 230, 26, 420],
  ['carp', 'Carp', '#d9a050', 'mossbarrow', 12, 25, 2200, 12, 55, 8, 12],
  ['pike', 'Pike', '#8fae6a', 'mossbarrow', 16, 40, 2300, 16, 65, 10, 14],
  ['skyfin', 'Skyfin', '#9fd8ff', 'skyreach', 88, 140, 3600, 90, 260, 28, 520],
  /* Nov 2026 additions: fill the long stretches between catches; ordinary ones work from any town once discovered */
  ['minnow', 'Minnow', '#b8c4a8', 'willowbrook', 3, 14, 2000, 3, 34, 4, 4],
  ['perch', 'Perch', '#a8b45a', 'willowbrook', 7, 24, 2150, 7, 44, 6, 6],
  ['bream', 'Bream', '#c8b888', 'mossbarrow', 22, 55, 2450, 20, 75, 11, 16],
  ['mackerel', 'Mackerel', '#4a8a9a', 'saltmere', 26, 62, 2500, 23, 82, 12, 19],
  ['flounder', 'Flounder', '#9a8a64', 'saltmere', 33, 76, 2650, 28, 96, 14, 29],
  ['catfish', 'Catfish', '#6a6a58', 'mossbarrow', 38, 86, 2750, 35, 110, 16, 42],
  ['char', 'Arctic char', '#e8704a', 'ironpeak', 44, 94, 2900, 42, 128, 18, 64],
  ['grayling', 'Grayling', '#9a9aac', 'ironpeak', 56, 105, 3000, 52, 145, 20, 96],
  ['bogpuffer', 'Bog puffer', '#8a9a52', 'gloomfen', 66, 112, 3050, 66, 165, 22, 152],
  ['bogray', 'Bog ray', '#6a7a64', 'gloomfen', 70, 115, 3100, 70, 180, 23, 184],
  ['cinderfish', 'Cinderfish', '#d8603a', 'emberfall', 79, 118, 3300, 78, 215, 24, 272],
  ['basaltjaw', 'Basaltjaw', '#5a5a64', 'emberfall', 86, 132, 3500, 86, 240, 27, 368],
  ['stormray', 'Storm ray', '#7a9ac8', 'skyreach', 92, 150, 3700, 92, 270, 29, 480],
  ['ghostfin', 'Ghostfin', '#d8e0f4', 'hollow', 98, 170, 3900, 97, 300, 31, 608],
  ['voideel', 'Void eel', '#8a5ad8', 'hollow', 95, 160, 3800, 96, 290, 30, 560],
];
/* Late XP evened out with the tapered curve (owner, 21 Dec 2026): trees from 50 give up to 35% less XP and ores from 55
   up to 25% more, so every gathering skill reaches 99 in about 150 to 250 hours. */
const WOOD = [
  ['normal', 'Logs', 'Tree', '#a07a4f', 'willowbrook', 1, 18, 2200, 3],
  ['oak', 'Oak logs', 'Oak tree', '#b58a52', 'willowbrook', 15, 38, 2400, 8],
  ['willow', 'Willow logs', 'Willow tree', '#9db86a', 'saltmere', 30, 68, 2600, 18],
  ['maple', 'Maple logs', 'Maple tree', '#c9703f', 'ironpeak', 45, 100, 2800, 40],
  ['yew', 'Yew logs', 'Yew tree', '#5f9a5a', 'gloomfen', 60, 160, 3200, 90],
  ['magic', 'Magic logs', 'Magic tree', '#8f7fe0', 'emberfall', 75, 195, 3600, 220],
  ['birch', 'Birch logs', 'Birch tree', '#e6dcc4', 'mossbarrow', 8, 30, 2300, 5],
  ['elder', 'Elder logs', 'Elder tree', '#c9e0a8', 'skyreach', 88, 214, 3800, 360],
  ['gloomwood', 'Gloomwood logs', 'Gloomwood tree', '#5a4a7a', 'hollow', 95, 247, 4000, 480],
  ['hazel', 'Hazel logs', 'Hazel tree', '#b89a6a', 'willowbrook', 5, 24, 2250, 3],
  ['ash', 'Ash logs', 'Ash tree', '#cfc0a0', 'mossbarrow', 22, 50, 2500, 10],
  ['palm', 'Palm logs', 'Palm tree', '#c8a868', 'saltmere', 27, 60, 2550, 12],
  ['cedar', 'Cedar logs', 'Cedar tree', '#b0603a', 'ironpeak', 40, 88, 2750, 26],
  ['pine', 'Pine logs', 'Pine tree', '#9a7a52', 'ironpeak', 52, 128, 3000, 48],
  ['mangrove', 'Mangrove logs', 'Mangrove tree', '#7a5a3a', 'gloomfen', 67, 179, 3400, 120],
  ['cinderbark', 'Cinderbark logs', 'Cinderbark tree', '#4a3430', 'emberfall', 80, 203, 3700, 224],
  ['windpine', 'Windpine logs', 'Windpine tree', '#a8b8c8', 'skyreach', 92, 224, 3900, 336],
  ['wraithbark', 'Wraithbark logs', 'Wraithbark tree', '#c8c8d8', 'hollow', 98, 260, 4100, 448],
];
const ORES = [
  ['copper', 'Copper', '#cf8a52', 'willowbrook', 1, 17, 2200, 6],
  ['tin', 'Tin', '#aab4bc', 'willowbrook', 1, 17, 2200, 6],
  ['iron', 'Iron', '#a07860', 'saltmere', 15, 35, 2600, 18],
  ['coal', 'Coal', '#6a727b', 'saltmere', 30, 50, 2800, 30],
  ['gold', 'Gold', '#f0c75a', 'ironpeak', 40, 65, 3000, 70],
  ['mithril', 'Mithril', '#6c7fe0', 'ironpeak', 55, 80, 3400, 100],
  ['adamant', 'Adamant', '#4fbf7a', 'gloomfen', 70, 107, 3800, 220],
  ['runite', 'Runite', '#46c8d8', 'emberfall', 85, 156, 4400, 600],
  ['silver', 'Silver', '#d6dde4', 'mossbarrow', 20, 40, 2600, 35],
  ['astralite', 'Astralite', '#e2d4ff', 'skyreach', 90, 188, 4800, 900],
  ['voidstone', 'Voidstone', '#6a4aa8', 'hollow', 97, 225, 5200, 1300],
  /* minerals for skilling charms (Crafting): each strengthens one non-combat skill */
  ['flint', 'Flint', '#8a8a86', 'willowbrook', 4, 15, 2150, 4],
  ['quartz', 'Quartz', '#e8eef4', 'willowbrook', 10, 24, 2300, 7],
  ['amber', 'Amber', '#e8a030', 'mossbarrow', 18, 34, 2500, 13],
  ['jet', 'Jet', '#2a2a34', 'saltmere', 26, 44, 2700, 21],
  ['jade', 'Jade', '#5ab87a', 'saltmere', 35, 56, 2900, 36],
  ['bloodstone', 'Bloodstone', '#3a6a4a', 'ironpeak', 46, 70, 3100, 60],
  ['moonstone', 'Moonstone', '#d8e0ff', 'ironpeak', 58, 86, 3400, 96],
  ['bogiron', 'Bog iron', '#9a5a2a', 'gloomfen', 64, 99, 3600, 128],
  ['obsidian', 'Obsidian', '#2a2238', 'emberfall', 78, 137, 4100, 304],
  ['skyglass', 'Skyglass', '#bfe6ff', 'skyreach', 91, 182, 4700, 608],
  ['nullite', 'Nullite', '#3a2a5a', 'hollow', 99, 231, 5300, 1120],
];
/* Thieving (owner, 11 Dec 2026: 29 targets, three kinds of job, something new at least every three levels before 30):
   pickpocket (2.4 s), burglary (7 s, from 6) and heists (40 s, from 15; each needs its kit, spent only when it works).
   XP per success matches Mining at the same level at about 80% success. Columns: id, name, town, level, XP, time,
   coins min, max (before economy.js), damage if caught, loot [item, chance], job, kit. */
const THIEF = [
  ['villager', 'Villager', 'willowbrook', 1, 23, 2400, 4, 8, 2, null, 'pick', null],
  ['farmer', 'Farmer', 'willowbrook', 3, 25, 2400, 5, 11, 2, ['bread', 0.12], 'pick', null],
  ['tollhouse', "Tollkeeper's cottage", 'willowbrook', 6, 80, 7000, 16, 38, 4, ['flax', 0.35], 'burgle', null],
  ['farmhand', 'Farmhand', 'mossbarrow', 8, 29, 2400, 8, 18, 3, ['seed_potato', 0.2], 'pick', null],
  ['millhouse', 'Mill house', 'willowbrook', 10, 91, 7000, 22, 52, 4, ['bread', 0.4], 'burgle', null],
  ['market', 'Market stall', 'mossbarrow', 12, 35, 2400, 11, 25, 3, ['seed_strawberry', 0.08], 'pick', null],
  ['strongbox', "Miller's strongbox", 'willowbrook', 15, 675, 40000, 200, 465, 7, null, 'heist', { string: 2, bread: 1 }],
  ['granary', 'Granary loft', 'mossbarrow', 17, 123, 7000, 44, 102, 6, ['cowhide', 0.3], 'burgle', null],
  ['fairtakings', 'Harvest-fair takings', 'mossbarrow', 19, 734, 40000, 294, 686, 8, null, 'heist', { string: 2, bar_bronze: 1 }],
  ['dockhand', 'Dockhand', 'saltmere', 21, 46, 2400, 25, 59, 4, ['raw_trout', 0.1], 'pick', null],
  ['netshack', "Net-mender's shack", 'saltmere', 23, 139, 7000, 75, 174, 6, ['raw_trout', 0.35], 'burgle', null],
  ['merchant', 'Merchant stall', 'saltmere', 25, 49, 2400, 34, 80, 4, ['rune', 0.2], 'pick', null],
  ['harbourhouse', "Harbourmaster's house", 'saltmere', 28, 151, 7000, 104, 242, 7, ['gem_sapphire', 0.08], 'burgle', null],
  ['harboursafe', 'Harbour office safe', 'saltmere', 30, 895, 40000, 647, 1509, 10, null, 'heist', { string: 3, bar_iron: 1 }],
  ['dwarf', 'Dwarven miner', 'ironpeak', 34, 58, 2400, 57, 132, 6, ['ore_gold', 0.08], 'pick', null],
  ['armoury', 'Armoury', 'ironpeak', 38, 183, 7000, 167, 390, 10, ['bar_steel', 0.12], 'burgle', null],
  ['assay', 'Assay vault', 'ironpeak', 43, 1103, 40000, 1155, 2695, 15, null, 'heist', { string: 3, bar_steel: 1 }],
  ['cultist', 'Cultist', 'gloomfen', 47, 68, 2400, 96, 225, 8, ['rune', 0.25], 'pick', null],
  ['witch', "Witch's hut", 'gloomfen', 51, 201, 7000, 276, 645, 13, ['bogscale', 0.15], 'burgle', null],
  ['reliquary', "Cult's reliquary", 'gloomfen', 56, 1180, 40000, 1806, 4214, 20, null, 'heist', { string: 4, rune: 4 }],
  ['fireguard', 'Citadel guard', 'emberfall', 61, 72, 2400, 155, 362, 11, ['ember_core', 0.04], 'pick', null],
  ['hoard', "Dragon's hoard", 'emberfall', 66, 215, 7000, 529, 1234, 19, ['gem_diamond', 0.06], 'burgle', null],
  ['countinghouse', 'Counting house', 'emberfall', 71, 1261, 40000, 3843, 8967, 28, null, 'heist', { string: 4, bar_mithril: 1 }],
  ['monk', 'Wandering monk', 'skyreach', 76, 79, 2400, 342, 798, 16, ['rune', 0.3], 'pick', null],
  ['abbot', "Abbot's cell", 'skyreach', 81, 241, 7000, 1172, 2734, 29, ['drakehide', 0.12], 'burgle', null],
  ['treasury', 'Monastery treasury', 'skyreach', 86, 1449, 40000, 8400, 19600, 45, null, 'heist', { string: 5, bar_adamant: 1 }],
  ['steward', 'Castle steward', 'hollow', 90, 94, 2400, 797, 1860, 25, ['gem_ruby', 0.06], 'pick', null],
  ['vault', 'Royal vault', 'hollow', 94, 290, 7000, 2679, 6250, 41, ['gem_diamond', 0.08], 'burgle', null],
  ['lastvault', "Castle's last vault", 'hollow', 98, 1740, 40000, 17976, 41944, 58, null, 'heist', { string: 5, bar_adamant: 2, rune: 6 }],
];

D.NODES = { fish: [], wood: [], mine: [], thieve: [] };
D.NODE = {};
const addNode = (kind, n) => { n.kind = kind; D.NODES[kind].push(n); D.NODE[kind + ':' + n.id] = n; };

FISH.forEach(([id, name, col, town, lvl, xp, t, cl, cxp, heal, sell]) => {
  mk('raw_' + id, { name: 'Raw ' + name.toLowerCase(), ic: 'fish', col, val: Math.max(1, Math.floor(sell / 3)), type: 'raw', dim: 1 });
  mk(id, { name, ic: 'fish', col, val: sell, type: 'food', heal });
  addNode('fish', { id, name, town, skill: 'fishing', lvl, xp, t, item: 'raw_' + id, col, ic: 'fishing' });
});
mk('burnt', { name: 'Burnt fish', ic: 'fish', col: '#6b625a', val: 0, type: 'junk', sub: 'Black all the way through. It can be ground into animal feed.' });
mk('bread', { name: 'Bread', ic: 'food', col: '#d9a85c', val: 3, type: 'food', heal: 5, buy: 8 });

WOOD.forEach(([id, iname, name, col, town, lvl, xp, t, sell]) => {
  mk('log_' + id, { name: iname, ic: 'log', col, val: sell, type: 'resource' });
  addNode('wood', { id, name, town, skill: 'woodcutting', lvl, xp, t, item: 'log_' + id, col, ic: 'woodcutting' });
});
ORES.forEach(([id, name, col, town, lvl, xp, t, sell]) => {
  mk('ore_' + id, { name: name + ' ore', ic: 'ore', col, val: sell, type: 'resource' });
  addNode('mine', { id, name: name + ' rock', town, skill: 'mining', lvl, xp, t, item: 'ore_' + id, col, ic: 'mining' });
});
const GEMS = [['sapphire', 'Sapphire', '#4a7fe0', 60, 60], ['emerald', 'Emerald', '#3fbf6a', 110, 25], ['ruby', 'Ruby', '#e0485a', 180, 12], ['diamond', 'Diamond', '#d8f1ff', 400, 3]];
D.GEM_WEIGHTS = GEMS.map(g => ['gem_' + g[0], g[4]]);
GEMS.forEach(([id, name, col, val]) => mk('gem_' + id, { name, ic: 'gem', col, val, type: 'gem' }));
THIEF.forEach(([id, name, town, lvl, xp, t, cmin, cmax, dmg, loot, job, kit]) =>
  addNode('thieve', { id, name, town, skill: 'thieving', lvl, xp, t, cmin, cmax, dmg, loot, job, kit, col: '#9b87e0', ic: 'thieving' }));

/* Misc drops and supplies */
mk('feather', { name: 'Feather', col: '#e8e2cf', val: 1, buy: 2, type: 'resource' });
mk('rune', { name: 'Arcane rune', ic: 'rune', col: '#8f9bff', val: 2, buy: 5, type: 'supply', sub: 'Your readied spell spends them each cast. Crafting uses them too.' });
mk('cowhide', { name: 'Cowhide', ic: 'hide', col: '#b08a5e', val: 7, type: 'resource' });
mk('frost_pelt', { name: 'Frost pelt', ic: 'hide', col: '#a8c8e0', val: 35, type: 'resource' });
mk('bogscale', { name: 'Bogscale', ic: 'hide', col: '#6f9f6a', val: 80, type: 'resource' });
mk('drakehide', { name: 'Drakehide', ic: 'hide', col: '#58c27e', val: 220, type: 'resource' });
mk('old_bone', { name: 'Old bone', ic: 'bone', col: '#d8d4c6', val: 6, type: 'junk', sub: 'Can be ground into animal feed.' });
mk('troll_bone', { name: 'Troll bone', ic: 'bone', col: '#cdb88f', val: 45, type: 'junk', sub: 'As long as your arm. Shops buy them for knife handles.' });
mk('ember_core', { name: 'Ember core', ic: 'gem', col: '#ff8a4a', val: 480, type: 'gem', rare: 1 });
mk('wyrm_scale', { name: 'Wyrm scale', ic: 'hide', col: '#ff6a3a', val: 1500, type: 'junk', rare: 1, sub: 'Tough enough for the best thieving gloves, and still warm.' });

/* Bars */
const BAR_IN = [{ copper: 1, tin: 1 }, { iron: 1 }, { iron: 1, coal: 2 }, { mithril: 1, coal: 4 }, { adamant: 1, coal: 6 }, { runite: 1, coal: 8 }, { astralite: 1, coal: 10 }];
const BAR_VAL = [8, 20, 45, 130, 260, 650, 1600];
D.RECIPES = {}; D.RLIST = { cooking: [], smithing: [], crafting: [] };
const addR = (r) => { r.t = r.t || 2400; D.RECIPES[r.id] = r; D.RLIST[r.skill].push(r); return r; };

TIERS.forEach((t, i) => {
  mk('bar_' + t.id, { name: t.name + ' bar', ic: 'bar', col: t.col, val: BAR_VAL[i], type: 'resource' });
  const inp = {}; Object.entries(BAR_IN[i]).forEach(([k, v]) => inp['ore_' + k] = v);
  addR({ id: 'smelt_' + t.id, skill: 'smithing', tab: 'Bars', name: t.name + ' bar', lvl: t.bar, xp: t.barXp, t: 2600, in: inp, out: { ['bar_' + t.id]: 1 }, ev: 'smelt' });
});
mk('bar_gold', { name: 'Gold bar', ic: 'bar', col: '#f0c75a', val: 90, type: 'resource' });
addR({ id: 'smelt_gold', skill: 'smithing', tab: 'Bars', name: 'Gold bar', lvl: 40, xp: 22, t: 2600, in: { ore_gold: 1 }, out: { bar_gold: 1 }, ev: 'smelt' });

/* Extra drops and boss trophies for the new towns */
mk('boar_tusk', { name: 'Boar tusk', ic: 'bone', col: '#efe2c4', val: 12, type: 'junk', sub: 'Shops buy them for buttons and knife handles.' });
mk('wolf_pelt', { name: 'Wolf pelt', ic: 'hide', col: '#9aa0a8', val: 15, type: 'resource' });
mk('tusk_charm', { name: 'Tusk charm', ic: 'amulet', col: '#efe2c4', val: 900, type: 'gear', slot: 'amulet', b: { str: 4, def: 4 }, rare: 1 });
mk('storm_feather', { name: 'Storm feather', ic: 'bit', col: '#bfe8ff', val: 60000, type: 'gear', slot: 'ring', b: { atk: 8, str: 8, def: 8, rng: 8, mag: 8 }, rare: 1 });
mk('hollow_crown', { name: 'The Hollow Crown', ic: 'helm', col: '#b08aff', val: 120000, type: 'gear', slot: 'head', req: { defence: 70 }, b: { def: 26, atk: 10, str: 10, mag: 10, rng: 10 }, rare: 1 });

/* Farming: crops (id, name, colour, lvl, grow seconds, yield, plant xp, harvest xp, sell, seed price) */
D.CROPS = [
  ['potato', 'Potato', '#c9a46a', 1, 45, [3, 6], 8, 12, 3, 4],
  /* Farming 3, 6 and 8 (owner, 18 Dec 2026: Step 4, Processing): pepper, oats and flax, each worked further at the
     farm's processing bench (js/farm_processing.js) */
  ['pepper', 'Pepper vine', '#7a2a22', 3, 55, [3, 6], 10, 15, 4, 5],
  ['onion', 'Onion', '#e0c070', 5, 70, [3, 6], 12, 18, 4, 6],
  ['oats', 'Oats', '#d8c48a', 6, 80, [4, 7], 13, 20, 4, 7],
  ['flax', 'Flax', '#7a96c8', 8, 90, [3, 6], 15, 23, 5, 8],
  ['cabbage', 'Cabbage', '#8fcf6a', 10, 100, [3, 5], 18, 26, 6, 10],
  /* Farming 14 (owner, 13 Dec 2026: sunbloom seeds in Mossbarrow too, so the first Potion of Might comes about 4 to 5
     hours in; scripts/sim-economy.cjs --herb). Its XP sits on this rung; it keeps its worth and Mucklefen's seed price,
     so the late uses (spice rack, Highstairs' terraces, field wards) cost what they did. */
  ['sunbloom', 'Sunbloom', '#ffd84a', 14, 420, [2, 5], 21, 30, 70, 200],
  ['wheat', 'Wheat', '#e8c860', 15, 130, [4, 8], 22, 32, 5, 14],
  ['strawberry', 'Strawberry', '#e8506a', 22, 180, [4, 8], 30, 45, 10, 25],
  ['pumpkin', 'Pumpkin', '#ef8a3a', 30, 260, [2, 4], 45, 70, 30, 60],
  ['goldleaf', 'Goldleaf herb', '#e8d050', 40, 320, [2, 5], 60, 95, 45, 110],
  ['moonmelon', 'Moonmelon', '#a8c8ff', 65, 540, [2, 4], 110, 180, 140, 420],
  ['starfruit', 'Starfruit', '#fff0a0', 80, 720, [2, 4], 150, 260, 300, 900],
].map(([id, name, col, lvl, secs, yld, pxp, hxp, sell, seed]) => {
  mk('seed_' + id, { name: name + ' seeds', ic: 'seed', col, val: Math.max(1, Math.floor(seed / 3)), buy: seed, type: 'seed' });
  mk('crop_' + id, { name, ic: 'crop', col, val: sell, type: 'crop', heal: lvl < 25 ? 2 : undefined });
  /* Crops grow four times longer and give six times the XP (owner, 26 Nov 2026: "crops should probably take a lot longer
     but also give a lot more XP"): about 50% more Farming XP per hour, far fewer trips to the field. Yields unchanged. */
  const GROW = 4, XP = 6;
  return { id, name, col, lvl, secs: secs * GROW, yld, pxp: Math.round((lvl<=15?pxp*1.25:pxp) * XP), hxp: Math.round((lvl<=15?hxp*1.25:hxp) * XP) };
});
D.CROP = Object.fromEntries(D.CROPS.map(c => [c.id, c]));
/* Animals: (id, name, colour, farming lvl, price, produce, seconds per produce, produce value, collect xp) */
D.ANIMALS = [
  ['hen', 'Hen', '#f0e6d0', 1, 150, 'egg', 'Egg', '#f6efe0', 50, 4, 8],
  ['cow', 'Cow', '#d6c2a4', 10, 1200, 'milk', 'Milk', '#f4f4f0', 80, 9, 18],
  ['sheep', 'Sheep', '#efeae0', 20, 2500, 'wool', 'Wool', '#efe8d8', 110, 14, 28],
  ['pig', 'Pig', '#f0a8b0', 30, 5000, 'truffle', 'Truffle', '#6a4a30', 160, 40, 45],
  ['goat', 'Goat', '#c8b898', 40, 9000, 'cheese', 'Goat cheese', '#f0d890', 140, 35, 55],
  ['bees', 'Beehive', '#e8b830', 50, 15000, 'honey', 'Honey', '#e8a820', 150, 55, 70],
].map(([id, name, col, lvl, price, pid, pname, pcol, secs, pval, xp]) => {
  mk(pid, { name: pname, ic: pid === 'egg' ? 'egg' : pid === 'milk' ? 'bottle' : pid === 'wool' ? 'bit' : 'crop', col: pcol, val: pval, type: 'produce' });
  return { id, name, col, lvl, price, prod: pid, secs, xp };
});
D.ANIMAL = Object.fromEntries(D.ANIMALS.map(a => [a.id, a]));
mk('feed', { name: 'Animal feed', ic: 'pouch', col: '#c8a860', val: 1, buy: 3, type: 'supply', sub: 'Feeds the animals in your pens.' });
D.PLOT_PRICES = [0, 0, 0, 600, 2500, 9000, 30000, 90000];      // plots 1-3 are free
D.PEN_PRICES = [0, 3000, 25000];                              // the coop comes with the farm (11 Dec 2026)
D.PEN_CAP = [2, 4, 6];                                         // coop, paddock, barnyard: animals each holds
D.PEN_KIND = [
  { id: 'coop', name: 'Coop', w: 72 },
  { id: 'paddock', name: 'Paddock', w: 104 },
  { id: 'barnyard', name: 'Barnyard', w: 136 }];

/* Cooking */
FISH.forEach(([id, name, col, town, lvl, xp, t, cl, cxp, heal]) =>
  addR({ id: 'cook_' + id, skill: 'cooking', tab: 'Cook', name, lvl: cl, xp: cxp, t: 2000, in: { ['raw_' + id]: 1 }, out: { [id]: 1 }, ev: 'cook', burn: true, evKey: id }));

const farmCook = (id, name, col, lvl, xp, heal, inp, val) => { mk(id, { name, ic: 'food', col, val, type: 'food', heal }); addR({ id: 'cook_' + id, skill: 'cooking', tab: 'Farmhouse', name, lvl, xp, t: 2400, in: inp, out: { [id]: 1 }, ev: 'cook', burn: true }); };
farmCook('baked_potato', 'Baked potato', '#d9a860', 3, 20, 4, { crop_potato: 1 }, 6);
farmCook('market_stew', 'Mossbarrow stew', '#bd8758', 5, 32, 14, { sardine: 1, bread: 1 }, 8);
ITEMS.market_stew.dish = { vessel: 'bowl', fish: '#96abc7', crop: '#e2aa52' };
farmCook('veg_stew', 'Vegetable stew', '#c88a4a', 18, 60, 10, { crop_potato: 1, crop_onion: 1, crop_cabbage: 1 }, 30);
farmCook('omelette', 'Omelette', '#f0d060', 25, 80, 12, { egg: 2, crop_onion: 1 }, 45);
farmCook('cheese_pie', 'Cheese and onion pie', '#e8c070', 35, 110, 15, { crop_wheat: 2, cheese: 1, crop_onion: 1 }, 90);
farmCook('berry_cake', 'Strawberry cake', '#f08aa0', 45, 140, 18, { crop_wheat: 2, egg: 1, milk: 1, crop_strawberry: 2 }, 140);
farmCook('pumpkin_pie', 'Pumpkin pie', '#ef8a3a', 55, 170, 20, { crop_pumpkin: 1, crop_wheat: 1, egg: 1 }, 180);
farmCook('honey_roast', 'Honey truffle roast', '#c8782a', 70, 230, 26, { honey: 1, truffle: 1, crop_potato: 2 }, 320);
/* Fish suppers (Nov 2026): one new fish and one crop, so farming and fishing feed each other. They heal about four
   more than the fish alone and sell for roughly their ingredients, so they are a preparation choice, not a money loop. */
[['perch_stew', 'Perch and onion stew', 'perch', 'onion', 'bowl'], ['bream_greens', 'Bream with greens', 'bream', 'cabbage', 'plate'],
 ['mackerel_pie', 'Mackerel pie', 'mackerel', 'wheat', 'pie'], ['flounder_supper', 'Flounder supper', 'flounder', 'potato', 'plate2'],
 ['catfish_pot', 'Catfish pumpkin pot', 'catfish', 'pumpkin', 'pot'], ['char_goldleaf', 'Goldleaf char', 'char', 'goldleaf', 'wrap'],
 ['grayling_sunbloom', 'Sunbloom grayling', 'grayling', 'sunbloom', 'skewer'], ['puffer_broth', 'Marsh puffer broth', 'bogpuffer', 'onion', 'bowl2'],
 ['ray_wraps', 'Bog ray wraps', 'bogray', 'cabbage', 'wrap2'], ['cinder_roast', 'Ember-roast cinderfish', 'cinderfish', 'pumpkin', 'pan'],
 ['basalt_melon', 'Basaltjaw and melon', 'basaltjaw', 'moonmelon', 'platter'], ['storm_skewers', 'Storm ray skewers', 'stormray', 'starfruit', 'skewer2'],
 ['ghostfin_supper', 'Ghostfin supper', 'ghostfin', 'moonmelon', 'pie2']
].forEach(([id, name, f, crop, vessel]) => {
  const F = FISH.find(x => x[0] === f), lvl = Math.min(99, F[7] + 3), cropVal = (ITEMS['crop_' + crop] || { val: 5 }).val;
  farmCook(id, name, F[2], lvl, Math.round(F[8] * 1.25), F[9] + 4, { [f]: 1, ['crop_' + crop]: 1 }, F[10] + cropVal + 2);
  ITEMS[id].dish = { vessel, fish: F[2], crop: (ITEMS['crop_' + crop] || {}).col || '#8ab060' };
});

/* Gear: melee */
const PIECES = [['weapon', 'dagger', 'dagger', 1, 0, .6], ['weapon', 'hammer', 'warhammer', 3, 3, 1.1], ['weapon', 'sword', 'sword', 2, 0, .8], ['head', 'helm', 'full helm', 2, 2, .5], ['shield', 'shield', 'kiteshield', 3, 4, .8], ['legs', 'legs', 'platelegs', 3, 6, 1], ['body', 'body', 'platebody', 5, 8, 1.4]];
const PIECE_IC = { dagger: 'dagger', hammer: 'hammer', weapon: 'sword', head: 'helm', shield: 'shield', legs: 'legs', body: 'body' };
TIERS.forEach((t, i) => PIECES.forEach(([slot, key, label, bars, off, f]) => {
  const P = t.P, b = {};
  if (key === 'dagger') { b.atk = Math.round(P * 1.15); b.str = Math.round(P * .55); }
  else if (key === 'hammer') { b.atk = Math.round(P * .8); b.str = Math.round(P * 1.25); }
  else if (slot === 'weapon') { b.atk = P; b.str = Math.round(P * .85); }
  else b.def = Math.round(P * { head: .35, shield: .55, legs: .6, body: .9 }[slot]);
  const id = `${t.id}_${key}`, val = Math.round(t.base * f);
  mk(id, { name: `${t.name} ${label}`, ic: PIECE_IC[key] || PIECE_IC[slot], wtype: slot === 'weapon' ? key : undefined, col: t.col, val, type: 'gear', slot, style: slot === 'weapon' ? 'melee' : undefined, req: { [slot === 'weapon' ? 'attack' : 'defence']: t.equip }, b, tier: i });
  addR({ id: 'smith_' + id, skill: 'smithing', tab: slot === 'weapon' ? 'Weapons' : 'Armour', name: `${t.name} ${label}`, lvl: Math.min(99, t.bar + off), /* skills cap at 99: the astral platebody (bar 90 + 10) was uncraftable */ xp: Math.round(bars * 12.5 * (1 + i * .25)), t: 3000, in: { ['bar_' + t.id]: bars }, out: { [id]: 1 }, ev: 'smith' });
}));

/* Gear: leather (ranged armour) */
const LEATHER = [
  { id: 'leather', name: 'Leather', hide: 'cowhide', col: '#b08a5e', equip: 1, craft: 1, P: 5, base: 15, xp: 14 },
  { id: 'frost', name: 'Frostpelt', hide: 'frost_pelt', col: '#a8c8e0', equip: 20, craft: 30, P: 12, base: 70, xp: 30 },
  { id: 'bog', name: 'Bogscale', hide: 'bogscale', col: '#6f9f6a', equip: 40, craft: 50, P: 24, base: 240, xp: 50 },
  { id: 'drake', name: 'Drakehide', hide: 'drakehide', col: '#58c27e', equip: 60, craft: 70, P: 40, base: 800, xp: 80 },
];
const LPIECES = [['head', 'coif', 'coif', 2, 0, .35, 'helm'], ['legs', 'chaps', 'chaps', 3, 3, .6, 'legs'], ['body', 'vest', 'body', 4, 6, .9, 'body']];
LEATHER.forEach((t, i) => LPIECES.forEach(([slot, key, label, n, off, f, ic]) => {
  const id = `${t.id}_${key}`;
  mk(id, { name: `${t.name} ${label}`, ic, col: t.col, val: Math.round(t.base * (f + .4)), type: 'gear', slot, req: i === 0 ? { defence: 1 } : { ranged: t.equip }, b: { def: Math.round(t.P * f * .8), rng: Math.round(t.P * f * .45) }, tier: i, lth: 1 }); /* basic leather is everyone's first armour; finer hides need Ranged */
  addR({ id: 'craft_' + id, skill: 'crafting', tab: 'Leather', name: `${t.name} ${label}`, lvl: t.craft + off, xp: t.xp * n, t: 2600, in: { [t.hide]: n }, out: { [id]: 1 }, ev: 'craft' });
}));

/* Bows, staves, arrows */
const BW = [['normal', 'Shortbow', 'Apprentice staff', 1, 5, 6, 5, 20, 30], ['oak', 'Oak shortbow', 'Oak staff', 10, 20, 12, 11, 34, 80], ['willow', 'Willow shortbow', 'Willow staff', 20, 35, 20, 19, 60, 200], ['maple', 'Maple shortbow', 'Maple staff', 30, 50, 30, 29, 90, 520], ['yew', 'Yew shortbow', 'Yew staff', 40, 65, 42, 41, 140, 1400], ['magic', 'Magic shortbow', 'Magic staff', 50, 80, 56, 55, 200, 4000], ['elder', 'Elder shortbow', 'Elder staff', 60, 90, 72, 70, 280, 12000]];
BW.forEach(([w, bname, sname, equip, craft, rng, mag, xp, val], i) => {
  const wc = WOOD.find(x => x[0] === w)[3];
  mk('bow_' + w, { name: bname, ic: 'bow', col: wc, val, type: 'gear', slot: 'weapon', style: 'ranged', req: { ranged: equip }, b: { rng }, tier: i });
  addR({ id: 'craft_bow_' + w, skill: 'crafting', tab: 'Bows', name: bname, lvl: craft, xp, t: 2800, in: { ['log_' + w]: 2 }, out: { ['bow_' + w]: 1 }, ev: 'craft' });
  mk('staff_' + w, { name: sname, ic: 'staff', col: wc, val: Math.round(val * 1.1), type: 'gear', slot: 'weapon', style: 'magic', req: { magic: equip }, b: { mag }, tier: i });
  addR({ id: 'craft_staff_' + w, skill: 'crafting', tab: 'Staves', name: sname, lvl: craft + 3, xp: Math.round(xp * 1.1), t: 2800, in: { ['log_' + w]: 2, rune: 4 }, out: { ['staff_' + w]: 1 }, ev: 'craft' });
});
const ARR_STR = [3, 7, 12, 19, 28, 40, 54], ARR_VAL = [1, 2, 3, 6, 12, 28, 60];
TIERS.forEach((t, i) => {
  mk('arrow_' + t.id, { name: t.name + ' arrows', ic: 'arrow_ammo', col: t.col, val: ARR_VAL[i], type: 'ammo', slot: 'ammo', req: { ranged: t.equip }, b: { rngStr: ARR_STR[i] }, tier: i, buy: Math.ceil(ARR_VAL[i] * 2.5) + 1 });
  addR({ id: 'craft_arrow_' + t.id, skill: 'crafting', tab: 'Arrows', name: t.name + ' arrows (12)', lvl: t.bar + 1, xp: 12 + i * 12, t: 2400, in: { ['bar_' + t.id]: 1, feather: 5 }, out: { ['arrow_' + t.id]: 12 }, ev: 'craft' });
});

/* Robes (shop and boss only) */
const ROBES = [
  { id: 'apprentice', name: 'Apprentice', col: '#7f8cff', req: 1, P: 3, base: 40 },
  { id: 'adept', name: 'Adept', col: '#5f93df', req: 15, P: 7, base: 160 },
  { id: 'mystic', name: 'Mystic', col: '#9b87e0', req: 30, P: 13, base: 520 },
  { id: 'archmage', name: 'Archmage', col: '#d98ad1', req: 45, P: 21, base: 1700 },
];
ROBES.forEach((r, i) => [['head', 'hood', .4, 'helm'], ['body', 'robe top', 1, 'body'], ['legs', 'robe bottom', .7, 'legs']].forEach(([slot, label, f, ic]) =>
  mk(`robe_${r.id}_${slot}`, { name: `${r.name} ${label}`, ic, col: r.col, val: Math.round(r.base * f), type: 'gear', slot, req: { magic: r.req }, b: { def: Math.round(r.P * f * .5), mag: Math.round(r.P * f * 1.3) }, tier: i })));

/* Jewellery */
const JEW = [['sapphire', 20, 24, { mag: 4 }, { mag: 7, def: 2 }], ['emerald', 27, 31, { rng: 4 }, { rng: 7, def: 2 }], ['ruby', 34, 40, { str: 4 }, { str: 7, atk: 3 }], ['diamond', 43, 50, { atk: 3, def: 3, str: 3 }, { atk: 6, str: 6, def: 6, rng: 4, mag: 4 }]];
JEW.forEach(([g, rl, al, rb, ab], i) => {
  const gi = GEMS[i], rxp = [40, 55, 70, 100][i], axp = [60, 80, 100, 150][i];
  mk('ring_' + g, { name: `${gi[1]} ring`, ic: 'ring', col: gi[2], val: [150, 320, 560, 1400][i], type: 'gear', slot: 'ring', b: rb, tier: i });
  mk('amulet_' + g, { name: `${gi[1]} amulet`, ic: 'amulet', col: gi[2], val: [260, 520, 900, 2200][i], type: 'gear', slot: 'amulet', b: ab, tier: i });
  addR({ id: 'craft_ring_' + g, skill: 'crafting', tab: 'Jewellery', name: `${gi[1]} ring`, lvl: rl, xp: rxp, t: 2600, in: { bar_gold: 1, ['gem_' + g]: 1 }, out: { ['ring_' + g]: 1 }, ev: 'craft' });
  addR({ id: 'craft_amulet_' + g, skill: 'crafting', tab: 'Jewellery', name: `${gi[1]} amulet`, lvl: al, xp: axp, t: 2800, in: { bar_gold: 1, ['gem_' + g]: 1 }, out: { ['amulet_' + g]: 1 }, ev: 'craft' });
});

mk('cloth', { name: 'Woollen cloth', ic: 'hide', col: '#efe8d8', val: 30, type: 'resource' });
addR({ id: 'craft_cloth', skill: 'crafting', tab: 'Leather', name: 'Woollen cloth', lvl: 12, xp: 25, t: 2200, in: { wool: 2 }, out: { cloth: 1 }, ev: 'craft' });
/* Leather string from a cowhide, then wooden traps: Fieldwork's first gear and Beastmastery's first capture trap. */
mk('string', { name: 'Leather string', ic: 'bit', col: '#c8a070', val: 3, type: 'craft', sub: 'Twisted from hide, flax or sinew. Used in traps, shields and crossbows.' });
mk('wooden_trap', { name: 'Wooden trap', ic: 'bit', col: '#a8784a', val: 9, type: 'craft', trap: true, sub: 'Used in fieldwork, and for catching small beasts.' });
addR({ id: 'craft_string', skill: 'crafting', tab: 'Leather', name: 'Leather string', lvl: 1, xp: 6, t: 1800, in: { cowhide: 1 }, out: { string: 3 }, ev: 'craft' });
addR({ id: 'craft_trap', skill: 'crafting', tab: 'Leather', name: 'Wooden trap', lvl: 2, xp: 12, t: 2400, in: { log_normal: 2, string: 1 }, out: { wooden_trap: 1 }, ev: 'craft' });
/* Wooden shields (Nov 2026): a lighter alternative to metal kiteshields. About 60% of the defence of the metal shield at
   the same requirement, plus a ranged or magic bonus, so archers and casters have a reason to carry one. */
D.WOOD_SHIELDS = [
  ['hazel', 'Hazel buckler', 5, 1, { def: 1, rng: 1 }], ['ash', 'Ash round shield', 24, 12, { def: 3, mag: 2 }],
  ['palm', 'Palm wicker shield', 29, 15, { def: 4, rng: 3 }], ['cedar', 'Cedar heater', 42, 25, { def: 7, mag: 4 }],
  ['pine', 'Pine tower shield', 54, 32, { def: 9, rng: 5 }], ['mangrove', 'Mangrove ward', 69, 42, { def: 12, mag: 7 }],
  ['cinderbark', 'Cinderbark shield', 82, 50, { def: 17, rng: 9 }], ['windpine', 'Windpine aegis', 93, 56, { def: 20, mag: 11 }],
  ['wraithbark', 'Wraithbark bulwark', 99, 60, { def: 22, rng: 8, mag: 8 }]
];
D.WOOD_SHIELDS.forEach(([log, name, lvl, dreq, b], i) => {
  const id = log + '_shield', val = Math.round(14 * Math.pow(1.62, i) + lvl * 2);
  mk(id, { name, ic: 'shield', col: (WOOD.find(w => w[0] === log) || [])[3] || '#a07a4f', val, type: 'gear', slot: 'shield', req: { defence: dreq }, b, tier: i, wood: true });
  addR({ id: 'craft_' + id, skill: 'crafting', tab: 'Shields', name, lvl, xp: Math.round(20 + lvl * 2.2), t: 2800, in: { ['log_' + log]: 4, string: 2 }, out: { [id]: 1 }, ev: 'craft' });
});
/* Skilling charms: amulets that make one non-combat skill faster (gathering) or more rewarding (making). A real
   alternative to combat amulets in the same slot, which saved preparations make easy to swap. */
D.CHARMS = [
  ['flint', 'Flint charm', 'woodcutting', 'speed', .05], ['quartz', 'Quartz charm', 'fishing', 'speed', .05],
  ['amber', 'Amber charm', 'farming', 'xp', .06], ['jet', 'Jet charm', 'thieving', 'speed', .05],
  ['jade', 'Jade charm', 'cooking', 'xp', .06], ['bloodstone', 'Bloodstone charm', 'mining', 'speed', .06],
  ['moonstone', 'Moonstone charm', 'research', 'xp', .07], ['bogiron', 'Bog-iron charm', 'smithing', 'xp', .07],
  ['obsidian', 'Obsidian charm', 'crafting', 'xp', .07], ['skyglass', 'Skyglass charm', 'herbalism', 'xp', .08],
  ['nullite', 'Nullite charm', 'hunting', 'xp', .08], ['silver', 'Silver charm', 'exploration', 'xp', .06]
];
D.CHARMS.forEach(([ore, name, skill, kind, amt]) => {
  const o = ORES.find(x => x[0] === ore), lvl = Math.min(99, o[4] + 2), id = ore + '_charm';
  mk(id, { name, ic: 'amulet', col: o[2], val: Math.round(o[7] * 4 + 10), type: 'gear', slot: 'amulet', b: {}, charm: { skill, [kind]: amt }, sub: `${kind === 'speed' ? `${Math.round(amt * 100)}% faster` : `+${Math.round(amt * 100)}% XP in`} ${skill === 'research' ? 'Scholarship' : skill.charAt(0).toUpperCase() + skill.slice(1)} while worn` });
  addR({ id: 'craft_' + id, skill: 'crafting', tab: 'Jewellery', name, lvl, xp: Math.round(15 + lvl * 1.8), t: 2600, in: { ['ore_' + ore]: 3, string: 1, ...(ore === 'nullite' ? { ore_voidstone: 1 } : {}) }, out: { [id]: 1 }, ev: 'craft' });
});
/* older materials stay useful: wolf pelts line the pine tower shield; gloomwood braces the wraithbark bulwark */
D.RECIPES.craft_pine_shield.in.wolf_pelt = 1; D.RECIPES.craft_wraithbark_shield.in.log_gloomwood = 2;

/* Boss trophies */
mk('chief_helm', { name: "Grubnash's war-helm", ic: 'helm', col: '#8fbf6a', val: 600, type: 'gear', slot: 'head', req: { defence: 5 }, b: { def: 2, str: 3 }, rare: 1 });
mk('barnacle_cutlass', { name: "Barnacle's cutlass", ic: 'sword', col: '#6fc7d8', val: 2400, type: 'gear', slot: 'weapon', style: 'melee', req: { attack: 22 }, b: { atk: 26, str: 24 }, rare: 1 });
/* Captain Hrod's watch-lamp: kept from Cold Edge's closing quest (js/quest_story.js), a little under Frostmaw's pendant */
mk('watch_lamp', { name: 'Long Night watch-lamp', ic: 'amulet', col: '#f0b848', val: 3000, type: 'gear', slot: 'amulet', b: { atk: 3, str: 3, def: 6, rng: 3, mag: 3 }, rare: 1, flavour: 'Captain Hrod’s grandfather carried it on the long night watch.' });
mk('frostmaw_pendant', { name: 'Frostmaw pendant', ic: 'amulet', col: '#bfe6ff', val: 6000, type: 'gear', slot: 'amulet', b: { atk: 7, str: 7, def: 8, rng: 5, mag: 5 }, rare: 1 });
mk('witch_staff', { name: "Morwenna's bog staff", ic: 'staff', col: '#b79cff', val: 14000, type: 'gear', slot: 'weapon', style: 'magic', req: { magic: 38 }, b: { mag: 58 }, rare: 1 });
mk('emberfang_bow', { name: 'Emberfang bow', ic: 'bow', col: '#ff8a4a', val: 45000, type: 'gear', slot: 'weapon', style: 'ranged', req: { ranged: 52 }, b: { rng: 84 }, rare: 1 });

/* Tools: tier 0 is free and always owned */
D.TOOL_TIERS = ['Basic', 'Reinforced', 'Steel-tipped', 'Mithril', 'Adamant', 'Runic'];
D.TOOL_PRICE = [0, 120, 700, 3500, 16000, 65000];
D.TOOL_SPEED = [0, .08, .16, .25, .35, .45];
D.TOOLS = [['rod', 'fishing', 'rod', 'Fishing rod'], ['axe', 'woodcutting', 'woodcutting', 'Axe'], ['pick', 'mining', 'mining', 'Pickaxe'], ['gloves', 'thieving', 'glove', 'Thief gloves'], ['hoe', 'farming', 'hoe', 'Hoe']];
D.TOOLS.forEach(([k, sk, ic, label]) => { for (let t = 1; t <= 5; t++) mk(`tool_${k}_${t}`, { name: `${D.TOOL_TIERS[t]} ${label.toLowerCase()}`, ic, col: TIERS[t].col, val: Math.round(D.TOOL_PRICE[t] / 3), buy: D.TOOL_PRICE[t], type: 'tool', toolSkill: sk, tier: t }); });

/* ---------- Spells ---------- */
D.SPELLS = [
  { id: 'spark', name: 'Spark', lvl: 1, max: 4, runes: 1 },
  { id: 'frost', name: 'Frost Bolt', lvl: 12, max: 9, runes: 2 },
  { id: 'fire', name: 'Fire Surge', lvl: 26, max: 16, runes: 3 },
  { id: 'storm', name: 'Storm Lance', lvl: 42, max: 25, runes: 4 },
  { id: 'aether', name: 'Aether Blast', lvl: 56, max: 36, runes: 5 },
];
D.ALCH = [{ id: 'low', name: 'Low Alchemy', lvl: 16, mult: 1.5, runes: 2, xp: 31 }, { id: 'high', name: 'High Alchemy', lvl: 40, mult: 2, runes: 3, xp: 65 }];

/* ---------- Towns ---------- */
D.TOWNS = [
  { id: 'willowbrook', name: 'Withy Green', tag: 'Farming hamlet', col: '#82b957', x: 100, y: 400, boss: 'grubnash', blurb: 'One lane, a pond, a church and thirty houses, half of them empty since the market stopped.' },
  { id: 'mossbarrow', name: 'Mossbarrow', tag: 'Market village', col: '#b8864f', x: 215, y: 290, boss: 'oldtusk', blurb: 'A market town with too many geese. Something has been knocking the fences down at night.' },
  { id: 'saltmere', name: 'Saltmere', tag: 'Harbour town', col: '#4fb3c8', x: 345, y: 200, boss: 'barnacle', blurb: 'A steep fishing harbour that smells of tar. The herring boats come in at five.' },
  { id: 'ironpeak', name: 'Cold Edge', tag: 'Dwarven mountain hold', col: '#a7b4c0', x: 480, y: 325, boss: 'frostmaw', blurb: 'A mining hold cut into the cliff. There’s ore in every wall and a lot of snow outside.' },
  { id: 'gloomfen', name: 'Mucklefen', tag: 'Haunted marsh', col: '#9b87e0', x: 600, y: 165, boss: 'morwenna', blurb: 'Stilt houses and boardwalks. The graveyard is the only dry ground, and it isn’t very dry.' },
  { id: 'emberfall', name: 'Smeltham', tag: 'Volcanic stronghold', col: '#e8703a', x: 720, y: 335, boss: 'pyrrhax', blurb: 'A walled town on a volcano. The smiths like it. Everyone else is saving up to move.' },
  { id: 'skyreach', name: 'Highstairs', tag: 'Monastery in the clouds', col: '#9fd8ff', x: 815, y: 150, boss: 'zephyrion', blurb: 'A monastery spread over several mountains, with rope bridges in between. They keep bees.' },
  { id: 'hollow', name: 'The Hollow Crown', tag: 'Fallen kingdom', col: '#8a5ad8', x: 905, y: 335, boss: 'hollowking', blurb: 'A flooded palace with one inn still open. The road stops here.' },
];
D.TOWN = Object.fromEntries(D.TOWNS.map((t, i) => (t.idx = i, [t.id, t])));

/* ---------- Monsters ---------- */
D.MON = {}; D.MONLIST = [];
const mon = (id, name, town, cl, hp, max, att, def, coins, col, drops, boss) => { hp = Math.round(hp * .62); max = Math.max(1, Math.round(max * .72)); if (boss && boss.special) boss.special.mult = 1.5; const m = { id, name, town, cl, hp, max, att, def, coins, col, drops: drops || [], boss }; D.MON[id] = m; D.MONLIST.push(m); };
mon('chicken', 'Chicken', 'willowbrook', 1, 3, 1, 1, 1, [0, 3], '#e8d8a0', [['feather', [4, 9], .85]]);
mon('rat', 'Giant rat', 'willowbrook', 3, 5, 1, 2, 2, [0, 2], '#a6998a', []);
mon('goblin', 'Goblin', 'willowbrook', 5, 7, 2, 3, 2, [3, 14], '#6fb35e', [['rune', [1, 3], .08]]);
mon('cow', 'Cow', 'willowbrook', 8, 10, 2, 3, 4, [0, 5], '#d6c2a4', [['cowhide', [1, 1], 1]]);
/* Bosses 2-8 retuned Nov 2026 with field-guide counters (scripts/sim-bosses.cjs COUNTER=1): fully prepared ~75-95% at the requirement. */
/* First boss, tuned Nov 2026 (scripts/sim-opening.cjs): a beginner reaches combat 8 in ~21 minutes. His health is scaled by D.BOSS_EDGE (data3.js, 13 Dec 2026): a hero at combat 8 with bronze armour and 15 cooked fish wins about 70%, one who brings more food nearly always. */
mon('grubnash', 'Grubnash the Goblin Chief', 'willowbrook', 12, 32, 4, 7, 6, [80, 160], '#8fbf6a', [['cowhide', [2, 3], .5], ['chief_helm', [1, 1], .12]], { req: 8, first: 'chief_helm', special: { every: 4, mult: 1.8, name: 'War cry' }, short: 'Grubnash' });
mon('boar', 'Wild boar', 'mossbarrow', 10, 14, 3, 9, 8, [2, 10], '#9a6a4a', [['boar_tusk', [1, 1], .5]]);
mon('wolf', 'Grey wolf', 'mossbarrow', 13, 18, 3, 12, 10, [0, 4], '#9aa0a8', [['wolf_pelt', [1, 1], .7]]);
mon('scarecrow', 'Haunted scarecrow', 'mossbarrow', 16, 22, 4, 14, 14, [5, 20], '#d9b860', [['seed_wheat', [1, 3], .25], ['seed_pumpkin', [1, 1], .05]]);
mon('oldtusk', 'Old Tusk the Boar King', 'mossbarrow', 26, 96, 6, 18, 16, [150, 300], '#b07a4a', [['boar_tusk', [2, 4], 1], ['tusk_charm', [1, 1], .12]], { req: 18, first: 'tusk_charm', special: { every: 4, mult: 1.6, name: 'Trampling charge' }, short: 'Old Tusk' });
mon('crab', 'Rock crab', 'saltmere', 12, 18, 3, 9, 14, [0, 8], '#d9825a', [['gem_sapphire', [1, 1], .03]]);
mon('bandit', 'Bandit', 'saltmere', 18, 26, 5, 16, 14, [14, 40], '#b08a6a', [['rune', [2, 5], .15], ['gem_sapphire', [1, 1], .03]]);
mon('smuggler', 'Smuggler', 'saltmere', 22, 32, 6, 20, 18, [20, 60], '#8aa0b0', [['rune', [2, 6], .15], ['feather', [3, 8], .3]]);
mon('pirate', 'Pirate', 'saltmere', 28, 42, 8, 26, 24, [35, 95], '#c46a4a', [['gem_emerald', [1, 1], .03], ['old_bone', [1, 1], .3]]);
mon('barnacle', 'Captain Barnacle', 'saltmere', 36, 100, 10, 28, 26, [250, 500], '#6fc7d8', [['gem_emerald', [1, 2], .5], ['barnacle_cutlass', [1, 1], .12]], { req: 25, first: 'barnacle_cutlass', special: { every: 4, mult: 1.7, name: 'Cannon volley' }, short: 'Barnacle' });
mon('bat', 'Cave bat', 'ironpeak', 30, 30, 5, 25, 18, [10, 30], '#7a6a8a', []);
mon('icewolf', 'Ice wolf', 'ironpeak', 38, 42, 8, 36, 32, [0, 10], '#bfe0f0', [['frost_pelt', [1, 1], .8]]);
mon('raider', 'Dwarf raider', 'ironpeak', 42, 50, 9, 40, 40, [60, 150], '#c0a070', [['ore_coal', [2, 5], .3], ['gem_ruby', [1, 1], .03]]);
mon('troll', 'Mountain troll', 'ironpeak', 48, 70, 12, 46, 44, [80, 200], '#8a9a78', [['troll_bone', [1, 1], .7], ['gem_ruby', [1, 1], .04]]);
mon('frostmaw', 'Frostmaw the Ice Troll', 'ironpeak', 56, 298, 21, 46, 42, [600, 1100], '#bfe6ff', [['frost_pelt', [3, 5], 1], ['frostmaw_pendant', [1, 1], .1]], { req: 45, first: 'frostmaw_pendant', special: { every: 4, mult: 1.8, name: 'Glacier slam' }, short: 'Frostmaw' });
mon('zombie', 'Bog zombie', 'gloomfen', 52, 80, 12, 50, 40, [60, 150], '#7a9a6a', [['old_bone', [1, 1], .8]]);
mon('skeleton', 'Marsh skeleton', 'gloomfen', 56, 90, 14, 56, 54, [70, 170], '#cfd6d4', [['old_bone', [1, 2], .9], ['gem_ruby', [1, 1], .04]]);
mon('bogsnapper', 'Bogsnapper', 'gloomfen', 62, 110, 16, 62, 60, [0, 30], '#5f8a4a', [['bogscale', [1, 1], .8]]);
mon('wraith', 'Fen wraith', 'gloomfen', 68, 120, 18, 70, 62, [150, 320], '#9b87e0', [['rune', [6, 14], .4], ['gem_diamond', [1, 1], .02]]);
mon('morwenna', 'Morwenna the Bog Witch', 'gloomfen', 76, 300, 25, 62, 58, [1500, 2600], '#b79cff', [['bogscale', [3, 6], 1], ['gem_diamond', [1, 2], .5], ['witch_staff', [1, 1], .1]], { req: 65, first: 'witch_staff', special: { every: 4, mult: 1.8, name: 'Hex' }, short: 'Morwenna' });
mon('imp', 'Fire imp', 'emberfall', 64, 90, 15, 62, 56, [80, 200], '#ff8a4a', [['rune', [4, 10], .35]]);
mon('hound', 'Lava hound', 'emberfall', 72, 130, 20, 72, 66, [120, 300], '#e0573f', [['ember_core', [1, 1], .03]]);
mon('drake', 'Ember drake', 'emberfall', 80, 170, 25, 82, 78, [200, 480], '#58c27e', [['drakehide', [1, 1], .85], ['gem_diamond', [1, 1], .04]]);
mon('emberlord', 'Cinder knight', 'emberfall', 86, 220, 30, 88, 84, [300, 650], '#c88a5a', [['ember_core', [1, 1], .06], ['gem_diamond', [1, 1], .05]]);
mon('pyrrhax', 'Pyrrhax the Ember Wyrm', 'emberfall', 98, 709, 35, 82, 78, [6000, 9000], '#ff6a3a', [['wyrm_scale', [1, 1], 1], ['ember_core', [2, 4], 1], ['emberfang_bow', [1, 1], .1]], { req: 80, first: 'emberfang_bow', special: { every: 4, mult: 1.7, name: 'Wyrmfire' }, short: 'Pyrrhax' });
mon('hawk', 'Storm hawk', 'skyreach', 88, 200, 28, 90, 80, [300, 700], '#9fd8ff', [['feather', [10, 30], .8], ['gem_diamond', [1, 1], .05]]);
mon('golem', 'Sky golem', 'skyreach', 94, 260, 32, 96, 100, [400, 900], '#c8c0a8', [['ore_astralite', [1, 2], .3]]);
mon('wyvern', 'Cloud wyvern', 'skyreach', 100, 300, 36, 100, 95, [500, 1100], '#e2d4ff', [['drakehide', [1, 2], .6], ['ember_core', [1, 1], .08]]);
mon('zephyrion', 'Zephyrion the Storm Roc', 'skyreach', 110, 613, 54, 92, 88, [10000, 15000], '#bfe8ff', [['ore_astralite', [3, 6], 1], ['storm_feather', [1, 1], .1]], { req: 90, first: 'storm_feather', special: { every: 4, mult: 1.6, name: 'Thunder dive' }, short: 'Zephyrion' });
mon('voidknight', 'Void knight', 'hollow', 104, 320, 38, 104, 104, [700, 1500], '#6a4aa8', [['ore_voidstone', [1, 1], .3]]);
mon('shade', 'Hollow shade', 'hollow', 108, 340, 40, 110, 100, [800, 1700], '#3a2a5a', [['rune', [20, 40], .5]]);
mon('horror', 'Abyssal horror', 'hollow', 112, 380, 42, 112, 108, [1000, 2000], '#8a3a6a', [['gem_diamond', [1, 2], .2], ['wyrm_scale', [1, 1], .03]]);
mon('hollowking', 'The Hollow King', 'hollow', 126, 1065, 50, 104, 100, [25000, 40000], '#b08aff', [['ore_voidstone', [3, 6], 1], ['hollow_crown', [1, 1], .1]], { req: 97, first: 'hollow_crown', special: { every: 4, mult: 1.6, name: 'Crown of sorrow' }, short: 'The Hollow King' });

/* ---------- Combat loot: every monster also rolls on its town's loot table ---------- */
mk('coin_pouch', { name: 'Coin pouch', ic: 'pouch', col: '#f3d58a', val: 0, type: 'container', sub: 'Open it for coins. You get more from the later towns.' });
mk('treasure_chest', { name: 'Treasure chest', ic: 'pouch', col: '#ffb84a', val: 0, type: 'container', rare: 1, sub: 'Open it for coins, a gem or two and sometimes a piece of the town’s gear.' });
/* rarity labels are bands of one number, a drop entry's own chance per kill (Part C Task 19): each creature carries many
   low-chance entries, so the bands were moved until the first hour's counts fall in name order (Common > Uncommon > Rare
   > Epic, Epic in single digits; scripts/audit-rarity.cjs, tests/rarity-tiers.cjs). Only the labels moved: no chance changed. */
D.RARITY = [['common', 'Common', '#c9c3b3', .1], ['uncommon', 'Uncommon', '#5cc08a', .02], ['rare', 'Rare', '#5f9bff', .005], ['epic', 'Elite', '#c07aff', 0]];
D.RARITY_BEFORE = [.2, .05, .012]; /* the old bands, kept for the audit's before/after table */
D.rarityOf = p => D.RARITY.find(r => p >= r[3]);
const TOWN_LOOT = {
  willowbrook: { gear: [0], extra: [['seed_potato', [1, 3], .04], ['bread', [1, 2], .03], ['gem_sapphire', [1, 1], .008]] },
  mossbarrow: { gear: [0, 1], extra: [['seed_onion', [1, 3], .04], ['seed_cabbage', [1, 2], .025], ['gem_sapphire', [1, 1], .01]] },
  saltmere: { gear: [1], extra: [['arrow_bronze', [5, 15], .04], ['raw_trout', [1, 3], .04], ['gem_emerald', [1, 1], .008]] },
  ironpeak: { gear: [2], extra: [['ore_coal', [2, 4], .05], ['arrow_iron', [5, 15], .03], ['gem_ruby', [1, 1], .008]] },
  gloomfen: { gear: [3], extra: [['seed_goldleaf', [1, 2], .03], ['rune', [5, 12], .05], ['gem_diamond', [1, 1], .005]] },
  emberfall: { gear: [4], extra: [['ember_core', [1, 1], .008], ['arrow_mithril', [5, 15], .03], ['gem_diamond', [1, 1], .008]] },
  skyreach: { gear: [5], extra: [['seed_starfruit', [1, 1], .02], ['gem_diamond', [1, 2], .01]] },
  hollow: { gear: [5, 6], extra: [['ore_voidstone', [1, 1], .02], ['gem_diamond', [1, 2], .012]] },
};
D.TOWN_GEAR = {};
Object.entries(TOWN_LOOT).forEach(([town, L]) => {
  const gear = L.gear.flatMap(t => [...PIECES.map(p => `${TIERS[t].id}_${p[1]}`), `bow_${BW[t][0]}`, `staff_${BW[t][0]}`]).filter(id => ITEMS[id]);
  D.TOWN_GEAR[town] = gear;
  D.MONLIST.filter(m => m.town === town).forEach(m => {
    const add = (id, n, p) => { if (!m.drops.some(d => d[0] === id)) m.drops.push([id, n, p]); };
    if (m.boss) { add('coin_pouch', [1, 1], .5); add('treasure_chest', [1, 1], .12); gear.forEach(id => add(id, [1, 1], .02)); }
    else { add('coin_pouch', [1, 1], .05); add('treasure_chest', [1, 1], .004); gear.forEach(id => add(id, [1, 1], .006 / L.gear.length)); L.extra.forEach(([id, n, p]) => add(id, n, p)); }
  });
});

/* ---------- Unique gear (Nov 2026): a signature effect instead of bigger numbers ----------
   Each unique carries `unique: { key, name, text }`; the combat engine reads the keys of equipped items (DQ.uniqueFx).
   New uniques have modest stats for their level, so wearing one is a choice, not an automatic upgrade. They drop rarely
   from one regional monster, with a bad-luck guarantee on the first copy (engine.js kill). Boss trophies gain effects too. */
const U = (key, name, text) => ({ key, name, text });
Object.entries({
  chief_helm: U('roar', 'Battle roar', 'First enemy attack each fight misses'),
  tusk_charm: U('hide', 'Thick hide', 'Normal attacks: −15% damage taken'),
  barnacle_cutlass: U('riposte', 'Riposte', 'When hit: 20% chance to counter for up to max hit'),
  frostmaw_pendant: U('slow', 'Rime', 'Enemies attack 15% slower'), /* 'Frostbite' is now a named dagger (js/rare_weapons.js) */
  witch_staff: U('curse', 'Bog hex', 'Spell hits: enemy −5% damage per stack (max 15%)'),
  emberfang_bow: U('ember', 'Ember arrows', 'Each shot: + fire damage up to 25% of max hit'),
  storm_feather: U('swift', 'Gale', '+10% attack speed'),
  hollow_crown: U('sovereign', 'Crown of sorrow', '8% lifesteal, boss specials −20%')
}).forEach(([id, u]) => { if (ITEMS[id]) ITEMS[id].unique = u; });
const uq = (id, o) => mk(id, Object.assign({ type: 'gear', rare: 1 }, o));
uq('leechfang', { name: 'Leechfang', ic: 'dagger', col: '#9a3a4a', val: 400, slot: 'weapon', wtype: 'dagger', style: 'melee', req: { attack: 12 }, b: { atk: 10, str: 5 }, unique: U('lifesteal', 'Leech', '20% lifesteal'), flavour: 'Always slightly warm. A pedlar sold it to a man in Mossbarrow, who was found by the wolves.' });
uq('wyrdwood_bow', { name: 'Wyrdwood longbow', ic: 'bow', col: '#6a8a4a', val: 450, slot: 'weapon', style: 'ranged', req: { ranged: 14 }, b: { rng: 11 }, unique: U('marked', "Hunter's mark", 'First 3 shots each fight: sure hit, +50% damage'), flavour: 'Cut from a tree in the middle of a wheat field, the one the scarecrows stand round.' });
uq('thornback_buckler', { name: 'Thornback buckler', ic: 'shield', col: '#c87a5a', val: 500, slot: 'shield', req: { defence: 15 }, b: { def: 5 }, unique: U('thorns', 'Thorns', 'Reflects 35% of damage taken'), flavour: 'A whole rock crab shell strapped to a board. It still smells of low tide.' });
uq('vipers_kiss', { name: "Viper's kiss", ic: 'sword', col: '#5aa86a', val: 900, slot: 'weapon', wtype: 'sword', style: 'melee', req: { attack: 20 }, b: { atk: 13, str: 10 }, unique: U('poison', 'Venom', 'On hit: poison stack (max 3), each deals 12% of max hit per enemy attack'), flavour: 'A thin blade with a groove for the poison. Bandits on the coast road carry them up the left sleeve.' });
uq('gale_sabre', { name: 'Gale sabre', ic: 'sword', col: '#8fd0e0', val: 1400, slot: 'weapon', wtype: 'sword', style: 'melee', req: { attack: 28 }, b: { atk: 20, str: 16 }, unique: U('twin', 'Twin cut', '20% chance: hit twice'), flavour: 'So light that new owners tend to swing it into the ceiling.' });
uq('wardens_greathelm', { name: "Warden's greathelm", ic: 'helm', col: '#7a8aa0', val: 1500, slot: 'head', req: { defence: 25 }, b: { def: 6 }, unique: U('bulwark', 'Bulwark', 'Boss specials: −35% damage'), flavour: 'Saltmere’s harbour wardens wore these on the sea wall. Yours has somebody else’s name in it.' });
uq('smugglers_knot', { name: "Smuggler's knot", ic: 'ring', col: '#b89a5a', val: 1500, slot: 'ring', b: {}, unique: U('fortune', "Smuggler's luck", '+25% drop chance, +5% coins'), flavour: 'A ring of tarred rope. Show it in the coves and somebody will put the kettle on.' });
uq('thunderclap_maul', { name: 'Thunderclap maul', ic: 'hammer', col: '#c8b860', val: 4000, slot: 'weapon', wtype: 'hammer', style: 'melee', req: { attack: 40 }, b: { atk: 24, str: 38 }, unique: U('stun', 'Thunderclap', '12% chance on hit: stun (enemy skips an attack)'), flavour: 'Trolls use it to break the ice on ponds, so they can get at the fish.' });
uq('stormcaller_staff', { name: 'Stormcaller staff', ic: 'staff', col: '#9ab8ff', val: 3500, slot: 'weapon', style: 'magic', req: { magic: 30 }, b: { mag: 25 }, unique: U('arc', 'Arc', '20% chance: extra hit for half damage'), flavour: 'It belonged to a weather-witch in the next valley. Raiders took it, and it has rained on them since.' });
uq('berserkers_torc', { name: "Berserker's torc", ic: 'amulet', col: '#c86a3a', val: 6000, slot: 'amulet', b: { str: 6 }, unique: U('fury', 'Fury', '+10% damage, up to +40% at low health'), flavour: 'Came out of the fen on a very old skeleton. It took two people to undo the clasp.' });
uq('salamander_coat', { name: 'Salamander coat', ic: 'body', col: '#e0703a', val: 20000, slot: 'body', req: { defence: 70 }, b: { def: 40 }, lth: 1, unique: U('laststand', 'Last stand', 'Survive one fatal blow per fight on 1 health'), flavour: 'Drake leather, singed at the hem. It has been on fire at least twice.' });
/* what each signature effect is good for: shown with the item so a find can suggest a plan */
D.UNIQUE_USE = { lifesteal: 'long fights when food is short', marked: 'a fast opening against tough targets', thorns: 'enemies that hit often', poison: 'long boss fights', twin: 'quick kills and steady damage', bulwark: 'bosses with heavy special attacks', fortune: 'collecting drops and coins in easy fights', stun: 'bosses that hit hard', arc: 'magic users who want more damage', fury: 'fighting on at low health', laststand: 'a safety net in a fight you might lose', roar: 'a safer start to a fight', hide: 'enemies that land many small hits', riposte: 'trading blows with hard hitters', slow: 'long fights and quick attackers', curse: 'mages in long fights', ember: 'fire-weak enemies, with a bow', swift: 'every kind of fight', sovereign: 'long boss fights' };
/* rare drops from one regional monster each (first copy guaranteed after about 2.5x the expected number of defeats) */
[['wolf', 'leechfang', 1 / 150], ['scarecrow', 'wyrdwood_bow', 1 / 150], ['crab', 'thornback_buckler', 1 / 160], ['bandit', 'vipers_kiss', 1 / 180], ['pirate', 'gale_sabre', 1 / 200],
 ['troll', 'thunderclap_maul', 1 / 220], ['raider', 'stormcaller_staff', 1 / 220], ['zombie', 'berserkers_torc', 1 / 250], ['drake', 'salamander_coat', 1 / 260]]
  .forEach(([mon, id, p]) => { if (D.MON[mon]) D.MON[mon].drops.push([id, [1, 1], p]); });

/* ---------- Shops ---------- */
const metal = (...ts) => ts.flatMap(i => PIECES.map(p => `${TIERS[i].id}_${p[1]}`));
const bows = (...ws) => ws.flatMap(i => [`bow_${BW[i][0]}`, `staff_${BW[i][0]}`]);
const robes = (...rs) => rs.flatMap(i => ['head', 'body', 'legs'].map(s => `robe_${ROBES[i].id}_${s}`));
const tools = (...ts) => ts.flatMap(t => D.TOOLS.map(([k]) => `tool_${k}_${t}`));
const arrows = (...ts) => ts.map(i => 'arrow_' + TIERS[i].id);
const seeds = (...ids) => ids.map(c => 'seed_' + c);
D.SHOPS = {
  willowbrook: ['bread', 'feather', 'rune', 'feed', 'ore_copper', ...seeds('potato', 'pepper', 'onion', 'oats', 'flax'), ...tools(1), ...metal(0), ...arrows(0), ...bows(0), ...robes(0)],
  mossbarrow:  ['bread', 'feather', 'rune', 'feed', ...seeds('potato', 'pepper', 'onion', 'oats', 'flax', 'cabbage', 'sunbloom', 'wheat', 'strawberry', 'pumpkin'), ...tools(1, 2), ...metal(0, 1), ...arrows(0, 1), ...bows(0, 1), ...robes(0)],
  saltmere:    ['bread', 'feather', 'rune', 'feed', ...seeds('cabbage', 'wheat'), ...tools(1, 2), ...metal(1), ...arrows(0, 1), ...bows(1), ...robes(1)],
  ironpeak:    ['bread', 'feather', 'rune', 'feed', ...seeds('pumpkin', 'goldleaf'), ...tools(2, 3), ...metal(2), ...arrows(2), ...bows(2), ...robes(1, 2)],
  gloomfen:    ['bread', 'feather', 'rune', 'feed', ...seeds('goldleaf', 'sunbloom'), ...tools(3, 4), ...metal(3), ...arrows(3), ...bows(3, 4), ...robes(2, 3)],
  emberfall:   ['bread', 'feather', 'rune', 'feed', ...seeds('sunbloom', 'moonmelon'), ...tools(4, 5), ...metal(4, 5), ...arrows(4, 5), ...bows(5), ...robes(3)],
  skyreach:    ['bread', 'feather', 'rune', 'feed', ...seeds('moonmelon', 'starfruit'), ...tools(5), ...metal(5, 6), ...arrows(5, 6), ...bows(5, 6), ...robes(3)],
  hollow:      ['bread', 'feather', 'rune', 'feed', ...seeds('starfruit'), ...tools(5), ...metal(6), ...arrows(6), ...bows(6), ...robes(3)],
};
Object.values(ITEMS).forEach(it => { if (!it.buy) it.buy = Math.max(1, Math.ceil(it.val * 2.5)); });
/* a few wares cost more in one town than where they are grown (owner, 13 Dec 2026: Mossbarrow sells sunbloom seeds dearer
   than Mucklefen); DQ.buyPrice reads it for the town you stand in */
D.TOWN_PRICE = { mossbarrow: { seed_sunbloom: 300 } };

/* ---------- Quests ---------- */
const Q = (id, town, name, giver, adv, req, blurb, obj, reward) => ({ id, town, name, giver, adv, req, blurb, obj, reward });
D.QUESTS = [
  Q('first_steps', 'willowbrook', 'First Steps', 'Elder Peg', 1, null, 'I’m so glad you got my letter, pet. The goblins broke the winch on the well and took the bucket, so we’re all fetching water from the stream. Would you cut me five logs for a new winch? And we could do with five shrimp from the pond, because Mabel’s feeding half the village tonight. The rod and the axe are by the door, so help yourself.',
    [{ ev: 'catch', key: 'shrimp', n: 5, label: 'Catch 5 shrimp' }, { ev: 'chop', key: 'normal', n: 5, label: 'Chop 5 logs' }], { xp: { fishing: 80, woodcutting: 80 }, coins: 60 }),
  Q('goblin_menace', 'willowbrook', 'Goblin Menace', 'Sergeant Orrin', 1, null, 'Goblins raided the east farms on Tuesday night. They took a sack of barley, two hens and the Fenwicks’ washing. I counted six of them. I would go after them myself, but then there would be nobody on the gate. Will you deal with them, and come back and tell me how it went?',
    [{ ev: 'kill', key: 'goblin', n: 6, label: 'Defeat 6 goblins' }], { xp: { melee: 250, hitpoints: 120 }, coins: 120 }),
  Q('hungry_cook', 'willowbrook', 'The Hungry Cook', 'Mabel the Cook', 3, null, 'I’ve told everybody whose farm got raided to come here for their supper, love, and that’s fourteen people. They’re bringing bread and potatoes, but nobody’s got any fish. Could you cook me eight shrimp? Keep the heat low and don’t walk off and leave them, because they burn in no time.',
    [{ ev: 'cook', key: 'shrimp', n: 8, label: 'Cook 8 shrimp' }], { xp: { cooking: 350 }, coins: 150 }),
  Q('miners_pick', 'willowbrook', "A Miner's Pick", 'Old Brannoc', 6, null, 'Brannoc lost his pickaxe and his patience. Show him how it is done.',
    [{ ev: 'mine', key: 'copper', n: 6, label: 'Mine 6 copper ore' }, { ev: 'mine', key: 'tin', n: 6, label: 'Mine 6 tin ore' }], { xp: { mining: 300 }, coins: 150, items: { 'tool_pick_0.5': 1 } }),
  Q('chiefs_end', 'willowbrook', "The Chief's Last Stand", 'Sergeant Orrin', 6, 'goblin_menace', 'Grubnash has dug himself into the hill fort and decided that makes him a king. His goblins are using it as a base for the farm raids. We need him out of there. You need combat level 8 to face him, and I’d take plenty of food. Watch for his war cry; he wants you frightened enough to make a mistake.',
    [{ ev: 'boss', key: 'grubnash', n: 1, label: 'Defeat Grubnash the Goblin Chief' }], { xp: { melee: 1600, defence: 400 }, coins: 400 }),

  Q('seeds_of_hope', 'mossbarrow', 'Seeds of Hope', 'Granny Bramble', 10, null, 'You can have that patch by the wall, dear, if you’d like to grow something. Potatoes would be best, they do well there. Bring me five when they’re ready and I’ll know you’ve got the hang of it. My two goats will come and watch you. They’re called Peter and Barbara, and Peter will eat anything, so don’t put your lunch down.',
    [{ ev: 'harvest', key: 'potato', n: 5, label: 'Harvest 5 potatoes' }], { xp: { farming: 300 }, coins: 200, items: { seed_onion: 6, feed: 20 } }),
  Q('egg_hunt', 'mossbarrow', 'Egg Hunt', 'Granny Bramble', 11, 'seeds_of_hope', 'The hens are laying more than I can carry, dear. Could you collect five eggs for me to take to market? And make a bit of a fuss of them all while you’re in there, because they lay better for it. Start with Duchess. She’s the big one, and she gets cross if she isn’t first.',
    [{ ev: 'collect', key: 'egg', n: 5, label: 'Collect 5 eggs' }, { ev: 'pet', key: '*', n: 3, label: 'Pet your animals 3 times' }], { xp: { farming: 600 }, coins: 400 }),
  /* inside the Herbalism gap (owner, 13 Dec 2026, docs/handoff-archive.md (proposals) §1): an errand paid in brewing crops, two of them
     sunbloom, enough for one Potion of Might once War Brewing is studied */
  ({ ...Q('mb_stillroom', 'mossbarrow', 'The Stillroom Shelf', 'Granny Bramble', 14, 'seeds_of_hope', 'I went to make up a draught this morning, dear, and all I had on the shelf was a jar of pickled onions. Could you harvest two plots of onions for me, and blend two batches of reed bait for the pond? I’ll pay you out of the garden. I’ve got some sunbloom put by that you can have.',
    [{ ev: 'harvest', key: 'onion', n: 2, label: 'Harvest 2 onion plots' }, { ev: 'brew', key: 'reed_bait', n: 2, label: 'Blend 2 batches of reed bait' }],
    { xp: { herbalism: 400, farming: 300 }, coins: 250, items: { crop_onion: 6, crop_cabbage: 4, crop_sunbloom: 2 } }),
    thanks: 'That’s much better, thank you, dear. Here’s two sunbloom for you. If you’ve got an iron bar and you know the recipe, that makes one Potion of Might. Have something to eat first, though. My cousin didn’t, and he pulled a gate off.' }),
  Q('boar_hunt', 'mossbarrow', 'Tusks and Trouble', 'Hunter Wynn', 7, null, 'The boars have knocked the field fence down again, and now the wolves are getting in as well. Could you help? It’s ten boars and six wolves, and I need six logs to mend the fence. Oh, and four cooked shrimp for the patrol, they’ve been out all night. Boars can’t turn very fast, so step to the side.',
    [{ ev: 'kill', key: 'boar', n: 10, label: 'Defeat 10 wild boars' }, { ev: 'kill', key: 'wolf', n: 6, label: 'Defeat 6 grey wolves' },
      { ev: 'chop', key: 'normal', n: 6, label: 'Cut 6 logs for the field fence' }, { ev: 'cook', key: 'shrimp', n: 4, label: 'Cook 4 shrimp for the patrol' }],
    { xp: { melee: 500, defence: 500 }, coins: 300, items: { bread: 6 } }),
  Q('king_of_the_wood', 'mossbarrow', 'King of the Wood', 'Hunter Wynn', 10, 'boar_hunt', 'It’s Old Tusk. He’s the big boar, the one who’s been knocking our fences down for forty years. Somebody has to stop him, and I don’t think I can. I’ve known him since I was little, which sounds silly. Would you do it? You need combat level 18 to face him.',
    [{ ev: 'boss', key: 'oldtusk', n: 1, label: 'Defeat Old Tusk the Boar King' }], { xp: { melee: 3000, defence: 1000 }, coins: 700 }),
  Q('crab_cull', 'saltmere', 'Geese on the Jetty', 'Harbourmaster Ilsa', 8, null, 'We’ve got ten greylag geese nesting on the jetty, and they’ve eaten the mooring rope. I’ve sent the repair crew out twice this morning and they were chased off both times. So was I. Could you thin the geese out for me, and bring eight logs so we can mend the jetty?',
    [{ ev: 'kill', key: 'greylag_goose', n: 10, label: 'Hunt 10 greylag geese' }, { ev: 'chop', key: 'normal', n: 8, label: 'Cut 8 logs for the jetty' }],
    { xp: { defence: 700, hitpoints: 300 }, coins: 250, items: { raw_sardine: 6 } }),
  Q('quick_fingers', 'saltmere', 'Quick Fingers', 'Whisper', 9, 'mq_thieving', 'There’s a gang on the docks stealing purses from people with luggage, and it gives the rest of us a bad name. So how about you steal a few back? Do it eight times and I’ll call it practice.',
    [{ ev: 'thieve', key: '*', n: 8, label: 'Steal something 8 times' }], { xp: { thieving: 600 }, coins: 300 }),
  Q('salt_cod', 'saltmere', 'The Salt Cod Supper', 'Chef Piers', 10, null, 'I have a full room tonight and no salt cod. My supplier is a man called Hobb, and he has sent me potatoes. Would you cook me ten dishes? They can be anything you are good at. I shall write “chef’s selection” on the board, and nobody needs to know.',
    [{ ev: 'cook', key: '*', n: 10, label: 'Cook 10 dishes' }], { xp: { cooking: 900 }, coins: 350 }),
  Q('forged_in_salt', 'saltmere', 'Forged in Salt', 'Smith Tolla', 11, 'mq_smithing', 'The boats need new fittings, and they want them by Thursday. I can’t get it all done by myself in time. Could you smelt eight bars for me, and then smith four pieces? Do the bars first, or you’ll have nothing to make them out of.',
    [{ ev: 'smelt', key: '*', n: 8, label: 'Smelt 8 bars' }, { ev: 'smith', key: '*', n: 4, label: 'Smith 4 items' }], { xp: { smithing: 1200 }, coins: 500 }),
  Q('captains_bane', 'saltmere', "Captain's Bane", 'Harbourmaster Ilsa', 16, 'crab_cull', 'There’s a pirate called Captain Barnacle who’s stopping every ship that comes into the bay and making them pay. Two ships have never come back, and I knew both of their captains. I’ve also heard he’s got something in his hold that sounds a lot like a stolen bell. Will you go after him? You need combat level 25 to challenge him.',
    [{ ev: 'boss', key: 'barnacle', n: 1, label: 'Defeat Captain Barnacle' }], { xp: { melee: 5000, defence: 2500 }, coins: 1000 }),

  Q('deep_vein', 'ironpeak', 'The Deep Vein', 'Foreman Dagna', 22, null, 'We’re short of coal, and there’s some gold down in the old workings that I’d like to have out. Could you fetch me ten coal and four gold ore? If a prop creaks, come out. If your lamp burns blue, come out. I’ll be up here with the book until you’re back.',
    [{ ev: 'mine', key: 'coal', n: 10, label: 'Mine 10 coal' }, { ev: 'mine', key: 'gold', n: 4, label: 'Mine 4 gold ore' }], { xp: { mining: 2500 }, coins: 700 }),
  Q('frozen_catch', 'ironpeak', 'Frozen Catch', 'Hearthkeeper Brunn', 24, null, 'It’s our midwinter supper soon, and every family brings something. I stood up in front of three hundred people and promised them lobster, and I haven’t got any lobster! Could you catch me six and cook them? Do that and you’re sitting next to me!',
    [{ ev: 'catch', key: 'lobster', n: 6, label: 'Catch 6 lobsters' }, { ev: 'cook', key: 'lobster', n: 6, label: 'Cook 6 lobsters' }], { xp: { fishing: 3000, cooking: 3000 }, coins: 900 }),
  Q('dwarven_steel', 'ironpeak', 'Dwarven Steel', 'Smith Grotta', 26, 'mq_smithing', 'I’d like to see how you work. Could you smelt five steel bars, then make five things and bring them to me? I’ll show you where they’re weak. Then you can make better ones.',
    [{ ev: 'smelt', key: 'bar_steel', n: 5, label: 'Smelt 5 steel bars' }, { ev: 'smith', key: '*', n: 5, label: 'Smith 5 items' }], { xp: { smithing: 3500 }, coins: 1000 }),
  Q('trollbane', 'ironpeak', 'Trollbane', 'Captain Hrod', 30, null, 'Mountain trolls have attacked our supply carts four nights in a row. Two of my drivers are hurt, and the others will not take the road, and I do not blame them. We need the flour on those carts. Would you drive the trolls off for us? If you deal with twelve of them, I think the rest will go home.',
    [{ ev: 'kill', key: 'troll', n: 12, label: 'Defeat 12 mountain trolls' }], { xp: { melee: 4000, hitpoints: 2000 }, coins: 1200 }),
  Q('frostmaw_hunt', 'ironpeak', 'The Frostmaw Hunt', 'Captain Hrod', 32, 'trollbane', 'There is an ice troll called Frostmaw sitting in the pass, and nothing has got through for nine days. We have food for three weeks. I think somebody is paying him to be there, although I cannot prove it. Will you fight him for us? You need combat level 45 to face him, so please do not rush.',
    [{ ev: 'boss', key: 'frostmaw', n: 1, label: 'Defeat Frostmaw the Ice Troll' }], { xp: { melee: 12000, defence: 6000 }, coins: 2500 }),

  Q('yew_planks', 'gloomfen', 'Lanterns and Yew', 'Boatwright Sorrel', 50, null, 'I’m sorry to ask, but it’s the boats. The wood rots here faster than I can change it, and I’ve got one in at the moment that’s mostly moss. Yew’s the best thing, because it’s oily and it keeps the water out. Could you cut me twelve logs of it?',
    [{ ev: 'chop', key: 'yew', n: 12, label: 'Chop 12 yew logs' }], { xp: { woodcutting: 20000 }, coins: 3000 }),
  Q('bone_collector', 'gloomfen', 'Bone Collector', 'Nan Poole', 52, null, 'The dead have got up again, love. It’s all this rain, it lifts them. Some of them walk home, and it frightens the people who live there now. Would you lay them back down for me? It’s about twenty zombies and twenty skeletons. Be gentle if you can, because I know most of them.',
    [{ ev: 'kill', key: 'zombie', n: 20, label: 'Defeat 20 bog zombies' }, { ev: 'kill', key: 'skeleton', n: 20, label: 'Defeat 20 marsh skeletons' }], { xp: { defence: 15000, hitpoints: 6000 }, coins: 3500 }),
  Q('swamp_supper', 'gloomfen', 'Swamp Supper', 'Mother Alder', 54, null, 'People come in off the ferry cold and hungry, and I like to give them something hot. Monkfish is the best thing for them, it’s good for the blood. Could you catch twelve for me and cook them? And have some yourself, because I don’t think you’re eating properly.',
    [{ ev: 'catch', key: 'monkfish', n: 12, label: 'Catch 12 monkfish' }, { ev: 'cook', key: 'monkfish', n: 12, label: 'Cook 12 monkfish' }], { xp: { fishing: 20000, cooking: 20000 }, coins: 4000 }),
  Q('witchs_bane', 'gloomfen', "Witch's Bane", 'Nan Poole', 58, 'bone_collector', 'It’s Morwenna who’s waking them up. She’s a witch, and she’s my sister. I went to ask her to stop, and I took a cake, but she wouldn’t listen. Would you go and stop her for me? You need combat level 65 to challenge her. It won’t be safe, love, so please make sure you come back.',
    [{ ev: 'boss', key: 'morwenna', n: 1, label: 'Defeat Morwenna the Bog Witch' }], { xp: { melee: 60000, defence: 30000 }, coins: 8000 }),

  Q('forge_of_embers', 'emberfall', 'Forge of Embers', 'Dob the smith', 64, null, 'There’s runite ore down in the lava tubes, and I can’t get to it, because my gloves caught fire! Would you fetch me five lumps? Wrap your hands up, take plenty of water, and mind yourself on the left, it’s all runny down there.',
    [{ ev: 'mine', key: 'runite', n: 5, label: 'Mine 5 runite ore' }], { xp: { mining: 60000, smithing: 20000 }, coins: 9000 }),
  Q('shark_feast', 'emberfall', 'Shark Feast', 'Quartermaster Bax', 66, null, 'I’m packing food for the march, and I’ve worked out that we need fifteen sharks. I’ve checked it four times. Could you catch them for me, and cook them? I can lend you the big pan, as long as you bring it back clean.',
    [{ ev: 'catch', key: 'shark', n: 15, label: 'Catch 15 sharks' }, { ev: 'cook', key: 'shark', n: 15, label: 'Cook 15 sharks' }], { xp: { fishing: 60000, cooking: 60000 }, coins: 12000 }),
  Q('drakehide_deal', 'emberfall', 'The Drakehide Deal', 'Quartermaster Bax', 70, null, 'The ember drakes have taken over the west path, and a third of our supplies aren’t getting through. Could you deal with twenty-five of them for me? And I need ten pieces of kit for the next patrol. Drakehide would be best, if you can get it. No fringes, please. Somebody sent me fringes last time.',
    [{ ev: 'kill', key: 'drake', n: 25, label: 'Defeat 25 ember drakes' }, { ev: 'craft', key: '*', n: 10, label: 'Craft 10 items' }], { xp: { ranged: 80000, crafting: 40000 }, coins: 15000 }),
  Q('cloud_harvest', 'skyreach', 'Cloud Harvest', 'Brother Aldous', 78, null, 'You came up all those steps! Well done! We’re trying to get the harvest in off the terraces, and there are only nine of us who can reach. Could you pick fifteen starfruit for us, and catch twenty skyfin for the kitchen? Hold on to the wall when your basket’s full. I didn’t, once.',
    [{ ev: 'harvest', key: 'starfruit', n: 15, label: 'Harvest 15 starfruit' }, { ev: 'catch', key: 'skyfin', n: 20, label: 'Catch 20 skyfin' }], { xp: { farming: 150000, fishing: 100000 }, coins: 30000 }),
  Q('storm_breaker', 'skyreach', 'Stormbreaker', 'Abbot Tull', 82, 'cloud_harvest', 'Have you noticed how quiet it goes just before Zephyrion comes? He’s the storm bird. He breaks our bridges, we mend them, and he breaks them again. He never used to come so often, and I think something at the Hollow Crown is driving him this way. Would you face him for us? You need combat level 90, and I’d like you to rest first.',
    [{ ev: 'boss', key: 'zephyrion', n: 1, label: 'Defeat Zephyrion the Storm Roc' }], { xp: { melee: 400000, defence: 200000 }, coins: 80000 }),
  Q('crownfall', 'hollow', 'Crownfall', 'The Last Herald', 88, 'storm_breaker', 'All the stolen bells are in the throne room, under the water, and the Hollow King is sitting there with them. His void knights are guarding the door, and you’d have to get past twenty of them. I used to announce people to him, so I can tell you where he sits. You need combat level 97 to face the King. I’m sorry to ask you. There isn’t anybody else.',
    [{ ev: 'kill', key: 'voidknight', n: 20, label: 'Defeat 20 void knights' }, { ev: 'boss', key: 'hollowking', n: 1, label: 'Defeat the Hollow King' }], { xp: { melee: 800000, defence: 400000, hitpoints: 200000 }, coins: 250000 }),
  Q('wyrm_slayer', 'emberfall', 'Wyrmslayer', 'Warden Ignis', 75, 'drakehide_deal', 'You’ll have seen the burned streets on your way in. That’s Pyrrhax, the Ember Wyrm. We’ve lost six of them since spring. He first came the week after we refused to sell our bells, and I don’t think that was chance. Will you fight him? You need combat level 80. I’ll be here with the bandages, whatever happens.',
    [{ ev: 'boss', key: 'pyrrhax', n: 1, label: 'Defeat Pyrrhax the Ember Wyrm' }], { xp: { melee: 200000, defence: 100000, hitpoints: 60000 }, coins: 40000 }),
];
/* ---------- Main quests: each one teaches a new skill ---------- */
const MQ = (id, unlocks, town, name, giver, adv, req, blurb, obj, reward) => Object.assign(Q(id, town, name, giver, adv, req, blurb, obj, reward), { main: true, unlocks });
D.QUESTS.unshift(
  MQ('mq_smithing', 'smithing', 'willowbrook', 'The Cold Forge', 'Old Brannoc', 4, 'miners_pick',
    'The forge has been cold since Smith Edda went up to the mountains. She left me her hammer and her notebook, but my knees aren’t up to it any more. You could have a go, though. Bring me ten copper ore, ten tin ore and twenty logs, and I’ll show you how to smelt.',
    [{ ev: 'mine', key: 'copper', n: 10, label: 'Mine 10 copper ore for the first smelt' }, { ev: 'mine', key: 'tin', n: 10, label: 'Mine 10 tin ore to make bronze' }, { ev: 'deliver', key: 'log_normal', n: 20, label: 'Bring 20 logs to fuel the furnace' }],
    { xp: { smithing: 150 }, coins: 100, items: { bar_bronze: 5 } }),
  MQ('mq_thieving', 'thieving', 'mossbarrow', 'The Light-Fingered Stranger', 'Whisper', 13, null,
    'This is your purse, isn’t it? I took it while you were looking at the geese. Don’t worry, it’s all there. I could teach you how to do that, if you like. Bring me five cooked herring, and knock down three of those haunted scarecrows so I know you’re quick on your feet.',
    [{ ev: 'visit', key: 'mossbarrow', n: 1, label: 'Find Whisper in the Mossbarrow market' }, { ev: 'deliver', key: 'herring', n: 5, label: 'Pay her in 5 cooked herring' }, { ev: 'kill', key: 'scarecrow', n: 3, label: 'Knock down 3 haunted scarecrows' }],
    { xp: { thieving: 100 }, coins: 150, items: { tool_gloves_1: 1 } }),
  MQ('mq_crafting', 'crafting', 'mossbarrow', 'Needle and Thread', 'Seamstress Hettie', 15, null,
    'I came to mend one coat, dear, and there’s half a street of them on the chair. I need cowhide, feathers and some birch for the frames.',
    [{ ev: 'deliver', key: 'cowhide', n: 8, label: 'Bring 8 cowhides to practise on' }, { ev: 'deliver', key: 'feather', n: 20, label: 'Bring 20 feathers for her quills' }, { ev: 'chop', key: 'birch', n: 10, label: 'Chop 10 birch logs for her frames' }],
    { xp: { crafting: 150 }, coins: 150, items: { cowhide: 6 } }),
  MQ('mq_ranged', 'ranged', 'mossbarrow', 'A Hunter’s Bow', 'Hunter Wynn', 18, null,
    'You’ll have to deal with Old Tusk at some point, and I’d, um, I’d want to do that from a long way off. I could make you a bow, if you like. I’d need ten birch logs for it, and forty feathers for the arrows. Then you could practise on the wild boars. Six should do it.',
    [{ ev: 'deliver', key: 'log_birch', n: 10, label: 'Bring 10 birch logs for the bow stave' }, { ev: 'deliver', key: 'feather', n: 40, label: 'Bring 40 feathers to fletch arrows' }, { ev: 'kill', key: 'boar', n: 6, label: 'Track down 6 wild boars as practice' }],
    { xp: { ranged: 150 }, items: { bow_normal: 1, arrow_bronze: 150 } }),
  MQ('mq_magic', 'magic', 'saltmere', 'The Drowned Library', 'Archivist Merrow', 28, null,
    'I’d love to teach you some magic, but I’ve only got half the spellbook. The rest went into the sea when the old library flooded. The pages keep turning up in fishing nets, so would you do some fishing for me? Twenty-five catches ought to find them. The cover’s with a gang of smugglers (there are five of them), and we’ll want a sapphire for your first spell.',
    [{ ev: 'catch', key: '*', n: 25, label: 'Fish up 25 catches (lost pages turn up in the nets)' }, { ev: 'kill', key: 'smuggler', n: 5, label: 'Take the spellbook cover back from 5 smugglers' }, { ev: 'deliver', key: 'gem_sapphire', n: 1, label: 'Bring a sapphire to focus your first spell' }],
    { xp: { magic: 150 }, coins: 300, items: { staff_normal: 1, rune: 60 } }),
);
/* ---------- Town quests that carry each region to its boss (Nov 2026) ----------
   Every town keeps an open quest within a few Hero levels from arrival to its boss, so there is always a reason to
   continue. Existing places, creatures, gathering spots and recipes only; rewards in line with each region's neighbours.
   `thanks` is said when the quest is claimed (journal and claim note). */
const TQ = (id, town, name, giver, adv, req, blurb, obj, reward, thanks) => ({ ...Q(id, town, name, giver, adv, req, blurb, obj, reward), thanks });
const k = (key, n, label) => ({ ev: 'kill', key, n, label }), act = (ev, key, n, label) => ({ ev, key, n, label });
D.QUESTS.push(
  /* Withy Green: between the first quests and Grubnash */
  TQ('wb_granary', 'willowbrook', 'Supper in the Granary', 'Mabel the Cook', 5, 'hungry_cook', 'There are rats in the granary, love, a dozen of them at least, and that’s where we keep the flour. Could you clear them out for me? I’ve got some people coming to scrub the place afterwards, so if you could cook five shrimp for them as well, we can all sit down and have supper in there.',
    [k('rat', 12, 'Clear 12 rats from the granary'), act('cook', 'shrimp', 5, 'Cook 5 shrimp for the clean-up crew')], { xp: { melee: 400, cooking: 300 }, coins: 140 },
    'They’ve all gone home full, and it’s swept again, and there’s a heel of the loaf left, so that’s yours.'),
  TQ('wb_tattercaps', 'willowbrook', 'Tattercaps in the Lane', 'Elder Peg', 8, 'first_steps', 'I put my washing out this morning, pet, and a tattercap came and took the tablecloth. There are three of them in the lanes now. And three rilljaws have got into the ponds where the children paddle. Would you see them all off for me? You needn’t be rough with the tattercaps, they only want something to wear.',
    [k('tattercap', 3, 'Shoo 3 tattercaps out of the lanes'), k('rilljaw', 3, 'Drive 3 rilljaws back into deep water')], { xp: { melee: 600, defence: 400 }, coins: 220 },
    'Oh, thank you, pet. I’ve had the tablecloth back. They’d hemmed it, you know, and quite neatly.'),

  /* Mossbarrow: after Old Tusk, on to Saltmere */
  TQ('mb_silver', 'mossbarrow', 'The Silver Seam', 'Old Brannoc', 20, 'miners_pick', 'There’s silver in the hills above Mossbarrow. I saw it the year I hurt my back, and nobody down the tavern has ever believed me. Would you dig me eight lumps of it? And catch eight pike for the miners’ supper, because I’d like to buy them all a meal when I put the silver on the bar.',
    [act('mine', 'silver', 8, 'Mine 8 silver ore'), act('catch', 'pike', 8, 'Catch 8 pike for the miners’ supper')], { xp: { mining: 1800, fishing: 1200 }, coins: 650 },
    'That’s it! That’s the silver I saw! I’m going down the tavern to show them. Thank you. Leave the pike in the bucket, and come and have some later.'),
  TQ('mb_bellhares', 'mossbarrow', 'Under the Hare Moon', 'Granny Bramble', 23, 'seeds_of_hope', 'The brown hares are boxing in the strawberry beds, dear, and the rootbound have started getting up. Settle them down for me and bring the strawberries in.',
    [k('brown_hare', 8, 'Hunt 8 brown hares'), k('rootbound', 8, 'Put 8 rootbound back to sleep'), act('harvest', 'strawberry', 10, 'Bring in 10 strawberries before the moon')], { xp: { defence: 2000, farming: 1800 }, coins: 900 },
    'That’s the strawberries in. My mother kept three dogs for this.'),

  /* Saltmere: past Barnacle, towards Cold Edge */
  TQ('sm_wreckers', 'saltmere', 'The Wreck Divers', 'Harbourmaster Ilsa', 30, 'captains_bane', 'We’re trying to save what we can from the old wrecks, but there are things living in them. We call them wrecklings. My divers lasted about a minute. Could you clear out five of them for me, and catch ten salmon so I can feed the crew? One of those ships had some of my mother’s things on it, so I’d really like to get to it.',
    [k('wreckling', 5, 'Clear 5 wrecklings from the hulks'), act('catch', 'salmon', 10, 'Catch 10 salmon for the salvage crew')], { xp: { melee: 3500, fishing: 2500 }, coins: 1400 },
    'The wrecks are clear, thank you. So far we’ve brought up an anchor, two ploughs, a church door and a piano. I’ve had the piano put in my office. I can only play one tune.'),
  TQ('sm_fleet', 'saltmere', 'Iron for the Fleet', 'Smith Tolla', 33, 'forged_in_salt', 'We’re building again. Bars for the fittings, an hour or two at the anvil, and willow for the hulls.',
    [act('smelt', 'bar_iron', 20, 'Smelt 20 iron bars'), act('smith', '*', 15, 'Smith 15 fittings at any anvil'), act('chop', 'willow', 20, 'Chop 20 willow logs for the hulls')], { xp: { smithing: 4000, woodcutting: 2500 }, coins: 1800 },
    'First new boat in ten years. She floats, I checked twice.'),

  /* Cold Edge: Hero 34 to 47, the long climb to Frostmaw */
  TQ('ip_chimes', 'ironpeak', 'Goats in the Pass', 'Captain Hrod', 34, 'trollbane', 'Goats have been knocking stones down on to the high pass, and the ice wolves come down after the goats. The last convoy left here with fourteen carts and arrived with eleven. The next one goes on Friday. Could you hunt six of the goats and turn back five of the wolves before then?',
    [k('mountain_goat', 6, 'Hunt 6 mountain goats'), k('icewolf', 5, 'Turn back 5 ice wolves')], { xp: { melee: 7000, defence: 5000 }, coins: 2200 },
    'There have been no stones on the road since Wednesday, and the watch can hear the convoy coming. Thank you. Frostmaw is still up there, so I am keeping the gate shut at night.'),
  TQ('ip_gold', 'ironpeak', 'Gold for the Hall', 'Foreman Dagna', 37, 'deep_vein', 'See the doors on the hall? They used to be covered in gold. My gran saw them like that at a wedding, and she never stopped talking about it. It won’t help anybody dig, but I’d like to put it back. Could you get me twelve gold ore, and smelt five bars of it?',
    [act('mine', 'gold', 12, 'Mine 12 gold ore'), act('smelt', 'bar_gold', 5, 'Smelt 5 gold bars')], { xp: { mining: 9000, smithing: 6000 }, coins: 3000 },
    'Come and stand here, where the lamp catches it. Can you see? That’s just how Gran said it was. I’ve walked past four times this morning, and I’m supposed to be running a shift.'),
  TQ('ip_raiders', 'ironpeak', 'Raiders at the Gate', 'Captain Hrod', 40, 'ip_chimes', 'Raiders have tried our gate three nights this week. They come between two and four in the morning, when we are tired, and I only have nine men fit to stand. Would you help us turn them back? There are eight of them. And if you could cook ten lobsters for the watch, I would be grateful. I promised them something better than turnip.',
    [k('raider', 8, 'Repel 8 raiders'), act('cook', 'lobster', 10, 'Cook 10 lobsters for the watch')], { xp: { melee: 12000, cooking: 6000 }, coins: 3800 },
    'We turned back all eight of them, and I did not lose anybody. Thank you. The men have eaten the lobster, and one of them has written a poem about it. I have asked him not to read it out.'),
  TQ('ip_frostpelt', 'ironpeak', 'Furs for the Long Night', 'Hearthkeeper Brunn', 43, 'frozen_catch', 'The long night’s coming, and I’ve got guards going out in thin jackets! They’ll freeze! Could you get me the fur from fifteen ice wolves, and make eight good warm pieces of gear? And chop twenty maple logs for the fires? Then come in and get warm yourself, there’s always a pot on.',
    [k('icewolf', 15, 'Gather pelts from 15 ice wolves'), act('craft', '*', 8, 'Craft 8 pieces of warm gear'), act('chop', 'maple', 20, 'Chop 20 maple logs for the hearths')], { xp: { crafting: 9000, woodcutting: 7000 }, coins: 4200 },
    'Look at them! They look like a row of bears! And there’s wood right up to the roof! That reminds me of my cousin, he got stuck in a bear’s, no, hang on, the bread, the bread!'),
  TQ('ip_longnight', 'ironpeak', 'Before the Long Night', 'Captain Hrod', 46, 'ip_raiders', 'Snow by nightfall. The trolls are moving down ahead of Frostmaw, and the watch need swordfish that will keep.',
    [k('troll', 15, 'Drive back 15 trolls'), k('rimewing', 8, 'Bring down 8 rimewings'), act('deliver', 'swordfish', 10, 'Stock the watch with 10 cooked swordfish')], { xp: { melee: 15000, hitpoints: 8000 }, coins: 5000 },
    'The stores are full. Read what we have on the troll before you go up.'),

  /* Mucklefen: Hero 60 to 68, towards Morwenna */
  TQ('gf_lanterns', 'gloomfen', 'Lanterns over the Bog', 'Boatwright Sorrel', 60, 'yew_planks', 'It’s my lantern posts. The beavers have chewed through fifteen of them. And then the murkbells start ringing, and people think it’s the ferry and walk straight off the path into the bog. Could you deal with fifteen beavers and ten murkbells, and cut me thirty yew logs for new posts? Sorry, that’s a lot, isn’t it?',
    [k('beaver', 15, 'Hunt 15 beavers gnawing the lantern posts'), k('murkbell', 10, 'Silence 10 murkbells'), act('chop', 'yew', 30, 'Chop 30 yew logs for new posts')], { xp: { defence: 30000, woodcutting: 25000 }, coins: 6500 },
    'Oh, they look nice. There’s one every twenty paces, I measured. I walked it in the dark last night, right to the end and back. I’ve never dared to do that before. Thank you.'),
  TQ('gf_rivets', 'gloomfen', 'Adamant Rivets', 'Boatwright Sorrel', 62, 'gf_lanterns', 'Ordinary nails only last about a month in this water, so I’ve designed a new sort of rivet. I think it’ll work, but it has to be made of adamant. Could you get me eight adamant ore, and smelt five adamant bars? Sorry, I know that’s a lot to ask for a rivet.',
    [act('mine', 'adamant', 8, 'Mine 8 adamant ore'), act('smelt', 'bar_adamant', 5, 'Smelt 5 adamant bars')], { xp: { mining: 35000, smithing: 30000 }, coins: 7500 },
    'They’ve gone in perfectly. I tried to pull one out with the big pincers and the pincers broke, which is good, and I’m sorry about them.'),
  TQ('gf_reeds', 'gloomfen', 'The Reed Stalkers', 'Nan Poole', 64, 'bone_collector', 'There are reedstalkers all along the path to Morwenna’s, love, and bogsnappers under the boards. I like to walk out that way of an evening, and I can’t now. I’m sixty-eight, I can’t fight them. Could you clear eight of each for me? I’ll show you where it’s safe to put your feet.',
    [k('reedstalker', 8, 'Clear 8 reedstalkers'), k('bogsnapper', 8, 'Drive off 8 bogsnappers')], { xp: { melee: 70000 }, coins: 8500 },
    'The path’s clear, all the way to her gate, and there’s a light on. She used to leave the light on for me when I was late in. Thank you, love.'),
  TQ('gf_wraithlight', 'gloomfen', 'Wraithlight', 'Mother Alder', 67, 'swamp_supper', 'There are wraiths round Morwenna’s lanterns and marionettes under them.',
    [k('wraith', 15, 'Put 15 wraiths to rest'), k('siltmarionette', 8, 'Cut the strings of 8 silt marionettes'), act('cook', 'monkfish', 30, 'Cook 30 monkfish for the road')], { xp: { hitpoints: 30000, cooking: 30000 }, coins: 9500 },
    'That’s the road quiet, and thirty suppers gone.'),

  /* Smeltham: Hero 77 to 86, towards Pyrrhax */
  TQ('ef_glass', 'emberfall', 'Ash and Glass', 'Dob the smith', 77, 'forge_of_embers', 'You won’t believe this, there’s a herd of buffalo rolling about on my runite! The ore’s full of ash now, and every blade I make has bubbles in it. Could you shift twelve of them for me, and dig me fifteen clean lumps? And bring me something to drink if you’re passing, I’m melting!',
    [k('cape_buffalo', 12, 'Hunt 12 cape buffalo'), act('mine', 'runite', 15, 'Mine 15 runite ore')], { xp: { defence: 90000, mining: 70000 }, coins: 16000 },
    'Look at that, there’s not a bubble in it! Go on, hit it! Harder! Lovely. You’ll want a proper blade for the wyrm, so come and see me when you’re ready.'),
  TQ('ef_hounds', 'emberfall', 'Hounds of the Caldera', 'Warden Ignis', 80, 'drakehide_deal', 'I’m worried about the rim of the volcano. There are hounds running along it in packs, and the cinderlooms have spun webs right across both paths. We can’t get anywhere near Pyrrhax until it’s clear. Could you break up twelve of the hounds and six of the cinderlooms? I’ve got six wardens who can climb, and it isn’t enough.',
    [k('hound', 12, 'Break up 12 hounds'), k('cinderloom', 6, 'Unravel 6 cinderlooms')], { xp: { melee: 120000, hitpoints: 60000 }, coins: 19000 },
    'We’ve got the rim. I’ve put two people up there with a kettle. They can hear him breathing from where they are, so I’ve told them to try not to listen. Thank you.'),
  TQ('ef_anglers', 'emberfall', 'The Angler’s Lantern', 'Quartermaster Bax', 83, 'shark_feast', 'I need food for the wardens’ march that’ll keep for nine days. We tried shark, and it was off after six. I’m told anglerfish lasts longer. Could you catch fifteen and cook them for me, and I’ll do the packing?',
    [act('catch', 'anglerfish', 15, 'Catch 15 anglerfish'), act('cook', 'anglerfish', 15, 'Cook 15 anglerfish')], { xp: { fishing: 110000, cooking: 110000 }, coins: 21000 },
    'That’s fifteen, and I’ve packed them three to a bag. Thank you. I’ve put a spare strap in every bag as well, and I’ll be very pleased if nobody needs one.'),
  TQ('ef_furnace', 'emberfall', 'The Furnace Heart', 'Warden Ignis', 86, 'ef_hounds', 'There’s a furnace under Pyrrhax’s den and somebody is stoking it.',
    [k('emberlord', 15, 'Defeat 15 emberlords'), k('furnacemite', 10, 'Scatter 10 furnacemites'), act('smith', '*', 10, 'Smith 10 pieces at the cooling anvils')], { xp: { melee: 150000, smithing: 90000 }, coins: 24000 },
    'The furnace is out and we can get to the anvils.'),

  /* Highstairs: Hero 84 to 95, towards Zephyrion */
  TQ('sr_feathers', 'skyreach', 'Feathers of the Gale', 'Brother Aldous', 84, 'cloud_harvest', 'It’s our prayer flags. There are fourteen of them, and they’ve worn away to string. I said I’d make new ones, so I need feathers from twenty-five great bustards for the edges, and twenty-five elder logs for the poles. Could you help me? I’ve only just found out that the last pole goes right on the edge of the cliff.',
    [k('great_bustard', 25, 'Gather feathers from 25 great bustards'), act('chop', 'elder', 25, 'Chop 25 elder logs for flag poles')], { xp: { ranged: 180000, woodcutting: 140000 }, coins: 30000 },
    'They’re up! All fourteen! I did the last one lying on my front, with Brother Edwin sitting on my legs. Thank you! It’s parsnip soup today, do stay and have some.'),
  TQ('sr_astral', 'skyreach', 'Star Iron', 'Abbot Tull', 87, null, 'Have you heard our bells? They sound like saucepans. The raiders took the big one, and then a storm cracked the small ones. I’d like to have them cast again. Could you dig me twelve astralite from the high terraces, and smelt five astral bars?',
    [act('mine', 'astralite', 12, 'Mine 12 astralite'), act('smelt', 'bar_astral', 5, 'Smelt 5 astral bars')], { xp: { mining: 200000, smithing: 160000 }, coins: 34000 },
    'Listen to that. Isn’t it better? The novices have rung them seven times since breakfast, and I haven’t had the heart to stop them. Thank you. How long did it take you to carry all that down?'),
  TQ('sr_golems', 'skyreach', 'Golems of the Stair', 'Abbot Tull', 90, 'sr_astral', 'Do you mind heights? The golems on our stairs used to let us go by, and now they don’t seem to know us. There are argali further up as well, and they push. Could you clear the way for us, twenty golems and twelve argali? I used to go up there to eat my lunch.',
    [k('golem', 20, 'Still 20 golems'), k('argali', 12, 'Hunt 12 argali on the terraces')], { xp: { defence: 240000, melee: 200000 }, coins: 40000 },
    'Have you seen them, all stacked up? They look like loaves. The stairs are clear right up to the eyrie, and I had my lunch up there today for the first time in years. Thank you. Were there always that many swifts?'),
  TQ('sr_thunder', 'skyreach', 'Thunder in the Loom', 'Brother Aldous', 92, 'sr_feathers', 'Can you hear that rumbling? It’s the thunderlooms. They wind up storms round the peaks, and then the wyverns come in behind them and go for the bridges. I was halfway across one yesterday when it started, and I had to come back on my hands and knees. Could you deal with fifteen of each?',
    [k('thunderloom', 15, 'Unpick 15 thunderlooms'), k('wyvern', 15, 'Bring down 15 wyverns')], { xp: { melee: 280000, hitpoints: 140000 }, coins: 46000 },
    'I’ve been across all four bridges this morning and I only screamed on one, and that was a pigeon. Thank you. It’s egg and cress today, if you’d like some before you go. The way to Zephyrion’s clear.'),
  TQ('sr_hermit', 'skyreach', 'The Hermit’s Riddle', 'Abbot Tull', 95, 'sr_golems', 'Do you like riddles? The gale hermits know the way into the eyrie.',
    [k('galehermit', 10, 'Win the answers of 10 gale hermits'), act('harvest', 'starfruit', 20, 'Bring 20 starfruit as gifts'), act('catch', 'skyfin', 40, 'Catch 40 skyfin as gifts')], { xp: { farming: 220000, fishing: 220000 }, coins: 52000 },
    'They have answered, and it’s up.'),
  /* Highstairs' trades (owner, 21 Dec 2026, polish sweep decision 28: "Town trades"): the teahouse, the apiary and the flags */
  TQ('sr_tea', 'skyreach', 'Tea for the Long Stair', 'Brother Aldous', 86, null, 'The teahouse has run out of tea! People climb all the way up here, and we’ve got nothing to give them. Could you bring us ten moonmelons, for the cold sort, and brew four draughts for the shelf? I went in to help, but they gave me a bucket and pointed at the stairs.',
    [act('harvest', 'moonmelon', 10, 'Bring in 10 moonmelons for the teahouse'), act('brew', '*', 4, 'Brew 4 draughts for the shelf')], { xp: { herbalism: 120000, farming: 90000 }, coins: 32000 },
    'The pot’s on! Three pilgrims came up this morning, and they all got a cup before they fell over. It’s usually after. There’s some melon left as well, so it’s melon for lunch. Thank you!'),
  TQ('sr_apiary', 'skyreach', 'The Apiary Roof', 'Abbot Tull', 89, null, 'Did you hear the wind last night? It took the roof off the apiary, and I’ve got two hundred thousand bees in the laundry. Could you saw me twenty magic planks for the hive covers, and bring ten adamant bars to hold them down? If you hum to the bees, they stay quite calm.',
    [act('carve', 'plank_magic', 20, 'Saw 20 magic planks for the hive covers'), act('deliver', 'bar_adamant', 10, 'Bring 10 adamant bars for the hive bands')], { xp: { carpentry: 200000, smithing: 140000 }, coins: 42000 },
    'They’ve all gone home. It took most of the day, and somebody had to carry the last forty in a hat. Thank you. Would you like some honey? There’ll be some by the spring.'),
  TQ('sr_silk', 'skyreach', 'Silk for the Flags', 'Brother Aldous', 92, 'sr_feathers', 'The new flags are fraying already. I know, I know! They’d last if we made them out of cloud silk, but you can only get that from Cloud Shoal, and you have to sail there. Could you make the trip three times, and bring back four lengths of it? I’d come with you, but I was seasick on the ferry at Mucklefen, and it was tied up.',
    [act('sail', 'cloud_shoal', 3, 'Sail to Cloud Shoal 3 times')] /* js/island_mats.js adds the silk and its twist */, { xp: { sailing: 260000, crafting: 160000 }, coins: 48000 },
    'Silk! Feel it! They’ve been up in the wind since breakfast, and they haven’t even creased. Thank you! I’ve kept a bit back for a handkerchief.'),

  /* The Hollow Crown: Hero 90 to 98, towards the Hollow King */
  TQ('hc_echoes', 'hollow', 'Echoes in the Dark', 'The Last Herald', 90, null, 'There are things in the halls called echohusks, and they talk in the voices of people I used to know. I heard Walter yesterday, asking what was for supper. Could you quiet ten of them for me, and see off eight of the shades that follow them about? I’d like to write everybody’s names down, and I can’t think while they’re talking.',
    [k('echohusk', 10, 'Silence 10 echohusks'), k('shade', 8, 'Disperse 8 shades')], { xp: { defence: 350000, hitpoints: 200000 }, coins: 80000 },
    'Thank you. It’s quiet now, and I’ve written down a hundred and six names. I knew most of them. I’d like to read them to you one day, if you’ve got the time.'),
  TQ('hc_foundations', 'hollow', 'Voidstone Foundations', 'The Last Herald', 93, 'hc_echoes', 'There’s a big hole in the road here, and nobody can get across. I’ve tried filling it with ordinary stone, and the stone just goes. Voidstone stays where you put it, and so does gloomwood. Could you bring me twenty-five of each? I measured the hole tomorrow. Yesterday, I mean. Sorry. That should be enough.',
    [act('mine', 'voidstone', 25, 'Mine 25 voidstone'), act('chop', 'gloomwood', 25, 'Chop 25 gloomwood logs')], { xp: { mining: 320000, woodcutting: 320000 }, coins: 90000 },
    'I walked across it, and then I walked back, and it was there both times. Thank you. Somebody’s already put a chair out next to it. I think it may have been me.'),
  TQ('hc_threads', 'hollow', 'Threads of the Saint', 'The Last Herald', 95, 'hc_echoes', 'The old court should have fallen down years ago, and it’s only standing because the threadsaints are holding it up. I’d like it to come down safely. Could you cut twelve of them loose for me, and put out fifteen of the pale orbits? And could you catch thirty void eels? We’ll be watching it all night, and people will get hungry.',
    [k('threadsaint', 12, 'Cut the threads of 12 threadsaints'), k('paleorbit', 15, 'Put out 15 pale orbits'), act('catch', 'voideel', 30, 'Catch 30 void eels for the long watch')], { xp: { melee: 450000, fishing: 300000 }, coins: 110000 },
    'The hall’s coming down very slowly, and nobody’s been hurt. Thank you. You can see the King from the doorway now. He’s sitting where he always sat, and he’s looking this way.'),
  TQ('hc_bloom', 'hollow', 'The Last Bloom', 'The Last Herald', 98, 'hc_threads', 'Nullblooms have opened where the horrors walk.',
    [k('horror', 15, 'Defeat 15 horrors'), k('nullbloom', 10, 'Close 10 nullblooms')], { xp: { melee: 500000, hitpoints: 300000 }, coins: 130000 },
    'Something green has come up through the stone.'),
  /* The one lit inn (owner, 21 Dec 2026, polish sweep decision 28: "The one lit inn", "Hester, the innkeeper") */
  TQ('hc_soup', 'hollow', 'Firewood and Soup', 'Hester', 90, null, 'I haven’t had a guest in eleven years. I keep the fire lit and a pot of soup on, just in case, but I’m nearly out of everything. Could you cut me twelve gloomwood logs for the grate, and cook fifteen hot suppers for the pot? There’s no charge for your bed.',
    [act('chop', 'gloomwood', 12, 'Chop 12 gloomwood logs for the grate'), act('cook', '*', 15, 'Cook 15 hot suppers for the pot')], { xp: { woodcutting: 180000, cooking: 180000 }, coins: 70000 },
    'That’s the fire built up and the pot full, thank you. And you’re a customer, so I’m putting you in the book. How do you spell your name? It’s been eleven years, I’ve had to sharpen the pencil.'),
  TQ('hc_rooms', 'hollow', 'Rooms for the Road', 'Hester', 92, 'hc_soup', 'I’ve got nine rooms, and there isn’t a proper bed in any of them. People will start coming up that road again one day, and they’ll want to lie down. Could you saw fifteen elder planks for the frames, and smith ten hinges and latches for the doors? I’ve got plenty of blankets.',
    [act('carve', 'plank_elder', 15, 'Saw 15 elder planks for bed frames'), act('smith', '*', 10, 'Smith 10 pieces of hardware for the doors')], { xp: { carpentry: 260000, smithing: 220000 }, coins: 85000 },
    'Nine beds, and doors that shut! Thank you. I’ve tried every one of them, and I fell asleep on number seven. You can have room four whenever you like. It’s ninepence, with breakfast.'),
  TQ('hc_ledgers', 'hollow', 'The King’s Ledgers', 'Hester', 94, 'hc_rooms', 'The King’s stewards wrote down everything they ever took from people, right down to the spoons. If I had those ledgers, I could start giving things back. They’ll be in the royal vault. Could you search eight of the rooms for me? And bring me two diamonds while you’re there, so I’ve got something to pay people with.',
    [act('thieve', 'vault', 8, 'Search 8 rooms of the royal vault for the ledgers'), act('deliver', 'gem_diamond', 2, 'Bring 2 diamonds to start the repayments')], { xp: { thieving: 320000, crafting: 160000 }, coins: 100000 },
    'It’s all in here. They had forty-eight teaspoons and a bell from Saltmere, and a bell and a cheese dish from Mossbarrow. Thank you. I’ve started a list of who’s owed what.'),
  TQ('hc_lamps', 'hollow', 'A Lamp in Every Window', 'Hester', 97, 'hc_ledgers', 'Could I ask you something? I’ve been running this inn for eleven years, and nobody’s ever had me round to theirs. I’d love to come for supper. You’d need to cook five suppers for here first, so nobody goes hungry while I’m out. I’ll bring my own lamp for the walk.',
    [act('cook', '*', 5, 'Cook 5 suppers for the evening'), { ev: 'host', key: 'Hester', n: 1, label: 'Have Hester round to your hearth' }], { xp: { cooking: 300000, herbalism: 200000 }, coins: 120000 },
    'I had a lovely time, thank you. I’ve left my lamp in your window, turned down low so it won’t waste oil. If anybody’s out on the road at night, they’ll see it and know there’s somebody in.'),
);
D.QM = Object.fromEntries(D.QUESTS.map(q => [q.id, q]));
D.SKILLS.forEach(s => { if (s.quest) s.questName = D.QM[s.quest].name; });

/* ---------- Achievements ---------- */
const A = D.ACH = [];
const S = () => DQ.S;
const ach = (id, name, desc, goal, val, coins, ic = 'trophy') => A.push({ id, name, desc, goal, val, coins, ic });
/* feats only (owner, 21 Dec 2026, polish sweep decision 24: "Retire the repeats", "Keep the 99s only"): levels are
   Records' to count, so a skill keeps only its 99, the Hero only Paragon; boss wins are the Trophy Hall's, quest counts
   the Quests page's (Questmaster stays) and the field guide's entries its own (Legend Hunter stays, js/bestiary.js).
   An achievement retired here keeps its coins in a save that earned it; S.ach keeps the id and nothing reads it. */
D.SKILLS.forEach(s => [[99, 'Master', 15000]].forEach(([l, t, c]) =>
  ach(`${s.id}_${l}`, `${s.name} ${t}`, `Reach ${s.name} level ${l}.`, l, () => DQ.lvl(s.id), c, s.id)));
const cnt = (key, label, say, goals, ic) => goals.forEach((g, i) => ach(`${key}_${g}`, `${label} ${['I', 'II', 'III'][i]}`, `${say.replace('#', DQ.fmt(g))}.`, g, () => S().stats[key] || 0, [100, 800, 6000][i], ic));
cnt('catch', 'Angler', 'Catch # fish', [100, 1000, 10000], 'fishing');
cnt('chop', 'Lumberjack', 'Chop # logs', [100, 1000, 10000], 'woodcutting');
cnt('mine', 'Prospector', 'Mine # ores', [100, 1000, 10000], 'mining');
cnt('thieve', 'Cutpurse', 'Steal something # times', [50, 500, 5000], 'thieving');
cnt('cook', 'Chef', 'Cook # dishes', [100, 1000, 10000], 'cooking');
cnt('smelt', 'Furnace Hand', 'Smelt # bars', [50, 500, 5000], 'smithing');
cnt('smith', 'Hammerhand', 'Smith # pieces', [25, 250, 2500], 'smithing');
cnt('craft', 'Artisan', 'Craft # things', [25, 250, 2500], 'crafting');
cnt('kill', 'Slayer', 'Defeat # creatures', [50, 500, 5000], 'attack');
/* near level only (owner, 5 Dec 2026: they could be earned in forty minutes on starter rats): a defeat counts when the
   creature is no more than 5 levels below your Combat level (DQ.fairKill, S.fairKills) */
[50, 500, 5000].forEach(g => { const a = A.find(x => x.id === 'kill_' + g); a.desc = `Defeat ${DQ.fmt(g)} creatures near your level.`; a.val = () => (S().fairKills && S().fairKills.n) || 0; });
cnt('harvest', 'Green Thumb', 'Harvest # crops', [50, 500, 5000], 'farming');
cnt('collect', 'Rancher', 'Collect from your animals # times', [25, 250, 2500], 'farming');
cnt('alch', 'Alchemist', 'Cast alchemy # times', [25, 250, 2500], 'magic');
[1000, 100000, 10000000].forEach((g, i) => ach(`earn_${g}`, ['Pocket Change', 'Well Off', 'Tycoon'][i], `Earn ${DQ.fmt(g)} coins in total.`, g, () => S().stats.earned, [100, 2000, 50000][i], 'coin'));
ach('adv_99', 'Paragon', 'Reach Hero level 99.', 99, () => DQ.advLvl(), 100000, 'star');
ach('visit_all', 'Well Travelled', 'Visit every town.', D.TOWNS.length, () => Object.values(S().towns).filter(t => t.visited).length, 5000, 'map');
ach(`quests_${D.QUESTS.length}`, 'Questmaster', `Complete ${D.QUESTS.length} quests.`, D.QUESTS.length, () => Object.values(S().q).filter(q => q.s === 'done').length, 25000, 'quest');
ach('first_buy', 'Open for Business', 'Buy something from a shop.', 1, () => S().stats.bought, 50, 'shop');
ach('first_sell', 'Fair Trade', 'Sell an item.', 1, () => S().stats.sold, 25, 'coin');
ach('first_equip', 'Dressed for the Part', 'Equip a piece of gear.', 1, () => S().stats.equipped, 50, 'shield');
ach('tool_upgrade', 'Right Tool for the Job', 'Buy an upgraded tool.', 1, () => S().stats.tools, 200, 'hammer');
ach('die_1', 'Oh Dear', 'Be defeated for the first time.', 1, () => S().stats.deaths, 25, 'skull');
ach('die_10', 'Persistent', 'Be defeated 10 times.', 10, () => S().stats.deaths, 250, 'skull');
ach('rare_drop', 'Lucky Day', 'Find a rare item.', 1, () => S().stats.rare, 500, 'gem');
ach('dbl_xp', 'Quick Study', 'Reach level 50 in any skill.', 50, () => DQ.maxLvl(), 2000, 'star');

/* ---------- Unlock index: what appears at each skill level ---------- */
D.UNL = {};
const unl = (sk, l, name) => { if (l <= 1) return; ((D.UNL[sk] = D.UNL[sk] || {})[l] = D.UNL[sk][l] || []).push(name); };
/* what Thieving is for: shown on level-up like any other unlock */
[[5, 'Silver tongue: better prices in every shop'], [20, 'Lockpicking: richer treasure chests'], [25, 'Pick the locks on chests found while away'], [30, 'Lockpicking: a second gem in treasure chests']].forEach(([l, n]) => unl('thieving', l, n));
Object.values(D.NODE).forEach(n => unl(n.skill, n.lvl, n.name));
Object.values(D.RECIPES).forEach(r => unl(r.skill, r.lvl, r.name));
/* remembered so later renames can replace these names instead of listing both (20 Nov) */
D.UNL_SEED = Object.values(D.RECIPES).map(r => [r.skill, r.lvl, r.name, r.id]);
Object.values(ITEMS).forEach(it => { if (it.type === 'gear' || it.type === 'ammo') Object.entries(it.req || {}).forEach(([sk, l]) => unl(sk, l, 'Equip: ' + it.name)); });
D.SPELLS.forEach(s => unl('magic', s.lvl, s.name + ' spell'));
D.ALCH.forEach(a => unl('magic', a.lvl, a.name));
/* gear written for the old Attack and Strength skills unlocks under Melee */
for (const old of ['attack', 'strength']) { for (const [l, names] of Object.entries(D.UNL[old] || {})) names.forEach(n => unl('melee', +l, n)); delete D.UNL[old]; }

/* Perks: small passive bonuses at level milestones */
D.PERKS = [{ lvl: 10, name: 'Steady Hands', speed: .04 }, { lvl: 30, name: 'Practised Rhythm', speed: .04 }, { lvl: 50, name: 'Second Nature', speed: .04 }, { lvl: 70, name: 'Fluid Motion', speed: .04 }, { lvl: 90, name: 'Mastery', speed: .04 }, { lvl: 99, name: 'Overflowing Yield', dbl: .1 }];
D.GATHER_SKILLS = ['farming', 'fishing', 'woodcutting', 'mining', 'thieving', 'cooking', 'smithing', 'crafting', 'magic'];

/* Portrait palette for character creation */
D.LOOKS = {
  skin: ['#f2c9a0', '#d9a074', '#a96f48', '#6e4630'],
  hair: ['#3a2a1e', '#8a5a2b', '#d6b062', '#c24a2a', '#cfd3d8'],
  tunic: ['#3f7fbf', '#b8503f', '#4a9a6a', '#8a5fbf', '#c9a04a', '#4a5a66'],
  /* owner, 6 Dec 2026: hair styles and three figures, drawn by js/pixel_hero_fine.js */
  style: ['sides', 'short', 'tousled', 'long', 'ponytail', 'bun', 'curly'],
  gender: ['m', 'f', 'n'],
  /* the town barbers' dyes (owner, 13 Dec 2026; js/barber.js), in map order: drawn with their own ramps after the five
     (js/pixelart.js A.HAIR), never offered at character creation */
  dyes: ['#e0809e', '#7e2c4e', '#3a9e86', '#6c737c', '#6e52b8', '#ee6a22', '#f0eee6', '#3a52b4'],
};
})();
