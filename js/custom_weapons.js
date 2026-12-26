/* Idlewick: weapons made your own (owner, 18 Dec 2026, Step 5, polled: "Each build is its own item", "All weapons get
   handles", "+5% XP, ordinary fights", "Small, per victory count").
   Every weapon on the standard ladders (the swords, daggers, warhammers and throwing knives smithed from bronze to
   astral, the fine and tempered bridges between them, and the bows, crossbows, staves and wands crafted from wood) can
   take a fitted grip of a chosen wood (a handle on a blade or hammer or a set of knives, a stock on a bow or crossbow, a
   haft on a staff or wand) and a masterwork finish. Named weapons and the hornbows are left as they are.
   Three layers (owner, 26 Dec 2026, programme step 10f: "weapons from six systems to three"): the metal (voidsteel and
   starmetal are what an astral or elder weapon of yours is turned into, Q.infuseWeapon), the finish (the handle and
   Masterwork together) and the enchantment (js/enchantment.js: strength, elements and inscription). None takes anything
   off another. The name is the weapon's own ("Astral sword"); Q.buildLine says the handle and finish under it, and
   Q.fullName puts them after it where there is only one line.
   Each build is its own item, named from its id: `<base>__<wood>`, `<base>__mw` or `<base>__<wood>__mw`. Its record is
   made the first time the id is needed (a forge, a refit, a finish, or a save that holds one), so the pack, bank,
   equipment, selling and saves all work as they do for any item. Its stats are exactly the base weapon's: the metal or
   wood keeps the attack, damage type, speed and equip level. Quests that ask for a weapon are made on the base recipe and
   count it as before.
   The grip: in ordinary fights (not a boss, mini-boss, champion or tower floor) every Nth victory heals a little
   (D.GRIPS), never above full health. Any wood fits any metal and a plain grip never stands in the way of a better blade.
   The masterwork: +5% combat XP from ordinary fights, nothing else. Bought once for a chosen copy: five times the
   weapon's shop price and two bars of its metal, at the anvil for its tier (Smithing's workshop, js/smith_workshop.js).
   No roll, no batch; Masterwork II and III are laid on the one before (Q.mwCost, D.CUSTOM_WEAPON.mwXps); anvil speed and the hammer's double chance are unchanged.
   Forge your own (owner, 18 Dec 2026: the forge as its own section of Smithing, js/forge.js): a new weapon built at the
   anvil from the kind, the metal, the grip's wood and the finish, for the recipe's inputs and two planks for a grip
   (Q.forgeWeapon); the plain recipes stay for batches. Refit: a copy you hold (in the pack, the bank or worn) is
   swapped for the same blade with a new grip, for two planks of the new wood (back to plain is free); its finish and
   any inscription stay with it. Spends and saves together or not at all. Nothing here runs in a forecast or a
   simulation except the grip's heal and the finish's XP, which follow the engine everywhere, as any worn effect does. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, esc = Q.esc, fmt = Q.fmt || (n => String(n));
const WOODS = ['oak', 'willow', 'maple', 'yew', 'magic', 'elder'];
const WOOD_NAME = { oak: 'Oak', willow: 'Willow', maple: 'Maple', yew: 'Yew', magic: 'Magic', elder: 'Elder' };
/* the grip's heal: `heal` health every `every` ordinary victories */
D.GRIPS = { oak: { every: 5, heal: 1 }, willow: { every: 4, heal: 1 }, maple: { every: 5, heal: 2 }, yew: { every: 4, heal: 2 }, magic: { every: 4, heal: 3 }, elder: { every: 3, heal: 3 } };
/* prices and gates in one place: planks per grip, the finish's XP, price and bars, the anvil rank by tier
   (bronze and iron at the bronze anvil, then one rank a tier: steel iron, mithril steel, adamant mithril, runite
   adamant, astral runic) */
D.CUSTOM_WEAPON = { planks: 2, mwXp: .05, mwPrice: 5, mwBars: 2, anvil: [1, 1, 2, 3, 4, 5, 6],
  /* Masterwork II and III (owner, 21 Dec 2026, polish sweep decision 23: "Higher masterwork tiers"): each finish is laid
     on the one before for three times its coins and twice its bars; combat XP in ordinary fights +5%, +7%, +10% */
  mwXps: [0, .05, .07, .10], mwStep: 3, mwBarsAt: [0, 2, 4, 8] };
