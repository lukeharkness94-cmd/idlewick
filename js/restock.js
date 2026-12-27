/* Restocking while you're away (owner, 22 Dec 2026; docs/programme-2026-12-22.md, part 4). When work runs out of what it
   uses and nobody is at the screen, the hero buys more from any town they have reached, food and bait included, spending
   at most a tenth of the coins held on leaving. What the shops don't sell they go and get, if their levels allow it: a
   batch of the fish, logs or ore, turned into the part or the meal, and then back to the task. The Gameplay switch
   (settings.autoRestock) turns all of it off; a forecast never does any of it.

   Crops (owner, 26 Dec 2026: "Buy while away"): no shop keeps them, so that people still order them, but a brew that runs
   dry with nobody at the screen buys the ones the hero has grown before, at three times what they sell for (about half as
   much again as growing them from seed). For Herbalism only; docs/evidence-2026-12.md, Crops bought for brewing.

   The engine asks in a few places and works without this file (safe defaults in js/util.js):
     Q.supplyOut(a, alts)  the running task has run dry: 'bought' (carry on), 'away' (off to fetch it), 'done' (it has
                           reached the end it was set, so it needs nothing more and stops as finished) or ''
     Q.supplyStart(task)   a queued task about to start short: true when the hero has gone to fetch first
     Q.buyFood()           an ordinary fight with nothing left to eat
     Q.refeed()            a retreat with the food gone
     Q.fetchTick(a)        after each action of a fetch
   A trip is what one absence bought and fetched: { left, bought: { id: { n, cost } }, fetched: { id: { n, times, verb } } }. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S;
const R = D.RESTOCK = {
  share: .1,       /* of the coins held on leaving */
  minutes: 10,     /* a batch keeps the task going about this long */
  least: 10, most: 200,
  fetchMinutes: 45, /* a batch that would take longer to fetch is halved until it doesn't */
  crop: 3,         /* a crop bought for a brew costs this many times its worth */
  meals: 10,       /* food for a fight, in full health bars */
  bite: .08        /* bought food heals at least this much of full health, or it isn't worth the trip */
};
const GATHER = ['fish', 'wood', 'mine'], VERB = { fish: 'caught', wood: 'cut', mine: 'mined', recipe: 'made' };
const allowed = () => !Q.forecasting && S().settings.autoRestock !== false;
const away = () => allowed() && !!Q.unattended?.();
const nm = id => D.ITEMS[id].name.toLowerCase();

/* ---------- the purse ---------- */
Q.newTrip = () => ({ left: Math.floor((S().coins || 0) * R.share), bought: {}, fetched: {} });
let trip = null; /* the screen left alone with the game open; time away keeps its own on the report (sim.trip) */
const purse = () => Q.sim.on ? Q.sim.trip || (Q.sim.trip = Q.newTrip()) : Q.unattended?.() ? trip || (trip = Q.newTrip()) : Q.newTrip();
const plain = id => { const it = D.ITEMS[id]; return !!it && !it.unique && !['gear', 'tool', 'ammo', 'relic'].includes(it.type); };
/* what a crop costs a brew that has run dry, or 0 when it can't be had this way */
Q.cropPrice = id => { const c = /^crop_/.test(id) && D.CROP[id.slice(5)]; return c && Q.mastCount('crop', c.id) > 0 ? Math.ceil(D.ITEMS[id].val * R.crop) : 0; };
let brewing = false; /* set while a brew is being restocked with nobody there */
/* the cheapest shop in a town already reached; prices are that town's own */
const seller = id => { const grown = brewing && Q.cropPrice(id); if (grown) return { price: grown };
  if (!plain(id) || Q.shopBuyLock(id) || Object.keys(Q.shopMaterialCost?.(id) || {}).length) return null;
  let best = null; const here = S().town;
  for (const t of Object.keys(D.SHOPS)) { if (!Q.townUnlocked(t) || !D.SHOPS[t].includes(id)) continue;
    let price; S().town = t; try { price = Q.buyPrice(id); } finally { S().town = here; }
    if (price > 0 && (!best || price < best.price)) best = { town: t, price }; }
  return best; };
