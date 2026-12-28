/* Having people round to supper (owner, 24 Dec 2026; js/suppers.js, js/supper_data.js): everybody has three stories told in
   order, each for two plates of a dish anybody can learn to cook, and brings a keepsake with the third. One supper an hour of
   game time, spent and saved together, never in a forecast; stories already heard can be read again. Node only. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, UI = Q.ui, copy = o => JSON.parse(JSON.stringify(o)), HOUR = 3600000;
const late = copy(heroes(Q).find(h => h.name === 'late, books and joinery').save); late.workers = []; for (const q of D.QUESTS) late.q[q.id] = { s: 'done', p: q.obj.map(o => o.n) };
const open = s => { Q.S = copy(s); for (const f of Q.saveChecks) f(Q.S); Q.act = null; Q.save = () => true; return Q.S; };

/* ---------- the writing ---------- */
const ids = D.FOLK.map(f => f.id); assert.equal(ids.length, 34); const all = [], bare = copy(heroes(Q).find(h => h.name === 'new').save); bare.seen = { ...bare.seen, items: Object.fromEntries(Object.keys(D.ITEMS).map(k => [k, 1])) };
for (const id of ids) { const s = D.SUPPERS[id]; assert.ok(s, id + ' has suppers'); assert.equal(s.say.length, 3); assert.equal(new Set(s.ask).size, 3, id + ' asks for three different dishes'); all.push(...s.say.map(x => x[1]), ...s.say.map(x => x[0]), ...D.LODGER_LINES[id], ...s.keep);
  const lv = s.ask.map(d => { const r = Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && r.out[d] && !r.secret); assert.ok(r.length && D.ITEMS[d].heal > 0, `${id}: ${d} is something to cook`); return Math.min(...r.map(x => x.lvl)); });
  assert.ok(lv[0] <= lv[1] && lv[1] <= lv[2], `${id}: easier dishes first (${lv})`); for (const [line, says] of s.say) { const n = says.split(/\s+/).length; assert.ok(n >= 60 && n <= 130, `${id}: ${n} words`); assert.ok(line.length < 150, id + ': ' + line); } }
