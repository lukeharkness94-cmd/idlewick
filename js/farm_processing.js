/* The farm's Processing tab (owner, 18 Dec 2026, Step 4): a third section beside Crops & fields and Livestock &
   pasture, from Farming 3. It is Farming's recipe list read left to right like Crafting's (UI.V.recipes('farming'),
   the Processing bench), with the bench's work scene while a recipe runs. The recipes and items are in
   js/farm_processing_data.js. Left out, the farm keeps its two sections. */
(() => {
const Q = window.DQ, D = Q && Q.data, UI = Q && Q.ui; if (!D || !UI || !UI.V || !UI.V.farming || !UI.V.recipes) return;
const { esc } = Q;
const LVL = () => Math.min(...(D.RLIST.farming || []).map(r => r.lvl).concat(99));
const open = () => Q.skillUnlocked('farming') && Q.lvl('farming') >= LVL();
const running = () => Q.act && Q.act.kind === 'recipe' && (D.RECIPES[Q.act.id] || {}).skill === 'farming';
const ready = () => (D.RLIST.farming || []).filter(r => !Q.eventShut(r) && Q.recipeLvlOk(r) && Q.recipeDiscovered(r) && Q.canMake(r)).length;
const button = on => { const lock = !open(), n = ready();
  return `<button class="btn ${on ? 'on' : ''}" data-do="estatesection" data-a="process" aria-pressed="${on}" ${lock ? `aria-disabled="true" data-tip="text:${esc(`Processing opens at Farming ${LVL()}`)}"` : ''}>${Q.itemIco(D.ITEMS.ground_pepper)}<span><b>Processing</b></span>${lock ? `<em class="est-count est-lock">${Q.ico('lock')}<i>Lv ${LVL()}</i></em>` : running() ? '<em class="est-count" aria-label="working"><i>Working</i></em>' : n ? `<em class="est-count" aria-label="${n} ready">${n}<i>ready</i></em>` : ''}</button>`; };

const farming0 = UI.V.farming;
UI.V.farming = () => {
  const proc = UI.estateSection === 'process' && open();
  if (UI.estateSection === 'process' && !proc) UI.estateSection = 'fields';
  const sec = UI.estateSection; if (proc) UI.estateSection = 'fields';
  let h; try { h = farming0(); } finally { UI.estateSection = sec; }
  if (!h.includes('estate-section-tabs')) return h;
  const t = document.createElement('template'); t.innerHTML = h;
  const tabs = t.content.querySelector('.estate-section-tabs'); if (!tabs) return h;
  if (proc) for (const b of tabs.querySelectorAll('.btn')) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
  tabs.insertAdjacentHTML('beforeend', button(proc));
  if (!proc) return t.innerHTML;
  /* the bench: the farm's header with its tabs, then the recipe page as any skill's (its workspace sits directly in
     the page, where the left-to-right layout is styled) */
  const est = t.content.querySelector('.farm-estate'); if (!est) return t.innerHTML;
  for (const el of est.querySelectorAll('.estate-actions')) el.remove();
  const keep = est.querySelector('.estate-controls');
  return `<div class="farm-estate farm-processing" data-section="process">${keep ? keep.outerHTML : ''}</div>${UI.V.recipes('farming').replace(/<section data-reference="true"[\s\S]*$/, '')}`;
};

/* the third section: the farm's own switch knows two; this one only redraws */
const sec0 = UI.DO.estatesection;
UI.DO.estatesection = a => { if (a !== 'process') return sec0(a);
  if (!open()) return Q.toast(`Processing opens at Farming ${LVL()}`, true);
  UI.farmMarket = false; UI.estateSection = 'process'; Q.sfx && Q.sfx('tab'); UI.render(false);
  document.querySelector('.estate-section-tabs [data-a="process"]')?.focus({ preventScroll: true }); };
/* coming back to the farm while the bench is working opens the bench */
if (UI.focusTask) { const f0 = UI.focusTask; UI.focusTask = (p, id, ...r) => { if ((D.RECIPES[id] || {}).skill === 'farming' && open()) { UI.estateSection = 'process'; UI.farmMarket = false; } return f0(p, id, ...r); }; } /* a route to one of its recipes opens the bench */
const go0 = Q.go; Q.go = (v, ...r) => { if (v === 'farming' && running() && open()) UI.estateSection = 'process'; return go0(v, ...r); };
})();
