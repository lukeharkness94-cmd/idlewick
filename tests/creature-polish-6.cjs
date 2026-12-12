/* node tests/creature-polish-6.cjs - polished batch 6 (docs/creature-polish.md; js/pixel_polish_6.js): the 29 other
   mythical beasts of Beastmastery (D.MYTHS; the griffin is the exemplar), the ember drake and the cloud wyvern with their
   two tower floors, and the companions of fable. Every subject is registered with A.POLISH.own in both views, each view
   is a new drawing (not the old builder's), no two subjects share a silhouette, the side views face right, the
   hoverers hover, the creatures that had 64 x 64 views keep them (now polished and new), the floors are their base in
   the tower's livery with the floor grain, and the roster marks each row polished in pixel_polish_6.js.
   tests/creature-polish.cjs checks the shared rules (box, ground line, detail, determinism). Node built-ins only (the
   loader is tests/art-pixel.cjs's). */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx; ctx.__IDLEWICK_INTEGRATION_TEST__ = true;
const load = n => vm.runInContext(fs.readFileSync(path.join(root, 'js', n + '.js'), 'utf8'), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state', 'rare_weapons', 'infused_gear', 'weapon_kinds'].forEach(load);
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'pixel_items_armour', 'pixel_items_weapons', 'pixel_items_weapons2', 'pixel_items_materials', 'pixel_items_food', 'pixel_items_hunt', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_polish', 'pixel_big_beasts', 'pixel_big_fronts'].forEach(n => { try { load(n); } catch (e) { if (n.startsWith('pixel')) throw e; } });
const A = Q.pixelArt, D = Q.data;
const MYTHS = D.MYTHS.map(m => m.id).filter(id => id !== 'griffin');
const DRAGONS = ['drake', 'wyvern'], FLOORS = { tw_emberfall_1: 'drake', tw_skyreach_1: 'wyvern' };
const PETS = ['acorn', 'nugget', 'whiskers', 'quill', 'pudding', 'tusky', 'bill', 'wyrmling', 'bond_wolf', 'bond_boar', 'bond_owl', 'bond_bear'];
const BATCH = [...MYTHS, ...DRAGONS, ...PETS], ALL = [...BATCH, ...Object.keys(FLOORS)];
const BIG = ['drake', 'wyvern', 'kraken_calf', 'eclipse_roc'];
const FLIES = ['prismkite', 'sun_phoenix', 'will_o_wisp', 'whiskers', 'bill', 'bond_owl'];
const mask = s => s.render().map(Boolean).join('');
/* the old drawings, before the polished files replace them */
const old = {}; for (const id of BATCH) old[id] = { front: mask(A.creatureView(id, 'front')), side: mask(A.creatureView(id, 'side')) };
const oldBig = {}; for (const id of BIG) oldBig[id] = { front: mask(A.BIG_VIEWS.front[id]()), side: mask(A.BIG_VIEWS.side[id]()) };
['pixel_polish_0', 'pixel_polish_1', 'pixel_polish_2', 'pixel_polish_3', 'pixel_polish_4', 'pixel_polish_5', 'pixel_polish_6'].forEach(load);
const P = A.POLISH;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };

