/* Field guide chapters and sections (owner, 7 Dec 2026; docs/field-guide-plan.md): the rail lists chapters only; every
   creature has a family row and every entry of every chapter lands in exactly one listed section; chapters and sections
   count things met and entries filled; the undiscovered fold into one row led by what you can meet now; region chips,
   Near completion, Undiscovered and search narrow a chapter and Clear resets it; search never matches a name you have
   not met; Next up holds at most five things you can do now; old links that named a town still land on its creatures. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    /* a fresh hero: no chapter reads in hundreds of nothing */
    const fresh = await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.go('bestiary'); DQ.ui.DO.guidetopic('recipe:cooking');
      return { rail: [...document.querySelectorAll('#view .guide-index .gi em')].map(e => e.textContent), count: document.querySelector('#view .ga-count').textContent }; });
    assert.ok(fresh.rail.every(t => /^\d+\/\d+$/.test(t) && +t.split('/')[1] < 200), 'the rail counts things, not entries: ' + fresh.rail);
    /* the counts cover only what a hero can reach (owner, 19 Dec 2026): a fresh cook counts the few recipes open to them */
    const fc = fresh.count.match(/of (\d+) met · \d+ of (\d+) entries/);
    assert.ok(fc && +fc[1] > 0 && +fc[1] < 15 && +fc[2] === +fc[1] * 5, 'a chapter shows both counts, for what is in reach: ' + fresh.count);
    const r = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S, SEC = Q.GUIDE_SECTIONS;
      for (const s of D.SKILLS) { S.unlocked[s.id] = true; S.xp[s.id] = D.XPF[60]; } for (const t of D.TOWNS) { S.towns[t.id] = S.towns[t.id] || {}; S.towns[t.id].visited = true; }
      const noRow = D.MONLIST.filter(m => !m.tower && !SEC.FAM[m.id]).map(m => m.id);
      const T = Q.guideTopics(), stray = [], dup = [];
      for (const t of T) { const it = t.items(), order = SEC.order(t.id, [...new Set(it.map(e => e.sec))]); const keys = new Set();
        for (const e of it) { if (!e.sec || !order.includes(e.sec)) stray.push(t.id + ':' + e.key); if (keys.has(e.key)) dup.push(t.id + ':' + e.key); keys.add(e.key); } }
      const fam = {}; for (const m of D.MONLIST.filter(m => !m.tower)) { const f = SEC.creature(m); fam[f] = (fam[f] || 0) + 1; }
      return { noRow, stray, dup, topics: T.map(t => t.id), fam, creatures: T[0].items().length }; });
    assert.deepEqual(r.noRow, [], 'every creature has a family row');
    assert.deepEqual(r.stray, [], 'every entry is in a listed section');
    assert.deepEqual(r.dup, [], 'and only once');
    assert.equal(r.topics[0], 'creatures'); assert.ok(!r.topics.some(t => t.startsWith('c:')), 'no town is a chapter');
    assert.ok(Object.values(r.fam).every(n => n >= 4), 'no family under four: ' + JSON.stringify(r.fam));
    /* the creatures chapter: chips, a collapsed row, the filters */
    const c = await p.evaluate(() => { const Q = DQ, S = Q.S, D = Q.data; S.beast.kills.rat = 30; S.beast.kills.goblin = 3; Q.ui.DO.guidetopic('creatures');
      const chips = [...document.querySelectorAll('#view .gf-regions .gf-chip')].map(b => b.textContent);
      const more = document.querySelector('#view .gs-more'); const before = document.querySelectorAll('#view .gt').length; Q.ui.DO.guidemore(more.dataset.a); const after = document.querySelectorAll('#view .gt').length;
      Q.ui.DO.guideregion('willowbrook'); const wb = [...document.querySelectorAll('#view .gt')].map(e => e.dataset.a), line = document.querySelector('#view .ga-count').textContent;
      Q.ui.DO.guidefilt('near'); const near = [...document.querySelectorAll('#view .gt')].map(e => e.dataset.a); const clear = !!document.querySelector('#view .gf-clear');
      Q.ui.DO.guideclear(); const cleared = !document.querySelector('#view .gf-clear') && !Object.keys(S.settings.guideFilter.creatures || {}).length;
      Q.ui.guideQ.creatures = 'goblin'; Q.ui.render(false); const goblin = [...document.querySelectorAll('#view .gt')].map(e => e.dataset.a);
      const unmet = D.MONLIST.find(m => m.town === 'saltmere' && !m.tower && !S.beast.kills[m.id]); Q.ui.guideQ.creatures = unmet.name.slice(0, 5).toLowerCase(); Q.ui.render(false);
      const leak = [...document.querySelectorAll('#view .gt')].map(e => e.dataset.a).includes(unmet.id); Q.ui.guideQ.creatures = ''; Q.ui.render(false);
      const next = [...document.querySelectorAll('#view .guide-next .gn')].map(e => e.dataset.a);
      return { chips, before, after, wb, wbAll: wb.every(id => D.MON[id].town === 'willowbrook'), line, near, clear, cleared, goblin, leak, next }; });
    assert.ok(c.chips.includes('All') && c.chips.includes('Willowbrook') && c.chips.includes('Hunting ground'), 'region chips: ' + c.chips);
    assert.ok(c.after > c.before, 'a still-to-discover row opens');
    assert.ok(c.wb.length && c.wbAll, 'a region chip narrows to its creatures');
    assert.match(c.line, /^Willowbrook · \d+ of \d+ met · \d+ of \d+ entries/, 'and counts that region: ' + c.line);
    assert.ok(c.clear && c.cleared, 'Clear resets the chapter in one click');
    assert.deepEqual(c.goblin, ['goblin'], 'search finds the goblin you have met and nothing unmet');
    assert.ok(!c.leak, 'search never matches a name you have not met');
    assert.ok(c.next.length >= 1 && c.next.length <= 5, 'Next up holds at most five: ' + c.next);
    /* an old link that named a town lands on its creatures */
    const old = await p.evaluate(() => { DQ.ui.guideTopic = 'c:mossbarrow'; DQ.ui.render(false); return [DQ.ui.guideTopic, DQ.S.settings.guideFilter.creatures.region]; });
    assert.deepEqual(old, ['creatures', 'mossbarrow']);
    assert.deepEqual(errors, []);
    console.log('guide-sections: chapters, families, counts, collapsed rows, filters, search and Next up');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
