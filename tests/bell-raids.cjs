/* node tests/bell-raids.cjs: the Bell Raids (owner, 21 Dec 2026, polish sweep decision 26: "After the Hollow King,
   Combat tab", "Climb until you fall", "A new museum wing only", "From your level, 25k fee", "2% less damage, set
   floors"; js/bell_raids.js). Needs the preview server (IDLEWICK_URL).
   1 before the Hollow King there is no Bell Raids tab; after, a third Combat tab after Trial tower;
   2 the page: Rook, the four twists with this week's picked, the best floor, Start (gold, 25,000 coins), the vault stair and the picked floor;
     picking a floor only selects; Start is flat without the coins;
   3 a run costs 25,000, starts the fight on floor 1 at the hero's level, and a cleared floor brings the next crew into
     the same fight (health kept), a level stronger; a captain every 10th floor with its special;
   4 an exhibit is found the first time its floor is cleared and shows in the Museum's Bell Room with its own picture;
   5 Retreat ends the run and keeps the best floor; a forecast never moves a floor;
   6 a run in progress comes back with the save, its crew at the run's level;
   7 it fits 1440 x 900 with Start on screen. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
/* the crews' twist, the bells and the entry (owner, 22 Dec 2026, programme step 4: "Pay to change it", "A bell for each
   twist"), the whole game in Node: the week's twist is free, another costs 10,000 more and is the one the run is fought
   under; floor 50 under a twist brings its bell home once and halves the entry; a run that cannot be paid or saved
   spends nothing; an unknown bell in a save is dropped */
{ const { compilePage, loadPage } = require('./page-harness.cjs'), Q = loadPage(compilePage()).ctx.DQ, D = Q.data, R = D.RAIDS; let saves = true; Q.save = () => saves;
  const S = Q.S = Q.newState('Sample'); S.settings.notify = false; for (const k of Object.keys(D.SK)) { S.unlocked[k] = true; S.xp[k] = D.XPF[99]; } S.atkXp = D.XPF[99]; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.town = 'hollow'; Q.fxDirty(); S.hp = Q.maxHp();
  const week = Q.raidMod().id, other = R.mods.find(m => m.id !== week).id, notes = []; Q.notify = n => notes.push(n);
  assert.equal(Q.raidFee(), 25000); assert.equal(Q.raidFee(other), 35000);
  S.coins = 30000; assert.equal(Q.raidStart(other), false, 'not enough for another twist'); assert.equal(S.coins, 30000);
  S.coins = 100000; saves = false; assert.equal(Q.raidStart(other), false); assert.equal(S.coins, 100000, 'a failed save spends nothing'); saves = true;
  assert.equal(Q.raidStart('nonsense'), false); assert.equal(Q.raidStart(other), true); assert.equal(S.coins, 65000); assert.equal(S.raids.run.mod, other, 'fought under the twist that was paid for');
  const clear = f => { S.raids.run.floor = f; const m = Q.raidFoe(f); for (const h of Q.killHooks) h(m); };
  clear(49); assert.deepEqual([...Q.raidBells()], []); clear(50); assert.deepEqual(Q.raidBells().map(b => b.id).join(), other); assert.equal(notes.filter(n => n.key === 'raids:bell').length, 1); assert.match(notes.find(n => n.key === 'raids:bell').text, /12,500 coins from now on/);
  clear(50); assert.equal(notes.filter(n => n.key === 'raids:bell').length, 1, 'a bell comes home once');
  Q.stopAct(true); assert.equal(Q.raidFee(), 12500, 'half price after floor 50'); assert.equal(Q.raidFee(other), 22500);
  assert.equal(Q.raidStart(), true); assert.equal(S.raids.run.mod, week, 'the week’s own by default'); clear(50); assert.equal(Q.raidBells().length, 2); Q.stopAct(true);
  Q.forecasting = true; const c = S.coins; assert.equal(Q.raidStart(), false); assert.equal(S.coins, c); Q.forecasting = false;
  S.raids.bells.nonsense = 1; Q.raidState(); assert.ok(!('nonsense' in S.raids.bells)); }

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errors.push(e.message));
    await p.goto(URL);
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden, null, { timeout: 60000 });
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true; S.tut.prepareCombat = false;
      for (let i = 0; i < 12; i++) DQ.closeModal();
      for (const k of Object.keys(D.SK)) { if (S.unlocked) S.unlocked[k] = true; S.xp[k] = D.XPF[99]; } S.atkXp = D.XPF[99];
      for (const t of Object.keys(D.TOWN)) S.towns[t] = { visited: true, boss: t !== 'hollow' }; S.town = 'hollow'; S.coins = 30000; S.inv.shark = 200; DQ.fxDirty && DQ.fxDirty(); });
    const tabs = () => p.evaluate(() => { DQ.go('combat'); DQ.ui.render(true); return [...document.querySelectorAll('#pagebar button, #subnav button')].map(x => x.textContent.trim()).filter(Boolean); });

    /* 1 */
    assert.ok(!(await tabs()).some(t => /Bell Raids/.test(t)), 'no Bell Raids tab before the Hollow King');
    await p.evaluate(() => { DQ.S.towns.hollow.boss = true; });
    const t1 = await tabs(), ti = t1.findIndex(t => /Trial tower/.test(t)), bi = t1.findIndex(t => /Bell Raids/.test(t));
    assert.ok(bi > ti && ti >= 0, 'Bell Raids sits after Trial tower: ' + t1.join(' | '));

    /* 2 */
    const pg = await p.evaluate(() => { DQ.go('bellraids'); DQ.ui.render(true); const v = document.querySelector('#view'), go = v.querySelector('[data-do="raidstart"]');
      return { cols: v.querySelectorAll('.br-page>.br-col').length, rook: !!v.querySelector('.br-rook img'), mod: (v.querySelector('.br-twist.selected small') || {}).textContent || '', go: go && { role: go.dataset.uiRole, dis: go.disabled, coins: (go.querySelector('[data-coins]') || {}).dataset?.coins, text: go.textContent },
        floors: v.querySelectorAll('.br-floor').length, sel: (v.querySelector('.br-floor.selected .br-fno') || {}).textContent, exh: v.querySelectorAll('.br-exh').length }; });
    assert.equal(pg.cols, 3, 'three columns'); assert.ok(pg.rook, 'Rook’s face'); assert.ok(pg.mod === 'This week', 'this week’s twist picked');
    assert.ok(pg.go && pg.go.role === 'commit' && !pg.go.dis && pg.go.coins === '25000', 'Start is the gold commit with its price: ' + JSON.stringify(pg.go));
    assert.equal(pg.floors, 10); assert.equal(pg.sel, '1', 'floor 1 picked first'); assert.equal(pg.exh, 20, 'twenty exhibits');
    const pick = await p.evaluate(() => { const before = DQ.S.coins; document.querySelector('.br-floor[data-a="5"]').click(); return { sel: document.querySelector('.br-floor.selected .br-fno').textContent, coins: DQ.S.coins === before, act: !DQ.act }; });
    assert.deepEqual(pick, { sel: '5', coins: true, act: true }, 'picking a floor only selects');
    const tw = await p.evaluate(() => { const c0 = DQ.S.coins, rows = [...document.querySelectorAll('.br-twist')], week = DQ.raidMod().id, other = rows.find(r => r.dataset.a !== week), id = other.dataset.a; const first = document.querySelector('.br-twist.selected').dataset.a === week; other.click();
      const out = { n: rows.length, first, sel: document.querySelector('.br-twist.selected').dataset.a === id, price: document.querySelector('[data-do="raidstart"] [data-coins]').dataset.coins, free: DQ.S.coins === c0 && !DQ.S.raids.run }; document.querySelector(`.br-twist[data-a="${week}"]`).click(); return out; });
    assert.deepEqual(tw, { n: 4, first: true, sel: true, price: '35000', free: true }, 'the week’s twist is picked first; another only changes the price');
    const poor = await p.evaluate(() => { const c = DQ.S.coins; DQ.S.coins = 100; DQ.ui.render(true); const go = document.querySelector('[data-do="raidstart"]'); const r = go.disabled; DQ.S.coins = c; DQ.ui.render(true); return r; });
    assert.ok(poor, 'Start is flat without 25,000 coins');

    /* 3 */
    const run = await p.evaluate(() => { const D = DQ.data, S = DQ.S; DQ.paused = true; S.hp = DQ.maxHp(); DQ.checkAchievements && DQ.checkAchievements(); const c0 = S.coins; const ok = DQ.raidStart(); const r = S.raids.run;
      return { ok, coins: c0 - S.coins, act: DQ.act && DQ.act.id, floor: r && r.floor, base: r && r.base, cl: DQ.combatLvl(), lvl: D.MON[DQ.act.id].cl, page: DQ.ui.view }; });
    assert.ok(run.ok, 'the run starts'); assert.equal(run.coins, 25000, 'it costs 25,000'); assert.equal(run.act, 'br_willowbrook'); assert.equal(run.floor, 1);
    assert.equal(run.base, Math.max(97, run.cl), 'floor 1 is at the hero’s level'); assert.equal(run.lvl, run.base);
    await p.evaluate(() => { DQ.paused = false; DQ.fight.hp = 1; });
    for (let t = 0; t < 100 && (await p.evaluate(() => DQ.S.raids.run && DQ.S.raids.run.floor)) < 2; t++) await p.waitForTimeout(150);
    const two = await p.evaluate(() => { DQ.paused = true; const D = DQ.data; return { floor: DQ.S.raids.run && DQ.S.raids.run.floor, act: DQ.act && DQ.act.id, best: DQ.S.raids.best, lvl: D.MON.br_mossbarrow.cl, base: DQ.S.raids.run.base, fight: !!DQ.fight }; });
    assert.equal(two.floor, 2, 'floor 1 cleared'); assert.equal(two.act, 'br_mossbarrow', 'the next crew walks into the same fight'); assert.equal(two.best, 1);
    assert.equal(two.lvl, two.base + 1, 'each floor a level stronger');
    const cap = await p.evaluate(() => { const D = DQ.data, R = D.RAIDS; return { f10: R.foeAt(10), f20: R.foeAt(20), f50: R.foeAt(50), f9: R.foeAt(9), sp: !!(D.MON.br_captain.capt && D.MON.br_captain.capt.special), inList: D.MONLIST.some(m => m.raid) }; });
    assert.deepEqual(cap, { f10: 'br_captain', f20: 'br_captain', f50: 'br_laugh', f9: 'br_willowbrook', sp: true, inList: false }, 'captains every 10th floor, the laughing captain on the 50th, none in the creature lists');

    /* 4 */
    await p.evaluate(() => { DQ.S.raids.run.floor = 3; DQ.paused = false; DQ.fight.hp = 1; });
    for (let t = 0; t < 100 && !(await p.evaluate(() => !!DQ.S.raids.got.badge_saltmere)); t++) await p.waitForTimeout(150);
    const ex = await p.evaluate(() => (DQ.paused = true, { got: !!DQ.S.raids.got.badge_saltmere, mus: DQ.museumHas && DQ.museumHas('bell:badge_saltmere'), floor: DQ.S.raids.run && DQ.S.raids.run.floor }));
    assert.ok(ex.got && ex.mus, 'floor 3’s exhibit is found and on show: ' + JSON.stringify(ex)); assert.equal(ex.floor, 4);
    const mu = await p.evaluate(() => { DQ.go('museum'); DQ.ui.render(true); const w = [...document.querySelectorAll('.mu-wing')].find(x => /Bell Room/.test(x.textContent)); const on = w && w.querySelector('.mu-t.on img');
      return { wing: !!w, count: w && w.querySelector('.mu-head .mu-n').textContent, pic: !!(on && on.src.startsWith('data:image')), alt: on && on.alt, gives: w && w.querySelector('.mu-head .mu-gives').textContent }; });
    assert.ok(mu.wing && mu.count === '1 of 20 found' && mu.pic && mu.alt === 'Saltmere crew badge', 'the Bell Room shows it with its picture: ' + JSON.stringify(mu));
    assert.ok(/Damage taken −2%/.test(mu.gives), 'the wing’s bonus');

    /* 6: the run comes back with the save */
    const before = await p.evaluate(() => { DQ.save(); return { floor: DQ.S.raids.run.floor, base: DQ.S.raids.run.base, act: DQ.act.id }; });
    await p.reload(); await p.locator('#t-cont').click(); await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden, null, { timeout: 60000 });
    /* the loop runs again from Continue, so a floor may already have fallen by the time this looks */
    const after = await p.evaluate(() => { DQ.paused = true; for (let i = 0; i < 12; i++) DQ.closeModal(); const D = DQ.data, r = DQ.S.raids.run; return { floor: r && r.floor, act: DQ.act && DQ.act.id, want: r && D.RAIDS.foeAt(r.floor), lvl: DQ.act && D.MON[DQ.act.id].cl, base: r && r.base }; });
    assert.ok(after.floor >= before.floor && after.base === before.base, 'the run survives a reload: ' + JSON.stringify([before, after])); assert.equal(after.act, after.want, 'still fighting that floor’s crew');
    assert.equal(after.lvl, after.base + after.floor - 1, 'its crew at the run’s level');

    /* 5 */
    const fc = await p.evaluate(() => { const f = DQ.S.raids.run.floor; DQ.forecasting = true; let r; try { r = DQ.nextEncounter(DQ.data.MON[DQ.act.id]); } finally { DQ.forecasting = false; } return { r, same: DQ.S.raids.run.floor === f }; });
    assert.deepEqual(fc, { r: null, same: true }, 'a forecast never moves a floor');
    const end = await p.evaluate(() => { const top = DQ.S.raids.run.floor - 1; DQ.stopAct(true); return { run: DQ.S.raids.run, best: DQ.S.raids.best, wk: DQ.S.raids.wk.best, top }; });
    assert.equal(end.run, null, 'Retreat ends the run'); assert.equal(end.best, end.top, 'the best floor is kept'); assert.equal(end.wk, end.top, 'and this week’s');

    /* 7 */
    await p.setViewportSize({ width: 1440, height: 900 });
    const fit = await p.evaluate(() => { DQ.S.coins = 30000; DQ.go('bellraids'); DQ.ui.render(true); const go = document.querySelector('[data-do="raidstart"]').getBoundingClientRect(), v = document.querySelector('.br-detail').getBoundingClientRect();
      return { go: go.bottom <= innerHeight && go.right <= innerWidth && go.top >= 0, detail: v.right <= innerWidth + 1 }; });
    assert.deepEqual(fit, { go: true, detail: true }, 'fits 1440 x 900');
    assert.deepEqual(errors, []);
    console.log('PASS bell raids: a third Combat tab after the Hollow King, a 25,000-coin run that climbs crew by crew in one fight, exhibits for the Bell Room, kept across a reload');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
