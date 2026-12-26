/* Local standing is derived, never spent. Old completed-project bonuses are grandfathered once. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,fmt}=Q;
Q.migrateRestoration=st=>{
 if(st.restorationVersion===1)return;
 if(st.restorationVersion!==undefined&&st.restorationVersion!==0)throw new Error('Unsupported restoration version');
 st.legacyRestoration=Object.fromEntries(Object.entries(st.projects||{}).filter(([id,done])=>done&&D.PROJECTS[id]&&!D.PROJECTS[id].relic).map(([id])=>[id,true]));
 st.restorationVersion=1;
};
/* every restored building gives its own small effect again (owner, 29 Nov 2026: "go with your picks"), alongside
   its standing and local supplies; a damaged building pauses it until repaired (systems.js) */
Q.projectBenefitActive=id=>!!S().projects[id];
/* restoring all six buildings of a town earns that town's own lasting reward (D.TOWN_RESTORED); a damaged building
   pauses it, like the building's own effect */
D.TOWN_RESTORED={
 willowbrook:{fx:{xpAll:.03},text:'XP +3% in every skill'},
 mossbarrow:{fx:{grow:.1,xp_farming:.05},text:'Crops grow 10% faster, Farming XP +5%'},
 saltmere:{fx:{speed_fishing:.05,speed_sailing:.05},text:'Fishing and Sailing 5% faster'},
 ironpeak:{fx:{speed_mining:.05,speed_smithing:.05},text:'Mining and Smithing 5% faster'},
 gloomfen:{fx:{xp_herbalism:.08,xp_magic:.05},text:'Herbalism XP +8%, Magic XP +5%'},
 emberfall:{fx:{speed_crafting:.05,xp_smithing:.05},text:'Crafting 5% faster, Smithing XP +5%'},
 skyreach:{fx:{xp_research:.08,xp_enchanting:.08},text:'Scholarship and Enchanting XP +8%'},
 hollow:{fx:{dmg:.03,dr:.03},text:'Damage +3%, damage taken −3%'}
};
Q.townSites=town=>Object.entries(D.PROJECTS||{}).filter(([,p])=>p.town===town&&!p.relic).map(([id])=>id);
Q.townRestored=town=>{const ids=Q.townSites(town);return ids.length>0&&ids.every(id=>S().projects[id]);};
Q.townRewardActive=town=>Q.townRestored(town)&&!Q.townSites(town).some(id=>(S().damaged||{})[id]);
Q.localStanding=(town=S().town)=>Object.entries(D.PROJECTS||{}).filter(([id,p])=>p.town===town&&!p.relic&&S().projects[id]).length*10;
const stock={
 well:['potion_heal'],inn:['shrimp','bread'],forge:['bar_bronze'],garden:['seed_onion','feed'],library:['feather','rune'],watchtower:['arrow_bronze'],
 market:['wool'],moss_pond:['raw_carp'],moss_tannery:['cowhide','wolf_pelt'],moss_hall:['bread','milk'],moss_windmill:['crop_wheat','bread'],moss_granary:['seed_wheat','feed'],
 jetty:['raw_herring','log_palm'],/* palm logs (owner, 26 Nov 2026): a combat-trained hero can still rebuild the smokehouse */salt_smokehouse:['herring','sardine'],salt_nets:['string'],salt_lighthouse:['rune'],salt_saltpans:['raw_mackerel'],salt_boathouse:['cloth','plank_oak'],
 hearth:['bread'],iron_smelter:['bar_iron','ore_coal'],iron_lift:['ore_iron'],iron_furstore:['frost_pelt'],iron_assay:['ore_silver'],iron_gate:['bar_steel'],
 lanterns:['rune'],fen_boardwalk:['plank_maple'],fen_herbary:['crop_goldleaf','crop_cabbage'],fen_stilthouse:['bread'],fen_eelweir:['raw_catfish'],fen_shrine:['rune'],
 cistern:['bread'],ember_kiln:['ore_obsidian'],ember_armoury:['bar_mithril'],ember_baths:['crop_onion'],ember_ward:['rune'],ember_forge:['ore_coal','bar_steel'],
 bridge:['cloth'],sky_windchimes:['ore_skyglass'],sky_terraces:['crop_sunbloom'],sky_scriptorium:['feather','rune'],sky_eyrie:['feed'],sky_bell:['gem_sapphire'],
 refuge:['bread'],hollow_camp:['cloth'],hollow_watch:['rune'],hollow_archive:['feather'],hollow_garden:['crop_moonmelon'],hollow_throne:['ore_voidstone']
};
D.LOCAL_SUPPLIES=[];
for(const town of D.TOWNS){let rank=0;for(const [id,p]of Object.entries(D.PROJECTS).filter(([,p])=>p.town===town.id&&!p.relic)){
 p.legacyReward=p.reward;const items=(stock[id]||Object.keys(p.cost).filter(k=>k!=='coins').slice(0,1)).filter(k=>D.ITEMS[k]);
 const standing=[10,10,20,20,30,30][rank++]||30;
 for(const item of items)D.LOCAL_SUPPLIES.push({id:id+':'+item,project:id,town:town.id,item,standing,price:Math.max(4,Math.ceil(D.ITEMS[item].val*(D.ITEMS[item].heal||D.ITEMS[item].drink?.heal?4:2.5))),carry:D.ITEMS[item].drink?.heal?3:D.ITEMS[item].heal?12:null});
 /* the benefit stays one line (Keep it short, 13 Dec 2026); what the building opens in the shop is its own line, shown in the
    tooltip of its Buy local supplies button */
 const list=items.map(k=>D.ITEMS[k].name).join(', ');
 p.supplies=`Standing +10. Local supplies${standing>10?` at ${standing} standing`:''}: ${list}.`;
}}
/* the reason names the actual step (27 Nov 2026 audit: cards said "Requirements unmet", which the rules ban) */
/* a town the hero has written a treatise on sells to them from any shop (Q.supplyAnywhere, js/treatises.js) */
/* or goods somebody sells once you've done their job (o.quest, js/quest_people.js) */
const supplyName=o=>o.quest?D.QM[o.quest].name:D.PROJECTS[o.project].name;
Q.localSupplyReason=o=>!o||o.town!==S().town&&!Q.supplyAnywhere(o.town)?'Visit this town first':o.quest?S().q[o.quest]?.s==='done'?'':`Finish “${supplyName(o)}”`:!S().projects[o.project]?`${D.PROJECTS[o.project].name} first`:S().damaged?.[o.project]?'Repair this building first':Q.localStanding(o.town)<o.standing?`Local standing ${Q.localStanding(o.town)}/${o.standing}`:'';
Q.localSupplyPrice=o=>Math.max(1,Math.ceil(o.price*(1-(Q.thiefLvl?Q.thiefLvl():0)*.0015)));
Q.buyLocalSupply=(key,n=1)=>{
 const o=D.LOCAL_SUPPLIES.find(o=>o.id===key);if(!o||Q.localSupplyReason(o)||!Number.isSafeInteger(n)||n<1||n>10000)return false;
 if(o.carry&&Q.have(o.item)+n>o.carry)return false;
 const cost=Q.localSupplyPrice(o)*n;if(S().coins<cost)return false;
 const before=JSON.parse(JSON.stringify(S()));S().coins-=cost;Q.give(o.item,n);S().stats.bought+=n;
 if(!Q.save()){Q.S=before;Q.fxDirty();Q.invDirty=true;return false;}Q.sfx('buy');Q.emit('shop');return true;
};
Q.projectLegacyText=id=>S().legacyRestoration?.[id]?`Kept from your earlier restoration: ${D.PROJECTS[id].legacyReward}`:'';
const tabs0=UI.shopTabs;UI.shopTabs=tab=>tabs0(tab).replace('</div>',`<button class="tab ${tab==='local'?'on':''}" data-do="shoptab" data-a="local" data-tip="text:Local standing ${Q.localStanding()}">Local supplies</button></div>`);
const shop0=UI.V.shop;
UI.V.shop=()=>{
 if(UI.shopTab!=='local')return shop0();
 const towns=[S().town,...D.TOWNS.map(t=>t.id).filter(t=>t!==S().town&&Q.supplyAnywhere(t))],asked=(D.LOCAL_SUPPLIES.find(o=>o.id===UI.localSupply)||{}).town,town=towns.includes(UI.localTown)?UI.localTown:towns.includes(asked)?asked:S().town;UI.localTown=town;
 const shut=o=>o.quest?S().q[o.quest]?.s!=='done':!S().projects[o.project],all=D.LOCAL_SUPPLIES.filter(o=>o.town===town).sort((a,b)=>shut(a)-shut(b));if(!all.length)return shop0();
 /* Only what I can buy (js/shop_upgrades.js): the one picked stays until another is */
 const toggle=UI.hideLockedToggle?UI.hideLockedToggle():'',only=toggle&&UI.shopHideLocked(),offers=only?all.filter(x=>UI.shopCan.local(x)||x.id===UI.localSupply):all;
 const from=towns.length>1?`<div class="btnrow local-from">${UI.dropdown({id:'local-town',label:'Supplies from',value:town,act:{do:'localtown',a:''},options:towns.map(t=>({value:t,label:D.TOWN[t].name}))})}</div>`:'';
 const stock=cards=>`<div class="visual-shop"><section class="panel shop-stock local-stock"><div class="phead"><h2>${esc(D.TOWN[town].name)} supplies</h2><small>Standing ${Q.localStanding(town)}</small></div>${UI.shopTabs('local')}${from}${toggle}<div class="illustrated-choices">${cards}</div></section><section class="panel shop-task">`;
 if(!offers.length)return stock(UI.shopAllHidden())+'<h2>Nothing you can buy yet</h2></section></div>';
 const o=offers.find(o=>o.id===UI.localSupply)||offers[0];if(only)UI.localSupply=o.id;
 const it=D.ITEMS[o.item],why=Q.localSupplyReason(o),n=[1,5,10].includes(UI.localQty)?UI.localQty:1,cost=Q.localSupplyPrice(o)*n,carry=o.carry&&Q.have(o.item)+n>o.carry,available=!why&&!carry&&S().coins>=cost;
 /* kept short (owner, 6 Dec 2026): only what is still missing, said once; the buy button no longer repeats it */
 const needs=o.quest?(S().q[o.quest]?.s==='done'?[]:[esc(`Finish “${supplyName(o)}”`)]):[S().projects[o.project]?'':esc(D.PROJECTS[o.project].name),S().damaged?.[o.project]?esc(D.PROJECTS[o.project].name)+' needs repair':'',Q.localStanding(town)<o.standing?`Standing ${Q.localStanding(town)} / ${o.standing}`:''].filter(Boolean);
 return `${stock(offers.map(x=>`<button class="illustrated-card ${x.id===o.id?'selected':''}" data-do="localpick" data-a="${x.id}" aria-pressed="${x.id===o.id}"><span class="choice-art">${Q.itemIco(D.ITEMS[x.item])}</span><b>${esc(D.ITEMS[x.item].name)}</b><span class="choice-state" data-tip="text:${x.quest?`From ${esc(x.who)}, for finishing “${esc(supplyName(x))}”`:`${esc(supplyName(x))}, ${x.standing} standing`}">${esc(Q.localSupplyReason(x)||'Available for '+fmt(Q.localSupplyPrice(x))+' coins')}</span></button>`).join(''))}<h2>${esc(it.name)}</h2><div class="local-picture">${Q.itemIco(it)}</div>${needs.length?`<p class="warn">${needs.join('<br>')}</p>`:''}${o.quest?(S().q[o.quest]?.s==='done'?`<p>From ${esc(o.who)}.</p>`:`<button class="btn" data-do="openquest" data-a="${o.quest}">Open quest</button>`):!S().projects[o.project]||S().damaged?.[o.project]?`<button class="btn" data-do="openproject" data-a="${o.project}">Open building</button>`:''}${o.carry?`<p>Carry up to ${o.carry}.</p>`:''}<div class="btnrow">${[1,5,10].map(v=>`<button class="btn ${n===v?'on':''}" data-do="localqty" data-a="${v}">${v}</button>`).join('')}</div><button class="btn primary" data-do="localbuy" data-a="${o.id}" data-b="${n}" ${available?'':'disabled'}>${!why&&carry?'Food reserve full':`Buy ${n} for ${fmt(cost)} coins`}</button>${Q.have(o.item)?`<small>${Q.have(o.item)} held</small>`:''}</section></div>`;
};
Object.assign(UI.DO,{localtown:(_,t)=>{UI.localTown=t;UI.localSupply=null;UI.render(false);},localpick:id=>{UI.localSupply=id;UI.render(false);},localqty:n=>{UI.localQty=+n;UI.render(false);},localbuy:(id,n)=>{const ok=Q.buyLocalSupply(id,+n);if(!ok&&Q.saveHealth)Q.toast(Q.saveHealth,true);UI.render(false);},projectshop:id=>{const o=D.LOCAL_SUPPLIES.find(o=>o.project===id);if(o){UI.shopTab='local';UI.localSupply=o.id;UI.localTown=o.town;Q.go('shop');}}});
const projects0=UI.projectsPanel;UI.projectsPanel=()=>{
 const h=projects0(),id=UI.tab.projectChoice,p=D.PROJECTS[id];if(!p||p.relic)return h;
 /* only once the building is restored and sells something: the one action, no repeated standing or benefit text */
 if(!S().projects[id]||!D.LOCAL_SUPPLIES.some(o=>o.project===id))return h;
 const line=`<div class="local-project-payoff"><button class="btn sm" data-do="projectshop" data-a="${id}"${p.supplies?` data-tip="text:${esc(p.supplies)}"`:''}>Buy local supplies</button></div>`;
 return h.replace('<div class="project-detail">','<div class="project-detail">'+line);
};
})();
