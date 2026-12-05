/* Combat scenes (owner, 28 Nov 2026: the fight should look like the approved pixel mockup): every combat area gets a
   layered scene painted in code at 480 x 270 (shown 4x behind the fight stage, anchored at the bottom): a sky with
   stars or sun, two or three silhouette layers with a lit rim, the region's own landmark (windmill, lighthouse, mine
   timbers, volcano, monastery, castle...) and a solid ground band from row G, where the fighters' feet land, with tufts,
   stones and the area's own detail. Everything goes through backdrop.js (DQ.registerBackdrop), so the shared dusk
   grade and the cache still apply. Original art drawn in code; nothing here is an image file. */
(() => {
  const DQ = window.DQ; if (!DQ || !DQ.registerBackdrop) return;
  const G = 238;                                   /* the fighters' ground line (their feet land on rows ~240-250) */

  /* ---------- painters (each gets the backdrop.js toolkit: px, pine, rnd, W, H, and for the fine detail one = 1/K,
     fp (a fine pixel), fr (the fine detail's own rolls, so rnd keeps every layout where it was), mix, lit, hash, disc).
     Every slope, curve and silhouette steps at one fine pixel; lit edges and grain are one fine pixel (owner, 5 Dec 2026:
     one art pixel per design pixel at the 4x the scene is shown at). ---------- */
  const ground = (t, o) => { const { px, rnd, fr, W, H, one, mix } = t, mid = o.mid, dk = o.dark;
    for (let y = G; y < H; y += one) { const k = (y - G) / (H - G); px(0, y, W, one, k < .5 ? mid : dk); }
    for (let y = G + 8; y < G + 18; y += one * 2) { const n = (y - G - 8) / 10, step = one * (n < .33 ? 6 : n < .66 ? 4 : 2); /* the mid dithers into the dark on fine pixels */
      for (let x = ((y * 7) % 2) * one; x < W; x += step) px(x, y, one, one, dk); }
    for (let y = G + 4; y < G + 30; y += one * 3) for (let x = 0; x < W; x += one * 5) if (fr() < .07) px(x, y, one * 2, one, mix(mid, o.top, .45)); /* earth crumbs */
    px(0, G, W, one * 2, o.top); px(0, G + one * 2, W, one * 2, mix(o.top, mid, .5)); px(0, G + 1, W, one, mid);
    for (let x = 0; x < W; x += 2) if (rnd() < .55) for (let j = 0; j < 2; j += one * 2) { const hh = one * (1 + (fr() * 4 | 0)); px(x + j, G - hh, one, hh, o.top); }   /* a ragged lit edge of blades */
    for (let i = 0; i < (o.tufts ?? 60); i++) { const x = rnd() * W, y = G + 2 + rnd() * (H - G - 6), h = 2 + (rnd() * 3 | 0), tf = o.tuft || o.top, t2 = o.tuft2 || mid;
      for (let b = 0; b < 5; b++) { const bh = h * (.55 + fr() * .5), lean = (b - 2) * one * .6; for (let j = 0; j < bh; j += one) px(x + b * one * .5 + lean * j / h, y - j, one, one, j > bh - one * 2 ? mix(tf, '#ffffff', .2) : b % 2 ? t2 : tf); } }
    for (let i = 0; i < (o.stones ?? 18); i++) { const x = rnd() * W, y = G + 4 + rnd() * (H - G - 8), w = 2 + (rnd() * 4 | 0), st = o.stone || o.dark, sl = o.stoneLit || o.top;
      px(x + one, y - one, w - one * 2, one, st); px(x, y, w, 2 - one, st); px(x + one, y + 2 - one, w - one * 2, one, mix(st, '#000000', .35)); px(x + one, y, w - one * 3, one, sl); px(x + one, y + one, one * 2, one, mix(sl, st, .5)); } };
  const pineRow = (t, base, h, col, rim, step = 9) => { const { px, rnd, W, one, hash } = t;
    for (let x = -8; x < W + 8; x += step * (.6 + rnd() * .8)) { const th = h * (.6 + rnd() * .4), top = base - th, seed = x * 13 | 0;
      for (let i = 0; i < th; i += one) { const tier = i % 6, rag = ((hash(seed, i * 64 | 0) & 3) - 1.5) * one, w = Math.max(one, i * .42 - (tier >= 5 ? 2 : 0) + rag);
        px(x - w / 2, top + i, w, one, col); if (rim && w > 3 && tier < 4.5) { px(x - w / 2 + one, top + i, Math.max(one, w * .3 - tier * .15), one, rim); px(x - w / 2, top + i, one, one, rim); } }
      px(x - 1, base, 2, 3, col); } px(0, base, W, 4, col); };
  const roundTree = (t, x, base, r, dark, mid, lit, trunk) => { const { px, one, hash, mix } = t;
    px(x - 1, base - r, 3, r + 1, trunk); px(x - 1, base - r, one * 2, r + 1, mid); px(x + 2 - one, base - r, one, r + 1, mix(trunk, '#000000', .3));
    const cy = base - r * 1.6; for (let y = -r; y <= r; y += one) for (let i = -r; i <= r; i += one) { const d2 = i * i + y * y; if (d2 > r * r) continue;
      const s = (i + y) / r + (((hash(i * 64 + x | 0, y * 64 | 0) & 15) - 7.5) / 40), edge = d2 > (r - one * 2) ** 2 && (hash(i * 64 | 0, y * 64 + 5 | 0) & 3) === 0; /* leaf clusters breaking the edge */
      if (edge) continue; px(x + i, cy + y, one, one, s < -.6 ? lit : s < .3 ? mid : dark); } };
  const hills = (t, base, amp, col, rim, ph = 0) => { const { px, W, H, one, mix } = t, r2 = rim && mix(rim, col, .5);
    for (let x = 0; x < W; x += one) { const y = Math.round((base + Math.sin((x + ph) * .018) * amp + Math.sin((x + ph * 2) * .05) * amp * .35) / one) * one; px(x, y, one, H - y, col); if (rim) { px(x, y, one, one, rim); px(x, y + one, one, one, r2); } } };
  const peaks = (t, base, h, col, cap, rim) => { const { px, rnd, W, one, hash, mix } = t; const pts = []; for (let x = -40; x < W + 40; x += 46 + rnd() * 50) pts.push([x, base - h * (.5 + rnd() * .5)]);
    for (let x = 0; x < W; x += one) { let y = base, lean = 0; for (const [p0, py] of pts) { const yy = py + Math.abs(x - p0) * 1.1; if (yy < y) { y = yy; lean = x < p0 ? -1 : 1; } } y = Math.round(y / one) * one;
      px(x, y, one, base - y + 40, col); if (lean < 0 && rim) px(x, y + one, one, Math.min(10, base - y) * .5, mix(col, rim, .35)); /* the sunlit left faces */ if (rim) px(x, y, one, one, rim); }
    if (cap) for (const [p0, py] of pts) for (let i = 0; i < 10; i += one) { const rag = i > 6 ? ((hash(p0 | 0, i * 64 | 0) & 3) - 1) * one * 2 : 0; px(p0 - i * 1.1, py + i, i * 2.2 + one + rag, one, cap); px(p0 - i * 1.1, py + i, one, one, mix(cap, '#ffffff', .6)); } };
  const stars = (t, n, y1 = 150) => { const { rnd, W, star } = t; for (let i = 0; i < n; i++) { const b = rnd(), x = rnd() * W, y = rnd() * y1; star(x, y, b > .92 ? '#fff4d0' : b > .6 ? '#b8c4e0' : '#6a7898', b > .97); } };
  const moon = (t, x, y, r, col = '#f0e6c0', shade = '#c8bc98') => { const { disc, hash, mix, calm } = t; calm(x, y, r + 1);
    disc(x, y, r + .5, (i, j) => { const d = Math.hypot(i, j), cr = (hash((i + 40) * 4 | 0, (j + 40) * 4 | 0) & 63) < 3 || Math.hypot(i + r * .3, j + r * .2) < r * .22;
      return (i + j) > r * .5 ? (d > r - .6 ? mix(shade, '#000000', .2) : shade) : cr ? mix(col, shade, .6) : d > r - .4 && i + j < 0 ? mix(col, '#ffffff', .4) : col; }); };
  const glow = (t, x, y, r, col, a = .18) => { const g = t.g; if (!g) return; g.save(); g.globalAlpha = Math.min(a, a * 4 / Math.max(1, r / 3)); for (let k = r; k > 0; k -= 3) { g.fillStyle = col; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); } g.restore(); };
  const fence = (t, y, col, lit) => { const { px, W, one, mix } = t, dk = mix(col, '#000000', .35);
    for (let x = 4; x < W; x += 18) { px(x, y - 12, 2, 13, col); px(x, y - 12, one, 13, lit); px(x + 2 - one, y - 12, one, 13, dk); px(x, y - 12 - one, 2, one, lit); px(x + one, y - 8, one, one * 2, dk); }
    for (const ry of [y - 9, y - 5]) { px(0, ry, W, 1, col); px(0, ry, W, one, lit); px(0, ry + 1 - one, W, one, dk); } };
  const rock = (t, x, base, w, h, dark, mid, lit) => { const { px, one, hash } = t; for (let j = 0; j < h; j += one) { const ww = w * (1 - Math.pow(1 - (j + one) / h, 2) * .55);
    px(x - ww / 2, base - h + j, ww, one, j < 2 ? lit : mid); px(x - ww / 2, base - h + j, one * 2, one, j < 4 ? lit : mid); px(x + ww / 2 - 2, base - h + j, 2, one, dark);
    if (j > 3 && (hash(x * 9 | 0, j * 64 | 0) & 7) === 0) px(x - ww / 4 + ((hash(j * 64 | 0, 7) & 15) - 8) * one, base - h + j, one * 3, one, dark); } };

  /* landmarks, drawn on the fine grid: planks, courses, glazing, grain */
  const windmill = (t, x, base) => { const { px, one, mix } = t, w = '#3a2e2a', l = '#5a4a3e', dk = '#241c1a';
    for (let j = 0; j < 44; j += one) { const ww = 10 + j * .25; px(x - ww / 2, base - 44 + j, ww, one, (j % 6) < one ? l : w); px(x - ww / 2, base - 44 + j, one, one, l); px(x + ww / 2 - one * 2, base - 44 + j, one * 2, one, dk); }
    px(x - 3, base - 52, 6, 8, w); px(x - 3, base - 52, 6, one, l); px(x - 3, base - 52, one, 8, l); for (let i = 0; i < 4; i += one) px(x - 4 + i * .5, base - 56 + i, 8 - i, one, i < 1 ? l : w); /* the cap */
    const cx = x, cy = base - 46; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      for (let i = 3; i < 26; i += one) { px(cx + ca * i, cy + sa * i, one * 2, one * 2, '#2a2220'); /* the stock */
        if (i > 8) { const lat = (i % 3) < one; for (let s = 0; s < 3.2; s += one) { const on = lat || s < one || s > 3.2 - one * 2; if (on) px(cx + ca * i + nx * s, cy + sa * i + ny * s, one, one, (i % 5) < one ? l : '#2a2220'); } } } } /* the sail's lattice */
    px(cx - one, cy - one, one * 3, one * 3, l);
    px(x - 2, base - 10, 4, 10, '#18120e'); px(x - 2, base - 10, 4, one, l); px(x - 1, base - 30, 3, 3, '#f0c060'); px(x - 1, base - 30, one, one, '#fff0c0'); px(x + .5 - one / 2, base - 30, one, 3, w); px(x - 1, base - 28.5, 3, one, w); };
  const lighthouse = (t, x, base) => { const { px, one, mix } = t;
    for (let j = 0; j < 70; j += one) { const ww = 14 - j * .08, band = (j / 10 | 0) % 2, c = band ? '#d8d0c4' : '#a83a32'; px(x - ww / 2, base - j, ww, one, c); px(x - ww / 2, base - j, one, one, mix(c, '#ffffff', .3)); px(x + ww / 2 - 3, base - j, 3, one, '#4a3a3a'); if ((j % 10) < one) px(x - ww / 2, base - j, ww, one, mix(c, '#000000', .25)); }
    for (const wy of [24, 46]) { px(x - 1, base - wy, 2, 3, '#2a2a30'); px(x - 1, base - wy, one, one, '#ffe08a'); }
    px(x - 6, base - 80, 12, 10, '#2a2a30'); px(x - 4, base - 78, 8, 6, '#ffe08a'); for (const bx of [-1.5, 1.5]) px(x + bx, base - 78, one, 6, '#8a7a4a'); px(x - 3.5, base - 77.5, one * 2, one * 6, '#fff8d8');
    px(x - 7, base - 82, 14, 2, '#1a1a20'); for (let i = 0; i < 3; i += one) px(x - 5 + i * 1.2, base - 85 + i, 10 - i * 2.4, one, '#1a1a20'); px(x - 8, base - 70, 16, one * 2, '#1a1a20'); for (let k = -7; k <= 7; k += 1.5) px(x + k, base - 72, one, 2, '#1a1a20'); /* roof and gallery rail */
    glow(t, x, base - 75, 26, '#ffe08a', .12);
    const g = t.g; if (g) { g.save(); g.globalAlpha = .14; g.fillStyle = '#fff0b0'; g.beginPath(); g.moveTo(x, base - 75); g.lineTo(x - 220, base - 110); g.lineTo(x - 220, base - 60); g.fill(); g.restore(); } };
  const timbers = (t, x, base, h = 70) => { const { px, one, hash } = t; const post = px0 => { px(px0, base - h, 6, h, '#4a3424'); px(px0, base - h, 2, h, '#6a4c34'); px(px0, base - h, one, h, '#7a5c40'); px(px0 + 6 - one, base - h, one, h, '#2a1c12');
      for (let j = 4; j < h; j += 5) if (hash(px0 | 0, j) & 1) px(px0 + 2 + (hash(j, px0 | 0) & 3) * one, base - h + j, one, one * 6, '#3a2818'); };
    post(x); post(x + 40); px(x - 4, base - h - 6, 54, 7, '#5a4030'); px(x - 4, base - h - 6, 54, 2, '#7a5a40'); px(x - 4, base - h - 6, 54, one, '#8a6a4a'); px(x - 4, base - h + 1 - one, 54, one, '#2a1c12');
    for (let i = 0; i < 54; i += 7) px(x - 4 + i, base - h - 4, one * 3, one, '#4a3424');
    px(x + 22, base - h + 2, one * 2, 10, '#2a2a2a'); px(x + 19, base - h + 12, 7, 5, '#3a2a1a'); px(x + 20, base - h + 13, 5, 3, '#ffc860'); px(x + 20, base - h + 13, one * 2, one * 2, '#fff2c0'); px(x + 22.5 - one / 2, base - h + 13, one, 3, '#3a2a1a'); glow(t, x + 23, base - h + 15, 18, '#ffb040', .16); };
  const rails = (t, y) => { const { px, W, one } = t; for (let x = 0; x < W; x += 8) { px(x, y, 5, 2, '#3a2a1e'); px(x, y, 5, one, '#5a4030'); px(x + one, y + one, one * 2, one, '#2a1c14'); }
    for (const ry of [y - 1, y + 3]) { px(0, ry, W, one * 2, '#8a8a94'); px(0, ry, W, one, '#c8c8d4'); px(0, ry + 1, W, one, '#4a4a54'); } };
  const crystals = (t, n, cols) => { const { px, rnd, W, one, mix } = t; for (let i = 0; i < n; i++) { const x = rnd() * W, y = G - 2 + rnd() * 4, h = 5 + rnd() * 9, c = cols[i % cols.length];
    for (let j = 0; j < h; j += one) { const ww = Math.max(one, (h - j) / 3); px(x - ww / 2, y - j, ww, one, j > h - 3 ? '#ffffff' : c); px(x - ww / 2, y - j, Math.max(one, ww * .4), one, mix(c, '#ffffff', .45)); px(x + ww / 2 - one, y - j, one, one, mix(c, '#000000', .3)); }
    glow(t, x, y - h / 2, 8, c, .1); } };
  const volcano = (t, x, base) => { const { px, one, hash } = t; for (let j = 0; j < 110; j += one) { const ww = 30 + j * 2.4, rag = ((hash(j * 64 | 0, 3) & 3) - 1.5) * one;
      px(x - ww / 2 + rag, base - 110 + j, ww - rag * 2, one, '#2a1410'); px(x - ww / 2 + rag, base - 110 + j, one * 2, one, '#4a2418'); if ((hash(j * 64 | 0, 9) & 7) === 0) px(x - ww / 4 + (hash(j * 64 | 0, 2) & 31) * one, base - 110 + j, one * 4, one, '#3a1c14'); }
    px(x - 16, base - 112, 32, 4, '#ff6a2a'); px(x - 16, base - 112, 32, one, '#ffd08a'); glow(t, x, base - 115, 40, '#ff7a3a', .18);
    for (let i = 0; i < 40; i += one * 2) { const lx = x - 4 + Math.sin(i * .5) * 6, ly = base - 108 + i * 2.5; px(lx, ly, 3, 3, (i % 3) < 1 ? '#ffb04a' : '#ff5a1a'); px(lx + one, ly, one, 3, '#ffd890'); } };
  const monastery = (t, x, base) => { const { px, one, mix } = t, w = '#c8ccd8', d = '#8a90a8', roof = '#7a4a3a';
    const wall = (x0, y0, ww, hh) => { px(x0, y0, ww, hh, w); for (let y = y0 + 3; y < y0 + hh; y += 3) { px(x0, y, ww, one, mix(w, d, .5)); for (let xx = x0 + ((y / 3 | 0) % 2 ? 2 : 4); xx < x0 + ww; xx += 5) px(xx, y - 3 + one, one, 3 - one, mix(w, d, .4)); } px(x0, y0, one, hh, mix(w, '#ffffff', .4)); };
    wall(x - 30, base - 30, 50, 30); px(x + 20, base - 30, 10, 30, d); px(x + 20, base - 30, one, 30, mix(d, '#000000', .2));
    px(x - 34, base - 34, 68, 5, roof); for (let i = 0; i < 68; i += 2) px(x - 34 + i, base - 34 + one, one, 4, mix(roof, '#000000', .3)); px(x - 34, base - 34, 68, one, mix(roof, '#ffffff', .25));
    wall(x - 8, base - 62, 12, 32); px(x + 4, base - 62, 4, 32, d);
    for (let j = 0; j < 12; j += one) { px(x - 10 + j, base - 74 + j, 20 - j, one, roof); px(x - 10 + j, base - 74 + j, one, one, mix(roof, '#ffffff', .3)); }
    for (let j = 0; j < 12; j += 2) px(x - 9 + j, base - 74 + j + one, 18 - j, one, mix(roof, '#000000', .25));
    for (const [wx, wy, wh] of [[-2, 52, 6], [-22, 20, 6], [10, 20, 6]]) { px(x + wx, base - wy, 4, wh, '#ffe08a'); px(x + wx + 2 - one / 2, base - wy, one, wh, '#8a6a3a'); px(x + wx, base - wy + 2, 4, one, '#8a6a3a'); px(x + wx + one, base - wy - one, 2, one, '#ffe08a'); } };
  const castle = (t, x, base, col, lit) => { const { px, one, mix } = t, dk = mix(col, '#000000', .3), course = mix(col, lit, .3);
    const stonesOn = (x0, y0, w, h) => { for (let y = y0 + 4; y < y0 + h; y += 4) { px(x0, y, w, one, dk); for (let xx = x0 + ((y / 4 | 0) % 2 ? 1 : 4); xx < x0 + w; xx += 6) px(xx, y - 4 + one, one, 4 - one, dk); px(x0 + one, y + one, w - one * 2, one, course); } };
    const tower = (cx, h, w) => { px(cx - w / 2, base - h, w, h, col); stonesOn(cx - w / 2, base - h, w, h); px(cx - w / 2, base - h, one, h, lit); px(cx + w / 2 - one, base - h, one, h, dk);
      for (let k = 0; k < w; k += 4) { px(cx - w / 2 + k, base - h - 4, 2, 4, col); px(cx - w / 2 + k, base - h - 4, one, 4, lit); }
      px(cx - 1, base - h + 10, 2, 4, '#c08af8'); px(cx - 1 + one, base - h + 10 - one, 2 - one * 2, one, '#c08af8'); px(cx - 1, base - h + 10, one, one, '#f0d8ff'); };
    tower(x - 50, 70, 16); tower(x + 50, 64, 16); tower(x, 110, 22); px(x - 50, base - 46, 100, 46, col); stonesOn(x - 42, base - 46, 84, 46);
    for (let k = -50; k < 50; k += 6) { px(x + k, base - 50, 3, 4, col); px(x + k, base - 50, one, 4, lit); }
    for (const wx of [-30, -10, 10, 30]) { px(x + wx, base - 34, 3, 5, '#a070e0'); px(x + wx + one, base - 34 - one, 3 - one * 2, one, '#a070e0'); px(x + wx, base - 34, one, one, '#e0c8ff'); }
    px(x - 6, base - 16, 12, 16, '#0e0a16'); for (let i = 0; i < 3; i += one) px(x - 6 + i * 1.6, base - 16 - i, 12 - i * 3.2, one, '#0e0a16'); for (let k = -5; k < 6; k += 2) px(x + k, base - 16, one, 16, '#2a2238'); }; /* the gate and its portcullis */
  const graves = (t, n, col, lit) => { const { px, rnd, W, one, mix } = t, dk = mix(col, '#000000', .35); for (let i = 0; i < n; i++) { const x = 20 + rnd() * (W - 40), y = G + 3 + rnd() * 18, h = 7 + (rnd() * 4 | 0); if (Math.abs(x - 240) < 70 && y < G + 12) continue;
    if (rnd() > .4) { px(x, y - h, 6, h, col); px(x + one, y - h - 1, 4, 1, col); px(x + one * 2, y - h - 1 - one, 4 - one * 4, one, col); px(x, y - h, one, h, lit); px(x + one, y - h - 1, one, one, lit); px(x + 6 - one, y - h, one, h, dk); px(x + 1.5, y - h + 2, 3, one, dk); px(x + 2, y - h + 3.5, 2, one, dk); px(x - one * 2, y, 6 + one * 4, one, mix(col, '#000000', .5)); }
    else { px(x + 2, y - h - 2, 2, h + 2, col); px(x, y - h + 1, 6, 2, col); px(x + 2, y - h - 2, one, h + 2, lit); px(x, y - h + 1, 6, one, lit); px(x + 4 - one, y - h - 2, one, h + 2, dk); } } };
  const stones = (t, xs, base, col, lit) => { const { px, one, mix, hash } = t; for (const [x, h] of xs) { px(x, base - h, 8, h, col); px(x + 1, base - h - 1, 6, 1, col); px(x + 2, base - h - 1 - one, 4, one, col); px(x, base - h, 2, h, lit); px(x, base - h, one, h, mix(lit, '#ffffff', .2)); px(x + 8 - one, base - h, one, h, mix(col, '#000000', .3));
    for (let j = 0; j < h; j += one) if ((hash(x * 8, j * 64 | 0) & 15) < 2) px(x + 2 + (hash(j * 64 | 0, x) & 15) * one, base - h + j, one * 2, one, mix(col, '#000000', .25)); px(x + 1, base - h + h * .6, 3, one * 3, '#4a6a4a'); } };
  const deadTree = (t, x, base, h, col) => { const { px, one, mix } = t, l = mix(col, '#8aa08a', .18); px(x, base - h, 3, h, col); px(x, base - h, one, h, l); for (let j = 3; j < h; j += 7) px(x + one * 2, base - h + j, one, 3, mix(col, '#000000', .4));
    const br = (bx, by, dx, n) => { for (let i = 0; i < n; i += one) { px(bx + dx * i, by - i * .7, one * (i < n * .6 ? 6 : 3), one * (i < n * .6 ? 4 : 2), col); if (i > n - 2) px(bx + dx * i + dx * one * 2, by - i * .7 - one * 3, one, one * 3, col); } };
    br(x, base - h * .7, -1, 12); br(x + 2, base - h * .55, 1, 14); br(x, base - h * .4, -1, 9); br(x + 2, base - h * .85, 1, 8);
    for (let i = 0; i < 6; i++) { const mx = x - 8 + i * 4, my = base - h * .7 + (i % 2) * 3, mh = 5 + (i % 3) * 2; for (let j = 0; j < mh; j += one) px(mx + Math.sin(j * 1.7 + i) * one, my + j, one, one, j > mh - 1 ? '#5a7a4a' : '#4a6a3a'); } }; /* hanging moss */
  const willow = (t, x, base, col, leaf) => { const { px, one, mix, hash } = t, ll = mix(leaf, '#9ab8a8', .1); px(x - 1, base - 40, 4, 40, col); px(x - 1, base - 40, one, 40, mix(col, '#ffffff', .08));
    for (let i = -22; i <= 22; i += one * 2) { const top = base - 52 + Math.abs(i) * .4, len = 30 + ((i * 7) % 9 + 9) % 9 + ((hash(i * 64 | 0, 1) & 7) - 3) * .6 - Math.max(0, Math.abs(i) - 12) * .9; for (let j = 0; j < len; j += one) px(x + i + Math.sin(j * .12 + i * 3) * one, top + j, one * 2, one, j < 2 && (hash(i * 64 | 0, 3) & 1) ? ll : leaf); } /* a drape that rounds off at the sides */
    for (let i = -18; i <= 18; i += one) px(x + i, base - 56 + Math.abs(i) * .3, one, 6, leaf); };
  const reeds = (t, n, col, tip) => { const { px, rnd, W, one, fr } = t; for (let i = 0; i < n; i++) { const x = rnd() * W; if (Math.abs(x - 240) < 60) continue; const h = 8 + rnd() * 14, bend = (fr() - .5) * 2;
    for (let j = 0; j < h; j += one) px(x + bend * (1 - j / h) ** 2, G + 4 - h + j, one * 2, one, col); if (rnd() > .5) { px(x + bend - one / 2, G + 4 - h, one * 3, 3, tip); px(x + bend, G + 4 - h - one * 2, one, one * 2, col); } } };
  const puddles = (t, n, col, lit) => { const { px, rnd, W, one, mix } = t; for (let i = 0; i < n; i++) { const x = rnd() * W, y = G + 6 + rnd() * 20, w = 10 + rnd() * 26;
    px(x + one * 2, y - one, w - one * 4, one, mix(col, '#000000', .3)); px(x, y, w, 2, col); px(x + one * 2, y + 2, w - one * 4, one, col); px(x + 3, y, w / 3, one, lit); px(x + 3 + w / 3 + 2, y + one * 2, w / 6, one, mix(lit, col, .5)); } };
  const lavaCracks = (t, n) => { const { px, rnd, W, one } = t; for (let i = 0; i < n; i++) { let x = rnd() * W, y = G + 4 + rnd() * 26; for (let k = 0; k < 10; k++) { const ny = y + (rnd() - .5) * 2.4;
    for (let s = 0; s < 2; s += one) px(x + s, y + (ny - y) * s / 2, one, one * 3, k % 3 ? '#ff6a1a' : '#ffc04a'); px(x, y + one, 2, one, '#ffe0a0'); x += 2; y = ny; } } };
  const clouds = (t, base, n, col, lit) => { const { px, rnd, W, one, mix } = t, sh = mix(col, '#40465a', .25); for (let i = 0; i < n; i++) { const x = rnd() * W, rw = 18 + rnd() * 30, rh = 5 + rnd() * 7;
    for (let y = -rh; y <= rh; y += one) { const w = rw * Math.sqrt(Math.max(0, 1 - (y / rh) ** 2)), bump = Math.sin((y + x) * 1.3) * one * 2; px(x - w + bump, base + y, w * 2 - bump, one, y < -rh * .4 ? lit : y > rh * .55 ? sh : col); } } };
  const mushrooms = (t, n) => { const { px, rnd, W, one, mix } = t; for (let i = 0; i < n; i++) { const x = rnd() * W, y = G + 3 + rnd() * 16; if (Math.abs(x - 240) < 50) continue; const cap = i % 2 ? '#d84a3a' : '#c8a060';
    px(x + 1, y - 3, 2, 3, '#e8dcc8'); px(x + 2.5, y - 3, one * 2, 3, '#b8ac98'); px(x - 1, y - 5, 6, 2, cap); px(x, y - 6, 4, 1, cap); px(x + one, y - 6 - one, 4 - one * 2, one, cap); px(x - 1, y - 3 - one, 6, one, mix(cap, '#000000', .35));
    px(x, y - 5, 1, 1, '#fff'); px(x + 2.5, y - 6, one * 2, one * 2, '#fff'); px(x + 4, y - 4.5, one * 2, one * 2, '#fff'); px(x, y - 6, one * 2, one, mix(cap, '#ffffff', .4)); } };
  const fireflies = (t, n, col) => { const { rnd, W, fp, one } = t; for (let i = 0; i < n; i++) { const x = rnd() * W, y = 150 + rnd() * 90; fp(x, y, col, 2); fp(x + one * .5, y + one * .5, '#ffffff'); glow(t, x, y, 3, col, .2); } };
  const wheat = (t, base, col, lit) => { const { px, W, one, mix, hash } = t, dk = mix(col, '#3a2a10', .4);
    for (let x = 0; x < W; x += 2) for (let s = 0; s < 2; s += one * 2) { const h = 10 + ((x * 7) % 5) + ((hash(x * 4 + s * 4 | 0, 5) & 3) - 1.5) * .5, lean = ((hash(x * 4 + s * 4 | 0, 9) & 3) - 1.5) * one, sx = x + s;
      px(sx, base - h + 3, one, h - 3, s ? dk : col); for (let e = 0; e < 3; e += one * 2) { px(sx + lean - one, base - h + e, one, one * 2, lit); px(sx + lean + one, base - h + e + one, one, one * 2, s ? col : lit); } px(sx + lean, base - h - one * 2, one, one * 3, lit); } /* ears of grain */
    px(0, base, W, 3, col); px(0, base, W, one, lit); for (let x = 0; x < W; x += one * 3) if ((hash(x * 4 | 0, 77) & 7) === 0) px(x, base + one, one, one * 2, dk); };

  /* ---------- the sixteen scenes (area keys as in backdrop.js: <town>:0 and <town>:1) ---------- */
  const S = {
    'willowbrook:0': { sky: ['#1c2244', '#5a3c5a', '#d0785a'], sun: [380, 182, '#ffcf7a'], layers: [], detail: t => { stars(t, 40, 80);
      hills(t, 182, 8, '#3a4a3a', '#5a6a4a', 10); hills(t, 202, 10, '#2c3c2c', '#4a5c3a', 140);
      for (const [x, r] of [[40, 12], [96, 9], [330, 11], [418, 13], [460, 8]]) roundTree(t, x, 214, r, '#1e2e1e', '#2e4a2a', '#4a6a3a', '#2a1e18');
      fence(t, 232, '#3a2c20', '#6a5440'); ground(t, { top: '#7a9a4a', mid: '#4a6a32', dark: '#2a3e20', tuft: '#8aaa52', stone: '#3a3a30', stoneLit: '#7a7a6a' });
      const { px, one, hash } = t; for (let x = 150; x < 330; x += one) { const y = G + 8 + Math.sin(x * .03) * 2; px(x, y, one, 6, '#6a5238'); px(x, y, one, one, '#8a7050'); px(x, y + 6 - one, one, one, '#4a3a28'); if ((hash(x * 4 | 0, 21) & 15) === 0) px(x, y + 2 + (hash(x * 4 | 0, 3) & 3), one * 2, one, '#4a3a28'); } mushrooms(t, 4); } }, /* a worn path */
    'willowbrook:1': { sky: ['#060a14', '#0e1828', '#1a2a30'], layers: [], detail: t => { stars(t, 140); moon(t, 400, 40, 9);
      pineRow(t, 200, 110, '#16242e', '#1e3040', 8); pineRow(t, 222, 90, '#101c24', '#18283a', 10); pineRow(t, 236, 60, '#0a1218', '#142028', 12);
      ground(t, { top: '#3a5a3a', mid: '#22362a', dark: '#121e18', tuft: '#4a6a42', stone: '#1a2420', stoneLit: '#4a5a50' }); mushrooms(t, 6); fireflies(t, 18, '#d8f08a'); } },
    'mossbarrow:0': { sky: ['#2a2a3a', '#6a5a5a', '#c8946a'], layers: [], detail: t => { stars(t, 20, 60);
      hills(t, 188, 6, '#4a4a3a', '#6a6a52', 40); windmill(t, 380, 196); wheat(t, 224, '#b8963a', '#e8c860');
      ground(t, { top: '#8a6a3e', mid: '#5a4428', dark: '#33261a', tuft: '#c8a04a', stone: '#3a2e22', stoneLit: '#8a7a5a' });
      const { px, one } = t; px(86, 200, 2, 30, '#4a3624'); px(86, 200, one, 30, '#6a5034'); px(78, 206, 18, 2, '#4a3624'); px(78, 206, 18, one, '#6a5034'); for (const e of [77, 95]) for (let j = 0; j < 3; j += one) px(e + (e < 90 ? -j * .3 : j * .3), 206 + j, one, one, '#c8a060'); /* a scarecrow: straw at the cuffs */
      px(82, 196, 10, 6, '#c8a060'); for (let i = 0; i < 10; i += one * 2) px(82 + i, 201 + (i % 3) * one, one, one * 3, '#a8803a'); px(84, 198, one * 2, one * 2, '#2a1e14'); px(88, 198, one * 2, one * 2, '#2a1e14'); px(84, 194, 6, 3, '#5a4030'); px(82, 196.5 - one, 10, one, '#5a4030'); px(84, 194, 6, one, '#7a5a40'); } },
    'mossbarrow:1': { sky: ['#0a1414', '#14262a', '#24383a'], layers: [], detail: t => { stars(t, 50, 90); moon(t, 80, 50, 8, '#e0e8d8', '#b0b8a8');
      hills(t, 190, 12, '#1e2e2c', '#2e4440', 0); for (const x of [60, 150, 380]) { const { px, one } = t; for (let j = 0; j < 22; j += one) { px(x - 24 + j * .9, 208 - j * .8, 48 - j * 1.8, one, j > 18 ? '#4a6460' : '#2a403e'); px(x - 24 + j * .9, 208 - j * .8, one, one, '#3e5856'); } } /* the barrows */
      stones(t, [[120, 22], [134, 28], [150, 20], [330, 24], [346, 18]], 224, '#4a5450', '#7a8a84'); for (const x of [30, 250, 440]) deadTree(t, x, 230, 60, '#141e1c');
      ground(t, { top: '#4a6a4a', mid: '#2a3e34', dark: '#16221e', tuft: '#5a7a52', stone: '#2a3430', stoneLit: '#6a7a72' });
      const g = t.g; if (g) { g.save(); g.globalAlpha = .12; g.fillStyle = '#a8c8c0'; for (let i = 0; i < 6; i++) g.fillRect(0, 200 + i * 7, 480, 3); g.restore(); } } },
    'saltmere:0': { sky: ['#1a2a4a', '#4a6a8a', '#e8a070'], sun: [120, 168, '#ffd890'], layers: [], detail: t => { const { px, rnd, W } = t; stars(t, 10, 50);
      for (let y = 172; y < 214; y++) px(0, y, W, 1, y < 180 ? '#4a7a9a' : y < 196 ? '#2e5a7a' : '#22465e'); const { one, fr } = t; for (let i = 0; i < 60; i++) { const x = rnd() * W, y = 174 + rnd() * 38, w = 3 + rnd() * 6; px(x, y, w, one, '#a8d0e0'); px(x + one * 2, y + one, w - one * 4, one, '#6a98b8'); }
      for (let x = 100; x < 140; x += one) if (fr() < .55) px(x, 174 + (x % 3) + fr() * 6, one * (1 + (fr() * 3 | 0)), one, '#ffe0a0'); /* the sun on the water */ rock(t, 40, 222, 40, 22, '#2a2a34', '#4a4a56', '#7a7a88'); rock(t, 440, 224, 50, 26, '#2a2a34', '#4a4a56', '#7a7a88');
      ground(t, { top: '#e8d0a0', mid: '#c8a870', dark: '#8a6a48', tuft: '#d8c090', tufts: 10, stone: '#f0e8d8', stoneLit: '#ffffff', stones: 14 }); px(0, 214, W, 3, '#d8f0f0'); for (let x = 0; x < W; x += one) { const f = Math.sin(x * .21) + Math.sin(x * .057); px(x, 214 - one + (f > .6 ? 0 : one), one, one, '#ffffff'); if (f < -1) px(x, 216, one, one, '#a8c8d0'); } /* the foam's lace */
      px(0, 217, W, 21, '#c8b080'); for (let y = 218; y < 238; y += one * 3) for (let x = (y * 4 % 3) * one; x < W; x += one * 7) if (fr() < .3) px(x, y, one * 2, one, fr() < .5 ? '#d8c494' : '#a8905e'); } }, /* wet sand */
    'saltmere:1': { sky: ['#04080e', '#0a1424', '#16243a'], layers: [], detail: t => { const { px, rnd, W } = t; stars(t, 160); moon(t, 70, 36, 8);
      for (let y = 190; y < 230; y++) px(0, y, W, 1, y < 200 ? '#122a40' : '#0c1e30'); const { one, hash } = t; for (let i = 0; i < 50; i++) { const x = rnd() * W, y = 192 + rnd() * 36, w = 3 + rnd() * 5; px(x, y, w, one, '#4a7a9a'); px(x + one, y + one, w - one * 2, one, '#24486a'); }
      for (let x = 300; x < 480; x += one) { const y = 150 + Math.max(0, (x - 300) * -.1) + (x % 9 < 2 ? 2 : 0), top = y + (x - 300) * .2; px(x, top, one, 240 - y, '#161c26'); px(x, top, one, one, '#2a3444'); if (x % 9 < 2) px(x, top + one, one, 4, '#1e2634'); for (let y = top + 5; y < 238; y += 6) if (hash(x * 4 | 0, y | 0) & 3) px(x, y + Math.sin(x * .09 + y) * 1.5, one, one, '#222a38'); } lighthouse(t, 400, 182); /* the headland */
      ground(t, { top: '#5a5a66', mid: '#33333e', dark: '#1a1a22', tuft: '#4a6a5a', tufts: 20, stone: '#24242c', stoneLit: '#6a6a78', stones: 30 }); } },
    'ironpeak:0': { sky: ['#0a0808', '#140f0c', '#1c1612'], layers: [], detail: t => { const { px, rnd, W } = t;
      const { one } = t; for (let x = 0; x < W; x += 5 + rnd() * 8) { const h = 14 + rnd() * 46; for (let i = 0; i < h; i += one) { const w = Math.max(one, (h - i) * .22); px(x - (h - i) * .1, i, w, one, '#2a221c'); if (w > one * 3) px(x - (h - i) * .1, i, one, one, '#3a3028'); } if (h > 30) px(x - one, h + one, one, one * 2, '#4a5a6a'); } /* stalactites and a drip */
      hills(t, 200, 14, '#241c16', '#3a2e24', 20); timbers(t, 90, 236); timbers(t, 330, 236, 64); crystals(t, 12, ['#7ad0e8', '#b08af0']);
      ground(t, { top: '#6a5a4a', mid: '#3e3228', dark: '#201812', tuft: '#5a4a3c', tufts: 8, stone: '#2a221a', stoneLit: '#8a7a68', stones: 40 }); rails(t, G + 14); } },
    'ironpeak:1': { sky: ['#2a3a5a', '#5a7aa0', '#a8c0d8'], layers: [], detail: t => { stars(t, 30, 60);
      peaks(t, 190, 120, '#6a7e98', '#f2f6fa', '#8aa0b8'); peaks(t, 214, 80, '#4a5e78', '#e6eef4', '#6a80a0');
      pineRow(t, 232, 40, '#2a3a42', '#4e6470', 11); ground(t, { top: '#ffffff', mid: '#d8e4ee', dark: '#9ab0c4', tuft: '#c8d8e8', tufts: 20, stone: '#6a7a8a', stoneLit: '#b8c8d8', stones: 12 });
      const { rnd, W, H, fp, one } = t; for (let i = 0; i < 120; i++) { const x = rnd() * W, y = rnd() * H; fp(x, y, '#ffffff', 2); fp(x + one * 2, y + one, '#c8d4e8'); } } }, /* snow */
    'gloomfen:0': { sky: ['#16241e', '#2a4034', '#4a6050'], layers: [], detail: t => { stars(t, 20, 60);
      hills(t, 200, 6, '#24342c', '#3a4c3e', 30); for (const [x, h] of [[30, 80], [110, 66], [370, 90], [450, 70]]) deadTree(t, x, 234, h, '#1a2620');
      ground(t, { top: '#4a5a34', mid: '#2e3a24', dark: '#182016', tuft: '#5a6a3a', stone: '#1e2618', stoneLit: '#4a5a40' }); puddles(t, 10, '#1a2a2a', '#5a7a6a'); reeds(t, 50, '#3a4a2a', '#8a6a3a');
      const g = t.g; if (g) { g.save(); g.globalAlpha = .1; g.fillStyle = '#a8c0a0'; for (let i = 0; i < 8; i++) g.fillRect(0, 196 + i * 6, 480, 3); g.restore(); } } },
    'gloomfen:1': { sky: ['#0c0818', '#1c1230', '#2c1c42'], layers: [], detail: t => { stars(t, 90); moon(t, 380, 44, 10, '#e8d8f8', '#b8a8d0');
      hills(t, 204, 8, '#1a1228', '#2c2040', 60); willow(t, 70, 232, '#140e1e', '#241a34'); willow(t, 410, 232, '#140e1e', '#241a34');
      ground(t, { top: '#3a3050', mid: '#221a32', dark: '#120e1c', tuft: '#4a3e62', stone: '#1a1428', stoneLit: '#5a4e72' }); puddles(t, 8, '#1a1430', '#8a6ac0'); reeds(t, 40, '#2a2040', '#6a4a8a'); fireflies(t, 20, '#9af0e0'); } },
    'emberfall:0': { sky: ['#1a0606', '#4a140a', '#a83c14'], layers: [], detail: t => { stars(t, 20, 50);
      volcano(t, 330, 200); hills(t, 210, 8, '#2a120c', '#5a2414', 80);
      ground(t, { top: '#4a3a36', mid: '#2a201e', dark: '#140e0c', tuft: '#3a2a26', tufts: 10, stone: '#1a1210', stoneLit: '#6a5450', stones: 30 }); lavaCracks(t, 26);
      const { rnd, W, fp, one } = t; for (let i = 0; i < 70; i++) { const x = rnd() * W, y = 60 + rnd() * 170; fp(x, y, i % 2 ? '#ffb24a' : '#ff6a2a', 2); fp(x + one * .5, y + one * 2, '#a8401a'); } } }, /* sparks with a trail */
    'emberfall:1': { sky: ['#0e0404', '#2a0a06', '#5a160c'], layers: [], detail: t => { stars(t, 30, 60);
      peaks(t, 200, 140, '#3a1410', '#ff6a2a', '#7a2a1a'); peaks(t, 226, 80, '#1c0806', null, '#4a1a10');
      ground(t, { top: '#3a2a26', mid: '#1e1412', dark: '#0e0808', tuft: '#2a1c18', tufts: 6, stone: '#140c0a', stoneLit: '#5a4440', stones: 30 }); lavaCracks(t, 34);
      const { px, one, fp } = t; for (let x = 0; x < 480; x += one) { const y = 226 + Math.sin(x * .04) * 3; px(x, y, one, 2, x % 7 < 1 ? '#ffc04a' : '#ff5a1a'); px(x, y + Math.sin(x * .9) * one, one, one, '#ffd890'); } glow(t, 240, 228, 120, '#ff6a2a', .06); /* the lava river */
      const { rnd, W } = t; for (let i = 0; i < 80; i++) { const x = rnd() * W, y = 40 + rnd() * 190; fp(x, y, i % 2 ? '#ffb24a' : '#ff6a2a', 2); fp(x + one * .5, y + one * 2, '#a8401a'); } } },
    'skyreach:0': { sky: ['#3a6aa8', '#7aaee0', '#d8eef8'], sun: [400, 50, '#fff6d0'], layers: [], detail: t => {
      clouds(t, 160, 10, '#e8f0f8', '#ffffff'); monastery(t, 110, 196); clouds(t, 206, 14, '#c8d8e8', '#f4f8fc');
      ground(t, { top: '#b8c0b0', mid: '#8a9282', dark: '#5a6256', tuft: '#9ac08a', tufts: 30, stone: '#6a7266', stoneLit: '#e0e8d8', stones: 20 });
      const { px, one } = t; for (let x = 0; x < 480; x += 24) { px(x, G + 2, 22, one * 2, '#a0a890'); px(x, G + 2, 22, one, '#c8d0b8'); px(x + 22 - one, G + 2, one, one * 2, '#6a7266'); } clouds(t, 262, 10, '#f4f8fc', '#ffffff'); } }, /* flagstones */
    'skyreach:1': { sky: ['#12141e', '#22263a', '#3a4058'], layers: [], detail: t => {
      peaks(t, 196, 130, '#22263a', null, '#3a4260'); clouds(t, 190, 12, '#3a4058', '#5a6280'); peaks(t, 228, 60, '#161a28', null, '#2a3048');
      ground(t, { top: '#5a6072', mid: '#343848', dark: '#1a1c26', tuft: '#4a5466', stone: '#22242e', stoneLit: '#7a8094', stones: 26 }); puddles(t, 10, '#2a2e40', '#8a94b8');
      const { px, rnd, W, H, one } = t; let bx = 320, by = 0; while (by < 150) { const nx = bx + (rnd() - .5) * 18, ny = by + 10 + rnd() * 8; /* the bolt, a fine pixel line with its glow */
        for (let s = 0; s <= 1; s += one / Math.max(1, ny - by)) { const x = bx + (nx - bx) * s, y = by + (ny - by) * s; px(x - one, y, one * 4, one, '#8a94c8'); px(x, y, one * 2, one, '#ffffff'); } bx = nx; by = ny; }
      for (let i = 0; i < 200; i++) { const x = rnd() * W, y = rnd() * H; for (let j = 0; j < 4; j += one) px(x - j * .15, y + j, one, one, j < 1 ? '#9aa8c8' : '#7a88a8'); } } }, /* rain on the slant */
    'hollow:0': { sky: ['#0c0814', '#1a1228', '#2a1e3a'], layers: [], detail: t => { stars(t, 60); moon(t, 90, 46, 11, '#e8dcf8', '#b0a0d0');
      castle(t, 330, 214, '#2e2446', '#5a4a80'); hills(t, 216, 4, '#18121f', '#2a2238', 0);
      ground(t, { top: '#4a4458', mid: '#2a2636', dark: '#14121c', tuft: '#3a3448', tufts: 14, stone: '#1e1a28', stoneLit: '#6a6280', stones: 20 }); graves(t, 14, '#3a3448', '#6a6280');
      const g = t.g; if (g) { g.save(); g.globalAlpha = .1; g.fillStyle = '#8a7ab0'; for (let i = 0; i < 6; i++) g.fillRect(0, 206 + i * 6, 480, 3); g.restore(); } } },
    'hollow:1': { sky: ['#040208', '#0e0818', '#1c1030'], layers: [], detail: t => { stars(t, 40);
      const { px, rnd, W, one, fp } = t; for (let x = 20; x < W; x += 46 + rnd() * 30) { const h = 70 + rnd() * 90; for (let i = 0; i < h; i += one) { px(x - i * .06, 230 - h + i, 2 + i * .14, one, '#241838'); if ((i % 9) < one) px(x - i * .06, 230 - h + i, 2 + i * .14, one, '#1a1028'); } px(x, 230 - h, 2, h * .8, '#4a3270'); px(x, 230 - h, one, h * .8, '#7a58b0'); fp(x, 230 - h - one * 2, '#c8a0ff', 2); } /* spires with a lit seam */
      glow(t, 240, 150, 90, '#9a5af0', .07); ground(t, { top: '#3a2a52', mid: '#1e1430', dark: '#0e0818', tuft: '#4a3468', tufts: 8, stone: '#160e24', stoneLit: '#6a4a98', stones: 30 });
      for (let i = 0; i < 16; i++) { let x = rnd() * W, y = G + 4 + rnd() * 24; for (let k = 0; k < 8; k++) { const ny = y + (rnd() - .5) * 2; for (let s = 0; s < 2; s += one) px(x + s, y + (ny - y) * s / 2, one, one * 2, k % 3 ? '#a070f0' : '#d0b0ff'); x += 2; y = ny; } } /* rune-light veins */
      for (let i = 0; i < 40; i++) { const x = rnd() * W, y = 60 + rnd() * 170; fp(x, y, i % 2 ? '#b88af8' : '#f0d8ff', 2); } } },
  };
  /* backdrop.js hands detail() its toolkit, the canvas included (glows, light beams) */
  for (const [k, r] of Object.entries(S)) DQ.registerBackdrop(k, r);
  DQ.COMBAT_GROUND_ROW = G;
})();
