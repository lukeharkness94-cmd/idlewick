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
      const a = document.querySelector('#view .encounter-arena'), c = document.querySelector('#av-you .cm-hero canvas.cm-px'), f = document.querySelector('#av-foe .cm-foe canvas.cm-px'), z = Q.zoom || 1;
      return { k: +getComputedStyle(a).getPropertyValue('--k'), hero: c.getBoundingClientRect().width / z / c.width, foe: f.getBoundingClientRect().width / z / f.width, rule: [3, 4, 5, 6].map(CM.heroStageK), snap: [CM.snapFoeScale(5, 6), CM.snapFoeScale(5, 3), CM.snapFoeScale(1, 6)] }; });
    assert.deepEqual(stage.rule, [3, 3, 6, 6], 'the stage is 3 or 6 page px per logical hero pixel');
    assert.deepEqual(stage.snap, [6, 5, 2], 'a creature\'s scale is a whole multiple of the hero\'s art pixel');
    assert.ok([3, 6].includes(stage.k), 'the fight stage at 1x or 2x of the 72 x 96 hero: ' + stage.k);
    assert.ok(Math.abs(stage.hero - stage.k / 3) < .01, 'the fighting hero shows one art pixel at ' + stage.k / 3 + ' page px: ' + stage.hero);
    assert.ok(Math.abs(stage.foe - stage.k / 3) < .01, 'and the creature beside them shows its pixels at the same size: ' + stage.foe);
    await p.evaluate(() => { DQ.paused = false; DQ.stopAct(true); });

    /* (3c) the work districts, workplaces and the farm (batch DISTRICTS, 5 Dec 2026): every district kind in every town
       style is drawn at the 3x it is shown at (720 x 300, 240 x 100 logical) with real fine detail (fineness > 0.2: grass
       blades, mortar and plank seams, slopes at the fine pixel), the page workplaces at their 4x, the work scene's marks,
       life and weather layers at 3x (one art pixel per design px), and the farm's crops at 3x */
    const dist = await p.evaluate(async () => { const Q = DQ, A = Q.pixelArt, load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const fin = async (u, k) => { const i = await load(u), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); return { nat: [c.width, c.height], logical: A.natOf(i), f: +A.fineness(c, k).toFixed(2) }; };
      const towns = ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak', 'gloomfen', 'emberfall', 'skyreach', 'hollow'];
      const kinds = [['wood', 'woodcutting'], ['mine', 'mining'], ['fish', 'fishing'], ['sail', 'sailing'], ['thieve', 'thieving'], ['train', 'hunting'], ['course', 'athletics'], ['farm', 'farming'], ['recipe', 'cooking'], ['recipe', 'smithing'], ['recipe', 'carpentry'], ['recipe', 'magic'], ['recipe', 'crafting']];
      const out = { rows: [], bad: [] }; for (const [kd, key] of kinds) for (const t of towns) { const r = await fin(Q.districtUrl(t, kd, key, null), 3); out.rows.push(r);
        if (r.f <= .2 || r.nat[0] !== 720 || r.nat[1] !== 300 || r.logical[0] !== 240 || r.logical[1] !== 100) out.bad.push([t, kd, key, r]); }
      out.backdrops = []; for (const k of Q.backdropKeys().filter(k => k.startsWith('skill:'))) { const r = await fin(Q.backdropUrl(k), A.fineK(4)); if (r.f <= .2) out.bad.push([k, r]); out.backdrops.push(k); }
      return out; });
    assert.ok(dist.rows.length === 104 && dist.backdrops.length >= 17, 'every district kind in every town and every workplace checked ' + dist.rows.length + '/' + dist.backdrops.length);
    assert.deepEqual(dist.bad, [], 'every district at 720 x 300 (240 x 100 logical) and every one, and every workplace, drawn at the fine detail');
    await p.evaluate(() => { DQ.ui.taskChoice.woodcutting = 'normal'; DQ.go('woodcutting'); DQ.startAct('wood', 'normal', { quiet: true }); DQ.ui.render(true); });
    await p.waitForFunction(() => DQ.workScenes && DQ.workScenes.live().mounted);
    const lay = await p.evaluate(() => { const c = [...document.querySelectorAll('#view .activity-scene > canvas.work-layer')], z = DQ.zoom || 1;
      return c.map(e => ({ wh: [e.width, e.height], per: +(e.getBoundingClientRect().width / z / e.width).toFixed(3) })); });
    assert.ok(lay.length === 4 && lay.every(l => l.wh[0] === 720 && l.wh[1] === 300 && l.per === 1), 'the marks, life, sky and progress layers show one art pixel per design px ' + JSON.stringify(lay));
    await p.evaluate(() => DQ.stopAct(true));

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
    console.log('PASS fine scale: on by default, logical sizes and boxes, painter, cache, work hero, the 72 x 96 hero on the doll and the stage, Village at a whole scale with pan, the work districts, workplaces and their layers at the fine detail');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
