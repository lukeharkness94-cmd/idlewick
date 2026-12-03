const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await page.locator('#t-new').click();
    await page.locator('#crname').fill('Artisan Test');
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => DQ.S?.name === 'Artisan Test' && !document.getElementById('crname'));
    const result = await page.evaluate(() => {
      const Q = DQ, D = Q.data, S = Q.S;
      Q.paused = true;
      Object.assign(S.settings, { muted: true, notify: false, storyScenes: false });
      S.tut.hidden = true;
      for (let i = 0; i < 12; i++) Q.closeModal();
      for (const skill of ['cooking', 'smithing', 'carpentry', 'crafting', 'herbalism', 'sailing']) {
        S.unlocked[skill] = true;
        S.xp[skill] = D.XPF[60];
      }
      Q.fxDirty();
      const ids = ['cook_watchman_supper', 'cook_trail_lunch', 'smelt_shared_heat', 'build_shallow_refit', 'brew_goodtrail'];
      const listed = ids.every(id => D.RLIST[D.RECIPES[id].skill].includes(D.RECIPES[id]));
      const levels = ids.map(id => D.RECIPES[id].lvl);

      const r = D.RECIPES.smelt_shared_heat;
      for (const [id, n] of Object.entries(r.in)) Q.give(id, n);
      const inForge = Q.startAct('recipe', r.id);
      if (!inForge) throw new Error('Shared-heat casting is blocked');
      const before = Q.have('bar_steel');
      Q.advanceTime(Q.act.dur);
      const cast = Q.have('bar_steel') - before;
      Q.stopAct(true);

      Q.give('watchman_supper', 1);
      Q.give('trail_lunch', 1);
      const baseCatch = Q.dblChance('fishing');
      Q.drink('watchman_supper');
      const covered = Q.buffMult('guard');
      Q.drink('trail_lunch');
      const switched = Q.buffMult('guard') === 1 && Math.abs(Q.dblChance('fishing') - baseCatch - .05) < .00001;

      Q.give('trail_decoction', 1);
      Q.drink('trail_decoction');
      const both = Q.buffMult('trapCare') === .88 && Q.buffMult('bondTraining') === 1.15
        && Q.buffs().filter(b => b.preparation === 'decoction').length === 1;
      const encoded = Q.exportSave();
      const saved = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      const carried = saved.buffs.some(b => b.preparation === 'decoction' && b.effects.bondTraining === 1.15);
      S.gameTime += 20 * 60000;
      const expired = Q.buffMult('trapCare') === 1 && Q.buffMult('bondTraining') === 1;

      const originalEquip = { ...S.equip };
      S.equip.ring = 'ring_sapphire';
      S.equip.amulet = 'amulet_sapphire';
      S.xp.crafting = D.XPF[29];
      const low = Q.bonus().mag;
      S.xp.crafting = D.XPF[30];
      const set = Q.bonus().mag - low;
      S.equip = originalEquip;
      S.xp.crafting = D.XPF[60];

      const voyage = D.VOYAGES.find(v => v.boat === 1).id;
      const deep = D.VOYAGES.find(v => v.boat > 1).id;
      Q.give('boat_skiff', 1);
      const beforeShallow = Q.KIND_EXT.sail.dur(voyage), beforeDeep = Q.KIND_EXT.sail.dur(deep);
      const refit = D.RECIPES.build_shallow_refit;
      const beforeRefit = Q.itemDiscovered('shallow_refit');
      for (const [id, n] of Object.entries(refit.in)) Q.give(id, n);
      if (!Q.startAct('recipe', refit.id)) throw new Error('Refit is blocked');
      Q.advanceTime(Q.act.dur);
      Q.stopAct(true);
      const permanent = !beforeRefit && Q.itemDiscovered('shallow_refit') && !!Q.recipeGate(refit)
        && Q.KIND_EXT.sail.dur(voyage) === Math.round(beforeShallow * .85) && Q.KIND_EXT.sail.dur(deep) === Math.round(beforeDeep * .85);
      Q.give('boat_cog', 1);
      if (Q.KIND_EXT.sail.dur(deep) !== beforeDeep) throw Error('New refit applies only to the skiff');
      delete S.shipRefitVersion;
      if (Q.KIND_EXT.sail.dur(voyage) !== Math.round(beforeShallow * .85)) throw Error('Legacy fleet lost its sheltered-route refit');
      for (const id of ['herring', 'bread', 'sardine']) Q.give(id, 4);
      Q.ui.focusTask('cooking', 'cook_watchman_supper');
      return { levels, listed, cast: cast >= 3, covered, switched, both, carried, expired, set, permanent };
    });
    const { levels, ...outcome } = result;
    assert.deepEqual(outcome, { listed: true, cast: true, covered: .95, switched: true, both: true, carried: true, expired: true, set: 3, permanent: true });
    await page.getByText('Travel meals', { exact: true }).first().waitFor();
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: width < 400 ? 844 : 720 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      if (width < 400) await page.getByText('Travel meals', { exact: true }).first().scrollIntoViewIfNeeded();
      if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'stage2-travel-meals-' + width + '.png'), animations: 'disabled' });
    }
    assert.deepEqual(errors, []);
    console.log('Recipe unlock levels (meals, steel, refit, decoction):', levels.join(', '));
    console.log('PASS Stage 2 making: registered recipes, casting, grouped meals, dual decoction, matching jewellery and shallow voyages');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