const buyNow = list => { const p = purse();
  for (const { buy: id, n, price } of list) { const cost = n * price; S().coins -= cost; p.left -= cost; Q.give(id, n); S().stats.bought += n;
    const b = p.bought[id] = p.bought[id] || { n: 0, cost: 0 }; b.n += n; b.cost += cost;
    if (!Q.sim.on) Q.log(`Bought ${Q.fmt(n)} ${nm(id)} for ${Q.fmt(cost)} coins.`, 'good'); }
  Q.achDirty = true; if (!Q.sim.on) Q.emit('shop'); };

/* ---------- how to get hold of something ---------- */
const nodeFor = id => { let best = null;
  for (const kind of GATHER) for (const n of D.NODES[kind] || []) { if (n.item !== id || !Q.skillUnlocked(n.skill) || Q.lvl(n.skill) < n.lvl || !Q.nodeHere(n)) continue;
    const ms = Q.durFor(kind, n.id); if (!best || ms < best.ms) best = { kind, id: n.id, ms }; }
  return best; };
const canWork = r => !r.once && Q.skillUnlocked(r.skill) && Q.lvl(r.skill) >= Q.recipeLvl(r) && !Q.recipeGate?.(r) && (!Q.recipeUsable || Q.recipeUsable(r)) && !Q.recipeDiscovery(r);
const recipesFor = id => Object.values(D.RECIPES).filter(r => r.out[id] && !r.treatise && Object.keys(r.in).every(plain) && canWork(r));
const spare = (id, ctx) => Math.max(0, Q.have(id) - (ctx.used[id] || 0));
const copy = c => ({ left: c.left, ms: c.ms, used: { ...c.used } });
/* the steps that bring n of an item to hand, or null. Held stock first, then a shop, then the wild, then the bench. */
const plan = (id, n, depth, ctx) => { const use = Math.min(n, spare(id, ctx)), short = n - use; ctx.used[id] = (ctx.used[id] || 0) + use;
  if (!short) return [];
  if (!plain(id)) return null;
  const s = seller(id); if (s && s.price * short <= ctx.left) { ctx.left -= s.price * short; return [{ buy: id, n: short, price: s.price }]; }
  const goal = Q.have(id) + short, node = nodeFor(id); if (node) { ctx.ms += node.ms * short; return [{ kind: node.kind, id: node.id, item: id, goal }]; }
  if (depth < 1) return null;
  let best = null;
  for (const r of recipesFor(id)) { const c = copy(ctx), runs = Math.ceil(short / r.out[id]), steps = []; let ok = true;
    for (const [k, per] of Object.entries(r.in)) { const more = plan(k, per * runs, depth - 1, c); if (!more) { ok = false; break; } steps.push(...more); }
    if (!ok) continue; c.ms += runs * Q.durFor('recipe', r.id); steps.push({ kind: 'recipe', id: r.id, item: id, goal });
    if (!best || c.ms < best.c.ms) best = { c, steps }; }
  if (!best) return null; Object.assign(ctx, best.c); return best.steps; };
const planAll = (needs, left, depth) => { const ctx = { left, ms: 0, used: {} }, steps = [];
  for (const [id, n] of Object.entries(needs)) { const more = plan(id, n, depth, ctx); if (!more) return null; steps.push(...more); }
  return { steps, ms: ctx.ms }; };

/* ---------- what each kind of work uses, as alternatives: { of(k): what k more goes need, most: k } ---------- */
const batch = (kind, id) => Math.max(R.least, Math.min(R.most, Math.round(R.minutes * 60000 / Math.max(300, Q.durFor(kind, id)))));
const goes = t => Math.max(1, Math.min(Q.goesLeft(t), batch(t.kind, t.id))); /* never more than the task has left to do */
const each = (per, most) => ({ most, of: k => Object.fromEntries(Object.entries(per).map(([id, n]) => [id, n * k])) });
const lures = id => { const sel = (S().hunt?.lureSel || {})[id]; if (sel && D.ITEMS[sel]) return [sel];
  const fav = Q.huntFavourite?.(id), all = Object.keys(D.HUNT_LURE || {}); return fav ? [fav, ...all.filter(l => l !== fav)] : all; };
