/* node tests/item-rarity.cjs: item rarity (owner, 4 Dec 2026: the border of an item shows how rare it is, "based on ease
   of being able to obtain an item, chances of getting the item and how early on in the play through"). Node only.
   1  every item has one of the six rarities
   2  early, easy things are common; an early boss's helmet is rare at best; late gear and materials are not common;
      a skill's hidden legend is mythical
   3  rarity never falls as a smithed family climbs its tiers
   4  each rarity above common has its frame colour and rule in css/hearthside.css
   5  nothing worn or fired is rarer than what's made from it: an infused weapon never shows a lesser frame than the one
      it began as (26 Dec 2026: a voidsteel sword was elite, made from a legendary astral one) */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');
const { q, load } = harness();
load('item_rarity');
const D = q.data, NAMES = D.ITEM_RARITIES.map(r => r[0]);
assert.equal(NAMES.join(), 'common,uncommon,rare,elite,legendary,mythical');
const count = {};
for (const id of Object.keys(D.ITEMS)) { const t = q.itemRarityTier(id); assert.ok(Number.isInteger(t) && t >= 0 && t <= 5, id + ' -> ' + t); count[NAMES[t]] = (count[NAMES[t]] || 0) + 1; }
for (const id of ['bronze_sword', 'log_normal', 'ore_copper', 'shrimp', 'raw_shrimp', 'bread', 'bronze_helm']) if (D.ITEMS[id]) assert.equal(q.itemRarity(id), 'common', id);
assert.ok(q.itemRarityTier('chief_helm') >= 1 && q.itemRarityTier('chief_helm') <= 2, "Grubnash’s war-helm is rare at best: " + q.itemRarity('chief_helm'));
for (const id of ['rune_helm', 'ore_runite', 'shark', 'astral_body']) if (D.ITEMS[id]) assert.ok(q.itemRarityTier(id) >= 3, id + ' is ' + q.itemRarity(id));
const legend = Object.values(D.DEPTH_RARE || {}).find(r => r.legend); if (legend) assert.equal(q.itemRarity(legend.item), 'mythical');
const curio = Object.values(D.DEPTH_RARE || {}).find(r => !r.legend); if (curio) assert.equal(q.itemRarity(curio.item), 'legendary');
for (const part of ['helm', 'body', 'legs', 'shield']) { let last = 0; for (const m of ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'astral']) { const id = m + '_' + part; if (!D.ITEMS[id]) continue; const t = q.itemRarityTier(id); assert.ok(t >= last, id + ' is less rare than the tier below'); last = t; } }
assert.equal(q.itemRarityTier('not_an_item'), 0);
const css = fs.readFileSync(path.join(__dirname, '../css/hearthside.css'), 'utf8');
const colours = fs.readFileSync(path.join(__dirname, '../css/colours.css'), 'utf8'); /* every colour token lives there (polish sweep step 4) */
for (const r of NAMES.slice(1)) { assert.match(colours, new RegExp(`--rar-${r}:#[0-9a-f]{6}`), `--rar-${r} token`); assert.match(css, new RegExp(`\\[data-rar="${r}"\\]`), `[data-rar="${r}"] rule`); }
assert.doesNotMatch(css, /\[data-rar="common"\]/, 'common has no frame of its own');
{ const Q = require('./page-harness.cjs'), W = Q.loadPage(Q.compilePage()).ctx.DQ, I = W.data.ITEMS, gear = id => I[id] && ['gear', 'ammo'].includes(I[id].type); let n = 0;
  for (const r of Object.values(W.data.RECIPES)) for (const out of Object.keys(r.out || {})) if (gear(out)) for (const of of Object.keys(r.in || {})) if (gear(of)) { n++; assert.ok(W.itemRarityTier(out) >= W.itemRarityTier(of), `${out} is ${W.itemRarity(out)}, made from ${of}, ${W.itemRarity(of)}`); }
  assert.ok(n >= 20, `the infused pieces are looked at (${n})`); assert.equal(W.itemRarity('voidsteel_sword'), W.itemRarity('astral_sword')); assert.equal(W.itemRarity('starmetal_wand'), 'legendary'); }
console.log('item-rarity: ' + Object.keys(D.ITEMS).length + ' items (' + NAMES.map(n => n + ' ' + (count[n] || 0)).join(', ') + '); ok');
