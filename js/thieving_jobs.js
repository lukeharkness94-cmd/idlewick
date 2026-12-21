/* Thieving's three kinds of job (owner, 11 Dec 2026: "build as listed"; 12 Dec 2026: "I want burglaries and heists to
   be their own separate menu options that unlock as you level up ... completely rethought ... consider actual house
   sizing!"). Docs: AGENTS.md Thieving rule, docs/skill-depth.md; the scene is js/thieving_scene.js.
   - Every target in data.js THIEF has a job: pick (pickpocket, 2.4 s), burgle (burglary) or heist. Each has its own tab
     on the Thieving page: Pickpocketing from 1, Burglary from 6, Heists from 15.
   - A burglary is a whole building of three to six rooms (D.BURGLE_PLAN). Each action is one room, taking the time of
     its work (a sack is quicker to rifle than a strongbox) and paying that room's share of the coins and XP; the
     building's own find is kept in the rooms where it belongs. Caught in a room: damage as before, the rooms already
     done keep what they gave, and the job starts again at the door. After the last room the next job starts at the door.
   - A heist is one lock with its own tumblers (D.HEIST_LOCK, 3 to 8). A try takes the heist's time and works at the
     next unknown tumbler; what it was worth is learned after the roll and kept for good (S.thief.locks). A failed try
     costs health and nothing else: no learned tumbler is ever lost. The try that learns the last tumbler opens the lock
     and pays as a heist did (coins, its town's material, now and then a gem; the kit is spent only then). From then on
     the combination is known: a run is 30% quicker and 10% surer, and pays 60% of a first opening, so coins and XP an
     hour stay where they were.
   - Each kind of job has a standing approach (S.thiefWay), used away too; each trades speed for success.
   Effects go only through DQ.durFor and DQ.successChance for kind 'thieve' and the engine's thieveDone (DQ.thiefStep,
   DQ.thiefDone, DQ.heistPay). Forecasts change nothing and learn nothing; time away uses the standing approach and
   may learn tumblers. Node-safe: the browser-only parts check for a page. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || {}, S = () => Q.S;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nm = id => (D.ITEMS[id] || {}).name || id;

D.THIEF_JOB = { pick: { name: 'Pickpocket', verb: 'Pickpocket', label: 'Pickpocket', tab: 'Pickpocketing', lvl: 1 },
  burgle: { name: 'Burglary', verb: 'Burgle', label: 'Burglary', tab: 'Burglary', lvl: 6 },
  heist: { name: 'Heist', verb: 'Rob', label: 'Heist', tab: 'Heists', lvl: 15 } };
D.THIEF_WAYS = {
  pick: [{ id: 'lane', name: 'Quiet lane', line: 'Steady and careful', speed: 0, odds: 0 },
    { id: 'square', name: 'Crowded square', line: 'Speed +20% · success −8%', speed: .2, odds: -.08 }],
  burgle: [{ id: 'door', name: 'Front door', line: 'Pick the lock', speed: 0, odds: 0 },
    { id: 'window', name: 'Window', line: 'Speed +15% · success −6%', speed: .15, odds: -.06 },
    { id: 'roof', name: 'Roof', line: 'In at the top · speed −15% · success +8%', speed: -.15, odds: .08 }],
  heist: [{ id: 'kit', name: 'Your kit', line: 'Uses the kit when the lock opens', speed: 0, odds: 0 },
    { id: 'crew', name: 'Hired crew', line: 'Coins instead of the kit · success +5%', speed: 0, odds: .05, crew: true }],
};
D.HEIST_HAUL = 3; D.HEIST_GEM = .15; D.CREW_RATE = 3;
/* a known combination (owner's brief, 12 Dec 2026: "later runs quicker and surer"); each opening then pays the share
   that keeps an hour where it was (Q.heistShare; scripts/sim-thieving.cjs) */
D.HEIST_KNOWN = { speed: .3, odds: .1 };

/* ---------- the buildings ----------
   Rooms in metres, floor by floor from the left. The hero walks the ground floor left to right, climbs the stair at its
   right end and works the floor above right to left (in through the roof: the other way round). Each room has one
   thing worked (work) and its dressing; `loot` marks the rooms that hold the building's own find (data.js). */
