/* The gathering skills' own places and plans (programme step 10b, 25 Dec 2026; js/grove.js, js/mine.js, js/fish_pots.js,
   js/thief_round.js, js/herd.js, js/farm_young.js, js/depth_gather.js). The whole shipped game, no browser, test heroes with
   granted levels and goods.
   1 the grove: places open at 50, 65 and 80; every log grows them by the tree's own time; fell, coppice and stand do what
     their cards say; the old tree is hours of work, a haul, one heirloom, and counts for the Woodcutting guild
   2 the mine: any rock digs it; a floor opens with a haul and does the one thing it's set to; a change is paid for once and
     refused when short; the bottom needs its level and gives the lamp once
   3 the pots: three, one fish a minute up to what the water holds, the three best fish, half the XP; a pot spent once and
     given back; nothing in deep water before 85
   4 thieving: one meter a mark that wears off in under a minute; the round moves on when a mark gets wary, and nobody on it
     pays less than four fifths of the richest; nobody gets warier while you're away
   5 the herd: three furthest towns, moves on after its catches and never by the clock, goes where the lures send it, doubles
     that town's traps and nobody else's, and takes you with it only when asked
   6 two young: the mother's trait stays unless you swap, and you can swap back
   7 bait is a fish's own; a forecast moves none of it; an older save's chips become the new places */
const assert = require('node:assert/strict'), { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()), Q = ctx.DQ, D = Q.data, HOUR = 3600000; assert.deepEqual(loadErrors, []);
Q.save = () => true; if (Q.ui) Q.ui.render = () => {};
const copy = x => JSON.parse(JSON.stringify(x)), same = (a, b, m) => assert.deepEqual(copy(a), copy(b), m);   /* the game's arrays come from its own page */
const at = L => { let x = 0; while (D.lvlOf(x) < L) x = x * 1.003 + 20; return x; };
const hero = (lv = {}, used = {}) => { Q.stopAct && Q.act && Q.stopAct(true); Q.S = Q.newState(); const s = Q.S; s.settings.notify = false; for (const t of D.TOWNS) s.towns[t.id] = { visited: true, boss: true };
  for (const [k, L] of Object.entries(lv)) { s.unlocked[k] = true; s.xp[k] = at(L); } s.coins = 1e6; s.gameTime = 1e8; Q.fxDirty(); s.hp = Q.maxHp(); for (const [sk, ids] of Object.entries(used)) for (const id of ids) Q.depthUse(sk, id); return s; };
const rolls = (p, fn) => { const c = Q.chance; Q.chance = p; try { return fn(); } finally { Q.chance = c; } }, never = fn => rolls(() => false, fn);
let n = 0; const check = (name, fn) => { fn(); n++; console.log('  ok ' + name); };

/* ---------- 1 the grove ---------- */
const wood = { woodcutting: ['grove'] };
check('the grove opens its places at 50, 65 and 80, each set to felling the best tree', () => {
  hero({ woodcutting: 49 }); assert.equal(Q.grove(), null);
  for (const [L, k] of [[50, 3], [65, 5], [80, 6]]) { hero({ woodcutting: L }, wood); const z = Q.grove(); assert.equal(z.t.filter(Boolean).length, k, `${k} places at ${L}`); assert.ok(z.t.filter(Boolean).every(p => p.p === 'fell' && p.k === Q.standing.best('wood').id)); } });
check('a log grows every place by the tree’s own time, whatever the axe', () => {
  hero({ woodcutting: 50 }, wood); const z = Q.grove(); z.t[1].g = z.t[2].g = z.t[3].g = 0; never(() => { Q.startAct('wood', 'oak', { quiet: true }); Q.depthBegin(Q.act); Q.grant('log_oak', 1); Q.depthCycle(Q.act, 1); Q.stopAct(true); });
  same(Q.grove().t.filter(Boolean).map(p => p.g), [1, 1.5, 1.5].map(k => k * D.NODE['wood:oak'].t), 'half as fast again either side of the old oak, which stands until you start on it'); });
