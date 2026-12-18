/* Idlewick: weapons made your own (owner, 18 Dec 2026, Step 5, polled: "Each build is its own item", "All weapons get
   handles", "+5% XP, ordinary fights", "Small, per victory count").
   Every weapon on the standard ladders (the swords, daggers, warhammers and throwing knives smithed from bronze to
   astral, the fine and tempered bridges between them, and the bows, crossbows, staves and wands crafted from wood) can
   take a fitted grip of a chosen wood (a handle on a blade or hammer or a set of knives, a stock on a bow or crossbow, a
   haft on a staff or wand) and a masterwork finish. Named weapons, the infused tiers and the hornbows are left as they are.
   Each build is its own item, named from its id: `<base>__<wood>`, `<base>__mw` or `<base>__<wood>__mw`. Its record is
   made the first time the id is needed (a forge, a refit, a finish, or a save that holds one), so the pack, bank,
   equipment, selling and saves all work as they do for any item. Its stats are exactly the base weapon's: the metal or
   wood keeps the attack, damage type, speed and equip level. Quests that ask for a weapon are made on the base recipe and
   count it as before.
   The grip: in ordinary fights (not a boss, mini-boss, champion or tower floor) every Nth victory heals a little
   (D.GRIPS), never above full health. Any wood fits any metal and a plain grip never stands in the way of a better blade.
   The masterwork: +5% combat XP from ordinary fights, nothing else. Bought once for a chosen copy: five times the
   weapon's shop price and two bars of its metal, at the anvil for its tier (Smithing's workshop, js/smith_workshop.js).
   No roll, no batch, no second finish; anvil speed and the hammer's double chance are unchanged.
   Forge your own: on a weapon's own recipe, the Grip dropdown picks the wood; each one made then also takes two planks
   of it (planks first, never forged plain without saying so). Refit: a copy you hold (in the pack, the bank or worn) is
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
D.CUSTOM_WEAPON = { planks: 2, mwXp: .05, mwPrice: 5, mwBars: 2, anvil: [1, 1, 2, 3, 4, 5, 6] };
const COMBAT = new Set(['melee', 'ranged', 'magic', 'defence', 'hitpoints']);

/* ---------- which weapons, and the build ids ---------- */
let bases = null;
const baseSet = () => { if (bases) return bases; bases = new Set(); const made = new Set();
  for (const r of Object.values(D.RECIPES)) if (r.skill === 'smithing' || r.skill === 'crafting') for (const k of Object.keys(r.out || {})) made.add(k);
  for (const it of Object.values(D.ITEMS)) if (it && it.slot === 'weapon' && it.type === 'gear' && !it.unique && !it.build && Number.isInteger(it.tier) && it.tier >= 0 && it.tier < D.TIERS.length && made.has(it.id)) bases.add(it.id);
  return bases; };
Q.customBase = id => baseSet().has(id);
Q.buildOf = id => { if (typeof id !== 'string') return null; const it = D.ITEMS[id]; if (it && it.build) return it.build;
  if (baseSet().has(id)) return { base: id, grip: null, mw: false };
  const parts = id.split('__'); if (parts.length < 2 || parts.length > 3 || !baseSet().has(parts[0])) return null;
  let grip = null, mw = false;
  for (const p of parts.slice(1)) { if (p === 'mw' && !mw) mw = true; else if (WOODS.includes(p) && !grip && !mw) grip = p; else return null; }
  return { base: parts[0], grip, mw }; };
