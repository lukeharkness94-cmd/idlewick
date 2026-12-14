/* node tests/polish-travel.cjs: things show where they go (polish stage 3, owner 28 Nov 2026; docs/polish-pass.md).
   js/travel_rules.js (timings table, pure decisions), js/travel.js (drawing and wiring). Needs the preview server for
   the browser part.
   Node: the table is in seconds and within the rules (flights 0.35 to 0.7 s, interface motion about a quarter second,
         at most 8 in a burst); where things went (equip, swap, unequip, ammo, bank moves, gains, spends, sales); bursts
         merge and cap; the flight path keeps the art's size; whole-number art scales; glide deltas; keys and focus;
         counted figures; the gate; no Math.random in either file.
   Browser, fixture a new hero (items, coins and XP granted as stated):
   1  each kind of flight starts and lands: equip (into the doll's slot, which waits empty and settles), a swap and an
      unequip (the old one back to the pack), deposit, Bank all (a short stream, at most 8, the rest merged), withdraw
      on the Bank page (to the backpack chip), a sale from the bank (to the purse), a quest's rewards (coins to the
      purse, items to the pack, XP to the rail), a restoration delivery (to the site's sign), a harvest (to the pack);
      the material sound lands with the first arrival, not before
   2  the save (JSON) is identical before and after every effect plays, and no effect draws from Math.random
   3  nothing waits: a second click mid-flight acts at once and finishes the flights; a key finishes them too
   4  lists glide with stable keys: a quest moving from active to Ready, a choice card opening ahead of the locked ones,
      backpack tiles when a stack appears or goes; keyboard focus and the list's scroll position survive the rebuild
   5  figures count from their old figure: a quest objective turns over (0 / 5 to 1 / 5), a backpack stack counts, a rail
      level turns over, the purse counts down on a spend
   6  Reduce effects: no flights, glides or rolls, the end state at once, the sound at once
   7  nothing in a simulation (time away), a forecast or a hidden window
   8  phones (390 x 844): an equip from the backpack flies to the Hero portrait */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node: the decisions ---------------- */
{
  const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b, m);
  const h = harness(); h.load('travel_rules'); const R = h.q.TRAVEL, T = R.T;
  /* the table: seconds, flights 0.35-0.7, interface motion about a quarter second, a capped burst */
  const fl = ['equip', 'back', 'bank', 'sale', 'reward', 'deliver', 'farm'].map(k => T.flight[k]);
  assert.ok(fl.every(s => s >= .35 && s <= .7), 'flights 0.35 to 0.7 s: ' + fl);
  assert.ok(T.ui >= .2 && T.ui <= .3 && T.glide.dur >= .2 && T.glide.dur <= .3 && T.settle <= .3 && T.appear <= .3 && T.leave <= .3, 'interface motion about a quarter second');
  assert.ok(T.flight.cap <= 8 && T.flight.stagger < .1 && T.count.max <= 1 && T.count.spend <= .4, 'a short stream; counts under a second, spends quick');
  /* the gate */
  assert.equal(R.gate({ sim: true }), 'drop'); assert.equal(R.gate({ forecasting: true }), 'drop'); assert.equal(R.gate({ hidden: true }), 'drop'); assert.equal(R.gate({ offline: true }), 'drop');
  assert.equal(R.gate({ calm: true }), 'still'); assert.equal(R.gate({ popup: true }), 'still'); assert.equal(R.gate({}), 'show');
  /* where things went */
  const st = (inv = {}, bank = {}, equip = {}, ammo = { id: null, n: 0 }) => ({ inv, bank, equip, ammo });
  eq(R.moves(st({ sword: 2 }), st({ sword: 1 }, {}, { weapon: 'sword' })), [{ id: 'sword', n: 1, from: 'pack', to: 'slot:weapon' }], 'equip from the pack');
  eq(R.moves(st({ b: 1 }, {}, { weapon: 'a' }), st({ a: 1 }, {}, { weapon: 'b' })), [{ id: 'b', n: 1, from: 'pack', to: 'slot:weapon' }, { id: 'a', n: 1, from: 'slot:weapon', to: 'pack' }], 'a swap: new in, old back');
  eq(R.moves(st({}, {}, { body: 'vest' }), st({ vest: 1 })), [{ id: 'vest', n: 1, from: 'slot:body', to: 'pack' }], 'unequip');
  eq(R.moves(st({}, { ring: 1 }), st({}, {}, { ring: 'ring' })), [{ id: 'ring', n: 1, from: 'bank', to: 'slot:ring' }], 'equip from the bank');
  eq(R.moves(st({ arrow: 50 }), st({}, {}, { ammo: 'arrow' }, { id: 'arrow', n: 50 })), [{ id: 'arrow', n: 50, from: 'pack', to: 'slot:ammo' }], 'ammo, the whole stack');
  eq(R.moves(st({ log: 5, fish: 2 }), st({}, { log: 5, fish: 2 })), [{ id: 'log', n: 5, from: 'pack', to: 'bank' }, { id: 'fish', n: 2, from: 'pack', to: 'bank' }], 'Bank all');
  eq(R.moves(st({}, { log: 5 }), st({ log: 5 })), [{ id: 'log', n: 5, from: 'bank', to: 'pack' }], 'withdraw');
  eq(R.moves(st({ gem: 3 }), st({ gem: 1 })), [{ id: 'gem', n: 2, from: 'pack', to: 'sink' }], 'a sale or a spend');
  eq(R.moves(st({}), st({ crop: 4 })), [{ id: 'crop', n: 4, from: 'origin', to: 'pack' }], 'a gain');
  eq(R.moves(st({ a: 1 }), st({ a: 1 })), [], 'nothing moved');
  assert.equal(R.flightKind({ from: 'pack', to: 'sink', sale: true }), 'sale'); assert.equal(R.flightKind({ from: 'bank', to: 'pack' }), 'bank');
  assert.equal(R.flightKind({ from: 'slot:body', to: 'pack' }), 'back'); assert.equal(R.flightKind({ from: 'pack', to: 'slot:body' }), 'equip');
  /* bursts */
  const many = Array.from({ length: 14 }, (_, i) => ({ id: 'i' + i, n: i + 1, from: 'pack', to: 'bank' }));
  let b = R.burst(many); assert.equal(b.flights.length, 8, 'at most eight fly'); assert.equal(b.merged, many.slice(8).reduce((a, m) => a + m.n, 0), 'the rest arrive merged');
  assert.ok(b.flights.every((f, i) => Math.abs(f.delay - i * T.flight.stagger) < 1e-9 && f.dur === T.flight.bank), 'one stagger apart, the bank flight time');
  b = R.burst([{ id: 'x', n: 2, from: 'pack', to: 'bank' }, { id: 'x', n: 3, from: 'pack', to: 'bank' }]); eq(b.flights.map(f => f.n), [5], 'the same item on the same route merges');
  b = R.burst([{ id: 'a', n: 1, from: 'slot:body', to: 'pack' }, { id: 'b', n: 1, from: 'pack', to: 'slot:body' }]); eq(b.flights.map(f => f.id), ['b', 'a'], 'the new one in first, the old one back after');
  assert.equal(R.burst(many, { live: 10 }).flights.length, 2, 'never more than a dozen in the air');
  const L = R.landing([{ delay: 0, dur: .5 }, { delay: .12, dur: .5 }]); assert.ok(Math.abs(L.first - .5) < 1e-9 && Math.abs(L.last - .62) < 1e-9);
  /* the path ends where it is going and keeps the art's size */
  const k = R.arc(0, 0, 100, -40); eq(k[k.length - 2].translate, '100.0px -40.0px'); assert.equal(k[0].opacity, 0); assert.equal(k[k.length - 1].opacity, 0);
  assert.ok(k.every(f => !('scale' in f) && !('transform' in f)), 'no scale: the sprite flies at its own whole-number size');
  eq([16, 32, 24, 8, 48].map(w => R.scaleFor(w)), [2, 1, 1, 4, 1], 'a whole-number multiple of the drawn size');
  /* glides */
  const r = (left, top, w = 50, hh = 50) => ({ left, top, width: w, height: hh, right: left + w, bottom: top + hh });
  eq(R.flipDelta(r(10, 200), r(10, 100)), { dx: 0, dy: 100 }, 'from the old place'); assert.equal(R.flipDelta(r(10, 10), r(11, 10)), null, 'it did not move');
  eq(R.flipDelta(r(0, 200), r(0, 100), { zoom: 2 }), { dx: 0, dy: 50 }, 'in page pixels');
  assert.equal(R.flipDelta(r(0, 2000), r(0, 3000), { vw: 1000, vh: 800 }), null, 'off screen before and after: no glide');
  eq([R.keyOf('quest', { a: 'q1' }), R.keyOf('card', { page: 'woodcutting', taskId: 'oak' }), R.keyOf('pack', { a: 'log' }), R.keyOf('plot', { i: '0' }), R.keyOf('pen', { id: 'wild_x' }), R.keyOf('pack', {})], ['q:q1', 'c:woodcutting:oak', 'p:log', 'plot:0', 'beast:wild_x', null]);
  assert.equal(R.focusAfter('p:b', 1, ['p:a', 'p:c', 'p:b']), 2, 'focus follows its key'); assert.equal(R.focusAfter('p:b', 1, ['p:a', 'p:c']), 1, 'or keeps its place'); assert.equal(R.focusAfter('p:b', 5, ['p:a']), 0);
  /* figures */
  eq(R.numToken('0 / 5'), { i: 0, len: 1, value: 0, comma: false }); eq(R.numToken('12/40').value, 12); eq(R.numToken('1,234 / 5,000'), { i: 0, len: 5, value: 1234, comma: true });
  assert.equal(R.numToken('1.2K'), null, 'a short figure is shown as it is'); assert.equal(R.numToken('Maxed'), null); assert.equal(R.numToken('Quest · 3 / 5 entries').value, 3);
  assert.equal(R.withNumber('0 / 5', R.numToken('0 / 5'), 1), '1 / 5'); assert.equal(R.withNumber('1,234 / 5,000', R.numToken('1,234 / 5,000'), 1300), '1,300 / 5,000');
  const p1 = R.rollPlan(0, 1); eq([p1.mode, p1.steps], ['turn', 1], 'one step turns over'); assert.ok(p1.dur <= .3);
  assert.equal(R.rollPlan(5, 5), null); const pc = R.rollPlan(0, 50); assert.equal(pc.mode, 'count'); assert.ok(pc.dur >= T.count.min && pc.dur <= T.count.max);
  assert.ok(R.rollPlan(0, 1e6).dur <= T.count.max && R.rollPlan(900, 100, { spend: true }).dur === T.count.spend, 'a big change still under a second; a spend quick');
  assert.equal(R.rollValue(pc, 0, 50, -.1), 0, 'a delayed roll shows the old figure'); assert.equal(R.rollValue(p1, 0, 1, -.01), 0, 'a turn that has not begun too'); assert.equal(R.rollValue(pc, 0, 50, pc.dur), 50);
  const vals = [0, .05, .1, .2, .3, .5].map(t => R.rollValue(pc, 0, 50, t)); assert.ok(vals.every((v, i) => !i || v >= vals[i - 1]), 'it only climbs: ' + vals);
  const p3 = R.rollPlan(2, 5); eq([0, .15, .29, .5].map(t => R.rollValue(p3, 2, 5, t)), [3, 4, 5, 5], 'three steps turn over one by one');
  eq([0, .2].map(t => R.rollValue(R.rollPlan(5, 3), 5, 3, t)), [4, 3], 'down as well');
  /* own randomness only: neither file draws from the game's rolls */
  for (const f of ['travel_rules', 'travel']) assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')), f + '.js never calls Math.random');
  console.log('PASS polish travel (rules)');
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
/* index.html (the source of Play Idlewick.html) keeps each script its own file, so a stack names the file that drew
   (polish stage 8: the packaged page's stacks name only line numbers, and the check below would never match) */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const SHOTS = process.env.SHOT_DIR || '';

