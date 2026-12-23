/* Idlewick pixel art: misc on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"); see js/pixel_items_big.js.
   The second half of the rare finds: the golden hunting trophies (each animal's own head mounted on an oak shield with a
   brass plate), the golden crops, the pearl-bright voyage finds, the survey fossils in their own town's stone, the
   heirlooms of the ancient tree and the deep shaft, the fence's stolen goods, and every skill's legend drawn as the
   thing it is named for, cast in the legends' moon-silver with opal fire (the colour of their 16 x 16 sprites in
   js/depth.js). Light from the top left, five-step ramps, sphere-lit round forms, each part drawn and outlined on its
   own layer in its material's darkest colour, loose details (glints, sparks, eyes) last without an outline. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG) return;
const { Spr, ramp, mix } = A;
const N = 64, C = 32.5, rp = (c, o) => ramp(c, o);

/* ---------- the drawing kit ---------- */
/* each layer drawn and outlined on its own, later ones on top; { f, outline: false } for loose details */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls.flat()) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const loose = f => ({ f, outline: false });
const px = (s, pts, c) => { for (const [x, y] of pts) s.fix(x, y, c); };
const inEll = (cx, cy, rx, ry, f) => { for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
  const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny <= 1) f(x, y, nx, ny); } };
/* a sphere-lit ellipse in continuous coordinates (centre cx, cy), so mirrored pairs stay exact */
const ball = (s, cx, cy, rx, ry, r, squash = 1) => inEll(cx, cy, rx, ry, (x, y, nx, ny) => s.tone(x, y, r, A.sphere(nx * .95, ny * .95 * squash)));
const hash = (x, y, k = 1) => (((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) >>> 0);
/* a fixed scatter of one step of ramp r over what is drawn in r */
const speck = (s, r, every, lv, seed = 1) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (hash(x, y, seed) % every) continue; const p = s.at(x, y); if (p && p.r === r && !p.fix) s.tone(x, y, r, lv); } };
/* recolour every pixel of ramp r in this layer that passes test to step lv */
const paint = (s, r, test, lv) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = s.at(x, y); if (p && p.r === r && !p.fix && test(x, y)) s.tone(x, y, r, lv); } };
/* a tube along points [x, y, width]: discs laid along the path (edge-lit as one shape); ridges every k steps */
const tube = (s, pts, r) => { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0, w0] = pts[i], [x1, y1, w1] = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = (w0 + (w1 - w0) * t) / 2; inEll(x, y, Math.max(.55, w), Math.max(.55, w), (X, Y) => s.dot(X, Y, r)); } } };
const ridges = (s, pts, r, every = 3, lv = 1) => { let acc = 0; for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0, w0] = pts[i], [x1, y1, w1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L);
  for (let k = 0; k < n; k++, acc++) { if (acc % every) continue; const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = (w0 + (w1 - w0) * t) / 2, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (let j = -w + .6; j <= w - .6; j += .5) { const X = Math.floor(x + nx * j), Y = Math.floor(y + ny * j), p = s.at(X, Y); if (p && p.r === r) s.tone(X, Y, r, lv); } } } };
/* mirrored helpers: dx is the distance from the centre line (C = 32.5); side -1 left, 1 right */
const sides = f => { f(-1); f(1); };
const mp = (pts, sd) => pts.map(([dx, y, w]) => w == null ? [C + sd * dx, y] : [C + sd * dx, y, w]);
/* a four-point sparkle on empty pixels */
const twinkle = (s, x, y, arm = 1, c = '#fffbe8', c2 = '#ffe9a0') => { const put = (X, Y, col) => { if (!s.at(X, Y)) s.fix(X, Y, col); };
  put(x, y, c); for (let k = 1; k <= arm; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a * k, y + b * k, k === arm ? c2 : c); };

/* ---------- materials ---------- */
const GOLD = rp('#e2a92a', { hi: .42, gl: .74 }), PALE = rp('#efc858', { hi: .45, gl: .8 }), HORN = rp('#f4dc8c', { hi: .5, gl: .85 }), DEEP = rp('#c28a1c', { hi: .4, gl: .7 }),
  WHITEGOLD = rp('#e8d8a8', { hi: .5, gl: .85 }), OAK = rp('#7a4a2a'), OAK2 = rp('#8e5a34'), BRASS = rp('#c8a040', { gl: .8 });
const EYE = '#2a1408', GLINT = '#fff8dc';

/* ================= hunting trophies: a golden head on an oak shield ================= */
/* the plaque: an oak heater shield with a bevelled inner panel, grain and a brass name plate */
const plaque = (wide = 0) => [
  s => { s.poly([[13 - wide, 33], [16 - wide, 30], [49 + wide, 30], [52 + wide, 33], [52 + wide, 46], [32.5, 62], [13 - wide, 46]], OAK); speck(s, OAK, 7, 1, 4); },
  s => { s.poly([[17 - wide, 34], [48 + wide, 34], [48 + wide, 45], [32.5, 58], [17 - wide, 45]], OAK2);
    for (const y of [37, 41, 45, 49]) for (let x = 0; x < N; x++) if ((x + y * 3) % 9 < 5) { const p = s.at(x, y); if (p && p.r === OAK2) s.tone(x, y, OAK2, 1); } },
  s => { s.rect(27, 52, 12, 4, BRASS); },
  loose(s => { px(s, [[28, 53], [37, 53]], '#5a3a10'); for (let x = 30; x <= 35; x++) s.fix(x, 54, x % 2 ? '#8a6a20' : '#a8862a'); })
];
/* eyes (2 x 2, a glint top left), nostrils, a gold glint and two sparkles */
const eyes = (s, dx, y, o = {}) => sides(sd => { const x = sd < 0 ? 32 - dx - 1 : 32 + dx; px(s, [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], o.col || EYE); if (o.big) { px(s, [[x - 1, y], [x + 2, y], [x, y + 2], [x + 1, y + 2], [x - 1, y + 1], [x + 2, y + 1]], o.col || EYE); }
  s.fix(x, y, o.glint || GLINT); if (o.lid) { s.fix(x, y - 1, o.lid); s.fix(x + 1, y - 1, o.lid); } });
const nostrils = (s, dx, y, c = '#5a3608') => sides(sd => { const x = sd < 0 ? 32 - dx : 32 + dx; s.fix(x, y, c); s.fix(x + (sd < 0 ? -1 : 1), y + 1, c); });
const shine = (s, pts) => px(s, pts, '#fffbe0');
/* a neck rising from the shield into the head */
const neck = (w, top, r = GOLD, bot = 50) => s => { s.poly([[C - w, top], [C + w, top], [C + w + 2, bot], [C - w - 2, bot]], r); ball(s, C, bot, w + 2, 3.5, r); cyl(s, r); };
/* light a drawn upright form like a cylinder: lit down its left, shaded down its right */
const cyl = (s, r) => { for (let y = 0; y < N; y++) { let a = -1, b = -1; for (let x = 0; x < N; x++) { const p = s.at(x, y); if (p && p.r === r) { if (a < 0) a = x; b = x; } } if (a < 0 || b - a < 4) continue;
  for (let x = a + 1; x < b; x++) { const p = s.at(x, y); if (!p || p.r !== r || p.lv != null || p.fix) continue; const t = (x - a) / (b - a); if (t < .22) s.tone(x, y, r, 3); else if (t > .74) s.tone(x, y, r, 1); } } };
/* fur tufts along the bottom edge of a shape: short points hanging down */
const fringe = (s, r, x0, x1, y, len, step = 3) => { for (let x = x0; x <= x1; x += step) s.poly([[x, y], [x + step, y], [x + step / 2, y + len * (.7 + (hash(x, y, 3) % 4) / 10)]], r); };

/* front-view mammal: parts laid in order; o.back and o.front are extra layers (antlers, horns, tusks), o.face the loose face */
const mammal = o => layers(plaque(o.wide || 0), o.neck, o.back, o.ears, o.head, o.muzzle, o.front, loose(s => { if (o.face) o.face(s); }), loose(s => { for (const [x, y, a] of o.sparks || [[8, 10, 2], [56, 22, 1]]) twinkle(s, x, y, a); }));

/* ears: a leaf pointing out and up (deer), a pointed triangle (fox, lynx), a round knob (bear, beaver) */
const leafEars = (dx, y, len, h, tilt, r = GOLD) => s => sides(sd => { s.poly(mp([[dx - 1, y - h / 2], [dx + len * .6, y - h * .7 - tilt], [dx + len, y - tilt * 1.3], [dx + len * .55, y + h * .45 - tilt * .4], [dx - 1, y + h / 2]], sd), r); });
const innerLeaf = (dx, y, len, h, tilt, r) => s => sides(sd => { s.poly(mp([[dx + 1, y - h * .25], [dx + len * .6, y - h * .45 - tilt], [dx + len * .85, y - tilt * 1.2], [dx + len * .5, y + h * .2 - tilt * .4], [dx + 1, y + h * .25]], sd), r); });
const pointEars = (dx, y, w, h, lean, r = GOLD) => s => sides(sd => { s.poly(mp([[dx - w / 2, y], [dx + lean, y - h], [dx + w / 2 + 1, y + 1]], sd), r); });
const roundEars = (dx, y, rr, r = GOLD) => s => sides(sd => ball(s, C + sd * dx, y, rr, rr, r));
/* antlers: a beam with tines, all as tubes; paths are [dx, y, w], mirrored */
const antlers = (paths, r = HORN) => s => sides(sd => { for (const p of paths) tube(s, mp(p, sd), r); });
const horns = (paths, r = HORN, every = 3) => s => sides(sd => { for (const p of paths) { tube(s, mp(p, sd), r); ridges(s, mp(p, sd), r, every); } });
/* palmate antlers: a broad flat palm with points along its upper edge */
const palm = (pts, tines, r = HORN) => s => sides(sd => { s.poly(mp(pts, sd), r); for (const t of tines) tube(s, mp(t, sd), r); });

/* bird in profile, beak left: the bird's head and neck rising from the shield */
const bird = o => layers(plaque(0), o.back, s => { const b = o.body || GOLD; s.poly(o.neck, b); cyl(s, b); }, o.head, o.beak, o.front, loose(s => { if (o.face) o.face(s); }), loose(s => { for (const [x, y, a] of o.sparks || [[54, 10, 2], [10, 24, 1]]) twinkle(s, x, y, a); }));

