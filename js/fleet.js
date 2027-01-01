/* Idlewick: the fleet (Sailing 25; programme step 10e; owner, 25 Dec 2026: "Raise a wreck", "Fold into one choice";
   tests/sailing-beasts.cjs). Every ship you've built and aren't sailing yourself has a route: to an island and back, by game time,
   away too, whatever you're doing. A round trip takes fifteen times as long as sailing it yourself. She brings home one of
   two things, the same until you change it:
     goods   what the island has, straight into the bank
     coins   the crew sell it on the way back; what's found nowhere else, and anything still shut, comes home all the same
   Until you pick an island she goes to the farthest one she can reach that none of your others is going to, and looks again
   each time she's home. It gives no XP.
   The wreck (Sailing 72): two masts in the water past Coral Reach. Every trip you sail yourself helps haul her up, five
   pieces over about three hours; then planks and cloth patch her, and she's a sixth ship that goes anywhere you can and
   carries two loads, as the galleon does. Saved in S.fleet ({ r: { ship: { to, own, want, at, n, coins, got } }, w: { g, n, up } }); nothing in a
   forecast. The page is at the foot; the pictures are js/hand_fleet_1.js. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.shipReaches || !Q.depthSys) return;
const F = D.FLEET = { slow: 15, late: { id: 'late_arrival', name: 'Late Arrival', tier: 5, hold: 2, lvl: 72, parts: 5, each: 36 * 60000, cost: { plank_yew: 24, cloth: 12, string: 12 } } };
const LATE = F.late.id, WANT = ['goods', 'coins'], GT = () => (S() && +S().gameTime) || 0, lvl = () => Q.lvl('sailing'), record = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => (Number.isFinite(+v) && +v > 0 ? +v : 0);
const blank = () => ({ r: {}, w: { g: 0, n: 0, up: false } });
const fleet = () => { const s = S(); if (!record(s.fleet)) s.fleet = blank(); return s.fleet; };
const boat = id => (id === LATE ? F.late : (b => b && { id: b[0], name: b[1], tier: b[2], hold: b[2] === 5 ? 2 : 1 })(D.BOATS.find(b => b[0] === id)));
const on = () => !!S() && Q.depthSys('sailing', 'fleet');
/* every ship you have, yours first to last, and the ones with a route */
Q.fleetAll = () => [...D.BOATS.filter(b => Q.have(b[0]) > 0).map(b => b[0]), ...(S() && record(S().fleet) && fleet().w.up ? [LATE] : [])];
Q.fleetOut = () => (on() ? Q.fleetAll().filter(id => id !== Q.sailingHullId()) : []);
const known = v => lvl() >= v.lvl && (!v.chart || !Q.itemDiscovered || Q.itemDiscovered(v.chart));
Q.fleetReach = (id, to) => { const b = boat(id), v = D.VOYAGE[to]; return !!b && !!v && known(v) && Q.shipReaches(b.tier, v); };
const pickFor = id => { const L = D.VOYAGES.filter(v => Q.fleetReach(id, v.id)).sort((a, b) => b.lvl - a.lvl), z = fleet().r, taken = new Set(Q.fleetOut().filter(o => o !== id && z[o]).map(o => z[o].to)); return (L.find(v => !taken.has(v.id)) || L[0] || {}).id || null; };
Q.fleetTrip = (id, to) => Math.round(D.VOYAGE[to].t * F.slow * (id === 'boat_skiff' && Q.itemDiscovered && Q.itemDiscovered('shallow_refit') ? .85 : 1));

(Q.saveChecks = Q.saveChecks || []).push(st => { if (st.fleet === undefined) return; const z = record(st.fleet) ? st.fleet : blank(), r = {}, w = record(z.w) ? z.w : {};
  for (const [id, x] of Object.entries(record(z.r) ? z.r : {})) { if (!boat(id) || !record(x)) continue; const got = {}; for (const [k, n] of Object.entries(record(x.got) ? x.got : {})) if (D.ITEMS[k] && num(n)) got[k] = Math.floor(num(n));
    r[id] = { to: D.VOYAGE[x.to] ? x.to : '', own: !!x.own && !!D.VOYAGE[x.to], want: WANT.includes(x.want) ? x.want : 'goods', at: num(x.at), n: Math.floor(num(x.n)), coins: Math.floor(num(x.coins)), got }; }
  const n = Math.min(F.late.parts, Math.floor(num(w.n))); st.fleet = { r, w: { g: num(w.g), n, up: !!w.up && n === F.late.parts } }; });

