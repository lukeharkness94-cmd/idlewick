/* Items on the 64 x 64 grid (owner, 4 Dec 2026: every sprite in the bosses' look; js/pixel_items_big.js and its batch
   files): every drawing in A.ITEM_BIG is a 64 x 64 image with a real subject in it, no two are the same picture, a box
   of 64 px or more gets the big drawing and smaller boxes keep the 16 x 16 sprite. Generic: later batches are covered
   as they add ids. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { const A = DQ.pixelArt, D = DQ.data, out = { bad: [], dupes: [], art: [], ids: 0 }, seen = new Map();
      const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      for (const id of Object.keys(A.ITEM_BIG)) { out.ids++;
        const src = A.itemBigUrl(id); if (!src) { out.bad.push(id + ': no image'); continue; }
        const im = await load(src); if (im.naturalWidth !== 64 || im.naturalHeight !== 64) { out.bad.push(`${id}: ${im.naturalWidth}x${im.naturalHeight}`); continue; }
        const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 64, 64).data;
        let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
        if (n < 300) out.bad.push(`${id}: only ${n} opaque pixels`);
        const key = Array.from(d).join(','); if (seen.has(key)) out.dupes.push(`${seen.get(key)} = ${id}`); else seen.set(key, id);
        if (D.ITEMS[id]) { const h = document.createElement('div');
          h.innerHTML = DQ.artImage('item', id, 64); const big = h.querySelector('img');
          h.innerHTML += DQ.artImage('item', id, 48); const small = h.querySelectorAll('img')[1];
          const bigIm = big && await load(big.src), smallIm = small && await load(small.src);
          if (!bigIm || bigIm.naturalWidth !== 64) out.art.push(`${id}: 64 px box gives ${bigIm && bigIm.naturalWidth}`);
          if (!smallIm || smallIm.naturalWidth !== 48 || String(A.logicalOf(small.src)) !== '16,16') out.art.push(`${id}: 48 px box gives ${smallIm && smallIm.naturalWidth} ${A.logicalOf(small.src)}`); } } /* tidy pass (5 Dec 2026): the 16 x 16 sprite drawn at 3x the detail, its logical size kept */
      return out; });
    assert.ok(r.ids > 0, 'A.ITEM_BIG has drawings');
    assert.deepEqual(r.bad, [], 'every big drawing is a 64 x 64 image with a subject');
    assert.deepEqual(r.dupes, [], 'no two big drawings are the same picture');
    assert.deepEqual(r.art, [], 'a 64 px box shows the big drawing, a 48 px box the 16 x 16 sprite at three times the detail');
    assert.deepEqual(errors, []); console.log(`PASS item big (${r.ids} drawings)`);
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
