/* Idlewick: UI for farming, house, hirelings, bestiary and pets. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { $, $$, ico, fmt, fmtK, esc, clamp } = DQ;
const S = () => DQ.S, set = UI.set;
Object.assign(UI, { seed: null, beastTab: 'monsters' });
const GT = () => S().gameTime || 0;
const left = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`; };
/* one robin a farm: it keeps to the first empty plot, and the others show the spade by itself */
const plotArt = (p, st) => { const c = p.crop && D.CROP[p.crop]; return c ? DQ.plantSprite(Math.max(0, st), c.col, 64) : DQ.plantSprite(p === S().farm.plots.find(x => !x.crop) ? 0 : -1, '#000', 64); };
const plotLabel = (p, st) => { const c = p.crop && D.CROP[p.crop]; return !c ? 'Empty plot: plant a seed' : st === 3 ? `${c.name}: ready to harvest` : `${c.name}: growing, ${Math.floor(DQ.plotPct(p) * 100)}%`; };
/* what clicking a plot does, said on the plot itself (owner, 26 Nov 2026: "the farm to be clearer as harvesting, planting
   etc in their buttons"). On desktop a click picks the plot and its action waits on the right (owner, 13 Dec 2026: the
   farm reads left to right), so the plot says its state instead */
const lrFarm = () => true;
const plotAction = (p, st) => { const c = p.crop && D.CROP[p.crop];
  if (!c) { const sd = UI.seed && D.CROP[UI.seed]; return lrFarm() ? ['none', 'Empty'] : sd ? ['plant', `Plant ${sd.name}`] : ['none', 'Pick a seed']; }
  return st === 3 ? ['harvest', lrFarm() ? 'Ripe' : 'Harvest'] : ['grow', `Growing, ${left(p.at + p.dur - GT())}`]; };
/* the picked plot (desktop): first ripe, else first empty, else the first; kept across redraws */
const pickedPlot = () => { const P = S().farm.plots; let i = UI.farmPlot; if (!Number.isInteger(i) || !P[i]) { i = P.findIndex(p => stageOf(p) === 3); if (i < 0) i = P.findIndex(p => !p.crop); if (i < 0) i = 0; }
  return UI.farmPlot = P.length ? i : null; };
/* the plot's own action under its picture on the right: plant the chosen seed, harvest, or wait */
const plotButton = (p, st) => { const c = p.crop && D.CROP[p.crop], sd = UI.seed && D.CROP[UI.seed];
  return !c ? [sd ? `Plant ${sd.name}` : 'Pick a seed', !sd] : st === 3 ? ['Harvest', false] : ['Growing', true]; };
const plotState = (p, st) => { const c = p.crop && D.CROP[p.crop]; return !c ? 'Empty' : st === 3 ? `${c.name}, ripe` : `${c.name}, ${left(p.at + p.dur - GT())} left`; };
UI.plotPickHtml = () => { const i = pickedPlot(); if (i == null) return ''; const p = S().farm.plots[i], st = stageOf(p), [label, off] = plotButton(p, st);
  return `<div class="plot-pick" data-b="plotpick:${i}"><div class="phead lr-named"><div class="lr-portrait" aria-hidden="true">${plotArt(p, st)}</div><div class="pp-name"><b>Plot ${i + 1}</b><small class="pp-state">${esc(plotState(p, st))}</small></div></div><span class="bar pbar" aria-hidden="true"><i style="width:${p.crop ? DQ.plotPct(p) * 100 : 0}%"></i></span><div class="activity-actions"><button class="btn task-primary ${off ? '' : 'primary'}" data-do="plot" data-a="${i}" ${off ? 'disabled' : ''}>${esc(label)}</button></div></div>`; };
const stageOf = p => !p.crop ? -1 : DQ.plotRipe(p) ? 3 : DQ.plotPct(p) < .08 ? 0 : DQ.plotPct(p) < .45 ? 1 : 2;
const costChips = cost => UI.needTiles(cost);

