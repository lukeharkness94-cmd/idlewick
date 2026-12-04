/* Idlewick: pets, house, hirelings. */
(() => {
const DQ = window.DQ, D = DQ.data;

/* ---------- Pets: found while playing, one can follow you at a time ---------- */
const pet = (id, name, kind, spr, col, src, bonus, text) => ({ id, name, kind, spr, col, src, bonus, text });
D.PETS = [
  pet('biscuit', 'Biscuit', 'Hearth brownie', 'humanoid', '#c89a5a', { type: 'shop', price: 5000, town: 'mossbarrow' }, { xpAll: .02 }, '+2% XP to every skill'),
  pet('toast', 'Toast', 'Harvest sprite', 'ghost', '#ffd84a', { type: 'harvest', chance: 1 / 120 }, { xp: { farming: .06 } }, '+6% Farming XP'),
  pet('bubbles', 'Bubbles', 'Brook nixie', 'ghost', '#ff9a3a', { type: 'skill', skill: 'fishing', chance: 1 / 900 }, { xp: { fishing: .06 } }, '+6% Fishing XP'),
  pet('acorn', 'Acorn', 'Oak dryad', 'humanoid', '#c8703a', { type: 'skill', skill: 'woodcutting', chance: 1 / 900 }, { xp: { woodcutting: .06 } }, '+6% Woodcutting XP'),
  pet('nugget', 'Nugget', 'Pebble golem', 'humanoid', '#6a5a50', { type: 'skill', skill: 'mining', chance: 1 / 900 }, { xp: { mining: .06 } }, '+6% Mining XP'),
  pet('whiskers', 'Smudge', 'Pocket shade', 'ghost', '#9a9aa8', { type: 'skill', skill: 'thieving', chance: 1 / 800 }, { coin: .06 }, '+6% coins from every source'),
  pet('cinder', 'Cinder', 'Fire sprite', 'ghost', '#ff8a3a', { type: 'skill', skill: 'smithing', chance: 1 / 700 }, { xp: { smithing: .06 } }, '+6% Smithing XP'),
  pet('quill', 'Quill', 'Inkling', 'ghost', '#c8b090', { type: 'skill', skill: 'crafting', chance: 1 / 700 }, { xp: { crafting: .06, magic: .06 } }, '+6% Crafting and Magic XP'),
  pet('pudding', 'Pudding', 'Custard slime', 'humanoid', '#f0a8b0', { type: 'skill', skill: 'cooking', chance: 1 / 900 }, { heal: .1 }, 'Food heals 10% more'),
  pet('gobbo', 'Gobbo', 'Goblin whelp', 'humanoid', '#8fbf6a', { type: 'boss', mon: 'grubnash', chance: 1 / 15 }, { dmg: .03 }, '+3% damage'),
  pet('tusky', 'Bristle', 'Bramble imp', 'humanoid', '#b07a4a', { type: 'boss', mon: 'oldtusk', chance: 1 / 15 }, { dr: .03 }, '3% less damage taken'),
  pet('bill', 'Barnacle Bill', 'Sea sprite', 'ghost', '#6fc7d8', { type: 'boss', mon: 'barnacle', chance: 1 / 20 }, { coin: .08 }, '+8% coins from every source'),
  pet('frostling', 'Frostling', 'Ice troll pup', 'brute', '#bfe6ff', { type: 'boss', mon: 'frostmaw', chance: 1 / 20 }, { dmg: .05 }, '+5% damage'),
  pet('bogwisp', 'Bogwisp', 'Marsh light', 'ghost', '#b79cff', { type: 'boss', mon: 'morwenna', chance: 1 / 20 }, { xpAll: .05 }, '+5% XP to every skill'),
  pet('wyrmling', 'Wyrmling', 'Baby wyrm', 'dragon', '#ff6a3a', { type: 'boss', mon: 'pyrrhax', chance: 1 / 25 }, { dmg: .07, dr: .03 }, '+7% damage, 3% less damage taken'),
  pet('stormchick', 'Stormchick', 'Roc hatchling', 'bird', '#bfe8ff', { type: 'boss', mon: 'zephyrion', chance: 1 / 25 }, { speed: .05 }, 'Every task is 5% faster'),
  pet('hollowling', 'Hollowling', 'Crowned shade', 'ghost', '#b08aff', { type: 'boss', mon: 'hollowking', chance: 1 / 25 }, { xpAll: .08, coin: .08 }, '+8% XP and coins'),
];
D.PET = Object.fromEntries(D.PETS.map(p => [p.id, p]));
/* companions are mythical only (owner, 28 Nov 2026: "Beastmastery should be mythical creatures" and "There should be
   NO animals the same in either"): the pets that were ordinary animals became small folk of fable, ids and bonuses
   unchanged. One line of lore each, shown on the ranch. */
const LORE = {
  biscuit: 'A hearth brownie who tidies the woodpile at night and brings back whatever you dropped, plus one more for luck. Paid in biscuits.',
  toast: 'A harvest sprite that wakes before the cockerel and warms the furrows. Gets crumbs everywhere.',
  bubbles: 'A brook nixie no bigger than a teacup. Knows where every fish in the pool is hiding and tells you, eventually.',
  acorn: 'A dryad who grew out of a fallen acorn and has opinions about which trees you cut. Keeps the birds’ nests safe.',
  nugget: 'A pebble golem that hums when it is near a seam. Mostly it hums at gravel.',
  whiskers: 'A pocket shade that lives in your coat and steps into other people’s. Smudge by name, smudge by nature.',
  quill: 'An inkling: a blot of ink that got up off the page. Reads over your shoulder and corrects your spelling.',
  pudding: 'A custard slime who tastes every pot and has never once let a dish burn. Wobbles when pleased.',
  gobbo: 'A goblin whelp who followed you home from the Thicket and will not say why.',
  tusky: 'A bramble imp that grew on the Boar King’s back and rode him into every charge. Now it rides you.',
  bill: 'A sea sprite in a captain’s hat three sizes too big, salvaged from Barnacle’s wreck. Finds coins in the sand.',
  frostling: 'A troll pup from Frostmaw’s cave. Cold to the touch and warm to everyone else.',
  bogwisp: 'A marsh light that decided to follow you instead of the other way round.',
  wyrmling: 'A baby wyrm that thinks it is a lap dog. It is not. It is on fire.',
  stormchick: 'A roc hatchling already the size of a goose and still growing.',
  hollowling: 'A shade in a paper crown who copies whatever you do, but quieter.',
  cinder: 'A fire sprite from the forge that sleeps in the coals and sneezes sparks.'
};
for (const [id, l] of Object.entries(LORE)) if (D.PET[id]) D.PET[id].lore = l;
D.PET_LEVELS = [0, 10, 30, 70, 150];   // minutes together to reach each bond level

/* ---------- House ----------
   Fittings (owner, 4 Dec 2026): the tiered pieces below are the house's fittings, each a permanent stat bonus. Coins
   were cut then: tier 1 totals 41,100 as before, tier 2 140,000 (was 284,500), tier 3 650,000 (was 1,510,000); tier 3
   asks for no mithril or ember cores and half the rune bars and gems. Decor (js/decor.js) is the part that is only for looks. */
D.HOUSE = { price: 2500, adv: 14, where: 'a cottage on the hill above Willowbrook' };
const F = (id, name, ic, fx, label, costs) => ({ id, name, ic, fx, label, costs });
D.ROOMS = [
  { id: 'parlour', name: 'Parlour', price: 0, blurb: 'Where you put your feet up after a long day.', furn: [
    F('fireplace', 'Fireplace', 'fire', { regen: [.3, .6, 1] }, v => `+${v * 100}% health regeneration`, [{ coins: 200, log_normal: 25 }, { coins: 1200, log_willow: 30, bar_iron: 10 }, { coins: 8600, log_yew: 40 }]),
    F('bookshelf', 'Bookshelf', 'book', { xpAll: [.02, .04, .07] }, v => `+${Math.round(v * 100)}% XP to every skill`, [{ coins: 800, log_oak: 20 }, { coins: 2950, log_maple: 30, cloth: 5 }, { coins: 17200, log_magic: 30, gem_ruby: 2 }]),
    F('rug', 'Rug', 'hide', { coin: [.03, .06, .1] }, v => `+${Math.round(v * 100)}% coins found`, [{ coins: 300, cowhide: 10 }, { coins: 1500, wool: 20 }, { coins: 10800, cloth: 30, gem_emerald: 1 }]),
  ] },
  { id: 'kitchen', name: 'Kitchen', price: 4000, blurb: 'A proper range, and somewhere to keep the good cheese.', furn: [
    F('range', 'Iron range', 'cooking', { burn: [.05, .1, .18] }, v => `${Math.round(v * 100)}% less burnt food`, [{ coins: 500, bar_bronze: 10 }, { coins: 1950, bar_iron: 20 }, { coins: 12900, bar_steel: 30 }]),
    F('larder', 'Larder', 'food', { heal: [.1, .2, .3] }, v => `Food heals ${Math.round(v * 100)}% more`, [{ coins: 600, log_normal: 30 }, { coins: 2450, log_willow: 30, bar_iron: 10 }, { coins: 15100, log_yew: 30 }]),
    F('spicerack', 'Spice rack', 'crop', { xp_cooking: [.05, .1, .15] }, v => `+${Math.round(v * 100)}% Cooking XP`, [{ coins: 400, crop_onion: 20 }, { coins: 1950, crop_goldleaf: 10 }, { coins: 12900, crop_sunbloom: 20 }]),
  ] },
  { id: 'bedroom', name: 'Bedroom', price: 7000, blurb: 'A good night’s sleep and somewhere to stash your things.', furn: [
    F('bed', 'Bed', 'heart', { regen: [.5, 1, 2] }, v => `+${v * 100}% health regeneration`, [{ coins: 1000, log_oak: 20, wool: 10 }, { coins: 3950, log_maple: 30, cloth: 10 }, { coins: 21500, log_magic: 30, cloth: 30 }]),
    F('chest', 'Storage chest', 'bag', { pack: [4, 8, 12] }, v => `+${v} backpack slots`, [{ coins: 1500, log_oak: 30, bar_bronze: 10 }, { coins: 5900, log_willow: 40, bar_steel: 10 }, { coins: 25800, log_yew: 40, bar_adamant: 10 }]),
    F('wardrobe', 'Armour stand', 'shield', { dr: [.02, .04, .06] }, v => `${Math.round(v * 100)}% less damage taken`, [{ coins: 2000, log_oak: 30 }, { coins: 7400, cloth: 15, bar_iron: 20 }, { coins: 30100, bar_rune: 3, cloth: 30 }]),
  ] },
  { id: 'workshop', name: 'Workshop', price: 12000, blurb: 'Benches, an anvil and a rack for every tool.', furn: [
    F('workbench', 'Workbench', 'crafting', { speed_crafting: [.05, .1, .15] }, v => `Crafting ${Math.round(v * 100)}% faster`, [{ coins: 2000, log_oak: 40 }, { coins: 7400, log_maple: 40, bar_steel: 10 }, { coins: 34400, log_magic: 40, bar_adamant: 10 }]),
    F('anvil', 'Home anvil', 'smithing', { speed_smithing: [.05, .1, .15] }, v => `Smithing ${Math.round(v * 100)}% faster`, [{ coins: 2500, bar_iron: 20 }, { coins: 8850, bar_steel: 30 }, { coins: 38700, bar_steel: 40 }]),
    F('toolrack', 'Tool rack', 'hammer', { gather: [.03, .06, .1] }, v => `Gathering ${Math.round(v * 100)}% faster`, [{ coins: 3000, log_oak: 30, bar_iron: 10 }, { coins: 9850, log_maple: 30, bar_steel: 20 }, { coins: 43000, log_yew: 40, bar_rune: 3 }]),
  ] },
  { id: 'garden', name: 'Garden', price: 9000, blurb: 'Compost heaps, troughs and room for more beds.', furn: [
    F('compost', 'Compost heap', 'seed', { grow: [.1, .2, .3] }, v => `Crops grow ${Math.round(v * 100)}% faster`, [{ coins: 800, crop_potato: 30 }, { coins: 2950, crop_pumpkin: 20 }, { coins: 17200, crop_moonmelon: 15 }]),
    F('trough', 'Feeding trough', 'pouch', { animal: [.1, .2, .3] }, v => `Animals produce ${Math.round(v * 100)}% faster`, [{ coins: 1000, log_normal: 40 }, { coins: 3950, log_willow: 40, bar_iron: 10 }, { coins: 21500, log_yew: 40, bar_steel: 20 }]),
    F('planter', 'Raised beds', 'crop', { plots: [1, 2, 3] }, v => `+${v} farm plot${v > 1 ? 's' : ''}`, [{ coins: 2000, log_oak: 30 }, { coins: 7400, log_maple: 40 }, { coins: 34400, log_magic: 40 }]),
  ] },
  { id: 'quarters', name: 'Servants’ quarters', price: 20000, blurb: 'Room and board for the people who work for you.', furn: [
    F('cot', 'Bunk beds', 'users', { workers: [1, 2, 3] }, v => `+${v} worker bed${v > 1 ? 's' : ''}`, [{ coins: 3000, log_oak: 30, wool: 10 }, { coins: 9850, log_maple: 40, cloth: 15 }, { coins: 43000, log_magic: 40, cloth: 30 }]),
    F('noticeboard', 'Job board', 'scroll', { wspeed: [.1, .2, .3] }, v => `Workers work ${Math.round(v * 100)}% faster`, [{ coins: 2500, log_oak: 20 }, { coins: 8850, log_maple: 30 }, { coins: 38700, log_yew: 40 }]),
    F('strongbox', 'Strongbox', 'coin', { wage: [.15, .3, .45] }, v => `Wages ${Math.round(v * 100)}% cheaper`, [{ coins: 3000, bar_iron: 15 }, { coins: 9850, bar_steel: 25 }, { coins: 43000, bar_adamant: 20 }]),
  ] },
  { id: 'trophy', name: 'Trophy hall', price: 40000, blurb: 'Show visitors what you have beaten. Visitors may not want to see.', furn: [
    F('mounts', 'Boss mounts', 'skull', { trophy: [.01, .015, .02] }, v => `+${(v * 100).toFixed(1)}% damage per boss defeated`, [{ coins: 5000, boar_tusk: 10 }, { coins: 14750, troll_bone: 20 }, { coins: 64700, wyrm_scale: 1 }]),
    F('display', 'Display case', 'gem', { coin: [.03, .06, .1] }, v => `+${Math.round(v * 100)}% coins found`, [{ coins: 5000, gem_sapphire: 3 }, { coins: 14750, gem_ruby: 3 }, { coins: 64700, gem_diamond: 3 }]),
    F('banner', 'Hall banners', 'flag', { xpAll: [.02, .04, .06] }, v => `+${Math.round(v * 100)}% XP to every skill`, [{ coins: 4000, cloth: 10 }, { coins: 12300, cloth: 25, gem_emerald: 2 }, { coins: 51800, cloth: 50 }]),
  ] },
];
D.FURN = {}; D.ROOMS.forEach(r => r.furn.forEach(f => { f.room = r.id; D.FURN[f.id] = f; }));

/* ---------- Hirelings ---------- */
D.HIRE = { adv: 22, skills: ['fishing', 'woodcutting', 'mining', 'farming'] };
D.HIRE_NAMES = ['Ada', 'Bram', 'Cora', 'Dunstan', 'Elsie', 'Finn', 'Greta', 'Hob', 'Ivy', 'Jory', 'Kit', 'Linnet', 'Morrow', 'Nell', 'Oswin', 'Pip', 'Quinn', 'Rook', 'Saffi', 'Tamsin', 'Ulf', 'Vesna', 'Wren', 'Yara', 'Zeb', 'Marigold', 'Thatch', 'Bryony', 'Cobb', 'Hazel'];
D.HIRE_TRAITS = [['Tireless', 'wspeed', .1, 'works 10% faster'], ['Lucky', 'dbl', .08, '8% chance of double yield'], ['Frugal', 'wage', .25, 'asks 25% less pay'], ['Quick study', 'xp', .3, 'levels up 30% faster'], ['Steady', null, 0, 'reliable, nothing special']];
})();
