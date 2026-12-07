/* Field guide order (owner, 28 Nov 2026: "left-to-right should be the unlocks as you unlock"): every page lists its
   entries in unlock order, and an entry close to its next entry keeps its place (it only gains the "Near next entry"
   line) instead of jumping to the front. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data;
      S.unlocked.woodcutting = true; S.xp.woodcutting = D.XPF[40];
      const trees = [...D.NODES.wood].sort((a, b) => a.lvl - b.lvl), mid = trees[3];
      S.mast = S.mast || {}; S.mast['wood:' + trees[0].id] = 30; S.mast['wood:' + mid.id] = 95;   /* the mid tree is nearest its next entry */
      DQ.go('bestiary'); DQ.ui.DO.guidetopic('wood'); DQ.ui.render(true);
      /* 7 Dec 2026: a chapter's sections each run in unlock order, and the undiscovered fold into one row; opening every
         row shows the whole section */
      document.querySelectorAll('.gs-more[aria-expanded="false"]').forEach(b => DQ.ui.DO.guidemore(b.dataset.a));
      const secs = [...document.querySelectorAll('#view .gs')].map(s => [...s.querySelectorAll('.gt')].map(e => e.dataset.a));
      const near = [...document.querySelectorAll('.guide-entry-list .gt.near')].map(e => e.dataset.a);
      const lvl = id => D.NODES.wood.find(t => t.id === id).lvl;
      return { secs, sorted: secs.every(k => k.every((id, i) => !i || lvl(k[i - 1]) <= lvl(id))), all: secs.flat().sort(), expected: trees.map(t => t.id).sort(), mid: mid.id, near, midSec: secs.find(k => k.includes(mid.id)), midAt: trees.filter(t => t.lvl < mid.lvl && secs.find(k => k.includes(mid.id)).includes(t.id)).length };
    });
    assert.deepEqual(r.all, r.expected, 'every tree is in one section of Woodcutting');
    assert.ok(r.sorted, 'each section runs left to right in unlock order: ' + JSON.stringify(r.secs));
    assert.ok(r.near.includes(r.mid), 'the tree nearest its next entry is marked by its state');
    assert.equal(r.midSec.indexOf(r.mid), r.midAt, 'and keeps its place in the order');
    assert.deepEqual(errors, []);
    console.log('guide-order: entries in unlock order; near entries keep their place');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
