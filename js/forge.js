/* Idlewick: the forge (owner, 18 Dec 2026: "I want the 'forge your own weapon' to feel separate from each weapon but
   still be part of smithing ... its own section in the first left-hand menu along with 'smelting' ... larger, you see an
   empty anvil and you choose which you're going to make 'sword, dagger, pickaxe, axe etc', it shows an outlined shape or
   shadow and then you choose which metal for the blade/head and which wood for the handle and as you select, it shows
   beneath what numbers this will do. Then once you confirm, it slowly builds"; polled: a Forge category in Smithing's
   first column with a big anvil, the plain recipes kept for batches, about 6 seconds in three stages).
   Smithing's first column gains "Make your own": Forge your own. The page then reads left to right: the kinds (sword,
   dagger, warhammer, throwing knives, axe, pickaxe), and the bench: the hero at the anvil in Smithing's own workplace (the
   work rig, js/work_rig.js, driven by the strike clock through DQ.forgeWork), the piece large above the choices, the
   choices themselves (the blade or head's metal, the handle's wood, the masterwork finish or the oil), and under them
   what the piece will do, what it takes and one button. Nothing is chosen for a new weapon until you pick: the anvil holds
   the kind's shadow. A weapon you already hold can be picked instead of New: its metal stays and only the grip and
   finish change (js/custom_weapons.js refits and finishes). An axe or pickaxe is always your own tool: its head, handle and
   oil (js/modular_tools.js).
   The game changes first: the forge spends, makes and saves at once, then the build plays: the blank glows on the anvil,
   the blade or head is beaten out, the handle and finish go on, three strikes a stage with their sound (D.FORGE). A click
   on the bench hurries it; calm and reduced motion show the finished piece at once. Nothing here runs in a forecast or
   a simulation. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, esc = Q.esc; if (!UI || !UI.V || !UI.V.recipes) return;
const A = () => Q.pixelArt || {};
D.FORGE = { buildMs: 6000, stages: 3 };
const fresh = kind => ({ open: false, kind, metal: null, wood: null, mw: false, oil: false, from: null, to: null, build: null, part: 'metal' });
UI.forge = UI.forge || fresh('sword'); UI.workbench = UI.workbench || fresh('bow');
const SMITH_KINDS = [
  { id: 'sword', name: 'Sword', test: id => !/dagger|hammer|knives/.test(id) },
  { id: 'dagger', name: 'Dagger', test: id => /dagger/.test(id) },
  { id: 'hammer', name: 'Warhammer', test: id => /hammer/.test(id) },
  { id: 'knives', name: 'Throwing knives', test: id => /knives/.test(id) },
  { id: 'axe', name: 'Axe', tool: true },
  { id: 'pick', name: 'Pickaxe', tool: true }];
/* Crafting's workbench (owner, 18 Dec 2026, polled with the forge: "Matching bench in Crafting"): the bows, crossbows,
   staves and wands, the body's make picked on top, the stock or haft's wood below, the same finish */
const CRAFT_KINDS = [
  { id: 'bow', name: 'Bow', test: id => /^(bow_|fine_bow_)/.test(id) },
  { id: 'crossbow', name: 'Crossbow', test: id => /^crossbow_/.test(id) },
  { id: 'staff', name: 'Staff', test: id => /^(staff_|fine_staff_)/.test(id) },
  { id: 'wand', name: 'Wand', test: id => /^wand_/.test(id) }];
/* each station: its skill, its kinds, the words for its top half, its picture, its button and its sound */
const STATIONS = {
  smithing: { sk: 'smithing', state: () => UI.forge, kinds: SMITH_KINDS, label: /\s+(longsword|sword|dagger|warhammer|throwing knives)$/i,
    place: 'The anvil', count: 'metals', top: 'blade', topTab: 'Blade', topWhat: 'metal', go: 'Forge', going: 'Forging…', sound: 'anvil', icon: 'hammer', navName: 'Forge your own' },
  crafting: { sk: 'crafting', state: () => UI.workbench, kinds: CRAFT_KINDS, label: /\s+(shortbow|fitted bow|crossbow|banded staff|staff|wand)$/i,
    place: 'The workbench', count: 'open', top: 'body', topTab: 'Body', topWhat: 'make', go: 'Make', going: 'Making…', sound: 'wood', icon: 'bow', navName: 'Make your own at the workbench' } };
let ST = STATIONS.smithing, F = UI.forge, KINDS = SMITH_KINDS;
const use = sk => { ST = STATIONS[sk] || STATIONS.smithing; F = ST.state(); KINDS = ST.kinds; return ST; };
const skName = () => D.SK[ST.sk].name;
const kindOf = id => KINDS.find(k => k.id === id) || KINDS[0];
const WOODS = () => Q.HANDLE_WOODS || ['oak', 'willow', 'maple', 'yew', 'magic', 'elder'];
const WN = w => (Q.WOOD_NAME || {})[w] || w;
const caches = {};
const weaponBases = kind => { let cache = caches[ST.sk]; if (!cache) { cache = caches[ST.sk] = {};
    for (const r of D.RLIST[ST.sk] || []) { const o = Object.keys(r.out); if (o.length !== 1 || !Q.customBase || !Q.customBase(o[0])) continue;
      const k = KINDS.find(k => !k.tool && k.test(o[0])); if (k) (cache[k.id] = cache[k.id] || []).push({ id: o[0], r }); }
    for (const k of Object.keys(cache)) cache[k].sort((a, b) => a.r.lvl - b.r.lvl || a.id.localeCompare(b.id)); }
  return cache[kind] || []; };
const metalLabel = name => name.replace(ST.label, '');
/* your own weapons of a kind, the infused ones too, whatever is on them; and the next metal after a weapon's, if any */
const mine = kind => { const own = weaponBases(kind).map(b => b.id), all = own.slice(); for (const id of own) { let to = Q.infuseTo && Q.infuseTo(id); while (to && !all.includes(to)) { all.push(to); to = Q.infuseTo(to); } }
  return Q.weaponCopies ? all.flatMap(id => Q.weaponCopies(id)) : []; };