const TROPHY = {
  /* wild boar: a broad bristly head, a flat round snout, small eyes, tusks curling up, a crest of bristles */
  boar: () => mammal({ neck: neck(13, 32, DEEP),
    ears: pointEars(10, 16, 7, 9, 3, DEEP),
    back: s => { for (let i = -4; i <= 4; i++) s.poly([[C + i * 2.2 - 1.6, 16], [C + i * 2.3, 8 + Math.abs(i) * 1.4], [C + i * 2.2 + 1.6, 16]], DEEP); },
    head: s => { ball(s, C, 26, 15, 13, GOLD); },
    muzzle: [s => { ball(s, C, 37, 9, 7, GOLD); }, s => { ball(s, C, 40, 6, 4.2, PALE, .7); }],
    front: s => sides(sd => { const p = mp([[5, 46, 2.6], [10, 46, 2.4], [14, 42, 1.8], [15, 37, 1]], sd); tube(s, p, HORN); }),
    face: s => { eyes(s, 7, 26); nostrils(s, 2, 40, '#6a3a08'); s.line(28, 46, 37, 46, null, '#6a3a08'); shine(s, [[22, 19], [23, 18], [24, 18]]); for (let x = 25; x <= 40; x += 3) s.fix(x, 31, GOLD.lo); } }),

  /* roe deer: a small fine head, big ears, short three-tined antlers, a dark nose and a pale chin */
  roe_deer: () => mammal({ neck: neck(8, 30),
    back: antlers([[[4, 16, 2.6], [5, 10, 2.2], [6, 4, 1.6], [7, 1, 1]], [[5, 11, 1.8], [9, 8, 1.2]], [[5.5, 7, 1.5], [3, 3, 1]]]),
    ears: [leafEars(6, 16, 13, 7, 3), innerLeaf(6, 16, 13, 7, 3, PALE)],
    head: s => { ball(s, C, 22, 9, 9, GOLD); s.poly([[C - 7, 24], [C + 7, 24], [C + 4.5, 38], [C - 4.5, 38]], GOLD); },
    muzzle: s => { ball(s, C, 38, 5, 4, PALE, .8); },
    face: s => { eyes(s, 5, 23); px(s, [[31, 39], [32, 39], [33, 39], [31, 40], [33, 40]], '#3a2208'); s.fix(32, 40, '#6a4010'); shine(s, [[27, 17], [28, 16]]); } }),

  /* wild sheep (mouflon): a narrow face and a pair of ridged horns curling round beside it */
  sheep: () => mammal({ neck: neck(9, 30, PALE),
    ears: leafEars(7, 22, 8, 4, 0),
    head: s => { ball(s, C, 22, 9, 9, GOLD); s.poly([[C - 7, 22], [C + 7, 22], [C + 5, 39], [C - 5, 39]], GOLD); },
    muzzle: s => { ball(s, C, 38, 5.5, 4.2, PALE, .8); },
    front: horns([[[5, 15, 6], [11, 11, 6], [17, 13, 5.5], [20, 19, 5], [19, 26, 4.2], [15, 29, 3.4], [12, 27, 2.6], [12, 23, 2]]], HORN, 2),
    face: s => { eyes(s, 5, 25, { lid: GOLD.lo }); nostrils(s, 2, 39); shine(s, [[27, 18], [28, 17]]); } }),

  /* red fox: tall pointed ears with pale insides, a narrow pointed snout, pale cheek ruffs */
  red_fox: () => mammal({ neck: neck(9, 32),
    ears: [pointEars(9, 18, 10, 15, 3), s => sides(sd => s.poly(mp([[8, 17], [11.5, 7], [13, 17]], sd), PALE))],
    head: s => { ball(s, C, 24, 13, 10, GOLD); },
    muzzle: [s => sides(sd => s.poly(mp([[4, 26], [15, 27], [11, 34], [4, 36]], sd), PALE)), s => { s.poly([[C - 5, 26], [C + 5, 26], [C + 2, 40], [C - 2, 40]], GOLD); }],
    face: s => { eyes(s, 6, 24, { col: '#3a1a04' }); px(s, [[31, 40], [32, 40], [33, 40], [32, 41]], '#2a1404'); shine(s, [[24, 17], [25, 16], [26, 16]]); } }),

  /* fallow deer: broad palmate antlers with points along their edge, pale dapples down the neck */
  fallow_deer: () => mammal({ neck: neck(8, 30),
    back: [antlers([[[4, 17, 2.6], [7, 12, 2.2], [10, 8, 2]], [[6, 13, 1.6], [3, 9, 1.2]]]), palm([[8, 10], [12, 4], [18, 2], [24, 3], [23, 8], [16, 12], [10, 12]], [[[13, 4, 1.4], [13, 0, 1]], [[17, 3, 1.4], [18, -1, 1]], [[21, 3, 1.4], [23, 0, 1]], [[23, 5, 1.4], [27, 3, 1]]])],
    ears: [leafEars(6, 18, 11, 6, 2), innerLeaf(6, 18, 11, 6, 2, PALE)],
    head: s => { ball(s, C, 23, 9, 8, GOLD); s.poly([[C - 7, 24], [C + 7, 24], [C + 4.5, 38], [C - 4.5, 38]], GOLD); },
    muzzle: s => { ball(s, C, 38, 5, 4, PALE, .8); },
    face: s => { eyes(s, 5, 24); nostrils(s, 2, 39, '#3a2208'); for (const [x, y] of [[24, 42], [27, 45], [38, 43], [41, 46], [33, 47], [22, 47]]) { s.fix(x, y, '#ffe8a0'); s.fix(x + 1, y, '#ffe8a0'); } shine(s, [[27, 18], [28, 17]]); } }),

  /* mountain goat: a long narrow face, short horns sweeping back, a long beard and a woolly crown */
  mountain_goat: () => mammal({ neck: neck(10, 32, WHITEGOLD),
    ears: leafEars(7, 18, 8, 4, 2, WHITEGOLD),
    back: horns([[[4, 14, 3.6], [6, 9, 3], [9, 5, 2.2], [12, 4, 1.4]]], DEEP, 2),
    head: s => { ball(s, C, 20, 8.5, 8, WHITEGOLD); s.poly([[C - 7, 20], [C + 7, 20], [C + 5, 37], [C - 5, 37]], WHITEGOLD); },
    muzzle: [s => { s.poly([[C - 5, 38], [C + 5, 38], [C + 3, 52], [C, 56], [C - 3, 52]], PALE); for (let y = 41; y < 54; y += 3) s.tone(C - 1, y, PALE, 1); }, s => { ball(s, C, 36, 5, 3.6, WHITEGOLD, .8); }],
    face: s => { eyes(s, 5, 22, { lid: WHITEGOLD.lo }); nostrils(s, 2, 37); px(s, [[28, 14], [30, 13], [34, 13], [36, 14]], WHITEGOLD.lo); shine(s, [[27, 16], [28, 15]]); } }),

  /* beaver: a round head, little round ears, whiskers and two big front teeth */
  beaver: () => mammal({ neck: neck(12, 34, DEEP),
    ears: roundEars(13, 20, 3.4, DEEP),
    head: s => { ball(s, C, 29, 15, 13, GOLD); },
    muzzle: [s => sides(sd => ball(s, C + sd * 4.5, 36, 6, 4.5, PALE)), s => { s.rect(30, 40, 5, 6, HORN); }],
    face: s => { eyes(s, 7, 27); px(s, [[30, 33], [31, 33], [32, 33], [33, 33], [34, 33], [31, 34], [32, 34], [33, 34]], '#3a2208'); s.fix(31, 33, '#7a5020'); s.line(32, 40, 32, 45, null, '#b89a50');
      for (const sd of [-1, 1]) for (const [a, b] of [[8, 34], [10, 37], [9, 40]]) s.line(32 + sd * 9, 36, 32 + sd * (9 + a), b, null, '#fff0c0'); shine(s, [[22, 21], [23, 20], [24, 20]]); } }),

  /* ibex: tall ridged horns sweeping up and back over a narrow bearded face */
  ibex: () => mammal({ neck: neck(9, 32, DEEP),
    back: horns([[[4, 18, 5], [6, 11, 4.6], [9, 5, 4], [13, 1, 3.2], [18, 0, 2.4], [22, 2, 1.6]]], HORN, 2),
    ears: leafEars(7, 21, 8, 4, 0),
    head: s => { ball(s, C, 22, 8.5, 8, GOLD); s.poly([[C - 7, 22], [C + 7, 22], [C + 5, 38], [C - 5, 38]], GOLD); },
    muzzle: [s => { s.poly([[C - 4, 38], [C + 4, 38], [C + 2, 50], [C, 53], [C - 2, 50]], DEEP); }, s => { ball(s, C, 37, 5, 3.6, PALE, .8); }],
    face: s => { eyes(s, 5, 24); nostrils(s, 2, 37); shine(s, [[27, 18], [28, 17]]); } }),

  /* red deer: a full branched rack of many tines over a strong head */
  red_deer: () => mammal({ neck: neck(10, 30, DEEP),
    back: antlers([[[4, 17, 3], [8, 11, 2.6], [12, 6, 2.2], [14, 1, 1.6]], [[5, 15, 1.8], [11, 14, 1.2], [14, 12, 1]], [[7, 12, 1.6], [12, 10, 1], [15, 9, 1]], [[11, 7, 1.4], [17, 5, 1]], [[13, 3, 1.3], [18, 1, 1]], [[14, 1, 1.2], [12, -1, 1]]]),
    ears: [leafEars(7, 19, 11, 6, 2), innerLeaf(7, 19, 11, 6, 2, PALE)],
    head: s => { ball(s, C, 23, 10, 9, GOLD); s.poly([[C - 8, 24], [C + 8, 24], [C + 5, 39], [C - 5, 39]], GOLD); },
    muzzle: s => { ball(s, C, 39, 5.5, 4, PALE, .8); },
    face: s => { eyes(s, 6, 25); nostrils(s, 2, 40, '#3a2208'); shine(s, [[26, 18], [27, 17]]); } }),

  /* lynx: tufted pointed ears, a wide ruff of whiskers at the cheeks, spots, a short muzzle */
  lynx: () => mammal({ neck: neck(10, 34),
    ears: [pointEars(10, 17, 8, 12, 2), s => sides(sd => { s.line(C + sd * 12, 6, C + sd * 13, 1, null, '#5a3608'); s.line(C + sd * 12.5, 6, C + sd * 13.5, 1, null, '#5a3608'); })],
    head: [s => sides(sd => s.poly(mp([[8, 26], [17, 30], [15, 33], [17, 37], [8, 37]], sd), PALE)), s => { ball(s, C, 26, 12, 11, GOLD); }],
    muzzle: s => sides(sd => ball(s, C + sd * 3, 32, 4.5, 3.5, PALE)),
    face: s => { eyes(s, 5, 25, { col: '#3a2a04', glint: '#ffe878' }); px(s, [[31, 30], [32, 30], [33, 30], [32, 31]], '#6a3020'); for (const [x, y] of [[26, 19], [29, 17], [36, 17], [39, 19], [24, 22], [41, 22], [32, 19]]) s.fix(x, y, '#7a4a10');
      sides(sd => { for (const b of [31, 34]) s.line(32 + sd * 7, 33, 32 + sd * 12, b, null, '#fff0c0'); }); shine(s, [[25, 18], [26, 17]]); } }),

  /* black bear: a round head with round ears and a long, paler muzzle */
  black_bear: () => mammal({ neck: neck(13, 32, DEEP),
    ears: roundEars(12, 15, 4.4),
    head: s => { ball(s, C, 25, 14, 12, GOLD); },
    muzzle: s => { ball(s, C, 34, 7, 6.4, PALE); },
    face: s => { eyes(s, 6, 24); px(s, [[30, 31], [31, 31], [32, 31], [33, 31], [34, 31], [31, 32], [32, 32], [33, 32]], '#3a2208'); s.fix(31, 31, '#8a6020'); s.line(32, 33, 32, 36, null, '#a07a28'); s.line(30, 37, 34, 37, null, '#a07a28'); sides(sd => { s.fix(32 + sd * 12, 15, '#8a5a10'); s.fix(32 + sd * 11, 16, '#8a5a10'); }); shine(s, [[23, 17], [24, 16], [25, 16]]); } }),

  /* grey seal: a smooth round head with no ears, big dark eyes, a long nose and whiskers */
  seal: () => mammal({ neck: neck(12, 30),
    head: s => { ball(s, C, 24, 13, 13, GOLD); },
    muzzle: s => { ball(s, C, 33, 8, 6, PALE); },
    face: s => { eyes(s, 6, 22, { big: true }); px(s, [[30, 31], [31, 32], [34, 31], [33, 32]], '#3a2208'); s.line(32, 33, 32, 35, null, '#a07a28');
      sides(sd => { for (const [a, b] of [[13, 31], [14, 34], [12, 37]]) s.line(32 + sd * 6, 34, 32 + sd * a, b, null, '#fffbe0'); for (const [x, y] of [[4, 33], [5, 35]]) s.fix(32 + sd * x, y, '#8a5a10'); }); shine(s, [[24, 15], [25, 14], [26, 14]]); } }),

  /* reindeer: tall uneven antlers with a flat brow shovel on one side, a thick ruff of neck fur */
  reindeer: () => mammal({ neck: [neck(11, 30, WHITEGOLD), s => fringe(s, WHITEGOLD, 18, 45, 44, 6)],
    back: s => { const L = [[[-4, 17, 3], [-9, 11, 2.6], [-12, 5, 2.2], [-11, 0, 1.6]], [[-11, 6, 1.4], [-17, 3, 1]], [[-12, 2, 1.2], [-16, -1, 1]], [[-9, 10, 1.4], [-15, 9, 1]]], R = [[[4, 17, 3], [10, 12, 2.6], [14, 6, 2.2], [17, 1, 1.6]], [[14, 6, 1.4], [20, 5, 1]], [[11, 11, 1.4], [18, 12, 1]], [[16, 3, 1.2], [21, 0, 1]]];
      for (const p of [...L, ...R]) tube(s, mp(p, 1), HORN); s.poly(mp([[-4, 17], [-1, 10], [2, 6], [4, 9], [1, 16]], 1), HORN); },
    ears: leafEars(7, 20, 9, 5, 0, WHITEGOLD),
    head: s => { ball(s, C, 23, 9.5, 9, GOLD); s.poly([[C - 7.5, 24], [C + 7.5, 24], [C + 5.5, 39], [C - 5.5, 39]], GOLD); },
    muzzle: s => { ball(s, C, 39, 6.5, 4.4, WHITEGOLD, .8); },
    face: s => { eyes(s, 5, 25); nostrils(s, 2, 40, '#3a2208'); shine(s, [[27, 18], [28, 17]]); } }),

  /* wolverine: a broad flat head with small round ears, a pale band over the brow, a snarl of teeth */
  wolverine: () => mammal({ neck: neck(13, 32, DEEP),
    ears: roundEars(13, 18, 3.6, DEEP),
    head: [s => { ball(s, C, 27, 15, 11, DEEP); }, s => sides(sd => s.poly(mp([[12, 20], [16, 24], [15, 30], [11, 26]], sd), PALE))],
    muzzle: [s => { ball(s, C, 34, 8, 5.6, GOLD); }, s => { s.rect(28, 37, 9, 3, HORN); }],
    face: s => { eyes(s, 6, 26, { col: '#1a0a04' }); px(s, [[30, 31], [31, 31], [32, 31], [33, 31], [34, 31], [32, 32]], '#2a1404'); for (let x = 28; x <= 36; x += 2) s.fix(x, 39, '#6a3a08'); px(s, [[29, 37], [35, 37]], '#fffbe0'); shine(s, [[22, 20], [23, 19], [24, 19]]); } }),

  /* elk (wapiti): a great swept rack, longer than the red deer's, and a dark shaggy mane on the neck */
  elk: () => mammal({ neck: [neck(11, 30, DEEP), s => fringe(s, DEEP, 19, 44, 44, 7)],
    back: antlers([[[4, 18, 3.2], [10, 13, 2.8], [16, 8, 2.4], [21, 3, 1.8], [24, 0, 1.2]], [[5, 16, 1.8], [3, 9, 1.2]], [[9, 14, 1.6], [7, 7, 1.1]], [[14, 10, 1.6], [12, 3, 1]], [[18, 6, 1.4], [17, 0, 1]], [[21, 4, 1.2], [26, 6, 1]]]),
    ears: [leafEars(7, 21, 10, 6, 1), innerLeaf(7, 21, 10, 6, 1, PALE)],
    head: s => { ball(s, C, 24, 10, 9, GOLD); s.poly([[C - 8, 25], [C + 8, 25], [C + 5.5, 40], [C - 5.5, 40]], GOLD); },
    muzzle: s => { ball(s, C, 40, 6, 4.2, PALE, .8); },
    face: s => { eyes(s, 6, 26); nostrils(s, 2, 41, '#3a2208'); shine(s, [[26, 19], [27, 18]]); } }),

  /* musk ox: horns that sweep down the face and hook up, a heavy boss, a long curtain of hair */
  musk_ox: () => mammal({ neck: [neck(14, 30, DEEP), s => fringe(s, DEEP, 14, 49, 46, 9, 3)],
    head: s => { ball(s, C, 27, 13, 12, DEEP); for (let x = 22; x < 44; x += 2) s.line(x, 30, x + (x < 32 ? -1 : 1), 44, DEEP); },
    muzzle: s => { ball(s, C, 36, 6.5, 5, GOLD); },
    front: horns([[[1, 16, 4.6], [8, 15, 5], [13, 18, 4.6], [16, 25, 3.8], [16, 31, 3], [19, 33, 2.2], [21, 30, 1.4]]], HORN, 2),
    face: s => { eyes(s, 8, 25, { col: '#1a0a04' }); nostrils(s, 2, 37); shine(s, [[26, 14], [27, 14], [28, 14]]); } }),

  /* wild ox (aurochs): long horns curving out, forward and up like a lyre, a curly forelock */
  aurochs: () => mammal({ neck: neck(13, 32, DEEP),
    back: horns([[[9, 17, 5], [16, 15, 4.4], [21, 10, 3.6], [22, 4, 2.6], [20, 0, 1.6]]], HORN, 3),
    ears: leafEars(11, 21, 8, 4, -1, DEEP),
    head: s => { ball(s, C, 24, 11, 10, GOLD); s.poly([[C - 9, 24], [C + 9, 24], [C + 7, 39], [C - 7, 39]], GOLD); },
    muzzle: s => { ball(s, C, 40, 7.5, 4.6, PALE, .75); },
    front: s => { for (const [x, y] of [[29, 16], [33, 15], [36, 17], [31, 19], [35, 20]]) ball(s, x, y, 2.4, 2.2, DEEP); },
    face: s => { eyes(s, 7, 25); nostrils(s, 3, 40); shine(s, [[25, 19], [26, 18]]); } }),

  /* moose: vast palmate antlers held wide, a long drooping nose and a dewlap bell under the chin */
  moose: () => mammal({ neck: neck(10, 30, DEEP),
    back: palm([[3, 19], [8, 14], [14, 12], [22, 8], [28, 9], [30, 14], [24, 19], [14, 20], [8, 21]], [[[14, 12, 1.6], [13, 7, 1]], [[18, 10, 1.6], [18, 5, 1]], [[22, 8, 1.6], [23, 3, 1]], [[26, 8, 1.6], [28, 4, 1]], [[29, 11, 1.6], [32, 9, 1]], [[29, 15, 1.4], [32, 16, 1]]]),
    ears: leafEars(7, 22, 8, 4, 0),
    head: s => { ball(s, C, 24, 8.5, 8, GOLD); s.poly([[C - 7, 24], [C + 7, 24], [C + 7.5, 40], [C - 7.5, 40]], GOLD); },
    muzzle: [s => { s.poly([[C - 3, 44], [C + 3, 44], [C + 2, 54], [C - 2, 54]], DEEP); }, s => { ball(s, C, 40, 8.5, 5.5, PALE, .8); }],
    face: s => { eyes(s, 5, 26); nostrils(s, 4, 40); shine(s, [[27, 19], [28, 18]]); } }),

  /* brown bear: a big head over a hump of shoulder, mouth open in a roar with fangs */
  brown_bear: () => mammal({ neck: neck(15, 32, DEEP),
    ears: roundEars(13, 14, 4.2, DEEP),
    head: s => { ball(s, C, 25, 16, 13, GOLD); },
    muzzle: [s => { ball(s, C, 35, 8.5, 7, PALE); }, s => { s.poly([[C - 5, 37], [C + 5, 37], [C + 3.5, 43], [C - 3.5, 43]], rp('#8a3a1c')); }],
    face: s => { eyes(s, 7, 23, { lid: GOLD.lo }); px(s, [[30, 31], [31, 31], [32, 31], [33, 31], [34, 31], [31, 32], [32, 32], [33, 32]], '#3a2208'); s.fix(31, 31, '#8a6020'); px(s, [[29, 37], [29, 38], [35, 37], [35, 38], [30, 42], [34, 42]], '#fffbe0'); shine(s, [[22, 16], [23, 15], [24, 15]]); } }),

  /* bison: a massive woolly head, short hooked horns, a beard, and the mane piled over the brow */
  bison: () => mammal({ wide: 2, neck: neck(16, 28, DEEP),
    head: [s => { ball(s, C, 24, 17, 14, DEEP); speck(s, DEEP, 4, 3, 2); speck(s, DEEP, 5, 1, 6); }],
    front: [horns([[[12, 26, 4], [17, 24, 3.4], [19, 19, 2.4], [18, 16, 1.4]]], HORN, 2)],
    muzzle: [s => { s.poly([[C - 6, 40], [C + 6, 40], [C + 4, 54], [C, 57], [C - 4, 54]], DEEP); for (let y = 42; y < 54; y += 2) s.tone(C + (y % 4 ? 2 : -2), y, DEEP, 1); }, s => { ball(s, C, 33, 7.5, 7, GOLD); }],
    face: s => { eyes(s, 8, 27, { col: '#1a0a04' }); nostrils(s, 3, 36); shine(s, [[21, 14], [22, 13], [23, 13], [24, 13]]); } }),

  /* water buffalo: huge crescent horns sweeping back and out, ridged along their length */
  water_buffalo: () => mammal({ neck: neck(12, 32, DEEP),
    back: horns([[[4, 17, 6], [11, 13, 5.6], [18, 12, 5], [24, 13, 4], [28, 17, 3], [29, 21, 2], [27, 23, 1.2]]], HORN, 2),
    ears: leafEars(10, 22, 8, 4, -2, DEEP),
    head: s => { ball(s, C, 24, 10, 9, GOLD); s.poly([[C - 8, 24], [C + 8, 24], [C + 7, 40], [C - 7, 40]], GOLD); },
    muzzle: s => { ball(s, C, 40, 7.5, 4.8, PALE, .75); },
    face: s => { eyes(s, 7, 26); nostrils(s, 3, 40); shine(s, [[26, 18], [27, 17]]); } }),

  /* argali: the biggest horns on the wall, a full heavy spiral each side, deeply ridged */
  argali: () => mammal({ wide: 1, neck: neck(10, 30, PALE),
    ears: leafEars(7, 24, 7, 4, 0),
    head: s => { ball(s, C, 22, 9, 9, GOLD); s.poly([[C - 7, 22], [C + 7, 22], [C + 5, 40], [C - 5, 40]], GOLD); },
    muzzle: s => { ball(s, C, 39, 5.5, 4.2, PALE, .8); },
    front: horns([[[5, 15, 8], [12, 9, 8], [20, 9, 7.5], [26, 15, 7], [27, 24, 6], [23, 31, 5], [17, 32, 4], [14, 27, 3], [16, 22, 2.2], [20, 22, 1.4]]], HORN, 2),
    face: s => { eyes(s, 5, 26, { lid: GOLD.lo }); nostrils(s, 2, 40); shine(s, [[27, 17], [28, 16]]); } }),

  /* walrus: a round head, a bristling moustache and two long tusks hanging down over the shield */
  walrus: () => mammal({ neck: neck(14, 30),
    head: s => { ball(s, C, 24, 14, 12, GOLD); },
    front: s => sides(sd => tube(s, mp([[4, 36, 3.6], [5, 46, 3], [6, 55, 2], [6.5, 58, 1]], sd), HORN)),
    muzzle: s => sides(sd => ball(s, C + sd * 5, 33, 7, 5.5, PALE)),
    face: s => { eyes(s, 8, 21, { col: '#1a0a04' }); for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) s.fix(32 + sd * (2 + i * 2), 32 + (i % 2) * 2, '#8a5a10'); px(s, [[31, 29], [33, 29]], '#5a3608'); shine(s, [[23, 16], [24, 15], [25, 15]]); } }),

  /* wild yak: a long skirt of hair, horns curving up and forward, a fringe over the eyes */
  woolly_yak: () => mammal({ neck: [neck(14, 30, DEEP), s => fringe(s, DEEP, 12, 50, 42, 13, 3)],
    back: horns([[[9, 18, 4.6], [15, 15, 4], [19, 10, 3.2], [19, 5, 2.2], [17, 2, 1.2]]], HORN, 3),
    head: s => { ball(s, C, 25, 12, 11, GOLD); },
    muzzle: s => { ball(s, C, 36, 7.5, 5, PALE, .8); },
    front: s => { for (let x = 23; x <= 41; x += 3) s.poly([[x, 17], [x + 3, 17], [x + 1.5, 25 + (x % 2) * 2]], DEEP); },
    face: s => { eyes(s, 6, 27, { col: '#1a0a04' }); nostrils(s, 3, 37); shine(s, [[24, 15], [25, 14]]); } }),

  /* giant eland: long straight horns spiralled tight as a screw rising in a V, a dewlap, a dark forelock */
  giant_eland: () => mammal({ neck: neck(10, 30),
    back: s => sides(sd => { const p = mp([[4, 17, 4.4], [8, 9, 3.6], [11, 2, 2.6], [12, 0, 1.4]], sd); tube(s, p, HORN); ridges(s, p, HORN, 2, 1); }),
    ears: [leafEars(7, 20, 11, 6, 1), innerLeaf(7, 20, 11, 6, 1, PALE)],
    head: s => { ball(s, C, 23, 9, 8, GOLD); s.poly([[C - 7, 23], [C + 7, 23], [C + 5, 39], [C - 5, 39]], GOLD); },
    muzzle: [s => { s.poly([[C - 4, 43], [C + 4, 43], [C + 6, 52], [C, 56], [C - 6, 52]], PALE); }, s => { ball(s, C, 39, 5.5, 4, PALE, .8); }],
    front: s => { ball(s, C, 18, 4, 3, DEEP); },
    face: s => { eyes(s, 5, 24); nostrils(s, 2, 40, '#3a2208'); sides(sd => { for (const y of [27, 30, 33]) s.fix(32 + sd * 6, y, '#fff0c0'); }); shine(s, [[27, 19], [28, 18]]); } }),

  /* cape buffalo: horns fused in a heavy boss across the brow, dropping down then hooking up */
  cape_buffalo: () => mammal({ neck: neck(13, 32, DEEP),
    ears: leafEars(14, 24, 9, 6, -3, DEEP),
    head: s => { ball(s, C, 25, 10, 10, GOLD); s.poly([[C - 8, 25], [C + 8, 25], [C + 7, 40], [C - 7, 40]], GOLD); },
    muzzle: s => { ball(s, C, 40, 7.5, 4.8, PALE, .75); },
    front: [s => { ball(s, C, 16, 12, 5, HORN); for (let x = 22; x <= 43; x += 2) s.tone(x, 15 + (x % 4 ? 0 : 1), HORN, 1); }, horns([[[9, 16, 5], [16, 18, 4.4], [20, 23, 3.4], [21, 28, 2.6], [24, 30, 1.8], [26, 27, 1]]], HORN, 3)],
    face: s => { eyes(s, 6, 26); nostrils(s, 3, 40); shine(s, [[25, 13], [26, 13], [27, 12]]); } }),

  /* elephant seal: a great drooping trunk of a nose over the mouth, big round eyes, folds of neck */
  elephant_seal: () => mammal({ neck: [neck(15, 30), s => { for (const y of [38, 42, 46]) for (let x = 16; x <= 49; x++) { const p = s.at(x, y); if (p) s.tone(x, y, GOLD, 1); } }],
    head: s => { ball(s, C, 24, 13, 12, GOLD); },
    muzzle: [s => { ball(s, C, 36, 7, 5, PALE); }, s => { s.poly([[C - 5, 23], [C + 5, 23], [C + 6, 33], [C + 4, 40], [C, 42], [C - 4, 40], [C - 6, 33]], DEEP); for (const y of [27, 31, 35]) for (let x = 27; x <= 38; x++) { const p = s.at(x, y); if (p && p.r === DEEP) s.tone(x, y, DEEP, 1); } }],
    face: s => { eyes(s, 8, 20, { big: true }); px(s, [[30, 40], [31, 41], [34, 40], [33, 41]], '#3a2208'); sides(sd => { for (const [a, b] of [[14, 33], [13, 37]]) s.line(32 + sd * 8, 35, 32 + sd * a, b, null, '#fffbe0'); }); shine(s, [[24, 15], [25, 14], [26, 14]]); } }),

  /* gaur: a high domed ridge between the horns, horns curving up and in, a pale forehead */
  gaur: () => mammal({ neck: neck(14, 32, DEEP),
    back: horns([[[7, 15, 5], [13, 12, 4.4], [17, 7, 3.4], [16, 2, 2.4], [13, 0, 1.4]]], HORN, 3),
    ears: leafEars(11, 21, 9, 5, -1, DEEP),
    head: [s => { ball(s, C, 24, 11, 11, DEEP); s.poly([[C - 9, 24], [C + 9, 24], [C + 7, 40], [C - 7, 40]], DEEP); }, s => { ball(s, C, 15, 8, 5, PALE); }],
    muzzle: s => { ball(s, C, 40, 7.5, 4.8, GOLD, .75); },
    face: s => { eyes(s, 7, 25, { col: '#1a0a04' }); nostrils(s, 3, 40); shine(s, [[27, 12], [28, 11], [29, 11]]); } }),

  /* polar bear: a long low head on a long neck, small ears set back, white gold */
  polar_bear: () => mammal({ neck: neck(12, 26, WHITEGOLD),
    ears: roundEars(10, 14, 3.4, WHITEGOLD),
    head: s => { ball(s, C, 22, 12, 10, WHITEGOLD); },
    muzzle: s => { s.poly([[C - 7, 24], [C + 7, 24], [C + 6, 36], [C, 39], [C - 6, 36]], WHITEGOLD); ball(s, C, 34, 6, 4.4, WHITEGOLD); },
    face: s => { eyes(s, 6, 21); px(s, [[30, 33], [31, 33], [32, 33], [33, 33], [34, 33], [31, 34], [32, 34], [33, 34]], '#2a1404'); s.fix(31, 33, '#6a5030'); s.line(32, 35, 32, 37, null, '#a89058'); shine(s, [[24, 15], [25, 14], [26, 14]]); } }),
};

