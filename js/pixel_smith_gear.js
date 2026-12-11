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
})();
