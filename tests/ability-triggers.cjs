/* Ability triggers, the Opening Move and the plan callout (owner, 13 Dec 2026; js/ability_triggers.js, AGENTS.md
   "The board"). Engine rules checked in the page on fixed fights; the board's trigger and Opening Move dropdowns; a
   real fight that calls out its plan on the stage; nothing from a forecast; a still label under calm. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  const shot = n => process.env.SHOT_DIR ? path.join(process.env.SHOT_DIR, n) : null;
  /* a screenshot is evidence, not the check: a busy machine that cannot take one in time does not fail the rules */
  const snap = async (p, n) => { try { await p.screenshot({ path: shot(n), timeout: 60000 }); } catch (e) { console.warn('screenshot skipped: ' + n + ': ' + e.message.split('\n')[0]); } };
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    /* fixture: Melee, Defence and Health 46, Cold Edge reached, iron sword and a shield, 30 lobster */
    const r = await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, S = Q.S, D = Q.data, out = {};
      for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[46]; S.atkXp = D.XPF[46];
      S.towns.ironpeak = { visited: true, boss: false }; S.town = 'ironpeak'; S.equip.weapon = 'iron_sword'; S.equip.shield = Object.keys(D.ITEMS).find(k => D.ITEMS[k].slot === 'shield'); Q.fxDirty(); S.hp = Q.maxHp(); S.inv.lobster = 30;
      Q.openingCombatNeed = () => null; const plans = []; Q.on('abilplan', e => plans.push(e.id + ':' + e.why));
      /* Auto: the preset's triggers (Balanced is the old rhythm) and no Opening Move */
      S.settings.openMove = 'power'; S.settings.abilTrig = { power: 'tell' };
      out.autoTrig = Q.abilTrig('power'); out.autoOpen = Q.openMove();
      out.options = Q.trigOptions('power').join() + '|' + Q.trigOptions('bash').join() + '|' + Q.trigOptions('brace').join() + '|' + Q.trigOptions('execute').join();
      /* hand-set: the rhythm is exactly today's */
      S.settings.boardAuto = false; S.abilities = ['power', 'bash', 'brace']; S.settings.openMove = null;
      const fire = (trig, seq) => { S.settings.abilTrig = { power: trig }; Q.fight = { id: 'frostmaw', hp: D.MON.frostmaw.hp, pa: 0, ma: 0 }; const got = [];
        for (const [hpFrac, ma] of seq) { Q.fight.pa++; Q.fight.hp = D.MON.frostmaw.hp * hpFrac; Q.fight.ma = ma; if (Q.burstReady('power', 4)) got.push(Q.fight.pa); } const st = Q.fight.stagger; Q.fight = null; return [got.join(), st]; };
      const flat = n => Array.from({ length: n }, () => [1, 0]);
      out.every = fire('every', flat(12))[0];
      out.first = fire('first', flat(12))[0];
      /* below half: charges wait (two at most) and spend one a blow once it is below */
      out.below = fire('below50', [...flat(12), [.4, 0], [.4, 0], [.4, 0], [.4, 0]])[0];
      /* on its wind-up: the blow lands while its next attack is the special, and staggers it */
      const tell = fire('tell', [[1, 0], [1, 0], [1, 1], [1, 1], [1, 2], [1, 3]]); out.tell = tell[0]; out.stagger = tell[1];
      /* answers keep their cooldown for when you are hurt */
      S.settings.abilTrig = { bash: 'hp50' }; S.hp = Q.maxHp(); out.bashFull = Q.answerNow('bash'); S.hp = Math.floor(Q.maxHp() * .3); out.bashHurt = Q.answerNow('bash'); S.hp = Q.maxHp();
      /* the Opening Move: first blow, slotted or not, once */
      S.abilities = ['bash', 'brace']; S.settings.openMove = 'power'; S.settings.abilTrig = {}; Q.fight = { id: 'troll', hp: D.MON.troll.hp, pa: 1, ma: 0 };
      out.opens = Q.opensWith('power') && Q.burstReady('power', 4); out.onceOnly = Q.burstReady('power', 4); Q.fight.pa = 4; out.unslotted = Q.burstReady('power', 4); Q.fight = null;
      out.plansLive = plans.slice();
      /* a forecast fights by the same board and calls out nothing */
      plans.length = 0; S.abilities = ['brace', 'bash', 'power']; S.settings.abilTrig = { power: 'tell' }; const before = JSON.stringify(S.settings);
      const f = Q.forecast('frostmaw'); out.forecast = !!f && f.trials > 0; out.forecastQuiet = plans.length === 0; out.forecastKept = before === JSON.stringify(S.settings);
      Q.go('combat'); Q.ui.render(true); return out; });
    assert.equal(r.autoTrig, 'every', 'Auto uses the preset triggers'); assert.equal(r.autoOpen, null, 'Auto has no Opening Move');
    assert.equal(r.options, 'every,first,below50,below25,tell|tell,hp75,hp50|tell|always', 'each ability gets the triggers that fit it');
    assert.equal(r.every, '4,8,12', 'every 4th attack, as before');
    assert.equal(r.first, '1,4,8,12', 'first blow, then the rhythm');
    assert.equal(r.below, '13,14,16', 'held charges (two at most) spend once the foe is below half');
    assert.equal(r.tell, '6', 'a burst on the wind-up waits for the special');
    assert.equal(r.stagger, 1, 'and staggers the special');
    assert.deepEqual([r.bashFull, r.bashHurt], [false, true], 'a bash kept for when you are hurt');
    assert.deepEqual([r.opens, r.onceOnly, r.unslotted], [true, false, false], 'the Opening Move is the first blow only, slotted or not');
    assert.ok(r.plansLive.includes('power:open') && r.plansLive.includes('power:tell') && r.plansLive.includes('bash:hp50'), 'triggered abilities name their plan: ' + r.plansLive);
    assert.ok(!r.plansLive.some(x => x === 'power:every'), 'the plain rhythm calls out nothing');
    assert.deepEqual([r.forecast, r.forecastQuiet, r.forecastKept], [true, true, true], 'a forecast uses the board, says nothing and changes nothing');

    /* the board: a trigger per slotted ability and the Opening Move, as dropdowns; a hand choice turns Auto off */
    await p.evaluate(() => { const S = DQ.S; S.settings.boardAuto = true; S.settings.abilTrig = {}; S.settings.openMove = null; S.abilities = ['brace', 'bash', 'power']; DQ.ui.render(true); DQ.ui.DO.board(); });
    await p.locator('.cb-sheet [data-dd="trig-power"] .lw-dd-btn').click();
    await p.locator('.cb-sheet [data-dd="trig-power"] .lw-dd-opt[data-value="tell"]').click();
    await p.locator('.cb-sheet [data-dd="openmove"] .lw-dd-btn').click();
    await p.locator('.cb-sheet [data-dd="openmove"] .lw-dd-opt[data-value="power"]').click();
    const ui = await p.evaluate(() => ({ auto: DQ.boardAuto(), trig: DQ.abilTrig('power'), bash: DQ.abilTrig('bash'), open: DQ.openMove(), brace: document.querySelector('.cb-sheet .cb-trig-one')?.textContent,
      clipped: [...document.querySelectorAll('.cb-sheet button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)),
      tile: [...document.querySelectorAll('#view .combat-abils .ab-tile.on small')].map(e => e.textContent).join('|') }));
    assert.deepEqual([ui.auto, ui.trig, ui.bash, ui.open], [false, 'tell', 'tell', 'power'], 'the trigger and the Opening Move are set by hand and Auto steps aside');
    assert.equal(ui.brace, 'Foe’s special', 'one option is a plain label');
    assert.deepEqual(ui.clipped, [], 'no clipped label on the board');
    if (shot('triggers-board-1920.png')) await snap(p, 'triggers-board-1920.png');
    /* a preset rewrites the triggers to its set */
    await p.locator('.cb-sheet [data-do="boardtactic"][data-a="finish"]').click();
    assert.equal(await p.evaluate(() => DQ.abilTrig('power')), 'below50', 'Finish strong: bursts wait for half');
    await p.locator('.cb-sheet [data-do="boardtactic"][data-a="automatic"]').click();
    await p.evaluate(() => { DQ.S.settings.abilTrig.power = 'tell'; DQ.closeModal(); DQ.ui.render(true); });
    assert.match(await p.evaluate(() => [...document.querySelectorAll('#view .combat-abils .ab-tile.on small')].map(e => e.textContent).join('|')), /Foe’s special wind-up/, 'the tile says when it acts');

    /* a real fight calls out its plan on the stage: the Opening Move on the first blow */
    await p.evaluate(() => { const S = DQ.S; DQ.TRIG_T.show = 30; /* a busy test machine polls slowly: the label stays until replaced */ S.hp = DQ.maxHp(); DQ.startAct('fight', 'frostmaw'); DQ.go('combat'); DQ.ui.render(true); });
    const call = await (await p.waitForFunction(() => { const e = document.querySelector('#view .encounter-arena > .cw-plan.in'); if (!e) return null; const r = e.getBoundingClientRect(), a = e.closest('.encounter-arena').getBoundingClientRect();
      return { text: e.textContent, oneLine: e.scrollWidth <= e.clientWidth + 1 && r.height < 48, inside: r.left >= a.left && r.right <= a.right && r.top >= a.top && r.bottom <= a.bottom }; }, null, { timeout: 30000 })).jsonValue();
    assert.match(call.text, /^(Opening move: Power Strike|Your plan: .+)$/, 'the callout names the plan: ' + call.text);
    assert.ok(call.inside && call.oneLine, 'the callout sits on the stage, on one line');
    if (shot('triggers-callout-1920.png')) { await p.evaluate(() => DQ.emit('abilplan', { id: 'power', why: 'tell' })); await p.waitForFunction(() => !!document.querySelector('#view .encounter-arena > .cw-plan.in'), null, { timeout: 20000 }); await p.waitForTimeout(300); await snap(p, 'triggers-callout-1920.png'); }
    await p.setViewportSize({ width: 1440, height: 900 }); await p.evaluate(() => { DQ.ui.render(true); DQ.emit('abilplan', { id: 'power', why: 'tell' }); });
    await p.waitForFunction(() => !!document.querySelector('#view .encounter-arena > .cw-plan.in'), null, { timeout: 20000 }); await p.waitForTimeout(400);
    if (shot('triggers-callout-1440.png')) await snap(p, 'triggers-callout-1440.png');
    /* under calm: a still label */
    await p.evaluate(() => { document.documentElement.classList.add('calm'); DQ.emit('abilplan', { id: 'brace', why: 'hp50' }); }); /* a reason the engine never gives Brace, so a live callout cannot stand in for it */
    const still = await (await p.waitForFunction(() => { const e = document.querySelector('#view .encounter-arena > .cw-plan'); if (!e || !e.textContent.includes("Brace, you’re hurt")) return null; return { still: e.classList.contains('still'), anim: getComputedStyle(e).animationName, text: e.textContent }; }, null, { timeout: 20000 })).jsonValue();
    assert.equal(still.text, "Your plan: Brace, you’re hurt");
    assert.ok(still.still && still.anim === 'none', 'still under calm');
    await p.evaluate(() => { DQ.stopAct(true); document.documentElement.classList.remove('calm'); DQ.ui.render(true); DQ.ui.DO.board(); });
    await p.waitForSelector('.cb-sheet');
    if (shot('triggers-board-1440.png')) await snap(p, 'triggers-board-1440.png');
    const clip900 = await p.evaluate(() => [...document.querySelectorAll('.cb-sheet button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)));
    assert.deepEqual(clip900, [], 'no clipped label on the board at 1440 × 900');
    assert.deepEqual(errors, []); console.log('PASS ability triggers, Opening Move and the plan callout');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
