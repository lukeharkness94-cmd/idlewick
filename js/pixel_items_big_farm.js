/* Idlewick pixel art: farm on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"); see
   js/pixel_items_big.js. Seeds, crops, farm produce, raw meat, field food and the brewed draughts, each the subject and
   colours of its 16 x 16 sprite drawn with the detail 64 px allows: seed packets with a picture window, a coloured band
   and their own seeds spilling out (the three rare seeds in labelled jars), crops sphere-lit with eyes, ribs, veins,
   grains and seed pits, produce with its wrapping, raw cuts showing their fat, bone and grain, and every bottle its own
   shape with glass, liquid, stopper and what floats inside. Light from the top left, five-step ramps, each part drawn
   and outlined on its own layer in its material's darkest colour, loose details (glints, steam, sparkles) last without
   an outline. Registered in A.ITEM_BIG; the ids are listed in A.ITEM_BIG_farm. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG) return;
const { Spr, ramp, mix, sphere } = A, N = 64, rp = (c, o) => ramp(c, o);

/* ---------- layers and shape helpers ---------- */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const loose = f => ({ f, outline: false });
const px = (s, pts, c) => { for (const [x, y] of pts) s.fix(x, y, c); };
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const hash = (x, y, k = 1) => (((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) >>> 0);
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
/* a rotated (and optionally lumpy) ellipse, sphere-lit in screen space; wob = [amount, lobes, phase] */
function rell(s, cx, cy, rx, ry, a, r, o = {}) {
  const c = Math.cos(a), sn = Math.sin(a), R = Math.ceil(Math.max(rx, ry) * (1 + (o.wob ? o.wob[0] : 0))) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy, u = (dx * c + dy * sn) / rx, v = (-dx * sn + dy * c) / ry;
    let d = u * u + v * v; if (o.wob) d /= (1 + o.wob[0] * Math.sin(Math.atan2(v, u) * o.wob[1] + o.wob[2])) ** 2;
    if (d > 1) continue; if (o.flat) { s.dot(x, y, r); continue; }
    s.tone(x, y, r, sphere(u * c - v * sn, u * sn + v * c));
  }
}
/* an upright ellipse centred on a pixel, sphere-lit like the rest of this file (small ones edge-lit) */
const E = (s, cx, cy, rx, ry, r, o = {}) => rell(s, Math.floor(cx) + .5, Math.floor(cy) + .5, rx + .3, ry + .3, 0, r, { flat: o.flat || Math.min(rx, ry) < 1.5 });
/* a filled shape from a test, lit by a function of the normalised position */
const fill = (s, test, r, lit) => each((x, y) => { const n = test(x + .5, y + .5); if (n) s.tone(x, y, r, lit(n[0], n[1], x, y)); });
const cyl = nx => nx < -.62 ? 3 : nx < -.36 ? 4 : nx < -.1 ? 3 : nx > .62 ? 1 : 2;
/* a thick lit rod from (x0, y0) to (x1, y1) */
function rod(s, x0, y0, x1, y1, w, m) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = (nx + ny < 0) ? 1 : -1;
  each((x, y) => { const qx = x + .5 - x0, qy = y + .5 - y0, t = (qx * dx + qy * dy) / (L * L); if (t < -.02 || t > 1.02) return; const d = qx * nx + qy * ny; if (Math.abs(d) > w / 2) return;
    const k = d * up / (w / 2); s.tone(x, y, m, k > .35 ? 3 : k < -.45 ? 1 : 2); });
}
/* marks cut in a shape already drawn in ramp r: a step of the same ramp where it is */
const marks = (s, r, segs, lv = 1) => { for (const [x0, y0, x1, y1] of segs) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), p = s.at(x, y); if (p && p.r === r) s.tone(x, y, r, lv); } } };
const speck = (s, r, every, lv, seed = 1) => each((x, y) => { if (hash(x, y, seed) % every) return; const p = s.at(x, y); if (p && p.r === r && !p.fix) s.tone(x, y, r, lv); });
/* a curve through points as a fixed line */
const curve = (s, pts, c) => { for (let i = 0; i + 1 < pts.length; i++) s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], null, c); };
/* a sparkle: a small plus with a bright core */
const sparkle = (s, x, y, c = '#fff6c8', big) => { s.fix(x, y, '#ffffff'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.fix(x + a, y + b, c); if (big) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) s.fix(x + a, y + b, mix(c, '#5a4a6a', .3)); };
/* a pointed leaf from (x0, y0) along angle a, length L, half-width w, with a midrib */
function leaf(s, x0, y0, a, L, w, r) {
  const c = Math.cos(a), sn = Math.sin(a);
  for (let y = Math.floor(y0 - L - w); y <= y0 + L + w; y++) for (let x = Math.floor(x0 - L - w); x <= x0 + L + w; x++) {
    const dx = x + .5 - x0, dy = y + .5 - y0, t = (dx * c + dy * sn) / L, d = -dx * sn + dy * c; if (t < 0 || t > 1) continue;
    const hw = w * Math.sin(Math.PI * Math.min(1, t * 1.08)) ** .7; if (Math.abs(d) > hw) continue;
    const side = d * (sn - c) > 0; s.tone(x, y, r, Math.abs(d) < .6 ? 1 : side ? 3 : 2);
  }
}

/* ---------- small crop pictures for the packets and jar labels: a crop at about 18 px ---------- */
const MINI = {
  potato: (s, x, y) => { rell(s, x - 3, y + 2, 7, 5, -.3, rp('#b8865a'), { wob: [.07, 3, 1] }); rell(s, x + 5, y + 3, 5, 4, .4, rp('#a87a50'), { wob: [.06, 3, 2] }); },
  pepper: (s, x, y) => { for (let k = 0; k < 5; k++) { E(s, x - 2, y - 4 + k * 3, 2, 1.6, rp(k < 3 ? '#c8302a' : '#e0602a')); E(s, x + 2, y - 3 + k * 3, 2, 1.6, rp(k < 3 ? '#c8302a' : '#e0602a')); } leaf(s, x + 3, y - 6, -.5, 8, 3, rp('#4e8a3a')); },
  oats: (s, x, y) => { const h = rp('#e0cc88'); s.line(x, y + 9, x, y - 7, rp('#b8a050')); for (const [dx, dy] of [[-4, -3], [4, -2], [-5, 2], [5, 3], [-2, 6]]) E(s, x + dx, y + dy, 1.6, 2.6, h); },
  flax: (s, x, y) => { const b = rp('#7a9ae0'); for (const dx of [-5, 0, 5]) s.line(x + dx * .4, y + 9, x + dx, y - 1, rp('#5a9a40')); for (const [dx, dy] of [[-5, -3], [5, -3]]) for (let k = 0; k < 5; k++) { const a = k * 1.2566; E(s, x + dx + Math.cos(a) * 2, y + dy + Math.sin(a) * 2, 1.4, 1.4, b); } E(s, x, y - 4, 2, 2, rp('#c8a858')); },
  onion: (s, x, y) => { E(s, x, y + 3, 7, 6.5, rp('#d8a050')); s.poly([[x - 3, y - 2], [x + 3, y - 2], [x + 1, y - 6], [x - 1, y - 6]], rp('#d8a050')); },
  cabbage: (s, x, y) => { E(s, x - 4, y + 3, 6, 5, rp('#3e8a3a')); E(s, x + 4, y + 3, 6, 5, rp('#3e8a3a')); E(s, x, y + 1, 7, 6, rp('#7cc05a')); },
  wheat: (s, x, y) => { const g = rp('#e0b848'); for (const dx of [-4, 0, 4]) { s.line(x + dx * .4, y + 9, x + dx, y - 1, g); for (let k = 0; k < 4; k++) { s.dot(x + dx - 1, y - 2 - k * 2, g); s.dot(x + dx + 1, y - 3 - k * 2, g); s.dot(x + dx, y - 2 - k * 2, g); } } },
  strawberry: (s, x, y) => { s.poly([[x - 7, y - 1], [x + 7, y - 1], [x + 5, y + 5], [x, y + 9], [x - 5, y + 5]], rp('#d83848')); E(s, x - 3, y - 1, 4, 3, rp('#d83848')); E(s, x + 3, y - 1, 4, 3, rp('#d83848')); },
  pumpkin: (s, x, y) => { E(s, x, y + 3, 9, 6.5, rp('#e8782c')); s.rect(x - 1, y - 5, 2, 4, rp('#6a5a2a')); },
  goldleaf: (s, x, y) => { const g = rp('#e8c032'); leaf(s, x, y + 8, -1.57, 15, 3.4, g); leaf(s, x - 1, y + 8, -2.2, 12, 3, g); leaf(s, x + 1, y + 8, -.95, 12, 3, g); },
  sunbloom: (s, x, y) => { const p = rp('#f0c428'); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; E(s, x + Math.cos(a) * 6, y + 1 + Math.sin(a) * 6, 2.2, 2.2, p); } E(s, x, y + 1, 4.6, 4.6, rp('#6a4024')); },
  moonmelon: (s, x, y) => { E(s, x, y + 3, 9, 7, rp('#8ab0e0')); },
  starfruit: (s, x, y) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, R = i % 2 ? 3.6 : 8.6; pts.push([x + Math.cos(a) * R, y + 2 + Math.sin(a) * R]); } s.poly(pts, rp('#e8dc5a')); },
  butterspud: (s, x, y) => { rell(s, x, y + 3, 8, 6.4, -.2, rp('#e8b040', { gl: .8 }), { wob: [.05, 3, 0] }); },
  rosehead: (s, x, y) => { E(s, x - 4, y + 4, 6, 4.4, rp('#4a9040')); E(s, x + 4, y + 4, 6, 4.4, rp('#4a9040')); E(s, x, y + 1, 5.6, 5, rp('#e06a98')); },
  honeyberry: (s, x, y) => { const b = rp('#f0b030'); for (const [dx, dy] of [[-4, 0], [0, -1], [4, 0], [-2, 4], [2, 4], [0, 8]]) E(s, x + dx, y + dy, 2.6, 2.6, b); }
};
/* the details of the small pictures (loose) */
const MINI_FX = {
  potato: (s, x, y) => px(s, [[x - 5, y + 1], [x - 1, y + 3], [x + 5, y + 2]], '#6a4428'),
  pepper: (s, x, y) => px(s, [[x - 3, y - 5], [x + 1, y - 4], [x - 3, y + 1]], '#ffd0c0'),
  oats: (s, x, y) => px(s, [[x - 4, y - 5], [x + 4, y - 4]], '#fff4c8'),
  flax: (s, x, y) => px(s, [[x - 5, y - 3], [x + 5, y - 3]], '#f8e880'),
  onion: (s, x, y) => { px(s, [[x - 3, y + 1], [x - 3, y + 2], [x - 3, y + 3], [x + 2, y + 1], [x + 2, y + 2], [x + 2, y + 3]], '#b07a30'); px(s, [[x - 1, y - 7], [x - 2, y - 8], [x + 1, y - 7], [x + 2, y - 9], [x + 2, y - 8]], '#5aa040'); },
  cabbage: (s, x, y) => curve(s, [[x, y + 6], [x - 1, y + 1], [x - 4, y - 2]], '#a8dc80'),
  wheat: () => {}, pumpkin: (s, x, y) => { px(s, [[x - 4, y], [x - 4, y + 1], [x - 4, y + 2], [x - 4, y + 3], [x - 4, y + 4], [x + 4, y], [x + 4, y + 1], [x + 4, y + 2], [x + 4, y + 3], [x + 4, y + 4]], '#b8501c'); px(s, [[x + 2, y - 6], [x + 3, y - 6], [x + 4, y - 7]], '#4e9a40'); },
  strawberry: (s, x, y) => { px(s, [[x - 3, y + 1], [x + 2, y], [x - 1, y + 4], [x + 3, y + 3], [x, y + 6], [x - 4, y + 3]], '#f8e070'); px(s, [[x - 2, y - 3], [x - 1, y - 3], [x, y - 4], [x + 1, y - 3], [x + 2, y - 3], [x, y - 5]], '#3e8a3a'); },
  goldleaf: (s, x, y) => px(s, [[x - 1, y + 9], [x, y + 9], [x + 1, y + 9]], '#c03a48'),
  sunbloom: (s, x, y) => px(s, [[x - 1, y], [x + 1, y + 2], [x, y - 1]], '#3a2014'),
  moonmelon: (s, x, y) => { curve(s, [[x - 4, y - 3], [x - 5, y + 3], [x - 3, y + 8]], '#5a80b8'); curve(s, [[x + 3, y - 3], [x + 4, y + 3], [x + 3, y + 8]], '#5a80b8'); px(s, [[x - 2, y], [x - 1, y - 1]], '#f0f8ff'); },
  starfruit: (s, x, y) => px(s, [[x, y + 1], [x - 1, y + 2], [x + 1, y + 2], [x, y + 3]], '#a89a30'),
  butterspud: (s, x, y) => { px(s, [[x - 3, y + 1], [x + 3, y + 4]], '#a87018'); px(s, [[x - 4, y], [x - 3, y - 1]], '#fff6c0'); },
  rosehead: (s, x, y) => curve(s, [[x - 3, y + 1], [x, y - 2], [x + 3, y + 1], [x, y + 3], [x - 1, y + 1]], '#a83a68'),
  honeyberry: (s, x, y) => { px(s, [[x - 5, y - 1], [x - 1, y - 2], [x + 3, y - 1]], '#fff2b0'); px(s, [[x - 1, y - 5], [x, y - 4], [x + 1, y - 5], [x + 2, y - 6]], '#4e8a3a'); }
};

