const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://idlewick.test/', route => route.fulfill({
      contentType: 'text/html', body: fs.readFileSync(path.resolve(__dirname, '../Play Idlewick.html'))
    }));
    await page.goto('http://idlewick.test/');
    await page.locator('#t-new').click();
    await page.locator('#crname').fill('Brewer');
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => window.DQ?.S?.name === 'Brewer' && !document.getElementById('crname'));
    const results = await page.evaluate(() => {
      const Q = DQ, D = Q.data, S = Q.S;
      Q.paused = true;
      S.unlocked.herbalism = true;
      Object.assign(S.settings, { notify: false, storyScenes: false });
      S.tut.hidden = true;
      for (let i = 0; i < 12; i++) Q.closeModal();
      const rows = Object.values(D.RECIPES);
      for (const r of [...rows, ...D.POTION_RECIPES]) {
        for (const id of Object.keys(r.in)) if (!D.ITEMS[id]) throw Error(r.id+' has undefined input '+id);
      }
      const setLevel = n => { S.xp.herbalism = D.XPF[n]; Q.fxDirty(); };
      function brew(id, away = false) {
        if (!Q.startAct('recipe', id)) throw Error('Cannot start '+id);
        if (away) Q.simulate(Q.act.dur);
        else Q.advanceTime(Q.act.dur);
        Q.stopAct(true);
      }
      setLevel(30);
      for (const id of ['blend_trail_scent', 'brew_calming']) {
        for (const [k,n] of Object.entries(D.RECIPES[id].in)) Q.give(k,n);
        brew(id);
      }
      brew('brew_goodtrail');
      const item = 'trail_decoction';
      const effects = () => [Q.buffMult('trapCare'), Q.buffMult('bondTraining')].map(x => +x.toFixed(5));
      Q.drink(item);
      const base = effects();
      setLevel(64);
      const mid = Q.brewPreview(item,30);
      setLevel(99);
      for (const [k,n] of Object.entries(D.RECIPES.brew_goodtrail.in)) Q.give(k,n);
      const ordinary = Q.have(item);
      brew('brew_goodtrail',true);
      const made = Q.have(item)-ordinary;
      if (made < 2) throw Error('Missing offline batch');
      Q.deposit(item,Q.pack(item));
      const saved = JSON.parse(decodeURIComponent(escape(atob(Q.exportSave()))));
      Q.S = saved;
      Q.xpAliases?.(saved);
      Q.fxDirty();
      const storedText = Q.brewedEffect(item).text;
      Q.tips.item(item);
      Q.ui.selbarHtml(item,'bank');
      Q.drink(item);
      const strong = effects();
      for (let i=1; i<made; i++) Q.drink(item);
      Q.drink(item);
      const remaining = effects();
      saved.research ||= { done: {}, active: [] };
      saved.research.done.field_mixtures = true;
      const preparations = rows.filter(r => r.skill === 'herbalism');
      for (const r of preparations) {
        for (const [k,n] of Object.entries(r.in)) Q.give(k,n);
        const id = Object.keys(r.out)[0], before = Q.have(id);
        brew(r.id);
        if (Q.have(id) < before + r.out[id]) throw Error('Missing output from '+r.id);
      }
      for (const r of D.POTION_RECIPES) {
        saved.research.done[r.tech] = true;
        for (const [k,n] of Object.entries(r.in)) Q.give(k,n);
        const had = Q.have(r.id);
        brew(r.recipe);
        if (Q.have(r.id) < had + (r.yield || 1)) throw Error('Missing potion '+r.id);
      }
      Q.ui.DO.crossrecipe('brew_goodtrail');
      Q.ui.render(true);
      return { base, mid, strong, remaining, storedText, preparations: preparations.length, recipes: rows.length, legacy: D.POTION_RECIPES.length };
    });
    assert.deepEqual(results.base,[.88,1.15]);
    assert.deepEqual(results.strong,[.868,1.165]);
    assert.deepEqual(results.remaining,results.base);
    assert.match(results.mid,/12.6%.*15.7%/);
    // Duration comes first in the current draught description.
    assert.match(results.storedText,/20 minutes/);
    assert.match(results.storedText,/13\.2%.*16\.5%/);
    await page.getByText(/This batch:.*13.2%.*16.5%/).first().waitFor();
    if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR,'Goodtrail.png') });
    assert.deepEqual(errors,[]);
    console.log(results);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
