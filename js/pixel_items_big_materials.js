/* Idlewick pixel art: materials on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"); see
   js/pixel_items_big.js. Logs, ores, bars, planks, gems, hides, bone and the small gathered bits, each the subject and
   colours of its 16 x 16 sprite (js/pixel_items_materials.js, pixel_items_hunt.js) drawn with the detail 64 px allows:
   bark furrows and end-grain rings, faceted rock with its ore showing in its own way, cast ingots with their stamps,
   sawn boards with their bindings, cut stones facet by facet, fur, scale and stitching. Light from the top left,
   five-step ramps, round forms sphere-lit, each part drawn and outlined on its own layer in its material's darkest
   colour, loose details (glints, sparks, wisps) last without an outline. Shared painters (a log, a rock, an ingot, a
   board, a pelt) keep each family one look while every member differs in colour and a detail. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, mix, sphere } = A;
const N = 64, rp = (c, o) => ramp(c, o);

/* ---------- layers and small tools ---------- */
/* each layer drawn and outlined on its own, later ones on top; { f, outline: false } for loose details */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls.flat()) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const loose = f => ({ f, outline: false });
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const hsh = (x, y, k = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((k | 0) + 7, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const pip = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const px = (s, pts, c) => { for (const p of pts) s.fix(p[0], p[1], p[2] || c); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* a polygon in ramp r at a light step (a number, a function of x, y, or null for edge light) */
function fill(s, pts, r, lv) { const t = rp('#808080'); s.poly(pts, t); each((x, y) => { const p = s.at(x, y); if (p && p.r === t) { const v = typeof lv === 'function' ? lv(x, y) : lv; v == null ? s.dot(x, y, r) : s.tone(x, y, r, v); } }); }
/* every pixel already drawn in ramp r, re-lit by f(x, y, p) -> step (or a colour string, or undefined to keep) */
function retone(s, r, f) { each((x, y) => { const p = s.at(x, y); if (!p || p.r !== r || p.fix) return; const v = f(x, y, p); if (typeof v === 'string') s.fix(x, y, v); else if (v != null) s.tone(x, y, r, v); }); }
/* the bounds of what ramp r covers */
function bounds(s, r) { let x0 = N, y0 = N, x1 = -1, y1 = -1; each((x, y) => { const p = s.at(x, y); if (p && p.r === r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }); return { x0, y0, x1, y1, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2, w: (x1 - x0 + 1) / 2, h: (y1 - y0 + 1) / 2 }; }
/* a whole shape sphere-lit as one volume (a lump, a drop) */
function orb(s, r, o = {}) { const b = bounds(s, r); retone(s, r, (x, y) => sphere(((x + .5 - b.cx) / b.w) * (o.k ?? .92) + (o.dx || 0), ((y + .5 - b.cy) / b.h) * (o.k ?? .92) + (o.dy || 0))); }
/* a four-point sparkle */
const star = (s, x, y, n, c, core = '#ffffff') => { for (let i = 1; i <= n; i++) { const cc = i === n ? c : mix(core, c, i / n); s.fix(x - i, y, cc); s.fix(x + i, y, cc); s.fix(x, y - i, cc); s.fix(x, y + i, cc); } s.fix(x, y, core); };
/* a thick stroke lit along its top-left side like a rod */
function rod(s, x0, y0, x1, y1, w, m, o = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, up = (nx + ny < 0) ? 1 : -1;
  each((x, y) => { const qx = x + .5 - x0, qy = y + .5 - y0, t = (qx * dx + qy * dy) / (L * L); if (t < 0 || t > 1) return; const d = qx * nx + qy * ny; if (Math.abs(d) > w / 2) return;
    const k = d * up / (w / 2); s.tone(x, y, m, k > .45 ? (o.gl && k > .75 ? 4 : 3) : k < -.4 ? 1 : 2); });
}
/* a chain of round blobs along a path (veins, horns, curved rods): pts [[x, y, r], ...] interpolated */
function chain(s, pts, m, step = .5) { for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
  for (let j = 0; j <= n; j++) { const t = j / n, r = ar + (br - ar) * t; s.ell(ax + (bx - ax) * t, ay + (by - ay) * t, r, r, m); } } }

/* ---------- logs: a cylinder of bark with its end grain to the front ---------- */
/* geometry of a log from its end face (ax, ay) to its far end (bx, by), radius r; k = +1 is the lit (top-left) side */
function geo(ax, ay, bx, by, r, fore = .5) { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, sg = nx + ny < 0 ? 1 : -1;
  return { ax, ay, bx, by, r, L, ux, uy, nx, ny, sg, a: r * fore, at: (f, k) => [ax + ux * L * f + nx * k * r * sg, ay + uy * L * f + ny * k * r * sg] }; }
/* the bark body: each pixel knows its place along (t) and across (d) the log; tex may return a step, a colour or null */
function cyl(s, g, R, tex, o = {}) {
  each((x, y) => { const qx = x + .5 - g.ax, qy = y + .5 - g.ay, t = qx * g.ux + qy * g.uy, d = qx * g.nx + qy * g.ny, rr = g.r * (o.wob ? 1 + o.wob(t) : 1); if (Math.abs(d) > rr) return;
    const w = Math.sqrt(Math.max(0, 1 - (d / rr) ** 2)) * g.a; if (t < 0 || t > g.L + w) return;
    const k = d * g.sg / rr; let lv = k > .5 ? 3 : k > -.3 ? 2 : 1; if (k > .62 && k < .8 && o.sheen) lv = 4;
    if (o.cut && o.cut(t, d, k) === false) return;
    const v = tex ? tex(x, y, t, d, k, lv) : lv; if (v === null) return; typeof v === 'string' ? s.fix(x, y, v) : s.tone(x, y, R, v); });
}
/* the end grain: a face across the log with a bark rim, growth rings, heartwood, the pith and a check crack */
function endFace(s, g, E, B, o = {}) {
  const H = o.heart ? ramp(o.heart, { lo: .45 }) : null, n = o.rings ?? Math.max(3, Math.round(g.r / 1.7));
  each((x, y) => { const qx = x + .5 - g.ax, qy = y + .5 - g.ay, q = (qx * g.ux + qy * g.uy) / g.a, w = (qx * g.nx + qy * g.ny) / g.r, rho = Math.hypot(q, w); if (rho > 1) return;
    if (o.half && w * g.sg > .05) return;
    if (rho > .84) { s.tone(x, y, B, rho > .93 ? 1 : 2); return; }
    const ang = Math.atan2(qy, qx), ring = rho * n + (hsh(Math.round(ang * 4), 1, 9) - .5) * .3, fr = ring - Math.floor(ring), lit = (-qx * .6 - qy * .8) / g.r;
    let lv = fr < .24 ? 1 : lit > .2 ? 3 : 2; if (lit > .45 && fr > .5) lv = 4; if (rho < .09) lv = 0;
    s.tone(x, y, H && rho < .45 ? H : E, lv); });
  if (o.crack !== false) { const an = o.crackAng ?? 2.4; for (let i = 1; i <= 7; i++) { const f = .1 + i * .1, q = Math.cos(an) * f, w = Math.sin(an) * f; s.fix(Math.round(g.ax + g.ux * q * g.a + g.nx * w * g.r - .5), Math.round(g.ay + g.uy * q * g.a + g.ny * w * g.r - .5), E.out); } }
}
/* bark textures */
const barkTex = (kind, g, w) => (x, y, t, d, k, lv) => {
  const r = g.r, dn = v => Math.max(1, v - 1), up = v => Math.min(4, v + 1);
  if (kind === 'furrow' || kind === 'cracks') { const wob = d + Math.sin(t * .21 + d * .4) * 1.1, lane = (wob + r) / (kind === 'cracks' ? 3.8 : 3.2), f = lane - Math.floor(lane), groove = f < .3 && hsh(Math.floor(lane), Math.floor(t / 6), 3) > .2;
    if (groove) { if (kind === 'cracks') return k > -.2 ? (f < .12 ? w.embers : '#ff7a2a') : '#c8401a'; if (w.glow && hsh(x, y, 13) < .3) return w.glow; return dn(lv); }
    if (f > .55 && f < .75 && lv >= 2 && hsh(Math.floor(lane), Math.floor(t / 4), 5) > .55) return up(lv); return lv; }
  if (kind === 'smooth') { const lane = (d + r) / 5, f = lane - Math.floor(lane); if (f < .14 && hsh(Math.floor(lane), Math.floor(t / 9), 4) > .45) return dn(lv); if (hsh(x, y, 8) < .04) return dn(lv); if (w.dots && hsh(x, y, 21) < .035) return w.dots; return lv; }
  if (kind === 'flaky' || kind === 'plates') { const sz = kind === 'flaky' ? [6, 3.6] : [9, 4.8], dd = d + r + Math.sin(t * .27) * 1.2, cy = Math.floor(dd / sz[1]), ld = dd - cy * sz[1], tt = t + hsh(cy, 0, 7) * 11, len = sz[0] * (.7 + hsh(cy, 1, 8) * .7), cx = Math.floor(tt / len), lt = tt - cx * len;
    if (ld < 1 || (lt < 1.2 && hsh(cx, cy, 5) > .25)) return Math.max(1, lv - (ld < .5 && lt < 1.2 ? 2 : 1)); if (kind === 'flaky' && hsh(cx, cy, 6) < .3) return k > -.2 ? '#8a5038' : '#5a3426'; if (hsh(cx, cy, 6) < .3 && ld > 2) return up(lv); if (hsh(x, y, 12) < .06) return dn(lv); return lv; }
  if (kind === 'rings') { const f = t % 4.6; if (f < 1.1) return dn(lv); if (f < 2 && lv >= 2) return up(lv); if (hsh(x, y, 9) < .1) return dn(lv); return lv; }
  if (kind === 'stringy') { const lane = (d + r + Math.sin(t * .12) * 1.5) / 2.2, f = lane - Math.floor(lane); if (f < .35) return dn(lv); return lv; }
  if (kind === 'twist') { const f = ((t * .2 + d * .42) % 1 + 1) % 1; if (f < .2) { if (w.glow && hsh(x, y, 13) < .35) return w.glow; return dn(lv); } if (f > .5 && f < .62 && lv >= 2) return up(lv); return lv; }
  if (kind === 'birch') { const a = Math.floor(t / 4), b = Math.floor((d + r) / 3.5); if (t - a * 4 < 1.2) { const hh = hsh(a, b, 2); if (hh < .3) return '#3a3638'; if (hh < .44) return '#8a8478'; } return lv; }
  return lv;
};
const LOG = {
  normal: { bark: '#7a5236', end: '#d0a060', kind: 'pair', tex: 'furrow' },
  oak: { bark: '#6a4630', end: '#d8a868', kind: 'thick', tex: 'furrow', knot: true, acorn: true, heart: '#c08a50' },
  willow: { bark: '#7a7a54', end: '#e0d098', kind: 'slim', tex: 'smooth', moss: '#8ab05a', twig: '#9db86a' },
  maple: { bark: '#8a4a32', end: '#e8a878', tex: 'smooth', leaf: '#e0603a' },
  yew: { bark: '#4a3a30', end: '#d87850', tex: 'flaky', sprig: '#3f8a4a', heart: '#b8502e' },
  magic: { bark: '#4a3a7a', end: '#c8b0ff', tex: 'furrow', glow: '#f0e4ff', heart: '#e8dcff' },
  birch: { bark: '#ece6d4', end: '#ecc890', kind: 'slim', tex: 'birch', peel: true },
  elder: { bark: '#98a884', end: '#f4ecc8', tex: 'smooth', stub: true, dots: '#d8e0b8', heart: '#fff8e0' },
  gloomwood: { bark: '#3e2e52', end: '#8a6aaa', kind: 'twist', tex: 'twist', glow: '#c89aff', heart: '#c8a0f0' },
  hazel: { bark: '#8a6a44', end: '#dcc08a', kind: 'bundle' },
  ash: { bark: '#a8a090', end: '#f0e4c4', kind: 'split', tex: 'furrow' },
  palm: { bark: '#a88a58', end: '#ecd8a8', tex: 'rings', frond: '#6aa04a' },
  cedar: { bark: '#8a4a30', end: '#e09060', tex: 'stringy', resin: '#f6b840', heart: '#c0603a' },
  pine: { bark: '#6a4a30', end: '#e0b878', tex: 'plates', cone: '#8a5a30' },
  mangrove: { bark: '#5a4030', end: '#c09060', kind: 'roots', tex: 'furrow' },
  cinderbark: { bark: '#2e2424', end: '#f06a3a', tex: 'cracks', embers: '#ffc04a', heart: '#ffb04a' },
  windpine: { bark: '#8a98a8', end: '#eef4fa', tex: 'stringy', swirl: '#ffffff' },
  wraithbark: { bark: '#b4b4c8', end: '#f4f4ff', kind: 'slim', tex: 'twist', wisp: '#e8f0ff' }
};
/* one whole log as a layer */
const logLayer = (g, B, E, w, o = {}) => s => { cyl(s, g, B, barkTex(o.tex || w.tex || 'furrow', g, w), o); endFace(s, g, E, B, { heart: w.heart, ...o.face }); };
function logBig(id, w) {
  const B = rp(w.bark), E = ramp(w.end, { lo: .45 }), k = w.kind, ls = [];
  let g;
  if (k === 'pair') { const g1 = geo(28, 32, 54, 13, 8.5), g2 = geo(13, 50, 40, 29, 8.5); ls.push(logLayer(g1, B, E, w, { face: { crackAng: 2 } }), logLayer(g2, B, E, w)); g = g2; }
  else if (k === 'bundle') { const rods = [[-7, .25], [0, 0], [7, .15]].map(([o, dk]) => { const gg = geo(10 + o * .64, 44 + o * .77, 50 + o * .64, 14 + o * .77, 3.6, .6), R = dk ? rp(mix(w.bark, '#1a1838', dk)) : B; return [gg, R]; });
    for (const [gg, R] of rods) ls.push(s => { cyl(s, gg, R, (x, y, t, d, kk, lv) => (t % 9 < 1 && hsh(Math.floor(t / 9), 0, gg.ax | 0) > .4) ? Math.max(1, lv - 1) : lv, { sheen: true }); endFace(s, gg, E, R, { rings: 2, crack: false }); });
    ls.push(s => { const tw = rp('#d8c090'); for (let i = -1; i <= 1; i++) { const a = rods[0][0].at(.48 + i * .035, 1.3), b = rods[2][0].at(.48 + i * .035, -1.3); s.line(Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), tw); } },
      loose(s => { const tw = '#a08a58', [x, y] = rods[2][0].at(.48, -1.4); for (let i = 0; i < 6; i++) s.fix(Math.round(x + i * .7), Math.round(y + i), i % 2 ? tw : '#e8d8a8'); for (let i = 0; i < 5; i++) s.fix(Math.round(x + 2 + i), Math.round(y + 1 + i * .3), i % 2 ? tw : '#e8d8a8'); }));
    return layers(ls); }
  else if (k === 'split') { g = geo(17, 45, 48, 20, 11);
    ls.push(s => { cyl(s, g, B, barkTex('furrow', g, w), { cut: (t, d, kk) => kk < .08 }); endFace(s, g, E, B, { half: true, crack: false }); });
    ls.push(s => { const F = ramp(w.end, { lo: .4 }); cyl(s, g, F, (x, y, t, d) => { const lane = (d * g.sg + Math.sin(t * .15) * 1.2) / 2.2, f = lane - Math.floor(lane); return f < .22 ? 1 : (t > g.L - 3 ? 2 : hsh(x, y, 4) < .05 ? 4 : 3); }, { cut: (t, d, kk) => kk >= .08 && kk < .95 }); });
    ls.push(loose(s => { for (const [f0, f1, kk] of [[.2, .45, .5], [.55, .7, .3]]) for (let i = 0; i <= 12; i++) { const [x, y] = g.at(f0 + (f1 - f0) * i / 12, kk + Math.sin(i) * .05); s.fix(Math.round(x), Math.round(y), '#8a7a5a'); } }));
    ls.push(s => { const C = rp('#c8b890'); for (const [x, y] of [[50, 50], [55, 54], [46, 55]]) s.poly([[x, y], [x + 4, y - 1], [x + 5, y + 1], [x + 1, y + 2]], C); });
    return layers(ls); }
  else if (k === 'twist') { g = geo(16, 46, 50, 18, 9); ls.push(s => { cyl(s, g, B, barkTex('twist', g, w), { wob: t => .14 * Math.sin(t * .32) + .06 * Math.sin(t * .9) }); endFace(s, g, E, B, { heart: w.heart }); }); }
  else if (k === 'roots') { g = geo(21, 37, 51, 15, 9);
    const RR = rp(mix(w.bark, '#1a1838', .12));
    ls.push(s => { for (const [f, kk, ex, ey] of [[.15, -.9, 9, 58], [.3, -1, 22, 59], [.5, -1, 36, 58], [.7, -1, 50, 56], [.85, -.8, 60, 48]]) { const [x, y] = g.at(f, kk * .6); chain(s, [[x, y, 2.6], [(x + ex) / 2 - 2, (y + ey) / 2 + 2, 2], [ex, ey, 1.2]], RR); } });
    ls.push(logLayer(g, B, E, w));
    ls.push(loose(s => { for (const [x, y] of [[8, 58], [21, 59], [35, 58], [49, 56]]) { s.fix(x, y, '#3a5a2a'); s.fix(x + 1, y, '#5a8a3a'); s.fix(x + 2, y, '#3a5a2a'); } })); }
  else { const P = k === 'thick' ? [19, 44, 46, 23, 13] : k === 'slim' ? [15, 47, 51, 18, 7.5] : [17, 45, 48, 20, 10.5]; g = geo(...P);
    ls.push(logLayer(g, B, E, w, { sheen: id === 'log_windpine' || id === 'log_wraithbark' })); }

  /* extras: what marks each wood */
  if (w.knot) ls.push(s => { const [x, y] = g.at(.55, .1), K = rp(mix(w.bark, '#1a1838', .25)); s.ell(x, y, 3.4, 2.6, K); s.ell(x, y, 1.6, 1.2, rp(mix(w.end, w.bark, .5)), { flat: true }); },
    loose(s => { const [x, y] = g.at(.55, .1); s.fix(Math.round(x), Math.round(y), '#3a2418'); }));
  if (w.acorn) ls.push(s => { const l = rp('#6a9a3a'); s.poly([[40, 58], [44, 52], [47, 54], [50, 52], [52, 56], [56, 55], [54, 60], [44, 61]], l); },
    loose(s => s.line(41, 59, 54, 57, null, '#3e6a24')),
    s => { const c = rp('#a87838'), cap = rp('#6a5030'); s.ell(53, 52, 3.6, 4.4, c); s.ell(53, 48, 4.6, 2.4, cap); s.line(53, 45, 54, 43, cap); },
    loose(s => { px(s, [[51, 51], [51, 52]], '#e0b870'); for (const [x, y] of [[50, 48], [52, 47], [54, 48], [56, 47]]) s.fix(x, y, '#4a3420'); }));
  if (w.moss) ls.push(s => { const M = rp(w.moss); for (const [f, kk, rx] of [[.25, .75, 4], [.55, .8, 5], [.8, .7, 3]]) { const [x, y] = g.at(f, kk); s.ell(x, y, rx, 2, M); } },
    loose(s => { for (const [f, kk] of [[.25, .75], [.55, .8], [.8, .7]]) { const [x, y] = g.at(f, kk + .2); s.fix(Math.round(x), Math.round(y) - 1, '#c8e890'); } }));
  if (w.twig) ls.push(s => { const T = rp(w.twig), [x, y] = g.at(.62, -.9); s.line(x, y, x + 6, y + 6, T); s.line(x + 6, y + 6, x + 10, y + 7, T); const Lf = rp('#7aa84a');
    for (const [lx, ly, a] of [[x + 3, y + 5, 1], [x + 7, y + 8, 1], [x + 9, y + 5, -1], [x + 12, y + 8, 1]]) s.poly([[lx, ly], [lx + 2 * a, ly - 1], [lx + 5 * a, ly + 1], [lx + 2 * a, ly + 1]], Lf); });
  if (w.leaf) ls.push(s => { const L = rp(w.leaf), cx = 49, cy = 49; s.poly([[cx, cy + 9], [cx - 3, cy + 3], [cx - 10, cy + 3], [cx - 7, cy - 1], [cx - 9, cy - 6], [cx - 4, cy - 5], [cx, cy - 11], [cx + 4, cy - 5], [cx + 9, cy - 6], [cx + 7, cy - 1], [cx + 10, cy + 3], [cx + 3, cy + 3]], L); },
    loose(s => { const c = '#9a3a22', cx = 49, cy = 49; s.line(cx, cy + 12, cx, cy - 9, null, c); s.line(cx, cy + 2, cx - 7, cy - 4, null, c); s.line(cx, cy + 2, cx + 7, cy - 4, null, c); s.line(cx, cy + 3, cx - 8, cy + 2, null, '#b84a2a'); s.line(cx, cy + 3, cx + 8, cy + 2, null, '#b84a2a'); px(s, [[cx - 3, cy - 6], [cx - 2, cy - 7]], '#ffa070'); }));
  if (w.sprig) ls.push(s => { const G = rp(w.sprig); s.line(40, 56, 58, 44, rp('#6a4a30')); for (let i = 0; i < 9; i++) { const x = 42 + i * 2, y = 55 - i * 1.35; s.line(x, y, x - 2, y - 4, G); s.line(x, y, x + 2, y + 3, G); } },
    s => { const R = rp('#e04a3a'); s.ell(46, 47, 2.6, 2.6, R); s.ell(53, 51, 2.2, 2.2, R); }, loose(s => { px(s, [[46, 47], [53, 51]], '#5a1a1a'); px(s, [[45, 46], [52, 50]], '#ffb0a0'); }));
  if (w.glow) ls.push(loose(s => { for (const [x, y, n] of [[10, 22, 2], [55, 34, 3], [40, 8, 2], [24, 14, 1], [58, 54, 1]]) star(s, x, y, n, w.glow === '#f0e4ff' ? '#b89aff' : '#8a5ad8', w.glow); }));
  if (w.peel) ls.push(s => { const P = rp('#f4efe2'), [x, y] = g.at(.5, .85); s.poly([[x, y], [x + 7, y - 6], [x + 9, y - 3], [x + 4, y + 2]], P); s.ell(x + 9, y - 5, 2, 2.4, rp('#c89a6a')); },
    loose(s => { const [x, y] = g.at(.5, .85); s.line(Math.round(x + 2), Math.round(y - 1), Math.round(x + 6), Math.round(y - 4), null, '#3a3638'); }));
  if (w.stub) ls.push(s => { const [x, y] = g.at(.55, -.6); rod(s, x, y, x + 8, y + 7, 5, B); s.ell(x + 8, y + 7, 2.6, 2.6, ramp(w.end, { lo: .3 })); },
    loose(s => { const [x, y] = g.at(.55, -.6); s.fix(Math.round(x + 8), Math.round(y + 7), '#8a8a5a'); for (const [cx, cy] of [[46, 9], [50, 7], [48, 12], [53, 10], [44, 6]]) { s.fix(cx, cy, '#fff8e0'); s.fix(cx + 1, cy, '#f4ecc8'); s.fix(cx, cy + 1, '#e0d8b0'); } s.line(44, 13, 49, 17, null, '#7a8a5a'); }));
  if (w.frond) ls.push(s => { const F = rp(w.frond), [x, y] = g.at(1, 0); for (const [ex, ey, sd] of [[x + 9, y - 13, 1], [x + 13, y + 1, -1], [x - 4, y - 14, 1]]) { s.line(x, y, ex, ey, F); const n = 6;
    for (let i = 1; i <= n; i++) { const t = i / (n + 1), mx = x + (ex - x) * t, my = y + (ey - y) * t; s.line(mx, my, mx + 3 * sd, my + 3, F); s.line(mx, my, mx - 3 * sd, my - 3 + (sd > 0 ? 0 : 2), F); } } });
  if (w.resin) ls.push(s => { const Rr = ramp(w.resin, { gl: .8 }); for (const [f, kk, r] of [[.35, .55, 2.4], [.6, .2, 1.8], [.75, .65, 1.6]]) { const [x, y] = g.at(f, kk); s.ell(x, y, r, r * 1.2, Rr); } const [x, y] = g.at(.6, .2); s.line(x, y + 2, x, y + 5, Rr); },
    loose(s => { for (const [f, kk] of [[.35, .55], [.6, .2], [.75, .65]]) { const [x, y] = g.at(f, kk); s.fix(Math.round(x - 1), Math.round(y - 1), '#fff8d0'); } }));
  if (w.cone) ls.push(s => { const C = rp(w.cone); s.ell(52, 50, 6, 8, C); s.line(52, 42, 53, 39, rp('#6a4a30')); },
    loose(s => { for (let y = 44; y <= 57; y += 3) for (let x = 47 + ((y / 3) % 2 ? 1 : 0); x <= 57; x += 3) { if (!inE(x, y, 52, 50, 5.4, 7.4)) continue; s.fix(x, y, '#4a2e18'); s.fix(x + 1, y, '#4a2e18'); s.fix(x, y - 1, '#c8945a'); } }));
  if (w.embers) ls.push(loose(s => { for (const [x, y, c] of [[52, 10, '#ffc04a'], [56, 6, '#ff8a3a'], [46, 6, '#ffe08a'], [58, 14, '#ff7a2a'], [10, 30, '#ff8a3a'], [8, 26, '#ffc04a']]) { s.fix(x, y, c); } star(s, 50, 4, 1, '#ff9a3a', '#fff0b0'); }));
  if (w.swirl) ls.push(loose(s => { for (const [cx, cy, r0, a0] of [[30, 30, 14, -2.6], [36, 28, 20, -2.2], [26, 36, 22, .4]]) for (let i = 0; i < 26; i++) { const a = a0 + i * .1, rr = r0 - i * .12; s.fix(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr * .7), i < 6 || i > 20 ? '#c8d8e8' : '#ffffff'); } }));
  if (w.wisp) ls.push(loose(s => { for (const [x0, y0, n, ph] of [[46, 14, 13, 0], [53, 18, 10, 2], [40, 12, 9, 4]]) for (let i = 0; i < n; i++) { if (i % 4 === 3) continue; s.fix(Math.round(x0 + Math.sin((i + ph) / 2.2) * 2), y0 - i, i < n / 2 ? '#e8f0ff' : '#b8c8e8'); } star(s, 12, 26, 1, '#c8d8ff', '#ffffff'); }));
  return layers(ls);
}

/* ---------- ore: a faceted lump of its own rock with the ore showing in its own way ---------- */
const ORE = {
  copper: { col: '#e8782e', rock: '#7e6c5e', style: 'veins', extra: '#4fc8a8', lump: 0 },
  tin: { col: '#e2e6ea', rock: '#9a8466', style: 'nodules', lump: 1 },
  iron: { col: '#c0482c', rock: '#5c5856', style: 'streaks', lump: 2 },
  coal: { col: '#3a3438', rock: '#3e3a46', style: 'coal', lump: 0 },
  gold: { col: '#f6cc4a', rock: '#7a6a5e', style: 'nugget', lump: 1 },
  silver: { col: '#f6faff', rock: '#4c5870', style: 'branch', lump: 2 },
  mithril: { col: '#4c72f8', rock: '#808696', style: 'blobs', extra: '#ffffff', lump: 0 },
  adamant: { col: '#2cc464', rock: '#56665a', style: 'crystal', lump: 1 },
  runite: { col: '#18d6ee', rock: '#3e4e5c', style: 'cluster', extra: '#e8ffff', lump: 2 },
  astralite: { col: '#efe2ff', rock: '#2c2848', style: 'stars', extra: '#b89aff', lump: 0 },
  voidstone: { col: '#a83cff', rock: '#241c2e', style: 'shards', extra: '#ff6ad8', lump: 1 },
  flint: { col: '#5a5a62', rock: '#c0b6a0', style: 'chips', extra: '#f0f0ea', lump: 2 },
  quartz: { col: '#f4f8ff', rock: '#7a7a84', style: 'prism', lump: 0 },
  amber: { col: '#f0a030', rock: '#6a5040', style: 'drops', extra: '#5a3a1a', lump: 1 },
  jet: { col: '#22222e', rock: '#7a7468', style: 'glossy', extra: '#c8d0e0', lump: 2 },
  jade: { col: '#5ab87a', rock: '#8a8a78', style: 'banded', extra: '#d0f4d8', lump: 0 },
  bloodstone: { col: '#3a7a4a', rock: '#5a5a54', style: 'speckle', extra: '#e83a3a', lump: 1 },
  moonstone: { col: '#dce4ff', rock: '#4a4a62', style: 'sheen', extra: '#9ab8ff', lump: 2 },
  bogiron: { col: '#b0602a', rock: '#4a4234', style: 'crust', extra: '#e0a868', lump: 0 },
  obsidian: { col: '#2a2040', rock: '#6a5a50', style: 'glass', extra: '#b898ff', lump: 1 },
  skyglass: { col: '#c4ecff', rock: '#8aa0b8', style: 'feather', extra: '#ffffff', lump: 2 },
  nullite: { col: '#5a3a8a', rock: '#2e2834', style: 'rings', extra: '#0c0812', lump: 0 }
};
const LUMP = [[[2, 13], [2, 8], [5, 4], [10, 3], [14, 6], [14, 12], [11, 14], [5, 14]], [[1, 12], [3, 6], [7, 3], [12, 4], [14, 9], [13, 13], [7, 14]],
  [[2, 11], [4, 5], [9, 2], [13, 4], [14, 10], [10, 14], [4, 14]]];
/* one pass of corner cutting, so a lump keeps its corners but loses the 16 px stair */
const chaikin = pts => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return [[p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]]; });
const lumpPts = (i, sc = 3.6, ox = 3, oy = 6) => chaikin(LUMP[i].map(([x, y]) => [x * sc + ox, y * sc + oy]));
/* a rock: sphere-lit as one volume, broken into facets each turned its own way, creases between them, grit */
function rock(s, pts, R, seed = 1, o = {}) {
  s.poly(pts, R); const b = bounds(s, R), seeds = [];
  for (let i = 0; i < (o.facets ?? 9); i++) seeds.push([b.x0 + 3 + hsh(i, seed, 1) * (b.w * 2 - 6), b.y0 + 3 + hsh(i, seed, 2) * (b.h * 2 - 6), (hsh(i, seed, 3) - .5) * .7, (hsh(i, seed, 4) - .5) * .7]);
  retone(s, R, (x, y) => { let d1 = 1e9, d2 = 1e9, i1 = 0; seeds.forEach((sd, i) => { const d = (x - sd[0]) ** 2 + (y - sd[1]) ** 2; if (d < d1) { d2 = d1; d1 = d; i1 = i; } else if (d < d2) d2 = d; });
    const f = seeds[i1], nx = (x + .5 - b.cx) / b.w, ny = (y + .5 - b.cy) / b.h; let lv = sphere(nx * .8 + f[2], ny * .8 + f[3]);
    if (Math.sqrt(d2) - Math.sqrt(d1) < .9 && (f[0] + f[1]) > b.cx + b.cy - 8) lv = Math.max(1, lv - 1);
    if (hsh(x, y, seed + 30) < .05) lv = Math.max(1, lv - 1); else if (hsh(x, y, seed + 31) < .03) lv = Math.min(4, lv + 1);
    return lv; });
  return b;
}
/* the inset mask of a lump, so ore stays inside its rock */
const inside = (pts, m = 2) => (x, y) => [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, c]) => pip(pts, x + .5 + a, y + .5 + c));
const clipTo = (ins, f) => s => { f(s); each((x, y) => { if (s.at(x, y) && !ins(x, y)) s.erase(x, y); }); };
/* a crystal standing out of the rock: a lit left face, a shaded right face, a pointed tip */
function crystal(s, x, yb, w, h, lean, M) {
  const tx = x + lean, ty = yb - h, tip = Math.max(3, w * .9);
  fill(s, [[x - w, yb], [x, yb + 1], [tx, ty + tip], [tx - w, ty + tip * .6]], M, 3);
  fill(s, [[x, yb + 1], [x + w, yb], [tx + w, ty + tip * .6], [tx, ty + tip]], M, 1);
  fill(s, [[tx - w, ty + tip * .6], [tx, ty + tip], [tx, ty]], M, 4);
  fill(s, [[tx, ty + tip], [tx + w, ty + tip * .6], [tx, ty]], M, 2);
}
const ORE_DRAW = {
  veins: (o, m, ins) => [clipTo(ins, s => { chain(s, [[8, 44, 2], [18, 38, 2.4], [28, 34, 1.8], [38, 26, 2.4], [50, 22, 2]], m); chain(s, [[14, 54, 1.8], [26, 48, 2.6], [38, 44, 2], [52, 36, 2.2]], m); s.ell(27, 47, 3.6, 3, m); s.ell(38, 26, 3.2, 3, m); }),
    loose(s => { for (const [x, y] of [[14, 28], [16, 29], [44, 48], [45, 49], [32, 20], [22, 56], [50, 46]]) { if (!ins(x, y)) continue; s.fix(x, y, o.extra); s.fix(x + 1, y, '#2e9a80'); s.fix(x, y + 1, '#8ae8d0'); } })],
  nodules: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, r] of [[18, 30, 4.4], [34, 22, 3.6], [42, 36, 5], [24, 46, 4], [12, 42, 2.6], [36, 50, 3], [48, 26, 2.4], [30, 36, 2.2]]) s.ell(x, y, r, r * .9, m); }),
    loose(s => px(s, [[16, 28], [33, 21], [40, 34], [23, 44]], '#ffffff'))],
  streaks: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, l, w] of [[12, 24, 22, 3.4], [24, 14, 36, 4.6], [36, 20, 20, 3], [44, 26, 26, 4], [30, 40, 14, 2.6]]) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([x + i * l / 6 * .22 + Math.sin(i * 1.3 + x) * 2, y + i * l / 6, w / 2 * (1 - Math.abs(i - 3) / 5)]); chain(s, pts, m); } }),
    loose(s => { each((x, y) => { if (ins(x, y) && hsh(x, y, 77) < .05) s.fix(x, y, hsh(x, y, 78) < .5 ? '#8a3a20' : '#d8703a'); }); })],
  blobs: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, r] of [[20, 30, 6.4], [38, 40, 7], [40, 20, 4.4], [16, 48, 3.4], [50, 32, 2.6]]) s.ell(x, y, r, r, m); }),
    loose(s => { star(s, 18, 27, 2, '#a8c0ff'); star(s, 35, 37, 3, '#a8c0ff'); px(s, [[39, 18], [15, 46]], '#ffffff'); })],
  branch: (o, m, ins) => { const lines = [[12, 50, 24, 36], [24, 36, 30, 22], [30, 22, 40, 14], [24, 36, 40, 34], [40, 34, 50, 26], [40, 34, 46, 46], [30, 22, 20, 18], [18, 44, 10, 38], [46, 46, 40, 52]];
    return [clipTo(ins, s => { for (const [a, b, c, d] of lines) rod(s, a, b, c, d, 3, m, { gl: true }); }), loose(s => { for (const [x, y] of [[40, 14], [50, 26], [20, 18], [10, 38], [46, 46]]) if (ins(x, y)) star(s, x, y, 1, '#c8d8f0'); })]; },
  crystal: (o, m) => [s => { for (const [x, yb, w, h, l] of [[20, 50, 4, 24, -4], [32, 50, 5, 34, 1], [44, 50, 4, 26, 5], [26, 52, 3, 16, -2], [38, 52, 3, 18, 3]]) crystal(s, x, yb, w, h, l, m); },
    loose(s => { px(s, [[29, 18], [30, 19], [17, 28]], '#e8ffe8'); })],
  cluster: (o, m) => [s => { for (const [x, yb, w, h, l] of [[32, 46, 3, 36, 0], [24, 48, 2.6, 28, -8], [40, 48, 2.6, 30, 8], [18, 50, 2.2, 18, -10], [46, 50, 2.2, 20, 11], [28, 50, 2, 16, -3], [36, 50, 2, 18, 4]]) crystal(s, x, yb, w, h, l, m); },
    loose(s => { star(s, 32, 11, 2, '#8ae8f8', o.extra); star(s, 15, 30, 1, '#8ae8f8', o.extra); star(s, 57, 30, 1, '#8ae8f8', o.extra); })],
  stars: (o, m, ins) => [loose(s => { each((x, y) => { if (ins(x, y) && hsh(x, y, 40) < .025) s.fix(x, y, hsh(x, y, 41) < .5 ? '#5a4a8a' : '#8a7ac8'); });
    for (const [x, y, n, c] of [[20, 28, 3, o.extra], [38, 22, 2, o.col], [30, 42, 4, o.extra], [46, 38, 2, o.col], [16, 46, 1, o.col], [44, 50, 1, o.extra], [26, 18, 1, o.col]]) star(s, x, y, n, c); })],
  shards: (o, m) => [s => { for (const [x, yb, w, h, l] of [[22, 48, 3.4, 26, -6], [32, 48, 4, 36, 2], [42, 48, 3.4, 22, 7], [28, 52, 2.4, 14, -2]]) crystal(s, x, yb, w, h, l, m); },
    loose(s => { for (const [x, y] of [[16, 22], [34, 12], [49, 26]]) { s.fix(x, y, o.extra); s.fix(x, y + 1, '#ffa0e8'); } })],
  chips: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, rx, ry] of [[22, 32, 8, 6], [40, 42, 9, 6.6], [42, 22, 5, 4]]) s.ell(x, y, rx, ry, m); }),
    loose(s => { for (const [x, y, rx, ry] of [[22, 32, 8, 6], [40, 42, 9, 6.6]]) for (const k of [.4, .7]) for (let a = -2.6; a < -.4; a += .12) s.fix(Math.round(x + Math.cos(a) * rx * k), Math.round(y + Math.sin(a) * ry * k), '#8a8a94'); px(s, [[17, 28], [18, 28], [35, 38]], o.extra); })],
  prism: (o, m) => [s => { for (const [x, yb, w, h, l] of [[20, 50, 4, 22, -3], [32, 50, 5.4, 32, 0], [44, 50, 4, 18, 3]]) crystal(s, x, yb, w, h, l, m); },
    loose(s => { for (const [x, y0, y1] of [[30, 26, 46], [18, 34, 46]]) s.line(x, y0, x, y1, null, '#ffffff'); px(s, [[33, 24], [45, 38]], '#c8d8f0'); })],
  drops: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, r] of [[20, 30, 6], [38, 40, 7.4], [40, 20, 4]]) s.ell(x, y, r, r * 1.08, m); }),
    loose(s => { px(s, [[37, 41], [38, 41], [36, 42], [39, 42], [37, 43], [38, 43], [38, 44], [35, 40], [40, 40]], o.extra); for (const [x, y] of [[17, 27], [35, 36], [39, 18]]) { s.fix(x, y, '#fff2c0'); s.fix(x + 1, y, '#fff2c0'); s.fix(x, y + 1, '#ffd890'); } px(s, [[23, 33], [42, 45]], '#ffc860'); })],
  glossy: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, rx, ry] of [[22, 30, 8, 6], [38, 44, 9, 6.4], [44, 24, 5, 4]]) s.ell(x, y, rx, ry, m); }),
    loose(s => { for (const [x, y, rx, ry] of [[22, 30, 8, 6], [38, 44, 9, 6.4], [44, 24, 5, 4]]) for (let a = -2.5; a < -1.3; a += .15) s.fix(Math.round(x + Math.cos(a) * rx * .7), Math.round(y + Math.sin(a) * ry * .7), o.extra); px(s, [[18, 27], [33, 40], [41, 22]], '#ffffff'); })],
  banded: (o, m, ins) => { const pale = rp(o.extra);
    return [clipTo(ins, s => { for (let i = 0; i < 6; i++) { const y = 20 + i * 6; for (let x = 4; x < 60; x++) { const yy = y + Math.sin(x * .2 + i) * 1.6 - x * .25; for (let k = 0; k < 3; k++) s.dot(x, Math.round(yy + k), i % 2 ? pale : m); } } retone(s, m, (x, y) => (x + y) % 9 === 0 ? 3 : y < 30 ? 3 : 2); retone(s, pale, (x, y) => y < 30 ? 4 : 3); })]; },
  speckle: (o, m, ins) => [clipTo(ins, s => { s.ell(31, 38, 18, 14, m); }), loose(s => { for (const [x, y] of [[22, 34], [26, 40], [32, 30], [36, 44], [40, 36], [30, 46], [44, 40], [24, 30], [38, 30], [34, 38], [20, 42]]) { s.fix(x, y, o.extra); if (hsh(x, y) < .5) s.fix(x + 1, y, '#b02a2a'); }
    for (let a = -2.6; a < -1.4; a += .1) s.fix(Math.round(31 + Math.cos(a) * 14), Math.round(38 + Math.sin(a) * 10), '#8ac89a'); })],
  sheen: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, r] of [[22, 30, 7], [38, 42, 8], [44, 22, 4.4]]) s.ell(x, y, r, r * .85, m); }),
    loose(s => { for (const [x, y, r] of [[22, 30, 7], [38, 42, 8], [44, 22, 4.4]]) { for (let a = -2.4; a < -.9; a += .12) s.fix(Math.round(x + Math.cos(a) * r * .55), Math.round(y + 1 + Math.sin(a) * r * .5), o.extra); s.fix(x - Math.round(r * .4), y - Math.round(r * .5), '#ffffff'); } })],
  crust: (o, m, ins) => [clipTo(ins, s => { for (const [x, y, r] of [[16, 30, 3.4], [22, 26, 4], [28, 30, 3], [34, 24, 3.6], [40, 30, 4.4], [46, 36, 3], [20, 40, 3.6], [30, 44, 4.4], [40, 48, 3], [14, 46, 2.6], [36, 38, 3]]) s.ell(x, y, r, r, m); }),
    loose(s => { for (const [x, y] of [[21, 24], [33, 22], [39, 28], [29, 42]]) s.fix(x, y, o.extra); for (const [x, y] of [[48, 22], [50, 23], [12, 38], [26, 54]]) { if (!ins(x, y)) continue; s.fix(x, y, '#5a7a3a'); s.fix(x + 1, y, '#7a9a4a'); } })],
  glass: (o, m) => [s => { for (const [x, yb, w, h, l] of [[22, 48, 6, 22, -6], [38, 48, 7, 28, 4], [30, 50, 4, 12, -1]]) crystal(s, x, yb, w, h, l, m); },
    loose(s => { for (const [x0, y0, x1, y1] of [[16, 27, 21, 46], [42, 21, 37, 46]]) s.line(x0, y0, x1, y1, null, o.extra); px(s, [[16, 26], [42, 20]], '#ffffff'); })],
  feather: (o, m, ins) => [clipTo(ins, s => { for (const [x0, y0, x1, y1] of [[10, 46, 44, 18], [18, 54, 52, 28]]) { rod(s, x0, y0, x1, y1, 2, m); for (let i = 1; i < 9; i++) { const t = i / 9, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; rod(s, x, y, x + 5, y + 4, 1.6, m); rod(s, x, y, x - 3, y - 6, 1.6, m); } } }),
    loose(s => { for (const [x, y] of [[44, 18], [52, 28]]) if (ins(x, y)) star(s, x, y, 2, '#d8f4ff'); })],
  rings: (o, m, ins) => { const V = rp(o.extra); return [clipTo(ins, s => { for (const [x, y, r] of [[22, 30, 7.4], [40, 42, 8], [44, 22, 4.4], [18, 48, 3.4]]) { s.ell(x, y, r, r, m); s.ell(x, y, r * .5, r * .5, V, { flat: true }); } }),
    loose(s => { for (const [x, y, r] of [[22, 30, 7.4], [40, 42, 8], [44, 22, 4.4]]) s.fix(x - Math.round(r * .55), y - Math.round(r * .7), '#c8a8f0'); })]; }
};
function oreBig(kind) {
  const o = ORE[kind], m = ramp(o.col, { gl: .82 }), seed = kind.length * 7 + kind.charCodeAt(0);
  if (o.style === 'coal') { const C = ramp('#34303c', { hi: .38, gl: .8 }), pts = lumpPts(0, 3.2, 6, 8);
    return layers(s => rock(s, pts, C, seed, { facets: 12 }), s => rock(s, [[46, 52], [52, 47], [59, 50], [60, 57], [53, 60], [46, 58]], C, 5, { facets: 3 }), s => rock(s, [[2, 56], [6, 51], [12, 53], [11, 59], [4, 60]], C, 9, { facets: 3 }),
      loose(s => { for (const [x, y, n] of [[20, 22, 1], [34, 30, 2], [26, 40, 1], [42, 20, 1], [14, 36, 0], [48, 52, 0]]) n ? star(s, x, y, n, '#9898b0', '#e8e8f8') : s.fix(x, y, '#d8d8e8'); px(s, [[22, 24], [23, 25], [24, 26], [36, 33], [37, 34]], '#6a6a80'); })); }
  if (o.style === 'nugget') { const pts = [[10, 46], [10, 34], [18, 22], [30, 24], [38, 16], [52, 24], [54, 38], [48, 52], [32, 56], [18, 56]];
    return layers(s => { s.poly(pts, m); orb(s, m); retone(s, m, (x, y, p) => hsh(x >> 1, y >> 1, 3) < .1 ? Math.max(1, p.lv - 1) : undefined); },
      s => { s.ell(54, 54, 3.4, 3, m); s.ell(8, 56, 2.4, 2.2, m); }, s => { const Qz = rp('#f0ece0'); s.ell(40, 40, 3.4, 2.4, Qz); s.ell(22, 46, 2.2, 1.6, Qz); },
      loose(s => { star(s, 22, 30, 3, '#fff2b0'); star(s, 44, 24, 1, '#fff2b0'); px(s, [[30, 42], [31, 42], [36, 50], [18, 40]], '#a87a20'); })); }
  const pts = lumpPts(o.lump), R = rp(o.rock), ins = inside(pts, 2);
  return layers(s => { rock(s, pts, R, seed); },
    loose(s => { for (const [x0, y0, x1, y1] of [[16, 52, 22, 42], [44, 54, 46, 46]]) s.line(x0, y0, x1, y1, null, R.out); }),
    ORE_DRAW[o.style](o, m, ins));
}

