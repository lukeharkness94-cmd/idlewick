/* Thieving's burglaries and heists, drawn at real size (owner, 12 Dec 2026: "the cottage is far too small ... consider
   actual house sizing!"; js/thieving_jobs.js has the rules, D.BURGLE_PLAN and D.HEIST_LOCK the rooms and the locks).
   The work scene is 240 x 100 district px at 3x with the hero 1.83 m tall (31 drawn rows), so a metre is 31 / 1.83 =
   16.9 district px (about 51 design px) and the scene stands 5.9 m tall. Everything here is drawn in metres at that
   scale and at the scene's own fine detail (A.fineK(3)): a cottage door is 2 m, a window sill 0.9 m, a single storey's
   eaves 2.7 m and its ridge 5.5 m, a two-storey house cropped at its roof, a strongbox 0.5 m on a 0.75 m table, a safe's
   dial at chest height, a vault door 2.4 m. A building is seen as a cutaway with its front wall taken off: back wall,
   floors, the stair, the furniture of each room, and the side walls with the door and the window the hero comes in by.
   - The set is a canvas behind the hero in the work scene, its ground on the scene's ground line, cropped by the frame
     and never shrunk; a building wider than the frame pans to keep the hero in view.
   - The hero walks from the door (window, roof) to each room's furniture in the side-on stride, climbs the stair, and
     works the furniture with the work rig (js/work_rig.js rifle, rifle_lo, rifle_hi); a room already done this job
     stays emptied (drawers out, lid up) until the job starts again at the door.
   - A heist is one lock in its room: the dial or the pick turns with each try, the lock's tumbler pins show what is
     learned (lit), the next one jiggles, a learned one clicks in with a flash, and the door or lid swings open when the
     lock opens (Q.emit 'tumbler', 'thiefopen').
   - The cards (64 x 64, A.NODE_BIG 'thieve:<id>') are the same buildings from outside and the same locks close up.
   Presentation only: nothing here changes the save or a roll; nothing runs in a simulation, forecast or hidden window;
   under calm and reduced motion the hero stands at the current room and nothing moves. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !D || !D.BURGLE_PLAN) return;
const { ramp, mix } = A;
const MPX = 31 / 1.83; /* district px a metre */
const RB = (Q.REAL_SIZE && Q.REAL_SIZE.BUILDING) || {}, RL = (Q.REAL_SIZE && Q.REAL_SIZE.LOCK) || {}; /* js/real_size.js */
const STOREY = RB.storey || 2.6, SLAB = RB.slab || .24, WALL = RB.wall || .3, DOORH = RB.door || 2.0, DOORW = RB.doorW || .9, SILL = RB.sill || .9, TABLE = RB.table || .75;
const hh = (x, y, k = 0) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 1442695041)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const rp = (c, o) => ramp(c, o);

/* ---------- the looks: each town's way of building ---------- */
const LOOKS = {
  cottage: { ext: '#e4d9bf', extK: 'plaster', beam: '#6a4428', inn: '#c9b690', innK: 'plaster', dado: '#7a5636', floor: '#8a6440', roof: '#c49a4c', roofK: 'thatch', base: '#7e7a70', ridge: 5.5 },
  mill: { ext: '#e9e0ca', extK: 'plaster', beam: '#74482a', inn: '#d2c19c', innK: 'plaster', dado: '#86573a', floor: '#93683f', roof: '#b4503a', roofK: 'tile', base: '#8a8478', ridge: 8.4 },
  granary: { ext: '#86603a', extK: 'planks', beam: '#5a3c22', inn: '#6e4e30', innK: 'planks', floor: '#8a6640', roof: '#b8984e', roofK: 'thatch', base: '#8e887c', ridge: 8.8 },
  shack: { ext: '#6f7a72', extK: 'planks', beam: '#4a4438', inn: '#5c6258', innK: 'planks', floor: '#6a5a44', roof: '#5a4e40', roofK: 'planks', base: '#4a4038', ridge: 4.9, water: true },
  harbour: { ext: '#98a0aa', extK: 'stone', beam: '#4a4a52', inn: '#c0b8a8', innK: 'plaster', dado: '#4e5e70', floor: '#87664a', roof: '#4a5a78', roofK: 'slate', base: '#6a6e74', ridge: 8.6 },
  fort: { ext: '#8a8a92', extK: 'stone', beam: '#3e3e46', inn: '#73737c', innK: 'stone', floor: '#66666e', roof: '#3e4654', roofK: 'slate', base: '#5e5e66', ridge: 8.6 },
  hut: { ext: '#6a5a3c', extK: 'wattle', beam: '#3e3020', inn: '#5a4a32', innK: 'wattle', floor: '#4a3c2a', roof: '#5e6e3a', roofK: 'thatch', base: '#3e3428', ridge: 5.2 },
  cave: { ext: '#5e3a30', extK: 'rock', inn: '#4a2e28', innK: 'rock', floor: '#3a2420', glow: '#f08030' },
  abbey: { ext: '#d4d0c2', extK: 'stone', beam: '#5a5a62', inn: '#c6c0b0', innK: 'plaster', dado: '#6a5a8a', floor: '#a49c8a', roof: '#4a5a78', roofK: 'slate', base: '#9a9488', ridge: 8.6 },
  vault: { ext: '#4c4858', extK: 'stone', inn: '#433f50', innK: 'stone', floor: '#363240', arch: true },
  basalt: { ext: '#4e4442', extK: 'stone', beam: '#2e2626', inn: '#6a4a3a', innK: 'brick', floor: '#5a4034', roof: '#3a3030', roofK: 'slate', base: '#3e3634', ridge: 5.8 },
};
const WOOD = '#7a5030', DARKWOOD = '#5a3a22', IRON = '#5e6068', BRASS = '#d6a032', GOLD = '#e8b838', CLOTH = '#7a3a3a', LINEN = '#e8dcc0';

/* ---------- a pen in metres over a sprite (fine px): x from the building's inner left, y up from the ground ---------- */
const pen = (spr, u, ox, gy) => {
  const X = m => Math.round(ox + m * u), Y = m => Math.round(gy - m * u);
  const g = {
    spr, u, X, Y, W: spr.w, H: spr.h,
    box(x, y, w, h, r) { const a = X(x), b = X(x + w), c = Y(y + h), d = Y(y); spr.rect(a, c, Math.max(1, b - a), Math.max(1, d - c), r); return g; },
    tone(x0, y0, x1, y1, r, lv) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < spr.w && y < spr.h) spr.tone(x, y, r, lv); },
    hline(x, y, w, r, lv) { const a = X(x), b = X(x + w) - 1, yy = Y(y); g.tone(a, yy, b, yy, r, lv); },
    vline(x, y, h, r, lv) { const xx = X(x), a = Y(y + h), b = Y(y) - 1; g.tone(xx, a, xx, b, r, lv); },
    fix(x, y, c) { spr.fix(X(x), Y(y), c); },
    fixbox(x, y, w, h, c) { const a = X(x), b = X(x + w), cc = Y(y + h), d = Y(y); for (let j = cc; j < d; j++) for (let i = a; i < b; i++) spr.fix(i, j, c); },
    poly(pts, r) { spr.poly(pts.map(([x, y]) => [ox + x * u, gy - y * u]), r); return g; },
    ell(cx, cy, rx, ry, r, o) { spr.ell(ox + cx * u, gy - cy * u, Math.max(.6, rx * u), Math.max(.6, ry * u), r, o); return g; },
    line(x0, y0, x1, y1, r, c) { spr.line(X(x0), Y(y0), X(x1), Y(y1), r, c); return g; },
    /* a whole-pixel line at least one fine px wide, `t` metres thick */
    bar(x0, y0, x1, y1, t, r) { const n = Math.max(1, Math.ceil(t * u)); for (let i = 0; i < n; i++) spr.line(X(x0) + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? i : 0), Y(y0) + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : i), X(x1) + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? i : 0), Y(y1) + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : i), r); return g; },
  };
  return g;
};
/* textures laid over a box already filled with ramp r (tones: 1 shade, 3 light) */
const TEX = {
  plaster(g, x, y, w, h, r, s = 1) { const a = g.X(x), b = g.X(x + w) - 1, c = g.Y(y + h), d = g.Y(y) - 1; for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const v = hh(i, j, s); if (v < .035) g.spr.tone(i, j, r, 1); else if (v > .975) g.spr.tone(i, j, r, 3); } },
  planks(g, x, y, w, h, r, s = 2, pw = .2) { const a = g.X(x), b = g.X(x + w) - 1, c = g.Y(y + h), d = g.Y(y) - 1, step = Math.max(3, Math.round(pw * g.u));
    for (let i = a; i <= b; i++) { const k = (i - a) % step; if (k === 0) g.tone(i, c, i, d, r, 1); else if (k === 1) g.tone(i, c, i, d, r, 3); }
    for (let n = 0; n < (b - a) * (d - c) / 900; n++) { const i = a + Math.floor(hh(n, 1, s) * (b - a)), j = c + Math.floor(hh(n, 2, s) * (d - c)); g.tone(i, j, i + 1, j + Math.max(1, Math.round(g.u * .06)), r, 1); } },
  boards(g, x, y, w, h, r, s = 3) { const a = g.X(x), b = g.X(x + w) - 1, c = g.Y(y + h), d = g.Y(y) - 1, bw = Math.max(5, Math.round(g.u * .9)); /* floorboards seen edge-on: joints along the run */
    for (let j = c; j <= d; j++) { const off = ((j - c) % 3) * Math.round(bw / 3); for (let i = a; i <= b; i++) if ((i - a + off) % bw === 0) g.spr.tone(i, j, r, 1); } g.tone(a, c, b, c, r, 3); },
  stone(g, x, y, w, h, r, s = 4, ch = .3) { const a = g.X(x), b = g.X(x + w) - 1, c = g.Y(y + h), d = g.Y(y) - 1, H = Math.max(3, Math.round(ch * g.u));
    for (let j = d; j >= c; j--) { const row = Math.floor((d - j) / H), k = (d - j) % H; if (k === H - 1) { g.tone(a, j, b, j, r, 1); continue; } if (k === H - 2) g.tone(a, j, b, j, r, 3);
      let i = a - Math.floor(hh(row, 0, s) * H * 2); while (i <= b) { const bw = Math.round(H * (1.4 + hh(i, row, s) * 1.2)); if (i >= a) { g.spr.tone(i, j, r, 1); if (i + 1 <= b && k < H - 2) g.spr.tone(i + 1, j, r, 3); } i += bw; } }
    TEX.plaster(g, x, y, w, h, r, s + 9); },
  brick(g, x, y, w, h, r, s = 5) { TEX.stone(g, x, y, w, h, r, s, .09); },
  wattle(g, x, y, w, h, r, s = 6) { const a = g.X(x), b = g.X(x + w) - 1, c = g.Y(y + h), d = g.Y(y) - 1, k = Math.max(4, Math.round(g.u * .12));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const v = ((i + j) % (k * 2)), q = hh(i >> 2, j >> 2, s); if (v === 0 || q < .05) g.spr.tone(i, j, r, 1); else if (v === 1 && q > .4) g.spr.tone(i, j, r, 3); } },
  rock(g, x, y, w, h, r, s = 7) { /* broken stone: jittered cells, a crack where two meet, each face lit from the top left */
    const a = g.X(x), b = g.X(x + w) - 1, c = g.Y(y + h), d = g.Y(y) - 1, k = Math.max(6, Math.round(g.u * .42)), pt = (i, j) => [(i + .15 + hh(i, j, s) * .7) * k, (j + .15 + hh(i, j, s + 1) * .7) * k];
    for (let jj = Math.max(0, c); jj <= d; jj++) for (let ii = Math.max(0, a); ii <= b; ii++) { const ci = Math.floor(ii / k), cj = Math.floor(jj / k); let d1 = 1e9, d2 = 1e9, best = null;
      for (let q = -1; q <= 1; q++) for (let o = -1; o <= 1; o++) { const P = pt(ci + o, cj + q), dd = (ii - P[0]) ** 2 + (jj - P[1]) ** 2; if (dd < d1) { d2 = d1; d1 = dd; best = P; } else if (dd < d2) d2 = dd; }
      const edge = Math.sqrt(d2) - Math.sqrt(d1); if (edge < 1.2) g.spr.tone(ii, jj, r, 1); else if (edge < 2.4 && (ii - best[0]) + (jj - best[1]) < 0) g.spr.tone(ii, jj, r, 3); else if (hh(ii, jj, s) < .025) g.spr.tone(ii, jj, r, 1); } },
};
const texture = (g, kind, x, y, w, h, r, s) => (TEX[kind] || TEX.plaster)(g, x, y, w, h, r, s);