const MW = ['mw', 'mw2', 'mw3'], ROMAN = ['', '', ' II', ' III'];
Q.mwTop = MW.length;
Q.mwName = n => n ? 'Masterwork' + ROMAN[n] : 'Plain';
Q.mwXp = n => D.CUSTOM_WEAPON.mwXps[n | 0] || 0;
const COMBAT = new Set(['melee', 'ranged', 'magic', 'defence', 'hitpoints']);

/* ---------- which weapons, and the build ids ---------- */
let bases = null; const INTO = {}, FROM = {}; /* what a weapon is infused into, by recipe, and what an infused one was */
const baseSet = () => { if (bases) return bases; bases = new Set(); const made = new Set();
  for (const r of Object.values(D.RECIPES)) if (r.skill === 'smithing' || r.skill === 'crafting') for (const k of Object.keys(r.out || {})) made.add(k);
  for (const it of Object.values(D.ITEMS)) if (it && it.slot === 'weapon' && it.type === 'gear' && !it.unique && !it.build && Number.isInteger(it.tier) && it.tier >= 0 && it.tier < D.TIERS.length && made.has(it.id)) bases.add(it.id);
  for (const r of Object.values(D.RECIPES)) if (/^infuse_/.test(r.id)) { const to = Object.keys(r.out)[0], from = Object.keys(r.in).find(k => D.ITEMS[k] && D.ITEMS[k].slot === 'weapon'); if (from && D.ITEMS[to]) { INTO[from] = r; FROM[to] = from; bases.add(to); } }
  return bases; };
/* the astral or elder weapon an infused one began as: its anvil, its bars and its Masterwork prices are that one's */
const rootOf = base => { baseSet(); while (FROM[base]) base = FROM[base]; return base; };
Q.customBase = id => baseSet().has(id);
Q.buildOf = id => { if (typeof id !== 'string') return null; const it = D.ITEMS[id]; if (it && it.build) return it.build;
  if (baseSet().has(id)) return { base: id, grip: null, mw: 0 };
  const parts = id.split('__'); if (parts.length < 2 || parts.length > 3 || !baseSet().has(parts[0])) return null;
  let grip = null, mw = 0;
  for (const p of parts.slice(1)) { if (MW.includes(p) && !mw) mw = MW.indexOf(p) + 1; else if (WOODS.includes(p) && !grip && !mw) grip = p; else return null; }
  return { base: parts[0], grip, mw }; };
Q.buildId = (base, grip, mw) => { const n = mw === true ? 1 : Math.max(0, Math.min(MW.length, mw | 0)); return base + (grip ? '__' + grip : '') + (n ? '__' + MW[n - 1] : ''); };
Q.baseOf = id => { const b = Q.buildOf(id); return b ? b.base : id; };
const partOf = it => it.style === 'magic' ? 'haft' : it.style === 'ranged' && !/knives/.test(it.id) ? 'stock' : 'handle';
Q.gripPart = id => { const b = Q.buildOf(id); return b ? partOf(D.ITEMS[b.base]) : 'handle'; };
const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
const plankVal = w => (D.ITEMS['plank_' + w] && D.ITEMS['plank_' + w].val) || 1;
Q.gripLine = w => { const g = D.GRIPS[w]; return g ? `Heals ${g.heal} HP every ${g.every} ordinary wins` : 'No heal'; };
/* the handle and finish in words, and the whole name on one line for lists and notes that have only one */
Q.buildLine = id => { const b = D.ITEMS[id] && D.ITEMS[id].build; return b ? [b.grip ? `${WOOD_NAME[b.grip]} ${Q.gripPart(id)}` : '', b.mw ? Q.mwName(b.mw) : ''].filter(Boolean).join(', ') : ''; };
Q.fullName = id => { const it = D.ITEMS[id]; if (!it) return ''; const l = Q.buildLine(id); return l ? `${it.name}, ${/^Masterwork/.test(l) ? l : lc(l)}` : it.name; };
/* a weapon with a handle or a finish comes from wherever the plain one does */
if (Q.sourceOf) { const source0 = Q.sourceOf; Q.sourceOf = id => source0(D.ITEMS[id] && D.ITEMS[id].build ? Q.baseOf(id) : id); }
/* make the record for a build id the first time it is needed; false for anything that is not one */
Q.ensureBuild = id => { if (D.ITEMS[id]) return true; const b = Q.buildOf(id); if (!b || (!b.grip && !b.mw)) return false;
  const base = D.ITEMS[b.base];
  const line = [b.grip ? `${Q.gripLine(b.grip)}.` : '', b.mw ? `+${Math.round(Q.mwXp(b.mw) * 100)}% combat XP in ordinary fights.` : ''].filter(Boolean).join(' ');
  const it = D.ITEMS[id] = { ...base, id, build: { ...b }, b: { ...base.b }, flavour: line,
    val: base.val + (b.grip ? D.CUSTOM_WEAPON.planks * plankVal(b.grip) : 0) + (b.mw ? base.val * b.mw : 0) };
  if (base.b0) it.b0 = { ...base.b0 }; if (base.req) it.req = { ...base.req }; delete it.artBase;
  if (Q.pixelArt && Q.pixelArt.buildArt) Q.pixelArt.buildArt(id);
  return true; };
