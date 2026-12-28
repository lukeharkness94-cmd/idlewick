/* Shipbuilding: the ship screen is the only place a ship is built (owner, 13 Dec 2026: "there is no completed ship to
   simply sail ... building the ship bit by bit on one ship screen"). Each hull's parts are the materials in D.BOATS,
   fitted as they arrive; Carpentry saws the planks, but builds no whole boat. Ships already owned in a save stay moored.
   Cargo racks, deck weapons, strong sails, hired crew and the Loot, Explore and Trade orders went on 25 Dec 2026 (owner:
   "Fold into one choice"): a finished ship reaches the first island of the next class by itself, any trip can turn up
   what exploring did, and what was spent came back (the save check below). The ships you aren't sailing are js/fleet.js. */
(() => {
  const Q = window.DQ, D = Q.data, UI = Q.ui;
  const boatFor = id => D.BOATS.find(([boat]) => boat === id);
  const dockOpen = () => Q.skillUnlocked('sailing') || !!Q.S.towns?.saltmere?.visited;

  const options = item => [item, ...((D.SUBSTITUTE || {})[item] || [])], held = item => options(item).reduce((n, o) => n + Q.have(o), 0);
  function partsFor(id) {
    if (id === 'boat_skiff') return [
      { name: 'Hull', item: 'plank_normal', count: 8 },
      { name: 'Oars', item: 'plank_normal', count: 4 },
      { name: 'Rigging', item: 'string', count: 4 }
    ];
    let planks = 0;
    return Object.entries(boatFor(id)[5]).map(([item, count]) => ({
      name: item.startsWith('plank_') ? (planks++ ? 'Deck' : 'Hull') : item === 'cloth' ? 'Sails' : 'Metal fittings',
      item, count
    }));
  }
  /* each part's layer in the slipway drawing (js/pixel_ships.js) */
  const layerOf = (id, i) => { const p = partsFor(id)[i]; return id === 'boat_skiff' ? ['hull', 'oars', 'rigging'][i] : { Hull: 'hull', Deck: 'deck', Sails: 'sails', 'Metal fittings': 'fittings' }[p.name]; };
  /* the Sailing level a hull needs before its parts can be fitted (owner, 20 Dec 2026: a real requirement, shown
     wherever the ship is; the skiff needs Sailing 1, since finishing it is how Sailing is learned) */
  const needLvl = id => (boatFor(id) || [])[3] || 1;

  Q.fitShipPart = (id, index) => {
    if (!dockOpen() || !boatFor(id) || Q.have(id) || Q.forecasting || Q.sim.on || !Number.isInteger(index)) return false;
    if (Q.lvl('sailing') < needLvl(id)) return false;
    const parts = partsFor(id), part = parts[index];
    if (!part) return false;
    const counts = Q.S.shipyard?.[id] || [];
    const opts = options(part.item), amount = Math.min(part.count - (counts[index] || 0), held(part.item));
    if (amount <= 0) return false;
    const before = JSON.parse(JSON.stringify(Q.S));
    /* the named material first, then what stands in for it (an oiled plank for willow, D.SUBSTITUTE) */
    let left = amount; for (const o of opts) { const n = Math.min(left, Q.have(o)); if (n > 0 && !Q.take(o, n)) { Q.S = before; return false; } left -= n; }
    if (left > 0) { Q.S = before; return false; }
    const yard = Q.S.shipyard ||= {};
    yard[id] = [...counts];
    yard[id][index] = (counts[index] || 0) + amount;
    if (parts.every((p, i) => yard[id][i] >= p.count)) {
      delete yard[id];
      Q.give(id, 1);
    }
    if (Q.save()) return true;
    Q.S = before;
    Q.fxDirty();
    return false;
  };

  const give = Q.give;
  Q.give = (id, n = 1) => {
    if (id === 'shallow_refit' && n > 0 && !Q.itemDiscovered(id)) Q.S.shipRefitVersion = 1;
    return give(id, n);
  };

  const hull = () => boatFor(Q.S.sailingHull) && Q.have(Q.S.sailingHull) ? boatFor(Q.S.sailingHull) : D.BOATS.find(b => b[2] === Q.boatTier());
  const sailingTier = () => hull()?.[2] || 0;
  Q.sailingHullId = () => hull()?.[0] || null;
  Q.sailingHullName = () => hull()?.[1];
  Q.shallowRefitApplies = id => Q.itemDiscovered('shallow_refit') &&
    (hull()?.[0]==='boat_skiff' || !Q.S.shipRefitVersion && D.VOYAGE[id]?.boat===1);
  function dockTransaction(apply) {
    const before = JSON.parse(JSON.stringify(Q.S));
    apply();
    if (Q.save()) return true;
    Q.S = before;
    Q.fxDirty();
    return false;
  }
  /* under the voyages: which ship you sail yourself, and the skiff's shallow keel */
  function harbourServices(id) {
    if (!Q.have(id)) return '';
    const keel = id !== 'boat_skiff' ? '' : Q.itemDiscovered('shallow_refit') ? '<p>She has a shallow keel, so her trips take 15% less time.</p>' :
      '<p>A shallow keel would make her trips 15% quicker. <button class="btn sm" data-do="crossrecipe" data-a="build_shallow_refit">Build the keel in Carpentry</button></p>';
    const launch = hull()?.[0]===id ? '<p>You sail this ship yourself.</p>' : `<p><button class="btn" data-do="yardselect" data-a="${id}" ${Q.act?.kind==='sail'?'disabled data-tip="text:Finish the trip you’re on first"':''}>Sail this ship yourself</button></p>`;
    return launch + keel;
  }
  UI.DO.yardselect = id => {
    if (!boatFor(id) || !Q.have(id) || Q.act?.kind==='sail') return;
    if (dockTransaction(()=>{Q.S.sailingHull=id;})) UI.render(false);
  };
  /* the voyage a ship makes when nothing is said (owner, 13 Dec 2026): the last island the hero took this ship to; before
     any, the nearest. Departures, the queue and time away all read it. */
  const lastTrip = () => { const all = Q.S.shipLast || {}, own = all[hull()?.[0]];
    return own || Object.values(all).filter(o => o && D.VOYAGE[o.id]).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null; };
  Q.voyageDefault = () => { const o = lastTrip(); return { id: o && D.VOYAGE[o.id] ? o.id : D.VOYAGES.filter(v => !v.chart).sort((a, b) => a.lvl - b.lvl)[0].id }; };
  const remember = id => { const ship = hull()?.[0]; if (!ship || !D.VOYAGE[id] || D.VOYAGE[id].event || Q.forecasting || Q.sim.on) return;
    (Q.S.shipLast ||= {})[ship] = { id, at: Date.now() }; };
  /* a ship reaches its own class's islands and the first of the next */
  Q.shipReaches = (tier, v) => tier > 0 && (v.boat <= tier || v === D.VOYAGES.filter(o => o.boat === tier + 1).sort((a, b) => a.lvl - b.lvl)[0]);
  const reach = v => Q.shipReaches(sailingTier(), v);
  Q.canReachIsland = reach;
  const sail = Q.KIND_EXT.sail, oldCheck = sail.check;
  sail.check = id => {
    const v = D.VOYAGE[id], reason = oldCheck(id);
    if (!v || Q.lvl('sailing')<v.lvl) return reason;
    if (!reach(v)) return reason || 'You need a bigger ship for that';
    if (!reason || v.boat <= Q.boatTier()) return reason;
    return v.chart && !Q.itemDiscovered(v.chart) ? 'Complete the required survey first' : '';
  };
  const research = Q.research;
  Q.research = monster => {
    const result = research(monster);
    if (!Q.S.beast.shoreSight?.[monster.id] || result.rank) return result;
    return { ...result, rank:1, next:result.T[1], need:result.T[1]-result.kills };
  };
  /* what one trip in twenty turns up besides the haul: an animal for the field guide, a lost recipe, or a note on the island */
  const ASHORE = .05;
  const returned = sail.done;
  sail.done = a => {
    const v = D.VOYAGE[a.id];
    if (!v || v.event || Q.forecasting) return returned(a);
    const result = returned(a);
    if (Q.chance(ASHORE)) {
      const town = D.TOWNS[Math.min(D.TOWNS.length-1, Math.floor(v.lvl/12))];
      const seen = Q.S.beast.shoreSight ||= {};
      const animal = D.HUNT_GROUND.map(id=>D.MON[id]).find(m=>m.town===town.id && !seen[m.id] && Q.research(m).rank===0);
      const recipe = D.SECRET_RECIPES.find(r=>r.ashore && r.lvl<=Q.lvl('cooking') && !Q.recipeKnown(r.id));
      const notes = Q.S.shoreNotes ||= {};
      const choices = [];
      if (animal) choices.push(()=>{ seen[animal.id]=true; Q.journal('discovery', 'Spotted '+animal.name+' ashore at '+v.name+'. Its sighting is in the field guide.', 'paw'); });
      if (recipe) choices.push(()=>Q.learnRecipe(recipe.id));
      if (!notes[v.id]) choices.push(()=>{ notes[v.id]=true; Q.journal('discovery',v.name+'. '+v.blurb,'book'); });
      if (choices.length) Q.pick(choices)();
    }
    return result;
  };
  /* saves from before 25 Dec 2026: fittings and crew are paid back in full, goods to the bank and wages to the purse */
  const REFUND = { crew: { lookout: 100, broker: 150 }, bars: ['bar_bronze', 'bar_iron', 'bar_steel', 'bar_mithril', 'bar_adamant'],
    fit(boat, key) { const t = boat[2], planks = Object.keys(boat[5]).find(k => k.startsWith('plank_')); return key === 'hold' ? { [planks]: 4 * t } : key === 'arms' ? { [this.bars[t - 1]]: 2 * t } : key === 'sails' ? { cloth: t + 1, string: 2 * t } : {}; } };
  (Q.saveChecks = Q.saveChecks || []).push(st => {
    let back = false;
    for (const [id, got] of Object.entries(st.shipFittings || {})) { const boat = boatFor(id); if (!boat || !got) continue;
      for (const key of ['hold', 'arms', 'sails']) if (got[key]) { back = true; st.bank = st.bank || {}; for (const [k, n] of Object.entries(REFUND.fit(boat, key))) st.bank[k] = (st.bank[k] || 0) + n; } }
    for (const [key, n] of Object.entries(REFUND.crew)) if (st.sailCrew && st.sailCrew[key]) { back = true; st.coins = (st.coins || 0) + n; }
    delete st.shipFittings; delete st.sailCrew; delete st.voyageOrders;
    for (const o of Object.values(st.shipLast || {})) if (o && typeof o === 'object') delete o.mode;
    if (st.stats) { delete st.stats.sailingTradeProfit; delete st.stats.sailingWeaponCargo; }
    if (back && Array.isArray(st.bell) && Q.bellRecord) st.bell.unshift(Q.bellRecord({ kind: 'info', key: 'yardrefund', icon: 'boat', title: 'Your ships are simpler now', text: 'Cargo racks, deck weapons, strong sails and hired crew have gone. What you paid for them is back in your bank and your purse.' }));
  });

  /* ---------- the ship screen, laid out like the forge (owner, 20 Dec 2026): the hulls in a column; the chosen ship large
     on its slipway, each part a shadow until fitted and a button to pick it; beside it the picked part's materials,
     each the route to its source, and one Fit button; under them what the ship needs and opens ---------- */
  const calm = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fittedOf = (id, i) => Q.have(id) ? partsFor(id)[i].count : Q.S.shipyard?.[id]?.[i] || 0;
  const pctOf = (id, i) => fittedOf(id, i) / partsFor(id)[i].count;
  const lvlLine = id => { const need = needLvl(id), now = Q.lvl('sailing');
    return now >= need ? null : `Level ${need}, ${need - now} to go`; };
  const stateOf = id => { if (Q.have(id)) { const out = Q.fleetOut?.().includes(id) && Q.fleetRoute(id).to; return { text: hull()?.[0] === id ? 'You sail this ship' : out ? `Goes to ${D.VOYAGE[out].name}` : 'Moored at Saltmere', ok: true }; }
    const lock = lvlLine(id); if (lock) return { text: lock, ok: false, lock: true };
    const n = partsFor(id).filter((p, i) => fittedOf(id, i) >= p.count).length, started = (Q.S.shipyard?.[id] || []).some(v => v > 0);
    return { text: started ? `${n} of ${partsFor(id).length} parts fitted` : 'Not started' }; };
  const scaleFor = tier => { const z = Q.pixelArt.shipSize ? Q.pixelArt.shipSize(tier) : { w: 60, h: 40 }; 
    /* beside the ship stand the rail, the list of ships and the parts, about 1120 px of the page: where what's left won't hold
       the drawing at 2×, the whole ship shows at 1× (26 Dec 2026; the smallest windows cut her bow and half her parts off) */
    const room = innerWidth / (Q.zoom || 1) - 1120, k = Math.max(2, Math.min(8, Math.floor(Math.min(760 / z.w, 440 / z.h))));
    return room < z.w * k * .85 ? Math.max(1, Math.min(k, Math.floor(room / z.w))) : k; };
  /* the layer's box in the drawing, for its button and its fill (fraction of the whole picture) */
  const boxCache = new Map();
  const boxOf = (cv, key) => { if (boxCache.has(key)) return boxCache.get(key); const x = cv.getContext('2d'), { width: w, height: h } = cv, d = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const b = x1 < 0 ? { x: 0, y: 0, w: 1, h: 1 } : { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h }; boxCache.set(key, b); return b; };
  const UP = { hull: 1, deck: 1, sails: 1 };
  const clipFor = (layer, b, f) => f >= 1 ? 'none' : f <= 0 ? 'inset(0 0 100% 0)' : UP[layer]
    ? `inset(${((b.y + b.h * (1 - f)) * 100).toFixed(2)}% 0 0 0)` : `inset(0 ${((1 - (b.x + b.w * f)) * 100).toFixed(2)}% 0 0)`;
  const shadowUrl = new Map();
  function slipway(id) {
    const [, name, tier, , , , col] = boatFor(id), A = Q.pixelArt, k = scaleFor(tier), parts = partsFor(id), withDeck = parts.some(p => p.name === 'Deck');
    if (!A.shipLayer) { const pic = A.townBoat(tier, col); return `<figure class="yard-slip"><img src="${pic.toDataURL()}" width="${pic.width * 3}" height="${pic.height * 3}" alt="${Q.esc(name)}"></figure>`; }
    const z = A.shipSize(tier), W = z.w * k, H = z.h * k, sel = UI.tab.shipyardPart || 0, b = UI.yardBuild && UI.yardBuild.id === id ? UI.yardBuild : null;
    const layers = parts.map((p, i) => ({ i, p, layer: layerOf(id, i), cv: A.shipLayer(tier, col, layerOf(id, i), withDeck, k) }));
    const skey = `${tier}:${col}:${withDeck}:${k}`;
    if (!shadowUrl.has(skey)) { const c = document.createElement('canvas'); c.width = layers[0].cv.width; c.height = layers[0].cv.height; const x = c.getContext('2d'); for (const L of layers) x.drawImage(L.cv, 0, 0); shadowUrl.set(skey, c.toDataURL()); }
    const cradle = A.shipLayer(tier, col, 'cradle', withDeck, k);
    const img = (src, cls, extra = '') => `<img class="px ${cls}" src="${src}" width="${W}" height="${H}" alt="" draggable="false" ${extra}>`;
    const pics = layers.map(L => { const bx = boxOf(L.cv, skey + L.layer), f = b && b.i === L.i ? b.from : pctOf(id, L.i);
      return img(L.cv.toDataURL(), 'ys-layer', `data-layer="${L.layer}" data-part="${L.i}" style="clip-path:${clipFor(L.layer, bx, f)}"`); }).join('');
    /* bigger parts first, so a small part (oars, rigging) sits on top and keeps its own click */
    const hits = layers.map(L => ({ L, bx: boxOf(L.cv, skey + L.layer) })).sort((x, y) => y.bx.w * y.bx.h - x.bx.w * x.bx.h).map(({ L, bx }) => {
      const p = L.p, f = fittedOf(id, L.i);
      return `<button type="button" class="ys-hit ${sel === L.i ? 'on' : ''}" data-do="yardpart" data-a="${L.i}" aria-pressed="${sel === L.i}" aria-label="${Q.esc(`${p.name}: ${f} of ${p.count} fitted`)}"
        style="left:${(bx.x * 100).toFixed(2)}%;top:${(bx.y * 100).toFixed(2)}%;width:${(bx.w * 100).toFixed(2)}%;height:${(bx.h * 100).toFixed(2)}%"><span>${Q.esc(p.name)}</span></button>`; }).join('');
    const land = Q.districtUrl ? Q.districtUrl('saltmere', 'sail', 'sailing', { yard: true }) : '' /* the harbour with its derrick and its own boat left out */;
    return `<div class="yard-slip ${land ? 'harbour' : ''}" ${b ? 'data-build="1"' : ''}${land ? ` style="--harbour:url('${land}')"` : ''}><div class="ys-pic" style="width:${W}px;height:${H}px">${img(cradle.toDataURL(), 'ys-cradle')}${img(shadowUrl.get(skey), 'ys-shadow')}${pics}${b ? '' : hits}</div></div>`;
  }
  /* the parts card (owner, 21 Dec 2026, polish sweep: "Harbour + checklist"): every part listed at once with its
     material and how much is fitted, the picked one's materials (each the route to its source) and one Fit button */
  function partCard(id) {
    const parts = partsFor(id), sel = Math.min(UI.tab.shipyardPart || 0, parts.length - 1), lock = lvlLine(id), own = Q.have(id), name = boatFor(id)[1];
    const nDone = parts.filter((p, i) => fittedOf(id, i) >= p.count).length;
    const list = parts.map((p, i) => { const f = fittedOf(id, i), done = f >= p.count, it = D.ITEMS[p.item];
      return `<button type="button" class="yard-part ${sel === i ? 'on' : ''} ${done ? 'done' : ''}" data-do="yardpart" data-a="${i}" aria-pressed="${sel === i}">
        <span class="yard-part-pic">${Q.itemIco(it)}</span><span class="yard-part-txt"><b>${Q.esc(p.name)}${done ? ` ${Q.ico ? Q.ico('check') : '✓'}` : ''}</b><small>${p.count} ${Q.esc(p.count === 1 ? it.name.toLowerCase() : (Q.plural || (n => n))(it.name).toLowerCase())}: ${f} / ${p.count} fitted</small></span><span class="bar"><i style="width:${Math.round(f / p.count * 100)}%"></i></span></button>`; }).join('');
    const p = parts[sel], fitted = fittedOf(id, sel), left = p.count - fitted;
    const rows = left ? options(p.item).map((o, j) => { const it = D.ITEMS[o]; if (!it) return ''; const have = Q.have(o), reach = Q.sourceReach ? Q.sourceReach(o) : null;
      if (j && !have && !Q.itemDiscovered?.(o)) return '';
      const st = have >= left ? { ok: true, text: `You have enough (${Q.fmt(have)})` } : { ok: false, text: `Need ${Q.fmt(left - have)} more${have ? ` (${Q.fmt(have)} held)` : ''}` };
      const pic = `<span class="forge-opt-pic">${Q.itemIco(it)}</span>`, txt = `<span class="forge-opt-txt"><b>${Q.esc(it.name)}${j ? ' <small>counts too</small>' : ''}</b><small class="${st.ok ? 'ok' : 'no'}">${Q.esc(st.text)}</small>${have < left && reach && !reach.ok ? `<small>${Q.esc(reach.lock)}</small>` : ''}</span>`;
      const line = reach ? `${it.name}: ${reach.ok ? reach.how + '. Click to go there.' : reach.lock + '.'}` : it.name;
      return reach && reach.ok ? `<button type="button" class="forge-opt nt-go" data-do="route" data-a="${o}" data-tip="text:${Q.esc(line)}" aria-label="${Q.esc(line)}">${pic}${txt}</button>`
        : `<span class="forge-opt" data-tip="text:${Q.esc(line)}">${pic}${txt}</span>`; }).join('') : '';
    const avail = own || lock ? 0 : Math.min(left, held(p.item)), unit = (Q.plural || (n => n))(D.ITEMS[p.item].name).toLowerCase();
    const go = own ? `<span class="yard-done">She’s finished</span>` : !left ? ''
      : `<button type="button" class="btn ${avail ? 'primary' : ''} forge-go" data-do="yardfit" data-a="${id}" data-b="${sel}" ${avail ? '' : 'aria-disabled="true"'}>${lock ? Q.esc(`Needs Sailing ${needLvl(id)}`) : avail ? `Fit ${avail} ${Q.esc(avail === 1 ? D.ITEMS[p.item].name.toLowerCase() : unit)}` : `Fit ${Q.esc(p.name.toLowerCase())}`}</button>`;
    return `<aside class="forge-picker yard-picker" aria-label="Parts"><p class="yard-k">The ${Q.esc(name.toLowerCase())}: ${nDone} of ${parts.length} parts fitted</p><div class="yard-parts">${list}</div>
      ${rows ? `<p class="yard-k">${Q.esc(p.name)}: what it takes</p><div class="forge-opts">${rows}</div>` : ''}${go ? `<div class="yard-fit">${go}</div>` : ''}</aside>`;
  }
  /* where the picked ship sails: each voyage's level, time, a line and its haul (a haul not found yet stays ?) */
  function voyages(sel) {
    const own = Q.have(sel[0]), smallest = v => D.BOATS.map(b => b[2]).find(t => Q.shipReaches(t, v)), list = D.VOYAGES.filter(v => smallest(v) === sel[2]);
    if (!list.length) return `<section class="yard-where"><p class="yard-k">She goes anywhere the caravel does, and on a route of her own she brings back two loads instead of one.</p></section>`;
    const sec = ms => { const s = Math.round(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)}m${s % 60 ? ' ' + (s % 60) + 's' : ''}` : `${s}s`; };
    const cards = list.map(v => `<div class="yard-voy"><span class="yard-voy-txt"><b>${Q.esc(v.name)}</b><small>Sailing ${v.lvl}, ${sec(v.t)}</small></span><span class="yard-loot">${v.loot.map(([k]) => { const it = D.ITEMS[k], seen = !Q.itemDiscovered || Q.itemDiscovered(k);
        return seen ? `<span class="yard-li">${Q.itemIco(it)}</span>` : `<span class="yard-li unk" data-tip="text:Not found yet" aria-label="Not found yet">?</span>`; }).join('')}</span><small class="yard-voy-line">${Q.esc(v.blurb)}</small></div>`).join('');
    return `<section class="yard-where" aria-label="${own ? 'Sails to' : 'Where this ship sails'}"><p class="yard-k">${own ? 'Sails to' : 'Where this ship sails'}</p><div class="yard-voys">${cards}</div></section>`;
  }
  function shipyard() {
    const selected = boatFor(UI.tab.shipyardHull) || D.BOATS.find(([id]) => !Q.have(id)) || D.BOATS[0], id = selected[0], name = selected[1];
    const list = D.BOATS.map(([boat, label, tier, , , , col]) => { const st = stateOf(boat), big = Q.pixelArt.itemBigUrl?.(boat), pic = big ? null : Q.pixelArt.townBoat(tier, col), sc = pic ? Math.max(1, Math.floor(56 / Math.max(pic.width, pic.height))) : 1;
      return `<button type="button" class="forge-kind yard-hull ${id === boat ? 'on' : ''} ${st.lock ? 'locked' : ''}" aria-pressed="${id === boat}" data-do="yardhull" data-a="${boat}">
        <span class="forge-kind-pic"><img class="px" src="${big || pic.toDataURL()}" width="${pic ? pic.width * sc : 64}" height="${pic ? pic.height * sc : 64}" alt=""></span>
        <span><b>${st.lock ? `${Q.ico ? Q.ico('lock') : ''} ` : ''}${Q.esc(label)}</b><small class="${st.ok ? 'ok' : st.lock ? 'no' : ''}">${Q.esc(st.text)}</small></span></button>`; }).join('');
    const lock = lvlLine(id), need = needLvl(id), now = Q.lvl('sailing');
    const gate = lock ? `<div class="yard-gate"><span>${Q.ico ? Q.ico('lock') : ''} ${Q.esc(lock)}</span><span class="bar"><i style="width:${Math.round(Math.min(1, now / need) * 100)}%"></i></span></div>` : '';
    return `<div class="activity-workspace yard-flow"><section class="panel forge-kinds yard-ships" aria-label="Ships"><div class="phead"><h2>Ships</h2></div><div class="forge-kind-list">${list}</div>
        <button class="btn yard-miles" data-do="perktrack" data-a="sailing">Sailing milestones</button></section>
      <section class="panel forge-bench yard-bench" aria-label="Slipway"><div class="phead"><h2>${Q.esc(name)}</h2></div>${gate}
        <div class="forge-main">${slipway(id)}${partCard(id)}</div>
        ${voyages(selected)}${harbourServices(id)}</section></div>`;
  }
  /* the build: the game saves first, then the fitted part fills in over about 3 s with its work sound; a click hurries
     it; calm and reduced motion show it fitted at once. Nothing here is saved. */
  const BUILD_MS = 3000, SOUND = { hull: 'wood', deck: 'wood', oars: 'wood', rigging: 'stitch', sails: 'stitch', fittings: 'anvil' };
  const startBuild = (id, i, from) => { if (calm()) { UI.yardBuild = null; return; }
    const tier = boatFor(id)[2], b = UI.yardBuild = { id, i, from, to: pctOf(id, i), t0: performance.now(), hits: 0, layer: layerOf(id, i), tier };
    Q.frame && Q.frame.add(() => { if (UI.yardBuild !== b) return false; const t = Math.min(1, (performance.now() - b.t0) / BUILD_MS), f = b.from + (b.to - b.from) * t;
      const el = document.querySelector(`.yard-slip .ys-layer[data-part="${i}"]`);
      if (el) { const key = [...boxCache.keys()].find(k => k.endsWith(b.layer) && k.startsWith(tier + ':')); el.style.clipPath = clipFor(b.layer, boxCache.get(key) || { x: 0, y: 0, w: 1, h: 1 }, f); }
      const step = Math.floor(t * 5); if (step > b.hits && t < 1) { b.hits = step; Q.sfx && Q.sfx(SOUND[b.layer] || 'wood'); }
      if (t >= 1) { UI.yardBuild = null; UI.render(false); return false; } return true; }); };
  /* a voyage started by hand, from the queue or on load is where the ship goes next time */
  const start0 = Q.startAct;
  Q.startAct = (kind, id, o) => { const r = start0(kind, id, o); if (r && kind === 'sail') remember(id); return r; };
  const sailing = UI.V.sailing;
  /* the third tab, the ships you aren't sailing (js/fleet.js), opens at Sailing 25 */
  const fleetTab = () => UI.fleetPage && Q.depthSysStep && Q.depthSysStep('sailing', 'fleet');
  UI.V.sailing = () => {
    const step = fleetTab(), fleetOn = !!step && Q.depthSys('sailing', 'fleet'), learned = Q.skillUnlocked('sailing');
    const tab = !Q.boatTier() && !(Q.eventVoyages && Q.eventVoyages().length) || UI.tab.sailingDock === 'yard' || !learned ? 'yard' : UI.tab.sailingDock === 'fleet' && fleetOn ? 'fleet' : 'depart';
    if (tab === 'depart' && !UI.taskChoice.sailing && !(Q.act?.kind === 'sail')) UI.taskChoice.sailing = Q.voyageDefault().id;
    const lock = `disabled data-tip="text:The fleet opens at Sailing ${step ? step.lvl : 25}"`;
    const tabs = [['yard', 'Shipyard'], ['depart', 'Departures'], ...(step && learned ? [['fleet', 'The fleet']] : [])].map(([key, name]) =>
      `<button class="btn ${tab === key ? 'on' : ''}" role="tab" aria-selected="${tab === key}" data-do="sailingdock" data-a="${key}" ${key === 'depart' && !learned ? 'disabled title="Finish the skiff to sail"' : key === 'fleet' && !fleetOn ? lock : ''}>${name}${key === 'fleet' && !fleetOn ? ` <span class="tab-lock">${Q.ico('lock')}Level ${step.lvl}</span>` : ''}</button>`).join('');
    return `<nav class="btnrow sail-tabs" role="tablist" aria-label="Sailing">${tabs}</nav>` + (tab === 'yard' ? shipyard() : tab === 'fleet' ? UI.fleetPage() : sailing());
  };
  const locked = UI.lockedPage;
  UI.lockedPage = sk => sk === 'sailing' && dockOpen() ? shipyard() : locked(sk);
  /* a route to a voyage opens the list it is on */
  if (UI.focusTask) { const f0 = UI.focusTask; UI.focusTask = (p, id, ...r) => { if (p === 'sailing' && D.VOYAGE[id]) UI.tab.sailingDock = 'depart'; return f0(p, id, ...r); }; }
  UI.DO.sailingdock = key => { UI.tab.sailingDock = key; UI.render(false); };
  UI.DO.yardhull = id => { if (UI.yardBuild) UI.yardBuild = null; UI.tab.shipyardHull = id; UI.tab.shipyardPart = 0; Q.sfx && Q.sfx('tab'); UI.render(false); };
  UI.DO.yardpart = i => { if (UI.yardBuild) { UI.yardBuild.t0 = performance.now() - BUILD_MS; return; } UI.tab.shipyardPart = Number(i) || 0; Q.sfx && Q.sfx('tab'); UI.render(false); };
  /* every route to a ship (a quest, a first step, an item's uses, the Sailing unlock) opens its hull here */
  UI.DO.shipyardopen = id => { UI.tab.sailingDock = 'yard'; if (boatFor(id)) UI.tab.shipyardHull = id; if (UI.view === 'sailing') UI.render(false); else Q.go('sailing'); };
  const source0 = Q.sourceOf;
  if (source0) Q.sourceOf = id => boatFor(id) ? { kind: 'ship', id, page: 'sailing', skill: 'sailing', lvl: 1, town: 'saltmere', name: 'the ship screen' } : source0(id);
  const sources0 = Q.sourcesOf;
  if (sources0) Q.sourcesOf = id => boatFor(id) ? [{ pic: Q.ico('boat'), text: 'Build: the ship screen at Saltmere', note: lvlLine(id) || 'Fit the ship’s parts as the materials arrive', ok: dockOpen() && !lvlLine(id) }] : sources0(id);
  const verb0 = Q.findVerb;
  if (verb0) Q.findVerb = id => boatFor(id) ? 'Build' : verb0(id);
  UI.DO.yardfit = (id, index) => { if (UI.yardBuild) { UI.yardBuild.t0 = performance.now() - BUILD_MS; return; } const i = Number(index), lock = lvlLine(id), from = boatFor(id) ? pctOf(id, i) : 0;
    if (lock) { Q.toast && Q.toast(lock, true); return; }
    if (Q.fitShipPart(id, i)) { UI.tab.sailingDock = 'yard'; UI.tab.shipyardHull = id; UI.tab.shipyardPart = i; startBuild(id, i, from); UI.render(false); } };
})();