check('felling gives 40 logs, coppicing 8 poles and 10 logs three times as often, and what you chose goes in next', () => {
  hero({ woodcutting: 50 }, wood); let z = Q.grove(); const b = Q.standing.best('wood'), need = Q.groveNeed(z.t[1]); z.t[2] = z.t[3] = null; z.t[1].g = need - 1; Q.groveNext(1, 'oak'); z = Q.grove(); z.t[2] = z.t[3] = null;
  let logs = Q.have(b.item); never(() => Q.groveGrow(2)); assert.equal(Q.have(b.item) - logs, 40); assert.equal(Q.grove().t[1].k, 'oak', 'the tree you chose'); assert.equal(Q.grove().t[1].g, 0);
  assert.ok(Q.grovePlan(1, 'coppice')); assert.equal(Q.groveNeed(Q.grove().t[1]), D.GROVE.per * D.NODE['wood:oak'].t / 3); z = Q.grove(); z.t[2] = z.t[3] = null; z.t[1].g = 0; logs = Q.have('log_oak'); const poles = Q.have('coppice_pole');
  never(() => Q.groveGrow(D.GROVE.per * D.NODE['wood:oak'].t)); same([Q.have('log_oak') - logs, Q.have('coppice_pole') - poles], [30, 24]); });
check('a grown standing tree speeds up its neighbours, and a full one gives nests', () => {
  hero({ woodcutting: 80 }, wood); let z = Q.grove(); z.old.p = 'fell'; assert.equal(Q.groveRate(1), 1); Q.grovePlan(0, 'stand'); z = Q.grove(); z.t[0].g = 0; assert.equal(Q.groveRate(1), 1, 'not until it’s grown'); z.t[0].g = 1e12; assert.equal(Q.groveRate(1), 1.5);
  Q.grovePlan(2, 'stand'); Q.grove().t[2].g = 1e12; assert.equal(Q.groveRate(1), 2, 'both sides'); assert.equal(Q.groveRate(4), 1);
  const f = Q.have('feather'); rolls(p => p < .4, () => Q.groveGrow(1000)); assert.ok(Q.have('feather') > f, 'a nest'); });
check('the old tree: from 80, a haul, one heirloom, a bigger one, and the guild counts it', () => {
  hero({ woodcutting: 79 }, wood); assert.equal(Q.grovePlan('old', 'fell'), false); hero({ woodcutting: 80 }, wood); assert.equal(Q.grove().old.p, 'stand', 'left alone it stands'); assert.equal(Q.grovePlan('old', 'coppice'), false); assert.ok(Q.grovePlan('old', 'fell'));
  const ev = []; const q0 = Q.qev; Q.qev = (...a) => ev.push(a); try { const need = Q.groveOldNeed(), h = Q.groveOldHaul(), b = Q.have(h.item); const z = Q.grove(); z.t = []; for (let i = 0; i < 6; i++) z.t[i] = null; Q.grove().old.g = need - 1; Q.grove().t.forEach(p => { if (p) p.g = 0; });
    never(() => Q.groveGrow(1)); assert.equal(Q.have(h.item) - b, h.n); assert.ok(h.n >= 60, 'a haul: ' + h.n); assert.equal(Q.have('heir_ring_slab'), 1); assert.ok(Q.groveOldNeed() > need, 'a bigger one'); assert.ok(ev.some(e => e[0] === 'longdone' && e[1] === 'woodcutting'));
    Q.grove().old.g = Q.groveOldNeed(); never(() => Q.groveGrow(1)); assert.equal(Q.have('heir_ring_slab'), 1, 'one heirloom'); } finally { Q.qev = q0; }
  assert.ok(D.GROVE.old * (1 + 3 * D.GROVE.more) < 4 * HOUR, 'never more than four hours of base work'); });

/* ---------- 2 the mine ---------- */
const pit = { mining: ['mine'] };
check('any rock digs the mine; a floor is a haul and a cart track', () => {
  hero({ mining: 50 }, pit); const nx = Q.mineNext(); same([nx.floor, nx.need, nx.lvl], [0, HOUR, 50]); const h = Q.mineHaul(), b = Q.have(h.item); Q.mine().g = nx.need - 1; Q.mineDig('copper', 1);
  assert.equal(Q.mine().f.length, 1); assert.equal(Q.mine().f[0].use, 'cart'); assert.equal(Q.have(h.item) - b, h.n); const c = Q.have('ore_copper'); for (let i = 0; i < 60; i++) Q.mineDig('copper', 1); assert.equal(Q.have('ore_copper') - c, 1, 'one more ore in sixty, of the rock you’re at'); });
