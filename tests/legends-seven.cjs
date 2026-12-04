/* Seven more legendary finds (owner, 4 Dec 2026; js/legends_seven.js): from level 80 each finished action is a 1 in
   2,000 chance, a visible count guarantees it by 2,500, it is found once, and the museum's Rare finds wing takes it. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(async () => { for (let i = 0; i < 12; i++) DQ.closeModal(); const Q = DQ, S = Q.S, D = Q.data, A = Q.pixelArt, out = { bad: [] };
      out.keys = D.LEGENDS7.map(x => x.key).join(); out.cfg = [D.LEGEND7.chance, D.LEGEND7.pity, D.LEGEND7.lvl].join();
      const wing = D.WINGS.find(w => w.id === 'rarefinds').entries().map(e => e.item), seen = new Map();
      for (const x of D.LEGENDS7) { const it = D.ITEMS[x.id]; if (!it || !it.desc) out.bad.push(x.id + ' item'); if (!wing.includes(x.id)) out.bad.push(x.id + ' not in the museum');
        const sp = A.itemSprite(x.id), px = sp && sp.render(); if (!px || px.filter(Boolean).length < 20) out.bad.push(x.id + ' art'); else { const k = px.join(','); if (seen.has(k)) out.bad.push(x.id + ' looks like ' + seen.get(k)); seen.set(k, x.id); }
        if (D.QUESTS.some(q => q.legendSkill === x.key)) out.bad.push(x.key + ' has a lead quest');
        for (const sk of x.skills) if (!(D.UNL[sk][80] || []).some(t => /legendary find/i.test(t))) out.bad.push(sk + ' level 80 does not announce it'); }
      /* closed below 80: nothing counts and nothing shows */
      Q.legend7Tick('melee'); out.early = Q.legend7Count('melee'); out.earlyChip = Q.ui.legend7Chip('melee');
      for (const k of Object.keys(S.xp)) S.xp[k] = D.XPF[85]; Q.fxDirty();
      /* never by luck here: the count alone, to the guarantee */
      const c0 = Q.chance; Q.chance = () => false;
      Q.legend7Tick('melee'); out.one = Q.legend7Count('melee');
      Q.forecasting = true; Q.legend7Tick('melee'); Q.forecasting = false; out.forecast = Q.legend7Count('melee');
      Q.depthState().legendCount.legend_melee = D.LEGEND7.pity - 1; Q.legend7Tick('melee'); out.pity = Q.have('legend_melee'); Q.legend7Tick('melee'); out.once = Q.have('legend_melee'); out.found = Q.legend7Found('melee');
      /* by luck: one roll at the chance, and the old fighter's needs both attributes */
      let asked = null; Q.chance = pr => { asked = pr; return true; }; Q.legend7Tick('veteran'); out.asked = asked; out.vet = Q.have('legend_veteran');
      Q.chance = c0;
      /* a real win counts for the weapon's skill */
      S.equip.weapon = 'iron_sword'; Q.fxDirty(); const n0 = Q.legend7Count('ranged'); for (const h of Q.killHooks) try { h(D.MON.rat || D.MONLIST[0]); } catch (e) {} out.rangedUntouched = Q.legend7Count('ranged') === n0;
      Q.go('melee'); Q.ui.render(true); await new Promise(res => setTimeout(res, 300));
      out.chips = [...document.querySelectorAll('#view .l7')].map(e => e.textContent).join('|');
      out.donate = Q.depthDonate('legend_melee'); out.uses = (Q.usesOf ? Q.usesOf('legend_veteran') : []).map(u => u.k).join();
      return out; });
    assert.deepEqual(r.bad, []);
    assert.equal(r.cfg, [1 / 2000, 2500, 80].join(), 'Muse’s numbers');
    for (const k of ['research', 'beastmastery', 'melee', 'ranged', 'magic', 'veteran']) assert.ok(r.keys.split(',').includes(k), k + ' has a legend');
    assert.equal(r.early, 0, 'nothing counts below level 80'); assert.equal(r.earlyChip, '', 'and nothing shows');
    assert.equal(r.one, 1, 'a finished action counts'); assert.equal(r.forecast, 1, 'never in a forecast');
    assert.equal(r.pity, 1, 'the 2,500th action hands it over'); assert.equal(r.once, 1, 'found once'); assert.ok(r.found);
    assert.equal(r.asked, 1 / 2000, 'one roll at 1 in 2,000'); assert.equal(r.vet, 1);
    assert.ok(r.rangedUntouched, 'a sword win does not count for Ranged');
    assert.match(r.chips, /Legend found/, 'the skill page shows it: ' + r.chips); assert.match(r.chips, /Old fighter’s legend found/);
    assert.equal(r.donate, true, 'the museum takes it'); assert.match(r.uses, /museum/);
    assert.deepEqual(errors, []); console.log('PASS seven legends');
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
