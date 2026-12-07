/* The Wanted board (owner, 7 Dec 2026; js/wanted.js): two warrants per fight area, pinned in order, one at a time. A
   warrant counts wins against its creature from when it is taken (S.beast.kills), with any weapon; handing it in pays
   its coins and stamps the area, atomically; dropping loses the count; nothing happens in a forecast; a bad save entry
   is dropped. The strip sits under the fight areas, the wanted creature wears a tag and the foe card shows the tally.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/wanted.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      S.tut.prepareCombat = false;
      const areas = Object.values(D.AREAS).flat().filter(a => !/:(hunt|farm)$/.test(a.id));
      out.everyArea = areas.every(a => { const w = D.WARRANTS.filter(x => x.area === a.id); return w.length >= 1 && w.length <= 2; });
      out.oneEach = new Set(D.WARRANTS.map(w => w.mon)).size === D.WARRANTS.length;
      out.sane = D.WARRANTS.every(w => D.MON[w.mon] && !D.MON[w.mon].boss && !D.MON[w.mon].mini && w.n >= 10 && w.n <= 25 && w.coins >= 200 && typeof DQ.warrantLine(w) === 'string');
      out.closedEarly = !DQ.wantedOpen() && !DQ.warrantOffer();
      S.xp.melee = D.XPF[8]; S.xp.hp = D.XPF[8]; S.coins = 0;
      const w = DQ.warrantOffer(); out.firstHere = !!w && w.town === 'willowbrook' && w.tier === 0;
      out.secondWaits = !DQ.warrantAvailable(DQ.warrant(`${w.area}:1`));
      S.beast.kills[w.mon] = 4;
      DQ.forecasting = true; out.noForecastTake = DQ.takeWarrant(w.id) === false && !S.wanted.cur; DQ.forecasting = false;
      out.took = DQ.takeWarrant(w.id) && DQ.warrantProgress().got === 0;
      out.noSecond = DQ.takeWarrant(`${w.area}:1`) === false;
      S.beast.kills[w.mon] += 3; out.counts = DQ.warrantProgress().got === 3;
      out.notYet = DQ.handInWarrant() === false && S.coins === 0;
      DQ.go('combat'); DQ.ui.render(true);
      out.strip = !!document.querySelector('#view .wanted-strip') && /3 \/ /.test(document.querySelector('#view .wanted-strip').innerText);
      out.tag = !!document.querySelector('#view .wt-tag'); out.stamps = document.querySelectorAll('#view .wt-stamps').length >= 2;
      out.dropped = DQ.dropWarrant() && !S.wanted.cur; DQ.takeWarrant(w.id); out.recount = DQ.warrantProgress().got === 0;
      S.beast.kills[w.mon] += w.n + 3; out.capped = DQ.warrantProgress().got === w.n;
      DQ.forecasting = true; out.noForecastPay = DQ.handInWarrant() === false; DQ.forecasting = false;
      const paid = DQ.handInWarrant(); out.paid = !!paid && S.coins === w.coins && DQ.warrantDone(w.id) && !S.wanted.cur;
      out.again = DQ.takeWarrant(w.id) === false;
      out.secondOpens = DQ.warrantAvailable(DQ.warrant(`${w.area}:1`)) || DQ.combatLvl() < D.MON[DQ.warrant(`${w.area}:1`).mon].cl - 3;
      out.stamped = DQ.areaStamps(w.area)[0] === true;
      /* a failed save rolls the hand-in back */
      const w2 = D.WARRANTS.find(x => x.id !== w.id && DQ.warrantAvailable(x)); if (w2) { DQ.takeWarrant(w2.id); S.beast.kills[w2.mon] = (S.beast.kills[w2.mon] || 0) + w2.n; const sv = DQ.save, c0 = S.coins; DQ.save = () => false;
        out.rollback = DQ.handInWarrant() === false && S.coins === c0 && !DQ.warrantDone(w2.id) && S.wanted.cur && S.wanted.cur.id === w2.id; DQ.save = sv; } else out.rollback = true;
      const st = JSON.parse(JSON.stringify(S)); st.wanted = { cur: { id: 'nowhere:0', base: 1 }, done: { [w.id]: 5, 'gone:1': 3 } }; for (const f of DQ.saveChecks) f(st);
      out.cleaned = JSON.stringify(st.wanted) === JSON.stringify({ cur: null, done: { [w.id]: 5 } });
      return out; });
    /* style bounties (js/depth.js): Melee, Ranged and Magic count only wins with their weapon, on their own page's tab */
    const sb = await p.evaluate(() => { const S = DQ.S, D = DQ.data, out = {}; for (const k of ['melee', 'ranged', 'magic', 'hitpoints', 'defence']) S.xp[k] = D.XPF[62];
      for (const q of D.QUESTS.filter(q => q.town === 'willowbrook').slice(0, 3)) S.q[q.id] = { s: 'done' }; S.beast.kills.rat = (S.beast.kills.rat || 0) + 3;
      const o = DQ.depthOrder('melee'); out.order = !!o && o.type === 'kill';
      const m = D.MON[o.mon], style = DQ.weaponStyle(), hook = mm => { for (const h of DQ.killHooks) h(mm); };
      hook(m); out.ownStyle = DQ.depthOrderProgress(style, DQ.depthOrder(style)) >= 0; out.counted = DQ.styleWinsFor(style, m.id) === 1;
      const other = ['melee', 'ranged', 'magic'].find(x => x !== style); out.otherNot = DQ.styleWinsFor(other, m.id) === 0;
      DQ.go(style === 'magic' ? 'magic' : style); DQ.ui.render(true);
      out.tab = style === 'magic' ? [...document.querySelectorAll('.magic-tabs .tab')].some(t => /Bounties/.test(t.textContent)) : !!document.querySelector('[data-do=styletab][data-b=bounty]');
      out.notInHeader = !document.querySelector('.dp-cx') || !/Melee|Ranged|Magic/.test(DQ.ui.depthBountiesHtml());
      out.panel = /Only wins with/.test(DQ.ui.styleBountyPanel(style));
      return out; });
    for (const [k, v] of Object.entries(sb)) assert.ok(v, 'style bounty: ' + k);
    for (const [k, v] of Object.entries(r)) assert.ok(v, k);
    assert.deepEqual(errors, []);
    console.log(`PASS wanted board: ${Object.keys(r).length} checks; style bounties: ${Object.keys(sb).length} checks`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
