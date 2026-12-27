/* Back-to-back one-hit fights (6 Dec 2026): when the next creature of the same kind is already in the fight while the
   last one still lies there, it walks in before the hero's next blow lands. It must never die without having been seen
   alive first, and the hero must never shoot at an empty spot. The fight pauses between fighters (DQ.REST_MS.fight, owner 6 Dec 2026: "It can take a little longer in between
   fighters if it means the game looks better"), and "vs" reads "Next creature approaching" meanwhile. */
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForTimeout(900);
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.settings.muted = true; S.settings.notify = false; S.settings.storyScenes = false; S.tut.hidden = true; S.tut.prepareCombat = false; for (const id of Object.keys(DQ.skillLessons || {})) S.tut.done['lesson:' + id] = true; for (let i = 0; i < 20; i++) DQ.closeModal();
      for (const k of ['magic', 'melee', 'ranged']) S.xp[k] = D.XPF[50]; S.atkXp = D.XPF[50]; S.equip.weapon = 'staff_normal'; DQ.give('rune', 500); DQ.give('bread', 50);
      DQ.go('combat'); DQ.startAct('fight', 'chicken', { quiet: true }); DQ.ui.updateEncounter && DQ.ui.updateEncounter(); });
    const r = await p.evaluate(() => new Promise(res => {
      const M = DQ.combatMotion, log = []; let said = 0, stall = 0, prevNow = null, watched = false, shot = false, last = null, aliveSince = null, deaths = 0, unseen = 0, shotsAtNothing = 0, prevShots = 0; const t0 = performance.now();
      DQ.frame.add((dt, now) => { const s = M.state('foe'), shown = M.foeShown(), shots = M.fxLive().shots.length;
        if (s !== last) { log.push(s); if (s === 'death') { deaths++; if (watched && (aliveSince === null || now - aliveSince < 250) && stall < 120) unseen++; aliveSince = null; stall = 0; /* a frame that took over 120 ms means the machine stopped drawing while the game ran on, so a short sighting proves nothing (27 Dec 2026) */ watched = true; } /* the first creature was on stage before the watch began (a busy machine starts it late), so it is not judged */ last = s; }
        if (aliveSince !== null && prevNow !== null) stall = Math.max(stall, now - prevNow); prevNow = now; if (shown.visible && aliveSince === null) aliveSince = now;
        const vs = document.querySelector('.encounter-arena .mid .vs'); if (DQ.fight && DQ.restLeft() > 0 && vs && /Next creature approaching/.test(vs.textContent)) { said++; if (!shot) { shot = true; window.__pauseShot = true; } }
        if (shots > prevShots && (s === 'dead' || s === 'approach' || !shown.ready)) shotsAtNothing++; /* 7 Dec: a creature still walking in is not there yet */ prevShots = shots;
        if (now - t0 > 24000) { res({ said, deaths, unseen, shotsAtNothing, kills: DQ.S.stats.kill, cutIn: M.stats.cutIn || 0, log: log.slice(0, 40) }); return false; } });
    }));
    console.log(JSON.stringify(r));
    assert.ok(r.said > 0, 'the stage says the next creature is approaching during the pause');
    assert.ok(r.deaths >= 3, 'several back-to-back kills happened: ' + r.deaths);
    assert.equal(r.unseen, 0, 'every creature is seen alive before it dies');
    assert.equal(r.shotsAtNothing, 0, 'no shot is fired at an empty spot');
    /* 27 Dec 2026 (owner: "my character still tries to attack when a creature doesn't appear"): quick blows, each killing a
       creature of a different kind, so the next one is in the fight while the last body still holds the stage. Whenever the
       hero strikes, the creature being struck is the one on the stage */
    const mix = await p.evaluate(() => new Promise(res => { const M = DQ.combatMotion, ar = DQ.combatAreas(DQ.S.town)[0], out = { swings: 0, kinds: {}, wrong: 0, at: [] }; let due = null;
      DQ.stopAct(true); DQ.openingCombatNeed = () => null; DQ.S.xp.defence = DQ.S.xp.health = DQ.data.XPF[60]; DQ.S.hp = DQ.maxHp(); DQ.combatInterval = () => 1100; DQ.nextEncounter = m => DQ.data.MON[ar.monsters.find(x => x.id !== m.id).id]; DQ.REST_MS.fight.normal = 0;
      DQ.startHunt(ar.id, ar.monsters[0].id, false); DQ.ui.render(true);
      DQ.on('splat', (side, t, kind, delay) => { if (side === 'foe' && /^\d/.test(t) && !delay) due = { id: DQ.fight.id, at: performance.now() }; });
      const t0 = performance.now(); DQ.frame.add(() => { const n = performance.now(); if (due && M.state('hero') === 'attack') { const f = M.foeShown(); out.swings++; out.kinds[due.id] = 1; if (f.id !== due.id || f.state === 'dead') { out.wrong++; out.at.push([due.id, f.id, f.state]); } due = null; } if (due && n - due.at > 500) due = null; if (n - t0 > 20000) { out.kinds = Object.keys(out.kinds).length; out.brought = M.stats.brought || 0; out.held = M.stats.held || 0; out.brokenBy = M.err; res(out); return false; } }); }));
    console.log(JSON.stringify(mix));
    assert.ok(mix.brought >= 5 && mix.kinds > 1, 'different creatures are brought on for the blows: ' + JSON.stringify(mix)); assert.ok(mix.held < mix.brought, 'the hero holds still only now and then, while a creature is first drawn: ' + mix.held);
    assert.equal(mix.wrong, 0, 'the hero never strikes at an empty spot or the last creature\'s body');
    assert.deepEqual(errors, []);
    console.log('PASS back-to-back fights: each next creature walks in before the blow lands');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