const WORK = { /* t: time weight, c: coin weight, reach: lo (kneel), mid (drawer height), hi (overhead) */
  desk: { t: 1, c: 1.2, reach: 'mid' }, sacks: { t: .8, c: .5, reach: 'lo' }, chest: { t: 1.1, c: 1.3, reach: 'lo' },
  dresser: { t: .9, c: .7, reach: 'mid' }, drawers: { t: 1, c: 1, reach: 'mid' }, wardrobe: { t: 1, c: .9, reach: 'mid' },
  shelf: { t: .9, c: .8, reach: 'hi' }, nets: { t: .8, c: .4, reach: 'hi' }, smoke: { t: .8, c: .4, reach: 'mid' },
  cabinet: { t: 1, c: 1.2, reach: 'mid' }, strongbox: { t: 1.3, c: 1.7, reach: 'mid' }, rack: { t: 1, c: .8, reach: 'mid' },
  crates: { t: .9, c: .6, reach: 'mid' }, barrels: { t: .8, c: .5, reach: 'mid' }, cauldron: { t: .9, c: .6, reach: 'lo' },
  coins: { t: 1.2, c: 1.8, reach: 'lo' }, geode: { t: 1.1, c: 1, reach: 'mid' }, altar: { t: 1, c: 1.3, reach: 'mid' } };
D.THIEF_WORK = WORK;
const R = (name, w, work, dress, loot) => ({ name, w, work, dress: dress || [], loot: !!loot });
D.BURGLE_PLAN = {
  tollhouse: { look: 'cottage', floors: [[R('Toll room', 3.2, 'desk', ['window', 'lamp', 'stool']), R('Store room', 2.6, 'sacks', ['shelfstatic'], 1), R('Bedroom', 3.0, 'chest', ['bed', 'window'])]] },
  millhouse: { look: 'mill', floors: [[R('Kitchen', 3.4, 'dresser', ['hearth', 'table'], 1), R('Parlour', 3.2, 'drawers', ['window', 'chair', 'picture'])],
    [R('Bedroom', 3.4, 'chest', ['bed', 'window']), R('Counting nook', 3.2, 'desk', ['lamp', 'stool'])]] },
  granary: { look: 'granary', lift: .5, floors: [[R('Sack floor', 3.6, 'sacks', ['sackpile', 'lamp']), R('Tack room', 2.8, 'rack', ['saddle'], 1)],
    [R('Loft', 3.6, 'sacks', ['sackpile']), R('Seed store', 2.8, 'shelf', ['barrel'])]] },
  netshack: { look: 'shack', lift: .5, floors: [[R('Net room', 3.0, 'nets', ['barrel', 'lamp']), R('Smokehouse', 2.6, 'smoke', ['brazier'], 1), R('Bunk room', 2.8, 'chest', ['bunk'])]] },
  harbourhouse: { look: 'harbour', floors: [[R('Front office', 3.4, 'desk', ['window', 'chair']), R('Chart room', 3.4, 'shelf', ['table', 'lamp'])],
    [R('Parlour', 2.4, 'cabinet', ['window']), R('Strong closet', 2.0, 'strongbox', [], 1), R('Bedroom', 2.4, 'chest', ['bed'])]] },
  armoury: { look: 'fort', floors: [[R('Guardroom', 3.4, 'rack', ['table', 'torch']), R('Forge store', 3.4, 'crates', ['anvil'], 1)],
    [R("Captain's room", 2.2, 'chest', ['banner']), R('Quartermaster', 2.2, 'desk', ['lamp']), R('Armour hall', 2.4, 'cabinet', ['torch'])]] },
  witch: { look: 'hut', floors: [[R('Larder', 2.4, 'barrels', ['herbs']), R('Herb room', 2.8, 'shelf', ['herbs'], 1), R('Brewing room', 3.2, 'cauldron', ['candles']), R('Hidey-hole', 2.0, 'chest', ['cobweb'])]] },
  hoard: { look: 'cave', floors: [[R('Cave mouth', 3.0, 'sacks', ['bones']), R('Gallery', 3.4, 'coins', ['goldpile']), R('Gem chamber', 3.0, 'geode', ['crystals'], 1), R('Deep hoard', 3.6, 'coins', ['goldpile', 'bones']), R("Wyrm's bed", 3.2, 'chest', ['goldpile'], 1)]] },
  abbot: { look: 'abbey', floors: [[R('Refectory', 3.4, 'dresser', ['table', 'window']), R('Scriptorium', 3.2, 'desk', ['bookcase', 'candles'])],
    [R("Abbot's cell", 2.4, 'chest', ['bed'], 1), R('Chapel', 2.0, 'altar', ['window']), R('Vestry', 2.2, 'wardrobe', ['candles'])]] },
  vault: { look: 'vault', floors: [[R('Gatehouse', 2.8, 'desk', ['torch']), R('Plate room', 2.8, 'shelf', []), R('Coin room', 3.0, 'coins', ['goldpile']), R('Jewel room', 2.8, 'cabinet', ['torch'], 1), R('Crown room', 2.8, 'altar', ['banner']), R('Last strongroom', 3.0, 'chest', ['goldpile'], 1)]] },
};
/* the walking order and each room's time (tw) by its work, scaled so the rooms of a building take as long as that
   many 7 s burglaries (the coins and the find are shared out at the roll, Q.burgleShares) */