const tierName = id => D.ITEMS[id].name.split(/[ -]/)[0];
/* the metals a kind offers: { key, id (item), r (recipe), label, open, why } */
const metals = kind => { const K = kindOf(kind);
  const rows = K.tool ? D.TOOL_ORDER.map((t, i) => { const id = Q.toolIdAt(kind, t); return { key: String(t), tier: t, id, r: D.RECIPES['smith_' + id], label: D.TOOL_MATERIAL[i] }; })
    : weaponBases(kind).map(b => ({ key: b.id, id: b.id, r: b.r, label: metalLabel(D.ITEMS[b.id].name) }));
  for (const m of rows) { const lvl = m.r ? m.r.lvl : 1;
    /* a head is its metal alone: the logs a whole tool takes never hide it; your own head is always known */
    const metalGap = K.tool && Object.keys(Q.headMetal(m.id)).find(i => Q.itemDiscovered && !Q.itemDiscovered(i));
    const disc = K.tool ? (m.tier <= toolTier(kind) ? null : metalGap ? { reason: `${Q.findVerb ? Q.findVerb(metalGap) : 'Find'} ${D.ITEMS[metalGap].name} first` } : null) : m.r && Q.recipeDiscovery && Q.recipeDiscovery(m.r);
    m.known = !disc; m.open = !!m.r && !disc && Q.skillUnlocked(ST.sk) && Q.lvl(ST.sk) >= lvl; m.why = disc ? disc.reason : !Q.skillUnlocked(ST.sk) ? `Learn ${skName()} first` : `${skName()} ${lvl}`; if (!m.known) m.label = '???'; }
  return rows; };
