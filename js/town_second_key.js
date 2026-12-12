/* Idlewick: every town gate has a second key (owner, 4 Dec 2026; the reviewer's numbers).
   1. A town's next road opens by beating its boss, as before, or by a slow, peaceful route: once every (non-relic)
      restoration in the town is finished and undamaged, a last stage, the grand opening, costs 15,000 coins and
      ordinary materials the town's own projects use (D.GRAND_OPENING). Paying it opens the next town exactly as the
      boss win does for travel (S.towns[next] exists), and nothing else: no trophy, no kill, the boss's quests stay
      undone and the boss is still there to fight. The last town has no next road and no grand opening.
   2. The gate shows both routes as two labelled bars: on the map's panel for the locked town, and as a chip in the
      Village header that opens it.
   3. First-armour protection: until the hero has ever worn a piece of armour (head, body, legs or shield;
      S.armourWorn), being knocked out in a fight leaves them on 1 health and out of the fight, with no recovery
      time. Forecasts and the boss simulation keep the ordinary defeat, so a protected knock-out is still a lost fight.
   The spend is atomic and rolls back on a failed save; nothing here runs in a forecast or simulation. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || {}, S = () => Q.S, { esc, fmt, ico } = Q;
D.GRAND_OPENING = {
  willowbrook: { coins: 15000, log_oak: 40, bar_bronze: 10 },
  mossbarrow: { coins: 15000, log_oak: 30, log_birch: 30, bar_bronze: 20 },
  saltmere: { coins: 15000, plank_oak: 30, plank_willow: 30, bar_iron: 20 },
  ironpeak: { coins: 15000, plank_willow: 40, bar_iron: 20, bar_steel: 20 },
  gloomfen: { coins: 15000, plank_maple: 60, bar_steel: 25 },
  emberfall: { coins: 15000, plank_yew: 40, bar_steel: 15, bar_mithril: 25 },
  skyreach: { coins: 15000, plank_magic: 50, bar_mithril: 30, bar_adamant: 10 }
};
const nextOf = town => { const t = D.TOWN[town]; return t ? D.TOWNS[t.idx + 1] || null : null; };
const bossName = town => { const m = D.MON[D.TOWN[town].boss]; return (m.boss && m.boss.short) || m.name; };
/* where a town's gate stands: both routes, read from the save */
Q.gateState = town => { const t = D.TOWN[town], next = nextOf(town); if (!t || !next) return null;
  const sites = Q.townSites(town), done = sites.filter(id => S().projects[id]).length, damaged = sites.filter(id => (S().damaged || {})[id]).length;
  const boss = !!(S().towns[town] && S().towns[town].boss), open = Q.townUnlocked(next.id), cost = D.GRAND_OPENING[town] || null;
  const restored = sites.length > 0 && done === sites.length;
  return { town, next: next.id, boss, open, sites: sites.length, done, damaged, restored, cost, held: !!(S().grandOpened || {})[town],
    ready: !open && restored && !damaged && !!cost && !!Q.townUnlocked(town) }; };
Q.grandOpeningWhy = town => { const g = Q.gateState(town); if (!g || !g.cost) return 'There is no road beyond this town.';
  if (!Q.townUnlocked(town)) return 'You have not reached that town yet.';
  if (g.open) return `The road to ${D.TOWN[g.next].name} is already open.`;
  if (!g.restored) return `Finish restoring ${D.TOWN[town].name} first (${g.done} of ${g.sites}).`;
  if (g.damaged) return 'Repair the damaged building first.';
  return Q.buildReason(g.cost); };
