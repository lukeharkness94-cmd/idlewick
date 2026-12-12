/* node tests/polish-life.cjs: life on still screens (polish stage 4, owner 28 Nov 2026; docs/polish-pass.md "Alive at
   rest" and "Honest pictures"). js/life_rules.js (timings table, pure decisions), js/life.js (drawing and wiring), the
   portrait frames in js/folk.js, the map's sea cells in js/pixelmap.js. Needs the preview server for the browser part.
   Node: the table is in seconds; the gate; the seeded hash; the honesty functions (no smoke from a town you have not
         restored, nothing under the fog, locked guide entries never move, only found things glint); the keeper's and
         portraits' frames; the keeper's fit never covers anything; calm gives one resting frame; no Math.random.
   Browser, fixture a new hero with every skill at 40 (Fishing and Woodcutting 99), four towns open, Willowbrook's
   restorations finished, two boats, four quests under way (one ready), six Willowbrook creatures met:
   1  each screen's life starts (the map, the shop's keeper, portraits on Quests and People, the field guide's creature,
      fish, tree and ore, the Collection and the Museum, the maxed skill bars) and its picture changes over time
   2  it pauses while the window is hidden (no frames), and resumes after
   3  the save (S, as JSON) is unchanged by all of it, and life never draws from Math.random
   4  honesty in the page: smoke only over towns with a finished restoration, a locked guide entry stays still
   5  the keeper nods at a purchase and waves at a sale; it never covers a control at 1920 x 1080, 1280 x 720 or 390 x 844
   6  Reduce effects: one resting frame, nothing changes over time
   7  a frame of life is cheap: the average under T.budget ms, a bounded number of writes */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node: the decisions ---------------- */
{
  const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
  const h = harness(); h.load('life_rules'); const L = h.q.LIFE, T = L.T, D = h.q.data;
  /* the table: seconds, gentle */
  assert.ok(T.rescan >= 1 && T.rescan <= 3, 'looked over every second or two, never every frame');
  assert.ok(T.map.smoke.period >= 2 && T.map.birds.slot >= 20 && T.map.birds.cross < T.map.birds.slot, 'smoke slow, birds now and then');
  assert.ok(T.keeper.blink.dur < .3 && T.keeper.act.slot > T.keeper.act.polish && T.keeper.nod.dip + T.keeper.nod.hold < 1, 'keeper timings');
  assert.ok(T.portrait.inhale < T.portrait.breath && T.portrait.blink.dur < .2, 'portrait timings');
  assert.ok(T.shimmer.sweep < T.shimmer.every && T.ui >= .2 && T.ui <= .3 && T.budget <= 2, 'shimmer and budget');
  /* the shimmer's keyframe share matches the table */
  const css = fs.readFileSync(path.join(__dirname, '../css/hearthside.css'), 'utf8'), pct = +/@keyframes lw-shimmer\{0%\{[^}]*\}([\d.]+)%/.exec(css)[1];
  assert.ok(Math.abs(pct - T.shimmer.sweep / T.shimmer.every * 100) < .2, 'shimmer keyframes follow T.shimmer ' + pct);
  /* the gate */
  assert.equal(L.gate({}), 'live'); assert.equal(L.gate({ calm: true }), 'still'); for (const k of ['sim', 'forecasting', 'hidden']) assert.equal(L.gate({ [k]: true, calm: true }), 'off', k);
  /* its own randomness */
  assert.equal(L.hash(3, 4), L.hash(3, 4)); assert.notEqual(L.hash(3, 4), L.hash(3, 5)); assert.ok([...Array(200)].every((_, i) => { const v = L.hash(i, i * 7); return v >= 0 && v < 1; }));
  assert.equal(L.seedOf('a'), L.seedOf('a')); assert.notEqual(L.seedOf('keeper:willowbrook'), L.seedOf('keeper:saltmere'));
  let hits = 0; for (let t = 0; t < 100; t += .05) { const ph = L.inSlot(9, t, 5, .5); assert.ok(ph === -1 || (ph >= 0 && ph < 1)); if (ph >= 0) hits++; }
  assert.ok(Math.abs(hits - 200) < 20, 'one event per slot ' + hits);
  /* the map: honest smoke */
  const plan = L.mapPlan({ towns: [{ id: 'a', open: true, done: 0, total: 5 }, { id: 'b', open: true, done: 1, total: 5 }, { id: 'c', open: true, done: 5, total: 5 }, { id: 'd', open: false, done: 3, total: 5 }, { id: 'e', open: true, done: 2, total: 0 }], boats: [1, 2, 3], here: 'a' });
  eq(JSON.parse(JSON.stringify(plan.smoke)), [{ id: 'b', chimneys: 1 }, { id: 'c', chimneys: 2 }], 'smoke only where something is restored; two chimneys once restored; none under fog');
  assert.equal(plan.boats, 2); eq([...plan.fog], ['d']); assert.equal(L.mapPlan({ boats: [] }).boats, 0, 'no boat, no boat');
  assert.equal(L.smokeFor(0, 4), 0); assert.equal(L.smokeFor(1, 4), 1); assert.equal(L.smokeFor(3, 4), 2);
  for (let t = 0; t < 600; t += 7.3) { const c = L.cloudAt(1, t); assert.ok(c.x >= -200 && c.x <= 1020 && c.y >= 40 && c.y <= 380, 'clouds stay on the map'); }
  assert.ok(L.cloudAt(0, 10).x !== L.cloudAt(0, 20).x, 'clouds drift');
  assert.ok(L.cloudCells(4).length > 60, 'a cloud has a body');
  for (let t = 0; t < 20; t += .37) { const p = L.puff(2, 1, t); assert.ok(p.dy <= 0 && p.a >= 0 && p.a <= 1, 'smoke rises and fades'); }
  let flocks = 0; for (let t = 0; t < 3400; t += 1) if (L.birdsAt(t)) flocks++;
  assert.ok(flocks > 300 && flocks < 1100, 'birds now and then ' + flocks);
  const sea = [[1, 1], [2, 2], [40, 40], [100, 50]], g = []; for (let t = 0; t < 60; t += .1) g.push(...L.glintsAt(t, sea));
  assert.ok(g.length > 10 && g.every(x => sea.some(c => c[0] === x.i && c[1] === x.j)), 'glints only on sea cells');
  eq(L.glintsAt(5, []), []);
  eq(L.clearSea([[20, 80], [190, 10]], [{ x: 100, y: 400 }]).map(c => c.join()), ['190,10'], 'no glint under a town\'s fog');
  eq(L.nearestSea([[1, 1], [10, 10], [50, 50]], 52, 52), [10, 10]);
  /* the keeper */
  for (const t of D.TOWNS) { const K = L.keeperOf(t.id); assert.ok(L.KEEPERS[t.id] && K.goods.length === 5 && K.tunic, 'a keeper for ' + t.id); }
  const seed = L.seedOf('keeper:willowbrook'), seen = new Set(); for (let t = 0; t < 120; t += .05) { const f = L.keeperFrame(seed, t); assert.ok(L.KEEPER_FRAMES.includes(f)); seen.add(f); }
  for (const f of ['idle', 'blink', 'polish1', 'polish2', 'side']) assert.ok(seen.has(f), 'the keeper ' + f);
  assert.equal(L.keeperFrame(seed, 50, { kind: 'nod', t0: 50 }), 'nod'); assert.equal(L.keeperFrame(seed, 50.3, { kind: 'nod', t0: 50 }), 'nod');
  eq([0, .25, .45].map(u => L.keeperFrame(seed, 50 + u, { kind: 'wave', t0: 50 })), ['wave1', 'wave2', 'wave1'], 'a wave goes side to side');
  assert.notEqual(L.keeperFrame(seed, 52, { kind: 'wave', t0: 50 }).slice(0, 4), 'wave', 'and stops');
  for (let t = 0; t < 60; t += .5) assert.equal(L.keeperFrame(seed, t, { kind: 'nod', t0: t }, true), 'idle', 'calm: the resting frame');
  /* its place: never over anything */
  const panel = { x: 0, y: 0, w: 1640, h: 160 }, obs = [{ x: 10, y: 10, w: 80, h: 30 }, { x: 10, y: 50, w: 850, h: 45 }, { x: 10, y: 105, w: 500, h: 45 }, { x: 1560, y: 14, w: 74, h: 14 }];
  const fit = L.fitBox(panel, obs, 64, 40); assert.ok(fit && fit.k === 3, 'the biggest scale that fits ' + JSON.stringify(fit));
  const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  assert.ok(obs.every(o => !over(fit, o)) && fit.x + fit.w <= panel.w && fit.y + fit.h <= panel.h, 'clear of every control, inside the panel');
  const small = L.fitBox({ x: 0, y: 0, w: 340, h: 280 }, [{ x: 10, y: 10, w: 320, h: 40 }, { x: 10, y: 60, w: 200, h: 40 }, { x: 10, y: 110, w: 300, h: 50 }, { x: 10, y: 170, w: 320, h: 100 }], 64, 40);
  assert.ok(small && small.k === 1, 'a phone: one times, in the gap ' + JSON.stringify(small));
  assert.equal(L.fitBox({ x: 0, y: 0, w: 300, h: 60 }, [{ x: 0, y: 0, w: 300, h: 60 }], 64, 40), null, 'nowhere free: left out');
  /* portraits */
  assert.equal(L.portraitMood(['done', 'active']), 'calm'); assert.equal(L.portraitMood(['active', 'ready']), 'eager');
  const fr = []; for (let t = 0; t < 60; t += .03) fr.push(L.portraitFrame(5, t, 'calm'));
  assert.ok(fr.some(f => f.blink) && fr.some(f => f.breathe) && fr.some(f => !f.blink && !f.breathe), 'they blink and breathe');
  assert.ok(fr.filter(f => f.blink).length < fr.length * .06, 'blinks are short');
  const eb = []; for (let t = 0; t < 60; t += .03) eb.push(L.portraitFrame(5, t, 'eager')); assert.ok(eb.every(f => f.eager) && eb.filter(f => f.blink).length > fr.filter(f => f.blink).length, 'expectant: a quicker double blink');
  eq(JSON.parse(JSON.stringify(L.portraitFrame(5, 3, 'eager', true))), { blink: false, breathe: false, eager: true }, 'calm: still, the expectant face kept');
  assert.equal(L.portraitKey({ eager: true, blink: true, breathe: true }), 'ebr'); assert.equal(L.portraitKey({}), '');
  /* the field guide: locked never moves */
  for (const kind of ['creature', 'fish', 'wood', 'mine', 'recipe', 'crop', 'capture']) assert.equal(L.guideLife({ kind, locked: true }), null, 'locked ' + kind + ' stays still');
  assert.equal(L.guideLife({ kind: 'creature', known: false }), null, 'an unmet creature stays still');
  eq(['creature', 'fish', 'wood', 'mine', 'recipe'].map(kind => L.guideLife({ kind })), ['breathe', 'sway', 'rustle', 'glint', null]);
  const ca = []; for (let t = 0; t < 40; t += .05) ca.push(L.creatureAt(3, t)); assert.ok(ca.some(c => c.breathe) && ca.some(c => c.dx || c.dy), 'breathes, hops or leans');
  assert.ok(ca.every(c => Math.abs(c.dx) <= 1 && Math.abs(c.dy) <= 1), 'at most a pixel');
  eq(L.creatureAt(3, 7, true), { breathe: false, dx: 0, dy: 0 }); eq(L.swayAt(3, 7, true), { dx: 0, dy: 0 }); assert.equal(L.rustleAt(3, 7, true), 0); assert.equal(L.glintPhase(3, 7, 3, 1, true), -1);
  for (let t = 0; t < 10; t += .1) { const s = L.swayAt(3, t); assert.ok(Math.abs(s.dx) <= 1 && Math.abs(s.dy) <= .5); }
  const px = (w, hh, f) => ({ w, h: hh, at: (x, y) => f(x, y) });
  eq(L.glintSpot(px(8, 8, (x, y) => x === 5 && y === 2 ? [255, 255, 255, 255] : x > 1 ? [60, 60, 60, 255] : null)), [5, 2], 'the brightest lit pixel');
  assert.equal(L.glintSpot(px(4, 4, () => null)), null);
  /* the shelves */
  assert.equal(L.shelfPick(5, 0), null, 'nothing found, nothing glints'); assert.equal(L.shelfPick(5, 3, 0, true), null, 'calm: none');
  const picks = new Set(); for (let t = 0; t < 400; t += .2) { const p = L.shelfPick(t, 4, 1); if (p) { assert.ok(p.i >= 0 && p.i < 4); picks.add(p.i); } } assert.equal(picks.size, 4, 'each in turn');
  assert.equal(L.shimmerOn(99), true); assert.equal(L.shimmerOn(98), false);
  /* never Math.random */
  for (const f of ['life_rules', 'life']) assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), f + '.js never calls Math.random');
  console.log('PASS polish life (rules)');
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
/* index.html (the source of Play Idlewick.html) keeps each script its own file, so a stack names the file that drew
   (polish stage 8: the packaged page's stacks name only line numbers, and the check below would never match) */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const SHOTS = process.env.LIFE_SHOTS || ''; /* a folder for screenshots (never in the repo) */

