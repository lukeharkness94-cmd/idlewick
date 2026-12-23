/* node tests/villager-faces.cjs: the people's portraits (js/pixel_faces.js, shown through js/folk.js).
   Node: everyone in D.FOLK has a face of their own on the 64 grid; no two share more than a small part of the face area;
         blinking, keen and breathing frames each differ from rest; the 32 x 32 list size keeps the figure, its eyes and
         its own blink; the drawing takes nothing from Math.random.
   Browser (needs the preview server, IDLEWICK_URL): each box size gets a drawing that lands on it at a whole scale, every
         person's picture is their own, and without the file the plain busts come back. */
const assert = require('node:assert/strict'), { harness } = require('./engine-harness.cjs');
const h = harness(); h.load('folk'); const D = h.q.data;
{ const r0 = Math.random; Math.random = () => { throw new Error('Math.random'); }; try { h.load('pixel_faces'); } finally { Math.random = r0; } }
const FX = h.q.faces, ids = D.FOLK.map(f => f.id), FRAMES = [{ blink: true }, { eager: true }, { breathe: true }];
const diff = (a, b) => a.reduce((n, c, i) => n + (c !== b[i]), 0);

assert.ok(ids.length >= 34, 'the whole cast ' + ids.length);
for (const id of ids) {
  assert.ok(FX.has(id), id + ' has a face'); const g = FX.grid(id), s = FX.small(id), on = g.filter(Boolean).length;
  assert.equal(g.length, 4096, id + ' is 64 x 64'); assert.equal(s.length, 1024, id + ' is 32 x 32 in lists');
  assert.ok(on > 1300 && on < 3700, `${id} fills a portrait, with air round it (${on})`);
  assert.ok(g.every(c => !c || /^#[0-9a-f]{6}$/.test(c)), id + ' flat colours only');
  assert.ok(new Set(g.filter(Boolean)).size >= 14 && new Set(g.filter(Boolean)).size <= 48, `${id} has a small palette (${new Set(g.filter(Boolean)).size})`);
  for (const fr of FRAMES) { const k = Object.keys(fr)[0], n = diff(FX.grid(id, fr), g); assert.ok(n >= 6, `${id} ${k} differs from rest (${n})`); if (k !== 'breathe') assert.ok(n < 260, `${id} ${k} moves the eyes and brows only (${n})`); }
  assert.ok(diff(FX.small(id, { blink: true }), s) >= 2, id + ' blinks in lists too');
  assert.deepEqual([...FX.grid(id, { breathe: true })].slice(0, 63 * 64), [...g].slice(64), id + ' breath lifts the figure a pixel');
  const share = s.filter(Boolean).length * 4 / on; assert.ok(share > .85 && share < 1.15, `${id} keeps their shape at 32 (${share.toFixed(2)})`);
}
/* their own skull, eyes and mouth: the middle of the drawing, colour for colour */
const area = id => { const g = FX.grid(id), out = []; for (let y = 14; y < 48; y++) for (let x = 14; x < 50; x++) out.push(g[y * 64 + x]); return out; }, A = Object.fromEntries(ids.map(id => [id, area(id)]));
let worst = [0, '']; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = A[ids[i]], b = A[ids[j]], same = a.reduce((n, c, k) => n + (c && c === b[k] ? 1 : 0), 0) / a.length; if (same > worst[0]) worst = [same, ids[i] + ' and ' + ids[j]]; }
assert.ok(worst[0] < .06, `no two share a face: ${worst[1]} ${(worst[0] * 100).toFixed(1)}%`);
/* nor an outline */
const sil = id => FX.grid(id).map(c => !!c); const S = Object.fromEntries(ids.map(id => [id, sil(id)]));
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) assert.ok(diff(S[ids[i]], S[ids[j]]) > 150, `${ids[i]} and ${ids[j]} have their own outline`);
console.log(`villager faces: ${ids.length} people, most alike ${worst[1]} at ${(worst[0] * 100).toFixed(1)}%`);

(async () => { const { chromium } = require('playwright'), b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  try { const url = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html', errors = [];
    for (const dpr of [1, 2]) { const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dpr }); p.on('pageerror', e => errors.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.DQ && DQ.folkPortrait);
      const r = await p.evaluate(async () => { const F = DQ.data.FOLK, box = document.createElement('div'); document.body.appendChild(box); const out = {};
        for (const size of [32, 48, 64, 96, 128, 192]) { box.innerHTML = DQ.folkPortrait('Elder Peg', size); const i = box.firstChild; await i.decode(); out[size] = i.naturalWidth; }
        box.remove(); return { out, urls: new Set(F.map(f => DQ.folkUrl(f, 2))).size, n: F.length }; });
      assert.equal(r.urls, r.n, 'everyone looks like themselves'); for (const [size, w] of Object.entries(r.out)) { const k = size * dpr / w; assert.ok(Number.isInteger(k), `a ${size} px box on a ${dpr}x screen shows whole pixels (${w} drawn)`); }
      assert.equal(r.out[32], dpr > 1 ? 64 : 32, 'lists use the full drawing where the screen has the dots'); await p.close(); }
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message)); await p.route('**/pixel_faces.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' })); await p.goto(url); await p.waitForFunction(() => window.DQ && DQ.folkPortrait);
    /* a packaged page carries its scripts inline, so there is nothing to leave out */
    const plain = await p.evaluate(() => !!DQ.faces || [48, 96].every(s => /^<img[^>]+src="data:image/.test(DQ.folkPortrait('Elder Peg', s)))); assert.ok(plain, 'without the file the plain bust is shown');
    assert.deepEqual(errors, []); console.log('villager faces: sizes whole at 1x and 2x, plain busts without the file'); } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
