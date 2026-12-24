/* node tests/polish-remember.cjs: the world remembers (polish stage 7, owner 28 Nov 2026: "The world remembers"; what
   the player has done stays visible). js/remember_rules.js (timings table, the one layout table, pure decisions),
   js/remember.js (drawing and wiring into the hearth, js/hearth.js). The overlap of every piece and hotspot at three
   screen sizes is tests/hearth-overlap.cjs. Needs the preview server for the browser part.
   Node: the table is in seconds; every new slot lies inside the room and covers none of the room's fixed pieces, the
         hero, the rug or another slot (a slip sits on its board); a full row ends in "+N"; the rack takes the best tool
         of each family you own, in D.TOOLS order; a swap is noticed only against what was seen; the glint's timing and
         calm; only finished, known, unlocked guide entries are pinned, the furthest along first; every sketch is drawn;
         the boots' wear by towns reached; the done goals are the last few of the main chain; the plan's labels and
         actions; the gate; no Math.random and no writes to the save in either file.
   Browser, fixture a new hero (then granted as stated):
   1  a new hero's room has only the boots (new); giving a bronze pickaxe hangs it on the rack, which opens Tools
   2  upgrading it swaps it on the rack and the new one catches the light once; under Reduce effects it simply shows
   3  a fish caught 1,500 times (every entry) is pinned and opens its guide page; one short of it, a secret recipe never
      heard of and a creature never met are not; a creature fully researched is
   4  finishing First Steps leaves its slip on the board and in the note's tooltip; walking to four towns wears the boots
   5  the save (JSON) is unchanged and Math.random untouched by everything above; nothing in a forecast */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node: the decisions ---------------- */
{
  const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b, m);
  const h = harness(); h.load('remember_rules'); const R = h.q.REMEMBER, D = h.q.data, T = R.T;
  /* the table: seconds */
  assert.ok(T.swap.delay > 0 && T.swap.delay < .5 && T.swap.glint >= .5 && T.swap.glint <= 1.5, 'the glint is under a second and a half');
  assert.ok(T.ui >= .2 && T.ui <= .3, 'interface motion about a quarter second');
  /* the layout: every new slot inside the room, on no fixed piece, the hero, the rug or another slot */
  const all = R.boxes(), mine = all.filter(b => /^(tools|pages|slips|boots|bells|magic_\w+):/.test(b.key));
  assert.ok(mine.length >= 12, 'the new slots are in the table');
  for (const b of mine) assert.ok(R.inside(b, R.ROOM), b.key + ' inside the room');
  for (const b of mine) for (const o of all) { if (o === b || (b.key === 'tools:rail' && /^tools:\d/.test(o.key)) || (o.key === 'tools:rail' && /^tools:\d/.test(b.key))) continue;
    if (R.sits(b, o)) { assert.ok(Array.isArray(b.on) ? b.x >= o.x && b.x + b.w <= o.x + o.w && b.y + b.h > o.y && b.y + b.h <= o.y + o.h + 1 : R.inside(b, o), `${b.key} sits on its ${o.key}`); continue; }
    if (/^(tools|pages|slips|boots|bells|magic_\w+):/.test(o.key) || o.key in R.FIXED) assert.ok(!R.hit(b, o), `${b.key} covers ${o.key}`); }
  /* the tools hang under the rail, not on it */
  for (const [x, y] of R.SLOTS.tools.slots) assert.ok(y >= R.SLOTS.tools.rail.y + R.SLOTS.tools.rail.h && x >= R.SLOTS.tools.rail.x && x + 16 <= R.SLOTS.tools.rail.x + R.SLOTS.tools.rail.w, 'a tool hangs under the rail');
  eq(R.overlaps([{ key: 'a', x: 0, y: 0, w: 4, h: 4 }, { key: 'b', x: 3, y: 3, w: 4, h: 4 }, { key: 'c', x: 1, y: 1, w: 3, h: 3, on: 'a' }, { key: 'd', x: 4, y: 0, w: 2, h: 2 }]), [['a', 'b'], ['b', 'c']], 'overlaps: touching is fine, a piece on its host is fine');
  /* a full row ends in "+N" */
  const seven = Array.from({ length: 7 }, (_, i) => ({ key: 'k' + i, name: 'N' + i, act: ['go', 'tools'] })), r7 = R.row('tools', seven);
  eq(r7.map(e => e.key), ['k0', 'k1', 'k2', 'k3', 'tools:more']); assert.equal(r7[4].more, 3); assert.equal(r7[4].label, '3 more: N4, N5, N6');
  eq(r7.map(e => [e.x, e.y]), JSON.parse(JSON.stringify(R.SLOTS.tools.slots)), 'fixed slots, in order');
  eq(R.row('tools', seven.slice(0, 5)).map(e => e.key), ['k0', 'k1', 'k2', 'k3', 'k4'], 'five fit exactly');
  /* the rack: the best tool of each family you own, D.TOOLS order */
  const tiers = { fishing: 0, woodcutting: 2.5, mining: .5, thieving: 0, farming: 5 };
  eq(R.rackTools(D.TOOLS, tiers).map(t => t.id), ['tool_axe_2.5', 'tool_pick_0.5', 'tool_hoe_5']);
  eq(R.rackTools(D.TOOLS, {}), [], 'nothing owned, nothing hung');
  eq(R.swapped(null, { pick: 'tool_pick_1' }), [], 'nothing remembered, nothing swapped');
  eq(R.swapped({ pick: 'tool_pick_1', axe: 'tool_axe_1' }, { pick: 'tool_pick_3', axe: 'tool_axe_1', hoe: 'tool_hoe_1' }), ['pick'], 'an upgrade swaps; a new family just appears');
  assert.equal(R.glintAt(0), -1); assert.equal(R.glintAt(T.swap.delay), 0); assert.ok(R.glintAt(T.swap.delay + T.swap.glint / 2) > .4);
  assert.equal(R.glintAt(T.swap.delay + T.swap.glint + .01), -1, 'then done'); assert.equal(R.glintAt(T.swap.delay + .2, true), -1, 'never under calm');
  /* the guide's pages: finished, known, unlocked; furthest first */
  const E = (key, o) => Object.assign({ topic: 'fish', key, name: key, kind: 'fish', lvl: 1, order: 0, filled: 5, total: 5, locked: false, known: true }, o);
  const pins = R.guidePins([E('a', { lvl: 5 }), E('b', { filled: 4 }), E('c', { locked: true }), E('d', { name: '???' }), E('e', { known: false }), E('f', { lvl: 40, kind: 'creature', filled: 6, total: 6 }), E('g', { lvl: 5, order: 3 })]);
  eq(pins.map(p => p.key), ['f', 'g', 'a'], 'only finished, known and open entries; the highest level first');
  for (const k of ['creature', 'fish', 'wood', 'mine', 'thieve', 'recipe', 'crop', 'animal', 'brew', 'sail', 'train', 'capture', 'drill', 'other']) { const s = R.SKETCHES[R.sketchOf(k)];
    assert.ok(s && s.length === 6 && s.every(l => l.length === 7) && s.join('').includes('x'), 'a 7 x 6 sketch for ' + k); }
  /* the boots wear with the road */
  eq([0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => R.bootWear(n, 8)), [0, 0, 1, 1, 2, 2, 3, 3, 4]);
  assert.match(R.bootLabel(1, 8), /new, one town of 8/); assert.match(R.bootLabel(5, 8), /worn, 5 towns of 8/); assert.match(R.bootLabel(8, 8), /worn through/);
  /* the done goals: the last few of the chain, oldest first */
  eq(R.doneSlips(['a', 'b', 'c', 'd', 'e'], { a: 'done', b: 'done', c: 'done', d: 'done', e: 'active' }), ['b', 'c', 'd']);
  eq(R.doneSlips(['a', 'b'], { a: 'active' }), []);
  /* the plan */
  const P = R.plan({ tools: [{ fam: 'pick', id: 'tool_pick_1', name: 'Bronze pickaxe' }], pages: [{ topic: 'recipe:cooking', key: 'cook_shrimp', name: 'Shrimp', kind: 'recipe' }], slips: [{ id: 'first_steps', name: 'First Steps' }], reached: 3, total: 8 });
  eq(P.map(e => e.key), ['tool:pick', 'page:recipe:cooking|cook_shrimp', 'slip:first_steps', 'boots:1']);
  eq(P[0].act, ['go', 'tools']); eq(P[1].act, ['rememberguide', 'recipe:cooking|cook_shrimp']); assert.equal(P[1].sketch, 'pot'); assert.ok(P[2].noSpot && !P[2].act, 'a slip has no hotspot of its own');
  /* the bells from the King's vaults: one a twist, each in its own place on one rail, one way in; none, no rail */
  const PB = R.plan({ bells: [{ id: 'hides', name: 'The cow bell' }, { id: 'payday', name: 'The penny bell' }] }).filter(e => e.row === 'bells');
  eq(PB.map(e => e.bells), [['hides', 'payday']]); eq(PB[0].act, ['go', 'bellraids']); assert.match(PB[0].label, /the cow bell, the penny bell/); assert.ok(!P.some(e => e.row === 'bells'), 'no bells, no rail');
  { const at = Object.values(R.SLOTS.bells.at); assert.equal(at.length, 4); for (let i = 0; i < 4; i++) assert.ok(at[i] >= 0 && at[i] + 10 <= R.SLOTS.bells.w && (!i || at[i] - at[i - 1] >= 10), 'four bells side by side'); }
  eq(P[3].act, ['go', 'map']); assert.match(P[3].label, /scuffed, 3 towns of 8/); assert.match(P[1].label, /Field guide: Shrimp/);
  eq([R.gate({ sim: true }), R.gate({ forecasting: true }), R.gate({ calm: true }), R.gate({})], ['off', 'off', 'still', 'live']);
  /* purity: their own randomness (none), nothing written to the save */
  for (const f of ['remember_rules', 'remember']) { const src = fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/Math\.random/.test(src), f + ' never uses Math.random'); assert.ok(!/S\(\)(\.[\w$]+|\[[^\]]+\])+\s*=[^=]/.test(src) && !/\bQ\.S(\.[\w$]+)+\s*=[^=]/.test(src), f + ' never writes to the save'); }
  console.log('PASS polish remember (rules)');
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => localStorage.setItem('idlewick.hearth', '1'));
    await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const home = async () => { await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.S.settings.notify = false; DQ.paused = true; DQ.go('overview'); DQ.ui.render(true); });
      await p.waitForFunction(() => { const L = DQ.hearthLive(); return L && L.src && L.key.includes(DQ.hearthKeep().map(e => e.key + (e.more || '') + (e.row === 'tools' && e.id ? '=' + e.id : '')).join(',')); }, null, { timeout: 15000 }); };
    const spots = () => p.evaluate(() => DQ.hearthLive().spots);
    const tip = k => p.evaluate(k => (document.querySelector(`.hearth-spot[data-spot="${k}"]`) || {}).dataset?.tip || '', k);
    await home();
    /* 5 (setup) Math.random, watched */
    await p.evaluate(() => { window.__rolls = 0; const r = Math.random; Math.random = () => { window.__rolls++; return r(); }; });

    /* 1 a new hero: only the boots, new */
    let live = await p.evaluate(() => DQ.rememberLive());
    assert.deepEqual([live.tools, live.pages, live.slips, live.wear], [[], [], [], 0], 'a new hero has nothing on the rack, no pages, no slips, new boots');
    assert.ok((await spots()).includes('boots:0') && !(await spots()).some(k => /^(tool|page):/.test(k)), 'only the boots');
    assert.match(await tip('boots:0'), /Your boots: new, one town of 8 walked to/);
    await p.evaluate(() => DQ.give('tool_pick_1', 1)); await home();
    assert.deepEqual((await p.evaluate(() => DQ.rememberLive())).tools, ['tool_pick_1']);
    assert.match(await tip('tool:pick'), new RegExp((await p.evaluate(() => DQ.data.ITEMS.tool_pick_1.name)) + ', on the rack'));
    await p.click('.hearth-spot[data-spot="tool:pick"]'); assert.equal(await p.evaluate(() => DQ.ui.view), 'tools', 'the rack opens Tools');

    /* 2 an upgrade swaps on the rack and catches the light once (the light layer over its slot); calm: it simply shows */
    const glow = () => p.evaluate(() => { const cv = document.querySelector('.home-scene .hearth-lights'), s = DQ.REMEMBER.SLOTS.tools.slots[DQ.data.TOOLS.findIndex(t => t[0] === 'pick')], K = cv.width / DQ.HEARTH_ROOM.w, d = cv.getContext('2d').getImageData(s[0] * K, (s[1] + DQ.HEARTH_ROOM.oy) * K, 16 * K, 16 * K).data; /* the light layer is drawn at the room's detail (5 Dec 2026): K canvas px a room px */
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) n++; return Math.round(n / (K * K)); });
    const watch = async ms => { let best = 0; const t0 = Date.now(); while (Date.now() - t0 < ms) { best = Math.max(best, await glow()); await p.waitForTimeout(60); } return best; };
    await p.evaluate(() => DQ.give('tool_pick_3', 1)); await home();
    assert.deepEqual((await p.evaluate(() => DQ.rememberLive())).tools, ['tool_pick_3'], 'the better pickaxe hangs there now');
    assert.ok((await p.evaluate(() => DQ.hearthLive().key)).includes('tool:pick=tool_pick_3'), 'the room is redrawn with it');
    const lit = await watch(1500); assert.ok(lit > 4, 'the new tool catches the light: ' + lit);
    assert.equal(await watch(400), 0, 'once');
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; DQ.applySettings && DQ.applySettings(); document.documentElement.classList.add('calm'); DQ.go('tools'); DQ.give('tool_pick_4', 1); }); await home();
    assert.deepEqual((await p.evaluate(() => DQ.rememberLive())).tools, ['tool_pick_4']);
    assert.equal(await watch(1500), 0, 'under Reduce effects the new tool simply hangs there');
    await p.evaluate(() => { DQ.S.settings.reduceFx = false; DQ.applySettings && DQ.applySettings(); document.documentElement.classList.remove('calm'); });

    /* 3 the field guide's finished pages */
    const fx = await p.evaluate(() => { const D = DQ.data, S = DQ.S, fish = D.NODES.fish.slice().sort((a, b) => a.lvl - b.lvl);
      S.unlocked.cooking = true; S.mast = S.mast || {}; S.mast['fish:' + fish[0].id] = 1500; S.mast['fish:' + fish[1].id] = 1499;
      const secret = Object.values(D.RECIPES).find(r => r.secret && !(DQ.recipeKnown && DQ.recipeKnown(r.secret))); if (secret) S.mast['recipe:' + secret.id] = 1600;
      const wb = D.MONLIST.filter(m => m.town === 'willowbrook' && !m.hl && !m.boss && !m.mini && !m.tower).sort((a, b) => a.cl - b.cl), done = wb[wb.length - 1];
      S.beast = S.beast || { kills: {} }; S.beast.kills[done.id] = 100000;
      return { fish: fish[0].id, near: fish[1].id, secret: secret && secret.id, creature: done.id, creatureName: done.name, unmet: wb[0].id, full: DQ.research(done).rank, ranks: D.RESEARCH.ranks.length }; });
    assert.equal(fx.full, fx.ranks, 'fixture: the creature is fully researched');
    await home(); live = await p.evaluate(() => DQ.rememberLive());
    assert.ok(live.pages.includes('fish|' + fx.fish), 'the finished fish is pinned: ' + live.pages);
    assert.ok(live.pages.includes('creatures|' + fx.creature), 'and the fully researched creature');
    assert.ok(!live.pages.some(k => k.endsWith('|' + fx.near)), 'one short of the last entry is not');
    if (fx.secret) assert.ok(!live.pages.some(k => k.endsWith('|' + fx.secret)), 'a secret recipe never heard of is not');
    assert.ok(!live.pages.some(k => k.endsWith('|' + fx.unmet)), 'an unmet creature is not');
    assert.equal(live.pages[0], 'creatures|' + fx.creature, 'the furthest along first');
    const ptip = await tip('page:fish|' + fx.fish); assert.match(ptip, /^text:Field guide: .+, every entry$/); assert.ok(!/\?\?\?/.test(ptip), 'named, never ???');
    await p.click(`.hearth-spot[data-spot="page:fish|${fx.fish}"]`);
    assert.deepEqual(await p.evaluate(() => [DQ.ui.view, DQ.ui.guideTopic, DQ.ui.guideSel.fish]), ['bestiary', 'fish', fx.fish], 'a pin opens its page of the guide');
    assert.ok(await p.evaluate(id => !!document.querySelector(`.guide-entry-list .gt.on[data-a="${id}"]`), fx.fish), 'selected there');

    /* 4 the done goals' slips and the boots */
    await p.evaluate(() => { DQ.S.q.first_steps = Object.assign(DQ.S.q.first_steps || {}, { s: 'done' }); for (const t of DQ.data.TOWNS.slice(0, 4)) DQ.S.towns[t.id] = Object.assign(DQ.S.towns[t.id] || {}, { visited: true }); }); await home();
    live = await p.evaluate(() => DQ.rememberLive());
    assert.deepEqual(live.slips, ['first_steps'], 'First Steps stays on the board'); assert.equal(live.wear, 2, 'four towns: worn boots');
    assert.ok((await p.evaluate(() => DQ.hearthLive().key)).includes('slip:first_steps'), 'drawn on the board');
    assert.match(await p.evaluate(() => document.querySelector('.hearth-spot[data-spot="board"]').dataset.tip), /done before: First Steps/i);
    assert.ok(!(await spots()).some(k => k.startsWith('slip:')), 'the slips leave the way in to the note');
    assert.match(await tip('boots:2'), /worn, 4 towns of 8/);

    /* 5 the save and the game's rolls untouched; nothing in a forecast */
    const same = await p.evaluate(async () => { const before = JSON.stringify(DQ.S); for (let i = 0; i < 3; i++) { DQ.hearthKeep(); DQ.rememberLive(); }
      DQ.ui.render(true); await new Promise(r => setTimeout(r, 600)); return before === JSON.stringify(DQ.S); });
    assert.ok(same, 'the save is the same');
    const rolls = await p.evaluate(() => { window.__rolls = 0; DQ.S.mast["fish:" + DQ.data.NODES.fish[2].id] = 3; for (let i = 0; i < 5; i++) { DQ.hearthKeep(); DQ.rememberLive(); } const n = window.__rolls; delete DQ.S.mast["fish:" + DQ.data.NODES.fish[2].id]; return n; });
    assert.equal(rolls, 0, "the rack, the pages, the slips and the boots never roll Math.random");
    assert.ok(await p.evaluate(() => { DQ.forecasting = true; try { return !DQ.hearthKeep().some(e => ['tools', 'pages', 'slips', 'boots'].includes(e.row)); } finally { DQ.forecasting = false; } }), 'nothing in a forecast');
    assert.deepEqual(errors, []);
    console.log('PASS polish remember: the rack holds the best tools and swaps on an upgrade (with one glint, still under calm), finished guide pages are pinned and open their page, done goals stay on the board, the boots wear with the road; the save and the rolls untouched');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
