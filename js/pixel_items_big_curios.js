/* Idlewick pixel art: curios on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"); see
   js/pixel_items_big.js. The rare finds of the gathering spots (D.DEPTH_RARE, js/depth.js), first half: the golden fish,
   the petrified tree hearts (and the silk-flax sheaf), the starlit geodes, the thieving marks' lost cameos and the
   first golden hunting trophies. Each keeps the subject and colours of its 16 x 16 sprite (depth.js draws those): a
   golden fish is its own species from its fishing drawing (A.fishPortrait) cast in gold with glinting scales; a heart
   is a petrified log of that tree lying corner to corner, its bark in that tree's stone with the tree's own mark (birch
   dashes, palm scars, mangrove roots, ember cracks...) and its cut end ringed round an amber heart; a geode is a rock
   cracked open on a starry blue hollow, its crystals and rind in that ore's colour and habit; a cameo is a sitter in
   cream relief on a coloured field in a beaded, studded or twisted metal frame, each sitter in their own hat, hood,
   helm or crown; a trophy is the animal's golden head on a wooden plaque. Light from the top left, five-step ramps,
   round forms sphere-lit, each part drawn on its own layer and outlined there in its material's darkest colour. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, D = Q && Q.data; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, mix, lum, sphere } = A, rp = (c, o) => ramp(c, o), N = 64;
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---------- layers: each drawn and outlined on its own, later ones on top ---------- */
/* a layer is fn(s) (outlined), { f, outline: false } (fixed details) or { arr } (finished colours) */
const fromArr = out => { const s = Spr(N, N); s.render = () => out.slice(); return s; };
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; let c; if (l.arr) c = l.arr; else { const f = l.f || l, t = Spr(N, N); f(t); c = t.render(l.outline === false ? { outline: false } : undefined); } c.forEach((v, i) => { if (v) out[i] = v; }); }
  return fromArr(out);
}
const flat = f => ({ f, outline: false });
/* a four-point sparkle: a white core, arms of length n in c fading to c2 */
const star = (s, x, y, n, c = '#fff2b0', c2 = '#e8b84a') => { s.fix(x, y, '#fffdf2'); for (let i = 1; i <= n; i++) { const k = i === n && n > 1 ? c2 : c; s.fix(x + i, y, k); s.fix(x - i, y, k); s.fix(x, y + i, k); s.fix(x, y - i, k); } if (n > 2) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) s.fix(x + a, y + b, c2); };
/* sparkles placed only on empty pixels of a finished picture */
const sparkleOn = (out, pts) => { const t = Spr(N, N); pts.forEach(([x, y, n, c, c2]) => star(t, x, y, n, c, c2)); t.render({ outline: false }).forEach((v, i) => { if (v && !out[i]) out[i] = v; }); return out; };
const bbox = out => { let x0 = N, y0 = N, x1 = -1, y1 = -1; out.forEach((v, i) => { if (!v) return; const x = i % N, y = (i / N) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); return { x0, y0, x1, y1 }; };
const clampP = (v, a = 3, b = N - 4) => Math.max(a, Math.min(b, Math.round(v)));

/* ================= golden fish: the species' fishing drawing cast in gold ================= */
const GOLD_D = '#9a5e18', GOLD_M = '#e0a62a', GOLD_P = '#f8dc76';
const goldOf = (c, tint) => { const L = lum(c), g = L < 95 ? mix(GOLD_D, GOLD_M, L / 95) : L < 185 ? mix(GOLD_M, GOLD_P, (L - 95) / 90) : mix(GOLD_P, '#fff4c8', Math.min(.6, (L - 185) / 70)); return mix(g, tint, .12); };
function goldFish(id) {
  const src = A.fishPortrait && A.fishPortrait(id); if (!src) return null;
  const tint = (D.ITEMS['raw_' + id] || {}).col || GOLD_M, s = Spr(N, N), memo = new Map(), W = src.w;
  const gr = r => { if (!memo.has(r)) memo.set(r, rp(goldOf(r.base, tint), { hi: .42, gl: .76 })); return memo.get(r); };
  for (let y = 0; y < Math.min(N, src.h); y++) for (let x = 0; x < Math.min(N, W); x++) { const p = src.px[y * W + x]; if (!p) continue;
    if (p.fix) { const L = lum(p.fix); s.fix(x, y, L < 60 ? '#2a1206' : L > 238 ? '#fffbea' : goldOf(p.fix, tint)); }
    else s.px[y * N + x] = { r: gr(p.r), fix: null, lv: p.lv }; }
  /* glinting scales: a staggered lattice of lit pixels on the inner body, a shadowed one under each */
  const inner = (x, y) => { const p = s.at(x, y); return p && !p.fix && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const q = s.at(x + a, y + b); return q && q.r === p.r; }); };
  for (let y = 2; y < N - 2; y += 4) for (let x = 2; x < N - 2; x++) if ((x + (y % 8 ? 3 : 0)) % 6 === 0 && inner(x, y) && inner(x + 1, y)) { const p = s.at(x, y); s.tone(x, y, p.r, Math.min(4, (p.lv ?? 2) + 1)); s.tone(x + 1, y, p.r, Math.min(4, (p.lv ?? 2) + 1)); }
  /* centred across the canvas so the outline closes round the snout */
  const out0 = s.render(), b0 = bbox(out0); if (b0.x1 < 0) return null;
  const sh = Math.round((b0.x0 + (N - 1 - b0.x1)) / 2) - b0.x0, out = new Array(N * N).fill(null);
  out0.forEach((v, i) => { const x = i % N + sh; if (v && x >= 0 && x < N) out[((i / N) | 0) * N + x] = v; });
  const b = bbox(out), r = rng(hash(id));
  /* sparkles round the fish, the biggest at the top left where the light comes from */
  return fromArr(sparkleOn(out, [[clampP(b.x0 + 2 + r() * 6), clampP(b.y0 - 4 - r() * 3), 3], [clampP(b.x1 - 3 - r() * 6), clampP(b.y0 - 3 - r() * 4), 2], [clampP(b.x1 + 3), clampP(b.y1 + 2), 1], [clampP((b.x0 + b.x1) / 2 + (r() - .5) * 10), clampP(b.y1 + 5 + r() * 3), 1]]));
}

