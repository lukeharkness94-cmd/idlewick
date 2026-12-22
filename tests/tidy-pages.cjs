/* Step 4 of the 22 Dec 2026 polish sweep (owner: "One row per need", "Shop cards and panel", "Backpack page", "Rail name
   and buttons"): a restoration card has one row per material with one green button; a shop's equipment card shows every
   line and says what is missing, and its panel is headed with the item's name; the backpack fills its panel; the rail and
   the Equipment panel cut nothing; the main button writes the thing in small letters and a note's button is in Rubik. */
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
    /* fixture: every skill 40, four towns open, 38,500 coins, some planks and food; no iron ore */
    await p.evaluate(() => { for (let i = 0; i < 9; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data; S.tut.hidden = true; S.settings.notify = false; DQ.paused = true; DQ.act = null;
      for (const k of Object.keys(D.SK)) { S.unlocked[k] = true; S.xp[k] = D.XPF[40]; } S.atkXp = D.XPF[40]; for (const t of D.TOWNS.slice(0, 4)) if (S.towns) S.towns[t.id] = true;
      S.town = 'ironpeak'; S.coins = 38500; S.inv.plank_willow = 12; S.inv.bread = 9; delete S.inv.ore_iron; delete S.inv.coal; });

    /* the restoration card */
    await p.evaluate(() => { DQ.go('projects'); DQ.ui.render(true); });
    const card = () => p.evaluate(() => { const c = document.querySelector('.project-card'), P = DQ.data.PROJECTS || {}; const rows = [...c.querySelectorAll('.proj-line')];
      return { rows: rows.map(r => ({ text: r.innerText.replace(/\s+/g, ' ').trim(), h: Math.round(r.getBoundingClientRect().height), counts: r.querySelectorAll('.proj-n').length, gives: r.querySelectorAll('[data-do="projectgive"]').length, role: r.querySelector('[data-do="projectgive"]')?.dataset.uiRole, cut: r.scrollWidth > r.clientWidth + 1 })),
        green: [...c.querySelectorAll('.btn')].filter(e => e.dataset.uiRole === 'commit').map(e => e.textContent.trim()) }; });
    const c0 = await card(), planks = c0.rows.find(r => /Willow planks/.test(r.text));
    assert.ok(c0.rows.length >= 2 && c0.rows.every(r => r.counts === 1 && r.gives <= 1 && !r.cut), `each material has one row, one count and at most one Deliver ${at}: ${JSON.stringify(c0.rows)}`);
    assert.ok(planks && /or Oiled planks/.test(planks.text) && /12 \/ \d+/.test(planks.text) && planks.gives === 1, `planks and their stand-in share a row and a count ${at}: ${planks && planks.text}`);
    assert.ok(c0.rows.filter(r => r.gives).every(r => r.role !== 'commit'), `a row's own Deliver is pale ${at}`);
    assert.deepEqual(c0.green, ['Deliver what you have'], `the card has one green button ${at}`);
    await p.evaluate(() => [...document.querySelectorAll('.project-card .proj-line')].find(r => /Willow planks/.test(r.innerText)).querySelector('[data-do="projectgive"]').click());
    const c1 = await card(), after = c1.rows.find(r => /Willow planks/.test(r.text));
    assert.ok(/12 \/ \d+/.test(after.text) && !after.gives, `what was handed over still counts and its Deliver is gone ${at}: ${after.text}`);
    assert.equal(await p.evaluate(() => DQ.have('plank_willow')), 0, `and only that material left the pack ${at}`);

    /* the shop */
    await p.evaluate(() => { DQ.go('shop'); DQ.ui.DO.shopcategory('equipment'); });
    const shop = await p.evaluate(() => { const cards = [...document.querySelectorAll('#view .stock-item')], sel = document.querySelector('#view .stock-item .illustrated-card.selected');
      return { n: cards.length, cut: cards.filter(e => { const c = e.querySelector('.illustrated-card'), r = c.getBoundingClientRect(); return [...c.querySelectorAll('*')].some(x => x.getClientRects().length && x.getBoundingClientRect().bottom > r.bottom); }).map(e => e.innerText.slice(0, 30)),
        dash: cards.filter(e => /—/.test(e.innerText)).length, short: [...new Set(cards.map(e => e.querySelector('.inline-buy.one .btn:disabled small')?.textContent).filter(Boolean))],
        head: document.querySelector('#view .shop-task h2').textContent, name: sel.querySelector('b').textContent, again: [...document.querySelectorAll('#view .shop-task h3')].map(e => e.textContent), panel: document.querySelector('#view .shop-task .shop-action').innerText.replace(/\s+/g, ' ') }; });
    assert.ok(shop.n > 5 && !shop.cut.length, `every equipment card shows its last line ${at}: ${shop.cut}`);
    assert.ok(!shop.dash && shop.short.length && shop.short.every(t => /^(Needs|Get|Learn|Reach) /.test(t)), `a card that can't be bought says why ${at}: ${shop.short}`);
    assert.ok(shop.head === shop.name && !shop.again.includes(shop.name), `the panel is headed with the item's name, once ${at}: ${shop.head}`);
    assert.match(shop.panel, new RegExp('Needs .* Buy ' + shop.name, 'i'), `the panel's button names it with what is missing above ${at}`);
    await p.evaluate(() => { DQ.S.inv.ore_iron = 200; DQ.ui.render(true); });
    const buy = p.locator('#view .shop-task .shop-action [data-do="buy"]');
    assert.ok(await buy.isEnabled(), `with the ore in hand it can be bought ${at}`);
    const had = await p.evaluate(() => [DQ.S.coins, DQ.have(document.querySelector('#view .shop-task [data-do="buy"]').dataset.a)]); await buy.click();
    const now = await p.evaluate(() => [DQ.S.coins, DQ.have(document.querySelector('#view .shop-task [data-do="buy"]').dataset.a)]);
    assert.ok(now[0] < had[0] && now[1] === had[1] + 1, `and the button buys one ${at}`);

    /* the backpack and the rail */
    await p.evaluate(() => { DQ.go('character'); DQ.ui.render(true); });
    const pack = await p.evaluate(() => { const g = document.querySelector('#packgrid'), s = [...g.children].map(e => e.getBoundingClientRect()), box = g.closest('section').getBoundingClientRect(), eq = document.querySelector('#view .character-layout>.paper');
      return { free: Math.round((box.right - Math.max(...s.map(r => r.right))) / (DQ.zoom || 1)), w: Math.round(s[0].width / (DQ.zoom || 1)), eq: eq.scrollHeight - eq.clientHeight,
        rail: [...document.querySelectorAll('#skilldock .dk-n, #dock .dk-n')].filter(e => e.scrollWidth > e.clientWidth).map(e => e.textContent) }; });
    assert.ok(pack.free < 40 && pack.w >= 88, `the backpack's slots reach across its panel (${pack.free} px left, slots ${pack.w}) ${at}`);
    assert.ok(pack.eq <= 1, `the Equipment panel cuts nothing (${pack.eq}) ${at}`);
    assert.deepEqual(pack.rail, [], `no skill's name is cut in the rail ${at}`);

    /* the main button's words and a note's button */
    const main = {}; for (const pg of ['fishing', 'mining', 'woodcutting', 'thieving']) main[pg] = await p.evaluate(x => { DQ.go(x); DQ.ui.render(true); return document.querySelector('#view .task-primary').textContent; }, pg);
    for (const [k, t] of Object.entries(main)) assert.match(t, /^(Fish|Mine|Chop|Pickpocket) [a-z]/, `${k} writes the thing in small letters ${at}: ${t}`);
    assert.deepEqual(await p.evaluate(() => ['Mossbarrow stew', 'Cape buffalo', 'Mabel’s fish stew', 'Iron rock'].map(n => DQ.ui.actWords('Make', n)).concat(DQ.ui.actWords('Sail to', 'Gull Rock'), DQ.ui.actWords('', 'Shrimp'))),
      ['Make Mossbarrow stew', 'Make Cape buffalo', 'Make Mabel’s fish stew', 'Make iron rock', 'Sail to Gull Rock', 'Shrimp'], 'places and people keep their capital');
    const font = await p.evaluate(() => { const n = document.createElement('div'); n.id = 'notes'; n.innerHTML = '<div class="note"><button class="n-act">Open</button></div>'; const old = document.querySelector('#notes'); (old || document.body).append(old ? n.firstChild : n); const e = [...document.querySelectorAll('#notes .n-act')].pop(), f = getComputedStyle(e).fontFamily; (old ? e.closest('.note') : n).remove(); return f; });
    assert.match(font, /^"?Rubik/, `a note's button is in Rubik like the others ${at}: ${font}`);
    assert.deepEqual(errs, [], `no page errors ${at}`); await p.close();
  }
  await b.close(); console.log('tidy-pages: ok');
})().catch(e => { console.error(e); process.exit(1); });