/* ---------- the routes ---------- */
const route = id => { const z = fleet().r; return z[id] || (z[id] = { to: '', own: false, want: 'goods', at: GT(), n: 0, coins: 0, got: {} }); };
Q.fleetRoute = id => { const r = route(id); return { ...r, to: r.to && Q.fleetReach(id, r.to) ? r.to : pickFor(id) }; };
const aim = id => { const r = route(id); if (!r.own || !Q.fleetReach(id, r.to)) { r.own = false; r.to = pickFor(id) || ''; } };
const stays = k => { const it = D.ITEMS[k]; return !!it && (it.island || it.type === 'container' || it.type === 'egg'); };
const keep = (r, k, n) => { S().bank[k] = (S().bank[k] || 0) + n; r.got[k] = (r.got[k] || 0) + n; if (Q.rememberItem) Q.rememberItem(k); Q.invDirty = true; if (Q.sim.on && Q.sim.items) Q.sim.items[k] = (Q.sim.items[k] || 0) + n; };
/* what the ships did while the hero was away, for Welcome Back */
const tell = (k, n) => { if (!Q.sim.on) return; const f = Q.sim.fleet || (Q.sim.fleet = { n: 0, got: {} }); if (k) f.got[k] = (f.got[k] || 0) + n; };
const home = (id, to) => { const r = route(id), v = D.VOYAGE[to], b = boat(id); let coins = 0; r.n++; tell();
  for (let h = 0; h < b.hold; h++) { for (const [k, [lo, hi], p] of Q.voyageLoot(to)) { if (!Q.chance(p)) continue; const n = Q.rnd(lo, hi); if (r.want === 'coins' && !stays(k)) coins += n * (D.ITEMS[k].val || 0); else { keep(r, k, n); tell(k, n); } }
    if (r.want === 'coins') coins += Q.rnd(v.coins[0], v.coins[1]); }
  if (coins) { r.coins += Math.round(coins); tell('coins', Math.round(coins)); Q.addCoins(Math.round(coins), { quiet: true }); }
  if (Q.sim.on) Q.sim.fleet.n++; Q.depthUse && Q.depthUse('sailing', 'fleet'); };
/* what a trip comes to in coins, on average */
Q.fleetPay = (id, to) => { const v = D.VOYAGE[to], b = boat(id); return Math.round(b.hold * ((v.coins[0] + v.coins[1]) / 2 + Q.voyageLoot(to).reduce((a, [k, [lo, hi], p]) => a + (stays(k) ? 0 : p * (lo + hi) / 2 * (D.ITEMS[k].val || 0)), 0))); };
const tick = () => { if (!on()) return; const mine = Q.sailingHullId(), gt = GT();
  for (const id of Q.fleetAll().reverse()) { if (id === mine) { const r = fleet().r[id]; if (r) { r.at = gt; if (!r.own) r.to = ''; } continue; } /* the biggest looks first */
    const r = route(id); if (r.at > gt) r.at = gt; if (!r.to || !Q.fleetReach(id, r.to)) aim(id); for (let i = 0; i < 400; i++) { const to = r.to; if (!to) { r.at = gt; break; } const t = Q.fleetTrip(id, to); if (gt - r.at < t) break; r.at += t; home(id, to); aim(id); } } };
{ const w0 = Q.advanceWorld; Q.advanceWorld = dt => { w0(dt); if (!Q.forecasting) tick(); }; }
/* where she is now: 0 in the harbour, 1 at the island, and whether she's on her way back */
Q.fleetAt = id => { const to = Q.fleetRoute(id).to; if (!to) return null; const t = Q.fleetTrip(id, to), f = Math.max(0, Math.min(1, (GT() - route(id).at) / t)); return { to, f: f < .5 ? f * 2 : 2 - f * 2, back: f >= .5, left: t * (1 - f) }; };
Q.fleetSend = (id, to) => Q.fleetOut().includes(id) && Q.fleetReach(id, to) && Q.fleetRoute(id).to !== to ? ST.atomic(() => { const r = route(id); r.to = to; r.own = true; r.at = GT(); return true; }) : false;
Q.fleetWant = (id, want) => WANT.includes(want) && Q.fleetOut().includes(id) && route(id).want !== want ? ST.atomic(() => { route(id).want = want; return true; }) : false;