Q.grandOpening = town => {
  if (Q.forecasting || (Q.sim && Q.sim.on)) return false;
  const why = Q.grandOpeningWhy(town); if (why) { Q.toast(why, true); return false; }
  const g = Q.gateState(town), next = D.TOWN[g.next], before = JSON.parse(JSON.stringify(S()));
  for (const [k, n] of Object.entries(g.cost)) { if (!n) continue; if (k === 'coins') S().coins -= n; else Q.take(k, n); }
  /* the same unlock a first boss win makes (engine.js), and only that: the boss stays unbeaten */
  if (!S().towns[next.id]) S().towns[next.id] = { visited: false, boss: false };
  (S().grandOpened = S().grandOpened || {})[town] = true;
  if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; Q.toast('The grand opening could not be saved, so nothing was spent.', true); return false; }
  Q.invDirty = true; Q.achDirty = true; if (Q.fxDirty) Q.fxDirty();
  Q.sfx('restore');
  Q.notify({ kind: 'quest', key: 'grand:' + town, icon: 'map', col: '#d8a64a', title: `${D.TOWN[town].name} is open for business`, text: `Bunting, speeches, one long ribbon. The road to ${next.name} is open, and ${bossName(town)} was not invited.`, action: { label: 'Open the map', fn: () => Q.go('map') }, sound: false, burst: true, ttl: 15000 });
  Q.log(`${D.TOWN[town].name} holds its grand opening. The road to ${next.name} opens.`, 'quest');
  if (Q.journal) Q.journal('travel', `${D.TOWN[town].name} held its grand opening, and the road to ${next.name} opened without a fight.`, 'map');
  Q.emit('travelunlock'); return true; };
(Q.saveChecks = Q.saveChecks || []).push(st => { if (!st.grandOpened || typeof st.grandOpened !== 'object' || Array.isArray(st.grandOpened)) st.grandOpened = {}; });

/* ---------- the gate on the page ---------- */
UI.gateRoutes = town => { const g = Q.gateState(town); if (!g || g.open || !Q.townUnlocked(town)) return '';
  const t = D.TOWN[town], next = D.TOWN[g.next], m = D.MON[t.boss], lvl = Q.combatLvl(), steps = g.sites + 1;
  const restore = `<div class="gate-route ${g.restored ? 'ok' : ''}"><b>Finish restoring ${esc(t.name)}</b><span class="bar"><i style="width:${(g.done / steps * 100).toFixed(1)}%"></i></span><small>${g.done} of ${g.sites} restored, then the grand opening</small></div>`;
  const fight = `<div class="gate-route"><b>Beat ${esc(bossName(town))}</b><span class="bar"><i style="width:0%"></i></span><small>0 / 1 · ${lvl >= m.boss.req ? 'You can challenge them now' : `Combat level ${m.boss.req} to challenge (you: ${lvl})`}</small></div>`;
  const why = g.restored ? Q.grandOpeningWhy(town) : '', mats = Object.fromEntries(Object.entries(g.cost || {}).filter(([k]) => k !== 'coins'));
  const grand = !g.restored || !g.cost ? '' : `<div class="gate-grand"><span class="k">Grand opening · the last stage</span><p class="sm">${g.damaged ? 'A building here is damaged. Repair it and the town can open properly.' : `One last job: a proper opening day for ${esc(t.name)}. It opens the road without a fight; ${esc(bossName(town))} stays where they are.`}</p>
    <div class="gate-cost">${UI.needTiles ? UI.needTiles(mats, { live: true }) : ''}<button class="btn primary" data-do="grandopen" data-a="${town}" ${why ? 'disabled' : ''}>Hold the grand opening · ${UI.money(g.cost.coins)}</button></div>${why ? `<small class="warn">${esc(why)}</small>` : ''}</div>`;
  return `<div class="gate-routes" role="group" aria-label="Two ways to open the road to ${esc(next.name)}"><span class="k">Two ways to open this road</span>${grand}${fight}${restore}</div>`; };