/* the birds, in profile with the beak to the left */
Object.assign(TROPHY, {
  /* red grouse: a plump round head, a short hooked beak, a ruby comb over the eye, feathered breast */
  red_grouse: () => bird({ neck: [[24, 50], [26, 34], [38, 30], [44, 40], [44, 50]],
    head: s => { ball(s, 32, 24, 11, 10, GOLD); },
    beak: s => { s.poly([[22, 22], [15, 24], [16, 27], [22, 28]], HORN); },
    front: s => { s.poly([[26, 15], [33, 13], [38, 16], [33, 18], [27, 18]], rp('#c83a30')); },
    face: s => { px(s, [[27, 21], [28, 21], [27, 22], [28, 22]], EYE); s.fix(27, 21, GLINT); s.fix(16, 26, '#8a6a20'); for (let y = 34; y < 50; y += 3) for (let x = 27; x < 43; x += 4) s.fix(x + (y % 2) * 2, y, '#b07a18'); shine(s, [[26, 16], [27, 15]]); } }),

  /* capercaillie: a big dark head, a pale hooked beak, a shaggy beard of throat feathers, a ruby brow */
  capercaillie: () => bird({ body: DEEP, neck: [[22, 52], [24, 32], [40, 26], [46, 40], [46, 52]],
    head: s => { ball(s, 33, 20, 12, 11, DEEP); },
    back: s => { for (let i = 0; i < 6; i++) s.poly([[40 + i, 10 + i * 3], [56, 4 + i * 5], [44 + i, 16 + i * 3]], GOLD); },
    beak: s => { s.poly([[23, 17], [14, 19], [13, 23], [16, 22], [23, 24]], HORN); },
    front: [s => { for (let x = 19; x <= 31; x += 3) s.poly([[x, 25], [x + 3, 25], [x + 1, 35]], DEEP); }, s => { s.poly([[26, 12], [32, 11], [34, 14], [27, 15]], rp('#c83a30')); }],
    face: s => { px(s, [[28, 17], [29, 17], [28, 18], [29, 18]], EYE); s.fix(28, 17, GLINT); for (let y = 30; y < 50; y += 3) for (let x = 27; x < 45; x += 4) s.fix(x + (y % 2) * 2, y, '#e8c058'); shine(s, [[27, 12], [28, 11]]); } }),

  /* wild turkey: a long neck, a small bare head, the snood hanging over the beak and a wattle below */
  turkey: () => bird({ neck: [[24, 52], [27, 26], [34, 24], [40, 40], [44, 52]],
    back: [s => { inEll(38, 42, 23, 24, (x, y, nx, ny) => { if (y < 42) s.dot(x, y, DEEP); }); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.06 + i * .11); for (let k = 4; k < 23; k++) { const x = Math.round(37.5 + Math.cos(a) * k), y = Math.round(41.5 + Math.sin(a) * k * 1.04); const p = s.at(x, y); if (p) s.tone(x, y, DEEP, 1); } } },
      loose(s => { inEll(38, 42, 23, 24, (x, y, nx, ny) => { const d = Math.sqrt(nx * nx + ny * ny); if (y < 40 && d > .8 && d < .88) s.fix(x, y, '#fff0b0'); else if (y < 40 && d > .66 && d < .73) s.fix(x, y, '#6a4410'); }); })],
    head: s => { ball(s, 31, 18, 7, 7, PALE); },
    beak: s => { s.poly([[25, 17], [19, 19], [25, 21]], HORN); },
    front: [s => { tube(s, [[24, 16, 2], [20, 20, 2], [19, 27, 2.2]], rp('#c83a30')); }, s => { tube(s, [[27, 23, 3], [26, 30, 3.6], [28, 34, 2.4]], rp('#c83a30')); }],
    face: s => { px(s, [[29, 16], [30, 16], [29, 17], [30, 17]], EYE); s.fix(29, 16, GLINT); for (let y = 36; y < 52; y += 3) for (let x = 28; x < 42; x += 3) s.fix(x + (y % 2), y, '#a87010'); shine(s, [[28, 12], [29, 12]]); } }),

  /* great bustard: a long pale neck, a grey-gold head and the long whisker feathers off the chin */
  great_bustard: () => bird({ body: WHITEGOLD, neck: [[24, 52], [27, 24], [36, 22], [42, 40], [46, 52]],
    head: s => { ball(s, 32, 17, 9, 8, PALE); },
    beak: s => { s.poly([[24, 15], [16, 17], [24, 20]], HORN); },
    front: s => { for (const [x0, y0, x1, y1] of [[27, 22, 18, 32], [29, 23, 21, 34], [31, 23, 25, 35]]) tube(s, [[x0, y0, 1.6], [x1, y1, 1]], WHITEGOLD); },
    face: s => { px(s, [[27, 15], [28, 15], [27, 16], [28, 16]], EYE); s.fix(27, 15, GLINT); s.line(30, 13, 40, 14, null, '#a87a20'); for (let y = 36; y < 52; y += 3) for (let x = 30; x < 44; x += 4) s.fix(x + (y % 2) * 2, y, '#c8a040'); shine(s, [[27, 11], [28, 10]]); } }),
});

