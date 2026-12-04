/* Idlewick pixel art: cooked dishes on the 64 x 64 grid (owner, 4 Dec 2026: every sprite the bosses' look; AGENTS.md,
   Draw gameplay subjects on a 64 x 64 source). Each dish is the same subject and colour idea as its 16 x 16 sprite in
   pixel_items_food.js, drawn with the detail 64 px allows: crusts and crimps, glazes, steam, a spoon, the garnish.
   Light from the top left, five-step ramps, round forms sphere-lit, and each part (vessel, food, garnish) drawn on its
   own layer and outlined there in its material's darkest colour, so a fish keeps its outline where it lies on a plate.
   The vessels (a plate, a bowl, a pie dish, a board) are helpers shared by the dishes; every dish sits on the lower
   part of the canvas with transparent space above it for steam. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG) return;
const { Spr, ramp, mix, sphere } = A, rp = (c, o) => ramp(c, o), N = 64;

/* ---------- layers: each drawn and outlined on its own, later ones on top ---------- */
/* a layer is fn(s) (outlined) or { f, outline: false } (fixed details: steam, sparkles, glints) */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const flat = f => ({ f, outline: false });
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
/* fixed pixels, [x, y, colour] */
const dots = (s, pts) => pts.forEach(([x, y, c]) => s.fix(x, y, c));
/* steam: thin wavering wisps, pale at the foot and fading higher up */
const steam = (...ws) => flat(s => { for (const [x0, y0, n] of ws) for (let i = 0; i < n; i++) { if (i % 5 === 4) continue; const x = x0 + Math.round(Math.sin((i + x0) / 2.6) * 1.6); s.fix(x, y0 - i, i < n * .45 ? '#d4d0e0' : i < n * .8 ? '#aaa6c0' : '#86829e'); } });
/* a thick stroke from (x0, y0) to (x1, y1), lit along its top-left side like a rod */
function rod(s, x0, y0, x1, y1, w, m) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, up = (nx + ny < 0) ? 1 : -1;
  each((x, y) => { const px = x + .5 - x0, py = y + .5 - y0, t = (px * dx + py * dy) / (L * L); if (t < 0 || t > 1) return; const d = px * nx + py * ny; if (Math.abs(d) > w / 2) return;
    const k = d * up / (w / 2); s.tone(x, y, m, k > .35 ? 3 : k < -.45 ? 1 : 2); });
}

/* ---------- vessels ---------- */
/* a plate from a little above: a lit rim, a sunk well (shaded under its far rim, lit on its near wall), its thickness
   below; o.band paints a coloured ring on the rim */
function plate(s, o = {}) {
  const cx = o.cx ?? 32, cy = o.cy ?? 47, rx = o.rx ?? 29, ry = o.ry ?? 11, col = o.col || '#e6dfcf', P = rp(col), W = rp(mix(col, '#b8a890', .38)), wx = rx * (o.well ?? .72), wy = ry * (o.well ?? .72);
  each((x, y) => {
    const top = inE(x, y, cx, cy, rx, ry), base = inE(x, y, cx, cy + 2, rx - 1.5, ry);
    if (!top && !base) return; if (!top) { s.tone(x, y, P, 1); return; }
    if (inE(x, y, cx, cy + .6, wx, wy)) { const upE = !inE(x, y - 2, cx, cy + .6, wx, wy), dnE = !inE(x, y + 2, cx, cy + .6, wx, wy); s.tone(x, y, W, upE ? 1 : dnE ? 3 : 2); return; }
    const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry;
    if (o.band && !inE(x, y, cx, cy, rx - 2.4, ry - 1.4) && inE(x, y, cx, cy, rx - .8, ry - .5)) { s.fix(x, y, ny < 0 ? o.band : mix(o.band, '#1a1838', .3)); return; }
    s.tone(x, y, P, ny < -.4 && nx < .25 ? 3 : ny > .45 ? 1 : 2);
  });
  const gx = Math.round(cx - rx * .6), gy = Math.round(cy - ry * .68); s.tone(gx, gy, P, 4); s.tone(gx + 1, gy, P, 4); s.tone(gx - 1, gy + 1, P, 4);
}
/* a bowl from a little above: a sphere-lit belly under the rim line, a foot, the rim as a lit ring, the shaded back
   wall inside and the contents as a surface */
function bowl(s, o = {}) {
  const cx = o.cx ?? 32, cy = o.cy ?? 34, rx = o.rx ?? 26, ry = o.ry ?? 8, d = o.d ?? 18, clay = rp(o.clay), rim = rp(mix(o.clay, '#fff2c8', o.rimLift ?? .16)), food = rp(o.food);
  const fy = cy + d - 1, frx = rx * .42;
  each((x, y) => {
    if (y + .5 >= cy && inE(x, y, cx, cy, rx, d)) { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / d; s.tone(x, y, clay, sphere(nx * .92, ny * .9 - .3)); return; }
    if (inE(x, y, cx, fy + 2, frx, 3)) s.tone(x, y, clay, 1);
  });
  if (o.band) each((x, y) => { const p = s.at(x, y); if (!p || p.r !== clay) return; const ny = (y + .5 - cy) / d, row = ny - .38 * Math.abs((x + .5 - cx) / rx) ** 2; if (row > .28 && row < .42) s.fix(x, y, (x + .5 - cx) / rx > .45 ? mix(o.band, '#1a1838', .35) : o.band); });
  const srx = rx - 4.5, sry = ry - 3.2, sy = cy + 1;
  each((x, y) => {
    if (!inE(x, y, cx, cy, rx, ry)) return; const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry;
    if (!inE(x, y, cx, cy, rx - 3, ry - 2.2)) { s.tone(x, y, rim, ny < 0 && nx < -.3 ? 4 : ny < .1 ? 3 : 2); return; }
    if (inE(x, y, cx, sy, srx, sry)) { const mx = (x + .5 - cx) / srx, my = (y + .5 - sy) / sry; s.tone(x, y, food, my < -.55 ? 1 : (mx < -.15 && my < .25) ? 3 : 2); return; }
    s.tone(x, y, clay, 1);
  });
}
/* a pie dish: tapering sides lit like a cylinder (light on the left); the top is the caller's (crust or filling) */
function pieDish(s, o = {}) {
  const cx = o.cx ?? 32, cy = o.cy ?? 38, rx = o.rx ?? 27, ry = o.ry ?? 10, h = o.h ?? 8, tin = rp(o.tin);
  each((x, y) => { const Y = y + .5, X = x + .5 - cx, side = (Y >= cy && Y <= cy + h && Math.abs(X) <= rx - 2.4 * (Y - cy) / h) || (Y >= cy + h && inE(x, y, cx, cy + h, rx - 2.4, ry));
    if (!side) return; const nx = X / rx; s.tone(x, y, tin, nx < -.78 ? 3 : nx < -.52 ? 4 : nx < -.3 ? 3 : nx > .58 ? 1 : 2); });
  if (o.flutes) each((x, y) => { const p = s.at(x, y); if (p && p.r === tin && x % 4 === 1 && Math.abs(x + .5 - cx) < rx - 4) s.tone(x, y, tin, 1); });
}
/* a crimped pastry edge round an ellipse: small lit bumps */
function crimp(s, cx, cy, rx, ry, m, n = 34) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; s.ell(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 2.2, 1.8, m); }
}
/* a chopping board: a plank with a grain and its thickness, a rounded handle on the right with a hole */
function board(s, o = {}) {
  const col = o.col || '#9a6a3e', w = rp(col), x0 = o.x0 ?? 4, x1 = o.x1 ?? 52, y0 = o.y0 ?? 44, y1 = o.y1 ?? 56, hy = Math.round((y0 + y1) / 2);
  s.poly([[x0 + 4, y0], [x1, y0], [x1 + 3, y1], [x0, y1]], w);
  s.ell(x1 + 4, hy, 6, 4.4, w); s.rect(x0, y1, x1 - x0 + 3, 3, rp(mix(col, '#1a1838', .28)));
  for (const [gy, a, b] of [[y0 + 3, x0 + 8, x1 - 8], [y0 + 6, x0 + 4, x1 - 16], [y0 + 9, x0 + 14, x1 - 2]]) s.line(a, gy, b, gy, null, w.lo);
  for (const [dx, dy] of [[6, -1], [7, -1], [6, 0], [7, 0]]) s.erase(x1 + dx, hy + dy);
}

