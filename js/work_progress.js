/* Idlewick: work shows its progress (polish stage 9; rules and timings in js/work_progress_rules.js). Draws on the live
   work scene (js/work_rig.js `live`), from state kept here, every frame of the one clock (DQ.frame), so a page redraw in
   the middle of a fall picks up where it was:
   - the tree: after its run of logs a copy of its picture topples away from the hero (slow, then fast), the tree itself
     is cut down to its own stump, and a new one grows in from the base; the notch and chips start again
   - the rock: after its run of ores it shakes, slumps and goes, and a fresh one rises from the ground
   - a station's piece: its main ingredient (raw shrimp, a bronze bar, a hide) lies over the finished piece and fades in
     steps as the action runs, so each cook visibly turns raw to done
   Under Reduce effects and reduced motion nothing topples or rises and a station's piece shows finished;
   nothing here runs in a forecast, time away or a hidden window, and nothing is saved. */
(() => {
const Q = window.DQ, D = Q.data, P = Q.WORK_PROGRESS;
if (!Q.workRig || !Q.frame || !P) return;
const R = () => Q.workRig, now = () => performance.now() / 1000;
const calm = () => (R().calm ? R().calm() : false);
const st = { key: null, n: 0, tree: 0, at: 0, t0: -1, kind: null };
const keyOf = a => (a ? a.kind + ':' + a.id : null);
const reset = a => Object.assign(st, { key: keyOf(a), kind: a && a.kind, n: 0, tree: 0, at: a ? (a.kind === 'mine' ? P.breakAt(keyOf(a), 0) : P.fellAt(keyOf(a), 0)) : 0, t0: -1 });
const live = () => { const r = R().live; return r && r.sc && r.sc.isConnected ? r : null; };
const quiet = () => document.hidden || Q.forecasting || (Q.sim && Q.sim.on);
/* the engine says when a run of logs fells the tree or a run of ores breaks the rock (DQ.targetRunAt), and rests the
   hero while it falls and the new one comes (DQ.REST_MS) */
Q.on('targetdone', e => { if (quiet() || !e) return; const r = live(); if (!r || !r.act || e.kind !== r.act.kind || e.id !== r.act.id) return;
  if (st.key !== keyOf(r.act)) reset(r.act); st.tree = e.n; st.n = 0; if (calm()) return;
  st.t0 = now(); Q.workScenes && Q.workScenes.resetTarget && Q.workScenes.resetTarget(); wake(); });
Q.on('workcycle', e => { if (quiet() || !e || !(e.quantity > 0) || st.t0 >= 0) return; const r = live(); if (r && r.act && e.kind === r.act.kind && e.id === r.act.id && st.key === keyOf(r.act)) st.n += e.quantity; });

/* ---------- the tree and the rock ---------- */
/* copies sit beside the picture in its own wrapper, so they share its box */
const copyOf = (tgt, img, cls) => { const host = img.parentElement; let c = host.querySelector(':scope > img.' + cls); if (!c) { c = img.cloneNode(); c.className = cls; c.removeAttribute('id'); c.alt = ''; c.setAttribute('aria-hidden', 'true'); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(c); }
  Object.assign(c.style, { position: 'absolute', left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: img.offsetWidth + 'px', height: img.offsetHeight + 'px', maxWidth: 'none', pointerEvents: 'none', imageRendering: 'pixelated' }); return c; };
const clear = tgt => { if (!tgt) return; tgt.querySelectorAll('img.wp-fall,img.wp-raw').forEach(e => e.remove()); const img = tgt.querySelector('img'); if (img) { img.style.clipPath = ''; img.style.transform = ''; img.style.opacity = ''; img.style.transformOrigin = ''; } };
const drawTree = (tgt, img, t) => { const p = P.fallPose(t);
  if (p.phase === 'stand') { clear(tgt); return false; }
  const c = copyOf(tgt, img, 'wp-fall'); c.style.transformOrigin = '50% 100%'; c.style.transform = `rotate(${p.angle.toFixed(2)}deg)`; c.style.opacity = p.fade.toFixed(3); if (p.fade <= 0) c.style.visibility = 'hidden'; else c.style.visibility = '';
  /* the stump: the bottom of the tree's own picture */
  if (p.phase === 'grow') { img.style.clipPath = ''; img.style.transformOrigin = '50% 100%'; img.style.transform = `scale(${(.25 + .75 * p.grow).toFixed(3)})`; img.style.opacity = Math.min(1, p.grow * 1.6).toFixed(3); }
  else { img.style.clipPath = 'inset(88% 0 0 0)'; img.style.transform = ''; img.style.opacity = ''; }
  return true; };
const drawRock = (tgt, img, t) => { const p = P.breakPose(t);
  if (p.phase === 'stand') { clear(tgt); return false; }
  const c = copyOf(tgt, img, 'wp-fall'); c.style.transformOrigin = '50% 100%'; c.style.transform = `translateX(${p.dx}px) scale(${(1 + (1 - p.sy) * .35).toFixed(3)},${p.sy.toFixed(3)})`; c.style.opacity = p.fade.toFixed(3);
  if (p.phase === 'grow') { img.style.transformOrigin = '50% 100%'; img.style.transform = `translateY(${((1 - p.grow) * 40).toFixed(1)}%)`; img.style.opacity = p.grow.toFixed(3); }
  else { img.style.opacity = '0'; img.style.transform = ''; }
  return true; };

/* ---------- a station's piece: the ingredient fading as the action runs ---------- */
const drawPiece = (r, tgt, img) => { const rec = D.RECIPES[r.act.id], inId = P.mainInput(rec, D); if (!inId || !Q.pixelArt || !Q.pixelArt.itemUrl) return false;
  const c = copyOf(tgt, img, 'wp-raw'); const url = Q.pixelArt.itemUrl(inId); if (url && c.dataset.item !== inId) { c.src = url; c.dataset.item = inId; }
  const frac = Q.workFrac ? Q.workFrac() : 0; const o = P.rawShows(frac); if (c.style.opacity !== String(o)) c.style.opacity = String(o); return true; };

/* ---------- the clock ---------- */
let on = false;
const frame = () => { const r = live(); if (!r || !r.act || quiet()) { on = false; return false; }
  const tgt = r.sc.querySelector(':scope > .scene-target'), img = tgt && tgt.querySelector('img:not(.wp-fall):not(.wp-raw)'); if (!img) return;
  if (st.key !== keyOf(r.act)) { clear(tgt); reset(r.act); }
  /* under Reduce effects the piece shows finished and nothing keeps the clock going */
  if (calm()) { clear(tgt); st.t0 = -1; on = false; return false; }
  if (r.act.kind === 'recipe') { if (tgt.classList.contains('on-station')) drawPiece(r, tgt, img); return; }
  if (st.t0 < 0) return;
  const t = now() - st.t0, busy = r.act.kind === 'mine' ? drawRock(tgt, img, t) : r.act.kind === 'wood' ? drawTree(tgt, img, t) : false;
  if (!busy) { st.t0 = -1; st.n = 0; st.tree++; st.at = r.act.kind === 'mine' ? P.breakAt(st.key, st.tree) : P.fellAt(st.key, st.tree); } };
const wake = () => { if (on) return; on = true; Q.frame.add(frame); };
Q.on('act', () => wake()); Q.on('workcycle', () => wake());
const render0 = Q.ui && Q.ui.render; if (render0) Q.ui.render = (...a) => { const x = render0(...a); if (Q.act) wake(); return x; };
Q.workProgress = { state: () => ({ ...st, falling: st.t0 >= 0 }), wake };
})();
