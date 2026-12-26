/* Shared requirements: named input, held / required, optional source icon. */
(() => {
const DQ=window.DQ,D=DQ.data,UI=DQ.ui,{esc,fmt,ico}=DQ;
const count=n=>n>=1e6?DQ.fmtK(n):n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'k':fmt(n);
UI.needTile=(id,n,o={})=>{
 const coins=id==='coins',it=coins?null:D.ITEMS[id];if(!coins&&!it)return '';
 const have=coins?DQ.S.coins:DQ.have(id),ok=have>=n,name=coins?'Coins':it.name;
 const source=!coins&&DQ.ingredientDiscovery?DQ.ingredientDiscovery(id):null;
 const tip=coins?`${name}: ${fmt(have)} / ${fmt(n)}`:`${name}: ${fmt(have)} / ${fmt(n)}${source?.label?', '+source.label:''}`;
 const held=o.live&&!coins?`<b data-b="count:${id}">${count(have)}</b>`:count(have);
 /* the thing you need is itself the way to its source (owner, 18 Dec 2026): hover says where it comes from, a click
    selects it there without starting anything; with no source you can reach, it says what unlocks one */
 const reach=coins||o.noRoute||!DQ.sourceReach?null:DQ.sourceReach(id);
 const away=!coins&&UI.view==='herbalism'&&DQ.S.settings.autoRestock!==false?DQ.cropPrice(id):0; /* js/restock.js: brews buy crops while nobody is there */
 const line=coins?tip:reach?`${name}: ${fmt(have)} / ${fmt(n)}. ${reach.ok?reach.how+'. Click to go there.':reach.lock+'.'}${away?` If you run out while you’re away, you buy more at ${fmt(away)} coins each.`:''}`:tip;
 const inner=`<span class="nt-art">${coins?ico('coin'):DQ.itemIco(it)}</span><span class="nt-t"><b>${esc(name)}</b><small class="nt-c">${held} / ${count(n)}</small></span>`;
 const cls=`need-tile ${ok?'ok':'short'} ${o.compact?'compact':''}`;
 if(reach&&reach.ok)return `<button type="button" class="${cls} nt-go" data-do="route" data-a="${id}" data-tip="text:${esc(line)}" aria-label="${esc(line)}">${inner}</button>`;
 return `<span class="${cls}" data-tip="text:${esc(line)}" aria-label="${esc(line)}">${inner}</span>`;
};
/* any row that names a needed item: the name (with its picture) is the route; hover says the source or what unlocks it */
UI.needLink=(id,inner,o={})=>{const it=D.ITEMS[id];if(!it||!DQ.sourceReach)return `<span class="${o.cls||''}">${inner}</span>`;
 const reach=DQ.sourceReach(id),line=`${it.name}${o.count?': '+o.count:''}. ${reach.ok?reach.how+'. Click to go there.':reach.lock+'.'}`;
 return reach.ok?`<button type="button" class="need-link nt-go ${o.cls||''}" data-do="route" data-a="${id}" data-tip="text:${esc(line)}" aria-label="${esc(line)}">${inner}</button>`
  :`<span class="need-link ${o.cls||''}" data-tip="text:${esc(line)}" aria-label="${esc(line)}">${inner}</span>`;};
UI.needTiles=(cost,o)=>`<span class="need-tiles">${Object.entries(cost||{}).map(([id,n])=>UI.needTile(id,n,o)).join('')}</span>`;
})();
