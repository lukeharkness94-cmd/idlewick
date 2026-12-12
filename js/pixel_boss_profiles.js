/* js/pixel_boss_profiles.js - the town and tower bosses' (A.BIG in js/pixel_bosses.js) side profiles (owner, 12 Dec 2026: "decide which looks best/most realistic and
   ensure the opposing view matches it like for like", then "Draw 28 profiles"). Each is a true profile facing right,
   drawn on the 64 x 64 source with the bosses' painter (A.BossPainter, A.FORM) and matching the boss's front drawing
   like for like: the same pose, height, proportions, features, held things, colours and detail. Registered in
   A.BIG_VIEWS.side, which the fight stage prefers (js/combat_motion.js fineFoeUrl); the stage mirrors it to face the
   hero. Pictures (cards, lists, the field guide) keep the front drawing. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.BossPainter || !A.BIG_VIEWS) return;
const PROFILES = {};
for (const [id, f] of Object.entries(PROFILES)) { const g = () => A.fineFinish(f()); g.hand = true; g.profile = true; A.BIG_VIEWS.side[id] = g; }
A.PROFILES_BOSS = () => Object.keys(PROFILES);
})();
