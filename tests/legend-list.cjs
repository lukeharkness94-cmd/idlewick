/* The skills' legends are listed (owner, 4 Dec 2026): every legend has an entry, ??? until found, its count toward the
   certain find while it is open and its level before that; Welcome Back says what time away did. Since 21 Dec 2026
   (polish sweep decision 24) the list is the Museum's Lucky finds wing, the odds in its side card. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, S = Q.S, D = Q.data, out = {};
      const rows = () => { const w = D.WINGS.find(x => x.id === 'rarefinds'); return w.entries().filter(e => D.DEPTH_RARE[e.item].legend).map(e => { Q.ui.museumSel = e.key; const d = document.createElement('div'); d.innerHTML = Q.ui.V.museum(); return { id: e.item, t: (d.querySelector('.mu-card h2').textContent + ' ' + d.querySelector('.mu-card').textContent) }; }); };
      const all = Q.depthLegendList().length + D.LEGENDS7.length; let x = rows(); out.count = x.length === all; out.n = x.length;
      out.freshNamed = x.filter(y => !/\?\?\?/.test(y.t)).length; out.freshLv = x.every(y => /Lv \d+/.test(y.t));
      for (const k of Object.keys(D.SK)) { if (S.unlocked) S.unlocked[k] = true; S.xp[k] = D.XPF[95]; } Q.fxDirty && Q.fxDirty();
      const z = Q.depthState(); z.legendCount = z.legendCount || {}; z.legendCount.legend_fishing = 1240; z.found.legend_mining = { t: 1, town: 'willowbrook' };
      x = rows(); const fish = x.find(y => y.id === 'legend_fishing'), mine = x.find(y => y.id === 'legend_mining');
      out.fish = fish.t; out.mine = mine.t; out.mineName = D.ITEMS.legend_mining.name;
      /* time away: a count that moved and a find are both said, a forecast records neither */
      Q.sim = Q.sim || {}; const on0 = Q.sim.on; Q.sim.on = true; delete Q.sim.legends;
      Q.depthAwayLegend('legend_fishing', 'fishing'); Q.depthAwayLegend('legend_fishing', 'fishing'); Q.depthAwayLegend('legend_melee', 'melee', 'A wrap');
      Q.forecasting = true; Q.depthAwayLegend('legend_fishing', 'fishing'); Q.forecasting = false;
      const sum = { items: {}, xp: {}, levels: {}, kills: 0, coins: 0, acts: [], log: [], legends: Q.sim.legends }; Q.sim.on = on0; out.n2 = sum.legends.legend_fishing.n;
      const d = document.createElement('div'); d.innerHTML = Q.ui.welcomeBody(sum, 3600e3); out.wb = [...d.querySelectorAll('.wb-legend')].map(e => e.textContent).join(' | ');
      return out; });
    assert.ok(r.count && r.n >= 20, 'every legend has a row: ' + r.n);
    assert.equal(r.freshNamed, 0, 'none is named before it is found'); assert.ok(r.freshLv, 'a closed one shows its level');
    assert.match(r.fish, /\?\?\?/); assert.match(r.fish, /0\.05% chance per try · certain by 2,500/); assert.match(r.fish, /1,240/);
    assert.ok(r.mine.includes(r.mineName) && /Found/.test(r.mine), 'a found legend is named: ' + r.mine);
    assert.equal(r.n2, 2, 'a forecast counts nothing');
    assert.match(r.wb, /Fishing’s legendary find: 2 more tries while you were away, 1,240 of 2,500/); assert.match(r.wb, /A legendary find while you were away: A wrap/);
    assert.deepEqual(errors, []); console.log('PASS legend list');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