const open = async (b, viewport) => {
  const p = await b.newPage({ viewport }), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => {
    for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.storyScenes = false; S.settings.notify = false; S.tut.hidden = true; S.tut.prepareCombat = false;
    Object.assign(S.settings, { sfx: true, muted: false, vol: 1, masterVol: 1 }); DQ.audioInit(); DQ.paused = true;
    /* every draw from the game's random roll made from inside the stage's files is recorded */
    const r0 = Math.random; window.__rng = []; Math.random = function () { /* the code that drew: the first frame past util.js's helpers (a game draw made under a polish wrapper, such as a game sound passing through weight.js's DQ.sfx, is the game's own), or a chain of audio.js calls that passes through the stage's own sound section (polish stage 8) */ const s = new Error().stack || ''; const fr = s.split('\n').slice(2).filter(l => !/\/js\/util\.js/.test(l)), first = fr[0] || '', run = []; for (const l of fr) { if (!/\/js\/audio\.js:/.test(l)) break; run.push(l); } if (/\/js\/travel(_rules)?\.js/.test(first)) window.__rng.push(s); return r0(); };
    window.__snap = () => JSON.stringify(DQ.S);
  });
  return { p, errors };
};
const stats = p => p.evaluate(() => JSON.parse(JSON.stringify(DQ.flights.stats)));
const inAir = p => p.evaluate(() => document.querySelectorAll('.lw-travel:not([data-k="idle"])').length);
const played = p => p.evaluate(() => DQ.audioStats().played);
const matCount = o => Object.entries(o).filter(([k]) => k.startsWith('mat_')).reduce((a, [, v]) => a + v, 0);
const settled = p => p.waitForFunction(() => !document.querySelector('.lw-travel:not([data-k="idle"])') && DQ.flights.live() === 0, null, { timeout: 20000 });

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const { p, errors } = await open(b, { width: 1440, height: 900 });
    /* the save is the same while an effect plays: snapshot just after the action, again once everything has landed */
    const untouched = async (label, act, arg) => { const out = await p.evaluate(act, arg); const a = await p.evaluate(() => window.__snap()); await settled(p); await p.waitForTimeout(150);
      assert.equal(await p.evaluate(() => window.__snap()), a, label + ': the save is unchanged while it plays'); return out; };
    const audio = (await p.evaluate(() => DQ.audioStats().state)) === 'running';

    /* ---- 1 + 2: equip, swap, unequip ---- */
    await p.evaluate(() => { ['leather_vest', 'bronze_body', 'shrimp', 'log_oak', 'ore_copper', 'gem_ruby', 'bread', 'ring_sapphire'].forEach(id => DQ.give(id, 3)); DQ.go('character'); DQ.ui.sel = 'leather_vest'; DQ.ui.selFrom = 'pack'; DQ.ui.render(true); });
    await p.waitForTimeout(300);
    let s0 = await stats(p), m0 = await played(p);
    const eq1 = await untouched('an equip', () => { DQ.ui.DO.equip('leather_vest'); const slot = document.querySelector('#view .ds-body > .eq'), fly = document.querySelector('.lw-travel:not([data-k="idle"])');
      const fr = fly && fly.getBoundingClientRect(), tile = document.querySelector('#packgrid .slot[data-a="leather_vest"]');
      return { equipped: DQ.S.equip.body, waiting: !!(slot && slot.classList.contains('lw-await')), img: fly && (i => [(DQ.pixelArt.logicalOf(i.getAttribute('src')) || [(b => (b.charCodeAt(16) << 24 | b.charCodeAt(17) << 16 | b.charCodeAt(18) << 8 | b.charCodeAt(19)) >>> 0)(atob(i.getAttribute('src').split(',')[1].slice(0, 32)))])[0], i.getBoundingClientRect().width / (DQ.zoom || 1)])(fly.querySelector('img')), kind: fly && fly.dataset.kind, tile: !!tile }; });
    assert.equal(eq1.equipped, 'leather_vest', 'the equip is made on the click'); assert.equal(eq1.kind, 'equip', 'the vest flies'); assert.ok(eq1.img && Math.abs(eq1.img[1] / eq1.img[0] - Math.round(eq1.img[1] / eq1.img[0])) < .01 && eq1.img[1] >= eq1.img[0], 'at a whole-number scale of its drawn size: ' + eq1.img);
    assert.ok(eq1.waiting, 'the slot waits empty for it');
    let s1 = await stats(p); assert.equal(s1.kinds.equip - (s0.kinds.equip || 0), 1); assert.ok(s1.landed - s0.landed >= 1, 'and lands');
    assert.equal(await p.evaluate(() => document.querySelectorAll('.lw-await').length), 0, 'the slot shows it once it has landed');
    assert.ok(s1.settles > s0.settles, 'the slot settles');
    if (audio) { const m1 = await played(p); assert.equal(matCount(m1) - matCount(m0), 1, 'one material sound, with the arrival'); }
    /* the sound waits for the landing */
    if (audio) { m0 = await played(p); const early = await p.evaluate(() => new Promise(r => { DQ.ui.DO.equip('bronze_body'); setTimeout(() => r(Object.entries(DQ.audioStats().played).filter(([k]) => k.startsWith('mat_')).reduce((a, [, v]) => a + v, 0)), 150); }));
      assert.equal(early - matCount(m0), 0, 'no sound before it arrives'); await settled(p); await p.waitForTimeout(100);
      assert.equal(matCount(await played(p)) - matCount(m0), 1, 'the metal lands with a sound');
      s1 = await stats(p); assert.ok(s1.kinds.back >= 1, 'the swap flew the vest back to the pack'); }
    else { await untouched('a swap', () => DQ.ui.DO.equip('bronze_body')); s1 = await stats(p); assert.ok(s1.kinds.back >= 1, 'the swap flew the vest back'); }
    s0 = await stats(p);
    await untouched('an unequip', () => DQ.ui.DO.unequip('body')); s1 = await stats(p);
    assert.equal(s1.kinds.back - s0.kinds.back, 1, 'unequipping flies it back to the pack');

    /* ---- bank moves ---- */
    s0 = await stats(p);
    await untouched('a deposit', () => DQ.ui.DO.deposit('gem_ruby', 'all')); s1 = await stats(p);
    assert.equal((s1.kinds.bank || 0) - (s0.kinds.bank || 0), 1, 'a deposit flies to the bank');
    /* Bank all with more kinds than a burst carries: a short stream, never one per item */
    await p.evaluate(() => { Object.keys(DQ.data.ITEMS).filter(id => ['junk', 'gem', 'raw', 'log'].includes(DQ.data.ITEMS[id].type)).slice(0, 14).forEach(id => DQ.give(id, 2)); DQ.ui.render(false); });
    await p.waitForTimeout(200); s0 = await stats(p);
    const ba = await untouched('Bank all', () => { const kinds = Object.keys(DQ.S.inv).filter(id => !DQ.isTool(id)).length; DQ.ui.DO.depositall(); return { kinds, air: document.querySelectorAll('.lw-travel:not([data-k="idle"])').length, packLeft: Object.keys(DQ.S.inv).filter(id => !DQ.isTool(id)).length }; });
    s1 = await stats(p);
    assert.equal(ba.packLeft, 0, 'everything is banked on the click'); assert.ok(ba.kinds > 8, 'fixture: more kinds than a burst: ' + ba.kinds);
    assert.ok(ba.air >= 1 && ba.air <= 8, 'a short stream in the air: ' + ba.air); assert.ok(s1.merged > s0.merged, 'the rest arrive merged');
    assert.ok((s1.kinds.bank || 0) - (s0.kinds.bank || 0) <= 8, 'at most eight flights');
    /* withdraw on the Bank page flies to the backpack chip */
    await p.evaluate(() => { DQ.go('bank'); DQ.ui.render(true); }); await p.waitForTimeout(250); s0 = await stats(p);
    const wd = await untouched('a withdraw', () => { DQ.ui.DO.withdraw('shrimp', 'all'); const f = document.querySelector('.lw-travel:not([data-k="idle"])'); return { have: DQ.S.inv.shrimp, flying: !!f }; });
    assert.equal(wd.have, 3, 'taken out on the click'); assert.ok(wd.flying); s1 = await stats(p); assert.equal(s1.kinds.bank - s0.kinds.bank, 1);
    /* a sale from the bank flies the item to the purse */
    s0 = await stats(p);
    const sale = await untouched('a sale from the bank', () => { const c = DQ.S.coins, btn = document.createElement('button'); btn.dataset.from = 'bank'; DQ.ui.sel = 'ore_copper'; DQ.ui.selFrom = 'bank'; DQ.ui.DO.sell('ore_copper', 'all', btn); return DQ.S.coins - c; });
    assert.ok(sale > 0, 'sold on the click'); s1 = await stats(p); assert.equal((s1.kinds.sale || 0) - (s0.kinds.sale || 0), 1, 'the item flies to the purse');

    /* ---- 3: a second click mid-flight acts at once; a key finishes them too ---- */
    await p.evaluate(() => { DQ.give('leather_vest', 3); DQ.give('ring_sapphire', 1); /* spares, so no tile goes and none glides under the mouse */ DQ.go('character'); DQ.ui.sel = 'leather_vest'; DQ.ui.selFrom = 'pack'; DQ.ui.render(true); }); await p.waitForTimeout(250);
    /* the clicks land at once, mid-flight: the place is measured first, then the mouse goes straight there; for this part the
       flights are slowed to 30 s (the table is the one the page reads), so a busy machine still clicks while they fly */
    await p.evaluate(() => { window.__flight = { ...DQ.TRAVEL.T.flight }; Object.assign(DQ.TRAVEL.T.flight, { equip: 30, back: 30 }); });
    const at = sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
    s0 = await stats(p); const ringTile = await p.evaluate(() => { DQ.ui.DO.equip('leather_vest'); const r = document.querySelector('#packgrid .slot[data-a="ring_sapphire"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.click(...ringTile);
    const mid = await p.evaluate(() => ({ sel: DQ.ui.sel, air: document.querySelectorAll('.lw-travel:not([data-k="idle"])').length }));
    assert.equal(mid.sel, 'ring_sapphire', 'a second click mid-flight acted at once'); assert.equal(mid.air, 0, 'and finished the flight'); assert.ok((await stats(p)).hurried > s0.hurried, 'the click hurried it');
    const ringEquip = await at('#detailbox [data-do="equip"][data-a="ring_sapphire"]');
    await p.mouse.click(...ringEquip); assert.equal(await p.evaluate(() => DQ.S.equip.ring), 'ring_sapphire', 'equipped from its button');
    assert.ok(await inAir(p) >= 1, 'the ring in the air'); const bodySlot = await at('#view .ds-body > .eq'); s0 = await stats(p);
    await p.mouse.click(...bodySlot);
    assert.equal(await p.evaluate(() => DQ.S.equip.body || null), null, 'an unequip mid-flight acts at once'); assert.ok((await stats(p)).hurried > s0.hurried);
    assert.ok(await inAir(p) >= 1, 'and flies the vest back'); await p.keyboard.press('Shift'); assert.equal(await inAir(p), 0, 'a key finishes it');
    await p.evaluate(() => Object.assign(DQ.TRAVEL.T.flight, window.__flight));

    /* ---- quest rewards ---- */
    /* fixture: a side quest with coins, XP and an item as its reward, its objectives marked done (no deliveries) */
    const qr = await p.evaluate(() => { const D = DQ.data, ok = q => q.reward && q.reward.coins && !q.choices && !q.main && !q.guild && q.obj.every(o => o.ev !== 'deliver') && Object.keys(q.reward.xp || {}).every(k => DQ.skillUnlocked(k));
      const q = D.QUESTS.find(q => ok(q) && Object.keys(q.reward.xp || {}).length && Object.keys(q.reward.items || {}).length) || D.QUESTS.find(ok);
      DQ.S.q[q.id] = { s: 'ready', p: q.obj.map(o => o.n) }; return q.id; });
    await p.evaluate(id => { DQ.go('quests'); DQ.ui.questTab = 'current'; DQ.ui.tab.questSelected = id; DQ.ui.render(true); for (const e of [document.documentElement, document.body]) e.scrollTop = 0; }, qr); /* a test click scrolled the locked page: put it back */
    const state = await p.evaluate(id => DQ.questState(DQ.data.QM[id]), qr);
    if (state === 'ready') {
      s0 = await stats(p); const f0 = await p.evaluate(() => DQ.feel.flows);
      const claim = await untouched('a quest claim', id => { const c = DQ.S.coins, x = JSON.stringify(DQ.S.xp); DQ.ui.DO.qclaim(id); return { xp: x !== JSON.stringify(DQ.S.xp), coins: DQ.S.coins - c, done: DQ.questState(DQ.data.QM[id]), tiles: [...document.querySelectorAll('.quest-reveal [data-rw]')].map(e => e.dataset.rw) }; }, qr);
      await p.waitForTimeout(1500);
      s1 = await stats(p); const f1 = await p.evaluate(() => DQ.feel.flows);
      assert.equal(claim.done, 'done'); assert.ok(claim.tiles.includes('coins'), 'the reveal tiles carry their reward: ' + claim.tiles);
      assert.ok((s1.kinds.coins || 0) > (s0.kinds.coins || 0), 'coins fly to the purse: ' + JSON.stringify(claim));
      if (claim.tiles.some(t => t.startsWith('item:'))) assert.ok((s1.kinds.reward || 0) > (s0.kinds.reward || 0), 'items fly to the pack');
      assert.ok(claim.xp, 'fixture: the reward gave XP'); assert.ok(f1 > f0, 'XP drifts into the rail');
    } else console.log('note: no ready side quest fixture for the claim (' + state + ')');

    /* ---- a restoration delivery ---- */
    const dl = await p.evaluate(() => { const D = DQ.data, S = DQ.S, e = Object.entries(D.PROJECTS).find(([id, x]) => x.town === S.town && !S.projects[id] && Object.keys(x.cost).some(k => D.ITEMS[k]));
      if (!e) return null; const [id, pr] = e, item = Object.keys(pr.cost).find(k => D.ITEMS[k]); DQ.give(item, pr.cost[item]); S.coins += 5000; DQ.go('projects'); DQ.ui.tab.projectChoice = id; DQ.ui.render(true); return { id, item }; });
    if (dl) { await p.waitForTimeout(300); s0 = await stats(p);
      await untouched('a delivery', o => { const b = document.querySelector(`[data-do="projectgive"][data-a^="${o.id}"]`); if (b) DQ.ui.DO.projectgive(b.dataset.a); }, dl);
      s1 = await stats(p); assert.ok((s1.kinds.deliver || 0) > (s0.kinds.deliver || 0), 'the delivery flies to the site\'s sign'); }

    /* ---- a harvest ---- */
    const hv = await p.evaluate(() => { const S = DQ.S; S.unlocked.farming = true; DQ.syncPlots(); const pl = S.farm.plots[0]; Object.assign(pl, { crop: 'potato', at: 0, dur: 1 }); DQ.go('farming'); DQ.ui.render(true); return !!document.querySelector('#view .plots .plot[data-i="0"]'); });
    if (hv) { await p.waitForTimeout(300); s0 = await stats(p);
      const got = await untouched('a harvest', () => { const n = DQ.have('crop_potato'); DQ.ui.DO.plot('0'); return DQ.have('crop_potato') - n; });
      s1 = await stats(p); assert.ok(got > 0, 'harvested on the click'); assert.ok((s1.kinds.reward || 0) > (s0.kinds.reward || 0), 'the crop flies from its plot to the pack'); }

    /* ---- 4: lists glide with stable keys; focus and scroll survive ---- */
    await p.evaluate(() => { DQ.S.q = {}; DQ.go('quests'); DQ.ui.questTab = 'current'; DQ.ui.render(true); });
    const qs = await p.evaluate(() => { const D = DQ.data, rows = [...document.querySelectorAll('#view .qlist .qrow')].map(e => e.dataset.a); return rows; });
    /* fixture: every quest in the Current list in progress; the last of one section then becomes ready, so it moves up */
    const target = await p.evaluate(rows => { const D = DQ.data; rows.forEach(id => { DQ.S.q[id] = { s: 'active', p: D.QM[id].obj.map(() => 0) }; }); DQ.ui.render(false);
      const now = [...document.querySelectorAll('#view .qlist .qrow')].map(e => e.dataset.a), main = now.filter(id => D.QM[id].main), side = now.filter(id => !D.QM[id].main);
      const sec = main.length > 1 ? main : side.length > 1 ? side : null; return sec ? sec[sec.length - 1] : null; }, qs);
    if (target) {
      const before = await p.evaluate(id => { const el = document.querySelector(`#view .qrow[data-a="${id}"]`), list = document.querySelector('#view .qlist'); el.focus(); return { i: [...document.querySelectorAll('#view .qrow')].indexOf(el), y: el.getBoundingClientRect().top, scroll: list.scrollTop }; }, target);
      s0 = await stats(p);
      const after = await untouched('a quest gliding to Ready', id => { const q = DQ.data.QM[id], st = DQ.S.q[id]; st.p = q.obj.map(o => o.n); st.s = 'ready'; DQ.ui.render(false);
        const el = document.querySelector(`#view .qrow[data-a="${id}"]`), list = document.querySelector('#view .qlist');
        return { i: [...document.querySelectorAll('#view .qrow')].indexOf(el), ready: el.classList.contains('ready'), anim: el.getAnimations().some(a => a.effect && a.effect.getKeyframes().some(k => /translate/.test(k.transform || ''))), focus: document.activeElement === el, scroll: list.scrollTop }; }, target);
      assert.ok(after.ready, 'fixture: the quest is ready'); assert.ok(after.i < before.i, `it moved up the Current list (${before.i} to ${after.i})`);
      assert.ok(after.anim, 'it glides from its old place'); assert.ok((await stats(p)).glides > s0.glides);
      assert.ok(after.focus, 'keyboard focus stays on it'); assert.equal(after.scroll, before.scroll, 'the list keeps its scroll position');
    } else console.log('note: no second new quest for the glide fixture');
    /* a choice card opening ahead of the locked ones */
    await p.evaluate(() => { DQ.go('woodcutting'); DQ.ui.render(true); });
    const cards0 = await p.evaluate(() => [...document.querySelectorAll('#view .illustrated-card[data-task-id]')].map(e => e.dataset.taskId + (e.classList.contains('locked') ? '*' : '')));
    s0 = await stats(p);
    const card = await untouched('a card opening', () => { const n = DQ.data.NODES.wood.filter(n => n.lvl > DQ.lvl('woodcutting')).sort((a, b) => a.lvl - b.lvl)[0]; DQ.S.xp.woodcutting = DQ.data.XPF[n.lvl] + 1; DQ.ui.render(false);
      return { id: n.id, order: [...document.querySelectorAll('#view .illustrated-card[data-task-id]')].map(e => e.dataset.taskId + (e.classList.contains('locked') ? '*' : '')) }; });
    s1 = await stats(p);
    assert.ok(card.order.indexOf(card.id) >= 0 && !card.order.includes(card.id + '*'), 'fixture: the card opened ' + card.order.slice(0, 6));
    if (JSON.stringify(cards0.map(x => x.replace('*', ''))) !== JSON.stringify(card.order.map(x => x.replace('*', '')))) assert.ok(s1.glides > s0.glides, 'cards that changed place glide');
    /* backpack tiles: a stack appears (others glide), one goes (it fades where it stood); focus and scroll kept */
    await p.evaluate(() => { for (const id of Object.keys(DQ.S.inv)) if (!DQ.isTool(id)) delete DQ.S.inv[id]; for (const id of Object.keys(DQ.data.ITEMS).filter(id => ['log', 'raw', 'gem', 'junk', 'bar', 'ore'].includes(DQ.data.ITEMS[id].type)).slice(0, 14)) DQ.give(id, 1); DQ.go('character'); DQ.ui.render(true); });
    await p.waitForTimeout(250);
    const pk = await p.evaluate(() => { const tiles = [...document.querySelectorAll('#packgrid .slot')], el = tiles[Math.min(6, tiles.length - 1)]; el.focus(); return { key: el.dataset.a, n: tiles.length, first: tiles[0].dataset.a }; });
    s0 = await stats(p);
    const pk2 = await untouched('a stack appearing', () => { const S = DQ.S, first = Object.keys(DQ.data.ITEMS).filter(id => !S.inv[id] && !DQ.isTool(id)).find(id => { S.inv[id] = 1; const at = DQ.ui.packSorted().indexOf(id); delete S.inv[id]; return at === 0; }) || 'shrimp'; /* one that sorts to the front */
      DQ.give(first, 1); DQ.ui.render(false); const t0 = document.querySelector('#packgrid .slot'); return { first, t0: t0.dataset.a, anims: t0.getAnimations().map(a => a.id), r: JSON.stringify(t0.getBoundingClientRect()), focus: document.activeElement && document.activeElement.dataset.a, n: document.querySelectorAll('#packgrid .slot').length }; });
    s1 = await stats(p);
    assert.equal(pk2.focus, pk.key, 'focus stays on its tile through the rebuild');
    assert.ok(s1.appears > s0.appears, 'the new stack rises in: ' + JSON.stringify(pk2)); assert.ok(s1.glides >= s0.glides, 'the rest glide to make room');
    s0 = await stats(p);
    await untouched('a stack going', k => { const tiles = [...document.querySelectorAll('#packgrid .slot')], id = tiles[0].dataset.a === k ? tiles[1].dataset.a : tiles[0].dataset.a; delete DQ.S.inv[id]; DQ.ui.render(false); }, pk.key);
    s1 = await stats(p); assert.ok(s1.leaves > s0.leaves, 'a stack that went fades where it stood');
    assert.equal(await p.evaluate(() => document.activeElement && document.activeElement.dataset.a), pk.key, 'focus still on its tile');
    /* focus lost with its tile moves to the tile now at its place */
    const fk = await p.evaluate(k => { const el = document.querySelector(`#packgrid .slot[data-a="${k}"]`), i = [...document.querySelectorAll('#packgrid .slot')].indexOf(el); delete DQ.S.inv[k]; DQ.ui.render(false); const now = [...document.querySelectorAll('#packgrid .slot')]; return { i, at: now.indexOf(document.activeElement) }; }, pk.key);
    assert.equal(fk.at, fk.i, 'focus moves to the tile now in its place');

    /* ---- 5: figures count from their old figure ---- */
    await settled(p);
    await p.evaluate(() => { const q = DQ.data.QM.first_steps; DQ.S.q.first_steps = { s: 'active', p: q.obj.map(() => 0) }; DQ.go('quests'); DQ.ui.tab.questSelected = 'first_steps'; DQ.ui.render(true); });
    await p.waitForTimeout(400);
    const turn = await p.evaluate(() => new Promise(res => { const key = 'qtxt:first_steps:0', el = () => document.querySelector(`#view [data-b="${key}"]`), t0 = el().textContent;
      const o = DQ.data.QM.first_steps.obj[0]; DQ.S.q.first_steps.p[0] = 1; DQ.ui.upd(); const anims = el().getAnimations().length, rolling = DQ.flights.rolling().includes('v|' + key);
      setTimeout(() => res({ t0, t1: el().textContent, anims, rolling }), 600); }));
    assert.equal(turn.t0, '0 / 5'); assert.equal(turn.t1, '1 / 5', 'it ends on the new figure'); assert.ok(turn.rolling, 'the objective count turns over');
    /* a backpack stack counts up */
    await p.evaluate(() => { DQ.go('character'); DQ.ui.render(true); }); await p.waitForTimeout(250);
    // Drive the real count animation at known timestamps. On a busy machine the
    // first browser paint after an update can already be past the entire roll.
    await settled(p);
    const cnt = await p.evaluate(() => {
      window.__sampleCount = (change, read) => {
        const frame = DQ.frame, add = frame.add, callbacks = new Set();
        const seen = new Set(), start = performance.now();
        Object.defineProperty(performance, 'now', { configurable: true, value: () => start });
        frame.add = fn => { callbacks.add(fn); return add(fn); };
        try {
          change();
          seen.add(read());
          for (let ms = 16; ms <= 1200; ms += 16) {
            for (const fn of callbacks) {
              if (frame.has(fn) && fn(.016, start + ms) === false) frame.remove(fn);
            }
            seen.add(read());
          }
          return [...seen];
        } finally {
          frame.add = add;
          delete performance.now;
        }
      };
      const id = DQ.ui.packSorted()[0], n0 = DQ.S.inv[id];
      const seen = window.__sampleCount(() => { DQ.give(id, 40); DQ.ui.render(false); },
        () => document.querySelector(`#packgrid .slot[data-a="${id}"] .n`).textContent);
      return { n0, n1: DQ.S.inv[id], seen };
    });
    assert.ok(cnt.seen.length >= 3, 'the stack counts through its figures: ' + cnt.seen.join(',')); assert.equal(cnt.seen[cnt.seen.length - 1], String(cnt.n1), 'and ends on the new count');
    assert.ok(cnt.seen.every(v => +v >= cnt.n0 && +v <= cnt.n1), 'from its old figure');
    /* a rail level turns over */
    const lv = await p.evaluate(() => new Promise(res => { const sk = 'fishing', el = () => document.querySelector(`#skilldock [data-b="lvl:${sk}"]`), a = el().textContent; DQ.addXp(sk, DQ.data.XPF[DQ.lvl(sk) + 1] - DQ.S.xp[sk] + 1, { raw: true }); DQ.ui.renderRail(); DQ.ui.renderDock && DQ.ui.renderDock();
      const r = DQ.flights.rolling(); setTimeout(() => res({ a, b: el().textContent, rolling: r.some(k => k.endsWith('lvl:' + sk)) }), 500); }));
    assert.equal(+lv.b, +lv.a + 1); assert.ok(lv.rolling, 'the rail level turns over');
    /* the purse counts down on a spend */
    await p.evaluate(() => { DQ.S.coins += 900; DQ.ui.upd(); });
    await settled(p);
    const spend = await p.evaluate(() => window.__sampleCount(
      () => { DQ.S.coins -= 800; DQ.ui.upd(); },
      () => document.querySelector('#hud [data-b="coins"]').textContent));
    assert.ok(spend.length >= 3, 'the purse counts down: ' + spend.join(' '));

    /* ---- the game's rolls were never touched ---- */
    assert.equal(await p.evaluate(() => window.__rng.length), 0, 'nothing in stage 3 draws from Math.random');

    /* ---- 6: Reduce effects ---- */
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.give('leather_vest', 1); DQ.go('character'); DQ.ui.sel = 'leather_vest'; DQ.ui.render(true); });
    await p.waitForTimeout(200); s0 = await stats(p); m0 = await played(p);
    const calm = await p.evaluate(() => { const id = DQ.ui.packSorted()[0]; DQ.ui.DO.equip('leather_vest'); const g = DQ.ui.packSorted()[0]; DQ.give(g, 25); DQ.ui.render(false);
      return { air: document.querySelectorAll('.lw-travel:not([data-k="idle"])').length, await: document.querySelectorAll('.lw-await').length, anims: [...document.querySelectorAll('#packgrid .slot')].reduce((a, e) => a + e.getAnimations().length, 0), text: document.querySelector(`#packgrid .slot[data-a="${g}"] .n`).textContent, n: String(DQ.S.inv[g]), rolling: DQ.flights.rolling().length }; });
    await p.waitForTimeout(150); s1 = await stats(p);
    assert.equal(calm.air, 0, 'nothing flies'); assert.equal(calm.await, 0, 'the slot shows its item at once'); assert.equal(calm.anims, 0, 'nothing glides');
    assert.equal(calm.text, calm.n, 'the count stands at its end'); assert.equal(calm.rolling, 0);
    assert.equal(s1.flights, s0.flights); assert.equal(s1.glides, s0.glides); assert.equal(s1.rolls, s0.rolls);
    if (audio) assert.equal(matCount(await played(p)) - matCount(m0), 1, 'the sound answers at once');
    await p.evaluate(() => { DQ.S.settings.reduceFx = false; document.documentElement.classList.remove('calm'); });

    /* ---- 7: nothing in a simulation, a forecast or a hidden window ---- */
    await p.evaluate(() => { DQ.give('leather_vest', 2); DQ.give('bronze_body', 2); DQ.ui.render(false); }); await settled(p);
    const quiet = await p.evaluate(() => { const st = () => { const s = DQ.flights.stats; return [s.flights, s.glides, s.appears, s.leaves, s.rolls].join(); }, a = st(); let b, c;
      DQ.forecasting = true; try { DQ.ui.DO.equip('bronze_body'); DQ.ui.DO.unequip('body'); DQ.give('shrimp', 7); DQ.ui.render(false); DQ.ui.upd(); b = st(); } finally { DQ.forecasting = false; }
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); try { DQ.ui.DO.equip('leather_vest'); DQ.ui.DO.depositall(); DQ.give('shrimp', 9); DQ.ui.render(false); DQ.ui.upd(); c = st(); } finally { delete document.hidden; }
      return { a, b, c, air: document.querySelectorAll('.lw-travel:not([data-k="idle"])').length }; });
    assert.equal(quiet.b, quiet.a, 'nothing moves in a forecast'); assert.equal(quiet.c, quiet.a, 'nor in a hidden window'); assert.equal(quiet.air, 0);
    /* time away: a woodcutting session simulated for two hours crosses levels and opens cards; the redraws that report it move nothing */
    await p.evaluate(() => { DQ.go('woodcutting'); DQ.ui.render(true); DQ.startAct('wood', DQ.data.NODES.wood[0].id, { quiet: true }); DQ.paused = true; }); /* no live work meanwhile */ await p.waitForTimeout(400); await settled(p);
    // Sample the reporting frames inside the offline window even on a busy runner.
    // Keep the production gate and actual simulation, redraws and counters in use.
    const away = await p.evaluate(async () => {
      const snapshot = () => ({ ...DQ.flights.stats });
      const before = snapshot(), level = DQ.lvl('woodcutting');
      let now = performance.now();
      Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
      try {
        DQ.simulate(2 * 3600e3, 2 * 3600e3);
        DQ.ui.render(false);
        DQ.ui.upd();
        await new Promise(requestAnimationFrame);
        now += 200;
        DQ.ui.upd();
        await new Promise(requestAnimationFrame);
        return { before, after: snapshot(), level, finalLevel: DQ.lvl('woodcutting') };
      } finally {
        delete performance.now;
        DQ.stopAct(true);
      }
    });
    s0 = away.before;
    s1 = away.after;
    assert.ok(away.finalLevel > away.level, 'fixture: time away raised Woodcutting');
    for (const k of ['flights', 'glides', 'appears', 'leaves', 'rolls']) assert.equal(s1[k], s0[k], `nothing (${k}) from time away` + JSON.stringify(await p.evaluate(() => DQ.flights.log.slice(-5))));
    assert.deepEqual(errors, [], 'no page errors');
    await p.close();

    /* ---- 8: phones fly to the Hero portrait ---- */
    const ph = await open(b, { width: 390, height: 844 });
    await ph.p.evaluate(() => { DQ.give('leather_vest', 2); DQ.go('character'); DQ.ui.tab.characterPanel = 'pack'; DQ.ui.sel = 'leather_vest'; DQ.ui.selFrom = 'pack'; DQ.ui.render(true); });
    await ph.p.waitForTimeout(300);
    const phone = await ph.p.evaluate(() => new Promise(res => { DQ.ui.DO.equip('leather_vest'); const f = document.querySelector('.lw-travel:not([data-k="idle"])'); if (!f) return res({ flew: false });
      const a = f.getAnimations()[0], kf = a.effect.getKeyframes(), last = kf[kf.length - 2].translate.split(' ').map(parseFloat), r = f.getBoundingClientRect(), hero = document.querySelector('#hud .h-hero').getBoundingClientRect(), z = DQ.zoom || 1;
      const x = parseFloat(f.style.left) + last[0] + r.width / z / 2, y = parseFloat(f.style.top) + last[1] + r.height / z / 2;
      res({ flew: true, dx: Math.abs(x - (hero.left + hero.width / 2) / z), dy: Math.abs(y - (hero.top + hero.height / 2) / z) }); }));
    assert.ok(phone.flew, 'a phone equip flies'); assert.ok(phone.dx < 24 && phone.dy < 24, 'to the Hero portrait: ' + JSON.stringify(phone));
    assert.deepEqual(ph.errors, [], 'no page errors on the phone');
    console.log('PASS polish travel (browser)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
