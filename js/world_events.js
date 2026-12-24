/* World events (Dec 2026, World Life; reworked 26 Nov 2026 at the owner's request). Now and then something happens and
   asks for a decision. "Can these random events come up as a full-screen pop up. When idle or offline, these can be
   tasks people can come choose their action in hindsight."
   - While you are playing (game open, visible, some input in the last 5 minutes), an event opens as a full-screen
     scene (the same scene as the away encounters, js/player_feedback.js). Work carries on behind it. Decide later
     (or Escape) closes it and the event waits in the inbox with the away encounters (S.inbox, type 'world').
   - An event that comes due while you are idle or the tab is hidden, and events rolled for time away, go straight to
     the inbox with a quiet bell line. A waiting event never expires; choose it whenever you like.
   - Timing (owner, 11 Dec 2026: "much less often and have much more impact"): the first after an hour of play, then
     one every 3 to 4 hours; time away rolls at the same rate, at most one per absence, counted only in report
     catch-up, never in forecasts. One waits at most (CAP); when the next comes due, the waiting one is settled with
     its own default (`auto`, always free and never a loss), so a player who never chooses still gets on.
   - Six events, each able to leave something for good (S.worldKept): a fallen star, a lost traveller, bandits, a
     raid, a travelling merchant and a festival. Declining never closes anything; every event comes round again.
   - A waiting event saves what make() produced (and the creature it made, if any), so it can be chosen after a reload.
     Choices that can no longer be afforded show disabled with the reason. Fights need you in the event's town.
   Everything is data: D.WORLD_EVENTS. An event is { id, title, ic, col, ok(), make() -> text and details,
   auto (a choice id, or a function of the event), choices(ev) -> [{ id, label, sub, can, why, fight|doing,
   run(ev) -> message | { fight (chain), count, start, won, lost } }] }. A job under way waits for you; it never runs out.
   Outcomes go to the adventure journal. Buildings can be damaged (S.damaged), never destroyed; repair is cheap. */
