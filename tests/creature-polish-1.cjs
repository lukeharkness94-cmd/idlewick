/* node tests/creature-polish-1.cjs - polished batch 1 (docs/creature-polish.md; js/pixel_polish_1.js): the big game,
   the farm's cow, pig, goat and sheep, the ice wolf and the lava hound. Every subject of the batch is
   registered with A.POLISH.own in both views (the 64 x 64 views too where the creature already had them), each view is
   a new drawing (not the old builder's), no two subjects of the batch share a silhouette, the side views face right,
   and the roster marks each row polished in pixel_polish_1.js. tests/creature-polish.cjs checks the shared rules (box,
   ground line, detail, determinism). Node built-ins only (the loader is tests/art-pixel.cjs's). */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx; ctx.__IDLEWICK_INTEGRATION_TEST__ = true;
const load = n => vm.runInContext(fs.readFileSync(path.join(root, 'js', n + '.js'), 'utf8'), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state', 'rare_weapons', 'infused_gear', 'weapon_kinds'].forEach(load);
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'pixel_items_armour', 'pixel_items_weapons', 'pixel_items_weapons2', 'pixel_items_materials', 'pixel_items_food', 'pixel_items_hunt', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_big_beasts', 'pixel_big_fronts'].forEach(n => { try { load(n); } catch (e) { if (n.startsWith('pixel')) throw e; } });
const A = Q.pixelArt, D = Q.data;
/* the old drawings, before the polished files replace them: each subject's builder view and, where it had one, its 64 x 64 view */
const BATCH = ['boar', 'sheep', 'red_deer', 'seal', 'mountain_goat', 'woolly_yak', 'roe_deer', 'fallow_deer', 'ibex', 'black_bear', 'reindeer', 'elk', 'musk_ox', 'aurochs', 'moose', 'bison',
  'water_buffalo', 'argali', 'walrus', 'giant_eland', 'cape_buffalo', 'elephant_seal', 'gaur', 'polar_bear', 'icewolf', 'hound', 'cow', 'pig', 'goat'];
const BIG = ['polar_bear', 'elephant_seal'];
const mask = s => s.render().map(Boolean).join('');
const old = {}; for (const id of BATCH) old[id] = { front: mask(A.creatureView(id, 'front')), side: mask(A.creatureView(id, 'side')) };
const oldBig = {}; for (const id of BIG) oldBig[id] = { front: A.BIG_VIEWS.front[id], side: A.BIG_VIEWS.side[id] };
['pixel_polish', 'pixel_polish_0', 'pixel_polish_1'].forEach(load);
const P = A.POLISH;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };

check('the batch is twenty-nine real subjects: hunting animals, creatures and the farm\'s livestock', () => {
  assert.equal(new Set(BATCH).size, 29);
  const animals = new Set(Object.keys(A.ANIMAL || {}));
  for (const id of BATCH) assert.ok((D.MON && D.MON[id]) || animals.has(id) || (D.HUNT_GROUND && JSON.stringify(D.HUNT_GROUND).includes('"' + id + '"')), id + ' is a creature, hunting animal or farm animal');
});
check('every batch-1 subject is polished in both views, drawn by pixel_polish_1.js', () => {
  for (const id of BATCH) { assert.ok(P.polished().includes(id), id + ' registered with A.POLISH.own');
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(f && f.polish && f.hand, `${id} ${v} is the polished drawing`); } }
  const src = fs.readFileSync(path.join(root, 'js', 'pixel_polish_1.js'), 'utf8');
  assert.ok(!/Math\.random\s*\(/.test(src), 'no Math.random in the batch');
});
check('each view is a new drawing, not the old builder\'s', () => {
  const same = [];
  for (const id of BATCH) for (const v of ['front', 'side']) if (mask(A.VIEWS[v][id]()) === old[id][v]) same.push(id + ' ' + v);
  assert.deepEqual(same, []);
});
check('no two subjects of the batch share a silhouette, in either view', () => {
  for (const v of ['front', 'side']) { const seen = new Map();
    for (const id of BATCH) { const k = mask(A.VIEWS[v][id]()); assert.ok(!seen.has(k), `${id} ${v} has ${seen.get(k)}'s silhouette`); seen.set(k, id); } }
});
check('side views face right: the nose (the darkest fixed mark) is in the right-hand third, drawn at 4x', () => {
  const left = [];
  for (const id of BATCH) { const s = A.atScale(4, A.VIEWS.side[id]), r = s.render(); let nose = -1;
    for (let i = 0; i < r.length; i++) if (r[i] === '#1a1214') nose = Math.max(nose, i % s.w);
    if (nose < s.w * 2 / 3) left.push(id + ' ' + nose); }
  assert.deepEqual(left, []);
});
check('the polar bear and the elephant seal keep their 64 x 64 views, now polished and new', () => {
  for (const id of BIG) for (const v of ['front', 'side']) { const f = A.BIG_VIEWS[v][id]; assert.ok(f && f.polish, `${id} big ${v} is polished`);
    const s = f(); assert.equal(s.w, 64, id + ' big ' + v); assert.notEqual(mask(s), mask(oldBig[id][v]()), `${id} big ${v} is a new drawing`); }
  for (const id of BATCH.filter(i => !BIG.includes(i))) assert.ok(!(A.BIG_VIEWS.front[id] && A.BIG_VIEWS.front[id].polish), id + ' gains no 64 x 64 view of its own');
});
/* 110, not 120 (12 Dec 2026, anatomy redraw): the seal now lies long and low as it really does (three times as long as it
   stands), so seen end-on from the front it is a smaller blob than the old short, upright seal */
check('every view draws at 1x without a gap: the card and menu size keeps a body', () => {
  for (const id of BATCH) for (const v of ['front', 'side']) { const n = A.VIEWS[v][id]().render().filter(Boolean).length; assert.ok(n >= 110, `${id} ${v} at 1x has ${n} pixels`); }
});
check('the roster marks every batch-1 row polished in pixel_polish_1.js, and no other row as batch 1 left to do', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const id of BATCH) assert.ok(new RegExp('\\| `' + id + '` \\|[^\\n]*pixel_polish_1\\.js[^\\n]*\\| polished[^|\\n]* \\| 1 \\|').test(doc), id + ' row');
  assert.ok(!/\| needs polish \| 1 \|/.test(doc), 'a batch-1 row still needs polish');
});
console.log(checks + ' batch-1 polish checks passed');
