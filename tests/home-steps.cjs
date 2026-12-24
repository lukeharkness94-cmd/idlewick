/* Home's step is always something the hero can do now, and its button lands on the thing it names (24 Dec 2026; the four
   faults in docs/evidence-2026-12.md, The first two hours).
   1. A shop step names one piece the hero can buy, and the shop opens with that piece picked.
   2. A restoration is not offered while everything it lacks is out of reach (a skill not learned, a level or a town not
      reached): Home takes the next material, then the next building, then the road.
   3. Nor while a crop only has to grow. A ripe one is harvested, seeds held are planted, seeds sold here are bought.
   4. Whatever Home offers to start, for each sample hero, does start.
   5. When all that is left of a quest is talking to somebody, that is the step. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright'); const { heroes } = require('./heroes-harness.cjs'); const { compilePage, loadPage } = require('./page-harness.cjs');
const url = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
/* 4, the whole game in Node: every restoration of every sample hero, in every town they have reached */
const steps = (() => { const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, bad = [], out = { n: 0, far: 0, copper: 0 }; Q.ui.render = () => {};
  for (const { name, save } of heroes(Q)) for (const town of Object.keys(save.towns)) for (const id of Object.keys(D.PROJECTS).filter(k => D.PROJECTS[k].town === town && !D.PROJECTS[k].relic)) {
    Q.S = JSON.parse(JSON.stringify(save)); Q.S.town = town; Q.act = null; Q.fxDirty(); Q.S.hp = Q.maxHp(); if (Q.S.projects[id]) continue;
    const n = Q.journeyNext(id), at = `${name}, ${town}, ${id}: ${n.title}`; if (n.blocked) continue; out.n++; if (n.far) out.far++; if (n.title === 'Mine copper ore') out.copper++;
    if (!Q.ui.DO[n.action]) bad.push(at + ' (no such button)'); let why = '';
    if (n.action === 'journeytask' && !Q.startAct(n.a, n.b, { quiet: true, onBlocked: m => { why = m; } })) bad.push(`${at} (${why})`); }
  assert.deepEqual(bad, [], 'every step Home offers starts'); assert.ok(out.n > 80, out.n + ' steps checked');
  assert.ok(out.copper, 'a bar whose ore was never held leads to the ore'); assert.ok(out.far, 'the last thing missing may be in another town'); return out.n; })();