/* ---------- the Late Arrival ---------- */
const FOUND = ['her front half, with the name still on it', 'her middle, which is mostly crabs', 'the back of her, and a stove', 'the rudder and a lot of rope', 'the last of her, and what’s left of the cheese'];
const wreckOn = () => !!S() && Q.depthSys('sailing', 'wreck');
Q.fleetWreck = () => (wreckOn() ? fleet().w : null);
Q.wreckWhy = () => { const w = Q.fleetWreck(); return !w || w.up ? 'She’s up already.' : w.n < F.late.parts ? 'She isn’t all up yet.' : Q.buildReason(F.late.cost) || ''; };
const haul = ms => { if (!wreckOn()) return; const w = fleet().w; if (w.up || w.n >= F.late.parts) return; w.g += ms;
  while (w.g >= F.late.each && w.n < F.late.parts) { w.g -= F.late.each; w.n++; const all = w.n === F.late.parts; if (all) w.g = 0;
    ST.say(`You’ve hauled up another piece of the Late Arrival: ${FOUND[w.n - 1]}.`, 'quest');
    ST.note({ key: 'wreck:' + w.n, kind: all ? 'unlock' : 'info', icon: 'sailing', col: '#8fc7ff', title: all ? 'The Late Arrival is up' : `The wreck: ${w.n} of ${F.late.parts} pieces up`, text: all ? `You’ve hauled up ${FOUND[4]}. Planks and cloth will get her sailing again.` : `This time it was ${FOUND[w.n - 1]}.`, ttl: 12000, burst: all }); } };
if (Q.KIND_EXT && Q.KIND_EXT.sail) { const sail = Q.KIND_EXT.sail, d0 = sail.done; sail.done = a => { const r = d0(a); if (!Q.forecasting && D.VOYAGE[a.id]) haul(D.VOYAGE[a.id].t); return r; }; }
Q.wreckPatch = () => { const why = Q.wreckWhy(); if (why) { Q.toast && Q.toast(why, true); return false; }
  return ST.atomic(() => { for (const [id, n] of Object.entries(F.late.cost)) Q.take(id, n); fleet().w.up = true; route(LATE).at = GT(); Q.depthUse && Q.depthUse('sailing', 'wreck'); return true; }, 'That couldn’t be saved, so nothing was spent.'); };

/* ---------- the page ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.scene) return;
const esc = Q.esc, A = Q.pixelArt, ART = () => A && A.FLEET, nm = id => (D.ITEMS[id] || {}).name || id, low = id => (Q.lowItem ? Q.lowItem(nm(id)) : nm(id).toLowerCase()), many = (n, id) => (Q.countName ? Q.countName(n, low(id)) : low(id));
const the = id => (id === LATE ? 'the Late Arrival' : 'the ' + boat(id).name.toLowerCase()), The = id => { const t = the(id); return t[0].toUpperCase() + t.slice(1); };
const sel = () => { const v = UI.tab.fleetAt, all = Q.fleetAll(); return v === 'wreck' && Q.fleetWreck() && !fleet().w.up ? 'wreck' : all.includes(v) ? v : Q.fleetOut()[0] || all[0]; };
const secs = ms => (ms >= 60000 ? ST.span(ms) : 'a moment');
const subOf = id => { if (id === Q.sailingHullId()) return 'You sail this ship'; const r = Q.fleetRoute(id); return r.to ? D.VOYAGE[r.to].name : 'Nowhere to go yet'; };
const leftSay = id => { const p = Q.fleetAt(id); return !p ? '' : p.back ? `On her way home, back in ${secs(p.left)}.` : `On her way out, home in ${secs(p.left)}.`; };
UI.B = UI.B || {}; UI.B.fleetleft = (el, id) => { const t = leftSay(id); if (el.textContent !== t) el.textContent = t; };
/* the haul in words: what the island is mostly good for */
const goodsSay = (id, to) => { const L = Q.voyageLoot(to).filter(([k]) => !Q.itemDiscovered || Q.itemDiscovered(k)).map(([k]) => many(2, k)); const more = Q.voyageLoot(to).length > L.length;
  return !L.length ? 'Whatever’s there, straight into your bank.' : `${(s => s[0].toUpperCase() + s.slice(1))(L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0])}${more ? ', and something you haven’t seen yet' : ''}, straight into your bank.`; };