Q.buildId = (base, grip, mw) => base + (grip ? '__' + grip : '') + (mw ? '__mw' : '');
Q.baseOf = id => { const b = Q.buildOf(id); return b ? b.base : id; };
const partOf = it => it.style === 'magic' ? 'haft' : it.style === 'ranged' && !/knives/.test(it.id) ? 'stock' : 'handle';
Q.gripPart = id => { const b = Q.buildOf(id); return b ? partOf(D.ITEMS[b.base]) : 'handle'; };
const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
const plankVal = w => (D.ITEMS['plank_' + w] && D.ITEMS['plank_' + w].val) || 1;
Q.gripLine = w => { const g = D.GRIPS[w]; return g ? `Heals ${g.heal} HP every ${g.every} ordinary wins` : 'No heal'; };
/* make the record for a build id the first time it is needed; false for anything that is not one */
Q.ensureBuild = id => { if (D.ITEMS[id]) return true; const b = Q.buildOf(id); if (!b || (!b.grip && !b.mw)) return false;
  const base = D.ITEMS[b.base], part = partOf(base);
  let name = base.name + (b.grip ? ` (${WOOD_NAME[b.grip].toLowerCase()} ${part})` : ''); if (b.mw) name = 'Masterwork ' + lc(name);
  const line = [b.grip ? `${WOOD_NAME[b.grip]} ${part}: ${lc(Q.gripLine(b.grip))}.` : '', b.mw ? 'Masterwork: +5% combat XP in ordinary fights.' : ''].filter(Boolean).join(' ');
  const it = D.ITEMS[id] = { ...base, id, name, build: { ...b }, b: { ...base.b }, flavour: line,
    val: base.val + (b.grip ? D.CUSTOM_WEAPON.planks * plankVal(b.grip) : 0) + (b.mw ? base.val : 0) };
  if (base.b0) it.b0 = { ...base.b0 }; if (base.req) it.req = { ...base.req }; delete it.artBase;
  if (Q.pixelArt && Q.pixelArt.buildArt) Q.pixelArt.buildArt(id);
  return true; };
/* a save that holds builds: their records are made before unknown ids are dropped (js/state.js) */
(Q.savePrechecks = Q.savePrechecks || []).push(o => { if (!o || typeof o !== 'object') return;
  for (const bag of [o.inv, o.bank, o.equip]) if (bag && typeof bag === 'object') for (const [k, v] of Object.entries(bag)) { Q.ensureBuild(k); if (typeof v === 'string') Q.ensureBuild(v); }
  if (Array.isArray(o.gearInscriptions)) for (const p of o.gearInscriptions) if (p && typeof p.item === 'string') Q.ensureBuild(p.item); });
(Q.saveChecks = Q.saveChecks || []).push(st => { const f = st.forgeGrip; if (f !== undefined && (!f || typeof f !== 'object' || Array.isArray(f))) st.forgeGrip = {};
  else if (f) for (const [r, w] of Object.entries(f)) if (!D.RECIPES[r] || !WOODS.includes(w)) delete f[r];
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
  if (!b || !b.mw || !Q.act || Q.act.kind !== 'fight' || !Q.fight) return base; return ordinary(D.MON[Q.fight.id]) ? base + D.CUSTOM_WEAPON.mwXp : base; };

/* ---------- forge your own: the recipe's grip ---------- */
const recipeBase = r => { if (!r || (r.skill !== 'smithing' && r.skill !== 'crafting')) return null; const k = Object.keys(r.out || {}); return k.length === 1 && Q.customBase(k[0]) ? k[0] : null; };
Q.forgeGrip = rid => { const w = S() && S().forgeGrip && S().forgeGrip[rid]; return WOODS.includes(w) && recipeBase(D.RECIPES[rid]) ? w : null; };
const plankCost = w => w ? { ['plank_' + w]: D.CUSTOM_WEAPON.planks } : {};
const cm0 = Q.canMake;
Q.canMake = r => cm0(r) && (() => { const w = r && Q.forgeGrip(r.id); return !w || Q.have('plank_' + w) >= D.CUSTOM_WEAPON.planks; })();
const ro0 = Q.recipeOut;
Q.recipeOut = r => { const out = ro0 ? ro0(r) : r.out, w = Q.forgeGrip(r.id), base = recipeBase(r); if (!w || !base) return out;
  if (Q.have('plank_' + w) < D.CUSTOM_WEAPON.planks) return out; /* canMake stops the work first; never charged for a grip not fitted */
  Q.take('plank_' + w, D.CUSTOM_WEAPON.planks); const id = Q.buildId(base, w, false); Q.ensureBuild(id); return { [id]: out[base] || 1 }; };
UI.DO.forgegrip = (rid, w) => { const r = D.RECIPES[rid]; if (!recipeBase(r)) return; const f = S().forgeGrip || (S().forgeGrip = {});
  if (WOODS.includes(w)) f[rid] = w; else delete f[rid]; Q.sfx && Q.sfx('tab'); Q.save && Q.save(); UI.render && UI.render(false); };

/* ---------- the copies you hold, refits and the finish ---------- */
const family = base => [base, ...WOODS.map(w => Q.buildId(base, w, false)), Q.buildId(base, null, true), ...WOODS.map(w => Q.buildId(base, w, true))];
/* one row a held id and place: { id, place: 'worn'|'pack'|'bank', n } */
Q.weaponCopies = base => { const out = [], st = S();
  for (const id of family(base)) { if (st.equip.weapon === id) out.push({ id, place: 'worn', n: 1 }); if (st.inv[id]) out.push({ id, place: 'pack', n: st.inv[id] }); if (st.bank[id]) out.push({ id, place: 'bank', n: st.bank[id] }); }
  return out; };
const anvilOwned = () => (S().smithGear || {}).anvil || 0;
Q.mwAnvil = id => D.CUSTOM_WEAPON.anvil[Math.max(0, Math.min(6, D.ITEMS[Q.baseOf(id)].tier | 0))];
Q.mwCost = id => { const base = D.ITEMS[Q.baseOf(id)]; return { coins: D.CUSTOM_WEAPON.mwPrice * (base.buy || base.val * 3), ['bar_' + D.TIERS[base.tier].id]: D.CUSTOM_WEAPON.mwBars }; };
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
  const b = Q.buildOf(id); if (!b) return { ok: false }; if (b.mw) return { ok: false, reason: 'It already has a masterwork finish.' };
  const need = Q.mwAnvil(id); if (anvilOwned() < need) return { ok: false, reason: `Needs the ${Q.smithGearName ? Q.smithGearName('anvil', need).toLowerCase() : 'anvil'}.` };
  const cost = Q.mwCost(id), miss = short(cost); if (miss) return { ok: false, reason: miss[0] === 'coins' ? 'Needs coins.' : `You need ${miss[1]} ${D.ITEMS[miss[0]].name.toLowerCase()}.` };
  const to = Q.buildId(b.base, b.grip, true); Q.ensureBuild(to);
  const before = JSON.parse(JSON.stringify(S())); pay(cost); if (!swap(id, to, place)) { Q.S = before; return { ok: false, reason: 'That copy has moved.' }; }
  if (!commit(before, 'The finish could not be saved, so nothing changed.')) return { ok: false };
  return { ok: true, id: to }; };