check('a side tunnel brings the ore you choose, lamps bring gems, and each is paid for once', () => {
  hero({ mining: 60 }, pit); Q.mine().f = [{ use: 'cart', ore: '', c: 0 }, { use: 'cart', ore: '', c: 0 }]; assert.equal(Q.mineSet(0, 'side'), false, 'refused when short'); assert.equal(Q.mine().f[0].use, 'cart'); for (const [id, k] of Object.entries(D.MINE.cost[0])) Q.give(id, k * 2);
  assert.ok(Q.mineSet(0, 'side')); assert.ok(Q.mineSet(1, 'lamp')); assert.ok(Object.keys(D.MINE.cost[0]).every(id => Q.have(id) === 0), 'spent exactly'); assert.ok(Q.mineOre(0, 'coal') || Q.mineOre(0, 'iron')); const ore = Q.mineFloorOre(0), it = D.NODE['mine:' + ore].item, b = Q.have(it);
  Q.mineDig('copper', D.MINE.every * D.NODE['mine:' + ore].t); assert.equal(Q.have(it) - b, 1, 'the tunnel’s ore'); const gems = () => D.GEM_WEIGHTS.reduce((a, [g]) => a + Q.have(g), 0), g0 = gems(); Q.mineDig('copper', D.MINE.gem); assert.equal(gems() - g0, 1, 'a gem under the lamps'); });
check('the lower floors wait for their level; the bottom has the lamp once and then the seam', () => {
  hero({ mining: 64 }, pit); Q.mine().f = [0, 1, 2].map(() => ({ use: 'cart', ore: '', c: 0 })); Q.mineDig('copper', 9 * HOUR); assert.equal(Q.mine().f.length, 3); assert.equal(Q.mine().g, 0, 'too hard until 65');
  hero({ mining: 80 }, pit); Q.mine().f = Array.from({ length: 7 }, () => ({ use: 'cart', ore: '', c: 0 })); Q.mine().g = 0; Q.mineDig('copper', Q.mineNext().need); assert.equal(Q.mine().f.length, 8); assert.equal(Q.have('heir_deep_lamp'), 1); assert.equal(Q.mineNext().floor, null);
  Q.mineDig('copper', Q.mineNext().need); assert.equal(Q.mine().seam, 1); assert.equal(Q.have('heir_deep_lamp'), 1); assert.equal(Q.mine().f.length, 8); });

/* ---------- 3 the pots ---------- */
const net = { fishing: ['bait', 'pots'] };
check('pots fill a fish a minute with the best three you can catch, half the XP, and stay put', () => {
  hero({ fishing: 60 }, net); assert.equal(Q.potSet(0, 'shallow'), false, 'no pot to set'); Q.give('fish_pot', 3); assert.ok(Q.potSet(0, 'shallow')); assert.ok(Q.potSet(1, 'weed')); assert.equal(Q.potSet(2, 'deep'), false, 'deep water at 85'); assert.equal(Q.have('fish_pot'), 1);
  Q.S.gameTime += 59999; assert.equal(Q.potsReady(), 0); Q.S.gameTime += 1; assert.equal(Q.potsReady(), 2); Q.S.gameTime += 119 * 60000; same(Q.pots().slice(0, 2).map(Q.potReady), [120, 120]); Q.S.gameTime += 48 * HOUR; same(Q.pots().slice(0, 2).map(Q.potReady), [120, 240], 'full');
  const F = Q.potFish('weed'); assert.equal(F.length, 3); assert.ok(F.every(f => f.lvl <= 60)); const x = Q.S.xp.fishing, had = F.map(f => Q.have(f.item)); const ev = [], q0 = Q.qev; Q.qev = (...a) => ev.push(a); let got; try { got = Q.potCollect(); } finally { Q.qev = q0; }
  same(F.map((f, i) => Q.have(f.item) - had[i]), [80, 80, 80]); assert.equal(Object.values(got).reduce((a, b) => a + b, 0), 360); assert.equal(ev.filter(e => e[0] === 'potfish').reduce((a, e) => a + e[2], 0), 360, 'the guild counts them');
  const want = ['shallow', 'weed'].reduce((t, w) => t + Q.potFish(w).reduce((a, f) => a + f.xp * .5 * (w === 'weed' ? 80 : 40), 0), 0), gained = Q.S.xp.fishing - x; assert.ok(gained >= want * .99 && gained <= want * 2, `half XP: ${gained} for ${want}`); assert.equal(Q.potsReady(), 0); assert.equal(Q.potCollect(), false, 'nothing in them'); });
