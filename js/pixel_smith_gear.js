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
/* Crafting's workbench (js/forge.js, owner 18 Dec 2026: "Matching bench in Crafting"; redrawn as a bowyer's bench the
   same day, owner's pick): a thick oak top with its end grain and pegged joints, four square legs with a shelf rail, a
   wooden leg vise on the right end (its chop, screw, handle and the guide at its foot), a drawknife and a rasp hung on the
   front rail, and on the shelf a spool of bowstring, a glue pot with its brush and curled shavings. Its top stands where
   the anvil's face does (rows 21 to 28), so the piece lies on it the same way. */
const OAK = ramp('#9a6a3c'), OAKD = ramp('#6e4626'), CHOP = ramp('#845630'), STRING = ramp('#e0d2a8'), IRON = ramp('#6a6e76'),
  STEEL = ramp('#9aa2ac', { gl: .8 }), POT = ramp('#5a4a3a'), GLUE = ramp('#c89030'), SHAVE = ramp('#e6c690');
A.workbenchBig = () => { const s = Spr(64, 64), grain = tone('#9a6a3c', '#2a1a10', .32), lit = tone('#9a6a3c', '#fff4dc', .45),
    peg = tone('#6e4626', '#1a0e08', .55), legLit = tone('#6e4626', '#fff4dc', .25);
  /* the legs, square, the near pair at the front, and the shelf rail between them */
  for (const x of [9, 46]) { s.rect(x, 28, 6, 32, OAKD); s.line(x, 29, x, 59, null, legLit); }
  s.rect(15, 46, 31, 3, OAKD); s.line(15, 46, 45, 46, null, legLit);
  s.rect(15, 56, 31, 2, OAKD);
  /* the shelf: a spool of bowstring, a glue pot with its brush, curled shavings */
  s.rect(17, 40, 2, 6, OAKD); s.rect(25, 40, 2, 6, OAKD); s.rect(19, 41, 6, 4, STRING);
  for (let x = 19; x < 25; x += 2) s.line(x, 41, x, 44, null, tone('#e0d2a8', '#6a5030', .35));
  s.rect(29, 41, 6, 5, POT); s.line(29, 41, 34, 41, null, tone('#c89030', '#ffffff', .15)); s.rect(30, 40, 4, 1, GLUE);
  s.line(33, 35, 33, 40, null, '#8a5a32'); s.fix(33, 34, '#3a2a20');
  /* shavings: little curls, each a lit top and a shaded hook */
  for (const [x, y] of [[38, 44], [42, 44], [40, 42]]) { s.fix(x, y, '#c8a070'); s.fix(x, y - 1, '#e6c690'); s.fix(x + 1, y - 2, '#f2dcae'); s.fix(x + 2, y - 1, '#e6c690'); s.fix(x + 2, y, '#c8a070'); s.fix(x + 1, y, '#a88050'); }
  /* the top: a thick slab, lit along its upper edge, its grain, the end grain on the left and the leg pegs */
  s.rect(2, 21, 58, 8, OAK);
  s.line(2, 21, 59, 21, null, lit); s.line(3, 22, 58, 22, null, tone('#9a6a3c', '#fff4dc', .2));
  for (const [x0, x1, y] of [[8, 22, 24], [27, 44, 24], [12, 36, 26], [40, 54, 26], [6, 18, 27], [24, 31, 27]]) s.line(x0, y, x1, y, null, grain);
  s.rect(2, 22, 3, 6, OAKD); s.fix(3, 24, peg); s.fix(3, 25, grain);
  for (const x of [11, 48]) { s.fix(x, 25, peg); s.fix(x + 1, 25, peg); }
  /* the front rail under the top, and the tools hung on it: a drawknife and a rasp */
  s.rect(15, 29, 31, 2, OAKD);
  s.fix(22, 31, '#3a2a20'); s.fix(38, 31, '#3a2a20');
  s.line(18, 32, 32, 32, STEEL); s.line(19, 33, 31, 33, STEEL); s.line(18, 32, 31, 32, null, '#e8eef4');
  s.rect(16, 32, 2, 5, OAKD); s.rect(32, 32, 2, 5, OAKD);
  s.rect(37, 32, 3, 2, OAKD); s.rect(37, 34, 3, 8, IRON);
  for (let y = 35; y < 42; y += 2) s.fix(38, y, '#3a3e46');
  /* the leg vise on the right end: the chop up the front of the leg, its screw and handle, the guide at its foot */
  s.rect(53, 20, 6, 32, CHOP); s.line(53, 20, 58, 20, null, lit); s.line(53, 21, 53, 51, null, tone('#845630', '#fff4dc', .3));
  s.rect(50, 52, 9, 2, OAKD);
  s.rect(59, 30, 2, 4, IRON); s.line(61, 26, 61, 37, STEEL); s.fix(61, 26, '#e8eef4');
  s.fix(55, 31, peg); s.fix(56, 31, peg); s.fix(55, 32, peg); s.fix(56, 32, peg);
  return s; };
})();
