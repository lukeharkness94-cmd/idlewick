const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://idlewick.test/', route => route.fulfill({
      contentType: 'text/html', body: fs.readFileSync(path.resolve(__dirname, '../Play Idlewick.html'))
    }));
    await page.goto('http://idlewick.test/');
    await page.locator('#t-new').click();
    await page.locator('#crname').fill('Runesmith');
    await page.locator('#cr-go').click();
    await page.waitForFunction(() => window.DQ?.S?.name === 'Runesmith' && !document.getElementById('crname'));
    const results = await page.evaluate(() => {
      const Q=DQ, S=Q.S;
      Q.paused=true;
      S.settings.storyScenes=false;
      S.settings.notify=false;
      S.tut.hidden=true;
      for(let i=0;i<12;i++) Q.closeModal();
      S.unlocked.enchanting=true;
      const id=S.equip.weapon;
      const assert=(ok,label)=>{if(!ok) throw Error(label);};
      assert(id,'starter weapon');
      Q.give(id,2);
      Q.give('rune',25);
      Q.give('gem_sapphire',5);
      const original=JSON.stringify(Q.bonus());
      const legacy=JSON.parse(JSON.stringify(S));
      assert(!S.gearInscriptions,'legacy inventory has no metadata');
      assert(Q.inscribePiece(id,'homeward'),'apply');
      const cost=Q.have('rune');
      assert(!Q.inscribePiece(id,'homeward') && Q.have('rune')===cost,'the same one is never paid for twice');
      /* a different one takes its place for the same price (owner, 26 Dec 2026, programme step 10f) */
      assert(Q.inscribePiece(id,'ward') && Q.have('rune')===cost-5 && Q.wornInscription(id)==='Merchant’s ward' && S.gearInscriptions.length===1,'swapped on the same piece');
      assert(Q.inscribePiece(id,'homeward') && S.gearInscriptions.length===1,'and back');
      Q.unequip('weapon');
      assert(S.bank[id]===1 && S.inv[id]===2,'homeward to bank');
      assert(Q.equipItem(id).ok && !Q.wornInscription(id),'ordinary spare');
      assert(Q.inscribePiece(id,'ward'),'ward on second copy');
      Q.unequip('weapon');
      assert(!Q.sell(id,2,'pack') && S.inv[id]===2,'bulk sale refused');
      assert(Q.sell(id,1,'pack') && S.inv[id]===1,'ordinary sold first');
      Q.deposit(id,1);
      assert(S.bank[id]===2 && S.gearInscriptions.every(p=>p.place==='bank'),'two distinct banked pieces');
      assert(Q.importSave(Q.exportSave()),'import through normal save validation');
      const saved=Q.S; Q.xpAliases?.(saved); Q.fxDirty();
      const w=saved.gearInscriptions.find(p=>p.effect==='ward');
      assert(Q.equipStoredPiece(id,'bank',w.serial).ok && Q.wornInscription(id)==='Merchant’s ward','specific bank copy');
      assert(Q.withdraw(id,1)===1,'withdraw');
      assert(Q.sell(id,1,'pack') && saved.gearInscriptions.length===1,'individual sale');
      assert(JSON.stringify(Q.bonus())===original,'gear stats unchanged');
      Q.ui.tab['cross:enchanting']='equipment';/* shards come first since 24 Dec 2026 */Q.go('enchanting');Q.ui.render(true);
      return {id,legacyGear:legacy.equip.weapon, remaining:saved.gearInscriptions.length};
    });
    /* Enchanting reads left to right (13 Dec 2026): the inscriptions are cards beside the piece's next rank */
    await page.locator('#view .lr-enchant [data-do="enchantpick"][data-a="ins:homeward"]').waitFor();
    if(process.env.SHOT_DIR) await page.screenshot({animations:'disabled',path:path.join(process.env.SHOT_DIR,'Idlewick inscribed gear.png')});
    await page.evaluate(() => {
      const Q=DQ,id=Q.S.equip.weapon;
      Q.give(id,1);
      Q.ui.DO.equipcopy(id,'pack,0');
      Q.give('rune',5); Q.give('gem_sapphire',1);
      Q.ui.tab.enchantItem=id; Q.ui.tab.enchantChoice='ins:homeward';
      Q.ui.render(true);
    });
    const apply=page.getByRole('button',{name:'Inscribe Homeward',exact:true});
    await apply.waitFor();
    if(process.env.SHOT_DIR) await page.screenshot({animations:'disabled',path:path.join(process.env.SHOT_DIR,'Idlewick inscription choices.png')});
    await apply.click();
    assert.equal(await page.evaluate(()=>DQ.wornInscription(DQ.S.equip.weapon)),'Homeward');
    await page.setViewportSize({width:1440,height:900});
    await page.evaluate(()=>{DQ.go('combat');DQ.ui.DO.combatgearpick('weapon');});
    const swap=page.getByRole('button',{name:'Equip Merchant’s ward, pack',exact:true});
    await swap.click();
    assert.equal(await page.evaluate(()=>DQ.wornInscription(DQ.S.equip.weapon)),'Merchant’s ward');
    await page.getByText(/Equipped: Bronze shortsword, Merchant’s ward/i).or(page.getByText(/Equipped: Bronze.*Merchant’s ward/i)).first().waitFor();
    if(process.env.SHOT_DIR) await page.screenshot({animations:'disabled',path:path.join(process.env.SHOT_DIR,'Idlewick combat inscriptions.png')});
    assert.deepEqual(errors,[]);
    console.log('PASS legacy gear, separate copies, costs, swap, bank, sale, save round-trip, stats and bench',results);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
