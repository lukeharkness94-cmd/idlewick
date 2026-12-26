/* Skill depth systems open one at a time (owner, 13 Dec 2026, review group 22 C7; js/depth_stages.js), and a bounty swap
   waits 5 minutes with the wait on screen. Checked in the real page with an isolated test hero (granted levels, items).
   1 every skill's systems (sys and signature steps) are listed in level order, each with a name, a first use and a line
   2 a system whose level is reached while the one before it is unused is "next up": not usable (pots, the round,
     travel-meal recipes), named under the open one's guide with what to do; a forecast never counts as a first use
   3 one real use (a catch with bait) marks it used, opens the next and raises its unlock moment with the guide's line;
     a level that reaches a waiting system is an ordinary level note, one that reaches an open one is the big moment
   4 older saves are seeded so nothing open closes; a reload keeps the record
   5 the guide shows on the skill page with the giver's face; the order row says "Swaps every 5 min" while it counts
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/depth-stages.cjs */
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Stages QA'); await p.locator('#cr-go').click();
    await p.waitForFunction(() => window.DQ && DQ.S && DQ.S.name === 'Stages QA', null, { timeout: 60000 });
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; Object.assign(S.settings, { muted: true, notify: false, storyScenes: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const sk of ['fishing', 'cooking', 'thieving', 'farming', 'woodcutting', 'mining', 'smithing']) S.unlocked[sk] = true; S.town = 'willowbrook'; DQ.fxDirty(); });

    /* 1. the table */
    const t = await p.evaluate(() => { const D = DQ.data, bad = [], order = {};
      for (const [sk, list] of Object.entries(D.DEPTH_SYSTEMS)) { order[sk] = list.map(s => `${s.id}@${s.lvl}`);
        for (const s of list) { const g = D.DEPTH_GUIDES[s.id]; if (!g || !g.name || !g.todo || typeof g.say !== 'function' || !g.say()) bad.push(s.id); }
        for (let i = 1; i < list.length; i++) if (list[i].lvl < list[i - 1].lvl) bad.push(sk + ' out of order'); }
      return { bad, order }; });
    assert.deepEqual(t.bad, []);
    assert.deepEqual(t.order.fishing, ['bait@10', 'pots@30']); assert.deepEqual(t.order.farming, ['soil@10', 'cross@50', 'lines@60']);
    assert.deepEqual(t.order.cooking, ['seasoning@10', 'travel_meals@30']); assert.deepEqual(t.order.thieving, ['alertness@10', 'round@40']);

    /* 2. next up: a fresh hero at Fishing 35, Cooking 35, Thieving 45 */
    const r2 = await p.evaluate(() => { let S = DQ.S; const D = DQ.data; S.xp.fishing = D.XPF[35]; S.xp.cooking = D.XPF[35]; S.xp.thieving = D.XPF[45];
      const out = { used: JSON.stringify(DQ.depthState().used || {}) };
      out.bait = DQ.depthSysState('fishing', 'bait'); out.pots = DQ.depthSysState('fishing', 'pots'); out.potsSys = DQ.depthSys('fishing', 'pots');
      S.inv.fish_pot = 1; out.canSet = DQ.potOpen('shallow'); out.set = !!DQ.potSet(0, 'shallow');
      S = DQ.S; /* a refused spend puts a fresh copy of the save in place */
      out.round = DQ.depthSys('thieving', 'round') || DQ.roundMax() > 0;
      out.gate = DQ.recipeGate(D.RECIPES.cook_watchman_supper); out.gateLow = (S.xp.cooking = D.XPF[20], DQ.recipeGate(D.RECIPES.cook_watchman_supper)); S.xp.cooking = D.XPF[35];
      DQ.forecasting = true; out.forecast = DQ.depthUse('fishing', 'bait'); DQ.forecasting = false;
      out.after = !!DQ.depthState().used.bait;
      return out; });
    assert.equal(r2.used, '{}', 'a new hero has used nothing');
    assert.equal(r2.bait, 'open'); assert.equal(r2.pots, 'next'); assert.equal(r2.potsSys, false); assert.equal(r2.canSet, false); assert.equal(r2.set, false, 'no pot before bait is used');
    assert.equal(r2.round, false, 'the round waits for the first lift');
    assert.equal(r2.gate, 'Pick herb seasoning once first'); assert.equal(r2.gateLow, '', 'below its level the level lock speaks');
    assert.equal(r2.forecast, false); assert.equal(r2.after, false, 'a forecast is never a first use');

    /* 5a. the guide on the Fishing page, with the next one waiting */
    const page1 = await p.evaluate(() => { DQ.go('fishing'); DQ.ui.render(true); const g = document.querySelector('#view .dp-guide');
      return g ? { text: g.textContent.replace(/\s+/g, ' ').trim(), face: !!g.querySelector('.dp-face'), key: g.dataset.dpk } : null; });
    assert.ok(page1, 'the guide shows on the skill page'); assert.equal(page1.key, 'guide:bait'); assert.ok(page1.face, 'in a giver’s voice, with their face');
    assert.match(page1.text, /New: Bait/); assert.match(page1.text, /one bait they like best/); assert.match(page1.text, /Next up: Your pots\. Fish with bait once to open it\./);
    if (process.env.SHOT_DIR) await p.screenshot({ path: path.join(process.env.SHOT_DIR, 'depth-stages-guide-1920.png') });

    /* 3. one real catch with bait opens pots, with its moment */
    const r3 = await p.evaluate(() => { const S = DQ.S, notes = [], n0 = DQ.notify; DQ.notify = o => { notes.push(o); return n0(o); };
      try { S.inv.cut_bait = 10; DQ.depthGather().baitBy.shrimp = 'cut_bait'; const c0 = DQ.chance; DQ.chance = () => false;
        try { DQ.startAct('fish', 'shrimp', { quiet: true }); let k = 0; while (!DQ.depthState().used.bait && k++ < 6) DQ.advanceTime(DQ.act.dur + 50); DQ.stopAct(true); } finally { DQ.chance = c0; }
        const o = notes.find(x => x.key === 'sysopen:fishing:pots');
        return { used: !!DQ.depthState().used.bait, pots: DQ.depthSysState('fishing', 'pots'), note: o ? { tier: DQ.noteTier(o), line: o.line, name: o.name } : null, set: !!DQ.potSet(0, 'shallow'), potsUsed: !!DQ.depthState().used.pots };
      } finally { DQ.notify = n0; } });
    assert.ok(r3.used, 'a catch with bait is its first use'); assert.equal(r3.pots, 'open');
    assert.ok(r3.note, 'opening the next system is a moment'); assert.equal(r3.note.tier, 'big'); assert.equal(r3.note.name, 'Your pots'); assert.match(r3.note.line, /pot does the fishing for you/);
    assert.equal(r3.set, true); assert.equal(r3.potsUsed, true);

    /* the level moment: Farming 50 waits on compost (an ordinary level note), Farming 10 opens rich soil (the big one) */
    const r3b = await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.xp.farming = D.XPF[50];
      const wait = DQ.noteTier({ kind: 'level', key: 'lvl:farming', skill: 'farming', from: 49, to: 50 });
      S.xp.farming = D.XPF[10]; const open = DQ.noteTier({ kind: 'level', key: 'lvl:farming', skill: 'farming', from: 9, to: 10 }); return { wait, open }; });
    assert.notEqual(r3b.wait, 'big', 'a waiting system is no big moment'); assert.equal(r3b.open, 'big');

    /* 4. older saves keep what was open; a reload keeps the record */
    const r4 = await p.evaluate(() => { const D = DQ.data;
      const old = DQ.depthSeedUsed({ xp: { fishing: D.XPF[35], farming: D.XPF[65], cooking: D.XPF[12] }, depth: { pots: [{ spot: 'shrimp', at: 0 }] } });
      const st = DQ.S; delete st.depth.used; const saved = DQ.save(), loaded = DQ.load(); const reseeded = Object.keys(DQ.depthState().used || {}).sort().join(',');
      DQ.depthState().used = { bait: true, pots: true }; DQ.save(); DQ.load(); const kept = Object.keys(DQ.depthState().used).sort().join(',');
      return { old, saved, loaded, reseeded, kept }; });
    assert.deepEqual(r4.old, { bait: true, pots: true, soil: true, cross: true }, 'everything below the highest, and the highest when the save shows it');
    assert.ok(r4.saved && r4.loaded); assert.match(r4.reseeded, /bait/, 'a save without the record is seeded on load'); assert.equal(r4.kept, 'bait,pots');

    /* cooking: herbs open travel meals; the recipe's gate lifts */
    const r5 = await p.evaluate(() => { const D = DQ.data; DQ.ui.DO.depthseason('cooking', 'herbs'); return { used: !!DQ.depthState().used.seasoning, gate: DQ.recipeGate(D.RECIPES.cook_watchman_supper), state: DQ.depthSysState('cooking', 'travel_meals') }; });
    assert.ok(r5.used); assert.equal(r5.gate, ''); assert.equal(r5.state, 'open');

    /* 5b. the page guides the next system, and keeps one quiet line for a note that wants its work (owner, 24 Dec 2026: the
       skill's own order went to the Notice board's three notes, js/orders.js, tests/orders.cjs) */
    const r6 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, q = D.QUESTS.find(q => q.giver === 'Mabel the Cook'); S.q[q.id] = { s: 'done', p: [] }; S.xp.cooking = D.XPF[70];
      DQ.orderSlots(); S.orders.slots = [{ id: 'mabel_supper', who: 'mabel', sk: 'cooking', key: 'salmon', n: 6, coins: 100, xp: 50, done: 0, at: 0 }]; DQ.go('cooking'); DQ.ui.render(true);
      return { guide: (document.querySelector('#view .dp-guide') || {}).textContent || '', line: document.querySelector('#view .dp-order-line [data-do="noticeopen"][data-b="cooking"]')?.textContent || '' }; });
    assert.match(r6.line, /^Mabel: 0 \/ 6 salmon/, 'the cooking page keeps a line to the board');
    assert.match(r6.guide, /Travel meals/, 'the cooking page guides the travel meal');
    if (process.env.SHOT_DIR) await p.screenshot({ path: path.join(process.env.SHOT_DIR, 'depth-stages-cooking-1920.png') });
    /* 5c. a style's bounty on the Wanted tab counts its swap down, then gives the button back */
    const r7 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, read = () => { DQ.ui.render(true); const c = document.querySelector('#view .nb-order[data-sk="melee"]'); return [c?.querySelector('.nb-wait')?.textContent.replace(/\s+/g, ' ').trim() || null, !!c?.querySelector('[data-do="depthneworder"]')]; };
      S.q[D.QUESTS.find(q => q.giver === 'Sergeant Orrin').id] = { s: 'done', p: [] }; S.xp.melee = D.XPF[70]; S.beast.kills.goblin = 5; delete DQ.depthState().comm.melee; DQ.depthOrder('melee'); DQ.ui.boardTab = 'wanted'; DQ.go('noticeboard'); const a = read(); S.gameTime += 5 * 60000 + 1000; return [a, read()]; });
    assert.match(r7[0][0] || '', /^New bounty in [1-5]m$/); assert.equal(r7[0][1], false, 'no swap button while it waits'); assert.deepEqual(r7[1], [null, true], 'the swap button returns once the wait is over');
    await p.evaluate(() => { DQ.go('cooking'); DQ.ui.render(true); });

    for (const [w, h] of [[1440, 900]]) { await p.setViewportSize({ width: w, height: h });
      for (const pg of ['cooking', 'farming']) { await p.evaluate(pg => { DQ.go(pg); DQ.ui.render(true); }, pg); await p.waitForTimeout(300);
        const fit = await p.evaluate(() => { const g = document.querySelector('#view .dp-guide'), r = g && g.getBoundingClientRect(), c = g && g.closest('.panel, section, .activity-choices');
          return { wide: document.documentElement.scrollWidth > innerWidth, guide: !!g, inside: !!r && r.right <= innerWidth && r.bottom <= innerHeight && r.width > 0 }; });
        assert.equal(fit.wide, false, `${pg} at ${w}: no sideways scroll`); assert.ok(fit.guide && fit.inside, `${pg} at ${w}: the guide is on screen`);
        if (process.env.SHOT_DIR) await p.screenshot({ path: path.join(process.env.SHOT_DIR, `depth-stages-${pg}-${w}.png`) }); } }
    assert.deepEqual(errors, []);
    console.log('PASS skill depth stages: systems in level order with a guide each, next up waits for a first use, forecasts never count, the next opens with its moment, older saves keep what was open, a 5-minute swap shown on screen');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
