/* Skill depth, stage 2, batch 1 (owner, 30 Nov 2026; js/depth_gather.js, docs/skill-depth.md): the gathering skills' own
   systems, checked in the real page with an isolated test hero (granted levels, coins and items).
   1 grades: fine and prize yields join a pool per item that never exceeds what you hold (pack and bank), survives
     banking, shrinks only when fewer are left than are graded (selling), is used first by a recipe and raises its
     masterwork chance; the tooltip and the ingredient tile show it
   2 bait: each fish's favourite is deterministic; its verdict is unknown until a catch with it and learned after the
     roll; liked bait +10% double catch and rare x1.5, any other +3%; one bait a catch; a dropdown once two are known
   3 pots fill with game time in DQ.simulate (time away) and never in DQ.forecast; collect pays the fish; at most three
   4 coppicing cuts coppice poles, which make fish pots and traps
   5 the ancient tree and the deep shaft count swings at your best spot, persist through save and load, and finish
     with a haul and an heirloom the museum takes
   6 thieving: notoriety rises when caught and cools with time (time away too) and lowers success there; the fence
     buys stolen goods atomically (a failed save changes nothing); a heist's odds on its button are the odds rolled
   7 farming: every hybrid comes from two crops a hero can grow before it, a neighbouring harvest gives its seed, it
     grows and is used in Cooking; livestock raise young that inherit their trait, generation after generation
   8 the page at 1920 x 1080, 1280 x 720 and 390 x 844: the new pieces show, nothing scrolls sideways */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Depth Two'); await p.locator('#cr-go').click();
    await p.waitForTimeout(700);
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; Object.assign(S.settings, { muted: true, notify: false, storyScenes: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal && DQ.closeModal();
      for (const sk of Object.keys(S.xp)) { S.xp[sk] = D.XPF[85]; S.unlocked[sk] = true; } for (const t of D.TOWNS) S.towns[t.id] = S.towns[t.id] || { visited: true }; S.coins = 50000; S.town = 'willowbrook'; DQ.fxDirty(); });
    /* a roll forced for one call: DQ.chance answers `yes` for p in the given range, else false */
    const withRolls = 'const force = (fn, pick) => { const c0 = DQ.chance; DQ.chance = p => pick(p); try { return fn(); } finally { DQ.chance = c0; } };';

    /* 1. grades */
    const g = await p.evaluate(new Function(withRolls + `const D = DQ.data, Z = DQ.depthGather();
      DQ.give('ore_iron', 10); DQ.depthGradeAdd('ore_iron', 1); DQ.depthGradeAdd('ore_iron', 1); DQ.depthGradeAdd('ore_iron', 2);
      const start = DQ.depthGrade('ore_iron'); DQ.deposit('ore_iron', 6); const banked = DQ.depthGrade('ore_iron');
      DQ.sell('ore_iron', 4, 'pack'); const afterSell = DQ.depthGrade('ore_iron'), held = DQ.have('ore_iron');
      DQ.sell('ore_iron', 4, 'bank'); const clamp = DQ.depthGrade('ore_iron'), held2 = DQ.have('ore_iron');
      /* a recipe uses graded ones first and its masterwork chance rises (Smithing 85: masterworks are open) */
      const r = Object.values(D.RECIPES).find(x => x.skill === 'smithing' && x.in.ore_iron && Object.keys(x.in).length <= 2 && !x.once);
      for (const [id, n] of Object.entries(r.in)) DQ.give(id, n * 3); Z.grade.ore_iron = { fine: 1, prize: 1 };
      DQ.depthBegin({ kind: 'recipe', id: r.id }); for (const [id, n] of Object.entries(r.in)) DQ.take(id, n); const bonus = DQ.depthGradeBonus(), left = DQ.depthGrade('ore_iron');
      DQ.depthCycle({ kind: 'recipe', id: r.id }, 0); const cleared = DQ.depthGradeBonus();
      /* a quality roll at a rock adds to the pool */
      DQ.startAct('mine', 'iron'); const before = DQ.depthGrade('ore_iron').fine + DQ.depthGrade('ore_iron').prize; DQ.depthBegin(DQ.act); DQ.grant('ore_iron', 1);
      force(() => DQ.depthCycle(DQ.act, 1), p => Math.abs(p - D.DEPTH_FINE / (1 - D.DEPTH_PRIZE)) < 1e-9); DQ.stopAct(true); const after = DQ.depthGrade('ore_iron').fine + DQ.depthGrade('ore_iron').prize;
      const tip = DQ.tips.item('ore_iron'), tile = DQ.ui.needTile('ore_iron', 1);
      return { start, banked, afterSell, held, clamp, held2, need: r.in.ore_iron, bonus, left, cleared, before, after, tip: /fine|pure|flawless/.test(tip), tile: /dp-gpip/.test(tile) };`));
    assert.deepEqual(g.start, { fine: 2, prize: 1 }); assert.deepEqual(g.banked, g.start, 'banking keeps the grades');
    assert.deepEqual(g.afterSell, g.start, 'selling plain ones first keeps the grades while you hold enough'); assert.equal(g.held, 6);
    assert.ok(g.clamp.fine + g.clamp.prize <= g.held2 && g.clamp.prize === 1, 'never more graded than held; the fine ones go first: ' + JSON.stringify(g));
    assert.ok(Math.abs(g.bonus - (g.need >= 2 ? .11 : .08)) < 1e-9, 'prize first, then fine: +8 and +3 points: ' + g.bonus); assert.equal(g.cleared, 0, 'the bonus is for that one piece');
    assert.equal(g.left.fine + g.left.prize, Math.max(0, 2 - g.need), 'the graded ones were used'); assert.equal(g.after, g.before + 1, 'a fine yield joins the pool');
    assert.ok(g.tip && g.tile, 'the tooltip and the ingredient tile show the graded count');

    /* 2. bait */
    const bt = await p.evaluate(new Function(withRolls + `const D = DQ.data, Z = DQ.depthGather(); Z.bait = null; Z.baitKnown = {};
      const prefs = D.NODES.fish.map(n => DQ.fishBait(n.id)), again = D.NODES.fish.map(n => DQ.fishBait(n.id)), kinds = new Set(prefs);
      const fav = DQ.fishBait('shrimp'), other = D.FISH_BAITS.find(x => x !== fav);
      DQ.startAct('fish', 'shrimp'); const base = DQ.dblChance('fishing'), rare0 = DQ.depthRareMult('fishing', 'fish:shrimp');
      Z.bait = fav; const noneHeld = DQ.dblChance('fishing');
      DQ.give(fav, 3); DQ.give(other, 3); const liked = DQ.dblChance('fishing'), rareL = DQ.depthRareMult('fishing', 'fish:shrimp');
      Z.bait = other; const oth = DQ.dblChance('fishing');
      const before = DQ.depthBaitVerdict('shrimp', other); DQ.ui.taskChoice.fishing = 'shrimp'; DQ.go('fishing'); DQ.ui.render(false); const shown = document.querySelector('#view .activity-preparation .lw-dropdown[data-dd="bait-fishing"]') ? 'dropdown' : 'none';
      const markBefore = (document.querySelector('#view .dp-bmark') || {}).textContent;
      DQ.depthBegin(DQ.act); DQ.grant('raw_shrimp', 1); DQ.depthCycle(DQ.act, 1); const after = DQ.depthBaitVerdict('shrimp', other), held = DQ.have(other);
      DQ.stopAct(true); Z.bait = null; return { same: JSON.stringify(prefs) === JSON.stringify(again), kinds: kinds.size, base, noneHeld, liked, oth, rare0, rareL, before, after, held, shown, markBefore };`));
    assert.ok(bt.same && bt.kinds >= 3, 'every fish has its favourite, the same every time, spread over the baits');
    assert.equal(bt.noneHeld, bt.base, 'a bait you do not hold does nothing'); assert.ok(Math.abs(bt.liked - bt.base - .10) < 1e-9 && Math.abs(bt.oth - bt.base - .03) < 1e-9, 'liked +10%, other +3%');
    assert.ok(Math.abs(bt.rareL / bt.rare0 - 1.5) < 1e-9, 'its favourite: rare finds x1.5');
    assert.equal(bt.before, 'unknown', 'no verdict before the roll'); assert.equal(bt.markBefore, '?', 'the card says ? before the first catch'); assert.equal(bt.after, 'no', 'learned after the catch');
    assert.equal(bt.held, 2, 'one bait a catch'); assert.equal(bt.shown, 'dropdown', 'two baits known: a labelled Bait dropdown');

    const filling = await p.evaluate(() => {
      const gameTime = DQ.S.gameTime;
      return [599999, 600000, 3599999, 3600000, 7200000].map(age =>
        DQ.potReady({ spot: 'shrimp', at: gameTime - age }));
    });
    assert.deepEqual(filling, [0, 1, 5, 6, 6], 'one fish per ten minutes, capped at six');
    /* 3. pots: game time, away; never in a forecast */
    const pt = await p.evaluate(() => { const D = DQ.data, Z = DQ.depthGather(); Z.pots = []; DQ.give('fish_pot', 4);
      const set = ['shrimp', 'sardine', 'herring', 'lobster'].map(s => !!DQ.potSet(s)); const inPack = DQ.have('fish_pot'), notSpot = DQ.potCanSet('shark');
      const m = Object.values(D.MON).find(x => x.town === 'willowbrook' && !x.boss && !x.mini && !x.tower && !x.ground); const before = JSON.stringify(Z.pots);
      DQ.forecast(m.id); const afterForecast = JSON.stringify(DQ.depthGather().pots) === before && DQ.potReady(DQ.depthGather().pots[0]) === 0;
      DQ.simulate(35 * 60000); const ready = DQ.potReady(DQ.depthGather().pots[0]); const fish0 = DQ.have('raw_shrimp'); DQ.potCollect(0); const got = DQ.have('raw_shrimp') - fish0;
      DQ.simulate(5 * 3600000); const capped = DQ.potReady(DQ.depthGather().pots[0]);
      return { set, inPack, notSpot, afterForecast, ready, got, capped, left: DQ.potReady(DQ.depthGather().pots[0]) }; });
    assert.deepEqual(pt.set, [true, true, true, false], 'three pots at most'); assert.equal(pt.inPack, 1); assert.equal(pt.notSpot, false, 'pots go at small-fish and shellfish spots');
    assert.ok(pt.afterForecast, 'a forecast fills nothing'); assert.equal(pt.ready, 3, 'a catch every 10 minutes of time away'); assert.equal(pt.got, 3); assert.equal(pt.capped, 6, 'up to six');

    /* 4. coppice poles */
    const cp = await p.evaluate(new Function(withRolls + `const D = DQ.data; DQ.depthState().method.woodcutting = 'coppice'; DQ.startAct('wood', 'oak'); const n0 = DQ.have('coppice_pole');
      DQ.depthBegin(DQ.act); DQ.grant('log_oak', 1); force(() => DQ.depthCycle(DQ.act, 1), p => p === .5); DQ.stopAct(true); DQ.depthState().method.woodcutting = 'standard';
      return { got: DQ.have('coppice_pole') - n0, uses: Object.values(D.RECIPES).filter(r => r.in.coppice_pole).map(r => Object.keys(r.out)[0]).sort() };`));
    assert.equal(cp.got, 1, 'coppicing cuts a pole'); assert.deepEqual(cp.uses, ['fish_pot', 'wooden_trap']);

    /* 5. the ancient tree and the deep shaft: they count, persist and finish */
    const lg = await p.evaluate(() => { const Z = DQ.depthGather(); delete Z.long.woodcutting; delete Z.long.mining;
      const top = DQ.depthTopNode('woodcutting'), low = DQ.data.NODES.wood.find(n => n.lvl < top.lvl && n.lvl <= 10); const g0 = DQ.depthLong('woodcutting');
      const swing = id => { DQ.startAct('wood', id); DQ.depthBegin(DQ.act); DQ.grant(DQ.data.NODE['wood:' + id].item, 1); DQ.depthCycle(DQ.act, 1); DQ.stopAct(true); };
      swing(top.id); swing(top.id); swing(low.id); const prog = DQ.depthLong('woodcutting').prog;
      DQ.depthLong('mining').prog = 77; const saved = DQ.save(); const loaded = DQ.load(); const after = { w: DQ.depthGather().long.woodcutting.prog, m: DQ.depthGather().long.mining.prog };
      const g = DQ.depthGather().long.woodcutting; g.prog = g.need - 1; const logs = DQ.have(top.item); swing(top.id); const heir = DQ.have('heir_ring_slab'), g2 = DQ.depthGather().long.woodcutting;
      return { need: g0.need, prog, saved, loaded, after, haul: DQ.have(top.item) - logs, heir, size: g2.size, n: g2.n, prog2: g2.prog, need2: g2.need, donate: DQ.depthDonate('heir_ring_slab'), wing: !!DQ.data.DEPTH_RARE.heir_deep_lamp }; });
    assert.ok(lg.need >= 1200 && lg.need <= 6000, 'hours of swings: ' + lg.need); assert.equal(lg.prog, 2, 'only swings at your best tree count');
    assert.ok(lg.saved !== false && lg.loaded, 'saved and loaded'); assert.deepEqual(lg.after, { w: 2, m: 77 }, 'progress persists across save and load');
    assert.ok(lg.haul > 50 && lg.heir === 1 && lg.n === 1 && lg.size === 2 && lg.prog2 === 0 && lg.need2 > lg.need, 'a big haul, the heirloom and a bigger one: ' + JSON.stringify(lg));
    assert.ok(lg.donate && lg.wing, 'the heirlooms go to the museum');

    /* 6. thieving: notoriety, the fence, heists */
    const th = await p.evaluate(new Function(withRolls + `const D = DQ.data, Z = DQ.depthGather(); Z.noto = {}; const n = D.NODE['thieve:merchant'];
      const p0 = DQ.successChance('thieve', n); DQ.startAct('thieve', 'merchant'); for (let i = 0; i < 4; i++) { DQ.depthBegin(DQ.act); DQ.depthCycle(DQ.act, 0); } DQ.stopAct(true);
      const v = DQ.notoOf('saltmere'), p1 = DQ.successChance('thieve', n), other = DQ.notoOf('willowbrook');
      DQ.advanceWorld(8 * 60000); const cooled = DQ.notoOf('saltmere'); DQ.simulate(60 * 60000); const away = DQ.notoOf('saltmere');
      /* the fence: met, then a sale that fails to save changes nothing */
      const f = D.FOLK.find(x => x.id === 'silt'); DQ.S.folk = DQ.S.folk || {}; const metBefore = !!DQ.depthFence();
      DQ.give('stolen_snuffbox', 2); DQ.give('stolen_candlestick', 1); const shop = DQ.sellable('stolen_snuffbox');
      return { p0, p1, v, other, cooled, away, metBefore, shop };`));
    assert.equal(th.v, 4, 'caught four times'); assert.ok(th.p1 < th.p0, 'wanted: lifts there are harder'); assert.equal(th.other, 0, 'another town does not know you');
    assert.ok(Math.abs(th.cooled - 2) < 1e-6, 'cools a point every 4 minutes'); assert.equal(th.away, 0, 'and while away'); assert.equal(th.shop, false, 'no shop buys stolen goods');
    /* meet the fence (Whisper, a met quest giver) through the game's own record of who you have met */
    const fence = await p.evaluate(() => { const D = DQ.data; const met0 = DQ.folkMet().map(f => f.id); const silt = D.FOLK.find(x => x.id === 'whisper');
      const q = D.QUESTS.find(x => x.giver === silt.n); if (q) DQ.S.q[q.id] = Object.assign(DQ.S.q[q.id] || {}, { s: 'active' });
      const f = DQ.depthFence(); if (!f) return { none: true, met0 };
      const s0 = DQ.save; DQ.save = () => false; const before = JSON.stringify({ inv: DQ.S.inv, coins: DQ.S.coins }); const failed = DQ.depthFenceSell(); DQ.save = s0;
      const same = JSON.stringify({ inv: DQ.S.inv, coins: DQ.S.coins }) === before; const c0 = DQ.S.coins; const paid = DQ.depthFenceSell();
      return { name: f.n, failed, same, paid, gain: DQ.S.coins - c0, left: DQ.have('stolen_snuffbox') + DQ.have('stolen_candlestick') }; });
    assert.ok(!fence.none, 'meeting Whisper must open the fence');
    { assert.equal(fence.failed, false); assert.ok(fence.same, 'a failed save puts the goods and coins back'); assert.equal(fence.paid, 2 * 190 + 70); assert.equal(fence.gain, fence.paid); assert.equal(fence.left, 0); }
    const hs = await p.evaluate(new Function(withRolls + `const D = DQ.data, Z = DQ.depthGather(); Z.heist = null; Z.heistAt = null; Z.noto = {};
      const planned = DQ.depthHeistPlan('saltmere'); const st0 = DQ.depthHeistStage().stage; Z.heist.cased = 30; const h = DQ.depthHeistFor('saltmere');
      const had = Object.fromEntries(Object.keys(h.kit).map(id => [id, DQ.have(id)])); for (const [id, n] of Object.entries(h.kit)) DQ.give(id, n); DQ.ui.taskChoice.thieving = 'merchant'; DQ.go('thieving'); DQ.ui.render(false);
      const btn = document.querySelector('#view .dp-heist [data-do="depthheist"]'), shown = btn && +(/(\\d+)%/.exec(btn.textContent) || [])[1];
      let used = null; const c0 = DQ.S.coins; const r = force(() => DQ.depthHeistRun(), p => { if (p >= .25 && p <= .9) used = p; return true; });
      const again = DQ.depthHeistPlan('saltmere'), wait = DQ.depthHeistWait();
      return { planned, st0, shown, used: Math.round(used * 100), won: r && r.won, gain: DQ.S.coins - c0, kit: Object.keys(h.kit).every(id => DQ.have(id) === had[id]), again, wait };`));
    assert.ok(hs.planned && hs.st0 === 'case', 'a heist starts with casing the place'); assert.equal(hs.shown, hs.used, 'the odds on the button are the odds rolled');
    assert.ok(hs.won && hs.gain > 3000 && hs.kit, 'a big haul, and the kit is used: ' + JSON.stringify(hs)); assert.ok(!hs.again && hs.wait > 0, 'one at a time, then a cooldown');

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
    for (const [w, h] of [[1920, 1080], [1280, 720], [390, 844]]) { await p.setViewportSize({ width: w, height: h });
      for (const [page, sel, pick] of [['fishing', '.dp-potrow, .dp-pots', 'shrimp'], ['woodcutting', '.dp-long', null], ['mining', '.dp-long', null], ['thieving', '.dp-noto', 'merchant'], ['farming', null, null]]) {
        await p.evaluate(([v, k]) => { if (k) DQ.ui.taskChoice[v] = k; DQ.go(v); DQ.closeModal && DQ.closeModal(); DQ.ui.render(false); }, [page, pick]); await p.waitForTimeout(80);
        if (sel) assert.ok(await p.locator('#view ' + sel.split(', ').join(', #view ')).count() > 0, `${page} at ${w}x${h} shows ${sel}`);
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${page} at ${w}x${h}: no horizontal scroll`); } }
    assert.equal(await p.evaluate(() => document.querySelectorAll('select,details').length), 0);
    assert.deepEqual(errors, []);
    console.log('PASS skill depth stage 2a: grades into making, bait each fish prefers, pots, coppice poles, ancient trees and deep shafts, notoriety, the fence, heists, cross-breeding and livestock lines, on every screen size');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
