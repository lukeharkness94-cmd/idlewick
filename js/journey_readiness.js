/* Concrete preparation and consumable routes. No automatic purchases, starts or goal changes. */
(() => {
const Q=window.DQ,D=Q.data,U=Q.ui,S=()=>Q.S;
Q.purchasePlan=(ids,qty=1)=>{
 const cost={coins:0};for(const id of ids){cost.coins+=Q.buyPrice(id)*qty;for(const[k,n]of Object.entries(Q.shopMaterialCost(id)))cost[k]=(cost[k]||0)+n*qty;}
 const missing=Object.entries(cost).filter(([id,n])=>(id==='coins'?S().coins:Q.have(id))<n).map(([id,n])=>({id,need:n,have:id==='coins'?S().coins:Q.have(id)}));
 return {cost,missing,ready:!missing.length};
};
const prep=Q.prepAdvice;
Q.prepAdvice=(...args)=>{
 const rows=prep(...args).map(row=>{if(!row.items?.length)return row;const plan=Q.purchasePlan(row.items),material=plan.missing.find(x=>x.id!=='coins');
  if(material){const can=plan.missing.filter(x=>x.id!=='coins').every(x=>{const src=Q.sourceOf(x.id);return src&&(!src.skill||Q.skillUnlocked(src.skill)&&Q.lvl(src.skill)>=(src.lvl||1))&&(!src.town||Q.townUnlocked(src.town))&&(src.kind!=='shop'||S().coins>=Q.buyPrice(x.id)*(x.need-x.have));});
   return {...row,title:((Q.findVerb&&Q.findVerb(material.id))||'Find')+' '+D.ITEMS[material.id].name.toLowerCase()+' for the '+D.ITEMS[row.items[0]].name.toLowerCase(),text:plan.missing.map(x=>(x.id==='coins'?'Coins':D.ITEMS[x.id].name)+': '+Q.fmt(x.have)+' / '+Q.fmt(x.need)).join(', ')+'. The shop wants materials for it as well as coins.',action:'route',a:material.id,preparing:true,actionable:can,afford:false,purchase:plan};
  }
  return {...row,afford:plan.ready,purchase:plan,text:row.text.replace(/You have [\d,]+ coins, enough for all of it\./,'You have the coins and materials for this purchase.')};
 });
 // A counter already in your pack or a usable ability takes priority over a blocked shopping recommendation.
 return [...rows.filter(x=>!x.preparing),...rows.filter(x=>x.preparing)];
};
const regional=Q.regionNext;
Q.regionNext=()=>{
 const ready=D.QUESTS.find(q=>!q.guild&&q.obj.some(o=>o.ev==='boss')&&Q.questState(q)==='ready');
 if(ready)return {title:'Claim your reward',detail:ready.giver+' is waiting to thank you.',action:'qclaim',a:ready.id};
 const boss=Q.regionBoss();if(!boss||S().town!==boss.town)return regional();
 if(Q.combatLvl()<boss.boss.req){
  const owned=Q.prepAdvice(boss.id).find(x=>x.action==='equip'&&(x.key.startsWith('equip:')||x.key==='upgrade')&&(D.ITEMS[x.a]?.slot!=='weapon'||D.ITEMS[x.a]?.style===Q.weaponStyle()));
  if(owned)return {title:owned.title,detail:owned.text+' Use the gear you have before more training.',action:'equip',a:owned.a};
 }
 let quest=D.QUESTS.find(q=>!q.guild&&q.obj.some(o=>o.ev==='boss'&&o.key===boss.id));
 const seen=new Set();while(quest?.req&&S().q[quest.req]?.s!=='done'&&!seen.has(quest.id)){seen.add(quest.id);quest=D.QM[quest.req];}
 if(!quest||quest.obj.some(o=>o.ev==='boss'&&o.key===boss.id))return regional();
 const state=Q.questState(quest);
 if(state==='new')return {title:'Accept “'+quest.name+'”',detail:quest.giver+' needs your help before the '+(boss.boss.short||boss.name)+' hunt.',action:'qstart',a:quest.id};
 if(state==='ready')return {title:'Claim “'+quest.name+'”',detail:quest.giver+' has your reward.',action:'qclaim',a:quest.id};
 if(state==='active'){
  const obj=quest.obj.find((o,i)=>Q.objProg(quest,S().q[quest.id],i)<o.n);
  if(obj?.ev==='kill'&&D.MON[obj.key]&&!D.MON[obj.key].boss){const food=Q.foodStep?.('Prepare food for “'+quest.name+'”.');if(food)return food;
   return {title:obj.label,detail:quest.giver+', '+Q.objProg(quest,S().q[quest.id],quest.obj.indexOf(obj))+' / '+obj.n+'. This helps open the regional boss quest.',action:'huntquest',a:obj.key};}
  return {title:'Continue “'+quest.name+'”',detail:obj?.label||'Check your next objective.',action:'questcontinue',a:quest.id};
 }
 const need=Q.questPreparation(quest)[0];
 if(need)return {title:'Prepare '+D.SK[need.sk].name+' for “'+quest.name+'”',detail:Q.skillUnlocked(need.sk)?D.SK[need.sk].name+' '+Q.lvl(need.sk)+' / '+need.lvl+'. This preparation opens the next story objective.':Q.unlockHow(need.sk),action:'go',a:D.SK[need.sk].page};
 return regional();
};
U.DO.journeysupply=(id,qty)=>{
 if(!D.ITEMS[id])return;U.skillCommissionSelected=null;U.shopTab='buy';U.shopCategory=D.ITEMS[id].slot==='ammo'?'equipment':'supplies';U.shopSupplyFilter=null;U.shopQty=[1,10,100].includes(+qty)?+qty:1;U.shopSelected.buy=id;U.routeShopItem=id;U.shopSeedsOnly=false;U.returnTo={page:'overview',label:'Home'};Q.go('shop');
};
})();
