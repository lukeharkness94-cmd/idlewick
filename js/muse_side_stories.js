/* Two established side stories offer practical approaches and permanent recipe rewards. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
const makeRecipe = (id,name,level,input,output,found) => {
  const quantity = output === 'feed' ? 8 : 1;
  const row = { id, output, qty:quantity, skill:'cooking', tab:'Farmhouse', lvl:level, xp:30, in:input, found, rumour:'Somebody in the village will teach you this one.', rec:'secret_' + id };
  D.SECRET_RECIPES.push(row); D.SECRET[id] = row;
  Q.depthAddRecipe({ id:row.rec, name, skill:'cooking', tab:'Farmhouse', lvl:level, xp:30, in:input, out:{[output]:quantity}, t:3500, ev:'cook', secret:id });
};
makeRecipe('wren_supper','Peg’s travelling supper',8,{bread:2,shrimp:2},'watchman_supper','Elder Peg’s thanks for checking her field chart');
makeRecipe('mabel_scraps','Mabel’s feed from kitchen scraps',5,{burnt:2,crop_potato:1},'feed','Mabel’s thanks for clearing the granary');
const configs = {
  wren_field_notes: {
    reward:'wren_supper', text:'Peg wants a chart she can rely on. Survey the village, then choose what to check it against.',
    routes:{
      field:{name:'Check the pond for yourself',said:'I’d like a chart I can trust, pet, because my old one has the pond under Mabel’s kitchen. Could you survey the village for me? Then catch five shrimp, so we know where the pond really is, and I’ll draw it in.',text:'Survey Withy Green and catch five shrimp, to show where the pond is now. Peg’s old map has it under Mabel’s kitchen.',obj:[{ev:'survey',key:'chart_willowbrook',n:1,label:'Survey Withy Green'}, {ev:'catch',key:'shrimp',n:5,label:'Check the pond by catching 5 shrimp'}]},
      runes:{name:'Trace the old markings',said:'I’d like a chart I can trust, pet. Could you survey the village for me? I’d like you to make a batch of runes as well. Somebody’s written all round the edge of my old map, and I think you’d be able to read it then.',text:'Survey Withy Green and make a batch of runes. You can then read the marks somebody left round the edge of Peg’s map.',obj:[{ev:'craft',key:'rune',n:1,label:'Make one batch of runes'}, {ev:'survey',key:'chart_willowbrook',n:1,label:'Survey Withy Green'}]}
    }
  },
  wb_granary: {
    /* a town's closing quest (js/quest_story.js): cosy work either way, no fight */
    reward:'mabel_scraps', text:'Mabel wants everybody fed in the granary. Choose how you’ll get it ready.',
    routes:{
      clear:{name:'Mend, then feed',said:'I want to have everybody round to the granary for supper, love, but it isn’t fit for it yet. Could you finish one of the restorations in the village, and then cook me five shrimp? The people who did the mending are all coming.',text:'Finish a restoration in Withy Green and cook five shrimp. The people who did the mending come for supper.',obj:[{ev:'restored',key:'willowbrook',n:1,label:'Finish a restoration in Withy Green'},{ev:'cook',key:'shrimp',n:5,label:'Cook 5 shrimp for the crew’s supper'}]},
      mend:{name:'Patch the grain bins',said:'I want to have everybody round to the granary for supper, love, but the rats keep getting in through the gaps. Could you bring me five logs, so we can patch up the grain bins? Then cook me five shrimp and we’ll all eat.',text:'Bring five logs to patch the grain bins and cook five shrimp. The rats were getting in through the gaps.',obj:[{ev:'deliver',key:'log_normal',n:5,label:'Bring 5 logs to patch the grain bins'},{ev:'cook',key:'shrimp',n:5,label:'Cook 5 shrimp for the crew’s supper'}]}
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
    q.blurb = route ? route.said : originals[id].blurb;
  }
};
const start = Q.startQuest;
Q.startQuest = id => {
  apply();
  const config = Object.hasOwn(configs,id) ? configs[id] : null;
  if (!config || S().q[id] || S().choices?.['route:' + id]) return start(id);
  if (Q.forecasting || Q.sim?.on) return;
  const body = `<div class="muse-side-choice" data-quest="${id}"><p>${Q.esc(config.text)}</p><p>Either way, you learn a recipe and keep it.</p>${UI.pickConfirm({key:'side:'+id,act:'sidestorypick',a:id,confirm:'Accept quest',label:'Choose an approach',cls:'muse-choices',opts:Object.entries(config.routes).map(([key,r]) => {
    const requirements = Q.questPreparation({...D.QM[id],obj:r.obj});
    return {id:key,label:r.name,sub:r.text,disabled:!!requirements.length,why:'Needs '+requirements.map(n=>`${D.SK[n.sk].name} ${n.lvl}`).join(', ')};
  })})}</div>`;
  const modal=Q.modal({title:D.QM[id].name,body});
  if (S().q.first_steps?.s === 'done') UI.deferDecision(modal, () => !S().q[id]);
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
