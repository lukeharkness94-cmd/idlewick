/* Idlewick: quests with people in them (owner, 22 and 24 Dec 2026: "Change existing quests", "From the quest", "New
   people's orders"; tests/quest-people.cjs).

   About one objective in three of the Working quests and Errands is no longer kill, gather or make: you go and ask
   somebody something, take them something, walk the roads round a town, mend a building or have the giver round for
   supper. Each quest keeps its story, its place in the list and, with a few named below, its pay.

   A quest accepted or finished before this file keeps the objectives, the words and the thanks it had: a record made from
   now on carries `nq` (DQ.questStamp, js/engine.js), and one without it reads the old version. Leaving the file out
   leaves every quest as it was.

   Two new kinds of objective:
   - talk: { ev:'talk', key: a person's full name, n: 1, lines, give? }. One button on the quest's card (Talk to Tolla)
     shows what they say, wherever the hero is and whatever is running. `give` is a thing they take from the pack.
   - walk: { ev:'walk', key: a town, n }. A walk round that town, or a long one through it (js/charts.js). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
const esc = Q.esc || (s => String(s)), fmt = n => Number(n).toLocaleString('en-GB');
const rec = id => (S() && S().q && S().q[id]) || null;
const shortName = n => n === 'The Last Warden' ? 'the Warden' : Q.folkShort ? Q.folkShort(n) : n;
const townName = t => D.TOWN[t].name.replace(/^The /, 'the ');
const count = (n, k) => (Q.countName ? Q.countName(n, (D.ITEMS[k] || { name: k }).name) : (D.ITEMS[k] || { name: k }).name).toLowerCase();
const iname = k => (D.ITEMS[k] || { name: k }).name.toLowerCase();

/* ---------- the pieces ---------- */
const O = (ev, key, n, label) => ({ ev, key, n, label });
const talk = (key, label, ...lines) => ({ ev: 'talk', key, n: 1, label, lines });
const take = (key, item, n, label, ...lines) => ({ ev: 'talk', key, n: 1, label, give: { item, n }, lines });
const walk = (town, n = 2) => ({ ev: 'walk', key: town, n, label: `Walk round ${townName(town)} ${n === 2 ? 'twice' : n + ' times'}` });
const mend = town => ({ ev: 'restored', key: town, n: 1, label: `Finish a restoration in ${townName(town)}` });
const have = who => ({ ev: 'host', key: who, n: 1, label: `Have ${who} round to your hearth` });

/* A number in `obj` is an objective the quest already had, by its old place. `swap` moves one skill's XP to another where the
   work that earned it has gone. */
