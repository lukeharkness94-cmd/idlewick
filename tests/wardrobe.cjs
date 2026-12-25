/* The tailor (owner, 13 Dec 2026, polled: "tunics, cloaks and hats" and "a switch to show clothes over armour";
   js/wardrobe.js, the pieces drawn in js/pixel_hero_fine.js CLOTHES, what shows decided in js/pixel_runtime.js heroOpts).
   A Tailor tab in every town's shop sells that town's hat, tunic and cloak, bought once there (spent and saved together
   or not at all), then worn, swapped or taken off for nothing at any tailor; a piece from a town not reached yet is not
   shown. Every piece is drawn on the hero front and side and reaches every picture of them (the portrait, the work
   scene in each posture, the fight stage, the walk, the house); a hat presses every cut flat under it. The switch: off,
   a helm hides the hat and body armour the tunic, a cloak always shows; on, the clothes always show. Looks only. Old
   saves load unchanged; the save check drops unknown ids.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/wardrobe.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { let S = DQ.S; const D = DQ.data, A = DQ.pixelArt, UI = DQ.ui, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const towns = D.TOWNS.map(t => t.id), q = sel => [...document.querySelectorAll(sel)], W = D.WARDROBE, all = [...W, ...D.WARDROBE_MADE]; /* and the nine you make yourself at Crafting's Made to order (25 Dec 2026) */
      /* the catalogue: a hat, a tunic and a cloak a town, in map order, prices rising along the road */
      out.n = W.length; out.kinds = D.WARDROBE_KINDS.map(k => k[0]).join();
      out.perTown = towns.every(t => W.filter(x => x.town === t).map(x => x.kind).join() === 'hat,tunic,cloak');
      out.order = W.map(x => x.town).join() === towns.flatMap(t => [t, t, t]).join();
      out.rising = ['hat', 'tunic', 'cloak'].every(k => W.filter(x => x.kind === k).every((x, i, a) => !i || x.price > a[i - 1].price));
      out.prices = [Math.min(...W.map(x => x.price)), Math.max(...W.map(x => x.price))];
      out.words = W.every(x => x.name && x.line && x.line.length > 10 && x.line.length < 70) && new Set(W.map(x => x.name)).size === W.length;
      out.says = towns.every(t => D.TAILOR_SAYS[t] && D.TAILOR_SAYS[t].length > 10);
      out.sleeves = W.filter(x => x.kind === 'tunic').every(x => /^#[0-9a-f]{6}$/i.test(x.sleeve));
      /* drawn: every piece is a drawing of its kind, front and side, each its own picture */
      out.drawnKinds = all.length === W.length + 9 && all.every(x => A.HERO_CLOTHES[x.id] === x.kind) && Object.keys(A.HERO_CLOTHES).length === all.length;
      const L0 = { ...S.look }, wearing = (id, extra = {}) => ({ ...L0, ...extra, wear: id ? { [D.WARDROBE_PIECE[id].kind]: id } : undefined });
      let urls = new Set(); for (const x of W) for (const v of ['front', 'side']) urls.add(DQ.heroWardrobeUrl(wearing(x.id), v)); out.distinct = urls.size === W.length * 2;
      out.cardsDistinct = new Set(W.map(x => DQ.heroPieceUrl(wearing(x.id), x.kind))).size === W.length;
      /* a hat presses every cut flat: no hair above its row, front and profile, every figure */
      out.poke = [];
      for (const [id, [fr, sr]] of Object.entries(A.HERO_HAT_PRESS)) for (const style of A.HERO_STYLES) for (const gender of A.HERO_FIGURES) {
        const hair = (style.length + gender.length) % 5, hr = A.HAIR[hair];
        for (const [v, row] of [['front', fr], ['side', sr]]) { const s = v === 'front' ? A.hero72({ hat: id, style, gender, hair }) : A.heroSide72({ hat: id, style, gender, hair, arm: true });
          for (let y = 0; y < row; y++) for (let x = 0; x < s.w; x++) { const px = s.px[y * s.w + x]; if (px && px.r === hr) { out.poke.push(`${id} ${style} ${gender} ${v}`); y = row; break; } } } }
      out.poke = [...new Set(out.poke)].slice(0, 6);
      /* every pose the hero is drawn in: each changes with each piece (nothing in the save yet: the look is passed in) */
      const pics = L => [DQ.heroBustUrl(L), DQ.heroFineUrl(L, 'front'), DQ.heroFineUrl(L, 'front', 0, null, 2), DQ.heroFineUrl(L, 'walk', 1), DQ.heroFineUrl(L, 'side'),
        DQ.heroWorkFigureUrl(L), DQ.heroWorkFigureUrl(L, 'crouch'), DQ.heroWorkFigureUrl(L, 'kneel'), DQ.heroWorkFigureUrl(L, 'sit'), DQ.heroFrameUrl(L, 'blink', true), DQ.heroFrameUrl(L, 'yawn'),
        DQ.heroBattleUrl(L), DQ.heroBattleUrl(L, 2), DQ.heroBattleUrl(L, -1, true, 'crouch'), DQ.heroWalkUrl(L, 3), DQ.heroStrideUrl(L, 0)];
      const plain = pics(L0); out.poses = [];
      for (const x of W) { const a = pics(wearing(x.id)); a.forEach((u, i) => { if (!u || u === plain[i]) out.poses.push(x.id + ':' + i); }); }
      /* the arms the work rig and the fight stage draw wear the tunic's sleeves */
      out.rigSleeve = DQ.heroRigLook(wearing('gansey')).sleeve === D.WARDROBE_PIECE.gansey.sleeve;
      /* the switch: off, a helm hides the hat and body armour the tunic; a cloak always shows; on, the clothes show */
      const helm = Object.keys(D.ITEMS).find(id => D.ITEMS[id].slot === 'head'), body = Object.keys(D.ITEMS).find(id => D.ITEMS[id].slot === 'body');
      S.equip = Object.assign({}, S.equip, { head: helm, body }); S.settings.clothesOver = false;
      const dressed = { ...L0, wear: { hat: 'straw', tunic: 'smock', cloak: 'royal' } }, naked = { ...L0 };
      const bust = L => DQ.heroBustUrl(L), side = L => DQ.heroBattleUrl(L);
      out.offHat = bust({ ...L0, wear: { hat: 'straw' } }) === bust(naked); out.offTunic = side({ ...L0, wear: { tunic: 'smock' } }) === side(naked); out.offCloak = side({ ...L0, wear: { cloak: 'royal' } }) !== side(naked);
      S.settings.clothesOver = true; out.onHat = bust({ ...L0, wear: { hat: 'straw' } }) !== bust(naked); out.onTunic = side({ ...L0, wear: { tunic: 'smock' } }) !== side(naked);
      S.settings.clothesOver = false; delete S.equip.head; delete S.equip.body;
      out.bareHat = bust({ ...L0, wear: { hat: 'straw' } }) !== bust(naked); out.bareTunic = side({ ...L0, wear: { tunic: 'smock' } }) !== side(naked);
      /* the barber's mirror stays bareheaded */
      out.barberBare = DQ.heroMirrorUrl({ ...L0, wear: { hat: 'straw' } }) === DQ.heroMirrorUrl(naked);
      /* each town's tailor: the shop tab, the pieces of reached towns only */
      for (const t of towns) delete S.towns[t]; S.towns.willowbrook = { visited: true, boss: false };
      S.town = 'willowbrook'; S.coins = 0; UI.shopTab = 'shop'; UI.DO.shoptab('tailor'); DQ.go('shop'); UI.render(true); for (let i = 0; i < 4; i++) DQ.closeModal();
      out.tab = q('#view .shop-cats [data-a="tailor"]').length === 1 && q('#view .shop-cats [data-a="tailor"].on').length === 1;
      const ids = () => q('#view .tailor-piece').map(b => b.dataset.a);
      out.firstTown = ['hat', 'tunic', 'cloak'].map(k => { UI.DO.tailorkind(k); return ids().join(); });
      for (const t of towns.slice(0, 3)) S.towns[t] = S.towns[t] || { visited: true, boss: false }; S.town = 'saltmere'; UI.DO.tailorkind('hat'); UI.render(true);
      out.threeTowns = ids().join(); out.unseen = !document.querySelector('#view').textContent.includes('Fur-lined hood') && !document.querySelector('#view').textContent.includes('Cold Edge');
      out.namesTown = document.querySelector('#view .tailor-piece[data-a="straw"]').textContent.includes('Withy Green’s tailor');
      out.noSelect = !document.querySelector('#view select, #view details');
      /* preview changes nothing */
      const snap = () => JSON.stringify([DQ.S.look, DQ.S.coins, DQ.S.wardrobe]), stats = () => JSON.stringify([DQ.pstats(), DQ.fx(), DQ.S.xp, DQ.S.inv, DQ.S.unlocked, DQ.S.equip]);
      S.coins = 3000; const before = snap(), stats0 = stats(), saved0 = localStorage.getItem('dashboard-quest-save-v2');
      UI.DO.tailorpick('souwester'); out.previewSame = snap() === before && localStorage.getItem('dashboard-quest-save-v2') === saved0;
      out.mirror = document.querySelector('#view .barber-front img').getAttribute('src') === DQ.heroWardrobeUrl({ ...S.look, wear: { hat: 'souwester', tunic: null, cloak: null } }, 'front');
      out.label = document.querySelector('#view .barber-action .btn').textContent.trim();
      UI.DO.tailorpick('straw'); out.labelElsewhere = document.querySelector('#view .barber-action .btn').textContent.trim();
      /* refusals: a forecast, a failed save (rolled back), sold elsewhere, too few coins */
      DQ.forecasting = true; out.forecast = DQ.wardrobeWear('hat', 'souwester'); DQ.forecasting = false;
      const save0 = DQ.save; DQ.save = () => false; out.failBuy = DQ.wardrobeWear('hat', 'souwester'); out.failSame = snap() === before; DQ.save = save0; S = DQ.S;
      out.elsewhere = DQ.wardrobeWhy('straw'); S.coins = 100; out.short = DQ.wardrobeWhy('souwester'); S.coins = 3000;
      out.wrongKind = DQ.wardrobeWear('tunic', 'souwester');
      /* buying: once, worn at once, saved */
      UI.DO.tailorpick('souwester'); document.querySelector('#view .barber-action [data-do="tailorbuy"]').click();
      out.bought = [S.look.wear && S.look.wear.hat, S.coins, S.wardrobe.owned.join()].join('|');
      const disk = JSON.parse(localStorage.getItem("dashboard-quest-save-v2")); out.saved = disk.look.wear && disk.look.wear.hat + '|' + disk.wardrobe.owned.join() + '|' + disk.coins;
      out.again = DQ.wardrobeWhy('souwester');
      out.hud = !!document.querySelector(`#hud img[src="${DQ.heroBustUrl(S.look)}"], #app img[src="${DQ.heroBustUrl(S.look)}"]`);
      /* wearing, swapping and taking off are free, at any tailor */
      S.coins = 3000; out.cloak = DQ.wardrobeWear('cloak', 'oilskin') && S.coins === 2150; S.town = 'willowbrook';
      out.swap = DQ.wardrobeWear('hat', null) && DQ.wardrobeWear('hat', 'souwester') && DQ.wardrobeWear('cloak', null) && S.coins === 2150;
      out.wear = JSON.stringify(S.look.wear); UI.render(true); UI.DO.tailorkind('hat'); out.wearingState = document.querySelector('#view .tailor-piece[data-a="souwester"]').textContent.includes('Wearing');
      DQ.wardrobeWear('hat', null); out.allOff = S.look.wear === undefined && S.wardrobe.owned.length === 2;
      /* the switch on the page */
      const sw0 = !!S.settings.clothesOver; UI.DO.tailorover(); out.switch = S.settings.clothesOver === !sw0 && JSON.parse(localStorage.getItem('dashboard-quest-save-v2')).settings.clothesOver === !sw0; UI.DO.tailorover();
      /* big spends hold to confirm */
      S.coins = 1300; S.towns.ironpeak = { visited: true, boss: false }; S.town = 'ironpeak'; UI.DO.tailorkind('cloak'); UI.DO.tailorpick('bearskin'); UI.markHolds && UI.markHolds();
      out.hold = document.querySelector('#view .barber-action [data-do="tailorbuy"]')?.dataset.hold;
      out.sameStats = stats() === stats0;
      /* the save check: old saves, unknown ids, a worn piece kept, the switch a boolean */
      const st = JSON.parse(JSON.stringify(S)); delete st.wardrobe; delete st.look.wear; delete st.settings.clothesOver; const v = DQ.validateSave(st);
      out.oldSave = JSON.stringify(v.wardrobe) + '|' + JSON.stringify(v.look.wear) + '|' + v.settings.clothesOver;
      const st2 = JSON.parse(JSON.stringify(S)); st2.wardrobe = { owned: ['straw', 'nonsense', 'straw', 5] }; st2.look.wear = { hat: 'royal', tunic: 'gansey', cloak: 'zzz', shoes: 'x' }; st2.settings.clothesOver = 'yes';
      for (const f of DQ.saveChecks) f(st2); out.cleaned = JSON.stringify(st2.wardrobe) + '|' + JSON.stringify(st2.look.wear) + '|' + st2.settings.clothesOver;
      const st3 = JSON.parse(JSON.stringify(S)); st3.wardrobe = 'rubbish'; st3.look.wear = 'hat'; for (const f of DQ.saveChecks) f(st3); out.cleaned3 = JSON.stringify(st3.wardrobe) + '|' + JSON.stringify(st3.look.wear);
      return out; });
    assert.equal(r.n, 24); assert.equal(r.kinds, 'hat,tunic,cloak'); assert.ok(r.perTown, 'a hat, a tunic and a cloak in every town'); assert.ok(r.order, 'in map order');
    assert.ok(r.rising, 'prices rise along the road'); assert.ok(r.prices[0] >= 100 && r.prices[0] < 500 && r.prices[1] >= 2000 && r.prices[1] <= 9000, 'a few hundred to a few thousand: ' + r.prices);
    assert.ok(r.words, 'names and short lines'); assert.ok(r.says, 'every tailor has a remark'); assert.ok(r.sleeves, 'every tunic has its sleeves');
    assert.ok(r.drawnKinds, 'every piece is drawn, of its kind'); assert.ok(r.distinct, 'every piece front and side is its own picture'); assert.ok(r.cardsDistinct, 'every card its own picture');
    assert.deepEqual(r.poke, [], 'no cut pokes through a hat');
    assert.deepEqual(r.poses, [], 'every piece reaches every picture of the hero');
    assert.ok(r.rigSleeve, 'the rig’s arms wear the tunic');
    assert.ok(r.offHat && r.offTunic && r.offCloak, 'switch off: armour shows, the cloak too'); assert.ok(r.onHat && r.onTunic, 'switch on: clothes over armour'); assert.ok(r.bareHat && r.bareTunic, 'no armour: the clothes show');
    assert.ok(r.barberBare, 'the barber’s mirror stays bareheaded');
    assert.ok(r.tab, 'a Tailor category in the shop'); assert.deepEqual(r.firstTown, ['none,straw', 'none,smock', 'none,homespun'], 'a new hero sees only Withy Green’s');
    assert.equal(r.threeTowns, 'none,souwester,straw,flatcap', 'this town’s first, then the reached towns’, in map order'); assert.ok(r.unseen, 'a town not reached keeps its stock to itself');
    assert.ok(r.namesTown, 'another town’s piece names its tailor'); assert.ok(r.noSelect, 'no native dropdowns');
    assert.ok(r.previewSame, 'picking a card changes nothing'); assert.ok(r.mirror, 'the mirror tries it on'); assert.match(r.label, /^Buy and wear for ?550$/); assert.equal(r.labelElsewhere, 'Sold in Withy Green');
    assert.equal(r.forecast, false); assert.equal(r.failBuy, false); assert.ok(r.failSame, 'a failed save spends nothing');
    assert.equal(r.elsewhere, 'Sold in Withy Green.'); assert.match(r.short, /more coins/); assert.equal(r.wrongKind, false);
    assert.equal(r.bought, 'souwester|2450|souwester', 'bought once and worn'); assert.equal(r.saved, 'souwester|souwester|2450', 'and saved'); assert.equal(r.again, '', 'owned pieces are free');
    assert.ok(r.hud, 'the top bar portrait wears it');
    assert.ok(r.cloak, 'a cloak bought'); assert.ok(r.swap, 'swapping and taking off are free, anywhere'); assert.equal(r.wear, '{"hat":"souwester","tunic":null,"cloak":null}'); assert.ok(r.wearingState);
    assert.ok(r.allOff, 'taking everything off keeps what you own'); assert.ok(r.switch, 'the switch is saved');
    assert.equal(r.hold, '1', 'a big spend holds to confirm'); assert.ok(r.sameStats, 'looks only');
    assert.equal(r.oldSave, '{"owned":[]}|undefined|undefined', 'an old save loads unchanged');
    assert.equal(r.cleaned, '{"owned":["straw","gansey"]}|{"hat":null,"tunic":"gansey","cloak":null}|false', 'unknown ids dropped, a worn piece kept');
    assert.equal(r.cleaned3, '{"owned":[]}|undefined');
    assert.deepEqual(errors, []);
    console.log('wardrobe: ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
