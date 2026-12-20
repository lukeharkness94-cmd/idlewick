/* Beastmastery captures mythical beasts, and eggs are lucky finds (owner, 26 and 28 Nov 2026; js/beast_capture.js).
   Hunting kills real game for drops; Beastmastery catches mythical beasts (D.MYTHS) with a crafted capture tool and
   Cooking bait. Capture is a trust loop (owner, 4 Dec 2026): a species is Wary, Curious or Trusting; each try is an
   approach and a read answered with Calm, Call or Feed; a good read moves it up a stage, a bad one back (never below
   Wary) and the beast stays; at Trusting the trap springs. Checks: the gate (Beastmastery level, the tool that suits
   the beast, its bait), the long-run odds and their bounds (lower beasts easier the higher you are), two good reads
   keeping the beast once (no egg, tool used, a bait a try), a repeat letting it go (tool kept), a bad read (30% XP,
   bait used, nothing awarded, the beast still there), the trust rules (sections 14 to 17: stages, what is learned and
   when, the standing instruction, a live answer, the read odds and the expected tries, time away), the tier kit and stopping when it runs
   out, companions from ordinary animals let go on load, save and reload, offline catch-up matching the same work done in
   small steps, forecasts never awarding a beast, an expedition already out still coming back once while no new one can
   be sent, egg drops hooked into skills and fights at their rare rates and never in forecasts, the Collection showing
   those odds, and the Capture tab itself.
   Needs the preview server (IDLEWICK_URL, default port 8765). Isolated test hero with granted levels and items. */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Capture QA'); await p.locator('#cr-go').click();
    /* the game started, not a fixed wait (the opening's fine first draws can take longer on a loaded machine) */
    await p.waitForFunction(() => window.DQ && DQ.started && document.querySelector('#title').hidden, null, { timeout: 60000 });
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; Object.assign(S.settings, { muted: true, notify: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal && DQ.closeModal();
      S.unlocked.hunting = true; S.unlocked.beastmastery = true; S.xp.hunting = D.XPF[30]; S.xp.beastmastery = D.XPF[10]; });
    /* 1. the gate: Beastmastery at the beast's level, the tool that suits it, its bait; the skill must be learned; only
       mythical beasts can be captured (a hunting animal or a combat creature cannot) */
    const r1 = await p.evaluate(() => { const S = DQ.S, C = DQ.KIND_EXT.capture; delete S.inv.wooden_trap; delete S.inv.seed_cake; const a = C.check('thimblefox'); S.inv.wooden_trap = 2; const b = C.check('thimblefox'); S.inv.seed_cake = 3; const c = C.check('thimblefox');
      const high = C.check('eclipse_roc'); S.unlocked.beastmastery = false; const d = C.check('thimblefox'); S.unlocked.beastmastery = true;
      return { a, b, c, d, high, valid: C.valid('thimblefox'), animal: C.valid('chicken'), invalid: C.valid('goblin'), kit: DQ.captureKit('griffin').tool, net: DQ.captureKit('firebird').tool, halter: DQ.captureKit('kirin').tool }; });
    assert.match(r1.a, /Wooden trap/); assert.match(r1.b, /Seed cake/); assert.equal(r1.c, ''); assert.match(r1.d, /Learn Beastmastery/); assert.match(r1.high, /Needs Beastmastery 95/);
    assert.equal(r1.valid, true); assert.equal(r1.animal, false); assert.equal(r1.invalid, false); assert.deepEqual([r1.kit, r1.net, r1.halter], ['ironjaw_cage', 'starwoven_net', 'rope_halter']);
    /* 2. the long-run odds a try with the right answers (two good reads in a row): 55% + 2.5% per Beastmastery level above the beast, kept between 35% and 90% */
    const r2 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, at = (l, id) => { S.xp.beastmastery = D.XPF[l]; return +DQ.captureChance(id).toFixed(3); };
      const out = { even: at(21, 'prismkite'), low: at(1, 'eclipse_roc'), high: at(99, 'thimblefox'), plus: at(12, 'candletoad') }; S.xp.beastmastery = D.XPF[10]; return out; });
    assert.deepEqual(r2, { even: .55, low: .35, high: .9, plus: .65 });
    /* 3. two good reads keep the beast (no egg): Wary to Curious pays 30% and keeps nothing, then the trap springs; the
       tool is used once, a bait a try, XP paid, recorded once; its kind stays Curious afterwards */
    const r3 = await p.evaluate(() => { const S = DQ.S, rnd = Math.random; S.inv.wooden_trap = 2; S.inv.seed_cake = 4; DQ.startAct('capture', 'thimblefox'); const w0 = DQ.captureTrust('thimblefox'), xa = S.xp.beastmastery;
      Math.random = () => .01; DQ.KIND_EXT.capture.done(DQ.act); const mid = { trust: DQ.captureTrust('thimblefox'), owned: !!S.pets.owned.wild_thimblefox, traps: S.inv.wooden_trap, bait: S.inv.seed_cake, count: DQ.act.count }, px = S.xp.beastmastery - xa;
      const x0 = S.xp.beastmastery; DQ.KIND_EXT.capture.done(DQ.act); Math.random = rnd; window.__r3 = { w0, mid, after: DQ.captureTrust('thimblefox'), ratio: +(px / (S.xp.beastmastery - x0)).toFixed(1) };
      return { owned: !!S.pets.owned.wild_thimblefox, egg: !!DQ.eggOf('wild_thimblefox'), traps: S.inv.wooden_trap, bait: S.inv.seed_cake, xp: S.xp.beastmastery - x0, count: DQ.act.count, kept: S.pets.capture.kept, events: S.pets.events.filter(e => e.kind === 'capture' && e.id === 'wild_thimblefox').length, kind: DQ.act.kind, name: DQ.mythName('thimblefox') }; });
    assert.deepEqual({ ...r3, xp: r3.xp > 0 }, { owned: true, egg: false, traps: 1, bait: 2, xp: true, count: 1, kept: 1, events: 1, kind: 'capture', name: 'Thimblefox' });
    assert.deepEqual(await p.evaluate(() => window.__r3), { w0: 0, mid: { trust: 1, owned: false, traps: 2, bait: 3, count: 0 }, after: 1, ratio: .3 });
    /* 4. again: already yours, so it is let go: XP, no duplicate, tool kept, bait used */
    const r4 = await p.evaluate(() => { const S = DQ.S, rnd = Math.random, n0 = Object.keys(S.pets.owned).length, x0 = S.xp.beastmastery; Math.random = () => .01; DQ.KIND_EXT.capture.done(DQ.act); Math.random = rnd;
      return { n: Object.keys(S.pets.owned).length - n0, traps: S.inv.wooden_trap, bait: S.inv.seed_cake, released: S.pets.capture.released, xp: S.xp.beastmastery - x0, kept: S.pets.capture.kept }; });
    assert.equal(r4.n, 0); assert.equal(r4.traps, 1); assert.equal(r4.bait, 1); assert.equal(r4.released, 1); assert.ok(r4.xp > 0); assert.equal(r4.kept, 1);
    /* 5. a bad read: 30% of the XP, nothing awarded, the tool kept, the bait used, the task carries on with the same beast (still Wary); the beast is named once tried */
    const r5 = await p.evaluate(() => { const S = DQ.S, rnd = Math.random; S.inv.seed_cake = 3; DQ.stopAct(); const unnamed = DQ.mythName('bellhare'); DQ.startAct('capture', 'bellhare'); const full = DQ.captureXp('bellhare', true), part = DQ.captureXp('bellhare', false);
      Math.random = () => .999; DQ.KIND_EXT.capture.done(DQ.act); Math.random = rnd; return { unnamed, named: DQ.mythName('bellhare'), owned: !!S.pets.owned.wild_bellhare, traps: S.inv.wooden_trap, bait: S.inv.seed_cake, ratio: +(part / full).toFixed(1), still: DQ.act && DQ.act.kind, escaped: S.pets.capture.escaped, tries: S.pets.capture.tries.bellhare, trust: DQ.captureTrust('bellhare') }; });
    assert.deepEqual(r5, { unnamed: '???', named: 'Bellhare', owned: false, traps: 1, bait: 2, ratio: .3, still: 'capture', escaped: 1, tries: 1, trust: 0 });
    /* 6. tier kit: an Intermediate winged beast needs a fowling net and scent bait; one bait per try; running out stops the task */
    const r6 = await p.evaluate(() => { const S = DQ.S, C = DQ.KIND_EXT.capture, rnd = Math.random; DQ.stopAct(); S.xp.beastmastery = DQ.data.XPF[25]; delete S.inv.fowling_net; delete S.inv.scent_bait;
      const noTool = C.check('prismkite'); S.inv.fowling_net = 1; const noBait = C.check('prismkite'); S.inv.scent_bait = 2; const ok = DQ.startAct('capture', 'prismkite');
      Math.random = () => .999; C.done(DQ.act); const left = S.inv.scent_bait; C.done(DQ.act); Math.random = rnd; return { noTool, noBait, ok, left, net: S.inv.fowling_net, stopped: !DQ.act }; });
    assert.match(r6.noTool, /Fowling net/); assert.match(r6.noBait, /Scent bait/); assert.equal(r6.ok, true); assert.equal(r6.left, 1); assert.equal(r6.net, 1); assert.equal(r6.stopped, true);
    /* 7. forecasts never award a beast or an egg */
    const r7 = await p.evaluate(() => { const S = DQ.S, rnd = Math.random; S.inv.wooden_trap = 2; S.inv.seed_cake = 2; S.pets.capture.trust.candletoad = 1; DQ.startAct('capture', 'candletoad'); Math.random = () => 0; DQ.forecasting = true;
      try { DQ.KIND_EXT.capture.done(DQ.act); var egg = DQ.eggDrop('kill'); } finally { DQ.forecasting = false; Math.random = rnd; }
      const r = { owned: !!S.pets.owned.wild_candletoad, egg, eggs: DQ.eggs().length, trust: DQ.captureTrust('candletoad'), learned: Object.keys(S.pets.capture.reads.candletoad || {}).length }; delete S.pets.capture.trust.candletoad; DQ.stopAct(); return r; });
    assert.deepEqual(r7, { owned: false, egg: false, eggs: 0, trust: 1, learned: 0 }, 'a forecast keeps no beast, moves no trust and learns nothing');
    /* 8. offline catch-up and the same time in small steps do the same work */
    /* the live world-event clock runs on real time between steps and draws from the same random stream, so a busy machine
       shifted the stepped run's luck (26 Nov); it isn't what this compares, so it is held still here */
    const r8 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, snap = JSON.stringify(S), rnd = Math.random, W = DQ.worldState, next0 = W && W.next; if (W) W.next = Infinity;
      const seeded = () => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
      const run = chunks => { DQ.S = JSON.parse(snap); DQ.fxDirty(); DQ.S.inv.wooden_trap = 40; DQ.S.inv.seed_cake = 400; DQ.S.xp.beastmastery = D.XPF[14]; Math.random = seeded(); DQ.startAct('capture', 'tideglass', { quiet: true });
        for (let i = 0; i < chunks; i++) DQ.simulate(600000 / chunks); const out = { tries: DQ.S.pets.capture.tries.tideglass || 0, owned: !!DQ.S.pets.owned.wild_tideglass, xp: Math.round(DQ.S.xp.beastmastery), traps: DQ.S.inv.wooden_trap, bait: DQ.S.inv.seed_cake }; DQ.stopAct(); return out; };
      try { const one = run(1), many = run(60); const flip = DQ.captureXpShown('tideglass', true) - DQ.captureXpShown('tideglass', false); return { one, many, flip }; } finally { Math.random = rnd; DQ.S = JSON.parse(snap); DQ.fxDirty(); if (W) W.next = next0; } });
    assert.ok(r8.one.tries > 20, 'ten minutes of captures: ' + JSON.stringify(r8)); assert.ok(Math.abs(r8.one.tries - r8.many.tries) <= 1, JSON.stringify(r8)); assert.equal(r8.one.owned, true); assert.equal(r8.many.owned, true);
    /* the same work either way (tries above, within one); the luck can differ (see engine.js act.t0); a real double-count
       or lost step would be far outside 10% */
    assert.ok(Math.abs(r8.one.xp - r8.many.xp) <= Math.max(5 * r8.flip, r8.one.xp * .10), JSON.stringify(r8)); assert.equal(r8.one.traps, 39); assert.equal(r8.many.traps, 39); assert.equal(400 - r8.one.bait, r8.one.tries, 'one bait per try');
    /* 9. save and reload: the captured beast, the capture record and a running capture all come back; a companion caught
       from an ordinary animal before 28 Nov 2026 is let go with a note (owner: "Get rid") */
    /* section 8 runs twenty minutes of simulation in one go, which blocks the page; on a loaded machine that took over
       30 s (6 Dec 2026) and the paused game loop had not ticked since, so the reload saved its stale last tick and Continue
       credited the block as time away, spending the three baits before the check. One tick first (paused: it only
       brings the loop's clock up to date). */
    await p.evaluate(() => { DQ.tick(); const S = DQ.S; S.inv.wooden_trap = 3; S.inv.seed_cake = 3; S.pets.owned.wild_chicken = { bondXp: 0, trainingUntil: 0 }; S.pets.active = 'wild_chicken'; DQ.startAct('capture', 'thimblefox'); DQ.save(); });
    await p.reload(); await p.locator('#t-cont').click(); await p.waitForFunction(() => window.DQ && DQ.started && document.querySelector('#title').hidden && DQ.act, null, { timeout: 60000 });
    const r9 = await p.evaluate(() => ({ owned: !!DQ.S.pets.owned.wild_thimblefox, kept: DQ.S.pets.capture && DQ.S.pets.capture.kept, act: DQ.act && DQ.act.kind + ':' + DQ.act.id, chicken: !!DQ.S.pets.owned.wild_chicken, active: DQ.S.pets.active, note: (DQ.S.log || []).some(l => /let go/.test(l.m)) }));
    assert.deepEqual(r9, { owned: true, kept: 1, act: 'capture:thimblefox', chicken: false, active: null, note: true });
    /* 10. expeditions: none can be sent; one already out comes back once */
    const r10 = await p.evaluate(() => { const S = DQ.S, now = Date.now(); S.coins = 5000; const sent = DQ.sendBeastTrap('bond_wolf', 'basic');
      S.pets.expedition = { species: 'bond_wolf', tier: 'basic', sent: now - 3600000, due: now - 1, roll: 0 }; const first = DQ.resolveBeastTrap(), second = DQ.resolveBeastTrap();
      return { sent, first, second, out: S.pets.expedition, egg: !!DQ.eggOf('bond_wolf') || !!S.pets.owned.bond_wolf }; });
    assert.deepEqual(r10, { sent: false, first: true, second: false, out: null, egg: true });
    /* 11. eggs as lucky finds: rare rates, hooked into skills and fights, never in forecasts, only beasts you could have */
    const r11 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, rnd = Math.random; for (const k of Object.keys(S.xp)) S.xp[k] = Math.max(S.xp[k], D.XPF[40]); DQ.fxDirty();
      const rates = [D.EGG_DROP.action, D.EGG_DROP.kill]; S.towns.mossbarrow = { visited: true, boss: false }; const pool0 = DQ.eggPool();
      const e0 = DQ.eggs().length, ids0 = new Set(DQ.eggs().map(e => e.id)); Math.random = () => .5; for (let i = 0; i < 200; i++) { DQ.petRoll('skill', 'fishing'); for (const h of DQ.killHooks) h(D.MON.goblin); } const none = DQ.eggs().length - e0;
      Math.random = () => 0; DQ.forecasting = true; const fc = DQ.eggDrop('action'); DQ.forecasting = false;
      const before = DQ.eggs().length; DQ.petRoll('skill', 'mining'); const fromSkill = DQ.eggs().length - before; const b2 = DQ.eggs().length; for (const h of DQ.killHooks) h(D.MON.goblin); const fromKill = DQ.eggs().length - b2; Math.random = rnd;
      return { rates, pool: pool0.length, none, fc, fromSkill: fromSkill >= 1, fromKill: fromKill >= 1, onlyPool: DQ.eggs().filter(e => !ids0.has(e.id)).every(e => !D.BEAST_SPECIES[e.id] || pool0.includes(e.id)) }; });
    assert.deepEqual(r11.rates, [1 / 2000, 1 / 500]); assert.ok(r11.pool >= 1, 'a beast is in the pool'); assert.equal(r11.none, 0); assert.equal(r11.fc, false); assert.equal(r11.fromSkill, true, r11.dbg); assert.equal(r11.fromKill, true, r11.dbg); assert.equal(r11.onlyPool, true);
    /* 12. the Collection shows those odds */
    const r12 = await p.evaluate(() => { DQ.ui.colTab = 'eggs'; DQ.go('collection'); const list = document.querySelector('#view .col-list'); return { text: list.innerText, odds: [...list.querySelectorAll('.col-odds')].map(e => e.dataset.tip || '') }; });
    /* two odds, a tool and a sword (text fit, 29 Nov 2026), as percentages (5 Dec 2026: never "1 in N"); Keep it short
       (6 Dec 2026): the row reads "Any task" and both odds sit in its tooltip */
    assert.match(r12.text, /Lucky find/); assert.ok(r12.odds.some(t => /[\d.]+% chance each skilling action, [\d.]+% chance each victory or catch/.test(t)), JSON.stringify(r12.odds));
    /* 13. the Capture tab: tier tabs, six cards, live kit counts, the step strip while running, unmet beasts unnamed */
    const r13 = await p.evaluate(() => new Promise(res => { const S = DQ.S; S.inv.wooden_trap = 3; S.inv.seed_cake = 3; DQ.ui.beastMode = 'capture'; DQ.ui.captureTier = 0; DQ.ui.taskChoice.beastmastery = 'thimblefox'; DQ.go('beastmastery'); DQ.stopAct(true); DQ.startAct('capture', 'thimblefox'); DQ.ui.render(false); DQ.emit('ui');
      const v = document.querySelector('#view'), out = { tabs: document.querySelectorAll('.ranch-tabs button').length, tiers: v.querySelectorAll('.hunt-tiers button').length, cards: v.querySelectorAll('.illustrated-card').length, count: v.querySelector('[data-b="count:wooden_trap"]')?.textContent, strip: !!v.querySelector('.hunt-track'), unknown: [...v.querySelectorAll('.illustrated-card.locked b')].every(b => b.textContent === '???') };
      DQ.paused = true; out.stages = [...v.querySelectorAll('.hunt-track-steps .ht-name')].map(e => e.textContent).join('>'); out.answer = v.querySelectorAll('.capture-answer button').length; out.plan = v.querySelectorAll('.capture-plan-row').length;
      DQ.emit('captureresult', { id: 'thimblefox', c: 0, r: 0, k: 0, s0: 1, s1: 0, ans: 'call', right: 0 }, DQ.data.MYTH.thimblefox);
      /* a busy machine can redraw the stage in between: read the result strip at once, else keep looking while the
         game still shows the result (1.6 s from the emit, timed on the same clock) rather than a fixed 50 ms */
      const t0 = performance.now(), look = () => { const li = document.querySelector('#view .hunt-track-steps li[data-st="fail"]'); if (!li && performance.now() - t0 < 1500) { DQ.emit('ui'); return setTimeout(look, 40); } out.fail = li?.dataset.i; out.text = document.querySelector('#view .hunt-track-out')?.textContent; DQ.stopAct(); res(out); }; look(); }));
    assert.deepEqual(r13, { tabs: 2, tiers: 5, cards: 6, count: '3', strip: true, unknown: true, stages: 'Wary>Curious>Trusting', answer: 3, plan: 2, fail: '1', text: 'Call was not what it wanted. Wary again.' });
    /* 14. trust rules on a fresh species: nothing stored is Wary; nothing about its answers is known or shown before a
       try; a wrong answer is learned after the roll and sets it back (never below Wary); a right one is learned and
       moves it up; two wrong ones name the third; the beast is there throughout */
    const r14 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, C = DQ.KIND_EXT.capture, rnd = Math.random, id = 'candletoad', m = D.MYTH[id], want = m.reads, wrong = st => D.READS.map(r => r.id).filter(a => a !== want[st]);
      S.xp.beastmastery = D.XPF[Math.max(10, m.bl)]; S.inv.wooden_trap = 5; S.inv.seed_cake = 40; delete S.pets.capture.trust[id]; delete S.pets.capture.reads[id]; delete S.pets.capture.plan[id]; delete S.pets.owned['wild_' + id];
      DQ.ui.beastMode = 'capture'; DQ.ui.captureTier = m.tier; DQ.ui.taskChoice.beastmastery = id; DQ.stopAct(true); DQ.go('beastmastery'); DQ.ui.render(false);
      const marks = () => [...document.querySelectorAll('#view .capture-plan .capture-ans i')].map(e => e.textContent).join('');
      const out = { wary: DQ.captureTrust(id), plan: DQ.capturePlan(id), marks0: marks(), line0: DQ.captureReadLine(id), unknown: D.READS.every(r => DQ.readKnown(id, 0, r.id) === undefined && DQ.readKnown(id, 1, r.id) === undefined), reads: want.every(a => !!D.READ[a]) };
      DQ.startAct('capture', id); const go = (st, ans, roll) => { DQ.setCapturePlan(id, st, ans); Math.random = () => roll; C.done(DQ.act); Math.random = rnd; return DQ.captureTrust(id); };
      out.wrongStays = go(0, wrong(0)[0], .999); out.knownWrong = DQ.readKnown(id, 0, wrong(0)[0]); out.stillUnknown = DQ.readKnown(id, 0, want[0]);
      go(0, wrong(0)[1], .999); out.third = DQ.readKnown(id, 0, want[0]); out.learned0 = DQ.readLearned(id, 0) === want[0];
      out.up = go(0, want[0], .01); out.back = go(1, wrong(1)[0], .999); out.floor = go(0, want[0], .999); out.owned = !!S.pets.owned['wild_' + id]; out.here = !!DQ.act && DQ.act.id === id;
      out.line = DQ.captureReadLine(id).includes(D.READ[want[0]].name + ' when wary') && /not .* when curious/.test(DQ.captureReadLine(id));
      /* "Use what worked" sets the instruction to the learned answer in one click */
      DQ.setCapturePlan(id, 0, wrong(0)[0]); DQ.ui.render(false); const btn = document.querySelector('#view [data-do="captureworked"]'); out.worked = !!btn; btn && btn.click(); out.planNow = DQ.capturePlan(id)[0] === want[0];
      out.marks = marks().slice(0, 3).split('').sort().join(''); out.tip = (document.querySelector('#view .illustrated-card[data-task-id="' + id + '"]').dataset.tip || '').includes('when wary');
      /* a live answer is used for that try only and leaves the instruction alone */
      DQ.setCapturePlan(id, 0, wrong(0)[0]); DQ.ui.DO.captureanswer(want[0]); out.live = DQ.captureAnswer() === want[0]; Math.random = () => .01; C.done(DQ.act); Math.random = rnd; out.liveUsed = DQ.act.lastCapture.ans === want[0] && DQ.act.lastCapture.right === 1; out.planKept = DQ.capturePlan(id)[0] === wrong(0)[0]; out.liveGone = !DQ.act.live;
      DQ.stopAct(true); return out; });
    assert.deepEqual(r14, { wary: 0, plan: ['calm', 'calm'], marks0: '??????', line0: '', unknown: true, reads: true, wrongStays: 0, knownWrong: false, stillUnknown: undefined, third: true, learned0: true, up: 1, back: 0, floor: 0, owned: false, here: true, line: true, worked: true, planNow: true, marks: '♥✗✗', tip: true, live: true, liveUsed: true, planKept: true, liveGone: true });
    /* 15. the read odds and what they add up to: right = the square root of the long-run chance, wrong = half that; with
       the answers learned (its kind stays Curious between captures) the expected tries are 1 / p², the old 1 / chance,
       at level differences 0, +10 and +14; guessing wrong every time is slower and still finishes */
    const r15 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, m = D.MYTH.prismkite; return [0, 10, 14].map(d => { S.xp.beastmastery = D.XPF[m.bl + d]; const c = DQ.captureChance(m.id), pr = DQ.readChance(m.id, true), pw = DQ.readChance(m.id, false); return { d, c: +c.toFixed(3), pr, pw, old: 1 / c, learned: 1 / (pr * pr), blind: 1 / (pw * pw) }; }); });
    for (const r of r15) { assert.ok(Math.abs(r.pr - Math.sqrt(r.c)) < 1e-9 && Math.abs(r.pw - r.pr / 2) < 1e-9, JSON.stringify(r)); assert.ok(Math.abs(r.learned / r.old - 1) <= .10, 'tries within 10% of before: ' + JSON.stringify(r)); assert.ok(r.pw > 0 && r.blind > r.learned && Number.isFinite(r.blind), JSON.stringify(r)); }
    assert.deepEqual(r15.map(r => r.c), [.55, .8, .9]);
    /* 16. time away uses the standing instruction: with rolls fixed between the two odds, the right instruction captures
       every second try and a wrong one never does, and either way every try spends one bait and the beast stays */
    const r16 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, snap = JSON.stringify(S), rnd = Math.random, W = DQ.worldState, next0 = W && W.next; if (W) W.next = Infinity; const id = 'tideglass', m = D.MYTH[id];
      const run = right => { DQ.S = JSON.parse(snap); DQ.fxDirty(); const T = DQ.S; T.xp.beastmastery = D.XPF[m.bl]; T.inv[DQ.captureKit(id).tool] = 5; T.inv[DQ.captureKit(id).bait] = 400; T.pets.owned['wild_' + id] = { bondXp: 0, trainingUntil: 0 }; delete T.pets.capture.trust[id];
        for (const st of [0, 1]) DQ.setCapturePlan(id, st, right ? m.reads[st] : D.READS.find(r => r.id !== m.reads[st]).id); const b0 = T.inv[DQ.captureKit(id).bait]; Math.random = () => .6; DQ.startAct('capture', id, { quiet: true }); DQ.simulate(600000);
        const out = { tries: T.pets.capture.tries[id] || 0, released: T.pets.capture.released || 0, bait: b0 - T.inv[DQ.captureKit(id).bait], trust: DQ.captureTrust(id), act: !!DQ.act && DQ.act.id === id }; DQ.stopAct(); return out; };
      try { const a = run(true), b = run(false); return { a, b, base: JSON.parse(snap).pets.capture.released || 0, tries0: JSON.parse(snap).pets.capture.tries.tideglass || 0 }; } finally { Math.random = rnd; DQ.S = JSON.parse(snap); DQ.fxDirty(); if (W) W.next = next0; } });
    { const ta = r16.a.tries - r16.tries0, tb = r16.b.tries - r16.tries0; assert.ok(ta > 20 && tb > 20, JSON.stringify(r16)); assert.equal(r16.a.bait, ta); assert.equal(r16.b.bait, tb);
      assert.equal(r16.a.released - r16.base, ta - 1, 'the right instruction: Wary to Curious, then a capture on every later try: ' + JSON.stringify(r16));
      assert.equal(r16.b.released - r16.base, 0, 'a wrong instruction at these rolls never gets there: ' + JSON.stringify(r16)); assert.deepEqual([r16.a.trust, r16.b.trust, r16.a.act, r16.b.act], [1, 0, true, true]); }
    assert.deepEqual(errors, []);
    console.log('PASS beast capture: mythical beasts only, level + tool + bait gate, odds 35-90%, keep once (no egg, tool used), let go when owned, failures use bait, tier kit, ordinary-animal companions let go on load, forecasts award nothing, offline = small steps, save/reload, expedition resolves once and none can be sent, lucky eggs 1/2000 actions and 1/500 fights (never in forecasts), Collection odds, Capture tab, trust stages (Wary, Curious, Trusting), answers learned after the roll, standing instruction and live answer, read odds = sqrt of the old chance (wrong = half), time away on the instruction.');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
