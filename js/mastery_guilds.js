/* Optional level-99 guilds. Progress and rewards use existing quests, S.title and original skill/folk art. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,ico}=Q;
const task=(ev,key,n,label,page)=>({ev,key,n,label,...(page?{guildPage:page}:{})});
const work=(ev,key,n,label)=>task(ev,key,n,label);
const combat=(sk,key,n,label)=>task('guildfight',sk+':'+key,n,label,'combat');
const g=(name,master,town,title,offer,trial,pursuit,advanced)=>({name,master,town,title,offer,trial,pursuit,advanced});
/* Rewritten 21 Dec 2026 (polish sweep step 7, docs/guilds-99.md): joining asks for the skill's best content, the
   specialist trial for one of its late systems used for real. Joining counts everything the hero has ever done
   (owner, 22 Dec 2026, "All of it, to join": priorOf below reads the save's own records), shown before accepting; the
   specialist trial counts only from when it is taken on, and a few of its tasks are things you have to have (a galleon,
   a matched set, a full bond). No quest takes over two hours at 99 (tests/guild-sizing.cjs, scripts/sim-guilds.cjs). */
const page=(o,p)=>({...o,guildPage:p});
const court=(sk,n,label)=>page(task('guildfight',sk+':court',n,label),'combat');
const proof=(key,label,p)=>page(task('gproof',key,1,label),p);
D.MASTERY_GUILDS={
 fishing:g('The Saltmere Anglers','Chef Piers','saltmere','Master Angler','Ghostfin and void eels, a thousand of each. I shall cook the ghostfin in butter and the eels in anything but, and you may argue with me afterwards.',[work('catch','ghostfin',1000,'Catch 1,000 ghostfin'),work('catch','voideel',1000,'Catch 1,000 void eels')],'Something to Weigh',[page(task('prize','fish:ghostfin',6,'Land 6 specimen ghostfin'),'fishing'),page(task('potfish','*',36,'Take 36 fish from your fish pots'),'fishing')]),
 woodcutting:g('The Timbermen','Foreman Dunmore','ironpeak','Master Feller','Wraithbark and gloomwood. Six hundred and fifty of each. No, hang on. Yes, of each. It’s for pit props, so I’ll be knocking on every one of them to hear if it’s sound.',[work('chop','wraithbark',650,'Cut 650 wraithbark logs'),work('chop','gloomwood',650,'Cut 650 gloomwood logs')],'The Big One',[page(task('longdone','woodcutting',1,'Fell an ancient tree'),'woodcutting')]),
 mining:g('The Deep Shift','Old Brannoc','willowbrook','Master Miner','Nullite and voidstone. A thousand would show you’re serious. Check the props first, every time, even now.',[work('mine','nullite',520,'Mine 520 nullite'),work('mine','voidstone',520,'Mine 520 voidstone')],'All the Way Down',[page(task('longdone','mining',1,'Dig a deep shaft to the bottom'),'mining')]),
 thieving:g('The Empty Pocket','Whisper','mossbarrow','The Unnoticed Guest','The steward’s purse and the royal vault. You know the trick to it? Be boring. Be so boring they forget you while they’re looking at you.',[work('thieve','steward',1000,'Make 1,000 clean lifts from the steward'),work('thieve','vault',400,'Empty 400 rooms of the royal vault')],'The Last Vault',[page(task('heisthaul','lastvault',3,'Crack the castle’s last vault 3 times'),'thieving')]),
 farming:g('The Mossbarrow Growers','Granny Bramble','mossbarrow','Champion Grower','Starfruit and moonmelon, dear, six plots of each. Mrs Cobb brings a marrow every year and thinks that’s growing, and I’d like her to see yours.',[work('harvest','starfruit',6,'Harvest 6 starfruit plots'),work('harvest','moonmelon',6,'Harvest 6 moonmelon plots')],'Best in Show',[page(task('hybrid','*',3,'Harvest 3 plots of a cross-bred crop'),'farming'),page(task('generation','*',1,'Raise a new generation of livestock'),'farming')]),
 cooking:g('The Extra Place','Mabel the Cook','willowbrook','Head Cook','There’s no hat, love, people always ask. It’s ghostfin suppers, twelve hundred of them, and before you say anything, I know, but there’s a lot of people out there who haven’t had their tea.',[work('cook','ghostfin_supper',1200,'Cook 1,200 ghostfin suppers')],'Thirty for Supper',[page(task('masterwork','cook_ghostfin_supper',5,'Cook 5 masterwork ghostfin suppers'),'cooking'),page(work('cook','watchman_supper',100,'Cook 100 watchman’s suppers'),'cooking'),page(work('cook','trail_lunch',100,'Cook 100 trail lunches'),'cooking')]),
 smithing:g('The Anvil Company','Smith Grotta','ironpeak','Master Smith','Astral. Body, legs, shield. Twelve of each. They should fit each other. I’ll try them on.',[work('smith','astral_body',12,'Smith 12 astral bodies'),work('smith','astral_legs',12,'Smith 12 astral legs'),work('smith','astral_shield',12,'Smith 12 astral shields')],'One Good Piece',[page(task('masterworkset','astral',1,'Smith a masterwork astral piece'),'smithing'),page(task('did','recipe:smelt_shared_heat',150,'Smelt 150 batches of steel on shared heat'),'smithing')]),
 crafting:g('The Hidden Stitch','Seamstress Hettie','willowbrook','Master Stitcher','Wraithbark shields and nullite charms, dear, eighty of each. I shall be turning them over to look at the back, because anybody can be neat on the front.',[work('craft','wraithbark_shield',80,'Craft 80 wraithbark shields'),work('craft','nullite_charm',80,'Craft 80 nullite charms')],'Turn It Inside Out',[page(task('masterworkskill','crafting',3,'Craft 3 masterwork pieces'),'crafting'),proof('ringset','Wear a matched ring and amulet','crafting')]),
 magic:g('The Readers’ Table','Archivist Merrow','saltmere','Reader of Spells','The Shadow Court, please, a hundred and fifty of them, with a staff or a wand. There are six of us at the table (five, on Thursdays) and we shall want to hear what went wrong as well as what went off.',[court('magic',150,'Defeat 150 Shadow Court creatures with a staff or wand')],'The Hard Paper',[page(task('trialtop','magic',1,'Win the Examination’s fifth rank'),'magic')]),
 research:g('The Listening Room','Abbot Tull','skyreach','Fellow of the Library','What would you like to know? Start there. Then write down what you see, even when it’s dull, and bring me twelve sets of notes.',[page(task('study','field_notes',12,'Complete 12 Field notes studies'),'research')],'Two Library Orders',[page(task('order','research',2,'Fill 2 library orders'),'research')]),
 melee:g('The Pass Guard','Captain Hrod','ironpeak','Blade of the Pass','Cold and still. We take people who have stood in front of the Shadow Court and walked home. A hundred and fifty would satisfy the men. I would like you to eat between them.',[court('melee',150,'Defeat 150 Shadow Court creatures with a melee weapon')],'The Fifth Rank',[page(task('trialtop','melee',1,'Win the Duelling circuit’s fifth rank'),'melee'),page(task('boss','hollowking',1,'Beat the Hollow King'),'combat')]),
 defence:g('The Old Fighters','Warden Ignis','emberfall','Old Fighter','I’m worried about how few of us get old. That’s who this is for. Win two hundred and fifty fights against things your own size. I don’t mind if you’re frightened, I am, but keep your shield up.',[page(task('fairkill','*',250,'Win 250 fights against creatures near your level'),'combat')],'Twenty Big Ones',[page(task('special','*',20,'Come through 20 boss specials: answer them, brace or shrug them off'),'combat')]),
 ranged:g('The Treeline Archers','Hunter Wynn','mossbarrow','Master Archer','It’s the Shadow Court. With a bow. They all move, um, they all move differently, and you’ve got to watch for a bit before you shoot. A hundred and fifty, sorry. There’s only four of us, so it’d be nice to have five.',[court('ranged',150,'Defeat 150 Shadow Court creatures with a ranged weapon')],'The Leaf',[page(task('trialtop','ranged',1,'Win the Shooting match’s fifth rank'),'ranged'),page(task('boss','hollowking',1,'Beat the Hollow King'),'combat')]),
 hunting:g('The Trailwardens','Sergeant Orrin','willowbrook','Master Tracker','Requirement: 300 polar bears, and gaur after that. I have tracked one bear myself. I found it. I then left. Read the ground before you go anywhere near it, and report back.',[page(work('kill','polar_bear',300,'Hunt 300 polar bears'),'hunting'),page(work('kill','gaur',300,'Hunt 300 gaur'),'hunting')],'Six for the Wall',[page(task('prizeskill','hunting',6,'Take 6 trophy catches'),'hunting')]),
 exploration:g('The Unfinished Map','Brother Aldous','skyreach','Master Mapmaker','The Hollow Crown! Three hundred walks, all written down. I did one and I had to sit on a wall. There’s a good flat bit by the east gate for your sandwiches.',[page(task('did','recipe:observe_hollow',300,'Make 300 observation walks at the Hollow Crown'),'exploration')],'Filling In the Corners',[page(task('prize','survey:hollow',3,'Turn up 3 remarkable finds on the Hollow survey'),'exploration'),page(task('order','exploration',2,'Fill 2 scholars’ expedition orders'),'exploration')]),
 herbalism:g('The Useful Weed','Mother Alder','gloomfen','Master Herbalist','Scholar’s draughts for the head and fortune draughts for the nerves. Eight batches of each. Taste as you go, but not the fortune one, not twice in a day. My sister did and she bought a horse.',[task('brew','potion_scholar',8,'Brew 8 scholar potion batches','brewery'),task('brew','potion_fortune',8,'Brew 8 fortune potion batches','brewery')],'Two Hundred Bottles',[page(work('brew','trail_decoction',200,'Brew 200 Goodtrail decoctions'),'herbalism')]),
 enchanting:g('The Lamp Room','The Last Herald','hollow','Master Enchanter','Two staves and two bows, in starmetal. I will start at the beginning this time. First you light the table. No. First you clear the table, and then you will have lit it.',[page(work('craft','starmetal_staff',2,'Infuse 2 starmetal staves'),'enchanting'),page(work('craft','starmetal_bow',2,'Infuse 2 starmetal bows'),'enchanting')],'Top Rank',[page(task('enchanttop','*',1,'Raise a worn piece to its top rank'),'enchanting')]),
 carpentry:g('The Good Joint','Boatwright Sorrel','gloomfen','Master Joiner','Sorry, it’s eight hundred elder planks. I know. But if the cut’s true you never have to touch it again, and if it’s out by a hair the whole boat knows about it. I’ll show you how I check.',[work('carve','plank_elder',800,'Saw 800 elder planks')],'A Galleon',[page(task('masterwork','saw_elder',5,'Saw 5 masterwork batches of elder planks'),'carpentry'),proof('galleon','Have a galleon on the water','sailing')]),
 sailing:g('The Safe Return','Harbourmaster Ilsa','saltmere','Master Mariner','World’s Edge: 35 returns. Sunken Crown: 35 returns. I count the ones that come back. Anyone can leave, I’ve got a book full of people who left.',[work('sail','worlds_edge',35,'Return from World’s Edge 35 times'),work('sail','sunken_crown',35,'Return from the Sunken Crown 35 times')],'One Good Haul',[page(task('prize','sail:worlds_edge',1,'Bring home a rich haul from World’s Edge'),'sailing')]),
 beastmastery:g('The Gentle Hand','Elder Peg','willowbrook','Beast Friend','It’s the eclipse roc and the celestial unicorn, pet. Twenty-five of each. My mother used to say you should let a cat come to you, and I think it’s the same, only bigger.',[page(task('trapspring','eclipse_roc',25,'Spring the trap on 25 eclipse rocs'),'beastmastery'),page(task('trapspring','celestial_unicorn',25,'Spring the trap on 25 celestial unicorns'),'beastmastery')],'Two at Heel',[page(task('train','*',24,'Finish 24 drills at the ranch'),'beastmastery'),proof('bondfull','Have a beast at a full bond','beastmastery'),page(task('pet2','second',1,'Take a second companion along'),'beastmastery')]),
 athletics:g('The Long Lap','Coach Marro','ironpeak','The Last One Still Running','The runed bag! The runed ram! The runed block! Two hundred each! Don’t look at me, look at the bag!',[page(task('lap','speed:80',200,'Run 200 laps of the runed bag'),'athletics'),page(task('lap','dodge:80',200,'Run 200 laps of the runed ram'),'athletics'),page(task('lap','recovery:80',200,'Run 200 laps of the runed block'),'athletics')],'Under the Line',[page(task('parlap','speed:80',100,'Beat par 100 times on the runed bag'),'athletics'),page(task('parlap','dodge:80',100,'Beat par 100 times on the runed ram'),'athletics'),page(task('parlap','recovery:80',100,'Beat par 100 times on the runed block'),'athletics')])
};
/* the Old fighter's guild is Defence's and Health's: invited at both 99 (owner, 21 Dec 2026) */
D.MASTERY_GUILDS.defence.also=['hitpoints'];
/* Hearthkeeper Brunn's Health guild was folded in; a title already earned there is kept */
D.GUILD_RETIRED={hitpoints:{title:'Hale and Hearty',quest:'guild_hitpoints_specialist'}};
D.GUILD_COURT=(D.ROSTER?.hollow?.areas?.[1]?.[1])||['void_stalker','horror','threadsaint','hollow_wight','nullbloom'];
D.GUILD_SETS={astral:['smith_astral_body','smith_astral_legs','smith_astral_shield']};
D.GUILD_HYBRIDS=['honeyberry','rosehead','butterspud'];
/* what each guild’s master says: on joining, for the second quest, and when it is done */
const TALK={
 fishing:['You are in. The Anglers meet on Mondays, there is a plate, and nobody is to mention Hobb.','Now six specimens, on the scales, where I can see them. And thirty-six from the pots, because a proper kitchen always has something in the pots.','Magnificent. I have weighed them twice and had one for lunch. There is a plaque, and it says Master Angler, and it is in butter. The wooden one comes on Friday.'],
 woodcutting:['That’s all thirteen hundred. I went round with chalk. You’re in the Timbermen now. There’s a book, and I’ve put you on the line under Dad.','There’s an ancient tree, up past where you’ve been working. It’s hours of cutting. Look which way it leans, then look again before you start.','It’s down, and it fell where you said it would. Nobody was near it? No. I asked already. Master Feller, then. I’ll write it neatly.'],
 mining:['Good ore, that. You’re in. There’s a peg with your name on. Hang your lamp on it.','Now a deep shaft. Right to the bottom. Takes a while. Timber as you go and don’t rush the last ten feet.','You got to the bottom. I never did. Got to eighty fathoms and my knees stopped. Master Miner. Come and tell me what’s down there.'],
 thieving:['Did anybody see you? No? Then who are you? Exactly. You’re in. There’s no book, because who’d write that down?','There’s one vault left in that castle that says it can’t be opened. Isn’t that rude? Three times, so they know it wasn’t luck.','Three times! And you shut the door behind you, that’s manners. There’s a title, but I wouldn’t wear it near a bank.'],
 farming:['Look at the size of those. You’re in the Growers, dear. We meet in my kitchen, and you have to move a hen to sit down.','Now something that’s not been grown before, three plots of it. And bring me on a new generation in the pens. Barbara’s offered.','First prize, dear. Mrs Cobb’s marrow came second and she’s taken it very well, she’s only told four people it was fixed.'],
 cooking:['Twelve hundred and I didn’t hear one plate come back, love. You’re in. There’s an extra place laid every night, and when there’s nobody in it, that’s yours.','Five really good ones now, the sort where people stop talking. Then a hundred watchman’s suppers and a hundred trail lunches, because it’s all very well being clever, but they’re out there in the rain.','That’s you Head Cook, and I’ve told everyone, and Orrin’s asked if it means he gets seconds. It does. It always did, love, I just didn’t tell him.'],
 smithing:['They fit. You’re in. Bring your own hammer.','One astral piece. Your best. Then the steel, a hundred and fifty on shared heat. Don’t hurry the first one.','That’s better than mine. I’ve looked for a while. Yes. It is.'],
 crafting:['Not a loose end on any of them, and I did look. You’re in the Hidden Stitch, dear. We’re not a secret, it’s only that nobody’s ever asked.','Three pieces now that you’d be happy to have turned inside out in company. And I want to see you in a ring and amulet that match, for once.','Turn round. And back. Oh, that’s beautiful, dear. I said to the baker’s wife you’d get there, and she said you wouldn’t, but you’re not to repeat that.'],
 magic:['Sit anywhere (not there, that’s the wet chair). You’re one of us now, and I’m so pleased. We take turns to read, and we take turns to put things out.','Examiner Pell has a fifth paper. I sat it once, and I still think about question nine. Win that, and I’ll have your chair done in proper cloth.','She gave you a pass? In ink? Then I’ve nothing to add, except the cloth, which is green (I hope you like green), and the kettle, which is on.'],
 research:['Twelve sets of notes. I’ve read them all. Did you mean to draw a duck in number seven? I hope so. Welcome to the Listening Room.','Two people have asked the library for something and I can’t find it. Would you? It’s mostly knowing which shelf nobody dusts.','They’ve both had their answers, and one of them has written back with another question. Isn’t that good? There’s a desk for you by the window.'],
 melee:['Clear and cold. A hundred and fifty, and you came back from each of them, I kept a tally. You are one of the guard, and the men have moved up on the bench.','Two things remain. Corwen’s fifth rank, and the Hollow King. I would do them in that order, because Corwen is the stricter.','Snow stopped at noon. Both done, and you are standing here. The men have had a shield painted. They have spelled your name in a way I had not seen before.'],
 defence:['Two hundred and fifty and you’ve still got all your fingers. Good. You’re one of the old fighters now, whatever age you are.','I want you to stand in front of twenty big ones, the sort where you see it coming and your stomach drops. Block it, brace for it or shrug it off, I don’t mind which.','Twenty, and here you are. I slept properly last night, for once. Have the chair by the stove, that’s the one we give people.'],
 ranged:['Oh, that’s, you did all of them. Right. You’re in. That makes five. We don’t really do meetings. We sort of stand in the same bit of wood.','Sibbie’s got a fifth rank. It’s a leaf. And then, um, the Hollow King. I’ll walk up with you as far as the gate, if you want. We don’t have to talk.','You hit the leaf. I was there, I was behind the pie stall. I didn’t clap in case it put you off, so, um, well done.'],
 hunting:['300 bears. I have checked the figure. You are now a Trailwarden. There is a badge. Polish it on Sundays.','Requirement: six trophy catches, for the wall. I have measured, and there is room for six.','Six, mounted, level. I used a spirit level. Master Tracker is confirmed as of today. I have told the hens to stand easy.'],
 exploration:['Three hundred! My feet hurt just reading it. You’re on the map now, down in the corner, I drew you with a hat. There’s soup.','There’s still some white bits. Three proper finds, please, and there are two scholars who keep writing to me about their orders. I’ve started hiding from the post.','It’s full! Well, nearly, there’s a bit under the soup. Master Mapmaker! Sit down, have mine, it’s leek.'],
 herbalism:['Good colour, no bits in it. You’re in. We’re the Useful Weed. There are three of us, and I’m the one who’s never ill.','Two hundred of the Goodtrail now, for people on the road. It’s for blisters, mostly, and for beasts with a chill. Wear gloves. You weren’t going to, were you?','Two hundred bottles, and they’ve all gone. The road smells of mint as far as Smeltham. You’re a Master Herbalist, and you still want an early night.'],
 enchanting:['You have joined. You’d joined when I came in, but I didn’t like to say in case it was next week. The Lamp Room is through here, and mind the lamps.','Take one piece you wear and raise it as far as it goes. It will have been worth it. I’m sorry, I’m not supposed to tell people the end.','It’s the top rank. I can read the name in it from here, and it’s yours. That’s how I know I’ve got the right day.'],
 carpentry:['They’re perfect. I put a square on every tenth one and then I felt bad about it. You’re in. I made you a stool, and it doesn’t wobble, but I’m sorry it’s plain.','Five really good batches, and then, well, a galleon. A whole one, in the water. I’ve never built one. I’d like to come and look at it, if that’s all right.','I went aboard. I went out past the reeds on it, actually, all the way, and I was fine until lunch. It’s a beautiful boat. You’re a Master Joiner, and I’ve got a sunburnt nose.'],
 sailing:['Seventy out, seventy home. Entered. You’re a member of the Safe Return, which has a room over the chandler’s and one good armchair.','Bring me one rich haul from World’s Edge. Date, weight, contents. I want something in the book that makes the next harbourmaster jealous.','Logged at 6.10 this evening, tide falling. I’ve read the entry back four times. Master Mariner. The armchair’s yours on alternate Tuesdays.'],
 beastmastery:['Fifty of them, pet, and I don’t think you raised your voice once. You’re in. It’s me and Bramble, mostly, and whatever’s followed Bramble in.','Now twenty-four drills, and one of them properly fond of you, right to the top. And take a second one along, to be company for the first.','Look at the pair of them, lying on my good rug. I’m not moving them. You’re a Beast Friend, pet, and you can come and get them after tea.'],
 athletics:['Six hundred! You’re in! Don’t sit down! There’s tea at the top of the pass and you’re going to run up to it!','Now under par! A hundred times each! I’ve got the glass, and yes, it’s slow, and no, I’m not getting another one!','You did it. That’s everything on my list. I’ve run this road for forty years and I’ve always finished on my own, so I’ll wait for you at the top. Go on. Up!']
};
/* what each guild is, in one line under its name, before the hero is anywhere near 99 */
const ABOUT={
 fishing:'Seven anglers who eat what they catch, at Chef Piers’s back table in Saltmere.',
 woodcutting:'Loggers from the woods above Cold Edge. Foreman Dunmore keeps all their names in a book.',
 mining:'The Withy Green night shift. They have their breakfast at six in the evening.',
 thieving:'Ask about them in Mossbarrow and you’ll be told it’s a card game.',
 farming:'They run the Mossbarrow show every August. The marrow class usually ends in an argument.',
 cooking:'Cooks from five towns, who write to Mabel on Sundays about what’s left over.',
 smithing:'Four smiths in Cold Edge with one good anvil. They take turns.',
 crafting:'They sit in Hettie’s front room on Thursdays and unpick things.',
 magic:'They read aloud to each other in the archive at Saltmere. There’s a bucket of sand by the door.',
 research:'A room at Highstairs with nine desks and a very loud clock.',
 melee:'The soldiers who hold the pass above Cold Edge. It has snowed on every one of their parades.',
 defence:'For people who’ve been hit a lot and are still here. They have their own chairs at Smeltham, with cushions.',
 ranged:'Four archers in the trees outside Mossbarrow. They leave each other notes.',
 hunting:'Trackers who report to Sergeant Orrin. He files the reports by animal and then by weight.',
 exploration:'They’re drawing one map of everywhere. It covers a wall at Highstairs and has started on the ceiling.',
 herbalism:'Mother Alder, her two neighbours and about three hundred jars, on the dry side of Mucklefen.',
 enchanting:'The Last Herald keeps forty lamps lit at the Hollow Crown and has to do the oil every morning.',
 carpentry:'Boat joiners at Mucklefen. They check each other’s corners with a square.',
 sailing:'For captains who’ve come home every time. Ilsa looks you up in the harbour book first.',
 beastmastery:'Peg, Granny Bramble and whatever they’re looking after this month. Bring an old towel.',
 athletics:'They run from Cold Edge to the top of the pass before breakfast. Marro shouts the whole way.'
};
const id=(sk,tier)=>'guild_'+sk+'_'+tier;
for(const[sk,G]of Object.entries(D.MASTERY_GUILDS)){
 if(!D.SK[sk])continue;G.skill=sk;G.about=ABOUT[sk]||'';G.init=id(sk,'welcome');G.specialist=id(sk,'specialist');
 for(const[tier,objs]of [['welcome',G.trial],['specialist',G.advanced]]){
 const q={id:id(sk,tier),town:G.town,name:tier==='welcome'?'An invitation to '+G.name:G.pursuit,giver:G.master,adv:1,req:tier==='specialist'?G.init:null,guild:sk,guildTier:tier,main:false,
 blurb:tier==='welcome'?G.about:`The second quest from ${G.name}.`,say:tier==='welcome'?G.offer:TALK[sk][1],
 thanks:TALK[sk][tier==='welcome'?0:2],
 obj:objs,reward:{guild:sk,guildTier:tier},rtype:'guild'};D.QUESTS.push(q);D.QM[q.id]=q;
 }
}
const unlocked0=Q.questUnlocked,blockers0=Q.questBlockers,hidden0=Q.questHidden;
const needs=sk=>[sk,...(D.MASTERY_GUILDS[sk]?.also||[])].filter(k=>D.SK[k]);
const invitedTo=sk=>needs(sk).every(k=>Q.lvl(k)>=99&&Q.skillUnlocked(k));
Q.guildNeeds=needs;
Q.questUnlocked=q=>q?.guild?invitedTo(q.guild)&&unlocked0(q):unlocked0(q);
Q.questBlockers=q=>q.guild?[...needs(q.guild).filter(k=>Q.lvl(k)<99).map(k=>`${D.SK[k].name} level 99 (you: ${Q.lvl(k)})`),...blockers0(q)]:blockers0(q);
Q.questHidden=q=>!!(q.guild&&!invitedTo(q.guild)&&!S().q[q.id])||!!hidden0?.(q);
/* everything a hero has ever done towards a joining task, from the records the save already keeps: the field guide's
   counts, kills by weapon style, near-level kills, finished studies. Nothing new is saved. */
