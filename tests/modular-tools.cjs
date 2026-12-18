/* Modular axes and pickaxes (owner, 18 Dec 2026, Step 6; js/modular_tools.js, js/forge.js):
   1  a handle gives one extra ordinary log or ore every N successful actions (oak 10 ... elder 5, the basic none), the
      action that completes the count supplies it, with no XP, stats or rolls of its own
   2  the checkpoint: make an axe at the forge, fit oak, oil it, upgrade the head; the handle, the oil and the count stay
   3  the oil is applied once and makes the count 20% shorter (oak 10 -> 8); a second oiling is refused
   4  a pickaxe refit, then the same work live (small steps) and away (one jump) gives the same extra ore
   5  a top-tier refit; going back to the basic handle is free; a swap never shortens the count to a free extra
   6  the shop's head-only commission: metal and the 25% labour fee, the handle kept, a double click charged once;
      the forge's own head costs the metal only and the page says what it saves
   7  an old save with no kit loads; a bad kit is cleaned; missing materials and a failed save change nothing
   8  rods and gloves are untouched; the skill page shows "Extra log in N chops"
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/modular-tools.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => {
      const S = () => DQ.S, D = DQ.data, UI = DQ.ui, out = {}; DQ.paused = true; S().tut.hidden = true; S().settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const wait = ms => new Promise(r => setTimeout(r, ms)), adv = ms => DQ.advanceTime(ms, ms, DQ.act ? DQ.act.progress || 0 : 0);
      out.cadence = ['oak', 'willow', 'maple', 'yew', 'magic', 'elder'].map(w => [DQ.handleEvery(w, false), DQ.handleEvery(w, true)]);
      out.basic = DQ.handleEvery(null, false);
      ['smithing', 'woodcutting', 'mining'].forEach(s => S().unlocked[s] = true); DQ.addXp('smithing', 1200000);
      for (const k of Object.keys(S().toolUpgrades || {})) if (/^tool_(axe|pick)_/.test(k)) delete S().toolUpgrades[k];
      for (const id of Object.keys(S().inv)) if (/^tool_(axe|pick)_/.test(id)) DQ.take(id, DQ.have(id));
      if (S().equip) for (const s of Object.keys(S().equip)) if (/^tool_(axe|pick)_/.test(S().equip[s] || '')) S().equip[s] = null;
      out.start = [DQ.toolTier('woodcutting'), DQ.toolTier('mining')];
      /* 2 make an axe at the forge with oak */
      DQ.give('bar_iron', 40); DQ.give('ore_copper', 10); DQ.give('plank_oak', 10); DQ.give('plank_elder', 4); DQ.give('linseed_oil', 3); S().coins = 100000;
      out.noPlanksPlan = DQ.toolPlan('axe', { tier: 1.5, wood: 'yew' }).cost.plank_yew;
      const made = DQ.forgeToolKit('axe', { tier: 1.5, wood: 'oak' });
      out.made = [made.ok, DQ.toolTier('woodcutting'), DQ.toolKit('axe').handle, DQ.have('plank_oak'), DQ.toolEvery('axe')];
      /* 1 the count: chop with a stable roll, one extra on the 10th */
      const node = D.NODES.wood.find(n => !n.depth && n.lvl <= 1), xp = () => S().xp.woodcutting, dbl = DQ.dblChance; DQ.dblChance = () => 0;
      const fx0 = DQ.flourishChance, me0 = DQ.mastExtra; DQ.flourishChance = () => 0; DQ.mastExtra = () => 0;
      const log0 = DQ.have(node.item), xp0 = xp(); const k = DQ.toolKit('axe'); k.n = 0;
      DQ.startAct('wood', node.id); let gained = [], steps = 0;
      while (DQ.have(node.item) - log0 < 11 && steps++ < 400) { adv(500); gained.push(DQ.have(node.item) - log0); }
      DQ.stopAct(false, '', true);
      out.count = [k.n, DQ.have(node.item) - log0];
      out.jump = gained.some((g, i) => i && g - gained[i - 1] === 2);
      const xpPer = D.NODES.wood.find(n => n.id === node.id).xp; out.xpNoExtra = Math.round(xp() - xp0) <= Math.round(10 * xpPer * DQ.extraXp('woodcutting') * 1.6);
      /* 3 oil once, 10 -> 8; the count stays */
      k.n = 4; const o1 = DQ.oilTool('axe'), o2 = DQ.oilTool('axe');
      out.oil = [o1.ok, o2.ok, DQ.toolEvery('axe'), k.n, DQ.have('linseed_oil')];
      /* 2 a better head keeps the handle, the oil and the count */
      for (const [i, n] of Object.entries(DQ.headMetal('tool_axe_2'))) DQ.give(i, n); const up = DQ.forgeHead('tool_axe_2');
      out.head = [up.ok, up.reason || '', DQ.toolTier('woodcutting'), k.handle, k.oiled, k.n];
      /* 5 top tier refit, free back to basic, no free extra from a swap */
      const top = D.TOOL_ORDER[D.TOOL_ORDER.length - 1]; DQ.give('tool_pick_' + top, 1); DQ.give('plank_elder', 2); const el0 = DQ.have('plank_elder');
      const t1 = DQ.refitHandle('pick', 'elder'), t2 = DQ.refitHandle('pick', null);
      out.top = [DQ.toolTier('mining') === top, t1.ok, t2.ok, DQ.toolKit('pick').handle, el0 - DQ.have('plank_elder')];
      k.n = 7; DQ.give('plank_elder', 2); const sw = DQ.refitHandle('axe', 'elder'); out.swap = [sw.ok, DQ.toolEvery('axe'), k.n];
      DQ.give('plank_oak', 2); DQ.refitHandle('axe', 'oak');
      /* 4 a pickaxe refit, live and away the same */
      DQ.give('plank_oak', 2); const pr = DQ.refitHandle('pick', 'oak'); out.pickRefit = [pr.ok, DQ.toolEvery('pick')];
      const rock = D.NODES.mine.find(n => !n.depth && n.lvl <= 1), base = JSON.parse(JSON.stringify(DQ.S));
      const run = big => { DQ.S = JSON.parse(JSON.stringify(base)); DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.invDirty = true; DQ.toolKit('pick').n = 0; const o0 = DQ.have(rock.item), m0 = S().stats.mine || 0; let extras = 0; const gb = DQ.gatherBonus, g0 = DQ.grant; DQ.gatherBonus = (k, nd) => { DQ.grant = (i, q) => { if (i === nd.item && q === 1) extras++; return g0(i, q); }; gb(k, nd); DQ.grant = g0; };
        DQ.startAct('mine', rock.id); if (big) adv(20 * 60000); else for (let i = 0; i < 2400; i++) adv(500);
        DQ.gatherBonus = gb; const n = DQ.toolKit('pick').n, swings = (S().stats.mine || 0) - m0; DQ.stopAct(false, '', true);
        return [extras === Math.floor(swings / 10), n === swings % 10, swings, extras]; };
      const live = run(false), away = run(true); out.liveAway = [live, away];
      DQ.S = base; DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.invDirty = true; DQ.dblChance = dbl; DQ.flourishChance = fx0; DQ.mastExtra = me0;
      /* 6 the commission: metal and the fee, once, the handle kept */
      const nextPick = DQ.toolIdAt('axe', D.TOOL_ORDER[D.TOOL_ORDER.indexOf(DQ.toolTier('woodcutting')) + 1]);
      const st = DQ.shopUpgradeState(nextPick); for (const k2 of Object.keys(DQ.commissionCost(nextPick))) if (k2 !== 'coins') DQ.give(k2, 20);
      if (st.lock) S().unlocked[st.lock] = true; S().regionsUnlocked = S().regionsUnlocked || {};
      const c0 = S().coins, fee = DQ.headFee(nextPick), tu0 = DQ.townUnlocked; DQ.townUnlocked = () => true;
      UI.DO.commissionhead(nextPick); UI.DO.commissionhead(nextPick); DQ.townUnlocked = tu0;
      out.commission = [DQ.toolTier('woodcutting'), S().coins === c0 - fee || JSON.stringify(DQ.shopUpgradeState(nextPick)), fee === Math.round(DQ.buyPrice(nextPick) * .25), DQ.toolKit('axe').handle, DQ.toolKit('axe').oiled];
      out.saving = Object.keys(DQ.headSaving('tool_axe_1.5')).length > 0;
      /* 7 missing materials, failed save, old saves */
      DQ.take('plank_willow', DQ.have('plank_willow')); out.missing = DQ.refitHandle('axe', 'willow');
      const save0 = DQ.save; DQ.give('plank_maple', 2); const before = JSON.stringify([S().inv, S().toolKit]); DQ.save = () => false;
      const failed = DQ.refitHandle('axe', 'maple'); DQ.save = save0; out.rollback = [failed.ok, JSON.stringify([S().inv, S().toolKit]) === before];
      const chk = st0 => { const s = JSON.parse(JSON.stringify(st0)); for (const f of DQ.saveChecks || []) f(s); return s.toolKit; };
      out.oldSave = chk({ });
      out.badKit = chk({ toolKit: { axe: { handle: 'teak', oiled: 'yes', n: 99 }, pick: { handle: 'oak', oiled: true, n: 50.7 }, rod: { handle: 'oak' } } });
      out.forecast = (() => { DQ.forecasting = true; const x = DQ.refitHandle('axe', 'oak'); DQ.forecasting = false; return x.ok; })();
      /* 8 rods and gloves */
      out.rods = ['rod', 'gloves'].map(f => !!(S().toolKit || {})[f] || !!DQ.toolPlan(f, {}).head);
      DQ.go('woodcutting'); await wait(300); const line = document.querySelector('.tool-kit-line [data-tool-extra]');
      out.line = line && line.textContent.trim();
      return out;
    });
    assert.deepEqual(r.cadence, [[10, 8], [9, 7], [8, 6], [7, 6], [6, 5], [5, 4]], 'oak 10 ... elder 5; oiled 20% sooner, rounded: ' + JSON.stringify(r.cadence));
    assert.equal(r.basic, 0, 'the basic handle gives nothing');
    assert.deepEqual(r.start, [0, 0]);
    assert.equal(r.noPlanksPlan, 2, 'a handle is two planks');
    assert.deepEqual(r.made, [true, 1.5, 'oak', 8, 10], 'an iron axe with an oak handle from the forge: ' + r.made);
    assert.deepEqual(r.count, [0, 11], 'ten chops give eleven logs, the count back to 0: ' + r.count);
    assert.equal(r.jump, true, 'the action that completes the count supplies the extra');
    assert.equal(r.xpNoExtra, true, 'the extra log pays no XP');
    assert.deepEqual(r.oil, [true, false, 8, 4, 2], 'oiled once, 10 -> 8, the count kept: ' + r.oil);
    assert.equal(r.head[0], true, 'the head upgrade: ' + r.head[1]);
    assert.deepEqual(r.head.slice(2), [2, 'oak', true, 4], 'a better head keeps the handle, oil and count: ' + r.head);
    assert.deepEqual(r.top, [true, true, true, null, 2], 'a top-tier refit and back to basic for free: ' + r.top);
    assert.deepEqual(r.swap, [true, 4, 3], 'a shorter handle clamps the count under its own, never a free extra: ' + r.swap);
    assert.deepEqual(r.pickRefit, [true, 10]);
    for (const x of r.liveAway) assert.deepEqual(x.slice(0, 2), [true, true], 'one extra ore every 10 swings, live and away: ' + JSON.stringify(r.liveAway));
    assert.ok(Math.abs(r.liveAway[0][2] - r.liveAway[1][2]) <= 1, 'the same work live and away: ' + JSON.stringify(r.liveAway));
    assert.equal(r.commission[1], true, 'one fee for two clicks: ' + r.commission);
    assert.equal(r.commission[2], true, 'the fee is 25% of the tool\'s price');
    assert.deepEqual(r.commission.slice(3), ['oak', true], 'the commission keeps the handle and the oil');
    assert.equal(r.saving, true, 'making the head yourself saves the tool\'s logs');
    assert.equal(r.missing.ok, false); assert.match(r.missing.reason, /willow plank/i);
    assert.deepEqual(r.rollback, [false, true], 'a failed save changes nothing');
    assert.equal(r.oldSave, undefined, 'an old save has no kit and loads as it was');
    assert.deepEqual(r.badKit, { axe: { handle: null, oiled: false, n: 0 }, pick: { handle: 'oak', oiled: true, n: 7 } }, 'a bad kit is cleaned: ' + JSON.stringify(r.badKit));
    assert.equal(r.forecast, false, 'a forecast changes nothing');
    assert.deepEqual(r.rods, [false, false], 'rods and gloves have no kit');
    assert.match(r.line || '', /^Extra log in \d+ chops?$/, 'the skill page says when the next extra comes: ' + r.line);
    assert.deepEqual(errors, []);
    console.log('modular-tools: all checks passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
