/* Idlewick: the Workbench's right-hand panel (owner, 7 Dec 2026: "no empty columns or large blank parchment areas.
   Panels stop after their contents"). The scene sits top left with what it produces under it; the item's uses and,
   for gear, its comparison with what you wear go under the scene too, where there is room for them, so the narrow
   column beside the scene keeps only the name, the progress, the actions and the selected task's numbers, method and
   field guide. css/journal.css lays the parts out; this only gathers the under-scene parts into one block after each
   render. Loaded after item_uses.js and ux_update.js (whose wrappers add those parts) and before travel.js. */
(() => {
const Q = window.DQ, UI = Q && Q.ui; if (!UI || !UI.render) return;
const gather = () => { const st = document.querySelector('#view .activity-stage'); if (!st) return;
  const sc = st.querySelector(':scope > .activity-scene'); if (!sc) return;
  let under = st.querySelector(':scope > .activity-under');
  const parts = [st.querySelector(':scope > .yield-tray'), st.querySelector('.activity-detail .recipe-gear'), st.querySelector('.activity-detail .item-uses')].filter(Boolean);
  if (!parts.length) { if (under && !under.children.length) under.remove(); return; }
  if (!under) { under = document.createElement('div'); under.className = 'activity-under'; sc.after(under); }
  for (const p of parts) under.appendChild(p); };
/* One ribbon a page (AGENTS.md section 2, Open journal): the page's own title wears the leather ribbon and no other
   heading does. An activity's list heading, the Quests and Shop headers first; otherwise the first heading of the
   first panel on the page. Pictures (the scene, the ranch strip, the fight) and pop-ups are never searched. */
const TITLE = ['.activity-choices .phead h2', '.journal-header h2', '.shophead h2', '.shop-upgrade-header h2', '.settings-navigation h1', '.magic-heading h2', '.skillhero h2', '.phead h2', '.panel>h2', '.panel h1', '.panel h2'];
const SKIP = '.activity-scene,.home-scene,.ranch-strip,.arena,.combat-x,.modal,[hidden]';
const shown = h => h.getClientRects().length && !h.closest(SKIP);
const ribbon = () => { const v = document.getElementById('view'); if (!v) return;
  for (const h of v.querySelectorAll('.page-ribbon')) h.classList.remove('page-ribbon');
  for (const sel of TITLE) { const h = [...v.querySelectorAll(sel)].find(shown); if (h) { h.classList.add('page-ribbon'); return; } } };
const r0 = UI.render;
UI.render = function (...a) { const r = r0.apply(this, a); try { gather(); ribbon(); } catch (e) { /* the parts stay where they were */ } return r; };
Q.journalLayout = { gather, ribbon };
})();
