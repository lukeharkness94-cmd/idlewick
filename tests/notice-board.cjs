/* node tests/notice-board.cjs: the Notice board (owner, 21 Dec 2026, polish sweep decision 25: "Quests → Notice board",
   "Board picks, pages show progress", "Build it as shown", "One quiet progress
   line", "Yes, dot when ready"; js/notice_board.js). Needs the preview server (IDLEWICK_URL).
   1 Quests has a Notice board tab with three jobs tabs (owner, 24 Dec 2026: the daily errands folded into Orders);
   2, 3 Orders is tests/orders.cjs;
   4 Where to fight keeps one line for Rook's warrant (no Take, Hand in or Drop); the Wanted tab holds the warrant,
     the style bounties and the champions; the style's Bounties tab keeps a line;
   5 a challenge's button selects the fight and starts nothing;
   6 the hearth's notice board opens the board; it fits 1440 x 900 with nothing to act on off screen. */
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
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true;
      for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const k of Object.keys(D.SK)) { if (S.unlocked) S.unlocked[k] = true; S.xp[k] = D.XPF[75]; }
      S.towns.willowbrook.boss = true; S.towns.mossbarrow = { visited: true, boss: true }; S.towns.saltmere = { visited: true, boss: false };
      for (const q of D.QUESTS) if (['willowbrook', 'mossbarrow', 'saltmere'].includes(q.town)) S.q[q.id] = { s: 'done' };
      S.beast.kills.goblin = 30; S.beast.kills.boar = 10; DQ.fxDirty && DQ.fxDirty(); });
    const open = tab => p.evaluate(t => { DQ.ui.boardTab = t; DQ.go('noticeboard'); DQ.ui.render(true); }, tab);

    /* 1 */
    await p.evaluate(() => { DQ.go('quests'); DQ.ui.render(true); });
    const q = await p.evaluate(() => ({ tab: !!document.querySelector('#pagebar [data-a="noticeboard"], #pagebar [data-b="noticeboard"]') || [...document.querySelectorAll('#pagebar button')].some(x => /Notice board/.test(x.textContent)), toggle: !!document.querySelector('[data-do="dailyerrands"]') }));
    assert.ok(q.tab, 'Quests has a Notice board tab'); assert.equal(q.toggle, false, 'Quests has no errands toggle');
    await open('orders');
    const t = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('.nb-cats [data-do="boardtab"]')].map(x => x.dataset.a), cards: document.querySelectorAll('.notice-board .order-note').length }));
    assert.deepEqual(t.tabs, ['orders', 'wanted', 'challenges']); assert.equal(t.cards, 3, 'Orders holds three notes');

    /* 4 */
    const w = await p.evaluate(() => { DQ.go('combat'); DQ.ui.render(true);
      const out = { line: !!document.querySelector('#view .nb-line[data-a="wanted"]'), acts: !!document.querySelector('#view [data-do="wantedtake"],#view [data-do="wantedhand"],#view [data-do="wanteddrop"]') };
      DQ.ui.boardTab = 'wanted'; DQ.go('noticeboard'); DQ.ui.render(true);
      out.strip = !!document.querySelector('#view .wanted-strip [data-do="wantedtake"]'); out.bounties = document.querySelectorAll('#view .nb-order[data-sk]').length >= 1;
      DQ.go('melee'); DQ.ui.render(true);
      out.styleLine = !!document.querySelector('#view .skillhero .style-bounty [data-do="noticeopen"]') && !document.querySelector('[data-do=styletab][data-b=bounty]'); out.styleBtn = !!document.querySelector('#view .style-bounty [data-do="depthdeliver"]'); return out; });
    assert.ok(w.line && !w.acts, 'Where to fight keeps one line for the warrant: ' + JSON.stringify(w));
    assert.ok(w.strip && w.bounties, 'the Wanted tab holds the warrant and the bounties: ' + JSON.stringify(w));
    assert.ok(w.styleLine && !w.styleBtn, 'the Melee header keeps a line beside its seal, with no Bounties tab: ' + JSON.stringify(w));

    /* 4a (owner, 27 Dec 2026): the tab and the job say what waits, and Track goes to the fight */
    const mk = await p.evaluate(() => { const Q = DQ, look = () => { Q.go('noticeboard'); Q.ui.render(true); Q.ui.upd(); const t = document.querySelector('.stab[data-a="noticeboard"] .notice-badge'), n = [...document.querySelectorAll('.nb-cats .lr-cat')].map(x => x.querySelector('.lr-c-count')?.className.replace('lr-c-count', '').trim() + ':' + (x.querySelector('.lr-c-count')?.textContent || '')); return { n: t.hidden ? 0 : +t.textContent, gold: t.classList.contains('todo'), wanted: n[1], orders: n[0], tip: document.querySelector('.tnav[data-a="quests"]').dataset.tip || '' }; }; const r = {};
      r.offer = look(); const o = Q.orderSlots().find(x => x.key); Q.give(o.key, o.n); r.ready = look(); Q.take(o.key, o.n);
      Q.ui.boardTab = 'wanted'; Q.S.town = Q.warrantOffer().town; Q.takeWarrant ? Q.takeWarrant(Q.warrantOffer().id) : Q.ui.DO.wantedtake(Q.warrantOffer().id); Q.openingCombatNeed = () => null; Q.S.inv.shrimp = 50; Q.go('noticeboard'); Q.ui.render(true); const t = document.querySelector('.wanted-strip [data-do="hunttrack"]'); r.track = !!t; t && t.click(); r.view = Q.ui.view; r.act = Q.act && [Q.act.kind, !!Q.act.track]; Q.stopAct(true); return r; });
    assert.ok(mk.offer.n >= 1 && !mk.offer.gold && mk.offer.wanted === 'offer:1 to take', 'a warrant to take is marked: ' + JSON.stringify(mk.offer));
    assert.ok(mk.ready.gold && /^todo:\d ready/.test(mk.ready.orders) && /Notice board/.test(mk.ready.tip), 'an order ready is gold on the tab, the job and in the tooltip: ' + JSON.stringify(mk.ready));
    assert.deepEqual([mk.track, mk.view, mk.act], [true, 'combat', ['fight', true]], 'Track starts the hunt and goes to it');

    /* 4b: a champion on the Wanted tab (22 Dec 2026: the area table is keyed by town, and the tab could not be drawn) */
    const ch = await p.evaluate(() => { const m = DQ.data.MONLIST.find(x => x.champ && x.town === 'willowbrook'); DQ.S.beast.kills[m.base] = 40; DQ.ui.boardTab = 'wanted'; DQ.go('noticeboard'); DQ.ui.render(true);
      const card = document.querySelector(`#view .nb-champ [data-a="${m.id}"]`)?.closest('.nb-champ'), area = Object.values(DQ.data.AREAS).flat().find(a => a.id === m.champ.area);
      return { broken: /went wrong/.test(document.querySelector('#view').textContent), name: !!card && card.textContent.includes(m.name), area: !!area && !!card && card.textContent.includes(area.name), strip: !!document.querySelector('#view .wanted-strip') }; });
    assert.deepEqual(ch, { broken: false, name: true, area: true, strip: true }, 'the Wanted tab draws with a champion on it, named with its area');

    /* 5 */
    await open('challenges');
    const c = await p.evaluate(() => { const b = document.querySelector('#view .nb-champ [data-do="boardfight"]'); if (!b) return { none: true }; b.click(); return { view: DQ.ui.view, act: !!DQ.act }; });
    assert.ok(!c.none, 'a challenge is offered'); assert.equal(c.view, 'combat'); assert.equal(c.act, false, 'a challenge is selected, never started');

    /* 6 */
    await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); }); await p.waitForSelector('.hearth-spot[data-spot="board"]');
    await p.click('.hearth-spot[data-spot="board"]'); assert.equal(await p.evaluate(() => DQ.ui.view), 'noticeboard', 'the hearth board opens the Notice board');
    await p.setViewportSize({ width: 1440, height: 900 });
    for (const tab of ['orders', 'wanted', 'challenges']) { await open(tab); await p.waitForTimeout(150);
      const fit = await p.evaluate(() => ({ nav: [...document.querySelectorAll('.nb-cats button')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth; }),
        doc: document.documentElement.scrollHeight <= innerHeight + 1, wide: [...document.querySelectorAll('.nb-main button')].every(e => e.getBoundingClientRect().right <= innerWidth) }));
      assert.ok(fit.nav && fit.doc && fit.wide, tab + ' fits 1440 x 900: ' + JSON.stringify(fit));
      if (process.env.SHOT_DIR) await p.screenshot({ path: `${process.env.SHOT_DIR}/notice-board-${tab}-1440.png` }); }
    assert.deepEqual(errors, []);
    console.log('PASS notice board: three tabs; warrant and bounties handled on the board; pages keep one line that opens it; the menu dot; challenges select without starting; the hearth board; fits 1440 x 900');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
