/* Idlewick: houses (owner, 13 Dec 2026: "Buy, then collect rent"). One house is for sale in each of the eight towns,
   bought with coins and building materials matched to the town's tier (as js/build_costs.js prices the cottage). A
   house pays a small rent into its strongbox every hour of game time (S.gameTime, so time away counts by the offline
   rules), and the strongbox holds at most 24 hours of rent; one click collects it. Each house pays back its coin price
   in 30 hours of rent; later towns cost more and pay more. Only towns you have reached can be bought in. What a house is
   for (strongroom, guest room or workshop), its two spots for decor and its trophy are js/house_use.js.
   Saved in S.houses = { townId: { at: <bought, real time>, last: <last rent tick, game time>, ... } }; rent is worked out
   from elapsed game time, capped and never negative; unknown towns are dropped on load. A purchase or a collection
   spends and saves together or not at all; nothing here runs in a forecast or a simulation.
   Seen in the town scene (js/town_scene.js draws the plot from extras.house, js/pixel_runtime.js keys the scene on it)
   and on the Town page's Houses tab: the town's own side-on interior (144 x 48, like the cottage's rooms) with the hero
   standing in it at their real size and the strongbox showing how full it is. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
const esc = Q.esc || (s => String(s)), fmt = Q.fmt || (n => String(n));
const HOUR = 3600000, CAP = 24;
/* price (coins and materials) and rent an hour: rent is a thirtieth of the coin price, so each pays back in 30 hours */
const H = (coins, mats, rent, name, line) => ({ cost: { coins, ...mats }, rent, name, line });
D.HOUSES = {
  willowbrook: H(6000, { log_normal: 40, bar_bronze: 10 }, 200, 'Timber cottage', 'Low beams and a good hearth. The door sticks when it’s wet.'),
  mossbarrow: H(9000, { log_oak: 40, bar_bronze: 20 }, 300, 'Farmhouse', 'It smells of bread and hay, and mostly hay.'),
  saltmere: H(15000, { plank_oak: 30, bar_iron: 15 }, 500, 'Harbour cottage', 'A round window facing the boats, and salt on everything.'),
  ironpeak: H(30000, { plank_willow: 30, bar_steel: 15 }, 1000, 'Hold chamber', 'Cut into the rock. It’s warm and dry, and very quiet.'),
  gloomfen: H(54000, { plank_maple: 40, bar_steel: 25 }, 1800, 'Stilt house', 'It stands over the fen on six legs. You can hear the frogs.'),
  emberfall: H(90000, { plank_yew: 30, bar_mithril: 20 }, 3000, 'Basalt house', 'Black stone. The lava keeps the floors warm, so you can go barefoot.'),
  skyreach: H(135000, { plank_magic: 30, bar_mithril: 30 }, 4500, 'Monastery cell', 'A bed, a shelf and a very big window.'),
  hollow: H(210000, { plank_elder: 30, bar_adamant: 20 }, 7000, 'Castle room', 'High ceilings, one draught and somebody else’s gloves.')
};
D.HOUSE_RENT_CAP = CAP;
/* upgrades (owner, 21 Dec 2026, polish sweep decision 23: "House upgrades", "About 10-20M in all", "Small bonuses +
   visible"): three a house, bought in order, costing 1, 1.2 and 1.5 times the house's own price in coins and materials.
   Each adds half the base rent and 8 hours to the strongbox, so they pay back in about 60, 72 and 90 hours of rent, and
   each shows in the room: a rug, a picture on the wall, a hanging lamp. Saved as S.houses[town].up (0 to 3). */
