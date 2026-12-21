/* node tests/daily-errands.cjs: the Daily errands board (Quests → Notice board → Today, 21 Dec 2026; first Quests → Daily errands; owner, 13 Dec 2026: "the titles touch the
   card edges, there are no pictures, and most of the page is empty"; js/daily.js, css/hearthside.css). Needs the preview
   server (IDLEWICK_URL).
   1 a fresh hero: three slots in order, gathering, making, fighting; the two open ones are cards with the picture of
     their target at 64 px kept clear of its well, the errand's line, the count as done / needed, the pay and one route
     button; the fighting slot is a locked card (a silhouette, ???, what opens it); words stay inside their cards;
   2 the route selects the exact target on its page and starts nothing, and Back returns to the board;
   3 a done errand looks done (its class, Paid, no route button);
   4 every errand in the pool, for a hero with everything open, points at a target its route selects without starting;
     an animal not yet caught stays a silhouette and unnamed; a kind that opens during the day fills its slot that day;
   5 at 1440 x 900 the board fits the window: every card and button on screen, nothing scrolls. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(URL);
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden, null, { timeout: 60000 });
    const board = () => p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.ui.boardTab = 'today'; DQ.go('noticeboard'); DQ.ui.render(true); });
    await p.evaluate(() => { const S = DQ.S; DQ.paused = true; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true; });
    await board();
    /* 1 the cards */
    const fresh = await p.evaluate(() => { const box = r => r.getBoundingClientRect();
      return [...document.querySelectorAll('.notice-board .errand-card')].map(c => { const art = c.querySelector('.errand-art'), img = art.querySelector('img'), a = box(art), i = img && box(img), card = box(c);
        const words = [...c.querySelectorAll('.errand-line,.errand-kind,.errand-count,.errand-pay,.errand-route,.errand-why')];
        return { kind: c.dataset.kind, id: c.dataset.errand || null, locked: c.classList.contains('locked'), line: c.querySelector('.errand-line')?.textContent.trim(),
          count: c.querySelector('.errand-count .mono')?.textContent.trim(), pay: +(c.querySelector('.errand-pay .money')?.dataset.coins || 0), routes: c.querySelectorAll('button').length,
          why: c.querySelector('.errand-why')?.textContent.trim(), sil: !!art.querySelector('.blackout'), imgW: i && Math.round(i.width / (DQ.zoom || 1)), imgH: i && Math.round(i.height / (DQ.zoom || 1)),
          clear: i ? Math.min(i.left - a.left, a.right - i.right, i.top - a.top, a.bottom - i.bottom) / (DQ.zoom || 1) : 0,
          inside: words.every(w => { const r = box(w); return r.left >= card.left + 8 && r.right <= card.right - 8 && w.scrollWidth <= w.clientWidth + 1; }) }; }); });
    const offers = await p.evaluate(() => DQ.dailyOffers().map(e => ({ id: e.id, kind: e.kind, label: e.label, target: e.target, reward: e.reward })));
    assert.deepEqual(fresh.map(c => c.kind), ['gather', 'make', 'fight'], 'three slots in order: ' + JSON.stringify(fresh));
    assert.deepEqual(offers.map(o => o.kind), ['gather', 'make'], 'a fresh hero has a gathering and a making errand');
    for (const o of offers) { const c = fresh.find(x => x.id === o.id);
      assert.ok(c && !c.locked, 'a card for ' + o.id);
      assert.equal(c.line, o.label); assert.equal(c.count, `0 / ${o.target}`); assert.equal(c.pay, o.reward);
      assert.equal(c.routes, 1, 'one route button');
      assert.deepEqual([c.imgW, c.imgH], [64, 64], 'the picture is shown at 64 px: ' + JSON.stringify(c));
      assert.ok(c.clear >= 6, 'the picture keeps 6 px clear of its well: ' + c.clear);
      assert.ok(c.inside, 'the words stay inside the card: ' + JSON.stringify(c)); }
    const fight = fresh.find(c => c.kind === 'fight');
    assert.ok(fight.locked && fight.sil && fight.line === '???' && /Win your first fight/.test(fight.why) && fight.routes === 0, 'the fighting slot is locked and says what opens it: ' + JSON.stringify(fight));
    if (process.env.SHOT_DIR) await p.screenshot({ path: process.env.SHOT_DIR + '/daily-errands-fresh.png' });

    /* 2 the route selects, never starts, and Back returns */
    for (const o of offers) {
      await board();
      const want = await p.evaluate(id => { const t = DQ.dailyTarget(DQ.data.DAILY_ERRANDS.find(e => e.id === id)); return { page: t.page, id: t.id }; }, o.id);
      await p.locator(`.errand-card[data-errand="${o.id}"] [data-do="dailyroute"]`).click();
      await p.waitForFunction(w => DQ.ui.view === w.page, want, { timeout: 30000 });
      const got = await p.evaluate(page => ({ choice: DQ.ui.taskChoice[page], act: !!DQ.act, selected: document.querySelector('#view .illustrated-card.selected')?.dataset.b }), want.page);
      assert.equal(got.choice, want.id, o.id + ' selects its target'); assert.equal(got.selected, want.id, o.id + ' shows its target selected');
      assert.equal(got.act, false, o.id + ' starts nothing');
      await p.locator('.returnbar [data-do="routeback"]').click();
      await p.waitForFunction(() => DQ.ui.view === 'noticeboard' && document.querySelector('.notice-board .daily-list'), null, { timeout: 30000 });
    }

    /* 3 a done errand looks done */
    const done = await p.evaluate(() => { const o = DQ.dailyOffers()[0], coins = DQ.S.coins; DQ.qev(o.event, o.task || '*', o.target); DQ.ui.render(true);
      const c = document.querySelector(`.errand-card[data-errand="${o.id}"]`); return { cls: c.classList.contains('done'), paid: /Paid/.test(c.querySelector('.errand-pay').textContent), routes: c.querySelectorAll('button').length, count: c.querySelector('.errand-count .mono').textContent.trim(), target: o.target, earned: DQ.S.coins - coins, reward: o.reward }; });
    assert.ok(done.cls && done.paid && done.routes === 0, 'a done errand looks done: ' + JSON.stringify(done));
    assert.equal(done.count, `${done.target} / ${done.target}`); assert.equal(done.earned, done.reward);

    /* 4 every errand in the pool, for a hero with everything open */
    const all = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; for (const s of D.SKILLS) { S.unlocked[s.id] = true; S.xp[s.id] = Math.max(S.xp[s.id] || 0, D.XPF[30]); } S.stats.kill = 1;
      for (const c of D.CROPS.slice(0, 1)) Q.give('seed_' + c.id, 2);
      return D.DAILY_ERRANDS.map(e => { Q.ui.boardTab = 'today'; Q.go('noticeboard'); Q.ui.render(true); const t = Q.dailyTarget(e); Q.ui.DO.dailyroute(e.id);
        const unknown = e.id === 'hunt' && !((S.beast.kills[t.id] || 0) > 0);
        return { id: e.id, page: t.page, view: Q.ui.view, picked: t.id == null || t.page === 'farming' ? true : Q.ui.taskChoice[t.page] === t.id, act: !!Q.act, art: /<img/.test(t.art), unknown, hidden: unknown ? /blackout/.test(t.art) && !t.name.includes(D.MON[t.id].name) && !t.art.includes(D.MON[t.id].name) : true }; }); });
    for (const r of all) { assert.equal(r.view, r.page, r.id + ' goes to its page'); assert.ok(r.picked, r.id + ' selects its target'); assert.equal(r.act, false, r.id + ' starts nothing'); assert.ok(r.art, r.id + ' has a picture'); assert.ok(r.hidden, r.id + ': an animal not yet caught stays unnamed'); }
    assert.ok(all.some(r => r.unknown), 'the uncaught animal case was checked');
    await board();
    /* a kind that opens during the day fills its slot that day, and the rows already there keep their progress */
    const later = await p.evaluate(() => ({ kinds: DQ.dailyOffers().map(e => e.kind), done: DQ.dailyOffers()[0].paid, fight: !document.querySelector('.errand-card[data-kind="fight"]').classList.contains('locked') }));
    assert.deepEqual(later, { kinds: ['gather', 'make', 'fight'], done: true, fight: true }, 'the fighting slot opens after the first win: ' + JSON.stringify(later));
    if (process.env.SHOT_DIR) await p.screenshot({ path: process.env.SHOT_DIR + '/daily-errands-1920.png' });

    /* 5 a laptop window */
    await p.setViewportSize({ width: 1440, height: 900 }); await board();
    await p.waitForFunction(() => document.querySelectorAll('.errand-card').length === 3, null, { timeout: 30000 });
    const fit = await p.evaluate(() => ({ cards: [...document.querySelectorAll('.errand-card,.errand-card button')].every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }),
      doc: document.documentElement.scrollHeight <= innerHeight + 1, inside: [...document.querySelectorAll('.errand-card :is(.errand-line,.errand-route,.errand-count)')].every(w => w.scrollWidth <= w.clientWidth + 1) }));
    assert.ok(fit.cards && fit.doc && fit.inside, 'the board fits 1440 x 900: ' + JSON.stringify(fit));
    if (process.env.SHOT_DIR) await p.screenshot({ path: process.env.SHOT_DIR + '/daily-errands-1440.png' });
    assert.deepEqual(errors, []);
    console.log('PASS daily errands: three slots with pictures, counts, pay and one route each; routes select without starting and come back; done looks done; every errand in the pool routes; fits 1440 x 900');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
