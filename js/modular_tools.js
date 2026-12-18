/* Idlewick: axes and pickaxes made of parts (owner, 18 Dec 2026, Step 6, polled: "Oak 10 → elder 5", "2 planks, plain
   free", "Shop: metal + 25% fee", "1 bottle, 20% fewer actions").
   An axe or pickaxe is a head and a handle. The head is the tool's tier (the existing ladder: its speed is the only speed
   a tool gives). The handle a standard or bought tool comes with is a basic one and gives nothing; a fitted handle of a
   wood gives one extra ordinary log or ore every N successful chops or swings (D.HANDLES: oak 10 ... elder 5). The action
   that completes the count gives the extra one; no XP, gems, rare finds or second rolls come with it, and the same count
   runs live, away and in forecasts (forecasts copy the save, so they change nothing).
   Fitting or swapping a handle takes two planks of the new wood; going back to the basic handle is free. A handle swap
   never brings an extra sooner than the new handle's own count (the count is capped below it), so no swap makes
   anything for free. Linseed oil (Farming's press) is rubbed into the handle once per tool: the extra comes 20% sooner
   (rounded: oak 8, willow 7, maple 6, yew 6, magic 5, elder 4); the oil stays through handle swaps and head upgrades and
   is never applied twice. A new head (the shop's standard tool, the shop's head-only commission, the Tools recipe or the
   forge) keeps the handle, the oil and the count: the kit belongs to the family, not to a copy, and the ownership ledger
   (S.toolUpgrades) is not a stock of spare parts.
   The shop's head-only commission costs the tool's metal (its recipe without the logs) and a labour fee of a quarter of
   the tool's price. At the forge (js/forge.js) the head costs only the metal, and the page says what that saves.
   Rods, gloves and hoes are unchanged. Saved in S.toolKit ({ axe|pick: { handle, oiled, n } }). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, esc = Q.esc;
D.HANDLES = { oak: 10, willow: 9, maple: 8, yew: 7, magic: 6, elder: 5 };
D.MODULAR_TOOL = { planks: 2, oil: 'linseed_oil', oilCut: .8, headFee: .25, families: { axe: 'woodcutting', pick: 'mining' } };
const FAM = D.MODULAR_TOOL.families, KIND = { wood: 'axe', mine: 'pick' }, WOODS = Object.keys(D.HANDLES);
const WOOD_NAME = { oak: 'Oak', willow: 'Willow', maple: 'Maple', yew: 'Yew', magic: 'Magic', elder: 'Elder' };
Q.HANDLE_WOODS = WOODS; Q.WOOD_NAME = WOOD_NAME;
const blank = () => ({ handle: null, oiled: false, n: 0 });
Q.toolKit = fam => { const st = S(); if (!FAM[fam] || !st) return blank(); const k = st.toolKit || (st.toolKit = {}); return k[fam] || (k[fam] = blank()); };
/* the count for a handle (null: the basic handle, no extra) */
Q.handleEvery = (w, oiled) => { const n = D.HANDLES[w]; return n ? (oiled ? Math.round(n * D.MODULAR_TOOL.oilCut) : n) : 0; };
Q.toolEvery = fam => { const k = Q.toolKit(fam); return Q.handleEvery(k.handle, k.oiled); };
/* successful actions until the next extra one ("Extra log in 3 chops"); 0 with the basic handle */
Q.toolExtraIn = fam => { const e = Q.toolEvery(fam); return e ? Math.max(1, e - Q.toolKit(fam).n) : 0; };
Q.toolFamOf = sk => Object.keys(FAM).find(f => FAM[f] === sk) || null;
const tierOf = fam => Q.toolTier(FAM[fam]) || 0;
Q.toolIdAt = (fam, t) => 'tool_' + fam + '_' + t;

