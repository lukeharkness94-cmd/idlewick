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
  assert.ok(p.x >= 0 && p.x + 72 <= 320 && p.y > 150 && p.y <= 240, 'inside the room: ' + JSON.stringify(p)); }
assert.ok(seen.size >= 4 && walks > 10, 'visits the room and walks between: ' + [...seen]);
assert.deepEqual((({ since, dwell, n, ...p }) => p)(H.poseAt('x', 0)), { ...H.STOPS.home, walking: false, frame: 0, stop: 'home' }, 'starts by the fire');
/* idle life: blinks while lingering, never while walking; one fidget per stay by the fire, from the fidget set */
const life = []; for (let t = 0; t < 240; t += .05) { const p = H.poseAt('x', t), l = H.lifeAt('x', t, p); if (p.walking) assert.equal(l.expr, null, 'no faces pulled mid-stride'); life.push([p, l]); }
assert.ok(life.some(([, l]) => l.expr === 'blink'), 'the hero blinks');
assert.ok(life.some(([p, l]) => p.stop === 'home' && H.LIFE.fidgets.includes(l.expr)), 'and fidgets by the fire');
assert.ok(life.every(([p, l]) => !H.LIFE.fidgets.includes(l.expr) || (p.stop === 'home' && p.face === 'front')), 'fidgets only facing the room by the fire');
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
    /* the hero is the hand-drawn 72 x 96 figure (js/pixel_hero_fine.js; 5 Dec 2026, one pixel size: it replaced the
       48 x 64 drawing), 24 x 32 logical, each art pixel a third of the small hero's 3x, at whole page pixels */
    const fine = await p.evaluate(() => { const l = document.querySelector('img.hearth-hero'), k = DQ.hearthPlaceNow().k; const nat = DQ.pixelArt.natOf(l); /* the drawing's logical size: drawn at the layer's own scale (5 Dec 2026), one art pixel a page pixel */
      return { nw: nat[0], nh: nat[1], dev: l.naturalWidth / nat[0], f: +l.dataset.fine, want: Math.max(1, Math.round(DQ.HEARTH_ROOM.heroK * k / 3)), w: parseFloat(l.style.width) }; });
    /* drawn at the detail it is shown (5 Dec 2026, owner: one art pixel per design px everywhere): the 72 x 96 figure at
       the layer's scale, so its natural width is its shown width */
    assert.deepEqual([fine.nw, fine.nh, fine.dev, fine.f, fine.w], [24, 32, 3 * fine.want, fine.want, 72 * fine.want], 'the 72 x 96 hero one art pixel per page px: ' + JSON.stringify(fine));
    /* under Reduce effects: the hero stands still by the fire on the same layer, and the clock lets go */
    const calm = await p.evaluate(async () => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.ui.render(true); await new Promise(r => setTimeout(r, 800));
      const l = document.querySelector('img.hearth-hero'), a = l && l.style.left; await new Promise(r => setTimeout(r, 1500)); return { stop: l && l.dataset.stop, walking: l && l.dataset.walking, still: l && l.style.left === a, active: DQ.hearthWalk.active() }; });
    assert.deepEqual(calm, { stop: 'home', walking: '0', still: true, active: false }, 'nobody walks under Reduce effects');
    assert.deepEqual(errors, []); console.log('PASS hearth walk (Home)');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
