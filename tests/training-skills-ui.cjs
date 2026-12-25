/* The gauntlet's page and the board's new rows, used as a player would (programme step 10d, 25 Dec 2026; rules in
   tests/training-skills.cjs). A test hero with granted levels, at 1920 x 1080, 1440 x 900 and 1216 x 740.
   1 Athleticism's second tab: a lock and its level before 22, then it opens by a click and back again
   2 a race: pick the piece, read who wants it, press Race, and the strip, the Now card and the station's own line all say so;
     Stop is where Race was; a win puts the piece in the picture
   3 the full gauntlet at 85: the hero goes along the frame over every piece, and stands still under reduced motion; the goat
     runs too at 92 and then lives on the steps, with a title to wear
   4 the board: Guard and Second wind, locked ones by their level only, a guard turns Auto off and a second wind doesn't
   5 no sign leaves its picture or covers another, nothing on the side is cut off, no page errors */
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.setDefaultTimeout(20000); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Training QA'); await p.locator('#cr-go').click();
    await p.waitForFunction(() => window.DQ && DQ.S && DQ.S.name === 'Training QA', null, { timeout: 60000 });
    const hero = (L, won = [], extra = {}) => p.evaluate(([L, won, extra]) => { const Q = DQ, S = Q.S, D = Q.data; if (Q.act) Q.stopAct(true); Object.assign(S.settings, { muted: true, notify: false, storyScenes: false, boardAuto: true }); delete S.settings.guard; delete S.settings.wind; S.tut.hidden = true; for (let i = 0; i < 12; i++) Q.closeModal();
      for (const k of Object.keys(S.xp)) { S.unlocked[k] = true; S.xp[k] = D.XPF[50]; } S.unlocked.athletics = true; S.xp.athletics = D.XPF[L]; Object.entries(extra).forEach(([k, v]) => { S.xp[k] = D.XPF[v]; }); S.atkXp = D.XPF[50]; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true };
      const x = D.XPF[L] * 1.1 / 3; S.ath = { xp: { speed: x, dodge: x, recovery: x }, best: {}, races: {}, won: Object.fromEntries(won.map((w, i) => [w, 2.4 + i])) }; Q.depthState().used = {}; S.title = null; Q.ui.tab.gauntAt = null; Q.ui.tab['cross:athletics'] = 'main'; Q.fxDirty(); S.hp = Q.maxHp(); Q.go('athletics'); Q.ui.render(true); }, [L, won, extra]);
    const tab = id => p.locator(`[data-do="crossview"][data-a="athletics"][data-b="${id}"]`), shot = n => process.env.SHOT_DIR ? p.screenshot({ path: path.join(process.env.SHOT_DIR, `training-${n}.png`) }) : null, ALL = ['sibbie', 'dob', 'corwen', 'aldous'];
    const side = () => p.locator('.stand-gaunt .stand-side').innerText(), spot = i => p.locator(`.stand-gaunt .stand-spot[data-a="${i}"]`);

    /* 1. the tab */
    await hero(20); assert.equal(await tab('gauntlet').isDisabled(), true); assert.match(await tab('gauntlet').textContent(), /Level 22/); assert.equal(await p.locator('.gt-line').count(), 0);
    await hero(24); await tab('gauntlet').click(); assert.equal(await p.locator('.stand-gaunt .stand-spot').count(), 5); assert.match(await side(), /Fletcher Sibbie/); await tab('main').click(); assert.equal(await p.locator('.stand-gaunt').count(), 0); assert.ok(await p.locator('.ath-tabs').count());

    /* 2. a race. Its station says so too, and that line opens it */
    await p.locator('[data-do="taskselect"][data-b="speed:15"]').first().click(); const line = p.locator('.gt-line'); assert.match(await line.textContent(), /Sibbie wants to race you here/); await line.click(); assert.ok(await p.locator('.stand-gaunt').count());
    assert.match(await spot('dob').textContent(), /\?\?\?.*Level 37/); await spot('dob').click(); assert.doesNotMatch(await side(), /Dob/, 'nobody is named before their level'); await spot('sibbie').click();
    const go = p.locator('[data-do="gauntrace"]'); assert.equal(await go.textContent(), 'Race Sibbie'); assert.equal(await go.getAttribute('data-ui-role'), 'commit'); const was = await go.boundingBox(); await go.click(); assert.equal(await p.evaluate(() => DQ.act.id), 'speed:15');
    const stop = p.locator('.stand-gaunt [data-do="stop"]'), at = await stop.boundingBox(); assert.ok(Math.abs(at.y - was.y) < 4 && Math.abs(at.x - was.x) < 4, 'Stop is where Race was'); assert.match(await p.locator('.gt-strip').innerText(), /Lap 1 of 100/); assert.match(await p.locator('#nowcard').innerText(), /Racing\s+Sibbie/);
    await p.evaluate(() => DQ.go('home')); await p.locator('#nowcard .now-go').click(); assert.ok(await p.locator('.stand-gaunt').count(), 'the Now card goes to the race');
    await p.evaluate(() => { for (let i = 0; i < 40; i++) DQ.onLap('speed:15', 44); }); await p.waitForFunction(() => /Lap 4\d of 100/.test(document.querySelector('.gt-strip').textContent)); const x = await p.locator('.gt-track > i').first().evaluate(e => parseFloat(e.style.left)); assert.ok(x >= 39 && x < 45, 'your head is two fifths along, ' + x); await shot('race');
    await stop.click(); assert.equal(await go.textContent(), 'Carry on the race'); await go.click(); await p.evaluate(() => { for (let i = 0; i < 60; i++) DQ.onLap('speed:15', 20); }); await p.waitForFunction(() => /You won by/.test(document.querySelector('.stand-side').textContent)); assert.match(await spot('sibbie').textContent(), /Sibbie’s/); assert.match(await p.locator('#nowcard').innerText(), /Punching\s+the sand bag/, 'and you carry on at the sand bag'); assert.equal(await spot('sibbie').locator('.gt-ghost').count(), 0); await shot('won');

    /* 3. the whole of it */
    await hero(84, ALL); await tab('gauntlet').click(); await spot('slate').click(); assert.match(await side(), /84 \/ 85/); assert.equal(await p.locator('[data-do="gauntrun"]').count(), 0);
    await hero(88, ALL); await tab('gauntlet').click(); await p.locator('[data-do="gauntrun"]').click(); await p.waitForFunction(() => document.querySelector('.gt-hero') && document.querySelector('.gt-hero').src);
    const where = () => p.locator('.gt-hero').evaluate(e => { const m = /translate\((-?\d+)px, (-?\d+)px\)/.exec(e.style.transform); return [+m[1], +m[2]]; }); const a = await where(); await p.waitForTimeout(1500); const c = await where(); assert.ok(c[0] !== a[0] || c[1] !== a[1], 'the hero is on the move');
    const over = await p.evaluate(() => { const W = document.querySelector('.stand-scene').clientWidth, P = []; for (let f = 0; f <= 1; f += .01) P.push(DQ.gauntletAt(f, W)); return { poses: [...new Set(P.map(q => q.pose))], back: P.some((q, i) => i && q.x < P[i - 1].x - .5), top: Math.max(...P.map(q => q.y)), under: Math.min(...P.map(q => q.y)) }; });
    for (const k of ['run', 'climb', 'hang', 'wobble']) assert.ok(over.poses.includes(k), k); assert.equal(over.back, false, 'never backwards'); assert.ok(over.top > 120 && over.under >= -1);
    await p.emulateMedia({ reducedMotion: 'reduce' }); await p.evaluate(() => DQ.ui.render(false)); await p.waitForTimeout(200); const s1 = await where(); await p.waitForTimeout(700); assert.deepEqual(await where(), s1, 'standing still by the slate'); await p.emulateMedia({ reducedMotion: 'no-preference' });
    await hero(94, ALL); await tab('gauntlet').click(); await p.locator('[data-do="gauntrace"][data-a="goat"]').click(); await p.waitForSelector('.gt-goat'); assert.match(await p.locator('.gt-strip').innerText(), /The goat/); await p.waitForTimeout(2500); await shot('goat');
    await p.evaluate(() => { for (let i = 0; i < 40; i++) DQ.onLap('gauntlet:85', 50); }); await p.waitForSelector('.gt-top'); await p.locator('[data-do="gaunttitle"]').click(); assert.equal(await p.evaluate(() => DQ.heroTitle()), 'Quicker than the goat'); assert.equal(await p.locator('[data-do="gaunttitle"]').textContent(), 'Take the title off'); await shot('goat-home');

    /* 5. what fits */
    const fits = async where => { const bad = await p.evaluate(() => { const out = [], sc = document.querySelector('.stand-scene'), R = sc.getBoundingClientRect(); if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways');
        const signs = [...sc.querySelectorAll('.stand-sign')].map(e => [e.textContent.trim(), e.getBoundingClientRect()]); for (const [t, r] of signs) if (r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1) out.push(`"${t}" leaves the picture`);
        signs.forEach(([t, r], i) => { for (const [u, q] of signs.slice(i + 1)) if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) out.push(`"${t}" is over "${u}"`); });
        for (const e of document.querySelectorAll('.stand-side button, .stand-side p, .gt-strip')) { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`${e.className || e.tagName} runs off the window`); } return out; }); assert.deepEqual(bad, [], where); };
    for (const [w, h] of [[1920, 1080], [1440, 900], [1216, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
      for (const [L, won, start] of [[24, [], 'sibbie'], [55, ALL.slice(0, 2), 'corwen'], [72, ALL.slice(0, 3), 'aldous'], [94, ALL, 'goat']]) { await hero(L, won); await tab('gauntlet').click(); await fits(`${w}x${h} at ${L}`); await p.locator(`[data-do="gauntrace"][data-a="${start}"]`).click(); await p.waitForTimeout(60); await fits(`${w}x${h} racing ${start}`); } }
    await p.setViewportSize({ width: 1920, height: 1080 });

    /* 4. the board */
    await hero(50, [], { defence: 45, hitpoints: 60 }); await p.evaluate(() => { DQ.stopAct(true); DQ.go('combat'); DQ.ui.DO.board(); }); await p.waitForSelector('[data-do="boardguard"]'); const row = l => p.locator(`.cb-row[aria-label="${l}"]`).first();
    assert.match(await row('Guard').innerText(), /Square on[\s\S]*Give ground[\s\S]*\?\?\?[\s\S]*Defence 70, 25 to go/); assert.match(await row('Second wind').innerText(), /Back to half[\s\S]*Come back swinging[\s\S]*\?\?\?[\s\S]*Health 80, 20 to go/);
    await row('Second wind').locator('[data-a="swing"]').click(); assert.deepEqual(await p.evaluate(() => [DQ.S.settings.wind, DQ.S.settings.boardAuto]), ['swing', true]); await row('Guard').locator('[data-a="ground"]').click(); assert.deepEqual(await p.evaluate(() => [DQ.S.settings.guard, DQ.S.settings.boardAuto]), ['ground', false]); assert.equal(await row('Guard').locator('[data-a="ground"]').getAttribute('aria-pressed'), 'true'); await shot('board');
    assert.deepEqual(errors, []); console.log('training skills UI: the gauntlet, its races, the goat and the board all work at three sizes');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
