/* Farming → Processing (owner, 18 Dec 2026, Step 4): three crops worked further at the farm's processing bench, a timed
   recipe list for Farming XP like Crafting's. Pepper vine (Farming 3) → peppercorns → ground pepper, which Cooking's
   Pepper seasoning spends one a dish for +8% Cooking XP (js/depth.js). Oats (Farming 6) → rolled oats, cooked into
   porridge on Cooking's Farmhouse list. Flax (Farming 8) → flaxseed and flax fibres → linseed oil, which oils a plain
   plank (Carpentry) into an oiled plank that counts as willow planks for the Withy Green hearth, Saltmere's boathouse
   and the Cog (D.SUBSTITUTE, read by js/journey.js and js/shipyard.js). The wild flax at Woodcutting 2 stays. The
   crops themselves are rows of D.CROPS in js/data.js. */
(() => {
const D = window.DQ && window.DQ.data; if (!D || !D.ITEMS || !D.RECIPES) return;
const item = (id, o) => { D.ITEMS[id] = Object.assign({ id, val: 1, type: 'resource' }, o); if (!D.ITEMS[id].buy) D.ITEMS[id].buy = Math.max(1, Math.ceil(D.ITEMS[id].val * 2.5)); return D.ITEMS[id]; };
const add = r => { if (D.RECIPES[r.id]) return r; r.t = r.t || 2400; D.RECIPES[r.id] = r; (D.RLIST[r.skill] = D.RLIST[r.skill] || []).push(r); return r; };

/* what the harvest is called in the pack; the plant keeps the crop's name in the plots */
if (D.ITEMS.crop_pepper) Object.assign(D.ITEMS.crop_pepper, { name: 'Pepper berries', sub: 'Red berries off the vine. Dry them for peppercorns.' });
if (D.ITEMS.crop_oats) Object.assign(D.ITEMS.crop_oats, { sub: 'A sheaf of oats, still in the husk.' });
if (D.ITEMS.crop_flax) Object.assign(D.ITEMS.crop_flax, { name: 'Flax stalks', sub: 'Pulled flax. The seed heads come off at the bench.' });

item('peppercorns', { name: 'Peppercorns', ic: 'seed', col: '#3a2a22', val: 10, sub: 'Dried pepper berries, wrinkled and black.' });
item('ground_pepper', { name: 'Ground pepper', ic: 'pouch', col: '#4a3a30', val: 6, sub: 'Pepper seasoning uses one a dish: Cooking XP +8%.' });
item('rolled_oats', { name: 'Rolled oats', ic: 'pouch', col: '#e0cc98', val: 9, sub: 'Husked and pressed flat. Cooks into porridge.' });
item('flaxseed', { name: 'Flaxseed', ic: 'seed', col: '#8a5a2a', val: 6, sub: 'Small brown seeds. Pressed, they give linseed oil.' });
item('linseed_oil', { name: 'Linseed oil', ic: 'potion', col: '#d8a830', val: 16, sub: 'Rubbed into a plank, it keeps the weather out.' });
item('plank_oiled', { name: 'Oiled planks', ic: 'plank', col: '#b8864a', val: 22, wood: 'oiled', sub: 'A plank rubbed with linseed oil. Builders take it for willow.' });
item('porridge', { name: 'Porridge', ic: 'food', col: '#e8dcb8', val: 10, type: 'food', heal: 6, sub: 'Oats and water, stirred till thick.' });

/* the bench: one category per crop, each step on its own level (js/level_spread.js keeps them apart) */
D.RLIST.farming = D.RLIST.farming || [];
add({ id: 'proc_peppercorns', verb: 'Dry', skill: 'farming', tab: 'Pepper', name: 'Peppercorns', lvl: 3, xp: 10, t: 2400, in: { crop_pepper: 2 }, out: { peppercorns: 1 }, ev: 'process' });
add({ id: 'proc_ground_pepper', verb: 'Grind', skill: 'farming', tab: 'Pepper', name: 'Ground pepper', lvl: 4, xp: 12, t: 2400, in: { peppercorns: 1 }, out: { ground_pepper: 2 }, ev: 'process' });
add({ id: 'proc_rolled_oats', verb: 'Roll', skill: 'farming', tab: 'Oats', name: 'Rolled oats', lvl: 6, xp: 14, t: 2600, in: { crop_oats: 2 }, out: { rolled_oats: 1 }, ev: 'process' });
add({ id: 'proc_flaxseed', verb: 'Thresh', skill: 'farming', tab: 'Flax', name: 'Flaxseed', lvl: 8, xp: 15, t: 2400, in: { crop_flax: 1 }, out: { flaxseed: 1, flax: 1 }, ev: 'process' });
add({ id: 'proc_linseed_oil', verb: 'Press', skill: 'farming', tab: 'Flax', name: 'Linseed oil', lvl: 10, xp: 22, t: 3000, in: { flaxseed: 3 }, out: { linseed_oil: 1 }, ev: 'process' });

add({ id: 'cook_porridge', skill: 'cooking', tab: 'Farmhouse', name: 'Porridge', lvl: 6, xp: 24, t: 2400, in: { rolled_oats: 1 }, out: { porridge: 1 }, ev: 'cook', burn: true });
add({ id: 'oil_plank', skill: 'carpentry', tab: 'Planks', name: 'Oiled planks', lvl: 14, xp: 30, t: 2400, in: { plank_normal: 1, linseed_oil: 1 }, out: { plank_oiled: 1 }, ev: 'carve' });

/* what stands in for what, wherever it is asked by name in a restoration or a ship's parts (owner: "Counts as willow planks") */
D.SUBSTITUTE = Object.assign(D.SUBSTITUTE || {}, { plank_willow: ['plank_oiled'] });
})();
