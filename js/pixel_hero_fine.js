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
        if (lit) s.tone(X, Y, r, sphere(nx, ny)); else s.dot(X, Y, r); }
      return P; },
    poly(pts, r) { s.poly(m > 1 ? pts.map(([x, y]) => [x * m, y * m]) : pts, r); return P; },
    /* a round-ended stroke w art px wide: limbs, hafts, locks of hair */
    cap(x0, y0, x1, y1, w, r, lv) { const rr = w / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      for (let Y = Math.floor((Math.min(y0, y1) - rr) * m); Y <= Math.ceil((Math.max(y0, y1) + rr) * m); Y++) for (let X = Math.floor((Math.min(x0, x1) - rr) * m); X <= Math.ceil((Math.max(x0, x1) + rr) * m); X++) {
        const px = (X + .5) / m, py = (Y + .5) / m, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)), ex = px - x0 - t * dx, ey = py - y0 - t * dy;
        if (ex * ex + ey * ey <= rr * rr) lv != null ? s.tone(X, Y, r, lv) : s.dot(X, Y, r); }
      return P; },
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

/* ================= front ================= */
function front72(o = {}) {
  const sk = SKIN[o.skin ?? 0], hr = HAIR[o.hair ?? 1], tunic = ramp(o.tunic || '#3f7fbf'), pants = ramp('#5a4636'), boots = ramp('#3e2c22'), belt = ramp('#7a4e28');
  const P = painter(), ex = o.expr || '', L = ex === 'stretch' ? -9 : 0, wipe = ex === 'wipe';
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
  else { P.poly([[22, 45], [50, 45], [51, 63], [21, 63]], br); P.poly([[20, 60], [52, 60], [54, 69], [18, 69]], br); }
  if (bt === 'robe') { P.line(35, 48, 35, 85, R.gold.base); P.line(36, 48, 36, 85, R.gold.hi); P.line(15, 86, 56, 86, R.gold.base); for (let y = 54; y < 84; y += 6) { P.fix(24, y, br.lo); P.fix(47, y + 3, br.lo); } }
  else if (bt === 'vest') { P.line(35, 48, 35, 60, br.lo); P.line(36, 48, 36, 60, br.lo); for (let y = 48; y <= 59; y += 3) { P.fix(32, y, '#e8dcc0'); P.fix(39, y, '#e8dcc0'); } for (let y = 47; y < 66; y += 5) { P.fix(23, y, br.lo); P.fix(48, y + 2, br.lo); } }
  else if (bt === 'plate') { P.ell(21.75, 48.75, 6.9, 5.1, br); P.ell(50.25, 48.75, 6.9, 5.1, br); P.ell(36, 53.25, 10.5, 6.9, br); P.line(35, 48, 35, 62, br.lo); P.line(36, 48, 36, 62, br.hi);
    P.pts([[28, 50], [27, 51], [28, 52]], br.gl); for (const x of [24, 47]) P.fix(x, 57, mix(body.col, '#1a1838', .4)); }
  else { /* the tunic's neck opening and its lacing */
    P.poly([[32, 45], [40, 45], [36, 51]], ramp(tunic.lo)); P.line(32, 45, 36, 50, tunic.out); P.line(39, 45, 36, 50, tunic.out);
    P.pts([[34, 47], [37, 47], [35, 48], [36, 48]], '#e8dcc0'); for (let y = 51; y < 62; y += 4) { P.fix(25, y, tunic.lo); P.fix(46, y + 2, tunic.lo); } }
  if (bt !== 'robe') { P.rect(21, 61, 30, 4, belt); P.line(21, 64, 50, 64, belt.lo); P.rect(33, 61, 6, 4, R.gold); P.pts([[35, 62], [36, 62], [35, 63], [36, 63]], '#8a5a1a'); P.fix(33, 61, R.gold.gl);
    P.rect(42, 66, 6, 5, R.leather); P.line(42, 66, 47, 66, R.leather.lo); P.fix(44, 68, '#e6b84a'); }
  if (o.cape) { const c = soft(o.cape); P.rect(18, 45, 36, 6, c); P.line(18, 50, 53, 50, c.lo); P.fix(18, 45, c.lo); P.fix(53, 45, c.lo); P.rect(33, 46, 6, 4, R.gold); P.fix(35, 47, '#8a5a1a'); P.fix(36, 48, '#8a5a1a'); }
  /* arms: sleeves and fists; the right one holds the weapon */
  const sleeve = body && bt !== 'vest' ? br : tunic;
  if (!wipe) { P.poly([[15, 47 + L], [21, 47 + L], [21, 63 + L], [14, 63 + L]], sleeve); P.line(14, 62 + L, 20, 62 + L, sleeve.lo); P.ell(17.25, 66.5 + L, 3.9, 3.6, sk); P.fix(18, 68 + L, sk.lo); P.fix(15, 65 + L, sk.hi); }
  P.poly([[51, 47 + L], [57, 47 + L], [58, 63 + L], [51, 63 + L]], sleeve); P.line(51, 62 + L, 57, 62 + L, sleeve.lo); P.ell(54.75, 66.5 + L, 3.9, 3.6, sk); P.fix(56, 68 + L, sk.lo);
  if (bt === 'plate') { P.ell(17.25, 56 + L, 3.9, 3, br); P.ell(54.75, 56 + L, 3.9, 3, br); }
  /* head: a big round face, the ears, then the hair */
  P.ell(36, 30, 18.6, 16.8, sk); P.ell(36, 41, 12, 5.1, sk, { flat: 1 });
  P.ell(14.5, 32, 3.3, 4.5, sk); P.ell(57.5, 32, 3.3, 4.5, sk); P.pts([[14, 31], [14, 32], [14, 33]], sk.lo); P.pts([[57, 31], [57, 32], [57, 33]], sk.lo);
  P.ell(36, 15, 21, 9.6, hr); P.ell(36, 19.5, 20.4, 6.3, hr);                                                         /* the crown of the hair */
  P.poly([[12, 15], [19.5, 15], [19.5, 33], [17, 38], [12, 34]], hr); P.poly([[52.5, 15], [60, 15], [60, 31], [55, 33], [52.5, 31]], hr); /* side locks */
  /* a fringe swept to one side, in locks with their own light */
  for (const [x0, y0, x1, y1, w] of [[17.5, 18, 20, 27.5, 3.6], [21, 18, 24.5, 27.5, 3.8], [25.5, 18, 29, 26.5, 3.8], [29.5, 18, 33.5, 26, 3.8], [34, 19.5, 39.5, 24.5, 3.6], [40, 19.5, 44, 23, 3.2], [47, 18, 48.5, 24.5, 3], [50.5, 18, 51.5, 26, 3.2]]) P.cap(x0, y0, x1, y1, w, hr);
  P.tline(24, 9, 33, 6, hr, 4); P.tline(25, 10, 31, 8, hr, 3); P.tline(41, 7, 44, 8, hr, 4); P.tline(20, 12, 22, 10, hr, 4);
  for (const [x0, y0, x1, y1] of [[19, 22, 20, 26], [23, 22, 24, 26], [27, 21, 28, 25], [31, 21, 32, 24], [51, 21, 51, 25]]) P.tline(x0, y0, x1, y1, hr, 1);
  P.tline(14, 22, 14, 30, hr, 3); P.tline(58, 20, 58, 27, hr, 1);
  /* the face */
  const face = o.face || 'bright', shut = ex === 'blink' || ex === 'yawn' || ex === 'stretch', down = ex === 'pack';
  for (const x of [25, 42]) {
    if (shut) P.pts([[x - 1, 30], [x, 31], [x + 1, 31], [x + 2, 31], [x + 3, 30]], sk.out);
    else if (down) { P.pts([[x, 31], [x + 1, 31], [x + 2, 31], [x, 32], [x + 1, 32], [x + 2, 32]], INK); P.pts([[x - 1, 29], [x, 29], [x + 1, 29], [x + 2, 29], [x + 3, 29]], sk.out); }
    else { for (let j = 28; j <= 32; j++) for (let i = 0; i < 3; i++) P.fix(x + i, j, INK); P.fix(x - 1, 28, INK); P.fix(x, 29, '#ffffff'); P.fix(x + 1, 29, '#ffffff'); P.fix(x, 30, '#ffffff'); P.fix(x + 2, 32, '#3a3a5a'); }
  }
  if (face !== 'bright') { P.line(23, 25, 28, 25, hr.lo); P.line(42, 25, 47, 25, hr.lo); P.fix(23, 26, hr.lo); P.fix(47, 26, hr.lo); }
  P.pts([[35, 36], [36, 36], [36, 37]], sk.lo);                                                                       /* the nose's shadow */
  if (face === 'bright') for (const x of [20, 47]) P.pts([[x, 35], [x + 1, 35], [x + 2, 35], [x + 3, 35], [x + 1, 36], [x + 2, 36]], blush(sk));
  if (face === 'freckled') P.pts([[21, 34], [24, 35], [22, 36], [47, 34], [50, 35], [48, 36], [23, 37], [49, 37]], freck(sk));
  if (ex === 'yawn' || ex === 'stretch') { P.ell(36, 41.5, 3, 3.4, ramp(SHUT), { flat: 1 }); P.pts([[35, 42], [36, 42], [35, 43], [36, 43]], THROAT); }
  else if (face === 'bearded') { P.ell(36, 37.5, 15.6, 12, hr, { clip: (X, Y) => Y >= 38 && !(Y === 40 && X >= 32 && X <= 39) });
    P.pts([[33, 40], [34, 40], [35, 40], [36, 40], [37, 40], [38, 40]], SHUT); for (const [x, y] of [[27, 43], [35, 46], [43, 43], [31, 45], [40, 45]]) P.tone(x, y, hr, 3); P.tline(30, 47, 41, 47, hr, 1); }
  else { P.line(33, 41, 38, 41, sk.out); P.fix(32, 40, sk.lo); P.fix(39, 40, sk.lo); P.fix(35, 42, sk.lo); P.fix(36, 42, sk.lo); }
  /* headgear fitted to the big head; helmets are open-faced (the eyes always show) */
  const helm = spec(o.helm);
  if (helm) { const t = helm.type || 'helm';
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
  const sk = SKIN[o.skin ?? 0], hr = HAIR[o.hair ?? 1], tunic = ramp(o.tunic || '#3f7fbf'), pants = ramp('#5a4636'), boots = ramp('#3e2c22'), belt = ramp('#7a4e28');
  const P = painter(), ex = o.expr || '';
  const wk = o.walk != null ? ((o.walk % 4) + 4) % 4 : -1, pose = wk < 0 && POSTURE[o.posture] ? o.posture : 'stand', dy = (POSTURE[pose] || POSTURE.stand).dy * KF;
  const hu = ex === 'stretch' || wk === 1 || wk === 3 ? -3 : 0, Y = y => y + dy + hu; /* the head and chest; a passing step lifts them, a stretch lifts the chin */
  if (wk >= 0 && o.sling) slung(P, o.sling, Y);
  if (o.cape) P.poly([[24, Y(42)], [34.5, Y(42)], [28.5, 90], [12, 87]], soft(o.cape));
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
  if (bt === 'robe') { P.poly([[22.5, 60 + dy], [46.5, 60 + dy], [52.5, Math.min(86, 82 + dy)], [18, Math.min(86, 82 + dy)]], br); P.line(18, Math.min(85, 81 + dy), 51, Math.min(85, 81 + dy), R.gold.base); P.line(40.5, Y(45), 45, Math.min(84, 80 + dy), R.gold.base); }
  else if (bt === 'plate') { P.ell(31.5, Y(45.75), 6.6, 4.5, br); P.pts([[29, Y(43)], [28, Y(44)]], br.gl); P.line(44, Y(48), 44, Y(59), br.hi); P.ell(41.25, Y(54.75), 5.4, 6.6, br); P.fix(39, Y(51), br.gl); }
  else if (bt === 'vest') { for (let y = Y(46); y <= Y(58); y += 3) P.fix(42, y, '#e8dcc0'); P.line(41, Y(45), 41, Y(59), br.lo); }
  else { P.pts([[41, Y(43)], [40, Y(44)], [41, Y(44)]], tunic.out); P.fix(40, Y(45), tunic.lo); P.fix(41, Y(46), '#e8dcc0'); P.fix(27, Y(51), tunic.lo); P.fix(28, Y(57), tunic.lo); }
  if (bt !== 'robe') { P.rect(24, 60 + dy, 22.5, 4, belt); P.line(24, 63 + dy, 45, 63 + dy, belt.lo); P.rect(40.5, 60 + dy, 5, 4, R.gold); P.fix(41, 60 + dy, R.gold.gl); P.fix(43, 61 + dy, '#8a5a1a'); P.rect(25.5, 63 + dy, 6, 6, R.leather); P.line(25.5, 63 + dy, 31, 63 + dy, R.leather.lo); }
  /* the near arm: swinging against the near leg while walking, or hanging at the side (o.arm); the work rig draws its own */
  if ((wk >= 0 && !o.noArm) || (wk < 0 && o.arm && ex !== 'wipe')) { const sw = wk >= 0 ? [-1, 0, 1, 0][wk] : 0, hx = 35.25 + sw * 9, hy = Y(65.25) - Math.abs(sw) * 3;
    P.cap(33, Y(46), hx - .5, hy - 3, 7.5, br); P.ell(hx + .75, hy + 1, 3.9, 3.6, sk); P.fix(hx + 2, hy + 2, sk.lo); P.fix(hx, hy - 1, sk.hi); }
  /* head in profile: face to the right, the ear mid-head, a nose and a mouth */
  P.ell(36, Y(26.4), 15.9, 15.6, sk); P.ell(39.75, Y(36.5), 10.5, 5.1, sk, { flat: 1 }); P.rect(31.5, Y(38.5), 9, 4.5, sk);
  P.ell(51.75, Y(30.75), 2.6, 2.2, sk); P.fix(52, Y(31), sk.lo);                                                      /* the nose */
  P.ell(33, Y(14.85), 17.1, 9.3, hr); P.rect(18, Y(15), 12, 18, hr); P.rect(19.5, Y(33), 7.5, 3, hr); P.poly([[18.75, Y(30.75)], [27.75, Y(30.75)], [23.25, Y(38.25)]], hr); /* crown, back of the head */
  P.ell(31.25, Y(28), 3.2, 4.1, sk, { flat: 1 }); P.pts([[31, Y(26)], [30, Y(27)], [30, Y(28)], [31, Y(29)]], sk.lo); P.fix(32, Y(26), sk.hi);  /* the ear, over the hair behind it */
  P.ell(44.25, Y(18), 8.1, 3.9, hr); P.poly([[46.5, Y(18)], [52.5, Y(18)], [49.5, Y(22.5)]], hr);                       /* fringe over the brow */
  P.tline(26, Y(7), 33, Y(6), hr, 4); P.tline(27, Y(8), 32, Y(7.5), hr, 3); P.tline(36, Y(7), 38, Y(8), hr, 4); P.tline(23, Y(10), 24, Y(9), hr, 4);
  for (const [x0, y0, x1, y1] of [[21, Y(19), 21, Y(30)], [24, Y(21), 24, Y(31)], [44, Y(17), 47, Y(18)]]) P.tline(x0, y0, x1, y1, hr, 1);
  const shut = ex === 'blink' || ex === 'yawn' || ex === 'stretch', face = o.face || 'bright';
  if (shut) P.pts([[45, Y(27)], [46, Y(28)], [47, Y(28)], [48, Y(27)]], sk.out);
  else if (ex === 'pack') { P.pts([[45, Y(26)], [46, Y(26)], [47, Y(26)]], sk.out); P.pts([[46, Y(27)], [47, Y(27)], [46, Y(28)], [47, Y(28)]], INK); }
  else { for (let j = 24; j <= 28; j++) { P.fix(46, Y(j), INK); P.fix(47, Y(j), INK); } P.fix(45, Y(24), INK); P.fix(46, Y(25), '#ffffff'); P.fix(46, Y(26), '#ffffff'); P.fix(47, Y(28), '#3a3a5a'); }
  if (face !== 'bright') { P.line(43, Y(21), 48, Y(21), hr.lo); P.fix(43, Y(22), hr.lo); }
  if (face === 'bright') P.pts([[45, Y(33)], [46, Y(33)], [47, Y(33)], [46, Y(34)]], blush(sk));
  if (face === 'freckled') P.pts([[42, Y(32)], [45, Y(33)], [48, Y(32)], [44, Y(35)]], freck(sk));
  if (face === 'bearded') { P.ell(41, Y(34), 11.25, 11.25, hr, { clip: (X, Yy) => Yy >= Y(33) && X > 34 }); P.pts([[47, Y(36)], [48, Y(36)], [49, Y(36)]], SHUT); P.tone(39, Y(41), hr, 3); P.tone(44, Y(43), hr, 3); P.tline(37, Y(44), 46, Y(44), hr, 1); }
  else if (ex === 'yawn' || ex === 'stretch') { P.pts([[47, Y(36)], [48, Y(36)], [49, Y(36)], [47, Y(37)]], SHUT); P.pts([[48, Y(37)], [49, Y(37)], [48, Y(38)]], THROAT); if (ex === 'stretch') P.fix(45, Y(18), hr.lo); }
  else { P.pts([[47, Y(37)], [48, Y(37)], [49, Y(37)]], sk.out); P.fix(46, Y(36), sk.lo); }
  /* headgear fitted to the side view */
  const helm = spec(o.helm);
  if (helm) { const t = helm.type || 'helm';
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
const crop = (o, w, h, ox, oy) => { const full = front72(o), s = A.fineSpr(w, h, 1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = full.px[(y + oy) * W + x + ox]; if (p) s.px[y * w + x] = p; } return s; };
const bustUrl = o => draw('herobust', 'herobust72:' + JSON.stringify(o), () => crop(o, 48, 48, 12, 0));
/* a 32 x 32 crop round the face, shown 1:1 (the face swatches on the title card) */
const faceUrl = o => A.url('heroface72:' + JSON.stringify(o), () => crop(o, 32, 32, 20, 14));

A.hero72 = front72; A.heroSide72 = side72; A.HERO72 = { W, H, K: KF };
A.heroFine = front72; A.heroSideFine = side72; /* the old names: the fine hero is now the one hero */
if (FINE) { A.heroUrl24 = keep.heroUrl; A.heroSideUrl24 = keep.heroSideUrl; A.heroUrl = frontUrl; A.heroSideUrl = sideUrl; A.heroBust72Url = bustUrl; A.heroFace72Url = faceUrl; }
/* the fine hero's urls (the house, the title card): the same drawing */
A.heroFineUrl = (o, m = 1) => (FINE ? drawM('hero', 'hero72:' + JSON.stringify(o), m, () => front72(o)) : A.url('herofine24:' + JSON.stringify(o), () => A.hero(o)));
A.heroSideFineUrl = (o, m = 1) => (FINE ? drawM('heroside', 'heroside72:' + JSON.stringify(o), m, () => side72(o)) : A.url('herosidefine24:' + JSON.stringify(o), () => A.heroSide(o)));
})();