/* ---------- furniture, in metres, x its left edge and y the floor it stands on; open: emptied this job ---------- */
const FW = { desk: 1.2, sacks: 1.25, chest: .9, dresser: 1.2, drawers: .9, wardrobe: 1.0, shelf: 1.2, nets: 1.3, smoke: 1.1, cabinet: .9, strongbox: .9, rack: 1.3, crates: 1.2, barrels: 1.1, cauldron: .9, coins: 1.6, geode: 1.1, altar: 1.2,
  bed: 1.9, bunk: 1.9, table: 1.1, stool: .4, chair: .5, hearth: 1.3, sackpile: .9, saddle: .7, barrel: .55, brazier: .5, anvil: .7, bookcase: 1.0, goldpile: .9, bones: .8, crystals: .6, shelfstatic: 1.0,
  window: .8, lamp: .3, picture: .5, banner: .5, torch: .25, herbs: .9, candles: .4, cobweb: .6 };
const WALLITEM = new Set(['window', 'lamp', 'picture', 'banner', 'torch', 'herbs', 'cobweb', 'shelfstatic']);
const legs = (g, x, y, w, h, r, t = .06) => { g.box(x + .04, y, t, h, r); g.box(x + w - .04 - t, y, t, h, r); };
const knob = (g, x, y, c = BRASS) => g.fixbox(x, y, .035, .035, c);
const darkIn = (g, x, y, w, h) => g.box(x, y, w, h, rp('#22181a'));
const coinGlints = (g, x, y, w, n, s) => { for (let i = 0; i < n; i++) { const cx = x + hh(i, s, 3) * w, cy = y + hh(i, s, 4) * .06; g.ell(cx, cy + .02, .045, .025, rp(GOLD, { gl: .8 })); } };
const F = {
  desk(g, x, y, open) { const w = 1.2, top = rp('#8a5a32'), body = rp('#6e4626'); legs(g, x, y, w, .73, body); g.box(x + .7, y, .46, .62, body); TEXdrawer(g, x + .74, y + .44, .38, .14, open);
    g.box(x - .02, y + .72, w + .04, .06, top); g.box(x + .15, y + .78, .32, .02, rp(open ? '#d8ccb0' : LINEN)); g.box(x + .2, y + .8, .06, .07, rp('#2a2430')); g.box(x + .98, y + .78, .05, .16, rp('#efe6d0')); g.fix(x + 1.0, y + .97, '#ffd060');
    if (open) { g.box(x + .3, y + .02, .26, .02, rp(LINEN)); g.box(x + .4, y + .04, .2, .015, rp('#d8ccb0')); } },
  sacks(g, x, y, open) { const s = [rp('#b49a68'), rp('#a88e5e'), rp('#bca474')];
    const sack = (cx, h, r, slit) => { g.poly([[cx - .28, y], [cx + .28, y], [cx + .3, y + h * .55], [cx + .16, y + h * .92], [cx + .06, y + h], [cx - .06, y + h], [cx - .16, y + h * .92], [cx - .3, y + h * .55]], r);
      g.box(cx - .07, y + h - .02, .14, .04, rp('#7a6040')); if (slit) { g.poly([[cx - .12, y + h * .4], [cx + .1, y + h * .5], [cx + .02, y + h * .3]], rp('#3a2a1c')); } };
    sack(x + .3, open ? .55 : .8, s[0], open); sack(x + .9, .72, s[1]); sack(x + .62, open ? .5 : .62, s[2], open);
    if (open) { g.ell(x + .2, y + .03, .24, .05, rp('#d8c890')); g.ell(x + .55, y + .03, .16, .04, rp('#c8b880')); } },
  chest(g, x, y, open) { const w = .9, oak = rp('#8a5a32'), lid = rp('#9a6a3a'), band = rp(IRON, { gl: .7 }); g.box(x, y, w, .42, oak); for (const bx of [.12, .7]) g.box(x + bx, y, .08, .42, band);
    if (open) { darkIn(g, x + .06, y + .34, w - .12, .08); coinGlints(g, x + .1, y + .35, .7, 3, 9); g.box(x, y + .42, w, .36, lid); for (const bx of [.12, .7]) g.box(x + bx, y + .42, .08, .36, band); g.fixbox(x + .38, y + .5, .14, .02, '#2a1a12'); }
    else { g.poly([[x - .02, y + .42], [x + w + .02, y + .42], [x + w - .02, y + .52], [x + w * .5, y + .56], [x + .02, y + .52]], lid); for (const bx of [.12, .7]) g.box(x + bx, y + .42, .08, .12, band); g.box(x + .38, y + .26, .14, .16, rp(BRASS, { gl: .85 })); g.fixbox(x + .44, y + .3, .03, .06, '#2a1a12'); } },
  dresser(g, x, y, open) { const w = 1.2, body = rp('#7e5232'), shelf = rp('#8e6040'), door = rp('#946640'); g.box(x, y, w, .86, body); g.box(x - .03, y + .86, w + .06, .05, shelf);
    g.box(x + .06, y + .91, w - .12, .95, rp('#5a3a22')); for (const sy of [1.25, 1.58]) g.box(x + .04, y + sy, w - .08, .04, shelf); g.box(x - .03, y + 1.86, w + .06, .07, shelf);
    const plates = open ? [.2, .62] : [.2, .48, .76, 1.0]; for (const px of plates) g.ell(x + px, y + 1.42, .1, .12, rp('#e8e4dc')); for (const px of (open ? [.4] : [.3, .62, .9])) g.box(x + px, y + 1.62, .1, .15, rp('#5a7aa0'));
    if (open) { darkIn(g, x + .08, y + .08, w - .16, .7); g.box(x - .26, y + .08, .3, .7, door); g.box(x + w - .04, y + .08, .3, .7, door); g.box(x + .2, y + .1, .14, .1, rp('#c8b890')); }
    else { g.box(x + .08, y + .08, .5, .7, door); g.box(x + .62, y + .08, .5, .7, door); knob(g, x + .52, y + .45); knob(g, x + .66, y + .45); } },
  drawers(g, x, y, open) { const w = .9, body = rp('#7a4e30'), dr = rp('#94643c'); g.box(x, y, w, .9, body); g.box(x - .03, y + .9, w + .06, .05, dr);
    for (let i = 0; i < 3; i++) { const dy = y + .08 + i * .27, out = open ? (2 - i) * .07 + .05 : 0; if (open) darkIn(g, x + .05, dy, w - .1, .22); g.box(x + .05 - out, dy - (out ? .02 : 0), w - .1 + out * .6, .22, rp('#94643c')); knob(g, x + w / 2 - out * .7, dy + .1); }
    g.box(x + .62, y + .95, .14, .2, rp('#c87848')); if (open) { g.box(x - .1, y + .02, .3, .03, rp('#c8b8e0')); } },
  wardrobe(g, x, y, open) { const w = 1.0, body = rp('#6e4428'), door = rp('#865634'); g.box(x, y, w, 1.95, body); g.box(x - .04, y + 1.9, w + .08, .08, door);
    if (open) { darkIn(g, x + .05, y + .1, w - .1, 1.76); g.box(x + .08, y + 1.66, w - .16, .03, rp(IRON)); for (const [cx, c] of [[.25, '#6a4a8a'], [.6, '#3a6a5a']]) g.poly([[x + cx - .12, y + 1.62], [x + cx + .12, y + 1.62], [x + cx + .16, y + .9], [x + cx - .16, y + .9]], rp(c));
      g.box(x - .36, y + .1, .4, 1.76, door); g.box(x + w - .04, y + .1, .4, 1.76, door); }
    else { g.box(x + .06, y + .1, .43, 1.76, door); g.box(x + .51, y + .1, .43, 1.76, door); knob(g, x + .45, y + 1.0); knob(g, x + .53, y + 1.0); } },
  shelf(g, x, y, open) { const w = 1.2, b = rp('#7a5030'); for (const sy of [1.3, 1.68]) { g.box(x, y + sy, w, .04, b); g.box(x + .08, y + sy - .12, .03, .12, b); g.box(x + w - .11, y + sy - .12, .03, .12, b); }
    const items = open ? [[.1, 1.34, '#6a8a5a', .14], [.85, 1.72, '#8a5a8a', .12]] : [[.1, 1.34, '#6a8a5a', .14], [.36, 1.34, '#a86a3a', .2], [.7, 1.34, '#c8b080', .12], [.95, 1.34, '#5a7aa0', .16], [.12, 1.72, '#b8a070', .1], [.4, 1.72, '#8a5a8a', .16], [.75, 1.72, '#d8c8a0', .12]];
    for (const [ix, iy, c, h] of items) { g.box(x + ix, y + iy, .14, h, rp(c)); g.box(x + ix + .03, y + iy + h, .08, .03, rp('#8a6a48')); }
    if (open) { g.poly([[x + .3, y], [x + .5, y], [x + .48, y + .08], [x + .32, y + .1]], rp('#a86a3a')); g.box(x + .7, y, .14, .06, rp('#c8b080')); } },
  nets(g, x, y, open) { const w = 1.3, rope = rp('#a8946a'), net = rp('#8a8a6a'); for (const hx of [.1, .6, 1.1]) g.box(x + hx, y + 1.78, .05, .08, rp(IRON));
    if (!open) { g.poly([[x + .05, y + 1.8], [x + 1.25, y + 1.8], [x + 1.1, y + .7], [x + .7, y + .9], [x + .2, y + .6]], net); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) g.fix(x + .15 + i * .12, y + .8 + j * .16, '#5a5a44');
      for (const fx of [.3, .8]) g.ell(x + fx, y + 1.1, .07, .07, rp('#d8a038')); }
    else { g.ell(x + .6, y + .12, .6, .14, net); for (let i = 0; i < 8; i++) g.fix(x + .1 + i * .14, y + .12, '#5a5a44'); g.ell(x + .3, y + .2, .07, .07, rp('#d8a038')); }
    g.ell(x + 1.15, y + .1, .16, .1, rope); },
  smoke(g, x, y, open) { const w = 1.1, f = rp('#4a3a2a'); g.box(x, y, .06, 1.6, f); g.box(x + w - .06, y, .06, 1.6, f); for (const ry of [1.5, 1.1]) g.box(x, y + ry, w, .04, f);
    const fish = open ? [.3] : [.2, .42, .64, .86]; for (const fx of fish) for (const ry of [1.5, 1.1]) { g.poly([[x + fx - .05, y + ry], [x + fx + .05, y + ry], [x + fx + .06, y + ry - .28], [x + fx, y + ry - .34], [x + fx - .06, y + ry - .28]], rp('#b8783a')); }
    g.ell(x + w / 2, y + .08, .3, .08, rp('#3a2a22')); g.fix(x + w / 2, y + .14, '#f08030'); },
  cabinet(g, x, y, open) { const w = .9, body = rp('#5a3a28'), glass = rp('#6a8aa0'); g.box(x, y, w, 1.7, body); g.box(x - .03, y + 1.66, w + .06, .07, rp('#6e4a30'));
    darkIn(g, x + .07, y + .75, w - .14, .85); for (const sy of [.75, 1.15]) g.box(x + .07, y + sy, w - .14, .03, rp('#7a5a3a'));
    const things = open ? [[.2, .78, '#c8ccd8']] : [[.15, .78, '#c8ccd8'], [.45, .78, GOLD], [.6, 1.18, '#c84860'], [.25, 1.18, '#c8ccd8'], [.5, .78, '#4870c8']]; for (const [tx, ty, c] of things) g.ell(x + tx + .06, y + ty + .08, .06, .08, rp(c, { gl: .85 }));
    if (open) g.box(x + w - .02, y + .75, .24, .85, glass); else { g.box(x + .07, y + .75, w - .14, .85, rp('#8aaac0', { gl: .9 })); g.box(x + .07, y + .75, w - .14, .85, rp('#8aaac0')); for (const [tx, ty, c] of things) g.fix(x + tx + .05, y + ty + .1, c); }
    g.box(x + .07, y + .08, w - .14, .58, rp('#6e4a30')); knob(g, x + w / 2, y + .4); if (!open) { g.box(x + .07, y + .75, w - .14, .85, glass); for (const [tx, ty, c] of things) g.ell(x + tx + .06, y + ty + .08, .05, .07, rp(mix(c, '#8aaac0', .35))); } },
  strongbox(g, x, y, open) { const tb = rp('#7a5030'); legs(g, x, y, .9, .72, tb); g.box(x - .02, y + .72, .94, .05, rp('#8a5a32')); const bx = x + .2, by = y + .77, box = rp('#4e5058', { gl: .75 });
    g.box(bx, by, .5, .26, box); for (const k of [.06, .4]) g.box(bx + k, by, .04, .26, rp('#3a3a44'));
    if (open) { darkIn(g, bx + .04, by + .2, .42, .06); g.box(bx, by + .26, .5, .2, box); g.box(bx + .22, by + .05, .07, .1, rp(BRASS)); g.box(bx + .29, by + .15, .02, .06, rp(BRASS)); }
    else { g.box(bx - .01, by + .26, .52, .06, box); g.box(bx + .2, by + .02, .1, .12, rp(BRASS, { gl: .85 })); g.box(bx + .22, by + .14, .06, .05, rp(IRON)); } },
  rack(g, x, y, open, o = {}) { const w = 1.3, f = rp('#6a4428'); g.box(x, y, .07, 1.7, f); g.box(x + w - .07, y, .07, 1.7, f); g.box(x, y + 1.55, w, .06, f); g.box(x, y + .35, w, .05, f);
    if (o.look === 'granary') { if (!open) { g.poly([[x + .15, y + 1.55], [x + .62, y + 1.55], [x + .7, y + .6], [x + .1, y + .7]], rp('#8a5a3a')); g.poly([[x + .7, y + 1.55], [x + 1.18, y + 1.55], [x + 1.2, y + .8], [x + .72, y + .75]], rp('#a87048')); }
      else g.poly([[x + .7, y + 1.55], [x + 1.18, y + 1.55], [x + 1.2, y + .8], [x + .72, y + .75]], rp('#a87048')); g.box(x + .5, y + 1.5, .2, .05, rp('#3a2a1a')); return; }
    const n = open ? [1] : [0, 1, 2, 3, 4]; for (const i of n) { const sx = x + .18 + i * .24; g.box(sx, y + .4, .035, 1.25, rp('#c8ccd4', { gl: .85 })); g.box(sx - .05, y + .45, .13, .03, rp(BRASS)); g.box(sx - .005, y + .38, .045, .1, rp('#5a3a22')); } },
  crates(g, x, y, open) { const c1 = rp('#a07a48'), c2 = rp('#94703e'); const crate = (cx, cy, w, h, r) => { g.box(cx, cy, w, h, r); g.box(cx, cy, .05, h, rp('#7a5a32')); g.box(cx + w - .05, cy, .05, h, rp('#7a5a32')); g.line(cx + .05, cy + .05, cx + w - .05, cy + h - .05, rp('#7a5a32')); };
    crate(x, y, .7, .5, c1); crate(x + .72, y, .48, .44, c2);
    if (open) { darkIn(g, x + .08, y + .5, .54, .04); for (let i = 0; i < 3; i++) g.box(x + .12 + i * .16, y + .46, .12, .05, rp('#c8ccd4', { gl: .85 })); g.poly([[x + .75, y + .44], [x + .82, y + .44], [x + 1.18, y + .9], [x + 1.1, y + .92]], rp('#a07a48')); }
    else crate(x + .08, y + .5, .56, .42, rp('#ab8452')); },
  barrels(g, x, y, open) { const barrel = (cx, r) => { g.ell(cx, y + .45, .27, .46, r); for (const by of [.15, .75]) g.box(cx - .27, y + by, .54, .04, rp(IRON)); };
    barrel(x + .28, rp('#8a5a30')); barrel(x + .82, rp('#7e5230')); if (open) { g.ell(x + .28, y + .88, .22, .05, rp('#2a2018')); g.poly([[x - .1, y], [x, y], [x + .02, y + .5], [x - .08, y + .48]], rp('#8a5a30')); } else g.ell(x + .28, y + .9, .22, .04, rp('#9a6a3a')); },
  cauldron(g, x, y, open) { const iron = rp('#3a3a40', { gl: .6 }); g.box(x + .15, y, .04, .2, iron); g.box(x + .7, y, .04, .2, iron); g.ell(x + .45, y + .1, .18, .05, rp('#f07030')); g.ell(x + .45, y + .38, .4, .28, iron);
    g.ell(x + .45, y + .6, .32, .06, rp(open ? '#3a5030' : '#5ab040', { gl: .8 })); if (!open) { g.ell(x + .35, y + .7, .05, .05, rp('#8ae070')); g.ell(x + .55, y + .74, .04, .04, rp('#8ae070')); }
    g.line(x + .55, y + .6, x + (open ? .95 : .8), y + (open ? .2 : 1.0), rp('#6a4a2a')); },
  coins(g, x, y, open) { const w = open ? 1.1 : 1.6, h = open ? .32 : .52, gold = rp(GOLD, { gl: .85 }); g.poly([[x, y], [x + w, y], [x + w * .78, y + h * .7], [x + w * .5, y + h], [x + w * .22, y + h * .7]], gold);
    for (let i = 0; i < 26; i++) { const cx = x + .1 + hh(i, 1, 7) * (w - .2), cy = y + .04 + hh(i, 2, 7) * h * .7; g.fix(cx, cy, hh(i, 3, 7) > .5 ? '#fff0a0' : '#a87818'); }
    for (const [cx, c] of [[.3, '#c83a4a'], [.9, '#3a8ad8']]) if (cx < w) g.ell(x + cx, y + .12, .05, .04, rp(c, { gl: .9 })); if (!open) g.box(x + 1.15, y, .3, .22, rp('#8a5a32')); },
  geode(g, x, y, open) { const rock = rp('#4a2e28'); g.poly([[x, y], [x + 1.1, y], [x + 1.0, y + .9], [x + .55, y + 1.15], [x + .1, y + .85]], rock); darkIn(g, x + .2, y + .2, .7, .6);
    const xs = open ? [[.3, .3, .2]] : [[.3, .25, .45], [.5, .2, .6], [.7, .25, .4], [.42, .22, .3]]; for (const [cx, wb, hc] of xs) g.poly([[x + cx - .06, y + .22], [x + cx + .06, y + .22], [x + cx, y + .22 + hc]], rp('#9ae0f0', { gl: .95 }));
    if (open) for (const cx of [.5, .7]) g.box(x + cx - .03, y + .22, .06, .05, rp('#9ae0f0')); },
  altar(g, x, y, open) { const st = rp('#b8b0a0'), cloth = rp('#8a2a3a'); g.box(x, y, 1.2, .95, st); g.box(x - .05, y + .95, 1.3, .07, st); g.box(x + .1, y + .55, 1.0, .4, cloth); g.box(x + .45, y + .55, .3, .4, rp(GOLD));
    for (const cx of [.1, 1.05]) { g.box(x + cx, y + 1.02, .05, .22, rp('#efe6d0')); g.fix(x + cx + .02, y + 1.26, '#ffd060'); }
    if (open) g.box(x + .4, y + 1.02, .3, .16, rp('#6a4a2a')); else { g.box(x + .4, y + 1.02, .3, .2, rp(GOLD, { gl: .9 })); g.ell(x + .55, y + 1.3, .07, .08, rp(GOLD, { gl: .9 })); } },
  /* dressing */
  bed(g, x, y) { const fr = rp('#6e4428'); g.box(x, y, .08, .8, fr); g.box(x + 1.82, y, .08, .55, fr); g.box(x + .05, y + .18, 1.8, .22, fr); g.box(x + .08, y + .4, 1.76, .14, rp('#e8dcc0')); g.box(x + .5, y + .4, 1.34, .18, rp('#4a6a9a')); g.ell(x + .3, y + .56, .18, .08, rp('#f0ece0')); },
  bunk(g, x, y) { const fr = rp('#5a4a38'); g.box(x, y, .07, 1.6, fr); g.box(x + 1.83, y, .07, 1.6, fr); for (const by of [.2, 1.1]) { g.box(x, y + by, 1.9, .1, fr); g.box(x + .07, y + by + .1, 1.76, .12, rp('#8a7a5a')); g.ell(x + .3, y + by + .26, .15, .06, rp('#d8d0b8')); } },
  table(g, x, y) { const t = rp('#86583a'); legs(g, x, y, 1.1, .72, t); g.box(x - .03, y + .72, 1.16, .05, t); g.box(x + .7, y + .77, .14, .18, rp('#b86a3a')); g.ell(x + .35, y + .8, .1, .03, rp('#e0dcd0')); },
  stool(g, x, y) { const t = rp('#86583a'); legs(g, x, y, .4, .45, t); g.box(x - .02, y + .45, .44, .05, t); },
  chair(g, x, y) { const t = rp('#7a5030'); g.box(x, y, .05, 1.0, t); g.box(x + .42, y, .05, .45, t); g.box(x, y + .45, .47, .05, t); g.box(x, y + .7, .05, .3, t); },
  hearth(g, x, y) { const st = rp('#8a8478'); g.box(x, y, 1.3, 1.25, st); TEX.stone(g, x, y, 1.3, 1.25, st, 11, .18); darkIn(g, x + .3, y, .7, .7); g.ell(x + .65, y + .14, .24, .14, rp('#f08030', { gl: .95 })); g.ell(x + .65, y + .24, .12, .14, rp('#ffd060', { gl: 1 })); g.box(x - .05, y + 1.2, 1.4, .08, rp('#6a4428')); },
  sackpile(g, x, y) { F.sacks(g, x - .15, y, false); },
  saddle(g, x, y) { const t = rp('#6a4428'); legs(g, x, y, .7, .7, t); g.box(x, y + .66, .7, .06, t); g.poly([[x - .05, y + .72], [x + .75, y + .72], [x + .6, y + .92], [x + .1, y + .92]], rp('#8a4a2a')); },
  barrel(g, x, y) { g.ell(x + .27, y + .42, .26, .43, rp('#8a5a30')); for (const by of [.14, .7]) g.box(x + .01, y + by, .52, .04, rp(IRON)); },
  brazier(g, x, y) { g.box(x + .22, y, .06, .5, rp(IRON)); g.ell(x + .25, y + .55, .25, .1, rp('#3a3a40')); g.ell(x + .25, y + .62, .14, .08, rp('#f08030', { gl: .95 })); },
  anvil(g, x, y) { const ir = rp('#4a4c54', { gl: .7 }); g.box(x + .2, y, .3, .2, rp('#6a4428')); g.box(x + .25, y + .2, .2, .25, ir); g.poly([[x, y + .45], [x + .7, y + .45], [x + .62, y + .6], [x - .05, y + .6], [x - .15, y + .55]], ir); },
  bookcase(g, x, y) { const b = rp('#5a3a22'); g.box(x, y, 1.0, 1.9, b); for (let r = 0; r < 4; r++) { const sy = y + .12 + r * .44; darkIn(g, x + .06, sy, .88, .38); for (let i = 0; i < 9; i++) if (hh(i, r, 5) > .2) g.box(x + .08 + i * .095, sy, .08, .25 + hh(i, r, 6) * .1, rp(['#7a2a2a', '#2a4a6a', '#3a5a3a', '#8a6a3a'][(i + r) % 4])); } },
  goldpile(g, x, y) { F.coins(g, x, y, true); },
  bones(g, x, y) { const b = rp('#d8d0b8'); g.ell(x + .15, y + .1, .12, .1, b); g.fixbox(x + .1, y + .1, .04, .04, '#2a2020'); g.box(x + .3, y + .02, .45, .05, b); for (let i = 0; i < 3; i++) g.box(x + .38 + i * .12, y + .07, .03, .12, b); },
  crystals(g, x, y) { for (const [cx, hc] of [[.15, .45], [.32, .65], [.48, .38]]) g.poly([[x + cx - .07, y], [x + cx + .07, y], [x + cx, y + hc]], rp('#e07030', { gl: .95 })); },
  shelfstatic(g, x, y) { const b = rp('#7a5030'); g.box(x, y + 1.5, 1.0, .04, b); for (const [ix, c, h] of [[.08, '#8a5a3a', .22], [.36, '#c8b080', .16], [.62, '#6a7a5a', .2]]) g.box(x + ix, y + 1.54, .2, h, rp(c)); },
  window(g, x, y, open, o = {}) { const sill = y + SILL, fr = rp(o.dark ? '#4a3a2a' : '#6a4a2e'); g.box(x - .05, sill - .06, .9, .06, fr); g.box(x, sill, .8, 1.0, fr); g.box(x + .06, sill + .06, .68, .88, rp('#1e2a4a'));
    g.ell(x + .55, sill + .7, .1, .1, rp('#e8e4c8', { gl: 1 })); g.fix(x + .2, sill + .8, '#f0f0d8'); g.fix(x + .35, sill + .5, '#c0c8e0'); g.box(x + .39, sill + .06, .03, .88, fr); g.box(x + .06, sill + .48, .68, .03, fr); },
  lamp(g, x, y) { g.box(x + .1, y + 1.62, .1, .05, rp(IRON)); g.box(x + .05, y + 1.67, .2, .22, rp('#2a2a30')); g.box(x + .08, y + 1.7, .14, .16, rp('#ffd070', { gl: 1 })); },
  picture(g, x, y) { g.box(x, y + 1.35, .5, .4, rp('#a07830')); g.box(x + .05, y + 1.4, .4, .3, rp('#5a7a5a')); g.box(x + .05, y + 1.4, .4, .1, rp('#3a5a3a')); },
  banner(g, x, y) { g.box(x - .05, y + 2.2, .6, .04, rp(IRON)); g.poly([[x, y + 2.2], [x + .5, y + 2.2], [x + .5, y + 1.2], [x + .25, y + 1.35], [x, y + 1.2]], rp('#7a2a3a')); g.ell(x + .25, y + 1.8, .1, .1, rp(GOLD)); },
  torch(g, x, y) { g.box(x + .08, y + 1.55, .08, .3, rp('#5a3a22')); g.box(x + .04, y + 1.6, .16, .04, rp(IRON)); g.ell(x + .12, y + 1.95, .07, .1, rp('#f08030', { gl: .95 })); g.ell(x + .12, y + 1.93, .035, .05, rp('#ffe070', { gl: 1 })); },
  herbs(g, x, y) { for (let i = 0; i < 4; i++) { const hx = x + .1 + i * .22; g.line(hx, y + 2.5, hx, y + 2.05, null, '#8a7a5a'); g.poly([[hx - .07, y + 2.05], [hx + .07, y + 2.05], [hx, y + 1.75]], rp(['#5a7a3a', '#7a6a3a', '#4a6a4a', '#8a5a6a'][i])); } },
  candles(g, x, y) { for (const [cx, h] of [[.05, .22], [.18, .32], [.3, .18]]) { g.box(x + cx, y, .06, h, rp('#e8e0c8')); g.fix(x + cx + .02, y + h + .03, '#ffd060'); } },
  cobweb(g, x, y) { for (let i = 0; i < 6; i++) g.line(x, y + 2.5, x + .5 * Math.cos(i * .3), y + 2.5 - .5 * Math.sin(i * .3), null, '#a8a8a0'); },
};
/* a drawer pulled out (or not) */
function TEXdrawer(g, x, y, w, h, open) { const r = rp('#94643c'); if (open) { darkIn(g, x, y, w, h); g.box(x - .12, y - .03, w, h, r); knob(g, x - .12 + w / 2, y + .04); } else { g.box(x, y, w, h, r); knob(g, x + w / 2, y + .05); } }
/* how high the hand works each piece (so the rig's reach matches): for tests */
const TALL = { dresser: 1.93, wardrobe: 1.98, cabinet: 1.73, rack: 1.7, bookcase: 1.9, shelf: 1.86, nets: 1.86, smoke: 1.6, hearth: 1.28 };

