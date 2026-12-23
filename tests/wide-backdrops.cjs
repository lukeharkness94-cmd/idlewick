/* A wide work scene is never its own reflection (owner, 22 Dec 2026: "no mirrored backdrops"; js/skill_backdrops.js,
   the two ends of a wide work scene). The scene shows its 240 x 100 district in the middle and, past it on each side, a
   piece painted for that side.
   1 every workplace has a left end and a right end of its own (A.DISTRICT_SIDES), and every kind of district a skill
     asks for finds one: the seventeen workplaces at Withy Green and one outdoor and one indoor in every other town
   2 neither end is the district turned round, nor the other end turned round: below the sky more than a third of the
     pixels differ (a mirror differs by none)
   3 the join does not show: across it, neighbouring columns differ no more than the district's own busiest columns (a timber's edge) do
     (since 23 Dec 2026 a place is one painting 2160 px long, cut in three: a trunk or a door post may stand right on the cut, so
     the step there may be as big as the painting's own)
   4 on the page (1920 x 1080 and QHD) the two ends are what is drawn beside the district, unflipped, the same ones after a
     redraw; the farm's scene, never wider than itself, has none */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);

    /* 1 to 3 */
    const HOME = [['wood', 'woodcutting'], ['mine', 'mining'], ['fish', 'fishing'], ['thieve', 'thieving'], ['train', 'hunting'], ['train', 'beastmastery'], ['course', 'athletics'], ['drill', 'melee'], ['drill', 'ranged'], ['recipe', 'cooking'], ['recipe', 'smithing'], ['recipe', 'crafting'], ['recipe', 'carpentry'], ['recipe', 'herbalism'], ['recipe', 'enchanting'], ['alch', 'magic'], ['recipe', 'exploration'], ['recipe', 'farming']];
    const list = HOME.map(x => ['willowbrook', ...x]).concat([['mossbarrow', 'wood', 'woodcutting'], ['mossbarrow', 'recipe', 'cooking'], ['saltmere', 'fish', 'fishing'], ['saltmere', 'recipe', 'crafting'], ['ironpeak', 'mine', 'mining'], ['ironpeak', 'recipe', 'smithing'], ['gloomfen', 'fish', 'fishing'], ['gloomfen', 'recipe', 'herbalism'], ['emberfall', 'drill', 'melee'], ['emberfall', 'recipe', 'smithing'], ['skyreach', 'train', 'hunting'], ['skyreach', 'alch', 'magic'], ['hollow', 'thieve', 'thieving'], ['hollow', 'recipe', 'exploration']]);
    const places = await p.evaluate(() => Object.entries(DQ.pixelArt.DISTRICT_SIDES).map(([k, v]) => [k, typeof v.L, typeof v.R]));
    assert.ok(places.length >= 16 && places.every(x => x[1] === 'function' && x[2] === 'function'), 'every workplace has both ends ' + JSON.stringify(places));
    for (const [town, kind, key] of list) { const r = await p.evaluate(async ([town, kind, key]) => { const load = u => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); ok({ w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }); }; i.src = u; });
        const u = DQ.districtUrl(town, kind, key, null), s = DQ.districtSides(u); if (!s) return null; const [L, M, R] = await Promise.all([s[0], u, s[1]].map(load)), W = M.w, H = M.h;
        const gap = (A, ax, B, bx, y) => { const i = (y * W + ax) * 4, j = (y * W + bx) * 4; return Math.abs(A.d[i] - B.d[j]) + Math.abs(A.d[i + 1] - B.d[j + 1]) + Math.abs(A.d[i + 2] - B.d[j + 2]); };
        const unlike = (A, B) => { let n = 0, d = 0; for (let y = Math.round(H * .35); y < H; y++) for (let x = 0; x < W; x++) { n++; if (gap(A, x, B, W - 1 - x, y) > 24) d++; } return Math.round(d / n * 100); };
        const col = (A, ax, B, bx) => { let t = 0; for (let y = 0; y < H; y++) t += gap(A, ax, B, bx, y); return t / H; }; const inside = []; for (let x = 0; x < W - 1; x++) inside.push(col(M, x, M, x + 1)); inside.sort((a, b) => a - b);
        return { size: [L.w, L.h, R.w, R.h].join() === [W, H, W, H].join(), left: unlike(L, M), right: unlike(R, M), ends: unlike(L, R), seams: [col(L, W - 1, M, 0), col(M, W - 1, R, 0)].map(v => +v.toFixed(1)), most: +inside[Math.floor(inside.length * .996)].toFixed(1), drawn: (() => { /* a hand-painted place is one painting cut in three: the step it really has where it is cut */ const S = DQ.pixelArt.SCENERY, g = S && S.paint(town, kind, key); if (!g) return null; const rgb = (x, y) => { const c = g.d[y * g.w + x] || '#000000'; return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }, step = x => { let t = 0; for (let y = 0; y < g.h; y++) { const a = rgb(x, y), b = rgb(x + 1, y); t += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); } return +(t / g.h).toFixed(1); }; return [step(W - 1), step(W * 2 - 1)]; })() }; }, [town, kind, key]);
      const name = town + ' ' + kind + ' ' + key; assert.ok(r && r.size, name + ': both ends, the district\'s own size');
      assert.ok(r.left > 33 && r.right > 33 && r.ends > 33, name + ': neither end is a reflection (% unlike the district, unlike each other) ' + JSON.stringify(r));
      r.seams.forEach((v, i) => assert.ok(v <= Math.max(24, r.most * 1.15, r.drawn ? r.drawn[i] : 0), name + ': the joins do not show ' + JSON.stringify(r))); }

    /* 4: on the page */
    await p.evaluate(() => { DQ.paused = true; for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false; for (const k in DQ.data.SK) S.unlocked[k] = true; });
    const look = pg => p.evaluate(async pg => { DQ.go(pg); DQ.ui.render(true); await new Promise(r => setTimeout(r, 60)); const sc = document.querySelector('#view .activity-scene'); if (!sc) return null; const un = s => (s.match(/url\(["']?([^"')]+)/) || [])[1] || '', land = un(sc.style.getPropertyValue('--landscape')), s = DQ.districtSides(land), q = [getComputedStyle(sc, '::before'), getComputedStyle(sc, '::after')];
      return { sides: !!s, l: !!s && un(q[0].backgroundImage) === s[0], r: !!s && un(q[1].backgroundImage) === s[1], flat: q.every(x => x.transform === 'none'), wide: sc.clientWidth, set: !!sc.style.getPropertyValue('--land-l') }; }, pg);
    for (const [w, h, pages] of [[1920, 1080, ['woodcutting', 'mining', 'cooking', 'woodcutting']], [2560, 1440, ['cooking', 'smithing', 'cooking']]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
      for (const pg of pages) { const r = await look(pg); assert.ok(r && r.sides && r.l && r.r && r.flat, `${w} x ${h} ${pg}: its own two ends beside the district, never flipped ${JSON.stringify(r)}`); assert.ok(r.wide > 720, `${w} x ${h} ${pg}: wider than the district ${r.wide}`); } }
    const farm = await look('farming'); assert.ok(!farm || !farm.set, 'the farm\'s own scene has no ends');
    assert.deepEqual(errors, []);
    console.log('PASS wide backdrops: ' + list.length + ' work scenes with a left and a right end of their own, no reflections, joins that do not show, drawn on the page at 1920 x 1080 and QHD');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
