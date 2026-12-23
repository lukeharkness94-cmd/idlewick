/* A completed study is the saved discovery record. Older scholars with the
   same study already finished find the same lead when they open the journal. */
(() => {
  const Q = window.DQ, D = Q.data, U = Q.ui;
  const leads = [
    {
      id: 'study_pond_margin', study: 'pond_lunch', name: 'The name in the margin', giver: 'Mabel the Cook',
      blurb: 'That little fish by the recipe? My dad drew it. He swore shrimp still lived by the reeds after the pond shifted. Bring me one, love, and I’ll pack you some of his bait.',
      obj: [{ ev:'deliver', key:'raw_shrimp', n:1, label:'Bring Mabel a raw shrimp' }],
      thanks: 'Look at that. I used to think he only took me there because it was near the kitchen. Here’s his bait, love.',
      reward: { items: { ...D.RECIPES.cook_cut_bait.out } }
    },
    {
      id: 'study_torn_sketch', study: 'goblin_counter', name: 'The missing half', giver: 'Sergeant Orrin',
      blurb: 'That sketch is mine. The other half went through the wash in my coat. Next time you fight a Withy Green goblin, watch which foot it puts forward to swing.',
      obj: [{ ev:'kill', key:'goblin', n:1, label:'Watch a Withy Green goblin in a fight' }],
      thanks: 'Left foot first. I had it backwards. Have my bread while I redraw it. I’d sooner miss lunch than teach it wrong.',
      reward: { items: { bread:1 } }
    }
  ];
  for (const q of leads) {
    Object.assign(q,{town:'willowbrook', adv:1, main:false, spoken:true, rtype:'keepsake'});
    D.QUESTS.push(q);
    D.QM[q.id]=q;
  }
  const discovered = q => !q.study || Q.techDone(q.study);
  const unlocked = Q.questUnlocked, hidden = Q.questHidden, blockers = Q.questBlockers;
  Q.questUnlocked = q => discovered(q) && unlocked(q);
  Q.questHidden = q => !discovered(q) || hidden(q);
  Q.questBlockers = q => discovered(q) ? blockers(q) : [...blockers(q),'Finish '+D.TECH[q.study].name+' in Scholarship'];
  /* the leads sit under Scholarship's tiers (js/research.js studyPage), each one a way into its quest */
  U.studyLeads = () => {
    if (!Q.scholarOpen()) return '';
    const available = leads.filter(q => discovered(q) && ['new','active','ready'].includes(Q.questState(q)));
    if (!available.length) return '';
    return '<div class="study-leads"><span class="lr-label">Leads</span>'+available.map(q =>
      '<button class="btn sm" data-do="openquest" data-a="'+q.id+'" data-tip="text:'+Q.esc(q.giver)+'">'+Q.ico('book')+Q.esc(q.name)+'</button>'
    ).join('')+'</div>';
  };
})();
