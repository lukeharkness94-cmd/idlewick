/* Shipbuilding: the ship screen is the only place a ship is built (owner, 13 Dec 2026: "there is no completed ship to
   simply sail ... building the ship bit by bit on one ship screen"). Each hull's parts are the materials in D.BOATS,
   fitted as they arrive; Carpentry saws the planks and makes the fittings, but builds no whole boat. Ships already
   owned in a save stay moored. */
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
  Q.shipLevel = needLvl;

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

  const chart = [
    ['Gull Coast', ['gull_rock','reed_inlet']], ['Kelp Coast',['kelp_isle']],
    ['Smugglers’ Waters',['smugglers_cay']], ['Amber Shoals',['amber_shoals']],
    ['Coral Sea',['coral_reach','spice_atoll']], ['Storm Coast',['storm_spire','cloud_shoal']],
    ['Sunken Crown',['sunken_crown']], ['World’s Edge',['worlds_edge']]
  ];
  const coast = id => chart.findIndex(([,ports])=>ports.includes(id));
  function fittingLevel(id, key) {
    return (boatFor(id)[2]-1)*20 + {hold:5, arms:10, sails:15}[key];
  }
  const gear = {
    hold: { name:'Cargo racks', effect:'Carry twice as many bales on trade runs.' },
    arms: { name:'Deck weapons', effect:'A looting run brings one extra unit of its main cargo.' },
    sails: { name:'Strong sails', effect:'Reach farther cloth markets and the first harbour of the next hull class.' }
  };
  const crew = {
    lookout: { town:'willowbrook', name:'Withy Green lookout', cost:100, effect:'Double the chance to discover a recipe on exploration voyages.' },
    broker: { town:'saltmere', name:'Saltmere broker', cost:150, effect:'Earn one extra coin per bale sold.' }
  };
  const hull = () => boatFor(Q.S.sailingHull) && Q.have(Q.S.sailingHull) ? boatFor(Q.S.sailingHull) : D.BOATS.find(b => b[2] === Q.boatTier());
  const sailingTier = () => hull()?.[2] || 0;
  Q.sailingHullName = () => hull()?.[1];
  Q.shallowRefitApplies = id => Q.itemDiscovered('shallow_refit') &&
    (hull()?.[0]==='boat_skiff' || !Q.S.shipRefitVersion && D.VOYAGE[id]?.boat===1);
  const fittings = id => Q.S.shipFittings?.[id] || {};
  const onCrew = key => !!Q.S.sailCrew?.[key];

  function fittingCost(id, key) {
    const boat = boatFor(id), planks = Object.keys(boat[5]).find(k => k.startsWith('plank_'));
    if (key === 'hold') return { [planks]: 4 * boat[2] };
    if (key === 'arms') return { [(['bar_bronze','bar_iron','bar_steel','bar_mithril','bar_adamant'])[boat[2]-1]]: 2 * boat[2] };
    return { cloth: boat[2] + 1, string: 2 * boat[2] };
  }
  function dockTransaction(apply) {
    const before = JSON.parse(JSON.stringify(Q.S));
    apply();
    if (Q.save()) return true;
    Q.S = before;
    Q.fxDirty();
    return false;
  }
  function buyFitting(id, key) {
    if (!dockOpen() || !boatFor(id) || !Q.have(id) || !Object.hasOwn(gear,key) || fittings(id)[key]) return false;
    const cost = fittingCost(id,key);
    if (Q.lvl('sailing') < fittingLevel(id,key) || Object.entries(cost).some(([k,n]) => Q.have(k)<n)) return false;
    return dockTransaction(() => {
      for (const [k,n] of Object.entries(cost)) Q.take(k,n);
      const fleet = Q.S.shipFittings ||= {};
      (fleet[id] ||= {})[key] = true;
    });
  }
  function changeCrew(key, hire) {
    const job = crew[key];
    if (!job || !dockOpen() || !hull() || onCrew(key) === hire) return false;
    if (hire && (!Q.townUnlocked(job.town) || Q.S.coins < job.cost)) return false;
    return dockTransaction(() => {
      const roster = Q.S.sailCrew ||= {};
      if (hire) { Q.S.coins -= job.cost; roster[key] = true; } else delete roster[key];
    });
  }
  function harbourServices(id) {
    if (!Q.have(id)) return '';
    const keel = id === 'boat_skiff' ? Q.itemDiscovered('shallow_refit') ? '<p>Shallow keel fitted: voyages take 15% less base time.</p>' :
      '<p>Shallow keel: 15% shorter voyages <button class="btn sm" data-do="crossrecipe" data-a="build_shallow_refit">Build at the workshop</button></p>' : '';
    const upgrades = Object.entries(gear).map(([key,g]) => {
      const owned = fittings(id)[key], cost = fittingCost(id,key);
      const price = Object.entries(cost).map(([k,n]) => UI.needTile(k,n,Q.have(k))).join('');
      const level = fittingLevel(id,key);
      const ready = Q.lvl('sailing') >= level && Object.entries(cost).every(([k,n])=>Q.have(k)>=n);
      return `<p><b>${g.name}</b>: ${g.effect} ${owned ? 'Fitted' : `<span class="yard-cost needs">${price}</span><button class="btn sm" data-do="yardupgrade" data-a="${id}" data-b="${key}" ${ready?'':'disabled'}>Fit (Sailing ${level})</button>`}</p>`;
    }).join('');
    const hands = Object.entries(crew).filter(([,job])=>Q.townUnlocked(job.town)).map(([key,job]) =>
      `<p><b>${job.name}</b>: ${job.effect} <button class="btn sm" data-do="yardcrew" data-a="${key}" data-b="${onCrew(key)?'dismiss':'hire'}" ${!onCrew(key)&&Q.S.coins<job.cost?'disabled':''}>${onCrew(key)?'Dismiss':'Hire for '+job.cost+' coins'}</button></p>`).join('');
    const launch = hull()?.[0]===id ? 'Selected for departure' : `<button class="btn" data-do="yardselect" data-a="${id}" ${Q.act?.kind==='sail'?'disabled':''}>Use this ship</button>`;
    return `<p>${launch}</p><h3>Fittings</h3>${keel}${upgrades}<h3>Crew</h3>${hands}`;
  }
  UI.DO.yardselect = id => {
    if (!boatFor(id) || !Q.have(id) || Q.act?.kind==='sail') return;
    if (dockTransaction(()=>{Q.S.sailingHull=id;})) UI.render(false);
  };
  UI.DO.yardupgrade = (id,key) => { if (buyFitting(id,key)) UI.render(false); };
  UI.DO.yardcrew = (key,mode) => { if (changeCrew(key,mode==='hire')) UI.render(false); };

  const modes = { loot:'Loot', explore:'Explore', trade:'Trade' };
  /* the default order (owner, 13 Dec 2026): the last order the hero gave this ship, type and destination; before any,
     a trading run to the nearest island. Departures, the queue and time away all read it. An island's own standing
     order (Q.S.voyageOrders) still wins. */
  const lastOrder = () => { const all = Q.S.shipLast || {}, own = all[hull()?.[0]];
    return own || Object.values(all).filter(o => o && D.VOYAGE[o.id]).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null; };
  const nearest = () => D.VOYAGES.filter(v => !v.chart).sort((a, b) => coast(a.id) - coast(b.id) || a.lvl - b.lvl)[0];
  Q.voyageDefault = () => { const o = lastOrder();
    return { id: o && D.VOYAGE[o.id] ? o.id : nearest().id, mode: o && Object.hasOwn(modes, o.mode) ? o.mode : 'trade' }; };
  const modeFor = id => Q.S.voyageOrders?.[id] || Q.voyageDefault().mode;
  const remember = (id, mode) => { const ship = hull()?.[0]; if (!ship || !D.VOYAGE[id] || Q.forecasting || Q.sim.on) return;
    (Q.S.shipLast ||= {})[ship] = { id, mode: mode || modeFor(id), at: Date.now() }; };
  const reach = v => {
    const tier = sailingTier();
    return v.boat <= tier || (fittings(hull()?.[0]).sails && v === D.VOYAGES.filter(other=>other.boat===tier+1).sort((a,b)=>a.lvl-b.lvl)[0]);
  };
  Q.canReachIsland = reach;
  const sail = Q.KIND_EXT.sail, oldCheck = sail.check;
  sail.check = id => {
    const v = D.VOYAGE[id], reason = oldCheck(id);
    if (!v || Q.lvl('sailing')<v.lvl) return reason;
    if (!reach(v)) return reason || 'Choose a larger ship or fit strong sails';
    if (!reason || v.boat <= Q.boatTier()) return reason;
    return v.chart && !Q.itemDiscovered(v.chart) ? 'Complete the required survey first' : '';
  };
  // The permanent shallow-water refit is fitted to the skiff. Retain the fleet's
  // existing sheltered-route bonus for saves that already owned the fitting.
  const prices = id => 10 + D.VOYAGES.findIndex(v=>v.id===id)%5;
  function cargoQuote(v) {
    const range = sailingTier() + (fittings(hull()?.[0]).sails ? 2 : 0);
    const origins = D.VOYAGES.filter(other=>other!==v && Math.abs(coast(other.id)-coast(v.id))<=range && !sail.check(other.id)).sort((a,b)=>prices(a.id)-prices(b.id));
    const source = origins[0];
    if (!source) return null;
    const buy = prices(source.id), sell = prices(v.id) + Number(onCrew('broker'));
    const capacity = sailingTier() * (fittings(hull()?.[0]).hold ? 2 : 1);
    return { source, buy, sell, bales:Math.min(capacity,Math.floor(Q.S.coins/buy)) };
  }
  const research = Q.research;
  Q.research = monster => {
    const result = research(monster);
    if (!Q.S.beast.shoreSight?.[monster.id] || result.rank) return result;
    return { ...result, rank:1, next:result.T[1], need:result.T[1]-result.kills };
  };
  const firstAction = UI.skillFirstAction;
  UI.skillFirstAction = (sk,kind,choice) => {
    const extra = firstAction(sk,kind,choice);
    if (sk!=='sailing' || !D.VOYAGE[choice.id]) return extra;
    const id = choice.id, mode = modeFor(id), quote = cargoQuote(D.VOYAGE[id]);
    const price = quote && quote.sell>quote.buy ?
      `Buy cloth at ${Q.esc(quote.source.name)} for ${quote.buy} coins per bale. Sell here for ${quote.sell}. Load up to ${quote.bales}.` :
      'There’s no profitable cloth run from here yet.';
    const info = mode==='trade' ? price : mode==='explore' ? 'Look for wildlife, local accounts and lost cooking recipes. Finds go into your field guide, Journal or recipe book.' : 'Bring home local materials. A rare local find can also turn up.';
    const buttons = Object.entries(modes).map(([key,label])=>`<button class="btn sm ${key===mode?'on':''}" aria-pressed="${key===mode}" data-do="voyagemode" data-a="${id}" data-b="${key}" ${Q.act?.kind==='sail'&&Q.act.id===id?'disabled':''}>${label}</button>`).join('');
    return `<div><p>${Q.esc(chart[coast(id)]?.[0] || choice.name)}, ${Q.esc(hull()?.[1] || 'Skiff')}</p><nav class="btnrow">${buttons}</nav><p>${info}</p></div>`+extra;
  };
  UI.DO.voyagemode = (id,mode) => {
    if (!D.VOYAGE[id] || !Object.hasOwn(modes,mode) || sail.check(id) || Q.act?.kind==='sail'&&Q.act.id===id) return;
    if (dockTransaction(()=>{(Q.S.voyageOrders ||= {})[id]=mode; remember(id, mode);})) UI.render(false);
  };
  const returned = sail.done;
  sail.done = a => {
    const v = D.VOYAGE[a.id];
    if (!v || Q.forecasting) return returned(a);
    const mode = modeFor(v.id), quote = mode==='trade' && cargoQuote(v);
    const result = returned(a);
    if (mode==='trade' && quote && quote.sell>quote.buy && quote.bales>0) {
      // Both legs settle together. Only net proceeds belong in the away earnings summary.
      const profit = quote.bales * (quote.sell - quote.buy);
      Q.addCoins(profit);
      Q.S.stats.sailingTradeProfit = (Q.S.stats.sailingTradeProfit || 0) + profit;
    } else if (mode==='loot' && fittings(hull()?.[0]).arms) {
      const item = Q.voyageLoot(v.id)[0]?.[0];
      if (item) {
        Q.grant(item,1);
        Q.S.stats.sailingWeaponCargo = (Q.S.stats.sailingWeaponCargo || 0) + 1;
      }
    } else if (mode==='explore' && Q.chance(onCrew('lookout') ? .10 : .05)) {
      const town = D.TOWNS[Math.min(D.TOWNS.length-1, Math.floor(v.lvl/12))];
      const seen = Q.S.beast.shoreSight ||= {};
      const animal = D.HUNT_GROUND.map(id=>D.MON[id]).find(m=>m.town===town.id && !seen[m.id] && Q.research(m).rank===0);
      const recipe = D.SECRET_RECIPES.find(r=>r.skill==='cooking' && r.event && r.lvl<=Q.lvl('cooking') && !Q.recipeKnown(r.id));
      const notes = Q.S.shoreNotes ||= {};
      const choices = [];
      if (animal) choices.push(()=>{ seen[animal.id]=true; Q.journal('discovery', 'Spotted '+animal.name+' ashore at '+v.name+'. Its sighting is in the field guide.', 'paw'); });
      if (recipe) choices.push(()=>Q.learnRecipe(recipe.id));
      if (!notes[v.id]) choices.push(()=>{ notes[v.id]=true; Q.journal('discovery',v.name+'. '+v.blurb,'book'); });
      if (choices.length) Q.pick(choices)();

    }
    return result;
  };

  /* ---------- the ship screen, laid out like the forge (owner, 20 Dec 2026): the hulls in a column; the chosen ship large
     on its slipway, each part a shadow until fitted and a button to pick it; beside it the picked part's materials,
     each the route to its source, and one Fit button; under them what the ship needs and opens ---------- */
  const calm = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fittedOf = (id, i) => Q.have(id) ? partsFor(id)[i].count : Q.S.shipyard?.[id]?.[i] || 0;
  const pctOf = (id, i) => fittedOf(id, i) / partsFor(id)[i].count;
  const hullName = id => (boatFor(id) || [])[1] || 'Ship';
  const lvlLine = id => { const need = needLvl(id), now = Q.lvl('sailing');
    return now >= need ? null : `Needs Sailing ${need}, ${need - now} to go`; };
  const stateOf = id => { if (Q.have(id)) return { text: 'Moored at Saltmere', ok: true };
    const lock = lvlLine(id); if (lock) return { text: lock, ok: false, lock: true };
    const n = partsFor(id).filter((p, i) => fittedOf(id, i) >= p.count).length, started = (Q.S.shipyard?.[id] || []).some(v => v > 0);
    return { text: started ? `${n} of ${partsFor(id).length} parts fitted` : 'Not started' }; };
  const scaleFor = tier => { const z = Q.pixelArt.shipSize ? Q.pixelArt.shipSize(tier) : { w: 60, h: 40 }; return Math.max(2, Math.min(8, Math.floor(Math.min(760 / z.w, 440 / z.h)))); };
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
    const go = own ? `<span class="yard-done">Moored at Saltmere</span>` : !left ? ''
      : `<button type="button" class="btn ${avail ? 'primary' : ''} forge-go" data-do="yardfit" data-a="${id}" data-b="${sel}" ${avail ? '' : 'aria-disabled="true"'}>${lock ? Q.esc(`Needs Sailing ${needLvl(id)}`) : avail ? `Fit ${avail} ${Q.esc(avail === 1 ? D.ITEMS[p.item].name.toLowerCase() : unit)}` : `Fit ${Q.esc(p.name.toLowerCase())}`}</button>`;
    return `<aside class="forge-picker yard-picker" aria-label="Parts"><p class="yard-k">The ${Q.esc(name.toLowerCase())}: ${nDone} of ${parts.length} parts fitted</p><div class="yard-parts">${list}</div>
      ${rows ? `<p class="yard-k">${Q.esc(p.name)}: what it takes</p><div class="forge-opts">${rows}</div>` : ''}${go ? `<div class="yard-fit">${go}</div>` : ''}</aside>`;
  }
  /* where the picked ship sails: each voyage's level, time, a line and its haul (a haul not found yet stays ?) */
  function voyages(sel) {
    const own = Q.have(sel[0]), list = D.VOYAGES.filter(v => v.boat === sel[2]);
    const sec = ms => { const s = Math.round(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)}m${s % 60 ? ' ' + (s % 60) + 's' : ''}` : `${s}s`; };
    const cards = list.map(v => `<div class="yard-voy"><span class="yard-voy-txt"><b>${Q.esc(v.name)}</b><small>Sailing ${v.lvl}, ${sec(v.t)}</small></span><span class="yard-loot">${v.loot.map(([k]) => { const it = D.ITEMS[k], seen = !Q.itemDiscovered || Q.itemDiscovered(k);
        return seen ? `<span class="yard-li">${Q.itemIco(it)}</span>` : `<span class="yard-li unk" data-tip="text:Not found yet" aria-label="Not found yet">?</span>`; }).join('')}</span><small class="yard-voy-line">${Q.esc(v.blurb)}</small></div>`).join('');
    return `<section class="yard-where" aria-label="${own ? 'Sails to' : 'Where it sails'}"><p class="yard-k">${own ? 'Sails to' : 'Where it sails'}</p><div class="yard-voys">${cards}</div></section>`;
  }
  function shipyard() {
    const selected = boatFor(UI.tab.shipyardHull) || D.BOATS.find(([id]) => !Q.have(id)) || D.BOATS[0], id = selected[0], name = selected[1];
    const list = D.BOATS.map(([boat, label, tier, , , , col]) => { const pic = Q.pixelArt.townBoat(tier, col), st = stateOf(boat), sc = Math.max(1, Math.floor(56 / Math.max(pic.width, pic.height)));
      return `<button type="button" class="forge-kind yard-hull ${id === boat ? 'on' : ''} ${st.lock ? 'locked' : ''}" aria-pressed="${id === boat}" data-do="yardhull" data-a="${boat}">
        <span class="forge-kind-pic"><img class="px" src="${pic.toDataURL()}" width="${pic.width * sc}" height="${pic.height * sc}" alt=""></span>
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
  /* a voyage started by hand, from the queue or on load is the ship's latest order */
  const start0 = Q.startAct;
  Q.startAct = (kind, id, o) => { const r = start0(kind, id, o); if (r && kind === 'sail') remember(id); return r; };
  const sailing = UI.V.sailing;
  UI.V.sailing = () => {
    const yard = !Q.boatTier() || UI.tab.sailingDock === 'yard' || !Q.skillUnlocked('sailing');
    if (!yard && !UI.taskChoice.sailing && !(Q.act?.kind === 'sail')) UI.taskChoice.sailing = Q.voyageDefault().id;
    const tabs = [['yard', 'Shipyard'], ['depart', 'Departures']].map(([key, name]) =>
      `<button class="btn ${yard === (key === 'yard') ? 'on' : ''}" role="tab" aria-selected="${yard === (key === 'yard')}" data-do="sailingdock" data-a="${key}" ${key === 'depart' && !Q.skillUnlocked('sailing') ? 'disabled title="Finish the skiff to sail"' : ''}>${name}</button>`).join('');
    return `<nav class="btnrow sail-tabs" role="tablist" aria-label="Sailing">${tabs}</nav>` + (yard ? shipyard() : sailing());
  };
  const locked = UI.lockedPage;
  UI.lockedPage = sk => sk === 'sailing' && dockOpen() ? shipyard() : locked(sk);
  UI.DO.sailingdock = key => { UI.tab.sailingDock = key; UI.render(false); };
  UI.DO.yardhull = id => { if (UI.yardBuild) UI.yardBuild = null; UI.tab.shipyardHull = id; UI.tab.shipyardPart = 0; Q.sfx && Q.sfx('tab'); UI.render(false); };
  UI.DO.yardpart = i => { if (UI.yardBuild) { UI.yardBuild.t0 = performance.now() - BUILD_MS; return; } UI.tab.shipyardPart = Number(i) || 0; Q.sfx && Q.sfx('tab'); UI.render(false); };
  /* every route to a ship (a quest, a first step, an item's uses, the Sailing unlock) opens its hull here */
  UI.DO.shipyardopen = id => { UI.tab.sailingDock = 'yard'; if (boatFor(id)) UI.tab.shipyardHull = id; if (UI.view === 'sailing') UI.render(false); else Q.go('sailing'); };
  const source0 = Q.sourceOf;
  if (source0) Q.sourceOf = id => boatFor(id) ? { kind: 'ship', id, page: 'sailing', skill: 'sailing', lvl: 1, town: 'saltmere', name: 'the ship screen' } : source0(id);
  const sources0 = Q.sourcesOf;
  if (sources0) Q.sourcesOf = id => boatFor(id) ? [{ pic: Q.ico('boat'), text: 'Build: the ship screen at Saltmere', note: lvlLine(id) || 'Fit its parts as the materials arrive', ok: dockOpen() && !lvlLine(id) }] : sources0(id);
  const verb0 = Q.findVerb;
  if (verb0) Q.findVerb = id => boatFor(id) ? 'Build' : verb0(id);
  UI.DO.yardfit = (id, index) => { if (UI.yardBuild) { UI.yardBuild.t0 = performance.now() - BUILD_MS; return; } const i = Number(index), lock = lvlLine(id), from = boatFor(id) ? pctOf(id, i) : 0;
    if (lock) { Q.toast && Q.toast(lock, true); return; }
    if (Q.fitShipPart(id, i)) { UI.tab.sailingDock = 'yard'; UI.tab.shipyardHull = id; UI.tab.shipyardPart = i; startBuild(id, i, from); UI.render(false); } };
})();
