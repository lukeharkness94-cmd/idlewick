/* Material-backed shop upgrades; acquired tools are permanent and never offered twice. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,ico}=Q;
const metal=[{}, {ore_iron:25},{ore_iron:25,ore_coal:10},{ore_mithril:25},{ore_adamant:25},{ore_runite:25},{ore_astralite:25}];
Q.migrateToolUpgrades=st=>{st.toolUpgrades=st.toolUpgrades||{};for(const id of new Set([...Object.keys(st.bank),...Object.keys(st.inv)])){const n=(st.bank[id]||0)+(st.inv[id]||0),it=D.ITEMS[id];if(n>0&&it?.toolSkill&&it.tier)for(const t of D.TOOL_ORDER.filter(t=>t<=it.tier))st.toolUpgrades['tool_'+Q.toolKey(it.toolSkill)+'_'+t]=true;}return st;};
Q.toolUpgradeOwned=id=>{const it=D.ITEMS[id];return !!(S().toolUpgrades?.[id]||Q.have(id)>0||(it?.toolSkill&&Q.toolTier(it.toolSkill)>=it.tier));};
const give0=Q.give,tier0=Q.toolTier;
Q.give=(id,n=1)=>{const r=give0(id,n),it=D.ITEMS[id];if(n>0&&it?.toolSkill&&it.tier){S().toolUpgrades=S().toolUpgrades||{};for(const t of D.TOOL_ORDER.filter(t=>t<=it.tier))S().toolUpgrades['tool_'+Q.toolKey(it.toolSkill)+'_'+t]=true;}return r;};
Q.toolTier=sk=>{const k=Q.toolKey(sk);for(const t of [...D.TOOL_ORDER].reverse())if(S().toolUpgrades?.['tool_'+k+'_'+t])return Math.max(t,tier0(sk));return tier0(sk);};
Q.shopMaterialCost=id=>{const it=D.ITEMS[id];if(!it)return {};if(it.toolSkill)return {...D.TOOL_COSTS[id]};/* every tier needs its own metal (owner, 22 Nov); the Withy Green shop sells copper ore, so the first pickaxe and Mining can still start */if(it.slot==='weapon'&&!it.rare){const r=Object.values(D.RECIPES).find(r=>r.out[id]);return r?{...r.in}:{};}return it.type==='gear'&&Number.isInteger(it.tier)&&it.tier>0?{...metal[it.tier]}:{};};
Q.toolShopRegion=id=>D.TOWNS.find(t=>(D.SHOPS[t.id]||[]).includes(id))?.id;
/* a tool tier needs the tier below it (owner, 11 Dec 2026: "need the previous upgrade to buy the next") */
Q.toolPrevTier=id=>{const it=D.ITEMS[id];if(!it?.toolSkill||!it.tier)return null;const k=Q.toolKey(it.toolSkill),i=D.TOOL_ORDER.indexOf(it.tier);for(let j=i-1;j>=0;j--){const p='tool_'+k+'_'+D.TOOL_ORDER[j];if(D.ITEMS[p])return p;}return null;};
Q.shopUpgradeState=id=>{
 const it=D.ITEMS[id],prev=it?.type==='tool'?Q.toolPrevTier(id):null,prevOwned=!prev||Q.toolUpgradeOwned(prev),cost=Q.shopMaterialCost(id),region=Q.toolShopRegion(id),owned=it?.type==='tool'&&Q.toolUpgradeOwned(id),lock=Q.lockedSkillFor(id)||(it?.toolSkill&&!Q.skillUnlocked(it.toolSkill)?it.toolSkill:null),reachable=!region||Q.townUnlocked(region),materials=Object.entries(cost).every(([k,n])=>Q.have(k)>=n),gold=S().coins>=Q.buyPrice(id);
 return {cost,region,owned,materials,gold,reachable,lock,prev,prevOwned,ready:!!it&&!owned&&!lock&&reachable&&prevOwned&&materials&&gold};
};
/* the first thing between the hero and a tool, said once beside its Buy button (Pass 4) */
UI.toolShortfall=(id,st=Q.shopUpgradeState(id))=>{const low=n=>n.charAt(0).toLowerCase()+n.slice(1);
 if(!st.prevOwned)return 'Get the '+low(D.ITEMS[st.prev].name)+' first';if(st.lock)return 'Learn '+D.SK[st.lock].name+' first';if(!st.reachable)return 'Reach '+D.TOWN[st.region].name+' first';
 const m=Object.entries(st.cost).find(([k,n])=>Q.have(k)<n);if(m){const n=m[1]-Q.have(m[0]),nm=low(D.ITEMS[m[0]].name);return 'Needs '+Q.fmt(n)+' more '+(n===1?nm.replace(/(log|plank)s$/,'$1'):nm);}
 if(!st.gold)return 'Needs '+Q.fmt(Q.buyPrice(id)-S().coins)+' more coins';return '';};
