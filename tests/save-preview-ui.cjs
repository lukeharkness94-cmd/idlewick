const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});try{
 const context=await browser.newContext({ viewport: { width: 1920, height: 1080 } }),page=await context.newPage(),url=process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html';
 await page.goto(url);await page.locator('#t-new').click();await page.locator('#crname').fill('Save QA');await page.locator('#cr-go').click();await page.waitForTimeout(600);
 await page.evaluate(()=>{DQ.paused=true;DQ.S.coins=1234;DQ.S.xp.fishing=1000;if(!DQ.save())throw Error(DQ.saveHealth);});
 await page.reload();await page.waitForFunction(()=>window.DQ?.S?.name==='Save QA');assert.equal(await page.evaluate(()=>DQ.S.coins),1234);assert.equal(await page.evaluate(()=>DQ.S.xp.fishing),1000);
 // Reopen with the same browser storage, as a retained browser profile would.
 const state=await context.storageState(),reopened=await browser.newContext({storageState:state,viewport:{width:1920,height:1080}}),p=await reopened.newPage();await p.goto(url);await p.waitForFunction(()=>window.DQ?.S?.name==='Save QA');assert.equal(await p.evaluate(()=>DQ.S.coins),1234);
 // A new preview storage context has no access to the previous preview's hero.
 const fresh=await browser.newContext({ viewport: { width: 1920, height: 1080 } }),empty=await fresh.newPage();await empty.goto(url);await empty.waitForFunction(()=>!!window.DQ);assert.equal(await empty.evaluate(()=>DQ.hasSave()),false);
 const feedback=await p.evaluate(()=>{const messages=[];DQ.toast=(text,error)=>messages.push({text,error});const set=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota');};try{DQ.ui.DO.savenow();return {messages,health:DQ.saveHealth};}finally{Storage.prototype.setItem=set;}});assert.equal(feedback.messages[0].error,true);assert.match(feedback.messages[0].text,/could not be saved/);
 const success=await p.evaluate(()=>{let result;DQ.toast=(text,error)=>result={text,error};DQ.ui.DO.savenow();return result;});assert.equal(success.error,false);assert.match(success.text,/browser location/);
 await p.locator('#t-cont').click();await p.evaluate(()=>{DQ.paused=true;for(let i=0;i<12;i++)DQ.closeModal();DQ.ui.tab.settingsPanel='saves';DQ.go('settings');});await p.waitForSelector('.save-card');
 // Saves & backups (owner, 20 Dec 2026): one card, two jobs, text as two links, Save and exit; no duplicate or Save now buttons
 const labels=await p.locator('.settings-workspace button').allInnerTexts();
 for(const want of ['Save to file','Load from file','Copy as text','Paste text','Save and exit','Erase and start a new game'])assert.ok(labels.some(l=>l.trim()===want),'missing '+want+': '+labels.join('|'));
 for(const gone of ['Save now','Copy save string','Import save string','Copy save text','Paste save text','Download backup file'])assert.ok(!labels.some(l=>l.trim()===gone),'still shows '+gone);
 assert.equal(await p.locator('.settings-workspace [data-ui-role="commit"]').count(),1,'one green button');
 assert.match(await p.locator('.save-card .save-status').innerText(),/Saves itself every few seconds/);
 assert.ok(await p.locator('.bklist .bkrow').count()<=3,'at most three earlier saves');
 // Save and exit lands on the title with Continue, the hero kept
 await p.evaluate(()=>{DQ.paused=false;DQ.S.coins=4321;});await p.locator('[data-do="saveexit"]').click();await p.waitForSelector('#t-cont');assert.equal(await p.evaluate(()=>DQ.S.coins),4321);
 // the title's Load a save takes pasted text, rejects junk beside the field and keeps the hero
 const text=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(DQ.S));o.coins=777;return btoa(unescape(encodeURIComponent(JSON.stringify(o))));});
 await p.locator('#t-load').click();await p.locator('#save-string').fill('junk');await p.locator('.modal button:has-text("Load this save")').click();assert.match(await p.locator('.field-error').innerText(),/isn.t an Idlewick save/);
 await p.locator('#save-string').fill(text);await p.locator('.modal button:has-text("Load this save")').click();await p.waitForSelector('#t-cont');assert.equal(await p.evaluate(()=>DQ.S.coins),777);
 console.log('PASS retained storage reload/reopen, isolated preview storage, save feedback, the one-card Saves page, Save and exit, and Load a save from the title.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
