/* Strong batches share ordinary item IDs. Store only the extra strength and number
   of enhanced doses, so older inventories and ordinary loot use their base effect. */
(() => {
  const Q = window.DQ, D = Q.data;
  const scale = (level, unlock) => unlock >= 99 ? 1 : 1 + .1 * Math.min(1, Math.max(0, (level-unlock)/(99-unlock)));
  function effect(id, factor) {
    const d = D.ITEMS[id]?.drink;
    if (!d || factor === 1) return d;
    const out = { ...d };
    const labels = new Map();
    function boost(value, base) {
      const delta = value-base;
      labels.set(Math.round(Math.abs(delta)*100), +(Math.abs(delta)*100*factor).toFixed(1));
      return base + delta*factor;
    }
    if (d.heal) out.heal = boost(d.heal,0);
    if (d.mult) out.mult = boost(d.mult,1);
    if (d.effects) out.effects = Object.fromEntries(Object.entries(d.effects).map(([key,n])=>[key,boost(n,1)]));
    out.text = d.text.replace(/(\d+(?:\.\d+)?)%/g,(match,n)=>labels.has(+n) ? labels.get(+n)+'%' : match);
    return out;
  }
  function batches(id) {
    const rows = Q.S.brewStrength?.[id];
    if (!rows) return [];
    let held = Q.have(id);
    for (const row of rows) {
      row.n = Math.min(row.n,held);
      held -= row.n;
    }
    return rows;
  }
  Q.brewedEffect = id => effect(id,batches(id).find(r=>r.n>0)?.factor || 1);
  Q.brewPreview = (id,unlock) => effect(id,scale(Q.lvl('herbalism'),unlock))?.text || '';
  const take = Q.take;
  Q.take = (id,n=1) => {
    const rows = batches(id);
    if (!take(id,n)) return false;
    let used = n;
    for (const row of rows) {
      const spent = Math.min(used,row.n);
      row.n -= spent;
      used -= spent;
    }
    if (rows.length) Q.S.brewStrength[id] = rows.filter(r=>r.n>0);
    return true;
  };
  // Reconcile any direct sale before another ordinary dose enters the stack.
  const give = Q.give;
  Q.give = (id,n=1) => { if (Q.S.brewStrength?.[id]) batches(id); return give(id,n); };
  Q.recordBrew = (id,n,level,unlock) => {
    const factor = scale(level,unlock);
    if (factor===1 || !D.ITEMS[id]?.drink || n<=0) return;
    const book = Q.S.brewStrength ||= {};
    const rows = book[id] ||= [];
    const row = rows.find(r=>r.factor===factor);
    if (row) row.n+=n;
    else { rows.push({factor,n}); rows.sort((a,b)=>b.factor-a.factor); }
  };
})();
