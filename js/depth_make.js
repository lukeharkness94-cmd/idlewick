/* Skill depth, stage 2. Cooking, Smithing, Crafting, Carpentry and Herbalism. */
(() => {
const Q = window.DQ, D = Q.data;
const arts = {};
const addItem = (item, art) => {
  D.ITEMS[item.id] = { val: 0, buy: 0, ...item };
  arts[item.id] = art;
};
const preparation = ({ id, name, color, ic, group, effects, text }, art) => {
  addItem({ id, name, type: group === 'meal' ? 'food' : 'potion', ic, col: color, desc: text,
    drink: { name, group, effects, mins: 20, text, verb: group === 'meal' ? 'Eat' : 'Drink' } }, art);
};
preparation({
  id: 'watchman_supper', name: 'Watchman’s supper', color: '#bd8a52', ic: 'food', group: 'meal',
  effects: { guard: .95 }, text: 'Take 5% less damage in combat for 20 minutes. Replaces your other travel meal.'
}, (s, r) => {
  s.ell(8, 10, 6, 4, r('#c8d2d2'));
  s.ell(6, 7, 4, 3, r('#b4703a'));
  s.ell(11, 8, 3, 2, r('#edba57'));
  s.rect(7, 7, 3, 2, r('#7bac4d'));
});
preparation({
  id: 'trail_lunch', name: 'Angler’s lunch', color: '#dbb85f', ic: 'food', group: 'meal',
  effects: { mealCatch: 1.05 }, text: 'Gain 5 percentage points of extra-catch chance while Fishing for 20 minutes. Replaces your other travel meal.'
}, (s, r) => {
  s.poly([[1, 9], [9, 3], [14, 6], [13, 12], [3, 14]], r('#e5b35a'));
  s.line(2, 10, 13, 8, r('#73984b'));
  s.line(3, 12, 12, 10, r('#bc7051'));
});
preparation({
  id: 'trail_decoction', name: 'Goodtrail decoction', color: '#7bab64', ic: 'bottle', group: 'decoction',
  effects: { trapCare: .88, bondTraining: 1.15 },
  text: 'Field traps are 12% less likely to break and deliberate companion training gives 15% more bond XP for 20 minutes.'
}, (s, r) => {
  const glass = r('#87ae9f');
  s.ell(8, 10, 5, 4.5, glass);
  s.rect(6, 3, 4, 4, glass);
  s.rect(6, 1, 4, 2, r('#9b704c'));
  s.ell(8, 11, 3.4, 2.4, r('#7ea349'));
  s.line(5, 8, 5, 11, r('#d5efe3'));
  s.fix(9, 10, '#eac760');
});
addItem({ id: 'shallow_refit', name: 'Shallow-water refit', type: 'tool', ic: 'hammer', col: '#a88564',
  desc: 'Fit a shallow keel to your skiff once. Its voyages take 15% less base time.' }, (s, r) => {
  s.poly([[1, 6], [14, 4], [13, 9], [7, 12], [3, 11]], r('#9d714c'));
  s.line(2, 6, 14, 4, r('#e5bd86'));
  s.line(5, 12, 12, 10, r('#667f8f'));
  s.fix(4, 8, '#e9c977');
  s.fix(11, 7, '#e9c977');
});

const recipe = (id, skill, tab, lvl, input, out, t, xp, ev, extra = {}) => {
  const name = extra.name || D.ITEMS[Object.keys(out)[0]].name;
  Q.depthAddRecipe({ id, skill, tab, lvl, name, in: input, out, t, xp, ev, ...extra });
};
recipe('cook_watchman_supper', 'cooking', 'Travel meals', 30, { herring: 1, bread: 1 },
  { watchman_supper: 1 }, 5000, 44, 'cook', { note: D.ITEMS.watchman_supper.desc });
recipe('cook_trail_lunch', 'cooking', 'Travel meals', 31, { sardine: 1, bread: 1 },
  { trail_lunch: 1 }, 5000, 44, 'cook', { note: D.ITEMS.trail_lunch.desc });
recipe('smelt_shared_heat', 'smithing', 'Bars', 40, { ore_iron: 3, ore_coal: 4 },
  { bar_steel: 3 }, 10500, 35, 'smelt', {
    name: 'Shared-heat steel',
    note: 'Three steel bars use four coal instead of six. The batch spends longer in the forge than three single casts.'
  });
recipe('build_shallow_refit', 'carpentry', 'Boat fittings', 20, { log_birch: 8, bar_bronze: 3, string: 4 },
  { shallow_refit: 1 }, 12000, 110, 'carve', { cross: true, once: true, note: D.ITEMS.shallow_refit.desc });
recipe('brew_goodtrail', 'herbalism', 'Decoctions', 30, { trap_blend: 1, calming_draught: 1 },
  { trail_decoction: 2 }, 6500, 85, 'brew', { note: D.ITEMS.trail_decoction.desc });

const doubleChance = Q.dblChance;
Q.dblChance = skill => doubleChance(skill) + (skill === 'fishing' ? Q.buffMult('mealCatch') - 1 : 0);

const voyage = Q.KIND_EXT.sail;
const voyageDuration = voyage.dur;
voyage.dur = id => {
  const fitted = Q.shallowRefitApplies ? Q.shallowRefitApplies(id) : Q.itemDiscovered('shallow_refit') && D.VOYAGE[id].boat === 1;
  return Math.round(voyageDuration(id) * (fitted ? .85 : 1));
};

const sets = {
  sapphire: ['mag', 3, 'Magic power +3'],
  emerald: ['rng', 3, 'Ranged accuracy +3'],
  ruby: ['str', 3, 'Melee power +3'],
  diamond: ['def', 3, 'Defence +3']
};
Q.jewellerySetPreview = id => {
  const gem = /^(?:amulet|ring)_(.+)$/.exec(id)?.[1];
  if (!Object.hasOwn(sets, gem)) return '';
  const { ring, amulet } = Q.S.equip;
  const worn = Object.keys(sets).find(key => ring === 'ring_' + key && amulet === 'amulet_' + key);
  const current = worn ? 'Wearing the ' + worn + ' set.' : 'No matching set equipped.';
  return current + ' At Crafting 30, wear the ' + gem + ' ring and amulet together for ' + sets[gem][2] + '. Mixed pieces give no set bonus.';
};
const bonus = Q.bonus;
Q.bonus = () => {
  const b = bonus();
  const { ring, amulet } = Q.S.equip;
  const gem = ring?.startsWith('ring_') ? ring.slice(5) : null;
  if (gem && amulet === 'amulet_' + gem && Object.hasOwn(sets, gem) && Q.depthSys('crafting', 'jewellery_sets')) {
    const [stat, amount] = sets[gem];
    b[stat] += amount;
  }
  return b;
};
const itemTip = Q.tips.item;
Q.tips.item = id => {
  const tip = itemTip(id);
  const gem = /^(?:amulet|ring)_(.+)$/.exec(id)?.[1];
  const set = gem && Object.hasOwn(sets, gem) && sets[gem];
  return tip && set ? tip + `<div class="dp-gline">Matching ring and amulet · Crafting 30 · ${set[2]}</div>` : tip;
};

const A = Q.pixelArt, sprite = A.itemSprite, material = A.materialItem;
A.materialItem = id => Object.hasOwn(arts, id) || material(id);
A.itemSprite = id => {
  if (!Object.hasOwn(arts, id)) return sprite(id);
  const s = A.Spr(16, 16);
  arts[id](s, A.ramp);
  return s;
};
})();
