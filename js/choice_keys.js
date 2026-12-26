/* Idlewick: arrow keys in lists of choices (programme step 12, 26 Dec 2026). A list of things to pick from (cards, tabs,
   radio options, backpack slots, the rail's skills) is one stop for Tab, on the thing that's picked, and the arrows move
   along it: left and right to the next and the last, up and down by where things are on screen, Home and End to the ends.
   Enter or Space picks, as a click does. Only a radio option is picked as you land on it, which is how radio buttons work
   everywhere, and in this game that only highlights it (js/pick_confirm.js).
   Nothing is done while the page is drawn: the stops are worked out as Tab is pressed, from what is on screen then. Menus
   that already have arrows of their own (js/dropdown.js, js/pokes.js, js/project_tracker.js) are left alone. */
(() => {
const Q = window.DQ, UI = Q && Q.ui; if (!UI || typeof document === 'undefined' || !document.addEventListener) return;
const ITEM = '[role="radio"],[role="tab"],button[data-ui-role="select"]:not([role="switch"]),.slots>button.slot,#skilldock button.dk',
  OWN = '.lw-dropdown,.lw-poke,[role="menu"],[role="listbox"]',
  /* a locked row can be read and picked like any other, so it's in the list */
  shown = e => !e.disabled && e.getClientRects().length > 0,
  /* things of one kind share an action; a radio group is one list whatever its buttons do */
  kind = e => e.getAttribute('role') === 'radio' ? 'radio' : e.getAttribute('role') === 'tab' ? 'tab' : e.dataset.do || '',
  picked = e => ['aria-checked', 'aria-selected', 'aria-pressed'].some(a => e.getAttribute(a) === 'true') || e.matches('.on,.selected,.sel') || e.getAttribute('aria-current') === 'page';
/* every list on show: things of one kind that sit together, split where a nearer box holds two or more of them */
const lists = root => {
  const by = new Map(); for (const e of root.querySelectorAll(ITEM)) if (!e.closest(OWN) && shown(e)) { const k = kind(e); by.has(k) ? by.get(k).push(e) : by.set(k, [e]); }
  const out = [];
  for (const all of by.values()) { if (all.length < 2) continue;
    const box = (a, b) => { let p = a.parentElement; while (p && !p.contains(b)) p = p.parentElement; return p; };
    const home = all.map((e, i) => { const l = i ? box(e, all[i - 1]) : null, r = i < all.length - 1 ? box(e, all[i + 1]) : null; return !l ? r : !r ? l : l.contains(r) ? r : l; });
    const at = new Map(); all.forEach((e, i) => { at.has(home[i]) ? at.get(home[i]).push(e) : at.set(home[i], [e]); });
    for (const l of at.values()) if (l.length > 1) out.push(l); }
  return out; };
const rootOf = e => (e && e.closest && e.closest('.modal')) || [...document.querySelectorAll('.modal')].pop() || document.body;
/* one stop a list: where the focus is, else what is picked, else the first */
const rove = (root, from) => { for (const l of lists(root)) { const stop = l.includes(from) ? from : l.find(picked) || l[0]; for (const e of l) { const v = e === stop ? 0 : -1; if (e.tabIndex !== v) e.tabIndex = v; } } };
/* the nearest thing in the row above or below, by the middle of each */
const beside = (l, e, down) => { const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; let best = null, row = Infinity, off = Infinity;
  for (const o of l) { if (o === e) continue; const q = o.getBoundingClientRect(), dy = ((q.top + q.bottom) / 2 - y) * (down ? 1 : -1), dx = Math.abs((q.left + q.right) / 2 - x); if (dy < r.height / 2) continue;
    if (dy < row - 4 || dy < row + 4 && dx < off) { best = o; row = Math.min(row, dy); off = dx; } }
  return best; };
UI.choiceLists = lists; UI.choiceStops = root => rove(root || document.body, document.activeElement);
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') return rove(rootOf(e.target), document.activeElement);
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
  const t = e.target; if (!t || !t.matches || !t.matches(ITEM) || t.closest(OWN)) return;
  const l = lists(rootOf(t)).find(l => l.includes(t)); if (!l) return;
  const i = l.indexOf(t), radio = t.getAttribute('role') === 'radio', side = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
  let to = e.key === 'Home' ? l[0] : e.key === 'End' ? l[l.length - 1] : side ? l[i + (e.key === 'ArrowRight' ? 1 : -1)] : beside(l, t, e.key === 'ArrowDown');
  /* a radio group goes round, and up and down work along a single row */
  if (!to && radio) to = l[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length];
  e.preventDefault(); if (!to || to === t) return;
  for (const o of l) o.tabIndex = o === to ? 0 : -1;
  to.focus(); if (!radio) return;
  to.click(); if (to.isConnected) return;
  /* picking it drew the group again: the focus goes to the same option */
  const same = [...rootOf(null).querySelectorAll('[role="radio"]')].find(o => ['pick', 'k', 'c', 'kit'].every(k => o.dataset[k] === to.dataset[k])); if (same) same.focus({ preventScroll: true });
}, true);
})();