UI.DO = UI.DO || {};
UI.DO.grandopen = town => { if (Q.grandOpening(town)) { UI.mapSel = Q.gateState(town).next; if (UI.renderHud) UI.renderHud(); } UI.render(false); };
UI.DO.gateview = town => { const n = nextOf(town); if (!n) return; UI.mapSel = n.id; Q.go('map'); };
/* the map: the locked town's panel shows both routes; its words no longer say the boss is the only way */
if (UI.V && UI.V.map) { const v0 = UI.V.map; UI.V.map = (...a) => { let h = v0(...a); if (typeof h !== 'string') return h;
  h = h.replace(/Locked · defeat ([^<]*)<\/small>/g, (all, b) => { const gate = D.TOWNS.find(x => x.boss && D.MON[x.boss] && [D.MON[x.boss].name, D.MON[x.boss].boss && D.MON[x.boss].boss.short].map(n => n && esc(n)).includes(b));
    return `Beat ${b}</small><small>or restore ${gate ? esc(gate.name.replace(/ (Hold|Citadel)$/, '')) : 'its town'}</small>`; }); /* two short lines, never one wrapped one; Ironpeak Hold and Emberfall Citadel by their first word (wrap sweep, 12 Dec 2026) */
  const sel = UI.mapSel || S().town, t = D.TOWN[sel], prev = t && D.TOWNS[t.idx - 1];
  if (t && prev && !Q.townUnlocked(sel) && Q.townUnlocked(prev.id)) { const at = h.indexOf('<p>Defeat <b>'), end = at < 0 ? -1 : h.indexOf('</div></section></div>', at);
    if (end > 0) h = h.slice(0, at) + UI.gateRoutes(prev.id) + h.slice(end); }
  else h = h.replace(/<p>Defeat <b>([^<]*)<\/b> in ([^<]*?) to open this road\.<\/p>/, '<p>Beat <b>$1</b> in $2, or finish restoring $2, to open this road.</p>');
  return h; }; }
/* the Village header: one chip for the road onward, which opens the gate on the map */
if (UI.render) { const render0 = UI.render; UI.render = (...a) => { const r = render0(...a);
  if (UI.view === 'projects') { const wrap = document.querySelector('#view .village-map>.phead'), g = Q.gateState(S().town);
    if (wrap && g && !g.open && !wrap.querySelector('.gate-chip')) wrap.insertAdjacentHTML('beforeend', `<button class="btn sm gate-chip ${g.ready ? 'primary' : ''}" data-do="gateview" data-a="${g.town}" data-tip="text:The road to ${esc(D.TOWN[g.next].name)} opens when you beat ${esc(bossName(g.town))}, or when ${esc(D.TOWN[g.town].name)} is fully restored and holds its grand opening.">${ico('map')}${g.restored ? (g.damaged ? 'Grand opening · repair first' : 'Grand opening') : 'Road onward'}</button>`); }
  return r; }; }

/* ---------- first-armour protection ---------- */
const ARMOUR = new Set(['head', 'body', 'legs', 'shield']);
const wearing = st => Object.entries((st && st.equip) || {}).some(([slot, id]) => id && ARMOUR.has(slot));
Q.armourEver = () => { const st = S(); if (!st) return true; if (!st.armourWorn && wearing(st)) st.armourWorn = true; return !!st.armourWorn; };
for (const fn of ['equipItem', 'equipStoredPiece']) if (Q[fn]) { const f0 = Q[fn]; Q[fn] = (...a) => { const r = f0(...a); if (S() && !S().armourWorn && wearing(S())) S().armourWorn = true; return r; }; }
/* an older hero who wears armour or has beaten a boss has already learned this */
(Q.saveChecks = Q.saveChecks || []).push(st => { if (st.armourWorn === true) return;
  st.armourWorn = wearing(st) || Object.values(st.towns || {}).some(t => t && t.boss) || undefined; if (!st.armourWorn) delete st.armourWorn; });
/* engine.js die() asks before the defeat: true when the knock-out was softened. Never in a forecast, and never in the
   boss simulation (its heroes are built in memory), so win rates are as before. */
Q.firstArmourGuard = () => { if (Q.forecasting || !S() || Q.armourEver()) return false;
  const live = !(Q.sim && Q.sim.on), foe = Q.act && Q.act.id || Q.lastFoe;
  /* the note still names the most useful change for next time, as an ordinary defeat's does (5 Dec 2026) */
  const tip = live && foe && Q.mostUsefulChange ? Q.mostUsefulChange(foe) : '';
  Q.stopAct(true, 'You got away with one health. Some armour would help.');
  S().hp = 1;
  if (!S().armourTold) { S().armourTold = true;
    Q.notify({ kind: 'warn', key: 'firstarmour', icon: 'shield', col: '#d8a64a', title: 'That was close', text: 'You got away with one health. Some armour would help.' + (tip ? ' ' + tip : ''), sound: false, ttl: 12000 }); }
  if (live) { Q.log('You got away with one health. Some armour would help.', 'bad'); Q.sfx('death'); }
  return true; };
})();