check('taking a pot out empties it and gives it back', () => { hero({ fishing: 40 }, net); Q.give('fish_pot', 1); Q.potSet(0, 'shallow'); Q.S.gameTime += 30 * 60000; const f = Q.potFish('shallow').reduce((a, x) => a + Q.have(x.item), 0); assert.ok(Q.potSet(0, '')); assert.equal(Q.have('fish_pot'), 1); assert.equal(Q.potFish('shallow').reduce((a, x) => a + Q.have(x.item), 0) - f, 30); assert.equal(Q.pots()[0], null); });

/* ---------- 4 thieving ---------- */
const lift = (made, watched = true) => { const u = Q.unattended; Q.unattended = () => !watched; try { never(() => { Q.depthBegin(Q.act); Q.depthCycle(Q.act, made); }); } finally { Q.unattended = u; } };
check('one meter a mark: a lift adds one, being caught two, and it wears off in under a minute', () => {
  hero({ thieving: 30 }, { thieving: ['alertness'] }); const nd = D.NODE['thieve:merchant'], p0 = Q.successChance('thieve', nd); Q.startAct('thieve', 'merchant', { quiet: true }); lift(1); lift(0); assert.equal(Q.wary('merchant'), 3); assert.equal(Q.depthAlert('merchant'), 3); assert.equal(Q.wary('farmer'), 0, 'nobody else');
  assert.ok(Math.abs(p0 - Q.successChance('thieve', nd) - .045) < 1e-9); Q.S.gameTime += 10000; assert.equal(Q.wary('merchant'), 1); for (let i = 0; i < 9; i++) lift(0); assert.equal(Q.wary('merchant'), 10, 'ten at most'); Q.S.gameTime += 50000; assert.equal(Q.wary('merchant'), 0); lift(0, false); assert.equal(Q.wary('merchant'), 0, 'nobody gets warier while you’re away'); });
check('the round holds three, four and five, and works two or more', () => {
  const T = { thieving: ['alertness', 'round'] }; hero({ thieving: 39 }, T); assert.equal(Q.roundMax(), 0); for (const [L, k] of [[40, 3], [60, 4], [80, 5]]) { hero({ thieving: L }, T); assert.equal(Q.roundMax(), k); }
  hero({ thieving: 40 }, T); assert.equal(Q.roundAdd('steward'), false, 'not one you can’t lift from'); for (const id of ['merchant', 'dwarf']) assert.ok(Q.roundAdd(id)); assert.equal(Q.roundAdd('dwarf'), false, 'once each'); assert.ok(Q.roundAdd('villager')); assert.equal(Q.roundAdd('farmer'), false, 'full');
  const m = id => (D.NODE['thieve:' + id].cmin + D.NODE['thieve:' + id].cmax) / 2; assert.equal(Q.roundPay('dwarf'), 1); assert.ok(Math.abs(Q.roundPay('villager') * m('villager') - .8 * m('dwarf')) < 1e-6, 'four fifths of the richest'); assert.equal(Q.roundPay('farmer'), 1);
  Q.startAct('thieve', 'dwarf', { quiet: true }); for (let i = 0; i < 3; i++) lift(0); assert.ok(!Q.act.moveTo); lift(0); assert.ok(['merchant', 'villager'].includes(Q.act.moveTo), 'moves on when wary'); delete Q.act.moveTo;
  Q.S.thief.goes = 0; for (let i = 0; i < 11; i++) lift(1, false); assert.ok(!Q.act.moveTo); lift(1, false); assert.ok(Q.act.moveTo, 'after a dozen while you’re away'); assert.ok(Q.roundDrop('merchant')); same(copy(Q.thiefRound()), ['dwarf', 'villager']); });
check('the move really happens, and time away keeps the round going', () => { hero({ thieving: 45, hitpoints: 60 }, { thieving: ['alertness', 'round'] }); Q.give('bread', 5000); for (const id of ['merchant', 'dwarf', 'dockhand']) Q.roundAdd(id); Q.startAct('thieve', 'dwarf', { quiet: true }); const seen = new Set(); for (let i = 0; i < 20; i++) { Q.S.hp = Q.maxHp(); Q.simulate(30000); if (Q.act) seen.add(Q.act.id); } same([...seen].sort(), ['dockhand', 'dwarf', 'merchant']); });

