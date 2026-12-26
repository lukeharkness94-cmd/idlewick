/* On show (js/on_show.js; owner, 26 Dec 2026: "Shelf and house walls"): four places on Home's shelf that the player
   chooses, and one place on the wall of each town house. One thing, one place; only looks; free to change.
   1 an older save keeps what its shelf showed, then the newest finds fill what's left
   2 a new find takes an empty place and never moves what is there
   3 put, swap, put away; trophies only on walls; a thing is never in two places, and nothing you don't have can go up
   4 a failed save changes nothing; a forecast changes nothing; no stat moves
   5 the save check drops junk and doubles
   6 in the browser: the Museum's card puts a thing up and away, Home's shelf shows it, a house's wall shows it, and the
     town names fit their cards at every size */
const assert = require('node:assert/strict'), { compilePage, loadPage } = require('./page-harness.cjs');
const page = compilePage(), fresh = () => loadPage(page).ctx.DQ, copy = x => JSON.parse(JSON.stringify(x));
const Q = fresh(), D = Q.data; Q.save = () => true;
const found = (key, at) => { const M = Q.S.museum = Q.S.museum || { got: {}, wings: {}, curios: {}, gifts: {} }; M.got[key] = at; };
Q.museumScan({ quiet: true });
/* 1 */
delete Q.S.show; found('d:rare_fish_shrimp', 2e12); found('d:rare_wood_oak', 3e12); found('r:star_shard', 1e12); found('x:star', 1.5e12);
assert.deepEqual(copy(Q.showShelf()), ['relic:star_shard', 'curio:star', 'find:rare_wood_oak', 'find:rare_fish_shrimp'], 'relics and curiosities as before, then the newest finds');
const shelf = () => Q.hearthKeep().filter(e => e.row === 'shelf');
assert.equal(shelf().length, 4); assert.ok(!shelf().some(e => e.more), 'no "+N" on the shelf any more'); assert.equal(new Set(shelf().map(e => e.x)).size, 4);
/* 2 */
found('d:rare_mine_copper', 4e12); assert.equal(Q.showAt('find:rare_mine_copper'), null, 'a full shelf is left alone');
assert.ok(Q.showPut('find:rare_wood_oak', null)); assert.equal(Q.showShelf()[2], null, 'put away, its place is empty'); assert.equal(Q.showShelf()[2], null, 'and stays empty until something new turns up');
{ Q.give('rare_mine_gold', 1); assert.ok(Q.depthDonate('rare_mine_gold')); assert.equal(Q.showAt('find:rare_mine_gold'), 'shelf:2', 'a new find takes the empty place'); }
/* 3 */
for (const t of D.TOWNS) { Q.S.towns[t.id] = Object.assign(Q.S.towns[t.id] || {}, { unlocked: true, visited: true }); } Q.S.towns.willowbrook.boss = true; Q.S.houses = { saltmere: { at: 0, last: 0 }, ironpeak: { at: 0, last: 0 } };
assert.ok(Q.showPut('find:rare_mine_copper', 'house:saltmere')); assert.equal(Q.houseTrophy('saltmere').name, D.ITEMS.rare_mine_copper.name);
assert.ok(Q.showPut('curio:star', 'house:saltmere'), 'swapping'); assert.equal(Q.showAt('curio:star'), 'house:saltmere'); assert.equal(Q.showAt('find:rare_mine_copper'), 'shelf:1', 'what hung there takes the place it left');
assert.equal(Q.showPut('trophy:grubnash', 'shelf:0'), false, 'a trophy hangs on a wall, never on the shelf'); assert.ok(Q.showPut('trophy:grubnash', 'house:ironpeak'));
assert.ok(!Q.hearthKeep().some(e => e.key === 'trophy:grubnash'), 'and then it is not over the fire'); assert.ok(Q.houseHang('ironpeak', null)); assert.ok(Q.hearthKeep().some(e => e.key === 'trophy:grubnash'), 'taken down, it is');
assert.ok(Q.showPut('trophy:grubnash', 'house:ironpeak')); assert.ok(Q.showPut('find:rare_mine_copper', 'house:ironpeak')); assert.equal(Q.showAt('trophy:grubnash'), null, 'a trophy has no place on the shelf, so it goes back over the fire');
assert.equal(Q.showPut('find:rare_mine_copper', 'house:gloomfen'), false, 'only in a house you own'); assert.equal(Q.showPut('find:legend_cooking', 'shelf:0'), false, 'only what you have found'); assert.equal(Q.showPut('trophy:hollowking', 'house:saltmere'), false); assert.equal(Q.showPut('curio:star', 'shelf:7'), false);
const everywhere = () => Q.showShelf().concat(Object.values(Q.S.houses).map(h => h.trophy)).filter(Boolean); assert.equal(new Set(everywhere()).size, everywhere().length, 'one thing, one place');
/* 4 */
{ const before = JSON.stringify(Q.S); Q.save = () => false; assert.equal(Q.showPut('curio:star', 'shelf:0'), false); assert.equal(JSON.stringify(Q.S), before, 'a failed save moves nothing'); Q.save = () => true;
  Q.forecasting = true; assert.equal(Q.showPut('curio:star', 'shelf:0'), false); Q.showShelf(); Q.museumScan(); Q.forecasting = false; assert.equal(JSON.stringify(Q.S), before, 'nor does a forecast'); }
{ Q.fxDirty(); const a = JSON.stringify(Q.fx()); assert.ok(Q.showPut('curio:star', 'shelf:0')); Q.fxDirty(); assert.equal(JSON.stringify(Q.fx()), a, 'no bonus either way'); }
/* 5 */
{ const st = copy(Q.S); st.houses.saltmere.trophy = 'find:rare_fish_shrimp'; st.show = { shelf: ['find:rare_fish_shrimp', 'curio:star', 'curio:star', 'trophy:grubnash', 'x', 'y'], had: ['wing:curios', 7, 'wing:curios'] }; for (const c of Q.saveChecks) c(st);
  assert.deepEqual(copy(st.show), { shelf: [null, 'curio:star', null, null], had: ['wing:curios'] }); const bad = copy(Q.S); bad.show = 'no'; for (const c of Q.saveChecks) c(bad); assert.equal(bad.show, undefined); }
