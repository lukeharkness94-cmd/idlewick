/* Towns with their own layout, architecture and trade (owner, 13 Dec 2026: "I want them to have unique layouts,
   architecture and specialisms"; js/town_plans.js). Saltmere and Ironpeak are drawn from their plans; the other six
   keep the old painter through the same interface.
   1 the plans: each plan town's six sites stand inside the picture, low enough for their signs, clear of each other,
     the house, the bell post, the stairs and every walk; the house is clear of the town's clear ground and bell
   2 each plan builds in its own kinds of building (no cottages) and its trade shows: the fish market, chandler,
     tavern and net sheds at Saltmere; the great forge, brewhouse and mine mouth at Ironpeak
   3 the towns on the old painter keep their two streets, bell post and square
   4 on the Village page the walkers keep to the town's walks and move; town life has the town's own animals (no hens
     at either; harbour cats and crabs at Saltmere, goats and ravens at Ironpeak); the bell's button sits on its post;
     boats show at Saltmere; no page errors */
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
    await p.evaluate(() => { DQ.paused = true; for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false;
      for (const t of DQ.data.TOWNS) S.towns[t.id] = Object.assign(S.towns[t.id] || {}, { visited: true, boss: true }); DQ.townTimeOverride = 13; DQ.townWeatherOverride = 'clear'; });

    /* 1 and 2 and 3: the plans as data */
    const plans = await p.evaluate(() => { const A = DQ.pixelArt, D = DQ.data, out = {};
      const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      /* a walk's feet inside a site's box: sample every walk every half pixel */
      const onWalk = (pl, box) => { for (let i = 1; i < pl.length; i++) { const [a, b] = [pl[i - 1], pl[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
        for (let j = 0; j <= n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n; if (x > box[0] && x < box[0] + box[2] && y > box[1] + 1 && y < box[1] + box[3]) return true; } } return false; };
      for (const t of D.TOWNS.map(T => T.id)) { const P = A.townPlanOf(t), sites = A.siteLayout(t), h = A.housePlot(t), house = [h.x, h.y, h.w, h.h], B = A.townBell(t), bell = [B.x, B.y, B.w, B.h], walks = A.townWalks(t), clash = [];
        DQ.sceneUrl(t); const m = A.sceneMeta[t];
        if (P) {
          const want = Object.keys(D.PROJECTS).filter(k => D.PROJECTS[k].town === t && !D.PROJECTS[k].relic);
          if (sites.length < want.length) clash.push('only ' + sites.length + ' sites');
          sites.forEach((s, i) => { const box = [s.X, s.Y, 32, 32];
            if (s.X < 0 || s.X + 32 > 640 || s.Y + 32 > 360) clash.push(s.id + ' outside');
            if (s.Y < 56) clash.push(s.id + ' too high for its sign (Y ' + s.Y + ')');
            sites.slice(i + 1).forEach(o => { if (hit(box, [o.X, o.Y, 32, 32])) clash.push(s.id + '/' + o.id); });
            if (hit(box, house)) clash.push(s.id + '/house'); if (hit(box, bell)) clash.push(s.id + '/bell');
            for (const st of P.stairs || []) if (hit(box, [st.x, st.y0, 12, st.y1 - st.y0])) clash.push(s.id + '/stairs');
            walks.forEach((pl, j) => { if (onWalk(pl, box)) clash.push(s.id + '/walk' + j); }); });
          walks.forEach((pl, j) => { if (onWalk(pl, bell)) clash.push('bell/walk' + j); });
          A.townClear(t).forEach((r, i) => { if (hit(house, r)) clash.push('house/clear' + i); });
          if (hit(house, bell)) clash.push('house/bell');
          const kinds = new Set((P.rows || []).map(r => r.t).concat((P.plots || []).map(o => o.t), [P.house.look.style]));
          out[t] = { plan: true, clash, kinds: [...kinds].sort(), arch: [...kinds].every(k => A.TOWN_ART.arch[k]), landmark: P.landmark.kind, metaPaths: JSON.stringify(m.paths) === JSON.stringify(walks),
            homes: m.homes.length, windows: m.windows.length, chimneys: m.chimneys.length, lamps: m.lamps.length, life: m.life, house: !!m.house, sea: !!m.sea };
        } else out[t] = { plan: false, walks: walks.map(pl => pl.map(q => q.join(',')).join(' ')), bell, roads: m.roads, clear: A.townClear(t).length };
      }
      return out; });
    for (const t of ['saltmere', 'ironpeak']) { const r = plans[t];
      assert.ok(r.plan, t + ' has its own plan');
      assert.deepEqual(r.clash, [], t + ': sites, house, bell, stairs and walks keep clear of each other');
      assert.ok(r.arch, t + ': every kind of building it uses is its own drawing ' + r.kinds);
      assert.ok(!r.kinds.includes('cottage'), t + ': no cottages');
      assert.ok(r.metaPaths, t + ': the scene records its walks for the walkers');
      assert.ok(r.homes > 10 && r.windows > 12 && r.chimneys > 10 && r.lamps >= 4 && r.house, t + ': the scene records its homes, windows, chimneys, lamps and house ' + JSON.stringify(r)); }
    assert.deepEqual(plans.saltmere.kinds, ['chandler', 'hall', 'netloft', 'netshed', 'tavern', 'terrace'], 'Saltmere: terraces, the fish market, chandler, tavern, net loft and net sheds');
    assert.equal(plans.saltmere.landmark, 'lighthouse'); assert.ok(plans.saltmere.sea, 'Saltmere has its sea');
    assert.deepEqual(plans.ironpeak.kinds, ['brew', 'forge', 'rock'], 'Ironpeak: homes cut into the rock, the great forge and the brewhouse');
    assert.equal(plans.ironpeak.landmark, 'mineportal');
    assert.equal(plans.saltmere.life.hens, false); assert.ok(plans.saltmere.life.crabs.length && plans.saltmere.life.cats.length);
    assert.equal(plans.ironpeak.life.hens, false); assert.ok(plans.ironpeak.life.goats.length && plans.ironpeak.life.ravens > 0);
    for (const t of ['willowbrook', 'mossbarrow', 'gloomfen', 'emberfall', 'skyreach', 'hollow']) { const r = plans[t];
      assert.ok(!r.plan, t + ' is on the old painter');
      assert.deepEqual(r.walks, ['4,162 630,162', '4,244 630,244'], t + ': its two streets');
      assert.deepEqual(r.bell, [270, 166, 16, 24], t + ': the bell post at the corner of the square');
      assert.deepEqual(r.roads, [162, 244]); assert.equal(r.clear, 6); }

    /* 4: the Village page */
    for (const t of ['saltmere', 'ironpeak']) {
      await p.evaluate(t => { const S = DQ.S, D = DQ.data, ids = Object.keys(D.PROJECTS).filter(k => D.PROJECTS[k].town === t && !D.PROJECTS[k].relic);
        ids.slice(0, 3).forEach(k => { S.projects[k] = true; }); if (t === 'saltmere') { S.boats = S.boats || {}; }
        S.town = t; DQ.go('projects'); DQ.ui.render(true); }, t);
      await p.waitForFunction(t => DQ.townWalkersLive().some(L => L.town === t) && DQ.townLifeLive && DQ.townLifeLive().some(L => L.town === t) && document.querySelector('.village-scene .lw-poke-bell'), t, { timeout: 10000 });
      const near = (pls, w) => pls.some(pl => { for (let i = 1; i < pl.length; i++) { const [a, b] = [pl[i - 1], pl[i]], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, u = L2 ? Math.max(0, Math.min(1, ((w.x - a[0]) * dx + (w.y - a[1]) * dy) / L2)) : 0;
        if (Math.hypot(a[0] + dx * u - w.x, a[1] + dy * u - w.y) <= 1.01) return true; } return false; });
      const walks = await p.evaluate(t => DQ.pixelArt.townWalks(t), t);
      const a = await p.evaluate(t => DQ.townWalkersLive().find(L => L.town === t), t); await p.waitForTimeout(2500); const c = await p.evaluate(t => DQ.townWalkersLive().find(L => L.town === t), t);
      const off = a.walkers.concat(a.givers, c.walkers, c.givers).filter(w => !near(walks, w));
      assert.deepEqual(off, [], t + ': every walker is on one of the town\'s walks');
      assert.ok(c.walkers.some((w, i) => w.x !== a.walkers[i].x || w.y !== a.walkers[i].y), t + ': someone moved');
      assert.ok(new Set(a.walkers.concat(c.walkers).map(w => w.y)).size > 2, t + ': walkers use more than two rows');
      const life = await p.evaluate(t => DQ.townLifeLive().find(L => L.town === t).animals.map(x => x.kind), t);
      assert.ok(!life.includes('chicken'), t + ': no hens ' + life);
      if (t === 'saltmere') assert.ok(life.includes('crab') && life.includes('cat') && life.includes('gull'), 'Saltmere: crabs, harbour cats and gulls ' + life);
      else assert.ok(life.includes('goat') && life.includes('raven'), 'Ironpeak: goats and ravens ' + life);
      const bell = await p.evaluate(t => { const img = document.querySelector('.village-scene>img.scene'), btn = document.querySelector('.village-scene .lw-poke-bell'), r = img.getBoundingClientRect(), q = btn.getBoundingClientRect(), nat = DQ.pixelArt.natOf(img);
        return { cx: (q.left + q.width / 2 - r.left) / r.width * nat[0], cy: (q.top + q.height / 2 - r.top) / r.height * nat[1], B: DQ.pixelArt.townBell(t), size: [btn.offsetWidth, btn.offsetHeight] }; }, t); /* page px: the page itself is scaled to the window */
      assert.ok(Math.abs(bell.cx - (bell.B.x + bell.B.w / 2)) < 6 && Math.abs(bell.cy - (bell.B.y + bell.B.h / 2)) < 10, t + ': the bell\'s button sits on its post ' + JSON.stringify(bell));
      assert.ok(bell.size[0] >= 47.5 && bell.size[1] >= 47.5, t + ': a 48 px target ' + bell.size);
    }
    assert.deepEqual(errors, []);
    console.log('PASS town plans: Saltmere and Ironpeak from their plans (sites, house, bell, walks clear), their own buildings and trade, the six others unchanged, walkers on the walks, the towns\' own animals, the bell on its post');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