for (const [id, P] of Object.entries(D.BURGLE_PLAN)) {
  const g = P.floors[0], up = P.floors[1] || [], list = [];
  g.forEach((r, i) => list.push(Object.assign(r, { f: 0, i }))); [...up].reverse().forEach(r => list.push(Object.assign(r, { f: 1, i: up.indexOf(r) })));
  const n = list.length, st = list.reduce((a, r) => a + WORK[r.work].t, 0);
  list.forEach((r, k) => { r.k = k; r.tw = WORK[r.work].t * n / st; r.reach = WORK[r.work].reach; });
  P.rooms = list; P.width = g.reduce((a, r) => a + r.w, 0);
}

/* ---------- the locks ----------
   Real sizes in metres: the miller's strongbox is 0.5 m of oak on a 0.75 m table; safes stand with the dial at chest
   height; a vault door is 2.4 m. `dial` is the height of what is worked (keyhole or dial). */
D.HEIST_LOCK = {
  strongbox: { kind: 'box', name: 'Padlocked strongbox', room: 'Mill back room', tumblers: 3, dial: 1.0, look: 'cottage' },
  fairtakings: { kind: 'cashchest', name: 'Takings chest', room: 'Fair office', tumblers: 3, dial: .95, look: 'granary' },
  harboursafe: { kind: 'safe', name: 'Harbour safe', room: 'Harbour office', tumblers: 4, dial: 1.3, look: 'harbour' },
  assay: { kind: 'gate', name: 'Assay vault gate', room: 'Assay cellar', tumblers: 5, dial: 1.25, look: 'fort' },
  reliquary: { kind: 'casket', name: 'Reliquary casket', room: 'Cult chapel', tumblers: 5, dial: 1.0, look: 'hut' },
  countinghouse: { kind: 'bigsafe', name: 'Counting-house safe', room: 'Counting floor', tumblers: 6, dial: 1.3, look: 'basalt' },
  treasury: { kind: 'vaultdoor', name: 'Treasury door', room: 'Treasury passage', tumblers: 7, dial: 1.3, look: 'abbey' },
  lastvault: { kind: 'lastdoor', name: 'The last door', room: 'Deepest passage', tumblers: 8, dial: 1.3, look: 'vault' },
};

const jobOf = n => (n && D.THIEF_JOB[n.job]) ? n.job : 'pick';
Q.thiefJob = jobOf;
/* the standing approach for a kind of job (unknown ids fall back to the first, quietly) */
Q.thiefWay = job => { const L = D.THIEF_WAYS[job] || D.THIEF_WAYS.pick, w = (S() && S().thiefWay) || {}; return L.find(x => x.id === w[job]) || L[0]; };
Q.setThiefWay = (job, id) => { const L = D.THIEF_WAYS[job]; if (!L || !L.some(x => x.id === id) || Q.forecasting) return false; const s = S(); s.thiefWay = Object.assign({}, s.thiefWay || {}, { [job]: id }); Q.save && Q.save(); return true; };

/* ---------- saved state: S.thief = { locks: { id: n tumblers known }, open: { id: true }, burgle: { id, room, done } } ----------
   Read through here only: an old or odd save is tidied quietly (unknown ids dropped, counts clamped). */
const TS = () => { const s = S(); let t = s.thief; if (!t || typeof t !== 'object' || Array.isArray(t)) t = s.thief = {};
  if (!t.locks || typeof t.locks !== 'object') t.locks = {}; if (!t.open || typeof t.open !== 'object') t.open = {};
  for (const id of Object.keys(t.locks)) { const L = D.HEIST_LOCK[id]; if (!L) delete t.locks[id]; else t.locks[id] = Math.max(0, Math.min(L.tumblers, Math.floor(+t.locks[id] || 0))); }
  for (const id of Object.keys(t.open)) if (!D.HEIST_LOCK[id]) delete t.open[id];
  const b = t.burgle; if (b && (!D.BURGLE_PLAN[b.id] || typeof b !== 'object')) delete t.burgle;
  else if (b) { const n = D.BURGLE_PLAN[b.id].rooms.length; b.room = Math.max(0, Math.min(n - 1, Math.floor(+b.room || 0))); b.done = Array.isArray(b.done) ? [...new Set(b.done.filter(k => Number.isInteger(k) && k >= 0 && k < n))] : []; }
  return t; };
