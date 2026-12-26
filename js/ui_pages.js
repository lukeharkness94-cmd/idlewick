/* Idlewick: UI pages (map, shop, quests, character, bank, achievements, settings) and wiring. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { $, $$, ico, fmt, fmtK, esc, clamp } = DQ;
const S = () => DQ.S, { itm } = UI;
Object.assign(UI, { mapSel: null, shopTab: 'buy', shopQty: 1, bankFilter: 'all', bankQ: '', questTab: null, achFilter: 'todo', selFrom: 'pack', traveling: false });
const CAT = { all: 'All', armour: 'Armour', weapon: 'Weapons', jewel: 'Jewellery', tool: 'Tools', food: 'Food', potion: 'Potions', resource: 'Materials', craft: 'Crafting items', gem: 'Gems', farm: 'Farming', other: 'Other' };
const CAT_ORDER = Object.keys(CAT);
const ING = new Set(); Object.values(D.RECIPES).forEach(r => Object.keys(r.in).forEach(k => ING.add(k)));
const catOf = it => it.type === 'tool' ? 'tool' : it.type === 'ammo' ? 'weapon' : it.type === 'gear' ? ({ weapon: 'weapon', ring: 'jewel', amulet: 'jewel' }[it.slot] || 'armour') : it.type === 'potion' ? 'potion' : it.type === 'food' || it.type === 'raw' ? 'food' : it.type === 'gem' ? 'gem' : it.type === 'resource' ? 'resource' : ['seed', 'crop', 'produce', 'supply'].includes(it.type) ? 'farm' : 'other';
/* "Crafting items" is a lens, not a box: anything that some recipe uses, wherever it also sits (ores, logs, bars, fish, crops …) */
const inCat = (id, f) => f === 'all' || (f === 'craft' ? ING.has(id) : catOf(D.ITEMS[id]) === f);
const byCat = (a, b) => CAT_ORDER.indexOf(catOf(D.ITEMS[a])) - CAT_ORDER.indexOf(catOf(D.ITEMS[b])) || D.ITEMS[a].name.localeCompare(D.ITEMS[b].name);
UI.catTabs = (store, cur, act) => {
  const ids = Object.keys(store).filter(id => !DQ.isTool(id));
  return Object.entries(CAT).filter(([id]) => id !== 'tool').map(([id, label]) =>
    `<button class="tab ${cur === id ? 'on' : ''}" data-do="${act}" data-a="${id}" aria-pressed="${cur === id}">${label} (${ids.filter(item => inCat(item, id)).length})</button>`).join('');
};

/* ---------- Map ---------- */
const MAP_LAND = 'M40 330C50 210 170 130 320 110C470 90 590 56 760 70C900 82 950 190 944 300C938 404 884 462 760 452C640 470 520 430 400 450C280 480 140 470 80 420C52 394 40 362 40 330Z';
const seg = i => { const a = D.TOWNS[i], b = D.TOWNS[i + 1], dx = (b.x - a.x) * .55; return `M${a.x} ${a.y}C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`; };
function mapSVG(sel) {
  const cur = S().town;
  const roads = D.TOWNS.slice(0, -1).map((t, i) => { const open = DQ.townUnlocked(D.TOWNS[i + 1].id); return `<path id="seg${i}" d="${seg(i)}" fill="none" stroke="${open ? '#8a5a2e' : '#8a5a2e66'}" stroke-width="${open ? 4 : 3}" stroke-dasharray="${open ? '2 8' : '1 9'}" stroke-linecap="round"/>`; }).join('');
  const decor = `<g opacity=".55" fill="#4a7a3a"><circle cx="86" cy="330" r="9"/><circle cx="100" cy="346" r="7"/><circle cx="72" cy="352" r="7"/><circle cx="170" cy="420" r="8"/><circle cx="188" cy="432" r="6"/><circle cx="210" cy="300" r="8"/></g>
    <g fill="none" stroke="#2f7a9a" stroke-width="2" opacity=".6" stroke-linecap="round"><path d="M250 466q8-6 16 0t16 0"/><path d="M330 480q8-6 16 0t16 0"/><path d="M400 120q8-6 16 0t16 0"/><path d="M480 96q8-6 16 0t16 0"/></g>
    <g fill="#7a8794" stroke="#4a5560"><path d="M520 300l26-46 22 34 18-24 28 36z"/><path d="M590 360l18-30 16 22 14-16 20 24z"/></g><g fill="#f4f7fa"><path d="M546 254l-8 12 8-3 6 4zM611 322l-6 8 6-2 4 3z"/></g>
    <g stroke="#2a2438" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"><path d="M650 200v-30M650 188l-9-8M650 180l8-6"/><path d="M742 150v-26M742 140l-8-7M742 132l7-5"/><path d="M690 120v-22"/></g>
    <path d="M800 400l32-70 26 40 24-34 30 64z" fill="#4a2a22" stroke="#2a1512"/><path d="M846 340q8 18-2 36" stroke="#ff7a2a" stroke-width="3" fill="none"/><circle cx="852" cy="326" r="12" fill="#ff7a2a" opacity=".3"/>
    <g transform="translate(900 430)" opacity=".7"><circle r="22" fill="none" stroke="#6a4a2a" stroke-width="1.5"/><path d="M0-26L5 0 0 26-5 0zM-26 0L0-5 26 0 0 5z" fill="#6a4a2a"/><text y="-30" text-anchor="middle" font-size="11" fill="#6a4a2a" font-family="serif">N</text></g>`;
  const towns = D.TOWNS.map((t, i) => {
    const open = DQ.townUnlocked(t.id), boss = S().towns[t.id] && S().towns[t.id].boss, isCur = t.id === cur, isSel = t.id === sel;
    return `<g class="mt ${open ? '' : 'locked'} ${isSel ? 'sel' : ''}" transform="translate(${t.x} ${t.y})" data-do="mapsel" data-a="${t.id}" tabindex="0" role="button" aria-label="${open ? t.name : 'Unknown road'}${open ? '' : ', locked'}">
      ${open ? '' : `<circle r="64" fill="#0d1215" opacity=".5" style="filter:blur(14px)"/>`}
      ${isSel ? `<circle r="34" fill="none" stroke="#f3d58a" stroke-width="2" stroke-dasharray="4 4" class="selring"/>` : ''}
      <circle r="24" fill="${open ? t.col : '#55606a'}" stroke="#2a2418" stroke-width="3"/><circle r="24" fill="none" stroke="#f3e6c0" stroke-width="1.5" opacity=".6"/>
      <g style="color:#1b1405"><use href="#i-${open ? 'town' : 'lock'}" x="-13" y="-13" width="26" height="26"/></g>
      <text y="44" text-anchor="middle" class="ml">${t.name}</text>
      <text y="59" text-anchor="middle" class="ms">${open ? (boss ? 'Boss defeated' : 'Boss waiting') : 'Unknown road'}</text>
      ${isCur ? `<circle r="30" fill="none" stroke="#f3d58a" stroke-width="2" class="pulsering"/>` : ''}</g>`;
  }).join('');
  const ct = D.TOWN[cur];
  return `<svg class="map" viewBox="0 0 980 500" role="group" aria-label="World map"><defs><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .1  0 0 0 .22 0"/></filter><linearGradient id="sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#173843"/><stop offset="1" stop-color="#0f2630"/></linearGradient><radialGradient id="land" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#e9d9ac"/><stop offset="1" stop-color="#c9b17c"/></radialGradient></defs>
    <rect width="980" height="500" fill="url(#sea)"/><path d="${MAP_LAND}" fill="#00000040" transform="translate(5 8)"/><path d="${MAP_LAND}" fill="url(#land)" stroke="#6a4a2a" stroke-width="3"/><path d="${MAP_LAND}" filter="url(#paper)" fill="#fff"/>
    ${decor}${roads}${towns}<g id="hero-pin" transform="translate(${ct.x} ${ct.y - 40})" class="pin"><path d="M0 22C-14 4-14-14 0-14S14 4 0 22z" fill="#d8a64a" stroke="#2a2418" stroke-width="2"/><circle cy="-2" r="5" fill="#2a2418"/></g></svg>`;
}
UI.MAP_LAND = MAP_LAND; UI.mapSVG = mapSVG;
/* What is still left to do in a town: quests, creatures to meet, places to restore, the boss. Links to Exploration. */
UI.leftToExplore = town => {
  const qs = D.QUESTS.filter(q => q.town === town), qLeft = qs.filter(q => !(S().q[q.id] && S().q[q.id].s === 'done')).length;
  const mons = D.MONLIST.filter(m => m.town === town), met = mons.filter(m => (S().beast.kills[m.id] || 0) > 0).length;
  const projs = DQ.projectsForTown ? DQ.projectsForTown(town) : [], pLeft = projs.filter(([id]) => !S().projects[id]).length;
  const finds = Object.entries(D.DISCOVERIES || {}).filter(([id, d]) => d.place === town && DQ.discovered && DQ.discovered(id)).length;
  const bossDone = S().towns[town] && S().towns[town].boss;
  const row = (ic, text, ok) => `<li class="${ok ? 'ok' : ''}">${ico(ok ? 'check' : ic)}<span>${text}</span></li>`;
  const all = !qLeft && met === mons.length && !pLeft && bossDone;
  return `<div class="explore-left"><div class="k">${all ? 'Fully explored' : 'Left to explore here'}</div><ul>
    ${row('quest', qLeft ? `<b>${qLeft}</b> of ${qs.length} quests still to finish` : `All ${qs.length} quests complete`, !qLeft)}
    ${row('paw', met < mons.length ? `<b>${mons.length - met}</b> of ${mons.length} creatures not yet met` : `Every creature met (${mons.length})`, met === mons.length)}
    ${projs.length ? row('house', pLeft ? `<b>${pLeft}</b> of ${projs.length} places to restore` : 'Everything restored', !pLeft) : ''}
    ${finds ? row('star', `${finds} discover${finds === 1 ? 'y' : 'ies'} made here`, true) : ''}</ul>
    <div class="btnrow"><button class="btn sm" data-do="${UI.openChart ? 'chartopen' : 'go'}" data-a="${UI.openChart ? town : 'exploration'}">${ico('exploration')} Exploration</button><button class="btn sm" data-do="go" data-a="quests">${ico('quest')} Quests</button></div></div>`;
};
UI.V.map = () => {
  const sel = UI.mapSel = UI.mapSel || S().town, t = D.TOWN[sel], open = DQ.townUnlocked(t.id), here = S().town === sel, boss = D.MON[t.boss], done = S().towns[sel] && S().towns[sel].boss;
  const prev = D.TOWNS[t.idx - 1], counts = [['fishing', 'fish', 'fishing spot'], ['woodcutting', 'wood', 'tree type'], ['mining', 'mine', 'ore'], ['thieving', 'thieve', 'target']].map(([sk, k, w]) => { const n = D.NODES[k].filter(x => x.town === sel).length; return n ? `<span class="rw" style="--c:${D.SK[sk].col}">${ico(sk)}${n} ${w}${n > 1 ? 's' : ''}</span>` : ''; }).join('');
  const mons = D.MONLIST.filter(m => m.town === sel && !m.boss);
  /* The map is the region selector; this short list is its keyboard and screen-reader alternative, using the same
     names the map shows (locked roads stay "Unknown road" until they open). */
  const knownBoss = town => { const prev = D.TOWNS[town.idx - 1]; return prev && DQ.townUnlocked(prev.id) ? (D.MON[prev.boss].boss.short || D.MON[prev.boss].name) : null; };
  const regionList = `<ul class="region-list" aria-label="Regions">${D.TOWNS.map(town => { const o = DQ.townUnlocked(town.id), h = town.id === S().town, done = S().towns[town.id] && S().towns[town.id].boss, kb = knownBoss(town);
    return `<li><button class="region-row ${town.id === sel ? 'on' : ''} ${o ? '' : 'locked'}" data-do="mapsel" data-a="${town.id}" aria-pressed="${town.id === sel}">${ico(h ? 'pin' : done ? 'check' : o ? 'town' : 'lock')}<span><b>${o ? esc(town.name) : 'Unknown road'}</b>${h || !o && kb ? `<small>${h ? 'You are here' : `Beat ${esc(kb)} first`}</small>` : ''}</span></button></li>`; }).join('')}</ul>`;
  /* kept short (owner, 6 Dec 2026): no header sentence or "You are in" chip (the list and the map's pin say where you
     are, the selected road's panel says how it opens); the town panel is its name, a line, what it holds and its boss */
  return `<div class="mapw"><section class="panel mappanel fancy">${UI.mapSVG(sel)}${regionList}</section>
    <section class="panel towninfo" style="--c:${t.col}">${open ? UI.scene(t.id) : `<div class="scene fog">${ico('lock')}</div>`}
      <div class="ti-body"><h2>${open ? t.name : 'Unknown lands'}</h2>
      ${open && !here ? `<button class="btn primary travel-go" data-do="travel" data-a="${sel}">${ico('map')} Travel to ${esc(t.name)}</button>` : ''}
      ${open ? `<p data-tip="text:${esc(t.tag)}">${t.blurb}</p><div class="rws">${counts}<span class="rw" style="--c:#8a9bff">${ico('attack')}Creatures Lv ${mons[0].cl}-${mons[mons.length - 1].cl}</span>${DQ.marketTown?.() === sel ? `<span class="rw" style="--c:#d8a64a">${ico('shop')}Shop</span>` : ''}</div>
        <div class="bossrow ${done ? 'done' : ''}"><div class="avatar boss sm" style="--c:${boss.col}">${DQ.monSprite(boss, 40)}</div><div><b>${esc(boss.name)}</b><small>${done ? 'Defeated' : `Combat level ${boss.boss.req} to challenge`}</small></div></div>${UI.leftToExplore(sel)}`
        : `<p>${prev ? `Defeat <b>${esc(D.MON[prev.boss].name)}</b> in ${prev.name} to open this road.` : ''}</p>${prev && DQ.townUnlocked(prev.id) ? `<p class="sm dim">You need combat level ${D.MON[prev.boss].boss.req} to face them. You are ${DQ.combatLvl()}.</p>` : ''}`}
      </div></section></div>`;
};
UI.after.map = () => {
  const pin = $('#hero-pin'); if (pin) UI.pinAt = pin;
};
UI.travelAnim = to => {
  if (UI.traveling) return; const from = S().town; if (from === to) return;
  const a = D.TOWN[from].idx, b = D.TOWN[to].idx, step = a < b ? 1 : -1, path = []; for (let i = a; i !== b; i += step) path.push(step > 0 ? [i, false] : [i - 1, true]);
  const pin = $('#hero-pin'); if (!pin || DQ.S.settings.reduceFx) return DQ.travel(to);
  UI.traveling = true; DQ.sfx('travel'); let k = 0, t0 = performance.now(); const per = 650;
  const go = () => { /* on the shared animation clock (util.js); returning false ends it */
    const [si, rev] = path[k], p = $('#seg' + si);
    if (!p || !pin.isConnected) { UI.traveling = false; DQ.travel(to); return false; }
    const len = p.getTotalLength(), f = clamp((performance.now() - t0) / per, 0, 1), e = f * f * (3 - 2 * f), pt = p.getPointAtLength((rev ? 1 - e : e) * len);
    pin.setAttribute('transform', `translate(${pt.x} ${pt.y - 40 - Math.sin(f * Math.PI) * 10})`);
    if (f >= 1) { k++; t0 = performance.now(); }
    if (k >= path.length) { UI.traveling = false; DQ.travel(to); return false; }
  };
  DQ.frame.add(go);
};