const BIG = {};
for (const [k, f] of Object.entries(TROPHY)) BIG['rare_hunt_' + k] = f;

/* ================= golden crops: the crop itself, grown gold overnight ================= */
const CROP = rp('#f0c23a', { hi: .4, gl: .72 }), CROPD = rp('#d89a1e', { hi: .42, gl: .72 }), LEAFG = rp('#b8a832', { hi: .4, gl: .7 }), CREAM = rp('#fbe8a8', { hi: .5, gl: .85 });
const sparks = (...pts) => loose(s => { for (const [x, y, a] of pts) twinkle(s, x, y, a); });
/* a leaf: a pointed ellipse along a direction with a midrib */
const leaf = (s, x0, y0, x1, y1, w, r, rib = true) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  for (let y = Math.floor(Math.min(y0, y1) - w - 1); y <= Math.ceil(Math.max(y0, y1) + w + 1); y++) for (let x = Math.floor(Math.min(x0, x1) - w - 1); x <= Math.ceil(Math.max(x0, x1) + w + 1); x++) {
    const px0 = x + .5 - x0, py0 = y + .5 - y0, t = (px0 * ux + py0 * uy) / L, d = px0 * -uy + py0 * ux; if (t < 0 || t > 1) continue; const half = w * Math.sin(Math.PI * t) ** .8; if (Math.abs(d) > half) continue;
    s.tone(x, y, r, d < -half * .25 ? 3 : d > half * .45 ? 1 : 2); }
  if (rib) for (let k = 1; k < L - 1; k++) s.tone(x0 + ux * k, y0 + uy * k, r, 4); };
const CROPS = {
  /* a knobbly potato with its eyes and a sprout just starting */
  potato: () => layers(s => { ball(s, 28, 42, 21, 14, CROP); ball(s, 45, 40, 13, 11, CROP); ball(s, 14, 46, 10, 8, CROP); },
    s => { tube(s, [[40, 30, 2.4], [42, 24, 1.8], [45, 20, 1.2]], LEAFG); leaf(s, 42, 24, 51, 18, 2.6, LEAFG, false); leaf(s, 41, 26, 33, 20, 2.2, LEAFG, false); },
    loose(s => { for (const [x, y] of [[22, 38], [33, 46], [47, 37], [14, 46], [27, 52], [41, 47], [52, 43]]) { s.fix(x, y, '#9a6a14'); s.fix(x + 1, y, '#b8801c'); s.fix(x, y + 1, '#fff0a8'); } px(s, [[16, 32], [17, 31], [18, 31]], '#fffbe0'); }), sparks([8, 26, 2], [56, 56, 1], [24, 20, 1])),
  /* an onion: a round bulb drawn up to a dry neck, papery lines down it, roots below */
  onion: () => layers(s => { for (let i = -3; i <= 3; i++) s.line(32 + i * 2, 54, 32 + i * 4, 60, null, i % 2 ? '#e8c870' : '#c89a40'); },
    s => { ball(s, C, 41, 15, 13, CROP); s.poly([[C - 6, 30], [C + 6, 30], [C + 2, 18], [C, 14], [C - 2, 18]], CROP); paint(s, CROP, (x, y) => [24, 28, 37, 41].includes(x) && y > 30 && y < 52, 1); paint(s, CROP, (x, y) => x === 33 && y > 18 && y < 30, 1); },
    s => { tube(s, [[C, 15, 2.4], [C - 2, 9, 1.8], [C - 6, 5, 1.2]], CROPD); tube(s, [[C + 1, 14, 2], [C + 4, 8, 1.2]], CROPD); },
    sparks([14, 24, 2], [50, 32, 1], [48, 14, 1])),
  /* a cabbage: a round heart in a cup of veined outer leaves */
  cabbage: () => { const cres = (s, r, a, b) => inEll(a[0], a[1], a[2], a[3], (x, y, nx, ny) => { const mx = (x + .5 - b[0]) / b[2], my = (y + .5 - b[1]) / b[3]; if (mx * mx + my * my > 1) s.tone(x, y, r, A.sphere(nx, ny)); });
    return layers(s => { ball(s, C, 40, 23, 18, CROPD); },
    s => { ball(s, C, 32, 12, 10, CROP); },
    s => { cres(s, CROPD, [C - 5, 42, 17, 15], [C + 4, 35, 15, 14]); },
    s => { cres(s, CROP, [C + 6, 43, 16, 14], [C - 3, 36, 15, 13]); },
    loose(s => { const v = '#ffe68a'; for (const [x0, y0, x1, y1] of [[18, 52, 14, 40], [22, 54, 22, 44], [44, 54, 46, 44], [48, 52, 52, 42], [32, 57, 32, 54]]) s.line(x0, y0, x1, y1, null, v); s.line(30, 24, 29, 30, null, '#c8901c'); s.line(34, 24, 36, 30, null, '#c8901c'); px(s, [[26, 25], [27, 24], [28, 24]], '#fffbe0'); }), sparks([8, 20, 2], [56, 16, 1], [46, 8, 1])); },
  /* wheat: a tied sheaf of stalks, plump ears with their whiskers at the top */
  wheat: () => layers(s => { for (let i = -5; i <= 5; i++) tube(s, [[C + i * .9, 60, 1.6], [C + i * 1.1, 44, 1.6], [C + i * 2.6, 22, 1.4]], CROPD); },
    s => { for (let i = -4; i <= 4; i += 2) { const x = C + i * 2.8, y = 20 - Math.abs(i) * .8; for (let k = 0; k < 5; k++) { ball(s, x - 1.4, y - k * 3, 1.8, 2, CROP); ball(s, x + 1.4, y - k * 3 + 1, 1.8, 2, CROP); } } },
    loose(s => { for (let i = -4; i <= 4; i += 2) { const x = Math.round(C + i * 2.8), y = Math.round(20 - Math.abs(i) * .8) - 14; s.line(x, y, x + Math.sign(i || 1) * 2, y - 6, null, '#ffe8a0'); s.line(x - 2, y + 3, x - 4, y - 2, null, '#e8c060'); } }),
    s => { s.rect(23, 42, 20, 4, rp('#c8783a')); },
    loose(s => { for (let x = 24; x < 42; x += 3) s.fix(x, 43, '#e8a060'); s.fix(32, 44, '#7a4420'); }), sparks([10, 36, 2], [55, 30, 1], [12, 12, 1])),
  /* a strawberry: a fat heart, seeds pressed in rows, a crown of leaves and a stalk */
  strawberry: () => layers(s => { inEll(C, 38, 16, 14, (x, y, nx, ny) => { if (ny < .35 || Math.abs(nx) < 1 - (ny - .35) * 1.2) s.tone(x, y, CROP, A.sphere(nx * .9, ny * .8)); }); s.poly([[C - 9, 48], [C + 9, 48], [C, 60]], CROP); paint(s, CROP, (x, y) => y > 52, 1); },
    s => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; leaf(s, C, 25, C + Math.cos(a) * 11, 25 + Math.sin(a) * 5, 2.6, LEAFG); } },
    s => { tube(s, [[C, 24, 2.4], [C + 2, 16, 2], [C + 6, 11, 1.4]], LEAFG); },
    loose(s => { for (let y = 32; y < 56; y += 4) for (let x = 20 + (y % 8 ? 2 : 0); x < 46; x += 5) { const p = s.at(x, y); s.fix(x, y, '#9a6a14'); s.fix(x, y - 1, '#fff2b0'); } }), sparks([12, 20, 2], [52, 46, 1], [50, 16, 1])),
  /* a pumpkin: squat and ribbed, a twisted stalk, a curl of tendril and a leaf */
  pumpkin: () => layers(s => { leaf(s, 36, 28, 54, 22, 6, LEAFG); },
    s => { for (const [x, rx] of [[13, 9], [51, 9], [20, 11], [44, 11], [C, 12]]) ball(s, x, 44, rx, 13, x === C ? CROP : CROPD); },
    s => { tube(s, [[C, 33, 4.4], [C + 1, 27, 3.4], [C + 4, 23, 2.4]], rp('#9a7a2a')); },
    loose(s => { for (let k = 0; k < 14; k++) { const a = k * .7; s.fix(Math.round(22 - k * .6 + Math.cos(a) * 3), Math.round(26 + Math.sin(a) * 3), '#d8c050'); } }), sparks([8, 26, 2], [57, 50, 1], [14, 12, 1])),
  /* solid-gold goldleaf: a sprig of broad pointed leaves in polished metal */
  goldleaf: () => layers(s => { tube(s, [[30, 60, 2.4], [32, 44, 2], [33, 24, 1.6], [34, 10, 1.2]], DEEP); },
    s => { const G = rp('#f6cc3a', { hi: .5, gl: .9 }); leaf(s, 32, 50, 14, 42, 5.5, G); leaf(s, 32, 46, 52, 38, 5.5, G); leaf(s, 33, 34, 16, 24, 5, G); leaf(s, 33, 30, 50, 20, 5, G); leaf(s, 34, 18, 26, 6, 4, G); leaf(s, 34, 15, 44, 5, 4, G); },
    loose(s => { for (const [x, y] of [[20, 43], [44, 39], [22, 27], [42, 24]]) { s.fix(x, y, '#ffffff'); s.fix(x + 1, y, '#fff6c8'); } }), sparks([8, 12, 2], [56, 52, 2], [54, 8, 1])),
  /* a sunbloom: a great sun of a flower, a ring of petals round a seed-spiral heart, leaves on the stem */
  sunbloom: () => layers(s => { tube(s, [[C, 60, 3], [C, 36, 2.6]], LEAFG); leaf(s, C, 52, 14, 46, 4, LEAFG); leaf(s, C, 48, 52, 42, 4, LEAFG); },
    s => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; leaf(s, C + Math.cos(a) * 8, 26 + Math.sin(a) * 8, C + Math.cos(a) * 20, 26 + Math.sin(a) * 19, 3.6, CROP); } },
    s => { ball(s, C, 26, 10, 10, CROPD); },
    loose(s => { for (let k = 0; k < 40; k++) { const a = k * 2.4, r = Math.sqrt(k) * 1.4; s.fix(Math.round(C - .5 + Math.cos(a) * r), Math.round(26 + Math.sin(a) * r), k % 3 ? '#8a5a10' : '#fff0a0'); } }), sparks([8, 8, 2], [56, 56, 1])),
  /* a moonmelon: a round melon with crescent moons in its skin and a curled stalk */
  moonmelon: () => layers(s => { ball(s, C, 40, 21, 18, CROP); for (const x of [20, 27, 38, 45]) paint(s, CROP, (X, Y) => Math.abs(X - x - (Y - 40) * (x - 32) / 40) < 1, 1); },
    s => { tube(s, [[C, 23, 3], [C + 2, 17, 2.4], [C + 6, 14, 1.4]], LEAFG); leaf(s, C + 1, 20, C - 12, 13, 3.6, LEAFG); },
    loose(s => { for (const [cx, cy, r] of [[24, 36, 4], [40, 46, 3.4], [38, 31, 2.6]]) inEll(cx, cy, r, r, (x, y) => { if (((x + .5 - cx - r * .5) / r) ** 2 + ((y + .5 - cy + r * .2) / r) ** 2 > .8) s.fix(x, y, y < cy ? '#fff8d8' : '#fff0b0'); }); }), sparks([10, 20, 2], [56, 26, 1], [52, 58, 1])),
  /* a starfruit: a long ridged fruit lying down, a slice in front showing its star */
  starfruit: () => layers(s => { inEll(30, 30, 23, 11, (x, y, nx, ny) => s.tone(x, y, CROP, A.sphere(nx * .8, ny))); for (const k of [-.45, .3]) paint(s, CROP, (x, y) => { const nx = (x + .5 - 30) / 23; const yy = 30 + k * 11 * Math.sqrt(Math.max(0, 1 - nx * nx)); return Math.abs(y + .5 - yy) < .7; }, 1); s.poly([[6, 30], [2, 28], [7, 27]], CROP); },
    s => { tube(s, [[52, 29, 2.2], [57, 25, 1.4]], LEAFG); leaf(s, 55, 26, 61, 18, 2.4, LEAFG); },
    s => { ball(s, 38, 49, 13, 10, CROPD); },
    s => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 4.4 : 10.5; pts.push([38.5 + Math.cos(a) * r, 49.5 + Math.sin(a) * r * .85]); } s.poly(pts, CREAM); },
    loose(s => { for (const [x, y] of [[38, 47], [36, 50], [40, 50]]) s.fix(x, y, '#b8801c'); px(s, [[16, 23], [17, 22], [18, 22]], '#fffbe0'); }), sparks([10, 52, 2], [56, 8, 1], [12, 12, 1])),
  /* a butterspud: a round smooth spud split open, the creamy middle showing and a pat of butter melting into it */
  butterspud: () => layers(s => { ball(s, C, 42, 22, 16, CROPD); },
    s => { s.poly([[C - 12, 30], [C - 2, 34], [C, 26], [C + 2, 34], [C + 13, 31], [C + 4, 38], [C + 10, 46], [C, 41], [C - 10, 46], [C - 4, 38]], CREAM); },
    s => sides(sd => { s.poly(mp([[2, 34], [11, 26], [14, 30]], sd), CROPD); }),
    s => { s.poly([[C - 5, 33], [C + 2, 30], [C + 7, 35], [C, 39]], rp('#fff0a0', { gl: .95 })); },
    loose(s => { for (const [x, y] of [[18, 48], [46, 50], [30, 54], [40, 44]]) { s.fix(x, y, '#9a6a14'); s.fix(x, y + 1, '#ffe8a0'); } px(s, [[29, 32], [30, 31], [31, 31]], '#ffffff'); s.line(37, 37, 39, 42, null, '#fff0a0'); }), sparks([10, 24, 2], [54, 26, 1], [32, 14, 1])),
  /* a rosehead cabbage: a tight head curled like a rose, petal lines spiralling in */
  rosehead: () => layers(s => { for (const [x0, y0, x1, y1] of [[C, 50, 8, 44], [C, 50, 57, 44], [C, 52, 16, 58], [C, 52, 49, 58]]) leaf(s, x0, y0, x1, y1, 6, CROPD); },
    s => { ball(s, C, 38, 16, 15, CROP); },
    loose(s => { for (let k = 0; k < 90; k++) { const a = k * .21, r = 1 + k * .15; if (r > 14) break; const x = Math.round(C - .5 + Math.cos(a) * r), y = Math.round(38 + Math.sin(a) * r * .95); s.fix(x, y, '#b07a14'); if (k % 6 === 0) s.fix(x - 1, y - 1, '#fff2b8'); } }), sparks([10, 20, 2], [54, 24, 1], [46, 8, 1])),
  /* honeyberries: a hanging bunch of round berries off a leafy stalk, a drop of honey falling */
  honeyberry: () => layers(s => { tube(s, [[30, 6, 2], [C, 14, 2], [C, 22, 1.6]], LEAFG); leaf(s, 31, 10, 14, 6, 4.5, LEAFG); leaf(s, 33, 12, 50, 8, 4.5, LEAFG); },
    s => { for (const [x, y, r] of [[25, 26, 6], [40, 26, 6], [C, 32, 6.5], [21, 38, 6], [44, 38, 6], [C, 44, 6.5], [C, 22, 5]]) ball(s, x, y, r, r, CROP); },
    s => { inEll(C, 56, 2.6, 3, (x, y) => s.dot(x, y, rp('#e8a018', { gl: .9 }))); s.poly([[C - 1.2, 50], [C + 1.2, 50], [C + 2, 54], [C - 2, 54]], rp('#e8a018', { gl: .9 })); },
    loose(s => { for (const [x, y] of [[23, 24], [38, 24], [30, 30], [19, 36], [42, 36], [30, 42], [30, 20]]) { s.fix(x, y, '#ffffff'); s.fix(x + 1, y + 2, '#c88a18'); } }), sparks([10, 50, 2], [56, 50, 1], [52, 22, 1])),
  /* a pepper vine: a twining stem, broad heart-shaped leaves hanging off it and two strings of peppercorns, one ripe-long, one short */
  pepper: () => layers(s => { tube(s, [[4, 10, 2], [18, 8, 2.2], [32, 12, 2.2], [46, 8, 1.8], [60, 12, 1.2]], CROPD); leaf(s, 16, 9, 10, 32, 8, LEAFG); leaf(s, 48, 9, 55, 30, 7.5, LEAFG); },
    s => { for (const [x0, n] of [[27, 14], [39, 9]]) { tube(s, [[x0 + 2, 11, 1.4], [x0, 16, 1.2], [x0, 16 + n * 3.1, .9]], CROPD); for (let k = 0; k < n; k++) { const y = 17 + k * 3.1, w = 2.6 - k * .09; ball(s, x0 - 1.8, y, w, w, CROP); ball(s, x0 + 1.8, y + 1.5, w, w, CROP); } } },
    loose(s => { for (const [x0, n] of [[27, 14], [39, 9]]) for (let k = 0; k < n; k += 2) { const y = Math.round(16 + k * 3.1); s.fix(x0 - 3, y, '#fff6c8'); s.fix(x0 + 1, y + 2, '#fff0b0'); } px(s, [[11, 15], [12, 14], [45, 14]], '#fffbe0'); }), sparks([50, 46, 2], [14, 50, 1], [56, 58, 1])),
  /* oats: three nodding stems, each branching into drooping spikelets in pairs of husks */
  oats: () => layers(s => { for (const [x0, x1, x2] of [[24, 22, 14], [32, 32, 30], [40, 44, 50]]) tube(s, [[x0, 62, 1.6], [x1, 40, 1.4], [x2, 10, 1.1]], CROPD); },
    s => { for (const [bx, by, dir] of [[14, 10, -1], [30, 10, 1], [50, 10, 1]]) for (let k = 0; k < 4; k++) { const sx = bx + dir * (k % 2 ? 3 : -3) * .8, sy = by + 5 + k * 6; s.line(bx + (sx - bx) * .2, sy - 4, sx, sy, null, '#c8901c'); leaf(s, sx, sy, sx - 1.5, sy + 8, 2.4, CROP, false); leaf(s, sx + 1, sy + 1, sx + 2.5, sy + 8, 2, CROP, false); } },
    loose(s => { for (const [bx, by, dir] of [[14, 10, -1], [30, 10, 1], [50, 10, 1]]) for (let k = 0; k < 4; k++) { const sx = Math.round(bx + dir * (k % 2 ? 3 : -3) * .8), sy = by + 5 + k * 6; s.fix(sx - 1, sy + 3, '#fff6c8'); s.fix(sx + 1, sy + 7, '#9a6a14'); } }),
    sparks([8, 34, 2], [58, 28, 1], [40, 4, 1])),
  /* flax: slender stems fanning up from a loose handful, round seed bolls nodding on top and one five-petalled flower still open */
  flax: () => layers(s => { for (let i = -3; i <= 3; i++) tube(s, [[C + i * .6, 62, 1.1], [C + i * 2.4, 44, 1], [C + i * 7, 20, .9]], CROPD); leaf(s, 26, 46, 16, 40, 2, LEAFG, false); leaf(s, 38, 44, 48, 37, 2, LEAFG, false); leaf(s, 30, 52, 22, 50, 1.8, LEAFG, false); },
    s => { for (let i = -3; i <= 3; i++) if (i !== 1) { const x = C + i * 7, y = 17 - Math.abs(i) * 1.2; ball(s, x, y, 4.2, 4.4, CROP); s.line(x, y - 5, x - 1, y - 7, null, '#c8901c'); s.line(x, y - 5, x + 1, y - 7, null, '#c8901c'); } },
    s => { const fx = C + 7, fy = 16; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; leaf(s, fx, fy, fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 4, CREAM, false); } ball(s, fx, fy, 2.2, 2.2, CROPD); },
    loose(s => { for (let i = -3; i <= 3; i++) if (i !== 1) { const x = Math.round(C - 2 + i * 7), y = Math.round(15 - Math.abs(i) * 1.2); s.fix(x, y, '#fff6c8'); s.fix(x + 1, y - 1, '#ffffff'); s.fix(x + 3, y + 3, '#9a6a14'); } for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; s.line(Math.round(39 + Math.cos(a) * 3), Math.round(16 + Math.sin(a) * 3), Math.round(39 + Math.cos(a) * 7), Math.round(16 + Math.sin(a) * 7), null, '#e8c060'); } }), sparks([10, 50, 2], [54, 52, 1], [8, 36, 1])),
};
for (const [k, f] of Object.entries(CROPS)) BIG['rare_crop_' + k] = f;

