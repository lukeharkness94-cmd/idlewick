/* node tests/everyday-screens.cjs: the everyday-screen faults put right on 26 Dec 2026.
   - the list pages fill a wide window: the picked thing beside the list, nothing cut off
   - a finished quest's row says View reward: it opens that quest's own card, picked, in view and focused, by mouse and
     keyboard, and hands nothing in; the reward is paid once, on the card
   - Tab stays on the story while the opening plays; the note under the reply can be read
   - the way back is a trail: Notice board, Cooking, Fishing, and back by the same steps
   - XP rises from the running task, or the Now card, never from another picture
   - a note about the Notice board opens the Notice board */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), errs = [];
  const open = async (w, h) => { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); return p; };
  const hero = async (w, h) => { const p = await open(w, h); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => window.DQ && DQ.started);
    await p.evaluate(() => { const Q = DQ, S = Q.S, D = Q.data; Q.paused = true; S.settings.tips = false; S.settings.notify = false; S.tut.hidden = true; Q.openingCombatNeed = () => null; for (const t of D.TOWNS.slice(0, 3)) S.towns[t.id] = { visited: true, unlocked: true, boss: false }; for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[30]; } Q.fxDirty(); for (let i = 0; i < 9; i++) Q.closeModal(); Q.dismissMoment && Q.dismissMoment(); });
    return p; };
  const ready = (p, ids) => p.evaluate(ids => { for (const id of ids) { const q = DQ.data.QM[id]; DQ.S.q[id] = { s: 'ready', p: q.obj.map(o => o.n) }; } DQ.S.pins = [ids[0]]; DQ.emit('quests'); DQ.ui.updateQuestTracker(); }, ids);
  try {
    /* wide list pages, three sizes */
    await Promise.all([[1440, 900], [1920, 1080], [2560, 1440]].map(async ([w, h]) => { const p = await hero(w, h);
      for (const page of ['fishing', 'woodcutting', 'mining', 'thieving']) { await p.evaluate(x => DQ.go(x), page); await p.waitForTimeout(250);
        const r = await p.evaluate(() => { const v = document.querySelector('#view').getBoundingClientRect(), f = document.querySelector('#view .lr-list>.workspace-focus').getBoundingClientRect(), z = DQ.zoom || 1; return { w: f.width / z, gap: (v.right - f.right) / z, cut: [...document.querySelectorAll('#view .illustrated-card:not(.locked)>small')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) }; });
        assert.ok(r.w > 900 && r.gap < 24, `${page} at ${w}: the picked thing is ${Math.round(r.w)} wide with ${Math.round(r.gap)} empty beside it`); assert.deepEqual(r.cut, [], `${page} at ${w}: captions cut short`); }
      await p.evaluate(() => DQ.go('cooking')); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('#view>.lr-recipes')).gridTemplateColumns.split(' ').length), 3, 'recipe pages keep three columns'); await p.close(); }));

    /* the quest row */
    const p = await hero(1920, 1080), strip = p.locator('#quest-strip'), view = strip.locator('.qt-act');
    await p.evaluate(() => { DQ.S.xp.cooking = 0; DQ.go('fishing'); DQ.startAct('fish', 'shrimp', { quiet: true }); }); await ready(p, ['hungry_cook', 'first_steps']);
    assert.equal(await view.innerText(), 'View reward'); assert.equal(await view.getAttribute('data-ui-role'), 'navigation', 'a pale button, not the gold one'); assert.equal(await strip.locator('[data-qt-details]').isVisible(), false); assert.equal(await p.locator('#quest-strip [data-do="qclaim"]').count(), 0);
    assert.deepEqual(await strip.locator('.qt-ready').evaluate(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderTopWidth, c.boxShadow]; }), ['rgba(0, 0, 0, 0)', '0px', 'none'], 'the words have no box of their own');
    const state = () => p.evaluate(() => JSON.stringify([DQ.S.coins, DQ.S.xp.cooking, DQ.S.q.hungry_cook.s, DQ.S.q.first_steps.s, DQ.S.inv]));
    const on = id => p.evaluate(id => { const c = document.getElementById('q-' + id), r = document.querySelector('.qrow.on'), v = c && c.getBoundingClientRect(), claim = c && c.querySelector('[data-do="qclaim"]'), k = claim && claim.getBoundingClientRect(); return { page: DQ.ui.view, sel: r && r.dataset.a, focus: document.activeElement === c, seen: !!v && v.top >= 0 && v.top < innerHeight && !!k && k.bottom <= innerHeight, gold: claim && claim.dataset.uiRole, act: DQ.act && DQ.act.id }; }, id);
    const good = id => ({ page: 'quests', sel: id, focus: true, seen: true, gold: 'commit', act: 'shrimp' }), before = await state();
    await view.click(); assert.deepEqual(await on('hungry_cook'), good('hungry_cook'), 'the mouse opens the quest itself'); assert.equal(await state(), before, 'and claims nothing');
    await p.waitForTimeout(700); assert.equal((await on('hungry_cook')).focus, true, 'the focus holds through a redraw');
    /* backing out leaves it waiting */
    await p.locator('.returnbar [data-do="routeback"]').click(); assert.equal(await p.evaluate(() => DQ.ui.view), 'fishing'); assert.equal(await state(), before);
    /* the words open it too, from the Completed tab and with something else picked */
    await p.evaluate(() => { DQ.ui.questTab = 'done'; DQ.go('quests'); }); await strip.locator('.qt-ready').click(); assert.deepEqual(await on('hungry_cook'), good('hungry_cook'), 'even when the list was showing something else');
    /* the other finished quest, by keyboard, pressed over and over */
    await strip.locator('.lw-dd-btn').click(); await strip.locator('.lw-dd-opt[data-value="first_steps"]').click(); await p.evaluate(() => DQ.go('mining')); await view.focus(); await p.keyboard.press('Enter'); assert.deepEqual(await on('first_steps'), good('first_steps')); for (let i = 0; i < 4; i++) await p.keyboard.press('Enter'); assert.equal(await state(), before, 'a held Enter claims nothing');
    /* the reward, once */
    await strip.locator('.lw-dd-btn').click(); await strip.locator('.lw-dd-opt[data-value="hungry_cook"]').click(); await view.click(); const pay = await p.evaluate(() => { const r = DQ.data.QM.hungry_cook.reward; return { coins: r.coins || 0, was: DQ.S.coins }; });
    await p.locator('#q-hungry_cook [data-do="qclaim"]').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); assert.equal(await p.evaluate(() => DQ.S.q.hungry_cook.s), 'done'); assert.equal(await p.evaluate(() => DQ.S.coins), pay.was + pay.coins, 'paid once'); assert.ok(await p.locator('.quest-reveal').isVisible(), 'what it paid is shown'); assert.equal(await p.evaluate(() => document.activeElement.classList.contains('quest-reveal')), true, 'and the keyboard is still there');
    assert.equal(await p.evaluate(() => DQ.act && DQ.act.id), 'shrimp', 'work carried on throughout');

    /* the trail back */
    await p.evaluate(() => { DQ.ui.DO.hub('quests'); DQ.go('noticeboard'); const S = DQ.S; S.seen.items = S.seen.items || {}; DQ.give('raw_shrimp', 1); DQ.give('shrimp', 1); DQ.ui.DO.route('shrimp'); }); const back = p.locator('.returnbar [data-do="routeback"]');
    assert.equal(await p.evaluate(() => DQ.ui.view), 'cooking'); assert.match(await back.innerText(), /Back to Notice board/); assert.equal(await p.evaluate(() => DQ.ui.taskChoice.cooking), 'cook_shrimp');
    await p.evaluate(() => DQ.ui.DO.route('raw_shrimp')); assert.equal(await p.evaluate(() => DQ.ui.view), 'fishing'); assert.match(await back.innerText(), /Back to Cooking/);
    await back.click(); assert.equal(await p.evaluate(() => DQ.ui.view + '/' + DQ.ui.taskChoice.cooking), 'cooking/cook_shrimp'); assert.match(await back.innerText(), /Back to Notice board/); await back.click(); assert.equal(await p.evaluate(() => DQ.ui.view), 'noticeboard'); assert.equal(await back.count(), 0);
    await p.evaluate(() => { DQ.ui.DO.route('shrimp'); DQ.ui.DO.hub('town'); }); assert.equal(await back.count(), 0, 'a menu starts afresh');

    /* where XP rises from, and where it lands */
    const rise = async (page, pick) => p.evaluate(async ([page, pick]) => { DQ.S.settings.reduceFx = false; if (pick) DQ.ui.taskChoice[page] = pick; DQ.go(page); DQ.ui.render(false); document.getElementById('fx').replaceChildren(); const ok = DQ.flowXp('fishing', 7); await new Promise(r => setTimeout(r, 60)); const f = document.querySelector('#fx .xp-flow'), z = DQ.zoom || 1, x = f && parseFloat(f.style.left) * z, y = f && parseFloat(f.style.top) * z, inside = s => { const e = document.querySelector(s), r = e && e.getBoundingClientRect(); return !!r && x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2; }; return { ok, now: inside('#nowcard'), scene: inside('#view .activity-scene'), card: inside('#view .illustrated-card.active') }; }, [page, pick]);
    assert.equal((await rise('fishing', 'shrimp')).scene, true, 'from the fish being caught'); await p.waitForTimeout(1300);
    const other = await rise('fishing', 'trout'); assert.equal(other.scene, false, 'never from another fish'); assert.equal(other.card || other.now, true); await p.waitForTimeout(1300);
    const away = await rise('mining'); assert.deepEqual([away.ok, away.now, away.scene], [true, true, false], 'on another page it rises from the Now card');
    await p.waitForFunction(() => document.querySelector('#skilldock .dk.xp-arrive[data-a="fishing"]'), null, { timeout: 4000 });
    assert.equal(await p.evaluate(() => { DQ.S.settings.reduceFx = true; const r = DQ.flowXp('fishing', 7); DQ.S.settings.reduceFx = false; return r; }), false, 'calm keeps still');

    /* the note about a note */
    assert.equal(await p.evaluate(() => DQ.noteActions({ key: 'orders:first', title: 'x', text: 'y' })[0].label), 'Open Notice board'); await p.evaluate(() => DQ.noteActions({ key: 'orders:first', title: 'x' })[0].fn()); assert.equal(await p.evaluate(() => DQ.ui.view), 'noticeboard'); await p.close();

    /* the opening, by keyboard */
    const q = await open(1920, 1080); await q.evaluate(() => localStorage.setItem('idlewick.intro', '1')); await q.reload(); await q.locator('#t-new').click(); await q.locator('#intro').waitFor();
    const where = () => q.evaluate(() => { const a = document.activeElement; return a.closest('#intro') ? a.dataset.op || a.id : 'OUT:' + (a.id || a.tagName); });
    for (let i = 0; i < 6; i++) { await q.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab'); assert.equal(await where(), 'skip', 'Tab ' + i); }
    await q.keyboard.press('Enter'); await q.locator('#letter-reply').waitFor(); await q.waitForTimeout(500); const seen = new Set(); for (let i = 0; i < 6; i++) { await q.keyboard.press('Tab'); seen.add(await where()); } assert.ok(seen.has('back') && seen.has('reply') && [...seen].every(x => !x.startsWith('OUT')), [...seen].join());
    await q.keyboard.press('Escape'); await q.locator('#intro').waitFor({ state: 'detached' }); assert.equal(await q.evaluate(() => document.getElementById('title').inert), false, 'the title is back'); await q.locator('#t-new').click(); await q.keyboard.press('Escape'); await q.locator('#letter-reply').click(); await q.locator('#crname').fill('Tamsin');
    for (const kit of ['sword', 'bow', 'staff']) { if (await q.locator(`.lw-tick[data-kit="${kit}"]`).count()) await q.locator(`.lw-tick[data-kit="${kit}"]`).click(); const n = await q.locator('#cr-note').evaluate(e => { const c = getComputedStyle(e), m = c.color.match(/\d+/g).map(Number); return { t: e.textContent, dark: Math.min(...m.slice(0, 3)), op: +c.opacity }; }); assert.match(n.t, /change weapons later/); assert.ok(n.dark > 230 && n.op === 1, kit + ': the note is pale on the dark village'); }
    await q.locator('#cr-go').click(); await q.waitForFunction(() => DQ.introState()?.beat === 'road'); await q.keyboard.press('Tab'); assert.equal(await where(), 'skip', 'on the road too'); await q.keyboard.press('Enter'); await q.waitForFunction(() => DQ.S.seen.intro === 1); assert.equal(await q.evaluate(() => document.getElementById('app').inert), false, 'the game answers again');
    assert.deepEqual(errs, []); console.log('PASS everyday screens: wide lists, View reward, the story’s Tab, the way back, XP’s start, the Notice board note');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
