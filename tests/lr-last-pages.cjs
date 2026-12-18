/* The last pages read left to right (owner, 11 Dec 2026: "selecting something on the left opens its detail/actions to
   the right, rather than replacing the whole view or opening elsewhere"; 13 Dec: yes to Scholarship, Enchanting and the
   farm's plots). In the real page, at 1280 x 720 and 1920 x 1080:
   (1) Scholarship: the four tiers in the first column with the study slots under them, a tier's studies, and the picked
       study's detail and Start; a pick survives a redraw, Start starts that study, only the list scrolls and Start is on
       screen;
   (2) Enchanting's equipment: the worn gear, the picked piece's enchantments (its next rank, the inscriptions, a refit
       from an enchanted spare), and the picked one's cost and button; Enchant and Inscribe act on the picked piece;
   (3) the farm: a click on a plot picks it (nothing planted), its picture, state and action head the right-hand column
       under the farm scene, the action plants the chosen seed and the pick survives a redraw; on phones a plot still
       acts at once; a plot card is no taller than a catalogue production card (180 px);
   (4) the ranch: your beasts in their pens in the first column, the picked beast's care (a drill, going along, its pen's
       yield) in the middle, and the picked one with its button on the right; a pen click picks its beast, Queue a drill
       queues one on that beast (three at most), Work alongside me makes it the companion, Collect empties its pen. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true;
      for (const s of D.SKILLS) { S.unlocked[s.id] = true; S.xp[s.id] = D.XPF[30]; }
      S.coins = 200000; DQ.give('rune', 200); DQ.give('gem_sapphire', 6); DQ.give('gem_emerald', 4); DQ.give('log_normal', 40); DQ.give('log_oak', 60); DQ.give('feather', 40);
      for (const id of ['iron_sword', 'iron_helm', 'iron_body']) S.equip[D.ITEMS[id].slot] = id;
      DQ.give('bronze_sword', 1); S.enchants.bronze_sword = 2; DQ.fxDirty && DQ.fxDirty();
      for (const id of ['bond_wolf', 'wild_griffin', 'wild_thimblefox']) S.pets.owned[id] = { bondXp: 300, evolved: false, trainingUntil: 0 }; DQ.give('bread', 30); DQ.setPet('bond_wolf');
      for (const c of D.CROPS.slice(0, 3)) DQ.give('seed_' + c.id, 4); S.farm.plotsBought = Math.max(S.farm.plotsBought || 0, 3); DQ.syncPlots();
      for (let i = 0; i < 12; i++) DQ.closeModal(); });
    const onScreen = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }, sel);

    for (const [w, h] of [[1280, 720], [1920, 1080]]) {
      await p.setViewportSize({ width: w, height: h });
      /* (1) Scholarship */
      await p.evaluate(() => { DQ.S.research.active = []; DQ.S.research.done = {}; DQ.ui.tab.researchChoice = null; DQ.ui.tab.researchTier = 1; DQ.go('research'); DQ.ui.render(true); });
      assert.equal(await p.locator('#view .lr-study .lr-cats [data-do="researchtier"]').count(), 4, 'four tiers in the first column');
      assert.ok(await p.locator('#view .lr-study .study-desk #active-research').count(), 'the study slots sit on the desk beside the picked study (approved rollout, 16 Dec 2026)');
      await p.locator('[data-do="researchtier"][data-a="1"]').click();
      await p.locator('#view .study-card[data-task-id="hauling1"]').click();
      assert.match(await p.locator('#view .study-stage h2').innerText(), /Bigger Packs I/, 'the picked study opens on the right');
      await p.evaluate(() => DQ.ui.render(true));
      assert.equal(await p.locator('#view .study-card.selected').getAttribute('data-task-id'), 'hauling1', 'the pick survives a redraw');
      assert.ok(await onScreen('#view .study-stage [data-do="rstart"]'), 'Start is on screen ' + w);
      const scroll = await p.evaluate(() => ({ doc: document.scrollingElement.scrollHeight <= innerHeight + 2, list: getComputedStyle(document.querySelector('#view .lr-study .activity-choices .illustrated-choices')).overflowY }));
      assert.ok(scroll.doc, 'the page itself does not scroll ' + JSON.stringify(scroll));
      await p.locator('#view .study-stage [data-do="rstart"][data-a="hauling1"]').click();
      assert.ok(await p.evaluate(() => DQ.S.research.active.some(a => a.id === 'hauling1')), 'Start starts the picked study');
      await p.locator('[data-do="researchtier"][data-a="2"]').click();
      assert.equal(await p.evaluate(() => DQ.ui.tab.researchTier), 2, 'a tier opens its own studies');
      assert.ok(await p.locator('#view .study-card[data-task-id="keen1"]').count(), 'tier II lists its studies');
      const shut = await p.evaluate(() => [...document.querySelectorAll('#view .study-card.locked')].map(c => ({ name: c.querySelector(':scope>b').textContent, dark: !!c.querySelector('.choice-art.blackout') })));
      assert.ok(shut.every(c => c.name === '???' && c.dark), 'a locked study is ??? over a blacked-out picture ' + JSON.stringify(shut));

      /* (2) Enchanting */
      await p.evaluate(() => { DQ.S.enchants = { bronze_sword: 2 }; DQ.S.gearInscriptions = []; DQ.ui.tab['cross:enchanting'] = 'equipment'; DQ.ui.tab.enchantItem = null; DQ.ui.tab.enchantChoice = null; DQ.go('enchanting'); DQ.ui.render(true); });
      assert.equal(await p.locator('#view .lr-enchant .lr-cats [data-do="enchantitem"]').count(), 3, 'the worn gear in the first column');
      await p.locator('[data-do="enchantitem"][data-a="iron_helm"]').click();
      await p.locator('#view [data-do="enchantpick"][data-a="rank"]').click();
      assert.ok(await onScreen('#view .ench-stage [data-do="enchant"]'), 'Enchant is on screen ' + w);
      await p.locator('#view .ench-stage [data-do="enchant"][data-a="iron_helm"]').click();
      assert.equal(await p.evaluate(() => DQ.S.enchants.iron_helm), 1, 'Enchant raises the picked piece');
      assert.equal(await p.locator('#view .lr-cat.on').getAttribute('data-a'), 'iron_helm', 'the piece stays picked');
      await p.locator('[data-do="enchantitem"][data-a="iron_sword"]').click();
      assert.ok(await p.locator('#view [data-do="enchantpick"][data-a="refit:bronze_sword"]').count(), 'an enchanted spare offers a refit');
      await p.locator('#view [data-do="enchantpick"][data-a="ins:homeward"]').click();
      await p.getByRole('button', { name: 'Inscribe Homeward', exact: true }).click();
      assert.equal(await p.evaluate(() => DQ.wornInscription('iron_sword')), 'Homeward', 'Inscribe marks the picked piece');
      assert.equal(await p.evaluate(() => DQ.wornInscription('iron_helm')), '', 'and only that piece');

      /* (3) the farm */
      await p.evaluate(() => { const F = DQ.S.farm; F.plots.forEach(pl => { pl.crop = null; }); DQ.ui.estateSection = 'fields'; DQ.ui.estateTab = 'seeds'; DQ.ui.farmPlot = null; DQ.ui.seed = DQ.data.CROPS[0].id; DQ.go('farming'); DQ.ui.render(true); });
      await p.locator('#view .plots .plot[data-i="2"]').click();
      assert.equal(await p.evaluate(() => DQ.S.farm.plots[2].crop), null, 'a click picks the plot and plants nothing');
      assert.match(await p.locator('#view .estate-supplies .plot-pick').innerText(), /Plot 3[\s\S]*Empty/, 'the picked plot heads the right-hand column');
      assert.ok(await p.evaluate(() => { const s = document.querySelector('#view .estate-supplies'); return s.querySelector('.farm-work') && s.querySelector('.farm-work').compareDocumentPosition(s.querySelector('.plot-pick')) & Node.DOCUMENT_POSITION_FOLLOWING; }), 'under the farm scene');
      await p.locator('#view .plot-pick [data-do="plot"][data-a="2"]').click();
      assert.equal(await p.evaluate(() => DQ.S.farm.plots[2].crop), await p.evaluate(() => DQ.ui.seed), 'the action plants the chosen seed');
      await p.evaluate(() => DQ.ui.render(true));
      assert.equal(await p.locator('#view .plots .plot.selected').getAttribute('data-i'), '2', 'the pick survives a redraw');
      assert.match(await p.locator('#view .plot-pick').innerText(), /Growing/, 'a growing plot waits');
      assert.ok(await p.evaluate(() => [...document.querySelectorAll('#view .plots .plot')].filter(e => e.offsetHeight).every(e => e.getBoundingClientRect().height / (DQ.zoom || 1) <= 181)), 'plot cards are no taller than 180 px');

      /* (4) the ranch */
      await p.evaluate(() => { const S = DQ.S; S.pets.drills = {}; DQ.setPet('bond_wolf'); DQ.ui.beastMode = 'beasts'; DQ.ui.beastSelected = null; DQ.ui.ranchChoice = null; S.pets.owned.wild_griffin.penAt = Date.now() - 2 * DQ.PEN_MS - 1000; DQ.go('beastmastery'); DQ.ui.render(true); });
      assert.equal(await p.locator('#view .lr-ranch .ranch-pens .pen[data-id]').count(), 3, 'every beast has its pen in the first column');
      await p.locator('#view .ranch-pens .pen[data-id="wild_griffin"]').click();
      assert.equal(await p.evaluate(() => DQ.ui.beastSelected), 'wild_griffin', 'a pen click picks its beast');
      assert.match(await p.locator('#view .ranch-sheet h2').innerText(), /Griffin/, 'the picked beast opens on the right');
      assert.deepEqual(await p.locator('#view .lr-ranch .ranch-card').evaluateAll(es => es.map(e => e.dataset.a)), ['drill', 'companion', 'pen'], 'its care in the middle');
      assert.ok(await onScreen('#view .ranch-sheet [data-do="beastfeed"]'), 'Queue a drill is on screen ' + w);
      for (let i = 0; i < 3; i++) await p.locator('#view .ranch-sheet [data-do="beastfeed"][data-a="wild_griffin"]').click();
      assert.equal(await p.evaluate(() => DQ.S.pets.drills.wild_griffin.length), 3, 'three drills queue on the picked beast');
      assert.ok(await p.locator('#view .ranch-sheet [data-do="beastfeed"]').isDisabled(), 'then the button waits');
      await p.locator('#view [data-do="ranchpick"][data-a="pen"]').click();
      const bones = await p.evaluate(() => DQ.have(DQ.penYieldOf('wild_griffin').item));
      await p.locator('#view .ranch-sheet [data-do="pencollect"][data-a="wild_griffin"]').click();
      assert.ok(await p.evaluate(b => DQ.have(DQ.penYieldOf('wild_griffin').item) > b, bones), 'Collect empties the picked pen');
      assert.equal(await p.locator('#view .ranch-card.selected').getAttribute('data-a'), 'pen', 'the pick survives a redraw');
      await p.locator('#view [data-do="ranchpick"][data-a="companion"]').click();
      await p.locator('#view .ranch-sheet [data-do="setpet"][data-a="wild_griffin"]').click();
      assert.equal(await p.evaluate(() => DQ.S.pets.active), 'wild_griffin', 'Work alongside me makes it the companion');
      assert.ok(await p.evaluate(() => { const l = document.querySelector('#view .ranch-pens .pen-grid'); return getComputedStyle(l).overflowY === 'auto' && document.scrollingElement.scrollHeight <= innerHeight + 2; }), 'only the pens scroll');
    }
    /* phones: a plot acts at once */
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => { DQ.S.farm.plots[0].crop = null; DQ.go('farming'); DQ.ui.render(true); });
    await p.locator('.plots [data-do="plotpick"][data-a="0"]:visible').click();
    assert.ok(await p.evaluate(() => !!DQ.S.farm.plots[0].crop), 'on phones a plot still plants at once');
    assert.deepEqual(errors, []);
    console.log('PASS left to right: Scholarship (tiers, studies, the picked study and Start), Enchanting (worn gear, its enchantments, the picked one and its button), the farm (a plot picked, its action on the right; phones act at once) and the ranch (pens, care, the picked one and its button)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
