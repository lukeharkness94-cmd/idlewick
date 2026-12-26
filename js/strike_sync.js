/* Idlewick: the sound lands when the swing lands (20 Nov 2026, owner feedback), now for every skill's real motion
   (skill realism, 27 Nov 2026; docs/skill-realism.md).
   One clock for the work scene. Each activity has a work spec (js/work_rig.js): beat work (chopping, mining, smithing,
   sawing, stitching...) repeats a whole number of swings per action, in step with the action's own clock; action work
   (fishing, thieving, hunting, capture, alchemy) plays one cycle per action. Every frame this works out where in the
   cycle we are, has the rig draw that frame, and then plays each of the cycle's sounds as the frame it belongs to
   appears: the axe's thunk on the frame the bit meets the notch, the float's plop as it lands and the splash as the
   rod strikes, the rasp of the push stroke and the lighter pull of the saw. A sound that marks the action's own end
   (the coin chink of a lifted purse, the alchemy flash) replaces the once-per-task sound, so nothing doubles up.
   Presentation only: action timing and rewards are untouched. Elapsed time drives everything, so refresh rate and
   frame drops change nothing; calm and reduced motion keep the sounds and hold the ready pose. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui;
const R = () => DQ.workRig;
/* the working stage inside #view (what '#view .activity-stage.working' finds), from a live list the browser keeps
   current, so a frame never searches the whole page (27 Nov 2026: that search was the biggest per-frame cost in a fight) */
let viewEl = null, stages = null, seenStage = null, seenAt = 0;
const findStage = () => { const v = document.getElementById('view'); if (v !== viewEl) { viewEl = v; stages = v ? v.getElementsByClassName('activity-stage') : null; }
  /* whether it shows is measured when it first appears and twice a second after: a measurement every frame made the browser
     lay the page out again each time (a third of the Mining page's work, 26 Dec 2026) */
  const t = performance.now(); if (seenStage && t - seenAt < 500 && seenStage.isConnected && seenStage.classList.contains('working')) return seenStage; seenStage = null;
  if (stages) for (const s of stages) if (s.classList.contains('working') && s.querySelector('.activity-scene')?.clientHeight) { seenStage = s; seenAt = t; return s; } return null; };
/* the cycle. An action that opens with a rest (a new tree or rock arriving, js/engine.js DQ.REST_MS) holds the ready
   pose through it, then works. Beat work divides the rest of the action into whole strikes: for trees and rocks a fixed
   number per item by how hard it is (owner, 6 Dec 2026: "hitting different minerals should require a different number
   of strikes to get 1 of"), from the spot's own base time, never quicker than a swing in 500 ms; other beat work
   about spec.beatMs a swing. Action work is one cycle. */
const STRIKE_MS = { mine: 800, wood: 900 };
DQ.strikesFor = (act, spec, work) => { if (!spec || spec.mode === 'action') return 1; const per = STRIKE_MS[act.kind];
  const n = per && D.NODE[act.kind + ':' + act.id] ? Math.max(2, Math.round(D.NODE[act.kind + ':' + act.id].t / per)) : Math.round(work / (spec.beatMs || 1200));
  return Math.max(1, per ? Math.min(n, Math.floor(work / 500)) : n); };
DQ.workCycle = (act, spec, now = Date.now()) => {
  const dur = act.dur, rest = Math.min(act.rest || 0, dur - 1), work = dur - rest, beats = DQ.strikesFor(act, spec, work), beat = work / beats;
  const all = Math.max(0, (now - act.t0) % dur);
  if (all < rest) return { beat, beats, elapsed: 0, t: spec.rest || 0, cycle: -1, resting: true };
  const elapsed = all - rest; return { beat, beats, elapsed, t: (elapsed % beat) / beat, cycle: Math.floor(elapsed / beat) };
};
/* how many of this item's strikes have landed (k of n): the progress bar fills a step at each one (ui_core.js) */
DQ.strikesDone = (act = DQ.act, now = Date.now()) => { const rig = DQ.workRig, spec = rig && act && act.dur && rig.specFor(act);
  if (!spec || spec.mode === 'action' || !(spec.beats || []).some(b => b.sfx)) return null;
  const c = DQ.workCycle(act, spec, now), at = spec.beats[0].at; if (c.resting) return { k: 0, n: c.beats };
  return { k: Math.max(0, Math.min(c.beats, Math.floor(c.elapsed / c.beat - at) + 1)), n: c.beats }; };
/* the sound each kind of work used to play once per finished task, kept quiet while its strike sound runs */
const TASK_SOUND = { wood: 'wood', mine: 'mine', fish: 'fish', thieve: 'thieve', alch: 'cast' };
let lastStage = null;
/* before Start (owner, 20 Dec 2026: "Stand ready at the spot"): the selected task's scene shows the hero at the spot in
   the rig's rest pose, tool lowered, placed once and drawn still (personality.js breathes and blinks them); no clock,
   no strikes, no sound. Start replaces the stage with the working one, which runs from the same pose. */