Q.thiefState = TS;
/* a lock: how many tumblers are known, whether it has opened (the combination is known) */
Q.lockInfo = id => { const L = D.HEIST_LOCK[id]; if (!L) return null; const t = TS(), open = !!t.open[id]; return { T: L.tumblers, known: open ? L.tumblers : t.locks[id] || 0, open }; };
/* a building: the rooms in the order this approach walks them, and where the job stands */
Q.burgleRooms = id => { const P = D.BURGLE_PLAN[id]; if (!P) return []; return Q.thiefWay('burgle').id === 'roof' ? [...P.rooms].reverse() : P.rooms; };
Q.burgleInfo = id => { const P = D.BURGLE_PLAN[id]; if (!P) return null; const t = TS(), b = t.burgle && t.burgle.id === id ? t.burgle : null, list = Q.burgleRooms(id);
  const step = b ? b.room : 0; return { rooms: list, n: list.length, step, room: list[step], done: b ? b.done.slice() : [] }; };
const resetBurgle = id => { const t = TS(); t.burgle = { id, room: 0, done: [] }; };

/* a hired crew's fee: what the kit is worth, times three, never under 25 coins */
Q.crewCost = n => !n || !n.kit ? 0 : Math.max(25, Math.round(Object.entries(n.kit).reduce((t, [id, k]) => t + ((D.ITEMS[id] || {}).val || 1) * k, 0) * D.CREW_RATE));
/* what a heist still needs before it can run, as one plain sentence; null when it can */
Q.heistNeed = n => { if (!n || n.job !== 'heist' || !n.kit) return null;
  if (Q.thiefWay('heist').crew) { const c = Q.crewCost(n); return (S().coins || 0) >= c ? null : `The crew wants ${c.toLocaleString()} coins.`; }
  const miss = Object.entries(n.kit).find(([id, k]) => Q.have(id) < k); return miss ? `Out of kit: ${n.name} needs ${miss[1]} ${nm(miss[0]).toLowerCase()}.` : null; };
/* a whole number from an expected amount: the whole part, and the rest as a chance */
const some = v => Math.floor(v) + (Q.chance(v - Math.floor(v)) ? 1 : 0);
/* a lock that opened: pay for it, then the haul (f: a first opening 1, a known combination Q.heistShare) */
Q.heistPay = (n, f = 1) => { if (!n || n.job !== 'heist') return;
  /* a known combination opens more often for less each time: the kit (or the crew's fee) goes with the same share,
     so a lock you know costs no more kit an hour than it did */
  if (f >= 1 || Q.chance(f)) { if (Q.thiefWay('heist').crew) Q.addCoins(-Q.crewCost(n)); else for (const [id, k] of Object.entries(n.kit || {})) Q.take(id, k); }
  const mat = D.QUEST_TOWN_MAT && D.QUEST_TOWN_MAT[n.town], k = some(D.HEIST_HAUL * f); if (mat && D.ITEMS[mat[0]] && k) Q.grant(mat[0], k);
  if (D.GEM_WEIGHTS && Q.chance(D.HEIST_GEM * f)) Q.grant(Q.weighted(D.GEM_WEIGHTS));
  if (!Q.forecasting && !(Q.sim && Q.sim.on) && Q.emit) Q.emit('thiefopen', n.id); };
Q.thiefSome = some;

/* ---------- the engine's view of one action (js/engine.js thieveDone) ----------
   thiefStep(n): what a success here is worth, worked out before the roll ({ xp, coins, loot, pay } as shares of the
   target's own figures; null for a pickpocket). thiefDone(n, ok): after the roll, move the job on.
   A burglary's later rooms are reached less often (a slip sends you back to the door), so each room's coins and find
   are weighed by how often it is reached at today's odds: every room pays by the second what a 7 s burglary did. */
const oddsOf = n => Math.max(.05, Math.min(.97, Q.riskFail ? Q.riskFail(Q.successChance('thieve', n)) : Q.successChance('thieve', n)));
Q.burgleShares = (n, p = oddsOf(n)) => { const L = Q.burgleRooms(n.id); let v = 1, St = 0, Sc = 0, Sl = 0; const vs = L.map(() => { const x = v; v *= p; return x; });
  L.forEach((r, k) => { St += vs[k] * r.tw; Sc += vs[k] * WORK[r.work].c; if (r.loot) Sl += vs[k] * r.tw; });
  return L.map(r => ({ room: r, xp: r.tw, coins: WORK[r.work].c * St / Sc, loot: r.loot && Sl ? r.tw * St / Sl : 0 })); };