/* ---------- Shop ---------- */
UI.itemSub = it => { const b = UI.statLine(it.b), r = Object.entries(it.req || {}).map(([sk, l]) => `<span class="${DQ.skillUnlocked(sk) && DQ.lvl(sk) >= l ? 'ok' : 'bad'}">${D.SK[sk].name} ${l}</span>`).join(' '); return [it.type === 'relic' ? `${esc(it.desc || '')} Keepsake: it can’t be sold.` : '', it.heal ? `+${it.heal} HP` : '', it.type === 'tool' ? it.toolSkill?`${+(D.TOOL_SPEED[it.tier]*100).toFixed(1)}% faster ${D.SK[it.toolSkill].name.toLowerCase()}`:esc(it.sub||'Kept tool') : '', b, r].filter(Boolean).join(', '); };
UI.shopSelected = {};
let recentPurchase = null;
UI.shopTabs = tab => `<div class="tabs">${[['buy','Buy'], ['rare','Rare wares'], ['sell','Sell']].map(([value, label]) => `<button class="tab ${tab === value ? 'on' : ''}" data-do="shoptab" data-a="${value}">${label}</button>`).join('')}</div>`;
/* what an item asks of you before you can use it: gear requirements, a seed's Farming level (Nov 2026, from the player) */
DQ.itemReqs = id => { const it = D.ITEMS[id]; if (!it) return []; const out = Object.entries(it.req || {}).filter(([sk]) => D.SK[sk]);
  if (/^seed_/.test(id) && D.CROP && D.CROP[id.slice(5)]) out.push(['farming', D.CROP[id.slice(5)].lvl]);
  return out.filter(([, l]) => l > 1).map(([sk, l]) => ({ sk, l, ok: DQ.lvl(sk) >= l })); };
UI.reqChips = id => DQ.itemReqs(id).map(r => `<span class="req-chip ${r.ok ? 'ok' : 'bad'}">${r.ok ? '' : ico('lock')}${esc(D.SK[r.sk].name)} ${r.l}</span>`).join('');
UI.shopPreview = id => {
  const it = D.ITEMS[id];
  return `<div class="shop-item-preview"><span class="shop-item-art">${DQ.itemIco(it)}</span><div><p class="item-base-stats">${UI.statLine(it.b) || UI.itemSub(it) || esc(DQ.purposeOf ? DQ.purposeOf(id) : '')}</p>${DQ.have(id) || it.slot ? `<small>${[DQ.have(id) ? `${fmt(DQ.have(id))} owned` : '', it.slot ? DQ.SLOT_NAMES[it.slot] : ''].filter(Boolean).join(', ')}</small>` : ''}${DQ.itemReqs(id).length ? `<p class="shop-req"${DQ.itemReqs(id).some(r => !r.ok) ? ` data-tip="text:${DQ.itemReqs(id).filter(r => !r.ok).map(r => `${D.SK[r.sk].name} ${r.l} (you are ${DQ.lvl(r.sk)})`).join(' and ')}"` : ''}>${DQ.itemReqs(id).every(r => r.ok) ? 'Requires' : 'You need'} ${UI.reqChips(id)}</p>` : ''}</div></div>`;
};
UI.inlineBuy = id => {
  const reason = DQ.shopBuyLock(id), max = DQ.buyMax(id), price = DQ.buyPrice(id);
  if (reason) return `<button class="btn" disabled>${ico('lock')}${esc(reason)}</button>`;
  /* short labels so three buttons fit a card without wrapping (review 26 Nov; 27 Nov: Max ×15,000 clipped, so five-figure
     counts read 15k; 28 Nov: four-figure counts too, 7.5k); the full wording is in each button's
     accessible name and tooltip. Gear is bought one at a time, so it gets a single Buy button. */
  const it = D.ITEMS[id], gear = !!(it && it.slot && it.type !== 'ammo'), why = UI.toolShortfall && UI.toolShortfall(id) || 'Not enough coins or supplies'; /* a card that can't be bought says the first thing missing (owner, 22 Dec 2026) */
  const purchase = (n, label, full) => { const ok = n > 0 && n <= max; return `<button class="btn" data-do="buy" data-a="${id}" data-b="${n}" ${ok ? '' : 'disabled'} aria-label="${esc(full)}${ok ? '' : ': ' + why}" data-tip="text:${esc(ok ? full : why)}"><b>${label}</b><small>${gear && !ok ? esc(why) : UI.money(n * price)}</small></button>`; };
  if (gear) return `<div class="inline-buy one" aria-label="Buy ${esc(it.name)}">${purchase(1, 'Buy', 'Buy 1')}</div>`;
  return `<div class="inline-buy" aria-label="Buy ${esc(D.ITEMS[id].name)}">${purchase(1, '×1', 'Buy 1')}${purchase(10, '×10', 'Buy 10')}${purchase(max, `Max ×${max >= 1000 ? String(Math.floor(max / 100) / 10).replace(/\.0$/, '') + 'k' : fmt(max)}`, `Buy max (${fmt(max)})`)}</div>`;
};
/* the panel's own button names the piece, with what is missing on one line above it, as the tools' does */
UI.panelBuy = id => { const it = D.ITEMS[id]; if (!it || !it.slot || it.type === 'ammo') return UI.inlineBuy(id);
  const lock = DQ.shopBuyLock(id), ok = !lock && DQ.buyMax(id) > 0, why = ok ? '' : lock || UI.toolShortfall && UI.toolShortfall(id) || 'Not enough coins or supplies';
  return `<div class="shop-action">${ok ? '' : `<span class="shop-short">${esc(why)}</span>`}<button class="btn primary" data-do="buy" data-a="${id}" data-b="1" ${ok ? '' : 'disabled'}>Buy ${esc(it.name.charAt(0).toLowerCase() + it.name.slice(1))} ${UI.money(DQ.buyPrice(id))}</button></div>`; };
