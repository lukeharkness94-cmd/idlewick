/* Idlewick pixel art: tools on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"); see js/pixel_items_big.js.
   The kept tools (rods, axes, pickaxes, thief gloves and hoes in their ten metals), the handsaw, the four frames and the
   fitting jig, the eight field charts, the shallow-water refit and the nine kinds of arrows, each the same subject and
   colours as its 16 x 16 sprite (js/pixel_items_materials.js, js/pixel_items_weapons.js) with the detail 64 px allows:
   wood grain, wrapped grips, honed edges, rivets, set stones, knapped facets, glowing runes, stitching.
   Light from the top left, five-step ramps, round forms sphere-lit, and each part (haft, head, wrap, gem) drawn on its
   own layer and outlined there in its material's darkest colour. Tools are designed upright in their own coordinates
   (u across, v along the haft, head at the top) and turned onto the canvas, so every family keeps one silhouette and a
   tier reads as an upgrade of the same tool: each metal adds its own detail (copper verdigris, bronze rivets, an iron
   collar, silver engraving, a steel leather wrap, a gold pommel cap, a mithril stone, a heavier adamant head, knapped
   obsidian, glowing runes). Drawings are made on an 80 x 80 working canvas and set low-centre on the 64 x 64 one. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, mix, sphere } = A;
const W = 80, N = 64;
const rp = (c, o) => ramp(c, o), metal = c => ramp(c, { gl: .8 }), glass = c => ramp(c, { gl: .9, hi: .4 });
const WHITE = '#fffaf0', VERD = ['#5fc8a0', '#3e9a7a', '#8ae0c0'], BRASS = metal('#d8a848');
const colOf = (id, c) => (D.ITEMS[id] && D.ITEMS[id].col) || c;

/* ---------- layers, each drawn and outlined on its own, then set low-centre on the 64 x 64 canvas ---------- */
function layers(...ls) {
  const out = new Array(W * W).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(W, W); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  let x0 = W, y0 = W, x1 = -1, y1 = -1;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (out[y * W + x]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const res = new Array(N * N).fill(null);
  if (x1 >= 0) { const w = x1 - x0 + 1, h = y1 - y0 + 1, ox = Math.round((N - w) / 2) - x0, bottom = h >= 56 ? Math.round((N + h) / 2) - 1 : 60 - Math.floor((56 - h) * .3), oy = bottom - y1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + ox, Y = y + oy, c = out[y * W + x]; if (c && X >= 0 && Y >= 0 && X < N && Y < N) res[Y * N + X] = c; } }
  const s = Spr(N, N); s.render = () => res.slice(); return s;
}
const flat = f => ({ f, outline: false });
const each = f => { for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) f(x, y); };
const hash = (a, b) => { const n = Math.imul((a * 73856093) ^ (b * 19349663) ^ 0x5bd1e995, 2654435761) >>> 0; return (n >>> 8) % 1000 / 1000; };
const dots = (s, pts, c) => pts.forEach(([x, y, k]) => s.fix(Math.round(x), Math.round(y), k || c));

