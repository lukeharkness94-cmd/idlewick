/* Save safety (owner, 22 Dec 2026, programme step 0): node tests/save-safety.cjs
   1  sample heroes at every stretch of the game load with nothing earned lost, and loading again changes nothing
   2  a save of another revision is kept, word for word, before it is converted; the rolling backups never push it out,
      it is named in the list, and it can be gone back to; at most two are kept
   3  the desktop game opens the save written just before a damaged one, as the browser does, with real files
   4  a full disk or a store that refuses the extra copies never stops the hero loading or saving */
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs'), { SaveStore } = require('../desktop/save-store.cjs');
const KEY = 'dashboard-quest-save-v2', PREV = KEY + '-previous', KEPT = 'dashboard-quest-before-update';
const pages = compilePage(), copy = o => JSON.parse(JSON.stringify(o));
const { ctx, loadErrors } = loadPage(pages); assert.deepEqual(loadErrors, []);
const Q = ctx.DQ, SAMPLES = heroes(Q);
const counts = bag => Object.fromEntries(Object.entries(bag || {}).filter(([, n]) => n > 0).sort());

/* 1 */
for (const { name, save } of SAMPLES) {
  /* the second load only fills in empty records the first one left out; after that nothing moves, and what counts is
     checked on the last of three loads, so a conversion that ran twice would show */
  const first = copy(Q.validateSave(copy(save))), second = copy(Q.validateSave(copy(first))), a = copy(Q.validateSave(copy(second)));
  assert.deepEqual(a, second, name + ': loading again changes nothing'); const back = (save.sailCrew ? 100 : 0) + (save.worldKept && save.worldKept.stalls.willowbrook ? 250 : 0); /* the hired lookout's wages (25 Dec 2026) and what the world events left (28 Dec), given back once */ assert.equal(first.coins, save.coins + back);
  assert.equal(a.rev, Q.SAVE_REV, name + ': carries the revision'); assert.equal(a.coins, save.coins + back, name + ': coins');
  for (const [k, n] of Object.entries(save.xp)) assert.ok(a.xp[k] >= n, `${name}: ${k} XP`);
  const held = s => counts([s.inv, s.bank, Object.fromEntries(Object.values(s.equip || {}).filter(Boolean).map(id => [id, 1]))].reduce((t, bag) => { for (const [k, n] of Object.entries(bag || {})) t[k] = (t[k] || 0) + n; return t; }, {}));
  const was = held(save), now = held(a); for (const k of Object.keys(was)) assert.ok(now[k] >= was[k], `${name}: keeps ${k}`);
  for (const [id, r] of Object.entries(save.q)) if (r.s === 'done') assert.equal(a.q[id].s, 'done', `${name}: ${id} stays done`);
  for (const id of Object.keys(save.projects)) assert.ok(a.projects[id], `${name}: ${id} stays restored`);
  for (const k of ['apron', 'axe']) if (save.fork && save.fork[k]) assert.equal(a.fork[k], true, `${name}: keeps the ${k}`);
  assert.deepEqual(Object.keys(a.houses || {}).sort(), Object.keys(save.houses || {}).sort(), name + ': houses'); assert.equal((a.choices || {}).bl_ledger, (save.choices || {}).bl_ledger, name + ': the ledger choice');
  for (const id of Object.keys(save.research?.done || {})) assert.ok(a.research.done[id], `${name}: ${id} stays studied`); for (const k of ['attune', 'joinery']) if (save[k]) assert.deepEqual(a[k], save[k], `${name}: ${k}`); assert.equal(!!a.research?.notes, !!save.research?.notes, name + ': field notes');
  for (const id of Object.keys(save.decor?.owned || {})) assert.ok(a.decor.owned[id], `${name}: keeps ${id}`); if (save.decor?.rooms?.parlour) assert.deepEqual(a.decor.rooms.parlour, save.decor.rooms.parlour); if (save.research?.active?.length) assert.equal(a.research.active.length, save.research.active.length, name + ': a study in hand stays in hand');
  /* ships and beasts (25 Dec 2026): every ship and beast stays, what was built stays built, and nobody chosen is forgotten */
  for (const [id, o] of Object.entries(save.pets?.owned || {})) assert.equal(a.pets.owned[id].bondXp, o.bondXp, `${name}: ${id} keeps its bond`); if (save.homes) { assert.deepEqual(a.homes.built, save.homes.built); assert.deepEqual(a.homes.pick, save.homes.pick); } if (save.fleet) { assert.deepEqual(a.fleet.r.boat_cog, save.fleet.r.boat_cog); assert.deepEqual(a.fleet.w, save.fleet.w); }
  /* Exploration's map (24 Dec 2026): what was found stays found, and an old finished ruin is that town's quicker way */
  if (save.chart) for (const [t, z] of Object.entries(save.chart.t)) for (const k of ['way', 'goods', 'ruin', 'use']) assert.equal(a.chart.t[t][k], z[k], `${name}: ${t} ${k}`); for (const [t, z] of Object.entries(save.ruins || {})) if (z.stage >= 2) assert.equal(a.chart.t[t].way, Q.placeNeed(t, 'way'), `${name}: ${t}’s shortcut`);
}
/* one enchantment a weapon (26 Dec 2026): a rank follows the handle, the finish and the metal, the higher of two stays and
   the other's 15 runes and gems come back, once */
{ const a = copy(Q.validateSave(copy(SAMPLES.find(h => h.name === 'late, stranded enchantments').save))); assert.deepEqual(a.enchants, { astral_sword: 3, iron_sword: 2, voidsteel_bow: 4, voidsteel_helm: 1 });
  assert.equal(a.bank.rune, 55); assert.equal(a.bank.gem_sapphire, 1); assert.equal(a.bank.gem_emerald, 1); assert.equal(a.bell[0].key, 'enchantkept');
  const b = copy(Q.validateSave(copy(SAMPLES.find(h => h.name === 'late, a finished starmetal sword').save))); assert.equal(b.equip.weapon, 'starmetal_sword__elder__mw3'); assert.deepEqual(b.enchants, { starmetal_sword: 5 }); assert.equal(b.gearInscriptions.length, 1); }
