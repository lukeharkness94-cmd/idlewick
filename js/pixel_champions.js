/* Champions' drawings (13 Dec 2026; js/champions.js). A champion is a named, tougher one of an ordinary creature of
   its region, so its drawing is that creature's own polished drawing, front and side, with what makes it that one
   painted on top in the same material style: Big Kettle's kettle helmet and stitched scar, Greymuzzle's white muzzle
   and the arrows he kept, Captain Spratt's plumed hat, patch and epaulettes, and so on. Not a palette swap: every
   addition changes the silhouette or adds a new material.

   The additions are drawn in 64-unit design coordinates on the finished base painter (one design unit is W / 64 fine
   pixels, so the same numbers draw the 32 x 32 view, its fine detail and the 64 x 64 view), each lit like the rest
   (sphere-lit round parts, edge-lit flat ones, top-left light) and outlined one fine pixel in its own darkest colour,
   with a one-pixel line where it sits on the body. Registered as the champion's A.VIEWS (32 x 32), A.BIG_VIEWS
   (64 x 64: the base's own 64 x 64 drawing where it has one, else its view at twice the detail) and CREATURE_SPECS.
   The keepsakes (A.itemSprite 'keep_<champion>') are 16 x 16 drawings in the items' painter, shown at the room's
   scale on the hearth's shelf and at 64 px (4x the detail) on the field guide page and in the win note. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.VIEWS || !A.BossPainter) return;
const C = Q.data && Q.data.CHAMPIONS; if (!C) return;
const ramp = A.bossRamp || A.ramp;

/* ---------- a painter for additions, in design units on a finished drawing ---------- */
const over = s => {
  const W = s.W || s.w, H = s.H || s.h, u = W / 64, mine = new Uint8Array(W * H), mats = {};
  const mat = c => mats[c] != null ? mats[c] : (mats[c] = s.mat(ramp(c)));
  const put = (X, Y, m, l) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = Y * W + X; s.m[i] = m; s.l[i] = l; s.fixed.delete(i); mine[i] = 1; };
  const fix = (X, Y, c) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = Y * W + X; if (s.m[i] == null) s.m[i] = -1; s.fixed.set(i, c); mine[i] = 2; };
  /* every fine pixel whose centre is in the box, with its design position */
  const each = (x0, y0, x1, y1, f) => { for (let Y = Math.max(0, Math.floor(y0 * u) - 1); Y <= Math.min(H - 1, Math.ceil(y1 * u) + 1); Y++) for (let X = Math.max(0, Math.floor(x0 * u) - 1); X <= Math.min(W - 1, Math.ceil(x1 * u) + 1); X++) f((X + .5) / u, (Y + .5) / u, X, Y); };
  const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)); const qx = a[0] + t * dx, qy = a[1] + t * dy; return { d: Math.hypot(px - qx, py - qy), nx: (px - qx), ny: (py - qy) }; };
  const box = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
  const inPoly = (x, y, pts) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside; };
  const o = {
    /* the top of the drawing at a design column (before anything is added): hats and crowns sit on it */
    top(x) { const X = Math.max(0, Math.min(W - 1, Math.floor(x * u))); for (let Y = 0; Y < H; Y++) { const i = Y * W + X; if (s.m[i] != null && !mine[i]) return Y / u; } return 32; },
    /* a sphere-lit oval */
    ell(cx, cy, rx, ry, c, lv) { const m = mat(c); each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => { const nx = (x - cx) / rx, ny = (y - cy) / ry; if (nx * nx + ny * ny <= 1) put(X, Y, m, lv != null ? lv : A.sphere(nx, ny)); }); return o; },
    /* a flat shape, lit along its top-left edges and shaded along the bottom-right */
    poly(pts, c, lv = 2) { const m = mat(c), [x0, y0, x1, y1] = box(pts), hit = []; each(x0, y0, x1, y1, (x, y, X, Y) => { if (inPoly(x, y, pts)) { put(X, Y, m, lv); hit.push(Y * W + X); } });
      for (const i of hit) { const X = i % W, Y = (i - X) / W, g = (a, b) => (a < 0 || b < 0 || a >= W || b >= H) ? null : s.m[b * W + a]; if (g(X, Y - 1) !== m || g(X - 1, Y) !== m) s.l[i] = Math.max(s.l[i], 3); else if (g(X, Y + 1) !== m || g(X + 1, Y) !== m) s.l[i] = Math.min(s.l[i], 1); } return o; },
    rect(x, y, w, h, c) { return o.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c); },
    /* a round bar through the points: lit on its upper left side */
    tube(pts, r, c) { const m = mat(c), [x0, y0, x1, y1] = box(pts); each(x0 - r, y0 - r, x1 + r, y1 + r, (x, y, X, Y) => { let best = null; for (let i = 1; i < pts.length; i++) { const q = seg(x, y, pts[i - 1], pts[i]); if (!best || q.d < best.d) best = q; }
      if (best && best.d <= r) { const t = (best.nx + best.ny) / (r * 1.4142); put(X, Y, m, t < -.35 ? 3 : t > .45 ? 1 : 2); } }); return o; },
    /* a painted mark of one colour (stitches, a glow, a strap): at least one fine pixel wide */
    mark(pts, c, w = 1) { const [x0, y0, x1, y1] = box(pts), r = Math.max(w / 2, .5 / u); each(x0 - r, y0 - r, x1 + r, y1 + r, (x, y, X, Y) => { for (let i = 1; i < pts.length; i++) if (seg(x, y, pts[i - 1], pts[i]).d <= r) { fix(X, Y, c); return; } }); return o; },
    spot(cx, cy, r, c) { each(cx - r, cy - r, cx + r, cy + r, (x, y, X, Y) => { if (Math.hypot(x - cx, y - cy) <= Math.max(r, .5 / u)) fix(X, Y, c); }); return o; },
    /* repaint what is already drawn inside a shape, keeping its light (stripes of paint on skin) */
    paint(pts, c, f = () => true) { const m = mat(c), [x0, y0, x1, y1] = box(pts); each(x0, y0, x1, y1, (x, y, X, Y) => { const i = Y * W + X; if (s.m[i] == null || s.m[i] < 0 || s.l[i] === 0 || !inPoly(x, y, pts) || !f(x, y)) return; s.m[i] = m; }); return o; },
    /* the outline: empty pixels round an addition take its darkest colour; where it sits on the body, a line of it */
    done() { const add = [];
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (s.m[i] != null && !(s.m[i] < 0 && !s.fixed.has(i))) continue;
        for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const x = X + a, y = Y + b; if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y * W + x; if (!mine[j]) continue;
          add.push([i, s.m[j] >= 0 && !s.fixed.has(j) ? s.m[j] : null, s.fixed.get(j)]); break; } }
      const ring = new Set(add.map(e => e[0]));
      for (const [i, m, c] of add) { if (m != null) { s.m[i] = m; s.l[i] = 0; s.fixed.delete(i); } else { if (s.m[i] == null) s.m[i] = -1; s.fixed.set(i, A.mix(c || '#000000', '#140c10', .7)); } }
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (mine[i] !== 1 || s.l[i] === 0) continue;
        if ([[0, 1], [1, 0]].some(([a, b]) => { const x = X + a, y = Y + b; if (x >= W || y >= H) return false; const j = y * W + x; return s.m[j] != null && !mine[j] && !ring.has(j); })) s.l[i] = 1; }
      return s; } };
  return o; };