const ready = rig => {
  const v = document.getElementById('view'), w = v && v.querySelector('.activity-stage:not(.working) .scene-worker.ready'); if (!w) return;
  const sc = w.closest('.activity-scene'), stage = sc && sc.closest('.activity-stage'); if (!stage || stage._rig && stage._rig.worker === w && stage._rig.sc === sc) return;
  try { const act = { kind: sc.dataset.kind, id: sc.dataset.task, t0: 0, dur: 1, ready: true }, spec = rig.specFor(act); if (!spec) { stage._rig = { worker: w, sc }; return; }
    const r = rig.mount(stage, act, spec); if (!r) return; w.classList.add('ready', 'wr-rest'); r.ready = true; r.catchSprite = null; /* the catch stays in the water until a cast */ rig.show(r, spec.rest || 0);
  } catch (e) { stage._rig = { worker: w, sc }; }
};
const loop = () => {
  let act = DQ.act, stage = act && findStage(); const rig = R();
  /* no working stage in view: the farm's hoeing, while something grows and the Farming page is open (js/farm_scene.js) */
  /* the forge's anvil (js/forge.js): the hero at the anvil while a piece is built, else at rest beside it */
  if (!stage && DQ.forgeWork) { const fw = DQ.forgeWork(); if (fw) { act = fw.act; stage = fw.stage; } }
  if (!stage && DQ.farmWork) { const fw = DQ.farmWork(); if (fw) { act = fw.act; stage = fw.stage; } }
  const spec = rig && act && act.dur && rig.specFor(act);
  if ((!spec || !stage) && rig && !document.hidden) ready(rig);
  if (!spec || !stage || document.hidden) { DQ.strikeLive = null; if (rig) rig.live = null; lastStage = null; return; }
  let r = stage._rig;
  if (!r || r.act !== act || r.spec.id !== spec.id || !r.worker.isConnected || !r.sc.isConnected) { /* a burglary's next room may want another reach */ r = rig.mount(stage, act, spec); if (!r) { DQ.strikeLive = null; rig.live = null; return; } r.last = {}; }
  const c = DQ.workCycle(act, spec);
  /* (the engine re-bases act.t0 on every tick, so a new action shows as elapsed time starting again, never as a new t0:
     each strike counter falls back to -1 and the next swing plays) */
  if (stage !== lastStage || Math.abs(c.beat - (r.beat || 0)) > 1) {
    /* the body's lean (CSS) runs one loop per cycle, phase-locked to the action's start */
    lastStage = stage; r.beat = c.beat;
    stage.style.setProperty('--work-beat', Math.round(c.beat) + 'ms');
    r.worker.style.animationDuration = Math.round(c.beat) + 'ms'; r.worker.style.animationDelay = -Math.round(c.elapsed % c.beat) + 'ms';
    /* a fresh action: the strikes already behind us this cycle stay played */
    r.last = {}; for (const [j, b] of (spec.beats || []).entries()) r.last[j] = Math.floor(c.elapsed / c.beat - b.at);
  }
  /* through a rest the body keeps still in the ready pose (the lean starts again, in phase, with the first swing) */
  if (r.worker.classList.contains('wr-rest') !== !!c.resting) r.worker.classList.toggle('wr-rest', !!c.resting);
  if (rig.freeze != null) c.t = rig.freeze; /* tests and screenshots: hold one moment of the cycle */
  /* swings counted as they pass (a new cycle, or the elapsed time starting again with the next action) */
  if (c.cycle !== r.cyc || c.elapsed + 1 < (r.prevEl || 0)) r.swing = (r.swing || 0) + 1; r.cyc = c.cycle; r.prevEl = c.elapsed;
  r.t = c.t; r.cycleKey = r.swing; rig.live = r;
  /* the strikes this frame crosses; on a slow frame that skipped past one, the strike frame itself is shown with its
     sound (never a sound over the follow-through) */
  let strike = null, latest = -1;
  for (const [j, b] of (spec.beats || []).entries()) {
    const n = Math.floor(c.elapsed / c.beat - b.at);
    if (n === r.last[j]) continue;
    r.last[j] = n;
    if (n >= 0 && n + b.at >= latest) { latest = n + b.at; strike = b; }
  }
  const frame = rig.show(r, strike && rig.freeze == null ? strike.at : c.t);
  if (spec.heat) rig.heat(r, c.elapsed / act.dur);
  /* A late frame can show only one contact. Skip earlier crossed sounds rather than play them over the wrong pose. */
  DQ.strikeLive = (spec.beats || []).some(b => b.sfx) ? (TASK_SOUND[act.kind] || (spec.beats.find(b => b.replaces) || {}).replaces || spec.beats[0].sfx) : null;
  if (strike) {
    r.lastStrike = { sfx: strike.sfx, frame, want: rig.frameOf(strike.at), at: performance.now() };
    if (strike.sfx && DQ.sfxStrike) DQ.sfxStrike(strike.sfx);
    if (strike.fx) rig.burst(r, strike.fx);
    if (DQ.workScenes) DQ.workScenes.strike(r, strike);
  }
};
DQ.frame.add(loop); /* the shared animation clock (util.js) */
})();
