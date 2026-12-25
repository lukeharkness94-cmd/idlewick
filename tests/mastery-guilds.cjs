/* The level-99 guilds (rewritten 21 Dec 2026, docs/guilds-99.md): joining asks for the skill's best content, the
   specialist trial for a late system; joining counts everything ever done, the specialist trial only what comes after
   (owner, 22 Dec 2026, programme step 4: "All of it, to join"); Defence and Health share the Old fighter's guild; Athleticism has Coach Marro's; older saves keep what they earned. Loads every script in index.html. */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { harness } = require('./engine-harness.cjs');
const ROOT = path.join(__dirname, '..');
const NAMES = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/src="js\/([^"]+)\.js/g)].map(m => m[1]);
const CORE = new Set(['util', 'data', 'data2', 'data3', 'economy', 'state', 'audio', 'engine', 'systems', 'plan', 'meta', 'mastery', 'research', 'journey', 'onboarding']);
const make = () => { const h = harness(); for (const n of NAMES) if (!CORE.has(n)) { try { h.load(n); } catch (e) { /* drawing-only scripts need a page */ } }
  /* the page's notices and dock need a window; the rules under test do not */
  const q = h.q; q.notify = q.toast = q.sfx = q.pulse = () => {}; q.ui.renderDock = q.ui.renderHud = () => {}; return h; };
const top = q => { const D = q.data; for (const s of D.SKILLS) { q.S.xp[s.id] = D.XPF[99]; q.S.unlocked[s.id] = true; } for (const t of D.TOWNS) q.S.towns[t.id] = { visited: true, boss: true }; q.fxDirty && q.fxDirty(); };
let tests = 0; const test = (label, f) => { f(); tests++; console.log('PASS ' + label); };

test('21 guilds, one a skill, Health folded into the Old fighter and Athleticism added, every objective real', () => {
  const { q } = make(), D = q.data, G = D.MASTERY_GUILDS;
  assert.equal(Object.keys(G).length, 21);
  assert.ok(!G.hitpoints, 'Health has no guild of its own');
  assert.deepEqual([...G.defence.also], ['hitpoints']);
  assert.equal(G.athletics.master, 'Coach Marro');
  assert.ok(q.folkOf('Coach Marro'), 'Coach Marro has a portrait and notes');
  assert.ok(D.FOLK_VOICES.marro, 'and a voice');
  for (const g of Object.values(G)) assert.ok(q.folkOf(g.master), g.master);
  assert.equal(new Set(Object.values(G).map(g => g.title)).size, 21);
  for (const [sk, g] of Object.entries(G)) {
    const a = D.QM[g.init], b = D.QM[g.specialist]; assert.equal(b.req, a.id); assert.equal(a.main, false);
    for (const o of [...a.obj, ...b.obj]) {
      assert.ok(o.n > 0 && o.label, sk);
      const ok = {
        catch: () => D.NODE['fish:' + o.key], chop: () => D.NODE['wood:' + o.key], mine: () => D.NODE['mine:' + o.key], thieve: () => D.NODE['thieve:' + o.key],
        cook: () => Object.values(D.RECIPES).some(r => r.ev === 'cook' && r.out[o.key]), smith: () => Object.values(D.RECIPES).some(r => r.ev === 'smith' && r.out[o.key]),
        craft: () => Object.values(D.RECIPES).some(r => r.ev === 'craft' && r.out[o.key]), carve: () => Object.values(D.RECIPES).some(r => r.ev === 'carve' && r.out[o.key]),
        brew: () => D.POTION_RECIPES.some(r => r.id === o.key) || Object.values(D.RECIPES).some(r => r.ev === 'brew' && r.out[o.key]),
        harvest: () => D.CROP[o.key], sail: () => D.VOYAGE[o.key], kill: () => D.MON[o.key], boss: () => D.MON[o.key], study: () => D.TECH[o.key],
        guildfight: () => o.key.endsWith(':court') && D.SK[o.key.split(':')[0]], prize: () => q.depthSpot(o.key), prizeskill: () => D.SK[o.key],
        masterwork: () => D.RECIPES[o.key], masterworkset: () => D.GUILD_SETS[o.key], masterworkskill: () => D.SK[o.key],
        did: () => o.key.startsWith('recipe:') ? D.RECIPES[o.key.slice(7)] : D.ATH_ROW && D.ATH_ROW[o.key.slice(7)] || true,
        lap: () => D.ATH[o.key.split(':')[0]].rows.some(r => r.id === o.key), parlap: () => D.ATH[o.key.split(':')[0]].rows.some(r => r.id === o.key),
        trapspring: () => D.MON[o.key] || (D.MYTHS || []).some(m => (m.id || m) === o.key), trialtop: () => D.TRIALS[o.key], order: () => D.SK[o.key],
        longdone: () => ['woodcutting', 'mining'].includes(o.key), gproof: () => q.guildProof[o.key]
      }[o.ev];
      assert.ok(!ok || ok(), `${sk}: ${o.ev} ${o.key}`);
      if (!ok) assert.ok(['potfish', 'hybrid', 'generation', 'heisthaul', 'fairkill', 'special', 'enchanttop', 'train', 'pet2'].includes(o.ev), `${sk}: unknown objective ${o.ev}`);
    }
  }
  /* how long each takes: tests/guild-sizing.cjs */
  assert.equal(new Set(Object.values(G).map(g => g.about)).size, 21, 'a line of its own for every guild');
  for (const g of Object.values(G)) assert.ok(g.about.length > 20 && g.about.length <= 110, g.about);
});

