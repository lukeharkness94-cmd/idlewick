/* Two established side stories offer practical approaches and permanent recipe rewards. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
const makeRecipe = (id,name,level,input,output,found) => {
  const quantity = output === 'feed' ? 8 : 1;
  const row = { id, output, qty:quantity, skill:'cooking', tab:'Farmhouse', lvl:level, xp:30, in:input, found, rumour:'A villager has a practical recipe to share.', rec:'secret_' + id };
  D.SECRET_RECIPES.push(row); D.SECRET[id] = row;
  Q.depthAddRecipe({ id:row.rec, name, skill:'cooking', tab:'Farmhouse', lvl:level, xp:30, in:input, out:{[output]:quantity}, t:3500, ev:'cook', secret:id });
};
makeRecipe('wren_supper','Wren’s travelling supper',8,{bread:2,shrimp:2},'watchman_supper','Elder Wren’s thanks for checking his field chart');
makeRecipe('mabel_scraps','Mabel’s feed from kitchen scraps',5,{burnt:2,crop_potato:1},'feed','Mabel’s thanks for clearing the granary');
const configs = {
  wren_field_notes: {
    reward:'wren_supper', text:'Wren needs a reliable chart. Decide what evidence to bring with your survey.',
    routes:{
      field:{name:'Check the pond for yourself',text:'Survey Willowbrook and catch five shrimp. Wren compares your field observations with his old map.',obj:[{ev:'survey',key:'chart_willowbrook',n:1,label:'Survey Willowbrook'}, {ev:'catch',key:'shrimp',n:5,label:'Check the pond by catching 5 shrimp'}]},
      runes:{name:'Trace the old markings',text:'Survey Willowbrook and make a batch of runes to compare their symbols with the map.',obj:[{ev:'craft',key:'rune',n:1,label:'Make one batch of runes'}, {ev:'survey',key:'chart_willowbrook',n:1,label:'Survey Willowbrook'}]}
    }
  },
  wb_granary: {
    reward:'mabel_scraps', text:'Mabel wants the grain safe and the clean-up crew fed. Choose your approach.',
    routes:{
      clear:{name:'Clear every corner',text:'Defeat twelve rats and cook five shrimp. Mabel can inspect the bins once the granary is quiet.',obj:[{ev:'kill',key:'rat',n:12,label:'Clear 12 rats from the granary'},{ev:'cook',key:'shrimp',n:5,label:'Cook 5 shrimp for the crew'}]},
      mend:{name:'Patch the grain bins',text:'Defeat six rats, bring five logs for the damaged bins and cook five shrimp. The repairs close the gaps they were using.',obj:[{ev:'kill',key:'rat',n:6,label:'Clear 6 rats from the granary'},{ev:'deliver',key:'log_normal',n:5,label:'Bring 5 logs to patch the grain bins'},{ev:'cook',key:'shrimp',n:5,label:'Cook 5 shrimp for the crew'}]}
    }
  }
};
const originals = {};
for (const id of Object.keys(configs)) { const q = D.QM[id]; originals[id] = { obj:q.obj, blurb:q.blurb }; }
const apply = () => {
  for (const [id, config] of Object.entries(configs)) {
    const q = D.QM[id], record = S()?.q[id], route = config.routes[S()?.choices?.['route:' + id]];
    // Existing accepted stories retain their objectives. Only a route chosen for this story changes them.
    q.obj = route ? route.obj : !record ? Object.values(config.routes)[0].obj : originals[id].obj;
    q.blurb = route ? config.text + ' ' + route.text : originals[id].blurb;
  }
};
const start = Q.startQuest;
Q.startQuest = id => {
  apply();
  const config = Object.hasOwn(configs,id) ? configs[id] : null;
  if (!config || S().q[id] || S().choices?.['route:' + id]) return start(id);
  if (Q.forecasting || Q.sim?.on) return;
  const body = `<div class="muse-side-choice" data-quest="${id}"><p>${Q.esc(config.text)}</p><p>Completing either approach teaches a recipe you keep.</p><div class="muse-choices">${Object.entries(config.routes).map(([key,r]) => {
    const requirements = Q.questPreparation({...D.QM[id],obj:r.obj});
    return `<button class="btn muse-choice" data-do="sidestorypick" data-a="${id}" data-b="${key}" ${requirements.length ? 'disabled' : ''}><b>${r.name}</b><span>${r.text}</span><small>${requirements.length ? requirements.map(n=>`${D.SK[n.sk].name} ${n.lvl}`).join(' · ') : 'Accept quest'}</small></button>`;
  }).join('')}</div></div>`;
  Q.modal({title:D.QM[id].name,body});
  if (S().q.first_steps?.s === 'done') setTimeout(() => {
    if (document.querySelector(`.modal .muse-side-choice[data-quest="${id}"]`) && !S().q[id]) Q.closeModal();
  },60000);
};
UI.DO.sidestorypick = (id,key) => {
  const route = configs[id]?.routes?.[key]; if (!route || S().q[id] || Q.forecasting || Q.questPreparation({...D.QM[id],obj:route.obj}).length) return;
  const before = JSON.parse(JSON.stringify(S()));
  (S().choices ||= {})['route:' + id] = key;
  apply(); start(id);
  if (!S().q[id] || !Q.save()) { Q.S = before; apply(); return; }
  Q.closeModal(); UI.render(false);
};
const claim = Q.claimQuest;
Q.claimQuest = (id,...args) => {
  const ready = configs[id] && S().q[id]?.s === 'ready', before = ready ? JSON.parse(JSON.stringify(S())) : null;
  const result = claim(id,...args);
  if (ready && S().q[id]?.s === 'done') {
    Q.learnRecipe(configs[id].reward);
    if (!Q.save()) { Q.S = before; Q.fxDirty(); }
  }
  return result;
};
const render = UI.render;
UI.render = (...args) => { apply(); return render(...args); };
const resume = Q.resumeAfterLoad;
Q.resumeAfterLoad = (...args) => { apply(); return resume(...args); };
})();
