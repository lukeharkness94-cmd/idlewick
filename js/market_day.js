/* Idlewick: market day (owner, 4 Dec 2026: "a rotating market day in one town at a time; unlocking stays permissive").
   One town a day has its market day, in the map's order, set by the player's own calendar date (day number mod 8:
   nothing is saved, nothing is missed, nobody is punished for not logging in). If the hero has not reached that town
   yet there is no market day that day. While the hero stands in the market town its shop's shelf prices are 10% lower
   and everything sold there pays 10% more.
   The two prices are changed in one place, on top of DQ.buyPrice and DQ.sellPrice (engine.js), so cards, buttons,
   UI.money, the hold-to-confirm threshold, Max counts and the purchase itself all read the same figure. A buy price
   is never under 1 coin and an item's sale price is never above its own shelf price, so there is nothing to buy and
   sell back at a profit. The rare shelf, caches and the tonic (shops.js), local supplies, buildings and workshop ranks
   have their own prices and are untouched.
   Never in a forecast, a simulation or time away (those use the plain prices); scripts/sim-economy.cjs does not load
   this file. Automated browsers get plain prices on every date unless localStorage['idlewick.market'] = '1', so tests
   that read prices do not change with the calendar. Tests set DQ.marketDate (a Date) to choose the day. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico } = Q;
if (!Q.buyPrice || !Q.sellPrice || Q.marketTown) return;
D.MARKET_DAY = { off: .10, more: .10 };
const automated = () => { try { return typeof navigator !== 'undefined' && !!navigator.webdriver && localStorage.getItem('idlewick.market') !== '1'; } catch (e) { return true; } };
/* the day number of a local calendar date, and the town whose turn it is */
Q.marketDayNumber = (d = Q.marketDate || new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
Q.marketTurn = d => D.TOWNS[((Q.marketDayNumber(d) % D.TOWNS.length) + D.TOWNS.length) % D.TOWNS.length].id;
/* today's market town, or null: the town whose turn it is, if the hero has reached it */
Q.marketTown = () => { if (!Q.S || Q.forecasting || (Q.sim && Q.sim.on) || automated()) return null; const id = Q.marketTurn(); return Q.townUnlocked(id) ? id : null; };
Q.marketHere = () => { const id = Q.marketTown(); return !!id && S().town === id; };
/* a market town's own prices are always as good as a market day's (js/town_spec.js); the better of the two counts */
const cut = k => Math.max(Q.marketHere() ? D.MARKET_DAY[k] : 0, Q.specMarket ? Q.specMarket() : 0);
const buy0 = Q.buyPrice, sell0 = Q.sellPrice;
/* the shelf price never drops under what the same item sells for (so the discount opens no loop), and the sale price
   never rises over the day's shelf price; an item whose plain sale already beats its shelf price is left alone */
Q.buyPrice = id => { const p = buy0(id), c = cut('off'); if (!p || !c) return p; const s = sell0(id); return s > p ? p : Math.max(1, s, Math.round(p * (1 - c))); };
Q.sellPrice = id => { const p = sell0(id), c = cut('more'); if (!p || !c) return p; const it = D.ITEMS[id], up = Math.round(p * (1 + c));
  return it && it.buy > 0 ? Math.max(p, Math.min(up, Q.buyPrice(id))) : up; };
/* one plain sentence, the same everywhere it is shown */
Q.marketLine = () => { const id = Q.marketTown(); return id ? `Market day in ${D.TOWN[id].name}: shop prices 10% off, sales pay 10% more` : ''; };
/* the shop header: a tag in the market town's shop, a quieter pointer to it in the others */
UI.marketTag = () => { const id = Q.marketTown(), own = Q.specMarket ? Q.specMarket() : 0;
  if (own && Q.townSpecSays) return `<span class="market-tag" data-tip="text:${esc(Q.townSpecSays(S().town, 'market'))}">${ico('coin')}Market town</span>`; if (!id) return '';
  return S().town === id ? `<span class="market-tag" data-tip="text:${esc(Q.marketLine())}">${ico('coin')}Market day</span>` : `<span class="market-tag else" data-tip="text:${esc(Q.marketLine())}">Market day in ${esc(D.TOWN[id].name)}</span>`; };
/* the map: the town's marker and its row in the list say so, and its page names the shop's day */
const map0 = UI.V.map;
if (map0) UI.V.map = (...a) => { let h = map0(...a); const id = Q.marketTown(); if (!id) return h; const t = D.TOWN[id], line = esc(Q.marketLine());
  h = h.split(`data-do="mapsel" data-a="${id}"`).join(`data-do="mapsel" data-a="${id}" data-tip="text:${line}" data-market="1"`);
  h = h.replace(new RegExp(`(data-market="1" aria-pressed="[a-z]+">[\\s\\S]*?<b>${esc(t.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</b>)(<small>)?`), (m, a, small) => a + (small ? '<small>Market day, ' : '<small>Market day</small>')); /* a town with nothing else to say has no second line of its own */
  if ((UI.mapSel || S().town) === id) h = h.replace(`${ico('shop')}Shop</span>`, `${ico('shop')}Shop, market day</span>`).replace('<span class="rw" style="--c:#d8a64a">' + ico('shop') + 'Shop, market day', `<span class="rw market-rw" data-tip="text:${line}" style="--c:#d8a64a">${ico('shop')}Shop, market day`);
  return h; };
})();
