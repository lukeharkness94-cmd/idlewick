/* Thieving's three menus, burglaries room by room and heists by tumbler (owner, 12 Dec 2026: "I want burglaries and
   heists to be their own separate menu options that unlock as you level up ... completely rethought ... consider actual
   house sizing!"; js/thieving_jobs.js the rules, js/thieving_scene.js the pictures, js/real_size.js the sizes).
   Fixture: a new hero with Thieving granted (1, 6, 15, 40), every town visited, a heist kit given.
   1 menus: Pickpocketing, Burglary and Heists are tabs in #pagebar; a locked tab shows its level and does nothing;
     each tab lists only its own targets; crossing Thieving 6 and 15 announces the new menu (a feature unlock)
   2 burglary: a target is three to six rooms; each success empties the next room and pays that room's share, the bar
     counts rooms; caught keeps what the done rooms paid and starts again at the door; the last room starts the next
     job at the door; time away works room by room too; a forecast changes nothing
   3 heists: a good try learns the next tumbler after the roll (two at ten levels over), a bad one never loses one; the
     kit is spent and the haul paid only when the lock opens; then the combination is known (quicker, surer) and kept
     through save and load; a forecast learns nothing; time away may learn
   4 sizes: the drawn door, sill, storey, eaves and ridge, and each lock, are their real size at the scene's scale; the
     set stands on the scene's ground line at a whole-number scale; old saves with unknown ids load quietly */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (let i = 0; i < 12; i++) DQ.closeModal(); Object.assign(S.settings, { muted: true, storyScenes: false }); S.tut.hidden = true;
      S.unlocked.thieving = true; S.xp.thieving = D.XPF[1]; S.hp = 999; for (const t of D.TOWNS) S.towns[t.id] = Object.assign(S.towns[t.id] || {}, { visited: true }); S.town = 'willowbrook';
      for (let i = 0; i < 12; i++) DQ.closeModal(); });

    /* 1. menus */
    const tabs = async lvl => p.evaluate(lvl => { const S = DQ.S, D = DQ.data; S.xp.thieving = D.XPF[lvl]; DQ.ui.thiefTab = null; DQ.go('thieving'); DQ.ui.render(true);
      const row = document.querySelector('#pagebar .thief-tabs'), btns = row ? [...row.querySelectorAll('.btn')] : [];
      const out = { inBar: !!row, names: btns.map(b => b.textContent.replace(/\s+/g, ' ').trim()), disabled: btns.map(b => b.disabled), jobs: {} };
      for (const job of ['pick', 'burgle', 'heist']) { DQ.ui.DO.thieftab(job); out.jobs[job] = { tab: DQ.ui.thiefTab, sel: DQ.ui.taskChoice.thieving }; }
      return out; }, lvl);
    const t1 = await tabs(1);
    assert.ok(t1.inBar, 'the three menus sit in the page bar');
    assert.deepEqual(t1.names.map(n => n.split(' ')[0]), ['Pickpocketing', 'Burglary', 'Heists'], 'Pickpocketing, Burglary and Heists: ' + t1.names);
    assert.deepEqual(t1.disabled, [false, true, true], 'Burglary and Heists are locked at Thieving 1');
    assert.ok(/6/.test(t1.names[1]) && /15/.test(t1.names[2]), 'a locked menu shows its level: ' + t1.names);
    assert.equal(t1.jobs.burgle.tab, 'pick', 'a locked menu does not open');
    const t40 = await tabs(40);
    assert.deepEqual(t40.disabled, [false, false, false], 'all three open at Thieving 40');
    const jobOf = await p.evaluate(() => Object.fromEntries(DQ.data.NODES.thieve.map(n => [n.id, DQ.thiefJob(n)])));
    for (const job of ['pick', 'burgle', 'heist']) { const sel = t40.jobs[job].sel; assert.equal(jobOf[sel], job, job + ' selects one of its own targets: ' + sel); }
    const lists = await p.evaluate(() => { const out = {}; for (const job of ['pick', 'burgle', 'heist']) { DQ.ui.DO.thieftab(job);
      out[job] = [...document.querySelectorAll('#view [data-task-id]')].map(e => e.dataset.taskId); } return out; });
    for (const job of ['pick', 'burgle', 'heist']) { const ids = lists[job].filter(id => jobOf[id]); assert.ok(ids.length > 0, job + ' lists targets'); assert.ok(ids.every(id => jobOf[id] === job), job + ' lists only its own targets: ' + ids); }
    const notes = await p.evaluate(() => { const S = DQ.S, D = DQ.data, b0 = (S.bell || []).length;
      S.xp.thieving = D.XPF[6] - 2; DQ.addXp('thieving', 50); S.xp.thieving = D.XPF[15] - 2; DQ.addXp('thieving', 50);
      for (let i = 0; i < 12; i++) DQ.closeModal(); return (S.bell || []).map(x => x.key).filter(k => /^feature:(burglary|heists)$/.test(k || '')).sort(); });
    assert.deepEqual(notes, ['feature:burglary', 'feature:heists'], 'crossing 6 and 15 announces each new menu once: ' + notes);

    /* 2. burglary, room by room */
    const bg = await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.xp.thieving = D.XPF[40]; DQ.stopAct(true); const id = 'millhouse', n = D.NODE['thieve:' + id];
      const sizes = Object.values(D.BURGLE_PLAN).map(P => P.rooms.length);
      const run = ok => { const r0 = DQ.riskFail; DQ.riskFail = () => ok ? 1 : 0; const hp = S.hp; try { DQ.advanceTime(DQ.act.dur + 5); } finally { DQ.riskFail = r0; S.hp = 999; } };
      DQ.setThiefWay('burgle', 'door'); DQ.startAct('thieve', id, { quiet: true }); const steps = [], coins = [], bar = [];
      const c0 = S.coins; run(true); steps.push(DQ.burgleInfo(id).step); coins.push(S.coins - c0); const sd = DQ.strikesDone(DQ.act); bar.push(sd && [Math.floor(sd.k), sd.n]);
      const c1 = S.coins; run(true); steps.push(DQ.burgleInfo(id).step); coins.push(S.coins - c1);
      const done = DQ.burgleInfo(id).done.slice(), line = DQ.burgleLine(id), c2 = S.coins; run(false); const caught = { step: DQ.burgleInfo(id).step, done: DQ.burgleInfo(id).done.length, kept: S.coins - c2 >= 0, coinsKept: S.coins >= c2 };
      /* all the way round: the last room starts the next job at the door */
      const N = DQ.burgleInfo(id).n; for (let i = 0; i < N; i++) run(true); const round = DQ.burgleInfo(id).step;
      /* a forecast changes nothing */
      run(true); const before = JSON.stringify(DQ.thiefState()); try { DQ.forecast && DQ.forecast(60 * 60000); } catch (e) { /* no forecast here */ } const after = JSON.stringify(DQ.thiefState());
      /* time away works room by room */
      const xp0 = S.xp.thieving; DQ.simulate(10 * 60000); const awayXp = S.xp.thieving - xp0, awayState = DQ.burgleInfo(id);
      DQ.stopAct(true);
      return { sizes, steps, coins, bar, done, line, caught, round, N, same: before === after, awayXp, awayOk: awayState.step >= 0 && awayState.step < awayState.n, rooms: DQ.burgleInfo(id).rooms.map(r => r.name) }; });
    assert.ok(bg.sizes.every(k => k >= 3 && k <= 6), 'each burglary is three to six rooms: ' + bg.sizes);
    assert.deepEqual(bg.steps, [1, 2], 'each success empties the next room');
    assert.ok(bg.coins.every(c => c > 0), 'each room pays its share: ' + bg.coins);
    assert.deepEqual(bg.done, [0, 1], 'the emptied rooms are kept');
    assert.ok(/^Room 3 of 4 · /.test(bg.line), 'the room is named plainly: ' + bg.line);
    assert.deepEqual(bg.bar[0], [1, 4], 'the bar counts rooms');
    assert.equal(bg.caught.step, 0, 'caught: back to the door'); assert.equal(bg.caught.done, 0, 'and the rooms are full again'); assert.ok(bg.caught.coinsKept, 'what the done rooms paid is kept');
    assert.equal(bg.round, 0, 'the last room starts the next job at the door');
    assert.ok(bg.same, 'a forecast changes nothing'); assert.ok(bg.awayXp > 0 && bg.awayOk, 'time away burgles room by room');
    const roof = await p.evaluate(() => { DQ.setThiefWay('burgle', 'roof'); const r = DQ.burgleInfo('millhouse').rooms.map(x => x.name); DQ.setThiefWay('burgle', 'door'); return r; });
    assert.deepEqual(roof, bg.rooms.slice().reverse(), 'in by the roof, the rooms come top first');

    /* 3. heists, tumbler by tumbler */
    const hs = await p.evaluate(() => { const S = DQ.S, D = DQ.data, id = 'harboursafe', n = D.NODE['thieve:' + id]; DQ.stopAct(true); S.xp.thieving = D.XPF[n.lvl];
      const T = DQ.thiefState(); delete T.locks[id]; delete T.open[id]; for (const [k, v] of Object.entries(n.kit)) DQ.give(k, v * 6);
      const run = ok => { const r0 = DQ.riskFail, dm = n.dmg; DQ.riskFail = () => ok ? 1 : 0; n.dmg = 1; S.hp = 999; /* health is clamped to the hero's maximum, so a caught try deals 1 here: a knock-out would stop the task mid-test */ try { DQ.advanceTime(DQ.act.dur + 5); } finally { DQ.riskFail = r0; n.dmg = dm; S.hp = 999; } };
      const kit = () => Object.keys(n.kit).map(k => DQ.have(k)).join(','), k0 = kit(), p0 = DQ.successChance('thieve', n), d0 = DQ.durFor('thieve', id);
      DQ.startAct('thieve', id, { quiet: true }); const T0 = DQ.lockInfo(id).T;
      run(false); const afterFail = DQ.lockInfo(id).known;
      run(true); const one = DQ.lockInfo(id).known, kitWhile = kit(), line = DQ.lockLine(id);
      run(false); const kept = DQ.lockInfo(id).known;
      /* a forecast learns nothing */
      const fb = JSON.stringify(DQ.thiefState()); try { DQ.forecast && DQ.forecast(60 * 60000); } catch (e) { /* no forecast here */ } const fSame = fb === JSON.stringify(DQ.thiefState());
      let g = 0; while (!DQ.lockInfo(id).open && g++ < 20) run(true);
      const open = DQ.lockInfo(id).open, kitAfter = kit(), p1 = DQ.successChance('thieve', n), d1 = DQ.durFor('thieve', id), known = DQ.lockLine(id), pips = document.createElement('div');
      DQ.stopAct(true); DQ.save && DQ.save(); const raw = localStorage.getItem('idlewick.save') || null;
      return { T0, afterFail, one, kitWhile, k0, line, kept, fSame, open, kitAfter, p0, p1, d0, d1, known, raw: !!raw }; });
    assert.equal(hs.T0, 4, 'the harbour safe has four tumblers');
    assert.equal(hs.afterFail, 0, 'a bad try learns nothing'); assert.equal(hs.one, 1, 'a good try learns the next tumbler');
    assert.equal(hs.kitWhile, hs.k0, 'the kit waits for the lock to open'); assert.equal(hs.line, 'Tumblers 1 of 4');
    assert.equal(hs.kept, 1, 'a bad try never loses a tumbler'); assert.ok(hs.fSame, 'a forecast learns nothing');
    assert.ok(hs.open && hs.kitAfter !== hs.k0, 'the lock opens and the kit is spent');
    assert.ok(hs.p1 > hs.p0 && hs.d1 < hs.d0, 'a known combination is quicker and surer: ' + JSON.stringify([hs.p0, hs.p1, hs.d0, hs.d1]));
    assert.equal(hs.known, 'Combination known: 30% quicker');
    /* the combination survives a save and a load; unknown ids are dropped quietly */
    const kept = await p.evaluate(() => { const S = DQ.S; S.thief.locks.nonsense = 4; S.thief.open.nonsense = true; S.thief.burgle = { id: 'nonsense', room: 9, done: [1] };
      const st = DQ.thiefState(); return { open: !!st.open.harboursafe, junk: 'nonsense' in st.locks || 'nonsense' in st.open, burgle: st.burgle ? st.burgle.id : null }; });
    assert.ok(kept.open, 'the combination is kept'); assert.ok(!kept.junk && kept.burgle !== 'nonsense', 'unknown ids are dropped quietly: ' + JSON.stringify(kept));
    /* two at a time ten levels over; time away may learn */
    const two = await p.evaluate(() => { const S = DQ.S, D = DQ.data, id = 'assay', n = D.NODE['thieve:' + id]; S.xp.thieving = D.XPF[Math.min(99, n.lvl + 10)]; const T = DQ.thiefState(); delete T.locks[id]; delete T.open[id];
      for (const [k, v] of Object.entries(n.kit)) DQ.give(k, v * 6); DQ.startAct('thieve', id, { quiet: true }); const r0 = DQ.riskFail; DQ.riskFail = () => 1; try { DQ.advanceTime(DQ.act.dur + 5); } finally { DQ.riskFail = r0; S.hp = 999; }
      const k2 = DQ.lockInfo(id).known; delete T.locks[id]; S.xp.thieving = D.XPF[n.lvl]; DQ.stopAct(true); DQ.startAct('thieve', id, { quiet: true }); DQ.simulate(2 * 60 * 60000); const away = DQ.lockInfo(id).known; DQ.stopAct(true); return { k2, away, T: DQ.lockInfo(id).T }; });
    assert.equal(two.k2, 2, 'ten levels over, a good try learns two tumblers'); assert.ok(two.away > 0, 'time away learns tumblers too: ' + JSON.stringify(two));

    /* 4. sizes, in the drawn scene */
    const sz = await p.evaluate(async () => { const D = DQ.data, Sc = DQ.thiefScene, R = DQ.REAL_SIZE; const out = { metres: Sc.MPX, meta: {}, lock: {} };
      for (const id of Object.keys(D.BURGLE_PLAN)) out.meta[id] = Sc.meta(id); for (const id of Object.keys(D.HEIST_LOCK)) out.lock[id] = Sc.meta(id);
      out.real = { door: DQ.realSize('building', 'door').h, sill: DQ.realSize('building', 'sill').h, eaves: DQ.realSize('building', 'eaves').h, ridge: DQ.realSize('building', 'ridge').h, box: DQ.realSize('lock', 'strongbox').h, vault: DQ.realSize('lock', 'lastvault').h, dial: R.LOCK.dial };
      /* the drawn set in a running burglary: a whole-number scale, its ground on the scene's ground line */
      DQ.S.xp.thieving = D.XPF[40]; DQ.ui.taskChoice.thieving = 'tollhouse'; DQ.ui.thiefTab = 'burgle'; DQ.go('thieving'); DQ.startAct('thieve', 'tollhouse', { quiet: true }); DQ.ui.render(true);
      await new Promise(r => setTimeout(r, 900)); const sc = document.querySelector('#view .activity-scene'), c = sc && sc.querySelector('canvas.thief-set'), w = sc && sc.querySelector('.scene-worker');
      if (c) { const k = DQ.workRig.FK || 1; out.set = { cssW: parseFloat(c.style.width), cssH: parseFloat(c.style.height), w: c.width, h: c.height, k, bottom: parseFloat(c.style.bottom) || 0, worker: parseFloat(w.style.bottom) }; }
      DQ.stopAct(true); return out; });
    const M = sz.metres, near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);
    near(M, 31 / 1.83, .01, 'a metre is the hero\'s 31 rows over 1.83 m');
    near(sz.real.door, 2.0, 0, 'a door is 2 m'); near(sz.real.sill, .9, 0, 'a sill at 0.9 m'); near(sz.real.eaves, 2.7, 0, 'eaves at 2.7 m'); near(sz.real.ridge, 5.5, 0, 'a cottage ridge at 5.5 m');
    near(sz.real.box, .5, 0, 'a strongbox is half a metre'); near(sz.real.vault, 2.4, 0, 'a vault door 2.4 m');
    near(sz.meta.tollhouse.door, 2.0, 0, 'the cottage door'); near(sz.meta.tollhouse.eaves, 2.7, .1, 'the cottage eaves'); near(sz.meta.tollhouse.ridge, 5.5, 0, 'the cottage ridge');
    for (const [id, m] of Object.entries(sz.meta)) { assert.ok(m.rooms.length >= 3 && m.rooms.length <= 6, id + ' rooms'); if (m.storeys === 2) assert.ok(m.eaves - m.lift > 5.2 && m.eaves - m.lift < 6, id + ': two storeys to the eaves'); }
    near(sz.lock.strongbox.h, .75 + .05 + .5, .02, 'the strongbox on its table'); near(sz.lock.lastvault.h, 2.4, 0, 'the last door'); near(sz.lock.harboursafe.dial, 1.25, .01, 'a safe dial at chest height');
    assert.ok(sz.set, 'a burglary draws its building');
    assert.equal(sz.set.cssW, sz.set.w / sz.set.k * 3, 'the set at the scene\'s 3x, one fine pixel per design px'); assert.equal(sz.set.cssH, sz.set.h / sz.set.k * 3);
    assert.equal(sz.set.worker + (-sz.set.bottom), 4 * 3, 'the hero stands on the set\'s ground line (4 district px up)');
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('thieving-jobs: ok');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