/* a known combination's share of a first opening: 30% quicker and 10% surer, so an hour pays what it did */
let bare = false; /* the odds without the known combination's bonus */
Q.heistShare = n => { const K = D.HEIST_KNOWN, p1 = oddsOf(n); bare = true; let p0; try { p0 = oddsOf(n); } finally { bare = false; } return Math.min(1, (1 - K.speed) * p0 / p1); };
Q.thiefStep = n => { const job = jobOf(n);
  if (job === 'burgle') { const B = Q.burgleInfo(n.id), sh = B && Q.burgleShares(n)[B.step]; return sh ? { xp: sh.xp, coins: sh.coins, loot: sh.loot, pay: 0 } : null; }
  if (job === 'heist') { const L = Q.lockInfo(n.id); if (!L) return null;
    if (L.open) { const f = Q.heistShare(n); return { xp: f, coins: f, loot: 0, pay: f }; }
    const learn = learnN(n, L), last = L.known + learn >= L.T, each = (L.T - 1) / L.T;
    /* each tumbler pays (T-1)/T of a heist's XP, the opening a whole one: learning a lock pays the XP it always did */
    return { xp: each * learn + (last ? 1 : 0), coins: last ? 1 : 0, loot: 0, pay: last ? 1 : 0, learn }; }
  return null; };
/* tumblers learned by a good try: one, two from ten levels above the lock */
const learnN = (n, L) => Math.max(1, Math.min(L.T - L.known, Q.lvl('thieving') >= n.lvl + 10 ? 2 : 1));
Q.thiefDone = (n, ok) => { if (Q.forecasting) return; const job = jobOf(n), t = TS();
  if (job === 'burgle') { const b = t.burgle && t.burgle.id === n.id ? t.burgle : (resetBurgle(n.id), t.burgle), N = Q.burgleRooms(n.id).length;
    if (!ok) { resetBurgle(n.id); return; }
    b.done.push(b.room); b.room++; if (b.room >= N) resetBurgle(n.id); return; }
  if (job === 'heist' && ok) { const L = Q.lockInfo(n.id); if (L && (L.open || L.known + learnN(n, L) >= L.T)) Q.qev && Q.qev('heisthaul', n.id); if (!L || L.open) return; const k = Math.min(L.T, L.known + learnN(n, L));
    if (k >= L.T) { t.open[n.id] = true; delete t.locks[n.id]; } else t.locks[n.id] = k;
    if (!(Q.sim && Q.sim.on) && Q.emit) Q.emit('tumbler', n.id, k); } };

/* the approach's speed and success; a burglary's room by its work; a known lock is quicker and surer */
const dur0 = Q.durFor; Q.durFor = (kind, id) => { const d = dur0(kind, id); if (kind !== 'thieve') return d; const n = D.NODE['thieve:' + id], job = jobOf(n), w = Q.thiefWay(job);
  let m = 1 / (1 + (w.speed || 0));
  if (job === 'burgle') { const r = Q.burgleInfo(id).room; if (r) m *= r.tw; }
  if (job === 'heist') { const L = Q.lockInfo(id); if (L && L.open) m *= 1 - D.HEIST_KNOWN.speed; }
  return Math.round(d * m); };
const sc0 = Q.successChance; Q.successChance = (kind, n) => { const p = sc0(kind, n); if (kind !== 'thieve' || !n) return p; const job = jobOf(n), w = Q.thiefWay(job);
  const L = job === 'heist' ? Q.lockInfo(n.id) : null; return Math.max(.05, Math.min(.97, p + (w.odds || 0) + (L && L.open && !bare ? D.HEIST_KNOWN.odds : 0))); };

/* a heist will not start without its kit (or the crew's fee); a burglary starts at the door */
const start0 = Q.startAct; Q.startAct = (kind, id, o = {}) => { const n = kind === 'thieve' ? D.NODE['thieve:' + id] : null, fresh = n && !(Q.act && Q.act.kind === kind && Q.act.id === id);
  if (fresh) { const need = Q.heistNeed(n); if (need) { if (!o.quiet) Q.toast && Q.toast(need, true); o.onBlocked && o.onBlocked(need); return false; } }
  const was = fresh && n.job === 'burgle' ? JSON.stringify(TS().burgle || null) : null; if (was) resetBurgle(id);
  const ok = start0(kind, id, o); if (was && ok === false) { const t = TS(); t.burgle = JSON.parse(was) || undefined; if (!t.burgle) delete t.burgle; } return ok; };
const label0 = Q.actLabel; Q.actLabel = a => { a = a || Q.act; if (!a || a.kind !== 'thieve') return label0(a); const n = D.NODE['thieve:' + a.id]; if (!n) return label0(a);
  const job = jobOf(n), the = t => /^the /i.test(t) ? t.toLowerCase() : 'the ' + t.toLowerCase(); return job === 'burgle' ? `Burgling ${the(n.name)}` : job === 'heist' ? `Working ${the((D.HEIST_LOCK[n.id] || n).name)}` : label0(a); };

