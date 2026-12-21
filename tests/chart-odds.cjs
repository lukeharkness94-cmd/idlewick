/* Field charts raise curio odds (polish sweep decision 27; owner, 21 Dec 2026: "Charts raise curio odds", "After 300
   observations there"; js/depth.js D.CHART_ODDS): once a town's observations reach 300, every rare thing at a spot in that
   town turns up twice as often, other towns are untouched, the guarantee is unchanged, the museum's odds say so, and the
   Observations detail shows the count, then the doubling. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S, out = {}; Q.paused = true; for (let i = 0; i < 12; i++) Q.closeModal();
      for (const k of Object.keys(D.SK)) { S.xp[k] = D.XPF[60]; if (S.unlocked) S.unlocked[k] = true; } S.towns.saltmere = { visited: true }; S.towns.willowbrook.boss = true; S.towns.mossbarrow = { visited: true, boss: true };
      const salt = Object.values(D.NODES.fish).find(n => n.town === 'saltmere'), home = Object.values(D.NODES.fish).find(n => n.town === 'willowbrook');
      const k1 = 'fish:' + salt.id, k2 = 'fish:' + home.id, sv = 'survey:saltmere';
      out.before = [Q.depthRareMult('fishing', k1), Q.depthRareMult('fishing', k2), Q.depthRareMult('exploration', sv)];
      const html0 = Q.ui.depthBlock ? Q.ui.depthBlock('exploration', sv) : ''; out.countChip = /Chart: <b class="mono">0 \/ 300<\/b>/.test(html0); out.html0 = html0.slice(0, 600);
      S.mast = S.mast || {}; S.mast['recipe:observe_saltmere'] = 299; out.at299 = Q.chartOn('saltmere');
      S.mast['recipe:observe_saltmere'] = 300; out.at300 = Q.chartOn('saltmere');
      out.after = [Q.depthRareMult('fishing', k1), Q.depthRareMult('fishing', k2), Q.depthRareMult('exploration', sv)];
      const html1 = Q.ui.depthBlock ? Q.ui.depthBlock('exploration', sv) : ''; out.onChip = /rare finds ×2/.test(html1);
      const rid = Q.depthRareOf(k1); out.museum = Q.depthRareInfo(rid).chance === D.DEPTH_RARE_CHANCE * 2 && Q.depthRareInfo(rid).pity === D.DEPTH_RARE_GUARANTEE;
      out.homeMuseum = Q.depthRareInfo(Q.depthRareOf(k2)).chance === D.DEPTH_RARE_CHANCE;
      return out; });
    assert.deepEqual(r.before.map(x => x > 0), [true, true, true]);
    assert.ok(r.countChip, 'the Observations detail shows 0 / 300: ' + r.html0);
    assert.equal(r.at299, false); assert.equal(r.at300, true, 'on at 300 observations');
    assert.equal(r.after[0], r.before[0] * 2, 'a Saltmere fishing spot doubles'); assert.equal(r.after[1], r.before[1], 'Willowbrook is untouched');
    assert.equal(r.after[2], r.before[2] * 2, 'the survey walk itself doubles'); assert.ok(r.onChip, 'the chip says rare finds ×2');
    assert.ok(r.museum && r.homeMuseum, 'the museum shows the doubled chance, the guarantee unchanged');
    assert.deepEqual(errors, []); console.log('PASS chart odds');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
