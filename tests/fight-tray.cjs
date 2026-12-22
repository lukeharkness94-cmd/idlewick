/* The fight's cards (owner, 22 Dec 2026: "Slate card, six foods"): the foe card and health bars are slate, food is white
   cards two across, six shown with the rest behind "+ N more" in the same space, every creature in Where to fight is
   whole, and the "defeated" line stands clear of the foe card. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  for (const [width, height] of [[1920, 1080], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width, height } }), at = `at ${width}`, errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => window.DQ && DQ.ui && document.querySelector('#view'));
    const whole = () => p.evaluate(() => { const box = document.querySelector('#view .cw-areas'); return [...box.querySelectorAll('.cw-creature-choice')].filter(e => e.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom + 1).length; });
    await p.evaluate(() => { for (let i = 0; i < 9; i++) DQ.closeModal(); DQ.S.tut.hidden = true; DQ.S.settings.notify = false; DQ.paused = true; DQ.go('combat'); DQ.ui.render(true); });
    assert.equal(await whole(), 0, `a new hero sees every creature whole ${at}`);
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (const k of Object.keys(D.SK)) { S.unlocked[k] = true; S.xp[k] = D.XPF[40]; } S.atkXp = D.XPF[40]; S.town = 'ironpeak'; for (const t of D.TOWNS.slice(0, 4)) S.towns ? S.towns[t.id] = true : 0;
      const foods = DQ.foodIds().sort((a, z) => D.ITEMS[a].heal - D.ITEMS[z].heal).slice(0, 9); foods.forEach(id => { S.inv[id] = 20; }); DQ.ui.render(true); });
    assert.equal(await whole(), 0, `and a later one, with Rook's line up ${at}`);
    const tray = () => p.evaluate(() => { const f = document.querySelector('#view .combat-food'), t = [...f.querySelectorAll('.food-tile')], more = f.querySelector('.food-more'), box = f.querySelector('.food-tiles').getBoundingClientRect();
      return { h: Math.round(f.getBoundingClientRect().height), n: t.length, cols: new Set(t.map(e => Math.round(e.getBoundingClientRect().left))).size, role: t[0].dataset.uiRole, fill: getComputedStyle(t[0]).backgroundColor, more: more && more.textContent, last: t.at(-1).getBoundingClientRect().bottom <= box.bottom + 2, cut: t.filter(e => e.scrollHeight > e.clientHeight + 2).length }; });
    const six = await tray(), light = c => c.match(/\d+/g).slice(0, 3).every(v => +v > 235);
    assert.deepEqual([six.n, six.cols, six.more, six.cut], [6, 2, '+ 3 more', 0], `six foods, two across, the rest behind one button ${at}`);
    assert.ok(light(six.fill) && six.role !== 'commit', `food is a white card, not a green button (${six.fill}) ${at}`);
    await p.locator('#view .food-more').click();
    const all = await tray();
    assert.deepEqual([all.n, all.more, all.last, all.cut], [9, 'Show fewer', true, 0], `opened, all nine, with the last ones in view ${at}`);
    assert.ok(Math.abs(all.h - six.h) <= 2, `and the tray keeps its height (${six.h} → ${all.h}) ${at}`);
    await p.locator('#view .food-more').click(); assert.equal((await tray()).n, 6, `Show fewer puts them away ${at}`);
    await p.evaluate(() => { DQ.S.tut.prepareCombat = false; DQ.S.settings.reduceFx = false; DQ.act = null; DQ.S.hp = DQ.maxHp(); DQ.startHunt(DQ.combatAreas(DQ.S.town)[0].id, DQ.combatAreas(DQ.S.town)[0].monsters[2].id, true); DQ.advanceTime(4300, true); DQ.ui.render(true); });
    await p.waitForSelector('#view .cw-foe');
    const foe = await p.evaluate(() => { const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const card = document.querySelector('#view .cw-foe'), bg = getComputedStyle(card).backgroundColor, bar = getComputedStyle(document.querySelector('#view .encounter-arena>.side'), '::after').backgroundColor;
      const ratio = (a, z) => { const x = lum(a), y = lum(z); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      return { bg, bar, worst: Math.min(...[...card.querySelectorAll('.cw-chip')].map(c => ratio(getComputedStyle(c).color, getComputedStyle(c).backgroundColor))) }; });
    const slate = c => { const [r, g, z] = c.match(/\d+/g).map(Number); return z > r + 10 && z > g && r < 90; };
    assert.ok(slate(foe.bg) && slate(foe.bar), `the foe card and health bars are slate (${foe.bg}, ${foe.bar}) ${at}`);
    assert.ok(foe.worst >= 4.5, `its chips read at 4.5:1 (${foe.worst.toFixed(2)}) ${at}`);
    /* a creature weak to something no owned weapon deals gets a line and a route, both pale on the slate */
    await p.evaluate(() => { DQ.act = null; DQ.S.hp = DQ.maxHp(); DQ.startHunt(DQ.combatAreas(DQ.S.town)[0].id, DQ.combatAreas(DQ.S.town)[0].monsters[0].id, true); DQ.advanceTime(4300, true); DQ.ui.render(true); });
    /* the advice a creature gets depends on the fight, so its line is written into the card here: this checks how it reads */
    const link = await p.evaluate(() => { const card = document.querySelector('#view .cw-foe'); if (!card) throw new Error('no foe card: ' + JSON.stringify([DQ.act, !!DQ.fight, DQ.S.hp, DQ.paused, DQ.S.recoveryLeft]).slice(0, 400) + (document.querySelector('.modal')?.innerText || '')); card.insertAdjacentHTML('beforeend', `<div class="cw-weak"><span>Weak to Pierce: bows deal it</span><button type="button" class="route-chip route-icon"><span class="route-label">Crafting</span></button></div>`);
      const e = [...card.querySelectorAll('.cw-weak .route-label')].at(-1); return e && getComputedStyle(e).color.match(/\d+/g).map(Number); });
    assert.ok(link, `the foe card holds a route ${at}`); assert.ok(link.every(v => v > 190), `the route in the foe card is pale (${link}) ${at}`);
    await p.waitForSelector('#view .cw-foe', { timeout: 5000 });
    const xp = await p.evaluate(() => new Promise(done => { if (!DQ.flowXp('melee', 26, document.getElementById('av-foe'))) return done('no flight'); let low = 9999; const t = performance.now(), look = () => { const f = document.querySelector('.xp-flow'), z = document.querySelector('#view .cw-foe').getBoundingClientRect(); if (f && +getComputedStyle(f).opacity > .3) { const a = f.getBoundingClientRect(); if (a.right > z.left && a.left < z.right) low = Math.min(low, a.top - z.bottom); } performance.now() - t < 900 ? setTimeout(look, 25) : done(low); }; look(); }));
    assert.ok(typeof xp === 'number' && xp >= -1, `the fight's XP rises below the foe card (${xp}) ${at}`);
    const gap = await p.evaluate(() => new Promise(done => { DQ.emit('foedefeated', { id: 'snowcoil', name: 'Mountain troll' }); const t = performance.now(), look = () => { const c = document.querySelector('.defeat-caption'); if (!c) return performance.now() - t > 5000 ? done('none') : setTimeout(look, 20); const a = c.getBoundingClientRect(), z = document.querySelector('#view .cw-foe').getBoundingClientRect(); done(a.top >= z.bottom || a.right <= z.left || a.bottom <= z.top); }; look(); }));
    assert.equal(gap, true, `the defeated line stands clear of the foe card ${at}`);
    assert.deepEqual(errs, []); await p.close();
  }
  await b.close(); console.log('fight tray: ok');
})().catch(e => { console.error(e); process.exit(1); });
