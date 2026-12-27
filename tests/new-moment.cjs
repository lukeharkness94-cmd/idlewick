/* node tests/new-moment.cjs: a new skill or feature is a full-screen moment (owner, 6 Dec 2026: "I want new skill
   unlocks to be a big thing"; js/new_moment.js, the queue in js/fx.js). Needs the preview server.
   1 pure (DQ.UNLOCK): the steps come in order and the dice repeat for a seed; names lose "unlocked";
   2 in the page (opted in with localStorage['idlewick.unlock'] = '1'): an unlock shows the moment with its ribbon, name,
     line and Try it now; a second unlock waits and shows after Later; an unlock while a pop-up is open waits and shows
     when it closes (never dropped); a click finishes it, Escape closes it, Try it now goes to the skill's page;
   3 the field guide's first entry is a moment once per hero, and only the first;
   4 under reduced motion it shows its end state at once; it never draws from Math.random. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(URL); await p.evaluate(() => { localStorage.setItem('idlewick.reveals', '1'); localStorage.setItem('idlewick.unlock', '1'); });
    await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.playtime = 10 * 60e3; DQ.S.settings.notify = true; DQ.S.settings.muted = true; });
    /* 1 pure */
    const pure = await p.evaluate(() => { const U = DQ.UNLOCK, T = U.T, a = U.dice(42), c = U.dice(42);
      return { order: T.drop < T.land && T.land < T.ribbon && T.ribbon < T.name && T.name < T.line && T.line < T.acts && T.acts < T.end,
        dice: [a(), a(), a()].join() === [c(), c(), c()].join(), name: U.nameOf({ title: 'Mining unlocked!' }), kinds: [U.kindOf({ key: 'unlock:mining' }), U.kindOf({ key: 'feature:guide-first' }), U.kindOf({ key: 'plan' })] }; });
    assert.ok(pure.order, 'the steps come in order'); assert.ok(pure.dice, 'seeded dice repeat');
    assert.equal(pure.name, 'Mining'); assert.deepEqual(pure.kinds, ['skill', 'guide', 'feature']);
    /* a new skill plays at once, over whatever page you are on (owner, 27 Dec 2026); a system inside a skill still waits for its page (18 Dec 2026) */
    await p.evaluate(() => { DQ.go('overview'); DQ.notify({ kind:'unlock', skill:'crafting', key:'sysopen:crafting:pattern', title:'Patterns' }); });
    await p.waitForTimeout(500);
    assert.equal(await p.locator('.unlock-moment').count(), 0, 'a system waits for its page');
    await p.evaluate(() => DQ.notify({ kind:'unlock', key:'unlock:mining', title:'Mining unlocked' }));
    await p.waitForSelector('.unlock-moment', { timeout: 1500 });
    assert.equal(await p.evaluate(() => DQ.ui.view), 'overview', 'a new skill plays without going to its page');
    assert.ok(!(await p.evaluate(() => DQ.waitingUnlocks().includes('unlock:mining'))), 'nothing left waiting for it');
    await p.evaluate(() => { DQ.closeUnlockMoment(); DQ.go('mining'); for(let i=0;i<8;i++) DQ.closeModal(); });
    await p.waitForFunction(() => !document.querySelector('.unlock-moment'));
    /* 2 the moment and its queue */
    await p.evaluate(() => { window.__rnd = 0; const r = Math.random; Math.random = (...a) => { if (/new_moment\.js/.test(new Error().stack || '')) window.__rnd++; return r(...a); }; });
    const unlock = id => p.evaluate(id => { const s = DQ.data.SK[id]; DQ.notify({ kind: 'unlock', key: 'unlock:' + id, icon: id, col: s.col, title: `${s.name} unlocked!`, text: s.blurb, action: { label: 'Open', fn: () => DQ.go(s.page) }, sound: false }); }, id);
    /* a click finishes it. The moment runs 1.5 s, and on a busy machine a click sent from the test after the checks
       below could land after it had finished, which closes it (13 Dec 2026): the click is made in the page as the
       moment opens, and the moment must still be on screen, at its end */
    await p.evaluate(() => { window.__unlock = id => { const s = DQ.data.SK[id]; DQ.notify({ kind: 'unlock', key: 'unlock:' + id, icon: id, col: s.col, title: `${s.name} unlocked!`, text: s.blurb, action: { label: 'Open', fn: () => DQ.go(s.page) }, sound: false }); }; });
    const finished = await p.evaluate(() => { __unlock('mining'); DQ.notify({kind:'unlock',skill:'mining',key:'sysopen:mining:shoring',title:'Shoring'}); const el = document.querySelector('.unlock-moment'), early = !!el && !el.classList.contains('um-end');
      el.click(); return { early, ended: el.classList.contains('um-end'), open: el.isConnected }; });
    assert.ok(finished.early && finished.ended && finished.open, 'a click finishes it without closing it: ' + JSON.stringify(finished));
    assert.equal(await p.locator('.unlock-moment').count(), 1, 'one at a time');
    assert.equal(await p.locator('.um-ribbon').innerText(), 'New skill');
    assert.equal(await p.locator('.um-name').innerText(), 'Mining');
    assert.deepEqual(await p.evaluate(() => DQ.pendingUnlocks()), ['sysopen:mining:shoring'], 'the second waits');
    await p.waitForSelector('.unlock-moment.um-over');
    if (process.env.SHOT_DIR) await p.screenshot({ path: path.join(process.env.SHOT_DIR, 'new-moment.png') });
    await p.locator('.um-later').click();
    await p.waitForFunction(() => document.querySelector('.um-name')?.textContent === 'Shoring', null, { timeout: 4000 });
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.unlock-moment').count(), 0, 'Escape closes it');
    /* an unlock under a pop-up waits for it */
    await p.evaluate(() => { DQ.S.unlocked.smithing=true; DQ.go('smithing'); for(let i=0;i<8;i++) DQ.closeModal(); });
    await p.evaluate(() => DQ.modal({ title: 'Busy', body: '<p>x</p>', actions: [{ label: 'Close', primary: true }] }));
    await unlock('smithing'); await p.waitForTimeout(300);
    assert.equal(await p.locator('.unlock-moment').count(), 0, 'not over a pop-up');
    await p.evaluate(() => DQ.closeModal());
    await p.waitForSelector('.unlock-moment', { timeout: 4000 });
    assert.equal(await p.locator('.um-name').innerText(), 'Smithing', 'shown once the way is clear');
    await p.waitForSelector('.unlock-moment.um-over', { timeout: 4000 });
    await p.locator('.um-go').click();
    const smithPage = await p.evaluate(() => DQ.data.SK.smithing.page);
    assert.equal(await p.evaluate(() => DQ.ui.view), smithPage, 'Try it now goes there');
    assert.equal(await p.evaluate(() => window.__rnd), 0, 'no Math.random while it shows');
    /* moments that land together wait DQ.MOMENT_GAP_MS after the last one began (owner, 19 Dec 2026); a road never waits */
    await p.evaluate(() => { for (let i = 0; i < 4; i++) DQ.closeModal(); DQ.closeUnlockMoment?.(); localStorage.setItem('idlewick.momentGap', '1'); DQ.MOMENT_GAP_MS = 7000; /* 2.5 s until 23 Dec 2026: a busy machine used it up between two steps */ DQ.go('overview'); });
    await p.waitForFunction(() => !document.querySelector('.unlock-moment') && DQ.momentWait() === 0, null, { timeout: 12000 });
    const gap = await p.evaluate(() => { const s = DQ.data.SK; DQ.notify({ kind: 'unlock', key: 'feature:museum', page: 'museum', title: 'Museum unlocked', sound: false });
      return { first: !!document.querySelector('.unlock-moment'), wait: DQ.momentWait() }; });
    assert.ok(gap.first && gap.wait > 4000, 'the first plays and starts the gap: ' + JSON.stringify(gap));
    await p.evaluate(() => DQ.closeUnlockMoment()); await p.waitForFunction(() => !document.querySelector('.unlock-moment'));
    await p.evaluate(() => DQ.notify({ kind: 'unlock', key: 'feature:workshop', title: 'Workshop unlocked', sound: false })); await p.waitForTimeout(300);
    assert.equal(await p.locator('.unlock-moment').count(), 0, 'the next waits out the gap');
    assert.deepEqual(await p.evaluate(() => DQ.pendingUnlocks()), ['feature:workshop']);
    await p.evaluate(() => DQ.notify({ kind: 'boss', key: 'boss:grubnash', title: 'Grubnash beaten', sound: false }));
    await p.waitForFunction(() => /Grubnash/.test(document.querySelector('.um-name')?.textContent || ''), null, { timeout: 4000 });
    await p.evaluate(() => DQ.closeUnlockMoment());
    await p.waitForFunction(() => /Workshop/.test(document.querySelector('.um-name')?.textContent || ''), null, { timeout: 14000 });
    await p.evaluate(() => { DQ.closeUnlockMoment(); localStorage.removeItem('idlewick.momentGap'); DQ.MOMENT_GAP_MS = 180000; });
    /* 3 the field guide's first entry (held until First Steps is done, owner 18 Dec 2026, so it is done here) */
    await p.evaluate(() => { for (let i = 0; i < 4; i++) DQ.closeModal(); DQ.S.q.first_steps = { s: 'done', p: [] }; DQ.go('fishing'); for (let i = 0; i < 25; i++) DQ.mastTick({ kind: 'fish', id: 'shrimp' }); });
    await p.waitForSelector('.unlock-moment');
    /* headed by the feature, with what earned it and what it tracks; the thing itself small beside (owner, 18 Dec 2026) */
    assert.equal(await p.locator('.um-name').innerText(), 'Field guide unlocked');
    assert.match(await p.locator('.um-line').innerText(), /caught Shrimp 25 times/);
    assert.match(await p.locator('.um-line').innerText(), /keeps count of everything you fight, catch, gather and make/);
    assert.equal(await p.locator('.um-detail').innerText(), 'Shrimp');
    assert.equal(await p.locator('.um-detail img, .um-detail canvas').count(), 1, 'its picture beside it');
    await p.keyboard.press('Escape');
    await p.evaluate(() => { for (let i = 0; i < 25; i++) DQ.mastTick({ kind: 'mine', id: 'copper' }); }); await p.waitForTimeout(400);
    assert.equal(await p.locator('.unlock-moment').count(), 0, 'only the first entry');
    assert.equal(await p.evaluate(() => DQ.S.seen.guideFirst), true);
    /* 4 reduced motion: the end state at once */
    const q = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); q.on('pageerror', e => errors.push(e.message));
    await q.goto(URL); await q.evaluate(() => { localStorage.setItem('idlewick.reveals', '1'); localStorage.setItem('idlewick.unlock', '1'); });
    await q.locator('#t-new').click(); await q.locator('#cr-go').click(); await q.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await q.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.playtime = 10 * 60e3; DQ.S.settings.notify = true; DQ.S.settings.muted = true;
      DQ.go('mining'); for(let i=0;i<8;i++) DQ.closeModal(); DQ.notify({ kind: 'unlock', key: 'unlock:mining', icon: 'mining', title: 'Mining unlocked!', text: 'Dig.', action: { label: 'Open', fn: () => 0 }, sound: false }); });
    await q.waitForSelector('.unlock-moment.um-still.um-end');
    await q.waitForSelector('.unlock-moment.um-over', { timeout: 1500 });
    // The journal lists both Nets and Fish pots at 30, but the pots must wait
    // for bait to be used. Bait itself gets a single reveal, never two.
    const levels = await q.evaluate(() => {
      const Q = DQ, D = Q.data;
      Q.closeUnlockMoment(); Q.S.unlocked.fishing = true; Q.go('fishing');
      for (let i = 0; i < 8; i++) Q.closeModal();
      Q.S.xp.fishing = D.XPF[30]; Q.fxDirty();
      Q.notify({ kind: 'level', skill: 'fishing', from: 9, to: 30, key: 'lvl:fishing', title: 'Fishing 30' });
      return [document.querySelector('.um-name')?.innerText, ...Q.pendingUnlocks()];
    });
    /* Nets are ordinary content, not a system moment (owner, 15 Dec 2026). */
    assert.ok(!levels.some(k => k?.includes('Nets')), JSON.stringify(levels));
    assert.ok((await q.evaluate(()=>DQ.newUnlocks('fishing'))).some(x=>/Nets/.test(x.name)), 'Nets remain visibly New outside the system-moment queue');
    assert.ok(!levels.some(k => /Fish pots|More bait choices/.test(k)), JSON.stringify(levels));
    assert.ok(levels.includes('lvl:fishing') || levels[0] === 'Bait', JSON.stringify(levels));
    assert.deepEqual(errors, []);
    console.log('new-moment: ok');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