/* ================= petrified hearts: a log of the tree turned to stone, its cut end ringed round an amber heart ================= */
/* r: radius, len: how long, bark: the pattern of the tree's bark, extra: the tree's own mark */
const WOOD = {
  normal: { r: 10, len: 1, bark: 'knots' }, oak: { r: 11.5, len: .95, bark: 'furrow', extra: 'acorn' }, willow: { r: 9.5, len: 1, bark: 'soft', extra: 'willow' },
  maple: { r: 10, len: 1, bark: 'plates', extra: 'sap' }, yew: { r: 9.5, len: .95, bark: 'flake', extra: 'stub' }, magic: { r: 10, len: 1, bark: 'smooth', extra: 'runes' },
  birch: { r: 9, len: 1.02, bark: 'birch' }, elder: { r: 9, len: .9, bark: 'cork', hollow: true }, gloomwood: { r: 10.5, len: 1, bark: 'furrow', extra: 'moss' },
  hazel: { r: 7.5, len: 1.05, bark: 'lenticel', extra: 'catkin' }, ash: { r: 9.5, len: 1, bark: 'diamond' }, palm: { r: 8.5, len: 1.05, bark: 'palm' },
  cedar: { r: 10, len: 1, bark: 'string' }, pine: { r: 10, len: 1, bark: 'plates', extra: 'resin' }, mangrove: { r: 9, len: .92, bark: 'soft', extra: 'roots' },
  cinderbark: { r: 10.5, len: 1, bark: 'furrow', extra: 'ember' }, windpine: { r: 9.5, len: 1, bark: 'spiral', extra: 'wind' }, wraithbark: { r: 9.5, len: 1, bark: 'smooth', extra: 'wraith' },
};
const AMBER = rp('#e88a1e', { hi: .45, gl: .8 });
const md = (v, m) => ((v % m) + m) % m;
function petrified(id) {
  const node = D.NODE['wood:' + id], cfg = WOOD[id]; if (!node || !cfg) return null;
  const col = node.col, R = cfg.r, r = rng(hash('wood' + id));
  const stone = rp(mix('#958b80', col, .42)), face = rp(mix(mix('#c8bca8', col, .3), '#fff2c8', .12)), rings = rp(mix(face.base, '#5a4838', .35));
  const P0 = [16, 45], ang = -.69, ux = Math.cos(ang), uy = Math.sin(ang), nx = uy, ny = -ux, L = 40 * cfg.len;
  const ptAt = (al, ac) => [P0[0] + ux * al + nx * ac, P0[1] + uy * al + ny * ac];
  const coords = (x, y) => { const px = x + .5 - P0[0], py = y + .5 - P0[1]; return [px * ux + py * uy, px * nx + py * ny]; };
  const jag = ac => 1.6 * Math.sin(ac * 1.1 + 1) + 1.1 * Math.sin(ac * 2.3);
  const bodyL = s => each((x, y) => { const [al, ac] = coords(x, y); if (al < 0 || Math.abs(ac) > R || al > L + jag(ac)) return;
    const k = ac / R, b = cfg.bark; let lv = k > .78 ? 3 : k > .42 ? 4 : k > 0 ? 3 : k > -.5 ? 2 : 1, cut = 0;
    if (b === 'furrow') cut = md(ac + 1.8 * Math.sin(al * .3), 3.6) < 1.1 ? 2 : 0;
    else if (b === 'knots') cut = md(ac + 1.2 * Math.sin(al * .4 + ac * .2), 4.6) < .9 ? 1 : 0;
    else if (b === 'soft') cut = md(ac + 2.4 * Math.sin(al * .18), 5) < .9 ? 1 : 0;
    else if (b === 'plates') cut = md(ac + (Math.floor(al / 5) % 2) * 2, 4) < .9 || md(al, 5) < .9 ? 1 : 0;
    else if (b === 'flake') cut = md(al * .7 + ac * 1.3, 6) < 1 ? 1 : 0;
    else if (b === 'cork') cut = md(ac + 1.6 * Math.sin(al * .9), 3) < .9 ? 1 : 0;
    else if (b === 'string') cut = md(ac + .5 * Math.sin(al * .25), 2.2) < .8 ? 1 : 0;
    else if (b === 'diamond') cut = Math.abs(md(al + ac, 5) - 2.5) < .5 || Math.abs(md(al - ac, 5) - 2.5) < .5 ? 1 : 0;
    else if (b === 'spiral') cut = md(al * .6 - ac, 5) < 1.1 ? 1 : 0;
    else if (b === 'palm') cut = md(al, 4.2) < 1.1 ? 2 : 0;
    else if (b === 'lenticel') cut = Math.round(al) % 5 === 0 && Math.round(ac) % 4 === 0 ? 2 : 0;
    s.tone(x, y, stone, Math.max(1, lv - cut)); });
  /* the bark's fixed marks: birch dashes, palm diamonds */
  const marks = s => {
    if (cfg.bark === 'birch') for (let al = 4; al < L - 2; al += 3.5) { const ac0 = (r() - .5) * R * 1.2, len = 2 + r() * 4; for (let j = 0; j < len; j++) { const ac = ac0 + j - len / 2, [x, y] = ptAt(al + (j % 2) * .4, ac); if (Math.abs(ac) < R - 1) s.fix(Math.round(x - .5), Math.round(y - .5), '#3a3434'); } }
    if (cfg.bark === 'palm') for (let al = 2; al < L; al += 4.2) for (let ac = -R + 2; ac < R - 1; ac += 3) { const [x, y] = ptAt(al + 2, ac + 1.5); s.fix(Math.round(x - .5), Math.round(y - .5), stone.gl); }
  };
  /* the cut face at the near end: rings round an amber heart, a crack or two running out */
  const ru = R * .44;
  const faceL = s => each((x, y) => { const [al, ac] = coords(x, y), a = al / ru, b = ac / R, rho = Math.hypot(a, b); if (rho > 1) return;
    if (rho > .86) { s.tone(x, y, stone, b > .3 ? 3 : b < -.4 ? 1 : 2); return; }
    const band = Math.floor(rho * R * .85 + .8 * Math.sin(Math.atan2(b, a) * 3)) % 2;
    s.tone(x, y, band ? rings : face, b > .25 ? 3 : b < -.45 ? 1 : 2); });
  const heartL = s => { const [hx, hy] = ptAt(0, 0); if (cfg.hollow) s.ell(hx - .5, hy - .5, 2.6, 3.4, rp('#3a2c26'), { flat: true });
    s.ell(hx - .5 + (cfg.hollow ? .5 : 0), hy - .5 + (cfg.hollow ? .6 : 0), cfg.hollow ? 1.6 : 2.6, cfg.hollow ? 2 : 3.4, AMBER); };
  const faceMarks = flat(s => { const [hx, hy] = ptAt(0, 0); s.fix(Math.round(hx - 2), Math.round(hy - 3), '#fffae0');
    for (const k of [1, -1]) for (let i = 4; i < R - 2; i++) { const [x, y] = ptAt(k * .6 * Math.sin(i), k * i); if (i % 3 !== 1) s.fix(Math.round(x - .5), Math.round(y - .5), rings.lo); } });
  /* amber seams in the bark */
  const amberL = flat(s => { for (let i = 0; i < 4; i++) { const al = 8 + r() * (L - 14), ac = (r() - .2) * R * 1.1, [x, y] = ptAt(al, ac), X = Math.round(x - .5), Y = Math.round(y - .5);
    s.fix(X, Y, AMBER.hi); s.fix(X + 1, Y, AMBER.base); s.fix(X, Y + 1, AMBER.base); s.fix(X + 1, Y + 1, AMBER.lo); if (i === 0) s.fix(X, Y, AMBER.gl); } });
  const ex = extraFor(cfg.extra, { ptAt, R, L, stone, col });
  const out = layers(...(ex.under || []), bodyL, flat(marks), ...(ex.over || []), faceL, heartL, faceMarks, amberL, ...(ex.top || [])).render();
  const b = bbox(out);
  return fromArr(sparkleOn(out, [[clampP(b.x0 + 2), clampP(b.y0 + 4), 3, '#ffe4b0', '#e88a1e'], [clampP(b.x1 - 1), clampP(b.y1 - 6), 1, '#ffe4b0', '#e88a1e']]));
}
/* each tree's own mark: twigs, roots, moss, runes, embers */
function extraFor(kind, o) {
  const { ptAt, R, L, stone } = o, P = (al, ac) => ptAt(al, ac).map(v => v - .5), leafStone = rp(mix('#8e9a84', o.col, .35));
  switch (kind) {
    case 'acorn': return { over: [s => { const [x, y] = P(L * .62, R - 1), cup = rp('#7a6a58'), nut = rp(mix('#a89a84', '#b58a52', .4)); s.ell(x + 1, y - 3, 3, 3.6, nut); s.ell(x + 1, y - 5.5, 3.6, 1.8, cup, { flat: true }); s.dot(Math.round(x + 1), Math.round(y - 8), cup); }] };
    case 'willow': return { under: [s => { const [x, y] = P(L - 4, R - 2); for (let i = 0; i < 14; i++) s.dot(Math.round(x + i * .9), Math.round(y - 6 + i * i * .07), stone); for (const t of [3, 6, 9, 12]) s.ell(x + t * .9 + 1, y - 4 + t * t * .07 + 1.6, 1, 2.4, leafStone, { flat: true }); }] };
    case 'sap': return { top: [flat(s => { for (let i = 0; i < 9; i++) { const [x, y] = P(L * .45 + i * .3, R - 2 - i * .9); s.fix(Math.round(x), Math.round(y), i < 3 ? AMBER.gl : AMBER.hi); s.fix(Math.round(x) + 1, Math.round(y), AMBER.base); } })] };
    case 'stub': return { over: [s => { const [x, y] = P(L * .55, R - 1); s.poly([[x - 2.5, y + 2], [x - 1, y - 7], [x + 3, y - 7.5], [x + 3.5, y + 2]], stone); s.ell(x + 1, y - 7.5, 2.4, 1.4, rp(mix(stone.base, '#fff2c8', .2)), { flat: true }); }] };
    case 'runes': return { top: [flat(s => { const glyphs = [[[0, 0], [0, 1], [0, 2], [1, 0], [2, 1]], [[0, 0], [1, 1], [2, 2], [0, 2], [2, 0]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]];
      glyphs.forEach((g, k) => { const [x, y] = P(12 + k * 9, (k - 1) * 2.4); g.forEach(([a, b]) => s.fix(Math.round(x + a), Math.round(y + b), '#d8c8ff')); s.fix(Math.round(x + 1), Math.round(y + 1), '#ffffff'); s.fix(Math.round(x - 1), Math.round(y - 1), '#a890f0'); }); })] };
    case 'moss': return { top: [s => { const m = rp('#5a7a4a'); for (let k = 0; k < 5; k++) { const [x, y] = P(8 + k * 6.5, -R + 1), n = 3 + ((k * 7) % 4); for (let i = 0; i < n; i++) s.dot(Math.round(x + (i % 2) * .5), Math.round(y + i), m); s.dot(Math.round(x) + 1, Math.round(y), m); } }] };
    case 'catkin': return { top: [s => { const c = rp('#c8b86a'); for (const al of [L * .4, L * .72]) { const [x, y] = P(al, -R); for (let i = 0; i < 6; i++) s.dot(Math.round(x + (i % 2)), Math.round(y + 1 + i), c); s.dot(Math.round(x) + 1, Math.round(y) + 2, c); } }] };
    case 'resin': return { top: [s => { const [x, y] = P(L * .5, -R + 1); s.ell(x, y + 2.5, 1.8, 2.4, AMBER); s.ell(x + 7, y + 1.5, 1.3, 1.6, AMBER); }] };
    case 'roots': return { under: [s => { for (const [al, dx, len] of [[L * .3, -1, 11], [L * .52, 1, 13], [L * .74, 2, 14], [L * .9, 3, 10]]) { const [x, y] = P(al, -R + 2); for (let i = 0; i < len; i++) { const X = Math.round(x + dx * i * .3 + Math.sin(i * .5) * .8), Y = Math.round(y + i); s.dot(X, Y, stone); s.dot(X + 1, Y, stone); } } }] };
    case 'ember': return { top: [flat(s => { for (const [al0, ac0] of [[6, 3], [16, -4], [26, 2], [33, -2]]) { let ac = ac0; for (let i = 0; i < 7; i++) { ac += (i % 2 ? 1 : -1) * .9; const [x, y] = P(al0 + i, ac); s.fix(Math.round(x), Math.round(y), i % 3 === 1 ? '#ffd060' : '#e04a18'); } } })] };
    case 'wind': return { top: [flat(s => { for (const [x0, y0, n] of [[34, 6, 10], [40, 10, 8], [10, 18, 7]]) for (let i = 0; i < n; i++) s.fix(x0 + i, y0 + Math.round(Math.sin(i * .7) * 1.2), i < n * .6 ? '#d8e8f8' : '#a8bcd4'); })] };
    case 'wraith': return { top: [flat(s => { for (const [x0, y0, n] of [[30, 12, 10], [44, 4, 9], [20, 22, 7]]) for (let i = 0; i < n; i++) { if (i % 4 === 3) continue; s.fix(x0 + Math.round(Math.sin(i * .8) * 1.6), y0 - i + 8, i < n / 2 ? '#e8f0ff' : '#a8b8e8'); } })] };
    default: return { over: [s => { const [x, y] = P(L * .58, -R * .2); s.ell(x, y, 2.6, 1.8, rp(mix(stone.base, '#2a2438', .35)), { flat: true }); s.ell(x - .5, y - .5, 1.2, .8, stone, { flat: true }); }] };
  }
}
/* the silk-flax sheaf: lustrous fibres fanned out above a gold ribbon, the blue flowers still on some stems */
function silkFlax() {
  const fibre = rp('#eee0b8', { hi: .45, gl: .8 }), fibre2 = rp('#d8c49a'), ribbon = rp('#d8a232', { hi: .42, gl: .74 });
  const tipAt = i => { const t = i / 16; return [11 + t * 42, 9 + (2 * t - 1) ** 2 * 12]; };
  /* each strand bows from its cut end through the waist under the ribbon out to its tip */
  const stalks = s => { for (let i = 0; i < 17; i++) { const t = i / 16, xb = 22 + t * 20, xw = 29 + t * 6, [xt, yt] = tipAt(i), m = i % 3 === 1 ? fibre2 : fibre;
    for (let y = Math.round(yt); y <= 59; y++) { const x = y > 37 ? xw + (xb - xw) * ((y - 37) / 22) ** 1.3 : xw + (xt - xw) * ((37 - y) / (37 - yt)) ** 1.6; s.dot(Math.round(x), y, m); s.dot(Math.round(x) + (t < .5 ? -1 : 1) * (y < 37 && y > yt + 2 ? 1 : 0), y, m); } } };
  const tie = s => { s.rect(23, 34, 19, 5, ribbon); s.ell(32, 36.5, 3, 2.6, ribbon); s.poly([[30, 38], [25, 47], [28, 47], [32, 39]], ribbon); s.poly([[34, 38], [39, 46], [36, 47], [32, 39]], ribbon); };
  const heads = s => { const bud = rp('#c8a860'), fl = rp('#6a8ae0'); for (let i = 0; i < 17; i += 2) { const [x, y] = tipAt(i); if (i % 4 === 0) s.ell(x, y - 2, 1.8, 1.8, fl); else s.ell(x, y - 1.5, 1.2, 1.8, bud); } };
  const sheen = flat(s => { for (let y = 18; y < 58; y += 3) s.fix(y < 37 ? 30 - Math.round((37 - y) * .25) : 30 - Math.round((y - 37) * .2), y, '#fffbe8'); s.fix(26, 35, ribbon.gl); s.fix(27, 35, ribbon.gl); for (let i = 0; i < 17; i += 4) { const [x, y] = tipAt(i); s.fix(Math.round(x), Math.round(y - 2), '#dce8ff'); } });
  const out = layers(stalks, tie, heads, sheen).render();
  return fromArr(sparkleOn(out, [[8, 6, 3], [56, 10, 2], [50, 52, 1]]));
}

