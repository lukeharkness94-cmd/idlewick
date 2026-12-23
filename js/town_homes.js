/* Idlewick: the streets' ordinary buildings, one drawing for each kind (owner, 22 Dec 2026: no town of one house drawn
   again and again; the Cold Edge street of eight different fronts was the approved sample).
   This file is the painters' shared kit: A.TOWN_ART.kit.home(o, w, h, draw, opt) opens a sheet w wide and h high and
   hands draw the helpers below. Each town's own buildings and where they stand are in js/town_homes_<town>.js: painters
   on A.TOWN_ART.arch and a list on the plan, P.homes = [{ t: kind, x, base, w, ... }]. js/town_scene.js lights a home
   once its town is mended enough (o.dark keeps one unlit for good) and boards up the rest. Without these files a town
   keeps its trade, sites and landmark and simply has no homes.
   Coordinates: x runs from 0 at the building's left wall, y is the height above the ground, so a wall 14 high is
   stone(0, 14, w, 14, colour). Everything is painted on the scene's fine grid. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.townPx || !A.TOWN_ART || !A.TOWN_ART.kit) return;
const { Spr, mix, fixed, hash2, GLASS, DARK_GLASS } = A.townPx, R = Math.round, cl = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- surfaces: a map of light levels, laid by hand rather than by ruler ---- */
/* courses of blocks: each row its own depth, each block its own width and tone */
const blocks = (sd, W, H, rowH, blockW, o = {}) => { const L = new Uint8Array(W * H).fill(2); let y = 0, r = 0;
  while (y < H) { const rh = Math.max(2, rowH(r)); let x = -R(hash2(r, sd + 3) * blockW(r, 0)), i = 0;
    while (x < W) { const bw = Math.max(2, blockW(r, i)), t = hash2(i + 1, r + sd * 7), tone = t > 1 - (o.vary || .15) ? 1 : t < (o.vary || .15) ? -1 : 0, cut = o.ragged ? R(hash2(i, r * 3 + sd) * o.ragged) : 0;
      for (let j = 0; j < rh; j++) for (let k = 0; k < bw; k++) { const X = x + k, Y = y + j; if (X < 0 || X >= W || Y >= H) continue; const low = j >= rh - 1 - cut, right = k === bw - 1;
        L[Y * W + X] = low ? (o.deep ? 0 : 1) : right ? 1 : cl(2 + tone + (j === 0 && !o.flat ? 1 : 0), 1, 4); }
      x += bw; i++; } y += rh; r++; } return L; };
