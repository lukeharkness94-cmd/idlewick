/* What the people of Idlewick say: thanks and letters. docs/voices.md has how each of them talks. */
(() => {
const Q=window.DQ,D=Q.data;
// Quest requests are authored as speech; biographies and discovery descriptions remain narration.
for(const q of D.QUESTS)if(!q.guild)q.spoken=true;
/* how each person says thank you when a quest has no words of its own. The way they talk is in docs/voices.md */
D.FOLK_VOICES={
 rook:{id:'rook',thanks:'Thank you. That’s the lot, and here’s your money.'},
 brannoc:{id:'brannoc',thanks:'That’ll do nicely, thank you. Leave it on the bench and I’ll put the kettle on.'},
 whisper:{id:'whisper',thanks:'Oh, nicely done. Go on, check your pockets. No, it’s all there, I just like watching people check.'},
 hettie:{id:'hettie',thanks:'Lovely, dear. Stand still a second, you’ve a thread hanging. There.'},
 wynn:{id:'wynn',thanks:'Good. That’s good. I’ll tell the, um. I’ll tell Bramble it’s sorted.'},
 merrow:{id:'merrow',thanks:'Oh, well done (I’d quite given up on that one, and on the shelf it was meant for). Let me find you a towel.'},
 marro:{id:'marro',thanks:'Yes! That’s it! Walk about, don’t sit down, you’ll seize up.'},
 corwen:{id:'corwen',thanks:'Better. Your left foot was late twice, but not by much.'},
 sibbie:{id:'sibbie',thanks:'I had two pennies on you, you know. Against, so that’s them gone.'},
 pell:{id:'pell',thanks:'Eight out of ten. I took one off for the handwriting and one because I always do.'},
 wren:{id:'wren',thanks:'Oh, you are good, pet. Your gran would have been round telling everybody by now.'},
 orrin:{id:'orrin',thanks:'Thank you. I have checked it twice, and it is all correct.'},
 mabel:{id:'mabel',thanks:'Oh, you’re a love, put it down there, no, not there, that’s the pastry. Have you eaten? You haven’t eaten.'},
 bramble:{id:'bramble',thanks:'That’s grand, dear. Duchess has been watching the gate for you since breakfast.'},
 silt:{id:'silt',thanks:'That’s you and me straight, duck. I’ll put it in the book, and there’s tea if you want it.'},
 ilsa:{id:'ilsa',thanks:'Thank you, that’s everything I asked for. And I’m very glad you came back.'},
 piers:{id:'piers',thanks:'Good. This is good. You would not believe what Hobb tried to sell me this morning.'},
 tolla:{id:'tolla',thanks:'Right size, right number. I’d said a week and that’s four days, so I owe you a pint.'},
 dagna:{id:'dagna',thanks:'Right. Everybody out? You’re sure? Then that’s a good day.'},
 brunn:{id:'brunn',thanks:'Ha! Sit, sit! That reminds me of the time my uncle and the bishop, hang on, that’s boiling over.'},
 grotta:{id:'grotta',thanks:'That’s good work. I mean it. Thank you.'},
 hrod:{id:'hrod',thanks:'Thank you. All my men are in, and the road is open. That is partly your doing.'},
 sorrel:{id:'sorrel',thanks:'Sorry, I should have said, that’s exactly right. She’ll sit level with that in her.'},
 lysa:{id:'lysa',thanks:'Thank you. That’s old Harold settled, and the two next to him. He did like a bit of company.'},
 alder:{id:'alder',thanks:'There. Now sit down and drink this, you’re a bad colour.'},
 kael:{id:'kael',thanks:'Beautiful! Mind yourself, that bench is hot. So’s that one.'},
 vess:{id:'vess',thanks:'Received in full, in one sack. I shall need the sack back, please.'},
 aldous:{id:'aldous',thanks:'Oh, marvellous. Sorry, let me get my breath. It’s lentils, if you’re stopping.'},
 seren:{id:'seren',thanks:'Thank you. How was the road? No, sit down and tell me properly.'},
 hester:{id:'hester',thanks:'That’s very welcome. Room two’s aired if you’re stopping, and I’ll knock it off the bill.'},
 herald:{id:'herald',thanks:'Thank you. You will be a great help. You were. I’m sorry, it was just now, wasn’t it?'},
 ignis:{id:'ignis',thanks:'Good. I was worried about that one. I can move four people off the wall now.'},
 dunmore:{id:'dunmore',thanks:'That’s all of it. Hang on. Yes, that’s all of it. Dad would have liked you.'},
 warden:{id:'warden',thanks:'Thank you. You did not have to come back up and tell me. I am glad you did.'},
};
/* Letters on the hearth desk (owner, 27 Nov 2026; js/hearth_letters.js): how each person opens and signs off, and the
   gossip they might pass on. Tips in between are written from the live save; these lines only carry the voice. */
const letter=(hi,bye,gossip)=>({hi,bye,gossip});
D.FOLK_LETTERS={
 rook:letter('It’s Rook.','Please burn this. Rook',['I bought a lump of bell metal under the counter in Saltmere, and it’s from one of ours. It had our pattern round the rim.','Peg left a light on in the belfry last night. I stood under it until about two.']),
 brannoc:letter('You’ve not been round for a while.','Look after yourself. Brannoc',['Mabel wanted me to try a new pie, and I told her it needed salt, so she’s sent the next one to Orrin.','Somebody’s left a red cushion on my stool. I’ve put it on the shelf for now, in case they want it back.']),
 whisper:letter('Guess who.','Count your spoons.',['The mill children have started a gang, with a password. I got it wrong, and it cost me a penny to get in.','A wool buyer in Saltmere keeps his purse in his hat, and he takes it off to every lady. Isn’t that polite of him?']),
 hettie:letter('Dear, are you wearing the brown one?','Mend it before it’s a hole, dear.',['Orrin brought me his helmet strap to stitch. That’s three times this month. There’s nothing wrong with the strap, and don’t tell him I said so.','There’s a button of yours in my tin. You can have it back when you bring me the coat it came off.']),
 wynn:letter('I’ve written this three times.','That’s it, I think.',['I saw a fox take a whole loaf off a windowsill. She’s got four cubs behind the sawpit, so I left her to it.','I’ve carved you a bird. It looks more like a potato. I’ll have another go before you’re next up.']),
 merrow:letter('My dear friend (and you are, I counted, there are six),','Yours, slightly damp,',['A page came up reading perfectly well this morning and it was soup. I’d been hoping for the third book of tides, but we had the soup, and it was very good.','A man has returned a book we never owned. It’s about cheese. I’ve given it a number and it lives next to the atlases, because that’s where there was a gap.']),
 marro:letter('UP! It’s Marro.','Forty more. Go on.',['A goat got loose and did the whole gauntlet in under two minutes. The garrison were watching. I’ve put its time on the wall and I’m not taking it down.','One of the lads asked when the rest day is. I said it’s Sunday. He said it was Sunday, so we did the short lap.']),
 corwen:letter('Good day. I hope you are practising.','Your left foot was late.',['The yard hand challenged the gate sergeant and lasted nine exchanges. He is telling people twelve, so I have kept the sheet.','Children rubbed out a quarter of my ring to play marbles. I waited until they had finished the game. The girl in the red hat has a very good eye.']),
 sibbie:letter('Guess what I found behind my ear?','Got to go, it’s Tam’s shot,',['A goose walked across the range in the middle of a round and everybody just stood there and let it. It took four minutes and I’d bet on three.','There’s a woman doing pies at the end of the range now, and the scores are awful, because everybody’s shooting with one hand.']),
 pell:letter('Candidate. A comma goes after “Dear”, for next time.','E. Pell (Examiner)',['A second-year has warded his paper so well that I can’t open it to mark it. I’ve given him nine and asked for it back when it wears off.','It rained indoors during the practical, as usual. One candidate had brought an umbrella, so I gave her a mark.']),
 wren:letter('Hello, pet, it’s only me.','Eat something hot.',['There was a frog in the well bucket this morning, sitting there as if he’d paid for it. I took him down to the pond and he was back by dinner time.','Mabel and Orrin aren’t speaking. It’s over a pie. I wondered if you’d mind asking one of them which pie, because I can’t.']),
 orrin:letter('Good morning. This is Sergeant Orrin, in Withy Green.','Yours, Sergeant Orrin',['I have not seen a goblin all week. I have seen eleven hens on the road, so I have spoken to the Fenwicks about their gate.','I polished my helmet at six, and it rained at seven. I polished it again at eight, and it rained at nine. I have stopped for today.']),
 mabel:letter('Hello, love!','There’s a plate for you, there always is,',['We had the harvest supper and there were thirty-one of us, and Gerald came through it with two chips and they’re both round the back, so I’ve turned him to face the wall and you can’t tell.','Something keeps leaving fish heads on my step and I think it’s that grey cat, and I think it means it kindly, but love, it’s every morning.']),
 bramble:letter('Dear,','Love from the farm. Peter has eaten the corner of this,',['Duchess laid in my left boot. I found out when I put it on, and she was quite put out.','Bellhares on the hill last night, seven of them. I’d left one carrot out. In the morning they’d had that and the row I was saving for soup.']),
 silt:letter('From the coves, duck,','That’s us straight. M. Silt',['Ilsa sent a lad to count my nets. He was cold, so I gave him his dinner, and I’ve put that on her page. He counted them wrong, bless him.','A crate of bells washed up. No clappers and no marks. Somebody paid for that crate and never came for it, so I’ve put it down as owing.']),
 ilsa:letter('I’ve got a quiet hour, so I thought I’d write.','Ilsa, at the harbour',['A gull took a captain’s pipe this morning, and he’s made a complaint about it. I don’t know who he thinks I’m going to send.','It’s been a slow day. The Margaret is waiting for the tide, and her captain is waiting for his breakfast, and I’ve tidied my desk twice.']),
 piers:letter('To a person who can boil an egg,','Piers (the chef)',['I have made a new soup. Mussels, leeks, a little cream. The harbour asked if there was any of the old soup.','Hobb sent me turbot and wrote “flat fish” on the bill. I have been to see him. We are not speaking until Friday, when I need crab.']),
 tolla:letter('Two minutes, then I’m back on the anvil.','Tolla. Invoice follows.',['I mended a kettle this week, with a new spout, the same day, for tuppence. The woman wanted it shiny as well, so that was threepence.','A man asked me for a price on an iron boat. I worked it out for him and it’s nine tonnes of nails, and he’s gone away to think.']),
 dagna:letter('Right, are you looking after yourself?','Everybody’s out. Dagna',['The canary in shaft four has stopped singing before dinner time. We had the air checked and it’s fine, she’s moulting.','Counted them in at six and out at two, and I was one over. It was a cousin of Dunmore’s who’d come to see what it was like, and he’s starting Monday.']),
 brunn:letter('Come in, come in, shut the door!','Must go, soup! Brunn',['I told the one about the goat and the bishop at supper and three hundred people groaned at once. A plate fell off the wall. I’ll tell it to you properly when you’re up, it takes about an hour.','A man asked me if the hearth had ever gone out. I got as far as the winter of the big snow and then the dumplings were ready, so he’s still here.']),
 grotta:letter('Hello.','Grotta',['I’ve got a new hammer. It rings a bit flat, but I’m getting used to it.','Somebody said good morning to me at the forge. I said it back. That was Tuesday.']),
 hrod:letter('It is a clear day here, and all my men are in.','Captain Hrod',['A snow hare sat on my boot from four until a little after five. I did not like to move. Relief was late and I did not mind.','I have lost at chess to the cook again. He was short of a bishop and used a turnip, and I kept forgetting it was a bishop.']),
 sorrel:letter('Sorry to write out of the blue,','Sorry again. Sorrel',['I took the little skiff past the third post. Then I came back, because of the light. But that’s one post more than last time.','There’s a frog living in the boathouse. He sits on the vice while I’m caulking. I’ve started leaving the lamp on for him, which is silly, I know.']),
 lysa:letter('Just a line while it’s light.','Mind the soft ground by the gate. Nan',['There were fresh flowers on Edith’s this morning, and they weren’t mine. Primroses. It’s been thirty-six years, so I do wonder who.','Fog all day, so I lit the lanterns at noon. I told Harold and the others it was teatime, to save explaining.']),
 alder:letter('Are you sleeping?','Nettle tea, twice a day. Alder',['I cured the ferryman’s cough with monkfish oil. His brother came in with the same cough, took one look at the bottle and was better.','There’s been a heron outside my door for three days. Bad leg. I’ve put a comfrey poultice on it, and one on me, where it pecked.']),
 kael:letter('Hot enough for you?','Mind yourself! Dob',['I’ve lost an eyebrow. Left one. A bar of runite spat at me. The children say I look surprised, but only on that side.','The garrison children wanted a glass dragon. I’ve made them a glass newt, because I ran out of green. They’ve called it Pyrrhax and it lives on a windowsill.']),
 vess:letter('Hello, I’ve got five minutes between deliveries.','Please return this paper. Bax',['This week people have asked me for forty bootlaces, six buckets and a cat. I’ve given out the bootlaces and the buckets, and the cat’s at the top of my list for spring.','I counted the blankets on Monday and there were 212. I counted them again on Tuesday and there were 213, and I don’t like it. If you’re one short, please tell me at once.']),
 aldous:letter('Hello from the top of the steps!','It’s barley soup today. Aldous',['I made biscuits for the abbot. She ate one, very slowly, and asked how many there were. There were sixty. We’ve found they’re good for propping the shutters.','I met a goat on the lower bridge and neither of us could back up. We were there for about half an hour. I missed breakfast, which was eggs.']),
 seren:letter('How are you? I do mean it as a question.','Write back, if you have time. Tull',['Do you remember what you wanted to be when you were small? I asked the novices, and two of them said a bell.','The novices rang noon at eleven. I asked who had been watching the clock, and it turned out to be me, so we had lunch.']),
 hester:letter('From the inn. Room two’s free.','Breakfast is till ten. Hester',['Two people came through yesterday, with luggage. I charged them half because I’d forgotten what we charge.','The dog has moved into room four. I’ve told him it’s ninepence a night and he’s paid me in a bone, so that’s him till Thursday.']),
 herald:letter('You will have opened this. No. You’ve just opened it. Hello.','Goodbye, until last time. Sorry. Next time.',['I said good morning to the baker and it was morning. She gave me a roll. I have written down the date so that I can find it again.','I waited an hour for the noon procession. Then I remembered it was a hundred years ago. I’d brought a chair, so I had my sandwich.']),
 ignis:letter('It’s quiet at Smeltham tonight, so I’ve got time to write.','Ignis',['The wind has had the corner off the banner again. I’ve doubled the hem. If that goes I’ll use sailcloth, I’ve already asked for some.','The hounds ran the outside of the wall last night and I didn’t sleep much. They came when I called. I’ve asked for two more on the night watch anyway.']),
 dunmore:letter('I’ve checked the address twice.','Trim your wick. The lamp’s. Dunmore',['I lit the lens at the usual time. One of the new men took his cap off as he went past. I think he knew Dad. No, he’s too young. Somebody must have told him.','Every lamp on the rack had a new wick in it when I got in. I asked Dagna, and she said it wasn’t her, but she knew how many there were.']),
 warden:letter('Hello. I hope this is how letters start.','You are welcome here. The Warden',['Something green has come up beside the crater. I have built a wall round it. The wall is quite big. The plant is about an inch.','I made two cups of tea by mistake. Then I drank them both, and it took most of the afternoon.']),
};
const acknowledgements={
 mq_smithing:'There, the forge is drawing well. Edda would say the bellows need new leather, and she’d be right. Bring me what you make and I’ll have a look at the edges for you.',
 mq_thieving:'You were watching the wrong hand again! You caught me, though, so that’s a pass. Try the mill lane on a Thursday, and don’t spend it in front of the people it came from, will you?',
 mq_crafting:'There, that seam will hold. Pull on it, go on. If one goes wrong, unpick it straight away, dear. The sergeant never does, and you should see his trousers.',
 mq_ranged:'That was really good shooting. Here’s your bow. And some arrows, sorry, I nearly forgot the arrows. I’ve kept the target you used, and I’ve, um, I’ve put it up on my wall.',
 mq_magic:'You’ve found all of it, even page forty! I’d assumed that one was inside a fish. Here, take the staff and some runes. If anything in your house starts humming, put it outside and come and get me.',
 miners_pick:'Those’ll do nicely, thank you. Here’s the pickaxe I promised you. The handle’s ash, so keep it dry, and don’t use it as a lever.',
 seeds_of_hope:'Those are good potatoes, dear. Peter tried to eat the sack. You can keep the patch. If you put back a dozen for seed each time, you’ll never have to buy any.',
 egg_hunt:'Five for market, and you didn’t tread on anybody. Thank you, dear. Duchess has stopped shouting at the gate, so I think you’re allowed in now.',
 boar_hunt:'Thank you. They’re already keeping away from the bottom field, I went and looked. I’ve left something by the door for you. I hope it suits how you, um, how you fight. Old Tusk’s still out there, though. I’ve seen the trees he’s knocked over.',
 crab_cull:'The jetty’s clear, thank you, and the carpenters are already under it. We’ve lost four posts. I was expecting to lose the whole thing.',
 quick_fingers:'See? You’ve got the hang of it, and nobody’s even chasing you. Keep some of the coins. You’ve earned them, sort of.',
 salt_cod:'Ten plates went out, and ten came back empty. Thank you. One man asked for vinegar, and I have spoken to him.',
 forged_in_salt:'That’s the hinges done, and I can start on the anchor chain. They wanted it for Thursday and it’s only Wednesday. Thank you, I’d never have managed that on my own.',
 captains_bane:'You beat him! I’ve hung his hat up behind my desk. A captain came in to argue about his fees this morning, and he saw the hat, and he paid.',
 deep_vein:'That’s the coal, and that’s the gold. Good. And you came out the way you went in? Then that’s all I wanted to hear. Thank you.',
 frozen_catch:'Lobster! In midwinter! You’ve saved me! Come and sit by the fire, and I’ll tell you about last year, when we had the bishop here, and he’d brought his own spoon, and, oh no, hang on, the butter’s burning.',
 dwarven_steel:'This is good steel. I looked for a weak spot and I couldn’t find one. You can use the big anvil whenever you like.',
 trollbane:'The carts got through at noon. Thank you. Half the watch are asleep in their boots, and I have told the cook not to wake them.',
 yew_planks:'Oh, that’s lovely yew. Thank you. Sorry, I’m just looking at the grain. I can change the three bad ribs now, and she won’t leak like she did last year.',
 bone_collector:'That’s all the bones back in, and I’ve put names to most of them. Thank you, love. You carried them nicely. People usually bring a barrow.',
 swamp_supper:'Oh, that smells right. Thank you. There are five people coming off the ferry now, and they’ll be soaked. You have a bowl as well, you look pale.',
 forge_of_embers:'Now that’s proper runite! Can you hear it ring? Thank you! Stand back a bit, I’m going to hit the other one.',
 shark_feast:'That’s all fifteen, and it’s enough for the march with nine portions over. Thank you. I’m going to sit down now for five minutes.',
 drakehide_deal:'These are good. I’ve checked the stitching on all ten. And the west path’s open again, so that’s two things I can stop worrying about. Thank you. Go and get some sleep.',
 cloud_harvest:'All of it, and all of you back too! It’s skyfin for lunch now, instead of lentils.'
};
for(const q of D.QUESTS)if(acknowledgements[q.id]&&!q.thanks&&!q.choices)q.thanks=acknowledgements[q.id];
Q.folkPersonality=name=>D.FOLK_VOICES[Q.folkOf(name)?.id]||null;
/* the first time you talk to somebody they say who they are (owner, 24 Dec 2026: "the quest giver doesn't introduce himself
   ... these NEED to read like someone is having a conversation with me"). It stops once any other quest of theirs has been
   taken. Peg has no row: her letter and the opening do it. */
D.FOLK_HELLO={
 brannoc:'Morning. I’m Brannoc. I used to work the mine, and now I look after the tools.',
 whisper:'Hello! People call me Whisper. It isn’t my real name.',
 hettie:'Hello! I’m Hettie, and I’m the seamstress here. Who sewed that button on for you? Never mind.',
 wynn:'Oh, hello. I’m Wynn. I’m the, um, I’m the hunter here.',
 merrow:'Hello! I’m Merrow, and I look after the archive (what’s left of it).',
 marro:'Hello! I’m Marro! I’m the coach here!',
 corwen:'Good day. I am Corwen, and I teach fencing.',
 sibbie:'Hello! I’m Sibbie. I make the arrows, and I run the shooting matches.',
 pell:'Good morning. I am Examiner Pell.',
 orrin:'Good morning. I am Sergeant Orrin, and I keep the watch in Withy Green.',
 mabel:'Hello, come in, come in. I’m Mabel, and I do the cooking round here.',
 bramble:'Hello there. Everybody calls me Granny Bramble, and this is my farm.',
 ilsa:'Good morning. I’m Ilsa, the harbourmaster, so every ship that comes into Saltmere is my job.',
 piers:'Good evening. I am Piers, and I run the kitchen here in Saltmere.',
 tolla:'Hello, I’m Tolla, I’m the smith. If it’s made of iron and it’s on a boat, I probably made it.',
 dagna:'Right, hello. I’m Dagna, and I’m in charge of this mine.',
 brunn:'Come in, come in, shut the door! I’m Brunn, and I look after the hearth hall.',
 grotta:'Hello. I’m Grotta. I’m the smith here.',
 hrod:'Good morning. I am Captain Hrod. My men and I keep the gate here.',
 dunmore:'Hello. I’m Dunmore. I’m one of the foremen here.',
 sorrel:'Oh, hello, I didn’t see you there. I’m Sorrel, and I’m the boatwright.',
 lysa:'Hello. I’m Nan Poole, and I look after the graves here.',
 alder:'Hello, come in out of the wet. I’m Mother Alder, and I make the medicines.',
 kael:'Morning! I’m Dob, I’m the smith! Don’t lean on that, it’s hot.',
 vess:'Hello. I’m Bax, I’m the quartermaster, so I look after the stores.',
 ignis:'Hello. I’m Warden Ignis, and I lead the wardens here. I’m glad you’ve come.',
 aldous:'Hello! Sorry, let me get my breath back. I’m Brother Aldous.',
 seren:'Hello, are you warm enough? I’m Tull, and I’m the abbot here.',
 hester:'Hello, come in out of the wind. I’m Hester, and this is my inn.',
 herald:'Hello. Have we met? No, not yet. I’m the Herald. I used to work for the King.',
 warden:'Hello. I am the Warden here. It is nice to have somebody to talk to.'
};
Q.folkHello=q=>{const f=q&&Q.folkOf(q.giver),line=f&&D.FOLK_HELLO[f.id];if(!line||!Q.S||!Q.S.q||Q.talkedTo(q.giver))return '';
 return D.QUESTS.some(o=>o!==q&&o.giver===q.giver&&['active','ready','done'].includes((Q.S.q[o.id]||{}).s))?'':line;};
Q.questVoice=q=>{const said=voiceOf(q),hello=said&&Q.folkHello(q);return hello?hello+' '+said:said;};
const voiceOf=q=>{const explicit=q.say||q.intro;if(explicit)return explicit;if(q.spoken)return q.blurb;const scene=Object.values(D.STORY_SCENES||{}).find(s=>s.quest===q.id),frame=scene?.frames().find(f=>f.speaker===q.giver);if(frame)return typeof frame.text==='function'?frame.text():frame.text;return q.blurb||'';};
/* the closing words on a card: a line the giver says, with quotes inside it single; one of the ledger's endings is told, not said */
Q.questSaid=q=>{const t=Q.questThanks(q);return !q.thanks&&q.choices?.some(c=>c.text&&t.startsWith(c.text))?t:`${q.giver}: “${t.replace(/“/g,'‘').replace(/”/g,'’')}”`;};
Q.questThanks=q=>q.thanks||q.choices?.find(c=>c.id===Q.choiceOf?.(q.id))?.text||Q.folkPersonality(q.giver)?.thanks||`${q.giver} thanks you for your help.`;
})();