/* ================= starlit geodes: a rock cracked open on a starry blue hollow ================= */
/* each ore's crystal habit: prisms, tall points, cubes, shards, nuggets, round knobs, stars, spots */
const ORE = {
  copper: 'prism', tin: 'cube', iron: 'cube', coal: 'shard', gold: 'nugget', mithril: 'prism', adamant: 'prism', runite: 'tall', silver: 'nugget', astralite: 'star', voidstone: 'round',
  flint: 'shard', quartz: 'tall', amber: 'round', jet: 'shard', jade: 'round', bloodstone: 'spot', moonstone: 'round', bogiron: 'nugget', obsidian: 'shard', skyglass: 'tall', nullite: 'round',
};
function geode(id) {
  const node = D.NODE['mine:' + id], habit = ORE[id]; if (!node || !habit) return null;
  const col = node.col, h = hash('geode' + id), r = rng(h), ph = [r() * 6, r() * 6, r() * 6];
  const rind = rp(mix('#857a70', col, .3)), cortex = rp(mix(col, '#efeaf4', .55)), cortex2 = rp(mix(col, '#a49cb4', .45)), sky = rp('#24307a', { hi: .3, gl: .55 }), xt = rp(col, { hi: .42, gl: .78 });
  const cx = 32, cy = 38, rr = th => 1 + .07 * Math.sin(3 * th + ph[0]) + .05 * Math.sin(5 * th + ph[1]) + .04 * Math.sin(8 * th + ph[2]);
  const rindL = s => each((x, y) => { const dx = (x + .5 - cx) / 27.5, dy = (y + .5 - cy) / 21, k = rr(Math.atan2(dy, dx)); if (Math.hypot(dx, dy) / k > 1) return;
    let lv = sphere(dx / k * .95, dy / k * .95); if ((x * 3 + y * 5 + Math.round(ph[0] * 5)) % 11 === 0 && lv > 1) lv--; s.tone(x, y, rind, lv); });
  /* the broken face: an agate band ringing the hollow */
  const fx = 31, fy = 37, frx = 21.5, fry = 16, fr = th => 1 + .05 * Math.sin(4 * th + ph[1]) + .04 * Math.sin(7 * th + ph[0]);
  const polar = (x, y) => { const dx = (x + .5 - fx) / frx, dy = (y + .5 - fy) / fry; return [Math.hypot(dx, dy) / fr(Math.atan2(dy, dx)), dx, dy]; };
  const faceL = s => each((x, y) => { const [d, dx, dy] = polar(x, y); if (d > 1) return;
    if (d > .74) { s.tone(x, y, Math.floor(d * 22) % 2 ? cortex2 : cortex, dy < -.3 ? 3 : dx > .5 ? 1 : 2); return; }
    s.tone(x, y, sky, dy < -.35 ? 1 : (dx > .15 && dy > .1) ? 3 : 2); });
  /* crystals round the rim, pointing in */
  const xtals = s => { const n = habit === 'tall' ? 11 : ['cube', 'nugget', 'round', 'spot'].includes(habit) ? 16 : 13;
    for (let i = 0; i < n; i++) { const th = (i + r() * .5) / n * Math.PI * 2, bx = fx + Math.cos(th) * frx * .74 * fr(th), by = fy + Math.sin(th) * fry * .74 * fr(th), ix = -Math.cos(th), iy = -Math.sin(th) * fry / frx;
      const len = (habit === 'tall' ? 8.5 : habit === 'shard' ? 7.5 : 5.5) * (.75 + r() * .5), w = habit === 'shard' ? 1.6 : habit === 'tall' ? 2.5 : 3, tx = bx + ix * len, ty = by + iy * len, px = -iy, py = ix;
      if (['prism', 'tall', 'shard', 'star'].includes(habit)) s.poly([[bx + px * w, by + py * w], [bx + ix * len * .7 + px * w * .8, by + iy * len * .7 + py * w * .8], [tx, ty], [bx + ix * len * .7 - px * w * .8, by + iy * len * .7 - py * w * .8], [bx - px * w, by - py * w]], xt);
      else if (habit === 'cube') { const c = 2.2 + r() * 1.3; s.rect(Math.round(bx + ix * 2 - c), Math.round(by + iy * 2 - c), Math.round(c * 2), Math.round(c * 2), xt); }
      else { const c = 2.2 + r() * 1.5; s.ell(bx + ix * c, by + iy * c, c, c, xt); } } };
  /* stars in the hollow and the habit's own touch */
  const glow = flat(s => { const r2 = rng(h ^ 99);
    for (let i = 0; i < 9; i++) { const a = r2() * Math.PI * 2, d = r2() * .48; s.fix(Math.round(fx + Math.cos(a) * frx * d), Math.round(fy + Math.sin(a) * fry * d), i % 3 ? '#fff4c0' : '#bcd0ff'); }
    star(s, Math.round(fx + 2), Math.round(fy - 1), 2, '#fff8d8', '#9ab0ff');
    if (habit === 'spot') for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; s.fix(Math.round(fx + Math.cos(a) * frx * .66), Math.round(fy + Math.sin(a) * fry * .66), '#c82a2a'); }
    if (habit === 'star') for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3; s.fix(Math.round(fx + Math.cos(a) * frx * .6), Math.round(fy + Math.sin(a) * fry * .6), '#ffffff'); }
    if (habit === 'nugget') for (let i = 0; i < 4; i++) { const a = i * 1.7; s.fix(Math.round(fx + Math.cos(a) * frx * .7) - 1, Math.round(fy + Math.sin(a) * fry * .7) - 1, '#fffbe0'); } });
  /* pits in the rind */
  const pits = flat(s => { const r3 = rng(h ^ 7); for (let i = 0; i < 14; i++) { const a = r3() * Math.PI * 2, d = .85 + r3() * .12, x = Math.round(cx + Math.cos(a) * 27.5 * d), y = Math.round(cy + Math.sin(a) * 21 * d); if (polar(x, y)[0] > 1.08) s.fix(x, y, rind.lo); } });
  const out = layers(rindL, pits, faceL, xtals, glow).render();
  return fromArr(sparkleOn(out, [[54, 14, 3, '#e8f0ff', '#8aa8ff'], [9, 20, 1, '#e8f0ff', '#8aa8ff'], [48, 6, 1, '#fff4c0', '#c8b060']]));
}

