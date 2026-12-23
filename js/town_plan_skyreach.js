/* Idlewick: Highstairs from its own plan (owner, 13 Dec 2026: "Good, do the other six"; docs/town-identities.md).
   The monastery town: a few buildings on separate peaks standing out of a sea of cloud, joined by rope bridges. White
   halls under curved tiled roofs with upturned eaves, prayer flags strung between poles, the library in the
   monastery's tower, the tea house with its paper lanterns, an apiary of hives and terraced herb beds. Bees, cranes and
   mountain goats; no dogs, no hens. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.TOWN_ART || !A.TOWN_PLANS) return;
const { Spr, fixed, mix, hash2, GLASS, DARK_GLASS, LW, LH } = A.townPx, { spr, shade, rockPx, rec } = A.TOWN_ART.kit;
const W = 640;

/* ---- the halls: white walls framed in dark timber under a curved roof whose eaves turn up at the corners ---- */
const ROOFS = ['#b0402e', '#c0563a', '#5a6478', '#4a6a5a', '#a83a2a'];
const curvedRoof = (s, x0, w, y0, d, m) => { const L = x0 - 3, R = x0 + w + 3, pts = [[L - 1, y0 + d - 3], [L + 2, y0 + d], [R - 2, y0 + d], [R + 1, y0 + d - 3], [R - 4, y0 + d - 1], [x0 + w - 2, y0 + 2], [x0 + 2, y0 + 2], [L + 4, y0 + d - 1]];
  s.poly(pts, m); s.rect(x0 + 1, y0, w - 2, 3, m); s.edges(m); for (let x = L + 3; x < R - 3; x += 2) s.line(x, y0 + 4 + Math.abs(x - (x0 + w / 2)) / w * 2, x, y0 + d - 1, m, 1); s.line(x0 + 1, y0, x0 + w - 2, y0, m, 4); };
const pagoda = o => { const v = o.v || 0, w = o.w, two = o.st >= 2 || !!(v & 4), wh = 12, up = two ? 9 : 0, d = 8, H = up + d + wh + 4, s = new Spr(w + 10, H), wx = 5, base = H - 1, out = { windows: [] };
  const wall = s.mat('#e6e2d8'), tb = s.mat('#4a3428'), rf = s.mat(o.roof || ROOFS[v % ROOFS.length]), st = s.mat('#8a8a92'), y0 = up;
  if (two) { s.rect(wx + 6, up - 4, w - 12, 5, wall); curvedRoof(s, wx + 7, w - 14, 0, 6, rf); }
  s.rect(wx, y0 + d - 1, w, wh + 1, wall); for (let x = wx; x <= wx + w - 2; x += Math.max(6, Math.round((w - 2) / Math.round((w - 2) / 7)))) s.rect(x, y0 + d - 1, 2, wh + 1, tb); s.rect(wx, y0 + d + 3, w, 1, tb, { flat: 1 }); curvedRoof(s, wx, w, y0, d, rf);
  s.rect(wx - 1, base - 1, w + 2, 2, st); const dx = wx + Math.floor(w / 2) - 2; s.rect(dx, base - 8, 5, 7, s.mat('#6a3a24'));
  for (const X of [wx + 3, wx + w - 7]) { if (Math.abs(X - dx) < 5) continue; const g = s.mat(o.lit ? GLASS : DARK_GLASS); s.rect(X, y0 + d + 5, 4, 4, g, { flat: o.lit ? 3 : 1 }); s.line(X + 2, y0 + d + 5, X + 2, y0 + d + 8, tb, 1); if (o.lit) out.windows.push([X, y0 + d + 5, 4, 4]); }
  return rec(s, base, wx, Object.assign(out, { door: [dx + 2, base], chimney: o.lit && (v & 1) ? [wx + w - 6, y0 + 2] : null })); };
/* the tea house: a long low hall with a veranda on posts and red paper lanterns along the eave */
const teahouse = o => { const b = pagoda(Object.assign({}, o, { st: 1, v: 8, roof: '#4a6a5a' })), K = b.c.fineK || 1, c = document.createElement('canvas'); c.width = b.c.width; c.height = b.c.height + 2 * K; c.lw = b.c.lw; c.lh = b.c.lh + 2; c.fineK = K;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(b.c, 0, 0); const lamps = [];
  for (let i = 0; i < 4; i++) { const lx = b.wx + 2 + Math.round(i * (o.w - 6) / 3), ly = b.base - 12; x.fillStyle = '#2a1410'; x.fillRect((lx - 1) * K, (ly - 1) * K, 3 * K, 5 * K); x.fillStyle = '#e04a2a'; x.fillRect(lx * K, ly * K, K, 3 * K); x.fillStyle = '#ffb060'; x.fillRect(lx * K, ly * K, K, K); lamps.push([lx, ly + 1, '#ff8a5a']); }
  return Object.assign({}, b, { c, h: LH(c), lamps }); };