/* a save that holds builds: their records are made before unknown ids are dropped (js/state.js) */
(Q.savePrechecks = Q.savePrechecks || []).push(o => { if (!o || typeof o !== 'object') return;
  for (const bag of [o.inv, o.bank, o.equip]) if (bag && typeof bag === 'object') for (const [k, v] of Object.entries(bag)) { Q.ensureBuild(k); if (typeof v === 'string') Q.ensureBuild(v); }
  if (Array.isArray(o.gearInscriptions)) for (const p of o.gearInscriptions) if (p && typeof p.item === 'string') Q.ensureBuild(p.item); });
(Q.saveChecks = Q.saveChecks || []).push(st => { delete st.forgeGrip; /* the recipe grip picker moved to the forge (18 Dec 2026) */
  const g = st.grip; if (g !== undefined && (!g || typeof g !== 'object' || !Number.isFinite(g.n) || g.n < 0)) st.grip = { n: 0 }; });
/* rarity and kind follow the blade */
if (Q.itemRarityTier) { const r0 = Q.itemRarityTier; Q.itemRarityTier = id => { const b = D.ITEMS[id] && D.ITEMS[id].build; return r0(b ? b.base : id); }; }

/* ---------- the grip's heal and the finish's XP (live, away and forecasts alike) ---------- */
const ordinary = m => !!m && !m.boss && !m.mini && !m.tower && !m.champ;
const worn = () => { const w = S() && S().equip && S().equip.weapon; return w && D.ITEMS[w] && D.ITEMS[w].build; };
const bv0 = Q.beastVictory;
Q.beastVictory = (f, m) => { if (bv0) bv0(f, m); const b = worn(); if (!b || !b.grip || !ordinary(m)) return;
  const g = D.GRIPS[b.grip], G = S().grip || (S().grip = { n: 0 }); G.n = (G.n || 0) + 1; if (G.n < g.every) return; G.n = 0;
  const h = Math.min(g.heal, Math.max(0, Q.maxHp() - S().hp)); if (h <= 0) return; S().hp += h;
  if (!Q.sim.on && !Q.forecasting && Q.splat) Q.splat('you', '+' + h, 'heal', 320); };
const xp0 = Q.extraXp;
Q.extraXp = sk => { const base = xp0 ? xp0(sk) : 1; if (!COMBAT.has(sk)) return base; const b = worn();
  if (!b || !b.mw || !Q.act || Q.act.kind !== 'fight' || !Q.fight) return base; return ordinary(D.MON[Q.fight.id]) ? base + Q.mwXp(b.mw) : base; };

/* ---------- the forge (js/forge.js): a new weapon built with its grip and finish ----------
   the plain recipes stay for batches and quests; a build is made only at the anvil */
const recipeBase = r => { if (!r || (r.skill !== 'smithing' && r.skill !== 'crafting')) return null; const k = Object.keys(r.out || {}); return k.length === 1 && Q.customBase(k[0]) ? k[0] : null; };
const plankCost = w => w ? { ['plank_' + w]: D.CUSTOM_WEAPON.planks } : {};

/* ---------- the copies you hold, refits and the finish ---------- */
const family = base => [base, ...WOODS.map(w => Q.buildId(base, w, 0)), ...MW.flatMap((_, i) => [Q.buildId(base, null, i + 1), ...WOODS.map(w => Q.buildId(base, w, i + 1))])];
/* one row a held id and place: { id, place: 'worn'|'pack'|'bank', n } */
Q.weaponCopies = base => { const out = [], st = S();
  for (const id of family(base)) { if (st.equip.weapon === id) out.push({ id, place: 'worn', n: 1 }); if (st.inv[id]) out.push({ id, place: 'pack', n: st.inv[id] }); if (st.bank[id]) out.push({ id, place: 'bank', n: st.bank[id] }); }
  return out; };
