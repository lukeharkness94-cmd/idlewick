/* Story scenes reuse quests, discoveries, choices, villagers and restored towns. No separate progression track. */
(() => {
const Q=window.DQ,D=Q.data,S=()=>Q.S,scenes=D.STORY_SCENES={};
const done=id=>S().q[id]?.s==='done',accepted=id=>['active','ready','done'].includes(Q.questState(D.QM[id]));
const add=(id,o)=>scenes[id]={id,...o};
add('willowbrook_welcome',{title:'The broken bucket',town:'willowbrook',quest:'first_steps',eligible:()=>accepted('first_steps'),frames:()=>[
 {speaker:'Elder Peg',shot:'well',text:'We used to meet here every morning, pet. One of us would wind and the rest of us would talk. Now it’s the stream, there and back, and you can’t have a proper gossip carrying two pails.'},
 {speaker:'Elder Peg',shot:'gate',text:'The goblins broke the winch and went off with the bucket. Orrin’s all for chasing them, and Mabel says nobody’s chasing anybody until they’ve had their tea. I’ve told them both they’re right.'},
 {speaker:'Elder Peg',shot:'well',text:'So if you could get me five shrimp and five logs, pet. That’s supper and a new winch, or the start of one. The well itself is a bigger job and we’ll get to it.'}
]});
add('willowbrook_promise',{title:'A place to start',town:'willowbrook',quest:'first_steps',eligible:()=>done('first_steps'),frames:()=>[
 {speaker:'Mabel the Cook',shot:'kitchen',text:'Oh, that’s lovely, love, that’s five, that’ll stretch, put them by the fire. Sit down. Orrin’s had a bowl already and he’s nearly cheerful.'},
 {speaker:'Elder Peg',shot:'well',text:S().projects.well?'The well’s turning again! I’ve been out twice for water I didn’t need.':'The builders want more timber and some coins before the well will turn, pet, but that’s a good start. Orrin’s after you, he’s on the east gate, but finish your drink first.'}
]});
add('mabel_supper',{title:'An extra place at the table',town:'willowbrook',quest:'hungry_cook',eligible:()=>accepted('hungry_cook'),frames:()=>[
 {speaker:'Mabel the Cook',shot:'kitchen',text:'It’s for the families that got raided. Nobody feels much like a party, love, but they’ve all got to eat somewhere, and I’d sooner it was here where I can see them.'},
 {speaker:'Mabel the Cook',shot:'kitchen',text:'Could you cook me eight shrimp? The neighbours are bringing bread and potatoes, so with fish that’s a proper supper. And put some by for yourself, for the road, I know what you’re like.'}
]});
add('orrin_gate',{title:'The notches on the gate',town:'willowbrook',quest:'goblin_menace',eligible:()=>accepted('goblin_menace'),frames:()=>[
 {speaker:'Sergeant Orrin',shot:'gate',text:'Observe the gatepost. One notch for each raid on a farm. I have run out of post. Taken this week: one sack of barley, two hens, the Fenwicks’ washing. Their chief is called Grubnash. He says he is a king.'},
 {speaker:'Sergeant Orrin',shot:'gate',text:'I need six goblins cleared off the east farms. Eat first, and wear something on your head. I can hold the gate until you are ready. If you find any written orders, bring them to me. I should like to see his spelling.'}
]});
add('hillfort_orders',{title:'Before the hill fort',town:'willowbrook',quest:'chiefs_end',eligible:()=>accepted('chiefs_end'),frames:()=>[
 {speaker:'Sergeant Orrin',shot:'gate',text:Q.choiceOf('goblin_satchel')==='orrin'?'That note was useful. I have worked out the war cry from it. He takes a breath, he stamps, then he shouts. Get your guard up on the breath. I have practised it with Mabel. She does the shouting.':Q.choiceOf('goblin_satchel')==='buckle'?'I hear you sold that buckle. That is allowed. Spend it on something with a rim. Then read what we have on Grubnash before you go up there.':'Grubnash is in the hill fort. He shouts every few swings, and he hits harder straight afterwards. Read what we have on him before you go. Take food.'},
 {speaker:'Sergeant Orrin',shot:'gate',text:'I fought him once. Eleven years ago. I lost. I have not mentioned it before because nobody asked. You should know that he goes for the left knee.'}
]});
add('well_water',{title:'The sound of water',town:'willowbrook',project:'well',eligible:()=>!!S().projects.well,frames:()=>[
 {speaker:'Elder Peg',shot:'well',text:'Here it comes, look, the first bucket. Oh, listen to them all. I’d got quite used to the stream, but my back hadn’t. Thank you, pet.'},
 {speaker:'Mabel the Cook',shot:'well',text:'That’s the children not going down to the stream tomorrow. They’ll be bored by ten o’clock and under my feet, love, and I can’t wait.'}
]});
add('inn_lights',{title:'A light left on',town:'willowbrook',project:'inn',eligible:()=>!!S().projects.inn,frames:()=>[
 {speaker:'Mabel the Cook',shot:'kitchen',text:'The tables are scrubbed and the fire’s going and the door still sticks, love, I told them to leave that. You have to lift it. People from here know you have to lift it.'},
 {speaker:'Elder Peg',shot:'wide',text:'A man came in and asked if we’d a room, pet. I said yes before I’d thought. Then I had to go and see if it was true, and Mabel had already put a hot brick in the bed.'}
]});
const regions={
 mossbarrow:['Granny Bramble','The missing sound','You can hear sheep, the wind and a wheel turning behind the farms. Granny Bramble is standing at the gate with her head on one side.','You can’t hear it, can you? That’s our chapel bell, that you can’t hear. They’ve got Farmer Cobb shouting the news round the farms and he’s gone hoarse. Get yourself settled, dear, and then come and see me about it.'],
 saltmere:['Harbourmaster Ilsa','Everything leaves a wake','Saltmere smells of salt and tar. Ilsa is looking at an empty berth and writing in a very large book.','Bells are heavy. To move yours they’d need a cart, four people and somebody on the gate who’d been paid. Barnacle has all of those. I log every cart, so I’ll have it by Thursday.'],
 ironpeak:['Captain Hrod','What the mountain keeps','The pass narrows until there’s only a strip of white overhead. Hrod knocks the ice out of his beard and holds the gate for you.','Minus nine, light wind. There is a troll in the pass. That is not unusual. This one is being paid to stay there, and I would like to know who by. Come in and get warm first, because your eyebrows have frozen.'],
 gloomfen:['Nan Poole','Lanterns over the water','Every lantern has a name scratched on the handle. Nan turns one round so that it faces the path.','That one’s Harold, and that’s Edith. They don’t mind the lights, they like to see who’s going past. Keep on the boards, love. And if the water says your name, don’t answer it, it gets everybody’s wrong anyway.'],
 emberfall:['Warden Ignis','A city still standing','Ash is falling on a banner that is mostly patches. Ignis brushes it off with her sleeve.','A man came here last spring and offered voidstone for the bells. Good voidstone, a cartload. We said no. Pyrrhax came the week after. I’ve got forty buckets by the east wall and I’m asking for forty more.'],
 skyreach:['Abbot Tull','The bridges between','The rope on the great bell is moving in the wind, with no bell on it. Across the ravine there’s a bridge with the middle missing.','Have you noticed the wind? It used to come from the sea. Now it comes from the Hollow Crown, and it comes as if it’s in a hurry. I don’t know why yet. Will you hold the rope on the bridges, please, with both hands?'],
 hollow:['The Last Herald','Where the bells went','There are no birds. Your footsteps arrive slightly after you do. The Herald is holding the last gate open, and seems to have been holding it for some time.','He could hear the bells from his chair. All the towns, at noon, one after another. He asked me to make them stop, and I said I only did the door. So he paid people. That was then. This is now, isn’t it? Will you take them back?']
};
for(const [town,[speaker,title,text,reply]]of Object.entries(regions))add('arrival_'+town,{town,title,arrival:town,eligible:()=>!!S().towns[town]?.visited,frames:()=>[{speaker:'Narrator',shot:'wide',text},{speaker,shot:'gate',text:reply}]});
for(const m of D.MONLIST.filter(m=>m.boss)){
 const voice=D.BOSS_VOICES[m.id];if(!voice)continue;
 add('victory_'+m.id,{title:m.id==='grubnash'?'The green is quiet':m.id==='hollowking'?'A world that answers':'After '+m.name,town:m.town,boss:m.id,eligible:()=>!!S().towns[m.town]?.boss,frames:()=>[
  {speaker:voice[0],shot:'wide',text:voice[1]},
  {speaker:voice[0],shot:m.id==='grubnash'?'well':'gate',text:m.id==='grubnash'?(S().projects.well?'The bucket’s going up and down and there are children on the green. Past the gate you can see Mossbarrow’s fields.':'The hill fort is quiet. The well still needs its builders. Past the gate you can see Mossbarrow’s fields.'):voice[2]}
 ]});
}
for(const [id,p]of Object.entries(D.PROJECTS)){
 const existing=Object.values(scenes).find(s=>s.project===id),voice=D.PROJECT_VOICES[id],speaker=voice?.[0]||'Narrator';
 if(existing){const frames=existing.frames;existing.frames=()=>[...frames(),{speaker:'Narrator',shot:'wide',text:p.reward}];continue;}
 add('restore_'+id,{title:p.name,town:p.town,project:id,eligible:()=>!!S().projects[id],frames:()=>[{speaker:'Narrator',shot:'wide',text:p.story},...(voice?[{speaker,shot:'wide',text:voice[1]}]:[]),{speaker:'Narrator',shot:'wide',text:p.reward}]});
}
/* The opening's last scene (js/intro.js, owner 28 Nov 2026): Peg meets the hero at the broken well. No reply to pick
   (owner, 18 Dec 2026: a choice that changes nothing is gone; an older save's S.choices.story_opening stays, unread); the plain goal comes
   just before it, and Peg puts the kettle on. It can be replayed from Story so far. */
add('opening_home',{title:'Home again',town:'willowbrook',cinematic:true,doneLabel:'Continue',eligible:()=>!!((Q.introLive&&Q.introLive())||(Q.introSeen&&Q.introSeen())),frames:()=>[
 {speaker:'Elder Peg',shot:'well',text:'There you are, pet! I’m so glad you’ve come. Let me look at you. You’ve got your grandad’s ears.'},
 {speaker:'Elder Peg',shot:'well',text:'This is the well, what’s left of it. The goblins took the winch, and then somebody took the bucket. Half the village moved away after our bell was stolen. The Hobsons went, and the Pinders, and that nice man with the ferrets.'},
 {speaker:'Elder Peg',shot:'well',text:'There are eight towns along the road, pet, and they’ve all had the same trouble. You can get to the next one if you see off whoever’s blocking the way, or if you mend the whole town first. I’ve only ever been to two of them myself.'},
 {speaker:'Elder Peg',shot:'well',text:'And I think whoever’s got our bell is somewhere along that road. Will you help us find it?'},
 {speaker:'Elder Peg',shot:'well',text:'But you’ll want a cup of tea first. I’ve had the kettle on since Tuesday, because you didn’t say which Tuesday. Come in, pet.'}
]});
/* Existing authored adventures become voiced storyboards; their objectives, gates and rewards stay authoritative. */
for(const q of D.QUESTS.filter(q=>q.adventure))add('quest_'+q.id,{title:q.name,town:q.town,quest:q.id,eligible:()=>accepted(q.id),frames:()=>[{speaker:q.giver,shot:'wide',text:q.blurb},{speaker:q.giver,shot:'gate',text:q.choices?'Come back when you’ve finished and we’ll settle what happens next. You’ll get to choose.':'It’s all written down in your quest journal, so you can see what’s left. Come back when you’ve finished.'}]});
})();
