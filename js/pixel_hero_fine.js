/* Idlewick pixel art: the hero, one hand-drawn 72 x 96 figure (owner, 5 Dec 2026: one pixel size everywhere, "the
   fine look of the 64 x 64 items"; the hero is drawn natively at three times the old 24 x 32 grid, never scaled up).
   Every hero picture is this drawing at 1 or 2 page px per art pixel: the paper doll, the work scenes (1x), the house
   (1x or 2x), the fight stage (1x or 2x), the opening's walk, the scout and track scenes and the title card. Its logical
   size stays 24 x 32 (A.setLogical through A.fineUrl), so every layout, ground line and work-rig joint keeps its place;
   one logical pixel is a 3 x 3 patch of art pixels and the drawing uses all nine.
   Same design as the small hero (pixelart.js hero/heroSide, still used for townsfolk and the debug switch
   localStorage idlewick.fine = '0'): the chibi with a big round head, eyes three pixels wide with a catchlight, a swept
   fringe, a short body and chunky boots; the same options (face, skin, hair, tunic, helm, body, legs, shield, weapon,
   cape, expr; the side view's posture, walk, sling, arm, noArm) and the same gear vocabulary: armour by kind (plate,
   vest, robe, chaps; helm, horned, coif, hood, crown; shield) and weapons by kind (sword, cutlass, dagger, hammer, axe,
   bow, staff, and the newer throwing knives, crossbow and wand), each in its own metal or colour.
   front72(o) faces the viewer; side72(o) faces right: postures stand, crouch, kneel and sit (WORK_POSTURE: the head
   and chest drop 3, 6 and 6 logical px), o.walk 0-3 for the stride (contact, passing, contact, passing) with the
   weapon slung across the back, o.arm for the near arm hanging at the side. Drawn in code, top-left light, outlined
   one art pixel wide in each material's darkest colour (docs/pixel-art-style.md). */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr) return;
const { ramp, mix, R, SKIN, HAIR, INK, sphere } = A;
const spec = v => !v ? null : typeof v === 'string' ? { type: null, col: (R[v] || R.bronze).base } : v;
const metal = c => ramp(c, { gl: .72 }), soft = c => ramp(c);
const blush = sk => mix(sk.base, '#e0606a', .4), freck = sk => mix(sk.base, '#8a4a2a', .45);
/* soft sphere light (owner, 5 Dec 2026, direction A; docs/creature-polish.md): the light from the top left, a small
   highlight, a one-pixel checker where two light steps meet, never hard bands across a big form. (X, Y) are fine pixels. */
const softLv = (nx, ny, X, Y) => { const d = nx * nx + ny * ny, nz = Math.sqrt(Math.max(0, 1 - d)), v = (nx * -.55 + ny * -.7) * .8 + nz * .45, c = (X + Y) & 1;
  return v > .9 ? 4 : v > .56 ? 3 : v > .48 ? (c ? 3 : 2) : v > .06 ? 2 : v > -.04 ? (c ? 2 : 1) : 1; };
const W = 72, H = 96, KF = 3; /* art pixels; KF art px per logical px */
const STRING = '#efe4c8', SHUT = '#5a2a2a', THROAT = '#3a1a24';

/* ---------- a painter on the 72 x 96 grid, in continuous coordinates (a pixel X covers X .. X + 1) ----------
   At M > 1 (the house shows the hero at 2x or 3x of this drawing: js/hearth_walk.js, owner 5 Dec 2026 "one pixel
   size") the same drawing calls land on a grid M times finer: curves, limbs and slants are rasterised afresh on the
   fine grid, hand-placed pixels are M x M patches that the fine finish (pixel_bosses.js A.fineFinish) rounds, and the
   outline and the edge light are one fine pixel. M = 1 is the drawing itself, pixel for pixel. */
let M = 1;
const painter = () => {
  const m = M, s = A.fineSpr(W * m, H * m, 1); /* always a raw grid, whatever atScale is doing around us */
  const blk = (x, y, f) => { x = Math.floor(x) * m; y = Math.floor(y) * m; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) f(x + i, y + j); };
  /* a stroke of art pixels on the fine grid: an m x m brush stepped one fine pixel at a time */
  const walk = (x0, y0, x1, y1, f) => { x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.floor(x1); y1 = Math.floor(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * m; for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * m), Y = Math.round((y0 + (y1 - y0) * i / n) * m); for (let j = 0; j < m; j++) for (let q = 0; q < m; q++) f(X + q, Y + j); } };
  const P = {
    s,
    dot: (x, y, r) => blk(x, y, (X, Y) => s.dot(X, Y, r)), fix: (x, y, c) => blk(x, y, (X, Y) => s.fix(X, Y, c)), tone: (x, y, r, l) => blk(x, y, (X, Y) => s.tone(X, Y, r, l)),
    rect(x, y, w, h, r) { for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) P.dot(i, j, r); return P; },
    /* sphere-lit (o.flat: edge-lit), o.clip(X, Y) keeps only some pixels (art coordinates) */
    ell(cx, cy, rx, ry, r, o = {}) { const lit = !o.flat && Math.min(rx, ry) >= 2;
      for (let Y = Math.floor((cy - ry) * m); Y <= Math.ceil((cy + ry) * m); Y++) for (let X = Math.floor((cx - rx) * m); X <= Math.ceil((cx + rx) * m); X++) {
        const nx = ((X + .5) / m - cx) / rx, ny = ((Y + .5) / m - cy) / ry; if (nx * nx + ny * ny > 1 || (o.clip && !o.clip(Math.floor(X / m), Math.floor(Y / m)))) continue;
        if (o.vol) { const [vx, vy, vr, vq] = o.vol; s.tone(X, Y, r, softLv(((X + .5) / m - vx) / vr, ((Y + .5) / m - vy) / vq, X, Y)); }
        else if (lit) s.tone(X, Y, r, Math.max(o.min || 0, softLv(nx, ny, X, Y))); else s.dot(X, Y, r); }
      return P; },
    poly(pts, r) { s.poly(m > 1 ? pts.map(([x, y]) => [x * m, y * m]) : pts, r); return P; },
    /* a round-ended stroke w art px wide: limbs, hafts, locks of hair */
    cap(x0, y0, x1, y1, w, r, lv) { const rr = w / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      for (let Y = Math.floor((Math.min(y0, y1) - rr) * m); Y <= Math.ceil((Math.max(y0, y1) + rr) * m); Y++) for (let X = Math.floor((Math.min(x0, x1) - rr) * m); X <= Math.ceil((Math.max(x0, x1) + rr) * m); X++) {
        const px = (X + .5) / m, py = (Y + .5) / m, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)), ex = px - x0 - t * dx, ey = py - y0 - t * dy;
        if (ex * ex + ey * ey > rr * rr) continue;
        if (lv && lv.vol) { const [vx, vy, vr, vq] = lv.vol; s.tone(X, Y, r, softLv((px - vx) / vr, (py - vy) / vq, X, Y)); } else lv != null ? s.tone(X, Y, r, lv) : s.dot(X, Y, r); }
      return P; },
    /* a lock of hair: a stroke that tapers to a point, lit with the whole head of hair (vol) */
    lock(x0, y0, x1, y1, w, r, vol) { const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], L = { vol };
      P.cap(x0, y0, ...at(.55), w, r, L); P.cap(...at(.5), ...at(.8), w * .7, r, L); P.cap(...at(.78), x1, y1, w * .38, r, L); return P; },
    /* a fixed-colour checker over an area (soft shadows cast on skin or cloth): keeps the material, one step down */
    shade(x, y, w, h, r, lv, dense) { for (let Yy = Math.floor(y * m); Yy < Math.ceil((y + h) * m); Yy++) for (let Xx = Math.floor(x * m); Xx < Math.ceil((x + w) * m); Xx++) if (dense || ((Xx + Yy) & 1)) { const q = s.at ? s.at(Xx, Yy) : null; if (q && q.r === r) s.tone(Xx, Yy, r, lv); } return P; },
    /* a one-pixel line in a fixed colour (strings, seams, trims) or in a material at a light step */
    line(x0, y0, x1, y1, c) { if (m === 1) s.line(Math.floor(x0), Math.floor(y0), Math.floor(x1), Math.floor(y1), null, c); else walk(x0, y0, x1, y1, (X, Y) => s.fix(X, Y, c)); return P; },
    tline(x0, y0, x1, y1, r, lv) { if (m > 1) { walk(x0, y0, x1, y1, (X, Y) => s.tone(X, Y, r, lv)); return P; } const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.tone(Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n), r, lv); return P; },
    pts(list, c) { for (const [x, y] of list) P.fix(x, y, c); return P; }
  };
  return P;
};

/* ---------- shared pieces ---------- */
/* the front-view weapon, held in the right fist at (hx, hy): blades stand clear of the fist so their outline shows */
const frontWeapon = (P, wpn, hx, hy) => {
  const t = wpn.type, m = metal(wpn.col);
  if (t === 'sword' || t === 'cutlass') { const cut = t === 'cutlass';
    for (let i = 5; i <= 38; i++) { const dx = cut ? Math.round(Math.sin(i / 12) * 4.5) : 0, w = i > 34 ? 38 - i : 3; for (let j = 0; j <= w; j++) P.tone(hx + 9 + dx + j, hy - i, m, j === 0 ? 4 : j === w ? 1 : (i % 9 === 0 ? 4 : 3)); }
    if (!cut) P.tline(hx + 11, hy - 8, hx + 11, hy - 30, m, 2);                                                         /* the fuller */
    P.rect(hx + 3, hy - 5, 17, 3, R.gold); P.fix(hx + 10, hy - 4, '#c8483c'); P.fix(hx + 11, hy - 4, '#e8807a');
    P.rect(hx + 9, hy - 2, 4, 6, R.leather); P.line(hx + 9, hy - 1, hx + 12, hy, R.leather.lo); P.line(hx + 9, hy + 2, hx + 12, hy + 3, R.leather.lo);
    P.ell(hx + 11, hy + 6, 2.4, 2, R.gold); return; }
  if (t === 'dagger') { for (let i = 5; i <= 20; i++) { const w = i > 17 ? 20 - i : 3; for (let j = 0; j <= w; j++) P.tone(hx + 8 + j, hy - i, m, j === 0 ? 4 : j === w ? 1 : 3); }
    P.rect(hx + 4, hy - 5, 12, 3, R.gold); P.rect(hx + 8, hy - 2, 4, 5, R.leather); P.fix(hx + 9, hy, R.leather.lo); return; }
  if (t === 'hammer') { P.cap(hx + 9, hy + 8, hx + 9, hy - 26, 3.4, R.wood); P.rect(hx + 1, hy - 40, 17, 13, m);
    P.line(hx + 1, hy - 29, hx + 17, hy - 29, m.lo); P.line(hx + 1, hy - 36, hx + 17, hy - 36, m.lo); P.tline(hx + 2, hy - 39, hx + 6, hy - 39, m, 4); P.fix(hx + 15, hy - 33, m.gl); return; }
  if (t === 'axe') { P.cap(hx + 4, hy + 5, hx + 14, hy - 25, 3.4, R.wood);
    P.poly([[hx + 9, hy - 31], [hx + 23, hy - 32], [hx + 23, hy - 15], [hx + 13, hy - 18]], m); P.line(hx + 22, hy - 31, hx + 22, hy - 16, m.gl); P.line(hx + 12, hy - 28, hx + 16, hy - 21, m.lo); return; }
  if (t === 'bow') { const w = ramp(wpn.col); let last = null;
    for (let y = -23; y <= 23; y++) { const bx = 64 - (y * y) / 84; if (last) P.cap(last[0], last[1], bx, 55 + y, 3, w); last = [bx, 55 + y]; }
    P.line(57, 33, 57, 77, STRING); P.rect(61, 52, 4, 6, R.leather); P.fix(62, 53, R.leather.hi); return; }
  /* the newer kinds (5 Dec 2026): two throwing knives fanned in the fist, a crossbow held level, a wand pointed up */
  if (t === 'knives') { for (let i = 4; i <= 15; i++) { P.tone(hx + 8, hy - i, m, i >= 14 ? 4 : 3); P.tone(hx + 9, hy - i, m, 1); const d = hx + 8 + Math.round(i * .7); P.tone(d, hy - i, m, i >= 14 ? 4 : 2); P.tone(d + 1, hy - i, m, 1); }
    P.rect(hx + 5, hy - 3, 11, 3, R.leather); P.fix(hx + 8, hy - 3, '#c8a050'); P.fix(hx + 13, hy - 3, '#c8a050'); return; }
  if (t === 'crossbow') { const w = ramp(mix(wpn.col, '#6a4a2a', .3)), ir = metal('#9aa3ad');
    P.rect(hx - 6, hy - 6, 26, 4, w); P.line(hx - 6, hy - 6, hx + 19, hy - 6, w.hi); P.rect(hx + 2, hy - 2, 3, 6, w);
    P.rect(hx + 18, hy - 18, 3, 26, ir); P.tone(hx + 18, hy - 18, ir, 4); P.tone(hx + 18, hy - 17, ir, 4);
    P.line(hx + 17, hy - 18, hx + 8, hy - 7, STRING); P.line(hx + 17, hy + 7, hx + 8, hy - 3, STRING); P.line(hx + 6, hy - 8, hx + 20, hy - 8, '#8a6040'); P.fix(hx + 21, hy - 8, '#c7d2cd'); P.fix(hx + 22, hy - 8, '#e8eef0'); return; }
  if (t === 'wand') { const w = ramp(mix(wpn.col, '#6a4a2a', .3)), oc = ramp(wpn.orb || '#8fc0ff', { gl: .85 });
    P.rect(hx + 8, hy - 21, 3, 25, w); P.line(hx + 8, hy - 21, hx + 8, hy + 3, w.hi); P.fix(hx + 10, hy - 12, w.lo); P.ell(hx + 9.5, hy - 24, 3.2, 3.2, oc); P.fix(hx + 8, hy - 26, '#ffffff'); return; }
  if (t === 'staff') { const w = ramp(mix(wpn.col, '#6a4a2a', .3)); P.rect(hx + 6, hy - 39, 4, 57, w); P.line(hx + 6, hy - 39, hx + 6, hy + 17, w.hi);
    for (let y = hy - 33; y < hy + 15; y += 9) { P.fix(hx + 9, y, w.lo); P.fix(hx + 8, y + 1, w.lo); }
    P.ell(hx + 8, hy - 45, 6, 6, ramp(wpn.orb || '#8fc0ff', { gl: .85 })); P.fix(hx + 5, hy - 48, '#ffffff'); P.fix(hx + 6, hy - 48, '#ffffff'); P.fix(hx + 5, hy - 47, '#ffffff'); }
};

/* ---------- hair styles and figures (owner, 6 Dec 2026: "We should be able to choose different hair styles ... pick
   between three genders, male, female and a more neutral one") ----------
   Each style is drawn for both views, lit as one volume (HV) with grooves between the locks and a few lit strands:
   tousled (the old mop), short (a neat crop swept aside, the ears clear), long (to the shoulders, parted), ponytail
   (pulled back, the tail behind), bun (pulled up into a bun) and curly. The figure, 'm', 'f' or 'n', changes the face
   and the build a little: brows, lashes and lips, the jaw, the shoulders; the joints the work rig and the stage use
   never move. */
const FIGURES = ['m', 'f', 'n'];
const grooves = (P, hr, list, lv = 1) => { for (const [x0, y0, x1, y1] of list) P.tline(x0, y0, x1, y1, hr, lv); };
const curls = (P, hr, HV, list) => { for (const [x, y, r] of list) { P.ell(x, y, r, r, hr, { vol: HV }); P.pts([[Math.round(x + r * .2), Math.round(y)], [Math.round(x + r * .2), Math.round(y + r * .5)]], hr.lo); } };

/* ---------- the town barbers' cuts (owner, 13 Dec 2026: a barber in every town, one cut of its own each; js/barber.js
   sells them). Drawn like the seven: one lit volume per head of hair, grooves between locks, a few lit strands, front
   and profile matched like for like. Each cut has: behind (the front view, before the body), front (after the face's
   skin), over (after the eyes: a lock across the face), line (its hairline on the brow), back and fore (the profile,
   before and after the ear). ---------- */
const SOOT = ramp('#3a302c'), TAR = ramp('#2c2622'), NAVY = ramp('#2e3e72'), TIE = ramp('#7a3a3a'), THONG = ramp('#7a4e28');
/* a plait along a path: short strokes leaning one way then the other, each lit with the head (HV), a groove between */
const plait = (P, hr, HV, pts, w = 7) => { const seg = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 3.6));
    for (let j = 0; j < n; j++) seg.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n, (bx - ax) / L, (by - ay) / L]); }
  for (let i = 0; i < pts.length - 1; i++) P.cap(...pts[i], ...pts[i + 1], w, hr, 0);                      /* the band, in shadow between the strands */
  /* the strands: each crosses the band on a slant, leaning one way then the other (the herringbone of a plait), each
     with its own light on the upper edge and its shadow on the lower */
  seg.forEach(([x, y, dx, dy], i) => { const s = i & 1 ? 1 : -1, nx = -dy * s, ny = dx * s, h = w * .5 - 2.2;
    const ax = x + nx * h - dx * 1.2, ay = y + ny * h - dy * 1.2, bx = x - nx * h * .2 + dx * 2.2, by = y - ny * h * .2 + dy * 2.2;
    P.cap(ax, ay, bx, by, 3.8, hr, 2); P.cap(ax - .6, ay - .8, bx - .6, by - .8, 1.6, hr, 3); P.tone(Math.floor(ax), Math.floor(ay - 1), hr, 4); }); };
/* a wave: curls stepping down a line, swinging out and back (the king's cut) */
const wave = (P, hr, HV, x, y0, y1, sw, r, dir = 1) => { const list = []; for (let y = y0, i = 0; y <= y1; y += r * 1.3, i++) list.push([x + (i & 1 ? sw : 0) * dir, y, r]); curls(P, hr, HV, list); };
/* close-cropped stubble over skin: a sparse checker of the hair's shadow inside an ellipse */
const stubble = (P, hr, sk, cx, cy, rx, ry, keep) => { const a = mix(sk.base, hr.lo, .3), b = mix(sk.lo, hr.lo, .35);
  for (let Y = Math.floor(cy - ry); Y <= cy + ry; Y++) for (let X = Math.floor(cx - rx); X <= cx + rx; X++) {
    const nx = (X + .5 - cx) / rx, ny = (Y + .5 - cy) / ry; if (nx * nx + ny * ny > 1 || !keep(X, Y)) continue; const h = (((X * 73856093) ^ (Y * 19349663)) >>> 0) % 9; if (h < 3) P.fix(X, Y, nx * -.6 + ny * -.7 > .1 ? a : b); } };