const gotHtml = id => { const r = route(id), L = Object.entries(r.got).sort((a, b) => b[1] - a[1]).slice(0, 4); if (!L.length && !r.coins) return '';
  return `<div class="fleet-got"><p class="stand-left">Brought home so far</p><div class="fleet-haul">${r.coins ? `<span>${Q.ico('coin')}${Q.fmt(r.coins)}</span>` : ''}${L.map(([k, n]) => `<span>${Q.itemIco(D.ITEMS[k])}${Q.fmt(n)}</span>`).join('')}</div></div>`; };
const wreckSide = () => { const w = fleet().w, a = ART(), done = w.n >= F.late.parts, why = done ? Q.wreckWhy() : '', im = a.wreck(w.n, true);
  return `<h2>${w.n ? 'The Late Arrival' : 'Masts in the water'}</h2>${ST.img(im.url, im.w, im.h, 'fleet-big')}<p class="stand-say">${done ? 'The wreck is all up on the sand, and most of her is holes. Patch her up and she’ll take a route like the others, with room for twice as much.' : w.n ? 'The Late Arrival went down with a hold full of cheese, and everybody got off. Each trip you sail yourself helps haul her up.' : 'There’s a ship under those masts. Each trip you sail yourself helps haul her up, a piece at a time.'}</p>
  ${done ? `<div class="stand-do"><div class="recipe-ingredients">${Object.entries(F.late.cost).map(([id, n]) => UI.needTile(id, n, { live: true })).join('')}</div><button class="btn primary" data-do="fleetpatch" ${why ? `disabled data-tip="text:${esc(why)}"` : ''}>Patch up the wreck</button></div>`
    : `<div class="fleet-prog"><span class="bar"><i style="width:${Math.round((w.n + w.g / F.late.each) / F.late.parts * 100)}%"></i></span><p class="stand-left">${w.n} of ${F.late.parts} pieces up. The next takes about ${ST.span(Math.max(60000, F.late.each - w.g))} of sailing.</p></div>`}`; };
const shipSide = id => { const b = boat(id), im = ART().ship(id);
  const head = `<div class="fleet-head">${ST.img(im.url, im.w, im.h)}<h2>${esc(The(id))}</h2></div>`;
  if (id === Q.sailingHullId()) return `${head}<p class="stand-say">You sail this ship yourself, so she waits for you in Saltmere.${Q.fleetOut().length ? ' Sail another ship and she’ll take a route of her own.' : ''}</p>${Q.fleetOut().length ? '' : `<p class="stand-say">Build another ship, and whichever you aren’t sailing goes out by herself.</p><button class="btn" data-do="sailingdock" data-a="yard">Go to the shipyard</button>`}`;
  const r = Q.fleetRoute(id); if (!r.to) return `${head}<p class="stand-say">There’s nowhere this ship can go yet.</p>`;
  const v = D.VOYAGE[r.to], first = Q.voyageLoot(r.to).find(([k]) => !Q.itemDiscovered || Q.itemDiscovered(k));
  return `${head}<p class="stand-say">She goes to ${esc(v.name)} and back every ${ST.span(Q.fleetTrip(id, r.to)).replace(/^a minute$/, 'minute')}, whatever you’re doing${b.hold > 1 ? ', with room for two loads' : ''}. Pick another island on the chart to send her there.</p><p class="stand-left">What should the ship bring home?</p>
  <div class="stand-cards">${ST.card({ act: 'fleetwant', a: 'goods', on: r.want === 'goods', name: 'The goods', pic: first ? Q.itemIco(D.ITEMS[first[0]]) : Q.ico('chest'), line: goodsSay(id, r.to) })}${ST.card({ act: 'fleetwant', a: 'coins', on: r.want === 'coins', name: 'The coins', pic: Q.ico('coin'), line: `The crew sell it on the way back, for about ${Q.fmt(Q.fleetPay(id, r.to))} coins a trip.` })}</div>
  <p class="stand-left" data-b="fleetleft:${id}">${esc(leftSay(id))}</p>${gotHtml(id)}${id === LATE ? '' : `<button class="btn" data-do="yardselect" data-a="${id}" ${Q.act && Q.act.kind === 'sail' ? 'disabled data-tip="text:Finish the trip you’re on first"' : ''}>Sail the ${esc(nm(id))} yourself</button>`}`; };

