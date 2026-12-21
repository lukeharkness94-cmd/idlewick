/* Town improvements (owner, 21 Dec 2026, polish sweep decision 23; js/town_improve.js, js/town_imp_art.js): once every
   building in a town is restored, five improvements, each bought once with coins and materials, spent and saved
   together or not at all; +1% XP to every skill a finished one while you are in that town, paused while a building
   there is damaged; about 10M coins across the eight towns. The scene changes with each, the fountain and roof stand
   clear of the sites, house plot, landmark and bell; the Town projects page shows the row and the card. Old saves load;
   forecasts change nothing.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/town-improve.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, T = D.TOWN_IMPROVE, A = DQ.pixelArt, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      /* every town names its five; the coins come to about 10M in all and climb town by town */
      out.names = D.TOWNS.every(t => T.names[t.id] && T.names[t.id].length === 5 && T.at[t.id] && T.at[t.id].well && T.at[t.id].hall);
      const total = D.TOWNS.reduce((n, t) => n + T.kinds.reduce((m, k) => m + DQ.townImpCost(t.id, k).coins, 0), 0); out.total = total;
      const per = D.TOWNS.map(t => DQ.townImpCost(t.id, 'paving').coins); out.climbs = per.every((c, i) => !i || c > per[i - 1]);
      out.matsReal = D.TOWNS.every(t => T.kinds.every(k => Object.keys(DQ.townImpCost(t.id, k)).every(i => i === 'coins' || D.ITEMS[i])));
      /* only once the town is restored */
      out.closed = DQ.townImpWhy('willowbrook', 'paving');
      for (const [k, pj] of Object.entries(D.PROJECTS)) if (pj.town === 'willowbrook') S.projects[k] = true;
      S.coins = 0; out.short = DQ.townImpWhy('willowbrook', 'paving');
      S.coins = 100000; DQ.give('log_normal', 200); DQ.give('bar_bronze', 60);
      S.town = 'willowbrook'; if (DQ.fxDirty) DQ.fxDirty(); const xp0 = DQ.extraXp('mining'), cost = DQ.townImpCost('willowbrook', 'paving');
      /* a failed save spends nothing; a forecast spends nothing */
      const save0 = DQ.save; DQ.save = () => false; out.failBuild = DQ.townImpBuild('willowbrook', 'paving'); DQ.save = save0;
      out.afterFail = [DQ.S.coins, DQ.have('log_normal'), DQ.have('bar_bronze'), DQ.townImps('willowbrook').length];
      DQ.forecasting = true; out.inForecast = DQ.townImpBuild('willowbrook', 'paving'); DQ.forecasting = false;
      const url0 = DQ.sceneUrl('willowbrook');
      out.built = DQ.townImpBuild('willowbrook', 'paving'); const S2 = DQ.S;
      out.spent = [100000 - S2.coins, 200 - DQ.have('log_normal'), 60 - DQ.have('bar_bronze')]; out.cost = [cost.coins, cost.log_normal, cost.bar_bronze];
      out.again = DQ.townImpBuild('willowbrook', 'paving'); out.sceneChanged = DQ.sceneUrl('willowbrook') !== url0;
      /* +1% XP while you are there, none elsewhere, none while a building is damaged */
      S2.town = 'willowbrook'; out.xpHere = +(DQ.extraXp('mining') - xp0).toFixed(4);
      S2.town = 'mossbarrow'; out.xpAway = +(DQ.extraXp('mining') - xp0).toFixed(4); S2.town = 'willowbrook';
      const site = Object.keys(D.PROJECTS).find(k => D.PROJECTS[k].town === 'willowbrook' && !D.PROJECTS[k].relic);
      S2.damaged = { [site]: true }; out.xpDamaged = DQ.townImpXp('willowbrook'); delete S2.damaged[site];
      S2.coins += 200000; DQ.give('log_normal', 200); DQ.give('bar_bronze', 60); DQ.give('storm_glass', 9); DQ.give('cloud_silk', 9); for (const k of ['lamps', 'well', 'flowers', 'hall']) DQ.townImpBuild('willowbrook', k);
      out.all = DQ.townImps('willowbrook').join(','); out.xpAll = DQ.townImpXp('willowbrook');
      /* the fountain and the roof touch no site, the house plot, the landmark or the bell, and stay in the picture */
      const hit = (a, c) => a[0] < c[0] + c[2] && c[0] < a[0] + a[2] && a[1] < c[1] + c[3] && c[1] < a[1] + a[3]; out.clash = [];
      for (const t of D.TOWNS) { DQ.sceneUrl(t.id, 1); const m = A.sceneMeta[t.id], at = T.at[t.id], boxes = [['well', [at.well[0] - 14, at.well[1] - 28, 28, 28]], ['hall', [at.hall[0] - 3, at.hall[1] - 30, at.hall[2] + 6, 30]]];
        const busy = A.siteLayout(t.id).map(s => ['site ' + s.id, [s.X, s.Y, 32, 32]]); const hp = A.housePlot(t.id); busy.push(['house', [hp.x, hp.y, hp.w, hp.h]]); const B = A.townBell(t.id); busy.push(['bell', [B.x, B.y, B.w, B.h]]);
        if (m.landmark) busy.push(['landmark', [m.landmark.x, m.landmark.y, m.landmark.w, m.landmark.h]]);
        for (const [n, b] of boxes) { if (b[0] < 0 || b[1] < 0 || b[0] + b[2] > 640 || b[1] + b[3] > 360) out.clash.push(t.id + ' ' + n + ' off the picture'); for (const [m2, c] of busy) if (hit(b, c)) out.clash.push(`${t.id} ${n} / ${m2}`); } }
      /* every town draws with all five, with no error and a different picture */
      out.drawn = D.TOWNS.every(t => { S2.townImp[t.id] = []; const a = DQ.sceneUrl(t.id, 1); S2.townImp[t.id] = T.kinds.slice(); const b = DQ.sceneUrl(t.id, 1); return a && b && a !== b; });
      /* old saves: unknown towns and kinds dropped, duplicates folded */
      const st = { townImp: { willowbrook: ['paving', 'paving', 'gazebo', 'hall'], atlantis: ['paving'] } }; for (const c of DQ.saveChecks) try { c(st); } catch (e) {}
      out.cleaned = JSON.stringify(st.townImp);
      return out; });
    assert.equal(r.names, true, 'every town names its five and places its fountain and roof');
    assert.ok(r.total >= 9e6 && r.total <= 12e6, 'about 10M coins in all: ' + r.total);
    assert.equal(r.climbs, true, 'later towns cost more'); assert.equal(r.matsReal, true, 'materials are real items');
    assert.match(r.closed, /Restore every building in Willowbrook/, 'closed until the town is restored');
    assert.match(r.short, /coin/i, 'says what is short');
    assert.equal(r.failBuild, false, 'a failed save builds nothing'); assert.deepEqual(r.afterFail, [100000, 200, 60, 0], 'and spends nothing');
    assert.equal(r.inForecast, false, 'nothing in a forecast');
    assert.equal(r.built, true, 'builds'); assert.deepEqual(r.spent, r.cost, 'spends exactly its cost'); assert.equal(r.again, false, 'only once');
    assert.equal(r.sceneChanged, true, 'the town scene changes');
    assert.equal(r.xpHere, .01, '+1% XP in the town'); assert.equal(r.xpAway, 0, 'none elsewhere'); assert.equal(r.xpDamaged, 0, 'paused while a building is damaged');
    assert.equal(r.all, 'paving,lamps,well,flowers,hall', 'all five'); assert.equal(r.xpAll, .05, '+5% with all five');
    assert.deepEqual(r.clash, [], 'the fountain and roof stand clear');
    assert.equal(r.drawn, true, 'every town draws its improvements');
    assert.equal(r.cleaned, '{"willowbrook":["paving","hall"]}', 'old saves are cleaned');
    /* the page: the row under the scene once restored, the card, the button */
    await p.evaluate(() => { DQ.S.townImp = { willowbrook: ['paving'] }; DQ.S.coins = 200000; DQ.ui.tab.townImp = null; DQ.go('projects'); });
    await p.waitForTimeout(600);
    assert.equal(await p.locator('.town-imps .ti-pick').count(), 5, 'five picks under the scene');
    await p.locator('button[data-do="townimppick"][data-a="well"]').click(); await p.waitForTimeout(400);
    const ui = await p.evaluate(() => ({ h: document.querySelector('.town-imp-card h2')?.textContent, btn: document.querySelector('.town-imp-card [data-do="townimp"]')?.textContent.trim(), on: document.querySelector('.ti-pick.on')?.dataset.a }));
    assert.equal(ui.h, 'Village fountain'); assert.match(ui.btn, /^Build for/); assert.equal(ui.on, 'well');
    await p.locator('.town-imp-card [data-do="townimp"]').click(); await p.waitForTimeout(800);
    assert.equal(await p.evaluate(() => DQ.townImpHas('willowbrook', 'well')), true, 'the button builds it');
    assert.equal(await p.evaluate(() => /Built/.test(document.querySelector('.town-imp-card .site-now')?.textContent || '')), true, 'the card says Built');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('town-improve: ok', r.total);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