/* ---------- the panel on a weapon's recipe ---------- */
const pick = UI.cwPick = UI.cwPick || {}; /* recipe id -> "place|id" of the copy picked, in memory only */
const big = id => Q.pixelArt && Q.pixelArt.itemBigUrl ? Q.pixelArt.itemBigUrl(id) : '';
const pic = (id, cls = '') => { const u = big(id) || (Q.pixelArt && Q.pixelArt.itemUrl(id)); return u ? `<img class="px cw-pic ${cls}" src="${u}" width="64" height="64" alt="" data-tip="item:${esc(id)}">` : ''; };
const PLACE = { worn: 'Worn', pack: 'Backpack', bank: 'Bank' };
const effects = id => { const b = Q.buildOf(id) || {}; return [b.grip ? Q.gripLine(b.grip) : 'No heal', b.mw ? '+5% combat XP in ordinary fights' : 'No XP bonus']; };
/* the layered picture: blade, grip and finish as the parts, then the whole */
const layers = id => { const b = Q.buildOf(id), A = Q.pixelArt; if (!b || !A || !A.customLayerUrl) return pic(id);
  const part = (k, label) => `<span class="cw-layer"><img class="px" src="${A.customLayerUrl(id, k)}" width="64" height="64" alt=""><small>${label}</small></span>`;
  return `<div class="cw-layers" aria-hidden="true">${part('blade', 'Blade')}<span class="cw-plus">+</span>${part('grip', b.grip ? WOOD_NAME[b.grip] : 'Plain')}<span class="cw-plus">+</span>${part('finish', b.mw ? 'Masterwork' : 'No finish')}<span class="cw-plus">=</span><span class="cw-layer whole">${pic(id)}<small>Result</small></span></div>`; };
