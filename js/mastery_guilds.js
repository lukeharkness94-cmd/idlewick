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
 fishing:g('The Saltmere Anglers','Chef Piers','saltmere','Master Angler','I would like to invite you to join the Saltmere Anglers. There are seven of us, and we meet in my kitchen on Mondays to cook whatever we have caught. To join, you need to catch a thousand ghostfin and a thousand void eels. I shall do the ghostfin in butter. I am still thinking about the eels.',[work('catch','ghostfin',1000,'Catch 1,000 ghostfin'),work('catch','voideel',1000,'Catch 1,000 void eels')],'Something to Weigh',[page(task('prize','fish:ghostfin',20,'Land 20 specimen ghostfin'),'fishing'),page(task('potfish','*',150,'Take 150 fish from your fish pots'),'fishing')]),
 woodcutting:g('The Timbermen','Foreman Dunmore','ironpeak','Master Feller','I’d like you to join the Timbermen. We cut the wood for the pit props, so it matters that it’s good. You’d need to bring in six hundred and fifty wraithbark and six hundred and fifty gloomwood. I’ll check every log. Don’t take that the wrong way, I check everybody’s.',[work('chop','wraithbark',650,'Cut 650 wraithbark logs'),work('chop','gloomwood',650,'Cut 650 gloomwood logs')],'The Big One',[page(task('longdone','woodcutting',1,'Fell the old tree in your grove'),'woodcutting')]),
 mining:g('The Deep Shift','Old Brannoc','willowbrook','Master Miner','You’re as good as any miner I’ve worked with, so I’d like you in the Deep Shift. That’s what we call the night crew. Bring up five hundred and twenty nullite and the same of voidstone, and you’re in. Check the props before you start. I still do.',[work('mine','nullite',520,'Mine 520 nullite'),work('mine','voidstone',520,'Mine 520 voidstone')],'All the Way Down',[page(task('longdone','mining',1,'Break through again in your mine'),'mining')]),
 thieving:g('The Empty Pocket','Whisper','mossbarrow','The Unnoticed Guest','You’re as good as I am now, do you know that? I’d like you in the Empty Pocket. It’s a few of us who do this properly. We’d want to see a thousand clean lifts from the castle steward and four hundred rooms of the royal vault. Do you think you can do it?',[work('thieve','steward',1000,'Make 1,000 clean lifts from the steward'),work('thieve','vault',400,'Empty 400 rooms of the royal vault')],'The Last Vault',[page(task('heisthaul','lastvault',3,'Crack the castle’s last vault 3 times'),'thieving')]),
 farming:g('The Mossbarrow Growers','Granny Bramble','mossbarrow','Champion Grower','You ought to be in the Mossbarrow Growers, dear. We’re the ones who put on the show every August. To join, you’d need to grow six plots of starfruit and six of moonmelon. I’d like Mrs Cobb to see them, because she’s won three years running with a marrow.',[work('harvest','starfruit',6,'Harvest 6 starfruit plots'),work('harvest','moonmelon',6,'Harvest 6 moonmelon plots')],'Best in Show',[page(task('hybrid','*',3,'Harvest 3 plots of a cross-bred crop'),'farming'),page(task('generation','*',1,'Raise a new generation of livestock'),'farming')]),
 cooking:g('The Extra Place','Mabel the Cook','willowbrook','Head Cook','I’d love you to join the Extra Place, love. It’s cooks from five towns, and we write to each other on Sundays about what we’ve made and what was left over. What we ask is twelve hundred ghostfin suppers. I know that sounds like a lot, but you’d be amazed how many people haven’t had their tea.',[work('cook','ghostfin_supper',1200,'Cook 1,200 ghostfin suppers')],'Thirty for Supper',[page(task('masterwork','cook_ghostfin_supper',8,'Cook 8 perfect plates of ghostfin supper'),'cooking'),page(work('cook','watchman_supper',100,'Cook 100 watchman’s suppers'),'cooking'),page(work('cook','trail_lunch',100,'Cook 100 trail lunches'),'cooking')]),
 smithing:g('The Anvil Company','Smith Grotta','ironpeak','Master Smith','There are four of us who share an anvil up here. We’re called the Anvil Company. I’d like you to join. You’d need to make twelve astral bodies, twelve astral legs and twelve astral shields. They have to fit each other. I’ll try them on.',[work('smith','astral_body',12,'Smith 12 astral bodies'),work('smith','astral_legs',12,'Smith 12 astral legs'),work('smith','astral_shield',12,'Smith 12 astral shields')],'One Good Piece',[page(task('masterworkset','astral',2,'Smith 2 flawless pieces of astral armour'),'smithing'),page(task('did','recipe:smelt_shared_heat',150,'Smelt 150 batches of steel on shared heat'),'smithing')]),
 crafting:g('The Hidden Stitch','Seamstress Hettie','willowbrook','Master Stitcher','I’ve been looking at your work, dear, and I’d like you to join the Hidden Stitch. It’s a few of us who sew together on Thursdays. We’d want to see eighty wraithbark shields and eighty nullite charms from you first. I’ll be looking at the backs, because that’s where people get lazy.',[work('craft','wraithbark_shield',80,'Craft 80 wraithbark shields'),work('craft','nullite_charm',80,'Craft 80 nullite charms')],'Turn It Inside Out',[page(task('masterworkskill','crafting',5,'Craft 5 flawless pieces'),'crafting'),proof('ringset','Wear a matched ring and amulet','crafting')]),
 magic:g('The Readers’ Table','Archivist Merrow','saltmere','Reader of Spells','Six of us meet in the archive to read to each other, and we call it the Readers’ Table. I’d be so pleased if you joined. The others would like to see what you can do first, so could you take on a hundred and fifty of the Shadow Court, with a staff or a wand? Do come and tell us about it afterwards. We like hearing about the ones that went wrong as well.',[court('magic',150,'Defeat 150 Shadow Court creatures with a staff or wand')],'The Hard Paper',[page(task('trialtop','magic',1,'Win the Examination’s fifth rank'),'magic')]),
 research:g('The Listening Room','Abbot Tull','skyreach','Fellow of the Library','What would you like to find out? That’s how we start everybody off here. We call it the Listening Room, and there’s a desk for you if you want it. Would you do twelve Field notes studies first, and bring them to me? Write down what you see, even if it seems dull.',[page(task('study','field_notes',12,'Complete 12 Field notes studies'),'research')],'Two Library Orders',[page(task('order','research',2,'Hand in 2 orders that ask for studies'),'research')]),
 melee:g('The Pass Guard','Captain Hrod','ironpeak','Blade of the Pass','I would like to offer you a place in the Pass Guard. We are the soldiers who hold the pass above Cold Edge. The men will want to know that you can look after yourself, so I must ask for a hundred and fifty of the Shadow Court, with a melee weapon. Please eat something between fights.',[court('melee',150,'Defeat 150 Shadow Court creatures with a melee weapon')],'The Fifth Rank',[page(task('trialtop','melee',1,'Win the Duelling circuit’s fifth rank'),'melee'),page(task('boss','hollowking',1,'Beat the Hollow King'),'combat')]),
 defence:g('The Old Fighters','Warden Ignis','emberfall','Old Fighter','We’ve got some chairs here for people who’ve been knocked about and are still standing. We call ourselves the Old Fighters, and I’d like you to join us. Win two hundred and fifty fights against creatures near your own level. It’s all right to be frightened, I usually am. Just keep your shield up.',[page(task('fairkill','*',250,'Win 250 fights against creatures near your level'),'combat')],'Twenty Big Ones',[page(task('special','*',20,'Come through 20 boss specials: answer them, brace or shrug them off'),'combat')]),
 ranged:g('The Treeline Archers','Hunter Wynn','mossbarrow','Master Archer','There are four of us who go shooting together outside Mossbarrow. We call it the Treeline Archers. We’d, um, we’d like you to be the fifth. What we ask is a hundred and fifty of the Shadow Court, with a ranged weapon. Sorry, I know it’s a lot. They all move differently, so it helps to watch them first.',[court('ranged',150,'Defeat 150 Shadow Court creatures with a ranged weapon')],'The Leaf',[page(task('trialtop','ranged',1,'Win the Shooting match’s fifth rank'),'ranged'),page(task('boss','hollowking',1,'Beat the Hollow King'),'combat')]),
 hunting:g('The Trailwardens','Sergeant Orrin','willowbrook','Master Tracker','You are the best hunter I know, and I would like you to join the Trailwardens. We track animals and write down what we find, and I look after the reports. To join, I ask for three hundred polar bears and three hundred gaur. Please be careful with the bears. I tracked one once, and when I found it I went straight home.',[page(work('kill','polar_bear',300,'Hunt 300 polar bears'),'hunting'),page(work('kill','gaur',300,'Hunt 300 gaur'),'hunting')],'Twenty for the Wall',[page(task('prizeskill','hunting',20,'Bring in 20 trophies'),'hunting')]),
 exploration:g('The Unfinished Map','Brother Aldous','skyreach','Master Mapmaker','We’re drawing a map of everywhere! We call it the Unfinished Map. Would you like to help? The bit we’re missing is the Hollow Crown, so we’d need you to go for three hundred walks up there and write down what you see. I did one, and I had to have a sit down.',[page(task('did','recipe:observe_hollow',300,'Go on 300 walks round the Hollow Crown'),'exploration')],'Filling In the Corners',[page(task('prize','survey:hollow',10,'Turn up 10 remarkable finds on walks round the Hollow Crown'),'exploration'),page(task('order','exploration',2,'Hand in 2 orders that ask for walks'),'exploration')]),
 herbalism:g('The Useful Weed','Mother Alder','gloomfen','Master Herbalist','There are three of us who make medicines here, and we call ourselves the Useful Weed. We’d like you to join us. Could you brew eight batches of scholar potion and eight of fortune potion? Don’t drink the fortune one twice in a day, mind. My sister did, and she came home with a horse.',[task('brew','potion_scholar',8,'Brew 8 scholar potion batches','brewery'),task('brew','potion_fortune',8,'Brew 8 fortune potion batches','brewery')],'Two Hundred Bottles',[page(work('brew','trail_decoction',200,'Brew 200 Goodtrail decoctions'),'herbalism')]),
 enchanting:g('The Lamp Room','The Last Herald','hollow','Master Enchanter','A few of us keep the lamps lit here, and we call ourselves the Lamp Room. I’d like you to join us. You would need to infuse two starmetal staves and two starmetal bows. First you light the table. No, sorry, first you clear the table, and then you light it. I always get that the wrong way round.',[page(work('craft','starmetal_staff',2,'Infuse 2 starmetal staves'),'enchanting'),page(work('craft','starmetal_bow',2,'Infuse 2 starmetal bows'),'enchanting')],'Top Rank',[page(task('enchanttop','*',1,'Raise a worn piece to its top rank'),'enchanting')]),
 carpentry:g('The Good Joint','Boatwright Sorrel','gloomfen','Master Joiner','A few of us who build boats here have got a sort of guild, called the Good Joint. We’d like you to join, if you want to. You’d have to saw eight hundred elder planks first. I know. Sorry. They have to be dead straight or the boat leaks, so I’ll show you how I check them.',[work('carve','plank_elder',800,'Saw 800 elder planks')],'A Galleon',[page(task('masterwork','saw_elder',8,'Saw 8 flawless batches of elder planks'),'carpentry'),proof('galleon','Have a galleon on the water','sailing')]),
 sailing:g('The Safe Return','Harbourmaster Ilsa','saltmere','Master Mariner','Would you like to join the Safe Return? It’s for captains who always come home. I look people up in the harbour book before I ask them, and you’ve come back every time. We’d want you to sail to World’s Edge and back thirty-five times, and to the Sunken Crown and back thirty-five times.',[work('sail','worlds_edge',35,'Return from World’s Edge 35 times'),work('sail','sunken_crown',35,'Return from the Sunken Crown 35 times')],'Three Good Hauls',[page(task('prize','sail:worlds_edge',3,'Bring home 3 rich hauls from World’s Edge'),'sailing')]),
 beastmastery:g('The Gentle Hand','Elder Peg','willowbrook','Beast Friend','You’re so good with animals, pet. Granny Bramble and I have a little guild called the Gentle Hand, for people who look after them properly, and we’d like you in it. Would you catch twenty-five eclipse rocs and twenty-five celestial unicorns first? Take your time and let them come to you.',[page(task('trapspring','eclipse_roc',25,'Spring the trap on 25 eclipse rocs'),'beastmastery'),page(task('trapspring','celestial_unicorn',25,'Spring the trap on 25 celestial unicorns'),'beastmastery')],'Two at Heel',[page(task('train','*',24,'Finish 24 drills at the ranch'),'beastmastery'),proof('bondfull','Have a beast at a full bond','beastmastery'),page(task('pet2','second',1,'Take a second companion along'),'beastmastery')]),
 athletics:g('The Long Lap','Coach Marro','ironpeak','The Last One Still Running','You’re fit enough for the Long Lap! That’s our running club! We run to the top of the pass every morning before breakfast! To join, I want two hundred laps each on the runed bag, the runed ram and the runed block! Keep your eyes up and keep breathing!',[page(task('lap','speed:80',200,'Run 200 laps of the runed bag'),'athletics'),page(task('lap','dodge:80',200,'Run 200 laps of the runed ram'),'athletics'),page(task('lap','recovery:80',200,'Run 200 laps of the runed block'),'athletics')],'Under the Line',[page(task('parlap','speed:80',100,'Beat par 100 times on the runed bag'),'athletics'),page(task('parlap','dodge:80',100,'Beat par 100 times on the runed ram'),'athletics'),page(task('parlap','recovery:80',100,'Beat par 100 times on the runed block'),'athletics')])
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
 fishing:['You are in! We meet on Mondays, and there will be a plate laid for you. Please do not mention Hobb.','Now that you are one of us, would you like to try for Master Angler? I would want to see twenty specimen ghostfin, big ones, weighed here in front of me. And bring me thirty-six fish from your pots, because I have to cook on a Monday whether anybody has had a good week or not.','Those are magnificent. I weighed them twice, and then I had one for lunch. You are a Master Angler. I have made you a plaque out of butter, and there will be a wooden one on Friday.'],
 woodcutting:['That’s all thirteen hundred, and there’s not a bad one in there. You’re one of the Timbermen now. I keep everybody’s name in a book, and I’ve put you on the line under my dad.','There’s that old tree in the middle of your grove, and I’ve never had anybody who could fell one that size. Would you like to try? It’ll take you a few hours. Check which way it’s leaning before you start, and then check it again.','It’s down, and it fell just where you said it would. And nobody was near it? Good. Then you’re a Master Feller. I’ll write it in the book, neatly.'],
 mining:['That’s good ore. You’re in the Deep Shift. There’s a peg by the door with your name on it, so hang your lamp up.','There’s one more job, if you want it. Take that shaft of yours on until you break through again. It’s slow work. Put your timber in as you go, and don’t rush the last ten feet.','You’re through! I only ever got to eighty fathoms, and then my knees went. You’re a Master Miner now. Come and tell me what’s down there.'],
 thieving:['Did anybody see you? No? Then you’re in. We haven’t got a book to put your name in, because who’d write that down?','There’s a vault in that castle that everybody says can’t be opened. Would you like to try it? I’d want you to do it three times, because they’ll only say the first one was luck.','Three times! And you shut the door behind you, which is good manners. You’re a master thief now. I wouldn’t tell the bank.'],
 farming:['Look at the size of those! You’re in the Growers now, dear. We meet in my kitchen, and you usually have to move a hen to sit down.','If you want to win Best in Show, dear, you’ll need something the judges haven’t seen before. Cross two of your crops and grow me three plots of whatever you get. And raise a new generation of animals in the pens, because they’ll look at those too.','You’ve won first prize, dear! Mrs Cobb’s marrow came second. She’s taken it very well, and she’s only told four people it was fixed.'],
 cooking:['Twelve hundred, and not one plate came back, love! You’re in. We lay an extra place every night in case somebody turns up, and when they don’t, it’s yours.','There’s one more thing, love, and then you’re Head Cook. I want eight perfect plates of ghostfin supper, the best you can do. Then I want a hundred watchman’s suppers and a hundred trail lunches, because the people who are out in the rain need feeding as well.','That’s it, love, you’re Head Cook, and I’ve told everybody. Orrin asked if it means he gets seconds. It does. He always could have, I just never told him.'],
 smithing:['They all fit. You’re in the Anvil Company. You’ll need to bring your own hammer.','Make me two flawless pieces of astral armour. Take as long as you like over them. Then smelt a hundred and fifty batches of steel on shared heat. If you can do both, you’re a master.','I’ve been looking at these for a while. They’re better than mine. You’re a master now, and I’m glad it’s you.'],
 crafting:['Not a loose end on any of them, and I did look. You’re in the Hidden Stitch, dear. We’re not a secret, it’s only that nobody’s ever asked.','There’s one more thing I’d like to see, dear. Make me five flawless pieces, the very best you can do. And make yourself a ring and an amulet that match, and wear them, because in all this time I’ve never seen you in a pair.','Turn round. And back. Oh, that’s beautiful, dear. I said to the baker’s wife you’d get there, and she said you wouldn’t, but you’re not to repeat that.'],
 magic:['Sit anywhere (not there, that’s the wet chair). You’re one of us now, and I’m so pleased. We take turns to read, and we take turns to put things out.','You know Examiner Pell’s examination? There’s a fifth rank, and hardly anybody ever gets that far. I sat it once, and I still think about question nine. Would you try it? If you pass, I’ll have a proper chair made for you at the table.','She gave you a pass? In ink? Then I’ve nothing to add, except the cloth, which is green (I hope you like green), and the kettle, which is on.'],
 research:['Twelve sets of notes. I’ve read them all. Did you mean to draw a duck in number seven? I hope so. Welcome to the Listening Room.','Could you help me with something in the library? Two people have written to ask for things, and I can’t find either of them. If you could do two of the notes on the Notice board that ask for studies, I’d be very grateful. I’ve looked everywhere I can reach.','They’ve both had their answers, and one of them has written back with another question. Isn’t that good? There’s a desk for you by the window.'],
 melee:['A hundred and fifty, and you came back from every one. You are one of the Pass Guard now. The men have moved up, so there is room for you on the bench.','There are two things left for you to do. The first is the fifth rank of Corwen’s duelling circuit. The second is the Hollow King. I would do them in that order, because Corwen will tell you everything you are doing wrong.','You have done both, and you are standing here telling me about it. Well done. The men have had a shield painted for you. I am afraid they have spelled your name wrong.'],
 defence:['Two hundred and fifty, and you’ve still got all your fingers. Well done. You’re one of the Old Fighters now, however old you are.','You know that moment when a boss winds up for the big one, and your stomach drops? I’d like you to come through twenty of those. Answer it, brace for it or shrug it off, I don’t mind which.','That’s twenty, and you’re still here. I slept properly last night, for once. Come and have the chair by the stove. That’s the one we give to people who’ve earned it.'],
 ranged:['Oh, you did all of them. That’s, um, that’s brilliant. So that makes five of us. We don’t really have meetings. We just sort of stand in the same bit of wood.','There are two more things, if you’d like to do them. Sibbie’s shooting match has a fifth rank, where you have to hit a single leaf. And then there’s the Hollow King. I could walk up there with you, as far as the gate. Only if you want the company.','You hit the leaf! I was there, I was behind the pie stall. I didn’t clap, in case it put you off. So, um, well done. Really well done.'],
 hunting:['Three hundred of each. I checked the figures twice. Welcome to the Trailwardens. Here is your badge. Please polish it on Sundays.','There is a wall in the watch house with room for twenty trophies. I have measured it. I would like them to be yours. Bring me twenty and I will put them up myself.','All twenty are up on the wall, and they are level. I used a spirit level. You are our Master Tracker now, and I am very pleased to be the one to tell you.'],
 exploration:['Three hundred! My feet hurt just reading it! You’re on the map now, look, down in the corner. I drew you with a hat. Come and have some soup.','There are still a few white bits on the map. Could you keep walking round the Hollow until you’ve turned up ten remarkable finds? And there are two scholars who keep writing to me about their expedition orders. If you could fill those as well, I’d be so grateful. I’ve started hiding from the postman.','It’s finished! Well, nearly, there’s a bit under the soup. You’re our Master Mapmaker! Sit down, have my bowl, it’s leek.'],
 herbalism:['That’s a good colour, and there are no bits in it. You’re one of us now. There were three of us, and I’m the only one who’s never ill, so it’s nice to have some help.','There’s always somebody limping in off the road with blisters, and Goodtrail is what I give them. I get through a lot of it. Could you brew me two hundred decoctions, so I’ve got plenty put by? And wear gloves. You weren’t going to, were you?','That’s two hundred, and they’ve all gone already. Thank you. You’re a Master Herbalist now, and you still need an early night.'],
 enchanting:['Welcome to the Lamp Room. I knew you’d join, but I didn’t like to say so in case it hadn’t happened yet. Come through, and mind the lamps.','There’s one last thing I’d ask you to do. Choose a piece that you wear, one you’re fond of, and raise it all the way to its top rank. It takes a long time, but I think you’ll be glad you did it.','That’s the top rank. You can read the name in it from here, and it’s yours. You’re a master now. I’m very glad I was here to see it.'],
 carpentry:['They’re perfect. I put a square on every tenth one, and then I felt bad about it. You’re in. I made you a stool. It doesn’t wobble, but I’m sorry it’s so plain.','I’ve got two more things to ask, sorry. The first is eight flawless batches of elder planks. The second one is, well, it’s a galleon. A whole one, out on the water. I’ve never built anything that big. I’d love to come and see it when it’s done, if you don’t mind.','I went aboard! I went out past the reeds on it, actually, and I was fine until lunch. It’s a beautiful boat. You’re a Master Joiner now. And I’ve got a sunburnt nose.'],
 sailing:['That’s seventy trips out and seventy trips home. You’re one of the Safe Return now. We’ve got a room over the chandler’s, with one good armchair in it.','There’s one more thing I’d love to see, and that’s a really rich haul from World’s Edge. Bring three of them home, and I’ll write them up in the harbour book myself, with your name next to them.','I’ve written all three in the book, and I’ve read them back four times. You’re a Master Mariner now. You can have the armchair on alternate Tuesdays.'],
 beastmastery:['Fifty of them, pet, and I don’t think you raised your voice once. You’re in. It’s only me and Bramble, mostly, and whatever’s followed Bramble home.','There’s a bit more, pet, if you’d like it. Do twenty-four drills at the ranch, and get one of your beasts as fond of you as it can be. Then take a second one out with you as well, because they like the company.','Look at the pair of them, lying on my good rug. I haven’t the heart to move them. You’re a Beast Friend now, pet, and you can come and fetch them after tea.'],
 athletics:['Six hundred laps! You’re in! Don’t sit down! There’s tea at the top of the pass, and you’re going to run up to it!','You’re not finished yet! Now I want you under par, a hundred times on each of them! I’ll be timing you with the sand glass! It runs a bit slow, so that’s in your favour!','You did it! That’s everything on my list! I’ve run this road for forty years, and I’ve always been the first one up. Not any more! Go on, I’ll see you at the top!']
};
/* what each guild is, in one line under its name, before the hero is anywhere near 99 */
const ABOUT={
 fishing:'Seven people who love fishing. They meet in Chef Piers’s kitchen on Mondays and cook what they’ve caught.',
 woodcutting:'Foreman Dunmore’s loggers, who work the woods above Cold Edge and cut the timber for the mine.',
 mining:'The night shift at the Withy Green mine. Old Brannoc looks after the tools and the pegs by the door.',
 thieving:'Whisper’s friends in Mossbarrow. If you ask about them, you’ll be told it’s a card club.',
 farming:'The growers who put on the Mossbarrow show every August. They meet in Granny Bramble’s kitchen.',
 cooking:'Cooks from five towns, who write to each other and make sure there’s a meal for anybody who turns up.',
 smithing:'Four smiths in Cold Edge who share one good anvil and take turns at it.',
 crafting:'Hettie and her friends, who sew together on Thursdays and check each other’s work.',
 magic:'Six people who meet in the archive at Saltmere and read to each other. There’s a bucket of sand by the door.',
 research:'A quiet room at Highstairs with nine desks, for people who like finding things out.',
 melee:'The soldiers who hold the pass above Cold Edge. Captain Hrod is in charge.',
 defence:'People who’ve taken a lot of knocks and are still here. Warden Ignis keeps chairs for them at Smeltham.',
 ranged:'Four archers who shoot in the woods outside Mossbarrow. They’d like there to be five.',
 hunting:'Trackers who report to Sergeant Orrin. He keeps the reports in order and has read all of them.',
 exploration:'Walkers who are drawing one map of everywhere. It covers a whole wall at Highstairs.',
 herbalism:'Mother Alder and two of her neighbours, who make medicine for anybody in Mucklefen who needs it.',
 enchanting:'The few people who keep the lamps lit at the Hollow Crown, with the Last Herald in charge.',
 carpentry:'Boat joiners at Mucklefen, who check each other’s joints before anything goes in the water.',
 sailing:'Captains who’ve come home every time. Harbourmaster Ilsa checks the harbour book before she asks you.',
 beastmastery:'Peg, Granny Bramble and whatever animals they’re looking after this month.',
 athletics:'Runners who go from Cold Edge to the top of the pass before breakfast, with Coach Marro shouting.'
};
const id=(sk,tier)=>'guild_'+sk+'_'+tier;
for(const[sk,G]of Object.entries(D.MASTERY_GUILDS)){
 if(!D.SK[sk])continue;G.skill=sk;G.about=ABOUT[sk]||'';G.init=id(sk,'welcome');G.specialist=id(sk,'specialist');
 for(const[tier,objs]of [['welcome',G.trial],['specialist',G.advanced]]){
 const q={id:id(sk,tier),town:G.town,name:tier==='welcome'?'An invitation to '+G.name.replace(/^The /,'the '):G.pursuit,giver:G.master,adv:1,req:tier==='specialist'?G.init:null,guild:sk,guildTier:tier,main:false,
 blurb:tier==='welcome'?G.about:`The second quest from ${G.name.replace(/^The /,'the ')}.`,say:tier==='welcome'?G.offer:TALK[sk][1],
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
const LUCKY_WAS={fishing:6,cooking:5,smithing:1,crafting:3,hunting:6,exploration:3,carpentry:5,sailing:1};
/* a quest taken on the rewritten tasks is marked, so an older one can be told apart (g: 2) */
const credit=(st,qid,x)=>{const q=D.QM[qid];if(q?.guildTier!=='welcome'||x?.s!=='active')return false;x.p=q.obj.map((o,i)=>Math.max(+x.p?.[i]||0,Q.guildPrior(q,i,st)));return q.obj.every((o,i)=>x.p[i]>=o.n);};
Q.startQuest=qid=>{if(D.QM[qid]?.guild&&(Q.forecasting||Q.sim?.on))return false;const fresh=!S().q[qid],r=start0(qid),x=S().q[qid];if(D.QM[qid]?.guild&&x&&!x.g)x.g=3;
 if(fresh&&x&&credit(S(),qid,x)){x.s='ready';Q.log?.(`Quest ready: ${D.QM[qid].name}.`,'quest');Q.emit('quests');}return r;};
/* a guild quest begun on the old tasks: one that was ready keeps its claim; one still open starts again on the new
   tasks, since its counts were for other work (21 Dec 2026) */
(Q.saveChecks=Q.saveChecks||[]).push(st=>{for(const[qid,x]of Object.entries(st?.q||{})){const q=D.QM[qid];if(!q?.guild||!x||x.g)continue;if(x.s==='active'){x.p=q.obj.map(()=>0);x.g=3;}}
 /* lucky pieces turn up more often since 25 Dec 2026 and the trials that count them ask for more: one already begun keeps
    how far along it was */
 for(const[qid,x]of Object.entries(st?.q||{})){const q=D.QM[qid],was=LUCKY_WAS[q?.guild];if(!q?.guild||x?.g!==2)continue;x.g=3;
  if(q.guildTier==='specialist'&&was&&x.s==='active'&&Array.isArray(x.p))x.p[0]=Math.min(q.obj[0].n,Math.ceil((+x.p[0]||0)*q.obj[0].n/was));}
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
 return head+`<div class="guild-layout"><nav class="panel guild-list" aria-label="Skill mastery guilds">${rows}</nav><section class="panel guild-detail"><div class="journal-kicker"><span class="k" data-tip="text:Reach level 99, then finish the guild’s two quests. They are optional.">${esc(skName(sk))} guild, ${esc(D.TOWN[G.town].name)}</span><span class="state">${labels[state]}</span></div><h2>${esc(G.name)}</h2><p class="guild-about">${esc(G.about)}</p><div class="journal-giver">${Q.folkPortrait(G.master,96)}<div><b>${esc(G.master)}</b><small>Guildmaster</small></div></div><div class="guild-reading">${state==='locked'?'':`<blockquote class="quest-voice">“${esc(state==='specialist'?Q.questThanks(q):Q.questVoice(q))}”</blockquote>`}${req}${objectives}</div><div class="guild-actions">${next}</div></section></div>`;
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
 if(o.ev==='guildproof'){if(o.key==='boat'&&UI.DO.shipyardopen)return UI.DO.shipyardopen('boat_skiff');if(o.key==='enchant'&&UI.DO.enchantgo)return UI.DO.enchantgo();Q.go(o.key==='enchant'?'enchanting':'carpentry');return;}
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