/* 5, a quest whose last part is a visit (24 Dec 2026: Home used to send the hero for more shrimp for two hours once Mabel had her eight) */
{ const Q = loadPage(compilePage()).ctx.DQ, D = Q.data; Q.ui.render = () => {}; Q.save = () => true; const s = Q.newState('Sample', undefined, 'sword');
  Q.S = s; s.towns = { willowbrook: { visited: true } }; s.town = 'willowbrook'; s.q = { first_steps: { s: 'done' }, goblin_menace: { s: 'done' }, hungry_cook: { s: 'active', p: [7, 0], nq: 1 } }; for (const k of ['fishing', 'cooking']) s.unlocked[k] = true; s.inv = { raw_shrimp: 3, shrimp: 5 }; Q.fxDirty(); s.hp = Q.maxHp();
  const next = () => { const n = Q.journeyNext('boss'); return [n.action, n.a, n.b, n.title]; };
  assert.deepEqual([...next()].slice(0, 3), ['journeytask', 'recipe', 'cook_shrimp'], 'one more to cook'); s.q.hungry_cook.p[0] = 8;
  assert.deepEqual([...next()].slice(0, 3), ['qtalk', 'hungry_cook', 1], 'then two go to Orrin'); s.inv = { raw_shrimp: 3 }; assert.match(next()[3], /^Cook two shrimp for Orrin/); s.inv = {}; assert.match(next()[3], /^Catch shrimp for Orrin/);
  s.inv = { shrimp: 2 }; assert.ok(Q.questTalk('hungry_cook', 1)); Q.checkQuests && Q.checkQuests(); assert.notEqual(next()[0], 'qtalk', 'and it is over once he has them');
  s.q = { ...s.q, hungry_cook: { s: 'done' }, chiefs_end: { s: 'done' }, boar_hunt: { s: 'active', p: [10, 0, 6, 4], nq: 1 } }; s.towns = { willowbrook: { visited: true, boss: true }, mossbarrow: { visited: true } }; s.town = 'mossbarrow'; Q.fxDirty();
  assert.deepEqual([...next()].slice(0, 3), ['qtalk', 'boar_hunt', 1], 'the main road asks its questions too'); }
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.stack || e.message));
  try {
    await p.goto(url); await p.waitForFunction(() => window.DQ && DQ.ui && DQ.data); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForTimeout(500);
    await p.evaluate(() => {
      const Q = DQ, D = Q.data;
      window._hero = (lvls, town, towns, done) => { const s = Q.newState('Sample', undefined, 'sword'); for (const [k, l] of Object.entries(lvls)) { s.xp[k] = D.XPF[l]; s.unlocked[k] = true; } s.atkXp = D.XPF[lvls.melee || 1];
        s.towns = {}; towns.forEach((t, i) => s.towns[t] = { visited: true, boss: i < towns.length - 1 }); s.town = town; for (const q of done) s.q[q] = { s: 'done', p: D.QM[q].obj.map(o => o.n) };
        s.settings.tut = false; Q.S = s; Q.act = null; Q.fxDirty(); s.hp = Q.maxHp(); Q.closeModal(); return s; };
      window._home = () => { Q.closeModal(); Q.go('overview'); Q.ui.render(true); const n = document.querySelector('.home-next'), j = n.querySelector('.btn.primary'); return { title: n.querySelector('h2').textContent.trim(), text: n.innerText.replace(/\s+/g, ' '), label: j.textContent.trim(), act: j.dataset.do, a: j.dataset.a, b: j.dataset.b }; };
      window._press = () => document.querySelector('.home-next .btn.primary').click(); });
    /* 1 */
    const EARLY = ['first_steps', 'goblin_menace', 'hungry_cook', 'miners_pick', 'mq_smithing'];
    const rows = await p.evaluate(done => { const S = _hero({ melee: 7, defence: 6, hitpoints: 11, smithing: 3, mining: 4, woodcutting: 6, cooking: 5 }, 'willowbrook', ['willowbrook'], done);
      Object.assign(S.equip, { weapon: 'bronze_sword', head: 'bronze_helm' }); S.coins = 2600; DQ.give('bar_bronze', 6); DQ.give('bar_iron', 6); DQ.give('shrimp', 20); DQ.fxDirty();
      return DQ.prepAdvice('grubnash').filter(x => ['buy', 'upgrade'].includes(x.key)).map(x => ({ key: x.key, title: x.title, action: x.action, a: x.a, afford: x.afford, name: DQ.data.ITEMS[x.a].name, sold: DQ.data.SHOPS.willowbrook.includes(x.a) })); }, EARLY);
    assert.ok(rows.length, 'the shop has something for this hero');
    for (const r of rows) { assert.equal(r.action, 'bossshop'); assert.ok(r.sold, r.a + ' is sold here'); assert.ok(r.title.toLowerCase().includes(r.name.toLowerCase()), `the step names the piece: ${r.title}`); }
    for (const r of rows.filter(r => r.afford)) {
      const shop = await p.evaluate(async id => { DQ.go('overview'); DQ.ui.DO.bossshop(id); await new Promise(r => setTimeout(r, 300)); const buy = [...document.querySelectorAll('#view [data-do="buy"], #view [data-do="buyitem"], #view .btn')].find(e => /^Buy /.test(e.textContent.trim()) && e.dataset.a === id); return { view: DQ.ui.view, sel: DQ.ui.shopSelected.buy, buy: buy && buy.textContent.trim(), off: buy && buy.disabled }; }, r.a);
      assert.equal(shop.view, 'shop'); assert.equal(shop.sel, r.a, 'the shop opens on ' + r.name); assert.ok(shop.buy && !shop.off, `${r.name} can be bought there: ${JSON.stringify(shop)}`);
      const fit = await p.evaluate(async id => { await new Promise(r => setTimeout(r, 700)); const box = e => e.getBoundingClientRect(), btn = document.querySelector('#view .shop-task .shop-action > .btn'), pan = btn.closest('.shop-task'), card = document.querySelector(`#view .selected [data-a="${id}"], #view .selected[data-a="${id}"]`), c = card && box(card);
        return { right: box(btn).right <= box(pan).right - 5, money: box(btn.querySelector('.money')).right <= box(btn).right, card: !!c && c.top >= 0 && c.top < innerHeight - 60 }; }, r.a);
      assert.deepEqual(fit, { right: true, money: true, card: true }, `${r.name}: its button fits the panel and its card is on screen`); }
    /* 2: minute three, Farming not learned: the way to learn it is the step; once only a Hero level is left, something else is */
    const three = await p.evaluate(() => { const S = _hero({ fishing: 3, woodcutting: 3, cooking: 2 }, 'willowbrook', ['willowbrook'], ['first_steps']), D = DQ.data; S.coins = 200; S.stats.chop = 6;
      for (const k of Object.keys(D.PROJECTS)) if (D.PROJECTS[k].town === 'willowbrook' && k !== 'garden') S.projects[k] = true; const learn = DQ.journeyNext('garden'); S.journey = 'garden'; const h = _home(); _press(); const act = DQ.act && DQ.act.kind; DQ.stopAct(true);
      S.stats.chop = 15; const wait = DQ.journeyNext('garden'); S.journey = 'village'; const road = _home(); return { learn, h, act, wait, pick: DQ.workableRestoration() || null, road, hero: DQ.advLvl() }; });
    assert.match(three.learn.detail, /6 \/ 15 logs chopped, to learn Farming/); assert.equal(three.h.act, 'journeytask'); assert.equal(three.act, 'wood', 'and pressing it starts chopping'); assert.ok(three.hero < 5);
    assert.ok(three.wait.blocked, 'only a Hero level is left'); assert.equal(three.pick, null); assert.doesNotMatch(three.road.text, /Learn Farming/, 'Home takes the road instead: ' + three.road.text);
    /* carp at Fishing 4 */
    const pond = await p.evaluate(done => { const D = DQ.data, id = Object.keys(D.PROJECTS).find(k => /mill pond/i.test(D.PROJECTS[k].name)), S = _hero({ fishing: 4, woodcutting: 26, mining: 11, cooking: 6, smithing: 3, melee: 12, defence: 10, hitpoints: 12 }, 'mossbarrow', ['willowbrook', 'mossbarrow'], done);
      S.coins = 5000; for (const k of Object.keys(D.PROJECTS)) if (D.PROJECTS[k].town === 'mossbarrow' && k !== id && !D.PROJECTS[k].relic) S.projects[k] = true;
      const low = DQ.journeyNext(id), titles = []; S.homeAlt = false; titles.push(_home().label); S.homeAlt = true; titles.push(_home().label); S.xp.fishing = D.XPF[12]; DQ.fxDirty(); return { low, high: DQ.journeyNext(id), titles }; }, [...EARLY, 'chiefs_end']);
    assert.doesNotMatch(pond.low.title, /carp/i, 'not at Fishing 4: ' + pond.low.title); for (const t of pond.titles) assert.doesNotMatch(t, /carp/i, t); /* the card may list the carp among its needs; its button is something to do now */
    assert.ok(!pond.high.blocked, 'and it is offered once the level is there');
    /* 3 */
    const farm = await p.evaluate(done => { const D = DQ.data, S = _hero({ farming: 6, fishing: 5, woodcutting: 10, cooking: 5, melee: 6, hitpoints: 11 }, 'willowbrook', ['willowbrook'], done), out = {}; S.coins = 0; S.inv = {}; DQ.give('crop_onion', 50);
      const see = () => { const n = DQ.journeyNext('garden'); return [n.title, n.action, n.a, !!n.blocked]; };
      out.none = see(); S.coins = 5000; out.buy = see(); DQ.give('seed_potato', 10); out.plant = see(); DQ.ui.DO.tasteplant('potato'); out.planted = S.farm.plots.some(x => x.crop === 'potato'); out.growing = see(); out.pick = DQ.workableRestoration();
      S.gameTime = (S.gameTime || 0) + 1e9; out.ripe = see(); DQ.ui.DO.tasteharvest(); out.got = DQ.have('crop_potato'); return out; }, EARLY);
    const seeds = await p.evaluate(async () => { DQ.S.coins = 500; DQ.ui.DO.journeysupply('seed_potato'); await new Promise(r => setTimeout(r, 500)); return { view: DQ.ui.view, t: document.querySelector('#view .shop-task').innerText.replace(/\s+/g, ' ') }; });
    assert.equal(seeds.view, 'shop'); assert.match(seeds.t, /Potato seed/i, 'the shop opens on the seeds: ' + seeds.t.slice(0, 80));
    assert.ok(farm.none[3], 'no seeds and no coins: nothing to do'); assert.deepEqual(farm.buy.slice(1, 3), ['journeysupply', 'seed_potato']); assert.deepEqual(farm.plant.slice(1, 3), ['tasteplant', 'potato']);
    assert.ok(farm.planted); assert.ok(farm.growing[3], 'growing is not a step: ' + farm.growing[0]); assert.notEqual(farm.pick, 'garden'); assert.equal(farm.ripe[1], 'tasteharvest'); assert.ok(farm.got > 0);
    assert.deepEqual(errs, []); console.log(`PASS home-steps: shop steps name their piece, nothing out of reach or growing is offered, ${steps} restoration steps start`);
  } finally { await b.close(); } process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