/* a method that was cut leaves its hero on the ordinary one, not without one */
{ Q.S = Q.validateSave(copy(SAMPLES.find(h => h.name === 'combat 50, cut methods').save)); for (const sk of ['carpentry', 'research']) assert.equal(Q.depthMethod(sk).id, 'standard', sk); }

/* 2, in the browser's storage */
{ const store = new Map(), text = JSON.stringify(SAMPLES.find(h => h.name === 'mid-game').save); store.set(KEY, text);
  const q = loadPage(pages, null, { store }).ctx.DQ; assert.equal(store.get(KEPT), undefined, 'nothing is kept before a save is opened');
  assert.ok(q.load()); assert.equal(q.S.name, 'Sample mid-game'); const kept = JSON.parse(store.get(KEPT)); assert.equal(kept.length, 1); assert.equal(kept[0].data, text, 'the untouched text'); assert.equal(kept[0].name, 'Sample mid-game'); assert.equal(kept[0].rev, 0); assert.ok(kept[0].hero > 10);
  assert.equal(store.get(KEY), text, 'opening alone writes nothing over the save'); assert.ok(q.save()); assert.equal(JSON.parse(store.get(KEY)).rev, q.SAVE_REV);
  for (let i = 0; i < 6; i++) assert.ok(q.backup('auto')); const list = copy(q.backups()); assert.equal(list.length, 4, 'three rolling and the kept one'); assert.equal(list.filter(b => b.reason === 'before update').length, 1);
  assert.ok(q.load()); assert.equal(JSON.parse(store.get(KEPT)).length, 1, 'today’s revision is not kept again');
  q.S.coins = 5; q.save(); const i = q.backups().findIndex(b => b.reason === 'before update'); assert.ok(q.restoreBackup(i)); assert.equal(q.S.coins, 184000, 'going back to it brings the hero back');
  for (const n of [7, 8, 9]) { store.set(KEY, JSON.stringify({ ...JSON.parse(text), rev: 0, coins: n })); const q2 = loadPage(pages, null, { store }).ctx.DQ; assert.ok(q2.load()); }
  const two = JSON.parse(store.get(KEPT)); assert.deepEqual(two.map(b => JSON.parse(b.data).coins), [9, 8], 'the newest two');
  /* an update that cannot read an older save still keeps it */
  const bad = JSON.stringify({ ...JSON.parse(text), rev: 0, town: 'nowhere', coins: 11 }); store.set(KEY, bad); store.delete(PREV); const q3 = loadPage(pages, null, { store }).ctx.DQ; assert.equal(q3.load(), false); assert.equal(JSON.parse(store.get(KEPT))[0].data, bad); }