/* the Museum's key and the shelf's name the same thing, both ways */
for (const k of ['d:rare_fish_shrimp', 'x:star', 'r:star_shard', 'bell:whistle', 't:grubnash']) assert.equal(Q.showMuseumKey(Q.showKeyOf(k)), k); assert.equal(Q.showKeyOf('c:rat'), null); assert.equal(Q.showKeyOf('t:mb_none'), null);

/* 6 */
const url = process.env.IDLEWICK_URL; if (!url) { console.log('PASS on show (rules); the browser part needs IDLEWICK_URL'); process.exit(0); }
(async () => { const { chromium } = require('playwright'), b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), errs = [];
  for (const [w, h] of [[1920, 1080], [1440, 900], [1216, 740]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; S.settings.notify = false; S.settings.tips = false; S.houses = {}; for (const t of D.TOWNS) { S.towns[t.id] = Object.assign(S.towns[t.id] || {}, { unlocked: true, visited: true, boss: true }); S.houses[t.id] = { at: 0, last: 0 }; }
      Q.museumScan({ quiet: true }); for (const id of ['rare_fish_shrimp', 'rare_wood_oak']) { Q.give(id, 1); Q.depthDonate(id); } Q.museumCurio('star'); Q.ui.museumSel = 'd:rare_fish_shrimp'; if (Q.closeModal) Q.closeModal(); Q.go('museum'); });
    await p.waitForSelector('.show-spot'); const read = () => p.evaluate(() => ({ at: DQ.showAt('find:rare_fish_shrimp'), on: [...document.querySelectorAll('.show-spot.on')].map(e => e.dataset.b), focus: document.activeElement.dataset ? document.activeElement.dataset.b : null }));
    assert.equal(await p.locator('.show-spot').count(), 12, 'four places on the shelf and eight walls');
    const tight = await p.evaluate(() => [...document.querySelectorAll('.show-spot')].filter(e => e.scrollWidth > e.clientWidth + 1 || [...e.querySelectorAll('small')].some(s => s.scrollWidth > s.clientWidth + 1)).map(e => e.innerText)); assert.deepEqual(tight, [], `${w}: every town's name fits its card`);
    await p.locator('.show-spot[data-b="house:saltmere"]').click(); let r = await read(); assert.deepEqual([r.at, r.on, r.focus], ['house:saltmere', ['house:saltmere'], 'house:saltmere'], 'up on the wall, and the keyboard stays on it');
    await p.locator('.show-spot[data-b="house:saltmere"]').click(); r = await read(); assert.deepEqual([r.at, r.on], [null, []], 'a second click puts it away');
    await p.locator('.show-spot[data-b="shelf:3"]').click(); assert.equal((await read()).at, 'shelf:3');
    if (w === 1920) { await p.evaluate(() => { DQ.showPut('curio:star', 'house:saltmere'); DQ.ui.tab.houseTab = 'decor'; DQ.ui.tab.houseSpot = 2; DQ.ui.DO.housepick('saltmere'); }); await p.waitForSelector('.decor-card.here');
      assert.equal(await p.locator('.decor-card[data-trophy="curio:star"].here').count(), 1, 'the house lists what hangs there'); assert.ok(await p.locator('.decor-card[data-trophy="curio:star"] img').evaluate(i => i.naturalWidth > 0), 'with its picture');
      await p.evaluate(() => DQ.go('overview')); await p.waitForSelector('.hearth-spot[data-spot="find:rare_fish_shrimp"]'); await p.locator('.hearth-spot[data-spot="find:rare_fish_shrimp"]').click(); await p.waitForSelector('.mu-card .show-pick'); assert.equal(await p.evaluate(() => DQ.ui.museumSel), 'd:rare_fish_shrimp', 'a click on the shelf opens it in the Museum'); }
    await p.close(); }
  await b.close(); assert.deepEqual(errs, []); console.log('PASS on show: four places on the shelf, one wall a house, one thing in one place, nothing lost from an older shelf'); })().catch(e => { console.error(e); process.exit(1); });
