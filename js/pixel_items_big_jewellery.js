/* Idlewick pixel art: jewellery on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"; see
   js/pixel_items_big.js). Amulets, charms, rings, relics, trinkets, the capture and fieldwork kit, a few bones and
   oddments, the coin pouch and chest, and the five boats. Each is the subject and colours of its 16 x 16 sprite
   (pixel_items.js, pixel_items_armour.js, pixel_items_materials.js, pixel_items_hunt.js) at the detail 64 px allows:
   chain links and twisted cords, faceted and cabochon stones in their settings, rope lays, wicker weave, planks and
   rivets, sails and rigging. Light from the top left, five-step ramps, round forms sphere-lit, rings lit as a torus,
   each part drawn and outlined on its own layer in its material's darkest colour, sparkles and glows last without an
   outline. Tiers of one kind differ in metal and in a detail (the setting, the cut, the rig) so the ladder reads.
   Registered in A.ITEM_BIG; the ids are listed in A.ITEM_BIG_jewellery. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, sphere } = A, N = 64, rp = (c, o) => ramp(c, o), M = c => ramp(c, { gl: .8 });
const GOLD = '#e6b84a', SILVER = '#c4c8d6', LEATHER = '#8a6440', WHITE = '#ffffff';

/* ---------- layers: each drawn and outlined on its own, later ones on top ---------- */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const flat = f => ({ f, outline: false });
const each = (f, x0 = 0, y0 = 0, x1 = N - 1, y1 = N - 1) => { for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(N - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(N - 1, Math.ceil(x1)); x++) f(x, y); };
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const dots = (s, pts, c) => pts.forEach(p => s.fix(p[0], p[1], p[2] || c));
/* a polygon filled pixel by pixel through f(x, y) (so faces can take a chosen light step) */
function scan(pts, f) {
  const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) { const xs = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y + .5 && b[1] > y + .5) || (b[1] <= y + .5 && a[1] > y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - .5); x <= Math.floor(xs[i + 1] - .5); x++) f(x, y); }
}
const face = (s, pts, r, lv) => scan(pts, (x, y) => s.tone(x, y, r, lv));
/* a light step from a surface normal (light from the top left and in front) */
const L = (() => { const v = [-.55, -.7, .5], n = Math.hypot(...v); return v.map(c => c / n); })();
const lit = (nx, ny, nz) => { const d = nx * L[0] + ny * L[1] + nz * L[2]; return d > .8 ? 4 : d > .45 ? 3 : d > .08 ? 2 : 1; };
/* a sparkle: a small plus of white with a pale tip */
const twinkle = (s, x, y, n = 2, c = '#fffbe8') => { s.fix(x, y, WHITE); for (let i = 1; i <= n; i++) { const k = i === n ? c : WHITE; s.fix(x + i, y, k); s.fix(x - i, y, k); s.fix(x, y + i, k); s.fix(x, y - i, k); } };
/* a thick stroke lit like a rod along its top-left side */
function rod(s, x0, y0, x1, y1, w, m, cap) {
  const dx = x1 - x0, dy = y1 - y0, Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln, up = (nx + ny < 0) ? 1 : -1;
  each((x, y) => { const px = x + .5 - x0, py = y + .5 - y0, t = (px * dx + py * dy) / (Ln * Ln); if (t < 0 || t > 1) return; const d = px * nx + py * ny; if (Math.abs(d) > w / 2) return;
    const k = d * up / (w / 2); s.tone(x, y, m, k > .35 ? 3 : k < -.45 ? 1 : 2); }, Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w);
  if (cap) { s.ell(x0, y0, w / 2, w / 2, m); s.ell(x1, y1, w / 2, w / 2, m); }
}
/* points along a polyline every `step` pixels: [x, y, i, dirx, diry] */
function along(pts, step) {
  const out = []; let carry = 0, i = 0;
  for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], Ln = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / Ln, uy = (by - ay) / Ln;
    for (let d = carry; d <= Ln; d += step) out.push([ax + ux * d, ay + uy * d, i++, ux, uy]);
    carry = (step - ((Ln - carry) % step)) % step; }
  return out;
}
/* a chain: open links (a ring of eight round a hole) alternating with links seen edge-on */
function chain(s, pts, m) {
  for (const [x, y, i, ux, uy] of along(pts, 3)) { const X = Math.round(x), Y = Math.round(y);
    if (i % 2 === 0) { for (const [a, b] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) s.tone(X + a, Y + b, m, a + b < 0 ? 4 : a + b > 0 ? 1 : 2); s.erase(X, Y); }
    else for (let k = -1; k <= 1; k++) s.tone(Math.round(x + ux * k), Math.round(y + uy * k), m, k < 0 ? 3 : 2); }
}
/* a twisted cord: two strands, diagonal twist marks */
function cord(s, pts, m, w = 2) {
  for (const [x, y, i, ux, uy] of along(pts, .5)) { const nx = -uy, ny = ux;
    for (let j = 0; j < w; j++) { const X = Math.round(x + nx * (j - (w - 1) / 2)), Y = Math.round(y + ny * (j - (w - 1) / 2)), tw = (Math.floor(i / 2) + j) % 3;
      s.tone(X, Y, m, tw === 0 ? 1 : j === 0 ? 3 : 2); } }
}
/* a faceted stone through a shape: shape(x, y) -> null or { nx, ny, d } with d 0 (centre) .. 1 (girdle); the table in the
   middle, crown facets round it lit by which way they face; o.n facets, o.table its size */
function facets(s, x0, y0, x1, y1, shape, r, o = {}) {
  const n = o.n || 8, tb = o.table ?? .48, off = o.off ?? 0;
  each((x, y) => { const p = shape(x, y); if (!p) return; const { nx, ny, d } = p;
    if (d < tb) { s.tone(x, y, r, (nx + ny) < -tb * .9 ? 4 : (nx + ny) > tb * .9 ? 2 : 3); return; }
    const a = Math.atan2(ny, nx), k = Math.floor((a + Math.PI) / (2 * Math.PI / n) + off), ac = (k + .5 - off) * (2 * Math.PI / n) - Math.PI, b = Math.cos(ac + 3 * Math.PI / 4);
    let lv = b > .55 ? 4 : b > .05 ? 3 : b > -.5 ? 2 : 1; if (k % 2 && lv > 1 && lv < 4) lv--; if (d > .9 && lv > 1) lv = Math.max(1, lv - 1);
    s.tone(x, y, r, lv); }, x0, y0, x1, y1);
}
const ovalShape = (cx, cy, rx, ry) => (x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = Math.hypot(nx, ny); return d <= 1 ? { nx, ny, d } : null; };
/* a pear: round below, drawn to a point at the top */
const pearShape = (cx, cy, rx, ry) => (x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (ny < -1 || ny > 1) return null;
  const wx = ny > 0 ? Math.sqrt(1 - ny * ny) : Math.max(.02, Math.sqrt(Math.max(0, 1 - Math.pow((ny + .15) / 1.15, 2))) * (1 + ny * .55)); if (Math.abs(nx) > wx) return null;
  return { nx, ny: ny * .9 + .1, d: Math.max(Math.abs(nx) / Math.max(wx, .01), Math.abs(ny)) }; };
/* step-cut: concentric bands, lit top and left */
function stepCut(s, cx, cy, rx, ry, r) {
  each((x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (Math.abs(nx) > 1 || Math.abs(ny) > 1 || Math.abs(nx) + Math.abs(ny) > 1.72) return;
    const d = Math.max(Math.abs(nx), Math.abs(ny)), band = d < .5 ? 0 : d < .78 ? 1 : 2, side = Math.abs(nx) > Math.abs(ny) ? (nx < 0 ? 'l' : 'r') : (ny < 0 ? 't' : 'b');
    if (!band) { s.tone(x, y, r, nx + ny < -.35 ? 3 : 2); return; }
    const lv = { t: band === 1 ? 4 : 3, l: 3, r: band === 1 ? 1 : 2, b: band === 1 ? 2 : 1 }[side]; s.tone(x, y, r, lv); }, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1);
}
/* a ring standing up, lit as a torus; the inside of the band shows through the bottom of the hole */
function torus(s, cx, cy, R, Ry, tube, m) {
  each((x, y) => { const px = x + .5 - cx, py = y + .5 - cy, th = Math.atan2(py / Ry, px / R), qx = R * Math.cos(th), qy = Ry * Math.sin(th);
    const dist = Math.hypot(px - qx, py - qy), out = (px / R) ** 2 + (py / Ry) ** 2 > 1 ? 1 : -1, u = out * dist / tube;
    if (Math.abs(u) <= 1) { const nz = Math.sqrt(1 - u * u); s.tone(x, y, m, lit(Math.cos(th) * u, Math.sin(th) * u, nz)); return; }
    if (out < 0 && py > 0 && (px / (R - tube)) ** 2 + ((py - tube * .9) / (Ry - tube)) ** 2 > 1) s.tone(x, y, m, 1); }, cx - R - tube - 1, cy - Ry - tube - 1, cx + R + tube + 1, cy + Ry + tube + 1);
}
/* a disc lit as a shallow dome; o.rim draws a raised rim */
function disc(s, cx, cy, rx, ry, m, o = {}) {
  each((x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = nx * nx + ny * ny; if (d > 1) return;
    if (o.rim && d > (1 - o.rim) ** 2) { s.tone(x, y, m, lit(nx * .8, ny * .8, .6)); return; }
    s.tone(x, y, m, o.rim ? (lit(-nx * .35, -ny * .35, .9) === 4 ? 3 : 2) : lit(nx * .5, ny * .5, .85)); }, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1);
}
/* a bead border: little lit balls round an ellipse */
function beads(s, cx, cy, rx, ry, m, n) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry), c = Math.cos(a), sn = Math.sin(a);
    s.tone(x, y, m, c + sn < -.5 ? 4 : c + sn > .6 ? 1 : 3); s.tone(x + 1, y, m, 2); s.tone(x, y + 1, m, c + sn > 0 ? 1 : 2); s.tone(x + 1, y + 1, m, 1); }
}
/* the bail at the top of a pendant: a small loop */
const bail = (s, x, y, m) => { s.ell(x, y, 3, 3.4, m); s.erase(x, y); s.erase(x, y - 1); s.erase(x, y + 1); };
/* the necklace for a pendant: a chain (or cord) from the top corners down to the bail */
const NECK = [[12, 3], [17, 12], [26, 21], [32, 24]], NECK_R = [[52, 3], [47, 12], [38, 21], [32, 24]];
const necklace = (m, kind = 'chain') => s => { const f = kind === 'chain' ? chain : cord; f(s, NECK, m); f(s, NECK_R, m); };

/* ---------- pendants: amulets and charms ---------- */
/* an amulet: a gold chain, a bail and a set stone; tiers differ in the stone, its cut and the setting round it */
const amulet = (stone, o = {}) => layers(necklace(M(o.chain || GOLD)), s => bail(s, 32, 26, M(o.chain || GOLD)), ...stone);
/* a charm on a leather thong: the stone hangs from a wire wrap knotted to the cord */
const thong = (wire = '#b8a070') => [necklace(rp(LEATHER), 'cord'), s => { const w = M(wire); for (let i = 0; i < 4; i++) { s.tone(30 + i % 2, 24 + i, w, i % 2 ? 2 : 4); s.tone(33 - i % 2, 24 + i, w, i % 2 ? 4 : 2); } s.ell(32, 24.5, 2.6, 2, rp('#6a4a30')); }];
const charm = (stone, wire) => layers(...thong(wire), ...stone);
/* a wire cap over the top of a stone: a few turns of wire */
const wrap = (x, y, w, m) => s => { for (let j = 0; j < 4; j++) for (let i = -w; i <= w; i++) s.tone(x + i, y + j, m, (i + j * 2) % 4 === 0 ? 1 : i < 0 ? 3 : 2); };

