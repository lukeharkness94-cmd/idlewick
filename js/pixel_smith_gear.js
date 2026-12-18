/* Idlewick pixel art: Smithing's anvils and hammers on the 64 x 64 grid (AGENTS.md: every sprite is drawn on a 64 x 64
   source; the shop's smith-gear shelf showed the 16 x 16 sprites at 4x). One silhouette per ladder in the metal's own
   colour, lit from the top left, each part outlined in its darkest colour: the anvil has its horn, a face with the hardy
   and pritchel holes, a waist and a splayed foot on a wooden stump; the hammer a cross-peen head set square on a
   hardwood haft with a leather wrap. From mithril up the metal carries a worked band. The function smithGearBig(kind, i,
   col) on the pixel-art kit returns the sprite; js/smith_workshop.js shows it at 64 px. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr) return;
const { Spr, ramp, mix } = A;
const metal = c => ramp(c, { gl: .8 }), WOOD = ramp('#8a5a32'), DARK = ramp('#4a3a30'), LEATHER = ramp('#6a3e26');
const tone = (c, to, k) => mix ? mix(c, to, k) : c;
const anvil = (s, col, i) => {
  const m = metal(col), hi = tone(col, '#ffffff', .55), sh = tone(col, '#101018', .45);
  /* the stump it stands on */
  s.rect(14, 50, 36, 10, WOOD); for (let x = 16; x < 48; x += 5) s.line(x, 51, x + 1, 58, null, tone('#8a5a32', '#2a1a10', .35));
  /* foot, waist, body */
  s.poly([[16, 50], [48, 50], [44, 44], [20, 44]], m);
  s.rect(24, 32, 16, 12, m);
  s.poly([[24, 32], [20, 30], [20, 34], [24, 36]], m); s.poly([[40, 32], [44, 30], [44, 34], [40, 36]], m);
  /* face and horn */
  s.rect(14, 22, 40, 10, m);
  s.poly([[14, 22], [4, 22], [10, 27], [14, 31]], m);
  s.rect(54, 22, 4, 7, m);
  /* the face's lit edge and the holes */
  s.line(5, 22, 57, 22, null, hi); s.line(15, 23, 52, 23, null, hi);
  s.rect(44, 25, 3, 3, DARK); s.fix(49, 26, sh); s.fix(50, 26, sh);
  s.line(14, 31, 54, 31, null, sh);
  if (i >= 3) { s.line(24, 38, 39, 38, null, hi); s.line(24, 39, 39, 39, null, sh); }
};
const hammer = (s, col, i) => {
  const m = metal(col), hi = tone(col, '#ffffff', .55), sh = tone(col, '#101018', .45);
  /* the haft runs from the bottom left up to the head, three pixels thick, with a leather wrap at the grip */
  const H = (x0, y0, x1, y1, r) => { for (let k = -1; k <= 1; k++) s.line(x0 + k, y0, x1 + k, y1, r); };
  H(10, 56, 40, 26, WOOD); H(10, 56, 18, 48, LEATHER);
  for (let v = 0; v < 3; v++) s.line(10 + v * 3, 55 - v * 3, 12 + v * 3, 57 - v * 3, null, tone('#6a3e26', '#1a0e08', .4));
  /* the head square across the haft: a broad striking face up-left, the peen tapering down-right */
  const k = Math.SQRT1_2, c = [40, 24], p = [k * 14, k * 14], h = [k * 6, -k * 6], P = (a, b) => [c[0] + a * p[0] + b * h[0], c[1] + a * p[1] + b * h[1]];
  const R = (a, b) => P(a, b).map(Math.round);
  s.poly([P(-1, 1), P(-1, -1), P(.45, -1), P(1, -.45), P(1, .45), P(.45, 1)], m);
  s.poly([P(-1.12, 1.1), P(-1.12, -1.1), P(-.92, -1.1), P(-.92, 1.1)], m);
  /* light on the top edge, shade under it, the eye where the haft goes in */
  s.line(...R(-1, 1), ...R(.45, 1), null, hi);
  s.line(...R(-1, -1), ...R(.45, -1), null, sh);
  s.fix(40, 24, '#2a2228'); s.fix(41, 23, '#2a2228');
  if (i >= 3) { s.line(...R(-.2, 1), ...R(-.2, -1), null, hi); s.line(...R(-.1, 1), ...R(-.1, -1), null, sh); }
};
A.smithGearBig = (kind, i, col) => { const s = Spr(64, 64); (kind === 'anvil' ? anvil : hammer)(s, col, i); return s; };
/* Crafting's workbench (js/forge.js, owner 18 Dec 2026: "Matching bench in Crafting"): a thick oak top on two splayed
   trestle legs with a stretcher, a wooden vise on its right end, a shelf below with a mallet, a coil of bowstring and a
   few shavings. Its top stands where the anvil's face does (rows 22 to 28), so the piece lies on it the same way. */
const OAK = ramp('#9a6a3c'), OAKD = ramp('#6e4626'), STRING = ramp('#d8c8a0'), IRON = ramp('#6a6e76');
A.workbenchBig = () => { const s = Spr(64, 64), grain = tone('#9a6a3c', '#2a1a10', .35), dark = tone('#6e4626', '#1a0e08', .4);
  /* the legs: two trestles, each a splayed pair seen end-on, and the stretcher between them */
  s.poly([[9, 29], [15, 29], [13, 60], [6, 60]], OAKD); s.poly([[49, 29], [55, 29], [58, 60], [51, 60]], OAKD);
  s.rect(12, 44, 40, 4, OAKD); s.line(12, 47, 51, 47, null, dark);
  /* the shelf on the stretcher: a mallet, a coil of bowstring, shavings */
  s.rect(17, 40, 10, 4, OAK); s.rect(26, 41, 8, 2, OAKD); s.line(18, 41, 25, 41, null, tone('#9a6a3c', '#ffffff', .3));
  s.ell(42, 41, 4, 3, STRING); s.erase(42, 41); s.erase(41, 41); s.erase(43, 41);
  s.fix(36, 43, '#e0c08a'); s.fix(37, 42, '#e0c08a'); s.fix(47, 43, '#d8b47c');
  /* the top: a thick plank with its grain and end grain */
  s.rect(3, 22, 58, 7, OAK);
  for (const [x0, x1, y] of [[6, 24, 24], [28, 50, 24], [10, 38, 26], [42, 58, 26], [20, 34, 27]]) s.line(x0, y, x1, y, null, grain);
  s.line(3, 22, 60, 22, null, tone('#9a6a3c', '#ffffff', .4));
  s.rect(3, 23, 2, 5, OAKD);
  /* the vise on the right end: its jaw below the top, the screw and its tommy bar */
  s.rect(55, 29, 6, 9, OAKD); s.line(55, 37, 60, 37, null, dark);
  s.rect(51, 32, 4, 2, IRON); s.line(52, 29, 52, 36, IRON); s.fix(52, 29, tone('#6a6e76', '#ffffff', .5));
  return s; };
})();
