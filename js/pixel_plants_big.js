/* Idlewick pixel art: crops standing in the farm plots on the 64 x 64 grid (owner, 11 Dec 2026: the potato in the plots
   was still the 16 x 16 drawing). Sown soil, a sprout, then each crop's young and ready plant, in the farm items' style:
   light from the top left, sphere-lit leaves and tubers, each part outlined in its own darkest colour, loose details
   (flowers, crumbs) last, then the items' bold finish (A.finishCols, matte). A.plantBigUrl(stage, crop) is null where a
   crop has no big drawing yet, and the plot falls back to its small one. The farm scene keeps the small drawings at the
   scene's own scale, where a plant stands at its real size beside the hero. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr) return;
const { Spr, ramp, sphere } = A, N = 64, rp = c => ramp(c);
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const hash = (x, y, k = 1) => (((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) >>> 0);
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  return out;
}
const loose = f => ({ f, outline: false });
/* a rotated, optionally lumpy ellipse, sphere-lit in screen space */
function rell(s, cx, cy, rx, ry, a, r, wob) {
  const c = Math.cos(a), sn = Math.sin(a), R = Math.ceil(Math.max(rx, ry) * 1.2) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
    if (x < 0 || y < 0 || x >= N || y >= N) continue;
    const dx = x + .5 - cx, dy = y + .5 - cy, u = (dx * c + dy * sn) / rx, v = (-dx * sn + dy * c) / ry;
    let d = u * u + v * v; if (wob) d /= (1 + wob[0] * Math.sin(Math.atan2(v, u) * wob[1] + wob[2])) ** 2;
    if (d <= 1) s.tone(x, y, r, sphere(u * c - v * sn, u * sn + v * c));
  }
}
/* a leaflet: a pointed oval from (x0, y0) along angle a, with a lighter midrib */
function leaflet(s, x0, y0, a, L, w, r) {
  const c = Math.cos(a), sn = Math.sin(a);
  for (let y = Math.floor(y0 - L - w); y <= y0 + L + w; y++) for (let x = Math.floor(x0 - L - w); x <= x0 + L + w; x++) {
    if (x < 0 || y < 0 || x >= N || y >= N) continue;
    const dx = x + .5 - x0, dy = y + .5 - y0, t = (dx * c + dy * sn) / L, d = -dx * sn + dy * c; if (t < 0 || t > 1) continue;
    const hw = w * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** .6; if (Math.abs(d) > hw) continue;
    const lit = d * (sn - c) > 0; s.tone(x, y, r, Math.abs(d) < .55 && t < .8 ? 3 : lit ? 3 : (Math.abs(d) > hw * .6 ? 1 : 2));
  }
}
/* a stem as a two-pixel line */
const stem = (s, pts, r) => { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); s.tone(x, y, r, 3); s.tone(x + 1, y, r, 1); } } };

const SOIL = '#7b5a3c', DARK = '#5a3e28';
/* the tilled mound every plot stands in: furrows, clods and a stone or two */
const soil = s => {
  const r = rp(SOIL); each((x, y) => { const u = (x + .5 - 32) / 29, v = (y + .5 - 52) / 9.5; if (u * u + v * v > 1) return;
    const ridge = Math.sin((x + .5) * .42) > .55 ? 1 : 0, lv = v < -.45 ? 3 : v > .55 ? 1 : 2 - (hash(x, y, 3) % 9 === 0 ? 1 : 0) + ridge;
    s.tone(x, y, r, Math.max(0, Math.min(4, lv))); });
};
const soilBits = s => {
  for (const [x, y] of [[10, 50], [17, 55], [24, 48], [40, 56], [47, 49], [53, 54], [30, 58], [36, 47]]) { s.fix(x, y, '#9a7650'); s.fix(x + 1, y, '#6a4a30'); }
  for (const [x, y] of [[14, 53], [50, 51]]) { s.fix(x, y, '#a8a098'); s.fix(x + 1, y, '#8a8278'); s.fix(x, y + 1, '#6e6862'); s.fix(x + 1, y + 1, '#6e6862'); }
};
/* sown: three seed holes along the furrow */
const sown = s => { for (const x of [20, 32, 44]) { s.fix(x, 50, '#2e1e12'); s.fix(x + 1, 50, '#2e1e12'); s.fix(x, 51, '#3e2a1a'); s.fix(x + 1, 51, DARK); s.fix(x - 1, 50, '#9a7650'); } };
/* a sprout: a curled stem and two round seed leaves */
const sprout = () => layers(soil, s => { const g = rp('#5e9e3e'); stem(s, [[31, 50], [31, 42], [32, 37]], g); rell(s, 25.5, 36, 6, 3.4, -.35, rp('#7cbc4e')); rell(s, 38.5, 35, 6, 3.4, .35, rp('#6eae46')); },
  loose(s => { soilBits(s); s.fix(23, 34, '#c8ec8a'); s.fix(36, 33, '#c8ec8a'); }));