/* ================= voyage finds: brought home from a long way off, pearl-bright ================= */
const PEARL = rp('#c8dce4', { hi: .45, gl: .82 }), PEARLD = rp('#9ab4c4', { hi: .45, gl: .8 }), PINK = '#ffd0e0', GOLDS = rp('#e8b030', { hi: .42, gl: .78 });
const nacre = (s, r, every = 9, seed = 5) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = s.at(x, y); if (!p || p.r !== r || p.fix) continue; const h = hash(x, y, seed) % every; if (h === 0) s.fix(x, y, PINK); else if (h === 1) s.fix(x, y, '#d8f0ff'); } };
const SAIL = {
  /* a pearl-white gull quill: a long feather with its barbs, cut to a nib at the root */
  gull_rock: () => layers(s => { s.poly([[16, 50], [22, 34], [36, 18], [50, 6], [54, 8], [46, 22], [32, 38], [20, 52]], PEARL); for (let k = 0; k < 14; k++) { const x = 20 + k * 2.4, y = 48 - k * 3; s.line(x, y, x - 4, y - 1, null, PEARL.lo); } nacre(s, PEARL, 11); },
    s => { tube(s, [[6, 60, 2], [12, 54, 2], [30, 32, 1.6], [52, 7, 1]], rp('#f4f2ea', { gl: .95 })); },
    loose(s => { s.fix(6, 61, '#5a6878'); s.fix(5, 60, '#5a6878'); px(s, [[44, 14], [45, 13], [38, 22]], '#ffffff'); }), sparks([14, 22, 2], [56, 30, 1], [40, 50, 1])),
  /* a kelp-crowned mackerel: a silver-pearl fish with tiger stripes on its back, a crown of kelp on its head */
  kelp_isle: () => layers(s => { s.poly([[10, 38], [4, 30], [3, 33], [6, 38], [3, 44], [4, 46]], PEARLD); },
    s => { inEll(32, 40, 24, 9, (x, y, nx, ny) => s.tone(x, y, ny < 0 ? PEARLD : PEARL, A.sphere(nx * .8, ny))); for (let x = 16; x < 50; x += 4) for (let k = 0; k < 6; k++) { const y = 33 + k, X = x + Math.round(Math.sin(k * 1.2) * 1.5); const p = s.at(X, y); if (p) s.fix(X, y, '#2a5a6a'); } nacre(s, PEARL, 13); },
    s => { for (const [x0, h] of [[40, 14], [45, 18], [50, 13]]) tube(s, [[x0, 32, 2.6], [x0 - 2, 32 - h * .5, 2], [x0 + 1, 32 - h, 1.2]], rp('#4a8a3a')); },
    s => { s.rect(38, 30, 15, 3, rp('#3a7a2e')); },
    loose(s => { px(s, [[49, 37], [50, 37], [49, 38], [50, 38]], '#1a2028'); s.fix(49, 37, '#ffffff'); s.line(45, 35, 46, 44, null, '#7a96a8'); s.line(56, 41, 52, 42, null, '#5a7080'); }), sparks([10, 14, 2], [30, 18, 1], [56, 56, 1])),
  /* a smuggler's gilded purse: a pearly drawstring pouch stitched in gold, coins spilling */
  smugglers_cay: () => { const LE = rp('#e6dccc', { hi: .5, gl: .88 }); return layers(s => { ball(s, C, 44, 19, 15, LE); nacre(s, LE, 29); },
    s => { s.poly([[C - 6, 32], [C + 6, 32], [C + 4, 26], [C - 4, 26]], LE); },
    s => { for (let i = -3; i <= 3; i++) ball(s, C + i * 3, 23 - (3 - Math.abs(i)) * .5, 2.4, 4, LE); },
    s => { s.rect(24, 26, 17, 3, GOLDS); tube(s, [[40, 27, 1.6], [47, 32, 1.4], [46, 40, 1.2]], GOLDS); ball(s, 46, 41, 1.8, 2.4, GOLDS); },
    s => { for (const [x, y] of [[12, 57], [52, 58], [57, 53], [18, 60]]) ball(s, x, y, 5, 3, GOLDS); },
    loose(s => { for (const [x, y] of [[32, 37], [26, 44], [38, 44], [32, 51], [29, 40], [35, 40], [29, 48], [35, 48]]) s.fix(x, y, '#e8b030'); s.fix(32, 44, '#ffd84a'); for (const [x, y] of [[12, 57], [52, 58], [57, 53], [18, 60]]) s.fix(x - 1, y - 1, '#fff4c0'); px(s, [[22, 36], [23, 35], [24, 34]], '#ffffff'); }), sparks([12, 18, 2], [54, 14, 1])); },
  /* amber with a fly in it: a polished honey drop, the little fly caught inside with its wings out */
  amber_shoals: () => layers(s => { const am = rp('#e88a1e', { hi: .45, gl: .8 }); inEll(C, 40, 17, 16, (x, y, nx, ny) => s.tone(x, y, am, A.sphere(nx, ny))); s.poly([[C - 9, 28], [C + 9, 28], [C + 2, 12], [C - 2, 12]], am); },
    loose(s => { px(s, [[30, 38], [31, 38], [32, 38], [33, 38], [31, 39], [32, 39], [30, 40], [31, 40], [32, 40], [33, 40], [31, 41], [32, 41]], '#3a1a08'); px(s, [[29, 37], [34, 37]], '#4a2208');
      for (const [x, y] of [[27, 35], [26, 36], [28, 36], [25, 35], [36, 35], [37, 36], [35, 36], [38, 35]]) s.fix(x, y, '#ffe8b0'); for (const [a, b] of [[29, 42], [34, 42], [28, 41], [35, 41]]) s.fix(a, b, '#5a2a0a');
      px(s, [[22, 30], [23, 29], [24, 28], [22, 31]], '#fff8d8'); px(s, [[26, 50], [28, 52], [40, 46]], '#ffc860'); }), sparks([10, 18, 2], [54, 22, 1], [52, 56, 1])),
  /* a coral-set emerald: a cut green stone held in a branching pink coral claw */
  coral_reach: () => layers(s => { const co = rp('#f08a8a', { hi: .4 }); tube(s, [[C, 60, 5], [C, 48, 4]], co); for (const sd of [-1, 1]) { tube(s, [[C, 50, 3.4], [C + sd * 10, 44, 3], [C + sd * 14, 34, 2.4], [C + sd * 12, 26, 1.6]], co); tube(s, [[C + sd * 10, 44, 2.4], [C + sd * 18, 42, 1.6]], co); } nacre(s, co, 7, 3); },
    s => { const em = rp('#2ea860', { hi: .45, gl: .8 }); s.poly([[C - 9, 28], [C - 5, 22], [C + 5, 22], [C + 9, 28], [C + 6, 42], [C - 6, 42]], em); },
    loose(s => { const em = rp('#2ea860', { hi: .45, gl: .8 }); s.line(C - 9, 28, C + 8, 28, null, em.hi); s.line(C - 5, 22, C - 3, 28, null, em.gl); s.line(C + 5, 22, C + 3, 28, null, em.base); s.line(C - 3, 28, C - .5, 42, null, em.hi); s.line(C + 3, 28, C + .5, 42, null, em.lo); px(s, [[27, 24], [28, 24], [27, 25]], '#ffffff'); }), sparks([10, 20, 2], [56, 18, 1], [14, 50, 1])),
  /* the saffron seed of the atoll: a golden seed in an open pearl shell, with red-gold threads */
  spice_atoll: () => layers(s => { inEll(C, 48, 25, 11, (x, y, nx, ny) => { if (y > 46) s.tone(x, y, PEARL, ny > .6 ? 1 : 2); }); for (let i = -4; i <= 4; i++) paint(s, PEARL, (x, y) => Math.abs(x - C - i * 5 - (y - 48) * i * .3) < .6, 1); },
    s => { inEll(C, 28, 25, 12, (x, y, nx, ny) => { if (y < 30) s.tone(x, y, PEARLD, ny < -.5 ? 3 : 2); }); for (let i = -4; i <= 4; i++) paint(s, PEARLD, (x, y) => Math.abs(x - C - i * 5 + (y - 28) * i * .3) < .6, 1); },
    s => { inEll(C, 41, 22, 6, (x, y, nx, ny) => s.tone(x, y, PEARL, ny < 0 ? 1 : 3)); nacre(s, PEARL, 6, 9); },
    s => { ball(s, C, 40, 6, 7, GOLDS); },
    loose(s => { for (const [x0, y0, x1, y1] of [[28, 38, 18, 34], [29, 42, 20, 45], [37, 38, 46, 33], [37, 42, 45, 46]]) s.line(x0, y0, x1, y1, null, '#d84a1a'); for (const [x, y] of [[18, 34], [46, 33], [20, 45], [45, 46]]) s.fix(x, y, '#ffb040'); px(s, [[30, 36], [30, 37], [31, 35]], '#fff6d0'); }), sparks([10, 12, 2], [56, 12, 1])),
  /* the lightning-glass ray: a glassy ray from above, wings wide, a fork of lightning caught inside */
  storm_spire: () => layers(s => { tube(s, [[C, 46, 3], [C + 2, 56, 2], [C + 6, 62, 1]], rp('#a8c8e0')); },
    s => { const gl = rp('#bcdcf0', { hi: .5, gl: .9 }); s.poly([[C, 12], [C + 10, 22], [C + 27, 30], [C + 10, 38], [C + 3, 48], [C - 3, 48], [C - 10, 38], [C - 27, 30], [C - 10, 22]], gl); nacre(s, gl, 10, 11); },
    loose(s => { const z = [[30, 18], [35, 25], [29, 30], [36, 37], [31, 44]]; for (let i = 0; i + 1 < z.length; i++) s.line(z[i][0], z[i][1], z[i + 1][0], z[i + 1][1], null, '#fff6a0'); for (let i = 0; i + 1 < z.length; i++) s.line(z[i][0] + 1, z[i][1], z[i + 1][0] + 1, z[i + 1][1], null, '#ffd84a');
      s.line(29, 30, 20, 30, null, '#fff6a0'); s.line(36, 25, 46, 28, null, '#fff6a0'); px(s, [[28, 22], [37, 22]], '#1a2a3a'); px(s, [[22, 25], [23, 24], [24, 24]], '#ffffff'); }), sparks([10, 12, 2], [56, 48, 1], [52, 10, 1])),
  /* the drowned king's strongbox: a sea-worn box banded in gold, barnacles and pearl, a little crown on the lid */
  sunken_crown: () => layers(s => { const w = rp('#7a8a90'); s.rect(10, 34, 44, 22, w); s.poly([[10, 34], [14, 24], [50, 24], [54, 34]], w); speck(s, w, 6, 1, 7); },
    s => { for (const x of [16, 30, 44]) { s.rect(x, 25, 4, 31, GOLDS); } s.rect(10, 33, 44, 3, GOLDS); },
    s => { s.rect(29, 38, 7, 8, GOLDS); },
    s => { s.poly([[24, 24], [24, 15], [28, 19], [C, 12], [37, 19], [41, 15], [41, 24]], GOLDS); },
    s => { for (const [x, y] of [[13, 50], [50, 44], [24, 52], [48, 28]]) ball(s, x, y, 2.6, 2.2, PEARL); },
    loose(s => { px(s, [[32, 41], [32, 42], [33, 42]], '#3a2208'); for (const [x, y, c] of [[28, 20, '#e04a5a'], [C, 16, '#4ac8e0'], [37, 20, '#5ae07a']]) { s.fix(Math.floor(x), y, c); } px(s, [[17, 27], [31, 27], [45, 27], [26, 16]], '#fff4c0'); }), sparks([8, 14, 2], [56, 12, 1])),
  /* the edge-of-the-world stone: a smooth pale stone, the top half deep night full of stars, a glowing horizon */
  worlds_edge: () => layers(s => { const st = rp('#c8d4dc', { hi: .45, gl: .8 }); inEll(C, 40, 22, 17, (x, y, nx, ny) => s.tone(x, y, st, A.sphere(nx, ny))); },
    loose(s => { const night = ['#1a1840', '#24205a', '#2e2a70']; inEll(C, 40, 20.5, 15.5, (x, y, nx, ny) => { if (y < 40 - nx * 3) s.fix(x, y, night[Math.min(2, Math.floor((ny + 1) * 1.6))]); else if (y < 42 - nx * 3) s.fix(x, y, y < 41 - nx * 3 ? '#ffe8a0' : '#f0b8d0'); });
      for (const [x, y] of [[22, 34], [28, 29], [36, 31], [41, 27], [30, 35], [45, 35], [25, 30], [38, 36]]) s.fix(x, y, hash(x, y) % 2 ? '#ffffff' : '#c8d8ff'); px(s, [[33, 26], [32, 27], [34, 27], [33, 28]], '#ffffff'); }),
    sparks([8, 20, 2], [56, 56, 1], [54, 18, 1])),
  /* silver birch from the inlet: a short log of white bark with dark marks, the cut end ringed in silver */
  reed_inlet: () => layers(s => { const bk = rp('#ece8e0', { gl: .95 }); s.rect(10, 30, 36, 20, bk); paint(s, bk, (x, y) => y > 45, 1); paint(s, bk, (x, y) => y < 34, 3); },
    s => { const sv = rp('#c8ccd8', { hi: .5, gl: .9 }); inEll(48, 40, 7, 10.5, (x, y, nx, ny) => s.tone(x, y, sv, A.sphere(nx, ny))); },
    loose(s => { for (const k of [7, 4.5, 2]) for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, x = Math.round(47.5 + Math.cos(t) * k * .66), y = Math.round(40 + Math.sin(t) * k); s.fix(x, y, '#8a90a0'); }
      for (const [x, y, w] of [[14, 35, 5], [26, 33, 4], [34, 37, 6], [18, 42, 4], [30, 45, 5], [40, 32, 3], [22, 47, 3]]) { s.line(x, y, x + w, y, null, '#2a2a30'); s.line(x + 1, y + 1, x + w - 1, y + 1, null, '#5a5a64'); } px(s, [[46, 33], [47, 33]], '#ffffff'); }),
    sparks([12, 20, 2], [56, 22, 1], [36, 58, 1])),
  /* the cloud-caught moonstone: a milky cabochon with a blue sheen, held in a puff of cloud */
  cloud_shoal: () => layers(s => { const cl = rp('#e8ecf4', { hi: .5, gl: .9 }); for (const [x, y, r] of [[16, 48, 8], [26, 46, 9], [40, 46, 9], [50, 49, 7], C ? [C, 52, 12] : 0]) ball(s, x, y, r, r * .7, cl); },
    s => { const ms = rp('#bcc8e8', { hi: .5, gl: .9 }); inEll(C, 36, 13, 12, (x, y, nx, ny) => s.tone(x, y, ms, A.sphere(nx, ny))); },
    loose(s => { inEll(C - 3, 33, 6, 5, (x, y, nx, ny) => { if (nx * nx + ny * ny > .4) s.fix(x, y, '#9ab8ff'); }); px(s, [[27, 28], [28, 28], [27, 29], [29, 27]], '#ffffff'); }), sparks([10, 20, 2], [54, 22, 1], [50, 10, 1])),
};
for (const [k, f] of Object.entries(SAIL)) BIG['rare_sail_' + k] = f;

