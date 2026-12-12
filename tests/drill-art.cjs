/* The practice yards' own art (owner, 12 Dec 2026: "Own 64x64 drawings", "Taller scene drawings";
   js/pixel_items_big_drills.js): every Melee and Ranged drill has its own 64 x 64 drawing, all different, used on the
   Training yard and Archery range cards and in the field guide (a 32 x 32 crop of it for small chips); the work scene
   shows the yard's own taller drawing at the scene's pixel size (dummies chest high or more beside the 1.83 m hero,
   96 px; the butts chest high; the swinging frame over the hero's head), standing on the ground line; the archer
   stands off the target; and the two yards are outdoor workplaces (no workshop windows).
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/drill-art.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const art = await p.evaluate(() => { const D = DQ.data, A = DQ.pixelArt, out = { ids: [], cards: [], scene: {} };
      const box = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, h: y1 - y0 + 1 }; };
      for (const [st, rows] of Object.entries(D.DRILLS)) for (const r of rows) { const id = st + ':' + r.id, f = A.NODE_BIG['drill:' + id]; out.ids.push(id);
        const c = f ? A.toCanvas(f()) : null; out.cards.push(c && c.width === 64 && c.height === 64 ? c.toDataURL() : null);
        const sc = A.drillScene(id); out.scene[id] = sc ? { w: sc.width, h: sc.height, ...box(sc) } : null;
        out['url:' + id] = !!A.nodeBigUrl('drill', id) && !!A.drillCardUrl(id); }
      out.big = DQ.artImage('drill', 'melee:straw', 96); out.small = DQ.artImage('drill', 'melee:straw', 32); out.side = DQ.artImage('drill', 'ranged:butts', 96, '', '', 'side');
      out.noItemArt = Object.values(D.DRILLS).flat().every(r => !('art' in r));
      return out; });
    assert.equal(art.ids.length, 8, 'eight drills');
    assert.ok(art.cards.every(Boolean), 'every drill has a 64 x 64 card drawing');
    assert.equal(new Set(art.cards).size, art.cards.length, 'no two drill drawings alike');
    for (const id of art.ids) assert.ok(art['url:' + id], id + ': card picture and small crop');
    const hero = 96; /* the hero's height in the scene, 1.83 m */
    for (const id of art.ids) { const s = art.scene[id]; assert.ok(s, id + ': a yard drawing');
      if (id.startsWith('melee:')) assert.ok(s.h >= .78 * hero && s.h <= hero, `${id}: a dummy stands chest high or more (${s.h} px)`); }
    assert.ok(art.scene['ranged:butts'].h >= .62 * hero, `the butts stand chest high (${art.scene['ranged:butts'].h} px)`);
    assert.ok(art.scene['ranged:swing'].h > hero * .85, `the swinging frame stands near the hero's height (${art.scene['ranged:swing'].h} px)`);
    assert.match(art.big, /width="64" height="64"/, 'cards show the drawing at 1x'); assert.match(art.small, /width="32" height="32"/, 'small chips show the 32 x 32 crop');
    assert.match(art.side, /width="104" height="96"/, 'the scene shows the yard drawing at 1x'); assert.ok(art.noItemArt, 'drills no longer borrow item sprites');

    /* the pages and the running scene */
    const run = async (st, id) => { const r = await p.evaluate(([st, id]) => { const S = DQ.S, D = DQ.data; for (let i = 0; i < 12; i++) DQ.closeModal(); S.tut.hidden = true; S.tut.weaponFinished = true; S.stats.cook = 1; S.recoveryLeft = 0;
        const want = st === 'ranged' ? /bow/ : /sword/; S.equip.weapon = Object.keys(D.ITEMS).find(k => D.ITEMS[k].slot === 'weapon' && want.test(k) && !/cross/.test(k)); S.equip.shield = null;
        DQ.go(st); DQ.ui.DO.styletab(st, 'drill'); DQ.ui.taskChoice[st] = st + ':' + id; DQ.ui.render(true);
        const cards = [...document.querySelectorAll('#view .choice-art img')].map(i => i.getAttribute('src'));
        let msg = ''; DQ.startAct('drill', st + ':' + id, { quiet: true, onBlocked: m => msg = m }); DQ.ui.render(false); return { cards, msg, url: DQ.pixelArt.nodeBigUrl('drill', st + ':' + id) }; }, [st, id]);
      await p.waitForTimeout(1500);
      return { ...r, ...(await p.evaluate(() => { const sc = document.querySelector('#view .activity-scene'), cv = sc && sc.querySelector('.work-station'), rig = document.querySelector('#view .activity-stage')?._rig;
        let low = -1; if (cv) { const x = cv.getContext('2d'), d = x.getImageData(0, 0, cv.width, cv.height).data; for (let y = cv.height - 1; y >= 0 && low < 0; y--) for (let xx = 0; xx < cv.width; xx++) if (d[(y * cv.width + xx) * 4 + 3]) { low = y; break; } }
        return { station: !!cv, h: cv ? cv.height : 0, low, hidden: !!sc.querySelector('.scene-target.rig-hidden'), bx: rig ? rig.bx : null, edge: rig ? rig.ctx.edgeX : null,
          outdoor: DQ.workScenes && DQ.workScenes.live().outdoor }; })) }; };
    const m = await run('melee', 'straw');
    assert.equal(m.msg, '', 'the straw dummy starts'); assert.ok(m.cards.includes(m.url), 'the Training yard card shows the straw dummy drawing');
    assert.ok(m.station && m.hidden, 'the scene draws the yard drawing as its station'); assert.equal(m.low, m.h - 1, 'its lowest pixel stands on the ground line'); assert.ok(m.outdoor, 'the yard is an outdoor workplace (no workshop windows)');
    const r = await run('ranged', 'butts');
    assert.equal(r.msg, '', 'the butts start'); assert.ok(r.cards.includes(r.url), 'the Archery range card shows the butts drawing');
    assert.ok(r.station && r.low === r.h - 1, 'the butts stand on the ground line'); assert.ok(r.edge != null && r.edge >= 20, `the archer stands off the butts (${r.edge})`); assert.ok(r.outdoor, 'the range is outdoors');
    assert.deepEqual(errors, []);
    console.log('PASS drill art: eight distinct 64 x 64 targets on cards and guide, taller yard drawings at real height on the ground line, archer stands off');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
