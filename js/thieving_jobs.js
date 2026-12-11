/* Thieving's three kinds of job (owner, 11 Dec 2026: "build as listed"; heists with "no cooldown, kit per go";
   stolen goods and the fence removed).
   - Every target in data.js THIEF has a job: pick (pickpocket, 2.4 s), burgle (burglary, 7 s) or heist (40 s).
   - A heist needs its kit, spent only when the job works; a failed one costs nothing but health. With a hired crew
     the hero pays coins instead of the kit. Out of kit (or coins), the work stops and says why, away too.
   - A heist that works also brings back the town's own material (D.QUEST_TOWN_MAT) and now and then a gem.
   - Each kind of job has two or three approaches, one standing choice per kind (S.thiefWay), used away as well.
     They trade speed against success; none is strictly better.
   Effects go only through DQ.durFor and DQ.successChance for kind 'thieve'. Nothing here runs in a forecast that
   could change the save (kits and coins are spent by the engine's own thieveDone). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nm = id => (D.ITEMS[id] || {}).name || id;

D.THIEF_JOB = { pick: { name: 'Pickpocket', verb: 'Pickpocket', label: 'Pickpocket' }, burgle: { name: 'Burglary', verb: 'Burgle', label: 'Burglary' }, heist: { name: 'Heist', verb: 'Rob', label: 'Heist' } };
D.THIEF_WAYS = {
  pick: [{ id: 'lane', name: 'Quiet lane', line: 'Steady and careful', speed: 0, odds: 0 },
    { id: 'square', name: 'Crowded square', line: 'Speed +20% · success −8%', speed: .2, odds: -.08 }],
  burgle: [{ id: 'door', name: 'Front door', line: 'Pick the lock', speed: 0, odds: 0 },
    { id: 'window', name: 'Window', line: 'Speed +15% · success −6%', speed: .15, odds: -.06 },
    { id: 'roof', name: 'Roof', line: 'Speed −15% · success +8%', speed: -.15, odds: .08 }],
  heist: [{ id: 'kit', name: 'Your kit', line: 'Uses the kit when it works', speed: 0, odds: 0 },
    { id: 'crew', name: 'Hired crew', line: 'Coins instead of the kit · success +5%', speed: 0, odds: .05, crew: true }],
};
D.HEIST_HAUL = 3; D.HEIST_GEM = .15; D.CREW_RATE = 3;

const jobOf = n => (n && D.THIEF_JOB[n.job]) ? n.job : 'pick';
Q.thiefJob = jobOf;
/* the standing approach for a kind of job (unknown ids fall back to the first, quietly) */
Q.thiefWay = job => { const L = D.THIEF_WAYS[job] || D.THIEF_WAYS.pick, w = (S() && S().thiefWay) || {}; return L.find(x => x.id === w[job]) || L[0]; };
Q.setThiefWay = (job, id) => { const L = D.THIEF_WAYS[job]; if (!L || !L.some(x => x.id === id) || Q.forecasting) return false; const s = S(); s.thiefWay = Object.assign({}, s.thiefWay || {}, { [job]: id }); Q.save && Q.save(); return true; };

/* a hired crew's fee: what the kit is worth, times three, never under 25 coins */
Q.crewCost = n => !n || !n.kit ? 0 : Math.max(25, Math.round(Object.entries(n.kit).reduce((t, [id, k]) => t + ((D.ITEMS[id] || {}).val || 1) * k, 0) * D.CREW_RATE));
/* what a heist still needs before it can run, as one plain sentence; null when it can */
Q.heistNeed = n => { if (!n || n.job !== 'heist' || !n.kit) return null;
  if (Q.thiefWay('heist').crew) { const c = Q.crewCost(n); return (S().coins || 0) >= c ? null : `The crew wants ${c.toLocaleString()} coins.`; }
  const miss = Object.entries(n.kit).find(([id, k]) => Q.have(id) < k); return miss ? `Out of kit: ${n.name} needs ${miss[1]} ${nm(miss[0]).toLowerCase()}.` : null; };
/* a heist that worked: pay for it, then the haul */
Q.heistPay = n => { if (!n || n.job !== 'heist') return;
  if (Q.thiefWay('heist').crew) Q.addCoins(-Q.crewCost(n)); else for (const [id, k] of Object.entries(n.kit || {})) Q.take(id, k);
  const mat = D.QUEST_TOWN_MAT && D.QUEST_TOWN_MAT[n.town]; if (mat && D.ITEMS[mat[0]]) Q.grant(mat[0], D.HEIST_HAUL);
  if (D.GEM_WEIGHTS && Q.chance(D.HEIST_GEM)) Q.grant(Q.weighted(D.GEM_WEIGHTS)); };

/* the approach's speed and success */
const dur0 = Q.durFor; Q.durFor = (kind, id) => { const d = dur0(kind, id); if (kind !== 'thieve') return d; const n = D.NODE['thieve:' + id], w = Q.thiefWay(jobOf(n)); return Math.round(d / (1 + (w.speed || 0))); };
const sc0 = Q.successChance; Q.successChance = (kind, n) => { const p = sc0(kind, n); if (kind !== 'thieve' || !n) return p; const w = Q.thiefWay(jobOf(n)); return Math.max(.05, Math.min(.97, p + (w.odds || 0))); };

/* a heist will not start without its kit (or the crew's fee) */
const start0 = Q.startAct; Q.startAct = (kind, id, o = {}) => { if (kind === 'thieve' && !(Q.act && Q.act.kind === kind && Q.act.id === id)) { const need = Q.heistNeed(D.NODE['thieve:' + id]); if (need) { if (!o.quiet) Q.toast && Q.toast(need, true); o.onBlocked && o.onBlocked(need); return false; } } return start0(kind, id, o); };

/* the selected target's job, approach buttons and (heists) the kit */
UI.thiefJobHtml = n => { if (!n) return ''; const job = jobOf(n), J = D.THIEF_JOB[job], ways = D.THIEF_WAYS[job], on = Q.thiefWay(job);
  const btns = ways.map(w => `<button type="button" class="btn sm ${w.id === on.id ? 'on' : ''}" data-do="thiefway" data-a="${job}" data-b="${w.id}" aria-pressed="${w.id === on.id}" data-tip="text:${esc(w.line)}">${esc(w.name)}</button>`).join('');
  let kit = '';
  if (job === 'heist' && n.kit) kit = on.crew ? `<p class="thief-kit">${UI.needTiles ? UI.needTiles({ coins: Q.crewCost(n) }) : ''}</p>` : `<p class="thief-kit">${UI.needTiles ? UI.needTiles(n.kit) : ''}</p>`;
  return `<div class="thief-job" data-job="${job}"><span class="thief-job-name">${esc(J.label)}</span><span class="btnrow thief-ways" role="group" aria-label="${esc(J.label)} approach">${btns}</span></div>${kit}`; };
UI.DO.thiefway = (job, id) => { if (Q.setThiefWay(job, id)) { Q.sfx && Q.sfx('tab'); UI.render && UI.render(false); } };
})();
