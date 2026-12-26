/* What a small change costs the browser (26 Dec 2026, review stage 3). One stylesheet rule of the wrong shape made every
   spark, badge and number restyle the whole page, and every finished item at a bench drew its page again. Checks: no
   stylesheet rule whose :has() can reach every element; js/page_marks.js marks what those rules used to look for; a finished
   item changes its counts in place, and the page then reads as a fresh one would. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), css = path.join(root, 'css');
let bad = [];
for (const f of fs.readdirSync(css).filter(f => f.endsWith('.css'))) {
  const text = fs.readFileSync(path.join(css, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of text.matchAll(/([^{};]*:has\([^{}]*)\{/g)) for (const sel of m[1].split(/,(?![^(]*\))/)) {
    const after = sel.slice(sel.lastIndexOf(':has(')).replace(/^:has\((?:[^()]|\([^()]*\))*\)+/, '');
    if (/[>\s+~]\*\s*$|[>\s+~]:not\([^)]*\)\s*$|>\*\)\s*$/.test(after) || /\[class\*=/.test(after)) bad.push(f + ': ' + sel.trim().slice(0, 140)); } }
assert.deepStrictEqual(bad, [], 'a :has() rule that ends in "everything" restyles the whole page on any change: mark the page in js/page_marks.js instead');
console.log('no :has() rule reaches every element');
let playwright; try { playwright = require('playwright'); } catch (e) { playwright = require('playwright-core'); }
(async () => {
  const b = await playwright.chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html');
  await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => window.DQ && DQ.started);
  await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; S.settings.notify = false; S.tut.hidden = true; Q.closeModal(); for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[40]; } for (const t of D.TOWNS.slice(0, 4)) S.towns[t.id] = { visited: true, boss: true }; }); /* a busy hero: a pinned restoration, quests under way and a note on the board touch these pages too */ await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; S.pinnedProject = Object.values(D.PROJECTS).find(x => x.town === D.TOWNS[0].id && x.cost && Object.keys(x.cost).some(k => /bar_bronze|bronze/.test(k)))?.id || Object.keys(D.PROJECTS)[0]; for (const q of D.QUESTS.slice(0, 12)) try { Q.acceptQuest && Q.acceptQuest(q.id); } catch (e) {} for (let i = 0; i < 9; i++) Q.closeModal(); });
  for (const [page, want] of Object.entries({ shop: ['shop-shell', 'visual-shop'], research: [], combat: ['combat-dashboard'], map: ['mapw'], cooking: [] })) {
    const got = await p.evaluate(async page => { DQ.go(page); await new Promise(r => setTimeout(r, 250)); const v = document.querySelector('#view'); return { has: (v.dataset.has || '').split(' '), real: { 'shop-shell': !!v.querySelector(':scope > .shop-shell'), 'visual-shop': !!v.querySelector(':scope > .visual-shop'), 'combat-dashboard': !!v.querySelector(':scope > .combat-dashboard'), mapw: !!v.querySelector(':scope > .mapw'), 'scholarship-grid': !!v.querySelector(':scope > .scholarship-grid') } }; }, page);
    for (const [k, on] of Object.entries(got.real)) assert.strictEqual(got.has.includes(k), on, `${page}: the mark for ${k} says what is there`);
  }
  console.log('the page is marked with what it holds');
  for (const [page, pick] of [['cooking', 'cook_shrimp'], ['smithing', 'ore_copper'], ['crafting', 'cowhide']]) {
    const r = await p.evaluate(async ([page, pick]) => {
      const Q = DQ, D = Q.data, S = Q.S, U = Q.ui, sleep = ms => new Promise(r => setTimeout(r, ms));
      Q.stopAct(true); const rec = D.RECIPES[pick] || Object.values(D.RECIPES).filter(r => r.skill === page && !r.once && r.in[pick]).sort((a, b) => a.lvl - b.lvl)[0];
      for (const [id, n] of Object.entries(rec.in)) { delete S.bank[id]; S.inv[id] = 0; Q.give(id, n * 40); } Q.give(Object.keys(rec.out)[0], 1);
      U.taskChoice[page] = rec.id; Q.startAct('recipe', rec.id, { quiet: true }); Q.go(page); await sleep(700); U.render(false);
      let draws = 0; const r0 = U.render, n0 = U.countPatches || 0; U.render = (...a) => { draws++; return r0(...a); };
      for (let i = 0; i < 4; i++) { for (const [id, n] of Object.entries(rec.in)) Q.take ? Q.take(id, n) : (S.inv[id] -= n); Q.give(Object.keys(rec.out)[0], 1); (S.mast = S.mast || {})['recipe:' + rec.id] = (S.mast['recipe:' + rec.id] || 0) + 1; Q.invDirty = true; Q.emit('ui'); await sleep(180); }
      Q.paused = true; Q.invDirty = true; Q.emit('ui'); await sleep(200); U.render = r0; /* the running task may have finished one of its own */ const words = () => { const o = []; const w = document.createTreeWalker(document.querySelector('#view'), NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (n.nodeValue.trim() && !n.parentElement.closest('.activity-scene,.log,svg')) o.push(n.nodeValue.trim()); for (const e of document.querySelectorAll('#view [data-tip^="text:"]')) o.push(e.dataset.tip); for (const e of document.querySelectorAll('#view .mast-line i, #view .study-bar')) o.push('bar ' + e.style.cssText); return o.sort(); };
      U.upd(); await sleep(900); const a = words(); r0(false); U.upd(); Q.emit('ui'); await sleep(900); const b = words(); Q.paused = false;
      return { id: rec.id, draws, patched: (U.countPatches || 0) - n0, gone: a.filter(x => !b.includes(x)).slice(0, 6), fresh: b.filter(x => !a.includes(x)).slice(0, 6) };
    }, [page, pick]);
    console.log(page, JSON.stringify(r));
    assert(r.patched >= 2, `${page}: a finished item changes its counts in place`); assert(r.draws <= 2, `${page}: and does not draw the page again (${r.draws})`);
    assert.deepStrictEqual([r.gone, r.fresh], [[], []], `${page}: the page reads as a fresh one`);
  }
  assert.deepStrictEqual(errs, []); await b.close(); console.log('style-cost ok');
})().catch(e => { console.error(e); process.exit(1); });
