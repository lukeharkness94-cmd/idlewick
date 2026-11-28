/* Item categories (owner, 28 Nov 2026: "a lot of the SAME brown across the UI - use the examples I've given"; the
   reference's equipment screen frames each slot in its category's colour). One table maps every item type (gear by its
   slot) to a category; css/hearthside.css (Materials by role) gives each category its frame colour (--cat-*), drawn
   round item tiles and slots in the backpack, bank, shop, recipe inputs and the paper doll. Selection keeps its brass
   bevel on top; rarity is unchanged. tests/item-category.cjs checks that every type in D.ITEMS maps.
   Pure data and a lookup, plus a light decorator that stamps data-cat on item tiles as they are drawn (only the nodes
   that were added are searched, never the whole page, and nothing runs per frame). */
(() => {
const DQ = window.DQ, D = DQ.data;
/* type (or gear slot) -> category */
D.ITEM_CAT = {
  weapon: 'weapon', ammo: 'weapon',
  head: 'armour', body: 'armour', legs: 'armour', shield: 'armour', hands: 'armour', feet: 'armour', cape: 'armour',
  amulet: 'jewel', ring: 'jewel', gem: 'jewel',
  tool: 'tool', boat: 'tool',
  food: 'food', raw: 'food', crop: 'food', produce: 'food', seed: 'food',
  potion: 'potion',
  resource: 'material', craft: 'material', supply: 'material', junk: 'material', container: 'material', relic: 'material',
};
D.ITEM_CATS = ['weapon', 'armour', 'jewel', 'tool', 'food', 'potion', 'material'];
DQ.itemCat = id => { const it = D.ITEMS[id]; if (!it) return ''; return D.ITEM_CAT[it.type === 'gear' ? it.slot : it.type] || D.ITEM_CAT[it.type] || 'material'; };
if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
/* item tiles name their item in data-tip="item:<id>" (or data-a on a backpack/bank slot) */
const TILE = '.slot,.eq,.itm,.need-tile,.ingredient,.illustrated-card,.qrv-tile,.food-tile';
const stamp = el => { const tip = el.getAttribute('data-tip') || '', id = tip.startsWith('item:') ? tip.slice(5) : (el.matches('.slot') ? el.dataset.a : el.dataset.item); const c = id && D.ITEMS[id] ? DQ.itemCat(id) : ''; if (c) { if (el.dataset.cat !== c) el.dataset.cat = c; } else if (el.dataset.cat) delete el.dataset.cat; };
const scan = root => { if (root.nodeType !== 1) return; if (root.matches(TILE)) stamp(root); root.querySelectorAll(TILE).forEach(stamp); };
const start = () => { const v = document.body; if (!v) return; scan(v);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes') { if (m.target.matches && m.target.matches(TILE)) stamp(m.target); continue; } m.addedNodes.forEach(scan); } })
    .observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-tip'] }); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
