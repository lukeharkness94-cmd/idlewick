/* Home once every boss is beaten, errands that grow, and the pick a skill page remembers (owner, 22 Dec 2026, second
   polish sweep: "One step plus three goals", "Grow with your level", "Last used, else best"; js/late_goals.js,
   js/daily.js, js/ui_core.js). Needs the preview server (IDLEWICK_URL). */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden, null, { timeout: 60000 });
    await p.evaluate(() => { const S = DQ.S; DQ.paused = true; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true; });

    /* 1 while a boss is left there is no late board */
    assert.deepEqual(await p.evaluate(() => [DQ.lateGoals().length, DQ.lateStep()]), [0, null], 'a new hero has no late goals');

    /* 2 every boss beaten: one step with one green button, Something else, and three other goals with true counts */
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (const q of D.QUESTS) if (q.main || q.obj.some(o => o.ev === 'boss')) S.q[q.id] = { s: 'done', p: q.obj.map(o => o.n) };
      for (const t of D.TOWNS) { S.towns[t.id] = { ...(S.towns[t.id] || {}), unlocked: true, boss: true }; S.beast.kills[t.boss] = 1; } S.settings.homeView = undefined; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.go('overview'); DQ.ui.render(true); });
    const read = () => p.evaluate(() => { const g = document.querySelector('.home-next'), card = g.getBoundingClientRect(); return { title: g.querySelector('.home-sugg h2')?.textContent.trim(), why: g.querySelector('.home-why')?.textContent.trim(),
      green: [...g.querySelectorAll('[data-ui-role="commit"]')].length, swap: !!g.querySelector('[data-do="homesuggestion"]'), step: DQ.lateStep()?.late, open: DQ.lateGoals().map(x => x.id),
      cards: [...g.querySelectorAll('.home-late-card')].map(c => { const r = c.getBoundingClientRect(); return { name: c.querySelector('b').textContent, said: c.querySelector('small').textContent, page: c.dataset.a, role: c.dataset.uiRole, inside: r.left >= card.left && r.right <= card.right && r.bottom <= innerHeight && c.scrollWidth <= c.clientWidth + 1 }; }) }; });
    assert.equal(await p.evaluate(() => DQ.regionBoss()), null, 'every boss is beaten');
    const one = await read();
    assert.ok(one.open.length >= 4, 'several goals are open: ' + one.open); assert.equal(one.green, 1, 'one green button: ' + JSON.stringify(one)); assert.ok(one.title && one.why && one.swap, JSON.stringify(one));
    assert.equal(one.cards.length, 3, 'three goals beneath: ' + JSON.stringify(one.cards));
    for (const c of one.cards) { assert.match(c.said, /^[\d,]+ of [\d,]+ \w+/); assert.equal(c.role, 'navigation'); assert.ok(c.inside, 'a goal card fits the note: ' + JSON.stringify(c)); }
    assert.ok(!one.cards.some(c => c.name === one.title), 'the step is not repeated below');
    /* Something else walks every open goal and comes back to the first; the pick is saved */
    const seen = [one.step]; for (let i = 0; i < one.open.length; i++) { await p.locator('.home-next [data-do="homesuggestion"]').click(); const r = await read(); assert.equal(r.green, 1, r.title); seen.push(r.step); }
    assert.deepEqual(seen.slice(0, -1).sort(), [...one.open].sort(), 'every open goal has its turn: ' + seen); assert.equal(seen.at(-1), one.step, 'and round again');
    assert.equal(await p.evaluate(() => DQ.S.lateGoal), one.step);
    /* a goal's card opens its page and starts nothing */
    const c = one.cards[0]; await p.locator('.home-late-card').first().click(); await p.waitForFunction(page => DQ.ui.view === page, c.page, { timeout: 30000 }); assert.equal(await p.evaluate(() => !!DQ.act), false);
    /* a finished goal leaves the board; an unknown one in a save is dropped */
    const rest = await p.evaluate(() => { const g = DQ.data.LATE_GOALS.find(x => x.id === 'houses'), c0 = g.count; g.count = () => ({ have: 8, need: 8 }); const ids = DQ.lateGoals().map(x => x.id); g.count = c0; const st = { lateGoal: 'nonsense' }; for (const f of DQ.saveChecks) { try { f(st); } catch (e) { /* other checks want a whole save */ } } return { ids, left: st.lateGoal }; });
    assert.ok(!rest.ids.includes('houses')); assert.equal(rest.left, undefined);
    await p.setViewportSize({ width: 1440, height: 900 }); await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); });
    for (const x of (await read()).cards) assert.ok(x.inside, '1440 x 900: a goal card fits the note: ' + JSON.stringify(x));
    await p.setViewportSize({ width: 1920, height: 1080 });

    /* 3 errands grow: a level 1 hero's are the old amounts, both numbers climb with the level and stay put for the day */
    const grow = await p.evaluate(() => DQ.data.DAILY_ERRANDS.map(e => ({ id: e.id, base: [e.target, e.reward], top: e.top, at: [1, 10, 25, 50, 75, 99].map(l => DQ.dailySize(e, l)) })));
    for (const e of grow) { assert.deepEqual([e.at[0].n, e.at[0].pay], e.base, e.id + ' starts where it did'); assert.equal(e.at[5].n, e.top, e.id + ' ends at its top');
      for (let i = 1; i < e.at.length; i++) { assert.ok(e.at[i].n >= e.at[i - 1].n && e.at[i].pay > e.at[i - 1].pay, e.id + ' climbs: ' + JSON.stringify(e.at)); assert.equal(e.at[i].n > 20 ? e.at[i].n % 5 : 0, 0, 'round amounts'); } }
    const day = await p.evaluate(() => { const D = DQ.data, S = DQ.S; for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[50]; } S.dailyErrands = null; const a = DQ.dailyOffers(); for (const sk of D.SKILLS) S.xp[sk.id] = D.XPF[90]; const b = DQ.dailyOffers();
      const g = a.find(e => e.kind === 'gather'), row = S.dailyErrands.rows.find(r => r.id === g.id), coins = S.coins; for (let i = 0; i < g.target; i++) DQ.qev(g.event, 'any', 1); return { a: a.map(e => [e.id, e.label, e.target, e.reward]), b: b.map(e => [e.id, e.label, e.target, e.reward]), row: { ...row }, paid: S.coins - coins, reward: g.reward, target: g.target, save: !!DQ.save() }; });
    assert.deepEqual(day.b, day.a, 'a level gained today does not move today’s errands');
    for (const [id, label, n] of day.a) assert.ok(label.includes(String(n)), id + ' says its own number: ' + label);
    assert.equal(day.row.n, day.target); assert.ok(day.save, 'the grown errands pass the save check');

    /* 4 a gathering page opens on what you last did there, else on the best you can do */
    const pick = await p.evaluate(async () => { const D = DQ.data, S = DQ.S, U = DQ.ui, open = sk => { DQ.go('settings'); U.taskChoice[sk] = undefined; DQ.act = null; DQ.go(D.SK[sk].page); return U.taskChoice[sk]; };
      S.lastPick = {}; const out = {}; for (const [sk, kind] of [['fishing', 'fish'], ['woodcutting', 'wood'], ['mining', 'mine']]) { const id = open(sk); out[sk] = { best: id, lvl: D.NODE[kind + ':' + id].lvl }; }
      S.lastPick = { woodcutting: 'normal' }; out.last = open('woodcutting'); S.lastPick = { woodcutting: 'no_such_tree' }; out.gone = open('woodcutting'); out.thief = open('thieving'); out.job = (D.NODE['thieve:' + out.thief] || {}).job || 'pick';
      S.lastPick = {}; DQ.startAct('wood', 'normal', { quiet: true }); out.saved = S.lastPick.woodcutting; DQ.stopAct(true); return out; });
    for (const sk of ['fishing', 'woodcutting', 'mining']) assert.ok(pick[sk].lvl > 30, sk + ' opens on a high spot, not the first: ' + JSON.stringify(pick[sk]));
    assert.equal(pick.last, 'normal'); assert.equal(pick.gone, pick.woodcutting.best, 'an unknown remembered tree falls back to the best'); assert.equal(pick.job, 'pick', 'thieving opens on a pocket'); assert.equal(pick.saved, 'normal', 'starting work is remembered');
    /* a hero whose level has outrun the road never lands on a spot in a town not reached yet */
    const home = await p.evaluate(() => { const D = DQ.data, S = DQ.S, U = DQ.ui, towns = S.towns; S.towns = { willowbrook: towns.willowbrook }; S.towns.willowbrook.boss = false; S.lastPick = {}; const out = {};
      for (const [sk, kind] of [['fishing', 'fish'], ['woodcutting', 'wood'], ['mining', 'mine'], ['thieving', 'thieve']]) { DQ.go('settings'); U.taskChoice[sk] = undefined; DQ.go(D.SK[sk].page); const id = U.taskChoice[sk]; out[sk] = [id, id && DQ.townUnlocked(D.NODE[kind + ':' + id].town)]; } S.towns = towns; S.towns.willowbrook.boss = true; return out; });
    for (const [sk, [id, open]] of Object.entries(home)) assert.ok(!id || open, sk + ' opens on something in reach: ' + id); assert.ok(home.mining[0] && home.woodcutting[0]);
    assert.deepEqual(errors, []); console.log('PASS the late-game board, errands that grow and remembered picks');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