/* a ship's place on the chart, in the frame's own px: out from the harbour along a bend of its own */
const trim = () => document.documentElement.classList.contains('short') ? 78 : 0; /* a short window has less room across: some of the coast goes */
const isleAt = (xy, W, H) => { const a = ART(), c = a.water - trim(); return [c + xy[0] * (W - c - a.edge), xy[1] * H]; };
const at = (to, f, W, H) => { const a = ART(), hx = a.harbour[0] - trim(), hy = a.harbour[1], [x, y] = isleAt(a.isles[to], W, H); return [hx + (x - hx) * f, hy + (y - 12 - hy) * f + Math.sin(f * Math.PI) * (y > hy ? 20 : -16)]; };
const spotAt = (xy, low = 0) => { const a = ART(), c = a.water - trim(); return `left:calc(${c}px + (100% - ${c + a.edge}px)*${xy[0]});bottom:calc(${(xy[1] * 100).toFixed(1)}% - ${34 + low}px)`; };
const sceneHtml = () => { const a = ART(), b = a.chart(), cur = sel(), out = Q.fleetOut(), seen = out.includes(cur) ? Q.fleetRoute(cur).to : null, torn = a.torn();
  const ships = out.map(id => { const im = a.ship(id); return Q.fleetRoute(id).to && im ? `<img class="px fleet-ship ${id === cur ? 'on' : ''}" data-ship="${id}" src="${im.url}" width="${im.w}" height="${im.h}" alt="" draggable="false">` : ''; }).join('');
  const lay = im => (im ? ST.img(im.url, im.w, im.h, 'fleet-pic') : '<span class="fleet-none"></span>'), w = Q.fleetWreck(), masts = w && !w.up;
  /* the shallows, the routes and the ships lie under the islands and their names */
  const shoals = [...D.VOYAGES.map(v => a.isles[v.id]), ...(masts ? [a.masts] : [])].map((xy, k) => { const s = a.shoal(k); return `<img class="px fleet-shoal" src="${s.url}" width="${s.w}" height="${s.h}" alt="" draggable="false" style="${spotAt(xy, 20)}">`; }).join('');
  const spots = D.VOYAGES.map(v => { const open = known(v), can = out.includes(cur) && Q.fleetReach(cur, v.id), far = open && out.includes(cur) && !can;
    return ST.spot({ act: 'fleetisle', i: v.id, at: spotAt(a.isles[v.id]), lock: !open, on: v.id === seen, pic: lay(open ? a.isle(v.id) : null), sign: open ? v.name : lvl() < v.lvl ? `Level ${v.lvl}` : '???', cls: `fleet-isle ${far ? 'far' : ''}`, tip: !open ? (lvl() < v.lvl ? `Opens at Sailing ${v.lvl}` : `Finish the ${low(v.chart)} in Exploration first`) : far ? `Too far for ${the(cur)}` : '', name: open ? v.name : 'An island you haven’t reached' }); });
  if (masts) spots.push(ST.spot({ act: 'fleetpick', i: 'wreck', at: spotAt(a.masts), on: cur === 'wreck', pic: lay(a.wreck(w.n)), sign: w.n ? 'The Late Arrival' : 'Masts in the water', sub: w.n < F.late.parts ? `${w.n} of ${F.late.parts} pieces up` : 'Needs patching', cls: 'fleet-isle', name: w.n ? 'The Late Arrival, a wreck' : 'Masts in the water' }));
  return ST.scene({ id: 'fleet', url: b.url, w: b.w, h: b.h, spots, extra: `${ST.img(torn.url, torn.w, torn.h, 'fleet-torn')}<div class="fleet-sea">${shoals}<svg aria-hidden="true">${out.map(id => `<path data-line="${id}" class="${id === cur ? 'on' : ''}"/>`).join('')}</svg>${ships}</div>` }); };
