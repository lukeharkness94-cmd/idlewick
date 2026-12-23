/* Backdrops: original pixel-art scenes drawn in code behind the whole game (no image files).
   Outside combat and the skill pages the town you are in shows (its own scene; no setting). On the Combat page
   the backdrop matches the area being fought in or previewed: every region has two scenes, one per hunting area.
   Each scene is a recipe (sky ramp, terrain layers, ground, particles) painted at 480 × 270 times
   the whole number it is shown at (4 on a 1920 × 1080 window) and cached as a data URL; under a theme wash so panels stay readable. */
(() => {
  const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S;
  const W = 480, H = 270;

  /* recipes: sky top→bottom, layers back→front [type, baseline, colour, height], ground, particles, extras */
  const R = {
    hills: { sky: ['#0b1020', '#16223a', '#1d2b3a'], stars: 160, moon: [395, 40], layers: [['hills', 140, '#2c4258', 12], ['hills', 170, '#22344a', 14], ['hills', 205, '#172535', 10]], windows: [[120, 196], [300, 200], [330, 203]] },
    'willowbrook:0': { sky: ['#30406a', '#c9805a', '#f0b56a'], sun: [380, 150, '#ffd98a'], layers: [['hills', 175, '#5a7a3a', 10], ['hills', 200, '#45652e', 12], ['hills', 230, '#33501f', 8]], dots: [50, ['#f5e8a0', '#ffffff'], 120, 260] },
    'willowbrook:1': { sky: ['#14202a', '#24382e', '#3a4a2e'], layers: [['pines', 190, '#1e3024', 110], ['pines', 220, '#16261c', 95], ['pines', 252, '#0e1a12', 80]], dots: [50, ['#e8e07a', '#c6e06a'], 140, 270] },
    'mossbarrow:0': { sky: ['#4a5560', '#7a8580', '#9aa08a'], layers: [['hills', 190, '#5e6a44', 5], ['fields', 215, '#4a5636', 0], ['hills', 245, '#38422a', 4]], posts: '#2a2a1e', dots: [16, ['#20201a'], 30, 120] },
    'mossbarrow:1': { sky: ['#0c1a1e', '#14282c', '#1e3634'], layers: [['pines', 185, '#1a3030', 120], ['pines', 220, '#122424', 100], ['pines', 255, '#0a1818', 90]], mist: ['#5a7a78', 0.18] },
    'saltmere:0': { sky: ['#3a78a8', '#7ab0d0', '#cfe4ec'], sun: [90, 50, '#fff3c0'], layers: [['waves', 185, '#2e6a8a', 4], ['waves', 205, '#25587a', 5], ['rocks', 240, '#4a4a52', 30]], dots: [40, ['#ffffff'], 175, 230] },
    'saltmere:1': { sky: ['#060c18', '#101c30', '#1a2a40'], stars: 120, moon: [70, 36], layers: [['cliffs', 150, '#1a2230', 90], ['waves', 215, '#14304a', 5], ['waves', 235, '#0e2238', 6]], windows: [[150, 158], [176, 170]] },
    'ironpeak:0': { sky: ['#120e0c', '#1c1612', '#24201a'], layers: [['stalactites', 0, '#2e2620', 70], ['rocks', 215, '#2a221c', 45], ['rocks', 245, '#1c1712', 35]], crystals: ['#7ad0e8', '#b08af0'] },
    'ironpeak:1': { sky: ['#5a7aa0', '#9ab8d0', '#d8e6ee'], layers: [['peaks', 160, '#7a8ea8', 110, '#f2f6fa'], ['peaks', 205, '#5a6e88', 90, '#e6eef4'], ['hills', 240, '#e8eef2', 6]], snow: 160 },
    'gloomfen:0': { sky: ['#1a2420', '#2a3a30', '#3a4a3a'], layers: [['deadtrees', 205, '#1a241c', 80], ['reeds', 235, '#202c20', 22], ['hills', 255, '#141c16', 3]], mist: ['#8aa08a', 0.22] },
    'gloomfen:1': { sky: ['#140c22', '#24163a', '#30204a'], stars: 60, layers: [['deadtrees', 200, '#1c1430', 95], ['reeds', 238, '#160f26', 24], ['hills', 255, '#0e0a18', 3]], dots: [36, ['#c08af8', '#8ae0d0'], 120, 260] },
    'emberfall:0': { sky: ['#2a0e0a', '#6a2414', '#b8481c'], layers: [['hills', 200, '#3a1810', 6], ['flats', 225, '#2a120c', 0], ['hills', 250, '#1a0a06', 3]], cracks: '#ff7a2a', dots: [70, ['#ffb24a', '#ff6a2a'], 60, 260] },
    'emberfall:1': { sky: ['#1a0606', '#3a0e0a', '#6a1c10'], layers: [['peaks', 170, '#4e1a10', 130, '#ff6a2a'], ['peaks', 215, '#1c0806', 100], ['rocks', 250, '#120604', 25]], dots: [80, ['#ffb24a', '#ff6a2a'], 40, 260] },
    'skyreach:0': { sky: ['#6aa8e0', '#a8d0f0', '#e8f4fa'], sun: [400, 50, '#fff8d8'], layers: [['clouds', 150, '#f4f8fc', 30], ['island', 205, '#5a8a4a', 40], ['clouds', 245, '#ffffff', 26]], dots: [30, ['#ffffff', '#fff2b0'], 20, 200] },
    'skyreach:1': { sky: ['#1a1e30', '#2c3248', '#40465a'], layers: [['peaks', 175, '#24283a', 120], ['clouds', 215, '#4a5068', 28], ['peaks', 248, '#161a26', 70]], rain: 140, bolt: [300, 10] },
    'hollow:0': { sky: ['#100c1a', '#1c1428', '#2a1e36'], stars: 40, layers: [['ruins', 205, '#33284a', 90], ['hills', 240, '#18121f', 4]], mist: ['#6a5a80', 0.2] },
    'hollow:1': { sky: ['#06040c', '#100a1c', '#1a1028'], layers: [['spires', 210, '#160e24', 150], ['ruins', 240, '#0e0818', 60]], dots: [50, ['#b88af8', '#f0d8ff'], 40, 260] },
  };

  /* fine detail (owner, 5 Dec 2026: one art pixel per design pixel): a backdrop is shown at a whole number k of its
     480 x 270 (4 on every window up to 1920 x 1080 design px, anchored at the bottom and cropped) and painted at that k.
     Rects keep their logical coordinates, rounded on the fine grid; every slope, curve, silhouette and ramp steps at one
     fine pixel (1/K), the sky is a dithered ramp of bands, lit edges are one fine pixel, and the scenery carries a fine
     grain of its own (own rolls, so the recipes' layouts keep their old rolls). */
  const hexOf = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mixes = new Map(), mix = (a, b, t) => { const k = a + b + t; let v = mixes.get(k); if (!v) { const p = hexOf(a), q = hexOf(b); v = toHex(p.map((x, i) => x + (q[i] - x) * t)); mixes.set(k, v); } return v; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
  /* the sky: the recipe's ramp in bands, each band dithering into the next over its lower part (ordered, on fine pixels) */
  const skyRamp = (g, stops, K) => { const w = W * K, h = H * K, im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer), cs = stops.map(hexOf), NB = 26;
    const pack = c => (255 << 24 | Math.round(c[2]) << 16 | Math.round(c[1]) << 8 | Math.round(c[0])) >>> 0;
    const at = t => { const f = t * (cs.length - 1), i = Math.min(cs.length - 2, Math.floor(f)), u = f - i; return cs[i].map((v, j) => v + (cs[i + 1][j] - v) * u); };
    const band = Array.from({ length: NB }, (_, j) => pack(at(j / (NB - 1))));
    for (let y = 0; y < h; y++) { const f = (y + .5) / h * (NB - 1), lo = Math.min(NB - 2, Math.floor(f)), fr = Math.max(0, Math.min(1, (f - lo - .3) / .7)), a = band[lo], b = band[lo + 1], row = y * w, by = (y & 3) * 4;
      for (let x = 0; x < 4; x++) d[row + x] = fr * 16 > BAYER[by + x] + .5 ? b : a;
      for (let n = 4; n < w; n *= 2) d.copyWithin(row + n, row, row + Math.min(n, w - n)); } /* the row's four-pixel pattern, doubled across */
    g.putImageData(im, 0, 0); return d.slice(); };
  /* the scenery's grain: short lit and shaded strokes of fine pixels wherever the picture is not sky (sun and moon
     kept clean), strong enough in the dark to come through the dusk grade */
  let HT = null; const ht = () => HT || (HT = Uint16Array.from({ length: 65536 }, (_, i) => hash(i, 7) & 1023)); /* the grain's rolls, made once */
  const grain = (c, sky, clear, K) => { const T = ht(); const x = c.getContext('2d'), w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), q = im.data;
    const box = clear.map(([cx, cy, r]) => [(cx - r) * K, (cx + r) * K, (cy - r) * K, (cy + r) * K]);
    for (let y = 0; y < h; y++) { const off = (y * 5) & 7, bs = box.filter(b => y >= b[2] && y <= b[3]);
      const yk = Math.imul(y, 4099); for (let i = 0; i < w; i++) { const v = T[(Math.imul(((i + off) / 3) | 0, 251) + yk) & 65535]; if (v >= 84) continue; const p = y * w + i, o = p * 4, s = sky[p];
        if (Math.abs(q[o] - (s & 255)) + Math.abs(q[o + 1] - (s >>> 8 & 255)) + Math.abs(q[o + 2] - (s >>> 16 & 255)) < 36) continue;
        if (bs.length && bs.some(b => i >= b[0] && i <= b[1])) continue;
        if (v < 40) { q[o] = q[o] * 1.2 + 11; q[o + 1] = q[o + 1] * 1.2 + 11; q[o + 2] = q[o + 2] * 1.2 + 12; }
        else { q[o] *= .76; q[o + 1] *= .76; q[o + 2] *= .8; } } }
    x.putImageData(im, 0, 0); };

  /* the hand-painted ones (js/scenery.js; owner, 23 Dec 2026): a fight's own painting, 960 x 540; behind a skill page the
     middle of the painting its work is done in, 640 x 360, the sky or the wall carried on above it. [draw, width, height] */
  const byHand = key => { const V = DQ.pixelArt && DQ.pixelArt.SCENERY; if (!V) return null;
    if (V.fights[key]) return [() => V.evening(V.cut(V.fight(key), 0, 960)), 960, 540];
    const m = /^skill:([a-z]+)$/.exec(key); if (!m) return null; const town = S() && S().town, spec = SKILL_SCENE[m[1]] || ['craft', m[1]], place = spec[2] || (spec[0] === 'farm' || spec[0] === 'sail' ? spec[0] : DQ.pixelArt.districtPlace(...spec)); if (!V.lands[town] || !V.places[place]) return null;
    return [() => { const g = V.paint(town, spec[0], spec[1], { place }), c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'), n = new Map(); let top = null, most = 0;
      for (let i = 760; i < 1400; i++) { const v = g.d[i]; if (!v) continue; const k = (n.get(v) || 0) + 1; n.set(v, k); if (k > most) { most = k; top = v; } } x.fillStyle = top || '#94aa76'; x.fillRect(0, 0, 640, 60); x.drawImage(V.cut(g, 760, 640), 0, 60); return V.evening(c); }, 640, 360, town]; };
  const SKILL_SCENE = { farming: ['farm'], sailing: ['sail'], fishing: ['fish', 'fishing'], woodcutting: ['wood', 'woodcutting'], mining: ['mine', 'mining'], hunting: ['train', 'hunting'], beastmastery: ['train', 'beastmastery'], magic: ['alch', 'magic'], enchanting: ['craft', 'enchanting'], research: ['craft', 'research', 'study'], thieving: ['thieve', 'thieving'], athletics: ['course', 'athletics'] };
  const paint = (key, KS = 4) => {
    const hand = byHand(key); if (hand) { const A = DQ.pixelArt, t = performance.now(), c = hand[0](), u = c.toDataURL(); A.setLogical?.(u, hand[1], hand[2]); A.fineNote?.({ what: 'fight-bg', key, k: 1, w: c.width, h: c.height, ms: +(performance.now() - t).toFixed(1) }, c); return u; }
    const K = DQ.pixelArt && DQ.pixelArt.fineK ? DQ.pixelArt.fineK(KS) : 1, t0 = performance.now();
    const r = R[key] || R.hills, c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; let s = [...key].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 2147483647 || 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let s2 = (s * 48271) % 2147483647 || 11; const fr = () => (s2 = (s2 * 48271) % 2147483647) / 2147483647; /* fine detail's own rolls */
    const rd = K > 1 ? v => Math.round(v * K) / K : Math.round, one = 1 / K;
    const px = K > 1 ? (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(rd(x), rd(y), Math.max(one, rd(w)), Math.max(one, rd(h))); }
      : (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
    const fp = (x, y, col, n = 1) => px(x, y, one * n, one * n, col); /* n fine pixels square */
    const sky = K > 1 ? skyRamp(g, r.sky, K) : null; if (K > 1) g.scale(K, K);
    if (!sky) { const gr = g.createLinearGradient(0, 0, 0, H); r.sky.forEach((col, i) => gr.addColorStop(i / (r.sky.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    const horizon = r.sky[r.sky.length - 1], lit = col => mix(col, horizon, .32), dark = col => mix(col, '#05060c', .3);
    /* a star: one or two fine pixels, the brightest a fine cross */
    const star = (x, y, col, big) => { fp(x, y, col, big ? 2 : 1); if (big && K > 1) { fp(x - one, y + one * .5, mix(col, r.sky[0], .5)); fp(x + 2 * one, y + one * .5, mix(col, r.sky[0], .5)); fp(x + one * .5, y - one, mix(col, r.sky[0], .5)); fp(x + one * .5, y + 2 * one, mix(col, r.sky[0], .5)); } };
    const clear = [], calm = (cx, cy, rad) => clear.push([cx, cy, rad]);
    const disc = (cx, cy, rad, colAt) => { for (let y = -rad; y <= rad; y += one) { const half = Math.sqrt(Math.max(0, rad * rad - y * y)); for (let x = -half; x < half; x += one) { const col = colAt(x, y); if (col) px(cx + x, cy + y, one, one, col); } } };
    if (r.stars) for (let i = 0; i < r.stars; i++) { const b = rnd(); star(rnd() * W, rnd() * H * .55, b > .9 ? '#f3e6b0' : b > .6 ? '#9fb0d0' : '#5a6a8a', b > .97); }
    if (r.moon) { const [mx, my] = r.moon; calm(mx, my, 10); disc(mx, my, 9.5, (x, y) => (x - 4) ** 2 + (y + 2) ** 2 <= 64 ? null : (x - 4) ** 2 + (y + 2) ** 2 <= 72 ? '#fff6d8' : (x + y) > 6 ? '#c8bc98' : ((hash(x * K + 99, y * K) & 31) < 2 ? '#d6cba6' : '#e9dfb8')); }
    if (r.sun) { const [sx, sy, col] = r.sun; calm(sx, sy, 15); disc(sx, sy, 14.5, (x, y) => { const d = Math.hypot(x, y), e = Math.hypot(x + 5, y + 5); return d > 13.8 ? mix(col, '#ffffff', .3) : e < 6 ? mix(col, '#ffffff', .35) : e < 10 ? mix(col, '#ffffff', .15) : d > 12 && x + y > 4 ? mix(col, '#c05030', .18) : col; }); }
    if (r.bolt) { let [bx, by] = r.bolt; while (by < 170) { const nx = bx + (rnd() - .5) * 14, ny = by + 8 + rnd() * 8; /* the bolt as a fine-pixel line */
      for (let u = 0; u <= 1; u += one / Math.max(1, ny - by)) { const x = bx + (nx - bx) * u, y = by + (ny - by) * u; px(x - one, y, one * 3, one, '#8a94c8'); px(x, y, one, one, '#e8ecff'); } bx = nx; by = ny; } }
    /* a pine: tiers that widen down the trunk, a notch every six rows, needles ragged on the fine grid, lit on its left */
    const pine = (x, top, h, col) => { const l = mix(col, horizon, .2); for (let i = 0; i < h; i += one) { const w = Math.max(one, i * .42 - ((i % 6) >= 5 ? 2 : 0) + (K > 1 ? ((hash(x * 7 | 0, i * K) & 3) - 1.5) * one : 0)); px(x - w / 2, top + i, w, one, col); if (w > 1.5 && (i % 6) < 2.5) px(x - w / 2, top + i, one, one, l); } }; /* each tier's upper boughs catch the light */
    const fillUnder = (f, col, rim = true) => { const l = lit(col); for (let x = 0; x < W; x += one) { const y = rd(f(x)); px(x, y, one, H - y, col); if (rim && K > 1) px(x, y, one, one, l); } };
    for (const [type, base, col, h, cap] of r.layers) {
      const ph = rnd() * 400;
      if (type === 'hills') fillUnder(x => base + Math.sin((x + ph) * .02) * h + Math.sin((x + ph * 3) * .046) * h * .4, col);
      else if (type === 'fields' || type === 'flats') { px(0, base, W, H - base, col); px(0, base, W, one, lit(col));
        if (type === 'fields') for (let y = base + 4; y < H; y += 6) { px(0, y, W, one * 2, '#56603c'); for (let x = 0; x < W; x += one * 3) if ((hash(x * K, y) & 7) < 3) px(x, y - one, one, one, '#6a7448'); } }
      else if (type === 'pines') { px(0, base, W, H - base, col); for (let x = -10; x < W + 10; x += 6 + rnd() * 8) { const t = h * (.55 + rnd() * .45); pine(x, base - t, t, col); } }
      else if (type === 'waves') { px(0, base, W, H - base, col); for (let x = 0; x < W; x += 10 + rnd() * 14) { const y = base + rnd() * 20, w = 4 + rnd() * 6; px(x, y, w, one, '#cfe8f4'); px(x + one * 2, y + one, w - one * 3, one, mix(col, '#cfe8f4', .45)); } }
      else if (type === 'rocks') fillUnder(x => base - Math.abs(Math.sin((x + ph) * .05)) * h * (.5 + .5 * Math.sin((x + ph) * .013)), col);
      else if (type === 'cliffs') fillUnder(x => x < 260 ? base - (x % 37 < 4 ? 6 : 0) + (x > 200 ? (x - 200) * 1.2 : 0) : H, col);
      else if (type === 'peaks') { const pts = []; for (let x = -40; x < W + 40; x += 40 + rnd() * 50) pts.push([x, base - h * (.45 + rnd() * .55)]);
        fillUnder(x => { let best = H; for (const [px0, py] of pts) { const y = py + Math.abs(x - px0) * 1.15; if (y < best) best = y; } return Math.min(best, base); }, col);
        if (cap) for (const [px0, py] of pts) for (let i = 0; i < 12; i += one) { const ragged = i > 9 ? ((hash(px0 | 0, i * K) & 3) - 1) * one * 2 : 0; px(px0 - i * 1.15, py + i, i * 2.3 + one + ragged, one, cap); px(px0 - i * 1.15, py + i, one, one, mix(cap, '#ffffff', .5)); } }
      else if (type === 'stalactites') { for (let x = 0; x < W; x += 6 + rnd() * 10) { const t = h * (.3 + rnd() * .7); for (let i = 0; i < t; i += one) { const w = Math.max(one, (t - i) * .24); px(x - (t - i) * .12, i, w, one, col); if (w > one * 2) px(x - (t - i) * .12, i, one, one, lit(col)); } } }
      else if (type === 'deadtrees') { px(0, base + 10, W, H - base, col); for (let x = 10; x < W; x += 40 + rnd() * 50) { const t = h * (.6 + rnd() * .4); px(x, base - t, 3, t + 10, col); px(x, base - t, one, t + 10, lit(col));
        for (let k = 0; k < 4; k++) { const by = base - t + k * t / 5, d = (k % 2 ? 1 : -1), n = 10 + rnd() * 10; for (let i = 0; i < n; i += one) px(x + 1 + d * i, by - i * .6, one * (i < n * .5 ? 3 : 2), one * 2, col); } } }
      else if (type === 'reeds') { px(0, base + h * .4, W, H, col); for (let x = 0; x < W; x += 2 + rnd() * 3) { const top = base + h * .4 - rnd() * h; px(x, top, one * 2, h, col); px(x, top, one, one * 3, lit(col)); } }
      else if (type === 'clouds') { for (let x = -20; x < W; x += 30 + rnd() * 40) { const rw = 20 + rnd() * 30, rh = 6 + rnd() * h * .4; for (let y = -rh; y <= rh; y += one) { const w = rw * Math.sqrt(Math.max(0, 1 - (y / rh) ** 2)); px(x - w, base + y, w * 2, one, y < -rh * .45 ? mix(col, '#ffffff', .35) : y > rh * .5 ? mix(col, horizon, .25) : col); } } }
      else if (type === 'island') { const cx = 250, rw = 70; for (let y = 0; y < h; y += one) { const w = rw * (1 - y / h); px(cx - w, base + y, w * 2, one, y < 4 ? (y < one * 2 ? lit(col) : col) : ((hash(y * K, 3) & 7) < 2 ? '#4a3c30' : '#5a4a3a')); } pine(cx - 30, base - 30, 30, '#3a6a3a'); pine(cx + 20, base - 24, 24, '#3a6a3a'); }
      else if (type === 'ruins') { px(0, base, W, H - base, col); px(0, base, W, one, lit(col)); for (let x = 10; x < W; x += 36 + rnd() * 40) { const t = h * (.3 + rnd() * .7); px(x, base - t, 10, t, col); px(x - 2, base - t, 14, 3, col); px(x - 2, base - t, 14, one, lit(col)); px(x, base - t + 3, one, t - 3, lit(col));
        for (let y = base - t + 6; y < base; y += 4) px(x + ((y / 4 | 0) % 2 ? 2 : 5), y, 5, one, dark(col)); if (rnd() > .5) { px(x + 10, base - t * .7, 26, 4, col); px(x + 10, base - t * .7, 26, one, lit(col)); } } }
      else if (type === 'spires') { px(0, base, W, H - base, col); for (let x = 20; x < W; x += 50 + rnd() * 40) { const t = h * (.5 + rnd() * .5); for (let i = 0; i < t; i += one) { px(x - i * .08, base - t + i, 2 + i * .16, one, col); px(x - i * .08, base - t + i, one, one, lit(col)); } } }
    }
    if (r.posts) for (let x = 6; x < W; x += 22) { px(x, 206, 2, 10, r.posts); px(x, 206, one, 10, lit(r.posts)); px(x - one, 206, 2 + one * 2, one, lit(r.posts)); }
    if (r.windows) for (const [x, y] of r.windows) { px(x, y, 8, 6, '#0c141c'); px(x + 1, y - 2, 6, 2, '#0c141c'); px(x + 2, y + 2, 2, 2, '#e8b44a'); px(x + 5, y + 2, 1, 2, '#e8b44a'); px(x + 2, y + 2, one, one, '#fff0b8'); px(x + 5, y + 2, one, one, '#fff0b8'); }
    if (r.cracks) for (let i = 0; i < 26; i++) { let x = rnd() * W, y = 232 + rnd() * 34; for (let k = 0; k < 8; k++) { px(x, y, 2, one * 2, r.cracks); px(x + one, y, one * 2, one, '#ffd08a'); x += 2; y += (rnd() - .5) * 3; } }
    if (r.crystals) for (let i = 0; i < 14; i++) { const x = rnd() * W, y = 200 + rnd() * 50, col = r.crystals[i % 2]; for (let j = 0; j < 6; j += one) { const w = Math.max(one, 2 - j * .25); px(x + 1 - w / 2, y - 6 + j, w, one, col); } for (let j = 0; j < 3; j += one) px(x - 1.5 + j * .1, y - 3 + j, Math.max(one, 1 + j * .3), one, col); px(x + .5, y - 5, one, one * 3, '#ffffff'); }
    if (r.mist) { const [col, a] = r.mist; for (let i = 0; i < 40; i++) { g.globalAlpha = a * .35; const y = 150 + rnd() * 110, x = rnd() * W - 60, w = 80 + rnd() * 140, hh = 2 + rnd() * 3; px(x + one * 6, y, w - one * 12, hh, col); px(x, y + one, w, hh - one * 2, col); } g.globalAlpha = 1; }
    if (r.snow) for (let i = 0; i < r.snow; i++) { const x = rnd() * W, y = rnd() * H; fp(x, y, '#ffffff', 2); fp(x + one * 2, y + one, '#c8d4e8'); }
    if (r.rain) { g.globalAlpha = .5; for (let i = 0; i < r.rain; i++) { const x = rnd() * W, y = rnd() * H; for (let j = 0; j < 4; j += one) px(x - j * .12, y + j, one, one, '#9aa8c8'); } g.globalAlpha = 1; }
    if (r.dots) { const [n, cols, y0, y1] = r.dots; for (let i = 0; i < n; i++) { const x = rnd() * W, y = y0 + rnd() * (y1 - y0), col = cols[i % cols.length]; fp(x, y, col, 2); if (K > 1) { g.globalAlpha = .35; fp(x - one, y - one, col, 4); g.globalAlpha = 1; } } }
    if (r.detail) r.detail({ px, pine, rnd, W, H, g, K, one, fp, fr, mix, lit, dark, rd, star, disc, calm, hash, horizon });
    if (sky) grain(c, sky, clear, K); DQ.pixelArt?.dusk?.(c);
    const u = c.toDataURL(); if (K > 1) { const A = DQ.pixelArt; A.fineNote({ what: 'fight-bg', key, k: K, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); }
    return u;
  };
  /* painted backdrops: data URLs keyed by recipe and scale, the most recently used dozen kept (a 1920 x 1080 picture is
     a few hundred kB as a PNG; the canvases themselves are dropped once encoded) */
  const cache = new Map(), store = () => cache; /* a Map keeps insertion order: a hit moves to the back, the front goes first */
  const handAt = key => { const V = DQ.pixelArt && DQ.pixelArt.SCENERY; if (!V) return ''; if (V.fights[key]) return 'fight'; const h = /^skill:/.test(key) && byHand(key); return h ? h[3] : ''; }; /* the skill pages' paintings change with the town */
  const cacheKey = (key, k) => { const h = handAt(key); return key + (h ? '#' + h : '@' + k); };
  const urlOf = (key, k = 4) => { const ck = cacheKey(key, k); let u = cache.get(ck); if (u) { cache.delete(ck); cache.set(ck, u); return u; }
    u = paint(key, k); cache.set(ck, u); while (cache.size > 12) cache.delete(cache.keys().next().value); return u; };
  DQ.registerBackdrop = (key, recipe) => { R[key] = recipe; for (const ck of [...cache.keys()]) if (ck.startsWith(key + '@') || ck.startsWith(key + '#')) cache.delete(ck); };
  DQ.backdropKeys = () => Object.keys(R);
  DQ.backdropUrl = urlOf;

  /* which scene (owner, 29 Nov 2026: "remove the two background options too - use the live backgrounds from each
     town/skill etc"): the fought or previewed area on Combat, a skill's own workplace on its page (js/skill_backdrops.js),
     and everywhere else the town you are in, its own top-down scene as it stands now (restorations, boats, crops:
     DQ.sceneUrl, js/pixel_runtime.js). There is no backdrop setting; an old save's choice is dropped. */
  const combatKey = () => {
    const a = DQ.act && DQ.act.kind === 'fight' && DQ.act.area;
    if (a && R[a]) return a;
    const m = DQ.combatFocus && DQ.combatFocus(), area = m && DQ.areaForMonster && DQ.areaForMonster(m.id);
    if (area && R[area.id]) return area.id;
    const t = S().town; return R[t + ':0'] ? t + ':0' : null;
  };
  /* the town at a whole number of its 640 x 360 (one art pixel per design px, owner 5 Dec 2026): 3 up to 1920 x 1080
     design px, more only where the window is wider or taller, drawn at that detail (DQ.sceneUrl's k), anchored at the
     bottom and cropped, never cover. A big town takes a few hundred ms to draw, so a new one is drawn when the page is
     idle and the old picture stays until it is ready (peek: only what is drawn already). */
  const TW = 640, TH = 360;
  const townK = () => { const z = DQ.zoom || 1, need = Math.max(Math.ceil(innerWidth / z / TW - .001), Math.ceil(innerHeight / z / TH - .001)); return Math.max(3, Math.min(5, need)); };
  const townUrl = (t, k, peek) => { try { return DQ.sceneUrl ? DQ.sceneUrl(t, k, peek) : null; } catch (e) { return null; } };
  let townWait = '';
  const townLater = (t, k) => { const ck = t + '@' + k; if (townWait === ck) return; townWait = ck;
    const run = () => { if (townWait !== ck) return; townWait = ''; townUrl(t, k); apply(); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 200 }); else setTimeout(run, 16); };
  /* a live town behind the page (owner, 29 Nov 2026, "do 2-5": moving town backdrops): when the backdrop is the town,
     its picture sits in a fixed layer behind everything with the town's own life on it (js/town_life.js: the hour's
     light, lit windows, chimney smoke, animals, weather and season), under the same dark wash as the still backdrop.
     Under calm and reduced motion nothing moves and the hour's light stays (town_life's own rule). Automated browsers
     keep the still picture unless localStorage['idlewick.backdropLife'] = '1', so scene tests see only their scene. */
  const lifeOK = () => { let flag = null; try { flag = localStorage.getItem('idlewick.backdropLife'); } catch (e) { /* storage blocked */ } return flag === '1' || (!navigator.webdriver && flag !== '0'); };
  let live = null;
  const dropLive = () => { if (!live) return; try { live.mount && live.mount.remove(); } catch (e) { /* already gone */ } live.el.remove(); live = null; document.documentElement.classList.remove('backdrop-live'); };
  const showLive = (town, url) => {
    if (live && live.town === town && live.url === url && live.el.isConnected) return true;
    const A = DQ.pixelArt, meta = A && A.sceneMeta && A.sceneMeta[town]; if (!DQ.townLifeMount || !meta || !document.body) { dropLive(); return false; }
    const was = live; live = null;
    const el = document.createElement('div'); el.id = 'backdrop-live'; el.setAttribute('aria-hidden', 'true');
    const img = new Image(); img.className = 'bd-scene'; img.alt = ''; img.dataset.town = town;
    const lg = (A.logicalOf && A.logicalOf(url)) || [TW, TH], k = Math.max(1, Math.round(townK())); /* shown at the whole scale it was drawn at */
    Object.assign(img.style, { width: lg[0] * k + 'px', height: lg[1] * k + 'px', left: `calc(50% - ${lg[0] * k / 2}px)` });
    const wash = document.createElement('div'); wash.className = 'bd-wash';
    el.append(img, wash); document.body.prepend(el); const me = live = { town, url, el, img };
    /* the old layer stays until the new picture is ready, so a restoration finishing never flashes the page */
    img.onload = () => { if (live !== me) return; me.mount = DQ.townLifeMount(img, { town, meta }); document.documentElement.classList.add('backdrop-live');
      if (was) { try { was.mount && was.mount.remove(); } catch (e) { /* gone */ } was.el.remove(); } };
    img.src = url; return true; };
  DQ.backdropLive = () => live && live.mount ? { town: live.town, layers: live.el.querySelectorAll('canvas.town-life').length, phase: live.el.querySelector('.town-tint')?.dataset.phase || null } : null;
  /* the page's backdrop at a whole number of its 480 x 270 (one art pixel per design pixel): 4 up to 1920 x 1080 design
     px, more only where the window is wider or taller than that, anchored at the bottom and cropped, never cover */
  const kNow = () => { const z = DQ.zoom || 1, need = Math.max(Math.ceil(innerWidth / z / W - .001), Math.ceil(innerHeight / z / H - .001)); return Math.max(4, Math.min(6, need)); };
  let shown = '', waiting = '';
  /* painted when first shown, after the page has drawn (never at load, never per frame); the old picture stays until then */
  const later = (key, k) => { const ck = cacheKey(key, k); if (waiting === ck) return; waiting = ck;
    const run = () => { if (waiting !== ck) return; waiting = ''; urlOf(key, k); apply(); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 120 }); else setTimeout(run, 16); };
  const apply = () => {
    if (!DQ.S || !DQ.S.settings) return; delete S().settings.backdrop;
    const fixed = (UI.view === 'combat' && combatKey()) || DQ.skillBackdropKey?.(UI.view);
    const tk = townK(), isTown = !fixed && !!DQ.sceneUrl, town = isTown && townUrl(S().town, tk, true), key = fixed || (isTown ? 'town:' + S().town : 'hills'), k = kNow();
    const root = document.documentElement; root.classList.add('has-backdrop'); root.dataset.backdrop = key;
    if (isTown && !town) { townLater(S().town, tk); if (!live || live.town !== S().town) dropLive(); return; } /* drawn when idle; the old picture stays meanwhile */
    townWait = '';
    if (town && lifeOK()) showLive(S().town, town); else dropLive();
    let url = town, size = `${TW * tk}px ${TH * tk}px`;
    if (!town) { const c = store(), h = handAt(key), ck = cacheKey(key, k); url = c.get(ck); if (!url) { later(key, k); return; } waiting = '';
      if (h) { const [w, hh] = h === 'fight' ? [960, 540] : [640, 360], z = DQ.zoom || 1, n = Math.max(Math.ceil(innerWidth / z / w - .001), Math.ceil(innerHeight / z / hh - .001)); size = `${w * n}px ${hh * n}px`; } else size = `${W * k}px ${H * k}px`; }
    if (url === shown) return; shown = url;
    root.style.setProperty('--backdrop', `url('${url}')`); root.style.setProperty('--backdrop-size', size); root.dataset.backdropK = town ? 't' + tk : k;
  };
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(apply, 150); });
  DQ.applyBackdrop = apply;
  const render = UI.render; UI.render = fresh => { render(fresh); apply(); };
  for (const ev of ['act', 'travel', 'settings', 'project']) DQ.on && DQ.on(ev, apply);
})();
