/* A chart's observation walk can survey a local ruin. Both discoveries are
   earned by completing ordinary provisioned walks, including queued work. */
(() => {
  const Q = window.DQ, D = Q.data, U = Q.ui;
  const sites = {
    willowbrook: ['Old millrace','Trace the mill wheel’s channel','Uncover the towpath'],
    mossbarrow: ['Drovers’ arch','Read the worn cattle brands','Find the old market lane'],
    saltmere: ['Tidekeeper’s steps','Trace the high-water marks','Clear the steps above the quay'],
    ironpeak: ['Abandoned weighhouse','Read the quarry tally','Trace the ore-cart track'],
    gloomfen: ['Sunken lantern post','Find the next lamp footing','Mark the dry boardwalk'],
    emberfall: ['Cinder watch','Survey the cracked watchtower','Trace the fire wardens’ stair'],
    skyreach: ['Bell-ringer’s rest','Read the stone bell marks','Find the sheltered stair'],
    hollow: ['Flooded gatehouse','Survey the arch above the water','Mark the raised causeway']
  };
  const observation = id => D.RECIPES[id]?.town && id === 'observe_'+D.RECIPES[id].town ? D.RECIPES[id].town : null;
  (Q.saveChecks ||= []).push(state => {
    if (state.ruins === undefined) return;
    if (!state.ruins || typeof state.ruins!=='object' || Array.isArray(state.ruins)) throw Error('Invalid ruin records');
    for (const [town,site] of Object.entries(state.ruins)) {
      if (!Object.hasOwn(sites,town) || !site || ![0,1,2].includes(site.stage) ||
          typeof site.tracked!=='boolean' || (site.stage===2 && site.tracked)) throw Error('Invalid ruin stage');
    }
  });
  const stage = town => Q.S.ruins?.[town]?.stage || 0;
  const requirement = town => {
    const r = D.RECIPES['observe_'+town];
    if (!Object.hasOwn(sites,town) || !r) return 'Choose a charted region.';
    if (!Q.skillUnlocked('exploration')) return 'Learn Exploration first.';
    const gate = Q.recipeGate(r);
    if (gate) return gate;
    if (!Q.recipeLvlOk(r)) return 'Requires Exploration '+r.lvl+'.';
    if (!Q.canMake(r)) return 'Bring one bread for the observation walk.';
    return '';
  };
  Q.trackRuin = (town,on) => {
    if (!Object.hasOwn(sites,town) || Q.forecasting || stage(town)>=2) return false;
    const reason = on && requirement(town);
    if (reason) { Q.toast(reason,true); return false; }
    const records = Q.S.ruins ||= {}, old = records[town];
    records[town] = {stage:stage(town),tracked:on};
    if (Q.save()) return true;
    if (old) records[town]=old; else delete records[town];
    return false;
  };
  Q.surveyRuin = id => {
    if (Q.forecasting || !Q.S.ruins) return;
    const town=observation(id), site=town && Q.S.ruins?.[town];
    if (!site?.tracked || site.stage>=2) return;
    site.stage++;
    if (site.stage===2) site.tracked=false;
    if (!Q.sim.on && U.view==='exploration') {
      queueMicrotask(() => { if (U.view==='exploration') U.render(false); });
    }
    Q.log(sites[town][0]+' · '+(site.stage===1?'The route is marked on your chart.':'Shortcut opened for '+D.TOWN[town].name+' observations.'),'quest');
  };
  const duration = Q.durFor;
  Q.durFor = (kind,id) => {
    const usual=duration(kind,id);
    const town=kind==='recipe' && observation(id);
    // Uses the survey frame's established quarter-time saving on the walk.
    return town && stage(town)===2 ? Math.max(200,Math.round(usual*.75)) : usual;
  };
  const firstAction=U.skillFirstAction;
  U.skillFirstAction = (sk,kind,choice) => {
    const original=firstAction(sk,kind,choice);
    const town=sk==='exploration' && observation(choice.id);
    if (!town) return original;
    const [name,first,second]=sites[town], n=stage(town), tracked=Q.S.ruins?.[town]?.tracked;
    const status = n===2 ? 'Shortcut open · local observation walks take 25% less time.' :
      (n===0 ? first+'. One walk reveals the route to the next stage.' : second+'. One walk opens the local shortcut (25% less walking time).');
    const reason = n<2 && !tracked && requirement(town);
    const button = n===2 ? '' : '<button class="btn sm" data-do="trackruin" data-a="'+town+'" aria-pressed="'+!!tracked+'" '+(reason?'disabled':'')+'>'+(tracked?'Stop surveying ruin':'Survey ruin on walks')+'</button>';
    return original+'<div class="first-action"><span><b>'+Q.esc(name)+'</b> · '+n+'/2<br>'+Q.esc(status)+(n<2?'<br>'+Q.esc(reason || 'One bread per observation walk.'):'')+'</span>'+button+'</div>';
  };
  U.DO.trackruin = town => { if (Q.trackRuin(town,!Q.S.ruins?.[town]?.tracked)) U.render(false); };
})();
