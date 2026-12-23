/* The smaller faults of the 22 Dec 2026 programme, step 2, each checked once:
   1 the Field guide's region chips are real choices: the chosen one is blue and they stand as tall as the search beside them;
   2 layers: a world event's pill sits under the notes and every pop-up; a tooltip sits over pop-ups and under the big
     moments, which put it away as they open;
   3 a toast never covers a gold button (the shop's Buy at the bottom right);
   4 the desktop window cannot be made smaller than the layout holds: at that size nothing in the top bar, the page tabs
     or a page's gold buttons is cut off;
   5 the Ranch has no search box and its tags and food badge never cover the beast. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const { heroes } = require('./heroes-harness.cjs'), { compilePage, loadPage } = require('./page-harness.cjs');
const url = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
const main = fs.readFileSync(path.join(__dirname, '../desktop/main.cjs'), 'utf8'), MIN = [+main.match(/MIN_WIDTH=(\d+)/)[1] - 16, +main.match(/MIN_HEIGHT=(\d+)/)[1] - 40]; /* the page inside the window's frame */
const over = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;
(async () => {
  const Q = loadPage(compilePage()).ctx.DQ, save = heroes(Q).find(x => x.name === 'late').save;
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), errors = [];
  const open = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(s => { localStorage.setItem('idlewick.fine', '0'); if (!localStorage.getItem('dashboard-quest-save-v2')) { s.lastSeen = Date.now(); localStorage.setItem('dashboard-quest-save-v2', JSON.stringify(s)); } }, save);
    await p.goto(url); await p.locator('#t-cont').click(); await p.waitForFunction(() => DQ.started);
    await p.evaluate(() => { DQ.paused = true; DQ.S.settings.notify = false; DQ.S.tut.hidden = true; for (let i = 0; i < 12; i++) DQ.closeModal(); }); return p; };
  try {
    const p = await open(1920, 1080);
    /* 1 */
    const chips = await p.evaluate(() => { DQ.go('bestiary'); DQ.ui.DO.guidetopic('creatures'); DQ.ui.DO.guideregion('saltmere');
      const one = e => { const c = getComputedStyle(e); return { t: e.textContent, h: e.offsetHeight, on: e.getAttribute('aria-pressed') === 'true', bg: c.backgroundColor }; };
      return { chips: [...document.querySelectorAll('.gf-chip')].map(one), search: document.querySelector('.gf-search').offsetHeight }; });
    const on = chips.chips.filter(c => c.on), off = chips.chips.filter(c => !c.on);
    assert.deepEqual(on.map(c => c.t), ['Saltmere'], 'one region is chosen'); assert.equal(on[0].bg, 'rgb(169, 200, 226)', 'the chosen chip is steel blue');
    assert.ok(off.every(c => c.bg !== on[0].bg), 'and no other is'); assert.ok(chips.chips.every(c => c.h >= 36 && c.h <= chips.search + 2), 'chips stand as tall as the search: ' + JSON.stringify(chips));
    /* 2 */
    const z = await p.evaluate(() => { const of = (sel, cls) => { let e = document.querySelector(sel), made; if (!e) { e = made = document.createElement('div'); if (sel[0] === '#') e.id = sel.slice(1); e.className = cls || ''; document.body.append(e); } const v = +getComputedStyle(e).zIndex; made && made.remove(); return v; };
      return { world: of('#worldcard'), notes: of('#notes'), pop: of('.none', 'modal'), tip: of('#tip'), chest: of('.none', 'modal chest-moment'), unlock: of('.none', 'modal unlock-moment') }; });
    assert.ok(z.world < z.notes && z.notes < z.pop && z.pop < z.tip && z.tip < z.chest && z.tip < z.unlock, 'layers in order: ' + JSON.stringify(z));
    /* 3: a toast over the shop's Buy */
    await p.evaluate(() => { DQ.S.coins = 1e6; DQ.S.settings.notify = true; DQ.holdNotes = false; DQ.go('shop'); DQ.ui.render(true); }); await p.waitForTimeout(250);
    const toast = await p.evaluate(async () => {
      /* an earlier toast may still be up, or waiting, on a busy machine: let them all go first (23 Dec 2026) */
      const live = () => document.querySelector('#notes .note:not(.out)'), nap = ms => new Promise(r => setTimeout(r, ms));
      for (let clear = 0, i = 0; clear < 5 && i < 150; i++) { clear = live() ? 0 : clear + 1; await nap(200); }
      DQ.notify({ kind: 'warn', key: 'qr:toast', title: 'Quest ready', text: 'Return to Peg', icon: 'star', page: 'quests-x' }); for (let i = 0; i < 80 && !live(); i++) await nap(100); await nap(1200);
      /* placed again and again it stays put (under reduced motion it used to be measured mid-glide and swap places) */
      window._spots = []; for (let i = 0; i < 4; i++) { DQ.placeNotes(); await new Promise(r => setTimeout(r, 60)); _spots.push(Math.round(document.querySelector('#notes .note:not(.out)').getBoundingClientRect().top)); }
      const box = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, x: (e.textContent || '').trim().slice(0, 30) }; };
      return { note: [...document.querySelectorAll('#notes .note:not(.out)')].map(box)[0], gold: [...document.querySelectorAll('#view [data-ui-role="commit"]')].filter(e => e.offsetHeight).map(box) }; });
    assert.ok(toast.note, 'the toast shows'); assert.ok(toast.gold.length, 'the shop has a gold button');
    assert.deepEqual(toast.gold.filter(g => over(g, toast.note)).map(g => g.x), [], 'no gold button is under the toast'); assert.ok(toast.note.t > 0, 'and it stays on the page');
    assert.equal(new Set(await p.evaluate(() => _spots)).size, 1, 'the toast stays where it was put');
    /* 5: the Ranch */
    const ranch = await p.evaluate(async () => { const S = DQ.S; S.settings.notify = false; for (const id of ['bond_wolf', 'bond_boar', 'biscuit']) if (!S.pets.owned[id]) DQ.awardPet(id, { hatched: true }); DQ.closeModal(); DQ.S.unlocked.beastmastery = true; S.inv.bread = 40; DQ.setPet('bond_wolf'); DQ.ui.beastMode = 'beasts'; DQ.go('beastmastery'); DQ.ui.render(true); for (let i = 0; i < 6; i++) DQ.closeModal(); await new Promise(r => setTimeout(r, 200));
      const box = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, x: e.className }; };
      return { search: !!document.querySelector('#view .activity-search, #view input[type=search]'), pens: [...document.querySelectorAll('#view .pen:not(.empty)')].map(e => ({ beast: box(e.querySelector('.pen-beast')), tags: [...e.querySelectorAll('.pen-flag,.pen-bond,.pen-bowl')].map(box) })) }; });
    assert.ok(!ranch.search, 'no search box over two to four cards'); assert.ok(ranch.pens.length >= 3 && ranch.pens.some(x => x.tags.some(t => /pen-flag/.test(t.x))), 'beasts in their pens, one flagged');
    for (const pen of ranch.pens) { assert.deepEqual(pen.tags.filter(t => over(t, pen.beast)).map(t => t.x), [], 'no tag over the beast'); for (const s of pen.tags) for (const t of pen.tags) if (s !== t) assert.ok(!over(s, t), `${s.x} over ${t.x}`); }
    await p.close();
    /* 4: the smallest desktop window */
    const q = await open(...MIN), cut = await q.evaluate(async () => { const bad = [];
      for (const page of ['overview', 'quests', 'projects', 'shop', 'hero', 'bestiary', 'museum', 'fishing', 'smithing', 'combat', 'research', 'beastmastery', 'sailing', 'farming']) { DQ.go(page); DQ.ui.render(true); await new Promise(r => setTimeout(r, 60)); for (let i = 0; i < 4; i++) DQ.closeModal();
        for (const e of document.querySelectorAll('#hud button,#pagebar button,#quest-strip button,#view [data-ui-role="commit"]')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; let scroll = false; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowY)) scroll = true;
          if (r.left < -1 || r.right > innerWidth + 1 || (!scroll && r.bottom > innerHeight + 1)) bad.push(`${page}: ${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)}`); } }
      return bad; });
    assert.deepEqual(cut, [], `nothing you act on is cut off at ${MIN.join(' x ')}`);
    assert.deepEqual(errors, []); console.log(`small-faults: ok (chips, layers, toasts, the Ranch, the ${MIN.join(' x ')} window)`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