D.QUEST_NEW = {
  /* ---------- Withy Green ---------- */
  hungry_cook: { obj: [0, take('Sergeant Orrin', 'shrimp', 2, 'Take 2 cooked shrimp to Sergeant Orrin',
      'Sergeant Orrin takes the two shrimp and counts them.',
      '“Two. Thank you. I have been on this gate since five o’clock, and I have had one biscuit. Please tell Mabel that I am grateful, and that the gate is secure.”',
      '“I will not eat them while I am on duty. I am off duty at eight. It is ten to eight now, and they smell very good.”')],
    blurb: 'I’ve told everybody whose farm got raided to come here for their supper, love, and that’s fourteen people. They’re bringing bread and potatoes, but nobody’s got any fish. Could you cook me eight shrimp? Keep the heat low and don’t walk off and leave them, because they burn in no time. And would you take two of them up to Orrin on the gate? He won’t come in, and he won’t ask.' },
  wb_tattercaps: { obj: [0, talk('Seamstress Hettie', 'Ask Hettie for some old clothes',
      '“Old clothes? Dear, I’ve got a trunk full. There’s a coat in there that belonged to Brannoc’s brother. It’s been let out twice, but don’t tell anybody I said so.”',
      '“I’ll leave them on the wall tonight. I’m sewing the buttons back on first, though, because I won’t have anybody going about like that, tattercap or not.”')],
    blurb: 'I put my washing out this morning, pet, and a tattercap came and took the tablecloth. There are three of them in the lanes now. Would you see them off for me? You needn’t be rough with them, they only want something to wear. And that’s made me think. Could you ask Hettie if she’s got any old clothes she could leave out for them? Then they might let my sheets alone.' },

  /* ---------- Mossbarrow ---------- */
  boar_hunt: { obj: [0, talk('Granny Bramble', 'Ask Granny Bramble if the goats are in',
      '“Are they in? Barbara’s in, dear. Duchess is on the roof of the shed, but she likes it up there. Peter was in, and then he ate the latch, so I couldn’t say.”',
      '“Tell Wynn I’ve counted nine, and nine’s right. And say the kettle’s on, if he wants to come up. He’ll tell you he’s busy, and then he’ll come.”'), 2, 3],
    blurb: 'The boars have knocked the field fence down again, and there are ten of them in the barley. Could you help? I need six logs to mend the fence. Oh, and four cooked shrimp for the patrol, they’ve been out all night. And could you, um, could you ask Granny Bramble if her goats are all in? I’d go myself, but she makes me stay for tea. Boars can’t turn very fast, so step to the side.' },
  mb_silver: { obj: [0, walk('mossbarrow')], swap: ['fishing', 'exploration'],
    blurb: 'There’s silver in the hills above Mossbarrow. I saw it the year I hurt my back, and nobody down the tavern has ever believed me. Would you dig me eight lumps of it? I can’t tell you just where it is, so have a walk round Mossbarrow a couple of times first. You’re looking for a split rock with a thorn bush growing out of it.',
    thanks: 'That’s it! That’s the silver I saw! And the thorn bush is still there? I’m going down the tavern to show them. Thank you. Come along with me, and I’ll buy you a pie.' },

  /* ---------- Saltmere ---------- */
  quick_fingers: { obj: [0, talk('Harbourmaster Ilsa', 'Tell Ilsa the gang has lost eight purses',
      '“Eight purses? I’ve got eight people outside who’ve lost one, so that’s the best thing I’ve heard since breakfast. Who did it? Was it somebody quite short, with a hood?”',
      '“All right, you don’t know. If you happen to see them, say thank you from me. And say I’d like my good pen back as well.”')],
    blurb: 'There’s a gang on the docks stealing purses from people with luggage, and it gives the rest of us a bad name. So how about you steal a few back? Do it eight times and I’ll call it practice. Then would you go and tell Ilsa about it? She’ll ask you who did it. You’re no good with faces, are you?' },
  salt_cod: { obj: [0, have('Chef Piers')], host: { item: 'perch', n: 2, lines: ['Chef Piers looks at your pan, front and back, and sits down without saying anything about it.',
      '“I have cooked ninety suppers this week, and this is the first one I have sat down to. You have put butter on the perch and nothing else. Good. A man called Hobb would have put parsley on it.”',
      'Both plates go back empty. On the way out, Chef Piers moves your pan to a better hook.'] },
    blurb: 'I have a full room tonight and no salt cod. My supplier is a man called Hobb, and he has sent me potatoes. Would you cook me ten dishes? They can be anything you are good at. I shall write “chef’s selection” on the board, and nobody needs to know. And afterwards, if it is not too much trouble, might I come and eat at yours? I am never asked. Two perch would do very well.',
    thanks: 'Ten plates went out, and ten came back empty. One man asked for vinegar, and I have spoken to him. Thank you. Thank you for my supper as well. I went home and slept for nine hours.' },
  forged_in_salt: { obj: [talk('Harbourmaster Ilsa', 'Ask Ilsa which boat goes out first',
      '“Thursday? That’s the Gannet at six in the morning, with salt and two passengers, and then the Mary Ellen at nine. So the Gannet first, please. Her rudder’s tied on with washing line.”',
      '“And tell Tolla I’ve got the money this time. I’ve counted it twice, and it’s in the blue tin.”'), 1],
    blurb: 'The boats need new fittings, and they want them by Thursday. I can’t get it all done by myself in time. Could you smith four pieces for me? And before you start, could you ask Ilsa which boat’s going out first, so I know whose hinges we’re making? She’ll have it written down. I’d go, but I’ve got a pan of nails on.' },
  sm_wreckers: { obj: [0, talk('Smith Tolla', 'Ask Tolla about her diving bell',
      '“She’s asked you to ask me, has she? The bell floats. It leaks a bit round the window, but so would you, it’s been down there eleven years.”',
      '“Tell Ilsa she can have it on Thursday. And tell her she still owes me for the last one. Actually, don’t. I’ll tell her.”')], swap: ['fishing', 'smithing'],
    blurb: 'We’re trying to save what we can from the old wrecks, but there are things living in them. We call them wrecklings. Could you clear out five of them for me? And would you ask Tolla whether her diving bell still floats? She won’t tell me, because I still owe her for the last one.' },

  /* ---------- Cold Edge ---------- */
  deep_vein: { obj: [0, talk('Foreman Dunmore', 'Ask Dunmore if the old props will hold',
      '“The old workings? The props are sound. No, hold on. The first eight are sound. The ninth one’s got a crack in it, about so long, and I’d want it changed before anybody goes under it.”',
      '“My dad put that one in. So say eight sound and one not. And say I’ll change it myself, if she doesn’t mind.”')],
    blurb: 'We’re short of coal, and there’s plenty of it down in the old workings. Could you fetch me ten lumps from the top end? And I’m not sending my lot in any deeper until I know it’s safe, so would you ask Dunmore if the props will hold another winter? If one creaks, come out. If your lamp burns blue, come out. I’ll be up here with the book until you’re back.',
    thanks: 'That’s the coal. Good. So it’s eight sound, and Dunmore’s changing the ninth? Then that’s what goes in the book. And you came out the way you went in? That’s all I wanted to hear. Thank you.' },
  frozen_catch: { obj: [1, take('Captain Hrod', 'lobster', 2, 'Take 2 cooked lobsters to Captain Hrod',
      'Captain Hrod looks at the two lobsters, and then at the four men on the wall, who are also looking at them.',
      '“I am on duty. I did tell Brunn that. Thank you. I will share them out, because my men can smell them, and it would not be fair.”',
      '“Please tell Brunn that I will come to the supper, if the snow holds off. I have said that for six years. This year I mean to do it.”')],
    blurb: 'It’s our midwinter supper soon, and every family brings something. I stood up in front of three hundred people and promised them lobster, and I haven’t got any lobster! Could you cook me six? And take two up to Hrod on the gate, will you? He’ll tell you he’s on duty. Give them to him anyway! Do that and you’re sitting next to me!' },
  dwarven_steel: { obj: [1, talk('Captain Hrod', 'Ask Captain Hrod to try one',
      'Captain Hrod takes the best of the five outside and hits the gatepost with it.',
      '“I have hit it eleven times, and it has not bent. I have hurt my wrist a little. It is better than what my men carry.”',
      '“Please tell Grotta I said so. I would say it myself, but the last time I did that, I was handed a broom.”')],
    blurb: 'I’d like to see how you work. Could you make five things and bring them to me? I’ll show you where they’re weak. And ask Captain Hrod to try one first. He hits things harder than I do.',
    thanks: 'This is good steel. I looked for a weak spot and I couldn’t find one. Hrod couldn’t either, and now his wrist hurts. You can use the big anvil whenever you like.' },
  trollbane: { obj: [0, talk('Hearthkeeper Brunn', 'Ask Brunn how the two drivers are',
      '“Hrod’s drivers? Come in, shut the door, they’re by the fire! One’s got his leg up on a stool, and the other’s had three bowls and wants to know what’s for pudding!”',
      '“Tell Hrod they’ll be driving again by Friday! The trouble is getting them to leave. I had a driver here once who came in for an hour, and that was, oh, hang on, the soup!”')],
    blurb: 'Mountain trolls have attacked our supply carts four nights in a row, and nobody will take the road now. I do not blame them. We need the flour on those carts. Would you drive the trolls off for us? If you deal with twelve of them, I think the rest will go home. And would you look in on my two drivers? They were hurt on Monday. Brunn has them in the hearth hall, and I have not had time to ask how they are.' },
  ip_chimes: { obj: [0, walk('ironpeak')], swap: ['defence', 'exploration'],
    blurb: 'Goats have been knocking stones down on to the high pass. The last convoy left here with fourteen carts and arrived with eleven, and the next one goes on Friday. Could you hunt six of the goats before then? I would also like somebody to walk the roads round Cold Edge twice, and tell me where the stones have come down. I do not have a man to spare for it.' },
  ip_gold: { obj: [1, take('Smith Grotta', 'bar_gold', 5, 'Take 5 gold bars to Grotta',
      'Grotta puts the five bars on the bench in a row and scratches each one with a nail.',
      '“That’s good gold. I can beat it thin enough to cover both doors. It’ll take me two nights.”',
      '“Dagna’s gran told me about that wedding as well. I was six. I’ll do the hinges too, and there’s no charge for the hinges.”')],
    blurb: 'See the doors on the hall? They used to be covered in gold. My gran saw them like that at a wedding, and she never stopped talking about it. It won’t help anybody dig, but I’d like to put it back. Could you smelt five gold bars, and take them round to Grotta to be beaten flat?' },
  ip_frostpelt: { obj: [mend('ironpeak'), 1, 2],
    blurb: 'The long night’s coming, and I’ve got guards going out in thin jackets! They’ll freeze! Could you make me eight good warm pieces of gear? And chop twenty maple logs for the fires? And finish mending one of our buildings, any one you like, so there’s another roof to sit under! Then come in and get warm yourself, there’s always a pot on.' },

  /* ---------- Mucklefen ---------- */
  yew_planks: { obj: [0, talk('Nan Poole', 'Ask Nan Poole about the graveyard yews',
      '“The yews? Yes, love, tell him he’s welcome. He’ll want the ones along the north wall. Arthur’s under the big one by the gate, and he always liked the shade, so leave that where it is.”',
      '“And tell him to come in for a cup of tea next time, instead of standing out there in the rain. I can see him from the window.”')],
    blurb: 'I’m sorry to ask, but it’s the boats. The wood rots here faster than I can change it, and I’ve got one in at the moment that’s mostly moss. Yew’s the best thing, because it’s oily and it keeps the water out. Could you cut me twelve logs of it? Oh, and the good ones grow round the graveyard, so could you ask Nan Poole if she minds? I got as far as the gate, but I didn’t like to knock.' },
  bone_collector: { obj: [0, talk('Mother Alder', 'Ask Mother Alder for some lavender',
      '“Lavender for the graves? I’ve got a bag put by. And tell Nan to keep some of it back for her own pillow. She’s been up half the night with this, and it’s no good for her.”',
      '“You’ve been standing in that bog, haven’t you? I can hear it on your chest. Have some ginger in hot water when you get home, and don’t leave it until the morning.”')],
    blurb: 'The dead have got up again, love. It’s all this rain, it lifts them. Some of them walk home, and it frightens the people who live there now. Would you lay twenty of them back down for me? Be gentle if you can, because I know most of them. And would you ask Mother Alder for some dried lavender? I tuck a bit in beside them, and they seem to settle.' },
  swamp_supper: { obj: [1, have('Mother Alder')], host: { item: 'monkfish', n: 2, lines: ['Mother Alder looks in your cupboard first. She finds the onions and moves them to the front.',
      '“You’ve got more in than I thought. Eat the greens before the bread, and shut that window at night, with this damp. And this is cooked right through. That’s what I like to see.”',
      'She watches you finish yours before she starts on hers.'] },
    blurb: 'People come in off the ferry cold and hungry, and I like to give them something hot. Monkfish is the best thing for them, it’s good for the blood. Could you cook me twelve? And then I’d like to come round to yours, if you’ll have me, because I don’t think you’re eating properly and I want to see what’s in your cupboard. Do two monkfish, and one of those is for you.' },
  gf_lanterns: { obj: [0, walk('gloomfen'), 2], swap: ['defence', 'exploration'],
    blurb: 'It’s my lantern posts. The beavers have chewed through fifteen of them, and now people are walking straight off the path into the bog. Could you deal with fifteen of the beavers, and cut me thirty yew logs for new posts? And would you walk round Mucklefen a couple of times, and tell me where it’s darkest? I did try, but I heard something and came home. Sorry, that’s a lot, isn’t it?' },
  gf_rivets: { obj: [talk('Smith Tolla', 'Show Sorrel’s drawing to Tolla',
      '“Who drew this, Sorrel? It’s good. The head wants to be a bit wider, or it’ll pull through when the wood swells. I’ve marked it there in pencil. There’s no charge, I’ve enjoyed it.”',
      '“I’ve used nails all my life, and I’d have told you there was nothing wrong with a nail. Would you ask if I can have the drawing back when it’s finished with? I’d like to make some.”'), 1],
    blurb: 'Ordinary nails only last about a month in this water, so I’ve designed a new sort of rivet. I think it’ll work, but it has to be made of adamant. Could you smelt me five adamant bars? And would you show my drawing to Tolla, in Saltmere, first? I’d feel better if somebody who knows about nails had looked at it. Sorry, I know that’s a lot to ask for a rivet.' },
  gf_reeds: { obj: [0, have('Nan Poole')], host: { item: 'roast_duck', n: 1, lines: ['Nan Poole wipes her feet twice and takes the chair where she can see the door.',
      '“Morwenna did the duck on Sundays, and I did the washing-up. She always gave me the crispy bit. I never asked for it, she’d just put it on my plate.”',
      'You give her the crispy bit. She doesn’t say anything for a while, and then she asks if there’s any more tea.'] },
    blurb: 'There are reedstalkers all along the path to Morwenna’s, love. I like to walk out that way of an evening, and I can’t now. I’m sixty-eight, I can’t fight them. Could you clear eight of them for me? I’ll show you where it’s safe to put your feet. And might I come to you for my supper that night? My sister used to do a roast duck, and I’ve not had one since.' },

  /* ---------- Smeltham ---------- */
  forge_of_embers: { obj: [talk('Warden Ignis', 'Ask Warden Ignis which tubes are safe',
      '“The third tube and the fifth are safe today. The fourth isn’t. I’ve put a rope across it, and a sign, and I’ve still had to pull two people out this week.”',
      '“If you can feel the heat through your boots, come back up. I’d rather have you back than the ore. And ask Dob about my gloves, would you? They were new.”'), 0],
    blurb: 'There’s runite ore down in the lava tubes, and I can’t get to it, because my gloves caught fire! Would you fetch me five lumps? Ask Warden Ignis which tubes are safe before you go down, the wardens keep a map. Wrap your hands up, take plenty of water, and mind yourself on the left, it’s all runny down there.' },
  shark_feast: { obj: [talk('Dob the smith', 'Ask Dob if the big pan is mended',
      '“The pan! It’s done! It’s been done since Tuesday! I’ve been frying eggs in it, only don’t tell Bax. Mind yourself, that end’s still hot.”',
      '“I’ve put three rivets in it instead of two, so it’ll never come off again. Do you think Bax’ll notice?”'), 1],
    blurb: 'I’m packing food for the march, and I’ve worked out that we need fifteen sharks. I’ve checked it four times. Could you cook them for me? You can use the big pan. The handle came off it, so Dob has it, and you’ll need to ask if it’s mended. It went out of here with one handle and two rivets, and I’d like it back the same.',
    thanks: 'That’s all fifteen, and it’s enough for the march with nine portions over. Thank you. This pan’s got three rivets in it. It went out with two. I’m going to sit down now for five minutes.' },
  drakehide_deal: { obj: [0, talk('Warden Ignis', 'Ask Warden Ignis how many are going',
      '“It was nine. Then the baker’s two daughters joined on Monday, so it’s eleven. I should have told Bax. I’ve been up on the wall every night, and I forgot.”',
      '“Would you say I’m sorry? And would you ask if there are any small gloves in the stores? One of the girls has come in her father’s, and they fall off.”')], swap: ['crafting', 'defence'],
    blurb: 'The ember drakes have taken over the west path, and a third of our supplies aren’t getting through. Could you deal with twenty-five of them for me? And would you ask Warden Ignis how many people are going out on the next patrol? I’ve packed for nine. If it’s ten, somebody’s going without a blanket, and I’ll have to tell them so.',
    thanks: 'The west path’s open again, and all thirty blankets came through this morning. And thank you for asking about the patrol. Eleven! I’ve unpacked everything and packed it again, and I found some small gloves. Go and get some sleep.' },
  ef_glass: { obj: [0, 1, have('Dob the smith')], host: { item: 'swordfish', n: 2, lines: ['Dob drinks two jugs of water in the doorway, and then sits as far away from the fire as your room allows.',
      '“This is lovely! It’s so cool in here! Look, I can see my own breath! No, I can’t, that’s smoke, that’s coming off my sleeve. Mind yourself!”',
      'Dob eats both swordfish and falls asleep in the middle of telling you about chimneys.'] },
    blurb: 'You won’t believe this, there’s a herd of buffalo rolling about on my runite! The ore’s full of ash now, and every blade I make has bubbles in it. Could you shift twelve of them for me, and dig me fifteen clean lumps? And can I come and sit in your house for a bit? I’m melting! Do us a couple of swordfish, and leave the window open!' },
  ef_hounds: { obj: [0, walk('emberfall')], swap: ['hitpoints', 'exploration'],
    blurb: 'I’m worried about the rim of the volcano. There are hounds running along it in packs, and we can’t get anywhere near Pyrrhax until it’s clear. Could you break up twelve of them? And would you walk the paths round Smeltham twice, and tell me which ones will still take a loaded cart? I’ve got six wardens who can climb, and I need all of them on the wall.' },
  ef_anglers: { obj: [1, take('Chef Piers', 'anglerfish', 1, 'Take a cooked anglerfish to Chef Piers',
      'Chef Piers puts the anglerfish on a clean plate and walks all the way round it.',
      '“This is properly cooked. Thank you. It should be packed in salt and bay, three to a bag, and the bags must hang up. It will keep for nine days. It will keep for ten if nobody opens the bag to look at it.”',
      '“I once sent a man called Dobbs off on a journey with a good pie, and he carried it in his hat.”')],
    blurb: 'I need food for the wardens’ march that’ll keep for nine days. We tried shark, and it was off after six. I’m told anglerfish lasts longer. Could you cook me fifteen? And would you take one to Chef Piers in Saltmere, and ask how it should be packed? I’ve got two barrels and forty bags, and I don’t know which to use.' },

  /* ---------- Highstairs ---------- */
  sr_astral: { obj: [talk('Dob the smith', 'Ask Dob how a bell is cast',
      '“A bell? Ooh, I’ve always wanted to do a bell! Right, you pour it upside down, all in one go, and you don’t stop, not even if your sleeve’s on fire!”',
      '“And then you leave it in the ground for three days. Everybody digs it up after two, because they can’t wait, and that’s when it cracks. Tell them three, from me!”'), 1],
    blurb: 'Have you heard our bells? They sound like saucepans. The raiders took the big one, and then a storm cracked the small ones. I’d like to have them cast again. Could you smelt me five astral bars? And would you ask the smith at Smeltham how it’s done? None of us has ever cast a bell, and Brother Aldous has offered to try it with a bucket.' },
  sr_apiary: { obj: [0, mend('skyreach')],
    blurb: 'Did you hear the wind last night? It took the roof off the apiary, and I’ve got two hundred thousand bees in the laundry. Could you saw me twenty magic planks for the hive covers? And would you finish mending one of our buildings, any of them, so that I’ve got somewhere else to do the washing? If you hum to the bees, they stay quite calm.' },
  sr_golems: { obj: [0, walk('skyreach')], swap: ['melee', 'exploration'],
    blurb: 'Do you mind heights? The golems on our stairs used to let us go by, and now they don’t seem to know us. Could you clear the way for us? There are twenty of them. And would you walk round Highstairs twice, and see whether the top path’s still there? I used to go up there to eat my lunch.',
    thanks: 'So the top path’s still there? Then I’ve got a sandwich to make. Thank you. The stair’s clear right up to Zephyrion’s eyrie, and one of the brothers has already stopped halfway to look at the view.' },

  /* ---------- the Hollow Crown ---------- */
  hc_echoes: { obj: [0, talk('The Last Warden', 'Ask the Last Warden for the names',
      '“Names. Yes. I remember the kitchen best. Agnes. Little Tom, and Big Tom. A boy called Fitch, who was always asleep on the flour.”',
      '“Please tell the Herald that I am not cross about the door. I was, for about a hundred years. It is a long way across the courtyard now. Perhaps we could meet in the middle.”')],
    blurb: 'There are things in the halls called echohusks, and they talk in the voices of people I used to know. I heard Walter yesterday, asking what was for supper. Could you quiet ten of them for me? I’d like to write everybody’s names down, and I can’t think while they’re talking. And would you ask the Warden for any I’ve forgotten? We haven’t spoken for a while. It was about a door.' },
  hc_foundations: { obj: [0, 1, talk('Foreman Dagna', 'Ask Dagna how to fill a hole',
      '“How deep is it? You don’t know. How wide? You don’t know that either. Right. And how close did you stand to the edge of it?”',
      '“Put the wood in first, crossways, and then the stone, and pack it down hard. Walk on it yourself before you let anybody else. And find that Herald a hat.”')],
    blurb: 'There’s a big hole in the road here, and nobody can get across. I’ve tried filling it with ordinary stone, and the stone just goes. Voidstone stays where you put it, and so does gloomwood. Could you bring me twenty-five of each? I measured the hole tomorrow. Yesterday, I mean. Sorry. And could you ask the foreman at Cold Edge which goes in first? I tried the stone first, and then the wood floated off.' },
  hc_threads: { obj: [0, talk('Hester', 'Ask Hester for some blankets',
      '“Blankets? I’ve got nineteen, and I’ve aired them every spring. Nobody’s used one for eleven years. Take the lot.”',
      '“I’ll bring them up myself, now I think of it. I’ve looked at the back of that hall from my kitchen window for years, and I’d like to see it come down. What time does it start?”'), 2],
    blurb: 'The old court should have fallen down years ago, and it’s only standing because the threadsaints are holding it up. I’d like it to come down safely. Could you cut twelve of them loose for me, and catch thirty void eels? We’ll be watching it all night, and people will get hungry. And would you ask Hester at the inn if she’s got any blankets? I did ask, but I think that was a different Hester.' },
  hc_rooms: { obj: [0, mend('hollow')],
    blurb: 'I’ve got nine rooms, and there isn’t a proper bed in any of them. People will start coming up that road again one day, and they’ll want to lie down. Could you saw fifteen elder planks for the frames? And would you finish mending one of the buildings out there, any of them? It’s the first thing people see, and at the moment they see it and turn round. I’ve got plenty of blankets.',
    thanks: 'Nine beds! And there’s a light on across the way, so it looks as if somebody lives here. Thank you. I’ve tried every one of the beds, and I fell asleep on number seven. You can have room four whenever you like. It’s ninepence, with breakfast.' }
};