const diff = (from, to) => { const a = effects(from), b = effects(to); return `<ul class="cw-diff">${a.map((t, i) => t === b[i] ? `<li>${esc(t)}</li>` : `<li><s>${esc(t)}</s> → <b>${esc(b[i])}</b></li>`).join('')}</ul>`; };
const gripOptions = (base, cur) => [{ value: 'plain', label: 'Plain', note: 'No heal' }, ...WOODS.map(w => ({ value: w, label: WOOD_NAME[w], note: `${Q.gripLine(w)} · ${Q.have('plank_' + w)} / ${D.CUSTOM_WEAPON.planks} planks`, icon: Q.pixelArt ? `<img class="px" src="${Q.pixelArt.itemUrl('plank_' + w)}" width="16" height="16" alt="">` : '' }))];
UI.customWeaponPanel = (sk, rid) => { const r = D.RECIPES[rid], base = recipeBase(r); if (!base) return '';
  const w = Q.forgeGrip(rid), part = partOf(D.ITEMS[base]), cap = part.charAt(0).toUpperCase() + part.slice(1);
  const forge = `<div class="cw-forge"><div class="cw-head"><h3>Forge your own</h3>${UI.dropdown({ id: 'grip-' + rid, label: cap, value: w || 'plain', options: gripOptions(base), act: { do: 'forgegrip', a: rid } })}</div>
    ${w ? `<p class="cw-line">Each one made also takes ${UI.needTiles(plankCost(w))}</p>` : ''}</div>`;
  const copies = Q.weaponCopies(base); if (!copies.length) return forge + `<p class="cw-none">Make or buy one to refit it or give it a masterwork finish.</p>`;
  let sel = copies.find(c => c.place + '|' + c.id === pick[rid]) || copies[0]; pick[rid] = sel.place + '|' + sel.id;
  const b = Q.buildOf(sel.id), rows = copies.map(c => `<button class="cw-copy ${c === sel ? 'selected' : ''}" data-do="cwpick" data-a="${esc(rid)}" data-pick="${esc(c.place + '|' + c.id)}" aria-pressed="${c === sel}">${pic(c.id)}<span><b>${esc(D.ITEMS[c.id].name)}</b><small>${PLACE[c.place]}${c.n > 1 ? ' · ' + c.n : ''}</small></span></button>`).join('');
  const tgt = (UI.cwRefitTo || {})[rid], to = tgt !== undefined && (tgt === 'plain' || WOODS.includes(tgt)) && (tgt === 'plain' ? null : tgt) !== b.grip ? (tgt === 'plain' ? null : tgt) : null, toSet = tgt !== undefined && (tgt === 'plain' ? null : tgt) !== b.grip;
  const refitTo = toSet ? Q.buildId(b.base, to, b.mw) : null; if (refitTo && refitTo !== b.base) Q.ensureBuild(refitTo);
  const rc = toSet ? plankCost(to) : null, rShort = rc && short(rc);
  const refit = `<div class="cw-act"><div class="cw-head"><h3>Refit</h3>${UI.dropdown({ id: 'refit-' + rid, label: 'New ' + part, value: toSet ? (to || 'plain') : (b.grip || 'plain'), options: gripOptions(base), act: { do: 'cwrefitto', a: rid } })}</div>
    ${toSet ? `${layers(refitTo)}${diff(sel.id, refitTo)}<div class="cw-buy">${Object.keys(rc).length ? UI.needTiles(rc) : '<span class="cw-free">Free</span>'}<button class="btn ${rShort ? '' : 'primary'}" data-do="cwrefit" data-a="${esc(rid)}" ${rShort ? 'aria-disabled="true"' : ''}>Refit ${part}</button></div>` : `<p class="cw-line">Pick a new ${part} to see the refit.</p>`}</div>`;
  let finish;
  if (b.mw) finish = `<div class="cw-act"><h3>Masterwork</h3><p class="cw-line">Finished: +5% combat XP in ordinary fights.</p></div>`;
  else { const mt = Q.buildId(b.base, b.grip, true); Q.ensureBuild(mt); const need = Q.mwAnvil(sel.id), anvil = anvilOwned() >= need, cost = Q.mwCost(sel.id), miss = short(cost);
    const why = !anvil ? `Needs ${Q.smithGearName ? Q.smithGearName('anvil', need) : 'an anvil'}` : '';
    finish = `<div class="cw-act"><h3>Masterwork</h3>${layers(mt)}${diff(sel.id, mt)}<div class="cw-buy">${UI.needTiles({ [Object.keys(cost)[1]]: cost[Object.keys(cost)[1]] })}<button class="btn ${!anvil || miss ? '' : 'primary'}" data-do="cwfinish" data-a="${esc(rid)}" ${!anvil || miss ? 'aria-disabled="true"' : ''}${why ? ` data-tip="text:${esc(why)}"` : ''}>${why ? esc(why) : `Finish for ${UI.money(cost.coins)}`}</button></div></div>`; }
  return forge + `<div class="cw-copies"><h3>Your copies</h3><div class="cw-list">${rows}</div></div>` + refit + finish; };
