/* Idlewick: screen-pixel sharpness for the top bar's and rail's icons (owner, 18 Dec 2026, desktop polish Pass 3: the
   cream glyph pilot was turned down, "Old icons, kept sharp"). The page is zoomed (js/scale.js, 85% on a 1280 x 720
   laptop), which resamples a pixel picture to an uneven size. The top bar's page icons, its bell, settings, sound and
   help icons and the rail's padlock keep their own drawings but are painted for the screen pixels they land on: the
   drawing made at a whole multiple of its 16-pixel grid (the multiple nearest the box's size on screen), its corner on
   a whole screen pixel, centred, as a ::after layer over the box, so the box, the layout and the click target never
   change. Measured by a ResizeObserver (after layout, before paint) on those few elements, and again on a resize;
   nothing per frame. Without this file the icons show as before, only softer when zoomed. */
(() => {
const Q = window.DQ, UI = Q && Q.ui, A = Q && Q.pixelArt; if (!UI) return;


/* an icon's own drawing at k times its detail */
const artUrl = (id, k) => { if (!A || !A.iconUrl) return ''; const u = k > 1 && A.iconUrlAt ? A.iconUrlAt(id, Math.min(k, 4)) : A.iconUrl(id); return u || ''; };

const SCOPE = '#hud .iconb > .ic.pxi, #skilldock .dk-top > .ic.pxi, #topnav .tnav > .ic.pxi';
const paint = el => {
  if (!el.isConnected) return;
  const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
  const dpr = window.devicePixelRatio || 1, cz = el.currentCSSZoom || Q.zoom || 1, per = dpr * cz; /* screen px per CSS px */
  /* the box at rest, about its centre: a swinging bell takes up more room, and was painted a size too big (27 Dec 2026) */
  const bw = (el.offsetWidth ? el.offsetWidth * cz : r.width) * dpr, bh = (el.offsetHeight ? el.offsetHeight * cz : r.height) * dpr, left = (r.left + r.width / 2) * dpr - bw / 2, top = (r.top + r.height / 2) * dpr - bh / 2, k = Math.max(1, Math.round(Math.min(bw, bh) / 16)), g = 16 * k;
  const ox = Math.round(left + (bw - g) / 2) - left, oy = Math.round(top + (bh - g) / 2) - top;
  const id = (/pxi-([\w-]+)/.exec(el.className) || [])[1], u = id && artUrl(id, k); if (!u) { el.classList.remove('ug-crisp'); return; }
  el.style.setProperty('--ug-img', `url("${u}")`); el.style.setProperty('--ug-s', g / per + 'px');
  el.style.setProperty('--ug-x', ox / per + 'px'); el.style.setProperty('--ug-y', oy / per + 'px');
  el.classList.add('ug-crisp'); el.dataset.ugK = k;
};
let ro = null; const seen = new WeakSet();
const scan = () => { const els = document.querySelectorAll(SCOPE);
  for (const el of els) { if (!seen.has(el)) { seen.add(el); if (ro) ro.observe(el); } paint(el); } };
const init = () => {
  if (window.ResizeObserver) ro = new ResizeObserver(es => { for (const e of es) paint(e.target); });
  /* the top bar and rail redraw by replacing their markup: new icons are measured as they arrive (only those two
     regions are looked at, never the page) */
  const mo = new MutationObserver(rs => { if (rs.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches(SCOPE) || n.querySelector(SCOPE))))) scan(); });
  for (const id of ['hud', 'skilldock']) { const el = document.getElementById(id); if (el) mo.observe(el, { childList: true, subtree: true }); }
  addEventListener('resize', scan);
  scan();
};
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
