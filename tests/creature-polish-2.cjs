/* node tests/creature-polish-2.cjs - polished batch 2 (docs/creature-polish.md; owner, 5 Dec 2026: direction A, "go for
   this style on every single animal, creature and animated thing"): small game and birds, the hive and the wisp and orb
   companions in js/pixel_polish_2.js, the yard animals in js/town_life.js and the work scenes' small life in
   js/work_scenes.js. Every batch-2 id is polished in both views and reads apart from its neighbours (the rabbit from the
   hare, one wisp from another); the companions that hover still hover; the canvas painters are outlined, have an eye and
   keep their sizes beside the townsfolk and the hero. tests/creature-polish.cjs checks the shared rules (box, ground
   line, detail, determinism, the roster). Node built-ins only. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx; ctx.__IDLEWICK_INTEGRATION_TEST__ = true;
const src = n => fs.readFileSync(path.join(root, 'js', n + '.js'), 'utf8');
const load = n => vm.runInContext(src(n), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state'].forEach(load);
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_polish', 'pixel_polish_0', 'pixel_polish_2'].forEach(n => { try { load(n); } catch (e) { if (n.startsWith('pixel')) throw e; } });
const A = Q.pixelArt, P = A.POLISH;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };
const IDS = ['chicken', 'rabbit', 'brown_hare', 'red_fox', 'lynx', 'wolverine', 'beaver', 'rock_dove', 'mallard', 'greylag_goose', 'red_grouse', 'capercaillie', 'turkey', 'great_bustard',
  'bees', 'toast', 'cinder', 'bogwisp', 'bubbles', 'hollowling', 'stormchick'];
const HOVER = ['toast', 'cinder', 'bogwisp', 'bubbles', 'hollowling'];
const mask = s => s.render().map(Boolean).join('');

check('every batch-2 subject is polished in both views, from js/pixel_polish_2.js', () => {
  for (const id of IDS) { assert.ok(P.polished().includes(id), id); for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(f && f.polish, id + ' ' + v); } }
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const id of IDS) assert.ok(new RegExp('\\| `' + id + '` \\|[^\\n]*pixel_polish_2\\.js[^\\n]*\\| polished[^|\\n]*\\| 2 \\|').test(doc), id + ' row names pixel_polish_2.js');
});
check('the farm\'s hen shows the chicken\'s polished pair, a true front-on front and the profile (views matched 12 Dec 2026)', () => {
  for (const v of ['front', 'side']) assert.equal(A.VIEWS[v].hen, A.VIEWS[v].chicken, 'hen ' + v);
  assert.notEqual(mask(A.VIEWS.front.hen()), mask(A.VIEWS.side.hen()), 'the hen\'s front is not her profile');
});
check('the sprites and shades hover and everything else stands on the ground', () => {
  for (const id of IDS) for (const v of ['front', 'side']) assert.equal(!!A.VIEWS[v][id].flies, HOVER.includes(id), `${id} ${v} flies`);
});
check('neighbours read apart: no two batch-2 subjects share a silhouette or a picture in either view', () => {
  for (const v of ['front', 'side']) { const seen = new Map();
    for (const id of IDS) { const s = A.VIEWS[v][id](), m = mask(s), r = s.render().join(); assert.ok(!seen.has(m), `${id} ${v} shares a silhouette with ${seen.get(m)}`); seen.set(m, id); seen.set(r, id); } }
  /* the rabbit and the hare differ in colour, not only in ears */
  const col = id => A.VIEWS.front[id]().render().filter(Boolean); const share = (a, b) => { const B = new Set(col(b)); return col(a).filter(c => B.has(c)).length / col(a).length; };
  assert.ok(share('rabbit', 'brown_hare') < .3, 'rabbit and hare share their colours');
});
check('the views are lit and outlined: several light steps and a dark outline on every subject', () => {
  const lum = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) & 255) * .3 + ((v >> 8) & 255) * .59 + (v & 255) * .11; };
  for (const id of IDS) for (const v of ['front', 'side']) { const s = A.atScale(4, A.VIEWS[v][id]), r = s.render().filter(c => c && c[0] === '#');
    const cols = new Set(r); assert.ok(cols.size >= 8, `${id} ${v}: only ${cols.size} colours`);
    assert.ok(Math.min(...r.map(lum)) < 70, `${id} ${v} has no dark outline`); }
});