/* ---------- the additions, front and side, for each champion ---------- */
const IRON = '#5c616b', SOOT = '#474a52', BRASS = '#c9a24a', GOLD = '#e0b048', SHAFT = '#7a5a3a', FLETCH = '#e8e0d0';
const arrow = (o, a, b, fl = FLETCH, broken = false) => { o.mark([a, b], SHAFT, 1.2); if (broken) { o.mark([[b[0] - .8, b[1] - .4], [b[0] + .8, b[1] + .4]], '#c8a878', 1); return; }
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
  for (const k of [0, 1.6]) { const x = b[0] - ux * k, y = b[1] - uy * k; o.mark([[x + px * 1.6, y + py * 1.6], [x - px * 1.6, y - py * 1.6]], k ? '#b84a3a' : fl, 1.1); } };
const stitches = (o, a, b, n) => { o.mark([a, b], '#c88078', 1.6); for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), px = -dy / L * 1.6, py = dx / L * 1.6; o.mark([[x - px, y - py], [x + px, y + py]], '#4a2226', .9); } };
const chain = (o, x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (i % 2) o.ell(x, y, .9, 1.5, IRON); else o.ell(x, y, 1.5, .9, '#7a808a'); } };
const spikes = (o, xs, y, up) => { for (const x of xs) o.poly(up ? [[x - 1.2, y], [x, y - 2.6], [x + 1.2, y]] : [[x - 1.2, y], [x, y + 2.6], [x + 1.2, y]], '#c8c4b8'); };
const spoon = (o, x, y) => { o.mark([[x, y + 4.5], [x, y + 1]], '#b8bcc6', 1); o.ell(x, y, 1.3, 1.7, '#d8dce4'); };
const ADD = {
  champ_kettle: { base: 'goblin_brute',
    front: o => { o.tube([[28, 5], [34, 1.6], [40, 5]], .9, IRON); o.ell(34, 8, 9.5, 5.5, SOOT).rect(20, 11, 24, 3, '#3a3d44').tube([[41, 9], [45, 6], [48.5, 3]], 1.6, SOOT).spot(48.6, 2.6, .8, '#22242a');
      o.mark([[27, 6], [30, 5]], '#8a8e98', 1); stitches(o, [30, 27], [38, 33], 4); o.rect(43, 42, 8, 4, IRON).spot(45, 43.6, .6, '#c8ccd4').spot(49, 43.6, .6, '#c8ccd4'); },
    side: o => { o.tube([[40, 10], [45, 7], [50, 10]], .9, IRON); o.ell(45, 14, 8.5, 5, SOOT).rect(36, 16, 18, 3, '#3a3d44').tube([[52, 14], [57, 10], [60, 6.5]], 1.6, SOOT).spot(60.2, 6, .8, '#22242a');
      o.mark([[40, 11], [43, 10]], '#8a8e98', 1); stitches(o, [26, 26], [34, 33], 4); } },
  champ_greymuzzle: { base: 'dire_wolf',
    front: o => { o.paint([[27, 35], [37, 35], [36, 44], [28, 44]], '#c8c6be'); o.paint([[22, 22], [42, 22], [42, 30], [22, 30]], '#a8a8a4', (x, y) => (Math.floor(x * .7) + Math.floor(y * .5)) % 3 === 0); arrow(o, [26, 45], [22, 36]); arrow(o, [38, 44], [43, 37]); },
    side: o => { o.paint([[52, 32], [64, 32], [64, 42], [52, 42]], '#c8c6be'); o.paint([[44, 24], [60, 24], [60, 34], [44, 34]], '#a8a8a4', (x, y) => (Math.floor(x * .7) + Math.floor(y * .5)) % 3 === 0);
      arrow(o, [22, 32], [17, 22]); arrow(o, [28, 31], [26, 20]); arrow(o, [34, 31], [36, 26], FLETCH, true); o.mark([[24, 38], [30, 42]], '#d8c8c0', 1.2); } },
  champ_spratt: { base: 'pirate',
    front: o => { const y = o.top(36); o.tube([[34, y + 1], [39, y - 2], [45, y - 2.6], [49.5, y]], 1.1, '#c8483a').mark([[36, y - .4], [44, y - 2]], '#e8806a', .7).spot(49.8, y + .6, 1, '#f0e8d8'); o.mark([[18, 11], [46, 11]], GOLD, 1.2);
      o.mark([[35, 17], [41, 13.5]], '#1e1418', 1); o.mark([[35, 17], [26, 14.5]], '#1e1418', 1); o.ell(35, 18.5, 2, 1.8, '#26201e', 2);
      for (const x of [24, 42]) { o.ell(x, 27, 3.2, 1.7, GOLD); for (const d of [-2, 0, 2]) o.mark([[x + d, 28.6], [x + d, 30.4]], '#c89030', .9); } },
    side: o => { const y = o.top(30); o.tube([[31, y + 1], [26, y - 2.4], [20, y - 2.6], [16, y - .6]], 1.1, '#c8483a').mark([[29, y - .8], [21, y - 2]], '#e8806a', .7).spot(15.6, y, 1, '#f0e8d8'); o.mark([[36, 17], [30, 14]], '#1e1418', 1); o.ell(37, 18.5, 2, 1.8, '#26201e', 2);
      o.ell(30, 27, 3.2, 1.7, GOLD); for (const d of [-2, 0, 2]) o.mark([[30 + d, 28.6], [30 + d, 30.4]], '#c89030', .9); } },
  champ_shackles: { base: 'troll',
    front: o => { o.paint([[8, 27], [20, 27], [20, 37], [8, 37]], '#4a6a9a', (x, y) => ((x + y) % 5) < 1.6); o.rect(3, 43, 10, 3, IRON).spot(5, 44.4, .6, '#c8ccd4').spot(11, 44.4, .6, '#c8ccd4');
      chain(o, 8, 47.5, 9, 57, 6); o.poly([[8, 58], [10.6, 58.4], [9.6, 60.4], [7.4, 59.6]], '#7a808a'); o.rect(49, 41, 11, 3, IRON).spot(51, 42.4, .6, '#c8ccd4').spot(58, 42.4, .6, '#c8ccd4'); },
    side: o => { o.paint([[14, 23], [26, 23], [26, 33], [14, 33]], '#4a6a9a', (x, y) => ((x + y) % 5) < 1.6); o.rect(45, 42, 6, 4, IRON).spot(48, 43.6, .6, '#c8ccd4');
      chain(o, 48, 47.5, 49, 56, 5); o.poly([[48, 57], [50.6, 57.4], [49.6, 59.4], [47.4, 58.6]], '#7a808a'); } },
  champ_rattlesby: { base: 'skeleton',
    front: o => { o.poly([[24, 26], [42, 26], [41, 36], [33, 39], [25, 36]], '#9a6a44'); o.paint([[24, 26], [42, 26], [41, 36], [33, 39], [25, 36]], '#7a4a30', (x, y) => (Math.floor(x * 1.3) * 7 + Math.floor(y * 1.3) * 3) % 11 === 0);
      for (const [x, y] of [[26, 28], [40, 28], [33, 37]]) o.spot(x, y, .7, '#e0c090'); o.tube([[26, 27], [40, 36.5]], 1.3, '#a8383a'); const y = o.top(33); o.tube([[33, y + 1], [34.5, y - 2.5], [38, y - 4], [41, y - 3]], 1.1, '#c84a4a').mark([[34.6, y - 2], [37.6, y - 3.4]], '#f08a7a', .7); },
    side: o => { o.poly([[24, 27], [36, 27], [38, 33], [34, 37], [25, 37]], '#9a6a44'); o.paint([[24, 27], [36, 27], [38, 33], [34, 37], [25, 37]], '#7a4a30', (x, y) => (Math.floor(x * 1.3) * 7 + Math.floor(y * 1.3) * 3) % 11 === 0);
      o.spot(27, 29, .7, '#e0c090').spot(34, 30, .7, '#e0c090'); o.tube([[25, 28], [36, 35.5]], 1.3, '#a8383a'); const y = o.top(29); o.tube([[29, y + 1], [27, y - 2.5], [23, y - 4], [20, y - 3]], 1.1, '#c84a4a').mark([[27, y - 2], [23.6, y - 3.4]], '#f08a7a', .7); } },
  champ_cinderjaw: { base: 'hound',
    front: o => { o.rect(23, 41, 18, 3, '#3a2a24'); spikes(o, [25, 29, 33, 37, 40], 44, false); o.spot(32, 42.4, .9, '#c9a24a'); o.mark([[26, 26], [31, 33]], '#e05a20', 1.8); o.mark([[26, 26], [31, 33]], '#ffc060', .8); },
    side: o => { o.poly([[38, 30], [42, 29], [45, 37], [41, 38]], '#3a2a24'); spikes(o, [40.5, 43.5], 38.2, false); o.mark([[14, 36], [22, 42]], '#e05a20', 1.8); o.mark([[14, 36], [22, 42]], '#ffc060', .8); } },
  champ_shriek: { base: 'harpy',
    front: o => { const y = o.top(33) + 1.2; for (const x of [26, 29.5, 33, 36.5, 40]) spoon(o, x, y - 4.6); o.rect(25, y, 16, 2, '#c8ccd4'); for (let x = 26; x <= 38; x += 2) o.spot(x, 30 + Math.abs(x - 32) * .12, .8, x % 4 ? GOLD : '#d8dce4'); },
    side: o => { const y = o.top(33) + 1.2; for (const x of [28, 31.5, 35, 38.5]) spoon(o, x, y - 4.6); o.rect(27, y, 13, 2, '#c8ccd4'); } },
  champ_stayed: { base: 'voidknight',
    front: o => { o.tube([[14, 6], [14, 58]], .9, '#6a4a30'); o.spot(14, 5.4, 1.1, BRASS); o.poly([[15, 7], [27, 8], [26, 14], [23, 12], [21, 16], [18, 13], [15, 16]], '#9a5a5a'); o.paint([[15, 7], [27, 8], [26, 14], [15, 16]], '#c8b070', (x, y) => y > 9.4 && y < 11);
      o.tube([[33, 1.5], [39, 1], [45, 3], [49, 7]], 1.5, '#8a6a9a'); },
    side: o => { o.tube([[12, 6], [12, 58]], .9, '#6a4a30'); o.spot(12, 5.4, 1.1, BRASS); o.poly([[11, 7], [1, 8], [2, 14], [4, 12], [6, 16], [8, 13], [11, 16]], '#9a5a5a'); o.paint([[11, 7], [1, 8], [2, 14], [11, 16]], '#c8b070', (x, y) => y > 9.4 && y < 11);
      o.tube([[28, 1.5], [22, 1.5], [16, 4], [13, 8]], 1.5, '#8a6a9a'); } }
};
const MADE = [];
for (const [id, a] of Object.entries(ADD)) { const fF = A.VIEWS.front[a.base], fS = A.VIEWS.side[a.base]; if (!fF || !fS || !C[id]) continue;
  const BV = A.BIG_VIEWS || (A.BIG_VIEWS = { front: {}, side: {} });
  const view = (f, add) => { const g = () => { const s = f(); if (!s || !s.m) return s; const o = over(s); add(o); o.done(); return s; }; g.hand = true; g.champ = a.base; if (f.flies) g.flies = true; return g; };
  const big = (f32, f64, add) => { const g = f64 ? () => { const s = f64(); if (!s || !s.m) return s; const o = over(s); add(o); o.done(); return s; }
    : () => A.atScale(2, () => { const s = f32(); if (!s || !s.m) return s; const o = over(s); add(o); o.done(); return s; }); g.hand = true; g.fin = true; g.champ = a.base; return g; };
  A.VIEWS.front[id] = view(fF, a.front); A.VIEWS.side[id] = view(fS, a.side);
  BV.front[id] = big(fF, BV.front[a.base], a.front); BV.side[id] = big(fS, BV.side[a.base], a.side);
  if (A.CREATURE_SPECS) A.CREATURE_SPECS[id] = () => A.VIEWS.front[id]();
  MADE.push(id); }