/* ================= lost cameos: a sitter in cream relief on a coloured field in a metal frame ================= */
const METAL = { gold: '#d6a032', silver: '#b8c0cc', rose: '#d08a5a', old: '#a88a3a' };
const CAMEO = {
  villager: { bg: '#3a5a8a', metal: 'gold', rim: 'beads', head: 'bun' }, farmer: { bg: '#3e6e3a', metal: 'rose', rim: 'rope', head: 'straw' },
  dockhand: { bg: '#2a5e6a', metal: 'silver', rim: 'rope', head: 'beanie' }, merchant: { bg: '#7a3a5e', metal: 'gold', rim: 'beads', head: 'feather', gem: '#3a6ae0' },
  dwarf: { bg: '#6a4a32', metal: 'old', rim: 'studs', head: 'miner' }, armoury: { bg: '#4a4e62', metal: 'silver', rim: 'studs', head: 'helm' },
  cultist: { bg: '#6a2626', metal: 'old', rim: 'plain', head: 'hood' }, witch: { bg: '#4e3478', metal: 'gold', rim: 'leaf', head: 'witch' },
  fireguard: { bg: '#8a3c1e', metal: 'gold', rim: 'studs', head: 'plume' }, hoard: { bg: '#245a40', metal: 'gold', rim: 'beads', head: 'dragon', gem: '#e03a3a' },
  farmhand: { bg: '#6a7432', metal: 'rose', rim: 'plain', head: 'cap' }, market: { bg: '#8a6226', metal: 'silver', rim: 'leaf', head: 'scarf' },
  monk: { bg: '#6e6052', metal: 'silver', rim: 'beads', head: 'tonsure' }, vault: { bg: '#262a64', metal: 'gold', rim: 'leaf', head: 'crown', gem: '#e8304a' },
  /* the burglaries' and heists' owners (11 Dec 2026) */
  tollhouse: { bg: '#4a5a2a', metal: 'old', rim: 'studs', head: 'cap' }, millhouse: { bg: '#5a6a8a', metal: 'silver', rim: 'leaf', head: 'straw' },
  granary: { bg: '#7a5a2a', metal: 'old', rim: 'rope', head: 'bun' }, netshack: { bg: '#2a3a4a', metal: 'old', rim: 'plain', head: 'beanie' },
  harbourhouse: { bg: '#2a4a6e', metal: 'gold', rim: 'rope', head: 'tricorn' }, abbot: { bg: '#8a4a2a', metal: 'gold', rim: 'beads', head: 'mitre' },
  strongbox: { bg: '#6a3a2a', metal: 'silver', rim: 'beads', head: 'straw', gem: '#e0b040' }, fairtakings: { bg: '#3a6a3a', metal: 'rose', rim: 'leaf', head: 'feather' },
  harboursafe: { bg: '#1e4a3a', metal: 'silver', rim: 'studs', head: 'tricorn', gem: '#3ac8a0' }, assay: { bg: '#3a3a4a', metal: 'gold', rim: 'beads', head: 'miner' },
  reliquary: { bg: '#3a1e4a', metal: 'old', rim: 'plain', head: 'veil', gem: '#4ad06a' }, countinghouse: { bg: '#5a1e1e', metal: 'gold', rim: 'studs', head: 'bun', gem: '#e8a030' },
  treasury: { bg: '#2a4a7a', metal: 'gold', rim: 'leaf', head: 'mitre', gem: '#3ac8e8' }, lastvault: { bg: '#2a1e3a', metal: 'old', rim: 'studs', head: 'crown', gem: '#6aff6a' },
  steward: { bg: '#4a2a4a', metal: 'silver', rim: 'beads', head: 'scarf', gem: '#e8304a' },
};
A.CAMEO_BG = Object.fromEntries(Object.entries(CAMEO).map(([k, v]) => [k, v.bg])); /* the small cameo uses the same field (js/depth.js) */
const CX = 32, CY = 35, FRX = 15.5, FRY = 20.5;
function cameo(id) {
  const c = CAMEO[id]; if (!c) return null;
  const metal = rp(METAL[c.metal], { hi: .42, gl: .75 }), bg = rp(c.bg), cream = rp('#f2e4c8', { hi: .5, gl: .85 }), cream2 = rp('#d2b88e', { hi: .45, gl: .8 });
  /* the frame: a rounded ring lit like a torus, and the bail on top to hang it from */
  const frameL = s => { each((x, y) => { if (!inE(x, y, CX, CY, FRX + 5.5, FRY + 5.5) || inE(x, y, CX, CY, FRX, FRY)) return;
      const dx = (x + .5 - CX) / (FRX + 5.5), dy = (y + .5 - CY) / (FRY + 5.5), d = Math.hypot(dx, dy), din = FRX / (FRX + 5.5), k = (2 * Math.max(0, Math.min(1, (d - din) / (1 - din))) - 1) * .92;
      s.tone(x, y, metal, sphere(dx / d * k, dy / d * k)); });
    s.ell(CX, 6.5, 4, 3.6, metal); for (const [x, y] of [[31, 6], [32, 6], [31, 7], [32, 7], [30, 6], [33, 6]]) s.erase(x, y); };
  const rimL = flat(s => { const n = { beads: 26, studs: 12, leaf: 18, rope: 44 }[c.rim] || 0;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.round(CX + Math.cos(a) * (FRX + 2.7) - .5), y = Math.round(CY + Math.sin(a) * (FRY + 2.7) - .5), lit = Math.cos(a) * -.55 + Math.sin(a) * -.7 > 0;
      if (c.rim === 'beads') { s.fix(x, y, lit ? metal.gl : metal.hi); s.fix(x + 1, y + 1, metal.lo); }
      else if (c.rim === 'studs') { s.fix(x, y, metal.gl); s.fix(x + 1, y, metal.hi); s.fix(x, y + 1, metal.hi); s.fix(x + 1, y + 1, metal.lo); s.fix(x + 2, y + 1, metal.out); s.fix(x + 1, y + 2, metal.out); }
      else if (c.rim === 'rope') s.fix(x, y, i % 2 ? metal.lo : (lit ? metal.gl : metal.hi));
      else if (c.rim === 'leaf') { s.fix(x, y, lit ? metal.gl : metal.hi); s.fix(x + Math.round(Math.cos(a + 1.6)), y + Math.round(Math.sin(a + 1.6)), metal.lo); } }
    if (c.rim === 'plain') each((x, y) => { if (inE(x, y, CX, CY, FRX + 3.2, FRY + 3.2) && !inE(x, y, CX, CY, FRX + 2.2, FRY + 2.2)) s.fix(x, y, ((x + .5 - CX) * -.55 + (y + .5 - CY) * -.7) > 0 ? metal.hi : metal.lo); }); });
  /* the sunk field: shaded under its top-left lip, lit at the bottom right */
  const fieldL = s => each((x, y) => { if (!inE(x, y, CX, CY, FRX, FRY)) return; const nx = (x + .5 - CX) / FRX, ny = (y + .5 - CY) / FRY, rim = !inE(x, y, CX, CY, FRX - 1.6, FRY - 1.6);
    s.tone(x, y, bg, rim ? (nx * -.55 + ny * -.7 > 0 ? 1 : 3) : (ny < -.55 ? 1 : 2)); });
  /* the sitter, then a soft cast shadow on the field to their lower right */
  const sit = Spr(N, N); bust(sit, c.head, cream, cream2);
  const inField = (x, y) => inE(x, y, CX, CY, FRX - 1, FRY - 1);
  const sitArr = sit.render({ outline: false }).map((v, i) => inField(i % N, (i / N) | 0) ? v : null);
  const shade = new Array(N * N).fill(null); sitArr.forEach((v, i) => { if (!v) return; const x = i % N, y = (i / N) | 0; for (const [a, b] of [[1, 0], [1, 1], [0, 1]]) { const j = (y + b) * N + x + a; if (!sitArr[j] && inField(x + a, y + b)) shade[j] = bg.lo; } });
  const gemL = c.gem ? s => s.ell(CX, 60, 3, 2.4, rp(c.gem, { hi: .45, gl: .85 })) : null;
  const out = layers(frameL, rimL, fieldL, { arr: shade }, { arr: sitArr }, gemL).render();
  return fromArr(sparkleOn(out, [[10, 10, 2], [56, 52, 1]]));
}
/* a head and shoulders in profile, facing left, cut off by the oval; each sitter's own hat, hair or helm */
function bust(s, head, cream, cream2) {
  const hx = 34, hy = 30;
  s.poly([[16, 56], [19, 49], [26, 45], [40, 44], [47, 47], [50, 56]], cream);           /* shoulders */
  s.poly([[29, 46], [30, 37], [38, 36], [39, 45]], cream);                                 /* neck */
  if (head === 'dragon') { dragon(s, cream, cream2); return; }
  s.ell(hx, hy, 7.5, 8.5, cream); s.ell(hx - 5, hy + 4, 3.2, 3, cream);                   /* head and jaw */
  s.poly([[hx - 7, hy - 2], [hx - 10.5, hy + 2.5], [hx - 7, hy + 3]], cream);               /* nose */
  s.dot(hx - 8, hy + 5, cream); s.dot(hx - 7, hy + 6, cream);                              /* lips */
  const hat = {
    bun: () => { s.ell(hx + 2, hy - 4, 7, 5.2, cream2); s.ell(hx + 8, hy - 3, 3.4, 3.4, cream2); s.line(hx + 6, hy - 1, hx + 8, hy + 3, cream); },
    straw: () => { s.ell(hx + 1, hy - 6, 6, 3.6, cream2); s.poly([[hx - 13, hy - 4], [hx + 13, hy - 5], [hx + 12, hy - 2.5], [hx - 12, hy - 1.5]], cream2); },
    beanie: () => { s.ell(hx + 1, hy - 4.5, 7.4, 5.6, cream2); s.rect(hx - 6, hy - 3, 15, 3, cream2); s.ell(hx + 1, hy + 9, 4.5, 2.4, cream2); },
    feather: () => { s.poly([[hx - 7, hy - 4], [hx - 2, hy - 10], [hx + 8, hy - 9], [hx + 9, hy - 3]], cream2); s.poly([[hx + 4, hy - 9], [hx + 13, hy - 19], [hx + 15, hy - 17], [hx + 7, hy - 8]], cream); },
    miner: () => { s.ell(hx + 1, hy - 4, 8, 5.4, cream2); s.rect(hx - 9, hy - 2, 18, 2, cream2); s.ell(hx - 6, hy - 6, 2, 2, cream); s.poly([[hx - 9, hy + 3], [hx + 1, hy + 2], [hx + 2, hy + 14], [hx - 4, hy + 17], [hx - 10, hy + 12]], cream2); },
    helm: () => { s.ell(hx + 1, hy - 3, 8.4, 6.4, cream2); s.rect(hx - 8, hy - 2, 4, 2, cream2); s.rect(hx - 8, hy, 2, 6, cream2); s.poly([[hx - 2, hy - 9], [hx + 4, hy - 13], [hx + 10, hy - 10], [hx + 9, hy - 7]], cream); },
    hood: () => { s.poly([[hx - 8, hy - 6], [hx - 2, hy - 11], [hx + 7, hy - 10], [hx + 11, hy], [hx + 9, hy + 13], [hx + 3, hy + 15], [hx + 3, hy + 3], [hx - 3, hy - 4]], cream2); },
    witch: () => { s.poly([[hx - 12, hy - 3], [hx + 13, hy - 4], [hx + 12, hy - 1.5], [hx - 11, hy - .5]], cream2); s.poly([[hx - 4, hy - 3.5], [hx + 4, hy - 16], [hx + 1, hy - 22], [hx + 9, hy - 19], [hx + 7, hy - 15], [hx + 7, hy - 4]], cream2); s.ell(hx + 6, hy + 5, 3, 6, cream2); },
    plume: () => { s.ell(hx + 1, hy - 3, 8.2, 6.2, cream2); s.rect(hx - 8, hy - 1, 17, 2, cream2); for (let i = 0; i < 6; i++) s.ell(hx + 3 + i * 1.6, hy - 10 - i * 1.4 + i * i * .25, 2, 1.6, cream); },
    cap: () => { s.ell(hx + 1, hy - 4, 7.6, 5, cream2); s.poly([[hx - 7, hy - 4], [hx - 13, hy - 2], [hx - 12, hy - 1], [hx - 5, hy - 1]], cream2); s.line(hx - 9, hy + 5, hx - 16, hy + 7, cream2); },
    scarf: () => { s.ell(hx + 1, hy - 3, 8, 6.4, cream2); s.poly([[hx + 4, hy + 2], [hx + 10, hy + 1], [hx + 12, hy + 9], [hx + 7, hy + 8]], cream2); s.ell(hx + 9, hy + 1, 2, 2, cream2); },
    tonsure: () => { s.poly([[hx - 3, hy - 4], [hx + 6, hy - 6], [hx + 8, hy + 1], [hx + 3, hy - 1]], cream2); s.poly([[hx - 8, hy + 12], [hx + 2, hy + 13], [hx + 12, hy + 11], [hx + 14, hy + 18], [hx - 9, hy + 18]], cream2); },
    tricorn: () => { s.ell(hx + 1, hy - 5, 7.4, 3.6, cream2); s.poly([[hx - 12, hy - 3], [hx - 5, hy - 11], [hx + 6, hy - 12], [hx + 13, hy - 4], [hx + 6, hy - 6], [hx - 4, hy - 6]], cream2); },
    mitre: () => { s.poly([[hx - 6, hy - 3], [hx - 5, hy - 13], [hx + 1, hy - 20], [hx + 7, hy - 13], [hx + 8, hy - 3]], cream2); s.line(hx + 1, hy - 18, hx + 1, hy - 4, cream); s.line(hx - 5, hy - 8, hx + 7, hy - 8, cream); },
    veil: () => { s.poly([[hx - 8, hy - 7], [hx + 2, hy - 11], [hx + 11, hy - 6], [hx + 12, hy + 10], [hx + 6, hy + 16], [hx + 4, hy + 2], [hx - 2, hy - 4]], cream2); s.line(hx - 8, hy - 7, hx + 11, hy - 6, cream); },
    crown: () => { s.poly([[hx - 7, hy - 3], [hx - 7, hy - 11], [hx - 4, hy - 7], [hx - 1, hy - 13], [hx + 2, hy - 7], [hx + 5, hy - 12], [hx + 7, hy - 6], [hx + 9, hy - 3]], cream2); s.ell(hx + 5, hy - 2, 4, 4, cream2); s.poly([[hx - 9, hy + 3], [hx + 1, hy + 2], [hx + 1, hy + 12], [hx - 5, hy + 15], [hx - 9, hy + 10]], cream2); },
  };
  (hat[head] || hat.bun)();
  /* the face drawn last: the eye and brow, the ear, the line of the mouth, cut in shadow */
  for (const [x, y] of [[hx - 4, hy], [hx - 3, hy], [hx - 4, hy - 2], [hx - 5, hy - 2], [hx - 8, hy + 5]]) s.fix(x, y, cream.lo);
  if (!['hood', 'scarf', 'beanie', 'witch', 'miner', 'veil'].includes(head)) for (const [x, y] of [[hx + 2, hy + 1], [hx + 2, hy + 2], [hx + 3, hy + 3]]) s.fix(x, y, cream.lo);
  if (head === 'beanie') { for (let x = hx - 6; x < hx + 9; x += 2) s.fix(x, hy - 2, cream2.lo); s.fix(hx + 2, hy + 4, '#e8b84a'); }
  if (head === 'tonsure') for (let i = 0; i < 6; i++) s.fix(hx - 6 + i * 2, hy + 15 + (i % 2), cream.lo);
  if (head === 'crown') for (const x of [hx - 7, hx - 1, hx + 5]) s.fix(x, x === hx - 1 ? hy - 13 : hy - 11, '#e8304a');
}
/* the dragon hoard's cameo: a dragon's head in profile, horns swept back, a crest down its neck */
function dragon(s, cream, cream2) {
  s.ell(35, 29, 8, 7, cream); s.poly([[29, 24], [16, 27], [15, 32], [19, 34], [30, 35]], cream);
  s.poly([[37, 23], [47, 12], [49, 13], [42, 25]], cream2); s.poly([[33, 23], [38, 13], [40, 14], [37, 24]], cream2);
  for (let i = 0; i < 5; i++) s.poly([[40 + i * 1.6, 34 + i * 3], [46 + i * 1.6, 33 + i * 3], [42 + i * 1.6, 37 + i * 3]], cream2);
  s.poly([[19, 33], [28, 35], [27, 38], [20, 36]], cream2);
  for (const [x, y] of [[30, 27], [31, 27], [29, 26], [18, 28], [17, 29]]) s.fix(x, y, cream.lo);
  for (const x of [20, 23, 26]) s.fix(x, 34, '#fffbea');
}

