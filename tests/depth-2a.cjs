/* Skill depth, stage 2, batch 1 (owner, 30 Nov 2026; js/depth_gather.js, docs/skill-depth.md): the gathering skills' own
   systems, checked in the real page with an isolated test hero (granted levels, coins and items).
   1 grades: fine and prize yields join a pool per item that never exceeds what you hold (pack and bank), survives
     banking, shrinks only when fewer are left than are graded (selling), is used first by a recipe and raises its
     masterwork chance; the tooltip and the ingredient tile show it
   2 bait: each fish's favourite is deterministic and each fish is set to its own; its verdict is unknown until a catch with
     it and learned after the roll; liked bait +10% double catch and rare x1.5, any other +3%; one bait a catch
   4 coppicing cuts coppice poles, which make fish pots and traps
   6 heists: the lock is learned a tumbler at a time and the kit and haul wait for it to open (js/thieving_jobs.js)
   The pots, the ancient tree, the deep shaft and notoriety became the pots tab, the grove, the mine and the round
   (25 Dec 2026, programme step 10b): tests/gathering-places.cjs and tests/gathering-places-ui.cjs.
   7 farming: every hybrid comes from two crops a hero can grow before it, a neighbouring harvest gives its seed, it
     grows and is used in Cooking; livestock raise young that inherit their trait, generation after generation
   8 the page at 1920 x 1080 and 1440 x 900: the new pieces show, nothing scrolls sideways */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Depth Two'); await p.locator('#cr-go').click();
    await p.waitForTimeout(700);
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; Object.assign(S.settings, { muted: true, notify: false, storyScenes: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal && DQ.closeModal();
      for (const sk of Object.keys(S.xp)) { S.xp[sk] = D.XPF[85]; S.unlocked[sk] = true; } for (const t of D.TOWNS) S.towns[t.id] = S.towns[t.id] || { visited: true }; S.coins = 50000; S.town = 'willowbrook';
      /* the systems open one at a time (owner, 13 Dec 2026; js/depth_stages.js): this hero has used each earlier one once */
      Object.assign(DQ.depthState().used = DQ.depthState().used || {}, { bait: true, alertness: true, soil: true, cross: true, seasoning: true }); DQ.fxDirty(); });
    /* a roll forced for one call: DQ.chance answers `yes` for p in the given range, else false */
    const withRolls = 'const force = (fn, pick) => { const c0 = DQ.chance; DQ.chance = p => pick(p); try { return fn(); } finally { DQ.chance = c0; } };';

    /* 1. the counts of fine and prize goods are gone (25 Dec 2026, docs/layer-audit-2026-12-24.md): an ore is an ore, in the
       pack, on its ingredient tile and in a recipe; an older save's counts are dropped and the ore is kept */
    const g = await p.evaluate(() => { DQ.give('ore_iron', 10); const st = JSON.parse(JSON.stringify(DQ.S)); st.depth.grade = { ore_iron: { fine: 2, prize: 1 } }; for (const f of DQ.saveChecks) f(st);
      return { kept: st.inv.ore_iron, had: DQ.have('ore_iron'), grade: 'grade' in st.depth, api: Object.keys(DQ).filter(k => /^depthGrade/.test(k)), tile: /dp-gpip/.test(DQ.ui.needTile('ore_iron', 1)) }; });
    assert.deepEqual(g, { kept: g.had, had: g.had, grade: false, api: [], tile: false });

    /* 2. bait */
    const bt = await p.evaluate(new Function(withRolls + `const D = DQ.data, Z = DQ.depthGather(); Z.baitBy = {}; Z.baitKnown = {};
      const prefs = D.NODES.fish.map(n => DQ.fishBait(n.id)), again = D.NODES.fish.map(n => DQ.fishBait(n.id)), kinds = new Set(prefs);
      const fav = DQ.fishBait('shrimp'), other = D.FISH_BAITS.find(x => x !== fav);
      DQ.startAct('fish', 'shrimp'); const base = DQ.dblChance('fishing'), rare0 = DQ.depthRareMult('fishing', 'fish:shrimp');
      Z.baitBy.shrimp = fav; const noneHeld = DQ.dblChance('fishing');
      DQ.give(fav, 3); DQ.give(other, 3); const liked = DQ.dblChance('fishing'), rareL = DQ.depthRareMult('fishing', 'fish:shrimp');
      Z.baitBy.shrimp = other; const oth = DQ.dblChance('fishing');
      const before = DQ.depthBaitVerdict('shrimp', other); DQ.ui.taskChoice.fishing = 'shrimp'; DQ.go('fishing'); DQ.ui.render(false); const shown = document.querySelector('#view .activity-preparation .lw-dropdown[data-dd="bait-fishing"]') ? 'dropdown' : 'none';
      const markBefore = (document.querySelector('#view .dp-bmark') || {}).textContent;
      DQ.depthBegin(DQ.act); DQ.grant('raw_shrimp', 1); DQ.depthCycle(DQ.act, 1); const after = DQ.depthBaitVerdict('shrimp', other), held = DQ.have(other);
      DQ.stopAct(true); Z.baitBy = {}; return { same: JSON.stringify(prefs) === JSON.stringify(again), kinds: kinds.size, base, noneHeld, liked, oth, rare0, rareL, before, after, held, shown, markBefore };`));
    assert.ok(bt.same && bt.kinds >= 3, 'every fish has its favourite, the same every time, spread over the baits');
    assert.equal(bt.noneHeld, bt.base, 'a bait you do not hold does nothing'); assert.ok(Math.abs(bt.liked - bt.base - .10) < 1e-9 && Math.abs(bt.oth - bt.base - .03) < 1e-9, 'liked +10%, other +3%');
    assert.ok(Math.abs(bt.rareL / bt.rare0 - 1.5) < 1e-9, 'its favourite: rare finds x1.5');
    assert.equal(bt.before, 'unknown', 'no verdict before the roll'); assert.equal(bt.markBefore, '?', 'the card says ? before the first catch'); assert.equal(bt.after, 'no', 'learned after the catch');
    assert.equal(bt.held, 2, 'one bait a catch'); assert.equal(bt.shown, 'dropdown', 'two baits known: a labelled Bait dropdown');

    /* 4. coppice poles */
    const cp = await p.evaluate(new Function(withRolls + `const D = DQ.data; DQ.depthState().method.woodcutting = 'coppice'; DQ.startAct('wood', 'oak'); const n0 = DQ.have('coppice_pole');
      DQ.depthBegin(DQ.act); DQ.grant('log_oak', 1); force(() => DQ.depthCycle(DQ.act, 1), p => p === .5); DQ.stopAct(true); DQ.depthState().method.woodcutting = 'standard';
      return { got: DQ.have('coppice_pole') - n0, uses: Object.values(D.RECIPES).filter(r => r.in.coppice_pole).map(r => Object.keys(r.out)[0]).sort() };`));
    assert.equal(cp.got, 1, 'coppicing cuts a pole'); assert.deepEqual(cp.uses, ['fish_pot', 'wooden_trap']);

    /* 6. heists are ordinary targets with a kit (js/thieving_jobs.js) */
    assert.ok(await p.evaluate(() => !DQ.data.STOLEN && !DQ.data.HEISTS && !DQ.depthFence && !DQ.ui.DO.depthheist), 'the fence, stolen goods and the old heists are gone');
    const hs = await p.evaluate(() => { const D = DQ.data, n = D.NODE['thieve:harboursafe'], Z = DQ.depthGather(); DQ.S.thiefWay = {};
      const mat = D.QUEST_TOWN_MAT[n.town][0], dur = DQ.durFor('thieve', n.id);
      for (const id of Object.keys(n.kit)) DQ.take(id, DQ.have(id)); const refused = DQ.startAct('thieve', n.id, { quiet: true }) === false && !DQ.act;
      for (const [id, k] of Object.entries(n.kit)) DQ.give(id, k * 2);
      const run = ok => { const r0 = DQ.riskFail; DQ.riskFail = () => ok ? 1 : 0; const hp = DQ.S.hp; try { DQ.advanceTime(dur + 5); } finally { DQ.riskFail = r0; DQ.S.hp = hp; } };
      const kit0 = Object.fromEntries(Object.keys(n.kit).map(id => [id, DQ.have(id)])), m0 = DQ.have(mat), c0 = DQ.S.coins;
      const started = DQ.startAct('thieve', n.id) !== false; run(false); const failKept = Object.keys(n.kit).every(id => DQ.have(id) === kit0[id]), known0 = DQ.lockInfo(n.id).known;
      /* the lock is learned a tumbler (two, ten levels over it) at a time; the kit and the haul wait for the lock to open */
      run(true); const learned = DQ.lockInfo(n.id).known, keptWhileLearning = Object.keys(n.kit).every(id => DQ.have(id) === kit0[id]) && DQ.have(mat) === m0;
      let guard = 0; while (!DQ.lockInfo(n.id).open && guard++ < 10) run(true);
      const spent = Object.keys(n.kit).every(id => DQ.have(id) === kit0[id] - n.kit[id]), haul = DQ.have(mat) - m0, coins = DQ.S.coins - c0, quicker = DQ.durFor('thieve', n.id) < dur; DQ.stopAct(true);
      /* a hired crew: coins instead of the kit */
      DQ.setThiefWay('heist', 'crew'); const fee = DQ.crewCost(n); DQ.S.coins += fee * 2; const kit1 = Object.fromEntries(Object.keys(n.kit).map(id => [id, DQ.have(id)])); const c1 = DQ.S.coins;
      DQ.startAct('thieve', n.id); run(true); DQ.stopAct(true); const crewKit = Object.keys(n.kit).every(id => DQ.have(id) === kit1[id]), crewPaid = DQ.S.coins - c1;
      DQ.S.thiefWay = { heist: 'nonsense' }; const fallback = DQ.thiefWay('heist').id; DQ.S.thiefWay = {};
      return { refused, started, failKept, known0, learned, keptWhileLearning, T: DQ.lockInfo(n.id).T, spent, haul, coins, quicker, fee, crewKit, crewPaid, fallback, job: DQ.thiefJob(n), lvl: n.lvl }; });
    assert.ok(hs.refused, 'a heist without its kit does not start'); assert.ok(hs.started && hs.failKept, 'a failed heist keeps the kit: ' + JSON.stringify(hs));
    assert.ok(hs.known0 === 0 && hs.learned >= 1 && hs.learned < hs.T && hs.keptWhileLearning, 'a good try learns a tumbler and spends nothing: ' + JSON.stringify(hs));
    assert.ok(hs.spent && hs.haul >= 3 && hs.coins > 0, 'the lock that opens spends the kit and brings back coins and the town\'s material: ' + JSON.stringify(hs));
    assert.ok(hs.quicker, 'a known combination is quicker');
    assert.ok(hs.crewKit && hs.fee > 0, 'a hired crew uses no kit'); assert.equal(hs.fallback, 'kit', 'an unknown approach falls back quietly'); assert.equal(hs.job, 'heist');

    /* 7. farming: hybrids are reachable and grow; lines inherit */
    const fm = await p.evaluate(new Function(withRolls + `const D = DQ.data, F = DQ.S.farm; while (F.plots.length < 3) F.plots.push({ crop: null });
      const reach = D.HYBRIDS.length > 0 && D.HYBRIDS.every(h => D.CROP[h.a].lvl < h.lvl && D.CROP[h.b].lvl < h.lvl && Math.max(D.CROP[h.a].lvl, D.CROP[h.b].lvl) <= 50 && Object.values(D.RECIPES).some(r => r.skill === 'cooking' && r.in['crop_' + h.id]));
      const GT = DQ.S.gameTime; Object.assign(F.plots[0], { crop: 'potato', at: GT - 1e9, dur: 1000 }); Object.assign(F.plots[1], { crop: 'pumpkin', at: GT - 1e9, dur: 1e12 * 0 + 2e9 });
      F.autoReplant = false; const s0 = DQ.have('seed_butterspud');
      force(() => DQ.harvest(0), p => p === D.CROSS_CHANCE); const seed = DQ.have('seed_butterspud') - s0;
      const planted = DQ.plant(2, 'butterspud'), stages = [0, 1, 2, 3].every(s => !!DQ.pixelArt.plantStage(s, 'butterspud'));
      /* livestock: 40 produce raise young; the trait passes on */
      F.animals.length = 0; F.animals.push({ id: 'hen', t: 0, stored: 5, happy: 0, name: 'Pickle' }); for (let i = 0; i < 8; i++) { F.animals[0].stored = 5; DQ.collect(0); }
      const g2 = { gen: F.animals[0].dpGen, trait: F.animals[0].dpTrait }; for (let i = 0; i < 8; i++) { F.animals[0].stored = 5; DQ.collect(0); }
      return { reach, seed, planted, stages, g2, g3: { gen: F.animals[0].dpGen, trait: F.animals[0].dpTrait } };`));
    assert.ok(fm.reach, 'every hybrid comes from two crops grown before it, and Cooking uses it'); assert.equal(fm.seed, 1, 'neighbours crossed: a hybrid seed');
    assert.ok(fm.planted && fm.stages, 'the hybrid is planted and grows in four stages');
    assert.equal(fm.g2.gen, 2); assert.ok(['productive', 'hardy', 'calm'].includes(fm.g2.trait)); assert.deepEqual(fm.g3, { gen: 3, trait: fm.g2.trait }, 'the young inherit the trait');

    /* 8. the page */
    for (const [w, h] of [[1920, 1080], [1440, 900]]) { await p.setViewportSize({ width: w, height: h });
      for (const [page, sel, pick] of [['fishing', '.lw-dropdown[data-dd="bait-fishing"]', 'shrimp'], ['woodcutting', null, null], ['mining', null, null], ['thieving', '.tr-round', 'merchant'], ['farming', null, null]]) {
        await p.evaluate(([v, k]) => { if (k) DQ.ui.taskChoice[v] = k; DQ.go(v); DQ.closeModal && DQ.closeModal(); DQ.ui.render(false); }, [page, pick]); await p.waitForTimeout(80);
        if (sel) assert.ok(await p.locator('#view ' + sel.split(', ').join(', #view ')).count() > 0, `${page} at ${w}x${h} shows ${sel}`);
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${page} at ${w}x${h}: no horizontal scroll`); } }
    assert.equal(await p.evaluate(() => document.querySelectorAll('select,details').length), 0);
    assert.deepEqual(errors, []);
    console.log('PASS skill depth stage 2a: grades into making, bait for each fish, coppice poles, heists, cross-breeding and livestock lines, on every screen size');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
