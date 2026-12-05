/* Idlewick pixel art: the hero at twice the detail (48 x 64), for the places the hero is shown large beside creatures
   (owner, 29 Nov 2026: "all creatures, monsters and the main character should use the same pixel count ... I like the
   count for the creatures"; chosen: "Finer hero"). The 24 x 32 hero (pixelart.js hero/heroSide) stays for icons, busts,
   the map marker, the work rig and the fight stage, where it already shares its pixel size with the creatures; this one
   is drawn half the size per pixel, so a hero shown at 3x the room's scale reads at the creatures' pixel size.
   Same proportions as the small hero (the chibi: big head, two-wide eyes, feet on the bottom rows), the same options
   (face, skin, hair, tunic, helm, body, legs, shield, weapon, cape, expr) and the same gear vocabulary: armour by kind
   (plate, vest, robe, chaps; helm, horned, coif, hood, crown; shield) and weapons by kind (sword, cutlass, dagger, hammer,
   axe, bow, staff), each in its own metal or colour, so every item is covered without drawing it one by one.
   A.heroFine(o) the front; A.heroSideFine(o) the profile facing right, o.walk 0-3 for the stride (contact, passing,
   contact, passing) with the weapon slung across the back. Drawn in code, top-left light, outlined in each material's
   darkest colour (docs/pixel-art-style.md). */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr) return;
const { Spr, ramp, mix, R, SKIN, HAIR, INK, sphere } = A;
const spec = v => !v ? null : typeof v === 'string' ? { type: null, col: (R[v] || R.bronze).base } : v;
const metal = c => ramp(c, { gl: .72 }), soft = c => ramp(c);
const blush = sk => mix(sk.base, '#e0606a', .4), freck = sk => mix(sk.base, '#8a4a2a', .45);
const W = 48, H = 64;

/* an eye, two pixels wide and four tall with a catchlight, as the small hero's two-pixel eyes drawn finer */
const eye = (s, x, y, o = {}) => { if (o.shut) { s.fix(x - 1, y + 2, o.lid); s.fix(x, y + 2, o.lid); s.fix(x + 1, y + 2, o.lid); s.fix(x + 2, y + 2, o.lid); return; }
  if (o.down) { s.fix(x, y + 2, INK); s.fix(x + 1, y + 2, INK); s.fix(x, y + 3, INK); s.fix(x + 1, y + 3, INK); s.fix(x - 1, y + 1, o.lid); s.fix(x + 2, y + 1, o.lid); return; }
  for (let j = 0; j < 4; j++) { s.fix(x, y + j, INK); s.fix(x + 1, y + j, INK); } s.fix(x, y, '#ffffff'); s.fix(x + 1, y + 3, '#3a3a5a'); };