/* ---------- food pieces ---------- */
const cookedCol = (c, t = .55) => mix(c, '#9a5420', t);
/* a fish in side profile, snout right: tail, fins, a body that swells and tapers (lit as one volume), two tones split
   along the flank; returns the body's half-height at t (0 tail root .. 1 snout) */
function fish(s, o) {
  const { x0, x1, cy, H } = o, L = x1 - x0, back = rp(o.back), belly = rp(o.belly), fin = rp(o.fin || mix(o.back, '#5a2a10', .25));
  const hh = t => H * Math.pow(Math.max(0, Math.sin(Math.PI * (.12 + .86 * t))), o.blunt ?? .75);
  const r = x0 + 2, h = H * (o.tailH ?? .95);
  const tails = {
    fork: [[r, cy - 2], [x0 - 5, cy - h], [x0 - 9, cy - h - 1], [x0 - 4, cy], [x0 - 9, cy + h + 1], [x0 - 5, cy + h], [r, cy + 2]],
    fan: [[r, cy - 2], [x0 - 6, cy - h], [x0 - 9, cy - h + 3], [x0 - 9, cy + h - 3], [x0 - 6, cy + h], [r, cy + 2]]
  };
  s.poly(tails[o.tail || 'fork'], fin);
  if (o.dorsal !== false) { const [ta, tb] = o.dorsalAt || [.28, .62]; s.poly([[x0 + L * ta, cy - hh(ta) + 2], [x0 + L * (ta + .08), cy - hh(ta + .08) - H * (o.dorsalH ?? .55)], [x0 + L * tb, cy - hh(tb) - H * .15], [x0 + L * (tb + .04), cy - hh(tb + .04) + 2]], fin); }
  s.poly([[x0 + L * .42, cy + hh(.42) - 2], [x0 + L * .48, cy + hh(.48) + H * .35], [x0 + L * .58, cy + hh(.58) - 2]], fin);
  for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const t = (x + .5 - x0) / L; if (t < 0 || t > 1) continue; const u = hh(t); if (u < .6) continue;
    for (let y = Math.floor(cy - u); y <= Math.ceil(cy + u); y++) { const ny = (y + .5 - cy) / u; if (Math.abs(ny) > 1) continue; s.tone(x, y, ny < (o.split ?? .2) ? back : belly, sphere((t - .5) * 1.7, ny * .95)); } }
  return { hh, L, back, belly, fin };
}
/* the face and the grill: a cooked (white) eye, the gill line, scorched bars across the flank */
function fishFace(s, o, f, grill) {
  const { x0, cy } = o, L = f.L, et = o.eyeAt ?? .84, ex = Math.round(x0 + L * et), ey = Math.round(cy - f.hh(et) * .35);
  const gx = x0 + L * .72; for (let y = Math.round(cy - f.hh(.72) * .7); y <= Math.round(cy + f.hh(.72) * .6); y++) { const k = (y - cy) / f.hh(.72); s.fix(Math.round(gx + k * k * 2), y, f.back.lo); }
  if (grill) for (const t of grill) { const X = x0 + L * t, u = f.hh(t); for (let j = -u; j <= u; j++) for (const w of [0, 1]) { const x = Math.round(X - j * .55 + w), y = Math.round(cy + j), p = s.at(x, y); if (p && !p.fix && (p.r === f.back || p.r === f.belly)) s.fix(x, y, w ? '#7a3a14' : '#4a1e0c'); } }
  s.fix(ex, ey, '#f4ecdc'); s.fix(ex + 1, ey, '#f4ecdc'); s.fix(ex, ey + 1, '#e0d4bc'); s.fix(ex + 1, ey + 1, '#c8b8a0'); s.fix(ex - 1, ey, f.back.out); s.fix(ex - 1, ey + 1, f.back.out); s.fix(ex + 2, ey + 1, f.back.out);
}
/* the garnish: a lemon wedge, a herb sprig, chopped herbs */
const lemon = (s, x, y) => { const l = rp('#f2d24a', { gl: .8 }), p = rp('#fbf3c8'); s.poly([[x, y + 6], [x + 12, y + 6], [x + 9, y], [x + 3, y]], l); s.poly([[x + 2, y + 5], [x + 10, y + 5], [x + 8, y + 2], [x + 4, y + 2]], p); s.line(x + 6, y + 2, x + 6, y + 5, null, '#f2d24a'); };
const sprig = (s, x, y, col = '#4e9a40') => { const g = rp(col); s.line(x, y, x + 9, y - 5, g); for (let i = 0; i < 4; i++) { const px = x + 2 + i * 2, py = y - 1 - i; s.dot(px, py - 2, g); s.dot(px + 1, py + 1, g); } };
const herbs = (s, pts, c1 = '#4e9a40', c2 = '#7ac858') => pts.forEach(([x, y], i) => { s.fix(x, y, i % 2 ? c1 : c2); s.fix(x + 1, y, c1); });
/* onion rings floating: little open loops */
const rings = (s, pts, rx = 2.6, ry = 1.4) => { for (const [cx, cy] of pts) for (let a = 0; a < 12; a++) { if (a === 3) continue; const t = a / 12 * Math.PI * 2; s.fix(Math.round(cx + Math.cos(t) * rx), Math.round(cy + Math.sin(t) * ry), a < 6 ? '#efe4b8' : '#fff6d8'); } };

