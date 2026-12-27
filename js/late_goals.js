/* Home once every boss is beaten (owner, 22 Dec 2026, second polish sweep: "One step plus three goals"): one late-game
   step with a gold button, "Something else" to swap it for the next, and three more goals under it with their real
   counts, each opening its own page. The step shown is S.lateGoal; everything else is read from the save. A goal that is
   finished, or not open yet, is left out. A new late-game system gets a row here. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S;
const TOWNS = () => D.TOWNS.map(t => t.id), town = id => D.TOWN[id].name;
const here = (id, page, label) => S().town === id ? { action: 'go', a: page, label } : { action: 'journeytravel', a: id, label: `Travel to ${town(id)}` };
const firstTown = ok => ok(S().town) ? S().town : TOWNS().find(ok); /* the town you stand in, then the map's order */
const sites = id => Q.projectsForTown(id).filter(([, p]) => !p.relic), left = id => sites(id).filter(([k]) => !S().projects[k]).length;
const guildCount = () => { const all = Object.keys(D.MASTERY_GUILDS || {}); return { have: all.filter(sk => ['member', 'specialist'].includes(Q.guildState(sk))).length, need: all.length }; };
const GOALS = D.LATE_GOALS = [
  { id: 'raids', name: 'The Bell Raids', page: 'bellraids', open: () => Q.raidsOpen(), said: 'exhibits found',
    count: () => ({ have: Object.keys((S().raids || {}).got || {}).length, need: D.RAIDS.exhibits.length }),
    step: () => { const best = (S().raids || {}).best || 0; return { title: 'The Bell Raids', detail: `Rook has one last job: the crews in the King’s vaults. ${best ? `Best floor ${best}.` : 'No floors cleared yet.'}`, action: 'go', a: 'bellraids', label: 'Open the Bell Raids' }; } },
  { id: 'guilds', name: 'Guilds', page: 'mastery', open: () => !!Q.guildState, said: 'joined', count: guildCount,
    step: () => { const G = D.MASTERY_GUILDS, at = sk => Math.min(...(Q.guildNeeds ? Q.guildNeeds(sk) : [sk]).map(Q.lvl)), out = Object.keys(G).filter(sk => !['member', 'specialist'].includes(Q.guildState(sk))).sort((a, b) => at(b) - at(a));
      const state = sk => (S().q[G[sk].init] || {}).s, sk = out.find(x => state(x) === 'ready') || out.find(x => state(x) === 'active') || out.find(x => Q.guildState(x) === 'invited') || out[0], g = G[sk];
      if (state(sk) === 'ready') return { title: `Join ${g.name}`, detail: `${g.master} is ready to welcome you.`, action: 'qclaim', a: g.init };
      if (state(sk) === 'active') return { title: `Join ${g.name}`, detail: `${g.master} is waiting for your work.`, action: 'questcontinue', a: g.init };
      if (Q.guildState(sk) === 'invited') return { title: `Join ${g.name}`, detail: `${g.master} has sent for you, now ${D.SK[sk].name} is 99.`, action: 'qstart', a: g.init };
      const low = (Q.guildNeeds ? Q.guildNeeds(sk) : [sk]).find(k => Q.lvl(k) === at(sk)); /* the nearest skill to 99 */
      return { title: `Master ${D.SK[low].name}`, detail: `Level ${at(sk)} / 99. ${g.name} invites you at 99.`, action: 'go', a: D.SK[low].page, label: `Open ${D.SK[low].name}` }; } },
  { id: 'improve', name: 'Town improvements', page: 'projects', open: () => !!Q.townImps && TOWNS().some(t => Q.townImpOpen(t)), said: 'built',
    count: () => ({ have: TOWNS().reduce((n, t) => n + Q.townImps(t).length, 0), need: TOWNS().length * D.TOWN_IMPROVE.kinds.length }),
    step: () => { const id = firstTown(t => Q.townImpOpen(t) && Q.townImps(t).length < D.TOWN_IMPROVE.kinds.length); if (!id) return null;
      return { title: `Improve ${town(id)}`, detail: `${Q.townImps(id).length} of ${D.TOWN_IMPROVE.kinds.length} built. Each makes what the town is known for a little stronger.`, ...here(id, 'projects', 'Open Town projects') }; } },
  { id: 'museum', name: 'Museum', page: 'museum', open: () => !!Q.museumProgress, said: 'found',
    count: () => Q.museumProgress().reduce((n, w) => ({ have: n.have + w.got, need: n.need + w.total }), { have: 0, need: 0 }),
    step: () => { const w = Q.museumProgress().filter(x => !x.done && x.got < x.total).sort((a, b) => b.got / b.total - a.got / a.total)[0]; if (!w) return null;
      return { title: `Finish the ${w.wing.name}`.replace('the The ', 'The '), detail: `${w.got} of ${w.total} found. A finished wing gives a lasting bonus.`, action: 'go', a: 'museum', label: 'Open the Museum' }; } },
  { id: 'restore', name: 'Restorations', page: 'projects', open: () => true, said: 'finished',
    count: () => TOWNS().reduce((n, t) => ({ have: n.have + sites(t).length - left(t), need: n.need + sites(t).length }), { have: 0, need: 0 }),
    step: () => { const id = firstTown(t => left(t) > 0); if (!id) return null; const p = S().town === id && Q.closestRestoration && Q.closestRestoration();
      return p ? { title: D.PROJECTS[p].name, detail: `${left(id)} left to restore in ${town(id)}.`, action: 'openproject', a: p, label: 'See the materials' } : { title: `Restore ${town(id)}`, detail: `${left(id)} left to restore there.`, ...here(id, 'projects', 'Open Town projects') }; } },
  { id: 'houses', name: 'Town houses', page: 'houses', open: () => !!Q.housesOwned, said: 'owned', count: () => ({ have: Q.housesOwned().length, need: Object.keys(D.HOUSES).length }),
    step: () => { const id = firstTown(t => D.HOUSES[t] && !Q.houseOwned(t)); if (!id) return null;
      return { title: `Buy the house in ${town(id)}`, detail: `The house pays ${Q.fmt(Q.houseRent(id))} coins an hour in rent.`, ...here(id, 'houses', 'Open Houses') }; } }
];
const open = () => GOALS.filter(g => { try { if (!g.open()) return false; const c = g.count(); return c.need > c.have; } catch (e) { return false; } }); /* a goal whose system is missing is left out */
/* the step's goal first, then the rest in order after it; [] while a boss is left to beat */
Q.lateGoals = () => { if (!S() || (Q.regionBoss && Q.regionBoss())) return []; const all = open(), i = Math.max(0, all.findIndex(g => g.id === S().lateGoal)); return all.slice(i).concat(all.slice(0, i)); };
Q.lateStep = () => { for (const g of Q.lateGoals()) { const s = g.step(); if (s) return { ...s, late: g.id }; } return null; };
/* "Something else" */
Q.lateSwap = () => { const l = Q.lateGoals(), cur = Q.lateStep(), i = cur ? l.findIndex(g => g.id === cur.late) : -1, to = l[(i + 1) % l.length]; if (!to || l.length < 2) return false;
  const old = S().lateGoal; S().lateGoal = to.id; if (!Q.save()) { S().lateGoal = old; return false; } return true; };
(Q.saveChecks = Q.saveChecks || []).push(st => { if (st.lateGoal !== undefined && !GOALS.some(g => g.id === st.lateGoal)) delete st.lateGoal; });
})();
