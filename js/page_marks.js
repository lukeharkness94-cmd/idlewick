/* What a page holds, marked on the page itself (26 Dec 2026, review stage 3). A stylesheet rule that says "when this page
   holds X, every child of it is ..." cost a restyle of the whole page (about 1,350 elements, 25 to 35 ms) each time any
   small thing changed anywhere: a spark, a number, a badge. The browser keeps one list of what every :has() rule can touch,
   and one rule ending in > *, > :not(..) or [class*=..] makes that list "everything". So those rules read
   [data-has~="x"] instead, set here whenever the page's own parts change; the other :has() rules are cheap and stay.
   tests/style-cost.cjs measures it. */
(() => {
const UI = window.DQ && window.DQ.ui, view = document.getElementById('view'); if (!UI || !view) return;
const VIEW = { 'shop-shell': ':scope > .shop-shell', 'scholarship-grid': ':scope > .scholarship-grid', 'area-grid': ':scope > .panel > .area-grid', 'visual-shop': ':scope > .visual-shop', mapw: ':scope > .mapw', skl: ':scope > .panel > .skl',
  'combat-dashboard': ':scope > .combat-dashboard', 'house-layout': ':scope > .house-layout', 'decor-grid': '.decor-grid', 'arts-page': ':scope > .arts-page' };
const put = (el, list) => { const s = list.join(' '); if ((el.dataset.has || '') !== s) { if (s) el.dataset.has = s; else delete el.dataset.has; } };
const kids = (el, names) => names.filter(n => { for (const c of el.children) if (c.classList.contains(n)) return true; return false; });
const windows = view.getElementsByClassName('cw-window'), stages = view.getElementsByClassName('activity-stage');
const parts = () => { for (const w of windows) put(w, kids(w, ['fight-supply', 'wanted-strip', 'cw-scout'])); for (const s of stages) put(s, kids(s, ['activity-under'])); };
UI.markPage = () => { put(view, Object.keys(VIEW).filter(k => view.querySelector(VIEW[k]))); parts(); };
/* the page itself once it is drawn; a script that rearranges it afterwards is caught before the next frame */
const render0 = UI.render; UI.render = (...a) => { const r = render0(...a); UI.markPage(); return r; };
new MutationObserver(list => { let whole = false; for (const m of list) if (m.target === view || m.target.parentElement === view) { whole = true; break; } if (whole) UI.markPage(); else parts(); }).observe(view, { childList: true, subtree: true });
})();
