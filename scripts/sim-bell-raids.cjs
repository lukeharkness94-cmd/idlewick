/* Bell Raids runs: IDLEWICK_URL=... node scripts/sim-bell-raids.cjs <food> <twist ids...>
   A hero with every skill at 99, the best ordinary melee gear and <food> ghostfin starts four runs a twist (heavy,
   hides, shields, payday) and plays them out on the game's own clock (DQ.advanceTime, a minute at a time) until the run
   ends. STEP=<levels a floor> tries another climb. Evidence for docs/bell-raids.md; it changes no save. */
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); const p = await b.newPage(); await p.goto(process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/'); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden, null, { timeout: 60000 });
  if (process.env.STEP) await p.evaluate(s => { window.__step = s; }, +process.env.STEP);
  console.log(await p.evaluate(async ([MODS, FOOD]) => { window.__food = FOOD; if (window.__step) DQ.data.RAIDS.levelStep = window.__step; const S = DQ.S, D = DQ.data; DQ.paused = true; for (let i = 0; i < 12; i++) DQ.closeModal(); S.tut.prepareCombat = false; S.settings.notify = false;
    for (const k of Object.keys(D.SK)) { if (S.unlocked) S.unlocked[k] = true; S.xp[k] = D.XPF[99]; } S.atkXp = D.XPF[99];
    for (const t of Object.keys(D.TOWN)) S.towns[t] = { visited: true, boss: true }; S.town = 'hollow';
    const score = it => Object.values(it.b || {}).reduce((n, v) => n + (+v || 0), 0);
    const best = {}; for (const it of Object.values(D.ITEMS)) { if (!it.slot || it.slot === 'ammo' || it.unique || it.tower || it.rare || it.keepsake) continue; if (it.style && it.style !== 'melee') continue; if (/__/.test(it.id)) continue; if (Object.values(it.req || {}).some(v => v > 99)) continue; if (/void|star/.test(it.id)) continue; if (!best[it.slot] || score(it) > score(best[it.slot])) best[it.slot] = it; }
    for (const it of Object.values(best)) { DQ.give(it.id, 1); DQ.equipItem(it.id); }
    const out = [];
    for (const mod of MODS) for (let r = 0; r < 4; r++) { S.coins = 1e6; S.recoveryLeft = 0; S.hp = DQ.maxHp(); for (const f of DQ.foodIds()) delete S.inv[f]; DQ.give('ghostfin', +(window.__food||28)); 
      S.raids = { best: 0, got: {}, run: null }; const realMod = DQ.raidMod; DQ.raidMod = () => D.RAIDS.mods.find(m => m.id === mod);
      DQ.raidStart(); DQ.raidMod = realMod; let t = 0; while (S.raids.run && t < 400) { DQ.advanceTime(60000); t++; }
      out.push(`${mod} run ${r}: reached floor ${S.raids.best + 1}, ${t} min, food left ${DQ.have('ghostfin')}`); DQ.stopAct && DQ.stopAct(true); }
    return out.join('\n'); }, [process.argv.slice(3), +process.argv[2]]));
  await b.close(); })();
