/* What a town is known for (owner, 24 Dec 2026; js/town_spec.js): once a town is restored it can be a market, craft or
   festival town, for nothing, and changed again a day later. It works wherever the hero is, each improvement makes it 1%
   stronger, and standing in an improved town no longer earns XP by itself. Node only. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, copy = o => JSON.parse(JSON.stringify(o)), DAY = 86400000, near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} is not ${b}`);
const late = copy(heroes(Q).find(h => h.name === 'late, books and joinery').save); late.worldKept = { stalls: {}, festivals: {}, fort: {} }; late.townImp = {}; late.damaged = {}; late.townSpec = {};
const open = s => { Q.S = copy(s); for (const f of Q.saveChecks) f(Q.S); Q.act = null; Q.save = () => true; return Q.S; };
const on = d => { const t = new Date(2026, 11, 20 + d, 12).getTime(); assert.equal(new Date(t).getDay(), d); Q.specNow = t; return t; }; /* 20 December 2026 is a Sunday */
let S = open(late); on(1);
const base = Q.extraXp('mining');

/* only a restored town, one of the three, and not twice in a day */
{ const t = copy(late), site = Object.entries(D.PROJECTS).find(([, p]) => p.town === 'mossbarrow' && !p.relic)[0]; delete t.projects[site]; open(t); assert.match(Q.townSpecWhy('mossbarrow', 'market'), /Restore every building/); assert.equal(Q.townSpecSet('mossbarrow', 'market'), false); S = open(late); }
assert.equal(Q.townSpecSet('saltmere', 'circus'), false); assert.ok(Q.townSpecSet('saltmere', 'market')); assert.equal(Q.townSpec('saltmere'), 'market'); assert.equal(Q.townSpecSet('saltmere', 'craft'), false); assert.match(Q.townSpecWhy('saltmere', 'craft'), /24 hours/);
Q.specNow += DAY - 60000; assert.equal(Q.townSpecSet('saltmere', 'craft'), false); Q.specNow += 60000; assert.ok(Q.townSpecSet('saltmere', 'craft'), 'a day later');
{ Q.save = () => false; Q.specNow += DAY; assert.equal(Q.townSpecSet('saltmere', 'market'), false); assert.equal(Q.townSpec('saltmere'), 'craft', 'a failed save changes nothing'); Q.save = () => true; }

/* market: the shop you are standing in, live only, 10% to 15% */
S = open(late); on(1); S.town = 'saltmere'; const item = (D.SHOPS.saltmere || []).find(id => Q.buyPrice(id) > 200 && Q.sellPrice(id) > 20), b0 = Q.buyPrice(item), s0 = Q.sellPrice(item);
assert.ok(Q.townSpecSet('saltmere', 'market')); assert.equal(Q.buyPrice(item), Math.max(Q.sellPrice(item), Math.round(b0 * .9))); assert.equal(Q.sellPrice(item), Math.round(s0 * 1.1));
S.townImp = { saltmere: D.TOWN_IMPROVE.kinds.slice() }; assert.equal(Q.sellPrice(item), Math.round(s0 * 1.15)); for (const id of D.SHOPS.saltmere) if (Q.buyPrice(id)) assert.ok(Q.sellPrice(id) <= Q.buyPrice(id) || s0 > b0, id + ' can’t be bought and sold back at a profit');
S.town = 'mossbarrow'; assert.equal(Q.sellPrice(item), s0, 'and nowhere else'); S.town = 'saltmere'; Q.forecasting = true; assert.equal(Q.sellPrice(item), s0); Q.forecasting = false;

/* craft: orders pay more coins and the towns add up */
S = open(late); on(1); const o = { coins: 1000 }; assert.equal(Q.orderCoins(o), 1000); Q.townSpecSet('saltmere', 'craft'); assert.equal(Q.orderCoins(o), 1050); Q.townSpecSet('hollow', 'craft'); S.townImp = { hollow: D.TOWN_IMPROVE.kinds.slice() }; assert.equal(Q.orderCoins(o), 1150);

/* festival: its own day, everywhere, the better of two on the same day, and never on top of a funded one in its town */
S = open(late); S.town = 'ironpeak'; const wd = D.TOWN_SPEC.days.saltmere; on(wd); Q.townSpecSet('saltmere', 'festival'); near(Q.extraXp('mining') - base, .05); on((wd + 1) % 7); near(Q.extraXp('mining'), base, 'an ordinary day');
S.townImp = { saltmere: D.TOWN_IMPROVE.kinds.slice() }; on(wd); near(Q.extraXp('mining') - base, .1, 'all five improvements');
S.worldKept.festivals.willowbrook = wd; Q.townSpecSet('willowbrook', 'festival'); assert.equal(Q.townSpecDay('willowbrook'), wd, 'a funded festival keeps its day'); near(Q.extraXp('mining') - base, .1, 'two on a day don’t add up'); assert.equal(Q.specFestival().town, 'saltmere');
{ const today0 = Q.festivalToday; Q.festivalToday = t => t === 'willowbrook'; S.town = 'willowbrook'; const with0 = Q.extraXp('mining'); S.townSpec = {}; near(with0, Q.extraXp('mining'), 'a funded festival’s own 10% isn’t added to'); Q.festivalToday = today0; }

/* the old bonus for standing in the town is gone, and nothing works while a building there is damaged */
S = open(late); on(1); S.townImp = { willowbrook: D.TOWN_IMPROVE.kinds.slice() }; S.town = 'willowbrook'; near(Q.extraXp('mining'), base);
Q.townSpecSet('willowbrook', 'craft'); assert.equal(Q.orderCoins(o), 1100); S.damaged = { [Object.entries(D.PROJECTS).find(([, p]) => p.town === 'willowbrook' && !p.relic)[0]]: true }; assert.equal(Q.orderCoins(o), 1000);

/* every town has a day, the seven days are all covered, and the words name the day and the number */
assert.equal(Object.keys(D.TOWN_SPEC.days).length, D.TOWNS.length); assert.equal(new Set(Object.values(D.TOWN_SPEC.days)).size, 7);
S = open(late); assert.match(Q.townSpecSays('willowbrook', 'festival'), /^On Saturdays, every skill earns 5% more XP/); assert.match(Q.townSpecSays('hollow', 'market'), /the Hollow Crown’s shop/);

/* older saves: improvements that gave XP start as a festival town that can be changed at once; nonsense goes quietly */
{ const t = copy(late); delete t.townSpec; t.townImp = { willowbrook: ['paving', 'lamps'], saltmere: [] }; const x = open(t); assert.deepEqual(copy(x.townSpec), { willowbrook: { id: 'festival', at: 0 } }); on(2); assert.equal(Q.townSpecWhy('willowbrook', 'market'), '');
  t.townSpec = { atlantis: { id: 'market', at: 1 }, saltmere: { id: 'circus', at: 1 }, hollow: { id: 'craft', at: 9e15 }, willowbrook: 'x' }; const y = open(t); assert.deepEqual(Object.keys(y.townSpec), ['hollow']); assert.ok(y.townSpec.hollow.at <= Q.specNow); }
console.log('PASS town-spec: a restored town is a market, craft or festival town, free and a day at a time; shop prices, order pay and a weekly XP day that works everywhere; improvements make it stronger; the old standing bonus is gone; older saves carried over');
