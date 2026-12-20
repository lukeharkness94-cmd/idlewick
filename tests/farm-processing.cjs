/* The farm's Processing tab (owner, 18 Dec 2026, Step 4; js/farm_processing_data.js, js/farm_processing.js):
   1  pepper (Farming 3), oats (6) and flax (8) are crops with seeds in Willowbrook's shop
   2  Processing is a third farm tab, locked with its level before Farming 3, then the bench's left-to-right list
   3  the bench's recipes run on Farming XP: berries dried to peppercorns, ground; oats rolled; flax threshed to
      flaxseed and fibre, the seed pressed to linseed oil; porridge is cooked on Cooking's list
   4  pepper seasoning: +8% Cooking XP, one ground pepper a dish, no burn; with none held the dish cooks plain
   5  an oiled plank counts as willow planks for the hearth, the boathouse and the Cog, and nowhere else
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/farm-processing.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => {
      const S = DQ.S, D = DQ.data, UI = DQ.ui, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.save = () => true;
      const wait = ms => new Promise(r => setTimeout(r, ms));
      /* 1 crops and seeds */
      const crop = id => D.CROPS.find(c => c.id === id); out.lv = ['pepper', 'oats', 'flax'].map(id => crop(id) && crop(id).lvl);
      out.shop = ['seed_pepper', 'seed_oats', 'seed_flax'].map(id => JSON.stringify(D.SHOPS.willowbrook || '').includes(id));
      /* 2 the tab: locked before Farming 3 */
      S.unlocked.farming = true; S.unlocked.cooking = true; S.unlocked.carpentry = true; DQ.go('farming'); await wait(200);
      const tab = () => document.querySelector('.estate-section-tabs [data-a="process"]');
      out.locked = [!!tab(), tab() && tab().getAttribute('aria-disabled'), tab() && /Lv 3/.test(tab().textContent)];
      UI.DO.estatesection('process'); await wait(100); out.lockedView = !!document.querySelector('.farm-processing');
      DQ.addXp('farming', 9000); DQ.give('crop_pepper', 8); DQ.give('crop_oats', 4); DQ.give('crop_flax', 6);
      UI.DO.estatesection('process'); await wait(200);
      out.open = [!!document.querySelector('#view > .farm-processing'), !!document.querySelector('#view > .activity-workspace.lr-recipes'), tab() && tab().getAttribute('aria-pressed'), !document.querySelector('.farm-processing ~ * .dp-compost')];
      out.button = (document.querySelector('.task-primary') || {}).textContent;
      /* 3 the chain on Farming XP */
      const run = async id => { const x0 = S.xp.farming, c0 = S.xp.cooking || 0; DQ.startAct('recipe', id); DQ.paused = false; DQ.advanceTime(D.RECIPES[id].t * 3, D.RECIPES[id].t * 3, 0); DQ.paused = true; DQ.stopAct && DQ.stopAct(true); return [S.xp.farming - x0, (S.xp.cooking || 0) - c0]; };
      out.dry = await run('proc_peppercorns'); out.pc = DQ.have('peppercorns'); out.grind = await run('proc_ground_pepper'); out.gp = DQ.have('ground_pepper');
      out.roll = await run('proc_rolled_oats'); out.ro = DQ.have('rolled_oats');
      out.thresh = await run('proc_flaxseed'); out.fs = [DQ.have('flaxseed'), DQ.have('flax')]; DQ.give('flaxseed', 3);
      DQ.addXp('farming', 12000); out.press = await run('proc_linseed_oil'); out.lo = DQ.have('linseed_oil');
      out.skills = ['proc_peppercorns', 'proc_ground_pepper', 'proc_rolled_oats', 'proc_flaxseed', 'proc_linseed_oil'].map(id => D.RECIPES[id].skill);
      out.porridge = [D.RECIPES.cook_porridge.skill, D.RECIPES.cook_porridge.lvl, D.ITEMS.porridge.heal];
      /* 4 pepper seasoning */
      const pep = D.DEPTH_SEASONING.find(x => x.id === 'pepper'); out.pep = [pep.xp, pep.burn || 0, pep.uses];
      S.depth = S.depth || {}; DQ.depthSeason && (S.depth.season = 'pepper');
      DQ.addXp('cooking', 500); const held = DQ.have('ground_pepper'); out.withPepper = DQ.depthSeason().id;
      DQ.give('raw_shrimp', 3); const r0 = DQ.have('ground_pepper'); await run('cook_shrimp'); out.used = r0 - DQ.have('ground_pepper');
      DQ.take('ground_pepper', DQ.have('ground_pepper')); out.plain = DQ.depthSeason().id;
      /* 5 oiled planks stand in for willow planks */
      out.sub = JSON.stringify(D.SUBSTITUTE);
      out.oil = [D.RECIPES.oil_plank.skill, JSON.stringify(D.RECIPES.oil_plank.in)];
      const needs = id => Object.keys(DQ.projectNeed ? DQ.projectNeed(id) || {} : {});
      out.hearth = needs('hearth').includes('plank_willow'); out.boathouse = needs('salt_boathouse').includes('plank_willow');
      S.town = D.PROJECTS.hearth.town; DQ.give('plank_oiled', 30); const before = DQ.have('plank_oiled'); DQ.projectGive('hearth', 'plank_oiled'); out.gave = before - DQ.have('plank_oiled');
      const row = D.BOATS.find(b => b[0] === 'boat_cog'), idx = Object.keys(row[5]).indexOf('plank_willow');
      S.unlocked.sailing = true; DQ.addXp('sailing', 90000); S.towns.saltmere = true; S.town = 'saltmere'; DQ.give('plank_oiled', 20); const c0 = DQ.have('plank_oiled');
      DQ.S.xp.sailing = Math.max(DQ.S.xp.sailing || 0, D.XPF[25]); /* the cog's parts need Sailing 25 (owner, 20 Dec 2026) */
      out.cog = [DQ.fitShipPart('boat_cog', idx), c0 - DQ.have('plank_oiled')];
      out.elsewhere = Object.entries(D.PROJECTS).filter(([id, p]) => p.cost.plank_willow).map(([id]) => id).sort();
      return out; });
    assert.deepEqual(r.lv, [3, 6, 8]); assert.deepEqual(r.shop, [true, true, true]);
    assert.deepEqual(r.locked, [true, 'true', true]); assert.equal(r.lockedView, false);
    assert.deepEqual(r.open, [true, true, 'true', true]); assert.match(r.button, /^Dry pepper berries/); /* Pass 2 (owner, 18 Dec 2026: verb + input) */
    assert.ok(r.dry[0] > 0 && r.dry[1] === 0, 'drying pays Farming XP only'); assert.ok(r.pc >= 1);
    assert.ok(r.grind[0] > 0 && r.gp >= 2); assert.ok(r.roll[0] > 0 && r.ro >= 1); assert.ok(r.thresh[0] > 0 && r.fs[0] >= 1 && r.fs[1] >= 1);
    assert.ok(r.press[0] > 0 && r.lo >= 1); assert.deepEqual(r.skills, Array(5).fill('farming'));
    assert.deepEqual(r.porridge, ['cooking', 6, 6]);
    assert.deepEqual(r.pep, [1.08, 0, 'ground_pepper']); assert.equal(r.withPepper, 'pepper'); assert.ok(r.used >= 1, 'a dish uses ground pepper'); assert.notEqual(r.plain, 'pepper');
    assert.equal(r.sub, '{"plank_willow":["plank_oiled"]}'); assert.deepEqual(r.oil, ['carpentry', '{"plank_normal":1,"linseed_oil":1}']);
    assert.equal(r.hearth, true); assert.equal(r.boathouse, true); assert.ok(r.gave > 0, 'the hearth takes oiled planks');
    assert.deepEqual(r.cog, [true, 10], 'the Cog takes oiled planks for its willow');
    assert.deepEqual(r.elsewhere, ['hearth', 'salt_boathouse'], 'only these restorations ask for willow planks');
    assert.deepEqual(errors, []);
    console.log('farm-processing: all checks passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