/* ================= survey fossils: each in its own town's stone ================= */
const slab = (col, pts, seed) => s => { const st = rp(col); s.poly(pts, st); speck(s, st, 6, 1, seed); speck(s, st, 11, 3, seed + 1); };
const FOS = rp('#d8c098', { hi: .45, gl: .8 });
const SLAB = [[6, 30], [14, 20], [34, 16], [52, 20], [60, 34], [56, 52], [40, 60], [16, 58], [5, 46]];
const SURVEY = {
  /* Withy Green: a ribbed ammonite in warm sandstone, its spiral picked out in gold */
  willowbrook: () => layers(slab('#b08a5a', SLAB, 1), s => { ball(s, 33, 38, 17, 16, FOS); for (let k = 0; k < 26; k++) { const a = k * .5, r = 16 - k * .55; const x = 33 + Math.cos(a) * r, y = 38 + Math.sin(a) * r; tube(s, [[33 + Math.cos(a) * (r - 3), 38 + Math.sin(a) * (r - 3), 1], [x, y, 1]], FOS); } },
    loose(s => { for (let k = 0; k < 160; k++) { const a = k * .08, r = 15.5 * Math.exp(-a * .17); s.fix(Math.round(32.5 + Math.cos(a) * r), Math.round(37.5 + Math.sin(a) * r), k < 40 ? '#8a6a3a' : '#e2a92a'); } for (let k = 0; k < 28; k++) { const a = k * .3, r1 = 15.5 * Math.exp(-a * .17), r0 = r1 * .7; s.fix(Math.round(32.5 + Math.cos(a) * r0), Math.round(37.5 + Math.sin(a) * r0), '#a88858'); } }), sparks([8, 14, 2], [58, 16, 1])),
  /* Mossbarrow: two ribbed fan shells in grey-green stone with a crust of moss */
  mossbarrow: () => layers(slab('#7a8a6a', SLAB, 2), s => { for (const [cx, cy, r] of [[24, 40, 12], [44, 34, 9]]) { inEll(cx, cy, r, r * .9, (x, y, nx, ny) => { if (ny > -.95 + Math.abs(nx) * .2) s.tone(x, y, FOS, A.sphere(nx, ny)); }); s.rect(cx - 3, cy + r * .8, 6, 3, FOS); } },
    loose(s => { for (const [cx, cy, r] of [[24, 40, 12], [44, 34, 9]]) for (let i = -4; i <= 4; i++) for (let k = 0; k < r; k++) { const x = Math.round(cx + i * k * .27), y = Math.round(cy + r * .8 - k); const p = s.at(x, y); if (i % 2 === 0) s.fix(x, y, k > r * .6 && i === 0 ? '#e2a92a' : '#9a8058'); }
      for (const [x, y] of [[10, 34], [12, 35], [54, 46], [52, 47], [16, 54], [46, 56], [56, 38]]) { s.fix(x, y, '#5a9a3a'); s.fix(x + 1, y, '#7ab84a'); } }), sparks([10, 12, 2], [58, 18, 1])),
  /* Saltmere: a whole little fish turned to stone, spine, ribs and tail on pale slate */
  saltmere: () => layers(slab('#9aa4ac', SLAB, 3), loose(s => { const b = '#f0e4c4', d = '#a89070';
      for (let x = 14; x <= 46; x++) { s.fix(x, 38, b); s.fix(x, 39, d); } for (let x = 17; x <= 44; x += 3) { const h = 9 * Math.sin(Math.PI * (x - 12) / 36); s.line(x, 38, x - 2, 38 - h, null, b); s.line(x, 39, x - 2, 39 + h, null, b); }
      inEll(50, 38, 5, 5, (x, y) => s.fix(x, y, (x + y) % 2 ? b : '#e2c890')); px(s, [[51, 36], [52, 36]], '#5a4a3a'); s.fix(51, 36, '#e2a92a'); s.line(13, 38, 6, 30, null, b); s.line(13, 39, 6, 47, null, b); s.line(6, 30, 6, 47, null, d); s.line(9, 33, 9, 44, null, '#e2a92a'); }), sparks([10, 12, 2], [58, 58, 1])),
  /* Cold Edge: a trilobite in dark ironstone, its three lobes and segments in relief */
  ironpeak: () => layers(slab('#5a5a64', SLAB, 4), s => { inEll(C, 24, 15, 10, (x, y, nx, ny) => { if (y < 25) s.tone(x, y, FOS, A.sphere(nx, ny)); }); sides(sd => s.poly(mp([[11, 22], [15, 22], [17, 33]], sd), FOS)); },
    s => { for (let y = 25; y < 47; y++) { const w = 12 - (y - 25) * .22; for (let x = Math.round(C - w); x <= Math.round(C + w) - 1; x++) s.dot(x, y, FOS); } inEll(C, 47, 7, 5, (x, y) => { if (y >= 46) s.dot(x, y, FOS); });
      paint(s, FOS, (x, y) => y > 25 && y < 49 && (y - 26) % 3 === 0, 1); paint(s, FOS, (x, y) => y > 24 && (x === 28 || x === 36), 1); paint(s, FOS, (x, y) => y > 24 && y < 50 && (y - 27) % 3 === 0 && x > 28 && x < 36, 3); },
    loose(s => { px(s, [[25, 20], [26, 19], [27, 19], [38, 19], [39, 19], [40, 20]], '#3a3028'); px(s, [[26, 20], [39, 20]], '#e2a92a'); for (let y = 28; y < 48; y += 3) s.fix(32, y, '#e2a92a'); s.line(31, 15, 33, 15, null, '#fff4d8'); }), sparks([8, 12, 2], [58, 16, 1])),
  /* Mucklefen: a fern frond pressed into black peat shale */
  gloomfen: () => layers(slab('#3a3a36', SLAB, 5), loose(s => { const f = '#c8b48a', g = '#e2a92a'; for (let k = 0; k <= 36; k++) { const x = Math.round(16 + k * .9), y = Math.round(54 - k * 1.05 + Math.sin(k / 8) * 2); s.fix(x, y, k > 26 ? g : f);
      if (k % 3 === 0 && k < 34) { const len = 9 * Math.sin(Math.PI * (k + 4) / 42); for (let j = 1; j <= len; j++) { s.fix(x - j, y - Math.round(j * .55), f); s.fix(x + j, y + Math.round(j * .1) - 1, f); if (j === Math.floor(len)) { s.fix(x - j, y - Math.round(j * .55) - 1, '#a8946a'); } } } } }), sparks([10, 12, 2], [56, 18, 1])),
  /* Smeltham: a great serrated tooth set in red volcanic rock */
  emberfall: () => layers(slab('#8a3a2a', SLAB, 6), s => { s.poly([[23, 52], [22, 40], [24, 28], [30, 18], [40, 10], [37, 20], [37, 32], [40, 44], [42, 52]], FOS);
      for (let y = 14; y < 50; y += 2) { let r = -1, l = 99; for (let x = 0; x < N; x++) { const p = s.at(x, y); if (p) { r = Math.max(r, x); l = Math.min(l, x); } } if (r > 0) { s.dot(r + 1, y, FOS); s.dot(l - 1, y + 1, FOS); } }
      paint(s, FOS, (x, y) => y > 46, 1); },
    loose(s => { s.line(30, 22, 23, 46, null, '#fff4d8'); s.line(31, 23, 25, 44, null, '#f0e0b8'); px(s, [[21, 51], [25, 52], [29, 53], [33, 53], [37, 52], [41, 51]], '#e2a92a'); for (const [x, y] of [[12, 30], [50, 52], [14, 50], [52, 28], [48, 20]]) { s.fix(x, y, '#ff8a3a'); s.fix(x + 1, y, '#ffc060'); } }), sparks([8, 12, 2], [56, 12, 1])),
  /* Highstairs: the print of a feathered wing in pale cloud-white limestone */
  skyreach: () => layers(slab('#c8c8d0', SLAB, 7), loose(s => { const f = '#6a5c4a', g = '#d89a1a'; for (const o of [0, 1]) { s.line(13, 47 + o, 30, 28 + o, null, f); s.line(30, 28 + o, 48, 23 + o, null, f); }
      for (let i = 0; i < 9; i++) { const x = 17 + i * 3.6, y = 43 - i * 2.2, c = i % 3 === 0 ? g : f; s.line(Math.round(x), Math.round(y), Math.round(x + 9 - i * .3), Math.round(y + 14 - i * .5), null, c); s.line(Math.round(x) + 1, Math.round(y), Math.round(x + 10 - i * .3), Math.round(y + 14 - i * .5), null, i % 3 === 0 ? '#f0c040' : '#8a7a64'); }
      for (const [x, y] of [[48, 22], [49, 23], [50, 22], [12, 48]]) s.fix(x, y, '#4a3c30'); }), sparks([10, 12, 2], [58, 54, 1])),
  /* the Hollow Crown: a beast's skull in grave-dark stone, empty eyes, a gold tooth */
  hollow: () => layers(slab('#4a4058', SLAB, 8), s => { ball(s, C, 32, 13, 11, FOS); s.poly([[C - 8, 38], [C + 8, 38], [C + 6, 50], [C - 6, 50]], FOS); },
    loose(s => { for (const sd of [-1, 1]) inEll(C + sd * 5, 33, 3.4, 3.2, (x, y) => s.fix(x, y, '#2a2230')); px(s, [[31, 42], [33, 42], [32, 43]], '#3a3040'); for (let x = 27; x <= 38; x += 2) { s.fix(x, 48, '#6a5a4a'); } s.fix(30, 49, '#e2a92a'); s.fix(30, 50, '#e2a92a'); px(s, [[24, 25], [25, 24], [26, 24]], '#fff4d8'); s.line(36, 22, 39, 28, null, '#8a7a60'); }), sparks([8, 12, 2], [58, 16, 1])),
};
for (const [k, f] of Object.entries(SURVEY)) BIG['rare_survey_' + k] = f;

