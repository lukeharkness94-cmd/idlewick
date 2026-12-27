/* The fighter's journal (owner, 7 Dec 2026, option 3; js/combat_journal.js): Gear, Tactics and Stats tabs docked beside
   the fight on wide pages and sliding out over the stage on laptops; abilities, food and the next fight under the stage;
   the fight's area in a strip of creatures across the header, one click to track one; Where to fight over a running
   fight. Weak spots where they can be used: the foe card offers the weapon you own that hits its weak spot, your other
   weapons say what they do against it, and the strip marks the creatures your hits are strong or weak against. */
const assert = require('node:assert/strict');
const path = require('path');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
const start = async (b, width, height) => {
  const p = await b.newPage({ viewport: { width, height } }); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  /* fixture: a new hero with 20 shrimp, a bronze warhammer worn and the bronze sword and dagger in the pack, three
     mudlings met */
  await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false; S.tut.prepareCombat = false; S.inv.shrimp = 20;
    DQ.openingCombatNeed = () => null; DQ.give('bronze_hammer', 1); DQ.give('bronze_dagger', 1); DQ.equipItem('bronze_hammer'); S.beast.kills.mudling = 3; DQ.go('combat'); DQ.ui.render(true); });
  await p.waitForTimeout(400); return { p, errors };
};
const fight = p => p.evaluate(() => { const a = DQ.combatAreas(DQ.S.town)[0]; DQ.startHunt(a.id, 'mudling', false); DQ.act.track = true; DQ.ui.render(true); });
const shown = (p, sel) => p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return s.visibility === 'visible' && r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; });
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    /* ---- 1920 x 1080: edge drawer, same controls ---- */
    { const { p, errors } = await start(b, 1920, 1080);
      assert.equal(await p.locator('#view .combat-targets').evaluate(e => getComputedStyle(e).visibility), 'hidden', 'the fight keeps the full desktop width');
      assert.equal(await p.locator('#view .cwj-toggle').isVisible(), true, 'the edge button opens your fighter');
      await p.locator('#view .cwj-toggle').click();
      await p.locator('#view .combat-targets').evaluate(el => Promise.allSettled(el.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished)));
      assert.ok(await shown(p, '#view .combat-targets'), 'the existing journal opens over the stage');
      assert.deepEqual(await p.locator('#view .cwj-tabs [role=tab]').allTextContents(), ['Gear', 'Tactics', 'Stats'], 'three tabs');
      /* each tab's icon and name keep 6 px clear of its edges (owner, 22 Dec 2026: the drawer was widened for Tactics) */
      const room = await p.evaluate(() => [...document.querySelectorAll('#view .cwj-tabs [role=tab]')].map(e => { const r = document.createRange(); r.selectNodeContents(e);
        const c = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return { tab: e.textContent.trim(), icon: !!e.querySelector('img,.ic,svg'), left: c.left - b.left, right: b.right - c.right }; }));
      assert.ok(room.every(t => t.icon && t.left >= 6 && t.right >= 6), 'every tab keeps its icon and 6 px each side: ' + JSON.stringify(room));
      assert.ok(await shown(p, '#view .cwj-pane[data-k=gear] .combat-equipped'), 'Gear shows what you wear');
      await p.locator('#view .cwj-tabs [data-a=tactics]').click();
      assert.ok(await shown(p, '#view .cwj-pane[data-k=tactics] .cb-auto'), 'Tactics is the board, inline');
      await p.locator('#view .cwj-pane[data-k=tactics] [data-do=boardpace][data-a=careful]').click();
      assert.equal(await p.evaluate(() => DQ.fightPace()), 'careful', 'the pace is set from the tab'); assert.equal(await p.locator('.modal').count(), 0, 'no pop-up for it');
      await p.locator('#view .cwj-tabs [data-a=stats]').click();
      assert.ok(await shown(p, '#view .cwj-pane[data-k=stats] .style-strip'), 'Stats shows the combat levels');
      /* the board button heads the abilities under the stage and opens the Tactics tab */
      await p.locator('#view .cwj-tabs [data-a=gear]').click(); await p.locator('#view .combat-abils .cb-open').click();
      assert.equal(await p.evaluate(() => DQ.ui.cwjTab), 'tactics', 'the board button opens Tactics');
      const tray = await p.evaluate(() => [...document.querySelector('#view .combat-hud').children].map(e => e.classList.contains('cw-next') ? 'next' : e.classList.contains('combat-abils') ? 'abils' : e.classList.contains('combat-food') ? 'food' : e.className));
      assert.deepEqual(tray, ['next', 'abils', 'food'], 'under the stage: the next fight, abilities, food');
      /* in a fight: the creature strip, weak spots and the one-click swap */
      await fight(p); await p.waitForTimeout(900);
      const strip = await p.evaluate(() => { const s = document.querySelector('#view .cx-head .cwj-strip'); return s && { n: s.querySelectorAll('.cwj-mon:not(.cwj-where)').length, whole: s.scrollWidth <= s.clientWidth + 1, here: s.querySelector('.cwj-mon.here')?.dataset.a, bad: s.querySelector('.cwj-mon[data-a=mudling]')?.classList.contains('bad'), unmetMarked: [...s.querySelectorAll('.cwj-mon:not(.cwj-where)')].some(e => e.dataset.a !== 'mudling' && !(DQ.S.beast.kills[e.dataset.a] > 0) && (e.classList.contains('good') || e.classList.contains('bad'))), areas: !!s.querySelector('.cwj-where') }; });
      assert.ok(strip && strip.n >= 4 && strip.whole && strip.areas, 'the area\'s creatures sit whole in the header, with Where to fight: ' + JSON.stringify(strip));
      assert.equal(strip.here, 'mudling', 'the creature on the stage is marked');
      assert.equal(strip.bad, true, 'a warhammer\'s crush is resisted by the mudling, and the strip says so');
      assert.equal(strip.unmetMarked, false, 'creatures not met yet show no weak spots');
      const tags = await p.evaluate(() => [...document.querySelectorAll('#view .cwj-wpn')].map(e => e.querySelector('b').textContent + ':' + (e.querySelector('.cwj-tag')?.textContent || '')));
      assert.ok(tags.some(t => /^Bronze sword:×1\.5 vs Mudling$/.test(t)), 'the sword is tagged ×1.5 against the mudling: ' + tags);
      assert.ok(tags.some(t => /^Bronze dagger:$/.test(t)), 'the dagger, neither weak nor resisted, has no tag: ' + tags);
      assert.match(await p.locator('#view .hud-train .cwj-tag').textContent(), /×0\.5 vs Mudling/, 'the worn warhammer says it is resisted');
      const hint = p.locator('#view .cw-foe .cw-weak .btn'); assert.match(await hint.textContent(), /Use Bronze sword \(×1\.5 damage\)/, 'the foe card offers the sword');
      await hint.click(); await p.waitForTimeout(400);
      assert.equal(await p.evaluate(() => DQ.S.equip.weapon), 'bronze_sword', 'one click wears it');
      assert.equal(await p.locator('#view .cw-foe .cw-weak').count(), 0, 'and the advice goes once you hit the weak spot');
      /* close the edge journal before choosing a creature beneath it */
      await p.locator('#view .cwj-close').click();
      await p.locator('#view .combat-targets').evaluate(el => Promise.allSettled(el.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished)));
      /* a creature in the strip is one click away */
      const other = await p.evaluate(() => document.querySelector('#view .cwj-strip .cwj-mon:not(.here):not(.cwj-where)').dataset.a);
      await p.locator(`#view .cwj-strip .cwj-mon[data-a="${other}"]`).click(); await p.waitForTimeout(400);
      assert.deepEqual(await p.evaluate(() => [DQ.act.kind, DQ.act.id, !!DQ.act.track]), ['fight', other, true], 'the strip tracks the creature clicked');
      /* Where to fight over the fight, which carries on */
      await p.locator('#view .cwj-where').click(); await p.waitForTimeout(300);
      assert.ok(await shown(p, '#view .encounter-arena .cw-window'), 'Where to fight opens over the stage');
      assert.equal(await p.evaluate(() => DQ.act && DQ.act.kind), 'fight', 'the fight carries on behind it');
      await p.locator('#view .cw-peek-close').click(); await p.waitForTimeout(300);
      assert.equal(await p.locator('#view .encounter-arena .cw-window').count(), 0, 'Back to the fight closes it');
      /* no weapon of yours deals what it is weak to: the kind that does, with a way to get one */
      const none = await p.evaluate(() => { const m = Object.values(DQ.data.MON).find(m => !m.boss && (DQ.weakOf(m).weak || []).includes('crush') && !(DQ.weakOf(m).weak || []).includes('slash')); if (!m) return 'none';
        for (const id of ['bronze_hammer']) { delete DQ.S.inv[id]; delete (DQ.S.bank || {})[id]; } return DQ.ui.cwWeakHint(m); });
      if (none !== 'none') assert.match(none, /Weak to Crush: warhammers deal crush/, 'names the weapon kind that deals it: ' + none);
      if (process.env.SHOT_DIR) await p.screenshot({ path: path.join(process.env.SHOT_DIR, 'combat-journal-1920x1080.png') });
      assert.deepEqual(errors, []); await p.close(); }
    /* ---- 1440 x 900: the journal slides out ---- */
    { const { p, errors } = await start(b, 1440, 900); await fight(p);
      const drawer = p.locator('#view .combat-targets');
      const settled = () => drawer.evaluate(el => Promise.allSettled(el.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished)).then(() => true));
      await settled();
      assert.equal(await p.locator('#view .combat-targets').evaluate(e => getComputedStyle(e).visibility), 'hidden', 'on a laptop the journal waits off the stage');
      const stageW = await p.locator('#view .encounter-arena').evaluate(e => e.getBoundingClientRect().width);
      await p.locator('#view .cwj-toggle').click(); await settled();
      assert.ok(await shown(p, '#view .combat-targets'), '"Your fighter" slides it out');
      assert.equal(await p.locator('#view .encounter-arena').evaluate(e => e.getBoundingClientRect().width), stageW, 'over the stage, which keeps its size');
      const head = await p.evaluate(() => { const h = document.querySelector('#view .cx-head').getBoundingClientRect(); return [...document.querySelectorAll('#view .cx-head > *')].every(e => { const r = e.getBoundingClientRect(); /* the duplicate title is hidden in a fight (16 Dec 2026) */ if (!e.getClientRects().length) return true; return r.top >= h.top - 1 && r.bottom <= h.bottom + 1 && r.right <= h.right + 1; }); });
      assert.ok(head, 'the header holds everything in its row');
      await p.keyboard.press('Escape'); await settled();
      assert.equal(await p.locator('#view .combat-targets').evaluate(e => getComputedStyle(e).visibility), 'hidden', 'Escape slides it away');
      if (process.env.SHOT_DIR) await p.screenshot({ path: path.join(process.env.SHOT_DIR, 'combat-journal-1440x900.png') });
      assert.deepEqual(errors, []); await p.close(); }
    console.log('PASS combat journal');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
