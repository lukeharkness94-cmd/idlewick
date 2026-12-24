/* House safes (polish sweep decision 27; owner, 21 Dec 2026: "Blueprints for house safes"). Thieving's own output: the
   first time each town's heist lock opens, the hero keeps that town's safe blueprint (a kept thing, not a pack item, saved
   in S.safes.bp). Fitted in the town's house from the Houses tab, it spends the blueprint and holds D.HOUSE_SAFE.hours
   more hours of rent in the strongbox; it stands beside the strongbox in the room. Spent and saved together or not at
   all; a lock opened before this rule gives its blueprint on load. Never in a forecast. tests/house-safes.cjs. */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt, UI = Q.ui || (Q.ui = {}), S = () => Q.S, esc = Q.esc || (s => String(s)), fmt = Q.fmt || (n => String(n));
D.HOUSE_SAFE = { hours: 12, heist: {} };
for (const n of Object.values(D.NODE || {})) if (n && n.job === 'heist' && n.town && !D.HOUSE_SAFE.heist[n.town]) D.HOUSE_SAFE.heist[n.town] = n.id;
const heistOf = town => { const id = D.HOUSE_SAFE.heist[town]; return id ? (D.NODE['thieve:' + id] || Object.values(D.NODE).find(n => n.id === id && n.job === 'heist')) : null; };
/* the saved state, tidied quietly: unknown towns dropped */
const Z = () => { const s = S(); let z = s.safes; if (!z || typeof z !== 'object' || Array.isArray(z)) z = s.safes = {};
  for (const k of ['bp', 'fit']) { const o = z[k] && typeof z[k] === 'object' && !Array.isArray(z[k]) ? z[k] : {}; z[k] = {}; for (const t of Object.keys(o)) if (D.HOUSES && D.HOUSES[t] && o[t]) z[k][t] = 1; }
  return z; };
Q.safeBlueprint = town => !!Z().bp[town];
Q.safeFitted = town => !!Z().fit[town];
const grant = town => { if (!D.HOUSES || !D.HOUSES[town] || Q.forecasting) return false; const z = Z(); if (z.bp[town] || z.fit[town]) return false; z.bp[town] = 1; return true; };
/* the first opening of a town's heist gives its blueprint (live and away; a forecast never) */
if (Q.heistPay) { const p0 = Q.heistPay; Q.heistPay = (n, f = 1) => { const r = p0(n, f);
  if (n && n.job === 'heist' && f >= 1 && grant(n.town) && Q.notify) { const T = D.TOWN[n.town] || {};
    Q.notify({ kind: 'find', key: 'safebp:' + n.town, icon: 'coin', col: '#c9b27a', title: `${T.name} safe blueprint`, text: `From the ${n.name.toLowerCase()}. Fit it in your ${T.name} house: the strongbox holds ${D.HOUSE_SAFE.hours} more hours of rent.`, action: { label: 'Houses', fn: () => { UI.tab.houseTown = n.town; UI.tab.houseTab = 'ups'; Q.go('houses'); } } }); }
  return r; }; }
/* a lock opened before this rule: its blueprint is waiting */
(Q.saveChecks = Q.saveChecks || []).push(st => { const open = (st.thief && st.thief.open) || {}; let z = st.safes; if (!z || typeof z !== 'object') z = st.safes = {}; z.bp = z.bp || {}; z.fit = z.fit || {};
  for (const [t, id] of Object.entries(D.HOUSE_SAFE.heist)) if (open[id] && !z.fit[t]) z.bp[t] = 1;
  for (const k of ['bp', 'fit']) for (const t of Object.keys(z[k])) if (!D.HOUSES || !D.HOUSES[t]) delete z[k][t]; });