/* ================= golden hunting trophies: the animal's head in gold on a wooden plaque ================= */
const TROPHY = {
  chicken: { wood: '#6e3e22', shape: 'shield' }, rabbit: { wood: '#8a5a2e', shape: 'oval' }, rock_dove: { wood: '#5a3a2a', shape: 'arch' }, pheasant: { wood: '#7a3022', shape: 'shield' },
  mallard: { wood: '#9a7044', shape: 'oval' }, brown_hare: { wood: '#4a3026', shape: 'arch' }, greylag_goose: { wood: '#8a4a2a', shape: 'scallop' },
};
function plaque(s, shape, wood) {
  const w = rp(wood), inner = rp(mix(wood, '#fff2c8', .12)), T = 39;
  if (shape === 'oval') { s.ell(32, 50, 18, 11, w, { flat: true }); s.ell(32, 50, 14.5, 8, inner, { flat: true }); return; }
  const outer = { shield: [[14, T], [50, T], [50, T + 11], [32, 61], [14, T + 11]], arch: [[15, 61], [15, T + 5], [49, T + 5], [49, 61]], scallop: [[13, T + 2], [51, T + 2], [49, 54], [32, 61], [15, 54]] }[shape];
  const innerP = { shield: [[17, T + 3], [47, T + 3], [47, T + 10], [32, 58], [17, T + 10]], arch: [[18, 58], [18, T + 5], [46, T + 5], [46, 58]], scallop: [[16, T + 5], [48, T + 5], [46, 53], [32, 58], [18, 53]] }[shape];
  s.poly(outer, w); if (shape === 'arch') s.ell(32, T + 5, 17, 6, w, { flat: true }); if (shape === 'scallop') for (const x of [18, 27.5, 36.5, 46]) s.ell(x, T + 2, 4.6, 2.8, w, { flat: true });
  s.poly(innerP, inner); if (shape === 'arch') s.ell(32, T + 5, 14, 4, inner, { flat: true });
}
/* a head drawn bigger about a point on the plaque's top: shapes scaled, fixed pixels as blocks */
const scaledTo = (s, k, ax, ay) => { const X = x => ax + (x - ax) * k, Y = y => ay + (y - ay) * k;
  return { poly: (pts, m) => s.poly(pts.map(([x, y]) => [X(x), Y(y)]), m), ell: (x, y, rx, ry, m, o) => s.ell(X(x), Y(y), rx * k, ry * k, m, o), rect: (x, y, w, h, m) => s.rect(Math.round(X(x)), Math.round(Y(y)), Math.round(w * k), Math.round(h * k), m),
    fix: (x, y, c) => { for (let j = Math.round(Y(y)); j < Math.max(Math.round(Y(y)) + 1, Math.round(Y(y + 1))); j++) for (let i = Math.round(X(x)); i < Math.max(Math.round(X(x)) + 1, Math.round(X(x + 1))); i++) s.fix(i, j, c); } }; };