Q.shopMaterialsAffordable=(id,qty=1)=>Number.isSafeInteger(qty)&&qty>0&&Object.entries(Q.shopMaterialCost(id)).every(([k,n])=>Q.have(k)>=n*qty);
const buy0=Q.buy;
Q.buy=(id,qty=1)=>{
 const it=D.ITEMS[id];if(!it||!Number.isSafeInteger(qty)||qty<1)return false;
 const cost=Q.shopMaterialCost(id),tool=it.type==='tool'&&it.toolSkill;
 if(!tool&&!Object.keys(cost).length)return buy0(id,qty);
 const state=Q.shopUpgradeState(id);if(tool&&state.owned)return Q.toast('You already have that tool.',true),false;
 if(state.lock)return Q.toast('Learn '+D.SK[state.lock].name+' first',true),false;
 if(tool&&!state.reachable)return Q.toast('Reach '+D.TOWN[state.region].name+' first',true),false;
 if(tool&&!state.prevOwned)return Q.toast('Get the '+D.ITEMS[state.prev].name+' first',true),false;
 const count=tool?1:qty,coins=Q.buyPrice(id)*count;if(S().coins<coins||Object.entries(cost).some(([k,n])=>Q.have(k)<n*count))return Q.toast('More coins or materials needed',true),false;
 const before=JSON.parse(JSON.stringify(S()));S().coins-=coins;for(const[k,n]of Object.entries(cost))Q.take(k,n*count);Q.give(id,count);S().stats.bought+=count;if(tool)S().stats.tools++;
 if(!Q.save()){Q.S=before;Q.xpAliases(Q.S);Q.fxDirty();return false;}Q.sfx('buy');Q.achDirty=true;Q.emit('shop');return true;
};
const families=D.TOOLS.map(([key,sk,ic,label])=>({key,sk,ic,label:D.SK[sk].name,ids:D.TOOL_ORDER.map(t=>'tool_'+key+'_'+t)}));
const targets0=Q.actionTargets;
if(targets0)Q.actionTargets=page=>page==='shop'?families.flatMap(f=>f.ids.filter(id=>Q.shopUpgradeState(id).ready).map(id=>({page:'shop',kind:'tool',family:f.key,id}))):targets0(page);
const selectReadyTool=family=>{const f=families.find(f=>f.key===family),id=f?.ids.find(id=>Q.shopUpgradeState(id).ready);if(id)UI.shopSelected.buy=id;return id;};
const readyCount=ids=>ids.filter(id=>Q.shopUpgradeState(id).ready).length;
const cue=ready=>ready?`<span class="notice-badge upgrade-cue ready" aria-label="${ready} upgrades ready" data-tip="text:${ready} upgrades ready: coins and materials available">${ready}</span>`:'';
UI.shopCategory=UI.shopCategory||'tools';UI.shopToolFamily='axe';
/* Equipment, Food and Supplies (owner, 11 Dec 2026: categories down the left) */
UI.shopCatOf=id=>{const it=D.ITEMS[id];return !it?null:it.type==='tool'?'tools':it.slot||it.type==='ammo'?'equipment':it.type==='food'?'food':'supplies';};
UI.shopCatalogFilter=id=>{const c=UI.shopCatOf(id);return c===UI.shopCategory&&(c!=='supplies'||!UI.shopSupplyFilter||UI.shopSupplyFilter(id));};
UI.shopCardCost=id=>UI.money(Q.buyPrice(id))+`<span class="shop-mat-price">${Object.entries(Q.shopMaterialCost(id)).map(([k,n])=>`<span>${Q.itemDiscovered(k)?Q.itemIco(D.ITEMS[k]):ico('lock')}<b>${n}</b></span>`).join('')}</span>`;
UI.shopUpgradeCost=cost=>`<div class="shop-upgrade-cost" role="group" aria-label="Upgrade cost">${UI.needTiles(cost)}</div>`;
const tabs0=UI.shopTabs;
UI.shopTabs=tab=>tabs0(tab)+`<nav class="shop-categories" aria-label="Shop categories">${[['tools','Skill upgrades','mining'],['equipment','Equipment','shield'],['supplies','Supplies','bag']].map(([id,label,ic])=>`<button class="btn ${tab==='buy'&&UI.shopCategory===id?'on':''}" data-do="shopcategory" data-a="${id}">${ico(ic)}<span>${label==='Skill upgrades'?'<span class="sc-long">Skill upgrades</span><span class="sc-short">Upgrades</span>':label}</span>${id==='tools'?cue(readyCount(families.flatMap(f=>f.ids))+(UI.shopUpgradeExtraCount?.()||0)):''}</button>`).join('')}</nav>`;
UI.shopSkillExtraNav=()=>[];
/* every skill, in the rail's order, whatever the shelf's switches say (owner, 4 Dec: "skill upgrades should show all skills
   in order they are on the left bar"); a skill not learned yet shows its lock and sells nothing */