/* ---------- metal bars: a cast ingot in three-quarter view, each metal with its own stamp ---------- */
const metal = c => ramp(c, { gl: .85, hi: .4 });
function ingot(s, M, x0, yB, len, h, dep, tp = 4) {
  const dx = dep * .6, dy = -dep, FBL = [x0, yB], FBR = [x0 + len, yB], FTL = [x0 + tp, yB - h], FTR = [x0 + len - tp, yB - h], BTL = [FTL[0] + dx, FTL[1] + dy], BTR = [FTR[0] + dx, FTR[1] + dy], BBR = [FBR[0] + dx, FBR[1] + dy], BBL = [FBL[0] + dx, FBL[1] + dy];
  fill(s, [FBL, BBL, BTL, FTL], M, 3);
  fill(s, [FBR, BBR, BTR, FTR], M, 1);
  fill(s, [FTL, FTR, BTR, BTL], M, (x, y) => y <= BTL[1] + 1 ? 4 : 3);
  fill(s, [FBL, FBR, FTR, FTL], M, (x, y) => y >= yB - 1 ? 1 : 2);
  s.line(FTL[0], FTL[1], FTR[0], FTR[1], null, M.gl);
  return { FTL, FTR, BTL, BTR, cx: (FTL[0] + BTR[0]) / 2, cy: (FTL[1] + BTR[1]) / 2, fx: (FBL[0] + FBR[0]) / 2, fy: yB - h / 2 };
}
const BARS = {
  bronze: (s, M, I) => { px(s, [[I.cx - 8, I.cy], [I.cx - 7, I.cy], [I.cx + 6, I.cy + 1]], M.lo); for (let i = 0; i < 9; i++) s.fix(Math.round(I.cx - 12 + i * 3), Math.round(I.cy - 1 + Math.sin(i) * .8), M.hi); px(s, [[I.FTL[0] + 3, I.FTL[1] - 2], [I.FTL[0] + 4, I.FTL[1] - 2]], '#ffffff'); },
  iron: (s, M, I) => { const x = Math.round(I.cx), y = Math.round(I.cy); for (const [a, b] of [[-3, -2], [-2, -1], [-1, 0], [0, -1], [1, -2], [1, 0], [2, -1], [3, -2], [-3, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1]]) s.fix(x + a, y + b, M.lo); px(s, [[x - 3, y + 2], [x + 3, y + 2]], M.out); for (let i = 0; i < 4; i++) s.fix(Math.round(I.fx - 14 + i * 9), Math.round(I.fy + 2), M.lo); },
  steel: (s, M, I) => { s.line(I.FTL[0] + 2, I.FTL[1] - 1, I.FTR[0] - 2, I.FTR[1] - 1, null, M.gl); s.line(I.BTL[0] + 1, I.BTL[1] + 1, I.BTR[0] - 1, I.BTR[1] + 1, null, M.lo); for (let i = 0; i < 6; i++) s.line(Math.round(I.fx - 16 + i * 6), Math.round(I.fy - 3), Math.round(I.fx - 12 + i * 6), Math.round(I.fy - 3), null, M.hi); star(s, Math.round(I.cx + 10), Math.round(I.cy - 1), 1, M.gl); },
  mithril: (s, M, I) => { const x = Math.round(I.cx), y = Math.round(I.cy); for (let a = .9; a < 5.4; a += .25) s.fix(Math.round(x + Math.cos(a) * 3.4), Math.round(y + Math.sin(a) * 2.6), '#ffffff'); for (let a = 1.4; a < 4.9; a += .3) s.fix(Math.round(x - .6 + Math.cos(a) * 2), Math.round(y + Math.sin(a) * 1.6), M.hi); px(s, [[x + 6, y - 2], [x - 9, y + 1]], '#e0e8ff'); },
  adamant: (s, M, I) => { s.line(I.FTL[0] + 4, I.FTL[1] - 1, I.BTL[0] + 6, I.BTL[1] + 1, null, M.lo); s.line(I.FTR[0] - 4, I.FTR[1] - 1, I.BTR[0] - 6, I.BTR[1] + 1, null, M.lo); const x = Math.round(I.cx), y = Math.round(I.cy); s.line(x - 10, y, x + 10, y, null, M.gl); s.line(x - 10, y + 1, x + 10, y + 1, null, M.lo); s.line(Math.round(I.fx), Math.round(I.fy - 5), Math.round(I.fx), Math.round(I.fy + 4), null, M.lo); },
  rune: (s, M, I) => { const x = Math.round(I.cx), y = Math.round(I.cy), c = '#e8ffff'; s.line(x - 3, y - 3, x + 3, y + 3, null, c); s.line(x + 3, y - 3, x - 3, y + 3, null, c); s.line(x, y - 4, x, y + 4, null, '#a8f4ff');
    for (const [fx, ch] of [[-12, 0], [0, 1], [12, 2]]) { const X = Math.round(I.fx + fx), Y = Math.round(I.fy); if (ch === 0) { s.line(X - 2, Y - 3, X - 2, Y + 3, null, c); s.line(X - 2, Y - 3, X + 2, Y, null, c); } else if (ch === 1) { s.line(X, Y - 3, X, Y + 3, null, c); s.line(X - 2, Y - 1, X + 2, Y + 1, null, c); } else { s.line(X - 2, Y + 3, X, Y - 3, null, c); s.line(X, Y - 3, X + 2, Y + 3, null, c); } } },
  astral: (s, M, I) => { const x = Math.round(I.cx), y = Math.round(I.cy); star(s, x, y, 3, '#b89aff'); star(s, x - 10, y, 1, '#d8c8ff'); star(s, x + 10, y + 1, 1, '#d8c8ff'); star(s, Math.round(I.fx), Math.round(I.fy), 2, '#b89aff'); for (const [a, b] of [[8, 8], [56, 14], [4, 30], [60, 40]]) s.fix(a, b, '#d8c8ff'); star(s, 52, 8, 2, '#c8b0ff'); }
};
function barBig(k) {
  const it = D.ITEMS['bar_' + k], M = metal(it.col);
  if (k === 'gold') return layers(s => ingot(s, M, 6, 58, 40, 10, 12), s => ingot(s, M, 12, 44, 40, 10, 12), loose(s => { star(s, 22, 32, 2, '#fff2b0'); px(s, [[30, 33], [31, 34], [32, 33], [29, 34], [33, 34]], M.lo); star(s, 50, 52, 1, '#fff2b0'); }));
  let I; return layers(s => { I = ingot(s, M, 6, 54, 46, 13, 16); }, loose(s => BARS[k](s, M, I)));
}

