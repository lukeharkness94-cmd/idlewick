/* Idlewick: utility glyphs and screen-pixel sharpness (owner, 18 Dec 2026, desktop polish Pass 3, the icon pilot:
   "Cream pixel line", "Draw at screen pixels", "Sharpness only" for the top bar's page icons).
   The small utility symbols in the top bar and the skill rail (bell, settings, sound and mute, help, map pin and the
   rail's padlock) are one family: single-colour pixel glyphs on one 16 x 16 grid with two-pixel strokes, painted in
   the control's own text colour (currentColor), so a state reads by shape (mute adds a cross), never by colour alone.
   Skill emblems, item art and the page icons keep their own drawings.
   Sharpness: the page is zoomed (js/scale.js, 85% on a 1280 x 720 laptop), which resamples a pixel picture to an
   uneven size. A glyph here, and each top-bar page icon, is painted for the screen pixels it lands on instead: a
   whole multiple of its 16-pixel grid (the multiple nearest the box's size on screen), its corner on a whole screen
   pixel, centred on its box. The picture is a ::after layer over the box, so the box, the layout and the click
   target never change. Measured by a ResizeObserver (after layout, before paint) on the few elements in the top bar
   and rail, and again on a resize; nothing per frame. Without this file the same buttons show the old icons (the
   shell asks UI.glyph only when it exists). */
(() => {
const Q = window.DQ, UI = Q && Q.ui, A = Q && Q.pixelArt; if (!UI) return;

const G = {
  bell: ['................', '.......##.......', '.....######.....', '....##....##....', '...##......##...', '...##......##...', '...##......##...', '...##......##...', '..##........##..', '..##........##..', '.##..........##.', '.##############.', '.##############.', '................', '......####......', '.......##.......'],
  gear: ['................', '......####......', '..##..####..##..', '..############..', '...##########...', '..############..', '.######..######.', '######....######', '######....######', '.######..######.', '..############..', '...##########...', '..############..', '..##..####..##..', '......####......', '................'],
  sound: ['................', '.......##.......', '......###...##..', '.....####....##.', '.##.##.##..#..##', '.####..##..##..#', '.##....##...#..#', '.##....##...#..#', '.##....##...#..#', '.##....##...#..#', '.####..##..##..#', '.##.##.##..#..##', '.....####....##.', '......###...##..', '.......##.......', '................'],
  mute: ['................', '.......##.......', '......###.......', '.....####.......', '.##.##.##.......', '.####..##.##..##', '.##....##..####.', '.##....##...##..', '.##....##..####.', '.##....##.##..##', '.####..##.......', '.##.##.##.......', '.....####.......', '......###.......', '.......##.......', '................'],
  info: ['................', '.....######.....', '...##########...', '..###......###..', '.###...##...###.', '.##....##....##.', '.##..........##.', '.##...###....##.', '.##....##....##.', '.##....##....##.', '.##...####...##.', '..###......###..', '...##########...', '.....######.....', '................', '................'],
  pin: ['................', '.....######.....', '....########....', '...###....###...', '...##......##...', '...##..##..##...', '...##..##..##...', '...##......##...', '...###....###...', '....###..###....', '.....######.....', '......####......', '.......##.......', '.......##.......', '................', '................'],
  lock: ['................', '................', '.....######.....', '....##....##....', '....##....##....', '....##....##....', '..############..', '..############..', '..#####..#####..', '..#####..#####..', '..######.#####..', '..############..', '..############..', '................', '................', '................']
};
Q.UI_GLYPHS = G;
UI.glyph = id => G[id] ? `<i class="ic pxi ug" data-ug="${id}" aria-hidden="true"></i>` : (Q.ico ? Q.ico(id) : '');

/* a glyph drawn k screen pixels to its grid pixel, in one colour; a page icon's own drawing at k times its detail */
const cache = new Map();
const glyphUrl = (id, k, col) => { const key = id + k + col; if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 16 * k; const x = c.getContext('2d'); x.fillStyle = col;
  G[id].forEach((row, y) => { for (let i = 0; i < 16; i++) if (row[i] === '#') x.fillRect(i * k, y * k, k, k); });
  const u = c.toDataURL(); cache.set(key, u); return u; };
const artUrl = (id, k) => { if (!A || !A.iconUrl) return ''; const u = k > 1 && A.iconUrlAt ? A.iconUrlAt(id, Math.min(k, 4)) : A.iconUrl(id); return u || ''; };

const SCOPE = '#hud .ug, #skilldock .ug, #topnav .tnav > .ic.pxi';
const paint = el => {
  if (!el.isConnected) return;
  const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
  const dpr = window.devicePixelRatio || 1, cz = el.currentCSSZoom || Q.zoom || 1, per = dpr * cz; /* screen px per CSS px */
  const bw = r.width * dpr, bh = r.height * dpr, k = Math.max(1, Math.round(Math.min(bw, bh) / 16)), g = 16 * k;
  const ox = Math.round(r.left * dpr + (bw - g) / 2) - r.left * dpr, oy = Math.round(r.top * dpr + (bh - g) / 2) - r.top * dpr;
  let u;
  if (el.dataset.ug) u = glyphUrl(el.dataset.ug, k, getComputedStyle(el).color);
  else { const id = (/pxi-([\w-]+)/.exec(el.className) || [])[1]; u = id && artUrl(id, k); if (!u) { el.classList.remove('ug-crisp'); return; } }
  el.style.setProperty('--ug-img', `url("${u}")`); el.style.setProperty('--ug-s', g / per + 'px');
  el.style.setProperty('--ug-x', ox / per + 'px'); el.style.setProperty('--ug-y', oy / per + 'px');
  el.classList.add('ug-crisp'); el.dataset.ugK = k;
};
let ro = null; const seen = new WeakSet();
const scan = () => { const els = document.querySelectorAll(SCOPE);
  for (const el of els) { if (!seen.has(el)) { seen.add(el); if (ro) ro.observe(el); } paint(el); } };
const init = () => {
  if (window.ResizeObserver) ro = new ResizeObserver(es => { for (const e of es) paint(e.target); });
  /* the top bar and rail redraw by replacing their markup: new glyphs are measured as they arrive (only those two
     regions are looked at, never the page) */
  const mo = new MutationObserver(rs => { if (rs.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches(SCOPE) || n.querySelector(SCOPE))))) scan(); });
  for (const id of ['hud', 'skilldock']) { const el = document.getElementById(id); if (el) mo.observe(el, { childList: true, subtree: true }); }
  /* a colour that changes with state (hover, the current row) repaints with it; a resize or zoom repaints all */
  addEventListener('resize', scan); document.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('#hud .iconb, #skilldock .dk'); if (b) b.querySelectorAll('.ug').forEach(paint); }, true);
  document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('#hud .iconb, #skilldock .dk'); if (b) requestAnimationFrame(() => b.querySelectorAll('.ug').forEach(paint)); }, true);
  scan();
};
Q.uiGlyphs = { scan, paint, glyphUrl };
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