/* ---------- Live binders for the new pages ---------- */
Object.assign(UI.B, {
  /* "Harvest ripe crops" is the main action only while something is ripe (27 Nov 2026 audit: it was primary on an
     empty field); planting takes the lead when plots are empty and a seed is chosen */
  farmlead: (e, a) => {
    const plots = S().farm.plots, ripe = plots.some(p => stageOf(p) === 3), lead = a === 'harvest' ? ripe : !ripe && !!UI.seed && plots.some(p => !p.crop);
    if (e.classList.contains('primary') !== lead) e.classList.toggle('primary', lead);
    if (a === 'harvest') { if (e.disabled === ripe) e.disabled = !ripe; const tip = ripe ? '' : 'text:Nothing is ripe yet'; if ((e.dataset.tip || '') !== tip) { if (tip) e.dataset.tip = tip; else delete e.dataset.tip; } }
  },
  plot: (e, a) => {
    const p = S().farm.plots[a]; if (!p) return; const st = stageOf(p), c = p.crop && D.CROP[p.crop];
    /* live growth: re-render through the shared plant renderer (painted or fallback) whenever the crop or its stage changes */
    const key = (p.crop || '') + ':' + st;
    if (e._st !== key) {
      e._st = key; e.classList.toggle('ripe', st === 3); e.classList.toggle('empty', !c);
      const spr = $('.pspr', e); if (spr) spr.innerHTML = plotArt(p, st);
      const name = $('b', e); if (name) set(name, c ? c.name : 'Empty plot');
      e.setAttribute('aria-label', plotLabel(p, st));
    }
    const bar = $('.pbar i', e); if (bar) bar.style.width = (DQ.plotPct(p) * 100) + '%';
    const t = $('.ptime', e); if (t) set(t, !c ? 'Empty' : st === 3 ? 'Ripe' : left(p.at + p.dur - GT()));
    const pa = $('.plot-act', e), [k, txt] = plotAction(p, st); if (pa) { if (pa.textContent !== txt) pa.textContent = txt; pa.className = 'plot-act ' + k; }
  },
  plotpick: (e, a) => {
    const p = S().farm.plots[a]; if (!p) return; const st = stageOf(p), key = (p.crop || '') + ':' + st;
    if (e._st !== key) { e._st = key; const art = $('.lr-portrait', e); if (art) art.innerHTML = plotArt(p, st); }
    const t = $('.pp-state', e); if (t) set(t, plotState(p, st));
    const bar = $('.pbar i', e); if (bar) { const w = (p.crop ? DQ.plotPct(p) * 100 : 0) + '%'; if (bar.style.width !== w) bar.style.width = w; }
    const b = $('button[data-do="plot"]', e), [label, off] = plotButton(p, st); if (b) { if (b.textContent !== label) b.textContent = label; if (b.disabled !== off) b.disabled = off; b.classList.toggle('primary', !off); }
  },
  pencount: (e, a) => { const an = S().farm.animals[a]; if (!an) return; set(e, an.stored); const btn = e.closest('button'); if (btn) btn.disabled = !an.stored; },
  pen: (e, a) => {
    const an = S().farm.animals[a]; if (!an) return; const per = DQ.animalPeriod(an);
    const bar = $('.pbar i', e); if (bar) bar.style.width = (an.stored >= 5 ? 100 : clamp(an.t / per, 0, 1) * 100) + '%';
    const t = $('.pst', e); if (t) set(t, `${an.stored} / 5`);
    e.classList.toggle('hungry', !!an.hungry && an.stored < 5); e.classList.toggle('happy', an.happy > GT()); e.classList.toggle('full', an.stored >= 5);
  },
  trough: e => set(e, fmt(S().farm.feed)),
  wk: (e, a) => {
    const w = S().workers.find(x => x.id === a); if (!w) return; const d = DQ.workerDur(w);
    const bar = $('.pbar i', e); if (bar) bar.style.width = (w.task && d && !w.unpaid ? clamp(w.t / d, 0, 1) * 100 : 0) + '%';
    const l = $('.wlv', e); if (l) set(l, D.lvlOf(w.xp));
  },
  hirewait: e => { const ms = 600000 - (GT() - S().hire.at); set(e, ms > 0 ? `Free refresh in ${left(ms)}` : 'Free refresh ready'); },
});

/* ---------- Farm ---------- */
UI.V.farming = () => {
  const F = S().farm; DQ.syncPlots(); pickedPlot();
  const seedIds = D.CROPS.filter(c => DQ.have('seed_' + c.id));
  if (!UI.seed || !DQ.have('seed_' + UI.seed)) UI.seed = (seedIds.find(c => c.id === F.next) || seedIds.find(c => c.id === F.last) || seedIds[0] || {}).id || null;
  const plots = F.plots.map((p, i) => {
    const c = p.crop && D.CROP[p.crop], st = stageOf(p);
    return `<button class="plot ${c ? '' : 'empty'} ${st === 3 ? 'ripe' : ''} ${lrFarm() && i === UI.farmPlot ? 'selected' : ''}" data-i="${i}" data-b="plot:${i}" data-do="plotpick" data-a="${i}" aria-pressed="${lrFarm() && i === UI.farmPlot}" aria-label="${esc(plotLabel(p, st))}" style="--c:${c ? c.col : '#7a5230'}">
      <span class="pspr">${plotArt(p, st)}</span>
      <b>${c ? c.name : 'Empty plot'}</b><small class="ptime mono"></small><span class="bar pbar"><i></i></span><span class="plot-act ${plotAction(p, st)[0]}">${plotAction(p, st)[1]}</span></button>`;
  }).join('');
  const nextPlot = D.PLOT_PRICES[F.plotsBought];

  const mossOpen = DQ.townUnlocked('mossbarrow');
  const market = D.ANIMALS.map(a => { const lock = DQ.lvl('farming') < a.lvl; return `<div class="srow ${lock || S().coins < a.price ? 'cant' : ''}" id="buy-${a.id}"><span class="mini">${DQ.animalSprite(a, 40)}</span><div class="sr-t"><b>${a.name}</b><small>Makes ${D.ITEMS[a.prod].name.toLowerCase()} (${fmt(D.ITEMS[a.prod].val)} coins), <span class="${lock ? 'bad' : 'ok'}">Farming ${a.lvl}</span></small></div><span class="price mono">${ico('coin')}${fmt(a.price)}</span><button class="btn sm ${lock ? '' : 'primary'}" data-do="buyanimal" data-a="${a.id}" ${lock ? 'disabled' : ''}>Buy</button></div>`; }).join('');
  return `<div class="farm-workspace"><section class="panel farm-task"><div class="phead"><h2>Fields</h2><small>Farming level <b data-b="lvl:farming"></b></small></div>
    <div class="seed-choices" role="group" aria-label="Choose a seed">${D.CROPS.filter(c=>DQ.have('seed_'+c.id)).map(c=>`<button class="seed-choice ${UI.seed===c.id?'on':''}" data-do="seed" data-a="${c.id}" aria-pressed="${UI.seed===c.id}" ${DQ.lvl('farming')<c.lvl?'disabled':''}>${DQ.itemIco(D.ITEMS['seed_'+c.id])}<span>${c.name}<small>${DQ.have('seed_'+c.id)} seeds${DQ.lvl('farming')<c.lvl?`, Needs Farming ${c.lvl}`:''}</small></span></button>`).join('')}</div>
        <div class="btnrow wrap farm-actions"><button class="btn" data-do="harvestall" data-b="farmlead:harvest">Harvest ripe crops</button><button class="btn" data-do="plantall" data-b="farmlead:plant" ${UI.seed ? '' : 'disabled'}>Plant empty plots</button></div>${UI.seed ? `<p>Grows in ${left(DQ.growDur(D.CROP[UI.seed]))}. Crops keep growing while you are away.</p>` : '<p>You’ve no seeds. The shop sells them.</p>'}
        <div class="plots">${plots}${nextPlot !== undefined ? `<button class="plot buyplot" data-do="buyplot"><span>${ico('crop')}</span><b>Buy a plot</b><small>${UI.buildPrice ? UI.buildPrice(DQ.buildCost('plot')) : fmt(nextPlot) + ' coins'}</small></button>` : ''}</div>
        <section data-reference="true" id="farm-settings"><h3>Planting settings</h3><button class="tog ${F.autoReplant ? 'on' : ''}" data-do="autoreplant" role="switch" aria-checked="${!!F.autoReplant}" aria-label="Replant after harvest"><span class="sw"></span><span>Auto-replant</span></button></section></section><section class="panel farm-animals"><div class="phead"><h2>Animals</h2></div><div class="btnrow wrap farm-actions">${UI.yardStrip ? '' : '<button class="btn primary" data-do="collectall">Collect all produce</button>'}<button class="btn" data-do="filltrough">Fill feed trough</button><button class="btn" data-do="makefeed" data-tip="text:Quick feed uses at most five of one available crop, never your whole pantry.">Quick feed</button><button class="btn route-icon" data-do="crossrecipe" data-a="cook_feed" aria-label="Plan feed batches in Cooking" data-tip="text:Make feed batches in Cooking">${ico('cooking')}</button></div><p>Trough <b class="mono" data-b="trough"></b> feed, ${fmtK(DQ.have('feed'))} feed in storage</p>
      ${!F.animals.some(Boolean) ? `<div class="first-animal" role="note"><span class="fa-art">${DQ.animalSprite(D.ANIMAL.hen, 48)}</span><div><b>Your pens are empty</b><small>${mossOpen ? `Start with a hen: ${fmt(D.ANIMAL.hen.price)} coins, and she lays eggs while you do other things.` : 'Beat Grubnash and travel to Mossbarrow to meet the livestock trader.'}</small></div>${mossOpen ? `<button class="btn sm primary" data-do="farmmarket" data-a="hen">Find a hen</button>` : ''}</div>` : ''}${UI.farmYards()}
      <section data-reference="true" id="livestock-market"><h3>Buy animals</h3>${mossOpen ? `<div class="srows">${market}</div>` : '<p>Beat Grubnash to reach the livestock trader in Mossbarrow.</p>'}</section></section></div>
    <section data-reference="true" class="panel reference-panel" id="farming-progress"><h3>Skill progress &amp; tools</h3>${UI.skillHero('farming', UI.toolLine('farming'))}</section>`;
};