/* ---------- planks: a stack of sawn boards, each wood with its own count and binding ---------- */
const PLANK = { oiled: [3, 'twine'], normal: [3, null], oak: [3, 'rope'], willow: [2, 'rope'], maple: [3, 'iron'], yew: [4, 'iron'], magic: [3, 'gold'], elder: [4, 'gold'] };
function board(s, R, Eg, x0, yB, len, th, dep, seed) {
  const dx = dep * .6, dy = -dep;
  fill(s, [[x0 + len, yB], [x0 + len + dx, yB + dy], [x0 + len + dx, yB + dy - th], [x0 + len, yB - th]], Eg, (x, y) => { const r = Math.hypot(x - (x0 + len + dx * .5), (y - (yB - th + dy * .5)) * 1.6); return (r % 3) < 1 ? 1 : 2; });
  fill(s, [[x0, yB - th], [x0 + len, yB - th], [x0 + len + dx, yB - th + dy], [x0 + dx, yB - th + dy]], R, (x, y) => { const f = (y + Math.sin((x + seed * 5) * .18) * 1.2); return (Math.round(f) % 3 === 0 && hsh(x >> 3, y, seed) > .3) ? 2 : y <= yB - th + dy + 1 ? 4 : 3; });
  fill(s, [[x0, yB], [x0 + len, yB], [x0 + len, yB - th], [x0, yB - th]], R, (x, y) => y === yB - th ? 3 : y >= yB ? 1 : (y === yB - th + 2 + (x * 7 + seed) % 2 && hsh(x >> 2, y, seed) > .55) ? 1 : 2);
  const kx = Math.round(x0 + 10 + hsh(seed, 1) * (len - 20)); s.tone(kx, yB - th + dy / 2, R, 1); s.tone(kx + 1, yB - th + dy / 2, R, 1);
}
function plankBig(w) {
  const wd = w === 'oiled' ? { end: '#c88a40', bark: '#5a2e14' } : LOG[w], col = mix(wd.end, wd.bark, .35), R = rp(col), Eg = rp(mix(col, '#fff2c8', .22)), [n, band] = PLANK[w], th = 6, dep = 12, len = 44, ls = [];
  const yB = i => 58 - i * th, x0 = i => 5 + (i % 2) * 3;
  for (let i = 0; i < n; i++) ls.push(s => board(s, R, Eg, x0(i), yB(i), len, th, dep, i + w.length));
  const top = yB(n - 1) - th;
  if (band) { const C = band === 'twine' ? rp('#b8c4a0') : band === 'rope' ? rp('#d9b45a') : band === 'iron' ? metal('#9aa3ad') : metal('#e6b84a');
    for (const bx of [14, 38]) ls.push(s => { s.rect(bx, top, 3, 58 - top + 1, C); s.poly([[bx, top], [bx + 3, top], [bx + 3 + dep * .6, top - dep], [bx + dep * .6, top - dep]], C);
      retone(s, C, (x, y) => band === 'rope' || band === 'twine' ? ((x + y) % 3 === 0 ? 1 : x === bx ? 3 : 2) : x === bx ? 4 : x === bx + 1 ? 3 : 1); });
    ls.push(loose(s => { if (band === 'twine') px(s, [[40, top - 1], [41, top - 2], [43, top - 1]], '#8a9a70'); else if (band === 'rope') { px(s, [[40, top - 1], [41, top - 2], [42, top - 2], [43, top - 1], [44, top]], '#a8843a'); s.line(43, top, 46, top + 5, null, '#d9b45a'); }
      else for (const bx of [14, 38]) for (let i = 0; i < n; i++) { s.fix(bx + 1, yB(i) - 3, C.out); s.fix(bx + 1, yB(i) - 4, C.gl); } })); }
  if (w === 'magic') ls.push(loose(s => { for (const [x, y, k] of [[10, 20, 2], [52, 14, 1], [30, 26, 1], [58, 44, 1]]) star(s, x, y, k, '#b89aff', '#f0e4ff'); }));
  if (w === 'elder') ls.push(s => { const G = rp('#8ab05a'); s.line(52, top + 2, 55, top - 4, rp('#98a884')); s.poly([[55, top - 4], [60, top - 8], [58, top - 2]], G); s.poly([[54, top - 2], [50, top - 6], [53, top - 7]], G); },
    loose(s => px(s, [[57, top - 6], [51, top - 5]], '#c8e898')));
  if (w === 'oiled') ls.push(loose(s => { for (const [x, y] of [[10, 50], [11, 50], [24, 44], [25, 44], [30, 38], [44, 51], [45, 51], [20, 56]]) s.fix(x, y, '#ffe8a0'); s.fix(53, 59, '#e0b030'); s.fix(53, 60, '#e0b030'); s.fix(53, 61, '#f0c848'); }));
  if (w === 'normal') ls.push(loose(s => { for (const [x, y] of [[58, 52], [59, 54], [57, 56], [60, 56], [54, 58]]) s.fix(x, y, '#e0c088'); }));
  return layers(ls);
}

