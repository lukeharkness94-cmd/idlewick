/* node tests/item-category.cjs: item categories (owner, 28 Nov 2026: "a lot of the SAME brown across the UI - use the
   examples I've given"; item tiles and slots are framed in their category's colour, as in the reference equipment
   screen). Node only.
   1  every item type in D.ITEMS (gear by its slot) has a row in D.ITEM_CAT, and every row names a known category
   2  DQ.itemCat gives each item one of the seven categories (weapons, armour, jewellery, tools, food, potions,
      materials), and a few known items land where a player would expect
   3  every category has its frame colour token in css/hearthside.css (Materials by role) */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');
const { q, load } = harness();
load('item_category');
const D = q.data, CATS = D.ITEM_CATS;
assert.deepEqual([...CATS].sort(), ['armour', 'food', 'jewel', 'material', 'potion', 'tool', 'weapon']);
/* 1 */
const missing = new Set();
for (const [id, it] of Object.entries(D.ITEMS)) { const k = it.type === 'gear' ? it.slot : it.type; if (!(k in D.ITEM_CAT)) missing.add(`${k} (${id})`); }
assert.equal(missing.size, 0, 'item types without a category row: ' + [...missing].join(', '));
for (const [k, c] of Object.entries(D.ITEM_CAT)) assert.ok(CATS.includes(c), `row ${k} names an unknown category ${c}`);
/* 2 */
const count = {};
for (const id of Object.keys(D.ITEMS)) { const c = q.itemCat(id); assert.ok(CATS.includes(c), `${id} -> ${c}`); count[c] = (count[c] || 0) + 1; }
const expect = { bronze_sword: 'weapon', arrow_bronze: 'weapon', bronze_helm: 'armour', iron_shield: 'armour', amulet_sapphire: 'jewel', ring_sapphire: 'jewel', tool_rod_1: 'tool', bread: 'food', raw_shrimp: 'food', seed_potato: 'food', log_normal: 'material', ore_copper: 'material', string: 'material' };
for (const [id, c] of Object.entries(expect)) if (D.ITEMS[id]) assert.equal(q.itemCat(id), c, id);
const potion = Object.keys(D.ITEMS).find(id => D.ITEMS[id].type === 'potion'); if (potion) assert.equal(q.itemCat(potion), 'potion');
assert.equal(q.itemCat('not_an_item'), '');
/* 3 */
const css = fs.readFileSync(path.join(__dirname, '../css/hearthside.css'), 'utf8');
const colours = fs.readFileSync(path.join(__dirname, '../css/colours.css'), 'utf8'); /* every colour token lives there (polish sweep step 4) */
for (const c of CATS) { assert.match(colours, new RegExp(`--cat-${c}:#[0-9a-f]{6}`), `--cat-${c} token`); assert.match(css, new RegExp(`\\[data-cat="${c}"\\]`), `[data-cat="${c}"] rule`); }
console.log('item-category: ' + Object.keys(D.ITEMS).length + ' items in ' + CATS.length + ' categories (' + CATS.map(c => c + ' ' + (count[c] || 0)).join(', ') + '); ok');
