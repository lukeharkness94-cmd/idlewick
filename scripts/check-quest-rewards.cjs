// Build check (owner, 4 Dec 2026): every quest record declares a reward type and pays what it declares.
// Run by scripts/package-game.py on the file it has just built; exits 1 with the list if any quest fails.
//   node scripts/check-quest-rewards.cjs [path to the packaged game]
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'Play Idlewick.html'));
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.route('http://idlewick.test/', route => route.fulfill({ contentType: 'text/html', body: fs.readFileSync(file) }));
    await page.goto('http://idlewick.test/');
    await page.waitForFunction(() => window.DQ && DQ.data && DQ.data.QUESTS && DQ.questRewardProblems, null, { timeout: 30000 });
    const r = await page.evaluate(() => ({ bad: DQ.questRewardProblems(), n: DQ.data.QUESTS.length, types: DQ.data.QUESTS.reduce((o, q) => { o[q.rtype] = (o[q.rtype] || 0) + 1; return o; }, {}) }));
    if (r.bad.length) { console.error('Quest reward check failed (' + r.bad.length + '):\n  ' + r.bad.join('\n  ')); process.exitCode = 1; }
    else console.log('Quest rewards: ' + r.n + ' quests, every one declares its reward type (' + Object.entries(r.types).map(([k, v]) => v + ' ' + k).join(', ') + ').');
  } finally { await browser.close(); }
})().catch(e => { console.error('Quest reward check could not run: ' + e.message); process.exitCode = 1; });