UI.DO.cwpick = (rid, _, el) => { const v = el && el.dataset ? el.dataset.pick : null; if (v) pick[rid] = v; (UI.cwRefitTo || (UI.cwRefitTo = {}))[rid] = undefined; UI.render && UI.render(false); };
UI.DO.cwrefitto = (rid, w) => { (UI.cwRefitTo || (UI.cwRefitTo = {}))[rid] = w; Q.sfx && Q.sfx('tab'); UI.render && UI.render(false); };
const selected = rid => { const v = pick[rid]; if (!v) return null; const i = v.indexOf('|'); return { place: v.slice(0, i), id: v.slice(i + 1) }; };
UI.DO.cwrefit = rid => { const s = selected(rid), t = (UI.cwRefitTo || {})[rid]; if (!s || t === undefined) return;
  const res = Q.refitWeapon(s.id, s.place, t === 'plain' ? null : t); if (!res.ok) { if (res.reason) Q.toast && Q.toast(res.reason, true); return; }
  pick[rid] = s.place + '|' + res.id; UI.cwRefitTo[rid] = undefined; Q.sfx && Q.sfx('wood'); Q.toast && Q.toast(`${D.ITEMS[res.id].name}: refitted.`); UI.render && UI.render(false); };
UI.DO.cwfinish = rid => { const s = selected(rid); if (!s) return; const res = Q.finishWeapon(s.id, s.place); if (!res.ok) { if (res.reason) Q.toast && Q.toast(res.reason, true); return; }
  pick[rid] = s.place + '|' + res.id; Q.sfx && Q.sfx('anvil'); Q.toast && Q.toast(`${D.ITEMS[res.id].name}: finished.`); UI.render && UI.render(false); };
if (UI.activityPreparation) { const ap0 = UI.activityPreparation;
  UI.activityPreparation = (sk, kind, choice) => { const h = ap0(sk, kind, choice); if (kind !== 'recipe' || choice.locked || !recipeBase(D.RECIPES[choice.id])) return h;
    return `<div class="custom-weapon" data-recipe="${esc(choice.id)}">${UI.customWeaponPanel(sk, choice.id)}</div>` + h; }; }
/* the Make button names what it will make: "Make Iron sword (oak handle)" */
if (UI.taskPanel) { const tp0 = UI.taskPanel;
  UI.taskPanel = (key, title, kind, choices, verb) => { const h = tp0(key, title, kind, choices, verb); if (kind !== 'recipe') return h;
    return h.replace(/(<button[^>]*data-do="act" data-a="recipe" data-b="([^"]+)"[^>]*>)([^<]*)</, (all, open, rid, text) => { const w = Q.forgeGrip(rid), base = w && recipeBase(D.RECIPES[rid]); if (!base) return all;
      const id = Q.buildId(base, w, false); Q.ensureBuild(id); const name = D.ITEMS[base].name; return text.includes(name) ? open + text.replace(name, esc(D.ITEMS[id].name)) + '<' : all; }); }; }
/* the shop's weapon points at its own recipe, where it can be forged your way or refitted */
Q.customRecipeOf = id => { const base = Q.baseOf(id); if (!Q.customBase(base)) return null; return Object.values(D.RECIPES).find(r => recipeBase(r) === base) || null; };
const shopV0 = UI.V && UI.V.shop;
if (shopV0) UI.V.shop = (...a) => { const h = shopV0(...a), id = UI.shopTab === 'buy' && UI.shopSelected && UI.shopSelected.buy, r = id && Q.customRecipeOf(id);
  if (!r || !Q.skillUnlocked || !Q.skillUnlocked(r.skill)) return h; const sk = D.SK[r.skill], part = Q.gripPart(id);
  const line = `<p class="cw-shop">Make your own at ${esc(sk.name)}, with a ${part} of the wood you choose. <button type="button" class="route-chip route-icon skill-route" data-do="cwforge" data-a="${r.id}" aria-label="Open ${esc(D.ITEMS[id].name)} at ${esc(sk.name)}">${UI.activityIcon(sk.page)}<span class="route-label">${esc(sk.name)}</span></button></p>`;
  return h.includes('</div><div class="shop-detail-actions">') ? h.replace('</div><div class="shop-detail-actions">', line + '</div><div class="shop-detail-actions">') : h; };
UI.DO.cwforge = rid => { const r = D.RECIPES[rid]; if (!r) return; const page = D.SK[r.skill].page; UI.returnTo = { page: UI.view, label: 'Shop' }; UI.focusTask(page, rid); };
})();