/* ---------- potato: a low bush of compound leaves; ready, it flowers and the tubers show at the foot ---------- */
const potatoLeaves = (s, big) => {
  const g = rp('#4f9038'), g2 = rp('#62a442'), k = big ? 1 : .78, base = 49;
  /* each stalk: a stem to a crown of oval leaflets */
  const stalks = big ? [[16, 30, -2.3], [26, 22, -1.85], [38, 21, -1.3], [48, 29, -.85], [32, 30, -1.57]] : [[20, 34, -2.2], [32, 28, -1.57], [44, 34, -.95]];
  for (const [ex, ey] of stalks) stem(s, [[32 + (ex - 32) * .25, base], [ex, ey + 6 * k]], g);
  for (const [ex, ey, a] of stalks) {
    const L = 9 * k, w = 3.6 * k;
    leaflet(s, ex, ey + 5 * k, a, L * 1.15, w * 1.05, g2);
    leaflet(s, ex, ey + 7 * k, a - .85, L * .9, w * .9, g);
    leaflet(s, ex, ey + 7 * k, a + .85, L * .9, w * .9, g);
    leaflet(s, ex, ey + 10 * k, a - 1.5, L * .7, w * .75, g2);
    leaflet(s, ex, ey + 10 * k, a + 1.5, L * .7, w * .75, g2);
  }
};
const potatoTubers = s => { const p = rp('#c0905e'); rell(s, 19, 52, 7.5, 5, -.25, p, [.08, 3, 1]); rell(s, 44, 53, 6.5, 4.4, .3, rp('#b0805a'), [.07, 3, 2]); };
const PLANT = {
  potato: {
    young: () => layers(soil, s => potatoLeaves(s, false), loose(soilBits)),
    ripe: () => layers(soil, potatoTubers, s => potatoLeaves(s, true),
      loose(s => { soilBits(s);
        for (const [x, y] of [[17, 52], [21, 50], [42, 52], [46, 54]]) { s.fix(x, y, '#6a4428'); s.fix(x, y - 1, '#e8c896'); } /* the tubers' eyes */
        /* star flowers: five white petals round a yellow centre */
        for (const [x, y] of [[24, 15], [38, 13], [48, 22], [14, 24], [31, 24]]) {
          /* a ring of lilac-edged petals so the white reads against the leaves */
          for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = a * a + b * b; if (d > 10 || (a === 0 && b === 0)) continue; s.fix(x + a, y + b, d > 6 ? '#9a86b8' : (b < 0 || a < 0) ? '#ffffff' : '#e4dcf0'); }
          s.fix(x, y, '#ffd23a'); s.fix(x - 1, y, '#ffe680'); s.fix(x, y + 1, '#e0a020'); s.fix(x + 1, y, '#e0a020'); s.fix(x, y - 1, '#ffd23a');
        } })) } };