/* ---------- rings ---------- */
const ring = (band, top) => layers(s => torus(s, 32, 45, 15, 12.5, 3.6, M(band)), ...top);
/* claw prongs round a stone */
const prongs = (pts, m) => s => pts.forEach(([x, y]) => { s.ell(x, y, 1.6, 1.6, m); });
/* a curved tusk or horn along c(t) (t 0 root .. 1 tip), w(t) wide: lit down the side facing the top left, a highlight
   line along it, growth rings across the root end in o.ring */
function tusk(s, c, w, r, o = {}) {
  const P = []; for (let i = 0; i <= 160; i++) { const t = i / 160, [x, y] = c(t), [x2, y2] = c(Math.min(1, t + .01)), [x1, y1] = c(Math.max(0, t - .01)), dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1; P.push([x, y, t, -dy / l, dx / l]); }
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  each((x, y) => { let best = null, bd = 1e9; for (const p of P) { const d = (x + .5 - p[0]) ** 2 + (y + .5 - p[1]) ** 2; if (d < bd) { bd = d; best = p; } }
    const [px, py, t, nx, ny] = best, W = w(t); if (Math.sqrt(bd) > W) return;
    const side = ((x + .5 - px) * nx + (y + .5 - py) * ny) / W, lightSide = (nx + ny) < 0 ? -1 : 1, u = side * lightSide; /* +1 toward the light */
    let lv = u > .45 ? 4 : u > -.05 ? 3 : u > -.6 ? 2 : 1; if (lv === 4 && W < 2) lv = 3;
    if (o.ring && t < o.ring[0] && Math.round(t * 160) % o.ring[1] === 0) lv = Math.max(1, lv - 1);
    s.tone(x, y, t < (o.root || 0) && o.rootR ? o.rootR : r, lv); }, Math.min(...xs) - 9, Math.min(...ys) - 9, Math.max(...xs) + 9, Math.max(...ys) + 9);
}