/* ---------- the canvas painters ---------- */
const fills = () => { const out = []; return { out, ctx: { set fillStyle(c) { this._c = c; }, get fillStyle() { return this._c; }, fillRect(x, y, w, h) { out.push({ c: this._c, x, y, w, h }); } } }; };
const box = list => { const xs = list.flatMap(f => [f.x, f.x + f.w]), ys = list.flatMap(f => [f.y, f.y + f.h]); return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), top: Math.min(...ys) }; };
check('the yard animals (js/town_life.js): outlined, an eye, and their sizes beside the townsfolk at both details', () => {
  const t = src('town_life'), a = t.indexOf('const shade ='), b = t.indexOf('const art = kind =>'); assert.ok(a > 0 && b > a, 'the yard painters');
  for (const FK of [1, 2]) { const sn = v => Math.round(v * FK) / FK, px = (x, c, X, Y, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(sn(X), sn(Y), Math.max(1 / FK, sn(w)), Math.max(1 / FK, sn(h))); };
    const { ART, FINE_ART } = new Function('A', 'px', t.slice(a, b) + '\nreturn { ART, FINE_ART };')(A, px), set = FK > 1 ? FINE_ART : ART;
    for (const [k, col, top] of [['chicken', null, 4], ['cat', '#e0a060', 4], ['sheep', null, 5], ['duck', null, 4], ['bird', '#3a3a44', 3]]) for (const f of [0, 1]) for (const dir of [1, -1]) {
      const F = fills(); set[k](F.ctx, 100, 100, f, dir, col); const solid = F.out.filter(q => !/^#[0-9a-f]{6}[0-9a-f]{2}$|rgba/i.test(q.c)), bx = box(solid);
      assert.ok(100 - bx.top <= top + 1 + 1e-9, `${k} f${f} at FK ${FK}: ${100 - bx.top} px tall (at most ${top + 1})`); assert.ok(bx.w <= 9, `${k} ${bx.w} wide`);
      if (FK > 1 && k !== 'bird') { assert.ok(new Set(solid.map(q => q.c)).size >= 5, `${k} has its light and shadow`); } } }
  /* the fine yard animals are hand-placed grids with an outline row and an eye */
  for (const g of ['HEN0', 'HEN1', 'SHEEP0', 'SHEEP1', 'CAT0', 'CAT1', 'DUCK0']) { const m = t.match(new RegExp('const ' + g + ' = (\\[[^\\]]*\\])')); assert.ok(m, g); const rows = JSON.parse(m[1].replace(/'/g, '"'));
    assert.ok(rows.join('').includes('o'), g + ' outline'); assert.ok(rows.join('').includes('e'), g + ' eye'); }
});
check('the work scenes\' small life (js/work_scenes.js): fine sprites, outlined, an eye, inside their old footprints', () => {
  const t = src('work_scenes'), a = t.indexOf('const SPR = {'), b = t.indexOf('const LIFE = {};'); assert.ok(a > 0 && b > a, 'the sprites');
  const mixc = (x) => x, { SPR, PAL } = new Function('FK', 'U', 'mixc', t.slice(a, b) + '\nreturn { SPR, PAL };')(3, 1 / 3, mixc);
  /* the old drawings' footprints in district pixels (width, height) */
  const FOOT = { squirrel: [7, 6], robin: [6, 5], pigeon: [6, 5], rabbit: [5, 6], mouse: [7, 3], hopper: [5, 4], cat: [11, 7], fish: [3, 3], bird: [5, 2], gull: [5, 2] };
  for (const [key, rows] of Object.entries(SPR)) { const kind = Object.keys(FOOT).find(k => key.startsWith(k)); assert.ok(kind, key);
    const w = Math.max(...rows.map(r => r.length)) / 3, h = rows.length / 3, [fw, fh] = FOOT[kind];
    assert.ok(w <= fw + 1e-9 && h <= fh + 1e-9, `${key} ${w.toFixed(2)} x ${h.toFixed(2)} outgrows ${fw} x ${fh}`);
    const all = rows.join(''); assert.ok(/[ok]/.test(all), key + ' outline');
    if (!/^(bird|gull|fish)/.test(key) && !/catSleep/.test(key)) assert.ok(all.includes('e'), key + ' eye'); }
  for (const p of Object.values(PAL)) assert.ok(p.o || p.k, 'a palette with an outline');
  assert.ok(!/Math\.random\s*\(/.test(t.slice(a, b)), 'no Math.random in the sprites');
});
console.log(checks + ' batch-2 polish checks passed');
