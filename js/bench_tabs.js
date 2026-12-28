/* Idlewick: the pages a making skill has beside its recipes. Along the top, as on Thieving (owner, 28 Dec 2026: "should both
   sit as their own top menu items"): Recipes, the forge or the workbench (js/forge.js, "Customise your gear" and "Customise your
   weapon") and Made to order on Cooking, Smithing and Crafting (js/commissions.js, `top`). Your flask on Herbalism
   (js/flask.js) sits at the foot of the first column. Any category or a route to a recipe goes back to the recipes. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), ST = Q.standing;
if (!ST || !UI.V || !UI.DO || typeof document === 'undefined') return;
const esc = Q.esc || (s => String(s)), ico = n => (Q.ico ? Q.ico(n) : '');
/* { skill, id, label, icon: () => html, lock: () => why it's shut or '', ready: () => how many you could make now, page: () => the panels beside the categories } */
const CATS = ST.cats = {}, openCat = {};
ST.cat = o => { (CATS[o.skill] = CATS[o.skill] || []).push(o); };
ST.catOpen = (sk, id) => { if (id && UI.closeForge) UI.closeForge(sk); openCat[sk] = id || null; };
ST.catAt = sk => { const c = (CATS[sk] || []).find(x => x.id === openCat[sk]); return c && !(c.lock && c.lock()) ? c : null; };
const catButton = (o, on) => { const why = o.lock ? o.lock() : '', n = !why && o.ready ? o.ready() : 0; return `<button class="lr-cat forge-cat ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-do="benchcat" data-a="${o.skill}" data-b="${o.id}" ${why ? `aria-disabled="true" data-tip="text:${esc(why)}"` : ''}><span class="lr-c-name"><span class="rc-art">${why ? ico('lock') : o.icon()}</span><span>${esc(o.label)}</span></span>${why || n ? `<small class="lr-c-count">${esc(why || n + ' ready')}</small>` : ''}</button>`; };
if (UI.V.recipes) { const r0 = UI.V.recipes; UI.V.recipes = sk => { const list = CATS[sk], h = r0(sk); if (!list) return h; const cur = ST.catAt(sk), foot = list.filter(o => !o.top).map(o => catButton(o, o === cur)).join('');
  if (cur && cur.top) return `<div class="activity-workspace task-panel lr-flow lr-recipes bench-flow bench-top bench-${cur.id}">${cur.page()}</div>`;
  if (!foot) return h;
  if (!cur) return h.replace('<span class="lr-push"', foot + '<span class="lr-push"');
  const m = h.match(/<nav class="lr-cats panel"[\s\S]*?<\/nav>/); if (!m) return h;
  return `<div class="activity-workspace task-panel lr-flow lr-recipes bench-flow bench-${cur.id}">${m[0].replace(/class="lr-cat([^"]*?)\bon\b([^"]*)"/g, 'class="lr-cat$1$2"').replace(/aria-selected="true"/g, 'aria-selected="false"').replace('<span class="lr-push"', foot + '<span class="lr-push"')}${cur.page()}</div>`; }; }
/* the tabs: a page's own, moved into the page bar with the others (js/shell.js) */
const topTabs = sk => { const top = (CATS[sk] || []).filter(o => o.top), F = UI.forgeTab && UI.forgeTab(sk); if (!top.length && !F) return ''; const cur = ST.catAt(sk), forge = !!F && F.on, at = cur && cur.top ? cur.id : forge ? 'forge' : 'recipes';
  const tab = (id, icon, label, why = '', n = 0) => `<button class="btn ${id === at ? 'on' : ''}" role="tab" aria-selected="${id === at}" data-do="benchcat" data-a="${sk}" data-b="${id}" ${why ? `disabled data-tip="text:${esc(label)} opens at ${esc(D.SK[sk].name)} ${(why.match(/\d+$/) || [''])[0]}"` : ''}>${icon}${esc(label)}${why ? ` <span class="tab-lock">${ico('lock')}Level ${(why.match(/\d+$/) || [''])[0]}</span>` : n ? ` <span class="tab-lock">${n} ready</span>` : ''}</button>`;
  return `<nav class="btnrow cross-tabs bench-tabs" role="tablist" aria-label="${esc(D.SK[sk].name)}">${tab('recipes', ico('recipes'), 'Recipes')}${F ? tab('forge', ico(F.icon), F.name) : ''}${top.map(o => { const why = o.lock ? o.lock() : ''; return tab(o.id, o.icon(), o.label, why, !why && o.ready ? o.ready() : 0); }).join('')}</nav>`; };
if (UI.V.recipes) { const r1 = UI.V.recipes; UI.V.recipes = sk => topTabs(sk) + r1(sk); }
UI.DO.benchcat = (sk, id) => { if (id === 'recipes' || id === 'forge') { const F = UI.forgeTab && UI.forgeTab(sk), was = ST.catAt(sk); if (id === 'forge' ? !F || F.on && !was : !was && !(F && F.on)) return; ST.catOpen(sk, null); if (id === 'forge') UI.openForge({ sk }); else if (UI.closeForge) UI.closeForge(sk); Q.sfx && Q.sfx('page'); UI.render(true); return; }
  const o = (CATS[sk] || []).find(x => x.id === id), why = o && o.lock ? o.lock() : ''; if (!o || ST.catAt(sk) === o) return; if (why) { Q.toast && Q.toast(why + '.', true); return; } ST.catOpen(sk, id); Q.sfx && Q.sfx('page'); UI.render(false); };
/* any other category, and any route to a recipe, shuts it */
const shut = (k, at) => { const f0 = UI.DO[k]; if (f0) UI.DO[k] = (a, ...r) => { openCat[at ? at(a) : UI.view === 'brewery' ? 'herbalism' : UI.view] = null; return f0(a, ...r); }; };
shut('tab', a => a); shut('readyonly', a => a); shut('forgeopen');
if (UI.openForge) { const o0 = UI.openForge; UI.openForge = (...a) => { openCat.smithing = openCat.crafting = null; return o0(...a); }; }
if (UI.focusTask) { const f0 = UI.focusTask; UI.focusTask = (p, id, ...r) => { const x = D.RECIPES[id]; if (x) openCat[x.skill] = null; return f0(p, id, ...r); }; }
})();