const railOrder=()=>{const ids=['melee','ranged','magic',...(UI.skillDockOrder?UI.skillDockOrder().map(s=>s.id).filter(id=>id!=='magic'):[])];return id=>{const i=ids.indexOf(id);return i<0?999:i;};};
/* Defence and Health are attributes trained by every fight (owner, 4 Dec): no rail row, so no shelf either */
UI.shelfSkill=sk=>sk!=='defence'&&sk!=='hitpoints';
const familyNav=()=>{
 const at=railOrder(),skills=[...families.map(f=>({...f, action:'toolfamily', ready:readyCount(f.ids)})),...UI.shopSkillExtraNav()].filter(f=>UI.shelfSkill(f.sk)).sort((a,b)=>at(a.sk)-at(b.sk));
 /* one dropdown in rail order instead of a wall of seventeen buttons, and first a Ready now shelf: every next upgrade
    you can afford, bought in one click (check-in plan, 7 Dec 2026; big spends still hold to confirm) */
 const cur=skills.find(f=>f.key===(UI.skillCommissionSelected||UI.shopToolFamily))||skills[0];
 const opts=skills.map(f=>({value:f.key,label:f.label,icon:Q.skillUnlocked(f.sk)?UI.activityIcon(f.sk):ico('lock'),note:!Q.skillUnlocked(f.sk)?'Not learned yet':f.ready?f.ready+' ready':''}));
 void at;const READY_CAP=0; /* a shelf, not a wall: the first six in rail order, the rest counted */
 const readyNow=[...families.map(f=>{const id=f.ids.find(id=>!Q.toolUpgradeOwned(id));return id&&UI.shelfSkill(f.sk)&&Q.shopUpgradeState(id).ready?{sk:f.sk,html:`<button class="btn primary sm shop-ready-buy" data-do="buyupgrade" data-a="${id}" data-tip="item:${id}">${Q.itemIco(D.ITEMS[id])}<span>${esc(D.ITEMS[id].name)}</span>${UI.money(Q.buyPrice(id))}</button>`}:null;}),
  ...UI.shopSkillExtraNav().filter(f=>f.ready&&UI.shelfSkill(f.sk)).map(f=>{const st=Q.skillCommission(f.sk);return {sk:f.sk,html:`<button class="btn primary sm shop-ready-buy" data-do="buycommission" data-a="${f.sk}" data-tip="text:${esc(D.SKILL_COMMISSIONS[f.sk].name)} ${st.next}: ${esc(f.label)} XP +${3*st.next}%">${UI.activityIcon(f.sk)}<span>${esc(D.SKILL_COMMISSIONS[f.sk].name)} ${st.next}</span>${UI.money(st.cost.coins)}</button>`};})].filter(Boolean).sort((a,b)=>at(a.sk)-at(b.sk));
 /* no one-click strip (owner, 11 Dec 2026: "I don't like the fact you can instantly buy ... I want people to be able to visit
    every page in the shop"): every upgrade is bought from its own page, whose button is gold when you can buy it */
 return `<div class="shop-skill-browser"><nav id="shop-skill-families" class="tool-families shop-skill-pick" aria-label="Skill upgrades">${UI.dropdown({id:'shopskill',label:'Skill',value:cur&&cur.key,options:opts,act:{do:'shopskillpick',a:''}})}</nav></div>`;
};
/* acquired upgrades leave the shelf unless asked for (owner, 4 Dec: "have a tick 'show items already unlocked'") */
UI.DO.shopskillpick=(a,key)=>{const f=families.find(f=>f.key===key),sk=f?f.sk:key;if(!Q.skillUnlocked(sk))return Q.toast('Learn '+D.SK[sk].name+' first',true);UI.skillCommissionRank=null;if(f)UI.DO.toolfamily(key);else UI.DO.skillcommission(key);};
/* bought upgrades leave the shelf (owner, 11 Dec 2026: "bought upgrades no longer show"), and one switch, off by default,
   hides what can't be bought yet ("option to hide unbuyable") */
