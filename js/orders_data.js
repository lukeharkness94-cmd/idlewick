/* What people ask for on the Notice board (owner, 24 Dec 2026: "Three notes": "three people at a time, each asking in their own
   words"; js/orders.js, docs/voices.md). One row a note: who, the skill it takes, what they want, and how they say it. {n} is a
   number in words and {things} the goods in the plural. `want` is a pool below, or, after a "#", something to do that many times.
   A new person needs at least two notes and a line of thanks. */
(() => {
const D = window.DQ.data;
/* what each pool holds: from the things that skill makes, by id */
D.ORDER_POOLS = {
  logs: /^log_/, fish: /^raw_/, metal: /^ore_(tin|copper|iron|coal|silver|gold|mithril|bogiron|adamant|runite|astralite)$/, stone: /^ore_(flint|quartz|amber|jet|jade|bloodstone|moonstone|obsidian|crystal|skyglass|voidstone)$/,
  veg: /^crop_(potato|onion|cabbage|oats|wheat|strawberry|pumpkin|rosehead|butterspud|honeyberry|moonmelon|starfruit)$/, greens: /^crop_(potato|onion|cabbage|pumpkin|rosehead|butterspud)$/, flax: /^crop_flax$/, meat: /^raw_/, pelt: /^(fur_pelt|down)$/,
  supper: 'food', bars: /^bar_/, cloth: /^cloth$/, thread: /^(cloth|string)$/, trinket: /_charm$|^(ring|amulet)_/, trap: /^(wooden_trap|live_trap|fowling_net|warded_snare|rope_halter|reinforced_trap|precision_trap|ironjaw_cage|starwoven_net|rune_trap|fish_pot)$/,
  shield: /_shield$/, planks: /^plank_/, potion: 'any', shard: /^shard_/, gem: /^gem_/
};
/* things to do: the skill, the least and most, and the words for the count */
D.ORDER_DEEDS = {
  smith: { sk: 'smithing', n: [3, 12], one: 'piece smithed', many: 'pieces smithed' }, lifts: { sk: 'thieving', n: [6, 30], one: 'pocket picked', many: 'pockets picked' }, studies: { sk: 'research', n: [3, 12], one: 'study finished', many: 'studies finished' },
  tries: { sk: 'beastmastery', n: [3, 12], one: 'go at a wild beast', many: 'goes at a wild beast' }, walks: { sk: 'exploration', n: [2, 5], one: 'walk', many: 'walks' }, laps: { sk: 'athletics', n: [4, 20], one: 'lap of the gauntlet', many: 'laps of the gauntlet' },
  kills: { sk: 'combat', n: [6, 25], one: 'creature defeated', many: 'creatures defeated' }, voyages: { sk: 'sailing', n: [2, 3], one: 'voyage', many: 'voyages' }
};
/* how the goods are said in a sentence, where the item's own name won't do */
D.ORDER_WORDS = {
  cloth: 'lengths of woollen cloth', string: 'lengths of leather string', tallow: 'pots of tallow', reed_bait: 'jars of reed bait', ore_coal: 'lumps of coal',
  crop_wheat: 'sheaves of wheat', crop_oats: 'sacks of oats', crop_flax: 'bundles of flax', crop_starfruit: 'starfruit',
  down: 'bags of down', raw_goose: 'raw geese', raw_beef: 'cuts of beef', raw_venison: 'cuts of venison', raw_mutton: 'cuts of mutton', raw_boar: 'cuts of boar', raw_bear: 'cuts of bear',
  roast_goose: 'roast geese', roast_boar: 'plates of roast boar', lantern_tea: 'cups of lantern tea', puffer_broth: 'bowls of marsh puffer broth', porridge: 'bowls of porridge', market_stew: 'bowls of Mossbarrow stew', perch_stew: 'bowls of perch and onion stew',
  veg_stew: 'bowls of vegetable stew', bread: 'loaves of bread', stonebread: 'loaves of stonebread', basalt_melon: 'plates of basaltjaw and melon', bream_greens: 'plates of bream with greens', cinder_roast: 'plates of ember-roast cinderfish',
  char_goldleaf: 'plates of goldleaf char', grayling_sunbloom: 'plates of sunbloom grayling', windpine_shield: 'windpine shields', wooden_trap: 'wooden traps'
};
const N = (who, sk, want, say) => ({ id: `${who}_${want.replace('#', '')}`, who, sk, want, say });
D.ORDER_NOTES = [
  N('wren', 'woodcutting', 'logs', 'Half the village is cooking on damp wood, pet, and you can smell it from the church. Could you bring me {n} {things}? I’ll take them round the houses myself.'),
  N('wren', 'farming', 'veg', 'I’ve been round to see the Tanner twins, and there’s nothing in their cupboard but vinegar. Could you spare me {n} {things}, pet? I’ll say they were left on the step.'),
  N('wren', 'cooking', 'supper', 'There are four people on this lane who won’t cook just for themselves. If you made me {n} {things}, pet, I’d see they got them hot. Would you?'),
  N('wren', 'exploration', '#walks', 'My knees won’t do the hill any more, pet, and I do like to know what’s changed. Would you go for {n} walks, round any town you like, and tell me about them after?'),
  N('orrin', 'combat', '#kills', 'There are creatures on the road again. I have counted the complaints, and there are five. Would you please defeat {n} of them? It does not matter which sort.'),
  N('orrin', 'cooking', 'supper', 'The gate must be watched through supper, and I cannot leave it to go and eat. Would you please bring me {n} {things}? They will last the three of us the week.'),
  N('orrin', 'carpentry', 'planks', 'The guard hut has a hole in it that I can put my arm through. I have checked. Would you please bring me {n} {things}? I have the nails already.'),
  N('mabel', 'fishing', 'fish', 'I said I’d do a fish supper on Friday and now everybody’s coming, love, and they’re bringing their mothers. Could you catch me {n} {things}? Don’t bother gutting them, I’ve got a system.'),
  N('mabel', 'farming', 'greens', 'The stew’s all water, love, and I can’t keep telling people it’s soup. Could you bring me {n} {things} from your farm? Muddy’s fine, I’ve got two girls and a bucket.'),
  N('mabel', 'cooking', 'supper', 'I’ve got the whole mill coming at noon and one oven, love, and the door’s come off it. Could you cook me {n} {things}? I’ll send the lad round with a barrow.'),
  N('mabel', 'hunting', 'meat', 'There’s a wedding on Saturday and nobody’s told the butcher, love, and it’s the miller’s girl, and that family eats. Could you get me {n} {things}?'),
  N('brannoc', 'mining', 'metal', 'I’ve a ploughshare to mend and nothing to mend it with. Could you dig me {n} {things}? I’d go down myself, but my back won’t have it.'),
  N('brannoc', 'smithing', 'bars', 'I’m out of bar, and the cart isn’t till Tuesday. Could you smelt me {n} {things}? Keep them straight if you can, but I’ve a hammer if you can’t.'),
  N('brannoc', 'smithing', '#smith', 'I’ve got a lad starting who thinks it all comes off a cart. Would you smith {n} pieces, anything you like? You can keep them. I want him to see somebody doing it.'),
  N('brannoc', 'woodcutting', 'logs', 'The forge wants feeding, and I’ve burnt the old fence already. Could you bring me {n} {things}? I’ll split them here.'),
  N('hettie', 'crafting', 'thread', 'That’s a nice coat, dear, and I can see who mended it. Would you make me {n} {things}? I’m letting out a waistcoat for somebody at the mill, and you didn’t hear that from me.'),
  N('hettie', 'farming', 'flax', 'I’ve nothing left to spin, dear, and I’ve three christenings before the end of the month. Could you grow me {n} {things}? One of the mothers hasn’t told anybody yet, so don’t say I said.'),
  N('hettie', 'crafting', 'trinket', 'The choir want something to wear, dear, and they’ve been arguing about it since Sunday. Would you make me {n} {things}? Mabel’s paying for the altos, and she doesn’t want them to know.'),
  N('corwen', 'carpentry', 'planks', 'The practice floor has a loose board, and three pupils have now blamed it. Would you be so kind as to bring me {n} {things}? Your feet were better today, by the way. Six out of ten.'),
  N('corwen', 'combat', '#kills', 'You have been standing on your heels again. Would you go and win {n} fights, against anything you like, and keep the front foot moving? I shall ask you afterwards which foot that was.'),
  N('wynn', 'hunting', 'meat', 'Um, hello. The dogs up at the lodge have had a thin week, and I’m, well, I can’t keep up with all six. Could you bring me {n} {things}? They’re good dogs. The small one’s called Button.'),
  N('wynn', 'crafting', 'trap', 'I left my things out in the rain, and they’ve, um. They’ve gone a bit green. Would you make me {n} {things}? I’ll hang these ones up.'),
  N('wynn', 'beastmastery', '#tries', 'There’s something in the bracken that isn’t a deer, and I’d, um, I’d like to know what. Would you have {n} goes at catching a wild beast? It’s all right if they get away. I quite like it when they do.'),
  N('wynn', 'hunting', 'pelt', 'Sorry to ask. It’s for the beaters. I said I’d see to their winter things, and then I, well, I said yes to all of them. Could you get me {n} {things}?'),
  N('bramble', 'farming', 'veg', 'Peter got into the winter store, and he’s not a bit sorry. Could you grow me {n} {things}, dear? I’ll keep these ones on the roof, because he can’t do ladders.'),
  N('bramble', 'carpentry', 'planks', 'The hen house wants a new side, because Peter leaned on it. Could you saw me {n} {things}? Duchess has moved into the kitchen until it’s done, and she’s chosen the bread bin.'),
  N('bramble', 'herbalism', 'potion', 'There’s a shelf in my stillroom with nothing on it but Duchess, and she won’t get down for me. Would you make me {n} {things}, dear? She’ll have to move if there’s something to put there.'),
  N('bramble', 'beastmastery', '#tries', 'Something’s been sleeping in with the goats, and Peter’s taken to it. I’d like to know what it is before it has a name. Would you have {n} goes at catching a wild beast for me?'),
  N('whisper', 'thieving', '#lifts', 'Guess who’s been told the market’s gone quiet? Would you go and pick {n} pockets for me, without anybody turning round? Keep what’s in them. I only want to know if you still can.'),
  N('whisper', 'crafting', 'trinket', 'Do you know what’s easy to swap for something better? Something that shines and isn’t. Would you make me {n} {things}? And you’re about to ask me what they’re for, aren’t you?'),
  N('sibbie', 'woodcutting', 'logs', 'I’ve a bet on with Wynn about how many bows I can get done in a week, and I’ve run out of wood with two days to go. Would you fetch me {n} {things}? If I win, I’ll… ooh, did you see that? Right in the ring.'),
  N('sibbie', 'combat', '#kills', 'I’ve told everybody at the butts that you can beat {n} creatures before I’ve finished fletching this lot. Would you go and do it? Any sort counts. I’ve got money on you, so please don’t stop for lunch.'),
  N('ilsa', 'fishing', 'fish', 'The Marigold’s in at noon with nineteen crew and no supper aboard, because the cook got off at the last port. Could you bring me {n} {things}? Leave them on the quay with my name on.'),
  N('ilsa', 'carpentry', 'planks', 'The Patient Anne came in last night with a hole in her side and forty barrels of treacle. I need her mended and gone by Thursday. Could you saw me {n} {things}? Mind where you tread on the quay.'),
  N('ilsa', 'sailing', '#voyages', 'I’ve two ships in dock, and a queue of people at my door asking about parcels. Would you make {n} voyages for me? Go wherever you were going anyway, and take a sack of post with you.'),
  N('silt', 'thieving', '#lifts', 'There are a few gentlemen on the harbour who owe me money, duck, and they’ve got very good at not seeing me. Would you go through {n} pockets? Keep what you find. I only want them to notice.'),
  N('silt', 'fishing', 'fish', 'I owe the smokehouse a favour, duck, and they’ve asked for it in fish. Could you bring me {n} {things}? Then we’re straight, them and me, and I owe you one instead.'),
  N('piers', 'cooking', 'supper', 'I have nine for dinner tonight, and I sold everything I had at lunch, which was silly of me. Could you cook me {n} {things}? I’ll do the sauce.'),
  N('piers', 'fishing', 'fish', 'Dennis at the market sent me a crate this morning, and I have sent the crate back to Dennis. Could you catch me {n} {things}? I want them to have been swimming today.'),
  N('piers', 'farming', 'greens', 'I have written ‘garden vegetables’ on tonight’s board, and what I have is one leek. Could you bring me {n} {things} before six? I would rather not rub it out.'),
  N('tolla', 'smithing', 'bars', 'I’ve quoted for a ship’s rail, four days and sixty coins, and I’ve no bar to make it with. Could you smelt me {n} {things}? Nails, I hate starting a job late.'),
  N('tolla', 'smithing', '#smith', 'I’ve eleven jobs on the book and two hands. Would you make {n} pieces at your own forge, whatever sort you like? They’re yours to keep. It’s so I can tell people you’re taking work, and then they’ll stop asking me.'),
  N('tolla', 'mining', 'metal', 'Somebody’s been using my ore bin as a bench, and he’s gone through the bottom of it. Could you dig me {n} {things}? I’d call it a day’s work, and I’ll pay it as one.'),
  N('merrow', 'research', '#studies', 'I’m four months behind with the catalogue (the cat was asleep on March, and I didn’t like to move her), and I could do with something new to put in it. Would you finish {n} studies for me? Any subject. Even moths.'),
  N('merrow', 'enchanting', 'shard', 'I’m trying to find out why the reading room is always cold (it isn’t the window, we bricked up the window). Could you make me {n} {things}? I’d like to put one in each corner, and then I’ll have some over, which is always nice.'),
  N('merrow', 'exploration', '#walks', 'There’s a hill on the map in the front hall, and I’ve never met anybody who’s been up it (it may be a tea stain). Would you go for {n} walks, round any town, and tell me what’s really there?'),
  N('pell', 'enchanting', 'gem', 'The examination lamps need new stones, and the last set was, I am sorry to say, four out of ten. Would you make me {n} {things}? Your last note to me said ‘them stones’, and I have corrected it.'),
  N('pell', 'research', '#studies', 'A candidate told me on Tuesday that she had ‘done loads of reading’, and I should like to show her what that looks like. Would you finish {n} studies, and write neatly? I shall be marking them.'),
  N('dagna', 'mining', 'metal', 'Right. The shift’s gone home, and the furnace hasn’t. What does a furnace need? Ore, that’s it. Could you dig me {n} {things}? Hat on, please, and keep off the left-hand ladder.'),
  N('dagna', 'mining', 'stone', 'Right. What’s the first thing to go on a drill? The tip. And how many spare tips have we got? None. Could you dig me {n} {things}? I’ll want to see your gloves before you go down.'),
  N('dagna', 'carpentry', 'planks', 'What holds the roof up? Props. And who took the last of the props home to make a table? Nobody’s told me yet. Could you saw me {n} {things}, please, before I let anybody back in there?'),
  N('brunn', 'cooking', 'supper', 'Come in, come in, shut the door! There’s a party of eleven stuck on the pass, and they’ll be starving when they get here. It’s like the year the bear got in, only, no, hold on, the soup’s catching. Could you bring me {n} {things}?'),
  N('brunn', 'woodcutting', 'logs', 'That big hearth’s been lit since my grandfather’s day, and last night I let it get down to one log! I haven’t told anybody but you. Could you bring me {n} {things}? Have a warm while you’re here!'),
  N('brunn', 'hunting', 'meat', 'There’s a song about this hall and a whole roast ox, and I’ve never had the ox! Could you bring me {n} {things}? I’ll sing it for you. It goes, no, wait, that’s the pot going over.'),
  N('grotta', 'smithing', 'bars', 'My coal’s wet and my bellows have split. I have a week of orders and no bars. Would you smelt me {n} {things}? I won’t forget it.'),
  N('grotta', 'mining', 'metal', 'The seam behind my forge has run out. Could you dig me {n} {things}, if you’re going down anyway? I’m grateful. I should have said that last time.'),
  N('grotta', 'smithing', '#smith', 'People say my work is plain. I would like to see how other people do it. Would you smith {n} pieces, any kind? They’re yours to keep. I only want to look at them.'),
  N('hrod', 'combat', '#kills', 'I have six men on the pass, and I lay awake last night counting them. Would you clear {n} creatures off the roads for me? Any road will do. They all come up here in the end.'),
  N('hrod', 'cooking', 'supper', 'My men are eating on their feet, because the bench has frozen. Would you bring me {n} {things} for the watch? I will see that everybody gets a hot one.'),
  N('hrod', 'hunting', 'pelt', 'Two of my men have been sharing a cloak, and they think I have not noticed. Would you bring me {n} {things}? I would like them all to be warm before the snow comes.'),
  N('dunmore', 'mining', 'metal', 'We’ve eleven brackets up in the old gallery. Twelve, sorry, I’ve just counted. We need nineteen. Could you dig me {n} {things}? My dad used to make them out of whatever he found down there. Anyway.'),
  N('dunmore', 'carpentry', 'planks', 'The stairs down to the lamp have gone soft. Not all of them, the fourth and the ninth. The tenth, sorry. Could you saw me {n} {things}? I’d rather do the lot while I’m there.'),
  N('marro', 'athletics', '#laps', 'You! You’re standing still! Would you do me {n} laps of the gauntlet? Any course, I’m not fussy! There’s a class watching, and I’ve told them you never stop for a drink! Off you go!'),
  N('marro', 'cooking', 'supper', 'Runners need feeding! I’ve got fourteen of them down there on one bag of raisins, and look at them! Look at that one! Could you bring me {n} {things}? Hot ones! And run!'),
  N('sorrel', 'carpentry', 'planks', 'Sorry, I know you’re busy. It’s the ferry. She wants new boards along the waterline, dry ones with no knots, and then she’ll go another ten years. Could you saw me {n} {things}?'),
  N('sorrel', 'woodcutting', 'logs', 'Sorry to bother you again. I’m building a punt, and the wood I’d put by has, sorry, somebody’s made it into a shed. Could you bring me {n} {things}? Straight ones, for the sides.'),
  N('sorrel', 'crafting', 'cloth', 'I’m sorry, it’s sails this time. The reed boat’s have split along the back edge, and you can’t patch there, it only pulls. Would you make me {n} {things}? I’ll do the sewing.'),
  N('lysa', 'carpentry', 'planks', 'I’ve three to see to this week, and they should each have a proper box. Arthur was six foot four. Could you saw me {n} {things}? You needn’t rush, none of them will mind.'),
  N('lysa', 'mining', 'stone', 'Winifred’s wanted something pretty on her headstone ever since Harold got his. Could you bring me {n} {things}? I’ll set them in on Sunday, when it’s quiet.'),
  N('lysa', 'cooking', 'supper', 'There’s a wake on Thursday, and it’s Cyril’s, so the whole fen will be there. Could you make me {n} {things}? He never went home from one of these without a second plate.'),
  N('alder', 'herbalism', 'potion', 'You look tired. Go to bed earlier and leave off the cheese. Would you make me {n} {things} before you do? I gave the last of mine to the ferryman, and he’s been telling people.'),
  N('alder', 'farming', 'greens', 'Is that a cough? Put half an onion by your bed. I’ve a pot the size of a bath and nothing to go in it. Could you bring me {n} {things}? You can have a bowl when it’s done, and you’ll finish it.'),
  N('alder', 'fishing', 'fish', 'You want fish for those eyes, twice a week, with the skin on. I want some as well. Could you catch me {n} {things}? Have the biggest one yourself.'),
  N('kael', 'smithing', 'bars', 'Mind yourself, that’s hot. So’s that. I’ve got a gate to hang by Friday, and I’ve melted the gate. Could you smelt me {n} {things}? And if you’re coming past the pump, would you bring us a drink?'),
  N('kael', 'mining', 'metal', 'Mind yourself, the floor’s a bit orange today. I’ve got a fire going lovely, and nothing left to put in it. Could you dig me {n} {things}? It’s that hot in here I’ve had to take the clock down.'),
  N('kael', 'cooking', 'supper', 'I’ve not stopped since six, and all I’ve had is a bun and most of a bucket. Would you cook me {n} {things}? I’ll share them with the lads. Mind yourself on the way in.'),
  N('vess', 'cooking', 'supper', 'I have forty-one men and forty-one bowls, and nothing to put in thirty of them. Would you bring me {n} {things}? I shall want the dishes back. I lent out nine last time, and eight came home.'),
  N('vess', 'crafting', 'cloth', 'There are 212 blankets on my list and 209 in the store. I know which three men it is. Would you make me {n} {things} while I have a word with them? I’ll sign for it all at the door.'),
  N('vess', 'carpentry', 'planks', 'This store has sixteen shelves, and there ought to be twenty. Would you saw me {n} {things}? I count everything in, so please don’t bring me one extra to be kind.'),
  N('ignis', 'combat', '#kills', 'I’m worried about the south road. I’ve put two more people on it, and I still am. Would you deal with {n} creatures for me? Anywhere will help, because they move about.'),
  N('ignis', 'crafting', 'shield', 'Eleven of my people went out last week, and nine shields came back. I’ve asked what happened to the others, and I’m still waiting. Would you make me {n} {things}?'),
  N('ignis', 'mining', 'metal', 'The forge hall is burning through ore faster than the wagons can bring it, and I don’t want anybody trying the old shaft again. Could you dig me {n} {things}?'),
  N('aldous', 'cooking', 'supper', 'Sorry, just, one moment. It’s the stairs. We’ve got pilgrims today, and lunch is barley, and it was barley yesterday. Could you bring me {n} {things}? I’d come down and carry them, but then I’d, I’d have to come back up.'),
  N('aldous', 'farming', 'veg', 'Hello. Hold on. There. I’ve got the garden this month, and so far I’ve grown one marrow. Could you bring me {n} {things}? It’s marrow for lunch until you do.'),
  N('aldous', 'exploration', '#walks', 'It’s my turn to walk the rounds, and that’s four hundred steps, and then there’s the, phew, the ridge. Would you go for {n} walks and say they were mine? Any town will do. Pick one that’s flat.'),
  N('seren', 'enchanting', 'shard', 'Do you sleep well? I ask everybody, and most of them say no. I’d like to put a small light by each bed. Would you make me {n} {things}?'),
  N('seren', 'research', '#studies', 'What did you last change your mind about? Our library has a great many books by people who never did. Would you finish {n} studies, and let me read them?'),
  N('seren', 'mining', 'stone', 'Would you rather sit under a plain window or a coloured one? We had a vote, and it was a tie, so I’m going to do one of each. Could you bring me {n} {things}?'),
  N('herald', 'exploration', '#walks', 'The King wishes to know, no, I’m so sorry, there isn’t one. I’d like to know. Would you go for {n} walks, and tell me which roads are still open? I’ve been giving people directions from forty years ago.'),
  N('herald', 'carpentry', 'planks', 'There’s a banquet on, no, that was then. There’s a hole in the floor of the banqueting hall, and that is now, because I’ve just been to look. Would you saw me {n} {things}?'),
  N('herald', 'cooking', 'supper', 'I used to read out the dishes at dinner, nine of them, and everybody was quiet for it. Could you bring me {n} {things}? I’d like to read one out again, if you don’t mind. Then we can eat.'),
  N('hester', 'cooking', 'supper', 'Room six wants supper in bed, and room two wants whatever room six is having. Could you make me {n} {things}? They’re fourpence a plate here, and I’ll pay you a good bit more than that.'),
  N('hester', 'crafting', 'cloth', 'I’ve got nine beds now and sheets for seven, so there are two people sleeping in the curtains. Would you make me {n} {things}? One of the two’s in room four, and that’s yours.'),
  N('hester', 'woodcutting', 'logs', 'There’s a fire in the bar and a fire in room three, and I’ve got wood for one of them. Could you bring me {n} {things}? Room three’s paid up till Sunday, so I’d like to keep them warm.'),
  N('warden', 'cooking', 'supper', 'Hello. It is good to see somebody. I have been eating the same bag of biscuits for a while. Would you bring me {n} {things}, please? I would like to have something in for when people come.'),
  N('warden', 'mining', 'metal', 'The lamp at the gate has cracked. On windy nights I stand and hold it together. Would you bring me {n} {things}, please? Then I can mend it, and sit down.'),
  N('warden', 'woodcutting', 'logs', 'It is cold in this tower. I had stopped noticing, and then you came in and kept your coat on. Would you bring me {n} {things}, please?')
];
/* what they say when you hand it over */
D.ORDER_THANKS = {
  wren: 'Oh, you are good, pet. Your gran would have done the same.', orrin: 'Thank you. I have counted, and it is all here.', mabel: 'Oh, love, you’ve saved my life, and there’s a bun in it for you.', brannoc: 'That’s good work, that. Thank you.', hettie: 'You’re a treasure, dear, and I’ll tell everybody so.',
  corwen: 'Thank you. Eight out of ten, and I do not say that often.', wynn: 'Oh. That’s, um. That’s really kind. Thank you.', bramble: 'Thank you, dear. Peter’s seen you’ve got nothing left to carry, so go out the other way.', whisper: 'Look at you. Did anybody see? No, they didn’t, did they?', sibbie: 'You did it! I’ve won four coins, and I’m not even going to tell you who off.',
  ilsa: 'Thank you. That’s one thing off my list, and there are thirty on it.', silt: 'Thank you, duck. We’re quits now, or near enough.', piers: 'Thank you. These are very good, and I shall say on the menu that they’re yours.', tolla: 'Nails, that was quick. Thank you. Here’s what I said I’d pay.', merrow: 'Thank you! (I’d written down that you’d be another week, so I shall have to rub that out.)', pell: 'Thank you. Nine out of ten. You were nearly late.',
  dagna: 'Right. Any injuries? None? Then that’s perfect. Thank you.', brunn: 'You beauty! Sit down, have a bowl of something, I’ll tell you about, hold on, back in a minute!', grotta: 'This is good. Thank you. I mean it.', hrod: 'Thank you. I shall sleep tonight, and so will they.', dunmore: 'Thank you. That’s all of it. I’ll just check. Yes, that’s all of it.', marro: 'Yes! That’s it! Thank you! Don’t sit down!',
  sorrel: 'Oh, that’s perfect. Sorry, I mean thank you.', lysa: 'Thank you, that’s kind. I’ll tell them it was you.', alder: 'Thank you. You’re a better colour already. Keep off the cheese.', kael: 'Oh, you star. Thank you. Mind yourself, I’m going to put it down here.', vess: 'I’ve counted it twice and it’s right both times. Thank you.', ignis: 'Thank you. That’s one thing I can stop worrying about.',
  aldous: 'Oh, thank you. Sit down a minute. I’m going to.', seren: 'Thank you. Was it hard to do? I’d like to hear about it.', herald: 'The court thanks you. I mean, I do. Thank you.', hester: 'Lovely, thank you. I’ll put a drink behind the bar for you.', warden: 'Thank you. I had forgotten how nice it is to be brought something.'
};
})();
