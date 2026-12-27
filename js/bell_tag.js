/* The bell says what is in it (owner, 26 Dec 2026: first finds and Field guide entries go to the bell only, but "make it
   more obvious when something goes to the notification bell though. I don't want a load of stuff to be missed").
   While anything is unread the bell is a gold tag: its own icon, a picture of the newest thing and "3 new" in words. The
   tag stays until the bell is opened, through a reload too (S.bellSeen, js/fx.js), and its tooltip names the newest few.
   A narrower window shows the bell and the count alone; the bell's place is always as wide as its tag, so nothing beside it
   moves as it lights. As something lands the bell swings once, then shakes a little every eight seconds until it is opened; under calm and reduced motion it only changes. Without this file the bell
   shows a plain count. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, SHOWN = 4;
/* a note's own picture, worked out from its key, at 32 px: the item found, the creature met, the thing practised */
const RECIPE = id => D.RECIPES[id] && Object.keys(D.RECIPES[id].out || {})[0];
Q.bellPic = o => { const [a, b, ...rest] = String((o && o.key) || '').split(':'), id = rest.join(':'), item = i => D.ITEMS[i] ? Q.artImage('item', i, 32) : '';
  if (a === 'discovery' || a === 'depthrare') return item(b);
  if (a === 'research' || a === 'beast') return D.MON[b] ? Q.artImage('creature', b, 32, '', D.MON[b].name) : '';
  if (a !== 'mast' || !id) return '';
  if (b === 'recipe') return item(RECIPE(id)); if (b === 'crop') return item('crop_' + id);
  const n = D.NODE[b + ':' + id]; if (n && n.item) return item(n.item);
  return ['animal', 'hunt', 'capture'].includes(b) ? Q.artImage('creature', id, 32) : ''; };
const unread = () => (Q.noteLog || []).filter(e => e.fresh);
const plain = t => String(t || '').replace(/<[^>]*>/g, '');
UI.B.belldot = e => { const n = Q.unreadNotes || 0, b = e.closest('.bellb'); e.hidden = !n; const said = String(n > 99 ? '99+' : n);
  if (e.dataset.n !== said) { e.dataset.n = said; e.innerHTML = `${said}<span> new</span>`; } if (!b) return;
  b.classList.toggle('lit', n > 0);
  const L = n ? unread() : [], top = L[0], at = top ? n + ':' + top.t + ':' + top.o.key : ''; if (b.dataset.at === at) return; b.dataset.at = at;
  const pic = b.querySelector('.bell-pic'), src = L.find(x => Q.bellPic(x.o)); if (pic) { pic.innerHTML = src ? Q.bellPic(src.o) : ''; pic.hidden = !src; }
  const names = [...new Set(L.map(x => plain(x.o.title)))], more = names.length - SHOWN;
  b.dataset.tip = 'text:' + (n ? `New since you last looked: ${names.slice(0, SHOWN).join(', ')}${more > 0 ? ` and ${more} more` : ''}. Click to read.` : 'Recent activity');
  b.setAttribute('aria-label', n ? `Recent activity, ${n} new` : 'Recent activity'); };
/* one swing as something lands, at most one a second and a half, then a small shake every NUDGE seconds until it is opened
   (owner, 27 Dec 2026: "make it shake a little (subtle, not obtrusive) when there are notifications") */
const NUDGE = 8, still = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = -1e9;
const swing = (turns, ms, gap) => { const now = performance.now(); if (now - last < gap || document.hidden || still()) return;
  const el = document.querySelector('#hud .bellb .ic'); if (!el || !el.animate) return; last = now;
  el.animate(turns.map(d => ({ transform: `rotate(${d}deg)` })), { duration: ms, easing: 'ease-out' }); };
Q.on('bell', () => { if (Q.sim.on || Q.forecasting) return; UI.upd && UI.upd(); swing([0, 16, -13, 9, -5, 0], 600, 1500); });
Q.on('ui', () => { if (Q.unreadNotes && !Q.sim.on && !Q.forecasting) swing([0, 7, -6, 4, -2, 0], 700, NUDGE * 1000); });
})();