/* ---------- which version a quest is in ---------- */
const old = id => { const r = rec(id); return !!r && !r.nq; };
{ const stamp0 = Q.questStamp; Q.questStamp = id => D.QUEST_NEW[id] ? { nq: 1 } : stamp0 ? stamp0(id) : {}; }
const accessor = (q, k, fresh) => { const d = Object.getOwnPropertyDescriptor(q, k) || { value: undefined }, was = d.get ? d.get : () => d.value; let now = fresh;
  Object.defineProperty(q, k, { configurable: true, enumerable: true, get: () => old(q.id) ? was.call(q) : now(was), set: v => { now = () => v; } }); };
for (const [id, c] of Object.entries(D.QUEST_NEW)) { const q = D.QM[id]; if (!q || (c.host && !D.ITEMS[c.host.item])) { delete D.QUEST_NEW[id]; continue; }
  const twist = Q.questTwist ? Q.questTwist(id) : null, before = q.obj, base = c.obj.map(o => typeof o === 'number' ? before[o] : o);
  const other = twist ? base.map(o => o === before[twist.i] ? Object.assign({}, o, twist.b.obj) : o) : base;
  c.obj = base; accessor(q, 'obj', () => twist && Q.questTwistPick(id) === 'b' ? other : base);
  accessor(q, 'blurb', () => (id === 'trollbane' && Q.hrodPage ? Q.hrodPage() : '') + c.blurb); if (c.thanks) accessor(q, 'thanks', () => c.thanks); accessor(q, 'host', () => c.host);
  if (c.swap) { const [from, to] = c.swap; accessor(q, 'reward', was => { const r = was.call(q); if (!r || !r.xp || !(from in r.xp) || !D.SK[to]) return r; const xp = {}; for (const [k, n] of Object.entries(r.xp)) xp[k === from ? to : k] = (xp[k === from ? to : k] || 0) + n; return Object.assign({}, r, { xp }); }); }
  q.mixed = true; /* js/quest_story.js readies it when a building is finished or a guest has been */ }