/* ---------- shared shapes for the other crops ---------- */
/* a tapering blade from its foot (x0, y0) to its tip, lit on its left; bend pulls the middle sideways */
function blade(s, x0, y0, x1, y1, w, r, bend = 0) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6);
  for (let k = 0; k <= n; k++) { const t = k / n, b = bend * Math.sin(Math.PI * t), cx = x0 + (x1 - x0) * t + b, cy = y0 + (y1 - y0) * t, hw = Math.max(.5, w * (1 - t) ** .8);
    for (let o = -hw; o <= hw; o += .5) s.tone(Math.round(cx + o - .5), Math.round(cy), r, o < -hw * .3 ? 3 : o > hw * .4 ? 1 : 2); }
}
/* a round, ribbed fruit (pumpkin, melon, gourd-tuber): sphere-lit, with darker ribs running top to bottom */
function ribbed(s, cx, cy, rx, ry, r, ribs, stripe) {
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v > 1) continue;
    const w = Math.sqrt(Math.max(.01, 1 - v * v)), a = u / w, lv = sphere(u, v);
    const rib = Math.abs(Math.sin((a + 1) * Math.PI * ribs / 2)) < .28 && Math.abs(v) < .86;
    s.tone(x, y, stripe && rib ? stripe : r, rib ? Math.max(0, lv - (stripe ? 0 : 2)) : lv); }
}
/* a broad round leaf seen from above, notched at its stalk, with veins */
function bigLeaf(s, cx, cy, rad, a, r, lobes = 5, sq = .82) {
  rell(s, cx, cy, rad, rad * sq, a, r, [.13, lobes, a]);
  for (let k = 0; k < 3; k++) { const b = a + (k - 1) * .9 + Math.PI / 2; for (let t = 1; t < rad * .8; t++) s.tone(Math.round(cx + Math.cos(b) * t * .9), Math.round(cy + Math.sin(b) * t * sq * .9), r, 1); }
}
const flower5 = (s, x, y, petal, mid, edge) => {
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const d = a * a + b * b; if (d > 5 || !d) continue; s.fix(x + a, y + b, d > 3 ? edge : petal); }
  s.fix(x, y, mid); s.fix(x + 1, y + 1, '#c88a18');
};
const tendril = (s, x, y, c) => { for (const [a, b] of [[0, 0], [1, -1], [2, -1], [3, 0], [3, 1], [2, 2], [1, 1]]) s.fix(x + a, y + b, c); };

/* ---------- onion: three bulbs sitting half out of the row, tubular leaves; ready, they flop and yellow at the tips ---------- */
const ONION_LEAF = rp('#6aa860');
const onionLeaves = (s, ripe) => {
  const sets = ripe ? [[16, 41, [[10, 22, -1], [19, 18, 1], [5, 36, -2]]], [32, 37, [[27, 10, -1], [36, 8, 1], [44, 22, 3]]], [48, 41, [[45, 20, -1], [54, 24, 1], [60, 38, 2]]]]
    : [[19, 48, [[14, 26, -1], [22, 24, 1]]], [32, 48, [[28, 16, -1], [35, 14, 1], [40, 24, 2]]], [45, 48, [[42, 24, -1], [50, 28, 1]]]];
  for (const [bx, by, tips] of sets) for (const [tx, ty, bend] of tips) blade(s, bx, by, tx, ty, 1.7, ONION_LEAF, bend);
};
const ONIONS = [[16, 48, 6, 5.2], [32, 46, 7.5, 6.8], [48, 48, 6, 5.2]];
const onionBulbs = s => { const r = rp('#d8a456'); for (const [x, y, rx, ry] of ONIONS) { rell(s, x, y, rx, ry, 0, r); rell(s, x, y - ry - .5, 1.8, 2.2, 0, r); } };
/* ---------- cabbage (and the rosehead): a rosette of round leaves; ready, a tight head inside wrapper leaves ---------- */
const cabbage = (head, leaf, vein) => ({
  young: () => layers(soil, s => { const g = rp(leaf);
      for (const [x, y, a] of [[22, 42, -.5], [42, 42, .5], [32, 38, 0], [26, 46, -.2], [38, 46, .2]]) bigLeaf(s, x, y, 7, a, g, 4); },
    loose(s => { soilBits(s); for (const [x, y] of [[22, 39], [32, 35], [42, 39]]) s.fix(x, y, vein); })),
  ripe: () => layers(soil, s => { const g = rp(leaf); for (const [x, y, a] of [[14, 44, -.3], [50, 44, .3], [22, 34, -.6], [42, 34, .6], [32, 30, 0]]) bigLeaf(s, x, y, 10, a, g, 4); },
    s => { const h = rp(head); rell(s, 32, 39, 13, 11, 0, h, [.04, 3, .5]);
      /* the folded leaves of the head */
      for (const [ox, a0, a1] of [[-4, 2.2, 4.0], [5, -.9, .9], [0, 3.6, 5.8]]) for (let t = a0; t <= a1; t += .08) s.tone(Math.round(32 + ox + Math.cos(t) * 8), Math.round(39 + Math.sin(t) * 7), h, 1); },
    loose(s => { soilBits(s);
      for (let k = 0; k < 6; k++) s.fix(32 + Math.round(Math.cos(k + .4) * 3), 33 + k, vein);
      for (const [x, y] of [[8, 42], [10, 43], [55, 42], [53, 43]]) s.fix(x, y, vein); })) });
