/* Idlewick pixel art: polished batch 1 (docs/creature-polish.md): Big game (deer, cattle, goats, bears, seals) and the farm's cow, pig, goat and sheep.
   Reserved and loaded already (index.html; scripts/package-game.py inlines it; tests/art-pixel.cjs and
   tests/creature-polish.cjs load it) so batches running in parallel never edit the same file: draw here with the
   polished kit (A.POLISH, js/pixel_polish.js), following the exemplars in js/pixel_polish_0.js, and register each
   subject with A.POLISH.own(id, front, side, o). */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
})();
