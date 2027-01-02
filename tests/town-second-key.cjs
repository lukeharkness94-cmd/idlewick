/* Every town gate has a second key (owner, 4 Dec 2026; js/town_second_key.js): a fully restored town can
   hold a grand opening (15,000 coins and materials) that opens the next road without beating the boss; the spend is
   atomic and puts everything back on a failed save; the boss stays unbeaten; the map shows both routes as bars.
   First-armour protection: a hero who has never worn armour gets away from a knock-out on 1 health, once they have
   worn any (or an old save wears some or has beaten a boss) a defeat is a defeat; forecasts are unchanged.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/town-second-key.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const Q = DQ, D = Q.data, out = {}; let S = Q.S; Q.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) Q.closeModal();
      const sites = Q.townSites('willowbrook'), cost = D.GRAND_OPENING.willowbrook;
      /* the data: seven gates at 15,000 coins with real materials, none for the last town */
      out.towns = D.TOWNS.slice(0, -1).every(t => { const c = D.GRAND_OPENING[t.id]; return c && c.coins === 15000 && Object.keys(c).length >= 3 && Object.keys(c).every(k => k === 'coins' || D.ITEMS[k]); });
      /* everything a town's buildings, its house and its grand opening ask for can be got before the road on is open, or the peaceful
         way through is no way at all: birch, asked for at Withy Green, only grew past its gate (2 Jan 2027) */
      const nodes = Object.values(D.NODES).flat(), got = (id, ix, deep = 0) => { const ns = nodes.filter(n => n.item === id), rs = Object.values(D.RECIPES).filter(x => x.out && x.out[id]);
        return deep > 6 || !ns.length && !rs.length || ns.some(n => !n.event && D.TOWN[n.town].idx <= ix) || rs.some(x => Object.keys(x.in || {}).every(i => got(i, ix, deep + 1))); };
      out.shut = D.TOWNS.flatMap(t => [D.GRAND_OPENING[t.id] || {}, (D.HOUSES[t.id] || {}).cost || {}, ...Object.values(D.PROJECTS).filter(x => x.town === t.id).map(x => x.cost)].flatMap(c => Object.keys(c).filter(i => D.ITEMS[i] && !got(i, t.idx)).map(i => t.id + ' ' + i)));
      /* birch already handed over counts as hazel, log for log */
      const old = JSON.parse(JSON.stringify(S)); old.rev = 9; old.projectGiven = { library: { log_birch: 9 }, watchtower: { log_birch: 30, log_hazel: 2 } }; const now = Q.validateSave(old).projectGiven; out.birch = [now.library.log_hazel, now.library.log_birch, now.watchtower.log_hazel];
      out.lastNone = !D.GRAND_OPENING[D.TOWNS[D.TOWNS.length - 1].id] && Q.gateState(D.TOWNS[D.TOWNS.length - 1].id) === null;
      out.blockerWords = Q.questBlockers(D.QUESTS.find(q => q.town === 'mossbarrow')).join(' | ');
      /* not before every building stands */
      S.coins = 20000; for (const [k, n] of Object.entries(cost)) if (k !== 'coins') Q.give(k, n + 3);
      out.early = Q.grandOpeningWhy('willowbrook'); out.earlyTry = Q.grandOpening('willowbrook'); out.earlyCoins = S.coins;
      for (const id of sites.slice(0, -1)) S.projects[id] = true; out.oneShort = Q.grandOpeningWhy('willowbrook'); out.notReady = Q.gateState('willowbrook').ready;
      S.projects[sites[sites.length - 1]] = true; out.ready = Q.gateState('willowbrook').ready; out.readyWhy = Q.grandOpeningWhy('willowbrook');
      /* short of materials: one plain sentence, nothing spent */
      const mat = Object.keys(cost).find(k => k !== 'coins'), all = Q.have(mat); Q.take(mat, all); out.shortWhy = Q.grandOpeningWhy('willowbrook'); out.shortTry = Q.grandOpening('willowbrook'); Q.give(mat, all);
      /* never in a forecast */
      Q.forecasting = true; out.inForecast = Q.grandOpening('willowbrook'); Q.forecasting = false;
      /* the gate on the map, before */
      Q.ui.mapSel = 'mossbarrow'; Q.go('map'); Q.ui.render(true);
      out.bars = document.querySelectorAll('#view .gate-routes .gate-route .bar').length; out.gateText = document.querySelector('#view .gate-routes').textContent.replace(/\s+/g, ' ');
      const btn = document.querySelector('#view button[data-do="grandopen"]'); out.button = !!btn && !btn.disabled; out.buttonCoins = btn && +btn.querySelector('.money').dataset.coins;
      Q.ui.markHolds && Q.ui.markHolds(); out.hold = btn && btn.dataset.hold === '1'; out.tiles = document.querySelectorAll('#view .gate-cost .need-tiles > *').length;
      /* a failed save puts everything back */
      const snap = () => JSON.stringify([S.coins, Object.keys(cost).filter(k => k !== 'coins').map(k => Q.have(k)), !!S.towns.mossbarrow, S.grandOpened]);
      const before = snap(), save0 = Q.save; Q.save = () => false; out.failed = Q.grandOpening('willowbrook'); Q.save = save0; S = Q.S; out.rolledBack = snap() === before;
      /* the real thing */
      const kills = JSON.stringify(S.beast.kills), trophies = JSON.stringify(S.trophies || {}), bossQ = D.QUESTS.filter(q => q.obj.some(o => o.ev === 'boss' && o.key === 'grubnash')).map(q => q.id);
      out.opened = Q.grandOpening('willowbrook'); S = Q.S;
      out.coins = S.coins; out.mats = Object.keys(cost).filter(k => k !== 'coins').every(k => Q.have(k) === 3); out.unlocked = Q.townUnlocked('mossbarrow'); out.nextFresh = JSON.stringify(S.towns.mossbarrow);
      out.bossNot = !S.towns.willowbrook.boss && JSON.stringify(S.beast.kills) === kills && JSON.stringify(S.trophies || {}) === trophies && !(S.minis || {}).grubnash;
      out.bossQuests = bossQ.length > 0 && bossQ.every(id => !(S.q[id] && S.q[id].s === 'done')); out.bossGoal = (Q.regionBoss() || {}).id; out.keep = !Q.hearthKeep || !JSON.stringify(Q.hearthKeep()).includes('grubnash');
      out.again = Q.grandOpeningWhy('willowbrook'); out.againTry = Q.grandOpening('willowbrook'); out.coinsAfter = S.coins;
      Q.ui.mapSel = 'mossbarrow'; Q.ui.render(true); out.gateGone = !document.querySelector('#view .gate-routes'); out.travelBtn = !!document.querySelector('#view .travel-go');
      Q.travel('mossbarrow'); out.travelled = S.town === 'mossbarrow' && S.towns.mossbarrow.visited; Q.travel('willowbrook');
      /* the boss is still there to fight, and beating it afterwards is an ordinary first win */
      Q.go('combat'); Q.ui.render(true); out.bossCard = !!document.querySelector('#view .bosscard') || /Grubnash/.test(document.querySelector('#view').textContent);
      /* the Village chip for a town whose road is still shut */
      Q.travel('mossbarrow'); Q.go('projects'); Q.ui.render(true); out.chip = (document.querySelector('#view .gate-chip') || {}).textContent || ''; Q.travel('willowbrook');

      /* ---- first-armour protection ---- */
      const rat = D.MON.rat, keep = [rat.max, rat.hp, rat.att]; Q.openingCombatNeed = () => null; S.settings.autoEat = false;
      const knock = () => { rat.max = 100; rat.hp = 1000; rat.att = 1000; S.hp = 1; S.recoveryLeft = 0; const d0 = S.stats.deaths; const ok = !!Q.startAct('fight', 'rat', { quiet: true, pace: 'push' });
        for (let i = 0; i < 240 && Q.act; i++) Q.advanceTime(Q.act.dur); [rat.max, rat.hp, rat.att] = keep; return { ok, hp: S.hp, rest: S.recoveryLeft || 0, deaths: S.stats.deaths - d0, stop: (S.lastTaskStop || {}).reason || '' }; };
      out.newHeroFlag = !!S.armourWorn; out.guarded = knock(); out.told = !!S.armourTold;
      /* a forecast still counts the knock-out as a lost fight */
      rat.max = 100; rat.hp = 1000; rat.att = 1000; S.hp = Q.maxHp(); const fc = Q.forecast('rat'); S = Q.S; [rat.max, rat.hp, rat.att] = keep; out.forecast = fc && { wins: fc.wins, deaths: fc.deaths, trials: fc.trials };
      out.flagAfterForecast = !!S.armourWorn;
      /* wearing a piece of armour ends it, for good */
      const helm = Object.keys(D.ITEMS).find(k => D.ITEMS[k].slot === 'head' && Q.canEquip && (Q.give(k, 1), Q.canEquip(k).ok)) || null; out.helm = helm;
      if (helm) { out.equipped = Q.equipItem(helm).ok; out.flagOn = S.armourWorn === true; Q.unequip && Q.unequip('head'); if (S.equip.head) { delete S.equip.head; } out.flagStays = S.armourWorn === true; }
      S.hp = Q.maxHp(); out.unguarded = knock(); S.recoveryLeft = 0; S.hp = Q.maxHp();
      /* old saves: wearing armour, or a boss beaten, counts; a bare newcomer does not */
      const mig = edit => { const st = JSON.parse(JSON.stringify(S)); delete st.armourWorn; st.equip = { weapon: st.equip.weapon }; for (const t of Object.values(st.towns)) t.boss = false; edit(st); for (const f of Q.saveChecks) f(st); return !!st.armourWorn; };
      out.migBare = mig(() => {}); out.migWorn = mig(st => { st.equip.body = 'x'; }); out.migShield = mig(st => { st.equip.shield = 'x'; }); out.migBoss = mig(st => { st.towns.willowbrook.boss = true; }); out.migRing = mig(st => { st.equip.ring = 'x'; });
      return out; });
    assert.deepEqual(r.shut, [], 'nothing a town asks for lies past its own gate'); assert.deepEqual(r.birch, [9, undefined, 32]);
    assert.ok(r.towns, 'seven gates with coins and materials'); assert.ok(r.lastNone, 'the last town has no grand opening');
    assert.match(r.blockerWords, /Reach Mossbarrow \(beat .+ or finish restoring Withy Green\)/);
    assert.match(r.early, /Finish restoring Withy Green first/); assert.equal(r.earlyTry, false); assert.equal(r.earlyCoins, 20000);
    assert.match(r.oneShort, /Finish restoring/); assert.equal(r.notReady, false); assert.equal(r.ready, true); assert.equal(r.readyWhy, '');
   
    assert.match(r.shortWhy, /^You need \d+ more /); assert.equal(r.shortTry, false); assert.equal(r.inForecast, false);
    assert.equal(r.bars, 2, 'two bars'); assert.match(r.gateText, /Beat .+0 \/ 1/); assert.match(r.gateText, /Finish restoring Withy Green/); assert.match(r.gateText, /6 of 6 restored|\d+ of \d+ restored/);
    assert.ok(r.button, 'the grand opening button is live'); assert.equal(r.buttonCoins, 15000); assert.ok(r.hold, 'a big spend holds to confirm'); assert.ok(r.tiles >= 2, 'materials as tiles');
    assert.equal(r.failed, false); assert.ok(r.rolledBack, 'a failed save puts everything back');
    assert.equal(r.opened, true); assert.equal(r.coins, 5000); assert.ok(r.mats, 'materials taken exactly'); assert.ok(r.unlocked); assert.equal(r.nextFresh, '{"visited":false,"boss":false}');
    assert.ok(r.bossNot, 'the boss is not beaten'); assert.ok(r.bossQuests, 'boss quests stay undone'); assert.equal(r.bossGoal, 'grubnash'); assert.ok(r.keep, 'no trophy');
    assert.match(r.again, /already open/); assert.equal(r.againTry, false); assert.equal(r.coinsAfter, 5000); assert.ok(r.gateGone); assert.ok(r.travelBtn); assert.ok(r.travelled); assert.ok(r.bossCard);
    assert.match(r.chip, /Road onward/); assert.doesNotMatch(r.chip, /restored/); /* Keep it short (6 Dec 2026): the count lives once, in the restored chip beside it */
    assert.equal(r.newHeroFlag, false); assert.ok(r.guarded.ok); assert.equal(r.guarded.hp, 1); assert.equal(r.guarded.rest, 0); assert.equal(r.guarded.deaths, 0); assert.match(r.guarded.stop, /one health\. Some armour would help/); assert.ok(r.told);
    assert.ok(r.forecast && r.forecast.wins === 0 && r.forecast.deaths === r.forecast.trials, 'a forecast still loses: ' + JSON.stringify(r.forecast)); assert.equal(r.flagAfterForecast, false);
    assert.ok(r.helm && r.equipped && r.flagOn && r.flagStays, 'armour worn once is remembered');
    assert.ok(r.unguarded.ok); assert.ok(r.unguarded.rest > 0, 'a real defeat rests'); assert.equal(r.unguarded.deaths, 1); assert.match(r.unguarded.stop, /Defeated in combat/);
    assert.deepEqual([r.migBare, r.migWorn, r.migShield, r.migBoss, r.migRing], [false, true, true, true, false]); assert.deepEqual(errors, []);
    console.log('PASS town second key: grand opening gated, atomic, opens the road without the boss; first-armour protection on, off and migrated');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