/* ---------- gems: each its own cut, facet by facet ---------- */
const glass = c => ramp(c, { gl: .9, hi: .4, lo: .4 });
/* a brilliant from the side: a table, a row of crown facets, the girdle, pavilion facets to the culet */
function brilliant(s, G, o) {
  const { l, r, gy, ty, by, n, tl, tr } = o, cx = (l + r) / 2;
  fill(s, [[tl, ty], [tr, ty], [tr - 2, ty - 4], [tl + 2, ty - 4]], G, 4);
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, a = [tl + (tr - tl) * t0, ty], b = [tl + (tr - tl) * t1, ty], c = [l + (r - l) * t1, gy], d = [l + (r - l) * t0, gy], lvA = i < n * .35 ? 4 : i < n * .7 ? 3 : 2;
    fill(s, [a, b, d], G, lvA); fill(s, [b, c, d], G, Math.max(1, lvA - 1)); }
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, a = [l + (r - l) * t0, gy + 1], b = [l + (r - l) * t1, gy + 1], m = [cx + (l + (r - l) * (t0 + t1) / 2 - cx) * .45, (gy + by) / 2], lv = i < n * .3 ? 3 : i < n * .65 ? 2 : 1;
    fill(s, [a, b, m], G, lv); fill(s, [a, m, [cx, by]], G, Math.max(1, lv - (i % 2))); fill(s, [b, m, [cx, by]], G, Math.min(4, lv + (i % 2))); }
  s.line(l, gy, r, gy, null, G.hi); s.line(l, gy + 1, r, gy + 1, null, G.lo);
}
const GEMS = {
  gem_sapphire: () => { const G = glass('#3a72e0'); return layers(s => brilliant(s, G, { l: 8, r: 56, gy: 26, ty: 14, by: 58, n: 6, tl: 20, tr: 44 }),
    loose(s => { star(s, 20, 18, 3, '#a8c8ff'); px(s, [[22, 12], [23, 12], [24, 12]], '#ffffff'); for (const [x, y] of [[26, 38], [27, 40], [28, 42]]) s.fix(x, y, '#c8dcff'); })); },
  gem_diamond: () => { const G = glass('#bfe6ff'); return layers(s => brilliant(s, G, { l: 4, r: 60, gy: 24, ty: 12, by: 56, n: 8, tl: 16, tr: 48 }),
    loose(s => { star(s, 16, 16, 3, '#d8f1ff'); star(s, 54, 8, 3, '#d8f1ff'); star(s, 6, 44, 2, '#d8f1ff'); star(s, 56, 40, 1, '#d8f1ff'); px(s, [[30, 34, '#ffb0c8'], [34, 36, '#b0ffd0'], [38, 32, '#fff0a0'], [24, 30, '#a8d0ff'], [40, 40, '#ffb0c8']]); })); },
  gem_emerald: () => { const G = glass('#2fae5e'); return layers(s => { const cx = 32, cy = 36, a = 24, b = 19;
    each((x, y) => { const X = (x + .5 - cx) / a, Y = (y + .5 - cy) / b, ax = Math.abs(X), ay = Math.abs(Y), dg = (ax + ay) / 1.38, m = Math.max(ax, ay, dg); if (m > 1) return;
      const ring = Math.floor(m * 4); if (ring === 0) { s.tone(x, y, G, (X + Y < -.2) ? 4 : 3); return; }
      const side = m === dg ? (X < 0 ? (Y < 0 ? 'tl' : 'bl') : (Y < 0 ? 'tr' : 'br')) : m === ax ? (X < 0 ? 'l' : 'r') : (Y < 0 ? 't' : 'b');
      const base = { tl: 4, t: 3, l: 3, tr: 2, bl: 2, r: 1, b: 1, br: 1 }[side]; s.tone(x, y, G, clamp(base + (ring % 2 ? 0 : -1), 1, 4)); }); },
    loose(s => { star(s, 24, 30, 2, '#c8ffd8'); px(s, [[30, 32], [31, 32], [32, 32]], '#e8ffe8'); })); },
  gem_ruby: () => { const G = glass('#d83048'), Gl = glass('#f05a70'); return layers(s => { const cx = 32, cy = 38, a = 22, b = 19;
    each((x, y) => { const X = (x + .5 - cx) / a, Y = (y + .5 - cy) / b, rr = Math.hypot(X, Y); if (rr > 1) return; const ang = Math.atan2(Y, X), sec = Math.floor((ang + Math.PI) / (Math.PI / 6)), mid = -Math.PI + (sec + .5) * Math.PI / 6;
      const light = -(Math.cos(mid) * -.55 + Math.sin(mid) * -.7) * -1; let lv = light > .4 ? 3 : light > -.2 ? 2 : 1; if (rr < .45) { s.tone(x, y, Gl, X + Y < -.1 ? 4 : 3); return; } if (rr > .75) lv = Math.max(1, lv - (sec % 2)); else lv = Math.min(4, lv + (sec % 2)); s.tone(x, y, G, lv); }); },
    loose(s => { star(s, 24, 30, 2, '#ffd0d8'); px(s, [[44, 48], [45, 47], [46, 46]], '#7a1020'); px(s, [[28, 28], [29, 28]], '#ffffff'); })); },
  ember_core: () => { const O = ramp('#d8501e', { gl: .9 }), Y = ramp('#ffb03a', { gl: .9 }), F = rp('#ff7a2a'), F2 = rp('#ffc04a');
    return layers(s => s.poly([[18, 32], [20, 16], [26, 24], [30, 6], [36, 20], [42, 12], [46, 32]], F), s => s.poly([[24, 32], [27, 20], [31, 26], [34, 14], [38, 26], [40, 32]], F2),
      s => s.ell(32, 42, 18, 17, O), s => { s.ell(32, 42, 11, 10, Y); },
      loose(s => { for (let a = 0; a < 6.28; a += .35) { const rr = 6 + (a * 3 % 3); s.fix(Math.round(32 + Math.cos(a) * rr), Math.round(42 + Math.sin(a) * rr * .9), a % 1 < .5 ? '#ffe070' : '#ff8a3a'); }
        px(s, [[32, 42, '#fff6c0'], [31, 41, '#ffffff'], [30, 40, '#ffffff'], [33, 42, '#fff6c0'], [32, 43, '#fff6c0']]); star(s, 26, 36, 2, '#ffe8a0'); for (const [x, y] of [[12, 22], [52, 18], [8, 40], [56, 34], [30, 2]]) s.fix(x, y, '#ffb04a'); })); }
};

