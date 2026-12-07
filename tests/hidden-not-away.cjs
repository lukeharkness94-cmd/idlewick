/* Hidden is not away (owner, 7 Dec 2026: swiping to another Space on a Mac "suggests I've been away - it should only do
   that when the game is closed"). The game hidden for two minutes catches up its work by the time-away rules but opens
   no Welcome Back; a closed game still does (boot.js, covered by the offline tests). */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { const Q = DQ; for (let i = 0; i < 12; i++) Q.closeModal(); Q.S.tut.hidden = true;
      let welcomes = 0; Q.on('welcome', () => welcomes++);
      Q.startAct('woodcutting', Q.data.NODES.wood[0].id, { quiet: true }) || Q.startAct('wood', Q.data.NODES.wood[0].id, { quiet: true });
      const xp0 = JSON.stringify(Q.S.xp), was = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden'), now0 = Date.now, skip = 120000;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'));
      Date.now = () => now0() + skip; /* two minutes on another Space */
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange'));
      await new Promise(res => setTimeout(res, 300)); Date.now = now0; delete document.hidden;
      return { welcomes, moved: JSON.stringify(Q.S.xp) !== xp0, modal: !!document.querySelector('.modal-back:not([hidden]) .welcome, #welcome:not([hidden])'), act: !!Q.act }; });
    assert.equal(r.welcomes, 0, 'no Welcome Back after the game was only hidden');
    assert.equal(r.modal, false, 'no Welcome Back pop-up');
    assert.ok(r.moved, 'the hidden time was still worked');
    assert.deepEqual(errors, []);
    console.log('PASS hidden is not away: two minutes hidden are worked, with no Welcome Back');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