const HEAD_TOP = { chicken: 7, rabbit: 2, rock_dove: 12, pheasant: 4, mallard: 11, brown_hare: 4, greylag_goose: 8 };
const brass = s => s.rect(26, 52, 13, 4, rp('#d8b048', { hi: .42, gl: .74 }));
const brassDots = flat(s => { s.fix(27, 53, '#5a4018'); s.fix(37, 53, '#5a4018'); for (let x = 29; x < 36; x += 2) s.fix(x, 54, '#9a7a2a'); });
const GOLD = rp('#e2a92a', { hi: .42, gl: .76 }), GOLD2 = rp('#f2cc5a', { hi: .45, gl: .8 }), GOLD3 = rp('#c8782a', { hi: .4, gl: .7 }), GOLD4 = rp('#a86a1c', { hi: .45, gl: .72 });
const eyeAt = (s, x, y, big) => { s.fix(x, y, '#2a1206'); s.fix(x + 1, y, '#2a1206'); if (big) { s.fix(x, y + 1, '#2a1206'); s.fix(x + 1, y + 1, '#4a2210'); } s.fix(x, y, '#fff6d8'); };
const HEADS = {
  chicken: [s => s.poly([[28, 38], [27, 22], [38, 21], [42, 38]], GOLD), s => s.ell(31, 18, 7, 6.5, GOLD),
    s => { for (const [x, y, rx, ry] of [[26, 11, 2.2, 2.6], [30, 9.5, 2.4, 3], [34, 10, 2.4, 2.8], [37.5, 12, 2, 2.4]]) s.ell(x, y, rx, ry, GOLD3); s.ell(25, 25, 2.2, 3.2, GOLD3); },
    s => s.poly([[25, 16], [19, 18.5], [25, 21]], GOLD2),
    flat(s => { eyeAt(s, 27, 16, true); for (let y = 26; y < 38; y += 4) for (let x = 30 + (y % 8 ? 2 : 0); x < 41; x += 4) { s.fix(x, y, GOLD.lo); s.fix(x + 1, y + 1, GOLD.lo); s.fix(x + 2, y, GOLD.lo); s.fix(x + 1, y - 1, GOLD.hi); } s.fix(21, 18, GOLD2.lo); })],
  rabbit: [s => s.poly([[27, 38], [28, 30], [38, 29], [41, 38]], GOLD), s => { s.poly([[31, 20], [30, 4], [34, 2], [36, 20]], GOLD); s.poly([[35, 20], [39, 5], [43, 5], [40, 21]], GOLD); },
    s => { s.poly([[32, 18], [31.6, 6], [33.6, 4.6], [34.4, 18]], GOLD2); s.poly([[37, 18], [40, 7], [41.6, 7], [39, 19]], GOLD2); },
    s => { s.ell(32, 25, 8.5, 7.5, GOLD); s.ell(24.5, 28, 4.6, 4.2, GOLD); },
    flat(s => { eyeAt(s, 27, 23, true); s.fix(20, 27, '#5a2a10'); s.fix(21, 27, '#5a2a10'); for (const [a, b] of [[14, 26], [15, 27], [16, 27], [14, 30], [15, 30], [16, 29]]) s.fix(a, b, GOLD2.hi); s.fix(22, 31, GOLD.lo); s.fix(23, 31, GOLD.lo); })],
  rock_dove: [s => s.ell(33, 32, 9, 8, GOLD), s => s.ell(30, 19, 6.5, 6.2, GOLD), flat(s => { for (const [x, y] of [[35, 26], [36, 26], [37, 26], [34, 27], [35, 27], [36, 27], [37, 27], [38, 27], [35, 28], [36, 28], [37, 28]]) s.fix(x, y, y === 26 ? '#fff6d0' : '#f4e0a0'); }),
    s => { s.poly([[24, 18.5], [19, 20.5], [24, 21.5]], GOLD3); s.ell(24.5, 18.5, 1.4, 1.1, GOLD2, { flat: true }); },
    flat(s => { s.fix(26, 17, '#fff0c0'); s.fix(27, 16, '#fff0c0'); s.fix(28, 16, '#fff0c0'); eyeAt(s, 27, 17, false); for (let x = 27; x < 40; x += 2) s.fix(x, 35 + (x % 4 ? 1 : 0), GOLD.lo); })],
  pheasant: [s => { s.poly([[29, 40], [27, 18], [34, 17], [41, 40]], GOLD); s.ell(35, 37, 9, 5, GOLD); }, s => s.rect(27, 27, 12, 3, GOLD2),
    s => { s.ell(30, 14, 5.6, 5, GOLD); s.poly([[33, 10], [37, 4], [38, 9]], GOLD); s.poly([[31, 10], [33, 4], [35, 10]], GOLD); },
    s => s.ell(28.5, 15, 3, 3.6, GOLD3), s => s.poly([[25, 13.5], [20, 15.5], [25, 17]], GOLD2),
    flat(s => { eyeAt(s, 28, 13, false); for (let y = 32; y < 41; y += 2) for (let x = 29; x < 43; x += 3) s.fix(x + (y % 4 ? 1 : 0), y, GOLD.lo); })],
  mallard: [s => s.ell(33, 33, 8.5, 7, GOLD), flat(s => { for (let x = 27; x < 40; x++) { s.fix(x, 27 + (x > 33 ? 1 : 0), GOLD2.gl); s.fix(x, 28 + (x > 33 ? 1 : 0), GOLD2.hi); } }), s => s.ell(31, 18, 7.5, 7, GOLD4),
    s => s.poly([[25, 17], [15, 18.5], [13.6, 21.5], [15, 22.5], [25, 23]], GOLD2),
    flat(s => { eyeAt(s, 28, 16, false); s.fix(14, 20, GOLD3.lo); s.fix(15, 20, GOLD3.lo); s.fix(20, 20, GOLD2.lo); s.fix(19, 20, GOLD2.lo); for (let x = 27; x < 38; x += 2) s.fix(x, 13, GOLD4.gl); })],
  brown_hare: [s => s.poly([[27, 40], [28, 31], [38, 30], [42, 40]], GOLD3), s => { s.poly([[33, 21], [44, 4], [47.5, 5.5], [38, 23]], GOLD3); s.poly([[30, 21], [36, 5], [39.5, 6], [34.6, 22]], GOLD3); },
    s => { s.poly([[44, 4], [47.5, 5.5], [46, 9], [42, 8]], GOLD4); s.poly([[36, 5], [39.5, 6], [38.6, 9.5], [35, 9]], GOLD4); },
    s => { s.ell(31, 27, 8, 6.6, GOLD3); s.ell(23.5, 29, 4.6, 3.8, GOLD3); },
    flat(s => { eyeAt(s, 26, 25, true); s.fix(28, 25, '#e88a1e'); s.fix(19, 28, '#4a2210'); for (const [a, b] of [[14, 28], [15, 28], [13, 31], [15, 30]]) s.fix(a, b, GOLD2.hi); for (let i = 0; i < 5; i++) s.fix(35 + i, 31 + (i % 2), GOLD3.lo); })],
  greylag_goose: [s => { for (let i = 0; i <= 12; i++) { const t = i / 12; s.ell(36 - t * 8 + Math.sin(t * 3) * 3, 42 - t * 26, 4.4 - t * .8, 3, GOLD); } },
    s => s.ell(27, 13, 6, 5, GOLD), s => s.poly([[22, 11.5], [13, 13], [12.6, 15.5], [22, 16.5]], GOLD3),
    flat(s => { eyeAt(s, 25, 11, false); s.fix(13, 14, '#fff0c0'); for (let i = 0; i < 9; i++) { const t = (i + 1) / 11, x = Math.round(36 - t * 8 + Math.sin(t * 3) * 3), y = Math.round(42 - t * 26); s.fix(x + 1, y, GOLD.lo); s.fix(x + 2, y + 1, GOLD.lo); } })],
};
function trophy(id) {
  const t = TROPHY[id], head = HEADS[id]; if (!t || !head) return null;
  const k = Math.min(1.35, 44 / (46 - HEAD_TOP[id])), up = l => l.f ? flat(s => l.f(scaledTo(s, k, 32, 46))) : s => l(scaledTo(s, k, 32, 46));
  const out = layers(s => plaque(s, t.shape, t.wood), brass, brassDots, ...head.map(up)).render(), b = bbox(out);
  return fromArr(sparkleOn(out, [[clampP(b.x1 - 4), clampP(b.y0 + 3), 3], [clampP(b.x0 + 2), 40, 2], [55, 56, 1]]));
}

/* ================= register ================= */
const ids = [], put = (id, f) => { A.ITEM_BIG[id] = f; ids.push(id); };
for (const id of ['shrimp', 'sardine', 'herring', 'trout', 'salmon', 'tuna', 'lobster', 'swordfish', 'monkfish', 'shark', 'anglerfish', 'carp', 'pike', 'skyfin', 'minnow', 'perch', 'bream',
  'mackerel', 'flounder', 'catfish', 'char', 'grayling', 'bogpuffer', 'bogray', 'cinderfish', 'basaltjaw', 'stormray', 'ghostfin', 'voideel']) put('rare_fish_' + id, () => goldFish(id));
for (const id of Object.keys(WOOD)) put('rare_wood_' + id, () => petrified(id));
put('rare_wood_flax', silkFlax);
for (const id of Object.keys(ORE)) put('rare_mine_' + id, () => geode(id));
for (const id of Object.keys(CAMEO)) put('rare_thieve_' + id, () => cameo(id));
for (const id of Object.keys(TROPHY)) put('rare_hunt_' + id, () => trophy(id));
A.ITEM_BIG_curios = ids;
})();