const BIG = {
  /* ---- amulets ---- */
  amulet_sapphire: () => amulet([
    s => s.ell(32, 43, 12, 14, M(GOLD)),
    s => beads(s, 32, 43, 11, 13, M('#f2cc5a'), 22),
    s => facets(s, 22, 31, 42, 56, ovalShape(32, 43, 8, 10), rp('#4a7fe0', { gl: .85 }), { n: 10 }),
    flat(s => { twinkle(s, 28, 38, 1); s.fix(36, 49, '#a8c8ff'); s.fix(35, 50, '#a8c8ff'); })]),
  amulet_emerald: () => amulet([
    s => s.poly([[21, 32], [43, 32], [45, 34], [45, 54], [43, 56], [21, 56], [19, 54], [19, 34]], M(GOLD)),
    s => { const g = M('#f0c858'); for (const [x, y] of [[19, 31], [45, 31], [19, 57], [45, 57]]) s.ell(x, y, 2.6, 2.6, g); s.ell(32, 59, 2.4, 2, g); },
    s => stepCut(s, 32, 44, 9.5, 10.5, rp('#3fbf6a', { gl: .8 })),
    flat(s => { for (let i = 0; i < 4; i++) s.fix(26 + i, 38, '#d8ffe4'); s.fix(26, 39, '#d8ffe4'); twinkle(s, 27, 38, 1); for (const x of [24, 40]) for (const y of [33, 55]) s.fix(x, y, '#fff4c0'); })]),
  amulet_ruby: () => amulet([
    s => { const g = M(GOLD), sh = pearShape(32, 43, 12, 15); each((x, y) => { const p = sh(x, y); if (p) s.tone(x, y, g, p.d > .82 ? (p.nx + p.ny < 0 ? 4 : 1) : 2); }, 18, 27, 46, 59); },
    s => facets(s, 20, 30, 44, 57, pearShape(32, 44, 9, 11.5), rp('#c8343e', { gl: .8 }), { n: 8, table: .42 }),
    s => { const g = M('#f0c858'); s.ell(32, 60, 1.8, 1.8, g); s.line(32, 57, 32, 58, g); },
    flat(s => { twinkle(s, 28, 40, 1); s.fix(35, 50, '#ff9aa0'); s.fix(36, 49, '#ff9aa0'); for (const [x, y] of [[21, 44], [43, 44], [24, 53], [40, 53], [32, 30]]) s.fix(x, y, '#fff0b0'); })]),
  amulet_diamond: () => amulet([
    s => { const m = M(SILVER); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2; s.poly([[32 + Math.cos(a - .32) * 9, 43 + Math.sin(a - .32) * 9], [32 + Math.cos(a) * 15, 43 + Math.sin(a) * 15], [32 + Math.cos(a + .32) * 9, 43 + Math.sin(a + .32) * 9]], m); } s.ell(32, 43, 10.5, 10.5, m); },
    s => facets(s, 22, 33, 42, 53, ovalShape(32, 43, 8.4, 8.4), rp('#d6ecf2', { gl: .95, lo: .45 }), { n: 16, table: .4 }),
    flat(s => { twinkle(s, 28, 39, 2); twinkle(s, 48, 30, 2, '#cfefff'); twinkle(s, 15, 50, 1, '#cfefff'); s.fix(36, 47, '#9ad0ff'); s.fix(35, 46, '#ffd8f0'); s.fix(30, 47, '#c8f0ff'); })], { chain: SILVER }),
  amulet_ivory: () => amulet([
    s => s.ell(32, 43, 13, 13, M(GOLD)),
    s => { const g = M('#f2cc5a'); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; s.tone(Math.round(32 + Math.cos(a) * 12), Math.round(43 + Math.sin(a) * 12), g, i % 2 ? 1 : 3); } },
    s => disc(s, 32, 43, 9.6, 9.6, rp('#f6edd3')),
    s => { const iv = rp('#e6d8b0'); /* the carved relief: a crescent moon cradling a star */
      each((x, y) => { if (inE(x, y, 31, 43, 6.5, 6.5) && !inE(x, y, 34, 41.5, 5.5, 5.5)) s.tone(x, y, iv, (x + y) < 72 ? 4 : 2); }, 22, 34, 40, 52);
      for (const [x, y] of [[37, 46], [36, 47], [38, 47], [37, 48], [37, 47]]) s.tone(x, y, iv, 3); },
    flat(s => { twinkle(s, 25, 35, 1); s.fix(22, 46, '#fff0b0'); })]),

  /* ---- charms on leather ---- */
  tusk_charm: () => layers(...thong('#7a5236'),
    s => tusk(s, t => [30 + Math.sin(t * 2.4) * 10 - t * 6, 30 + t * 30], t => 5.4 * (1 - t) ** .8 + .7, rp('#f3e6c5'), { ring: [.35, 9] }),
    s => { const b = rp('#7a5236'); for (let j = 0; j < 5; j++) s.rect(25, 29 + j, 10, 1, b); for (let i = 0; i < 5; i++) s.tone(26 + i * 2, 29 + (i % 2) * 2, b, 3); },
    flat(s => { s.fix(28, 36, WHITE); s.fix(29, 36, '#fffbe8'); s.fix(28, 37, '#fffbe8'); for (const [x, y] of [[33, 44], [34, 45]]) s.fix(x, y, '#c8b088'); })),
  flint_charm: () => charm([
    s => s.poly([[32, 28], [42, 36], [44, 46], [38, 57], [31, 60], [24, 54], [21, 43], [24, 34]], rp('#88857c')),
    s => { const f = rp('#88857c'); s.poly([[32, 28], [42, 36], [44, 46], [38, 57], [31, 60], [24, 54], [21, 43], [24, 34]], f); each((x, y) => { const p = s.at(x, y); if (!p) return; const d = Math.hypot(x - 36, y - 52); s.tone(x, y, f, (Math.floor(d / 3) % 2) ? (x + y < 76 ? 3 : 2) : (x + y < 70 ? 2 : 1)); }, 20, 28, 45, 60); },
    s => s.poly([[24, 34], [32, 28], [30, 33], [25, 40], [22, 42]], rp('#d8ccb0')),
    wrap(32, 26, 4, M('#b8a070')),
    flat(s => { s.fix(26, 45, '#d8d4cc'); s.fix(27, 44, WHITE); s.fix(39, 39, '#c8c4b8'); dots(s, [[34, 56], [29, 52]], '#4a4844'); })], '#b8a070'),
  quartz_charm: () => charm([
    s => { const q = rp('#e8eaf0', { lo: .45 }); /* a hexagonal point: three faces and the tip */
      face(s, [[24, 36], [29, 33], [29, 55], [24, 52]], q, 3); face(s, [[29, 33], [36, 33], [36, 58], [29, 55]], q, 2); face(s, [[36, 33], [41, 36], [41, 52], [36, 58]], q, 1);
      face(s, [[24, 36], [29, 33], [32.5, 24]], q, 4); face(s, [[29, 33], [36, 33], [32.5, 24]], q, 3); face(s, [[36, 33], [41, 36], [32.5, 24]], q, 2); },
    wrap(32, 26, 3, M('#c8c8d0')),
    flat(s => { for (let y = 36; y < 52; y++) s.fix(26, y, y % 6 < 3 ? WHITE : '#f4f6ff'); for (let y = 38; y < 50; y += 3) s.fix(33, y, WHITE); twinkle(s, 45, 40, 1, '#e0e8ff'); s.fix(38, 44, '#b8bccc'); s.fix(38, 45, '#b8bccc'); })], '#c8c8d0'),
  amber_charm: () => charm([
    s => s.ell(32, 44, 11, 13, rp('#f0a030', { gl: .75 })),
    flat(s => { /* a gnat caught in the amber */ dots(s, [[34, 47, '#5a3418'], [35, 47, '#5a3418'], [36, 46, '#6a4020'], [33, 46, '#8a5a30'], [35, 48, '#4a2a14'], [37, 48, '#4a2a14'], [34, 45, '#c8a070'], [36, 45, '#c8a070']]);
      for (const [x, y] of [[27, 51], [28, 52], [38, 54], [26, 46]]) s.fix(x, y, '#ffcf6a'); twinkle(s, 27, 37, 1, '#fff0c0'); s.fix(28, 39, '#ffe8a0'); }),
    wrap(32, 28, 4, M('#c8a050'))], '#c8a050'),
  jet_charm: () => charm([
    s => s.ell(32, 45, 9, 13, rp('#1a1a24', { hi: .45, gl: .8 })),
    flat(s => { for (let i = 0; i < 7; i++) s.fix(27 + Math.round(i * .2), 38 + i, '#8a8aa0'); s.fix(27, 37, WHITE); s.fix(28, 37, '#e8e8f8'); s.fix(36, 53, '#4a4a60'); s.fix(37, 52, '#4a4a60'); }),
    s => { const m = M('#a8a8b0'); s.rect(27, 31, 11, 2, m); },
    wrap(32, 28, 3, M('#a8a8b0'))], '#a8a8b0'),
  jade_charm: () => charm([
    s => { const j = rp('#5ab87a', { gl: .7 }); disc(s, 32, 45, 13, 13, j); each((x, y) => { if (inE(x, y, 32, 45, 4, 4)) s.erase(x, y); }, 27, 40, 37, 50); },
    s => { const j = rp('#448264'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s.tone(Math.round(32 + Math.cos(a) * 8.5), Math.round(45 + Math.sin(a) * 8.5), j, 2); } },
    flat(s => { s.fix(24, 38, '#d8ffe0'); s.fix(25, 37, '#d8ffe0'); s.fix(26, 37, '#b8f0c8'); for (const [x, y] of [[38, 52], [40, 49], [28, 54]]) s.fix(x, y, '#3a7058'); }),
    s => s.rect(31, 27, 2, 8, rp(LEATHER))], LEATHER),
  bloodstone_charm: () => charm([
    s => { const b = rp('#3a7a4a', { gl: .7 }); s.poly([[24, 33], [40, 33], [43, 36], [43, 54], [40, 57], [24, 57], [21, 54], [21, 36]], b); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, b, lit((x - 32) / 14, (y - 45) / 14, .8)); }, 21, 33, 43, 57); },
    flat(s => { for (const [x, y, n] of [[27, 40, 3], [36, 38, 2], [30, 49, 3], [39, 50, 2], [25, 52, 1], [34, 44, 1], [38, 43, 1]]) { s.fix(x, y, '#c8302a'); if (n > 1) { s.fix(x + 1, y, '#a82420'); s.fix(x, y + 1, '#d84a3a'); } if (n > 2) s.fix(x + 1, y + 1, '#8a1a18'); }
      twinkle(s, 25, 36, 1, '#c8f0d0'); }),
    wrap(32, 28, 5, M('#b8a070'))]),
  moonstone_charm: () => charm([
    s => { const m = rp('#e6e8f0', { lo: .4 }); each((x, y) => { if (inE(x, y, 32, 45, 13, 13) && !inE(x, y, 39, 40, 10, 11)) s.tone(x, y, m, lit((x - 32) / 14, (y - 45) / 14, .75)); }, 18, 31, 46, 59); },
    flat(s => { for (const [x, y] of [[24, 46], [25, 48], [26, 50], [23, 44], [28, 53]]) s.fix(x, y, '#9ac0ff'); s.fix(25, 47, '#b8d4ff'); s.fix(22, 40, WHITE); s.fix(23, 39, WHITE); twinkle(s, 44, 30, 1, '#d8e4ff'); s.fix(41, 54, '#c8d0f0'); }),
    wrap(28, 30, 3, M('#c8c8d0'))], '#c8c8d0'),
  bogiron_charm: () => charm([
    s => { const b = rp('#a85a24'); for (const [x, y, rx, ry] of [[32, 46, 11, 10], [26, 52, 6, 5], [38, 39, 6, 5], [37, 53, 6, 5]]) s.ell(x, y, rx, ry, b); },
    flat(s => { for (const [x, y] of [[30, 44], [35, 49], [27, 50], [40, 41], [33, 54], [24, 47]]) { s.fix(x, y, '#5a2a14'); s.fix(x + 1, y + 1, '#c87a40'); } for (const [x, y] of [[33, 40], [28, 47], [38, 50]]) s.fix(x, y, '#d89050'); }),
    s => { const w = M('#9a9aa4'); for (let i = 0; i < 3; i++) for (let x = 21; x <= 43; x++) { const y = Math.round(42 + i * 4 + (x - 32) * .25), p = (x + i) % 5; if (p < 3) s.tone(x, y, w, p === 0 ? 4 : 2); } },
    wrap(32, 30, 3, M('#9a9aa4'))], '#9a9aa4'),
  obsidian_charm: () => charm([
    s => { const o = rp('#241c34', { hi: .5, gl: .8 }); face(s, [[32, 31], [42, 44], [32, 61], [22, 44]], o, 2); face(s, [[32, 31], [32, 61], [22, 44]], o, 3); face(s, [[32, 31], [27, 41], [22, 44]], o, 4); face(s, [[32, 61], [42, 44], [36, 50]], o, 1); },
    flat(s => { for (let i = 0; i < 9; i++) s.fix(29 - Math.round(i * .3), 36 + i, '#b8a0e8'); s.fix(30, 35, WHITE); for (const [x, y] of [[35, 46], [36, 47], [34, 52]]) s.fix(x, y, '#6a5a9a'); }),
    wrap(32, 28, 3, M('#a8a8b0'))], '#a8a8b0'),
  skyglass_charm: () => charm([
    s => facets(s, 20, 28, 44, 60, pearShape(32, 45, 10, 14), rp('#b8e4f0', { gl: .95, lo: .42 }), { n: 8, table: .4 }),
    flat(s => { twinkle(s, 28, 40, 2, '#e0f8ff'); twinkle(s, 45, 33, 1, '#e0f8ff'); for (const [x, y] of [[36, 53], [37, 52], [30, 55]]) s.fix(x, y, '#78b0d8'); }),
    wrap(32, 27, 2, M('#c8d0d8'))], '#c8d0d8'),
  nullite_charm: () => charm([
    s => s.ell(32, 45, 12, 12, rp('#4a2a7a', { gl: .7 })),
    s => s.ell(33, 46, 5, 5, rp('#120a20'), { flat: true }),
    flat(s => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .3, r = 6.4 + (i % 3) * .8; s.fix(Math.round(33 + Math.cos(a) * r), Math.round(46 + Math.sin(a) * r), i % 2 ? '#b88ae8' : '#8b72c6'); }
      s.fix(26, 38, '#e8d8ff'); s.fix(27, 38, '#e8d8ff'); s.fix(26, 39, '#c8b0f0'); s.fix(33, 46, '#3a1a5a'); s.fix(34, 45, '#c08aff'); }),
    wrap(32, 30, 4, M('#9a90b0'))], '#9a90b0'),
  silver_charm: () => charm([
    s => disc(s, 32, 45, 12, 12, M('#d8dae4'), { rim: .18 }),
    s => { const m = M('#b8bccc'); /* a compass rose struck into the face */ s.poly([[32, 36], [34, 45], [32, 54], [30, 45]], m); s.poly([[23, 45], [32, 43], [41, 45], [32, 47]], m); },
    flat(s => { s.fix(32, 37, '#fffef8'); s.fix(32, 38, '#fffef8'); s.fix(24, 45, '#fffef8'); s.fix(32, 45, '#e0b050'); for (const [x, y] of [[26, 39], [38, 39], [26, 51], [38, 51]]) s.fix(x, y, '#8a8ea0'); twinkle(s, 25, 36, 1); }),
    s => { const m = M('#d8dae4'); s.ell(32, 31, 2.4, 2.4, m); s.erase(32, 31); }], '#c8c8d0'),

  /* ---- named pendants ---- */
  watch_lamp: () => layers(necklace(M(GOLD)), s => bail(s, 32, 26, M(GOLD)),
    s => { const b = M('#d8a840'); s.poly([[25, 31], [39, 31], [37, 28], [27, 28]], b); s.rect(24, 31, 16, 3, b); s.rect(24, 52, 16, 4, b); s.poly([[26, 56], [38, 56], [35, 59], [29, 59]], b); for (const x of [24, 31, 39]) s.rect(x, 34, 2, 18, b); },
    s => { const g = rp('#f4c86c', { gl: .95 }); s.rect(26, 34, 5, 18, g); s.rect(33, 34, 6, 18, g); },
    flat(s => { for (let y = 36; y < 50; y++) { s.fix(28, y, '#fff6c8'); s.fix(35, y, y > 40 && y < 47 ? '#fffbe8' : '#ffe8a0'); } s.fix(35, 43, WHITE); s.fix(35, 44, WHITE);
      for (const [x, y] of [[20, 40], [44, 38], [21, 49], [44, 48], [18, 44], [46, 43]]) s.fix(x, y, '#ffe08a'); s.fix(26, 29, '#fff4c0'); })),
  frostmaw_pendant: () => layers(necklace(M(SILVER)), s => bail(s, 32, 26, M(SILVER)),
    s => s.ell(32, 32, 6, 3.4, M('#d8dce4')),
    s => { const ice = rp('#bfe6ff', { gl: .95, lo: .4 }); face(s, [[26, 33], [32, 33], [33, 61]], ice, 3); face(s, [[32, 33], [38, 33], [33, 61]], ice, 1); face(s, [[29, 33], [32, 33], [33, 50]], ice, 4); },
    s => { const ice = rp('#d8f0ff'); for (const [x, y, h] of [[23, 34, 9], [41, 34, 9], [20, 33, 5], [44, 33, 5]]) face(s, [[x - 2, y], [x + 2, y], [x, y + h]], ice, x < 32 ? 3 : 2); },
    s => s.rect(19, 31, 27, 3, M('#d8dce4')),
    flat(s => { twinkle(s, 30, 38, 1); s.fix(31, 44, WHITE); s.fix(32, 52, '#e0f4ff'); twinkle(s, 46, 45, 1, '#d8f0ff'); twinkle(s, 16, 50, 1, '#d8f0ff'); for (const x of [22, 28, 36, 42]) s.fix(x, 32, '#f4f8ff'); })),
  /* an open torc of twisted bronze, the ends two snarling beast heads facing each other across the gap, red-eyed */
  berserkers_torc: () => layers(
    s => { const g = M('#c8803a'); for (let i = 0; i <= 64; i++) { const t = Math.PI * (.72 + i / 64 * 1.56), w = 3.6 - Math.abs(i / 64 - .5) * 1.6; s.ell(32 + Math.cos(t) * 21, 37 - Math.sin(t) * 20, w, w, g); } },
    s => { const g = M('#e3b76d'); for (let i = 2; i <= 62; i += 3) { const t = Math.PI * (.72 + i / 64 * 1.56), x = Math.round(32 + Math.cos(t) * 21), y = Math.round(37 - Math.sin(t) * 20); s.tone(x - 1, y - 1, g, 4); s.tone(x, y, g, 3); s.tone(x + 1, y + 1, g, 1); } },
    ...[[1, 17, 19], [-1, 47, 19]].map(([sd, x, y]) => s => { const h = M('#d8a04a'); s.ell(x, y, 6, 5.4, h); s.poly([[x + 2 * sd, y - 3], [x + 10 * sd, y + 1], [x + 9 * sd, y + 4], [x + 2 * sd, y + 4]], h); s.poly([[x - 3 * sd, y - 3], [x - 5 * sd, y - 10], [x + 1 * sd, y - 4]], h); }),
    flat(s => { for (const [sd, x, y] of [[1, 17, 19], [-1, 47, 19]]) { s.fix(x + 2 * sd, y - 1, '#ff3a2a'); s.fix(x + 3 * sd, y - 1, '#c81a14'); s.fix(x + 2 * sd, y - 2, '#ff9a7a');
        s.fix(x + 9 * sd, y + 1, '#3a2010'); for (let k = 0; k < 4; k++) s.fix(x + (3 + k * 2) * sd, y + 3, '#fff2c8'); s.fix(x + 6 * sd, y + 2, '#6a3a18'); s.fix(x - 4 * sd, y - 6, '#6a3a18'); }
      s.fix(12, 30, '#fff2c8'); s.fix(12, 31, '#fff2c8'); s.fix(13, 29, '#fff2c8'); })),
  abbots_censer: () => layers(
    s => { const c = M('#a8a090'); chain(s, [[32, 2], [32, 12]], c); chain(s, [[14, 4], [22, 26]], c); chain(s, [[50, 4], [42, 26]], c); chain(s, [[32, 12], [32, 18]], c); },
    s => { const m = M('#8ab8a0'); s.ell(32, 22, 7, 3, m); s.poly([[25, 22], [39, 22], [36, 15], [28, 15]], m); s.ell(32, 14, 3, 2, m); },
    s => { const m = M('#8ab8a0'); each((x, y) => { if (y + .5 >= 27 && inE(x, y, 32, 27, 13, 12)) s.tone(x, y, m, sphere((x + .5 - 32) / 13, (y + .5 - 27) / 12 - .2)); }, 18, 26, 46, 40); s.rect(19, 25, 27, 3, m); s.ell(32, 40, 5, 2, m); },
    flat(s => { for (const x of [23, 28, 33, 38]) { s.fix(x, 31, '#2e3a36'); s.fix(x + 1, 31, '#2e3a36'); s.fix(x, 32, '#ff9a3a'); } for (const x of [26, 31, 36]) { s.fix(x, 35, '#2e3a36'); s.fix(x, 34, '#2e3a36'); }
      for (let x = 20; x <= 44; x += 2) s.fix(x, 25, '#c8e8d0'); s.fix(23, 29, '#e8f8f0'); s.fix(24, 28, '#e8f8f0'); }),
    flat(s => { /* the smoke goes down, not up */ for (const [x0, n, ph] of [[26, 18, 0], [32, 20, 2], [38, 16, 4]]) for (let i = 0; i < n; i++) { if (i % 6 === 5) continue; const x = x0 + Math.round(Math.sin((i + ph) / 2.4) * 2), y = 43 + i; if (y > 63) break; s.fix(x, y, i < n * .4 ? '#e0e0e8' : i < n * .75 ? '#b8b8c8' : '#9090a8'); if (i % 3 === 0) s.fix(x + 1, y, '#c8c8d4'); } })),
  storm_feather: () => layers(
    s => { const f = rp('#bfe8ff', { gl: .85 }); for (let i = 0; i <= 40; i++) { const t = i / 40, x = 14 + t * 34, y = 54 - t * 44 - Math.sin(t * Math.PI) * 4, w = 7.5 * Math.sin(Math.min(1, t * 1.2 + .1) * Math.PI) ** .7 + .5;
        s.ell(x - 1.5, y - 1.5, w * .75, w * .75, f, { flat: true }); } each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, f, ((x * 2 + y) % 5 === 0) ? 1 : (x - y < -24 ? 3 : 2)); }); },
    s => rod(s, 9, 60, 49, 9, 2, rp('#e8eef4')),
    s => s.rect(12, 54, 5, 3, M('#d8dce4')),
    flat(s => { for (const [x, y] of [[54, 8], [52, 10], [53, 11], [51, 13], [50, 15], [52, 14], [50, 17]]) s.fix(x, y, '#fff6a0'); s.fix(53, 10, WHITE); s.fix(51, 14, WHITE);
      for (let i = 0; i < 8; i++) s.fix(22 + i * 3, 40 - i * 3 - (i % 2), WHITE); twinkle(s, 10, 30, 1, '#bfe8ff'); twinkle(s, 46, 40, 1, '#fff6a0'); })),

  /* ---- rings: gold bands, the stone and its setting differ ---- */
  ring_sapphire: () => ring(GOLD, [prongs([[24, 24], [40, 24], [24, 34], [40, 34]], M('#f0c858')),
    s => facets(s, 22, 21, 42, 37, ovalShape(32, 29, 9, 6.6), rp('#4a7fe0', { gl: .85 }), { n: 10 }),
    flat(s => { twinkle(s, 28, 26, 1); s.fix(37, 32, '#a8c8ff'); })]),
  ring_emerald: () => ring(GOLD, [s => s.poly([[23, 21], [41, 21], [43, 23], [43, 35], [41, 37], [23, 37], [21, 35], [21, 23]], M(GOLD)),
    s => stepCut(s, 32, 29, 8, 6, rp('#3fbf6a', { gl: .8 })),
    flat(s => { twinkle(s, 27, 25, 1); for (const [x, y] of [[21, 22], [42, 22], [21, 36], [42, 36]]) s.fix(x, y, '#fff4c0'); })]),
  ring_ruby: () => ring(GOLD, [s => beads(s, 32, 28, 10, 9, M('#f0c858'), 18),
    s => facets(s, 22, 19, 42, 38, ovalShape(32, 28, 7.6, 7.2), rp('#c8343e', { gl: .8 }), { n: 8 }),
    flat(s => { twinkle(s, 29, 25, 1); s.fix(35, 31, '#ff9aa0'); })]),
  ring_diamond: () => ring(SILVER, [s => s.poly([[27, 38], [37, 38], [40, 28], [24, 28]], M(SILVER)),
    prongs([[22, 24], [42, 24], [27, 18], [37, 18], [32, 16]], M('#e0e4ee')),
    s => facets(s, 22, 16, 42, 30, ovalShape(32, 24, 9, 7), rp('#d6ecf2', { gl: .95, lo: .45 }), { n: 16, table: .38 }),
    flat(s => { twinkle(s, 28, 21, 2); twinkle(s, 47, 14, 2, '#cfefff'); twinkle(s, 14, 26, 1, '#cfefff'); s.fix(36, 27, '#9ad0ff'); s.fix(34, 27, '#ffd8f0'); })]),
  ring_ivory: () => ring(GOLD, [s => s.ell(32, 29, 11, 8.5, M(GOLD)),
    s => disc(s, 32, 28, 9, 6.8, rp('#f4ecd6')),
    flat(s => { /* scrimshaw: a little ship inked into the ivory */ for (let x = 27; x <= 37; x++) s.fix(x, 31, '#6a5a4a'); for (let x = 28; x <= 36; x++) s.fix(x, 32, '#8a7a68'); s.line(32, 24, 32, 30, null, '#6a5a4a'); s.line(33, 25, 36, 29, null, '#8a7a68'); s.line(31, 25, 28, 29, null, '#8a7a68'); s.fix(27, 24, WHITE); s.fix(28, 24, '#fffbe8'); })]),
  smugglers_knot: () => layers(
    s => cord(s, [[32, 30], [26, 18], [32, 8], [38, 18], [32, 30]], rp('#b89a5a'), 4),
    s => { const r = rp('#a8884a'); cord(s, [[24, 52], [16, 58], [8, 58]], r, 4); cord(s, [[40, 52], [46, 60], [54, 60]], r, 4); },
    s => { const r = rp('#c6ac70'); s.ell(32, 42, 13, 13, r); /* the monkey's fist: turns each way */
      each((x, y) => { const p = s.at(x, y); if (!p) return; const nx = (x + .5 - 32) / 13, ny = (y + .5 - 42) / 13, b = Math.floor((nx + 1) * 4.5), vert = Math.abs(nx) < .5 && Math.abs(ny) > .3, base = sphere(nx, ny);
        s.tone(x, y, r, Math.max(1, Math.min(4, base - ((vert ? (x % 3 === 0) : (y % 3 === 0)) ? 1 : 0)))); if (vert && b % 2 === 0 && x % 3 === 1) s.tone(x, y, r, Math.max(1, base - 1)); }, 18, 28, 46, 56); },
    flat(s => { for (const [x, y] of [[26, 35], [27, 34]]) s.fix(x, y, '#f0e0b0'); for (const [x, y] of [[6, 58], [56, 60]]) { s.fix(x, y, '#e8d8a8'); s.fix(x, y + 1, '#e8d8a8'); } })),
  /* ---- the Wanted board's region rewards (js/wanted_pieces.js) ---- */
  /* Willowbrook's tally ring: a plain brass band with a flat top, five tally marks cut into it, the fifth struck through */
  tally_ring: () => ring('#b8923a', [
    s => { const b = M('#b8923a'); face(s, [[19, 15], [45, 15], [47, 17], [47, 31], [45, 33], [19, 33], [17, 31], [17, 17]], b, 2);
      face(s, [[19, 15], [45, 15], [47, 17], [17, 17]], b, 4); face(s, [[17, 17], [19, 17], [19, 31], [17, 31]], b, 3); face(s, [[45, 17], [47, 17], [47, 31], [45, 31]], b, 1); face(s, [[17, 31], [47, 31], [45, 33], [19, 33]], b, 1); },
    flat(s => { for (const x of [23, 28, 33, 38]) for (let y = 19; y <= 29; y++) { s.fix(x, y, '#4a3410'); s.fix(x + 1, y, '#7a5a20'); s.fix(x - 1, y, '#e8c870'); }
      for (let i = 0; i <= 26; i++) { const x = 20 + i, y = Math.round(29 - i * .4); s.fix(x, y, '#3a280c'); s.fix(x, y + 1, '#6a4a18'); s.fix(x, y - 1, '#f4d888'); }
      twinkle(s, 21, 17, 1); s.fix(44, 18, '#fff4c0'); })]),
  /* the Hollow's last warrant: a rolled parchment in a small engraved silver tube case on a fine chain, the scroll's
     end pushed out of the case and sealed with red wax on a ribbon */
  last_warrant: () => amulet([
    s => { const sv = M(SILVER); s.rect(30, 27, 5, 5, sv); },
    s => { const sv = M(SILVER); each((x, y) => { const ny = (y + .5 - 37) / 6.2; if (Math.abs(ny) > 1) return; const cap = x <= 17 || x >= 40 || (x >= 26 && x <= 27); if (!cap && Math.abs(ny) > .86) return;
        s.tone(x, y, sv, ny < -.55 ? 4 : ny < -.1 ? 3 : ny < .5 ? 2 : 1); }, 14, 30, 43, 44); },
    s => { const p = rp('#efe2c0'); each((x, y) => { const ny = (y + .5 - 37.5) / 4.6; if (Math.abs(ny) > 1) return; s.tone(x, y, p, ny < -.4 ? 4 : ny < .3 ? 3 : 2); }, 44, 32, 50, 43); s.ell(51, 37.5, 2.2, 4.6, p); },
    s => { const r = rp('#a82820'); s.poly([[47, 41], [49, 41], [50, 52], [48, 51]], r); s.poly([[49, 41], [51, 41], [54, 50], [52, 51]], r); },
    s => s.ell(50, 48, 4.6, 4.4, rp('#c8302a', { gl: .7 })),
    flat(s => { for (let x = 19; x <= 38; x++) if (x < 26 || x > 27) { if ((x + 1) % 4 < 2) s.fix(x, 35, '#7a7a8c'); if ((x + 3) % 4 < 2) s.fix(x, 39, '#7a7a8c'); }
      dots(s, [[51, 36], [52, 37], [51, 38], [50, 37], [52, 35]], '#a8946a');
      for (const [i, j] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [0, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) s.fix(50 + i, 48 + j, (i + j) % 2 ? '#7a1a14' : '#c8302a'); s.fix(48, 46, '#ff9a8a'); s.fix(47, 47, '#ff9a8a');
      twinkle(s, 18, 33, 1); s.fix(41, 33, WHITE); })], { chain: SILVER }),
  star_shard: () => layers(
    s => { const c = rp('#bfe8ff', { gl: .95, lo: .4 }); face(s, [[30, 6], [38, 20], [40, 50], [33, 60], [26, 50], [24, 22]], c, 2); face(s, [[30, 6], [24, 22], [26, 50], [30, 44]], c, 3); face(s, [[30, 6], [33, 18], [30, 44], [27, 22]], c, 4); face(s, [[38, 20], [40, 50], [33, 60], [36, 42]], c, 1); },
    s => { const c = rp('#d9ece9', { gl: .95 }); face(s, [[44, 36], [50, 42], [46, 56], [41, 50]], c, 2); face(s, [[44, 36], [41, 50], [43, 48]], c, 3); face(s, [[16, 44], [21, 48], [20, 58], [14, 54]], c, 3); },
    flat(s => { twinkle(s, 28, 16, 2); twinkle(s, 52, 22, 2, '#bfe8ff'); twinkle(s, 12, 32, 2, '#bfe8ff'); twinkle(s, 54, 52, 1); for (let y = 24; y < 42; y += 2) s.fix(28, y, WHITE); s.fix(33, 54, '#a8c8ff'); })),
  star_heart: () => layers(
    flat(s => { for (let r = 25; r >= 20; r--) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; if ((i + r) % 4 === 0) s.fix(Math.round(32 + Math.cos(a) * r), Math.round(35 + Math.sin(a) * r), r > 22 ? '#6a5a9a' : '#9e94bb'); } }),
    s => { const c = rp('#e2d4ff', { gl: .95 }), pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([32 + Math.cos(a) * r, 36 + Math.sin(a) * r]); } s.poly(pts, c);
      each((x, y) => { const p = s.at(x, y); if (!p) return; const nx = x + .5 - 32, ny = y + .5 - 36, a = Math.atan2(ny, nx) + Math.PI / 2, k = Math.round(a / (Math.PI / 5)), side = ((a - k * Math.PI / 5) > 0) ? 1 : 0, ac = k * Math.PI / 5 - Math.PI / 2, b = Math.cos(ac + 3 * Math.PI / 4);
        s.tone(x, y, c, Math.max(1, Math.min(4, (b > .3 ? 3 : b > -.4 ? 2 : 1) + (side ? 0 : 1)))); }, 8, 12, 56, 60); },
    s => { const h = rp('#ff8ad0', { gl: .9 }); s.ell(29, 34, 4, 4, h); s.ell(35, 34, 4, 4, h); s.poly([[25, 35], [39, 35], [32, 43]], h); },
    flat(s => { s.fix(28, 32, WHITE); s.fix(27, 33, '#ffe0f4'); s.fix(28, 33, '#ffe0f4'); twinkle(s, 25, 22, 1); twinkle(s, 50, 17, 2, '#e2d4ff'); twinkle(s, 12, 52, 1, '#e2d4ff'); })),

  /* ---- relics and trinkets ---- */
  weathered_map: () => layers(
    s => { const p = rp('#d8c08a'); s.poly([[10, 18], [22, 15], [32, 18], [42, 15], [54, 18], [54, 52], [42, 55], [32, 52], [22, 55], [10, 52]], p);
      each((x, y) => { if (!s.at(x, y)) return; const seg = x < 22 ? 0 : x < 32 ? 1 : x < 42 ? 2 : 3; s.tone(x, y, p, seg % 2 ? 2 : 3); if ((x * 7 + y * 11) % 29 === 0) s.tone(x, y, p, 1); }, 10, 15, 54, 55); },
    s => { const r = rp('#b89a5a'); for (const [x0, sd] of [[7, -1], [54, 1]]) { for (let y = 16; y <= 54; y++) for (let i = 0; i < 4; i++) s.tone(x0 + i, y, r, i === 0 ? (sd < 0 ? 3 : 1) : i === 3 ? (sd < 0 ? 1 : 3) : 2); s.ell(x0 + 1.5, 15, 2.6, 2, r); s.ell(x0 + 1.5, 55, 2.6, 2, r); } },
    flat(s => { /* a river, hills, a dotted route to the cross */ for (let i = 0; i < 26; i++) s.fix(14 + i, Math.round(24 + Math.sin(i / 3) * 3 + i * .5), '#4a7ab0');
      for (const [x, y] of [[16, 44], [24, 40], [38, 26], [46, 24]]) { s.fix(x, y - 2, '#5a8a4a'); s.fix(x - 1, y - 1, '#5a8a4a'); s.fix(x + 1, y - 1, '#3a6a3a'); s.fix(x - 2, y, '#5a8a4a'); s.fix(x + 2, y, '#3a6a3a'); }
      for (let i = 0; i < 9; i++) s.fix(16 + i * 3, Math.round(50 - i * 1.8 - Math.sin(i) * 1.5), '#7a3a2a'); for (const [a, b] of [[-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2], [-2, 2], [-1, 1], [1, -1], [2, -2]]) s.fix(45 + a, 34 + b, '#c8302a');
      for (let y = 18; y < 52; y += 3) { s.fix(22, y, '#a88a58'); s.fix(42, y + 1, '#a88a58'); } s.fix(50, 46, '#7a5a3a'); s.fix(50, 44, '#7a5a3a'); s.fix(49, 45, '#7a5a3a'); s.fix(51, 45, '#7a5a3a'); s.fix(50, 43, '#c8302a'); })),
  rusted_lantern: () => layers(
    s => { const m = rp('#6e4e39'); s.ell(32, 7, 4, 4, m); for (const [x, y] of [[32, 7], [32, 6], [32, 8], [31, 7], [33, 7]]) s.erase(x, y); },
    s => { const m = rp('#7a5236'); s.poly([[22, 18], [42, 18], [38, 11], [26, 11]], m); s.rect(20, 18, 24, 4, m); s.rect(20, 50, 24, 5, m); s.poly([[22, 55], [42, 55], [40, 59], [24, 59]], m); for (const x of [20, 30, 33, 42]) s.rect(x, 22, 2, 28, m); },
    s => { const g = rp('#ffd472', { gl: .95 }); s.rect(22, 22, 8, 28, g); s.rect(35, 22, 7, 28, g); },
    flat(s => { for (let y = 26; y < 46; y++) s.fix(25, y, y > 30 && y < 42 ? '#fff6d0' : '#ffe8a0'); for (const [x, y] of [[25, 34], [26, 34], [25, 35], [38, 35]]) s.fix(x, y, WHITE);
      /* rust */ for (const [x, y] of [[21, 19], [24, 20], [35, 21], [41, 19], [21, 51], [27, 52], [38, 53], [31, 13], [20, 30], [43, 40], [31, 36], [34, 44], [29, 57], [36, 57], [23, 46]]) { s.fix(x, y, '#c8682a'); s.fix(x + 1, y, '#9a4a1e'); }
      for (const [x, y] of [[16, 30], [48, 32], [15, 40], [49, 42]]) s.fix(x, y, '#ffd472'); })),
  millers_bell: () => layers(
    s => { const w = rp('#7a5236'); s.rect(18, 6, 28, 5, w); s.rect(30, 11, 4, 5, w); },
    s => { const b = M('#d8b050'); each((x, y) => { const t = (y + .5 - 14) / 40; if (t < 0 || t > 1) return; const hw = 7 + 6 * t + (t > .72 ? (t - .72) * 23 : 0) + (t > .85 ? 4 : 0), X = x + .5 - 32; if (Math.abs(X) > hw) return;
        const nx = X / hw; s.tone(x, y, b, nx < -.6 ? 3 : nx < -.3 ? 4 : nx < .05 ? 3 : nx > .65 ? 1 : 2); }, 10, 14, 54, 54); s.ell(32, 15, 7.5, 3, b); },
    s => { const b = M('#c8a040'); for (let x = 12; x <= 52; x++) { s.tone(x, 51, b, x < 26 ? 4 : x < 40 ? 3 : 1); s.tone(x, 52, b, 2); s.tone(x, 53, b, 1); } for (let x = 19; x <= 45; x++) s.tone(x, 26, b, x < 30 ? 3 : 1); },
    s => { const c = rp('#7a5a2a'); s.ell(32, 58, 3.6, 3.6, c); s.rect(31, 53, 2, 3, c); },
    flat(s => { for (let y = 18; y < 48; y += 2) s.fix(24 - Math.round((y - 18) * .2), y, '#fff6d0'); twinkle(s, 25, 20, 1); for (const x of [22, 28, 34, 40]) s.fix(x, 38, '#8a6a2a'); s.fix(31, 38, '#8a6a2a'); for (const [x, y] of [[6, 42], [8, 46], [56, 42], [58, 46]]) s.fix(x, y, '#e8d8a0'); })),
  lamplighter_lens: () => layers(
    s => rod(s, 42, 42, 58, 58, 5, rp('#7a5236'), true),
    s => s.ell(42.5, 42.5, 4, 4, M(GOLD)),
    s => s.ell(27, 27, 19, 19, M(GOLD)),
    s => { const g = rp('#ffe08a', { gl: .95 }); each((x, y) => { if (inE(x, y, 27, 27, 15, 15)) { const nx = (x + .5 - 27) / 15, ny = (y + .5 - 27) / 15; s.tone(x, y, g, nx + ny < -.7 ? 4 : nx + ny < .1 ? 3 : 2); } }, 10, 10, 44, 44); },
    flat(s => { for (let i = 0; i < 8; i++) { s.fix(16 + i, 22 - i, WHITE); s.fix(17 + i, 22 - i, '#fffbe8'); } s.fix(18, 26, WHITE); s.fix(19, 25, WHITE); s.fix(34, 35, '#fff6c0'); s.fix(35, 34, '#fff6c0');
      for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; if (a % 3) s.fix(Math.round(27 + Math.cos(t) * 17), Math.round(27 + Math.sin(t) * 17), a < 12 ? '#c89a30' : '#fff0b0'); }
      for (const [x, y] of [[49, 49], [52, 52], [55, 55]]) s.fix(x, y, '#5a3a24'); })),

  /* ---- fieldwork and capture kit ---- */
  string: () => layers(
    s => { const c = rp('#b89e7f'); for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([32 + Math.cos(a) * (16 - k * 2.2), 36 + Math.sin(a) * (12 - k * 1.6) + k * .6]); } cord(s, pts, c, 3); } },
    s => { const c = rp('#d7b789'); cord(s, [[46, 40], [52, 48], [56, 56]], c, 3); cord(s, [[44, 44], [44, 52], [40, 58]], c, 3); s.ell(46, 42, 3.4, 3, c); },
    flat(s => { for (const [x, y] of [[22, 27], [23, 26], [25, 25]]) s.fix(x, y, '#f0dcb4'); for (const [x, y] of [[56, 56], [40, 58]]) s.fix(x, y, '#e7cea1'); })),
  wooden_trap: () => layers(
    s => { const w = rp('#a8784a'); face(s, [[12, 26], [44, 26], [52, 18], [20, 18]], w, 3); face(s, [[44, 26], [52, 18], [52, 46], [44, 54]], w, 1); each((x, y) => { if (x >= 12 && x < 44 && y >= 26 && y < 54) s.tone(x, y, w, ((y - 26) % 7 === 6) ? 1 : 2); }); },
    s => s.poly([[22, 32], [34, 32], [34, 54], [22, 54]], rp('#3b2d31')),
    s => { const w = rp('#c09a6d'); s.rect(20, 28, 16, 3, w); s.rect(20, 28, 2, 26, w); s.rect(34, 28, 2, 26, w); },
    flat(s => { for (const [x, y] of [[14, 29], [41, 29], [14, 50], [41, 50], [21, 30], [35, 30]]) s.fix(x, y, '#5a4a40'); for (let x = 22; x < 50; x += 6) s.fix(x, 21, '#7a5a3a'); s.fix(13, 27, '#e8c898'); s.fix(14, 27, '#e8c898');
      s.line(48, 22, 48, 44, null, '#6a4a30'); for (let y = 36; y < 50; y += 4) s.fix(28, y, '#5a4a46'); s.fix(28, 50, '#d8b060'); })),
  reinforced_trap: () => layers(
    s => { const w = rp('#8a6745'); face(s, [[10, 28], [44, 28], [53, 19], [19, 19]], w, 3); face(s, [[44, 28], [53, 19], [53, 47], [44, 56]], w, 1); each((x, y) => { if (x >= 10 && x < 44 && y >= 28 && y < 56) s.tone(x, y, w, ((y - 28) % 6 === 5) ? 1 : 2); }); },
    s => s.rect(21, 35, 13, 21, rp('#342930')),
    s => { const i = M('#bfc0b8'); s.rect(10, 31, 34, 3, i); s.rect(10, 50, 34, 3, i); face(s, [[44, 31], [53, 22], [53, 25], [44, 34]], i, 2); face(s, [[44, 50], [53, 41], [53, 44], [44, 53]], i, 1); s.rect(10, 28, 3, 28, i); s.rect(41, 28, 3, 28, i); },
    flat(s => { for (const x of [12, 17, 24, 31, 37, 42]) { s.fix(x, 32, '#5a5a60'); s.fix(x, 51, '#5a5a60'); } for (const [x, y] of [[49, 27], [49, 46]]) s.fix(x, y, '#5a5a60'); s.fix(27, 54, '#d8b060'); s.fix(11, 29, WHITE); s.fix(12, 29, '#f0f0e8'); })),
  precision_trap: () => layers(
    s => { s.ell(32, 50, 24, 7, rp('#533e3b'), { flat: true }); s.ell(32, 47, 24, 7, rp('#997f64'), { flat: true }); },
    s => { const m = M('#61778b'); each((x, y) => { if (inE(x, y, 32, 40, 21, 12) && !inE(x, y, 32, 40, 17, 9)) s.tone(x, y, m, lit((x - 32) / 22, (y - 40) / 12, .5)); }, 9, 27, 55, 53); },
    s => { const t = M('#a8bdba'); for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI, x = 32 + Math.cos(a) * 16, y = 40 + Math.sin(a) * 8.5; s.poly([[x - 1.5, y], [x + 1.5, y], [32 + Math.cos(a) * 12.5, 40 + Math.sin(a) * 5.5]], t); }
      for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI, x = 32 + Math.cos(a) * 16, y = 40 + Math.sin(a) * 8.5; s.poly([[x - 1.5, y], [x + 1.5, y], [32 + Math.cos(a) * 12.5, 40 + Math.sin(a) * 6]], t); } },
    s => s.ell(32, 41, 6, 3.4, M('#d8b050')),
    s => { const m = M('#8a9aaa'); for (let i = 0; i < 5; i++) s.ell(52 + i * 2, 50 - i, 2.2, 3, m); s.line(8, 48, 4, 56, m); },
    flat(s => { s.fix(30, 40, '#fff4c0'); s.fix(31, 40, '#fff4c0'); twinkle(s, 18, 32, 1, '#e0f0ff'); for (const [x, y] of [[4, 57], [5, 58], [3, 57]]) s.fix(x, y, '#5a5a6a'); })),
  live_trap: () => layers(
    s => { const w = rp('#7e6453'); s.rect(10, 26, 40, 30, w); face(s, [[10, 26], [50, 26], [56, 20], [16, 20]], w, 3); face(s, [[50, 26], [56, 20], [56, 50], [50, 56]], w, 1); },
    s => s.rect(14, 30, 32, 22, rp('#3a2e39')),
    s => { const b = M('#837a6b'), f = rp('#9e8068'); for (let x = 16; x <= 44; x += 4) s.rect(x, 30, 2, 22, b); s.rect(10, 26, 40, 3, f); s.rect(10, 52, 40, 4, f); s.rect(10, 26, 3, 30, f); s.rect(47, 26, 3, 30, f); },
    s => { const p = rp('#c7a87e'); for (let i = 0; i < 4; i++) s.ell(20 + i * 8, 18, 5, 4, p); s.ell(50, 16, 5, 3.6, p); },
    flat(s => { for (let i = 0; i < 4; i++) { s.fix(19 + i * 8, 16, '#f0dcb0'); s.fix(18 + i * 8, 17, '#e8d0a0'); for (let k = -1; k <= 1; k++) s.fix(24 + i * 8, 17 + k, '#8a6a48'); } for (const [x, y] of [[12, 28], [48, 28], [12, 54], [48, 54]]) s.fix(x, y, '#d8c0a0'); s.fix(30, 50, '#e0c060'); s.fix(31, 50, '#c8a040'); })),
  fowling_net: () => layers(
    s => rod(s, 44, 44, 60, 62, 4, rp(LEATHER)),
    s => { const h = rp('#ab9069'); each((x, y) => { if (inE(x, y, 28, 28, 22, 22) && !inE(x, y, 28, 28, 18.5, 18.5)) s.tone(x, y, h, lit((x - 28) / 22, (y - 28) / 22, .5)); }, 4, 4, 52, 52); },
    flat(s => { each((x, y) => { if (!inE(x, y, 28, 28, 18.5, 18.5)) return; const a = (x + y) % 5 === 0, b = (x - y + 60) % 5 === 0; if (a || b) s.fix(x, y, a && b ? '#fff6d8' : (x + y < 52 ? '#e8dcb0' : '#ccb68e')); }, 8, 8, 48, 48);
      for (const [x, y] of [[12, 16], [13, 15], [14, 14]]) s.fix(x, y, '#e8d0a0'); s.fix(22, 54, '#a8a8b0'); s.fix(23, 55, '#e8e8f0'); })),
  starwoven_net: () => layers(
    s => { const h = M('#8277ac'); each((x, y) => { if (inE(x, y, 32, 30, 24, 22) && !inE(x, y, 32, 30, 20.5, 18.5)) s.tone(x, y, h, lit((x - 32) / 24, (y - 30) / 22, .5)); }, 6, 6, 58, 54); },
    flat(s => { each((x, y) => { if (!inE(x, y, 32, 30, 20.5, 18.5)) return; const a = (x + 2 * y) % 7 === 0, b = (x - 2 * y + 140) % 7 === 0; if (a || b) s.fix(x, y, a && b ? '#fff6c0' : (x + y < 60 ? '#e0d1f6' : '#b8a8e8')); }, 10, 10, 54, 50);
      for (const [x, y] of [[24, 22], [38, 30], [28, 40], [44, 20], [18, 34]]) twinkle(s, x, y, 1, '#fff6c0'); }),
    s => { const t = rp('#ccbddf'); cord(s, [[20, 46], [30, 58]], t, 2); cord(s, [[44, 46], [34, 58]], t, 2); cord(s, [[32, 58], [30, 63]], t, 2); s.ell(32, 58, 3, 2.4, rp('#b8a8e8')); },
    s => { const g = M('#e8c860'); for (const [x, y] of [[10, 22], [54, 22], [32, 8], [14, 42], [50, 42]]) s.ell(x, y, 2, 2, g); },
    flat(s => { twinkle(s, 58, 8, 2, '#d8c8ff'); twinkle(s, 6, 10, 1, '#d8c8ff'); })),
  /* a rope halter laid flat: the headpiece loop, the noseband below it, both knotted to an iron ring, and the lead rope */
  rope_halter: () => layers(
    s => { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([36 + Math.cos(a) * 17, 22 + Math.sin(a) * 13]); } cord(s, pts, rp('#c6a779'), 4); },
    s => { const pts = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2; pts.push([18 + Math.cos(a) * 10, 40 + Math.sin(a) * 7]); } cord(s, pts, rp('#b08a5a'), 4); },
    s => cord(s, [[27, 38], [34, 46], [40, 54], [36, 60], [44, 63]], rp('#c6a779'), 4),
    s => { s.ell(27, 36, 3.6, 3.6, M('#9a9aa4')); s.erase(27, 36); },
    s => { const k = rp('#a8844e'); s.ell(21, 31, 3, 2.4, k); s.ell(48, 32, 3, 2.4, k); },
    flat(s => { for (const [x, y] of [[44, 62], [45, 62], [43, 63]]) s.fix(x, y, '#e8d0a0'); for (const [x, y] of [[24, 12], [25, 11], [26, 10]]) s.fix(x, y, '#f0e0b8'); s.fix(25, 35, WHITE); })),
  /* the rope halter's shape in mithril: chain loops for the headpiece and noseband, bright rings where they meet, a
     braided leather lead */
  mithril_halter: () => layers(
    s => { const m = M('#6c7fe0'), loop = (cx, cy, rx, ry, n) => { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return pts; };
      chain(s, loop(36, 22, 17, 13, 40), m); chain(s, loop(18, 40, 10, 7, 30), m); },
    s => cord(s, [[27, 38], [34, 46], [40, 54], [36, 60], [44, 63]], rp('#9f8562'), 3),
    s => { const m = M('#959fd9'); for (const [x, y, r] of [[27, 36, 4], [20, 31, 2.6], [48, 32, 2.6], [36, 9, 2.6]]) { s.ell(x, y, r, r, m); s.erase(x, y); if (r > 3) { s.erase(x + 1, y); s.erase(x, y + 1); s.erase(x + 1, y + 1); } } },
    flat(s => { twinkle(s, 24, 33, 1, '#e0e8ff'); twinkle(s, 52, 14, 1, '#c8d0ff'); twinkle(s, 10, 44, 1, '#c8d0ff'); })),
  warded_snare: () => layers(
    s => { const w = M('#abc2c8'), pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([32 + Math.cos(a) * 18, 28 + Math.sin(a) * 15]); } cord(s, pts, w, 2); cord(s, [[32, 43], [32, 54]], w, 2); },
    ...[[12, 28], [52, 28], [32, 58]].map(([x, y]) => s => s.ell(x, y, 6, 5, rp('#647c97'))),
    flat(s => { for (const [x, y] of [[12, 28], [52, 28], [32, 58]]) { s.fix(x, y - 2, '#bfe8ff'); s.fix(x, y - 1, '#8fd0ff'); s.fix(x, y, '#bfe8ff'); s.fix(x - 1, y, '#8fd0ff'); s.fix(x + 1, y + 1, '#8fd0ff'); s.fix(x, y + 2, '#bfe8ff'); }
      for (const [x, y] of [[24, 14], [40, 14], [20, 42], [44, 42]]) s.fix(x, y, '#e7cea1'); twinkle(s, 32, 28, 1, '#bfe8ff'); })),
  ironjaw_cage: () => layers(
    s => { const i = M('#817f75'); each((x, y) => { if (y + .5 <= 22 && inE(x, y, 32, 22, 20, 12)) s.tone(x, y, i, lit((x - 32) / 20, (y - 22) / 12, .6)); }, 12, 10, 52, 22); s.ell(32, 8, 3, 3, i); s.erase(32, 8); },
    s => { const b = M('#8a8f98'); for (let x = 13; x <= 49; x += 6) s.rect(x, 22, 3, 30, b); s.rect(12, 22, 40, 3, b); },
    s => { const j = M('#646777'); s.rect(10, 50, 44, 6, j); for (let x = 12; x <= 50; x += 4) s.poly([[x, 50], [x + 3, 50], [x + 1.5, 46]], j); },
    flat(s => { for (const x of [14, 20, 26, 32, 38, 44, 50]) s.fix(x, 23, '#d8dce0'); for (const x of [13, 25, 37, 49]) s.fix(x, 53, '#3a3a44'); s.fix(18, 14, '#e8e8f0'); s.fix(19, 13, '#e8e8f0'); twinkle(s, 26, 12, 1, '#e8e8f0'); })),
  /* a fishing fly side-on: the eye on the right, a brown wing swept back over a thread body ribbed in gold, a yellow
     hackle collar behind the eye, a tail of fibres, and the hook's bend and barbed point below */
  feather_fly: () => layers(
    s => { const h = M('#c0c2bf'); rod(s, 14, 31, 50, 31, 2.4, h); for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 - i / 24 * Math.PI, x = 18 + Math.cos(a) * 8, y = 39 + Math.sin(a) * 8; s.tone(Math.round(x), Math.round(y), h, i < 12 ? 3 : 2); s.tone(Math.round(x + .6), Math.round(y + .6), h, 1); }
      rod(s, 18, 47, 32, 44, 2.2, h); s.poly([[31, 42], [36, 44], [31, 47]], h); s.ell(53, 31, 3, 3, h); s.erase(53, 31); },
    s => { const f = rp('#d79c6d'); s.poly([[45, 27], [30, 15], [12, 12], [8, 16], [24, 24], [42, 31]], f); },
    s => { const b = rp('#40292c'); for (let x = 20; x <= 43; x++) { const hh = 3 + (x - 20) / 12; for (let y = Math.round(31 - hh); y <= Math.round(31 + hh); y++) s.tone(x, y, b, y < 30 ? 3 : y > 33 ? 1 : 2); } },
    s => { const t = rp('#eece66'); for (let i = 0; i < 4; i++) s.line(19, 30 + i % 2, 4, 23 + i * 3, t); },
    s => { const y = rp('#eece66'); for (let i = -6; i <= 6; i++) { const len = 11 - Math.abs(i) * .5; s.line(46, 31, 46 - len * .55, 31 + i * 1.7, y); } },
    flat(s => { for (let x = 22; x <= 42; x += 4) for (let y = 27; y <= 35; y++) { const p = Math.abs(y - 31) <= 3 + (x - 20) / 12; if (p) s.fix(x + Math.round((y - 31) * .4), y, y < 31 ? '#f4d870' : '#c89a30'); }
      for (let i = 0; i < 7; i++) { s.fix(14 + i * 4, 14 + Math.round(i * 1.6), '#8a5a30'); s.fix(15 + i * 4, 16 + Math.round(i * 1.6), '#f0c8a0'); }
      s.fix(10, 14, '#f8d8b0'); s.fix(11, 13, '#f8d8b0'); s.fix(52, 29, WHITE); for (const [x, y] of [[40, 22], [40, 40], [38, 37]]) s.fix(x, y, '#fff6c0'); })),
  fish_pot: () => layers(
    s => { const w = rp('#b8904a'); each((x, y) => { if (inE(x, y, 32, 40, 24, 16)) { const weave = ((x >> 1) + (y >> 1)) % 2; s.tone(x, y, w, Math.max(1, sphere((x + .5 - 32) / 24, (y + .5 - 40) / 16) - weave)); } }, 7, 23, 57, 57); },
    s => { const r = rp('#7a5a2a'); for (const x of [16, 24, 32, 40, 48]) for (let y = 25; y <= 55; y++) if (inE(x, y, 32, 40, 24, 16)) s.tone(x, y, r, 2); },
    s => s.ell(12, 40, 5, 9, rp('#ccab6d')),
    s => s.ell(12, 40, 3, 6, rp('#2c2024'), { flat: true }),
    s => cord(s, [[40, 25], [44, 14], [52, 10], [58, 14]], rp('#9f8556'), 2),
    flat(s => { for (const [x, y] of [[20, 30], [21, 29], [28, 27]]) s.fix(x, y, '#f0d8a0'); s.fix(10, 36, '#e8d0a0'); s.fix(10, 37, '#e8d0a0'); })),
  rune: () => layers(
    s => { const r = rp('#6a6a80'); s.poly([[22, 10], [42, 8], [50, 18], [52, 44], [44, 58], [22, 58], [12, 46], [14, 18]], r); each((x, y) => { if (s.at(x, y)) s.tone(x, y, r, lit((x - 32) / 28, (y - 33) / 28, .7)); }, 12, 8, 52, 58); },
    s => { const g = rp('#8f9bff', { gl: .9 }), st = (x0, y0, x1, y1) => rod(s, x0, y0, x1, y1, 2.6, g);
      st(32, 16, 32, 50); st(32, 22, 42, 30); st(32, 22, 22, 30); st(32, 44, 42, 34); st(22, 40, 30, 46); },
    flat(s => { for (const [x, y] of [[18, 22], [46, 50], [20, 52], [44, 14], [40, 54], [15, 36]]) s.fix(x, y, '#4f4e68'); for (const [x, y] of [[19, 16], [20, 15], [21, 14], [16, 22]]) s.fix(x, y, '#bdb6a8');
      for (let y = 18; y < 49; y += 4) s.fix(31, y, '#eef0ff'); twinkle(s, 32, 22, 1, '#d8e0ff'); twinkle(s, 48, 10, 1, '#c8d0ff'); })),
  feed: () => layers(
    s => { const b = rp('#b8945a'); s.poly([[15, 26], [45, 26], [50, 36], [52, 48], [48, 58], [14, 58], [10, 48], [11, 36]], b); s.ell(31, 50, 21, 9, b);
      each((x, y) => { if (!s.at(x, y)) return; const lv = sphere((x + .5 - 31) / 22, (y + .5 - 44) / 18); s.tone(x, y, b, Math.max(1, lv - ((x % 3 === 0 && y % 2 === 0) || (y % 3 === 0 && x % 2 === 1) ? 1 : 0))); }, 8, 24, 54, 60); },
    s => s.ell(30, 24, 16, 5, rp('#f1dc9a')),
    s => s.rect(13, 28, 36, 3, rp('#826a4e')),
    s => { const g = rp('#ccae79'); for (const [x, y] of [[54, 56], [56, 58], [52, 59], [58, 60], [8, 58]]) s.ell(x, y, 2, 1.4, g); },
    flat(s => { for (const [x, y] of [[22, 22], [28, 21], [34, 23], [38, 22], [26, 25], [32, 25], [40, 24]]) { s.fix(x, y, '#c8a050'); s.fix(x + 1, y, '#a8803a'); } for (const [x, y] of [[20, 44], [36, 48], [28, 52]]) s.fix(x, y, '#7a5a38');
      for (const [x, y] of [[19, 21], [20, 20]]) s.fix(x, y, '#fff6d0'); })),
  salt: () => layers(
    s => { const w = rp('#e4ecf0', { lo: .4 }); s.poly([[8, 56], [20, 38], [30, 30], [40, 34], [52, 46], [58, 56]], w); each((x, y) => { if (s.at(x, y)) s.tone(x, y, w, Math.max(1, Math.min(4, lit((x - 30) / 30, (y - 44) / 18, .7) - ((x * 5 + y * 3) % 7 === 0 ? 1 : 0)))); }, 8, 30, 58, 56); },
    s => { s.ell(44, 26, 9, 5, rp('#a8784a')); s.ell(44, 25, 7, 3, rp('#e4ecf0'), { flat: true }); },
    s => rod(s, 52, 24, 60, 12, 3, rp('#8a5a3a')),
    flat(s => { for (const [x, y] of [[22, 40], [28, 34], [24, 46], [36, 38], [16, 50], [42, 44], [30, 48], [48, 52]]) { s.fix(x, y, WHITE); s.fix(x + 1, y + 1, '#c8ccd8'); } twinkle(s, 26, 36, 1); for (const [x, y] of [[39, 24], [42, 23], [46, 24]]) s.fix(x, y, WHITE); })),

  /* ---- bones and trophies ---- */
  old_bone: () => layers(
    s => { const b = rp('#d8d4c6'); rod(s, 18, 46, 46, 18, 7, b); for (const [x, y] of [[14, 46], [18, 50], [46, 14], [50, 18]]) s.ell(x, y, 5, 5, b); },
    flat(s => { for (let i = 0; i < 6; i++) s.fix(25 + i * 3, 37 - i * 3, '#9f9c9b'); s.fix(12, 43, '#fffaf0'); s.fix(13, 42, '#fffaf0'); s.fix(44, 11, '#fffaf0'); s.fix(45, 10, '#fffaf0'); s.fix(30, 33, '#7a7470'); s.fix(31, 33, '#7a7470'); })),
  troll_bone: () => layers(
    s => { const b = rp('#cdb88f'); rod(s, 16, 50, 48, 16, 10, b); for (const [x, y, r] of [[10, 50, 7], [17, 56, 6.4], [47, 9, 7], [54, 16, 6.4]]) s.ell(x, y, r, r, b); for (const [x, y] of [[30, 36], [36, 28]]) s.ell(x, y, 4, 3, b); },
    s => { const m = rp('#5a7a3a'); for (const [x, y] of [[20, 50], [24, 46], [44, 22], [12, 54]]) s.ell(x, y, 2.4, 1.6, m); },
    flat(s => { for (let i = 0; i < 6; i++) s.fix(26 + i * 3, 41 - i * 3, '#978875'); for (const [x, y] of [[16, 46], [32, 30], [40, 22]]) { s.fix(x, y, '#272d2c'); s.fix(x + 1, y, '#5a524a'); } s.fix(7, 46, '#fff4d8'); s.fix(8, 45, '#fff4d8'); s.fix(44, 5, '#fff4d8'); })),
  wyrm_scale: () => layers(
    s => { const r = rp('#ff6a3a', { gl: .7 }); each((x, y) => { const nx = (x + .5 - 32) / 24, t = (y + .5 - 8) / 52; if (t < 0 || t > 1) return; const hw = t < .45 ? Math.sqrt(1 - ((t - .45) / .45) ** 2) : 1 - ((t - .45) / .55) ** 1.4; if (Math.abs(nx) > hw) return; s.tone(x, y, r, lit(nx * .9, (t - .45) * 1.2, .6)); }, 6, 8, 58, 60); },
    s => { const r = rp('#b14e39'); for (let y = 14; y <= 54; y++) s.tone(32, y, r, 2); for (const k of [0, 1, 2]) for (let i = -14 + k * 4; i <= 14 - k * 4; i++) s.tone(32 + i, 24 + k * 10 + Math.round((i * i) / 30), r, 1); },
    flat(s => { for (let y = 14; y <= 52; y++) s.fix(31, y, y % 4 ? '#ffb078' : '#ffdeb3'); for (let i = 0; i < 8; i++) s.fix(14 + i, 18 + i * 2, '#ffdeb3'); twinkle(s, 18, 16, 1, '#fff2c0'); s.fix(40, 48, '#7a2a1a'); s.fix(41, 47, '#7a2a1a'); })),
  boar_tusk: () => layers(
    s => { const a = t => Math.PI * (.98 - t * .92); tusk(s, t => [34 + Math.cos(a(t)) * 22, 50 - Math.sin(a(t)) * 32 + t * 8], t => 7 * (1 - t) ** .75 + .8, rp('#f3e6c5'), { root: .2, rootR: rp('#c0a77d'), ring: [.22, 6] }); },
    flat(s => { for (const [x, y] of [[12, 56], [15, 58], [10, 53], [18, 57]]) s.fix(x, y, '#8a6a48'); s.fix(20, 34, '#fffaf0'); s.fix(21, 33, '#fffaf0'); })),

  /* ---- money and treasure ---- */
  coin_pouch: () => layers(
    s => { const l = rp('#a8783a'); s.ell(30, 44, 19, 16, l); s.poly([[22, 30], [38, 30], [42, 20], [18, 20]], l); },
    s => s.ell(30, 20, 13, 4, rp('#c09a62')),
    s => { const c = rp('#4a3b2a'); for (let x = 18; x <= 42; x++) s.tone(x, 29 + Math.round(Math.sin(x / 2) * .6), c, x % 3 ? 2 : 3); cord(s, [[40, 29], [46, 36], [44, 42]], rp('#785739'), 2); },
    ...[[46, 54], [52, 56], [49, 50], [40, 58]].map(([x, y]) => s => { const g = M('#f4ce66'); s.ell(x, y, 5, 3.4, g); s.tone(x - 2, y - 1, g, 4); }),
    flat(s => { for (const [x, y] of [[24, 17], [28, 18], [32, 17], [36, 18]]) { s.fix(x, y, '#f4ce66'); s.fix(x + 1, y, '#ffe8a0'); } for (let y = 34; y < 56; y += 3) s.fix(18 + (y % 2), y, '#785739'); s.fix(20, 34, '#d8b080'); s.fix(21, 33, '#d8b080'); twinkle(s, 50, 47, 1); twinkle(s, 26, 14, 1, '#ffe8a0'); })),
  treasure_chest: () => layers(
    s => { const w = rp('#a87040'); s.rect(8, 32, 48, 26, w); each((x, y) => { if (s.at(x, y)) s.tone(x, y, w, (y - 32) % 6 === 5 ? 1 : x < 12 ? 3 : 2); }); },
    s => { const w = rp('#ab855c'); each((x, y) => { if (y + .5 < 32 && inE(x, y, 32, 32, 25, 18)) s.tone(x, y, w, lit((x - 32) / 25, (y - 32) / 18 - .2, .6)); }, 6, 12, 58, 32); each((x, y) => { if (s.at(x, y) && (y % 5 === 0)) s.tone(x, y, w, 1); }); },
    s => { const g = M('#edc86d'); s.rect(7, 30, 50, 4, g); s.rect(7, 55, 50, 3, g); for (const x of [12, 48]) s.rect(x, 13, 4, 45, g); each((x, y) => { if (s.at(x, y) && y < 30 && !inE(x, y, 32, 32, 25.5, 18.5)) s.erase(x, y); }, 0, 0, 63, 30); },
    s => s.rect(27, 30, 10, 12, M('#edc86d')),
    flat(s => { for (const [x, y] of [[31, 35], [32, 35], [31, 36], [32, 36], [31, 37], [31, 38]]) s.fix(x, y, '#302026');
      for (const [x, y] of [[13, 36], [13, 44], [13, 52], [49, 36], [49, 44], [49, 52], [10, 31], [20, 31], [44, 31], [54, 31]]) s.fix(x, y, '#8a6020'); twinkle(s, 14, 18, 1); s.fix(28, 31, '#fff6c8'); s.fix(29, 31, '#fff6c8'); for (const [x, y] of [[22, 10], [40, 9], [46, 12]]) s.fix(x, y, '#ffe8a0'); }))
};

