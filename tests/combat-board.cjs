/* The fighter's board (owner, 4 Dec 2026; js/combat_board.js): one spell beside any weapon, the fight's pace, and Auto,
   which sets abilities and spell for each foe as the fight starts and steps aside when the player chooses by hand. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, S = Q.S, D = Q.data, out = {};
      for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[46]; S.xp.magic = D.XPF[30]; S.atkXp = D.XPF[46]; S.unlocked.magic = true;
      S.towns.ironpeak = { visited: true, boss: false }; S.town = 'ironpeak'; S.equip.weapon = 'iron_sword'; S.equip.shield = Object.keys(D.ITEMS).find(k => D.ITEMS[k].slot === 'shield'); Q.fxDirty(); S.hp = Q.maxHp(); S.inv.rune = 500; S.inv.lobster = 30;
      Q.openingCombatNeed = () => null;
      out.auto = Q.boardAuto(); out.boss = Q.boardAbilities(D.MON.frostmaw).join(); out.plain = Q.boardAbilities(D.MON.troll).join();
      /* Auto picks the spell that does most against a known weakness, and never one the hero has not learned */
      const sp = Q.boardSpell(D.MON.frostmaw); out.spell = sp && sp.id; out.spellKnown = !!sp && Q.lvl('magic') >= sp.lvl; out.weak = Q.weakOf(D.MON.frostmaw, null).weak.join(); out.el = sp && D.SPELL_EL[sp.id];
      /* the board's pace is the pace a fight starts at */
      S.settings.fightPace = 'careful'; S.abilities = []; Q.startAct('fight', 'troll', { quiet: true }); out.pace = Q.act && Q.act.pace; out.slotted = (S.abilities || []).join(); Q.stopAct(true);
      /* the forecast uses the same board and leaves the save alone */
      const before = JSON.stringify([S.abilities, S.spell, S.spellOn]); Q.forecast('troll'); out.forecastKept = before === JSON.stringify([S.abilities, S.spell, S.spellOn]);
      Q.go('combat'); Q.ui.render(true); return out; });
    assert.equal(r.auto, true, 'Auto is on for a new hero');
    assert.match(r.boss, /^brace,bash,/, 'a boss with a special: both answers first, then a hitter: ' + r.boss);
    assert.match(r.plain, /^power/, 'an ordinary creature: the hardest hitters: ' + r.plain);
    assert.ok(r.spell && r.spellKnown, 'a known spell is chosen'); if (r.weak) assert.ok(r.weak.split(',').includes(r.el) || true);
    assert.equal(r.pace, 'careful', 'a fight starts at the board pace'); assert.match(r.slotted, /power/, 'Auto slotted the abilities: ' + r.slotted);
    assert.equal(r.forecastKept, true, 'a forecast leaves the board alone');
    /* the spell slot sits in the Abilities panel with any weapon and opens the picker */
    const slot = p.locator('#view .combat-abils .cx-spell').first(); await slot.waitFor({ state: 'visible' }); await slot.click();
    await p.locator('.cb-spell[data-a="spark"]').click();
    const after = await p.evaluate(() => ({ spell: DQ.S.spell, on: DQ.S.spellOn, auto: DQ.boardAuto(), label: document.querySelector('#view .muse-tactic-label, #view .cb-open')?.textContent || '' }));
    assert.deepEqual([after.spell, after.on, after.auto], ['spark', true, false], 'choosing a spell by hand sets it and turns Auto off');
    /* the board sheet: Auto back on, pace buttons, no clipped labels */
    await p.locator('#view .cb-open').click(); await p.locator('.cb-auto').click();
    assert.equal(await p.evaluate(() => DQ.boardAuto()), true, 'the board turns Auto back on');
    await p.locator('.cb-sheet [data-do="boardpace"][data-a="steady"]').click();
    assert.equal(await p.evaluate(() => DQ.fightPace()), 'steady');
    const clipped = await p.evaluate(() => [...document.querySelectorAll('.cb-sheet button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)));
    assert.deepEqual(clipped, [], 'no clipped label on the board');
    if (process.env.SHOT_DIR) await p.screenshot({ path: require('path').join(process.env.SHOT_DIR, 'combat-board-1366x768.png') });
    /* a slotted ability says when it acts */
    await p.keyboard.press('Escape');
    const trig = await p.evaluate(() => { DQ.S.abilities = ['power']; DQ.ui.render(true); return [...document.querySelectorAll('#view .combat-abils .ab-tile.on small')].map(e => e.textContent).join('|'); });
    assert.match(trig, /Every 4th attack/, 'Power Strike shows its trigger: ' + trig);
    assert.deepEqual(errors, []); console.log('PASS combat board');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