/* ---------- 5 the herd ---------- */
const traps = { hunting: ['herd'] }, haul = (a, made = 1) => never(() => { Q.depthBegin(a); Q.depthCycle(a, made); });
check('the herd keeps to the three furthest towns you can trap in', () => {
  hero({ hunting: 49 }); assert.equal(Q.herd(), null); hero({ hunting: 50 }, traps); const towns = D.TOWNS.map(t => t.id); assert.ok(Q.herd()); const w = Q.herdWays(); same([Q.S.herd.at, w.sweet, w.strong].sort(), towns.filter(t => Q.lureLvl(t) <= 50).slice(-3).sort());
  hero({ hunting: 99 }, traps); Q.herd(); const v = Q.herdWays(); same([Q.S.herd.at, v.sweet, v.strong].sort(), towns.slice(-3).sort());
  hero({ hunting: 60 }, traps); for (const t of D.TOWNS.slice(2)) delete Q.S.towns[t.id]; assert.ok(['willowbrook', 'mossbarrow'].includes(Q.herd().at) || Q.townUnlocked(Q.herd().at)); const u = Q.herdWays(); assert.ok(Q.townUnlocked(u.sweet) && Q.townUnlocked(u.strong), 'never a town you haven’t reached'); });
check('it doubles that town’s traps and nobody else’s', () => { hero({ hunting: 99 }, traps); Q.herd().at = 'hollow'; assert.equal(Q.yieldTimes('hunting', 'field:hollow'), 2); assert.equal(Q.yieldTimes('hunting', 'field:skyreach'), 1); assert.equal(Q.yieldTimes('mining', 'mine:copper'), 1); });
check('it moves on after its catches, where the lures send it, never by the clock', () => {
  hero({ hunting: 99 }, traps); Q.herd().at = 'hollow'; Q.S.gameTime += 500 * HOUR; assert.equal(Q.herd().at, 'hollow'); const w = Q.herdWays(); assert.notEqual(w.sweet, w.strong); assert.equal(Q.herdNext(), w.sweet, 'left alone it takes the first'); const a = { kind: 'hunt', id: D.HUNT_GROUND[0], lastHunt: { lure: 'salt_lick' } };
  for (let i = 0; i < 59; i++) haul(a); assert.equal(Q.herd().at, 'hollow'); assert.equal(Q.herdNext(), w.strong); haul(a, 0); assert.equal(Q.herd().at, 'hollow', 'only a catch counts'); haul(a); assert.equal(Q.herd().at, w.strong); assert.equal(Q.herd().n, 0); });
check('your traps go with it only when you asked', () => {
  hero({ hunting: 99 }, traps); for (const f of D.FIELD_TRAPS) Q.give(f.id, 500); Q.herd().at = 'hollow'; const to = Q.herdNext(); Q.startAct('train', 'lure:hollow', { quiet: true }); Q.herd().n = 59.75; haul(Q.act); assert.equal(Q.herd().at, to); assert.ok(!Q.act.moveTo, 'you stay'); Q.stopAct(true);
  Q.herd().at = 'hollow'; assert.ok(Q.herdFollow()); assert.ok(Q.herdFollowed()); Q.herd().n = 59.75; haul(Q.act); assert.equal(Q.act.moveTo, 'lure:' + to); delete Q.act.moveTo; Q.startAct('train', 'lure:skyreach', { quiet: true }); assert.equal(Q.herd().follow, false, 'picking a town yourself stays there'); Q.stopAct(true); });

/* ---------- 6 two young ---------- */
check('two young: the mother’s trait stays, the other can be kept instead, and back again', () => {
  hero({ farming: 70 }, { farming: ['soil', 'cross', 'lines'] }); const s = Q.S; s.farm.animals.length = 0; s.farm.animals.push({ id: 'cow', t: 0, stored: 0, happy: 0, name: 'Buttercup', dpTrait: 'hardy', dpGen: 1 }); Q.youngBorn(s.farm.animals[0], 0); const a = () => Q.S.farm.animals[0]; assert.equal(a().dpTrait, 'hardy'); const [m, o] = a().dpYoung; assert.equal(m, 'hardy'); assert.notEqual(o, 'hardy');
  const never2 = Object.keys(D.LINE.traits).find(t => t !== m && t !== o); if (never2) assert.equal(Q.keepYoung(0, never2), false); assert.equal(Q.keepYoung(0, m), false, 'already kept'); assert.ok(Q.keepYoung(0, o)); assert.equal(a().dpTrait, o); assert.ok(Q.keepYoung(0, m)); assert.equal(a().dpTrait, m);
  const V = Q.pixelArt.VIEWS.side; for (const id of D.LINE.animals || ['hen', 'cow', 'pig', 'sheep']) for (const t of Object.keys(D.LINE.traits)) if (V[`${id}~${t}`]) assert.equal(Q.coatId({ id, dpTrait: t }), `${id}~${t}`); assert.equal(Q.coatId({ id: 'cow' }), 'cow'); });