/* ---------- House ---------- */
const houseArt = () => `<svg class="houseart" viewBox="0 0 320 150" aria-hidden="true"><rect width="320" height="150" fill="#2a4a5a"/><circle cx="270" cy="32" r="14" fill="#f3e6b0"/><path d="M0 120q80-30 160-10t160-6v46H0z" fill="#3f6a3a"/><rect x="110" y="70" width="100" height="58" fill="#d9c9a0"/><path d="M100 72l60-40 60 40z" fill="#8a3f30"/><rect x="150" y="96" width="20" height="32" fill="#6a4a30"/><rect x="122" y="86" width="18" height="16" fill="#f3d58a"/><rect x="180" y="86" width="18" height="16" fill="#f3d58a"/><rect x="188" y="40" width="10" height="22" fill="#5a3a2a"/></svg>`;
/* before the cottage is bought: every room it can grow, its drawn room, what it costs to add and each fitting's first
   bonus, so you see what it is for before you pay (owner, 21 Dec 2026, polish sweep step 5) */
const cottageRooms = () => { const A = DQ.pixelArt;
  return `<div class="cottage-rooms"><span class="k">Rooms you can fit out</span><div class="cottage-room-grid">${D.ROOMS.map(r => { const u = A && A.decorRoomUrl ? A.decorRoomUrl(r.id, 2) : '', c = DQ.buildCost('room', r.id);
    return `<div class="cottage-room">${u ? A.img(u, 144, 48, 288, 'cottage-room-pic', '') : ''}<b>${esc(r.name)}</b><small>${r.price ? `Add later: ${DQ.fmt((c && c.coins) || r.price)} coins and materials` : 'Comes with the cottage'}</small><ul>${r.furn.map(f => { const k = Object.keys(f.fx)[0]; return `<li>${esc(f.name)}: ${esc(f.label(f.fx[k][0]))}</li>`; }).join('')}</ul></div>`; }).join('')}</div></div>`; };
