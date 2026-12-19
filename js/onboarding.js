/* First-time lessons stay in the page. No overlays, blocked controls or repeated popups. */
(() => {
const DQ=window.DQ,D=DQ.data,UI=DQ.ui,{esc,ico}=DQ;
const S=()=>DQ.S;
const lessons={
  fishing:{title:'Fishing',text:'Choose a fishing spot and your character will keep fishing until you stop or set a stopping rule. Higher Fishing levels open new catches.',towards:'Raw fish can be cooked into food for your journeys and fights.',goal:'Catch five shrimp, then cook them. Food first, goblins after.',art:['fish','shrimp']},
  woodcutting:{title:'Woodcutting',text:'Choose a tree to start cutting. Each type gives its own timber, and you’ll be able to work with more types as your Woodcutting level rises.',towards:'You’ll use logs for equipment, planks, house fittings and restoring village buildings, so it’s worth keeping some.',goal:'Cut five logs, then look at the village well to see what the builders still need.',art:['wood','normal']},
  mining:{title:'Mining',text:'Choose an ore deposit and your character will keep mining it. Better pickaxes make the work faster; higher Mining levels let you work new deposits.',towards:'Smithing turns ore into metal bars, which you can use for equipment, tools and other projects.',goal:'Copper and tin are a useful start: smelt them together to make bronze.',art:['mine','copper']},
  thieving:{title:'Thieving',text:'Choose someone to steal from and your character will keep making attempts. A failed attempt costs health, so keep food available and start with an easier target.',towards:'You can find coins and materials. As you improve, you’ll also get better shop prices and learn to pick locks.',goal:'Try an easy target first and watch how often the attempts succeed before moving on.',art:['thieve','villager']},
  farming:{title:'Farming',text:'Plant seeds in a field and they’ll grow while you do something else, including while you’re away. Livestock live in the separate pasture and produce supplies of their own.',towards:'Your crops and animal produce can become meals, potions and crafting materials.',goal:'Start with potatoes. Check which seeds you have, plant a field and return when the crop is ready.',art:['item','seed_potato']},
  cooking:{title:'Cooking',text:'Choose a recipe and your character will keep cooking while the ingredients last. Food can burn, but a higher Cooking level makes that less likely.',towards:'Cooked food restores health. Auto-eat can use food from your backpack or bank during a fight.',goal:'Cook some of the shrimp you’ve caught, then check your food supply before going into combat.',art:['item','shrimp']},
  smithing:{title:'Smithing',text:'Smelt ore into bars first, then choose a recipe to forge those bars into equipment or tools. The material tiles show what each recipe still needs.',towards:'Smithing supplies weapons, armour, tools and fittings used by several other skills.',goal:'Try smelting bronze from copper and tin, then look for a useful item you can make with it.',art:['item','bar_bronze']},
  crafting:{title:'Crafting',text:'Crafting lets you work hides, wood, cloth and gems into useful equipment. Choose a recipe and gather its ingredients; the work repeats while you have enough supplies.',towards:'You can make bows, staves, armour, jewellery and traps. Several of these help you unlock or improve other skills.',goal:'Spin two flax fibres into string, then use the string and two logs for a wooden trap.',art:['item','leather_vest']},
  magic:{title:'Magic',text:'Choose a spell in Spellbook and keep it ready with any weapon: it casts by itself in a fight for its runes. Runes lets you make Arcane runes from copper and logs at Magic 1; Alchemy turns spare items into coins from Magic 16.',towards:'Spells deal different types of damage. A creature’s field guide can help you choose a spell that suits the fight.',goal:'Mine 2 copper ore and cut 2 logs for a copper rune batch, then ready a spell before your next fight.',art:['item','rune']},
  combat:{title:'Combat',text:'Choose an area to explore. You’ll encounter its creatures at the odds shown, and your character will fight automatically until you retreat or a stopping rule applies.',towards:'Fights build your combat skills and provide loot. Defeating the regional boss opens the road to the next town.',goal:'Prepare food and equipment, then try the Meadow Path. You can retreat if you need more supplies.',art:['creature','goblin']},
  ranged:{title:'Ranged combat',text:'Equip a bow, a crossbow or throwing knives to fight from a distance. Arrows aren’t needed, but each one adds to a shot while they last.',towards:'Ranged levels as you fight with them, and opens better bows, crossbows and knives.',goal:'Equip a bow, add arrows if you have some, and pick a fight at your level.',art:['item','bow_normal']}
};
Object.assign(lessons,{
 hunting:{title:'Hunting',text:'Pick an animal on the hunting ground and hunt it: track it, lay a lure, strike. Some get away. Each animal likes one of the eight lures you cook; the first hunt with a lure tells you whether it likes it, and the one it likes makes a catch far likelier. The tabs are tiers by Hunting level.',towards:'Catches bring meat, hides, feathers, horn and antler for Cooking, Crafting and Beastmastery’s capture kit. Fieldwork lays wooden traps for a region’s materials.',goal:'Cook grain mash from bread (Cooking → Lures), then hunt a Beginner animal.',art:['skill','hunting']},
 exploration:{title:'Exploration',text:'Visiting a new region and discovering its creatures earns Exploration XP. Check this page when you want to see what you haven’t explored yet.',towards:'A town’s chart opens its observation walks, and the walks bring back that town’s materials.',goal:'Look at the next region on the map and check what you need to open the road.',art:['skill','exploration']},
 herbalism:{title:'Herbalism',text:'Research a potion recipe in Scholarship, then bring its ingredients here to brew it. Each recipe shows what it makes and what supplies it needs.',towards:'Each one helps for a while: more fish on the line, traps that break less, calmer beasts in training.',goal:'Find a potion recipe you can research, gather its ingredients and brew your first batch.',art:['skill','herbalism']},
 enchanting:{title:'Enchanting',text:'Choose an item you own, then use runes and a suitable gem to enchant it. Each rank adds to the item’s equipment bonuses.',towards:'Enchanting improves equipment you want to keep using, rather than replacing it with a different item.',goal:'Start with an item you use regularly and check the cost of its next enchantment.',art:['skill','enchanting']},
 carpentry:{title:'Carpentry',text:'Saw logs into planks, then use those planks to make useful things. Recipes become available as your Carpentry level grows.',towards:'Planks are needed for house fittings, village projects, traps and the ships you build at Saltmere.',goal:'To begin Sailing, build a skiff on the ship screen at Saltmere: twelve ordinary planks and four lengths of string.',art:['skill','carpentry']},
 sailing:{title:'Sailing',text:'Build your ship part by part on the ship screen, then send it on a voyage. It comes back with supplies and repeats the route while you leave it running. Bigger ships reach farther islands.',towards:'Voyages can supply cloth, gems, seeds and ore. Developing Sailing also improves your Fishing speed.',goal:'A skiff can reach Gull Rock. Try that route first and see what comes back.',art:['skill','sailing']},
 athletics:{title:'Athleticism',text:'The gauntlet has three courses. The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery. Pick a station and run laps; harder stations open as your Athleticism level grows.',towards:'Speed makes your attacks quicker, Dodge gives a chance to shrug off a boss\u2019s special attack, and Recovery shortens the rest after a defeat. Each lap also gets a time, and your best at each station is kept.',goal:'Run a few laps of each course, then stay on the one whose stat you want most.',art:['skill','athletics']},
 beastmastery:{title:'Beastmastery',text:'Capture mythical beasts and keep them at your ranch, or hatch the eggs you find while you work and fight. Each beast needs Beastmastery at its level, the trap, net or halter that suits it and a bait from Cooking. A beast starts wary: each try you read it and answer Calm, Call or Feed. A good read brings it closer, a bad one sets it back, and it never runs off. One beast goes with you as your companion.',towards:'Captures pay Beastmastery XP; the higher your level, the better your reads. Each species wants one answer when wary and one when curious; you learn them by trying, and your standing instruction is used while you are away. Your companion gains bond XP when you win fights, and feeding and training grow the bond.',goal:'Cook seed cake, carry a wooden trap and catch a thimblefox from Beastmastery → Capture.',art:['skill','beastmastery']}
});
Object.assign(lessons,{
 house:{towards:'Your home provides lasting benefits and a place to display things you’ve earned.',title:'Your home',text:'Buy a home, then add rooms and fittings as you gather the materials. Each fitting shows its cost and the bonus it gives you. Decor is only for looks.',goal:'A storage chest is a useful early improvement if you need more backpack space.',art:['skill','woodcutting']},
 hirelings:{towards:'A finite job can collect a quantity you need and stop when it’s finished, without spending the output for you.',title:'Workers',text:'Hire a worker and assign a job. Workers gather supplies while you do other things, but they need wages to keep working.',goal:'Choose a material you’re short of, check the wage and assign a worker to gather it.',art:['skill','farming']},
 research:{towards:'Completed studies can unlock recipes or give lasting improvements. Each project explains what changes before you commit the supplies.',title:'Scholarship',text:'Choose a research project and provide its cost to begin studying it. Available research slots limit how many projects can run at once.',goal:'Start with a useful study you can afford, then carry on with another activity while it progresses.',art:['item','rune']},
 museum:{title:'The museum',text:'Every creature you meet, beast you raise, relic you find and trophy you earn gets a spot here, once, by itself. You do not hand anything in.',towards:'Fill a whole wing and the curator gives you a small permanent bonus. The empty plinths are the hint.',goal:'Look for the wing closest to full and see what it is missing.'},
 collection:{title:'Your collection',text:'The real odds of eggs, rare boss drops and lucky finds, and how many tries you have had so far. Nothing here changes the odds; it just stops you guessing.',towards:'Useful when you are deciding whether one more fight is worth it.',goal:'Pick a rare drop and see how close you are to the usual number of tries.'},
 achievements:{title:'Achievements',text:'Milestones you reach just by playing: catches, kills, restorations and odder things. They tick themselves off.',towards:'Some come with a title you can wear.',goal:'Find the one closest to done.'},
 bestiary:{towards:'Research reveals weaknesses, loot, behaviour and creature stories, so it can help you prepare for later encounters.',title:'Your field guide',text:'Every victory helps you learn about the creature you fought. Select its field-guide entry to see what you know and what the next research stage will reveal.',goal:'Choose a creature you’ve met and check how close you are to its next entry.',art:['creature','lanternmoth']}
});
/* the first visit is three pictures and three short lines (owner, 6 Dec 2026: "Make the screen you're shown when you
   first go onto a new skill a lot easier to understand. Make it more visual and simple"): what you do, what it gives
   you, one thing to try. The longer text stays in Help. Each picture is [kind, id] for DQ.artImage. */
const STEPS={
 fishing:[[['skill','fishing'],'Pick a spot. You keep fishing until you stop.'],[['item','raw_shrimp'],'Raw fish cooks into food for fights.'],[['icon','quest'],'Try this: catch 5 shrimp.']],
 woodcutting:[[['skill','woodcutting'],'Pick a tree. You keep chopping until you stop.'],[['item','log_normal'],'Logs build, craft and mend the village.'],[['icon','quest'],'Try this: cut 5 logs.']],
 mining:[[['skill','mining'],'Pick a rock. You keep mining until you stop.'],[['item','ore_copper'],'Ore smelts into bars for gear and tools.'],[['icon','quest'],'Try this: mine copper and tin.']],
 thieving:[[['skill','thieving'],'Pick a mark. A slip costs a little health.'],[['icon','coin'],'Coins and odd bits come your way.'],[['icon','quest'],'Try this: start with the easiest mark.']],
 farming:[[['item','seed_potato'],'Plant seeds. They grow while you do other things.'],[['skill','farming'],'Come back and harvest when they’re ready.'],[['icon','quest'],'Try this: plant potatoes.']],
 cooking:[[['item','raw_shrimp'],'Pick a recipe. You cook while you have food.'],[['item','shrimp'],'Cooked food heals you in a fight.'],[['icon','quest'],'Try this: cook the shrimp you caught.']],
 smithing:[[['item','ore_copper'],'Smelt ore into bars.'],[['item','bar_bronze'],'Hammer bars into weapons, armour and tools.'],[['icon','quest'],'Try this: smelt a bronze bar.']],
 crafting:[[['item','cowhide'],'Work hide, flax, wood and gems.'],[['item','leather_vest'],'Make bows, armour, traps and jewellery.'],[['icon','quest'],'Try this: spin string, then make a trap.']],
 magic:[[['item','rune'],'Make runes from copper and logs.'],[['skill','magic'],'Ready one spell. It casts by itself in fights.'],[['icon','quest'],'Try this: make a batch of runes.']],
 combat:[[['icon','attack'],'Pick an area. You fight until you retreat.'],[['item','shrimp'],'Bring food. You eat when you’re hurt.'],[['icon','quest'],'Try this: the Meadow Path.']],
 ranged:[[['item','bow_normal'],'Equip a bow to fight from a distance.'],[['skill','ranged'],'Arrows add to each shot.'],[['icon','quest'],'Try this: a fight that suits you.']],
 hunting:[[['item','grain_mash'],'Cook a lure, pick an animal, hunt.'],[['item','feather'],'Catches give meat, hides and feathers.'],[['icon','quest'],'Try this: a Beginner animal.']],
 exploration:[[['skill','exploration'],'Make a town’s chart, then walk its observations.'],[['icon','map'],'Walks bring back that town’s materials.'],[['icon','quest'],'Try this: chart Willowbrook.']],
 herbalism:[[['skill','herbalism'],'Steep plants into bait, blends and draughts.'],[['item','reed_bait'],'Each one helps for a while once you use it.'],[['icon','quest'],'Try this: reed bait, from an onion and bread.']],
 enchanting:[[['item','rune'],'Use runes and a gem on gear you own.'],[['skill','enchanting'],'Each rank makes that piece better.'],[['icon','quest'],'Try this: enchant something you use.']],
 carpentry:[[['item','log_normal'],'Saw logs into planks.'],[['item','plank_normal'],'Planks build fittings, traps and boats.'],[['icon','quest'],'Try this: saw planks for the skiff at Saltmere.']],
 sailing:[[['skill','sailing'],'Build the skiff on the ship screen, then sail it.'],[['icon','chest'],'It comes back with supplies, again and again.'],[['icon','quest'],'Try this: a skiff to Gull Rock.']],
 athletics:[[['skill','athletics'],'Run laps of the three courses.'],[['icon','star'],'Speed, Dodge and Recovery help in fights.'],[['icon','quest'],'Try this: a lap of each course.']],
 beastmastery:[[['skill','beastmastery'],'Win a beast’s trust with the right trap and bait.'],[['icon','paw'],'Keep it at the ranch, or take it along.'],[['icon','quest'],'Try this: the first beast on the list.']],
 house:[[['skill','woodcutting'],'Buy a home, then add rooms and fittings.'],[['icon','star'],'Fittings give lasting bonuses.'],[['icon','quest'],'Try this: a storage chest.']],
 hirelings:[[['skill','farming'],'Hire a worker and give them a job.'],[['icon','coin'],'They gather while you do other things, for wages.'],[['icon','quest'],'Try this: a material you’re short of.']],
 research:[[['item','rune'],'Pay for a study and it runs by itself.'],[['icon','book'],'Studies teach recipes and lasting bonuses.'],[['icon','quest'],'Try this: a study you can afford.']],
 museum:[[['icon','museum'],'Everything you find gets a spot here, by itself.'],[['icon','star'],'Fill a wing for a small lasting bonus.'],[['icon','quest'],'Try this: the wing closest to full.']],
 collection:[[['icon','chest'],'The real odds of rare drops and eggs.'],[['icon','clock'],'And how many tries you’ve had.'],[['icon','quest'],'Try this: a rare drop you want.']],
 achievements:[[['icon','trophy'],'Milestones tick themselves off as you play.'],[['icon','star'],'Some give a title to wear.'],[['icon','quest'],'Try this: the one closest to done.']],
 bestiary:[[['icon','book'],'Everything you do fills its page here.'],[['creature','lanternmoth'],'Each new entry makes you quicker at it.'],[['icon','quest'],'Try this: the page closest to its next entry.']]
};
for(const k of Object.keys(STEPS))if(lessons[k])lessons[k].steps=STEPS[k];
/* three numbered picture cards; a missing picture falls back to the step's number alone */
DQ.lessonSteps=L=>{const A=DQ.pixelArt,pic=a=>{try{if(a&&a[0]==='skill'&&A&&A.emblemUrlAt){const u=A.emblemUrlAt(a[1],2);if(u)return `<img class="px fv-pic" src="${u}" width="64" height="64" alt="" draggable="false">`;}return a&&DQ.artImage?DQ.artImage(a[0],a[1],64,'fv-pic',''):'';}catch(e){return '';}};
  return `<ol class="fv-steps">${L.steps.map(([a,t],i)=>`<li class="fv-step${i===L.steps.length-1?' fv-try':''}"><span class="fv-n" aria-hidden="true">${i+1}</span><span class="fv-art">${pic(a)}</span><p>${DQ.esc(t)}</p></li>`).join('')}</ol>`;};
DQ.skillLessons=lessons;
DQ.initGuides=()=>{
  const t=S().tut||(S().tut={done:{},hidden:false});t.done=t.done||{};
  if(t.version===1)return;
  // Existing saves keep the lessons for skills they have not used yet.
  for(const skill of Object.keys(lessons)){
    const used=skill==='combat'?['melee','defence','ranged','magic'].some(sk=>S().xp[sk]>0):S().xp[skill]>0;
    if(used)t.done['lesson:'+skill]=true;
  }
  if(DQ.totalXp()>0||S().playtime>60000)t.done.intro=true;
  t.version=1;
};
const pageLesson=page=>page==='combat'&&DQ.weaponStyle()==='ranged'?'ranged':page==='brewery'?'herbalism':page;
DQ.lessonForPage=page=>{
  DQ.initGuides();
  const skill=pageLesson(page);
  if(!lessons[skill]||S().tut.done['lesson:'+skill])return null;
  if(S().tut.hidden&&!S().seen['tutorial:'+skill])return null;
  if(D.SK[skill]&&!DQ.skillUnlocked(skill))return null;
  if(skill==='house'&&DQ.advLvl()<D.HOUSE.adv||skill==='hirelings'&&DQ.advLvl()<D.HIRE.adv||skill==='research'&&!DQ.skillUnlocked('research'))return null;
  return {id:skill,...lessons[skill]};
};
DQ.lessonInfo=id=>{DQ.initGuides();return lessons[id]||null;};
DQ.acknowledgeLesson=id=>{DQ.initGuides();if(!lessons[id])return false;S().tut.done['lesson:'+id]=true;delete S().seen['tutorial:'+id];DQ.save();return true;};
const intro=()=>`<section class="panel first-play-guide"><div class="first-play-art">${DQ.monSprite(D.MON.mudling||D.MON.chicken,96)}</div><div><span class="k">A short introduction</span><h2>Welcome to Willowbrook</h2><p>Gather supplies, turn them into useful things, and help your village grow. Pick one task at a time; it keeps working while you explore or close the game.</p><div class="first-play-path"><span>Gather</span> → <span>Make &amp; equip</span> → <span>Fight &amp; restore</span></div><div class="btnrow wrap"><button class="btn primary" data-do="introstart">${S().q.first_steps?.s==='done'?'Explore activities':'Start First Steps'}</button><button class="btn sm" data-do="introskip">Skip introduction</button></div></div></section>`;
/* a first visit points at the page's key controls with small arrows and a few words (owner, 19 Dec 2026: "use arrows or
   something to point to what the player needs to know"), never a card over the page; any click puts them away, and
   Help keeps the full guide. Each tip is [selector, words, preferred side]; `need` is a control that must be on screen before any
   arrow shows (combat waits for the first fight), and the tips go when it goes. `avoid` is never covered. */
const CARD='#view .illustrated-choices .illustrated-card[aria-pressed="true"],#view .illustrated-card.selected',GO='#view [data-do="act"].task-primary';
const RAIL=sk=>`#skilldock [data-do="go"][data-a="${sk}"]`;
const FIGHT={need:'#view .cx-go[data-do="stop"]',avoid:'#view .cx-stage',tips:[
    ['#view .cwj-where[data-do="cwpeek"]','Pick where to fight'],
    ['#view .combat-food .food-tile,#view .combat-food','Eats when you’re hurt'],
    ['#view .cx-go[data-do="stop"]','Leave the fight']]};
const TIPS={
  combat:FIGHT,ranged:FIGHT,
  fishing:{tips:[[CARD,'Pick a fish'],[GO,'Fishes until you stop'],[RAIL('cooking'),'Cook your catch here','right']]},
  woodcutting:{tips:[[CARD,'Pick a tree'],[GO,'Chops until you stop']]},
  mining:{tips:[[CARD,'Pick a rock'],[GO,'Mines until you stop'],[RAIL('smithing'),'Smelt your ore here','right']]},
  thieving:{tips:[[CARD,'Pick a mark'],[GO,'Steals until you stop'],['#view [data-do="thiefway"]','How you go about it']]},
  farming:{tips:[['#view .plot[data-do="plotpick"]','Pick a plot'],['#view .task-primary[data-do="plot"]','Plant a seed here']]},
  cooking:{tips:[[CARD,'Pick a recipe'],[GO,'Cooks while you have food'],[RAIL('combat'),'Food heals you in fights','right']]},
  smithing:{tips:[[CARD,'Pick a recipe'],[GO,'Works until you stop']]},
  crafting:{tips:[[CARD,'Pick a recipe'],[GO,'Works until you stop']]},
  carpentry:{tips:[[CARD,'Pick a recipe'],[GO,'Saws until you stop']]},
  magic:{tips:[['#view .spell.on','Ready one spell'],['#view .btn.primary[data-do="go"]','It casts by itself in fights']]},
  hunting:{tips:[[CARD,'Pick an animal'],[GO,'Hunts until you stop']]},
  exploration:{tips:[[CARD,'Pick a walk'],[GO,'Walks until you stop']]},
  herbalism:{tips:[[CARD,'Pick a brew'],[GO,'Brews until you stop']]},
  enchanting:{tips:[['#view .ench-card[aria-pressed="true"],#view .ench-card','Pick what to do'],['#view .task-primary[data-do="enchant"]','Spends runes and a gem']]},
  sailing:{tips:[['#view .yard-hull.on','Build this ship'],['#view .need-link','Where each part’s materials come from','right']]},
  athletics:{tips:[[CARD,'Pick a station'],[GO,'Runs laps until you stop']]},
  beastmastery:{tips:[['#view .btn.primary[data-do="beastmode"]','Catch your first beast'],['#view .ranch-eggs-link','Or hatch an egg']]},
  house:{tips:[['#view [data-do="buyhouse"]','Buy your home first']]},
  hirelings:{tips:[['#view [data-do="hire"]','Hire someone'],['#view [data-do="refreshboard"]','New faces, for a fee']]},
  research:{tips:[['#view .study-card[aria-pressed="true"],#view .study-card.selected,#view .study-card','Pick a study'],['#view [data-do="rstart"]','Runs by itself']]},
  museum:{tips:[['#view .mu-t.next','Things you could add next']]},
  collection:{tips:[['#view [data-do="coltab"].on','The real odds, by kind']]},
  achievements:{tips:[['#view [data-do="achfilter"].on','Closest to done']]},
  bestiary:{tips:[['#view .gi.on','Chapters'],['#view .gt.on','Fills in as you play']]}
};
let tipBox=null,tipLesson=null,tipSig='';
const visible=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth?r:null;};
const firstVisible=sel=>{for(const e of document.querySelectorAll(sel)){const r=visible(e);if(r)return r;}return null;};
/* while arrows are up, or waiting out a pop-up, one light check a quarter-second keeps them in place; it lets go with them */
let watching=false,lastCheck=0;
const watch=()=>{if(watching||!DQ.frame)return;watching=true;DQ.frame.add((dt,now)=>{
  if(!tipLesson){watching=false;return false;}
  if(now-lastCheck<250)return true;lastCheck=now;
  const id=S().tut&&S().tut.inline;if(!id||id!==tipLesson||pageLesson(UI.view)!==id){dropTips(!!tipBox);watching=false;return false;}
  const T=TIPS[id];if(tipBox&&T.need&&!firstVisible(T.need)){dropTips(true);watching=false;return false;}
  placeTips(id);return true;});};
function dropTips(done){tipSig='';if(tipBox){tipBox.remove();tipBox=null;}if(done&&tipLesson&&S().tut.inline===tipLesson){delete S().tut.inline;DQ.save();}tipLesson=null;}
DQ.dropFirstTips=()=>dropTips(true);
function placeTips(id){const T=TIPS[id];
  /* they wait while a pop-up or a big moment is up, so its own click never sweeps them away unseen */
  if(document.querySelector('.modal,#intro,.unlock-moment,.chest-moment')){if(tipBox){tipBox.remove();tipBox=null;tipSig='';}tipLesson=id;watch();return;}
  if(T.need&&!firstVisible(T.need)){if(tipLesson===id)dropTips(true);else dropTips(false);return;}
  const z=DQ.toPage||(v=>v),W=z(innerWidth),H=z(innerHeight),pg=r=>({l:z(r.left),t:z(r.top),r:z(r.right),b:z(r.bottom)});
  const layer=document.getElementById('toastlayer');if(!layer)return;
  if(!tipBox){tipBox=document.createElement('div');tipBox.className='fv-tips';tipBox.setAttribute('role','note');tipBox.setAttribute('aria-label',`${lessons[id]?lessons[id].title:'Page'} tips`);layer.appendChild(tipBox);}
  /* rebuilt only when a target moved (the page settles after a redraw) */
  const sig=T.tips.map(([sel])=>{const r=firstVisible(sel);return r?[r.left,r.top,r.width,r.height].map(v=>Math.round(v/4)).join(','):'-';}).join('|')+'|'+innerWidth+'x'+innerHeight;
  if(tipLesson===id&&sig===tipSig&&tipBox.childElementCount)return;
  tipLesson=id;tipSig=sig;tipBox.textContent='';
  const avoid=[];if(T.avoid)for(const e of document.querySelectorAll(T.avoid)){const r=visible(e);if(r)avoid.push(pg(r));}
  const hit=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t,gap=14;
  for(const[sel,words,prefer]of T.tips){const r0=firstVisible(sel);if(!r0)continue;const r=pg(r0);
    const tip=document.createElement('div');tip.className='fv-tip';tip.textContent=words;tipBox.appendChild(tip);
    const w=tip.offsetWidth,h=tip.offsetHeight,cx=(r.l+r.r)/2,cy=(r.t+r.b)/2;
    const spots=[['below',cx-w/2,r.b+gap],['above',cx-w/2,r.t-gap-h],['right',r.r+gap,cy-h/2],['left',r.l-gap-w,cy-h/2]];
    if(prefer)spots.sort((a,b)=>(b[0]===prefer)-(a[0]===prefer));
    let best=null;for(const[side,x0,y0]of spots){const x=Math.max(8,Math.min(W-w-8,x0)),y=Math.max(8,Math.min(H-h-8,y0)),box={l:x,t:y,r:x+w,b:y+h};
      if(hit(box,r)||avoid.some(a=>hit(box,a)))continue;best={side,x,y,box};break;}
    if(!best){tip.remove();continue;}
    tip.classList.add('to-'+best.side);tip.style.left=best.x+'px';tip.style.top=best.y+'px';
    /* the arrow points at the control's middle, wherever the label had to slide to */
    if(best.side==='below'||best.side==='above')tip.style.setProperty('--ax',Math.max(14,Math.min(w-14,cx-best.x))+'px');
    else tip.style.setProperty('--ay',Math.max(12,Math.min(h-12,cy-best.y))+'px');
    avoid.push(best.box);}
  watch();
}
document.addEventListener('pointerdown',()=>{if(tipBox)dropTips(true);},true);
document.addEventListener('keydown',e=>{if(tipBox&&(e.key==='Escape'||e.key==='Enter'||e.key===' '))dropTips(true);},true);
addEventListener('resize',()=>{if(tipBox&&tipLesson)placeTips(tipLesson);});
DQ.on&&DQ.on('ui',()=>{const id=S()&&S().tut&&S().tut.inline;if(!id||pageLesson(UI.view)!==id||!TIPS[id]){if(tipLesson)dropTips(!!tipBox);return;}const T=TIPS[id];if(tipBox&&T.need&&!firstVisible(T.need))return dropTips(true);placeTips(id);});
const render=UI.render;
UI.render=fresh=>{
  DQ.initGuides();
  render(fresh);
  const view=document.getElementById('view');if(!view)return;
  if(UI.view==='overview'&&!S().tut.hidden&&!S().tut.done.intro&&S().tut.restarted)view.insertAdjacentHTML('afterbegin',intro());
  /* the first visit to a skill or feature page opens its short guide once (owner, 26 Nov 2026: "the first time I
     experience something is gone (the museum, the field guide etc)"; supersedes Part B's Help-button-only rule). Same
     content as Help; seen once, then only on Help. Settings → Help & learning can switch guides off. */
  if(fresh!==false&&UI.view!==firstSeenView){firstSeenView=UI.view;const L=DQ.lessonForPage(UI.view);
    if(L&&DQ.unlockRevealsOn&&DQ.unlockRevealsOn()&&DQ.allowAutomaticReveal&&DQ.allowAutomaticReveal()){DQ.acknowledgeLesson(L.id);S().tut.inline=L.id;DQ.save();}}
  const open=S().tut.inline;
  if(open&&open===pageLesson(UI.view)&&TIPS[open]){placeTips(open);return;}
  dropTips(!!tipBox);
};
let firstSeenView=null;
Object.assign(UI.DO,{
  tuckguide:()=>dropTips(true),
  introskip:()=>{S().tut.done.intro=true;DQ.save();UI.render(false);},
  introstart:()=>{S().tut.done.intro=true;DQ.save();if(DQ.questState(D.QM.first_steps)==='new')DQ.startQuest('first_steps');if(!DQ.openingChoiceRequired?.())DQ.go('fishing');},
  resetguides:()=>{S().tut={...S().tut,done:{},hidden:false,version:1,restarted:true};DQ.save();DQ.go('overview');UI.render(false);},
  toggleguides:()=>{S().tut.hidden=!S().tut.hidden;if(S().tut.hidden)S().tut.done.intro=true;DQ.save();UI.render(false);}
});
if(UI.V.settings){const settings=UI.V.settings;UI.V.settings=()=>settings()+`<section class="panel"><div class="phead"><h2>Help &amp; learning</h2></div><p>Each skill has a quick guide you can open whenever you need it.</p><div class="btnrow wrap"><button class="btn" data-do="toggleguides">${S().tut.hidden?'Enable':'Hide'} the introduction</button><button class="btn" data-do="resetguides">Restart introduction</button></div></section>`;}
})();
