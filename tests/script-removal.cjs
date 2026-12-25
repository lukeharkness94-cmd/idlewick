/* node tests/script-removal.cjs: removing any one non-core script from index.html leaves the fishing and combat maths
   working (review group 23, item 9; 13 Dec 2026).

   "Core" means the files the game cannot fish or fight without at all: the shared helpers (util.js), the base data
   (data.js, data2.js, data3.js), the save (state.js) and the engine that runs actions and fights (engine.js). Every
   other script in index.html only adds to those, so the game must still work with it missing: a hook such as
   DQ.buffMult has a safe default in util.js, and a call site never needs a guard of its own.

   How: index.html's scripts run in a Node vm with a stand-in page (tests/page-harness.cjs), once with all of them and
   once with each non-core script left out. As in a browser, a script that throws while loading (one that builds on
   the missing file) stops itself and the rest load. Each time a fresh hero fishes shrimp for a minute and fights rats
   for two, with Math.random seeded. The test fails when loading or the maths throws, when a number comes
   out NaN or infinite, or when no shrimp is caught or no rat falls. The numbers may differ (a rules file left out
   changes them); only breakage counts.

   KNOWN lists removals that break the maths, each with what it takes down. The 17 measured on 13 Dec 2026 were all
   given safe defaults the same day (util.js and the core files that call the hooks), so it is empty; a removal that
   can only be made safe by a redesign goes here with the reason. The test fails when a new removal breaks the maths
   and when a known one stops breaking it (then take it off the list), so the list stays true.

   With every script present it also checks that each safe default has been replaced by the file that owns it, so the
   defaults change nothing in the real game.

   LOAD_JOBS=N sets the worker count (default 2); ONLY=js/plan.js,js/depth.js checks just those removals. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const CORE = ['js/util.js', 'js/data.js', 'js/data2.js', 'js/data3.js', 'js/state.js', 'js/engine.js'];
const KNOWN = {};
const { FILES, compilePage, loadPage } = require('./page-harness.cjs');
const vm = require('node:vm');
/* the hooks util.js gives a safe default (DQ.fxBase is the shared builder, not a default; DQ.tips is a table) */
const DEFAULTS = ['fx', 'sfx', 'notify', 'checkRule', 'itemBonusHtml', 'techDone', 'beastActive', 'nextEncounter', 'beastVictory', 'abilUnlocked',
  'ability', 'pace', 'typeRules', 'typeMult', 'weakOf', 'fxDirty', 'coinMult', 'extraXp', 'extraSpeed', 'petRoll', 'advanceWorld', 'floatAt', 'pulse', 'flash',
  'toast', 'noteItemGain', 'awayNotes'];

function play(compiled, skip) {
  const { ctx, loadErrors } = loadPage(compiled, skip);
  try {
    const DQ = ctx.DQ, D = DQ.data, S = DQ.S = DQ.newState('Load test'); DQ.paused = false; DQ.fxDirty && DQ.fxDirty();
    const out = {}, blocked = [], how = { quiet: true, onBlocked: m => blocked.push(m) };
    out.fishDur = DQ.durFor('fish', 'shrimp'); out.fishDouble = DQ.dblChance('fishing'); out.fishXpMult = DQ.xpMult('fishing');
    const shrimp0 = DQ.have('raw_shrimp'), fxp0 = S.xp.fishing;
    DQ.startAct('fish', 'shrimp', how); DQ.advanceTime(60000); DQ.stopAct && DQ.stopAct(true);
    out.shrimp = DQ.have('raw_shrimp') - shrimp0; out.fishXp = S.xp.fishing - fxp0;
    S.inv.shrimp = 50; S.settings.autoEat = true; DQ.fxDirty && DQ.fxDirty();
    const ps = DQ.pstats(); out.accuracy = ps.acc; out.maxHit = ps.max; out.interval = DQ.combatInterval();
    const kills0 = (S.beast.kills || {}).rat || 0; DQ.startAct('fight', 'rat', how); DQ.advanceTime(120000); DQ.stopAct && DQ.stopAct(true);
    out.ratKills = ((S.beast.kills || {}).rat || 0) - kills0; out.hp = S.hp;
    const bad = Object.entries(out).filter(([, v]) => typeof v !== 'number' || !Number.isFinite(v)).map(([k, v]) => `${k} is ${v}`);
    if (!(out.shrimp > 0)) bad.push('no shrimp caught'); if (!(out.ratKills > 0)) bad.push('no rat fell');
    if (blocked.length) bad.push('blocked: ' + blocked.join('; '));
    return bad.length ? { error: bad.join(', '), out, loadErrors } : { out, loadErrors };
  } catch (e) { return { error: 'the maths threw: ' + String(e.stack || e.message).split('\n').slice(0, 3).join(' | '), loadErrors }; }
}

