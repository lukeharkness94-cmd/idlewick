/* First-time lessons stay in the page. No overlays, blocked controls or repeated popups. */
(() => {
const DQ=window.DQ,D=DQ.data,UI=DQ.ui,{esc,ico}=DQ;
const S=()=>DQ.S;
const lessons={
  fishing:{title:'Fishing',text:'Pick a fish and you keep fishing until you stop, or until a stopping rule you set. New fish open as your Fishing level goes up.',towards:'Cook what you catch. Cooked fish heals you in a fight.',goal:'Catch five shrimp and cook them before you go near a goblin.',art:['fish','shrimp']},
  woodcutting:{title:'Woodcutting',text:'Pick a tree and you keep chopping until you stop. Each kind gives its own logs. New ones open as you level up.',towards:'You’ll use logs for equipment, planks, house fittings and restoring the village, so keep some.',goal:'Cut five logs, then look at the village well to see what the builders still need.',art:['wood','normal']},
  mining:{title:'Mining',text:'Pick a rock and you keep mining it. A better pickaxe is quicker, and new rocks open as your Mining level goes up.',towards:'Smithing turns ore into bars, and bars into weapons, armour and tools.',goal:'Mine some copper and tin. Smelt them together and you get bronze.',art:['mine','copper']},
  thieving:{title:'Thieving',text:'Pick somebody to steal from and you keep trying until you stop. Getting caught costs you health, so bring some food.',towards:'You get coins and materials. As your level goes up you’ll also get better shop prices and learn to pick locks.',goal:'Start with the easiest one and see how often you get away with it.',art:['thieve','villager']},
  farming:{title:'Farming',text:'Plant a seed and it grows while you do something else, even with the game closed. Animals live in your pens and give you eggs, milk, wool and so on.',towards:'Crops and what the animals give go into meals, potions and crafting.',goal:'Start with potatoes. Plant a plot and come back when they’re ready.',art:['item','seed_potato']},
  cooking:{title:'Cooking',text:'Pick a recipe and you keep cooking while the ingredients last. Food burns now and then, less often as your Cooking level goes up.',towards:'Cooked food heals you. In a fight, Auto-eat takes it from your backpack or bank.',goal:'Cook the shrimp you’ve caught before you go and fight anything.',art:['item','shrimp']},
  smithing:{title:'Smithing',text:'Smelt ore into bars, then hammer the bars into weapons, armour and tools. Each recipe shows what you still need for it.',towards:'You make your axes, pickaxes and rods here, and bars for house fittings.',goal:'Smelt copper and tin into bronze, then see what you can make with the bar.',art:['item','bar_bronze']},
  crafting:{title:'Crafting',text:'Turn hides, wood, cloth and gems into things you can wear and use. Pick a recipe and you keep making it while the materials last.',towards:'You can make bows, staves, armour, jewellery and traps. Hunting and Beastmastery both need the traps.',goal:'Spin two flax fibres into string, then use the string and two logs for a wooden trap.',art:['item','leather_vest']},
  magic:{title:'Magic',text:'Pick a spell in the Spellbook. In a fight it casts by itself, whatever weapon you hold, as long as you have its runes. The Runes tab makes Arcane runes from copper and logs at Magic 1, and Alchemy turns spare items into coins from Magic 16.',towards:'Spells do different kinds of damage. A creature’s page in the field guide says which kind hurts it most.',goal:'Mine 2 copper ore and cut 2 logs for a batch of Arcane runes, then ready a spell before your next fight.',art:['item','rune']},
  combat:{title:'Combat',text:'Pick an area and you fight whatever turns up there, at the odds shown, until you retreat or your health runs low.',towards:'Fights train your combat skills and you keep the loot. Beat the town’s boss, or finish restoring the town, to open the road on. You can eat 15 times in a boss fight until you’ve beaten it once.',goal:'Pack some food, put your gear on and try the Meadow Path. You can retreat whenever you like.',art:['creature','goblin']},
  ranged:{title:'Ranged combat',text:'Equip a bow, a crossbow or throwing knives to fight from a distance. Arrows aren’t needed, but each one adds to a shot while they last.',towards:'Ranged levels as you fight with a ranged weapon, and opens better bows, crossbows and knives.',goal:'Equip a bow, add arrows if you have some, and pick a fight at your level.',art:['item','bow_normal']}
};
Object.assign(lessons,{
 hunting:{title:'Hunting',text:'Pick an animal and you track it, lay a lure and strike. Some get away. Each animal likes one of the eight lures you cook, and with the right one a catch is far likelier. The first hunt with a lure tells you if it’s the right one. New tiers open as your Hunting level goes up.',towards:'Catches bring meat, hides, feathers, horn and antler for Cooking, Crafting and Beastmastery’s capture kit. Fieldwork lays wooden traps for a region’s materials.',goal:'Cook grain mash from bread (under Lures in Cooking), then hunt a Beginner animal.',art:['skill','hunting']},
 exploration:{title:'Exploration',text:'Survey a town you’ve reached to make its field chart. You only have to do it once.',towards:'Then you can go for walks there. They bring something home, and each one looks for a quicker way, something else to carry or an old ruin. What you find goes on the map.',goal:'Survey Withy Green with bread and feathers. A birch frame from Carpentry makes surveys quicker.',art:['skill','exploration']},
 herbalism:{title:'Herbalism',text:'Steep plants into bait, scent blends, calming draughts and wards. Pick a recipe and bring its ingredients. The stronger potions open as your level grows, and studying one opens it early.',towards:'Each one helps for a while: more fish on the line, traps that break less, calmer beasts in training.',goal:'Start with reed bait, from an onion and bread. Use it from your backpack.',art:['skill','herbalism']},
 enchanting:{title:'Enchanting',text:'Turn runes into shards at the bench. Five fire shards put fire on your weapon, and creatures that are weak to fire take extra damage from it. Under Equipment you can also spend runes and a gem on a piece you’re wearing, and each rank adds to its bonuses.',towards:'Later on you can enchant things for your house.',goal:'Make five fire shards, then put them on your weapon under Equipment.',art:['skill','enchanting']},
 carpentry:{title:'Carpentry',text:'Saw logs into planks, then build things out of them. New recipes open as your Carpentry level goes up.',towards:'Planks are needed for house fittings, village projects, traps and the ships you build at Saltmere.',goal:'To begin Sailing, build a skiff on the ship screen at Saltmere: twelve ordinary planks and four lengths of string.',art:['skill','carpentry']},
 sailing:{title:'Sailing',text:'Build your ship part by part on the ship screen, then send it out. It comes back with supplies and goes again until you stop it. Bigger ships reach farther islands. From level 25 the ships you aren’t sailing go out by themselves.',towards:'Voyages bring back cloth, gems, seeds and ore. Each Sailing level also makes you fish a bit faster.',goal:'Take the skiff to Gull Rock first and see what comes back.',art:['skill','sailing']},
 athletics:{title:'Athleticism',text:'There are three courses. The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery. Pick a station and run laps. Harder ones open as your Athleticism level goes up.',towards:'Speed makes your attacks quicker, Dodge gives a chance to shrug off a boss\u2019s special attack, and Recovery keeps you at full speed for longer while you’re away. Every lap is timed, and each station shows your best.',goal:'Run a few laps of each course, then stay on the one whose stat you want most.',art:['skill','athletics']},
 beastmastery:{title:'Beastmastery',text:'Catch mythical beasts and give them a home in your yard, or hatch the eggs you find while you work and fight. Each kind lives in its own home, and the ones you send out bring things back for you. For each beast you need the right Beastmastery level, the trap, net or halter that suits it, and a bait from Cooking. It starts out wary, and each try you answer it with Calm, Call or Feed. A good answer brings it closer and a bad one sets it back, but it never runs off. One beast goes with you as your companion.',towards:'Each kind wants one answer when it’s wary and another when it’s curious, and you find out by trying. While you’re away it uses the answers you’ve set. Captures pay Beastmastery XP, and a higher level makes a good answer likelier to work. Your companion’s bond grows when you win fights and with drills in the yard.',goal:'Cook seed cake, carry a wooden trap and catch a thimblefox on Beastmastery’s Capture tab.',art:['skill','beastmastery']}
});
Object.assign(lessons,{
 house:{towards:'Your cottage gives lasting bonuses and somewhere to keep your things.',title:'Your cottage',text:'Buy the cottage, then add rooms and fittings as you gather the materials. Each fitting shows its cost and the bonus it gives you. Decor is only for looks.',goal:'If your backpack keeps filling up, get a storage chest first.',art:['skill','woodcutting']},
 hirelings:{towards:'Give them a number and they stop when they reach it. Everything they gather goes in your bank and stays there.',title:'Workers',text:'Hire somebody and give them a job. They gather while you do other things, for as long as you can pay their wages.',goal:'Pick something you’re short of, check the wage and put somebody on it.',art:['skill','farming']},
 research:{towards:'A finished study teaches you a recipe or gives you a lasting bonus, and it says which before you pay. From level 40 you write books of your own.',title:'Scholarship',text:'Pick a study and pay for it, and it runs by itself. You can have one going in each slot, or leave Field notes in there and they carry on.',goal:'Start one you can afford, then get on with something else while it runs.',art:['item','rune']},
 museum:{title:'The museum',text:'Every creature you meet, beast you raise, relic you find and trophy you earn gets a place here. The Hall of Creatures also asks for one drop from each creature.',towards:'Fill a whole wing and you get a small permanent bonus.',goal:'Look for the wing closest to full and see what it needs.'},
 achievements:{title:'Achievements',text:'A tile for every skill you take to 99, and seventeen things you only do once.',towards:'Each one pays coins the moment you do it.',goal:'Pick one you’d like to do, and have a go.'},
 bestiary:{towards:'A creature’s page tells you its weaknesses, drops, habits and story. Any other page makes that work a little quicker.',title:'Your field guide',text:'Everything you fight, catch, gather and make has a page here that fills in as you go. Click one to see what you know and what comes next.',goal:'Choose something you’ve met and check how close you are to its next entry.',art:['creature','lanternmoth']}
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
 ranged:[[['item','bow_normal'],'Equip a bow, crossbow or knives to fight from afar.'],[['skill','ranged'],'Arrows add to each shot.'],[['icon','quest'],'Try this: a fight that suits you.']],
 hunting:[[['item','grain_mash'],'Cook a lure, pick an animal, hunt.'],[['item','feather'],'Catches give meat, hides and feathers.'],[['icon','quest'],'Try this: a Beginner animal.']],
 exploration:[[['skill','exploration'],'Survey a town for its chart, then take its walks.'],[['icon','map'],'Say what your walks look for: what you find goes on the map.'],[['icon','quest'],'Try this: chart Withy Green.']],
 herbalism:[[['skill','herbalism'],'Steep plants into bait, blends and draughts.'],[['item','reed_bait'],'Each one helps for a while once you use it.'],[['icon','quest'],'Try this: reed bait, from an onion and bread.']],
 enchanting:[[['item','rune'],'Turn runes into shards.'],[['item','shard_fire'],'Put five on your weapon.'],[['icon','quest'],'Try this: make five fire shards.']],
 carpentry:[[['item','log_normal'],'Saw logs into planks.'],[['item','plank_normal'],'Planks build fittings, traps and boats.'],[['icon','quest'],'Try this: saw planks for the skiff at Saltmere.']],
 sailing:[[['skill','sailing'],'Build the skiff on the ship screen, then sail it.'],[['icon','chest'],'It comes back with supplies and goes again.'],[['icon','quest'],'Try this: a skiff to Gull Rock.']],
 athletics:[[['skill','athletics'],'Run laps of the three courses.'],[['icon','star'],'Speed and Dodge help in fights, Recovery while you’re away.'],[['icon','quest'],'Try this: a lap of each course.']],
 beastmastery:[[['skill','beastmastery'],'Win a beast’s trust with the right trap and bait.'],[['icon','paw'],'Send it out for you, or take it along.'],[['icon','quest'],'Try this: the first beast on the list.']],
 house:[[['skill','woodcutting'],'Buy the cottage, then add rooms and fittings.'],[['icon','star'],'Fittings give lasting bonuses.'],[['icon','quest'],'Try this: a storage chest.']],
 hirelings:[[['skill','farming'],'Hire a worker and give them a job.'],[['icon','coin'],'They gather while you do other things, for wages.'],[['icon','quest'],'Try this: a material you’re short of.']],
 research:[[['item','rune'],'Pay for a study and it runs by itself.'],[['icon','book'],'Studies teach you things. Field notes are for the XP.'],[['icon','quest'],'Try this: a study you can afford.']],
 museum:[[['icon','museum'],'Everything you find gets a spot here.'],[['icon','star'],'Fill a wing for a small lasting bonus.'],[['icon','quest'],'Try this: the wing closest to full.']],
 achievements:[[['icon','trophy'],'Feats are things you only do once.'],[['icon','star'],'Every skill has a tile for level 99.'],[['icon','quest'],'Try this: pick a feat you’d like to do.']],
 bestiary:[[['icon','book'],'Everything you do fills its page here.'],[['creature','lanternmoth'],'Each new entry tells you more about it.'],[['icon','quest'],'Try this: the page closest to its next entry.']]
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
const intro=()=>`<section class="panel first-play-guide"><div class="first-play-art">${DQ.monSprite(D.MON.mudling||D.MON.chicken,96)}</div><div><span class="k">A short introduction</span><h2>Welcome to Withy Green</h2><p>Gather things, make them into other things, and use those to mend the village. Pick one task at a time. It carries on while you look round, and after you close the game.</p><div class="first-play-path"><span>Gather</span> → <span>Make &amp; equip</span> → <span>Fight &amp; restore</span></div><div class="btnrow wrap"><button class="btn primary" data-do="introstart">${S().q.first_steps?.s==='done'?'Explore activities':'Start First Steps'}</button><button class="btn sm" data-do="introskip">Skip introduction</button></div></div></section>`;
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
  cooking:{tips:[[CARD,'Pick a recipe'],[GO,'Cooks while you have food'],['#skilldock [data-a="combat"]','Food heals you in fights','right']]},
  smithing:{tips:[[CARD,'Pick a recipe'],[GO,'Works until you stop']]},
  crafting:{tips:[[CARD,'Pick a recipe'],[GO,'Works until you stop']]},
  carpentry:{tips:[[CARD,'Pick a recipe'],[GO,'Saws until you stop']]},
  magic:{tips:[['#view .spell.on','Ready one spell'],['#view .btn.primary[data-do="go"]','It casts by itself in fights']]},
  hunting:{tips:[[CARD,'Pick an animal'],[GO,'Hunts until you stop']]},
  exploration:{tips:[[CARD,'Pick where to walk'],[GO,'Works until it’s done']]},
  herbalism:{tips:[[CARD,'Pick a brew'],[GO,'Brews until you stop']]},
  enchanting:{tips:[[CARD,'Pick what to make'],[GO,'Makes it until you stop'],['#view .cross-tabs [data-b="equipment"],#pagebar [data-b="equipment"]','Put shards on your weapon here']]},
  sailing:{tips:[['#view .yard-hull.on','Build this ship'],['#view .yard-part.on','What each part takes']]},
  athletics:{tips:[[CARD,'Pick a station'],[GO,'Runs laps until you stop']]},
  beastmastery:{tips:[[['#view .home-try','#view [data-do="beastmode"]'],'Catch one in Capture'],['#view .ranch-eggs-link','Or hatch an egg']]},
  house:{tips:[['#view [data-do="buyhouse"]','Buy the cottage first']]},
  hirelings:{tips:[['#view [data-do="hire"]','Hire someone'],['#view [data-do="refreshboard"]','New faces, for a fee']]},
  research:{tips:[['#view .study-card[aria-pressed="true"],#view .study-card.selected,#view .study-card','Pick a study'],['#view [data-do="rstart"]','Runs by itself']]},
  museum:{tips:[['#view aside.mu-card','Things you could add next','below']]},
  bestiary:{tips:[['#view .gi.on','Chapters'],['#view .gt.on','Fills in as you play']]}
};
let tipBox=null,tipLesson=null,tipSig='';
const visible=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth?r:null;};
/* a tip's target: a selector, or a list tried in order; never a disabled or locked control (owner, 21 Dec 2026) */
const usable=e=>!(e.disabled||e.getAttribute('aria-disabled')==='true'||e.classList.contains('locked'));
const firstVisible=sel=>{for(const one of [].concat(sel))for(const e of document.querySelectorAll(one)){if(!usable(e))continue;const r=visible(e);if(r)return r;}return null;};
/* everything a tip may not cover (owner, 21 Dec 2026, polish sweep: "Never over words"): every line of words on
   screen and every control; pictures and empty space are fair game */
const wordBoxes=pg=>{const out=[],seen=new Set();
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()&&!n.parentElement.closest('.fv-tips,script,style,[hidden],[aria-hidden="true"]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const rg=document.createRange();
  for(let n=tw.nextNode();n;n=tw.nextNode()){rg.selectNodeContents(n);for(const r of rg.getClientRects())if(r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight)out.push(pg(r));}
  for(const e of document.querySelectorAll('#view button,#view input,#view [role="button"],#view .lw-dropdown,#skilldock button,#skilldock a')){if(seen.has(e))continue;seen.add(e);const r=visible(e);if(r)out.push(pg(r));}
  return out;};
/* while arrows are up, or waiting out a pop-up, one light check a quarter-second keeps them in place; it lets go with them */
let watching=false,lastCheck=0;
const watch=()=>{if(watching||!DQ.frame)return;watching=true;DQ.frame.add((dt,now)=>{
  if(!tipLesson){watching=false;return false;}
  if(now-lastCheck<250)return true;lastCheck=now;
  const id=S().tut&&S().tut.inline;if(!id||id!==tipLesson||pageLesson(UI.view)!==id){dropTips(!!tipBox);watching=false;return false;}
  const T=TIPS[id];if(tipBox&&T.need&&!firstVisible(T.need)){dropTips(true);watching=false;return false;}
  placeTips(id);return true;});};
/* a page's arrows are done with once they've been put away after being on screen. A pop-up that hid them, or leaving before
   any of them found a clear spot, keeps them for the next visit (26 Dec 2026; opening the page used to be enough) */
function dropTips(done){const shown=!!(tipBox&&tipBox.childElementCount);tipSig='';if(done&&shown&&tipLesson)DQ.acknowledgeLesson(tipLesson);if(tipBox){tipBox.remove();tipBox=null;}if(done&&tipLesson&&S().tut.inline===tipLesson){delete S().tut.inline;DQ.save();}tipLesson=null;}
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
  const avoid=wordBoxes(pg);if(T.avoid)for(const e of document.querySelectorAll(T.avoid)){const r=visible(e);if(r)avoid.push(pg(r));}
  const hit=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t,gap=14;
  for(const[sel,words,prefer]of T.tips){const r0=firstVisible(sel);if(!r0)continue;const r=pg(r0);
    const tip=document.createElement('div');tip.className='fv-tip';tip.textContent=words;tipBox.appendChild(tip);
    const w=tip.offsetWidth,h=tip.offsetHeight,cx=(r.l+r.r)/2,cy=(r.t+r.b)/2;
    /* each side, centred first, then slid along the target's edge, so a label finds clear space if there is any */
    const xs=[cx-w/2,r.l,r.r-w,r.l-w/2+14,r.r-w/2-14],ys=[cy-h/2,r.t,r.b-h,r.t-h/2+10,r.b-h/2-10];
    const spots=[...xs.map(x=>['below',x,r.b+gap]),...xs.map(x=>['above',x,r.t-gap-h]),...ys.map(y=>['right',r.r+gap,y]),...ys.map(y=>['left',r.l-gap-w,y])];
    if(prefer)spots.sort((a,b)=>(b[0]===prefer)-(a[0]===prefer));
    /* the arrow must still meet its target: a label slid past the edge is no good */
    const meets=(side,x,y)=>side==='below'||side==='above'?x+14<=Math.min(r.r,x+w)-0&&x+w-14>=r.l:y+12<=r.b&&y+h-12>=r.t;
    let best=null;for(const[side,x0,y0]of spots){const x=Math.max(8,Math.min(W-w-8,x0)),y=Math.max(8,Math.min(H-h-8,y0)),box={l:x,t:y,r:x+w,b:y+h};
      if(!meets(side,x,y)||hit(box,r)||avoid.some(a=>hit(box,a)))continue;best={side,x,y,box};break;}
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
    if(L&&DQ.unlockRevealsOn&&DQ.unlockRevealsOn()&&DQ.allowAutomaticReveal&&DQ.allowAutomaticReveal()){if(!TIPS[L.id])DQ.acknowledgeLesson(L.id);S().tut.inline=L.id;DQ.save();}}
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