/* ================= heirlooms and stolen goods ================= */
const SILVER = rp('#c8ccd4', { hi: .5, gl: .88 }), IRON = rp('#6a6a74'), FLAME = rp('#ffb040', { hi: .5, gl: .9 });
const flame = (s, x, y, h = 7) => { inEll(x, y, 2.6, h * .55, (X, Y, nx, ny) => s.fix(X, Y, ny < -.3 ? '#fff8d0' : Math.abs(nx) > .55 ? '#ff8a20' : '#ffd060')); s.fix(Math.round(x - .5), Math.round(y - h * .7), '#ffe8a0'); };
Object.assign(BIG, {
  /* the ancient ring slab: a thick round slice off the ancient tree, four hundred rings and a crack, the bark round its edge */
  heir_ring_slab: () => layers(s => { const bark = rp('#6a4628'); inEll(C, 42, 27, 15, (x, y, nx, ny) => { if (y >= 38) s.tone(x, y, bark, nx < -.5 ? 2 : nx > .5 ? 1 : 2); }); s.rect(6, 34, 54, 9, bark); for (let x = 7; x < 59; x += 3) for (let y = 36; y < 56; y += 2) { const p = s.at(x, y); if (p && p.r === bark) s.tone(x, y, bark, 1); } },
    s => { const w = rp('#d8a868', { hi: .4 }); inEll(C, 33, 26, 14, (x, y, nx, ny) => s.tone(x, y, w, ny < -.6 ? 3 : 2)); },
    loose(s => { for (let k = 1; k < 26; k++) { const r = k, ry = k * 14 / 26; for (let a = 0; a < 120; a++) { const t = a / 120 * Math.PI * 2, x = Math.round(32 + Math.cos(t) * r * (1 + .04 * Math.sin(t * 3 + k))), y = Math.round(33 + Math.sin(t) * ry); if (k % 2 === 0) s.fix(x, y, k % 6 === 0 ? '#8a5a30' : '#b88850'); } }
      px(s, [[32, 33], [33, 33], [32, 34]], '#5a3418'); s.line(34, 33, 44, 26, null, '#4a2a14'); s.line(44, 26, 50, 25, null, '#4a2a14'); px(s, [[18, 24], [19, 23], [20, 23]], '#fff0c8'); }), sparks([8, 12, 2], [58, 14, 1])),
  /* the lamp from the deep: an old iron miner's lamp, its glass still glowing, a hook to hang it */
  heir_deep_lamp: () => layers(s => { tube(s, [[22, 16, 2], [24, 8, 2], [C, 5, 2], [41, 8, 2], [43, 16, 2]], IRON); },
    s => { s.poly([[22, 16], [43, 16], [41, 20], [24, 20]], IRON); s.rect(20, 50, 25, 6, IRON); s.poly([[18, 56], [47, 56], [44, 59], [21, 59]], IRON); },
    s => { const gl = rp('#ffd060', { hi: .5, gl: .95 }); inEll(C, 35, 11, 15, (x, y, nx, ny) => { if (y > 20 && y < 50) s.tone(x, y, gl, A.sphere(nx * .7, ny * .6)); }); },
    s => { for (const x of [23, 31, 33, 41]) s.rect(x, 20, 2, 30, IRON); },
    loose(s => { flame(s, 32.5, 37, 9); for (const [x, y] of [[10, 30], [12, 40], [54, 32], [52, 44], [9, 35], [56, 38]]) s.fix(x, y, '#ffe8a0'); px(s, [[24, 23], [24, 24]], '#fff8e0'); px(s, [[22, 51], [23, 51]], '#a8a8b8'); }), sparks([10, 10, 2])),
});

/* ================= legends: the named thing, cast in moon-silver with opal fire ================= */
const MOON = rp('#a88ae0', { hi: .5, gl: .85 }), MOONP = rp('#d6c8f8', { hi: .5, gl: .9 }), MOOND = rp('#7a60b8', { hi: .5, gl: .8 }), FIRE = ['#ff9ac0', '#ffd27a', '#9ef0c0', '#8ad0ff'];
/* opal fire: a few bright flecks on the drawing's inner pixels, and the four corner sparks every legend carries */
const legend = (seed, ...ls) => { const s = layers(...ls), base = s.render(), out = base.slice(), inner = [];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x, v = base[i]; if (v && [MOON.base, MOON.hi, MOONP.base, MOONP.lo, MOOND.hi].includes(v) && base[i - 1] && base[i + 1] && base[i - N] && base[i + N]) inner.push(i); }
  for (let k = 0; k < 7 && inner.length; k++) { const j = hash(seed, k, 9) % inner.length, i = inner.splice(j, 1)[0]; out[i] = FIRE[(seed + k) % 4]; if (inner.length && k % 2 === 0) { const n = inner.indexOf(i + 1); if (n >= 0) { out[i + 1] = FIRE[(seed + k + 1) % 4]; inner.splice(n, 1); } } }
  const t = Spr(N, N); t.render = () => out.slice(); const lay = Spr(N, N); for (let i = 0; i < out.length; i++) if (out[i]) lay.fix(i % N, (i / N) | 0, out[i]);
  for (const [x, y, a] of [[3, 3, 2], [60, 4, 1], [4, 59, 1], [59, 58, 2]]) twinkle(lay, x, y, a, '#ffffff', '#e8d8ff');
  const r = lay.render({ outline: false }); lay.render = () => r.slice(); return lay; };