/* ---------- a building's layout: rooms, pieces and the hero's spots, in metres ---------- */
const layoutOf = id => {
  const P = D.BURGLE_PLAN[id]; if (!P) return null; const L = LOOKS[P.look], lift = P.lift || 0, two = P.floors.length > 1, cave = P.look === 'cave';
  const floorY = f => lift + f * (STOREY + SLAB), W = P.width, stairW = two ? (P.look === 'granary' || P.look === 'shack' ? .8 : 1.9) : 0;
  const rooms = []; for (const [f, list] of P.floors.entries()) { let x = 0; for (const r of list) { rooms.push({ r, f, x, w: r.w, y: floorY(f) }); x += r.w; } }
  for (const R of rooms) { const right = two && R.f === 0 && R.x + R.w >= W - 1e-6 ? stairW : 0, lo = R.x + .3, hi = R.x + R.w - .3 - right;
    const fl = [R.r.work, ...R.r.dress.filter(k => !WALLITEM.has(k))], walls = R.r.dress.filter(k => WALLITEM.has(k));
    /* the work piece in the middle of the free floor, the rest beside it while they fit */
    /* the work piece and as much of its dressing as fits, side by side on the free floor (the work piece first in the
       walking direction's middle), the rest left out */
    const ww = FW[R.r.work], GAP = .1, keep = fl.slice(); while (keep.length > 1 && keep.reduce((a, k) => a + FW[k] + GAP, -GAP) > hi - lo) keep.pop();
    const order = keep.length === 3 ? [keep[1], keep[0], keep[2]] : keep.length === 2 ? (R.r.i % 2 ? [keep[1], keep[0]] : keep) : keep, tot = order.reduce((a, k) => a + FW[k] + GAP, -GAP);
    let px = lo + Math.max(0, (hi - lo - tot) / 2); R.pieces = []; for (const k of order) { R.pieces.push({ k, x: px, work: k === R.r.work && !R.pieces.some(p => p.work) }); px += FW[k] + GAP; }
    R.pieces.sort((a, b) => (b.work ? 1 : 0) - (a.work ? 1 : 0));
    /* things on the wall: each where it suits, slid along so none covers another, left out when the wall is full */
    R.walls = []; const wlo = R.x + .12, whi = R.x + R.w - .12 - right;
    for (const k of walls) { const w = FW[k]; let x = k === 'herbs' || k === 'cobweb' ? wlo + .1 : k === 'lamp' || k === 'torch' ? R.pieces[0].x - .35 : R.pieces[0].x + ww + .3;
      x = Math.max(wlo, Math.min(whi - w, x)); for (let n = 0; n < 6; n++) { const hit = R.walls.find(o => x < o.x + FW[o.k] + .12 && o.x < x + w + .12); if (!hit) break; x = hit.x + FW[hit.k] + .12; if (x + w > whi) x = wlo + n * .4; }
      if (x + w <= whi && !R.walls.some(o => x < o.x + FW[o.k] + .12 && o.x < x + w + .12)) R.walls.push({ k, x }); }
    const p = R.pieces[0], reach = WORK_REACH[R.r.work] || 'mid'; R.reach = reach; R.workX = p.x + (reach === 'lo' ? .35 : .3) * ww; R.work = p; }
  return { P, L, lift, two, cave, W, stairW, rooms, floorY, ridge: cave || L.arch ? 0 : L.ridge };
};
const WORK_REACH = Object.fromEntries(Object.entries(D.THIEF_WORK || {}).map(([k, v]) => [k, v.reach]));