D.HOUSE_UPS = { mult: [1, 1.2, 1.5], rent: .5, hours: 8, names: {
  willowbrook: ['Rag rug', 'Pressed-flower picture', 'Brass lamp'],
  mossbarrow: ['Woven hay rug', 'Harvest sampler', 'Lantern on a hook'],
  saltmere: ['Sailcloth rug', 'Painting of a boat', 'Ship\u2019s lamp'],
  ironpeak: ['Bearskin rug', 'Carved stone plaque', 'Iron chandelier'],
  gloomfen: ['Reed mat', 'Pressed heron feather', 'Marsh-glass lamp'],
  emberfall: ['Fireproof rug', 'Banner of the forge', 'Ember lamp'],
  skyreach: ['Prayer rug', 'Ink painting of the peaks', 'Paper lantern'],
  hollow: ['Old throne-room rug', 'Portrait of nobody', 'Candle wheel']
} };
const GT = () => (S() && +S().gameTime) || 0;
const off = () => Q.forecasting || (Q.sim && Q.sim.on);

/* ---------- the save ---------- */
const clean = st => { const z = st.houses, out = {}, gt = Math.max(0, +st.gameTime || 0);
  if (z && typeof z === 'object' && !Array.isArray(z)) for (const [t, h] of Object.entries(z)) {
    if (!D.HOUSES[t] || !h || typeof h !== 'object') continue;
    const last = Number.isFinite(+h.last) ? Math.min(gt, Math.max(0, +h.last)) : gt;
    out[t] = { at: Number.isFinite(+h.at) && +h.at > 0 ? +h.at : Date.now(), last };
    const up = Math.floor(+h.up); if (up > 0) out[t].up = Math.min(D.HOUSE_UPS.mult.length, up);
    for (const keep of Q.houseFields || []) keep(out[t], h, t, st); } /* js/house_use.js: the purpose, the lodger, the work list, the trophy */
  st.houses = out; };
(Q.saveChecks = Q.saveChecks || []).push(clean);
const Z = () => { const s = S(); if (!s.houses || typeof s.houses !== 'object' || Array.isArray(s.houses)) s.houses = {}; return s.houses; };

/* ---------- rent ---------- */
Q.houseOwned = town => !!(S() && Z()[town]);
Q.houseUp = town => (S() && Z()[town] && Z()[town].up) | 0;
/* the share of its rent a house pays (js/house_use.js: half in a guest room or a workshop) and whether it goes into a strongbox */
Q.houseShare = Q.houseShare || (() => 1);
Q.houseBoxed = Q.houseBoxed || (() => true);
Q.houseFullRent = town => Math.round(((D.HOUSES[town] || {}).rent || 0) * (1 + D.HOUSE_UPS.rent * Q.houseUp(town)));
Q.houseRent = town => Math.round(Q.houseFullRent(town) * Q.houseShare(town));
Q.houseCap = town => CAP + D.HOUSE_UPS.hours * Q.houseUp(town);
Q.houseBoxMax = town => Q.houseCap(town) * Q.houseRent(town);
/* whole hours of rent waiting, 0 to 24, from game time; never negative */
Q.houseHours = (town, gt = GT()) => { const h = S() && Z()[town]; if (!h || !Q.houseBoxed(town)) return 0; return Math.min(Q.houseCap(town), Math.floor(Math.max(0, gt - h.last) / HOUR)); };
Q.houseBox = town => Q.houseHours(town) * Q.houseRent(town);
Q.houseFull = town => Q.houseOwned(town) && Q.houseHours(town) >= Q.houseCap(town);
/* game time to the next coin drop (0 when the strongbox is full) */
Q.houseNextIn = town => { const h = S() && Z()[town]; if (!h || Q.houseFull(town)) return 0; return HOUR - (Math.max(0, GT() - h.last) % HOUR); };
Q.housesOwned = () => D.TOWNS.map(t => t.id).filter(Q.houseOwned);
Q.housesWaiting = () => Q.housesOwned().reduce((n, t) => n + Q.houseBox(t), 0);
Q.housesRentHour = () => Q.housesOwned().reduce((n, t) => n + Q.houseRent(t), 0);

