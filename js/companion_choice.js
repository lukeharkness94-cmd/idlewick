/* Choosing a companion for what it does for you (Nov 2026): the selected beast is previewed by job (striker, provider,
   scholar, bossbreaker): what it gives at Bond 1 and at Bond 10, whether it fits how you play and how it compares with
   the companion with you. Numbers come straight from the beast data. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
if (!D.BEAST_SPECIES) return;
const JOBS = {
  crit: { role: 'Striker', what: 'critical hits', short: 'more critical hits', fit: 'You land a few more heavy hits in every fight.' },
  coin: { role: 'Provider', what: 'coins from every source', short: 'more coins', fit: 'Useful when you’re short of coins for gear, restorations or a ship.' },
  xpAll: { role: 'Scholar', what: 'XP from everything', short: 'more XP from everything', fit: 'This companion speeds up every skill, so it suits a long session.' },
  boss: { role: 'Bossbreaker', what: 'damage against bosses', short: 'more damage against bosses', fit: 'This companion only helps in boss fights, so train with a different companion.' }
};
const pct = v => `${+(v * 100).toFixed(1)}%`;
Q.beastJob = id => { const sp = Q.beastSpec(id); return sp && JOBS[sp.passive] ? JOBS[sp.passive] : null; };
/* what a species gives at bond 1 and bond 10 (milestones add up to 3 percentage points) */
const gives = id => { const sp = Q.beastSpec(id), j = Q.beastJob(id); if (!sp || !j) return null; return { now: sp.base, max: sp.base + .03, job: j, sp }; };
const same = (a, b) => a && b && a === b;
Q.beastCompare = id => { const g = gives(id), cur = S().pets.active, cg = cur && cur !== id ? gives(cur) : null; if (!g) return '';
  if (!cg) return cur === id ? 'Your companion.' : cur ? `${esc(D.PET[cur] ? D.PET[cur].name : 'Your companion')} is your companion. This beast would replace it.` : 'No companion yet: this beast would start helping at once.';
  return same(g.job.role, cg.job.role) ? `Same job as your ${esc(D.PET[cur].name)} (${esc(cg.job.role)}): ${pct(g.max)} at Bond 10 against ${pct(cg.max)}.${Q.lvl('beastmastery') >= 75 ? '' : ' Only one beast can help at a time.'}`
    : `Different job from your ${esc(D.PET[cur].name)}: a ${esc(g.job.role.toLowerCase())} (${pct(g.now)} ${esc(g.job.what)}) instead of a ${esc(cg.job.role.toLowerCase())} (${pct(cg.now)} ${esc(cg.job.what)}). You can swap at any time.`; };
/* a beast comes home: compare it with the companion you have and offer to bring it along */
const resolve0 = Q.resolveBeastTrap;
Q.resolveBeastTrap = function (...a) { const before = new Set(Object.keys(S().pets.owned)), r = resolve0.apply(this, a);
  if (r && !Q.forecasting) for (const id of Object.keys(S().pets.owned)) if (!before.has(id) && Q.beastJob(id) && Q.popupQueue) {
    const p = D.PET[id], cur = S().pets.active;
    Q.popupQueue({ title: 'An egg hatched', body: `<div class="beast-arrival"><div class="ba-art">${Q.petSprite(p, 96)}</div><div><h3>${esc(p.name)}, ${esc(Q.beastJob(id).role)}</h3><p>${esc(D.PET[id].text || '')}</p><p>${Q.beastCompare(id)}</p></div></div>`,
      actions: [{ label: cur && cur !== id ? `Keep ${D.PET[cur] ? D.PET[cur].name : 'current'}` : 'Later' }, { label: 'Make companion', primary: true, fn: () => Q.setPet(id) }] }); }
  return r; };
})();