/* ---------- a tool's own frame: (u, v) local, turned by deg about (cx, cy) ---------- */
const xf = (cx, cy, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return { to: (u, v) => [cx + u * c - v * s, cy + u * s + v * c], from: (x, y) => { const dx = x - cx, dy = y - cy; return [dx * c + dy * s, -dx * s + dy * c]; } }; };
const ID = xf(0, 0, 0);
const at = (X, u, v) => X.to(u, v).map(Math.round);
const inPoly = (u, v, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > v) !== (d > v) && u < (c - a) * (v - b) / (d - b) + a) k = !k; } return k; };
const inEl = (u, v, cu, cv, ru, rv) => ((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 <= 1;
const scaleP = (P, k, cu, cv) => P.map(([u, v]) => [cu + (u - cu) * k, cv + (v - cv) * k]);
/* a flat plate of metal or wood: a lit bevel where it opens to the top left, a shaded one to the bottom right;
   o.shade(u, v, lv) may change the step (a honed edge, a facet) */
function plate(s, X, inside, r, o = {}) {
  const inC = (x, y) => { const [u, v] = X.from(x + .5, y + .5); return inside(u, v); };
  each((x, y) => { if (!inC(x, y)) return;
    const a = inC(x - 1, y), b = inC(x, y - 1); let lv = 2;
    if (!a && !b) lv = 4; else if (!a || !b || !inC(x - 1, y - 1)) lv = 3;
    else if (!inC(x + 1, y) || !inC(x, y + 1) || !inC(x + 1, y + 1)) lv = 1;
    if (o.shade) { const [u, v] = X.from(x + .5, y + .5); const k = o.shade(u, v, lv, x, y); if (k != null) lv = k; }
    if (lv >= 0) s.tone(x, y, r, lv); });
}
/* a round stick along v (a haft, a rod blank, an arrow shaft): lit on its upper-left side, wood grain or a metal streak */
function stick(s, X, v0, v1, hw, r, kind = 'wood', seed = 1) {
  each((x, y) => { const [u, v] = X.from(x + .5, y + .5); if (v < v0 || v > v1) return; const w = typeof hw === 'function' ? hw(v) : hw; if (Math.abs(u) > w) return;
    const k = u / w; let lv = k < -.5 ? 3 : k > .45 ? 1 : 2;
    if (kind === 'metal' && k > -.5 && k < -.15) lv = 4;
    if (kind === 'wood' && lv === 2 && w > 1.6 && Math.abs(k - .2) < .22 && hash(Math.floor(v / 3), seed) < .45) lv = 1;
    if (kind === 'wood' && lv === 3 && hash(Math.floor(v / 2), seed + 7) < .12) lv = 4;
    s.tone(x, y, r, lv); });
}
const runeGlyph = [[[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [1, 0], [1, 1], [1, 2], [0, 2]], [[0, 0], [1, 1], [2, 0], [1, 2]], [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], [[0, 0], [0, 1], [1, 2], [2, 1], [2, 0]]];
const rune = (s, x, y, i, col = '#e8ffff') => { x = Math.round(x); y = Math.round(y); runeGlyph[i % runeGlyph.length].forEach(([a, b]) => s.fix(x + a, y + b, col)); };
const sparkle = (s, x, y, c = WHITE, c2) => { x = Math.round(x); y = Math.round(y); s.fix(x, y, c); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.fix(x + a, y + b, c2 || mix(c, '#9a8ac8', .35)); };
/* a set stone: a small glassy sphere with its catch-light */
const gem = (x, y, col, r = 2.3) => [s => s.ell(x, y, r, r, glass(col)), flat(s => { s.fix(Math.round(x - r * .4), Math.round(y - r * .4), WHITE); })];
/* a rivet: a 2 x 2 dome */
const rivet = (s, x, y, m = BRASS) => { x = Math.round(x); y = Math.round(y); s.fix(x, y, m.gl); s.fix(x + 1, y, m.hi); s.fix(x, y + 1, m.base); s.fix(x + 1, y + 1, m.out); };

/* ---------- the ten metals ---------- */
const TIER = [
  { key: 'copper', wood: '#c39060' }, { key: 'bronze', wood: '#a8703f' }, { key: 'iron', wood: '#8f5c36' },
  { key: 'silver', wood: '#9a6648' }, { key: 'steel', wood: '#7a5036', grip: '#6a3c24' }, { key: 'gold', wood: '#7a3a28', grip: '#8a2a2a' },
  { key: 'mithril', wood: '#5e4636', grip: '#2a4a8a', stone: '#9ad0ff' }, { key: 'adamant', wood: '#4e3a2a', grip: '#2a5a34', stone: '#c8ff9a' },
  { key: 'obsidian', wood: '#2e2632', grip: '#4a2a6a', glint: '#d8b8ff' }, { key: 'runic', wood: '#2a3442', grip: '#1a4a5a', rune: '#e8ffff' }];
const ORDER = D.TOOL_ORDER || [.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const TCOL = ['#d4723a', '#b98d4e', '#8b9096', '#eef2f6', '#8fa7c0', '#f0c75a', '#6c7fe0', '#4fbf7a', '#5a4378', '#46c8d8'];

/* the haft's furniture shared by axe, pickaxe and hoe: a wrapped grip from steel up, a pommel cap from gold up, a collar
   under the head from iron up */
function haftParts(X, t, m, o) {
  const T = TIER[t], L = [];
  L.push(s => stick(s, X, o.top, o.bot, v => v > o.bot - 4 ? 3.3 : 2.6, rp(T.wood), 'wood', t + 3));
  if (T.grip) { const g = rp(T.grip); L.push(s => each((x, y) => { const [u, v] = X.from(x + .5, y + .5); if (v < o.bot - 17 || v > o.bot - 3 || Math.abs(u) > 3.1) return;
    const k = u / 3.1, band = ((v - u * .9) % 3.4 + 3.4) % 3.4 < 1.1; s.tone(x, y, g, band ? 1 : k < -.45 ? 3 : k > .5 ? 1 : 2); })); }
  if (t >= 5) L.push(s => plate(s, X, (u, v) => Math.abs(u) <= 3.6 && v >= o.bot - 1 && v <= o.bot + 2.5, m));
  if (t >= 2) L.push(s => plate(s, X, (u, v) => Math.abs(u) <= 3.4 && v >= o.collar && v <= o.collar + 2.6, m));
  return L;
}
/* the fixed marks of each metal over a head (inside(u, v) its shape, at the given anchor points) */
function tierMarks(X, t, inside, m, o) {
  const T = TIER[t], L = [];
  if (t === 0) L.push(flat(s => each((x, y) => { const [u, v] = X.from(x + .5, y + .5); if (!inside(u, v)) return; const h = hash(Math.floor(u / 1.6), Math.floor(v / 1.6) + 40); if (h < .13) s.fix(x, y, VERD[h < .05 ? 1 : h < .1 ? 0 : 2]); })));
  if (t === 1) L.push(flat(s => o.rivets.forEach(([u, v]) => rivet(s, ...X.to(u, v)))));
  if (t === 3) L.push(flat(s => { o.scroll.forEach(([u, v]) => s.fix(...at(X, u, v), m.lo)); sparkle(s, ...X.to(...o.spark)); }));
  if (t === 5) L.push(flat(s => o.rivets.slice(0, 2).forEach(([u, v]) => rivet(s, ...X.to(u, v), metal('#ffe9a0')))));
  if (t === 6 || t === 7) L.push(...gem(...X.to(...o.stone), T.stone, t === 7 ? 2.8 : 2.3));
  if (t === 8) L.push(flat(s => { o.facets.forEach(seg => { for (let i = 0; i <= 14; i++) { const u = seg[0] + (seg[2] - seg[0]) * i / 14, v = seg[1] + (seg[3] - seg[1]) * i / 14; if (inside(u, v)) s.fix(...at(X, u, v), m.out); } });
    o.glints.forEach(([u, v]) => sparkle(s, ...X.to(u, v), T.glint, '#8a6ac0')); }));
  if (t === 9) L.push(flat(s => o.runes.forEach(([u, v], i) => { const [x, y] = X.to(u, v); rune(s, x - 1, y - 1, i + o.runeSeed, T.rune); })));
  return L;
}
/* the dark eye where the haft runs through the socket */
const eye = (X, col, u0, v0, v1) => flat(s => { const e = rp(mix(col, '#1a1838', .5)); each((x, y) => { const [u, v] = X.from(x + .5, y + .5); if (Math.abs(u - u0) <= 1.6 && v >= v0 && v <= v1) s.fix(x, y, Math.abs(u - u0) > .9 ? e.out : e.lo); }); });

/* ---------- axe: a bearded blade with a honed edge, a socket and a short poll, on a long haft ---------- */
function axe(t, col) {
  const m = metal(col), X = xf(40, 42, 44), heavy = t >= 7 ? 1.12 : 1;
  const hk = heavy, edgeU = v => -24 * hk + 7 * ((v + 23) / 14) ** 2, top = k => -25.5 - 10.5 * hk * k ** 1.6, bot = k => -17.5 + 12 * hk * k ** 2;
  const inB = (u, v) => { if (u > -3.5 || u < -27) return false; const k = Math.min(1, (-3.5 - u) / 19.5); return v >= top(k) && v <= bot(k) && u >= edgeU(v); }, inS = (u, v) => Math.abs(u) <= 3.8 && v >= -29 && v <= -15, inP = (u, v) => u >= 3.5 && u <= 7.5 + (t >= 7 ? 1 : 0) && v >= -25.5 && v <= -18.5;
  const head = (u, v) => inB(u, v) || inS(u, v) || inP(u, v);
  const edge = (u, v, lv) => { if (!inB(u, v)) return null; if (!inB(u - 1.6, v)) return 4; if (!inB(u - 3.4, v)) return 3; if (!inB(u - 4.6, v)) return 1;
    if (t === 8 && lv === 2) return (Math.floor((u + 30) / 4.5) + Math.floor((v + 40) / 5.5)) % 2 ? 1 : 3;
    return v > -19 && u > -16 && lv === 2 ? 1 : null; };
  return layers(...haftParts(X, t, m, { top: -24, bot: t >= 7 ? 20 : 25, collar: -14.5 }),
    s => plate(s, X, head, m, { shade: edge }), eye(X, col, 0, -27, -17.5),
    ...tierMarks(X, t, inB, m, { rivets: [[-9, -24], [-9, -19], [-14, -22]], scroll: [[-8, -26], [-10, -25], [-12, -24], [-13, -22], [-12, -20], [-10, -19.5], [-8, -20], [-15, -28], [-16, -26]], spark: [-17, -31],
      stone: [-11, -22], facets: [[-6, -28, -20, -18], [-6, -17, -18, -30], [-12, -33, -21, -22]], glints: [[-21, -28], [-15, -12]], runes: [[-10, -27], [-16, -23], [-10, -19], [0, 6], [0, 17]], runeSeed: 0 }));
}
/* ---------- pickaxe: a curved two-pointed head on its socket ---------- */
function pick(t, col) {
  const m = metal(col), X = xf(40, 44, 34), heavy = t >= 7 ? 1.25 : 1, reach = t >= 7 ? 31 : 29;
  const yc = u => -27 + u * u / 52, th = u => Math.max(.9, 4.3 * heavy * (1 - Math.pow(Math.abs(u) / reach, 1.7)));
  const inA = (u, v) => Math.abs(u) <= reach && Math.abs(v - yc(u)) <= th(u), inS = (u, v) => Math.abs(u) <= 4.4 && v >= -32.5 && v <= -20;
  const head = (u, v) => inA(u, v) || inS(u, v);
  const shade = (u, v, lv) => { if (!inA(u, v) || inS(u, v)) return null; const d = v - yc(u), w = th(u);
    if (Math.abs(u) > reach - 4) return u < 0 ? 4 : 3;
    if (t === 8 && lv === 2) return (Math.floor((u + 40) / 4) % 2) ? 1 : 3;
    if (d < -w + 1.5) return u < 0 ? 4 : 3; if (d > w - 1.6) return 1; return lv === 3 ? 3 : 2; };
  return layers(...haftParts(X, t, m, { top: -24, bot: 28, collar: -20 }),
    s => plate(s, X, head, m, { shade }), eye(X, col, 0, -30.5, -22),
    ...tierMarks(X, t, inA, m, { rivets: [[-8, -27], [7, -27], [-16, -24]], scroll: [[-9, -26.5], [-12, -26], [-15, -25], [-18, -23.5], [9, -26.5], [12, -26], [15, -25], [18, -23.5]], spark: [-14, -29],
      stone: [0, -26], facets: [[-6, -30, -22, -18], [6, -30, 22, -18], [-14, -20, -24, -24]], glints: [[-26, -16], [25, -16], [-12, -29]], runes: [[-15, -26], [11, -26], [-1, -28], [0, 6], [0, 17]], runeSeed: 1 }));
}
/* ---------- hoe: a socket with a gooseneck and a broad blade turned to the ground ---------- */
function hoe(t, col) {
  const m = metal(col), X = xf(38, 44, 32), heavy = t >= 7 ? 1.12 : 1;
  const neck = [[1, -31], [7, -34], [12, -33.5], [13, -29.5], [8, -29.5], [3, -26]];
  const blade = scaleP([[10, -37], [22, -37.5], [25, -35], [26, -22], [24, -20], [10, -20.5], [11, -29]], heavy, 11, -29);
  const inB = (u, v) => inPoly(u, v, blade), inS = (u, v) => Math.abs(u) <= 3.8 && v >= -31 && v <= -20, inN = (u, v) => inPoly(u, v, neck);
  const head = (u, v) => inB(u, v) || inS(u, v) || inN(u, v);
  const shade = (u, v, lv) => { if (!inB(u, v)) return null; if (!inB(u + 1.4, v)) return 4; if (!inB(u + 2.8, v)) return 3;
    if (t === 8 && lv === 2) return (Math.floor((u + v + 60) / 4.5) % 2) ? 1 : 3;
    return lv === 2 && v > -26 ? 1 : null; };
  return layers(...haftParts(X, t, m, { top: -22, bot: 28, collar: -20 }),
    s => plate(s, X, head, m, { shade }), eye(X, col, 0, -29, -22.5),
    ...tierMarks(X, t, inB, m, { rivets: [[14, -35], [14, -24], [21, -30]], scroll: [[15, -34], [17, -33], [19, -31], [20, -29], [19, -27], [17, -25], [15, -24]], spark: [23, -36],
      stone: [18, -29], facets: [[12, -36, 26, -22], [12, -22, 26, -36]], glints: [[27, -33], [26, -23]], runes: [[14, -34], [20, -31], [14, -26], [0, 6], [0, 17]], runeSeed: 2 }));
}
/* ---------- fishing rod: a cork grip, a reel under it, a tapering blank with guides, and the line down to a float ---------- */
function rod(t, col) {
  const T = TIER[t], m = metal(col), X = xf(36, 40, 42), w = rp(T.wood), cork = rp(t >= 4 ? T.grip : '#c8a070');
  const blank = v => v > 6 ? 2 : 2 - (6 - v) / 48 * 1.2;
  const [tx, ty] = at(X, 0, -41), fl = t >= 8 ? (t === 9 ? '#46c8d8' : '#8a5ad8') : t >= 5 ? '#f0c75a' : '#d8443a';
  const fx = tx + 1, fy = ty + 31, [rx, ry] = X.to(5.5, 11);
  const L = [
    s => stick(s, X, -41, 8, blank, w, 'wood', t + 11),
    s => stick(s, X, 14, 31, v => 2.9 - Math.max(0, v - 28) * .3, cork, 'wood', t + 5),
    s => plate(s, X, (u, v) => Math.abs(u) <= 2.4 && v >= 7 && v <= 14.5, m),
    s => { for (const v of [-2, -14, -25, -35]) plate(s, X, (u, vv) => { const d = Math.hypot(u - 3.3, vv - v); return d <= 1.9 && d >= .7; }, m); },
    s => { const r = t >= 7 ? 5 : 4.4; s.ell(rx, ry, r, r, m); s.ell(rx, ry, 2, 2, rp(mix(col, '#1a1838', .45)), { flat: true }); },
    flat(s => { s.fix(Math.round(rx), Math.round(ry), m.gl); const [hx, hy] = at(X, 9.6, 13.5); s.fix(hx, hy, '#2a1c1f'); s.fix(hx + 1, hy, '#4a3a30');
      for (let y = ty + 1; y <= fy - 5; y++) s.fix(fx, y, y % 7 === 3 ? '#c8c0ac' : '#e8e0cc'); }),
    s => { const r = rp(fl), wt = rp('#f4ecdc'); s.ell(fx, fy, 3.6, 4.2, wt); each((x, y) => { const p = s.at(x, y); if (p && p.r === wt && y < fy) s.tone(x, y, r, p.lv); }); s.rect(fx, fy - 7, 1, 3, rp('#3a2a2a')); },
    flat(s => { s.fix(fx - 2, fy - 2, WHITE); for (let x = fx - 3; x <= fx + 3; x++) s.fix(x, fy, mix(fl, '#1a1838', .3)); })
  ];
  if (t >= 2) L.push(s => { for (const v of [-10, 5]) plate(s, X, (u, vv) => Math.abs(u) <= 2.6 && vv >= v && vv <= v + 2, m); });
  if (t >= 5) L.push(s => plate(s, X, (u, v) => Math.abs(u) <= 3.4 && v >= 30.5 && v <= 33.5, m));
  if (t === 0) L.push(flat(s => dots(s, [[rx - 2, ry + 2], [rx + 2, ry - 2], [rx + 3, ry + 1]], VERD[0])));
  if (t === 1) L.push(flat(s => { rivet(s, rx - 3, ry - 1); rivet(s, rx + 1, ry + 2); }));
  if (t === 3) L.push(flat(s => { for (const v of [-2, -14, -25, -35]) { const [x, y] = at(X, 3.3, v); s.fix(x, y - 1, WHITE); } const [x, y] = X.to(0, -20); sparkle(s, x - 2, y); }));
  if (t === 4) L.push(s => { const r = metal('#8a8f98'); s.ell(fx, ty + 12, 1.6, 1.6, r); s.ell(fx, ty + 17, 1.6, 1.6, r); });
  if (t === 6) L.push(...gem(rx, ry, T.stone, 1.8));
  if (t === 7) L.push(...gem(...X.to(0, 32), T.stone, 2.6));
  if (t === 8) L.push(flat(s => [-30, -18, -6].forEach(v => { const [x, y] = X.to(-1.5, v); sparkle(s, x - 1, y, T.glint, '#8a6ac0'); })));
  if (t === 9) L.push(flat(s => [-31, -21, -11, 20].forEach((v, i) => { const [x, y] = X.to(0, v); rune(s, x - 1, y - 1, i, T.rune); })));
  return layers(...L);
}
/* ---------- thief gloves: a fitted glove, fingers apart and stitched, its pair behind, a metal cuff ---------- */
const LEATHER = ['#a8744a', '#9a6a42', '#8e6440', '#94704e', '#6e4a34', '#7a4a30', '#54402e', '#4e4630', '#3e3240', '#2e3440'];
function gloves(t, col) {
  const T = TIER[t], m = metal(col), lc = LEATHER[t], l = rp(lc), back = rp(mix(lc, '#1a1838', .38));
  const fx = [34, 40, 46, 51.6], tops = [15, 12, 14, 19];
  const cap = (u, v, x0, y0, x1, y1, r) => { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L2)); return Math.hypot(u - x0 - k * dx, v - y0 - k * dy) <= r; };
  const hand = (u, v) => { if (u >= 30.5 && u <= 54.5 && v >= 31 && v <= 54) { const cx = Math.min(Math.max(u, 34.5), 50.5), cy = Math.min(Math.max(v, 35), 50); return Math.hypot(u - cx, v - cy) <= 4.2; }
    if (fx.some((x, i) => cap(u, v, x, tops[i], x, 34, 2.4))) return true; return cap(u, v, 32, 46, 23.5, 33, 3.3); };
  const cuff = (u, v) => v >= 53 && v <= 63 && u >= 29.5 - (v - 53) * .15 && u <= 55.5 + (v - 53) * .15;
  const B = xf(-8, -6, 0);
  const shadeHand = (u, v) => { if (v < 33) { const i = fx.findIndex(x => Math.abs(u - x) <= 2.6); if (i >= 0) { const k = (u - fx[i]) / 2.55; return v < tops[i] + 1.5 ? (k < 0 ? 4 : 3) : k < -.45 ? 3 : k > .45 ? 1 : 2; } }
    if (u >= 30.5 && v >= 31) return sphere((u - 42) / 15, (v - 42) / 15); return null; };
  const L = [
    s => plate(s, B, hand, back),
    s => plate(s, B, cuff, rp(mix(col, '#1a1838', .38))),
    s => plate(s, ID, hand, l, { shade: shadeHand }),
    flat(s => { for (let i = 0; i < 3; i++) { const gx = Math.round((fx[i] + fx[i + 1]) / 2 - .5); for (let y = Math.max(tops[i], tops[i + 1]) + 2; y <= 31; y++) s.fix(gx, y, l.out); }
      for (let i = 0; i < 4; i++) for (let y = tops[i] + 4; y <= 30; y += 2) s.fix(Math.round(fx[i]) + 1, y, l.lo);
      for (let x = 32; x <= 53; x += 2) s.fix(x, 35, l.lo); for (let x = 33; x <= 52; x += 3) s.fix(x, 51, l.lo);
      for (let y = 38; y <= 46; y += 2) s.fix(30 + ((46 - y) * .5 | 0), y, l.lo); }),
    s => plate(s, ID, cuff, m, { shade: (u, v, lv) => v >= 60 && lv === 2 ? 1 : (v >= 55.5 && v <= 56.5 && lv === 2) ? 3 : null }),
    flat(s => { for (let x = 31; x <= 54; x += 3) s.fix(x, 58, m.lo); })
  ];
  if (t >= 2) L.push(s => s.ell(43, 43, 2.4, 2.4, m));
  if (t >= 4) L.push(s => { for (let i = 0; i < 4; i++) plate(s, ID, (u, v) => Math.abs(u - fx[i]) <= 2.2 && v >= 29 && v <= 32.6, m); });
  if (t >= 7) L.push(s => { for (let i = 0; i < 4; i++) plate(s, ID, (u, v) => Math.abs(u - fx[i]) <= 2.55 && v <= tops[i] + 3 && Math.hypot(u - fx[i], v - (tops[i] + .5)) <= 3.2, m); });
  if (t === 0) L.push(flat(s => dots(s, [[33, 57], [34, 57], [41, 60], [49, 56], [50, 57], [53, 61]], VERD[0])));
  if (t === 1) L.push(flat(s => [33, 41, 49].forEach(x => rivet(s, x, 57))));
  if (t === 3) L.push(flat(s => { dots(s, [[40, 39], [41, 38], [42, 38], [43, 39], [44, 40], [45, 40], [46, 39], [39, 40], [38, 41], [47, 38]], WHITE); sparkle(s, 36, 46); }));
  if (t === 5) L.push(flat(s => { rivet(s, 36, 57, metal('#ffe9a0')); rivet(s, 48, 57, metal('#ffe9a0')); }));
  if (t === 6 || t === 7) L.push(...gem(42.5, 57.5, T.stone, t === 7 ? 2.6 : 2.2));
  if (t === 8) L.push(flat(s => { for (let i = 0; i < 4; i++) sparkle(s, fx[i] - 1, tops[i] + 1, T.glint, '#8a6ac0'); sparkle(s, 52, 44, T.glint, '#8a6ac0'); }));
  if (t === 9) L.push(flat(s => { [[33, 56], [39, 57], [45, 56], [51, 57]].forEach(([x, y], i) => rune(s, x, y, i, T.rune)); rune(s, 41, 37, 4, T.rune); }));
  return layers(...L);
}
const FAMILY = { rod, axe, pick, gloves, hoe };

/* ---------- the other kept tools ---------- */
const handsaw = () => layers(
  s => plate(s, ID, (u, v) => inPoly(u, v, [[12, 45], [52, 32], [53, 54], [12, 54]]) || (v >= 53.5 && v <= 57 && u >= 12.5 && u <= 52.5 && (Math.floor(u) % 3) !== 2 && v - 53.5 <= 3.5 - (u % 3) * 1.2), metal('#c08a4a'),
    { shade: (u, v, lv) => (lv === 2 && v > u * -.3 + 50 && v < 52) ? 1 : (lv === 2 && Math.abs(v - (47 - (u - 12) * .3)) < .6) ? 3 : null }),
  s => plate(s, ID, (u, v) => inPoly(u, v, [[48, 30], [59, 26], [67, 30], [69, 42], [65, 58], [55, 60], [49, 56]]) && !inEl(u, v, 59.5, 43, 4, 8.5), rp('#9a6a3e'),
    { shade: (u, v, lv) => (lv === 2 && hash(Math.floor(u / 2), Math.floor(v / 4)) < .18) ? 1 : null }),
  flat(s => { rivet(s, 51, 36); rivet(s, 51, 48); dots(s, [[16, 50, '#6a4a20'], [17, 50, '#6a4a20'], [16, 49, '#6a4a20']]); for (let x = 20; x <= 38; x += 6) s.fix(x, 51, '#8a5a28'); sparkle(s, 26, 44, '#fff0c0'); }));

const surveyFrame = col => { const w = rp(col), wd = rp(mix(col, '#1a1838', .3)), b = metal('#e6b84a'), g = glass('#9ad0e8');
  const leg = (r, x0, y0, x1, y1) => s => { const X = xf(x0, y0, Math.atan2(x0 - x1, y1 - y0) * 180 / Math.PI); stick(s, X, 0, Math.hypot(x1 - x0, y1 - y0), 1.8, r, 'wood', x1); };
  return layers(leg(wd, 40, 30, 42, 74),
    flat(s => { for (let y = 32; y <= 52; y++) s.fix(40, y, '#5a4a3a'); }),
    s => { s.ell(40, 56, 2.6, 3, b); s.poly([[38, 58], [42, 58], [40, 62]], b); },
    leg(w, 37, 30, 16, 74), leg(w, 43, 30, 64, 74),
    flat(s => { for (const [x, y] of [[33, 40], [28, 51], [23, 61], [47, 40], [52, 51], [57, 61]]) { s.fix(x, y, '#3a3230'); s.fix(x + 1, y, '#3a3230'); } }),
    s => { s.rect(30, 27, 20, 6, b); },
    s => { s.rect(18, 22, 44, 5, b); s.rect(17, 15, 3, 8, b); s.rect(60, 15, 3, 8, b); },
    s => { s.ell(40, 21, 6, 5, b); },
    s => { s.ell(40, 21, 3.4, 3.2, g); },
    flat(s => { s.fix(39, 19, WHITE); s.fix(38, 20, WHITE); s.fix(18, 18, '#3a3a4a'); s.fix(61, 18, '#3a3a4a'); for (let x = 22; x <= 58; x += 4) if (Math.abs(x - 40) > 6) s.fix(x, 25, b.lo); }));
};
const trainingFrame = col => { const w = rp(col), st = rp('#c8a868'), red = rp('#c8483c'), cream = rp('#f0e4c4'), rope = rp('#d8c08a');
  return layers(s => { s.rect(13, 62, 14, 5, w); s.rect(53, 62, 14, 5, w); },
    s => { s.rect(17, 14, 6, 50, w); s.rect(57, 14, 6, 50, w); },
    s => { s.rect(12, 10, 56, 6, w); },
    flat(s => { for (const x of [19, 59]) for (let y = 20; y < 60; y += 7) { s.fix(x + 1, y, w.lo); s.fix(x + 1, y + 1, w.lo); } for (let x = 15; x < 66; x += 9) s.fix(x, 12, w.lo); rivet(s, 19, 12, metal('#9aa3ad')); rivet(s, 59, 12, metal('#9aa3ad')); }),
    s => { for (let y = 16; y <= 27; y++) s.dot(40 + (y % 2), y, rope); },
    s => { s.ell(40, 42, 15, 15, st); },
    flat(s => { for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, r0 = 12 + (a % 3); s.fix(Math.round(40 + Math.cos(t) * r0), Math.round(42 + Math.sin(t) * r0), a % 2 ? st.lo : st.hi); } }),
    s => { s.ell(40, 42, 9.5, 9.5, red, { flat: true }); s.ell(40, 42, 6.5, 6.5, cream, { flat: true }); s.ell(40, 42, 3.2, 3.2, red); },
    s => { for (let y = 16; y <= 44; y++) s.dot(53 + Math.round(Math.sin(y / 5) * 1.2), y, rope); s.ell(53, 47, 3, 3, rope); },
    flat(s => { s.fix(36, 32, WHITE); s.fix(37, 31, WHITE); s.fix(39, 40, '#ffd0c8'); }));
};
const irrigationFrame = col => { const w = rp('#9a5a3a'), wa = glass(col), m = metal('#9aa3ad'), H = xf(54, 20, -50);
  return layers(s => { s.rect(14, 60, 5, 8, w); s.rect(61, 60, 5, 8, w); },
    s => { s.rect(11, 44, 58, 18, w); },
    flat(s => { for (const y of [50, 56]) for (let x = 12; x < 68; x++) if (hash(x >> 2, y) > .2) s.fix(x, y, w.lo); for (const x of [24, 56]) for (let y = 45; y < 61; y++) s.fix(x, y, y % 2 ? '#5a6068' : '#7a8088'); }),
    s => { s.rect(14, 45, 52, 4, wa); },
    s => { s.rect(48, 18, 7, 27, m); s.rect(45, 40, 13, 4, m); },
    s => { s.rect(28, 19, 22, 5, m); s.rect(27, 19, 5, 8, m); },
    s => stick(s, H, -14, 0, 1.3, m, 'metal'),
    s => { s.ell(50.5, 17, 4, 3, m); },
    flat(s => { s.fix(...at(H, 0, -14), '#3a3a3a');
      for (const [x2, y2] of [[29, 30], [30, 32], [29, 35], [30, 38], [29, 41]]) { s.fix(x2, y2, wa.hi); s.fix(x2, y2 + 1, wa.base); }
      for (let x2 = 16; x2 < 64; x2 += 5) s.fix(x2 + (x2 % 3), 46, wa.gl); s.fix(48, 20, m.gl); }));
};
const workshopJig = col => { const w = rp(col), m = metal('#9aa3ad'), oak = rp('#8a6a42');
  return layers(s => { s.rect(14, 46, 6, 22, w); s.rect(58, 46, 6, 22, w); s.rect(14, 59, 50, 4, rp(mix(col, '#1a1838', .25))); },
    s => { s.rect(10, 40, 58, 7, w); },
    flat(s => { for (let x = 12; x < 66; x++) if (hash(x >> 3, 1) < .6) s.fix(x, 43, w.lo); for (let y = 50; y < 66; y += 4) { s.fix(16, y, w.lo); s.fix(60, y, w.lo); } }),
    s => { s.rect(31, 24, 18, 16, oak); },
    flat(s => { for (let y = 26; y < 39; y += 3) for (let x = 33; x < 47; x++) if (hash(x >> 2, y) < .5) s.fix(x, y, oak.lo); }),
    s => { s.rect(20, 18, 11, 22, m); s.rect(49, 18, 11, 22, m); s.rect(18, 36, 44, 4, m); },
    s => stick(s, xf(60, 28, -90), -5, 0, 1.3, m, 'metal'),
    s => { s.rect(64, 21, 3, 15, m); s.ell(65.5, 20, 2.2, 2.2, m); s.ell(65.5, 36, 2.2, 2.2, m); },
    flat(s => { for (let y = 20; y < 36; y += 3) { s.fix(29, y, m.lo); s.fix(50, y, m.lo); } rivet(s, 22, 32); rivet(s, 56, 32); s.fix(25, 21, '#c8b8ff'); s.fix(26, 21, '#e8dcff'); s.fix(25, 22, '#a898ef');
      for (let x = 11; x <= 19; x++) s.fix(x, 39, x % 3 ? '#e0c878' : '#6a5020'); }));
};

/* ---------- field charts: an unrolled survey with the town's ribbon, a compass, a route and its own mark ---------- */
const CHART_MARK = {
  willowbrook: [s => { s.rect(26, 46, 22, 8, rp('#b8a050')); }, flat(s => { for (let x = 26; x < 48; x += 3) for (let y = 46; y < 54; y++) s.fix(x, y, '#8a7a3a'); }),
    s => { s.rect(31, 38, 2, 8, rp('#7a5236')); s.rect(45, 36, 2, 9, rp('#7a5236')); }, s => { s.ell(32, 33, 7, 6.5, rp('#5f9a45')); s.ell(46, 31, 6, 5.5, rp('#4e8a3a')); }],
  mossbarrow: [s => { const y = rp('#d9b45a'); for (let x = 22; x <= 36; x += 3) { s.rect(x, 40, 1, 14, rp('#8a7a3a')); s.ell(x, 38, 1.4, 3, y); } },
    s => { s.poly([[43, 54], [45, 32], [51, 32], [53, 54]], rp('#c8b898')); s.poly([[42, 33], [48, 26], [54, 33]], rp('#9a5a3a')); },
    s => { const sail = rp('#f0e4c4'); s.poly([[48, 30], [40, 20], [38, 22], [47, 31]], sail); s.poly([[48, 30], [58, 21], [60, 23], [49, 31]], sail); s.poly([[48, 30], [57, 39], [55, 41], [47, 31]], sail); s.poly([[48, 30], [39, 39], [41, 41], [49, 31]], sail); },
    s => { s.ell(48, 30, 1.6, 1.6, rp('#5a3a2a')); }],
  saltmere: [s => { s.rect(20, 42, 40, 12, rp('#3a7ac0')); }, flat(s => { for (const y of [44, 48, 52]) for (let x = 20; x < 60; x++) if ((x + y) % 6 < 2) s.fix(x, y, '#cfe8ff'); }),
    s => { s.poly([[30, 40], [48, 40], [45, 45], [33, 45]], rp('#8a5a32')); }, s => { s.poly([[39, 22], [39, 38], [30, 38]], rp('#f4ecdc')); s.rect(39, 21, 1, 19, rp('#5a3a2a')); s.poly([[40, 25], [40, 38], [47, 38]], rp('#e8dcc0')); }],
  ironpeak: [s => { s.poly([[20, 54], [36, 24], [46, 38], [52, 32], [60, 54]], rp('#8a8f98')); }, s => { s.poly([[31, 32], [36, 24], [41, 32], [38, 30], [35, 33]], rp('#f4f8ff')); s.poly([[49, 36], [52, 32], [55, 37]], rp('#f4f8ff')); },
    s => { s.ell(38, 50, 4, 4.5, rp('#2a2430'), { flat: true }); s.rect(34, 50, 8, 4, rp('#2a2430')); }, flat(s => { for (let y = 46; y < 54; y++) { s.fix(33, y, '#8a6a42'); s.fix(43, y, '#8a6a42'); } for (let x = 33; x <= 43; x++) s.fix(x, 46, '#8a6a42'); })],
  gloomfen: [s => { s.ell(40, 48, 18, 6, rp('#4a6a5a')); }, flat(s => { for (const [x, y] of [[30, 47], [36, 49], [44, 46], [48, 50]]) { s.fix(x, y, '#8ab8a0'); s.fix(x + 1, y, '#8ab8a0'); } }),
    s => { const r = rp('#4a7a5a'); for (const [x, h] of [[24, 18], [27, 14], [52, 20], [56, 15], [33, 10]]) s.rect(x, 50 - h, 1, h, r); }, s => { const c = rp('#6a4a2a'); for (const [x, h] of [[24, 18], [52, 20], [33, 10]]) s.ell(x, 50 - h, 1.4, 3, c); },
    flat(s => { for (const [x, y] of [[40, 30], [45, 26], [36, 27]]) { s.fix(x, y, '#c8ff9a'); s.fix(x + 1, y, '#8ad06a'); } })],
  emberfall: [s => { s.poly([[20, 54], [34, 28], [46, 28], [60, 54]], rp('#5a4a44')); }, s => { s.poly([[34, 28], [46, 28], [43, 31], [37, 31]], rp('#ff8a3a')); },
    flat(s => { for (const [x0, d] of [[38, 1], [42, -1]]) for (let i = 0; i < 18; i++) s.fix(x0 - Math.round(i * .5 * d) + (i % 3 === 0 ? d : 0), 31 + i, i % 4 === 0 ? '#ffd04a' : '#e8582a'); }),
    flat(s => { for (const [x, y] of [[38, 22], [41, 18], [44, 23], [36, 17], [40, 25]]) s.fix(x, y, y < 20 ? '#ffd04a' : '#ff8a3a'); s.fix(40, 15, '#9a8a8a'); s.fix(42, 13, '#8a7a7a'); })],
  skyreach: [s => { s.rect(37, 24, 6, 28, rp('#c8c0d8')); s.poly([[35, 25], [40, 14], [45, 25]], rp('#5a6ab8')); }, flat(s => { s.fix(39, 30, '#ffe8a0'); s.fix(39, 31, '#ffe8a0'); s.fix(39, 38, '#ffe8a0'); }),
    s => { const c = rp('#e8f0f8'); s.ell(28, 46, 8, 4, c); s.ell(36, 50, 9, 4, c); s.ell(51, 48, 9, 4.5, c); s.ell(56, 42, 5, 3, c); }, flat(s => { s.fix(24, 30, '#9fd8ff'); s.fix(56, 28, '#9fd8ff'); s.fix(25, 30, '#ffffff'); })],
  hollow: [s => { const c = rp('#5a4a6a'); s.rect(36, 24, 22, 18, c); s.rect(34, 18, 6, 24, c); s.rect(54, 18, 6, 24, c); }, flat(s => { for (const x of [34, 36, 38, 54, 56, 58]) s.fix(x, 17, '#5a4a6a'); s.fix(46, 32, '#8a5ad8'); s.fix(46, 33, '#c8a8ff'); s.fix(36, 26, '#ffd06a'); s.fix(56, 26, '#ffd06a'); for (let y = 35; y < 42; y++) for (let x = 44; x < 50; x++) s.fix(x, y, '#2a2030'); }),
    s => { const g = rp('#8a8a9a'); s.rect(22, 44, 6, 9, g); s.ell(25, 44, 3, 2.4, g); s.rect(31, 47, 5, 6, g); s.rect(42, 48, 2, 6, g); s.rect(40, 50, 6, 2, g); }, flat(s => { for (let x = 20; x <= 59; x++) s.fix(x, 54, '#6a7a4a'); })]
};
const chart = (col, town) => { const p = rp('#e0c890'), rl = rp('#c8a868'), band = rp(col);
  return layers(s => { s.rect(16, 17, 48, 40, p); },
    flat(s => { for (let x = 19; x <= 60; x++) if (x % 3) { s.fix(x, 20, p.lo); s.fix(x, 53, p.lo); } for (let y = 20; y <= 53; y++) if (y % 3) { s.fix(19, y, p.lo); s.fix(60, y, p.lo); }
      for (const [x, y] of [[20, 23], [58, 50], [24, 52], [55, 22], [30, 21]]) s.fix(x, y, p.hi); }),
    ...(CHART_MARK[town] || CHART_MARK.willowbrook),
    flat(s => { const r = '#c8483c'; for (const [x, y] of [[21, 49], [22, 51], [24, 53], [27, 54], [30, 55]]) s.fix(x, y, r); for (const [a, b] of [[0, 0], [1, 1], [2, 2], [2, 0], [0, 2]]) s.fix(54 + a, 52 + b, r); }),
    flat(s => { const c = '#6a4a2a'; s.fix(57, 19, c); s.fix(57, 20, '#c8483c'); s.fix(57, 22, c); s.fix(57, 23, c); s.fix(55, 21, c); s.fix(56, 21, c); s.fix(58, 21, c); s.fix(59, 21, c); s.fix(57, 21, '#3a2a1a'); }),
    s => { s.rect(11, 14, 6, 46, rl); s.rect(63, 14, 6, 46, rl); },
    s => { s.rect(11, 34, 6, 5, band); s.rect(63, 34, 6, 5, band); },
    flat(s => { for (const x0 of [11, 63]) { for (let y = 15; y < 59; y++) if (y < 34 || y > 38) { s.fix(x0 + 1, y, rl.gl); s.fix(x0 + 4, y, rl.lo); } s.fix(x0 + 2, 14, rl.out); s.fix(x0 + 3, 14, rl.out); } s.fix(12, 35, band.gl); s.fix(64, 35, band.gl); }));
};
const shallowRefit = () => { const w = rp('#9d714c'), keel = rp('#e5bd86'), nail = metal('#c87a4a'), hull = [[10, 29], [30, 31], [52, 30], [65, 24], [69, 21], [66, 33], [57, 44], [45, 50], [22, 50], [13, 43], [11, 35]];
  return layers(s => { s.poly(hull, w); each((x, y) => { const p = s.at(x, y); if (!p || p.r !== w) return; for (const k of [1, 2, 3]) { const yy = 30 + k * 5 - (x > 48 ? (x - 48) * .42 * (1 - k * .18) : 0); if (Math.abs(y + .5 - yy) < .55) s.tone(x, y, w, 1); } }); },
    flat(s => { for (let x = 14; x < 60; x += 7) for (const k of [1, 2]) { const yy = 30 + k * 5 - (x > 48 ? (x - 48) * .42 * (1 - k * .18) : 0); s.fix(x, Math.round(yy) - 2, nail.hi); } }),
    s => { s.poly([[10, 28], [30, 30], [52, 29], [65, 23], [70, 19], [70, 22], [66, 26], [52, 32], [30, 33], [10, 31]], rp('#7a5236')); },
    s => { s.poly([[20, 50], [47, 50], [44, 54], [23, 54]], keel); },
    flat(s => { for (let x = 25; x < 44; x += 5) s.fix(x, 52, '#a07a4a'); s.fix(22, 51, WHITE); s.fix(23, 51, WHITE); }),
    s => { s.rect(38, 60, 14, 3, rp('#c8a070')); },
    s => { s.rect(52, 56, 9, 10, rp('#8a6a42')); },
    flat(s => { s.fix(53, 57, '#d8b888'); s.fix(54, 57, '#d8b888'); for (let y = 58; y < 65; y += 3) s.fix(57, y, '#6a4a2a'); }));
};

/* ---------- arrows: three in a sheaf, each metal its own head, fletching, shaft and whipping ---------- */
const HEAD = {
  leaf: vt => [[0, vt], [2.8, vt + 6], [1.4, vt + 10.5], [-1.4, vt + 10.5], [-2.8, vt + 6]],
  plain: vt => [[0, vt], [3.2, vt + 9.5], [-3.2, vt + 9.5]],
  barbed: vt => [[0, vt], [3.2, vt + 7.5], [4.4, vt + 12], [1.2, vt + 9.5], [-1.2, vt + 9.5], [-4.4, vt + 12], [-3.2, vt + 7.5]],
  bodkin: vt => [[0, vt], [1.9, vt + 4.5], [1.9, vt + 11], [-1.9, vt + 11], [-1.9, vt + 4.5]],
  broad: vt => [[0, vt], [5, vt + 8.5], [4.4, vt + 12.5], [1.2, vt + 10], [-1.2, vt + 10], [-4.4, vt + 12.5], [-5, vt + 8.5]],
  crystal: vt => [[0, vt], [2.8, vt + 4], [2.8, vt + 9], [0, vt + 12.5], [-2.8, vt + 9], [-2.8, vt + 4]],
  star: vt => [[0, vt - 1], [1.3, vt + 3.6], [5, vt + 5.2], [1.3, vt + 6.8], [0, vt + 11.5], [-1.3, vt + 6.8], [-5, vt + 5.2], [-1.3, vt + 3.6]]
};
const ARROW = {
  bronze: { head: 'leaf', fl: '#f2ead8', shaft: '#b8905a', vanes: 2, wrap: '#7a3a28', col: '#c58a5a' },
  iron: { head: 'plain', fl: '#9a9aa4', shaft: '#a07a4f', vanes: 3, wrap: '#3a3030', col: '#9aa3ad' },
  steel: { head: 'barbed', fl: '#f4f4f4', shaft: '#8a6440', vanes: 2, wrap: '#c8483c', col: '#cdd5dc' },
  mithril: { head: 'bodkin', fl: '#4a6ad8', shaft: '#c8a070', vanes: 3, wrap: '#e8e0cc', col: '#6c7fe0' },
  adamant: { head: 'broad', fl: '#3a9a5a', shaft: '#6a4a30', vanes: 3, wrap: '#d8b84a', col: '#4fbf7a' },
  rune: { head: 'crystal', fl: '#2a8a9a', shaft: '#3a3a4a', glow: '#d8ffff', vanes: 2, wrap: '#46c8d8', col: '#46c8d8' },
  astral: { head: 'star', fl: '#9a7ae8', shaft: '#e8dcc0', glow: '#ffffff', vanes: 3, wrap: '#c8b0ff', col: '#e2d4ff' },
  voidsteel: { head: 'crystal', fl: '#3a2a5a', shaft: '#2a2030', glow: '#7affd8', vanes: 3, wrap: '#5a3f8a', col: '#5a3f8a', metal: '#3a2a4a' },
  starmetal: { head: 'broad', fl: '#f4e8b0', shaft: '#fff8e0', glow: '#8ac8ff', vanes: 2, wrap: '#d8a848', col: '#f2e6b0' }
};
const arrows = (key, col) => { const a = ARROW[key], m = metal(a.metal || col), sh = rp(a.shaft), fl = rp(a.fl), fl2 = rp(mix(a.fl, '#1a1838', .22)), wr = rp(a.wrap), L = [];
  const base = xf(40, 42, 45);
  for (const [du, dv, n] of [[-8, 2, 0], [8, -1, 1], [0, 3, 2]]) {
    const X = xf(...base.to(du, dv), 45), vt = -30 + n * 2, P = HEAD[a.head](vt), vb = vt + 12;
    L.push(s => { for (let k = 0; k < a.vanes; k++) for (const sd of [-1, 1]) { const v0 = 15 + k - (a.vanes - 2) * 1.5; plate(s, X, (u, v) => inPoly(u, v, [[sd * 1, v0 - 2], [sd * 4.6, v0 + 2.5], [sd * 4.6, v0 + 11], [sd * 1, v0 + 10]]), sd < 0 ? fl : fl2); } });
    L.push(s => stick(s, X, vb - 1, 27, 1.2, sh, 'wood', n + 1));
    L.push(s => plate(s, X, (u, v) => Math.abs(u) <= 1.5 && ((v >= vb - 1 && v <= vb + 2.5) || (v >= 23 && v <= 25.5)), wr));
    L.push(s => plate(s, X, (u, v) => inPoly(u, v, P), m, { shade: (u, v, lv) => (lv === 2 && u > .4) ? 1 : (lv === 2 && u < -.4 && u > -1.6) ? 3 : null }));
    L.push(flat(s => { s.fix(...at(X, 0, 27.5), '#2a1c1f'); for (let v = 17; v <= 24; v += 2) s.fix(...at(X, -2.6, v + (a.vanes - 2)), fl.lo);
      if (a.glow) sparkle(s, ...X.to(0, vt + 5), a.glow, mix(a.glow, col, .5)); }));
  }
  return layers(...L);
};

/* ---------- registry: every id of the batch, its item's colour read when it is drawn ---------- */
const ART = {};
for (const fam of Object.keys(FAMILY)) ORDER.forEach((tier, t) => { const id = `tool_${fam}_${tier}`; ART[id] = () => FAMILY[fam](t, colOf(id, TCOL[t])); });
for (const town of Object.keys(CHART_MARK)) { const id = 'chart_' + town; ART[id] = () => chart(colOf(id, '#c8a868'), town); }
for (const k of Object.keys(ARROW)) { const id = 'arrow_' + k; ART[id] = () => arrows(k, colOf(id, ARROW[k].col)); }
ART.tool_handsaw = handsaw;
ART.survey_frame = () => surveyFrame(colOf('survey_frame', '#c2aa77'));
ART.training_frame = () => trainingFrame(colOf('training_frame', '#a77c55'));
ART.irrigation_frame = () => irrigationFrame(colOf('irrigation_frame', '#689e9d'));
ART.workshop_jig = () => workshopJig(colOf('workshop_jig', '#716c9d'));
ART.shallow_refit = shallowRefit;
for (const id of Object.keys(ART)) A.ITEM_BIG[id] = ART[id];
A.ITEM_BIG_tools = Object.keys(ART);
})();
