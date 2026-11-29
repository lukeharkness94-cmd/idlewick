/* The hero lives in their room (polish stage 9, owner 29 Nov 2026: "have our character move around in their house -
   rather than standing there awkwardly"; js/hearth_walk.js). Node checks of the plan, then Home's hearth: the hero has
   a layer of their own that walks between stops and lingers at each, the room's hotspots stay where they were, and
   under Reduce effects the hero stands by the fire as before. */
const assert = require('node:assert/strict'), path = require('path');
global.window = global; window.DQ = {};
require(path.join(__dirname, '../js/work_progress_rules.js')); require(path.join(__dirname, '../js/hearth_walk.js'));
const H = window.DQ.HEARTH_WALK;
let prev = 'home'; for (let n = 0; n < 60; n++) { const s = H.stopAt('x', n, prev); assert.ok(s in H.STOPS); assert.notEqual(s, prev, 'never the same stop twice in a row'); if (n % 4 === 3) assert.equal(s, 'home', 'home every fourth stop'); prev = s; }
const seen = new Set(); let walks = 0; for (let t = 0; t < 240; t += .25) { const p = H.poseAt('x', t); seen.add(p.stop); if (p.walking) { walks++; assert.ok(p.frame >= 0 && p.frame < 4); }
  assert.ok(p.x >= 0 && p.x + 48 <= 320 && p.y > 150 && p.y <= 240, 'inside the room: ' + JSON.stringify(p)); }
assert.ok(seen.size >= 4 && walks > 10, 'visits the room and walks between: ' + [...seen]);
assert.deepEqual(H.poseAt('x', 0), { ...H.STOPS.home, walking: false, frame: 0, stop: 'home' }, 'starts by the fire');
console.log('PASS hearth walk (plan)');

const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => localStorage.setItem('idlewick.hearth', '1'));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { DQ.S.settings.notify = false; DQ.S.settings.homeView = 'hearth'; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.go('home'); DQ.ui.render(true); });
    await p.waitForFunction(() => document.querySelector('.home-scene .hearth img.hearth-hero'), null, { timeout: 10000 });
    const spots0 = await p.evaluate(() => [...document.querySelectorAll('.hearth-spot')].map(b => b.dataset.spot + '@' + b.style.left + ',' + b.style.top).join('|'));
    const hero = await p.evaluate(() => { const l = document.querySelector('img.hearth-hero'), cs = getComputedStyle(l); return { pe: cs.pointerEvents, src: !!l.getAttribute('src'), stop: l.dataset.stop }; });
    assert.deepEqual(hero, { pe: 'none', src: true, stop: 'home' }, 'the hero by the fire, on a layer that takes no clicks');
    /* time in the room runs on: the walker's clock is the page's own, so move it on through its plan */
    const moved = await p.evaluate(async () => { const out = new Set(); const t0 = performance.now(); const real = performance.now.bind(performance); let skew = 0; performance.now = () => real() + skew;
      for (let i = 0; i < 60; i++) { skew += 2000; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const l = document.querySelector('img.hearth-hero'); out.add(l.dataset.stop + (l.dataset.walking === '1' ? ':walk' : '')); }
      performance.now = real; return [...out]; });
    assert.ok(moved.some(s => s.endsWith(':walk')) && new Set(moved.map(s => s.split(':')[0])).size >= 3, 'the hero walks about the room: ' + moved.join(' '));
    const spots1 = await p.evaluate(() => [...document.querySelectorAll('.hearth-spot')].map(b => b.dataset.spot + '@' + b.style.left + ',' + b.style.top).join('|'));
    assert.equal(spots1, spots0, 'the room\'s hotspots stay where they were');
    /* under Reduce effects: no layer, the hero drawn by the fire */
    const calm = await p.evaluate(async () => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.ui.render(true); await new Promise(r => setTimeout(r, 800)); return { layer: !!document.querySelector('img.hearth-hero'), active: DQ.hearthWalk.active() }; });
    assert.deepEqual(calm, { layer: false, active: false }, 'nobody walks under Reduce effects');
    assert.deepEqual(errors, []); console.log('PASS hearth walk (Home)');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
