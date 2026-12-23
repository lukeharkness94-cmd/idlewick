/* A completed study is the saved discovery record. Older scholars with the
   same study already finished find the same lead when they open the journal. */
(() => {
  const Q = window.DQ, D = Q.data, U = Q.ui;
  const leads = [
    {
      id: 'study_pond_margin', study: 'pond_lunch', name: 'The name in the margin', giver: 'Mabel the Cook',
      blurb: 'That little fish by the recipe’s my dad’s, love, he drew on everything. He always said there were shrimp by the reeds after the pond moved, and Mum said there weren’t, and they went on like that for years. Bring me one, would you?',
      obj: [{ ev:'deliver', key:'raw_shrimp', n:1, label:'Bring Mabel a raw shrimp' }],
      thanks: 'Well, look at that, so he was right, and I can’t even tell her. Here’s some of his bait, love, I’ve still got the tin.',
      reward: { items: { ...D.RECIPES.cook_cut_bait.out } }
    },
    {
      id: 'study_torn_sketch', study: 'goblin_counter', name: 'The missing half', giver: 'Sergeant Orrin',
      blurb: 'That sketch is mine. The other half was in my coat when Hettie washed it. The next time you fight a Withy Green goblin, observe which foot it puts forward to swing. Report back.',
      obj: [{ ev:'kill', key:'goblin', n:1, label:'Watch a Withy Green goblin in a fight' }],
      thanks: 'Left foot first. I had it down as the right. I have been teaching it as the right for nine years. Take my bread, please. I need to go and redraw this.',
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
