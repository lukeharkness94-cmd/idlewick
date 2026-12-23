/* What the people of Idlewick say: thanks and letters. docs/voices.md has how each of them talks. */
(() => {
const Q=window.DQ,D=Q.data;
// Quest requests are authored as speech; biographies and discovery descriptions remain narration.
for(const q of D.QUESTS)if(!q.guild)q.spoken=true;
/* how each person says thank you when a quest has no words of its own. The way they talk is in docs/voices.md */
D.FOLK_VOICES={
 rook:{id:'rook',thanks:'That’s the number. Paid. Next one’s up.'},
 brannoc:{id:'brannoc',thanks:'That’ll hold. Leave it on the bench and I’ll put the kettle on.'},
 whisper:{id:'whisper',thanks:'Oh, nicely done. Go on, check your pockets. No, it’s all there, I just like watching people check.'},
 hettie:{id:'hettie',thanks:'Lovely, dear. Stand still a second, you’ve a thread hanging. There.'},
 wynn:{id:'wynn',thanks:'Good. That’s good. I’ll tell the, um. I’ll tell Bramble it’s sorted.'},
 merrow:{id:'merrow',thanks:'Oh, well done (I’d quite given up on that one, and on the shelf it was meant for). Let me find you a towel.'},
 marro:{id:'marro',thanks:'Yes! That’s it! Walk about, don’t sit down, you’ll seize up.'},
 corwen:{id:'corwen',thanks:'Better. Your left foot was late twice. Better, though.'},
 sibbie:{id:'sibbie',thanks:'I had two pennies on you, you know. Against. Well, there we are.'},
 pell:{id:'pell',thanks:'Eight out of ten. I took one off for the handwriting and one because I always do.'},
 wren:{id:'wren',thanks:'Oh, you are good, pet. Your gran would have been round telling everybody by now.'},
 orrin:{id:'orrin',thanks:'Received and checked. I have checked it twice. That is all correct. Thank you.'},
 mabel:{id:'mabel',thanks:'Oh, you’re a love, put it down there, no, not there, that’s the pastry. Have you eaten? You haven’t eaten.'},
 bramble:{id:'bramble',thanks:'That’s grand, dear. Duchess has been watching the gate for you since breakfast.'},
 silt:{id:'silt',thanks:'That’s you and me straight, duck. I’ll put it in the book, and there’s tea if you want it.'},
 ilsa:{id:'ilsa',thanks:'Received, one lot, complete, twenty past four. I’m very glad you came back, incidentally.'},
 piers:{id:'piers',thanks:'Good. This is good. You would not believe what Hobb tried to sell me this morning.'},
 tolla:{id:'tolla',thanks:'Right size, right number. I’d said a week and that’s four days, so I owe you a pint.'},
 dagna:{id:'dagna',thanks:'Right. Everybody out? You’re sure? Then that’s a good day.'},
 brunn:{id:'brunn',thanks:'Ha! Sit, sit! That reminds me of the time my uncle and the bishop, hang on, that’s boiling over.'},
 grotta:{id:'grotta',thanks:'Good work. I mean it. You can go now.'},
 hrod:{id:'hrod',thanks:'Snow has stopped. All men in. The road is open, and that is partly your doing.'},
 sorrel:{id:'sorrel',thanks:'Sorry, I should have said, that’s exactly right. She’ll sit level with that in her.'},
 lysa:{id:'lysa',thanks:'Thank you. That’s old Harold settled, and the two next to him. He did like a bit of company.'},
 alder:{id:'alder',thanks:'There. Now sit down and drink this, you’re a bad colour.'},
 kael:{id:'kael',thanks:'Beautiful! Mind yourself, that bench is hot. So’s that one.'},
 vess:{id:'vess',thanks:'Received in full. One sack, returnable. I shall need the sack back.'},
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
 rook:letter('You.','Burn this.',['Bought a lump of bell metal under the counter in Saltmere. Ours. It had the rim pattern on it.','Peg left a light in the belfry last night. Stood under it till about two.']),
 brannoc:letter('You’ve not been round.','Check your props.',['Mabel wanted me to try a new pie. Told her it needed salt. She’s sent the next one to Orrin.','Somebody’s left a cushion on my stool. Red. I’ve put it on the shelf for now.']),
 whisper:letter('Guess who.','Count your spoons.',['The mill children have started a gang, with a password. The password is “password”. I’ve had to pay a penny to get in.','There’s a wool buyer in Saltmere who keeps his purse in his hat. I’m only telling you. I’m not going to do anything.']),
 hettie:letter('Dear, are you wearing the brown one?','Mend it before it’s a hole, dear.',['Orrin brought me his helmet strap to stitch. That’s three times this month. There’s nothing wrong with the strap, and don’t tell him I said so.','There’s a button of yours in my tin. You can have it back when you bring me the coat it came off.']),
 wynn:letter('I’ve written this three times.','That’s it, I think.',['Saw a fox take a whole loaf off a windowsill. She’s got four cubs behind the sawpit, so I left her to it.','Carved you a bird. It looks more like a potato. I’ll have another go before you’re next up.']),
 merrow:letter('My dear friend (and you are, I counted, there are six),','Yours, slightly damp,',['A page came up reading perfectly well this morning and it was soup. I’d been hoping for the third book of tides, but we had the soup, and it was very good.','Somebody has returned a book that we never owned. It’s about cheese. I’ve given it a number and it lives next to the atlases, because that’s where there was a gap.']),
 marro:letter('UP! It’s Marro.','Forty more. Go on.',['A goat got loose and did the whole gauntlet in under two minutes. The garrison were watching. I’ve put its time on the wall and I’m not taking it down.','One of the lads asked when the rest day is. I said it’s Sunday. He said it was Sunday. So we did the short lap.']),
 corwen:letter('To the candidate.','Your left foot was late.',['The yard hand challenged the gate sergeant and lasted nine exchanges. He is telling people twelve. I kept the sheet.','Children rubbed out a quarter of my ring to play marbles. I waited until they had finished the game. The girl in the red hat has a very good eye.']),
 sibbie:letter('Guess what I found behind my ear?','Got to go, it’s Tam’s shot,',['A goose walked across the range in the middle of a round and everybody just stood there and let it. It took four minutes. I had money on three.','There’s a woman doing pies at the end of the range now, and you should see the scores. They’re awful. Everybody’s shooting with one hand.']),
 pell:letter('Candidate. A comma goes after “Dear”, for next time.','E. Pell (Examiner)',['A second-year has warded his paper so well that I can’t open it to mark it. I’ve given him nine and asked for it back when it wears off.','It rained indoors during the practical. That’s on the syllabus. There were also frogs, and those are not.']),
 wren:letter('Hello, pet, it’s only me.','Eat something hot.',['There was a frog in the well bucket this morning, sitting there as if he’d paid for it. I took him down to the pond. He was back by dinner time.','Mabel and Orrin aren’t speaking. It’s over a pie. I wondered if you’d mind asking one of them which pie, because I can’t.']),
 orrin:letter('Report, Withy Green.','Sergeant Orrin (the watch)',['Goblins seen: none. Hens on the road: eleven. The Fenwicks have been spoken to about their gate.','Polished the helmet at six. Rain at seven. Polished the helmet at eight. Rain at nine. I have stopped for today.']),
 mabel:letter('Hello, love!','There’s a plate for you, there always is,',['We had the harvest supper and there were thirty-one of us, and Gerald came through it with two chips and they’re both round the back, so I’ve turned him to face the wall and you can’t tell.','Something keeps leaving fish heads on my step and I think it’s that grey cat, and I think it means it kindly, but love, it’s every morning.']),
 bramble:letter('Dear,','Love from the farm. Peter has eaten the corner of this,',['Duchess laid in my left boot. I found out when I put it on. She was quite put out, and so was the boot.','Bellhares on the hill last night, seven of them. I’d left one carrot out. In the morning they’d had that and the row I was saving for soup.']),
 silt:letter('From the coves, duck,','That’s us straight. M. Silt',['Ilsa sent a lad to count my nets. He was cold, so I gave him his dinner, and he’s counted them wrong, bless him. She owes me for a dinner.','A crate of bells washed up. No clappers and no marks. Somebody paid for that crate and never came for it, so I’ve put it down as owing.']),
 ilsa:letter('Harbour log, copy to you:','I. Harbourmaster, Saltmere',['Gull took a captain’s pipe at 9.15, berth four. He has filed a complaint. I don’t know who he thinks I’m going to send.','Three in, two out. The Margaret is waiting on the tide, and her captain is waiting on his breakfast. I had a quiet hour and I didn’t know what to do with it.']),
 piers:letter('To a person who can boil an egg,','Piers (the chef)',['I have made a new soup. Mussels, leeks, a little cream. The harbour asked if there was any of the old soup.','Hobb sent me turbot and wrote “flat fish” on the bill. I have been to see him. We are not speaking until Friday, when I need crab.']),
 tolla:letter('Two minutes, then I’m back on the anvil.','Tolla. Invoice follows.',['Mended a kettle. Tuppence, new spout, same day. The woman wanted it shiny as well, so that was threepence.','Man asked me for a price on a boat. An iron one. I worked it out for him and it’s nine tonnes of nails, and he’s gone away to think.']),
 dagna:letter('Right. Lamp? Rope? Way back? Good.','Everybody’s out. Dagna',['The canary in shaft four has stopped singing before dinner time. We had the air checked and it’s fine. She’s just moulting.','Counted them in at six and out at two, and I was one over. It was a cousin of Dunmore’s who’d come to see what it was like. He’s starting Monday.']),
 brunn:letter('Come in, come in, shut the door!','Must go, soup! Brunn',['I told the one about the goat and the bishop at supper and three hundred people groaned at once. A plate fell off the wall. I’ll tell it to you properly when you’re up, it takes about an hour.','A man asked me if the hearth had ever gone out. I got as far as the winter of the big snow and then the dumplings were ready, so he’s still here.']),
 grotta:letter('Hello.','Grotta',['New hammer. It rings flat. I’m getting used to it.','Somebody said good morning to me at the forge. I said it back. That was Tuesday.']),
 hrod:letter('Clear, light wind, all men in.','Captain Hrod, for the watch',['A snow hare sat on my boot from four until a little after five. I did not like to move. Relief was late and I did not mind.','I have lost at chess to the cook again. He was short of a bishop and used a turnip. I am told the turnip is now supper.']),
 sorrel:letter('Sorry to write out of the blue,','Sorry again. Sorrel',['I took the little skiff past the third post. Then I came back, because of the light. But that’s one post more than last time.','There’s a frog living in the boathouse. He sits on the vice while I’m caulking. I’ve started leaving the lamp on for him, which is silly, I know.']),
 lysa:letter('Just a line while it’s light.','Mind the soft ground by the gate. Nan',['There were fresh flowers on Edith’s this morning, and they weren’t mine. Primroses. It’s been thirty-six years, so I do wonder who.','Fog all day, so I lit the lanterns at noon. I told Harold and the others it was teatime. It saved explaining.']),
 alder:letter('Are you sleeping?','Nettle tea, twice a day. Alder',['I cured the ferryman’s cough with monkfish oil. His brother came in with the same cough, took one look at the bottle and was better.','There’s been a heron outside my door for three days. Bad leg. I’ve put a comfrey poultice on it, and one on me, where it pecked.']),
 kael:letter('Hot enough for you?','Mind yourself! Dob',['I’ve lost an eyebrow. Left one. A bar of runite spat at me. The children say I look surprised, but only on that side.','The garrison children wanted a glass dragon. I’ve made them a glass newt, because I ran out of green. They’ve called it Pyrrhax and it lives on a windowsill.']),
 vess:letter('1. Hello. 2. See below.','Please return this paper. Bax',['Requested this week: 40 bootlaces, 6 buckets, 1 cat. I’ve issued the bootlaces and the buckets. The cat has gone to the top of the list for spring.','Blankets, counted Monday: 212. Counted Tuesday: 213. I don’t like it. If you find you’re one short, please tell me at once.']),
 aldous:letter('Hello from the top of the steps!','It’s barley soup today. Aldous',['I made biscuits for the abbot. She ate one, very slowly, and asked how many there were. There were sixty. We’ve found they’re good for propping the shutters.','I met a goat on the lower bridge and neither of us could back up. We were there for about half an hour. I missed breakfast, which was eggs.']),
 seren:letter('How are you? I do mean it as a question.','Write back, if you have time. Tull',['Do you remember what you wanted to be when you were small? I asked the novices. Two of them said a bell. I’ve been thinking about it since.','The novices rang noon at eleven. I asked who had been watching the clock, and it turned out to be me. We had lunch.']),
 hester:letter('From the inn. Room two’s free.','Breakfast is till ten. Hester',['Two people came through yesterday, with luggage. I charged them half because I’d forgotten what we charge.','The dog has moved into room four. I’ve told him it’s ninepence a night and he’s paid me in a bone, so that’s him till Thursday.']),
 herald:letter('You will have opened this. No. You’ve just opened it. Hello.','Goodbye, until last time. Sorry. Next time.',['I said good morning to the baker and it was morning. She gave me a roll. I have written down the date so that I can find it again.','I waited an hour for the noon procession. Then I remembered it was a hundred years ago. I’d brought a chair, so I had my sandwich.']),
 ignis:letter('Smeltham, all quiet.','Ignis',['The wind has had the corner off the banner again. I’ve doubled the hem. If that goes I’ll use sailcloth, I’ve already asked for some.','The hounds ran the outside of the wall last night and I didn’t sleep much. They came when I called. I’ve asked for two more on the night watch anyway.']),
 dunmore:letter('I’ve checked the address twice.','Trim your wick. The lamp’s. Dunmore',['I lit the lens at the usual time. One of the new men took his cap off as he went past. I think he knew Dad. No, he’s too young. Somebody must have told him.','Every lamp on the rack had a new wick in it when I got in. I asked Dagna, and she said it wasn’t her. Then she asked if I’d counted them. So it was.']),
 warden:letter('Hello. I hope this is how letters start.','You are welcome here. The Warden',['Something green has come up beside the crater. I have built a wall round it. The wall is quite big. The plant is about an inch.','I made two cups of tea by mistake. Then I drank them both, one after the other. It was a good afternoon.']),
};
const acknowledgements={
 mq_smithing:'It’s drawing well. She’d say the bellows want re-leathering, and they do. Bring me what you make and I’ll look at the edges.',
 mq_thieving:'You were watching the wrong hand again! You caught me, though, so that’s a pass. Try the mill lane on a Thursday, and don’t spend it in front of the people it came from, will you?',
 mq_crafting:'That’s held. Pull on it, go on. When a seam goes wrong, unpick it there and then, dear. The sergeant never does and you should see his trousers.',
 mq_ranged:'That’s, yes. That’s a steady hand. Take the bow. And some arrows, sorry, I nearly forgot the arrows.',
 mq_magic:'It’s all there, even page forty, which I’d assumed was inside a fish. Do take the staff and the runes. If anything in your house starts humming, put it outside and come and get me.',
 miners_pick:'Props are sound. Here’s the pick. Handle’s ash, so keep it dry, and don’t lever with it.',
 seeds_of_hope:'Those are good potatoes. Peter tried to eat the sack. The patch is yours, dear, and if you keep back a dozen for seed you’ll never have to buy any.',
 egg_hunt:'Two dozen for market and nobody trodden on. Duchess has stopped shouting at the gate, so I think you’re allowed in now.',
 boar_hunt:'They’re back in the bottom field already, I saw them. I’ve left something by the door for you. It should suit how you, um, how you fight. Old Tusk’s still about. I’ve seen the trees.',
 crab_cull:'Jetty clear, 7.40, before the turn of the tide. Carpenters are under it now. We lost four posts and I’d budgeted for the pier.',
 quick_fingers:'See? You’ve got the hang of it, and nobody’s even chasing you. Keep some of the coins. What would I do with them, open a shop?',
 salt_cod:'Ten plates out, ten plates back, empty. One man asked for vinegar and I have dealt with him.',
 forged_in_salt:'Right size, right number. That’s the hinges done and I can start on the anchor chain Monday. I’d said three weeks and it’s two.',
 captains_bane:'Entry for today: seas light, pirates none. Four crews are due home this week. I’ve crossed out his column in the ledger, and I pressed quite hard.',
 deep_vein:'Right. Coal, good. Gold, good. And how did you get out? The way you went in? Then that’s everything I wanted to hear.',
 frozen_catch:'Lobster! In midwinter! Sit by the fire. Now, last year’s feast, we had the bishop here, and he’d brought his own spoon, and, no, wait, the butter.',
 dwarven_steel:'Good steel. No soft spots. You can use the big anvil now. I’ll be over here.',
 trollbane:'Light snow, wind easing. The carts went through at noon with a patrol. Half the watch are asleep in their boots, and I have told the cook to leave them.',
 yew_planks:'Oh, that’s lovely yew. Sorry, I’m just looking at the grain. I can change the three bad ribs now, and the next one won’t leak. The last one did leak a bit.',
 bone_collector:'They’re all back where they belong. I’ll straighten the stones tomorrow. Thank you for being gentle with them, Harold’s knees were never good.',
 swamp_supper:'Oh, that smells right. There’s five of them coming off the ferry and they’ll be soaked. You have a bowl as well. You’re peaky.',
 forge_of_embers:'Now that’s runite. Hear it? Like a plate. Mind yourself, I’m going to do the other one.',
 shark_feast:'Sharks, cooked: all. Portions: enough for the march and nine over. I’ve crossed it off, and I’m going to sit down now for five minutes.',
 drakehide_deal:'Coats, sound, stitched properly, I looked. Drakes on the west path: fewer. That’s two off the list. Get some sleep before you ask me about the third.',
 cloud_harvest:'All of it, and all of you back too! It’s skyfin for lunch now. It was going to be lentils.'
};
for(const q of D.QUESTS)if(acknowledgements[q.id]&&!q.thanks&&!q.choices)q.thanks=acknowledgements[q.id];
Q.folkPersonality=name=>D.FOLK_VOICES[Q.folkOf(name)?.id]||null;
Q.questVoice=q=>{const explicit=q.say||q.intro;if(explicit)return explicit;if(q.spoken)return q.blurb;const scene=Object.values(D.STORY_SCENES||{}).find(s=>s.quest===q.id),frame=scene?.frames().find(f=>f.speaker===q.giver);if(frame)return typeof frame.text==='function'?frame.text():frame.text;return q.blurb||'';};
/* the closing words on a card: a line the giver says, with quotes inside it single; one of the ledger's endings is told, not said */
Q.questSaid=q=>{const t=Q.questThanks(q);return !q.thanks&&q.choices?.some(c=>c.text&&t.startsWith(c.text))?t:`${q.giver}: “${t.replace(/“/g,'‘').replace(/”/g,'’')}”`;};
Q.questThanks=q=>q.thanks||q.choices?.find(c=>c.id===Q.choiceOf?.(q.id))?.text||Q.folkPersonality(q.giver)?.thanks||`${q.giver} thanks you for your help.`;
})();
