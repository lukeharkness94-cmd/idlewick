/* Item rarity (owner, 4 Dec 2026: "the border changes colour based on rarity ... none for common, green for uncommon,
   blue for rare, purple for elite, yellow for legendary and then some kind of glow for mythical ... decide these based on
   ease of being able to obtain an item, chances of getting the item and how early on in the play through").
   One figure per item, worked out once from the game's own tables: how far into the game its EASIEST source is (the
   level of the spot, recipe, crop, animal or hunt; the town of the shop that sells it; the creature that drops it), plus
   how unlikely that drop is (the D.RARITY bands of its chance). Gear is never rarer than its wear level allows, so an
   early boss's helmet is rare at best, and never falls when one piece is turned into the next. The legends each skill hides are mythical.
   Pure data and a lookup, plus the same light decorator as item_category.js: it stamps data-rar on item tiles as they
   are drawn. css/hearthside.css (slot cells) frames a tile in its rarity's colour. tests/item-rarity.cjs. */
(() => {
const DQ = window.DQ, D = DQ.data;
D.ITEM_RARITIES = [['common', 'Common'], ['uncommon', 'Uncommon'], ['rare', 'Rare'], ['elite', 'Elite'], ['legendary', 'Legendary'], ['mythical', 'Mythical']];
const TOWN_AT = [0, 12, 25, 40, 55, 70, 85, 92];           /* about the level a hero reaches each town */
const pen = p => p >= .1 ? 0 : p >= .02 ? 20 : p >= .005 ? 40 : 60;   /* a drop's own chance, by the D.RARITY bands */
const tierOf = e => e < 20 ? 0 : e < 40 ? 1 : e < 60 ? 2 : e < 80 ? 3 : 4;
const wear = it => Math.max(0, ...Object.values(it.req || {}));
let memo = null;
const build = () => { const best = {}, put = (id, e) => { if (D.ITEMS[id] && (best[id] === undefined || e < best[id])) best[id] = e; };
  const towns = (D.TOWNS || []).map(t => t.id), townAt = t => { const i = towns.indexOf(t); return i < 0 ? 0 : TOWN_AT[i] ?? 92; };
  for (const k of Object.keys(D.NODES || {})) for (const n of D.NODES[k]) if (n.item) put(n.item, n.lvl);
  for (const [id, c] of Object.entries(D.CROP || {})) put('crop_' + id, c.lvl || 1);
  for (const a of D.ANIMALS || []) put(a.prod, a.lvl || 1);
  for (const [t, list] of Object.entries(D.SHOPS || {})) for (const id of list) put(id, townAt(t));
  for (const m of D.MONLIST || []) { const L = m.hl || (m.boss && m.boss.req) || (m.mini && m.mini.req) || m.cl || 1;
    for (const d of m.drops || []) put(d[0], L + pen(d[2])); if (m.first) put(m.first, L); }
  for (const r of Object.values(D.RECIPES || {})) { const o = Object.keys(r.out || {})[0]; if (o) put(o, r.lvl + (r.secret ? 20 : 0)); }
  (D.TOOL_ORDER || []).forEach((t, i) => { for (const [key] of D.TOOLS || []) put('tool_' + key + '_' + t, i * 10); });
  const out = {};
  for (const [id, it] of Object.entries(D.ITEMS)) { const R = (D.DEPTH_RARE || {})[id]; let e = best[id];
    if (R) { out[id] = R.legend ? 5 : 4; continue; }
    if (it.type === 'relic') { out[id] = 4; continue; }
    if (it.type === 'gear' || it.type === 'ammo') { const w = wear(it); e = e === undefined ? w + 20 : Math.min(e, w + 45); if (it.unique || it.rare) e = Math.max(e, Math.min(w + 45, 40)); }
    else if (e === undefined) { const v = it.val || 0; e = v < 50 ? 0 : v < 300 ? 20 : v < 1500 ? 40 : v < 8000 ? 60 : 80; }
    out[id] = tierOf(e); }
  /* a piece made out of another piece is never less rare than the one it was made from: voidsteel from astral (owner, 26 Dec 2026) */
  const made = Object.values(D.RECIPES || {}).map(r => [Object.keys(r.out || {})[0], Object.keys(r.in || {}).filter(i => D.ITEMS[i] && /^(gear|ammo)$/.test(D.ITEMS[i].type))]).filter(([o, from]) => from.length && D.ITEMS[o] && /^(gear|ammo)$/.test(D.ITEMS[o].type));
  for (let again = true, n = 0; again && n < 9; n++) { again = false; for (const [o, from] of made) for (const i of from) if (out[i] > out[o]) { out[o] = out[i]; again = true; } }
  return out; };
/* 0 common … 5 mythical */
DQ.itemRarityTier = id => { if (!D.ITEMS[id]) return 0; memo = memo || build(); return memo[id] || 0; };
DQ.itemRarity = id => D.ITEM_RARITIES[DQ.itemRarityTier(id)][0];
DQ.itemRarityName = id => D.ITEM_RARITIES[DQ.itemRarityTier(id)][1];
if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
const TILE = '.slot,.eq,.itm,.need-tile,.ingredient,.qrv-tile,.food-tile';
const stamp = el => { const tip = el.getAttribute('data-tip') || '', id = tip.startsWith('item:') ? tip.slice(5) : (el.matches('.slot') ? el.dataset.a : el.dataset.item); const r = id && D.ITEMS[id] ? DQ.itemRarity(id) : '';
  if (r) { if (el.dataset.rar !== r) el.dataset.rar = r; } else if (el.dataset.rar) delete el.dataset.rar; };
const scan = root => { if (root.nodeType !== 1) return; if (root.matches(TILE)) stamp(root); root.querySelectorAll(TILE).forEach(stamp); };
const start = () => { const v = document.body; if (!v) return; scan(v);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes') { if (m.target.matches && m.target.matches(TILE)) stamp(m.target); continue; } m.addedNodes.forEach(scan); } })
    .observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-tip', 'data-a'] }); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