UI.V.house = () => {
  const H = S().house;
  if (!H.owned) {
    const ok = DQ.advLvl() >= D.HOUSE.adv;
    return `<section class="panel housebuy fancy">${(DQ.cottageArt && DQ.cottageArt()) || houseArt()}<div><h2>A cottage of your own</h2><p data-tip="text:Faster regeneration, more XP, extra pack space, more farm plots and beds for workers.">${DQ.cap(D.HOUSE.where)}. Its fittings give bonuses for good.</p>
      ${ok ? '' : `<div class="bc-req bad">✗ Hero level ${D.HOUSE.adv} <span class="mono">(you: ${DQ.advLvl()})</span></div>`}${UI.buildMats ? `<div class="build-needs"><span class="k">Materials</span>${UI.buildMats(DQ.buildCost('house'))}</div>` : ''}${(() => { const short = ok && DQ.buildShort ? DQ.buildShort(DQ.buildCost('house')) : [], x = short[0];
        /* gold only when it will buy; otherwise the first thing missing on one line above it (owner, 21 Dec 2026) */
        const why = x ? `Needs ${DQ.fmt(x.need)} more ${x.id === 'coins' ? 'coins' : (D.ITEMS[x.id] ? D.ITEMS[x.id].name : x.id).toLowerCase()}` : '';
        return `<div class="quick">${why ? `<small class="hc-why">${esc(why)}</small>` : ''}<button class="btn primary" data-do="buyhouse" ${ok && !why ? '' : 'disabled'}>Buy for ${UI.money(D.HOUSE.price)}</button></div>`; })()}</div>${cottageRooms()}</section>`;
  }
  const f = DQ.fx(), sum = [['xpAll', v => `+${Math.round(v * 100)}% XP`], ['coin', v => `+${Math.round(v * 100)}% coins`], ['regen', v => `+${Math.round(v * 100)}% regeneration`], ['pack', v => `+${v} backpack slots`], ['dr', v => `${Math.round(v * 100)}% less damage`], ['plots', v => `+${v} plots`], ['workers', v => `+${v} worker beds`], ['dmg', v => `+${Math.round(v * 100)}% damage`]].filter(([k, fn]) => f[k] && !/^\+?0%? /.test(fn(f[k]))).map(([k, fn]) => `<span class="rw" style="--c:#f3d58a">${fn(f[k])}</span>`).join('');
  /* One screen: the cottage, your bonuses and the rooms on the left; the chosen room on the right: its picture with
     six decor spots (js/decor.js), then Fittings (each a card with its rank, what the next rank gives, the cost and
     one button) or Decor (the catalogue for the chosen spot). */
  const room = D.ROOMS.find(r => r.id === UI.tab.houseRoom) || D.ROOMS[0], built = H.rooms[room.id];
  const roomBtns = D.ROOMS.map(r => { const b = H.rooms[r.id], n = r.furn.reduce((a, fu) => a + (H.furn[fu.id] || 0), 0); return `<button class="hroom ${r === room ? 'on' : ''} ${b ? '' : 'unbuilt'}" data-do="houseroom" data-a="${r.id}" aria-pressed="${r === room}"><b>${esc(r.name)}</b><small>${b ? `Fittings ${n} / ${r.furn.length * 3}` : `${r.price ? `Build for ${fmt(r.price)} coins` : 'Build for free'}`}</small></button>`; }).join('');
  const furnCard = fu => {
    const t = H.furn[fu.id] || 0, vals = Object.values(fu.fx)[0], nextCost = fu.costs[t], can = built && t < 3 && DQ.canAfford(nextCost);
    return `<div class="hfurn ${t ? 'placed' : ''}"><span class="hf-art">${DQ.furnIco ? DQ.furnIco(fu.id, fu.ic) : ico(fu.ic)}</span><b>${esc(fu.name)}</b><span class="pips">${[1, 2, 3].map(n => `<i class="${t >= n ? 'on' : ''}"></i>`).join('')}</span>${t ? `<small class="hf-now">${esc(fu.label(vals[t - 1]))}</small>` : ''}${t < 3 ? `<small class="hf-next">${t ? 'Next' : 'Place'}: ${esc(fu.label(vals[t]))}</small><div class="rws">${costChips(nextCost)}</div><button class="btn sm ${can ? 'primary' : ''}" data-do="furnish" data-a="${fu.id}" ${can ? '' : 'disabled'}>${!built ? 'Build the room first' : t ? 'Upgrade' : 'Place'}</button>` : '<small class="ok">Fully upgraded</small>'}</div>`;
  };
  return `<div class="house-layout"><aside class="house-side"><section class="panel house-hero">${(DQ.cottageArt && DQ.cottageArt()) || houseArt()}<h2>Your home</h2>${sum ? `<div class="rws">${sum}</div>` : '<p class="dim sm">Add fittings to earn lasting bonuses.</p>'}</section><nav class="panel house-rooms" aria-label="Rooms"><span class="k">Rooms</span>${roomBtns}</nav></aside>
    <section class="panel house-room"><div class="phead"><div><h2>${esc(room.name)}</h2><small>${esc(room.blurb)}</small></div>${built ? '<span class="state ok">Built</span>' : `<span class="build-room">${UI.buildMats ? UI.buildMats(DQ.buildCost('room', room.id)) : ''}<button class="btn ${DQ.buildReason && !DQ.buildReason(DQ.buildCost('room', room.id)) ? 'primary' : ''}" data-do="buildroom" data-a="${room.id}">${room.price ? `Build for ${UI.money(room.price)}` : 'Build (free)'}</button></span>`}</div>${UI.houseRoomBody ? UI.houseRoomBody(room, built, `<div class="hfurn-grid">${room.furn.map(furnCard).join('')}</div>`) : `<div class="hfurn-grid">${room.furn.map(furnCard).join('')}</div>`}</section></div>`;
};
UI.DO.houseroom = a => { UI.tab.houseRoom = a; UI.render(false); };

