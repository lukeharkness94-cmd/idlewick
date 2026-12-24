/* What a town house is for (owner, 24 Dec 2026; js/house_use.js): every house starts as the strongroom it was, and can be
   changed for nothing to a guest room or a workshop, which pay half the rent straight to the purse. A lodger stays in one
   house at a time, walks that town, and sends letters with a parcel; a workshop keeps up to six jobs for a skill and
   starts them in one click; two spots for decor and one for a trophy, each thing in one place. Node only. */
const assert = require('node:assert/strict');
const { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs');
const { ctx, loadErrors } = loadPage(compilePage()); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, D = Q.data, HOUR = 3600000, copy = o => JSON.parse(JSON.stringify(o));
const late = copy(heroes(Q).find(h => h.name === 'late, books and joinery').save);
late.houses = { willowbrook: { at: 1, last: 0, up: 3 }, saltmere: { at: 1, last: 0, up: 1 }, hollow: { at: 1, last: 0 } }; late.gameTime = 0; late.workers = []; Object.assign(late.research, { active: [], notes: false }); /* nobody else’s money coming or going */
late.seen = { ...(late.seen || {}), items: Object.fromEntries(Object.keys(D.ITEMS).map(k => [k, 1])) }; /* everything handled at least once, so every recipe is known */
const open = s => { Q.S = Q.checkSave ? Q.checkSave(copy(s)) : copy(s); for (const f of Q.saveChecks) f(Q.S); Q.act = null; Q.save = () => true; return Q.S; };
const pass = (h, step = 5000) => { for (let t = 0; t < h * HOUR; t += step) { Q.S.gameTime = (Q.S.gameTime || 0); Q.advanceWorld(step); } };
let S = open(late);

/* an old house is a strongroom with everything it had */
assert.equal(Q.houseUse('willowbrook'), 'strong'); assert.equal(S.houses.willowbrook.up, 3); assert.equal(Q.houseRent('willowbrook'), 500);
pass(3); assert.equal(Q.houseBox('willowbrook'), 1500, 'three hours in the strongbox');

/* changing it pays the strongbox out first, then half the rent goes to the purse by the hour */
let coins = S.coins; assert.ok(Q.houseSetUse('willowbrook', 'work')); assert.equal(S.coins, coins + 1500); assert.equal(Q.houseBox('willowbrook'), 0); assert.equal(Q.houseFull('willowbrook'), false);
assert.equal(Q.houseRent('willowbrook'), 250); coins = S.coins; pass(2); assert.equal(S.coins - coins, 500, 'half of 500 an hour, twice');
coins = S.coins; assert.ok(Q.houseSetUse('willowbrook', 'strong')); pass(2); assert.equal(S.coins, coins); assert.equal(Q.houseBox('willowbrook'), 1000, 'and back again');
/* a save that fails changes nothing */
{ const s0 = Q.save; Q.save = () => false; coins = Q.S.coins; assert.equal(Q.houseSetUse('willowbrook', 'guest'), false); assert.equal(Q.houseUse('willowbrook'), 'strong'); assert.equal(Q.S.coins, coins); Q.save = s0; S = Q.S; }

/* ---------- lodgers ---------- */
S.q.first_steps = { s: 'done', p: [99, 99] }; for (const q of D.QUESTS) if (!S.q[q.id]) S.q[q.id] = { s: 'done', p: q.obj.map(o => o.n) };
assert.ok(Q.houseSetUse('saltmere', 'guest')); assert.equal(Q.lodgerChoices('saltmere').some(f => f.id === 'ilsa'), false, 'Ilsa lives in Saltmere already');
assert.ok(Q.lodgerChoices('saltmere').length > 20); assert.ok(Q.houseInvite('saltmere', 'mabel')); assert.equal(Q.folkStays('mabel'), 'saltmere');
S.letters = { v: 1, list: [], played: 0, next: 1e12 }; const had = copy(S.inv);
pass(5.9); assert.equal(S.letters.list.length, 0); pass(.2); assert.equal(S.letters.list.length, 1, 'a letter after six hours');
const l = S.letters.list[0]; assert.equal(l.from, 'mabel'); const [gid, gn] = Object.entries(l.gift)[0]; assert.ok(D.ITEMS[gid].heal > 0, 'Mabel sends food'); assert.ok(gn > 1 && gn <= 60); assert.equal(Q.have(gid) - (had[gid] || 0) - ((late.bank || {})[gid] || 0), gn, 'and it is in the pack already');
/* an unread letter takes the next parcel rather than a second letter coming */
pass(6.1); assert.equal(S.letters.list.length, 1); assert.equal(Object.values(l.gift).reduce((a, b) => a + b, 0), gn * 2);
/* each letter says something new, and when there is nothing new to say only the parcel comes */
for (let i = 0; i < 8; i++) { S.letters.list.forEach(x => { x.read = true; }); pass(6.1); }
const said = S.letters.list.map(x => x.text); assert.equal(new Set(said).size, said.length); assert.equal(said.length, (D.LODGER_LINES.mabel || []).length + D.FOLK_LETTERS.mabel.gossip.length);
/* one house each: moving them empties the other */
assert.ok(Q.houseSetUse('hollow', 'guest')); assert.ok(Q.houseInvite('hollow', 'mabel')); assert.equal(Q.folkStays('mabel'), 'hollow'); assert.equal(S.houses.saltmere.lodger, undefined);
assert.ok(Q.houseInvite('hollow', null)); assert.equal(Q.folkStays('mabel'), null);
/* everybody has a trade, two letters of their own about staying, and a parcel at any level */
for (const f of D.FOLK) { assert.ok(D.LODGER_TRADE[f.id] && D.LODGER_GOODS[D.LODGER_TRADE[f.id]].of.length, f.id + ' has a trade'); assert.equal((D.LODGER_LINES[f.id] || []).length, 2, f.id + ' has two letters');
  for (const t of Object.keys(D.HOUSES)) { const p = Q.lodgerParcel(t, f.id), worth = p.n * D.ITEMS[p.id].val; assert.ok(p.n >= 1 && Number.isInteger(p.n)); assert.ok(worth <= Math.max(60, Q.houseFullRent(t) * 3), `${f.id} at ${t}: a parcel worth ${worth} is no more than the rent given up`); } }
/* away: letters and half rent come too, and never in a forecast */
assert.ok(Q.houseInvite('hollow', 'brannoc')); { const n = S.letters.list.length; coins = S.coins; Q.forecasting = true; pass(7); Q.forecasting = false; assert.equal(S.letters.list.length, n); assert.equal(S.coins, coins); }

/* ---------- the workshop ---------- */
S = open(late); S.settings.autoRestock = false; S.inv = { log_oak: 30, log_normal: 30 }; S.bank = {};
assert.ok(Q.houseSetUse('willowbrook', 'work')); const job = id => ({ kind: 'recipe', id }); Q.workEdit('willowbrook', w => { w.sk = 'carpentry'; });
const planks = Q.workChoices('carpentry').filter(c => /^saw_/.test(c.id)); assert.ok(planks.length > 4, 'the planks a level 99 carpenter can saw');
const oak = planks.find(c => D.RECIPES[c.id].in.log_oak && Object.keys(D.RECIPES[c.id].in).length === 1), plain = planks.find(c => D.RECIPES[c.id].in.log_normal && Object.keys(D.RECIPES[c.id].in).length === 1); assert.ok(oak && plain);
assert.ok(Q.workAdd('willowbrook', 'recipe', oak.id, 'count:50')); assert.ok(Q.workAdd('willowbrook', 'recipe', plain.id, 'none'));
assert.equal(Q.workAdd('willowbrook', 'fish', D.NODES.fish[0].id), false, 'a carpenter’s list takes no fishing');
assert.equal(Q.workStart('willowbrook'), true); assert.equal(Q.act.id, oak.id); assert.equal(S.queue.length, 1);
Q.simulate(HOUR / 6); assert.equal(Q.have('log_oak'), 0, 'the oak was sawn'); assert.equal(Q.have('log_normal'), 0, 'and then the rest'); 
S = Q.S; assert.equal(Q.workRunning(), false, 'and the list is finished');
/* six at most, and a list longer than the queue still fits in it */
while (Q.workList('willowbrook').length < D.HOUSE_USE.jobs) assert.ok(Q.workAdd('willowbrook', 'recipe', oak.id)); assert.equal(Q.workAdd('willowbrook', 'recipe', oak.id), false);
/* round again, until nothing on it can be started */
S.inv = { log_oak: 90, log_normal: 90 }; Q.workEdit('willowbrook', (w, L) => { L.length = 0; L.push({ kind: 'recipe', id: oak.id, rule: 'count:50' }, { kind: 'recipe', id: plain.id, rule: 'count:50' }); w.loop = true; });
assert.ok(Q.workStart('willowbrook')); Q.simulate(HOUR); assert.equal(Q.have('log_oak') + Q.have('log_normal'), 0, 'twice round used all of it'); assert.equal(Q.workRunning(), false); assert.equal(Q.act, null);
/* stopping by hand, or starting something else by hand, puts it away */
Q.S.inv = { log_oak: 90, log_normal: 90 }; assert.ok(Q.workStart('willowbrook')); assert.ok(Q.workRunning('willowbrook')); Q.stopAct(true); assert.equal(Q.workRunning(), false); assert.equal(Q.S.queue.length, 0);
assert.ok(Q.workStart('willowbrook')); Q.startAct('fish', D.NODES.fish[0].id); assert.equal(Q.act.kind, 'fish'); assert.equal(Q.workRunning(), false); assert.equal(Q.S.queue.length, 0); Q.stopAct(true);
/* every skill offers something to a hero who can do it all, and each choice can go on a list and be loaded again */
for (const b of Object.values(D.BOATS)) Q.S.inv[Array.isArray(b) ? b[0] : b.id] = 1; Q.fxDirty();
for (const sk of D.WORKSHOP_SKILLS) { const c = Q.workChoices(sk); assert.ok(c.length > 0, 'something to do in ' + sk); Q.workEdit('willowbrook', w => { w.sk = sk; w.lists = {}; }); assert.ok(Q.workAdd('willowbrook', c[0].kind, c[0].id), sk);
  const back = open(Q.S); assert.deepEqual(copy(back.houses.willowbrook.work.lists[sk]), [{ kind: c[0].kind, id: c[0].id, rule: 'time:60' }], sk + ' survives a save'); }

/* ---------- decor and the trophy ---------- */
S = open(late); S.decor = { owned: { globe: true, rocking_chair: true }, rooms: { parlour: ['globe', null, null, null, null, null] } };
assert.equal(Q.decorPlaceWhy('house:saltmere', 0, 'globe'), ''); assert.ok(Q.decorPlace('house:saltmere', 0, 'globe')); assert.deepEqual(copy(Q.decorWhere('globe')), { room: 'house:saltmere', slot: 0 }); assert.equal(Q.decorRoom('parlour')[0], null, 'one place at a time');
assert.equal(Q.decorRoom('house:saltmere').length, 2); assert.ok(Q.decorPlaceWhy('house:saltmere', 2, 'globe')); assert.ok(Q.decorPlaceWhy('house:mossbarrow', 0, 'globe'), 'not in a house that isn’t yours');
/* a strongroom's safe stands on the right; what was there goes back to the cupboard, and the spot is free again as a guest room */
assert.ok(Q.decorPlace('house:saltmere', 1, 'rocking_chair')); S.safes = { bp: { saltmere: 1 }, fit: {} }; assert.ok(Q.safeFit('saltmere')); assert.equal(Q.decorWhere('rocking_chair'), null); assert.ok(Q.decorPlaceWhy('house:saltmere', 1, 'rocking_chair'));
assert.ok(Q.houseSetUse('saltmere', 'guest')); assert.ok(Q.decorPlace('house:saltmere', 1, 'rocking_chair')); assert.ok(Q.houseSetUse('saltmere', 'strong')); assert.equal(Q.decorWhere('rocking_chair'), null); assert.ok(Q.decorOwned('rocking_chair'), 'and never lost');
/* a trophy hangs in one place: a town house, another one, or home */
S = Q.S; const T = Q.trophyChoices(); assert.equal(T.filter(t => t.boss).length, 8); const home = () => Q.hearthKeep().filter(e => e.row === 'trophy' && !e.more).map(e => e.key), first = T[0].key; assert.ok(home().includes(first));
assert.ok(Q.houseHang('hollow', first)); assert.equal(home().includes(first), false); assert.ok(Q.houseHang('saltmere', first)); assert.equal(S.houses.hollow.trophy, undefined); assert.ok(Q.houseHang('saltmere', null)); assert.ok(home().includes(first));
assert.equal(Q.houseHang('saltmere', 'trophy:nobody'), false);

/* ---------- nonsense in a save goes quietly ---------- */
S = open({ ...late, houses: { willowbrook: { at: 1, last: 0, use: 'pub', lodger: 'nobody', trophy: 'x', work: 4 }, saltmere: { at: 1, last: 0, use: 'guest', lodger: 'mabel', mail: 9e15 }, hollow: { at: 1, last: 0, use: 'guest', lodger: 'mabel' }, atlantis: {} }, workRun: { town: 'atlantis' } });
assert.deepEqual(Object.keys(S.houses).sort(), ['hollow', 'saltmere', 'willowbrook']); assert.equal(Q.houseUse('willowbrook'), 'strong'); assert.equal(S.houses.willowbrook.lodger, undefined); assert.equal(Q.lodgingOf('mabel'), 'saltmere'); assert.equal(S.houses.hollow.lodger, undefined); assert.ok(S.houses.saltmere.mail <= S.gameTime); assert.equal(S.workRun, undefined);
console.log(`PASS house-use: strongroom as it was; half rent to the purse; ${D.FOLK.length} lodgers with letters and parcels, one house each; work lists for ${D.WORKSHOP_SKILLS.length} skills that start in one click, go round and stop; decor and trophies in one place each; bad saves cleaned`);
