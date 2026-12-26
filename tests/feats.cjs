/* Achievements are feats (js/feats.js; owner, 26 Dec 2026: "Swap them for feats").
   1 39 of them: a tile for each of the 22 skills, seventeen feats, nothing with I, II or III left
   2 every one that needs a system is earned by that system's own save, not before, and pays once
   3 an older save keeps what it earned, is paid for what it had already done, and nothing is written in a forecast
   4 in the browser: the page at three sizes, every picture its own drawing at 64 px, silhouettes until done, words that fit */
const assert = require('node:assert/strict'), { compilePage, loadPage } = require('./page-harness.cjs');
const page = compilePage(), Q = loadPage(page).ctx.DQ, D = Q.data, copy = x => JSON.parse(JSON.stringify(x)); Q.save = () => true; if (Q.ui) Q.ui.render = () => {};
const A = id => D.ACH.find(a => a.id === id), S = Q.S;
/* 1 */
assert.equal(D.ACH.length, 39); assert.equal(D.FEATS.length, 17); assert.equal(D.SKILLS.length, 22); assert.ok(D.SKILLS.every(s => A(s.id + '_99')), 'every skill has a tile'); assert.equal(new Set(D.ACH.map(a => a.id)).size, 39); assert.equal(new Set(D.ACH.map(a => a.name)).size, 39);
for (const a of D.ACH) { assert.ok(!/ I{1,3}$/.test(a.name), a.name); assert.ok(a.goal >= 1 && a.coins >= 1 && Number.isFinite(a.val()), a.id); }
for (const id of D.FEATS) { const a = A(id); for (const t of [a.desc, a.did]) { assert.ok(t && /[.]$/.test(t) && t.length < 90 && !/[—–"']|undefined|NaN/.test(t), id + ': ' + t); } assert.notEqual(a.desc, a.did); }
assert.equal(new Set(D.FEATS.map(id => A(id).pic)).size, 17, 'seventeen different pictures');
/* 2 */
const earned = id => { Q.checkAch(); return !!Q.S.ach[id]; }, pays = (id, before, after) => { before && before(); assert.ok(!earned(id), id + ' not yet'); const c = S.coins; after(); assert.ok(earned(id), id + ' done'); assert.ok(S.coins >= c + A(id).coins, id + ' pays'); const c2 = S.coins; Q.checkAch(); assert.equal(S.coins, c2, id + ' pays once'); };
const champs = Object.values(D.MON).filter(m => m.champ); S.minis = S.minis || {};
pays('feat_champions', () => champs.slice(1).forEach(m => (S.minis[m.id] = 1)), () => (S.minis[champs[0].id] = 1));
pays('feat_wing', () => { S.museum = S.museum || { got: {}, wings: {}, curios: {}, gifts: {} }; }, () => (S.museum.wings.curios = Date.now()));
pays('feat_houses', () => { S.houses = {}; D.TOWNS.slice(1).forEach(t => (S.houses[t.id] = { at: 0, last: 0 })); }, () => (S.houses[D.TOWNS[0].id] = { at: 0, last: 0 }));
const sites = Object.entries(D.PROJECTS).filter(([, p]) => !p.relic).map(([id]) => id); assert.equal(sites.length, 48); pays('feat_towns', () => sites.slice(1).forEach(id => (S.projects[id] = 1)), () => (S.projects[sites[0]] = 1));
pays('feat_oak', () => { S.grove = { t: [], old: { g: 5, n: 0, p: 'fell' } }; }, () => (S.grove.old.n = 1));
pays('feat_mine', () => { S.mine = { f: [], g: 0, seam: 0 }; }, () => (S.mine.lamp = true));
pays('feat_wreck', () => { S.fleet = { w: { n: 5 } }; }, () => (S.fleet.w.up = 1));
pays('feat_goat', () => { S.ath.won = { lunge: 3 }; }, () => (S.ath.won.goat = 4));
pays('feat_map', () => { S.chart = { t: {}, w: {} }; for (const t of D.TOWNS) S.chart.t[t.id] = { way: 1e6, goods: 1e6, ruin: 1e6 }; D.CHART.long.slice(1).forEach(w => (S.chart.w[w.id] = 1e6)); }, () => (S.chart.w[D.CHART.long[0].id] = 1e6)); assert.equal(A('feat_map').goal, 27);
const folk = Object.keys(D.SUPPERS); pays('feat_stories', () => { Q.supperCount(); S.suppers = { told: Object.fromEntries(folk.map((f, i) => [f, i ? 3 : 2])) }; }, () => (S.suppers.told[folk[0]] = 3)); assert.equal(A('feat_stories').goal, 102);
pays('feat_bells', () => { S.raids = { bells: Object.fromEntries(D.RAIDS.mods.slice(1).map(m => [m.id, 1])) }; }, () => (S.raids.bells[D.RAIDS.mods[0].id] = 1));
assert.equal(A('feat_books').goal, D.TREATISES.length); { const w = Q.treatisesWritten; Q.treatisesWritten = () => D.TREATISES.slice(1); assert.ok(!earned('feat_books')); Q.treatisesWritten = () => D.TREATISES; assert.ok(earned('feat_books')); Q.treatisesWritten = w; }
S.stats.deaths = 1; assert.ok(earned('die_1'));
/* 3 */
{ const old = copy(Q.S); old.ach = { catch_1000: 123, first_buy: 5 }; Q.S = Q.validateSave(old); const c = Q.S.coins; Q.checkAch(); assert.equal(Q.S.ach.catch_1000, 123, 'a retired one is kept'); assert.ok(Q.S.ach.feat_oak && Q.S.coins > c, 'what an older save had already done is paid for');
  const before = JSON.stringify(Q.S); Q.forecasting = true; for (const a of D.ACH) a.val(); Q.forecasting = false; assert.equal(JSON.stringify(Q.S), before, 'looking changes nothing'); }

/* 4 */
const url = process.env.IDLEWICK_URL; if (!url) { console.log('PASS feats (rules); the browser part needs IDLEWICK_URL'); process.exit(0); }
(async () => { const { chromium } = require('playwright'), b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), errs = [];
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  for (const [w, h] of [[1920, 1080], [1440, 900], [1216, 740]]) { await p.setViewportSize({ width: w, height: h });
    await p.evaluate(() => { DQ.S.settings.notify = false; DQ.S.ach = { fishing_99: Date.now(), feat_oak: Date.now() }; if (DQ.closeModal) DQ.closeModal(); DQ.go('achievements'); DQ.ui.render(true); }); await p.waitForSelector('.feat img'); await p.waitForTimeout(150);
    const r = await p.evaluate(() => { const all = s => [...document.querySelectorAll(s)], img = all('.feat img'); return { tiles: all('.lv99').length, feats: all('.feat').length, done: all('.feat.got').map(e => e.querySelector('b').textContent), heads: all('.ach-page header').map(e => e.textContent), srcs: new Set(img.map(i => i.src)).size, sizes: [...new Set(img.map(i => i.width + 'x' + i.height))], loaded: img.every(i => i.naturalWidth > 0), dark: all('.feat:not(.got) img').every(i => /brightness\(0\)/.test(getComputedStyle(i).filter)), lit: getComputedStyle(all('.feat.got img')[0]).filter, icons: [...new Set(all('.lv99 .ic').map(i => Math.round(i.getBoundingClientRect().width / (i.getBoundingClientRect().height || 1) * 100) / 100))],
      cut: all('.lv99,.lv99 span,.feat,.feat b,.feat-say>span').filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent), page: document.querySelector('.ach-page').scrollHeight >= document.querySelector('.ach-page').clientHeight, sideways: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    assert.equal(r.tiles, 22); assert.equal(r.feats, 17); assert.deepEqual(r.done, ['The old oak']); assert.deepEqual(r.heads, ['Level 991 of 22', 'Feats1 of 17']); assert.equal(r.srcs, 17, `${w}: every feat has its own picture`); assert.deepEqual(r.sizes, ['64x64']); assert.ok(r.loaded && r.dark && !/bright|opacity/.test(r.lit), `${w}: silhouettes until done`); assert.deepEqual(r.cut, [], `${w}: nothing cut off`); assert.ok(r.sideways); }
  await b.close(); assert.deepEqual(errs, []); console.log('PASS feats: 22 tiles and seventeen feats, each earned by its own system once, older saves paid for what they had done'); })().catch(e => { console.error(e); process.exit(1); });