/* ---- boats: side-on on a strip of sea; the tiers grow, and each has its own rig and hull colour ---- */
function sea(s) { each((x, y) => { const w = Math.round(Math.sin(x / 3.2) * .8); if (y < 54 + w) return; s.fix(x, y, y === 54 + w ? '#8cadbe' : y < 58 ? '#325c8c' : y < 61 ? '#2a4c78' : '#1c2a49'); }, 0, 52, 63, 63);
  for (const [x, y] of [[6, 57], [7, 57], [20, 59], [21, 59], [44, 58], [45, 58], [58, 60]]) s.fix(x, y, '#8cadbe'); }
/* a hull from the side: bow on the right rising, the stern a little raised, a curved keel, strakes */
function hull(s, o) {
  const { x0, x1, deck, keel, col } = o, h = rp(col), Lh = x1 - x0;
  each((x, y) => { const t = (x + .5 - x0) / Lh; if (t < 0 || t > 1) return; const top = deck - (t > .8 ? (t - .8) * 30 : 0) - (t < .12 ? (.12 - t) * 22 : 0);
    const bot = keel - Math.max(0, (t - .75) * 4) ** 2 * 1.4 - Math.max(0, (.15 - t) * 6) ** 2 * 2; if (y + .5 < top || y + .5 > bot) return;
    const v = (y + .5 - top) / Math.max(1, bot - top); s.tone(x, y, h, v < .2 ? 3 : v > .75 ? 1 : 2); }, x0 - 1, deck - 12, x1 + 1, keel + 1);
  each((x, y) => { const p = s.at(x, y); if (p && p.r === h && (y - deck) % 3 === 2 && y > deck) s.tone(x, y, h, 1); }, x0, deck, x1, keel);
}
const mast = (x, y0, y1, w = 2) => s => s.rect(x, y0, w, y1 - y0, rp('#6a4a30'));
/* a square sail bellied by the wind: lit on the left; o.stripe paints a band across it */
const squareSail = (x0, y0, x1, y1, col, o = {}) => s => { const c = rp(col), my = (y0 + y1) / 2, hy = (y1 - y0) / 2, bulge = y => Math.round(1.6 * Math.cos((y + .5 - my) / hy * 1.4));
  each((x, y) => { const nx = (x + .5 - (x0 + x1) / 2) / ((x1 - x0) / 2); s.tone(x + bulge(y), y, c, nx < -.5 ? 3 : nx > .55 ? 1 : 2); }, x0, y0, x1, y1);
  if (o.stripe) for (const y of [Math.round(my), Math.round(my) + 1]) for (let x = x0; x <= x1; x++) s.fix(x + bulge(y), y, x > x1 - 4 ? '#a83828' : o.stripe); };