/* ---------- wheat: a stand of grass; ready, golden stalks with bearded ears ---------- */
const WHEAT_STALKS = [[12, -4], [18, -2], [24, -3], [29, 0], [35, 1], [40, 3], [46, 2], [52, 4]];
const wheat = {
  young: () => layers(soil, s => { const g = rp('#5ea640'), g2 = rp('#76b84c');
      WHEAT_STALKS.forEach(([x, l], i) => blade(s, x + 1, 49, x + l * 2, 22 + (i * 7) % 9, 1.6, i % 2 ? g : g2, l > 0 ? 1 : -1)); }, loose(soilBits)),
  ripe: () => layers(soil, s => { const st = rp('#c8a040'), lf = rp('#b89038');
      WHEAT_STALKS.forEach(([x, l], i) => { const top = 13 + (i * 5) % 9; stem(s, [[x + 1, 49], [x + l + 1, top + 10]], st); if (i % 2) blade(s, x + 1, 44, x + 1 + (l > 0 ? 9 : -9), 34, 1.3, lf, 2); }); },
    s => { const g = rp('#e8c860');
      WHEAT_STALKS.forEach(([x, l], i) => { const top = 13 + (i * 5) % 9, ex = x + l + 1, nod = l > 0 ? .35 : -.35;
        for (let k = 0; k < 5; k++) { const cx = ex + .5 + nod * (4 - k), cy = top + k * 2 + 1; rell(s, cx - .9, cy, 1.25, 1.5, -.4, g); rell(s, cx + .9, cy + 1, 1.25, 1.5, .4, g); } }); },
    loose(s => { soilBits(s);
      WHEAT_STALKS.forEach(([x, l], i) => { const top = 13 + (i * 5) % 9, ex = x + l + 1 + (l > 0 ? 1.4 : -1.4) | 0;
        for (let k = 0; k < 3; k++) { s.fix(ex - 1 - k, top - 1 - k, '#f0dc98'); s.fix(ex + 2 + k, top - k, '#d8b860'); } }); })) };
/* ---------- strawberry (and the honeyberry): three-leaved runners; ready, flowers and hanging berries ---------- */
const trefoil = (s, x, y, k, r) => { for (const [a, d] of [[-1.57, 0], [-2.5, 1], [-.64, 1]]) { const cx = x + Math.cos(a) * 5 * k, cy = y + Math.sin(a) * 4 * k - d * k; rell(s, cx, cy, 4.2 * k, 3.4 * k, a + 1.57, r, [.12, 9, 0]); } };
const berries = (berry, leaf, seed) => ({
  young: () => layers(soil, s => { const g = rp(leaf), sg = rp('#4a8a34');
      for (const [x, y] of [[20, 36], [32, 30], [44, 36]]) { stem(s, [[32 + (x - 32) * .3, 49], [x, y + 3]], sg); trefoil(s, x, y, .85, g); } }, loose(soilBits)),
  ripe: () => layers(soil, s => { const g = rp(leaf), sg = rp('#4a8a34');
      for (const [x, y] of [[14, 34], [26, 26], [38, 24], [50, 32], [32, 36]]) { stem(s, [[32 + (x - 32) * .3, 49], [x, y + 3]], sg); trefoil(s, x, y, 1.15, g); }
      for (const [x, y] of [[12, 46], [22, 44], [42, 45], [52, 47]]) stem(s, [[x + (x < 32 ? 5 : -5), 38], [x, y - 3]], sg); },
    s => { const b = rp(berry); for (const [x, y] of [[12, 47], [22, 45], [42, 46], [52, 48]]) rell(s, x, y, 3.4, 4.2, 0, b, [.1, 1, 1.57]); rell(s, 30, 46, 2.6, 3.2, 0, rp('#d8e8b0')); },
    loose(s => { soilBits(s);
      for (const [x, y] of [[12, 47], [22, 45], [42, 46], [52, 48]]) { s.fix(x - 1, y - 4, '#4a8a34'); s.fix(x, y - 5, '#6ab04a'); s.fix(x + 1, y - 4, '#4a8a34');
        for (const [a, c] of [[-1, -1], [1, 0], [-1, 1], [1, 2], [0, 3]]) s.fix(x + a, y + c, seed); }
      flower5(s, 20, 20, '#ffffff', '#ffd23a', '#c8c0d8'); flower5(s, 45, 18, '#ffffff', '#ffd23a', '#c8c0d8'); })) });