/* ---------- seed packets: a paper packet with a crimped top, a picture window, the crop's band, seeds spilling ---------- */
/* seeds spilled at the foot of the packet: each crop's own seed */
const SEEDS = {
  pepper: s => { for (const [x, y] of [[48, 56], [52, 58], [56, 56], [50, 60], [55, 60]]) E(s, x, y, 1.6, 1.6, rp('#3a2a26')); },
  oats: s => { for (const [x, y, a] of [[48, 56, .4], [53, 58, -.3], [57, 55, .8], [51, 60, 0]]) rell(s, x, y, 2.8, 1.4, a, rp('#d8c488')); },
  flax: s => { for (const [x, y, a] of [[48, 56, .4], [52, 58, -.3], [56, 56, .9], [50, 60, 0], [55, 60, .2]]) rell(s, x, y, 2, 1.2, a, rp('#a8642e', { gl: .8 })); },
  potato: s => { rell(s, 49, 56, 4.4, 3.4, .3, rp('#b0805a'), { wob: [.08, 3, 1] }); rell(s, 56, 58, 3.4, 2.8, -.2, rp('#a07450'), { wob: [.08, 3, 2] }); },
  onion: s => { for (const [x, y] of [[49, 57], [56, 58]]) { E(s, x, y, 3.2, 3, rp('#d8a050')); s.poly([[x - 1, y - 3], [x + 1, y - 3], [x, y - 5]], rp('#d8a050')); } },
  cabbage: s => { for (const [x, y] of [[47, 58], [50, 57], [53, 59], [56, 58], [51, 60], [58, 60], [45, 60]]) E(s, x, y, 1, 1, rp('#5a3a2a'), { flat: true }); },
  wheat: s => { for (const [x, y] of [[46, 58], [50, 57], [54, 59], [57, 57], [49, 60], [58, 60]]) E(s, x, y, 1.6, 1, rp('#d8a84a'), { flat: true }); },
  strawberry: s => { for (const [x, y] of [[47, 59], [50, 58], [52, 60], [55, 58], [57, 60], [49, 61]]) s.dot(x, y, rp('#d8c050')); },
  pumpkin: s => { for (const [x, y, a] of [[48, 57, .5], [54, 58, -.4], [58, 56, .9], [51, 60, 0]]) rell(s, x, y, 2.8, 1.6, a, rp('#f0e2b8'), { flat: true }); },
  goldleaf: s => { for (const [x, y] of [[47, 58], [50, 60], [53, 57], [56, 59], [59, 58]]) E(s, x, y, 1.4, 1, rp('#c89a20'), { flat: true }); },
  sunbloom: s => { for (const [x, y, a] of [[48, 57, .6], [53, 59, -.3], [57, 57, 1.1]]) rell(s, x, y, 3, 1.7, a, rp('#2e2a2a'), { flat: true }); },
  moonmelon: s => { for (const [x, y, a] of [[48, 58, .4], [53, 57, -.5], [57, 59, .2], [51, 61, 1]]) rell(s, x, y, 2.6, 1.5, a, rp('#c8dcf0'), { flat: true }); },
  starfruit: s => { for (const [x, y, a] of [[48, 58, .3], [54, 59, -.6], [58, 57, .9]]) rell(s, x, y, 2.4, 1.5, a, rp('#8a6a3a'), { flat: true }); }
};
const SEED_FX = {
  sunbloom: s => { for (const [x, y] of [[48, 57], [53, 59], [57, 57]]) { s.fix(x, y, '#d8d4c8'); s.fix(x - 1, y, '#a8a49a'); } },
  pumpkin: s => { for (const [x, y] of [[47, 56], [53, 58], [57, 55], [50, 60]]) s.fix(x, y, '#fffaf0'); },
  moonmelon: s => { for (const [x, y] of [[47, 57], [52, 57], [56, 58]]) s.fix(x, y, '#ffffff'); },
  potato: s => { px(s, [[48, 55], [51, 57], [56, 57]], '#6a4428'); px(s, [[49, 52], [50, 51], [50, 50]], '#e8d0f0'); }
};
function packet(crop, band, sky) {
  const paper = rp('#e6d6ae'), side = rp('#b8a47a'), B = rp(band), x0 = 12, x1 = 47, y0 = 9, y1 = 57;
  return layers(
    /* the packet's thickness on the right and its fold-over top */
    s => { s.poly([[x1, y0 + 2], [x1 + 3, y0], [x1 + 3, y1 - 2], [x1, y1]], side); },
    s => { s.rect(x0, y0, x1 - x0, y1 - y0, paper);
      for (let x = x0; x < x1; x++) { if (x % 3 === 0) s.erase(x, y0); }
      for (let x = x0 + 1; x < x1; x += 2) for (let y = y0 + 2; y <= y0 + 5; y++) s.tone(x, y, paper, 1);
      for (let x = x0; x < x1; x++) s.tone(x, y0 + 7, paper, 1);
      for (let x = x0 + 1; x < x1 - 1; x++) s.tone(x, y0 + 8, paper, 3);
      speck(s, paper, 37, 1, 4); speck(s, paper, 41, 3, 5);
      /* the window */
      const wx0 = x0 + 4, wx1 = x1 - 4, wy0 = y0 + 11, wy1 = y0 + 33, sk = rp(sky), soil = rp('#7a5634');
      for (let y = wy0 - 1; y <= wy1 + 1; y++) for (let x = wx0 - 1; x <= wx1 + 1; x++) { const edge = y === wy0 - 1 || y === wy1 + 1 || x === wx0 - 1 || x === wx1 + 1; if (edge) s.tone(x, y, paper, y === wy1 + 1 || x === wx1 + 1 ? 4 : 1); }
      for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) s.tone(x, y, y > wy1 - 4 ? soil : sk, y > wy1 - 4 ? (y === wy1 - 3 ? 3 : 2) : (y < wy0 + 6 ? 3 : y < wy0 + 13 ? 2 : 4));
      /* the band and its lettering */
      for (let y = y0 + 36; y <= y0 + 41; y++) for (let x = x0; x < x1; x++) s.tone(x, y, B, y === y0 + 36 ? 3 : y === y0 + 41 ? 1 : 2);
      for (let x = x0 + 4; x < x1 - 4; x++) if (hash(x, 3, band.length) % 4) s.tone(x, y0 + 38 + (x % 5 === 0 ? 1 : 0), B, 4);
      for (const yy of [y0 + 44, y0 + 46]) for (let x = x0 + 5; x < x1 - (yy === y0 + 46 ? 12 : 5); x++) if (hash(x, yy, 7) % 5) s.tone(x, yy, paper, 1);
      /* a crease from a corner */
      for (let i = 0; i < 9; i++) s.tone(x0 + 1 + i, y1 - 2 - i, paper, 4); },
    s => MINI[crop](s, (x0 + x1) / 2, y0 + 21),
    loose(s => { MINI_FX[crop](s, (x0 + x1) / 2, y0 + 21); px(s, [[x0 + 1, y0 + 2], [x0 + 1, y0 + 3]], '#fffaf0'); }),
    s => SEEDS[crop](s),
    SEED_FX[crop] && loose(SEED_FX[crop]));
}
/* the rare seeds: a glass jar of seeds with a lid of its own and a paper label tied on */
function seedJar(crop, seedCol, lid) {
  const glass = rp('#b8d0d0', { gl: .8 }), sd = rp(seedCol), cx = 31, top = 18, bot = 57, rx = 16;
  const inJar = (x, y) => { if (y < top || y > bot) return null; const X = x - cx, r = rx - (y < top + 4 ? (top + 4 - y) * 1.3 : 0) - (y > bot - 3 ? (y - bot + 3) * 1.2 : 0); return Math.abs(X) <= r ? [X / rx, (y - (top + bot) / 2) / ((bot - top) / 2)] : null; };
  return layers(
    s => fill(s, inJar, glass, nx => cyl(nx)),
    s => { fill(s, (x, y) => { const n = inJar(x, y); return n && y > top + 9 && Math.abs(n[0]) < .86 ? n : null; }, sd, (nx, ny, x, y) => { const h = hash(x, y, 3) % 7; return h === 0 ? 4 : h < 3 ? 1 : nx < -.4 ? 3 : 2; }); },
    s => { if (lid === 'cork') { const c = rp('#b8865a'); s.rect(cx - 12, top - 7, 24, 8, c); speck(s, c, 5, 1, 2); s.rect(cx - 14, top - 1, 28, 3, rp('#8a6a48')); }
      else if (lid === 'cloth') { const c = rp('#e07898'); s.poly([[cx - 17, top + 2], [cx - 14, top - 6], [cx + 14, top - 6], [cx + 17, top + 2], [cx + 12, top + 4], [cx + 6, top + 1], [cx, top + 4], [cx - 6, top + 1], [cx - 12, top + 4]], c); }
      else { const w = rp('#d89030', { gl: .8 }); s.rect(cx - 14, top - 6, 28, 7, w); for (const [x, h] of [[cx - 10, 5], [cx - 3, 3], [cx + 6, 6], [cx + 11, 3]]) s.rect(x, top + 1, 2, h, w); } },
    s => { const tw = rp('#8a6a3a'); s.line(cx - 15, top + 2, cx + 15, top + 2, tw); s.line(cx - 15, top + 3, cx + 15, top + 3, tw); },
    s => { const lb = rp('#efe2c0'); s.poly([[cx - 10, top + 15], [cx + 9, top + 13], [cx + 10, top + 31], [cx - 9, top + 33]], lb);
      for (let x = cx - 7; x < cx + 7; x++) if (hash(x, 9, 2) % 3) s.tone(x, top + 29 - Math.round((x - cx) * .1), lb, 1); },
    s => MINI[crop](s, cx, top + 19),
    loose(s => { MINI_FX[crop](s, cx, top + 19);
      if (lid === 'cloth') for (let x = cx - 13; x < cx + 13; x += 3) for (let y = top - 5; y < top + 1; y += 3) s.fix(x, y, '#fff0f4');
      for (let y = top + 6; y < bot - 6; y++) if (y % 9 < 6) s.fix(cx - 13, y, '#f4fcff'); px(s, [[cx - 12, top + 5], [cx - 11, top + 5]], '#ffffff'); }));
}

/* ---------- bottles ---------- */
/* a flask: shape is a test (x, y) -> normal or null, lit as a sphere or a cylinder; liquid fills below `level`; a neck,
   a lip and a stopper; extra layers float in the liquid */
function flask(o) {
  const glass = rp(o.glass || '#c8dce4', { gl: .85 }), liq = rp(o.liq, { gl: o.lgl ?? .7 }), nx0 = o.neck[0], nx1 = o.neck[1], ny0 = o.neck[2], ny1 = o.neck[3];
  const lit = o.round ? (a, b) => sphere(a, b) : (a) => cyl(a);
  return layers(
    o.behind,
    s => { fill(s, (x, y) => o.shape(x, y), glass, (a, b) => Math.min(4, lit(a, b) + 1));
      fill(s, (x, y) => { const n = o.shape(x, y); return n && y > o.level && o.inner(x, y) ? n : null; }, liq, (a, b) => lit(a, b));
      for (let y = ny0; y <= ny1; y++) for (let x = nx0; x <= nx1; x++) s.tone(x, y, glass, x === nx0 ? 3 : x === nx1 ? 1 : x === nx0 + 1 ? 4 : 2);
      for (let x = nx0 - 1; x <= nx1 + 1; x++) for (let y = ny0 - 2; y < ny0; y++) s.tone(x, y, glass, y === ny0 - 2 ? 3 : 2);
      /* the liquid's surface */
      each((x, y) => { if (y !== Math.floor(o.level) + 1) return; const p = s.at(x, y); if (p && p.r === liq) s.tone(x, y, liq, 3); }); },
    o.stopper,
    o.inside,
    loose(s => { for (const [x, y] of o.shine) s.fix(x, y, '#ffffff'); if (o.fx) o.fx(s); }));
}
const cork = (x, y, w, h, col = '#b8865a') => s => { const c = rp(col); s.rect(x, y, w, h, c); E(s, x + w / 2 - .5, y, w / 2, 1.4, c); speck(s, c, 4, 1, 9); };
const roundShape = (cx, cy, rx, ry, nx0, nx1, ny1) => (x, y) => { if (inE(x - .5, y - .5, cx, cy, rx, ry)) return [(x - cx) / rx, (y - cy) / ry]; if (y >= ny1 - 1 && y <= cy - ry + 3 && x >= nx0 && x <= nx1 + 1) return [(x - (nx0 + nx1) / 2) / rx, -1]; return null; };
const innerE = (cx, cy, rx, ry) => (x, y) => inE(x - .5, y - .5, cx, cy, rx - 2, ry - 2);