const NEEDS = {
  recipe: t => { const r = D.RECIPES[t.id]; return r && !r.once && canWork(r) ? [each(Q.recipeIn(r), goes(t))] : null; },
  alch: t => { const a = Q.alchSpell?.(), n = Math.floor(Q.have(t.id) / Q.alchNeed(t.id)); return a && n > 0 ? [each({ rune: a.runes }, Math.min(n, goes(t)))] : null; },
  hunt: t => lures(t.id).map(l => each({ [l]: 1 }, batch('hunt', t.id))),
  capture: t => { const K = Q.captureKit?.(t.id), n = K && batch('capture', t.id); return K ? [{ most: n, of: k => ({ [K.tool]: 1, [K.bait]: k }) }] : null; },
  thieve: t => { const n = D.NODE['thieve:' + t.id]; return n && n.kit && !Q.thiefWay?.('heist')?.crew ? [each(n.kit, 6)] : null; }
};
/* a meal: cooked from one fish the hero can catch, the best first */
const meals = () => { const max = Q.maxHp(); return Object.values(D.RECIPES).filter(r => { const o = Object.keys(r.out)[0], i = Object.keys(r.in);
    return r.skill === 'cooking' && D.ITEMS[o]?.type === 'food' && D.ITEMS[o].heal > 0 && i.length === 1 && nodeFor(i[0]) && canWork(r); })
  .map(r => { const id = Object.keys(r.out)[0]; return { id, heal: D.ITEMS[id].heal }; }).sort((a, b) => b.heal - a.heal)
  .map(f => each({ [f.id]: 1 }, Math.max(R.least, Math.min(60, Math.ceil(R.meals * max / f.heal))))); };
const shopFood = () => { const max = Q.maxHp(); return Q.foodIds().filter(id => D.ITEMS[id].heal >= max * R.bite && seller(id)).sort((a, b) => seller(a).price / D.ITEMS[a].heal - seller(b).price / D.ITEMS[b].heal)
  .map(id => each({ [id]: 1 }, Math.min(60, Math.ceil(R.meals * max / D.ITEMS[id].heal)))); };

/* ---------- buy, or plan the trip ---------- */
const sizes = most => { const out = []; for (let k = Math.max(1, Math.floor(most)); k >= 1; k = Math.floor(k / 2)) out.push(k); return out; };
const buyFor = alts => { const left = Math.min(purse().left, S().coins);
  for (const a of alts) for (const k of sizes(a.most)) { const p = planAll(a.of(k), left, -1); if (p && p.steps.every(s => s.buy)) { if (p.steps.length) buyNow(p.steps); return true; } }
  return false; };
const tripFor = alts => { const left = Math.min(purse().left, S().coins);
  for (const a of alts) for (const k of sizes(a.most)) { const p = planAll(a.of(k), left, 2); if (!p) continue; if (k > 1 && p.ms > R.fetchMinutes * 60000) continue;
    return p.steps; }
  return null; };
const snap = a => ({ kind: a.kind, id: a.id, area: a.area || null, target: a.target || null, questTarget: !!a.questTarget, track: !!a.track, pace: a.pace || 'steady', rule: a.rule || 'none',
  count: a.count || 0, got: a.got || 0, burnt: a.burnt || 0, limit: a.limit || 0, elapsed: a.elapsed || 0, lvlTarget: a.lvlTarget || 0, preferredAmmo: a.preferredAmmo || null, fetchedAt: a.count || 0 });

/* ---------- the trip itself: one step at a time, then back ---------- */
const back = f => { Q.act = null; Q.fight = null;
  if (!Q.resumeAct(f.back)) { const why = 'Ran short, and couldn’t get enough to carry on.'; S().lastPlannedStop = why; Q.recordTaskStop(f.back, why); Q.advanceQueue?.(); Q.emit('act'); return; }
  if (Q.act.kind === 'fight') tuckIn();
  if (!Q.sim.on) { Q.log(`Next, back to: ${Q.actLabel().toLowerCase()}.`); Q.emit('act'); } };