/* ---------- what a job leaves open ---------- */
/* Five quests teach a recipe (js/secret_recipes.js) and six open something in that town's Local supplies that no shop sells.
   Read from the quest being done, so a hero who finished one before has it too. */
D.QUEST_LEAVES = {
  wb_tattercaps: { recipe: 'half_cloth' }, dwarven_steel: { recipe: 'thrifty_steel' }, frozen_catch: { recipe: 'midwinter_soup' }, swamp_supper: { recipe: 'alders_broth' }, sr_tea: { recipe: 'moonmelon_tea' },
  boar_hunt: { item: 'deer_hide', who: 'Hunter Wynn' }, sm_wreckers: { item: 'plank_willow', who: 'Harbourmaster Ilsa' }, ip_gold: { item: 'bar_gold', who: 'Smith Grotta' },
  yew_planks: { item: 'plank_yew', who: 'Boatwright Sorrel' }, sr_apiary: { item: 'honey', who: 'Abbot Tull' }, hc_soup: { item: 'cinder_roast', who: 'Hester' }
};
for (const [id, l] of Object.entries(D.QUEST_LEAVES)) { const q = D.QM[id]; if (!q || (l.recipe ? !(D.SECRET && D.SECRET[l.recipe]) : !D.ITEMS[l.item])) { delete D.QUEST_LEAVES[id]; continue; }
  if (l.item && D.LOCAL_SUPPLIES) { const it = D.ITEMS[l.item]; D.LOCAL_SUPPLIES.push({ id: 'quest:' + l.item, quest: id, who: l.who, town: q.town, item: l.item, standing: 0, price: Math.max(4, Math.ceil(it.val * (it.heal ? 4 : 2.5))), carry: it.heal ? 12 : null }); } }
