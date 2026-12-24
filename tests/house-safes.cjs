/* House safes (polish sweep decision 27; owner, 21 Dec 2026: "Blueprints for house safes"; js/house_safes.js): the first
   opening of a town's heist keeps that town's safe blueprint (later openings give nothing more, a forecast never does);
   fitting it in the town's house spends it and adds 12 hours to the strongbox, saved together or not at all (a failed save
   rolls back); it needs the house; the card shows the safe line and the button; the room shows the safe; an older save
   with the lock open gets its blueprint on load; the heist's lock line says what its first opening keeps. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S, out = {}; Q.paused = true; for (let i = 0; i < 12; i++) Q.closeModal(); S.settings.notify = false;
      const n = D.NODE['thieve:strongbox']; out.mapped = D.HOUSE_SAFE.heist.willowbrook === 'strongbox' && Object.keys(D.HOUSE_SAFE.heist).length === D.TOWNS.length;
      S.xp.thieving = D.XPF[20]; if (S.unlocked) S.unlocked.thieving = true; Q.go('thieving'); Q.ui.DO.thieftab && Q.ui.DO.thieftab('heist'); Q.ui.taskChoice.thieving = 'strongbox'; Q.ui.render(true); out.lockLine = /safe blueprint/.test((document.querySelector('#view .thief-bp') || {}).textContent || '');
      Q.forecasting = true; Q.heistPay(n, 1); Q.forecasting = false; out.forecastNone = !Q.safeBlueprint('willowbrook');
      Q.give('string', 4); Q.give('bread', 2); Q.heistPay(n, .6); out.knownNone = !Q.safeBlueprint('willowbrook');
      Q.heistPay(n, 1); out.firstGives = Q.safeBlueprint('willowbrook');
      out.noHouse = /Buy the Withy Green house first/.test(Q.safeWhy('willowbrook')) && Q.safeFit('willowbrook') === false;
      S.houses = { willowbrook: { at: S.gameTime || 0, last: S.gameTime || 0 } }; const cap0 = Q.houseCap('willowbrook');
      const sv = Q.save; Q.save = () => false; out.rollback = Q.safeFit('willowbrook') === false && Q.safeBlueprint('willowbrook') && !Q.safeFitted('willowbrook'); Q.save = sv;
      Q.ui.tab.houseTown = 'willowbrook'; Q.ui.tab.houseTab = 'ups'; /* the safe is on the Upgrades tab since houses got a purpose (24 Dec 2026) */ Q.go('houses');
      Q.houseSetUse('willowbrook', 'work'); Q.ui.render(true); const held = document.querySelector('#view .house-safe'); out.strongFirst = !!held && /strongroom first/.test(held.textContent) && held.querySelector('button').disabled && Q.safeFit('willowbrook') === false; Q.houseSetUse('willowbrook', 'strong');
      Q.ui.render(true);
      const btn = document.querySelector('#view .house-safe [data-do="housesafe"]'); out.button = !!btn && !btn.disabled; btn.click();
      out.fitted = Q.safeFitted('willowbrook') && !Q.safeBlueprint('willowbrook') && Q.houseCap('willowbrook') === cap0 + 12;
      Q.ui.render(true); out.room = !!document.querySelector('#view .house-scene .hs-safe'); out.doneLine = /Safe fitted/.test((document.querySelector('#view .house-safe') || {}).textContent || '');
      Q.heistPay(n, 1); out.noSecond = !Q.safeBlueprint('willowbrook');
      const st = JSON.parse(JSON.stringify(S)); st.safes = { bp: { nowhere: 1 }, fit: {} }; st.thief = { locks: {}, open: { harboursafe: true } }; for (const f of Q.saveChecks) f(st);
      out.seeded = st.safes.bp.saltmere === 1 && !st.safes.bp.nowhere;
      return out; });
    for (const [k, v] of Object.entries(r)) assert.ok(v, 'house safes: ' + k);
    if (process.env.SHOT_DIR) await p.screenshot({ path: require('path').join(process.env.SHOT_DIR, 'house-safes.png') });
    assert.deepEqual(errors, []); console.log(`PASS house safes: ${Object.keys(r).length} checks`);
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