/* ---------- the vines: pumpkin and moonmelon, broad leaves along a runner; ready, the fruit sits on the soil ---------- */
const vine = (leaf, bloom) => layers(soil, s => { const g = rp(leaf), sg = rp('#4a8a34');
    stem(s, [[8, 47], [20, 44], [34, 46], [50, 43], [56, 45]], sg);
    for (const [x, y, a] of [[15, 38, -.25], [33, 35, 0], [49, 38, .25], [24, 42, -.1], [42, 43, .1]]) { stem(s, [[x + (x < 32 ? 2 : -2), 46], [x, y + 2]], sg); bigLeaf(s, x, y, 9, a, g, 5, .62); } },
  loose(s => { soilBits(s); tendril(s, 24, 40, '#6ab04a'); tendril(s, 54, 38, '#6ab04a');
    const [p, m, e] = bloom; flower5(s, 40, 42, p, m, e); }));
const fruitOnVine = (leaf, fruit) => layers(soil, s => { const g = rp(leaf), sg = rp('#4a8a34');
    stem(s, [[4, 46], [14, 43], [52, 44], [60, 46]], sg);
    for (const [x, y, a] of [[10, 39, -.3], [54, 39, .3], [21, 31, -.15], [43, 30, .15]]) { stem(s, [[x + (x < 32 ? 2 : -2), 45], [x, y + 2]], sg); bigLeaf(s, x, y, 10, a, g, 5, .62); } },
  fruit, loose(s => { soilBits(s); tendril(s, 6, 40, '#6ab04a'); tendril(s, 56, 38, '#6ab04a'); }));
const PUMPKIN = rp('#ef8a3a'), MELON = rp('#a8c8ff');
/* ---------- goldleaf: an upright herb with paired leaves; ready, the top leaves turn gold ---------- */
const herb = ripe => layers(soil, s => { const g = rp('#5a9a3e'), gold = rp('#e8d050'), sg = rp('#4a7a30');
    const stems = ripe ? [[16, 20, -.25], [24, 12, -.1], [32, 8, 0], [40, 12, .1], [48, 20, .25]] : [[22, 28, -.2], [32, 22, 0], [42, 28, .2]];
    for (const [x, top, lean] of stems) { const fx = 32 + (x - 32) * .3; stem(s, [[fx, 49], [x, top]], sg);
      for (let y = 44, k = 0; y > top; y -= 6, k++) { const t = (49 - y) / (49 - top), cx = fx + (x - fx) * t, up = y - top < 12, r = ripe && up ? gold : g, L = ripe ? 7 - k * .4 : 6 - k * .5;
        leaflet(s, cx, y, -2.6 + lean, L, 2.6, r); leaflet(s, cx + 1, y, -.55 + lean, L, 2.6, r); }
      leaflet(s, x, top + 2, -1.57 + lean, ripe ? 6 : 5, 2.2, ripe ? gold : g); } },
  loose(s => { soilBits(s); if (ripe) for (const [x, y] of [[20, 12], [36, 4], [46, 14], [28, 9]]) { s.fix(x, y, '#fff6c0'); s.fix(x - 1, y, '#ffe680'); s.fix(x + 1, y, '#ffe680'); s.fix(x, y - 1, '#ffe680'); s.fix(x, y + 1, '#ffe680'); } }));
/* ---------- sunbloom: a tall stalk with heart leaves and a bud; ready, a great flower face ---------- */
const sunStalk = (s, top) => { const sg = rp('#4a8a34'), g = rp('#5a9a3e'); stem(s, [[32, 49], [31, top]], sg);
  for (const [y, a] of [[42, -2.7], [40, -.45], [32, -2.5], [30, -.6]]) if (y > top + 4) leaflet(s, 32, y, a, 10, 4, g); };
const sunbloom = {
  young: () => layers(soil, s => { sunStalk(s, 16); rell(s, 31.5, 13, 3.6, 4.6, 0, rp('#6ab04a')); }, loose(s => { soilBits(s); s.fix(31, 9, '#ffd84a'); s.fix(32, 9, '#ffe680'); })),
  ripe: () => layers(soil, s => sunStalk(s, 22),
    s => { const p = rp('#ffd84a'); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + .1; leaflet(s, 31 + Math.cos(a) * 5, 17 + Math.sin(a) * 5, a, 9, 2.6, p); } },
    s => rell(s, 31, 17, 6.5, 6.5, 0, rp('#7a4a22')),
    loose(s => { soilBits(s); for (let y = -4; y <= 4; y += 2) for (let x = -4; x <= 4; x += 2) if (x * x + y * y < 22) s.fix(31 + x + (y & 2 ? 1 : 0), 17 + y, '#3a2210');
      s.fix(28, 14, '#b07a3a'); s.fix(29, 13, '#b07a3a'); })) };