/* ---------- 7 bait, forecasts and older saves ---------- */
check('each fish has its own bait', () => { hero({ fishing: 40 }, { fishing: ['bait'] }); const z = Q.depthGather(), [b1, b2] = D.FISH_BAITS; Q.give(b1, 5); Q.give(b2, 5); z.baitBy.shrimp = b1; z.baitBy.trout = b2; assert.equal(Q.depthBaitNow('shrimp'), b1); assert.equal(Q.depthBaitNow('trout'), b2); assert.equal(Q.depthBaitNow('sardine'), null);
  z.baitBy.sardine = 'try'; const fav = Q.fishBait('sardine'); z.baitKnown.sardine = { [b1]: 0 }; const next = Q.depthBaitNow('sardine'); assert.notEqual(next, b1, 'tries one it hasn’t'); z.baitKnown.sardine = { [fav]: 1 }; Q.take(fav, Q.have(fav)); assert.equal(Q.depthBaitNow('sardine'), null, 'never a different one once its favourite is known'); });
check('a forecast grows, digs, fills and moves nothing', () => { hero({ woodcutting: 99, mining: 99, hunting: 99, fishing: 99, thieving: 99 }, { ...wood, ...pit, ...net, ...traps }); Q.grove(); Q.mine(); Q.herd(); const keep = () => JSON.stringify([Q.S.grove, Q.S.mine, Q.S.herd, Q.S.depth.pots]), a = keep(); Q.forecasting = true; try { Q.groveGrow(9e9); Q.mineDig('copper', 9e9); haul({ kind: 'hunt', id: D.HUNT_GROUND[0], lastHunt: { lure: 'salt_lick' } }); assert.equal(Q.grovePlan(1, 'stand'), false); } finally { Q.forecasting = false; } assert.equal(keep(), a); });
check('an older save keeps its progress in the new places, and nonsense is dropped', () => {
  const s = hero({ woodcutting: 90, mining: 90, fishing: 50, thieving: 60, hunting: 60 }); const st = copy(s); st.depth = Object.assign({}, st.depth, { long: { woodcutting: { prog: 500, need: 1000, n: 2, size: 3 }, mining: { prog: 0, need: 1000, n: 2, size: 3 } }, pots: [{ spot: 'shrimp', at: 5 }, { spot: 'sardine', at: 6 }], alert: { villager: 4 }, noto: { saltmere: 3 }, bait: 'cut_bait' });
  Q.S = Q.validateSave(copy(st)); let z = Q.S; assert.equal(z.grove.old.n, 2); assert.equal(z.grove.old.p, 'fell'); assert.ok(Math.abs(z.grove.old.g / D.GROVE.old - .5) < .01, 'half cut stays half cut'); assert.ok(z.mine.f.length >= 3 && z.mine.lamp, 'two shafts are floors already dug'); same(copy(z.depth.pots), [{ w: 'shallow', at: 5 }, { w: 'shallow', at: 6 }, null]); assert.ok(!('alert' in z.depth) && !('noto' in z.depth)); assert.ok(!(z.depth.long || {}).mining && !(z.depth.long || {}).woodcutting);
  const again = Q.validateSave(copy(z)); same(copy(again.grove), copy(z.grove), 'the same the second time'); same(copy(again.mine), copy(z.mine));
  Object.assign(st, { grove: { t: [{ k: 'nope', p: 'x' }, { k: 'oak', p: 'x', g: -4 }], old: 7 }, mine: { f: [{ use: 'x', ore: 'zz', c: 99 }, 3], g: 'a' }, herd: { at: 'atlantis' }, thief: { wary: 3, round: ['villager', 'villager', 'harboursafe', 'zz'] } }); delete st.depth.long; z = Q.validateSave(copy(st)); assert.equal(z.grove.t[0], null); same(copy(z.grove.t[1]), { k: 'oak', p: 'fell', next: '', g: 0 }); same(copy(z.mine.f), [{ use: 'cart', ore: '', c: 1 }]); assert.ok(!z.herd); same(copy(z.thief.round), ['villager']); });
console.log(`PASS gathering places: ${n} checks; the grove, the mine, the pots, wary marks and the round, the herd, two young, bait per fish, forecasts and older saves`);