Object.assign(A.TOWN_ART.arch, { pagoda, teahouse });

/* ---- the ground: the far peaks, the sea of cloud, the peaks the town stands on and the rope bridges between ---- */
const CLOUD = ['#8a96b0', '#a4aec4', '#bcc6d8', '#d4dce8', '#eaf0f6'], RK = ['#2a2e3c', '#3a3f50', '#4e5466', '#646a7e', '#7c8296'];
const inPlat = (p, x, y) => { const n = Math.sin(x / 9 + p.x0) * 2.4 + Math.sin(x / 3.7) * 1.2 + Math.sin(y / 5 + p.y0) * 1.4, r = 20, cx = Math.max(p.x0 + r, Math.min(p.x1 - r, x)), cy = Math.max(p.y0 + r, Math.min(p.y1 - r, y));
  return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= (r + n) * (r + n) && y >= p.y0 + n * .6; };
Object.assign(A.TOWN_ART.ground, {
  cloudsea: (K, b) => { const { x, f, rnd } = K; f(CLOUD[1], 0, 0, W, K.H);
    for (const [px, ph, pw] of [[40, 44, 70], [170, 54, 90], [320, 40, 66], [460, 52, 84], [610, 46, 70]]) { x.fillStyle = '#6a7084'; x.beginPath(); x.moveTo(px - pw, 60); x.lineTo(px, 60 - ph); x.lineTo(px + pw, 60); x.fill();
      x.fillStyle = '#80869a'; x.beginPath(); x.moveTo(px - pw * .9, 60); x.lineTo(px, 60 - ph); x.lineTo(px - pw * .2, 60); x.fill(); x.fillStyle = '#e4eaf4'; x.beginPath(); x.moveTo(px - pw * .3, 60 - ph * .68); x.lineTo(px, 60 - ph); x.lineTo(px + pw * .3, 60 - ph * .68); x.lineTo(px, 60 - ph * .76); x.fill(); }
    for (let i = 0; i < 70; i++) { const cx = rnd() * W, cy = 40 + rnd() * (K.H - 30), r = 10 + rnd() * 22, c = Math.floor(rnd() * 3) + 1; x.fillStyle = CLOUD[c]; x.beginPath(); x.ellipse(cx, cy, r * 1.7, r * .55, 0, 0, 7); x.fill(); x.fillStyle = CLOUD[c + 1]; x.beginPath(); x.ellipse(cx - r * .3, cy - r * .2, r * 1.1, r * .3, 0, 0, 7); x.fill(); } },
  peaks: (K, b) => { const { x, rnd } = K;
    for (const p of b.at) { const cx = (p.x0 + p.x1) / 2, hw = (p.x1 - p.x0) / 2, d = p.d || 26, seed = Math.round(p.x0), lips = new Map();
      shade(K, p.x0 - 4, p.y0, p.x1 - p.x0 + 8, p.y1 - p.y0 + d + 4, (X, Y) => { if (inPlat(p, X, Y)) { const g = hash2(Math.floor(X * 2), Math.floor(Y * 2)), e = Y - p.y0; return e < 2.5 ? '#7a8a7a' : g > .93 ? '#6a8270' : g < .06 ? '#3a4c44' : (Math.floor(X / 5) + Math.floor(Y / 4)) % 7 === 0 ? '#526a5c' : '#4a6256'; }
        const t = (X - cx) / (hw + 2), bot = p.y1 + d * (1 - t * t * t * t) - Math.abs(Math.sin(X / 6)) * 4; if (Y > bot || Math.abs(t) > 1) return null;
        /* under the plateau's edge in this column: the cliff, in jittered rock facets */
        const key = Math.round(X * 8); let lip = lips.get(key); if (lip == null) { lip = -1; for (let yy = p.y1 + 14; yy > p.y0; yy -= .5) if (inPlat(p, X, yy)) { lip = yy; break; } lips.set(key, lip); }
        if (lip < 0 || Y < lip) return null; return Y < lip + 1 ? RK[4] : rockPx(X, Y, seed, RK, 9, 7); });
      for (let i = 0; i < 9; i++) { const mx = p.x0 + rnd() * (p.x1 - p.x0), my = p.y1 + d - 4 + rnd() * 8, r = 8 + rnd() * 12; x.fillStyle = CLOUD[2 + (i % 2)]; x.beginPath(); x.ellipse(mx, my, r * 1.6, r * .45, 0, 0, 7); x.fill(); } } },
  ropebridge: (K, s) => { const { f, FQ } = K, pts = s.pts;
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])), vert = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
      for (let j = 0; j <= n; j++) { const t = j / n, X = a[0] + (b[0] - a[0]) * t, Y = a[1] + (b[1] - a[1]) * t;
        if (vert) { f('rgba(20,24,40,.35)', X - 3, Y + 3, 7, 1); f(j % 2 ? '#6a4a2c' : '#8a6a44', X - 3, Y - 1, 7, 1); f('#c8b890', X - 4, Y - 1, FQ * 2, 1); f('#c8b890', X + 4 - FQ, Y - 1, FQ * 2, 1); }
        else { f('rgba(20,24,40,.35)', X, Y + 2, 1, 1); f(j % 2 ? '#6a4a2c' : '#8a6a44', X, Y - 3, 1, 5); f('#c8b890', X, Y - 5, 1, FQ * 2); f('#c8b890', X, Y + 2, 1, FQ * 2); } } }
    for (const [X, Y] of [pts[0], pts[pts.length - 1]]) for (const dx of [-4, 4]) K.put(Y + 1, () => { f('#2a1c14', X + dx - 1, Y - 8, 3, 9); f('#8a6a44', X + dx, Y - 7, 1, 7); }); }
});
/* prayer flags on a sagging line between two poles; the hives; the terraced herb beds */
const FLAGS = ['#3a6ab0', '#f0ece0', '#c83a2a', '#3a8a4a', '#e0b030'];
const hiveArt = () => spr('skhive', 9, 11, s => { const wd = s.mat('#c8a060'), rf = s.mat('#8a5a3a'), dk = s.mat(fixed('#2a1c10')); s.rect(1, 3, 7, 7, wd); s.rect(1, 6, 7, 1, rf, { flat: 1 }); s.rect(0, 1, 9, 2, rf); s.rect(3, 8, 3, 1, dk, { flat: 1 }); s.rect(1, 10, 1, 1, rf); s.rect(7, 10, 1, 1, rf); });
Object.assign(A.TOWN_ART.props, {
  prayerflags: (K, p) => K.put(Math.max(p.a[1], p.b[1]) + 1, () => { const { f, FQ } = K, [a, b] = [p.a, p.b], n = Math.ceil(Math.abs(b[0] - a[0]));
    for (const [X, Y] of [a, b]) { f('#2a1c14', X - 1, Y - 18, 3, 19); f('#8a6a44', X, Y - 17, 1, 17); }
    for (let j = 0; j <= n; j++) { const t = j / n, X = a[0] + (b[0] - a[0]) * t, Y = a[1] - 17 + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 6; f('#c8b890', X, Y, 1, FQ * 2);
      if (j % 4 === 2) { const c = FLAGS[(j / 4 | 0) % 5]; f(mix(c, '#1a1838', .5), X - 1, Y, 3, 4); f(c, X - 1 + FQ, Y + FQ, 3 - FQ * 2, 3); } } }),
  hives: (K, p) => { for (const [x, y] of p.at) K.put(y, () => { const c = hiveArt(); K.shadow(x + 4.5, y - 1, 4, 1.5); K.blit(c, x, y - LH(c)); }); },
  herbbeds: (K, p) => { const { f } = K; for (let i = 0; i < p.n; i++) { const y = p.y + i * 7; f('#5a5a62', p.x - 1, y + 5, p.w + 2, 2); f('#8a8a92', p.x - 1, y + 5, p.w + 2, 1); f('#3e3020', p.x, y, p.w, 5);
      for (let q = p.x + 2; q < p.x + p.w - 2; q += 3) { const c = ['#5a9a4a', '#7a6aa8', '#6aa060', '#a8a040'][(i + (q >> 3)) % 4]; f('#2e4a26', q - 1, y + 1, 3, 3); f(c, q, y + 1, 1, 2); } } }
});

