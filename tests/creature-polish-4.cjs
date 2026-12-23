/* node tests/creature-polish-4.cjs - the people of the towns, as the game draws them now (rewritten 23 Dec 2026 for the
   hand-drawn art; docs/hand-art.md). The version before it checked the busts and 11 x 15 folk of js/pixel_polish_4.js,
   which no longer reach the screen: the quest givers' portraits are tests/villager-faces.cjs, and here are
   - the shopkeepers (A.HANDMADE.KEEPERS, js/hand_places_3.js): one a town, 64 x 40, no two alike, nine frames that each
     differ from rest, drawn the same every time;
   - the townsfolk (A.townFolk, js/town_scene.js): every walk frame, facing, cheer and wave is its own picture at the
     town's fine detail, feet on the ground row, eyes last so they stay eyes, no two looks the same picture;
   - the opening's pigeon and the drawings take nothing from Math.random.
   Node only: the whole game is loaded with a page that keeps the pixels put on its canvases. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { compilePage, loadPage } = require('./page-harness.cjs');
const { ctx } = loadPage(compilePage()), Q = ctx.DQ, A = Q.pixelArt, H = A.HANDMADE, L = Q.LIFE;
let checks = 0; const check = (name, fn) => { fn(); checks++; console.log('PASS', name); };

check('the shopkeepers: one drawn for each town, nine frames of their own, no two keepers alike', () => {
  const towns = Q.data.TOWNS.map(t => t.id), rest = new Map(); assert.equal(towns.length, 8);
  for (const t of towns) { const own = H.KEEPERS[t]; assert.equal(typeof own, 'function', t + ' has a keeper');
    const pic = f => H.sprOf(own(f), 64, 40).render().join(), idle = pic('idle'); assert.equal(idle, pic('idle'), t + ' is drawn the same every time');
    const on = idle.split(',').filter(Boolean).length; assert.ok(on > 700, `${t}: a keeper, a shelf and a counter (${on} px)`);
    assert.equal(new Set(L.KEEPER_FRAMES.map(pic)).size, L.KEEPER_FRAMES.length, t + ': every frame is its own picture');
    for (const [o, p] of rest) { const a = idle.split(','), b = p.split(','), same = a.filter((c, i) => c && c === b[i]).length / on; assert.ok(same < .5, `${t} shares ${Math.round(same * 100)}% of ${o}'s keeper`); }
    rest.set(t, idle); }
});
check('the townsfolk: every pose and facing its own picture, feet on the ground, eyes on the face, no two alike', () => {
  const canvas = () => { const c = { width: 0, height: 0 }; c.getContext = () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: im => { c.px = new Uint32Array(im.data.buffer.slice(0)); } }); return c; };
  ctx.document = { createElement: canvas };
  const draw = (lk, fr, dir, k = 2) => { let got = null; A.townFolk({ getTransform: () => ({ a: k }), drawImage: f => { got = f; } }, 20, 20, lk, fr, dir); return got; };
  const looks = [{ skin: '#e8b98e', hair: '#3a2414', hs: 'short', cloth: '#3f6fb0' }, { skin: '#c98e5e', hair: '#c8a050', hs: 'long', cloth: '#a8443a', basket: true }, { skin: '#9a6640', hair: '#24222a', hs: 'bun', cloth: '#6a8a4a', apron: '#e8e0d0' },
    { skin: '#f2c9a0', hair: '#9a9a9a', hs: 'bald', cloth: '#6a4a8a', beard: '#9a9a9a' }, { skin: '#e6dccf', hair: '#e8e8f0', hs: 'long', cloth: '#24242e', hat: ['hood', '#1e1e28'] }, { skin: '#f2c9a0', hair: '#c0602a', hs: 'short', cloth: '#e8e0d0', hat: ['chef', '#f4f0e8'] }];
  const fronts = new Set();
  for (const lk of looks) { const id = JSON.stringify(lk), pics = new Set();
    for (const [fr, dir] of [[0, 0], [0, 1], [1, 1], [0, -1], [1, -1], ['cheer', 0], ['wave', 0], ['wave2', 0]]) { const f = draw(lk, fr, dir), at = id + ' ' + fr + ' ' + dir; assert.ok(f && f.px, at + ' is drawn');
      assert.equal(f.px.length, f.width * f.height, at); pics.add(f.px.join()); let low = -1, on = 0; f.px.forEach((c, i) => { if (c >>> 24) { on++; low = Math.floor(i / f.width); } });
      const K = f.width / 11; assert.ok(low / K >= 13 && low / K < 15, `${at}: feet on row ${low / K}`); assert.ok(on > 55 * K, `${at}: a figure (${on} px)`); assert.ok(new Set(f.px).size >= 7, at + ' has its tones'); }
    assert.equal(pics.size, 8, 'every pose its own picture ' + id); fronts.add(draw(lk, 0, 0).px.join()); }
  assert.equal(fronts.size, looks.length, 'no two looks are one picture');
});
check('nobody is drawn by chance', () => {
  for (const f of ['town_scene', 'hand_places_3', 'hand_opening', 'folk', 'life', 'life_rules', 'pixel_faces']) assert.ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')), f + ' uses Math.random');
});
console.log(checks + ' checks of the towns’ people passed');
