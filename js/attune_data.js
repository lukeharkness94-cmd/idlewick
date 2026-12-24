/* Idlewick: element shards and magic around the house, the data (owner, 24 Dec 2026: "Make element shards", "Magic around
   the house"; docs/programme-2026-12-22.md part 5). Enchanting's everyday job is turning runes into shards, one element at
   a time from level 1. Five of a kind put that element on a weapon (js/attune.js), and later workings use them too. From 22
   to 46 the bench also enchants something for the house every six levels: made once, kept for good, seen working in the
   hearth (js/house_magic.js), and never worth a bonus. Loads before js/level_spread.js, so the levels here are the levels. */
(() => {
const D = window.DQ.data;
/* the elements in the order they open; cost is the shards of its own kind a weapon takes; the twin level is when a
   weapon can hold two */
D.ELEMENTS = [{ id: 'fire', shard: 'shard_fire', lvl: 1 }, { id: 'frost', shard: 'shard_frost', lvl: 4 }, { id: 'storm', shard: 'shard_storm', lvl: 13 }, { id: 'aether', shard: 'shard_aether', lvl: 17 }];
D.ELEMENT = Object.fromEntries(D.ELEMENTS.map(e => [e.id, e]));
D.ATTUNE = { cost: 5, xp: 20, twin: 62 };

const item = (id, name, ic, col, val, sub, extra = {}) => { D.ITEMS[id] = { id, name, ic, col, type: 'resource', val, sub, ...extra }; };
item('shard_fire', 'Fire shard', 'gem', '#ff7a2a', 3, 'Warm in the hand. Five of them put fire on a weapon.');
item('shard_frost', 'Frost shard', 'gem', '#8fd8ff', 4, 'Keeps your sandwiches cold. Five of them put frost on a weapon.');
item('shard_storm', 'Storm shard', 'gem', '#e8e070', 5, 'It makes the hair on your arm stand up. Five of them put storm on a weapon.');
item('shard_aether', 'Aether shard', 'gem', '#c07aff', 7, 'It weighs less than nothing. Five of them put aether on a weapon.');
item('shard_prism', 'Prism shard', 'gem', '#e6d8ff', 26, 'All four elements in one shard. They’ve agreed to get on.');
/* what the bench does for the house: made once and kept, so it takes no place in the pack */
const home = (id, name, ic, col, sub) => item(id, name, ic, col, 0, sub, { type: 'tool', houseMagic: true });
home('magic_broom', 'Sweeping broom', 'hammer', '#c8a25a', 'It sweeps the floor at home by itself. It goes round the furniture.');
home('magic_candles', 'Floating candles', 'fire', '#f0d9a0', 'They hang in the air by the lantern at home. No dripping, either.');
home('magic_teapot', 'Pouring teapot', 'bottle', '#c98f5c', 'It pours you a cup at home whenever yours is empty.');
home('magic_quill', 'Writing quill', 'quest', '#6f8fd0', 'It writes in the book on your desk at home. Mostly about the weather.');
home('magic_globe', 'Weather globe', 'bottle', '#a8d4e8', 'It stands on your windowsill at home and does whatever the sky’s doing.');
D.HOUSE_MAGIC = ['magic_broom', 'magic_candles', 'magic_teapot', 'magic_quill', 'magic_globe'];

const recipe = (id, lvl, tab, input, output, xp, extra = {}) => { const r = { id, skill: 'enchanting', lvl, in: input, out: output, name: D.ITEMS[Object.keys(output)[0]].name, tab, xp, t: 4000, ev: 'craft', verb: 'Make', ...extra };
  D.RECIPES[id] = r; (D.RLIST.enchanting = D.RLIST.enchanting || []).push(r); if (lvl > 1) { const U = D.UNL.enchanting = D.UNL.enchanting || {}; (U[lvl] = U[lvl] || []).push(r.name); } return r; };
recipe('make_shard_fire', 1, 'Shards', { rune: 3 }, { shard_fire: 1 }, 32, { note: 'Three runes, one shard. Mind your fingers.' });
recipe('make_shard_frost', 4, 'Shards', { rune: 4 }, { shard_frost: 1 }, 38, { note: 'Four runes go in and it comes out with a skin of ice on it.' });
recipe('make_shard_storm', 13, 'Shards', { rune: 5 }, { shard_storm: 1 }, 50, { note: 'Five runes. Take your rings off first.' });
recipe('make_shard_aether', 17, 'Shards', { rune: 6 }, { shard_aether: 1 }, 58, { note: 'Six runes. Keep a lid on it or it floats off.' });
recipe('make_shard_prism', 57, 'Shards', { shard_fire: 1, shard_frost: 1, shard_storm: 1, shard_aether: 1 }, { shard_prism: 1 }, 90, { note: 'One of each, pressed together until they stop arguing.' });
/* the gem workings gain a way in and a way on: a sapphire out of quartz early, a diamond out of prisms late */
recipe('press_sapphire', 7, 'Gems', { ore_quartz: 3, rune: 4 }, { gem_sapphire: 1 }, 44, { name: 'Quartz sapphire', note: 'Three bits of quartz make one good blue stone.' });
recipe('prism_diamond', 67, 'Gems', { gem_ruby: 1, shard_prism: 2, rune: 20 }, { gem_diamond: 1 }, 98, { name: 'Prism diamond', note: 'A ruby and two prisms. The red goes out of it as you watch.' });
const house = (id, lvl, input, xp) => recipe('enchant_' + id, lvl, 'For the house', input, { [id]: 1 }, xp, { t: 30000, once: true, cross: true, note: D.ITEMS[id].sub });
house('magic_broom', 22, { shard_storm: 10, plank_normal: 2, flax: 20 }, 900);
house('magic_candles', 28, { shard_fire: 15, tallow: 8, string: 4 }, 1700);
house('magic_teapot', 34, { shard_fire: 10, shard_frost: 10, bar_bronze: 4 }, 2900);
house('magic_quill', 40, { shard_aether: 15, feather: 12, ore_jet: 2 }, 4600);
house('magic_globe', 46, { shard_frost: 15, shard_storm: 15, ore_quartz: 8, plank_oak: 1 }, 7200);
(D.UNL.enchanting[D.ATTUNE.twin] = D.UNL.enchanting[D.ATTUNE.twin] || []).push('Put two elements on one weapon');
})();
