/* Idlewick pixel art: items on the 64 x 64 grid, batch 1: roasts, steaks, travel meals, hunting lures, capture bait
   and fishing bait (owner, 4 Dec 2026: the same look as the bosses for every sprite). Each drawing is the subject of
   its 16 x 16 sprite (js/pixel_items_hunt.js, pixel_items_food.js, pixel_items_materials.js, depth_gather.js,
   depth_make.js, crosslinks_data.js) at the detail 64 px allows: light from the top left, five-step ramps, sphere-lit
   round forms, every part drawn and outlined on its own layer in its material's darkest colour, loose details (glaze,
   seeds, steam, flies) last without an outline. Every roast has the shape of its own animal on its own dish (a
   chicken with its drumsticks up, a rabbit saddle on a board, a trussed pheasant with a tail feather, a fanned duck
   breast, a goose among crab apples, a rolled boar joint with crackling), steaks show their cut, mashes sit in their
   own crock, bowl or mortar, and the baits are the things they are. Registered in A.ITEM_BIG (js/pixel_items_big.js). */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, mix } = A;
const W = 64, rp = (c, o) => ramp(c, o), WHITE = '#fffaf0';
/* each layer drawn and outlined on its own, later ones on top; { f, outline: false } for loose details */
function layers(...ls) {
  const out = new Array(W * W).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(W, W); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(W, W); s.render = () => out.slice(); return s;
}
const loose = f => ({ f, outline: false });
const px = (s, pts, c) => { for (const [x, y] of pts) s.fix(x, y, c); };
/* every pixel of an ellipse, with its normalised position */
const inEll = (cx, cy, rx, ry, f) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
  const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny <= 1) f(x, y, nx, ny); } };
/* marks cut into a shape already drawn in this layer (grill bars, scoring, weave): a step of the same ramp where it is */
const marks = (s, r, segs, lv = 0, w = 1) => { for (const [x0, y0, x1, y1] of segs) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) { const x = Math.round(x0 + (x1 - x0) * i / n) + k, y = Math.round(y0 + (y1 - y0) * i / n), p = s.at(x, y); if (p && p.r === r) s.tone(x, y, r, lv); } } };
/* a fixed scatter of one light step over what is drawn in ramp r (crust, burlap, char) */
const speck = (s, r, x0, y0, x1, y1, every, lv, seed = 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const h = ((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) >>> 0; if (h % every) continue; const p = s.at(x, y); if (p && p.r === r) s.tone(x, y, r, lv); } };

/* ---------- dishes and boards ---------- */
/* a plate in three-quarter view: a lip under the rim, the rim lit at the back, the well shaded at the back, a shine on the front rim */
const plate = (cx, cy, rx, ry, col = '#e8e2d4', trim) => s => { const r = rp(col), lip = rp(mix(col, '#1a1838', .25));
  inEll(cx, cy + 2, rx, ry, (x, y) => s.tone(x, y, lip, 2));
  inEll(cx, cy, rx, ry, (x, y, nx, ny) => s.tone(x, y, r, ny < -.55 ? 3 : (nx > .6 && ny > .1) ? 1 : 2));
  inEll(cx, cy + .6, rx - 4, ry - 2.6, (x, y, nx, ny) => s.tone(x, y, r, ny < -.45 ? 1 : 2));
  if (trim) { const t = rp(trim); for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, x = cx + Math.cos(a) * (rx - 1.8), y = cy + Math.sin(a) * (ry - 1.1); if (i % 4 < 2) s.tone(x, y, t, Math.sin(a) < 0 ? 2 : 3); } }
  for (let i = -8; i <= 8; i++) s.tone(cx - rx * .55 + i, cy + ry * .78 + (i * i) / 30, r, 4); };
/* a wooden board with its front edge, grain and a handle with a hole (side 1 right, -1 left) */
const board = (x0, y0, w, h, col = '#a8763e', side = 1) => s => { const r = rp(col), edge = rp(mix(col, '#1a1838', .3)), hy = y0 + Math.floor(h / 2);
  s.rect(x0, y0 + h, w, 3, edge); s.rect(x0, y0, w, h, r);
  const hx = side > 0 ? x0 + w : x0 - 7; s.rect(hx, hy - 3, 7, 6, r); s.rect(hx, hy + 3, 7, 2, edge);
  s.erase(hx + (side > 0 ? 4 : 2), hy - 1); s.erase(hx + (side > 0 ? 4 : 2), hy);
  for (let j = 2; j < h; j += 3) { let x = x0 + 2 + ((j * 7) % 5); while (x < x0 + w - 3) { const n = 4 + ((x * 3 + j) % 6); for (let k = 0; k < n && x + k < x0 + w - 2; k++) s.tone(x + k, y0 + j, r, 1); x += n + 3; } } };
/* a slate: dark, flat, a chipped corner */
const slate = (x0, y0, w, h) => s => { const r = rp('#4c5058'), e = rp('#363a42');
  s.poly([[x0 + 1, y0 + h], [x0 + w, y0 + h], [x0 + w - 1, y0 + h + 3], [x0 + 2, y0 + h + 3]], e);
  s.poly([[x0 + 3, y0], [x0 + w - 6, y0], [x0 + w - 4, y0 + 2], [x0 + w, y0 + 3], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0 + 4]], r);
  speck(s, r, x0, y0, x0 + w, y0 + h, 9, 1, 3); };
/* a bowl: the body sphere-lit below the rim, the rim a band lit at the back, its contents a flat ellipse inside */
const bowl = (cx, cy, rx, ry, col, fill) => s => { const r = rp(col);
  inEll(cx, cy, rx, ry * 2.1, (x, y, nx, ny) => { if (y >= cy) s.tone(x, y, r, A.sphere(nx, ny * .9 + .1)); });
  inEll(cx, cy, rx, ry, (x, y, nx, ny) => s.tone(x, y, r, ny < -.4 ? 3 : 2));
  if (fill) { const f = rp(fill); inEll(cx, cy + .4, rx - 2.4, ry - 1.6, (x, y, nx, ny) => s.tone(x, y, f, ny < -.5 ? 1 : A.sphere(nx * .6, ny * .6 + .3) > 2 ? 3 : 2)); } };
