/* Shipbuilding shares the five Carpentry hull recipes and the boats already owned in a save. */
(() => {
  const Q = window.DQ, D = Q.data, UI = Q.ui;
  const boatFor = id => D.BOATS.find(([boat]) => boat === id);
  const dockOpen = () => Q.skillUnlocked('sailing') || !!Q.S.towns?.saltmere?.visited;

  function partsFor(id) {
    if (id === 'boat_skiff') return [
      { name: 'Hull', item: 'plank_normal', count: 8 },
      { name: 'Oars', item: 'plank_normal', count: 4 },
      { name: 'Rigging', item: 'string', count: 4 }
    ];
    const recipe = D.RECIPES['build_' + id.slice(5)];
    return Object.entries(recipe.in).map(([item, count]) => ({
      name: item.startsWith('plank_') ? 'Timbers' : item === 'cloth' ? 'Sails' : 'Metal fittings',
      item, count
    }));
  }

  Q.fitShipPart = (id, index) => {
    if (!dockOpen() || !boatFor(id) || Q.have(id) || Q.forecasting || Q.sim.on || !Number.isInteger(index)) return false;
    const parts = partsFor(id), part = parts[index];
    if (!part) return false;
    const counts = Q.S.shipyard?.[id] || [];
    const amount = Math.min(part.count - (counts[index] || 0), Q.have(part.item));
    if (amount <= 0) return false;
    const before = JSON.parse(JSON.stringify(Q.S));
    if (!Q.take(part.item, amount)) return false;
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

  // Completing a Carpentry recipe can moor this hull while its parts are still in the yard.
  const give = Q.give;
  Q.give = (id, n = 1) => {
    if (id === 'shallow_refit' && n > 0 && !Q.itemDiscovered(id)) Q.S.shipRefitVersion = 1;
    const counts = Q.S.shipyard?.[id];
    if (counts && n > 0 && boatFor(id)) {
      delete Q.S.shipyard[id];
      partsFor(id).forEach((part, i) => { if (counts[i]) give(part.item, counts[i]); });
    }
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
    lookout: { town:'willowbrook', name:'Willowbrook lookout', cost:100, effect:'Double the chance to discover a recipe on exploration voyages.' },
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
    const boat = boatFor(id), planks = Object.keys(D.RECIPES['build_' + id.slice(5)].in).find(k => k.startsWith('plank_'));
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
    const keel = id === 'boat_skiff' ? Q.itemDiscovered('shallow_refit') ? '<p>Shallow keel fitted · voyages take 15% less base time.</p>' :
      '<p>Shallow keel · 15% shorter voyages <button class="btn sm" data-do="crossrecipe" data-a="build_shallow_refit">Build at the workshop</button></p>' : '';
    const upgrades = Object.entries(gear).map(([key,g]) => {
      const owned = fittings(id)[key], cost = fittingCost(id,key);
      const price = Object.entries(cost).map(([k,n]) => Q.esc(D.ITEMS[k].name) + ' ' + Math.min(Q.have(k),n) + '/' + n).join(' · ');
      const level = fittingLevel(id,key);
      const ready = Q.lvl('sailing') >= level && Object.entries(cost).every(([k,n])=>Q.have(k)>=n);
      return `<p><b>${g.name}</b> · ${g.effect} ${owned ? 'Fitted' : `<button class="btn sm" data-do="yardupgrade" data-a="${id}" data-b="${key}" ${ready?'':'disabled'}>Fit · Sailing ${level} · ${price}</button>`}</p>`;
    }).join('');
    const hands = Object.entries(crew).filter(([,job])=>Q.townUnlocked(job.town)).map(([key,job]) =>
      `<p><b>${job.name}</b> · ${job.effect} <button class="btn sm" data-do="yardcrew" data-a="${key}" data-b="${onCrew(key)?'dismiss':'hire'}" ${!onCrew(key)&&Q.S.coins<job.cost?'disabled':''}>${onCrew(key)?'Dismiss':'Hire · '+job.cost+' coins'}</button></p>`).join('');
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
  const modeFor = id => Q.S.voyageOrders?.[id] || 'loot';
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
      'No profitable cloth run here yet. Your purse stays safe.';
    const info = mode==='trade' ? price : mode==='explore' ? 'Look for wildlife, local accounts and lost cooking recipes. Finds go into your Field Guide, Journal or recipe book.' : 'Bring home local materials. A rare local find can also turn up.';
    const buttons = Object.entries(modes).map(([key,label])=>`<button class="btn sm ${key===mode?'on':''}" aria-pressed="${key===mode}" data-do="voyagemode" data-a="${id}" data-b="${key}" ${Q.act?.kind==='sail'&&Q.act.id===id?'disabled':''}>${label}</button>`).join('');
    return `<div><p>${Q.esc(chart[coast(id)]?.[0] || choice.name)} · ${Q.esc(hull()?.[1] || 'Skiff')}</p><nav class="btnrow">${buttons}</nav><p>${info}</p></div>`+extra;
  };
  UI.DO.voyagemode = (id,mode) => {
    if (!D.VOYAGE[id] || !Object.hasOwn(modes,mode) || sail.check(id) || Q.act?.kind==='sail'&&Q.act.id===id) return;
    if (dockTransaction(()=>{(Q.S.voyageOrders ||= {})[id]=mode;})) UI.render(false);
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
      if (animal) choices.push(()=>{ seen[animal.id]=true; Q.journal('discovery', 'Spotted '+animal.name+' ashore at '+v.name+'. Its sighting is in the Field Guide.', 'paw'); });
      if (recipe) choices.push(()=>Q.learnRecipe(recipe.id));
      if (!notes[v.id]) choices.push(()=>{ notes[v.id]=true; Q.journal('discovery',v.name+' · '+v.blurb,'book'); });
      if (choices.length) Q.pick(choices)();

    }
    return result;
  };

  function shipyard() {
    const selected = boatFor(UI.tab.shipyardHull) || D.BOATS.find(([id]) => !Q.have(id)) || D.BOATS[0];
    const [id, name] = selected;
    /* the five hulls are picture cards across the top, the chosen one's parts below (owner, 12 Dec 2026: use the
       page's height; what you click is the biggest thing) */
    const fleet = D.BOATS.map(([boat, label, tier, lvl, , , col]) => { const pic = Q.pixelArt.townBoat(tier, col), own = Q.have(boat), started = (Q.S.shipyard?.[boat] || []).some(n => n > 0);
      return `<button class="yard-hull ${id === boat ? 'on' : ''}" aria-pressed="${id === boat}" data-do="yardhull" data-a="${boat}"><img src="${pic.toDataURL()}" width="${pic.width * 3}" height="${pic.height * 3}" alt=""><b>${Q.esc(label)}</b><small>${own ? 'Moored ✓' : started ? 'Under construction' : Q.lvl('sailing') >= lvl ? 'Not started' : `Sailing ${lvl}`}</small></button>`; }).join('');
    const rows = partsFor(id).map(({ item, name: part, count }, i) => {
      const fitted = Q.have(id) ? count : Q.S.shipyard?.[id]?.[i] || 0;
      const available = Math.min(count - fitted, Q.have(item));
      return `<div class="phead yard-part"><span>${Q.itemIco(D.ITEMS[item])} ${Q.esc(part)} · ${Q.esc(D.ITEMS[item].name)} · ${fitted}/${count}</span>${available ? `<button class="btn" data-do="yardfit" data-a="${id}" data-b="${i}">Fit ${available}</button>` : fitted === count ? 'Fitted' : (UI.routeChip?.(item) || '')}</div>`;
    }).join('');
    const drawing = Q.pixelArt.townBoat(selected[2], selected[6]);
    const destinations = D.VOYAGES.filter(v => v.boat === selected[2]).map(v => Q.esc(v.name)).join(' · ');
    return `<section class="panel shipyard"><nav class="yard-fleet" aria-label="Ships">${fleet}</nav>
      <div class="yard-details"><figure><img src="${drawing.toDataURL()}" width="${drawing.width * 3}" height="${drawing.height * 3}" alt="${Q.esc(name)}"></figure>
      <div><h2>${Q.esc(name)}</h2><p>${Q.have(id) ? 'Moored' : (Q.S.shipyard?.[id] || []).some(n => n > 0) ? 'Under construction' : 'Not started'}</p>${rows}
      <p class="sm">Voyages for this hull · ${destinations}</p>${harbourServices(id)}</div></div><button class="btn" data-do="perktrack" data-a="sailing">Sailing milestones</button></section>`;
  }
  const sailing = UI.V.sailing;
  UI.V.sailing = () => {
    const yard = !Q.boatTier() || UI.tab.sailingDock === 'yard' || !Q.skillUnlocked('sailing');
    const tabs = [['yard', 'Shipyard'], ['depart', 'Departures']].map(([key, name]) =>
      `<button class="btn ${yard === (key === 'yard') ? 'on' : ''}" data-do="sailingdock" data-a="${key}" ${key === 'depart' && !Q.skillUnlocked('sailing') ? 'disabled title="Finish the skiff to sail"' : ''}>${name}</button>`).join('');
    return `<nav class="btnrow sail-tabs" role="tablist" aria-label="Sailing">${tabs}</nav>` + (yard ? shipyard() : sailing());
  };
  const locked = UI.lockedPage;
  UI.lockedPage = sk => sk === 'sailing' && dockOpen() ? shipyard() : locked(sk);
  UI.DO.sailingdock = key => { UI.tab.sailingDock = key; UI.render(false); };
  UI.DO.yardhull = id => { UI.tab.shipyardHull = id; UI.render(false); };
  UI.DO.yardfit = (id, index) => { if (Q.fitShipPart(id, Number(index))) { UI.tab.sailingDock = 'yard'; UI.tab.shipyardHull = id; UI.render(false); } };
})();