/* ================= front ================= */
function heroFine(o = {}) {
  const sk = SKIN[o.skin ?? 0], hr = HAIR[o.hair ?? 1], tunic = ramp(o.tunic || '#3f7fbf'), pants = ramp('#5a4636'), boots = ramp('#3e2c22'), belt = ramp('#7a4e28');
  const s = Spr(W, H), ex = o.expr || '', lift = ex === 'stretch' ? -6 : 0, wipe = ex === 'wipe';
  /* legs and boots */
  const legs = spec(o.legs), lt = legs ? (legs.type || 'plate') : null, lr = legs ? (lt === 'plate' ? metal(legs.col) : soft(legs.col)) : pants;
  s.rect(16, 45, 6, 10, lr); s.rect(26, 45, 6, 10, lr); s.line(21, 46, 21, 54, null, lr.lo); s.line(31, 46, 31, 54, null, lr.lo);
  if (lt === 'plate') { for (const x of [16, 26]) { s.ell(x + 2.5, 49, 2.6, 2, lr); s.tone(x + 1, 48, lr, 4); s.line(x, 52, x + 5, 52, null, mix(legs.col, '#1a1838', .35)); } }
  else if (lt === 'chaps') { for (const x of [16, 26]) { s.fix(x + 2, 46, '#e6c86a'); s.fix(x + 3, 46, '#e6c86a'); s.line(x, 50, x + 5, 50, null, lr.lo); s.fix(x + 1, 52, lr.hi); s.fix(x + 4, 52, lr.hi); } }
  else { s.fix(18, 50, lr.hi); s.fix(28, 50, lr.hi); }
  for (const x of [14, 26]) { s.rect(x, 54, 8, 5, boots); s.line(x, 59, x + 7, 59, null, '#24180f'); s.tone(x + 1, 54, boots, 3); s.tone(x + 2, 54, boots, 4); s.line(x, 56, x + 7, 56, null, boots.lo); }
  if (lt === 'robe') { s.poly([[12, 42], [36, 42], [38, 57], [10, 57]], lr); s.line(24, 44, 24, 55, null, lr.lo); s.line(10, 57, 37, 57, null, R.gold.base); for (let y = 46; y < 56; y += 3) { s.fix(15, y, lr.lo); s.fix(33, y, lr.lo); } }
  /* body: a short tunic with a belt; body armour replaces it */
  const body = spec(o.body), bt = body ? (body.type || 'plate') : null, br = body ? (bt === 'plate' ? metal(body.col) : soft(body.col)) : tunic;
  if (bt === 'robe') s.poly([[14, 30], [34, 30], [38, 57], [10, 57]], br);
  else { s.rect(14, 30, 20, 15, br); s.poly([[13, 40], [35, 40], [36, 46], [12, 46]], br); }
  if (bt === 'robe') { s.line(23, 32, 23, 56, null, R.gold.base); s.line(24, 32, 24, 56, null, R.gold.hi); s.line(10, 57, 37, 57, null, R.gold.base); for (let y = 36; y < 56; y += 4) { s.fix(16, y, br.lo); s.fix(31, y + 2, br.lo); } }
  else if (bt === 'vest') { s.line(23, 32, 23, 40, null, br.lo); s.line(24, 32, 24, 40, null, br.lo); for (let y = 32; y <= 39; y += 2) { s.fix(21, y, '#e8dcc0'); s.fix(26, y, '#e8dcc0'); } for (let y = 31; y < 44; y += 3) { s.fix(15, y, br.lo); s.fix(32, y + 1, br.lo); } }
  else if (bt === 'plate') { s.ell(14, 32, 4.6, 3.4, br); s.ell(33, 32, 4.6, 3.4, br); s.ell(23.5, 35, 7, 4.6, br); s.line(23, 32, 23, 41, null, br.lo); s.line(24, 32, 24, 41, null, br.hi); s.tone(19, 33, br, 4); s.tone(18, 34, br, 4); s.tone(19, 35, br, 3); for (const x of [16, 31]) s.fix(x, 38, mix(body.col, '#1a1838', .4)); }
  else { s.fix(22, 30, tunic.lo); s.fix(23, 30, tunic.out); s.fix(24, 30, tunic.out); s.fix(25, 30, tunic.lo); s.fix(23, 31, tunic.lo); s.fix(24, 31, tunic.lo); s.fix(23, 32, tunic.out); s.fix(24, 32, tunic.out); /* the neck opening and its lacing */
    s.fix(22, 33, '#e8dcc0'); s.fix(25, 33, '#e8dcc0'); for (let y = 34; y < 41; y += 3) { s.fix(17, y, tunic.lo); s.fix(30, y + 1, tunic.lo); } }
  if (bt !== 'robe') { s.rect(14, 41, 20, 3, belt); s.line(14, 43, 33, 43, null, belt.lo); s.rect(22, 41, 4, 3, R.gold); s.fix(23, 42, '#8a5a1a'); s.fix(24, 42, '#8a5a1a'); s.fix(29, 44, belt.lo); s.rect(28, 44, 4, 3, R.leather); }
  if (o.cape) { const c = soft(o.cape); s.rect(12, 30, 24, 4, c); s.line(12, 33, 35, 33, null, c.lo); s.fix(12, 30, c.lo); s.fix(35, 30, c.lo); s.rect(22, 31, 4, 3, R.gold); s.fix(23, 32, '#8a5a1a'); }
  /* arms: sleeves and fists; the right one holds the weapon */
  const sleeve = body && bt !== 'vest' ? br : tunic, L = lift;
  if (!wipe) { s.rect(9, 32 + L, 5, 10, sleeve); s.line(9, 41 + L, 13, 41 + L, null, sleeve.lo); s.ell(11, 44 + L, 2.6, 2.4, sk); s.fix(12, 45 + L, sk.lo); }
  s.rect(34, 32 + L, 5, 10, sleeve); s.line(34, 41 + L, 38, 41 + L, null, sleeve.lo); s.ell(36, 44 + L, 2.6, 2.4, sk); s.fix(37, 45 + L, sk.lo);
  if (bt === 'plate') { s.ell(11, 37 + L, 2.6, 2, br); s.ell(36, 37 + L, 2.6, 2, br); }
  /* head: a big round face, ears, then the hair */
  s.ell(23.5, 19.5, 12.4, 11.2, sk); s.ell(23.5, 27, 8, 3.4, sk, { flat: 1 });
  s.ell(9.5, 21, 2.2, 3, sk); s.ell(37.5, 21, 2.2, 3, sk); s.fix(9, 21, sk.lo); s.fix(38, 21, sk.lo); s.fix(9, 22, sk.lo); s.fix(38, 22, sk.lo);
  s.ell(23.5, 9.5, 14, 6.4, hr); s.ell(23.5, 12.5, 13.6, 4.2, hr);                                          /* the crown of the hair */
  s.rect(8, 10, 5, 13, hr); s.rect(35, 10, 5, 11, hr); s.poly([[8, 22], [13, 22], [11, 25]], hr);           /* side locks */
  /* a fringe swept to one side, in locks with their own light */
  for (const [x0, y0, x1, y1] of [[11, 12, 13, 18], [13, 12, 16, 18], [16, 12, 19, 17], [19, 12, 22, 17], [22, 13, 26, 16], [33, 12, 34, 17], [31, 12, 32, 16], [26, 13, 29, 15]]) { s.line(x0, y0, x1, y1, hr); s.line(x0 + 1, y0, x1 + 1, y1, hr); }
  for (const [x, y] of [[16, 6], [17, 6], [18, 5], [19, 5], [20, 4], [21, 4], [27, 5], [28, 5], [14, 8], [15, 7]]) s.tone(x, y, hr, 4);
  for (const [x, y] of [[13, 17], [16, 17], [19, 16], [22, 15], [34, 16]]) s.tone(x, y, hr, 1);
  /* the face */
  const face = o.face || 'bright', shut = ex === 'blink' || ex === 'yawn' || ex === 'stretch', down = ex === 'pack';
  eye(s, 17, 19, { shut, down, lid: sk.out }); eye(s, 28, 19, { shut, down, lid: sk.out });
  if (face !== 'bright') { s.fix(16, 17, hr.lo); s.fix(17, 17, hr.lo); s.fix(18, 17, hr.lo); s.fix(29, 17, hr.lo); s.fix(30, 17, hr.lo); s.fix(31, 17, hr.lo); }
  s.fix(23, 24, sk.lo); s.fix(24, 24, sk.lo);                                                                 /* the nose's shadow */
  if (face === 'bright') { for (const x of [14, 15, 32, 33]) s.fix(x, 23, blush(sk)); }
  if (face === 'freckled') [[14, 22], [16, 23], [15, 24], [31, 22], [33, 23], [32, 24]].forEach(([x, y]) => s.fix(x, y, freck(sk)));
  if (ex === 'yawn' || ex === 'stretch') { s.ell(23.5, 27, 2, 2, ramp('#5a2a2a'), { flat: 1 }); s.fix(23, 28, '#3a1a24'); s.fix(24, 28, '#3a1a24'); }
  else if (face === 'bearded') { for (let y = 25; y <= 31; y++) for (let x = 14; x <= 33; x++) { const nx = (x + .5 - 24) / 10.5, ny = (y + .5 - 24) / 8; if (nx * nx + ny * ny <= 1 && !(y === 26 && x >= 21 && x <= 26)) s.dot(x, y, hr); }
    s.fix(22, 26, '#5a2a2a'); s.fix(23, 26, '#5a2a2a'); s.fix(24, 26, '#5a2a2a'); s.fix(25, 26, '#5a2a2a'); for (const [x, y] of [[18, 28], [23, 30], [28, 28]]) s.tone(x, y, hr, 3); }
  else { s.fix(22, 27, sk.out); s.fix(23, 27, sk.out); s.fix(24, 27, sk.out); s.fix(25, 27, sk.out); s.fix(21, 26, sk.lo); s.fix(26, 26, sk.lo); }
  /* headgear fitted to the big head; helmets are open-faced (the eyes always show) */
  const helm = spec(o.helm);
  if (helm) { const t = helm.type || 'helm';
    if (t === 'coif' || t === 'hood') { const c = soft(helm.col);
      for (let y = t === 'hood' ? 0 : 4; y <= 31; y++) for (let x = 6; x <= 41; x++) { const dx = (x + .5 - 23.5) / 16.8, dy = (y + .5 - 18) / 16.4; const inFace = x >= 14 && x <= 33 && y >= 16 && y <= 29; if (dx * dx + dy * dy <= 1 && !inFace) s.tone(x, y, c, sphere(dx, dy)); }
      if (t === 'hood') { s.ell(23, 1, 2, 2, c); s.line(14, 31, 33, 31, null, R.gold.base); }
      else for (let x = 10; x <= 37; x += 2) { s.fix(x, 31, c.lo); s.fix(x + 1, 30, c.hi); }
      for (let x = 15; x <= 32; x++) s.fix(x, 15, c.lo); }
    else if (t === 'crown') { const c = metal(helm.col); s.rect(12, 4, 24, 4, c); for (const x of [12, 18, 23, 29, 34]) s.poly([[x, 4], [x + 1, -1], [x + 2, 4]], c); s.fix(23, 5, '#ff7ad0'); s.fix(29, 5, '#7ad0ff'); s.fix(17, 5, '#7ae8a0'); s.line(12, 7, 35, 7, null, c.lo); }
    else { const m = metal(helm.col);
      for (let y = 0; y <= 15; y++) for (let x = 6; x <= 41; x++) { const nx = (x + .5 - 24) / 16.4, ny = (y + .5 - 16) / 15.6; if (nx * nx + ny * ny <= 1) s.tone(x, y, m, sphere(nx, ny)); }
      s.rect(8, 15, 32, 3, m); s.line(8, 17, 39, 17, null, m.lo); s.rect(8, 18, 4, 9, m); s.rect(36, 18, 4, 9, m);   /* dome, brim, cheek guards */
      s.line(23, 2, 23, 14, null, m.lo); s.line(24, 2, 24, 14, null, m.hi); for (const x of [10, 37]) for (const y of [16, 22]) s.fix(x, y, m.gl);
      if (t === 'horned') { const hh = ramp('#efe2c4'); s.poly([[10, 8], [2, -1], [5, -2], [14, 5]], hh); s.poly([[37, 8], [45, -1], [42, -2], [33, 5]], hh); s.line(5, 2, 9, 6, null, hh.lo); s.line(42, 2, 38, 6, null, hh.lo); } } }
  /* a shield on the left arm */
  const shield = spec(o.shield);
  if (shield) { const m = metal(shield.col), Y = lift; s.poly([[2, 32 + Y], [17, 32 + Y], [17, 45 + Y], [9.5, 53 + Y], [2, 45 + Y]], m); s.poly([[4, 34 + Y], [15, 34 + Y], [15, 44 + Y], [9.5, 50 + Y], [4, 44 + Y]], ramp(mix(shield.col, '#c8483c', .45)));
    s.line(9, 35 + Y, 9, 48 + Y, null, mix(shield.col, '#f0e0a0', .4)); s.line(5, 40 + Y, 14, 40 + Y, null, mix(shield.col, '#f0e0a0', .4)); s.ell(9.5, 40 + Y, 2, 2, R.gold); s.tone(4, 34 + Y, m, 4); s.tone(5, 34 + Y, m, 4); }
  /* the weapon in the right fist */
  const wpn = typeof o.weapon === 'string' ? { type: o.weapon, col: R[o.blade || (o.weapon === 'axe' ? 'iron' : 'steel')].base } : o.weapon;
  if (wpn) { const hx = 34, hy = 43 + lift, t = wpn.type, m = metal(wpn.col);
    if (t === 'sword' || t === 'cutlass') { for (let i = 4; i <= 25; i++) { const dx = t === 'cutlass' ? Math.round(Math.sin(i / 8) * 3) : 0; s.tone(hx + 6 + dx, hy - i, m, 4); s.tone(hx + 7 + dx, hy - i, m, 3); s.tone(hx + 8 + dx, hy - i, m, 1); }
      s.tone(hx + 7 + (t === 'cutlass' ? 2 : 0), hy - 26, m, 4); s.rect(hx + 2, hy - 3, 11, 2, R.gold); s.fix(hx + 7, hy - 3, '#c8483c'); s.rect(hx + 6, hy - 1, 3, 4, R.leather); s.ell(hx + 7, hy + 4, 1.5, 1.2, R.gold); }
    else if (t === 'dagger') { for (let i = 4; i <= 13; i++) { s.tone(hx + 5, hy - i, m, 4); s.tone(hx + 6, hy - i, m, 2); s.tone(hx + 7, hy - i, m, 1); } s.tone(hx + 6, hy - 14, m, 4); s.rect(hx + 3, hy - 3, 7, 2, R.gold); s.rect(hx + 5, hy - 1, 3, 3, R.leather); }
    else if (t === 'hammer') { s.line(hx + 5, hy + 5, hx + 5, hy - 18, R.wood); s.line(hx + 6, hy + 5, hx + 6, hy - 18, R.wood); s.rect(hx, hy - 27, 12, 9, m); s.line(hx, hy - 19, hx + 11, hy - 19, null, m.lo); s.tone(hx + 1, hy - 26, m, 4); s.tone(hx + 2, hy - 26, m, 4); s.line(hx, hy - 24, hx + 11, hy - 24, null, m.lo); }
    else if (t === 'axe') { s.line(hx + 2, hy + 3, hx + 9, hy - 17, R.wood); s.line(hx + 3, hy + 3, hx + 10, hy - 17, R.wood); s.poly([[hx + 6, hy - 21], [hx + 15, hy - 21], [hx + 15, hy - 10], [hx + 9, hy - 12]], m); s.line(hx + 15, hy - 21, hx + 15, hy - 10, null, m.gl); }
    else if (t === 'bow') { const w = ramp(wpn.col); for (let y = -15; y <= 15; y++) { const bx = 38 + Math.round(4 - (y * y) / 56); s.dot(bx, 37 + y, w); s.dot(bx + 1, 37 + y, w); } s.line(38, 22, 38, 52, null, '#efe4c8'); s.rect(38, 35, 2, 4, R.leather); }
    /* the newer kinds (5 Dec 2026): two throwing knives fanned in the fist, a crossbow held level, a wand pointed up */
    else if (t === 'knives') { for (let i = 3; i <= 10; i++) { s.tone(hx + 5, hy - i, m, i === 10 ? 4 : 3); s.tone(hx + 6, hy - i, m, 1); s.tone(hx + 5 + Math.round(i * .7), hy - i, m, i === 10 ? 4 : 2); } s.rect(hx + 3, hy - 2, 8, 2, R.leather); s.fix(hx + 5, hy - 2, '#c8a050'); }
    else if (t === 'crossbow') { const w = ramp(mix(wpn.col, '#6a4a2a', .3)), ir = metal('#9aa3ad'); s.rect(hx - 4, hy - 4, 17, 3, w); s.line(hx - 4, hy - 4, hx + 12, hy - 4, null, w.hi); s.rect(hx + 1, hy - 1, 2, 4, w);
      s.rect(hx + 12, hy - 12, 2, 17, ir); s.tone(hx + 12, hy - 12, ir, 4); s.line(hx + 11, hy - 12, hx + 5, hy - 5, null, '#efe4c8'); s.line(hx + 11, hy + 4, hx + 5, hy - 2, null, '#efe4c8'); s.line(hx + 4, hy - 5, hx + 13, hy - 5, null, '#8a6040'); s.fix(hx + 14, hy - 5, '#c7d2cd'); }
    else if (t === 'wand') { const w = ramp(mix(wpn.col, '#6a4a2a', .3)), oc = ramp(wpn.orb || '#8fc0ff', { gl: .85 }); s.rect(hx + 5, hy - 14, 2, 17, w); s.line(hx + 5, hy - 14, hx + 5, hy + 2, null, w.hi); s.ell(hx + 6, hy - 16, 2, 2, oc); s.fix(hx + 5, hy - 17, '#ffffff'); }
    else if (t === 'staff') { const w = ramp(mix(wpn.col, '#6a4a2a', .3)); s.rect(hx + 4, hy - 26, 3, 38, w); s.line(hx + 4, hy - 26, hx + 4, hy + 11, null, w.hi); for (let y = hy - 22; y < hy + 10; y += 6) s.fix(hx + 6, y, w.lo); s.ell(hx + 5.5, hy - 30, 4, 4, ramp(wpn.orb || '#8fc0ff', { gl: .85 })); s.fix(hx + 4, hy - 32, '#ffffff'); s.fix(hx + 5, hy - 32, '#ffffff'); }
  }
  /* the free (left) hand: at the brow, with a bead of sweat flicked off, or holding the belt pouch open */
  if (wipe) { s.rect(8, 26, 5, 8, sleeve); s.rect(10, 22, 5, 5, sleeve); s.ell(15, 17, 3, 2.4, sk); s.fix(41, 13, '#cfe8f2'); s.fix(42, 12, '#ffffff'); s.fix(43, 11, '#cfe8f2'); }
  if (ex === 'pack') { s.rect(12, 42, 6, 6, R.leather); s.fix(14, 42, R.leather.lo); s.fix(16, 44, '#e6b84a'); s.ell(11, 43, 2.4, 2, sk); }
  return s;
}