/* the save: unknown woods dropped, the count a whole number under the handle's own */
(Q.saveChecks = Q.saveChecks || []).push(st => { const k = st.toolKit; if (k === undefined) return;
  if (!k || typeof k !== 'object' || Array.isArray(k)) { delete st.toolKit; return; }
  for (const f of Object.keys(k)) { const v = k[f]; if (!FAM[f] || !v || typeof v !== 'object') { delete k[f]; continue; }
    const handle = WOODS.includes(v.handle) ? v.handle : null, oiled = v.oiled === true, e = Q.handleEvery(handle, oiled);
    k[f] = { handle, oiled, n: e && Number.isFinite(v.n) ? Math.max(0, Math.min(e - 1, Math.floor(v.n))) : 0 }; } });

/* the extra one, on the action that completes the count (engine.js gatherDone) */
const gb0 = Q.gatherBonus;
Q.gatherBonus = (kind, node) => { if (gb0) gb0(kind, node); const fam = KIND[kind]; if (!fam || !node || !tierOf(fam)) return;
  const k = Q.toolKit(fam), e = Q.handleEvery(k.handle, k.oiled); if (!e) return;
  k.n = (k.n || 0) + 1; if (k.n < e) return; k.n = 0; Q.grant(node.item, 1);
  if (Q.act) Q.act.count = (Q.act.count || 0) + 1;
  if (!Q.forecasting && !(Q.sim && Q.sim.on) && Q.floatAt && typeof document !== 'undefined') { const it = D.ITEMS[node.item];
    Q.floatAt(document.querySelector('.card.active') || document.querySelector('.activity-scene'), `${Q.ico ? Q.ico(it.ic) : ''}+1 ${it.name.toLowerCase()} · ${WOOD_NAME[k.handle].toLowerCase()} handle`, it.col); } };

const short = cost => Object.entries(cost).find(([k, n]) => (k === 'coins' ? S().coins : Q.have(k)) < n);
const pay = cost => { for (const [k, n] of Object.entries(cost)) k === 'coins' ? (S().coins -= n) : Q.take(k, n); };
const missing = m => m[0] === 'coins' ? 'Needs coins.' : `You need ${m[1]} ${D.ITEMS[m[0]].name.toLowerCase()}.`;
const off = () => Q.forecasting || (Q.sim && Q.sim.on);
const commit = (before, msg) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); Q.fxDirty && Q.fxDirty(); Q.invDirty = true; Q.toast && Q.toast(msg, true); return false; } return true; };
const snap = () => JSON.parse(JSON.stringify(S()));

