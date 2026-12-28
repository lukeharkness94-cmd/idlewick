/* Skill depth (owner, 29 Nov 2026; the shared layers cut down on 25 Dec 2026, docs/layer-audit-2026-12-24.md; js/depth.js,
   docs/skill-depth.md), checked in the real page with an isolated test hero (granted levels, coins and items).
   1 every skill opens something real as it grows, of known kinds, and never a step to fill a gap; 'have' steps name
     something the game really unlocks at that level; two ways of working a skill at most, each a trade-off in one shape:
     more goods or more finds, always for 10% less XP, never any speed
   2 the ways act only while that skill works; a spot's weather or hour matters to its legend and nothing else; the weight
     of a catch, by-products, legends, wary marks, soil and seasoning; at 99 rare finds and the legend come twice as often
     (the lucky extra and the exact goods share have their own test, tests/lucky-extra.cjs)
   3 a rare thing for every fishing spot, tree, rock, mark, hunting animal, crop, voyage and survey, each with its own
     art, and the museum's Rare finds wing takes them (Donate consumes one)
   4 bounties pay atomically: a failed save puts everything back
   5 nothing changes in DQ.forecast
   6 the page: the way of working next to the main action, with spot and order notes over the catalogue; no horizontal
     scroll at 1920 x 1080 and 1440 x 900 */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Depth QA'); await p.locator('#cr-go').click();
    await p.waitForTimeout(700);
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; Object.assign(S.settings, { muted: true, notify: false, storyScenes: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal && DQ.closeModal();
      for (const sk of Object.keys(S.xp)) { S.xp[sk] = D.XPF[60]; S.unlocked[sk] = true; } for (const t of D.TOWNS) S.towns[t.id] = S.towns[t.id] || { visited: true }; S.coins = 50000; DQ.fxDirty(); });

    /* 1. what each skill opens */
    const r1 = await p.evaluate(() => { const D = DQ.data, bad = [], SK = ['fishing', 'woodcutting', 'mining', 'thieving', 'farming', 'hunting', 'cooking', 'smithing', 'crafting', 'carpentry', 'herbalism', 'enchanting', 'research', 'sailing', 'exploration', 'beastmastery', 'athletics', 'melee', 'ranged', 'magic'];
      const kinds = new Set(), upTo = n => sk => D.NONCOMBAT_LADDERS[sk].filter(s => s.lvl <= n).length;
      /* Defence and Health are attributes with no depth of their own (AGENTS.md; 13 Dec 2026) */
      for (const sk of ['defence', 'hitpoints']) if (D.DEPTH[sk] || D.DEPTH_REWARDS[sk] || D.DEPTH_CFG[sk] || Object.values(D.UNL[sk] || {}).flat().some(x => /Bounties|Kill tallies/.test(x))) bad.push(sk + ' still has depth');
      for (const sk of SK) {
        const visible = D.NONCOMBAT_LADDERS[sk]; if (!visible || visible.length < 5 || !visible.some(s => s.bespoke) && sk !== 'mining') bad.push(sk + ' milestones');
        const L = D.DEPTH_REWARDS[sk]; if (!L) { bad.push(sk + ' has no depth'); continue; }
        if (L.some((s, i) => i && s.lvl < L[i - 1].lvl)) bad.push(sk + ' out of order'); /* two things may open at one level (a way of working and a place of your own; 25 Dec 2026) */ if (visible.some((s, i) => i && s.lvl < visible[i - 1].lvl)) bad.push(sk + ' milestones out of order');
        for (const s of L) { kinds.add(s.kind); if (!D.DEPTH_KINDS.includes(s.kind)) bad.push(`${sk} ${s.lvl} kind ${s.kind}`); if (!s.name || !s.text) bad.push(`${sk} ${s.lvl} unnamed`);
          if (s.kind === 'have' && !((D.UNL[sk] || {})[s.lvl] || []).some(x => String(x).includes(s.arg.unl))) bad.push(`${sk} ${s.lvl}: ${s.arg.unl} is not unlocked at that level`);
          if (s.kind === 'method') for (const id of [].concat(s.arg)) { const m = (D.DEPTH_METHODS[sk] || []).find(x => x.id === id); if (!m || m.lvl !== s.lvl) bad.push(`${sk} ${s.lvl}: method ${id}`); }
          if (s.kind === 'legend') { const c = D.DEPTH_CFG[sk].legend, m = c && (D.DEPTH_METHODS[sk] || []).find(x => x.id === c.method); if (!c || !m || m.lvl > s.lvl || !(D.DEPTH_CFG[sk].conds || []).length) bad.push(sk + ' legend needs its method and its weather or hour'); } } }
      /* one shape of trade-off (owner, 25 Dec 2026): 20% more goods (10% at a bench) or twice the finds, for 10% less XP */
      const bench = ['cooking', 'smithing', 'crafting', 'carpentry', 'herbalism', 'enchanting'];
      for (const [sk, list] of Object.entries(D.DEPTH_METHODS)) { if (list.length !== 2 || list.map(m => m.kind).sort().join() !== 'finds,goods') bad.push(sk + ' has one goods way and one finds way');
        for (const m of list) { if (m.xp !== .9) bad.push(`${sk} ${m.id} XP`); if (m.kind === 'goods' ? m.goods !== (bench.includes(sk) ? .1 : .2) || m.rare !== 1 : m.goods || m.rare !== 2) bad.push(`${sk} ${m.id} is not its kind`); if ('speed' in m || 'dbl' in m || 'risk' in m) bad.push(`${sk} ${m.id} still changes something else`); } }
      for (const sk of ['beastmastery', 'melee', 'ranged', 'magic', 'athletics', 'research']) if (D.DEPTH_METHODS[sk]) bad.push(sk + ' has ways of working again');
      return { bad, kinds: [...kinds].sort(), all: [...D.DEPTH_KINDS].sort() }; });
    assert.deepEqual(r1.bad, []); assert.deepEqual(r1.kinds, r1.all, 'every step kind is used by some skill');

    /* 2a. a way of working acts only while that skill works: 10% less XP, and no speed and no double chance */
    const r2 = await p.evaluate(() => { const S = DQ.S; S.town = 'willowbrook'; DQ.depthState().method.fishing = 'standard'; DQ.depthState().bait = null; DQ.startAct('fish', 'shrimp');
      const read = () => ({ sp: DQ.speedMult('fishing'), dbl: DQ.dblChance('fishing'), xp: DQ.extraXp('fishing'), rare: DQ.depthRareMult('fishing', 'fish:shrimp') }), before = read();
      DQ.depthState().method.fishing = 'nets'; const nets = read();
      DQ.depthState().method.fishing = 'harpoon'; const harpoonLocked = DQ.depthMethod('fishing').id, x0 = S.xp.fishing; S.xp.fishing = DQ.data.XPF[80]; DQ.fxDirty(); const harpoon = read(); S.xp.fishing = x0; DQ.fxDirty();
      DQ.stopAct(true); DQ.depthState().method.fishing = 'nets'; const idle = DQ.extraXp('fishing');
      DQ.depthState().method.fishing = 'standard'; return { before, nets, harpoonLocked, harpoon, idle, xpIdle: DQ.extraXp('fishing') }; });
    assert.ok(Math.abs(r2.nets.xp - r2.before.xp * .9) < 1e-9, 'nets: XP −10%: ' + JSON.stringify(r2)); assert.equal(r2.nets.sp, r2.before.sp, 'no speed'); assert.equal(r2.nets.dbl, r2.before.dbl, 'no double chance'); assert.equal(r2.nets.rare, r2.before.rare);
    assert.equal(r2.harpoon.rare, 2 * r2.before.rare, 'the harpoon doubles rare finds');
    assert.equal(r2.harpoonLocked, 'standard', 'a way above your level does not apply (harpoon at 80, hero at 60)'); assert.equal(r2.idle, r2.xpIdle, 'nothing while not fishing');

    /* 2b. a spot's own weather or hour: one per spot, the same every time, and it matters only to the legend (25 Dec 2026) */
    const r3 = await p.evaluate(() => { const D = DQ.data, keys = ['fish:shrimp', 'wood:oak', 'mine:iron', 'thieve:farmer', 'hunt:boar', 'crop:potato', 'sail:gull_rock', 'survey:willowbrook'];
      const c1 = keys.map(DQ.depthCondOf), c2 = keys.map(DQ.depthCondOf), S = DQ.S, x0 = S.xp.fishing; S.town = 'willowbrook'; const early = DQ.depthCondOn('fish:shrimp'); S.xp.fishing = D.XPF[90]; DQ.fxDirty(); DQ.startAct('fish', 'shrimp');
      const c = DQ.depthCondOf('fish:shrimp'), isW = ['rain', 'mist', 'snow', 'cloud', 'clear'].includes(c);
      DQ.townWeatherOverride = 'clear'; DQ.townTimeOverride = 13; const off = { on: DQ.depthCondOn('fish:shrimp'), dbl: DQ.dblChance('fishing'), rare: DQ.depthRareMult('fishing', 'fish:shrimp') };
      if (isW) DQ.townWeatherOverride = c; else DQ.townTimeOverride = { dawn: 6.2, day: 13, dusk: 18.9, night: 23 }[c];
      const on = { on: DQ.depthCondOn('fish:shrimp'), dbl: DQ.dblChance('fishing'), rare: DQ.depthRareMult('fishing', 'fish:shrimp') };
      DQ.stopAct(true); delete DQ.townWeatherOverride; DQ.townTimeOverride = null; S.xp.fishing = x0; DQ.fxDirty();
      const line = (() => { S.settings.townWeather = false; const w = DQ.depthNow().weather; delete S.settings.townWeather; return w; })();
      return { c1, c2, c, off, on, line, early, allHave: keys.every(k => D.DEPTH_CFG[DQ.depthSkillOfKey(k)].conds.includes(DQ.depthCondOf(k))) }; });
    assert.deepEqual(r3.c1, r3.c2, 'conditions are deterministic'); assert.ok(r3.allHave);
    if (r3.c !== 'clear' && r3.c !== 'day') assert.equal(r3.off.on, false);
    assert.equal(r3.on.on, true, 'the favoured weather or hour matches: ' + r3.c); assert.equal(r3.on.dbl, r3.off.dbl, 'no double bonus from the weather'); assert.equal(r3.on.rare, r3.off.rare, 'nor rare finds'); assert.equal(r3.early, false, 'and it is nothing at all before the legend opens');
    assert.equal(r3.line, 'clear', 'with weather off in Settings it is always clear');

    /* 2c. by-products, legend, rare finds and what 99 gives (chances raised for the check) */
    const r5 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, keep = { p: D.DEPTH_PRIZE, by: D.DEPTH_BY, r: D.DEPTH_RARE_CHANCE, l: D.DEPTH_LEGEND_CHANCE };
      S.xp.fishing = D.XPF[95]; S.town = 'willowbrook'; S.inv = {}; D.DEPTH_PRIZE = 0; DQ.fxDirty();
      const one = () => { const a = DQ.act, r0 = Math.random; Math.random = () => .5; /* every ordinary roll misses (double catch, pouch) */ try { a.progress = 0; a.dur = DQ.actDur(a); DQ.advanceTime(a.dur + 5, a.dur + 5, 0); } finally { Math.random = r0; } };
      DQ.startAct('fish', 'swordfish'); D.DEPTH_BY = 1; one(); const oil = DQ.have('fish_oil'); D.DEPTH_BY = 0;
      D.DEPTH_RARE_CHANCE = 1; one(); const rare = DQ.have('rare_fish_swordfish'), found = !!DQ.depthState().found.rare_fish_swordfish; D.DEPTH_RARE_CHANCE = keep.r;
      /* the legend: harpoon and the swordfish's own weather or hour, never otherwise */
      D.DEPTH_LEGEND_CHANCE = 1; DQ.depthState().method.fishing = 'nets'; const c = DQ.depthCondOf('fish:swordfish'); if (['rain', 'mist', 'snow', 'cloud', 'clear'].includes(c)) DQ.townWeatherOverride = c; else DQ.townTimeOverride = { dawn: 6.2, day: 13, dusk: 18.9, night: 23 }[c];
      one(); const wrongMethod = DQ.have('legend_fishing'); DQ.depthState().method.fishing = 'harpoon'; one(); const legend = DQ.have('legend_fishing');
      delete DQ.townWeatherOverride; DQ.townTimeOverride = null; DQ.depthState().method.fishing = 'standard'; D.DEPTH_LEGEND_CHANCE = keep.l;
      /* at 99: rare finds twice as often, everywhere (it took the place of naming one spot your own) */
      const r0 = DQ.depthRareMult('fishing', 'fish:swordfish'), d0 = DQ.dblChance('fishing'); S.xp.fishing = D.XPF[99]; DQ.fxDirty(); const at99 = { rare: DQ.depthRareMult('fishing', 'fish:swordfish') / r0, other: DQ.depthRareMult('fishing', 'fish:shrimp') / r0, own: 'depthSetOwn' in DQ };
      DQ.stopAct(true); Object.assign(D, { DEPTH_PRIZE: keep.p, DEPTH_BY: keep.by }); S.xp.fishing = D.XPF[60]; DQ.fxDirty();
      return { oil, rare, found, wrongMethod, legend, at99 }; });
    assert.equal(r5.oil, 1, 'fish oil from a level-50 spot'); assert.equal(r5.rare, 1); assert.ok(r5.found); assert.equal(r5.wrongMethod, 0, 'no legend with the wrong method'); assert.equal(r5.legend, 1, 'legend with harpoon in its condition');
    assert.deepEqual(r5.at99, { rare: 2, other: 2, own: false }, 'at 99 rare finds come twice as often wherever you fish');

    /* 2e. each skill's own pieces: a catch's weight, Thieving's wary marks, Farming's soil and
       compost, Cooking's seasoning */
    const r10 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}, one = () => { const a = DQ.act, r0 = Math.random; Math.random = () => 0; try { a.progress = 0; a.dur = DQ.actDur(a); DQ.advanceTime(a.dur + 5, a.dur + 5, 0); } finally { Math.random = r0; } };
      S.town = 'willowbrook'; S.xp.fishing = D.XPF[60]; DQ.startAct('fish', 'shrimp'); one(); one(); out.kg = (DQ.depthState().best['fish:shrimp'] || {}).kg; DQ.stopAct(true);
      DQ.playerInput(); // Mark alertness requires an attended hero.
      out.page = DQ.ui.heaviestHtml('fish', 'shrimp');
      S.xp.thieving = D.XPF[20]; S.hp = 999; const n = D.NODE['thieve:villager'], p0 = DQ.successChance('thieve', n); DQ.startAct('thieve', 'villager'); for (let i = 0; i < 4; i++) one(); out.alert = Math.round(DQ.depthAlert('villager')); out.wary = Math.round((p0 - DQ.successChance('thieve', n)) * 1000) / 1000; DQ.stopAct(true); S.gameTime += 10 * 60000; out.cooled = DQ.depthAlert('villager');
      S.xp.farming = D.XPF[20]; S.farm.plotsBought = Math.max(1, S.farm.plotsBought); DQ.syncPlots(); S.inv.burnt = 2; out.compost = DQ.depthCompost(); out.soil = DQ.depthSoil(out.compost); out.burntLeft = DQ.have('burnt');
      S.xp.cooking = D.XPF[20]; const h0 = DQ.fx().heal; DQ.ui.DO.depthseason('cooking', 'herbs'); out.heal = Math.round((DQ.fx().heal - h0) * 100) / 100; DQ.ui.DO.depthseason('cooking', 'plain');
      return out; });
    assert.ok(r10.kg > 0, 'catches are weighed and the heaviest kept'); assert.match(r10.page, /Your heaviest: <b>[\d.]+ k?g/, 'and shown on its field guide page');
    assert.equal(r10.alert, 3, 'four lifts make the mark wary, and it wears off a little between them (one meter that cools all the time; 25 Dec 2026)'); assert.ok(r10.wary > .035 && r10.wary <= .06, '1.5% less success a point (cooling as time passes): ' + r10.wary); assert.equal(r10.cooled, 0, 'it calms down while you are elsewhere');
    assert.equal(r10.soil, 1, 'compost enriches a plot'); assert.equal(r10.burntLeft, 0, 'from two burnt dishes'); assert.equal(r10.heal, .03, 'herbs: the food you eat heals 3% more');

    /* 3. a rare thing at every spot, each with its own art; by-products have recipes; the museum takes rare things */
    const r6 = await p.evaluate(() => { const D = DQ.data, A = DQ.pixelArt, bad = [], seen = new Map();
      const spots = [...D.NODES.fish.map(n => 'fish:' + n.id), ...D.NODES.wood.map(n => 'wood:' + n.id), ...D.NODES.mine.map(n => 'mine:' + n.id), ...D.NODES.thieve.map(n => 'thieve:' + n.id), ...D.HUNT_GROUND.map(id => 'hunt:' + id), ...D.CROPS.map(c => 'crop:' + c.id), ...D.VOYAGES.map(v => 'sail:' + v.id), ...D.SURVEYS.map(s => 'survey:' + s.town)];
      for (const k of spots) { const id = DQ.depthRareOf(k); if (!id || !D.ITEMS[id]) { bad.push(k + ' has no rare thing'); continue; } if (D.DEPTH_RARE[id].spot !== k) bad.push(id + ' spot');
        const px = A.itemSprite(id).render().join(','); if (seen.has(px)) bad.push(id + ' looks like ' + seen.get(px)); seen.set(px, id); }
      for (const by of ['fish_oil', 'resin', 'sap', 'ore_dust', 'sinew']) if (!Object.values(D.RECIPES).some(r => r.in[by])) bad.push(by + ' has no recipe');
      return { bad, n: spots.length, wing: !!D.WINGS.find(w => w.id === 'rarefinds'), entries: D.WINGS.find(w => w.id === 'rarefinds').entries().length }; });
    assert.deepEqual(r6.bad, []); assert.ok(r6.n >= 150, 'spots ' + r6.n); assert.ok(r6.wing); assert.ok(r6.entries > r6.n, 'every rare thing and legend is a museum entry');
    /* by-product routes go only to a spot the hero can work (review Q5, 13 Dec 2026): never a locked town or a level
       not reached; with none, no route and the label names the nearest unlock, never the spot */
    const rBy = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}, xp0 = S.xp.mining, towns0 = JSON.stringify(S.towns);
      const spots = Object.keys(D.NODE).filter(k => k.startsWith('mine:') && DQ.depthSpot(k) && DQ.depthSpot(k).lvl >= 50).map(k => ({ ...D.NODE[k], lvl: DQ.depthSpot(k).lvl })).sort((a, b) => a.lvl - b.lvl);
      const first = spots[0]; out.firstTown = first.town;
      S.xp.mining = D.XPF[99]; delete S.towns[first.town];
      const src = DQ.depthByproductSource('ore_dust'); out.src = src && { id: src.id, town: src.town, lvl: src.lvl };
      out.srcOk = !!src && src.town !== first.town && DQ.townUnlocked(src.town);
      /* nothing reachable: every spot's town closed */
      for (const n of spots) delete S.towns[n.town];
      out.none = DQ.depthByproductSource('ore_dust'); out.lock = DQ.depthByproductLock('ore_dust');
      out.label = DQ.sourceOf('ore_dust') ? null : DQ.ingredientDiscovery('ore_dust').label;
      S.towns = JSON.parse(towns0); S.xp.mining = D.XPF[40];
      out.lowNone = DQ.depthByproductSource('ore_dust'); out.lowLock = DQ.depthByproductLock('ore_dust');
      out.names = spots.map(n => n.name); S.xp.mining = xp0; return out; });
    assert.ok(rBy.srcOk, 'a locked first spot is skipped: ' + JSON.stringify(rBy.src) + ' first in ' + rBy.firstTown);
    assert.equal(rBy.none, null, 'no reachable spot, no route'); assert.match(rBy.lock, /^Reach /, 'names the town to reach: ' + rBy.lock);
    if (rBy.label !== null) assert.match(rBy.label, /^No source you can reach yet: Reach /);
    assert.equal(rBy.lowNone, null, 'below the spot level, no route'); assert.match(rBy.lowLock, /^Mining \d+$/, 'names the level: ' + rBy.lowLock);
    for (const nm of rBy.names) assert.ok(!(rBy.lock + rBy.lowLock + (rBy.label || '')).includes(nm), 'the spot stays unnamed');
    const r7 = await p.evaluate(() => { const S = DQ.S; S.inv.rare_fish_shrimp = 2; DQ.ui.sel = 'rare_fish_shrimp'; DQ.ui.selFrom = 'pack'; DQ.go('character'); const btn = !!document.querySelector('[data-do="depthdonate"][data-a="rare_fish_shrimp"]');
      DQ.ui.DO.depthdonate('rare_fish_shrimp'); return { btn, left: DQ.have('rare_fish_shrimp'), donated: !!DQ.depthState().donated.rare_fish_shrimp, museum: DQ.museumHas('d:rare_fish_shrimp'), again: DQ.depthDonate('rare_fish_shrimp'), uses: DQ.usesOf('rare_fish_shrimp').map(u => u.text).join('|') }; });
    assert.ok(r7.btn, 'Donate in the item detail'); assert.equal(r7.left, 1); assert.ok(r7.donated && r7.museum); assert.equal(r7.again, false, 'one of each'); assert.match(r7.uses, /museum/);

    /* 4. bounties: from someone you have met, counting wins after they were given, paid atomically, swapped every five minutes. A
       skill's own orders went to the Notice board on 24 Dec 2026 (js/orders.js, tests/orders.cjs) */
    const r8 = await p.evaluate(() => { const S = DQ.S, D = DQ.data, oq = D.QUESTS.find(q => q.giver === 'Sergeant Orrin'); S.q[oq.id] = { s: 'done', p: [] }; S.xp.cooking = D.XPF[70]; const none = DQ.depthOrder('cooking'), skills = DQ.depthOrderSkills();
      S.beast.kills.goblin = (S.beast.kills.goblin || 0) + 3; delete DQ.depthState().comm.melee; const o = DQ.depthOrder('melee'); if (!o) return { none: true }; const win = n => { const st = DQ.S; const w = ((st.styleWins = st.styleWins || {}).melee = st.styleWins.melee || {}); w[o.mon] = (w[o.mon] || 0) + n; };
      const p0 = DQ.depthOrderProgress('melee', o); win(2); const p1 = DQ.depthOrderProgress('melee', o), early = DQ.depthDeliver('melee'); win(o.n);
      const pic = () => JSON.stringify({ coins: DQ.S.coins, xp: DQ.S.xp.melee, comm: DQ.depthState().comm.melee }), snap = pic(), save0 = DQ.save; DQ.save = () => false; const failed = DQ.depthDeliver('melee'); DQ.save = save0; const after = pic();
      const c0 = DQ.S.coins, ok = DQ.depthDeliver('melee'), paid = DQ.S.coins - c0, next = !!DQ.depthOrder('melee');
      const swapNow = DQ.depthNewOrder('melee'); DQ.S.gameTime += 4 * 60000; const swapEarly = DQ.depthNewOrder('melee'); DQ.S.gameTime += 61000; const swapLater = DQ.depthNewOrder('melee');
      return { noOrder: none, skills, o, early, failed, same: snap === after, ok, paid, next, swapNow, swapEarly, swapLater, p0, p1 }; });
    assert.ok(!r8.none, 'a bounty appears'); assert.equal(r8.noOrder, null, 'cooking has no order of its own'); assert.ok(r8.skills.every(k => ['melee', 'ranged', 'magic'].includes(k)));
    assert.equal(r8.o.type, 'kill'); assert.equal(r8.p0, 0); assert.equal(r8.p1, 2); assert.equal(r8.early, false); assert.equal(r8.failed, false); assert.ok(r8.same, 'a failed save changes nothing');
    assert.equal(r8.ok, true); assert.equal(r8.paid, r8.o.coins); assert.ok(r8.next, 'a fresh bounty follows');
    assert.equal(r8.swapNow, false, 'no instant re-roll'); assert.equal(r8.swapEarly, false, 'not before 5 minutes'); assert.equal(r8.swapLater, true);

    /* 5. nothing changes in a forecast */
    const r9 = await p.evaluate(() => { const S = DQ.S; S.town = 'willowbrook'; const before = JSON.stringify(S.depth), inv = JSON.stringify(S.inv), coins = S.coins;
      const m = Object.values(DQ.data.MON).find(x => x.town === 'willowbrook' && !x.boss && !x.mini && !x.tower && !x.ground); const f = DQ.forecast(m.id);
      const same = JSON.stringify(DQ.S.depth) === before && JSON.stringify(DQ.S.inv) === inv && DQ.S.coins === coins; return { same, f: !!f }; });
    assert.ok(r9.f); assert.ok(r9.same, 'DQ.forecast leaves the depth state, pack and purse alone');

    /* 6. the page */
    await p.evaluate(() => { DQ.paused = false; DQ.S.xp.fishing = DQ.data.XPF[92]; delete DQ.depthState().found.legend_fishing; DQ.S.town = 'willowbrook'; DQ.ui.taskChoice.fishing = 'shrimp'; for (let i = 0; i < 8; i++) DQ.closeModal(); DQ.go('fishing'); });
    await p.waitForTimeout(300);
    const ui = await p.evaluate(() => { const d = document.querySelector('#view .activity-stage .depth'); return d && { methods: [...document.querySelectorAll('#view .activity-preparation .lw-dropdown[data-dd="method-fishing"] .lw-dd-opt:not(.locked) b')].map(b => b.textContent.trim()), cond: (d.querySelector('.dp-cond') || {}).textContent || '', rare: d.querySelector('.dp-rare') ? 'Rare' : '', legend: (d.querySelector('.dp-legend') || {}).textContent || '', next: DQ.ui.unlockShort({ lvl: 90, what: DQ.data.UNL.fishing[90].join(', ') }) }; });
    assert.ok(ui, 'the depth block is above the fishing choices'); assert.deepEqual(ui.methods, ['Standard', 'Nets', 'Harpoon']);
    assert.match(ui.cond, /rain|mist|snow|cloud|clear|dawn|day|dusk|night/i, 'the spot shows its weather or hour'); assert.match(ui.rare, /Rare|Golden/); assert.match(ui.next, /Legendary fish \(A legendary find\)/, 'the next mechanic is named like any unlock: ' + ui.next);
    assert.match(ui.cond, /^Legend turns up: /);
    /* three ways of fishing: the game's dropdown (js/dropdown.js), opened by click or keyboard, never a <select> */
    await p.locator('#view .lw-dropdown[data-dd="method-fishing"] .lw-dd-btn').click(); assert.equal(await p.locator('#view .lw-dd-list[role="listbox"]:visible').count(), 1);
    await p.locator('#view .lw-dd-opt[data-value="nets"]').click(); assert.equal(await p.evaluate(() => DQ.S.depth.method.fishing), 'nets');
    assert.match(await p.locator('#view .lw-dropdown[data-dd="method-fishing"] .lw-dd-btn').innerText(), /Nets/);
    await p.locator('#view .lw-dropdown[data-dd="method-fishing"] .lw-dd-btn').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => DQ.S.depth.method.fishing), 'harpoon', 'Enter opens, an arrow moves, Enter chooses');
    await p.locator('#view .lw-dropdown[data-dd="method-fishing"] .lw-dd-btn').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Escape'); assert.equal(await p.locator('#view .lw-dd-list:visible').count(), 0, 'Escape closes');
    assert.equal(await p.evaluate(() => document.querySelectorAll('select,details').length), 0);
    /* a mechanic shows only once it opens: no placeholders for later ones */
    const early = await p.evaluate(() => { DQ.S.xp.fishing = DQ.data.XPF[5]; DQ.ui.render(false); const d = document.querySelector('#view .activity-stage .depth'); const r = { methods: d ? d.querySelectorAll('[data-do="depthmethod"]').length : 0, cond: d ? d.querySelectorAll('.dp-cond').length : 0, rare: d ? d.querySelectorAll('.dp-rare').length : 0, soon: d ? d.querySelectorAll('.dp-soon').length : 0 }; DQ.S.xp.fishing = DQ.data.XPF[92]; return r; });
    assert.deepEqual(early, { methods: 0, cond: 0, rare: 1, soon: 0 }, 'at Fishing 5: only the rare find (there from level 1); nothing stands in for what opens next (owner, 12 Dec 2026)');
    /* a level-up that opens a mechanic: it arrives with the unlock moment */
    const arrived = await p.evaluate(async () => {
      const D = DQ.data, wasPaused = DQ.paused;
      // Preserve the freshly rendered node while the unlock frame is sampled.
      DQ.paused = true;
      try {
        DQ.S.xp.fishing = D.XPF[89];
        DQ.ui.render(false);
        await new Promise(requestAnimationFrame);
        DQ.S.xp.fishing = D.XPF[90];
        DQ.ui.render(false);
        await new Promise(requestAnimationFrame);
        return document.querySelector('#view .depth .just-unlocked')?.dataset.dpk || null;
      } finally {
        DQ.S.xp.fishing = D.XPF[92];
        DQ.paused = wasPaused;
      }
    });
    assert.ok(['cond', 'legend'].includes(arrived), 'Fishing 90 brings the legend and its weather or hour in with the unlock moment: ' + arrived);
    await p.evaluate(() => DQ.go('melee')); assert.equal(await p.locator('#view .lw-dropdown[data-dd="method-melee"]').count(), 0, 'the practice yard has no ways of working any more (25 Dec 2026)');
    /* Defence and Health have no bounties of their own any more (the Wanted board takes any weapon); an old save's are dropped */
    await p.evaluate(() => DQ.go('combat')); await p.waitForTimeout(300); assert.equal(await p.locator('#view [data-do="depthbounties"]').count(), 0, 'no Defence and Health bounties on the combat page');
    const oldBounty = await p.evaluate(() => { const st = JSON.parse(JSON.stringify(DQ.S)); st.depth.comm.defence = { type: 'kill', mon: 'rat', n: 12, start: 0, coins: 50, xp: 10, at: 0 }; st.depth.orders.hitpoints = 3; for (const f of DQ.saveChecks) f(st); return { comm: 'defence' in st.depth.comm, orders: 'hitpoints' in st.depth.orders }; });
    assert.deepEqual(oldBounty, { comm: false, orders: false }, 'an old Defence or Health bounty is dropped quietly on load');
    /* the owner, 29 Nov 2026: each skill simply has its own depth; the word "ladder" is not shown anywhere */
    for (const page of ['fishing', 'farming', 'research', 'melee', 'magic', 'combat', 'hunting', 'smithing']) { await p.evaluate(v => { DQ.go(v); DQ.closeModal && DQ.closeModal(); }, page); await p.waitForTimeout(60);
      assert.doesNotMatch(await p.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[data-tip],[aria-label]')].map(e => (e.dataset.tip || '') + ' ' + (e.getAttribute('aria-label') || '')).join(' ')), /\bladders?\b/i, page + ' never says ladder'); }
    for (const [w, h] of [[1920, 1080], [1440, 900]]) { await p.setViewportSize({ width: w, height: h });
      for (const page of ['fishing', 'smithing', 'hunting', 'farming', 'research', 'melee', 'combat']) { await p.evaluate(v => { DQ.go(v); DQ.closeModal && DQ.closeModal(); }, page); await p.waitForTimeout(80);
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${page} at ${w}x${h}: no horizontal scroll`); } }
    assert.deepEqual(errors, []);
    console.log('PASS skill depth: 20 skills with real steps only (none for Defence and Health), two ways of working in one shape, weather and hour for legends alone, by-products, legends, twice the finds at 99, rare finds with art and a museum wing, atomic orders and bounties, nothing in forecasts, and the page');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
