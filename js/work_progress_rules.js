/* Idlewick: work shows its progress (polish stage 9, owner 29 Nov 2026: "the shrimp slowly cooks, the tree gets chips
   in it and falls after so many logs have chopped into it and then look through all of the other skills and see where
   similar polish could be added"). The pure rules: one timings table in seconds (T) and the decisions, with Node tests
   (tests/work-progress.cjs); js/work_progress.js draws them on the live work scene.
   - A tree you are chopping falls after a run of logs (T.fell.min..max, picked per tree by a seeded hash, never
     Math.random), leaves its stump, and a new one grows in its place.
   - A rock you are mining cracks with each ore and breaks after a run of ores (T.crumble), then a fresh one rises.
   - Anything made at a station (a shrimp on the fire, a bar on the anvil, a hide on the bench, a log on the saw, a rune
     on the slab, herbs in the mortar) shows its main ingredient laid over the finished piece, fading out in T.stages
     steps as the action runs: raw to cooked, bar to blade, hide to coif.
   The engine keeps the same runs (DQ.targetRunAt) and rests the hero for exactly the fall (DQ.REST_MS: total.fell and
   total.crumble in ms), so the new tree or rock is standing before the next swing.
   Presentation only: nothing here is saved or changes a roll, and nothing runs in a forecast, time away or a hidden
   window. */
(() => {
const Q = window.DQ || (window.DQ = {});
const T = {
  fell: { min: 5, max: 8, fall: .9, settle: .35, stump: .3, grow: .8, angle: 86 },
  crumble: { min: 6, max: 10, shake: .25, fall: .4, gone: .3, grow: .6, drop: .45 },
  stages: 4
};
/* a small seeded hash (FNV-1a) for a whole number in [a, b] */
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickInt = (seed, a, b) => a + hash(String(seed)) % (b - a + 1);
/* how many logs fell this tree (the n-th tree of this activity), how many ores break this rock */
const fellAt = (key, n) => pickInt('fell|' + key + '|' + n, T.fell.min, T.fell.max);
const breakAt = (key, n) => pickInt('break|' + key + '|' + n, T.crumble.min, T.crumble.max);
/* how much of the raw ingredient still shows: stepped, so the piece changes in a few visible stages, never a blur */
const rawShows = (frac, steps = T.stages) => { const f = Math.max(0, Math.min(1, +frac || 0)); return 1 - Math.min(steps, Math.floor(f * steps)) / steps; };
/* the ingredient to lay over the finished piece: the one the piece is made from (its raw form, a bar, a hide), else the
   first consumed input that has a picture */
const mainInput = (r, D) => { if (!r || !r.in || r.skill === 'exploration') return null; /* lunch isn't what's on the easel */ const ids = Object.keys(r.in).filter(id => D.ITEMS && D.ITEMS[id] && D.ITEMS[id].type !== 'tool');
  const out = Object.keys(r.out || {})[0] || '';
  return ids.find(id => id === 'raw_' + out || id.replace(/^raw_/, '') === out) || ids.find(id => /^(raw_|bar_|ore_|log_|hide|leather|herb_|crop_)/.test(id)) || ids[0] || null; };
/* the felled tree's phase at time t seconds after it began to fall: its angle, the stump left, and the new tree's growth */
const fallPose = t => { const F = T.fell; if (t < F.fall) { const k = t / F.fall; return { phase: 'fall', angle: F.angle * k * k, fade: 1, grow: 0 }; }
  const u = t - F.fall; if (u < F.settle) return { phase: 'fall', angle: F.angle, fade: 1 - u / F.settle, grow: 0 };
  if (u < F.settle + F.stump) return { phase: 'stump', angle: F.angle, fade: 0, grow: 0 };
  const g = (u - F.settle - F.stump) / F.grow; if (g < 1) return { phase: 'grow', angle: 0, fade: 0, grow: 1 - (1 - g) * (1 - g) };
  return { phase: 'stand', angle: 0, fade: 0, grow: 1 }; };
/* the broken rock: a shake, then it slumps and goes; a fresh one rises from the ground */
const breakPose = t => { const C = T.crumble; if (t < C.shake) return { phase: 'shake', dx: Math.round(Math.sin(t * 90)), sy: 1, fade: 1, grow: 0 };
  const u = t - C.shake; if (u < C.fall) { const k = u / C.fall; return { phase: 'break', dx: 0, sy: 1 - .55 * k, fade: 1 - k, grow: 0 }; }
  const v = u - C.fall; if (v < C.gone) return { phase: 'gone', dx: 0, sy: .45, fade: 0, grow: 0 };
  const g = (v - C.gone) / C.grow; if (g < 1) return { phase: 'grow', dx: 0, sy: 1, fade: 0, grow: 1 - (1 - g) * (1 - g) };
  return { phase: 'stand', dx: 0, sy: 1, fade: 0, grow: 1 }; };
const total = { fell: T.fell.fall + T.fell.settle + T.fell.stump + T.fell.grow, crumble: T.crumble.shake + T.crumble.fall + T.crumble.gone + T.crumble.grow };
Q.WORK_PROGRESS = { T, hash, fellAt, breakAt, rawShows, mainInput, fallPose, breakPose, total };
if (typeof module !== 'undefined') module.exports = Q.WORK_PROGRESS;
})();
