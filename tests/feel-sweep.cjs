/* The feel sweep (owner, 20 Dec 2026, four picks):
   1  a miss reads "Miss", never 0; a hit keeps its number
   2  a new hero's quest row offers First Steps (Choose your first job) and the idle Now card points at Home's next step
   3  a running task that meets its objective keeps running; the Now card names the next objective with a button that
      selects it without starting it, and the quest row rings that objective
   4  before Start the hero stands ready at the work spot (a still, placed rig in its rest pose), and Start keeps them
      on the same spot
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/feel-sweep.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.tut.hidden = true; DQ.S.settings.notify = false; DQ.ui.renderHud(); });
    await p.waitForTimeout(400);

    /* 2: First Steps is the way in */
    const first = await p.evaluate(() => ({ row: document.querySelector('#quest-strip')?.innerText || '', btn: !!document.querySelector('#quest-strip .qt-first[data-do="qstart"][data-a="first_steps"]'), now: document.querySelector('#nowcard')?.innerText || '' }));
    assert.match(first.row, /First Steps/, 'the quest row names First Steps');
    assert.ok(first.btn, 'the quest row offers Choose your first job');
    assert.match(first.now, /Start with Home.s next step/, 'the idle Now card points at Home');

    /* 1: a miss reads Miss, a hit its number */
    const splats = await p.evaluate(async () => { const box = document.createElement('div'); box.id = 'sp-foe'; document.body.appendChild(box);
      DQ.emit('splat', 'foe', 0, 'miss', 0); DQ.emit('splat', 'foe', 7, 'hit', 0); await new Promise(r => setTimeout(r, 900));
      const t = [...box.querySelectorAll('.splat')].map(e => e.textContent); box.remove(); return t; });
    assert.ok(splats.includes('Miss') && splats.includes('7') && !splats.includes('0'), 'splats: ' + splats.join(','));

    /* 4: standing ready before Start */
    await p.evaluate(() => { const S = DQ.S; S.unlocked.woodcutting = true; DQ.go('woodcutting'); DQ.ui.render(true); });
    await p.waitForTimeout(1200);
    const idle = await p.evaluate(() => { const w = document.querySelector('#view .activity-stage:not(.working) .scene-worker'); return w && { ready: w.classList.contains('ready'), still: getComputedStyle(w).animationName, left: w.style.left, rig: !!w.querySelector('.rig-front'), act: !!DQ.act }; });
    assert.ok(idle && idle.ready && idle.rig && !idle.act, 'a ready, rigged hero before Start: ' + JSON.stringify(idle));
    assert.equal(idle.still, 'none', 'the ready hero does not lean');
    await p.locator('#view .task-primary').first().click(); await p.waitForTimeout(1500);
    const work = await p.evaluate(() => { const w = document.querySelector('#view .activity-stage.working .scene-worker'); return w && { ready: w.classList.contains('ready'), left: w.style.left, act: DQ.act && DQ.act.kind }; });
    assert.ok(work && !work.ready && work.act === 'wood', 'working: ' + JSON.stringify(work));
    assert.equal(work.left, idle.left, 'Start keeps the hero on the same spot');
    await p.evaluate(() => { DQ.stopAct(); DQ.ui.render(true); }); await p.waitForTimeout(1200);
    assert.ok(await p.evaluate(() => !!document.querySelector('#view .activity-stage:not(.working) .scene-worker.ready .rig-front')), 'Stop returns the hero to the ready pose');

    /* 3: the nudge (Wren's timber route: chop logs, then the next part) */
    const n = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, q = D.QM.first_steps; DQ.ui.DO.openingchoice(); DQ.ui.DO.openingpick('kitchen'); for (let i = 0; i < 12; i++) DQ.closeModal();
      DQ.go('fishing'); DQ.ui.render(true); await new Promise(r => setTimeout(r, 300));
      document.querySelector('#view .task-primary').click(); await new Promise(r => setTimeout(r, 300));
      const act = DQ.act && DQ.act.kind + ':' + DQ.act.id; const i = q.obj.findIndex(o => o.t === 'catch' || /shrimp/.test(o.id || o.label || ''));
      S.q.first_steps.p[i] = q.obj[i].n - 1; DQ.give('raw_shrimp', 1); DQ.qev && DQ.qev('catch', DQ.act.id, 1);
      if (DQ.objProg(q, S.q.first_steps, i) < q.obj[i].n) { S.q.first_steps.p[i] = q.obj[i].n; DQ.emit('objdone', 'first_steps', i, i + 1); }
      await new Promise(r => setTimeout(r, 400));
      return { act, still: DQ.act && DQ.act.kind + ':' + DQ.act.id, now: document.querySelector('#nowcard .now-nudge')?.innerText || '', ring: document.querySelector('#quest-strip')?.classList.contains('qt-nudge') };
    });
    assert.equal(n.still, n.act, 'work carries on after the objective is met');
    assert.match(n.now, /Next: /, 'the Now card names the next objective: ' + n.now);
    assert.ok(n.ring, 'the quest row rings the next objective');
    await p.locator('#nowcard .now-nudge .btn').click(); await p.waitForTimeout(600);
    const after = await p.evaluate(() => ({ view: DQ.ui.view, act: DQ.act && DQ.act.kind + ':' + DQ.act.id }));
    assert.equal(after.act, n.act, 'Next selects without starting or stopping anything');
    assert.notEqual(after.view, 'fishing', 'Next opens the next part');

    assert.deepEqual(errors, [], 'page errors');
    console.log('feel-sweep: Miss, First Steps pointers, the objective nudge and the ready hero all pass');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
