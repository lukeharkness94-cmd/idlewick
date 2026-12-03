const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({args:['--no-sandbox'], executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    await page.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/');
    await page.locator('#t-new').click();
    await page.locator('#crname').fill('Shipwright');
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => window.DQ?.S?.name === 'Shipwright');
    const results = await page.evaluate(() => {
      const q = DQ, id = 'boat_skiff';
      q.S.towns.saltmere = {visited:true};
      q.give('plank_normal', 12);
      q.give('string', 4);
      const save = q.save;
      q.save = () => false;
      const rejected = !q.fitShipPart(id, 0) && q.have('plank_normal') === 12;
      q.save = save;
      q.fitShipPart(id, 0);
      q.fitShipPart(id, 1);
      q.S.shipyard = {};
      const reloaded = q.load();
      const before = q.have(id);
      const rigged = q.fitShipPart(id, 2);
      const duplicate = q.fitShipPart(id, 2);
      q.give('plank_oak', 5);
      q.fitShipPart('boat_cog', 0);
      q.give('boat_cog', 1);
      return { reloaded, rejected, before, rigged, duplicate, hulls:q.have(id), idle:!q.act,
        refunded:q.have('plank_oak'), harbour:q.boatTier() };
    });
    assert.deepEqual(results,{reloaded:true,rejected:true,before:0,rigged:true,duplicate:false,hulls:1,idle:true,refunded:5,harbour:2});
    await page.evaluate(() => {
      DQ.go('sailing'); DQ.ui.DO.sailingdock('yard'); DQ.ui.DO.yardhull('boat_sloop');
      DQ.give('plank_maple', 10); DQ.fitShipPart('boat_sloop',0); DQ.ui.render(false);
      for (let i = 0; i < 6; i++) DQ.closeModal();
    });
    if (process.env.SHOT_DIR) await page.screenshot({path:require('node:path').join(process.env.SHOT_DIR,'sailing-shipyard.png')});
    const trips = await page.evaluate(() => {
      const q = DQ, d = q.data, s = q.S;
      s.unlocked.sailing = true;
      s.xp.sailing = d.XPF[99]; s.xp.cooking = d.XPF[40];
      s.coins = 10000;
      for (const t of d.TOWNS) s.towns[t.id] = { visited:true, boss:true };
      q.fxDirty();
      q.ui.DO.yardselect('boat_skiff');
      const base = q.KIND_EXT.sail.check('smugglers_cay');
      q.give('cloth',2); q.give('string',2); q.ui.DO.yardupgrade('boat_skiff','sails');
      const reached = q.KIND_EXT.sail.check('smugglers_cay');
      q.give('plank_normal',4); q.ui.DO.yardupgrade('boat_skiff','hold');
      q.give('bar_bronze',2); q.ui.DO.yardupgrade('boat_skiff','arms');
      const c = s.coins; q.ui.DO.yardcrew('broker','hire'); q.ui.DO.yardcrew('broker','hire');
      const paid = c-s.coins, initial = JSON.stringify(s);
      function simulate(mode) {
        q.S = JSON.parse(initial); q.fxDirty();
        q.ui.DO.voyagemode('kelp_isle',mode);
        const start = q.S.coins, initialFish = q.have('raw_mackerel'), old = Math.random;
        let seed = 7; Math.random = () => ((seed = seed*16807%2147483647)-1)/2147483646;
        try {
          for (let i=0;i<100;i++) q.KIND_EXT.sail.done({kind:'sail',id:'kelp_isle'});
        } finally { Math.random = old; }
        return { profit:q.S.stats.sailingTradeProfit || 0, weaponCargo:q.S.stats.sailingWeaponCargo || 0, coins:q.S.coins-start, fish:q.have('raw_mackerel')-initialFish };
      }
      const loot = simulate('loot'), trade = simulate('trade'), explore = simulate('explore');
      const discovered = Object.keys(q.S.shoreNotes||{}).length + Object.keys(q.S.beast.shoreSight||{}).length + Object.keys(q.S.recipes?.known||{}).length;
      return { base,reached,paid,loot,trade,explore,discovered,rare:d.DEPTH_RARE_CHANCE };
    });
    assert.ok(trips.base); assert.equal(trips.reached,''); assert.equal(trips.paid,150);
    assert.equal(trips.trade.profit,400); assert.equal(trips.loot.profit,0);
    assert.equal(trips.loot.weaponCargo,100); assert.equal(trips.trade.weaponCargo,0);
    assert.ok(trips.discovered>0); assert.equal(trips.rare,1/2000);
    console.log('100 returns per order, seed 7',JSON.stringify(trips));
    console.log('PASS shipyard contributions, failed save rollback, skiff assembly, harbour default and Carpentry handover');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
