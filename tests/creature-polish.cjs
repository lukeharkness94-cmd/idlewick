/* node tests/creature-polish.cjs - the polished creature style (owner, 5 Dec 2026: direction A, "go for this style on
   every single animal, creature and animated thing"; js/pixel_polish.js, docs/creature-polish.md). The kit is loaded,
   the four exemplars are polished in both views, and every subject a batch registers with A.POLISH.own keeps the
   32 x 32 box, draws at any whole-number detail, stands on the ground line and is listed as polished in the roster.
   Batches add subjects without editing this file. Node built-ins only (the loader is tests/art-pixel.cjs's). */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx;ctx.__IDLEWICK_INTEGRATION_TEST__=true;
const load = n => vm.runInContext(fs.readFileSync(path.join(root, 'js', n + '.js'), 'utf8'), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state', 'rare_weapons', 'infused_gear', 'weapon_kinds'].forEach(load); /* the 29 named weapons must look different too (27 Nov 2026); the infused tiers and the newer kinds (throwing knives, crossbows, wands; 5 Dec 2026) too */
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'pixel_items_armour', 'pixel_items_weapons', 'pixel_items_weapons2', 'pixel_items_materials', 'pixel_items_food', 'pixel_items_hunt', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_polish', 'pixel_polish_0', 'pixel_polish_1', 'pixel_polish_2', 'pixel_polish_3', 'pixel_polish_4', 'pixel_polish_5', 'pixel_polish_6'].forEach(n => { try { load(n); } catch (e) { if (n.startsWith('pixel')) throw e; } });
load('depth'); load('depth_gather');
Q.KIND_EXT = { sail: { dur: id => Q.data.VOYAGE[id].t } };
Q.tips = { item: () => '' };
const A = Q.pixelArt, D = Q.data, P = A.POLISH;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };
const mask = s => s.render().map(Boolean).join('');

check('the polished kit is loaded with its documented API', () => {
  assert.ok(P, 'A.POLISH (js/pixel_polish.js)');
  for (const k of ['pane', 'done', 'own', 'mats', 'fe', 'eye', 'stroke', 'paint', 'soft', 'hash', 'scallops', 'fur', 'bars', 'knife', 'wing', 'hoodHead', 'tube', 'relight', 'contact', 'swap', 'slab', 'grain', 'rim', 'polished'])
    assert.equal(typeof P[k], 'function', 'A.POLISH.' + k);
});
check('the four exemplars (owner, 5 Dec 2026: direction A) are polished in both views', () => {
  for (const id of ['brown_bear', 'pheasant', 'bandit', 'griffin']) { assert.ok(P.polished().includes(id), id);
    for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(f && f.polish && f.hand, id + ' ' + v + ' is the polished drawing'); } }
});
check('every polished subject: 32 x 32 views at any detail, deterministic, front and side differ, feet on the ground line', () => {
  const bad = [];
  for (const id of P.polished()) { const f = A.VIEWS.front[id], sd = A.VIEWS.side[id];
    if (!f || !sd) { bad.push(id + ' missing a view'); continue; }
    const a = f(), b = sd();
    if (a.w !== 32 || a.h !== 32 || b.w !== 32 || b.h !== 32) { bad.push(id + ' size'); continue; }
    if (mask(a) === mask(b)) bad.push(id + ' front and side share a silhouette');
    if (a.render().join() !== f().render().join()) bad.push(id + ' not deterministic');
    for (const [v, s, g] of [['front', a, f], ['side', b, sd]]) { const r = s.render(); let low = -1, n = 0; for (let i = 0; i < r.length; i++) if (r[i]) { n++; if (!(s.fixed && s.fixed.has(i))) low = Math.max(low, Math.floor(i / 32)); }
      if (n < 60) bad.push(id + ' ' + v + ' nearly empty');
      if (!g.flies && (low < 29 || low > 30)) bad.push(`${id} ${v} lowest row ${low}`); }
    /* the fine detail: shown at k x, painted at k times the detail on the same 32 x 32 box (odd k too: a card at 3x) */
    for (const k of [2, 3, 4, 6]) { const c = A.atScale(k, f); if (!c || c.w !== 32 * k || c.h !== 32 * k) bad.push(`${id} at ${k}x: ${c && c.w}`); }
    const big = A.BIG_VIEWS.front[id]; if (big && big.polish) { const s = big(); if (s.w !== 64) bad.push(id + ' big view ' + s.w); } }
  assert.deepEqual(bad, []);
});
check('polished drawings never roll Math.random and the roster lists every polished subject', () => {
  const files = fs.readdirSync(path.join(root, 'js')).filter(f => /^pixel_polish/.test(f));
  assert.ok(files.length >= 8, files.join());
  for (const f of files) assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(root, 'js', f), 'utf8')), f + ' uses Math.random');
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const id of P.polished()) assert.ok(new RegExp('\\| `' + id + '` \\|[^\\n]*\\| polished', 'i').test(doc), id + ' is marked polished in docs/creature-polish.md');
});
console.log(checks + ' polish checks passed');