/* ---------- the handle and the oil ---------- */
Q.handleCost = (fam, w) => { const k = Q.toolKit(fam); w = WOODS.includes(w) ? w : null; return w === k.handle ? null : w ? { ['plank_' + w]: D.MODULAR_TOOL.planks } : {}; };
Q.refitHandle = (fam, w) => { if (off()) return { ok: false }; if (!FAM[fam]) return { ok: false };
  if (!tierOf(fam)) return { ok: false, reason: `You need ${fam === 'axe' ? 'an axe' : 'a pickaxe'} first.` };
  w = WOODS.includes(w) ? w : null; const cost = Q.handleCost(fam, w); if (!cost) return { ok: false, reason: 'That is the handle it has.' };
  const m = short(cost); if (m) return { ok: false, reason: missing(m) };
  const before = snap(), k = Q.toolKit(fam); pay(cost); k.handle = w; const e = Q.handleEvery(w, k.oiled); k.n = e ? Math.min(k.n || 0, e - 1) : (k.n || 0);
  if (!commit(before, 'The new handle could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true }; };
Q.oilCost = () => ({ [D.MODULAR_TOOL.oil]: 1 });
Q.oilTool = fam => { if (off()) return { ok: false }; if (!FAM[fam]) return { ok: false };
  if (!tierOf(fam)) return { ok: false, reason: `You need ${fam === 'axe' ? 'an axe' : 'a pickaxe'} first.` };
  const k = Q.toolKit(fam); if (k.oiled) return { ok: false, reason: 'Its handle is already oiled.' };
  const m = short(Q.oilCost()); if (m) return { ok: false, reason: missing(m) };
  const before = snap(); pay(Q.oilCost()); Q.toolKit(fam).oiled = true;
  if (!commit(before, 'The oil could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true }; };

/* ---------- a new head ---------- */
const logs = new Set(D.TOOL_MAKE.logs);
/* the head's own metal: the tool's recipe without its logs */
Q.headMetal = id => { const c = { ...(D.TOOL_COSTS[id] || {}) }; for (const k of Object.keys(c)) if (logs.has(k)) delete c[k]; return c; };
Q.headSaving = id => Object.fromEntries(Object.entries(D.TOOL_COSTS[id] || {}).filter(([k]) => logs.has(k)));
Q.headFee = id => Math.max(1, Math.round((Q.buyPrice ? Q.buyPrice(id) : D.ITEMS[id].buy) * D.MODULAR_TOOL.headFee));
Q.commissionCost = id => ({ coins: Q.headFee(id), ...Q.headMetal(id) });
/* the shop's head-only commission: the same gates as buying the tool (Q.shopUpgradeState), metal and the labour fee */
Q.commissionHead = id => { if (off()) return { ok: false }; const it = D.ITEMS[id], fam = it && Q.toolKey && Q.toolKey(it.toolSkill);
  if (!it || !FAM[fam]) return { ok: false }; const st = Q.shopUpgradeState(id);
  if (st.owned) return { ok: false, reason: 'That head is already yours.' };
  if (st.lock) return { ok: false, reason: `Learn ${D.SK[st.lock].name} first.` };
  if (!st.reachable) return { ok: false, reason: `Reach ${D.TOWN[st.region].name} first.` };
  if (!st.prevOwned) return { ok: false, reason: `Get the ${D.ITEMS[st.prev].name} first.` };
  if (!tierOf(fam)) return { ok: false, reason: 'A head needs a handle to go on: buy the whole tool first.' };
  const cost = Q.commissionCost(id), m = short(cost); if (m) return { ok: false, reason: missing(m) };
  const before = snap(); pay(cost); Q.give(id, 1); S().stats.bought = (S().stats.bought || 0) + 1; S().stats.tools = (S().stats.tools || 0) + 1;
  if (!commit(before, 'The commission could not be saved, so nothing changed.')) return { ok: false };
  Q.achDirty = true; Q.emit && Q.emit('shop'); return { ok: true }; };
/* the forge (js/forge.js): what a change to the kit costs and does, all of it in one go. want: { tier, wood, oil }.
   A first tool is the head's metal and its handle: the recipe's logs for the basic one, or two planks of a wood. On a
   tool you have, a better head is its metal alone, a new handle two planks (the basic one free) and the oil one bottle.
   A lower head than yours, or taking the oil off, is not offered. */
Q.toolPlan = (fam, want) => { const k = Q.toolKit(fam), cur = tierOf(fam), out = { cost: {}, head: null, handle: false, oil: false, reasons: [] };
  const add = c => { for (const [i, n] of Object.entries(c || {})) out.cost[i] = (out.cost[i] || 0) + n; };
  const t = want.tier || cur, wood = WOODS.includes(want.wood) ? want.wood : null;
  if (!t) { out.reasons.push('Pick a metal for the head.'); return out; }
  if (t < cur) out.reasons.push('That head is worse than yours.');
  else if (t > cur) { const id = Q.toolIdAt(fam, t), r = D.RECIPES['smith_' + id]; out.head = id;
    if (!r) out.reasons.push('That head cannot be forged.');
    else if (!Q.skillUnlocked('smithing') || Q.lvl('smithing') < r.lvl) out.reasons.push(`Needs Smithing ${r.lvl}.`);
    add(Q.headMetal(id)); if (!cur) { add(wood ? { ['plank_' + wood]: D.MODULAR_TOOL.planks } : Q.headSaving(id)); out.handle = wood !== k.handle; } }
  if (cur && wood !== k.handle) { add(Q.handleCost(fam, wood)); out.handle = true; }
  if (want.oil && !k.oiled) { add(Q.oilCost()); out.oil = true; }
  if (!want.oil && k.oiled) out.reasons.push('The oil stays in the wood.');
  if (!out.head && !out.handle && !out.oil && !out.reasons.length) out.reasons.push('Nothing to change.');
  return out; };
Q.forgeToolKit = (fam, want) => { if (off()) return { ok: false }; if (!FAM[fam]) return { ok: false };
  const p = Q.toolPlan(fam, want); if (p.reasons.length) return { ok: false, reason: p.reasons[0] };
  const m = short(p.cost); if (m) return { ok: false, reason: missing(m) };
  const before = snap(), k = Q.toolKit(fam); pay(p.cost);
  if (p.head) { const r = D.RECIPES['smith_' + p.head]; Q.give(p.head, 1); Q.addXp('smithing', r.xp); S().stats[r.ev] = (S().stats[r.ev] || 0) + 1; Q.qev(r.ev, p.head, 1); }
  const kit = Q.toolKit(fam); if (p.handle) { kit.handle = WOODS.includes(want.wood) ? want.wood : null; } if (p.oil) kit.oiled = true;
  const e = Q.handleEvery(kit.handle, kit.oiled); kit.n = e ? Math.min(kit.n || 0, e - 1) : (kit.n || 0); void k;
  if (!commit(before, 'The forge could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true, head: p.head }; };
/* a better head on the tool you have, by your own hand: the metal only */
Q.forgeHead = id => { const it = D.ITEMS[id], fam = it && Q.toolKey && Q.toolKey(it.toolSkill); if (!FAM[fam]) return { ok: false };
  if (!tierOf(fam)) return { ok: false, reason: 'A head needs a handle to go on: make the whole tool first.' };
  const k = Q.toolKit(fam); return Q.forgeToolKit(fam, { tier: it.tier, wood: k.handle, oil: k.oiled }); };

/* ---------- what a kit does: seconds an action at a spot, and the extra's count ---------- */
/* the spot used for the numbers: the best one open to the hero, else the first */
Q.toolSpot = fam => { const kind = fam === 'axe' ? 'wood' : 'mine', sk = FAM[fam], nodes = (D.NODES[kind] || []).filter(n => !n.depth);
  const open = nodes.filter(n => Q.lvl(sk) >= (n.lvl || 1)); return (open.length ? open[open.length - 1] : nodes[0]) || null; };
/* seconds an action with a head of tier t, by the tool speed ladder alone (perks and other speed stay as they are) */
Q.toolSecs = (fam, t) => { const sk = FAM[fam], n = Q.toolSpot(fam); if (!n) return 0; const kind = fam === 'axe' ? 'wood' : 'mine';
  const now = Q.durFor ? Q.durFor(kind, n.id) : n.t, m = Q.speedMult(sk), cur = D.TOOL_SPEED[tierOf(fam)] || 0, nxt = D.TOOL_SPEED[t] || 0;
  const lo = .3, hi = Q.SPEED_CEIL || 1, m2 = Math.min(hi, Math.max(lo, m + cur - nxt)); return now * m2 / m / 1000; };
const what = fam => fam === 'axe' ? ['log', 'chops'] : ['ore', 'swings'];
Q.extraLine = fam => { const e = Q.toolEvery(fam); if (!e) return ''; const [thing, acts] = what(fam), n = Q.toolExtraIn(fam);
  return `Extra ${thing} in ${n} ${n === 1 ? acts.replace(/s$/, '') : acts}`; };

/* ---------- the skill page: the extra's count beside the work ---------- */
if (UI.activityPreparation) { const ap0 = UI.activityPreparation;
  UI.activityPreparation = (sk, kind, choice) => { const h = ap0(sk, kind, choice), fam = KIND[kind]; if (!fam || !tierOf(fam)) return h;
    const k = Q.toolKit(fam), id = Q.toolIdAt(fam, tierOf(fam)), [thing, acts] = what(fam), e = Q.toolEvery(fam);
    const body = e ? `<b data-tool-extra="${fam}">${esc(Q.extraLine(fam))}</b><small>${WOOD_NAME[k.handle]} handle${k.oiled ? ', oiled' : ''}: one extra ${thing} every ${e} ${acts}</small>`
      : `<b>Basic handle</b><small>A fitted handle gives an extra ${thing} every few ${acts}</small>`;
    const go = Q.skillUnlocked('smithing') ? `<button type="button" class="route-chip route-icon skill-route" data-do="forgeopen" data-a="${fam}" aria-label="Change the handle at the forge">${UI.activityIcon ? UI.activityIcon('smithing') : ''}<span class="route-label">Forge</span></button>` : '';
    return `<div class="tool-kit-line">${Q.pixelArt && Q.pixelArt.toolKitUrl ? `<img class="px" src="${Q.pixelArt.toolKitUrl(id, k.handle, k.oiled)}" width="32" height="32" alt="">` : ''}<span>${body}</span>${go}</div>` + h; }; }
/* the count changes as the work lands: the line follows without a redraw */
Q.on && Q.on('ui', () => { for (const el of document.querySelectorAll('[data-tool-extra]')) { const t = Q.extraLine(el.dataset.toolExtra); if (t && el.textContent !== t) el.textContent = t; } });

/* ---------- the shop: a head-only commission beside the standard tool ---------- */
const shopV0 = UI.V && UI.V.shop;
if (shopV0) UI.V.shop = (...a) => { const h = shopV0(...a), id = UI.shopTab === 'buy' && UI.shopSelected && UI.shopSelected.buy, it = id && D.ITEMS[id];
  const fam = it && it.type === 'tool' && Q.toolKey && Q.toolKey(it.toolSkill); if (!FAM[fam] || !tierOf(fam)) return h;
  const st = Q.shopUpgradeState(id); if (st.owned) return h;
  const cost = Q.commissionCost(id), m = short(cost), gate = st.lock || !st.reachable || !st.prevOwned, k = Q.toolKit(fam);
  const keeps = k.handle ? `your ${WOOD_NAME[k.handle].toLowerCase()} handle${k.oiled ? ', its oil' : ''} and its count` : 'your handle';
  const box = `<div class="tool-commission"><h3>Head only</h3><p>The smith fits a new head to ${keeps}. Metal and a labour fee, no logs.</p>
    <div class="tc-buy">${UI.needTiles ? UI.needTiles(Q.headMetal(id)) : ''}<button type="button" class="btn ${gate || m ? '' : 'primary'}" data-do="commissionhead" data-a="${esc(id)}" ${gate || m ? 'aria-disabled="true"' : ''}>Commission head ${UI.money ? UI.money(cost.coins) : cost.coins}</button></div></div>`;
  return h.includes('</div><div class="shop-detail-actions">') ? h.replace('</div><div class="shop-detail-actions">', box + '</div><div class="shop-detail-actions">') : h; };
let busy = 0;
UI.DO.commissionhead = id => { const now = Date.now(); if (now - busy < 350) return; busy = now; const r = Q.commissionHead(id);
  if (!r.ok) { if (r.reason) Q.toast && Q.toast(r.reason, true); return; }
  Q.sfx && Q.sfx('buy'); Q.toast && Q.toast(`${D.ITEMS[id].name}: the new head is on.`); UI.renderHud && UI.renderHud(); UI.renderRail && UI.renderRail(); UI.render && UI.render(false); };
UI.DO.forgeopen = fam => { if (!UI.openForge) return; UI.returnTo = { page: UI.view, label: D.SK[FAM[fam]] ? D.SK[FAM[fam]].name : 'Back' }; UI.openForge({ kind: fam }); };
})();
