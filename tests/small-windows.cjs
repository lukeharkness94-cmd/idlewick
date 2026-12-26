/* Small windows and big letters (26 Dec 2026), with a late hero whose things have the longest names (scripts/late-hero.cjs):
   the Now card shows every name whole and never "undefined"; a fight keeps its stage, its tray and both fighters in view;
   Journal, the purse and the backpack's side buttons keep clear of each other at every Interface size the window allows. */
const { chromium } = require('playwright'), assert = require('assert/strict'), late = require('../scripts/late-hero.cjs');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  await Promise.all([[1216, 740], [1280, 800], [1920, 1080]].map(async ([width, height]) => {
    const at = `at ${width} × ${height}`, p = await b.newPage({ viewport: { width, height } }), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => window.DQ && DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(late);
    /* the Interface sizes: a step never leaves less than the page the layout needs, and nothing on top runs into its neighbour */
    const steps = await p.evaluate(async () => { const Q = DQ, out = []; for (const [v, n] of [[.9, 'Smaller'], [1, 'Standard'], [1.15, 'Large'], [1.3, 'Larger'], [1.5, 'Largest']]) { Q.S.settings.uiScale = v; Q.applyScale(); Q.go('character'); Q.ui.render(true); await new Promise(r => setTimeout(r, 60));
      const R = s => { const e = document.querySelector(s); return e && e.getBoundingClientRect(); }, nav = [...document.querySelectorAll('#topnav .tnav')].pop().getBoundingClientRect(), purse = R('#hud .h-coin'), side = document.querySelector('#view .char-side-tabs'), box = side && document.querySelector('#view .character-layout .panel.paper').getBoundingClientRect(), last = side && [...side.children].pop().getBoundingClientRect();
      out.push({ n, page: [Math.round(innerWidth / Q.zoom), Math.round(innerHeight / Q.zoom)], zoom: Q.zoom, clear: Math.round(purse.left - nav.right), side: last ? Math.round(box.right - last.right) : 0 }); } Q.S.settings.uiScale = 1; Q.applyScale(); return out; });
    for (const s of steps) { assert.ok(s.clear >= 4, `${s.n}: Journal stands clear of the purse (${s.clear}) ${at}`); assert.ok(s.side >= 0, `${s.n}: the backpack's side buttons stay in their panel (${s.side}) ${at}`);
      if (s.zoom > steps[1].zoom + .001) assert.ok(s.page[0] >= 1359 && s.page[1] >= 803, `${s.n} leaves room for the page (${s.page}) ${at}`); }
    if (width === 1920) assert.ok(Math.abs(steps[3].zoom / steps[1].zoom - 1.3) < .005, `Larger is the full 130% ${at}`);
    /* a running fight */
    const fight = await p.evaluate(async () => { const Q = DQ, S = Q.S; S.town = 'emberfall'; S.settings.autoBoard = false; S.hp = Q.maxHp(); Q.go('combat'); const area = Q.combatAreas(S.town)[0]; Q.startHunt(area.id, area.monsters[0].id, true); Q.advanceTime(4300, true); for (let i = 0; i < 6; i++) Q.closeModal(); Q.ui.render(true); await new Promise(r => setTimeout(r, 300));
      /* the creature walks on from the right: measured once it stands still */
      for (let was = NaN, still = 0, n = 0; still < 3 && n < 60; n++) { const x = document.querySelector('#av-foe').getBoundingClientRect().left; still = Math.abs(x - was) < 1 ? still + 1 : 0; was = x; await new Promise(r => setTimeout(r, 60)); }
      const R = s => document.querySelector(s).getBoundingClientRect(), st = R('#view .encounter-arena'), hud = R('#view .combat-hud'), eat = R('#view .combat-food .eat-step'), more = document.querySelector('#view .combat-food .food-more'), name = document.querySelector('#nowcard .now-go b');
      const card = document.querySelector('#view .cw-foe'), foe = document.querySelector('#av-foe').getBoundingClientRect();
      return { stage: Math.round(st.height), gap: Math.round(hud.top - st.bottom), foot: Math.round(innerHeight - Math.max(eat.bottom, more ? more.getBoundingClientRect().bottom : 0)), foods: document.querySelectorAll('#view .combat-food .food-tile').length, card: card && card.getBoundingClientRect().left > foe.left + foe.width / 2, zoom: Q.zoom, now: name.textContent }; });
    assert.ok(fight.card, `the foe card leaves the creature in view ${at}`);
    assert.ok(fight.gap >= 4, `the tray starts below the stage (${fight.gap}) ${at}`);
    assert.ok(fight.stage / fight.zoom >= 230, `the stage has room for two fighters (${fight.stage}) ${at}`);
    assert.ok(fight.foot >= 6, `Eat below and "+ more" are on the page (${fight.foot}) ${at}`);
    assert.equal(fight.foods, height < 850 ? 4 : 6, `foods in the tray ${at}`);
    /* every name the Now card can say */
    const names = await p.evaluate(() => { const Q = DQ, D = Q.data, t = document.querySelector('#nowcard .now-go b'), cut = [], bad = []; let n = 0; const main = document.querySelector('#view'), was = main.style.display; main.style.display = 'none'; /* the page beside the card is put away: laying it out 650 times took half a minute */
      const say = l => { n++; if (/undefined|NaN|\[object/.test(l.join())) bad.push(l[0]); Q.ui.fitNowName(t, l); if (t.scrollHeight > t.clientHeight + 2 || t.scrollWidth > t.clientWidth + 2) cut.push(t.textContent); };
      for (const m of D.MONLIST) say([(m.boss ? 'Challenging ' : 'Fighting ') + m.name, m.name, (m.boss && m.boss.short) || m.name.replace(/ of the tower$/, '')]);
      const up = s => s.charAt(0).toUpperCase() + s.slice(1), task = a => { const l = Q.actLabel(a).replace(/ rock$/, ''); say([l, up(l.replace(/^\S+ /, ''))]); };
      for (const r of Object.values(D.RECIPES)) task({ kind: 'recipe', id: r.id }); for (const k of ['fish', 'wood', 'mine', 'thieve']) for (const x of D.NODES[k]) task({ kind: k, id: x.id });
      main.style.display = was; return { n, cut, bad }; });
    assert.ok(names.n > 600, `every creature, recipe and spot was tried (${names.n})`);
    assert.deepEqual(names.bad, [], `no task's name has a hole in it ${at}`); assert.deepEqual(names.cut, [], `the Now card shows every name whole ${at}`);
    /* Herbalism's flask says what it waits for inside its card */
    const spill = await p.evaluate(() => { DQ.stopAct && DQ.stopAct(true); DQ.go('brewery'); DQ.ui.render(true); return [...document.querySelectorAll('#view .lr-cat')].filter(c => [...c.querySelectorAll('small')].some(s => s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().right > c.getBoundingClientRect().right)).map(c => c.textContent.trim()); });
    assert.deepEqual(spill, [], `the recipe column keeps its words inside its cards ${at}`);
    /* the small faults of 26 Dec 2026: the hero kept clear of his gear slots, creature names and levels whole, no word split on
       an ability, a finished site's signs apart, Made to order whole, and the Bell Raids' last line on its panel */
    const small = await p.evaluate(async () => { const Q = DQ, S = Q.S, wait = () => new Promise(r => setTimeout(r, 80)), out = [], hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, box = e => e.getBoundingClientRect();
      Q.go('character'); Q.ui.render(true); await wait(); const fig = box(document.querySelector('#view .paper-doll .fig-img')); for (const e of document.querySelectorAll('#view .paper-doll .eq')) if (hit(fig, box(e))) out.push('the hero stands over ' + (e.getAttribute('aria-label') || e.className));
      S.town = 'hollow'; S.settings.autoBoard = false; S.abilities = ['brace', 'focus', 'ward', 'overcharge']; Q.go('combat'); Q.ui.render(true); await wait(); const areas = document.querySelector('#view .cw-areas'); if (areas.scrollHeight > areas.clientHeight + 1) out.push(`creatures cut off (${areas.clientHeight} of ${areas.scrollHeight})`);
      for (const e of document.querySelectorAll('#view .combat-abils .ab-tile b')) { const one = document.createRange(); let y = null, split = false; const t = e.firstChild; for (let i = 0; i < t.length; i++) { one.setStart(t, i); one.setEnd(t, i + 1); const r = one.getBoundingClientRect(); if (!r.width) { y = null; continue; } if (y !== null && Math.abs(r.top - y) > 4) split = true; y = r.top; } if (split) out.push(e.textContent + ' is split'); }
      S.town = 'willowbrook'; Q.go('projects'); Q.ui.render(true); await wait(); const signs = [...document.querySelectorAll('#view .site-spot .site-mark')].filter(e => e.offsetWidth); if (signs.length < 6) out.push('only ' + signs.length + ' signs'); signs.forEach((a, i) => signs.slice(i + 1).forEach(c => { if (hit(box(a), box(c))) out.push('two signs overlap'); }));
      Q.go('smithing'); Q.ui.openForge({ kind: 'sword' }); Q.ui.render(true); await wait(); for (const e of document.querySelectorAll('#view .lr-cat .lr-c-name>span')) if (e.scrollWidth > e.clientWidth + 1) out.push(e.textContent + ' is cut');
      Q.go('bellraids'); Q.ui.render(true); await wait(); const run = document.querySelector('#view .br-run'); if (box(run).bottom > innerHeight) out.push('the Bell Raids panel runs off the page');
      return out; });
    assert.deepEqual(small, [], `nothing covered, cut or split ${at}`);
    assert.deepEqual(errs, []); await p.close(); }));
  await b.close(); console.log('PASS small windows and big letters');
})().catch(e => { console.error('FAIL small windows: ' + (e && e.message || e)); process.exit(1); });