test('the Old fighter invites at Defence and Health 99 together; level 98 stays locked', () => {
  const { q } = make(), D = q.data, g = D.MASTERY_GUILDS.defence; top(q);
  q.S.xp.hitpoints = D.XPF[98]; q.fxDirty && q.fxDirty();
  assert.equal(q.guildState('defence'), 'locked'); assert.equal(q.questHidden(D.QM[g.init]), true);
  assert.ok(q.questBlockers(D.QM[g.init]).some(b => /Health level 99/.test(b)));
  q.S.xp.hitpoints = D.XPF[99]; q.fxDirty && q.fxDirty();
  assert.equal(q.guildState('defence'), 'invited'); assert.equal(q.questState(D.QM[g.init]), 'new');
});

test('joining counts everything ever done, shown before accepting; the specialist trial starts at nothing', () => {
  const { q } = make(), D = q.data, G = D.MASTERY_GUILDS; top(q); const F = D.QM[G.fishing.init], C = D.QM[G.melee.init], K = D.QM[G.cooking.init];
  q.S.mast = { 'fish:ghostfin': 640, 'fish:voideel': 5200, 'recipe:cook_ghostfin_supper': 100 };
  q.S.styleWins = { melee: { void_stalker: 90, [D.GUILD_COURT[1]]: 20, goblin: 900 }, ranged: { void_stalker: 5 } };
  assert.equal(q.objProg(F, undefined, 0), 640); assert.equal(q.objProg(F, undefined, 1), 1000, 'never over what is asked'); assert.equal(q.objProg(C, undefined, 0), 110);
  assert.equal(q.S.q[F.id], undefined, 'looking accepts nothing');
  q.startQuest(F.id); assert.deepEqual([...q.S.q[F.id].p], [640, 1000]); assert.equal(q.S.q[F.id].s, 'active');
  q.qev('catch', 'ghostfin', 360); assert.equal(q.S.q[F.id].s, 'ready');
  q.S.styleWins.melee.void_stalker = 400; q.startQuest(C.id); assert.equal(q.S.q[C.id].s, 'ready', 'enough already: straight to the hand-in');
  q.claimQuest(C.id); assert.equal(q.guildState('melee'), 'member');
  q.S.grade = q.S.grade || {}; const M = D.QM[G.melee.specialist]; q.startQuest(M.id); assert.deepEqual([...q.S.q[M.id].p], [0, 0], 'the specialist trial counts from when it is taken on');
  q.startQuest(K.id); assert.equal(q.S.q[K.id].p[0], 70);
  /* a joining quest taken before the rule catches up on load, and never goes down */
  q.S.q[K.id] = { s: 'active', p: [12], g: 2 }; assert.ok(q.importSave(q.exportSave())); assert.equal(q.S.q[K.id].p[0], 70);
  q.S.q[K.id].p[0] = 700; assert.ok(q.importSave(q.exportSave())); assert.equal(q.S.q[K.id].p[0], 700);
});

test('the specialist tasks and the styles keep to their own work: prize fish, pots and court kills by style', () => {
  const { q } = make(), D = q.data, G = D.MASTERY_GUILDS; top(q);
  q.startQuest(G.fishing.init); const st = q.S.q[G.fishing.init];
  assert.equal(st.g, 3); assert.deepEqual([...st.p], [0, 0]); /* 3 since 25 Dec 2026: the trials that count lucky pieces ask for more */
  q.qev('catch', 'ghostfin', 3); assert.equal(st.p[0], 3);
  q.S.q[G.fishing.init] = { s: 'done', p: [700, 700], g: 2 }; q.startQuest(G.fishing.specialist); const sp = q.S.q[G.fishing.specialist];
  q.qev('prize', 'fish:voideel'); q.qev('prize', 'fish:ghostfin'); assert.equal(sp.p[0], 1);
  q.qev('potfish', '*', 5); assert.equal(sp.p[1], 5);
  for (const sk of ['melee', 'ranged', 'magic']) q.startQuest(G[sk].init);
  q.S.equip.weapon = 'staff_normal'; q.qev('kill', 'void_stalker'); q.qev('kill', 'goblin');
  assert.equal(q.S.q[G.magic.init].p[0], 1); assert.equal(q.S.q[G.melee.init].p[0], 0);
});

