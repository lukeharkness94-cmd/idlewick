/* The barber (owner, 13 Dec 2026; js/barber.js, the cuts in js/pixel_hero_fine.js CUTS, the dyes in D.LOOKS.dyes).
   A Barber tab in every town's shop offers the seven starting cuts, free, and that town's own cut; each town sells one
   dye beside the five starting colours. A cut or dye is bought once in its town (spent and saved together or not at
   all), then free to switch to at any barber; cuts and dyes from other towns show as cards naming their town. Picking a
   card only previews it. Every cut is drawn for every figure, front and side, every dye has its own ramp, and the look
   reaches every picture of the hero. Old saves load unchanged; the save check drops unknown ids. Cosmetic only.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/barber.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { let S = DQ.S; const D = DQ.data, A = DQ.pixelArt, UI = DQ.ui, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const towns = D.TOWNS.map(t => t.id), q = sel => [...document.querySelectorAll(sel)];
      /* the catalogue */
      const cuts = D.BARBER_CUTS, dyes = D.HAIR_DYES; out.cuts = cuts.length; out.dyes = dyes.length;
      out.freeCuts = cuts.filter(c => !c.town).map(c => c.id).join(); out.looksStyle = D.LOOKS.style.join();
      out.cutTowns = cuts.filter(c => c.town).map(c => c.town).join(); out.dyeTowns = dyes.filter(d => d.town).map(d => d.town).join(); out.towns = towns.join();
      const ascending = xs => xs.every((x, i) => !i || x.price > xs[i - 1].price);
      out.cutPrices = cuts.filter(c => c.town).map(c => c.price); out.dyePrices = dyes.filter(d => d.town).map(d => d.price);
      out.ascending = ascending(cuts.filter(c => c.town)) && ascending(dyes.filter(d => d.town));
      out.freeDyes = dyes.filter(d => !d.town).map(d => d.col).join() === D.LOOKS.hair.join();
      out.words = [...cuts, ...dyes].every(x => x.name) && cuts.every(c => c.line && c.line.length > 10) && new Set(cuts.map(c => c.name)).size === cuts.length && new Set(dyes.map(d => d.name)).size === dyes.length;
      out.says = towns.every(t => D.BARBER_SAYS[t] && D.BARBER_SAYS[t].length > 10);
      /* drawn: every cut for every figure, front and side, each its own picture; every dye its own ramp */
      out.styles = cuts.every(c => A.HERO_STYLES.includes(c.id)); out.ramps = A.HAIR.length;
      const look0 = { ...S.look }, figs = ['m', 'f', 'n']; let urls = new Set(), n = 0;
      for (const c of cuts) for (const g of figs) for (const v of ['front', 'side']) { urls.add(DQ.heroMirrorUrl({ ...look0, style: c.id, gender: g }, v)); n++; }
      out.drawn = urls.size === n; out.drawnN = n;
      const dyeUrls = new Set(dyes.map(d => DQ.heroMirrorUrl({ ...look0, style: 'long', hair: d.col }))); out.dyeDistinct = dyeUrls.size === dyes.length;
      /* a cut is still drawn under a helm (the long falls show beneath it), and the picture never errors */
      out.helmOk = cuts.every(c => !!DQ.heroBustUrl({ ...look0, style: c.id }));
      /* each town's barber: the seven plus its own; other towns' cuts name their town */
      S.coins = 0; out.offers = {}; out.namesTown = true; out.unreachedHidden = true;
      for (const t of towns) { S.towns[t] = S.towns[t] || { visited: true, boss: false }; S.town = t; UI.shopTab = 'shop'; UI.DO.shoptab('barber'); DQ.go('shop'); UI.render(true); for (let i = 0; i < 4; i++) DQ.closeModal();
        const cards = q('#view .barber-cut'), open = cards.filter(b => !b.classList.contains('locked')).map(b => b.dataset.a);
        out.offers[t] = open.join();
        for (const b of cards) { const c = D.BARBER_CUT[b.dataset.a]; if (!c.town || c.town === t) continue; if (!b.textContent.includes(D.TOWN[c.town].name + '’s barber')) out.namesTown = false; }
        out.tab = out.tab || (q('#view .shop-cats [data-a="barber"]').length === 1 && q('#view .shop-cats [data-a="barber"].on').length === 1);
        out.dyeOffer = (out.dyeOffer || []).concat(q('#view .barber-dye:not(.locked)').map(b => b.dataset.a).filter(id => D.HAIR_DYE[id].town).join()); }
      /* a town not reached yet: its card is a silhouette with ???, naming the town */
      for (const t of towns.slice(3)) delete S.towns[t]; S.town = 'willowbrook'; UI.render(true);
      const far = document.querySelector('#view .barber-cut[data-a="kingswave"]'); out.farCard = far && far.textContent; out.farBlack = !!(far && far.querySelector('.choice-art.blackout'));
      out.noSelect = !document.querySelector('#view select, #view details');
      /* preview changes nothing */
      const snap = () => JSON.stringify([DQ.S.look, DQ.S.coins, DQ.S.barber]), stats = () => JSON.stringify([DQ.pstats(), DQ.fx(), DQ.S.xp, DQ.S.inv, DQ.S.unlocked]);
      S.coins = 1000; const before = snap(), stats0 = stats(), saved0 = localStorage.getItem('dashboard-quest-save-v2');
      UI.DO.barbercut('hathair'); UI.DO.barberdye('clover');
      out.previewSame = snap() === before && localStorage.getItem('dashboard-quest-save-v2') === saved0;
      out.mirrorShows = document.querySelector('#view .barber-front img').getAttribute('src') === DQ.heroMirrorUrl({ ...S.look, style: 'hathair', hair: D.HAIR_DYE.clover.col }, 'front');
      out.label = document.querySelector('#view .barber-action .btn').textContent.trim();
      UI.DO.barberdye('hair1'); out.labelCut = document.querySelector('#view .barber-action .btn').textContent.trim();
      /* refusals: a forecast, a failed save (rolled back), a cut sold elsewhere, too few coins */
      DQ.forecasting = true; out.forecast = DQ.barberGet({ cut: 'hathair' }); DQ.forecasting = false;
      const save0 = DQ.save; DQ.save = () => false; out.failBuy = DQ.barberGet({ cut: 'hathair' }); out.failSame = snap() === before; DQ.save = save0; S = DQ.S;
      out.elsewhere = DQ.barberWhy({ cut: 'crownbraid' }); S.coins = 100; out.short = DQ.barberWhy({ cut: 'hathair' }); S.coins = 1000;
      /* buying: once, spent and saved together */
      UI.DO.barbercut('hathair'); UI.DO.barberdye('hair1'); document.querySelector('#view .barber-action [data-do="barberbuy"]').click();
      out.bought = [S.look.style, S.coins, S.barber.cuts.join()].join('|');
      const disk = JSON.parse(localStorage.getItem('dashboard-quest-save-v2')); out.savedLook = disk.look.style + '|' + disk.barber.cuts.join() + '|' + disk.coins;
      out.again = DQ.barberCost({ cut: 'hathair' });
      /* switching is free, anywhere */
      out.switch = DQ.barberGet({ cut: 'curly' }) && DQ.barberGet({ cut: 'hathair' }); out.switchCoins = S.coins;
      S.towns.mossbarrow = S.towns.mossbarrow || { visited: true, boss: false }; S.town = 'mossbarrow'; out.awayFree = DQ.barberWhy({ cut: 'hathair' }) === '' && DQ.barberCost({ cut: 'hathair' }) === 0;
      UI.render(true); out.ownedState = document.querySelector('#view .barber-cut[data-a="hathair"]').textContent.includes('Wearing');
      /* dyes */
      out.dyeElsewhere = DQ.barberWhy({ dye: 'clover' }); S.coins = 1000; out.dyeBuy = DQ.barberGet({ dye: 'mulberry' }); out.dyeState = [S.look.hair, S.coins, S.barber.dyes.join()].join('|');
      out.dyeSwitch = DQ.barberGet({ dye: 'hair2' }) && DQ.barberGet({ dye: 'mulberry' }) && S.coins === 700;
      /* big spends hold to confirm */
      S.coins = 600; S.town = 'mossbarrow'; UI.tab.barberCut = 'crownbraid'; UI.tab.barberDye = null; UI.render(true); UI.markHolds && UI.markHolds();
      out.hold = document.querySelector('#view .barber-action [data-do="barberbuy"]')?.dataset.hold;
      /* the look reaches every picture of the hero: the portrait in the top bar, the work scene, the fight stage, the house */
      S.coins = 5000; UI.renderHud && UI.renderHud(); const bust = DQ.heroBustUrl(S.look);
      out.hud = !!document.querySelector(`#hud img[src="${bust}"], #app img[src="${bust}"]`);
      const pics = L => [DQ.heroBustUrl(L), DQ.heroWorkFigureUrl(L), DQ.heroBattleUrl(L), DQ.heroFineUrl(L, 'walk', 0), DQ.heroFineUrl(L, 'front')];
      const a = pics(S.look), b = pics({ ...S.look, style: 'sides' }), c = pics({ ...S.look, hair: D.LOOKS.hair[0] });
      out.everywhere = a.every((u, i) => u && u !== b[i] && u !== c[i]);
      out.sameStats = stats() === stats0;
      /* the save check: old saves, unknown ids, a worn cut always kept */
      const st = JSON.parse(JSON.stringify(S)); delete st.barber; st.look.style = 'long'; st.look.hair = D.LOOKS.hair[3];
      const v = DQ.validateSave(st); out.oldSave = JSON.stringify(v.barber) + '|' + v.look.style + '|' + v.look.hair;
      const st2 = JSON.parse(JSON.stringify(S)); st2.barber = { cuts: ['hathair', 'nonsense', 'hathair', 5, 'sides'], dyes: ['clover', 'zzz', null] }; st2.look.style = 'kingswave'; st2.look.hair = D.HAIR_DYE.royalblue.col;
      for (const f of DQ.saveChecks) f(st2); out.cleaned = JSON.stringify(st2.barber);
      const st3 = JSON.parse(JSON.stringify(S)); st3.barber = 'rubbish'; st3.look.style = 'mohican'; st3.look.hair = D.LOOKS.hair[0]; for (const f of DQ.saveChecks) f(st3); out.cleaned3 = JSON.stringify(st3.barber) + '|' + st3.look.style;
      return out; });
    assert.equal(r.cuts, 15); assert.equal(r.dyes, 13);
    assert.equal(r.freeCuts, r.looksStyle, 'the seven starting cuts are free'); assert.equal(r.cutTowns, r.towns, 'one cut per town, in map order'); assert.equal(r.dyeTowns, r.towns, 'one dye per town');
    assert.ok(r.ascending, 'prices rise along the road'); assert.ok(r.cutPrices[0] >= 100 && r.cutPrices[0] < 1000 && r.cutPrices[7] >= 2000 && r.cutPrices[7] <= 9000, 'a few hundred to a few thousand: ' + r.cutPrices);
    assert.ok(r.freeDyes, 'the five starting colours are free'); assert.ok(r.words, 'names and lines'); assert.ok(r.says, 'every barber has a remark');
    assert.ok(r.styles, 'every cut is a drawn style'); assert.equal(r.ramps, 13, 'a ramp per colour'); assert.ok(r.drawn, `every cut x figure x view is its own picture (${r.drawnN})`); assert.ok(r.dyeDistinct, 'every dye looks different'); assert.ok(r.helmOk);
    for (const t of r.towns.split(',')) { const own = r.looksStyle.split(',').concat(r.cutTowns.split(',').map((x, i) => x === t ? ['hathair', 'crownbraid', 'pigtail', 'topknot', 'fenlank', 'flamecrest', 'tonsure', 'kingswave'][i] : null).filter(Boolean));
      assert.deepEqual(r.offers[t].split(',').sort(), own.sort(), t + ' offers the seven and its own'); }
    assert.ok(r.tab, 'a Barber category in the shop'); assert.ok(r.dyeOffer.every(x => x.split(',').length === 1), 'each barber sells one dye: ' + r.dyeOffer);
    assert.ok(r.namesTown, 'other towns’ cuts name their town'); assert.match(r.farCard, /\?\?\?/); assert.match(r.farCard, /The Hollow Crown’s barber/); assert.ok(r.farBlack, 'an unreached town’s cut is a silhouette');
    assert.ok(r.noSelect, 'no native dropdowns');
    assert.ok(r.previewSame, 'picking a card changes nothing'); assert.ok(r.mirrorShows, 'the mirror shows the preview'); assert.match(r.label, /^Buy both for ?500$/); assert.match(r.labelCut, /^Buy cut for ?300$/);
    assert.equal(r.forecast, false); assert.equal(r.failBuy, false); assert.ok(r.failSame, 'a failed save spends nothing');
    assert.equal(r.elsewhere, 'Sold in Mossbarrow.'); assert.match(r.short, /more coins/);
    assert.equal(r.bought, 'hathair|700|hathair', 'bought once'); assert.equal(r.savedLook, 'hathair|hathair|700', 'and saved'); assert.equal(r.again, 0, 'owned cuts cost nothing');
    assert.ok(r.switch); assert.equal(r.switchCoins, 700, 'switching is free'); assert.ok(r.awayFree, 'owned cuts are free at any barber'); assert.ok(r.ownedState);
    assert.equal(r.dyeElsewhere, 'Sold in Willowbrook.'); assert.ok(r.dyeBuy); assert.equal(r.dyeState, '#7e2c4e|700|mulberry'); assert.ok(r.dyeSwitch, 'dyes switch for nothing');
    assert.equal(r.hold, '1', 'a big spend holds to confirm');
    assert.ok(r.hud, 'the top bar portrait wears the cut'); assert.ok(r.everywhere, 'bust, work scene, fight stage and house all draw the cut and colour');
    assert.ok(r.sameStats, 'cosmetic only');
    assert.equal(r.oldSave, `{"cuts":[],"dyes":[]}|long|#c24a2a`, 'an old save loads unchanged');
    assert.equal(r.cleaned, '{"cuts":["hathair","kingswave"],"dyes":["clover","royalblue"]}', 'unknown ids dropped, a worn cut kept');
    assert.equal(r.cleaned3, '{"cuts":[],"dyes":[]}|tousled');
    assert.deepEqual(errors, []);
    console.log('barber: ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
