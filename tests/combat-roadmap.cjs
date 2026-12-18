/* The road map (owner, 6 Dec 2026: "I like B3's road map"; js/combat_roadmap.js): a drawer on the Combat page, opened
   from the tray under the stage, showing the towns along one road and the chosen town's stretch of it: its fighting
   areas with level ranges and creatures, its challenges, its boss, its tower and the road on. A click selects in Where
   to fight and never starts a fight; another town's stop waits for an explicit Travel. Unmet creatures stay unnamed.
   Checked at 1920 x 1080 and 1280 x 720 at every interface size. Also: the Where to fight title keeps the whole town
   name on laptops. Needs the preview server. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
const start = async (b, width, height, ui = 1) => {
  const p = await b.newPage({ viewport: { width, height } }); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  /* fixture: a new hero with 20 shrimp, three mudlings and two goblins met */
  await p.evaluate(u => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false; S.tut.prepareCombat = false; S.inv.shrimp = 20;
    DQ.openingCombatNeed = () => null; S.beast.kills.mudling = 3; S.beast.kills.goblin = 2; S.settings.uiScale = u; DQ.applyScale(); DQ.ui.fitDock && DQ.ui.fitDock();
    DQ.go('combat'); DQ.ui.render(true); }, ui);
  await p.waitForTimeout(400); return { p, errors };
};
/* the drawer has finished sliding in */
const settled = p => p.waitForFunction(() => { const d = document.querySelector('#view .rm-drawer.open'); return d && /^(0px|none)$/.test(getComputedStyle(d).translate); }, null, { timeout: 5000 });
/* every visible thing in the drawer sits inside it and the window, and no label runs onto a second line */
const fits = async p => { await settled(p); return p.evaluate(() => { const dr = document.querySelector('#view .rm-drawer.open'); if (!dr) return ['no open drawer'];
  const box = dr.getBoundingClientRect(), bad = [];
  for (const e of dr.querySelectorAll('button,b,small,.rm-chip,.rm-tn,h2')) { const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1 || r.bottom > innerHeight + 1) bad.push('outside: ' + (e.textContent || e.className).trim().slice(0, 40));
    if (/^(B|SMALL)$/.test(e.tagName) || e.classList.contains('rm-chip') || e.classList.contains('rm-tn')) { const cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight) || 20, pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom); if (r.height / (DQ.zoom || 1) - pad > lh * 1.6 && e.textContent.trim()) bad.push('two lines: ' + e.textContent.trim().slice(0, 40)); }
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'hidden' && e.tagName !== 'BUTTON') bad.push('cut: ' + e.textContent.trim().slice(0, 40)); }
  return bad; }); };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    { const { p, errors } = await start(b, 1920, 1080);
      const open = p.locator('#view .combat-hud .cw-next .rm-open');
      assert.equal(await open.count(), 1, 'the tray carries a Road map button');
      assert.equal(await p.locator('#view .rm-drawer.open').count(), 0, 'the drawer starts closed');
      await open.click(); await p.waitForTimeout(350);
      assert.equal(await p.locator('#view .rm-drawer.open').count(), 1, 'the button opens the drawer');
      assert.equal(await open.getAttribute('aria-expanded'), 'true');
      /* the eight towns, here marked; the town's stretch: two areas, the boss, the tower, the road on */
      const towns = await p.locator('#view .rm-drawer .rm-town').count(); assert.equal(towns, 8, 'eight towns on the road');
      assert.match(await p.locator('#view .rm-drawer .rm-town.on').innerText(), /Willowbrook[\s\S]*You are here/, 'the town you are in is chosen and marked');
      const stops = await p.evaluate(() => [...document.querySelectorAll('#view .rm-road>[data-i]')].sort((a, b) => a.dataset.i - b.dataset.i).map(e => e.dataset.k));
      assert.deepEqual(stops, ['area:willowbrook:0', 'area:willowbrook:1', 'foe:grubnash', 'tower:willowbrook', 'end:willowbrook'], 'Willowbrook\'s road in order: ' + stops);
      assert.ok(await p.evaluate(() => document.querySelector('#view .rm-path path')?.getAttribute('d')?.split(/[LC]/).length >= 5), 'a track joins the stops');
      assert.match(await p.locator('#view .rm-drawer [data-k="area:willowbrook:0"] .rm-pick').innerText(), /Meadow Path\s*Lv \d+–\d+/, 'an area shows its level range');
      assert.match(await p.locator('#view .rm-drawer [data-k="end:willowbrook"]').innerText(), /Mossbarrow[\s\S]*Beat Grubnash[\s\S]*restore Willowbrook/, 'a closed road names both ways through');
      /* locked content: unmet creatures are silhouettes with no name */
      const names = await p.evaluate(() => [...document.querySelectorAll('#view .rm-drawer .rm-mon')].map(e => e.getAttribute('aria-label')));
      for (const n of names) assert.ok(/^(Mudling|Goblin|Unknown creature),/.test(n), 'only met creatures are named: ' + n);
      assert.ok(names.some(n => /^Unknown creature/.test(n)), 'unmet creatures are unknown');
      const html = await p.evaluate(() => document.querySelector('#view .rm-drawer').outerHTML);
      for (const id of ['rat', 'boar', 'wolf']) { const m = await p.evaluate(i => DQ.data.MON[i] && DQ.data.MON[i].name, id); if (m) assert.ok(!html.includes(m), 'an unmet creature is not named: ' + m); }
      /* another town is shown but waits for Travel; a closed road offers the map, never a trip */
      await p.locator('#view .rm-drawer .rm-town[data-a=mossbarrow]').click();
      assert.equal(await p.evaluate(() => DQ.ui.rmTown), 'mossbarrow');
      assert.ok(await p.locator('#view .rm-drawer .rm-foe.mini').count() >= 2, 'Mossbarrow\'s challenges are on its road');
      await p.locator('#view .rm-drawer .rm-pick').first().click();
      assert.match(await p.locator('#view .rm-bar').innerText(), /is in Mossbarrow\. The road there is closed/, 'a pick in a closed town says so');
      assert.equal(await p.locator('#view .rm-bar [data-do=rmtravel]').count(), 0, 'no trip down a closed road');
      assert.equal(await p.evaluate(() => DQ.S.town), 'willowbrook', 'nothing moved');
      /* an area here: selected in Where to fight, the drawer shut, no fight */
      await p.locator('#view .rm-drawer .rm-town[data-a=willowbrook]').click();
      await p.locator('#view .rm-drawer [data-k="area:willowbrook:1"] .rm-pick').click(); await p.waitForTimeout(300);
      assert.equal(await p.locator('#view .rm-drawer.open').count(), 0, 'a pick closes the drawer');
      assert.equal(await p.evaluate(() => DQ.ui.cwArea), 'willowbrook:1', 'the area is selected in Where to fight');
      assert.equal(await p.locator('#view .cw-area-choice[aria-pressed=true]').count(), 1, 'and shown selected there');
      assert.equal(await p.evaluate(() => !!(DQ.act && DQ.act.kind === 'fight')), false, 'nothing starts');
      /* a creature here: selected as the creature to track */
      await open.click(); await p.waitForTimeout(300);
      await p.locator('#view .rm-drawer [data-a="mon:willowbrook:0:mudling"]').click(); await p.waitForTimeout(300);
      assert.deepEqual(await p.evaluate(() => [DQ.ui.cwArea, DQ.ui.cwCreature]), ['willowbrook:0', 'mudling'], 'the creature is selected');
      assert.equal(await p.evaluate(() => !!(DQ.act && DQ.act.kind === 'fight')), false, 'still nothing starts');
      /* the boss: its tile under the stage is shown, nothing starts */
      await open.click(); await p.waitForTimeout(300); await p.locator('#view .rm-drawer [data-k="foe:grubnash"]').click(); await p.waitForTimeout(200);
      assert.equal(await p.locator('#view .rm-drawer.open').count(), 0); assert.equal(await p.evaluate(() => !!DQ.act), false, 'the boss is shown, not fought');
      /* Escape puts it away and gives focus back to its button */
      await open.click(); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
      assert.equal(await p.locator('#view .rm-drawer.open').count(), 0, 'Escape closes the drawer');
      assert.equal(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('rm-open')), true, 'focus returns to the button');
      /* in a fight: an area opens Where to fight over the fight, which carries on; the area you are in is pinned */
      await p.evaluate(() => { const a = DQ.combatAreas(DQ.S.town)[0]; DQ.startHunt(a.id, 'mudling', false); DQ.act.track = true; DQ.ui.render(true); }); await p.waitForTimeout(500);
      /* (clicked from the page: a running fight keeps a loaded machine's main thread too busy for the driver's checks) */
      const tap = sel => p.evaluate(s => document.querySelector(s).click(), sel);
      await tap('#view .combat-hud .rm-open'); await p.waitForTimeout(300);
      assert.equal(await p.locator('#view .rm-drawer [data-k="area:willowbrook:0"] .rm-you').count(), 1, 'the area you fight in is marked');
      await tap('#view .rm-drawer [data-k="area:willowbrook:1"] .rm-pick'); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => [DQ.ui.cwPeek, DQ.act && DQ.act.kind]).then(x => x.join()), 'true,fight', 'Where to fight opens over the running fight');
      assert.deepEqual(errors, [], 'no page errors');
      await p.close(); }
    /* both window sizes at every interface size: the drawer and its labels fit */
    for (const [w, h] of [[1920, 1080], [1280, 720]]) for (const ui of [0.9, 1, 1.15, 1.3]) {
      const { p, errors } = await start(b, w, h, ui); if (process.env.VERBOSE) console.log(w, h, ui);
      await p.locator('#view .combat-hud .rm-open').click(); await p.waitForTimeout(350);
      assert.deepEqual(await fits(p), [], `the drawer fits at ${w}x${h}, interface ${ui}`);
      await p.locator('#view .rm-drawer .rm-town[data-a=mossbarrow]').click(); await p.waitForTimeout(100);
      assert.deepEqual(await fits(p), [], `Mossbarrow's road fits at ${w}x${h}, interface ${ui}`);
      assert.equal(await p.evaluate(() => { const b = document.querySelector('#view .cw-next .kit-head'); /* count the text's own lines: a control is 40px tall at least since the 16 Dec 2026 control language */
        const lines = e => { const tops = new Set(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1) tops.add(Math.round(q.top / 4)); } return tops.size; };
        return [...b.children].every(e => lines(e) <= 1); }), true, 'the tray heading stays on one line');
      /* the Where to fight title shows the whole town name */
      await p.evaluate(() => { DQ.ui.rmOpen = false; const S = DQ.S; S.towns.mossbarrow = S.towns.mossbarrow || {}; S.towns.mossbarrow.visited = true; S.towns.willowbrook.boss = true; S.town = 'mossbarrow'; DQ.ui.render(true); }); await p.waitForTimeout(200);
      const t = await p.evaluate(() => { const b = document.querySelector('#view .cx-title b'), h = document.querySelector('#view .cx-head'), l = document.querySelector('#view .combat-live'); return { text: b.textContent, whole: b.scrollWidth <= b.clientWidth + 1, inPanel: h.getBoundingClientRect().right <= l.getBoundingClientRect().right + 1 }; });
      assert.ok(t.whole && /Mossbarrow/.test(t.text), `the title is whole at ${w}x${h}, interface ${ui}: ` + JSON.stringify(t));
      assert.ok(t.inPanel, `the header row stays inside its panel at ${w}x${h}, interface ${ui}`);
      assert.deepEqual(errors, []); await p.close(); }
    console.log('combat-roadmap: ok');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
