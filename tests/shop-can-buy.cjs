/* "Only what I can buy" works on every shelf that sells goods (26 Dec 2026): Equipment, Food, Supplies, Local supplies and
   Rare wares as well as Skill upgrades. It hides what you can't buy, keeps the thing you've picked where it is, and says so when
   everything is hidden. */
const { chromium } = require('playwright'), assert = require('assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message.slice(0, 200)));
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.locator('#t-new').click(); await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => { const Q = DQ, D = Q.data, S = Q.S; Q.paused = true; S.settings.notify = false; S.settings.tips = false; S.tut.hidden = true;
    for (const k of Object.keys(Q.skillLessons)) S.tut.done['lesson:' + k] = true;
    for (const t of D.TOWNS) S.towns[t.id] = { visited: true, unlocked: true, boss: true }; for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[40]; }
    for (const [id, pr] of Object.entries(D.PROJECTS)) if (!pr.relic) S.projects[id] = true; for (const q of D.QUESTS) S.q[q.id] = { s: 'done' }; S.town = 'saltmere'; });
  const shelf = async (cat, coins, on) => p.evaluate(([cat, coins, on]) => { const Q = DQ, U = Q.ui; Q.S.coins = coins; if (U.shopHideLocked() !== on) { Q.S.settings.shopHideLocked = on; U.rareFresh = true; U.shopSelected.buy = null; U.localSupply = null; }
    Q.go('shop'); cat === 'local' || cat === 'rare' ? U.DO.shoptab(cat) : U.DO.shopcategory(cat); const cards = [...document.querySelectorAll('#view .shop-stock .illustrated-choices .illustrated-card')];
    return { switch: document.querySelectorAll('#view [data-do="shophidelocked"]').length, names: cards.map(e => e.querySelector('b').textContent), ids: cards.map(e => e.dataset.a), picked: document.querySelector('#view .shop-stock .illustrated-card.selected')?.dataset.a || null,
      empty: /hidden at the moment/.test(document.querySelector('#view .shop-stock').textContent), title: document.querySelector('#view .shop-task h2')?.textContent || '' }; }, [cat, coins, on]);

  for (const cat of ['equipment', 'food', 'supplies', 'local', 'rare']) {
    const all = await shelf(cat, 1e7, false), rich = await shelf(cat, 1e7, true), poor = await shelf(cat, 0, false), none = await shelf(cat, 0, true);
    assert.equal(all.switch, 1, cat + ': one switch on the shelf');
    assert.ok(all.names.length > 0, cat + ': sells something');
    assert.deepEqual(poor.names, all.names, cat + ': with the switch off everything is listed, whatever you hold');
    assert.ok(rich.names.every(n => all.names.includes(n)) && rich.names.length <= all.names.length, cat + ': on, a part of the same shelf');
    const can = await p.evaluate(([cat, ids]) => { const Q = DQ, U = Q.ui; Q.S.coins = 1e7; return ids.map(id => cat === 'local' ? U.shopCan.local(Q.data.LOCAL_SUPPLIES.find(o => o.id === id)) : cat === 'rare' ? null : U.shopCan.buy(id)); }, [cat, rich.ids]);
    assert.ok(can.every(x => x !== false), cat + ': everything listed can be bought ' + JSON.stringify(can));
    /* the pick made while rich stays when the purse empties; nothing else does */
    assert.ok(none.names.length <= 1, `${cat}: with no coins only the pick is left (${none.names})`);
    if (none.names.length) assert.equal(none.ids[0], rich.picked, cat + ': and it is the thing that was picked');
  }
  /* switching it on lets go of a pick you can't buy, so an empty shelf says why */
  for (const cat of ['equipment', 'food', 'supplies', 'rare']) {
    await shelf(cat, 0, false); await p.locator('#view [data-do="shophidelocked"]').click(); await p.waitForTimeout(60);
    const s = await p.evaluate(() => ({ n: document.querySelectorAll('#view .shop-stock .illustrated-choices .illustrated-card').length, txt: document.querySelector('#view .shop-stock').textContent, title: document.querySelector('#view .shop-task h2')?.textContent, on: document.querySelector('#view [data-do="shophidelocked"]').getAttribute('aria-checked'), focus: document.activeElement?.dataset.do }));
    assert.equal(s.n, 0, cat + ': nothing left with no coins'); assert.match(s.txt, /hidden at the moment/, cat + ': says it is all hidden'); assert.equal(s.title, 'Nothing you can buy yet', cat);
    assert.equal(s.on, 'true', cat + ': the switch is on'); assert.equal(s.focus, 'shophidelocked', cat + ': focus stays on the switch');
    await p.locator('#view [data-do="shophidelocked"]').click(); }
  /* a route to one thing still lands on it with the switch on */
  const routed = await p.evaluate(() => { const Q = DQ, U = Q.ui; Q.S.settings.shopHideLocked = true; Q.S.coins = 0; Q.go('overview'); const id = Object.keys(Q.data.ITEMS).find(i => Q.shopStock && Q.shopStock().includes(i) && Q.data.ITEMS[i].type !== 'tool') || 'bread';
    Q.go('shop'); U.DO.shopcategory('food'); U.DO.shopselect('bread'); return { id, picked: document.querySelector('#view .shop-stock .illustrated-card.selected')?.dataset.a, title: document.querySelector('#view .shop-task h2')?.textContent }; });
  assert.equal(routed.picked, 'bread', 'a thing you were sent to is listed and picked ' + JSON.stringify(routed));
  assert.deepEqual(errors, []); await b.close();
  console.log('PASS shop: Only what I can buy on Equipment, Food, Supplies, Local supplies and Rare wares');
})().catch(e => { console.error('FAIL shop can buy: ' + (e && e.message || e)); process.exit(1); });