const FIX = () => {
  for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data; S.settings.storyScenes = false; S.settings.notify = false; S.tut.hidden = true;
  for (const s of D.SKILLS) { S.unlocked[s.id] = true; S.xp[s.id] = D.XPF[40]; } S.xp.fishing = D.XPF[99]; S.xp.woodcutting = D.XPF[99]; S.coins = 50000;
  for (const t of D.TOWNS.slice(0, 4)) S.towns[t.id] = Object.assign(S.towns[t.id] || {}, { visited: true, boss: t.id !== 'ironpeak' });
  for (const [id, p] of Object.entries(D.PROJECTS)) if (p.town === 'willowbrook') S.projects[id] = 1;
  DQ.give('boat_skiff', 1); DQ.give('boat_cog', 1); DQ.give('raw_shrimp', 5);
  for (const id of ['first_steps', 'needle_thread', 'goblin_menace', 'hungry_cook']) if (D.QM[id]) S.q[id] = { s: 'active', p: [0, 0, 0, 0] };
  S.q.first_steps.s = 'ready';
  for (const m of D.MONLIST.filter(m => m.town === 'willowbrook' && !m.boss).slice(0, 6)) S.beast.kills[m.id] = 30;
  S.beast.drops = S.beast.drops || {}; const mb = D.MONLIST.filter(m => m.boss)[0]; for (const [id, , p] of mb.drops) if (p < .2) S.beast.drops[mb.id + ':' + id] = 1;
  DQ.awardPet && DQ.awardPet('biscuit', { hatched: true }); for (let i = 0; i < 12; i++) DQ.closeModal();
  DQ.paused = true; DQ.museumScan && DQ.museumScan({ quiet: true });
};
const start = async (b, w, h) => {
  const p = await b.newPage({ viewport: { width: w, height: h } }), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(FIX);
  /* every call of Math.random is recorded with where it came from */
  await p.evaluate(() => { const r0 = Math.random; window.__rng = []; Math.random = function () { const s = new Error().stack || ''; const fr = s.split('\n').slice(2).filter(l => !/\/js\/util\.js/.test(l)), first = fr[0] || '', run = []; for (const l of fr) { if (!/\/js\/audio\.js:/.test(l)) break; run.push(l); } if (/\/js\/life(_rules)?\.js/.test(first)) window.__rng.push(s); return r0(); }; window.__snap = () => JSON.stringify(DQ.S); });
  return { p, errors };
};
const go = (p, pg, after) => p.evaluate(([pg, after]) => { DQ.go(pg); if (after === 'museum') { const t = document.querySelector('#view .mu-t.on'); if (t) t.click(); }
  if (after && after.startsWith('topic:')) { const b = [...document.querySelectorAll('#view .guide-index [data-a]')].find(x => x.dataset.a === after.slice(6)); if (b) b.click(); }
  if (after && after.startsWith('pick:')) { const b = document.querySelector(after.slice(5)); if (b) b.click(); }
  DQ.ui.render(true); }, [pg, after || '']);