const next = f => { while (f.steps.length) { const s = f.steps.shift(); if (Q.have(s.item) >= s.goal) continue;
    Q.act = null; Q.fight = null;
    if (Q.startAct(s.kind, s.id, { quiet: true })) { s.from = Q.have(s.item); f.now = s; Q.act.fetch = f; S().act.fetch = f; return; } }
  f.now = null; back(f); };
const settle = f => { const s = f.now; if (!s) return; const n = Q.have(s.item) - s.from; if (n > 0 && s.item === f.for) { const T = purse().fetched, x = T[s.item] = T[s.item] || { n: 0, times: 0, verb: VERB[s.kind] }; x.n += n; x.times++; } };
const setOut = (task, steps) => { const buys = steps.filter(s => s.buy), work = steps.filter(s => !s.buy); if (buys.length) buyNow(buys); if (!work.length) return false;
  const f = { back: task, steps: work, for: work[work.length - 1].item, now: null };
  if (!Q.sim.on) Q.log(`Out of ${nm(f.for)}. Off to get some more.`);
  next(f); return true; };
Q.fetchTick = a => { const f = a.fetch; if (!f || !f.now || Q.act !== a) return; if (Q.have(f.now.item) >= f.now.goal) { settle(f); next(f); } };

/* with work waiting in the queue and no end set, running out is the end of this task */
const wantsMore = a => !((S().queue || []).length && (a.rule || 'none') === 'none' && !a.limit) && !(a.fetchedAt >= 0 && a.fetchedAt === a.count);
Q.supplyOut = (a, alts) => { if (!a || a !== Q.act) return '';
  if (!a.fetch && Q.ruleMet(a, a.dur)) return 'done';
  if (Q.forecasting) return '';
  if (a.fetch) { settle(a.fetch); next(a.fetch); return 'away'; }
  if (!away() || !wantsMore(a)) return '';
  alts = alts || NEEDS[a.kind]?.(a); if (!alts || !alts.length) return '';
  return forBrew(a, () => {
    if (buyFor(alts)) return a.kind !== 'recipe' || Q.canMake(D.RECIPES[a.id]) ? 'bought' : '';
    const steps = tripFor(alts); if (!steps || !steps.length) { tooDear(a); return ''; }
    return setOut(snap(a), steps) ? 'away' : 'bought'; }); };
/* a brew may buy crops for as long as nobody is there */
const isBrew = t => t.kind === 'recipe' && D.RECIPES[t.id]?.skill === 'herbalism';
const forBrew = (t, fn) => { brewing = isBrew(t) && away(); try { return fn(); } finally { brewing = false; } };
/* the crops were for sale and the tenth was what ran out: the trip says so */
const tooDear = a => { if (!brewing) return; const p = purse(), r = Q.recipeIn(D.RECIPES[a.id]);
  if (Object.entries(r).some(([id, n]) => Q.have(id) < n && Q.cropPrice(id) * n > p.left)) p.capped = true; };
/* a queued task that only lacks what it uses. The player set it up to run by itself, so it may buy at once; it goes
   out for the rest only when nobody is there. */
const onlyShort = t => { if (t.kind === 'recipe') { const r = D.RECIPES[t.id]; return !!r && canWork(r) && !Q.canMake(r); }
  if (t.kind === 'alch') { const a = Q.alchSpell?.(); return !!a && Q.have(t.id) >= Q.alchNeed(t.id) && Q.have('rune') < a.runes; }
  const why = Q.KIND_EXT[t.kind]?.check?.(t.id); if (!why) return false;
  return t.kind === 'hunt' ? why === Q.huntKitNeed(t.id) : t.kind === 'capture' ? why === Q.captureNeed(t.id) && !/Beastmastery/.test(why) : false; };