const CUTS = {
  /* Willowbrook: hat hair, permanently. A flat top where the hat sat, the band's dent round it, the sides kicked out */
  hathair: {
    front(P, hr, sk) { const HV = [36, 20, 24, 19]; P.shade(20, 21, 32, 3, sk, 1);
      P.ell(36, 19, 21.5, 11, hr, { vol: HV, clip: (X, Y) => Y >= 9 }); P.ell(36, 13, 17, 5, hr, { vol: HV, clip: (X, Y) => Y >= 9 });
      for (const [x0, y0, x1, y1, w] of [[20, 17, 9.5, 20.5, 7], [17.5, 21, 11, 27.5, 6], [52, 17, 62.5, 20.5, 7], [54.5, 21, 61, 27.5, 6]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      for (const [x0, y0, x1, y1, w] of [[23, 16, 22, 22.5, 6.5], [28.5, 16, 29, 22, 7], [34, 16, 35.5, 21.5, 7], [40, 16, 42, 21.5, 6.5], [46, 16, 48.5, 22, 6]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      P.tline(18, 15, 54, 15, hr, 1); P.tline(20, 16, 52, 16, hr, 0); P.tline(21, 10, 51, 10, hr, 4); P.tline(19, 14, 53, 14, hr, 3);
      grooves(P, hr, [[26, 17, 25.5, 21], [31.5, 17, 32, 20.5], [37, 17, 38.5, 20.5], [43, 17, 45, 21], [14, 22, 12, 26], [58, 22, 60, 26]]);
      grooves(P, hr, [[24, 11, 30, 11], [40, 11, 47, 11], [12, 19, 15, 18]], 4); },
    line: { y: 21, x0: 21, jag: [0, 1, 0, 1.5] },
    back(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19];
      P.ell(34, Y(17), 18, 10, hr, { vol: HV, clip: (X, Yy) => Yy >= Y(9) }); P.ell(33, Y(13), 14, 5, hr, { vol: HV, clip: (X, Yy) => Yy >= Y(9) });
      P.lock(21, Y(17), 10.5, Y(19.5), 7.5, hr, HV); P.lock(21.5, Y(22), 12, Y(28.5), 6.5, hr, HV); P.cap(24, Y(18), 23, Y(30), 7, hr, { vol: HV });
      P.tline(17, Y(15), 50, Y(15), hr, 1); P.tline(18, Y(16), 49, Y(16), hr, 0); P.tline(20, Y(10), 46, Y(10), hr, 4); P.tline(17, Y(14), 50, Y(14), hr, 3);
      grooves(P, hr, [[16, Y(20), 13, Y(23)], [23, Y(21), 22, Y(28)]]); grooves(P, hr, [[24, Y(11), 32, Y(11)]], 4); },
    fore(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19]; P.shade(40, Y(18), 12, 3, sk, 1);
      for (const [x0, y0, x1, y1, w] of [[38, 15, 45, 19.5, 6.5], [43, 15.5, 50.5, 19, 5.5], [48, 16, 54.5, 14, 4.5]]) P.lock(x0, Y(y0), x1, Y(y1), w, hr, HV);
      P.tline(40, Y(15), 51, Y(15), hr, 1); grooves(P, hr, [[42, Y(17), 45, Y(19)]]); } },
  /* Mossbarrow: the crown braid. Pulled back smooth, one plait laid round the head like a wreath */
  crownbraid: {
    front(P, hr, sk) { const HV = [36, 20, 24, 19]; pulledBack(P, hr, sk);
      plait(P, hr, HV, [[15.5, 25], [17, 17], [22, 10.5], [29, 6.5], [36, 5.5], [43, 6.5], [50, 10.5], [55, 17], [56.5, 25]]); },
    line: { y: 18, x0: 22 },
    back(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19]; pulledBackSide(P, hr, sk, Y);
      plait(P, hr, HV, [[27, Y(30)], [25.5, Y(23)], [26.5, Y(16)], [30.5, Y(10)], [36, Y(6.5)], [42, Y(6)]]); },
    fore(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19]; P.shade(41, Y(16), 9, 3, sk, 1); P.lock(37, Y(11), 48, Y(16), 5.5, hr, HV); } },
  /* Saltmere: the tarred pigtail. Slicked back, a stiff queue at the nape bound in tarred cord and a navy ribbon */
  pigtail: {
    behind(P, hr) { const QV = [57, 28, 8, 22]; P.lock(55, 17, 62.5, 49, 8, hr, QV); P.cap(61.3, 44.5, 62.5, 50, 3.2, TAR, 1);
      for (const t of [.3, .62]) { const x = 55 + 7.5 * t, y = 17 + 32 * t; P.tline(x - 3, y - .5, x + 3, y + 1, TAR, 1); }
      grooves(P, hr, [[57, 22, 60, 40]], 4); P.ell(52.5, 14, 2.6, 2.2, NAVY); P.ell(57, 13.5, 2.6, 2.2, NAVY); P.ell(55, 15.5, 1.8, 1.8, NAVY); P.fix(52, 13, NAVY.hi); },
    front(P, hr, sk) { pulledBack(P, hr, sk); grooves(P, hr, [[27, 12, 33, 9], [45, 12, 39, 9]], 4); },
    line: { y: 18, x0: 22 },
    back(P, hr, sk, Y) { const QV = [16, Y(32), 8, 18]; pulledBackSide(P, hr, sk, Y);
      P.lock(20.5, Y(19), 11, Y(51), 8.5, hr, QV); P.cap(12.5, Y(46), 11, Y(51), 3.2, TAR, 1);
      for (const t of [.3, .62]) { const x = 20.5 - 9.5 * t, y = 19 + 32 * t; P.tline(x - 3.5, Y(y - 1), x + 3, Y(y + .5), TAR, 1); }
      grooves(P, hr, [[18, Y(24), 14, Y(40)]], 4); grooves(P, hr, [[20, Y(25), 16, Y(42)]], 1);
      P.ell(17, Y(15.5), 2.8, 2.4, NAVY); P.ell(16.5, Y(21.5), 2.8, 2.4, NAVY); P.ell(19.5, Y(18.5), 2, 2, NAVY); P.fix(16, Y(14.5), NAVY.hi); P.fix(19, Y(18), NAVY.hi); },
    fore(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19]; P.shade(41, Y(16), 9, 3, sk, 1); P.lock(36, Y(11), 48, Y(15.5), 5.5, hr, HV); P.tline(39, Y(11), 46, Y(13), hr, 4); } },
  /* Ironpeak Hold: the miner's crop. Sides shaved to stubble, a strip on top pulled into a knot clear of the lamp */
  topknot: {
    front(P, hr, sk) { const HV = [36, 14, 18, 14];
      P.ell(36, 23, 20, 11.5, sk, { min: 2, clip: (X, Y) => Y <= 28 }); P.shade(20, 22, 32, 2, sk, 1);
      stubble(P, hr, sk, 36, 23, 20, 11.5, (X, Y) => Y <= 25 && (Y <= 20 || X < 22 || X > 50));
      P.ell(36, 13, 11.5, 6.5, hr, { vol: HV });
      for (const [x0, y0, x1, y1, w] of [[27, 19, 32.5, 7, 6], [32.5, 19, 35, 6, 6.5], [39.5, 19, 37, 6, 6.5], [45, 19, 39.5, 7, 6]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      P.ell(36, 3.5, 5.5, 4, hr, { vol: [35, 2, 6, 5] }); P.rect(32, 6.5, 8, 2, THONG); P.fix(33, 6, THONG.hi); P.lock(37, 1, 41.5, 0, 3, hr, [35, 2, 6, 5]);
      grooves(P, hr, [[30.5, 17, 33.5, 9], [36, 17, 36, 9], [41.5, 17, 38.5, 9], [34, 2, 37, 1]]); grooves(P, hr, [[29, 15, 31, 10], [33, 3, 34, 1]], 4); },
    line: { y: 19, x0: 27 },
    back(P, hr, sk, Y) { const HV = [36, Y(12), 14, 12];
      P.ell(36, Y(20), 17, 12.5, sk, { min: 2, clip: (X, Yy) => Yy <= Y(32) }); stubble(P, hr, sk, 36, Y(20), 17, 12.5, (X, Yy) => Yy <= Y(17) || (X <= 36 && Yy <= Y(31)));
      P.ell(37, Y(11), 11, 5.5, hr, { vol: HV });
      for (const [x0, y0, x1, y1, w] of [[46, Y(15), 36, Y(6), 6], [39, Y(15), 33, Y(6), 6], [29, Y(13), 31, Y(5.5), 5.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      P.ell(32, Y(3.5), 5, 4, hr, { vol: [31, Y(2), 6, 5] }); P.rect(34, Y(4), 2, 5, THONG); P.lock(29, Y(2), 25, Y(-.5), 3, hr, [31, Y(2), 6, 5]);
      grooves(P, hr, [[42, Y(13), 35, Y(8)], [36, Y(13), 33, Y(8)]]); grooves(P, hr, [[40, Y(9), 44, Y(10)]], 4); },
    fore() {} },
  /* Gloomfen: lank fen hair, long and straight, one heavy lock over an eye */
  fenlank: {
    behind(P, hr) { const HV = [36, 26, 26, 32]; P.ell(36, 28, 22, 17, hr, { vol: HV }); P.rect(14, 28, 44, 26, hr);
      for (const [x, y] of [[16, 56], [22, 58], [28, 55.5], [44, 55.5], [50, 58], [56, 56]]) P.cap(x, 50, x, y, 5.5, hr, { vol: HV }); },
    front(P, hr, sk) { const HV = [36, 20, 24, 19]; P.shade(20, 22, 32, 3, sk, 1);
      P.ell(36, 18, 20.5, 10, hr, { vol: HV }); P.ell(36, 12.5, 16.5, 7.5, hr, { vol: HV });
      for (const [x0, y0, x1, y1, w] of [[37, 9, 24, 24, 8], [33, 10, 20.5, 21, 6]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      P.cap(18, 14, 15.5, 54, 7.5, hr, { vol: HV }); P.cap(54, 14, 56.5, 54, 7.5, hr, { vol: HV }); P.cap(21, 20, 19.5, 44, 4.5, hr, { vol: HV });
      grooves(P, hr, [[16.5, 22, 15.5, 50], [55.5, 22, 56, 50], [19, 26, 18.5, 46], [53, 25, 54, 47], [33, 12, 25, 21]]); grooves(P, hr, [[25, 9, 31, 6], [17, 18, 17, 30]], 4); },
    over(P, hr) { const HV = [44, 20, 12, 18]; P.lock(39, 9, 47, 39, 10, hr, HV); P.lock(44, 10, 51, 35, 6, hr, HV);
      grooves(P, hr, [[41.5, 14, 45, 33], [46, 15, 49, 31]]); P.tline(40, 12, 42, 24, hr, 4); },
    line: { y: 21, x0: 22, jag: [0, 1, 0, 2] },
    back(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19];
      P.ell(34, Y(16.5), 17.5, 10, hr, { vol: HV }); P.ell(32, Y(12), 14, 8.5, hr, { vol: HV });
      P.lock(24, Y(12), 18, Y(57), 13, hr, HV); P.lock(30, Y(14), 26, Y(56), 9.5, hr, HV); P.cap(20, Y(50), 19, Y(57), 4, hr, { vol: HV });
      grooves(P, hr, [[22, Y(18), 19, Y(50)], [27, Y(20), 25, Y(50)], [24.5, Y(24), 22.5, Y(52)]]); grooves(P, hr, [[25, Y(8), 32, Y(5)], [20, Y(20), 19, Y(34)]], 4); },
    fore(P, hr, sk, Y) { const HV = [44, Y(22), 12, 16]; P.shade(40, Y(18), 12, 3, sk, 1);
      P.lock(38, Y(10), 48.5, Y(35), 10.5, hr, HV); P.lock(43, Y(11), 50.5, Y(27), 6, hr, HV);
      grooves(P, hr, [[41, Y(15), 45.5, Y(30)], [45, Y(15), 48.5, Y(23)]]); P.tline(39, Y(12), 42, Y(20), hr, 4); } },
  /* Emberfall Citadel: the flame crest. Swept up and back into licks of flame, the tips singed black */
  flamecrest: {
    front(P, hr, sk) { const HV = [36, 18, 24, 20]; P.shade(20, 20, 32, 3, sk, 1);
      P.ell(36, 18.5, 20.5, 10, hr, { vol: HV }); P.cap(18, 15, 16.5, 26, 5.5, hr, { vol: HV }); P.cap(54, 15, 55.5, 25, 5.5, hr, { vol: HV });
      const licks = [[23, 18, 15, 3, 8], [30, 17, 26, 0, 8.5], [36, 17, 37.5, -1, 9], [42, 17, 47, 0, 8.5], [49, 18, 57, 3, 8]];
      for (const [x0, y0, x1, y1, w] of licks) P.lock(x0, y0, x1, y1, w, hr, HV);
      for (const [x0, y0, x1, y1, w] of [[27, 17, 21.5, 7, 5], [40, 16, 42, 4, 5], [46, 17.5, 52, 8, 4.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      for (const [, , x1, y1] of licks) { const dx = Math.sign(x1 - 36); P.dot(x1, y1 + 1, SOOT); P.dot(x1 - dx, y1 + 2, SOOT); P.tone(x1 - dx, y1 + 3, SOOT, 3); }
      grooves(P, hr, [[25, 17, 19, 6], [32, 16, 29, 4], [38.5, 16, 40, 4], [45, 16.5, 50, 5], [17, 18, 16.5, 24], [55, 18, 55.5, 23]]); grooves(P, hr, [[27, 12, 26, 6], [34, 10, 35, 3]], 4); },
    line: { y: 20, x0: 22 },
    back(P, hr, sk, Y) { const HV = [34, Y(18), 22, 20];
      P.ell(34, Y(17), 17, 10, hr, { vol: HV }); P.cap(22.5, Y(14), 22, Y(30), 8, hr, { vol: HV });
      const licks = [[46, 14, 41, 0, 8.5], [40, 13, 32, -1, 9], [33, 13, 23, 2, 8.5], [27, 15, 15, 8, 8]];
      for (const [x0, y0, x1, y1, w] of licks) P.lock(x0, Y(y0), x1, Y(y1), w, hr, HV);
      for (const [, , x1, y1] of licks) { P.dot(x1, Y(y1 + 1), SOOT); P.dot(x1 + 1, Y(y1 + 2), SOOT); P.tone(x1 + 1, Y(y1 + 3), SOOT, 3); }
      grooves(P, hr, [[43, Y(12), 40, Y(3)], [36, Y(12), 31, Y(2)], [30, Y(13), 22, Y(5)], [23, Y(18), 22.5, Y(28)]]); grooves(P, hr, [[38, Y(8), 37, Y(3)]], 4); },
    fore(P, hr, sk, Y) { const HV = [34, Y(18), 22, 20]; P.shade(41, Y(17), 10, 2, sk, 1);
      P.lock(39, Y(16), 48, Y(4), 7, hr, HV); P.lock(45, Y(17), 52.5, Y(9), 4.5, hr, HV); P.dot(48, Y(5), SOOT); P.dot(47, Y(6), SOOT); P.dot(52, Y(10), SOOT);
      grooves(P, hr, [[43, Y(15), 47, Y(7)]]); } },
  /* Skyreach: the monk's tonsure. The crown shaved and shining, a ring of hair cut level all round */
  tonsure: {
    front(P, hr, sk) { const HV = [36, 20, 24, 14];
      P.ell(36, 22, 19.5, 12, sk, { min: 2 }); P.pts([[28, 12], [29, 12], [30, 12], [28, 13]], sk.hi); P.fix(29, 11, '#fff6e8');
      P.ell(36, 21, 21, 7.5, hr, { vol: HV, clip: (X, Y) => Y >= 16 - Math.abs(X - 36) * .12 });
      P.cap(17.5, 17, 16.5, 28, 6, hr, { vol: HV }); P.cap(54.5, 17, 55.5, 28, 6, hr, { vol: HV });
      grooves(P, hr, [[22, 19, 21.5, 23], [27, 18, 27, 23], [32, 18, 32, 23], [37, 18, 37, 23], [42, 18, 42, 23], [47, 18, 47.5, 23], [15, 20, 15, 26], [56, 20, 56.5, 26]]);
      P.tline(21, 16, 51, 16, hr, 4); },
    line: { y: 22, x0: 20 },
    back(P, hr, sk, Y) { const HV = [34, Y(20), 22, 14];
      P.ell(36, Y(21), 16.5, 11.5, sk, { min: 2 }); P.pts([[34, Y(11)], [35, Y(11)], [33, Y(12)]], sk.hi); P.fix(34, Y(10), '#fff6e8');
      P.poly([[50, Y(15.5)], [36, Y(13.5)], [24, Y(15)], [18.5, Y(20)], [19.5, Y(33)], [26, Y(32)], [28, Y(21)], [50, Y(21)]], hr);
      P.ell(30, Y(17), 12, 3.5, hr, { vol: HV }); P.cap(21.5, Y(18), 21.5, Y(31), 6.5, hr, { vol: HV });
      grooves(P, hr, [[45, Y(16), 45, Y(20)], [40, Y(16), 40, Y(20)], [35, Y(15), 35, Y(20)], [29, Y(16), 28.5, Y(21)], [21, Y(21), 21, Y(29)]]); P.tline(26, Y(14.5), 48, Y(15.5), hr, 4); },
    fore(P, hr, sk, Y) { const HV = [34, Y(20), 22, 14]; P.shade(41, Y(21.5), 10, 1, sk, 1); P.cap(44, Y(18), 50, Y(18.5), 5.5, hr, { vol: HV }); grooves(P, hr, [[47, Y(16.5), 47, Y(20)]]); } },
  /* the Hollow Crown: the king's wave. Parted down the middle and set in deep waves to the shoulders, the ends curled */
  kingswave: {
    behind(P, hr) { const HV = [36, 26, 28, 30]; P.ell(36, 30, 24, 20, hr, { vol: HV }); P.rect(12, 30, 48, 20, hr);
      curls(P, hr, HV, [[14, 51, 4.4], [21.5, 53, 4.6], [29.5, 53.5, 4.4], [42.5, 53.5, 4.4], [50.5, 53, 4.6], [58, 51, 4.4]]); },
    front(P, hr, sk) { const HV = [36, 20, 24, 19]; P.shade(20, 22, 32, 4, sk, 1);
      P.ell(36, 18.5, 21.5, 11, hr, { vol: HV }); P.ell(36, 12, 18, 9.5, hr, { vol: HV });
      for (const [x0, y0, x1, y1, w] of [[35, 7, 20, 22, 9.5], [37, 7, 52, 22, 9.5], [27, 10, 17, 25, 6], [45, 10, 55, 25, 6]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      wave(P, hr, HV, 15.5, 24, 49, 2.6, 4.4, -1); wave(P, hr, HV, 56.5, 24, 49, 2.6, 4.4, 1);
      grooves(P, hr, [[36, 5, 36, 10], [31, 11, 24, 19], [41, 11, 48, 19]]); grooves(P, hr, [[25, 8, 32, 5], [40, 5, 46, 7.5], [20, 14, 23, 11]], 4); },
    line: { y: 21, x0: 22, jag: [0, 1, 0, 1] },
    back(P, hr, sk, Y) { const HV = [32, Y(22), 22, 22];
      P.ell(34, Y(16.5), 18, 10.5, hr, { vol: HV }); P.ell(32, Y(12), 14.5, 8.5, hr, { vol: HV });
      P.lock(25, Y(12), 19, Y(50), 15, hr, HV); P.cap(18, Y(20), 16, Y(40), 7, hr, { vol: HV }); curls(P, hr, HV, [[15, Y(44), 4.6], [17.5, Y(51), 5], [25, Y(51.5), 4.6], [29.5, Y(46), 3.8]]);
      grooves(P, hr, [[19, Y(22), 17, Y(30)], [17, Y(31), 19.5, Y(40)], [25, Y(24), 22.5, Y(44)]]);
      grooves(P, hr, [[23, Y(16), 21, Y(30)]]); grooves(P, hr, [[25, Y(8), 32, Y(5)], [38, Y(5), 44, Y(7.5)]], 4); },
    fore(P, hr, sk, Y) { const HV = [34, Y(20), 22, 19]; P.shade(39, Y(19), 13, 4, sk, 1);
      for (const [x0, y0, x1, y1, w] of [[35, 10, 44, 22, 8], [40, 10, 50, 22, 7], [46, 11.5, 52, 19, 5]]) P.lock(x0, Y(y0), x1, Y(y1), w, hr, HV);
      curls(P, hr, HV, [[45, Y(22.5), 3.2]]); grooves(P, hr, [[39, Y(13), 42.5, Y(19.5)], [44, Y(13), 47.5, Y(19)]]); } },
};
/* the smooth pulled-back head the ponytail and bun share, for the cuts that start from it */
const pulledBack = (P, hr, sk) => { const HV = [36, 20, 24, 19];
  P.ell(36, 18.5, 21, 11, hr, { vol: HV }); P.ell(36, 12, 17.5, 9.5, hr, { vol: HV }); P.shade(21, 17, 30, 3, sk, 1);
  for (const [x0, y0, x1, y1, w] of [[36, 8, 20, 19, 9], [36, 8, 52, 19, 9]]) P.lock(x0, y0, x1, y1, w, hr, HV);
  P.cap(19, 14, 17.5, 24, 5, hr, { vol: HV }); P.cap(53, 14, 54.5, 24, 5, hr, { vol: HV });
  grooves(P, hr, [[33, 9, 24, 15], [39, 9, 48, 15], [36, 9, 36, 13], [24, 16, 30, 8], [29, 16, 33, 7.5], [43, 16, 39, 7.5], [48, 16, 42, 8], [20, 17, 26, 10], [52, 17, 46, 10]]); };
const pulledBackSide = (P, hr, sk, Y) => { const HV = [34, Y(20), 22, 19];
  P.ell(34, Y(16.5), 17.5, 10.5, hr, { vol: HV }); P.ell(32, Y(12), 14, 8.5, hr, { vol: HV });
  P.cap(22.5, Y(13), 22, Y(27), 8, hr, { vol: HV }); grooves(P, hr, [[44, Y(12), 26, Y(15)], [42, Y(16), 26, Y(19)]]); grooves(P, hr, [[27, Y(8), 34, Y(5.5)]], 4); };
const HAIR_STYLES = ['sides', 'short', 'tousled', 'long', 'ponytail', 'bun', 'curly', ...Object.keys(CUTS)];
/* the styles with something behind the head that a helm leaves showing */
const FALLS = new Set(['long', 'ponytail', 'pigtail', 'fenlank', 'kingswave']);
/* behind the head and body (drawn first): the long hair's fall, the ponytail */
const hairBehindFront = (P, st, hr) => { const HV = [36, 24, 26, 30]; if (CUTS[st]) { if (CUTS[st].behind) CUTS[st].behind(P, hr); return; }
  if (st === 'long') { P.ell(36, 30, 23, 20, hr, { vol: HV }); P.rect(13, 30, 46, 22, hr); P.ell(36, 52, 23, 4, hr, { vol: HV }); }
  if (st === 'ponytail') { P.lock(54, 12, 64.5, 46, 10, hr, [58, 24, 10, 24]); P.tline(58, 20, 62, 40, hr, 1); P.tline(56, 16, 59, 24, hr, 4); } };
const hairFront = (P, st, hr, sk) => { const HV = [36, 20, 24, 19]; if (CUTS[st]) return CUTS[st].front(P, hr, sk);
  if (st === 'tousled') {
    P.shade(19, 23, 34, 4, sk, 1);
    P.ell(36, 18, 21.5, 11.5, hr, { vol: HV });
    for (const [x, y, rx, ry] of [[20, 11.5, 5.5, 4.5], [27.5, 7.5, 6, 4.5], [36.5, 6, 6.5, 4.5], [45.5, 7.5, 6, 4.5], [52, 12, 5, 4.5]]) P.ell(x, y, rx, ry, hr, { vol: HV });
    P.lock(38, 5, 41.5, 1.5, 3.6, hr, HV);
    P.lock(17.5, 13, 13.5, 38, 8.5, hr, HV); P.lock(54.5, 13, 58.5, 35, 7.5, hr, HV);
    for (const [x0, y0, x1, y1, w] of [[19.5, 14, 18, 27, 6.5], [24, 14, 23, 26, 7], [29, 14, 30, 25.5, 7], [34, 14, 36.5, 25, 7], [39.5, 14, 42.5, 24.5, 6.5], [45, 14, 48, 24, 6], [50, 15, 52.5, 25.5, 5.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
    grooves(P, hr, [[21.5, 16, 20.5, 24], [26.5, 16, 26.5, 23], [31.5, 16, 33, 22.5], [37, 16, 39.5, 22], [42.5, 16, 45, 21.5], [47.5, 16, 50, 22], [15.5, 18, 14.5, 31], [56.5, 18, 57.5, 29]]);
    grooves(P, hr, [[22, 9, 27, 6], [30, 5, 35, 3.5], [23, 13, 25, 11], [17, 17, 16, 22], [40, 4, 44, 5]], 4); return; }
  if (st === 'sides') { /* short back and sides (owner, 12 Dec 2026): a textured top swept up at the front, the sides faded close;
       the hairline sits high on the forehead so the brows show (owner: "the fringe ... is right above his eyes") */
    /* the clipped sides: close, darker hair down to the tops of the ears, faded to skin just above them */
    P.ell(36, 22, 20, 11, hr, { vol: HV, clip: (X, Y) => (X < 23 || X > 49) ? Y <= 28 : Y <= 16 + Math.abs(X - 36) / 6 });
    for (const x of [15, 50]) { P.shade(x, 16, 7, 9, hr, 1, true); P.shade(x, 25, 7, 4, hr, 0, true); }
    P.ell(36, 30, 18.6, 16.8, sk, { min: 2, clip: (X, Y) => (X < 22 || X > 50) && Y >= 25 && (Y >= 28 || ((X + Y) & 1) === 1) });
    P.shade(24, 17, 24, 2, sk, 1);
    P.ell(36, 12, 16, 7, hr, { vol: HV });
    for (const [x0, y0, x1, y1, w] of [[23.5, 17.5, 26, 8, 6], [28, 17, 32, 5, 7.5], [33.5, 16.5, 39, 3, 8], [39.5, 16.5, 45.5, 4, 7.5], [45, 17, 50.5, 8, 6.5], [49.5, 18, 53, 12, 4.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
    P.lock(38, 5, 46, 0.5, 4.5, hr, HV);
    grooves(P, hr, [[27.5, 15.5, 29.5, 9], [33, 15, 35.5, 7], [38.5, 15, 42, 7], [44, 15.5, 47.5, 9], [48.5, 16.5, 51, 12]]);
    grooves(P, hr, [[26, 11, 28, 7], [31, 8, 34, 4.5], [37, 5, 41, 2.5], [19, 16, 20.5, 14]], 4);
    grooves(P, hr, [[17.5, 20, 18.5, 25], [54.5, 20, 53.5, 25]], 1);
    return; }
  if (st === 'curly') {
    P.shade(19, 21, 34, 4, sk, 1);
    P.ell(36, 17, 21.5, 12, hr, { vol: HV });
    curls(P, hr, HV, [[17, 26, 4.2], [15.5, 19, 4.6], [19, 12, 4.8], [25.5, 7.5, 5], [33, 5, 5.2], [41, 5.5, 5.2], [48, 8.5, 5], [53, 13.5, 4.8], [56.5, 20, 4.6], [55.5, 27, 4.2],
      [21.5, 19.5, 4], [27.5, 18.5, 4.2], [33.5, 19, 4.2], [39.5, 18.5, 4.2], [45.5, 19, 4], [50.5, 20, 3.8], [29, 12, 4.2], [38, 11.5, 4.4], [46, 13, 4]]);
    grooves(P, hr, [[24, 8, 29, 5], [33, 3, 37, 2.5], [16, 15, 18, 11]], 4); return; }
  /* the swept, long, pulled-back and bun styles share a dome */
  P.ell(36, 18.5, 21, 11, hr, { vol: HV }); P.ell(36, 12, 17.5, 9.5, hr, { vol: HV });
  if (st === 'short') { P.shade(20, 20, 32, 3, sk, 1);
    for (const [x, y, rx, ry] of [[22, 10, 5, 4], [29, 6.5, 5.5, 4], [37, 5, 6, 4], [45, 6.5, 5.5, 4], [51, 10.5, 4.5, 4]]) P.ell(x, y, rx, ry, hr, { vol: HV });
    P.cap(18, 15, 16.5, 27, 5.5, hr, { vol: HV }); P.cap(54, 15, 55.5, 26, 5.5, hr, { vol: HV });
    for (const [x0, y0, x1, y1, w] of [[21, 12, 22, 21, 7], [27, 11, 31.5, 21.5, 8.5], [34, 11, 41, 20.5, 8.5], [41, 12, 48.5, 19.5, 7.5], [47.5, 13, 52.5, 19, 5.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
    grooves(P, hr, [[26, 7, 24.5, 13], [31, 14, 34, 19], [38, 14, 42.5, 18.5], [44, 14.5, 48, 18], [17, 18, 16.5, 25]]);
    grooves(P, hr, [[28, 7, 35, 4.5], [22, 10, 24, 8], [37, 5, 41, 5.5]], 4); return; }
  if (st === 'long') { P.shade(20, 22, 32, 4, sk, 1);
    for (const [x0, y0, x1, y1, w] of [[34.5, 8, 21, 25, 9], [37.5, 8, 51, 25, 9], [28, 10, 19.5, 22, 7], [44, 10, 52.5, 22, 7]]) P.lock(x0, y0, x1, y1, w, hr, HV);
    P.lock(18, 15, 14.5, 55, 9.5, hr, HV); P.lock(54, 15, 57.5, 53, 9, hr, HV);
    grooves(P, hr, [[36, 6, 36, 11], [30, 12, 24, 21], [42, 12, 48, 21], [16.5, 24, 15, 46], [55.5, 24, 56.5, 44], [19, 28, 18, 50]]);
    grooves(P, hr, [[26, 8, 32, 5], [21, 13, 24, 10], [15, 22, 15, 34]], 4); return; }
  /* ponytail and bun: pulled back from the brow, the hairline smooth, the ears clear */
  P.shade(21, 17, 30, 3, sk, 1);
  for (const [x0, y0, x1, y1, w] of [[36, 8, 20, 19, 9], [36, 8, 52, 19, 9]]) P.lock(x0, y0, x1, y1, w, hr, HV);
  P.cap(19, 14, 17.5, 24, 5, hr, { vol: HV }); P.cap(53, 14, 54.5, 24, 5, hr, { vol: HV });
  grooves(P, hr, [[33, 9, 24, 15], [39, 9, 48, 15], [36, 9, 36, 13], [24, 16, 30, 8], [29, 16, 33, 7.5], [43, 16, 39, 7.5], [48, 16, 42, 8], [20, 17, 26, 10], [52, 17, 46, 10]]);
  grooves(P, hr, [[25, 8, 31, 5.5], [22, 12, 24, 10]], 4);
  if (st === 'bun') { P.ell(36, 3.5, 7.5, 5.5, hr, { vol: [34, 2, 8, 6] }); P.rect(31, 7, 10, 2, ramp('#7a3a3a')); grooves(P, hr, [[33, 2, 38, 1], [34, 5, 39, 4]], 1); P.tline(32, 1, 35, 0, hr, 4); }
  else P.rect(53, 12.5, 4, 3.5, ramp('#7a3a3a'));
};
/* in profile: before the ear (the crown and the back of the head) and after it (the fringe) */
const hairSide = (P, st, hr, sk, Y, part) => { const HV = [34, Y(20), 22, 19]; if (CUTS[st]) return CUTS[st][part === 'back' ? 'back' : 'fore'](P, hr, sk, Y);
  if (part === 'back') {
    if (st === 'tousled') { P.ell(34, Y(16), 18, 11, hr, { vol: HV });
      for (const [x, y, rx, ry] of [[22, 10, 5, 4.5], [29, 6.5, 6, 4.5], [38, 5.5, 6.5, 4.5], [46, 9, 5.5, 4]]) P.ell(x, Y(y), rx, ry, hr, { vol: HV });
      P.lock(24, Y(12), 20, Y(36), 11, hr, HV); P.lock(29.5, Y(14), 25.5, Y(37), 8, hr, HV); P.lock(39, Y(6), 42.5, Y(1.5), 3.6, hr, HV);
      grooves(P, hr, [[22, Y(16), 20, Y(31)], [27, Y(17), 25.5, Y(32)]]); grooves(P, hr, [[25, Y(9), 31, Y(6)], [34, Y(5), 39, Y(4)], [21, Y(13), 22, Y(11)]], 4); return; }
    if (st === 'sides') { /* the back cut close and dark down the nape, faded to skin at the neck */
      P.ell(34.5, Y(20), 17, 13, hr, { vol: HV, clip: (X, Yy) => Yy <= Y(32) && (X <= 33 || Yy <= Y(17) || (X <= 38 && Yy <= Y(21))) });
      P.shade(18, Y(18), 21, 9, hr, 1, true); P.shade(18, Y(27), 16, 6, hr, 0, true);
      P.ell(36, Y(26.4), 15.9, 15.6, sk, { min: 2, clip: (X, Yy) => X < 34 && Yy >= Y(29) && (Yy >= Y(32) || ((X + Yy) & 1) === 1) });
      P.ell(37, Y(12), 13.5, 6.8, hr, { vol: HV });
      for (const [x0, y0, x1, y1, w] of [[25, Y(15), 29, Y(7), 6], [30, Y(14), 35, Y(5), 7], [35, Y(14), 41, Y(4), 7.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
      grooves(P, hr, [[29, Y(13), 31.5, Y(8)], [34, Y(13), 37, Y(7)]]); grooves(P, hr, [[30, Y(8), 34, Y(5.5)], [23, Y(14), 25, Y(11)]], 4); return; }
    if (st === 'curly') { P.ell(33, Y(16), 17.5, 11.5, hr, { vol: HV });
      curls(P, hr, HV, [[20, Y(30), 4.2], [18.5, Y(23), 4.6], [20, Y(15), 4.8], [26, Y(9), 5], [33.5, Y(6), 5.2], [41.5, Y(7), 5], [47.5, Y(11), 4.6], [24.5, Y(21), 4.2], [26, Y(29), 4]]);
      grooves(P, hr, [[26, Y(6), 31, Y(3.5)]], 4); return; }
    P.ell(34, Y(16.5), 17.5, 10.5, hr, { vol: HV }); P.ell(32, Y(12), 14, 8.5, hr, { vol: HV });
    if (st === 'short') { P.cap(22, Y(13), 21.5, Y(31), 8, hr, { vol: HV }); P.cap(27, Y(15), 26, Y(30), 6, hr, { vol: HV });
      grooves(P, hr, [[23, Y(18), 22.5, Y(29)], [30, Y(8), 37, Y(9)]]); grooves(P, hr, [[25, Y(8), 32, Y(5)]], 4); }
    else if (st === 'long') { P.lock(24, Y(12), 17.5, Y(55), 12.5, hr, HV); P.lock(30, Y(14), 25, Y(54), 9, hr, HV);
      grooves(P, hr, [[22, Y(18), 19, Y(46)], [27, Y(20), 24.5, Y(48)]]); grooves(P, hr, [[25, Y(8), 32, Y(5)], [20, Y(20), 19, Y(30)]], 4); }
    else { /* pulled back: smooth to the tie at the back of the head */
      P.cap(22.5, Y(13), 22, Y(27), 8, hr, { vol: HV }); grooves(P, hr, [[44, Y(12), 26, Y(15)], [42, Y(16), 26, Y(19)]]); grooves(P, hr, [[27, Y(8), 34, Y(5.5)]], 4);
      if (st === 'ponytail') { P.lock(18.5, Y(17), 9.5, Y(46), 8.5, hr, [16, Y(30), 9, 18]); P.ell(19.5, Y(17), 3, 3.4, ramp('#7a3a3a')); }
      else { P.ell(20, Y(10), 7, 6, hr, { vol: [18, Y(8), 8, 7] }); P.rect(24.5, Y(12), 2, 6, ramp('#7a3a3a')); grooves(P, hr, [[17, Y(9), 22, Y(7)]]); } }
    return; }
  /* the front: the fringe and its shadow on the brow */
  if (st === 'ponytail' || st === 'bun') { P.shade(41, Y(16), 9, 3, sk, 1); P.lock(36, Y(11), 48, Y(16.5), 6, hr, HV); return; }
  if (st === 'sides') { P.shade(41, Y(16), 10, 2, sk, 1);
    for (const [x0, y0, x1, y1, w] of [[38, Y(14), 45, Y(4.5), 7.5], [42, Y(15.5), 50, Y(7), 6.5], [46, Y(16), 52.5, Y(11), 4.5]]) P.lock(x0, y0, x1, y1, w, hr, HV);
    grooves(P, hr, [[43, Y(14), 46.5, Y(8)], [47, Y(15), 50, Y(11)]]); grooves(P, hr, [[40, Y(9), 43, Y(5.5)]], 4); return; }
  if (st === 'curly') { P.shade(40, Y(18), 12, 3, sk, 1); curls(P, hr, HV, [[44, Y(15), 4.4], [49, Y(18), 3.8], [39, Y(13), 4.2]]); return; }
  if (st === 'short') { P.shade(40, Y(17), 12, 3, sk, 1); for (const [x0, y0, x1, y1, w] of [[36, 11, 46, 18.5, 7], [42, 11.5, 51.5, 17.5, 5.5]]) P.lock(x0, Y(y0), x1, Y(y1), w, hr, HV); grooves(P, hr, [[41, Y(14), 46, Y(17)]]); return; }
  P.shade(39, Y(19), 13, 4, sk, 1);
  const fr = st === 'long' ? [[35, 11, 43, 23, 7], [40, 11, 49, 23, 6.5], [45, 12, 51.5, 21, 5]] : [[35, 12, 42, 21.5, 6], [40, 12, 48.5, 22, 7], [45, 12.5, 52.5, 20.5, 5.5]];
  for (const [x0, y0, x1, y1, w] of fr) P.lock(x0, Y(y0), x1, Y(y1), w, hr, HV);
  grooves(P, hr, [[38.5, Y(15), 41, Y(19.5)], [43.5, Y(15), 47, Y(19.5)]]);
};
/* the front view's hairline per style, matched to the profile: y on the brow's centre line, x0 the temple it reaches
   (the sides keep falling past it), jag a ragged edge for loose hair */
const HAIRLINE = { short: { y: 20, x0: 22 }, tousled: { y: 20.5, x0: 21, jag: [0, 1.5, .5, 2, 1] }, long: { y: 20.5, x0: 22, jag: [0, 1, 0, 1.5] },
  ponytail: { y: 18, x0: 22 }, bun: { y: 18, x0: 22 }, curly: { y: 20, x0: 21, jag: [0, 1.5, 2, 1.5, 0, 1] } };
for (const [id, c] of Object.entries(CUTS)) HAIRLINE[id] = c.line;
const styleOf = o => (HAIR_STYLES.includes(o.style) ? o.style : 'tousled');
const figOf = o => (FIGURES.includes(o.gender) ? o.gender : 'n');
const lipCol = sk => mix(sk.base, '#b0404a', .5);

/* ---------- face drafts (owner, 18 Dec 2026: "a lot more detail to character faces"; a sample sheet to pick from).
   Each draws eyes, brows, nose, mouth and cheeks on the 72 x 96 front view; freckles and the beard as before. ---------- */
const WHITE = '#f4efe6', IRIS = ramp('#5e4632');
const mirror = (x0, w, i, left) => left ? x0 + i : x0 + w - 1 - i;  /* i counted from the outer corner */
const extras = (P, sk, hr, face) => {
  if (face === 'freckled') P.pts([[21, 34], [24, 35], [22, 36], [47, 34], [50, 35], [48, 36], [23, 37], [49, 37]], freck(sk));
  if (face === 'bearded') { P.ell(36, 37.5, 15.6, 12, hr, { clip: (X, Y) => Y >= 38 && !(Y === 40 && X >= 32 && X <= 39) });
    P.pts([[33, 40], [34, 40], [35, 40], [36, 40], [37, 40], [38, 40]], '#3a2420'); for (const [x, y] of [[27, 43], [35, 46], [43, 43], [31, 45], [40, 45]]) P.tone(x, y, hr, 3); P.tline(30, 47, 41, 47, hr, 1); return true; }
  return false; };
const cheeks = (P, sk, rows, xs) => { for (const x0 of xs) for (const y of rows) for (let i = 0; i < 4; i++) if ((i + y) % 2 === 0 || y === rows[0]) P.fix(x0 + i, y, blush(sk)); };
const yawn = (P, sk) => { P.ell(36, 41.5, 3, 3.4, ramp('#5a2a2a'), { flat: 1 }); P.pts([[35, 42], [36, 42], [35, 43], [36, 43]], '#b04a4a'); };
const FACE_DRAFT = {
  /* A, storybook: five-wide eyes with whites, a brown iris, a pupil and two catchlights; tapered brows; a lit nose
     bridge with nostrils; a small smile with a lit lower lip; checker blush and a soft chin shadow */
  A(P, { sk, hr, fg, ex, face, shut, down }) {
    for (const [x0, left] of [[24, true], [41, false]]) {
      if (shut) { P.pts([[x0, 30], [x0 + 1, 31], [x0 + 2, 31], [x0 + 3, 31], [x0 + 4, 30]], sk.out); P.pts([[x0 + 1, 32], [x0 + 3, 32]], sk.lo); continue; }
      const top = down ? 29 : 28;
      P.line(x0, top - 1, x0 + 4, top - 1, INK); P.fix(mirror(x0, 5, 0, left) + (left ? -1 : 1), top - 2, INK);        /* the upper lid, a flick at the outer corner */
      for (let y = top; y <= 31; y++) { P.fix(x0, y, WHITE); P.fix(x0 + 4, y, WHITE); for (let i = 1; i <= 3; i++) P.fix(x0 + i, y, y === top ? IRIS.lo : y === 31 ? IRIS.hi : IRIS.base); }
      P.fix(x0 + 2, Math.min(31, top + 1), INK); P.fix(x0 + 2, Math.min(31, top + 2), INK);                           /* the pupil */
      P.fix(x0 + (left ? 1 : 3), top + (down ? 0 : 1), '#ffffff'); if (!down) P.fix(x0 + (left ? 3 : 1), 31, mix(IRIS.hi, '#ffffff', .5));
      P.line(x0 + 1, 32, x0 + 3, 32, sk.lo);                                                                             /* the lower lid */
      if (fg === 'f') { P.fix(mirror(x0, 5, 0, left) + (left ? -2 : 2), top - 2, INK); P.fix(mirror(x0, 5, 0, left) + (left ? -1 : 1), top - 3, INK); }
    }
    const by = ex === 'eager' ? 23 : 24;
    P.pts([[23, by + 1], [24, by], [25, by], [26, by], [27, by], [28, by], [29, by + 1], [27, by + 1], [28, by + 1]], hr.lo);
    P.pts([[42, by + 1], [43, by], [44, by], [45, by], [46, by], [47, by], [48, by + 1], [43, by + 1], [44, by + 1]], hr.lo);
    if (fg === 'm') { P.line(25, by - 1, 28, by - 1, hr.lo); P.line(43, by - 1, 46, by - 1, hr.lo); }
    P.pts([[35, 32], [35, 33], [35, 34]], sk.hi); P.pts([[36, 35], [37, 36], [35, 37], [36, 37]], sk.lo); P.pts([[34, 37], [37, 37]], sk.out);
    cheeks(P, sk, [35, 36], [20, 48]);
    if (ex === 'yawn' || ex === 'stretch') { yawn(P, sk); return; }
    if (extras(P, sk, hr, face)) return;
    const m = mix(sk.out, '#8a3a30', .45);
    P.pts([[32, 40], [39, 40]], m); P.line(33, 41, 38, 41, m); P.pts([[35, 39], [36, 39]], sk.lo);
    P.line(34, 42, 37, 42, fg === 'f' ? lipCol(sk) : mix(sk.base, '#b0505a', .3)); P.pts([[35, 43], [36, 43]], sk.hi);
    P.line(32, 46, 39, 46, sk.lo);
  },
  /* B, big and bright: taller eyes with a deep-to-light iris, two catchlights and lashes; a dot of a nose; a wide open smile */
  B(P, { sk, hr, fg, ex, face, shut, down }) {
    for (const [x0, left] of [[24, true], [41, false]]) {
      if (shut) { P.pts([[x0, 30], [x0 + 1, 31], [x0 + 2, 31], [x0 + 3, 31], [x0 + 4, 30]], INK); continue; }
      const top = down ? 28 : 26;
      P.line(x0 - (left ? 1 : 0), top - 1, x0 + 4 + (left ? 0 : 1), top - 1, INK); P.line(x0, top - 2, x0 + 4, top - 2, INK);
      for (let y = top; y <= 32; y++) { P.fix(x0, y, y > top + 1 ? WHITE : INK); P.fix(x0 + 4, y, y > top + 1 ? WHITE : INK);
        for (let i = 1; i <= 3; i++) P.fix(x0 + i, y, y <= top + 1 ? INK : y <= 29 ? IRIS.lo : y <= 31 ? IRIS.base : IRIS.gl); }
      P.pts([[x0 + 2, 29], [x0 + 2, 30]], INK);
      P.pts([[x0 + (left ? 1 : 2), top + 1], [x0 + (left ? 2 : 3), top + 1], [x0 + (left ? 1 : 2), top + 2]], '#ffffff'); P.fix(x0 + (left ? 3 : 1), 31, '#ffffff');
      P.fix(mirror(x0, 5, 0, left) + (left ? -1 : 1), top - 2, INK); P.fix(mirror(x0, 5, 0, left) + (left ? -2 : 2), top - 3, INK);
      if (fg === 'f') P.fix(mirror(x0, 5, 1, left) + (left ? -1 : 1), top - 3, INK);
    }
    const by = ex === 'eager' ? 21 : 22;
    P.line(24, by, 28, by, hr.lo); P.line(42, by, 46, by, hr.lo); if (fg === 'm') { P.line(24, by + 1, 28, by + 1, hr.lo); P.line(42, by + 1, 46, by + 1, hr.lo); }
    P.pts([[36, 36]], sk.lo); P.fix(35, 35, sk.hi);
    cheeks(P, sk, [34, 35], [19, 49]);
    if (ex === 'yawn' || ex === 'stretch') { yawn(P, sk); return; }
    if (extras(P, sk, hr, face)) return;
    P.pts([[31, 39], [40, 39]], sk.out); P.line(32, 40, 39, 40, INK); P.line(33, 41, 38, 41, '#7a2a2a'); P.line(34, 42, 37, 42, '#c0505a'); P.pts([[34, 40], [35, 40], [36, 40], [37, 40]], '#fff6ee');
  },
  /* C, grounded: almond eyes with whites at both ends and a lid crease, heavier straight brows, a shaded nose with
     nostrils, a philtrum, coloured lips and smile lines */
  C(P, { sk, hr, fg, ex, face, shut, down }) {
    for (const [x0, left] of [[23, true], [41, false]]) {
      if (shut) { P.line(x0, 31, x0 + 5, 31, sk.out); P.line(x0 + 1, 28, x0 + 4, 28, sk.lo); continue; }
      const top = down ? 30 : 29;
      P.line(x0 + 1, top - 1, x0 + 4, top - 1, INK); P.fix(x0, top, INK); P.fix(x0 + 5, top, INK);
      P.line(x0 + 1, top - 2, x0 + 4, top - 2, sk.lo);                                                                   /* the crease */
      for (let y = top; y <= 31; y++) { P.fix(x0 + 1, y, WHITE); P.fix(x0 + 4, y, WHITE); P.fix(x0 + 2, y, IRIS.base); P.fix(x0 + 3, y, IRIS.lo); }
      P.fix(x0 + 3, top + 1 > 31 ? 31 : top + 1, INK); P.fix(x0 + 2, top, '#ffffff');
      P.line(x0 + 1, 32, x0 + 4, 32, sk.out); P.line(x0 + 1, 33, x0 + 4, 33, sk.lo);                                    /* the lower lid and the shadow under it */
      if (fg === 'f') { P.fix(mirror(x0, 6, 0, left) + (left ? -1 : 1), top - 1, INK); }
    }
    const by = ex === 'eager' ? 24 : 25;
    for (const [a, b] of [[22, 29], [41, 48]]) { P.line(a, by, b, by, hr.lo); P.line(a + 1, by - 1, b - 1, by - 1, fg === 'm' ? hr.lo : hr.base); }
    P.pts([[37, 31], [37, 32], [37, 33], [37, 34], [38, 35]], sk.lo); P.pts([[35, 31], [35, 32], [35, 33]], sk.hi);
    P.pts([[34, 36], [35, 36], [36, 36], [37, 36]], sk.lo); P.pts([[33, 36], [38, 36]], sk.out);
    P.pts([[21, 36], [22, 36], [49, 36], [50, 36]], blush(sk));
    if (ex === 'yawn' || ex === 'stretch') { yawn(P, sk); return; }
    if (extras(P, sk, hr, face)) return;
    P.pts([[35, 38], [36, 38]], sk.lo); P.pts([[30, 38], [30, 39], [41, 38], [41, 39]], sk.lo);
    const lip = fg === 'f' ? lipCol(sk) : mix(sk.base, '#a04a44', .35);
    P.line(33, 40, 38, 40, lip); P.pts([[32, 41], [39, 41]], sk.out); P.line(33, 41, 38, 41, mix(sk.out, '#7a2a28', .5)); P.line(34, 42, 37, 42, lip); P.pts([[35, 43], [36, 43]], sk.hi);
    P.line(32, 46, 39, 46, sk.lo);
  },
};
A.FACE_DRAFTS = Object.keys(FACE_DRAFT);

/* ---------- the tailor's clothes (owner, 13 Dec 2026: "tunics, cloaks and hats", js/wardrobe.js sells them) ----------
   Looks only. Each piece is its own drawing for both views, in the hero's style: soft light from the top left, a
   material ramp, the outline in its darkest colour. A hat sits above the brows (front) and over the ear (profile) and
   tucks a tall cut under it (TUCK); a hood hides the hair it covers. A tunic is the body's cloth: the default tunic's
   shape in its own colours, then its own make (a smock's gathers, a gansey's ribs, a robe to the ankles); its sleeve
   colour dresses the arms the work rig and the fight stage draw. A cloak hangs behind the body: in front, its sides
   show past the arms and between the boots, its collar over the shoulders; in profile it falls down the back from the
   shoulder to the ground and swings with the stride. ctx = { sk, hr, br (the body's ramp), fg, Y (profile rows), dy,
   wk (the stride, -1 standing) }. */
const TUCK = new Set(['bun', 'topknot', 'crownbraid', 'flamecrest']);
/* the hair a hat presses flat: every pixel of the hair above row y (art rows) goes, so nothing pokes through the crown */
const pressHair = (P, hr, y) => { const s = P.s, top = Math.round(y * M); for (let Y = 0; Y < Math.min(top, s.h); Y++) for (let X = 0; X < s.w; X++) { const p = s.px[Y * s.w + X]; if (p && p.r === hr) s.px[Y * s.w + X] = null; } };
const GOLD = R.gold, BRASS = ramp('#c89a3a'), WOODC = ramp('#8a6040'), CREAM = '#e8dcc0';
/* a seeded hash for the texture flecks (never Math.random: a drawing is the same every time) */
/* a lock's light volume around its own stroke (a tail of cloth, a scarf's end, a plume) */
const V = (x0, y0, x1, y1, w) => [(x0 + x1) / 2 - w * .3, (y0 + y1) / 2 - w * .3, Math.abs(x1 - x0) / 2 + w, Math.abs(y1 - y0) / 2 + w];
const hsh = (x, y, s = 0) => ((((x + 7) * 73856093) ^ ((y + 3) * 19349663) ^ (s * 83492791)) >>> 0) % 997;
/* the cloak behind, front view: from the shoulders out to the hem, a fold down each side, the shadowed right */
const cloakFront = (P, c, hem = 86, spread = 0) => { P.poly([[17, 44], [55, 44], [62 + spread, hem], [10 - spread, hem]], c);
  P.shade(50, 46, 14 + spread, hem - 46, c, 1); P.shade(10 - spread, 52, 5, hem - 52, c, 3); P.tline(13 - spread / 2, 60, 11 - spread, hem - 1, c, 1); P.tline(59 + spread / 2, 60, 61 + spread, hem - 1, c, 0); P.tline(35, 66, 35, hem - 2, c, 1); };
/* the cloak behind, profile: down the back from the shoulder, the hem trailing with the stride (contact steps trail more) */
const cloakSide = (P, c, x, o = {}) => { const { Y, wk, dy } = x, sw = wk < 0 ? 0 : [3, 1, 3, 1][wk], hem = Math.min(93, (o.hem || 88) + dy), back = (o.back || 9) - sw;
  P.poly([[22.5, Y(41)], [34, Y(41)], [32, hem], [back, hem - 1], [back + 2, hem - 12]], c);
  P.shade(back, Y(50), 8, hem - Y(50), c, 1); P.tline(22, Y(48), back + 4, hem - 3, c, 1); P.tline(27, Y(52), back + 11, hem - 2, c, 1); P.tline(23, Y(44), 17, Y(60), c, 3); return { hem, back }; };
/* the collar over the shoulders, front view, and its clasp */
const collarFront = (P, c, clasp) => { P.poly([[19, 44], [53, 44], [56, 50.5], [16, 50.5]], c); P.line(17, 50, 55, 50, c.lo); P.tline(21, 45, 50, 45, c, 3);
  if (clasp) { P.ell(36, 47.5, 2.6, 2.4, clasp); P.fix(35, 46, clasp.gl); } };
/* the collar over the near shoulder, profile */
const collarSide = (P, c, x, clasp) => { const { Y } = x; P.poly([[23.5, Y(41)], [40.5, Y(41)], [42, Y(46)], [24, Y(47.5)]], c); P.tline(25, Y(42), 39, Y(42), c, 3); P.tline(25, Y(47), 41, Y(46), c, 1);
  if (clasp) { P.ell(41, Y(44), 2.2, 2.2, clasp); P.fix(40, Y(43), clasp.gl); } };
const CLOTHES = {
  /* ===== hats ===== */
  /* Willowbrook: a straw hat, a round crown and a wide brim, a red band */
  straw: { kind: 'hat', press: [15, 14],
    front(P, x) { const s = ramp('#d8b860'), b = ramp('#a83a2a'); P.shade(20, 21, 32, 3, x.sk, 1);
      P.ell(36, 17.5, 28, 5.2, s, { flat: 1 }); P.shade(9, 19, 54, 4, s, 1); for (let X = 11; X < 62; X += 3) P.tone(X, 17 + (X % 2), s, 1);
      P.ell(36, 11, 14.5, 9.5, s, { clip: (X, Y) => Y <= 16 }); P.ell(36, 11, 14.5, 9.5, b, { flat: 1, clip: (X, Y) => Y >= 13 && Y <= 15 });
      for (let Y = 4; Y < 13; Y += 3) for (let X = 25; X < 48; X += 4) P.tone(X + (Y % 2) * 2, Y, s, 1); P.fix(41, 14, b.gl); },
    side(P, x) { const { Y } = x, s = ramp('#d8b860'), b = ramp('#a83a2a'); P.shade(38, Y(18), 14, 3, x.sk, 1);
      P.ell(35, Y(15.5), 26, 3.8, s, { flat: 1 }); P.shade(10, Y(16), 52, 3, s, 1); for (let X = 12; X < 60; X += 3) P.tone(X, Y(15) + (X % 2), s, 1);
      P.ell(33, Y(9.5), 13, 8.5, s, { clip: (X, Yy) => Yy <= Y(14) }); P.ell(33, Y(9.5), 13, 8.5, b, { flat: 1, clip: (X, Yy) => Yy >= Y(11) && Yy <= Y(13) });
      for (let Yy = Y(3); Yy < Y(11); Yy += 3) for (let X = 24; X < 44; X += 4) P.tone(X + (Yy % 2) * 2, Yy, s, 1); P.lock(22, Y(12), 15, Y(19), 3, b, V(22, Y(12), 15, Y(19), 3)); } },
  /* Mossbarrow: a market cap, soft tweed pulled over to the front, a short peak, a button on top */
  flatcap: { kind: 'hat', press: [13, 12],
    front(P, x) { const t = ramp('#7a5a3a'); P.shade(20, 21, 32, 3, x.sk, 1);
      P.ell(36, 13, 22, 8.5, t, { clip: (X, Y) => Y <= 18 }); P.ell(36, 19, 16, 3.4, ramp('#5e4430'), { flat: 1, clip: (X, Y) => Y >= 17 });
      for (let Y = 6; Y < 18; Y++) for (let X = 15; X < 58; X++) if (hsh(X, Y) % 9 === 0) P.tone(X, Y, t, (X + Y) % 2 ? 1 : 3);
      P.tline(16, 17, 56, 17, t, 1); P.tline(30, 6, 22, 16, t, 1); P.tline(42, 6, 50, 16, t, 1); P.ell(36, 5, 1.8, 1.5, t); },
    side(P, x) { const { Y } = x, t = ramp('#7a5a3a'), pk = ramp('#5e4430'); P.shade(40, Y(17), 12, 3, x.sk, 1);
      P.ell(34, Y(11), 19, 8, t, { clip: (X, Yy) => Yy <= Y(16) }); P.poly([[42, Y(14)], [57, Y(16)], [56, Y(18)], [41, Y(17.5)]], pk);
      for (let Yy = Y(4); Yy < Y(16); Yy++) for (let X = 15; X < 53; X++) if (hsh(X, Yy) % 9 === 0) P.tone(X, Yy, t, (X + Yy) % 2 ? 1 : 3);
      P.tline(16, Y(15), 50, Y(15), t, 1); P.tline(33, Y(4), 46, Y(13), t, 1); P.ell(33, Y(3), 1.8, 1.5, t); } },
  /* Saltmere: a sou'wester, yellow oilskin, a round crown, the brim long at the back to keep the rain off the neck */
  souwester: { kind: 'hat', press: [15, 13],
    front(P, x) { const o = ramp('#e0b028', { gl: .75 }); P.shade(20, 21, 32, 3, x.sk, 1);
      P.poly([[9, 23], [14, 16], [58, 16], [63, 23], [55, 21], [17, 21]], o); P.ell(36, 11, 16.5, 10, o, { clip: (X, Y) => Y <= 17 });
      P.tline(17, 20, 55, 20, o, 1); P.tline(20, 15, 52, 15, o, 1); P.tline(36, 2, 36, 14, o, 1); P.pts([[28, 5], [27, 6], [29, 5]], o.gl);
      P.line(16, 23, 19, 40, '#5a4a2a'); P.line(56, 23, 53, 40, '#5a4a2a'); },
    side(P, x) { const { Y } = x, o = ramp('#e0b028', { gl: .75 }); P.shade(40, Y(17), 12, 3, x.sk, 1);
      P.poly([[13, Y(14)], [55, Y(14)], [58, Y(17)], [44, Y(18)], [24, Y(19)], [12, Y(28)], [9, Y(25)]], o); P.ell(33, Y(9), 14.5, 9.5, o, { clip: (X, Yy) => Yy <= Y(15) });
      P.tline(14, Y(17), 54, Y(16), o, 1); P.tline(19, Y(13), 47, Y(13), o, 1); P.tline(33, Y(0), 33, Y(12), o, 1); P.pts([[25, Y(3)], [26, Y(3)], [24, Y(4)]], o.gl); P.line(41, Y(19), 43, Y(38), '#5a4a2a'); } },
  /* Ironpeak: a fur-lined hood, oiled leather with a ruff of pale fur round the face */
  furhood: { kind: 'hat', press: [16, 13], hood: true,
    front(P, x) { const l = ramp('#6a4a30'), f = ramp('#d4c8b2'), face = (X, Y) => ((X + .5 - 36) / 15.5) ** 2 + ((Y + .5 - 32) / 14) ** 2 <= 1;
      P.ell(36, 27, 25, 24, l, { clip: (X, Y) => Y >= 2 && Y <= 48 && !face(X, Y) }); P.tline(36, 4, 36, 14, l, 1); P.tline(20, 8, 14, 30, l, 3); P.tline(52, 8, 58, 30, l, 1);
      for (let a = 0; a < 26; a++) { const t = a / 26 * Math.PI * 2, X = 36 + Math.cos(t) * 16.5, Y = 32 + Math.sin(t) * 15; if (Y > 45) continue; P.ell(X, Y, 2.6, 2.4, f, { vol: [30, 18, 24, 24] }); }
      for (let a = 0; a < 26; a += 2) { const t = a / 26 * Math.PI * 2, X = 36 + Math.cos(t) * 18, Y = 32 + Math.sin(t) * 16.5; if (Y > 45) continue; P.tone(Math.floor(X), Math.floor(Y), f, 1); } },
    side(P, x) { const { Y } = x, l = ramp('#6a4a30'), f = ramp('#d4c8b2');
      P.ell(33.5, Y(24.5), 21, 22, l, { clip: (X, Yy) => Yy >= Y(2) && Yy <= Y(45) && !(X >= 40 && Yy >= Y(15) && Yy <= Y(44)) }); P.poly([[15, Y(13)], [5, Y(22)], [15.5, Y(27)]], l);
      P.tline(20, Y(8), 14, Y(30), l, 3); P.tline(24, Y(20), 30, Y(40), l, 1);
      for (let yy = 13; yy <= 44; yy += 2.6) { const X = 40 + Math.sin(yy * .7) * .8 - (yy > 36 ? (yy - 36) * .5 : 0) - (yy < 18 ? (18 - yy) * .6 : 0); P.ell(X, Y(yy), 2.6, 2.2, f, { vol: [36, Y(18), 10, 24] }); } } },
  /* Gloomfen: a reed hat, a wide woven cone that sheds the fen's drizzle, tied under the chin */
  reedcone: { kind: 'hat', press: [20, 17],
    front(P, x) { const r = ramp('#a8a05a'); P.shade(20, 21, 32, 4, x.sk, 1);
      P.poly([[6, 21], [36, 0], [66, 21], [60, 23], [12, 23]], r); P.shade(36, 3, 30, 20, r, 1); P.tline(6, 21, 66, 21, r, 3);
      for (const k of [.3, .55, .8]) P.tline(36 - 30 * k, 21 * k, 36 + 30 * k, 21 * k, r, 1); for (let X = 12; X < 62; X += 5) P.tline(36, 2, X, 21, r, 1);
      P.line(18, 23, 24, 42, '#5a5030'); P.line(54, 23, 48, 42, '#5a5030'); },
    side(P, x) { const { Y } = x, r = ramp('#a8a05a'); P.shade(38, Y(18), 14, 4, x.sk, 1);
      P.poly([[8, Y(18)], [34, Y(-1)], [61, Y(18)], [55, Y(20)], [14, Y(20)]], r); P.shade(34, Y(2), 28, 18, r, 1); P.tline(8, Y(18), 61, Y(18), r, 3);
      for (const k of [.3, .55, .8]) P.tline(34 - 26 * k, Y(-1 + 19 * k), 34 + 27 * k, Y(-1 + 19 * k), r, 1); for (let X = 14; X < 58; X += 6) P.tline(34, Y(1), X, Y(18), r, 1); P.line(40, Y(20), 41, Y(38), '#5a5030'); } },
  /* Emberfall: a headscarf, red cloth with ash-pale spots, knotted over the right ear with the tails hanging */
  emberscarf: { kind: 'hat', press: [15, 13],
    front(P, x) { const c = ramp('#b8462a'); P.shade(20, 21, 32, 3, x.sk, 1);
      P.ell(36, 17, 21, 11.5, c, { clip: (X, Y) => Y <= 21 }); P.tline(16, 20, 56, 20, c, 1); P.tline(20, 21, 52, 21, c, 0);
      for (let Y = 7; Y < 20; Y += 3) for (let X = 18; X < 56; X += 5) P.fix(X + (Y % 2) * 2, Y, '#e8c8a0');
      P.ell(57, 19, 3.4, 3, c); P.lock(57, 21, 61, 33, 4.5, c, V(57, 21, 61, 33, 4.5)); P.lock(58, 21, 64, 30, 4, c, V(58, 21, 64, 30, 4)); P.tline(30, 8, 22, 18, c, 1); P.tline(44, 9, 52, 18, c, 1); },
    side(P, x) { const { Y } = x, c = ramp('#b8462a'); P.shade(40, Y(17), 12, 3, x.sk, 1);
      P.ell(34, Y(15), 17.5, 10.5, c, { clip: (X, Yy) => Yy <= Y(19) }); P.tline(17, Y(18), 50, Y(18), c, 1);
      for (let Yy = Y(6); Yy < Y(18); Yy += 3) for (let X = 20; X < 50; X += 5) P.fix(X + (Yy % 2) * 2, Yy, '#e8c8a0');
      P.ell(18, Y(17), 3.4, 3, c); P.lock(17, Y(19), 12, Y(31), 4.5, c, V(17, Y(19), 12, Y(31), 4.5)); P.lock(18, Y(19), 9, Y(28), 4, c, V(18, Y(19), 9, Y(28), 4)); } },
  /* Skyreach: a pilgrim's hat, broad grey felt with the front brim turned up and a shell pinned to it */
  pilgrim: { kind: 'hat', press: [15, 14],
    front(P, x) { const f = ramp('#7a6e60'), sh = ramp('#ecdcc0'); P.shade(20, 21, 32, 3, x.sk, 1);
      P.ell(36, 18, 27, 4.4, f, { flat: 1 }); P.shade(10, 19, 52, 3, f, 1); P.ell(36, 9, 13, 6, f, { clip: (X, Y) => Y <= 14 });
      P.ell(36, 13, 18, 9, f, { clip: (X, Y) => Y >= 6 && Y <= 18 }); P.tline(20, 17, 52, 17, f, 1); P.tline(22, 9, 50, 9, f, 3);
      P.ell(36, 12.5, 3.6, 3.2, sh); for (const d of [-2, 0, 2]) P.line(36, 15, 36 + d, 10.5, sh.lo); P.line(26, 16, 46, 16, '#5a3a2a'); },
    side(P, x) { const { Y } = x, f = ramp('#7a6e60'), sh = ramp('#ecdcc0'); P.shade(38, Y(18), 14, 3, x.sk, 1);
      P.ell(35, Y(15.5), 25, 3.4, f, { flat: 1 }); P.shade(10, Y(16), 50, 3, f, 1); P.ell(32, Y(10), 12.5, 6.5, f, { clip: (X, Yy) => Yy <= Y(14) });
      P.poly([[50, Y(15)], [58, Y(5)], [61, Y(7)], [57, Y(15)]], f); P.ell(56.5, Y(9.5), 2.4, 2.4, sh); P.line(56, Y(11), 57, Y(8), sh.lo);
      P.tline(14, Y(15), 55, Y(15), f, 1); P.line(20, Y(13), 48, Y(13), '#5a3a2a'); } },
  /* the Hollow Crown: an old court hat, a slouched velvet cap gone dusty, a brooch and a long grey plume */
  courthat: { kind: 'hat', press: [15, 13],
    front(P, x) { const v = ramp('#5a3a6a'), pl = ramp('#d8d4cc'); P.shade(20, 21, 32, 3, x.sk, 1);
      P.ell(32, 12, 22, 8.5, v, { clip: (X, Y) => Y <= 19 }); P.ell(13, 16, 6, 4, v); P.rect(17, 17, 39, 3, ramp('#3e2a4c')); P.tline(18, 17, 54, 17, v, 1);
      P.tline(22, 6, 14, 14, v, 3); P.tline(38, 6, 46, 14, v, 1);
      P.lock(48, 15, 64, 1, 5.5, pl, V(48, 15, 64, 1, 5.5)); P.lock(50, 15, 67, 6, 4, pl, V(50, 15, 67, 6, 4)); for (let i = 0; i < 6; i++) P.tline(50 + i * 2.4, 13 - i * 2, 52 + i * 2.4, 14 - i * 2, pl, 1);
      P.ell(48, 16, 2.4, 2.2, GOLD); P.fix(47, 15, GOLD.gl); P.fix(48, 16, '#7a3ac8'); },
    side(P, x) { const { Y } = x, v = ramp('#5a3a6a'), pl = ramp('#d8d4cc'); P.shade(40, Y(17), 12, 3, x.sk, 1);
      P.ell(32, Y(10.5), 19, 7.5, v, { clip: (X, Yy) => Yy <= Y(16) }); P.ell(46, Y(12), 6, 4, v); P.rect(15, Y(15), 37, 3, ramp('#3e2a4c')); P.tline(22, Y(5), 14, Y(12), v, 3);
      P.lock(22, Y(12), 6, Y(-1), 5.5, pl, V(22, Y(12), 6, Y(-1), 5.5)); P.lock(20, Y(13), 3, Y(4), 4, pl, V(20, Y(13), 3, Y(4), 4)); for (let i = 0; i < 6; i++) P.tline(20 - i * 2.4, Y(11 - i * 2), 18 - i * 2.4, Y(12 - i * 2), pl, 1);
      P.ell(22, Y(14), 2.4, 2.2, GOLD); P.fix(21, Y(13), GOLD.gl); } },

  /* ===== tunics (each its own make; the sleeves in `sleeve`) ===== */
  /* Willowbrook: a farmhand's smock, loose oatmeal linen to mid-thigh, gathered across the chest, no belt */
  smock: { kind: 'tunic', main: '#c8b48a', sleeve: '#c8b48a', belt: false,
    front(P, x) { const c = x.br; P.poly([[20, 58], [52, 58], [55, 75], [17, 75]], c); P.shade(46, 58, 10, 17, c, 1); P.tline(17, 75, 55, 75, c, 1);
      P.ell(36, 46, 5.5, 2.4, ramp('#a8946a'), { flat: 1 }); for (let X = 24; X <= 48; X += 2) for (let Y = 49; Y <= 54; Y += 2) P.tone(X + (Y % 4 ? 1 : 0), Y, c, 1);
      for (const X of [26, 31, 41, 46]) P.tline(X, 57, X + (X - 36) * .15, 73, c, 1); },
    side(P, x) { const { Y, dy } = x, c = x.br; P.poly([[24, 58 + dy], [46, 58 + dy], [48.5, Math.min(86, 75 + dy)], [21, Math.min(86, 75 + dy)]], c); P.shade(21, 60 + dy, 4, 15, c, 1, true);
      for (let X = 31; X <= 42; X += 2) for (let Yy = Y(45); Yy <= Y(51); Yy += 2) P.tone(X + ((Yy - Y(45)) % 4 ? 1 : 0), Yy, c, 1); P.tline(29, 60 + dy, 27, Math.min(84, 73 + dy), c, 1); P.tline(40, 60 + dy, 42, Math.min(84, 73 + dy), c, 1); P.tline(21, Math.min(86, 75 + dy), 48, Math.min(86, 75 + dy), c, 1); } },
  /* Mossbarrow: a market waistcoat, red over a cream shirt, brass buttons, a watch chain that has no watch */
  waistcoat: { kind: 'tunic', main: '#e4dcc4', sleeve: '#e4dcc4',
    front(P, x) { const w = ramp('#8a3a2a'); P.poly([[23, 45], [31, 45], [36, 56], [36, 62], [21, 62], [21, 49]], w); P.poly([[41, 45], [49, 45], [51, 49], [51, 62], [36, 62], [36, 56]], w);
      P.shade(44, 46, 7, 16, w, 1); P.line(36, 50, 36, 61, w.out); for (const Y of [52, 55, 58]) { P.fix(34, Y, BRASS.base); P.fix(34, Y - 1, BRASS.gl); }
      P.line(24, 57, 29, 57, w.lo); P.line(43, 57, 48, 57, w.lo); P.pts([[38, 54], [40, 55], [42, 55], [44, 56]], BRASS.hi); P.line(32, 45, 36, 49, '#a89a80'); P.line(40, 45, 36, 49, '#a89a80'); },
    side(P, x) { const { Y, dy } = x, w = ramp('#8a3a2a'); P.poly([[28, Y(42)], [36, Y(42)], [44, Y(52)], [45.5, 60 + dy], [26, 60 + dy], [25, Y(48)]], w); P.shade(25, Y(47), 3, 14, w, 1, true);
      P.line(39, Y(45), 44, Y(53), w.out); for (const yy of [50, 53, 56]) { P.fix(43, Y(yy), BRASS.base); } P.pts([[38, Y(53)], [36, Y(55)], [34, Y(55)]], BRASS.hi); P.line(28, Y(56), 33, Y(56), w.lo); } },
  /* Saltmere: a fisher's gansey, navy wool knitted close, a rolled neck, ribs down and a band of diamonds across */
  gansey: { kind: 'tunic', main: '#2e3e6a', sleeve: '#2e3e6a',
    front(P, x) { const c = x.br; P.ell(36, 45.5, 8, 2.6, c, { flat: 1 }); P.tline(29, 45, 43, 45, c, 3);
      for (let X = 23; X < 50; X += 2) P.tline(X, 54, X, 60, c, (X % 4) ? 1 : 3);
      for (let X = 22; X < 51; X++) { const t = (X - 22) % 6, d = Math.min(t, 6 - t); P.tone(X, 51 - d * .5 | 0, c, 3); P.tone(X, 49 + d * .5 | 0, c, 3); } P.tline(22, 48, 50, 48, c, 1); P.tline(22, 53, 50, 53, c, 1);
      for (let Y = 49; Y < 61; Y += 2) { P.tone(16, Y, c, 1); P.tone(55, Y, c, 1); } },
    side(P, x) { const { Y, dy } = x, c = x.br; P.ell(38, Y(42.5), 6, 2.4, c, { flat: 1 }); P.tline(33, Y(42), 43, Y(42), c, 3);
      for (let X = 27; X < 46; X += 2) P.tline(X, Y(53), X, 59 + dy, c, (X % 4) ? 1 : 3);
      for (let X = 26; X < 46; X++) { const t = (X - 26) % 6, d = Math.min(t, 6 - t); P.tone(X, Y(50) - d * .5 | 0, c, 3); P.tone(X, Y(48) + d * .5 | 0, c, 3); } P.tline(26, Y(47), 45, Y(47), c, 1); P.tline(26, Y(52), 46, Y(52), c, 1); } },
  /* Ironpeak: a miner's jerkin, oiled leather without sleeves over a grey shirt, laced up the front, two pockets */
  jerkin: { kind: 'tunic', main: '#76767c', sleeve: '#76767c',
    front(P, x) { const j = ramp('#6a4a30'); P.poly([[23, 45], [49, 45], [51, 49], [51, 66], [21, 66], [21, 49]], j); P.shade(45, 46, 6, 20, j, 1);
      P.poly([[33, 45], [39, 45], [36, 49]], ramp('#58585e')); P.line(36, 49, 36, 65, j.out);
      for (let Y = 50; Y < 62; Y += 3) { P.fix(34, Y, CREAM); P.fix(35, Y + 1, CREAM); P.fix(37, Y + 1, CREAM); P.fix(38, Y, CREAM); }
      for (const X of [24, 41]) { P.rect(X, 52, 7, 6, j); P.line(X, 52, X + 6, 52, j.lo); P.line(X, 57, X + 6, 57, j.out); P.fix(X + 3, 53, '#c8c8cc'); }
      for (const [X, Y] of [[22, 47], [50, 47], [22, 64], [50, 64]]) P.fix(X, Y, '#c8c8cc'); },
    side(P, x) { const { Y, dy } = x, j = ramp('#6a4a30'); P.poly([[24.5, Y(42)], [41, Y(42)], [45.5, Y(54)], [45.5, 66 + dy], [24, 66 + dy]], j); P.shade(24, Y(44), 3, 22, j, 1, true);
      for (let yy = 47; yy < 60; yy += 3) { P.fix(43, Y(yy), CREAM); P.fix(44, Y(yy + 1), CREAM); } P.rect(34, Y(51), 7, 6, j); P.line(34, Y(51), 40, Y(51), j.lo); P.line(34, Y(56), 40, Y(56), j.out); P.fix(37, Y(52), '#c8c8cc'); } },
  /* Gloomfen: a marsh tunic, moss-dyed and patched, the hem cut ragged, a cord for a belt */
  marsh: { kind: 'tunic', main: '#4a5a34', sleeve: '#4a5a34', belt: 'cord',
    front(P, x) { const c = x.br, p = ramp('#6a5a3a'); for (let X = 19; X < 54; X += 3) P.poly([[X, 68], [X + 3, 68], [X + 1.5, 72 + (hsh(X, 1) % 3)]], c);
      P.rect(26, 52, 6, 5, p); P.pts([[26, 52], [28, 52], [31, 52], [26, 56], [31, 56]], p.lo); P.rect(43, 56, 5, 4, ramp('#3a4a2a')); P.line(43, 56, 47, 56, '#8a7a5a');
      for (let Y = 47; Y < 66; Y += 4) P.tone(23 + (Y % 3), Y, c, 3); P.poly([[33, 45], [39, 45], [36, 50]], ramp(c.lo)); },
    side(P, x) { const { Y, dy } = x, c = x.br, p = ramp('#6a5a3a'); for (let X = 22; X < 46; X += 3) P.poly([[X, 68 + dy], [X + 3, 68 + dy], [X + 1.5, Math.min(88, 72 + dy + (hsh(X, 2) % 3))]], c);
      P.rect(33, Y(49), 6, 5, p); P.pts([[33, Y(49)], [38, Y(49)], [33, Y(53)], [38, Y(53)]], p.lo); P.pts([[41, Y(43)], [40, Y(44)]], ramp(c.lo).base); } },
  /* Emberfall: a smith's apron, scorched leather from the chest to the knee over a charcoal shirt */
  apron: { kind: 'tunic', main: '#4a4a50', sleeve: '#4a4a50', belt: false,
    front(P, x) { const a = ramp('#8a5230'); P.poly([[27, 48], [45, 48], [46, 60], [49, 61], [50, 80], [22, 80], [23, 61], [26, 60]], a); P.shade(44, 50, 6, 30, a, 1);
      P.line(27, 48, 31, 45, a.lo); P.line(45, 48, 41, 45, a.lo); P.line(20, 61, 52, 61, ramp('#5a3a22').base); P.rect(30, 64, 12, 6, a); P.line(30, 64, 41, 64, a.lo);
      for (const [X, Y] of [[33, 72], [41, 76], [28, 55], [44, 69], [36, 52]]) { P.fix(X, Y, '#3a2418'); P.fix(X + 1, Y, '#5a3420'); } P.fix(29, 73, '#e8783a'); },
    side(P, x) { const { Y, dy } = x, a = ramp('#8a5230'); P.poly([[40, Y(45)], [45, Y(46)], [47, Y(54)], [47, 61 + dy], [49, Math.min(88, 80 + dy)], [40, Math.min(88, 80 + dy)], [40.5, 61 + dy]], a);
      P.line(40, Y(45), 37, Y(42), a.lo); P.line(24, 61 + dy, 46, 61 + dy, ramp('#5a3a22').base); P.fix(43, 70 + dy, '#3a2418'); P.fix(44, 70 + dy, '#5a3420'); P.fix(44, Y(52), '#3a2418'); } },
  /* Skyreach: a monk's robe, saffron to the ankles, a darker cloth over one shoulder, a rope at the waist */
  monk: { kind: 'tunic', main: '#c8762a', sleeve: '#c8762a', belt: 'rope', long: true,
    front(P, x) { const c = x.br, d = ramp('#9a4a1e'); P.poly([[21, 45], [51, 45], [56, 87], [16, 87]], c); P.shade(46, 48, 11, 39, c, 1);
      P.poly([[20, 45], [30, 45], [52, 66], [52, 72], [44, 72], [20, 52]], d); P.tline(22, 46, 50, 70, d, 3);
      for (const X of [24, 31, 41, 48]) P.tline(X, 66, X + (X - 36) * .2, 85, c, 1); P.tline(16, 87, 56, 87, c, 1); },
    side(P, x) { const { Y, dy } = x, c = x.br, d = ramp('#9a4a1e'), hem = Math.min(88, 86 + dy); P.poly([[24, 60 + dy], [46.5, 60 + dy], [52, hem], [18, hem]], c); P.shade(18, 62 + dy, 5, hem - 62 - dy, c, 1, true);
      P.poly([[25, Y(42)], [34, Y(42)], [46, Y(58)], [44, Y(62)], [24, Y(50)]], d); P.tline(27, Y(43), 44, Y(59), d, 3); P.tline(30, 64 + dy, 26, hem - 2, c, 1); P.tline(40, 64 + dy, 44, hem - 2, c, 1); } },
  /* the Hollow Crown: a courtier's doublet, faded blue velvet slashed to show the gold lining, puffed at the shoulder */
  doublet: { kind: 'tunic', main: '#3e5a6e', sleeve: '#3e5a6e',
    front(P, x) { const c = x.br; P.poly([[20, 64], [52, 64], [55, 71], [17, 71]], c); P.tline(17, 70, 55, 70, c, 1);
      for (const X of [25, 30, 42, 47]) { P.line(X, 49, X, 58, '#d8b048'); P.line(X + 1, 49, X + 1, 58, '#a8802a'); }
      P.line(36, 46, 36, 60, GOLD.base); for (let Y = 48; Y < 60; Y += 3) P.fix(37, Y, GOLD.gl); P.ell(17.5, 48.5, 4.5, 3.5, c); P.ell(54.5, 48.5, 4.5, 3.5, c);
      P.pts([[16, 48], [18, 47], [53, 48], [55, 47]], '#d8b048'); P.ell(36, 45.5, 6, 2, ramp('#e8e0d0'), { flat: 1 }); },
    side(P, x) { const { Y, dy } = x, c = x.br; P.poly([[23, 64 + dy], [46, 64 + dy], [48.5, Math.min(86, 71 + dy)], [21, Math.min(86, 71 + dy)]], c);
      for (const X of [29, 34, 39]) { P.line(X, Y(47), X, Y(56), '#d8b048'); P.line(X + 1, Y(47), X + 1, Y(56), '#a8802a'); } P.line(44, Y(44), 45, Y(58), GOLD.base); P.ell(32, Y(45), 5, 3.5, c); P.ell(39, Y(42.5), 4, 1.8, ramp('#e8e0d0'), { flat: 1 }); } },

  /* ===== cloaks ===== */
  /* Willowbrook: a homespun cloak, green wool, the hood down behind the neck, a wooden toggle */
  homespun: { kind: 'cloak', col: '#4a6a3a',
    behind(P) { const c = ramp('#4a6a3a'); cloakFront(P, c, 85); },
    front(P) { const c = ramp('#4a6a3a'); P.ell(36, 44, 14, 3.4, c, { flat: 1 }); collarFront(P, c, null); P.rect(35, 46, 3, 5, WOODC); P.line(35, 46, 37, 46, WOODC.hi); P.line(33, 48, 39, 48, '#3a2a1a'); },
    back(P, x) { const c = ramp('#4a6a3a'); cloakSide(P, c, x, { hem: 87 }); },
    fore(P, x) { const { Y } = x, c = ramp('#4a6a3a'); P.ell(23, Y(40), 7, 5, c); P.tline(19, Y(38), 26, Y(37), c, 3); collarSide(P, c, x, null); P.rect(40, Y(43), 2, 4, WOODC); } },
  /* Mossbarrow: a patchwork cloak, brown wool mended in every colour the market sells */
  patchwork: { kind: 'cloak', col: '#7a5a40',
    behind(P) { const c = ramp('#7a5a40'); cloakFront(P, c, 84);
      for (const [X, Y, w, h, col] of [[11, 70, 5, 6, '#a8542a'], [57, 64, 4, 7, '#4a6a8a'], [12, 78, 4, 5, '#7a8a3a'], [56, 76, 5, 5, '#8a4a6a'], [34, 72, 5, 5, '#c8a050']]) { const p = ramp(col); P.rect(X, Y, w, h, p); P.pts([[X, Y], [X + w - 1, Y], [X, Y + h - 1]], p.lo); } },
    front(P) { const c = ramp('#7a5a40'); collarFront(P, c, BRASS); P.rect(22, 45, 5, 4, ramp('#4a6a8a')); P.rect(45, 45, 5, 4, ramp('#a8542a')); },
    back(P, x) { const { Y } = x, c = ramp('#7a5a40'), { hem, back } = cloakSide(P, c, x, { hem: 86 });
      for (const [X, Yy, w, h, col] of [[14, hem - 14, 5, 6, '#a8542a'], [22, Y(52), 4, 6, '#4a6a8a'], [back + 2, hem - 6, 5, 4, '#7a8a3a'], [26, hem - 10, 4, 5, '#c8a050']]) { const p = ramp(col); P.rect(X, Yy, w, h, p); P.pts([[X, Yy], [X + w - 1, Yy]], p.lo); } },
    fore(P, x) { const { Y } = x, c = ramp('#7a5a40'); collarSide(P, c, x, BRASS); P.rect(29, Y(42), 5, 4, ramp('#8a4a6a')); } },
  /* Saltmere: an oilskin cloak, dark green and slick with wax, the light running down it in streaks */
  oilskin: { kind: 'cloak', col: '#2e4a3e',
    behind(P) { const c = ramp('#2e4a3e', { gl: .7 }); cloakFront(P, c, 86); for (const [x0, x1] of [[12, 10], [15, 13], [58, 60]]) P.tline(x0, 56, x1, 82, c, 4); P.tline(10, 86, 62, 86, c, 1); },
    front(P) { const c = ramp('#2e4a3e', { gl: .7 }); collarFront(P, c, ramp('#9aa3ad')); P.tline(22, 45, 30, 45, c, 4); },
    back(P, x) { const { Y } = x, c = ramp('#2e4a3e', { gl: .7 }), { hem, back } = cloakSide(P, c, x, { hem: 88 }); P.tline(21, Y(46), back + 3, hem - 4, c, 4); P.tline(24, Y(50), back + 8, hem - 6, c, 4); },
    fore(P, x) { const c = ramp('#2e4a3e', { gl: .7 }); collarSide(P, c, x, ramp('#9aa3ad')); P.tline(26, x.Y(42), 34, x.Y(42), c, 4); } },
  /* Ironpeak: a bearskin cloak, heavy fur to the boots, a ruff round the shoulders, the hem left ragged */
  bearskin: { kind: 'cloak', col: '#5a4030',
    behind(P) { const c = ramp('#5a4030'); cloakFront(P, c, 83, 1); for (let X = 9; X < 64; X += 3) P.poly([[X, 82], [X + 3, 82], [X + 1.5, 86 + hsh(X, 4) % 3]], c);
      for (let Y = 50; Y < 82; Y += 3) for (const X of [11, 59]) P.tone(X + (hsh(X, Y) % 3), Y, c, (Y % 2) ? 1 : 3); },
    front(P) { const f = ramp('#6a5040'); for (let X = 17; X <= 55; X += 3.2) P.ell(X, 46 + Math.abs(X - 36) * .08, 3.4, 3.4, f, { vol: [30, 40, 30, 12] }); P.tline(18, 49, 54, 49, f, 1); },
    back(P, x) { const c = ramp('#5a4030'), { hem, back } = cloakSide(P, c, x, { hem: 85 }); for (let X = back; X < 32; X += 3) P.poly([[X, hem - 1], [X + 3, hem - 1], [X + 1.5, Math.min(95, hem + 2 + hsh(X, 5) % 3)]], c);
      for (let Yy = x.Y(48); Yy < hem; Yy += 3) P.tone(back + 3 + (hsh(Yy, 3) % 4), Yy, c, (Yy % 2) ? 1 : 3); },
    fore(P, x) { const { Y } = x, f = ramp('#6a5040'); for (let X = 22; X <= 40; X += 3.2) P.ell(X, Y(43.5), 3.4, 3.4, f, { vol: [28, Y(38), 18, 12] }); P.ell(20, Y(40), 4, 4, f, { vol: [18, Y(36), 8, 8] }); } },
  /* Gloomfen: a reed cloak, rushes bound into a thatch that sheds the wet, the ends left loose */
  reedcloak: { kind: 'cloak', col: '#7a8a4a',
    behind(P) { const c = ramp('#7a8a4a'); cloakFront(P, c, 82); for (let X = 10; X < 63; X += 2) { P.tline(X, 52 + (X % 4), X - (X < 36 ? 1 : -1), 82, c, (X % 4) ? 1 : 3); P.cap(X, 82, X + (hsh(X, 6) % 3) - 1, 86 + hsh(X, 7) % 3, 1.6, c, 2); }
      P.tline(11, 66, 61, 66, ramp('#5a4a2a'), 2); },
    front(P) { const c = ramp('#7a8a4a'); collarFront(P, c, null); for (let X = 19; X < 54; X += 2) P.tone(X, 48 + (X % 3), c, 1); P.line(30, 49, 36, 52, '#5a4a2a'); P.line(42, 49, 36, 52, '#5a4a2a'); },
    back(P, x) { const c = ramp('#7a8a4a'), { hem, back } = cloakSide(P, c, x, { hem: 84 }); for (let X = back + 1; X < 32; X += 2) { P.tline(X + 6, x.Y(50), X, hem - 1, c, (X % 4) ? 1 : 3); P.cap(X, hem, X - 1, Math.min(95, hem + 2 + hsh(X, 8) % 3), 1.6, c, 2); } },
    fore(P, x) { const c = ramp('#7a8a4a'); collarSide(P, c, x, null); for (let X = 25; X < 41; X += 2) P.tone(X, x.Y(44) + (X % 3), c, 1); } },
  /* Emberfall: an ashcloth cloak, charcoal outside and ember orange inside, the hem singed with sparks still in it */
  ashcloth: { kind: 'cloak', col: '#3a3434',
    behind(P) { const c = ramp('#3a3434'), l = ramp('#d0602a'); cloakFront(P, c, 86); P.poly([[13, 60], [15, 60], [14, 86], [11, 86]], l); P.poly([[57, 60], [59, 60], [61, 86], [58, 86]], l);
      for (const X of [16, 22, 31, 40, 50, 56]) { P.fix(X, 85, '#e8783a'); P.fix(X + 1, 84, '#ffb860'); } P.tline(10, 86, 62, 86, c, 0); },
    front(P) { const c = ramp('#3a3434'); collarFront(P, c, ramp('#c8602a')); P.line(19, 44, 53, 44, '#d0602a'); },
    back(P, x) { const c = ramp('#3a3434'), l = ramp('#d0602a'), { hem, back } = cloakSide(P, c, x, { hem: 88 }); P.poly([[back, hem - 1], [back + 2, hem - 12], [back + 4, hem - 12], [back + 3, hem - 1]], l);
      for (const X of [back + 6, 20, 27]) { P.fix(X, hem - 1, '#e8783a'); P.fix(X + 1, hem - 2, '#ffb860'); } },
    fore(P, x) { const c = ramp('#3a3434'); collarSide(P, c, x, ramp('#c8602a')); P.line(24, x.Y(41), 40, x.Y(41), '#d0602a'); } },
  /* Skyreach: a mountain cloak, cloud-white wool with a blue band near the hem, a silver clasp */
  mountain: { kind: 'cloak', col: '#dcdcd4',
    behind(P) { const c = ramp('#dcdcd4'), b = ramp('#3a5a8a'); cloakFront(P, c, 87); P.poly([[10.5, 79], [61.5, 79], [62, 83], [10, 83]], b); P.tline(10, 80, 62, 80, b, 3); },
    front(P) { const c = ramp('#dcdcd4'); collarFront(P, c, ramp('#c8d0d8')); P.line(18, 50, 54, 50, '#3a5a8a'); },
    back(P, x) { const c = ramp('#dcdcd4'), b = ramp('#3a5a8a'), { hem, back } = cloakSide(P, c, x, { hem: 89 }); P.poly([[back + 1, hem - 8], [32.5, hem - 8], [32.2, hem - 4], [back, hem - 4]], b); },
    fore(P, x) { const c = ramp('#dcdcd4'); collarSide(P, c, x, ramp('#c8d0d8')); P.line(24, x.Y(47), 41, x.Y(46), '#3a5a8a'); } },
  /* the Hollow Crown: a royal cloak, wine velvet gone thin, an ermine collar with its black tails, a frayed gold edge */
  royal: { kind: 'cloak', col: '#6a2e4a',
    behind(P) { const c = ramp('#6a2e4a'); cloakFront(P, c, 89, 2); P.line(8, 89, 64, 89, '#c8a040'); for (const X of [13, 29, 47, 60]) P.fix(X, 89, '#6a2e4a'); P.tline(10, 56, 8, 88, ramp('#c8a040'), 2); P.tline(62, 56, 64, 88, ramp('#c8a040'), 1); },
    front(P) { const e = ramp('#ece6da'); P.poly([[17, 43], [55, 43], [58, 51], [14, 51]], e); P.tline(17, 50, 57, 50, e, 1);
      for (const [X, Y] of [[19, 46], [25, 48], [31, 45], [41, 45], [47, 48], [53, 46], [36, 49]]) { P.fix(X, Y, '#1a1a22'); P.fix(X, Y + 1, '#1a1a22'); } P.ell(36, 47, 2.6, 2.4, GOLD); P.fix(35, 46, GOLD.gl); },
    back(P, x) { const { Y } = x, c = ramp('#6a2e4a'), { hem, back } = cloakSide(P, c, x, { hem: 90, back: 7 }); P.line(back, hem, 32, hem, '#c8a040'); P.tline(22.5, Y(42), back + 2, hem - 12, ramp('#c8a040'), 2); },
    fore(P, x) { const { Y } = x, e = ramp('#ece6da'); P.ell(23, Y(41), 6, 4, e); P.poly([[23, Y(40)], [41, Y(40)], [42.5, Y(47)], [23, Y(48)]], e);
      for (const [X, yy] of [[26, 43], [32, 45], [38, 43], [22, 40]]) { P.fix(X, Y(yy), '#1a1a22'); P.fix(X, Y(yy + 1), '#1a1a22'); } P.ell(42, Y(44), 2.2, 2.2, GOLD); } }
};
const clothesOf = (o, kind) => { const c = o && CLOTHES[o[kind === 'tunic' ? 'garb' : kind]]; return c && c.kind === kind ? c : null; };
/* under a hat or a helm a tall cut is tucked away: it is drawn as a close crop, the falls behind still show */
const tuckOf = (st, covered) => (covered && TUCK.has(st) ? 'short' : st);

/* ================= front ================= */
function front72(o = {}) {
  const hat = !spec(o.helm) ? clothesOf(o, 'hat') : null, garb = !spec(o.body) ? clothesOf(o, 'tunic') : null, cloak = clothesOf(o, 'cloak');
  const sk = SKIN[o.skin ?? 0], hr = HAIR[o.hair ?? 1], tunic = ramp(garb ? garb.main : o.tunic || '#3f7fbf'), pants = ramp('#5a4636'), boots = ramp('#3e2c22'), belt = ramp('#7a4e28');
  const P = painter(), ex = o.expr || '', L = ex === 'stretch' ? -9 : 0, wipe = ex === 'wipe', st = tuckOf(styleOf(o), !!(spec(o.helm) || hat)), fg = figOf(o), ctx = { sk, hr, fg };
  if (cloak) cloak.behind(P, ctx);
  if ((!spec(o.helm) && !(hat && hat.hood)) || FALLS.has(st)) hairBehindFront(P, st, hr);
  /* legs and boots: feet on rows 81-89, as the small hero's rows 27-29 */
  const legs = spec(o.legs), lt = legs ? (legs.type || 'plate') : null, lr = legs ? (lt === 'plate' ? metal(legs.col) : soft(legs.col)) : pants;
  for (const x of [25, 39]) { P.rect(x, 67, 9, 16, lr); P.line(x + 7, 69, x + 7, 81, lr.lo); }
  if (lt === 'plate') for (const x of [25, 39]) { P.ell(x + 4.5, 74.5, 4.2, 3.2, lr); P.fix(x + 3, 73, lr.gl); P.line(x, 78, x + 8, 78, mix(legs.col, '#1a1838', .35)); }
  else if (lt === 'chaps') for (const x of [25, 39]) { P.pts([[x + 3, 69], [x + 5, 69]], '#e6c86a'); P.line(x, 75, x + 8, 75, lr.lo); P.fix(x + 2, 78, lr.hi); P.fix(x + 6, 78, lr.hi); }
  else { P.fix(28, 74, lr.hi); P.fix(28, 75, lr.hi); P.fix(42, 74, lr.hi); P.fix(42, 75, lr.hi); }
  for (const x of [22, 39]) { P.rect(x, 81, 12, 8, boots); P.ell(x + (x < 30 ? 4 : 8), 84.5, 5, 3.6, boots); P.line(x, 89, x + 11, 89, '#24180f');
    P.tone(x + 2, 81, boots, 4); P.tone(x + 3, 81, boots, 4); P.tone(x + 2, 82, boots, 3); P.line(x, 85, x + 11, 85, boots.lo); P.fix(x + 5, 83, boots.hi); }
  if (lt === 'robe') { P.poly([[18, 63], [54, 63], [57, 86], [15, 86]], lr); P.line(36, 66, 36, 84, lr.lo); P.line(15, 86, 56, 86, R.gold.base); for (let y = 69; y < 84; y += 4) { P.fix(22, y, lr.lo); P.fix(50, y + 2, lr.lo); } }
  /* body: a short tunic with a belt; body armour replaces it */
  const body = spec(o.body), bt = body ? (body.type || 'plate') : null, br = body ? (bt === 'plate' ? metal(body.col) : soft(body.col)) : tunic;
  if (bt === 'robe') P.poly([[21, 45], [51, 45], [57, 86], [15, 86]], br);
  else { const sh = fg === 'm' ? 2 : fg === 'f' ? -1 : 0, wa = fg === 'f' ? 1.5 : 0;
    P.poly([[25 - sh, 45], [47 + sh, 45], [51, 48.5], [51 - wa, 57], [51, 63], [21, 63], [21 + wa, 57], [21, 48.5]], br); P.poly([[20, 60], [52, 60], [54, 69], [18, 69]], br);
    if (bt !== 'plate') { P.shade(22, 48, 2, 12, br, 3, true); P.shade(24, 48, 1, 12, br, 3); P.shade(46, 47, 2, 22, br, 1); P.shade(48, 48, 4, 21, br, 1, true); P.shade(26, 45, 20, 2, br, 1); } }
  if (bt === 'robe') { P.line(35, 48, 35, 85, R.gold.base); P.line(36, 48, 36, 85, R.gold.hi); P.line(15, 86, 56, 86, R.gold.base); for (let y = 54; y < 84; y += 6) { P.fix(24, y, br.lo); P.fix(47, y + 3, br.lo); } }
  else if (bt === 'vest') { P.line(35, 48, 35, 60, br.lo); P.line(36, 48, 36, 60, br.lo); for (let y = 48; y <= 59; y += 3) { P.fix(32, y, '#e8dcc0'); P.fix(39, y, '#e8dcc0'); } for (let y = 47; y < 66; y += 5) { P.fix(23, y, br.lo); P.fix(48, y + 2, br.lo); } }
  else if (bt === 'plate') { P.ell(21.75, 48.75, 6.9, 5.1, br); P.ell(50.25, 48.75, 6.9, 5.1, br); P.ell(36, 53.25, 10.5, 6.9, br); P.line(35, 48, 35, 62, br.lo); P.line(36, 48, 36, 62, br.hi);
    P.pts([[28, 50], [27, 51], [28, 52]], br.gl); for (const x of [24, 47]) P.fix(x, 57, mix(body.col, '#1a1838', .4)); }
  else if (garb) { ctx.br = br; garb.front(P, ctx); }
  else { /* the tunic's neck opening and its lacing */
    P.poly([[32, 45], [40, 45], [36, 51]], ramp(tunic.lo)); P.line(32, 45, 36, 50, tunic.out); P.line(39, 45, 36, 50, tunic.out);
    P.pts([[34, 47], [37, 47], [35, 48], [36, 48]], '#e8dcc0'); for (let y = 51; y < 62; y += 4) { P.fix(25, y, tunic.lo); P.fix(46, y + 2, tunic.lo); } }
  if (garb && typeof garb.belt === 'string') { const rp = ramp(garb.belt === 'rope' ? '#d8c088' : '#8a7a50'); P.cap(21, 62.5, 51, 62.5, 2.6, rp, 2); P.ell(31, 63, 2, 2, rp); P.cap(30.5, 64, 29, 72, 1.8, rp, 2); P.cap(32, 64, 33, 70, 1.8, rp, 2); }
  else if (bt !== 'robe' && !(garb && garb.belt === false)) { P.rect(21, 61, 30, 4, belt); P.line(21, 64, 50, 64, belt.lo); P.rect(33, 61, 6, 4, R.gold); P.pts([[35, 62], [36, 62], [35, 63], [36, 63]], '#8a5a1a'); P.fix(33, 61, R.gold.gl);
    P.rect(42, 66, 6, 5, R.leather); P.line(42, 66, 47, 66, R.leather.lo); P.fix(44, 68, '#e6b84a'); }
  if (cloak) cloak.front(P, ctx);
  else if (o.cape) { const c = soft(o.cape); P.rect(18, 45, 36, 6, c); P.line(18, 50, 53, 50, c.lo); P.fix(18, 45, c.lo); P.fix(53, 45, c.lo); P.rect(33, 46, 6, 4, R.gold); P.fix(35, 47, '#8a5a1a'); P.fix(36, 48, '#8a5a1a'); }
  /* arms: sleeves and fists; the right one holds the weapon */
  const sleeve = body && bt !== 'vest' ? br : tunic;
  if (!wipe) { P.poly([[15, 47 + L], [21, 47 + L], [21, 63 + L], [14, 63 + L]], sleeve); P.line(14, 62 + L, 20, 62 + L, sleeve.lo); P.ell(17.25, 66.5 + L, 3.9, 3.6, sk); P.fix(18, 68 + L, sk.lo); P.fix(15, 65 + L, sk.hi); }
  P.poly([[51, 47 + L], [57, 47 + L], [58, 63 + L], [51, 63 + L]], sleeve); P.line(51, 62 + L, 57, 62 + L, sleeve.lo); P.ell(54.75, 66.5 + L, 3.9, 3.6, sk); P.fix(56, 68 + L, sk.lo);
  if (!wipe) P.shade(15, 48 + L, 1, 13, sleeve, 3, true); P.shade(55, 48 + L, 1, 14, sleeve, 1); P.shade(56, 48 + L, 2, 14, sleeve, 1, true);
  if (bt === 'plate') { P.ell(17.25, 56 + L, 3.9, 3, br); P.ell(54.75, 56 + L, 3.9, 3, br); }
  /* head: a big round face, the ears, then the hair */
  P.ell(36, 30, 18.6, 16.8, sk, { min: 2 }); P.ell(36, 41, fg === 'm' ? 13.5 : fg === 'f' ? 11 : 12, fg === 'm' ? 5.6 : 5.1, sk, { flat: 1 });
  P.ell(14.5, 32, 3.3, 4.5, sk); P.ell(57.5, 32, 3.3, 4.5, sk); P.pts([[14, 31], [14, 32], [14, 33]], sk.lo); P.pts([[57, 31], [57, 32], [57, 33]], sk.lo);
  hairFront(P, st, hr, sk);
  /* the hairline where the profile has it (owner, 12 Dec 2026: "decide which looks best/most realistic and ensure the
     opposing view matches it like for like"; the side views won): the fringe stops on the upper forehead, the brows show */
  const HL = HAIRLINE[st];
  if (HL) { const jag = HL.jag || [0], hl = X => HL.y + ((X - 36) / 14) ** 2 * 3 + jag[(X >> 1) % jag.length];
    P.ell(36, 30, 18.6, 16.8, sk, { min: 2, clip: (X, Y) => X >= HL.x0 && X <= 72 - HL.x0 && Y > hl(X) && Y <= 28 });
    for (let X = HL.x0; X <= 72 - HL.x0; X++) P.shade(X, Math.floor(hl(X)) + 1, 1, 2, sk, 1); }
  /* the face */
  const face = o.face || 'bright', shut = ex === 'blink' || ex === 'yawn' || ex === 'stretch', down = ex === 'pack';
  /* the storybook face (owner, 18 Dec 2026, style A from the sample sheet); faceDraft 'old' is the plain face */
  const fd = o.faceDraft || 'A';
  if (FACE_DRAFT[fd]) FACE_DRAFT[fd](P, { sk, hr, fg, ex, face, shut, down });
  else {
  for (const x of [25, 42]) {
    if (shut) P.pts([[x - 1, 30], [x, 31], [x + 1, 31], [x + 2, 31], [x + 3, 30]], sk.out);
    else if (down) { P.pts([[x, 31], [x + 1, 31], [x + 2, 31], [x, 32], [x + 1, 32], [x + 2, 32]], INK); P.pts([[x - 1, 29], [x, 29], [x + 1, 29], [x + 2, 29], [x + 3, 29]], sk.out); }
    else { for (let j = 28; j <= 32; j++) for (let i = 0; i < 3; i++) P.fix(x + i, j, INK); P.fix(x - 1, 28, INK); P.fix(x, 29, '#ffffff'); P.fix(x + 1, 29, '#ffffff'); P.fix(x, 30, '#ffffff'); P.fix(x + 2, 32, '#3a3a5a'); }
  }
  { P.line(23, 25, 28, 25, hr.lo); P.line(42, 25, 47, 25, hr.lo); P.fix(23, 26, hr.lo); P.fix(47, 26, hr.lo); if (fg === 'm') { P.line(24, 24, 28, 24, hr.lo); P.line(42, 24, 46, 24, hr.lo); } }
  if (fg === 'f' && !shut) { P.pts([[23, 27], [22, 26], [24, 27]], INK); P.pts([[45, 27], [46, 26], [44, 27]], INK); }
  P.pts([[35, 36], [36, 36], [36, 37]], sk.lo);                                                                       /* the nose's shadow */
  if (face === 'bright') for (const x of [20, 47]) P.pts([[x, 35], [x + 1, 35], [x + 2, 35], [x + 3, 35], [x + 1, 36], [x + 2, 36]], blush(sk));
  if (face === 'freckled') P.pts([[21, 34], [24, 35], [22, 36], [47, 34], [50, 35], [48, 36], [23, 37], [49, 37]], freck(sk));
  if (ex === 'yawn' || ex === 'stretch') { P.ell(36, 41.5, 3, 3.4, ramp(SHUT), { flat: 1 }); P.pts([[35, 42], [36, 42], [35, 43], [36, 43]], THROAT); }
  else if (face === 'bearded') { P.ell(36, 37.5, 15.6, 12, hr, { clip: (X, Y) => Y >= 38 && !(Y === 40 && X >= 32 && X <= 39) });
    P.pts([[33, 40], [34, 40], [35, 40], [36, 40], [37, 40], [38, 40]], SHUT); for (const [x, y] of [[27, 43], [35, 46], [43, 43], [31, 45], [40, 45]]) P.tone(x, y, hr, 3); P.tline(30, 47, 41, 47, hr, 1); }
  else if (fg === 'f') { P.line(33, 41, 38, 41, mix(sk.out, '#b0404a', .35)); P.fix(32, 40, sk.lo); P.fix(39, 40, sk.lo); P.pts([[34, 42], [35, 42], [36, 42], [37, 42]], lipCol(sk)); }
  else { P.line(33, 41, 38, 41, sk.out); P.fix(32, 40, sk.lo); P.fix(39, 40, sk.lo); P.fix(35, 42, sk.lo); P.fix(36, 42, sk.lo); }
  }
  if (CUTS[st] && CUTS[st].over && !spec(o.helm) && !(hat && hat.hood)) CUTS[st].over(P, hr);                                           /* a lock across the face */
  /* headgear fitted to the big head; helmets are open-faced (the eyes always show) */
  const helm = spec(o.helm);
  if (helm) { const t = helm.type || 'helm'; if (t !== 'crown') pressHair(P, hr, 10); /* nothing pokes through the top of a helm or hood */
    if (t === 'coif' || t === 'hood') { const c = soft(helm.col);
      P.ell(36, 27, 25.2, 24.6, c, { clip: (X, Y) => Y >= (t === 'hood' ? 0 : 6) && Y <= 47 && !(X >= 21 && X <= 50 && Y >= 24 && Y <= 44) });
      if (t === 'hood') { P.ell(35.5, 2, 3, 3, c); P.line(21, 46, 50, 46, R.gold.base); P.line(21, 23, 50, 23, c.lo); }
      else { for (let x = 15; x <= 56; x += 3) { P.fix(x, 46, c.lo); P.fix(x + 1, 45, c.hi); } for (let y = 12; y < 44; y += 4) for (let x = 14; x < 58; x += 4) if (!(x >= 20 && x <= 51 && y >= 22)) P.fix(x + (y % 8 ? 2 : 0), y, c.lo); P.line(22, 23, 49, 23, c.lo); } }
    else if (t === 'crown') { const c = metal(helm.col); P.rect(18, 6, 36, 6, c); for (const x of [18, 27, 34.5, 43.5, 51]) P.poly([[x, 6], [x + 1.5, -1], [x + 3, 6]], c);
      P.pts([[34, 8], [35, 8], [34, 9], [35, 9]], '#ff7ad0'); P.pts([[43, 8], [44, 8], [43, 9], [44, 9]], '#7ad0ff'); P.pts([[25, 8], [26, 8], [25, 9], [26, 9]], '#7ae8a0'); P.line(18, 11, 53, 11, c.lo); P.line(19, 7, 52, 7, c.gl); }
    else { const m = metal(helm.col);
      P.ell(36, 24, 24.6, 23.4, m, { clip: (X, Y) => Y < 23 });
      P.rect(12, 22, 48, 5, m); P.line(12, 26, 59, 26, m.lo); P.rect(12, 27, 6, 14, m); P.rect(54, 27, 6, 14, m);             /* dome, brim, cheek guards */
      P.line(35, 3, 35, 21, m.lo); P.line(36, 3, 36, 21, m.hi); for (const x of [15, 56]) for (const y of [24, 33]) P.fix(x, y, m.gl);
      if (t === 'horned') { const hh = ramp('#efe2c4'); P.poly([[15, 12], [3, -2], [7.5, -3], [21, 7.5]], hh); P.poly([[57, 12], [69, -2], [64.5, -3], [51, 7.5]], hh); P.line(8, 3, 14, 9, hh.lo); P.line(64, 3, 58, 9, hh.lo); } } }
  else if (hat) { pressHair(P, hr, hat.press[0]); hat.front(P, ctx); }
  /* a shield on the left arm */
  const shield = spec(o.shield);
  if (shield) { const m = metal(shield.col), Y = L, face2 = ramp(mix(shield.col, '#c8483c', .45)), trim = mix(shield.col, '#f0e0a0', .4);
    P.poly([[3, 48 + Y], [25.5, 48 + Y], [25.5, 67.5 + Y], [14.25, 79.5 + Y], [3, 67.5 + Y]], m); P.poly([[6, 51 + Y], [22.5, 51 + Y], [22.5, 66 + Y], [14.25, 75 + Y], [6, 66 + Y]], face2);
    P.line(14, 52 + Y, 14, 73 + Y, trim); P.line(7, 60 + Y, 22, 60 + Y, trim); P.ell(14.5, 60.5 + Y, 3, 3, R.gold); P.tone(6, 51 + Y, m, 4); P.tone(7, 51 + Y, m, 4); P.tone(6, 52 + Y, m, 4); }
  /* the weapon in the right fist */
  const wpn = typeof o.weapon === 'string' ? { type: o.weapon, col: R[o.blade || (o.weapon === 'axe' ? 'iron' : 'steel')].base } : o.weapon;
  if (wpn) frontWeapon(P, wpn, 51, 64 + L);
  /* the free (left) hand: at the brow, with a bead of sweat flicked off, or holding the belt pouch open */
  if (wipe) { P.cap(16, 60, 17, 45, 7, sleeve); P.cap(17, 45, 21, 34, 7, sleeve); P.ell(23, 26.5, 4.6, 3.6, sk); P.pts([[61, 20], [62, 20]], '#cfe8f2'); P.fix(63, 18, '#ffffff'); P.fix(65, 16, '#cfe8f2'); }
  if (ex === 'pack') { P.rect(18, 63, 9, 9, R.leather); P.line(18, 63, 26, 63, R.leather.lo); P.fix(24, 66, '#e6b84a'); P.ell(16.5, 64.5, 3.6, 3, sk); }
  return P.s;
}

/* ================= in profile, facing right ================= */
/* the body's geometry follows the small side hero three times over, so the work rig's joints still meet it: shoulders at
   logical (11, 16) and (12, 15), the belt on row 20 (art rows 60-63), the hanging knuckles 8 px up, the feet on the
   bottom row; postures drop the head and chest by WORK_POSTURE.dy logical px */
const POSTURE = A.WORK_POSTURE || { stand: { dy: 0 }, crouch: { dy: 3 }, kneel: { dy: 6 }, sit: { dy: 6 } };
const slung = (P, sl, Y) => { const t = sl.type, col = sl.col || '#9a9aa4';
  if (t === 'bow') { const w = ramp(mix(col, '#6a4a2a', .35)); let last = null; for (let y = -24; y <= 24; y++) { const bx = 18 - (7.5 - (y * y) / 78); if (last) P.cap(last[0], last[1], bx, Y(55.5) + y, 3, w); last = [bx, Y(55.5) + y]; } P.line(27, Y(32), 19, 79, '#e8dcc0'); }
  else if (t === 'crossbow') { const w = ramp(mix(col, '#6a4a2a', .35)), ir = metal('#9aa3ad'); P.cap(30.5, Y(30), 15.5, 69, 3.4, w); P.cap(15, Y(29), 34.5, Y(38), 2.6, ir); }
  else if (t === 'knives') { const m = metal(col); P.cap(23, Y(45), 23, Y(64), 2, R.leather); for (const y of [48, 54, 60]) { P.rect(21, Y(y), 3, 3, m); P.fix(21, Y(y), m.gl); P.rect(24, Y(y), 3, 3, R.leather); } }
  else if (t === 'wand') { const w = ramp(mix(col, '#6a4a2a', .3)); P.cap(21.5, 57, 28, 72, 2.6, w); }
  else if (t === 'staff') { const w = ramp(mix(col, '#6a4a2a', .3)); P.cap(35, Y(9), 14, 84, 3.4, w); P.ell(35.25, Y(8.25), 4.8, 4.8, ramp(sl.orb || '#8fc0ff', { gl: .85 })); P.fix(33, Y(6), '#ffffff'); }
  else { const m = metal(col); P.cap(32.5, Y(27), 14, 73.5, 3.2, m); P.line(31, Y(28), 15, 73, m.gl); P.cap(27, Y(28.5), 37.5, Y(34.5), 2.4, ramp('#c8a050')); P.cap(33, Y(21), 30, Y(27), 2.6, ramp('#5a3e26')); } };

function side72(o = {}) {
  const hat = !spec(o.helm) ? clothesOf(o, 'hat') : null, garb = !spec(o.body) ? clothesOf(o, 'tunic') : null, cloak = clothesOf(o, 'cloak');
  const sk = SKIN[o.skin ?? 0], hr = HAIR[o.hair ?? 1], tunic = ramp(garb ? garb.main : o.tunic || '#3f7fbf'), pants = ramp('#5a4636'), boots = ramp('#3e2c22'), belt = ramp('#7a4e28');
  const P = painter(), ex = o.expr || '', st = tuckOf(styleOf(o), !!(spec(o.helm) || hat)), fg = figOf(o);
  const wk = o.walk != null ? ((o.walk % 4) + 4) % 4 : -1, pose = wk < 0 && POSTURE[o.posture] ? o.posture : 'stand', dy = (POSTURE[pose] || POSTURE.stand).dy * KF;
  const hu = ex === 'stretch' || wk === 1 || wk === 3 ? -3 : 0, Y = y => y + dy + hu; /* the head and chest; a passing step lifts them, a stretch lifts the chin */
  const ctx = { sk, hr, fg, Y, dy, wk };
  if (cloak) cloak.back(P, ctx);
  if (wk >= 0 && o.sling) slung(P, o.sling, Y);
  if (!cloak && o.cape) P.poly([[24, Y(42)], [34.5, Y(42)], [28.5, 90], [12, 87]], soft(o.cape));
  /* legs: the far leg a shade darker, drawn first; the near leg over it */
  const legsC = spec(o.legs), legT = legsC ? (legsC.type || 'plate') : null, lr = legsC ? (legT === 'plate' ? metal(legsC.col) : soft(legsC.col)) : pants;
  const far = legT === 'plate' ? metal(mix(lr.base, '#1a1838', .3)) : ramp(mix(lr.base, '#1a1838', .3)), farBoot = ramp(mix(boots.base, '#1a1838', .3));
  /* a boot standing at x with its sole on row `sole`, the toe to the right */
  const boot = (x, b, sole = 95) => { P.rect(x, sole - 6, 13, 6, b); P.rect(x, sole - 9, 9, 3, b); P.ell(x + 11, sole - 3.5, 3.4, 3, b); P.line(x, sole, x + 13, sole, '#24180f');
    P.tone(x + 1, sole - 9, b, 3); P.tone(x + 2, sole - 9, b, 4); P.tone(x + 12, sole - 6, b, 3); P.line(x + 1, sole - 4, x + 9, sole - 4, b.lo); };
  const LW = 7.5;
  const legAt = (r, b, kind) => {
    if (kind === 'fwd') { P.cap(38, 69, 47, 85, LW, r); boot(42, b); }
    else if (kind === 'back') { P.cap(30, 69, 21, 85, LW, r); boot(14, b); }
    else if (kind === 'under') { P.cap(33, 69, 33, 86, LW, r); boot(29, b); }
    else if (kind === 'lift') { P.cap(31, 69, 31, 76, LW, r); P.cap(30.5, 76, 24, 84, LW, r); boot(17, b, 91); }
    else if (kind === 'standB') { P.cap(30.5, 69, 26, 86, LW, r); boot(20, b); }
    else { P.cap(37, 69, 42, 86, LW, r); boot(39, b); } };
  if (wk >= 0) { const [fK, nK] = [['back', 'fwd'], ['lift', 'under'], ['fwd', 'back'], ['under', 'lift']][wk]; legAt(far, farBoot, fK); legAt(lr, boots, nK); }
  else if (pose === 'stand') { legAt(far, farBoot, 'standB'); legAt(lr, boots, 'standF'); }
  else if (pose === 'crouch') { /* knees bent forward and back, heels down */
    P.cap(31, 76, 19, 82, LW, far); P.cap(19, 82, 21.5, 88, LW, far); boot(14, farBoot);
    P.cap(38, 76, 49.5, 79, LW, lr); P.cap(49.5, 79, 48, 88, LW, lr); boot(43, boots); }
  else if (pose === 'kneel') { /* the back knee on the ground, the front foot planted */
    P.cap(32, 82, 27, 91, LW, far); P.cap(27, 92, 16, 92, 6.5, far); boot(9, farBoot);
    P.cap(39, 84, 50, 83, LW, lr); P.cap(50.5, 83, 50.5, 89, LW, lr); boot(46, boots); }
  else { /* sit: thighs level on a stool, shins down to the floor */
    const st = ramp('#8a6040'); P.rect(18, 87, 24, 3, st); P.line(18, 87, 41, 87, st.hi); P.rect(21, 90, 3, 6, st); P.rect(36, 90, 3, 6, st);
    P.cap(32, 83.5, 49, 83.5, 6.5, lr); P.cap(49, 83.5, 49, 89, 6.5, lr); boot(44, boots); }
  if (legT === 'plate') { const kn = wk === 0 ? [44, 78] : pose === 'stand' || wk > 0 ? [40, 77] : pose === 'crouch' ? [49, 79] : [50, 83]; P.ell(kn[0], kn[1], 3.2, 2.6, lr); P.fix(kn[0] - 1, kn[1] - 1, lr.gl); }
  if (legT === 'robe') { P.poly([[24, Y(63)], [46.5, Y(63)], [51, Math.min(85, Y(82))], [19.5, Math.min(85, Y(82))]], lr); P.line(19.5, Math.min(84, Y(81)), 50, Math.min(84, Y(81)), R.gold.base); }
  /* body: a tunic seen side-on, chest forward, the belt's buckle at the front */
  const bodyC = spec(o.body), bt = bodyC ? (bodyC.type || 'plate') : null, br = bodyC ? (bt === 'plate' ? metal(bodyC.col) : soft(bodyC.col)) : tunic;
  P.poly([[25.5, Y(42)], [42, Y(42)], [46.5, Y(54)], [45.5, 70 + dy], [24, 70 + dy]], br);
  if (bt !== 'plate') { P.shade(24, Y(44), 2, 26, br, 1, true); P.shade(26, Y(44), 2, 26, br, 1); P.shade(39, Y(43), 3, 5, br, 3, true); P.shade(30, Y(42), 12, 2, br, 1); }
  if (bt === 'robe') { P.poly([[22.5, 60 + dy], [46.5, 60 + dy], [52.5, Math.min(86, 82 + dy)], [18, Math.min(86, 82 + dy)]], br); P.line(18, Math.min(85, 81 + dy), 51, Math.min(85, 81 + dy), R.gold.base); P.line(40.5, Y(45), 45, Math.min(84, 80 + dy), R.gold.base); }
  else if (bt === 'plate') { P.ell(31.5, Y(45.75), 6.6, 4.5, br); P.pts([[29, Y(43)], [28, Y(44)]], br.gl); P.line(44, Y(48), 44, Y(59), br.hi); P.ell(41.25, Y(54.75), 5.4, 6.6, br); P.fix(39, Y(51), br.gl); }
  else if (bt === 'vest') { for (let y = Y(46); y <= Y(58); y += 3) P.fix(42, y, '#e8dcc0'); P.line(41, Y(45), 41, Y(59), br.lo); }
  else if (garb) { ctx.br = br; garb.side(P, ctx); }
  else { P.pts([[41, Y(43)], [40, Y(44)], [41, Y(44)]], tunic.out); P.fix(40, Y(45), tunic.lo); P.fix(41, Y(46), '#e8dcc0'); P.fix(27, Y(51), tunic.lo); P.fix(28, Y(57), tunic.lo); }
  if (garb && typeof garb.belt === 'string') { const rp = ramp(garb.belt === 'rope' ? '#d8c088' : '#8a7a50'); P.cap(24, 61.5 + dy, 46, 61.5 + dy, 2.6, rp, 2); P.ell(44.5, 62 + dy, 2, 2, rp); P.cap(45, 63 + dy, 46.5, 71 + dy, 1.8, rp, 2); }
  else if (bt !== 'robe' && !(garb && garb.belt === false)) { P.rect(24, 60 + dy, 22.5, 4, belt); P.line(24, 63 + dy, 45, 63 + dy, belt.lo); P.rect(40.5, 60 + dy, 5, 4, R.gold); P.fix(41, 60 + dy, R.gold.gl); P.fix(43, 61 + dy, '#8a5a1a'); P.rect(25.5, 63 + dy, 6, 6, R.leather); P.line(25.5, 63 + dy, 31, 63 + dy, R.leather.lo); }
  if (cloak) cloak.fore(P, ctx);
  /* the near arm: swinging against the near leg while walking, or hanging at the side (o.arm); the work rig draws its own */
  if ((wk >= 0 && !o.noArm) || (wk < 0 && o.arm && ex !== 'wipe')) { const sw = wk >= 0 ? [-1, 0, 1, 0][wk] : 0, hx = 35.25 + sw * 9, hy = Y(65.25) - Math.abs(sw) * 3;
    P.cap(33, Y(46), hx - .5, hy - 3, 7.5, br); P.ell(hx + .75, hy + 1, 3.9, 3.6, sk); P.fix(hx + 2, hy + 2, sk.lo); P.fix(hx, hy - 1, sk.hi); }
  /* head in profile: face to the right, the ear mid-head, a nose and a mouth */
  P.ell(36, Y(26.4), 15.9, 15.6, sk, { min: 2 }); P.ell(39.75, Y(36.5), 10.5, 5.1, sk, { flat: 1 }); P.rect(31.5, Y(38.5), 9, 4.5, sk);
  P.ell(51.75, Y(30.75), 2.6, 2.2, sk); P.fix(52, Y(31), sk.lo);                                                      /* the nose */
  hairSide(P, st, hr, sk, Y, 'back');
  P.ell(31.25, Y(28), 3.2, 4.1, sk, { flat: 1 }); P.pts([[31, Y(26)], [30, Y(27)], [30, Y(28)], [31, Y(29)]], sk.lo); P.fix(32, Y(26), sk.hi);  /* the ear, over the hair behind it */
  hairSide(P, st, hr, sk, Y, 'front');
  const shut = ex === 'blink' || ex === 'yawn' || ex === 'stretch', face = o.face || 'bright';
  if (shut) P.pts([[45, Y(27)], [46, Y(28)], [47, Y(28)], [48, Y(27)]], sk.out);
  else if (ex === 'pack') { P.pts([[45, Y(26)], [46, Y(26)], [47, Y(26)]], sk.out); P.pts([[46, Y(27)], [47, Y(27)], [46, Y(28)], [47, Y(28)]], INK); }
  else if (!o.faceDraft || o.faceDraft === 'A') { /* the storybook eye in profile: the lid, the iris towards the front, the white before it */
    P.line(45, Y(24), 48, Y(24), INK); P.fix(44, Y(23), INK); if (fg === 'f') P.fix(43, Y(22), INK);
    for (const [j, row] of [[25, ['#ffffff', IRIS.lo, IRIS.lo, WHITE]], [26, [IRIS.base, INK, IRIS.base, WHITE]], [27, [IRIS.hi, IRIS.hi, IRIS.hi, WHITE]]]) row.forEach((c, i) => P.fix(45 + i, Y(j), c));
    P.line(45, Y(28), 47, Y(28), sk.lo); }
  else { for (let j = 24; j <= 28; j++) { P.fix(46, Y(j), INK); P.fix(47, Y(j), INK); } P.fix(45, Y(24), INK); P.fix(46, Y(25), '#ffffff'); P.fix(46, Y(26), '#ffffff'); P.fix(47, Y(28), '#3a3a5a'); }
  const sb = !o.faceDraft || o.faceDraft === 'A';
  if (sb) { P.pts([[43, Y(22)], [44, Y(21)], [45, Y(21)], [46, Y(21)], [47, Y(21)], [48, Y(22)], [47, Y(22)]], hr.lo); if (fg === 'm') P.line(44, Y(20), 47, Y(20), hr.lo);
    P.fix(51, Y(29), sk.hi); P.fix(50, Y(32), sk.out); for (const [x, j] of [[44, 32], [46, 32], [45, 33], [47, 33]]) P.fix(x, Y(j), blush(sk)); }
  else { if (face !== 'bright' || fg === 'm') { P.line(43, Y(21), 48, Y(21), hr.lo); P.fix(43, Y(22), hr.lo); if (fg === 'm') P.line(44, Y(20), 48, Y(20), hr.lo); }
  if (fg === 'f' && !shut) P.pts([[48, Y(24)], [49, Y(23)]], INK); }
  if (face === 'bright' && !sb) P.pts([[45, Y(33)], [46, Y(33)], [47, Y(33)], [46, Y(34)]], blush(sk));
  if (face === 'freckled') P.pts([[42, Y(32)], [45, Y(33)], [48, Y(32)], [44, Y(35)]], freck(sk));
  if (face === 'bearded') { P.ell(41, Y(34), 11.25, 11.25, hr, { clip: (X, Yy) => Yy >= Y(33) && X > 34 }); P.pts([[47, Y(36)], [48, Y(36)], [49, Y(36)]], SHUT); P.tone(39, Y(41), hr, 3); P.tone(44, Y(43), hr, 3); P.tline(37, Y(44), 46, Y(44), hr, 1); }
  else if (ex === 'yawn' || ex === 'stretch') { P.pts([[47, Y(36)], [48, Y(36)], [49, Y(36)], [47, Y(37)]], SHUT); P.pts([[48, Y(37)], [49, Y(37)], [48, Y(38)]], THROAT); if (ex === 'stretch') P.fix(45, Y(18), hr.lo); }
  else if (sb) { const m = mix(sk.out, '#8a3a30', .45); P.fix(46, Y(36), m); P.pts([[47, Y(37)], [48, Y(37)], [49, Y(37)]], m); P.pts([[48, Y(38)], [49, Y(38)]], fg === 'f' ? lipCol(sk) : mix(sk.base, '#b0505a', .3)); P.fix(48, Y(39), sk.hi); }
  else { P.pts([[47, Y(37)], [48, Y(37)], [49, Y(37)]], fg === 'f' ? lipCol(sk) : sk.out); P.fix(46, Y(36), sk.lo); if (fg === 'f') P.pts([[48, Y(38)], [49, Y(38)]], lipCol(sk)); }
  if (fg === 'm') P.rect(32, Y(39), 10, 2, sk);
  /* headgear fitted to the side view */
  const helm = spec(o.helm);
  if (helm) { const t = helm.type || 'helm'; if (t !== 'crown') pressHair(P, hr, Y(9));
    if (t === 'coif' || t === 'hood') { const c = soft(helm.col);
      P.ell(34.5, Y(24.75), 20.4, 21.6, c, { clip: (X, Yy) => Yy >= (t === 'hood' ? Y(1) : Y(6)) && Yy <= Y(44) && !(X >= 39 && Yy >= Y(19.5) && Yy <= Y(42)) });
      if (t === 'hood') P.poly([[15, Y(15)], [6, Y(24)], [16.5, Y(27)]], c); for (let y = Y(20); y <= Y(42); y += 3) P.fix(39, y, c.lo);
      if (t === 'coif') for (let y = Y(10); y < Y(42); y += 4) for (let x = 18; x < 39; x += 4) P.fix(x + (y % 8 ? 2 : 0), y, c.lo); }
    else if (t === 'crown') { const c = metal(helm.col); P.rect(19.5, Y(4.5), 30, 6, c); for (const x of [19.5, 28.5, 37.5, 45]) P.poly([[x, Y(4.5)], [x + 1.5, Y(-3)], [x + 3, Y(4.5)]], c);
      P.pts([[34, Y(6)], [35, Y(6)], [34, Y(7)], [35, Y(7)]], '#ff7ad0'); P.pts([[43, Y(6)], [44, Y(6)], [43, Y(7)], [44, Y(7)]], '#7ad0ff'); P.line(20, Y(9), 49, Y(9), c.lo); }
    else { const m = metal(helm.col);
      P.ell(34.5, Y(24.75), 20.4, 23.4, m, { clip: (X, Yy) => Yy <= Y(22.5) });
      P.rect(15, Y(21), 40.5, 4.5, m); P.line(15, Y(24), 55, Y(24), m.lo); P.rect(16.5, Y(25.5), 9, 13.5, m); P.fix(18, Y(27), m.gl); P.fix(18, Y(36), m.gl); P.fix(17, Y(27), m.hi);
      P.rect(48, Y(25.5), 2, 9, m);                                                                                 /* the nasal */
      if (t === 'horned') { const hh = ramp('#efe2c4'); P.poly([[21, Y(9)], [9, Y(-3)], [13.5, Y(-4.5)], [27, Y(4.5)]], hh); P.line(14, Y(-1), 20, Y(5), hh.lo); } } }
  else if (hat) { pressHair(P, hr, Y(hat.press[1])); hat.side(P, ctx); }
  /* the brow wipe: the near arm up, the forearm across the forehead, a bead of sweat flicked off */
  if (ex === 'wipe') { P.cap(37.5, Y(49.5), 46.5, Y(37.5), 6.5, br); P.cap(46.5, Y(37.5), 47, Y(25.5), 6.5, br); P.ell(46.5, Y(21), 4.6, 3.2, sk); P.pts([[61, Y(13)], [62, Y(13)]], '#cfe8f2'); P.fix(63, Y(11), '#ffffff'); }
  return P.s;
}

/* ---------- pictures: the 72 x 96 drawing under a 24 x 32 logical size ---------- */
const FINE = !!A.FINE;
const keep = { heroUrl: A.heroUrl, heroSideUrl: A.heroSideUrl }; /* the small hero's, for the debug switch */
const seen = new Set();
const draw = (what, key, make) => { const t0 = performance.now(), u = A.fineUrl(key, KF, make); if (A.fineNote && !seen.has(key)) { seen.add(key); A.fineNote({ what, key: key.slice(0, 48), k: KF, ms: +(performance.now() - t0).toFixed(1) }); } return u; };
const frontUrl = o => draw('hero', 'hero72:' + JSON.stringify(o), () => front72(o));
const sideUrl = o => draw('heroside', 'heroside72:' + JSON.stringify(o), () => side72(o));
/* the same drawing at m times its detail (72m x 96m, still 24 x 32 logical), for a picture that shows the hero at m
   page px per art pixel (the house); finished like the creatures, so hand-placed patches round off on the fine grid */
const atM = (m, make) => () => { const was = M; M = m; try { const s = make(); if (m > 1 && A.fineFinish) A.fineFinish(s, m); return s; } finally { M = was; } };
const drawM = (what, key, m, make) => { m = Math.max(1, Math.round(m) || 1); if (m === 1) return draw(what, key, make);
  const t0 = performance.now(), k = 'm' + m + ':' + key, u = A.fineUrl(k, KF * m, atM(m, make)); if (A.fineNote && !seen.has(k)) { seen.add(k); A.fineNote({ what, key: k.slice(0, 48), k: KF * m, ms: +(performance.now() - t0).toFixed(1) }); } return u; };
/* the head and shoulders, 16 x 16 logical (48 x 48 art px) out of the front drawing: the portrait, the map's marker */
const crop = (o, w, h, ox, oy, make = front72) => { const full = make(o), s = A.fineSpr(w, h, 1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = full.px[(y + oy) * W + x + ox]; if (p) s.px[y * w + x] = p; } return s; };
const bustUrl = o => draw('herobust', 'herobust72:' + JSON.stringify(o), () => crop(o, 48, 48, 12, 0));
/* a 32 x 32 crop round the face, shown 1:1 (the face swatches on the title card) */
const faceUrl = o => A.url('heroface72:' + JSON.stringify(o), () => crop(o, 32, 32, 20, 14));
/* a 64 x 64 head and shoulders, shown 1:1 on a card (the barber's cuts, js/barber.js) */
const head64Url = o => A.url('herohead72:' + JSON.stringify(o), () => crop(o, 64, 64, 4, 0));
/* a 64 x 64 card of one of the tailor's pieces on the hero (js/wardrobe.js): a hat on the head and shoulders, a tunic
   from the chin to the boots, a cloak from the side, falling down the back */
const CROP64 = { hat: [4, 0, front72], tunic: [4, 40, front72], cloak: [2, 36, o => side72(Object.assign({}, o, { arm: true }))] };
const crop64Url = (o, kind) => { const [ox, oy, make] = CROP64[kind] || CROP64.hat; return A.url('herocrop72:' + kind + JSON.stringify(o), () => crop(o, 64, 64, ox, oy, make)); };

A.HERO_STYLES = HAIR_STYLES; A.HERO_FIGURES = FIGURES;
/* the tailor's pieces by kind (js/wardrobe.js sells them): hat, tunic, cloak */
A.HERO_CLOTHES = Object.fromEntries(Object.entries(CLOTHES).map(([id, c]) => [id, c.kind]));
/* the rows a hat presses the hair under, front and profile (tests/wardrobe.cjs checks nothing pokes through) */
A.HERO_HAT_PRESS = Object.fromEntries(Object.entries(CLOTHES).filter(([, c]) => c.kind === 'hat').map(([id, c]) => [id, c.press]));
A.hero72 = front72; A.heroSide72 = side72; A.HERO72 = { W, H, K: KF };
A.heroFine = front72; A.heroSideFine = side72; /* the old names: the fine hero is now the one hero */
if (FINE) { A.heroUrl24 = keep.heroUrl; A.heroSideUrl24 = keep.heroSideUrl; A.heroUrl = frontUrl; A.heroSideUrl = sideUrl; A.heroBust72Url = bustUrl; A.heroFace72Url = faceUrl; A.heroHead64Url = head64Url; A.heroCrop64Url = crop64Url; }
/* the fine hero's urls (the house, the title card): the same drawing */
A.heroFineUrl = (o, m = 1) => (FINE ? drawM('hero', 'hero72:' + JSON.stringify(o), m, () => front72(o)) : A.url('herofine24:' + JSON.stringify(o), () => A.hero(o)));
A.heroSideFineUrl = (o, m = 1) => (FINE ? drawM('heroside', 'heroside72:' + JSON.stringify(o), m, () => side72(o)) : A.url('herosidefine24:' + JSON.stringify(o), () => A.heroSide(o)));
})();