const triSail = (pts, col) => s => { const c = rp(col); scan(pts, (x, y) => s.tone(x, y, c, x < (pts[0][0] + 2) ? 3 : 2)); };
const ports = (xs, y, c = '#231823') => flat(s => xs.forEach(x => { s.fix(x, y, c); s.fix(x + 1, y, c); s.fix(x, y + 1, c); s.fix(x + 1, y + 1, c); s.fix(x, y - 1, '#c8b080'); }));
Object.assign(BIG, {
  boat_skiff: () => layers(flat(sea),
    s => hull(s, { x0: 10, x1: 52, deck: 44, keel: 56, col: '#bb9c71' }),
    s => { const w = rp('#725947'); s.rect(12, 43, 40, 2, w); s.rect(28, 41, 3, 3, w); },
    s => { rod(s, 18, 36, 6, 58, 2.4, rp('#8a6a48')); rod(s, 36, 36, 52, 60, 2.4, rp('#8a6a48')); s.poly([[3, 56], [7, 54], [9, 60], [5, 61]], rp('#a88458')); s.poly([[50, 59], [55, 58], [56, 63], [52, 63]], rp('#a88458')); },
    flat(s => { for (let x = 14; x < 50; x += 5) s.fix(x, 49, '#5a4434'); s.fix(14, 45, '#e8d0a8'); s.fix(15, 45, '#e8d0a8'); s.fix(50, 39, '#e8d0a8'); for (const [x, y] of [[3, 55], [57, 57]]) s.fix(x, y, WHITE); })),
  boat_cog: () => layers(flat(sea),
    mast(31, 8, 44, 3),
    squareSail(17, 12, 45, 36, '#f4ecd8', { stripe: '#c84838' }),
    s => { const w = rp('#5a3e2a'); s.rect(15, 11, 32, 2, w); s.rect(15, 36, 32, 2, w); },
    s => hull(s, { x0: 8, x1: 56, deck: 40, keel: 57, col: '#806349' }),
    s => { const c = rp('#806349'); s.rect(7, 33, 13, 8, c); s.rect(46, 35, 11, 6, c); },
    flat(s => { for (const x of [9, 12, 15, 18]) s.fix(x, 33, '#caa773'); for (const x of [48, 51, 54]) s.fix(x, 35, '#caa773'); s.fix(10, 37, '#231823'); s.fix(14, 37, '#231823'); s.fix(32, 6, '#c84838'); s.fix(33, 6, '#c84838'); s.fix(34, 7, '#c84838'); s.line(33, 8, 56, 34, null, '#4a3a2a'); s.line(31, 8, 8, 32, null, '#4a3a2a'); })),
  boat_sloop: () => layers(flat(sea),
    mast(30, 4, 44, 2),
    triSail([[32, 6], [32, 42], [52, 42]], '#f4ecd8'),
    triSail([[29, 8], [29, 40], [12, 40]], '#e8dcc0'),
    s => hull(s, { x0: 8, x1: 56, deck: 44, keel: 57, col: '#8e523d' }),
    s => s.rect(10, 46, 46, 2, rp('#d89465')),
    ports([16, 22, 28, 34, 40, 46], 51),
    flat(s => { s.line(31, 4, 58, 42, null, '#4a3a2a'); s.line(29, 4, 8, 42, null, '#4a3a2a'); for (let y = 10; y < 40; y += 6) s.fix(33, y, '#c8bca0'); s.fix(30, 3, '#c84838'); s.fix(31, 3, '#e86a4a'); })),
  boat_caravel: () => layers(flat(sea),
    mast(22, 8, 42, 2), mast(40, 4, 42, 2),
    triSail([[12, 38], [24, 6], [32, 30]], '#f4ecd8'),
    triSail([[28, 38], [43, 2], [52, 28]], '#f4ecd8'),
    s => hull(s, { x0: 6, x1: 58, deck: 42, keel: 57, col: '#486e4e' }),
    s => s.rect(5, 34, 14, 9, rp('#486e4e')),
    s => s.rect(7, 45, 50, 2, rp('#8cb379')),
    ports([12, 18, 24, 30, 36, 42, 48], 50),
    flat(s => { for (const [x, y] of [[8, 37], [12, 37], [16, 37]]) { s.fix(x, y, '#ffe08a'); s.fix(x, y + 1, '#c8a040'); } for (let i = 0; i < 4; i++) { s.fix(22 + i * 2, 22 + i * 2, '#c84838'); s.fix(42 + i * 2, 18 + i * 2, '#c84838'); } s.fix(40, 2, '#c84838'); s.fix(41, 2, '#c84838'); s.fix(42, 3, '#e86a4a'); s.line(41, 4, 60, 40, null, '#3a3a2a'); })),
  boat_galleon: () => layers(flat(sea),
    mast(16, 12, 44, 2), mast(31, 2, 44, 3), mast(46, 8, 44, 2),
    squareSail(9, 14, 22, 24, '#f7eed4'), squareSail(9, 26, 23, 36, '#f7eed4'),
    squareSail(23, 5, 39, 17, '#f7eed4', { stripe: '#8f7fe0' }), squareSail(22, 19, 40, 34, '#f7eed4', { stripe: '#8f7fe0' }),
    squareSail(40, 11, 53, 22, '#f7eed4'), squareSail(39, 24, 54, 35, '#f7eed4'),
    s => hull(s, { x0: 4, x1: 60, deck: 40, keel: 57, col: '#675ca7' }),
    s => { const c = rp('#675ca7'); s.rect(3, 31, 15, 10, c); s.rect(50, 34, 10, 7, c); },
    s => { const g = M('#e6b84a'); s.rect(5, 43, 54, 2, g); s.rect(3, 30, 15, 2, g); },
    ports([10, 16, 22, 28, 34, 40, 46, 52], 49),
    flat(s => { for (const [x, y] of [[6, 35], [10, 35], [14, 35]]) { s.fix(x, y, '#ffe08a'); s.fix(x + 1, y, '#ffe08a'); s.fix(x, y + 1, '#c8a040'); }
      for (const [x, y, c] of [[31, 0, '#c84838'], [16, 10, '#8f7fe0'], [46, 6, '#8f7fe0']]) for (let i = 0; i < 5; i++) { s.fix(x + 2 + i, y + (i > 2 ? 1 : 0), c); s.fix(x + 2 + i, y + 1, c); }
      s.line(48, 8, 62, 40, null, '#3a3a2a'); s.line(16, 12, 3, 30, null, '#3a3a2a'); s.fix(60, 41, '#e6b84a'); }))
});

/* some ids (the fly, the fish pot) are added to D.ITEMS by later files, so register every id of the batch */
for (const id of Object.keys(BIG)) if (!A.ITEM_BIG[id]) A.ITEM_BIG[id] = BIG[id];
A.ITEM_BIG_jewellery = Object.keys(BIG).filter(id => A.ITEM_BIG[id] === BIG[id]);
})();
