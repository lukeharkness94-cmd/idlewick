/* A first win over a mini-boss plays out on the stage (owner, 28 Dec 2026: "Gnarlroot down as defeated but still has life
   left"): the win ends the fight at once, so its health bar has to empty with the last blow instead of keeping the
   figure from before it; then the stage goes back to Where to fight and queued work starts, with no pop-up to wait for.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/ node tests/first-win-stage.cjs */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), errors = [];
  try {
    for (const calm of [false, true]) {
      const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
      await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
      await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
      await p.evaluate(calm => { const S = DQ.S, D = DQ.data; for (let i = 0; i < 12; i++) DQ.closeModal(); S.tut.prepareCombat = false; S.tut.hidden = true; S.settings.reduceFx = calm; if (DQ.applyFx) DQ.applyFx(); document.documentElement.classList.toggle('calm', calm);
        for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[60]; S.atkXp = D.XPF[60]; S.towns.mossbarrow = { visited: true, boss: false }; S.town = 'mossbarrow'; S.hp = DQ.maxHp(); S.inv.shrimp = 20; DQ.fxDirty();
        DQ.go('combat'); }, calm);
      /* the page is drawn before the fight starts: a freeze of over five seconds counts as time away, and a win while away shows nothing */
      await p.waitForTimeout(1500);
      await p.evaluate(() => { const S = DQ.S; DQ.startAct('fight', 'gnarlroot', { quiet: true }); S.queue = [{ kind: 'fish', id: 'shrimp' }];
        /* the last blow comes with a good part of its health still on the bar */
        window.__seen = []; window.__t = 0; DQ.on('slain', () => { window.__t = performance.now(); });
        const look = () => { const t = document.querySelector('.encounter-arena [data-b="fhptxt"]'), w = document.querySelector('.encounter-arena [data-b="fhp"]'); if (window.__t) window.__seen.push([Math.round(performance.now() - window.__t), t && t.textContent, w && w.style.width, !!DQ.bossHold, !!document.querySelector('.cw-window'), DQ.act && DQ.act.kind]); setTimeout(look, 60); }; look();
        const cut = () => { if (DQ.fight && DQ.fight.id === 'gnarlroot' && DQ.fight.hp > 0) { if (DQ.fight.hp > 24) DQ.fight.hp = 24; } if (!window.__t) setTimeout(cut, 30); }; cut(); });
      await p.waitForFunction(() => window.__t && performance.now() - window.__t > 6000, null, { timeout: 60000 });
      const seen = await p.evaluate(() => window.__seen), max = await p.evaluate(() => DQ.data.MON.gnarlroot.hp), zero = seen.find(s => s[1] === `0 / ${max}`);
      const late = seen.filter(s => s[1] && s[1] !== `0 / ${max}`).pop(); assert.ok(zero && (!late || late[0] < 2500), 'the bar empties with the last blow: ' + JSON.stringify(seen.filter((x, i) => i % 8 === 0))); assert.match(zero[2], /^0/);
      assert.ok(!seen.some(s => s[0] > zero[0] && s[1] && s[1] !== `0 / ${max}`), 'and stays empty while it is shown');
      const last = seen[seen.length - 1]; assert.equal(last[3], false, 'the stage is let go'); assert.equal(last[4], true, 'and Where to fight is back'); assert.equal(last[5], 'fish', 'and queued work has started');
      await p.close();
    }
    assert.deepEqual(errors, []); console.log('PASS first win: the bar empties with the last blow, then the stage and the queue move on');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
