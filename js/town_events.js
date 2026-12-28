/* Idlewick: the towns' great events (owner, 28 Dec 2026, in place of the old decisions: "I wanted them to be big
   world-changing events"; words and numbers js/town_events_data.js, scenes js/town_event_art.js). Once every building in a
   town is restored its clock starts, one town at a time. Two small signs show in the town's scene, each with
   a line from somebody in the bell, and then the thing happens, once, for good. It only ever happens with somebody there to
   see it: time away moves the clock on but stops ten minutes short. The first time the hero looks at the town afterwards the
   scene plays the night through and settles on the new one. Nobody is asked to choose anything.

   Afterwards: Withy Green's river has withy eels (a fish nobody hears of before), Saltmere's ship has five decks to search
   from the Exploration page (js/town_event_ui.js), Mossbarrow's giant asks for meals, Cold Edge's mammoths are combed for
   wool, Mucklefen's mushrooms are felled, Smeltham's crystal is mined, Highstairs' whale takes the hero for a ride and the
   ghosts at the Hollow Crown have pockets like anybody else.

   Saved in S.events { on: { town: when }, seen: { town: true }, p: the clock, sign: how many signs told, ship: searches,
   meals, ate: when he last ate, ask: { id, n } }. Nothing in a forecast. */
(() => {
const Q = window.DQ, D = Q.data, E = D.TOWN_EVENTS, S = () => Q.S; if (!E) return;
const T = E.order, sh = E.ship, gi = E.giant, DECKS = sh.decks, SHIP = DECKS.reduce((n, d) => n + d.need, 0);
const whole = (v, most = 1e9) => (Number.isFinite(+v) && +v > 0 ? Math.min(most, Math.floor(+v)) : 0), GT = () => (S() && +S().gameTime) || 0;
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.events, out = { on: {}, seen: {}, p: 0, sign: 0, ship: 0, meals: 0 }; st.events = out; if (!z || typeof z !== 'object' || Array.isArray(z)) return;
  for (const t of T) { const v = z.on && z.on[t]; if (Number.isFinite(+v) && v !== null && v !== undefined && v !== false) { out.on[t] = Math.max(0, +v); if (z.seen && z.seen[t]) out.seen[t] = true; } }
  out.p = whole(z.p, E.wait); out.sign = whole(z.sign, 2); if (out.on[sh.town] !== undefined) out.ship = whole(z.ship);
  if (out.on[gi.town] !== undefined) { out.meals = whole(z.meals); if (Number.isFinite(+z.ate) && z.ate != null) out.ate = Math.max(0, Math.min(+st.gameTime || 0, +z.ate)); if (z.ask && D.ITEMS[z.ask.id] && D.ITEMS[z.ask.id].heal && whole(z.ask.n)) out.ask = { id: z.ask.id, n: whole(z.ask.n, gi.most) }; } });
const Z = () => { const s = S(); if (!s.events || !s.events.on) s.events = { on: {}, seen: {}, p: 0, sign: 0, ship: 0, meals: 0 }; return s.events; };

/* ---------- which, and how far along ---------- */
Q.townEventOn = town => !!S() && !!E.town[town] && Z().on[town] !== undefined;
/* the town whose turn it is: the first on the list that is whole again and has had nothing happen yet */
Q.townEventNext = () => (S() ? T.find(t => !Q.townEventOn(t) && Q.townRestored && Q.townRestored(t)) || null : null);
/* what its scene shows: nothing, 's1', 's2' or 'on'. as lets the page draw it as it was the day before */
let as = null;
Q.townEventShown = town => { if (!S() || !E.town[town]) return ''; if (as && as[0] === town) return as[1]; if (Q.townEventOn(town)) return 'on'; return Q.townEventNext() === town && Z().sign ? 's' + Z().sign : ''; };
Q.townEventAs = (town, ev, fn) => { as = [town, ev]; try { return fn(); } finally { as = null; } };

/* ---------- the clock ---------- */
const say = o => Q.notify && Q.notify({ page: 'projects', kind: 'info', ...o });
const see = (town, label) => ({ label, fn: () => { const U = Q.ui; if (S().town !== town) Q.travel(town); if (S().town !== town) return; if (U && U.openTownEvent) U.openTownEvent(town); } });
const happen = town => { const e = E.town[town], z = Z(); z.on[town] = GT(); z.p = 0; z.sign = 0;
  if (Q.save && Q.save(false) === false) { delete z.on[town]; z.p = E.wait - E.eve; z.sign = 2; return; }
  if (Q.log) Q.log(`${e.title}. ${e.news}`, 'quest'); if (Q.journal) Q.journal('quest', `${e.title}. ${e.news}`, e.icon);
  const here = S().town === town; say({ kind: 'event', key: 'townevent:' + town, mark: e.mark, icon: e.icon, col: e.col, title: e.title, name: e.title, keepName: true, text: e.news, line: e.news, action: see(town, here ? 'Go and see' : `Go to ${D.TOWN[town].name}`) }); if (Q.emit) Q.emit('townevent', town); };
