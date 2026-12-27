/* Idlewick: what a town is known for (owner, 24 Dec 2026: "They build the speciality", "Free, but it lasts a day").
   Once every building in a town is restored it can be made one of three things, for nothing, and changed again a day
   later. What it does works wherever the hero is, and it takes the place of the +1% XP the town's improvements used to
   give for standing there: each improvement (js/town_improve.js) makes the speciality stronger instead, whichever it is.
     market     that town's shop is always at market-day prices: 10% off and 10% more for what you sell, 1% better each
                way for an improvement (15% with all five). It never adds to a real market day; the better one counts.
     craft      orders on the Notice board pay 5% more coins, 1% more for an improvement (10%). Craft towns add up.
     festival   one day a week every skill earns 5% more XP, 1% more for an improvement (10%), away or not. Each town
                has its own weekday (the day its festival was funded on, if it was); where two share a day the better
                one counts, and a funded festival's own 10% in its town isn't added to.
   All of it waits while a building there is damaged. The town is dressed for it in its scene (js/town_spec_art.js).
   Saved in S.townSpec { town: { id, at } } (at: the clock when it was chosen); a save whose improvements were giving XP
   starts those towns as festival towns, the one that still does. tests/town-spec.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
if (!D.TOWN_IMPROVE || !Q.townImps) return;
const esc = Q.esc || (s => String(s)), DAY = 86400000, DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
D.TOWN_SPEC = {
  ids: ['market', 'craft', 'festival'], hold: DAY,
  base: { market: .10, craft: .05, festival: .05 }, each: .01,
  names: { market: 'Market town', craft: 'Craft town', festival: 'Festival town' },
  icons: { market: 'coin', craft: 'smithing', festival: 'star' },
  lines: { market: 'The traders stop packing up at night, and every day is market day.', craft: 'Word gets about that the work done here is good, and people pay for it.', festival: 'The town takes a day off every week, and everybody down the road hears about it.' },
  /* the first towns a hero restores have the weekend */
  days: { willowbrook: 6, mossbarrow: 0, saltmere: 5, ironpeak: 3, gloomfen: 1, emberfall: 4, skyreach: 2, hollow: 0 }
};
const T = D.TOWN_SPEC, now = () => Q.specNow || Date.now(), name = t => D.TOWN[t].name.replace(/^The /, 'the '), pct = x => Math.round(x * 100) + '%';
const off = () => Q.forecasting || (Q.sim && Q.sim.on);

(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.townSpec, out = {};
  if (z && typeof z === 'object' && !Array.isArray(z)) { for (const [t, x] of Object.entries(z)) if (T.days[t] !== undefined && x && T.ids.includes(x.id)) out[t] = { id: x.id, at: Math.min(now(), Math.max(0, +x.at || 0)) }; }
  else for (const [t, list] of Object.entries(st.townImp || {})) if (Array.isArray(list) && list.length) out[t] = { id: 'festival', at: 0 };
  st.townSpec = out; });
const Z = () => { const s = S(); if (!s.townSpec || typeof s.townSpec !== 'object') s.townSpec = {}; return s.townSpec; };

Q.townSpecOpen = town => T.days[town] !== undefined && Q.townImpOpen(town);
Q.townSpec = town => (S() && Z()[town] && Q.townSpecOpen(town) ? Z()[town].id : null);
/* nothing while a building there is damaged, as with the town's own reward */
Q.townSpecActive = town => { const id = Q.townSpec(town); return id && (!Q.townRewardActive || Q.townRewardActive(town)) ? id : null; };
/* what the scene is dressed as */
Q.townSpecShown = town => Q.townSpec(town) || '';
Q.townSpecRate = (town, id = Q.townSpec(town), n = Q.townImps(town).length) => (T.ids.includes(id) ? T.base[id] + T.each * n : 0);
const towns = id => D.TOWNS.map(t => t.id).filter(t => Q.townSpecActive(t) === id);
Q.townSpecDay = town => { const d = ((S().worldKept || {}).festivals || {})[town]; return Number.isInteger(d) ? d : T.days[town]; };
Q.townSpecHeld = town => { const x = S() && Z()[town]; return x ? Math.max(0, T.hold - (now() - x.at)) : 0; };
Q.townSpecWhy = (town, id) => { if (off()) return 'Not in a forecast.'; if (!T.ids.includes(id) || T.days[town] === undefined) return 'There’s nothing like that.'; if (!Q.townSpecOpen(town)) return `Restore every building in ${name(town)} first.`;
  if (Q.townSpec(town) === id) return 'Chosen.'; const h = Q.townSpecHeld(town); return h > 0 ? `You can change what the town is known for in ${h > 3600000 ? Math.ceil(h / 3600000) + ' hours' : Math.ceil(h / 60000) + ' min'}.` : ''; };