/* ---------- the keepsakes: 16 x 16 in the items' painter ---------- */
const { Spr } = A, rp = c => A.ramp(c);
const KEEP = {
  champ_kettle: s => { const k = rp('#5c616b'); s.ell(8, 9, 5.6, 4.6, k); s.rect(3, 12, 11, 2, rp('#3a3d44')); s.line(12, 8, 14, 5, k); s.line(14, 5, 15, 4, rp('#3a3d44')); s.line(5, 5, 8, 3, rp('#8a8e98')); s.line(8, 3, 11, 5, rp('#8a8e98')); s.fix(6, 7, '#c8ccd4'); s.fix(9, 10, '#3a3d44'); s.fix(10, 9, '#3a3d44'); s.fix(15, 3, '#e8eef4'); s.fix(15, 1, '#e8eef4'); },
  champ_greymuzzle: s => { for (const [x, d] of [[4, 0], [8, 1], [12, 0]]) { s.line(x, 15, x + 1, 4 + d, rp('#7a5a3a')); s.fix(x + 1, 3 + d, '#e8e0d0'); s.fix(x, 3 + d, '#e8e0d0'); s.fix(x + 2, 3 + d, '#e8e0d0'); s.fix(x + 1, 5 + d, '#b84a3a'); } s.rect(3, 11, 11, 2, rp('#9a7a4a')); s.fix(8, 11, '#e0c070'); },
  champ_spratt: s => { const b = rp('#c9a24a'); s.rect(1, 6, 9, 4, b); s.rect(9, 5, 4, 6, b); s.rect(13, 4, 3, 8, rp('#a8822e')); s.line(1, 7, 9, 7, null, '#f0d890'); s.fix(15, 7, '#bfe0f0'); s.fix(15, 8, '#7ab0d0'); s.rect(4, 6, 1, 4, rp('#8a6a20')); s.rect(10, 5, 1, 6, rp('#8a6a20')); },
  champ_shackles: s => { const i = rp('#7a808a'); s.ell(5, 5, 3.4, 3.4, i, { flat: true }); s.ell(5, 5, 1.6, 1.6, rp('#2a2c32'), { flat: true }); s.rect(7, 7, 8, 2, i); s.rect(12, 9, 2, 3, i); s.rect(10, 9, 1, 2, i); s.fix(3, 3, '#d8dce4'); s.fix(9, 7, '#d8dce4'); },
  champ_rattlesby: s => { const r = rp('#9a6a44'); s.rect(2, 6, 7, 3, r); s.line(2, 9, 2, 13, r); s.ell(12, 7.5, 3.4, 3.4, rp('#b07a4a'), { flat: true }); s.ell(12, 7.5, 1.2, 1.2, rp('#5a3a22'), { flat: true }); for (const [x, y] of [[12, 3], [15, 7], [12, 12], [8, 7]]) s.fix(x, y, '#c88a50'); s.fix(4, 7, '#d8a878'); },
  champ_cinderjaw: s => { const l = rp('#3a2a24'); s.ell(8, 8, 6.4, 6.4, l, { flat: true }); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 8, y - 8) < 4.4) s.erase(x, y);
    for (const [x, y] of [[8, 0], [14, 4], [15, 10], [8, 15], [2, 11], [1, 5]]) s.fix(x, y, '#d8d4c8'); s.fix(4, 3, '#ffc060'); s.fix(12, 12, '#e05a20'); s.fix(13, 6, '#c9a24a'); },
  champ_shriek: s => { s.rect(1, 10, 14, 3, rp('#c8ccd4')); for (const x of [2, 5, 8, 11, 14]) { s.line(x, 10, x, 5, rp('#b8bcc6')); s.ell(x, 3.5, 1.2, 1.8, rp('#d8dce4'), { flat: true }); s.fix(x, 3, '#ffffff'); } s.fix(5, 11, '#e0b048'); s.fix(11, 11, '#e0b048'); },
  champ_stayed: s => { s.line(3, 1, 3, 15, rp('#6a4a30')); s.fix(3, 0, '#c9a24a'); s.poly([[4, 2], [15, 3], [14, 8], [12, 6], [10, 10], [8, 7], [4, 10]], rp('#9a5a5a')); s.line(4, 5, 14, 5, null, '#c8b070'); s.fix(9, 4, '#e8d8a0'); }
};
const it0 = A.itemSprite;
if (it0) A.itemSprite = id => { const k = /^keep_(champ_\w+)$/.exec(String(id || '')); if (!k || !KEEP[k[1]]) return it0(id); const s = Spr(16, 16); KEEP[k[1]](s); return s; };
/* the keepsake at 64 px for cards and notes: its 16 x 16 drawing at four times the detail */
A.keepsakeUrl = id => KEEP[id] && A.fineUrl ? A.fineUrl('keepsake:' + id, 4, () => A.itemSprite('keep_' + id)) : null;
A.CHAMPION_ART = { made: () => MADE.slice(), keeps: () => Object.keys(KEEP) };
})();
