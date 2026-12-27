/* One home per question (owner, 21 Dec 2026, polish sweep decision 24): the Collection page is folded into the Museum
   (each wing's side card shows the picked entry's odds and tries), the Hall of Creatures asks each met creature for one
   of its own drops, given from the pack, and achievements are feats only (tests/feats.cjs; the I, II and III counters went on 26 Dec 2026).
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/museum-fold.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { let S = DQ.S; const D = DQ.data, UI = DQ.ui, out = {}; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const view = () => document.querySelector('#view');
      /* the Collection is gone: no tab, its old id opens the Museum */
      DQ.go('museum'); UI.render(true); out.tabs = [...document.querySelectorAll('#pagebar button, #subnav button')].map(b => b.textContent.trim()).join('|');
      DQ.go('overview'); DQ.go('collection'); out.redirect = UI.view; out.noPage = !UI.V.collection;
      /* the Hall of Creatures: an unmet creature is unnamed; a met one names the drop it wants and gives it */
      const want = DQ.hallDrop('goblin'); out.want = want && want.id;
      UI.museumSel = 'c:goblin'; UI.render(false); out.unmet = view().querySelector('.mu-card').textContent; out.unmetGive = !!view().querySelector('[data-do="museumgive"]');
      S.beast.kills.goblin = 3; UI.render(false); out.metNoItem = view().querySelector('.mu-card').textContent; out.metNoItemGive = !!view().querySelector('[data-do="museumgive"]');
      S.inv[want.id] = 2; UI.render(false); const btn = view().querySelector('[data-do="museumgive"]'); out.btn = btn && btn.textContent; out.role = btn && btn.dataset.uiRole;
      btn.click(); out.given = S.inv[want.id]; out.has = DQ.museumHas('c:goblin'); out.after = view().querySelector('.mu-card').textContent; out.again = DQ.museumGive('goblin');
      /* a failed save gives nothing */
      S.beast.kills.wolf = 1; const w2 = DQ.hallDrop('wolf'); S.inv[w2.id] = 1; const save0 = DQ.save; DQ.save = () => false; out.failed = DQ.museumGive('wolf'); DQ.save = save0; S = DQ.S; /* the rollback restores a copy */ out.keptOnFail = S.inv[w2.id] === 1 && !DQ.hallGiven('wolf');
      /* the Trophy Hall: a boss's rare drops with their odds and victories */
      UI.museumSel = 't:grubnash'; S.beast.kills.grubnash = 2; UI.render(false); out.trophy = view().querySelector('.mu-card').textContent;
      /* Lucky finds: a spot's curio with its count toward the certain find, unnamed until found */
      const lw = D.WINGS.find(w => w.id === 'rarefinds'); out.wingName = lw.name; const e = lw.entries().find(x => !D.DEPTH_RARE[x.item].legend && !D.DEPTH_RARE[x.item].heir);
      DQ.depthState().rareProgress = { [e.item]: 120 }; UI.museumSel = e.key; UI.render(false); out.lucky = view().querySelector('.mu-card').textContent; out.luckyName = D.ITEMS[e.item].name;
      /* the Menagerie: a beast's source and odds */
      const bw = D.WINGS.find(w => w.id === 'beasts'), be = bw.entries().find(x => !x.evolved && DQ.petOdds(x.pet).p && !S.pets.owned[x.pet]); UI.museumSel = be.key; UI.render(false); out.beast = view().querySelector('.mu-card').textContent;
      /* the card fits the window */
      const c = view().querySelector('.mu-card').getBoundingClientRect(); out.fits = c.bottom <= innerHeight + 1;
      /* achievements: feats only */
      const ids = new Set(D.ACH.map(a => a.id)); out.achN = D.ACH.length;
      out.retired = ['fishing_10', 'fishing_30', 'fishing_60', 'adv_10', 'adv_75', 'boss_grubnash', 'quests_1', 'quests_5', 'quests_10', 'field_notes', 'naturalist', 'lorekeeper', 'beast_master', 'kill_50', 'catch_100', 'dbl_xp', 'first_buy', 'earn_1000'].filter(x => ids.has(x));
      out.kept = ['fishing_99', 'athletics_99', 'adv_99', 'legend_hunter', 'visit_all', 'die_1'].filter(x => !ids.has(x)); out.qm = D.ACH.some(a => a.name === 'Questmaster');
      /* an old save that earned a retired one keeps it quietly and the page still draws */
      S.ach.boss_grubnash = 1; S.ach.fishing_10 = 1; const coins = S.coins; DQ.checkAch(); out.coinsKept = S.coins >= coins; DQ.go('achievements'); UI.render(true); out.achHead = [...view().querySelectorAll('.ach-page header')].map(h => h.textContent).join(', ');
      /* an old save's broken gifts are cleaned */
      S.museum.gifts = [1, 2]; out.giftsClean = !DQ.hallGiven('goblin') && !Array.isArray(S.museum.gifts);
      return out; });
    assert.ok(!/Collection/.test(r.tabs), 'no Collection tab: ' + r.tabs); assert.equal(r.redirect, 'museum'); assert.ok(r.noPage);
    assert.ok(r.want, 'the goblin asks for a drop');
    assert.ok(!/Goblin/.test(r.unmet) && !r.unmetGive, 'an unmet creature is not named and asks for nothing: ' + r.unmet);
    assert.match(r.metNoItem, /The hall would like/); assert.match(r.metNoItem, /None held/); assert.ok(!r.metNoItemGive);
    assert.match(r.btn, /^Give /); assert.equal(r.role, 'commit', 'the give button is gold');
    assert.equal(r.given, 1, 'one is given'); assert.ok(r.has, 'the entry is recorded'); assert.match(r.after, /Given: /); assert.equal(r.again, false, 'once only');
    assert.equal(r.failed, false); assert.ok(r.keptOnFail, 'a failed save gives nothing');
    assert.match(r.trophy, /Rare drops/); assert.match(r.trophy, /chance per victory/); assert.match(r.trophy, /2 victories so far/);
    assert.equal(r.wingName, 'Lucky finds'); assert.match(r.lucky, /120 of 4,000 so far/); assert.ok(!r.lucky.includes(r.luckyName), 'an unfound lucky find is not named');
    assert.match(r.beast, /How to get this beast/); assert.match(r.beast, /chance per/);
    assert.ok(r.fits, 'the side card fits the window');
    assert.deepEqual(r.retired, [], 'retired achievements are gone'); assert.deepEqual(r.kept, [], 'feats stay'); assert.ok(r.qm, 'Questmaster stays');
    assert.equal(r.achN, 39, 'a tile for each of the 22 skills and seventeen feats'); assert.ok(r.coinsKept); assert.match(r.achHead, /Level 99\d+ of 22, Feats\d+ of 17/);
    assert.ok(r.giftsClean);
    assert.deepEqual(errors, []);
    console.log('PASS museum fold: Collection folded into the Museum, the hall asks for drops, achievements are feats');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
