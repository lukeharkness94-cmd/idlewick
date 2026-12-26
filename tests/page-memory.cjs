/* A page the hero has left is let go (23 Dec 2026). The game is left open for hours, so nothing may keep an old page
   alive: a list of hidden pictures (js/pixel_runtime.js) once held every page ever visited, its work scene and all,
   about 6 MB a visit. Walks every page several times, clears the browser's memory and counts what is still held but no
   longer on the page: it may not grow from one round to the next. */
const { chromium } = require('playwright');
const PAGES = (process.env.PAGES || 'overview,woodcutting,cooking,thieving,hunting,farming,combat,village,map,shop,quests,museum,house,sailing,smithing').split(',');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) { bad++; process.exitCode = 1; } };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), cdp = await p.context().newCDPSession(p), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html'); await p.locator('#t-new').click(); await p.locator('#crname').fill('Tester'); await p.locator('#cr-go').click(); await p.waitForTimeout(600);
  await p.evaluate(() => { const S = DQ.S, D = DQ.data; for (let i = 0; i < 6; i++) DQ.closeModal(); for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[60]; } S.atkXp = D.XPF[60]; for (const t of D.TOWNS.slice(0, 5)) S.towns[t.id] = { visited: true, boss: true }; S.coins = 5e5; DQ.settings && (S.settings.reveals = false); DQ.startAct('wood', 'normal', { quiet: true }); });
  const round = () => p.evaluate(async P => { for (const v of P) { const t0 = performance.now(); DQ.go(v); for (let i = 0; i < 6; i++) DQ.closeModal(); await new Promise(r => setTimeout(r, 60)); (window.SPENT = window.SPENT || {})[v] = Math.max(SPENT?.[v] || 0, Math.round(performance.now() - t0)); } DQ.go('overview'); await new Promise(r => setTimeout(r, 200)); }, PAGES);
  const held = async () => { await p.waitForTimeout(1500); await cdp.send('HeapProfiler.collectGarbage'); const pr = await cdp.send('Runtime.evaluate', { expression: 'HTMLElement.prototype' }), q = await cdp.send('Runtime.queryObjects', { prototypeObjectId: pr.result.objectId });
    const r = await cdp.send('Runtime.callFunctionOn', { objectId: q.objects.objectId, returnByValue: true, functionDeclaration: `function(){const m={n:0,mb:0,top:{}};for(const e of this){try{if(e.isConnected)continue;m.n++;const px=e.tagName==='CANVAS'?e.width*e.height*4/1048576:0;if(px&&/work-layer|rig-|poke|maplife|town/.test(e.className))m.mb+=px;let t=e;while(t.parentElement)t=t.parentElement;const k=t.tagName+'.'+String(t.className).slice(0,50);m.top[k]=(m.top[k]||0)+1;}catch(_){}}return m;}` });
    await cdp.send('Runtime.releaseObject', { objectId: q.objects.objectId }); return r.result.value; };
  /* the last fight page can still be waiting to be let go when it looks (up to 730 parts, or none), so the least of three later looks
     counts: a page that is really kept is there in every one of them, and grows (26 Dec 2026) */
  await round(); const a = await held(); await round(); let c = null; for (let i = 0; i < 3; i++) { await round(); const h = await held(); if (!c || h.n < c.n) c = h; }
  const grew = Object.entries(c.top).map(([k, n]) => [k, n - (a.top[k] || 0)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 8);
  if (process.env.SHOW) console.log(JSON.stringify(await p.evaluate(() => window.SPENT)), a.n, c.n, a.mb.toFixed(1), c.mb.toFixed(1), JSON.stringify(grew));
  ok(c.n - a.n < 400, `more rounds of ${PAGES.length} pages leave ${c.n - a.n} more elements held off the page (under 400)${c.n - a.n >= 400 ? ': ' + JSON.stringify(grew) : ''}`);
  ok(c.mb - a.mb < 3, `and ${(c.mb - a.mb).toFixed(1)} MB more of old scenes (under 3)`);
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
} finally { await b.close(); } })().catch(e => { console.error(e); process.exitCode = 1; });