/* it hasn't started, so the level it is after is worked out here and goes along on the trip */
const nextLevel = t => { const sk = Q.actSkill(t); return sk ? Math.min(99, Q.lvl(sk) + 1) : 0; };
Q.supplyStart = t => { if (!allowed() || !NEEDS[t.kind] || !onlyShort(t)) return false; return forBrew(t, () => { const alts = NEEDS[t.kind](t); if (!alts || !alts.length || buyFor(alts) || !away()) return false;
  const steps = tripFor(alts); return !!steps && steps.length > 0 && setOut(Object.assign(snap(t), { fetchedAt: -1, lvlTarget: nextLevel(t) }), steps); }); };
/* bait is a help and never a need: it is topped up, and with none to be had the fishing goes on without */
Q.supplyBait = id => { const a = Q.act; return !!a && a.kind === 'fish' && !a.fetch && !!Q.supplyOut(a, [each({ [id]: 1 }, goes(a))]); };

/* ---------- fights: food ---------- */
const special = m => !!(m.boss || m.mini || m.tower || m.champ);
const foe = () => { const a = Q.act; return a && a.kind === 'fight' && !a.fetch ? D.MON[a.id] : null; };
/* in the middle of a fight, against ordinary creatures only: a boss is fought with what was packed for it */
Q.buyFood = () => { const m = foe(); return !!m && !m.raid && !special(m) && away() && wantsMore(Q.act) && !Q.foods().length && buyFor(shopFood()) && Q.foods().length > 0; };
const tuckIn = () => { if (!S().settings.autoEat) return; for (let i = 0; i < 30 && S().hp < Q.maxHp() * .8; i++) { const f = Q.foods(); if (!f.length) return; const miss = Q.maxHp() - S().hp; Q.eat(f.filter(x => D.ITEMS[x].heal <= miss).pop() || f[0], true); } };
/* out of food and too hurt to stay: get some, eat, and go back to it. Never in the Bell Raids (a run is what you brought),
   and a boss only once it has been beaten before. */
Q.refeed = () => { const m = foe(), a = Q.act; if (!m || m.raid || !S().settings.autoEat || Q.foods().length || !away() || !wantsMore(a) || special(m) && !(S().beast.kills[m.id] > 0)) return false;
  const task = snap(a); if (buyFor(shopFood()) && Q.foods().length) { back({ back: task }); return true; }
  const steps = tripFor(meals()); return !!steps && steps.length > 0 && setOut(task, steps); };

/* ---------- telling the player ---------- */
Q.tripLines = t => !t ? [] : [
  ...Object.entries(t.bought || {}).map(([id, b]) => `Bought ${Q.fmt(b.n)} ${nm(id)} for ${Q.fmt(b.cost)} coins.`),
  ...Object.entries(t.fetched || {}).map(([id, f]) => `Ran out of ${nm(id)}${f.times > 2 ? ` ${f.times} times` : f.times > 1 ? ' twice' : ''} and ${f.verb} ${Q.fmt(f.n)} more.`),
  ...(t.capped ? ['Stopped buying at a tenth of your coins.'] : [])];
/* back at a game left open: one note in the bell says what was spent and fetched */
Q.tripTick = () => { if (!trip || Q.sim.on || Q.unattended?.()) return; const lines = Q.tripLines(trip); trip = null;
  if (lines.length) Q.notify({ kind: 'info', key: 'restock', icon: 'bag', col: '#e5b04a', title: 'While you weren’t looking', text: lines.join(' '), sound: false }); };
/* a fetch in an older or damaged save that no longer makes sense is dropped; the task under it is not */
(Q.saveChecks = Q.saveChecks || []).push(s => { const f = s.act && s.act.fetch; if (!f) return; const known = x => !!x && !!D.ITEMS[x.item] && (x.kind === 'recipe' ? !!D.RECIPES[x.id] : !!D.NODE[x.kind + ':' + x.id]);
  if (!f.back || !Array.isArray(f.steps) || !f.steps.every(known) || !known(f.now) || !D.ITEMS[f.for]) s.act = f.back && f.back.kind ? f.back : null; });
})();