/* ---------- raw meat helpers ---------- */
const FAT = '#f0dcc4', BONE = '#efe4cc', SKIN = '#f0bca8';
/* a bone with a knuckle at its far end */
const bone = (x0, y0, x1, y1, w = 3.4, col = BONE) => s => { const b = rp(col); rod(s, x0, y0, x1, y1, w, b); const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  E(s, x1 + ux * 1.5 - uy * 2.2, y1 + uy * 1.5 + ux * 2.2, 2.6, 2.6, b); E(s, x1 + ux * 1.5 + uy * 2.2, y1 + uy * 1.5 - ux * 2.2, 2.6, 2.6, b); };
/* marbling over meat drawn in ramp r */
const marble = (s, r, seed, every = 23) => each((x, y) => { const p = s.at(x, y); if (!p || p.r !== r) return; const h = hash(x, y, seed);
  if (h % every === 0) { s.fix(x, y, '#f4dcd0'); const q = s.at(x + 1, y); if (q && q.r === r) s.fix(x + 1, y, '#e8c0b8'); } });
/* butcher paper under a cut */
const paper = (pts, col = '#e8dcc0') => s => { const p = rp(col); s.poly(pts, p); speck(s, p, 19, 1, 6); };

/* ================= the drawings ================= */
const ART = {
  /* ---------- seeds ---------- */
  seed_potato: () => packet('potato', '#9a6a3e', '#a8c8e0'),
  seed_pepper: () => packet('pepper', '#a8302a', '#c8dcd8'),
  seed_oats: () => packet('oats', '#c8a860', '#b0cce8'),
  seed_flax: () => packet('flax', '#5a78c0', '#d8e4c0'),
  seed_onion: () => packet('onion', '#d89a3a', '#b8d4e8'),
  seed_cabbage: () => packet('cabbage', '#4e9a40', '#c0dcec'),
  seed_wheat: () => packet('wheat', '#d8b040', '#a0c0e0'),
  seed_strawberry: () => packet('strawberry', '#d84860', '#c8e0d0'),
  seed_pumpkin: () => packet('pumpkin', '#e07a30', '#d0c8e8'),
  seed_goldleaf: () => packet('goldleaf', '#c8a020', '#a8d0c8'),
  seed_sunbloom: () => packet('sunbloom', '#2e3a6a', '#98c4f0'),
  seed_moonmelon: () => packet('moonmelon', '#5a80c8', '#3a3a6a'),
  seed_starfruit: () => packet('starfruit', '#a89a30', '#5a5a8a'),
  seed_butterspud: () => seedJar('butterspud', '#d8a040', 'cork'),
  seed_rosehead: () => seedJar('rosehead', '#d87a98', 'cloth'),
  seed_honeyberry: () => seedJar('honeyberry', '#e0a030', 'wax'),

  /* ---------- crops ---------- */
  /* two potatoes, lumpy and dusty, with deep eyes, one sprouting, soil crumbs */
  crop_potato: () => layers(
    s => rell(s, 38, 40, 17, 12, -.35, rp('#b0805a'), { wob: [.07, 3, 1.2] }),
    s => { const p = rp('#c0905e'); rell(s, 24, 46, 15, 11, .25, p, { wob: [.06, 4, .4] }); speck(s, p, 13, 1, 2); },
    loose(s => { for (const [x, y] of [[33, 33], [44, 38], [40, 45], [18, 42], [26, 49], [30, 41], [16, 49]]) { s.fix(x, y, '#5a3a22'); s.fix(x + 1, y, '#7a5232'); s.fix(x, y - 1, '#e0bc8a'); }
      px(s, [[33, 32], [32, 31], [32, 30], [31, 29], [33, 30]], '#e8d4f0'); px(s, [[31, 28], [34, 29]], '#b8a0d0');
      for (const [x, y] of [[10, 56], [14, 58], [20, 58], [34, 57], [40, 55], [47, 52], [52, 50], [44, 56]]) { s.fix(x, y, '#5a3e28'); s.fix(x + 1, y, '#7a5636'); } })),
  /* a golden onion: papery stripes down the bulb, a peeling flake, green tops and a beard of roots */
  crop_onion: () => layers(
    s => { const g = rp('#4e9a40'); leaf(s, 31, 22, -1.9, 18, 2.6, g); leaf(s, 33, 22, -1.2, 20, 2.6, rp('#5aa848')); leaf(s, 32, 22, -1.55, 14, 2.2, g); },
    s => { const o = rp('#d8a050'); E(s, 32, 40, 17, 16, o); s.poly([[26, 27], [38, 27], [35, 20], [29, 20]], o);
      for (const k of [-10, -5, 0, 5, 10]) for (let y = 25; y <= 55; y++) { const t = (y - 40) / 16, x = Math.round(32 + k * Math.sqrt(Math.max(0, 1 - t * t)) * 1.3); const p = s.at(x, y); if (p && p.r === o) s.tone(x, y, o, 1); } },
    s => s.poly([[44, 32], [50, 38], [48, 46], [45, 40]], rp('#e8c48a')),
    loose(s => { for (let i = 0; i < 9; i++) curve(s, [[28 + i, 55], [26 + i * 1.5, 58], [24 + i * 1.8, 61]], i % 2 ? '#c8b088' : '#e8d8b8'); px(s, [[22, 30], [21, 31], [23, 30], [20, 33]], '#fff0c0'); })),
  /* pepper berries: two long hanging spikes of berries ripening from green to red, a heart-shaped leaf and the vine */
  crop_pepper: () => layers(
    s => { const l = rp('#3e8a36'); leaf(s, 36, 12, -.25, 22, 9, l); leaf(s, 30, 14, -2.6, 16, 7, rp('#4e9a40')); },
    s => { rod(s, 18, 6, 50, 10, 3, rp('#6a5a2a')); rod(s, 26, 7, 24, 14, 2.4, rp('#6a5a2a')); rod(s, 42, 9, 42, 16, 2.4, rp('#6a5a2a')); },
    s => { for (const [x0, y0, n] of [[24, 14, 12], [42, 16, 10]]) for (let k = 0; k < n; k++) { const t = k / (n - 1), c = rp(t < .45 ? '#c8302a' : t < .8 ? '#e0602a' : '#8ab040', { gl: .7 }), w = 3.4 - t * 1.2;
      E(s, x0 - w, y0 + k * 3.8, 2.6, 2.4, c); E(s, x0 + w, y0 + 1.8 + k * 3.8, 2.6, 2.4, c); } },
    loose(s => { for (const [x, y] of [[19, 15], [22, 26], [19, 34], [37, 18], [40, 28], [37, 36]]) { s.fix(x, y, '#ffd8c8'); s.fix(x + 1, y, '#ff9a80'); } curve(s, [[50, 10], [54, 6], [56, 9], [54, 12]], '#6ab858'); })),
  /* oats: a bunch of three stems, each a nodding panicle of spikelets in pale papery husks, and a blade of leaf */
  crop_oats: () => layers(
    s => { leaf(s, 30, 62, -1.9, 26, 3, rp('#8aa848')); },
    s => { const st = rp('#c8b060'); for (const [x, top] of [[20, 10], [32, 4], [44, 10]]) { rod(s, 32 + (x - 32) * .2, 62, x, top, 2.2, st);
      for (let k = 0; k < 4; k++) { const y = top + 4 + k * 8; for (const d of [-1, 1]) curve(s, [[x, y], [x + d * 6, y + 3], [x + d * 8, y + 6]], '#b89a48'); } } },
    s => { const h = rp('#e8d898'), h2 = rp('#dcc880'); for (const [x, top] of [[20, 10], [32, 4], [44, 10]]) for (let k = 0; k < 4; k++) { const y = top + 4 + k * 8; for (const d of [-1, 1]) { rell(s, x + d * 8.4, y + 9, 2.2, 4.4, d * .2, (k + (d > 0)) % 2 ? h : h2); } } },
    loose(s => { for (const [x, top] of [[20, 10], [32, 4], [44, 10]]) for (let k = 0; k < 4; k++) { const y = top + 4 + k * 8; s.fix(x - 9, y + 7, '#fffaf0'); s.fix(x + 7, y + 7, '#fffaf0'); curve(s, [[x - 8, y + 13], [x - 7, y + 16]], '#c8b468'); } })),
  /* flax: a sheaf of cut stalks bound with twine, sky-blue flowers and seed bolls at the head, the fibre showing at the cut ends */
  crop_flax: () => layers(
    s => { const st = rp('#8ab050'), st2 = rp('#a8b858'); for (let i = -5; i <= 5; i++) rod(s, 32 + i * 1.2, 60, 32 + i * 3.4, 14 + Math.abs(i) * 1.6, 2, i % 2 ? st : st2); },
    s => { const tw = rp('#c8a868'); s.rect(24, 40, 17, 4, tw); for (let x = 24; x < 41; x += 2) s.tone(x, 41, tw, 1); },
    s => { const b = rp('#7a9ae0'), boll = rp('#c8a858'); for (let i = -5; i <= 5; i++) { const x = 32 + i * 3.4, y = 12 + Math.abs(i) * 1.6; if (i % 2) E(s, x, y, 2.4, 2.4, boll);
      else for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; E(s, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2, 2, b); } } },
    loose(s => { for (let i = -5; i <= 5; i += 2) { const x = 32 + i * 3.4 - 3.4, y = 12 + Math.abs(i - 1) * 1.6; s.fix(Math.round(x), Math.round(y), '#f8e880'); }
      for (let i = -5; i <= 5; i++) { s.fix(Math.round(32 + i * 1.2), 61, '#e8e0c0'); } px(s, [[20, 10], [21, 9]], '#e8f0ff'); })),
  /* dried peppercorns heaped in a small wooden dish: wrinkled black corns, a few still red-brown */
  peppercorns: () => layers(
    s => { const w = rp('#a8784a'); rell(s, 32, 50, 26, 9, 0, w, { flat: true }); each((x, y) => { const p = s.at(x, y); if (p && p.r === w) s.tone(x, y, w, y < 46 ? 3 : y > 55 ? 1 : 2); }); },
    s => { const k = rp('#3a2a26'), r = rp('#7a3a2a'); for (let i = 0; i < 46; i++) { const a = i * 2.39996, rr = Math.sqrt(i) * 3.1, x = 32 + Math.cos(a) * rr * 1.5, y = 40 + Math.sin(a) * rr * .55 - (14 - rr) * .55; E(s, x, y, 2.2, 2.1, i % 9 === 4 ? r : k); } },
    loose(s => { for (let i = 0; i < 46; i++) { const a = i * 2.39996, rr = Math.sqrt(i) * 3.1, x = Math.round(32 + Math.cos(a) * rr * 1.5) - 1, y = Math.round(40 + Math.sin(a) * rr * .55 - (14 - rr) * .55) - 1; if (i % 2) s.fix(x, y, '#9a8a84'); }
      for (const [x, y] of [[8, 58], [12, 60], [56, 59]]) { s.fix(x, y, '#3a2a26'); s.fix(x + 1, y, '#5a4a44'); } })),
  /* ground pepper in a small linen pouch tied with a leather thong, the top folded open on the dark ground spice, a pinch spilt */
  ground_pepper: () => layers(
    s => { const c = rp('#d8ccb0'); E(s, 30, 42, 19, 17, c); s.poly([[16, 30], [44, 30], [50, 16], [42, 20], [36, 12], [30, 18], [24, 12], [18, 20], [10, 16]], c); speck(s, c, 11, 1, 3); marks(s, c, [[20, 34, 16, 52], [40, 34, 44, 52], [30, 34, 30, 56]], 1); },
    s => { const g = rp('#4a4440'); E(s, 30, 20, 11, 4, g); speck(s, g, 3, 1, 5); speck(s, g, 5, 3, 6); },
    s => { const t = rp('#8a5a3a'); s.rect(15, 29, 31, 3, t); s.line(46, 30, 52, 36, t); s.line(46, 31, 50, 40, t); },
    s => { const g = rp('#4a4440'); rell(s, 52, 58, 9, 2.6, 0, g); speck(s, g, 3, 3, 8); },
    loose(s => { px(s, [[16, 38], [16, 40], [17, 42], [15, 44]], '#fffaf0'); for (const [x, y] of [[44, 55], [60, 56], [58, 61], [42, 60]]) s.fix(x, y, '#2a2420'); px(s, [[24, 19], [28, 18], [34, 19]], '#8a8480'); })),
  /* rolled oats in a wooden scoop: a heap of flat pale flakes, a few spilt beside it */
  rolled_oats: () => layers(
    s => { const w = rp('#a8784a'); s.poly([[4, 34], [46, 34], [42, 56], [8, 56]], w); each((x, y) => { const p = s.at(x, y); if (p && p.r === w) s.tone(x, y, w, x < 10 ? 3 : x > 40 ? 1 : y > 52 ? 1 : 2); }); rod(s, 46, 44, 61, 44, 6, w); },
    s => { const o = rp('#ead8a8'); rell(s, 25, 33, 21, 9, 0, o, { wob: [.08, 7, 1] }); },
    loose(s => { for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = Math.sqrt(i) * 2.9, x = Math.round(25 + Math.cos(a) * r * 1.6), y = Math.round(32 + Math.sin(a) * r * .7); s.fix(x, y, i % 3 ? '#c8b480' : '#fffaf0'); s.fix(x + 1, y, i % 2 ? '#f4e8c8' : '#d8c490'); }
      for (const [x, y] of [[50, 58], [54, 60], [12, 60], [58, 56]]) { s.fix(x, y, '#ead8a8'); s.fix(x + 1, y, '#c8b480'); s.fix(x, y - 1, '#fffaf0'); } })),
  /* flaxseed: a heap of glossy, flat, pointed reddish-brown seeds, each with a bright glint */
  flaxseed: () => layers(
    s => { const b = rp('#a8642e', { gl: .85 }), b2 = rp('#946032', { gl: .85 }); for (let i = 0; i < 70; i++) { const a = i * 2.39996, rr = Math.sqrt(i) * 2.6, x = 32 + Math.cos(a) * rr * 1.6, y = 44 + Math.sin(a) * rr * .6 - (22 - rr) * .5; rell(s, x, y, 2.8, 1.5, a * .7, i % 2 ? b : b2); } },
    loose(s => { for (let i = 0; i < 70; i += 2) { const a = i * 2.39996, rr = Math.sqrt(i) * 2.6, x = Math.round(32 + Math.cos(a) * rr * 1.6 - 1), y = Math.round(44 + Math.sin(a) * rr * .6 - (22 - rr) * .5 - 1); s.fix(x, y, '#ffe8c0'); }
      for (const [x, y] of [[6, 58], [58, 57], [12, 61]]) { s.fix(x, y, '#a8642e'); s.fix(x + 1, y, '#6a3a1a'); } })),
  /* linseed oil: a squat stoppered bottle of clear golden oil with a paper label, a drip running down its shoulder */
  linseed_oil: () => flask({ liq: '#e0b030', glass: '#dce4dc', round: true, level: 32, neck: [27, 36, 10, 28],
    shape: roundShape(32, 44, 18, 16, 27, 36, 28), inner: innerE(32, 44, 18, 16),
    stopper: cork(27, 4, 10, 7, '#a87848'),
    inside: s => { const l = rp('#efe2c0'); s.rect(22, 42, 20, 9, l); },
    shine: [[19, 38], [18, 40], [18, 42], [18, 44], [19, 46], [29, 14], [29, 16], [29, 18]],
    fx: s => { for (let x = 25; x <= 39; x++) if (x % 3) s.fix(x, 46, '#8a6a3a'); for (const [x, y] of [[37, 26], [38, 27], [38, 28], [39, 29], [39, 30]]) s.fix(x, y, '#f0c040'); s.fix(39, 31, '#ffe080'); sparkle(s, 50, 30, '#fff0b0'); } }),
  /* a bowl of porridge: creamy oats with a swirl of honey and a few berries, a wooden spoon standing in it, steam */
  porridge: () => layers(
    s => { rod(s, 40, 36, 54, 6, 4, rp('#c8965a')); E(s, 54, 6, 3, 3, rp('#c8965a')); },
    s => { const b = rp('#6a7a9a'); fill(s, (x, y) => { if (y < 36 || y > 58) return null; const t = (y - 36) / 22, hw = 26 * Math.sqrt(1 - t * t * .8) - t * 6; return Math.abs(x - 32) <= hw ? [(x - 32) / 26, t] : null; }, b, (a) => cyl(a)); for (let x = 12; x <= 52; x++) if (x % 6 < 2) s.tone(x, 44, b, 4); },
    s => { const o = rp('#ece0bc'); rell(s, 32, 36, 25, 6, 0, o, { wob: [.04, 9, 1] }); speck(s, o, 6, 1, 7); },
    s => { const h = rp('#e8a830', { gl: .8 }); curve(s, [[18, 36], [24, 33], [32, 35], [38, 37], [44, 35]], '#e8a830'); E(s, 26, 37, 2.4, 1.4, h); for (const [x, y] of [[20, 38], [44, 34], [36, 33]]) E(s, x, y, 1.8, 1.8, rp('#5a3a8a')); },
    loose(s => { for (const pts of [[[20, 26], [18, 20], [21, 14]], [[30, 24], [32, 18], [29, 11]]]) curve(s, pts, '#c8c4d8'); px(s, [[19, 37], [43, 33], [35, 32]], '#c8b8f0'); px(s, [[14, 46], [14, 48], [15, 50]], '#a8b8d8'); })),
  /* a cabbage head: dark outer leaves cupping a pale crisp heart, every leaf veined */
  crop_cabbage: () => layers(
    s => { const d = rp('#2f7a34'); E(s, 16, 42, 13, 12, d); E(s, 48, 42, 13, 12, d); E(s, 32, 49, 18, 9, d); },
    s => { const m = rp('#4e9a40'); E(s, 22, 38, 12, 13, m); E(s, 42, 38, 12, 13, m); },
    s => { const h = rp('#8cc860'); E(s, 32, 35, 14, 14, h); marks(s, h, [[32, 48, 30, 38], [30, 38, 24, 26], [30, 40, 38, 25], [31, 44, 42, 34]], 1); },
    loose(s => { for (const pts of [[[12, 52], [16, 44], [12, 34]], [[52, 52], [48, 44], [52, 34]], [[18, 46], [20, 38], [17, 30]], [[46, 46], [44, 38], [47, 30]]]) curve(s, pts, '#a8dc80');
      for (const pts of [[[8, 44], [14, 46]], [[56, 44], [50, 46]], [[24, 55], [30, 52]]]) curve(s, pts, '#6ab858'); px(s, [[25, 26], [26, 25], [27, 25]], '#e8ffd0'); })),
  /* a sheaf of wheat tied with twine: fanned ears of plump grains with long awns, cut stalks below */
  crop_wheat: () => layers(
    s => { const st = rp('#c8a040'); for (let i = -4; i <= 4; i++) s.line(32 + i * 1.6, 32, 32 + i * 2.6, 60, st); },
    s => { const g = rp('#e8c050'); for (let i = -3; i <= 3; i++) { const bx = 32 + i * 5, by = 30, tx = 32 + i * 7.5, ty = 8 + Math.abs(i) * 2.5, a = Math.atan2(ty - by, tx - bx);
      for (let k = 0; k < 7; k++) { const t = .25 + k * .11, x = bx + (tx - bx) * t, y = by + (ty - by) * t; rell(s, x - 1.6 * Math.sin(a + 1.57), y, 1.9, 1.3, a, g); rell(s, x + 1.6 * Math.sin(a + 1.57), y + .5, 1.9, 1.3, a, g); } } },
    s => { const tw = rp('#9a6a3a'); s.rect(23, 40, 18, 4, tw); for (let x = 23; x < 41; x += 2) s.tone(x, 41, tw, 1); E(s, 42, 44, 2, 2, tw); s.line(42, 45, 45, 50, tw); s.line(41, 46, 39, 51, tw); },
    loose(s => { for (let i = -3; i <= 3; i++) { const tx = 32 + i * 7.5, ty = 8 + Math.abs(i) * 2.5; curve(s, [[tx, ty], [tx + i * 1.2, ty - 6]], '#f0dc90'); curve(s, [[tx - 2, ty + 2], [tx - 3 + i, ty - 4]], '#d8b860'); }
      for (let i = -4; i <= 4; i += 2) s.fix(32 + i * 2.6, 60, '#7a6020'); })),
  /* a big strawberry: glossy red, seeds set in little pits, a green star of leaves and a stalk */
  crop_strawberry: () => layers(
    s => { const r = rp('#d83848', { gl: .7 }), w = t => 20 * Math.sqrt(Math.max(0, 1 - t ** 1.7)) * Math.min(1, Math.sqrt(t / .14 + .2)) * (1 - .25 * t);
      fill(s, (x, y) => { const t = (y - 20) / 38; if (t < 0 || t > 1) return null; const hw = w(t); return Math.abs(x - 32) <= hw ? [(x - 32) / 21, (y - 36) / 20] : null; }, r, (a, b) => sphere(a, b)); },
    loose(s => { for (let y = 25; y < 54; y += 4) for (let x = 15 + (y % 8 ? 2 : 0); x < 50; x += 5) { const t = (y - 20) / 38, hw = 20 * Math.sqrt(Math.max(0, 1 - t ** 1.7)) * Math.min(1, Math.sqrt(t / .14 + .2)) * (1 - .25 * t) - 2; if (Math.abs(x - 32) > hw) continue; s.fix(x, y, '#f8e070'); s.fix(x, y + 1, '#8a1a28'); } }),
    s => { const g = rp('#3e8a3a'); for (let i = 0; i < 6; i++) { const a = Math.PI + i / 5 * Math.PI; leaf(s, 32, 20, a, 11, 3, g); } },
    s => { rod(s, 32, 19, 35, 6, 3, rp('#5a9a3a')); },
    loose(s => { px(s, [[20, 30], [21, 29], [22, 29], [19, 32], [19, 31]], '#ffe8e0'); px(s, [[22, 31], [18, 34]], '#ffb0b0'); })),
  /* a pumpkin: ribbed segments, a thick knotted stalk, a leaf and a curling tendril */
  crop_pumpkin: () => layers(
    s => { const l = rp('#3e8a3a'); leaf(s, 38, 24, -.4, 18, 7, l); },
    s => { const p = rp('#e8782c'); E(s, 12, 43, 9, 13, p); E(s, 52, 43, 9, 13, p); },
    s => { const p = rp('#e8782c'); E(s, 21, 42, 10, 15, p); E(s, 43, 42, 10, 15, p); },
    s => { const p = rp('#f08a38'); E(s, 32, 42, 10, 16, p); },
    s => { const st = rp('#7a6a2a'); s.poly([[29, 28], [35, 28], [36, 20], [33, 16], [30, 17]], st); marks(s, st, [[31, 27, 31, 19], [34, 27, 34, 20]], 1); },
    loose(s => { const pts = []; for (let i = 0; i <= 24; i++) { const a = i * .5, r = 5 - i * .17; pts.push([Math.round(42 + Math.cos(a) * r), Math.round(16 + Math.sin(a) * r)]); } curve(s, [[36, 19], [40, 17], ...pts], '#6ab858');
      px(s, [[26, 31], [27, 30], [28, 30], [16, 34], [16, 35]], '#ffd8a0'); curve(s, [[38, 24], [48, 20]], '#5aa848'); })),
  /* a bunch of goldleaf: golden leaves glinting on five stems, tied with a red ribbon */
  crop_goldleaf: () => layers(
    s => { const st = rp('#8a7a2a'); for (const [tx, ty] of [[16, 12], [24, 8], [33, 6], [42, 9], [50, 14]]) s.line(32, 50, tx, ty, st); for (const dx of [-3, -1, 1, 3]) s.line(32, 50, 32 + dx * 1.4, 60, st); },
    s => { const g = rp('#e8c032', { gl: .85 }), g2 = rp('#d8a828', { gl: .85 }); for (const [tx, ty, k] of [[16, 12, 0], [24, 8, 1], [33, 6, 0], [42, 9, 1], [50, 14, 0]]) { const a = Math.atan2(ty - 50, tx - 32);
      for (let j = 0; j < 3; j++) { const t = .45 + j * .22, x = 32 + (tx - 32) * t, y = 50 + (ty - 50) * t; leaf(s, x, y, a - .9, 7, 2.4, k ? g2 : g); leaf(s, x, y, a + .9, 7, 2.4, k ? g : g2); } leaf(s, tx, ty, a, 6, 2.2, g); } },
    s => { const r = rp('#c83a48'); s.rect(28, 47, 9, 4, r); s.poly([[29, 51], [26, 58], [29, 57], [31, 51]], r); s.poly([[34, 51], [38, 57], [35, 58], [33, 51]], r); },
    loose(s => { sparkle(s, 12, 20); sparkle(s, 52, 6); sparkle(s, 40, 22); px(s, [[22, 16], [31, 12], [45, 15]], '#fff8d0'); })),
  /* a sunbloom: a ring of golden petals round a seed disc set in a spiral, on a stalk with a broad leaf */
  crop_sunbloom: () => layers(
    s => { rod(s, 34, 34, 36, 62, 4, rp('#4e9a40')); leaf(s, 36, 50, -.45, 20, 6, rp('#3e8a3a')); leaf(s, 35, 54, -2.6, 14, 5, rp('#4e9a40')); },
    s => { const p = rp('#f0c428'), p2 = rp('#e0a820'); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2; leaf(s, 30 + Math.cos(a) * 7, 24 + Math.sin(a) * 7, a, 11, 3.2, i % 2 ? p : p2); } },
    s => { E(s, 30, 24, 9, 9, rp('#6a4024')); },
    loose(s => { for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = Math.sqrt(i) * 1.12; const x = Math.round(30 + Math.cos(a) * r), y = Math.round(24 + Math.sin(a) * r); s.fix(x, y, i % 3 ? '#3a2014' : '#9a6a30'); }
      px(s, [[25, 19], [26, 19], [26, 18]], '#c89a5a'); sparkle(s, 50, 8); sparkle(s, 10, 38); })),
  /* a moonmelon: pale moon-blue, darker stripes curving down it, a crescent of light, a curl of stalk and a star or two */
  crop_moonmelon: () => layers(
    s => { const m = rp('#8ab0e0', { gl: .8 }); E(s, 32, 40, 25, 19, m);
      for (const k of [-.75, -.4, 0, .4, .75]) for (let y = 21; y <= 59; y++) { const t = (y - 40) / 19, x = Math.round(32 + k * 25 * Math.sqrt(Math.max(0, 1 - t * t))); for (const d of [0, 1]) { const p = s.at(x + d, y); if (p && p.r === m) s.tone(x + d, y, m, d ? 2 : 1); } } },
    s => { rod(s, 32, 22, 30, 15, 3, rp('#5a7a4a')); leaf(s, 31, 17, -2.7, 12, 4, rp('#4a8a5a')); },
    loose(s => { const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * .65 + i / 12 * Math.PI * .7; pts.push([Math.round(32 + Math.cos(a) * 17), Math.round(39 + Math.sin(a) * 13)]); } curve(s, pts, '#eef6ff');
      px(s, [[18, 30], [19, 29], [20, 28], [17, 32]], '#ffffff'); sparkle(s, 52, 16, '#c8dcff'); sparkle(s, 10, 22, '#c8dcff'); s.fix(56, 28, '#e8f0ff'); })),
  /* starfruit: a whole ridged fruit lying behind a cut slice showing its five-pointed star and seeds */
  crop_starfruit: () => layers(
    s => { const f = rp('#d8cc48'); fill(s, (x, y) => { const c = Math.cos(-.35), sn = Math.sin(-.35), u = ((x - 38) * c + (y - 30) * sn) / 18, v = (-(x - 38) * sn + (y - 30) * c) / 11; const w = 1 - Math.abs(u) ** 2.2; if (Math.abs(u) > 1 || Math.abs(v) > w) return null; const rib = Math.abs(Math.sin(v / Math.max(w, .1) * 2.4)); return [u * c - v * sn, u * sn + v * c, rib]; }, f, (a, b) => sphere(a * .9, b * .9));
      marks(s, f, [[22, 39, 54, 26], [24, 33, 52, 21]], 1); marks(s, f, [[23, 36, 53, 23]], 3); marks(s, f, [[21, 42, 52, 30]], 1); },
    s => { const st = rp('#7a6a2a'); s.rect(54, 20, 3, 4, st); },
    s => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, R = i % 2 ? 7 : 17; pts.push([24 + Math.cos(a) * R, 46 + Math.sin(a) * R * .8]); } s.poly(pts, rp('#e8dc5a', { gl: .8 }));
      const inner = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, R = i % 2 ? 5.2 : 13.6; inner.push([24 + Math.cos(a) * R, 46 + Math.sin(a) * R * .8]); } s.poly(inner, rp('#f4ec9a')); },
    loose(s => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; for (let r = 1; r < 11; r++) if (r % 3) s.fix(Math.round(24 + Math.cos(a) * r), Math.round(46 + Math.sin(a) * r * .8), '#e0cc60'); s.fix(Math.round(24 + Math.cos(a) * 3.4), Math.round(46 + Math.sin(a) * 2.7), '#6a4a20'); }
      px(s, [[24, 27], [25, 26], [29, 25]], '#fffbe0'); })),
  /* butterspud: two golden potatoes with a buttery sheen, a green sprout and a pat melting on the larger */
  crop_butterspud: () => layers(
    s => rell(s, 42, 44, 13, 10, .3, rp('#d8a038', { gl: .8 }), { wob: [.05, 3, .5] }),
    s => { const p = rp('#e8b040', { gl: .85 }); rell(s, 26, 38, 18, 14, -.25, p, { wob: [.05, 3, 2] }); },
    s => { const b = rp('#fff0a0', { gl: .95 }); s.rect(22, 25, 10, 6, b); s.poly([[22, 31], [32, 31], [30, 34], [25, 35]], b); },
    s => { leaf(s, 13, 30, -2.2, 9, 2.4, rp('#5aa040')); leaf(s, 13, 30, -1.6, 7, 2, rp('#6ab848')); },
    loose(s => { for (const [x, y] of [[18, 40], [30, 44], [38, 34], [46, 46], [40, 50]]) { s.fix(x, y, '#a86e18'); s.fix(x, y - 1, '#fff0b0'); }
      curve(s, [[15, 33], [14, 38], [16, 43]], '#fff8d0'); px(s, [[23, 26], [24, 26]], '#ffffff'); px(s, [[32, 34], [33, 37], [33, 38]], '#fff4b0'); })),
  /* a rosehead cabbage: broad green leaves holding a head of pink petals furled like a rose */
  crop_rosehead: () => layers(
    s => { const d = rp('#3a7a38'); E(s, 14, 44, 13, 11, d); E(s, 50, 44, 13, 11, d); E(s, 32, 51, 18, 8, d); },
    s => { const g = rp('#5aa048'); E(s, 20, 40, 11, 11, g); E(s, 44, 40, 11, 11, g); },
    s => { E(s, 32, 35, 14, 13, rp('#e06a98', { gl: .7 })); },
    s => { E(s, 31, 32, 8, 7, rp('#f08ab0', { gl: .75 })); },
    loose(s => { const pts = []; for (let i = 0; i <= 40; i++) { const a = i * .42, r = 1 + i * .3; pts.push([Math.round(32 + Math.cos(a) * r), Math.round(33 + Math.sin(a) * r * .85)]); } curve(s, pts, '#a83a68');
      for (const pts2 of [[[10, 52], [14, 44], [10, 36]], [[54, 52], [50, 44], [54, 36]], [[18, 47], [20, 40], [17, 33]], [[46, 47], [44, 40], [47, 33]]]) curve(s, pts2, '#9ad078'); px(s, [[24, 26], [25, 25], [26, 25]], '#ffe0f0'); })),
  /* honeyberries: a hanging bunch of glossy amber berries under two leaves, a drop of honey falling from the lowest */
  crop_honeyberry: () => layers(
    s => { const st = rp('#6a5a2a'); s.line(32, 6, 32, 16, st); s.line(33, 6, 33, 16, st); for (const [x, y] of [[22, 26], [42, 26], [26, 36], [38, 36], [32, 44]]) s.line(32, 16, x, y, st); },
    s => { leaf(s, 32, 12, -2.6, 16, 5, rp('#4e8a3a')); leaf(s, 33, 12, -.5, 15, 5, rp('#5a9a40')); },
    s => { const b = rp('#f0b030', { gl: .85 }), b2 = rp('#e09a28', { gl: .85 }); const B = [[20, 24, 0], [32, 22, 1], [44, 24, 0], [26, 32, 1], [38, 32, 0], [20, 38, 1], [32, 40, 0], [44, 38, 1], [26, 46, 0], [38, 46, 1], [32, 53, 0]];
      for (const [x, y, k] of B) E(s, x, y, 6, 6, k ? b2 : b); },
    loose(s => { for (const [x, y] of [[20, 24], [32, 22], [44, 24], [26, 32], [38, 32], [20, 38], [32, 40], [44, 38], [26, 46], [38, 46], [32, 53]]) { s.fix(x + 2, y + 3, '#a8620c'); s.fix(x - 2, y - 3, '#fff8d8'); }
      px(s, [[32, 59], [32, 60], [31, 61], [32, 61], [33, 61], [32, 62]], '#f0a020'); s.fix(31, 60, '#ffe080'); })),

  /* ---------- farm produce ---------- */
  /* a brown hen's egg lying on a twist of straw, speckled, a soft shine at the top */
  egg: () => layers(
    s => { const st = rp('#d8b858'); for (const [a, b, c, d] of [[10, 56, 44, 50], [18, 58, 54, 54], [14, 53, 40, 58], [26, 52, 58, 58], [8, 59, 30, 55]]) s.line(a, b, c, d, st); },
    s => { const e = rp('#e6cfa4'); rell(s, 32, 36, 15, 19, .3, e); },
    loose(s => { for (const [x, y] of [[36, 26], [28, 40], [40, 42], [33, 48], [24, 32], [42, 32], [30, 30], [38, 50], [26, 46]]) { s.fix(x, y, '#a07a54'); if ((x + y) % 3 === 0) s.fix(x + 1, y, '#b8906a'); }
      px(s, [[24, 23], [25, 22], [26, 22], [23, 25], [23, 24]], '#fffaf0'); })),
  /* a glass bottle of milk: a blue foil cap, a blue band with lettering, the glass shining over the white */
  milk: () => layers(
    s => { const m = rp('#eef0f4'), c = 32, rx = 12;
      fill(s, (x, y) => { if (y < 14 || y > 59) return null; const X = x - c, r = y < 20 ? 5 : y < 28 ? 5 + (y - 20) * .875 : rx; return Math.abs(X) <= r ? [X / rx, 0] : null; }, m, a => cyl(a)); },
    s => { const b = rp('#3a6ac0'); for (let y = 38; y <= 46; y++) for (let x = 20; x <= 44; x++) s.tone(x, y, b, cyl((x - 32) / 12)); for (let x = 23; x < 41; x++) if (hash(x, 4, 2) % 3) s.tone(x, 42, b, 4); },
    s => { const f = rp('#4a7ad0', { gl: .8 }); s.rect(26, 9, 13, 6, f); for (let x = 26; x < 39; x += 2) s.tone(x, 14, f, 1); },
    loose(s => { for (let y = 22; y < 56; y++) if (y < 37 || y > 47) s.fix(23, y, '#ffffff'); px(s, [[27, 10], [28, 10]], '#d8e8ff'); for (let x = 22; x < 43; x++) s.fix(x, 37, '#d8e4f4'); })),
  /* a ball of wool wound round in bands, the loose end trailing off, two knitting needles stuck through */
  wool: () => layers(
    s => { const n = rp('#b8865a'); rod(s, 10, 14, 50, 50, 2.6, n); E(s, 10, 14, 2.6, 2.6, n); rod(s, 52, 12, 16, 52, 2.6, rp('#a8784e')); E(s, 52, 12, 2.6, 2.6, rp('#a8784e')); },
    s => { const w = rp('#ece2c8'); E(s, 31, 37, 19, 18, w);
      for (const [k, ox, oy] of [[.0, 0, 0], [.9, 2, -2], [2.0, -2, 1]]) for (let i = -24; i <= 24; i += 3) { const c = Math.cos(k), sn = Math.sin(k); for (let t = -20; t <= 20; t++) { const x = Math.round(31 + ox + t * c - i * sn * .8), y = Math.round(37 + oy + t * sn + i * c * .8), p = s.at(x, y); if (p && p.r === w && (t + i) % 7 === 0) s.tone(x, y, w, 1); } } },
    s => { const w = rp('#e4d8bc'), pts = [[46, 46], [52, 52], [48, 57], [40, 58], [34, 60], [26, 59]]; for (let i = 0; i + 1 < pts.length; i++) s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w); },
    s => { const n = rp('#b8865a'); rod(s, 44, 42, 50, 50, 2.6, n); },
    loose(s => { px(s, [[20, 26], [21, 25], [22, 25], [19, 28]], '#fffaf0'); })),
  /* a truffle: a knobbly black-brown lump with warts, a cut half showing its marbled heart, an oak leaf */
  truffle: () => layers(
    s => { leaf(s, 44, 50, -.7, 16, 5, rp('#6a8a3a')); },
    s => { const t = rp('#4a3424'); rell(s, 30, 36, 18, 16, .2, t, { wob: [.09, 7, .6] });
      each((x, y) => { const p = s.at(x, y); if (!p || p.r !== t) return; const h = hash(x, y, 5) % 9; if (h === 0) s.tone(x, y, t, 3); else if (h === 1) s.tone(x, y, t, 1); }); },
    s => { const c = rp('#5a4030'); E(s, 44, 50, 10, 7, c); },
    s => { const f = rp('#c8a888'); E(s, 44, 49, 8, 5, f, { flat: true }); },
    loose(s => { for (const pts of [[[38, 48], [42, 50], [46, 47], [50, 50]], [[40, 52], [44, 51], [48, 53]], [[42, 46], [45, 49]]]) curve(s, pts, '#6a4a34');
      px(s, [[20, 26], [21, 25], [24, 23], [18, 30]], '#8a6a52'); })),
  /* goat cheese: a white wheel with a soft bloomy rind and an ash line, a wedge cut away beside it, thyme on top */
  cheese: () => layers(
    s => { const r = rp('#ece6d8'), cx = 25, top = 30, h = 14, rx = 19, ry = 7;
      fill(s, (x, y) => (y >= top && y <= top + h && Math.abs(x - cx) <= rx) || inE(x - .5, y - .5, cx, top + h, rx, ry) ? [(x - cx) / rx, 0] : null, r, a => cyl(a));
      fill(s, (x, y) => inE(x - .5, y - .5, cx, top, rx, ry) ? [(x - cx) / rx, (y - top) / ry] : null, r, (a, b) => b < -.3 ? 4 : 3);
      speck(s, r, 11, 1, 3); },
    loose(s => { for (let x = 7; x <= 43; x++) if (Math.abs(x - 25) <= 18) s.fix(x, 38 + Math.round(3 * Math.sqrt(Math.max(0, 1 - ((x - 25) / 19) ** 2))), '#5a5a62'); }),
    s => { const r = rp('#f4f0e4'); s.poly([[40, 46], [58, 40], [58, 52], [40, 58]], r); },
    s => { const r = rp('#dcd4c0'); s.poly([[40, 46], [58, 40], [54, 37], [37, 43]], r); },
    loose(s => { for (let x = 40; x <= 58; x++) s.fix(x, Math.round(52 - (x - 40) / 3), '#5a5a62'); for (const [x, y] of [[44, 50], [50, 47], [53, 51]]) s.fix(x, y, '#fffefa'); }),
    s => { const g = rp('#5a8a3a'); s.line(16, 26, 32, 22, rp('#6a5a3a')); for (let i = 0; i < 6; i++) { s.dot(18 + i * 2.6, 24 - i * .6, g); s.dot(19 + i * 2.6, 26 - i * .6, g); } }),
  /* a jar of honey: amber and glowing through the glass, a gingham cloth tied over the top, a dipper, a drip and a bee */
  honey: () => layers(
    s => { const d = rp('#a8784a'); rod(s, 46, 30, 56, 6, 2.4, d); },
    s => { const g = rp('#e8a030', { gl: .9 }), cx = 30, rx = 17;
      fill(s, (x, y) => { if (y < 24 || y > 59) return null; const X = x - cx, r = rx - (y > 55 ? (y - 55) * 1.3 : 0); return Math.abs(X) <= r ? [X / rx, (y - 42) / 18] : null; }, g, (a, b) => sphere(a * .9, b * .7)); },
    s => { const c = rp('#d84848'); s.poly([[10, 26], [14, 15], [46, 15], [50, 26], [44, 29], [37, 25], [30, 29], [23, 25], [16, 29]], c); },
    s => { const tw = rp('#c8a868'); s.rect(12, 23, 36, 2, tw); E(s, 48, 24, 2, 2, tw); s.line(49, 26, 52, 31, tw); },
    s => { const d = rp('#b8885a'); for (const y of [4, 7, 10]) E(s, 57, y, 3.2, 1.6, d); E(s, 56, 7, 2.2, 3.6, d); },
    loose(s => { for (let x = 15; x < 46; x += 4) for (let y = 17; y < 25; y += 4) { s.fix(x, y, '#fff2f0'); s.fix(x + 1, y, '#fff2f0'); s.fix(x, y + 1, '#f4c8c8'); }
      for (let y = 30; y < 54; y++) if (y % 8 < 5) s.fix(17, y, '#fff6c8'); px(s, [[20, 33], [21, 32]], '#ffffff');
      px(s, [[43, 30], [43, 31], [43, 32], [44, 33], [43, 33], [43, 34]], '#f0b030'); px(s, [[29, 40], [36, 46], [24, 50]], '#ffd060');
      px(s, [[8, 8], [9, 8], [8, 9], [9, 9]], '#e8b020'); px(s, [[10, 8], [10, 9]], '#2a1c1f'); px(s, [[8, 6], [9, 6], [9, 7]], '#e8f4ff'); })),

  /* ---------- raw meat ---------- */
  /* a raw chicken drumstick: pale goose-pimpled skin over pink meat, the knuckle of bone at the end */
  raw_chicken: () => layers(
    bone(40, 44, 52, 54),
    s => { const k = rp(SKIN); rell(s, 27, 32, 18, 13, .62, k, { wob: [.04, 2, .5] }); each((x, y) => { const p = s.at(x, y); if (p && p.r === k && hash(x, y, 4) % 17 === 0) s.tone(x, y, k, 1); }); },
    s => { const m = rp('#e89488'); rell(s, 38, 41, 5, 4, .62, m, { flat: true }); },
    loose(s => { px(s, [[16, 24], [17, 23], [18, 23], [15, 26], [15, 27]], '#fff4ec'); curve(s, [[22, 42], [30, 44], [36, 45]], '#d89888'); })),
  /* a raw rabbit: two dressed hind legs, lean dark pink with silvery sinew, long thin bones */
  raw_rabbit: () => layers(
    paper([[4, 50], [44, 42], [62, 50], [24, 60]]),
    bone(36, 30, 54, 18, 2.6), bone(38, 44, 58, 38, 2.6),
    s => { const m = rp('#d88070'); rell(s, 24, 32, 15, 7, -.45, m); rell(s, 26, 46, 16, 7, -.2, m); },
    loose(s => { curve(s, [[14, 36], [22, 31], [32, 27]], '#f0d8d8'); curve(s, [[14, 48], [24, 45], [34, 44]], '#f0d8d8'); px(s, [[14, 30], [15, 29], [13, 44], [14, 43]], '#ffe4dc'); })),
  /* a plucked game bird: plump pale breast speckled with pin feathers, drumsticks up, a barred tail feather beside */
  raw_gamebird: () => layers(
    s => { leaf(s, 4, 58, -.3, 30, 3.6, rp('#a8743e')); },
    bone(36, 26, 44, 14, 2.6), bone(24, 26, 20, 13, 2.6),
    s => { const k = rp('#ecc4a8'); rell(s, 32, 38, 20, 14, .05, k); E(s, 30, 26, 6, 5, k); E(s, 40, 27, 6, 5, k); },
    loose(s => { for (let x = 8; x < 32; x += 3) { const y = Math.round(57 - (x - 4) * .31); for (const d of [-2, -1, 0, 1, 2]) s.fix(x + Math.round(d * .3), y + d, '#4a2a14'); }
      for (const [x, y] of [[24, 34], [30, 40], [38, 36], [44, 42], [26, 44], [34, 46], [20, 40], [42, 32]]) s.fix(x, y, '#8a6a5a');
      curve(s, [[32, 26], [33, 36], [32, 46]], '#d8a890'); px(s, [[18, 32], [19, 31], [20, 30]], '#fff4ec'); })),
  /* raw duck breasts: deep red meat under a thick cream fat cap scored in diamonds */
  raw_duck: () => layers(
    paper([[2, 48], [40, 40], [62, 46], [28, 58]], '#e4d8bc'),
    s => { const m = rp('#a83a3a'); rell(s, 22, 44, 17, 8, -.15, m); rell(s, 44, 40, 15, 7, -.1, m); },
    s => { const f = rp(FAT); rell(s, 22, 39, 16, 6, -.15, f); rell(s, 44, 35, 14, 5.4, -.1, f); marks(s, f, [[10, 40, 16, 34], [16, 42, 24, 34], [22, 43, 30, 35], [12, 35, 20, 43], [20, 35, 28, 43], [34, 36, 40, 31], [40, 38, 48, 31], [36, 31, 44, 38], [44, 31, 52, 38]], 1); },
    loose(s => { px(s, [[10, 36], [11, 35], [33, 32], [34, 31]], '#fffaf0'); curve(s, [[12, 48], [22, 50], [32, 47]], '#c85858'); })),
  /* a plucked goose: a big pale body, the long neck curving up, the wing folded, a leg bone */
  raw_goose: () => layers(
    s => { const k = rp('#ecd6c4'); rod(s, 14, 34, 10, 18, 6, k); E(s, 11, 16, 4, 3.4, k); },
    s => { const k = rp('#f0dccc'); s.poly([[50, 34], [62, 30], [58, 42]], k); rell(s, 32, 41, 23, 14, -.08, k); },
    s => { const k = rp('#e4ccb8'); rell(s, 40, 36, 11, 6, -.3, k); },
    bone(40, 52, 50, 60, 2.6),
    s => { const k = rp('#ecd0bc'); rell(s, 36, 49, 8, 5.4, .5, k); },
    loose(s => { for (const [x, y] of [[24, 38], [30, 44], [38, 46], [46, 42], [28, 50], [20, 44]]) s.fix(x, y, '#b89888'); curve(s, [[28, 38], [36, 34], [46, 32]], '#c8b0a0'); px(s, [[20, 30], [21, 29], [22, 29], [8, 17]], '#fffaf4'); s.fix(9, 15, '#a89888'); })),
  /* a slab of raw boar: bristled hide on top, a band of fat, dark pink meat in the cut face */
  raw_boar: () => layers(
    s => { const m = rp('#c05a5a'); s.poly([[8, 32], [48, 26], [56, 30], [56, 50], [14, 56], [8, 52]], m); marble(s, m, 3, 29); },
    s => { const f = rp(FAT); s.poly([[8, 30], [48, 24], [56, 29], [56, 33], [48, 29], [8, 35]], f); },
    s => { const h = rp('#6a4a3a'); s.poly([[6, 28], [46, 20], [56, 26], [48, 26], [8, 32]], h); },
    loose(s => { for (let x = 8; x < 54; x += 3) { const y = Math.round(27 - (x - 8) * .18); s.fix(x, y - 1, '#2a1a14'); s.fix(x + 1, y - 2, '#3a2a1c'); }
      curve(s, [[14, 44], [30, 40], [48, 40]], '#a84848'); curve(s, [[16, 50], [36, 47]], '#a84848'); px(s, [[11, 34], [12, 36], [13, 38]], '#e89090'); })),
  /* a rack of raw mutton: three chops standing, each bone frenched clean above a red eye of meat ringed with fat */
  raw_mutton: () => layers(
    bone(18, 34, 10, 12, 3.2), bone(28, 32, 22, 9, 3.2), bone(38, 31, 34, 8, 3.2), bone(48, 31, 46, 9, 3.2),
    s => { const m = rp('#c04848'); s.poly([[6, 38], [56, 32], [60, 52], [10, 58]], m); marble(s, m, 13, 31); },
    s => { const f = rp(FAT); s.poly([[6, 34], [56, 28], [58, 36], [7, 42]], f); speck(s, f, 9, 1, 8); },
    loose(s => { for (const x0 of [17, 29, 41]) for (let y = 40; y < 57; y++) s.fix(x0 + Math.round((y - 40) * .2), y - Math.round((x0 - 6) * .12), '#8a2a2a');
      px(s, [[9, 35], [10, 34], [11, 34], [12, 34]], '#fffaf0'); curve(s, [[12, 50], [24, 48]], '#e88080'); curve(s, [[36, 46], [50, 44]], '#e88080'); })),
  /* a raw venison haunch: dark lean meat, silver skin and sinew, a little fat, the bone end jutting out */
  raw_venison: () => layers(
    bone(40, 44, 54, 56, 4),
    s => { const m = rp('#9a3434'); rell(s, 28, 34, 21, 18, .45, m, { wob: [.04, 3, 0] }); marble(s, m, 7, 41); },
    s => { const f = rp(FAT); s.poly([[12, 24], [20, 16], [34, 14], [24, 20]], f); },
    loose(s => { curve(s, [[14, 30], [24, 34], [36, 42], [42, 48]], '#d0c8d8'); curve(s, [[20, 22], [30, 26], [40, 30]], '#b8b0c4'); px(s, [[14, 24], [15, 23], [16, 22]], '#ffe4dc'); })),
  /* a raw T-bone: a broad red steak with a creamy fat rim, flecked with marbling, the T of bone across it */
  raw_beef: () => layers(
    s => { const f = rp(FAT); rell(s, 32, 38, 26, 20, -.12, f, { wob: [.04, 3, 1] }); },
    s => { const m = rp('#c03c3c'); rell(s, 21, 38, 13, 15, -.1, m); rell(s, 44, 40, 10, 13, -.1, m); marble(s, m, 11, 19); },
    s => { const b = rp(BONE); s.rect(31, 24, 4, 32, b); s.rect(18, 22, 30, 4, b); },
    loose(s => { px(s, [[10, 30], [11, 28], [12, 27]], '#fffaf0'); })),
  /* raw bear: a thick dark maroon slab, coarse grained, under yellowed fat, tied round with butcher's string */
  raw_bear: () => layers(
    s => { const m = rp('#7a2a30'); s.poly([[6, 30], [52, 24], [60, 30], [58, 52], [10, 58], [4, 50]], m);
      for (let y = 32; y < 56; y += 3) marks(s, m, [[8, y + 2, 56, y - 4]], 1); speck(s, m, 13, 3, 4); },
    s => { const f = rp('#e8d0a0'); s.poly([[6, 28], [52, 22], [60, 28], [58, 32], [52, 28], [6, 34]], f); },
    s => { const t = rp('#e8e0cc'); for (const x of [20, 40]) { s.line(x, 22, x + 2, 58, t); s.line(x + 1, 22, x + 3, 58, t); } E(s, 42, 22, 2, 1.6, t); s.line(43, 21, 47, 15, t); s.line(41, 21, 38, 15, t); },
    loose(s => { px(s, [[9, 30], [10, 29], [11, 29]], '#fff8e0'); })),

  /* ---------- field food and draughts ---------- */
  /* a hunter's feast: a board heaped with a roast leg, sausages, a hunk of bread and a green bottle */
  hunters_feast: () => layers(
    s => { const g = rp('#3a7a3a', { gl: .8 }); s.rect(48, 18, 9, 26, g); E(s, 52, 18, 4.6, 2, g); s.rect(50, 8, 5, 10, g); s.rect(50, 6, 5, 3, rp('#b8865a')); },
    s => { const w = rp('#9a6a3a'), e = rp('#6e4a28'); s.rect(4, 52, 56, 4, e); s.poly([[4, 52], [10, 40], [58, 40], [60, 52]], w); for (const y of [44, 48]) marks(s, w, [[8, y, 56, y]], 1); },
    bone(22, 38, 12, 26, 3),
    s => { const r = rp('#a8582a'); rell(s, 26, 42, 11, 7, -.5, r); },
    s => { const sg = rp('#b05a3a'); rell(s, 40, 46, 8, 3, .1, sg); rell(s, 44, 42, 8, 3, -.2, sg); },
    s => { const b = rp('#d09050'); s.poly([[44, 38], [56, 34], [58, 42], [48, 46]], b); s.poly([[44, 38], [48, 46], [46, 44]], rp('#f0dcb0')); },
    loose(s => { px(s, [[20, 38], [21, 37], [22, 37]], '#ffd8a0'); px(s, [[36, 44], [40, 40]], '#ffd0b0'); for (let y = 20; y < 42; y++) if (y % 6 < 4) s.fix(50, y, '#c8f0c0'); px(s, [[50, 30], [51, 30], [52, 30], [53, 30], [54, 30]], '#e8dcc0'); })),
  /* stonebread: a grey, dense, rock-hard loaf, cracked across, gritty, with a sawn slice and a pebble for scale */
  stonebread: () => layers(
    s => { const b = rp('#8a8478'); rell(s, 30, 36, 24, 14, -.06, b, { wob: [.04, 5, .3] }); speck(s, b, 7, 1, 2); speck(s, b, 11, 3, 3); },
    loose(s => { curve(s, [[14, 28], [20, 32], [26, 28], [34, 33], [42, 28]], '#4a463e'); curve(s, [[18, 40], [24, 38]], '#5a564c'); curve(s, [[38, 40], [46, 37]], '#5a564c'); }),
    s => { const sl = rp('#b8b0a0'); E(s, 46, 52, 9, 6, sl); },
    s => { E(s, 20, 55, 4, 3, rp('#6a6a72')); },
    loose(s => { for (const [x, y] of [[43, 50], [47, 53], [50, 51], [45, 55]]) s.fix(x, y, '#6a645a'); px(s, [[14, 26], [15, 25], [16, 25]], '#d8d4c8'); })),
  /* lantern tea: a porcelain cup on its saucer, the tea glowing like a lamp, motes of light rising with the steam */
  lantern_tea: () => layers(
    s => { const p = rp('#e8ecf0'); E(s, 32, 52, 26, 7, p); },
    s => { const c = rp('#f0f2f4'), cx = 30, rx = 17; fill(s, (x, y) => { if (y < 30 || y > 52) return null; const r = rx - Math.max(0, (y - 42)) * .6; return Math.abs(x - cx) <= r ? [(x - cx) / rx, 0] : null; }, c, a => cyl(a));
      for (let x = 12; x < 49; x++) for (const y of [36, 37]) { const p = s.at(x, y); if (p) s.fix(x, y, y === 36 ? '#5a80c8' : '#3a5aa0'); } },
    s => { const h = rp('#f0f2f4'); for (let a = -1.4; a <= 1.4; a += .05) for (const r of [6, 7, 8]) s.dot(Math.round(47 + Math.cos(a) * r * .8), Math.round(40 + Math.sin(a) * r), h); for (let a = -1.2; a <= 1.2; a += .05) for (const r of [3.4, 4.4]) s.erase(Math.round(47 + Math.cos(a) * r * .8), Math.round(40 + Math.sin(a) * r)); },
    s => { const t = rp('#f0b030', { gl: .95 }); E(s, 30, 30, 16, 4, t, { flat: true }); },
    loose(s => { for (let x = 22; x < 38; x++) s.fix(x, 30, '#fff0a0'); for (let x = 26; x < 34; x++) { s.fix(x, 29, '#fffce0'); s.fix(x, 31, '#ffe070'); }
      for (const [x0, y0] of [[24, 25], [34, 23]]) for (let i = 0; i < 12; i++) if (i % 4 !== 3) s.fix(x0 + Math.round(Math.sin(i / 2.2 + x0) * 1.6), y0 - i, i < 5 ? '#d4d0e0' : '#a8a4c0');
      for (const [x, y] of [[18, 18], [40, 14], [30, 8], [46, 22]]) sparkle(s, x, y, '#ffe890');
      for (let y = 32; y < 50; y++) if (y % 6 < 4 && y !== 36 && y !== 37) s.fix(16, y, '#ffffff'); })),
  /* trail scent blend: a burlap pouch drawn shut with a cord, herbs poking out, a green scent drifting off it */
  trap_blend: () => layers(
    s => { const g = rp('#5a9a3a'), g2 = rp('#7ab048'); leaf(s, 30, 24, -2.0, 14, 3, g); leaf(s, 32, 24, -1.3, 16, 3, g2); leaf(s, 34, 24, -.8, 12, 3, g); rod(s, 31, 26, 27, 8, 2, rp('#6a5a3a')); },
    s => { const b = rp('#c8aa78'); rell(s, 32, 44, 18, 15, 0, b); s.poly([[24, 30], [40, 30], [44, 22], [38, 26], [32, 21], [26, 26], [20, 22]], b);
      each((x, y) => { const p = s.at(x, y); if (p && p.r === b && (x + y) % 3 === 0 && (x - y) % 4 === 0) s.tone(x, y, b, 1); }); },
    s => { const c = rp('#7a5a3a'); s.rect(22, 30, 20, 3, c); s.line(42, 31, 48, 40, c); s.line(42, 32, 47, 42, c); E(s, 48, 42, 2, 2, c); },
    loose(s => { for (const [x0, y0, ph] of [[50, 30, 0], [56, 22, 1.4], [12, 26, 2.4]]) for (let i = 0; i < 16; i++) if (i % 5 !== 4) s.fix(x0 + Math.round(Math.sin(i / 2.4 + ph) * 2), y0 - i, i < 7 ? '#a8d878' : '#78a858');
      px(s, [[20, 38], [21, 37], [22, 36]], '#f0e0b8'); })),
  /* a calming draught: a squat round flask of soft green, sprigs of herb steeping in it, a cork and a ribbon */
  calming_draught: () => flask({ liq: '#90c898', round: true, level: 36, neck: [28, 36, 18, 28],
    shape: roundShape(32, 45, 22, 14, 28, 36, 28), inner: innerE(32, 45, 22, 14),
    stopper: cork(28, 12, 9, 6), inside: s => { leaf(s, 22, 52, -1.0, 12, 2.6, rp('#4e8a3a')); leaf(s, 36, 54, -1.9, 10, 2.6, rp('#5a9a40')); leaf(s, 42, 50, -.6, 8, 2.2, rp('#4e8a3a')); },
    shine: [[16, 40], [15, 42], [15, 44], [17, 38], [29, 20], [29, 22], [29, 24]],
    fx: s => { for (const x of [26, 28, 30, 32, 34, 36]) s.fix(x, 30, '#c84a6a'); px(s, [[37, 31], [38, 33], [38, 34]], '#c84a6a'); } }),
  /* a field ward: a pear-shaped flask of lavender blue with a ward rune glowing on it, a pale stopper */
  field_ward: () => flask({ liq: '#8a88e0', lgl: .8, level: 30, neck: [28, 35, 12, 22], round: true,
    shape: (x, y) => { if (y < 22 || y > 59) return null; const t = (y - 22) / 37, r = 6 + 12 * Math.sin(Math.PI * Math.min(1, t * .8 + .2)) ** 1.2; return Math.abs(x - 32) <= r ? [(x - 32) / 18, (y - 46) / 14] : null; },
    inner: (x, y) => { const t = (y - 22) / 37, r = 4 + 12 * Math.sin(Math.PI * Math.min(1, t * .8 + .2)) ** 1.2; return y < 57 && Math.abs(x - 32) <= r; },
    stopper: s => { const g = rp('#c8dcf0'); s.rect(28, 6, 8, 6, g); E(s, 31.5, 6, 4, 2, g); },
    shine: [[19, 38], [18, 40], [18, 42], [19, 44], [30, 14], [30, 16]],
    fx: s => { const c = '#e0f0ff'; curve(s, [[32, 36], [32, 52]], c); curve(s, [[26, 42], [32, 36], [38, 42]], c); curve(s, [[27, 50], [37, 50]], c); sparkle(s, 48, 26, '#c8d8ff'); sparkle(s, 14, 28, '#c8d8ff'); } }),
  /* a packed fish supper: a paper parcel tied with string and sealed in red wax, a fish tail poking out the end */
  trail_ration: () => layers(
    s => { const f = rp('#8aa0b8'); s.poly([[50, 36], [60, 28], [58, 38], [61, 46], [50, 42]], f); },
    s => { const p = rp('#d8c4a0'); s.poly([[6, 34], [26, 26], [52, 30], [52, 50], [30, 58], [6, 52]], p); },
    s => { const p = rp('#e8d8b8'); s.poly([[6, 34], [26, 26], [52, 30], [30, 38]], p); },
    s => { const p = rp('#c0aa82'); s.poly([[30, 38], [52, 30], [52, 50], [30, 58]], p); },
    s => { const t = rp('#9a6a3a'); s.line(18, 30, 42, 34, t); s.line(16, 36, 16, 54, t); s.line(40, 34, 40, 54, t); s.line(17, 36, 40, 34, t); },
    s => { E(s, 28, 33, 3.6, 2.8, rp('#c83838')); },
    s => { leaf(s, 8, 30, -.4, 9, 2.4, rp('#4e9a40')); },
    loose(s => { px(s, [[27, 32], [28, 32]], '#ff8080'); for (let x = 12; x < 28; x += 3) s.fix(x, 44 + (x % 2), '#a89070'); px(s, [[56, 30], [57, 32]], '#c8d8e8'); })),
  /* a healing draught: a round flask of bright red, a cork tied down with string, a heart of bubbles rising */
  potion_heal: () => flask({ liq: '#d83038', round: true, level: 34, neck: [28, 36, 16, 28],
    shape: roundShape(32, 44, 18, 16, 28, 36, 28), inner: innerE(32, 44, 18, 16),
    stopper: s => { cork(28, 10, 9, 6)(s); const t = rp('#e8dcc0'); s.line(27, 18, 37, 18, t); s.line(37, 18, 40, 23, t); },
    shine: [[18, 38], [17, 40], [17, 42], [18, 44], [20, 36], [30, 18], [30, 20], [30, 22]],
    fx: s => { for (const [x, y] of [[30, 44], [31, 43], [33, 43], [34, 44], [29, 45], [35, 45], [30, 46], [34, 46], [31, 47], [33, 47], [32, 48]]) s.fix(x, y, '#ff8a90'); s.fix(32, 44, '#ffb8c0'); px(s, [[26, 52], [38, 50], [40, 40]], '#ff9aa0'); } }),
  /* a potion of haste: a tall slim tube of quick blue, bubbles streaming up, a stopper with little wings */
  potion_haste: () => flask({ liq: '#3aa0e8', level: 22, neck: [27, 37, 10, 16],
    shape: (x, y) => { if (y < 16) return null; if (y <= 54 && Math.abs(x - 32) <= 8) return [(x - 32) / 8, 0]; if (inE(x - .5, y - .5, 32, 54, 8, 6)) return [(x - 32) / 8, .5]; return null; },
    inner: (x, y) => Math.abs(x - 32) <= 6 && (y <= 54 || inE(x - .5, y - .5, 32, 54, 6, 4)),
    stopper: s => { const c = rp('#c8a060'); s.rect(28, 4, 9, 6, c); },
    behind: s => { const w = rp('#e8f0f8'); s.poly([[37, 6], [48, 0], [46, 4], [50, 3], [44, 9], [37, 10]], w); s.poly([[28, 6], [17, 0], [19, 4], [15, 3], [21, 9], [28, 10]], w); },
    shine: [[26, 20], [26, 22], [26, 24], [26, 26], [26, 30], [26, 32], [26, 34], [26, 40], [26, 42]],
    fx: s => { for (const [x, y] of [[31, 50], [34, 44], [30, 38], [33, 32], [31, 27], [34, 25]]) { s.fix(x, y, '#c8ecff'); s.fix(x + 1, y, '#9ad8ff'); }
      curve(s, [[44, 30], [52, 30]], '#9ad0f0'); curve(s, [[44, 36], [56, 36]], '#9ad0f0'); curve(s, [[44, 42], [50, 42]], '#9ad0f0'); } }),
  /* a potion of might: a square-shouldered bottle of fiery orange, banded, the stopper sealed in red wax */
  potion_might: () => flask({ liq: '#f07828', level: 28, neck: [27, 37, 14, 22],
    shape: (x, y) => { if (y < 22 || y > 59) return null; const r = y < 28 ? 5 + (y - 22) * 2 : 15; return Math.abs(x - 32) <= r ? [(x - 32) / 15, 0] : null; },
    inner: (x, y) => y < 58 && Math.abs(x - 32) <= 13,
    stopper: s => { const w = rp('#c83030'); s.rect(26, 7, 13, 8, w); s.rect(25, 13, 3, 4, w); s.rect(36, 13, 2, 6, w); },
    inside: s => { const b = rp('#f4e0c0'); for (const y of [34, 50]) for (let x = 18; x <= 46; x++) for (const d of [0, 1, 2]) s.tone(x, y + d, b, d === 0 ? 3 : d === 2 ? 1 : 2); },
    shine: [[19, 30], [19, 31], [19, 32], [19, 33], [19, 41], [19, 42], [19, 43], [19, 44], [19, 53], [19, 54], [30, 16], [30, 18]],
    fx: s => { for (let y = 39; y <= 47; y++) { const t = (y - 39) / 8, hw = Math.round(4.6 * Math.sin(Math.PI * (.15 + .75 * t)) ** 1.4); for (let x = 32 - hw; x <= 32 + hw; x++) s.fix(x + (y < 42 ? 1 : 0), y, Math.abs(x - 32) < hw - 1 && y > 41 ? '#ffd040' : '#c83a10'); } s.fix(33, 38, '#c83a10'); s.fix(34, 37, '#c83a10'); px(s, [[30, 9], [31, 9]], '#ff8080'); } }),
  /* a potion of fortune: a round flask of lucky green with a gold crown cap, gold flecks and coins drifting in it */
  potion_fortune: () => flask({ liq: '#30b060', round: true, level: 34, neck: [28, 36, 16, 26],
    shape: roundShape(32, 43, 17, 17, 28, 36, 26), inner: innerE(32, 43, 17, 17),
    stopper: s => { const g = rp('#e8c040', { gl: .9 }); s.rect(27, 9, 11, 7, g); s.poly([[27, 9], [29, 5], [31, 9], [32, 4], [34, 9], [36, 5], [38, 9]], g); },
    inside: s => { const c = rp('#f0c840', { gl: .9 }); E(s, 26, 48, 3, 2, c); E(s, 38, 52, 3, 2, c); E(s, 34, 42, 2.4, 1.6, c); },
    shine: [[19, 36], [18, 38], [18, 40], [18, 42], [20, 34], [30, 18], [30, 20], [30, 22]],
    fx: s => { for (const [x, y] of [[10, 22], [54, 30], [48, 14], [12, 50], [54, 52]]) sparkle(s, x, y, '#ffe060'); for (const [x, y] of [[28, 40], [40, 46], [30, 54], [24, 44]]) s.fix(x, y, '#fff0a0');
      for (const [x, y] of [[31, 49], [32, 48], [33, 49], [32, 50], [32, 51]]) s.fix(x, y, '#a0f0b0'); } }),
  /* a scholar's tonic: a conical flask of violet, a paper label inked with a book, a sparkle of insight */
  potion_scholar: () => flask({ liq: '#9a40d0', level: 38, neck: [28, 35, 12, 26],
    shape: (x, y) => { if (y < 26 || y > 59) return null; const r = 5 + (y - 26) * .62; return Math.abs(x - 32) <= r ? [(x - 32) / r, 0] : null; },
    inner: (x, y) => { const r = 3 + (y - 26) * .62; return y < 58 && Math.abs(x - 32) <= r; },
    stopper: cork(28, 6, 8, 6, '#a87848'),
    inside: s => { const l = rp('#efe2c0'); s.rect(24, 44, 16, 10, l); },
    shine: [[26, 30], [24, 34], [23, 36], [21, 40], [20, 42], [29, 14], [29, 16], [29, 18]],
    fx: s => { for (let y = 46; y <= 51; y++) s.fix(31, y, '#4a2a5a'); for (let x = 26; x <= 37; x++) if (x !== 31) { s.fix(x, 46, '#6a4a7a'); s.fix(x, 51, '#6a4a7a'); } for (const y of [48, 49]) { s.fix(27, y, '#8a6a9a'); s.fix(35, y, '#8a6a9a'); }
      sparkle(s, 48, 22, '#f0d0ff', true); sparkle(s, 14, 40, '#f0d0ff'); px(s, [[36, 40], [28, 42]], '#d8a0ff'); } }),
  /* a goodtrail decoction: a round flask of cloudy sage green, herbs settled at the bottom, a tag tied on the neck */
  trail_decoction: () => flask({ liq: '#a8c088', glass: '#c8dcd0', round: true, level: 38, neck: [28, 36, 10, 30],
    shape: roundShape(32, 46, 16, 14, 28, 36, 30), inner: innerE(32, 46, 16, 14),
    stopper: cork(28, 4, 9, 6, '#9a7048'),
    behind: s => { const t = rp('#e0cc98'); s.poly([[38, 20], [52, 24], [50, 32], [37, 28]], t); s.line(36, 20, 38, 22, rp('#8a6a3a')); },
    inside: s => { const h = rp('#6a9a3a'); for (const [x, y] of [[24, 54], [30, 56], [36, 55], [41, 52], [27, 51]]) rell(s, x, y, 3, 1.6, (x % 3) * .4, h); },
    shine: [[20, 40], [19, 42], [19, 44], [20, 46], [30, 14], [30, 16], [30, 18], [30, 20]],
    fx: s => { for (const [x, y] of [[26, 44], [35, 46], [30, 49], [38, 42]]) s.fix(x, y, '#d8e8c0'); curve(s, [[41, 26], [48, 27]], '#8a6a3a'); s.fix(44, 29, '#4e8a3a'); s.fix(45, 28, '#4e8a3a'); } }),
  /* Herbalism's late work draughts (owner, 21 Dec 2026): each its own bottle and the work it helps drawn on it */
  /* a prospector's draught: a square miner's flask of amber gold, a little pick tied across its front, a dark wax stopper */
  prospector_draught: () => flask({ liq: '#c8a05a', level: 32, neck: [28, 36, 14, 24],
    shape: (x, y) => { if (y < 24 || y > 58 || x < 17 || x > 47) return null; const cx = Math.min(x - 17, 47 - x), cy = Math.min(y - 24, 58 - y); if (cx < 3 && cy < 3 && cx + cy < 3) return null; return [(x - 32) / 15, (y - 41) / 17]; },
    inner: (x, y) => x > 19 && x < 45 && y < 56,
    stopper: s => { const w = rp('#5a3a2a'); s.rect(27, 7, 11, 7, w); E(s, 32, 7, 5, 1.6, w); },
    inside: s => { const g = rp('#e8c878', { gl: .8 }); for (const [x, y] of [[24, 52], [36, 53], [41, 49]]) E(s, x, y, 1.6, 1.2, g); },
    shine: [[20, 30], [20, 32], [20, 34], [20, 36], [29, 16], [29, 18], [29, 20]],
    fx: s => { curve(s, [[25, 49], [39, 35]], '#8a5a30'); curve(s, [[26, 49], [40, 35]], '#6a4224'); curve(s, [[33, 31], [38, 33], [43, 39]], '#c8ccd4'); curve(s, [[34, 32], [38, 34], [42, 40]], '#8a909c');
      curve(s, [[22, 38], [42, 44]], '#d8c4a0'); sparkle(s, 49, 22, '#ffe8a0', true); } }),
  /* an angler's draught: a tall teardrop flask of sea blue, a small fish turning in it, a hook and line round the neck */
  angler_draught: () => flask({ liq: '#5aa8c8', round: true, level: 30, neck: [29, 35, 8, 22],
    shape: (x, y) => { if (y < 20 || y > 60) return null; const t = (y - 20) / 40, r = 3 + 14 * Math.sin(Math.PI * Math.min(1, .15 + t * .75)) ** .9; return Math.abs(x - 32) <= r ? [(x - 32) / 17, (y - 46) / 15] : null; },
    inner: (x, y) => { const t = (y - 20) / 40, r = 1 + 14 * Math.sin(Math.PI * Math.min(1, .15 + t * .75)) ** .9; return y < 58 && Math.abs(x - 32) <= r; },
    stopper: cork(29, 2, 7, 6, '#a87a4a'),
    inside: s => { const f = rp('#e0a860'); E(s, 30, 47, 5, 2.4, f); s.poly([[34, 47], [39, 43], [38, 47], [39, 51]], f); s.fix(27, 46, '#3a2a24'); },
    shine: [[21, 38], [20, 40], [20, 42], [21, 44], [30, 10], [30, 12], [30, 14]],
    fx: s => { curve(s, [[36, 16], [44, 18], [48, 24], [48, 30]], '#d8d8d0'); curve(s, [[48, 30], [48, 34], [45, 36], [43, 33]], '#b8bcc8'); s.fix(43, 32, '#ffffff');
      for (const [x, y] of [[26, 36], [34, 40], [38, 54]]) s.fix(x, y, '#c8ecff'); } }),
  /* a woodsman's draught: a wide-bottomed green flask stoppered with a twist of bark, wood chips settled in it, a leaf */
  woodsman_draught: () => flask({ liq: '#7a9a48', level: 36, neck: [28, 36, 12, 26],
    shape: (x, y) => { if (y < 26 || y > 59) return null; const t = (y - 26) / 33, r = 5 + 15 * t; return Math.abs(x - 32) <= r ? [(x - 32) / (r + 1), (y - 46) / 14] : null; },
    inner: (x, y) => { const t = (y - 26) / 33, r = 3 + 15 * t; return y < 57 && Math.abs(x - 32) <= r; },
    stopper: s => { const b = rp('#7a5a3a'); s.rect(27, 5, 11, 8, b); for (const y of [7, 10]) s.line(27, y, 37, y, null, '#5a3a24'); },
    inside: s => { const w = rp('#d8b078'); for (const [x, y, a] of [[22, 54, .3], [31, 55, -.4], [40, 53, .6], [35, 51, 0]]) rell(s, x, y, 2.6, 1, a, w); },
    shine: [[24, 34], [22, 38], [21, 40], [19, 44], [29, 14], [29, 16], [29, 18], [29, 20]],
    fx: s => { leaf(s, 40, 8, -.5, 12, 3, rp('#5a9a3a')); for (const [x, y] of [[30, 44], [36, 41], [27, 48]]) s.fix(x, y, '#c8dca0'); } }),
  /* a hearth draught: a round-bellied flask of ember orange with a coal glowing in it, a dark wood stopper, heat rising */
  hearth_draught: () => flask({ liq: '#d8783a', lgl: .9, round: true, level: 34, neck: [28, 36, 14, 28],
    shape: roundShape(32, 46, 17, 14, 28, 36, 28), inner: innerE(32, 46, 17, 14),
    stopper: s => { const w = rp('#4a3024'); s.rect(27, 8, 11, 7, w); E(s, 32, 8, 5, 1.4, w); s.fix(32, 6, '#8a6a4a'); },
    inside: s => { const c = rp('#3a2420'); E(s, 32, 52, 5, 3, c); for (const [x, y] of [[30, 51], [33, 52], [35, 51]]) s.fix(x, y, '#ffd24a'); },
    shine: [[19, 40], [18, 42], [18, 44], [19, 46], [29, 16], [29, 18], [29, 20]],
    fx: s => { for (const [x0, ph] of [[24, 0], [32, 1.2], [40, 2.2]]) for (let i = 0; i < 6; i++) s.fix(x0 + Math.round(Math.sin(i / 1.4 + ph)), 6 - i + (x0 === 32 ? -2 : 4), i < 3 ? '#ffb070' : '#f0d0a0');
      for (const [x, y] of [[26, 42], [38, 40], [35, 46]]) s.fix(x, y, '#ffe0a0'); sparkle(s, 50, 32, '#ffd890'); } }),
  /* a wayfarer's draught: a slim long-necked flask of sky blue on a leather strap, a compass star painted on it */
  wayfarer_draught: () => flask({ liq: '#8ab8e8', lgl: .8, round: true, level: 30, neck: [29, 35, 6, 26],
    shape: roundShape(32, 46, 13, 15, 29, 35, 26), inner: innerE(32, 46, 13, 15),
    stopper: cork(29, 0, 7, 6, '#c8a070'),
    behind: s => { const l = rp('#8a5a34'); s.poly([[14, 30], [18, 28], [50, 58], [46, 60]], l); },
    shine: [[22, 40], [21, 42], [21, 44], [22, 46], [30, 10], [30, 12], [30, 14], [30, 16]],
    fx: s => { const c = '#f4f0e0'; curve(s, [[32, 38], [32, 54]], c); curve(s, [[24, 46], [40, 46]], c); for (const [x, y] of [[30, 44], [34, 44], [30, 48], [34, 48]]) s.fix(x, y, '#d8e8ff'); s.fix(32, 38, '#d84a3a'); s.fix(32, 37, '#d84a3a');
      sparkle(s, 48, 20, '#e0ecff', true); } })

};
for (const id of Object.keys(ART)) A.ITEM_BIG[id] = ART[id];
A.ITEM_BIG_farm = Object.keys(ART);
})();
