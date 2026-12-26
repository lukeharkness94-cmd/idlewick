/* One look on every page (owner, 22 Dec 2026, second polish sweep step 2: "Match other pages", "All slate, boss red",
   "Readable guides and cards"): on each page's first tab the panels are the shared desk, headings over 20 px are in the
   pixel face and every ribbon is slate blue; pop-up titles are slate too, red only on a boss card; achievements and
   first-use guides are light cards in dark ink.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/look-match.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (let i = 0; i < 12; i++) DQ.closeModal(); S.tut.hidden = true; S.settings.notify = false;
      for (const k of Object.keys(S.xp)) S.xp[k] = D.XPF[45]; for (const k of Object.keys(S.unlocked)) S.unlocked[k] = true; for (const t of ['mossbarrow', 'saltmere']) if (S.towns[t]) S.towns[t].unlocked = true;
      S.coins = 20000; S.inv.bread = 10; S.inv.raw_shrimp = 20; });
    const SLATE = 'rgb(62, 90, 115)', RED = 'rgb(142, 44, 36)', bad = [], pages = await p.evaluate(() => Object.keys(DQ.ui.V));
    for (const page of pages) {
      await p.evaluate(x => { DQ.act = null; DQ.go(x); DQ.ui.render(true); }, page); await p.waitForTimeout(60);
      for (const x of await p.evaluate(slate => { const out = [], clear = 'rgba(0, 0, 0, 0)', desk = getComputedStyle(document.documentElement).getPropertyValue('--panel').trim();
        const probe = document.createElement('i'); probe.style.color = desk; document.body.append(probe); const DESK = getComputedStyle(probe).color; probe.remove();
        for (const h of document.querySelectorAll('#view h1,#view h2,#view h3,#view .cx-title>b')) { if (!h.getClientRects().length) continue; const s = getComputedStyle(h), name = h.textContent.trim().slice(0, 30);
          if (parseFloat(s.fontSize) > 20 && !/Jersey/.test(s.fontFamily.split(',')[0])) out.push(`${name}: ${s.fontFamily.split(',')[0]} ${s.fontSize}`);
          if (s.backgroundColor !== clear && s.backgroundColor !== slate) out.push(`${name}: ribbon ${s.backgroundColor}`); }
        for (const e of document.querySelectorAll('#view .panel:not(.panel .panel):not(.arena):not(.farm-work),#view .lr-cats')) { const s = getComputedStyle(e); if (e.getBoundingClientRect().height > 120 && s.backgroundColor !== DESK && !e.closest('.encounter-arena')) out.push(`.${e.className}: ${s.backgroundColor}`); }
        return out; }, SLATE)) bad.push(page + ' · ' + x);
    }
    assert.deepEqual(bad, [], 'every page shares the desk, the heading face and the slate ribbon');

    const title = () => p.evaluate(() => { const h = document.querySelector('.modal .m-card>h2'); return h && getComputedStyle(h).backgroundColor; });
    for (const page of ['overview', 'mining', 'quests', 'combat', 'village']) { const c = await p.evaluate(x => { DQ.go(x); DQ.modal({ title: 'A title', body: '<p>Words</p>' }); return 1; }, page) && await title(); await p.evaluate(() => DQ.closeModal()); assert.equal(c, SLATE, page + ': a pop-up title is slate'); }
    await p.evaluate(() => { const card = '<section class="panel bosscard"><h2>Grubnash</h2></section>'; DQ.modal({ title: 'Boss', body: card }); }); assert.equal(await title(), RED, 'a boss card is red'); await p.evaluate(() => DQ.closeModal());

    /* light cards, dark ink */
    const light = await p.evaluate(() => { DQ.S.ach.die_1 = 1; DQ.go('achievements'); DQ.ui.render(true); const lum = c => { const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number); return a < 1 ? 0 : (r + g + b) / 3; };
      const a = document.querySelector('#view .feat.got'), s = getComputedStyle(a); const g = document.createElement('div'); g.className = 'dp-guide'; g.textContent = 'x'; document.querySelector('#view').append(g); const gs = getComputedStyle(g), out = { ach: lum(s.backgroundColor), op: s.opacity, ink: lum(getComputedStyle(a.querySelector('small')).color), guide: lum(gs.backgroundColor), gink: lum(gs.color) }; g.remove(); return out; });
    assert.ok(light.ach > 220 && light.op === '1' && light.ink < 110, 'a feat you have done is a light card: ' + JSON.stringify(light));
    assert.ok(light.guide > 220 && light.gink < 80, 'first-use guides are light cards: ' + JSON.stringify(light));
    assert.deepEqual(errors, []);
    console.log(`PASS one look: ${pages.length} pages share the desk, the heading face and the slate ribbon; pop-ups slate, boss cards red; achievements and guides are light cards`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