/* ---- the plan ---- */
const PEAKS = [{ x0: 8, y0: 96, x1: 214, y1: 190, d: 28 }, { x0: 244, y0: 62, x1: 436, y1: 158, d: 26 }, { x0: 452, y0: 104, x1: 634, y1: 204, d: 28 },
  { x0: 198, y0: 250, x1: 442, y1: 326, d: 24 }, { x0: 10, y0: 258, x1: 150, y1: 330, d: 22 }, { x0: 486, y0: 262, x1: 632, y1: 330, d: 22 }];
const W1 = [[20, 180], [198, 180], [222, 172], [244, 152], [434, 152], [446, 170], [458, 194], [628, 194]], W2 = [[20, 322], [146, 322], [174, 326], [202, 320], [438, 320], [462, 326], [490, 322], [626, 322]];
const W3 = [[80, 180], [80, 192], [82, 226], [80, 262], [80, 322]], W4 = [[560, 194], [560, 206], [558, 236], [560, 266], [560, 322]];
A.TOWN_PLANS.skyreach = {
  bands: [{ k: 'cloudsea', y0: 0 }, { k: 'peaks', at: PEAKS }],
  stairs: [{ k: 'ropebridge', pts: [[198, 180], [222, 172], [244, 152]] }, { k: 'ropebridge', pts: [[434, 152], [446, 170], [458, 194]] }, { k: 'ropebridge', pts: [[146, 322], [174, 326], [202, 320]] },
    { k: 'ropebridge', pts: [[438, 320], [462, 326], [490, 322]] }, { k: 'ropebridge', pts: [[80, 192], [82, 226], [80, 262]] }, { k: 'ropebridge', pts: [[560, 206], [558, 236], [560, 266]] }],
  rows: [{ t: 'pagoda', base: 170, x0: 14, x1: 210, w: [28, 36], space: [6, 14], gaps: [[20, 80], [124, 166], [188, 214]] },
    { t: 'pagoda', base: 186, x0: 456, x1: 632, w: [28, 36], space: [6, 14], gaps: [[466, 508]] },
    { t: 'pagoda', base: 306, x0: 260, x1: 440, w: [28, 36], space: [8, 16], gaps: [[256, 300]] },
    { t: 'pagoda', base: 312, x0: 14, x1: 70, w: [28, 34] }],
  plots: [{ t: 'teahouse', x: 494, base: 312, w: 46 }],
  props: [{ t: 'prayerflags', a: [16, 120], b: [110, 128] }, { t: 'prayerflags', a: [464, 120], b: [512, 132] }, { t: 'prayerflags', a: [592, 120], b: [628, 150] }, { t: 'prayerflags', a: [210, 268], b: [300, 262] }, { t: 'prayerflags', a: [96, 280], b: [146, 300] },
    { t: 'hives', at: [[580, 300], [592, 304], [604, 300], [616, 304]] }, { t: 'herbbeds', x: 520, y: 112, w: 60, n: 3 }, { t: 'herbbeds', x: 584, y: 270, w: 42, n: 3 },
    { t: 'trees', kind: 'windpine', at: [[20, 150, 0], [420, 108, 0], [600, 134, 1], [204, 296, 0], [120, 274, 0]] }],
  landmark: { kind: 'monastery', x: 276, base: 146 },
  sites: { sky_windchimes: [130, 136], sky_bell: [402, 110], sky_scriptorium: [470, 152], sky_terraces: [262, 272], bridge: [164, 270], sky_eyrie: [100, 280] }, spare: [[40, 300]],
  house: { x: 30, base: 170, w: 32, look: { style: 'pagoda', w: 32, v: 3 } },
  bell: { x: 194, y: 142, w: 16, h: 24 },
  lamps: [[100, 184], [356, 156], [600, 198], [320, 324], [530, 326]],
  traps: [[30, 110], [470, 116], [620, 280]],
  folk: { at: [[360, 154], [290, 152], [150, 182], [520, 196], [300, 322], [380, 322], [540, 324]], n: [2, 6] },
  walk: [W1, W2, W3, W4],
  life: { hens: false, cats: [], goats: [[24, 70, 324], [600, 630, 196], [210, 250, 322]], cranes: [[236, 312], [176, 150]], bees: [[598, 296]], crabs: [], gulls: 0, ravens: 0 },
  style: { clouds: true },
  clear: [[14, 172, 186, 14], [240, 144, 198, 14], [454, 186, 180, 14], [200, 312, 240, 14], [14, 314, 136, 14], [488, 314, 144, 14], [76, 180, 10, 146], [554, 194, 10, 132], [194, 142, 16, 24]]
};
})();