/* ---------- painting a building or a lock room ---------- */
const K = () => (Q.workRig && Q.workRig.FK) || A.fineK(3);
const SCENE_H = 100, GROUND = 4;
/* the light: warm pools round lamps, fires and candles, laid on the finished colours with a 4 x 4 dither */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const lightUp = (cv, lights, dim) => { if (!cv.width) return; const x = cv.getContext('2d'), im = x.getImageData(0, 0, cv.width, cv.height), d = im.data, w = cv.width;
  for (let j = 0; j < cv.height; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4; if (!d[o + 3]) continue; let a = 0; for (const L of lights) { const q = 1 - Math.hypot(i - L.x, j - L.y) / L.r; if (q > 0) a = Math.max(a, q); }
    const b = BAYER[(j & 3) * 4 + (i & 3)], step = a > .66 + b * .1 ? .22 : a > .33 + b * .1 ? .12 : a > .08 + b * .08 ? .05 : 0, dk = step ? 0 : dim;
    if (step) { d[o] = d[o] + (255 - d[o]) * step; d[o + 1] = d[o + 1] + (214 - d[o + 1]) * step * .85; d[o + 2] = d[o + 2] * (1 - step * .5); } else if (dk) { d[o] *= 1 - dk; d[o + 1] *= 1 - dk; d[o + 2] *= 1 - dk * .7; } }
  x.putImageData(im, 0, 0); };