UI.V.shop = () => {
  const tab = UI.shopTab, buying = tab === 'buy', qty = UI.shopQty;
  const stock = buying ? D.SHOPS[S().town] : [], held = stock.filter(id => DQ.lockedSkillFor(id));
  const ids = buying ? stock.filter(id => (!UI.shopCatalogFilter||UI.shopCatalogFilter(id))) : Object.keys({ ...S().inv, ...S().bank }).filter(DQ.sellable);
  if(buying&&UI.shopCategory==='equipment')ids.sort((a,b)=>Math.max(1,...Object.values(D.ITEMS[a].req||{}))-Math.max(1,...Object.values(D.ITEMS[b].req||{}))||DQ.buyPrice(a)-DQ.buyPrice(b)||D.ITEMS[a].name.localeCompare(D.ITEMS[b].name));
  const later = [...new Set(held.map(DQ.lockedSkillFor))].map(sk => `<p class="shop-later">${ico('lock')} <b>${D.SK[sk].name}</b> gear is sold here once you learn ${D.SK[sk].name}. ${esc(DQ.skillTeacher(sk))}.</p>`).join('');
  const id = ids.includes(UI.shopSelected[tab]) ? UI.shopSelected[tab] : ids[0], it = id && D.ITEMS[id];
  UI.shopSelected[tab] = id;
  const owned = it ? DQ.have(id) : 0, tool = it && it.type === 'tool', count = tool ? 1 : qty;
  const cost = it ? (buying ? DQ.buyPrice(id) * count : DQ.sellPrice(id) * Math.min(count, owned)) : 0;

  return `<div class="visual-shop"><section class="panel shop-stock"><div class="phead"><h2>Shop</h2><small>${D.TOWN[S().town].name}</small></div>${UI.shopTabs(tab)}<div class="illustrated-choices">${ids.map(item=>`<div class="stock-item"><button class="illustrated-card ${item===id?'selected':''}" data-do="shopselect" data-a="${item}" aria-pressed="${item===id}"><span class="choice-art">${DQ.itemIco(D.ITEMS[item])}</span>${DQ.gearMark ? DQ.gearMark(item) : ''}<b>${esc(D.ITEMS[item].name)}</b>${DQ.itemBonusHtml(item)}${UI.bundleLabel?.(item)||''}<span class="stock-price">${buying&&UI.shopCardCost?UI.shopCardCost(item):UI.money(buying?DQ.buyPrice(item):DQ.sellPrice(item))}</span>${buying&&DQ.itemReqs(item).length?`<span class="req-chips">${UI.reqChips(item)}</span>`:''}${buying?'':'<small>'+DQ.have(item)+' held</small>'}</button>${buying ? UI.inlineBuy(item) : ''}</div>`).join('')}</div></section><section class="panel shop-task"><div class="phead"><h2>${it ? esc(it.name) : buying ? 'Buy' : 'Sell'}</h2></div>
    ${it ? `<div class="shop-workspace"><div class="shop-purchase">${UI.shopPreview(id)}${UI.bundleLinks?.(id)||''}${buying&&DQ.shopMaterialCost?UI.needTiles(Object.fromEntries(Object.entries(DQ.shopMaterialCost(id)).map(([k,n])=>[k,n*count]))):''}${buying ? UI.panelBuy(id) : `<div class="shop-controls"><label for="shop-quantity">Quantity${UI.choiceButtons(`<select id="shop-quantity" data-in="shop-quantity" ${tool ? 'disabled' : ''}>${[1,10,100].map(n=>`<option value="${n}" ${count === n ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}</label></div>
      <div class="btnrow wrap shop-action"><button class="btn primary" data-do="${buying ? 'buy' : 'sell'}" data-a="${id}" ${buying ? '' : `data-b="${count}"`} >${tool && owned && buying ? 'Already owned' : (buying ? 'Buy' : 'Sell')+' ×'+(buying?count:Math.min(count,owned))} ${tool && owned && buying ? '' : UI.money(cost)}</button>${!buying ? `<button class="btn" data-do="sell" data-a="${id}" data-b="all">Sell all ${UI.money(DQ.sellPrice(id) * owned)}</button>` : ''}</div>`}
      ${buying && S().coins < cost && (!it.slot || it.type === 'ammo') ? `<p class="bad">Need ${UI.money(cost - S().coins)} more.</p>` : ''}
      </div><div class="shop-comparison">${UI.compareHtml ? UI.compareHtml(id) : ''}</div></div>` : UI.emptyState('crate', 'The shopkeeper looks into your empty sack.', 'You’ve nothing to sell. Gather something, or fetch it from the bank.')}
    ${later}</section></div>`;
};

/* ---------- Quests ---------- */
/* One progress calculation for journal rows, detail summaries and the pinned objective. */
UI.questProgress = q => {
  const state = DQ.questState(q), p = S().q[q.id], values = q.obj.map((o,j) => state === 'done' ? o.n : Math.min(o.n,DQ.objProg(q,p,j)));
  const index = Math.max(0, q.obj.indexOf(DQ.unfinishedObjective(q)));
  return { state, values, index, complete: values.filter((v,j)=>v>=q.obj[j].n).length, pct: Math.round(values.reduce((a,v,j)=>a+v/q.obj[j].n,0)/q.obj.length*100) };
};
UI.questSummary = q => {
  const p = UI.questProgress(q), o = q.obj[p.index];
  return p.state === 'ready' ? `Ready to return to ${q.giver}` : p.state === 'done' ? '✓ Story completed' : p.state === 'locked' ? DQ.questBlockers(q).join(', ') : `${o.label}: ${fmt(p.values[p.index])}/${fmt(o.n)}`;
};
UI.B.qsummary = (e,id) => { const q=D.QM[id]; if(q)e.textContent=UI.questSummary(q); };
UI.B.qtotal = (e,id) => { const q=D.QM[id]; if(q)e.style.width=UI.questProgress(q).pct+'%'; };
/* the quest journal's lists; the Quests tab's count is the Current list's, so the two always agree (audit, 5 Dec 2026) */
UI.questGroups = { current: q => ['active', 'ready', 'new'].includes(DQ.questState(q)), upcoming: q => DQ.questState(q) === 'locked' && !(DQ.questHidden && DQ.questHidden(q)) && (DQ.townUnlocked(q.town) || q.main), done: q => DQ.questState(q) === 'done' };
UI.V.quests = () => {
  /* one Current list (20 Nov, owner): ready to hand in, then under way, then new offers; "active"/"available" open it */
  const st = q => DQ.questState(q), groups = UI.questGroups;
  const names = { current: 'Current', done: 'Completed', upcoming: 'Upcoming' }, order = { ready: 0, active: 1, new: 2 };
  if (UI.questTab === 'active' || UI.questTab === 'available') UI.questTab = 'current';
  const tab = UI.questTab = groups[UI.questTab] ? UI.questTab : 'current';
  const list = D.QUESTS.filter(groups[tab]).sort((a,b)=>((order[st(a)]??3)-(order[st(b)]??3))||(b.main?1:0)-(a.main?1:0)||(DQ.questRecScore?DQ.questRecScore(a)-DQ.questRecScore(b):0)||a.adv-b.adv);
  const recChips = q => (DQ.questRecParts ? DQ.questRecParts(q) : []).map(r=>`<span class="qrec ${r.ok?'ok':'short'}" data-tip="text:Recommended ${esc(r.n)} level ${r.lvl}">${esc(r.n)} ${r.lvl}</span>`).join('');
  const retained=D.QM[UI.questRevealId];if(retained&&!list.includes(retained))list.push(retained);
  const selected = list.find(q=>q.id===UI.tab.questSelected)||list[0];UI.tab.questSelected=selected?.id;
  const rowOf = q => {
    const s=st(q),p=UI.questProgress(q),on=q.id===selected?.id;
    return `<button class="qrow ${s} ${q.main?'main':''} ${on?'on':''}" data-do="qselect" data-a="${q.id}" aria-pressed="${on}"><span class="qr-face">${DQ.folkPortrait?.(q.giver,40)||ico(q.main?'star':'quest')}</span><span class="qr-t"><b>${esc(q.name)}</b><small>${esc(q.giver)}</small><span class="qr-objective" data-b="qsummary:${q.id}">${esc(UI.questSummary(q))}</span>${['active','ready'].includes(s)?`<span class="bar"><i data-b="qtotal:${q.id}" style="width:${p.pct}%"></i></span>`:''}</span><span class="state ${s}" data-b="qstate:${q.id}">${{new:'New',locked:'Locked',active:p.pct+'%',ready:'✓ Return',done:'✓ Done'}[s]}</span></button>`;
  };
  const cards = selected ? [selected].map(q=>{
    const s=st(q),p=S().q[q.id],progress=UI.questProgress(q),t=D.TOWN[q.town],sk=q.main&&D.SK[q.unlocks];
    const scene=Object.values(D.STORY_SCENES||{}).find(v=>v.quest===q.id),frame=scene?.frames().find(f=>f.speaker===q.giver);
    const spoken=DQ.questVoice?DQ.questVoice(q):q.say||q.intro||(frame&&(typeof frame.text==='function'?frame.text():frame.text));
    const story=s==='done'?(DQ.questThanks?DQ.questThanks(q):q.thanks||q.blurb):q.blurb;
    const objs=q.obj.map((o,j)=>{const pr=progress.values[j],ok=pr>=o.n;return `<div class="obj ${ok?'ok':''}"><span>${ok?ico('check'):''}${esc(o.label)}${o.ev==='guide'&&!ok&&D.MON[o.key]?` <button class="btn sm obj-go route-icon" data-do="guide" data-a="${o.key}" aria-label="Open field guide" data-tip="text:Open field guide"><span aria-hidden="true">${ico('book')}</span></button>`:''}</span><span class="mono" ${p&&s!=='done'?`data-b="qtxt:${q.id}:${j}"`:''}>${fmt(pr)} / ${fmt(o.n)}</span>${UI.objectiveExtra?UI.objectiveExtra(q,o,j):''}</div>`;}).join('');
    const blockers=s==='locked'?`<div class="reqs" role="note"><span class="k">Before this story begins</span>${DQ.questBlockers(q).map(b=>`<p>${esc(b)}</p>`).join('')}</div>`:'';
    const action=s==='new'?`<button class="btn primary" data-do="qstart" data-a="${q.id}">${DQ.acceptLabel(q.id)}</button>`:s==='ready'&&!(q.choices&&!q.main)?`<button class="btn primary" data-do="qclaim" data-a="${q.id}">Claim reward</button>`:s==='active'&&q.obj[progress.index].ev==='openingwork'?`<button class="btn primary quest-go-words" data-do="questcontinue" data-a="${q.id}" data-tip="text:Continue objective: ${esc(q.obj[progress.index].label)}">${UI.activityIcon(DQ.have('log_normal')>=5?'carpentry':'woodcutting')}<span>${esc((DQ.openingStoolStep&&DQ.openingStoolStep()||{}).title||'Make Peg’s stool')}</span></button>`:s==='active'?`<button class="btn primary route-icon" data-do="questcontinue" data-a="${q.id}" aria-label="Continue objective: ${esc(q.obj[progress.index].label)}" data-tip="text:Continue objective: ${esc(q.obj[progress.index].label)}">${UI.objectiveIcon(q,q.obj[progress.index])}</button>`:'';
    const active = s==='active', top = active||(s==='ready'&&!(q.choices&&!q.main));
    const next = active ? `<div class="quest-next"><span class="k">Next objective</span><b data-b="qsummary:${q.id}">${esc(UI.questSummary(q))}</b></div>` : '';
    const actions = `<div class="quest-actions${top?' quest-active-actions':''}">${next}${action}</div>`;
    return `<section class="panel quest quest-journal ${s} ${q.main?'main':''}" id="q-${q.id}">${q.adventure&&D.ADVENTURES?.[q.adventure]||q.stage?`<div class="journal-kicker"><span class="k">${[q.adventure&&D.ADVENTURES?.[q.adventure]?esc(D.ADVENTURES[q.adventure].name):'',q.stage?`Chapter ${q.stage}`:''].filter(Boolean).join(', ')}</span></div>`:''}<h2>${esc(q.name)}</h2>${top?actions:''}<div class="journal-giver"><button class="quest-face" data-do="folkfrom" data-a="${esc(q.giver)}" aria-label="About ${esc(q.giver)}">${DQ.folkPortrait?.(q.giver,64)||ico('quest')}</button><div><b>${esc(q.giver)}</b><small>${esc(t.name)}</small></div></div><div class="journal-reading"><div class="quest-story" id="quest-story-${q.id}">${spoken&&s!=='done'?`<blockquote class="quest-voice">“${esc(spoken.replace(/^[“”"]|[“”"]$/g,''))}”</blockquote>`:''}${s==='done'||!spoken||!spoken.endsWith(story)?`<p class="blurb">${esc(story)}</p>`:''}</div>${s==='done'&&DQ.questImpact?.(q.id)?`<p class="quest-impact">${esc(DQ.questImpact(q.id))}</p>`:''}${blockers}${s!=='done'&&DQ.questRecParts?.(q).some(r=>!r.ok)?`<div class="quest-rec"><span class="k">Recommended</span>${recChips(q)}</div>`:''}${s==='locked'?'':`<div class="quest-objs">${objs}</div>`}<div class="rewards"><span class="k">${esc(DQ.folkShort(q.giver))} ${s==='done'?'gave you':'will give you'}</span><div class="rws">${sk?`<span class="rw unlockrw">${ico(q.unlocks)}Learn ${esc(sk.name)}</span>`:''}${UI.rewards(DQ.questReward(q))}${DQ.questLeaves(q).map(l=>`<span class="rw" data-tip="text:${esc(l.text)}">${l.ic}${esc(l.name)}</span>`).join('')}</div></div></div>${top?'':actions}</section>`;
  }).join(''):'';
  /* a quest just handed in keeps its card for the reward reveal, but leaves the Current list at once */
  const rows=list.filter(q=>groups[tab](q));
  const sections=[['Main story',rows.filter(q=>q.main)],['Side stories',rows.filter(q=>!q.main)]].filter(([,qs])=>qs.length).map(([label,qs])=>`<h3 class="journal-section">${label} <small>${qs.length}</small></h3>${qs.map(rowOf).join('')}`).join('');
  return `<section class="panel shophead journal-header"><div><h2>Your stories</h2></div><nav class="tabs" aria-label="Quest status">${Object.entries(names).map(([k,n])=>`<button class="tab ${tab===k?'on':''}" data-do="qtab" data-a="${k}" aria-pressed="${tab===k}">${n} <b class="mono">${D.QUESTS.filter(groups[k]).length}</b></button>`).join('')}</nav></section>${list.length?`<div class="qlayout quest-journal-layout"><nav class="qlist" aria-label="${names[tab]} quests">${sections}</nav><div class="qdetail">${cards}</div></div>`:`<section class="panel journal-empty">${DQ.emptyArt ? DQ.emptyArt('scroll', 72) : ''}<h2>${{current:'Nothing on your plate',active:'No stories underway',available:'No new requests here',upcoming:'No upcoming requests',done:'Nothing finished yet'}[tab]}</h2><p class="es-line">${{current:'Nobody needs anything at the moment.',active:'You haven’t promised anybody anything.',available:'There’s nobody at the door.',upcoming:'Nobody has asked yet.',done:'You’re still on the first page.'}[tab]}</p><p>${{current:'People will ask as you level up and visit new places.',active:'Pick a quest from New.',available:'Look under Upcoming to see what opens the next one.',upcoming:'Look round the valley and meet people.',done:'Finished quests are kept here, with what people said.'}[tab]}</p><button class="btn" data-do="qtab" data-a="${tab==='upcoming'?'current':'upcoming'}">${tab==='upcoming'?'Back to current stories':'See upcoming stories'}</button></section>`}`;
};

/* ---------- Character ---------- */
const SLOT_LAYOUT = ['head', 'amulet', 'body', 'shield', 'weapon', 'ring', 'legs', 'ammo'];
const equipCell = slot => {
  /* a staff's ammunition is its runes: the Ammo slot shows how many you hold (20 Nov) */
  if (slot === 'ammo' && !S().ammo.id && DQ.weaponStyle() === 'magic' && D.ITEMS.rune) { const it = D.ITEMS.rune, n = DQ.have('rune'); return `<button class="eq ${n ? '' : 'empty'}" style="--c:${it.col}" data-do="magicrunes" aria-label="Ammo: ${n} Arcane runes. Open Magic runes" data-tip="item:rune">${DQ.itemIco(it)}<b class="mono">${fmtK(n)}</b><small>${DQ.SLOT_NAMES[slot]}</small></button>`; }
  const id = slot === 'ammo' ? S().ammo.id : S().equip[slot];
  if (!id) return `<div class="eq empty" role="img" aria-label="${DQ.SLOT_NAMES[slot]} slot, empty" data-tip="text:${DQ.SLOT_NAMES[slot]} slot (empty)">${ico({ head: 'helm', amulet: 'amulet', weapon: 'sword', body: 'body', shield: 'shield', legs: 'legs', ring: 'ring', ammo: 'arrow_ammo' }[slot])}<small>${DQ.SLOT_NAMES[slot]}</small></div>`;
  const it = D.ITEMS[id];
  return `<button class="eq" style="--c:${it.col}" data-do="unequip" data-a="${slot}" aria-label="${DQ.SLOT_NAMES[slot]}: ${esc(DQ.fullName(id))}. Unequip" data-tip="item:${id}">${DQ.itemIco(it)}${slot === 'ammo' ? `<b class="mono">${fmtK(S().ammo.n)}</b>` : ''}<small>${DQ.wornInscription?.(id)||DQ.SLOT_NAMES[slot]}</small></button>`;
};
/* Shared paper-doll layout: Hero and combat use the same figure, slot order and visual states. */
UI.equipmentDoll = (cell = equipCell) => `<div class="doll paper-doll" role="group" aria-label="Equipment around your hero"><div class="dollc">${UI.heroFigure()}</div>${SLOT_LAYOUT.map(sl => `<div class="ds ds-${sl}">${cell(sl)}</div>`).join('')}</div>`;
/* Backpack and bank: a Show and a Sort dropdown (owner, 6 Dec 2026: "a dropdown filter and order selection ... Rarity,
   value etc"). Show picks the kind of item, with counts; Sort orders by kind, rarity, sale value, amount or name and is
   remembered (settings.packSort), the same for both. Ties fall back to kind, then name. */
const SORTS = [['kind', 'Kind', 'Armour, weapons, food, materials…'], ['rarity', 'Rarity', 'Rarest first'], ['value', 'Value', 'Highest sale price first'], ['amount', 'Amount', 'Biggest stack first'], ['name', 'Name', 'A to Z']];
const sortKey = () => { const k = (S().settings || {}).packSort; return SORTS.some(([id]) => id === k) ? k : 'kind'; };
const sorter = store => { const k = sortKey(), rar = id => DQ.itemRarityTier ? DQ.itemRarityTier(id) : 0, val = id => DQ.sellPrice ? DQ.sellPrice(id) : (D.ITEMS[id].val || 0);
  return k === 'rarity' ? (a, b) => rar(b) - rar(a) || byCat(a, b) : k === 'value' ? (a, b) => val(b) - val(a) || byCat(a, b) : k === 'amount' ? (a, b) => (store[b] || 0) - (store[a] || 0) || byCat(a, b) : k === 'name' ? (a, b) => D.ITEMS[a].name.localeCompare(D.ITEMS[b].name) : byCat; };
UI.storeControls = (store, cur, where) => { const ids = Object.keys(store).filter(id => !DQ.isTool(id));
  const show = Object.entries(CAT).filter(([id]) => id !== 'tool').map(([id, label]) => ({ value: id, label: `${label} (${ids.filter(item => inCat(item, id)).length})` }));
  return `<div class="store-controls">${UI.dropdown({ id: where + '-show', label: 'Show', value: cur, options: show, act: { do: 'storeshow', a: where } })}${UI.dropdown({ id: where + '-sort', label: 'Sort', value: sortKey(), options: SORTS.map(([value, label, tip]) => ({ value, label, tip })), act: { do: 'storesort', a: where } })}</div>`; };
UI.packSorted = () => Object.keys(S().inv).filter(id => !DQ.isTool(id)).sort(sorter(S().inv));
UI.packFilter = 'all'; UI.packQ = '';
UI.packVisible = () => UI.packSorted().filter(id => inCat(id, UI.packFilter) && DQ.fullName(id).toLowerCase().includes(UI.packQ.toLowerCase()));
/* Item cards already provide the complete visible inventory selector. */
UI.inventoryPicker = () => '';
UI.packGrid = () => {
  const ids = UI.packVisible();
  if (!ids.length) return UI.packSorted().length ? UI.emptyState('lens', 'You’ve checked the side pocket as well.', 'No matches.', 'sm') : UI.emptyState('crate', 'Crumbs, and a button off your coat.', 'Your backpack is empty.', 'sm');
  /* the free slots show as empty cells while the whole pack is listed, so the grid shows the backpack's size (owner, 12 Dec 2026: no blank space) */
  const free = ids.length === UI.packSorted().length ? Math.max(0, DQ.packMax() - DQ.packSlots()) : 0;
  return ids.map(id => { const spare = D.ITEMS[id].slot !== 'ammo' && S().equip[D.ITEMS[id].slot] === id; return `<button class="slot ${UI.sel === id && UI.selFrom === 'pack' ? 'sel' : ''}" style="--c:${D.ITEMS[id].col}" data-do="sel" data-a="${id}" data-b="pack" data-tip="item:${id}" aria-label="${esc(DQ.fullName(id))}, ${S().inv[id]} ${spare ? 'spare copies' : 'in backpack'}">${DQ.itemIco(D.ITEMS[id])}<span class="n mono">${fmtK(S().inv[id])}</span>${spare ? '<span class="spare-tag">Spare</span>' : ''}${DQ.gearMark ? DQ.gearMark(id) : ''}${UI.bundleLabel?.(id)||''}</button>`; }).join('') + '<span class="slot-free" aria-hidden="true"></span>'.repeat(free);
};
UI.detail = (id, from) => {
  if (!id || !DQ.have(id)) return `<div class="detail detail-empty">${UI.emptyState('lens', 'Nothing in hand yet.', 'Click an item to see what it does and use it.')}</div>`;
  const it = D.ITEMS[id], n = from === 'bank' ? (S().bank[id] || 0) : (S().inv[id] || 0), can = it.slot ? DQ.canEquip(id) : null;
  const btns = [];
  if (it.slot) btns.push(can.equipped ? '<span class="spare-explanation">Already equipped. This is a spare copy</span>' : `<button class="btn ${can.ok ? 'primary' : ''}" data-do="equip" data-a="${id}" ${can.ok ? '' : `data-tip="text:${esc(can.why)}"`}>Equip ${esc(it.name)}${can.ok ? '' : ' (locked)'}</button>`);
  if (it.heal) btns.push(`<button class="btn" data-do="eat" data-a="${id}">Eat (+${it.heal})</button>`);
  if (DQ.openButtons) btns.push(DQ.openButtons(id, n, from));
  if (from === 'bank') btns.push(`<button class="btn" data-do="withdraw" data-a="${id}" data-b="1">Take 1</button>${n > 1 ? `<button class="btn" data-do="withdraw" data-a="${id}" data-b="10">Take 10</button><button class="btn" data-do="withdraw" data-a="${id}" data-b="all">Take all</button>` : ''}`);
  else btns.push(`<button class="btn" data-do="deposit" data-a="${id}" data-b="all">${esc(UI.actWords('Bank', it.name))}</button>`);
  if (DQ.opensFrom && DQ.opensFrom(id)) { /* worth nothing unopened: Open is the action */ }
  else if (!DQ.sellable(id)) btns.push(`<p class="keepsake-note">${ico('lock')} ${esc(DQ.KEEPSAKE_NOTE)}</p>`);
  else btns.push(`<button class="btn" data-do="sell" data-a="${id}" data-b="1" data-from="${from}">Sell 1 ${UI.money(DQ.sellPrice(id))}</button>${n > 1 ? `<button class="btn" data-do="sell" data-a="${id}" data-b="all" data-from="${from}">Sell all ${UI.money(DQ.sellPrice(id) * n)}</button>` : ''}${n > 2 ? `<button class="btn" data-do="sell" data-a="${id}" data-b="keep1" data-from="${from}">Sell all but 1 ${UI.money(DQ.sellPrice(id) * (n - 1))}</button>` : ''}`);
  return `<div class="detail"><div class="dt-h">${itm(id)}<div><b>${esc(it.name)}</b>${[DQ.buildLine(id), DQ.enchLine(id)].filter(Boolean).map(t => `<small>${esc(t)}</small>`).join('')}<small>${fmt(n)} in ${from === 'bank' ? 'bank' : 'pack'}</small></div></div><div class="btnrow wrap">${btns.join('')}</div>${UI.bundleLinks?.(id)||''}<div class="detail-info">${(DQ.tips && DQ.tips.item ? DQ.tips.item(id).replace(/\. You have [\d,]+/, '').replace(/<div class="tip-made">[^<]*<\/div>/g, '') : '') || `<p class="sm">${UI.itemSub(it) || DQ.cap(it.type)}</p>`}</div></div>`;
};
UI.V.character = () => {
  const s = S(), b = DQ.bonus(), ps = DQ.pstats(), marks = DQ.heroMarks();
  return `<div class="tabs character-mobile-tabs"><button class="tab ${UI.tab.characterPanel === 'equipment' ? '' : 'on'}" data-do="tab" data-a="characterPanel" data-b="pack">Backpack</button><button class="tab ${UI.tab.characterPanel === 'equipment' ? 'on' : ''}" data-do="tab" data-a="characterPanel" data-b="equipment">Equipment</button></div><div class="chargrid character-layout ${UI.tab.characterPanel === 'equipment' ? 'show-equipment' : ''}"><section class="panel paper"><div class="phead"><h2>Equipment</h2></div>
      ${UI.equipmentDoll()}
      <section data-reference="true" class="equipment-stats" id="equipment-stats"><h3 id="equipment-stats-toggle">Gear bonuses</h3>
        <div class="bonuses">${[['Accuracy', b.atk, 'attack'], ['Attack', b.str, 'strength'], ['Defence', b.def, 'defence'], ['Spell power', b.mag, 'magic']].map(([n, v, sk]) => `<div style="--c:${D.SK[sk].col}">${ico(sk)}<span>${n}</span><b class="mono ${v > 0 ? 'up' : v < 0 ? 'down' : 'zero'}">+${v}</b></div>`).join('')}</div>
        <p class="equip-fightline"><span class="nw">${DQ.cap(ps.style)}, max hit <b class="mono">${ps.max}</b></span><span class="nw"><b class="mono">${Math.round(ps.red * 100)}%</b> less damage taken</span> <button class="linkish" data-do="go" data-a="combat">${ico('attack')}Fight</button></p>
      </section>
      <section data-reference="true" class="equipment-appearance" id="equipment-appearance"><h3 id="equipment-appearance-toggle" data-tip="text:Capes at skill 30, 60 and 99; medals at Hero 10, 25, 50 and 75">Appearance &amp; sharing</h3>${marks.length ? `<div class="fig-marks">${marks.map(mark => `<span class="fig-mark" data-tip="text:${esc(mark.sub)}">${ico(mark.ic)}${esc(mark.t)}</span>`).join('')}</div>` : ''}<button class="btn sm" data-do="share">${ico('star')}Share hero</button></section></section>
    <div class="col"><section class="panel"><div class="phead"><h2>Backpack</h2><span><small class="mono" data-b="packn" data-tip="text:Backpack slots used. When it is full, the rest goes to the bank"></small> <button class="btn sm" data-do="go" data-a="bank">${ico('bank')}Open bank (${Object.keys(S().bank).length})</button> <button class="btn sm" data-do="depositall">Bank all</button> ${DQ.spareSale ? `<button class="btn sm" data-do="sellspare" ${DQ.spareSale().quantity ? 'data-tip="text:Sell junk, gear worse than you wear and extra copies. You see the list first."' : 'disabled data-tip="text:Nothing spare: no junk, worse gear or extra copies."'}>Sell spare</button>` : `<button class="btn sm" data-do="sellall" ${DQ.junkSale().quantity ? '' : 'disabled'}>Sell junk</button>`}</span></div><div class="filtbar">${UI.storeControls(s.inv, UI.packFilter, 'pack')}<input id="packq" class="search" data-in="packq" placeholder="Search backpack" value="${esc(UI.packQ)}" aria-label="Search backpack"></div>${UI.inventoryPicker('pack')}<div class="slots" id="packgrid">${UI.packGrid()}</div></section>
    <section class="panel" id="detailbox">${UI.detail(UI.sel, UI.selFrom)}</section></div></div>`;
};

/* ---------- Bank ---------- */
const bankIds = () => Object.keys(S().bank).filter(id => !DQ.isTool(id) && inCat(id, UI.bankFilter) && DQ.fullName(id).toLowerCase().includes(UI.bankQ.toLowerCase())).sort(sorter(S().bank));
UI.bankGrid = () => { const ids = bankIds(); return ids.length ? ids.map(id => `<button class="slot ${UI.sel === id && UI.selFrom === 'bank' ? 'sel' : ''}" style="--c:${D.ITEMS[id].col}" data-do="sel" data-a="${id}" data-b="bank" data-tip="item:${id}" aria-label="${esc(DQ.fullName(id))}, ${S().bank[id]} in bank">${DQ.itemIco(D.ITEMS[id])}<span class="n mono">${fmtK(S().bank[id])}</span>${DQ.gearMark ? DQ.gearMark(id) : ''}${UI.bundleLabel?.(id)||''}</button>`).join('') : (Object.keys(S().bank).length ? UI.emptyState('lens', 'You’ve had it all out and put it back.', 'Nothing matches that filter.') : UI.emptyState('cobweb', 'There’s a spider in the corner. That’s all.', 'Your bank is empty. Anything your pack can’t hold comes here.')); };
UI.V.bank = () => `<section class="panel shophead"><div><h2>Bank</h2><small class="dim">Tasks take from here too</small></div><button class="btn" data-do="depositall">${ico('bank')}Deposit backpack</button></section>
  <div class="chargrid bank-layout"><section class="panel"><div class="phead bank-filters">${UI.storeControls(S().bank, UI.bankFilter, 'bank')}<input id="bankq" class="search" data-in="bankq" placeholder="Search" value="${esc(UI.bankQ)}" aria-label="Search bank"></div>${UI.inventoryPicker('bank')}<div class="slots big" id="bankgrid">${UI.bankGrid()}</div></section>
  <section class="panel" id="detailbox">${UI.detail(UI.sel, UI.selFrom)}</section></div>`;

/* ---------- Achievements ---------- */
UI.V.achievements = () => {
  const f = UI.achFilter || 'todo', done = D.ACH.filter(a => S().ach[a.id]).length;
  const list = D.ACH.filter(a => f === 'all' || (f === 'done' ? S().ach[a.id] : !S().ach[a.id])).sort((a, b) => (!!S().ach[b.id] - !!S().ach[a.id]) || (Math.min(1, b.val() / b.goal) - Math.min(1, a.val() / a.goal)));
  const cut = false, shown = cut ? list.slice(0, 12) : list;
  return `<section class="panel shophead"><div><h2>${done} of ${D.ACH.length} earned</h2></div><div class="tabs">${[['all', 'All'], ['todo', 'In progress'], ['done', 'Earned']].map(([k, n]) => `<button class="tab ${f === k ? 'on' : ''}" data-do="achfilter" data-a="${k}">${n}</button>`).join('')}</div></section>
    <div class="achgrid">${shown.map(a => { const v = Math.min(a.goal, a.val() || 0), ok = !!S().ach[a.id]; return `<div class="ach ${ok ? 'ok' : ''}"><span class="ai">${ico(ok ? a.ic : a.ic)}</span><div><b>${a.name}</b><small>${a.desc}</small><span class="bar"><i style="width:${v / a.goal * 100}%"></i></span><small class="ach-foot"><span>${ok ? 'Earned' : `${fmtK(v)} of ${fmtK(a.goal)}`}</span><span>${ico('coin')}${fmt(a.coins)}</span></small></div></div>`; }).join('') || (f === 'done' ? UI.emptyState('shelf', 'A shelf, dusted and waiting.', 'Achievements you earn are kept here.') : UI.emptyState('shelf', 'The shelf’s starting to bend.', 'You’ve earned every achievement.'))}</div>${cut ? `<div class="btnrow" style="justify-content:center;margin-top:12px"><button class="btn" data-do="achall">Show all ${list.length} in progress</button></div>` : ''}`;
};

/* ---------- Settings ---------- */
const tog = (k, label, sub) => `<button class="tog ${(k === 'unlockReveals' ? !(S().settings[k] === false && S().settings.unlockRevealsChosen) : S().settings[k]) ? 'on' : ''}" data-do="set" data-a="${k}"><span class="sw"></span><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span></button>`;
const slider = (k, label) => `<label class="slide"><span>${label}</span><input type="range" min="0" max="100" value="${Math.round(S().settings[k] * 100)}" data-in="${k}" aria-label="${label}"><b class="mono">${Math.round(S().settings[k] * 100)}%</b></label>`;
UI.V.settings = () => {
  const s = S().settings;
  return `<div class="setgrid"><section class="panel"><div class="phead"><h2>Audio</h2></div><div class="stack">${tog('muted', 'Mute everything', 'Shortcut: M')}${slider('masterVol', 'Master volume')}${tog('sfx', 'Sound effects')}${slider('vol', 'Effects volume')}${tog('music', 'Ambient music', 'A slow tune for each town')}${slider('musicVol', 'Music volume')}${tog('ambience', 'Nature ambience', 'Wind, birds, water and fire for each town')}${slider('ambVol', 'Ambience volume')}
      <div><div class="k" style="margin-bottom:6px">Task sounds</div><div class="seg">${[['off', 'Off'], ['calm', 'Calm'], ['varied', 'Varied']].map(([k, n]) => `<button class="${s.taskSounds === k ? 'on' : ''}" data-do="tasksound" data-a="${k}">${n}</button>`).join('')}</div><small class="dim">How often finished tasks make a sound.</small></div></div></section>
    <section class="panel"><div class="phead"><h2>Interface</h2></div><div class="stack">${tog('notify', 'Important alerts')}${tog('unlockReveals', 'Full-screen moments for new systems', 'They’re always in the bell as well.')}${tog('tips', 'Tooltips')}${tog('reduceFx', 'Reduce effects', 'Turns off click ripples, particles and bouncy animations')}
      <label class="nameedit"><span class="k">Hero name</span><input id="heroname" data-in="name" maxlength="20" value="${esc(S().name)}"></label></div></section>
    <section class="panel"><div class="phead"><h2>Gameplay</h2></div><div class="stack">${tog('autoEat', 'Eat automatically in combat', `Eats at ${s.eatAt}% health. Change it on the Combat page.`)}${tog('autoRestock', 'Restock while you’re away', 'When work runs out of something, you buy more from any town you’ve reached, for a tenth of your coins at most. If it isn’t sold, you go and get a batch yourself, then carry on.') }<p class="sm dim">You can close the game at any time. Your current task, your crops, animals and workers keep going while you are away, and you get a summary when you come back. ${DQ.offlinePolicy()}</p></div></section>
    <section class="panel"><div class="phead"><h2>Save data</h2><small class="mono">Autosaves every 10s</small></div><div class="stack"><div class="btnrow wrap"><button class="btn" data-do="export">${ico('save')}Export save</button><button class="btn" data-do="import">Import save</button><button class="btn" data-do="savenow">Save now</button></div>
      <button class="btn danger" data-do="newgame">Erase and start a new game</button></div></section>
    <section class="panel"><div class="phead"><h2>Shortcuts</h2></div><dl class="keys">${[['Space', 'Stop or resume your task'], ['M', 'Mute or unmute'], ['1 – 9, 0', 'Home, Fishing … Combat'], ['T', 'Map'], ['S', 'Shop'], ['Q', 'Quests'], ['F', 'Farm'], ['H', 'Cottage'], ['C', 'Backpack'], ['B', 'Bank'], ['Esc', 'Close dialogs']].map(([k, d]) => `<dt><kbd>${k}</kbd></dt><dd>${d}</dd>`).join('')}</dl></section>
    <section class="panel"><div class="phead"><h2>About</h2></div><p class="sm">A game about mending eight towns and finding out who took their bells. Your hero keeps working while you’re away.</p><p class="sm dim">Version 0.4</p></section></div>`;
};

/* ---------- Welcome back ---------- */
function welcome(sum, gap) {
  DQ.holdNotes = true;
  const body = UI.welcomeBody ? UI.welcomeBody(sum, gap) : `<p>${DQ.offlinePolicy()}</p>`;
  /* the biggest news is the main button and a pale Carry on stands beside it; with no news Carry on is the way on (owner,
     22 Dec 2026). Decisions keep: they stay in Activity, never expire and are never counted as missed. */
  const news = UI.returnNews ? UI.returnNews() : null;
  const dialog = DQ.modal({ title: 'Welcome back', wide: true, body, actions: news ? [{ label: 'Carry on' }, { label: news.label, primary: true, fn: () => { DQ.closeModal(); news.fn(); } }] : [{ label: 'Carry on', primary: true, role: 'commit' }] });
  dialog.classList.add('welcome-digest');
}

/* ---------- Actions ---------- */
const refresh = () => { if(UI.view==='combat'&&UI.updateEncounter){UI.updateEncounter();return;} if (UI._rt) return; UI._rt = setTimeout(() => { UI._rt = 0; if(UI.view==='combat'&&UI.updateEncounter)UI.updateEncounter();else UI.render(false); }, 120); };
UI.refresh = refresh;
const DO = {
  achall: () => { UI.achAll = true; UI.render(false); },
  noop: () => {}, go: a => DQ.go(a),
  taskmap: town => { UI.mapSel = town; DQ.go('map'); },
  lockedmore: key => { (UI.lockedOpen = UI.lockedOpen || {})[key] = !UI.lockedOpen[key]; UI.render(false); },
  taskselect: (kind, id, el) => { UI.taskChoice[el.dataset.page] = id; UI.render(false); if (innerWidth <= 700) document.querySelector(kind === 'fight' ? '.encounter-controls' : '.activity-stage')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  act: (a, b) => { DQ.startAct(a, b); },
  stop: () => DQ.stopAct(),
  resume: () => { const l = S().lastAct; if (l) DQ.startAct(l.kind, l.id); },
  mute: () => { DQ.audioInit(); DQ.setMuted(!S().settings.muted); },
  tab: (a, b) => { if (UI.tab[a] !== b) DQ.sfx('page'); UI.tab[a] = b; UI.render(false); },
  readyonly: a => { UI.tab[a + 'ready'] = !UI.tab[a + 'ready']; UI.render(false); },
  style: (a, b) => { if (a === 'melee' || a === 'ranged' || a === 'magic') { S().style[a] = b; UI.render(false); } },
  autoeat: () => {
    const on = S().settings.autoEat = !S().settings.autoEat;
    if (UI.view !== 'combat') return UI.render(false);
    for (const button of document.querySelectorAll('#view [data-do="autoeat"], .modal [data-do="autoeat"]')) {
      button.classList.toggle('on', on);
      button.setAttribute('aria-pressed', on);
      if (button.closest('.combat-supplies')) button.lastChild.textContent = `Auto-eat ${on ? 'on' : 'off'}`;
    }
  },
  eatat: a => { S().settings.eatAt = +a; UI.render(false); },
  eat: a => { DQ.eat(a); UI.upd(); },
  spell: a => { S().spell = a; S().spellOn = true; DQ.save(); UI.render(false); },
  spelltoggle: () => { S().spellOn = !DQ.spellOn(); DQ.save(); UI.render(false); },
  qstart: a => {
    const q = D.QM[a]; if (!q || DQ.questState(q) !== 'new') return;
    DQ.startQuest(a);
    if (DQ.questState(q) !== 'active' && DQ.questState(q) !== 'ready') { UI.render(false); return; }
    if (DQ.toast) DQ.toast(`Accepted: ${q.name}. It is now under Current.`);
    if (!D.QUESTS.some(q => DQ.questState(q) === 'new')) {
      UI.questTab = 'active'; UI.tab.questSelected = a;
      if (UI.view !== 'quests') return DQ.go('quests');
    }
    if (UI.view === 'quests') UI.render(false);
  }, /* Keep batch acceptance available; open the accepted quest once the list is exhausted. */
  qclaim: (a, choice) => { DQ.claimQuest(a, choice); if (UI.view === 'quests') { UI.questTab = null; UI.render(false); } },
  qtab: a => { UI.questTab = a; UI.render(false); },
  questcontinue: id => {
    const q = D.QM[id], objective = DQ.unfinishedObjective(q);
    if (!objective) return UI.DO.openquest(id);
    const target = ['kill', 'boss'].includes(objective.ev) && D.MON[objective.key];
    if (target) {
      UI.returnTo = { page: 'quests', label: q.name };
      if (DQ.isAnimal?.(target.id) && DQ.skillUnlocked('hunting')) {
        UI.routeSource = null;
        return UI.DO.huntground(target.id);
      }
      UI.routeSource = { kind: 'fight', page: 'combat', id: target.id, town: target.town, name: target.name, quest: id };
      UI.taskChoice.combat = target.id;
      return UI.view === 'combat' ? UI.render(false) : DQ.go('combat');
    }
    const page = DQ.objPage(q, objective);
    if (page === 'combat' && D.MON[objective.key]) UI.taskChoice.combat = objective.key;
    if (page === 'map') UI.mapSel = objective.ev === 'visit' ? objective.key : q.town;
    const kind = { catch: 'fish', chop: 'wood', mine: 'mine', thieve: 'thieve' }[objective.ev];
    if (kind && D.NODE[kind + ':' + objective.key]) UI.taskChoice[page] = objective.key;
    const recipe = Object.values(D.RECIPES).find(r => r.skill === page && (r.out[objective.key] || r.evKey === objective.key));
    if (recipe) UI.taskChoice[page] = recipe.id;
    DQ.go(page);
  },
  mapsel: a => { UI.mapSel = a; DQ.sfx('tab'); UI.render(false); },
  travel: a => UI.travelAnim(a),
  shopselect: a => { UI.shopPinned = null; UI.shopSelected[UI.shopTab] = a; UI.render(false); },
  rareselect: a => { UI.tab.rareChoice = a; UI.render(false); },
  shoptab: a => { UI.shopTab = a; UI.render(false); }, shopqty: a => { UI.shopQty = +a; UI.render(false); },
  buy: (id, quantity) => {
    const count = +quantity || UI.shopQty;
    if (quantity && (!Number.isSafeInteger(count) || count < 1 || count > DQ.buyMax(id))) return;
    if (recentPurchase?.id === id && recentPurchase.count === count && performance.now() - recentPurchase.at < 350) return;
    if (DQ.buy(id, count)) {
      recentPurchase = { id, count, at: performance.now() };
      DQ.log(`You buy ${count}× ${D.ITEMS[id].name.toLowerCase()}.`);
      UI.render(false);
    }
  },
  sell: (a, b, el) => {
    const from = el && el.dataset.from, store = from === 'pack' ? S().inv : from === 'bank' ? S().bank : null;
    const available = store ? store[a] || 0 : DQ.have(a), n = Math.min(b === 'all' ? available : b === 'keep1' ? Math.max(0, available - 1) : +b, available); /* keep1: Sell all but 1 (owner, 26 Nov) */
    const coins = DQ.sell(a, n, from, b === 'all' || b === 'keep1');
    if (coins !== undefined) DQ.log(`You sell ${n}× ${DQ.lowItem(DQ.fullName(a))} for ${DQ.nOf(fmt(coins), 'coin')}.`, 'good');
    if (!(store ? store[a] : DQ.have(a)) && UI.sel === a) UI.sel = null;
    UI.render(false);
  },
  sellall: () => {
    const quote = DQ.junkSale();
    if (!quote.quantity) return DQ.toast('There is no junk to sell.');
    const sale = () => {
      const now = DQ.junkSale();
      if (JSON.stringify(now.entries) !== JSON.stringify(quote.entries) || now.coins !== quote.coins) {
        DQ.closeModal();
        UI.DO.sellall();
        return false;
      }
      const coins = DQ.sellJunk();
      DQ.log(`You sell your junk for ${DQ.nOf(fmt(coins), 'coin')}.`, 'good');
      UI.render(false);
    };
    DQ.modal({ title: 'Sell junk', body: `<p>Sell ${DQ.nOf(fmt(quote.quantity), 'item')} for ${DQ.nOf(fmt(quote.coins), 'coin')}.</p>`, actions: [
      { label: 'Cancel' }, { label: `Sell ${DQ.nOf(fmt(quote.quantity), 'item')} for ${DQ.nOf(fmt(quote.coins), 'coin')}`, fn: sale, primary: true }
    ] });
  },
  sel: (a, b) => { UI.sel = a; UI.selFrom = b || 'pack'; DQ.sfx('tab'); $$('.slot.sel').forEach(e => e.classList.remove('sel')); const el = $(`.slot[data-a="${a}"][data-b="${UI.selFrom}"]`); if (el) el.classList.add('sel'); const d = $('#detailbox'); if (d) d.innerHTML = UI.detail(a, UI.selFrom); },
  /* equip, unequip and bank moves sound by the item's material (js/audio.js wraps the moves themselves) */
  equip: a => { const r = DQ.equipItem(a); if (!r.ok) return DQ.toast(r.why, true); DQ.log(`You equip ${DQ.lowItem(DQ.fullName(a))}.`); UI.sel = null; UI.renderHud(); UI.render(false); },
  unequip: a => { if (DQ.unequip(a)) { UI.renderHud(); UI.render(false); } },
  deposit: (a, b) => { DQ.deposit(a, b === 'all' ? S().inv[a] : +b); UI.sel = null; UI.render(false); },
  withdraw: (a, b) => { const r = DQ.withdraw(a, b === 'all' ? S().bank[a] : +b); if (r < 0) DQ.toast('Your backpack is full', true); if (!S().bank[a]) UI.sel = null; UI.render(false); },
  depositall: () => { Object.keys(S().inv).filter(id => !DQ.isTool(id)).forEach(id => DQ.deposit(id, S().inv[id])); UI.sel = null; UI.render(false); },
  bankfilter: a => { UI.bankFilter = a; UI.render(false); },
  packfilter: a => { UI.packFilter = a; UI.render(false); },
  storeshow: (where, v) => { if (where === 'bank') UI.bankFilter = v; else UI.packFilter = v; UI.render(false); },
  storesort: (where, v) => { if (!SORTS.some(([id]) => id === v)) return; S().settings.packSort = v; DQ.save(); UI.render(false); },
  achfilter: a => { UI.achFilter = a; UI.render(false); },
  hidetut: () => { S().tut.hidden = true; UI.render(false); },
  set: a => { const s = S().settings; if (a === 'unlockReveals') { const on = !(s[a] === false && s.unlockRevealsChosen); s[a] = !on; s.unlockRevealsChosen = true; } else s[a] = !s[a]; DQ.audioApply(); DQ.musicRefresh(); UI.renderHud(); UI.render(false); },
  tasksound: a => { S().settings.taskSounds = a; DQ.audioInit(); UI.render(false); },
  savenow: () => { const ok = DQ.save(); DQ.toast(ok ? (DQ.saveLocation() === 'desktop' ? 'Saved on this device' : 'Saved in this browser location') : (DQ.saveHealth || 'Save failed. Save to file before closing.'), !ok); },
  export: () => DQ.modal({ title: 'Export save', wide: true, body: `<p class="sm dim">Keep this text somewhere safe. You can paste it back in on any computer.</p><textarea id="expta" readonly rows="6">${DQ.exportSave()}</textarea>`, actions: [{ label: 'Copy', primary: true, fn: () => { const t = $('#expta'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => DQ.toast('Copied to clipboard')).catch(() => DQ.toast('Press Ctrl+C to copy')); } catch (e) { DQ.toast('Press Ctrl+C to copy'); } return false; } }, { label: 'Close' }] }),
  import: () => DQ.modal({ title: 'Import save', wide: true, body: `<p class="sm dim">Paste an exported save below. This replaces your current game.</p><textarea id="impta" rows="6" placeholder="Paste save text here"></textarea>`, actions: [{ label: 'Load save', primary: true, fn: () => { if (DQ.importSave($('#impta').value)) { DQ.act = null; location.reload(); } else { DQ.fieldError($('#impta'), 'This isn’t an Idlewick save. Paste the whole of it and try again. Your current game hasn’t changed.'); return false; } } }, { label: 'Cancel' }] }),
  newgame: () => DQ.modal({ title: 'Erase everything?', body: '<p>This permanently deletes your hero, items and progress and returns you to the title screen. Export your save first if you might want it back.</p>', actions: [{ label: 'Erase and restart', primary: true, role: 'danger', fn: () => { DQ.act = null; DQ.eraseSave(); DQ.paused = true; location.reload(); } }, { label: 'Keep playing' }] }),
};
UI.DO = DO;
UI.DO.qselect = a => { UI.tab.questSelected = a; UI.render(false); };
DO.choose = (a, b, button) => {
  const group = button.closest('.choice-buttons');
  group.querySelectorAll('button').forEach(el => { el.classList.toggle('on', el === button); el.setAttribute('aria-pressed', String(el === button)); });
  button.dispatchEvent(new Event('change', { bubbles: true }));
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-do]'); if (!t || t.disabled) return;
  if (t.classList.contains('card')) DQ.flash(t, 'bump');
  DQ.audioInit(); const f = DO[t.dataset.do]; if (f) f(t.dataset.a, t.dataset.b, t);
});
document.addEventListener('keydown', e => { const t = e.target.closest && e.target.closest('[data-do][tabindex]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset && t.dataset.in; if (!k) return;
  if (k === 'vol' || k === 'musicVol' || k === 'masterVol' || k === 'ambVol') { S().settings[k] = t.value / 100; DQ.audioInit(); DQ.audioApply(); t.nextElementSibling.textContent = t.value + '%'; if (k === 'vol') DQ.sfx('coin'); }
  else if (k === 'packq') { UI.packQ = t.value; const g = $('#packgrid'); if (g) g.innerHTML = UI.packGrid(); }
  else if (k === 'bankq') { UI.bankQ = t.value; const g = $('#bankgrid'); if (g) g.innerHTML = UI.bankGrid(); }
  else if (k === 'name') { S().name = t.value.trim().slice(0, 20) || 'Adventurer'; UI.renderHud(); }
});
document.addEventListener('change', e => {
  const t = e.target, input = t.dataset && t.dataset.in;
  if (input === 'vol') DQ.sfx('coin');
  if (input === 'page') DQ.go(t.value);
  if (input === 'travel-town') UI.DO.mapsel(t.value);
  if (input === 'shop-item') { UI.shopSelected[UI.shopTab] = t.value; UI.render(false); }
  if (input === 'shop-quantity') UI.DO.shopqty(t.value);
  if (input === 'rare-choice') { UI.tab.rareChoice = t.value; UI.render(false); }
  if (input === 'task-choice') { UI.taskChoice[t.dataset.a] = t.value; UI.render(false); }
  if (input === 'eat-threshold') UI.DO.eatat(t.value);
  if (input === 'town-project') { UI.tab.projectChoice = t.value; UI.render(false); }
  if (input === 'combat-spell') UI.DO.spell(t.value);
  if (input === 'potion-choice') { UI.tab.potionChoice = t.value; UI.render(false); }
  if (input === 'itemfilter') UI.DO[t.dataset.a](t.value);
  if (input === 'inventory-item') { if (t.value) UI.DO.sel(t.value, t.dataset.a); else UI.DO.desel(); }
  if (input === 'quest-choice') { UI.tab.questSelected = t.value; UI.render(false); }
  if (input === 'mastery-skill') { UI.tab.masterySkill = t.value; UI.render(false); }
  if (input === 'research-choice') { UI.tab.researchChoice = t.value; UI.render(false); }
  if (input === 'farm-seed') UI.DO.seed(t.value);
  if (input === 'house-furniture') { UI.tab.houseFurniture = t.value; UI.render(false); }
  if (input === 'settings-category') { UI.tab.settingsPanel = t.value; UI.render(false); }
  if (input === 'house-room') { UI.tab.houseRoom = t.value; UI.render(false); }
  if (input === 'worker-choice') { UI.tab.workerChoice = t.value; UI.render(false); }
  if (input === 'worker-task') UI.DO.assign(t.dataset.a, t.value);
  if (input === 'pet-choice') { UI.tab.petChoice = t.value; UI.render(false); }
});

/* ---------- Keyboard ---------- */
const KEYS = { m: 'mute', t: 'map', s: 'shop', q: 'quests', c: 'character', b: 'bank', f: 'farming', h: 'house', v: 'projects', g: 'bestiary' };
const NUM = ['overview', 'fishing', 'woodcutting', 'mining', 'thieving', 'cooking', 'smithing', 'crafting', 'magic', 'combat'];
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !DQ.started) return;
  const modal = document.querySelector('.modal');
  if (modal) {
    if (modal.classList.contains('welcome-digest') && e.key === 'Enter' && !e.target.closest('button, a')) {
      e.preventDefault();
      modal.querySelector('.m-act .primary')?.click();
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (k === ' ' && !e.target.closest('button')) { e.preventDefault(); DQ.act ? DQ.stopAct() : DO.resume(); }
  else if (k === 'm') DO.mute();
  else if (KEYS[k]) DQ.go(KEYS[k]);
  else if (/^[0-9]$/.test(k)) DQ.go(NUM[(+k + 9) % 10]);
});

