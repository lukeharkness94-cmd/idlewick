/* Work shows its progress (polish stage 9, owner 29 Nov 2026; js/work_progress_rules.js, js/work_progress.js): a tree
   falls after its run of logs and grows back, a rock breaks after its run of ores, a station's piece shows its raw
   ingredient fading as the action runs. Node checks of the rules, then the live scene. Presentation only: the save is
   unchanged and nothing moves under Reduce effects. */
const assert = require('node:assert/strict'), path = require('path');
global.window = global; window.DQ = {};
const P = require(path.join(__dirname, '../js/work_progress_rules.js'));
for (let n = 0; n < 40; n++) { const a = P.fellAt('wood:normal', n), b = P.breakAt('mine:copper', n);
  assert.ok(a >= P.T.fell.min && a <= P.T.fell.max, 'a tree falls within its run: ' + a); assert.ok(b >= P.T.crumble.min && b <= P.T.crumble.max, 'a rock breaks within its run: ' + b); }
assert.equal(P.fellAt('wood:oak', 3), P.fellAt('wood:oak', 3), 'the same tree, the same run (seeded, never Math.random)');
assert.ok(new Set(Array.from({ length: 20 }, (_, n) => P.fellAt('wood:normal', n))).size > 1, 'trees differ');
assert.deepEqual([0, .1, .3, .5, .8, 1].map(f => P.rawShows(f)), [1, 1, .75, .5, .25, 0], 'the raw ingredient fades in four steps');
const D = { ITEMS: { raw_shrimp: { type: 'raw' }, shrimp: { type: 'food' }, bar_bronze: { type: 'resource' }, hammer: { type: 'tool' }, ore_copper: {}, ore_tin: {} } };
assert.equal(P.mainInput({ in: { raw_shrimp: 1 }, out: { shrimp: 1 } }, D), 'raw_shrimp');
assert.equal(P.mainInput({ in: { hammer: 1, bar_bronze: 2 }, out: { bronze_dagger: 1 } }, D), 'bar_bronze', 'a tool is never the ingredient');
assert.equal(P.mainInput({ in: { ore_copper: 1, ore_tin: 1 }, out: { bar_bronze: 1 } }, D), 'ore_copper');
const f0 = P.fallPose(0), f1 = P.fallPose(P.T.fell.fall * .5), fEnd = P.fallPose(P.total.fell + .01);
assert.ok(f0.angle === 0 && f1.angle > 0 && f1.angle < P.T.fell.angle / 2, 'the fall starts slow (it gathers speed)'); assert.equal(fEnd.phase, 'stand', 'and a new tree stands at the end');
assert.equal(P.fallPose(P.T.fell.fall + P.T.fell.settle + .1).phase, 'stump', 'between them, the stump');
assert.equal(P.breakPose(P.total.crumble + .01).phase, 'stand');
console.log('PASS work progress (rules)');