check('the batch is the 29 other mythical beasts, the drake and the wyvern, the twelve companions and two floors', () => {
  assert.equal(MYTHS.length, 29); assert.equal(new Set(ALL).size, 45);
  for (const id of PETS) assert.ok(D.PET[id], id + ' is a companion');
  for (const id of DRAGONS) assert.ok(D.MON[id], id + ' is a creature');
  assert.deepEqual([...A.POLISH6.owned()].sort(), [...ALL].sort(), 'pixel_polish_6.js registers exactly the batch');
});
check('every subject is polished in both views, drawn by pixel_polish_6.js, with no Math.random', () => {
  for (const id of ALL) { assert.ok(P.polished().includes(id), id + ' registered with A.POLISH.own');
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(f && f.polish && f.hand, `${id} ${v} is the polished drawing`); } }
  assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(root, 'js', 'pixel_polish_6.js'), 'utf8')));
});
check('each view is a new drawing, not the old builder\'s', () => {
  const same = []; for (const id of BATCH) for (const v of ['front', 'side']) if (mask(A.VIEWS[v][id]()) === old[id][v]) same.push(id + ' ' + v);
  assert.deepEqual(same, []);
});
check('no two subjects share a silhouette, in either view (a floor shares only its base\'s)', () => {
  for (const v of ['front', 'side']) { const seen = new Map();
    for (const id of BATCH) { const k = mask(A.VIEWS[v][id]()); assert.ok(!seen.has(k), `${id} ${v} has ${seen.get(k)}'s silhouette`); seen.set(k, id); } }
});
check('side views face right: the face marks (eyes, nostrils) sit in the right half at 4x', () => {
  const left = []; let glow = 0;
  for (const id of BATCH) { const s = A.atScale(4, A.VIEWS.side[id]), W = s.w, r = s.render(); let sx = 0, n = 0;
    /* the eye's and nostril's ink (#1e1418, #1a1214) */
    for (let i = 0; i < r.length; i++) if (r[i] === '#1e1418' || r[i] === '#1a1214') { sx += i % W; n++; }
    if (!n) { glow++; continue; } if (sx / n < W / 2) left.push(id + ' ' + (sx / n / W).toFixed(2)); }
  /* a few have glowing eyes in their own colour (candletoad, wisp, the storm birds, nugget's gem eyes ...) */
  assert.deepEqual(left, []); assert.ok(glow <= 12, glow + ' side views without ink eyes');
});
check('hoverers hover; everything else stands on the ground line', () => {
  for (const id of ALL) for (const v of ['front', 'side']) assert.equal(!!A.VIEWS[v][id].flies, FLIES.includes(id), `${id} ${v} flies`);
});
check('the drake, the wyvern, the kraken calf and the eclipse roc keep their 64 x 64 views, polished and new; no one else gains one', () => {
  for (const id of BIG) for (const v of ['front', 'side']) { const f = A.BIG_VIEWS[v][id]; assert.ok(f && f.polish && f.fin, `${id} big ${v} is polished and finished`);
    const s = f(); assert.equal(s.w, 64, id + ' big ' + v); assert.notEqual(mask(s), oldBig[id][v], `${id} big ${v} is a new drawing`); }
  for (const id of BATCH.filter(i => !BIG.includes(i))) assert.ok(!(A.BIG_VIEWS.front[id] && A.BIG_VIEWS.front[id].polish), id + ' gains no 64 x 64 view of its own');
});
check('the two floors are their base in the tower\'s livery, with 64 x 64 views carrying the floor grain', () => {
  for (const [id, base] of Object.entries(FLOORS)) for (const v of ['front', 'side']) {
    assert.equal(mask(A.VIEWS[v][id]()), mask(A.VIEWS[v][base]()), `${id} ${v} is the ${base}'s drawing`);
    assert.notEqual(A.VIEWS[v][id]().render().join(), A.VIEWS[v][base]().render().join(), `${id} ${v} wears its tower's colours`);
    const g = A.BIG_VIEWS[v][id]; assert.ok(g && g.fin && g.polish, `${id} big ${v} finished here`); const s = g(); assert.equal(s.w, 64); assert.ok(s.grained, id + ' big ' + v + ' grained'); }
});
check('every view draws at 1x without a gap: the card and menu size keeps a body', () => {
  for (const id of ALL) for (const v of ['front', 'side']) { const n = A.VIEWS[v][id]().render().filter(Boolean).length; assert.ok(n >= 100, `${id} ${v} at 1x has ${n} pixels`); }
});
check('the roster marks every batch-6 row polished in pixel_polish_6.js, and no batch-6 row is left to do', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const id of ALL) assert.ok(new RegExp('\\| `' + id + '` \\|[^\\n]*pixel_polish_6\\.js[^\\n]*\\| polished[^|\\n]* \\| 6 \\|').test(doc), id + ' row');
  assert.ok(!/\| needs polish \| 6 \|/.test(doc), 'a batch-6 row still needs polish');
});
console.log(checks + ' batch-6 polish checks passed');
