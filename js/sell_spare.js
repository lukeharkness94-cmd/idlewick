/* Idlewick: Sell spare (owner, 11 Dec 2026: "a 'Sell spare' button in the backpack: sell spare/duplicate items in one
   action ... never equipped or best-in-slot items, and show the total before selling"; the owner chose "worse gear +
   duplicates"). One button in the backpack's header opens a sheet that lists what would go, why, and the total, and
   sells it in one go; 10,000 coins or more holds to confirm like any big sale (js/ui_feel.js).
   Spare is:
   - junk, by the old Sell junk's rules (DQ.junkSale), folded in here;
   - gear worse than what is worn in its slot (DQ.gearVerdict 'down'): every copy;
   - extra copies of any other gear: all but one (the worn copy counts as that one).
   Never spare: anything worn, ammo, tools, food, potions, materials, rare-or-better gear (DQ.itemRarityTier >= 2),
   named or unique pieces, keepsakes, inscribed copies, a weapon of another fighting style than the one in hand
   (it is kept as that style's one copy), as many as somebody's order on the Notice board asks for, and anything a quest, recipe, bundle or restoration still asks for. Nothing
   in a forecast or simulation; the quote is read again before selling and the sale stops if it changed. */
(() => {
const Q = window.DQ, D = Q && Q.data, UI = Q && Q.ui; if (!Q || !D) return;
const S = () => Q.S, esc = Q.esc || (s => String(s)), fmt = Q.fmt || (n => String(n));
const needed = () => {
  const need = new Set();
  for (const q of D.QUESTS) if (['active', 'ready'].includes(Q.questState(q))) for (const o of q.obj) {
    if (o.ev === 'deliver' || o.ev === 'have') need.add(o.key); if (o.give) need.add(o.give.item); if (o.ev === 'host' && q.host) need.add(q.host.item);
    for (const t of Q.questObjectiveTasks?.(o) || []) if (t.kind === 'recipe') for (const k of Object.keys(D.RECIPES[t.id]?.in || {})) need.add(k);
  }
  for (const r of Object.values(D.RECIPES || {})) for (const k of Object.keys(r.in || {})) need.add(k);   /* e.g. an astral piece infused into voidsteel */
  return need;
};
const blocked = (id, need) => need.has(id) || (Q.bundleNeeds?.(id) || []).length > 0 ||
  Object.keys(D.PROJECTS || {}).some(p => (Q.projectNeed(p) || {})[id] > 0);
/* what the notes on the board are waiting for, pack and bank together: only that many stay, and handing in or swapping the
   note lets go of them */
const ordered = () => { const want = {}; for (const o of (S().orders || {}).slots || []) if (o && o.key) want[o.key] = (want[o.key] || 0) + o.n; return want; };
const inscribed = (id, place) => (S().gearInscriptions || []).filter(p => p.item === id && p.place === place).length;
const gearKind = it => !!it && !!it.slot && it.slot !== 'ammo' && it.type !== 'tool' && it.type !== 'ammo' && it.type !== 'relic';
Q.spareSale = () => {
  const s = S(), need = needed(), want = ordered(), worn = new Set(Object.values(s.equip || {}).filter(Boolean)), rows = [];
  for (const id of Object.keys({ ...s.inv, ...s.bank })) {
    const it = D.ITEMS[id]; if (!it || !Q.sellable(id)) continue;
    if (it.type === 'junk') continue;   /* junk follows the old Sell junk's own rules, below */
    if (!gearKind(it) || it.unique || it.rare || Q.itemRarityTier?.(id) >= 2 || blocked(id, need)) continue;
    const ordinary = { pack: Math.max(0, (s.inv[id] || 0) - inscribed(id, 'pack')), bank: Math.max(0, (s.bank[id] || 0) - inscribed(id, 'bank')) };
    const total = ordinary.pack + ordinary.bank; if (!total) continue;
    const otherStyle = it.slot === 'weapon' && s.equip.weapon && (it.style || 'melee') !== Q.weaponStyle();
    const worse = !worn.has(id) && !otherStyle && Q.gearVerdict(id) === 'down';
    const keep = Math.max(worn.has(id) || worse ? 0 : 1, want[id] || 0), n = total - keep;
    if (n > 0) rows.push({ id, n, why: worse ? 'worse' : worn.has(id) ? 'worn' : 'extra', pack: Math.min(n, ordinary.pack), bank: Math.max(0, n - ordinary.pack) });
  }
  for (const [id, n] of Q.junkSale().entries) rows.push({ id, n, why: 'junk' });
  const order = { worse: 0, worn: 1, extra: 1, junk: 2 };
  rows.sort((a, b) => order[a.why] - order[b.why] || Q.sellPrice(b.id) * b.n - Q.sellPrice(a.id) * a.n || a.id.localeCompare(b.id));
  for (const r of rows) r.coins = Q.sellPrice(r.id) * r.n;
  return { rows, quantity: rows.reduce((t, r) => t + r.n, 0), coins: rows.reduce((t, r) => t + r.coins, 0) };
};
/* sells a quote; pack copies before bank copies so the backpack frees up first */
Q.sellSpare = quote => {
  if (Q.forecasting || Q.sim?.on) return 0;
  let coins = 0;
  for (const r of quote.rows) {
    if (r.why === 'junk') { coins += Q.sell(r.id, r.n, undefined, true) || 0; continue; }
    if (r.pack) coins += Q.sell(r.id, r.pack, 'pack', true) || 0;
    if (r.bank) coins += Q.sell(r.id, r.bank, 'bank', true) || 0;
  }
  return coins;
};
const sig = q => JSON.stringify(q.rows.map(r => [r.id, r.n, r.pack, r.bank]));
if (!UI) return;
const WHY = { worse: id => { const it = D.ITEMS[id], cur = D.ITEMS[S().equip[it.slot]]; return cur ? `Worse than your ${cur.name.replace(/^./, c => c.toLowerCase())}` : 'Worse than what you wear'; },
  worn: () => 'Extra copy; you wear one', extra: () => 'Extra copy; you keep one', junk: () => 'Junk' };
UI.spareSheet = quote => {
  const row = r => `<li class="spare-row"><span class="spare-ic">${Q.itemIco(D.ITEMS[r.id])}</span><span class="spare-t"><b>${esc(Q.fullName(r.id))}${r.n > 1 ? ` ×${fmt(r.n)}` : ''}</b><small>${esc(WHY[r.why](r.id))}</small></span>${UI.money(r.coins)}</li>`;
  return `<div class="spare-sheet"><p>Keeps what you wear, one of each other piece, rare finds, ammo, food, materials and anything still needed.</p>
    <ul class="spare-list">${quote.rows.map(row).join('')}</ul>
    <div class="spare-foot"><button class="btn primary" data-do="sellspare" data-a="go">Sell ${fmt(quote.quantity)} ${quote.quantity === 1 ? 'item' : 'items'} for ${UI.money(quote.coins)}</button></div></div>`;
};
let shown = null;
UI.DO.sellspare = a => {
  if (a !== 'go') {
    const q = Q.spareSale(); if (!q.quantity) return Q.toast('Nothing spare to sell.');
    shown = q; Q.modal({ title: 'Sell spare', wide: true, body: UI.spareSheet(q), actions: [{ label: 'Cancel' }] }); UI.markHolds?.(); return;
  }
  const now = Q.spareSale();
  if (!shown || sig(now) !== sig(shown)) { Q.closeModal(); shown = null; Q.toast('Your things changed. Here is the new list.'); return UI.DO.sellspare(); }
  const coins = Q.sellSpare(now); shown = null; Q.closeModal();
  Q.log(`You sell ${fmt(now.quantity)} spare ${now.quantity === 1 ? 'item' : 'items'} for ${fmt(coins)} coins.`, 'good');
  if (UI.sel && !Q.have(UI.sel)) UI.sel = null;
  UI.renderHud?.(); UI.render(false);
};
})();
