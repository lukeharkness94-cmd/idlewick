/* Idlewick: a click changes only what it changes (owner, 1 Jan 2027: "the screen jumps every time I click").
   UI.render builds a page from nothing, so a click that changes one word also restarted the scene, dropped the hover and
   let the panels settle again. This file wraps the whole of UI.render and does two things for every caller:

   1. One draw at a time. A redraw asked for while a page is still being drawn waits until that draw is finished. Run
      inside it, the second draw moved the page's own tabs to the bar and the first one then emptied the bar.
   2. A redraw of the page you are already on is drawn beside the old page and compared with it.
      What is the same stays exactly where it was (the same elements, still moving, still hovered, still scrolled), what
      differs is changed in place, and only what is new is put in. Nothing is painted in between.

   Each element remembers a fingerprint of itself as it was drawn, so what scripts do to it afterwards (a beast walking, a
   bar filling) never counts as a difference. Loaded last, after every other wrapper of UI.render. */
(() => {
const DQ = window.DQ, UI = DQ && DQ.ui; if (!UI || !UI.render || typeof document === 'undefined') return;
/* kept whole or replaced whole: their insides belong to their own scripts */
const SCENES = ['activity-scene', 'encounter-arena', 'hearth', 'village-scene'];
const WHOLE = e => e.classList && (SCENES.some(c => e.classList.contains(c)) || e.tagName === 'svg' || e.tagName === 'CANVAS');

/* ---------- fingerprints ---------- */
const memo = new WeakMap(); let salt = 0;
const mix = (h, s) => { let a = h[0], b = h[1]; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } h[0] = a ^ b >>> 15; h[1] = b ^ a >>> 13; };
/* a catch in flight or a spark is not part of the scene it crosses */
const passing = c => c.nodeType === 1 && c.classList.contains('scene-effect');
const record = (n, inScene) => {
  if (n.nodeType === 3) { const r = { key: '#text', sum: n.nodeValue, text: n.nodeValue }; memo.set(n, r); return r.sum; }
  if (n.nodeType !== 1) { memo.set(n, { key: '#' + n.nodeType, sum: '' }); return ''; }
  const attrs = {}, h = [3735928559, 1103547991], d = n.dataset || {}; for (const a of n.attributes) { attrs[a.name] = a.value; /* how far a picture's feet sit from the ground is measured once it has loaded, so it may come late */
    mix(h, a.name + '=' + (inScene && a.name === 'style' ? a.value.replace(/margin-bottom:[^;]*;?\s*/, '').trim() : a.value) + ';'); }
  /* a canvas says nothing of what is drawn on it, so outside a scene it always counts as changed */
  if (n.tagName === 'CANVAS' && !inScene) mix(h, '#' + ++salt);
  const scene = inScene || WHOLE(n) && n.tagName !== 'CANVAS'; for (const c of n.childNodes) if (!passing(c)) mix(h, '>' + record(c, scene));
  const key = [n.tagName, n.id, (attrs.class || '').trim().split(/\s+/)[0], d.do, d.a, d.b, d.task, d.taskId, d.i, n.tagName === 'IMG' ? attrs.src : ''].join('|');
  const r = { key, attrs, kids: [...n.childNodes], sum: n.tagName + (h[0] >>> 0).toString(36) + (h[1] >>> 0).toString(36) }; memo.set(n, r); return r.sum;
};

/* ---------- changing the old page into the new one ---------- */
/* the longest run of parts the two lists share, in order, so a part that stays is never taken out and put back */
const pairs = (a, b) => {
  const A = a.map(n => memo.get(n)), B = b.map(n => memo.get(n)), n = a.length, m = b.length, W = m + 1, t = new Uint16Array((n + 1) * W);
  const same = (i, j) => A[i] && A[i].key === B[j].key ? A[i].sum === B[j].sum ? 3 : 2 : 0;
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) { const s = same(i, j); t[i * W + j] = Math.max(t[(i + 1) * W + j], t[i * W + j + 1], s ? s + t[(i + 1) * W + j + 1] : 0); }
  const out = new Map(); let i = 0, j = 0;
  while (i < n && j < m) { const s = same(i, j); if (s && t[i * W + j] === s + t[(i + 1) * W + j + 1]) { out.set(b[j], a[i]); i++; j++; } else if (t[(i + 1) * W + j] >= t[i * W + j + 1]) i++; else j++; }
  return out;
};
const words = s => (s || '').split(/\s+/).filter(Boolean);
const attributes = (o, from, to) => {
  for (const k in from) if (!(k in to)) { if (k === 'class') o.classList.remove(...words(from[k])); else o.removeAttribute(k); }
  for (const k in to) { if (from[k] === to[k]) continue;
    /* classes one by one: those a script has added since stay on */
    if (k === 'class') { const was = words(from[k]), now = words(to[k]); o.classList.remove(...was.filter(x => !now.includes(x))); o.classList.add(...now.filter(x => !was.includes(x))); }
    else { o.setAttribute(k, to[k]); if (k === 'value' && 'value' in o) o.value = to[k]; } }
};
const HANDLERS = ['onclick', 'oninput', 'onchange', 'onscroll', 'onkeydown'];
const change = (o, n, went) => {
  const a = memo.get(o), b = memo.get(n); went.set(n, o);
  if (a.sum === b.sum) { memo.set(o, b); return; }
  if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; memo.set(o, b); return; }
  attributes(o, a.attrs, b.attrs); for (const k of HANDLERS) if (n[k] && !o[k]) o[k] = n[k];
  children(o, n, went); memo.set(o, b);
};
const children = (o, n, went) => {
  const olds = [...o.childNodes], news = [...n.childNodes];
  if (!news.every(c => memo.has(c))) { o.replaceChildren(...news); return; }
  const kept = pairs(olds, news), stay = new Set();
  for (const [c, m] of kept) if (c.nodeType === 1 && WHOLE(c) && memo.get(c).sum !== memo.get(m).sum) kept.delete(c); else stay.add(m);
  /* something a script hung here after the page was drawn stays while everything it was hung among does */
  const kids = (memo.get(o) || {}).kids, whole = !!kids && kids.every(k => stay.has(k));
  for (const c of olds) if (!stay.has(c) && !(whole && !memo.has(c))) c.remove();
  let at = o.firstChild;
  for (const c of news) { const m = kept.get(c); if (m) { change(m, c, went); at = m.nextSibling; } else o.insertBefore(c, at); }
};