const LIGHTS = { lamp: [.15, 1.78, 1.6], torch: [.12, 1.95, 1.7], hearth: [.65, .3, 2.2], candles: [.18, .3, 1.1], brazier: [.25, .6, 1.4], cauldron: [.45, .15, 1.3], window: [.4, 1.4, 1.0], desk: [1.0, .97, 1.2], altar: [.6, 1.25, 1.3], smoke: [.55, .12, 1.0] };

/* the building's shell: back walls, floors, stair, partitions, side walls with the door and window, roof and ground */
const shell = (lay, k, o = {}) => {
  const { P, L, lift, two, cave, W, rooms, floorY } = lay, u = MPX * k, mL = o.mL != null ? o.mL : 2.2, mR = o.mR != null ? o.mR : 1.4, SH = o.H || SCENE_H;
  const Wpx = Math.ceil((W + 2 * WALL + mL + mR) * u), Hpx = SH * k, spr = A.fineSpr(Wpx, Hpx, 1), ox = (mL + WALL) * u, gy = (SH - GROUND) * k, g = pen(spr, u, ox, gy);
  const top = (SH - GROUND) / MPX + .5, ext = rp(L.ext), inn = rp(L.inn), fl = rp(L.floor), beam = rp(L.beam || '#3e3e46'), base = rp(L.base || L.ext);
  const nF = two ? 2 : 1, ceil = f => floorY(f) + STOREY;
  if (cave) { /* rock everywhere, chambers hollowed out with arched roofs, a mouth on the left */
    g.box(-WALL - .4, 0, W + 2 * WALL + .8, top, ext); texture(g, 'rock', -WALL - .4, 0, W + 2 * WALL + .8, top, ext, 21);
    for (const R of rooms) { const hR = 2.7 + hh(R.x * 10, 1, 3) * .7, pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([R.x + .05 + t * (R.w - .1), hR - Math.pow(2 * t - 1, 2) * .6 + (hh(i, R.x * 10, 4) - .5) * .12]); }
      g.poly([[R.x - .02, 0], ...pts, [R.x + R.w + .02, 0]], inn); texture(g, 'rock', R.x, 0, R.w, hR, inn, 22 + R.x); R.ceil = hR - .6; }
    for (const R of rooms.slice(1)) { g.box(R.x - .2, 2.1, .4, 1.5, ext); } /* pillars over the passages */
    g.box(-WALL - .4, -.3, W + 2 * WALL + .8, .3, fl); g.box(-WALL - 3, -.3, 2.6, .3, fl); texture(g, 'rock', -WALL - .4, -.3, W + 2 * WALL + .8, .3, fl, 23);
    for (let i = 0; i < 6; i++) { const cx = .8 + i * W / 6; g.fixbox(cx, .01, .25, .025, L.glow); g.fixbox(cx + .05, .02, .12, .015, '#ffd060'); }
    g.box(-WALL - .4, 0, .5, 2.4, rp('#1a1018')); return { spr, g, u, ox, gy, Wpx, Hpx, mL };
  }
  /* back walls, room by room (a little lighter than the shell), with a dado where the look has one */
  for (const R of rooms) { const y0 = R.y, h = STOREY; g.box(R.x, y0, R.w, h, inn); texture(g, L.innK, R.x, y0, R.w, h, inn, 31 + R.x * 3 + R.f);
    if (L.dado) { const dd = rp(L.dado); g.box(R.x, y0, R.w, .9, dd); texture(g, 'planks', R.x, y0, R.w, .9, dd, 32 + R.x, .14); g.box(R.x, y0 + .9, R.w, .04, rp(L.beam)); }
  }
  /* the stair: a straight flight up the right of the ground floor's last room; a ladder in a barn or a shack */
  if (two) { const x1 = W - .12, x0 = x1 - lay.stairW, y0 = floorY(0), y1 = floorY(1), steps = 13;
    if (lay.stairW < 1) { const lad = rp('#8a6038'); g.box(x1 - .7, y0, .07, y1 - y0 + .9, lad); g.box(x1 - .12, y0, .07, y1 - y0 + .9, lad); for (let i = 1; i < 12; i++) g.box(x1 - .66, y0 + i * .26, .55, .05, lad); }
    else { const tread = rp('#8a6440'), str = rp('#5a3a22'); g.poly([[x0, y0], [x0 + .25, y0], [x1, y1 - .2], [x1, y1]], str); for (let i = 0; i < steps; i++) { const t = (i + 1) / steps; g.box(x0 + t * (x1 - x0) - .22, y0 + t * (y1 - y0) - .05, .3, .05, tread); }
      g.line(x0 + .1, y0 + .95, x1 - .05, y1 + .9, rp('#6a4428')); } }
  /* floors and the slab between storeys, the stairwell left open */
  for (let f = 0; f < nF; f++) { const y = floorY(f); g.box(-WALL, y - (f ? SLAB : .12), W + 2 * WALL, f ? SLAB : .12, fl);
    if (f) { texture(g, 'boards', 0, y - .05, W, .05, fl, 41); g.box(0, y - SLAB, W, SLAB - .06, beam); for (let x = .4; x < W; x += .9) g.box(x, y - SLAB + .02, .14, SLAB - .1, rp(L.beam || '#3e3e46')); if (lay.stairW >= 1 || two) g.box(W - lay.stairW + .05, y - SLAB, lay.stairW - .17, SLAB, inn); }
    else { texture(g, 'boards', 0, y - .12, W, .12, fl, 42); } }
  /* ceiling beam under the roof */
  const roofY = ceil(nF - 1); g.box(-WALL, roofY, W + 2 * WALL, .18, beam);
  /* partitions: a wall over each doorway, the frame posts */
  const cut = rp(mix(L.ext, '#1a1410', .3)); /* a partition seen in section, cut above its doorway */
  for (const R of rooms) { if (R.x < .01) continue; const px = R.x - .08; g.box(px, R.y + DOORH, .16, STOREY - DOORH + .02, cut); /* and the doorway's frame: two posts and a lintel */
    g.box(px - .1, R.y, .08, DOORH + .1, beam); g.box(px + .18, R.y, .08, DOORH + .1, beam); g.box(px - .12, R.y + DOORH, .4, .1, beam); }
  /* side walls: the door and the window are in the left wall of the ground floor */
  const wallH = roofY + .18 - lift, sw = (x) => { g.box(x, lift, WALL, wallH, ext); texture(g, L.extK, x, lift, WALL, wallH, ext, 51 + x); };
  sw(-WALL); sw(W); for (let f = 1; f < nF; f++) { g.box(-WALL - .02, floorY(f) - SLAB, WALL + .04, .08, beam); g.box(W - .02, floorY(f) - SLAB, WALL + .04, .08, beam); }
  /* the door: an opening with its leaf swung back against the outside of the wall; the window above the sill */
  const fy = floorY(0); darkIn(g, -WALL, fy, WALL, DOORH); g.box(-WALL - .02, fy + DOORH, WALL + .04, .08, beam); g.box(-WALL - .78, fy, .12, DOORH - .02, rp('#6a4428')); g.box(-WALL - .7, fy + .9, .06, .06, rp(BRASS));
  if (!two || L.ext) { /* a window high in the left wall, the way in for the Window approach */ }
  /* the roof: thatch, tile, slate or planks over the top storey, ridge at its real height (cropped by the frame) */
  if (L.roof) { const r = rp(L.roof), y0 = roofY + .18, ridge = Math.max(y0 + 1.2, L.ridge), over = .45;
    g.poly([[-WALL - over, y0 - .1], [W + WALL + over, y0 - .1], [W + WALL - 1.2, ridge], [-WALL + 1.2, ridge]], r);
    const a = g.X(-WALL - over), b = g.X(W + WALL + over), c = Math.max(0, g.Y(ridge)), d = g.Y(y0 - .1) - 1;
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const p = spr.at(i, j); if (!p || p.r !== r) continue; const yy = (d - j) / u;
      if (L.roofK === 'thatch') { const v = hh(i, Math.floor(j / 3), 61); if ((i + Math.floor(j / 4)) % 5 === 0 || v < .08) spr.tone(i, j, r, 1); else if (v > .92) spr.tone(i, j, r, 3); if (Math.floor(yy / .35) !== Math.floor((yy + 1 / u) / .35)) spr.tone(i, j, r, 1); }
      else if (L.roofK === 'tile' || L.roofK === 'slate') { const rowH = L.roofK === 'tile' ? .16 : .2, row = Math.floor(yy / rowH), fy2 = (yy % rowH) / rowH, cw = L.roofK === 'tile' ? .24 : .32, cx = ((i / u + (row % 2) * cw / 2) % cw) / cw;
        if (fy2 < .14) spr.tone(i, j, r, 1); else if (L.roofK === 'tile' && Math.hypot(cx - .5, fy2 - .1) > .62) spr.tone(i, j, r, 1); else if (L.roofK === 'slate' && cx < .05) spr.tone(i, j, r, 1); else if (fy2 > .8) spr.tone(i, j, r, 3); }
      else { if ((i - a) % Math.round(.22 * u) === 0) spr.tone(i, j, r, 1); else if ((i - a) % Math.round(.22 * u) === 1) spr.tone(i, j, r, 3); } }
    g.box(-WALL - over - .05, y0 - .16, W + 2 * WALL + 2 * over + .1, .08, rp(L.beam)); }
  else { const mas = rp(L.ext); g.box(-WALL, roofY + .18, W + 2 * WALL, top, mas); texture(g, 'stone', -WALL, roofY + .18, W + 2 * WALL, top, mas, 71); }
  /* a vault's rooms are vaulted: each ceiling rises in a stone arch over the room */
  if (L.arch) for (const R of rooms) { const ap = [], rise = .7; for (let i = 0; i <= 16; i++) { const t = i / 16; ap.push([R.x + .1 + t * (R.w - .2), roofY + .18 + rise * Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 2)))]); }
    const vr = rp(mix(L.inn, '#000000', .15)); g.poly([[R.x + .1, roofY], ...ap, [R.x + R.w - .1, roofY]], vr); texture(g, 'stone', R.x, roofY, R.w, rise + .2, vr, 72 + R.x, .22);
    for (const p of ap) g.fix(p[0], p[1], '#2a2632'); }
  /* what it stands on: a plinth and a step, staddle stones, stilts over water, or flags */
  if (lift) { if (L.water) { g.fixbox(-WALL - 3, -.5, W + 2 * WALL + 6, .5, '#1e3a52'); for (let i = 0; i < 40; i++) g.fixbox(-WALL - 2 + hh(i, 1, 81) * (W + 4), -.06 - hh(i, 2, 81) * .3, .2, .02, '#4a7a9a'); }
    for (let x = -WALL + .1; x < W + WALL; x += Math.max(1.1, (W + 2 * WALL) / 6)) { if (L.water) g.box(x, -.5, .14, lift + .5, rp('#4a3a2a')); else { g.box(x + .06, 0, .1, lift - .14, base); g.ell(x + .11, lift - .1, .22, .07, base); } }
    g.box(-WALL - 1.6, lift - .1, 1.6, .1, rp('#7a5a3a')); /* a plank to the door */ }
  else { g.box(-WALL - .1, -.05, W + 2 * WALL + .2, .17, base); texture(g, 'stone', -WALL - .1, -.05, W + 2 * WALL + .2, .17, base, 91); g.box(-WALL - .7, -.04, .55, .12, base); }
  return { spr, g, u, ox, gy, Wpx, Hpx, mL };
};

