/* The lucky extra and the goods way (owner, 25 Dec 2026; js/depth.js). One lucky extra took the place of flourishes, spot
   events, fine and prize grades and the quality roll, and it is in every gathering and making skill from level 1:
   1  gathering: one go in twenty gives three more of the same and half the XP again; a lift gives its coins three times
      over; a bench: one in sixty, three more of what it makes and the XP again, and the finds way doubles that chance
   2  never for burnt food, a book, a one-time recipe or in a forecast; time away counts; quests and guilds hear of it
   3  the goods way gives exactly its share more (20%, 10% at a bench), doubles and lucky pieces included, over a long run
   4  a save from before drops the old records quietly, keeps its way of working where that still exists, and moves one
      that has gone to the way that does its job
   5  the skill page says the chance in words; without js/depth.js there is no chance and nothing breaks
   Node only: the whole page's scripts, seeded rolls. (Was tests/spot-events.cjs: spot events are gone.) */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs');
const pages = compilePage(), { ctx, loadErrors } = loadPage(pages); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} against ${b}`);
const copy = o => JSON.parse(JSON.stringify(o));
const hero = L => { Q.S = Q.newState('Luck'); const S = Q.S; S.settings.notify = false; for (const k of Object.keys(S.xp)) { S.xp[k] = D.XPF[L]; S.unlocked[k] = true; } for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.town = 'willowbrook'; S.tut.hidden = true; Q.xpAliases && Q.xpAliases(S); Q.fxDirty(); Q.save = () => true; return S; };
/* one finished go, with the given yield in hand and every roll but the lucky one missing (or hitting) */
const go = (kind, id, got, { hit = false, sk, made = 1, coins = 0, xp = 100 } = {}) => { const S = Q.S, c0 = Q.chance, seen = [], a = { kind, id }, qev = Q.qev, heard = []; Q.qev = (ev, key, n) => { heard.push(ev + ':' + key); return qev(ev, key, n); };
  const luck = Q.luckChance(sk); Q.chance = p => { seen.push(p); return hit && Math.abs(p - luck) < 1e-12; };
  try { const inv = copy(S.inv), x0 = S.xp[sk], co = S.coins; Q.depthBegin(a); for (const [k, n] of Object.entries(got)) Q.grant(k, n); if (coins) Q.addCoins(coins); if (xp) Q.addXp(sk, xp); const mid = { inv: copy(S.inv), xp: S.xp[sk], coins: S.coins };
    Q.depthCycle(a, made, { key: Q.depthKey(a), sk }); const more = {}; for (const [k, n] of Object.entries(S.inv)) if (n !== (mid.inv[k] || 0)) more[k] = n - (mid.inv[k] || 0);
    return { more, xp: S.xp[sk] - mid.xp, first: mid.xp - x0, coins: S.coins - mid.coins, heard, seen }; } finally { Q.chance = c0; Q.qev = qev; } };

/* 1 */
assert.deepEqual([D.DEPTH_PRIZE, D.DEPTH_MASTER, D.DEPTH_PRIZE_N], [1 / 20, 1 / 60, 3]);
hero(1); { const r = go('fish', 'shrimp', { raw_shrimp: 1 }, { hit: true, sk: 'fishing' }); assert.deepEqual(r.more, { raw_shrimp: 3 }, 'three more shrimp, from level 1'); near(r.xp, r.first / 2, 1.01, 'half the XP again'); assert.ok(r.heard.includes('prize:fish:shrimp') && r.heard.includes('prizeskill:fishing')); assert.ok(r.seen.includes(1 / 20)); }
{ const r = go('fish', 'shrimp', { raw_shrimp: 1 }, { sk: 'fishing' }); assert.deepEqual([r.more, r.xp], [{}, 0], 'nothing without the luck'); }
hero(60); { const r = go('thieve', 'villager', {}, { hit: true, sk: 'thieving', coins: 40 }); assert.equal(r.coins, 120, 'a perfect lift: the coins three times over, on top'); assert.deepEqual(r.more, {}); }
{ const r = go('recipe', 'smith_bronze_sword', { bronze_sword: 1 }, { hit: true, sk: 'smithing' }); assert.deepEqual(r.more, { bronze_sword: 3 }); near(r.xp, r.first, 1.01, 'the XP again at a bench'); assert.ok(r.heard.includes('masterwork:smith_bronze_sword') && r.heard.includes('masterworkskill:smithing')); assert.ok(r.seen.includes(1 / 60)); }
{ const b = Q.luckChance('smithing'); Q.depthState().method.smithing = 'temper'; assert.equal(Q.luckChance('smithing'), 2 * b, 'the finds way doubles it at a bench'); Q.depthState().method.smithing = 'standard'; Q.depthState().method.mining = 'prospect'; assert.equal(Q.luckChance('mining'), 1 / 20, 'but not when you gather, where there are rare things to find'); }
for (const sk of Object.keys(D.DEPTH_METHODS)) assert.ok(Q.luckChance(sk) > 0 && Q.luckWord(sk) && /%/.test(Q.luckTip(sk)), sk + ' has its lucky extra'); for (const sk of ['melee', 'ranged', 'magic', 'research', 'beastmastery', 'athletics']) assert.equal(Q.luckChance(sk), 0, sk + ' has none');

/* 2 */
{ const r = go('recipe', 'cook_shrimp', { burnt: 1 }, { hit: true, sk: 'cooking', made: 0 }); assert.deepEqual([r.more, r.xp], [{}, 0], 'burnt food is never lucky'); }
{ const once = Object.values(D.RECIPES).find(r => r.once && Object.keys(r.out).length && D.DEPTH_LUCK[r.skill]); Q.depthState().method[once.skill] = (D.DEPTH_METHODS[once.skill].find(m => m.goods) || {}).id; const out = Object.keys(once.out)[0], r = go('recipe', once.id, { [out]: 1 }, { hit: true, sk: once.skill }); assert.deepEqual(r.more, {}, once.id + ': made once, so never more of it'); }
{ hero(60); Q.forecasting = true; const r = go('fish', 'shrimp', { raw_shrimp: 1 }, { hit: true, sk: 'fishing' }); Q.forecasting = false; assert.deepEqual(r.more, {}, 'nothing in a forecast'); }

/* 3: a long run, standard against each kind of way, doubles and lucky pieces on; the same seed */
const seeded = (() => { let s = 1; return n => { s = n; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; })();
const HOUR = 3600000, rnd0 = ctx.Math.random;
const run = (kind, id, sk, way, out, stock) => { hero(85); const S = Q.S; ctx.Math.random = seeded(7); Q.depthState().method[sk] = way; if (stock) for (const [k, n] of Object.entries(D.RECIPES[id].in)) S.inv[k] = n * 1e5; const n0 = S.inv[out] || 0, x0 = S.xp[sk]; let t = 0; assert.ok(Q.startAct(kind, id, { quiet: true }), id); const a0 = S.stats.actions || 0;
  let acts = 0; const c0 = Q.depthCycle; Q.depthCycle = (...a) => { acts++; return c0(...a); }; try { while (acts < 4000 && t++ < 400) Q.simulate(HOUR / 2, HOUR / 2); } finally { Q.depthCycle = c0; Q.stopAct(true); } return { per: ((S.inv[out] || 0) - n0) / acts, xp: (S.xp[sk] - x0) / acts }; };
for (const [kind, id, sk, goods, finds, out, share, stock] of [['fish', 'shrimp', 'fishing', 'nets', 'harpoon', 'raw_shrimp', .2], ['mine', 'iron', 'mining', 'shoring', 'prospect', 'ore_iron', .2], ['recipe', 'smelt_iron', 'smithing', 'batch', 'temper', 'bar_iron', .1, true]]) {
  if (kind === 'recipe' && !D.RECIPES[id]) throw new Error('no ' + id);
  const std = run(kind, id, sk, 'standard', out, stock), g = run(kind, id, sk, goods, out, stock), f = run(kind, id, sk, finds, out, stock);
  near(g.per / std.per, 1 + share, .035, `${sk}, ${goods}: goods a go`); near(g.xp / std.xp, .9, .03, `${sk}, ${goods}: XP a go`); near(f.per / std.per, stock ? 1.05 : 1, .04, `${sk}, ${finds}: goods a go`); near(f.xp / std.xp, stock ? .9 * (1 + 2 / 60) / (1 + 1 / 60) : .9, .03, `${sk}, ${finds}: XP a go`); }
ctx.Math.random = rnd0;

/* 4 */
hero(50); { const st = copy(Q.S); st.rev = 5; st.flourish = { fishing: 40 }; st.depth = { v: 1, method: { fishing: 'nets', mining: 'blasting', thieving: 'gloves', sailing: 'trawl', melee: 'spar', cooking: 'nonsense' }, grade: { ore_iron: { fine: 3, prize: 1 } }, event: { sk: 'fishing', key: 'fish:shrimp', left: 4 }, evCount: 12, own: { fishing: 'fish:shrimp' }, rubble: { key: 'mine:iron' }, best: { 'fish:shrimp': { fine: 9, prize: 2, first: 1, kg: .05 }, 'study:field_notes': { done: 14 } }, found: { rare_fish_shrimp: { t: 1, town: 'willowbrook' } }, legendCount: { legend_fishing: 900 } };
  st.inv.raw_shrimp = 77; Q.S = Q.validateSave(copy(st)); assert.equal(Q.S.rev, Q.SAVE_REV, 'an older save loads'); const z = Q.depthState();
  assert.equal(z.method.fishing, 'nets'); assert.equal(z.method.mining, 'shoring', 'blasting becomes the goods way'); assert.equal(z.method.thieving, 'distraction'); assert.equal(z.method.sailing, 'cargo'); assert.ok(!z.method.melee || z.method.melee === 'standard'); assert.ok(!z.method.cooking || z.method.cooking === 'standard');
  for (const k of ['grade', 'event', 'evCount', 'own', 'rubble']) assert.ok(!(k in z), k + ' is dropped'); assert.ok(!('flourish' in Q.S));
  assert.equal(z.best['fish:shrimp'].kg, .05, 'the heaviest is kept'); assert.equal(z.best['study:field_notes'].done, 14, 'and the studies a guild counts'); assert.ok(z.found.rare_fish_shrimp && z.legendCount.legend_fishing === 900, 'finds and a legend’s count are kept'); assert.equal(Q.S.inv.raw_shrimp, 77); }
/* a guild trial already begun keeps how far along it was when its count grew with the luck */
{ hero(99); const id = D.MASTERY_GUILDS.fishing.specialist; const st = copy(Q.S); st.rev = 5; st.q[id] = { s: 'active', p: [3, 10], g: 2 }; Q.S = Q.validateSave(copy(st)); assert.deepEqual([...Q.S.q[id].p], [10, 10], 'three of six specimens becomes ten of twenty'); assert.equal(Q.S.q[id].g, 3); }

/* 5 */
hero(60); assert.match(Q.ui.floLine('fishing'), /5% chance of a specimen/); assert.match(Q.ui.floLine('smithing'), /1\.7% chance of a flawless piece/); assert.equal(Q.ui.floLine('melee'), '');
{ const q = loadPage(pages, 'js/depth.js').ctx.DQ; q.S = q.newState(); assert.equal(q.luckChance('fishing'), 0); assert.equal(q.ui.floLine('fishing'), ''); }
console.log('PASS the lucky extra: one in twenty gathering, one in sixty at a bench, three more and the XP; goods ways give exactly 20% and 10% more for 10% less XP over 4,000 goes; burnt, one-time and forecast work never lucky; older saves carried over');
process.exit(0);