/* ---------- Hirelings ---------- */
UI.V.hirelings = () => {
  if (DQ.advLvl() < D.HIRE.adv) return `<section class="panel locked-page fancy" style="--c:#d8a64a"><div class="big">${ico('users')}</div><h2>Workers</h2><p>Hire fishers, woodcutters, miners and farmhands. They work for you and level up as they go.</p><p>Opens at <b>Hero level ${D.HIRE.adv}</b>. You are level <b class="mono" data-b="adv"></b>.</p><span class="bar" style="max-width:360px"><i data-b="advbar"></i></span></section>`;
  if (!S().hire.cands.length) DQ.refreshBoard(false);
  const slots = DQ.workerSlots(), ws = S().workers;
  const selectedWorker = ws.find(w => w.id === UI.tab.workerChoice) || ws[0];
  const mine = (selectedWorker ? [selectedWorker] : []).map(w => {
    const L = D.lvlOf(w.xp), sk = D.SK[w.skill], tr = DQ.traitOf(w), node = w.task && D.NODE[w.task];
    const opts = w.skill === 'farming' ? '' : Object.values(D.NODE).filter(n => n.skill === w.skill && DQ.townUnlocked(n.town)).map(n => { const ok = n.lvl <= L, on = w.task === n.kind + ':' + n.id; return `<option value="${n.kind}:${n.id}" ${on ? 'selected' : ''} ${ok ? '' : 'disabled'}>${n.name}, ${D.TOWN[n.town].name}, level ${n.lvl}</option>`; }).join('');
    const made = Object.entries(w.made).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, n]) => `<span class="rw" style="--c:${D.ITEMS[id].col}">${ico(D.ITEMS[id].ic)}${fmtK(n)}</span>`).join('');
    const status = w.unpaid ? '<span class="bad">Unpaid, not working</span>' : w.skill === 'farming' ? (w.task ? 'Tending your farm' : 'Waiting for orders') : node ? `Working: ${node.name} (${D.TOWN[node.town].name})` : 'Idle, pick a job below';
    return `<section class="panel worker" data-b="wk:${w.id}" style="--c:${sk.col}"><div class="wk-h"><span class="w-ic">${(DQ.workerArt && DQ.workerArt(w.skill)) || ico(w.skill)}</span><div><b>${esc(w.name)}</b><small>${sk.name} hand, level <span class="wlv mono">${L}</span>, ${tr[0]}: ${tr[3]}</small></div><button class="linkbtn" data-do="dismiss" data-a="${w.id}">Dismiss</button></div>
      <span class="bar pbar"><i></i></span><small class="dim">${status}, <span data-tip="text:Wage: ${DQ.workerWage(w).toFixed(1)} coins a minute">${ico('coin')}${DQ.workerWage(w).toFixed(1)}/min</span></small>
      ${w.skill === 'farming' ? `<div class="btnrow"><button class="btn sm ${w.task ? '' : 'primary'}" data-do="assign" data-a="${w.id}" data-b="${w.task ? '' : 'farm'}">${w.task ? 'Stop tending' : 'Start tending the farm'}</button></div><small class="dim">Harvests and replants ripe crops and collects from your animals.</small>` : `<label class="page-picker" for="worker-task">Job${UI.choiceButtons(`<select id="worker-task" data-in="worker-task" data-a="${w.id}"><option value="" ${w.task ? '' : 'selected'}>Rest</option>${opts}</select>`)}</label>`}
      ${made ? `<div class="rws"><span class="k">Sent to bank</span>${made}</div>` : ''}</section>`;
  }).join('');
  /* every candidate on the board is a row with its own Hire button (owner, 12 Dec 2026: what people click is the most
     prominent thing, and the board's height is used) */
  const cands = S().hire.cands.length ? S().hire.cands.map((candidate, i) => {
    const candidateSkill = D.SK[candidate.skill], trait = D.HIRE_TRAITS.find(t => t[0] === candidate.trait);
    const canHire = S().coins >= candidate.fee && ws.length < slots;
    return `<div class="cand" style="--c:${candidateSkill.col}"><span class="w-ic">${(DQ.workerArt && DQ.workerArt(candidate.skill)) || ico(candidate.skill)}</span><div><b>${esc(candidate.name)}</b><small>${candidateSkill.name}, level ${candidate.lvl}</small><small><b>${trait[0]}</b>, ${trait[3]}</small><small class="mono" data-tip="text:Wage: ${candidate.wage} coins a minute">${ico('coin')}${candidate.wage}/min</small></div><button class="btn ${canHire ? 'primary' : ''}" data-do="hire" data-a="${i}" ${canHire ? '' : `disabled data-tip="text:${ws.length >= slots ? 'Every bed is taken' : 'Not enough coins'}"`}>Hire for ${fmt(candidate.fee)}</button></div>`;
  }).join('') : '<p>No candidates right now.</p>';
  const free = GT() - S().hire.at >= 600000;
  const hiring = UI.tab.workersView === 'hire' || !ws.length;
  return `<section class="panel shophead"><div><span class="k">Workers</span><h2>${ws.length} of ${slots} bed${slots > 1 ? 's' : ''} filled</h2><small class="dim">Items go to your bank. Wages are paid by the minute</small></div></section>
    <div class="tabs worker-mobile-tabs"><button class="tab ${hiring ? '' : 'on'}" data-do="tab" data-a="workersView" data-b="team">Your team</button><button class="tab ${hiring ? 'on' : ''}" data-do="tab" data-a="workersView" data-b="hire">Hire</button></div>
    <div class="worker-panels"><div class="worker-team ${hiring ? 'mobile-hide' : ''}">${mine ? `<label class="panel page-picker" for="worker-choice">Worker${UI.choiceButtons(`<select id="worker-choice" data-in="worker-choice">${ws.map(w=>`<option value="${w.id}" ${w === selectedWorker ? 'selected' : ''}>${esc(w.name)}, ${D.SK[w.skill].name}</option>`).join('')}</select>`)}</label>${mine}` : `<section class="panel">${UI.emptyState('table', 'Two stools and one mug.', 'You haven’t hired anybody yet.')}</section>`}</div>
    <section class="panel worker-board ${hiring ? '' : 'mobile-hide'}"><div class="phead"><h2>Hiring board</h2><span class="btnrow"><small class="mono" data-b="hirewait"></small><button class="btn sm" data-do="refreshboard">${free ? 'Refresh (free)' : 'Refresh for 100'}</button></span></div><div class="cands">${cands}</div></section></div>`;
};