/* ---------- words ---------- */
Q.burgleLine = id => { const B = Q.burgleInfo(id); return B && B.room ? `Room ${B.step + 1} of ${B.n} · ${B.room.name}` : ''; };
Q.lockLine = id => { const L = Q.lockInfo(id); if (!L) return ''; return L.open ? `Combination known: ${Math.round(D.HEIST_KNOWN.speed * 100)}% quicker` : `Tumblers ${L.known} of ${L.T}`; };
const pips = id => { const L = Q.lockInfo(id); if (!L) return ''; return `<span class="lock-pips" role="img" aria-label="${esc(Q.lockLine(id))}">${Array.from({ length: L.T }, (_, i) => `<i class="${i < L.known ? 'on' : ''}"></i>`).join('')}</span>`; };
UI.lockPips = pips;

/* ---------- the page (browser only) ---------- */
if (!UI.V || typeof document === 'undefined') return;
const ico = (n) => Q.ico ? Q.ico(n) : '';
/* the selected target's approach buttons and (heists) the kit */
UI.thiefJobHtml = n => { if (!n) return ''; const job = jobOf(n), J = D.THIEF_JOB[job], ways = D.THIEF_WAYS[job], on = Q.thiefWay(job);
  const btns = ways.map(w => `<button type="button" class="btn sm ${w.id === on.id ? 'on' : ''}" data-do="thiefway" data-a="${job}" data-b="${w.id}" aria-pressed="${w.id === on.id}" data-tip="text:${esc(w.line)}">${esc(w.name)}</button>`).join('');
  let kit = '';
  if (job === 'heist' && n.kit) kit = on.crew ? `<p class="thief-kit">${UI.needTiles ? UI.needTiles({ coins: Q.crewCost(n) }) : ''}</p>` : `<p class="thief-kit">${UI.needTiles ? UI.needTiles(n.kit) : ''}</p>`;
  return `<div class="thief-job" data-job="${job}"><span class="thief-job-name">${esc(job === 'heist' ? 'Way in' : 'Approach')}</span><span class="btnrow thief-ways" role="group" aria-label="${esc(J.label)} approach">${btns}</span></div>${kit}`; };
UI.DO.thiefway = (job, id) => { if (Q.setThiefWay(job, id)) { Q.sfx && Q.sfx('tab'); UI.render && UI.render(false); } };
/* live words on the page: "Room 2 of 4 · Kitchen", "Tumblers 3 of 5" and the pips */
UI.B = UI.B || {};
UI.B.thiefroom = (e, id) => { const v = Q.burgleLine(id); if (e.textContent !== v) e.textContent = v; };
UI.B.thieflock = (e, id) => { const v = Q.lockLine(id); if (e.dataset.v !== v) { e.dataset.v = v; e.innerHTML = `${pips(id)}<span>${esc(v)}</span>`; } };

/* the three tabs (owner, 12 Dec 2026): each lists only its own targets; a tab opens at its job's level */
const TABS = ['pick', 'burgle', 'heist'];
UI.thiefPick = UI.thiefPick || {};
const tabOpen = job => Q.lvl('thieving') >= D.THIEF_JOB[job].lvl;
const firstOf = job => { const L = (D.NODES.thieve || []).filter(n => jobOf(n) === job), open = L.filter(n => Q.lvl('thieving') >= n.lvl && Q.townUnlocked(n.town)); return (open[open.length - 1] || L[0] || {}).id; };
const tabNow = () => { const sel = D.NODE['thieve:' + (UI.taskChoice || {}).thieving];
  /* a route or a card picked from elsewhere decides the tab; otherwise the one last chosen */
  if (sel && jobOf(sel) !== UI.thiefTab && UI.thiefPick[UI.thiefTab] !== sel.id) UI.thiefTab = jobOf(sel);
  if (!UI.thiefTab) { const a = Q.act && Q.act.kind === 'thieve' && D.NODE['thieve:' + Q.act.id]; UI.thiefTab = a ? jobOf(a) : 'pick'; }
  if (!tabOpen(UI.thiefTab) && !(sel && jobOf(sel) === UI.thiefTab)) UI.thiefTab = 'pick';
  return UI.thiefTab; };
