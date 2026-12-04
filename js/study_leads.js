/* A completed study is the saved discovery record. Older scholars with the
   same study already finished find the same lead when they open the journal. */
(() => {
  const Q = window.DQ, D = Q.data, U = Q.ui;
  const leads = [
    {
      id: 'study_pond_margin', study: 'pond_lunch', name: 'The name in the margin', giver: 'Mabel the Cook',
      blurb: 'That little fish beside the recipe? My dad drew that. He swore there were still shrimp by the reeds after the pond shifted. Bring me one from Willowbrook and I’ll pack you some of his bait.',
      obj: [{ ev:'deliver', key:'raw_shrimp', n:1, label:'Bring Mabel a raw shrimp' }],
      thanks: 'Look at that. I used to think he only took me there because it was close to the kitchen. Here, love. His bait’s yours to try.',
      reward: { items: { ...D.RECIPES.cook_cut_bait.out } }
    },
    {
      id: 'study_torn_sketch', study: 'goblin_counter', name: 'The missing half', giver: 'Sergeant Orrin',
      blurb: 'That sketch in your notes is mine. The other half got wet in my coat. Next time you fight a Willowbrook goblin, watch its feet. Tell me which one it puts forward when it swings.',
      obj: [{ ev:'kill', key:'goblin', n:1, label:'Watch a Willowbrook goblin in a fight' }],
      thanks: 'Left foot first. Good. I had it backwards. Take my bread while I draw this again. I’d sooner miss lunch than teach that wrong.',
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
  const research = U.V.research;
  U.V.research = () => {
    const html = research();
    if (!Q.scholarOpen()) return html;
    const available = leads.filter(q => discovered(q) && ['new','active','ready'].includes(Q.questState(q)));
    if (!available.length) return html;
    return '<section class="panel"><h3>Leads from your studies</h3><div class="btnrow wrap">'+available.map(q =>
      '<button class="btn" data-do="openquest" data-a="'+q.id+'">'+Q.ico('book')+Q.esc(q.name)+' · '+Q.esc(q.giver)+'</button>'
    ).join('')+'</div></section>'+html;
  };
})();