/* ---------- Bestiary and creatures ---------- */
UI.V.bestiary = () => {
  const tab = UI.beastTab, B = S().beast;
  let body;
  if (tab === 'monsters') {
    body = D.TOWNS.map(t => `<div class="sgroup"><div class="k">${DQ.townUnlocked(t.id) ? t.name : '???'}</div><div class="beasts">${D.MONLIST.filter(m => m.town === t.id).map(m => {
      const k = B.kills[m.id] || 0, known = k > 0, st = DQ.beastStars(m.id);
      const kn = m.drops.filter(([id]) => B.drops[m.id + ':' + id]), unk = m.drops.length - kn.length;
      const drops = kn.map(([id]) => `<span class="itm sm" style="--c:${D.ITEMS[id].col}" data-tip="item:${id}">${ico(D.ITEMS[id].ic)}</span>`).join('') + (unk ? `<small class="dim unkn" data-tip="text:${unk} undiscovered drop${unk > 1 ? 's' : ''}">${unk} drop${unk > 1 ? 's' : ''} not found yet</small>` : '');
      return `<div class="beast ${known ? '' : 'unk'} ${m.boss ? 'bossb' : ''}" style="--c:${m.col}">${DQ.monSprite(m, 72, known ? 'bob' : 'sil')}<div><b>${known ? esc(m.name) : '???'}</b><small>${known ? `Lv ${m.cl}, ${m.hp} health, max ${m.max}` : 'Defeat one to learn more'}</small><small class="mono">${fmt(k)} defeated <span class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span></small>${known ? `<div class="drops">${drops || '<small class="dim">No drops</small>'}</div>` : ''}</div></div>`;
    }).join('')}</div></div>`).join('');
    body = `<p class="hint" style="margin-top:0">Stars at 10 / 50 / 250 defeats: +4% damage each.</p>${body}`;
  } else {
    const act = S().pets.active, collection=DQ.collectiblePets?DQ.collectiblePets():D.PETS;
    const chosenPet = collection.find(p=>p.id===UI.tab.petChoice) || collection.find(p=>p.id===act) || collection[0];
    body = `<label class="page-picker" for="pet-choice">Creature${UI.choiceButtons(`<select id="pet-choice" data-in="pet-choice">${collection.map(p => `<option value="${p.id}" ${p === chosenPet ? 'selected' : ''}>${S().pets.owned[p.id] ? p.name : p.kind}</option>`).join('')}</select>`)}</label><div class="pets">${[chosenPet].map(p => {
      const own = S().pets.owned[p.id], lv = DQ.petLevel(p.id), s = p.src;
      const hint = s.type === 'hunt' ? `Can join you while hunting ${D.MON[s.mon].name}` : s.type === 'shop' ? `Found in ${D.TOWN[s.town].name} for ${fmt(s.price)} coins` : s.type === 'boss' ? `Sometimes joins you after defeating ${D.MON[s.mon].name}` : s.type === 'harvest' ? 'Hides among ripe crops' : `Found while ${D.SK[s.skill].name.toLowerCase() === 'thieving' ? 'thieving' : 'training ' + D.SK[s.skill].name}`;
      const shopBtn = !own && s.type === 'shop' && DQ.townUnlocked(s.town) ? `<button class="btn sm ${S().coins >= s.price ? 'primary' : ''}" data-do="buypet" data-a="${p.id}">Adopt for ${fmt(s.price)}</button>` : '';
      const abilities=own&&DQ.creatureAbilities?DQ.creatureAbilities(p.id).map(a=>`<span class="creature-ability ${a.open?'open':'locked'}"><b>Lv ${a.lv}: ${a.name}</b><small>${a.open?a.text:'Locked'}</small></span>`).join(''):'';
      return `<div class="petc ${own ? '' : 'unk'} ${act === p.id ? 'on' : ''}" style="--c:${p.col}">${DQ.petSprite(p, 64, own ? 'bob' : 'sil')}<b>${own ? p.name : '???'}</b><small>${own ? `${p.kind}, level ${lv}` : hint}</small>${own ? `<small class="ok">${p.text}</small><div class="creature-abilities">${abilities}</div>${act === p.id ? '<span class="tag">★ Companion</span>' : DQ.secondPet && DQ.secondPet() === p.id ? '<span class="tag">☆ Second companion</span>' : `<button class="btn sm" data-do="setpet" data-a="${p.id}">Make companion</button>`}` : shopBtn}</div>`;
    }).join('')}</div>`;
  }
  const collection=DQ.collectiblePets?DQ.collectiblePets():D.PETS, known=D.MONLIST.filter(m=>B.kills[m.id]).length, pets=collection.filter(p=>S().pets.owned[p.id]).length;
  return `<section class="panel shophead"><div><span class="k">Field guide</span><h2>${known} of ${D.MONLIST.length} monsters, ${pets} of ${collection.length} beasts</h2></div><div class="tabs">${[['monsters', 'Field guide'], ['pets', 'Creatures']].map(([k, n]) => `<button class="tab ${tab === k ? 'on' : ''}" data-do="beasttab" data-a="${k}">${n}</button>`).join('')}</div></section><section class="panel">${body}</section>`;
};