/* ---------- starfruit: a little bush; ready, ribbed star fruit hang under the leaves ---------- */
const bushTop = (s, ripe) => { const g = rp('#4e8e3a'), g2 = rp('#62a446'), tr = rp('#7a5634');
  stem(s, [[31, 49], [31, 34]], tr); stem(s, [[31, 38], [22, 30]], tr); stem(s, [[31, 36], [41, 28]], tr);
  const pts = ripe ? [[16, 24], [24, 16], [34, 12], [44, 18], [50, 25], [28, 24], [40, 26]] : [[22, 28], [30, 22], [40, 26], [26, 34], [38, 34]];
  pts.forEach(([x, y], i) => { for (const a of [-2.4, -1.57, -.8, .3, 2.9]) leaflet(s, x, y, a + i * .3, ripe ? 6 : 5, 2.2, i % 2 ? g : g2); }); };
const starShape = (s, x, y, r) => { const R = 5.4, rr = 2.5, pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? rr : R; pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 1.15]); } s.poly(pts, r); };
const STARS = [[17, 37], [44, 38], [30, 33], [54, 33]];
const starfruit = {
  young: () => layers(soil, s => bushTop(s, false), loose(soilBits)),
  ripe: () => layers(soil, s => bushTop(s, true), s => { const f = rp('#f2d44a'); for (const [x, y] of STARS) starShape(s, x, y, f); },
    loose(s => { soilBits(s); for (const [x, y] of STARS) { s.fix(x - 1, y - 2, '#fff6c0'); s.fix(x - 2, y - 1, '#fff6c0'); s.fix(x, y, '#c89a20'); s.fix(x, y - 6, '#5a7a30'); s.fix(x, y - 7, '#5a7a30'); } })) };
Object.assign(PLANT, {
  onion: { young: () => layers(soil, s => onionLeaves(s, false), loose(s => { soilBits(s); for (const x of [19, 32, 45]) { s.fix(x - 1, 48, '#e0b878'); s.fix(x, 48, '#d0a060'); s.fix(x + 1, 48, '#b08040'); } })),
    ripe: () => layers(soil, onionBulbs, s => onionLeaves(s, true),
      loose(s => { soilBits(s);
        /* the papery skin's lines and a root tuft */
        for (const [x, y, rx, ry] of ONIONS) { for (const o of [-.45, .1, .55]) for (let k = -ry + 2; k < ry - 1; k++) s.fix(Math.round(x + o * rx * Math.sqrt(1 - (k / ry) ** 2)), y + k, '#a8742e');
          s.fix(x - 2, y - 2, '#f6dcaa'); s.fix(x - 3, y - 1, '#f6dcaa'); for (const d of [-1, 0, 1]) s.fix(x + d, y + ry + 1, '#e8d8b0'); }
        for (const [x, y] of [[5, 36], [6, 37], [60, 38], [59, 37], [44, 22], [45, 23]]) s.fix(x, y, '#d8c060'); })) },
  cabbage: cabbage('#a8d878', '#6aaa4e', '#d8f0b8'),
  wheat,
  strawberry: berries('#e03a48', '#4e9a3c', '#ffe080'),
  pumpkin: { young: () => vine('#4e9a3c', ['#ffc23a', '#e08a18', '#c88a18']),
    ripe: () => fruitOnVine('#4e9a3c', s => { ribbed(s, 32, 43, 15, 10.5, PUMPKIN, 6); stem(s, [[31, 33], [32, 30]], rp('#6a6a30')); s.tone(33, 30, rp('#6a6a30'), 2); }) },
  goldleaf: { young: () => herb(false), ripe: () => herb(true) },
  sunbloom,
  moonmelon: { young: () => vine('#6aa890', ['#e8f0ff', '#a8c8ff', '#98a8c8']),
    ripe: () => layers(soil, s => { const g = rp('#6aa890'), sg = rp('#4a8a54'); stem(s, [[4, 46], [14, 43], [52, 44], [60, 46]], sg);
        for (const [x, y, a] of [[10, 40, -.3], [54, 40, .3], [21, 33, -.15], [43, 32, .15]]) { stem(s, [[x + (x < 32 ? 2 : -2), 45], [x, y + 2]], sg); bigLeaf(s, x, y, 10, a, g, 5, .62); } },
      s => ribbed(s, 32, 44, 16, 9, MELON, 4, rp('#6a8ad0')),
      loose(s => { soilBits(s); tendril(s, 6, 40, '#7ac0a0'); for (const [x, y] of [[24, 39], [28, 37], [37, 40], [20, 44], [42, 38]]) s.fix(x, y, '#f4f8ff'); s.fix(25, 38, '#dce8ff'); })) },
  starfruit,
  /* the hybrids: a parent's shape in the cross's colours */
  butterspud: { young: PLANT.potato.young,
    ripe: () => layers(soil, s => { ribbed(s, 19, 52, 7.5, 5, rp('#e0a83a'), 3); ribbed(s, 44, 53, 6.5, 4.4, rp('#d8982e'), 3); }, s => potatoLeaves(s, true),
      loose(s => { soilBits(s); for (const [x, y] of [[24, 15], [38, 13], [48, 22], [14, 24], [31, 24]]) flower5(s, x, y, '#ffd060', '#e08a18', '#c88a18'); })) },
  rosehead: cabbage('#e07a98', '#6aaa4e', '#ffd0dc'),
  honeyberry: berries('#f0b030', '#7aa83e', '#8a5a18') });
