/* The Working quests' twist and their choice of two rewards (owner, 4 Dec 2026, quest rewrite stage 2;
   js/quest_choices.js): sixteen quests have a twist whose second way is real (a tree, rock, fish or creature
   that exists); the 26 'who' twists, never asked since 18 Dec 2026, are gone and nobody has a second ending (24 Dec 2026); an unanswered twist picks itself after 60 seconds of game time and never the way the hero cannot do;
   answering swaps the objective and starts it from nothing; the 20
   mid-tier quests pay one of two rewards, the quest is done before the choice is made, the choice waits on the quest's card
   and pays once, or not at all when the save fails; a quest finished before this change is not paid twice; nothing happens
   in a forecast.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/quest-choices.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const TW = D.QUEST_TWISTS, PAY = D.QUEST_PAY_ITEM, working = D.QUESTS.filter(q => q.tier === 'working');
      out.working = working.length; out.twists = Object.keys(TW).length; out.onlyWays = Object.entries(TW).every(([id, t]) => t.kind === 'alt' && D.QM[id] && D.QM[id].tier === 'working');
      out.pays = Object.keys(PAY).length; out.payWorking = Object.keys(PAY).every(id => D.QM[id].tier === 'working' && D.QM[id].rtype === 'choice');
      const real = o => o.ev === 'chop' ? !!D.NODE['wood:' + o.key] : o.ev === 'mine' ? !!D.NODE['mine:' + o.key] : o.ev === 'catch' ? !!D.NODE['fish:' + o.key] : o.ev === 'kill' ? !!D.MON[o.key] : o.ev === 'carve' ? Object.values(D.RECIPES).some(r => r.ev === 'carve' && r.out && r.out[o.key]) : o.ev === 'deliver' ? !!D.ITEMS[o.key] : false; /* planks and real items too (21 Dec 2026: the late quests' twists) */
      out.altsReal = Object.values(TW).filter(t => t.kind === 'alt').every(t => real(t.b.obj) && t.b.obj.n > 0 && /\d/.test(t.b.obj.label) && t.b.obj.label.includes(String(t.b.obj.n)));
      out.itemsReal = Object.values(PAY).every(([id, n]) => D.ITEMS[id] && n > 0);
      out.problems = DQ.questRewardProblems();
      /* an 'alt' twist: asked on acceptance, counts the first way meanwhile, picks itself after a minute */
      const q = D.QM.boar_hunt, t = TW.boar_hunt; S.q.boar_hunt = { s: 'active', p: q.obj.map(() => 0) }; DQ.questTwistSettle();
      out.asked = DQ.questTwistPending('boar_hunt') && typeof S.q.boar_hunt.tw.at === 'number'; out.firstWay = q.obj[t.i].key;
      S.gameTime = (S.gameTime || 0) + 59000; DQ.questTwistSettle(); out.stillOpen = DQ.questTwistPending('boar_hunt');
      S.gameTime += 2000; DQ.questTwistSettle(); out.autoPick = DQ.questTwistPick('boar_hunt');
      /* chosen by hand: the objective swaps and starts from nothing */
      S.q.crab_cull = { s: 'active', p: D.QM.crab_cull.obj.map(() => 0) }; DQ.questTwistSettle(); S.q.crab_cull.p[1] = 3;
      out.chose = DQ.questTwistChoose('crab_cull', 'b'); out.swapped = [D.QM.crab_cull.obj[1].key, D.QM.crab_cull.obj[1].n, S.q.crab_cull.p[1]];
      out.onceOnly = DQ.questTwistChoose('crab_cull', 'a');
      DQ.qev('chop', 'willow', 5); out.altCounts = S.q.crab_cull.p[1];
      /* never the way the hero cannot do: the second way is beyond them, the first is not */
      S.q.sr_feathers = { s: 'active', p: [0, 0] }; out.bestLow = DQ.questTwistBest('sr_feathers');
      /* a forecast changes nothing */
      S.q.trollbane = { s: 'active', p: [0] }; DQ.forecasting = true; DQ.questTwistSettle(); const noTw = !S.q.trollbane.tw, noPick = DQ.questTwistChoose('trollbane', 'b') === false; DQ.forecasting = false; out.forecast = noTw && noPick;
      /* a quest with no twist asks nothing, and a choice an older save made there changes nothing */
      const k = D.QM.king_of_the_wood; S.q.king_of_the_wood = { s: 'ready', p: k.obj.map(() => 0) }; DQ.questTwistSettle(); out.noTwist = !DQ.questTwistPending('king_of_the_wood') && !S.q.king_of_the_wood.tw && DQ.questTwistChoose('king_of_the_wood', 'b') === false;
      out.thanks = DQ.questThanks(k) === k.thanks && k.thanks.endsWith(DQ.questClue(k)) && k.thanks.length > DQ.questClue(k).length + 20; /* the giver's words, then the main line's bell clue (13 Dec 2026) */
      S.q.king_of_the_wood.tw = { at: 0, pick: 'b' }; out.oldPick = DQ.questThanks(k) === k.thanks; delete S.q.king_of_the_wood.tw;
      /* the reward: done first, owed, on the Current list, paid once */
      const ch = DQ.questChoice(k); out.choice = ch.map(c => [c.id, !!c.coins, Object.keys(c.xp || {}).length, Object.keys(c.items)]);
      out.before = DQ.rewardText(DQ.questReward(k), k);
      const coins = S.coins, xp = S.xp.melee || 0, save0 = DQ.save; DQ.save = () => true;
      DQ.claimQuest('king_of_the_wood'); out.done = S.q.king_of_the_wood.s; out.owed = DQ.questPayPending('king_of_the_wood'); out.unpaid = S.coins === coins && (S.xp.melee || 0) === xp;
      out.row = [DQ.ui.questGroups.current(k), DQ.ui.questGroups.done(k), DQ.actionTargets('quests').filter(t => t.id === k.id).map(t => t.kind).join()];
      const mat = D.QUEST_TOWN_MAT[k.town], had = DQ.have(mat[0]);
      out.paid = DQ.questPay('king_of_the_wood', 'b'); out.gotXp = (S.xp.melee || 0) > xp; out.gotMat = DQ.have(mat[0]) - had; out.noCoins = S.coins === coins;
      out.rowGone = !DQ.ui.questGroups.current(k) && DQ.ui.questGroups.done(k); out.again = DQ.questPay('king_of_the_wood', 'a'); out.pickKept = S.q.king_of_the_wood.pick;
      /* the other reward: coins and the item */
      S.q.trollbane = { s: 'ready', p: [12], tw: { at: 0, pick: 'a' } }; const c2 = S.coins, it = PAY.trollbane, h2 = DQ.have(it[0]); DQ.claimQuest('trollbane'); DQ.questPay('trollbane', 'a');
      out.coinsWay = S.coins > c2 && DQ.have(it[0]) - h2 === it[1];
      /* a quest finished before this change: nothing owed, shown as it paid */
      S.q.captains_bane = { s: 'done', p: [1] }; out.oldDone = !DQ.questPayPending('captains_bane') && !DQ.questReward(D.QM.captains_bane).choice;
      /* saves: an owed quest stays owed; one already paid does not */
      S.q.frostmaw_hunt = { s: 'done', p: [1], owed: true }; S.q.trollbane.owed = true;
      for (const f of DQ.saveChecks) f(S); out.mended = [DQ.questPayPending('frostmaw_hunt'), DQ.questPayPending('trollbane')];
      /* a failed save pays nothing and leaves the reward owed (last: it puts a copy of the save back) */
      const c3 = S.coins; DQ.save = () => false; out.failed = [DQ.questPay('frostmaw_hunt', 'a'), DQ.questPayPending('frostmaw_hunt'), DQ.S.coins === c3];
      DQ.save = save0; return out; });
    assert.equal(r.working, 28, '28 Working quests'); assert.equal(r.twists, 16, 'sixteen quests have a twist'); assert.ok(r.onlyWays, 'every twist is a second way to do the job, on a Working quest');
    assert.equal(r.pays, 20, 'twenty quests offer two rewards'); assert.ok(r.payWorking, 'and they are Working quests that declare a choice');
    assert.ok(r.altsReal, 'every second way is a real tree, rock, fish, creature, plank or item with its number in the label');
    assert.ok(r.itemsReal, 'every reward item exists');
    assert.deepEqual(r.problems, [], 'the reward check passes');
    assert.ok(r.asked, 'an alt twist is asked on acceptance'); assert.equal(r.firstWay, 'normal', 'and counts the first way meanwhile');
    assert.ok(r.stillOpen, 'still open at 59 seconds'); assert.equal(r.autoPick, 'a', 'picks itself after a minute of game time');
    assert.ok(r.chose, 'a twist can be answered'); assert.deepEqual(r.swapped, ['willow', 5, 0], 'the objective swaps and starts from nothing');
    assert.equal(r.onceOnly, false, 'and is answered once'); assert.equal(r.altCounts, 5, 'the second way counts');
    assert.equal(r.bestLow, 'a', 'with nothing in it the first way is chosen'); assert.ok(r.forecast, 'a forecast changes nothing');
    assert.ok(r.noTwist, 'a quest without a twist asks nothing'); assert.ok(r.thanks, 'the giver’s words, then the clue'); assert.ok(r.oldPick, 'a choice from an older save changes no words');
    assert.deepEqual(r.choice.map(c => c.slice(0, 3)), [['a', true, 0], ['b', false, 2]], 'coins with an item, or XP with a material');
    assert.match(r.before[0], /^Your choice: /, 'the card says a choice is coming');
    assert.equal(r.done, 'done', 'handing in finishes the quest at once'); assert.ok(r.owed && r.unpaid, 'the reward is owed, not yet paid');
    assert.deepEqual(r.row, [true, false, 'quest-pay'], 'and waits on the Current list, with the menu saying so'); assert.deepEqual(r.failed, [false, true, true], 'a failed save pays nothing and leaves it owed');
    assert.ok(r.paid && r.gotXp && r.noCoins && r.gotMat > 0, 'the XP reward pays XP and the town material, no coins');
    assert.ok(r.rowGone && r.again === false && r.pickKept === 'b', 'paid once; the quest is completed');
    assert.ok(r.coinsWay, 'the coins reward pays coins and the item'); assert.ok(r.oldDone, 'a quest finished before is not paid again');
    assert.deepEqual(r.mended, [true, false], 'a save keeps what is owed');
    /* the quest's own card: the twist's two buttons, then the reward's two */
    const ui = await p.evaluate(async () => { const S = DQ.S, D = DQ.data, out = {}; DQ.save = () => true; S.q.gf_lanterns = { s: 'active', p: [0, 0, 0] }; DQ.questTwistSettle();
      DQ.ui.questTab = 'current'; DQ.ui.tab.questSelected = 'gf_lanterns'; DQ.go('quests'); await new Promise(r => setTimeout(r, 300));
      out.twistBtns = document.querySelectorAll('.quest-twist.ask .pc-opt').length;
      /* pick, then confirm (owner, 11 Dec 2026): a click only highlights; the confirm button commits */
      document.querySelector('.quest-twist .pc-opt[data-pick="b"]').click(); await new Promise(r => setTimeout(r, 100)); out.hlOnly = DQ.questTwistPick('gf_lanterns') == null;
      document.querySelector('.quest-twist .pc-go').click(); await new Promise(r => setTimeout(r, 300));
      out.chosen = (document.querySelector('.quest-twist') || {}).textContent || ''; out.label = [...document.querySelectorAll('#q-gf_lanterns .obj')].map(e => e.textContent).join('|');
      S.q.gf_lanterns.p = [15, 10, 24]; S.q.gf_lanterns.s = 'ready'; DQ.ui.render(false); await new Promise(r => setTimeout(r, 200));
      document.querySelector('[data-do="qclaim"][data-a="gf_lanterns"]').click(); await new Promise(r => setTimeout(r, 400));
      out.offer = document.querySelectorAll('.quest-reveal .pc-opt').length; out.later = (document.querySelector('.quest-reveal [data-do="qrevealdone"]') || {}).textContent || '';
      document.querySelector('.quest-reveal .pc-opt[data-pick="a"]').click(); document.querySelector('.quest-reveal .pc-go').click(); await new Promise(r => setTimeout(r, 400));
      out.tiles = document.querySelectorAll('.quest-reveal .qrv-tile').length; out.cont = (document.querySelector('.quest-reveal [data-do="qrevealdone"]') || {}).textContent; out.pick = S.q.gf_lanterns.pick;
      return out; });
    assert.equal(ui.twistBtns, 2, 'the card offers the twist’s two ways'); assert.ok(ui.hlOnly, 'a click only highlights'); assert.match(ui.chosen, /Mangrove/, 'and shows the one chosen');
    assert.match(ui.label, /24 mangrove/, 'the objective reads the second way');
    assert.equal(ui.offer, 2, 'the hand-in card offers two rewards'); assert.equal(ui.later, '', 'the reward waits by itself, with no button to put it off');
    assert.ok(ui.tiles >= 2 && ui.cont === 'Continue' && ui.pick === 'a', 'choosing shows what was paid');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS quest-choices');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
