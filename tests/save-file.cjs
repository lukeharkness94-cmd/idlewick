/* Save to file (27 Dec 2026): an ordinary page downloads the save; the hosted page (scripts/hosted-page.py) uses that page's own save prompt, and
   the game only says it saved when it did. */
const { chromium } = require('playwright'), assert = require('node:assert/strict'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] }), url = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
  const open = async init => { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); if (init) await p.addInitScript(init); await p.goto(url); await p.locator('#t-new').click(); await p.locator('#crname').fill('Wren'); await p.locator('#cr-go').click(); await p.waitForFunction(() => window.DQ && DQ.started);
    await p.evaluate(() => { DQ.paused = true; for (let i = 0; i < 12; i++) DQ.closeModal(); window.__say = []; const t = DQ.toast; DQ.toast = (m, bad) => { window.__say.push([m, !!bad]); return t(m, bad); }; DQ.ui.tab.settingsPanel = 'saves'; DQ.go('settings'); }); return p; };
  const press = async p => { await p.evaluate(() => { window.__say.length = 0; }); await p.getByRole('button', { name: 'Save to file', exact: true }).click(); await p.waitForFunction(() => window.__say.length); return p.evaluate(() => ({ say: window.__say[0], at: DQ.S.exportedAt || 0 })); };
  try {
    { const p = await open(), [d, r] = await Promise.all([p.waitForEvent('download'), press(p)]); assert.match(d.suggestedFilename(), /^idlewick-wren-hero\d+-[\d-]+\.txt$/); assert.deepEqual(r.say, ['Saved to file', false]); assert.ok(r.at);
      const text = fs.readFileSync(await d.path(), 'utf8'); assert.equal(JSON.parse(Buffer.from(text, 'base64').toString('utf8')).name, 'Wren', 'the file holds the hero'); await p.close(); }
    { const p = await open(() => { window.__mode = 'declined'; window.idlewickFiles = async () => ({ save: async r => { window.__got = r; if (window.__mode) throw { code: window.__mode }; return { status: 'saved' }; } }); });
      let r = await press(p); assert.equal(r.say[0], 'Nothing was saved to a file.'); assert.equal(r.at, 0, 'turned down is not saved');
      await p.evaluate(() => { window.__mode = 'rate_limited'; }); r = await press(p); assert.match(r.say[0], /already open/); assert.equal(r.at, 0);
      await p.evaluate(() => { window.__mode = ''; }); r = await press(p); assert.deepEqual(r.say, ['Saved to file', false]); assert.ok(r.at);
      const got = await p.evaluate(() => window.__got); assert.match(got.filename, /\.txt$/); assert.equal(JSON.parse(Buffer.from(got.data, 'base64').toString('utf8')).name, 'Wren');
      await p.evaluate(() => DQ.ui.DO.share()); await p.locator('#sh-save').click(); await p.waitForFunction(() => /\.png$/.test(window.__got.filename)); assert.ok(await p.evaluate(() => window.__got.data instanceof Blob && window.__got.data.size > 1000), 'the hero card goes the same way'); await p.close(); }
    { const p = await open(() => { window.idlewickFiles = async () => null; }), r = await press(p); assert.match(r.say[0], /can’t save files\. Use Copy as text/); assert.equal(r.say[1], true); assert.equal(r.at, 0); await p.close(); }
    console.log('PASS the save and the hero card save to a file, on an ordinary page and on the hosted one, and say so only when they did');
  } finally { await b.close(); }
})().catch(e => { console.error('FAIL save file:', e.message); process.exit(1); });
