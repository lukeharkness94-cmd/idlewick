/* Idlewick: paid offers that stay open (owner, 22 Dec 2026: "Not now", never "No thanks"). Someone has one thing for you
   at a price. It is asked once in Decisions waiting; Not now puts it on the Rare wares shelf of that town's shop, where it
   stays until it is bought. Nothing here ever ends an offer.
   An offer is registered with DQ.keptOffer({ key, town, price, left(st), row(x), buy(x) }):
     left(st)  what is still to buy on that save, or null: { id, name, giver, text, art, item }. item is a real item's id
               (its own picture, comparison and tooltip); a thing that is not a pack item gives art, a 64 × 64 drawing's id
     row(x)    the decision's words: { title, text }
     buy(x)    hands it over once the coins are paid and returns the line that says so
   What was put off is S.shelf ({ [key]: true }). Nothing runs in a forecast or a simulation. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S, fmt = n => Number(n).toLocaleString('en-GB');
const LIST = D.KEPT_OFFERS = [], by = key => LIST.find(o => o.key === key);
const off = () => !S() || Q.forecasting || (Q.sim && Q.sim.on);
const put = () => { const s = S(); if (!s.shelf || typeof s.shelf !== 'object' || Array.isArray(s.shelf)) s.shelf = {}; return s.shelf; };
const townName = o => D.TOWN[o.town].name;
/* one row in Decisions waiting, until it is bought or put off */
const ask = o => { if (off() || put()[o.key] || !Q.townUnlocked(o.town)) return; const x = o.left(S()); if (!x) return;
  const L = S().inbox || (S().inbox = []); if (L.some(e => e && e.id === o.key)) return;
  L.push({ id: o.key, type: o.key, at: Date.now(), ic: 'quest', col: '#f3d58a', price: o.price, town: o.town, ...(x.art ? { art: x.art } : {}), ...o.row(x),
    opts: [['buy', `Buy for ${fmt(o.price)} coins`, `${x.name}: ${x.text}`], ['no', 'Not now', `The offer stays on the Rare wares shelf in ${townName(o)}`]] });
  Q.emit && Q.emit('inbox'); };
Q.keptAsk = key => { const o = by(key); if (o) ask(o); };
Q.keptOffer = o => { LIST.push(o);
  (Q.inboxKinds = Q.inboxKinds || {})[o.key] = { resolve: (e, opt) => { const x = o.left(S()); if (!x) return 'Already settled.';
    if (opt === 'no') { put()[o.key] = true; return `${x.giver} leaves the ${Q.lowItem ? Q.lowItem(x.name) : x.name.toLowerCase()} at the shop in ${townName(o)}, on the Rare wares shelf.`; }
    if (S().coins < o.price) return null;
    S().coins -= o.price; delete put()[o.key]; return o.buy(x); } }; };
/* what waits on a town's shelf: [{ key, price, name, giver, text, art, item }] */
Q.keptOffers = (town = S().town) => LIST.filter(o => o.town === town && put()[o.key]).map(o => { const x = o.left(S()); return x && { ...x, key: o.key, price: o.price }; }).filter(Boolean);
/* the shelf's town for an item that is waiting on one (its source, js/item_navigation.js) */
Q.keptTownOf = item => { for (const o of LIST) { const x = S() && put()[o.key] ? o.left(S()) : null; if (x && x.item === item) return { town: o.town, key: o.key }; } return null; };
/* bought from the shelf: paid, handed over and saved together, or not at all */
Q.keptBuy = key => { const o = by(key), x = o && !off() && o.left(S()); if (!x || !put()[key]) return false;
  if (S().coins < o.price) { Q.toast && Q.toast('Not enough coins', true); return false; }
  const before = JSON.parse(JSON.stringify(S())); S().coins -= o.price; delete put()[key]; const line = o.buy(x); S().stats.bought = (S().stats.bought || 0) + 1;
  if (!Q.save()) { Q.S = before; Q.fxDirty(); return false; }
  Q.fxDirty(); Q.log && Q.log(line, 'good'); Q.emit && Q.emit('shop'); return true; };
Q.on && Q.on('ui', () => LIST.forEach(ask));
/* saves: only offers the game knows and that are still to buy; a waiting row that is bought, put off or worded by an older
   version goes, and is asked again in today's words */
(Q.saveChecks = Q.saveChecks || []).push(st => { if (!st) return; const z = st.shelf && typeof st.shelf === 'object' && !Array.isArray(st.shelf) ? st.shelf : {};
  st.shelf = Object.fromEntries(LIST.filter(o => z[o.key] === true && o.left(st)).map(o => [o.key, true]));
  if (Array.isArray(st.inbox)) st.inbox = st.inbox.filter(e => { const o = e && by(e.type); return !o || (e.id === o.key && !st.shelf[o.key] && !!o.left(st) && Array.isArray(e.opts) && e.opts.some(r => r && r[1] === 'Not now')); }); });
})();