UI.showOwned=()=>false;
UI.shopHideLocked=()=>!!Q.S.settings.shopHideLocked;
UI.SHOP_TIERS_SHOWN=3;
UI.hideLockedToggle=()=>{const on=UI.shopHideLocked();return `<button class="filter-toggle shop-hide-locked ${on?'on':''}" role="switch" aria-checked="${on}" data-do="shophidelocked"><span class="ft-track" aria-hidden="true"><span class="ft-knob"></span></span><span>Only what I can buy</span></button>`;};
/* what "can buy" means on each shelf, for one of the thing */
UI.shopCan={buy:id=>!Q.shopBuyLock(id)&&Q.buyMax(id)>0,local:o=>!!o&&!Q.localSupplyReason(o)&&S().coins>=Q.localSupplyPrice(o)&&!(o.carry&&Q.have(o.item)>=o.carry),rare:c=>!!c&&!c.locked&&!c.owned&&S().coins>=c.price};
UI.shopAllHidden=()=>UI.emptyState('shelf','It’s all hidden at the moment.','Turn off Only what I can buy to see it.','sm');
/* switching it on lets go of a pick that can't be bought, which would otherwise stay on its shelf */
UI.DO.shophidelocked=()=>{Q.S.settings.shopHideLocked=!UI.shopHideLocked();if(UI.shopHideLocked()){UI.shopPinned=null;const b=UI.shopSelected.buy;if(b&&!UI.shopCan.buy(b))UI.shopSelected.buy=null;if(UI.localSupply&&!UI.shopCan.local((D.LOCAL_SUPPLIES||[]).find(o=>o.id===UI.localSupply)))UI.localSupply=null;UI.rareFresh=true;}Q.save&&Q.save();UI.render(false);document.querySelector('[data-do="shophidelocked"]')?.focus({preventScroll:true});};
/* why the next tier can't be bought yet, in a few words */
UI.toolStateText=(id,st)=>st.ready?'Ready to buy':!st.prevOwned?'Needs '+D.ITEMS[st.prev].name:st.lock?'Learn '+D.SK[st.lock].name:!st.reachable?'Reach '+D.TOWN[st.region].name:!st.gold&&!st.materials?'Needs coins and materials':!st.gold?'Needs coins':'Needs materials';
UI.ownedToggle=n=>n?`<button class="filter-toggle ${UI.showOwned()?'on':''}" role="switch" aria-checked="${UI.showOwned()}" data-do="shopshowowned"><span class="ft-track" aria-hidden="true"><span class="ft-knob"></span></span><span>Show owned</span><b>${UI.showOwned()?'On':'Off'}</b></button>`:'';
const shopHeader=()=>{const t=document.createElement('template');t.innerHTML=UI.shopTabs(UI.shopTab);const categories=t.content.querySelector('.shop-categories');const primary=categories?.outerHTML||'';categories?.remove();return `<section class="panel shop-upgrade-header"><div class="phead"><h2>Shop</h2><small>${esc(D.TOWN[S().town].name)}</small>${UI.marketTag?UI.marketTag():''}${UI.festivalTag?UI.festivalTag():''}</div>${primary}<div class="shop-shelf-actions">${t.innerHTML}</div></section>`;};
UI.shopHeader=shopHeader;
// One scaffold for every shelf: navigation never sits inside a changing item panel.
const stableShop=raw=>{
 const tmp=document.createElement('template');tmp.innerHTML=raw;
 const workspace=tmp.content.querySelector('.visual-shop'),stock=workspace?.querySelector('.shop-stock'),task=workspace?.querySelector('.shop-task');if(!workspace||!stock||!task)return shopHeader()+raw;
 for(const e of stock.querySelectorAll(':scope > .phead,:scope > .tabs,:scope > .shop-categories'))e.remove();
 if(UI.shopTab==='buy'&&UI.shopCategory==='tools'){const nav=document.createElement('template');nav.innerHTML=familyNav();stock.prepend(nav.content);}
 const controls=task.querySelector('.shop-controls')||task.querySelector('[data-do="localqty"]')?.parentElement;
 let actions=task.querySelector('.shop-action');const local=task.querySelector('[data-do="localbuy"]');
 if(!actions&&local){actions=document.createElement('div');actions.className='shop-action';actions.append(local);}
 const inline=!actions&&task.querySelector('.inline-buy');if(inline){actions=document.createElement('div');actions.className='shop-action';actions.append(inline);}
 if(controls)controls.remove();if(actions)actions.remove();
 const body=document.createElement('div');body.className='shop-detail-body';body.append(...task.childNodes);
 const footer=document.createElement('div');footer.className='shop-detail-actions';
 const qty=document.createElement('div');qty.className='shop-quantity-slot';if(controls)qty.append(controls);else qty.innerHTML=actions||UI.shopTab==='buy'&&UI.shopCategory==='tools'?'':'<span class="sm">Choose an item from this shelf.</span>';
 footer.append(qty);if(actions)footer.append(actions);task.append(body,footer);
 return shopHeader()+tmp.innerHTML;
};
const shop0=UI.V.shop;
UI.V.shop=()=>{
 if(UI.routeShopItem&&D.ITEMS[UI.routeShopItem]){const it=D.ITEMS[UI.routeShopItem];UI.shopCategory=UI.shopCatOf(UI.routeShopItem);if(it.toolSkill)UI.shopToolFamily=Q.toolKey(it.toolSkill);if(it.type==='tool')UI.shopPinned=UI.routeShopItem;UI.shopReveal=UI.routeShopItem;UI.routeShopItem=null;}
 if(UI.shopTab!=='buy'||UI.shopCategory!=='tools')return stableShop(shop0());
 /* every tier stays on the shelf; the "Available only" switch (like Ready to make) hides tiers that need a region or skill you don't have yet */
 const F=families.find(f=>f.key===UI.shopToolFamily)||families[0],open=id=>Q.shopUpgradeState(id).ready,/* 27 Nov 2026 audit: owned tiers stay on the shelf marked Owned (they used to vanish, so a purchase moved the
    selection onto the next tier under a "Bought" label); a route to a tool keeps that tool on the shelf even with
    Available only on, until the player picks another card or flips the switch */
 owned=Q.toolUpgradeOwned,all=F.ids.filter(id=>D.ITEMS[id]&&!owned(id)),had=F.ids.filter(owned),ids0=UI.shopHideLocked()?all.filter(id=>open(id)||id===UI.shopPinned):all,
 /* the next three tiers, then "+ N more as you grow" (owner, 19 Dec 2026, polish sweep: a new hero saw every axe up to
    Runic); a tier you were sent to or picked stays listed */
 grow=!(UI.shopToolMore||{})[F.key],cut=grow?ids0.slice(0,UI.SHOP_TIERS_SHOWN):ids0,keep=[UI.shopPinned,UI.shopSelected.buy].filter(id=>id&&ids0.includes(id)&&!cut.includes(id)),
 ids=ids0.filter(id=>cut.includes(id)||keep.includes(id)),moreN=ids0.length-ids.length,
 selected=ids.includes(UI.shopSelected.buy)?UI.shopSelected.buy:ids[0];UI.shopSelected.buy=selected;
 const moreBtn=moreN>0||!grow&&ids0.length>UI.SHOP_TIERS_SHOWN?`<button class="btn sm locked-more shop-grow" data-do="shoptoolmore" data-a="${F.key}">${grow?`+ ${moreN} more as you grow`:'Show fewer'}</button>`:'';
 const detail=selected&&owned(selected)?(()=>{const it=D.ITEMS[selected];return `<div class="phead"><h2>${esc(it.name)}</h2></div>${UI.shopPreview(selected)}<p class="upgrade-purpose">${esc(it.purpose||'')}</p><p class="ok">✓ Owned. ${Q.toolTier(it.toolSkill)>it.tier?'A better tier has replaced it.':'This is the tool you work with now.'}</p><div class="shop-action"><button class="btn primary" disabled>Owned</button></div>`;})():selected?(()=>{const it=D.ITEMS[selected],state=Q.shopUpgradeState(selected);return `<div class="phead"><h2>${esc(it.name)}</h2></div>${UI.shopPreview(selected)}${UI.shopUpgradeCost({coins:Q.buyPrice(selected),...state.cost})}<p class="upgrade-purpose">${esc(it.purpose||'')}</p><div class="shop-action">${state.ready?'':`<span class="shop-short">${esc(UI.toolShortfall(selected,state))}</span>`}<button class="btn primary" data-do="buyupgrade" data-a="${selected}" ${state.ready?'':'disabled'}>Buy ${esc(it.name.charAt(0).toLowerCase()+it.name.slice(1))}</button></div>`;})():all.length?'<h2>Nothing you can buy yet</h2>':'<h2>Every upgrade bought</h2><p>Your best tool is already in use.</p>';
 const toggle=all.length?UI.hideLockedToggle():'';
 return stableShop(`<div class="visual-shop shop-tools"><section class="panel shop-stock">${all.length||had.length?toggle:''}<div class="illustrated-choices">${ids.map(id=>{const it=D.ITEMS[id],state=Q.shopUpgradeState(id),have=owned(id);return `<button class="illustrated-card ${id===selected?'selected':''} ${have?'owned':''} ${state.ready?'can-buy':''}" data-tool="${id}" data-do="shopselect" data-a="${id}" aria-pressed="${id===selected}"><span class="choice-art">${Q.itemIco(it)}</span><b>${esc(it.name)}</b><small>${+(D.TOOL_SPEED[it.tier]*100).toFixed(1)}% faster</small><span class="stock-price">${have?'':UI.shopCardCost(id)}</span><span class="choice-state ${state.ready?'ok':''}">${UI.toolStateText(id,state)}</span></button>`;}).join('')+moreBtn||(all.length?UI.emptyState('shelf','It’s all hidden at the moment.','Turn off Only what I can buy to see it.','sm'):UI.emptyState('shelf','Every hook on this shelf is empty.','You’ve bought every upgrade here.','sm'))}</div></section><section class="panel shop-task">${detail}</section></div>`);
};
/* "Available only" per shelf family (Part C Task 23): ON by default until the hero owns something from that family, then
   whatever the player last chose; the choice is kept in settings.availOnly, so it lasts between sessions. */
