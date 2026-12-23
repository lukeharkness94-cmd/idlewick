/* Optional paid salvage crews recover part of a project's ordinary building material. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
Q.projectLabourOffer = id => {
  const p = Object.hasOwn(D.PROJECTS,id) ? D.PROJECTS[id] : null;
  if (!p || p.relic || S().projects[id] || S().projectLabour?.[id]) return null;
  const material = Object.keys(p.cost).find(k => /^(log_|plank_)/.test(k));
  if (!material) return null;
  const n = Math.min(Math.ceil(p.cost[material] / 4), Q.projectNeed(id)[material] || 0);
  return n ? { material, n, coins:Math.max(50, Math.round((p.cost.coins || 100) * 1.5)) } : null;
};
Q.hireProjectCrew = id => {
  const offer = Q.projectLabourOffer(id), p = D.PROJECTS[id];
  if (!offer || Q.forecasting || S().town !== p.town || S().coins < offer.coins) return false;
  const before = JSON.parse(JSON.stringify(S()));
  S().coins -= offer.coins;
  (S().projectLabour ||= {})[id] = true;
  const given = S().projectGiven[id] ||= {};
  given[offer.material] = (given[offer.material] || 0) + offer.n;
  if (!Q.save()) { Q.S = before; Q.fxDirty(); return false; }
  Q.journal?.('project', `A salvage crew recovered ${offer.n} ${D.ITEMS[offer.material].name.toLowerCase()} for ${p.name.toLowerCase()}.`, 'house');
  Q.emit('project'); return true;
};
UI.projectLabourHtml = id => {
  if (S().projects[id]) return '';
  if (S().projectLabour?.[id]) return '<span class="muse-crew-status" data-tip="text:Your salvage crew’s recovered timber is included in the deliveries above.">✓ Crew funded</span>';
  const offer = Q.projectLabourOffer(id); if (!offer) return '';
  const here = S().town === D.PROJECTS[id].town, affordable = S().coins >= offer.coins;
  const material = D.ITEMS[offer.material];
  const detail = `A salvage crew recovers ${offer.n} ${material.name.toLowerCase()} for ${offer.coins} coins.` +
    (!here ? ` Hire it in ${D.TOWN[D.PROJECTS[id].town].name}.` : !affordable ? ` You have ${Q.fmt(S().coins)} coins.` : '');
  return `<button class="btn sm muse-labour" data-do="projectcrew" data-a="${id}" aria-label="${Q.esc(detail)}" data-tip="text:${Q.esc(detail)}" ${here && affordable ? '' : 'disabled'}>Hire crew: ${offer.n} ${Q.esc((Q.plural || (n => n))(material.name).toLowerCase())} for ${UI.money(offer.coins)}</button>`;
};
UI.DO.projectcrew = id => { if (Q.hireProjectCrew(id)) UI.render(false); };
})();