/* ---------- pepper: a vine climbing a stake, heart-shaped leaves; ready, hanging spikes of berries turning red ---------- */
const pepperVine = (s, top) => { const pole = rp('#9a7448'), g = rp('#3e8a36'), g2 = rp('#55a044'), sg = rp('#4a7a30');
  for (let y = top - 2; y <= 50; y++) { s.tone(31, y, pole, 3); s.tone(32, y, pole, 2); s.tone(33, y, pole, 1); }
  stem(s, [[32, 49], [28, 42], [35, 34], [29, 26], [34, top + 4]], sg);
  for (const [x, y, a] of [[27, 42, -2.6], [36, 35, -.5], [28, 27, -2.5], [35, top + 6, -.6], [25, 34, -2.9], [38, 44, -.2]].filter(p => p[1] > top)) { leaflet(s, x, y, a, 10, 4.2, y % 2 ? g : g2); } };
const spike = (s, x, y, n, ripe) => { for (let k = 0; k < n; k++) { const c = rp(!ripe ? '#7ab040' : k < n / 2 ? '#c8302a' : k < n - 1 ? '#e0602a' : '#8ab040'); rell(s, x - 1, y + k * 2.4, 1.6, 1.4, 0, c); rell(s, x + 1.4, y + 1.2 + k * 2.4, 1.6, 1.4, 0, c); } };
const pepper = {
  young: () => layers(soil, s => pepperVine(s, 22), loose(soilBits)),
  ripe: () => layers(soil, s => pepperVine(s, 12), s => { spike(s, 24, 30, 6, true); spike(s, 40, 22, 6, true); spike(s, 22, 44, 3, true); spike(s, 41, 38, 5, true); },
    loose(s => { soilBits(s); for (const [x, y] of [[23, 31], [39, 23], [40, 39]]) { s.fix(x, y, '#ffd0c0'); } s.fix(32, 9, '#c8a070'); })) };
/* ---------- oats: a tuft of blades; ready, tall straw with nodding heads of hanging spikelets ---------- */
const oatTuft = (s, n, h, lean) => { const g = rp('#5a9a3e'), g2 = rp('#6aac48');
  for (let i = 0; i < n; i++) { const x = 12 + i * (40 / (n - 1)), a = -1.57 + (i - (n - 1) / 2) * lean; leaflet(s, x, 49, a, h * (.75 + (i % 3) * .12), 2, i % 2 ? g : g2); } };
const oats = {
  young: () => layers(soil, s => oatTuft(s, 8, 26, .14), loose(soilBits)),
  ripe: () => layers(soil, s => oatTuft(s, 7, 16, .2),
    s => { const st = rp('#c8b060'), h = rp('#e8d898'); for (const [x, top] of [[14, 12], [24, 6], [34, 4], [44, 8], [52, 14]]) { stem(s, [[x, 49], [x + 1, top]], st);
      for (let k = 0; k < 4; k++) { const y = top + 3 + k * 5; for (const d of [-1, 1]) { stem(s, [[x + 1, y], [x + 1 + d * 4, y + 3]], st); rell(s, x + 1 + d * 4.6, y + 6, 1.4, 2.8, d * .25, h); } } } },
    loose(s => { soilBits(s); for (const [x, y] of [[19, 11], [29, 6], [39, 9], [49, 13]]) s.fix(x, y, '#fff4c8'); })) };