/* a crock: an upright cylinder, lit down its left side, with a rolled rim */
const crock = (cx, top, rx, h, col, fill) => s => { const r = rp(col), ry = rx * .32;
  for (let y = top; y <= top + h; y++) for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) { const nx = (x + .5 - cx) / rx; if (Math.abs(nx) > 1) continue; s.tone(x, y, r, nx < -.55 ? 3 : nx < -.3 ? 4 : nx > .6 ? 1 : 2); }
  inEll(cx, top + h, rx, ry, (x, y, nx) => { if (y > top + h) s.tone(x, y, r, nx > .5 ? 1 : 2); });
  inEll(cx, top, rx + 1, ry + .6, (x, y, nx, ny) => s.tone(x, y, r, ny < 0 ? 3 : 2));
  if (fill) { const f = rp(fill); inEll(cx, top + .3, rx - 2, ry - .8, (x, y, nx, ny) => s.tone(x, y, f, ny < -.3 ? 1 : 2)); } };
/* a bone: a shaft lit along its top with a two-lobed knuckle at the far end */
const bone = (x0, y0, x1, y1, w = 3, col = '#efe4cc') => s => { const b = rp(col), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let k = 0; k < w; k++) s.tone(x, y + k, b, k === 0 ? 3 : k === w - 1 ? 1 : 2); }
  const dx = (x1 - x0) / n, dy = (y1 - y0) / n; s.ell(x1 + dy * 2 + 1, y1 - dx * 2 + 1, 2.4, 2.4, b); s.ell(x1 - dy * 2 + 1, y1 + dx * 2 + 1, 2.4, 2.4, b); };
/* a herb sprig: a stem with paired leaves */
const sprig = (x0, y0, x1, y1, col = '#4e9a40', leaf = 1.8) => s => { const g = rp(col), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  s.line(x0, y0, x1, y1, rp(mix(col, '#1a1838', .35))); for (let i = 2; i <= n; i += 3) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; s.ell(x - 1.5, y - 1.5, leaf, leaf * .8, g); s.ell(x + 1.5, y + 1, leaf, leaf * .8, g); } };
/* glaze: warm highlight streaks laid on cooked skin */
const glaze = (pts, c = '#ffe0a0') => loose(s => px(s, pts, c));
/* a wisp rising from (x, y), loose */
const wisp = (s, x, y, n, ph, c1, c2) => { for (let k = 0; k < n; k++) s.fix(x + Math.round(Math.sin(k * .7 + ph) * 2), y - k * 2, k % 4 === 3 ? c2 : c1); };