const MASTKIND={catch:'fish',chop:'wood',mine:'mine',thieve:'thieve',harvest:'crop',sail:'sail',lap:'course',trapspring:'capture',brew:'brew'};
const priorOf=(st,o)=>{const M=st?.mast||{},n=v=>Math.max(0,Math.floor(+v||0));
 if(o.ev==='did')return n(M[o.key]);
 if(o.ev==='guildfight'){const[style]=o.key.split(':'),W=st?.styleWins?.[style]||{};return D.GUILD_COURT.reduce((t,m)=>t+n(W[m]),0);}
 if(o.ev==='fairkill')return n(st?.fairKills?.n);
 if(o.ev==='kill')return n(st?.beast?.kills?.[o.key]);
 if(o.ev==='study')return n(st?.depth?.best?.['study:'+o.key]?.done);
 const made=()=>Object.values(D.RECIPES).filter(r=>r.ev===o.ev&&r.out[o.key]).reduce((t,r)=>t+n(n(M['recipe:'+r.id])*(r.burn?.7:1)),0);/* the guide counts a burnt supper too: up to 30% of them */
 if(['cook','smith','craft','carve'].includes(o.ev))return made();
 if(o.ev==='brew')return n(M['brew:'+o.key])+made();
 return MASTKIND[o.ev]?n(M[MASTKIND[o.ev]+':'+o.key]):0;};
