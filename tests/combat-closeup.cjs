/* The fight's close-up (owner, 29 Nov 2026): ordinary creatures up to 2.4 m are fought one step larger; bosses,
   mini-bosses, tower floors and taller creatures keep the wide stage. Node checks of the rule, then the real stage. */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { window: {}, console }; ctx.window.DQ = { data: { MON: {} } }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/combat_motion_rules.js'), 'utf8'), ctx);
const CM = ctx.window.DQ.COMBAT_MOTION;
assert.equal(CM.closeUp({ id: 'rat' }, { h: .3 }), true, 'a rat: close-up');
assert.equal(CM.closeUp({ id: 'troll' }, { h: 3.2 }), false, 'a troll: wide');
assert.equal(CM.closeUp({ id: 'grubnash', boss: { req: 8 } }, { h: 2 }), false, 'a boss: wide');
assert.equal(CM.closeUp({ id: 'm', mini: { req: 1 } }, { h: 1 }), false, 'a mini-boss or tower floor: wide');
assert.equal(CM.closeUp(null, { h: 1 }), false);
console.log('PASS combat close-up (rules)');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const fight = id => p.evaluate(async id => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, m = Q.data.MON[id]; Q.S.towns[m.town] = { visited: true, boss: false }; Q.S.town = m.town;
      for (const sk of ['melee', 'defence', 'hitpoints']) for (let i = 0; i < 40; i++) Q.addXp(sk, 4000, { quiet: true });
      Q.give('shrimp', 20); Q.openingCombatNeed = () => null; Q.fightSupplyNeed = () => null; Q.paused = false; Q.stopAct(true); Q.startAct('fight', id, { quiet: true }); if (Q.fight) Q.fight.tracking = 0; Q.paused = true; /* the fight stays on the stage while it is measured (a strong hero wins in seconds on a busy machine) */ Q.go('combat'); Q.ui.render(true);
      const bound = () => { const fe = document.querySelector('#av-foe .cm-foe'); return fe && fe.dataset.creature === id && Q.combatMotion.foeShown && Q.combatMotion.foeShown(); };
      for (let i = 0; i < 80 && !bound(); i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 200));
      const a = document.querySelector('#view .encounter-arena'); return { fight: Q.fight && Q.fight.id, close: a.classList.contains('cx-close'), k: +getComputedStyle(a).getPropertyValue('--k'), hero: document.querySelector('#av-you .cm-hero').getBoundingClientRect().height }; }, id);
    const rat = await fight('rat'), boss = await fight('grubnash'), rat2 = await fight('rat');
    assert.equal(rat.fight, 'rat'); assert.equal(boss.fight, 'grubnash');
    assert.deepEqual([rat.close, rat.k], [true, 6], 'a rat at 1920: close-up, 6x');
    /* 5 Dec 2026 (one pixel size): the hero is one 72 x 96 drawing shown at 1x or 2x, so the stage's scale is 3 or 6
       (css --k 5 snaps to 6): at 1920 the hero is 6x on both stages and the close-up shows in the creature and the framing */
    assert.deepEqual([boss.close, boss.k], [false, 6], 'Grubnash: the wide stage, 6x');
    assert.ok(rat.hero >= boss.hero, 'the hero is never smaller in the close-up: ' + rat.hero + ' vs ' + boss.hero);
    assert.deepEqual([rat2.close, rat2.k], [true, 6], 'and back to the close-up after the boss');
    assert.deepEqual(errors, []); console.log('PASS combat close-up (stage)');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
