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
const STAGE = { 0: () => layers(soil, loose(s => { soilBits(s); sown(s); })), 1: sprout };
A.PLANT_BIG = PLANT;
/* null where the crop has no big drawing yet: the plot then shows its small one */
A.plantBigUrl = (stage, crop) => {
  const st = Math.max(0, Math.min(3, stage | 0)), k = crop && PLANT[crop];
  const make = !crop ? STAGE[0] : st <= 1 ? (k ? STAGE[st] : null) : k ? (st === 2 ? k.young : k.ripe) : null;
  if (!make) return null;
  return A.url('plantbig:' + st + ':' + (crop || ''), () => { const cols = make(), fin = A.finishCols ? A.finishCols(cols, N, N, 0) : cols, s = Spr(N, N); s.render = () => fin.slice(); return s; });
};
})();