const TEX = {
  flat: (s, W, H) => new Uint8Array(W * H).fill(2),
  stone: (s, W, H, K) => blocks(s, W, H, r => R((1.6 + hash2(s, r) * 1.7) * K), (r, i) => R((2.4 + hash2(i + s, r) * 4) * K)),
  ashlar: (s, W, H, K) => blocks(s, W, H, r => R((3.4 + hash2(s, r)) * K), (r, i) => R((5 + hash2(i + s, r) * 4) * K), { vary: .1 }),
  brick: (s, W, H, K) => blocks(s, W, H, () => Math.max(2, R(1.25 * K)), (r, i) => R((2.2 + (hash2(i, r + s) > .8 ? .8 : 0)) * K), { vary: .13, flat: K < 3 }),
  tile: (s, W, H, K) => blocks(s, W, H, () => 2 * K, (r, i) => R((2 + hash2(i + s, r) * .8) * K), { vary: .12, ragged: K > 1 ? .6 : 0 }),
  slate: (s, W, H, K) => blocks(s, W, H, () => R(1.75 * K), (r, i) => R((1.8 + hash2(i + s, r) * 2.4) * K), { vary: .17 }),
  shingle: (s, W, H, K) => blocks(s, W, H, r => R((1.8 + hash2(s, r) * .5) * K), (r, i) => R((1.2 + hash2(i + s, r) * 1.2) * K), { vary: .2, ragged: K > 1 ? 1.2 : 0 }),
  slab: (s, W, H, K) => blocks(s, W, H, r => R((2.6 + hash2(s, r)) * K), (r, i) => R((3.5 + hash2(i + s, r) * 4) * K), { vary: .2 }),
  clap: (s, W, H, K) => blocks(s, W, H, () => R(1.75 * K), (r, i) => R((8 + hash2(i + s, r) * 14) * K), { vary: .12 }),
  /* field stones: rounded lumps of any size with dark joints */
  field: (s, W, H, K) => { const L = new Uint8Array(W * H), g = 2.7 * K, pt = (a, b) => [(a + .15 + hash2(a + s, b) * .7) * g, (b + .15 + hash2(a, b + s) * .7) * g * .8];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.floor(x / g), b = Math.floor(y / (g * .8)); let d1 = 1e9, d2 = 1e9, q = null; for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const [px, py] = pt(i, j), d = Math.hypot((x - px) * .85, y - py); if (d < d1) { d2 = d1; d1 = d; q = [i, j, px, py]; } else if (d < d2) d2 = d; }
      const t = hash2(q[0] * 5 + s, q[1] * 3); L[y * W + x] = d2 - d1 < .75 ? (K > 1 ? 0 : 1) : cl(2 + (t > .8 ? 1 : t < .2 ? -1 : 0) + (x + y < q[2] + q[3] - K * .9 ? 1 : 0), 1, 4); } return L; },
  plank: (s, W, H, K) => { const L = new Uint8Array(W * H).fill(2); let x = 0, i = 0; while (x < W) { const bw = Math.max(2, R((1.6 + hash2(i, s) * 1.6) * K)), t = hash2(i + 3, s + 1), tone = t > .82 ? 1 : t < .18 ? -1 : 0, nail = R(K * (1 + hash2(i, 9)));
      for (let k = 0; k < bw && x + k < W; k++) for (let y = 0; y < H; y++) { let lv = k === bw - 1 ? 1 : k === 0 ? 3 : 2 + tone; if (k && k < bw - 1 && hash2((x + k) * 3, Math.floor(y / (K * 2.4)) + s) > .86) lv--; if (k === 1 && (y === nail || y === H - 2 - nail)) lv = 0; L[y * W + x + k] = cl(lv, 0, 4); }
      x += bw; i++; } return L; },
  log: (s, W, H, K) => { const L = new Uint8Array(W * H).fill(2), P = R(2.75 * K); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y % P, r = Math.floor(y / P); L[y * W + x] = k === P - 1 ? 0 : k === 0 ? 3 : k === 1 ? (K > 1 ? 3 : 2) : hash2(Math.floor(x / (K * 3)) + r * 5, r + s) > .84 ? 1 : 2; } return L; },
  /* limewash or daub: a grain, and a tide of damp along the foot */
  plaster: (s, W, H, K) => { const L = new Uint8Array(W * H).fill(2); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = hash2(x + s, y), b = hash2(Math.floor(x / (K * 3)) + s, Math.floor(y / (K * 2.5))), damp = y > H - K * (1.5 + hash2(Math.floor(x / (K * 2)), s) * 2.5); L[y * W + x] = damp ? (h > .3 ? 1 : 2) : h > .95 ? 3 : h < .03 ? 1 : b > .93 ? 3 : 2; } return L; },
  thatch: (s, W, H, K) => { const L = new Uint8Array(W * H).fill(2), P = R(4.4 * K); for (let x = 0; x < W; x++) { const off = R(hash2(Math.floor(x / 2), s) * K * 1.4); for (let y = 0; y < H; y++) { const yy = y + off, k = yy % P, h = hash2(x + s, Math.floor(yy / (K * 1.8))); L[y * W + x] = k >= P - (K > 1 ? 2 : 1) ? 1 : h > .8 ? 3 : h < .3 ? 1 : 2; } } return L; },
  pan: (s, W, H, K) => { const L = new Uint8Array(W * H), P = Math.max(3, R(2.25 * K)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = Math.floor(x / P), k = x % P, j = (y + (hash2(c, s) > .5 ? 1 : 0)) % (3 * K), t = hash2(c, Math.floor(y / (3 * K)) + s); L[y * W + x] = j === 3 * K - 1 ? 1 : k === 0 ? 3 : k === P - 1 ? 0 : cl(2 + (t > .88 ? 1 : t < .12 ? -1 : 0), 1, 3); } return L; },
  turf: (s, W, H, K) => { const L = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = hash2(x + s, y >> 1), b = hash2(Math.floor(x / (K * 2.5)), Math.floor(y / (K * 2)) + s); L[y * W + x] = h > .84 ? 3 : h < .14 ? 0 : b > .6 ? 2 : b < .2 ? 1 : 2; } return L; },
  /* sheets with a standing seam every few feet */
  tin: (s, W, H, K) => { const L = new Uint8Array(W * H).fill(2), P = R(3.5 * K); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = x % P, c = Math.floor(x / P); L[y * W + x] = k === 0 ? 4 : k === 1 ? 1 : hash2(c, Math.floor(y / (K * 5)) + s) > .75 ? 3 : 2; } return L; }
};
const LOW = { thatch: 1, turf: 1 };

