/* Combat rework acceptance (4 Dec 2026, step 8): a save from before the rework loads with nothing lost, a hero who never
   opens the board fights and wins on the defaults, and the new pages draw for both without errors. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, D = Q.data, out = {};
      /* 1. the defaults: a new hero, Auto on, never opens the board, beats the first creatures */
      out.auto = Q.boardAuto(); out.attack = Q.attackLvl(); out.pace = Q.fightPace ? Q.fightPace() : 'steady';
      Q.openingCombatNeed = () => null; const m = D.MONLIST.filter(x => x.town === 'willowbrook' && !x.boss && !x.mini).sort((a, c) => a.lvl - c.lvl)[0]; out.first = m && m.id;
      Q.S.inv.bread = 20; const kills = () => Object.values(Q.S.beast.kills || {}).reduce((a, n) => a + n, 0), k0 = kills(); out.started = !!Q.startAct('fight', m.id, { quiet: true }); for (let i = 0; i < 240 && kills() < k0 + 3; i++) Q.advanceTime(1000, 1000, Q.act ? Q.act.progress || 0 : 0);
      out.kills = kills() - k0; out.alive = Q.S.hp > 0; out.defXp = Q.S.xp.defence > 0; out.hpXp = Q.S.xp.hitpoints > D.XPF[Q.lvl('hitpoints')] - 1; Q.stopAct(true);
      /* 2. a save from before the rework: Attack and Strength as skills, a Defence stance, the old Second Wind ability,
            no Attack XP, no board, no ladders, no legend counts */
      const old = JSON.parse(JSON.stringify(Q.S)); const X = D.XPF;
      old.xp.melee = X[40]; old.xp.ranged = X[22]; old.xp.magic = X[30]; old.xp.defence = X[35]; old.xp.hitpoints = X[38]; old.xp.fishing = X[50];
      delete old.atkXp; delete old.trials; if (old.depth) delete old.depth.legendCount; delete old.settings.boardAuto; delete old.settings.fightPace; delete old.spellOn;
      old.style = Object.assign({}, old.style, { melee: 'defensive' }); old.abilities = ['second', 'power']; old.coins = 4321; old.inv = Object.assign({}, old.inv, { lobster: 12, rune: 40 }); old.unlocked = Object.assign({}, old.unlocked, { magic: true });
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(old)))); out.imported = Q.importSave(code);
      const S = Q.S; out.attackOld = Q.attackLvl(); out.kept = [Q.lvl('melee'), Q.lvl('ranged'), Q.lvl('magic'), Q.lvl('defence'), Q.lvl('hitpoints'), Q.lvl('fishing')].join(); out.coins = S.coins; out.lobster = S.inv.lobster;
      out.abil = (S.abilities || []).join(); out.stance = S.style.melee; out.autoOld = Q.boardAuto(); out.spell = !!(Q.spellKnown && Q.spellKnown()); out.rank = Q.trialRank('melee'); out.count = Q.legend7Count('melee');
      /* the pages a returning player meets */
      const pages = {}; for (const pg of ['combat', 'melee', 'ranged', 'magic']) { Q.go(pg); Q.ui.render(true); await new Promise(res => setTimeout(res, 250)); pages[pg] = document.querySelector('#view').textContent.length; }
      out.pages = pages; Q.ui.DO.board && Q.ui.DO.board(); await new Promise(res => setTimeout(res, 200)); out.sheet = !!document.querySelector('.cb-sheet'); Q.closeModal();
      out.attrs = [...document.querySelectorAll('.cx-attrs b, .cx-attrs .k')].length; return out; });
    assert.equal(r.auto, true, 'Auto is the default'); assert.equal(r.attack, 1, 'Attack starts at 1'); assert.equal(r.pace, 'steady');
    assert.ok(r.started, 'the first fight starts: ' + r.first); assert.ok(r.kills >= 3, 'a hero on the defaults wins: ' + r.kills); assert.ok(r.alive); assert.ok(r.hpXp || r.defXp, 'fights train the attributes');
    assert.equal(r.imported, true, 'the old save loads'); assert.equal(r.attackOld, 40, 'Attack starts at the old save’s best style'); assert.equal(r.kept, '40,22,30,35,38,50', 'no level lost');
    assert.equal(r.coins, 4321); assert.equal(r.lobster, 12); assert.equal(r.abil, 'power', 'the old Second Wind ability leaves its slot'); assert.notEqual(r.stance, 'defensive');
    assert.equal(r.autoOld, true); assert.ok(r.spell, 'a hero who knows magic has a spell to ready'); assert.equal(r.rank, 0); assert.equal(r.count, 0);
    for (const [pg, n] of Object.entries(r.pages)) assert.ok(n > 200, pg + ' draws'); assert.ok(r.sheet, 'the board opens');
    assert.deepEqual(errors, []); console.log('PASS combat acceptance: old save intact, defaults win, pages draw');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
