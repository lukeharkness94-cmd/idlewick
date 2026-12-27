/* Field guide links (owner, 6 Dec 2026: "in the field guide, on a chicken it still says 'fight it' and takes you to the
   combat even though a chicken isn't something to fight anymore. Run an audit of the field guide and check all the
   links take you to the right place"). Every entry's route goes to where that kind of thing is done, says what it does,
   and lands with the entry selected (scripts/audit-guide-links.cjs, three entries per topic followed); the chicken is
   checked end to end by clicking: its page offers Hunt chicken, never a fight or Get ready first, and Hunt this animal opens Hunting
   with the chicken selected and nothing started. An animal you have not caught stays ???. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { setup, audit } = require('../scripts/audit-guide-links.cjs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', e => errors.push(e.message));
    await setup(p);
    const r = await audit(p);
    assert.ok(r.n > 500 && r.topics.includes('creatures') && r.topics.includes('capture') && r.topics.includes('animal'), 'the audit sees every kind of topic');
    assert.deepEqual(r.bad.map(x => `${x.topic} ${x.key}: ${x.why.join('; ')}`), [], 'every field guide entry routes to the right place');

    /* the chicken, by clicking as a player would */
    await p.waitForTimeout(400);   /* anything the granted levels pop up (a welcome summary) is closed first */
    await p.evaluate(() => { const UI = DQ.ui; for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.go('bestiary'); UI.guideTopic = 'c:hunt'; UI.guideSel['c:hunt'] = 'chicken'; UI.render(true); });
    const page = p.locator('#view .guide-page .btnrow button');
    await page.first().waitFor();
    const pageLabels = (await page.allTextContents()).map(s => s.trim());
    assert.ok(pageLabels.includes('Hunt chicken'), `the chicken's page offers Hunt chicken (${pageLabels})`);
    assert.ok(!pageLabels.some(l => /Fight|Prepare/.test(l)), 'and no fight');
    await p.locator('#view .guide-page .btnrow button', { hasText: 'Read the full page' }).click();
    const full = p.locator('.modal button');
    await p.locator('.modal .fguide').waitFor();
    const fullLabels = (await full.allTextContents()).map(s => s.trim());
    assert.ok(fullLabels.includes('Hunt chicken') && !fullLabels.some(l => /^(Fight |Get ready first)/.test(l)), `the full page offers Hunt chicken, not a fight (${fullLabels})`);
    assert.ok(!/defeated|Defeat it/.test(await p.locator('.modal .ghead, .modal .gladder').first().textContent()), 'an animal is caught, not defeated');
    await p.locator('.modal button', { hasText: 'Hunt chicken' }).click();
    await p.waitForFunction(() => DQ.ui.view === 'hunting' && document.querySelector('#view [data-do="act"][data-a="hunt"][data-b="chicken"]'));
    const after = await p.evaluate(() => ({ act: DQ.act && DQ.act.kind, modal: !!document.querySelector('.modal'), choice: DQ.ui.taskChoice.hunting }));
    assert.equal(after.choice, 'chicken', 'Hunting opens with the chicken selected');
    assert.ok(!after.act, 'and nothing started');
    assert.equal(after.modal, false, 'the page closed');

    /* a creature keeps its fight */
    const fight = await p.evaluate(() => { const D = DQ.data, m = D.MONLIST.find(x => x.town === DQ.S.town && !x.hl && !x.boss && !x.mini); DQ.ui.openGuide(m.id);
      const l = [...document.querySelectorAll('.modal button')].map(x => x.textContent.trim()); DQ.closeModal(); return l; });
    assert.ok(fight.some(l => /^Fight /.test(l)) && fight.includes('Get ready first'), 'a creature in this town can still be fought from its page');

    /* an animal never caught is ??? in the album and on its page */
    const unk = await p.evaluate(() => { const D = DQ.data, id = D.HUNT_GROUND.find(x => !(DQ.S.beast.kills[x] > 0)), m = D.MON[id];
      const e = DQ.guideTopics().find(t => t.id === 'creatures').items().find(x => x.key === id); DQ.ui.openGuide(id);
      const h = document.querySelector('.modal .gtitle h3').textContent; DQ.closeModal(); return { name: e.name, h, real: m.name }; });
    assert.equal(unk.name, '???'); assert.equal(unk.h, '???');
    assert.deepEqual(errors, []);
    console.log(`guide-links: ${r.n} entries in ${r.topics.length} topics route to the right place (${r.followed} followed); the chicken is hunted, not fought`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