const ART = {
  /* ================= roasts and steaks (Cooking → Cook, Game) ================= */
  /* roast game: a browned haunch with its bone, two slices carved off in front, gravy and a sprig */
  roast_game: () => layers(plate(32, 50, 29, 10),
    s => { s.ell(26, 52, 12, 3.6, rp('#6a3418'), { flat: true }); },
    bone(41, 37, 52, 27, 4),
    s => { const m = rp('#9a5426'); s.ell(27, 42, 14, 9.5, m); s.ell(38, 39, 6, 5, m); speck(s, m, 14, 33, 44, 51, 11, 1, 2); speck(s, m, 14, 33, 44, 51, 13, 4, 5); },
    s => { const sl = rp('#c86a5a'), cr = rp('#7a3a1a'); for (const [x, y] of [[17, 52], [27, 54]]) { s.ell(x, y, 5.6, 3.2, cr, { flat: true }); s.ell(x, y - .4, 4.4, 2.4, sl, { flat: true }); } },
    sprig(44, 54, 54, 50),
    glaze([[19, 37], [20, 36], [21, 36], [22, 35], [23, 35], [24, 35], [18, 39], [36, 36], [37, 35]], '#ffd8a0'),
    loose(s => px(s, [[16, 51], [26, 53], [28, 53]], '#f0a898'))),

  /* roast chicken: golden and plump on a blue-trimmed plate, both drumsticks up with their bone ends, lemon and parsley */
  roast_chicken: () => layers(plate(32, 50, 29, 10, '#ece6d8', '#5a7ab8'),
    bone(44, 33, 50, 24, 3), s => { s.ell(42, 37, 5.5, 4, rp('#b0702e')); },
    s => { const m = rp('#c8843a'); s.ell(29, 43, 16, 10, m); s.ell(20, 41, 6, 6, m); },
    s => { s.ell(15, 44, 5, 4, rp('#c07a34')); },
    bone(46, 38, 54, 31, 3), s => { s.ell(42, 42, 7, 5, rp('#c8843a')); },
    s => { const l = rp('#f0d040'); s.ell(12, 54, 4, 3, l); s.ell(52, 53, 3.4, 2.6, l); },
    sprig(6, 50, 13, 47, '#5aa448', 1.6), sprig(48, 56, 58, 54, '#5aa448', 1.6),
    glaze([[22, 36], [23, 35], [24, 35], [25, 34], [26, 34], [27, 34], [28, 34], [19, 37], [20, 37], [38, 38], [39, 38]], '#ffe6a8'),
    loose(s => { px(s, [[30, 44], [31, 44], [32, 45], [26, 47], [34, 48]], '#a0602a'); px(s, [[11, 53], [51, 52]], '#fff6b0'); })),

  /* roast rabbit: the long saddle scored across, a hind leg with its thin bone, rosemary along the board */
  roast_rabbit: () => layers(board(6, 46, 48, 10, '#a8763e', 1),
    bone(44, 40, 53, 34, 2),
    s => { const m = rp('#a86a3a'); s.ell(29, 44, 19, 6, m); s.ell(13, 46, 5, 4.4, m); s.ell(42, 44, 6, 4.6, m);
      marks(s, m, [[16, 40, 14, 48], [21, 39, 19, 49], [26, 38, 24, 50], [31, 38, 29, 50], [36, 39, 34, 49]], 1); },
    sprig(10, 55, 26, 52, '#5a8a4a', 1.4), sprig(30, 55, 44, 53, '#5a8a4a', 1.4),
    glaze([[14, 39], [15, 39], [17, 38], [22, 38], [27, 38], [32, 38], [18, 39], [23, 39], [28, 39]], '#f0c078')),

  /* roast game bird: a small trussed pheasant, legs crossed and tied, on greens, a barred tail feather beside */
  roast_gamebird: () => layers(plate(30, 51, 26, 9, '#e2dccc'),
    s => { const f = rp('#b8743a'), bar = rp('#5a3018'); s.line(38, 50, 60, 30, f); s.line(39, 50, 61, 30, f); s.line(40, 50, 61, 31, f); marks(s, f, [[44, 46, 46, 47], [48, 42, 50, 43], [52, 39, 54, 40], [56, 35, 58, 36]], 0); s.line(37, 51, 41, 49, bar); },
    s => { const g = rp('#5a9a40'); for (const [x, y] of [[14, 51], [20, 53], [27, 54], [34, 53], [40, 51]]) s.ell(x, y, 4, 2.2, g); },
    bone(31, 42, 38, 34, 2), bone(26, 42, 22, 34, 2),
    s => { const m = rp('#b86a2a'); s.ell(29, 46, 12, 7.5, m); s.ell(29, 43, 8, 4, m); },
    s => { const t = rp('#ece0c0'); s.line(22, 40, 36, 40, t); s.line(24, 38, 34, 42, t); },
    glaze([[21, 42], [22, 41], [23, 41], [24, 40], [20, 44], [27, 39], [28, 39]], '#f0b060'),
    loose(s => px(s, [[30, 48], [33, 47], [26, 49], [35, 50]], '#7a3a14'))),

  /* roast duck: the breast carved and fanned, crisp dark skin over pink meat, orange slices and plum sauce */
  roast_duck: () => layers(plate(32, 50, 29, 10, '#e6e0d2'),
    s => { s.ell(30, 53, 15, 3, rp('#6a2840'), { flat: true }); },
    ...[[14, 46], [20, 44], [26, 43], [32, 43], [38, 44]].map(([x, y]) => s => { const meat = rp('#d8908a'), skin = rp('#7a3a1a'), fat = rp('#f0dcc0');
      s.poly([[x - 3, y - 4], [x + 4, y - 5], [x + 5, y + 7], [x - 2, y + 8]], meat); s.line(x - 3, y - 4, x + 4, y - 5, fat); s.line(x - 3, y - 5, x + 4, y - 6, skin); s.line(x - 3, y - 6, x + 3, y - 7, skin);
      marks(s, meat, [[x - 1, y - 2, x, y + 6]], 3); }),
    s => { const o = rp('#f08a2a'), pith = rp('#f8e8c8'); for (const [x, y] of [[49, 46], [53, 51]]) { s.ell(x, y, 5, 4.2, pith, { flat: true }); s.ell(x, y, 4, 3.2, o); } },
    loose(s => { for (const [x, y] of [[49, 46], [53, 51]]) { s.line(x, y - 3, x, y + 3, null, '#f8e0b0'); s.line(x - 3, y, x + 3, y, null, '#f8e0b0'); } px(s, [[16, 41], [22, 39], [28, 38], [34, 38], [40, 39]], '#c0703a'); })),

  /* roast goose: a big golden bird on a long brass-rimmed platter, legs tucked, crab apples round it */
  roast_goose: () => layers(plate(32, 50, 31, 11, '#e8e0cc', '#9a8a68'),
    s => { const m = rp('#d8963a'); s.ell(31, 41, 21, 11, m); s.ell(13, 41, 5, 5, m); s.ell(46, 44, 7, 6, m); s.ell(18, 47, 7, 4.4, m); },
    s => { const w = rp('#c07a28'); s.poly([[22, 42], [34, 38], [44, 41], [40, 46], [28, 47]], w); marks(s, w, [[27, 44, 38, 41], [31, 46, 41, 43]], 1); },
    s => { const a = rp('#c83a2a'); for (const [x, y] of [[8, 52], [14, 56], [50, 55], [56, 51]]) s.ell(x, y, 3, 3, a); },
    loose(s => { for (const [x, y] of [[8, 52], [14, 56], [50, 55], [56, 51]]) { s.fix(x, y - 3, '#4a3018'); s.fix(x - 1, y - 1, '#ffc0b0'); } }),
    glaze([[16, 34], [17, 33], [18, 33], [19, 32], [20, 32], [21, 31], [22, 31], [23, 31], [24, 31], [12, 38], [13, 37], [44, 40], [45, 40], [17, 45]], '#f8d488')),

  /* roast boar: a rolled joint tied with string, scored crackling on top, the cut end showing its rings, sage and an apple */
  roast_boar: () => layers(board(4, 46, 50, 10, '#9a6a3a', 1),
    s => { const m = rp('#9a5a32'); s.rect(14, 33, 34, 15, m); s.ell(47, 40.5, 4, 7.5, m); },
    s => { const c = rp('#e0b060'); s.rect(14, 31, 34, 5, c); s.ell(47, 33, 4, 2.6, c); marks(s, c, [[16, 31, 18, 35], [21, 31, 23, 35], [26, 31, 28, 35], [31, 31, 33, 35], [36, 31, 38, 35], [41, 31, 43, 35]], 1); },
    s => { const t = rp('#eee2c4'); for (const x of [20, 30, 40]) s.line(x, 30, x, 48, t); },
    s => { const rind = rp('#c88a40'), face = rp('#d8907a'), ring = rp('#a85a48'); s.ell(14, 40, 6, 9, rind, { flat: true }); s.ell(14, 40.5, 4.6, 7.4, face, { flat: true }); s.ell(14, 41, 2.6, 4.4, ring, { flat: true }); s.ell(14, 41, 1, 2, face, { flat: true }); },
    sprig(50, 44, 58, 40, '#7a9a6a', 2.1),
    s => { s.ell(56, 51, 4, 3.6, rp('#9ac040')); },
    glaze([[16, 31], [17, 31], [22, 31], [27, 31], [32, 31], [37, 31], [42, 31], [12, 33], [11, 35]], '#fff0b8'),
    loose(s => { px(s, [[55, 47], [56, 47]], '#5a3a1a'); px(s, [[54, 49]], '#e8f8a0'); })),

  /* mutton chop: two chops, their long bones frenched clean, a rim of fat, grill bars, mint */
  mutton_chop: () => layers(plate(32, 50, 29, 10),
    s => { s.ell(46, 55, 4, 2, rp('#5aa040'), { flat: true }); },
    bone(26, 44, 44, 29, 3), bone(18, 48, 38, 36, 3),
    ...[[22, 43], [16, 49]].map(([x, y]) => s => { const fat = rp('#e8d8a8'), m = rp('#8a4a2a'); s.ell(x, y, 9, 6, fat); s.ell(x + 1, y + .5, 7, 4.6, m);
      marks(s, m, [[x - 5, y - 3, x + 1, y + 5], [x - 1, y - 4, x + 5, y + 4], [x + 3, y - 4, x + 8, y + 2]], 0); }),
    sprig(48, 50, 58, 45, '#4e9a40', 2)),

  /* venison steak: a thick dark medallion and one sliced to show its pink middle, redcurrant sauce and berries */
  venison_steak: () => layers(plate(32, 50, 29, 10, '#a8b0b8'),
    s => { s.ell(30, 53, 18, 3.6, rp('#9a1a30'), { flat: true }); },
    s => { const m = rp('#5a2a22'), top = rp('#6a3226'); s.rect(10, 41, 22, 7, m); s.ell(21, 48, 11, 4, m); s.ell(21, 41, 11, 4.6, top); speck(s, top, 10, 36, 32, 46, 7, 1, 4); },
    s => { const m = rp('#5a2a22'), pink = rp('#d86a6a'), rose = rp('#b83a44'); s.poly([[34, 38], [46, 37], [48, 47], [36, 49]], m); s.poly([[35, 39], [45, 38], [47, 46], [37, 48]], rose); s.poly([[37, 41], [44, 40], [45, 45], [38, 46]], pink); },
    s => { const b = rp('#d8203a'); for (const [x, y] of [[48, 52], [51, 54], [46, 55], [53, 51], [12, 54]]) s.ell(x, y, 1.6, 1.6, b); },
    sprig(50, 46, 58, 42, '#4e8a3a', 1.6),
    loose(s => { px(s, [[13, 39], [14, 39], [15, 38], [16, 38], [17, 38]], '#9a5a48'); px(s, [[47, 51], [50, 53], [45, 54], [52, 50], [11, 53]], '#ffb0b8'); })),

  /* beef steak: a T-bone on a board, the bone's T in the middle, a fat cap, crossed grill bars, a pat of herb butter */
  beef_steak: () => layers(board(4, 44, 50, 12, '#b07e48', 1),
    s => { const fat = rp('#ece0c0'), m = rp('#6a3424'); s.ell(29, 44, 19, 9, fat); s.ell(30, 45, 17, 7.6, m);
      marks(s, m, [[16, 40, 26, 51], [22, 38, 32, 51], [28, 37, 38, 50], [34, 37, 43, 48], [14, 45, 30, 38], [18, 50, 40, 39], [26, 52, 45, 43]], 0); },
    s => { const b = rp('#f2ead6'); s.rect(26, 38, 3, 14, b); s.rect(20, 38, 15, 3, b); },
    s => { s.rect(36, 39, 6, 4, rp('#f8dc6a')); },
    loose(s => { px(s, [[37, 39], [38, 39], [39, 40], [40, 40]], '#5a9a3a'); px(s, [[36, 38]], '#fff8d0'); }),
    sprig(50, 51, 60, 47, '#4e8a3a', 1.6)),

  /* bear steak: a thick slab, almost black with char, on a slate, grill bars, wild mushrooms and coarse salt */
  bear_steak: () => layers(slate(4, 42, 54, 12),
    s => { const side = rp('#3a1a18'), top = rp('#4a2420'); s.rect(10, 42, 34, 6, side); s.poly([[12, 34], [44, 33], [45, 42], [10, 43]], top);
      marks(s, top, [[14, 35, 20, 42], [21, 34, 27, 42], [28, 34, 34, 42], [35, 34, 41, 42]], 0, 2); marks(s, side, [[12, 44, 42, 44]], 3); },
    s => { const cap = rp('#8a6a4a'), stem = rp('#e0d0b0'); for (const [x, y] of [[50, 44], [54, 49]]) { s.rect(x - 1, y, 3, 4, stem); s.ell(x, y, 4, 2.6, cap); } },
    loose(s => { px(s, [[15, 50], [22, 51], [33, 51], [40, 50], [27, 50], [13, 52]], '#f4f4f0'); px(s, [[13, 35], [14, 35], [15, 34]], '#8a4a3a'); })),

  /* ================= travel meals (Cooking → Travel meals) ================= */
  /* the watchman's supper: a smoked herring, a heel of bread and cress on a pewter plate */
  watchman_supper: () => layers(plate(32, 50, 29, 10, '#b8c4c6'),
    s => { const g = rp('#7bac4d'); for (const [x, y] of [[44, 50], [48, 47], [50, 52], [45, 54]]) s.ell(x, y, 2.6, 2, g); },
    s => { const f = rp('#b4703a'), belly = rp('#e0b070'); s.ell(24, 47, 15, 4.4, f); s.ell(25, 49, 11, 2, belly, { flat: true }); s.poly([[8, 47], [3, 42], [4, 52]], f); s.poly([[38, 45], [42, 46], [40, 48]], f);
      marks(s, f, [[14, 44, 34, 44]], 3); },
    s => { const b = rp('#edba57'), crumb = rp('#f8e8c0'); s.ell(42, 38, 9, 6.6, b); s.ell(36, 39, 3.6, 5, crumb, { flat: true }); },
    loose(s => { px(s, [[37, 46], [36, 46]], '#2a1a12'); px(s, [[36, 45]], WHITE); px(s, [[40, 34], [44, 33], [47, 36]], '#c8862a'); px(s, [[18, 45], [22, 45], [26, 45], [30, 45]], '#8a4a20'); })),

  /* the angler's lunch: a doorstep sandwich, lettuce, sardine tails and relish, on its paper, tied with string */
  trail_lunch: () => layers(s => { const p = rp('#d8c8a0'); s.poly([[2, 50], [40, 44], [62, 50], [26, 60]], p); marks(s, p, [[6, 51, 30, 57]], 1); },
    s => { const b = rp('#e5b35a'), cr = rp('#b8782e'); s.poly([[8, 46], [30, 31], [48, 40], [30, 55]], cr); s.poly([[10, 44], [30, 32], [46, 40], [30, 52]], b); },
    s => { const g = rp('#73984b'); for (let x = 8; x <= 48; x += 4) s.ell(x, 51 - Math.abs(x - 30) * .45 + 3, 2.6, 1.6, g); },
    s => { const f = rp('#9ab0c0'); s.poly([[48, 45], [55, 42], [54, 48]], f); s.poly([[6, 50], [1, 47], [2, 53]], f); },
    s => { const r = rp('#bc7051'); s.line(12, 52, 30, 57, r); s.line(30, 57, 46, 50, r); },
    s => { const b = rp('#e5b35a'), cr = rp('#b8782e'); s.poly([[12, 44], [30, 34], [44, 40], [28, 49]], cr); s.poly([[14, 43], [30, 35], [42, 40], [28, 47]], b); speck(s, b, 14, 35, 42, 47, 8, 4, 7); },
    s => { const t = rp('#e8dcc0'); s.line(18, 40, 38, 50, t); s.line(36, 37, 22, 52, t); },
    loose(s => px(s, [[29, 42], [30, 42], [29, 43], [30, 43]], '#a8784a'))),

  /* ================= hunting lures (Cooking → Lures) ================= */
  /* grain mash: soaked crumbs in a turned wooden bowl, a spoon standing in it, grains spilled */
  grain_mash: () => layers(s => { const sp = rp('#c49158'); s.line(36, 46, 50, 20, sp); s.line(37, 46, 51, 20, sp); s.ell(51, 19, 3, 2.4, sp); },
    bowl(30, 44, 20, 6, '#8a6a44', '#d8b46a'),
    loose(s => { for (let x = 12; x <= 48; x += 3) s.fix(x, 51 + Math.round(Math.sin(x) * .5), '#6a4a2a'); px(s, [[22, 42], [26, 43], [30, 41], [34, 43], [24, 45], [28, 45], [38, 44], [19, 44], [32, 46]], '#f0d890'); px(s, [[25, 44], [31, 44], [36, 42]], '#b8904a'); }),
    loose(s => { for (const [x, y] of [[8, 58], [12, 60], [15, 57], [52, 59], [56, 57], [47, 61]]) { s.fix(x, y, '#e8c878'); s.fix(x + 1, y, '#b8904a'); } })),

  /* root mash: a terracotta crock heaped with mashed potato, curls of peel on top and one potato beside it */
  root_mash: () => layers(crock(28, 36, 15, 20, '#b8603a', '#c8a07a'),
    s => { const m = rp('#d0ae84'); s.ell(28, 34, 11, 5, m); s.ell(26, 30, 6, 3.6, m); },
    s => { const pe = rp('#9a6a3a'); for (const d of [0, 1]) { s.line(22 + d, 30, 19 + d, 24, pe); s.line(19, 24 + d, 23, 21 + d, pe); s.line(31 + d, 29, 34 + d, 23, pe); s.line(34, 23 + d, 38, 25 + d, pe); } },
    s => { s.ell(50, 54, 7, 5, rp('#c99a5a')); },
    loose(s => { px(s, [[48, 52], [52, 55], [46, 55]], '#8a6a3a'); px(s, [[24, 32], [30, 33], [26, 35]], '#f0dcbc'); s.line(16, 44, 40, 44, null, '#8a4020'); px(s, [[18, 48], [22, 50], [34, 49]], '#e08050'); })),

  /* berry mash: strawberries crushed in a stone mortar, the pestle leaning in, juice run down the side */
  berry_mash: () => layers(s => { const p = rp('#b8b0a0'); s.line(36, 44, 50, 20, p); s.line(37, 44, 51, 20, p); s.line(38, 44, 52, 20, p); s.ell(51, 19, 3.6, 3, p); },
    s => { const m = rp('#c8c0b0'); s.rect(16, 54, 28, 4, rp('#a8a090')); inEll(30, 42, 18, 15, (x, y, nx, ny) => { if (y >= 42) s.tone(x, y, m, A.sphere(nx, ny)); }); inEll(30, 42, 18, 5, (x, y, nx, ny) => s.tone(x, y, m, ny < -.3 ? 3 : 2)); },
    s => { const j = rp('#c8405a'); inEll(30, 42.4, 15, 3.4, (x, y, nx, ny) => s.tone(x, y, j, ny < -.4 ? 1 : 2)); },
    s => { const b = rp('#d8304a'); for (const [x, y] of [[22, 38], [29, 37], [36, 39]]) s.ell(x, y, 4, 3.6, b); },
    s => { const j = rp('#a82a40'); s.line(13, 44, 13, 50, j); s.line(14, 44, 14, 48, j); },
    loose(s => { for (const [x, y] of [[22, 38], [29, 37], [36, 39]]) { px(s, [[x - 1, y - 4], [x, y - 4], [x + 1, y - 4], [x, y - 5]], '#4e9a40'); px(s, [[x - 2, y], [x + 1, y + 1], [x - 1, y + 2]], '#f8e080'); } px(s, [[20, 36], [27, 35]], '#ffd0d8'); })),

  /* clover cake: a cake of pressed green leaves, clover leaves and a flower head on top, on a scrap of cloth */
  clover_cake: () => layers(s => { s.poly([[4, 52], [40, 46], [60, 52], [24, 60]], rp('#c8b890')); },
    s => { const side = rp('#5a8040'), top = rp('#8ab868'); s.rect(12, 41, 41, 7, side); s.ell(32, 47, 20, 4, side); s.ell(32, 41, 20, 6, top); speck(s, top, 12, 35, 52, 47, 17, 1, 9); marks(s, side, [[13, 44, 51, 44], [13, 47, 51, 47]], 1); },
    s => { const l = rp('#3e7e30'); for (const [cx, cy] of [[21, 40], [41, 39]]) { s.ell(cx - 3, cy, 3, 2.6, l); s.ell(cx + 3, cy, 3, 2.6, l); s.ell(cx, cy - 3.4, 3, 2.6, l); } },
    s => { s.ell(31, 35, 3, 3.4, rp('#f0c8d8')); },
    loose(s => { px(s, [[18, 40], [24, 40], [21, 36], [38, 39], [44, 39], [41, 35]], '#c8e8b0'); px(s, [[21, 41], [21, 42], [41, 40], [41, 41]], '#2a5a20'); px(s, [[30, 33], [32, 34], [30, 36]], '#ffffff'); px(s, [[31, 39], [31, 40]], '#4a7a30'); px(s, [[20, 38], [36, 37], [24, 38]], '#c8e8a0'); })),

  /* salt lick: a faceted white block, a rope through it to hang by, one face licked hollow */
  salt_lick: () => layers(s => { const r = rp('#a8784a'); s.line(31, 6, 25, 20, r); s.line(32, 6, 26, 20, r); s.line(33, 6, 39, 20, r); s.line(34, 6, 40, 20, r); s.ell(32, 6, 2.4, 2, r); },
    s => { const a = rp('#e4ecf0'), b = rp('#c4d0d8'), c = rp('#f4f8fa'); s.poly([[12, 30], [34, 22], [54, 30], [32, 38]], c); s.poly([[12, 30], [32, 38], [32, 58], [12, 50]], a); s.poly([[32, 38], [54, 30], [54, 50], [32, 58]], b);
      inEll(22, 44, 6, 5, (x, y, nx, ny) => s.tone(x, y, a, ny < 0 ? 1 : 2)); },
    s => { s.rect(30, 26, 4, 4, rp('#a8784a')); },
    loose(s => { px(s, [[20, 33], [21, 34], [16, 40], [44, 36], [48, 44], [40, 50], [26, 52], [34, 26]], '#ffffff'); px(s, [[22, 40], [23, 40], [24, 41]], '#9aacb8'); for (const [x, y] of [[8, 58], [10, 60], [56, 58], [59, 60], [52, 61]]) s.fix(x, y, '#dce6ec'); })),

  /* carrion bait: a hunk of meat gone over, hung on an iron hook from a chain, flies round it */
  carrion_bait: () => layers(s => { const ch = rp('#8a929c'); for (let y = 4, k = 0; y <= 20; y += 4, k++) { if (k % 2) s.rect(32, y, 2, 4, ch); else { s.rect(31, y, 4, 5, ch); s.erase(32, y + 1); s.erase(33, y + 1); s.erase(32, y + 2); s.erase(33, y + 2); s.erase(32, y + 3); s.erase(33, y + 3); } } },
    s => { const m = rp('#8a4a3a'), g = rp('#6a6a3a'); s.ell(31, 44, 14, 13, m); s.ell(24, 50, 7, 6, m); s.ell(38, 47, 5, 5, g); speck(s, m, 17, 31, 45, 57, 7, 1, 13); speck(s, m, 17, 31, 45, 57, 11, 3, 17); },
    s => { const b = rp('#efe4cc'); s.ell(31, 56, 4, 3, b); s.ell(28, 57, 2.4, 2.4, b); s.ell(34, 57, 2.4, 2.4, b); },
    s => { const h = rp('#9aa0a8'); s.line(32, 22, 32, 34, h); s.line(33, 22, 33, 34, h); s.line(32, 34, 28, 37, h); s.line(28, 37, 26, 34, h); },
    loose(s => { s.fix(26, 33, '#d8dce0'); for (const [x, y] of [[12, 30], [50, 26], [46, 36], [16, 54], [53, 50]]) { s.fix(x, y, '#1a1a1a'); s.fix(x + 1, y, '#1a1a1a'); s.fix(x, y - 1, '#c8e0f0'); s.fix(x + 1, y - 1, '#c8e0f0'); }
      for (const [x, y] of [[10, 28], [9, 29], [52, 24], [54, 25]]) s.fix(x, y, '#5a5a50'); px(s, [[22, 38], [26, 36], [36, 52]], '#c87a6a'); px(s, [[38, 44], [40, 48]], '#8a9a40'); })),

  /* fish-oil bait: a stoppered stoneware flask with its label, oil run down from the lip, a herring laid beside it */
  fishoil_bait: () => layers(s => { const j = rp('#8aa0a8', { gl: .85 }); s.ell(28, 44, 14, 13, j); s.rect(23, 24, 10, 10, j); s.ell(28, 24, 6.4, 2.4, j); },
    s => { const c = rp('#8a6a44'); s.rect(24, 18, 8, 6, c); s.ell(28, 18, 4, 1.6, c); },
    s => { s.rect(19, 40, 18, 9, rp('#e8dcc0')); s.line(23, 34, 23, 40, rp('#a8784a')); },
    s => { const f = rp('#7a8a9a'), b = rp('#d8dcd8'); s.ell(50, 54, 10, 3.6, f); s.ell(50, 56, 7, 1.6, b, { flat: true }); s.poly([[40, 54], [35, 50], [35, 58]], f); },
    loose(s => { s.line(33, 26, 34, 34, null, '#e8c858'); s.line(34, 34, 35, 38, null, '#d8b848'); s.fix(35, 39, '#c8a838'); px(s, [[19, 36], [18, 38], [18, 39], [19, 35]], '#ffffff'); px(s, [[57, 53]], '#1a1a1a'); px(s, [[57, 52]], WHITE);
      for (const [x, y] of [[24, 43], [27, 44], [30, 43], [33, 44]]) { s.fix(x, y, '#5a6a7a'); s.fix(x + 1, y, '#5a6a7a'); } s.line(22, 46, 34, 46, null, '#a89878'); })),

  /* honey cake: a round wheat cake glazed with honey that runs down its sides, a dipper resting on it */
  honey_cake: () => layers(s => { const c = rp('#c8883a'); s.rect(12, 38, 40, 12, c); s.ell(32, 50, 20, 6, c); },
    s => { const h = rp('#e8a830', { gl: .9 }); s.ell(32, 38, 20, 6, h); for (const [x, l] of [[15, 5], [21, 8], [28, 4], [37, 9], [44, 5], [49, 7]]) { s.rect(x, 40, 2, l, h); s.ell(x + .5, 40 + l, 1.4, 1.4, h); } },
    s => { s.line(36, 34, 56, 22, rp('#a8784a')); s.line(36, 35, 56, 23, rp('#a8784a')); },
    s => { s.ell(56, 21, 3.4, 3.6, rp('#c49158')); },
    loose(s => { px(s, [[22, 35], [23, 35], [24, 35], [25, 34], [20, 36]], '#fff0a0'); for (const x of [18, 26, 34, 42]) s.fix(x, 53, '#8a5a2a'); s.line(54, 19, 58, 19, null, '#8a6a3a'); s.line(54, 22, 58, 22, null, '#8a6a3a'); })),

  /* ================= capture bait (Cooking → Bait) ================= */
  /* seed cake: two flat cakes stacked, studded with seeds, more spilled round them */
  seed_cake: () => layers(s => { const c = rp('#c8a868'), b = rp('#a87a3a'); s.rect(10, 48, 36, 4, b); s.ell(28, 52, 18, 5, b); s.ell(28, 48, 18, 5, c); },
    s => { const c = rp('#d8b878'), b = rp('#b0823e'); s.rect(18, 37, 34, 5, b); s.ell(35, 42, 17, 5, b); s.ell(35, 37, 17, 5, c); },
    loose(s => { for (const [x, y] of [[24, 36], [29, 35], [34, 37], [39, 35], [44, 37], [27, 38], [37, 39], [46, 35], [32, 33], [21, 37], [41, 38], [36, 34], [26, 34], [48, 37], [31, 38], [42, 33], [12, 47], [16, 50], [44, 48], [40, 47], [6, 58], [9, 60], [50, 57], [54, 59], [58, 56]]) { s.fix(x, y, '#5a4a2a'); s.fix(x + 1, y, '#8a7a4a'); }
      px(s, [[24, 33], [25, 33], [26, 33]], '#f0dca0'); })),

  /* scent bait: a burlap bundle of rabbit and onion tied at the neck, onion tops out of it, a cut onion and the smell */
  scent_bait: () => layers(s => { const g = rp('#6a9a3a'); s.line(29, 30, 24, 12, g); s.line(30, 30, 25, 12, g); s.line(32, 30, 36, 10, g); s.line(33, 30, 37, 10, g); s.line(31, 30, 31, 14, g); },
    s => { const m = rp('#9a6a3a'); s.ell(31, 46, 15, 12, m); s.ell(31, 33, 6, 4, m); speck(s, m, 16, 30, 46, 58, 5, 1, 21); speck(s, m, 16, 30, 46, 58, 7, 3, 23); },
    s => { const t = rp('#d8c088'); s.rect(25, 34, 13, 3, t); s.line(37, 36, 41, 42, t); s.line(36, 36, 37, 43, t); },
    s => { const o = rp('#e8d8c8'), sk = rp('#c89060'); s.ell(52, 54, 6, 5, sk); s.ell(52, 54, 4.6, 3.6, o, { flat: true }); },
    loose(s => { s.ell(52, 54, 2.4, 1.8, rp('#c8b8a8'), { flat: true }); s.fix(52, 54, '#f8f0e8'); for (let i = 0; i < 3; i++) wisp(s, 8 + i * 4, 42 - i, 8, i, '#b8d890', '#98b870'); px(s, [[24, 12], [36, 10], [31, 14]], '#a8d86a'); })),

  /* honey bait: a slab of honeycomb, cells capped and open, honey dripping, a bead of tallow at its foot */
  honey_bait: () => layers(s => { const c = rp('#e0a83a', { gl: .82 }); s.poly([[10, 30], [30, 22], [54, 28], [54, 50], [34, 58], [10, 52]], c);
      for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) { const x = Math.round(14 + q * 7 + (r % 2) * 3.5), y = Math.round(30 + r * 4.4); if (x > 51) continue; s.tone(x, y, c, 0); s.tone(x + 1, y, c, 0); s.tone(x + 2, y, c, 1); s.tone(x, y + 1, c, 1); s.tone(x + 1, y + 1, c, 3); s.tone(x + 2, y + 1, c, 2); s.tone(x, y - 1, c, 4); } },
    s => { const h = rp('#f0b840', { gl: .9 }); s.rect(50, 46, 2, 8, h); s.ell(50.5, 55, 1.6, 2, h); s.rect(20, 51, 2, 6, h); s.ell(20.5, 58, 1.4, 1.6, h); },
    s => { s.ell(42, 58, 5, 2.6, rp('#efe2b0')); },
    loose(s => px(s, [[12, 31], [13, 31], [14, 30], [30, 23], [49, 46], [19, 51]], '#fff6c0'))),

  /* smoked bait: a block of smoked venison tied in twine with a gold leaf under the knot, on a maple plank, smoke rising */
  smoked_lure: () => layers(board(8, 48, 46, 8, '#c4904e', -1),
    s => { const m = rp('#8a5a4a'), crust = rp('#5a3428'); s.rect(16, 38, 32, 10, crust); s.poly([[18, 32], [48, 31], [48, 38], [16, 38]], m); speck(s, m, 16, 31, 48, 38, 6, 1, 27); speck(s, crust, 16, 38, 48, 48, 5, 1, 29); },
    s => { const t = rp('#d8c088'); s.line(24, 31, 24, 48, t); s.line(40, 31, 40, 48, t); s.line(16, 41, 48, 41, t); },
    s => { s.poly([[30, 34], [34, 28], [38, 34], [34, 38]], rp('#e8b830', { gl: .8 })); s.line(34, 30, 34, 38, rp('#a87818')); },
    loose(s => { for (let i = 0; i < 3; i++) wisp(s, 22 + i * 8, 28, 12, i * 2, '#b8b0a8', '#9a948c'); px(s, [[19, 33], [20, 32], [21, 32]], '#c88a6a'); })),

  /* moonlit bait: a glass charm on a cord, a crescent moon caught inside it, stars about, a hook below */
  moonlit_lure: () => layers(s => { s.line(32, 4, 32, 22, rp('#e8e0ff')); },
    s => { s.ell(32, 40, 15, 15, rp('#a8c0f0', { gl: .9 })); },
    s => { const n = rp('#1e2240'); inEll(36, 37, 11, 12, (x, y, nx, ny) => { const dx = x + .5 - 32, dy = y + .5 - 40; if (dx * dx + dy * dy < 13 * 13) s.tone(x, y, n, ny < -.5 ? 3 : 2); }); },
    s => { const b = rp('#d8b050'); s.rect(28, 22, 9, 4, b); s.ell(32, 21, 2.4, 2, b); },
    s => { const h = rp('#c8d0e0'); s.line(32, 55, 32, 60, h); s.line(32, 60, 36, 61, h); s.line(36, 61, 38, 58, h); },
    loose(s => { px(s, [[38, 33], [44, 38], [40, 45], [36, 40]], '#fff6c0'); px(s, [[22, 32], [23, 31], [21, 33], [24, 36], [23, 38]], '#ffffff');
      for (const [x, y] of [[10, 22], [54, 18], [52, 50], [12, 48]]) { s.fix(x, y, '#fff6a0'); s.fix(x - 1, y, '#e8d0ff'); s.fix(x + 1, y, '#e8d0ff'); s.fix(x, y - 1, '#e8d0ff'); s.fix(x, y + 1, '#e8d0ff'); } })),

  /* ================= fishing bait (Cooking → Fishing bait; reed bait from Herbalism) ================= */
  /* reed bait: a woven reed basket heaped with bait balls, a reed stalk standing out of it */
  reed_bait: () => layers(s => { const r = rp('#6a8a3a'); s.line(46, 38, 58, 8, r); s.line(47, 38, 59, 8, r); s.ell(59, 9, 1.6, 4, rp('#8a6a3a')); },
    s => { const b = rp('#9a6a3a'); for (const [x, y] of [[20, 36], [27, 34], [34, 35], [41, 37], [24, 40], [31, 39], [38, 40], [30, 31]]) s.ell(x, y, 4, 3.6, b); },
    s => { const w = rp('#8aa45a'); s.poly([[8, 40], [56, 40], [50, 58], [14, 58]], w); for (let y = 43; y <= 56; y += 4) marks(s, w, [[8, y, 56, y]], 1); for (let x = 12; x <= 52; x += 5) marks(s, w, [[x, 41, x + (x < 32 ? 1 : -1), 57]], 3); },
    s => { s.rect(7, 38, 50, 3, rp('#c8b878')); },
    loose(s => px(s, [[18, 33], [25, 31], [32, 32], [39, 34], [29, 28]], '#c89a5a'))),

  /* cut bait: a minnow chopped into chunks on a little board, silver skin over pink flesh, the head and tail too, the knife */
  cut_bait: () => layers(board(6, 46, 44, 9, '#b8885a', 1),
    s => { const k = rp('#cdd5dc', { gl: .75 }), h = rp('#6a4428'); s.poly([[30, 42], [52, 34], [54, 36], [32, 44]], k); s.rect(52, 32, 8, 3, h); },
    ...[[14, 44], [21, 46], [28, 44], [35, 47]].map(([x, y]) => s => { const fl = rp('#d8806a'), sk = rp('#b8c4cc', { gl: .8 }); s.ell(x, y, 3.4, 3, fl); s.ell(x, y - 2, 3, 1.6, sk); }),
    s => { const sk = rp('#b8c4cc', { gl: .8 }); s.ell(43, 48, 4, 3, sk); s.poly([[8, 50], [12, 46], [12, 54]], sk); },
    loose(s => { s.fix(44, 47, '#1a1a1a'); s.fix(45, 47, '#ffffff'); for (const [x, y] of [[14, 44], [21, 46], [28, 44], [35, 47]]) { s.fix(x, y + 1, '#f0d8c8'); s.fix(x - 1, y, '#f0b0a0'); } px(s, [[34, 41], [36, 40], [38, 39]], '#ffffff'); })),

  /* bread paste: a ball of worked dough with a thumb print, small balls rolled for the hook, a crust beside */
  bread_paste: () => layers(s => { s.ell(48, 50, 10, 6, rp('#c8884a')); s.ell(48, 49, 7.6, 4.2, rp('#f0dcb0')); },
    s => { s.ell(26, 44, 13, 11, rp('#e8d6a0')); },
    s => { const d = rp('#e8d6a0'); for (const [x, y] of [[10, 56], [17, 58], [38, 58]]) s.ell(x, y, 3, 2.6, d); },
    loose(s => { const d = rp('#e8d6a0'); inEll(29, 43, 3.4, 2.6, (x, y, nx, ny) => s.fix(x, y, ny < 0 ? d.lo : d.base)); px(s, [[19, 37], [20, 36], [21, 36], [18, 38]], '#fff8e0'); px(s, [[22, 48], [32, 50], [18, 46]], '#c8b080'); px(s, [[45, 48], [50, 50], [47, 51]], '#d8b880'); }))
};
/* registered whatever loads later: cut bait, bread paste and reed bait are defined by files after this one */
for (const id of Object.keys(ART)) A.ITEM_BIG[id] = ART[id];
A.ITEM_BIG_ROASTS = Object.keys(ART);
})();