UI.thiefTabNow = tabNow;
const tabsHtml = cur => `<nav class="btnrow thief-tabs" role="tablist" aria-label="Thieving">${TABS.map(job => { const J = D.THIEF_JOB[job], open = tabOpen(job);
  return `<button class="btn ${job === cur ? 'on' : ''}" role="tab" aria-selected="${job === cur}" data-do="thieftab" data-a="${job}" ${open ? '' : `disabled data-tip="text:${esc(J.tab)} opens at Thieving ${J.lvl}"`}>${ico({ pick: 'pickpocket', burgle: 'burglary', heist: 'heist' }[job])}${esc(J.tab)}${open ? "" : ` <span class="tab-lock">${ico('lock')}Lv ${J.lvl}</span>`}</button>`; }).join('')}</nav>`;
UI.DO.thieftab = job => { if (!D.THIEF_JOB[job] || !tabOpen(job)) return; UI.thiefPick[UI.thiefTab] = (UI.taskChoice || {}).thieving; UI.thiefTab = job;
  UI.taskChoice.thieving = UI.thiefPick[job] || firstOf(job); UI.thiefPick[job] = UI.taskChoice.thieving; Q.sfx && Q.sfx('tab'); UI.render(true); tabGuide(job); };

/* the cards and the picked target, per tab */
const metrics = (n, extra) => `<p class="activity-metrics">${extra}</p>`;
const infoFor = (c, n) => { const job = jobOf(n), sec = (Q.durFor('thieve', n.id) / 1000).toFixed(1), p = Math.round(Q.successChance('thieve', n) * 100), xp = n.xp * Q.xpMult('thieving');
  const flo = UI.floLine ? UI.floLine('thieving') : '', goal = UI.goalLine ? UI.goalLine('thieving') : '';
  if (job === 'burgle') { const B = Q.burgleInfo(n.id);
    return `${UI.thiefJobHtml(n)}<p class="thief-progress" data-b="thiefroom:${n.id}">${esc(Q.burgleLine(n.id))}</p>${metrics(n, `${Math.round(xp)} XP a room · ${sec}s · ${p}% success${flo}`)}${metrics(n, `${n.cmin}–${n.cmax} coins a room · ${n.dmg} damage if caught`)}${goal}`; }
  if (job === 'heist') { const L = Q.lockInfo(n.id), K = D.HEIST_KNOWN, mat = D.QUEST_TOWN_MAT && D.QUEST_TOWN_MAT[n.town];
    const f = L.open ? Q.heistShare(n) : 1, pay = `${Math.round(n.cmin * f)}–${Math.round(n.cmax * f)} coins`;
    return `${UI.thiefJobHtml(n)}<p class="thief-progress thief-lock" data-b="thieflock:${n.id}">${pips(n.id)}<span>${esc(Q.lockLine(n.id))}</span></p>${metrics(n, `${sec}s a try · ${p}% success · ${n.dmg} damage if caught${flo}`)}${metrics(n, `Opens for ${pay}${mat && D.ITEMS[mat[0]] ? ` and ${esc(nm(mat[0]).toLowerCase())}` : ''}`)}${goal}`; }
  return c.info; };
const panel0 = UI.taskPanel; UI.taskPanel = (key, title, kind, choices, verb) => {
  if (key !== 'thieving' || kind !== 'thieve') return panel0(key, title, kind, choices, verb);
  const cur = tabNow(); choices = choices.filter(c => jobOf(D.NODE['thieve:' + c.id]) === cur).map(c => { const n = D.NODE['thieve:' + c.id], job = jobOf(n); if (job === 'pick') return c;
    const cap = job === 'burgle' ? `Lv ${n.lvl} · ${D.BURGLE_PLAN[n.id].rooms.length} rooms` : `Lv ${n.lvl} ${pips(n.id)}`;
    return Object.assign({}, c, { caption: cap, info: c.locked ? c.info : infoFor(c, n), verb: D.THIEF_JOB[job].verb }); });
  const sel = choices.find(c => c.id === UI.taskChoice.thieving); if (!sel) UI.taskChoice.thieving = (choices.find(c => !c.locked) || choices[0] || {}).id;
  UI.thiefPick[cur] = UI.taskChoice.thieving;
  let out = panel0(key, title, kind, choices, verb);
  /* the lock's pips on its card's tooltip too */
  if (cur === 'heist') for (const c of choices) if (!c.locked) out = out.replace(`data-task-id="${c.id}" class="`, `data-task-id="${c.id}" data-tip="text:${esc(Q.lockLine(c.id))}" class="`);
  return tabsHtml(cur) + out; };
/* the pickpocketing page keeps what Thieving does for you elsewhere; the other tabs say only what is theirs */

