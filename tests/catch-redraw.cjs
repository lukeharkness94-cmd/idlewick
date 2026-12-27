/* The catch animation survives a redraw (owner, 26 Nov 2026: "the animations of the fish being caught are chopped
   sometimes"): a scene redrawn 200 ms after a catch still shows the rising catch and the fish's leap, and the
   rising catch stays below the scene's top edge. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    /* The redraw is timed from the catch itself and the leap is read in the same task as the redraw, so a busy
       machine whose timers slip only skips catches that came too late (the leap lasts 600 ms), never fails one. */
    const log = await p.evaluate(async () => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.go('fishing'); DQ.startAct('fish', 'shrimp'); DQ.ui.render(true); const log = [];
      DQ.on('workcycle', () => { const caught = performance.now(); setTimeout(() => { const before = document.querySelector('.activity-scene'), age = performance.now() - caught; DQ.ui.render(true); const after = document.querySelector('.activity-scene');
        const leap = after.querySelector('.scene-target').getAnimations().some(a => a.effect.getTiming().delay < 0 && a.effect.getKeyframes().some(k => k.translate?.includes('-18px')));
        setTimeout(() => { const fx = after.querySelector('.work-result'), top = fx ? fx.getBoundingClientRect().top - after.getBoundingClientRect().top : null;
          log.push({ replaced: before !== after, fly: after.querySelectorAll('.work-result').length, leap, age: Math.round(age), seen: Math.round(performance.now() - caught), top }); }, 60); }, 200); });
      const end = performance.now() + 15000; await new Promise(r => setTimeout(r, 4600));
      while (!log.some(l => l.age < 550) && performance.now() < end) await new Promise(r => setTimeout(r, 250));
      return log; });
    assert.ok(log.length >= 1, 'at least one catch');
    const timely = log.filter(l => l.age < 550);
    assert.ok(timely.length >= 1, 'a redraw came while the leap was still playing: ' + JSON.stringify(log.map(l => l.age)));
    for (const l of timely) assert.ok(l.leap, 'the leap carried on: ' + JSON.stringify(log));
    for (const l of log) { assert.ok(l.replaced, 'the scene was redrawn'); assert.ok(l.top === null || l.top >= 0, 'inside the scene'); }
    /* the catch rises for 850 ms: judged only where it was looked for inside that time (a loaded machine's timers can slip past it; 27 Dec 2026) */
    const rising = log.filter(l => l.seen < 800);
    for (const l of rising) { assert.ok(l.fly >= 1, 'the rising catch carried on (a slow machine can have the next one rising too): ' + JSON.stringify(l)); assert.ok(l.top >= 0, 'inside the scene'); }
    assert.ok(rising.length >= 1 || timely.length === 0, 'a timely redraw was looked at while its catch rose: ' + JSON.stringify(log));
    assert.deepEqual(errors, []);
    console.log('PASS catch animation survives a redraw and stays inside the scene');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
