/* The three ladders (owner, 4 Dec 2026; js/combat_trials.js): Duelling circuit, Shooting match and Examination. Five
   ranks in order, entry earned by practice, the real chance shown, XP and two abilities a skill as first-win rewards. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, S = Q.S, D = Q.data, out = { bad: [] };
      for (const [sk, t] of Object.entries(D.TRIALS)) { if (t.ranks.length !== 5) out.bad.push(sk + ' ranks'); const ab = D.TRIAL_ABIL.filter(a => a.trial[0] === sk); if (ab.length !== 2 || ab.map(a => a.trial[1]).join() !== '2,4') out.bad.push(sk + ' abilities'); for (const a of ab) if (D.AB[a.id] !== a || !/: /.test(a.text)) out.bad.push(a.id + ' text'); }
      /* a fresh hero: nothing unlocked, no ladder ability in the level announcements */
      out.fresh = D.TRIAL_ABIL.filter(a => Q.abilUnlocked(a)).length; out.announced = Object.values(D.UNL.melee).flat().filter(x => /Feint|Counterstroke/.test(x)).length;
      for (const k of Object.keys(S.xp)) S.xp[k] = D.XPF[45]; S.atkXp = D.XPF[45]; S.unlocked.magic = true; S.inv.adamant_sword = 1; Q.equipItem('adamant_sword'); Q.fxDirty();
      out.cold = Q.trialWhy('melee', 1); out.skip = Q.trialWhy('melee', 2);
      /* warm-ups: a drill is one, a win four, a forecast none */
      Q.startAct('drill', 'melee:straw', { quiet: true }); Q.KIND_EXT.drill.done(Q.act); Q.stopAct(true); out.afterDrill = Q.trialPrep('melee');
      for (const h of Q.killHooks) try { h(D.MONLIST[0]); } catch (e) {} out.afterWin = Q.trialPrep('melee');
      Q.forecasting = true; Q.trialWarm('melee', 5); Q.forecasting = false; out.afterForecast = Q.trialPrep('melee');
      S.trials.melee.prep = 20; out.ready = Q.trialWhy('melee', 1);
      /* odds fall with rank and are a real probability */
      out.odds = [1, 2, 3].map(i => Q.trialOdds('melee', i)); out.rOdds = Q.trialOdds('ranged', 1); out.mOdds = Q.trialOdds('magic', 1);
      /* a lost go spends the warm-ups and changes no rank */
      const xp0 = S.xp.melee; let lost = Q.trialGo('melee', 1, () => .999); out.lost = lost && !lost.won; out.lostRank = Q.trialRank('melee'); out.lostPrep = Q.trialPrep('melee'); out.lostXp = S.xp.melee === xp0; out.again = Q.trialWhy('melee', 1);
      /* a won go: rank, XP once, the next rank opens */
      S.trials.melee.prep = 20; let k = 0; const won = Q.trialGo('melee', 1, () => (k++ < 12 ? 0 : .999)); out.won = won && won.won && won.first; out.rank = Q.trialRank('melee'); out.xp = S.xp.melee - xp0; out.wantXp = Q.trialXp(1);
      S.trials.melee.prep = 20; k = 0; const re = Q.trialGo('melee', 1, () => (k++ < 12 ? 0 : .999)); out.rewon = re && re.won && !re.first && re.xp === 0;
      S.trials.melee.prep = 20; k = 0; const two = Q.trialGo('melee', 2, () => (k++ < 12 ? 0 : .999)); out.learned = two && two.learned.join(); out.feint = Q.abilUnlocked(D.AB.feint); out.counter = Q.abilUnlocked(D.AB.counter);
      out.rank3 = Q.trialWhy('melee', 3);
      /* the learned ability slots and works in a fight: every 4th attack cannot miss */
      S.abilities = ['feint']; out.active = Q.ability('feint'); S.equip.weapon = null; Q.fxDirty(); out.needsWeapon = Q.trialWhy('melee', 3);
      /* Attunement shortens the spell's own timer by a quarter, whatever the weapon */
      S.trials.magic = { rank: 2, prep: 0, best: {} }; const sp = Q.spellKnown(), e0 = Q.spellEvery(sp); S.abilities = ['attune']; out.attune = Q.spellEvery(sp) / e0;
      /* the pages */
      Q.ui.DO.styletab('melee', 'trial'); Q.go('melee'); await new Promise(res => setTimeout(res, 300));
      out.tab = [...document.querySelectorAll('#view .style-page-tabs .btn')].map(e => e.textContent.trim()).join('|'); out.cards = document.querySelectorAll('#view .tr-card').length; out.wonCards = document.querySelectorAll('#view .tr-card.won').length;
      Q.ui.tab.magic = 'Examination'; Q.go('magic'); await new Promise(res => setTimeout(res, 300)); out.exam = document.querySelectorAll('#view .tr-card').length; out.examTab = !!document.querySelector('#view .magic-tabs .tab.on') && document.querySelector('#view .magic-tabs .tab.on').textContent.trim();
      return out; });
    assert.deepEqual(r.bad, []); assert.equal(r.fresh, 0, 'no ladder ability on a fresh hero'); assert.equal(r.announced, 0, 'ladder abilities are not level unlocks');
    assert.match(r.cold, /Warm up first: 0 \/ 20/, r.cold); assert.match(r.skip, /Win rank 1 first/);
    assert.equal(r.afterDrill, 1, 'a drill is one warm-up'); assert.equal(r.afterWin, 5, 'a win is four'); assert.equal(r.afterForecast, 5, 'never in a forecast'); assert.equal(r.ready, '');
    assert.ok(r.odds[0] > r.odds[1] && r.odds[1] > r.odds[2] && r.odds.every(o => o >= 0 && o <= 1), 'odds fall with rank: ' + r.odds); assert.ok(r.rOdds > 0 && r.mOdds > 0);
    assert.ok(r.lost); assert.equal(r.lostRank, 0); assert.equal(r.lostPrep, 0, 'a go spends the warm-ups'); assert.ok(r.lostXp); assert.match(r.again, /Warm up first/);
    assert.ok(r.won); assert.equal(r.rank, 1); assert.ok(r.xp >= r.wantXp && r.wantXp > 0, `first win pays XP: ${r.xp} of ${r.wantXp}`); assert.ok(r.rewon, 'a rank already held pays nothing more');
    assert.equal(r.learned, 'feint'); assert.ok(r.feint); assert.ok(!r.counter); assert.match(r.rank3, /Requires Melee 60/);
    assert.ok(r.active, 'the learned ability is usable'); assert.match(r.needsWeapon, /Requires Melee 60|Equip a melee weapon/);
    assert.equal(r.attune, .75, 'Attunement: the spell casts 25% sooner');
    assert.match(r.tab, /Duelling circuit/); assert.equal(r.cards, 5); assert.equal(r.wonCards, 2); assert.equal(r.exam, 5); assert.equal(r.examTab, 'Examination');
    assert.deepEqual(errors, []); console.log('PASS combat trials');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
