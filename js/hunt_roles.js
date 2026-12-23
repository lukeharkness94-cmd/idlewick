/* Exploration leads with the most worthwhile reachable discovery (an adventure chapter under way, an unvisited town,
   creatures still to be found nearby) and keeps the town table as short reference. Hunting is js/hunt_stalk.js. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
const hero = sk => UI.skillHero ? UI.skillHero(sk) : `<section class="panel"><h2>${D.SK[sk].name}</h2></section>`;

/* ---------- Exploration ---------- */
const discoveriesLeft = t => { const r = Q.explorationSummary(t); return r.creatures.length - r.found.length; };
Q.exploreLead = () => {
  /* 1 an adventure chapter you have started */
  const adv = D.QUESTS.find(q => q.adventure && ['active', 'ready'].includes(Q.questState(q)));
  if (adv) { const st = S().q[adv.id], o = adv.obj.find((o, i) => Q.objProg(adv, st, i) < o.n);
    return { k: 'adventure', title: `Continue: ${adv.name}`, text: o ? o.label : 'This chapter is ready to be handed in.', art: Q.folkPortrait ? Q.folkPortrait(adv.giver, 64, '') : ico('quest'), btn: ['questcontinue', adv.id, 'Continue the adventure'] }; }
  /* 2 a town you can reach but have never visited */
  const next = D.TOWNS.find(t => t.id !== S().town && Q.townUnlocked(t.id) && !S().towns[t.id]?.visited);
  if (next) { const n = Q.explorationSummary(next.id); return { k: 'town', title: `Visit ${next.name}`, text: `${n.creatures.length} creatures to find and ${n.quests.length} quests wait there. New places also teach Exploration.`, art: ico('map'), btn: ['travelto', next.id, `Travel to ${next.name}`] }; }
  /* 3 creatures still unmet where you are */
  const here = discoveriesLeft(S().town); if (here > 0) { const r = Q.explorationSummary(S().town), left = f => r.creatures.filter(m => f(m) && !r.found.includes(m)).length, fight = left(m => !m.hl && !m.tower), hunt = left(m => m.hl);
    const parts = [fight ? `${fight} to fight` : '', hunt ? `${hunt} to hunt` : ''].filter(Boolean).join(' and ');
    return { k: 'creatures', title: `Find ${parts} around ${D.TOWN[S().town].name}`, text: 'Each new one you meet starts a field-guide page and pays Exploration XP.', art: ico(fight ? 'attack' : 'paw'), btn: fight ? ['go', 'combat', 'Open Combat'] : ['go', 'hunting', 'Open Hunting'] }; }
  /* 4 another town with more to find */
  const far = D.TOWNS.filter(t => t.id !== S().town && Q.townUnlocked(t.id)).sort((a, b) => discoveriesLeft(b.id) - discoveriesLeft(a.id))[0];
  if (far && discoveriesLeft(far.id) > 0) return { k: 'far', title: `Return to ${far.name}`, text: `${discoveriesLeft(far.id)} creatures there are still undiscovered.`, art: ico('map'), btn: ['travelto', far.id, `Travel to ${far.name}`] };
  return { k: 'done', title: 'Everything within reach is explored', text: 'Beat the next boss, or finish restoring the town, to open the road onward.', art: ico('trophy'), btn: ['go', 'map', 'World map'] };
};
UI.DO.travelto = id => { if (Q.travel) Q.travel(id); };
/* the atlas splits creatures into those you fight in each town and those you hunt (owner, 26 Nov 2026). Animals are on
   the one hunting ground, so the hunted count is its own row rather than a share of every town. */
const split = r => { const fight = r.creatures.filter(m => !m.hl && !m.tower), got = l => l.filter(m => r.found.includes(m)).length;
  return `Fought ${got(fight)}/${fight.length}`; };
Q.huntingSummary = () => { const list = D.MONLIST.filter(m => m.hl && (Q.animalListed ? Q.animalListed(m) : true)), found = list.filter(m => (S().beast.kills[m.id] || 0) > 0); return { list, found }; };
const huntRow = () => { if (!Q.skillUnlocked('hunting') && !Q.huntingSummary().found.length) return ''; const h = Q.huntingSummary(), pct = h.list.length ? h.found.length / h.list.length * 100 : 0;
  return `<div class="explore-row hunt-ground-row"><b>Hunting ground</b><span class="er-bar"><span class="bar"><i style="width:${pct}%"></i></span></span><small>Hunted ${h.found.length}/${h.list.length}, all tiers</small></div>`; };
UI.V.exploration = () => {
  const lead = Q.exploreLead(), visited = D.TOWNS.filter(t => S().towns[t.id]?.visited).length;
  const leadHtml = `<section class="panel explore-lead"><div class="el-art">${lead.art}</div><div class="el-body"><span class="k">Next worthwhile discovery</span><h2>${esc(lead.title)}</h2><p>${esc(lead.text)}</p><div class="btnrow"><button class="btn primary" data-do="${lead.btn[0]}" data-a="${esc(lead.btn[1])}">${esc(lead.btn[2])}</button></div></div></section>`;
  const unseenTowns = D.TOWNS.filter(t => !S().towns[t.id]?.visited).length; const rows = D.TOWNS.filter(t => S().towns[t.id]?.visited).map(t => { const r = Q.explorationSummary(t.id), pct = r.creatures.length ? r.found.length / r.creatures.length * 100 : 0;
    return `<div class="explore-row ${r.visited ? '' : 'unseen'} ${t.id === S().town ? 'here' : ''}"><b>${r.visited ? esc(t.name) : '???'}</b><span class="er-bar"><span class="bar"><i style="width:${pct}%"></i></span></span><small>${r.visited ? `${split(r)}, ${r.completed.length}/${r.quests.length} quests${r.boss ? ', boss beaten' : ''}` : 'Not visited'}</small></div>`; }).join('');
  const table = `<section class="panel explore-table"><div class="phead"><h2>Towns</h2><small>${visited}/${D.TOWNS.length} towns visited</small></div><div class="explore-rows">${rows}${huntRow()}</div>${unseenTowns ? `<p class="sm dim">${unseenTowns} more ${unseenTowns > 1 ? 'regions lie' : 'region lies'} beyond the road.</p>` : ''}<div class="btnrow"><button class="btn" data-do="go" data-a="map">World map</button></div></section>`;
  return `${hero('exploration')}<div class="explore-page">${leadHtml}${table}</div>${UI.discoveriesPanel ? UI.discoveriesPanel() : ''}`;
};
})();