/* ---- a sheet to paint one building on, and the helpers that paint on it ---- */
const home = (o, w, h, draw, opt = {}) => {
  const pad = opt.pad || 8, front = opt.front || 0, s = new Spr(w + pad * 2, h + 3 + front), K = s.K, wx = pad, base = h + 2, mats = new Map(), out = { windows: [], lamps: [], chimney: null, door: null };
  const M = c => { const k = Array.isArray(c) ? c.join() : c; if (!mats.has(k)) mats.set(k, s.mat(c, opt.cool ? { cool: opt.cool } : undefined)); return mats.get(k); }, X = x => wx + x, Y = y => base - y, fx = x => R((wx + x) * K), fy = y => R((base - y) * K);
  const seed = (o.v || 0) * 17 + w;
  const B = { s, o, w, h, K, out, M, seed, lit: !!o.lit, mix,
    fp: (x, y, c, l = 2) => { s.sf(fx(x), fy(y), M(c), l); }, /* one fine pixel */
    thin: (x0, y0, x1, y1, c, l = 1) => { const a = fx(x0), b = fy(y0), n = Math.max(Math.abs(fx(x1) - a), Math.abs(fy(y1) - b), 1); for (let i = 0; i <= n; i++) s.sf(R(a + (fx(x1) - a) * i / n), R(b + (fy(y1) - b) * i / n), M(c), l); }, /* a line one fine pixel thick */
    beam: (x0, y0, x1, y1, c, l = 2, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), .5) * K, T = Math.max(1, R(t * K)); for (let i = 0; i <= n; i++) { const a = fx(x0 + (x1 - x0) * i / n), b = fy(y0 + (y1 - y0) * i / n); for (let j = 0; j < T; j++) for (let k = 0; k < T; k++) s.sf(a + k, b + j, M(c), K > 1 && j === T - 1 && k === T - 1 && T > 1 ? Math.max(0, l - 1) : l); } }, /* a timber */
    box: (x, y, bw, bh, c, l) => { const a = fx(x), b = fy(y), W = R(bw * K), H = R(bh * K); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) s.sf(a + i, b + j, M(c), l != null ? l : j === 0 || i === 0 ? 3 : j === H - 1 || i === W - 1 ? 1 : 2); },
    ell: (x, y, rx, ry, c, l) => { s.ell(X(x) - .5, Y(y) - .5, rx, ry, M(c), l != null ? { flat: l } : {}); },
    poly: (pts, c, l = 2) => { s.poly(pts.map(([a, b]) => [X(a), Y(b)]), M(c), { flat: l }); },
    /* a wall in any of the surfaces above */
    wall: (x, y, bw, bh, c, tex = 'stone', sd = 0) => { const a = fx(x), b = fy(y), W = R(bw * K), H = R(bh * K), L = TEX[tex](seed + sd, W, H, K), m = M(c); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let lv = L[j * W + i]; if (i === W - 1) lv = Math.min(lv, 1); if (i === 0) lv = Math.max(lv, 3); s.sf(a + i, b + j, m, lv); } },
    /* the same surface cut to a shape: gables, buttresses, a leaning wall */
    cut: (pts, c, tex = 'stone', sd = 0) => { const P = pts.map(([a, b]) => [(X(a)) * K, (Y(b)) * K]), x0 = Math.floor(Math.min(...P.map(p => p[0]))), x1 = Math.ceil(Math.max(...P.map(p => p[0]))), y0 = Math.floor(Math.min(...P.map(p => p[1]))), y1 = Math.ceil(Math.max(...P.map(p => p[1]))), W = x1 - x0 + 1, H = y1 - y0 + 1, L = TEX[tex](seed + sd, W, H, K), m = M(c);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y + .5) !== (yj > y + .5) && x + .5 < (xj - xi) * (y + .5 - yi) / (yj - yi) + xi) inside = !inside; } if (inside) s.sf(x, y, m, L[(y - y0) * W + x - x0]); } },
    /* darker by d steps: under an eave, beside a wall that stands forward, inside a doorway */
    shade: (x, y, bw, bh, d = 1) => { const a = fx(x), b = fy(y); for (let j = 0; j < R(bh * K); j++) for (let i = 0; i < R(bw * K); i++) { const X1 = a + i, Y1 = b + j; if (s.gf(X1, Y1) >= 0) { const q = Y1 * s.w + X1; s.l[q] = cl(s.l[q] - d, 0, 4); } } },
    clear: (x, y, bw, bh) => { const a = fx(x), b = fy(y); for (let j = 0; j < R(bh * K); j++) for (let i = 0; i < R(bw * K); i++) { const X1 = a + i, Y1 = b + j; if (X1 >= 0 && Y1 >= 0 && X1 < s.w && Y1 < s.h) s.m[Y1 * s.w + X1] = -1; } },
    /* another colour coming through in clumps: moss, soot, bare brick under fallen plaster */
    stain: (x, y, bw, bh, c, amt = .3, sd = 1, size = 1.4) => { const a = fx(x), b = fy(y), m = M(c), g = Math.max(1, size * K); for (let j = 0; j < R(bh * K); j++) for (let i = 0; i < R(bw * K); i++) { const X1 = a + i, Y1 = b + j, h = hash2(Math.floor(X1 / g) + sd * 5, Math.floor(Y1 / g) + sd); if (h < amt * (hash2(X1, Y1 + sd) > .25 ? 1 : .4) && s.gf(X1, Y1) >= 0) s.m[Y1 * s.w + X1] = m; } },
    /* a roof whose ridge runs along the street, seen from above at a slant: far slope, ridge, near slope, eave. top,
       ridge and eave are heights or functions of 0..1 along it; sag lets the ridge drop in the middle */
    roof: r => { const a = fx(r.x0), b = fx(r.x1), W = b - a, val = (v, t) => typeof v === 'function' ? v(t) : v, tex = r.tex || 'tile', m = M(r.col), sd = seed + (r.sd || 0), sag = r.sag || 0, maxN = Math.ceil((val(r.ridge, .5) - Math.min(val(r.eave, 0), val(r.eave, .5), val(r.eave, 1)) + 6) * K), maxF = Math.ceil((val(r.top, .5) - val(r.ridge, .5) + 6) * K);
      const N = TEX[tex](sd, W, maxN + K * 4, K), F = TEX[tex](sd + 5, W, maxF + K * 4, K), rag = LOW[tex];
      for (let i = 0; i < W; i++) { const t = (i + .5) / W, wob = rag ? (hash2(Math.floor(i / (K * 3)), sd) - .5) * .5 : 0, d = -sag * Math.sin(Math.PI * t) + wob, rd = r.round ? Math.max(0, 1 - Math.min(i, W - 1 - i) / (r.round * K)) : 0, cut = rd * rd * r.round * .8 || 0;
        const y0 = fy(val(r.top, t) + d - cut), yr = fy(val(r.ridge, t) + d - cut * .5), ye = fy(val(r.eave, t) - (rag ? hash2(i, sd + 9) * .7 : 0) - sag * .25 * Math.sin(Math.PI * t) + cut * .25);
        for (let y = y0; y < ye; y++) { const far = y < yr, k = far ? y - y0 : y - yr; let lv = (far ? F : N)[Math.min((far ? maxF : maxN), k) * W + i]; const span = Math.max(1, ye - yr), hl = r.hipL ? r.hipL * K * (far ? (y - y0) / Math.max(1, yr - y0) : 1 - k / span) : 0, hr = r.hipR ? r.hipR * K * (far ? (y - y0) / Math.max(1, yr - y0) : 1 - k / span) : 0;
          if (far) lv++; if (i < hl) lv++; else if (i > W - 1 - hr) lv--; if ((r.hipL && Math.abs(i - hl) < .8) || (r.hipR && Math.abs(W - 1 - i - hr) < .8)) lv = 3; if (y === yr || (K > 1 && y === yr - 1)) lv = r.cap ? (Math.floor(i / (K * 2)) % 2 ? 4 : 3) : 4; if (y === yr + 1 && K > 1) lv = 1; if (i === 0) lv = Math.max(lv, 3); if (i === W - 1) lv = Math.min(lv, 1); if (y >= ye - 1) lv = 0; else if (y >= ye - 1 - (rag ? K : 0)) lv = 1; s.sf(a + i, y, m, cl(lv, 0, 4)); }
        for (let y = ye; y < ye + R(1.3 * K); y++) if (s.gf(a + i, y) >= 0) { const q = y * s.w + a + i; s.l[q] = cl(s.l[q] - 1, 0, 4); } /* the eave's shadow */ } },
    /* a gable to the street: two slopes running back from it, never quite the same pitch; ax, ay the peak, el and er the
       eaves, d how far the roof runs back, wall [colour, surface] what fills the gable */
    gable: r => { const m = M(r.col), tex = r.tex || 'tile', D = R(r.d * K), sd = seed + (r.sd || 0), er = r.er == null ? r.el : r.er, a = fx(r.x0), c = fx(r.ax), b = fx(r.x1);
      if (r.wall) B.cut([[r.x0 + (r.over == null ? 1.5 : r.over), r.el - .5], [r.ax, r.ay], [r.x1 - (r.over == null ? 1.5 : r.over), er - .5]], r.wall[0], r.wall[1] || 'plaster', 11);
      const sg = r.sag || 0; for (const [x0, x1, y0, y1, side] of [[a, c, r.el, r.ay, 0], [c, b, r.ay, er, 1]]) { const W = Math.max(1, x1 - x0), L = TEX[tex](sd + side, D + 2, W + 2, K); for (let i = 0; i < W; i++) { const t = i / W, y = fy(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sg), run = side ? i : W - 1 - i; for (let j = 0; j < D; j++) { let lv = L[Math.min(W + 1, run) * (D + 2) + j] + (side ? -1 : 1); if (j === 0) lv = side ? 1 : 4; s.sf(x0 + i, y - j, m, cl(lv, side ? 0 : 1, 4)); }
          for (let j = 1; j <= R(1.2 * K); j++) if (s.gf(x0 + i, y + j) >= 0) { const q = (y + j) * s.w + x0 + i; s.l[q] = cl(s.l[q] - 1, 0, 4); } } }
      for (let j = 0; j < D; j++) s.sf(c, fy(r.ay) - j, m, 4); if (r.trim) { B.beam(r.x0, r.el, r.ax - .5, r.ay, r.trim, 3, r.tw || .75); B.beam(r.ax, r.ay, r.x1 - .5, er, r.trim, 2, r.tw || .75); } },
    /* a window: the frame, the panes, a sill; lit ones are told to the scene */
    pane: (x, y, bw, bh, p = {}) => { const lit = B.lit && !p.dark, bo = o.board && !p.glass, fr = p.frame || '#4a3626', g = p.colour && lit ? p.colour : lit ? GLASS : DARK_GLASS, a = fx(x), b = fy(y), W = R(bw * K), H = R(bh * K);
      B.box(x - .75, y + .75, bw + 1.5, bh + 1.5, fr, 2); if (p.arch) B.ell(x + bw / 2, y, bw / 2 + .75, p.arch + .75, fr, 2); if (p.arch) B.ell(x + bw / 2, y, bw / 2, p.arch, g, lit ? 3 : 1);
      if (bo) { B.wall(x, y, bw, bh, '#7a5c40', 'plank', x); if (bw > 3) { B.thin(x - 1, y - 1, x + bw, y - bh + 1, '#9a7a56', 3); } }
      else { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) s.sf(a + i, b + j, M(g), i + j < K * 1.5 ? 4 : j < H / 2 ? 3 : 2); const n = p.n == null ? (bw >= 4 ? 1 : 0) : p.n; for (let k = 1; k <= n; k++) B.thin(x + bw * k / (n + 1), y, x + bw * k / (n + 1), y - bh + 1 / K, fr, 1); if (p.bar !== 0) for (let k = 1; k <= (p.bar || 1); k++) B.thin(x, y - bh * k / ((p.bar || 1) + 1), x + bw - 1 / K, y - bh * k / ((p.bar || 1) + 1), fr, 1); }
      if (p.sill !== 0) B.box(x - 1.25, y - bh - .5, bw + 2.5, .75, p.sill || '#a8a498', 3);
      if (p.shut) for (const [q, l] of [[x - 3.25, 2], [x + bw + .75, 2]]) { B.box(q, y + .5, 2.5, bh + 1, p.shut); for (let j = 1; j < bh; j += 1) B.thin(q + .5, y - j, q + 2, y - j, p.shut, 1); }
      if (p.box) { B.box(x - 1, y - bh, bw + 2, 1.5, '#6a4428'); for (let i = 0; i < bw + 2; i++) B.fp(x - 1 + i + .5 * hash2(i, x), y - bh + .5 + hash2(i, 3), i % 3 ? '#4a7a3a' : p.box, 3); }
      if (lit && !bo) out.windows.push([X(x), Y(y), bw, bh]); },
    /* a door: boards, hinges, a knob, a step (at: the height of the floor it opens on); the first one drawn is the way in */
    door: (x, y, bw, col, p = {}) => { const ir = p.iron || '#3a3a46', fr = p.frame, g = p.at || 0, dh = y - g; if (fr) { B.box(x - 1, y + 1, bw + 2, dh + 1, fr); if (p.arch) B.ell(x + bw / 2, y, bw / 2 + 1, p.arch + 1, fr); } if (p.arch) B.ell(x + bw / 2, y, bw / 2, p.arch, col, 2); B.wall(x, y, bw, dh, col, p.panel ? 'flat' : 'plank', x);
      if (p.panel) { for (const q of [dh - 1.5, dh * .45]) { B.thin(x + 1, g + q, x + bw - 1.5, g + q, col, 1); B.thin(x + 1, g + q - dh * .32, x + bw - 1.5, g + q - dh * .32, col, 3); } } else { B.thin(x, y - 1.75, x + bw * .75, y - 1.75, ir, 2); B.thin(x, g + 2.5, x + bw * .75, g + 2.5, ir, 2); }
      if (p.half) { B.thin(x, g + dh * .5, x + bw - .5, g + dh * .5, col, 0); } if (p.glass) { B.box(x + 1, y - 1, bw - 2, 2, B.lit ? GLASS : DARK_GLASS, B.lit ? 3 : 1); if (B.lit) out.windows.push([X(x + 1), Y(y - 1), bw - 2, 2]); }
      B.fp(x + bw - 1.25, g + dh * .5, '#e8c060', 3); if (o.board && !p.open) { B.beam(x - 1, y - 2, x + bw, g + 3, '#8a6a48', 3, .75); B.beam(x - 1, g + 3, x + bw, y - 2, '#8a6a48', 2, .75); } if (p.step !== 0) B.box(x - 1.5, g + 1, bw + 3, 1, p.step || '#8a8a92', 3); if (!out.door) out.door = [R(X(x + bw / 2)), base]; },
    /* a chimney; lean pushes its top sideways, pots along it */
    chim: (x, y, bw, bh, c = '#7e5a4c', p = {}) => { const l = p.lean || 0; B.cut([[x, y - bh], [x + l, y], [x + bw + l, y], [x + bw, y - bh]], c, p.tex || 'brick', x); B.shade(x + bw * .6 + l * .5, y, bw * .4 + Math.abs(l), bh, 1); B.box(x + l - .75, y + 1, bw + 1.5, 1, c, 3); for (let i = 0; i < (p.pots == null ? 1 : p.pots); i++) B.box(x + l + .5 + i * 2, y + 2.5, 1.25, 1.75, '#a8603a'); if (B.lit && !out.chimney) out.chimney = [R(X(x + l + bw / 2)), Y(y) - 4]; },
    /* a stovepipe with a hat */
    pipe: (x, y0, y1, lean = 0, c = '#4a4a56') => { B.beam(x, y0, x + lean, y1, c, 2, 1.25); B.thin(x, y0, x + lean, y1, c, 3); B.box(x + lean - 1, y1 + 1, 3.25, .75, c, 3); if (B.lit && !out.chimney) out.chimney = [R(X(x + lean)), Y(y1) - 3]; },
    /* a board on an iron bracket, side 1 to the right or -1 to the left; draw paints the thing sold, from its middle */
    sign: (x, y, side, bw, bh, c, draw) => { B.beam(x, y, x + side * (bw + 1), y, '#2a2a30', 1, .5); const q = side > 0 ? x + 1 : x - 1 - bw; B.thin(q + 1, y, q + 1, y - 1.5, '#2a2a30', 1); B.thin(q + bw - 1, y, q + bw - 1, y - 1.5, '#2a2a30', 1); if (c) B.box(q, y - 1.5, bw, bh, c); if (draw) draw(q + bw / 2, y - 1.5 - bh / 2); },
    lamp: (x, y) => { B.box(x - .25, y + .5, 2, .5, '#2a2a30', 1); B.box(x, y, 1.5, 2, fixed(B.lit ? '#ffd070' : '#5a4a30'), 2); if (B.lit) out.windows.push([X(x), Y(y), 2, 2]); },
    /* leaves climbing a wall */
    ivy: (x, y, bw, bh, sd = 1, c = '#3e6a36') => { for (let i = 0; i < bw * bh * .9; i++) { const a = hash2(i, sd), b = hash2(sd + 5, i), hgt = b * bh * (.4 + .6 * (1 - Math.abs(a - .4))); const px = x + a * bw, py = y - bh + hgt; if (s.gf(fx(px), fy(py)) >= 0) { B.fp(px, py, c, 1 + (i % 3)); B.fp(px + 1 / K, py, c, 2); B.fp(px, py - 1 / K, c, 1); } } },
    /* small things left by the wall */
    barrel: (x, y = 0) => { B.box(x, y + 5, 4, 5, '#8a6040', 2); B.thin(x, y + 5, x, y + .5, '#8a6040', 3); B.thin(x + 2, y + 5, x + 2, y + .5, '#8a6040', 1); B.thin(x + 3.5, y + 5, x + 3.5, y + .5, '#8a6040', 1); for (const q of [4, 1.5]) B.thin(x, y + q, x + 3.5, y + q, '#4a4a54', 2); B.box(x + .5, y + 5.5, 3, .5, '#8a6040', 4); },
    crate: (x, y = 0, n = 4.5) => { B.box(x, y + n, n, n, '#a07a4c'); B.thin(x + .5, y + n - .5, x + n - 1, y + .75, '#a07a4c', 1); B.thin(x + .5, y + n / 2, x + n - 1, y + n / 2, '#a07a4c', 1); },
    sack: (x, y = 0, c = '#c0a070') => { B.ell(x + 2, y + 2, 2.4, 2.2, c); B.box(x + 1.25, y + 5, 1.5, 1, c, 3); B.thin(x + 1, y + 4, x + 3, y + 4, '#6a4a2c', 1); },
    logs: (x, n = 4, c = '#b88a5a') => { for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) { const a = x + i * 2.5 + j * 1.25, b = 1.25 + j * 2; B.ell(a + 1.25, b, 1.35, 1.2, c); B.fp(a + 1.25, b, c, 1); } },
    pot: (x, y = 0, c = '#a8603a', plant) => { B.box(x, y + 2, 2.5, 2, c); if (plant) for (let i = 0; i < 5; i++) B.fp(x + hash2(i, x) * 2.5, y + 2.5 + hash2(x, i) * 2.5, i % 2 ? '#4a7a3a' : plant, 3); },
    ladder: (x0, y0, x1, y1, c = '#a8804e') => { const n = Math.floor(Math.abs(y1 - y0) / 1.75); B.thin(x0, y0, x1, y1, c, 3); B.thin(x0 + 2.5, y0, x1 + 2.5, y1, c, 1); for (let i = 1; i < n; i++) { const t = i / n, q = x0 + (x1 - x0) * t, z = y0 + (y1 - y0) * t; B.thin(q, z, q + 2.5, z, c, 2); } },
    /* a line of washing between two points, sagging; each item [colour, width, drop] */
    wash: (x0, y0, x1, y1, items) => { const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 1.5]; for (let i = 0; i <= 40; i++) { const [a, b] = at(i / 40); B.fp(a, b, '#c8c0a8', 2); } items.forEach(([c, iw, id], i) => { const [a, b] = at((i + .5) / items.length); B.box(a - iw / 2, b, iw, id, c); if (id > 4) B.thin(a, b - id * .5, a, b - id + .5, c, 1); }); },
    /* cloth over a shopfront, straight or striped, hanging in scallops */
    awning: (x, y, bw, bh, c1, c2, out1 = 1) => { const n = Math.max(3, R(bw / 3)), sw = bw / n; for (let i = 0; i < n; i++) { const c = i % 2 && c2 ? c2 : c1, a = x + i * sw; B.poly([[a + (n / 2 - i) * -.0, y], [a + sw, y], [a + sw + (i + 1 - n / 2) * out1 * .18, y - bh], [a + (i - n / 2) * out1 * .18, y - bh]], c, i % 2 ? 3 : 2); B.ell(a + sw / 2 + (i + .5 - n / 2) * out1 * .18, y - bh, sw / 2, 1.1, c, 1); } B.thin(x, y, x + bw - .5, y, c1, 4); },
    /* dark open space behind a doorway or an arch */
    hole: (x, y, bw, bh, arch = 0, c = '#120e12') => { if (arch) B.ell(x + bw / 2, y, bw / 2, arch, c, 0); B.box(x, y, bw, bh, c, 0); },
    beast: (x, y, c, l = 2) => { B.box(x, y, 3, 2.5, c, l); B.fp(x, y + .5, c, 3); B.fp(x + 2.5, y + .5, c, 3); B.fp(x + .5, y - 1, '#0e0c10', 0); } /* a head over a half door */
  };
  draw(B); s.outline(); return Object.assign(out, { c: s.canvas(), w: s.lw, h: s.lh, base, wx, flat: opt.flat || false }); };
Object.assign(A.TOWN_ART.kit, { home, TEX });
})();
