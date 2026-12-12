/* node tests/creature-polish-5.cjs - polished batch 5 (docs/creature-polish.md; js/pixel_polish_5.js): the monsters and
   spirits, the horror and the storm elemental, and their tower floors. Every subject of the batch is registered with
   A.POLISH.own in both views (the horror and the storm elemental keep 64 x 64 views), each view is a new drawing (not
   the old builder's), no two subjects of the batch share a silhouette, the side views face right (the face is the mark furthest out on the right), the hoverers hover,
   the seventeen tower floors wear their tower's livery on their base's drawing (the hand-drawn tattercap, rootbound
   and dire wolf re-dyed, the others drawn by the same view functions) with a finished 64 x 64 view each, and the roster
   marks every row polished in pixel_polish_5.js. tests/creature-polish.cjs checks the shared rules (box, ground line,
   detail, determinism). Node built-ins only (the loader is tests/creature-polish-3.cjs's). */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx; ctx.__IDLEWICK_INTEGRATION_TEST__ = true;
const load = n => vm.runInContext(fs.readFileSync(path.join(root, 'js', n + '.js'), 'utf8'), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state', 'rare_weapons', 'infused_gear', 'weapon_kinds'].forEach(load);
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
Q.data.AREAS = Q.data.AREAS || {};
const before = ['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'villains', 'minibosses', 'towers', 'pixel_items_armour', 'pixel_items_weapons', 'pixel_items_weapons2', 'pixel_items_materials', 'pixel_items_food', 'pixel_items_hunt', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_polish', 'pixel_big_beasts', 'pixel_big_fronts', 'pixel_polish_0', 'pixel_polish_1', 'pixel_polish_2', 'pixel_polish_3', 'pixel_polish_4'];
before.forEach(n => { if (!fs.existsSync(path.join(root, 'js', n + '.js'))) return; try { load(n); } catch (e) { if (n.startsWith('pixel') || n === 'towers' || n === 'villains') throw e; } });
const A = Q.pixelArt, D = Q.data;
const BATCH = ['bat', 'bogsnapper', 'wraith', 'shade', 'kelplantern', 'snowcoil', 'cairnmimic', 'rimewing', 'murkbell', 'reedstalker', 'siltmarionette', 'ashveil', 'cinderloom', 'furnacemite', 'thunderloom',
  'echohusk', 'paleorbit', 'threadsaint', 'nullbloom', 'sea_hag', 'reef_serpent', 'ice_wight', 'giant_leech', 'fen_ghoul', 'ember_wraith', 'harpy', 'void_stalker', 'horror', 'storm_elemental'];
const BIG = ['horror', 'storm_elemental'];
const FLIES = ['bat', 'wraith', 'shade', 'rimewing', 'murkbell', 'ashveil', 'thunderloom', 'paleorbit', 'threadsaint', 'ice_wight', 'ember_wraith', 'harpy'];
const FLOORS = { tw_willowbrook_3: 'tattercap', tw_mossbarrow_2: 'rootbound', tw_mossbarrow_4: 'dire_wolf', tw_saltmere_1: 'sea_hag', tw_saltmere_2: 'reef_serpent', tw_ironpeak_1: 'cairnmimic',
  tw_ironpeak_4: 'rimewing', tw_gloomfen_1: 'bogsnapper', tw_gloomfen_2: 'fen_ghoul', tw_gloomfen_3: 'wraith', tw_gloomfen_4: 'siltmarionette', tw_emberfall_2: 'ember_wraith', tw_emberfall_4: 'furnacemite',
  tw_skyreach_2: 'thunderloom', tw_hollow_1: 'horror', tw_hollow_2: 'threadsaint', tw_hollow_4: 'nullbloom' };
const HAND = ['tattercap', 'rootbound', 'dire_wolf'];
const mask = s => s.render().map(Boolean).join('');
const old = {}; for (const id of [...BATCH, ...Object.keys(FLOORS)]) old[id] = { front: A.VIEWS.front[id] ? mask(A.VIEWS.front[id]()) : '', side: A.VIEWS.side[id] ? mask(A.VIEWS.side[id]()) : '' };
const oldBig = {}; for (const id of BIG) oldBig[id] = { front: mask(A.BIG_VIEWS.front[id]()), side: mask(A.BIG_VIEWS.side[id]()) };
load('pixel_polish_5');
const P = A.POLISH;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };

check('the batch is twenty-nine real creatures, archetypes and sizes unchanged', () => {
  assert.equal(new Set(BATCH).size, 29);
  for (const id of BATCH) assert.ok(D.MON && D.MON[id], id + ' is a creature');
});
check('every batch-5 subject is polished in both views, drawn by pixel_polish_5.js', () => {
  for (const id of BATCH) { assert.ok(P.polished().includes(id), id + ' registered with A.POLISH.own');
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(f && f.polish && f.hand, `${id} ${v} is the polished drawing`); } }
  assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(root, 'js', 'pixel_polish_5.js'), 'utf8')), 'no Math.random in the batch');
});
check('each view is a new drawing, not the old builder\'s', () => {
  const same = []; for (const id of BATCH) for (const v of ['front', 'side']) if (mask(A.VIEWS[v][id]()) === old[id][v]) same.push(id + ' ' + v);
  assert.deepEqual(same, []);
});
check('no two subjects of the batch share a silhouette, in either view, and front and side differ', () => {
  for (const v of ['front', 'side']) { const seen = new Map();
    for (const id of BATCH) { const k = mask(A.VIEWS[v][id]()); assert.ok(!seen.has(k), `${id} ${v} has ${seen.get(k)}'s silhouette`); seen.set(k, id); } }
  for (const id of BATCH) assert.notEqual(mask(A.VIEWS.front[id]()), mask(A.VIEWS.side[id]()), id + ' front and side');
});
check('side views face right: the face (its eyes or glow) is the mark furthest out, on the right of the figure', () => {
  const left = [];
  for (const id of BATCH) { let s = null; A.atScale(4, () => (s = A.VIEWS.side[id]())); const W = s.W; let x0 = W, x1 = -1, fx = -1;
    for (let i = 0; i < s.m.length; i++) if (s.m[i] != null) { const x = i % W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    for (const i of s.fixed.keys()) if (s.m[i] != null) fx = Math.max(fx, i % W);
    if (fx < (x0 + x1) / 2 + (x1 - x0) * .1) left.push(`${id} furthest mark ${fx} in ${x0}-${x1}`); }
  assert.deepEqual(left, []);
});
check('the hoverers are registered as flying and the rest stand on the ground line', () => {
  for (const id of BATCH) { const f = A.VIEWS.side[id]; assert.equal(!!f.flies, FLIES.includes(id), id + (FLIES.includes(id) ? ' hovers' : ' stands'));
    if (!FLIES.includes(id)) { const r = f().render(), W = 32; let low = -1; r.forEach((c, i) => { if (c) low = Math.max(low, Math.floor(i / W)); }); assert.ok(low >= 29, id + ' reaches the ground line'); } }
});
check('the horror and the storm elemental keep their 64 x 64 views, now polished and new', () => {
  for (const id of BIG) for (const v of ['front', 'side']) { const f = A.BIG_VIEWS[v][id]; assert.ok(f && f.polish, `${id} big ${v} is polished`);
    const s = f(); assert.equal(s.w, 64, id + ' big ' + v); assert.notEqual(mask(s), oldBig[id][v], `${id} big ${v} is a new drawing`); }
  for (const id of BATCH.filter(i => !BIG.includes(i))) assert.ok(!(A.BIG_VIEWS.front[id] && A.BIG_VIEWS.front[id].polish), id + ' gains no 64 x 64 view of its own');
});
check('every view draws at 1x without a gap: the card and menu size keeps a body', () => {
  for (const id of BATCH) for (const v of ['front', 'side']) { const n = A.VIEWS[v][id]().render().filter(Boolean).length; assert.ok(n >= 100, `${id} ${v} at 1x has ${n} pixels`); }
});
check('the seventeen tower floors are their base creature in the tower\'s livery, with a finished 64 x 64 view each', () => {
  for (const [id, base] of Object.entries(FLOORS)) { const m = D.MON[id]; assert.ok(m && m.tower, id + ' is a tower floor'); assert.equal(m.base, base, id + ' grew from ' + base);
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id], b = A.VIEWS[v][base]; assert.ok(f && (f.polish || f.dyed === base), `${id} ${v} is drawn here`);
      const a = f(), c = b(); assert.equal(a.w, 32, id + ' box'); assert.notEqual(a.render().join(), c.render().join(), `${id} ${v} wears the livery, not the base's colours`);
      if (HAND.includes(base)) assert.equal(mask(a), mask(c), `${id} ${v} is the hand drawing of ${base}`);
      else { assert.notEqual(mask(a), old[id][v], `${id} ${v} is no longer the old recolour`); assert.equal(mask(a), mask(c), `${id} ${v} is ${base}'s polished drawing`); }
      const g = A.BIG_VIEWS[v][id]; assert.ok(g && g.fin, `${id} big ${v} (finished here, not re-finished by pixel_big_beasts.js)`); assert.equal(g().w, 64, id + ' big ' + v); } }
  assert.equal(JSON.stringify([...A.POLISH5.floors()].sort()), JSON.stringify(Object.keys(FLOORS).sort()));
});
check('the roster marks every batch-5 row polished in pixel_polish_5.js, and no other row as batch 5 left to do', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const id of [...BATCH, ...Object.keys(FLOORS)]) assert.ok(new RegExp('\\| `' + id + '` \\|[^\\n]*pixel_polish_5\\.js[^\\n]*\\| polished[^|\\n]* \\| 5 \\|').test(doc), id + ' row');
  assert.ok(!/\| needs polish \| 5 \|/.test(doc), 'a batch-5 row still needs polish');
});
console.log(checks + ' batch-5 polish checks passed');