/* ================= in profile, facing right ================= */
function heroSideFine(o = {}) {
  const sk = SKIN[o.skin ?? 0], hr = HAIR[o.hair ?? 1], tunic = ramp(o.tunic || '#3f7fbf'), pants = ramp('#5a4636'), boots = ramp('#3e2c22'), belt = ramp('#7a4e28');
  const s = Spr(W, H), ex = o.expr || '';
  const wk = o.walk != null ? ((o.walk % 4) + 4) % 4 : -1, hu = wk === 1 || wk === 3 ? -2 : 0, Y = y => y + hu;
  /* what the walker carries slung across the back */
  if (wk >= 0 && o.sling) { const t = o.sling.type, col = o.sling.col || '#9a9aa4';
    if (t === 'bow') { const w = ramp(mix(col, '#6a4a2a', .35)); for (let y = -16; y <= 16; y++) { const bx = 12 - Math.round(5 - (y * y) / 52); s.dot(bx, Y(37) + y, w); s.dot(bx + 1, Y(37) + y, w); } s.line(18, Y(21), 13, 53, null, '#e8dcc0'); }
    else if (t === 'crossbow') { const w = ramp(mix(col, '#6a4a2a', .35)), ir = metal('#9aa3ad'); s.line(20, Y(20), 10, 46, w); s.line(21, Y(20), 11, 46, w); s.line(10, Y(19), 23, Y(25), ir); s.line(10, Y(20), 23, Y(26), ir); }
    else if (t === 'knives') { const m = metal(col); for (const y of [32, 36, 40]) { s.rect(14, Y(y), 2, 2, m); s.rect(16, Y(y), 2, 2, R.leather); } }
    else if (t === 'wand') { const w = ramp(mix(col, '#6a4a2a', .3)); s.line(14, 38, 18, 48, w); s.line(15, 38, 19, 48, w); }
    else if (t === 'staff') { const w = ramp(mix(col, '#6a4a2a', .3)); s.line(23, Y(6), 9, 56, w); s.line(24, Y(6), 10, 56, w); s.ell(23.5, Y(5), 3.2, 3.2, ramp(o.sling.orb || '#8fc0ff', { gl: .85 })); }
    else { const m = metal(col); s.line(21, Y(18), 9, 49, m); s.line(22, Y(18), 10, 49, m); s.line(18, Y(19), 25, Y(23), null, '#c8a050'); s.line(22, Y(14), 20, Y(18), null, '#5a3e26'); s.line(23, Y(14), 21, Y(18), null, '#5a3e26'); } }
  if (o.cape) s.poly([[16, Y(28)], [23, Y(28)], [19, 60], [8, 58]], soft(o.cape));
  /* legs: far leg a shade darker, drawn first; the near leg over it */
  const legsC = spec(o.legs), legT = legsC ? (legsC.type || 'plate') : null, lr = legsC ? (legT === 'plate' ? metal(legsC.col) : soft(legsC.col)) : pants;
  const far = legT === 'plate' ? metal(mix(lr.base, '#1a1838', .3)) : ramp(mix(lr.base, '#1a1838', .3)), farBoot = ramp(mix(boots.base, '#1a1838', .3));
  const thick = (x0, y0, x1, y1, r, w = 5) => { for (let i = 0; i < w; i++) s.line(x0 + i, y0, x1 + i, y1, r); };
  const boot = (x, y, b) => { s.rect(x, y, 9, 4, b); s.rect(x, y - 2, 6, 2, b); s.line(x, y + 4, x + 8, y + 4, null, '#24180f'); s.tone(x + 1, y - 2, b, 3); s.tone(x + 8, y, b, 3); };
  const legAt = (r, b, kind) => {
    if (kind === 'fwd') { thick(25, 45, 31, 56, r); boot(29, 58, b); }
    else if (kind === 'back') { thick(19, 45, 13, 56, r); boot(10, 58, b); }
    else if (kind === 'under') { thick(21, 45, 21, 56, r); boot(20, 58, b); }
    else if (kind === 'lift') { thick(20, 45, 20, 50, r); thick(19, 50, 15, 55, r); boot(12, 55, b); }
    else if (kind === 'standB') { thick(19, 45, 16, 56, r); boot(14, 58, b); }
    else { thick(24, 45, 27, 56, r); boot(26, 58, b); } };
  if (wk >= 0) { const [fK, nK] = [['back', 'fwd'], ['lift', 'under'], ['fwd', 'back'], ['under', 'lift']][wk]; legAt(far, farBoot, fK); legAt(lr, boots, nK); }
  else { legAt(far, farBoot, 'standB'); legAt(lr, boots, 'standF'); }
  if (legT === 'plate') s.tone(wk === 0 ? 28 : 26, 50, lr, 4);
  if (legT === 'robe') { s.poly([[16, Y(42)], [31, Y(42)], [34, 55], [13, 55]], lr); s.line(13, 55, 33, 55, null, R.gold.base); }
  /* body: a tunic seen side-on, chest forward, the belt's buckle at the front */
  const bodyC = spec(o.body), bt = bodyC ? (bodyC.type || 'plate') : null, br = bodyC ? (bt === 'plate' ? metal(bodyC.col) : soft(bodyC.col)) : tunic;
  s.poly([[17, Y(28)], [28, Y(28)], [31, Y(36)], [30, 47], [16, 47]], br);
  if (bt === 'robe') { s.poly([[15, Y(40)], [31, Y(40)], [35, 57], [12, 57]], br); s.line(12, 57, 34, 57, null, R.gold.base); s.line(27, Y(30), 30, 56, null, R.gold.base); }
  else if (bt === 'plate') { s.ell(21, Y(30), 4.4, 3, br); s.tone(19, Y(29), br, 4); s.line(29, Y(32), 29, Y(40), null, br.hi); s.ell(27, Y(36), 3.6, 4.4, br); }
  else if (bt === 'vest') { for (let y = Y(31); y <= Y(40); y += 2) s.fix(28, y, '#e8dcc0'); }
  else { s.fix(27, Y(29), tunic.out); s.fix(26, Y(30), tunic.lo); s.fix(27, Y(31), '#e8dcc0'); s.fix(18, Y(34), tunic.lo); s.fix(19, Y(38), tunic.lo); }
  if (bt !== 'robe') { s.rect(16, Y(40), 15, 3, belt); s.line(16, Y(42), 30, Y(42), null, belt.lo); s.rect(27, Y(40), 3, 3, R.gold); s.rect(17, Y(42), 4, 4, R.leather); }
  /* the near arm swings against the near leg while walking, hangs at the side standing */
  if (!o.noArm) { const sw = wk >= 0 ? [-1, 0, 1, 0][wk] : 0, hx = 23 + sw * 6, hy = Y(43) - Math.abs(sw) * 2;
    thick(21, Y(30), hx - 1, hy - 2, br, 5); s.ell(hx + 1, hy + 1, 2.6, 2.4, sk); s.fix(hx + 2, hy + 2, sk.lo); }
  /* head in profile: face to the right, the ear mid-head, a nose and a mouth */
  s.ell(23.5, Y(17), 10.6, 10.4, sk); s.ell(26, Y(24), 7, 3.4, sk, { flat: 1 }); s.rect(21, Y(26), 6, 3, sk);
  s.ell(34, Y(20), 1.6, 1.4, sk);                                                                              /* the nose */
  s.ell(20, Y(18), 2, 2.6, sk); s.fix(20, Y(17), sk.lo); s.fix(20, Y(18), sk.lo); s.fix(19, Y(19), sk.lo);    /* ear */
  s.ell(21.5, Y(9.4), 11.4, 6.2, hr); s.rect(12, Y(10), 8, 12, hr); s.rect(13, Y(22), 5, 2, hr); s.poly([[12, Y(20)], [18, Y(20)], [15, Y(25)]], hr); /* crown, back of the head */
  s.ell(29, Y(11.5), 5.4, 2.6, hr); s.poly([[31, Y(12)], [35, Y(12)], [33, Y(15)]], hr);                         /* fringe over the brow */
  for (const [x, y] of [[18, Y(5)], [19, Y(4)], [20, Y(4)], [21, Y(4)], [24, Y(5)], [16, Y(7)]]) s.tone(x, y, hr, 4);
  for (const [x, y] of [[14, Y(18)], [16, Y(21)], [30, Y(12)]]) s.tone(x, y, hr, 1);
  const shut = ex === 'blink' || ex === 'yawn' || ex === 'stretch', face = o.face || 'bright';
  if (shut) { s.fix(29, Y(19), sk.out); s.fix(30, Y(19), sk.out); s.fix(31, Y(19), sk.out); }
  else if (ex === 'pack') { s.fix(30, Y(18), '#5a4a4a'); s.fix(30, Y(19), INK); s.fix(31, Y(19), INK); s.fix(30, Y(20), INK); }
  else { for (let j = 0; j < 4; j++) { s.fix(30, Y(16) + j, INK); s.fix(31, Y(16) + j, INK); } s.fix(30, Y(16), '#ffffff'); }
  if (face !== 'bright') { s.fix(29, Y(14), hr.lo); s.fix(30, Y(14), hr.lo); s.fix(31, Y(14), hr.lo); }
  if (face === 'bright') { s.fix(30, Y(22), blush(sk)); s.fix(31, Y(22), blush(sk)); }
  if (face === 'freckled') [[28, Y(21)], [30, Y(22)], [32, Y(21)]].forEach(([x, y]) => s.fix(x, y, freck(sk)));
  if (face === 'bearded') { for (let y = Y(22); y <= Y(29); y++) for (let x = 21; x <= 33; x++) { const nx = (x + .5 - 27) / 7.5, ny = (y + .5 - Y(22)) / 7.5; if (nx * nx + ny * ny <= 1 && x > 22) s.dot(x, y, hr); } s.fix(31, Y(24), '#5a2a2a'); s.fix(32, Y(24), '#5a2a2a'); s.tone(26, Y(27), hr, 3); }
  else if (ex === 'yawn' || ex === 'stretch') { s.fix(31, Y(24), '#5a2a2a'); s.fix(32, Y(24), '#5a2a2a'); s.fix(31, Y(25), '#3a1a24'); s.fix(32, Y(25), '#3a1a24'); }
  else { s.fix(31, Y(25), sk.out); s.fix(32, Y(25), sk.out); s.fix(30, Y(24), sk.lo); }
  /* headgear fitted to the side view */
  const helm = spec(o.helm);
  if (helm) { const t = helm.type || 'helm';
    if (t === 'coif' || t === 'hood') { const c = soft(helm.col);
      for (let y = t === 'hood' ? Y(1) : Y(4); y <= Y(29); y++) for (let x = 9; x <= 36; x++) { const dx = (x + .5 - 22.5) / 13.6, dy = (y + .5 - Y(16)) / 14.4; const inFace = x >= 26 && y >= Y(13) && y <= Y(28); if (dx * dx + dy * dy <= 1 && !inFace) s.tone(x, y, c, sphere(dx, dy)); }
      if (t === 'hood') s.poly([[10, Y(10)], [4, Y(16)], [11, Y(18)]], c); for (let y = Y(13); y <= Y(28); y += 2) s.fix(26, y, c.lo); }
    else if (t === 'crown') { const c = metal(helm.col); s.rect(13, Y(3), 20, 4, c); for (const x of [13, 19, 25, 30]) s.poly([[x, Y(3)], [x + 1, Y(-2)], [x + 2, Y(3)]], c); s.fix(23, Y(4), '#ff7ad0'); s.fix(29, Y(4), '#7ad0ff'); }
    else { const m = metal(helm.col);
      for (let y = Y(0); y <= Y(15); y++) for (let x = 9; x <= 36; x++) { const nx = (x + .5 - 22.5) / 13.6, ny = (y + .5 - Y(16)) / 15.6; if (nx * nx + ny * ny <= 1) s.tone(x, y, m, sphere(nx, ny)); }
      s.rect(10, Y(14), 27, 3, m); s.line(10, Y(16), 36, Y(16), null, m.lo); s.rect(11, Y(17), 6, 9, m); s.fix(12, Y(18), m.gl); s.fix(12, Y(24), m.gl);
      if (t === 'horned') { const hh = ramp('#efe2c4'); s.poly([[14, Y(6)], [6, Y(-2)], [9, Y(-3)], [18, Y(3)]], hh); s.line(9, Y(-1), 13, Y(3), null, hh.lo); } } }
  return s;
}

A.heroFine = heroFine; A.heroSideFine = heroSideFine;
/* d: fine detail, drawn at d times this drawing's detail where it is shown at d page px per pixel (1 while off) */
A.heroFineUrl = (o, d = 1) => (d > 1 && A.fineUrl ? A.fineUrl('herofine:' + JSON.stringify(o), d, () => heroFine(o)) : A.url('herofine:' + JSON.stringify(o), () => heroFine(o)));
A.heroSideFineUrl = (o, d = 1) => (d > 1 && A.fineUrl ? A.fineUrl('herosidefine:' + JSON.stringify(o), d, () => heroSideFine(o)) : A.url('herosidefine:' + JSON.stringify(o), () => heroSideFine(o)));
})();
