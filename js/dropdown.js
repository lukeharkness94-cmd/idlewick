/* Idlewick: the one game-styled dropdown (owner, 29 Nov 2026: "dropdowns should only be used where there are multiple
   options to take in the category - 'bait' > dropdown 'different types of bait'"; native <select> and <details> stay
   banned). One dropdown per choice category (Bait, Method, Lure...), labelled with the category's name; its options are
   the choices in that category. Only for a category with more than one option you can pick or see locked; a single
   option is a plain label or button, and two or three always-visible buttons often read better. Closed it reads
   "Method: Live bait".
   UI.dropdown({ id, label, value, options: [{ value, label, icon, note, locked, lvl, tip }], act: { do, a } })
   Closed: a bevel button with the current choice's picture, name and a caret. Open: a small pixel-framed list of
   options with pictures, names and one-line notes; a locked option shows a lock and its level, never its name.
   Choosing calls UI.DO[act.do](act.a, value). Keyboard: Enter/Space/ArrowDown open, arrows move, Enter/Space choose,
   Escape closes; role=listbox/option. A click outside closes it. Nothing scrolls the page: the list is placed with
   position: fixed beside its button and follows it if a panel scrolls. Motion is opacity/transform only, and none under calm or reduced motion. */
(() => {
const DQ = window.DQ, UI = DQ.ui || (DQ.ui = {}), esc = DQ.esc;
UI.ddOpen = null;
UI.dropdown = ({ id, label, value, options, act }) => {
  if (options.length < 2) throw new Error('UI.dropdown needs a category with several options');
  const cur = options.find(o => o.value === value && !o.locked) || options.find(o => !o.locked) || options[0];
  const opt = (o, i) => o.locked
    ? `<li class="lw-dd-opt locked" role="option" aria-disabled="true" aria-selected="false" tabindex="-1" data-i="${i}" aria-label="Opens at level ${o.lvl}">${DQ.ico('lock')}<span><b>Lv ${o.lvl}</b></span></li>`
    : `<li class="lw-dd-opt ${o.value === cur.value ? 'on' : ''}" role="option" aria-selected="${o.value === cur.value}" tabindex="-1" data-i="${i}" data-value="${esc(o.value)}"${o.tip ? ` data-tip="text:${esc(o.tip)}"` : ''}>${o.icon || ''}<span><b>${esc(o.label)}</b>${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></li>`;
  /* the closed button reads on one line, "Seasoning: Plain"; an option's note shows in the open list (visual sweep, 7 Dec 2026) */
  return `<div class="lw-dropdown" data-dd="${esc(id)}" data-do-act="${esc(act.do)}" data-act-a="${esc(act.a)}">
    <button type="button" class="btn sm lw-dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(label)}: ${esc(cur.label)}"${cur.tip ? ` data-tip="text:${esc(cur.tip)}"` : ''}>${cur.icon || ''}<span><b><span class="lw-dd-k">${esc(label)}:</span> ${esc(cur.label)}</b></span><i class="lw-dd-caret" aria-hidden="true"></i></button>
    <ul class="lw-dd-list" role="listbox" aria-label="${esc(label)}" hidden>${options.map(opt).join('')}</ul></div>`;
};
if (typeof document === 'undefined') return;
const zoom = () => DQ.zoom || 1;
const place = dd => { const btn = dd.querySelector('.lw-dd-btn'), list = dd.querySelector('.lw-dd-list'), r = btn.getBoundingClientRect(), z = zoom();
  /* the page may be zoomed (js/scale.js): fixed coordinates are in page pixels */
  const margin = 6, gap = 4, above = r.top - margin, below = innerHeight - r.bottom - margin;
  list.style.minWidth = Math.round(Math.min(r.width, innerWidth - 2 * margin) / z) + 'px';
  const useBelow = list.scrollHeight * z + gap <= below || below >= above;
  list.style.maxHeight = Math.max(0, (Math.max(useBelow ? below : above, 0) - gap) / z) + 'px';
  const width = list.offsetWidth * z;
  const left = Math.max(margin, Math.min(r.left, innerWidth - margin - width));
  const top = useBelow ? r.bottom + gap : r.top - list.offsetHeight * z - gap;
  list.style.left = Math.round(left / z) + 'px';
  list.style.top = Math.round(top / z) + 'px';
  list.classList.toggle('lw-dd-up', !useBelow);   /* a list placed above its button unfolds upward */
};
const close = (focusBtn) => { const dd = UI.ddOpen && document.querySelector(`.lw-dropdown[data-dd="${CSS.escape(UI.ddOpen)}"]`); UI.ddOpen = null; if (!dd) return;
  const list = dd.querySelector('.lw-dd-list'); list.hidden = true; dd.classList.remove('open'); const btn = dd.querySelector('.lw-dd-btn'); btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus({ preventScroll: true }); };
/* opening motion (owner, 18 Dec 2026): the list unfolds downward over 0.15 s while its options cascade in, 20 ms apart and
   all in by 0.12 s; closing is instant; none under calm or reduced motion (css/control_language.css, end), and the quest
   row's picker keeps its own look. A list reopened by a redraw does not replay it. */
const MOTION = { unfold: 150, step: 20, cascade: 120 };
const unfold = (dd, list) => { if (dd.dataset.dd === 'questrow') return; const opts = list.querySelectorAll('.lw-dd-opt'), step = Math.min(MOTION.step, opts.length > 1 ? MOTION.cascade / (opts.length - 1) : 0);
  opts.forEach((o, i) => o.style.setProperty('--dd-delay', Math.round(i * step) + 'ms')); list.style.setProperty('--dd-unfold', MOTION.unfold + 'ms');
  list.classList.remove('lw-dd-anim'); void list.offsetWidth; list.classList.add('lw-dd-anim'); clearTimeout(list._ddT); list._ddT = setTimeout(() => list.classList.remove('lw-dd-anim'), MOTION.unfold + MOTION.cascade + 200); };
UI.ddMotion = MOTION;
const open = (dd, focusSel, again) => { if (UI.ddOpen && UI.ddOpen !== dd.dataset.dd) close(); UI.ddOpen = dd.dataset.dd; const list = dd.querySelector('.lw-dd-list'); list.hidden = false; dd.classList.add('open'); if (!again) unfold(dd, list);
  dd.querySelector('.lw-dd-btn').setAttribute('aria-expanded', 'true'); DQ.hideTip?.(); place(dd); if (focusSel) (list.querySelector('.lw-dd-opt.on') || list.querySelector('.lw-dd-opt:not(.locked)'))?.focus({ preventScroll: true }); };
const choose = (dd, li) => { if (!li || li.classList.contains('locked')) return; const v = li.dataset.value, fn = UI.DO && UI.DO[dd.dataset.doAct]; close(true); if (fn) fn(dd.dataset.actA, v); };
document.addEventListener('click', e => { const t = e.target; if (!t.closest) return;
  const btn = t.closest('.lw-dd-btn'), li = t.closest('.lw-dd-opt'), dd = t.closest('.lw-dropdown');
  if (btn && dd) { e.preventDefault(); e.stopPropagation(); if (UI.ddOpen === dd.dataset.dd) close(); else open(dd, false); return; }
  if (li && dd) { e.preventDefault(); e.stopPropagation(); choose(dd, li); return; }
  if (UI.ddOpen && !dd) close(); }, true);
document.addEventListener('keydown', e => { const t = e.target, dd = t && t.closest && t.closest('.lw-dropdown'); if (!dd) { if (e.key === 'Escape' && UI.ddOpen) close(); return; }
  const opts = [...dd.querySelectorAll('.lw-dd-opt')], i = opts.indexOf(t);
  if (t.matches('.lw-dd-btn')) { if (e.key === 'Escape' && UI.ddOpen) { e.preventDefault(); e.stopPropagation(); close(true); } else if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); open(dd, true); } return; }
  if (i < 0) return;
  const move = d => { let j = i; do { j = (j + d + opts.length) % opts.length; } while (opts[j].classList.contains('locked') && j !== i); opts[j].focus({ preventScroll: true }); };
  if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  else if (e.key === 'Home') { e.preventDefault(); opts.find(o => !o.classList.contains('locked'))?.focus({ preventScroll: true }); }
  else if (e.key === 'End') { e.preventDefault(); [...opts].reverse().find(o => !o.classList.contains('locked'))?.focus({ preventScroll: true }); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); choose(dd, t); }
  else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } close(e.key === 'Escape'); } }, true);
/* the page redraws: a list that was open stays open on its new button; scrolling or resizing closes it */
if (UI.render) { const r0 = UI.render; UI.render = function (...a) { const id = UI.ddOpen, r = r0.apply(this, a); if (id) { const dd = document.querySelector(`.lw-dropdown[data-dd="${CSS.escape(id)}"]`); UI.ddOpen = null; if (dd) open(dd, false, true); } return r; }; }
addEventListener('resize', () => close(), { passive: true });
/* a panel scrolling under it keeps the list beside its button; it closes only if the button leaves the window */
document.addEventListener('scroll', () => { if (!UI.ddOpen) return; const dd = document.querySelector(`.lw-dropdown[data-dd="${CSS.escape(UI.ddOpen)}"]`); if (!dd) return; const r = dd.querySelector('.lw-dd-btn').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) close(); else place(dd); }, { passive: true, capture: true });
})();