const pass = (ms, live) => { const town = Q.townEventNext(), z = Z(); if (!town) { z.p = 0; z.sign = 0; return; }
  z.p = live ? z.p + ms : Math.max(z.p, Math.min(z.p + ms, E.wait - E.eve));
  const n = z.p >= E.sign[1] ? 2 : z.p >= E.sign[0] ? 1 : 0;
  while (z.sign < n) { const [title, text] = E.town[town].signs[z.sign++]; if (z.sign === n) say({ key: 'townsign:' + town + ':' + n, icon: E.town[town].icon, col: E.town[town].col, title, text, action: see(town, `Go to ${D.TOWN[town].name}`) }); if (Q.emit) Q.emit('townevent', town); }
  if (live && z.p >= E.wait) happen(town); };
{ const a0 = Q.advanceTime; Q.advanceTime = (...a) => { const before = GT(), r = a0(...a); if (!Q.forecasting && S()) { const ms = GT() - before; if (ms > 0) pass(ms, !(Q.sim && Q.sim.on)); } return r; }; }
Q.townEventSeen = town => { if (!Q.townEventOn(town) || Z().seen[town]) return false; Z().seen[town] = true; if (Q.save) Q.save(false); return true; };
Q.townEventFresh = town => Q.townEventOn(town) && !Z().seen[town];

/* ---------- nobody fishes for an eel before there is a river, or fells, digs, robs, combs or cooks what isn't there yet ---------- */
const shut = Q.eventShut = x => !!(x && x.event && !Q.townEventOn(x.event));
for (const k of ['nodeDiscovered', 'nodeHere']) { const f0 = Q[k]; Q[k] = n => !shut(n) && f0(n); }
{ const g0 = Q.recipeGate; Q.recipeGate = r => (shut(r) ? 'Something you haven’t found yet' : g0(r)); }

/* its recipes are on no list, and a level promises none of it, until the day comes */
{ const s0 = Q.recipeShown; Q.recipeShown = r => !shut(r) && (!s0 || s0(r)); }
const early = {}; for (const x of [...Object.values(D.NODES).flat(), ...Object.values(D.RECIPES)]) if (x.event) (early[x.skill] = early[x.skill] || []).push(x);
{ const n0 = Q.unlockNews; Q.unlockNews = sk => { const no = (early[sk] || []).filter(shut).map(x => x.name), book = n0(sk); if (!no.length) return book; return Object.fromEntries(Object.entries(book).map(([l, names]) => [l, names.filter(n => !no.includes(n))]).filter(([, names]) => names.length)); }; }

/* ---------- the whale: a voyage with no ship in it. It isn't one of D.VOYAGES, so no hull, route or order knows of it ---------- */
Q.eventVoyages = () => Object.values(D.VOYAGE || {}).filter(v => v.event && !shut(v));
{ const sail = Q.KIND_EXT && Q.KIND_EXT.sail; if (sail) { const c0 = sail.check, l0 = sail.label, v = id => D.VOYAGE[id] && D.VOYAGE[id].event ? D.VOYAGE[id] : null;
  sail.check = id => { const w = v(id); return !w ? c0(id) : shut(w) ? 'Something you haven’t found yet' : Q.lvl('sailing') < w.lvl ? `Needs Sailing ${w.lvl}` : ''; };
  sail.label = a => (v(a.id) ? 'Riding the whale' : l0(a)); } }
/* ---------- the ship ---------- */
Q.shipOpen = () => Q.townEventOn(sh.town);
Q.shipCount = () => (S() ? Z().ship : 0);
/* which deck, and how many searches into it; the hold keeps going */
Q.shipAt = (n = Q.shipCount()) => { let i = 0, left = n; while (i < DECKS.length && left >= DECKS[i].need) left -= DECKS[i++].need; return { i, deck: DECKS[Math.min(i, DECKS.length - 1)], n: i < DECKS.length ? left : 0, done: i >= DECKS.length }; };
{ const o0 = Q.recipeOut; Q.recipeOut = r => (r && r.ship ? { ...Q.shipAt().deck.out } : o0(r)); }
{ const l0 = Q.actLabel; Q.actLabel = a => { const x = a || Q.act; return x && x.id === sh.id ? 'Search the Good Intentions' : l0(a); }; }
const w0 = Q.walkDone;
Q.walkDone = id => { if (id !== sh.id) return w0 ? w0(id) : undefined; if (Q.forecasting) return; const was = Q.shipAt(); Z().ship++; const now = Q.shipAt(); if (now.i === was.i) return;
  const d = was.deck, xp = D.RECIPES[id].xp * 5; if (Q.addXp) Q.addXp('exploration', xp); if (Q.decorKeep) Q.decorKeep('keep_' + d.keep[0]); const next = now.done ? sh.done : `Next, ${now.deck.name.charAt(0).toLowerCase() + now.deck.name.slice(1)}.`;
  if (Q.log) Q.log(`You’ve searched ${d.name.charAt(0).toLowerCase() + d.name.slice(1)}. ${d.line}`, 'quest'); if (Q.sfx) Q.sfx('unlock');
  if (Q.notify) Q.notify({ kind: 'discovery', key: 'chart:ship:' + d.id, icon: 'sailing', page: 'exploration', col: '#d8a25a', title: `Searched: ${d.name}`, text: `${d.line} ${next}`, sound: false, action: { label: 'See the ship', fn: () => Q.ui && Q.ui.openChart && Q.ui.openChart('ship') } });
  if (Q.emit) Q.emit('ship'); };