/* 3, with the desktop's own files */
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'idlewick-safety-'));
try {
  const files = new SaveStore(root, 'local'), open = () => loadPage(pages, null, { desktop: files }).ctx.DQ;
  let q = open(); q.S = q.validateSave(copy(SAMPLES.find(h => h.name === 'combat 30, chose Ilsa').save)); assert.ok(q.save()); q.S.coins = 777; assert.ok(q.save());
  assert.equal(JSON.parse(fs.readFileSync(files.file(PREV), 'utf8')).coins, 12000, 'the save before the last one is on disk'); assert.equal(path.basename(files.file(PREV)), 'previous.json');
  for (const broken of ['broken JSON', '', '{"v":2}']) { fs.writeFileSync(files.file(KEY), broken); q = open(); assert.ok(q.hasSave()); assert.ok(q.load(), 'recovers from ' + broken); assert.equal(q.S.coins, 12000); assert.match(q.saveHealth, /previous/); }
  fs.writeFileSync(files.file(KEY), 'broken JSON'); q = open(); assert.ok(q.load()); q.S.coins = 900; assert.ok(q.save()); assert.equal(JSON.parse(files.getItem(KEY)).coins, 900); assert.equal(JSON.parse(files.getItem(PREV)).coins, 12000, 'the damaged file never replaces the good one');
  assert.throws(() => files.setItem(PREV, '{"bad":true}')); assert.throws(() => files.setItem(KEPT, '{}'));
  q.eraseSave(); assert.equal(files.getItem(KEY), null); assert.equal(files.getItem(PREV), null, 'starting over leaves no recovery copy behind');
} finally { fs.rmSync(root, { recursive: true, force: true }); }

/* 4 */
{ const store = new Map([[KEY, JSON.stringify(SAMPLES[2].save)]]), bridge = { getItem: k => store.get(k) ?? null, setItem: (k, v) => { if (k !== KEY) throw Error('disk full'); store.set(k, v); }, removeItem: k => store.delete(k) };
  const q = loadPage(pages, null, { desktop: bridge }).ctx.DQ; assert.ok(q.load()); q.S.coins = 42; assert.ok(q.save(), 'the save itself still goes through'); assert.equal(JSON.parse(store.get(KEY)).coins, 42); }
/* ten towns and people were renamed (owner, 23 Dec 2026): the words an older save kept follow, what a player typed stays */
{ const old = Q.newState('Wren of Skyreach'); delete old.rev; old.depth = Object.assign({}, old.depth, { orders: { cooking: { giver: 'Elder Wren', type: 'make', n: 5, what: 'dishes', coins: 10 } } });
  old.bell = [{ t: 1, kind: 'quest', key: 'x', title: 'Skyreach’s bell', text: 'Magmasmith Kael in Emberfall Citadel has work', icon: '', col: '', silent: true }];
  const a = Q.validateSave(JSON.parse(JSON.stringify(old))); assert.equal(a.name, 'Wren of Skyreach'); assert.equal(a.bell[0].title, 'Highstairs’ bell'); assert.equal(a.bell[0].text, 'Dob the smith in Smeltham has work');
  if (a.depth.orders && a.depth.orders.cooking) assert.equal(a.depth.orders.cooking.giver, 'Elder Peg'); }
console.log(`save-safety: ${SAMPLES.length} sample heroes keep everything, the save from before an update is kept, the desktop recovers; ok`);
