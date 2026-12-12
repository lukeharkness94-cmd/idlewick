/* node tests/creature-polish-3.cjs - polished batch 3 (docs/creature-polish.md; js/pixel_polish_3.js): the people,
   humanoid creatures and giants, the humanoid companions and their tower floors. Every subject of the batch is
   registered with A.POLISH.own in both views (the 64 x 64 views too where the creature already had them), each view is
   a new drawing (not the old builder's), no two subjects of the batch share a silhouette, the side views face right
   with the weapon held out to the right, the thirteen tower floors wear their tower's livery on their base's drawing
   (the hand-drawn goblins, scarecrow and bramble witch re-dyed, the others drawn by the same view functions) with a
   64 x 64 view each, and the roster marks every row polished in pixel_polish_3.js. tests/creature-polish.cjs checks
   the shared rules (box, ground line, detail, determinism). Node built-ins only (the loader is tests/art-pixel.cjs's). */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx; ctx.__IDLEWICK_INTEGRATION_TEST__ = true;
const load = n => vm.runInContext(fs.readFileSync(path.join(root, 'js', n + '.js'), 'utf8'), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state', 'rare_weapons', 'infused_gear', 'weapon_kinds'].forEach(load);
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
/* towers.js makes the floors (D.TOWERS, tw_<town>_<n>) from each town's top four creatures (villains.js adds some: its
   combat areas need D.AREAS, hunting.js's) before pixel_views.js draws them */
Q.data.AREAS = Q.data.AREAS || {};
['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'villains', 'minibosses', 'towers', 'pixel_items_armour', 'pixel_items_weapons', 'pixel_items_weapons2', 'pixel_items_materials', 'pixel_items_food', 'pixel_items_hunt', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_polish', 'pixel_big_beasts', 'pixel_big_fronts', 'pixel_polish_0', 'pixel_polish_1', 'pixel_polish_2'].forEach(n => { try { load(n); } catch (e) { if (n.startsWith('pixel') || n === 'towers' || n === 'villains') throw e; } });
const A = Q.pixelArt, D = Q.data;
const BATCH = ['smuggler', 'pirate', 'pirate_bosun', 'raider', 'zombie', 'skeleton', 'imp', 'emberlord', 'voidknight', 'tide_thief', 'drowned_sailor', 'kobold', 'bog_hag', 'ash_cultist', 'sky_pirate',
  'galehermit', 'wreckling', 'hollow_wight', 'troll', 'yeti', 'cloud_giant', 'golem', 'magma_golem', 'biscuit', 'gobbo', 'frostling'];
const BIG = ['troll', 'yeti', 'cloud_giant', 'golem', 'magma_golem'];
const FLOORS = { tw_willowbrook_1: 'goblin_hexer', tw_willowbrook_2: 'goblin_raider', tw_willowbrook_4: 'goblin_brute', tw_mossbarrow_1: 'scarecrow', tw_mossbarrow_3: 'bramble_witch', tw_saltmere_3: 'pirate',
  tw_saltmere_4: 'wreckling', tw_ironpeak_2: 'yeti', tw_ironpeak_3: 'troll', tw_emberfall_3: 'emberlord', tw_skyreach_3: 'cloud_giant', tw_skyreach_4: 'galehermit', tw_hollow_3: 'hollow_wight' };
const HAND = ['goblin_hexer', 'goblin_raider', 'goblin_brute', 'scarecrow', 'bramble_witch'];
const mask = s => s.render().map(Boolean).join('');
const old = {}; for (const id of [...BATCH, ...Object.keys(FLOORS)]) old[id] = { front: A.VIEWS.front[id] ? mask(A.VIEWS.front[id]()) : '', side: A.VIEWS.side[id] ? mask(A.VIEWS.side[id]()) : '' };
const oldBig = {}; for (const id of BIG) oldBig[id] = { front: mask(A.BIG_VIEWS.front[id]()), side: mask(A.BIG_VIEWS.side[id]()) };
load('pixel_polish_3');
const P = A.POLISH;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };

check('the batch is twenty-six real subjects: creatures and the humanoid companions', () => {
  assert.equal(new Set(BATCH).size, 26);
  const pets = new Set((D.PETS || []).map(p => p.id));
  for (const id of BATCH) assert.ok((D.MON && D.MON[id]) || pets.has(id), id + ' is a creature or a companion');
});
check('every batch-3 subject is polished in both views, drawn by pixel_polish_3.js', () => {
  for (const id of BATCH) { assert.ok(P.polished().includes(id), id + ' registered with A.POLISH.own');
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(f && f.polish && f.hand, `${id} ${v} is the polished drawing`); } }
  assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(root, 'js', 'pixel_polish_3.js'), 'utf8')), 'no Math.random in the batch');
});
check('each view is a new drawing, not the old builder\'s', () => {
  const same = []; for (const id of BATCH) for (const v of ['front', 'side']) if (mask(A.VIEWS[v][id]()) === old[id][v]) same.push(id + ' ' + v);
  assert.deepEqual(same, []);
});
check('no two subjects of the batch share a silhouette, in either view', () => {
  for (const v of ['front', 'side']) { const seen = new Map();
    for (const id of BATCH) { const k = mask(A.VIEWS[v][id]()); assert.ok(!seen.has(k), `${id} ${v} has ${seen.get(k)}'s silhouette`); seen.set(k, id); } }
});
check('side views face right: the face (its eyes and marks) sits right of the head and shoulders around it', () => {
  const left = [];
  for (const id of BATCH) { let s = null; A.atScale(4, () => (s = A.VIEWS.side[id]())); const W = s.W, H = s.H; let top = H, bot = -1;
    for (let i = 0; i < s.m.length; i++) if (s.m[i] != null) { const y = Math.floor(i / W); top = Math.min(top, y); bot = Math.max(bot, y); }
    const cut = top + (bot - top) * .45; let fx = 0, fn = 0, ax = 0, an = 0;
    for (let i = 0; i < s.m.length; i++) { const y = Math.floor(i / W); if (s.m[i] == null || y > cut) continue; const x = i % W; ax += x; an++; if (s.fixed.has(i)) { fx += x; fn++; } }
    if (!fn || fx / fn <= ax / an) left.push(`${id} face ${fn ? (fx / fn).toFixed(1) : '-'} vs ${(ax / an).toFixed(1)}`); }
  assert.deepEqual(left, []);
});
check('the troll, the yeti, the cloud giant and the golems keep their 64 x 64 views, now polished and new', () => {
  for (const id of BIG) for (const v of ['front', 'side']) { const f = A.BIG_VIEWS[v][id]; assert.ok(f && f.polish, `${id} big ${v} is polished`);
    const s = f(); assert.equal(s.w, 64, id + ' big ' + v); assert.notEqual(mask(s), oldBig[id][v], `${id} big ${v} is a new drawing`); }
  for (const id of BATCH.filter(i => !BIG.includes(i))) assert.ok(!(A.BIG_VIEWS.front[id] && A.BIG_VIEWS.front[id].polish), id + ' gains no 64 x 64 view of its own');
});
check('every view draws at 1x without a gap: the card and menu size keeps a body', () => {
  for (const id of BATCH) for (const v of ['front', 'side']) { const n = A.VIEWS[v][id]().render().filter(Boolean).length; assert.ok(n >= 100, `${id} ${v} at 1x has ${n} pixels`); }
});
check('the thirteen tower floors are their base creature in the tower\'s livery, with a 64 x 64 view each', () => {
  for (const [id, base] of Object.entries(FLOORS)) { const m = D.MON[id]; assert.ok(m && m.tower, id + ' is a tower floor'); assert.equal(m.base, base, id + ' grew from ' + base);
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id], b = A.VIEWS[v][base]; assert.ok(f && (f.polish || f.dyed === base), `${id} ${v} is drawn here`);
      const a = f(), c = b(); assert.equal(a.w, 32, id + ' box'); assert.notEqual(a.render().join(), c.render().join(), `${id} ${v} wears the livery, not the base's colours`);
      assert.notEqual(mask(a), old[id][v], `${id} ${v} is no longer the old recolour`);
      if (HAND.includes(base)) assert.equal(mask(a), mask(c), `${id} ${v} is the hand drawing of ${base}`);
      const g = A.BIG_VIEWS[v][id]; assert.ok(g && g.fin, `${id} big ${v} (finished here, not re-finished by pixel_big_beasts.js)`); assert.equal(g().w, 64, id + ' big ' + v); } }
  assert.equal(JSON.stringify([...A.POLISH3.floors()].sort()), JSON.stringify(Object.keys(FLOORS).sort()));
});
check('the roster marks every batch-3 row polished in pixel_polish_3.js, and no other row as batch 3 left to do', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const id of [...BATCH, ...Object.keys(FLOORS)]) assert.ok(new RegExp('\\| `' + id + '` \\|[^\\n]*pixel_polish_3\\.js[^\\n]*\\| polished[^|\\n]*\\| 3 \\|').test(doc), id + ' row');
  assert.ok(!/\| needs polish \| 3 \|/.test(doc), 'a batch-3 row still needs polish');
});
console.log(checks + ' batch-3 polish checks passed');