const cards = () => { const cur = sel(), all = Q.fleetAll(), w = Q.fleetWreck(); return `<div class="fleet-ships" role="group" aria-label="Your ships">${all.map(id => { const im = ART().ship(id); return `<button type="button" class="illustrated-card stand-card ${cur === id ? 'on' : ''}" data-do="fleetpick" data-a="${id}" aria-pressed="${cur === id}"><span class="stand-art">${ST.img(im.url, im.w, im.h)}</span><span class="stand-words"><b>${esc(boat(id).name)}</b><small>${esc(subOf(id))}</small></span></button>`; }).join('')}</div>`; };
UI.fleetPage = () => { if (!ART()) return ''; const cur = sel(); return ST.page({ id: 'fleet', title: 'The fleet', line: 'Every ship you’ve built that you aren’t sailing yourself.', scene: sceneHtml(), foot: cards(), side: cur === 'wreck' ? wreckSide() : shipSide(cur) }); };
const go = () => { Q.sfx && Q.sfx('tab'); UI.render(false); };
Object.assign(UI.DO, {
  fleetpick: id => { UI.tab.fleetAt = id; go(); },
  fleetisle: to => { const id = sel(); if (id !== 'wreck' && Q.fleetSend(id, to)) go(); },
  fleetwant: want => { if (Q.fleetWant(sel(), want)) go(); },
  fleetpatch: () => { if (Q.wreckPatch()) { UI.tab.fleetAt = LATE; Q.sfx && Q.sfx('build'); UI.render(false); } } });

/* the ships move: placed from the save every frame, a little bob on top; still (but in the right place) under calm */
const calm = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
let live = null;
/* the dotted routes are laid when the chart's frame has a size, and again if it changes */
const lines = (box, W, H) => { const k = W + 'x' + H; if (box.dataset.laid === k) return; box.dataset.laid = k; for (const p of box.querySelectorAll('path')) { const to = Q.fleetRoute(p.dataset.line).to; if (!to) continue; let d = ''; for (let i = 0; i <= 30; i++) { const [x, y] = at(to, i / 30, W, H); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (H - y).toFixed(1); } p.setAttribute('d', d); } };
const place = (box, now) => { const still = calm(), W = box.offsetWidth, H = box.offsetHeight; if (!W) return; lines(box, W, H); for (const im of box.querySelectorAll('.fleet-ship')) { const p = Q.fleetAt(im.dataset.ship); if (!p) continue; const [x, y] = at(p.to, p.f, W, H), bob = still ? 0 : Math.sin(now / 700 + im.width + x * .01) * 1.5; im.style.transform = `translate(${(x - 32).toFixed(1)}px,${(-y + 6 + bob).toFixed(1)}px) scaleX(${p.back ? -1 : 1})`; } };
const start = () => { const box = document.querySelector('.fleet-sea'); if (!box || live === box) return; live = box; place(box, 0); Q.frame && Q.frame.add((dt, now) => { if (!box.isConnected || live !== box) { if (live === box) live = null; return false; } place(box, now || performance.now()); return true; }); };
let was = ''; const sig = () => Q.fleetOut().map(id => route(id).n).join() + ':' + (Q.fleetWreck() ? fleet().w.n + '.' + Math.floor(fleet().w.g / 60000) : '');
if (UI.upd) { const u0 = UI.upd; UI.upd = (...a) => { const r = u0(...a); if (UI.view === 'sailing' && document.querySelector('.stand-fleet')) { start(); const n = sig(); if (was && n !== was && !UI.drawing) UI.render(false); was = n; } else was = ''; return r; }; }
if (UI.render) { const r0 = UI.render; UI.render = (...a) => { was = '' /* a page drawn afresh is up to date: never drawn twice at once */; const r = r0(...a); start(); return r; }; }
})();
