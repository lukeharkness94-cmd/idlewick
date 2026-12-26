/* Sell spare (owner, 11 Dec 2026; js/sell_spare.js): the backpack's Sell spare sells junk, gear worse than what is
   worn and extra copies beyond one, after a sheet that lists each thing, why, and the total. It never sells what is
   worn, the better or only copy of a piece, a weapon of another style, named or rare-or-better gear, inscribed
   copies, or anything still needed; the sheet is the confirm; the sale stops if the list changed.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/sell-spare.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const S = DQ.S, D = DQ.data; DQ.paused = true; S.tut.hidden = true; S.settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const sk of D.SKILLS) { S.unlocked[sk.id] = true; S.xp[sk.id] = D.XPF[40]; }
      const named = Object.keys(D.ITEMS).find(i => D.ITEMS[i].unique && D.ITEMS[i].slot === 'weapon');
      S.inv = { bronze_sword: 2, iron_sword: 1, steel_sword: 2, bow_oak: 1, bronze_helm: 1, steel_helm: 1, burnt: 5, [named]: 2, potion_heal: 3, log_normal: 20 }; S.bank = { bronze_sword: 1, iron_helm: 1 };
      S.equip.weapon = 'iron_sword'; S.equip.head = 'iron_helm';
      S.gearInscriptions = []; const q = DQ.spareSale(), by = Object.fromEntries(q.rows.map(x => [x.id, x]));
      return { by, named, total: q.coins, sum: q.rows.reduce((t, x) => t + DQ.sellPrice(x.id) * x.n, 0) }; });
    assert.equal(r.by.bronze_sword?.n, 3, 'worse gear: every copy, pack and bank'); assert.equal(r.by.bronze_sword.why, 'worse');
    assert.equal(r.by.bronze_helm?.n, 1, 'worse armour goes');
    assert.equal(r.by.steel_sword?.n, 1, 'a better piece keeps one copy');
    assert.equal(r.by.iron_sword?.n, 1, 'copies of what is worn are extra');
    assert.equal(r.by.iron_helm?.n, 1, 'a worn piece’s copy in the bank is extra too');
    assert.ok(!r.by.steel_helm && !r.by.bow_oak, 'the only copy of a better piece and a weapon of another style stay');
    assert.ok(!r.by[r.named], 'named weapons stay');
    assert.ok(!r.by.potion_heal && !r.by.log_normal, 'potions and materials stay');
    assert.equal(r.by.burnt?.why, 'junk', 'junk is included');
    assert.equal(r.total, r.sum, 'the total is the sum of the rows');
    /* the sheet lists before selling; a change stops the sale */
    await p.evaluate(() => { DQ.go('character'); DQ.ui.render(false); }); await p.waitForTimeout(300);
    await p.locator('#view [data-do="sellspare"]').first().click(); await p.waitForTimeout(300);
    assert.ok(await p.locator('.spare-sheet .spare-row').count() >= 5, 'the sheet lists what goes');
    const before = await p.evaluate(() => ({ coins: DQ.S.coins, inv: { ...DQ.S.inv } }));
    assert.equal(before.inv.bronze_sword, 2, 'opening the sheet sells nothing');
    await p.evaluate(() => DQ.give('bronze_sword', 1));
    await p.locator('.spare-foot [data-do="sellspare"]').click(); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => DQ.S.inv.bronze_sword), 3, 'a changed list is shown again, not sold');
    await p.locator('.spare-foot [data-do="sellspare"]').click(); await p.waitForTimeout(300);
    const after = await p.evaluate(() => ({ inv: DQ.S.inv, bank: DQ.S.bank, equip: [DQ.S.equip.weapon, DQ.S.equip.head] }));
    assert.deepEqual(after.equip, ['iron_sword', 'iron_helm'], 'worn gear untouched');
    assert.ok(!after.inv.bronze_sword && !after.bank.bronze_sword && after.inv.steel_sword === 1 && after.inv.steel_helm === 1 && after.inv.bow_oak === 1, 'sold exactly the spare');
    /* sales never hold (owner, 11 Dec 2026: only a spend past half your coins holds); the sheet is the confirm */
    await p.evaluate(() => { DQ.S.inv = { steel_sword: 100 }; DQ.S.equip.weapon = 'bronze_sword'; DQ.ui.render(false); }); await p.waitForTimeout(300);
    await p.locator('#view [data-do="sellspare"]').first().click(); await p.waitForTimeout(300);
    const go = p.locator('.spare-foot [data-do="sellspare"]'); assert.equal(await go.getAttribute('data-hold'), null, 'a sale does not hold');
    await go.click(); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => DQ.S.inv.steel_sword), 1, 'one click sells, keeping one');
    /* what somebody's order asks for stays, from the pack and the bank; the rest goes, and so does all of it once the order changes */
    const o = await p.evaluate(() => { const S = DQ.S, was = S.orders.slots; S.inv = { flint_charm: 3 }; S.bank = { flint_charm: 3 }; const n = () => (DQ.spareSale().rows.find(r => r.id === 'flint_charm') || { n: 0 }).n;
      S.orders.slots = [{ id: 'hettie_trinket', who: 'hettie', sk: 'crafting', key: 'flint_charm', n: 4, coins: 60, xp: 100, at: 1, done: 0 }]; const ordered = n(); S.inv = { flint_charm: 2 }; S.bank = { flint_charm: 2 }; const exact = n(); const byHand = DQ.sell('flint_charm', 1, 'pack', true) > 0 && DQ.have('flint_charm') === 3;
      S.orders.slots = []; const free = n(); S.orders.slots = was; S.bank = {}; return { ordered, exact, byHand, free }; });
    assert.deepEqual(o, { ordered: 2, exact: 0, byHand: true, free: 2 }, 'an order keeps its number and no more; selling by hand is still yours to do');
    /* nothing spare: the button is off */
    await p.evaluate(() => { DQ.closeModal(); DQ.S.inv = {}; DQ.ui.render(false); }); await p.waitForTimeout(200);
    assert.ok(await p.locator('#view [data-do="sellspare"]').first().isDisabled());
    assert.deepEqual(errors, []);
    console.log('sell-spare: worse gear and extra copies listed, totalled and sold; kept pieces kept; the sheet confirms');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