Q.townSpecSet = (town, id) => { if (Q.townSpecWhy(town, id)) return false; const was = Z()[town]; Z()[town] = { id, at: now() };
  if (Q.save && Q.save() === false) { if (was) Z()[town] = was; else delete Z()[town]; if (Q.toast) Q.toast('That could not be saved, so the town stays as it was.', true); return false; }
  if (Q.sfx) Q.sfx('quest'); if (Q.fxDirty) Q.fxDirty(); if (Q.emit) Q.emit('townimp'); return true; };

/* market: js/market_day.js asks for the best cut in the shop you are standing in. Forecasts and time away use plain prices */
Q.specMarket = () => (S() && !off() && Q.townSpecActive(S().town) === 'market' ? Q.townSpecRate(S().town) : 0);
/* craft: what an order pays (js/depth.js) */
Q.specCraft = () => (S() ? towns('craft').reduce((n, t) => n + Q.townSpecRate(t), 0) : 0);
Q.specCraftSays = () => { const L = towns('craft'), p = pct(Q.specCraft()); return L.length === 1 ? `${name(L[0]).replace(/^the /, 'The ')} is a craft town, so orders pay ${p} more coins.` : `You have ${L.length} craft towns, so orders pay ${p} more coins.`; };
Q.orderCoins = o => Math.round(((o && o.coins) || 0) * (1 + Q.specCraft()));
/* festival: the best of the towns whose day it is */
const today = () => new Date(Q.specNow || Date.now()).getDay();
Q.specFestival = () => { if (!S()) return null; let best = null; for (const t of towns('festival')) if (Q.townSpecDay(t) === today()) { const r = Q.townSpecRate(t); if (!best || r > best.rate) best = { town: t, rate: r }; } return best; };
if (Q.extraXp) { const xp0 = Q.extraXp; Q.extraXp = sk => { const x = xp0(sk), f = S() && Q.specFestival(); if (!f) return x; const own = !(Q.sim && Q.sim.on) && Q.festivalToday && Q.festivalToday(S().town) ? .1 : 0; return x + Math.max(0, f.rate - own); }; }

/* ---------- in words ---------- */
Q.townSpecSays = (town, id, n = Q.townImps(town).length) => { const r = pct(Q.townSpecRate(town, id, n)); return id === 'market' ? `Every day in ${name(town)}’s shop, prices are ${r} lower and it pays ${r} more for what you sell.` : id === 'craft' ? `Every order on the Notice board pays ${r} more coins.` : `On ${DAYS[Q.townSpecDay(town)]}s, every skill earns ${r} more XP, wherever you are.`; };
/* what an improvement does for it: the next one, or one that is built */
Q.townSpecNext = (town, kind) => { const id = Q.townSpec(town), n = Q.townImps(town).length; if (!id) return 'Makes what the town is known for 1% better, once you’ve chosen what that is.'; if (Q.townImpHas(town, kind)) return Q.townSpecSays(town, id);
  const a = pct(Q.townSpecRate(town, id, n)), b = pct(Q.townSpecRate(town, id, n + 1)); return id === 'market' ? `Prices in the shop here would be ${b} better, up from ${a}.` : id === 'craft' ? `Orders would pay ${b} more coins, up from ${a}.` : `On ${DAYS[Q.townSpecDay(town)]}s your skills would earn ${b} more XP, up from ${a}.`; };

/* ---------- Town projects: three to pick from, above the improvements ---------- */
const ico = n => (Q.ico ? Q.ico(n) : '');
UI.townSpecRow = town => { const cur = Q.townSpec(town), sel = UI.tab.townSpec;
  return `<div class="town-imps town-specs" role="group" aria-label="What ${esc(name(town))} is known for"><small class="k">Known for</small><div class="ti-row">${T.ids.map(id => `<button class="ti-pick ${id === cur ? 'done' : ''} ${id === sel ? 'on' : ''}" data-do="townspecpick" data-a="${id}" aria-pressed="${id === sel}" aria-label="${T.names[id]}${id === cur ? ': chosen' : ''}">${id === cur ? ico('check') : ''}<span>${T.names[id]}</span></button>`).join('')}</div></div>`; };
/* a restored town with nothing chosen yet asks, until you pick something else to look at */
const askCard = town => `<section class="panel project-card town-imp-card town-spec-card"><div class="phead"><div><small class="site-now ps-needs">${esc(D.TOWN[town].name)}, every building restored</small><h2>What should this town be known for?</h2></div></div>
    <div class="project-detail"><p class="proj-story">Choosing is free, and you can choose again after a day.</p><div class="ts-asks">${T.ids.map(id => `<button class="ts-ask" data-do="townspecpick" data-a="${id}">${ico(T.icons[id])}<span><b>${T.names[id]}</b><small>${esc(Q.townSpecSays(town, id))}</small></span></button>`).join('')}</div></div></section>`;