/* every tier stays on the shelf (owner, 11 Dec 2026: "visit every page in the shop"); the old Available only switch is gone */
UI.availOnly=()=>false;
UI.setAvailOnly=(fam,on)=>{(Q.S.settings.availOnly=Q.S.settings.availOnly||{})[fam]=!!on;Q.save&&Q.save();};
Object.assign(UI.DO,{
 shopcategory:id=>{if(!['tools','equipment','food','supplies'].includes(id))return;UI.shopTab='buy';UI.shopCategory=id;UI.shopSelected.buy=null;if(id==='tools'){const f=families.find(f=>f.ids.some(id=>Q.shopUpgradeState(id).ready));if(f){UI.shopToolFamily=f.key;selectReadyTool(f.key);}else{const skill=UI.shopSkillExtraNav().find(f=>f.ready);if(skill)return UI.DO.skillcommission(skill.key);}}UI.render(false);},
 shopshowowned:()=>{Q.S.settings.showOwned=!Q.S.settings.showOwned;Q.save&&Q.save();UI.render(false);document.querySelector('[data-do="shopshowowned"]')?.focus({preventScroll:true});},
 shopavailonly:(fam,now)=>{UI.shopPinned=null;if(fam){UI.setAvailOnly(fam,now!=="1");}else UI.shopAvailableOnly=!UI.shopAvailableOnly;UI.render(false);},
 shoptoolmore:fam=>{(UI.shopToolMore=UI.shopToolMore||{})[fam]=!(UI.shopToolMore||{})[fam];UI.render(false);document.querySelector('[data-do="shoptoolmore"]')?.focus({preventScroll:true});},
 toolfamily:id=>{if(!families.some(f=>f.key===id))return;UI.shopTab='buy';UI.shopCategory='tools';UI.shopToolFamily=id;selectReadyTool(id);UI.render(false);},
 toolshop:id=>{const it=D.ITEMS[id];UI.shopTab='buy';UI.shopCategory='tools';UI.shopToolFamily=Q.toolKey(it?.toolSkill)||'axe';UI.shopSelected.buy=id;if(UI.view==='shop')UI.render(false);else Q.go('shop');},
 buyupgrade:id=>{if(!Q.buy(id,1)&&Q.saveHealth)Q.toast(Q.saveHealth,true);UI.renderHud();UI.renderRail();UI.render(false);}
});
let stockSignature='';Q.on('ui',()=>{if(UI.view!=='shop'||UI.shopTab!=='buy')return;const sig=JSON.stringify([S().coins,S().inv,S().bank,S().toolUpgrades,D.TOOLS.map(t=>Q.skillUnlocked(t[1])),Object.keys(S().towns)]);if(sig===stockSignature)return;stockSignature=sig;UI.refresh?.();});
})();