const list = L => L.map(([k, n]) => `${n} ${count(n, k)}`).join(', ').replace(/, ([^,]*)$/, ' and $1');
{ const l0 = Q.questLeaves; Q.questLeaves = q => { const out = l0 ? l0(q) : [], l = q && D.QUEST_LEAVES[q.id]; if (!l) return out;
    if (l.recipe) { const r = D.SECRET[l.recipe], rec = D.RECIPES[r.rec]; out.push({ ic: Q.ico(r.skill), art: Q.artImage ? Q.artImage('skill', r.skill, 64) : Q.ico(r.skill), name: `Recipe: ${rec.name}`, text: `${D.SK[r.skill].name} level ${r.lvl}. Takes ${list(Object.entries(rec.in))}. Makes ${list(Object.entries(rec.out))}.` }); }
    else out.push({ ic: Q.ico(D.ITEMS[l.item].ic), art: Q.itemIco(D.ITEMS[l.item]), name: `${D.ITEMS[l.item].name} for sale in ${townName(q.town)}`, text: `Look under Local supplies in the shop there. It’s ${shortName(l.who)} who sells it.` });
    return out; }; }
{ const rt0 = Q.rewardText; if (rt0) Q.rewardText = (r, q) => rt0(r, q).concat(q ? Q.questLeaves(q).map(l => l.name) : []); }
{ const c0 = Q.claimQuest; if (c0) Q.claimQuest = (id, ...rest) => { const was = (rec(id) || {}).s, out = c0(id, ...rest), l = D.QUEST_LEAVES[id];
    if (l && l.recipe && was === 'ready' && (rec(id) || {}).s === 'done' && Q.learnRecipe) Q.learnRecipe(l.recipe, true); return out; }; }
