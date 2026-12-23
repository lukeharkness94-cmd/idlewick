/* Towns with their own layout, architecture and trade (owner, 13 Dec 2026: "I want them to have unique layouts,
   architecture and specialisms", then "Good, do the other six"; js/town_plans.js, js/town_plan_<town>.js). Every town is
   drawn from its own plan; the old shared painter is gone.
   1 the plans: each town's six sites stand inside the picture, low enough for their signs, clear of each other,
     the house, the bell post, the stairs and every walk; the house is clear of the town's clear ground and bell
   2 each plan keeps its trade's one-off buildings and its own landmark, and its streets are ordinary buildings of many
     kinds (owner, 22 Dec 2026: no town of one house painted again and again; js/town_homes_<town>.js): at least six
     kinds a town (it was one or two), nothing next door to its own kind, no two of a kind that look alike when drawn at
     the same width, no kind more than four times, and none standing on or in front of a site, the house, the bell, a
     lamp's foot, the stairs, a walk or the clear ground, nor over another building
   3 Withy Green keeps the bones the opening plays on (js/intro.js): two walks on rows 162 and 244, the bell post at
     270,166, the house plot and every site where it always stood
   4 on the Village page the walkers keep to the town's walks and move; town life has the town's own animals; the
     bell's button sits on its post; no page errors */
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
          const kinds = new Set((P.plots || []).map(o => o.t).concat([P.house.look.style])), H = P.homes || [], foot = o => [o.x, o.base - 4, o.w, 4], hitBy = [];
          /* what a home covers is what is drawn before it: anything with its feet higher up the picture */
          const sheet = (o, w) => A.atScale(2, () => { const q = A.TOWN_ART.arch[o.t](Object.assign({ v: 0 }, o, { w, lit: true })), c = document.createElement('canvas'); c.width = 260; c.height = 200; c.getContext('2d').drawImage(q.c, 0, 200 - q.c.height); return { h: Math.round(q.base), d: c.getContext('2d').getImageData(0, 0, 260, 200).data }; });
          const drawn = H.map(o => sheet(o, o.w)), full = H.map((o, i) => [o.x, o.base - drawn[i].h + 4, o.w, drawn[i].h - 4]);
          H.forEach((o, i) => { const name = o.t + ' ' + o.x + ',' + o.base;
            if (o.x < 0 || o.x + o.w > 640) hitBy.push(name + ' outside');
            sites.forEach(s => { if (hit(foot(o), [s.X, s.Y, 32, 32]) || (o.base > s.Y + 32 && hit(full[i], [s.X, s.Y, 32, 32]))) hitBy.push(name + ' over ' + s.id); });
            if (hit(foot(o), house) || (o.base > h.y + h.h && hit(full[i], house))) hitBy.push(name + ' over the house'); if (hit(foot(o), bell) || (o.base > B.y + B.h && hit(full[i], bell))) hitBy.push(name + ' over the bell');
            for (const st of P.stairs || []) if (hit(foot(o), [st.x, st.y0, 12, st.y1 - st.y0])) hitBy.push(name + ' on the stairs');
            for (const [lx, ly] of P.lamps || []) if (hit(foot(o), [lx, ly - 2, 3, 2])) hitBy.push(name + ' on a lamp');
            walks.forEach((pl, j) => { if (onWalk(pl, foot(o))) hitBy.push(name + ' on walk ' + j); }); A.townClear(t).forEach((r, j) => { if (hit(foot(o), r)) hitBy.push(name + ' on clear ground ' + j); });
            (P.plots || []).concat(H.slice(i + 1)).forEach(q => { if (q.w && hit(foot(o), foot(q))) hitBy.push(name + ' into ' + q.t + ' ' + q.x); }); });
          /* next door: the next building along the same ground, trade and homes alike, unless the landmark stands between (the Hollow's two palace wings) */
          const row = {}; H.concat(P.plots || []).forEach(o => (row[o.base] = row[o.base] || []).push(o)); const next = []; for (const k in row) row[k].sort((a, b) => a.x - b.x).forEach((o, i, L) => { if (i && L[i - 1].t === o.t && !(P.landmark && P.landmark.x > L[i - 1].x && P.landmark.x < o.x)) next.push(o.t + ' beside ' + o.t + ' at ' + o.x + ',' + k); });
          const twins = []; H.forEach((o, i) => H.slice(i + 1).forEach(q => { if (q.t !== o.t) return; const a = drawn[i].d, b = sheet(q, o.w).d; let n = 0, d = 0; for (let k = 0; k < a.length; k += 4) if (a[k + 3] || b[k + 3]) { n++; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) + Math.abs(a[k + 3] - b[k + 3]) > 60) d++; } if (d / n < .25) twins.push(o.t + ' ' + o.x + ' and ' + q.x + ': ' + Math.round(d / n * 100) + '% apart'); }));
          const count = {}; H.forEach(o => count[o.t] = (count[o.t] || 0) + 1); const homes = { kinds: Object.keys(count).length, most: Math.max(0, ...Object.values(count)), hitBy, next, twins, arch: H.every(o => A.TOWN_ART.arch[o.t]) };
          out[t] = { plan: true, clash, streets: homes, kinds: [...kinds].sort(), arch: [...kinds].every(k => A.TOWN_ART.arch[k]), landmark: P.landmark.kind, metaPaths: JSON.stringify(m.paths) === JSON.stringify(walks),
            homes: m.homes.length, windows: m.windows.length, chimneys: m.chimneys.length, lamps: m.lamps.length, life: m.life, house: !!m.house, sea: !!m.sea };
        } else out[t] = { plan: false, walks: walks.map(pl => pl.map(q => q.join(',')).join(' ')), bell, clear: A.townClear(t).length };
      }
      return out; });
    const TOWNS = ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak', 'gloomfen', 'emberfall', 'skyreach', 'hollow'];
    /* the trade's own buildings; the ordinary ones are counted below */
    const KINDS = { willowbrook: ['bakery', 'mill', 'smithy', 'thatch'], mossbarrow: ['inn', 'jetty', 'seeds'], saltmere: ['chandler', 'hall', 'netloft', 'netshed', 'tavern', 'terrace'], ironpeak: ['brew', 'forge', 'rock'],
      gloomfen: ['apothecary', 'smokehut', 'stilt'], emberfall: ['armoury', 'block', 'forgehall', 'tower'], skyreach: ['pagoda', 'teahouse'], hollow: ['hinn', 'palace', 'ruintower', 'shell'] };
    const LANDMARK = { willowbrook: 'church', mossbarrow: 'windmill', saltmere: 'lighthouse', ironpeak: 'mineportal', gloomfen: 'witchtower', emberfall: 'citadel', skyreach: 'monastery', hollow: 'castle' };
    /* the Hollow is the emptiest: a few great buildings and few lights */
    const MIN = { homes: 10, windows: 12, chimneys: 6, lamps: 4 }, FEW = { hollow: { homes: 6, windows: 6, chimneys: 2, lamps: 4 }, skyreach: { homes: 8, windows: 8, chimneys: 2, lamps: 4 }, emberfall: { homes: 10, windows: 12, chimneys: 3, lamps: 4 } };
    for (const t of TOWNS) { const r = plans[t], m = FEW[t] || MIN;
      assert.ok(r.plan, t + ' has its own plan');
      assert.deepEqual(r.clash, [], t + ': sites, house, bell, stairs and walks keep clear of each other');
      assert.ok(r.arch, t + ': every kind of building it uses is its own drawing ' + r.kinds);
      assert.deepEqual(r.kinds, KINDS[t], t + ': its own kinds of building');
      const s = r.streets; assert.ok(s.kinds >= 6, t + ': at least six kinds of ordinary building, not ' + s.kinds); assert.ok(s.most <= 4, t + ': no kind more than four times'); assert.ok(s.arch, t + ': every kind has its drawing');
      assert.deepEqual(s.hitBy, [], t + ': no home stands on or hides anything you click, or stands in another'); assert.deepEqual(s.next, [], t + ': nothing next door to its own kind'); assert.deepEqual(s.twins, [], t + ': two of a kind are two different buildings');
      assert.equal(r.landmark, LANDMARK[t], t + ': its landmark');
      assert.ok(r.metaPaths, t + ': the scene records its walks for the walkers');
      assert.ok(r.homes >= m.homes && r.windows >= m.windows && r.chimneys >= m.chimneys && r.lamps >= m.lamps && r.house, t + ': the scene records its homes, windows, chimneys, lamps and house ' + JSON.stringify(r)); }
    assert.ok(plans.saltmere.sea, 'Saltmere has its sea');
    assert.equal(plans.saltmere.life.hens, false); assert.ok(plans.saltmere.life.crabs.length && plans.saltmere.life.cats.length);
    assert.equal(plans.ironpeak.life.hens, false); assert.ok(plans.ironpeak.life.goats.length && plans.ironpeak.life.ravens > 0);
    for (const t of ['mossbarrow', 'gloomfen', 'emberfall', 'skyreach', 'hollow']) assert.equal(plans[t].life.hens, false, t + ': no hens');
    assert.ok(!plans.gloomfen.life.dogs && !plans.skyreach.life.dogs, 'no dogs at Mucklefen or Highstairs');
    /* 3: the opening's bones at Withy Green */
    const wb = await p.evaluate(() => { const A = DQ.pixelArt, s = Object.fromEntries(A.siteLayout('willowbrook').map(x => [x.id, [x.X, x.Y]])), h = A.housePlot('willowbrook'), B = A.townBell('willowbrook');
      return { walks: A.townWalks('willowbrook').map(pl => pl.map(q => q.join(',')).join(' ')), bell: [B.x, B.y, B.w, B.h], house: [h.x, h.base], s, roads: 'TOWN_ROADS' in A }; });
    assert.deepEqual(wb.walks, ['4,162 630,162', '4,244 630,244'], 'Withy Green: the walks the opening plays on');
    assert.deepEqual(wb.bell, [270, 166, 16, 24], 'Withy Green: the bell post at the corner of the green');
    assert.deepEqual(wb.house, [146, 228], 'Withy Green: the house plot where it stood');
    assert.deepEqual([wb.s.bell, wb.s.well, wb.s.inn], [[570, 196], [304, 192], [28, 196]], 'Withy Green: the belfry, the well and the inn where they stood');
    assert.equal(wb.roads, false, 'the old shared painter is gone');

    /* 4: the Village page */
    const ANIMALS = { willowbrook: ['chicken', 'duck', 'dog', 'sheep'], mossbarrow: ['goose', 'dog', 'sheep'], saltmere: ['crab', 'cat', 'gull'], ironpeak: ['goat', 'raven'],
      gloomfen: ['frog', 'heron', 'cat'], emberfall: ['dog'], skyreach: ['bee', 'crane', 'goat'], hollow: ['dog', 'raven', 'bat'] };
    for (const t of TOWNS) {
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
      if (t !== 'willowbrook') assert.ok(new Set(a.walkers.concat(c.walkers).map(w => w.y)).size > 2, t + ': walkers use more than two rows');
      const life = await p.evaluate(t => DQ.townLifeLive().find(L => L.town === t).animals.map(x => x.kind), t);
      if (t !== 'willowbrook') assert.ok(!life.includes('chicken'), t + ': no hens ' + life);
      for (const k of ANIMALS[t]) assert.ok(life.includes(k), t + ': ' + k + ' among ' + life);
      if (/gloomfen|skyreach|saltmere|ironpeak/.test(t)) assert.ok(!life.includes('dog'), t + ': no dogs ' + life);
      const bell = await p.evaluate(t => { const img = document.querySelector('.village-scene>img.scene'), btn = document.querySelector('.village-scene .lw-poke-bell'), r = img.getBoundingClientRect(), q = btn.getBoundingClientRect(), nat = DQ.pixelArt.natOf(img);
        return { cx: (q.left + q.width / 2 - r.left) / r.width * nat[0], cy: (q.top + q.height / 2 - r.top) / r.height * nat[1], B: DQ.pixelArt.townBell(t), size: [btn.offsetWidth, btn.offsetHeight] }; }, t); /* page px: the page itself is scaled to the window */
      assert.ok(Math.abs(bell.cx - (bell.B.x + bell.B.w / 2)) < 6 && Math.abs(bell.cy - (bell.B.y + bell.B.h / 2)) < 10, t + ': the bell\'s button sits on its post ' + JSON.stringify(bell));
      assert.ok(bell.size[0] >= 47.5 && bell.size[1] >= 47.5, t + ': a 48 px target ' + bell.size);
    }
    assert.deepEqual(errors, []);
    console.log('PASS town plans: all eight towns from their own plans (sites, house, bell, walks clear), their own trade and landmarks, streets of at least six kinds with no twins and nothing hidden, Withy Green\'s bones kept for the opening, walkers on the walks, the towns\' own animals, the bell on its post');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
