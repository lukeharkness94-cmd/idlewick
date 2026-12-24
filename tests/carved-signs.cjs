/* Carved village signs (owner, 4 Dec 2026; js/carved_signs.js): a restored building takes a sign in a motif that suits
   it, for two planks, saved in S.signs; the town scene shows it (its cache key changes); carving again replaces it;
   nothing else in the game changes (no XP, no bonus); a bad save entry is dropped; nothing happens in a forecast.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/carved-signs.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      S.unlocked.carpentry = true; out.everyMotifDrawn = Object.keys(D.SIGN_MOTIFS).every(m => { const c = DQ.pixelArt.signBoard(m); return c && c.width === 11 && c.height === 12; });
      out.distinct = new Set(Object.keys(D.SIGN_MOTIFS).map(m => DQ.pixelArt.signUrl(m, 1))).size === Object.keys(D.SIGN_MOTIFS).length;
      out.everySite = Object.keys(D.PROJECTS).every(id => { const ms = DQ.signMotifsFor(id); return ms.length >= 3 && ms.includes('star') && new Set(ms).size === ms.length; });
      out.unrestored = DQ.signWhy('inn', 'tankard'); S.projects.inn = true; S.projects.forge = true;
      out.noPlanks = DQ.signWhy('inn', 'tankard'); DQ.give('plank_normal', 5);
      out.wrongMotif = DQ.signWhy('inn', 'anchor');
      const xp = JSON.stringify(S.xp), coins = S.coins, url0 = DQ.sceneUrl('willowbrook');
      DQ.forecasting = true; out.inForecast = DQ.carveSign('inn', 'tankard'); DQ.forecasting = false;
      out.carved = DQ.carveSign('inn', 'tankard'); out.planks = DQ.have('plank_normal'); out.saved = S.signs.inn;
      out.sceneChanged = DQ.sceneUrl('willowbrook') !== url0; out.same = DQ.signWhy('inn', 'tankard');
      out.recarved = DQ.carveSign('inn', 'loaf'); out.planks2 = DQ.have('plank_normal'); out.saved2 = S.signs.inn;
      out.noXp = JSON.stringify(S.xp) === xp && S.coins === coins;
      S.damaged = { inn: 1 }; out.hiddenWhenDamaged = !DQ.signsShown('willowbrook').inn; S.damaged = {};
      const st = JSON.parse(JSON.stringify(S)); st.signs = { inn: 'loaf', nowhere: 'star', forge: 'nonsense' }; for (const f of DQ.saveChecks) f(st); out.cleaned = JSON.stringify(st.signs);
      DQ.ui.tab['cross:carpentry'] = 'joinery'; /* the signs sit with the buildings' other work (24 Dec 2026) */ DQ.go('carpentry'); DQ.ui.render(true); out.button = !!document.querySelector('#view .sg-open'); document.querySelector('#view .sg-open').click();
      out.sheet = !!document.querySelector('.sg-sheet') && document.querySelectorAll('.sg-motif').length >= 3; return out; });
    for (const k of ['everyMotifDrawn', 'distinct', 'everySite', 'carved', 'sceneChanged', 'recarved', 'noXp', 'hiddenWhenDamaged', 'button', 'sheet']) assert.ok(r[k], k);
    assert.match(r.unrestored, /Restore the building/); assert.match(r.noPlanks, /2 planks/); assert.match(r.wrongMotif, /does not suit/); assert.equal(r.inForecast, false);
    assert.equal(r.planks, 3); assert.equal(r.saved, 'tankard'); assert.match(r.same, /already hangs/); assert.equal(r.planks2, 1); assert.equal(r.saved2, 'loaf');
    assert.equal(r.cleaned, '{"inn":"loaf"}'); assert.deepEqual(errors, []);
    console.log('PASS carved signs: motifs drawn and distinct, costs two planks, shows in town, replaces, changes nothing else');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
