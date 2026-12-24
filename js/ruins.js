/* Idlewick: the ruins a walk turns up, rebuilt (programme step 7; owner, 24 Dec 2026: "On the world map", "Help the towns
   beside it"). Each stands between two towns (js/chart_data.js) and is rebuilt once, from Exploration 10, with planks, bars
   and coins. Then it's a lookout, a garden or a market stall, and changing that is free:
     lookout  rare finds turn up half as often again in both towns (a town counts once, however many lookouts it has)
     garden   a few of its crop go straight into the bank every hour of game time, time away included
     stall    walks in both towns take no bread
   At Exploration 99 the hero's name is on the map and every ruin does more: lookouts double rare finds, gardens grow twice
   as much, a stall's walks bring double finds one time in ten more, and the legend turns up twice as often in a town beside
   any of them. Saved with the places (js/charts.js, S.chart.t[town].use and .at), spent and saved together or not at all. */
(() => {
const Q = window.DQ, D = Q.data, C = D.CHART, S = () => Q.S, HOUR = 3600000;
if (!C || !Q.placeHas) return; /* nothing to rebuild without the map (js/chart_data.js, js/charts.js) */
const T = Object.keys(C.towns), GT = () => (S() && +S().gameTime) || 0, off = () => Q.forecasting || (Q.sim && Q.sim.on);
const named = () => Q.lvl('exploration') >= C.namedLvl && Q.skillUnlocked('exploration');
Q.mapNamed = () => !!S() && named();
Q.ruinUse = town => (S() && Q.placeHas(town, 'ruin') && Q.chartTown(town).use) || null;
/* a ruin helps the town it was found from and the next one along */
Q.ruinTowns = town => [town, C.towns[town].next];
const beside = (town, use) => T.some(r => (use ? Q.ruinUse(r) === use : Q.ruinUse(r)) && Q.ruinTowns(r).includes(town));
Q.stallAt = town => beside(town, 'stall');
Q.lookoutAt = town => beside(town, 'lookout');

/* ---------- what each does ---------- */
{ const c0 = Q.chartMult; Q.chartMult = key => { const t = Q.depthSpotTown(key); return c0(key) * (t && Q.lookoutAt(t) ? (named() ? C.uses.lookout.named : C.uses.lookout.rare) : 1); }; }
{ const l0 = Q.legendBoost; Q.legendBoost = (sk, key) => l0(sk, key) * (sk === 'exploration' && named() && beside(Q.depthSpotTown(key)) ? 2 : 1); }
{ const d0 = Q.depthDblExtra; Q.depthDblExtra = (sk, key) => (d0 ? d0(sk, key) : 0) + (sk === 'exploration' && key.startsWith('survey:') && named() && Q.stallAt(key.slice(7)) ? C.uses.stall.named : 0); }
/* a garden's crop and how many an hour */
Q.gardenCrop = town => { const [id, n] = C.towns[town].crop; return { id: 'crop_' + id, n: n * (named() ? C.uses.garden.named : 1) }; };
const tick = () => { if (!S() || !S().chart) return; const gt = GT();
  for (const t of T) { const z = S().chart.t[t]; if (!z || !z.use) continue;
    const n = Math.floor(Math.max(0, gt - (z.at || 0)) / HOUR); if (!n) continue; z.at = (z.at || 0) + n * HOUR; if (z.use !== 'garden') continue;
    const { id, n: each } = Q.gardenCrop(t), got = n * each;
    S().bank[id] = (S().bank[id] || 0) + got; if (Q.rememberItem) Q.rememberItem(id); Q.invDirty = true; if (Q.sim.on && Q.sim.items) Q.sim.items[id] = (Q.sim.items[id] || 0) + got; } };
{ const w0 = Q.advanceWorld; Q.advanceWorld = dt => { w0(dt); if (!Q.forecasting) tick(); }; }

/* ---------- rebuilding it, and changing what it's for ---------- */
Q.ruinWhy = town => !Q.placeHas(town, 'ruin') ? 'You haven’t found it yet.' : Q.lvl('exploration') < C.buildLvl ? `Needs Exploration ${C.buildLvl}` : Q.buildReason(C.towns[town].cost) || '';
const commit = (before, sorry) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast(sorry, true); return false; } return true; };
Q.ruinSet = (town, use) => { if (off() || !C.towns[town] || !Object.hasOwn(C.uses, use)) return false; const now = Q.ruinUse(town); if (now === use) return false;
  const before = JSON.parse(JSON.stringify(S()));
  if (!now) { const why = Q.ruinWhy(town); if (why) { if (Q.toast) Q.toast(why, true); return false; }
    for (const [id, n] of Object.entries(C.towns[town].cost)) if (id === 'coins') S().coins -= n; else Q.take(id, n); }
  const z = S().chart.t[town]; if (use === 'garden' || !now) z.at = GT(); z.use = use;
  if (!commit(before, now ? 'That couldn’t be saved, so it stays as it was.' : 'That couldn’t be saved, so nothing was spent.')) return false;
  if (Q.sfx) Q.sfx(now ? 'equip' : 'build'); if (Q.log) Q.log(`${C.towns[town].ruin.name}: it’s a ${C.uses[use].name.toLowerCase()} now.`, 'good'); if (Q.emit) Q.emit('inv');
  return true; };
/* what a use does here, in words */
Q.ruinSays = (town, use) => { const more = named(); if (use === 'lookout') return `Rare finds turn up ${more ? 'twice as often' : 'half as often again'} in both towns.`;
  if (use === 'stall') return `Sells you lunch, so walks in both towns take no bread${more ? ', and bring back double 10% more often' : ''}.`;
  const g = Q.gardenCrop(town), known = !Q.itemDiscovered || Q.itemDiscovered(g.id); return known ? `Puts ${g.n} ${Q.countName ? Q.countName(g.n, Q.lowItem(D.ITEMS[g.id].name)) : Q.lowItem(D.ITEMS[g.id].name)} in your bank every hour.` : 'Puts a few vegetables in your bank every hour.'; };
})();
