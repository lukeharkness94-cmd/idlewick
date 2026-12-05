/* node tests/creature-polish-4.cjs - polished batch 4 (docs/creature-polish.md; owner, 5 Dec 2026: direction A, "go for
   this style on every single animal, creature and animated thing"): the people. The quest givers' portraits (js/folk.js),
   the shopkeepers (js/life.js), the townsfolk and the givers walking in town (js/town_scene.js A.townFolk) and the
   opening's pigeon (js/opening_art.js) are drawn by the people painter in js/pixel_polish_4.js (A.PEOPLE). Checked here:
   the sizes stay (32 x 32 portraits, 11 x 15 townsfolk) at every detail, the idle-life frames differ from the plain
   face, every quest giver is their own picture, the faces have two-pixel eyes with a catch-light and an outline, the
   drawings are deterministic, and each file hands its subject to the painter. Node built-ins only. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {}, getContext: () => null });
const ctx = vm.createContext({ console, Math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), head: el(), addEventListener() {} } });
ctx.window = ctx; ctx.__IDLEWICK_INTEGRATION_TEST__ = true;
const src = n => fs.readFileSync(path.join(root, n.includes('/') ? n : 'js/' + n + '.js'), 'utf8');
const load = n => vm.runInContext(src(n), ctx, { filename: n });
['util', 'data', 'creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'skill_expansion_data', 'data2', 'data3', 'economy', 'skills_new_data', 'beastmastery_data', 'hunting_loop_data', 'crosslinks_data', 'state'].forEach(load);
const Q = ctx.DQ; Q.ui = { V: {}, DO: {}, B: {}, homeSections: [] };
['journey', 'adventures', 'pixelart', 'pixel_items', 'pixel_creatures', 'pixel_roster', 'pixel_hunt', 'pixel_world', 'pixel_icons', 'skills_new_art', 'beastmastery_art', 'pixel_nodes', 'pixel_bosses', 'pixel_minibosses', 'pixel_views', 'pixel_hand_1', 'pixel_polish', 'pixel_polish_0', 'pixel_polish_4'].forEach(n => { try { load(n); } catch (e) { if (n.startsWith('pixel')) throw e; } });
load('folk'); load('life_rules');
const A = Q.pixelArt, D = Q.data, PE = A.PEOPLE, L = Q.LIFE;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };
const at = (s, x, y) => s.render()[y * s.w + x];

check('the people painter is loaded with its documented API', () => {
  assert.ok(PE, 'A.PEOPLE (js/pixel_polish_4.js)');
  for (const k of ['painter', 'bust', 'folk', 'keeperLook', 'pigeon']) assert.equal(typeof PE[k], 'function', 'A.PEOPLE.' + k);
});
check('every quest giver: a 32 x 32 portrait at any detail, deterministic, their own picture', () => {
  assert.ok(D.FOLK.length >= 31, D.FOLK.length + ' quest givers');
  const seen = new Map();
  for (const f of D.FOLK) { const a = PE.bust(f.look, {}, 1), r = a.render().join();
    assert.equal(a.w, 32); assert.equal(a.h, 32); assert.equal(r, PE.bust(f.look, {}, 1).render().join(), f.id + ' deterministic');
    assert.ok(!seen.has(r), `${f.id} shares a picture with ${seen.get(r)}`); seen.set(r, f.id);
    for (const k of [2, 3, 4, 6]) { const s = PE.bust(f.look, {}, k); assert.equal(s.K, k, f.id + ' detail ' + k); assert.equal(s.big.w, 32 * k, f.id + ' at ' + k + 'x'); } }
});
check('portraits: two-pixel eyes with a catch-light up and to the left, a selective outline, the frames of idle life', () => {
  for (const f of D.FOLK) { const s = PE.bust(f.look, {}, 1), ink = f.look.glow || '#1e1610';
    /* at 1x each eye is the old 2 x 2 block: ink under a catch-light in its top-left pixel */
    for (const ex of [12, 18]) { const px = [[ex, 15], [ex + 1, 15], [ex, 16], [ex + 1, 16]].map(([x, y]) => at(s, x, y));
      assert.ok(px.filter(c => c === ink).length >= 2, `${f.id} eye at ${ex}: ${px}`); assert.ok(/^#ff/i.test(px[0]), `${f.id} catch-light at ${ex}: ${px[0]}`); }
    assert.ok(s.l.filter((v, i) => v === 0 && s.m[i] != null && s.m[i] >= 0).length > 30, f.id + ' is outlined');
    const plain = s.render().join();
    for (const fr of [{ blink: true }, { breathe: true }, { eager: true }]) assert.notEqual(PE.bust(f.look, fr, 2).render().join(), PE.bust(f.look, {}, 2).render().join(), f.id + ' ' + JSON.stringify(fr));
    assert.ok(plain.length); }
  /* at the fine detail the eye is an oval with a white catch-light */
  const s4 = PE.bust(D.FOLK[0].look, {}, 4), fine = s4.big.render(); assert.ok(fine.includes('#ffffff'), 'catch-light at 4x');
});
check('folk.js, life.js, town_scene.js and opening_art.js hand their people to the painter', () => {
  assert.match(src('folk'), /PE\.bust\(f\.look, fr, K\)/); assert.match(src('life'), /PEOPLE\.bust\(look,/); assert.match(src('life'), /PEOPLE\.keeperLook/);
  assert.match(src('town_scene'), /PE\.folk\(lk, frame, dir, TK\)/); assert.match(src('opening_art'), /A\.PEOPLE\.pigeon\(/);
  for (const f of ['pixel_polish_4', 'folk', 'life', 'life_rules']) assert.ok(!/Math\.random\s*\(/.test(src(f)), f + ' uses Math.random');
});
check('the shopkeepers: every town has a look the painter draws, each in every frame, and they read apart', () => {
  const seen = new Set();
  for (const t of Object.keys(L.KEEPERS)) { const look = PE.keeperLook(L.keeperOf(t), A.SKIN, A.HAIR); assert.ok(look.clothes && look.skin, t);
    const r = PE.bust(look, { arms: 'rest' }, 1, { slope: .6 }).render().join(); assert.ok(!seen.has(r), t + ' shares a keeper'); seen.add(r);
    const frames = new Set(['rest', 'polish', 'polish2', 'wave1', 'wave2'].map(arms => PE.bust(look, { arms }, 2, { slope: .6 }).render().join())); assert.equal(frames.size, 5, t + ' arms frames');
    for (const g of ['down', 'side']) assert.notEqual(PE.bust(look, { gaze: g, arms: 'rest' }, 2, { slope: .6 }).render().join(), PE.bust(look, { arms: 'rest' }, 2, { slope: .6 }).render().join(), t + ' gaze ' + g); }
});
check('townsfolk: 11 x 15 at any detail, feet on the same rows, every pose and facing its own picture, eyes on the face', () => {
  const looks = [{ skin: '#e8b98e', hair: '#3a2414', hs: 'short', cloth: '#3f6fb0' }, { skin: '#c98e5e', hair: '#c8a050', hs: 'long', cloth: '#a8443a', basket: true }, { skin: '#9a6640', hair: '#24222a', hs: 'bun', cloth: '#6a8a4a', apron: '#e8e0d0' }, { skin: '#f2c9a0', hair: '#9a9a9a', hs: 'bald', cloth: '#6a4a8a', beard: '#9a9a9a' },
    { skin: '#e8b98e', hair: '#c8c4bc', hs: 'long', cloth: '#5a7a4a', shawl: '#8a6a3a' }, { skin: '#e6dccf', hair: '#e8e8f0', hs: 'long', cloth: '#24242e', hat: ['hood', '#1e1e28'] }, { skin: '#e0a882', hair: '#9a9a94', hs: 'short', cloth: '#3a4a5a', hat: ['horned', '#8a949c'], beard: '#b4b4ac' }, { skin: '#f2c9a0', hair: '#c0602a', hs: 'short', cloth: '#e8e0d0', hat: ['chef', '#f4f0e8'] }];
  for (const lk of looks) { const pics = new Set();
    for (const [fr, dir] of [[0, 0], [0, 1], [1, 1], [0, -1], [1, -1], ['cheer', 0], ['wave', 0], ['wave2', 0]]) { const s = PE.folk(lk, fr, dir, 1), r = s.render();
      assert.equal(s.w, 11); assert.equal(s.h, 15); pics.add(r.join()); assert.equal(r.join(), PE.folk(lk, fr, dir, 1).render().join(), 'deterministic');
      let low = -1; r.forEach((c, i) => { if (c) low = Math.max(low, Math.floor(i / 11)); }); assert.ok(low === 13 || low === 14, `feet on row ${low} ${JSON.stringify(lk)} ${fr} ${dir}`);
      const eye = r.slice(5 * 11, 6 * 11).filter(c => c === (lk.glow || '#141018')).length; assert.ok(eye >= (dir ? 1 : 2), `eyes ${JSON.stringify(lk)} ${fr} ${dir}: ${eye}`);
      for (const k of [2, 3, 4]) { const f = PE.folk(lk, fr, dir, k); assert.equal(f.big.w, 11 * k); assert.equal(f.big.h, 15 * k); } }
    assert.equal(pics.size, 8, 'every pose its own picture ' + JSON.stringify(lk)); }
});
check('the docs mark the people polished in batch 4', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'creature-polish.md'), 'utf8');
  for (const re of [/\| Townsfolk[^\n]*\| polished \| 4 \|/, /\| Quest givers' portraits[^\n]*\| polished \| 4 \|/, /\| Shopkeepers[^\n]*\| polished \| 4 \|/, /\| The opening's cast[^\n]*\| polished[^|\n]* \| 4 \|/]) assert.match(doc, re);
});
console.log(checks + ' batch-4 polish checks passed');