/* the note as a town's last building goes up (js/journey.js) */
Q.townSpecAsk = town => (Q.townSpecOpen(town) && !Q.townSpec(town) ? ` That’s every building in ${name(town)}, so you can choose what the town is known for.` : '');
UI.townSpecCard = town => { const id = UI.tab.townSpec; if (!T.ids.includes(id)) return !UI.tab.townImp && UI.tab.sitePicked !== town && Q.townSpecOpen(town) && !Q.townSpec(town) ? askCard(town) : ''; const cur = Q.townSpec(town) === id, why = cur ? '' : Q.townSpecWhy(town, id), n = Q.townImps(town).length, all = D.TOWN_IMPROVE.kinds.length, hurt = cur && !Q.townSpecActive(town);
  const best = id === 'festival' && Q.specFestival(), also = id === 'craft' ? D.TOWNS.map(t => t.id).filter(t => t !== town && Q.townSpec(t) === 'craft').length : 0, share = id === 'festival' ? D.TOWNS.map(t => t.id).filter(t => t !== town && Q.townSpec(t) === 'festival' && Q.townSpecDay(t) === Q.townSpecDay(town)) : [];
  const notes = [n < all ? `Each improvement you build here adds 1%, up to ${pct(Q.townSpecRate(town, id, all))}.` : '', also ? `This adds to your ${also === 1 ? 'other craft town' : `${also} other craft towns`}.` : '', share.length ? `${esc(name(share[0]).replace(/^the /, 'The '))} keeps the same day, and only the better of the two counts.` : '', hurt ? 'The bonus has stopped until the damaged building is mended.' : ''].filter(Boolean);
  return `<section class="panel project-card town-imp-card town-spec-card ${cur ? 'done' : ''}"><div class="phead"><div><small class="site-now ps-${cur ? 'done' : 'needs'}">${esc(D.TOWN[town].name)}, ${cur ? 'known for this' : 'speciality'}</small><h2>${T.names[id]}</h2></div></div>
    <div class="project-detail"><p class="proj-story">${esc(T.lines[id])}</p><p class="proj-benefit">${ico(cur ? 'check' : 'star')}${esc(Q.townSpecSays(town, id))}</p>${notes.map(x => `<p class="ts-note">${x}</p>`).join('')}</div>
    ${cur ? '' : `<div class="btnrow project-actions"><button class="btn primary" data-do="townspec" data-a="${town}|${id}" ${why ? 'disabled' : ''}>Become a ${T.names[id].toLowerCase()}</button><small class="hc-why">${esc(why || 'Free. You can choose again after a day.')}</small></div>`}</section>`; };
UI.DO = UI.DO || {};
UI.DO.townspecpick = id => { if (!T.ids.includes(id)) return; UI.tab.townSpec = id; UI.tab.townImp = null; if (Q.sfx) Q.sfx('page'); UI.render(false); };
UI.DO.townspec = a => { const [t, id] = String(a).split('|'), why = Q.townSpecWhy(t, id); if (why) { if (Q.toast) Q.toast(why, true); return; } if (Q.townSpecSet(t, id)) { if (UI.renderHud) UI.renderHud(); UI.render(false); } };
for (const k of ['townimppick', 'projectpick', 'openproject']) { const p0 = UI.DO[k]; if (p0) UI.DO[k] = (a, ...z) => { UI.tab.townSpec = null; if (k !== 'townimppick') UI.tab.sitePicked = (D.PROJECTS[a] || {}).town; return p0(a, ...z); }; }
/* the day itself: a tag where a funded festival's goes; Home says so from any town (far) */
if (UI.festivalTag) { const t0 = UI.festivalTag; UI.festivalTag = far => t0() || (() => { const f = S() && Q.specFestival(); if (!f) return ''; const here = S().town === f.town; if (!here && !far) return ''; return `<span class="market-tag festival-tag ${here ? '' : 'far'}" data-tip="text:${esc(`${name(f.town).replace(/^the /, 'The ')} keeps every ${DAYS[today()]} as a festival: all your skills earn ${pct(f.rate)} more XP today, wherever you are.`)}">${ico('star')}${here ? 'Festival today' : `Festival in ${esc(name(f.town))}`}</span>`; })(); }
if (Q.worldFestival) { const w0 = Q.worldFestival; Q.worldFestival = () => { const f = !w0() && S() && Q.specFestival(); return f ? f.town === S().town : w0(); }; }
})();