/* ---------- hides, fur and scale ---------- */
/* fur: a soft volume light, short strands and tufts that break the edge */
function furry(s, R, o = {}) { const b = bounds(s, R), tufts = [], len = o.len || 3;
  retone(s, R, (x, y) => { const nx = (x + .5 - b.cx) / b.w, ny = (y + .5 - b.cy) / b.h, gg = nx * .55 + ny * .75; let lv = gg < -.45 ? 3 : gg > .5 ? 1 : 2;
    const st = hsh(x + Math.floor(y / len) * 7, Math.floor(y / len), o.seed || 1); if (st < .16) lv = Math.max(1, lv - 1); else if (st > .9) lv = Math.min(4, lv + 1);
    if (o.tufts !== 0) for (const [a, c] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!s.at(x + a, y + c) && hsh(x, y, a * 3 + c + 11) < (o.tufts || .3)) tufts.push([x + a, y + c, lv]);
    return lv; });
  for (const [x, y, lv] of tufts) s.tone(x, y, R, Math.max(1, lv - 1)); }
/* scales: overlapping rows, each scale lit at its top and shaded at its lower edge */
function scales(s, R, sz = 6, o = {}) { const st = sz * .62, rad = sz * .62; retone(s, R, (x, y) => { const X = x + .5, Y = y + .5; let best = null;
    for (let row = Math.floor(Y / st) + 1; row >= Math.floor(Y / st) - 2; row--) { const cy = row * st, off = (row % 2 + 2) % 2 * sz / 2; const c = Math.round((X - off) / sz), cx = c * sz + off, d = Math.hypot((X - cx) / (sz * .55), (Y - cy) / rad); if (Y >= cy - .5 && d <= 1) { best = [X - cx, Y - cy, d]; break; } }
    if (!best) return 2; const [dx, dy, d] = best; if (d > .78) return 1; if (dx < 0 && dy < rad * .45) return o.glint && d < .3 ? 4 : 3; return 2; }); }
