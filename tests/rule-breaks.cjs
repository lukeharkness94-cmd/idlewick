/* Nothing is locked away and nothing is hidden (owner, 22 Dec 2026, programme step 1): node tests/rule-breaks.cjs
   1  Mother Silt's Ledger names both rewards and what they do before you confirm, and never says they are the same
   2  the one you turned down is offered once the bells are home, for 5,000 coins; Not now leaves it on Saltmere's Rare
      wares shelf until it is bought, paid and handed over together; older heroes get the offer; it is never paid twice
   3  the First Steps gift: No thanks is gone, Not now leaves it on Mossbarrow's shelf, and a hero who declined is asked again
   4  the Warden's greathelm grows with Defence, one step behind the best smithed helm, never under +6; the knot is as it was
   5  every boss's words name its real gate */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs');
const pages = compilePage(), copy = o => JSON.parse(JSON.stringify(o));
const { ctx, loadErrors } = loadPage(pages); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, S = () => Q.S, sample = Object.fromEntries(heroes(Q).map(h => [h.name, h.save]));
const open = name => { Q.S = Q.validateSave(copy(sample[name])); Q.fxDirty(); Q.paused = true; }, rows = t => (S().inbox || []).filter(e => e.type === t);

/* 1 */
open('combat 22, ledger undecided'); const L = D.QM.bl_ledger, opts = Q.questChoiceOpts(L);
assert.equal(opts.length, 2);
assert.match(opts[0].sub, /^Warden.s greathelm, once the bells are home\. Boss specials do 35% less damage, and its Defence grows with yours\.$/);
assert.match(opts[1].sub, /^Smuggler.s knot, once the bells are home\. Drops are 25% more likely, and you get 5% more coins\.$/);
assert.equal(Q.questChoiceNote(L), 'You can buy the other one for 5,000 coins once the bells are home.');
for (const f of ['adventures', 'story', 'ledger_rewards']) assert.doesNotMatch(require('node:fs').readFileSync(require('node:path').join(__dirname, '../js', f + '.js'), 'utf8'), /'Either way the reward is the same/);
/* the words are the engine's own numbers */
{ const c0 = Q.coinMult(); S().equip.ring = 'smugglers_knot'; Q.fxDirty(); assert.equal(Math.round((Q.coinMult() - c0) * 100), 5); delete S().equip.ring; Q.fxDirty(); assert.match(D.ITEMS.smugglers_knot.unique.text, /\+25% drop chance/); assert.match(D.ITEMS.wardens_greathelm.unique.text, /−35% damage/); }

/* 2 */
for (const [who, other, giver, mine] of [['Ilsa', 'smugglers_knot', /Mother Silt/, 'wardens_greathelm'], ['Silt', 'wardens_greathelm', /Ilsa/, 'smugglers_knot']]) {
  open('combat 30, chose ' + who); Q.keptAsk('ledgergift'); Q.keptAsk('ledgergift'); assert.equal(rows('ledgergift').length, 1, 'asked once');
  const row = rows('ledgergift')[0]; assert.match(row.title, giver); assert.equal(row.price, 5000); assert.deepEqual(copy(row.opts).map(o => o[1]), ['Buy for 5,000 coins', 'Not now']); assert.match(row.opts[1][2], /Rare wares shelf in Saltmere/);
  S().coins = 4999; assert.equal(Q.resolveEvent('ledgergift', 'buy'), false); assert.equal(S().coins, 4999); assert.equal(Q.have(other), 0);
  assert.ok(Q.resolveEvent('ledgergift', 'no')); assert.equal(rows('ledgergift').length, 0); Q.keptAsk('ledgergift'); assert.equal(rows('ledgergift').length, 0, 'not asked again');
  const shelf = copy(Q.keptOffers('saltmere')); assert.equal(shelf.length, 1); assert.equal(shelf[0].item, other); assert.equal(Q.keptOffers('mossbarrow').some(o => o.key === 'ledgergift'), false); assert.equal(Q.keptTownOf(other).town, 'saltmere');
  Q.S = Q.validateSave(copy(S())); assert.equal(Q.keptOffers('saltmere').length, 1, 'the shelf survives a reload');
  assert.equal(Q.keptBuy('ledgergift'), false, 'too few coins'); S().coins = 6000;
  const save = Q.save; Q.save = () => false; assert.equal(Q.keptBuy('ledgergift'), false); assert.equal(S().coins, 6000, 'a failed save pays nothing'); assert.equal(Q.have(other), 0); assert.equal(Q.keptOffers('saltmere').length, 1); Q.save = save;
  Q.forecasting = true; assert.equal(Q.keptBuy('ledgergift'), false); Q.forecasting = false;
  assert.ok(Q.keptBuy('ledgergift')); assert.equal(S().coins, 1000); assert.equal(Q.have(other), 1); assert.ok(Object.values(S().equip).includes(mine), 'the one you were given stays');
  delete S().inv[other]; delete S().bank[other]; Q.keptAsk('ledgergift'); assert.equal(rows('ledgergift').length, 0, 'sold on is not offered again'); Q.S = Q.validateSave(copy(S())); assert.equal(Q.keptOffers('saltmere').length, 0);
}
open('combat 22, ledger undecided'); Q.keptAsk('ledgergift'); assert.equal(rows('ledgergift').length, 0, 'nothing before the bells are home');
open('late'); Q.keptAsk('ledgergift'); assert.equal(rows('ledgergift').length, 0, 'a hero with both has no offer');

/* 3 */
open('combat 12, declined the axe'); assert.equal('declined' in S().fork, false); Q.forkOffer(); assert.equal(rows('forkgift').length, 1, 'asked again'); assert.match(rows('forkgift')[0].text, /Wren’s hand axe/);
assert.ok(Q.resolveEvent('forkgift', 'no')); assert.equal(Q.keptOffers('mossbarrow')[0].name, 'Wren’s hand axe'); assert.equal(Q.keptOffers('mossbarrow')[0].item, undefined);
const speed = Q.extraSpeed('woodcutting'); assert.ok(Q.keptBuy('forkgift')); assert.equal(S().coins, 1600); assert.equal(Q.forkHas('axe'), true); assert.equal(Math.round((Q.extraSpeed('woodcutting') - speed) * 100), 5); assert.equal(Q.keptOffers('mossbarrow').length, 0);
open('combat 14, offer waiting'); assert.equal(rows('forkgift').length, 0, 'the row in the old words goes'); Q.forkOffer(); assert.deepEqual(copy(rows('forkgift')[0].opts).map(o => o[1]), ['Buy for 2,500 coins', 'Not now']); assert.ok(Q.resolveEvent('forkgift', 'buy')); assert.equal(Q.forkHas('apron'), true); assert.equal(S().coins, 3500);

/* 4 */
Q.S = Q.newState(); const at = l => { S().xp.defence = D.XPF[l] || 0; return D.ITEMS.wardens_greathelm.b.def; };
assert.deepEqual([1, 25, 39, 40, 50, 60, 75, 99].map(at), [6, 6, 6, 9, 13, 18, 18, 18]);
const smithed = Object.values(D.ITEMS).filter(it => /_helm$/.test(it.id) && it.b && Object.values(D.RECIPES).some(r => r.skill === 'smithing' && r.out && r.out[it.id]));
for (let l = 30; l <= 99; l++) { const best = Math.max(...smithed.filter(it => (it.req?.defence || 1) <= l).map(it => it.b.def)); assert.ok(at(l) < best, `behind the best smithed helm at ${l}`); }
at(60); S().equip.head = 'wardens_greathelm'; assert.equal(Q.bonus().def, 18, 'the fight reads the same figure the tooltip shows');
assert.deepEqual(copy(D.ITEMS.smugglers_knot.b || {}), {});

/* 5 */
let named = 0; for (const m of D.MONLIST.filter(x => x.boss && x.boss.req)) for (const q of D.QUESTS.filter(q => q.obj.some(o => o.ev === 'boss' && o.key === m.id))) { const say = /combat level (\d+)/i.exec(q.blurb || ''); if (say) { named++; assert.equal(+say[1], m.boss.req, `${q.name}: ${m.name}`); } }
assert.ok(named >= 7, 'found ' + named);
console.log('rule-breaks: both ledger rewards shown and reachable, Not now keeps an offer, the greathelm keeps pace, boss words match their gates; ok');