const compile = compilePage;

if (!isMainThread) {
  const compiled = compile();
  for (const skip of workerData.skips) parentPort.postMessage({ skip, ...play(compiled, skip) });
  parentPort.close();
} else (async () => {
  for (const c of CORE) assert.ok(FILES.includes(c), c + ' is in index.html');
  const base = play(compile(), null);
  assert.deepEqual(base.loadErrors, [], 'every script loads in the stand-in page');
  assert.equal(base.error, undefined, 'the whole game: ' + base.error);
  console.log('PASS with every script: ' + JSON.stringify(base.out));
  /* with every script present each safe default in util.js, ui_core.js and pixelart.js has been replaced by the file
     that owns it, so the defaults change nothing in the real game (a reference check: a default still in place would
     mean its owner stopped defining it) */
  { const compiled = compile(), at = f => compiled.findIndex(([n]) => n === f);
    compiled.splice(at('js/util.js') + 1, 0, ['snap util', new vm.Script('DQ.__d = Object.assign({}, DQ)')]);
    compiled.splice(at('js/ui_core.js') + 1, 0, ['snap ui', new vm.Script('DQ.__u = Object.assign({}, DQ.ui)')]);
    compiled.splice(at('js/pixelart.js') + 1, 0, ['snap art', new vm.Script('DQ.__a = Object.assign({}, DQ.pixelArt)')]);
    const { ctx } = loadPage(compiled, null), DQ = ctx.DQ;
    const still = [...DEFAULTS.map(k => DQ[k] === DQ.__d[k] && 'DQ.' + k), ...['renderRail', 'afterImpact'].map(k => DQ.ui[k] === DQ.__u[k] && 'UI.' + k),
      DQ.pixelArt.iconUrl === DQ.__a.iconUrl && 'A.iconUrl'].filter(Boolean);
    assert.deepEqual(still, [], 'every safe default is replaced when its owner loads');
    console.log(`PASS with every script, all ${DEFAULTS.length + 3} safe defaults are replaced by their owners`); }
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  const skips = FILES.filter(f => !CORE.includes(f) && (!only.length || only.includes(f)));
  const jobs = Math.max(1, Math.min(+process.env.LOAD_JOBS || 2, skips.length));
  const failures = [], fixed = new Set(Object.keys(KNOWN).filter(f => skips.includes(f)));
  await Promise.all(Array.from({ length: jobs }, (_, j) => new Promise((resolve, reject) => {
    const w = new Worker(__filename, { workerData: { skips: skips.filter((_, i) => i % jobs === j) } });
    w.on('message', r => { if (!r.error) return; if (KNOWN[r.skip]) fixed.delete(r.skip); else failures.push(`${r.skip}: ${r.error}`); });
    w.on('error', reject); w.on('exit', resolve); })));
  assert.deepEqual(failures, [], 'removing one script broke the maths');
  assert.deepEqual([...fixed], [], 'these removals no longer break the maths: take them off KNOWN');
  const known = Object.keys(KNOWN).filter(f => skips.includes(f)).length;
  console.log(`PASS removing any one of ${skips.length - known} non-core scripts leaves fishing and combat working; ${known} known dependencies still break it (core: ${CORE.map(f => path.basename(f)).join(', ')})`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
