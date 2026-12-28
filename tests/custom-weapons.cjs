/* Weapons made your own (owner, 18 Dec 2026, Step 5; js/custom_weapons.js, js/pixel_custom_weapons.js):
   1  the standard ladders' weapons and the infused tiers above them (26 Dec 2026) take a grip and a finish; named weapons
      and the hornbows do not
   2  a build is its own item with the base weapon's stats, equip level, style and kind; rarity follows the blade
   3  the forge makes the build at once for the recipe's metal and two planks of the wood; no planks, no build; the quest
      event names the recipe's own weapon; the plain recipe still makes the plain weapon
   4  the checkpoint: two identical swords; one refitted and finished; both banked, taken out, the finished one worn;
      after a reload only the chosen copy keeps its grip and finish
   5  refit and finish are paid once, gated (anvil rank for the tier, coins, bars, planks), keep an inscription, and a
      failed save changes nothing
   6  the grip heals on every Nth ordinary win, never above full and never on a boss; the finish adds 5% combat XP in
      ordinary fights only
   7  each build has its own 16 x 16 and 64 x 64 drawing; Smithing's Forge category shows the anvil, and the shop's
      weapon opens it on that weapon
   8  Crafting's Workbench: bows, crossbows, staves and wands on the bench; a bow made with an oak stock pays Crafting XP;
      the shop's bow opens the bench on it
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/custom-weapons.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click();
    for (let i = 0; i < 8 && !(await p.evaluate(() => window.DQ && DQ.started)); i++) { const g = p.locator('#cr-go'); if (await g.count() && await g.isVisible()) await g.click(); await p.waitForTimeout(300); }
    const r = await p.evaluate(async () => {
      const S = () => DQ.S, D = DQ.data, UI = DQ.ui, out = {}; DQ.paused = true; S().tut.hidden = true; S().settings.notify = false; for (let i = 0; i < 12; i++) DQ.closeModal();
      const wait = ms => new Promise(r => setTimeout(r, ms));
      /* 1 which weapons */
      out.bases = ['bronze_sword', 'astral_hammer', 'iron_knives', 'fine_sword_15', 'bow_elder', 'crossbow_oak', 'staff_normal', 'wand_magic', 'voidsteel_sword', 'starmetal_bow'].map(DQ.customBase);
      out.notBases = ['barnacle_cutlass', 'hornbow_yew', 'arrow_bronze', 'bronze_helm'].map(DQ.customBase);
      out.badIds = ['iron_sword__teak', 'iron_sword__mw__oak', 'iron_sword__oak__oak', 'barnacle_cutlass__oak', 'bronze_helm__oak'].map(id => DQ.ensureBuild(id) || !!D.ITEMS[id]);
      /* 2 a build is the base weapon */
      DQ.ensureBuild('iron_sword__oak__mw'); const a = D.ITEMS.iron_sword, b = D.ITEMS.iron_sword__oak__mw;
      out.same = [JSON.stringify(a.b) === JSON.stringify(b.b), JSON.stringify(a.req) === JSON.stringify(b.req), a.style === b.style, a.slot === b.slot, a.tier === b.tier, b.name + '. ' + DQ.buildLine(b.id), DQ.itemRarityTier('iron_sword__oak__mw') === DQ.itemRarityTier('iron_sword')];
      out.names = ['bow_oak__yew', 'staff_oak__elder', 'iron_knives__maple'].map(id => (DQ.ensureBuild(id), DQ.fullName(id)));
      /* 3 forge your own */
      S().unlocked.smithing = true; DQ.addXp('smithing', 80000); DQ.addXp('melee', 20000); DQ.addXp('hitpoints', 20000); DQ.give('bar_iron', 10);
      out.noPlanks = DQ.forgeWeapon('iron_sword', 'oak', false).ok;
      DQ.give('plank_oak', 2); let qev = []; const q0 = DQ.qev; DQ.qev = (ev, id, n) => { qev.push(id); return q0(ev, id, n); };
      const fw = DQ.forgeWeapon('iron_sword', 'oak', false); DQ.qev = q0;
      out.forged = [fw.ok, DQ.have('iron_sword__oak'), DQ.have('plank_oak'), qev.includes('iron_sword'), DQ.have('iron_sword')];
      out.plainRecipe = [DQ.canMake(D.RECIPES.smith_iron_sword), Object.keys(DQ.recipeOut(D.RECIPES.smith_iron_sword))[0]];
      DQ.take('iron_sword__oak', DQ.have('iron_sword__oak'));
      /* 4 the checkpoint: two identical swords, one refitted and finished, banked, worn, reloaded */
      DQ.give('iron_sword', 2); DQ.give('plank_oak', 2); S().coins = 5000; S().smithGear = { anvil: 0, hammer: 0 };
      const refit = DQ.refitWeapon('iron_sword', 'pack', 'oak');
      out.refit = [refit.ok, DQ.pack('iron_sword'), DQ.pack('iron_sword__oak'), DQ.have('plank_oak')];
      out.noAnvil = DQ.finishWeapon('iron_sword__oak', 'pack');
      S().smithGear.anvil = 1; const coins0 = S().coins, bars0 = DQ.have('bar_iron'), cost = DQ.mwCost('iron_sword__oak');
      const fin = DQ.finishWeapon('iron_sword__oak', 'pack');
      out.finish = [fin.ok, fin.id, DQ.pack('iron_sword__oak__mw'), DQ.pack('iron_sword__oak'), coins0 - S().coins === cost.coins, bars0 - DQ.have('bar_iron') === 2, cost.coins === 5 * D.ITEMS.iron_sword.buy];
      /* Masterwork II and III: each laid on the one before, three times the coins and twice the bars; no fourth */
      S().coins = 1e7; DQ.give('bar_iron', 20); DQ.give('crown_coral', 2); DQ.give('edge_pearl', 2); const c2 = DQ.mwCost('iron_sword__oak__mw', 2), c3 = DQ.mwCost('iron_sword__oak__mw', 3);
      const f2 = DQ.finishWeapon('iron_sword__oak__mw', 'pack'), f3 = DQ.finishWeapon('iron_sword__oak__mw2', 'pack'), f4 = DQ.finishWeapon('iron_sword__oak__mw3', 'pack');
      out.higher = [c2.coins === 3 * cost.coins, c3.coins === 9 * cost.coins, c2.bar_iron, c3.bar_iron, f2.id, f3.id, f4.ok, DQ.fullName('iron_sword__oak__mw3'), DQ.pack('iron_sword__oak__mw3')];
      DQ.take('iron_sword__oak__mw3', 1); DQ.ensureBuild('iron_sword__oak__mw'); DQ.give('iron_sword__oak__mw', 1); S().coins = 0;
      out.twice = DQ.finishWeapon('iron_sword__oak__mw', 'pack').ok;
      DQ.deposit('iron_sword', 1); DQ.deposit('iron_sword__oak__mw', 1); out.banked = [S().bank.iron_sword, S().bank.iron_sword__oak__mw, DQ.pack('iron_sword'), DQ.pack('iron_sword__oak__mw')];
      DQ.withdraw('iron_sword', 1); DQ.withdraw('iron_sword__oak__mw', 1); out.equip = DQ.equipItem('iron_sword__oak__mw'); out.equip = out.equip && out.equip.ok || JSON.stringify(out.equip);
      out.saved = DQ.save(); delete D.ITEMS.iron_sword__oak__mw; delete D.ITEMS.iron_sword__oak; out.loaded = DQ.load();
      out.after = [S().equip.weapon, DQ.pack('iron_sword'), !!D.ITEMS.iron_sword__oak__mw, D.ITEMS.iron_sword__oak__mw && D.ITEMS.iron_sword__oak__mw.build.mw, DQ.buildOf('iron_sword').mw, DQ.buildOf('iron_sword').grip];
      /* 5 refit keeps the finish and the inscription; a failed save changes nothing */
      DQ.unequip('weapon'); S().gearInscriptions = [{ serial: 1, effect: 'ward', item: 'iron_sword__oak__mw', place: 'pack' }]; S().nextInscription = 1; DQ.give('plank_yew', 2);
      const rf = DQ.refitWeapon('iron_sword__oak__mw', 'pack', 'yew');
      out.keep = [rf.ok, rf.id, S().gearInscriptions[0].item, DQ.pack('iron_sword__yew__mw')];
      const plain = DQ.refitWeapon('iron_sword__yew__mw', 'pack', null); out.plain = [plain.ok, plain.id, DQ.have('plank_yew')];
      const before = JSON.stringify([S().inv, S().coins]), save0 = DQ.save; DQ.save = () => false; DQ.give('plank_oak', 2);
      const snap = JSON.stringify([S().inv, S().coins]); const failed = DQ.refitWeapon('iron_sword', 'pack', 'oak'); DQ.save = save0;
      out.rollback = [failed.ok, JSON.stringify([S().inv, S().coins]) === snap];
      /* 6 the grip's heal and the finish's XP */
      DQ.ensureBuild('iron_sword__oak'); DQ.give('iron_sword__oak', 1); DQ.equipItem('iron_sword__oak'); S().grip = { n: 0 };
      const ord = D.MON[Object.keys(D.MON).find(k => !D.MON[k].boss && !D.MON[k].mini && !D.MON[k].tower && !D.MON[k].champ)], boss = Object.values(D.MON).find(m => m.boss);
      const max = DQ.maxHp(); S().hp = max - 3; for (let i = 0; i < 4; i++) DQ.beastVictory({}, ord); out.heal4 = S().hp; DQ.beastVictory({}, ord); out.heal5 = S().hp;
      for (let i = 0; i < 10; i++) DQ.beastVictory({}, boss); out.bossHeal = [S().hp, S().grip.n];
      S().hp = max; for (let i = 0; i < 5; i++) DQ.beastVictory({}, ord); out.full = S().hp === max;
      DQ.ensureBuild('iron_sword__mw'); DQ.give('iron_sword__mw', 1); DQ.equipItem('iron_sword__mw');
      DQ.act = { kind: 'fight', id: ord.id }; DQ.fight = { id: ord.id }; const xo = DQ.extraXp('melee'), xs = DQ.extraXp('smithing');
      DQ.act = { kind: 'fight', id: boss.id }; DQ.fight = { id: boss.id }; const xb = DQ.extraXp('melee'); DQ.equipItem('iron_sword'); DQ.act = { kind: 'fight', id: ord.id }; DQ.fight = { id: ord.id }; const xp = DQ.extraXp('melee'); DQ.act = null; DQ.fight = null;
      out.xp = [+(xo - xp).toFixed(3), +(xb - xp).toFixed(3), xs === DQ.extraXp('smithing')];
      out.xpUp = ['iron_sword__mw2', 'iron_sword__mw3'].map(id => { DQ.ensureBuild(id); DQ.give(id, 1); DQ.equipItem(id); DQ.act = { kind: 'fight', id: ord.id }; DQ.fight = { id: ord.id }; const v = +(DQ.extraXp('melee') - xp).toFixed(3); DQ.act = null; DQ.fight = null; return v; });
      /* 7 art and the forge's panel */
      const A = DQ.pixelArt, u = ['iron_sword', 'iron_sword__oak', 'iron_sword__elder', 'iron_sword__mw', 'bow_oak__yew', 'iron_sword__mw2', 'iron_sword__mw3'].map(id => (DQ.ensureBuild(id), A.itemBigUrl(id))), s = ['iron_sword', 'iron_sword__oak', 'iron_sword__mw'].map(A.itemUrl);
      out.art = [u.every(Boolean), new Set(u).size, new Set(s).size, ['blade', 'grip', 'finish'].every(l => !!A.customLayerUrl('iron_sword__oak__mw', l))];
      DQ.go('smithing'); await wait(200); const fc = document.querySelector('#pagebar [data-b="forge"]'); if (fc) fc.click(); await wait(250);
      const kinds = [...document.querySelectorAll('.forge-flow [data-do="forgekind"]')].map(x => x.dataset.a);
      out.panel = [!!fc, kinds.join(','), !!document.querySelector('.forge-stage .forge-anvil'), !!document.querySelector('.forge-piece .fp-sh-top') && !!document.querySelector('.forge-hit-top[data-do="forgepart"]'), !!document.querySelector('.forge-go'), !document.querySelector('.custom-weapon')];
      /* the plain recipe page has no grip picker any more */
      UI.forge.open = false; UI.taskChoice.smithing = 'smith_iron_sword'; DQ.go('smithing'); await wait(200);
      out.noOldPanel = !document.querySelector('.custom-weapon') && !document.querySelector('[data-do="forgegrip"]');
      UI.shopTab = 'buy'; UI.shopCategory = 'equipment'; UI.shopSelected.buy = 'bronze_sword'; DQ.go('shop'); await wait(250);
      const fl = document.querySelector('[data-do="cwforge"]'); if (fl) fl.click(); await wait(250);
      out.shop = [!!fl, UI.view, UI.forge && UI.forge.open, UI.forge && UI.forge.kind, UI.forge && UI.forge.metal];
      /* 8 Crafting's workbench: the bows, crossbows, staves and wands, the bench, a bow made with an oak stock */
      DQ.S.unlocked.crafting = true; if (DQ.lvl('crafting') < 5) DQ.addXp('crafting', 2000);
      DQ.give('log_normal', 2); DQ.give('bar_bronze', 1); DQ.give('plank_oak', 2);
      UI.DO.tab && UI.DO.tab('crafting'); DQ.go('crafting'); await wait(200); const wc = document.querySelector('#pagebar [data-b="forge"]'); if (wc) wc.click(); await wait(250);
      const wk = [...document.querySelectorAll('.forge-flow [data-do="forgekind"]')].map(x => x.dataset.a);
      out.bench = [!!wc, wk.join(','), !!document.querySelector('.forge-at-crafting .forge-stage .forge-anvil'), UI.forge.open === false || UI.view === 'crafting'];
      const xp0 = JSON.stringify(DQ.S.xp.crafting), have0 = DQ.have('bow_normal__oak'), pl0 = DQ.have('plank_oak');
      UI.DO.forgemetal('bow_normal'); UI.DO.forgewood('oak'); await wait(100);
      const lbl = (document.querySelector('.forge-go') || {}).textContent; UI.DO.forgego(); await wait(150);
      out.madeName = 'Make ' + DQ.data.ITEMS.bow_normal.name.replace(/^./, c => c.toLowerCase()); out.made = [lbl && lbl.trim(), DQ.have('bow_normal__oak') - have0, pl0 - DQ.have('plank_oak'), JSON.stringify(DQ.S.xp.crafting) !== xp0];
      UI.workbench.build = null; UI.workbench.open = false;
      UI.shopTab = 'buy'; UI.shopCategory = 'equipment'; UI.shopSelected.buy = 'bow_normal'; DQ.go('shop'); await wait(250);
      const bl = document.querySelector('[data-do="cwforge"]'); if (bl) bl.click(); await wait(250);
      out.shopBench = [!!bl, UI.view, UI.workbench.open, UI.workbench.kind, UI.workbench.metal];
      return out;
    });
    assert.deepEqual(r.bases, [true, true, true, true, true, true, true, true, true, true], 'the standard ladders and the infused tiers take grips: ' + r.bases);
    assert.deepEqual(r.notBases, [false, false, false, false], 'named, hornbows and other gear do not: ' + r.notBases);
    assert.deepEqual(r.badIds, [false, false, false, false, false], 'malformed build ids make nothing: ' + r.badIds);
    assert.deepEqual(r.same.slice(0, 5), [true, true, true, true, true], 'a build has the base weapon\'s stats, level, style and slot');
    assert.equal(r.same[5], 'Iron sword. Oak handle, Masterwork', 'the name is the weapon’s own and the handle and finish go under it'); assert.equal(r.same[6], true, 'rarity follows the blade');
    assert.deepEqual(r.names, ['Oak shortbow, yew stock', 'Oak staff, elder haft', 'Iron throwing knives, maple handle']);
    assert.equal(r.noPlanks, false, 'a grip needs its planks');
    assert.deepEqual(r.forged, [true, 1, 0, true, 0], 'one oak-handled sword for two planks, counted as an iron sword: ' + r.forged);
    assert.deepEqual(r.plainRecipe, [true, 'iron_sword'], 'the plain recipe still makes the plain sword: ' + r.plainRecipe);
    assert.deepEqual(r.refit, [true, 1, 1, 0], 'the refit swaps one copy for two oak planks: ' + r.refit);
    assert.equal(r.noAnvil.ok, false); assert.match(r.noAnvil.reason, /anvil/i, 'the finish needs the anvil for its tier');
    assert.deepEqual(r.finish, [true, 'iron_sword__oak__mw', 1, 0, true, true, true], 'the finish is paid once and swaps the copy: ' + r.finish);
    assert.equal(r.twice, false, 'with too few coins the next finish is refused');
    assert.deepEqual(r.higher, [true, true, 4, 8, 'iron_sword__oak__mw2', 'iron_sword__oak__mw3', false, 'Iron sword, oak handle, Masterwork III', 1], 'Masterwork II and III: ' + r.higher);
    assert.deepEqual(r.xpUp, [0.07, 0.1], 'II and III: +7% and +10% combat XP in ordinary fights');
    assert.deepEqual(r.banked, [1, 1, 0, 0]); assert.equal(r.equip, true);
    assert.deepEqual([r.saved, r.loaded], [true, true]);
    assert.deepEqual(r.after, ['iron_sword__oak__mw', 1, true, 1, 0, null], 'after a reload only the chosen copy keeps its grip and finish: ' + r.after);
    assert.deepEqual(r.keep, [true, 'iron_sword__yew__mw', 'iron_sword__yew__mw', 1], 'a refit keeps the finish and the inscription: ' + r.keep);
    assert.deepEqual(r.plain, [true, 'iron_sword__mw', 0], 'back to plain is free and keeps the finish');
    assert.deepEqual(r.rollback, [false, true], 'a failed save changes nothing');
    assert.equal(r.heal5 - r.heal4, 1, 'oak heals 1 on the 5th ordinary win'); assert.deepEqual(r.bossHeal, [r.heal5, 0], 'no count or heal on a boss'); assert.equal(r.full, true, 'never above full');
    assert.deepEqual(r.xp, [0.05, 0, true], 'the finish: +5% combat XP in ordinary fights only: ' + r.xp);
    assert.deepEqual(r.art, [true, 7, 3, true], 'every build has its own drawing and the layers draw: ' + r.art);
    assert.deepEqual(r.panel, [true, 'sword,dagger,hammer,knives,axe,pick', true, true, true, true], 'the Forge: kinds, the anvil, the shadow and its halves, the button: ' + r.panel);
    assert.equal(r.noOldPanel, true, 'the recipe page has no grip picker');
    assert.deepEqual(r.shop, [true, 'smithing', true, 'sword', 'bronze_sword'], 'the shop\'s weapon opens the forge on it: ' + r.shop);
    assert.deepEqual(r.bench, [true, 'bow,crossbow,staff,wand', true, true], 'the Workbench: its kinds and the bench: ' + r.bench);
    assert.deepEqual(r.made, [r.madeName, 1, 2, true], 'a bow made at the bench with an oak stock, Crafting XP paid: ' + r.made);
    assert.deepEqual(r.shopBench, [true, 'crafting', true, 'bow', 'bow_normal'], 'the shop\'s bow opens the workbench on it: ' + r.shopBench);
    assert.deepEqual(errors, []);
    console.log('custom-weapons: all checks passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