/* the shell and each room's furniture (closed and emptied) as canvases; composite by what is done */
const SETS = new Map();
const setFor = (id, H = SCENE_H) => { const k = K(), key = id + '|' + k + '|' + H; if (SETS.has(key)) return SETS.get(key);
  const lay = layoutOf(id), sh = shell(lay, k, { H }), base = A.toCanvas(sh.spr), u = sh.u, ox = sh.ox, gy = sh.gy, lights = [];
  const rooms = lay.rooms.map(R => { const x0 = Math.floor(ox + R.x * u) - 2, w = Math.ceil(R.w * u) + 4, y1 = Math.round(gy - R.y * u) + 2, h = Math.ceil((STOREY + .1) * u) + 4, y0 = y1 - h;
    const draw = open => { const spr = A.fineSpr(w, h, 1), g = pen(spr, u, ox - x0, gy - y0); for (const p of R.walls) F[p.k](g, p.x, R.y, false, { look: lay.P.look }); for (const p of R.pieces.slice(1)) F[p.k](g, p.x, R.y, false, { look: lay.P.look }); F[R.work.k](g, R.work.x, R.y, open, { look: lay.P.look }); return A.toCanvas(spr); };
    for (const p of [...R.walls, ...R.pieces]) { const Lt = LIGHTS[p.k]; if (Lt) lights.push({ x: ox + (p.x + Lt[0]) * u, y: gy - (R.y + Lt[1]) * u, r: Lt[2] * u }); }
    return { R, x0, y0, w, h, closed: null, open: null, draw }; });
  const S = { id, lay, k, u, ox, gy, base, rooms, lights, W: base.width, H: base.height, cache: new Map() }; SETS.set(key, S); if (SETS.size > 6) SETS.delete(SETS.keys().next().value); return S; };
const compose = (S, done) => { const key = done.join(','); if (S.cache.has(key)) return S.cache.get(key);
  const c = document.createElement('canvas'); c.width = S.W; c.height = S.H; const x = c.getContext('2d'); x.drawImage(S.base, 0, 0);
  S.rooms.forEach((Rm, i) => { const open = done.includes(i); const v = open ? (Rm.open || (Rm.open = Rm.draw(true))) : (Rm.closed || (Rm.closed = Rm.draw(false))); x.drawImage(v, Rm.x0, Rm.y0); });
  lightUp(c, S.lights, .1); if (S.cache.size > 8) S.cache.delete(S.cache.keys().next().value); S.cache.set(key, c); return c; };

/* ---------- the locks ---------- */
const LOCKW = { box: .9, cashchest: 1.0, safe: .9, gate: 1.8, casket: 1.1, bigsafe: 1.4, vaultdoor: 2.3, lastdoor: 2.4 };
/* how tall each lock stands from the floor (its own height from js/real_size.js, on its table or plinth) */
const LOCKH = { box: TABLE + .05 + (RL.box || .5), cashchest: .65 + (RL.cashchest || .4), casket: .86 + (RL.casket || .45), safe: RL.safe || 1.5, bigsafe: RL.bigsafe || 2.0, gate: RL.gate || 2.2, vaultdoor: RL.vaultdoor || 2.4, lastdoor: RL.lastdoor || 2.4 };
/* the lock body (static) at x (left), floor y; returns the dial or keyhole centre and the door's box */
const lockBody = (g, kind, x, y, open) => {
  const iron = rp('#4e5058', { gl: .75 }), dk = rp('#3a3a44'), brass = rp(BRASS, { gl: .85 });
  if (kind === 'box' || kind === 'cashchest') { const tb = rp(kind === 'box' ? '#7a5030' : '#8a6a40'), tw = kind === 'box' ? .9 : 1.0, th = kind === 'box' ? TABLE - .05 : .6; legs(g, x, y, tw, th, tb); g.box(x - .02, y + th, tw + .04, .05, tb);
    const bx = x + (tw - .6) / 2, by = y + th + .05, bw = .6, bh = (kind === 'box' ? RL.box || .5 : RL.cashchest || .4) - .1, /* the body; the lid makes up the lock's height */ body = rp(kind === 'box' ? '#56606a' : '#5a7a58', { gl: .7 }); g.box(bx, by, bw, bh, body); for (const k of [.06, .48]) g.box(bx + k, by, .06, bh, iron);
    if (open) { darkIn(g, bx + .04, by + bh - .05, bw - .08, .05); g.box(bx, by + bh, bw, .28, body); coinGlints(g, bx + .08, by + bh - .04, .4, 3, 5); } else g.poly([[bx - .02, by + bh], [bx + bw + .02, by + bh], [bx + bw, by + bh + .1], [bx, by + bh + .1]], body);
    const lx = bx + .2, ly = by + .14; if (!open) { g.box(lx - .07, ly - .08, .14, .14, brass); g.box(lx - .05, ly + .06, .1, .06, iron); } return { dial: [lx, ly], pins: [bx + bw - .16, by + bh + .16], plate: [lx - .07, ly - .08, .14, .14], door: null, top: by + bh + .1 }; }
  if (kind === 'casket') { const st = rp('#3a3046'); g.box(x, y, 1.1, .8, st); g.box(x - .05, y + .8, 1.2, .06, st); const cs = rp(GOLD, { gl: .9 }); g.box(x + .25, y + .86, .6, .32, cs); g.poly([[x + .23, y + 1.18], [x + .87, y + 1.18], [x + .8, y + 1.3], [x + .3, y + 1.3]], cs);
    if (open) darkIn(g, x + .3, y + 1.12, .5, .06); for (const cx of [.08, .98]) { g.box(x + cx, y + .86, .05, .25, rp('#e0d8c0')); g.fix(x + cx + .02, y + 1.13, '#c070ff'); } if (!open) g.box(x + .32, y + .94, .12, .14, rp(BRASS, { gl: .85 })); return { dial: [x + .38, y + 1.0], pins: [x + .55, y + 1.42], plate: [x + .32, y + .94, .12, .14], door: null, top: y + 1.3 }; }
  if (kind === 'safe' || kind === 'bigsafe') { const big = kind === 'bigsafe', w = big ? 1.4 : .9, h = big ? 2.0 : 1.5, body = rp(big ? '#3e4a44' : '#2e5a48', { gl: .7 }); g.box(x, y, w, h, body); g.box(x + .04, y, .1, .08, dk); g.box(x + w - .14, y, .1, .08, dk);
    const dx = x + .08, dy = y + .12, dw = w - .16, dh = h - .2; if (open) darkIn(g, dx, dy, dw, dh); else { g.box(dx, dy, dw, dh, rp(big ? '#4a5650' : '#3a6a56', { gl: .7 })); g.box(dx + .04, dy + .04, dw - .08, .03, rp(GOLD)); }
    if (open) { for (let i = 0; i < 3; i++) g.box(dx + .1 + i * .2, dy + .05, .15, .08, rp(GOLD, { gl: .9 })); g.poly([[x + w, dy], [x + w + .5, dy - .08], [x + w + .5, dy + dh + .1], [x + w, dy + dh]], rp(big ? '#4a5650' : '#3a6a56', { gl: .7 })); } /* the door swung open towards us */
    return { dial: [x + (big ? .32 : .24), y + (RL.dial || 1.25)], pins: [x + w / 2, y + h + .12], plate: null, door: [dx, dy, dw, dh], top: y + h }; }
  if (kind === 'gate') { const fr = rp('#5a5a62'), bars = rp('#3e3e46', { gl: .7 }); g.box(x, y, .14, 2.2, fr); g.box(x + 1.66, y, .14, 2.2, fr); g.box(x, y + 2.1, 1.8, .14, fr);
    if (!open) { for (let i = 0; i < 7; i++) g.box(x + .2 + i * .22, y, .05, 2.1, bars); for (const by of [.4, 1.6]) g.box(x + .14, y + by, 1.52, .06, bars); }
    g.box(x + .22, y + 1.1, .26, .3, rp('#4a4a54', { gl: .75 })); return { dial: [x + .35, y + 1.25], pins: [x + .9, y + 2.36], plate: null, door: [x + .14, y, 1.52, 2.1], top: y + 2.24 }; }
  /* vault doors: a round door in a square frame of stone, bolts, a wheel; the last one wrapped in chains */
  const last = kind === 'lastdoor', w = last ? 2.4 : 2.3, r = rp(last ? '#3e3a48' : '#6a6e78', { gl: .75 }); g.box(x, y, w, 2.4, rp(last ? '#2e2a36' : '#54565e')); texture(g, 'stone', x, y, w, 2.4, rp(last ? '#2e2a36' : '#54565e'), 77, .3);
  const cx = x + w / 2, cy = y + 1.2; if (open) { darkIn(g, cx - 1.02, cy - 1.02, 2.04, 2.04); for (let i = 0; i < 4; i++) g.box(cx - .7 + i * .35, y + .05, .28, .14, rp(GOLD, { gl: .9 })); g.ell(x + w + .25, cy, .28, 1.05, r); g.ell(x + w + .28, cy, .14, .8, rp(last ? '#4a4656' : '#7a7e88', { gl: .75 }), { flat: true }); }
  else { g.ell(cx, cy, 1.05, 1.05, r); g.ell(cx, cy, .8, .8, rp(last ? '#4a4656' : '#7a7e88', { gl: .75 }), { flat: true }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.ell(cx + Math.cos(a) * .92, cy + Math.sin(a) * .92, .05, .05, rp(BRASS)); }
    if (last) { const ch = rp('#6a6a72'); g.bar(cx - 1, cy + .8, cx + 1, cy - .8, .06, ch); g.bar(cx - 1, cy - .8, cx + 1, cy + .8, .06, ch); g.box(cx - .12, cy - .15, .24, .3, rp(BRASS)); g.ell(cx, cy + .95, .12, .1, rp('#e0d8c8')); } }
  if (!open) { g.box(x + .2, y + 1.0, .5, .5, rp('#5a5c64', { gl: .75 })); } /* the combination plate beside the wheel */
  return { dial: [x + .45, y + 1.25], pins: [cx, y + 2.52], plate: null, door: [cx - 1.05, cy - 1.05, 2.1, 2.1], top: y + 2.4 };
};
/* the dial (or the pick in the keyway) turned to step a of 8, and the tumbler pins: known lit, the next one up if `try` */
const drawDial = (g, kind, at, a, known, T, trying, flash, pinsAt) => { const [cx, cy] = at, keyway = ['box', 'cashchest', 'casket'].includes(kind), big = kind === 'vaultdoor' || kind === 'lastdoor';
  if (keyway) { g.fixbox(cx - .015, cy - .05, .03, .07, '#100808'); const ang = (a - 3.5) * .12; g.line(cx, cy - .02, cx + .2 * Math.cos(ang), cy - .02 + .2 * Math.sin(ang), null, '#c8ccd4'); }
  else { const R = big ? .2 : kind === 'gate' ? .1 : .14, ring = rp('#c8ccd4', { gl: .9 }); g.ell(cx, cy, R, R, ring); g.ell(cx, cy, R * .62, R * .62, rp('#2a2a30'), { flat: true });
    for (let i = 0; i < 8; i++) { const t = (i + a) * Math.PI / 4; g.fix(cx + Math.cos(t) * R * .85, cy + Math.sin(t) * R * .85, i === 0 ? '#e84030' : '#2a2a30'); }
    if (big) for (let i = 0; i < 3; i++) { const t = (a + i * 8 / 3) * Math.PI / 4; g.bar(cx, cy, cx + Math.cos(t) * R * 1.5, cy + Math.sin(t) * R * 1.5, .05, rp('#9a9ea8')); } }
  /* the pins in a row above the lock, where the hero's arm never covers them */
  const pw = big ? .1 : .07, gap = big ? .05 : .03, row = T * pw + (T - 1) * gap, P = pinsAt || [cx, cy + .1], x0 = P[0] - row / 2, py = P[1];
  for (let i = 0; i < T; i++) { const px = x0 + i * (pw + gap), on = i < known, next = i === known && trying, lift = on ? .02 : next ? .012 * (a % 2) : 0;
    g.fixbox(px, py, pw, pw, '#1a1418'); g.fixbox(px + .01, py + .01 + lift, pw - .02, pw - .02, on ? (flash === i ? '#fff6c8' : '#f0c040') : next ? '#8a7a5a' : '#4a4450'); } };