/* ---------- Actions ---------- */
const R = () => UI.render(false);
Object.assign(UI.DO, {
  seed: a => { UI.seed = a; if (D.CROP[a]) S().farm.next = a; DQ.sfx('tab'); R(); },
  farmmarket: a => { if (!DQ.townUnlocked('mossbarrow')) return DQ.toast(`The livestock trader is in Mossbarrow. Beat ${D.MON.grubnash.boss.short} or finish restoring Withy Green to get there.`, true); const row = document.getElementById('buy-' + (a || 'hen')) || document.getElementById('livestock-market'); if (!row) return; row.scrollIntoView({ behavior: S().settings.reduceFx ? 'auto' : 'smooth', block: 'center' }); row.classList.remove('spotlight'); void row.offsetWidth; row.classList.add('spotlight'); const b = row.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); },
  openquest: a => { const st = DQ.questState(D.QM[a]); UI.questTab = st === 'new' ? 'available' : st === 'done' ? 'done' : st === 'locked' ? 'upcoming' : 'active'; UI.tab.questSelected = a; if (UI.view === 'quests') UI.render(false); else DQ.go('quests'); },
  plotpick: a => { if (!lrFarm()) return UI.DO.plot(a); UI.farmPlot = +a; DQ.sfx('tab'); R(); },
  plot: a => { const p = S().farm.plots[a]; if (DQ.plotRipe(p)) DQ.harvest(+a); else if (!p.crop) { if (!UI.seed) return DQ.toast('Pick a seed to plant first. The shop sells them.', true); DQ.plant(+a, UI.seed); } else DQ.toast(`${D.CROP[p.crop].name} is still growing`); },
  plantall: () => { if (!UI.seed) return DQ.toast('Pick a seed to plant first', true); if (!DQ.plantAll(UI.seed)) DQ.toast('No empty plots, or no seeds left'); },
  harvestall: () => DQ.harvestAll(),
  autoreplant: () => { S().farm.autoReplant = !S().farm.autoReplant; R(); },
  buyplot: () => DQ.buyPlot(), buypen: () => DQ.buyPen(), buyanimal: a => DQ.buyAnimal(a),
  sellanimal: a => { const i = +a, an = S().farm.animals[i]; if (!an) return; const A = D.ANIMAL[an.id]; DQ.modal({ title: `Sell ${an.name}?`, body: `<p>The livestock trader pays <b>${fmt(DQ.animalSellPrice(i))} coins</b> for ${esc(an.name)} the ${esc(A.name.toLowerCase())}${an.stored ? `, and you collect the ${an.stored} ${esc(D.ITEMS[A.prod].name.toLowerCase())} waiting first` : ''}. The pen is then free for another animal.</p>`, actions: [{ label: `Sell for ${fmt(DQ.animalSellPrice(i))}`, primary: true, role: 'danger', fn: () => { DQ.sellAnimal(i); UI.render(false); } }, { label: 'Keep' }] }); },
  collect: a => DQ.collect(+a), collectall: () => DQ.collectAll(), petanimal: a => DQ.petAnimal(+a),
  filltrough: () => DQ.fillTrough(), makefeed: () => DQ.makeFeed(),
  buyhouse: () => DQ.buyHouse(), buildroom: a => DQ.buildRoom(a), furnish: a => DQ.furnish(a),
  hire: a => DQ.hire(+a), dismiss: a => DQ.modal({ title: 'Dismiss this worker?', body: '<p>They’ll leave, and take what they’ve learned with them.</p>', actions: [{ label: 'Dismiss', primary: true, role: 'danger', fn: () => DQ.dismiss(a) }, { label: 'Keep them' }] }),
  assign: (a, b) => DQ.assign(a, b || null),
  refreshboard: () => DQ.refreshBoard(GT() - S().hire.at < 600000),
  beasttab: a => { UI.beastTab = a; R(); },
  setpet: a => { DQ.setPet(a); DQ.sfx('perk'); UI.renderHud(); R(); },
  setpet2: a => { if (DQ.setPet2(a)) { DQ.sfx('perk'); UI.renderHud(); R(); } },
  buypet: a => { const p = D.PET[a]; if (S().coins < p.src.price) return DQ.toast('Not enough coins', true); S().coins -= p.src.price; DQ.awardPet(a); UI.renderHud(); R(); },
  petpet: () => { const p = S().pets.active && D.PET[S().pets.active]; if (!p) return; DQ.sfx('perk'); DQ.floatAt($('.hud-pet'), '♥', '#f08aa0'); DQ.flash($('.hud-pet'), 'hop'); },
});
const refresh = () => UI.refresh();
DQ.on('farm', () => { if (UI.view === 'farming') refresh(); });
DQ.on('house', () => { UI.renderHud(); if (UI.view === 'house' || UI.view === 'farming') refresh(); });
DQ.on('workers', () => { if (UI.view === 'hirelings') refresh(); });
DQ.on('pets', () => { UI.renderHud(); if (UI.view === 'bestiary' || UI.view === 'overview') refresh(); });
/* A plain reminder that the game carries on while closed */
DQ.on('act', () => {
  if (!DQ.act || S().seen.offlineTip || S().playtime < 240000) return; S().seen.offlineTip = 1;
  setTimeout(() => DQ.notify({ kind: 'info', key: 'offline', icon: 'clock', col: '#8fc7ff', title: 'You can close the game', text: `You will keep ${DQ.actLabel().toLowerCase()} while you are away. ${DQ.offlinePolicy()}`, sound: false, ttl: 12000 }), 1500);
});

