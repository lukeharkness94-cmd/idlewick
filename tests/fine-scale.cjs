/* One pixel size, the fine look of the 64 x 64 items (owner, 5 Dec 2026: "Everything, scenes too"; js/pixelart.js
   atScale / fineUrl). Fine drawing is on by default; a picture drawn at k times the detail keeps its logical size
   (A.natOf / A.logicalOf, never naturalWidth) and its box (A.boxOf in logical pixels); the BossPainter and the hand
   creatures' kit honour atScale; drawn caches are held to a byte budget (A.lru); the Village's town scene is shown at a
   whole-number scale and pans so every building stays reachable. The batches that redraw each picture kind add their
   own rows here. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true; });
    await p.waitForTimeout(300); const bgAtLoad = await p.evaluate(() => DQ.pixelArt.fineLog.filter(o => o.what === 'fight-bg').length); /* (6) reads it */

    /* (1) the engine: on by default, logical sizes and boxes, the painter, the cache */
    const eng = await p.evaluate(async () => { const A = DQ.pixelArt, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const out = { fine: A.FINE, k3: A.fineK(3) };
      const rat = A.VIEWS.side.rat, u = A.fineUrl('test:rat', 3, rat), i = await load(u);
      out.rat = { nat: [i.naturalWidth, i.naturalHeight], logical: A.logicalOf(u), natOf: A.natOf(i), box: A.boxOf(u) };
      const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); out.rat.fineness = A.fineness(c, 3);
      const P = A.BossPainter; let q = null; const s = A.atScale(3, () => { q = new P(8, 8); const m = q.mat('#8a6a52'); q.ell(4, 4, 3, 3, m); q.outline(); return q; }); /* atScale hands back the fine drawing */
      out.painter = { w: q.w, K: q.K, big: [s.w, s.h], canvas: A.toCanvas(s).width, plain: A.toCanvas((() => { const q = new P(8, 8); q.dot(1, 1, q.mat('#fff')); return q; })()).width };
      const L = A.lru(1000); const cv = () => { const x = document.createElement('canvas'); x.width = 10; x.height = 10; return x; };
      L.set('a', cv()); L.set('b', cv()); L.get('a'); L.set('c', cv()); out.lru = { a: L.has('a'), b: L.has('b'), c: L.has('c'), bytes: L.bytes };
      return out; });
    assert.equal(eng.fine, true, 'fine drawing is the default');
    assert.equal(eng.k3, 3);
    assert.deepEqual(eng.rat.nat, [96, 96], 'a 32 x 32 creature drawn at 3x the detail');
    assert.deepEqual(eng.rat.logical, [32, 32], 'keeps its logical size');
    assert.deepEqual(eng.rat.natOf, [32, 32], 'and A.natOf reads it from the element');
    assert.ok(eng.rat.box && eng.rat.box.cw === 32 && eng.rat.box.h > 8 && eng.rat.box.h <= 32, 'its box is in logical pixels ' + JSON.stringify(eng.rat.box));
    assert.ok(eng.rat.fineness > .2, 'and it really is finer than its blocks: ' + eng.rat.fineness);
    assert.deepEqual(eng.painter, { w: 8, K: 3, big: [24, 24], canvas: 24, plain: 8 }, 'the BossPainter honours atScale and is unchanged outside it');
    assert.deepEqual(eng.lru, { a: true, b: false, c: true, bytes: 800 }, 'the least recently used canvas goes first');

    /* (2) the hand-drawn creatures, the bosses and the tower floors come out fine */
    const hand = await p.evaluate(() => { const A = DQ.pixelArt, out = {};
      for (const id of ['rat', 'goblin', 'troll', 'tw_willowbrook_1']) { const f = A.BIG_VIEWS.side[id] || A.VIEWS.side[id], c = A.toCanvas(A.atScale(2, f)); out[id] = +A.fineness(c, 2).toFixed(2); }
      const g = A.toCanvas(A.atScale(2, () => A.bigSprite('grubnash'))); out.grubnash = [g.width, +A.fineness(g, 2).toFixed(2)]; return out; });
    for (const id of ['rat', 'goblin', 'troll', 'tw_willowbrook_1']) assert.ok(hand[id] > .2, id + ' is drawn at the finer detail ' + JSON.stringify(hand));
    assert.ok(hand.grubnash[0] === 128 && hand.grubnash[1] > .2, 'Grubnash at twice the detail ' + JSON.stringify(hand.grubnash));

    /* (3) a work scene: the hero and the district keep their logical sizes at 3x */
    await p.evaluate(() => { DQ.ui.taskChoice.woodcutting = 'normal'; DQ.go('woodcutting'); DQ.startAct('wood', 'normal', { quiet: true }); DQ.ui.render(true); });
    await p.waitForSelector('#view .scene-worker img');
    await p.waitForTimeout(400);
    const work = await p.evaluate(() => { const A = DQ.pixelArt, h = document.querySelector('#view .scene-worker img');
      return { nat: [h.naturalWidth, h.naturalHeight], logical: A.natOf(h), shown: [h.offsetWidth, h.offsetHeight] }; });
    assert.deepEqual(work.logical, [24, 32], 'the work hero keeps its 24 x 32 logical size');
    assert.deepEqual(work.nat, [72, 96], 'drawn at the 3x it is shown at');
    assert.deepEqual(work.shown, [72, 96], 'one art pixel per design pixel');

    /* (4) the Village: a whole-number scale, cropped and panned */
    await p.evaluate(() => { DQ.stopAct(true); DQ.go('projects'); DQ.ui.render(true); });
    await p.waitForFunction(() => { const s = document.querySelector('.village-scene'); return s && s.dataset.scale; });
    const vil = await p.evaluate(() => { const A = DQ.pixelArt, sc = document.querySelector('.village-scene'), pan = sc.parentElement, img = sc.querySelector(':scope > img.scene'), [W, H] = A.natOf(img);
      const spots = [...sc.querySelectorAll('.site-spot')].map(b => ({ l: b.offsetLeft, t: b.offsetTop, r: b.offsetLeft + b.offsetWidth, b: b.offsetTop + b.offsetHeight }));
      const before = pan.scrollLeft; pan.scrollLeft = 9999; const maxL = pan.scrollLeft; pan.scrollLeft = before;
      return { k: +sc.dataset.scale, W, H, w: img.offsetWidth, h: img.offsetHeight, pw: pan.clientWidth, ph: pan.clientHeight, sw: pan.scrollWidth, sh: pan.scrollHeight, maxL, spots, nat: img.naturalWidth }; });
    assert.ok(Number.isInteger(vil.k) && vil.k >= 1, 'a whole-number scale ' + vil.k);
    assert.deepEqual([vil.W, vil.H], [640, 360], 'the town keeps its 640 x 360 logical size');
    assert.deepEqual([vil.w, vil.h], [vil.W * vil.k, vil.H * vil.k], 'shown at exactly k times');
    assert.ok(vil.w >= vil.pw, 'the scene fills the pan\'s width (cropped, never shrunk)');
    assert.ok(vil.sw >= vil.w && vil.sh >= vil.h, 'the whole scene can be scrolled to');
    assert.ok(vil.spots.length > 0 && vil.spots.every(s => s.l >= 0 && s.t >= -48 && s.r <= vil.sw && s.b <= vil.sh), 'every building is inside the panned area');
    /* dragging pans the town */
    const box = await p.locator('.village-pan').boundingBox();
    const s0 = await p.evaluate(() => document.querySelector('.village-pan').scrollLeft);
    const free = await p.evaluate(() => { const pan = document.querySelector('.village-pan'), r = pan.getBoundingClientRect(); for (let y = r.top + 20; y < r.bottom - 20; y += 17) for (let x = r.left + r.width / 2 - 200; x < r.left + r.width / 2 + 200; x += 13) { const el = document.elementFromPoint(x, y); if (el && !el.closest('button,a,[data-do]')) return [x, y]; } return null; });
    if (vil.maxL > 0 && free) { await p.mouse.move(free[0], free[1]); await p.mouse.down(); await p.mouse.move(free[0] - 60, free[1], { steps: 6 }); await p.mouse.up();
      const s1 = await p.evaluate(() => document.querySelector('.village-pan').scrollLeft); assert.ok(s1 !== s0, 'a drag pans the town ' + s0 + ' -> ' + s1); }
    assert.ok(box && box.width > 0);
    /* (5) the towns (batch: town scenes): every town, ruined and restored, at the 2x it is shown at with real fine
       detail; a site at each stage and the landmarks keep their logical sizes; the layers over the town (life, walkers,
       pokes) are drawn at the same detail, the walkers' feet still on rows 162 and 244 */
    const towns = await p.evaluate(() => { const A = DQ.pixelArt, D = DQ.data, out = { towns: {}, sites: {} };
      for (const t of ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak', 'gloomfen', 'emberfall', 'skyreach', 'hollow']) { const done = {}; for (const k of Object.keys(D.PROJECTS)) if (D.PROJECTS[k].town === t) done[k] = 4;
        const a = A.sceneFor(t, {}), b = A.sceneFor(t, done), lm = a.meta.landmark;
        out.towns[t] = { size: [a.width, a.height, a.lw, a.lh], ruined: +A.fineness(a, 2).toFixed(3), restored: +A.fineness(b, 2).toFixed(3), landmark: lm ? [lm.w, lm.h, lm.x + lm.w <= 640] : null }; }
      for (const kind of ['inn', 'well', 'windmill', 'forge', 'bell']) out.sites[kind] = [0, 1, 2, 3, 4].map(st => { const c = A.stageCanvas(kind, st, 2); return [c.width, +A.fineness(c, 2).toFixed(2)]; });
      return out; });
    for (const [t, r] of Object.entries(towns.towns)) {
      assert.deepEqual(r.size, [1280, 720, 640, 360], t + ': a 640 x 360 town drawn at 2x the detail');
      assert.ok(r.ruined > .2 && r.restored > .2, t + ': finer than its blocks, ruined and restored ' + JSON.stringify(r));
      if (r.landmark) assert.ok(r.landmark[0] <= 130 && r.landmark[1] <= 110 && r.landmark[2], t + ': its landmark in scene pixels, inside the picture ' + JSON.stringify(r.landmark)); }
    for (const [kind, rows] of Object.entries(towns.sites)) rows.forEach(([w, f], st) => assert.ok(w === 64 && f > .2, `${kind} at stage ${st}: 32 x 32 drawn at 2x, finer than its blocks ${JSON.stringify(rows)}`));
    await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); });
    await p.waitForFunction(() => document.querySelector('.home-scene canvas.town-walkers') && document.querySelector('.home-scene canvas.town-life-under') && document.querySelector('.home-scene canvas.lw-poke-layer'), null, { timeout: 8000 });
    const lay = await p.evaluate(() => { const img = document.querySelector('.home-scene img.scene'), k = Math.round(img.naturalWidth / DQ.pixelArt.natOf(img)[0]);
      const cvs = ['town-walkers', 'town-life-under', 'town-life-over', 'lw-poke-layer'].map(c => { const cv = document.querySelector('.home-scene canvas.' + c); return [c, cv.width, cv.height, cv.getContext('2d').getTransform().a]; });
      return { k, cvs, scale: +img.dataset.scale, feet: DQ.townWalkersLive()[0].walkers.map(w => w.y) }; });
    assert.equal(lay.k, 2, 'Home shows the town drawn at 2x');
    for (const [c, w, h, a] of lay.cvs) assert.deepEqual([w, h, a], [1280, 720, 2], c + ' is drawn at the town\'s own detail');
    assert.ok(lay.feet.every(y => [162, 163, 244, 245].includes(y)), 'the walkers keep to the streets ' + lay.feet);
    const site = await p.evaluate(() => { const A = DQ.pixelArt, out = []; /* a restoration site at every stage, at the town's detail */
      const keep = A.sceneMeta.willowbrook; for (let st = 0; st <= 4; st++) { const c = A.sceneFor('willowbrook', { well: st }); out.push(c.width); } A.sceneMeta.willowbrook = keep; return out; });
    assert.deepEqual(site, [1280, 1280, 1280, 1280, 1280], 'the well draws at each stage');
    /* (6) the fight and skill page backgrounds (batch: backgrounds): none painted at load; every recipe painted at the 4x
       it is shown at (1920 x 1080 for its 480 x 270) with real fine detail; the page shows it at a whole number of
       its size, anchored at the bottom (never cover), and the fight stage at exactly 4x */
    const bg = await p.evaluate(async () => { const A = DQ.pixelArt, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }), out = { keys: {} };
      for (const k of DQ.backdropKeys()) { if (k === 'hills') continue; const i = await load(DQ.backdropUrl(k)), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); out.keys[k] = [c.width, c.height, +A.fineness(c, 4).toFixed(3)]; }
      return out; });
    assert.equal(bgAtLoad, 0, 'no background is painted at load');
    assert.equal(Object.keys(bg.keys).filter(k => /^[a-z]+:[01]$/.test(k)).length, 16, 'sixteen fight backgrounds');
    assert.ok(Object.keys(bg.keys).filter(k => k.startsWith('skill:')).length >= 17, 'and the skill pages\' ' + Object.keys(bg.keys).length);
    for (const [k, [w, h, f]] of Object.entries(bg.keys)) assert.ok(w === 1920 && h === 1080 && f > .2, k + ': 480 x 270 painted at 4x, finer than its blocks ' + JSON.stringify([w, h, f]));
    await p.evaluate(() => { DQ.go('fishing'); DQ.ui.render(true); });
    await p.waitForFunction(() => document.documentElement.dataset.backdropK, null, { timeout: 8000 });
    const shown = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { k: +document.documentElement.dataset.backdropK, size: cs.backgroundSize, pos: cs.backgroundPosition }; });
    assert.equal(shown.k, 4, 'the page backdrop at 4x on a 1920 x 1080 window');
    assert.ok(shown.size.includes('1920px 1080px') && !shown.size.includes('cover') && shown.pos.includes('50% 100%'), 'a whole number of its size, anchored at the bottom: ' + JSON.stringify(shown));
    assert.deepEqual(errors, []);
    console.log('PASS fine scale: on by default, logical sizes and boxes, painter, cache, work hero, Village at a whole scale with pan');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
