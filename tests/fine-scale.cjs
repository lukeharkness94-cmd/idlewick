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
    /* by hand since 23 Dec 2026 (docs/hand-art.md): one 64 x 64 drawing each. A small creature's fills a 32 x 32 place, so at 2x it is
       shown pixel for pixel; a big one's fills 64 x 64 and is doubled there, as the hero is, with nothing smoothed or added */
    for (const id of ['rat', 'goblin']) assert.ok(hand[id] > .2, id + ' is shown pixel for pixel ' + JSON.stringify(hand));
    assert.ok(hand.troll === 0 && hand.tw_willowbrook_1 === 0 && hand.grubnash[0] === 128 && hand.grubnash[1] === 0, 'a big creature is its own drawing, doubled ' + JSON.stringify(hand));

    /* (2b) the creature painter batch: every hand-drawn creature, boss, tower boss, mini-boss and tower floor at the
       scales it is shown at (the fight stage 2x to 6x, the field guide's 192 px plate at 3x of the 64 x 64 drawings),
       by hand, so shown as drawn: a 64 x 64 drawing's pixel is never split at 2x, and only its stairs are cut at 3x and over */
    const all = await p.evaluate(() => { const A = DQ.pixelArt, D = DQ.data, out = { low: [], old: [], n: {}, ms: 0, slowest: 0, stage: [], same: null, stair: null };
      const HAND = 'rat goblin wolf scarecrow troll drake golem wyvern horror brambleback lanternmoth rilljaw tattercap rootbound goblin_slinger thicket_spider goblin_hexer goblin_brute poacher mossback_spider barrow_ghoul grave_robber bramble_witch dire_wolf yeti magma_golem storm_elemental cloud_giant elephant_seal polar_bear mudling goblin_raider kraken_calf eclipse_roc'.split(' ');
      const isFloor = id => /^tw_[a-z]+_\d$/.test(id), rows = [];
      for (const id of HAND) { rows.push(['hand', id + ':side', A.VIEWS.side[id], [3, 4], .4, 32], ['hand', id + ':front', A.VIEWS.front[id], [3, 4], .4, 32]);
        if (A.BIG_VIEWS.side[id]) rows.push(['big', id + ':bigside', A.BIG_VIEWS.side[id], [2, 3], .3, 64]); if (A.BIG_VIEWS.front[id]) rows.push(['big', id + ':bigfront', A.BIG_VIEWS.front[id], [3], .3, 64]); }
      for (const id of Object.keys(A.BIG)) { rows.push(['boss', id, () => A.bigSprite(id), [2, 4], .3, 64]); if (A.BIG_VIEWS.side[id]) out.stage.push(id); }
      /* every other creature drawn by hand (owner, 23 Dec 2026; this was the polished batches of js/pixel_polish_*.js, which the game no longer loads), at the stage's and the plate's scales */
      for (const id of A.HANDMADE.drawn.creature) if (!HAND.includes(id) && !isFloor(id) && !A.BIG[id]) for (const v of ['side', 'front']) if (A.VIEWS[v][id]) rows.push(['drawn', id + ':' + v, A.VIEWS[v][id], [3, 6], .4, 32]);
      for (const m of D.MONLIST) if (isFloor(m.id)) for (const v of ['side', 'front']) rows.push(['floor', m.id + ':' + v, A.BIG_VIEWS[v][m.id], [3], .5, 64]); /* the floors are builder drawings (pixel_creatures.js) at twice the detail, with a fine grain (pixel_views.js): .5, was .28 before the grain (5 Dec 2026) */
      for (const [cat, id, f, ks, min, size] of rows) { out.n[cat] = (out.n[cat] || 0) + 1; if (!f) { out.low.push(id + ' missing'); continue; }
        const one = A.toCanvas(f()); if (one.width !== size) out.low.push(id + ' 1x width ' + one.width);
        for (const k of ks) { const t0 = performance.now(), c = A.toCanvas(A.atScale(k, f)), ms = performance.now() - t0; out.ms += ms; out.slowest = Math.max(out.slowest, ms);
          if (c.width !== size * k) out.low.push(id + ' at ' + k + 'x is ' + c.width + ' wide'); const hand = !!f().hand; if (!hand) out.old.push(id); const fn = A.fineness(c, k); if (!(fn > (hand ? (size === 32 ? .1 : -1) : min))) out.low.push(id + ' at ' + k + 'x: ' + fn.toFixed(3)); } }
      /* the finish leaves K = 1 alone and turns a stair of blocks into a fine diagonal */
      const src = ['a', null, null, 'a']; out.same = A.fineSmooth(src, 2, 2, 1) === src;
      const K = 4, W = 8, H = 8, g = []; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) g.push((X < K && Y < K) || (X >= K && Y >= K) ? 'a' : 'b'); /* two blocks touching at a corner */
      const s1 = A.creatureFineUrl('elephant_seal', 'front', 1), s2 = A.creatureFineUrl('elephant_seal', 'front', 2, false); out.seal = [s1 !== s2, (A.logicalOf(s1) || [64, 64])[0], (A.logicalOf(s2) || [0])[0]];
      const fu = A.creatureFineUrl('rat', 'front', 3), gu = A.creatureFineUrl('grubnash', 'front', 3); out.helper = [A.logicalOf(fu), A.logicalOf(gu)];
      const sm = A.fineSmooth(g, W, H, K); out.stair = [g[(K - 1) * W + K], sm[(K - 1) * W + K], sm[(K - 1) * W + K + 3]]; return out; });
    assert.deepEqual(all.low, [], 'every creature drawing is fine at its scales');
    assert.deepEqual(all.old, [], 'every creature is drawn by hand');
    assert.ok(all.n.drawn >= 280, 'every other hand-drawn view is checked: ' + all.n.drawn); delete all.n.drawn;
    assert.deepEqual(all.n, { hand: 68, big: 26, boss: 28, floor: 64 }, 'counts ' + JSON.stringify(all.n));
    assert.equal(all.stage.length, 28, 'bosses, tower bosses and mini-bosses have a side view, so the fight stage draws them at its detail');
    /* the big seal at 1x and its small drawing at 2x are the same pixels: they must not share an address, or its hunting card shows a corner of it (25 Dec 2026) */
    assert.deepEqual(all.seal, [true, 64, 32], 'the same pixels at two details keep two sizes');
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

    /* (3b) the hero (batch HERO, 5 Dec 2026): one hand-drawn 72 x 96 figure (24 x 32 logical) for every view, at real
       detail, shown at 1x or 2x: the work scene, the paper doll and the fight stage at both of its scales */
    const hero = await p.evaluate(async () => { const A = DQ.pixelArt, look = DQ.S.look, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const out = {}; for (const [n, u] of [['front', DQ.heroFigureUrl(look)], ['side', DQ.heroWorkFigureUrl(look)], ['walk', DQ.heroWalkUrl(look, 1)], ['battle', DQ.heroBattleUrl(look, -1, false, 'crouch')], ['fineFront', DQ.heroFineUrl(look, 'front')]]) {
        const i = await load(u), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0);
        out[n] = { nat: [i.naturalWidth, i.naturalHeight], logical: A.logicalOf(u), fineness: +A.fineness(c, 3).toFixed(2) }; }
      return out; });
    for (const [n, h] of Object.entries(hero)) { assert.deepEqual(h.nat, [72, 96], n + ': the hero is the 72 x 96 drawing'); assert.deepEqual(h.logical, [24, 32], n + ': at 24 x 32 logical');
      assert.ok(h.fineness > .2, n + ': drawn at the detail, not in blocks ' + h.fineness); }
    await p.evaluate(() => { DQ.stopAct(true); DQ.go('character'); DQ.ui.render(true); });
    const doll = await p.evaluate(() => { const i = document.querySelector('#view .paper-doll .fig-img'), A = DQ.pixelArt, z = DQ.zoom || 1, r = i.getBoundingClientRect(); return { natOf: A.natOf(i), w: Math.round(r.width / z), h: Math.round(r.height / z) }; });
    assert.deepEqual(doll.natOf, [24, 32]); assert.ok([72, 144].includes(doll.w) && doll.h === doll.w * 4 / 3, 'the paper doll shows the hero at 1x or 2x ' + JSON.stringify(doll));
    const stage = await p.evaluate(async () => { const Q = DQ, CM = Q.COMBAT_MOTION, m = Q.data.MON.rat; Q.S.towns[m.town] = { visited: true, boss: false }; Q.S.town = m.town; Q.give('shrimp', 20);
      Q.openingCombatNeed = () => null; Q.fightSupplyNeed = () => null; Q.paused = false; Q.stopAct(true); Q.startAct('fight', 'rat', { quiet: true }); if (Q.fight) Q.fight.tracking = 0; Q.paused = true; Q.go('combat'); Q.ui.render(true);
      for (let i = 0; i < 80 && !(Q.combatMotion.foeShown && Q.combatMotion.foeShown()); i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 300));
      /* the fine drawing is swapped in when its picture has loaded: wait for it (up to 6 s) rather than a fixed time */
      const ratio = () => { const a = document.querySelector('#view .encounter-arena'), f = document.querySelector('#av-foe .cm-foe canvas.cm-px'); return a && f ? Math.abs(f.getBoundingClientRect().width / (Q.zoom || 1) / f.width - +getComputedStyle(a).getPropertyValue('--k') / 3) < .01 : false; };
      for (let i = 0; i < 60 && !ratio(); i++) await new Promise(r => setTimeout(r, 100));
      const a = document.querySelector('#view .encounter-arena'), c = document.querySelector('#av-you .cm-hero canvas.cm-px'), f = document.querySelector('#av-foe .cm-foe canvas.cm-px'), z = Q.zoom || 1;
      return { k: +getComputedStyle(a).getPropertyValue('--k'), hero: c.getBoundingClientRect().width / z / c.width, foe: f.getBoundingClientRect().width / z / f.width, rule: [3, 4, 5, 6].map(CM.heroStageK), snap: [CM.snapFoeScale(5, 6), CM.snapFoeScale(5, 3), CM.snapFoeScale(1, 6)] }; });
    assert.deepEqual(stage.rule, [3, 6, 6, 6], 'the stage is 3 or 6 page px per logical hero pixel, a laptop\'s 4 going up to 6');
    assert.deepEqual(stage.snap, [6, 5, 2], 'a creature\'s scale is a whole multiple of the hero\'s art pixel');
    assert.ok([3, 6].includes(stage.k), 'the fight stage at 1x or 2x of the 72 x 96 hero: ' + stage.k);
    assert.ok(Math.abs(stage.hero - stage.k / 3) < .01, 'the fighting hero shows one art pixel at ' + stage.k / 3 + ' page px: ' + stage.hero);
    assert.ok(Math.abs(stage.foe - stage.k / 3) < .01, 'and the creature beside them shows its pixels at the same size: ' + stage.foe);
    await p.evaluate(() => { DQ.paused = false; DQ.stopAct(true); });

    /* (3c) the work districts, workplaces and the farm (batch DISTRICTS, 5 Dec 2026): every district kind in every town
       style is drawn at the 3x it is shown at (720 x 300, 240 x 100 logical) with real fine detail (fineness > 0.1; it was
       0.2 while grass blades and mortar filled every surface, and since 23 Dec 2026 they are painted by hand in flat planes
       with the detail at the edges, 0.15 to 0.3; a picture enlarged from blocks is 0), the page workplaces at their 4x, the work scene's marks,
       life and weather layers at 3x (one art pixel per design px), and the farm's crops at 3x */
    const dist = await p.evaluate(async () => { const Q = DQ, A = Q.pixelArt, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const fin = async (u, k) => { const i = await load(u), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); return { nat: [c.width, c.height], logical: A.natOf(i), f: +A.fineness(c, k).toFixed(2) }; };
      const towns = ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak', 'gloomfen', 'emberfall', 'skyreach', 'hollow'];
      const kinds = [['wood', 'woodcutting'], ['mine', 'mining'], ['fish', 'fishing'], ['sail', 'sailing'], ['thieve', 'thieving'], ['train', 'hunting'], ['course', 'athletics'], ['farm', 'farming'], ['recipe', 'cooking'], ['recipe', 'smithing'], ['recipe', 'carpentry'], ['recipe', 'magic'], ['recipe', 'crafting']];
      const out = { rows: [], bad: [] }; for (const [kd, key] of kinds) for (const t of towns) { const r = await fin(Q.districtUrl(t, kd, key, null), 3); out.rows.push(r);
        if (r.f <= .1 || r.nat[0] !== 720 || r.nat[1] !== 300 || r.logical[0] !== 240 || r.logical[1] !== 100) out.bad.push([t, kd, key, r]); }
      out.backdrops = []; for (const k of Q.backdropKeys().filter(k => k.startsWith('skill:'))) { const r = await fin(Q.backdropUrl(k), A.fineK(4)); if (r.f <= .1) out.bad.push([k, r]); out.backdrops.push(k); }
      return out; });
    assert.ok(dist.rows.length === 104 && dist.backdrops.length >= 17, 'every district kind in every town and every workplace checked ' + dist.rows.length + '/' + dist.backdrops.length);
    assert.deepEqual(dist.bad, [], 'every district at 720 x 300 (240 x 100 logical) and every one, and every workplace, drawn at the fine detail');
    await p.evaluate(() => { DQ.ui.taskChoice.woodcutting = 'normal'; DQ.go('woodcutting'); DQ.startAct('wood', 'normal', { quiet: true }); DQ.ui.render(true); });
    await p.waitForFunction(() => DQ.workScenes && DQ.workScenes.live().mounted);
    const wl = await p.evaluate(() => { const c = [...document.querySelectorAll('#view .activity-scene > canvas.work-layer')], z = DQ.zoom || 1;
      return c.map(e => ({ wh: [e.width, e.height], per: +(e.getBoundingClientRect().width / z / e.width).toFixed(3) })); });
    /* the sky (weather) layer is as wide and tall as the frame where the scene runs the panel's full width (owner, 12 Dec 2026) */
    assert.ok(wl.length === 4 && wl.every(l => l.wh[0] >= 720 && l.wh[1] >= 300 && l.wh[0] % 3 === 0 && l.per === 1) && wl.filter(l => l.wh[0] === 720 && l.wh[1] === 300).length >= 3, 'the marks, life, sky and progress layers show one art pixel per design px ' + JSON.stringify(wl));
    await p.evaluate(() => DQ.stopAct(true));

    /* (4) the Village on desktop fits the screen, nothing to pan (owner, 6 Dec 2026; this replaced the 5 Dec
       whole-scale crop-and-pan): the whole 640 x 360 town shows inside the pan, drawn at least at screen detail */
    await p.evaluate(() => { DQ.stopAct(true); DQ.go('projects'); DQ.ui.render(true); });
    await p.waitForFunction(() => { const s = document.querySelector('.village-scene'); return s && s.dataset.scale; });
    await p.waitForTimeout(400);
    const vil = await p.evaluate(() => { const A = DQ.pixelArt, sc = document.querySelector('.village-scene'), pan = sc.parentElement, img = sc.querySelector(':scope > img.scene'), [W, H] = A.natOf(img);
      const z = (pan.getBoundingClientRect().width / pan.offsetWidth) || 1, pr = pan.getBoundingClientRect(), ir = img.getBoundingClientRect();
      return { k: +sc.dataset.scale, W, H, w: img.offsetWidth, h: img.offsetHeight, pw: pan.clientWidth, ph: pan.clientHeight, over: getComputedStyle(pan).overflow, inside: ir.left >= pr.left - 1 && ir.right <= pr.right + 1 && ir.top >= pr.top - 1 && ir.bottom <= pr.bottom + 1 && ir.bottom <= innerHeight, detail: img.naturalWidth / (ir.width * devicePixelRatio), nat: img.naturalWidth }; });
    assert.ok(Number.isInteger(vil.k) && vil.k >= 1, 'drawn at a whole-number detail ' + vil.k);
    assert.deepEqual([vil.W, vil.H], [640, 360], 'the town keeps its 640 x 360 logical size');
    assert.ok(Math.abs(vil.w / vil.h - 16 / 9) < .02, 'shown at its own proportions ' + vil.w + 'x' + vil.h);
    assert.ok(vil.inside, 'the whole town is inside the pan and the window');
    assert.equal(vil.over, 'hidden', 'nothing to scroll');
    assert.ok(vil.detail >= .98, 'drawn at least at the detail the screen shows: ' + vil.detail.toFixed(2));
    const box = await p.locator('.village-pan').boundingBox();
    assert.ok(box && box.width > 0);

    /* (5) the builder batch (5 Dec 2026): every builder creature, hunting animal, mythical beast, companion drawing and
       farm animal at the scales its pictures are shown at (cards 2x, scenes and pens 3x to 6x, the field guide's 192 px
       plate 6x), with the fine eye and the fine finish; every one has both views */
    const bld = await p.evaluate(() => { const A = DQ.pixelArt, D = DQ.data, out = { n: {}, low: [], noView: [], ms: 0, slowest: 0 }, seen = new Set();
      const own = id => (A.VIEWS.side[id] && A.VIEWS.side[id].hand) || (A.BIG && A.BIG[id]) || /^tw_[a-z]+_\d$/.test(id);
      const groups = { creature: D.MONLIST.filter(m => A.viewScope(m)).map(m => m.id).filter(id => !own(id)), animal: D.HUNT_GROUND || [], myth: (D.MYTHS || []).map(m => m.id),
        pet: Object.keys(A.PET_SPECS).filter(id => !/^wild_/.test(id)), farm: Object.keys(A.ANIMAL || {}) };
      for (const [g, ids] of Object.entries(groups)) { out.n[g] = ids.length; for (const id of ids) { if (seen.has(id)) continue; seen.add(id);
        const views = /^evolved:/.test(id) ? [['one', () => A.creatureSprite(id)]] : ['front', 'side'].map(v => [v, A.VIEWS[v][id]]);
        for (const [v, f] of views) { if (!f) { out.noView.push(id + ':' + v); continue; }
          for (const k of [2, 3, 6]) { const t0 = performance.now(), c = A.toCanvas(A.atScale(k, f)), ms = performance.now() - t0; out.ms += ms; out.slowest = Math.max(out.slowest, ms);
            if (c.width !== 32 * k) out.low.push(id + ':' + v + ' at ' + k + 'x is ' + c.width); const fn = A.fineness(c, k); if (!(fn > (f().hand ? .1 : .2))) out.low.push(id + ':' + v + ' at ' + k + 'x: ' + fn.toFixed(3)); } } } }
      /* the eye: two pixels at 1x; a round eye with its catch-light inside them at 4x (corners left to the face) */
      const eyeAt = k => { const s = A.atScale(k, () => { const q = A.Spr(4, 4); q.rect(0, 0, 4, 4, A.R.cloth); A.CKIT.eye(q, 1, 2); return q; }); const c = A.toCanvas(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, at = (x, y) => '#' + [0, 1, 2].map(i => d[(y * c.width + x) * 4 + i].toString(16).padStart(2, '0')).join('');
        return k === 1 ? [at(1, 1), at(1, 2)] : [at(k, k), at(k + k / 2, k + 1), at(k + k / 2, 3 * k - 2), at(k, 3 * k - 1)]; };
      out.eye1 = eyeAt(1); out.eye4 = eyeAt(4);
      /* the hearth's beasts and the boss trophies at their detail */
      const fc = A.creatureFineCanvas('wild_griffin', 5, [32, 32]); out.hearth = fc && [fc.width, fc.logical, +A.fineness(fc, 5).toFixed(2)];
      out.farmSide = ['cow', 'pig', 'goat', 'bees'].every(id => !!A.VIEWS.side[id]);
      out.n.polished = D.MONLIST.filter(m => A.viewScope(m) && A.VIEWS.side[m.id] && A.VIEWS.side[m.id].hand).length; /* drawn by hand, checked in (2b) */
      return out; });
    assert.deepEqual(bld.low, [], 'every builder drawing is fine at 2x, 3x and 6x');
    assert.deepEqual(bld.noView, [], 'every builder creature, animal, beast and farm animal has a front and a side view');
    assert.ok(bld.n.creature + bld.n.polished >= 95 && bld.n.animal === 40 && bld.n.myth === 30 && bld.n.pet >= 180 && bld.n.farm === 6, 'counts ' + JSON.stringify(bld.n));
    assert.ok(bld.farmSide, 'the cow, pig, goat and hive have a side view for the farm scene');
    assert.deepEqual(bld.eye1, ['#ffffff', '#2a1c1f'], 'at 1x a builder eye is its two pixels, catch-light over the eye');
    assert.equal(bld.eye4[1], '#ffffff', 'at 4x the catch-light is a spot in the eye ' + JSON.stringify(bld.eye4));
    assert.equal(bld.eye4[2], '#2a1c1f', 'over the dark of the eye ' + JSON.stringify(bld.eye4));
    assert.ok(bld.eye4[0] !== '#ffffff' && bld.eye4[0] !== '#2a1c1f' && bld.eye4[3] !== '#2a1c1f', 'and the cell\'s corners are left to the face: a round eye ' + JSON.stringify(bld.eye4));
    assert.ok(bld.hearth && bld.hearth[0] === 160 && bld.hearth[1][0] === 32 && bld.hearth[2] > .2, 'the hearth paints a beast at its own detail ' + JSON.stringify(bld.hearth));
    assert.ok(bld.slowest < 400, 'no builder drawing takes 400 ms ' + bld.slowest.toFixed(0));
    console.log('builder drawings: ' + JSON.stringify(bld.n) + ' in ' + bld.ms.toFixed(0) + ' ms, slowest ' + bld.slowest.toFixed(1) + ' ms');

    /* (6) where they are shown large: the hunting quarry, the capture beast, the companion at work, the pens and the
       field guide's plate are drawn at the scale they stand at, one art pixel per design px */
    await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; for (let i = 0; i < 12; i++) Q.closeModal(); Q.paused = true;
      for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[99]; } for (const l of D.HUNT_LURES || []) S.inv[l.id] = 50;
      for (const id of ['wild_griffin', 'wild_thimblefox']) S.pets.owned[id] = { bondXp: 0, evolved: false, trainingUntil: 0 }; Q.setPet('wild_griffin'); Q.fxDirty && Q.fxDirty(); });
    const shown = sel => p.evaluate(sel => { const A = DQ.pixelArt; return [...document.querySelectorAll(sel)].filter(i => i.offsetWidth).map(img => { const lg = A.natOf(img), nat = img.naturalWidth, k = Math.round(nat / lg[0]);
      const c = document.createElement('canvas'); c.width = nat; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); return { id: img.alt, lg: lg[0], k, perPx: +(img.offsetWidth / nat).toFixed(3), fine: k > 1 ? +A.fineness(c, k).toFixed(2) : null }; }); }, sel);
    const scenes = {};
    await p.evaluate(() => { const id = 'moose'; DQ.S.beast.kills[id] = 1; DQ.ui.taskChoice.hunting = id; DQ.ui.huntTier = DQ.data.HUNT_TIERS.indexOf(DQ.huntTierOf(id)); DQ.go('hunting'); DQ.startAct('hunt', id); DQ.ui.render(true); });
    await p.waitForTimeout(600); scenes.hunt = await shown('#view .activity-scene.hunt .scene-target img'); scenes.pet = await shown('#view .scene-pet img');
    await p.evaluate(() => { DQ.stopAct(); const K = DQ.captureKit('griffin'); DQ.S.inv[K.tool] = 5; DQ.S.inv[K.bait] = 20; DQ.ui.DO.capturepick('griffin'); DQ.startAct('capture', 'griffin'); DQ.ui.render(true); });
    await p.waitForTimeout(600); scenes.capture = await shown('#view .activity-scene.capture .scene-target img');
    await p.evaluate(() => { DQ.stopAct(); DQ.ui.beastMode = 'beasts'; DQ.go('beastmastery'); DQ.ui.render(true); }); await p.waitForTimeout(600); scenes.homes = await shown('#view .home-beast img');
    await p.evaluate(() => { DQ.S.beast.kills.bandit = 40; DQ.ui.openGuide('bandit'); }); await p.waitForTimeout(400); scenes.plate = await shown('.fguide .gsprite img'); await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); });
    for (const [n, list] of Object.entries(scenes)) { assert.ok(list.length, n + ' is on screen');
      for (const r of list) { assert.equal(r.perPx, 1, `${n}: one art pixel per design px ${JSON.stringify(r)}`); if (r.k > 1) assert.ok(r.fine > .2, `${n}: drawn at its detail ${JSON.stringify(r)}`); } }
    assert.ok(scenes.hunt[0].k >= 3 && scenes.capture[0].k >= 3 && scenes.plate[0].k === 6, 'the moose, the griffin and the plate are fine drawings ' + JSON.stringify(scenes));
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
    await p.evaluate(() => { DQ.go('projects'); DQ.ui.render(true); });
    await p.waitForFunction(() => document.querySelector('.village-scene canvas.town-walkers') && document.querySelector('.village-scene canvas.town-life-under') && document.querySelector('.village-scene canvas.lw-poke-layer'), null, { timeout: 8000 });
    const lay = await p.evaluate(() => { const img = document.querySelector('.village-scene img.scene'), k = Math.round(img.naturalWidth / DQ.pixelArt.natOf(img)[0]);
      const cvs = ['town-walkers', 'town-life-under', 'town-life-over', 'lw-poke-layer'].map(c => { const cv = document.querySelector('.village-scene canvas.' + c); return [c, cv.width, cv.height, cv.getContext('2d').getTransform().a]; });
      return { k, cvs, scale: +img.dataset.scale, feet: DQ.townWalkersLive()[0].walkers.map(w => w.y) }; });
    /* tidy pass (5 Dec 2026): the town is drawn at the scale it is shown (was 2x shown larger), its layers with it; on the
       Village since 13 Dec 2026 (Home is the room) */
    assert.ok(lay.k >= 2 && lay.k === Math.min(5, lay.scale), 'the Village shows the town drawn at the scale it is shown ' + JSON.stringify([lay.k, lay.scale]));
    for (const [c, w, h, a] of lay.cvs) assert.deepEqual([w, h, a], [640 * lay.k, 360 * lay.k, lay.k], c + ' is drawn at the town\'s own detail');
    assert.ok(lay.feet.every(y => [162, 163, 244, 245].includes(y)), 'the walkers keep to the streets ' + lay.feet);
    const site = await p.evaluate(() => { const A = DQ.pixelArt, out = []; /* a restoration site at every stage, at the town's detail */
      const keep = A.sceneMeta.willowbrook; for (let st = 0; st <= 4; st++) { const c = A.sceneFor('willowbrook', { well: st }); out.push(c.width); } A.sceneMeta.willowbrook = keep; return out; });
    assert.deepEqual(site, [1280, 1280, 1280, 1280, 1280], 'the well draws at each stage');
    /* (6) the fight and skill page backgrounds (batch: backgrounds): none painted at load; every one the hand
       painting at its own size (a fight's 960 x 540, a skill page's 640 x 360; painted by hand since 23 Dec 2026, 1920 x 1080
       recipes before) with real detail, 0.15 to 0.48; the page shows it at a whole number of
       its size, anchored at the bottom (never cover), and the fight stage at exactly 4x */
    const bg = await p.evaluate(async () => { const A = DQ.pixelArt, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }), out = { keys: {} };
      for (const k of DQ.backdropKeys()) { if (k === 'hills') continue; const i = await load(DQ.backdropUrl(k)), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); out.keys[k] = [c.width, c.height, +A.fineness(c, 4).toFixed(3)]; }
      return out; });
    assert.equal(bgAtLoad, 0, 'no background is painted at load');
    assert.equal(Object.keys(bg.keys).filter(k => /^[a-z]+:[01]$/.test(k)).length, 16, 'sixteen fight backgrounds');
    assert.ok(Object.keys(bg.keys).filter(k => k.startsWith('skill:')).length >= 17, 'and the skill pages\' ' + Object.keys(bg.keys).length);
    for (const [k, [w, h, f]] of Object.entries(bg.keys)) assert.ok((k.startsWith('skill:') ? w === 640 && h === 360 : w === 960 && h === 540) && f > .1, k + ': the hand painting at its own size, not enlarged from blocks ' + JSON.stringify([w, h, f]));
    await p.evaluate(() => { DQ.go('fishing'); DQ.ui.render(true); });
    await p.waitForFunction(() => +document.documentElement.dataset.backdropK > 0, null, { timeout: 8000 });
    const bdShown = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { k: +document.documentElement.dataset.backdropK, size: cs.backgroundSize, pos: cs.backgroundPosition }; });
    assert.equal(bdShown.k, 4, 'the page backdrop at 4x on a 1920 x 1080 window');
    assert.ok(bdShown.size.includes('1920px 1080px') && !bdShown.size.includes('cover') && bdShown.pos.includes('50% 100%'), 'a whole number of its size, anchored at the bottom: ' + JSON.stringify(bdShown));
    /* (7) the interface icons, skill emblems, boss trophies, empty-page pictures and the pointer (batch: icons): each
       drawn at the scale its box shows it, one art pixel per design px; a .pxi box picks the drawing for its size */
    await p.waitForFunction(() => document.getElementById('pixel-icons').dataset.layers === '4', null, { timeout: 10000 }); /* the 48 and 64 px layers are drawn when the page is idle */
    const ico = await p.evaluate(async () => { const A = DQ.pixelArt, out = { low: [], n: { icon: 0, emblem: 0, trophy: 0, empty: 0 }, ms: 0, slowest: 0 };
      const load = u => new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); r({ c, lg: A.logicalOf(u) }); }; i.src = u; });
      const row = async (what, id, u, k, size, min) => { const { c, lg } = await load(u); if (c.width !== size * k || (k > 1 && (!lg || lg[0] !== size))) out.low.push(`${what} ${id} at ${k}x: ${c.width} ${JSON.stringify(lg)}`);
        const f = A.fineness(c, k); if (k > 1 && !(f > min)) out.low.push(`${what} ${id} at ${k}x: ${f.toFixed(3)}`); };
      for (const id of Object.keys(DQ.ICONS)) { out.n.icon++; for (const k of [2, 3, 4]) { const t0 = performance.now(), u = A.iconUrlAt(id, k), ms = performance.now() - t0; out.ms += ms; out.slowest = Math.max(out.slowest, ms); await row('icon', id, u, k, 16, .2); } }
      for (const sk of DQ.data.SKILLS) if (A.emblemUrl(sk.id)) { out.n.emblem++; for (const k of [2, 3]) await row('emblem', sk.id, A.emblemUrlAt(sk.id, k), k, 32, .2); }
      for (const m of DQ.data.MONLIST) if (m.boss && A.creatureSprite(m.id)) { out.n.trophy++; for (const g of [false, true]) { const u = A.trophyFineUrl(m.id, g, 2), { c } = await load(u); if (c.width !== 80 || !(A.fineness(c, 2) > .2)) out.low.push('trophy ' + m.id + ' ' + c.width); } }
      for (const k of DQ.EMPTY_ART) { out.n.empty++; for (const box of [48, 72]) { const d = document.createElement('div'); d.innerHTML = DQ.emptyArt(k, box); const i = d.querySelector('img'), kk = box / 24; await row('empty', k, i.src, kk, 24, .2); if (+i.width !== box) out.low.push('empty ' + k + ' shown at ' + i.width); } }
      const hand = await Promise.all([29 / 16, 29 / 8].map(sc => load(DQ.cursorArt('hand', sc)).then(r => r.c.width))); out.hand = hand;
      /* a .pxi box shows the drawing made for its size: 16 px at 1x, 32 px the 2x drawing, 48 the 3x, 20 px the 16 at 1x */
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.appendChild(box);
      out.css = [13, 16, 20, 32, 40, 48, 64].map(w => { box.innerHTML = `<i class="pxi pxi-coin" style="display:block;width:${w}px;height:${w}px"></i>`; const cs = getComputedStyle(box.firstChild), img = cs.backgroundImage.split('url(').length - 1; return [w, img, (cs.backgroundSize.match(/ auto/g) || []).length]; });
      box.remove(); return out; });
    assert.deepEqual(ico.low, [], 'every icon, emblem, trophy and empty-page picture is fine at the scale it is shown');
    assert.deepEqual(ico.n, { icon: 110, /* frost and storm magic added 7 Dec 2026; barber and tailor 13 Dec 2026; pickpocket, burglary and heist tabs 19 Dec 2026 */ emblem: 22, trophy: ico.n.trophy, empty: 12 }, 'counts ' + JSON.stringify(ico.n)); assert.ok(ico.n.trophy >= 8, 'eight or more boss trophies');
    assert.deepEqual(ico.hand, [29, 58], 'the pointing hand is drawn at 29 and 58 px, not a 16 px drawing stretched');
    assert.ok(ico.css.every(([, n, l]) => n === 4 && l === 4), 'a .pxi box carries the 16, 32, 48 and 64 px drawings, one layer each ' + JSON.stringify(ico.css));
    /* the layer drawn at each size, read from the pixels: render the box and compare with each drawing at 1x */
    for (const w of [16, 32, 48]) { await p.evaluate(w => { const el = document.createElement('i'); el.className = 'pxi pxi-coin'; el.style.cssText = `display:block;position:fixed;left:0;top:0;z-index:99999;width:${w}px;height:${w}px;background-color:#000!important`; document.body.appendChild(el); return true; }, w);
      const png = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: w } });
      const same = await p.evaluate(async ([w, b64]) => { const A = DQ.pixelArt, k = w / 16, ld = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
        const a = await ld('data:image/png;base64,' + b64), want = await ld(A.iconUrlAt('coin', k)), ca = document.createElement('canvas'); ca.width = w; ca.height = w; const x = ca.getContext('2d'); x.drawImage(a, 0, 0);
        const cb = document.createElement('canvas'); cb.width = w; cb.height = w; const y = cb.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, w, w); y.drawImage(want, 0, 0); const da = x.getImageData(0, 0, w, w).data, db = y.getImageData(0, 0, w, w).data; let diff = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 30) diff++;
        document.querySelectorAll('body > i.pxi-coin').forEach(e => e.remove()); return diff / (w * w); }, [w, png.toString('base64')]);
      assert.ok(same < .02, `a ${w} px .pxi box shows the coin drawn for ${w} px at 1x (${(same * 100).toFixed(1)}% differ)`); }
    console.log(`icons: ${JSON.stringify(ico.n)}, icon drawings ${ico.ms.toFixed(0)} ms (slowest ${ico.slowest.toFixed(1)} ms)`);

    /* (7) the home batch: the hearth room, its layers and the hero in it; the cottage's decor rooms, pieces and
       fittings; the opening's pieces; the treasure chest. Each drawn at the scale it is shown, one art pixel per
       design px, with real detail; the room's hotspots keep their places */
    const home = await p.evaluate(async () => { const A = DQ.pixelArt, D = DQ.data, out = { low: [] }, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
      const cv = i => { if (i instanceof HTMLCanvasElement) return i; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); return c; };
      const ru = await DQ.hearthRoomUrl('willowbrook', 12, 'clear', 3), ri = await load(ru); out.room = [ri.naturalWidth, ri.naturalHeight, A.logicalOf(ru), +A.fineness(cv(ri), 3).toFixed(2)];
      const hu = DQ.heroFineUrl(DQ.S.look || {}, 'front', 0, null, 3), hi = await load(hu); out.hero = [hi.naturalWidth, A.logicalOf(hu), +A.fineness(cv(hi), 3).toFixed(2)];
      for (const r of D.ROOMS) for (const k of [4, 6]) { const u = A.decorRoomUrl(r.id, k), i = await load(u), f = A.fineness(cv(i), k), lg = A.logicalOf(u);
        if (i.naturalWidth !== 144 * k || lg[0] !== 144 || !(f > .2)) out.low.push(`room ${r.id}@${k}: ${i.naturalWidth} ${lg} ${f.toFixed(2)}`); }
      out.pieces = 0; for (const d of D.DECOR_LIST) for (const k of [4, 6]) { const i = await load(A.decorUrl(d.id, k)), f = A.fineness(cv(i), k); out.pieces++; if (i.naturalWidth !== 16 * k || !(f > .2)) out.low.push(`${d.id}@${k}: ${i.naturalWidth} ${f.toFixed(2)}`); }
      for (const [n, c, k] of [['belfry', A.openingBelfry('bell', 2, 'noon', 3), 3], ['pigeon', A.openingPigeon('sit', 3), 3], ['signpost', A.openingSignpost(3), 3], ['envelope', A.openingEnvelope('big', false, 4), 4], ['road', A.openingRoad('willowbrook', 'autumn', 3), 3]]) {
        const pics = c && c.width ? [['', c]] : Object.entries(c || {}).filter(([, v]) => v && v.width); if (!pics.length) out.low.push(`opening ${n} missing`); /* the road is four layers: sky, far, mid, near */
        for (const [l, pic] of pics) { if (pic.handmade) continue; /* drawn by hand in flat planes at its own pixel (js/hand_opening.js, 23 Dec 2026): a sky of one colour has no fine detail to count */ const f = A.fineness(cv(pic), k); if (!(f > .2)) out.low.push(`opening ${n}${l && ':' + l}@${k}: ${f.toFixed(2)}`); } }
      const ch = DQ.chestArt(4); out.chest = [ch.closed.width, ch.open.width, +A.fineness(ch.closed, 4).toFixed(2)];
      return out; });
    assert.deepEqual(home.room.slice(0, 3), [1620, 840, [540, 280]], 'the hearth room (540 wide since the full-width room, 18 Dec 2026) drawn at 3x the detail keeps its 540 x 280 logical size ' + JSON.stringify(home.room));
    assert.ok(home.room[3] > .2, 'the hearth room is finer than its blocks ' + home.room[3]);
    assert.ok(home.hero[0] === 216 && home.hero[1][0] === 24 && home.hero[2] > .2, 'the house hero (72 x 96 art, 24 x 32 logical) at the room\'s 3x detail ' + JSON.stringify(home.hero));
    assert.equal(home.pieces, 210, 'all 47 decor pieces, the 34 supper keepsakes, the three from the long walks (24 Dec 2026), the nine made to order (25 Dec 2026) and the twelve the towns\' events bring (28 Dec 2026) at 4x and 6x');
    assert.deepEqual(home.low, [], 'the decor rooms, pieces and the opening\'s pieces at their detail');
    assert.ok(home.chest[0] === 128 && home.chest[2] > .2, 'the treasure chest at the scale it is shown ' + JSON.stringify(home.chest));
    await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); });
    await p.waitForFunction(() => { const i = document.querySelector('.home-scene img.hearth-room'); return i && i.complete && i.naturalWidth > 320; }, null, { timeout: 10000 });
    await p.waitForTimeout(600);
    const hearth = await p.evaluate(() => { const room = document.querySelector('.home-scene img.hearth-room'), lights = document.querySelector('.home-scene canvas.hearth-lights'), hero = document.querySelector('.home-scene img.hearth-hero');
      return { room: [room.naturalWidth, room.offsetWidth], lights: lights && [lights.width, lights.offsetWidth], hero: hero && hero.naturalWidth ? [hero.naturalWidth, hero.offsetWidth] : null, spots: document.querySelectorAll('.home-scene .hearth-spot').length }; });
    assert.equal(hearth.room[0], hearth.room[1], 'Home shows the hearth room one art pixel per design px ' + JSON.stringify(hearth));
    if (hearth.lights) assert.equal(hearth.lights[0], hearth.lights[1], 'the fire\'s light layer at the room\'s detail ' + JSON.stringify(hearth));
    if (hearth.hero) assert.equal(hearth.hero[0], hearth.hero[1], 'and the hero in it ' + JSON.stringify(hearth));
    assert.ok(hearth.spots >= 6, 'the room keeps its hotspots ' + hearth.spots);

    /* (tidy pass, 5 Dec 2026) every item has its own 64 x 64 drawing, which a chest's find shows one to one; the town
       behind the page, quest givers' portraits, the cottage and small items in 32/48 px boxes are drawn at the detail
       they are shown */
    const tidy = await p.evaluate(async () => { const A = DQ.pixelArt, D = DQ.data, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const ids = Object.keys(D.ITEMS), noBig = ids.filter(id => !A.ITEM_BIG[id]); const herring = await load(A.itemBigUrl('raw_herring') || A.itemBigUrl(ids[0]));
      const f = Object.values(D.FOLK || {})[0], fu = f && DQ.folkUrl ? DQ.folkUrl(f, 2) : null, fi = fu && await load(fu); let ff = null;
      if (fi) { const c = document.createElement('canvas'); c.width = fi.naturalWidth; c.height = fi.naturalHeight; c.getContext('2d').drawImage(fi, 0, 0); ff = [fi.naturalWidth, A.fineness(c, 2)]; }
      return { n: ids.length, noBig, herring: [herring.naturalWidth, herring.naturalHeight], folk: ff, cottage: DQ.cottageArt ? (DQ.cottageArt().match(/data-fk="(\d)"/) || [])[1] : null }; });
    assert.deepEqual(tidy.noBig, [], 'every item has its own 64 x 64 drawing (' + tidy.n + ' items)');
    assert.deepEqual(tidy.herring, [64, 64], 'a find is its 64 x 64 drawing');
    if (tidy.folk) assert.ok(tidy.folk[0] === 64 && tidy.folk[1] > .2, 'a quest giver\'s portrait at twice the detail ' + JSON.stringify(tidy.folk));
    assert.ok(['2', '4'].includes(tidy.cottage), 'the cottage is drawn at the scale it is shown ' + tidy.cottage);
    await p.evaluate(() => { DQ.go('quests'); DQ.ui.render(true); });
    await p.waitForFunction(() => /^t\d$/.test(document.documentElement.dataset.backdropK || ''), null, { timeout: 15000 }).catch(() => {});
    const bd = await p.evaluate(() => ({ k: document.documentElement.dataset.backdropK, size: getComputedStyle(document.documentElement).getPropertyValue('--backdrop-size').trim() }));
    if (bd.k) { const tk = +bd.k.slice(1); assert.ok(tk >= 3 && bd.size === `${640 * tk}px ${360 * tk}px`, 'the town behind the page is shown at a whole scale of its drawing, cropped ' + JSON.stringify(bd)); }
    for (const page of ['museum']) {
      await p.evaluate(pg => { DQ.go(pg); DQ.ui.render(true); }, page); await p.waitForTimeout(900);
      const low = await p.evaluate(() => { const z = DQ.zoom || 1, A = DQ.pixelArt, out = [];
        for (const im of document.querySelectorAll('#view img[data-item], #view img.egg-art')) { const r = im.getBoundingClientRect(); if (!r.width || !im.naturalWidth) continue;
          const lg = (A.natOf(im) || [16])[0], shown = r.width / z; if (shown / lg > im.naturalWidth / lg + .01) out.push((im.dataset.item || im.dataset.egg) + ' ' + im.naturalWidth + '>' + Math.round(shown)); }
        return out.slice(0, 8); });
      assert.deepEqual(low, [], page + ': small items and eggs drawn at the detail they are shown'); }
    assert.deepEqual(errors, []);
    console.log('PASS fine scale: on by default, logical sizes and boxes, painter, cache, work hero, the 72 x 96 hero on the doll and the stage, Village at a whole scale with pan, the work districts, workplaces and their layers at the fine detail; icons, emblems, trophies, empty pages and the pointer at the scale they are shown');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