Q.guildPrior=(q,i,st=S())=>q?.guildTier==='welcome'&&q.obj[i]?Math.min(q.obj[i].n,priorOf(st,q.obj[i])):0;
const obj0=Q.objProg;
/* things a guild asks you to have, read from the save while the quest is open */
const SET_GEMS=['sapphire','emerald','ruby','diamond'];
const PROOF={
 ringset:()=>{const e=S().equip||{};return SET_GEMS.some(g=>e.ring==='ring_'+g&&e.amulet==='amulet_'+g);},
 galleon:()=>Q.have('boat_galleon')>0,
 bondfull:()=>Object.keys(S().pets?.owned||{}).some(id=>Q.petLevel&&Q.petLevel(id)>=10)
};
Q.guildProof=PROOF;
Q.objProg=(q,st,i)=>{const o=q.obj[i];if(!st&&q.guildTier==='welcome')return Q.guildPrior(q,i);if(o.ev==='gproof')return st&&PROOF[o.key]?.()?1:0;if(o.ev==='guildproof')return !st?0:o.key==='enchant'?Math.min(o.n,Math.max(0,...Object.entries(S().enchants||{}).filter(([item])=>Q.have(item)>0||Object.values(S().equip||{}).includes(item)).map(([,rank])=>rank))):o.key==='boat'?(['boat_skiff','boat_cog','boat_sloop','boat_caravel','boat_galleon'].some(k=>Q.have(k)>0)?1:0):0;return obj0(q,st,i);};
Q.guildState=sk=>{const g=D.MASTERY_GUILDS[sk],r=D.GUILD_RETIRED[sk];if(!g)return r&&S().q[r.quest]?.s==='done'?'specialist':'unknown';return S().q[g.specialist]?.s==='done'?'specialist':S().q[g.init]?.s==='done'?'member':invitedTo(sk)?'invited':'locked';};
Q.guildTitle=sk=>(D.MASTERY_GUILDS[sk]||D.GUILD_RETIRED[sk]||{}).title||'';
const start0=Q.startQuest,claim0=Q.claimQuest;
/* a quest taken on the rewritten tasks is marked, so an older one can be told apart (g: 2) */
const credit=(st,qid,x)=>{const q=D.QM[qid];if(q?.guildTier!=='welcome'||x?.s!=='active')return false;x.p=q.obj.map((o,i)=>Math.max(+x.p?.[i]||0,Q.guildPrior(q,i,st)));return q.obj.every((o,i)=>x.p[i]>=o.n);};
Q.startQuest=qid=>{if(D.QM[qid]?.guild&&(Q.forecasting||Q.sim?.on))return false;const fresh=!S().q[qid],r=start0(qid),x=S().q[qid];if(D.QM[qid]?.guild&&x&&!x.g)x.g=2;
 if(fresh&&x&&credit(S(),qid,x)){x.s='ready';Q.log?.(`Quest ready: ${D.QM[qid].name}.`,'quest');Q.emit('quests');}return r;};
