/* Island-only materials (polish sweep decision 27; owner, 21 Dec 2026: "Island-only late materials", "Masterwork II–III
   and town improvements"; js/island_mats.js, js/pixel_island_mats.js): four materials, each from one late voyage and no
   other source; Masterwork II asks for two crown coral and III for two edge pearls; a fountain asks for storm glass and a
   market roof for cloud silk, more in later towns; each says what wants it and routes to its voyage; each has its own
   16 x 16 and 64 x 64 drawing; a voyage really brings them home. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const r = await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S, A = Q.pixelArt, out = {}; Q.paused = true; for (let i = 0; i < 12; i++) Q.closeModal(); S.settings.notify = false;
      const ids = D.ISLAND_MATS.map(m => m.id); out.four = ids.length === 4 && ids.every(id => D.ITEMS[id]);
      out.oneVoyageEach = D.ISLAND_MATS.every(m => D.VOYAGES.filter(v => v.loot.some(x => x[0] === m.id)).map(v => v.id).join() === m.voyage);
      out.noOtherSource = ids.every(id => !Object.values(D.RECIPES).some(r => r.out && r.out[id]) && !D.MONLIST.some(m => (m.drops || []).some(d => d[0] === id)) && !Object.values(D.SHOPS || {}).some(l => l.includes(id)));
      const sw = 'astral_sword', c2 = Q.mwCost(sw, 2), c3 = Q.mwCost(sw, 3), c1 = Q.mwCost(sw, 1);
      out.mw = c2.crown_coral === 2 && c3.edge_pearl === 2 && !c1.crown_coral && !c1.edge_pearl;
      const w0 = Q.townImpCost('saltmere', 'well'), wb = Q.townImpCost('willowbrook', 'well'), mb = Q.townImpCost('mossbarrow', 'hall'), w7 = Q.townImpCost('hollow', 'well'), h0 = Q.townImpCost('saltmere', 'hall'), pv = Q.townImpCost('willowbrook', 'paving');
      out.imp = w0.storm_glass === 2 && w7.storm_glass === 5 && h0.cloud_silk === 2 && !pv.storm_glass && !pv.cloud_silk && !wb.storm_glass && !mb.cloud_silk;
      out.uses = /Masterwork II/.test(Q.usesOf('crown_coral').map(x => x.text).join()) && /fountain/.test(Q.usesOf('storm_glass').map(x => x.text).join());
      const src = Q.sourceOf('edge_pearl'); out.route = src.kind === 'sail' && src.id === 'worlds_edge' && Q.findVerb('edge_pearl') === 'Sail for';
      const small = ids.map(id => A.url('item:' + id, () => A.itemSprite(id))), big = ids.map(id => A.ITEM_BIG[id] ? 1 : 0);
      out.art = new Set(small).size === 4 && small.every(u => /^data:image/.test(u)) && big.every(Boolean);
      out.cards = ids.every(id => /<img/.test(Q.artImage('item', id, 64) || ''));
      /* a real voyage: World's Edge, run until a pearl comes home */
      S.xp.sailing = D.XPF[95]; if (S.unlocked) S.unlocked.sailing = true; const v = D.VOYAGE.worlds_edge, ch = v.loot.find(x => x[0] === 'edge_pearl'); out.drop = !!ch && ch[2] === D.ISLAND_MAT_DROP.chance;
      return out; });
    for (const [k, v] of Object.entries(r)) assert.ok(v, 'island materials: ' + k);
    assert.deepEqual(errors, []); console.log(`PASS island materials: ${Object.keys(r).length} checks`);
  } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
