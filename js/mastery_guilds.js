/* Optional level-99 guilds. Progress and rewards use existing quests, S.title and original skill/folk art. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,ico}=Q;
const task=(ev,key,n,label,page)=>({ev,key,n,label,...(page?{guildPage:page}:{})});
const work=(ev,key,n,label)=>task(ev,key,n,label);
const combat=(sk,key,n,label)=>task('guildfight',sk+':'+key,n,label,'combat');
const g=(name,master,town,title,offer,trial,pursuit,advanced)=>({name,master,town,title,offer,trial,pursuit,advanced});
D.MASTERY_GUILDS={
 fishing:g('The Patient Tide','Chef Piers','saltmere','Keeper of Three Waters','Catch trout from the river and mackerel from the harbour for our tasting. I want to see that you know where to find each kind. I’ll see to the cooking, and then we can have a proper argument about which is better.',[work('catch','trout',5,'Catch 5 trout for the river tasting'),work('catch','mackerel',5,'Catch 5 mackerel for the harbour tasting')],'One Net, Three Waters',[work('catch','skyfin',3,'Catch 3 skyfin'),work('catch','voideel',3,'Catch 3 void eels')]),
 woodcutting:g('The Sound Timber Circle','Foreman Dunmore','ironpeak','Keeper of the Last Beam','Nobody down a mine admires a fashionable beam. They admire the one still holding the ceiling up.',[work('chop','oak',8,'Cut 8 oak logs for the crosspieces'),work('chop','willow',8,'Cut 8 willow logs for the bend test')],'The Beam That Holds',[work('chop','elder',5,'Cut 5 elder logs'),work('chop','gloomwood',5,'Cut 5 gloomwood logs')]),
 mining:g('The Deep Lamp','Old Brannoc','willowbrook','Reader of the Deep','Bring out copper, tin and iron from their deposits. I want to see that you can handle the ordinary work properly before we discuss the deeper seams. A master miner still checks the supports.',[work('mine','copper',6,'Mine 6 copper ore'),work('mine','tin',6,'Mine 6 tin ore'),work('mine','iron',6,'Mine 6 iron ore')],'What the Dark Keeps',[work('mine','astralite',3,'Mine 3 astralite'),work('mine','voidstone',3,'Mine 3 voidstone')]),
 thieving:g('The Empty Pocket','Whisper','mossbarrow','The Unnoticed Guest','No grand heist. Anybody can make a scene. Our entrance examination is to remain entirely uninteresting.',[work('thieve','market',5,'Lift 5 purses at the market'),work('thieve','farmhand',5,'Make 5 clean farmhand lifts')],'An Invitation Nobody Sent',[work('thieve','monk',3,'Make 3 clean wandering monk lifts'),work('thieve','vault',3,'Make 3 clean royal vault lifts')]),
 farming:g('The Good Earth Table','Granny Bramble','mossbarrow','Keeper of the Turning Year','A prize pumpkin is lovely, dear. A farm that feeds people when pumpkins are out of season is lovelier.',[work('harvest','potato',3,'Harvest 3 potato plots'),work('harvest','wheat',3,'Harvest 3 wheat plots')],'A Table in Every Season',[work('harvest','moonmelon',2,'Harvest 2 moonmelon plots'),work('harvest','starfruit',2,'Harvest 2 starfruit plots'),work('collect','milk',5,'Collect 5 milk')]),
 cooking:g('The Extra Place','Mabel the Cook','willowbrook','The Welcome at Every Table','There is no silver hat. There is supper for somebody who needs it. Start there, love.',[work('cook','shrimp',8,'Cook 8 shrimp for the first table'),work('cook','bread',4,'Bake 4 loaves of bread')],'A Supper Worth Coming Home For',[work('cook','lobster',5,'Cook 5 lobster'),work('cook','shark',5,'Cook 5 shark')]),
 smithing:g('The True Ring','Smith Grotta','ironpeak','The Ring of Sound Steel','Smelt good steel, then make a helmet and a shield from it. They ought to look like they belong to the same set. I can show you what I mean. That’s easier than making a speech.',[work('smelt','bar_steel',6,'Smelt 6 steel bars'),work('smith','steel_shield',1,'Smith a steel shield'),work('smith','steel_helm',1,'Smith a steel helm')],'The Set That Comes Home',[work('smith','rune_shield',1,'Smith a runite shield'),work('smith','rune_body',1,'Smith runite body armour'),work('smith','rune_helm',1,'Smith a runite helm')]),
 crafting:g('The Hidden Stitch','Seamstress Hettie','mossbarrow','The Hand Behind the Finish','Show me how you make string and traps, dear. I want to see the joins and knots, including the ones tucked out of sight. Those are often what make the difference between a thing that looks finished and a thing that lasts.',[work('craft','string',8,'Craft 8 lengths of string'),work('craft','wooden_trap',3,'Craft 3 wooden traps')],'The Unseen Work',[work('craft','staff_elder',1,'Craft an elder staff'),work('craft','drake_vest',1,'Craft drakehide body armour'),work('deliver','gem_diamond',1,'Bring Hettie a diamond for her inspection')]),
 magic:g('The Open Page','Archivist Merrow','saltmere','Reader of the Living Spell','A spell is not understood merely because it has exploded. Admittedly, that is often a useful first indication.',[combat('magic','goblin',4,'Defeat 4 goblins using Magic'),combat('magic','troll',2,'Defeat 2 trolls using Magic')],'Words That Answer Back',[combat('magic','wyvern',4,'Defeat 4 wyverns using Magic')]),
 research:g('The Listening Room','Abbot Seren','skyreach','The Question Kept Open','Bring a question you can test, and an observation that might prove you wrong.',[task('study','field_notes',1,'Complete one Field notes study','research'),work('guide','goblin',1,'Read and report on the goblin field guide')],'A Question for the Road',[task('study','field_notes',2,'Complete two further Field notes studies','research'),work('guide','wyvern',1,'Read and report on the wyvern field guide')]),
 melee:g('The Kept Promise','Captain Hrod','ironpeak','The Blade That Brings Us Home','We do not award membership for a grand last stand. We prefer you to return and explain what worked.',[combat('melee','goblin',5,'Defeat 5 goblins using Melee'),combat('melee','troll',2,'Defeat 2 trolls using Melee')],'No Glorious Last Stand',[combat('melee','wyvern',4,'Defeat 4 wyverns using Melee')]),
 defence:g('The Standing Watch','Warden Ignis','emberfall','The Last Light on the Wall','Fight the goblins and come home from every one. Show me you can keep yourself safe. Being afraid is sensible. Letting it make every decision for you is what we practise against.',[combat('defence','goblin',5,'Defeat 5 goblins and walk away from each')],'The Watch That Holds',[combat('defence','troll',4,'Defeat 4 trolls and walk away from each')]),
 ranged:g('The Quiet Mark','Hunter Wynn','mossbarrow','The Arrow After the Wind','Take your bow against goblins and wolves. Different creatures, different habits. I want to see you use the bow properly against both. We can talk about the harder hunts when you come back.',[combat('ranged','goblin',4,'Defeat 4 goblins using Ranged'),combat('ranged','wolf',3,'Defeat 3 wolves using Ranged')],'A Mark Beyond the Trees',[combat('ranged','wyvern',4,'Defeat 4 wyverns using Ranged')]),
 hitpoints:g('The Warm Hearth','Hearthkeeper Brunn','ironpeak','The Hearth Carried Far','Knowing when to eat is not less heroic than knowing when to hit. I have been explaining this for years.',[task('guildheal','food',40,'Restore 40 missing health with food','combat')],'Warmth Beyond the Door',[task('guildheal','food',120,'Restore 120 further missing health with food','combat'),work('cook','bread',6,'Bake 6 loaves for the next traveller')]),
 hunting:g('The Trailwardens','Sergeant Orrin','willowbrook','The Patient Tracker','Read the ground before you charge at it. The ground has not attacked anybody yet.',[work('kill','rat',6,'Track and defeat 6 giant rats'),work('kill','wolf',4,'Track and defeat 4 wolves')],'The Shape of a Trail',[work('kill','troll',3,'Track and defeat 3 trolls'),work('kill','wyvern',3,'Track and defeat 3 wyverns')]),
 exploration:g('The Unfinished Map','Brother Aldous','skyreach','Guest of Every Horizon','We have no final map. That is rather the point. There are excellent places to stop for biscuits, though.',[work('visit','mossbarrow',1,'Bring a chart of Mossbarrow'),work('visit','saltmere',1,'Bring a chart of Saltmere'),work('guide','goblin',1,'Compare a local creature with its field guide')],'A Map with Room Left',[work('visit','hollow',1,'Chart the Hollow Crown'),work('guide','wyvern',1,'Report on the wyvern field guide')]),
 herbalism:g('The Useful Weed','Mother Alder','gloomfen','The Remedy on the Road','Brew healing draughts and bring in an onion harvest. I want to know you understand the ingredients as well as the finished bottle. Don’t mind the frogs outside. They object to every examination I set.',[task('brew','potion_heal',2,'Brew 2 healing potion batches','brewery'),work('harvest','onion',2,'Harvest 2 onion plots')],'The Remedy and the Journey',[task('brew','potion_haste',2,'Brew 2 haste potion batches','brewery'),task('brew','potion_scholar',2,'Brew 2 scholar potion batches','brewery')]),
 enchanting:g('The Remembered Spark','The Last Herald','hollow','The Name Within the Light','Bring me an enchanted item and runes for the inscription. I want to see what you’ve already learned before we try a stronger enchantment. I sometimes begin with the lesson we haven’t had yet. Forgive me; we’ll take this one in order.',[task('guildproof','enchant',1,'Present equipment enchanted to at least +1','enchanting'),work('deliver','rune',10,'Bring 10 runes for the inscription')],'A Name Worth Keeping',[task('guildproof','enchant',4,'Present equipment enchanted to at least +4','enchanting'),work('deliver','gem_sapphire',1,'Bring a sapphire for the final inscription')]),
 carpentry:g('The Lasting Joint','Boatwright Sorrel','gloomfen','The Joint Beneath the Journey','Saw ordinary timber and oak into planks for me. I want to see that the cuts are sound before we move on to boats. I had a speech about that, but… perhaps it’s better if I show you at the bench.',[work('carve','plank_normal',6,'Saw 6 ordinary planks'),work('carve','plank_oak',6,'Saw 6 oak planks')],'Something That Can Leave Harbour',[work('carve','plank_elder',4,'Saw 4 elder planks'),task('guildproof','boat',1,'Present a boat you own','carpentry')]),
 sailing:g('The Safe Return','Harbourmaster Ilsa','saltmere','The Harbour Beyond the Map','A voyage is not finished when you arrive somewhere impressive. It is finished when your crew comes home.',[work('sail','gull_rock',1,'Return from Gull Rock'),work('sail','kelp_isle',1,'Return from Kelp Isle')],'The Far Side of Home',[work('sail','storm_spire',1,'Return from Storm Spire'),work('sail','worlds_edge',1,'Return from World’s Edge')]),
 beastmastery:g('The Gentle Hand','Elder Wren','willowbrook','The Trust That Walks Beside You','Let me see how you’re looking after that chimera of yours, pet. Spend some time training together. If you’ve already developed a full bond, that tells me what I need to know. We can talk about caring for different beasts after that.',[work('train','bond_wolf',2,'Train the Hearthwolf twice (or present a completed bond)')],'Two Different Kinds of Trust',[work('train','bond_owl',2,'Train the owl twice (or present a completed bond)'),work('train','bond_boar',2,'Train the boar twice (or present a completed bond)')])
};
const id=(sk,tier)=>'guild_'+sk+'_'+tier;
for(const[sk,G]of Object.entries(D.MASTERY_GUILDS)){
 if(!D.SK[sk])continue;G.skill=sk;G.init=id(sk,'welcome');G.specialist=id(sk,'specialist');
 for(const[tier,objs]of [['welcome',G.trial],['specialist',G.advanced]]){
 const q={id:id(sk,tier),town:G.town,name:tier==='welcome'?'An invitation to '+G.name:G.pursuit,giver:G.master,adv:1,req:tier==='specialist'?G.init:null,guild:sk,guildTier:tier,main:false,
 blurb:tier==='welcome'?`The ${D.SK[sk].name} guild has a place for you at level 99. ${G.master} asks for a practical demonstration before adding your name to its book. Successful work counts after acceptance; recorded visits and completed bonds can already qualify.`:`Your place in ${G.name} is earned. This optional pursuit puts its approach into practice.`,say:G.offer,
 thanks:tier==='welcome'?`Welcome to ${G.name}. You have a place at our table. Come back when you are ready for the specialist pursuit.`:`You have earned the name “${G.title}”. ${Q.folkPersonality?.(G.master)?.thanks||'Your work will be remembered here.'}`,
 obj:objs,reward:{guild:sk,guildTier:tier},rtype:'guild'};D.QUESTS.push(q);D.QM[q.id]=q;
 }
}
const unlocked0=Q.questUnlocked,blockers0=Q.questBlockers,hidden0=Q.questHidden;
Q.questUnlocked=q=>q?.guild?Q.lvl(q.guild)>=99&&Q.skillUnlocked(q.guild)&&unlocked0(q):unlocked0(q);
Q.questBlockers=q=>q.guild?[...(Q.lvl(q.guild)<99?[`${D.SK[q.guild].name} level 99 (you: ${Q.lvl(q.guild)})`]:[]),...blockers0(q)]:blockers0(q);
Q.questHidden=q=>!!(q.guild&&Q.lvl(q.guild)<99&&!S().q[q.id])||!!hidden0?.(q);
const obj0=Q.objProg;
Q.objProg=(q,st,i)=>{const o=q.obj[i];if(q.guild&&o.ev==='train'&&st&&Q.petLevel(o.key)>=10)return o.n;if(o.ev==='guildproof')return !st?0:o.key==='enchant'?Math.min(o.n,Math.max(0,...Object.entries(S().enchants||{}).filter(([item])=>Q.have(item)>0||Object.values(S().equip||{}).includes(item)).map(([,rank])=>rank))):o.key==='boat'?(['boat_skiff','boat_cog','boat_sloop','boat_caravel','boat_galleon'].some(k=>Q.have(k)>0)?1:0):0;return obj0(q,st,i);};
Q.guildState=sk=>{const g=D.MASTERY_GUILDS[sk];return !g?'unknown':S().q[g.specialist]?.s==='done'?'specialist':S().q[g.init]?.s==='done'?'member':Q.lvl(sk)>=99&&Q.skillUnlocked(sk)?'invited':'locked';};
const start0=Q.startQuest,claim0=Q.claimQuest;
Q.startQuest=qid=>{if(D.QM[qid]?.guild&&(Q.forecasting||Q.sim?.on))return false;return start0(qid);};
Q.claimQuest=(qid,...args)=>{
 if(!D.QM[qid]?.guild)return claim0(qid,...args);
 if(Q.forecasting||Q.sim?.on)return false;
 const quest=D.QM[qid];if(S().q[qid]?.s==='ready'&&!quest.obj.every((o,i)=>Q.objProg(quest,S().q[qid],i)>=o.n)){S().q[qid].s='active';Q.emit('quests');return false;}
 const before=JSON.parse(JSON.stringify(S())),ready=S().q[qid]?.s==='ready',result=claim0(qid,...args);
 if(ready&&S().q[qid]?.s==='done'&&!Q.save()){Q.S=before;Q.xpAliases(Q.S);Q.fxDirty();return false;}
 return result;
};
/* Extra evidence events use actual successful work, and are repeatable when older content is already complete. */
const qev0=Q.qev;
Q.qev=(ev,key,n=1)=>{qev0(ev,key,n);if(ev!=='kill')return;const style=Q.weaponStyle();qev0('guildfight',style+':'+key,n);/* every fight trains Defence now (4 Dec 2026), so every win counts for its guild */qev0('guildfight','defence:'+key,n);};
const eat0=Q.eat;
Q.eat=(...args)=>{const hp=S().hp,result=eat0(...args),healed=Math.max(0,S().hp-hp);if(result&&healed)Q.qev('guildheal','food',healed);return result;};
const brew0=Q.brew;
Q.brew=(p,...args)=>{const ok=brew0(p,...args);if(ok)Q.qev('brew',p);return ok;};
const title0=Q.setTitle,heroTitle0=Q.heroTitle;
Q.setTitle=t=>{if(typeof t==='string'&&t.startsWith('guild:')){const sk=t.slice(6);if(Q.guildState(sk)!=='specialist')return false;S().title=t;Q.emit('title');return true;}return title0(t);};
Q.heroTitle=()=>{const t=S().title;return typeof t==='string'&&t.startsWith('guild:')&&Q.guildState(t.slice(6))==='specialist'?D.MASTERY_GUILDS[t.slice(6)].title:heroTitle0();};
const rewards0=UI.rewards;
UI.rewards=r=>r.guild?`<span class="rw">${ico(r.guild)}${r.guildTier==='welcome'?'Guild membership seal':esc(D.MASTERY_GUILDS[r.guild].title)+' · title & specialist seal'}</span>`:rewards0(r);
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
 const head=`<section class="panel guild-header"><div><span class="k">Mastery</span><h2>${mode==='guilds'?'A place among the masters':'Ranks & titles'}</h2></div><div class="tabs"><button class="tab ${mode==='guilds'?'on':''}" data-do="guildmode" data-a="guilds">Mastery guilds</button><button class="tab ${mode==='ranks'?'on':''}" data-do="guildmode" data-a="ranks">Ranks & titles</button></div></section>`;
 if(mode==='ranks')return head+mastery0();
 const keys=Object.keys(D.MASTERY_GUILDS),sk=keys.includes(UI.tab.guildSkill)?UI.tab.guildSkill:keys.find(k=>Q.guildState(k)==='invited')||keys[0];UI.tab.guildSkill=sk;
 const G=D.MASTERY_GUILDS[sk],state=Q.guildState(sk),member=['member','specialist'].includes(state),q=D.QM[member?G.specialist:G.init],status=Q.questState(q),level=Q.lvl(sk),eligible=Q.skillUnlocked(sk)&&level>=99;
 const labels={locked:'Lv 99',invited:'Invitation',member:'Member',specialist:'Specialist'};
 const rows=keys.map(k=>{const g=D.MASTERY_GUILDS[k],s=Q.guildState(k);return `<button class="guild-row ${k===sk?'on':''}" data-do="guildselect" data-a="${k}" aria-pressed="${k===sk}">${Q.artImage('skill',k,32,'',D.SK[k].name)}<span><b>${esc(g.name)}</b><small>${esc(D.SK[k].name)} guild</small></span><small>${labels[s]}</small></button>`;}).join('');
 const next=state==='specialist'?`<button class="btn primary" data-do="guildwear" data-a="${sk}">${S().title==='guild:'+sk?'Title worn':'Wear “'+esc(G.title)+'”'}</button>`:eligible&&status!=='locked'?`<button class="btn primary" data-do="guildquest" data-a="${q.id}">${{new:member?'Read the specialist pursuit':'Read the invitation',active:'Continue the challenge',ready:'Return to '+esc(G.master),done:'Read your story'}[status]}</button>`:eligible?`<button class="btn" data-do="go" data-a="map">Open the map</button>`:'';
 const req=state==='locked'?`<p class="guild-gate">Guild admission: <b>${esc(D.SK[sk].name)} 99</b> · you: ${level}</p>`:status==='locked'?`<div class="guild-gate">${Q.questBlockers(q).map(b=>`<p>${esc(b)}</p>`).join('')}</div>`:'';
 const objectives=state==='locked'?'':state==='specialist'?`<div class="guild-seal">${Q.artImage('skill',sk,64,'',D.SK[sk].name)}<div><span class="k">Specialist seal earned</span><h3>${esc(G.title)}</h3><p>${esc(G.master)} has recorded your work in the guild book.</p></div></div>`:`<div class="guild-objectives"><span class="k">${member?'Your specialist pursuit': 'Your initiation'}</span><h3>${esc(q.name)}</h3>${q.obj.map((o,i)=>`<div class="obj"><span>${esc(o.label)}</span><span class="mono" ${S().q[q.id]?`data-b="qtxt:${q.id}:${i}"`:''}>${Q.objProg(q,S().q[q.id],i)} / ${o.n}</span><span class="bar"><i ${S().q[q.id]?`data-b="qbar:${q.id}:${i}"`:''}></i></span></div>`).join('')}<p class="sm dim">${member?'Earn a personal title and specialist seal.':'Earn membership, then take on “'+esc(G.pursuit)+'”.'}</p></div>`;
 return head+`<div class="guild-layout"><nav class="panel guild-list" aria-label="Skill mastery guilds">${rows}</nav><section class="panel guild-detail"><div class="journal-kicker"><span class="k" data-tip="text:Reach level 99, finish the initiation, then the specialist pursuit. Optional stories, tracked in your quest journal.">${esc(D.SK[sk].name)} guild · ${esc(D.TOWN[G.town].name)}</span><span class="state">${labels[state]}</span></div><h2>${esc(G.name)}</h2><div class="journal-giver">${Q.folkPortrait(G.master,96)}<div><b>${esc(G.master)}</b><small>Guildmaster</small></div></div><div class="guild-reading"><blockquote class="quest-voice">“${esc(G.offer)}”</blockquote>${req}${objectives}</div><div class="guild-actions">${next}</div></section></div>`;
};
/* Direct objective routes retain the guild's journal page without starting work or spending supplies. */
const continue0=UI.DO.questcontinue,page0=Q.objPage;
Q.objPage=(q,o)=>o.guildPage||page0(q,o);
UI.DO.questcontinue=qid=>{
 const q=D.QM[qid],o=q?.guild&&q.obj.find((o,i)=>Q.objProg(q,S().q[qid],i)<o.n);if(!o)return continue0(qid);
 UI.returnTo={page:'quests',label:q.name};
 if(o.ev==='guildfight'){const[style,mon]=o.key.split(':');UI.taskChoice.combat=mon;Q.go('combat');Q.toast(style==='defence'?'Any win counts for this challenge.':'Use '+D.SK[style].name+' for this challenge.');return;}
 if(o.ev==='guildheal'){Q.go('combat');Q.toast('Food only counts when it restores missing health.');return;}
 if(o.ev==='study'){UI.tab.researchChoice=o.key;Q.go('research');return;}
 if(o.ev==='brew'){const r=D.POTION_RECIPES.find(r=>r.id===o.key);if(r&&!Q.canBrew(r)){UI.tab.researchChoice=r.tech;Q.go('research');Q.toast('Research '+D.TECH[r.tech].name+' to brew this potion.');return;}UI.tab.potionChoice=o.key;Q.go('brewery');return;}
 if(o.ev==='guildproof'){Q.go(o.key==='enchant'?'enchanting':'carpentry');return;}
 if(o.ev==='carve'){const r=Object.values(D.RECIPES).find(r=>r.out[o.key]);if(r)return UI.focusTask('carpentry',r.id,r.tab,'carpentry');}
 if(o.ev==='sail'){UI.tab.sailing=o.key;UI.taskChoice.sailing=o.key;return UI.focusTask('sailing',o.key,null,'sailing');}
 if(o.ev==='train'){UI.beastSelected=o.key;UI.beastTarget=o.key;UI.beastMode=S().pets.owned[o.key]?'beasts':'shed';Q.go('beastmastery');return;}
 if(o.ev==='collect'&&D.ITEMS[o.key])return UI.DO.route(o.key);
 return continue0(qid);
};
Q.on('levelup',(sk,lvl)=>{if(lvl!==99||!D.MASTERY_GUILDS[sk]||Q.forecasting||Q.sim?.on)return;Q.notify({kind:'unlock',key:'guildinvite:'+sk,icon:sk,title:'A guild invitation',text:D.MASTERY_GUILDS[sk].master+' invites you to '+D.MASTERY_GUILDS[sk].name+'.',page:'mastery',action:{label:'Read invitation',fn:()=>UI.openGuild(sk)},sound:'unlock',ttl:12000});});
})();
