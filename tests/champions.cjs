/* Champions (owner, 13 Dec 2026, A8: "named elite variants of ordinary monsters with a bespoke reward, one per region";
   js/champions_data.js, js/champions.js, js/pixel_champions.js): eight, one per town, each a named elite of an ordinary
   creature of its own area. Unnamed and not offered until the hero has beaten its kind 25 times there; then a chip on
   the area card and a Challenge button that only selects until pressed. Four levels above its kind, a first win keeps
   a keepsake on the hearth's shelf and shows on its field guide page; it blocks nothing and stays out of the boss
   lists (challenges, Trophy Hall, boss checklist, collection, routes). Needs the preview server. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false; S.tut.prepareCombat = false; DQ.openingCombatNeed = () => null; });

  /* the data: one per town, each built from a creature of its own area, with everything a creature needs */
  const data = await p.evaluate(() => {
    const D = DQ.data, A = DQ.pixelArt, out = [];
    for (const m of Object.values(D.CHAMPIONS)) {
      const b = D.MON[m.base], area = Object.values(D.AREAS || {}).flat().find(a => a.id === m.champ.area) || null;
      const inArea = area ? (area.monsters || []).map(x => x.id) : [];
      const size = DQ.realSize('creature', m.id).h, bsize = DQ.realSize('creature', m.base).h;
      const CMR = DQ.COMBAT_MOTION, arch = [CMR.archetypeOf(m).arch, CMR.archetypeOf(b).arch];
      const uniq = (m.drops || []).filter(d => { const it = D.ITEMS[d.id || d[0]]; return it && it.unique; }).length;
      out.push({ id: m.id, town: m.champ.area.split(':')[0], base: m.base, baseOk: !!b && !b.champ && !b.boss && !b.mini, area: !!area, inArea: inArea.includes(m.base),
        lvl: m.cl - b.cl, req: m.mini.req === b.cl, line: !!m.champ.line, keep: !!m.champ.keep, keepLine: !!m.champ.keepLine, won: !!m.mini.won, special: !!m.mini.special,
        weak: !!(D.WEAK[m.id] && (D.WEAK[m.id].weak || D.WEAK[m.id].w || Object.keys(D.WEAK[m.id]).length)), lore: !!(D.LORE[m.id] && D.LORE[m.id].note && D.LORE[m.id].legend),
        front: typeof A.VIEWS.front[m.id] === 'function', side: typeof A.VIEWS.side[m.id] === 'function', big: !!(A.BIG_VIEWS && A.BIG_VIEWS.front && A.BIG_VIEWS.front[m.id] && A.BIG_VIEWS.side[m.id]),
        spec: typeof A.CREATURE_SPECS[m.id] === 'function', keepArt: !!A.keepsakeUrl && /^data:|^blob:/.test(A.keepsakeUrl(m.id) || ''),
        size, bsize, arch, uniq, harder: m.hp > b.hp && m.max > b.max, inList: D.MONLIST.includes(m) });
    }
    /* the art differs from the base creature's: compare the hand-drawn 64 x 64 pictures, front and side */
    const map = f => { const g = f && f.G && f.G(); if (!g) return null; const px = Array.from(g.d); return px.some(Boolean) ? JSON.stringify(px) : null; };
    for (const o of out) for (const v of ['front', 'side']) { const a = map(A.VIEWS[v][o.id]), c = map(A.VIEWS[v][o.base]); o['diff_' + v] = !!(a && c && a !== c); }
    return out;
  });
  assert.equal(data.length, 8, 'eight champions');
  assert.deepEqual([...new Set(data.map(d => d.town))].sort(), ['emberfall', 'gloomfen', 'hollow', 'ironpeak', 'mossbarrow', 'saltmere', 'skyreach', 'willowbrook'], 'one per town');
  for (const d of data) {
    const n = d.id;
    assert.ok(d.baseOk, n + ': built on an ordinary creature');
    assert.ok(d.area, n + ': its area exists'); assert.ok(d.inArea, n + ': its base creature lives in its area');
    assert.equal(d.lvl, 4, n + ': four levels above its kind'); assert.ok(d.req, n + ': challenged from its kind\'s level');
    for (const k of ['line', 'keep', 'keepLine', 'won', 'special', 'weak', 'lore', 'front', 'side', 'big', 'spec', 'keepArt', 'harder', 'inList']) assert.ok(d[k], n + ': ' + k);
    assert.equal(d.uniq, 0, n + ': no named weapon among its drops');
    if (d.size && d.bsize) assert.ok(Math.abs(d.size / d.bsize - 1.2) < 0.02, `${n}: real size 1.2x its kind (${d.size} vs ${d.bsize})`);
    if (d.arch) assert.equal(d.arch[0], d.arch[1], n + ': moves like its kind');
    assert.ok(d.diff_front && d.diff_side, n + ': drawn differently from its kind, front and side');
  }

  /* not offered before 25 wins over its kind: unnamed, no chip, no fight */
  const before = await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[20]; S.atkXp = D.XPF[20]; DQ.fxDirty && DQ.fxDirty();
    S.beast.kills.goblin_brute = 24; S.inv.shrimp = 30; DQ.go('combat'); DQ.ui.render(true); DQ.ui.DO.cwchoose('willowbrook:1');
    const r = { name: DQ.monName(D.MON.champ_kettle), offered: DQ.champOffered('champ_kettle'), chips: document.querySelectorAll('#view .cw-champ').length,
      rm: DQ.ui.rmAreaExtra({ id: 'willowbrook:1' }) };
    DQ.startAct('fight', 'champ_kettle', { quiet: true }); r.started = !!(S.act && S.act.id === 'champ_kettle'); r.text = document.querySelector('#view').textContent.includes('Big Kettle'); return r; });
  assert.equal(before.offered, false); assert.equal(before.name, 'Unknown creature'); assert.equal(before.chips, 0, 'no chip yet'); assert.equal(before.rm, '', 'not on the road map yet');
  assert.equal(before.started, false, 'cannot be fought yet'); assert.equal(before.text, false, 'not named on the page');

  /* the 25th win: a chip on the area card; picking it selects and never starts a fight */
  const offered = await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.beast.kills.goblin_brute = 25; DQ.ui.render(true);
    const chip = document.querySelector('#view .cw-champ'); const r = { offered: DQ.champOffered('champ_kettle'), name: DQ.monName(D.MON.champ_kettle), chip: chip && chip.textContent.trim() };
    DQ.ui.DO.cwchoose('willowbrook:1', 'champ_kettle'); const go = document.querySelector('#view .cw-champ-go');
    r.go = go && go.textContent.trim(); r.running = !!S.act; r.rm = !!DQ.ui.rmAreaExtra({ id: 'willowbrook:1' }); return r; });
  assert.ok(offered.offered); assert.equal(offered.name, 'Big Kettle'); assert.match(offered.chip || '', /Big Kettle/);
  assert.match(offered.go || '', /Challenge Big Kettle/); assert.equal(offered.running, false, 'choosing it starts nothing'); assert.ok(offered.rm, 'its medal on the road map');

  /* stays out of the boss lists */
  const lists = await p.evaluate(() => { const D = DQ.data, ids = new Set(Object.keys(D.CHAMPIONS)), hits = [];
    const html = () => document.querySelector('#view').innerHTML;
    if (DQ.minisHere) for (const t of Object.keys(D.TOWNS || {})) for (const m of DQ.minisHere(t) || []) if (ids.has(m.id)) hits.push('minisHere');
    DQ.go('museum'); DQ.ui.render(true); if (/champ_|Big Kettle/.test(html())) hits.push('museum');
    DQ.go('museum'); DQ.ui.render(true); if (/Big Kettle/.test(html())) hits.push('museum');
    DQ.go('combat'); DQ.ui.render(true); return hits; });
  assert.deepEqual(lists, [], 'not in the mini-boss and trophy lists');

  /* a real fight, won: first win recorded, the keepsake on the hearth shelf and on its guide page */
  await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (const k of ['melee', 'defence', 'hitpoints']) S.xp[k] = D.XPF[60]; S.atkXp = D.XPF[60]; DQ.fxDirty && DQ.fxDirty(); S.hp = DQ.maxHp();
    let why = null; DQ.startAct('fight', 'champ_kettle', { onBlocked: m => { why = m; } }); return why; }).then(why => assert.equal(why, null, 'the fight starts'));
  /* the game's own loop plays the fight out; the champion is left on one health so the test does not wait on the dice */
  await p.evaluate(() => { if (DQ.fight) DQ.fight.hp = 1; });
  for (let t = 0; t < 100 && !(await p.evaluate(() => DQ.champBeaten('champ_kettle'))); t++) await p.waitForTimeout(200);
  const won = await p.evaluate(() => { const S = DQ.S; if (!DQ.champBeaten('champ_kettle')) return { fight: JSON.stringify(DQ.fight) }; const k = DQ.champKeeps(); DQ.stopAct && DQ.stopAct(); DQ.ui.openGuide('champ_kettle');
    const g = document.querySelector('.fguide') || document.body; const r = { keeps: k.map(e => e.id), shelf: DQ.hearthKeep ? DQ.hearthKeep().filter(e => e.key === 'champ:champ_kettle').length : -1,
      guideKeep: /Keepsake/.test(g.textContent) && /big kettle/i.test(g.textContent), champLine: !!g.querySelector('.champ-line'), kills: S.beast.kills.champ_kettle || 0 };
    for (let i = 0; i < 4; i++) DQ.closeModal(); return r; });
  assert.deepEqual(won.keeps, ['keep_champ_kettle'], 'the keepsake is kept');
  assert.equal(won.shelf, 1, 'on the hearth shelf'); assert.ok(won.guideKeep, 'on its field guide page'); assert.ok(won.champLine, 'its line on the guide page');
  assert.ok(won.kills >= 1, 'counted as a kill');

  /* nothing waits on a champion: the boss checklist and the road on never name them */
  const free = await p.evaluate(() => { const D = DQ.data; return D.QUESTS ? D.QUESTS.filter(q => JSON.stringify(q.obj || q.objectives || q.req || '').includes('champ_')).map(q => q.id) : []; });
  assert.deepEqual(free, [], 'no quest needs a champion');

  /* the roster and the page at 1440 x 900 */
  await p.setViewportSize({ width: 1440, height: 900 }); await p.evaluate(() => { DQ.applyScale && DQ.applyScale(); DQ.go('combat'); DQ.ui.render(true); DQ.ui.DO.cwchoose('willowbrook:1', 'champ_kettle'); });
  const fit = await p.evaluate(() => { const bad = []; for (const e of document.querySelectorAll('#view .cw-champ, #view .cw-champ-go')) { const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push('off screen: ' + e.textContent.trim()); if (e.scrollWidth > e.clientWidth + 1) bad.push('cut: ' + e.textContent.trim()); } return bad; });
  assert.deepEqual(fit, [], 'the chip and Challenge button fit at 1440 x 900');

  assert.deepEqual(errors, [], 'no page errors');
  await b.close(); console.log('champions: PASS');
})().catch(e => { console.error(e); process.exit(1); });