/* ---------- the giant ---------- */
const hash = n => { let h = Math.imul(n + 11, 2654435761); h ^= h >>> 15; return (Math.imul(h, 2246822519) ^ h >>> 13) >>> 0; };
/* food the hero can cook now, with everything in it found: the best eight of it */
const larder = () => Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && !r.secret && !r.once && Q.lvl('cooking') >= (Q.recipeLvl ? Q.recipeLvl(r) : r.lvl) && !Q.recipeGate(r) && !Q.recipeDiscovery(r)).map(r => [r, Object.keys(r.out)[0]]).filter(([, id]) => D.ITEMS[id] && D.ITEMS[id].heal > 0 && D.ITEMS[id].type === 'food').sort((a, b) => b[0].lvl - a[0].lvl).slice(0, 8).map(x => x[1]);
Q.giantAsk = () => { if (!Q.townEventOn(gi.town)) return null; const z = Z(); if (z.ask) return z.ask; const L = larder(); if (!L.length) return null; const ask = { id: L[hash(z.meals) % L.length], n: Math.min(gi.most, gi.least + gi.more * z.meals) }; if (!Q.forecasting) z.ask = ask; return ask; };
Q.giantMeals = () => (S() ? Z().meals : 0);
Q.giantSleeps = () => { const a = S() && Z().ate; return a == null ? 0 : Math.max(0, gi.sleep - (GT() - a)); };
/* what's under him: the best ore the hero could have dug, worth a bit more than the meal */
Q.giantGives = () => { const a = Q.giantAsk(); if (!a) return {}; const L = D.NODES.mine.filter(n => n.lvl <= Math.max(1, Q.lvl('mining')) && Q.nodeDiscovered(n)).sort((x, y) => y.lvl - x.lvl), ore = L[hash(Z().meals + 500) % Math.min(3, L.length || 1)]; return ore ? { [ore.item]: Math.max(5, Math.round(a.n * D.ITEMS[a.id].val * gi.pays / D.ITEMS[ore.item].val)) } : {}; };
Q.giantKeep = (n = Q.giantMeals() + 1) => gi.keeps[n] || null;
Q.giantSays = () => { const a = Q.giantAsk(); if (!a) return ''; const n = Q.giantMeals(), t = n ? gi.ask[1 + (n - 1) % (gi.ask.length - 1)] : gi.ask[0]; return t.replace('{n}', a.n).replace('{food}', Q.countName ? Q.countName(a.n, Q.lowItem(D.ITEMS[a.id].name)) : Q.lowItem(D.ITEMS[a.id].name)); };
Q.giantWhy = () => { const a = Q.giantAsk(); if (Q.forecasting || (Q.sim && Q.sim.on)) return 'Not in a forecast.'; if (!a) return 'Dodd isn’t hungry yet.'; if (Q.giantSleeps()) return 'Dodd’s asleep.'; const h = Q.have(a.id); return h < a.n ? `You need ${a.n - h} more ${Q.countName ? Q.countName(a.n - h, Q.lowItem(D.ITEMS[a.id].name)) : Q.lowItem(D.ITEMS[a.id].name)}.` : ''; };
Q.giantFeed = () => { if (Q.giantWhy()) return null; const before = JSON.parse(JSON.stringify(S())), z = Z(), a = Q.giantAsk(), out = Q.giantGives(), keep = Q.giantKeep(), n = z.meals;
  Q.take(a.id, a.n); for (const [id, k] of Object.entries(out)) Q.give(id, k); z.meals++; z.ate = GT(); delete z.ask; if (keep && Q.decorKeep) Q.decorKeep('keep_' + keep[0]);
  if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast('That couldn’t be saved, so you still have the food.', true); return null; }
  Q.invDirty = true; if (Q.sfx) Q.sfx('eat'); if (Q.log) Q.log(`You fed the giant ${a.n} ${Q.lowItem(D.ITEMS[a.id].name)}.`, 'good'); if (Q.emit) Q.emit('inv'); return { said: gi.thanks[n % gi.thanks.length], out, keep }; };
})();
