/* Optional level-99 guilds. Progress and rewards use existing quests, S.title and original skill/folk art. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,ico}=Q;
const task=(ev,key,n,label,page)=>({ev,key,n,label,...(page?{guildPage:page}:{})});
const work=(ev,key,n,label)=>task(ev,key,n,label);
const combat=(sk,key,n,label)=>task('guildfight',sk+':'+key,n,label,'combat');
const g=(name,master,town,title,offer,trial,pursuit,advanced)=>({name,master,town,title,offer,trial,pursuit,advanced});
/* Rewritten 21 Dec 2026 (polish sweep step 7, docs/guilds-99.md): joining asks for the skill's best content, the
   specialist trial for one of its late systems used for real. Every objective counts work done after the quest is
   accepted (they are events, so nothing earlier counts); a few are things you have to have (a galleon, a matched set,
   a full bond). Counts are sized to about one to two hours at level 99. */
const page=(o,p)=>({...o,guildPage:p});
const court=(sk,n,label)=>page(task('guildfight',sk+':court',n,label),'combat');
const proof=(key,label,p)=>page(task('gproof',key,1,label),p);
D.MASTERY_GUILDS={
 fishing:g('The Patient Tide','Chef Piers','saltmere','Keeper of Three Waters','Ghostfin and void eels, from the deep cold water. I’ll cook. Then we argue about which is better.',[work('catch','ghostfin',1000,'Catch 1,000 ghostfin'),work('catch','voideel',1000,'Catch 1,000 void eels')],'One Net, Three Waters',[page(task('prize','fish:ghostfin',6,'Land 6 specimen ghostfin'),'fishing'),page(task('potfish','*',36,'Take 36 fish from your fish pots'),'fishing')]),
 woodcutting:g('The Sound Timber Circle','Foreman Dunmore','ironpeak','Keeper of the Last Beam','Wraithbark and gloomwood, the stubborn stuff. Nobody down a mine admires a fashionable beam.',[work('chop','wraithbark',650,'Cut 650 wraithbark logs'),work('chop','gloomwood',650,'Cut 650 gloomwood logs')],'The Beam That Holds',[page(task('longdone','woodcutting',1,'Fell an ancient tree'),'woodcutting')]),
 mining:g('The Deep Lamp','Old Brannoc','willowbrook','Reader of the Deep','Nullite and voidstone, cleanly done. A master miner still checks the supports.',[work('mine','nullite',520,'Mine 520 nullite'),work('mine','voidstone',520,'Mine 520 voidstone')],'What the Dark Keeps',[page(task('longdone','mining',1,'Dig a deep shaft to the bottom'),'mining')]),
 thieving:g('The Empty Pocket','Whisper','mossbarrow','The Unnoticed Guest','The steward’s purse and the royal vault, a room at a time. Our entrance examination is to remain entirely uninteresting.',[work('thieve','steward',1000,'Make 1,000 clean lifts from the steward'),work('thieve','vault',400,'Empty 400 rooms of the royal vault')],'An Invitation Nobody Sent',[page(task('heisthaul','lastvault',3,'Crack the castle’s last vault 3 times'),'thieving')]),
 farming:g('The Good Earth Table','Granny Bramble','mossbarrow','Keeper of the Turning Year','Starfruit and moonmelon, dear. Then something nobody has grown before.',[work('harvest','starfruit',6,'Harvest 6 starfruit plots'),work('harvest','moonmelon',6,'Harvest 6 moonmelon plots')],'A Table in Every Season',[page(task('hybrid','*',3,'Harvest 3 plots of a cross-bred crop'),'farming'),page(task('generation','*',1,'Raise a new generation of livestock'),'farming')]),
 cooking:g('The Extra Place','Mabel the Cook','willowbrook','The Welcome at Every Table','There is no silver hat. There is supper for somebody who needs it. Ghostfin suppers, love, and plenty.',[work('cook','ghostfin_supper',1200,'Cook 1,200 ghostfin suppers')],'A Supper Worth Coming Home For',[page(task('masterwork','cook_ghostfin_supper',5,'Cook 5 masterwork ghostfin suppers'),'cooking'),page(work('cook','watchman_supper',100,'Cook 100 watchman’s suppers'),'cooking'),page(work('cook','trail_lunch',100,'Cook 100 trail lunches'),'cooking')]),
 smithing:g('The True Ring','Smith Grotta','ironpeak','The Ring of Sound Steel','Astral body, legs and shield, made to belong together. I’ll know it when I see it. Speeches are not my trade.',[work('smith','astral_body',12,'Smith 12 astral bodies'),work('smith','astral_legs',12,'Smith 12 astral legs'),work('smith','astral_shield',12,'Smith 12 astral shields')],'The Set That Comes Home',[page(task('masterworkset','astral',1,'Smith a masterwork astral piece'),'smithing'),page(task('did','recipe:smelt_shared_heat',150,'Smelt 150 batches of steel on shared heat'),'smithing')]),
 crafting:g('The Hidden Stitch','Seamstress Hettie','mossbarrow','The Hand Behind the Finish','Wraithbark shields and nullite charms, dear, and I’ll be looking at the knots you tucked out of sight.',[work('craft','wraithbark_shield',80,'Craft 80 wraithbark shields'),work('craft','nullite_charm',80,'Craft 80 nullite charms')],'The Unseen Work',[page(task('masterworkskill','crafting',3,'Craft 3 masterwork pieces'),'crafting'),proof('ringset','Wear a matched ring and amulet','crafting')]),
 magic:g('The Open Page','Archivist Merrow','saltmere','Reader of the Living Spell','The Shadow Court, with a staff or wand. A spell is not understood merely because it has exploded.',[court('magic',150,'Defeat 150 Shadow Court creatures with a staff or wand')],'Words That Answer Back',[page(task('trialtop','magic',1,'Win the Examination’s fifth rank'),'magic')]),
 research:g('The Listening Room','Abbot Seren','skyreach','The Question Kept Open','Bring a question you can test, and an observation that might prove you wrong.',[page(task('study','field_notes',12,'Complete 12 Field notes studies'),'research')],'A Question for the Road',[page(task('order','research',2,'Fill 2 library orders'),'research')]),
 melee:g('The Kept Promise','Captain Hrod','ironpeak','The Blade That Brings Us Home','The Shadow Court, close up. We prefer you to return and explain what worked.',[court('melee',150,'Defeat 150 Shadow Court creatures with a melee weapon')],'No Glorious Last Stand',[page(task('trialtop','melee',1,'Win the Duelling circuit’s fifth rank'),'melee'),page(task('boss','hollowking',1,'Beat the Hollow King'),'combat')]),
 defence:g('The Standing Watch','Warden Ignis','emberfall','The Last Light on the Wall','Fight creatures your own size and come home from every one. Being afraid is sensible. Letting it decide is what we train out of you.',[page(task('fairkill','*',250,'Win 250 fights against creatures near your level'),'combat')],'The Watch That Holds',[page(task('special','*',20,'Come through 20 boss specials: answer them, brace or shrug them off'),'combat')]),
 ranged:g('The Quiet Mark','Hunter Wynn','mossbarrow','The Arrow After the Wind','The Shadow Court, from a distance. Different creatures, different habits. Show me you can read them.',[court('ranged',150,'Defeat 150 Shadow Court creatures with a ranged weapon')],'A Mark Beyond the Trees',[page(task('trialtop','ranged',1,'Win the Shooting match’s fifth rank'),'ranged'),page(task('boss','hollowking',1,'Beat the Hollow King'),'combat')]),
 hunting:g('The Trailwardens','Sergeant Orrin','willowbrook','The Patient Tracker','Polar bears and gaur. Read the ground before you charge at it. The ground has not attacked anybody yet.',[page(work('kill','polar_bear',300,'Hunt 300 polar bears'),'hunting'),page(work('kill','gaur',300,'Hunt 300 gaur'),'hunting')],'The Shape of a Trail',[page(task('prizeskill','hunting',6,'Take 6 trophy catches'),'hunting')]),
 exploration:g('The Unfinished Map','Brother Aldous','skyreach','Guest of Every Horizon','The Hollow Crown, walked and written down. There are excellent places to stop for biscuits, though.',[page(task('did','recipe:observe_hollow',300,'Make 300 observation walks at the Hollow Crown'),'exploration')],'A Map with Room Left',[page(task('prize','survey:hollow',3,'Turn up 3 remarkable finds on the Hollow survey'),'exploration'),page(task('order','exploration',2,'Fill 2 scholars’ expedition orders'),'exploration')]),
 herbalism:g('The Useful Weed','Mother Alder','gloomfen','The Remedy on the Road','Scholar’s draughts and fortune draughts. Ignore the frogs; they object to every test.',[task('brew','potion_scholar',8,'Brew 8 scholar potion batches','brewery'),task('brew','potion_fortune',8,'Brew 8 fortune potion batches','brewery')],'The Remedy and the Journey',[page(work('brew','trail_decoction',200,'Brew 200 Goodtrail decoctions'),'herbalism')]),
 enchanting:g('The Remembered Spark','The Last Herald','hollow','The Name Within the Light','Starmetal, infused at the table. I will try to start at the beginning this time.',[page(work('craft','starmetal_staff',2,'Infuse 2 starmetal staves'),'enchanting'),page(work('craft','starmetal_bow',2,'Infuse 2 starmetal bows'),'enchanting')],'A Name Worth Keeping',[page(task('enchanttop','*',1,'Raise a worn piece to its top rank'),'enchanting')]),
 carpentry:g('The Lasting Joint','Boatwright Sorrel','gloomfen','The Joint Beneath the Journey','Elder planks, sound cuts only, before we talk about boats. I had a speech. The bench says it better.',[work('carve','plank_elder',800,'Saw 800 elder planks')],'Something That Can Leave Harbour',[page(task('masterwork','saw_elder',5,'Saw 5 masterwork batches of elder planks'),'carpentry'),proof('galleon','Have a galleon on the water','sailing')]),
 sailing:g('The Safe Return','Harbourmaster Ilsa','saltmere','The Harbour Beyond the Map','A voyage is not finished when you arrive somewhere impressive. It is finished when your crew comes home.',[work('sail','worlds_edge',35,'Return from World’s Edge 35 times'),work('sail','sunken_crown',35,'Return from the Sunken Crown 35 times')],'The Far Side of Home',[page(task('prize','sail:worlds_edge',1,'Bring home a rich haul from World’s Edge'),'sailing')]),
 beastmastery:g('The Gentle Hand','Elder Wren','willowbrook','The Trust That Walks Beside You','The eclipse roc and the celestial unicorn, pet. Earn the trap, every time.',[page(task('trapspring','eclipse_roc',25,'Spring the trap on 25 eclipse rocs'),'beastmastery'),page(task('trapspring','celestial_unicorn',25,'Spring the trap on 25 celestial unicorns'),'beastmastery')],'Two Different Kinds of Trust',[page(task('train','*',24,'Finish 24 drills at the ranch'),'beastmastery'),proof('bondfull','Have a beast at a full bond','beastmastery'),page(task('pet2','second',1,'Take a second companion along'),'beastmastery')]),
 athletics:g('The Long Lap','Coach Marro','ironpeak','The Last One Still Running','The runed stations. All three. Nobody gets fitter watching.',[page(task('lap','speed:80',200,'Run 200 laps of the runed bag'),'athletics'),page(task('lap','dodge:80',200,'Run 200 laps of the runed ram'),'athletics'),page(task('lap','recovery:80',200,'Run 200 laps of the runed block'),'athletics')],'Under the Line',[page(task('parlap','speed:80',100,'Beat par 100 times on the runed bag'),'athletics'),page(task('parlap','dodge:80',100,'Beat par 100 times on the runed ram'),'athletics'),page(task('parlap','recovery:80',100,'Beat par 100 times on the runed block'),'athletics')])
};
/* the Old fighter's guild is Defence's and Health's: invited at both 99 (owner, 21 Dec 2026) */
D.MASTERY_GUILDS.defence.also=['hitpoints'];
/* Hearthkeeper Brunn's Health guild was folded in; a title already earned there is kept */
D.GUILD_RETIRED={hitpoints:{title:'The Hearth Carried Far',quest:'guild_hitpoints_specialist'}};
D.GUILD_COURT=(D.ROSTER?.hollow?.areas?.[1]?.[1])||['void_stalker','horror','threadsaint','hollow_wight','nullbloom'];
D.GUILD_SETS={astral:['smith_astral_body','smith_astral_legs','smith_astral_shield']};
D.GUILD_HYBRIDS=['honeyberry','rosehead','butterspud'];
const id=(sk,tier)=>'guild_'+sk+'_'+tier;
for(const[sk,G]of Object.entries(D.MASTERY_GUILDS)){
 if(!D.SK[sk])continue;G.skill=sk;G.init=id(sk,'welcome');G.specialist=id(sk,'specialist');
 for(const[tier,objs]of [['welcome',G.trial],['specialist',G.advanced]]){
 const q={id:id(sk,tier),town:G.town,name:tier==='welcome'?'An invitation to '+G.name:G.pursuit,giver:G.master,adv:1,req:tier==='specialist'?G.init:null,guild:sk,guildTier:tier,main:false,
 blurb:tier==='welcome'?`${G.master} wants to see your work before writing your name in the book of ${G.name}.`:`You’re in ${G.name}. This is the work its members are known for.`,say:G.offer,
 thanks:tier==='welcome'?`Welcome to ${G.name}. There’s a seat for you, and harder work when you want it.`:`You’ve earned the name “${G.title}”. ${Q.folkPersonality?.(G.master)?.thanks||'Your work will be remembered here.'}`,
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
const obj0=Q.objProg;
/* things a guild asks you to have, read from the save while the quest is open */
const SET_GEMS=['sapphire','emerald','ruby','diamond'];
const PROOF={
 ringset:()=>{const e=S().equip||{};return SET_GEMS.some(g=>e.ring==='ring_'+g&&e.amulet==='amulet_'+g);},
 galleon:()=>Q.have('boat_galleon')>0,
 bondfull:()=>Object.keys(S().pets?.owned||{}).some(id=>Q.petLevel&&Q.petLevel(id)>=10)
};
Q.guildProof=PROOF;
Q.objProg=(q,st,i)=>{const o=q.obj[i];if(o.ev==='gproof')return st&&PROOF[o.key]?.()?1:0;if(o.ev==='guildproof')return !st?0:o.key==='enchant'?Math.min(o.n,Math.max(0,...Object.entries(S().enchants||{}).filter(([item])=>Q.have(item)>0||Object.values(S().equip||{}).includes(item)).map(([,rank])=>rank))):o.key==='boat'?(['boat_skiff','boat_cog','boat_sloop','boat_caravel','boat_galleon'].some(k=>Q.have(k)>0)?1:0):0;return obj0(q,st,i);};
Q.guildState=sk=>{const g=D.MASTERY_GUILDS[sk],r=D.GUILD_RETIRED[sk];if(!g)return r&&S().q[r.quest]?.s==='done'?'specialist':'unknown';return S().q[g.specialist]?.s==='done'?'specialist':S().q[g.init]?.s==='done'?'member':invitedTo(sk)?'invited':'locked';};
Q.guildTitle=sk=>(D.MASTERY_GUILDS[sk]||D.GUILD_RETIRED[sk]||{}).title||'';
const start0=Q.startQuest,claim0=Q.claimQuest;
/* a quest taken on the rewritten tasks is marked, so an older one can be told apart (g: 2) */
Q.startQuest=qid=>{if(D.QM[qid]?.guild&&(Q.forecasting||Q.sim?.on))return false;const r=start0(qid);if(D.QM[qid]?.guild&&S().q[qid]&&!S().q[qid].g)S().q[qid].g=2;return r;};
/* a guild quest begun on the old tasks: one that was ready keeps its claim; one still open starts again on the new
   tasks, since its counts were for other work (21 Dec 2026) */
(Q.saveChecks=Q.saveChecks||[]).push(st=>{for(const[qid,x]of Object.entries(st?.q||{})){const q=D.QM[qid];if(!q?.guild||!x||x.g)continue;if(x.s==='active'){x.p=q.obj.map(()=>0);x.g=2;}}});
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
 const head=`<section class="panel guild-header"><div><span class="k">Mastery</span><h2>${mode==='guilds'?'A place among the masters':'Ranks & titles'}</h2></div><div class="tabs"><button class="tab ${mode==='guilds'?'on':''}" data-do="guildmode" data-a="guilds">Mastery guilds</button><button class="tab ${mode==='ranks'?'on':''}" data-do="guildmode" data-a="ranks">Ranks & titles</button></div></section>`;
 if(mode==='ranks')return head+mastery0();
 const keys=Object.keys(D.MASTERY_GUILDS),sk=keys.includes(UI.tab.guildSkill)?UI.tab.guildSkill:keys.find(k=>Q.guildState(k)==='invited')||keys[0];UI.tab.guildSkill=sk;
 const G=D.MASTERY_GUILDS[sk],state=Q.guildState(sk),member=['member','specialist'].includes(state),q=D.QM[member?G.specialist:G.init],status=Q.questState(q),eligible=invitedTo(sk),skName=k=>needs(k).map(x=>D.SK[x].name).join(' and ');
 const labels={locked:'Lv 99',invited:'Invitation',member:'Member',specialist:'Specialist'};
 const rows=keys.map(k=>{const g=D.MASTERY_GUILDS[k],s=Q.guildState(k);return `<button class="guild-row ${k===sk?'on':''}" data-do="guildselect" data-a="${k}" aria-pressed="${k===sk}">${Q.artImage('skill',k,32,'',D.SK[k].name)}<span><b>${esc(g.name)}</b><small>${esc(skName(k))} guild</small></span><small>${labels[s]}</small></button>`;}).join('');
 const next=state==='specialist'?`<button class="btn primary" data-do="guildwear" data-a="${sk}">${S().title==='guild:'+sk?'Title worn':'Wear “'+esc(G.title)+'”'}</button>`:eligible&&status!=='locked'?`<button class="btn primary" data-do="guildquest" data-a="${q.id}">${{new:member?'Read the specialist pursuit':'Read the invitation',active:'Continue the challenge',ready:'Return to '+esc(G.master),done:'Read your story'}[status]}</button>`:eligible?`<button class="btn" data-do="go" data-a="map">Open the map</button>`:'';
 const req=state==='locked'?`<p class="guild-gate">Guild admission: ${needs(sk).map(k=>`<b>${esc(D.SK[k].name)} 99</b> (you: ${Q.lvl(k)})`).join('; ')}</p>`:status==='locked'?`<div class="guild-gate">${Q.questBlockers(q).map(b=>`<p>${esc(b)}</p>`).join('')}</div>`:'';
 const objectives=state==='locked'?'':state==='specialist'?`<div class="guild-seal">${Q.artImage('skill',sk,64,'',D.SK[sk].name)}<div><span class="k">Specialist seal earned</span><h3>${esc(G.title)}</h3><p>${esc(G.master)} has recorded your work in the guild book.</p></div></div>`:`<div class="guild-objectives"><span class="k">${member?'Your specialist pursuit': 'Your initiation'}</span><h3>${esc(q.name)}</h3>${q.obj.map((o,i)=>`<div class="obj"><span>${esc(o.label)}</span><span class="mono" ${S().q[q.id]?`data-b="qtxt:${q.id}:${i}"`:''}>${Q.objProg(q,S().q[q.id],i)} / ${o.n}</span><span class="bar"><i ${S().q[q.id]?`data-b="qbar:${q.id}:${i}"`:''}></i></span></div>`).join('')}<p class="sm dim">${member?'Earn a personal title and specialist seal.':'Earn membership, then take on “'+esc(G.pursuit)+'”.'}</p></div>`;
 return head+`<div class="guild-layout"><nav class="panel guild-list" aria-label="Skill mastery guilds">${rows}</nav><section class="panel guild-detail"><div class="journal-kicker"><span class="k" data-tip="text:Reach level 99, finish the initiation, then the specialist pursuit. Optional stories, tracked in your quest journal.">${esc(skName(sk))} guild, ${esc(D.TOWN[G.town].name)}</span><span class="state">${labels[state]}</span></div><h2>${esc(G.name)}</h2><div class="journal-giver">${Q.folkPortrait(G.master,96)}<div><b>${esc(G.master)}</b><small>Guildmaster</small></div></div><div class="guild-reading">${state==='locked'?'':`<blockquote class="quest-voice">“${esc(G.offer)}”</blockquote>`}${req}${objectives}</div><div class="guild-actions">${next}</div></section></div>`;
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
