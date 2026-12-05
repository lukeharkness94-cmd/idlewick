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

    /* (2b) the creature painter batch: every hand-drawn creature, boss, tower boss, mini-boss and tower floor at the
       scales it is shown at (the fight stage 2x to 6x, the field guide's 192 px plate at 3x of the 64 x 64 drawings),
       with the fine finish (pixel_bosses.js A.fineSmooth) rounding what set, dot and fix paint in old-size blocks */
    const all = await p.evaluate(() => { const A = DQ.pixelArt, D = DQ.data, out = { low: [], n: {}, ms: 0, slowest: 0, stage: [], same: null, stair: null };
      const HAND = 'rat goblin wolf scarecrow troll drake golem wyvern horror brambleback lanternmoth rilljaw tattercap rootbound goblin_slinger thicket_spider goblin_hexer goblin_brute poacher mossback_spider barrow_ghoul grave_robber bramble_witch dire_wolf yeti magma_golem storm_elemental cloud_giant elephant_seal polar_bear mudling goblin_raider kraken_calf eclipse_roc'.split(' ');
      const isFloor = id => /^tw_[a-z]+_\d$/.test(id), rows = [];
      for (const id of HAND) { rows.push(['hand', id + ':side', A.VIEWS.side[id], [3, 4], .4, 32], ['hand', id + ':front', A.VIEWS.front[id], [3, 4], .4, 32]);
        if (A.BIG_VIEWS.side[id]) rows.push(['big', id + ':bigside', A.BIG_VIEWS.side[id], [2, 3], .3, 64]); if (A.BIG_VIEWS.front[id]) rows.push(['big', id + ':bigfront', A.BIG_VIEWS.front[id], [3], .3, 64]); }
      for (const id of Object.keys(A.BIG)) { rows.push(['boss', id, () => A.bigSprite(id), [2, 4], .3, 64]); if (A.BIG_VIEWS.side[id]) out.stage.push(id); }
      for (const m of D.MONLIST) if (isFloor(m.id)) rows.push(['floor', m.id, A.BIG_VIEWS.side[m.id], [3], .28, 64]); /* the floors are builder drawings (pixel_creatures.js) at twice the detail */
      for (const [cat, id, f, ks, min, size] of rows) { out.n[cat] = (out.n[cat] || 0) + 1; if (!f) { out.low.push(id + ' missing'); continue; }
        const one = A.toCanvas(f()); if (one.width !== size) out.low.push(id + ' 1x width ' + one.width);
        for (const k of ks) { const t0 = performance.now(), c = A.toCanvas(A.atScale(k, f)), ms = performance.now() - t0; out.ms += ms; out.slowest = Math.max(out.slowest, ms);
          if (c.width !== size * k) out.low.push(id + ' at ' + k + 'x is ' + c.width + ' wide'); const fn = A.fineness(c, k); if (!(fn > min)) out.low.push(id + ' at ' + k + 'x: ' + fn.toFixed(3)); } }
      /* the finish leaves K = 1 alone and turns a stair of blocks into a fine diagonal */
      const src = ['a', null, null, 'a']; out.same = A.fineSmooth(src, 2, 2, 1) === src;
      const K = 4, W = 8, H = 8, g = []; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) g.push((X < K && Y < K) || (X >= K && Y >= K) ? 'a' : 'b'); /* two blocks touching at a corner */
      const fu = A.creatureFineUrl('rat', 'front', 3), gu = A.creatureFineUrl('grubnash', 'front', 3); out.helper = [A.logicalOf(fu), A.logicalOf(gu)];
      const sm = A.fineSmooth(g, W, H, K); out.stair = [g[(K - 1) * W + K], sm[(K - 1) * W + K], sm[(K - 1) * W + K + 3]]; return out; });
    assert.deepEqual(all.low, [], 'every creature drawing is fine at its scales');
    assert.deepEqual(all.n, { hand: 68, big: 26, boss: 28, floor: 32 }, 'counts ' + JSON.stringify(all.n));
    assert.equal(all.stage.length, 28, 'bosses, tower bosses and mini-bosses have a side view, so the fight stage draws them at its detail');
    assert.deepEqual(all.helper, [[32, 32], [64, 64]], 'A.creatureFineUrl paints a creature at a picture\'s scale and keeps its logical size');
    assert.ok(all.same, 'the fine finish leaves 1x drawings untouched');
    assert.deepEqual(all.stair, ['b', 'a', 'b'], 'two blocks meeting at a corner are joined by a fine diagonal, the rest of the block kept');
    assert.ok(all.slowest < 400, 'no creature drawing takes 400 ms to draw ' + all.slowest.toFixed(0));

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
    assert.deepEqual(errors, []);
    console.log('PASS fine scale: on by default, logical sizes and boxes, painter, cache, work hero, Village at a whole scale with pan');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