const settle = p => p.waitForTimeout(700);
const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
/* the picture at a few fixed times (DQ.life.at), each held for two frames */
const sample = async (p, read, times = [3, 7.5, 11.2, 19.9, 26.4, 33.3, 41.7]) => { const out = []; for (const t of times) { await p.evaluate(t => { DQ.life.at = t; DQ.life.rest(); }, t); await p.waitForTimeout(90); out.push(await p.evaluate(read)); } await p.evaluate(() => { DQ.life.at = null; }); return out; };
const canvasSum = () => { const c = document.querySelector('.lw-maplife'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 3; i < d.length; i += 4) s = (s * 31 + d[i] + d[i - 1]) % 1e9; return s; };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const { p, errors } = await start(b, 1920, 1080);
    const snap0 = await p.evaluate(() => window.__snap());
    /* ---- 1, 4: each screen ---- */
    await go(p, 'map'); await settle(p);
    assert.ok((await p.evaluate(() => DQ.life.parts())).includes('map'), 'the map lives');
    const mp = await p.evaluate(() => { const m = [...document.querySelectorAll('.lw-maplife')], a = m[0].getBoundingClientRect(), s = document.querySelector('#view svg.pxmap').getBoundingClientRect();
      const k = Math.min(s.width / 980, s.height / 500), w = 980 * k, h = 500 * k, x0 = s.left + (s.width - w) / 2, y0 = s.top + (s.height - h) / 2; /* the map's drawing inside its box (meet) */
      return { n: m.length, pe: getComputedStyle(m[0]).pointerEvents, off: Math.max(Math.abs(a.left - x0), Math.abs(a.top - y0), Math.abs(a.width - w), Math.abs(a.height - h)) }; });
    assert.equal(mp.n, 1); assert.equal(mp.pe, 'none', 'the life layer takes no clicks'); assert.ok(mp.off < 1.5, 'laid exactly over the map ' + mp.off);
    const sums = await sample(p, canvasSum); assert.ok(new Set(sums).size >= 5, 'clouds, smoke and glints move ' + sums.join(','));
    const honest = await p.evaluate(() => { const D = DQ.data, S = DQ.S, done = t => Object.entries(D.PROJECTS).some(([id, x]) => x.town === t && S.projects[id] && !(S.damaged || {})[id]); return { smoke: DQ.life.debug().map.smoke, restored: D.TOWNS.filter(t => DQ.townUnlocked(t.id) && done(t.id)).map(t => t.id), boats: DQ.life.debug().map.boats }; });
    assert.deepEqual(honest.smoke.sort(), honest.restored.sort(), 'smoke rises only from restored towns'); assert.deepEqual(honest.smoke, ['willowbrook']); assert.equal(honest.boats, 2, 'the boats you own');
    /* the hero's marker blinks */
    const pins = await sample(p, () => document.querySelector('#hero-pin image').getAttribute('href').length, Array.from({ length: 40 }, (_, i) => i * .37 + .05));
    assert.ok(new Set(pins).size === 2, 'the hero on the map blinks');
    await p.evaluate(() => { const g = document.querySelector('#view .mt[data-a="mossbarrow"]'); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    await p.waitForTimeout(200); assert.equal(await p.evaluate(() => DQ.ui.mapSel), 'mossbarrow', 'the towns still answer a click through the life layer');
    await shot(p, 'map-1920');

    await go(p, 'shop'); await settle(p);
    assert.ok((await p.evaluate(() => DQ.life.parts())).includes('keeper'), 'the shop has its keeper');
    const kf = await sample(p, () => document.querySelector('.lw-keeper img').getAttribute('src'), Array.from({ length: 60 }, (_, i) => i * .6));
    assert.ok(new Set(kf).size >= 4, 'the keeper idles: blinks, polishes, glances ' + new Set(kf).size);
    await shot(p, 'shop-1920');
    /* 5: a purchase gets a nod, a sale a wave */
    const r0 = await p.evaluate(() => ({ ...DQ.life.stats.reacts }));
    await p.evaluate(() => DQ.ui.DO.buy('bread', 1)); await p.waitForTimeout(120);
    const kname = () => { const s = document.querySelector('.lw-keeper img').getAttribute('src'); const img = document.querySelector('.lw-keeper img'), k = +(img.dataset.fk || 1); return DQ.LIFE.KEEPER_FRAMES.find(f => DQ.life.keeperUrl(DQ.S.town, f, k) === s || DQ.life.keeperUrl(DQ.S.town, f) === s) || '?'; };
    let k = await p.evaluate(kn => ({ r: DQ.life.stats.reacts, f: eval(kn)(), at: DQ.life.at }), '(' + kname + ')');
    assert.equal(k.r.nod - r0.nod, 1, 'a purchase: a nod'); assert.equal(k.f, 'nod', 'the keeper nods ' + JSON.stringify(k));
    await p.waitForTimeout(800); await p.evaluate(() => DQ.sell('raw_shrimp', 1)); await p.waitForTimeout(60);
    k = await p.evaluate(kn => ({ r: DQ.life.stats.reacts, f: eval(kn)() }), '(' + kname + ')');
    assert.equal(k.r.wave - r0.wave, 1, 'a sale: a wave'); assert.ok(/^wave/.test(k.f), 'the keeper waves ' + k.f);
    await p.waitForTimeout(1400);

    await go(p, 'quests'); await settle(p);
    const qp = await p.evaluate(() => DQ.life.debug().portraits); assert.ok(qp.length >= 4, 'portraits on Quests'); assert.ok(qp.some(x => x.folk === 'wren' && x.mood === 'eager'), 'Wren, whose quest is ready, looks expectant'); assert.ok(qp.some(x => x.folk === 'orrin' && x.mood === 'calm'));
    const qs = await sample(p, () => [...document.querySelectorAll('.journal-giver img[data-folk]')].map(i => i.getAttribute('src').length).join(), Array.from({ length: 50 }, (_, i) => i * .29));
    assert.ok(new Set(qs).size >= 3, 'the giver blinks and breathes ' + new Set(qs).size);
    await shot(p, 'quests-1920');
    await go(p, 'people'); await settle(p);
    assert.ok((await p.evaluate(() => DQ.life.debug().portraits)).length >= 3, 'portraits on People');

    await go(p, 'bestiary', 'topic:c:willowbrook'); await settle(p);
    await go(p, 'bestiary', 'pick:#view .guide-entry-list .gt:not(.unk)'); await settle(p);
    let gd = await p.evaluate(() => DQ.life.debug().guide); assert.equal(gd.mode, 'breathe', 'a met creature breathes');
    const gs = await sample(p, () => { const i = document.querySelector('#view .gp-art img'); return i.getAttribute('src').length + '|' + i.style.translate; }, Array.from({ length: 50 }, (_, i) => i * .41));
    assert.ok(new Set(gs).size >= 3, 'breathes and hops ' + [...new Set(gs)].join(' '));
    await shot(p, 'guide-creature-1920');
    /* 4: a locked creature stays still */
    await go(p, 'bestiary', 'pick:#view .guide-entry-list .gt.unk'); await settle(p);
    gd = await p.evaluate(() => DQ.life.debug().guide); assert.equal(gd.mode, null, 'a silhouette has no life');
    const ls = await sample(p, () => { const i = document.querySelector('#view .gp-art img'); return i.getAttribute('src') + '|' + i.style.translate + '|' + i.alt; });
    assert.equal(new Set(ls).size, 1, 'and never moves'); assert.match(ls[0], /\|Unknown creature$/, 'nor is it named in its alt text');
    for (const [topic, mode, read] of [['fish', 'sway', () => document.querySelector('#view .gp-art img').style.translate], ['wood', 'rustle', () => { const u = document.querySelector('#view .gp-art img').getAttribute('src'); return u.length + ':' + u.slice(-24); }], ['mine', 'glint', () => document.querySelector('#view .gp-art .lw-spark').style.opacity]]) {
      await go(p, 'bestiary', 'topic:' + topic); await settle(p);
      assert.equal((await p.evaluate(() => DQ.life.debug().guide)).mode, mode, topic + ': ' + mode);
      const v = await sample(p, read, Array.from({ length: 40 }, (_, i) => i * .33)); assert.ok(new Set(v).size >= 2, topic + ' moves ' + [...new Set(v)].slice(0, 4).join(' '));
      await shot(p, 'guide-' + topic + '-1920'); }

    await go(p, 'collection'); await settle(p);
    const cs = await sample(p, () => [...document.querySelectorAll('#view .col-panel .lw-spark')].map(s => s.style.opacity + '@' + (s.parentElement.closest('.col-row.got') ? 'got' : 'other')).join(), Array.from({ length: 60 }, (_, i) => i * .23));
    assert.ok(cs.some(x => /0\.[1-9]/.test(x)), 'something found catches the light'); assert.ok(cs.every(x => !/other/.test(x)), 'only what you have found');
    await go(p, 'museum', 'museum'); await settle(p);
    const ms = await sample(p, () => [...document.querySelectorAll('#view .museum .lw-spark')].filter(s => +s.style.opacity > 0).map(s => !!s.closest('.mu-t.on, .mu-card')).join(), Array.from({ length: 60 }, (_, i) => i * .23));
    assert.ok(ms.some(x => x.includes('true')), 'a museum piece glints'); assert.ok(ms.every(x => !x.includes('false')), 'only found pieces');
    await shot(p, 'museum-1920');
    await go(p, 'skillsummary'); await settle(p);
    const sk = await p.evaluate(() => [...document.querySelectorAll('#view .skrow[data-a]')].filter(r => r.querySelector('.bar.lw-max')).map(r => r.dataset.a).sort());
    assert.deepEqual(sk, ['fishing', 'woodcutting'], 'the maxed bars shimmer, only those');

    /* ---- 2: hidden pauses ---- */
    await go(p, 'map'); await settle(p);
    const f0 = await p.evaluate(() => DQ.life.stats.frames); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => DQ.life.stats.frames) > f0, 'running while shown');
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    const f1 = await p.evaluate(() => DQ.life.stats.frames); await p.waitForTimeout(700); assert.equal(await p.evaluate(() => DQ.life.stats.frames), f1, 'nothing runs while hidden');
    await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(300); assert.ok(await p.evaluate(() => DQ.life.stats.frames) > f1, 'and it resumes');

    /* ---- 7: cheap ---- */
    for (const pg of [['map'], ['shop'], ['quests'], ['bestiary', 'topic:c:willowbrook']]) {
      await go(p, ...pg); await settle(p); await p.evaluate(() => { const s = DQ.life.stats; s.frames = 0; s.busyMs = 0; s.writes = 0; s.maxMs = 0; });
      await p.waitForTimeout(1500); const st = await p.evaluate(() => ({ ...DQ.life.stats })), T = await p.evaluate(() => DQ.LIFE.T.budget);
      assert.ok(st.frames > 3, pg[0] + ' frames ' + st.frames); /* enough frames to average; a loaded machine draws fewer */ assert.ok(st.busyMs / st.frames < T, `${pg[0]}: ${(st.busyMs / st.frames).toFixed(3)} ms a frame`);
      assert.ok(st.writes / st.frames < 30, `${pg[0]}: ${(st.writes / st.frames).toFixed(1)} writes a frame`);
      console.log(`  ${pg[0]}: ${(st.busyMs / st.frames).toFixed(3)} ms a frame (max ${st.maxMs.toFixed(2)}), ${(st.writes / st.frames).toFixed(1)} writes`); }

    /* ---- 6: calm ---- */
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); });
    for (const [pg, read] of [['map', canvasSum], ['shop', () => document.querySelector('.lw-keeper img').getAttribute('src').length], ['quests', () => [...document.querySelectorAll('img[data-folk]')].map(i => i.getAttribute('src').length).join()]]) {
      await go(p, pg); await settle(p); const v = await sample(p, read); assert.equal(new Set(v).size, 1, pg + ': calm stands still'); }
    await go(p, 'shop'); await settle(p); assert.equal(await p.evaluate(() => document.querySelector('.lw-keeper img').getAttribute('src')), await p.evaluate(() => DQ.life.keeperUrl(DQ.S.town, 'idle', +(document.querySelector('.lw-keeper img').dataset.fk || 1))), 'the keeper rests');
    await p.evaluate(() => DQ.sell('raw_shrimp', 1)); await p.waitForTimeout(100); assert.equal(await p.evaluate(() => document.querySelector('.lw-keeper img').getAttribute('src')), await p.evaluate(() => DQ.life.keeperUrl(DQ.S.town, 'idle', +(document.querySelector('.lw-keeper img').dataset.fk || 1))), 'and does not wave under calm');
    await go(p, 'museum', 'museum'); await settle(p); assert.ok((await sample(p, () => [...document.querySelectorAll('.lw-spark')].some(s => getComputedStyle(s).display !== 'none' && +s.style.opacity > 0))).every(x => !x), 'no glints under calm');
    await p.evaluate(() => { DQ.S.settings.reduceFx = false; document.documentElement.classList.remove('calm'); });

    /* ---- 3: the save and the game's rolls ---- */
    await p.evaluate(() => { DQ.sell = DQ.sell; });
    const rng = await p.evaluate(() => window.__rng.length); assert.equal(rng, 0, 'life never draws from Math.random');
    /* the purchase and sales above changed the save (they are the game's); the same fixture without them: */
    /* the pages themselves fill in a few empty records the first time they open (the game's own, idempotent), so a
       first pass opens each with life off; the second lets life run on each */
    const { p: q } = await start(b, 1440, 900), PAGES = [['map'], ['shop'], ['quests'], ['people'], ['bestiary', 'topic:c:willowbrook'], ['bestiary', 'topic:mine'], ['collection'], ['museum', 'museum'], ['skillsummary'], ['museum', 'museum']];
    await q.evaluate(() => { DQ.life.enabled = false; }); for (const pg of PAGES) await go(q, ...pg);
    await q.evaluate(() => { DQ.life.enabled = true; }); const a0 = await q.evaluate(() => window.__snap());
    for (const pg of PAGES) { await go(q, ...pg); await q.waitForTimeout(500); }
    const a1 = await q.evaluate(() => window.__snap()); assert.equal(a1, a0, 'the save is unchanged by life on every screen');
    assert.equal(await q.evaluate(() => window.__rng.length), 0); await q.close();
    assert.ok(snap0.length > 1000);

    /* ---- 5: the keeper covers nothing ---- */
    for (const [w, h] of [[1920, 1080], [1280, 720], [390, 844]]) {
      const { p: r } = await start(b, w, h); await go(r, 'shop'); await r.waitForTimeout(700);
      const res = await r.evaluate(() => { const box = document.querySelector('.lw-keeper'); if (!box || box.hidden) return { none: true }; const k = box.getBoundingClientRect(), head = box.parentElement, hr = head.getBoundingClientRect();
        const hit = [...head.querySelectorAll('h2,small,button,.tab,.btn,p,.k')].filter(e => { const o = e.getBoundingClientRect(); return o.width && k.left < o.right && k.right > o.left && k.top < o.bottom && k.bottom > o.top; }).map(e => e.textContent.trim().slice(0, 20));
        const img = box.querySelector('img'); return { hit, inside: k.left >= hr.left && k.right <= hr.right + .5 && k.top >= hr.top && k.bottom <= hr.bottom + .5, scale: img.offsetWidth / 64, sq: img.offsetHeight / 40 }; });
      if (!res.none) { assert.deepEqual(res.hit, [], `${w}: the keeper covers nothing`); assert.ok(res.inside, `${w}: inside the header`); assert.ok(Number.isInteger(res.scale) && res.scale === res.sq, `${w}: a whole-number scale ${res.scale}`); }
      console.log(`  keeper at ${w}x${h}: ${res.none ? 'left out (no room)' : res.scale + 'x'}`);
      await shot(r, `shop-${w}x${h}`); await r.close(); }

    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS polish life (browser)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