/* ---------- the draw ---------- */
let old = null, watch = null, drawn = null, again = null, depth = 0;
/* js/ui_pages.js asks for the element to draw into: the page itself, or, when it is being redrawn, a second one in front of it */
UI.drawInto = page => {
  if (!UI.steady || old || !page) return page;
  const c = getComputedStyle(page), n = page.cloneNode(false); old = page; old._style = page.getAttribute('style');
  watch = new MutationObserver(() => {}); 
  page.style.width = c.width; page.style.height = c.height; page.style.position = 'absolute';
  page.before(n);
  /* scripts that dress every card on the page reach the old one too: what they do to it is undone below */
  watch.observe(page, { childList: true, subtree: true, attributes: true, attributeOldValue: true, characterData: true, characterDataOldValue: true });
  return n;
};
const undo = list => { for (const m of list.reverse()) {
  if (m.type === 'attributes') { if (m.oldValue === null) m.target.removeAttribute(m.attributeName); else m.target.setAttribute(m.attributeName, m.oldValue); }
  else if (m.type === 'characterData') m.target.nodeValue = m.oldValue;
  else { for (const n of m.addedNodes) n.remove(); for (const n of m.removedNodes) m.target.insertBefore(n, m.nextSibling); } } };
const settle = () => {
  const page = old, n = page && page.previousElementSibling; old = null; if (!page) return;
  undo(watch.takeRecords()); watch.disconnect(); watch = null;
  if (page._style === null) page.removeAttribute('style'); else page.setAttribute('style', page._style); delete page._style;
  const focus = document.activeElement, mine = n.contains(focus) && focus !== n, went = new Map();
  record(n); n.remove();
  const was = memo.get(page), now = memo.get(n);
  if (was) { attributes(page, was.attrs, now.attrs); children(page, n, went); memo.set(page, now); } else page.replaceChildren(...n.childNodes);
  if (mine) { const f = went.get(focus) || focus; if (f.isConnected && f !== document.activeElement) f.focus({ preventScroll: true }); }
  if (UI.markPage) UI.markPage();
};
/* something that measures the finished page or moves parts of it (js/travel.js) waits until the old page has become the new
   one: before that both are here, and the old one is out of its place. On a fresh page it waits too, until the page has been
   recorded as it was drawn: a room dressed first never looked the same again */
const later = [];
UI.afterSteady = fn => { if (UI.drawing) later.push(fn); else fn(); };
const render0 = UI.render;
UI.render = (fresh, ...rest) => {
  if (UI.drawing) { again = { fresh: fresh || (again && again.fresh) }; return; }
  const page = document.getElementById('view');
  UI.drawing = true; UI.steady = !fresh && !UI.steadyOff && drawn === UI.view && !!page && memo.has(page);
  const steady = UI.steady; let r;
  try { r = render0(fresh, ...rest); }
  finally { try { settle(); } finally { UI.drawing = false; UI.steady = false; } }
  drawn = UI.view;
  const v = document.getElementById('view'); if (v && !steady) record(v);
  for (const fn of later.splice(0)) { try { fn(); } catch (e) { console.error('steady', e); } }
  if (steady && DQ.emit) DQ.emit('steady');
  if (again && depth < 3) { const a = again; again = null; depth++; try { UI.render(a.fresh); } finally { depth--; } }
  again = null;
  return r;
};
})();