/* ---------- the dishes ---------- */
const BIG = {
  /* a round cob loaf on a checked cloth: three scores open on the crumb, a dusting of flour */
  bread: () => layers(
    s => { const c = rp('#ece0c8'); s.poly([[6, 46], [58, 46], [62, 60], [2, 60]], c); each((x, y) => { const p = s.at(x, y); if (!p) return; const a = (x >> 2) % 3 === 0, b = (y - 46) % 5 === 2; if (a || b) s.fix(x, y, a && b ? '#963a32' : y > 56 ? '#a8463c' : '#c8584a'); }); },
    s => { const c = rp('#c27a36'); s.ell(32, 37, 25, 17, c); s.ell(32, 49, 23, 4, rp('#9a5a26'), { flat: true }); s.ell(32, 37, 25, 15, c); },
    flat(s => { for (const x0 of [17, 28, 39]) for (let i = 0; i <= 10; i++) { const x = x0 + Math.round(i * .7), y = 26 + i; s.fix(x, y - 1, '#f8e6b8'); s.fix(x + 1, y, '#f0d090'); s.fix(x, y, '#e8c47e'); s.fix(x + 2, y + 1, '#8a4a1c'); s.fix(x + 1, y + 1, '#b8702e'); }
      dots(s, [[22, 24, '#f4ead8'], [34, 22, '#f4ead8'], [44, 27, '#f0e4cc'], [25, 33, '#f4ead8'], [47, 35, '#e8dcc0'], [15, 32, '#f0e4cc'], [36, 30, '#f4ead8'], [18, 25, '#fff6e0'], [19, 24, '#fff6e0']]); })),

  /* a baked potato split open on a plate, butter melting into the fluffy middle, chives, steam */
  baked_potato: () => layers(s => plate(s, { cy: 47, rx: 29, ry: 11 }),
    s => { const k = rp('#9a6a3e'); s.ell(32, 41, 20, 11, k); each((x, y) => { const p = s.at(x, y); if (p && p.r === k && (x * 7 + y * 13) % 23 === 0) s.fix(x, y, '#6e4628'); }); },
    s => { const f = rp('#f4e2a8'); s.poly([[16, 38], [26, 32], [32, 31], [40, 32], [48, 38], [40, 43], [32, 45], [24, 43]], f); each((x, y) => { const p = s.at(x, y); if (p && p.r === f && (x * 5 + y * 11) % 17 === 0) s.fix(x, y, (x + y) % 2 ? '#fff6d0' : '#e0c88a'); }); },
    s => { const b = rp('#ffd84a', { gl: .9 }); s.rect(27, 31, 10, 7, b); s.poly([[27, 38], [37, 38], [35, 41], [29, 41]], b); s.line(36, 38, 38, 42, b); },
    flat(s => { dots(s, [[28, 32, '#fff8d0'], [29, 32, '#fff8d0'], [28, 33, '#fff8d0']]); herbs(s, [[20, 37], [43, 36], [24, 41], [39, 41], [33, 43], [46, 39], [18, 39]]); }),
    steam([26, 27, 14], [33, 25, 18], [40, 27, 13])),

  /* Mossbarrow stew: a wide clay bowl of brown broth with sardine and onion, a heel of bread dunked at the back */
  market_stew: () => layers(
    s => { const c = rp('#b8702e'), m = rp('#f0d8a0'); s.poly([[40, 30], [50, 12], [60, 16], [52, 34]], c); s.poly([[42, 29], [51, 15], [57, 18], [50, 31]], m); each((x, y) => { const p = s.at(x, y); if (p && p.r === m && (x * 3 + y * 7) % 11 === 0) s.fix(x, y, '#d8b878'); }); },
    s => bowl(s, { cy: 34, rx: 28, ry: 9, d: 16, clay: '#9a5634', food: '#b07038' }),
    s => { const fsh = rp(mix('#96abc7', '#c8925a', .35)); for (const [x, y] of [[18, 35], [30, 37], [38, 34]]) s.ell(x, y, 4, 2.4, fsh); const o = rp('#f0e4c0'); for (const [x, y] of [[24, 33], [44, 37]]) s.ell(x, y, 2.4, 1.6, o); },
    flat(s => { dots(s, [[17, 34, '#e0e8f0'], [29, 36, '#e0e8f0'], [37, 33, '#e0e8f0'], [19, 36, '#6a7a90'], [31, 38, '#6a7a90']]); herbs(s, [[22, 37], [34, 34], [42, 35], [27, 39]], '#4e8a3a', '#6aa84a'); }),
    steam([20, 26, 16], [30, 24, 20])),

  /* vegetable stew: a deep red-brown bowl, carrot coins, potato and cabbage, a wooden spoon standing in it */
  veg_stew: () => layers(
    s => rod(s, 34, 34, 54, 6, 4, rp('#b8864a')),
    s => bowl(s, { cy: 32, rx: 25, ry: 8, d: 22, clay: '#8a4630', food: '#a8562a' }),
    s => { s.ell(35, 33, 4, 2.4, rp('#c8965a')); for (const [x, y] of [[17, 32], [27, 35], [43, 34]]) s.ell(x, y, 2.6, 1.8, rp('#f08a3a')); for (const [x, y] of [[22, 31], [39, 31]]) s.rect(x, y, 4, 3, rp('#f0d8a0')); for (const [x, y] of [[31, 30], [20, 35], [46, 31]]) s.ell(x, y, 2.4, 1.6, rp('#6ab04a')); },
    flat(s => dots(s, [[16, 31, '#ffc07a'], [26, 34, '#ffc07a'], [42, 33, '#ffc07a'], [30, 29, '#a8e080'], [45, 30, '#a8e080']])),
    steam([18, 22, 15], [27, 21, 19], [44, 23, 12])),

  /* a folded golden omelette on a blue-rimmed plate, browned in spots, onion peeking out, herbs */
  omelette: () => layers(s => plate(s, { cy: 47, rx: 29, ry: 11, band: '#4a7ab8' }),
    s => { const e = rp('#eec43e'); s.ell(32, 44, 22, 14, e); each((x, y) => { if (y > 46) s.erase(x, y); }); s.ell(32, 45, 22, 3, rp('#f6d86a'), { flat: true }); },
    s => { const o = rp('#f4ecd0'); for (const x of [18, 26, 37, 45]) s.ell(x, 48, 2, 1.4, o); },
    flat(s => { for (const [x, y] of [[22, 38], [30, 35], [40, 38], [35, 41], [26, 42], [45, 42], [33, 37]]) { s.fix(x, y, '#c88a30'); s.fix(x + 1, y, '#d89a3a'); s.fix(x, y + 1, '#b87a28'); } herbs(s, [[25, 37], [36, 34], [43, 40], [29, 40], [20, 42]]); dots(s, [[20, 36, '#fff2b0'], [21, 35, '#fff2b0']]); })),

  /* cheese and onion pie in a tin, a slice cut out: the cut face shows the yellow filling with onion, a pastry leaf, vents */
  cheese_pie: () => {
    const C = [32, 38], ang = a => [32 + Math.cos(a) * 26, 38 + Math.sin(a) * 10], R1 = ang(-.45), R2 = ang(1.05);
    const hole = (x, y, g = 0) => { const a = Math.atan2((y + .5 - 38) / 10, (x + .5 - 32) / 26); return a > -.45 && a < 1.05 && inE(x, y, 32, 38, 26.5 + g, 10.5 + g); };
    return layers(
      s => pieDish(s, { cy: 38, rx: 27, ry: 10, h: 9, tin: '#8a8f98', flutes: true }),
      s => { const c = rp('#d89a4e'); s.ell(32, 38, 26, 10, c); crimp(s, 32, 38, 25, 9.4, c); each((x, y) => { if (hole(x, y, 1)) s.erase(x, y); }); },
      s => { const fl = rp('#f0d070'), cr = rp('#c8843e'), fl0 = rp('#5a5e68');
        each((x, y) => { if (hole(x, y)) s.tone(x, y, fl0, 1); });
        s.poly([[C[0], C[1]], [R1[0], R1[1]], [R1[0], R1[1] + 8], [C[0], C[1] + 8]], fl);
        each((x, y) => { const p = s.at(x, y); if (!p || p.r !== fl) return; const t = (x + .5 - 32) / (R1[0] - 32), top = 38 + (R1[1] - 38) * t; const d = y + .5 - top; if (d < 2.2) s.tone(x, y, cr, d < 1.2 ? 3 : 2); else if (Math.abs(d - 5) < .6 || ((x * 5 + y * 3) % 11 === 0 && d > 3)) s.fix(x, y, '#fbf6e8'); else if (d > 7.2) s.tone(x, y, cr, 1); }); },
      s => { const l = rp('#c8843e'); s.ell(19, 35, 5, 2.4, l); s.ell(24, 33, 4, 2, l); },
      flat(s => { for (const [x, y] of [[13, 39], [16, 41], [27, 43], [30, 42]]) { s.fix(x, y, '#8a4e1e'); s.fix(x + 1, y + 1, '#8a4e1e'); } dots(s, [[16, 30, '#fff0c8'], [17, 30, '#fff0c8'], [15, 31, '#ffe0a8'], [19, 34, '#8a4e1e'], [20, 35, '#8a4e1e'], [21, 36, '#8a4e1e']]); }));
  },

  /* a slice of strawberry cake on a pink-rimmed plate: sponge layers with pink cream and berries, white icing, a strawberry on top */
  berry_cake: () => layers(s => plate(s, { cy: 52, rx: 28, ry: 9, col: '#f2ece6', band: '#e88aa0' }),
    s => { const sp = rp('#f0c890'), cr = rp('#fbf0e6'), pk = rp('#f49ab4');
      s.poly([[10, 31], [44, 22], [54, 26], [20, 36]], cr); s.poly([[20, 36], [54, 26], [54, 44], [20, 54]], sp);
      for (const dy of [7, 13]) s.poly([[20, 36 + dy], [54, 26 + dy], [54, 29 + dy], [20, 39 + dy]], pk);
      s.poly([[10, 31], [20, 36], [20, 54], [10, 50]], rp('#e0b478')); },
    flat(s => { for (let x = 21; x <= 53; x++) { const y = Math.round(36 - (x - 20) * 10 / 34); s.fix(x, y + 1, '#fbf0e6'); if (x % 5 === 1) { s.fix(x, y + 2, '#fbf0e6'); s.fix(x, y + 3, '#f0e2d4'); } }
      for (const [x, y] of [[26, 44], [36, 41], [46, 38], [30, 49], [42, 46]]) { s.fix(x, y, '#d8303e'); s.fix(x + 1, y, '#e84a58'); s.fix(x, y - 1, '#ff8a98'); }
      each((x, y) => { if ((x * 7 + y * 3) % 29 === 0 && y > 38 && y < 52 && x > 21 && x < 53 && y > 36 - (x - 20) * 10 / 34 + 3) s.fix(x, y, '#d8a868'); }); }),
    s => { s.ell(32, 30, 6, 3, rp('#fbf0e6')); s.ell(32, 27, 3.4, 2, rp('#fbf0e6')); },
    s => { s.ell(33, 21, 5, 5.6, rp('#d8303e')); const g = rp('#5aa84a'); s.poly([[29, 16], [33, 14], [37, 16], [33, 18]], g); s.line(33, 14, 34, 10, g); },
    flat(s => dots(s, [[31, 19, '#ffd0d0'], [30, 20, '#ffd0d0'], [35, 21, '#f8e080'], [32, 23, '#f8e080'], [35, 24, '#f8e080'], [30, 23, '#f8e080'], [33, 26, '#f8e080'], [13, 33, '#fff6ea'], [14, 33, '#fff6ea']]))),

  /* an open pumpkin pie in a brown dish: crimped pale crust, smooth orange filling, a dollop of cream and cinnamon */
  pumpkin_pie: () => layers(
    s => pieDish(s, { cy: 38, rx: 27, ry: 10, h: 9, tin: '#b87a40' }),
    s => { const c = rp('#e8b870'); s.ell(32, 38, 26, 10, c, { flat: true }); crimp(s, 32, 38, 24.4, 9, c, 30); },
    s => { const f = rp('#e0762a'); each((x, y) => { if (!inE(x, y, 32, 38.5, 21, 7)) return; const nx = (x + .5 - 32) / 21, ny = (y + .5 - 38.5) / 7; s.tone(x, y, f, ny < -.6 ? 1 : (nx < -.3 && ny < .3) ? 3 : 2); }); },
    s => { const w = rp('#fbf4ea'); s.ell(32, 37, 7, 3.6, w); s.ell(31, 34, 4.6, 2.6, w); s.ell(32, 31, 2.6, 1.8, w); s.dot(33, 29, w); },
    flat(s => dots(s, [[29, 33, '#fffcf4'], [28, 36, '#fffcf4'], [34, 38, '#a86a30'], [30, 38, '#a86a30'], [33, 34, '#a86a30'], [18, 37, '#f0965a'], [19, 36, '#f0965a'], [44, 41, '#c85a1a'], [24, 41, '#c85a1a'], [40, 35, '#f0965a']]))),

  /* honey truffle roast: a glazed joint scored in diamonds, honey running down, truffle shavings, roast potatoes, rosemary */
  honey_roast: () => layers(s => plate(s, { cy: 48, rx: 29, ry: 11, col: '#cfc8bc' }),
    s => { const p = rp('#d8a048'); s.ell(48, 47, 5, 3.6, p); s.ell(13, 46, 4.4, 3.2, p); s.ell(44, 51, 4, 2.8, p); },
    s => { const m = rp('#a85a24'); s.ell(30, 39, 19, 13, m); s.ell(30, 49, 17, 3, rp('#7a3a18'), { flat: true }); s.ell(30, 39, 19, 12, m); },
    flat(s => { for (let k = -3; k <= 3; k++) for (let i = -9; i <= 9; i++) for (const [x, y] of [[30 + k * 6 + i * .7, 37 + i * .9], [30 + k * 6 - i * .7, 37 + i * .9]]) if (inE(Math.round(x), Math.round(y), 30, 39, 16, 10)) s.fix(Math.round(x), Math.round(y), '#e0902e');
      for (const [x, y, n] of [[20, 44, 5], [27, 47, 4], [37, 46, 6], [43, 41, 4]]) for (let j = 0; j < n; j++) { s.fix(x, y + j, '#f0b030'); s.fix(x + 1, y + j, j === n - 1 ? '#d89020' : '#f8c850'); }
      dots(s, [[19, 30, '#ffe0a0'], [20, 29, '#ffe0a0'], [21, 29, '#fff0c8'], [23, 31, '#ffd080']]); }),
    flat(s => { for (const [x, y] of [[25, 33], [33, 31], [37, 37], [28, 40], [21, 38]]) { s.fix(x, y, '#3a2418'); s.fix(x + 1, y, '#4a3020'); s.fix(x + 2, y - 1, '#5a3c28'); s.fix(x + 1, y + 1, '#2a1810'); } }),
    s => sprig(s, 4, 56, '#4e8a3a'), s => sprig(s, 46, 38, '#4e8a3a')),

  /* perch and onion stew in a green-glazed bowl: white flakes of perch, onion rings, the barred tail over the rim */
  perch_stew: () => layers(
    s => s.poly([[14, 30], [3, 14], [8, 12], [12, 18], [16, 11], [20, 13], [19, 29]], rp('#a8b45a')),
    flat(s => { for (const [a, b] of [[[6, 15], [15, 28]], [[10, 14], [17, 27]], [[15, 14], [18, 26]]]) s.line(a[0], a[1], b[0], b[1], null, '#4a5418'); }),
    s => bowl(s, { cy: 34, rx: 26, ry: 8, d: 18, clay: '#4e7a5a', food: '#b8a040' }),
    s => { const f = rp('#fbf6e8'); for (const [x, y] of [[22, 34], [34, 36], [41, 33]]) s.ell(x, y, 3.4, 2, f); },
    flat(s => { rings(s, [[28, 32], [16, 35], [46, 35]]); dots(s, [[33, 35, '#d8c8a8'], [21, 33, '#d8c8a8'], [40, 32, '#d8c8a8']]); herbs(s, [[30, 37], [38, 31], [19, 37]]); }),
    steam([28, 25, 16], [38, 24, 19], [46, 27, 12])),

  /* bream with greens: a deep-bodied bream, grilled, on a green-rimmed plate on a bed of cabbage leaves */
  bream_greens: () => layers(s => plate(s, { cy: 48, rx: 29, ry: 11, band: '#5a9a4a' }),
    s => { const g = rp('#7ac05a'); s.ell(13, 45, 9, 5.4, g); s.ell(51, 46, 9, 5, g); s.ell(32, 50, 12, 4, rp('#5aa84a')); },
    flat(s => { for (const [x0, y0, x1, y1] of [[6, 45, 20, 44], [44, 46, 58, 45], [22, 50, 42, 50]]) s.line(x0, y0, x1, y1, null, '#c8ec9a'); }),
    s => { const o = { x0: 16, x1: 51, cy: 40, H: 10.5, blunt: .6, back: cookedCol('#c8b888', .5), belly: mix('#f0dca8', '#e0a050', .4), dorsalH: .5, dorsalAt: [.22, .66] }; fishFace(s, o, fish(s, o), [.3, .45, .6]); }),

  /* stargazy pie: three mackerel heads looking up out of a golden crust */
  mackerel_pie: () => layers(
    s => { const h = rp('#3a8090'), sv = rp('#c8dce0'); for (const [x, l] of [[17, -3], [32, 0], [47, 3]]) { s.ell(x, 32, 5, 9, h); s.poly([[x - 4, 28], [x + l - 1.5, 14], [x + l + 1.5, 14], [x + 4, 28]], h); s.ell(x + 2, 32, 2.4, 7, sv); } },
    flat(s => { for (const [x, l] of [[17, -3], [32, 0], [47, 3]]) { for (const y of [26, 30, 34]) { s.fix(x - 3, y, '#1e4a58'); s.fix(x - 2, y + 1, '#1e4a58'); s.fix(x - 1, y, '#1e4a58'); }
      const ex = x + Math.round(l * .4) - 1, ey = 22; s.fix(ex, ey, '#fffaf0'); s.fix(ex + 1, ey, '#fffaf0'); s.fix(ex - 1, ey + 1, '#fffaf0'); s.fix(ex, ey + 1, '#1e1418'); s.fix(ex + 1, ey + 1, '#1e1418'); s.fix(ex + 2, ey + 1, '#fffaf0'); s.fix(ex, ey + 2, '#fffaf0'); s.fix(ex + 1, ey + 2, '#e8e890');
      s.line(x + l - 1, 15, x + l + 2, 19, null, '#1e3a48'); s.fix(x + l - 1, 15, '#8ac0cc'); } }),
    s => pieDish(s, { cy: 41, rx: 27, ry: 10, h: 9, tin: '#8a8f98', flutes: true }),
    s => { const c = rp('#d89a4e'); s.ell(32, 41, 26, 10, c); crimp(s, 32, 41, 25, 9.4, c); for (const x of [17, 32, 47]) s.ell(x, 38, 6, 2.4, rp('#b87430'), { flat: true }); },
    s => { const h = rp('#3a8090'); for (const x of [17, 32, 47]) s.ell(x, 37, 4, 1.6, h, { flat: true }); },
    flat(s => { for (const [x, y] of [[24, 44], [37, 45], [12, 42], [52, 43], [29, 48]]) { s.fix(x, y, '#8a4e1e'); s.fix(x + 1, y, '#8a4e1e'); } dots(s, [[14, 35, '#ffe8b0'], [15, 35, '#ffe8b0']]); })),

  /* flounder supper: the flat fish browned on a long white plate, new potatoes with parsley, a lemon wedge */
  flounder_supper: () => layers(s => plate(s, { cy: 48, rx: 30, ry: 10, col: '#efe8dc', band: '#8a6a48' }),
    s => { const fr = rp(cookedCol('#c8b080', .45)); s.ell(30, 43, 18, 8.4, fr); s.poly([[12, 43], [5, 37], [3, 39], [5, 43], [3, 47], [5, 49]], fr); },
    s => s.ell(31, 43, 15, 6.4, rp(cookedCol('#9a8a64', .5))),
    flat(s => { for (const [x, y] of [[25, 41], [31, 39], [36, 44], [22, 45], [29, 46]]) { s.fix(x, y, '#5a3418'); s.fix(x + 1, y, '#7a4a24'); }
      for (let x = 18; x <= 44; x++) s.fix(x, 43, x % 3 ? '#b88a5a' : '#8a5a30');
      for (const [x, y] of [[41, 39], [43, 41]]) { s.fix(x, y, '#f4ecdc'); s.fix(x + 1, y, '#e0d4bc'); s.fix(x, y + 1, '#c8b8a0'); }
      for (const t of [22, 28, 34]) for (let j = -4; j <= 4; j++) if (j) s.fix(Math.round(t - j * .5), 43 + j, '#4a1e0c'); }),
    s => { const p = rp('#d8b070'); s.ell(51, 47, 4, 3.4, p); s.ell(45, 52, 3.4, 2.8, p); s.ell(54, 52, 3, 2.6, p); },
    s => lemon(s, 6, 47),
    flat(s => herbs(s, [[50, 45], [52, 47], [45, 51], [54, 51], [47, 50]], '#3a7a2e', '#6ab04a'))),

  /* catfish pumpkin pot: an iron cauldron of orange stew, the catfish's tail up one side and its whiskers over the rim */
  catfish_pot: () => layers(
    s => s.poly([[44, 34], [52, 16], [57, 14], [56, 20], [61, 21], [54, 27], [50, 36]], rp('#6a6a58')),
    s => { const i = rp('#5a5e66'); s.rect(2, 32, 6, 4, i); s.rect(56, 32, 6, 4, i); for (const x of [16, 30, 46]) s.rect(x, 54, 4, 6, i);
      each((x, y) => { if (y + .5 >= 31 && inE(x, y, 32, 31, 26, 25)) s.tone(x, y, i, sphere((x + .5 - 32) / 26 * .92, (y + .5 - 31) / 25 * .9 - .3)); }); },
    s => { const r = rp('#7a7e88'), st = rp('#e8782a'), dk = rp('#3a3c44'); each((x, y) => { if (!inE(x, y, 32, 31, 27, 7.5)) return; const nx = (x + .5 - 32) / 27, ny = (y + .5 - 31) / 7.5;
        if (!inE(x, y, 32, 31, 24, 5.6)) s.tone(x, y, r, ny < 0 && nx < -.3 ? 4 : ny < .1 ? 3 : 2); else if (inE(x, y, 32, 32, 22.5, 4.4)) s.tone(x, y, st, (y + .5 - 32) / 4.4 < -.5 ? 1 : 2); else s.tone(x, y, dk, 1); }); },
    s => { const p = rp('#f8a050'); for (const [x, y] of [[20, 32], [33, 34], [40, 31]]) s.rect(x, y, 4, 3, p); s.ell(16, 34, 6, 3, rp('#7a7a62')); },
    flat(s => { for (const [x0, k] of [[11, -1], [13, 1]]) for (let i = 0; i < 9; i++) s.fix(x0 + Math.round(k * i * .4), 36 + i, i % 2 ? '#3a3a2c' : '#26261c'); s.fix(14, 33, '#f4ecdc'); s.fix(14, 34, '#c8b8a0'); dots(s, [[13, 25, '#8a8e98'], [12, 26, '#a8acb4']]); }),
    steam([22, 24, 16], [32, 22, 19], [40, 25, 12])),

  /* goldleaf char: a char baked in a parcel of goldleaf tied with string, head and tail poking out */
  char_goldleaf: () => layers(
    s => { const o = { x0: 11, x1: 57, cy: 40, H: 8, back: cookedCol('#e8704a', .3), belly: '#f0a878', fin: cookedCol('#c8603a', .35), dorsal: false }; fishFace(s, o, fish(s, o)); },
    s => { const l = rp('#d8c048', { gl: .7 }); s.ell(32, 40, 17, 11, l); s.poly([[14, 34], [10, 31], [12, 40], [10, 49], [16, 45]], l); s.poly([[50, 34], [53, 30], [52, 40], [54, 49], [48, 46]], l); },
    flat(s => { for (let i = 0; i < 6; i++) s.line(18 + i * 5, 31 + (i % 2), 20 + i * 5, 49 - (i % 2), null, i % 2 ? '#b89a28' : '#c8ac38');
      dots(s, [[24, 32, '#fff4a8'], [25, 32, '#fff4a8'], [23, 33, '#fff4a8'], [30, 31, '#fff0a0'], [40, 33, '#f8e890']]); }),
    s => { const st = rp('#efe4c8'); s.rect(31, 29, 2, 23, st); s.rect(21, 39, 22, 2, st); s.ell(28, 28, 3, 2, st); s.ell(36, 28, 3, 2, st); s.line(32, 29, 29, 23, st); s.line(32, 29, 36, 24, st); }),

  /* sunbloom grayling: one skewer of grilled grayling chunks between yellow sunbloom flowers */
  grayling_sunbloom: () => layers(
    s => rod(s, 4, 60, 60, 10, 2.6, rp('#c8a070')),
    s => { const g = rp('#c8925a'), skin = rp('#9a9aac'); for (const [x, y] of [[15, 50], [37, 31]]) { s.ell(x, y, 7, 6, g); s.ell(x - 2, y - 4, 5, 2, skin); } },
    flat(s => { for (const [x, y] of [[15, 50], [37, 31]]) for (const d of [-3, 0, 3]) for (let j = -3; j <= 3; j++) s.fix(Math.round(x + d - j * .5), Math.round(y + j + 1), '#6a3a18'); }),
    s => { const p = rp('#ffd23a', { gl: .8 }), c = rp('#9a5a2a'); for (const [x, y] of [[26, 41], [48, 21]]) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; s.ell(x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, 2.4, 2.4, p); } s.ell(x, y, 2.6, 2.6, c); } },
    flat(s => dots(s, [[25, 40, '#d8a05a'], [47, 20, '#d8a05a'], [58, 11, '#e8d0a0'], [59, 10, '#f0e0b8'], [12, 46, '#e8c090'], [34, 27, '#e8c090']]))),

  /* marsh puffer broth: a pale bowl with a blue band, green broth, the little puffer floating, spring onion */
  puffer_broth: () => layers(
    s => bowl(s, { cy: 33, rx: 26, ry: 8, d: 19, clay: '#e8e0cc', food: '#8ab05a', band: '#4a7ab8', rimLift: .3 }),
    s => { s.ell(31, 32, 8, 6, rp(cookedCol('#c8b060', .25))); s.poly([[39, 30], [44, 27], [44, 35], [39, 34]], rp('#b89a48')); s.ell(30, 26, 2, 1.4, rp('#b89a48')); },
    flat(s => { for (let a = 0; a < 14; a++) { const t = a / 14 * Math.PI * 2, x = Math.round(31 + Math.cos(t) * 9), y = Math.round(32 + Math.sin(t) * 7); if (y < 36) s.fix(x, y, '#e8e0a0'); }
      for (const [x, y] of [[28, 31], [33, 33], [30, 34], [27, 29]]) s.fix(x, y, '#6a7a2a'); s.fix(25, 30, '#1e1418'); s.fix(25, 29, '#fffaf0');
      for (const [cx, cy] of [[15, 34], [45, 36], [20, 37]]) for (let a = 0; a < 10; a++) { if (a === 2) continue; s.fix(Math.round(cx + Math.cos(a / 10 * 6.28) * 2.2), Math.round(cy + Math.sin(a / 10 * 6.28) * 1.2), a < 5 ? '#4e9a40' : '#8ad068'); } }),
    steam([18, 24, 15], [42, 24, 17], [34, 20, 10])),

  /* bog ray wraps: two rolled flatbreads on a board, cabbage and ray showing at the open ends, tied with chives */
  ray_wraps: () => layers(s => board(s, { x0: 4, x1: 50, y0: 44, y1: 55 }),
    s => rod(s, 8, 38, 46, 26, 11, rp('#e0c890')),
    s => { s.ell(46, 26, 3.4, 5.6, rp('#6ab04a')); s.ell(46, 26, 1.8, 3, rp(cookedCol('#c8a8a0', .2))); },
    s => rod(s, 14, 50, 52, 40, 11, rp('#d8bc80')),
    s => { s.ell(52, 40, 3.4, 5.6, rp('#6ab04a')); s.ell(52, 40, 1.8, 3, rp(cookedCol('#c8a8a0', .2))); },
    flat(s => { for (const [x, y] of [[26, 32], [32, 45]]) for (let j = -5; j <= 5; j++) s.fix(x + Math.round(j * .3), y + j, j % 2 ? '#3a7a2e' : '#5aa84a');
      for (const [x, y] of [[16, 33], [22, 31], [38, 28], [20, 47], [40, 41], [28, 46]]) { s.fix(x, y, '#b0803a'); s.fix(x + 1, y, '#c8984a'); } dots(s, [[12, 33, '#fff4d8'], [13, 33, '#fff4d8'], [18, 45, '#f8ecc8']]); })),

  /* ember-roast cinderfish: an iron skillet with a wooden handle, the red fish and pumpkin roasting over glowing embers */
  cinder_roast: () => layers(
    s => rod(s, 48, 46, 62, 58, 4, rp('#5a3a24')),
    s => s.ell(28, 44, 25, 13, rp('#4a4650')),
    s => s.ell(28, 43, 21, 10, rp('#2e2a34'), { flat: true }),
    flat(s => { for (const [x, y] of [[12, 46], [18, 50], [40, 49], [44, 44], [30, 51], [10, 41]]) { s.fix(x, y, y % 2 ? '#ff8a3a' : '#ffb04a'); s.fix(x + 1, y, '#c84a1a'); } }),
    s => { const o = { x0: 14, x1: 44, cy: 42, H: 6.6, back: cookedCol('#d8603a', .25), belly: '#f09a5a', fin: '#a83a1a' }; fishFace(s, o, fish(s, o), [.32, .5, .68]); },
    s => { const p = rp('#e8782a'); for (const [x, y] of [[12, 49], [38, 50], [44, 39]]) s.ell(x, y, 3, 2.4, p); },
    flat(s => dots(s, [[11, 48, '#ffb060'], [37, 49, '#ffb060'], [43, 38, '#ffb060'], [6, 37, '#9a96a8'], [7, 36, '#b8b4c4'], [22, 28, '#ff8a3a'], [34, 27, '#ffcf5a'], [28, 25, '#ff8a3a']])),
    steam([24, 26, 12], [33, 24, 14])),

  /* basaltjaw and melon: a black basalt slab, fanned slices of fish and crescents of moonmelon, a mint leaf */
  basalt_melon: () => layers(
    s => { s.poly([[4, 40], [56, 35], [61, 44], [9, 50]], rp('#3e3e46')); s.poly([[9, 50], [61, 44], [61, 51], [9, 58]], rp('#2e2e36')); s.poly([[4, 40], [9, 50], [9, 58], [4, 48]], rp('#34343c')); },
    flat(s => dots(s, [[14, 44, '#26262c'], [22, 41, '#26262c'], [44, 39, '#26262c'], [50, 42, '#26262c'], [30, 46, '#26262c'], [20, 54, '#1e1e24'], [40, 52, '#1e1e24'], [54, 48, '#1e1e24'], [10, 41, '#6a6a74'], [11, 41, '#6a6a74']])),
    ...[[12, 42], [17, 40.5], [22, 39]].map(([x, y]) => s => { const f = rp('#e8946a'); s.ell(x, y, 5, 3.6, f); }),
    flat(s => { for (const [x, y] of [[12, 42], [17, 40.5], [22, 39]]) { s.line(x - 2, y - 1, x + 2, y - 2, null, '#fbd8c0'); s.line(x - 3, y + 1, x + 1, y, null, '#f8c8a8'); } }),
    ...[[36, 39], [45, 38], [54, 37]].map(([x, y]) => s => { const r = rp('#4a8a5a'), m = rp('#a8c8f0'); s.ell(x, y, 6, 6, r); each((X, Y) => { if (Y + .5 < y) s.erase(X, Y); }); s.ell(x, y, 4.4, 4.6, m); each((X, Y) => { if (Y + .5 < y) s.erase(X, Y); }); s.rect(x - 6, y - 1, 13, 1, m); }),
    flat(s => { for (const [x, y] of [[36, 39], [45, 38], [54, 37]]) { s.fix(x - 2, y + 1, '#2a4a7a'); s.fix(x + 1, y + 1, '#2a4a7a'); s.fix(x - 3, y - 1, '#eef4ff'); s.fix(x - 2, y - 1, '#eef4ff'); } }),
    s => { const g = rp('#5ab06a'); s.ell(28, 34, 3, 2, g); s.ell(31, 32, 2.4, 1.6, g); }),

  /* storm ray skewers: two crossed skewers of storm ray and starfruit stars, a crackle of lightning */
  storm_skewers: () => layers(
    s => rod(s, 6, 58, 58, 16, 2.6, rp('#c8a070')), s => rod(s, 6, 16, 58, 58, 2.6, rp('#b89060')),
    s => { const r = rp(cookedCol('#7a9ac8', .2)); for (const [x, y] of [[14, 51], [46, 26], [14, 22], [46, 50]]) s.ell(x, y, 5.6, 4.6, r); },
    flat(s => { for (const [x, y] of [[14, 51], [46, 26], [14, 22], [46, 50]]) for (const d of [-2, 2]) for (let j = -3; j <= 3; j++) s.fix(Math.round(x + d - j * .5), y + j, '#3a3a5a'); }),
    s => { const st = rp('#ffe878', { gl: .8 }); for (const [x, y] of [[30, 37], [22, 44], [38, 30]]) { s.ell(x, y, 2.6, 2.6, st); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; s.line(x, y, Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 5), st); } } },
    flat(s => { for (const [x, y] of [[30, 37], [22, 44], [38, 30]]) { s.fix(x, y, '#a87a20'); s.fix(x + 1, y, '#c89a30'); } for (const [x, y] of [[48, 4], [46, 6], [47, 7], [45, 9], [44, 11], [46, 10], [44, 13]]) s.fix(x, y, '#fff6a0'); s.fix(47, 6, '#ffffff'); s.fix(45, 10, '#ffffff'); dots(s, [[10, 13, '#fff6a0'], [11, 12, '#ffffff'], [54, 13, '#c8e0ff']]); })),

  /* ghostfin supper: a pale pie in a blue dish, a pastry fish laid on the crust with a glowing eye, ghostly wisps */
  ghostfin_supper: () => layers(
    s => pieDish(s, { cy: 40, rx: 27, ry: 10, h: 9, tin: '#4a6aa8' }),
    s => { const c = rp('#e4dcf0'); s.ell(32, 40, 26, 10, c); crimp(s, 32, 40, 25, 9.4, c, 30); for (const [x, y] of [[14, 41], [50, 42], [22, 45], [44, 45]]) s.ell(x, y, 2, 1, rp('#b8aed8'), { flat: true }); },
    s => { const p = rp('#a098cc'); s.ell(33, 39, 10, 4, p); s.poly([[23, 39], [16, 35], [17, 39], [16, 43]], p); s.poly([[29, 35], [33, 32], [38, 35]], p); },
    flat(s => { for (const x of [28, 32, 36]) for (let j = -2; j <= 2; j++) s.fix(x - Math.abs(j), 39 + j, '#9890c0'); s.fix(40, 38, '#6ad0ff'); s.fix(41, 38, '#b8f0ff'); s.fix(40, 39, '#3a90d0');
      for (const [x, y] of [[14, 42], [50, 43], [24, 45], [44, 44]]) { s.fix(x, y, '#8a80b0'); s.fix(x + 1, y, '#8a80b0'); } dots(s, [[13, 35, '#ffffff'], [14, 34, '#ffffff']]); }),
    flat(s => { for (const [x0, y0, n] of [[22, 29, 14], [34, 27, 18], [45, 30, 12]]) for (let i = 0; i < n; i++) { if (i % 4 === 3) continue; s.fix(x0 + Math.round(Math.sin((i + x0) / 2.2) * 1.8), y0 - i, i < n / 2 ? '#a8e8ff' : '#6ab0e0'); } }))
};
for (const id of Object.keys(BIG)) if (Q.data.ITEMS[id] && !A.ITEM_BIG[id]) A.ITEM_BIG[id] = BIG[id];
})();