const PELT64 = [[10, 10], [20, 14], [44, 14], [54, 10], [52, 22], [48, 28], [48, 40], [56, 54], [42, 52], [32, 58], [22, 52], [8, 54], [16, 40], [16, 28], [12, 22]];
const HIDES = {
  cowhide: () => { const H = rp('#b08a5e'); return layers(s => { s.poly(PELT64, H); furry(s, H, { len: 2, tufts: .1 }); },
    s => { const P = rp('#4a3426'); for (const [x, y, a, b] of [[25, 24, 6, 4.4], [40, 36, 5, 6], [24, 44, 4.4, 3], [41, 20, 3, 2]]) s.ell(x, y, a, b, P, { flat: true }); retone(s, P, (x, y) => hsh(x, y, 5) < .15 ? 1 : 2); },
    loose(s => { for (let i = 0; i < PELT64.length; i++) { const [x, y] = PELT64[i]; s.fix(Math.round(x + (32 - x) * .12), Math.round(y + (34 - y) * .12), '#e8d0a8'); } })); },
  frost_pelt: () => { const H = rp('#a8c8e0'); return layers(s => { s.poly(PELT64, H); for (const [x, y] of PELT64) s.ell(x, y, 3.4, 3.4, H); furry(s, H, { tufts: .5, len: 2 }); },
    loose(s => { for (const [x, y] of [[24, 22], [38, 26], [28, 36], [40, 42], [22, 48], [32, 28], [44, 32]]) star(s, x, y, 1, '#e0f0ff'); for (const [x, y] of PELT64) { s.fix(x, y + 4, '#ffffff'); s.fix(x, y + 5, '#c8e8ff'); } })); },
  bogscale: () => { const H = rp('#6f9f6a'); return layers(s => { const P = []; for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283, r = 1 - (i % 2) * .1 - hsh(i, 3) * .08; P.push([32 + Math.cos(an) * 26 * r, 36 + Math.sin(an) * 22 * r]); } s.poly(P, H); scales(s, H, 9, { glint: true }); },
    loose(s => { for (const [x, y] of [[20, 24], [22, 25], [44, 40], [30, 50]]) s.fix(x, y, '#3a5a2a'); for (const [x, y] of [[38, 22], [26, 40]]) s.fix(x, y, '#a8d8a0'); px(s, [[48, 50], [49, 50], [48, 51]], '#8ab0c0'); })); },
  drakehide: () => { const H = rp('#58c27e'), Sp = rp('#e0c050'); return layers(s => { s.poly(PELT64, H); scales(s, H, 5, { glint: true }); },
    s => { for (let i = 0; i < 6; i++) { const y = 16 + i * 7; s.poly([[29, y + 6], [32, y - 2], [35, y + 6]], Sp); } },
    loose(s => { for (const [x, y] of PELT64) s.fix(x, y, '#2a6a3a'); for (let i = 0; i < 6; i++) s.fix(31, 16 + i * 7, '#fff2a0'); })); },
  wolf_pelt: () => { const H = rp('#9aa0a8'), Dk = rp('#5e646e'); const P = [[16, 8], [22, 16], [42, 16], [48, 8], [48, 24], [58, 34], [54, 48], [44, 46], [38, 52], [36, 62], [28, 62], [26, 52], [20, 46], [10, 48], [6, 34], [16, 24]];
    return layers(s => { s.poly(P, H); furry(s, H, { tufts: .45 }); }, s => { s.poly([[28, 16], [36, 16], [38, 30], [36, 50], [32, 60], [28, 50], [26, 30]], Dk); furry(s, Dk, { tufts: .3, seed: 3 }); },
      loose(s => { px(s, [[17, 10], [18, 11], [46, 10], [45, 11], [31, 61], [32, 61], [33, 60]], '#e8e4dc'); for (const [x, y] of [[8, 46], [11, 47], [55, 46], [52, 47], [21, 44], [42, 44]]) s.fix(x, y, '#3a3e46'); })); },
  fur_pelt: () => { const H = rp('#a8805a'), P = [[18, 22], [26, 18], [38, 18], [46, 22], [50, 32], [46, 44], [38, 50], [26, 50], [18, 44], [14, 32]];
    return layers(s => { for (const [x, y] of [[14, 16], [50, 16], [12, 50], [52, 50]]) s.ell(x, y, 4, 3.4, H); s.line(14, 16, 22, 24, H); s.line(50, 16, 42, 24, H); s.line(12, 50, 20, 42, H); s.line(52, 50, 44, 42, H); chain(s, [[32, 50, 3], [34, 56, 2.6], [40, 59, 1.6]], H); s.poly(P, H); furry(s, H, { tufts: .5, len: 2, seed: 4 }); },
      s => { const Hd = rp('#b8906a'); s.ell(32, 14, 7, 6, Hd); s.ell(26, 8, 2.4, 2.6, Hd); s.ell(38, 8, 2.4, 2.6, Hd); furry(s, Hd, { tufts: .3, len: 2, seed: 8 }); },
      s => { const Sp = rp('#7a5636'); s.poly([[30, 20], [34, 20], [36, 34], [33, 48], [31, 48], [28, 34]], Sp); furry(s, Sp, { tufts: .5, len: 2, seed: 6 }); },
      loose(s => { for (const [x, y] of [[12, 15], [14, 14], [16, 15], [50, 15], [48, 14], [10, 50], [12, 52], [54, 50], [52, 52]]) s.fix(x, y, '#4a3020'); px(s, [[40, 59], [41, 59], [32, 17]], '#3a2418'); px(s, [[29, 13], [35, 13]], '#2a1a10'); px(s, [[26, 8], [38, 8]], '#e8c8a8'); })); },
  deer_hide: () => { const H = rp('#b8875a'), P = [[12, 14], [52, 14], [54, 22], [52, 34], [54, 46], [52, 56], [12, 56], [10, 46], [12, 34], [10, 22]];
    return layers(s => { s.poly(P, H); furry(s, H, { tufts: .12, len: 4, seed: 2 }); }, s => { const W = rp('#f4ecdc'); for (const [x, y] of [[20, 22], [28, 20], [36, 22], [44, 24], [22, 30], [32, 28], [42, 32], [26, 38], [36, 38], [20, 44], [46, 42], [30, 46], [40, 48]]) s.ell(x, y, 1.8, 1.4, W); },
      loose(s => { for (let x = 14; x <= 50; x += 4) { s.fix(x, 16, '#4a2e18'); s.fix(x, 54, '#4a2e18'); } for (let y = 18; y <= 52; y += 4) { s.fix(12, y, '#4a2e18'); s.fix(52, y, '#4a2e18'); } for (let x = 14; x <= 50; x += 4) { s.fix(x + 1, 12, '#d8c090'); s.fix(x + 1, 58, '#d8c090'); } })); },
  bear_pelt: () => { const H = rp('#5a3e2a'), P = [[22, 20], [42, 20], [46, 28], [58, 30], [56, 40], [46, 42], [44, 54], [52, 62], [36, 60], [28, 60], [12, 62], [20, 54], [18, 42], [8, 40], [6, 30], [18, 28]];
    return layers(s => { s.poly(P, H); furry(s, H, { tufts: .4 }); }, s => { const Hd = rp('#6a4a32'); s.ell(32, 16, 11, 9, Hd); s.ell(23, 8, 3.4, 3, Hd); s.ell(41, 8, 3.4, 3, Hd); furry(s, Hd, { tufts: .2, seed: 5 }); },
      s => { s.ell(32, 21, 5, 3.6, rp('#a8805a')); }, loose(s => { px(s, [[31, 19], [32, 19], [33, 19], [32, 20]], '#1a1210'); px(s, [[27, 14], [37, 14]], '#1a1210'); px(s, [[26, 13], [36, 13]], '#e8d0a0'); for (const [x, y] of [[6, 31], [6, 33], [6, 35], [58, 31], [58, 33], [58, 35], [13, 61], [15, 62], [51, 61], [49, 62]]) s.fix(x, y, '#f0e4c8'); s.line(32, 26, 32, 56, null, '#3e2a1c'); })); },
  cloth: () => { const C = rp('#efe8d8'), str = '#c86a4a';
    return layers([[46, 0], [34, 3], [22, 6]].map(([y, k]) => s => { s.rect(8 + k, y, 40, 12, C); s.ell(48 + k, y + 6, 4, 6, C); retone(s, C, (x, yy) => yy === y ? 4 : yy < y + 3 ? 3 : yy > y + 9 ? 1 : (x + yy) % 2 && hsh(x, yy, 3) < .4 ? 1 : 2); }),
      loose(s => { for (const [y, k] of [[46, 0], [34, 3], [22, 6]]) { s.line(8 + k, y + 5, 47 + k, y + 5, null, str); s.line(8 + k, y + 6, 47 + k, y + 6, null, '#a8503a'); } s.line(28, 20, 28, 58, null, '#a8843a'); s.line(29, 20, 29, 58, null, '#d9b45a'); px(s, [[30, 21], [31, 20], [32, 21], [33, 22]], '#d9b45a'); })); }
};

