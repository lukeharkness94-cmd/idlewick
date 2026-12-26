/* The bell says what is in it (owner, 26 Dec 2026: "make it more obvious when something goes to the notification bell
   though. I don't want a load of stuff to be missed as a result"; js/bell_tag.js).
   1. A first find raises no note on the page: the bell turns into a gold tag with the thing's picture and "1 new".
   2. The tag keeps its words clear of its edge and nothing beside it moves as it lights, at every size of window.
   3. It names the newest few in its tooltip, swings once (never under calm) and goes out only when it is opened.
   4. After a reload it is still lit. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), errs = [];
  try { await Promise.all([[1920, 1080, 1], [1440, 900, 1], [1440, 900, 1.3]].map(async ([width, height, size]) => {
    const p = await b.newPage({ viewport: { width, height } }), at = `${width} × ${height} at ${size}`; p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => window.DQ && DQ.started);
    await p.evaluate(size => { const Q = DQ, S = Q.S; S.settings.uiScale = size; S.settings.tut = false; S.settings.notify = true; Q.applyScale(); S.coins = 12345678; for (const s of Q.data.SKILLS) S.unlocked[s.id] = true; Q.go('mining'); Q.closeModal(); Q.give('ore_tin', 1); Q.readBell();
      window._spins = 0; const an = Element.prototype.animate; Element.prototype.animate = function (...a) { if (this.closest && this.closest('.bellb')) window._spins++; return an.apply(this, a); }; Q.ui.render(true); }, size);
    const look = () => p.evaluate(() => { const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom].map(v => Math.round(v)); }, bell = document.querySelector('.bellb'), dot = bell.querySelector('.belldot'), pic = bell.querySelector('.bell-pic img');
      const words = document.createRange(); words.selectNodeContents(dot); return { lit: bell.classList.contains('lit'), said: dot.hidden ? '' : dot.innerText.trim(), tip: bell.dataset.tip, label: bell.getAttribute('aria-label'), box: box(bell), words: dot.hidden ? null : box(words), pic: !!pic && pic.getBoundingClientRect().width > 0,
        near: [...document.querySelectorAll('#topnav .tnav, #hud .h-coin, #hud .iconb:not(.bellb)')].map(e => box(e).slice(0, 2)), notes: document.querySelectorAll('.note').length }; });
    await p.evaluate(() => { DQ.readBell(); DQ.ui.upd(); }); const dark = await look(); assert.equal(dark.lit, false); assert.equal(dark.said, '');
    await p.evaluate(() => { DQ.S.seen.items = { ...DQ.S.seen.items, shrimp: 1 }; delete DQ.S.seen.items.ore_tin; delete DQ.S.inv.ore_tin; document.querySelectorAll('.note').forEach(n => n.remove()); DQ.grant('ore_tin', 1); DQ.ui.upd(); });
    const one = await look(); assert.ok(one.lit, at + ': lit'); assert.match(one.said, width === 1920 ? /^1 new$/ : /^1( new)?$/); assert.equal(one.notes, 0, at + ': nothing rises on the page');
    assert.match(one.tip, /New since you last looked: New item: Tin ore\. Click to read\./); assert.equal(one.label, 'Recent activity, 1 new'); if (width === 1920) assert.ok(one.pic, 'the thing itself is shown');
    assert.equal(await p.evaluate(() => window._spins), 1, 'one swing');
    await p.evaluate(() => { for (let i = 0; i < 140; i++) DQ.notify({ kind: 'info', key: 'research:rat', title: 'Entry ' + i, sound: false }); DQ.ui.upd(); });
    const full = await look(); assert.match(full.said, /^99\+/); assert.match(full.tip, /Entry 139, Entry 138, Entry 137, Entry 136 and \d+ more/);
    assert.ok(full.words[0] >= full.box[0] + 6 && full.words[1] <= full.box[1] - 5, `${at}: the words stay inside the tag ${JSON.stringify([full.box, full.words])}`);
    assert.deepEqual(full.near, dark.near, at + ': nothing beside it moves');
    await p.evaluate(() => { document.documentElement.classList.add('calm'); window._spins = 0; }); await p.waitForTimeout(1600); await p.evaluate(() => DQ.notify({ kind: 'info', key: 'mast:mine:tin', title: 'Field guide: Tin' })); assert.equal(await p.evaluate(() => window._spins), 0, 'no swing under calm');
    /* still lit after a reload, out once it is opened */
    await p.evaluate(() => DQ.save()); await p.reload(); await p.waitForFunction(() => window.DQ && DQ.ui && DQ.data); await p.getByRole('button', { name: 'Continue' }).first().click(); await p.waitForFunction(() => DQ.started); await p.evaluate(() => { DQ.closeModal(); DQ.ui.upd(); });
    assert.ok((await look()).lit, at + ': still lit after a reload');
    await p.locator('.bellb').click(); assert.match(await p.locator('.modal .bell-h').first().innerText(), /New since you last looked/); await p.keyboard.press('Escape'); await p.evaluate(() => DQ.ui.upd());
    const read = await look(); assert.equal(read.lit, false, at + ': opening it reads everything'); assert.equal(read.label, 'Recent activity');
  })); assert.deepEqual(errs, []); console.log('PASS the bell shows what is in it until it is opened, at three sizes'); }
  finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