assert.equal(new Set(all).size, all.length, 'nothing is said twice'); for (const t of all) { assert.ok(!/[—–"]|'|\.\.\.|…|·/.test(t), 'plain punctuation: ' + t); assert.ok(!/\b(realm|awaits|testament|tapestry)\b/i.test(t), t); }
/* the first dish anybody asks for is mostly early, and none of them needs a quest or a secret */
open(bare); Q.S.unlocked.cooking = true; Q.S.xp.cooking = D.XPF[99]; for (const id of ids) for (const d of D.SUPPERS[id].ask) assert.ok(Object.values(D.RECIPES).some(r => r.skill === 'cooking' && r.out[d] && !r.secret && !(Q.recipeGate && Q.recipeGate(r)) && (!Q.recipeUsable || Q.recipeUsable(r))), `${d} for ${id} can be cooked without a quest`);

/* ---------- one supper ---------- */
let S = open(late); S.inv = { shrimp: 5, market_stew: 5, mackerel_pie: 5, honey_roast: 5 }; S.gameTime = 50 * HOUR; assert.equal(Q.supperDish('mabel'), 'market_stew'); assert.equal(Q.supperWhy('mabel'), '');
assert.equal(Q.supperHost('mabel'), 0); assert.equal(Q.have('market_stew'), 3, 'two plates'); assert.equal(Q.supperTold('mabel'), 1); assert.equal(Q.supperDish('mabel'), 'mackerel_pie'); assert.match(Q.supperWhy('mabel'), /washing up.*60 min/); assert.equal(Q.supperHost('mabel'), false);
S.gameTime += HOUR; assert.equal(Q.supperHost('mabel'), 1); assert.equal(Q.decorOwned('keep_mabel'), false); S.gameTime += HOUR; assert.equal(Q.supperHost('mabel'), 2); assert.ok(Q.decorOwned('keep_mabel'), 'the third brings the keepsake'); S.gameTime += HOUR;
assert.equal(Q.supperDish('mabel'), null); assert.match(Q.supperWhy('mabel'), /all of Mabel’s stories/); assert.equal(Q.supperHost('mabel'), false); assert.equal(Q.supperCount().have, 3); assert.equal(Q.supperCount().need, 102);
/* not enough, a failed save, a forecast and time away: nothing */
assert.match(Q.supperWhy('orrin'), /^$/); S.inv.shrimp = 1; assert.match(Q.supperWhy('orrin'), /1 more shrimp/); assert.equal(Q.supperHost('orrin'), false); S.inv.shrimp = 4;
{ Q.save = () => false; assert.equal(Q.supperHost('orrin'), false); assert.equal(Q.have('shrimp'), 4); assert.equal(Q.supperTold('orrin'), 0); Q.save = () => true; S = Q.S; Q.forecasting = true; assert.equal(Q.supperHost('orrin'), false); Q.forecasting = false; }
/* only somebody you have met, and Rook once six towns' warrants are served */
{ const b = open(bare); b.inv = { porridge: 4 }; assert.equal(Q.supperWhy('wren') === '', Q.folkMet().some(f => f.id === 'wren')); assert.equal(Q.supperWhy('seren'), 'You haven’t met.'); }
S = open(late); S.inv = { roast_rabbit: 4 }; { const beat = Q.rookBeat; S.wanted = { ...(S.wanted || {}), done: { x: 1 } }; if (Q.folkMet().some(f => f.id === 'rook')) { Q.rookBeat = () => 4; assert.match(Q.supperWhy('rook'), /2 more towns/); Q.rookBeat = () => 6; assert.equal(Q.supperWhy('rook'), ''); } Q.rookBeat = beat; }

/* ---------- on the People page ---------- */
S = open(late); S.inv = { market_stew: 2 }; UI.tab.folk = 'mabel'; let h = UI.V.people(); assert.match(h, /data-do="supperhost" data-a="mabel"/); assert.ok(!/supperhost" data-a="mabel" disabled/.test(h)); assert.match(h, /folk-plate/); assert.ok(!/supperread/.test(h));
Q.supperHost('mabel'); h = UI.V.people(); assert.match(h, /supperread" data-a="mabel" data-b="0"/); assert.match(h, /supperhost" data-a="mabel" disabled/); assert.ok(!/data-b="1"/.test(h.slice(h.indexOf('folk-supper'), h.indexOf('folk-notes'))), 'only what you have heard');
/* the keepsakes are decor nobody sells: hidden until they are yours, then they can be stood anywhere decor goes */
const K = D.DECOR_LIST.filter(p => p.keep); assert.equal(K.length, 54, 'one a person, eight from the ship and the giant (28 Dec 2026, tests/town-events.cjs), three from the long walks (tests/charts.cjs) and nine made to order (25 Dec 2026, tests/making-skills.cjs)'); assert.equal(Q.decorBuyWhy('keep_orrin'), 'It isn’t for sale.'); assert.ok(!UI.decorPanel({ id: 'parlour' }).includes('keep_orrin')); Q.S.house = { ...Q.S.house, owned: true, rooms: { parlour: true } }; Q.decorKeep('keep_orrin'); assert.ok(UI.decorPanel({ id: 'parlour' }).includes('keep_orrin')); assert.ok(Q.decorPlace('parlour', 0, 'keep_orrin'));

/* ---------- saves ---------- */
const t = open({ ...late, suppers: { told: { mabel: 9, nobody: 2, orrin: -1, hrod: 2 }, last: 9e15 }, decor: { owned: {}, rooms: {} } }); assert.deepEqual(copy(t.suppers.told), { mabel: 3, hrod: 2 }); assert.ok(t.suppers.last <= t.gameTime); assert.ok(Q.decorOwned('keep_mabel'), 'a finished set of stories always has its keepsake');
assert.equal(open({ ...late, suppers: 'x' }).suppers === undefined || Q.supperCount().have === 0, true);
console.log('PASS suppers: 34 people, 102 stories in their own words, each for a dish anybody can cook, easier first; two plates and an hour between; keepsakes with the third; nothing on a failed save or in a forecast; bad saves cleaned');