/* ---------- bone, feathers, fibres and the small gathered bits ---------- */
const BITS = {
  feather: () => { const F = ramp('#e8e2cf', { lo: .3 }), Qr = rp('#c8b89a'), g = geo(8, 58, 54, 8, 1);
    return layers(s => { each((x, y) => { const qx = x + .5 - g.ax, qy = y + .5 - g.ay, t = (qx * g.ux + qy * g.uy) / g.L, d = (qx * g.nx + qy * g.ny) * g.sg; if (t < .2 || t > 1) return;
        const u = (t - .2) / .8, wL = 9 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** .7 + 1, wR = 7 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** .7 + 1; if (d > wL || -d > wR) return;
        const barb = Math.floor((t * g.L - Math.abs(d) * .9) / 2.4), fb = (t * g.L - Math.abs(d) * .9) / 2.4 - barb;
        if (Math.abs(d) > 2.5 && (barb === 9 || barb === 17) && d > 0) return; if (Math.abs(d) > 3 && barb === 13 && d < 0) return;
        let lv = d > 0 ? (fb < .3 ? 3 : Math.abs(d) < wL * .5 ? 4 : 3) : (fb < .3 ? 1 : 2); if ((barb === 7 || barb === 8 || barb === 15) && Math.abs(d) > 1.5) { s.fix(x, y, fb < .3 ? '#7a4a2a' : '#9a6a42'); return; } s.tone(x, y, F, lv); }); },
      s => { rod(s, 8, 58, 54, 8, 2.2, Qr); }, loose(s => { s.line(10, 55, 52, 10, null, '#f8f0dc'); px(s, [[8, 58], [9, 57]], '#8a7a5a'); for (const [x, y] of [[10, 22], [14, 26]]) { s.fix(x, y, '#e8e2cf'); } })); },
  down: () => { const W = ramp('#f4f0e6', { lo: .22 }); const tuft = (cx, cy, rx, ry, seed) => [s => { s.ell(cx, cy, rx, ry, W); furry(s, W, { tufts: .95, len: 1, seed }); },
      loose(s => { for (let i = 0; i < 10; i++) { const a = -2.6 + i * .5 + hsh(i, seed) * .3; let x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; for (let j = 0; j < 4; j++) { x += Math.cos(a + j * .35); y += Math.sin(a + j * .35); s.fix(Math.round(x), Math.round(y), j < 2 ? '#e8e2d4' : '#c8c0b4'); } } })];
    return layers(tuft(20, 42, 9, 7, 1), tuft(42, 46, 10, 7.4, 2), tuft(32, 28, 8, 6.4, 3), s => { rod(s, 40, 50, 48, 58, 1.6, rp('#d8ccb0')); }, loose(s => px(s, [[16, 38], [17, 37], [37, 42], [38, 41], [28, 25], [29, 24]], '#ffffff'))); },
  antler: () => { const B = rp('#e2d2b0');
    return layers(s => { chain(s, [[14, 56, 3.6], [20, 44, 3.2], [24, 32, 2.8], [30, 20, 2.4], [40, 12, 1.8], [48, 8, 1]], B); chain(s, [[20, 44, 2.4], [30, 42, 2], [38, 36, 1.4], [42, 30, .9]], B); chain(s, [[24, 32, 2.2], [34, 30, 1.6], [42, 24, 1], [46, 18, .7]], B); chain(s, [[30, 20, 1.8], [24, 12, 1.2], [22, 6, .7]], B); chain(s, [[18, 50, 2], [10, 46, 1.4], [6, 38, .8]], B);
      retone(s, B, (x, y, p) => hsh(x, y, 2) < .12 ? Math.max(1, (p.lv ?? 2) - 1) : undefined); },
      s => { const Bu = rp('#c8b490'); for (let a = 0; a < 6.28; a += .5) s.ell(14 + Math.cos(a) * 4.4, 58 + Math.sin(a) * 2, 1.6, 1.6, Bu); }, loose(s => { px(s, [[48, 8], [22, 6], [46, 18], [42, 30], [6, 38]], '#fffaf0'); })); },
  horn: () => { const H = rp('#5a4a3a');
    return layers(s => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = -2.6 + t * 3.4, rr = 22 - t * 6; pts.push([30 + Math.cos(a) * rr * 1.1, 36 + Math.sin(a) * rr, 8 * (1 - t) + .8]); } chain(s, pts, H);
      retone(s, H, (x, y, p) => (hsh(Math.round(Math.atan2(y - 36, x - 30) * 8), 0, 4) < .3 ? Math.max(1, (p.lv ?? 2) - 1) : undefined)); },
      s => { const t = rp('#2a1e16'); s.ell(8, 26, 3.6, 7, t, { flat: true }); }, loose(s => { for (let i = 2; i < 20; i += 3) { const a = -2.6 + i / 24 * 3.4, rr = 22 - i / 24 * 6, x = 30 + Math.cos(a) * rr * 1.1, y = 36 + Math.sin(a) * rr; s.fix(Math.round(x - 1), Math.round(y - 2), '#a8907a'); } })); },
  ivory: () => { const I = ramp('#f4ecd6', { lo: .22 }), R = ramp('#d8b87a', { lo: .3 }); const at = t => [12 + t * 40 + Math.sin(t * 3) * 2, 12 + t * 44 - Math.sin(t * 3.1) * 8, 7 * (1 - t) ** .8 + .7];
    return layers(s => { const pts = []; for (let i = 0; i <= 24; i++) pts.push(at(i / 24)); chain(s, pts.slice(0, 7), R); chain(s, pts.slice(6), I); },
      s => { const T = rp('#7a5a38'); s.ell(11, 11, 3.6, 3, T, { flat: true }); },
      loose(s => { for (let i = 7; i <= 21; i += 2) { const [x, y, r] = at(i / 24); s.fix(Math.round(x - r * .5), Math.round(y - r * .6), '#fffcf0'); if (i % 4 === 1) s.fix(Math.round(x + r * .4), Math.round(y + r * .5), '#c8bc9c'); } for (const i of [4, 6]) { const [x, y, r] = at(i / 24); for (let k = -r; k <= r; k += 1) s.fix(Math.round(x + k * .7), Math.round(y - k * .6), '#a8884a'); } })); },
  tallow: () => { const T = ramp('#efe2b0', { lo: .25 }), Bd = rp('#9a6a42');
    return layers(s => { fill(s, [[4, 56], [46, 56], [58, 46], [16, 46]], Bd, (x, y) => y === 46 ? 3 : (x * 3 + y) % 11 === 0 ? 1 : 2); s.rect(4, 56, 43, 3, Bd); s.poly([[46, 56], [58, 46], [58, 49], [46, 59]], Bd); retone(s, Bd, (x, y) => y > 56 ? 1 : x > 46 && y > 47 ? 1 : undefined); },
      s => { ingot(s, T, 12, 52, 30, 16, 14, 1); each((x, y) => { if (inE(x, y, 46, 26, 8, 5)) s.erase(x, y); }); each((x, y) => { const p = s.at(x, y); if (p && inE(x, y, 46, 27.5, 9, 6.4) && !inE(x, y, 46, 26, 8, 5)) s.tone(x, y, T, 1); }); },
      loose(s => { for (const [x0, y0] of [[18, 34], [24, 33], [30, 34]]) s.line(x0, y0, x0 + 6, y0 - 4, null, '#fff8dc'); px(s, [[16, 40], [22, 44], [34, 42], [28, 47]], '#d8c890'); s.line(8, 50, 14, 50, null, '#c8a070'); })); },
  flax: () => { const St = rp('#78a58b'), Fl = rp('#7f91d8'), Tie = rp('#d9b45a');
    return layers(s => { for (const [x, top] of [[18, 16], [24, 10], [30, 6], [36, 8], [42, 12], [48, 18], [22, 22], [40, 20]]) { s.line(x, top + 2, 32 + (x - 32) * .25, 58, St); s.line(x + 1, top + 2, 33 + (x - 32) * .25, 58, St); } },
      s => { for (const [x, y] of [[18, 14], [24, 8], [36, 6], [48, 16], [40, 18]]) { for (let a = 0; a < 5; a++) s.ell(x + Math.cos(a * 1.257) * 2.2, y + Math.sin(a * 1.257) * 2.2, 1.4, 1.4, Fl); } },
      s => { const B = rp('#c8b060'); for (const [x, y] of [[30, 4], [42, 10], [22, 20]]) s.ell(x, y, 2, 2.4, B); },
      s => { s.rect(26, 40, 13, 5, Tie); retone(s, Tie, (x, y) => (x + y) % 3 === 0 ? 1 : y === 40 ? 4 : 2); }, loose(s => { for (const [x, y] of [[18, 14], [24, 8], [36, 6], [48, 16], [40, 18]]) s.fix(x, y, '#f8f0a0'); s.line(38, 44, 42, 50, null, '#d9b45a'); })); },
  fish_oil: () => { const Gl = glass('#bcd8d8'), Oil = ramp('#d8b04a', { gl: .8 }), Ck = rp('#9a6a42');
    return layers(s => { s.ell(32, 42, 17, 16, Gl); s.rect(26, 14, 12, 14, Gl); retone(s, Gl, (x, y) => y < 28 ? (x < 29 ? 3 : x > 35 ? 1 : 2) : undefined); },
      s => { each((x, y) => { if (y >= 36 && inE(x, y, 32, 42, 15, 14)) s.tone(x, y, Oil, y < 38 ? 4 : sphere((x + .5 - 32) / 15, (y + .5 - 42) / 14)); }); }, s => { s.rect(27, 8, 10, 7, Ck); s.ell(32, 8, 5, 1.6, Ck, { flat: true }); },
      s => { const P = rp('#f0e4c0'); s.rect(22, 44, 20, 9, P); }, loose(s => { px(s, [[26, 48], [27, 47], [28, 47], [29, 47], [30, 48], [31, 47], [32, 48], [29, 49], [28, 49], [27, 49], [31, 49], [27, 48]], '#3a6a8a'); px(s, [[19, 32], [20, 31], [21, 30], [28, 16], [28, 18], [28, 20]], '#ffffff'); })); },
  resin: () => { const R = ramp('#d88a2a', { gl: .85 }), Bk = rp('#6a4a30');
    return layers(s => { s.poly([[6, 58], [22, 50], [44, 52], [58, 58]], Bk); for (let x = 8; x < 56; x += 5) s.line(x, 56, x + 2, 52, null, Bk.lo); },
      s => { s.poly([[32, 8], [44, 30], [46, 42], [38, 52], [26, 52], [18, 42], [20, 30]], R); orb(s, R, { dx: .05 }); s.ell(46, 52, 3, 4, R); s.line(46, 52, 47, 58, R); },
      loose(s => { star(s, 26, 28, 2, '#fff0c0'); for (const [x, y] of [[36, 38], [30, 44], [40, 30]]) { s.fix(x, y, '#f8c060'); s.fix(x + 1, y, '#fff0c0'); } px(s, [[32, 40], [33, 41], [34, 40]], '#7a3a10'); })); },
  sap: () => { const L = rp('#5a9a3a'), Sp = ramp('#a8c86a', { gl: .9 });
    return layers(s => { s.poly([[6, 50], [20, 34], [40, 26], [58, 24], [50, 40], [34, 52], [16, 56]], L); retone(s, L, (x, y) => (x + y) % 9 === 0 ? 1 : y < 36 ? 3 : 2); },
      loose(s => { s.line(8, 52, 56, 26, null, '#3e6a24'); for (const [x, y] of [[20, 45], [30, 40], [40, 35]]) { s.line(x, y, x + 2, y - 8, null, '#3e6a24'); s.line(x, y, x + 6, y + 4, null, '#3e6a24'); } }),
      s => { s.poly([[34, 10], [42, 24], [42, 32], [36, 38], [28, 36], [26, 28]], Sp); orb(s, Sp); s.ell(24, 44, 4, 3, Sp); },
      loose(s => { star(s, 31, 24, 2, '#f0ffc8'); px(s, [[38, 32], [39, 31]], '#e0f8a0'); px(s, [[22, 43]], '#ffffff'); })); },
  ore_dust: () => { const W = rp('#8a6a48'), Du = rp('#8e8a94');
    return layers(s => { fill(s, [[8, 40], [56, 40], [52, 56], [12, 56]], W, (x, y) => y > 53 ? 1 : x < 14 ? 3 : (y - 40) % 5 === 0 ? 1 : 2); fill(s, [[8, 40], [56, 40], [56, 43], [8, 43]], W, 3); },
      s => { s.ell(32, 40, 22, 14, Du); each((x, y) => { if (y > 41) s.erase(x, y); }); retone(s, Du, (x, y, p) => hsh(x, y, 3) < .2 ? Math.max(1, (p.lv ?? 2) - 1) : undefined); },
      loose(s => { for (const [x, y, c] of [[22, 34, '#e8782e'], [30, 30, '#f6cc4a'], [38, 32, '#46c8d8'], [28, 37, '#ffffff'], [42, 36, '#e2e6ea'], [18, 38, '#c0482c'], [34, 28, '#ffffff'], [46, 38, '#4fbf7a']]) s.fix(x, y, c); for (const [x, y] of [[58, 50], [60, 54], [57, 56], [4, 52], [6, 56]]) s.fix(x, y, '#8e8a94'); })); },
  sinew: () => { const S = ramp('#e6d2b0', { lo: .3 }), Bd = rp('#9a6a42');
    return layers(s => { each((x, y) => { const X = (x + .5 - 32) / 22, Y = (y + .5 - 36) / 15, rr = Math.hypot(X, Y); if (rr > 1 || rr < .56) return; const a = Math.atan2(Y, X), strand = Math.floor((rr - .56) / .44 * 6 + Math.sin(a * 3) * .4), lit = -Math.cos(a) * .55 - Math.sin(a) * .7;
        s.tone(x, y, S, ((rr - .56) / .44 * 6 + Math.sin(a * 3) * .4) % 1 < .28 ? 1 : lit > .3 ? (strand % 2 ? 3 : 4) : lit < -.4 ? (strand % 2 ? 1 : 2) : (strand % 2 ? 2 : 3)); }); },
      s => { for (const [x, y, a] of [[50, 28, -.6], [14, 44, 2.5], [30, 51, 1.6]]) { const ux = Math.cos(a), uy = Math.sin(a); fill(s, [[x - uy * 4 - ux * 3, y + ux * 4 - uy * 3], [x - uy * 4 + ux * 3, y + ux * 4 + uy * 3], [x + uy * 4 + ux * 3, y - ux * 4 + uy * 3], [x + uy * 4 - ux * 3, y - ux * 4 - uy * 3]], Bd, (X, Y) => (Math.round((X - x) * ux + (Y - y) * uy) % 2 ? 1 : 3)); } },
      loose(s => { s.line(53, 24, 58, 16, null, '#e6d2b0'); s.line(54, 26, 60, 22, null, '#c8b490'); px(s, [[20, 26], [21, 25], [24, 23]], '#fffaf0'); })); },
  coppice_pole: () => { const B = rp('#a88a58'), E = ramp('#e8d0a0', { lo: .3 });
    const g = geo(6, 58, 56, 10, 3.6, .7); return layers(s => { cyl(s, g, B, (x, y, t, d, k, lv) => (t % 10 < 1) ? Math.max(1, lv - 1) : lv, { sheen: true }); endFace(s, g, E, B, { rings: 2, crack: false }); },
      s => { const G = rp('#7ab04a'); for (const f of [.3, .55, .8]) { const [x, y] = g.at(f, -1.2); s.poly([[x, y], [x + 5, y + 1], [x + 8, y + 5], [x + 3, y + 4]], G); } const [x, y] = g.at(1, 0); s.poly([[x, y], [x + 4, y - 6], [x + 6, y - 2]], G); },
      loose(s => { for (const f of [.2, .42, .66, .9]) { const [x, y] = g.at(f, .2); s.fix(Math.round(x), Math.round(y), '#6a4a30'); s.fix(Math.round(x) + 1, Math.round(y) - 1, '#c8a878'); } })); },
  rune_trap: () => { const St = rp('#64808e'), Rn = '#64e8f8', Gm = glass('#64bdd2');
    return layers(s => { fill(s, [[32, 14], [56, 36], [32, 58], [8, 36]], St, (x, y) => (x + y < 68) ? (y < 36 && x < 32 ? 3 : 2) : (x > 32 && y > 36 ? 1 : 2)); each((X, Y) => { if (Math.abs(X - 32) + Math.abs(Y - 36) < 12) s.erase(X, Y); }); },
      s => { const I = metal('#4a5260'); for (const x of [26, 32, 38]) s.rect(x, 26, 2, 21, I); s.rect(22, 34, 21, 2, I); },
      s => { s.ell(32, 12, 5, 6, Gm); s.rect(28, 56, 2, 5, St); s.rect(35, 56, 2, 5, St); },
      loose(s => { for (const [x, y] of [[20, 30], [44, 30], [20, 42], [44, 42], [32, 20], [32, 52]]) { s.fix(x, y, Rn); s.fix(x + 1, y, '#e8ffff'); s.fix(x, y + 1, '#2ab0c8'); } star(s, 30, 10, 2, '#e8ffff'); })); }
};

/* ---------- register ---------- */
const BIG = {};
for (const k of Object.keys(LOG)) BIG['log_' + k] = () => logBig('log_' + k, LOG[k]);
for (const k of Object.keys(ORE)) BIG['ore_' + k] = () => oreBig(k);
for (const k of Object.keys(BARS).concat('gold')) BIG['bar_' + k] = () => barBig(k);
for (const k of Object.keys(PLANK)) BIG['plank_' + k] = () => plankBig(k);
Object.assign(BIG, GEMS, HIDES, BITS);
const ids = [];
/* some ids (fish oil, resin, sap, ore dust, sinew, coppice pole) are added to D.ITEMS by later files, so register by id */
for (const id of Object.keys(BIG)) if (!A.ITEM_BIG[id]) { A.ITEM_BIG[id] = BIG[id]; ids.push(id); }
A.ITEM_BIG_materials = ids;
})();