test('late systems count through their own events: trials, laps under par, hybrids, masterworks, actions', () => {
  const { q } = make(), D = q.data, G = D.MASTERY_GUILDS; top(q);
  const open = sk => { q.S.q[G[sk].init] = { s: 'done', p: [], g: 2 }; q.startQuest(G[sk].specialist); return q.S.q[G[sk].specialist]; };
  assert.equal(open('melee').p.length, 2); q.qev('trialtop', 'ranged'); q.qev('trialtop', 'melee'); assert.equal(q.S.q[G.melee.specialist].p[0], 1);
  const ath = open('athletics'); q.qev('parlap', 'speed:80', 2); q.qev('lap', 'speed:80'); assert.equal(ath.p[0], 2);
  const farm = open('farming'); q.qev('harvest', 'potato'); q.qev('harvest', 'honeyberry'); assert.equal(farm.p[0], 1);
  const smith = open('smithing'); q.qev('masterwork', 'smith_bronze_sword'); q.qev('masterwork', 'smith_astral_legs'); assert.equal(smith.p[0], 1);
  q.mastTick({ kind: 'recipe', id: 'smelt_shared_heat' }); assert.equal(smith.p[1], 1);
  const def = open('defence'); q.qev('special', '*'); assert.equal(def.p[0], 1);
});

test('things to have are read from the save: a matched set, a galleon, a full bond', () => {
  const { q } = make(), D = q.data, G = D.MASTERY_GUILDS; top(q);
  q.S.q[G.crafting.init] = { s: 'done', p: [], g: 2 }; q.startQuest(G.crafting.specialist);
  const C = D.QM[G.crafting.specialist], st = q.S.q[C.id];
  assert.equal(q.objProg(C, st, 1), 0);
  q.S.equip.ring = 'ring_ruby'; q.S.equip.amulet = 'amulet_sapphire'; assert.equal(q.objProg(C, st, 1), 0, 'mixed pieces are not a set');
  q.S.equip.amulet = 'amulet_ruby'; assert.equal(q.objProg(C, st, 1), 1);
  assert.equal(q.guildProof.galleon(), false); q.give('boat_galleon', 1); assert.equal(q.guildProof.galleon(), true);
});

test('older saves: an open quest starts again on the new tasks, a ready one can still be claimed, a Health title stays', () => {
  const { q } = make(), D = q.data, G = D.MASTERY_GUILDS; top(q);
  q.S.q[G.mining.init] = { s: 'active', p: [6, 6, 6] };
  q.S.q[G.woodcutting.init] = { s: 'ready', p: [8, 8] };
  q.S.q.guild_hitpoints_welcome = { s: 'done', p: [40] }; q.S.q.guild_hitpoints_specialist = { s: 'done', p: [120, 6] };
  q.S.title = 'guild:hitpoints';
  assert.ok(q.importSave(q.exportSave()));
  assert.deepEqual([...q.S.q[G.mining.init].p], [0, 0]); assert.equal(q.S.q[G.mining.init].g, 3);
  assert.equal(q.S.q[G.woodcutting.init].s, 'ready');
  q.claimQuest(G.woodcutting.init); assert.equal(q.S.q[G.woodcutting.init].s, 'done');
  assert.equal(q.guildState('hitpoints'), 'specialist'); assert.equal(q.heroTitle(), 'Hale and Hearty');
});

test('titles are earned once; forecasts claim nothing; a failed save rolls a claim back', () => {
  const { q, deny } = make(), D = q.data, g = D.MASTERY_GUILDS.fishing; top(q);
  assert.equal(q.setTitle('guild:fishing'), false);
  q.startQuest(g.init); q.qev('catch', 'ghostfin', 1000); q.qev('catch', 'voideel', 1000);
  assert.equal(q.S.q[g.init].s, 'ready');
  q.forecasting = true; assert.equal(q.claimQuest(g.init), false); q.forecasting = false;
  assert.ok(q.save()); deny(true); assert.equal(q.claimQuest(g.init), false); assert.equal(q.S.q[g.init].s, 'ready'); deny(false);
  q.claimQuest(g.init); assert.equal(q.guildState('fishing'), 'member');
  q.startQuest(g.specialist); q.qev('prize', 'fish:ghostfin', 20); q.qev('potfish', '*', 150); q.claimQuest(g.specialist);
  assert.equal(q.guildState('fishing'), 'specialist'); assert.equal(q.setTitle('guild:fishing'), true); assert.equal(q.heroTitle(), g.title);
});

console.log(tests + ' mastery guild checks passed');