(Q.saveChecks = Q.saveChecks || []).push(st => { if (!st || !st.q) return; for (const [id, l] of Object.entries(D.QUEST_LEAVES)) { if (!l.recipe || !st.q[id] || st.q[id].s !== 'done') continue;
  st.recipes = st.recipes || { known: {}, heard: {} }; st.recipes.known = st.recipes.known || {}; st.recipes.heard = st.recipes.heard || {}; if (!st.recipes.known[l.recipe]) st.recipes.known[l.recipe] = st.recipes.heard[l.recipe] = Date.now(); } });

/* ---------- walks ---------- */
{ const t0 = Q.questObjectiveTasks; if (t0) Q.questObjectiveTasks = o => { if (!o || o.ev !== 'walk') return t0(o); const r = D.RECIPES['observe_' + o.key]; return r ? [{ kind: 'recipe', id: r.id, skill: r.skill, lvl: r.lvl }] : []; }; }

/* ---------- talking to somebody ---------- */
const talkAt = (id, i) => { const q = D.QM[id], o = q && q.obj[i]; return o && o.ev === 'talk' ? o : null; };
/* somebody the hero has been sent to speak to, whether or not they have a job of their own for them yet */
Q.talkedTo = name => Object.keys(D.QUEST_NEW).some(id => { const r = rec(id); return !!r && !!r.nq && D.QM[id].obj.some((o, i) => o.ev === 'talk' && o.key === name && (r.s === 'done' || (r.p && r.p[i] >= 1))); });
const met = name => Q.talkedTo(name) || D.QUESTS.some(q => q.giver === name && ['active', 'ready', 'done'].includes((rec(q.id) || {}).s));
/* the first time, they say hello and who they are, as they would with a job of their own */
const linesFor = o => { const f = Q.folkOf && Q.folkOf(o.key), hello = f && D.FOLK_HELLO && !met(o.key) ? D.FOLK_HELLO[f.id] : ''; if (!hello) return o.lines;
  const at = o.lines.findIndex(l => l.startsWith('“')); return o.lines.map((l, i) => i === at ? '“' + hello + ' ' + l.slice(1) : l); };