const toolTier = kind => Q.toolTier(D.MODULAR_TOOL.families[kind]) || 0;
const calm = () => (Q.workRig && Q.workRig.calm && Q.workRig.calm()) || document.documentElement.classList.contains('calm') || (matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const short = cost => Object.entries(cost).find(([k, n]) => (k === 'coins' ? S().coins : Q.have(k)) < n);
const tiles = cost => { const c = { ...cost }; delete c.coins; return Object.keys(c).length && UI.needTiles ? UI.needTiles(c) : ''; };

/* ---------- the choice in hand ---------- */
const copySel = () => { if (!F.from) return null; const i = F.from.indexOf('|'); return { place: F.from.slice(0, i), id: F.from.slice(i + 1) }; };
const kitNow = kind => Q.toolKit(kind);
/* resets the choices to the kind's starting point: nothing for a new weapon, your own tool as it is */
const resetFor = kind => { F.kind = kind; F.from = null; F.to = null; F.build = null; F.part = 'metal';
  if (kindOf(kind).tool) { const k = kitNow(kind), t = toolTier(kind); F.metal = t ? String(t) : null; F.wood = k.handle; F.oil = k.oiled; F.mw = 0; }
  else { F.metal = null; F.wood = null; F.mw = 0; F.oil = false; } };
/* the plan: what will be made, what it costs, why not (weapons new or reworked, tools through modular_tools.js) */
const plan = () => { const K = kindOf(F.kind);
  if (K.tool) { const t = F.metal ? +F.metal : 0, p = Q.toolPlan(F.kind, { tier: t, wood: F.wood, oil: F.oil }), id = t ? Q.toolIdAt(F.kind, t) : null;
    const miss = !p.reasons.length && short(p.cost); return { tool: true, id, cost: p.cost, head: p.head, why: p.reasons[0] || (miss ? need(miss) : ''), ready: !p.reasons.length && !miss, changed: !!(p.head || p.handle || p.oil) }; }
  const c = copySel();
  if (c) { const b = Q.buildOf(c.id); if (!b) return { why: 'That copy has moved.' };
    /* a new handle, the next finish and the next metal can all be picked at once; nothing already on it is lost */
    const turn = F.to && F.to === Q.infuseTo(c.id) ? F.to : null, base = turn || b.base;
    const has = b.mw | 0, lvl = Math.max(has, F.mw | 0), to = Q.buildId(base, F.wood, lvl); if (to !== base) Q.ensureBuild(to);
    const cost = {}; const add = x => { for (const [k, n] of Object.entries(x || {})) cost[k] = (cost[k] || 0) + n; };
    if ((F.wood || null) !== (b.grip || null)) add(F.wood ? { ['plank_' + F.wood]: D.CUSTOM_WEAPON.planks } : {});
    const fin = lvl > has; if (fin) add(Q.mwCost(c.id, has + 1)); if (turn) add(Q.infuseCost(c.id));
    const anvil = (S().smithGear || {}).anvil || 0, needA = Q.mwAnvil(c.id);
    const why = to === c.id ? '' : turn && Q.infuseWhy(c.id, c.place) ? Q.infuseWhy(c.id, c.place) : fin && anvil < needA ? `Needs the ${Q.smithGearName ? Q.smithGearName('anvil', needA).toLowerCase() : 'anvil'}.` : short(cost) ? need(short(cost)) : '';
    return { rework: true, from: c, id: to, cost, why, ready: to !== c.id && !why, base: b.base, turn, fin, idle: to === c.id }; }
  const pickWhy = `Pick a ${ST.topWhat} for the ${ST.top === 'body' ? kindOf(F.kind).name.toLowerCase() : 'blade'}.`;
  if (!F.metal) return { why: pickWhy };
  const m = metals(F.kind).find(x => x.key === F.metal); if (!m) return { why: pickWhy };
  const id = F.wood || F.mw ? Q.buildId(m.id, F.wood, F.mw) : m.id; if (id !== m.id) Q.ensureBuild(id);
  const cost = Q.forgeCost(m.id, F.wood, F.mw), anvil = (S().smithGear || {}).anvil || 0, needA = Q.mwAnvil(m.id);
  const why = !m.open ? `${/ first$/.test(m.why) ? '' : 'Needs '}${m.why}.` : F.mw && anvil < needA ? `Needs the ${Q.smithGearName ? Q.smithGearName('anvil', needA).toLowerCase() : 'anvil'}.` : short(cost) ? need(short(cost)) : '';
  return { id, base: m.id, cost, why, ready: !why, r: m.r }; };
const need = m => m[0] === 'coins' ? 'Needs coins.' : `You need ${m[1]} ${D.ITEMS[m[0]].name.toLowerCase()}.`;

/* ---------- pictures ---------- */
const big = (id, layer) => { const a = A(); if (!id) return '';
  if (layer && a.customLayerUrl && Q.buildOf(id) && (Q.buildOf(id).grip || Q.buildOf(id).mw)) return a.customLayerUrl(id, layer);
  if (layer === 'blade' && a.customLayerUrl) return a.customLayerUrl(Q.buildId(Q.baseOf(id), 'oak', false), 'blade');
  return a.itemBigUrl ? a.itemBigUrl(id) || a.itemUrl(id) : ''; };
const toolBig = (id, wood, oil, layer) => A().toolKitUrl ? A().toolKitUrl(id, wood, oil, layer, true) : big(id);
/* a weapon being turned into another metal takes its element along, so the picture shows it already on */
const lit = (id, from) => { const a = A(), els = Q.elementsOn(from), k = els.length && a.withElements ? a.withElements(id, els) : id; return a.ITEM_BIG && a.ITEM_BIG[k] ? k : id; };
/* the piece in its parts: the shadow, the head or blade, the handle, the finish, the whole */
const pieceLayers = p => { const K = kindOf(F.kind);
  const shadowId = p.id || (K.tool ? Q.toolIdAt(F.kind, D.TOOL_ORDER[0]) : (weaponBases(F.kind)[0] || {}).id);
  if (K.tool) { const id = p.id; return { shadow: big(shadowId), head: id && toolBig(id, F.wood, F.oil, 'head'), grip: id && toolBig(id, F.wood, F.oil, 'grip'), whole: id && toolBig(id, F.wood, F.oil, 'whole') }; }
  const id = p.id, b = id && Q.buildOf(id);
  return { shadow: big(shadowId), head: id && (b && (b.grip || b.mw) ? big(id, 'blade') : big(Q.buildId(id, 'oak', false), 'blade')), grip: id && (b && (b.grip || b.mw) ? big(id, 'grip') : big(Q.buildId(id, 'oak', false), 'grip')), whole: id && big(p.turn ? lit(id, p.from.id) : id) }; };
const img = (src, cls, size = 128) => src ? `<img class="px ${cls}" src="${src}" width="${size}" height="${size}" alt="" draggable="false">` : '';

/* ---------- the numbers along the bottom: what the piece will do ---------- */
const NAMES = () => UI.statNames || { atk: 'Accuracy', str: 'Attack', def: 'Defence', mag: 'Spell power' };
const worn = () => { const w = S().equip && S().equip.weapon; return w && D.ITEMS[w] ? D.ITEMS[w] : null; };
const li = (k, v, em) => `<li><span>${esc(k)}</span><b>${esc(v)}</b>${em || ''}</li>`;
const numbersWeapon = p => { const id = p.id || p.base; if (!id) return '';
  const it = D.ITEMS[id], w = worn(), rows = [];
  for (const [k, v] of Object.entries(it.b || {})) { if (!v) continue; const d = w ? v - ((w.b || {})[k] || 0) : null;
    rows.push(li(NAMES()[k] || k, `${v > 0 ? '+' : ''}${v}`, d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d} vs worn</em>` : '')); }
  const req = Object.entries(it.req || {})[0]; if (req) rows.push(li('Wield at', `${(D.SK[req[0]] || D.SK.melee).name} ${req[1]}`));
  const b = Q.buildOf(id) || {}, g = b.grip && D.GRIPS[b.grip];
  rows.push(li(b.grip ? `${WN(b.grip)} ${Q.gripPart(id)}` : 'Plain ' + Q.gripPart(id), g ? `Heals ${g.heal} HP every ${g.every} wins` : 'No heal'));
  if (b.mw) rows.push(li(Q.mwName(b.mw), `+${Math.round(Q.mwXp(b.mw) * 100)}% combat XP`));
  if (p.turn) rows.push(li('Enchanting XP', String(Math.round(Q.infuseRecipe(p.from.id).xp * (Q.xpMult ? Q.xpMult('enchanting') : 1)))));
  if (p.r) rows.push(li(`${skName()} XP`, String(Math.round(p.r.xp * (Q.xpMult ? Q.xpMult(ST.sk) : 1)))));
  /* Pass 2 (desktop polish): one line keeps the best comparison and the wield level in view; the rest sits behind
     Compare all stats, which only shows or hides (it spends and changes nothing) */
  const st = Object.entries(it.b || {}).filter(([, v]) => v).map(([k, v]) => ({ k, v, d: w ? v - ((w.b || {})[k] || 0) : null }));
  const best = w ? st.filter(x => x.d).sort((a, b) => b.d - a.d)[0] : st.sort((a, b) => b.v - a.v)[0];
  const sum = [best ? (w ? `${best.d > 0 ? '+' : ''}${best.d} ${NAMES()[best.k] || best.k} vs worn` : `${NAMES()[best.k] || best.k} +${best.v}`) : w ? 'Same stats as worn' : '',
    req ? `Wield at ${(D.SK[req[0]] || D.SK.melee).name} ${req[1]}` : ''].filter(Boolean).join(', ');
  const open = !!UI.tab.forgeCompare;
  const btn = `<button type="button" class="btn sm forge-cmp" data-do="forgecompare" aria-expanded="${open}">Compare all stats<span class="td-caret" aria-hidden="true">${open ? '▴' : '▾'}</span></button>`;
  return `<div class="forge-sum"><p class="forge-best${best && w && best.d < 0 ? ' down' : ''}">${esc(sum)}</p>${btn}</div>${open ? `<ul class="forge-numbers">${rows.join('')}</ul>` : ''}`; };
const toolWords = fam => fam === 'axe' ? { verb: 'Chop', thing: 'log', one: 'chop', many: 'chops' } : { verb: 'Mine', thing: 'ore', one: 'swing', many: 'swings' };
const everyLine = (fam, e) => { const W = toolWords(fam); return e ? `1 extra ${W.thing} every ${e} ${e === 1 ? W.one : W.many}` : `No extra ${W.thing}`; };
const numbersTool = p => { const fam = F.kind, t = F.metal ? +F.metal : 0; if (!t) return '';
  const spot = Q.toolSpot(fam), cur = toolTier(fam), W = toolWords(fam);
  const s1 = Q.toolSecs(fam, t), s0 = cur ? Q.toolSecs(fam, cur) : null, e = Q.handleEvery(F.wood, F.oil), k = kitNow(fam), e0 = Q.handleEvery(k.handle, k.oiled);
  const rows = [li(`${W.verb} ${spot ? spot.name.toLowerCase() : ''}`.trim(), `${s1.toFixed(1)} s each`, s0 != null && Math.abs(s0 - s1) > .04 ? `<em class="${s1 < s0 ? 'up' : 'down'}">was ${s0.toFixed(1)} s</em>` : ''),
    li(F.wood ? `${WN(F.wood)} handle${F.oil ? ', oiled' : ''}` : 'Basic handle', everyLine(fam, e), cur && e !== e0 ? `<em class="${!e0 || (e && e < e0) ? 'up' : 'down'}">was ${e0 ? `every ${e0}` : 'none'}</em>` : '')];
  if (cur && e && e === e0) rows.push(li('Next', Q.extraLine(fam)));
  if (p.head) rows.push(li('Smithing XP', String(Math.round(D.RECIPES['smith_' + p.head].xp * (Q.xpMult ? Q.xpMult('smithing') : 1)))));
  return `<ul class="forge-numbers">${rows.join('')}</ul>`; };

/* ---------- can you make it: enough held, or the level that gets the ore or bar ---------- */
const nodeOf = id => { for (const kind of ['mine', 'wood', 'fish']) { const n = (D.NODES[kind] || []).find(n => n.item === id && !n.depth); if (n) return n; } return null; };
const recipeOf = id => Object.values(D.RECIPES).filter(r => r.out && r.out[id]).sort((a, b) => a.lvl - b.lvl)[0] || null;
const lvlGap = (sk, lvl) => !Q.skillUnlocked(sk) || Q.lvl(sk) < lvl;
/* one plain line about a cost: "You have enough", "Need 3 more iron bars", "Needs Smithing 15 to smelt iron bars",
   "Needs Mining 30 for silver ore" */
const status = (cost, lvlNeed) => { if (lvlNeed) return { ok: false, text: Q.skillUnlocked(ST.sk) ? `Needs ${skName()} ${lvlNeed}` : `Learn ${skName()} first` };
  const miss = Object.entries(cost || {}).filter(([k, n]) => k !== 'coins' && Q.have(k) < n);
  if ((cost || {}).coins > S().coins) return { ok: false, text: 'Needs coins' };
  if (!miss.length) return { ok: true, text: 'You have enough' };
  const [i, n] = miss[0], nm = D.ITEMS[i].name.toLowerCase(), more = n - Q.have(i);
  const nd = nodeOf(i); if (nd && lvlGap(nd.skill, nd.lvl)) return { ok: false, text: `Needs ${D.SK[nd.skill].name} ${nd.lvl} for ${nm}` };
  const r = !nd && recipeOf(i); if (r && lvlGap(r.skill, r.lvl)) return { ok: false, text: `Needs ${D.SK[r.skill].name} ${r.lvl} to make ${nm}` };
  if (r) { for (const [j, m] of Object.entries(r.in)) { const n2 = nodeOf(j); if (Q.have(j) < m && n2 && lvlGap(n2.skill, n2.lvl)) return { ok: false, text: `Needs ${D.SK[n2.skill].name} ${n2.lvl} for ${D.ITEMS[j].name.toLowerCase()}` }; } }
  return { ok: false, text: `Need ${more} more ${nm}` }; };

/* ---------- the stage: the anvil large, the piece on it, its two halves to click ---------- */
/* the bench at the scale the page shows it (--fk, css/hearthside.css), and the workshop behind it */
const fk = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--fk'), 10) || 5;
const stationUrl = () => { const a = A(), at = (key, make) => a.fineUrl ? a.fineUrl(key, a.fineK ? a.fineK(fk()) : fk(), make) : a.url(key, make); if (ST.sk === 'crafting') return a.url && a.workbenchBig ? at('craftbench', () => a.workbenchBig()) : '';
  const i = (S().smithGear || {}).anvil || 0; return a.url && a.forgeAnvilBig ? at('forgeanvil:' + i, () => a.forgeAnvilBig(i)) : ''; };
const roomHtml = () => { const a = A(), kind = ST.sk === 'crafting' ? 'bench' : 'forge'; return a.workshopUrl && a.HANDMADE && a.HANDMADE.BENCHES ? [['wall', 1100, 900], ['left', 210, 560], ['right', 210, 560]].map(([p, w, h]) => `<img class="px forge-room fr-${p}" src="${a.workshopUrl(kind, p)}" width="${w}" height="${h}" alt="" draggable="false">`).join('') : ''; };
const shadowLayers = () => { const K = kindOf(F.kind), id = K.tool ? Q.toolIdAt(F.kind, toolTier(F.kind) || D.TOOL_ORDER[0]) : (weaponBases(F.kind)[0] || {}).id;
  if (!id) return {}; if (K.tool) return { top: toolBig(id, null, false, 'head'), bot: toolBig(id, null, false, 'grip') };
  const oak = Q.buildId(id, 'oak', false); Q.ensureBuild(oak); return { top: big(oak, 'blade'), bot: big(oak, 'grip') }; };
const stageHtml = p => { const K = kindOf(F.kind), L = pieceLayers(p), sh = shadowLayers(), b = F.build;
  const stage = b ? 'building' : p.id ? 'whole' : 'shadow', top = K.tool ? 'head' : ST.top === 'body' ? K.name.toLowerCase() : 'blade', part = K.tool ? 'handle' : (p.id || p.base || (weaponBases(F.kind)[0] || {}).id ? Q.gripPart(p.id || p.base || weaponBases(F.kind)[0].id) : 'handle');
  const botPart = K.tool ? 'wood' : 'finish', hit = (which, label) => `<button type="button" class="forge-hit forge-hit-${which} ${F.part === (which === 'top' ? 'metal' : botPart) || (which === 'bot' && !K.tool && F.part === 'wood') ? 'on' : ''}" data-do="forgepart" data-a="${which === 'top' ? 'metal' : botPart}" aria-label="${esc(label)}"><span>${esc(label)}</span></button>`;
  const piece = `<div class="forge-piece" data-stage="${stage}" data-part="${esc(F.part === 'finish' ? 'wood' : F.part || '')}" ${b ? 'data-build="1"' : ''}>
    ${img(sh.top, 'fp-sh fp-sh-top', 64)}${img(sh.bot, 'fp-sh fp-sh-bot', 64)}${img(L.head, 'fp-head', 64)}${img(L.grip, 'fp-grip', 64)}${img(L.whole, 'fp-whole', 64)}
    ${b ? '' : hit('top', ST.top === 'body' ? `Choose what the ${top} is made of` : `Choose the ${top}'s metal`) + hit('bot', K.tool ? `Choose the ${part}'s wood` : `Choose the ${part}'s wood and the finish`)}</div>`;
  const anvil = `<img class="px forge-anvil" src="${stationUrl()}" width="64" height="64" alt="" draggable="false">`;
  const name = p.id ? (Q.buildLine(p.id) || D.ITEMS[p.id].name) : ST.top === 'body' ? `Choose what the ${top} is made of` : `Choose a metal for the ${top}`;
  /* the panel's title names the piece; the caption stays only when it says more (a handle, the finish) */
  const cap = name !== buildName(p) ? `<b class="forge-name">${esc(name)}</b>` : '';
  return `<div class="forge-stage" aria-label="${ST.place}">${roomHtml()}<div class="forge-rig">${piece}${anvil}</div>${cap}</div>`; };

/* ---------- the card beside the anvil: the choices for the part you clicked ---------- */
const optRow = (act, val, on, pic, name, st, opts = {}) => `<button type="button" class="forge-opt ${on ? 'on' : ''} ${opts.locked ? 'locked' : ''}" data-do="${act}" data-a="${esc(String(val))}" aria-pressed="${on}"${opts.locked || opts.done ? ' aria-disabled="true"' : ''}${opts.tip ? ` data-tip="text:${esc(opts.tip)}"` : ''}>
  <span class="forge-opt-pic">${pic || ''}</span><span class="forge-opt-txt"><b>${esc(name)}</b>${st ? `<small class="${st.ok ? 'ok' : st.ok === false ? 'no' : ''}">${esc(st.text)}</small>` : ''}</span></button>`;
const icoBig = id => id ? img(big(id), '', 48) : '';
/* the weapon in hand as it comes */
const plainPic = p => { const base = p.base || p.id ? Q.baseOf(p.base || p.id) : (weaponBases(F.kind)[0] || {}).id; return base && A().plainWeaponUrl ? img(A().plainWeaponUrl(base), '', 48) : ''; };
const pickerHtml = p => { const K = kindOf(F.kind), part = K.tool ? F.part || 'metal' : F.part === 'wood' || F.part === 'finish' ? 'finish' : 'metal', cur = K.tool ? toolTier(F.kind) : 0, fromB = !K.tool && copySel() && Q.buildOf(copySel().id);
  const gp = K.tool ? 'handle' : (p.id || p.base || (weaponBases(F.kind)[0] || {}).id ? Q.gripPart(p.id || p.base || weaponBases(F.kind)[0].id) : 'handle');
  const tabs = [['metal', K.tool ? 'Head' : ST.topTab], ['wood', gp.charAt(0).toUpperCase() + gp.slice(1)], K.tool ? ['oil', 'Oil'] : null].filter(Boolean);
  /* decision 30 (owner, 21 Dec 2026: "One Finish tab, two rows"): a weapon's handle and masterwork are one Finish step */
  if (!K.tool) tabs.splice(1, 2, ['finish', 'Finish']);
  const head = `<div class="forge-tabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" class="forge-tab ${part === k ? 'on' : ''}" aria-selected="${part === k}" data-do="forgepart" data-a="${k}">${esc(n)}</button>`).join('')}</div>`;
  let rows = '';
  if (part === 'metal') {
    if (!K.tool) { const copies = mine(F.kind), c = copySel();
      for (const x of copies) rows += optRow('forgefrom', x.place + '|' + x.id, F.from === x.place + '|' + x.id, icoBig(x.id), D.ITEMS[x.id].name, { text: [{ worn: 'Worn', pack: 'In the backpack', bank: 'In the bank' }[x.place], Q.buildLine(x.id)].filter(Boolean).join('. ') });
      /* the metals past astral: the picked weapon is turned into the next one and keeps what is on it (js/custom_weapons.js) */
      let next = c && fromB && Q.infuseTo(c.id), turns = ''; for (let i = 0, was = c && c.id; next; i++, was = next, next = Q.infuseTo(next)) { const r = Q.infuseRecipe(was), dark = Object.keys(Q.infuseCost(was)).find(k => Q.itemDiscovered && !Q.itemDiscovered(k)), lvl = r.lvl, short = !Q.skillUnlocked('enchanting') || !Q.recipeLvlOk(r);
        const st = i ? { ok: null, text: `After ${tierName(was).toLowerCase()}, Enchanting ${lvl}` } : dark ? { ok: false, text: `${Q.findVerb ? Q.findVerb(dark) : 'Find'} ${Q.lowItem(D.ITEMS[dark].name)} first` } : short ? { ok: false, text: `Needs Enchanting ${lvl}` } : status(Q.infuseCost(was));
        turns += optRow('forgeinfuse', next, F.to === next, dark ? '' : icoBig(next), dark ? '???' : tierName(next), st, { locked: !!(i || dark || short) }); }
      if (copies.length) rows = `<p class="forge-sub">Yours</p>${rows}${turns ? `<p class="forge-sub">Turn it into</p>${turns}` : ''}<p class="forge-sub">${c ? 'Or start a new one' : 'New'}</p>`; }
    /* usable choices first, then the ones a level away, then the undiscovered */
    const rank = m => (K.tool && m.tier === cur) || m.open ? 0 : m.known ? 1 : 2;
    for (const m of metals(F.kind).map((m, i) => [m, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map(x => x[0])) { const lower = K.tool && cur && m.tier < cur, own = K.tool && m.tier === cur;
      if (lower) continue;
      if (!m.known) { rows += optRow('forgemetal', m.key, false, '', '???', { ok: false, text: m.why }, { locked: true }); continue; }
      const cost = K.tool ? (own ? {} : Q.toolPlan(F.kind, { tier: m.tier, wood: F.wood, oil: false }).cost) : Q.forgeCost(m.id, null, false);
      const st = own ? { ok: true, text: 'Your head now' } : status(K.tool ? Q.headMetal(m.id) : cost, m.open ? 0 : (m.r ? m.r.lvl : 0));
      rows += optRow('forgemetal', m.key, F.metal === m.key && !fromB, icoBig(m.id), m.label, st, { locked: !m.open && !own }); } }
  /* a tool's handle is a list; a weapon's is a tile a wood, so the handle and Masterwork fit one panel (owner, 26 Dec 2026) */
  if (K.tool && part === 'wood') { const k = kitNow(F.kind), curW = k.handle;
    rows += optRow('forgewood', 'basic', !F.wood, '', 'Basic', { ok: true, text: curW ? 'Free' : 'The one it has' });
    for (const w of WOODS()) { const pl = 'plank_' + w; rows += optRow('forgewood', w, F.wood === w, icoBig(pl), WN(w), curW === w ? { ok: true, text: 'The one it has' } : status({ [pl]: D.MODULAR_TOOL.planks })); } }
  if (!K.tool && part === 'finish') { const has = fromB ? fromB.grip : null, heals = w => { const g = D.GRIPS[w]; return `${g.heal} HP every ${g.every} ordinary wins`; }, tile = (w, pic, name) => { const st = !w ? { ok: true, text: has ? 'Free' : 'No planks' } : has === w ? { ok: true, text: 'The one it has' } : status({ ['plank_' + w]: D.CUSTOM_WEAPON.planks });
      return `<button type="button" class="forge-wood ${(F.wood || null) === w ? 'on' : ''} ${st.ok ? '' : 'short'}" data-do="forgewood" data-a="${w || 'basic'}" aria-pressed="${(F.wood || null) === w}" data-tip="text:${esc(w ? `Heals ${heals(w)}. ${st.text}` : `Heals nothing. ${st.text}`)}"><span class="forge-opt-pic">${pic}</span><b>${esc(name)}</b></button>`; };
    rows += `<p class="forge-sub">${esc(gp.charAt(0).toUpperCase() + gp.slice(1))}</p><div class="forge-woods">${tile(null, plainPic(p), 'Plain')}${WOODS().map(w => tile(w, icoBig('plank_' + w), WN(w))).join('')}</div>`;
    rows += `<p class="forge-say">${F.wood ? `${WN(F.wood)} heals ${heals(F.wood)}.` : 'A plain one heals nothing.'}${has && has !== F.wood ? ` The ${has} on it now heals ${D.GRIPS[has].heal} every ${D.GRIPS[has].every}.` : ''}</p>`; }
  if (part === 'oil') { const k = kitNow(F.kind);
    rows += optRow('forgeoil', 0, !F.oil, '', 'None', null, { locked: k.oiled });
    rows += optRow('forgeoil', 1, F.oil, icoBig(D.MODULAR_TOOL.oil), 'Linseed oil', k.oiled ? { ok: true, text: 'Already in the wood' } : status(Q.oilCost()));
    rows += `<p class="forge-sub forge-note">Oiled once, for good: the extra comes 20% sooner.</p>`; }
  if (!K.tool && part === 'finish') { rows += `<p class="forge-sub">Masterwork</p>`; const anv = (S().smithGear || {}).anvil || 0, baseId = p.base || (p.from && Q.baseOf(p.from.id)), needA = baseId ? Q.mwAnvil(baseId) : 1, hasMw = fromB && fromB.mw;
    /* Masterwork I, II and III, each laid on the one before: a new weapon can take the first, a copy you hold the next;
       a second click on the picked one puts it back */
    const has = hasMw | 0, sel = Math.max(has, F.mw | 0);
    for (let n = 1; n <= Q.mwTop; n++) { const done = n <= has, next = n === has + 1 && (n === 1 || fromB);
      const st = done ? { ok: true, text: 'Already on it' } : !next ? { ok: null, text: n > 1 && !fromB ? `Make it first, then add ${Q.mwName(n - 1)}` : `After ${Q.mwName(n - 1)}` } : anv < needA ? { ok: false, text: `Needs the ${Q.smithGearName ? Q.smithGearName('anvil', needA).toLowerCase() : 'anvil'}` } : baseId ? status(Q.mwCost(baseId, n)) : null;
      rows += optRow('forgefinish', n, !done && sel === n, Q.ico ? Q.ico('star') : '', `${Q.mwName(n)}, +${Math.round(Q.mwXp(n) * 100)}% XP`, st, { locked: !done && (!next || anv < needA), done, tip: `+${Math.round(Q.mwXp(n) * 100)}% combat XP in ordinary fights` }); } }
  return `<aside class="forge-picker" aria-label="Choices">${head}<div class="forge-opts">${rows}</div></aside>`; };

/* ---------- the page ---------- */
const ico16 = id => D.ITEMS[id] && Q.itemIco ? Q.itemIco(D.ITEMS[id]) : '';
const kindsPanel = () => { const rows = KINDS.map(K => { const ms = metals(K.id), first = K.tool ? Q.toolIdAt(K.id, toolTier(K.id) || D.TOOL_ORDER[0]) : (ms[0] || {}).id;
    const open = ms.filter(m => m.open).length, mine = K.tool && toolTier(K.id), on = F.kind === K.id;
    const pic = first ? `<span class="forge-kind-pic ${mine ? '' : 'shadow'}">${img(big(first), '', 64)}</span>` : '';
    /* a tool says which one you own; a weapon kind names itself only (Pass 2: no "2 of 14 metals" on every card) */
    const sub = K.tool ? (mine ? D.ITEMS[Q.toolIdAt(K.id, toolTier(K.id))].name : 'None yet') : ''; void open;
    return `<button type="button" class="forge-kind ${on ? 'on' : ''}" data-do="forgekind" data-a="${K.id}" aria-pressed="${on}">${pic}<span><b>${esc(K.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`; }).join('');
  return `<section class="panel forge-kinds" aria-label="What to make"><div class="phead"><h2>Make</h2></div><div class="forge-kind-list">${rows}</div></section>`; };
/* the base piece's name ("Iron sword"), before any handle or finish; a tool's own name */
const buildName = p => { const id = p.tool ? p.id : p.rework ? p.base : p.base || p.id; return id && D.ITEMS[id] ? D.ITEMS[id].name : ''; };
/* what stays on a weapon of yours, in one line */
const said = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || '';
const keeps = p => { const b = Q.buildOf(p.from.id), on = [b.grip && b.grip === (F.wood || null) ? `its ${WN(b.grip).toLowerCase()} ${Q.gripPart(p.from.id)}` : '', b.mw && !p.fin ? Q.mwName(b.mw) : '', Q.enchLine(p.from.id, p.from.place)].filter(Boolean);
  if (p.idle) { const l = [Q.infuseTo(p.from.id) ? 'the next metal' : '', `a new ${Q.gripPart(p.from.id)}`, (b.mw | 0) < Q.mwTop ? 'the next finish' : ''].filter(Boolean); return `Pick ${l.length > 1 ? l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1] : l[0]}.`; }
  const others = p.turn && Q.rankOf(b.base) && mine(F.kind).filter(c => Q.baseOf(c.id) === b.base).reduce((n, c) => n + c.n, 0) > 1;
  return (on.length ? `It keeps ${said(on.join(', ').split(', '))}.` : '') + (others ? ` Your other ${Q.lowItem(D.ITEMS[b.base].name)} loses the enchantment.` : ''); };
const bench = () => { const K = kindOf(F.kind), p = plan(), b = F.build;
  const coins = (p.cost || {}).coins || 0, saving = K.tool && p.head && toolTier(F.kind) ? Q.headSaving(p.head) : null;
  const save = saving && Object.keys(saving).length ? `<p class="forge-save">Head only: saves ${Object.entries(saving).map(([k, n]) => `${n} ${esc(D.ITEMS[k].name.toLowerCase())}`).join(', ')} against the whole tool</p>` : '';
  /* the panel and its button name the build: "Iron sword", "Forge iron sword" (Pass 2) */
  const thing = buildName(p), low = thing ? thing.charAt(0).toLowerCase() + thing.slice(1) : '';
  const label = b ? ST.going : K.tool ? (p.head && !toolTier(F.kind) ? (low ? `Forge ${low}` : 'Forge tool') : p.head ? (low ? `Forge ${low} head` : 'Forge head') : 'Fit handle') : p.rework ? (p.turn ? `Infuse ${low}` : p.fin ? `Finish ${low}` : p.idle ? `Rework ${low}` : F.wood ? `Fit ${WN(F.wood).toLowerCase()} ${Q.gripPart(p.id)}` : `Fit plain ${Q.gripPart(p.id)}`) : low ? `${ST.go} ${low}` : ST.go;
  const go = `<button type="button" class="btn ${p.ready && !b ? 'primary' : ''} forge-go" data-do="forgego" ${p.ready && !b ? '' : 'aria-disabled="true"'}${p.why ? ` data-tip="text:${esc(p.why)}"` : ''}>${esc(label)}${coins && !b ? ' ' + (UI.money ? UI.money(coins) : coins) : ''}</button>`;
  const foot = `<div class="forge-foot"><div class="forge-cost">${p.cost && Object.keys(p.cost).length ? tiles(p.cost) : ''}${save}${p.why && (F.metal || p.rework) ? `<p class="forge-why">${esc(p.why)}</p>` : p.rework ? `<p class="forge-keeps">${esc(keeps(p))}</p>` : ''}</div>${go}</div>`;
  return `<section class="panel forge-bench" aria-label="${ST.place}"><div class="phead"><h2>${esc(p.turn ? `${thing} to ${Q.lowItem(D.ITEMS[p.turn].name)}` : thing || K.name)}</h2></div><div class="forge-main">${stageHtml(p)}${pickerHtml(p)}</div>${K.tool ? numbersTool(p) : numbersWeapon(p)}${foot}</section>`; };

const navButton = on => `<button class="lr-cat forge-cat ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-do="forgeopen" aria-label="${ST.navName}"><span class="lr-c-name"><span class="rc-art">${Q.ico ? Q.ico(ST.icon) : ''}</span><span>Your own</span></span></button>`;
const v0 = UI.V.recipes;
UI.V.recipes = sk => { const h = v0(sk); if (!STATIONS[sk]) return h; use(sk);
  if (!F.open) return h.replace('<span class="lr-push"', navButton(false) + '<span class="lr-push"');
  const m = h.match(/<nav class="lr-cats panel"[\s\S]*?<\/nav>/); if (!m) { F.open = false; return h; }
  const nav = m[0].replace(/class="lr-cat([^"]*?)\bon\b([^"]*)"/g, 'class="lr-cat$1$2"').replace(/aria-selected="true"/g, 'aria-selected="false"').replace('<span class="lr-push"', navButton(true) + '<span class="lr-push"');
  const ref = h.indexOf('<section data-reference="true"');
  void ref; return `<div class="activity-workspace task-panel lr-flow lr-recipes forge-flow forge-at-${ST.sk}">${nav}${kindsPanel()}${bench()}</div>`; };

/* ---------- actions ---------- */
const redraw = () => { UI.render && UI.render(false); };
/* opens the station that makes it: a base weapon's own skill, a kind's station, else the page you are on or the forge */
UI.openForge = (o = {}) => { const sk = o.sk || (o.base && Object.keys(STATIONS).find(k => STATIONS[k].kinds.some(K => !K.tool && K.test(o.base)) && (D.RLIST[k] || []).some(r => r.out && r.out[o.base])))
    || (o.kind && Object.keys(STATIONS).find(k => STATIONS[k].kinds.some(K => K.id === o.kind))) || (STATIONS[UI.view] ? UI.view : 'smithing');
  use(sk); F.open = true; const K = o.base ? KINDS.find(k => !k.tool && k.test(o.base)) : o.kind ? kindOf(o.kind) : null;
  if (K) { resetFor(K.id); if (o.base) F.metal = o.base; } else if (!F.kind) resetFor(KINDS[0].id);
  /* straight to one of your own, with the metal it is to be turned into picked */
  if (K && o.from) { F.from = o.from; const c = copySel(), b = c && Q.buildOf(c.id); if (b) { F.metal = null; F.wood = b.grip; F.mw = b.mw | 0; F.part = 'metal'; const r = Q.infuseRecipe(c.id); F.to = o.to && Q.infuseTo(c.id) === o.to && Q.skillUnlocked('enchanting') && Q.recipeLvlOk(r) ? o.to : null; } else F.from = null; }
  if (UI.view !== ST.sk) Q.go(ST.sk); else redraw(); };
UI.closeForge = sk => { if (STATIONS[sk]) STATIONS[sk].state().open = false; };
UI.openWorkbench = (o = {}) => UI.openForge({ ...o, sk: 'crafting' });
const tab0 = UI.DO.tab; if (tab0) UI.DO.tab = (a, b, el) => { if (STATIONS[a]) STATIONS[a].state().open = false; return tab0(a, b, el); };
const ACTS = {
  forgecompare: () => { UI.tab.forgeCompare = !UI.tab.forgeCompare; redraw(); },
  forgeopen: () => { if (F.open) return; F.open = true; if (!F.kind || (kindOf(F.kind).tool && F.metal == null)) resetFor(F.kind || KINDS[0].id); Q.sfx && Q.sfx('page'); redraw(); },
  forgekind: id => { if (!KINDS.some(k => k.id === id)) return; resetFor(id); Q.sfx && Q.sfx('tab'); redraw(); },
  forgemetal: key => { if (F.build) return; const m = metals(F.kind).find(x => x.key === key); if (!m || !m.open) return; if (copySel()) { F.from = null; F.to = null; F.wood = null; F.mw = 0; }
    if (kindOf(F.kind).tool && toolTier(F.kind) && m.tier < toolTier(F.kind)) return; const first = !F.metal; F.metal = key; if (first && !kindOf(F.kind).tool) F.part = 'wood'; Q.sfx && Q.sfx('tab'); redraw(); },
  forgepart: v => { if (F.build || !['metal', 'wood', 'oil', 'finish'].includes(v)) return; F.part = v; Q.sfx && Q.sfx('tab'); redraw(); },
  forgewood: w => { if (F.build) return; F.wood = WOODS().includes(w) ? w : null; Q.sfx && Q.sfx('tab'); redraw(); },
  forgefinish: v => { if (F.build) return; const c = copySel(), b = c && Q.buildOf(c.id), has = b ? b.mw | 0 : 0, n = +v | 0;
    if (n <= has || n > has + 1 || (!c && n > 1)) return; F.mw = (F.mw | 0) === n ? has : n; Q.sfx && Q.sfx('tab'); redraw(); },
  /* the next metal for the weapon you picked; a second click puts it back */
  forgeinfuse: id => { if (F.build) return; const c = copySel(); if (!c || Q.infuseTo(c.id) !== id || !Q.recipeLvlOk(Q.infuseRecipe(c.id)) || !Q.skillUnlocked('enchanting')) return; F.to = F.to === id ? null : id; Q.sfx && Q.sfx('tab'); redraw(); },
  forgeoil: v => { if (F.build) return; if (kitNow(F.kind).oiled) return; F.oil = v === '1'; Q.sfx && Q.sfx('tab'); redraw(); },
  forgefrom: v => { if (F.build) return; if (v === 'new') { resetFor(F.kind); } else { F.from = v; F.to = null; const b = Q.buildOf(copySel().id); F.metal = null; F.wood = b ? b.grip : null; F.mw = b ? b.mw | 0 : 0; } Q.sfx && Q.sfx('tab'); redraw(); },
  forgego: () => { if (F.build) { hurry(); return; } const p = plan(); if (!p.ready) { if (p.why) Q.toast && Q.toast(p.why, true); return; }
    let res;
    if (p.tool) res = Q.forgeToolKit(F.kind, { tier: +F.metal, wood: F.wood, oil: F.oil });
    else if (p.rework) { const c = p.from, b = Q.buildOf(c.id); res = { ok: true, id: c.id };
      const before = JSON.parse(JSON.stringify(S())), save0 = Q.save; let fail = false; Q.save = () => true;
      try { if ((F.wood || null) !== (b.grip || null)) { res = Q.refitWeapon(c.id, c.place, F.wood); fail = !res.ok; }
        if (!fail && (F.mw | 0) > (b.mw | 0)) { const r2 = Q.finishWeapon(res.id, c.place); fail = !r2.ok; res = r2; }
        if (!fail && p.turn) { const r3 = Q.infuseWeapon(res.id, c.place); fail = !r3.ok; res = r3; } } finally { Q.save = save0; }
      if (fail) { Q.S = before; Q.fxDirty(); Q.invDirty = true; if (res && res.reason) Q.toast && Q.toast(res.reason, true); return; }
      if (Q.save && Q.save() === false) { Q.S = before; Q.fxDirty(); Q.invDirty = true; Q.toast && Q.toast('The forge could not be saved, so nothing changed.', true); return; }
      F.from = c.place + '|' + res.id; F.to = null; if (res.back) Q.toast && Q.toast('Both had an enchantment. The stronger one stays, and the other’s runes and gems are in your bank.'); }
    else res = Q.forgeWeapon(p.base, F.wood, F.mw);
    if (!res || !res.ok) { if (res && res.reason) Q.toast && Q.toast(res.reason, true); return; }
    startBuild(); UI.renderHud && UI.renderHud(); UI.renderRail && UI.renderRail(); redraw(); }
};
/* every action works on the station of the page it was clicked on */
for (const [k, fn] of Object.entries(ACTS)) UI.DO[k] = (...a) => { use(STATIONS[UI.view] ? UI.view : 'smithing'); return fn(...a); };

/* ---------- the build: three stages on the anvil, then the piece; three hammer strikes a stage ---------- */
const startBuild = () => { if (calm()) { F.build = null; return; } F.build = { t0: performance.now(), hits: 0, sk: ST.sk }; const sk = ST.sk; Q.frame && Q.frame.add(() => tick(sk)); };
const hurry = () => { if (F.build) F.build.t0 = performance.now() - D.FORGE.buildMs; };
const stageAt = () => { if (!F.build) return 0; const k = (performance.now() - F.build.t0) / D.FORGE.buildMs; return k >= 1 ? 0 : 1 + Math.floor(k * D.FORGE.stages); };
let shown = -1;
const tick = sk => { use(sk); const v = UI.view === sk && document.querySelector('#view .forge-piece'); if (!F.build || !v) { F.build = null; shown = -1; return false; }
  const k = (performance.now() - F.build.t0) / D.FORGE.buildMs, hits = Math.min(D.FORGE.stages * 3, Math.floor(k * D.FORGE.stages * 3) + 1);
  if (hits > F.build.hits && k < 1) { F.build.hits = hits; Q.sfx && Q.sfx(ST.sound); const r = document.querySelector('#view .forge-rig'); if (r) { r.classList.remove('strike'); void r.offsetWidth; r.classList.add('strike'); } }
  const s = stageAt(); if (s === shown) return true; shown = s;
  if (!s) { F.build = null; shown = -1; redraw(); return false; }
  v.dataset.stage = 'b' + s; return true; };
document.addEventListener('click', e => { if (STATIONS[UI.view]) use(UI.view); if (F.build && e.target.closest && e.target.closest('#view .forge-bench')) { hurry(); e.stopPropagation(); } }, true);
/* the forge has no figure at work (owner: "Big anvil, no hero"); the strike clock finds nothing here */
Q.forgeWork = () => null;
})();