/* ---------- buying and collecting: spend (or pay) and save together, or not at all ---------- */
const commit = (before, msg) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast(msg, true); return false; } return true; };
Q.houseWhy = town => { const h = D.HOUSES[town]; if (off()) return 'Not in a forecast.'; if (!h) return 'There is no house there.';
  if (Q.houseOwned(town)) return 'You own it already.';
  if (!(Q.townUnlocked ? Q.townUnlocked(town) : (S().towns || {})[town])) return `Reach ${D.TOWN[town].name} first.`;
  return Q.buildReason ? Q.buildReason(h.cost) : (S().coins < h.cost.coins ? `You need ${fmt(h.cost.coins - S().coins)} more coins.` : ''); };
Q.houseBuy = town => { const why = Q.houseWhy(town); if (why) { if (!off() && Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), cost = D.HOUSES[town].cost;
  for (const [k, n] of Object.entries(cost)) { if (!n) continue; if (k === 'coins') S().coins -= n; else Q.take(k, n); }
  Z()[town] = { at: Date.now(), last: GT() };
  if (!commit(before, 'The purchase could not be saved, so nothing was spent.')) return false;
  if (Q.sfx) Q.sfx('quest'); if (Q.log) Q.log(`You buy the ${D.HOUSES[town].name.toLowerCase()} in ${D.TOWN[town].name}. Rent starts now.`, 'good');
  Q.invDirty = true; if (Q.sceneDirty) Q.sceneDirty(); if (Q.emit) Q.emit('house'); return true; };
/* pays what the strongbox holds; a part hour carries on, unless the box was full (then the clock starts again now) */
Q.houseCollect = town => { if (off() || !Q.houseOwned(town)) return 0; const n = Q.houseHours(town), coins = n * Q.houseRent(town); if (!coins) return 0;
  const before = JSON.parse(JSON.stringify(S())), h = Z()[town];
  h.last = n >= Q.houseCap(town) ? GT() : h.last + n * HOUR; if (Q.addCoins) Q.addCoins(coins); else S().coins += coins;
  if (!commit(before, 'That could not be saved, so the rent stays in the strongbox.')) return 0;
  if (Q.sfx) Q.sfx('coin'); if (Q.emit) Q.emit('house'); return coins; };

/* ---------- upgrades: the rent waiting is paid out first, then the upgrade is spent and saved together ---------- */
Q.houseUpNext = town => { const n = Q.houseUp(town); return n < D.HOUSE_UPS.mult.length ? n : -1; };
Q.houseUpName = (town, i) => ((D.HOUSE_UPS.names[town] || [])[i]) || `Upgrade ${i + 1}`;
Q.houseUpCost = (town, i = Q.houseUpNext(town)) => { const h = D.HOUSES[town]; if (!h || i < 0) return null; const m = D.HOUSE_UPS.mult[i], out = {};
  for (const [k, n] of Object.entries(h.cost)) out[k] = Math.round(n * m); return out; };
Q.houseUpWhy = town => { if (off()) return 'Not in a forecast.'; if (!Q.houseOwned(town)) return 'Buy the house first.'; const i = Q.houseUpNext(town); if (i < 0) return 'Every upgrade is done.';
  const cost = Q.houseUpCost(town, i); return Q.buildReason ? Q.buildReason(cost) : (S().coins < cost.coins ? `You need ${fmt(cost.coins - S().coins)} more coins.` : ''); };
Q.houseUpgrade = town => { const why = Q.houseUpWhy(town); if (why) { if (!off() && Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), h = Z()[town], n = Q.houseHours(town), i = Q.houseUpNext(town), cost = Q.houseUpCost(town, i);
  if (n) { const paid = n * Q.houseRent(town); h.last = n >= Q.houseCap(town) ? GT() : h.last + n * HOUR; if (Q.addCoins) Q.addCoins(paid); else S().coins += paid; }
  for (const [k, c] of Object.entries(cost)) { if (!c) continue; if (k === 'coins') S().coins -= c; else Q.take(k, c); }
  h.up = i + 1;
  if (!commit(before, 'The upgrade could not be saved, so nothing was spent.')) return false;
  if (Q.sfx) Q.sfx('quest'); if (Q.log) Q.log(`${Q.houseUpName(town, i)} for the ${D.HOUSES[town].name.toLowerCase()} in ${D.TOWN[town].name}. Rent is now ${fmt(Q.houseRent(town))} an hour.`, 'good');
  Q.invDirty = true; if (Q.emit) Q.emit('house'); return true; };

/* ---------- the Town menu's dot: a strongbox that is full is something to do now ---------- */
const targets0 = Q.actionTargets;
if (targets0) Q.actionTargets = page => page === 'houses' ? (S() ? Q.housesOwned().filter(Q.houseFull).map(id => ({ page, id, kind: 'rent' })) : []) : targets0(page);

const A = Q.pixelArt; if (!A || !UI.V || typeof document === 'undefined' || !document.createElement('canvas').getContext) return;
/* ================= the pictures ================= */
const RW = 144, RH = 48, HERO_X = 54, FEET = 45, BOX = { x: 98, y: 30 };
const rooms = {}, boxes = {};
/* each town's interior (144 x 48, side-on like the cottage's rooms) with the upgrades it has: painted by hand in
   js/hand_rooms_3.js (A.ROOMS.house) at four art pixels to a room pixel, enlarged once for the scale it is shown at */
A.houseRoomUrl = (town, k = 1, up = Q.houseUp(town)) => { const H3 = A.ROOMS && A.ROOMS.house, g = H3 && H3.room(town, up); if (!g) return ''; const K = A.fineK ? A.fineK(k) : 1, ck = town + '@' + K + ':' + up; if (rooms[ck]) return rooms[ck]; const t0 = performance.now();
  const c = A.ROOMS.canvas(g, RW * K, RH * K), u = c.toDataURL(); if (K > 1) { if (A.setLogical) A.setLogical(u, RW, RH); if (A.fineNote) A.fineNote({ what: 'house-room', key: town, k: K, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); }
  return (rooms[ck] = u); };
/* the strongbox, its lid thrown back, coins up to the brim and over it as it fills (0 to 4) */
A.houseBoxUrl = (lvl, k = 1) => { const H3 = A.ROOMS && A.ROOMS.house; if (!H3) return ''; const K = A.fineK ? A.fineK(k) : 1, ck = lvl + '@' + K; if (boxes[ck]) return boxes[ck];
  const u = A.ROOMS.canvas(H3.box(lvl), 16 * K, 16 * K).toDataURL(); if (K > 1 && A.setLogical) A.setLogical(u, 16, 16); return (boxes[ck] = u); };
/* how full the strongbox looks: 0 empty, then a quarter at a time */
Q.houseBoxLevel = town => { const n = Q.houseHours(town); return n <= 0 ? 0 : Math.min(4, Math.ceil(n / Q.houseCap(town) * 4)); };
/* the house from the street, for its 64 px card: the same drawing as the town scene's plot (js/town_scene.js) */
const fronts = {};
A.houseFrontUrl = (town, owned) => { const key = town + (owned ? ':own' : ':sale'); if (fronts[key]) return fronts[key]; if (!A.townBuilding || !A.houseLook || !A.townAt) return '';
  const b = A.townAt(1, () => A.townBuilding(A.houseLook(town, owned))), c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const w = b.c.lw || b.c.width, h = b.c.lh || b.c.height; x.drawImage(b.c, Math.round((64 - w) / 2), Math.max(0, 62 - h), w, h);
  return (fronts[key] = c.toDataURL()); };

/* ================= the Houses tab (Town) ================= */
const reached = t => !!(Q.townUnlocked ? Q.townUnlocked(t) : (S().towns || {})[t]);
const pickTown = () => { const ids = D.TOWNS.map(t => t.id); if (!ids.includes(UI.tab.houseTown)) UI.tab.houseTown = ids.find(Q.houseFull) || (ids.includes(S().town) ? S().town : ids[0]); return UI.tab.houseTown; };
/* the room's scale: 6 (one hand-drawn 72 x 96 hero art pixel every 2 page px), 3 on short or narrower windows */
const sceneK = () => { const m = window.matchMedia, h = document.documentElement.classList; return h.contains('short') || h.contains('lw-1600') ? 3 : 6; };
Q.houseSceneK = sceneK;
const look = () => (S() && S().look) || {};
UI.houseScene = town => { const rk = sceneK(), f = rk / 3, M = A.fineK ? A.fineK(f) : 1, owned = Q.houseOwned(town), lvl = owned ? Q.houseBoxLevel(town) : 0;
  const hero = Q.heroFineUrl ? Q.heroFineUrl(look(), 'front', 0, null, M) : ''; const h = D.HOUSES[town];
  const says = !owned ? '' : Q.houseBoxed(town) ? `: the strongbox is ${['empty', 'a quarter full', 'half full', 'nearly full', 'full'][lvl]}` : UI.houseSceneSays ? UI.houseSceneSays(town) : '';
  return `<div class="house-scene" style="--hk:${rk}" role="group" aria-label="Inside the ${esc(h.name.toLowerCase())}${esc(says)}">
    <img class="pxa hs-bg" src="${A.houseRoomUrl(town, rk)}" width="${RW}" height="${RH}" alt="" draggable="false">
    ${hero ? `<img class="pxa hs-hero" src="${hero}" style="--x:${HERO_X};--y:${FEET - 32}" alt="" draggable="false">` : ''}
    ${owned && Q.houseBoxed(town) ? `<img class="pxa hs-box" data-lvl="${lvl}" src="${A.houseBoxUrl(lvl, rk)}" style="--x:${BOX.x};--y:${BOX.y}" alt="" draggable="false">` : ''}${owned && UI.houseSceneMore ? UI.houseSceneMore(town, rk) : ''}</div>`; };
const rowState = t => { if (!reached(t)) return `Reach ${esc(D.TOWN[t].name)}`; if (!Q.houseOwned(t)) return `For sale at ${fmt(D.HOUSES[t].cost.coins)} coins`;
  return Q.houseFull(t) ? 'Strongbox full' : UI.houseRowSays && UI.houseRowSays(t) || `${fmt(Q.houseRent(t))} coins an hour`; };
/* the upgrades under the rent: each one done, then the next with its needs and one button */
const upHtml = t => { const n = Q.houseUp(t), i = Q.houseUpNext(t), all = D.HOUSE_UPS.mult.length, base = (D.HOUSES[t] || {}).rent || 0;
  const done = Array.from({ length: n }, (_, k) => `<li class="hu-done">${esc(Q.houseUpName(t, k))}</li>`).join('');
  if (i < 0) return `<div class="house-ups"><small class="k">Upgrades ${n} / ${all}</small><ul class="hu-list">${done}</ul></div>`;
  const cost = Q.houseUpCost(t, i), why = Q.houseUpWhy(t), add = Math.round(base * D.HOUSE_UPS.rent * Q.houseShare(t));
  return `<div class="house-ups"><small class="k">Upgrades ${n} / ${all}</small>${done ? `<ul class="hu-list">${done}</ul>` : ''}
    <p class="hu-next"><b>${esc(Q.houseUpName(t, i))}</b>: rent +${fmt(add)} an hour${Q.houseBoxed(t) ? `, strongbox +${D.HOUSE_UPS.hours} hours` : ''}.</p>
    ${UI.buildMats ? `<div class="build-needs">${UI.buildMats(cost)}</div>` : ''}
    <div class="btnrow">${why ? `<small class="hc-why">${esc(why)}</small>` : ''}<button class="btn" data-do="houseup" data-a="${t}" ${why ? 'disabled' : ''}>Add ${esc(Q.houseUpName(t, i).toLowerCase())} for ${UI.money ? UI.money(cost.coins) : fmt(cost.coins)}</button></div></div>`; };
/* what an owned house shows under its picture: the rent and its strongbox, then the upgrades and the safe
   (js/house_safes.js); js/house_use.js puts its purpose and decor around these */
UI.houseRentHtml = cur => { const tip = `text:The strongbox holds ${Q.houseCap(cur)} hours of rent. Rent comes in by the hour, also while you are away.`;
  return `<div class="hc-rent"><span class="hc-fig" data-tip="${esc(tip)}">${Q.ico ? Q.ico('coin') : ''}<b>${fmt(Q.houseRent(cur))}</b> coins an hour</span>
      <span class="hc-fig" data-tip="${esc(tip)}">Strongbox <b class="mono" data-b="housebox:${cur}">${fmt(Q.houseBox(cur))} / ${fmt(Q.houseBoxMax(cur))}</b></span>
      <button class="btn primary" data-do="houserent" data-a="${cur}" data-b="houseget:${cur}" ${Q.houseBox(cur) ? '' : 'disabled'}>Collect</button></div>`; };
UI.houseUpsHtml = upHtml;
UI.houseBody = UI.houseBody || (t => UI.houseRentHtml(t) + upHtml(t) + (UI.houseSafeHtml ? UI.houseSafeHtml(t) : ''));
UI.V.houses = () => { const cur = pickTown();
  const rows = D.TOWNS.map(T => { const t = T.id, on = t === cur, own = Q.houseOwned(t), ok = reached(t);
    return `<button class="hroom houses-row ${on ? 'on' : ''} ${own ? 'owned' : ''} ${Q.houseFull(t) ? 'full' : ''}" data-do="housepick" data-a="${t}" aria-pressed="${on}"><span class="hr-art"><img class="pxa ${ok ? '' : 'sil'}" src="${A.houseFrontUrl(t, own)}" width="64" height="64" alt="" draggable="false"></span><b>${esc(T.name)}</b><small>${rowState(t)}</small></button>`; }).join('');
  const h = D.HOUSES[cur], own = Q.houseOwned(cur), ok = reached(cur), why = own ? '' : Q.houseWhy(cur);
  const tip = `text:The strongbox holds ${Q.houseCap(cur)} hours of rent. Rent comes in by the hour, also while you are away.`;
  const body = own ? UI.houseBody(cur)
    : `<div class="hc-rent"><span class="hc-fig" data-tip="${esc(tip)}">${Q.ico ? Q.ico('coin') : ''}Rent <b>${fmt(h.rent)}</b> coins an hour</span></div>
      ${UI.buildMats ? `<div class="build-needs">${UI.buildMats(h.cost)}</div>` : ''}
      <div class="btnrow"><button class="btn" data-do="housebuy" data-a="${cur}" ${why ? 'disabled' : ''}>Buy for ${UI.money ? UI.money(h.cost.coins) : fmt(h.cost.coins)}</button>${why ? `<small class="hc-why">${esc(why)}</small>` : ''}</div>`;
  return `<div class="houses-layout"><nav class="panel houses-list" aria-label="Houses"><div class="phead"><h2>Houses</h2></div><div class="houses-rows">${rows}</div></nav>
    <section class="panel house-card ${own ? 'owned' : ''}"><div class="phead"><div><small class="k">${esc(D.TOWN[cur].name)}${own ? ', yours' : ok ? ', for sale' : ''}</small><h2>${esc(h.name)}</h2></div></div>
      <p class="hc-line">${esc(h.line)}</p>${UI.houseScene(cur)}${body}</section></div>`; };
/* the strongbox's figure and Collect follow the game clock without a redraw */
UI.B = UI.B || {};
UI.B.housebox = (e, t) => { if (S()) UI.set ? UI.set(e, `${fmt(Q.houseBox(t))} / ${fmt(Q.houseBoxMax(t))}`) : (e.textContent = `${fmt(Q.houseBox(t))} / ${fmt(Q.houseBoxMax(t))}`);
  const img = e.closest('.house-card') && e.closest('.house-card').querySelector('.hs-box'), lvl = Q.houseBoxLevel(t); if (img && +img.dataset.lvl !== lvl) { img.dataset.lvl = lvl; img.src = A.houseBoxUrl(lvl, sceneK()); } };
UI.B.houseget = (e, t) => { const on = Q.houseBox(t) > 0; if (e.disabled === on) e.disabled = !on; };
UI.DO = UI.DO || {};
UI.DO.housepick = t => { if (!D.HOUSES[t]) return; UI.tab.houseTown = t; if (Q.sfx) Q.sfx('page'); if (UI.view === 'houses') UI.render(false); else Q.go('houses'); };
UI.DO.housebuy = t => { if (Q.houseBuy(t)) { if (UI.renderHud) UI.renderHud(); UI.render(false); } };
UI.DO.houseup = t => { if (Q.houseUpgrade(t)) { if (UI.renderHud) UI.renderHud(); UI.render(false); } };
UI.DO.houserent = t => { const n = Q.houseCollect(t); if (n) { if (Q.log) Q.log(`You collect ${fmt(n)} coins of rent in ${D.TOWN[t].name}.`, 'good'); if (UI.renderHud) UI.renderHud(); UI.render(false); } };
/* a menu dot opens the house whose strongbox is full */
const open0 = UI.openMenuAction; if (open0) UI.openMenuAction = target => { if (target && target.page === 'houses' && D.HOUSES[target.id]) UI.tab.houseTown = target.id; return open0(target); };

/* ================= the hotspot on the Village's town scene ================= */
const panel0 = UI.projectsPanel;
if (panel0) UI.projectsPanel = (...a) => { const html = panel0(...a), town = S().town, at = html.indexOf('<div class="village-scene">'); if (at < 0 || !D.HOUSES[town] || !A.housePlot) return html;
  const W = A.SCENE_W || 640, Hh = A.SCENE_H || 360, b = A.housePlot(town), own = Q.houseOwned(town), h = D.HOUSES[town], full = Q.houseFull(town);
  const label = own ? `Your ${h.name.toLowerCase()}${Q.houseBox(town) ? `: ${fmt(Q.houseBox(town))} coins of rent waiting` : ''}` : `${h.name} for sale`;
  const spot = `<button class="site-spot house-spot ${own ? 'owned' : ''} ${full ? 'full' : ''}" style="left:${(b.x / W * 100).toFixed(3)}%;top:${(b.y / Hh * 100).toFixed(3)}%;width:${(b.w / W * 100).toFixed(3)}%;height:${(b.h / Hh * 100).toFixed(3)}%" data-do="housepick" data-a="${town}" aria-label="${esc(label)}" data-tip="text:${esc(label)}"></button>`;
  /* after the scene picture, so the walkers' canvas (put right after the picture) stays under it like the site signs */
  let end = at + '<div class="village-scene">'.length; const im = html.indexOf('<img', end); if (im >= 0 && im < html.indexOf('</div>', end)) end = html.indexOf('>', im) + 1;
  return html.slice(0, end) + spot + html.slice(end); };

/* ================= Welcome back: one line when rent is waiting ================= */
const wb0 = UI.welcomeBody;
if (wb0) UI.welcomeBody = (...a) => { const html = wb0(...a), n = Q.housesWaiting(); if (!n) return html; const k = Q.housesOwned().filter(t => Q.houseBox(t) > 0).length;
  const line = `<p class="wb-status wb-rent">${fmt(n)} coins of rent waiting in ${k === 1 ? 'your strongbox' : `${k} strongboxes`}.</p>`;
  const i = html.lastIndexOf('</div>'); return i < 0 ? html + line : html.slice(0, i) + line + html.slice(i); };
})();