const anvilOwned = () => (S().smithGear || {}).anvil || 0;
Q.mwAnvil = id => D.CUSTOM_WEAPON.anvil[Math.max(0, Math.min(6, D.ITEMS[rootOf(Q.baseOf(id))].tier | 0))];
/* the cost of laying finish n (1 to 3) on the one before it */
Q.mwCost = (id, n = 1) => { const base = D.ITEMS[rootOf(Q.baseOf(id))], C = D.CUSTOM_WEAPON; n = Math.max(1, Math.min(MW.length, n | 0));
  return { coins: C.mwPrice * (base.buy || base.val * 3) * Math.pow(C.mwStep, n - 1), ['bar_' + D.TIERS[base.tier].id]: C.mwBarsAt[n] }; };
Q.refitCost = (id, w) => { const b = Q.buildOf(id); return b && w !== b.grip ? plankCost(w) : null; };
const short = cost => Object.entries(cost).find(([k, n]) => (k === 'coins' ? S().coins : Q.have(k)) < n);
const pay = cost => { for (const [k, n] of Object.entries(cost)) k === 'coins' ? (S().coins -= n) : Q.take(k, n); };
/* swap one copy in its place for another id; an inscription on that copy goes with it */
const swap = (from, to, place) => { const st = S();
  if (place === 'worn') { if (st.equip.weapon !== from) return false; st.equip.weapon = to; }
  else { const bag = place === 'pack' ? st.inv : st.bank; if (!(bag[from] > 0)) return false; bag[from]--; if (!bag[from]) delete bag[from]; bag[to] = (bag[to] || 0) + 1; }
  const ins = Array.isArray(st.gearInscriptions) && st.gearInscriptions.find(p => p.item === from && p.place === place); if (ins) ins.item = to;
  Q.invDirty = true; Q.fxDirty && Q.fxDirty(); return true; };
