/* Idlewick: a page of its own among a making skill's categories (programme step 10c, 25 Dec 2026): Your flask on Herbalism
   (js/flask.js), Made to order on Cooking, Smithing and Crafting (js/commissions.js). It sits at the foot of the first
   column, after the forge's and the workbench's Your own (js/forge.js), and any other category or a route to a recipe shuts it. */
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
if (UI.V.recipes) { const r0 = UI.V.recipes; UI.V.recipes = sk => { const list = CATS[sk], h = r0(sk); if (!list) return h; const cur = ST.catAt(sk), foot = list.map(o => catButton(o, o === cur)).join('');
  if (!cur) return h.replace('<span class="lr-push"', foot + '<span class="lr-push"');
  const m = h.match(/<nav class="lr-cats panel"[\s\S]*?<\/nav>/); if (!m) return h;
  return `<div class="activity-workspace task-panel lr-flow lr-recipes bench-flow bench-${cur.id}">${m[0].replace(/class="lr-cat([^"]*?)\bon\b([^"]*)"/g, 'class="lr-cat$1$2"').replace(/aria-selected="true"/g, 'aria-selected="false"').replace('<span class="lr-push"', foot + '<span class="lr-push"')}${cur.page()}</div>`; }; }
UI.DO.benchcat = (sk, id) => { const o = (CATS[sk] || []).find(x => x.id === id), why = o && o.lock ? o.lock() : ''; if (!o || ST.catAt(sk) === o) return; if (why) { Q.toast && Q.toast(why + '.', true); return; } ST.catOpen(sk, id); Q.sfx && Q.sfx('page'); UI.render(false); };
/* any other category, and any route to a recipe, shuts it */
const shut = (k, at) => { const f0 = UI.DO[k]; if (f0) UI.DO[k] = (a, ...r) => { openCat[at ? at(a) : UI.view === 'brewery' ? 'herbalism' : UI.view] = null; return f0(a, ...r); }; };
shut('tab', a => a); shut('readyonly', a => a); shut('forgeopen');
if (UI.openForge) { const o0 = UI.openForge; UI.openForge = (...a) => { openCat.smithing = openCat.crafting = null; return o0(...a); }; }
if (UI.focusTask) { const f0 = UI.focusTask; UI.focusTask = (p, id, ...r) => { const x = D.RECIPES[id]; if (x) openCat[x.skill] = null; return f0(p, id, ...r); }; }
})();