/* a guild quest begun on the old tasks: one that was ready keeps its claim; one still open starts again on the new
   tasks, since its counts were for other work (21 Dec 2026) */
(Q.saveChecks=Q.saveChecks||[]).push(st=>{for(const[qid,x]of Object.entries(st?.q||{})){const q=D.QM[qid];if(!q?.guild||!x||x.g)continue;if(x.s==='active'){x.p=q.obj.map(()=>0);x.g=2;}}
 /* a joining quest taken before everything counted gets its earlier work (24 Dec 2026) */
 for(const[qid,x]of Object.entries(st?.q||{}))if(x&&credit(st,qid,x))x.s='ready';});
Q.claimQuest=(qid,...args)=>{
 if(!D.QM[qid]?.guild)return claim0(qid,...args);
 if(Q.forecasting||Q.sim?.on)return false;
 const quest=D.QM[qid];if(S().q[qid]?.s==='ready'&&S().q[qid].g&&!quest.obj.every((o,i)=>Q.objProg(quest,S().q[qid],i)>=o.n)){S().q[qid].s='active';Q.emit('quests');return false;}
 const before=JSON.parse(JSON.stringify(S())),ready=S().q[qid]?.s==='ready',result=claim0(qid,...args);
 if(ready&&S().q[qid]?.s==='done'&&!Q.save()){Q.S=before;Q.xpAliases(Q.S);Q.fxDirty();return false;}
 return result;
};
/* Extra evidence events use actual successful work, and are repeatable when older content is already complete. */
const qev0=Q.qev;
Q.qev=(ev,key,n=1)=>{qev0(ev,key,n);
 if(ev==='kill'&&D.GUILD_COURT.includes(key))qev0('guildfight',Q.weaponStyle()+':court',n);
 else if(ev==='harvest'&&D.GUILD_HYBRIDS.includes(key))qev0('hybrid','*',n);
 else if(ev==='masterwork'){for(const[set,ids]of Object.entries(D.GUILD_SETS))if(ids.includes(key))qev0('masterworkset',set,n);}};
