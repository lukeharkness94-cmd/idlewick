/* Spot events (owner, 4 Dec 2026; 11 Dec 2026: they never ask; js/depth.js):
   1  the chance is 1 in 400, climbs after 400 actions without an event and is certain by 800; the count is saved
   2  an event is taken the moment it starts: double for the next few and, half the time, a by-product or a gem,
      with a small note; nothing waits for an answer and no buttons are shown
   3  an event saved from when they asked is taken on the next action
   4  away (the offline run), it is taken the same way and Welcome Back names it; nothing in a forecast
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/spot-events.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, out = {}, Z = DQ.depthState; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.save = () => true;
      S.xp.fishing = D.XPF[99]; const key = 'fish:shrimp', held = id => DQ.have(id);
      out.chance = [DQ.depthEventChance(1), DQ.depthEventChance(400), DQ.depthEventChance(600) > DQ.depthEventChance(400), DQ.depthEventChance(799) < 1, DQ.depthEventChance(800)];
      const start = () => { Z().event = null; DQ.depthStartEvent('fishing', key, 10); const ev = Z().event; if (ev) ev.gift = 'fish_oil'; return ev; };
      const ch0 = DQ.chance;
      /* there: taken at once */
      const pick0 = DQ.pick, w0 = DQ.weighted; DQ.pick = l => l.includes('fish_oil') ? 'fish_oil' : l[0]; DQ.weighted = () => 'fish_oil';
      let o = held('fish_oil'); Z().event = null; DQ.depthStartEvent('fishing', key, 10); let ev = Z().event;
      DQ.go('fishing'); await new Promise(r => setTimeout(r, 300)); DQ.ui.render(false);
      out.take = [ev.choice, ev.left, !!ev.pending, held('fish_oil') - o, document.querySelectorAll('.dp-ask, [data-do="dpevent"]').length, DQ.depthEventChoose('take')];
      /* it doubles the next actions, then ends */
      const s0 = held('raw_shrimp'); DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.left = Z().event && Z().event.left;
      /* one saved from when events asked */
      Z().event = { sk: 'fishing', key, name: 'A shoal', left: 6, until: S.gameTime + 60000, gift: 'fish_oil', at: Date.now(), xpEach: 10, pending: true, askUntil: S.gameTime + 60000 };
      o = held('fish_oil'); DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.old = [Z().event && Z().event.choice, Z().event && !!Z().event.pending, held('fish_oil') - o];
      DQ.pick = pick0; DQ.weighted = w0;
      /* the count */
      Z().event = null; Z().evCount = 0; DQ.chance = () => false; for (let i = 0; i < 5; i++) DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.count = Z().evCount; DQ.chance = ch0;
      Z().evCount = D.DEPTH_EVENT_SURE - 1; DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.sure = [!!Z().event, Z().evCount];
      /* away: taken at once, named */
      Z().event = null; DQ.sim = { on: true, xp: {}, items: {}, coins: 0, kills: 0, levels: [], notes: [] }; DQ.depthStartEvent('fishing', key, 10); DQ.sim.on = false; const sim = DQ.sim; out.away = [Z().event && Z().event.choice === 'take', (sim.spotEvents || []).length];
      out.welcome = /while you were away/.test(DQ.ui.welcomeBody ? (() => { try { return DQ.ui.welcomeBody(Object.assign({ xp: {}, items: {}, coins: 0, kills: 0, levels: [], notes: [], ms: 60000, real: 60000, stops: [], restocked: [], activities: {} }, { spotEvents: sim.spotEvents }), 60000); } catch (e) { return 'ERR ' + e.message; } })() : '');
      /* a forecast changes nothing */
      Z().event = null; Z().evCount = 3; DQ.forecasting = true; DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); DQ.forecasting = false; out.forecast = [Z().event, Z().evCount];
      return out; });
    assert.deepEqual(r.chance, [1 / 400, 1 / 400, true, true, 1]);
    assert.deepEqual(r.take, ['take', 6, false, 1, 0, false], 'taken at once: double for six, the gift paid, no buttons, nothing left to choose');
    assert.equal(r.left, 5, 'the next catch uses one of the six'); assert.deepEqual(r.old, ['take', false, 1], 'an old waiting event is taken');
    assert.equal(r.count, 5); assert.deepEqual(r.sure, [true, 0]);
    assert.deepEqual(r.away, [true, 1]); assert.equal(r.welcome, true, 'Welcome Back names it'); assert.deepEqual(r.forecast, [null, 3]);
    assert.deepEqual(errors, []);
    console.log('spot-events: climbing chance certain by 800; taken at once with a note, never asks; old waiting ones taken; away named; ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