/* ---------- a tab opening: the new-feature moment, then its first-visit guide ---------- */
const GATES = [['burgle', 'burglary', 'Burglary', 'tollhouse', 'Whole buildings, room by room.'], ['heist', 'heists', 'Heists', 'strongbox', 'One lock at a time. Its combination is yours to keep.']];
if (Q.notify) { const n0 = Q.notify; Q.notify = o => { n0(o); if (!o || o.kind !== 'level' || o.skill !== 'thieving' || !(o.to > o.from)) return;
  for (const [job, id, title, art, line] of GATES) { const L = D.THIEF_JOB[job].lvl; if (o.from < L && o.to >= L)
    n0({ kind: 'unlock', key: 'feature:' + id, skill: 'thieving', page: 'thieving', icon: 'thieving', col: (D.SK.thieving || {}).col, art: { kind: 'thieve', id: art }, title: `${title} unlocked`, text: line, sound: 'unlock', ttl: 12000,
      action: { label: `Open ${title}`, fn: () => { UI.thiefTab = job; UI.taskChoice.thieving = firstOf(job); UI.thiefPick[job] = UI.taskChoice.thieving; Q.go('thieving'); } } }); } }; }
/* the guides: the same words in the first-visit guide and in Help */
const LESSONS = {
  burglary: { title: 'Burglary', text: 'Pick a building and you work it room by room, taking what each room holds. Caught in a room, you keep what the rooms before it gave and start again at the door.', towards: 'Bigger buildings pay more. The way in trades speed for safety, and it is used while you are away.', goal: 'Start with the tollkeeper’s cottage and watch each room empty.', art: ['thieve', 'tollhouse'],
    steps: [[['thieve', 'tollhouse'], 'Pick a building. Each room is one go.'], [['icon', 'coin'], 'Every room pays. Caught, you start again at the door.'], [['icon', 'quest'], 'Try this: the tollkeeper’s cottage.']] },
  heists: { title: 'Heists', text: 'Each heist is one lock. Every try works at the next tumbler, and what it found is learned after the roll and kept for good. When every tumbler is known the lock opens and pays.', towards: 'An opened lock stays known: later runs are quicker and surer. The kit is spent only when it opens.', goal: 'Bring the kit and start on the miller’s strongbox.', art: ['thieve', 'strongbox'],
    steps: [[['thieve', 'strongbox'], 'One lock, a few tumblers. Each try works at the next one.'], [['icon', 'lock'], 'A learned tumbler is never lost, even when you are caught.'], [['icon', 'quest'], 'Try this: the miller’s strongbox, with its kit.']] },
};
const lessonOf = job => job === 'burgle' ? 'burglary' : job === 'heist' ? 'heists' : null;
if (Q.skillLessons) Object.assign(Q.skillLessons, LESSONS);
const guideHtml = L => L.steps && Q.lessonSteps ? `<div class="first-visit fv-visual">${Q.lessonSteps(L)}</div>` : `<div class="first-visit"><p>${esc(L.text)}</p><p>${esc(L.towards)}</p><p><b>Try this:</b> ${esc(L.goal)}</p></div>`;
const tabGuide = job => { const id = lessonOf(job), L = id && LESSONS[id]; if (!L || !Q.initGuides) return; Q.initGuides(); const T = S().tut;
  if (T.done['lesson:' + id] || (T.hidden && !S().seen['tutorial:' + id])) return;
  if (!(Q.unlockRevealsOn && Q.unlockRevealsOn() && Q.allowAutomaticReveal && Q.allowAutomaticReveal())) return;
  Q.acknowledgeLesson(id); setTimeout(() => { if (document.querySelector('.modal')) return; Q.modal({ title: L.title, wide: true, body: guideHtml(L), actions: [{ label: 'Got it', primary: true }] }); }, 250); };
/* the first visit to the Thieving page on an opened tab shows that tab's guide once its own is done */
if (Q.lessonForPage) { const lf0 = Q.lessonForPage; Q.lessonForPage = page => { const L = lf0(page); if (L || page !== 'thieving') return L;
  const id = lessonOf(UI.thiefTab), T = S().tut; if (!id || !tabOpen(UI.thiefTab) || T.done['lesson:' + id] || (T.hidden && !S().seen['tutorial:' + id])) return null; return Object.assign({ id }, LESSONS[id]); }; }
if (UI.DO.pagehelp) { const h0 = UI.DO.pagehelp; UI.DO.pagehelp = (...a) => { const id = UI.view === 'thieving' && lessonOf(tabNow()), L = id && LESSONS[id]; if (!L) return h0(...a);
  Q.modal({ title: `${L.title} help`, body: `<div class="help-read"><p>${esc(L.text)}</p><p>${esc(L.towards)}</p><p><b>Try this:</b> ${esc(L.goal)}</p></div>`, actions: [{ label: 'Got it', primary: true }] }); }; }
})();
