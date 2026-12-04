/* Spot events you choose (owner, 4 Dec 2026; js/depth.js):
   1  the chance is 1 in 400, climbs after 400 actions without an event and is certain by 800; the count is saved
   2  a player who is there gets three answers and nothing is paid until one is given: Take it (the event as
      rolled), Risk it (twice the event or nothing, one more rare roll), Leave it (no goods, skill XP)
   3  left for 60 seconds of game time, or moved away from, it is Take it
   4  away (the offline run), it is Take it at once and Welcome Back names it; nothing in a forecast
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
      /* there: it waits */
      let ev = start(); const oil0 = held('fish_oil'); out.pending = [ev.pending, ev.askUntil - S.gameTime, held('fish_oil') - oil0];
      DQ.go('fishing'); await new Promise(r => setTimeout(r, 300)); DQ.ui.render(false); out.buttons = [...document.querySelectorAll('.dp-ask [data-do="dpevent"]')].map(b => b.textContent + ':' + b.dataset.a).join();
      out.take = [DQ.depthEventChoose('take'), Z().event.left, Z().event.pending, held('fish_oil') - oil0, DQ.depthEventChoose('risk')];
      /* risk it: won, then lost */
      const ch0 = DQ.chance; ev = start(); let o = held('fish_oil'); DQ.chance = () => true; DQ.depthEventChoose('risk'); out.riskWon = [Z().event && Z().event.left, held('fish_oil') - o];
      ev = start(); o = held('fish_oil'); DQ.chance = () => false; DQ.depthEventChoose('risk'); out.riskLost = [Z().event, held('fish_oil') - o]; DQ.chance = ch0;
      /* leave it */
      ev = start(); o = held('fish_oil'); const x0 = S.xp.fishing; DQ.depthEventChoose('leave'); out.leave = [Z().event, held('fish_oil') - o, S.xp.fishing - x0 > 0];
      /* a minute passes */
      ev = start(); o = held('fish_oil'); S.gameTime += D.DEPTH_EVENT_ASK + 1; DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.timeout = [Z().event && Z().event.pending, held('fish_oil') - o, Z().event && Z().event.left <= D.DEPTH_EVENT_LEN];
      /* the count */
      Z().event = null; Z().evCount = 0; DQ.chance = () => false; for (let i = 0; i < 5; i++) DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.count = Z().evCount; DQ.chance = ch0;
      Z().evCount = D.DEPTH_EVENT_SURE - 1; DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); out.sure = [!!Z().event, Z().evCount];
      /* away: taken at once, named */
      Z().event = null; DQ.sim = { on: true, xp: {}, items: {}, coins: 0, kills: 0, levels: [], notes: [] }; o = held('fish_oil'); DQ.depthStartEvent('fishing', key, 10); DQ.sim.on = false; const sim = DQ.sim; out.away = [Z().event && !Z().event.pending, (sim.spotEvents || []).length];
      out.welcome = /while you were away/.test(DQ.ui.welcomeBody ? (() => { try { return DQ.ui.welcomeBody(Object.assign({ xp: {}, items: {}, coins: 0, kills: 0, levels: [], notes: [], ms: 60000, real: 60000, stops: [], restocked: [], activities: {} }, { spotEvents: sim.spotEvents }), 60000); } catch (e) { return 'ERR ' + e.message; } })() : '');
      /* a forecast changes nothing */
      Z().event = null; Z().evCount = 3; DQ.forecasting = true; DQ.depthCycle({ kind: 'fish', id: 'shrimp' }, 1, { key, sk: 'fishing' }); DQ.forecasting = false; out.forecast = [Z().event, Z().evCount];
      return out; });
    assert.deepEqual(r.chance, [1 / 400, 1 / 400, true, true, 1]);
    assert.deepEqual(r.pending, [true, 60000, 0], 'the event waits and pays nothing yet'); assert.equal(r.buttons, 'Take it:take,Risk it:risk,Leave it:leave');
    assert.deepEqual(r.take, [true, 6, false, 1, false]); assert.deepEqual(r.riskWon, [12, 2]); assert.deepEqual(r.riskLost, [null, 0]); assert.deepEqual(r.leave, [null, 0, true]);
    assert.deepEqual(r.timeout, [false, 1, true], 'a minute on, it is taken'); assert.equal(r.count, 5); assert.deepEqual(r.sure, [true, 0]);
    assert.deepEqual(r.away, [true, 1]); assert.equal(r.welcome, true, 'Welcome Back names it'); assert.deepEqual(r.forecast, [null, 3]);
    assert.deepEqual(errors, []);
    console.log('spot-events: climbing chance certain by 800; three answers; Take it after a minute and away; ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