const LEGEND = {
  /* the scale of Old Whiskers: a palm-sized scale, its growth ridges in rings and fine rays to the root */
  fishing: () => legend(1, s => { inEll(C, 34, 23, 22, (x, y, nx, ny) => { if (ny < .55) s.tone(x, y, MOON, A.sphere(nx * .9, ny * .9)); }); s.poly([[C - 19, 44], [C + 19, 44], [C + 12, 52], [C - 12, 52]], MOON); },
    loose(s => { for (const k of [6, 11, 16, 20]) for (let a = 0; a < 90; a++) { const t = Math.PI + a / 90 * Math.PI, x = Math.round(32 + Math.cos(t) * k), y = Math.round(44 + Math.sin(t) * k * 1.05); if (s.at(x, y) === null) s.fix(x, y, MOOND.base); }
      for (const dx of [-12, -6, 0, 6, 12]) s.line(32, 48, 32 + dx, 26 + Math.abs(dx) * .6, null, MOONP.base); px(s, [[22, 20], [23, 19], [24, 19], [25, 18]], '#ffffff'); })),
  /* living heartwood: a block of glowing heartwood, the grain showing, a green shoot of spring growing out of it */
  woodcutting: () => legend(2, s => { s.poly([[14, 30], [40, 24], [52, 30], [50, 52], [24, 58], [12, 52]], MOOND); },
    s => { s.poly([[14, 30], [40, 24], [52, 30], [26, 36]], MOONP); },
    s => { tube(s, [[30, 28, 2], [30, 20, 1.8], [28, 12, 1.4]], rp('#6ac85a')); leaf(s, 29, 16, 18, 10, 3.6, rp('#7ad86a')); leaf(s, 29, 13, 40, 6, 3.6, rp('#7ad86a')); },
    loose(s => { for (const k of [3, 6, 9]) for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, x = Math.round(31 + Math.cos(t) * k * 1.6), y = Math.round(30 + Math.sin(t) * k * .5); const p = s.at(x, y); if (p === null) s.fix(x, y, '#9a80d8'); } for (let y = 38; y < 54; y += 4) s.line(16, y, 24, y + 3, null, '#9a7ad8'); for (let y = 36; y < 52; y += 5) s.line(30, y + 2, 48, y - 3, null, '#9a7ad8'); })),
  /* fallen-star iron: a heavy pitted lump of star metal, a crack in it still glowing warm */
  mining: () => legend(3, s => { s.poly([[12, 40], [18, 26], [32, 18], [48, 22], [56, 36], [50, 52], [30, 58], [14, 52]], MOOND); for (const [x, y, r] of [[24, 32, 3], [40, 28, 2.4], [44, 44, 3.2], [26, 48, 2.2], [34, 38, 2]]) inEll(x, y, r, r * .8, (X, Y, nx, ny) => s.tone(X, Y, MOOND, ny < 0 ? 1 : 3)); },
    loose(s => { const z = [[30, 20], [33, 28], [29, 34], [36, 42], [33, 52]]; for (let i = 0; i + 1 < z.length; i++) { s.line(z[i][0], z[i][1], z[i + 1][0], z[i + 1][1], null, '#ffb050'); s.line(z[i][0] + 1, z[i][1], z[i + 1][0] + 1, z[i + 1][1], null, '#ffe8a0'); } for (const [x, y] of [[22, 16], [26, 12], [20, 10]]) s.fix(x, y, '#ffd27a'); px(s, [[20, 28], [21, 27], [22, 26]], '#ffffff'); })),
  /* the guildmaster's signet: a heavy ring, its flat face cut with a crossed key and dagger */
  thieving: () => legend(4, s => { inEll(C, 42, 17, 14, (x, y, nx, ny) => { if (nx * nx + ny * ny > .45) s.tone(x, y, MOON, ny < 0 ? 3 : nx > .4 ? 1 : 2); }); },
    s => { s.poly([[C - 12, 16], [C + 12, 16], [C + 14, 22], [C + 10, 32], [C - 10, 32], [C - 14, 22]], MOONP); },
    s => { s.poly([[C - 9, 19], [C + 9, 19], [C + 10, 23], [C + 7, 29], [C - 7, 29], [C - 10, 23]], MOOND); },
    loose(s => { s.line(26, 21, 38, 28, null, '#e8e0ff'); s.line(38, 21, 26, 28, null, '#e8e0ff'); px(s, [[25, 20], [26, 20], [25, 21], [39, 20], [38, 20]], '#ffffff'); px(s, [[22, 17], [23, 17], [21, 18]], '#ffffff'); })),
  /* the tin of heirloom seeds: a round tin with its lid off, a label in a hand nobody can read, seeds spilling */
  farming: () => legend(5, s => { inEll(C - 2, 52, 18, 5, (x, y) => s.dot(x, y, MOON)); s.rect(13, 30, 35, 22, MOON); paint(s, MOON, x => x < 18, 3); paint(s, MOON, x => x > 42, 1); },
    s => { inEll(C - 2, 30, 18, 5, (x, y, nx, ny) => s.tone(x, y, MOOND, ny < 0 ? 1 : 2)); },
    s => { s.rect(16, 36, 29, 10, MOONP); },
    s => { inEll(50, 22, 10, 4, (x, y, nx, ny) => s.tone(x, y, MOON, ny < 0 ? 3 : 2)); s.rect(40, 22, 21, 3, MOON); },
    loose(s => { for (let x = 19; x < 42; x += 2) s.fix(x, 40 + (x % 3 ? 0 : 1), '#5a4090'); for (let x = 20; x < 38; x += 3) s.fix(x, 43, '#5a4090'); for (const [x, y] of [[24, 28], [30, 27], [36, 28], [27, 30], [56, 52], [58, 56], [52, 57], [8, 56]]) { s.fix(x, y, '#e8c890'); s.fix(x + 1, y, '#b88a50'); } })),
  /* the antler of the white stag: a pale shed antler with its tines, the burr at its base */
  hunting: () => legend(6, s => { tube(s, [[14, 56, 8], [20, 46, 7], [28, 34, 6], [36, 22, 5], [44, 12, 3.6], [50, 6, 2.2]], MOONP); for (const p of [[[20, 46, 4.4], [10, 40, 3], [6, 32, 1.8]], [[28, 34, 4], [22, 24, 3], [21, 15, 1.8]], [[36, 22, 3.6], [46, 24, 2.6], [55, 20, 1.6]], [[42, 15, 3], [40, 5, 1.6]]]) tube(s, p, MOONP); ridges(s, [[14, 56, 8], [20, 46, 7], [28, 34, 6]], MOONP, 3); },
    s => { ball(s, 13, 57, 8, 5, MOON); }, loose(s => { for (const [x, y] of [[9, 57], [13, 55], [17, 58], [11, 59]]) s.fix(x, y, '#7a60b8'); px(s, [[16, 43], [24, 31], [32, 19]], '#ffffff'); })),
  /* the letter with the perfect recipe: a folded sheet, gravy-stained, the key line underlined three times */
  cooking: () => legend(7, s => { s.poly([[10, 18], [50, 12], [54, 52], [14, 58]], MOONP); },
    s => { s.poly([[10, 18], [50, 12], [32, 34]], MOON); },
    loose(s => { for (let k = 0; k < 6; k++) s.line(16 + k * .3, 38 + k * 3, 46 - k * .2, 34 + k * 3, null, '#7a60b8'); for (let k = 0; k < 3; k++) s.line(18, 49 + k * 2, 40, 46 + k * 2, null, '#c04a6a');
      inEll(44, 46, 5, 3.4, (x, y) => s.fix(x, y, (x + y) % 3 ? '#8a5a2a' : '#a8743a')); inEll(32, 30, 3, 3, (x, y) => s.fix(x, y, '#c04a6a')); s.fix(31, 29, '#ff9ac0'); px(s, [[14, 20], [15, 20], [16, 19]], '#ffffff'); })),
  /* Edda's maker's mark: the steel punch she signed with, its head mushroomed from the hammer, and the mark it strikes */
  smithing: () => legend(8, s => { s.poly([[34, 6], [44, 6], [43, 40], [35, 40]], MOON); ball(s, 39, 6, 8, 3.4, MOON); s.poly([[35, 40], [43, 40], [41, 46], [37, 46]], MOON); paint(s, MOON, x => x < 37, 3); paint(s, MOON, x => x > 41, 1); },
    s => { s.poly([[6, 46], [30, 42], [34, 56], [10, 60]], MOOND); },
    loose(s => { const e = [[16, 48], [16, 54], [17, 48], [18, 48], [19, 48], [17, 51], [18, 51], [17, 54], [18, 54], [19, 54], [22, 47], [23, 50], [24, 53], [25, 50], [26, 47]]; for (const [x, y] of e) s.fix(x, y, '#e8e0ff'); for (let y = 12; y < 38; y += 4) s.line(35, y, 42, y + 1, null, '#8a70c8'); px(s, [[33, 5], [34, 4], [35, 4]], '#ffffff'); })),
  /* the mended relic brooch: an oval brooch round a stone, three fine seams where it was broken and put back */
  crafting: () => legend(9, s => { inEll(C, 36, 22, 17, (x, y, nx, ny) => s.tone(x, y, MOON, A.sphere(nx, ny))); },
    s => { for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; ball(s, C + Math.cos(t) * 18, 36 + Math.sin(t) * 13.5, 2.2, 2.2, MOONP); } },
    s => { inEll(C, 36, 9, 8, (x, y, nx, ny) => s.tone(x, y, rp('#5ab0d8', { hi: .5, gl: .9 }), A.sphere(nx, ny))); },
    loose(s => { for (const z of [[[32, 20], [30, 25], [33, 28]], [[14, 40], [20, 38], [24, 41]], [[44, 46], [42, 50], [46, 53]]]) for (let i = 0; i + 1 < z.length; i++) s.line(z[i][0], z[i][1], z[i + 1][0], z[i + 1][1], null, '#ffd27a'); px(s, [[28, 32], [29, 32], [28, 33]], '#ffffff'); })),
  /* the little figurehead: a carved woman leaning forward off a scroll, hair blown back, a look of Ilsa about her */
  carpentry: () => legend(10, s => { s.poly([[12, 58], [48, 58], [52, 50], [18, 48]], MOOND); ball(s, 14, 53, 4, 4, MOOND); },
    s => { s.poly([[22, 12], [34, 9], [42, 16], [44, 26], [48, 38], [42, 42], [36, 30], [32, 22]], MOOND); },
    s => { s.poly([[20, 50], [22, 36], [26, 28], [34, 26], [42, 32], [44, 50]], MOON); },
    s => { ball(s, 27, 20, 8, 9, MOONP); s.poly([[19.5, 19], [16.5, 22.5], [19.5, 24]], MOONP); },
    s => { s.poly([[24, 34], [36, 38], [40, 42], [28, 42]], MOONP); },
    loose(s => { px(s, [[22, 18], [23, 18]], '#3a2a5a'); s.fix(21, 26, '#7a60b8'); s.fix(22, 26, '#7a60b8'); for (let k = 0; k < 3; k++) s.line(35 + k * 3, 14 + k * 2, 40 + k * 3, 34 + k * 2, null, '#9a80d8'); for (let x = 20; x < 46; x += 4) s.fix(x, 54, '#9a80d8'); px(s, [[23, 13], [24, 12], [25, 12]], '#ffffff'); })),
  /* the phial of panacea: a slim stoppered phial, the drop inside glowing every colour */
  herbalism: () => legend(11, s => { s.rect(27, 6, 11, 7, rp('#9a7a5a')); },
    s => { s.rect(29, 12, 7, 12, MOONP); inEll(C, 40, 13, 17, (x, y, nx, ny) => { if (y > 22) s.tone(x, y, MOONP, A.sphere(nx, ny)); }); },
    s => { inEll(C, 44, 10, 11, (x, y, nx, ny) => { if (y > 37) s.tone(x, y, rp('#9ef0c0', { hi: .5, gl: .9 }), A.sphere(nx * .7, ny * .7)); }); },
    loose(s => { for (let x = 23; x <= 42; x++) { const p = s.at(x, 38); if (p) s.fix(x, 38, '#ffffff'); } for (const [x, y, c] of [[28, 44, '#ff9ac0'], [36, 48, '#ffd27a'], [32, 52, '#8ad0ff'], [30, 49, '#ffffff']]) s.fix(x, y, c); px(s, [[24, 30], [24, 31], [25, 29]], '#ffffff'); s.line(25, 20, 26, 6, null, '#c0a880'); })),
  /* the first enchanter's sigil: a heavy round seal, its rune cut deep and glowing, humming rings round it */
  enchanting: () => legend(12, s => { inEll(C, 34, 21, 21, (x, y, nx, ny) => s.tone(x, y, MOON, A.sphere(nx, ny))); },
    s => { inEll(C, 34, 15, 15, (x, y, nx, ny) => s.tone(x, y, MOOND, ny < -.5 ? 1 : 2)); },
    loose(s => { const g = '#8ad0ff', w = '#e8f8ff'; s.line(32, 22, 32, 46, null, w); s.line(24, 28, 40, 40, null, g); s.line(40, 28, 24, 40, null, g); s.line(26, 34, 38, 34, null, w); for (const [x, y] of [[32, 22], [32, 46], [24, 28], [40, 40]]) inEll(x + .5, y + .5, 1.6, 1.6, (X, Y) => s.fix(X, Y, w));
      for (let a = 0; a < 60; a++) { const t = a / 60 * Math.PI * 2; if (a % 5 < 2) s.fix(Math.round(32 + Math.cos(t) * 26), Math.round(34 + Math.sin(t) * 26), '#c8b8ff'); } px(s, [[20, 22], [21, 21], [22, 20]], '#ffffff'); })),
  /* the ghost ship's bell: a ship's bell on its crown, the rope hanging, pale wisps of something that rang it */
  sailing: () => legend(13, s => { tube(s, [[26, 8, 2.4], [C, 4, 2.4], [39, 8, 2.4]], MOOND); },
    s => { s.poly([[24, 12], [41, 12], [44, 34], [50, 46], [15, 46], [21, 34]], MOON); ball(s, C, 14, 9, 4, MOON); paint(s, MOON, (x, y) => y > 41, 3); },
    s => { inEll(C, 46, 17.5, 3, (x, y) => s.dot(x, y, MOOND)); },
    s => { tube(s, [[C, 46, 2], [C - 1, 54, 2], [C + 1, 60, 2.4]], rp('#c8b89a')); },
    loose(s => { for (let k = 0; k < 3; k++) for (let j = 0; j < 10; j++) s.fix(Math.round(8 + k * 22 + Math.sin(j * .9 + k) * 2), 52 - j * 4 + k * 3 - (k === 1 ? 30 : 0), j < 4 ? '#e8e0ff' : '#b8a8e0'); for (const y of [20, 28]) s.line(23, y, 42, y, null, '#7a60b8'); px(s, [[24, 16], [24, 17], [23, 22], [22, 30]], '#ffffff'); })),
  /* the map of the first road: an unrolled map between two rolls, the road dotted from town to town */
  exploration: () => legend(14, s => { s.rect(12, 16, 40, 36, MOONP); },
    s => { for (const x of [10, 54]) { s.rect(x - 4, 12, 8, 44, MOON); ball(s, x, 12, 4, 2, MOON); ball(s, x, 56, 4, 2, MOOND); } },
    loose(s => { const road = [[16, 46], [22, 40], [26, 42], [30, 34], [36, 32], [40, 24], [46, 20]]; for (let i = 0; i + 1 < road.length; i++) { const [a, b] = road[i], [c, d] = road[i + 1]; for (let k = 0; k <= 6; k += 2) s.fix(Math.round(a + (c - a) * k / 6), Math.round(b + (d - b) * k / 6), '#7a60b8'); }
      for (const [x, y] of [[16, 46], [26, 42], [36, 32], [46, 20]]) { px(s, [[x, y], [x + 1, y], [x, y - 1], [x + 1, y - 1]], '#c04a6a'); } for (const [x, y] of [[20, 24], [24, 22], [42, 44], [46, 42]]) { s.fix(x, y, '#8a9ad8'); s.fix(x + 1, y + 1, '#8a9ad8'); } px(s, [[8, 16], [8, 17], [8, 18]], '#ffffff'); })),
  /* the index nobody finished: a fat first volume, tabs sticking out of its pages, the A on the cover and nothing after */
  research: () => legend(15, s => { for (let i = 0; i < 6; i++) s.rect(50, 16 + i * 6, 6, 4, [MOONP, rp('#ff9ac0'), rp('#9ef0c0'), rp('#8ad0ff'), rp('#ffd27a'), MOONP][i]); },
    s => { s.poly([[14, 12], [50, 10], [52, 56], [16, 58]], MOONP); for (let y = 14; y < 56; y += 2) paint(s, MOONP, (x, Y) => Y === y && x > 46, 1); },
    s => { s.poly([[10, 12], [46, 8], [48, 54], [12, 58]], MOOND); s.rect(8, 12, 6, 46, MOON); },
    s => { s.poly([[22, 20], [40, 18], [41, 30], [23, 32]], MOONP); },
    loose(s => { const a = [[29, 28], [30, 26], [31, 24], [32, 22], [33, 24], [34, 26], [35, 28], [30, 25], [31, 25], [32, 25], [33, 25], [34, 25]]; for (const [x, y] of a) s.fix(x, y, '#5a4090'); for (const y of [20, 44]) s.line(9, y, 13, y, null, '#e8e0ff'); px(s, [[12, 10], [13, 10]], '#ffffff'); })),
  /* the first collar: a little worn collar buckled shut, a heart-shaped tag and a tiny bell */
  beastmastery: () => legend(16, s => { inEll(C, 32, 22, 12, (x, y, nx, ny) => { if (nx * nx + ny * ny > .55) s.tone(x, y, MOOND, ny < 0 ? 3 : nx > .5 ? 1 : 2); }); },
    s => { s.rect(10, 28, 9, 9, MOONP); },
    s => { s.poly([[C - 6, 44], [C - 1, 42], [C, 44], [C + 1, 42], [C + 6, 44], [C, 54]], MOON); ball(s, C - 3, 44, 3.4, 3, MOON); ball(s, C + 3, 44, 3.4, 3, MOON); },
    s => { ball(s, 46, 44, 4, 4, MOONP); },
    loose(s => { px(s, [[12, 30], [13, 30], [14, 30], [12, 34], [13, 34], [14, 34]], '#4a3080'); s.line(14, 30, 14, 34, null, '#4a3080'); s.fix(46, 46, '#3a2a5a'); s.line(32, 40, 32, 42, null, '#7a60b8'); for (let x = 18; x < 48; x += 4) s.fix(x, 22, '#c8b8ff'); px(s, [[30, 44], [31, 44]], '#ffffff'); })),
  /* the champion's knuckle wrap: a roll of old hand wrap, the end trailing loose, still shaped to a fist */
  melee: () => legend(17, s => { tube(s, [[30, 46, 6], [42, 50, 5], [50, 56, 4.4], [58, 54, 4]], MOONP); for (let x = 33; x < 58; x += 4) paint(s, MOONP, (X, Y) => X === x, 1); },
    s => { inEll(26, 34, 15, 17, (x, y, nx, ny) => s.tone(x, y, MOON, A.sphere(nx, ny))); },
    loose(s => { for (let k = 0; k < 7; k++) for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, x = Math.round(25.5 + Math.cos(t) * (14 - k * 2) * .95), y = Math.round(33.5 + Math.sin(t) * (16 - k * 2.2)); if (k % 2 === 0 && (a + k) % 3) s.fix(x, y, '#7a60b8'); } inEll(26, 34, 3, 3, (x, y) => s.fix(x, y, '#5a4090')); for (const [x, y] of [[46, 52], [52, 55]]) s.fix(x, y, '#a07a60'); px(s, [[17, 24], [18, 23], [19, 22]], '#ffffff'); })),
  /* the arrow that came back: an old arrow, its fletching ragged, moss growing on the shaft */
  ranged: () => legend(18, s => { for (const [a, b] of [[-1, 1], [1, -1]]) s.poly([[12, 54], [16 + a * 7, 48 + b * 7], [22 + a * 6, 42 + b * 6], [20, 46]], MOOND); },
    s => { tube(s, [[6, 60, 2.4], [50, 16, 2.2]], MOONP); },
    s => { s.poly([[46, 12], [58, 2], [55, 14], [50, 22]], MOON); },
    s => { for (const [x, y, r] of [[26, 40, 3.4], [32, 34, 2.6], [22, 45, 2.2]]) ball(s, x, y, r, r * .8, rp('#6ab84a')); },
    loose(s => { for (const [x, y] of [[25, 38], [31, 33], [28, 42]]) s.fix(x, y, '#c8f0a0'); px(s, [[53, 7], [54, 6]], '#ffffff'); for (const [x, y] of [[10, 52], [14, 48], [18, 44]]) s.fix(x, y, '#c8b8ff'); })),
  /* a spark that would not go out: a stoppered jar, the spark inside throwing light on the glass */
  magic: () => legend(19, s => { s.rect(20, 10, 25, 6, rp('#9a7a5a')); },
    s => { s.rect(22, 15, 21, 4, MOONP); s.poly([[18, 20], [47, 20], [49, 28], [48, 52], [44, 57], [21, 57], [17, 52], [16, 28]], MOONP); },
    loose(s => { inEll(C, 38, 9, 9, (x, y, nx, ny) => { const d = nx * nx + ny * ny; if (d < .25) s.fix(x, y, '#fff8e0'); else if (d < .55) s.fix(x, y, '#ffd27a'); else if ((x + y) % 2) s.fix(x, y, '#ff9ac0'); });
      for (const [dx, dy] of [[0, -13], [0, 13], [-13, 0], [13, 0], [-9, -9], [9, 9], [9, -9], [-9, 9]]) s.fix(32 + dx, 38 + dy, '#ffe8a0'); s.line(20, 24, 20, 50, null, '#ffffff'); s.line(21, 22, 23, 22, null, '#ffffff'); })),
  /* the founder's lap stone: a smooth river stone worn to a hand's shape, a pale band round it, a thumb hollow */
  athletics: () => legend(20, s => { inEll(C, 38, 24, 17, (x, y, nx, ny) => s.tone(x, y, MOON, A.sphere(nx * .9, ny))); },
    loose(s => { inEll(C, 38, 24, 17, (x, y, nx, ny) => { const b = nx * .6 + ny; if (Math.abs(b - .1) < .12) s.fix(x, y, '#e8e0ff'); else if (Math.abs(b - .1) < .2) s.fix(x, y, '#c8b8f0'); }); inEll(25, 33, 5, 3.4, (x, y, nx, ny) => s.fix(x, y, ny < 0 ? '#7a60b8' : '#b8a0e8')); px(s, [[20, 26], [21, 25], [22, 25], [23, 24]], '#ffffff'); })),
  /* the dented tankard: a lidded tankard with a big dent in its side where it turned a blade */
  veteran: () => legend(21, s => { tube(s, [[44, 22, 4], [54, 26, 4], [55, 40, 4], [44, 46, 4]], MOOND); },
    s => { s.rect(14, 18, 32, 38, MOON); paint(s, MOON, x => x < 19, 3); paint(s, MOON, x => x > 41, 1); for (const y of [22, 50]) paint(s, MOON, (x, Y) => Y === y || Y === y + 1, 3); },
    s => { inEll(30, 18, 18, 4, (x, y, nx, ny) => s.tone(x, y, MOONP, ny < 0 ? 3 : 2)); ball(s, 46, 14, 3, 3, MOONP); },
    loose(s => { inEll(26, 36, 6, 5, (x, y, nx, ny) => s.fix(x, y, nx + ny < -.2 ? '#5a4090' : nx + ny > .5 ? '#e8e0ff' : '#8a70c8')); s.line(20, 34, 32, 38, null, '#4a3080'); px(s, [[16, 26], [16, 27], [16, 28], [16, 29]], '#ffffff'); })),
};
for (const [k, f] of Object.entries(LEGEND)) BIG['legend_' + k] = f;

for (const [id, f] of Object.entries(BIG)) A.ITEM_BIG[id] = f;
A.ITEM_BIG_misc = Object.keys(BIG);
})();