/* ---------- Combat loot: session log, flying loot and loot-table tooltips ---------- */
DQ.lootLog = []; DQ.lootSum = { kills: 0, coins: 0, items: 0 };
const lootRow = e => { const it = D.ITEMS[e.id], where = e.coins ? 'Coins' : e.where || 'Backpack'; return `<div class="lootrow${e.coins ? ' coins' : ''}" style="--c:${e.rar[2]}" ${e.coins ? '' : `data-do="showitem" data-a="${e.id}" data-tip="text:Open it in your ${where.toLowerCase()}"`}><span class="itm sm" style="--c:${it.col}" data-tip="item:${e.id}">${DQ.itemIco(it)}</span><span class="ln">${e.coins ? `${it.name} <b class="mono">${fmt(e.n)} coins</b>` : `${e.n > 1 ? `<b class="mono">${fmtK(e.n)}×</b> ` : ''}${it.name}${DQ.itemBonusHtml(e.id)}${UI.bundleLinks?.(e.id)||''}`}</span><span class="rar">${e.rar[1]}<small class="where ${where === 'Bank' ? 'bank' : ''}">${where === 'Bank' ? 'To the bank (backpack full)' : where === 'Coins' ? '' : '→ ' + where}</small></span></div>`; };
UI.lootPanel = () => `<section class="panel lootp"><div class="phead"><h2>Loot</h2><small class="mono" id="lootsum">${DQ.lootSum.kills} defeated, ${fmt(DQ.lootSum.coins)} coins, ${DQ.lootSum.items} items this session</small></div><div class="lootlist" id="lootbox">${DQ.lootLog.length ? DQ.lootLog.slice(0, 8).map(lootRow).join('') : '<p class="dim sm" style="margin:0">Monsters drop coins, gear, gems, seeds and the odd treasure chest. Hover one to see its drops.</p>'}</div></section>`;
DQ.on('loot', (m, drops, c) => {
  DQ.lootSum.kills++; DQ.lootSum.coins += c + drops.filter(d => d.coins).reduce((a, d) => a + d.n, 0); DQ.lootSum.items += drops.filter(d => !d.coins).length;
  drops.forEach(d => { if (!d.coins) d.where = DQ.S.inv[d.id] ? 'Backpack' : DQ.S.bank[d.id] ? 'Bank' : 'Equipped'; const last=DQ.lootLog[0]; if(last && last.id===d.id && last.where===d.where && last.coins===d.coins && last.rar[0]===d.rar[0]) last.n+=d.n; else DQ.lootLog.unshift({...d}); }); DQ.lootLog.length = Math.min(DQ.lootLog.length, 30);
  const box = $('#lootbox'), sum = $('#lootsum'); if (sum) sum.textContent = `${DQ.lootSum.kills} defeated, ${fmt(DQ.lootSum.coins)} coins, ${DQ.lootSum.items} items this session`;
  if (!box || !drops.length) return;
  box.innerHTML = DQ.lootLog.slice(0, 8).map(lootRow).join(''); [...box.children].slice(0, drops.length).forEach(r => r.classList.add('fresh'));
  const from = $('#av-foe'); if (!from || S().settings.reduceFx || document.hidden) return;
  const a = from.getBoundingClientRect(), b = box.getBoundingClientRect(), fx = $('#fx');
  drops.slice(0, 4).forEach((d, i) => {
    /* uncommon and rarer drops glint as they fly (polish stage 1, js/weight.js) */
    const it = D.ITEMS[d.id], g = !d.coins && DQ.weight && DQ.weight.dropTier(d), el = document.createElement('div'); el.className = 'flyloot' + (g && g.glint ? ` glint glint-${g.band}` : ''); el.style.setProperty('--c', d.rar[2]); if (g && g.glint) el.style.setProperty('--glint-c', g.col); el.innerHTML = DQ.itemIco(it);
    el.style.left = DQ.toPage(a.left + a.width / 2) + 'px'; el.style.top = DQ.toPage(a.top + a.height / 2) + 'px'; fx.appendChild(el);
    const dx = DQ.toPage(b.left + 30 - (a.left + a.width / 2)), dy = DQ.toPage(b.top + 20 - (a.top + a.height / 2)), up = -60 - Math.random() * 40, sx = (Math.random() - .5) * 80;
    el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: `translate(calc(-50% + ${sx}px),calc(-50% + ${up}px)) scale(1.3)`, opacity: 1, offset: .35 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7)`, opacity: .9 }], { duration: 900, delay: i * 120, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' }).onfinish = () => el.remove();
  });
});
DQ.tips.mon = id => {
  const m = D.MON[id], seen = S().beast.drops, k = S().beast.kills[id] || 0;
  const rows = D.RARITY.map(r => { const ds = m.drops.filter(d => D.rarityOf(d[2])[0] === r[0]); if (!ds.length) return ''; const known = ds.filter(d => seen[id + ':' + d[0]] || (DQ.knows && DQ.knows(m, 'drops'))).map(d => D.ITEMS[d[0]].name), unk = ds.length - known.length; return `<div style="color:${r[2]}">${r[1]}: ${known.join(', ')}${known.length && unk ? ', ' : ''}${unk ? `${unk} undiscovered` : ''}</div>`; }).join('');
  return `<b style="color:${m.col}">${esc(m.name)}</b><em>${k ? fmt(k) + ' defeated' : 'Not yet defeated'}, drops coins (${m.coins[0]}-${m.coins[1]})</em>${rows}<div class="dim">Research it to see every drop</div>`;
};

/* Open an item wherever it is: backpack first, then bank */
UI.showItem = id => { const inPack = !!DQ.S.inv[id]; UI.sel = id; UI.selFrom = inPack ? 'pack' : 'bank'; if (!DQ.have(id)) { DQ.go('character'); return DQ.toast('That item is equipped or already used'); } DQ.go(inPack ? 'character' : 'bank'); if (UI.view === (inPack ? 'character' : 'bank')) UI.render(false); };
UI.DO.showitem = a => UI.showItem(a);
})();
