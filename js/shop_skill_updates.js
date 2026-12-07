/* Earned loot recovery and skill-specific workshop commissions. Existing tools keep their ladder. */
(() => {
const Q=window.DQ,D=Q.data,UI=Q.ui,S=()=>Q.S,{esc,ico}=Q;
Q.exclusiveLoot=id=>{const it=D.ITEMS[id];return !!it?.slot&&(!!it.rare||!!it.unique||Object.values(D.TOWN_TROPHY).includes(id)||Object.values(D.TOWERS||{}).some(t=>t.prize===id));};
for(const stock of Object.values(D.SHOPS))for(let i=stock.length-1;i>=0;i--)if(Q.exclusiveLoot(stock[i]))stock.splice(i,1);
const buy=Q.buy;Q.buy=(id,n=1)=>Q.exclusiveLoot(id)?(Q.toast('Earn this loot in the field. Previously found pieces can be recovered under Buy back.',true),false):buy(id,n);
Q.recoveryOffers=()=>Object.keys(D.ITEMS).filter(id=>Q.exclusiveLoot(id)&&!Q.owns(id)&&!!S().seen.items?.[id]);
Q.recoverLoot=id=>{
 if(Q.forecasting||Q.sim.on||!Q.recoveryOffers().includes(id))return false;
 const price=Math.max(1,D.ITEMS[id].val*4);if(S().coins<price)return false;
 const before=JSON.parse(JSON.stringify(S()));S().coins-=price;Q.give(id,1);S().stats.bought++;
 if(!Q.save()){Q.S=before;Q.xpAliases(Q.S);Q.fxDirty();return false;}Q.emit('shop');return true;
};
const enterShop=()=>UI.view==='shop'?UI.render(false):Q.go('shop');
const toolSkills=new Set(D.TOOLS.map(t=>t[1])),skills=D.SKILLS.filter(s=>!toolSkills.has(s.id));
// Workshop ranks improve learning; their equipment must explain that benefit, not imply faster timers.
const workshopPurpose={
 cooking:['Practice cookware','Marked measures and even heating help you learn temperature control from each meal.'],
 smithing:['Smithing patterns','Engraved patterns help you compare your forging with the correct shapes and learn from each piece.'],
 crafting:['Pattern bench','Measured guides help you recognise accurate cuts and learn from each crafted item.'],
 magic:['Spell study stand','A steady focus and marked casting guides help you learn from each spell.'],
 hunting:['Track study kit','Track casts and measuring guides help you recognise animal signs during fieldwork.'],
 beastmastery:['Handling pen','A controlled handling space helps you learn how to work with your companions.'],
 exploration:['Survey kit','Calibrated measuring guides help you learn from each survey and observation.'],
 research:['Study desk','An organised writing surface keeps references and notes together so you learn more from each study.'],
 herbalism:['Herbal study bench','Labelled preparation guides help you recognise plants and learn from each preparation.'],
 enchanting:['Enchanting bench','Etched guides and steady clamps help you study each inscription as you work.'],
 carpentry:['Joinery templates','Measured templates help you spot mistakes and learn from each piece of woodwork.'],
 athletics:['Lap slate','A chalk slate and a sand glass by the gate time each lap, so you learn from the slow ones.'],
 sailing:['Navigation table','Chart guides and plotting instruments help you learn from each voyage.'],
 melee:['Melee dummy','Marked striking zones help you learn positioning and control while training melee.'],
 ranged:['Archery targets','Clear aiming marks help you learn from each shot while training ranged combat.'],
 defence:['Guard dummy','Marked attack angles help you learn guard positions while training defence.'],
 hitpoints:['Conditioning frame','Supported exercises build the conditioning developed through Health training.']
};
D.SKILL_COMMISSIONS=Object.fromEntries(skills.map(s=>{const [name,purpose]=workshopPurpose[s.id];return [s.id,{name,purpose}];}));
Q.skillCommission=(sk,selected)=>{
 const rank=S().skillUpgrades?.[sk]||0,next=selected==null?rank+1:selected,valid=Number.isInteger(next)&&next>=1&&next<=3,need=valid?[0,5,25,50][next]:null;
 const cost=valid?{coins:[0,250,2000,10000][next],['bar_'+['','bronze','iron','steel'][next]]:25,log_normal:10*next}:{};
 return {rank,next,need,cost,previous:Math.max(0,next-1),ready:valid&&next===rank+1&&Q.skillUnlocked(sk)&&Q.lvl(sk)>=need&&Object.entries(cost).every(([id,n])=>id==='coins'?S().coins>=n:Q.have(id)>=n)};
};
Q.buySkillCommission=(sk,selected)=>{
 if(!D.SKILL_COMMISSIONS[sk]||Q.forecasting||Q.sim.on)return false;const st=Q.skillCommission(sk,selected);if(!st.ready)return false;
 const before=JSON.parse(JSON.stringify(S()));S().coins-=st.cost.coins;for(const[id,n]of Object.entries(st.cost))if(id!=='coins')Q.take(id,n);(S().skillUpgrades||={})[sk]=st.next;
 if(!Q.save()){Q.S=before;Q.xpAliases(Q.S);Q.fxDirty();return false;}Q.fxDirty();Q.emit('shop');return true;
};
const xp=Q.extraXp;Q.extraXp=sk=>(xp?xp(sk):1)*(1+.03*(S().skillUpgrades?.[sk]||0));
const shelf=()=>skills.filter(s=>!UI.shelfSkill||UI.shelfSkill(s.id));
UI.shopUpgradeExtraCount=()=>shelf().filter(s=>Q.skillCommission(s.id).ready).length;
const targets=Q.actionTargets;Q.actionTargets=page=>page==='shop'?[...targets(page),...shelf().filter(s=>Q.skillCommission(s.id).ready).map(s=>({page:'shop',kind:'skillupgrade',family:s.id,id:s.id}))]:targets(page);
UI.shopSkillExtraNav=()=>skills.map(s=>({key:s.id,sk:s.id,label:s.name,action:'skillcommission',ready:Number(Q.skillCommission(s.id).ready)}));
const tabs=UI.shopTabs;UI.shopTabs=tab=>tabs(tab).replace('</div>',`<button class="btn ${tab==='recovery'?'on':''}" data-do="shoprecovery">${ico('bag')}Buy back</button></div>`);
const family=UI.DO.toolfamily;UI.DO.toolfamily=id=>{UI.skillCommissionSelected=null;family(id);};
const openMenu=UI.openMenuAction;UI.openMenuAction=t=>{if(t?.kind==='skillupgrade'){UI.DO.skillcommission(t.id);return true;}if(t?.kind==='tool')UI.skillCommissionSelected=null;return openMenu(t);};
const toolshop=UI.DO.toolshop;UI.DO.toolshop=id=>{UI.skillCommissionSelected=null;toolshop(id);};
const category=UI.DO.shopcategory;UI.DO.shopcategory=id=>{UI.skillCommissionSelected=null;UI.shopSeedsOnly=false;category(id);};
UI.shopSupplyFilter=id=>!UI.shopSeedsOnly||D.ITEMS[id].type==='seed'||id.startsWith('seed_');
UI.DO.shopseeds=()=>{UI.skillCommissionSelected=null;UI.shopSeedsOnly=true;UI.shopTab='buy';UI.shopCategory='supplies';UI.shopSelected.buy=null;enterShop();};
UI.DO.shoprecovery=()=>{UI.shopTab='recovery';UI.skillCommissionSelected=null;enterShop();};
let lastShopSpend=-Infinity;const spendOnce=fn=>{if(Date.now()-lastShopSpend<500)return;lastShopSpend=Date.now();fn();};
UI.DO.recoverloot=id=>spendOnce(()=>{Q.recoverLoot(id);UI.renderHud();UI.render(false);});
UI.DO.skillcommission=sk=>{if(!D.SKILL_COMMISSIONS[sk])return;UI.shopTab='buy';UI.shopCategory='tools';UI.shopToolFamily=sk;UI.skillCommissionSelected=sk;UI.skillCommissionRank=null;enterShop();};
UI.DO.commissionrank=(sk,r)=>{if(!D.SKILL_COMMISSIONS[sk]||![1,2,3].includes(+r))return;UI.skillCommissionSelected=sk;UI.skillCommissionRank=+r;enterShop();};
UI.DO.buycommission=sk=>spendOnce(()=>{if(Q.buySkillCommission(sk,UI.skillCommissionRank??undefined))UI.skillCommissionRank=null;UI.renderHud();UI.render(false);});
/* the skill page buys its next tool in one click when it can (check-in plan, 7 Dec 2026: routine actions in two inputs
   or fewer); otherwise the button opens that skill's shelf. Big spends still hold to confirm (UI.money's data-coins). */
const nextTool=sk=>{const t=D.TOOLS.find(t=>t[1]===sk);if(!t)return null;const id=D.TOOL_ORDER.map(n=>'tool_'+t[0]+'_'+n).find(id=>D.ITEMS[id]&&!Q.toolUpgradeOwned(id));return id&&Q.shopUpgradeState(id).ready?id:null;};
const shopButton=sk=>`<button class="linkish skill-shop-link" data-do="skillupgrades" data-a="${sk}" aria-label="${esc(D.SK[sk].name)} upgrades" data-tip="text:Open ${esc(D.SK[sk].name)} shop upgrades">${ico('shop')}</button>`;
const shortcut=sk=>{const id=nextTool(sk);if(!id)return shopButton(sk);const it=D.ITEMS[id];
 return `<button class="btn primary sm skill-upgrade-now" data-do="buyupgrade" data-a="${id}" aria-label="Upgrade to ${esc(it.name)}" data-tip="item:${id}">${Q.itemIco(it)}Upgrade ${UI.money(Q.buyPrice(id))}</button>${shopButton(sk)}`;};
const taskPanel=UI.taskPanel;if(taskPanel)UI.taskPanel=(key,...args)=>{const raw=taskPanel(key,...args);return D.SK[key]?raw.replace(/(<section class="panel activity-choices"><div class="phead"><h2>.*?<\/h2>)/,'$1'+shortcut(key)):raw;};
const hero=UI.skillHero;UI.skillHero=(sk,extra='')=>hero(sk,extra).replace('</h2>',`</h2>${shortcut(sk)}`);
UI.DO.skillupgrades=sk=>{const tool=D.TOOLS.find(t=>t[1]===sk);if(tool){UI.skillCommissionSelected=null;UI.shopTab='buy';UI.shopCategory='tools';UI.shopToolFamily=tool[0];enterShop();}else UI.DO.skillcommission(sk);};
const commissionLocks=sk=>!Q.skillUnlocked(sk)?`<div class="skill-commission-locks">${Q.actionProgress(sk).map(r=>`<span data-tip="text:${esc(Q.reqLabel(r))}">${esc(({craft:'Crafted',smith:'Smithed',harvest:'Harvested',kill:'Victories',catch:'Fish caught',chop:'Gathered'})[r.stat]||Q.reqLabel(r).replace(/ level \d+/,''))}<b>${r.have} / ${r.need}</b></span>`).join('')}</div>`:'';
const shop=UI.V.shop;
UI.V.shop=()=>{
 const sk=UI.skillCommissionSelected;
 /* Buy back uses the same header as every shelf, so the category row and shelf actions keep their places (27 Nov 2026 audit) */
 if(UI.shopTab==='recovery')return `${UI.shopHeader?UI.shopHeader():`<section class="panel shop-upgrade-header"><h2>Shop</h2>${UI.shopTabs('recovery')}</section>`}<section class="panel recovery-shelf"><p>Recover rare equipment you previously found and no longer own. Each replacement costs four times its base value.</p><div class="illustrated-choices">${Q.recoveryOffers().map(id=>`<article class="illustrated-card">${Q.itemIco(D.ITEMS[id])}<b>${esc(D.ITEMS[id].name)}</b><button class="btn" data-do="recoverloot" data-a="${id}" ${S().coins<D.ITEMS[id].val*4?'disabled':''}>Recover · ${D.ITEMS[id].val*4} coins</button></article>`).join('')||'<p>No missing rare equipment to recover. Find a piece first; equipped and stored items are already safe.</p>'}</div></section>`;
 if(sk&&UI.shopCategory==='tools'&&UI.shopTab==='buy'){
  const owned=S().skillUpgrades?.[sk]||0,selected=UI.skillCommissionRank||Math.min(3,owned+1),st=Q.skillCommission(sk,selected),label=D.SKILL_COMMISSIONS[sk].name,raw=shop(),t=document.createElement('template');t.innerHTML=raw;
  /* the shared "Available only" switch hides ranks whose level (or skill) you haven't reached; acquired ranks stay */
  const ranks=[1,2,3].filter(r=>r>owned),open=r=>r<=owned||Q.skillCommission(sk,r).ready,only=UI.availOnly('rank:'+sk,owned>0),shown=[1,2,3].filter(r=>r<=owned?UI.showOwned():!only||open(r)),hidden=ranks.length-shown.filter(r=>r>owned).length;
  const availToggle=n=>n?`<div class="shop-filter-row"><button class="filter-toggle ${only?'on':''}" role="switch" aria-checked="${only}" data-do="shopavailonly" data-a="rank:${sk}" data-b="${only?1:0}" data-tip="text:Show only what you can make right now: enough coins, materials and level"><span class="ft-track" aria-hidden="true"><span class="ft-knob"></span></span><span>Available only</span><b>${only?'On':'Off'}</b></button>${UI.ownedToggle(owned)}${only&&hidden?`<small class="dim avail-hidden" data-tip="text:You can't make these yet. Turn off Available only to see them.">${hidden} ${hidden===1?'rank':'ranks'} hidden</small>`:''}</div>`:'';
  const requirements=`<div class="commission-prerequisites"><span class="${Q.lvl(sk)>=st.need?'ok':'bad'}">${UI.activityIcon(sk)}<span>${esc(D.SK[sk].name)}</span><b>${Q.lvl(sk)} / ${st.need}</b></span>${st.previous?`<span class="${owned>=st.previous?'ok':'bad'}" data-tip="text:${esc(label)} ${st.previous} must be acquired first">${UI.activityIcon(sk)}<span>${esc(label)} ${st.previous}</span><b>${owned>=st.previous?1:0} / 1</b></span>`:''}</div>`;
  const work=t.content.querySelector('.visual-shop'),nav=work?.querySelector('.shop-skill-browser')?.outerHTML||'';if(work)work.outerHTML=`<div class="visual-shop"><section class="panel shop-stock">${nav}<h2>${esc(D.SK[sk].name)} upgrades</h2>${availToggle(ranks.length||owned)}<div class="illustrated-choices commission-ranks">${shown.map(r=>`<button type="button" class="illustrated-card ${r===selected?'selected':''}" data-do="commissionrank" data-a="${sk}" data-b="${r}" aria-pressed="${r===selected}">${UI.activityIcon(sk)}<b>${esc(label)} ${r}</b><small>+${r*3}% ${esc(D.SK[sk].name)} XP</small><small>${r<=owned?'Acquired':'Level '+[0,5,25,50][r]}</small></button>`).join('')||(ranks.length?UI.emptyState('shelf','A shelf, dusted and waiting.','No rank here is open to you yet. Ranks appear as your level, coins and materials allow.','sm'):UI.emptyState('shelf','Every hook on this shelf is taken.','You have acquired every rank here.','sm'))}</div></section><section class="panel shop-task"><div class="shop-detail-body"><h2>${esc(label)} ${selected}</h2><p>+${selected*3}% ${esc(D.SK[sk].name)} XP</p><p class="upgrade-purpose">${esc(D.SKILL_COMMISSIONS[sk].purpose)}</p><h3 class="commission-requirements-title">Requirements</h3>${requirements}${commissionLocks(sk)}${selected<=owned?'<p class="ok">Acquired</p>':UI.shopUpgradeCost(st.cost)}</div><div class="shop-detail-actions"><span></span><button class="btn primary" data-do="buycommission" data-a="${sk}" ${st.ready?'':'disabled'}>${selected<=owned?'Acquired':'Upgrade '+esc(label)+' '+selected}</button></div></section></div>`;return t.innerHTML;
 }
 return shop();
};
})();
