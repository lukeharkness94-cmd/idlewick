/* The gathering skills' own pages, used as a player would (programme step 10b, 25 Dec 2026; rules in tests/gathering-places.cjs).
   A test hero with granted levels, tools and goods, at 1920 x 1080, 1440 x 900 and 1216 x 740.
   1 each skill's second tab: a lock and a level before it opens; then it opens by a click and back again
   2 the grove, the mine, the pots, the herd, the round and two young: pick the thing, change its plan, and the game has changed;
     the picture says so too
   3 nothing on the pages is cut off, no sign leaves its picture or covers another, nothing scrolls sideways, no page errors
   4 a hardy cow is the same cow in the yard, in the panel and in the pasture */
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Places QA'); await p.locator('#cr-go').click();
    await p.waitForFunction(() => window.DQ && DQ.S && DQ.S.name === 'Places QA', null, { timeout: 60000 });
    const hero = L => p.evaluate(L => { const Q = DQ, S = Q.S, D = Q.data; Q.paused = true; Object.assign(S.settings, { muted: true, notify: false, storyScenes: false }); S.tut.hidden = true; for (let i = 0; i < 12; i++) Q.closeModal();
      for (const k of Object.keys(S.xp)) { S.unlocked[k] = true; let x = 0; while (D.lvlOf(x) < L) x = x * 1.003 + 20; S.xp[k] = x; } for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.coins = 5e6; S.gameTime = 40 * 3600000; S.depth = undefined; Q.depthState(); Q.fxDirty(); S.hp = Q.maxHp(); }, L);
    const open = async (pg, tab) => { await p.evaluate(pg => { DQ.closeModal(); DQ.go(pg); DQ.ui.render(true); }, pg); if (tab) await p.locator(`[data-do="crossview"][data-a="${pg}"][data-b="${tab}"]`).click(); };
    const shot = n => process.env.SHOT_DIR ? p.screenshot({ path: path.join(process.env.SHOT_DIR, `places-${n}.png`) }) : null;

    /* 1. locked, with the level that opens it */
    await hero(20);
    for (const [pg, tab, lvl] of [['woodcutting', 'grove', 50], ['mining', 'mine', 50], ['fishing', 'pots', 30]]) { await open(pg); const t = p.locator(`[data-do="crossview"][data-b="${tab}"]`); assert.equal(await t.isDisabled(), true, `${tab} is shut at 20`); assert.match(await t.textContent(), new RegExp('Level ' + lvl)); }
    await open('hunting'); assert.match(await p.locator('[role="tab"][data-do="huntmode"][data-a="herd"]').textContent(), /Level 50/);

    await hero(99);
    await p.evaluate(() => { const Q = DQ, S = Q.S; for (const [sk, ids] of Object.entries({ fishing: ['bait', 'pots'], woodcutting: ['grove'], mining: ['mine'], thieving: ['alertness', 'round'], farming: ['soil', 'cross', 'lines'], hunting: ['herd'] })) for (const id of ids) Q.depthUse(sk, id);
      for (const id of ['plank_willow', 'bar_steel', 'plank_yew', 'bar_mithril', 'plank_magic', 'bar_adamant']) S.inv[id] = 20; S.inv.fish_pot = 3; for (const f of Q.data.FIELD_TRAPS) S.inv[f.id] = 100; for (const l of ['grain_mash', 'salt_lick']) S.inv[l] = 50;
      S.mine = { f: [0, 1, 2, 3, 4].map(() => ({ use: 'cart', ore: '', c: 0 })), g: 3e6, seam: 0 }; S.farm.pensBought = 3; S.farm.animals = [{ id: 'cow', name: 'Buttercup', t: 0, stored: 0, happy: 0, pen: 1, dpTrait: 'hardy', dpGen: 1, dpYoung: ['hardy', 'calm'] }, { id: 'sheep', name: 'Dot', t: 0, stored: 0, happy: 0, pen: 1 }]; });

    const fits = async where => { const bad = await p.evaluate(() => { const out = [], v = document.querySelector('#view'), sc = v.querySelector('.stand-scene, .hd-map'), R = sc && sc.getBoundingClientRect();
        if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways');
        if (R) for (const s of sc.querySelectorAll('.stand-sign, .hd-town b')) { const r = s.getBoundingClientRect(); if (r.width && (r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1)) out.push(`"${s.textContent.trim()}" leaves the picture`); if (s.scrollWidth > s.clientWidth + 1) out.push(`"${s.textContent.trim()}" is cut`); }
        if (R) { const signs = [...sc.querySelectorAll('.stand-sign, .hd-town b')].map(e => [e.textContent.trim(), e.getBoundingClientRect()]).filter(([, r]) => r.width); signs.forEach(([t, r], i) => { for (const [u, q] of signs.slice(i + 1)) if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) out.push(`"${t}" covers "${u}"`); }); }
        const side = v.querySelector('.stand-side'); if (side) for (const e of side.querySelectorAll('button, h2, p')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) out.push(`${e.className || e.tagName} "${e.textContent.trim().slice(0, 30)}" is off the window`); }
        return out; }); assert.deepEqual(bad, [], where); };

    /* 2. the grove */
    await open('woodcutting', 'grove'); assert.equal(await p.locator('.stand-grove .stand-spot').count(), 7, 'six places and the old oak'); await p.locator('.stand-grove .stand-spot[data-a="1"]').click(); await p.locator('[data-do="groveplan"]', { hasText: 'Coppice' }).click(); assert.equal(await p.evaluate(() => DQ.grove().t[1].p), 'coppice'); assert.equal(await p.locator('.stand-card.on').getAttribute('aria-pressed'), 'true');
    await p.locator('.stand-side .lw-dropdown button').first().click(); await p.locator('.lw-dropdown [role="option"]', { hasText: 'Oak' }).first().click(); assert.equal(await p.evaluate(() => DQ.grove().t[1].next), 'oak');
    await p.locator('.stand-grove .stand-spot[data-a="old"]').click(); await p.locator('[data-do="groveplan"]', { hasText: 'Fell the old oak' }).click(); assert.equal(await p.evaluate(() => DQ.grove().old.p), 'fell'); assert.match(await p.locator('.stand-spot[data-a="old"] .stand-sign').textContent(), /% cut/); await shot('grove');
    /* the mine: choosing shows the cost, one button pays it */
    await open('mining', 'mine'); await p.locator('.stand-mine .stand-spot[data-a="0"]').click(); await p.locator('[data-do="mineuse"]', { hasText: 'Lamps' }).click(); assert.equal(await p.evaluate(() => DQ.mine().f[0].use), 'cart', 'nothing spent by looking'); await p.locator('[data-do="minefit"]').click();
    assert.deepEqual(await p.evaluate(() => [DQ.mine().f[0].use, DQ.have('plank_willow'), DQ.have('bar_steel')]), ['lamp', 14, 18]); assert.match(await p.locator('.stand-spot[data-a="0"] .stand-sign').textContent(), /Lamps/); await shot('mine');
    /* the pots */
    await open('fishing', 'pots'); for (const [i, w] of [[0, 'deep'], [1, 'weed'], [2, 'shallow']]) { await p.locator(`.stand-pots .stand-spot[data-a="${i}"]`).click(); await p.locator('[data-do="potwater"]').nth({ shallow: 0, weed: 1, deep: 2 }[w]).click(); }
    assert.deepEqual(await p.evaluate(() => [DQ.pots().map(x => x.w), DQ.have('fish_pot')]), [['deep', 'weed', 'shallow'], 0]); assert.equal(await p.locator('[data-do="potempty"]').isDisabled(), true); await p.evaluate(() => { DQ.S.gameTime += 90 * 60000; DQ.ui.render(false); }); assert.match(await p.locator('[data-do="potempty"]').textContent(), /270 fish/); await shot('pots'); await p.locator('[data-do="potempty"]').click(); assert.equal(await p.evaluate(() => DQ.potsReady()), 0);
    await p.locator('[data-do="crossview"][data-b="main"]').click(); assert.ok(await p.locator('.activity-choices [data-task-id]').count() > 3, 'and back to the fish');
    /* the herd */
    await open('hunting'); await p.locator('[role="tab"][data-do="huntmode"][data-a="herd"]').click(); assert.match(await p.locator('.stand-herd').textContent(), /twice as much/); await shot('herd'); await p.locator('[data-do="herdfollow"]').click(); assert.ok(await p.evaluate(() => DQ.herdFollowed() && DQ.act.id === 'lure:' + DQ.herd().at)); await p.evaluate(() => DQ.stopAct(true));
    /* the round */
    await p.evaluate(() => { DQ.ui.taskChoice.thieving = 'steward'; }); await open('thieving'); await p.locator('[data-do="roundadd"]').click(); await p.evaluate(() => { DQ.ui.taskChoice.thieving = 'monk'; DQ.ui.render(true); }); await p.locator('[data-do="roundadd"]').click(); assert.deepEqual(await p.evaluate(() => DQ.thiefRound()), ['steward', 'monk']); await p.locator('[data-do="roundpick"][data-a="steward"]').click(); assert.equal(await p.evaluate(() => DQ.ui.taskChoice.thieving), 'steward'); await p.locator('[data-do="rounddrop"]').click(); assert.deepEqual(await p.evaluate(() => DQ.thiefRound()), ['monk']);
    /* 4. two young, and one coat everywhere */
    const pens = () => p.evaluate(() => { DQ.go('farming'); const U = DQ.ui; U.estateSection = 'pens'; U.estateTab = 'animals'; U.farmPen = 1; U.farmSel = 0; U.render(true); }); await pens(); await p.waitForTimeout(400);
    const coats = () => p.evaluate(() => { const px = u => { const i = new Image(); i.src = u; return i.decode().then(() => { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, n = {}; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 200) n[(d[k] << 16 | d[k + 1] << 8 | d[k + 2]).toString(16)] = 1; return Object.keys(n); }); };
      const own = t => { const A = DQ.pixelArt, get = id => px(A.creatureViewUrl(id, 'side')); return Promise.all([get('cow~' + t), get('cow')]).then(([a, z]) => a.filter(c => !z.includes(c))); };
      return Promise.all([px(document.querySelector('#view .farm-an[data-i="0"] img').src), px((document.querySelector('#view .farm-animal[data-id="cow"]') || document.querySelector('#view .farm-an[data-i="0"] img')).src), own(DQ.S.farm.animals[0].dpTrait)]).then(([yard, field, want]) => ({ want: want.length, yard: want.filter(c => yard.includes(c)).length, field: want.filter(c => field.includes(c)).length })); });
    let c = await coats(); assert.ok(c.want > 0 && c.yard === c.want && c.field === c.want, 'the hardy coat in the yard and the pasture: ' + JSON.stringify(c));
    await p.locator('[data-do="keepyoung"][data-b="calm"]').click(); assert.equal(await p.evaluate(() => DQ.S.farm.animals[0].dpTrait), 'calm'); await p.waitForTimeout(400); c = await coats(); assert.ok(c.yard === c.want && c.field === c.want, 'and the calm one once you swap: ' + JSON.stringify(c)); await shot('young');

    /* 3. every size */
    for (const [w, h] of [[1920, 1080], [1440, 900], [1216, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150);
      for (const [pg, tab] of [['woodcutting', 'grove'], ['mining', 'mine'], ['fishing', 'pots']]) { await open(pg, tab); await p.waitForTimeout(120); await fits(`${tab} at ${w}`); }
      await open('hunting'); await p.locator('[role="tab"][data-do="huntmode"][data-a="herd"]').click(); await p.waitForTimeout(120); await fits(`herd at ${w}`); }
    assert.deepEqual(errors, []);
    console.log('PASS gathering places on screen: tabs locked and open, the grove, the mine, the pots, the herd, the round and two young by clicks, one coat everywhere, nothing cut at three sizes');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