(() => {
const DQ = window.DQ, D = DQ.data, S = () => DQ.S, { rnd, pick, chance, fmt } = DQ;
/* rare and weighty (owner, 11 Dec 2026): the first after an hour of play, then one every 3 to 4 hours, one waiting at most */
const MIN = 60000, FIRST = 60 * MIN, GAP = [180 * MIN, 240 * MIN], IDLE = 5 * MIN, CAP = 1;
/* played: visible play counted by the event clock. away: the current absence (closed, hidden or catch-up time). */
const W = DQ.worldState = { played: 0, next: 0, active: null, result: null, fired: 0, away: 0, awayNext: 0, open: null };
const span = () => GAP[0] + Math.random() * (GAP[1] - GAP[0]);
const reset = () => { W.played = 0; W.next = FIRST + Math.random() * 30 * MIN; W.active = null; W.result = null; W.away = 0; W.awayNext = 0; W.open = null; };
reset();
DQ.WORLD_CAP = CAP; DQ.WORLD_IDLE = IDLE;
const townOf = t => D.TOWN[t] ? t : S().town;
const scale = (n, t) => Math.round(n * Math.pow(D.TOWN[townOf(t)].idx + 1, 1.5));
/* the toughest creature you would actually fight here: not a boss, challenge, tower floor or hunting-ground animal
   (since the 23 Nov hunting tiers a Master animal of level 121 lived in Withy Green and made a level-125 bandit) */
const topCreature = () => D.MONLIST.filter(m => m.town === S().town && !m.boss && !m.mini && !m.tower && !m.event && !m.hl && !m.huntKind).sort((a, b) => b.cl - a.cl)[0];
const restored = t => Object.entries(D.PROJECTS || {}).filter(([id, p]) => p.town === townOf(t) && S().projects[id] && !(S().damaged || {})[id]);
const cooked = () => (DQ.foods ? DQ.foods() : []).filter(id => DQ.have(id) > 0);
const stack = () => Object.entries(S().inv || {}).filter(([id, n]) => D.ITEMS[id] && n >= 10 && ['resource', 'raw', 'food'].includes(D.ITEMS[id].type) && DQ.sellable(id) && !D.ITEMS[id].secret).sort((a, b) => b[1] - a[1])[0];
const pay = n => { if (S().coins < n) return false; S().coins -= n; return true; };
const journal = (ev, msg) => { if (DQ.journal) DQ.journal('event', `${ev.title}: ${msg}`, ev.ic); DQ.log && DQ.log(`${ev.title}: ${msg}`, 'quest'); };
const short = id => DQ.projectPlace ? DQ.projectPlace(id) : D.PROJECTS[id].name.replace(/^.*? the /, 'the ');
/* a creature made for one event: the town's toughest regular creature, grown, fought like any other. Its stats are
   saved with the waiting event (ev.foe) and put back by ensureFoe, so a fight chosen after a reload is the same fight. */
const register = m => { const b = D.MON[m.base]; D.WEAK[m.id] = (b && D.WEAK[b.id]) || D.WEAK[m.id] || { weak: [], resist: [] };
  const A = DQ.pixelArt; if (b && A && A.CREATURE_SPECS && !A.CREATURE_SPECS[m.id + ':own'] && A.CREATURE_SPECS[b.id] && true) A.CREATURE_SPECS[m.id] = A.CREATURE_SPECS[b.id];
  /* the drawn views too (front, side and the 64 x 64 ones), so the event foe looks exactly like what it is made from */
  if (b && A) for (const T of [A.VIEWS, A.BIG_VIEWS]) if (T) for (const v of ['front', 'side']) if (T[v] && T[v][b.id]) T[v][m.id] = T[v][b.id];
  return m; };
const foe = (id, name, hp, max, col, up = 4, look) => { const b = topCreature(), as = look && D.MON[look] ? look : b.id; return register(D.MON[id] = { id, name, town: S().town, cl: b.cl + up, hp: Math.round(b.hp * hp), max: Math.max(1, Math.round(b.max * max)), att: b.att, def: b.def, coins: [b.coins[0] * 3, b.coins[1] * 4], col: col || b.col, drops: [['treasure_chest', [1, 1], .25]], event: true, base: as, hs: b.hs || 1 }); };
const ensureFoe = ev => { if (!ev) return ev; for (const f of [ev.foe, ...(Array.isArray(ev.foes) ? ev.foes : [])]) if (f && f.id && /^ev_/.test(f.id)) register(D.MON[f.id] = Object.assign({}, f, { event: true })); return ev; };
for (const id of ['ev_raider', 'ev_lookout', 'ev_cutthroat', 'ev_captain']) D.MON[id] = { id, name: 'Something', town: 'willowbrook', cl: 1, hp: 5, max: 1, att: 1, def: 1, coins: [0, 0], col: '#888', drops: [], event: true };
DQ.damageBuildings = (n, town) => { const list = restored(town).filter(([id]) => !DQ.fortified(id)); const hit = []; S().damaged = S().damaged || {}; for (let i = 0; i < n && list.length; i++) { const [id] = list.splice(rnd(0, list.length - 1), 1)[0]; S().damaged[id] = Date.now(); hit.push(id); } if (hit.length && DQ.fxDirty) DQ.fxDirty(); return hit; };
DQ.repairCost = id => { const p = D.PROJECTS[id]; return Math.max(20, Math.round(((p && p.cost.coins) || 100) * .15)); };
DQ.repair = id => { if (!(S().damaged || {})[id]) return false; if (!pay(DQ.repairCost(id))) { DQ.toast('Not enough coins', true); return false; } delete S().damaged[id]; DQ.fxDirty(); DQ.sfx && DQ.sfx('anvil'); if (DQ.journal) DQ.journal('event', `Repaired: ${short(id)}.`, 'house'); DQ.emit('world'); return true; };
const coinsWhy = n => `Need ${fmt(n)} coins`;
/* what the events leave behind (owner, 11 Dec 2026: "much less often and have much more impact"): S.worldKept
   { stalls: { town: name }, festivals: { town: weekday 0-6 }, fort: { project: town }, quietUntil: ms } */
const kept = () => { const k = S().worldKept = (S().worldKept && typeof S().worldKept === 'object') ? S().worldKept : {}; for (const f of ['stalls', 'festivals', 'fort']) if (!k[f] || typeof k[f] !== 'object') k[f] = {}; return k; };
DQ.worldKept = kept;
const tn = t => D.TOWN[townOf(t)].name;
const quiet = () => (kept().quietUntil || 0) > Date.now();
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const today = () => new Date().getDay();
/* the town's own festival, from its standing occasion (js/muse_occasions.js) */
const fest = t => (D.TOWN_OCCASIONS || {})[townOf(t)] || ['Festival day', `${tn(t)} has hung out the ribbons.`, 'There’s music and pies, and dancing until they need the square for the market.'];
DQ.festivalToday = t => { const d = kept().festivals[townOf(t)]; return Number.isInteger(d) && d === today(); };
DQ.festivalLine = t => { const d = kept().festivals[townOf(t)]; return Number.isInteger(d) ? `${fest(t)[0]}: every ${DAYS[d]} in ${tn(t)}, XP +10% while you are there` : ''; };
/* a building held against a raid: its bonus half again, and no event can damage it */
const FORT = .5;
DQ.fortified = id => !!kept().fort[id];
/* a fight can only be taken once the hero can fight at all (the opening's starter weapon finished) */
const ready = () => !(DQ.openingCombatNeed && DQ.openingCombatNeed()), readyWhy = () => ((DQ.openingCombatNeed && DQ.openingCombatNeed()) || {}).detail || '';
/* the named weapon a bandit captain carries: the best one at or under your level you do not have yet */
const ownsAny = id => (S().inv[id] || 0) + ((S().bank || {})[id] || 0) > 0 || Object.values(S().equip || {}).includes(id);
const captainsWeapon = () => { const cl = DQ.combatLvl ? DQ.combatLvl() : 1, lv = it => Object.values(it.req || {})[0] || 1;
  return (D.RARE_WEAPONS || []).map(id => D.ITEMS[id]).filter(it => it && lv(it) <= cl + 5 && !ownsAny(it.id)).sort((a, b) => lv(b) - lv(a))[0] || null; };
const STAR_ORE = 1500;
const mat = t => (D.QUEST_TOWN_MAT || {})[townOf(t)] || ['log_normal', 4];
D.WORLD_EVENTS = [
  /* a fallen star: an hour or two of mining, then star metal and the hood's pattern. It waits for you. */
  { id: 'star', title: 'A fallen star', ic: 'gem', col: '#cfc4ff', auto: 'no', ok: () => DQ.skillUnlocked('mining'),
    make: () => { DQ.hearRecipe && DQ.hearRecipe('stargazer_hood'); return { need: STAR_ORE, text: 'Something bright came down in the hills last night. It’s still too hot to touch, and it isn’t going anywhere.' }; },
    choices: ev => [{ id: 'mine', doing: true, label: 'Dig it out', sub: `Mine ${fmt(ev.need)} ore anywhere, star shards and the Stargazer’s hood`, run: e => ({ count: 'mine', need: e.need, go: 'mining', start: 'You mark where it is and start digging. Every ore you mine counts.',
        won: () => { const n = 3 + Math.floor(DQ.lvl('mining') / 25); DQ.give('star_shard', n); DQ.museumCurio && DQ.museumCurio('star'); const learnt = DQ.learnRecipe && DQ.learnRecipe('stargazer_hood');
          return `You dug out ${n} star shards${learnt ? ', and the pattern for the Stargazer’s hood (Crafting 45) came up with them' : ''}.`; } }) },
      { id: 'no', label: 'Leave it for now', sub: 'Another will fall', run: () => 'You leave it to cool.' }] },
  /* a lost traveller settles: as a worker who asks no wage, or with a stall that keeps the town's prices down */
  { id: 'traveller', title: 'A lost traveller', ic: 'map', col: '#8fc7ff', auto: ev => kept().stalls[ev.town] ? 'point' : 'stall', ok: () => true,
    make: () => { const skill = pick((D.HIRE && D.HIRE.skills) || ['woodcutting']), name = pick(D.HIRE_NAMES || ['Ada']);
      return { name, skill, text: `${name} is lost, with the wrong map and no supper, and asks where this road goes. They have a trade (${D.SK[skill].name.toLowerCase()}), if you could use one.` }; },
    choices: ev => [{ id: 'worker', label: `Take ${ev.name} on`, sub: `A ${D.SK[ev.skill].name} worker who asks no wage, needs a free bed`, can: () => S().workers.length < DQ.workerSlots(), why: 'No free worker bed',
        run: e => { const lvl = Math.max(5, Math.min(40, Math.floor(Math.max(DQ.lvl(e.skill), 5) * .6))); S().workers.push({ id: Date.now() + 'tv', name: e.name, skill: e.skill, xp: D.XPF[lvl], trait: 'Steady', wage: 0, task: null, t: 0, owed: 0, unpaid: false, made: {}, settler: true });
          const rec = DQ.recipeFromEvent && DQ.recipeFromEvent('traveller'); if (rec) DQ.learnRecipe(rec); DQ.museumCurio && DQ.museumCurio('traveller');
          return `${e.name} took the spare bed and will work for board alone.${rec ? ' They wrote a recipe on the back of the map as well.' : ''}`; } },
      { id: 'stall', label: `Help them settle in ${tn(ev.town)}`, sub: `They open a stall: ${tn(ev.town)} shop prices 5% lower for good`, can: () => !kept().stalls[ev.town], why: `${tn(ev.town)} already has a traveller’s stall`,
        run: e => { kept().stalls[e.town] = e.name; const rec = DQ.recipeFromEvent && DQ.recipeFromEvent('traveller'); if (rec) DQ.learnRecipe(rec); DQ.museumCurio && DQ.museumCurio('traveller');
          return `${e.name} set up a stall by the well and undercuts everyone, cheerfully.${rec ? ' They wrote a recipe on the back of the map for you.' : ''}`; } },
      { id: 'point', label: 'Point the way', sub: 'A few coins for your trouble', run: e => { const c = scale(30, e.town); DQ.addCoins(c); return `They went on their way, ${fmt(c)} coins lighter.`; } }] },
  /* bandits: hunt the gang (three fights, the captain's named weapon) or pay their toll and have the road quiet a day */
  { id: 'bandits', title: 'Bandits on the road', ic: 'sword', col: '#d8503f', auto: 'no', ok: () => !!topCreature() && !quiet(),
    make: () => { const foes = [foe('ev_lookout', 'Bandit lookout', 1.4, .95, '#8a6a4a', 2, 'bandit'), foe('ev_cutthroat', 'Bandit cutthroat', 2, 1.1, '#7a4a3a', 4, 'bandit'), foe('ev_captain', 'The bandit captain', 3, 1.25, '#5a3a2e', 6, 'bandit')];
      return { mon: 'ev_captain', chain: foes.map(m => m.id), foes: foes.map(m => JSON.parse(JSON.stringify(m))), cost: scale(150), text: 'There’s a cart across the road and three people behind it. They want a toll, and it’s a different one each time they say it. Their captain has a very good sword.' }; },
    choices: ev => [{ id: 'hunt', fight: true, label: 'Hunt the gang', can: ready, why: readyWhy(), sub: `Three fights, up to Lv ${D.MON[ev.chain[2]].cl}, the captain carries a named weapon`, run: e => ({ fight: e.chain[0], chain: e.chain, start: 'You walk up to the cart and ask how much it is today.',
        won: () => { const w = captainsWeapon(), c = scale(220, e.town); DQ.addCoins(c); if (w) DQ.give(w.id, 1); else DQ.give('treasure_chest', 2); DQ.museumCurio && DQ.museumCurio('bandits');
          return w ? `The captain went down and left ${w.name} in the road, with ${fmt(c)} coins.` : `The gang is gone. ${fmt(c)} coins and two chests were in the cart.`; },
        lost: () => 'They’ve gone up into the hills. They’ll be back on the road some time.' }) },
      { id: 'toll', label: 'Pay the toll', sub: `${fmt(ev.cost)} coins, carts get through with ${mat(ev.town)[1] * 3} ${D.ITEMS[mat(ev.town)[0]].name.toLowerCase()}, and the road stays quiet a day`, can: () => S().coins >= ev.cost, why: coinsWhy(ev.cost),
        run: e => { pay(e.cost); const [id, n] = mat(e.town); DQ.give(id, n * 3); kept().quietUntil = Date.now() + 24 * 60 * MIN; return `They waved the carts through. ${n * 3} ${D.ITEMS[id].name.toLowerCase()} came with them, and nobody will bother ${tn(e.town)} for a day.`; } },
      { id: 'no', label: 'Go the long way', run: () => 'It’s a longer walk and it costs you nothing. They’re still there.' }] },
  /* a raid: hold the town and one restored building is reinforced for good; the watch can always see it off */
  { id: 'raid', title: 'Something is coming', ic: 'attack', col: '#e0564f', auto: 'watch', ok: () => restored().length > 0 && !!topCreature() && !quiet(),
    make: () => { const kind = topCreature().name.toLowerCase(), m = foe('ev_raider', `Rampaging ${kind}`, 2.2, 1.2), open = restored().map(([id]) => id).filter(id => !DQ.fortified(id) && D.PROJECTS[id] && D.PROJECTS[id].fx), /* only a building whose bonus the reinforcement can raise (the well and inn keep theirs elsewhere) */ site = open.length ? pick(open) : null;
      return { mon: m.id, site, text: `A ${kind}, a good deal bigger than usual, is heading for ${D.TOWN[S().town].name}. The watch has a bell and has started ringing it.` }; },
    choices: ev => [{ id: 'fight', fight: true, label: 'Defend the town', can: ready, why: readyWhy(), sub: `Lv ${D.MON[ev.mon].cl}${ev.site ? `, win: ${short(ev.site)} reinforced for good (its bonus +50%)` : ''}`, run: e => ({ fight: e.mon, start: 'You grab your gear and head for the gate.',
        won: () => { const c = scale(120, e.town); DQ.addCoins(c); DQ.museumCurio && DQ.museumCurio('raid'); if (e.site && S().projects[e.site]) { kept().fort[e.site] = townOf(e.town); delete (S().damaged || {})[e.site]; DQ.fxDirty && DQ.fxDirty(); return `You drove it off. They reinforced ${short(e.site)} in your honour, and paid ${fmt(c)} coins.`; } return `You drove it off. The town paid ${fmt(c)} coins.`; },
        lost: () => { const h = DQ.damageBuildings(rnd(1, 2), e.town); return h.length ? `It got past you. ${h.map(short).join(' and ')} ${h.length > 1 ? 'are' : 'is'} damaged; repairs are cheap.` : 'It got past you and didn’t find anything worth breaking.'; } }) },
      { id: 'watch', label: 'Leave it to the watch', run: () => 'The watch rang the bell and ran at it, and it left. They’ve each got a different account.' }] },
  /* a travelling merchant with one rare offer: a hidden recipe, else an egg, else a fine gem */
  { id: 'merchant', title: 'A travelling merchant', ic: 'shop', col: '#f3d58a', auto: 'no', ok: () => true,
    make: () => { const recs = (D.SECRET_RECIPES || []).filter(r => !DQ.recipeKnown(r.id)).sort((a, b) => (b.event === 'merchant') - (a.event === 'merchant') || a.lvl - b.lvl), r = recs[0], egg = !r && DQ.eggPool ? DQ.eggPool()[0] : null;
      const offer = r ? { kind: 'recipe', id: r.id, cost: scale(250) } : egg ? { kind: 'egg', id: egg, cost: scale(500) } : (g => ({ kind: 'gem', id: g, cost: Math.round(D.ITEMS[g].val * 1.2) }))(DQ.weighted(D.GEM_WEIGHTS));
      if (offer.kind === 'recipe' && DQ.hearRecipe) DQ.hearRecipe(offer.id);
      return { offer, text: 'A merchant has stopped to water her mule. She has one thing you won’t find in a shop. Stand on the other side from the mule.' }; },
    choices: ev => { const o = ev.offer || {}, nm = o.kind === 'recipe' ? `the ${(D.ITEMS[o.id] || {}).name || 'secret'} recipe` : o.kind === 'egg' ? DQ.aN(DQ.eggKind ? DQ.eggKind(o.id).name.toLowerCase() : 'beast egg') : DQ.aN(((D.ITEMS[o.id] || {}).name || '').toLowerCase());
      return [{ id: 'buy', label: `Buy ${nm}`, sub: `${fmt(o.cost)} coins, ${o.kind === 'recipe' ? 'yours to make for good' : o.kind === 'egg' ? 'hatches at your ranch' : 'for jewellery'}`, can: () => S().coins >= o.cost, why: coinsWhy(o.cost),
        run: e => { const x = e.offer; if (x.kind === 'recipe' && DQ.recipeKnown(x.id)) return 'You already know that one, so she lets you have the paper for nothing.'; pay(x.cost);
          if (x.kind === 'recipe') DQ.learnRecipe(x.id); else if (x.kind === 'egg') DQ.awardPet(x.id); else DQ.give(x.id, 1); DQ.museumCurio && DQ.museumCurio('merchant'); return `Bought ${nm}. The mule bit you.`; } },
        { id: 'no', label: 'Wave her on', sub: 'She comes this way again', run: () => 'She tips her hat and goes. It takes her a while to explain this to the mule.' }]; } },
  /* a festival: fund it and the town keeps it every week on that day */
  { id: 'festival', title: 'Festival day', ic: 'star', col: '#f0c060', auto: 'join', ok: () => restored().length >= 2 && !Number.isInteger(kept().festivals[S().town]),
    make: () => ({ cost: scale(400), text: `${fest()[1]} Nobody has said who’s paying for it yet.` }),
    choices: ev => [{ id: 'fund', label: 'Fund the festival', sub: `${fmt(ev.cost)} coins, ${fest(ev.town)[0]} every ${DAYS[today()]}: XP +10% in ${tn(ev.town)} that day`, can: () => S().coins >= ev.cost, why: coinsWhy(ev.cost),
        run: e => { pay(e.cost); kept().festivals[townOf(e.town)] = today(); DQ.museumCurio && DQ.museumCurio('festival'); DQ.fxDirty && DQ.fxDirty(); DQ.ambienceRefresh && DQ.ambienceRefresh(); return `${fest(e.town)[2]} They will hold it again every ${DAYS[today()]}.`; } },
      { id: 'join', label: 'Just join in', sub: 'XP +10% for an hour', run: () => { DQ.addBuff('xp', 1.1, 60 * MIN, 'Festival', '+10% XP'); W.festival = W.played + 60 * MIN; DQ.ambienceRefresh && DQ.ambienceRefresh(); return 'There’s music and pies, and dancing until they need the square for the market.'; } }] },
];
D.WORLD_EVENT = Object.fromEntries(D.WORLD_EVENTS.map(e => [e.id, e]));
/* the lasting results reach the game here: the stall's prices, the festival's XP, the reinforced building's bonus */
if (DQ.buyPrice) { const b0 = DQ.buyPrice; DQ.buyPrice = id => { const p = b0(id); return p && DQ.S && kept().stalls[S().town] ? Math.max(1, Math.round(p * .95)) : p; }; }
{ const xp0 = DQ.extraXp; DQ.extraXp = sk => (xp0 ? xp0(sk) : 1) + (DQ.S && !(DQ.sim && DQ.sim.on) && DQ.festivalToday(S().town) ? .1 : 0); }
{ const fx0 = DQ.fx; if (fx0) DQ.fx = () => { const f = fx0(); if (!f._fort && DQ.S) { f._fort = true; for (const id of Object.keys(kept().fort)) { const p = D.PROJECTS[id]; if (!p || !p.fx || !S().projects[id] || (S().damaged || {})[id] || (DQ.projectBenefitActive && !DQ.projectBenefitActive(id))) continue;
  for (const [key, value] of Object.entries(DQ.projectFx(id) || {})) { if (typeof value !== 'number') continue; const v = value * FORT; if (key.startsWith('speed_')) f.speed[key.slice(6)] = (f.speed[key.slice(6)] || 0) + v; else if (key.startsWith('xp_')) f.xp[key.slice(3)] = (f.xp[key.slice(3)] || 0) + v; else f[key] = (f[key] || 0) + v; } } } return f; }; }

/* ---------- waiting events live in the inbox beside the away encounters ---------- */
const inbox = () => (S().inbox = S().inbox || []);
const waiting = () => inbox().filter(e => e && e.type === 'world');
DQ.worldWaiting = () => waiting();
const ctxOf = e => ensureFoe(Object.assign({}, e.data, { town: townOf(e.town), title: e.title, inboxId: e.id }));
/* each choice with whether it can be taken now and, if not, why */
const choicesOf = e => { const def = D.WORLD_EVENT[e.ev]; if (!def) return []; const ctx = ctxOf(e), here = S().town === ctx.town;
  return def.choices(ctx).map(c => { let why = '';
    if ((c.fight || c.doing) && cur()) why = 'Another event is under way';
    else if (c.fight && !here) why = `Back in ${D.TOWN[ctx.town].name}`;
    else if (c.can && !c.can()) why = c.why || 'Not possible now';
    return Object.assign({}, c, { ok: !why, why }); }); };
DQ.worldChoicesFor = id => { const e = waiting().find(x => String(x.id) === String(id)); return e ? choicesOf(e) : []; };
/* the inbox cards read e.opts: [id, label, what it does, why it is unavailable] */
const refresh = e => { try { e.opts = choicesOf(e).map(c => [c.id, c.label, c.sub || (['no', 'watch'].includes(c.id) ? 'Nothing spent or lost' : ''), c.ok ? '' : c.why]); } catch (x) {} return e; };
DQ.inboxRefresh = () => { if (DQ.S) waiting().forEach(refresh); };
/* the least-seen eligible event, never one already waiting */
const choose = id => { const pool = D.WORLD_EVENTS.filter(e => (!id || e.id === id) && !waiting().some(w => w.ev === e.id) && !(cur() && cur().def && cur().def.id === e.id) && (() => { try { return e.ok(); } catch (x) { return false; } })()); if (!pool.length) return null;
  const seen = S().seen || {}, least = Math.min(...pool.map(e => seen['world:' + e.id] || 0)); return pick(pool.filter(e => (seen['world:' + e.id] || 0) === least)); };
/* the waiting one makes room: settled with its own default, which costs and loses nothing */
const settle = () => { for (const e of waiting().slice(0, Math.max(0, waiting().length - CAP + 1))) { const def = D.WORLD_EVENT[e.ev], ctx = def && ctxOf(e); let a = def && (typeof def.auto === 'function' ? def.auto(ctx) : def.auto);
  const ok = a && choicesOf(e).find(c => c.id === a && c.ok && !c.fight && !c.doing); if (!ok) a = (choicesOf(e).find(c => c.ok && !c.fight && !c.doing && !c.can) || {}).id;
  if (!a || !DQ.resolveEvent(e.id, a)) inbox().splice(inbox().indexOf(e), 1); } };
DQ.worldSettle = settle;
const queue = (def, how) => { if (waiting().length >= CAP) settle(); if (waiting().length >= CAP) return null; const data = def.make(); const town = D.TOWN[data.venueTown] ? data.venueTown : S().town;
  if (data.mon && D.MON[data.mon]) data.foe = JSON.parse(JSON.stringify(D.MON[data.mon]));
  const e = { id: `world-${def.id}-${Date.now().toString(36)}${rnd(100, 999)}`, type: 'world', ev: def.id, at: Date.now(), town, how, title: def.title, ic: def.ic, col: def.col, text: data.text, data };
  refresh(e); inbox().push(e); S().seen = S().seen || {}; S().seen['world:' + def.id] = (S().seen['world:' + def.id] || 0) + 1; W.fired++;
  /* a toast, never a full screen (owner, 7 Dec 2026: one notification hierarchy); it waits in Activity and as a marker
     in its town's scene, and a click on either opens the event's scene */
  if (DQ.notify) DQ.notify({ kind: 'event', key: (how === 'away' ? 'worldaway:' : 'world:') + e.id, title: def.title, text: how === 'away' ? 'Happened while you were away.' : `In ${(D.TOWN[town] || {}).name || 'town'}. It will wait for you.`, icon: def.ic, col: def.col, page: 'activity',
    action: { label: 'See what is happening', fn: () => DQ.worldShow && DQ.worldShow(e.id) } });
  DQ.emit('inbox'); return e; };
/* is anyone there? hidden tab, or no input for 5 minutes */
let lastInput = Date.now();
if (typeof addEventListener === 'function') for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(t, () => { lastInput = Date.now(); }, { passive: true, capture: true });
DQ.worldIdle = () => (typeof document !== 'undefined' && document.hidden) || Date.now() - lastInput > IDLE;
DQ.worldInput = () => { lastInput = Date.now(); };
/* something else already holds the screen: a pop-up, the opening story, a scene or the title screen */
const busyScreen = () => { if (typeof document === 'undefined' || !document.querySelector) return false; const t = document.getElementById && document.getElementById('title'); return !!(document.querySelector('.modal, #intro, .story-scene') || (t && !t.hidden)); };
/* fire one now. It waits (owner, 7 Dec 2026): a toast says so, Activity lists it and its town's scene shows a marker;
   the full-screen scene opens only when the player clicks one of them. live: someone was there to see the toast. */
DQ.worldFire = (id, o = {}) => { if (!DQ.S || DQ.forecasting || (DQ.sim && DQ.sim.on)) return false; const def = choose(id); if (!def) return false;
  const live = !o.quiet && !DQ.worldIdle() && !busyScreen();
  const e = queue(def, o.away ? 'away' : live ? 'live' : 'idle'); if (!e) return false;
  if (live) DQ.sfx && DQ.sfx('perk');
  DQ.save && !o.away && DQ.save(); DQ.emit('world'); return true; };
/* time away: called after each report catch-up (and for hidden-tab time); the same 30-60 minute spacing as play */
DQ.worldAway = ms => { if (!DQ.S || DQ.forecasting || !(ms > 0) || (S().playtime || 0) < FIRST) return 0; /* none in the first 15 minutes of real play, away or not */ W.away += Math.min(ms, DQ.OFFLINE_CAP || 24 * 3600e3); if (!W.awayNext) W.awayNext = span(); let made = 0;
  for (let guard = 0; W.away >= W.awayNext && guard < 200; guard++) { W.awayNext += span(); if (!made && DQ.worldFire(null, { away: true })) made++; }
  return made; };
{ const mk0 = DQ.makeAwayEvents; if (mk0) DQ.makeAwayEvents = (sum, away) => { const r = mk0(sum, away); if (!DQ.forecasting) { DQ.worldAway(away); last = Date.now(); } return r; }; }
/* resolving a waiting world event: through the away encounters' resolver (atomic save, measured result in place) */
let pending = null;
(DQ.inboxKinds = DQ.inboxKinds || {}).world = { resolve: (e, opt) => { const c = choicesOf(e).find(x => x.id === opt); if (!c || !c.ok) return null; const ctx = ctxOf(e), r = c.run(ctx);
  if (typeof r === 'string') return r; if (!r || typeof r !== 'object') return null; pending = { def: D.WORLD_EVENT[e.ev], ctx, r, cid: opt }; return r.start || 'You set off.'; } };
/* an event under way is saved too (S.worldDoing: the event, the choice and its data), so a fight chosen in hindsight
   survives a reload as the same fight; the closures are rebuilt by running the choice again (fight and mine choices
   only describe the job, they change nothing when run) */
const plain = ctx => JSON.parse(JSON.stringify(Object.assign({}, ctx, { def: undefined })));
const cur = () => { if (W.active || !DQ.S || !S().worldDoing) return W.active; const w = S().worldDoing, def = D.WORLD_EVENT[w.ev];
  try { const ctx = ensureFoe(Object.assign({}, w.ctx)), c = def && def.choices(ctx).find(x => x.id === w.choice), r = c && c.run(ctx);
    if (r && typeof r === 'object') { if (r.chain && w.stage) r.fight = r.chain[Math.min(w.stage, r.chain.length - 1)]; W.active = Object.assign({ def, at: W.played, title: def.title }, ctx, { doing: r, count: w.count || 0, stage: w.stage || 0, live: false }); } else delete S().worldDoing; } catch (x) { delete S().worldDoing; }
  return W.active; };
DQ.worldActive = cur;
const startDoing = ({ def, ctx, r, cid }) => { W.active = Object.assign({ def, at: W.played, title: def.title }, ctx, { doing: r, count: 0, live: true }); S().worldDoing = { ev: def.id, choice: cid, ctx: plain(ctx), count: 0, stage: 0 };
  if (r.fight) { ensureFoe(ctx); if (!DQ.startAct('fight', r.fight, { quiet: true })) { finish(r.lost ? r.lost() : 'You could not get there in time.', true); return; } DQ.closeModal && DQ.closeModal(); if (DQ.go) DQ.go('combat'); }
  else if (r.go && DQ.go) { DQ.closeModal && DQ.closeModal(); DQ.go(r.go); }
  DQ.emit('world'); };
{ const res0 = DQ.resolveEvent; DQ.resolveEvent = (id, opt) => { const e = inbox().find(x => x && x.id === id); if (!e || e.type !== 'world') return res0(id, opt); pending = null; if (W.open === id) W.open = null;
  const ok = res0(id, opt), job = pending; pending = null; if (ok && job) startDoing(job); DQ.emit('world'); return ok; }; }
/* compatibility: the newest waiting world event */
const newest = () => waiting().slice(-1)[0];
DQ.worldChoices = () => { const e = newest(); return e ? choicesOf(e) : []; };
DQ.worldChoose = cid => { const e = newest(); return e ? DQ.resolveEvent(e.id, cid) : false; };
/* an event under way (a fight or ore to mine) finishes here */
const finish = (msg, bad) => { const ev = W.active; if (!ev) return; journal(ev.def, msg); W.result = { title: ev.def.title, ic: ev.def.ic, col: ev.def.col, msg, bad: !!bad, until: W.played + 20000 }; W.active = null; if (DQ.S) delete S().worldDoing; DQ.emit('world'); };
(DQ.killHooks = DQ.killHooks || []).push(m => { const ev = cur(); if (ev && ev.doing && ev.doing.fight === m.id && !(DQ.sim && DQ.sim.on)) {
    /* a chain of fights (the bandits): the next one steps up as soon as this one falls */
    const ch = ev.doing.chain; if (ch && (ev.stage || 0) < ch.length - 1) { ev.stage = (ev.stage || 0) + 1; ev.doing.fight = ch[ev.stage]; ev.switching = true; if (S().worldDoing) S().worldDoing.stage = ev.stage; ensureFoe(ev);
      setTimeout(DQ.worldChainNext, 0); DQ.emit('world'); return; }
    const msg = ev.doing.won(); ev.doing = null; finish(msg); setTimeout(() => { if (DQ.act && DQ.act.kind === 'fight' && DQ.act.id === m.id) DQ.stopAct(true); }, 0); } });
/* the next fight of a chain, once the last one has fallen */
DQ.worldChainNext = () => { const ev = cur(); if (!ev || !ev.doing || !ev.switching) return false; const ok = DQ.startAct('fight', ev.doing.fight, { quiet: true }); ev.switching = false; ev.live = !!ok; if (!ok) finish(ev.doing.lost(), true); DQ.emit('world'); return !!ok; };
/* the fight was lost or abandoned; or ore was mined for the star */
const onFight = ev => DQ.act && DQ.act.kind === 'fight' && DQ.act.id === ev.doing.fight;
/* a restored fight only counts as abandoned once this page has seen it running (loading fires 'act' before it resumes) */
DQ.on && DQ.on('act', () => { const ev = cur(); if (!ev || !ev.doing || !ev.doing.fight || ev.switching) return; if (onFight(ev)) { ev.live = true; return; } if (ev.live) { const msg = ev.doing.lost(); finish(msg, true); } });
DQ.on && DQ.on('workcycle', o => { const ev = cur(); if (ev && ev.doing && ev.doing.count === o.kind) { ev.count += o.quantity || 1; if (S().worldDoing) S().worldDoing.count = ev.count; if (ev.count >= ev.doing.need) finish(ev.doing.won()); else DQ.emit('world'); } });
/* the clock: only time with the game open and visible counts; dt is capped so a sleeping tab adds nothing */
DQ.worldTick = dt => { if (!DQ.S || (DQ.sim && DQ.sim.on) || DQ.forecasting) return; W.played += Math.max(0, Math.min(dt, 5000));
  if (W.result && W.played > W.result.until) { W.result = null; DQ.emit('world'); }
  const ev = cur();
  /* a saved fight that did not come back with the game (the task was changed elsewhere): it ends harmlessly */
  if (ev && ev.doing && ev.doing.fight && !ev.live && !ev.switching) { if (onFight(ev)) ev.live = true; else finish(ev.doing.lost ? ev.doing.lost() : 'You let it go.', true); }
  if (W.played >= W.next) {
    /* someone is here but a pop-up or scene holds the screen: wait a minute rather than stack another on top */
    if (!DQ.worldIdle() && busyScreen()) { W.next = W.played + MIN; return; }
    W.next = W.played + (DQ.worldFire() ? span() : 5 * MIN); } };
DQ.worldFestival = () => (!!W.festival && W.played < W.festival) || (!!DQ.S && DQ.festivalToday(S().town));
DQ.worldReset = reset;
/* save validation (state.js runs DQ.saveChecks): keep well-formed waiting world events, drop rows this version cannot resolve */
(DQ.saveChecks = DQ.saveChecks || []).push(r => { if (!r) return; const w = r.worldDoing;
  if (r.worldKept !== undefined) { const k = r.worldKept; if (!k || typeof k !== 'object' || Array.isArray(k)) delete r.worldKept; else {
    k.stalls = Object.fromEntries(Object.entries(k.stalls || {}).filter(([t, n]) => D.TOWN[t] && typeof n === 'string'));
    k.festivals = Object.fromEntries(Object.entries(k.festivals || {}).filter(([t, d]) => D.TOWN[t] && Number.isInteger(d) && d >= 0 && d <= 6));
    k.fort = Object.fromEntries(Object.entries(k.fort || {}).filter(([id, t]) => D.PROJECTS[id] && D.TOWN[t]));
    if (!Number.isFinite(k.quietUntil)) delete k.quietUntil; } }
  if (w !== undefined && !(w && typeof w === 'object' && D.WORLD_EVENT[w.ev] && w.ctx && typeof w.ctx === 'object' && typeof w.choice === 'string')) delete r.worldDoing;
  else if (w) ensureFoe(w.ctx);
  /* a fight with an event creature resumes only with its event; otherwise there is nothing truthful to fight */
  if (r.act && r.act.kind === 'fight' && /^ev_/.test(String(r.act.id)) && !(r.worldDoing && (r.worldDoing.ctx.mon === r.act.id || (Array.isArray(r.worldDoing.ctx.chain) && r.worldDoing.ctx.chain.includes(r.act.id))))) r.act = null;
  if (Array.isArray(r.inbox)) r.inbox = r.inbox.filter(e => !e || e.type !== 'world' || (!!D.WORLD_EVENT[e.ev] && !!e.data && typeof e.data === 'object' && !Array.isArray(e.data) && typeof e.title === 'string' && typeof e.id === 'string')); });
let last = Date.now(); DQ.on && DQ.on('ui', () => { const now = Date.now(), dt = now - last; last = now; if (typeof document !== 'undefined' && document.hidden) { DQ.worldAway(dt); return; } W.away = 0; W.awayNext = 0; DQ.worldTick(dt); });
})();