/* one finished action of any kind, by the field guide's own key (recipe:observe_hollow, course:speed:80 ...) */
const tick0=Q.mastTick;
if(tick0)Q.mastTick=(a,n=1,...r)=>{const out=tick0(a,n,...r);if(a&&a.kind&&a.kind!=='fight')qev0('did',a.kind+':'+a.id,n>=1?n:0);return out;};
/* a worn piece raised to its top rank */
const enchant0=Q.enchant;
if(enchant0)Q.enchant=(id,...args)=>{const was=S().enchants?.[id]||0,ok=enchant0(id,...args);if(ok&&was<5&&(S().enchants?.[id]||0)>=5)Q.qev('enchanttop','*');return ok;};
const brew0=Q.brew;
Q.brew=(p,...args)=>{const ok=brew0(p,...args);if(ok)Q.qev('brew',p);return ok;};
const title0=Q.setTitle,heroTitle0=Q.heroTitle;
Q.setTitle=t=>{if(typeof t==='string'&&t.startsWith('guild:')){const sk=t.slice(6);if(Q.guildState(sk)!=='specialist')return false;S().title=t;Q.emit('title');return true;}return title0(t);};
Q.heroTitle=()=>{const t=S().title;return typeof t==='string'&&t.startsWith('guild:')&&Q.guildState(t.slice(6))==='specialist'?Q.guildTitle(t.slice(6)):heroTitle0();};
const rewards0=UI.rewards;
UI.rewards=r=>r.guild?`<span class="rw">${ico(r.guild)}${r.guildTier==='welcome'?'Guild membership seal':esc(D.MASTERY_GUILDS[r.guild].title)+', title and specialist seal'}</span>`:rewards0(r);
const rewardText0=Q.rewardText;
Q.rewardText=(r,q)=>r.guild?[r.guildTier==='welcome'?`Membership of ${D.MASTERY_GUILDS[r.guild].name}`:`The title ${D.MASTERY_GUILDS[r.guild].title} and a specialist seal`]:rewardText0(r,q);
const mastery0=UI.V.mastery;
UI.openGuild=sk=>{if(!D.MASTERY_GUILDS[sk])return;UI.tab.guildSkill=sk;UI.tab.masteryMode='guilds';if(UI.view==='mastery')UI.render(false);else Q.go('mastery');};
Object.assign(UI.DO,{
 guildselect:sk=>UI.openGuild(sk),guildmode:mode=>{UI.tab.masteryMode=mode==='ranks'?'ranks':'guilds';UI.render(false);},
 guildquest:qid=>{const q=D.QM[qid];if(q?.guild&&Q.questState(q)!=='locked')UI.DO.openquest(qid);},
 guildwear:sk=>{if(Q.guildState(sk)!=='specialist')return;Q.setTitle('guild:'+sk);Q.save();UI.renderHud();UI.render(false);}
});
UI.V.mastery=()=>{
 const mode=UI.tab.masteryMode==='ranks'?'ranks':'guilds';
 const head=`<section class="panel guild-header"><div><span class="k">Mastery</span><h2>${mode==='guilds'?'Guilds':'Ranks & titles'}</h2></div><div class="tabs"><button class="tab ${mode==='guilds'?'on':''}" data-do="guildmode" data-a="guilds">Mastery guilds</button><button class="tab ${mode==='ranks'?'on':''}" data-do="guildmode" data-a="ranks">Ranks & titles</button></div></section>`;
 if(mode==='ranks')return head+mastery0();
 const keys=Object.keys(D.MASTERY_GUILDS),sk=keys.includes(UI.tab.guildSkill)?UI.tab.guildSkill:keys.find(k=>Q.guildState(k)==='invited')||keys[0];UI.tab.guildSkill=sk;
 const G=D.MASTERY_GUILDS[sk],state=Q.guildState(sk),member=['member','specialist'].includes(state),q=D.QM[member?G.specialist:G.init],status=Q.questState(q),eligible=invitedTo(sk),skName=k=>needs(k).map(x=>D.SK[x].name).join(' and ');
 const labels={locked:'Lv 99',invited:'Invitation',member:'Member',specialist:'Specialist'};
 const rows=keys.map(k=>{const g=D.MASTERY_GUILDS[k],s=Q.guildState(k);return `<button class="guild-row ${k===sk?'on':''}" data-do="guildselect" data-a="${k}" aria-pressed="${k===sk}">${Q.artImage('skill',k,32,'',D.SK[k].name)}<span><b>${esc(g.name)}</b><small>${esc(skName(k))} guild</small></span><small>${labels[s]}</small></button>`;}).join('');
 const next=state==='specialist'?`<button class="btn primary" data-do="guildwear" data-a="${sk}">${S().title==='guild:'+sk?'Title worn':'Wear “'+esc(G.title)+'”'}</button>`:eligible&&status!=='locked'?`<button class="btn primary" data-do="guildquest" data-a="${q.id}">${{new:member?'Read the second quest':'Read the invitation',active:'Continue the challenge',ready:'Return to '+esc(G.master),done:'Read your story'}[status]}</button>`:eligible?`<button class="btn" data-do="go" data-a="map">Open the map</button>`:'';
 const req=state==='locked'?`<p class="guild-gate">Guild admission: ${needs(sk).map(k=>`<b>${esc(D.SK[k].name)} 99</b> (you: ${Q.lvl(k)})`).join('; ')}</p>`:status==='locked'?`<div class="guild-gate">${Q.questBlockers(q).map(b=>`<p>${esc(b)}</p>`).join('')}</div>`:'';
 const objectives=state==='locked'?'':state==='specialist'?`<div class="guild-seal">${Q.artImage('skill',sk,64,'',D.SK[sk].name)}<div><span class="k">Guild seal earned</span><h3>${esc(G.title)}</h3><p>${esc(G.master)} gave you this for finishing both quests.</p></div></div>`:`<div class="guild-objectives"><span class="k">${member?'Your second guild quest': 'Your first guild quest'}</span><h3>${esc(q.name)}</h3>${q.obj.map((o,i)=>`<div class="obj"><span>${esc(o.label)}</span><span class="mono" ${S().q[q.id]?`data-b="qtxt:${q.id}:${i}"`:''}>${Q.objProg(q,S().q[q.id],i)} / ${o.n}</span><span class="bar"><i ${S().q[q.id]?`data-b="qbar:${q.id}:${i}"`:`style="width:${Math.min(100,Q.objProg(q,null,i)/o.n*100)}%"`}></i></span></div>`).join('')}<p class="sm dim">${member?'This one counts from when you take it on. It earns a title and the guild’s seal.':'Everything you’ve already done counts. Then there’s “'+esc(G.pursuit)+'”.'}</p></div>`;
 return head+`<div class="guild-layout"><nav class="panel guild-list" aria-label="Skill mastery guilds">${rows}</nav><section class="panel guild-detail"><div class="journal-kicker"><span class="k" data-tip="text:Reach level 99, then finish the guild’s two quests. They are optional.">${esc(skName(sk))} guild, ${esc(D.TOWN[G.town].name)}</span><span class="state">${labels[state]}</span></div><h2>${esc(G.name)}</h2><p class="guild-about">${esc(G.about)}</p><div class="journal-giver">${Q.folkPortrait(G.master,96)}<div><b>${esc(G.master)}</b><small>Guildmaster</small></div></div><div class="guild-reading">${state==='locked'?'':`<blockquote class="quest-voice">“${esc(G.offer)}”</blockquote>`}${req}${objectives}</div><div class="guild-actions">${next}</div></section></div>`;
};
/* Direct objective routes retain the guild's journal page without starting work or spending supplies. */
const continue0=UI.DO.questcontinue,page0=Q.objPage;
Q.objPage=(q,o)=>o.guildPage||page0(q,o);
UI.DO.questcontinue=qid=>{
 const q=D.QM[qid],o=q?.guild&&q.obj.find((o,i)=>Q.objProg(q,S().q[qid],i)<o.n);if(!o)return continue0(qid);
 UI.returnTo={page:'quests',label:q.name};
 if(o.ev==='guildfight'){const[style,mon]=o.key.split(':');UI.taskChoice.combat=mon==='court'?D.GUILD_COURT[0]:mon;Q.go('combat');Q.toast('Use a '+D.SK[style].name.toLowerCase()+' weapon for this challenge.');return;}
 if(o.ev==='kill'&&(D.HUNT_GROUND||[]).includes(o.key)){UI.huntMode='ground';UI.taskChoice.hunting=o.key;Q.go('hunting');return;}
 if(o.ev==='study'){UI.tab.researchChoice=o.key;Q.go('research');return;}
 if(o.ev==='brew'&&D.POTION_RECIPES.some(r=>r.id===o.key)){const r=D.POTION_RECIPES.find(r=>r.id===o.key);if(r&&!Q.canBrew(r)){UI.tab.researchChoice=r.tech;Q.go('research');Q.toast('Research '+D.TECH[r.tech].name+' to brew this potion.');return;}UI.tab.potionChoice=o.key;Q.go('brewery');return;}
 if(o.ev==='guildproof'){if(o.key==='boat'&&UI.DO.shipyardopen)return UI.DO.shipyardopen('boat_skiff');Q.go(o.key==='enchant'?'enchanting':'carpentry');return;}
 if(o.ev==='carve'){const r=Object.values(D.RECIPES).find(r=>r.out[o.key]);if(r)return UI.focusTask('carpentry',r.id,r.tab,'carpentry');}
 if(o.ev==='sail'){UI.tab.sailing=o.key;UI.taskChoice.sailing=o.key;return UI.focusTask('sailing',o.key,null,'sailing');}
 if(o.ev==='train'&&o.key!=='*'){UI.beastSelected=o.key;UI.beastTarget=o.key;UI.beastMode=S().pets.owned[o.key]?'beasts':'shed';Q.go('beastmastery');return;}
 if(o.ev==='collect'&&D.ITEMS[o.key])return UI.DO.route(o.key);
 if(o.ev==='lap'||o.ev==='parlap'){UI.taskChoice.athletics=o.key;return Q.go('athletics');}
 if(o.guildPage&&!['catch','chop','mine','thieve','cook','smelt','smith','craft','carve','harvest','sail','brew'].includes(o.ev)){const pg=D.SK[o.guildPage]?.page||o.guildPage;return Q.go(pg);}
 return continue0(qid);
};
Q.on('levelup',(sk,lvl)=>{if(lvl!==99||Q.forecasting||Q.sim?.on)return;sk=Object.keys(D.MASTERY_GUILDS).find(k=>needs(k).includes(sk));if(!sk||!invitedTo(sk))return;Q.notify({kind:'unlock',key:'guildinvite:'+sk,icon:sk,title:'A guild invitation',text:D.MASTERY_GUILDS[sk].master+' invites you to '+D.MASTERY_GUILDS[sk].name+'.',page:'mastery',action:{label:'Read invitation',fn:()=>UI.openGuild(sk)},sound:'unlock',ttl:12000});});
})();