Q.talkWhy = (id, i) => { const o = talkAt(id, i), r = rec(id); if (!o || !r || r.s !== 'active') return 'There’s nothing to ask at the moment.'; if (r.p[i] >= 1) return 'You’ve already asked.';
  if (Q.forecasting) return 'Not in a forecast.'; if (o.give && Q.have(o.give.item) < o.give.n) return `You need ${o.give.n} ${count(o.give.n, o.give.item)} in your pack.`; return ''; };
/* the same conversation as one step for Home, when nothing is missing for it (js/story.js, js/campaign.js) */
Q.talkStep = (id, i) => { const o = talkAt(id, i); return o && !Q.talkWhy(id, i) ? { title: o.label, detail: `It’s part of “${D.QM[id].name}”.`, action: 'qtalk', a: id, b: i } : null; };
Q.questTalk = (id, i) => { if (Q.talkWhy(id, i)) return false; const o = talkAt(id, i), before = JSON.parse(JSON.stringify(S()));
  if (o.give) Q.take(o.give.item, o.give.n); rec(id).p[i] = 1;
  if (Q.save && Q.save() === false) { Q.S = before; Q.fxDirty && Q.fxDirty(); Q.invDirty = true; Q.toast && Q.toast('That couldn’t be saved, so you haven’t asked yet.', true); return false; }
  if (Q.journal) Q.journal('quest', o.give ? `You took ${o.give.n} ${count(o.give.n, o.give.item)} to ${o.key}.` : `You talked to ${o.key}.`, 'quest');
  Q.questStorySettle && Q.questStorySettle(); Q.emit && Q.emit('quests'); return true; };