/* ---------- Render and navigation ---------- */
UI.renderPageNotice = () => {
  const view = $('#view'); if (!view) return;
  const old = view.querySelector('.page-notice'); if (old) old.remove();
  const notice = UI.pageNotice;
  /* the Village shows a finished project in its own card; a banner above the scene would push it down */
  /* notices float over the page (Nov 2026, from the player: nothing that appears may move the page); they fade
     on their own after a while and can be dismissed */
  clearTimeout(UI.pageNoticeTimer);
  if (notice && notice.page === UI.view && UI.view !== 'projects') { notice.until = notice.until || Date.now() + 9000; UI.pageNoticeTimer = setTimeout(() => { if (UI.pageNotice === notice) UI.DO.dismissnotice(); }, Math.max(0, notice.until - Date.now())); view.insertAdjacentHTML('afterbegin', `<section class="panel page-notice" role="status"><div class="phead"><h2>${esc(notice.title)}</h2><button class="btn sm" data-do="dismissnotice">Dismiss</button></div><p>${esc(notice.text)}</p></section>`); }
};
UI.DO.dismissnotice = () => { UI.pageNotice = null; UI.renderPageNotice(); };
UI.render = fresh => {
  if (DQ.markNoticesRead) DQ.markNoticesRead(UI.view);
  const focus = document.activeElement, focusKey = focus && focus.dataset ? { do: focus.dataset.do, a: focus.dataset.a, b: focus.dataset.b } : null;
  const focusId = focus && focus.closest('#view') ? focus.id : null;
  const y = scrollY; DQ.hideTip && DQ.hideTip();
  const id = UI.view; let html;
  try {
    if (D.SK[id] && !DQ.skillUnlocked(id)) html = UI.lockedPage(id);
    else if (['fishing', 'woodcutting', 'mining', 'thieving'].includes(id)) html = UI.V.gather(id);
    else if (['cooking', 'smithing', 'crafting'].includes(id)) html = UI.V.recipes(id);
    else html = UI.V[id]();
  } catch (e) { console.error(e); html = `<section class="panel"><h2>Something went wrong</h2><p class="dim">This page could not be drawn. Your progress is safe.</p></section>`; }
  const v = $('#view'); v.innerHTML = html; UI.renderPageNotice();
  [...v.children].forEach((el, i) => el.style.setProperty('--i', i));
  UI.collectProg(); UI.renderLog(); UI.upd(); if (id === 'activity') UI.chart();
  $$('.nav').forEach(n => n.classList.toggle('on', n.dataset.a === id));
  if (UI.after[id]) UI.after[id](); document.body.dataset.page = id; document.body.dataset.hub = UI.hubOf ? UI.hubOf(id).id : 'home'; /* the hub's title-tab colour (css/hearthside.css, Materials by role) */
  if (!fresh && focusId && document.getElementById(focusId)) {
    document.getElementById(focusId).focus({ preventScroll: true });
  } else if (!fresh && focusKey && focusKey.do) {
    const replacement = [...v.querySelectorAll('[data-do]')].find(el => el.dataset.do === focusKey.do && el.dataset.a === focusKey.a && el.dataset.b === focusKey.b);
    if (replacement) replacement.focus({ preventScroll: true });
  }
  scrollTo(0, 0);
};
DQ.go = id => {
  if (!UI.V[id] && !D.SK[id]) return; if (id === UI.view) return;
  UI.view = id; try { location.hash = id; } catch (e) {} DQ.sfx('page'); UI.render(true); DQ.roomRefresh && DQ.roomRefresh(); /* the hearth follows Home at once, not at the next ambience tick */
};
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && (UI.V[h] || D.SK[h]) && h !== UI.view && DQ.started) { UI.view = h; UI.render(true); } });
const THEME = () => { document.body.dataset.town = S().town; };
const sig = () => DQ.foods().map(id => id + DQ.have(id)).join();
let foodSig = '', slow = 0;
UI.init = () => {
  let shownActivity = null;
  DQ.on('act', () => {
    const act = DQ.act;
    if (act) {
      const own = act.fetch ? act.fetch.back : act; S().lastAct = { kind: own.kind, id: own.id };
      const key = act.kind + ':' + act.id;
      if (key !== shownActivity) {
        const node = D.NODE[key];
        const recipe = act.kind === 'recipe' && D.RECIPES[act.id];
        if (node) { UI.taskChoice[node.skill] = act.id; (S().lastPick = S().lastPick || {})[node.skill] = act.id; }
        if (recipe) {
          const group = DQ.recipeGroup(recipe);
          UI.taskChoice[recipe.skill] = act.id; if (recipe.skill === 'exploration') (S().lastPick = S().lastPick || {}).exploration = act.id;
          UI.selectRecipeWorkspace?.(recipe.skill);
          UI.tab[recipe.skill] = group.g;
          UI.tab[recipe.skill + 'sub'] = group.s || null;
          UI.tab[recipe.skill + 'ready'] = false;
          if (recipe.skill === 'magic') UI.tab.magic = 'Runes';
        }
        if (act.kind === 'alch') {
          UI.taskChoice.magic = act.id;
          UI.tab.magic = 'Alchemy';
        }
      }
      shownActivity = key;
    } else shownActivity = null;
    UI.renderHud();
    UI.renderRail();
    if (UI.view === 'combat' && UI.updateEncounter) UI.updateEncounter();
    else UI.render(false);
  });
  DQ.on('ui', () => {
    UI.upd();
    if (DQ.invDirty) { DQ.invDirty = false; const ae = document.activeElement; /* keep typing in a search box undisturbed while loot arrives */ if (ae && (ae.id === 'packq' || ae.id === 'bankq')) { const g = $(ae.id === 'packq' ? '#packgrid' : '#bankgrid'); if (g) g.innerHTML = ae.id === 'packq' ? UI.packGrid() : UI.bankGrid(); } else if (['character', 'bank', 'shop', 'magic', 'cooking', 'smithing', 'crafting'].includes(UI.view)) refresh(); }
    if (UI.view === 'combat') { const s = sig(); if (s !== foodSig) { foodSig = s; const f = $('#foodbox'); if (f) { f.innerHTML = UI.foodChips(); UI.upd(); } } }
    if (UI.view === 'activity' && ++slow % 4 === 0) UI.chart();
  });
  DQ.on('log', UI.renderLog);
  DQ.on('lvl', () => { UI.renderRail(); refresh(); UI.renderHud(); });
  DQ.on('quests', refresh); DQ.on('ach', () => { if (UI.view === 'achievements') refresh(); });
  DQ.on('shop', () => { UI.renderHud(); });
  DQ.on('travelunlock', () => { if (UI.view === 'map') refresh(); });
  DQ.on('travel', () => { THEME(); UI.mapSel = S().town; UI.renderHud(); UI.renderRail(); UI.render(true); DQ.burstAt(innerWidth / 2, innerHeight / 3, D.TOWN[S().town].col, 24); });
  DQ.on('settings', () => { UI.renderHud(); if (UI.view === 'settings') UI.render(false); });
  DQ.on('welcome', welcome);
  /* a number or a call-out finds its own place (owner, 22 Dec 2026). A number belongs to whoever was hit: it rises from their
     head, or from the creature's body where its card hangs over the head, a second one beside the first. Words (the
     companion, an ability, a weapon's trick) are the hero's doing: still lines beside the hero, under their plate.
     Measured once, as each appears. */
  const RISE = 42, liveSplats = [];
  const pageRect = (e, k) => { const r = e.getBoundingClientRect(); return { x: r.left / k, y: r.top / k, w: r.width / k, h: r.height / k }; };
  const placeSplat = (box, el, word) => {
    const stage = box.closest('.encounter-arena'), k = box.offsetWidth ? box.getBoundingClientRect().width / box.offsetWidth : 0; if (!stage || !k) return;
    const w = el.offsetWidth, h = el.offsetHeight, gap = 14, st = pageRect(stage, k), at = pageRect(box, k);
    for (let i = liveSplats.length; i--;) if (!liveSplats[i].el.isConnected) liveSplats.splice(i, 1);
    if (word) { const you = $('#av-you'), hero = you && you.offsetWidth ? pageRect(you, k) : at, used = liveSplats.filter(o => o.word).map(o => o.lane);
      let lane = 0; while (lane < 3 && used.includes(lane)) lane++;
      liveSplats.push({ word, lane, el });
      el.style.left = `${Math.round(Math.max(16 + w / 2, hero.x - st.x - 8 - w / 2))}px`; el.style.top = `${92 + (lane % 4) * (h + 5)}px`; return; }
    let x = at.x + at.w / 2 - w / 2, y = at.y;
    const card = stage.querySelector('.cw-foe'), c = card && card.offsetWidth ? pageRect(card, k) : null;
    if (c && x < c.x + c.w && x + w > c.x - gap && y - RISE - gap < c.y + c.h) y = Math.min(c.y + c.h + RISE + 8, st.y + st.h - h - 6);
    const same = liveSplats.filter(o => o.box === box);
    for (let i = 0, o; i < 3 && (o = same.find(q => x < q.x + q.w + gap && x + w + gap > q.x)); i++) x = box.id === 'sp-foe' ? o.x + o.w + gap : o.x - gap - w; /* away from the other fighter */
    liveSplats.push({ x, w, box, el });
    el.style.left = `${Math.round(x + w / 2 - at.x)}px`; el.style.top = `${Math.round(y - at.y)}px`;
  };
  /* a critical is said with its number ("46 critical"), not as a second line over it */
  let crit = '';
  DQ.on('splat', (side, text, kind, delay) => {
    const box = $(side === 'you' ? '#sp-you' : '#sp-foe'); if (!box || document.hidden) return;
    if (side === 'foe' && /critical$/i.test(String(text))) { crit = String(text).toLowerCase(); setTimeout(() => { crit = ''; }, 0); return; }
    const said = side === 'foe' && /^\d/.test(String(text)) ? crit : ''; if (said) crit = '';
    const impact=Math.max(0,(delay||0)-180)+(DQ.battleTiming?.impact||390),show=()=>{if(!box.isConnected||document.hidden)return;const el=document.createElement('div');/* a blow that lands nothing reads Miss, not a 0 (owner, 20 Dec 2026) */el.className='splat '+kind;el.textContent=/miss/.test(kind||'')&&/^0!?$/.test(String(text))?'Miss':text;const word=!/^[\d+]/.test(el.textContent)&&!/miss/.test(kind||''),host=word&&box.closest('.encounter-arena')||box;if(word)el.classList.add('word');if(said){const w=document.createElement('small');w.textContent=' '+said;el.append(w);}host.appendChild(el);placeSplat(box,el,word);setTimeout(()=>el.remove(),1400);};if(side==='foe')UI.afterImpact(show,impact);else setTimeout(show,impact);
  });
  DQ.on('slain', () => { const foe=$('#av-foe');UI.afterImpact(()=>{if(foe?.isConnected&&!foe.classList.contains('cm-on'))DQ.flash(foe,'slain');},DQ.battleTiming?.impact||390); });
  THEME(); UI.renderHud(); UI.renderRail(); UI.render(true); DQ.frame.add(UI.frame);
};
DQ.on('itemfound',()=>{if(['cooking','smithing','crafting','carpentry','brewery','enchanting','research','projects','magic','bestiary'].includes(UI.view))UI.refresh();});
})();