const commit = (before, msg) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); Q.fxDirty && Q.fxDirty(); Q.invDirty = true; Q.toast && Q.toast(msg, true); return false; } return true; };
Q.refitWeapon = (id, place, w) => { if (Q.forecasting || (Q.sim && Q.sim.on)) return { ok: false };
  const b = Q.buildOf(id); w = WOODS.includes(w) ? w : null; if (!b || w === b.grip) return { ok: false, reason: 'That is the grip it has.' };
  const cost = plankCost(w), miss = short(cost); if (miss) return { ok: false, reason: `You need ${miss[1]} ${D.ITEMS[miss[0]].name.toLowerCase()}.` };
  const to = Q.buildId(b.base, w, b.mw); if (to !== b.base) Q.ensureBuild(to);
  const before = JSON.parse(JSON.stringify(S())); pay(cost); if (!swap(id, to, place)) { Q.S = before; return { ok: false, reason: 'That copy has moved.' }; }
  if (!commit(before, 'The refit could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true, id: to }; };
Q.finishWeapon = (id, place) => { if (Q.forecasting || (Q.sim && Q.sim.on)) return { ok: false };
  const b = Q.buildOf(id); if (!b) return { ok: false }; if (b.mw >= MW.length) return { ok: false, reason: 'It has the finest finish already.' }; const n = (b.mw | 0) + 1;
  const need = Q.mwAnvil(id); if (anvilOwned() < need) return { ok: false, reason: `Needs the ${Q.smithGearName ? Q.smithGearName('anvil', need).toLowerCase() : 'anvil'}.` };
  const cost = Q.mwCost(id, n), miss = short(cost); if (miss) return { ok: false, reason: miss[0] === 'coins' ? 'Needs coins.' : `You need ${miss[1]} ${D.ITEMS[miss[0]].name.toLowerCase()}.` };
  const to = Q.buildId(b.base, b.grip, n); Q.ensureBuild(to);
  const before = JSON.parse(JSON.stringify(S())); pay(cost); if (!swap(id, to, place)) { Q.S = before; return { ok: false, reason: 'That copy has moved.' }; }
  if (!commit(before, 'The finish could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true, id: to }; };

/* your own weapon turned into the next metal: the infusion's ore and runes at its Enchanting level, for its XP. The handle
   and Masterwork stay on it, and its enchantment goes with it (js/enchantment.js) */
Q.infuseRecipe = id => { const base = Q.baseOf(id); baseSet(); return INTO[base] || null; };
Q.infuseTo = id => { const r = Q.infuseRecipe(id); return r ? Object.keys(r.out)[0] : null; };
Q.infuseCost = id => { const r = Q.infuseRecipe(id); if (!r) return null; const c = { ...r.in }; delete c[Q.baseOf(id)]; return c; };
/* why it can't be done yet, or nothing */
Q.infuseWhy = (id, place) => { const r = Q.infuseRecipe(id), to = Q.infuseTo(id); if (!r) return 'There’s no metal past this one.';
  if (!Q.skillUnlocked('enchanting')) return 'Learn Enchanting first.'; if (!Q.recipeLvlOk(r)) return `Needs Enchanting ${r.lvl}.`;
  const unknown = Q.itemDiscovered && Object.keys(Q.infuseCost(id)).find(k => !Q.itemDiscovered(k)); if (unknown) return `${Q.findVerb ? Q.findVerb(unknown) : 'Find'} ${Q.lowItem(D.ITEMS[unknown].name)} first.`;
  if (place === 'worn') { const gap = Object.entries(D.ITEMS[to].req || {}).find(([sk, l]) => Q.lvl(sk) < l); if (gap) return `You couldn’t hold it before ${D.SK[gap[0]].name} ${gap[1]}. Take it off first.`; }
  return ''; };
Q.infuseWeapon = (id, place) => { if (Q.forecasting || (Q.sim && Q.sim.on)) return { ok: false };
  const b = Q.buildOf(id), r = Q.infuseRecipe(id); if (!b || !r) return { ok: false }; const why = Q.infuseWhy(id, place); if (why) return { ok: false, reason: why };
  const cost = Q.infuseCost(id), miss = short(cost); if (miss) return { ok: false, reason: `You need ${miss[1]} ${D.ITEMS[miss[0]].name.toLowerCase()}.` };
  const base = Q.infuseTo(id), to = Q.buildId(base, b.grip, b.mw); if (to !== base) Q.ensureBuild(to);
  const before = JSON.parse(JSON.stringify(S())); pay(cost); if (!swap(id, to, place)) { Q.S = before; return { ok: false, reason: 'That copy has moved.' }; }
  const kept = Q.mergeEnchant ? Q.mergeEnchant(S(), b.base, base) : { back: 0 };
  if (Q.rememberItem) Q.rememberItem(to); Q.addXp(r.skill, r.xp); S().stats[r.ev] = (S().stats[r.ev] || 0) + 1; Q.qev(r.ev, base, 1);
  if (!commit(before, 'The infusion could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true, id: to, back: kept.back }; };

/* a new weapon at the forge: the recipe's own inputs, two planks for a grip, and for a masterwork the finish's coins and
   bars at the anvil for its tier; one piece, the recipe's XP and its quest event, all saved together or not at all */
Q.forgeCost = (base, w, mw) => { const r = Q.customRecipeOf(base); if (!r) return null; const c = { ...r.in };
  for (const [k, n] of Object.entries(plankCost(WOODS.includes(w) ? w : null))) c[k] = (c[k] || 0) + n;
  if (mw) for (const [k, n] of Object.entries(Q.mwCost(base, 1))) c[k] = (c[k] || 0) + n; return c; };
Q.forgeWeapon = (base, w, mw) => { if (Q.forecasting || (Q.sim && Q.sim.on)) return { ok: false };
  const r = Q.customRecipeOf(base); if (!r) return { ok: false }; w = WOODS.includes(w) ? w : null; mw = mw ? 1 : 0;
  if (!Q.skillUnlocked(r.skill)) return { ok: false, reason: `Learn ${D.SK[r.skill].name} first.` };
  if (!Q.recipeLvlOk(r)) return { ok: false, reason: `Needs ${D.SK[r.skill].name} ${r.lvl}.` };
  if (Q.recipeDiscovery && Q.recipeDiscovery(r)) return { ok: false, reason: Q.recipeDiscovery(r).reason };
  if (mw && anvilOwned() < Q.mwAnvil(base)) return { ok: false, reason: `Needs the ${Q.smithGearName ? Q.smithGearName('anvil', Q.mwAnvil(base)).toLowerCase() : 'anvil'}.` };
  const cost = Q.forgeCost(base, w, mw), miss = short(cost); if (miss) return { ok: false, reason: miss[0] === 'coins' ? 'Needs coins.' : `You need ${miss[1]} ${D.ITEMS[miss[0]].name.toLowerCase()}.` };
  const id = w || mw ? Q.buildId(base, w, mw) : base; if (id !== base) Q.ensureBuild(id);
  const before = JSON.parse(JSON.stringify(S())); pay(cost); Q.give(id, 1); Q.addXp(r.skill, r.xp);
  S().stats[r.ev] = (S().stats[r.ev] || 0) + 1; Q.qev(r.ev, base, 1);
  if (!commit(before, 'The forge could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true, id }; };

/* the shop's weapon points at the forge, where it can be built your way */
Q.customRecipeOf = id => { const base = Q.baseOf(id); if (!Q.customBase(base)) return null; return Object.values(D.RECIPES).find(r => recipeBase(r) === base) || null; };
const shopV0 = UI.V && UI.V.shop;
if (shopV0) UI.V.shop = (...a) => { const h = shopV0(...a), id = UI.shopTab === 'buy' && UI.shopSelected && UI.shopSelected.buy, r = id && Q.customRecipeOf(id);
  if (!r || !Q.skillUnlocked || !Q.skillUnlocked(r.skill)) return h; const sk = D.SK[r.skill], part = Q.gripPart(id);
  const line = `<p class="cw-shop">Make your own at the ${r.skill === 'smithing' ? 'forge' : 'workbench'}, with a ${part} of the wood you choose. <button type="button" class="route-chip route-icon skill-route" data-do="cwforge" data-a="${r.id}" aria-label="Open ${esc(D.ITEMS[id].name)} at ${esc(sk.name)}">${UI.activityIcon(sk.page)}<span class="route-label">${esc(sk.name)}</span></button></p>`;
  return h.includes('</div><div class="shop-detail-actions">') ? h.replace('</div><div class="shop-detail-actions">', line + '</div><div class="shop-detail-actions">') : h; };
UI.DO.cwforge = rid => { const r = D.RECIPES[rid]; if (!r) return; const base = recipeBase(r); UI.returnTo = { page: UI.view, label: 'Shop' };
  if (base && UI.openForge) return UI.openForge({ base }); UI.focusTask(D.SK[r.skill].page, rid); };
/* Enchanting's Infusions list uses up a plain weapon. A hero whose own one has a handle or a finish is sent to the forge,
   which turns that very copy and keeps what is on it */
const finished = r => { baseSet(); const from = Object.keys(INTO).find(k => INTO[k] === r); return from ? Q.weaponCopies(from).filter(c => c.id !== from).sort((a, b) => D.ITEMS[b.id].build.mw - D.ITEMS[a.id].build.mw)[0] || null : null; };
if (UI.recipeGateLinks) { const links0 = UI.recipeGateLinks; UI.recipeGateLinks = r => { const h = links0(r), c = r && /^infuse_/.test(r.id) ? finished(r) : null; if (!c || !UI.openForge) return h;
  const rec = Q.customRecipeOf(Q.baseOf(rootOf(Q.baseOf(c.id)))), sk = D.SK[rec ? rec.skill : 'smithing'], b = D.ITEMS[c.id].build, on = [b.grip ? `${WOOD_NAME[b.grip].toLowerCase()} ${Q.gripPart(c.id)}` : '', b.mw ? Q.mwName(b.mw) : ''].filter(Boolean).join(' and ');
  return h + `<p class="cw-shop">To keep the ${esc(on)} on your ${esc(Q.lowItem(D.ITEMS[c.id].name))}, turn it into ${esc(D.ITEMS[Q.infuseTo(c.id)].name.split(/[ -]/)[0].toLowerCase())} at the ${sk.id === 'crafting' ? 'workbench' : 'forge'}. <button type="button" class="route-chip route-icon skill-route" data-do="cwinfuse" data-a="${r.id}" aria-label="Open your ${esc(Q.lowItem(D.ITEMS[c.id].name))} at ${esc(sk.name)}">${UI.activityIcon(sk.page)}<span class="route-label">${esc(sk.name)}</span></button></p>`; }; }
UI.DO.cwinfuse = rid => { const r = D.RECIPES[rid], c = r && finished(r); if (!c || !UI.openForge) return; UI.returnTo = { page: UI.view, label: 'Enchanting' }; UI.openForge({ base: rootOf(Q.baseOf(c.id)), from: c.place + '|' + c.id, to: Q.infuseTo(c.id) }); };
})();