UI.DO = UI.DO || {};
UI.DO.qtalk = (id, i) => { const o = talkAt(id, +i), r = rec(id); if (!o || !r) return; const again = r.p[+i] >= 1, lines = again ? o.lines : linesFor(o);
  if (!again && !Q.questTalk(id, +i)) { const why = Q.talkWhy(id, +i); if (why && Q.toast) Q.toast(why, true); return; }
  Q.modal({ title: o.key, wide: true, body: `<div class="host-scene">${Q.folkPortrait ? Q.folkPortrait(o.key, 96, 'host-face') : ''}<div class="journal-reading">${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div>`,
    actions: [{ label: again ? 'Close' : 'Thank you', primary: true, role: 'plain', fn: () => { Q.closeModal(); UI.render && UI.render(false); } }] }); };
/* under the objective on the quest's card (js/ui_pages.js): their face, and the button */
{ const x0 = UI.objectiveExtra; UI.objectiveExtra = (q, o, i) => { if (!o || o.ev !== 'talk') return x0 ? x0(q, o, i) : ''; const r = rec(q.id), face = Q.folkPortrait ? Q.folkPortrait(o.key, 64) : '', name = shortName(o.key);
    if (!r || !['active', 'ready'].includes(r.s)) return face ? `<div class="obj-talk">${face}</div>` : '';
    const did = r.p[i] >= 1, short = !did && o.give && Q.have(o.give.item) < o.give.n;
    return `<div class="obj-talk">${face}<button class="btn" data-do="qtalk" data-a="${q.id}" data-b="${i}" ${short ? 'disabled' : ''}>${esc(did ? `What ${name} said` : `Talk to ${name}`)}</button>${!did && o.give ? `<span class="obj-give">${Q.itemIco ? Q.itemIco(D.ITEMS[o.give.item]) : ''}${esc(D.ITEMS[o.give.item].name)}: <b class="mono ${short ? 'short' : 'enough'}">${fmt(Q.have(o.give.item))} / ${o.give.n}</b></span>` : ''}</div>`; }; }

/* ---------- Continue, for the new kinds ---------- */
{ const p0 = Q.objPage; if (p0) Q.objPage = (q, o) => o.ev === 'walk' ? 'exploration' : o.ev === 'restored' ? 'projects' : p0(q, o); }
const card = id => { UI.tab = UI.tab || {}; UI.tab.questSelected = id; UI.questTab = 'current'; if (UI.view !== 'quests') Q.go('quests'); else UI.render && UI.render(false);
  const go = () => { const b = document.querySelector('#view .obj-talk .btn:not([disabled]), #view .quest-host .btn'); if (b) { b.scrollIntoView({ block: 'nearest' }); b.focus({ preventScroll: true }); } }; typeof requestAnimationFrame === 'function' ? requestAnimationFrame(go) : go(); };
{ const c0 = UI.DO.questcontinue; UI.DO.questcontinue = (id, ...rest) => { const q = D.QM[id], r = rec(id), o = q && r && (Q.unfinishedObjective ? Q.unfinishedObjective(q) : q.obj.find((x, i) => Q.objProg(q, r, i) < x.n));
    if (o && (o.ev === 'talk' || o.ev === 'host')) return card(id);
    if (o && o.ev === 'walk') return UI.focusTask('exploration', 'observe_' + o.key, 'Walks', 'exploration');
    /* mending: a building there you can finish, else the pinned one, else the first still to do */
    if (o && o.ev === 'restored' && UI.DO.openproject) { const open = Object.entries(D.PROJECTS).filter(([k, p]) => p.town === o.key && !p.relic && !S().projects[k]).map(([k]) => k);
      const pick = open.find(k => Q.projectState && Q.projectState(k) === 'ready') || open.find(k => k === S().pinnedProject) || open[0]; if (pick) return UI.DO.openproject(pick); }
    return c0 && c0(id, ...rest); }; }
})();
