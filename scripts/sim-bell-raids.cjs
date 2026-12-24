/* Bell Raids runs: [PREP=1] [RUNS=4] node scripts/sim-bell-raids.cjs <food> <twist ids...>
   A hero with every skill at 99, the best ordinary melee gear and <food> ghostfin starts some runs a twist (heavy, hides,
   shields, payday) and plays them out on the game's own clock (DQ.advanceTime, a minute at a time) until the run ends. PREP=1 is
   the best-prepared hero: starmetal gear with its enchantments, Athleticism at 99, Might and Haste kept up all run, two
   mythical companions at a full bond, every restoration, the museum's wings and Auto's board. STEP=<levels a floor> tries
   another climb. The whole game in Node (tests/page-harness.cjs). Evidence for docs/bell-raids.md; it changes no save. */
const { compilePage, loadPage } = require('../tests/page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, FOOD = +process.argv[2] || 28, MODS = process.argv.slice(3), PREP = !!process.env.PREP, RUNS = +process.env.RUNS || 4, STYLE = process.env.STYLE || 'melee';
Q.save = () => true; if (process.env.STEP) D.RAIDS.levelStep = +process.env.STEP;
const S = Q.S = Q.newState('Sample'); S.settings.notify = false; S.settings.boardAuto = true; S.settings.autoEat = true;
for (const k of Object.keys(D.SK)) { S.unlocked[k] = true; S.xp[k] = D.XPF[99]; } S.atkXp = D.XPF[99]; for (const t of D.TOWNS) S.towns[t.id] = { visited: true, boss: true }; S.town = 'hollow';
const score = it => Object.values(it.b || {}).reduce((n, v) => n + (+v || 0), 0), best = {};
for (const it of Object.values(D.ITEMS)) { if (!it.slot || it.unique || it.tower || it.rare || it.keepsake || /__/.test(it.id)) continue; if (it.style && it.style !== STYLE) continue; if (Object.values(it.req || {}).some(v => v > 99)) continue; if (!PREP && (/void|star/.test(it.id) || it.slot === 'ammo')) continue;
  if (it.slot === 'ammo' && STYLE !== 'ranged') continue; if (!best[it.slot] || score(it) > score(best[it.slot])) best[it.slot] = it; }
for (const it of Object.values(best)) { Q.give(it.id, it.slot === 'ammo' ? 50000 : 1); Q.equipItem(it.id); }
if (PREP) { S.ath = Object.assign(S.ath || {}, { xp: { speed: D.XPF[99], dodge: D.XPF[99], recovery: D.XPF[99] } }); S.enchants = S.enchants || {}; for (const it of Object.values(best)) S.enchants[it.id] = 5;
  for (const id of Object.keys(D.PROJECTS)) S.projects[id] = true; for (const id of Object.keys(D.PETS || {})) S.pets.owned[id] = { aff: 1e6, found: 1 }; S.pets.active = process.env.PET || 'gobbo'; S.museum = S.museum || {}; }
Q.give('rune', 1e6); Q.fxDirty();
console.log((PREP ? 'Best-prepared' : 'Ordinary') + ' hero: ' + Object.values(best).map(i => i.name).join(', ') + `, combat ${Q.combatLvl()}, health ${Q.maxHp()}`);
for (const mod of MODS) { const out = []; for (let r = 0; r < RUNS; r++) { S.coins = 1e6; S.recoveryLeft = 0; S.hp = Q.maxHp(); for (const f of Q.foodIds()) delete S.inv[f]; Q.give('ghostfin', FOOD); S.raids = { best: 0, got: {}, run: null };
    const real = Q.raidMod; Q.raidMod = () => D.RAIDS.mods.find(m => m.id === mod); const ok = Q.raidStart(); Q.raidMod = real; if (!ok) { out.push('would not start'); break; } let t = 0;
    while (S.raids.run && t < 400) { if (PREP) S.buffs = [{ type: 'weak', mult: 1.15, until: S.gameTime + 6e5, name: 'Might' }, { type: 'slow', mult: .85, until: S.gameTime + 6e5, name: 'Haste' }]; Q.advanceTime(60000); t++; }
    out.push(`floor ${S.raids.best + 1} (${t} min, ${Q.have('ghostfin')} food left)`); if (Q.act) Q.stopAct(true); }
  console.log(mod.padEnd(9) + out.join('; ')); }
process.exit(0);