/* a lock's room: one room of its town's look with the lock where the hero can reach it */
const LOCKROOM = 6.4;
const lockSetFor = (id, H = SCENE_H) => { const k = K(), key = 'lock:' + id + '|' + k + '|' + H; if (SETS.has(key)) return SETS.get(key);
  const Lk = D.HEIST_LOCK[id], look = LOOKS[Lk.look] ? Lk.look : 'cottage', plan = { look, floors: [[{ name: Lk.room, w: LOCKROOM, work: 'desk', dress: [], loot: false }]], width: LOCKROOM };
  const lay = { P: plan, L: LOOKS[look], lift: 0, two: false, cave: false, W: LOCKROOM, stairW: 0, rooms: [{ r: plan.floors[0][0], f: 0, x: 0, w: LOCKROOM, y: 0 }], floorY: () => 0 };
  const sh = shell(lay, k, { mL: 1.4, mR: 1.4, H }), u = sh.u, lx = LOCKROOM * .56 - LOCKW[Lk.kind] / 2, g = sh.g;
  /* dressing that tells the room: a lamp, and a window or a torch */
  const dress = look === 'vault' || look === 'fort' || look === 'basalt' ? ['torch'] : look === 'hut' ? ['candles', 'herbs'] : ['lamp', 'window'];
  const lights = []; for (const [i, d] of dress.entries()) { const px = d === 'window' ? LOCKROOM - 1.4 : d === 'herbs' ? .5 : .9 + i * .2; F[d](g, px, 0, false, {}); const Lt = LIGHTS[d]; if (Lt) lights.push({ x: sh.ox + (px + Lt[0]) * u, y: sh.gy - Lt[1] * u, r: Lt[2] * u }); }
  const base = A.toCanvas(sh.spr), S = { id, lock: Lk, k, u, ox: sh.ox, gy: sh.gy, base, lx, lights, W: base.width, H: base.height, cache: new Map(), lay };
  /* the lock's own layer (body, dial, pins) is drawn into a box round it */
  const bw = LOCKW[Lk.kind] + .8, bh = LOCKH[Lk.kind] + .7; S.box = { x0: Math.floor(sh.ox + (lx - .4) * u), y0: Math.floor(sh.gy - bh * u), w: Math.ceil(bw * u), h: Math.ceil(bh * u) + 2 };
  SETS.set(key, S); if (SETS.size > 6) SETS.delete(SETS.keys().next().value); return S; };
const lockLayer = (S, st) => { const key = [st.a, st.known, st.trying ? 1 : 0, st.flash, st.open].join('|'); if (S.cache.has(key)) return S.cache.get(key);
  const b = S.box, spr = A.fineSpr(b.w, b.h, 1), g = pen(spr, S.u, S.ox - b.x0, S.gy - b.y0), Lk = S.lock, info = lockBody(g, Lk.kind, S.lx, 0, st.open);
  if (!st.open) drawDial(g, Lk.kind, info.dial, st.a, st.known, Lk.tumblers, st.trying, st.flash, info.pins); const c = A.toCanvas(spr);
  if (S.cache.size > 40) S.cache.delete(S.cache.keys().next().value); S.cache.set(key, c); return c; };
const lockCompose = (S, st) => { const c = document.createElement('canvas'); c.width = S.W; c.height = S.H; const x = c.getContext('2d'); x.drawImage(S.base, 0, 0); x.drawImage(lockLayer(S, st), S.box.x0, S.box.y0); lightUp(c, S.lights, .1); return c; };
const lockInfoOf = id => { const Lk = D.HEIST_LOCK[id], spr = A.fineSpr(8, 8, 1), g = pen(spr, MPX, 0, 0); return lockBody(g, Lk.kind, LOCKROOM * .56 - LOCKW[Lk.kind] / 2, 0, false); };

/* ---------- the cards: the same building from outside, the same lock close up ---------- */
const card = id => {
  const N = 64, G = 61;
  if (D.HEIST_LOCK[id]) { const Lk = D.HEIST_LOCK[id], w = LOCKW[Lk.kind] + .3, h = LOCKH[Lk.kind] + .25, u = Math.min(60 / w, 56 / h), spr = A.Spr(N, N), ox = (N - LOCKW[Lk.kind] * u) / 2, g = pen(spr, u, ox, G);
    g.box(-.6, -.08, LOCKW[Lk.kind] + 1.2, .08, rp(LOOKS[Lk.look].floor || '#5a4a3a')); const info = lockBody(g, Lk.kind, 0, 0, false); drawDial(g, Lk.kind, info.dial, 0, 0, Lk.tumblers, false, -1, info.pins); return spr; }
  const lay = layoutOf(id); if (!lay) return null; const { P, L, W, two, cave } = lay;
  const totalW = W + 2 * WALL + (L.roof ? .9 : .4), totalH = cave ? 3.6 : two ? Math.max(L.ridge, 2 * STOREY + SLAB + 1.5) + (lay.lift || 0) : Math.max(L.ridge || 4, 4.2) + (lay.lift || 0);
  const u = Math.min(60 / totalW, 58 / totalH), spr = A.Spr(N, N), ox = (N - W * u) / 2, g = pen(spr, u, ox, G), lift = lay.lift || 0, ext = rp(L.ext), beam = rp(L.beam || '#3e3e46');
  if (cave) { const rock = rp(L.ext); g.poly([[-WALL - .6, 0], [W * .1, 2.6], [W * .35, 3.4], [W * .6, 3.0], [W * .85, 3.5], [W + WALL + .6, 0]], rock); texture(g, 'rock', -WALL - .6, 0, W + 2 * WALL + 1.2, 3.6, rock, 5);
    g.poly([[W * .3, 0], [W * .36, 1.6], [W * .5, 2.1], [W * .64, 1.6], [W * .7, 0]], rp('#1a1014')); g.ell(W * .5, .35, W * .14, .28, rp(GOLD, { gl: .9 })); for (let i = 0; i < 6; i++) g.fix(W * (.4 + i * .04), .5 + hh(i, 1, 2) * .3, '#fff0a0');
    g.box(-WALL - .6, -.06, W + 2 * WALL + 1.2, .06, rp(L.floor)); return spr; }
  const nF = two ? 2 : 1, eaves = lift + nF * STOREY + (two ? SLAB : 0) + .18;
  if (lift) for (let x = -WALL + .1; x < W + WALL; x += Math.max(1.1, (W + 2 * WALL) / 5)) { if (L.water) g.box(x, -.4, .14, lift + .4, rp('#4a3a2a')); else g.box(x + .05, 0, .12, lift, rp(L.base)); }
  if (L.water) g.fixbox(-WALL - 2, -.4, W + 2 * WALL + 4, .4, '#2a4a62');
  g.box(-WALL, lift, W + 2 * WALL, eaves - lift, ext); texture(g, L.extK, -WALL, lift, W + 2 * WALL, eaves - lift, ext, 3);
  if (L.extK === 'plaster') { for (const x of [-WALL, W / 2, W + WALL - .14]) g.box(x, lift, .14, eaves - lift, beam); for (let f = 0; f <= nF; f++) g.box(-WALL, lift + f * (STOREY + SLAB) - (f ? .1 : 0), W + 2 * WALL, .12, beam); }
  if (L.arch) { const mas = rp(L.ext); g.box(-WALL - .4, eaves, W + 2 * WALL + .8, 1.2, mas); for (let x = -WALL - .4; x < W + WALL; x += .7) g.box(x, eaves + 1.2, .4, .4, mas); }
  /* the door, windows on each floor (lit, it is night), the sign of what it is */
  const door = rp(L.look === 'vault' ? '#3e3e46' : '#6a4428'); g.box(W * .14, lift, DOORW, DOORH, door); g.box(W * .14 + DOORW * .7, lift + .9, .08, .08, rp(BRASS));
  for (let f = 0; f < nF; f++) for (let x = W * .14 + DOORW + .8; x + .7 < W - .2; x += 2.0) { if (L.arch) break; g.box(x, lift + f * (STOREY + SLAB) + SILL, .7, .9, rp('#ffc860', { gl: 1 })); g.box(x + .32, lift + f * (STOREY + SLAB) + SILL, .06, .9, beam); g.box(x - .05, lift + f * (STOREY + SLAB) + SILL - .06, .8, .06, beam); }
  if (L.roof) { const r = rp(L.roof), y0 = eaves, ridge = Math.min(totalH - .1, Math.max(y0 + 1.6, L.ridge)); g.poly([[-WALL - .45, y0 - .1], [W + WALL + .45, y0 - .1], [W + WALL - 1.2, ridge], [-WALL + 1.2, ridge]], r);
    for (let j = g.Y(ridge); j < g.Y(y0 - .1); j++) for (let i = 0; i < N; i++) { const p = spr.at(i, j); if (p && p.r === r && ((L.roofK === 'thatch' ? (i + j) % 3 === 0 : (j % 3 === 0)))) spr.tone(i, j, r, 1); }
    if (L.look !== 'shack' && L.look !== 'hut') { g.box(W * .72, y0, .5, ridge - y0 + .4, rp(L.base || '#7e7a70')); } }
  g.box(-WALL - .3, -.06, W + 2 * WALL + .6, .06, rp(L.base || L.floor));
  return spr;
};
for (const id of Object.keys(D.BURGLE_PLAN)) A.NODE_BIG['thieve:' + id] = () => card(id);
for (const id of Object.keys(D.HEIST_LOCK)) A.NODE_BIG['thieve:' + id] = () => card(id);

/* ---------- where the hero is: the rig's spec and the path through the building ---------- */
Q.thiefRigSpec = act => { const n = act && D.NODE['thieve:' + act.id]; if (!n) return null;
  if (n.job === 'heist') return (D.HEIST_LOCK[n.id] || {}).dial >= 1.2 ? 'crack_hi' : 'crack';
  if (n.job === 'burgle') { const B = Q.burgleInfo && Q.burgleInfo(n.id); const r = B && B.room; return r ? ({ lo: 'rifle_lo', hi: 'rifle_hi' }[r.reach] || 'rifle') : 'rifle'; }
  return null; };
