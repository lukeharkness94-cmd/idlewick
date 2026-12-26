/* Arrow keys in lists of choices (js/choice_keys.js, programme step 12): a list is one stop for Tab, on what is picked; the
   arrows, Home and End move along it by where things are on screen; Enter picks; a radio option is picked as it's landed on;
   a pop-up still keeps Tab inside it; and menus with arrows of their own are left alone. */
const assert = require('node:assert/strict'), { chromium } = require('playwright');
(async () => { const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), errs = [];
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(30000);
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.waitForSelector('[role="radio"][data-kit]');
  const now = () => p.evaluate(() => { const e = document.activeElement; return { tag: e.tagName, do: e.dataset.do || '', a: e.dataset.a || '', kit: e.dataset.kit || '', pick: e.dataset.pick || '', text: e.textContent.trim().slice(0, 30) }; });
  /* the opening's letter: three weapons, one stop, picked as you land, and the focus stays though the letter is drawn again */
  await p.locator('[role="radio"][aria-checked="true"][data-kit]').focus(); const kits = await p.evaluate(() => [...document.querySelectorAll('[data-kit]')].map(e => e.dataset.kit)), k0 = (await now()).kit;
  await p.keyboard.press('ArrowRight'); const k1 = await now(); assert.equal(k1.kit, kits[(kits.indexOf(k0) + 1) % kits.length]); assert.equal(await p.locator('[data-kit][aria-checked="true"]').getAttribute('data-kit'), k1.kit, 'landing on it picks it');
  for (let i = 0; i < kits.length - 1; i++) await p.keyboard.press('ArrowRight'); assert.equal((await now()).kit, k0, 'it goes round');
  await p.keyboard.press('Tab'); assert.notEqual((await now()).kit ? 'kit' : '', 'kit', 'one stop for the three');
  await p.locator('#cr-go').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => { const Q = DQ, S = Q.S, D = Q.data; S.settings.notify = false; S.settings.tips = false; S.tut.hidden = true; S.coins = 5e5; for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[60]; } for (const t of D.TOWNS) S.towns[t.id] = { visited: true, unlocked: true, boss: true }; for (const id of Object.keys(D.ITEMS).slice(0, 30)) S.inv[id] = 3; Q.closeModal(); });
  const go = async (v, f) => { await p.evaluate(([v, f]) => { DQ.closeModal(); DQ.go(v); if (f) DQ.ui.DO[f[0]](f[1], f[2]); DQ.ui.render(true); }, [v, f]); await p.waitForTimeout(200); };
  /* a list of rows, and Enter picks */
  await go('woodcutting'); const cards = '#view .illustrated-card[data-ui-role="select"]';
  const n = await p.locator(cards).count(); assert.ok(n > 5); await p.locator(cards).first().focus(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown');
  const third = await p.evaluate(s => [...document.querySelectorAll(s)].indexOf(document.activeElement), cards); assert.equal(third, 2, 'down goes down the list'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  assert.equal(await p.evaluate(s => [...document.querySelectorAll(s)].findIndex(e => e.dataset.uiSelected === 'true'), cards), 2, 'Enter picks');
  await p.keyboard.press('End'); assert.equal(await p.evaluate(s => [...document.querySelectorAll(s)].indexOf(document.activeElement), cards), n - 1); await p.keyboard.press('Home'); assert.equal(await p.evaluate(s => [...document.querySelectorAll(s)].indexOf(document.activeElement), cards), 0);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(s => [...document.querySelectorAll(s)].includes(document.activeElement), cards), false, 'Tab leaves the list');
  await p.keyboard.press('Shift+Tab'); assert.equal(await p.evaluate(s => [...document.querySelectorAll(s)].findIndex(e => e === document.activeElement), cards) >= 0, true, 'and comes back into it');
  /* the backpack's grid moves by rows */
  await go('character'); const slots = '#packgrid button.slot'; await p.locator(slots).nth(1).focus(); await p.keyboard.press('ArrowDown');
  const grid = await p.evaluate(s => { const l = [...document.querySelectorAll(s)], a = l[1].getBoundingClientRect(), f = document.activeElement.getBoundingClientRect(); return { same: Math.abs(a.left - f.left) < 4, below: f.top > a.top + 10, in: l.includes(document.activeElement) }; }, slots); assert.deepEqual(grid, { same: true, below: true, in: true });
  await p.keyboard.press('ArrowUp'); assert.equal(await p.evaluate(s => [...document.querySelectorAll(s)].indexOf(document.activeElement), slots), 1);
  /* the rail is a list too: from its top, one Tab is out of it */
  const rail = await p.evaluate(() => { const l = [...document.querySelectorAll('#skilldock button.dk')]; l[0].focus(); return l.length; }); assert.ok(rail > 15); await p.keyboard.press('ArrowDown'); assert.equal(await p.evaluate(() => [...document.querySelectorAll('#skilldock button.dk')].indexOf(document.activeElement)), 1);
  /* few stops on a page that had dozens */
  await go('shop', ['shopcategory', 'equipment']); const stops = await p.evaluate(() => { DQ.ui.choiceStops(document.body); return DQ.ui.choiceLists(document.body).map(l => ({ n: l.length, stops: l.filter(e => e.tabIndex === 0).length })); }); assert.ok(stops.length >= 2); assert.ok(stops.every(l => l.stops === 1), 'one stop each: ' + JSON.stringify(stops));
  /* pick, then confirm, in a pop-up: the arrows highlight, nothing is committed, Tab stays inside */
  await p.evaluate(() => { const U = DQ.ui; window.__did = []; U.DO.testpick = (a, id) => window.__did.push(id); DQ.modal({ title: 'Which?', body: U.pickConfirm({ key: 'tk', act: 'testpick', a: 'x', opts: ['One', 'Two', 'Three'].map((l, i) => ({ id: 'o' + i, label: l })), confirm: 'Take' }), actions: [{ label: 'Later' }] }); });
  await p.locator('.pc-opt').first().focus(); await p.keyboard.press('ArrowRight'); const two = await now(); assert.equal(two.pick, 'o1'); assert.equal(await p.locator('.pc-opt[aria-checked="true"]').getAttribute('data-pick'), 'o1'); assert.deepEqual(await p.evaluate(() => window.__did), [], 'only highlighted');
  for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); assert.ok(await p.evaluate(() => !!document.activeElement.closest('.modal')), 'Tab stays in the pop-up'); }
  for (let i = 0; i < 5; i++) { await p.keyboard.press('Shift+Tab'); assert.ok(await p.evaluate(() => !!document.activeElement.closest('.modal'))); }
  await p.locator('.pc-go').focus(); await p.keyboard.press('Enter'); assert.deepEqual(await p.evaluate(() => window.__did), ['o1']);
  await b.close(); assert.deepEqual(errs, []); console.log('PASS choice keys: one stop a list, arrows by rows, Enter picks, pop-ups keep Tab'); })().catch(e => { console.error(e); process.exit(1); });
