/* node tests/creature-polish-2.cjs - the small animals, as the game draws them now (rewritten 23 Dec 2026 for the
   hand-drawn art; docs/hand-art.md; the version before it checked js/pixel_polish_2.js, whose drawings no longer reach
   the screen):
   - small game, birds, the hive and the small companions are drawn by hand in both views, the wisps and orbs hover and
     the rest stand on the ground, no two share a silhouette, the rabbit and the hare differ in colour too;
   - the yard animals of the towns (js/town_life.js) keep their sizes beside the townsfolk, with an outline and an eye;
   - the work scenes' small life (A.HANDMADE.CRITTERS, js/hand_work_3.js) keeps inside its footprint beside the hero,
     outlined, its frames apart. tests/hand-art.cjs checks the rules every creature shares. Node only. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { compilePage, loadPage } = require('./page-harness.cjs');
const src = n => fs.readFileSync(path.join(__dirname, '..', 'js', n + '.js'), 'utf8');
const Q = loadPage(compilePage()).ctx.DQ, A = Q.pixelArt, H = A.HANDMADE;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };
const IDS = ['chicken', 'rabbit', 'brown_hare', 'red_fox', 'lynx', 'wolverine', 'beaver', 'rock_dove', 'mallard', 'greylag_goose', 'red_grouse', 'capercaillie', 'turkey', 'great_bustard',
  'bees', 'toast', 'cinder', 'bogwisp', 'bubbles', 'hollowling', 'stormchick'];
const HOVER = ['toast', 'cinder', 'bogwisp', 'bubbles', 'hollowling'];
const mask = s => s.render().map(Boolean).join('');

check('small game, birds and small companions: by hand in both views, the wisps and orbs hover, the rest stand', () => {
  for (const id of IDS) for (const v of ['front', 'side']) { const f = A.VIEWS[v][id]; assert.ok(H.drawn.creature.has(id) && f, id + ' ' + v); assert.equal(!!f.flies, HOVER.includes(id), `${id} ${v} flies`); }
  for (const v of ['front', 'side']) assert.equal(mask(A.VIEWS[v].hen()), mask(A.VIEWS[v].chicken()), 'the farm\'s hen is the chicken, ' + v);
  assert.notEqual(mask(A.VIEWS.front.hen()), mask(A.VIEWS.side.hen()), 'the hen\'s front is not her profile');
});
check('neighbours read apart: no two share a silhouette in either view, and the rabbit is not the hare\'s colour', () => {
  for (const v of ['front', 'side']) { const seen = new Map(); for (const id of IDS) { const m = mask(A.VIEWS[v][id]()); assert.ok(!seen.has(m), `${id} ${v} shares a silhouette with ${seen.get(m)}`); seen.set(m, id); } }
  const col = id => A.VIEWS.front[id]().render().filter(Boolean), B = new Set(col('brown_hare')), a = col('rabbit'), share = a.filter(c => B.has(c)).length / a.length; assert.ok(share < .3, `rabbit and hare share ${share.toFixed(2)} of their colours`);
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
check('the work scenes\' small life: inside its footprint beside the hero, outlined, every frame its own picture', () => {
  /* the footprint each may fill, in district pixels (a third of a design px): a squirrel at the shin, a gull small in the sky */
  const FOOT = { squirrel: [8, 6], robin: [6, 5], pigeon: [6.5, 6], rabbit: [6, 6], mouse: [7, 4], hopper: [5, 4], cat: [11, 7], fish: [6, 6], swim: [11, 5], bird: [5, 4], gull: [7, 4], butterfly: [4, 4], dragonfly: [6, 4], bee: [3, 2.5], moth: [4, 4] };
  const seen = new Map(), lum = c => { const v = parseInt(c.slice(1, 7), 16); return ((v >> 16) & 255) * .3 + ((v >> 8) & 255) * .59 + (v & 255) * .11; };
  for (const [key, make] of Object.entries(H.CRITTERS)) { const kind = Object.keys(FOOT).sort((a, b) => b.length - a.length).find(k => key.startsWith(k)); assert.ok(kind, key + ' has a footprint here');
    const g = make(kind === 'bird' ? '#3a3a44' : undefined), [fw, fh] = FOOT[kind], on = [...g.d].filter(Boolean); assert.ok(g.w / 3 <= fw + .01 && g.h / 3 <= fh + .01, `${key} ${(g.w / 3).toFixed(1)} x ${(g.h / 3).toFixed(1)} outgrows ${fw} x ${fh}`);
    assert.ok(on.length >= (g.w > 16 ? 60 : 8), key + ' is drawn'); assert.ok(new Set(on).size >= (kind === 'bird' ? 1 : g.w > 9 ? 4 : 2), `${key} has its tones (${new Set(on).size})`); assert.ok(Math.min(...on.map(lum)) < 95, key + ' holds an edge');
    const m = g.w + ':' + [...g.d].join(); assert.ok(!seen.has(m), `${key} is ${seen.get(m)} again`); seen.set(m, key); }
  assert.ok(!/Math\.random\s*\(/.test(src('hand_work_3')), 'no Math.random in the drawings');
});
console.log(checks + ' checks of the small animals passed');