/* the spot in front of a room's work, in metres (x of the hero's left edge, floor y) */
const HAND = 19 / MPX; /* the rig's hand is 19 hero px from the body's left edge */
const spotOf = (lay, room) => { const R = lay.rooms.find(x => x.r === room); return R ? { x: R.workX - HAND, y: R.y, f: R.f } : { x: 0, y: 0, f: 0 }; };
const entryOf = (lay, way, first) => { const f0 = lay.floorY(0);
  if (way === 'window') return { x: -WALL - .1, y: f0 + SILL, f: 0, drop: true };
  if (way === 'roof') { const R = lay.rooms.find(x => x.r === first); return { x: (R ? R.x + R.w / 2 : 1) - .5, y: (R ? R.y : f0) + STOREY - .3, f: R ? R.f : 0, drop: true }; }
  return { x: -WALL - 1.4, y: f0, f: 0 }; };
/* the path from a to b: along the floor, up or down the stair (its foot and head) */
const pathOf = (lay, a, b) => { const pts = [[a.x, a.y]]; if (a.drop) pts.push([a.x + (a.y > lay.floorY(1 || 0) + STOREY - 1 ? 0 : .5), a.f ? lay.floorY(a.f) : lay.floorY(0)]);
  const fa = a.f, fb = b.f; if (fa !== fb && lay.two) { const x1 = lay.W - .12 - HAND * .6, x0 = lay.W - .12 - lay.stairW - .1; const lo = [x0, lay.floorY(0)], hi = [x1, lay.floorY(1)]; if (fa < fb) { pts.push(lo, hi); } else { pts.push(hi, lo); } }
  pts.push([b.x, b.y]); return pts; };
const along = (pts, t) => { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  if (!L) return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], dir: 1 }; let s = t * L; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, s / seg[i]) : 1, a = pts[i], b = pts[i + 1]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dir: Math.sign(b[0] - a[0]) || 1 }; } s -= seg[i]; }
  return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], dir: 1 }; };

/* ---------- the live scene ---------- */
if (typeof document === 'undefined' || !document.createElement) return;
const calm = () => document.documentElement.classList.contains('calm') || !!(Q.S && Q.S.settings && Q.S.settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
let viewEl = null, scenes = null, flashes = {}, opened = {};
Q.on && Q.on('tumbler', (id, k) => { flashes[id] = { i: k - 1, t: performance.now() }; Q.sfx && Q.sfx('tumbler'); });
Q.on && Q.on('thiefopen', id => { opened[id] = performance.now(); });
const findScene = () => { const v = document.getElementById('view'); if (v !== viewEl) { viewEl = v; scenes = v ? v.getElementsByClassName('activity-scene') : null; } if (scenes) for (const s of scenes) if (s.classList.contains('thieve')) return s; return null; };
const mountSet = (sc, n) => { let el = sc.querySelector('canvas.thief-set'); if (!el) { el = document.createElement('canvas'); el.className = 'thief-set'; el.setAttribute('aria-hidden', 'true'); sc.insertBefore(el, sc.firstChild); }
  sc.classList.add('thief-on', 'thief-' + n.job); sc._thief = { id: n.id, el, key: null, cam: null }; return sc._thief; };
const paint = (T, c, k) => { if (T.key === k) return; T.key = k; const el = T.el; if (el.width !== c.width || el.height !== c.height) { el.width = c.width; el.height = c.height; } const x = el.getContext('2d'); x.clearRect(0, 0, el.width, el.height); x.drawImage(c, 0, 0);
  const PX = 3, kk = c.fineK || K(); el.style.width = (c.width / K() * PX) + 'px'; el.style.height = (c.height / K() * PX) + 'px'; };
/* the camera: the set's x (district px) at the scene's centre, eased towards the hero, clamped to the set */
const camTo = (T, sc, S, heroX, now, still) => { const PX = 3, view = sc.clientWidth / PX, w = S.W / S.k; let want = (S.ox / S.k) + heroX; const half = view / 2;
  if (w <= view) want = w / 2; else want = Math.max(half, Math.min(w - half, want));
  T.cam = T.cam == null || still ? want : T.cam + (want - T.cam) * Math.min(1, ((now - (T.camT || now)) / 1000) * 3); T.camT = now; T.el.style.left = `calc(50% - ${Math.round(T.cam * PX)}px)`; return T.cam; };
const loop = now => {
  const sc = findScene(); if (!sc || document.hidden || !sc.clientHeight) return; const n = D.NODE['thieve:' + sc.dataset.task]; if (!n || (n.job !== 'burgle' && n.job !== 'heist')) return;
  if (sc.querySelector('.blackout') && !sc.closest('.working')) return; /* a locked target stays a silhouette on its card */
  let T = sc._thief; if (!T || T.id !== n.id || !T.el.isConnected) T = mountSet(sc, n);
  const act = Q.act && Q.act.kind === 'thieve' && Q.act.id === n.id ? Q.act : null, still = calm(), PX = 3;
  const w = sc.querySelector('.scene-worker'), rig = Q.workRig && Q.workRig.live && Q.workRig.live.sc === sc ? Q.workRig.live : null;
  const H = Math.max(SCENE_H, Math.ceil(sc.clientHeight / PX));
  if (n.job === 'burgle') { const S = setFor(n.id, H), B = Q.burgleInfo(n.id), lay = S.lay; paint(T, compose(S, B.done.map(k => lay.rooms.findIndex(R => R.r === B.rooms[k])).sort()), 'b|' + B.done.join(','));
    const to = spotOf(lay, B.room); let pos = { x: to.x, y: to.y, dir: 1 }, walking = false;
    if (act && w && !still) { const spec = rig && rig.spec, c = spec && Q.workCycle ? Q.workCycle(act, spec) : null, tw = (spec && spec.walk) || .3, t = c ? c.elapsed / Math.max(1, act.dur - (act.rest || 0)) : 1;
      if (t < tw) { const from = B.step === 0 ? entryOf(lay, Q.thiefWay('burgle').id, B.room) : spotOf(lay, B.rooms[B.step - 1]); pos = along(pathOf(lay, from, to), Math.min(1, t / tw * 1.08)); walking = t / tw < .93; } }
    const cam = camTo(T, sc, S, pos.x * MPX, now, still);
    /* a short scene crops from the top; when the hero is upstairs it pans up instead, cropping the ground */
    const want = Math.max(0, GROUND + to.y * MPX + 31 + 4 - sc.clientHeight / PX); T.camY = T.camY == null || still ? want : T.camY + (want - T.camY) * Math.min(1, ((now - (T.camYT || now)) / 1000) * 3); T.camYT = now;
    const dy = Math.round(T.camY * PX); T.el.style.bottom = -dy + 'px';
    if (w) { const left = (S.ox / S.k + pos.x * MPX - cam) * PX; w.style.left = `calc(50% + ${Math.round(left)}px)`; w.style.bottom = Math.round((GROUND + pos.y * MPX) * PX) - dy + 'px'; w.dataset.walking = walking ? '1' : '';
      w.style.scale = walking && pos.dir < 0 ? '-1 1' : ''; const body = w.querySelector('.rig-body > img') || w.querySelector('img');
      if (rig) { rig.back.style.visibility = rig.front.style.visibility = walking ? 'hidden' : ''; if (rig.fx) { rig.fx.style.left = `calc(50% + ${Math.round(left + HAND * MPX * PX)}px)`; rig.fx.style.bottom = Math.round((GROUND + pos.y * MPX + 12) * PX) - dy + 'px'; } }
      if (body && Q.heroWalkUrl) { if (walking) { const fr = Math.floor(now / 140) % 4, u = Q.heroWalkUrl(Q.S.look, fr); if (body.getAttribute('src') !== u) body.setAttribute('src', u); T.walked = true; }
        else if (T.walked) { T.walked = false; if (rig) { rig.posture = null; rig.frame = -1; } else body.setAttribute('src', Q.heroFrameUrl(Q.S.look, null, 'stand')); } } }
    return; }
  /* a heist: the lock's dial turns with the try, the pins show what is known */
  const S = lockSetFor(n.id, H), L = Q.lockInfo(n.id), info = S.info || (S.info = lockInfoOf(n.id)); let a = 0, trying = false;
  if (act && !still && rig && Q.workCycle) { const c = Q.workCycle(act, rig.spec); a = c.resting ? 0 : Math.floor(c.t * 8 + (c.cycle || 0) * 3) % 8; trying = true; }
  const f = flashes[n.id], fl = f && now - f.t < 700 && !still ? f.i : -1, op = opened[n.id], swing = op && now - op < 2400 && !still;
  paint(T, lockCompose(S, { a, known: L.known, trying, flash: fl, open: !!swing }), ['h', a, L.known, trying, fl, !!swing].join('|'));
  const dx = info.dial[0], hx = dx - HAND, cam = camTo(T, sc, S, (S.lx + LOCKW[S.lock.kind] / 2) * MPX, now, true);
  if (w) { const left = (S.ox / S.k + hx * MPX - cam) * PX; w.style.left = `calc(50% + ${Math.round(left)}px)`; w.style.bottom = GROUND * PX + 'px'; w.style.scale = ''; if (rig && rig.fx) { rig.fx.style.left = `calc(50% + ${Math.round(left + HAND * MPX * PX)}px)`; } }
};
Q.frame && Q.frame.add(loop);
/* the progress bar counts rooms (a burglary) or tumblers (a heist), filling through the go */
if (Q.strikesDone) { const sd0 = Q.strikesDone; Q.strikesDone = (act = Q.act, now = Date.now()) => { const n = act && act.kind === 'thieve' && D.NODE['thieve:' + act.id];
  if (n && n.job === 'burgle') { const B = Q.burgleInfo(n.id), f = Math.max(0, Math.min(1, (now - act.t0) / act.dur)); return { k: B.step + f, n: B.n }; }
  if (n && n.job === 'heist') { const L = Q.lockInfo(n.id); if (!L || L.open) return null; const f = Math.max(0, Math.min(1, (now - act.t0) / act.dur)); return { k: L.known + f * Math.min(1, L.T - L.known), n: L.T }; }
  return sd0(act, now); }; }
/* for tests: the drawn geometry in metres and district px */
Q.thiefScene = { MPX, STOREY, SLAB, WALL, DOORH, SILL, LOCKW, LOCKH, LOOKS, layoutOf, setFor, lockSetFor, lockInfoOf, card, FW, TALL,
  meta: id => { const lay = layoutOf(id); if (lay) return { ridge: lay.ridge, eaves: lay.floorY(lay.two ? 1 : 0) + STOREY + .08, lift: lay.lift || 0, storeys: lay.two ? 2 : 1, door: DOORH, sill: SILL, width: lay.W, rooms: lay.rooms.map(R => ({ name: R.r.name, f: R.f, x: R.x, w: R.w, work: R.r.work, workX: R.workX, reach: R.reach })) };
    const Lk = D.HEIST_LOCK[id]; return Lk ? { kind: Lk.kind, w: LOCKW[Lk.kind], h: LOCKH[Lk.kind], dial: lockInfoOf(id).dial[1] } : null; } };
})();