/* the strongbox holds more with a safe fitted */
if (Q.houseCap) { const c0 = Q.houseCap; Q.houseCap = town => c0(town) + (S() && Q.safeFitted(town) ? D.HOUSE_SAFE.hours : 0); }
/* fitting it: the house must be yours and the blueprint held; the rent waiting is unchanged; saved together or not at all */
Q.safeWhy = town => !D.HOUSES || !D.HOUSES[town] ? 'No house here.' : Q.safeFitted(town) ? 'A safe is fitted.' : !Q.houseOwned || !Q.houseOwned(town) ? `Buy the ${D.TOWN[town].name} house first.` : !Q.safeBlueprint(town) ? `Crack ${D.TOWN[town].name}'s heist for the blueprint.` : Q.houseBoxed && !Q.houseBoxed(town) ? 'Make this house a strongroom first.' : '';
Q.safeFit = town => { if (Q.forecasting || Q.safeWhy(town)) return false; const before = JSON.parse(JSON.stringify(S().safes || {})), decor = S().decor && JSON.parse(JSON.stringify(S().decor));
  const z = Z(); delete z.bp[town]; z.fit[town] = 1; if (Q.houseTidy) Q.houseTidy(town);
  if (Q.save && Q.save() === false) { S().safes = before; if (decor) S().decor = decor; return false; }
  if (Q.sfx) Q.sfx('craft'); return true; };
/* the safe in the room, beside the strongbox: painted by hand in js/hand_rooms_3.js, 64 art pixels to its 16 */
const SAFE = { x: 80, y: 29 }, safes = {};
if (A) A.houseSafeUrl = (k = 1) => { const H3 = A.ROOMS && A.ROOMS.house; if (!H3) return ''; const K = A.fineK ? A.fineK(k) : 1; if (safes[K]) return safes[K];
  const u = A.ROOMS.canvas(H3.safe(), 16 * K, 16 * K).toDataURL(); if (K > 1 && A.setLogical) A.setLogical(u, 16, 16); return (safes[K] = u); };
if (UI.houseScene && A && A.houseSafeUrl) { const h0 = UI.houseScene; UI.houseScene = town => { const h = h0(town); if (!Q.safeFitted(town) || !Q.houseOwned(town) || !Q.houseBoxed(town)) return h; const k = Q.houseSceneK ? Q.houseSceneK() : 6, i = h.lastIndexOf('</div>');
  return h.slice(0, i) + `<img class="pxa hs-safe" src="${A.houseSafeUrl(k)}" style="--x:${SAFE.x};--y:${SAFE.y}" alt="" draggable="false">` + h.slice(i); }; }
/* the house card: one line for the safe under the upgrades (js/houses.js UI.houseBody asks for it) */
const safeHtml = t => { const T = D.TOWN[t] || {}, n = heistOf(t);
  if (Q.safeFitted(t)) return `<div class="house-safe done"><small class="k">Safe</small><p>Safe fitted: the strongbox holds ${D.HOUSE_SAFE.hours} more hours.</p></div>`;
  if (Q.safeBlueprint(t)) { const why = Q.safeWhy(t); return `<div class="house-safe"><small class="k">Safe</small><p><b>${esc(T.name)} safe blueprint</b>: the strongbox holds ${D.HOUSE_SAFE.hours} more hours of rent.</p><div class="btnrow">${why ? `<small class="hc-why">${esc(why)}</small>` : ''}<button class="btn" data-do="housesafe" data-a="${t}" ${why ? 'disabled' : ''}>Fit the safe</button></div></div>`; }
  return `<div class="house-safe dim"><small class="k">Safe</small><p>Crack ${esc(T.name)}'s heist${n ? ` (Thieving ${n.lvl})` : ''} for a safe blueprint: ${D.HOUSE_SAFE.hours} more hours in the strongbox.</p></div>`; };
UI.houseSafeHtml = safeHtml;
UI.DO = UI.DO || {};
UI.DO.housesafe = t => { if (Q.safeFit(t)) { if (Q.notify) Q.notify({ kind: 'info', key: 'safefit:' + t, icon: 'coin', col: '#c9b27a', title: 'Safe fitted', text: `Your ${D.TOWN[t].name} strongbox now holds ${Q.houseCap(t)} hours of rent.` }); } UI.render(false); };
/* the heist's detail says what its first opening keeps, on a line of its own */
if (UI.thiefJobHtml) { const j0 = UI.thiefJobHtml; UI.thiefJobHtml = n => { const h = j0(n);
  return n && n.job === 'heist' && !Q.safeBlueprint(n.town) && !Q.safeFitted(n.town) ? `${h}<p class="thief-bp">${Q.ico ? Q.ico('coin') : ''}<span>First opening also keeps the ${esc((D.TOWN[n.town] || {}).name)} safe blueprint: 12 more hours of rent in your house there.</span></p>` : h; }; }
})();
