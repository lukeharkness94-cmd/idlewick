/* Idlewick: the title moment, one component for every short title (polish stages 1 and 5; docs/polish-pass.md, "Every
   action answered": the big ones get a short title moment that takes no clicks). Stage 1's milestone levels and rarest
   finds (js/weight.js) and stage 5's new day, season, region and chapter (js/time.js) all come through here, so:
   - only one title is ever on screen; the others wait in one queue, at most one per kind, and the next is chosen by
     DQ.TIME.queueNext (a region you just reached, then a chapter, the season, a milestone level, the day, a find);
   - a title waits behind a pop-up, the story screen, the opening or a fight on the combat stage, and is let go if it
     waits too long (DQ.TIME.T.queue);
   - it rises in, holds and fades (ease-out, no bounce), 1.5 to 3 s, lets every click through, and a click or a key
     finishes it at once;
   - under Reduce effects and reduced motion it shows still and complete for the same time;
   - nothing in a simulation, a forecast, time away or a hidden window.
   A caller hands it the moment: { type, cls, col, times, html(), sound(), picture(art, still) -> stop, onShow(still),
   valid() }. It never touches the save or draws from Math.random. tests/polish-weight.cjs, tests/polish-time.cjs. */
(() => {
const DQ = window.DQ, UI = DQ.ui, S = () => DQ.S, R = DQ.TIME;
if (!R) return;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const popup = () => !!document.querySelector('.modal, .story-stage, .encounter-moment, #intro:not([hidden])');
const fight = () => UI.view === 'combat' && !!DQ.act && DQ.act.kind === 'fight';
const gate = () => R.gate({ sim: !!(DQ.sim && DQ.sim.on), forecasting: !!DQ.forecasting, hidden: document.hidden, calm: calm(), popup: popup(), fight: fight(), opening: !!(DQ.introLive && DQ.introLive()) });
const page = v => DQ.toPage ? DQ.toPage(v) : v;
const shown = el => !!el && el.isConnected && el.getClientRects().length > 0 && (r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth)(el.getBoundingClientRect());
const ms = s => Math.round(s * 1000);

const stats = { shown: 0, queued: 0, dropped: 0, stale: 0, finished: 0, byType: {} };
const log = [];
let showing = null, queue = [];

/* at the top of the page, centred over the main view, clear of the menus */
const place = el => {
  const v = document.getElementById('view'), r = v && shown(v) ? v.getBoundingClientRect() : { left: 0, width: innerWidth, top: 60 };
  const top = Math.max(r.top, 0) + (innerWidth <= 860 ? 8 : 14);
  Object.assign(el.style, { left: page(r.left + r.width / 2) + 'px', top: page(top) + 'px' });
};
const show = m => {
  const times = m.times, still = calm();
  const el = document.createElement('div'); el.className = 'lw-moment ' + (m.cls || m.type);
  el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  if (m.col) el.style.setProperty('--lwm-c', m.col);
  el.innerHTML = m.html(); document.body.appendChild(el); place(el);
  stats.shown++; stats.byType[m.type] = (stats.byType[m.type] || 0) + 1;
  const rec = { type: m.type, id: m.id || null, at: performance.now(), still, text: el.textContent.trim(), end: null, ms: null }; log.push(rec); if (log.length > 40) log.shift();
  let stop = null; const art = el.querySelector('.lwm-art');
  if (m.picture && art) { try { stop = m.picture(art, still); } catch (e) { console.error('title picture', e); } }
  if (m.sound) { try { m.sound(); } catch (e) {} }
  if (m.onShow) { try { m.onShow(still); } catch (e) {} }
  let done = false, timer = 0, anim = null;
  const end = why => { if (done) return; done = true; rec.end = typeof why === 'string' ? why : 'time'; rec.ms = Math.round(performance.now() - rec.at); clearTimeout(timer); if (stop) { try { stop(); } catch (e) {} } el.remove(); if (showing === entry) showing = null; setTimeout(flush, 0); };
  const entry = { el, m, still, finish: end }; showing = entry;
  if (still) { timer = setTimeout(() => end('time'), ms(times.total)); return entry; }
  const k1 = times.in / times.total, k2 = (times.in + times.hold) / times.total, out = 'cubic-bezier(.16,1,.3,1)';
  anim = el.animate([{ opacity: 0, translate: '-50% -10px', easing: out }, { opacity: 1, translate: '-50% 0', offset: k1 }, { opacity: 1, translate: '-50% 0', offset: k2, easing: out }, { opacity: 0, translate: '-50% -6px' }],
    { duration: ms(times.total), easing: 'linear', fill: 'both' });
  anim.onfinish = () => end('done'); anim.oncancel = () => end('cancel');
  return entry;
};
/* ask for a title: 'drop' (nothing now), 'queue' (it waits for a pop-up or a fight), 'busy' (it waits for the title on
   screen), 'show' or 'still' */
/* one notification hierarchy (owner, 7 Dec 2026): no title card stands on its own. A new day and the season turn
   are silent (the season stays in the scene art); a first arrival folds into the road-opens moment, a chapter into the
   quest's own moment, a milestone level and a first find into their toast. A milestone keeps its chord and a find its
   chime; nothing else is shown. */
const FOLDED = { day: 'silent', season: 'silent', region: 'fold', chapter: 'fold', level: 'sound', find: 'sound' };
const request = m => {
  const f = FOLDED[m.type];
  if (f) { stats.folded = (stats.folded || 0) + 1; if (f === 'sound' && m.sound && gate() !== 'drop') { try { m.sound(); } catch (e) {} } return 'drop'; }
  const g = gate();
  if (g === 'drop') { stats.dropped++; return 'drop'; }
  if (g === 'queue' || showing) { queue = R.queueAdd(queue, m, performance.now()); stats.queued++; return g === 'queue' ? 'queue' : 'busy'; }
  show(m); return g;
};
const flush = () => {
  if (showing || !queue.length) return;
  const n = queue.length; queue = R.queueReady(queue, performance.now()).filter(x => !x.valid || x.valid()); stats.stale += n - queue.length;
  if (!queue.length) return;
  const g = gate(); if (g === 'queue' || g === 'drop') return;
  const m = R.queueNext(queue); queue = queue.filter(x => x !== m); show(m);
};
const finish = why => { if (showing) { stats.finished++; showing.finish(why || 'finish'); } };
/* a click or a key finishes the title on screen (it never holds the click back: the title lets clicks through) */
document.addEventListener('pointerdown', () => finish('pointer'), { capture: true, passive: true });
document.addEventListener('keydown', e => { if (!e.repeat) finish('key ' + e.key); }, { capture: true, passive: true });
const close0 = DQ.closeModal; if (close0) DQ.closeModal = (...a) => { const r = close0(...a); if (queue.length) setTimeout(flush, 320); return r; };
DQ.on('act', () => { if (queue.length) setTimeout(flush, 0); });
DQ.on('ui', () => { if (queue.length && !showing) flush(); });

DQ.titleMoment = {
  request, flush, finish, gate, stats, log,
  showing: () => showing && { type: showing.m.type, id: showing.m.id || null, level: showing.m.level, still: showing.still, text: showing.el.textContent.trim() },
  queued: () => queue.map(q => ({ type: q.type, id: q.id || null, level: q.level, rank: q.rank })),
  /* tests: drop whatever waits */
  clear: () => { queue = []; finish(); }
};
})();