/* ---------- flax: slender upright stalks with fine leaves; ready, sky-blue flowers and round seed bolls ---------- */
const flaxStalks = (s, top, n) => { const sg = rp('#5a9a40'), g = rp('#6aac48');
  for (let i = 0; i < n; i++) { const x = 14 + i * (36 / (n - 1)), t = top + (i % 3) * 4; stem(s, [[x, 49], [x + (i % 2 ? 1 : -1), t]], sg);
    for (let y = 44; y > t + 4; y -= 6) leaflet(s, x, y, i % 2 ? -.6 : -2.5, 5, 1.2, g); } };
const flax = {
  young: () => layers(soil, s => flaxStalks(s, 26, 7), loose(soilBits)),
  ripe: () => layers(soil, s => flaxStalks(s, 10, 8),
    s => { const b = rp('#7a9ae0'), boll = rp('#c8a858'); for (let i = 0; i < 8; i++) { const x = 14 + i * (36 / 7) + (i % 2 ? 1 : -1), y = 10 + (i % 3) * 4; if (i % 3 === 1) rell(s, x, y - 1, 2.4, 2.4, 0, boll);
      else for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 - Math.PI / 2; rell(s, x + Math.cos(a) * 2.4, y - 2 + Math.sin(a) * 2.4, 1.8, 1.8, 0, b); } } },
    loose(s => { soilBits(s); for (let i = 0; i < 8; i++) if (i % 3 !== 1) { const x = 14 + i * (36 / 7) + (i % 2 ? 1 : -1), y = 10 + (i % 3) * 4; s.fix(x, y - 2, '#f8e880'); } })) };
Object.assign(PLANT, { pepper, oats, flax });
const STAGE = { 0: () => layers(soil, loose(s => { soilBits(s); sown(s); })), 1: sprout };
/* an empty plot: a raised garden bed seen from a little above, plank edging round dark raked soil, the furrows running
   across it, so it reads as a bed waiting for seed rather than a loaf (polish sweep, 20 Dec 2026) */
const emptyBed = () => layers(s => {
  const wood = rp('#9a6c40'), dirt = rp('#5e4230'), inside = (x, y, m) => { const t = (y - 36) / 22, half = 22 + t * 7 - m; return y >= 36 + m && y <= 58 - m && Math.abs(x + .5 - 32) <= half; };
  each((x, y) => { if (!inside(x, y, 0)) return;
    if (!inside(x, y, 3)) { const front = y > 54, plankSeam = (x % 12 === 0 && front); s.tone(x, y, wood, plankSeam ? 1 : front ? (y === 55 ? 3 : 2) : y < 39 ? 3 : 2); return; }
    const row = (y - 39) % 4, lv = row === 0 ? 3 : row === 3 ? 1 : 2; s.tone(x, y, dirt, Math.max(0, lv - (hash(x, y, 5) % 13 === 0 ? 1 : 0))); });
}, loose(s => {
  for (const [x, y] of [[16, 44], [27, 49], [38, 42], [45, 51], [22, 52]]) { s.fix(x, y, '#7e5e44'); s.fix(x + 1, y, '#3e2a1c'); }
  for (const [x, y] of [[33, 46]]) { s.fix(x, y, '#a8a098'); s.fix(x + 1, y, '#8a8278'); s.fix(x, y + 1, '#6e6862'); s.fix(x + 1, y + 1, '#6e6862'); }
  for (const x of [11, 53]) for (let y = 37; y <= 39; y++) s.fix(x, y, '#5a3e22');
}));
A.PLANT_BIG = PLANT;
/* null where the crop has no big drawing yet: the plot then shows its small one */
A.plantBigUrl = (stage, crop) => {
  const st = Math.max(0, Math.min(3, stage | 0)), k = crop && PLANT[crop];
  const make = !crop ? emptyBed : st <= 1 ? (k ? STAGE[st] : null) : k ? (st === 2 ? k.young : k.ripe) : null;
  if (!make) return null;
  return A.url('plantbig:' + st + ':' + (crop || 'empty'), () => { const cols = make(), fin = A.finishCols ? A.finishCols(cols, N, N, 0) : cols, s = Spr(N, N); s.render = () => fin.slice(); return s; });
};
})();