const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { const Q = DQ; Q.S.settings.notify = false; for (let i = 0; i < 12; i++) Q.closeModal(); Q.go('woodcutting'); Q.startAct('wood', 'normal', { quiet: true }); Q.ui.render(true); });
    await p.waitForFunction(() => DQ.workRig.live && DQ.workRig.live.sc && document.querySelector('.activity-scene .scene-target img'), null, { timeout: 8000 });
    /* the fall: exactly at the run, not before (the game itself paused, so only the scene's own yields count) */
    await p.evaluate(() => { DQ.paused = true; });
    const at = await p.evaluate(() => { DQ.workScenes.fake(1); return DQ.workProgress.state().at; });
    const before = await p.evaluate(at => { DQ.workScenes.fake(at - 2); return DQ.workProgress.state(); }, at);
    assert.equal(before.falling, false, 'not yet: ' + JSON.stringify(before));
    const snap = await p.evaluate(() => JSON.stringify(DQ.S.inv) + JSON.stringify(DQ.S.xp));
    await p.evaluate(() => DQ.workScenes.fake(1));
    const mid = await p.waitForFunction(() => { const c = document.querySelector('.scene-target img.wp-fall'); return c && /rotate\((?!0\.00)/.test(c.style.transform) ? c.style.transform : null; }, null, { timeout: 3000 }).then(h => h.jsonValue());
    assert.ok(mid, 'the tree topples');
    await p.waitForFunction(() => /inset/.test((document.querySelector('.scene-target img:not(.wp-fall)') || {}).style.clipPath || ''), null, { timeout: 3000 });
    await p.waitForFunction(() => !document.querySelector('.scene-target img.wp-fall') && !DQ.workProgress.state().falling, null, { timeout: 6000 });
    const after = await p.evaluate(() => ({ s: DQ.workProgress.state(), clip: document.querySelector('.scene-target img').style.clipPath }));
    assert.equal(after.s.tree, 1, 'the next tree'); assert.equal(after.clip, '', 'it stands whole');
    /* the save only gained what the fake yields gave (fake() emits the event, it adds nothing) */
    assert.equal(await p.evaluate(() => JSON.stringify(DQ.S.inv) + JSON.stringify(DQ.S.xp)), snap, 'nothing in the save changes');
    /* under Reduce effects nothing topples */
    const calm = await p.evaluate(async () => { DQ.S.settings.reduceFx = true; DQ.applyCalm && DQ.applyCalm(); document.documentElement.classList.add('calm'); DQ.workScenes.fake(12); await new Promise(r => setTimeout(r, 400)); return { falling: DQ.workProgress.state().falling, copy: !!document.querySelector('.scene-target img.wp-fall') }; });
    assert.deepEqual(calm, { falling: false, copy: false }, 'nothing falls under Reduce effects');
    await p.evaluate(() => { DQ.S.settings.reduceFx = false; document.documentElement.classList.remove('calm'); });
    /* a shrimp on the fire: raw over cooked, fading in steps */
    await p.evaluate(() => { const Q = DQ; Q.paused = false; Q.stopAct(true); for (let i = 0; i < 5; i++) Q.addXp('cooking', 200, { quiet: true }); Q.give('raw_shrimp', 30); Q.go('cooking'); Q.startAct('recipe', 'cook_shrimp', { quiet: true }); Q.ui.render(true); });
    await p.waitForFunction(() => document.querySelector('.scene-target img.wp-raw'), null, { timeout: 6000 });
    const seen = new Set(); for (let i = 0; i < 14; i++) { seen.add(await p.evaluate(() => { const r = document.querySelector('img.wp-raw'); return r && r.dataset.item + '@' + r.style.opacity; })); await p.waitForTimeout(150); }
    const op = [...seen].filter(Boolean); assert.ok(op.every(x => x.startsWith('raw_shrimp@')), 'the raw shrimp: ' + op.join(' '));
    assert.ok(new Set(op).size >= 3, 'it fades in steps across a cook: ' + op.join(' '));
    /* the piece being worked at a bench or slab: drawn on its own layer over the station, stepping as the action runs */
    const runes = await p.evaluate(async () => { const Q = DQ; Q.stopAct(true); Q.S.unlocked.magic = true; for (let i = 0; i < 6; i++) Q.addXp('magic', 300, { quiet: true }); Q.give('ore_copper', 40); Q.give('log_normal', 40);
      Q.ui.tab = Q.ui.tab || {}; Q.ui.tab.magic = 'Runes'; Q.ui.taskChoice.magic = 'craft_runes'; Q.go('magic'); Q.startAct('recipe', 'craft_runes', { quiet: true }); Q.ui.render(true);
      const seen = new Set(); for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 120)); const c = document.querySelector('.activity-scene canvas.work-prog'); if (c) seen.add(c.toDataURL().length); }
      return { layer: !!document.querySelector('.activity-scene canvas.work-prog'), spec: Q.workRig.live && Q.workRig.live.spec.id, looks: seen.size }; });
    assert.equal(runes.spec, 'runes'); assert.ok(runes.layer && runes.looks >= 3, 'the rune is cut stroke by stroke: ' + JSON.stringify(runes));
    assert.deepEqual(errors, []); console.log('PASS work progress (live scene)');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
