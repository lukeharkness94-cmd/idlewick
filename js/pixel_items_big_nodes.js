/* Idlewick pixel art: gathering subjects on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64";
   AGENTS.md, Draw gameplay subjects on a 64 x 64 source; js/pixel_items_big.js A.NODE_BIG). Woodcutting's trees,
   Mining's ore rocks, Thieving's marks and Athleticism's eighteen stations, each the same subject and colours as its
   older drawing (js/pixel_nodes.js, js/pixel_creatures.js, js/work_rig.js), drawn afresh with the detail 64 px allows:
   bark furrows and leaf scallops, faceted crystals and veins, chibi faces, stitching, rivets and rope.
   The bosses' look: light from the top left, five-step ramps, round forms sphere-lit, and every part drawn on its own
   layer and outlined there in its material's darkest colour. A card shows the picture at 1x, so each subject's real
   size is drawn inside the canvas: a big tree fills it, hazel and elder are shrubs, flax a low clump; everything stands
   on the ground line (row 61) with clear space round it. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.NODE_BIG) return;
const { Spr, ramp, mix, sphere } = A, rp = (c, o) => ramp(c, o), N = 64, G = 61;

/* ---------- the kit ---------- */
/* a deterministic hash in [0, 1) */
const hh = (x, y, k = 0) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 1442695041)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const lvl = v => Math.max(1, Math.min(4, v));
/* layers: each drawn and outlined on its own, later ones on top; { f, outline: false } for fixed details (glints,
   sparks, embers); { f, clip: true } keeps only what lands on the layers below (ore inside its rock) */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined);
    c.forEach((v, i) => { if (v && (!l.clip || out[i])) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const flat = f => ({ f, outline: false });
const clip = f => ({ f, clip: true });
const dots = (s, pts) => pts.forEach(([x, y, c]) => s.fix(x, y, c));
/* a tapering stroke from (x0, y0) to (x1, y1), w0 wide at the start and w1 at the end, lit along its top-left side */
function rod(s, x0, y0, x1, y1, w0, m, w1 = w0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = (nx + ny < 0) ? 1 : -1;
  each((x, y) => { const px = x + .5 - x0, py = y + .5 - y0, t = (px * dx + py * dy) / (L * L); if (t < -.02 || t > 1.02) return; const d = px * nx + py * ny, w = (w0 + (w1 - w0) * Math.max(0, Math.min(1, t))) / 2; if (Math.abs(d) > w) return;
    const k = d * up / w; s.tone(x, y, m, k > .35 ? 3 : k < -.4 ? 1 : 2); });
}
/* a rope: a one-pixel fixed line with a lighter twist every other pixel */
const rope = (s, x0, y0, x1, y1, c = '#c8a878', d = '#8a6a48') => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.fix(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i % 2 ? c : d); };

/* ================= Trees ================= */
/* a trunk from the ground to y0: widths at the foot and the top, a sway, lit as a cylinder from the left; bark styles:
   furrow (ridged), smooth, plate (pine and cedar), ring (palm) */
function trunk(s, o) {
  const { cx, wb, wt, y0, y1 = G, bark: b, sway = () => 0, style = 'furrow', seed = 1 } = o;
  for (let y = y1; y >= y0; y--) { const t = (y1 - y) / Math.max(1, y1 - y0), w = wb + (wt - wb) * Math.sqrt(t), L = cx + sway(y) - w / 2;
    for (let x = Math.floor(L); x < Math.ceil(L + w); x++) { const u = (x + .5 - L) / w; if (u < 0 || u > 1) continue; const nx = u * 2 - 1;
      let lv = nx < -.55 ? 3 : nx < .3 ? 2 : 1; if (nx < -.8 && hh(x, y, seed) < .45) lv = 4;
      if (style === 'furrow') { const k = Math.max(2, Math.round(w / 3.2)), f = ((u * k + Math.sin(y / 4.5 + u * 5) * .18 + hh(Math.floor(u * k), y >> 2, seed) * .12) % 1 + 1) % 1; if (f < .24 && nx > -.9) lv = Math.max(1, lv - 1); }
      if (style === 'plate') { if (hh(Math.floor(u * 3 + (y >> 2) % 2 * .5), y >> 2, seed) < .3 && (y % 4 === 0 || hh(x, y, seed + 3) < .2)) lv = Math.max(1, lv - 1); }
      if (style === 'ring' && y % 3 === 0) lv = Math.max(1, lv - 1);
      s.tone(x, y, b, lv); } }
}
/* root flare at the foot */
const roots = (s, cx, w, b, spread = 6) => { for (const d of [-1, 1]) { rod(s, cx + d * (w / 2 - 1.5), G - spread - 1, cx + d * (w / 2 + spread), G + .5, 4, b, 2); rod(s, cx + d * (w / 2 - 3), G - spread / 2, cx + d * (w / 2 + spread * .4), G + .5, 3, b, 2); } };
/* a leafy clump: a bumpy ellipse lit as a sphere */
function clump(s, cx, cy, rx, ry, m, seed = 0, bump = .1, lobes = 7) {
  each((x, y) => { const X = (x + .5 - cx) / rx, Y = (y + .5 - cy) / ry, d = Math.hypot(X, Y); if (d > 1 + bump) return; const a = Math.atan2(Y, X), r = 1 + bump * (Math.sin(a * lobes + seed) * .7 + Math.sin(a * (lobes * 2 + 1) + seed * 3) * .3); if (d > r) return;
    s.tone(x, y, m, sphere(X * .92, Y * .92)); });
}
const clumps = (s, list, m, seed = 0, bump = .1) => list.forEach(([x, y, a, b], i) => clump(s, x, y, a, b, m, seed + i * 1.7, bump));
/* leaves: a scalloped texture over a material's lit pixels (a shadow under each leaf, a glint on its tip) */
function leaves(s, m, seed = 0, W = 5, H = 4) {
  each((x, y) => { const p = s.at(x, y); if (!p || p.r !== m || p.lv == null) return; const row = Math.floor(y / H), off = (row % 2) * (W >> 1) + Math.floor(hh(row, 7, seed) * W), c = ((x + off) % W + W) % W, r = ((y % H) + H) % H; let lv = p.lv;
    if (r === H - 1 && c > 0 && c < W - 1 && lv <= 3 && lv >= 2) lv -= 1; else if (r === 0 && (c === (W >> 1) || c === (W >> 1) - 1) && lv === 3) lv += 1; else if (r === 0 && c === (W >> 1) && lv === 2 && hh(x, y, seed) < .5) lv += 1;
    s.tone(x, y, m, lvl(lv)); });
}
/* needles: short horizontal dashes for conifers */
function needles(s, m, seed = 0) { each((x, y) => { const p = s.at(x, y); if (!p || p.r !== m || p.lv == null) return; const c = ((x + (y % 2) * 2 + Math.floor(hh(y, 3, seed) * 4)) % 4 + 4) % 4; let lv = p.lv; if (c === 3) lv -= 1; else if (c === 0 && y % 2 === 0 && lv >= 2) lv += 1; s.tone(x, y, m, lvl(lv)); }); }
/* a little ground under a tree: soil and grass blades */
const turf = (cx, w, grass = '#5a8a3e', soil = '#6a4a30') => s => { s.ell(cx, G + .5, w, 2, rp(soil), { flat: true }); const g = rp(grass);
  for (let i = 0; i < w * 1.4; i++) { const x = Math.round(cx - w + 1 + i * (2 * w - 2) / (w * 1.4)), h = 1 + Math.floor(hh(i, 5, w) * 3); for (let j = 0; j < h; j++) s.dot(x + (j === h - 1 && i % 2 ? 1 : 0), G - j, g); } };
/* fixed sparkle: a plus of colour c round a white core */
const spark = (s, x, y, c, big) => { s.fix(x, y, '#ffffff'); s.fix(x - 1, y, c); s.fix(x + 1, y, c); s.fix(x, y - 1, c); s.fix(x, y + 1, c); if (big) { const d = mix(c, '#000000', .3); s.fix(x - 2, y, d); s.fix(x + 2, y, d); s.fix(x, y - 2, d); s.fix(x, y + 2, d); } };

const TREE = {
  /* a plain broadleaf: a straight trunk, two limbs, a round crown of overlapping clumps */
  normal: () => { const L = rp('#5f9a45'), Dp = rp('#3f6f3c'), b = rp('#7a5236');
    return layers(turf(32, 13),
      s => { trunk(s, { cx: 32, wb: 10, wt: 6, y0: 30, bark: b, seed: 1 }); roots(s, 32, 10, b, 5); rod(s, 31, 38, 16, 26, 4, b, 2); rod(s, 33, 36, 48, 24, 4, b, 2); },
      s => { clumps(s, [[32, 21, 27, 16], [11, 33, 9, 7], [53, 31, 9, 7]], Dp, 1); leaves(s, Dp, 1); },
      s => { clumps(s, [[21, 15, 12, 9], [42, 13, 13, 9], [32, 27, 13, 8], [13, 29, 7, 5], [51, 26, 7, 5], [32, 7, 9, 5]], L, 2); leaves(s, L, 2); },
      flat(s => dots(s, [[17, 11, '#c8e890'], [18, 10, '#c8e890'], [38, 8, '#c8e890'], [28, 4, '#c8e890'], [29, 4, '#c8e890']]))); },
  /* the oak: a thick, gnarled trunk with a knot hole under a broad low crown, acorns in it */
  oak: () => { const L = rp('#6a9a3e'), Dp = rp('#41683a'), b = rp('#6e4a30');
    return layers(turf(32, 17),
      s => { trunk(s, { cx: 32, wb: 15, wt: 9, y0: 30, bark: b, seed: 3, sway: y => Math.sin(y / 6) * .8 }); roots(s, 32, 15, b, 8); rod(s, 29, 38, 9, 26, 6, b, 3); rod(s, 35, 37, 56, 25, 6, b, 3); rod(s, 32, 33, 31, 18, 5, b, 3); },
      s => { s.ell(30, 46, 1.6, 2.4, rp('#2e1e14'), { flat: true }); },
      s => { clumps(s, [[32, 20, 30, 15], [5, 30, 6, 6], [59, 28, 5, 6]], Dp, 4); leaves(s, Dp, 4); },
      s => { clumps(s, [[13, 19, 11, 8], [32, 12, 13, 9], [50, 17, 11, 8], [20, 28, 11, 6], [44, 28, 11, 6], [5, 26, 4, 4], [59, 24, 4, 4]], L, 5); leaves(s, L, 5); },
      flat(s => { for (const [x, y] of [[14, 27], [44, 22], [30, 18], [53, 30], [22, 13]]) { s.fix(x, y, '#5a3a1a'); s.fix(x + 1, y, '#7a5a2a'); s.fix(x, y + 1, '#c89a4a'); s.fix(x + 1, y + 1, '#e0b86a'); s.fix(x, y + 2, '#a8783a'); s.fix(x + 1, y + 2, '#c89a4a'); } })); },
  /* the willow: a leaning trunk, a dome, and curtains of hanging leafy strands */
  willow: () => { const L = rp('#9ab86a'), Dp = rp('#5f8848'), b = rp('#6a604a');
    return layers(turf(32, 16, '#6a9a4a'),
      s => { trunk(s, { cx: 31, wb: 11, wt: 6, y0: 16, bark: b, seed: 5, sway: y => Math.sin(y / 9) * 2 }); roots(s, 31, 11, b, 6); },
      s => { clump(s, 32, 14, 24, 11, Dp, 2, .08);
        for (let x = 6; x <= 58; x++) { if (x >= 26 && x <= 36 && x % 3) continue; if (x % 3 === 2) continue; const end = 30 + Math.round((26 - Math.abs(x - 32)) * .85) + Math.round(hh(x, 1, 4) * 5), sw = x < 32 ? -1 : 1;
          for (let y = 16; y <= end; y++) s.tone(x + (y > end - 5 ? sw * ((y - end + 5) >> 2) : 0), y, Dp, (y + x) % 4 === 0 ? 1 : 2); } },
      s => { clumps(s, [[22, 11, 12, 7], [42, 11, 12, 7], [32, 6, 10, 5]], L, 6); leaves(s, L, 6, 4, 3);
        for (let x = 9; x <= 55; x += 3) { if (x > 24 && x < 40) continue; const end = 24 + Math.round((24 - Math.abs(x - 32)) * .6) + Math.round(hh(x, 2, 4) * 6);
          for (let y = 14; y <= end; y++) s.tone(x, y, L, y % 3 === 0 ? 3 : 2); } }); },
  /* the maple: a round crown in autumn orange with gold lights, leaves falling */
  maple: () => { const L = rp('#e0702e'), Dp = rp('#a8402a'), b = rp('#5e4030');
    return layers(turf(32, 13, '#6a8a3a'),
      s => { trunk(s, { cx: 32, wb: 9, wt: 5, y0: 30, bark: b, seed: 7 }); roots(s, 32, 9, b, 5); rod(s, 31, 38, 18, 28, 4, b, 2); rod(s, 33, 37, 46, 28, 4, b, 2); },
      s => { clumps(s, [[32, 21, 27, 17]], Dp, 7); leaves(s, Dp, 7); },
      s => { clumps(s, [[20, 14, 12, 10], [43, 12, 12, 10], [32, 26, 15, 9], [10, 28, 8, 6], [54, 27, 8, 6], [31, 6, 9, 5]], L, 8); leaves(s, L, 8); },
      flat(s => { for (const [x, y] of [[17, 9], [22, 12], [38, 6], [44, 9], [27, 20], [33, 22], [14, 25], [50, 23]]) { s.fix(x, y, '#ffd070'); s.fix(x + 1, y, '#f0a840'); s.fix(x, y + 1, '#f0a840'); }
        for (const [x, y] of [[8, 42], [55, 45], [14, 51], [49, 39], [44, 55]]) { s.fix(x, y, '#f0a840'); s.fix(x + 1, y, '#e0702e'); s.fix(x, y + 1, '#c0502a'); }
        for (const [x, c] of [[17, '#e0702e'], [21, '#f0a840'], [42, '#c0502a'], [46, '#e0702e'], [24, '#a8402a']]) { s.fix(x, G, c); s.fix(x + 1, G, c); } })); },
  /* the yew: dark, dense and conical, red berries, a short russet trunk */
  yew: () => { const L = rp('#2f6a4e'), Dp = rp('#1e4a3a'), b = rp('#7a3e2e');
    return layers(turf(32, 13, '#4a7a3e'),
      s => { trunk(s, { cx: 32, wb: 12, wt: 8, y0: 44, bark: b, seed: 9, style: 'plate' }); roots(s, 32, 12, b, 5); },
      s => { clumps(s, [[32, 10, 9, 7], [32, 20, 16, 9], [32, 31, 23, 10], [32, 40, 26, 7]], Dp, 10, .12); leaves(s, Dp, 10, 4, 3); },
      s => { clumps(s, [[29, 9, 6, 5], [27, 19, 11, 6], [25, 30, 15, 7], [24, 39, 16, 4], [44, 36, 8, 4]], L, 11, .12); leaves(s, L, 11, 4, 3); },
      flat(s => { for (const [x, y] of [[16, 34], [40, 24], [28, 40], [47, 39], [33, 14], [12, 41], [22, 26], [37, 33], [52, 42]]) { s.fix(x, y, '#ff6a78'); s.fix(x + 1, y, '#d8304a'); s.fix(x, y + 1, '#a8203a'); s.fix(x + 1, y + 1, '#7a1028'); } })); },
  /* the magic tree: a twisting violet trunk, a lilac crown, motes of light */
  magic: () => { const L = rp('#8a70d8'), Dp = rp('#4e3a96'), b = rp('#4a3a7a');
    return layers(turf(32, 12, '#5a6aa8', '#3a3060'),
      s => { trunk(s, { cx: 31, wb: 9, wt: 5, y0: 24, bark: b, style: 'smooth', seed: 11, sway: y => Math.sin(y / 5) * 3.2 }); roots(s, 31, 9, b, 5); rod(s, 30, 30, 18, 22, 3, b, 2); rod(s, 33, 28, 46, 20, 3, b, 2); },
      s => { clumps(s, [[32, 20, 24, 16]], Dp, 12, .14); leaves(s, Dp, 12); },
      s => { clumps(s, [[22, 17, 11, 9], [42, 17, 11, 9], [32, 8, 11, 7], [32, 27, 13, 6], [32, 2, 4, 3]], L, 13, .14); leaves(s, L, 13); },
      flat(s => { for (const [x, y] of [[20, 13], [41, 10], [32, 18], [48, 21], [16, 24], [28, 6]]) spark(s, x, y, '#e0c8ff');
        for (const [x, y] of [[6, 14], [58, 18], [5, 38], [57, 44], [50, 4], [12, 50], [52, 54]]) { s.fix(x, y, '#d8c0ff'); s.fix(x, y + 1, '#8a70d8'); }
        s.fix(31, 44, '#f0e0ff'); s.fix(32, 44, '#c8a8ff'); s.fix(31, 45, '#a888ff'); })); },
  /* the birch: a tall, slim white trunk with black marks, small bright clumps, catkins */
  birch: () => { const L = rp('#a8cc5a'), Dp = rp('#6f9a3e'), b = rp('#e8e2d2', { lo: .42 }), sway = y => (y < 34 ? (34 - y) * .06 : 0);
    return layers(turf(32, 10),
      s => { trunk(s, { cx: 31, wb: 7, wt: 3, y0: 4, bark: b, style: 'smooth', seed: 13, sway }); rod(s, 31, 40, 19, 28, 2, b, 1); rod(s, 32, 32, 45, 20, 2, b, 1); rod(s, 32, 46, 42, 40, 2, b, 1); },
      flat(s => { for (let y = 8; y < 60; y += 2) { if (hh(1, y, 13) > .42) continue; const w = 7 - 4 * Math.sqrt((G - y) / (G - 4)), L0 = 31 + sway(y) - w / 2, a = Math.ceil(L0 + hh(2, y, 13) * w * .45), n = 1 + Math.floor(hh(3, y, 13) * 3);
        for (let i = 0; i < n; i++) if (a + i < L0 + w - .5) s.fix(a + i, y, i ? '#4a4440' : '#2e2a2a'); } }),
      s => { clumps(s, [[18, 24, 9, 7], [46, 17, 9, 7], [32, 8, 8, 6], [44, 36, 6, 5], [19, 38, 5, 4]], Dp, 14); leaves(s, Dp, 14, 4, 3); },
      s => { clumps(s, [[16, 21, 6, 5], [44, 14, 6, 5], [30, 5, 5, 4], [42, 33, 4, 3], [18, 35, 3, 3]], L, 15); leaves(s, L, 15, 4, 3); },
      flat(s => { for (const [x, y] of [[12, 28], [24, 30], [52, 23], [38, 12], [48, 40]]) for (let i = 0; i < 3; i++) s.fix(x, y + i, i === 2 ? '#8a7a30' : '#d8c860'); })); },
  /* the gloomwood: a dark, writhing trunk with a hollow that watches, purple crown dripping moss */
  gloomwood: () => { const L = rp('#5a4a82'), Dp = rp('#32285a'), b = rp('#3e2e4e'), moss = rp('#4a5a3a');
    return layers(turf(32, 14, '#3a4a3a', '#2a2030'),
      s => { trunk(s, { cx: 31, wb: 11, wt: 6, y0: 22, bark: b, seed: 15, sway: y => Math.sin(y / 4) * 2.6 }); roots(s, 31, 11, b, 7); rod(s, 29, 32, 11, 22, 4, b, 2); rod(s, 11, 22, 6, 30, 2, b); rod(s, 33, 30, 52, 20, 4, b, 2); rod(s, 52, 20, 58, 26, 2, b); },
      s => { clumps(s, [[18, 15, 15, 9], [46, 13, 15, 9], [32, 8, 14, 7]], Dp, 16, .15); leaves(s, Dp, 16); },
      s => { clumps(s, [[18, 12, 11, 6], [45, 10, 11, 6], [32, 5, 10, 4]], L, 17, .15); leaves(s, L, 17);
        for (const [x, len] of [[6, 12], [11, 17], [17, 10], [24, 8], [40, 9], [47, 16], [53, 12], [58, 9]]) for (let y = 20; y < 20 + len; y++) s.tone(x + ((y >> 2) % 2), y, moss, y % 3 ? 2 : 1); },
      s => { s.ell(32, 42, 4, 5.5, rp('#1a1020'), { flat: true }); },
      flat(s => { dots(s, [[30, 41, '#ffe07a'], [31, 41, '#ffe07a'], [33, 41, '#ffe07a'], [34, 41, '#ffe07a'], [30, 42, '#c88a20'], [31, 42, '#c88a20'], [33, 42, '#c88a20'], [34, 42, '#c88a20']]);
        for (const [x, y] of [[14, 8], [48, 6], [31, 2], [53, 30], [9, 32]]) s.fix(x, y, '#c89aff'); })); },
  /* hazel: a coppiced shrub, straight rods fanning from a stool, round leaves, cobnuts and catkins */
  hazel: () => { const L = rp('#7aaa50'), Dp = rp('#4e7a3c'), b = rp('#8a6a44');
    return layers(turf(32, 14),
      s => { s.ell(32, 59, 9, 3, b); for (const [x1, y1] of [[13, 40], [19, 31], [27, 27], [37, 27], [45, 31], [51, 40]]) rod(s, 32 + (x1 - 32) * .2, 58, x1, y1, 3, b, 2); },
      s => { clumps(s, [[17, 40, 10, 8], [47, 40, 10, 8], [32, 34, 14, 9], [24, 49, 8, 6], [41, 49, 8, 6]], Dp, 18); leaves(s, Dp, 18, 6, 4); },
      s => { clumps(s, [[17, 37, 7, 5], [46, 37, 7, 5], [31, 31, 9, 6], [24, 47, 5, 4], [40, 46, 5, 4]], L, 19); leaves(s, L, 19, 6, 4); },
      s => { const n = rp('#b88a4a'); for (const [x, y] of [[13, 44], [28, 40], [45, 46], [38, 37], [21, 52]]) s.ell(x, y, 2, 2, n); },
      flat(s => { for (const [x, y] of [[13, 44], [28, 40], [45, 46], [38, 37], [21, 52]]) { s.fix(x - 1, y - 2, '#7aaa50'); s.fix(x, y - 3, '#9ac868'); }
        for (const [x, y] of [[20, 27], [33, 24], [52, 33], [11, 33]]) for (let i = 0; i < 4; i++) s.fix(x + (i > 2 ? 1 : 0), y + i, i === 3 ? '#a88a30' : i % 2 ? '#d8c050' : '#f0e070'); })); },
  /* the ash: tall and open, a pale trunk forking into upswept limbs, airy clumps, bunches of keys */
  ash: () => { const L = rp('#8ab868'), Dp = rp('#5a8a4c'), b = rp('#a8a294');
    return layers(turf(32, 11),
      s => { trunk(s, { cx: 32, wb: 9, wt: 5, y0: 26, bark: b, seed: 21 }); roots(s, 32, 9, b, 5); rod(s, 31, 32, 14, 14, 4, b, 2); rod(s, 33, 30, 50, 10, 4, b, 2); rod(s, 32, 28, 30, 6, 3, b, 2); rod(s, 33, 38, 44, 28, 2, b, 1); },
      s => { clumps(s, [[13, 15, 10, 8], [50, 11, 10, 8], [29, 7, 10, 6], [44, 27, 7, 5], [16, 30, 6, 5]], Dp, 22, .14); leaves(s, Dp, 22, 6, 3); },
      s => { clumps(s, [[11, 12, 7, 5], [48, 8, 7, 5], [27, 5, 7, 4], [42, 24, 5, 3.5], [15, 27, 4, 3]], L, 23, .14); leaves(s, L, 23, 6, 3); },
      flat(s => { for (const [x, y] of [[17, 19], [46, 16], [24, 11], [38, 30]]) { for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2]]) s.fix(x + dx, y + dy, dy === 2 ? '#a8884a' : '#d8b878'); } })); },
  /* the palm: a curving ringed trunk, fronds fanning from the top, coconuts */
  palm: () => { const L = rp('#6aa848'), Dp = rp('#457a3a'), b = rp('#a88a58');
    const cx = 40, cy = 12, sway = y => Math.pow((G - y) / (G - 12), 1.7) * 14;
    const frond = (s, dx, dy, m, n = 26) => { for (let i = 0; i <= n; i++) { const t = i / n, x = cx + dx * t, y = cy + dy * t + t * t * 9 - Math.sin(t * Math.PI) * (dy < 0 ? 4 : 1), w = Math.max(1, Math.round(3.4 * Math.sin(t * Math.PI) + .6));
      for (let k = -w; k <= w; k++) { const px = Math.round(x + (Math.abs(dy) > Math.abs(dx) ? k * .6 : 0)), py = Math.round(y + k * (Math.abs(dx) >= Math.abs(dy) ? .55 : .2)); s.tone(px, py, m, k < 0 ? 3 : k === 0 ? 2 : (i % 3 === 0 ? 1 : 2)); } } };
    return layers(turf(30, 11, '#7a9a4a', '#c8a870'),
      s => { trunk(s, { cx: 26, wb: 8, wt: 6, y0: 12, bark: b, style: 'ring', seed: 25, sway }); s.poly([[20, G + 1], [24, G - 4], [24, G + 1]], b); },
      s => { for (const [dx, dy] of [[-26, 8], [22, 12], [-18, 22]]) frond(s, dx, dy, Dp); },
      s => { s.ell(38, 16, 3, 3, rp('#6a4a2a')); s.ell(43, 17, 3, 3, rp('#7a5a32')); s.ell(40, 20, 2.6, 2.6, rp('#6a4a2a')); },
      s => { for (const [dx, dy] of [[-22, -6], [20, -8], [2, -11], [24, 4], [-12, 14]]) frond(s, dx, dy, L, 22); },
      flat(s => dots(s, [[37, 15, '#c8a070'], [42, 16, '#c8a070'], [39, 19, '#a8804a']]))); },
  /* the cedar: a tall russet trunk and broad, flat tiers of foliage */
  cedar: () => { const L = rp('#3f7a52'), Dp = rp('#26553a'), b = rp('#8a4a30'), T = [[9, 9, 9], [19, 16, 15], [29, 23, 21], [39, 27, 25]];
    return layers(turf(32, 12, '#4a7a3e'),
      s => { trunk(s, { cx: 32, wb: 10, wt: 4, y0: 4, bark: b, style: 'plate', seed: 27 }); roots(s, 32, 10, b, 6); },
      s => { for (const [y, l, r] of T) { clump(s, 32 - l / 2, y + 2, l / 2 + 5, 4, Dp, y, .12, 9); clump(s, 32 + r / 2, y + 2, r / 2 + 5, 4, Dp, y + 1, .12, 9); } needles(s, Dp, 27); },
      s => { for (const [y, l, r] of T) { clump(s, 32 - l / 2, y, l / 2 + 3, 2.6, L, y + 2, .12, 9); clump(s, 32 + r / 2 - 1, y, r / 2 + 2, 2.4, L, y + 3, .12, 9); } clump(s, 32, 4, 4, 3, L, 5); needles(s, L, 28); }); },
  /* the pine: narrow and tiered, each whorl a drooping skirt lit on its left, cones */
  pine: () => { const L = rp('#2f7050'), Dp = rp('#1e4a36'), b = rp('#6a4a30');
    return layers(turf(32, 10, '#4a7a3e'),
      s => { trunk(s, { cx: 32, wb: 7, wt: 4, y0: 40, bark: b, style: 'plate', seed: 29 }); roots(s, 32, 7, b, 4); },
      s => { for (let i = 0; i < 7; i++) { const y = 2 + i * 6, half = 5 + i * 3.2, bot = y + 11; s.poly([[32, y], [32.5 + half, bot - 1], [32 + half - 1, bot + 1], [32 + half * .45, bot - 1], [32, bot + 1], [32 - half * .45, bot - 1], [32 - half + 1, bot + 1], [31.5 - half, bot - 1]], Dp); } needles(s, Dp, 29); },
      s => { for (let i = 0; i < 7; i++) { const y = 2 + i * 6, half = 5 + i * 3.2, bot = y + 11; s.poly([[32, y + 1], [32, bot - 2], [32 - half + 2, bot - 1]], L); } needles(s, L, 30); },
      s => { const c = rp('#8a5a30'); for (const [x, y] of [[20, 37], [43, 31], [26, 24], [38, 46]]) s.ell(x, y, 1.4, 2.4, c); },
      flat(s => { for (const [x, y] of [[20, 37], [43, 31], [26, 24], [38, 46]]) { s.fix(x, y - 1, '#c8904a'); s.fix(x, y + 1, '#c8904a'); } })); },
  /* the mangrove: a crown over a short trunk standing on arching stilt roots in shallow water */
  mangrove: () => { const L = rp('#5a8c4a'), Dp = rp('#3a6a3a'), b = rp('#5a4030'), w = rp('#4a7a9a');
    return layers(
      s => { s.ell(32, G + .5, 28, 2.4, w, { flat: true }); },
      s => { trunk(s, { cx: 32, wb: 8, wt: 6, y0: 22, y1: 44, bark: b, seed: 31 });
        for (const x1 of [6, 15, 24, 40, 49, 58]) for (let i = 0; i <= 50; i++) { const t = i / 50, x = 32 + (x1 - 32) * t, y = 40 + (G - 40) * t - Math.sin(t * Math.PI) * 9; s.tone(Math.round(x), Math.round(y), b, t < .5 ? 3 : 2); s.tone(Math.round(x) + (x1 > 32 ? 1 : -1) * (t < .6 ? 1 : 0), Math.round(y) + 1, b, 1); }
        for (const x of [12, 22, 42, 52]) { for (let y = 28; y < 36 + (x % 3); y++) s.tone(x, y, b, 2); } },
      s => { clumps(s, [[32, 19, 27, 11]], Dp, 32); leaves(s, Dp, 32); },
      s => { clumps(s, [[19, 15, 12, 7], [45, 15, 12, 7], [32, 10, 12, 6]], L, 33); leaves(s, L, 33); },
      flat(s => { for (const x of [10, 20, 44, 54, 30]) { s.fix(x, G, '#8ab8d8'); s.fix(x + 1, G, '#c8e0f0'); } })); },
  /* cinderbark: a charred, leafless tree split by glowing cracks, embers drifting off its twigs */
  cinderbark: () => { const b = rp('#2e2422'), E = '#ffb04a', E2 = '#e85a2a';
    return layers(turf(32, 13, '#4a3a34', '#3a2a24'),
      s => { trunk(s, { cx: 32, wb: 12, wt: 4, y0: 8, bark: b, seed: 33, sway: y => Math.sin(y / 7) * 1.4 }); roots(s, 32, 12, b, 7);
        for (const [a, c, d, e, w] of [[31, 40, 12, 26, 4], [12, 26, 6, 16, 2], [12, 26, 16, 16, 2], [33, 34, 52, 24, 4], [52, 24, 56, 14, 2], [52, 24, 60, 26, 2], [32, 22, 20, 12, 3], [20, 12, 22, 4, 2], [33, 18, 44, 8, 2], [44, 8, 48, 2, 1]]) rod(s, a, c, d, e, w, b, Math.max(1, w - 1)); },
      flat(s => { const crackL = (pts, c) => { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let j = 0; j <= n; j++) s.fix(Math.round(x0 + (x1 - x0) * j / n), Math.round(y0 + (y1 - y0) * j / n), c); } };
        crackL([[31, 58], [33, 52], [31, 46], [33, 40], [32, 33], [33, 26], [32, 20]], E2); crackL([[32, 56], [34, 52], [32, 46]], E); crackL([[33, 39], [32, 34]], E); crackL([[22, 33], [16, 29]], E2); crackL([[42, 29], [48, 26]], E2);
        for (const [x, y] of [[32, 50], [33, 44], [32, 30], [14, 22], [53, 21], [22, 9]]) s.fix(x, y, '#fff2a0');
        for (const [x, y, c] of [[8, 10, E], [24, 3, E2], [50, 6, E], [58, 18, E2], [14, 6, E], [38, 12, '#fff2a0'], [4, 20, E2], [60, 8, E]]) s.fix(x, y, c); })); },
  /* windpine: a trunk bent by the wind, its blue-green crown streaming away to the right */
  windpine: () => { const L = rp('#7aa2b4'), Dp = rp('#4e7a90'), b = rp('#8a96a6'), sway = y => Math.pow((G - y) / 45, 1.4) * 16 - 8;
    return layers(turf(24, 11, '#6a9a8a'),
      s => { trunk(s, { cx: 26, wb: 9, wt: 4, y0: 16, bark: b, seed: 35, sway }); roots(s, 18, 9, b, 5); rod(s, 22, 40, 10, 34, 2, b, 1); rod(s, 26, 32, 14, 28, 2, b, 1); rod(s, 32, 24, 52, 22, 3, b, 1); },
      s => { clumps(s, [[38, 16, 18, 7], [46, 25, 12, 5], [36, 9, 12, 5], [12, 33, 5, 3]], Dp, 36, .16); needles(s, Dp, 36); },
      s => { clumps(s, [[34, 13, 14, 5], [44, 22, 9, 3.5], [32, 7, 9, 3.5], [11, 31, 3.5, 2]], L, 37, .16); needles(s, L, 37); },
      flat(s => { for (const [x, y, n] of [[4, 10, 6], [52, 12, 7], [56, 30, 5], [2, 22, 5], [44, 40, 6]]) for (let i = 0; i < n; i++) s.fix(x + i, y + (i > n - 3 ? 1 : 0), i % 2 ? '#c8e0ea' : '#e8f4f8'); })); },
  /* wraithbark: a pale, ghostly tree hung with grey strands, two cold eyes in its bark */
  wraithbark: () => { const L = rp('#cdd6e8'), Dp = rp('#8a96b4'), b = rp('#b8b8cc');
    return layers(turf(32, 12, '#6a7a8a', '#4a4a5a'),
      s => { trunk(s, { cx: 31, wb: 10, wt: 5, y0: 18, bark: b, seed: 37, style: 'smooth', sway: y => Math.sin(y / 3.6) * 1.8 }); roots(s, 31, 10, b, 7); rod(s, 30, 30, 12, 20, 3, b, 1); rod(s, 32, 28, 52, 18, 3, b, 1); },
      s => { clumps(s, [[32, 15, 23, 10]], Dp, 38, .14); leaves(s, Dp, 38);
        for (let x = 9; x <= 55; x += 2) { if (x > 26 && x < 37) continue; const len = 14 + Math.round(hh(x, 3, 29) * 14) - Math.abs(x - 32) * .3; for (let y = 22; y < 22 + len; y++) s.tone(x + (((y + x) >> 3) % 2), y, Dp, y % 4 ? 2 : 1); } },
      s => { clumps(s, [[23, 12, 11, 6], [41, 12, 11, 6], [32, 7, 9, 4]], L, 39, .14); leaves(s, L, 39);
        for (let x = 12; x <= 52; x += 4) { if (x > 24 && x < 40) continue; const len = 8 + Math.round(hh(x, 4, 29) * 10); for (let y = 17; y < 17 + len; y++) s.tone(x + ((y >> 3) % 2), y, L, 2); } },
      flat(s => { for (const x of [27, 34]) dots(s, [[x, 40, '#4a4a68'], [x + 1, 40, '#4a4a68'], [x, 41, '#bfe8ff'], [x + 1, 41, '#8ac8f0'], [x, 42, '#6a9ad8'], [x + 1, 42, '#4a6aa8']]); dots(s, [[30, 46, '#6a6a80'], [31, 46, '#5a5a70'], [32, 46, '#6a6a80']]);
        for (const [x, y] of [[14, 8], [50, 6], [32, 2], [6, 30], [58, 34], [10, 48]]) s.fix(x, y, '#ffffff'); })); },
  /* elder: a many-stemmed shrub, arching stems, leafy mounds, flat plates of cream elderflower */
  elder: () => { const L = rp('#7a9a4e'), Dp = rp('#4e6e3c'), b = rp('#9a8a6a'), F = rp('#f2ead0'), heads = [[12, 34, 5], [31, 26, 6], [50, 33, 5], [22, 43, 4], [41, 46, 4]];
    return layers(turf(32, 16),
      s => { for (const [x0, x1, y1] of [[29, 8, 38], [30, 17, 28], [32, 31, 24], [34, 45, 28], [35, 56, 37]]) { const n = 40; for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t * t), y = Math.round(G - (G - y1) * t); s.tone(x, y, b, 3); if (t < .5) s.tone(x + 1, y, b, 1); } } },
      s => { clumps(s, [[15, 44, 12, 9], [49, 44, 12, 9], [32, 37, 15, 10]], Dp, 40); leaves(s, Dp, 40, 5, 4); },
      s => { clumps(s, [[16, 41, 8, 6], [47, 41, 8, 6], [30, 33, 10, 6]], L, 41); leaves(s, L, 41, 5, 4); },
      s => { for (const [cx, cy, w] of heads) s.ell(cx, cy, w, 2, F, { flat: true }); },
      flat(s => { for (const [cx, cy, w] of heads) { for (let i = -w + 1; i < w; i += 2) s.fix(cx + i, cy - 1, '#fffbe8'); for (let i = -w + 2; i < w; i += 3) s.fix(cx + i, cy + 1, '#d8ccaa'); s.fix(cx, cy + 3, '#5a6a3a'); } })); },
  /* wild flax: a low clump of thin stems, sky-blue five-petal flowers, a few seed bolls */
  flax: () => { const st = rp('#5e8a54'), F = rp('#7a90d8'), lt = rp('#9ab070');
    const heads = [[18, 41], [24, 36], [31, 34], [38, 37], [45, 42], [27, 44], [36, 45], [13, 47], [50, 48]];
    return layers(turf(32, 13, '#5a8a4a'),
      s => { for (const [x, y] of heads) rod(s, x, y + 2, 32 + (x - 32) * .3, G, 1.4, st); for (const [x, y] of [[21, 50], [43, 51]]) rod(s, x, y, 32 + (x - 32) * .4, G, 1.4, lt); },
      flat(s => { for (const [x, y] of [[22, 49], [42, 50], [28, 52], [36, 53]]) { s.fix(x, y, '#8ab060'); s.fix(x + 1, y - 1, '#6a9a50'); } }),
      s => { heads.forEach(([x, y], i) => { if (i === 5 || i === 6) { s.ell(x, y, 1.6, 2, rp('#b8a860')); return; } for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; s.ell(x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.6, 1.3, 1.3, F); } }); },
      flat(s => heads.forEach(([x, y], i) => { if (i === 5 || i === 6) { s.fix(x - 1, y - 1, '#e8e0a0'); return; } s.fix(x, y, '#f0e8b0'); s.fix(x - 1, y - 1, '#c8d4ff'); }))); }
};
for (const [id, f] of Object.entries(TREE)) A.NODE_BIG['wood:' + id] = f;

/* ================= Ore rocks ================= */
/* a boulder of lobes, cut into facets (the light on each lobe stepped by direction and depth), a flat foot on the
   ground line, grit and a few cracks */
const LOBES = {
  a: [[30, 38, 24, 22], [13, 49, 12, 11], [49, 47, 12, 13]],
  b: [[28, 35, 21, 25], [48, 48, 13, 13], [11, 51, 10, 9]],
  c: [[32, 43, 27, 18], [19, 30, 14, 12], [45, 32, 13, 13]],
  d: [[34, 34, 20, 26], [13, 50, 12, 10], [52, 51, 10, 9]]
};
function boulder(s, rock, shape, seed = 0) {
  const L = LOBES[shape];
  each((x, y) => { if (y > 60) return; let best = -1, X = 0, Y = 0;
    for (const [cx, cy, rx, ry] of L) { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, a = Math.atan2(ny, nx), r = 1 + .05 * Math.sin(a * 5 + cx) + .035 * Math.sin(a * 11 + cy + seed), d = Math.hypot(nx, ny) / r; if (1 - d > best) { best = 1 - d; X = nx; Y = ny; } }
    if (best < 0) return; const d = Math.hypot(X, Y), ang = Math.round(Math.atan2(Y, X) / (Math.PI / 4)) * (Math.PI / 4), ring = d < .42 ? .15 : d < .78 ? .6 : .92;
    let lv = sphere(Math.cos(ang) * ring, Math.sin(ang) * ring); if (y >= 59) lv = 1; const h = hh(x, y, 31 + seed); if (h < .035 && lv > 1) lv -= 1; else if (h > .975 && lv < 4 && lv > 1) lv += 1;
    s.tone(x, y, rock, lv); });
}
const cracks = (s, rock, paths) => { for (const pts of paths) for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let j = 0; j <= n; j++) { const x = Math.round(x0 + (x1 - x0) * j / n), y = Math.round(y0 + (y1 - y0) * j / n); if (s.at(x, y)) { s.fix(x, y, rock.out); if (s.at(x + 1, y)) s.fix(x + 1, y, rock.hi); } } } };
/* pebbles and a little grit at the foot */
const rubble = (col, grass) => s => { const r = rp(col); for (const [x, y, a] of [[5, 60, 2.4], [9, 61, 1.6], [57, 60, 2.6], [61, 61, 1.4], [27, 61, 1.4]]) s.ell(x, y, a, a * .8, r);
  if (grass) { const g = rp(grass); for (const [x, h] of [[3, 3], [4, 2], [60, 3], [59, 2], [22, 2], [40, 2], [41, 3]]) for (let j = 0; j < h; j++) s.dot(x, G - j, g); } };
/* ore pieces */
const vein = (s, pts, m, w) => { for (let i = 0; i + 1 < pts.length; i++) rod(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, m); for (const [x, y] of pts.slice(1, -1)) s.ell(x, y, w / 2, w / 2, m); };
const nodule = (s, x, y, r, m, glint) => { s.ell(x, y, r, r * .88, m); if (glint) { s.fix(Math.round(x - r * .45), Math.round(y - r * .5), glint); if (r > 2.5) s.fix(Math.round(x - r * .45) + 1, Math.round(y - r * .5), glint); } };
/* a faceted crystal standing from (x, base): a lit face on the left, a ridge, a shaded face on the right, a glint */
const crystal = (s, x, base, w, h, lean, m) => { for (let j = 0; j < h; j++) { const t = j / h, cx = x + lean * (1 - t), half = t < .28 ? Math.max(.6, w * t / .28) : w, y = base - h + 1 + j;
    for (let i = -Math.ceil(half); i <= Math.ceil(half); i++) { if (Math.abs(i) > half + .3) continue; const X = Math.round(cx + i), lv = t < .28 ? (i < 0 ? 4 : i === 0 ? 3 : 1) : (i < -half * .35 ? 3 : i <= 0 ? 2 : 1); s.tone(X, y, m, lv); } }
  s.tone(Math.round(x + lean), base - h + 1, m, 4); };
const star = (s, x, y, c, r = 2) => { s.fix(x, y, '#ffffff'); for (let k = 1; k <= r; k++) { const cc = k === r ? mix(c, '#1a1838', .25) : c; s.fix(x - k, y, cc); s.fix(x + k, y, cc); s.fix(x, y - k, cc); s.fix(x, y + k, cc); } };
const ORE64 = {
  copper: { col: '#e8782e', rock: '#7e6c5e', shape: 'a', ore: (m, o) => [clip(s => { vein(s, [[8, 52], [18, 42], [29, 36], [41, 30], [52, 27]], m, 3.4); vein(s, [[18, 42], [24, 51], [36, 54]], m, 2.6); vein(s, [[29, 36], [33, 24]], m, 2.4); vein(s, [[41, 30], [47, 40], [55, 44]], m, 2.2); }),
    flat(s => { for (const [x, y] of [[20, 40], [31, 34], [43, 29], [26, 50], [34, 26], [48, 40], [11, 49]]) { s.fix(x, y + 2, o.extra); s.fix(x + 1, y + 2, mix(o.extra, '#1a3a30', .35)); s.fix(x + 1, y + 3, o.extra); }
      for (const [x, y] of [[24, 38], [38, 31], [14, 46]]) s.fix(x, y, '#ffd0a0'); })] },
  tin: { col: '#e2e6ea', rock: '#9a8466', shape: 'c', ore: m => [clip(s => { for (const [x, y, r] of [[16, 40, 4], [28, 33, 4.6], [42, 40, 4], [24, 50, 3.4], [47, 30, 3], [12, 50, 2.6], [36, 49, 3.6], [20, 30, 2.4], [52, 47, 2.4]]) nodule(s, x, y, r, m, '#ffffff'); })] },
  iron: { col: '#b4422c', rock: '#5c5856', shape: 'b', ore: (m, o) => [clip(s => { each((x, y) => { const u = (x + y * .3 + Math.sin(y / 3.5) * 1.8) / 11, f = ((u % 1) + 1) % 1; if (f < .24 && y > 16 && y < 58 && hh(x >> 1, y >> 1, 3) > .14) s.tone(x, y, m, f < .07 ? 3 : f < .17 ? 2 : 1); }); }),
    flat(s => { for (const [x, y] of [[13, 36], [25, 24], [36, 30], [20, 48], [44, 44]]) { s.fix(x, y, '#e8805a'); s.fix(x + 1, y, '#d0604a'); } })] },
  gold: { col: '#f6cc4a', rock: '#9a8a76', shape: 'd', crack: [[[14, 58], [22, 46], [30, 38], [36, 28], [42, 14]]], ore: m => [clip(s => { for (const [x, y, r] of [[22, 46, 4.6], [31, 37, 5], [38, 24, 3.6], [44, 48, 3.2], [16, 54, 2.6], [41, 15, 2.4], [28, 52, 2.2]]) nodule(s, x, y, r, m, '#fff8d0'); }),
    flat(s => dots(s, [[33, 40, '#c89420'], [24, 49, '#c89420'], [52, 36, '#fff2b0'], [12, 44, '#fff2b0']]))] },
  silver: { col: '#f6faff', rock: '#4c5870', shape: 'c', ore: m => [clip(s => { for (const pts of [[[10, 52], [20, 44], [28, 36], [36, 28], [44, 22]], [[20, 44], [16, 34], [14, 28]], [[28, 36], [40, 40], [50, 36]], [[36, 28], [34, 20]], [[40, 40], [44, 50], [40, 56]], [[20, 44], [28, 52]]]) vein(s, pts, m, 1.6); }),
    flat(s => { for (const [x, y] of [[44, 22], [14, 28], [50, 36], [34, 20], [40, 56], [28, 52]]) star(s, x, y, '#c8d8f0', 1); })] },
  mithril: { col: '#3c62f0', rock: '#808696', shape: 'a', ore: (m, o) => [clip(s => { for (const [x, y, a, b] of [[20, 40, 6, 4], [38, 34, 7, 5], [30, 50, 5, 3.6], [46, 48, 4, 3], [26, 26, 3.4, 2.6]]) s.ell(x, y, a, b, m); }),
    flat(s => { for (const [x, y] of [[17, 38], [35, 31], [28, 48], [44, 46], [24, 25]]) { s.fix(x, y, o.extra); s.fix(x + 1, y, '#c8d8ff'); } for (const [x, y] of [[12, 30], [50, 28], [22, 54], [40, 20]]) star(s, x, y, '#a8c0ff', 1); })] },
  adamant: { col: '#2cc464', rock: '#56665a', shape: 'b', ore: m => [s => { crystal(s, 18, 46, 3, 22, -5, m); crystal(s, 30, 42, 4, 30, 0, m); crystal(s, 42, 46, 3, 20, 5, m); crystal(s, 50, 52, 2, 10, 3, m); crystal(s, 11, 52, 1.6, 9, -2, m); }] },
  runite: { col: '#18d6ee', rock: '#3e4e5c', shape: 'd', ore: (m, o) => { const e = ramp(o.extra, { gl: .9 }); return [s => { crystal(s, 20, 46, 2.6, 18, -6, m); crystal(s, 33, 44, 4, 30, 0, m); crystal(s, 45, 46, 3, 20, 6, m); }, s => { crystal(s, 27, 48, 1.6, 12, -2, e); crystal(s, 39, 49, 1.6, 13, 2, e); },
    flat(s => { for (const [x, y] of [[8, 14], [56, 18], [10, 30], [54, 34], [24, 10]]) star(s, x, y, o.col, 2); })]; } },
  astralite: { col: '#efe2ff', rock: '#2c2848', shape: 'a', ore: (m, o) => [clip(s => { for (let i = 0; i < 40; i++) { const t = i / 40, x = Math.round(10 + t * 42), y = Math.round(50 - t * 22 + Math.sin(t * 9) * 3); if (hh(i, 1, 41) < .6) s.tone(x, y, rp('#4a3a78'), 3); } }),
    flat(s => { [[16, 44], [26, 30], [38, 36], [30, 50], [46, 28], [44, 50], [20, 34]].forEach(([x, y], i) => star(s, x, y, i % 2 ? o.extra : o.col, i < 4 ? 2 : 1)); for (const [x, y] of [[12, 52], [34, 24], [52, 44], [24, 56], [40, 44]]) s.fix(x, y, '#d8c8ff'); })] },
  voidstone: { col: '#a83cff', rock: '#1c1824', shape: 'b', ore: (m, o) => [s => { crystal(s, 17, 48, 2.6, 20, -6, m); crystal(s, 30, 44, 3.6, 30, 1, m); crystal(s, 43, 48, 2.6, 18, 6, m); crystal(s, 37, 52, 1.6, 10, 2, m); },
    flat(s => { for (const [x, y] of [[10, 20], [52, 16], [24, 10], [56, 34], [6, 38]]) { s.fix(x, y, o.extra); s.fix(x, y + 1, '#7a2aa8'); } dots(s, [[30, 18, '#ffd8ff'], [17, 30, '#ffd8ff']]); })] },
  flint: { col: '#5a5a5e', rock: '#b8ae98', shape: 'c', ore: (m, o) => [clip(s => { for (const [x, y, d] of [[16, 40, 1], [32, 32, -1], [44, 42, 1], [24, 52, -1], [48, 28, 1], [36, 50, 1]]) s.poly([[x - 6, y + 3], [x - 1, y - 5], [x + 6, y - 1 * d], [x + 3, y + 4]], m); }),
    flat(s => { for (const [x, y] of [[16, 40], [32, 32], [44, 42], [24, 52], [48, 28], [36, 50]]) { s.fix(x - 2, y - 2, o.extra); s.fix(x - 1, y - 3, o.extra); for (let k = -2; k <= 2; k++) s.fix(x + k, y + 1 + Math.abs(k) / 2 | 0, '#46464a'); } })] },
  quartz: { col: '#f4f8ff', rock: '#7a7a84', shape: 'd', ore: m => [s => { for (const [x, y, h, w] of [[18, 52, 16, 3], [29, 50, 28, 4], [40, 52, 20, 3], [48, 55, 10, 2]]) { s.rect(x - w, y - h + 3, w * 2 + 1, h - 3, m); s.poly([[x - w, y - h + 3], [x, y - h - 1], [x + w, y - h + 3]], m); } },
    flat(s => { for (const [x, y, h, w] of [[18, 52, 16, 3], [29, 50, 28, 4], [40, 52, 20, 3], [48, 55, 10, 2]]) { for (let j = y - h + 4; j < y; j++) { s.fix(x, j, '#c8d0e4'); s.fix(x - w, j, '#ffffff'); } s.fix(x - 1, y - h + 1, '#ffffff'); } })] },
  amber: { col: '#f0a030', rock: '#6a5040', shape: 'a', ore: (m, o) => [clip(s => { for (const [x, y, r] of [[20, 40, 5], [38, 46, 6.4], [40, 28, 3.6], [24, 54, 3], [12, 48, 2.6]]) nodule(s, x, y, r, m, '#fff4c8'); }),
    flat(s => { dots(s, [[37, 46, o.extra], [38, 46, o.extra], [39, 47, o.extra], [36, 45, o.extra], [40, 45, o.extra], [37, 48, o.extra], [39, 48, o.extra], [38, 44, '#3a2a10'], [21, 41, o.extra], [22, 42, o.extra], [33, 43, '#fff8e0'], [34, 42, '#fff8e0']]); })] },
  jet: { col: '#1a1a24', rock: '#6a6458', shape: 'c', ore: (m, o) => [clip(s => { for (const [x, y, a, b] of [[18, 40, 6, 4.4], [36, 46, 7, 5], [40, 30, 4.4, 3.4], [24, 54, 4, 3]]) s.ell(x, y, a, b, m); }),
    flat(s => { for (const [x, y, a] of [[18, 40, 6], [36, 46, 7], [40, 30, 4.4], [24, 54, 4]]) { s.fix(Math.round(x - a * .5), y - 2, o.extra); s.fix(Math.round(x - a * .5) + 1, y - 2, '#ffffff'); s.fix(Math.round(x - a * .5) + 2, y - 3, o.extra); s.fix(Math.round(x + a * .4), y + 2, '#5a5a6a'); } })] },
  jade: { col: '#5ab87a', rock: '#8a8a78', shape: 'b', ore: (m, o) => { const e = rp(o.extra); return [clip(s => { for (const [y0, r, w] of [[26, m, 3], [31, e, 1], [35, m, 4], [41, e, 1], [45, m, 3], [50, e, 1]]) for (let x = 0; x < N; x++) { const y = y0 + Math.round(Math.sin(x / 6) * 2) - Math.round((x - 32) * .12); for (let k = 0; k < w; k++) if (inE(x, y + k, 31, 39, 21 - Math.abs(y0 - 38) * .2, 16)) s.dot(x, y + k, r); } }),
    flat(s => dots(s, [[20, 31, '#e8fff0'], [21, 31, '#e8fff0'], [36, 40, '#e8fff0'], [44, 33, '#e8fff0']]))]; } },
  bloodstone: { col: '#3a7a4a', rock: '#5a5a54', shape: 'a', ore: (m, o) => [clip(s => { for (const [cx, cy, a, b, k] of [[24, 36, 9, 6, 1], [40, 44, 9, 7, 2], [22, 51, 6, 4, 3], [40, 28, 5, 3.6, 4]]) each((x, y) => { const nx = (x + .5 - cx) / a, ny = (y + .5 - cy) / b, d = Math.hypot(nx, ny), r = 1 + .2 * Math.sin(Math.atan2(ny, nx) * 3 + k) + .12 * Math.sin(Math.atan2(ny, nx) * 7 + k * 2); if (d <= r) s.tone(x, y, m, sphere(nx * .8, ny * .8)); }); }),
    flat(s => { for (const [x, y] of [[20, 34], [26, 33], [27, 38], [22, 37], [38, 42], [43, 45], [36, 47], [41, 40], [21, 51], [24, 50], [39, 28], [42, 29]]) { s.fix(x, y, o.extra); if (hh(x, y, 5) < .6) s.fix(x + 1, y, '#a82020'); } })] },
  moonstone: { col: '#dce4ff', rock: '#4a4a62', shape: 'd', ore: (m, o) => [clip(s => { for (const [x, y, r] of [[22, 40, 5.4], [40, 44, 6], [36, 24, 3.6], [22, 54, 3], [48, 54, 2.8]]) s.ell(x, y, r, r * .85, m); }),
    flat(s => { for (const [x, y, r] of [[22, 40, 5.4], [40, 44, 6], [36, 24, 3.6]]) { for (let k = -2; k <= 1; k++) s.fix(Math.round(x - 1 + k), Math.round(y - r * .4 + Math.abs(k) * .6), o.extra); s.fix(Math.round(x - r * .5), Math.round(y - r * .55), '#ffffff'); } })] },
  bogiron: { col: '#a85a24', rock: '#4a4234', shape: 'c', ore: (m, o) => [clip(s => { for (const [x, y, r] of [[16, 40, 5], [30, 32, 5.4], [44, 40, 5.6], [26, 50, 4.4], [40, 52, 3.4], [50, 30, 3]]) s.ell(x, y, r, r * .72, m); }),
    flat(s => { for (const [x, y] of [[16, 40], [30, 32], [44, 40], [26, 50], [40, 52], [50, 30]]) { s.fix(x - 1, y - 2, o.extra); s.fix(x, y - 2, o.extra); s.fix(x + 2, y + 1, '#5a2a10'); s.fix(x - 2, y + 1, '#7a3a14'); } }),
    s => { const g = rp('#5a7a3a'); for (const [x, y, a] of [[22, 27, 5], [36, 26, 4], [12, 33, 3]]) s.ell(x, y, a, 1.6, g, { flat: true }); }] },
  obsidian: { col: '#241c34', rock: '#5a4a44', shape: 'b', ore: (m, o) => { const g = ramp('#3a3050', { gl: .7 }); return [s => { crystal(s, 17, 50, 4, 22, -8, g); crystal(s, 31, 46, 5, 32, 2, g); crystal(s, 45, 50, 3.6, 20, 8, g); },
    flat(s => { for (const [x0, y0, x1, y1] of [[16, 48, 10, 32], [31, 44, 33, 18], [45, 48, 51, 34]]) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let j = 0; j <= n; j++) s.fix(Math.round(x0 + (x1 - x0) * j / n), Math.round(y0 + (y1 - y0) * j / n), j % 3 ? o.extra : '#d8c8ff'); } })]; } },
  skyglass: { col: '#c4ecff', rock: '#8aa0b8', shape: 'd', ore: (m, o) => { const W = [[12, 52, 40, 22, 4], [22, 56, 50, 34, -3], [32, 58, 54, 48, 2]], at = (w, t) => { const [a, b, c, d, k] = w; return [a + (c - a) * t + Math.sin(t * Math.PI) * k, b + (d - b) * t - Math.sin(t * Math.PI) * Math.abs(k)]; };
    return [clip(s => { for (const w of W) for (let i = 0; i <= 40; i++) { const t = i / 40, [x, y] = at(w, t), r = 1.8 * (1 - t) + .6; s.ell(x, y, r, r * .8, m, { flat: true }); } }),
    flat(s => { for (const w of W) for (let i = 2; i < 14; i++) { const t = i / 14, [x, y] = at(w, t), L = Math.round(4 * (1 - t)) + 1; for (let k = 1; k <= L; k++) { s.fix(Math.round(x + k * .7), Math.round(y - 1 - k * .8), k === L ? '#e0f4ff' : o.extra); s.fix(Math.round(x - k * .5), Math.round(y + 1 + k * .6), '#a8d0f0'); } } })]; } },
  nullite: { col: '#4a2a7a', rock: '#2a2430', shape: 'a', ore: (m, o) => [clip(s => { for (const [x, y, r] of [[20, 40, 6.4], [38, 46, 7], [40, 28, 4.4], [24, 54, 3.4]]) s.ell(x, y, r, r, m); }),
    flat(s => { for (const [x, y, r] of [[20, 40, 6.4], [38, 46, 7], [40, 28, 4.4], [24, 54, 3.4]]) { each((X, Y) => { if (inE(X, Y, x, y, r * .55, r * .55)) s.fix(X, Y, inE(X, Y, x - .7, y - .7, r * .55, r * .55) ? o.extra : '#2a1840'); }); s.fix(Math.round(x - r * .6), Math.round(y - r * .7), '#b89aff'); } })] }
};
/* coal: a heap of black lumps, no host rock, each catching a cold sheen on its facets */
const coalHeap = () => { const c = rp('#4a4650'), c2 = rp('#36323a'), lumps = [[13, 50, 10, 9, c2], [46, 50, 12, 9, c2], [30, 38, 14, 13, c], [15, 34, 8, 8, c], [47, 32, 8, 8, c], [30, 53, 12, 7, c], [37, 18, 6, 6, c2], [24, 24, 5, 5, c2]];
  return layers(rubble('#5a5660'), ...lumps.map(([x, y, a, b, r], i) => s => { each((X, Y) => { if (Y > 60) return; const nx = (X + .5 - x) / a, ny = (Y + .5 - y) / b, d = Math.hypot(nx, ny); if (d > 1 + .08 * Math.sin(Math.atan2(ny, nx) * 4 + i)) return; const ang = Math.round(Math.atan2(ny, nx) / (Math.PI / 3)) * (Math.PI / 3), ring = d < .5 ? .2 : .85; s.tone(X, Y, r, Y >= 59 ? 1 : sphere(Math.cos(ang) * ring, Math.sin(ang) * ring)); }); }),
    flat(s => { for (const [x, y] of [[24, 30], [10, 30], [42, 28], [34, 15], [8, 46], [40, 46], [26, 49], [21, 21]]) { s.fix(x, y, '#e0e8f4'); s.fix(x + 1, y, '#9aa2b4'); s.fix(x, y + 1, '#7a8090'); s.fix(x + 2, y - 1, '#c8d0e0'); } })); };
const ROCK = {};
const EXTRA = { copper: '#4fc8a8', mithril: '#ffffff', runite: '#e8ffff', astralite: '#b89aff', voidstone: '#ff6ad8', flint: '#f0f0ea', amber: '#5a3a1a', jet: '#c8d0e0', jade: '#c8f0d0', bloodstone: '#d83a3a', moonstone: '#9ab8ff', bogiron: '#d8a060', obsidian: '#a888ff', skyglass: '#ffffff', nullite: '#0a0610' };
for (const [id, o0] of Object.entries(ORE64)) ROCK[id] = () => { const o = Object.assign({ extra: EXTRA[id] || '#ffffff' }, o0), rock = rp(o.rock), m = ramp(o.col, { gl: .8 }), seed = id.length * 7 + id.charCodeAt(0);
  const L0 = LOBES[o.shape], base = s => { boulder(s, rock, o.shape, seed);
    const cx = L0[0][0], cy = L0[0][1], f = [[cx - 6, 60], [cx - 4, 55], [cx - 6, 50]]; cracks(s, rock, [f, [[cx + 14, cy - 8], [cx + 10, cy - 3], [cx + 12, cy + 2]], ...(o.crack || [])]); };
  return layers(rubble(o.rock, id === 'bogiron' ? '#5a7a3a' : id === 'jade' || id === 'copper' ? '#5a8a3e' : null), base, ...o.ore(m, o)); };
ROCK.coal = coalHeap;
for (const [id, f] of Object.entries(ROCK)) A.NODE_BIG['mine:' + id] = f;
/* ================= Thieving marks ================= */
/* the townsfolk are chibis like the bosses' humanoids: a big round head, two-wide eyes with a catch-light, a short
   body, chunky fists and boots, feet on the ground line; each carries what you would lift from them */
const INK = '#2a1c1f';
const eye = (s, x, y) => { for (let j = 0; j < 4; j++) { s.fix(x, y + j, INK); s.fix(x + 1, y + j, INK); } s.fix(x, y, '#ffffff'); s.fix(x + 1, y + 3, '#3a3a5a'); };
function person(o) {
  const sk = rp(o.skin), cl = rp(o.cloth), hr = o.hair ? rp(o.hair) : null, pants = rp(o.pants || '#5a4636'), boots = rp(o.boots || '#3e2c22'), belt = rp(o.belt || '#7a4e28'), st = o.stout ? 3 : 0, sleeve = o.sleeve ? rp(o.sleeve) : cl;
  const L = [];
  if (o.back) L.push(o.back);
  L.push(s => { if (!o.robe) { s.rect(24 - st, 49, 6, 7, pants); s.rect(34 + st, 49, 6, 7, pants); for (const x of [22 - st, 34 + st]) { s.rect(x, 55, 8, 6, boots); s.rect(x - 1, 59, 10, 2, boots); } }
    else for (const x of [25, 39]) s.ell(x, 60, 4.4, 1.8, boots); });
  L.push(s => { if (o.robe) s.poly([[21, 31], [43, 31], [50, 60], [14, 60]], cl); else s.poly([[20 - st, 31], [44 + st, 31], [46 + st, 51], [18 - st, 51]], cl); if (o.body) o.body(s, cl); });
  if (!o.robe && !o.noBelt) L.push(s => { s.rect(18 - st, 46, 28 + 2 * st, 3, belt); s.rect(30, 45, 5, 5, rp('#e6b84a')); });
  if (o.mid) L.push(o.mid);
  L.push(s => { if (o.arms === 'front') { rod(s, 21, 34, 27, 45, 6, sleeve, 5); rod(s, 43, 34, 37, 45, 6, sleeve, 5); s.ell(29, 46, 3, 2.6, sk); s.ell(35, 46, 3, 2.6, sk); }
    else { rod(s, 20 - st, 34, 16 - st, 46, 6, sleeve, 5); rod(s, 44 + st, 34, 48 + st, 46, 6, sleeve, 5); s.ell(16 - st, 48, 3, 3, sk); s.ell(48 + st, 48, 3, 3, sk); } });
  if (o.over) L.push(o.over);
  L.push(s => { s.ell(32, 19, 14, 12.5, sk); s.ell(17.5, 21, 2.2, 3, sk); s.ell(46.5, 21, 2.2, 3, sk); });
  if (hr && !o.noHair) L.push(s => { s.ell(32, 10, 15, 7, hr); s.ell(32, 12.5, 14.6, 4.2, hr); s.rect(17, 10, 5, 12, hr); s.rect(42, 10, 5, 10, hr);
    for (const [x0, y0, x1, y1] of [[20, 12, 22, 18], [22, 12, 25, 18], [25, 12, 28, 17], [28, 12, 31, 17], [31, 13, 35, 16], [41, 12, 43, 17], [39, 12, 40, 16]]) { s.line(x0, y0, x1, y1, hr); s.line(x0 + 1, y0, x1 + 1, y1, hr); } });
  if (o.beard) L.push(s => { const b = rp(o.beard); s.ell(32, 30, 12.6, 5.6, b); s.ell(32, 35, 9.4, 5.6, b); s.rect(18, 24, 4, 7, b); s.rect(42, 24, 4, 7, b); if (o.stout) s.ell(32, 40, 8, 6, b); });
  if (o.hat) L.push(o.hat);
  L.push(flat(s => { if (!o.noFace) { eye(s, 25, 19); eye(s, 37, 19); s.fix(31, 24, sk.lo); s.fix(32, 24, sk.lo);
      if (!o.beard) { const bl = mix(o.skin, '#e05050', .35); for (const x of [21, 22, 41, 42]) s.fix(x, 25, bl); }
      if (o.mouth === 'grin') { for (let x = 28; x <= 35; x++) s.fix(x, 27, INK); for (let x = 29; x <= 34; x++) s.fix(x, 28, x === 29 || x === 34 ? INK : '#f4ece0'); for (let x = 30; x <= 33; x++) s.fix(x, 29, INK); }
      else if (o.beard) { for (let x = 30; x <= 33; x++) s.fix(x, 28, '#5a2a2a'); s.fix(29, 27, '#5a2a2a'); s.fix(34, 27, '#5a2a2a'); }
      else { for (let x = 30; x <= 33; x++) s.fix(x, 28, sk.out); s.fix(29, 27, sk.lo); s.fix(34, 27, sk.lo); } }
    if (o.detail) o.detail(s, sk); }));
  if (o.front) L.push(o.front);
  return layers(...L);
}
/* a market stall's frame: two posts, a scalloped striped awning, a counter and its plank front */
function stallFrame(a, b) { const w = rp('#8a5a32'), wl = rp('#a87a4a'), A1 = rp(a), B1 = rp(b);
  return [s => { s.rect(7, 12, 4, 49, w); s.rect(53, 12, 4, 49, w); s.rect(8, 22, 48, 2, w); },
    s => { for (let x = 4; x < 60; x++) { const k = Math.floor((x - 4) / 7), r = k % 2 ? A1 : B1, sc = ((x - 4) % 7), drop = sc === 0 || sc === 6 ? 0 : sc === 1 || sc === 5 ? 1 : 2; for (let y = 8; y < 19 + drop; y++) s.tone(x, y, r, y < 10 ? 3 : y > 16 + drop ? 1 : 2); } s.rect(3, 6, 58, 2, rp('#6a4428')); },
    s => { s.rect(5, 38, 54, 4, wl); s.rect(6, 42, 52, 19, w); for (const y of [48, 54]) for (let x = 7; x < 57; x++) s.tone(x, y, w, 1); for (const x of [20, 34, 46]) for (let y = 43; y < 61; y++) if (y % 6) s.tone(x, y, w, 1); for (const [x, y] of [[9, 45], [55, 45], [9, 57], [55, 57]]) s.fix(x, y, '#3a2a1a'); }]; }
const fishSide = (s, x, y, len, col, belly) => { const b = rp(col), be = rp(belly); s.poly([[x, y], [x - 4, y - 3], [x - 4, y + 3]], b); for (let i = 0; i <= len; i++) { const t = i / len, h = 3.2 * Math.sin(Math.PI * (.15 + .8 * t)); for (let j = Math.round(-h); j <= Math.round(h); j++) s.tone(x + i, y + j, j > 0 ? be : b, sphere((t - .5) * 1.6, j / (h + .01))); } };
/* ---------- burglaries and heists (owner, 11 Dec 2026): houses, shacks, strongrooms and the things in them ---------- */
const tex = (s, m, f) => each((x, y) => { const p = s.at(x, y); if (p && p.r === m && !p.fix) { const lv = f(x, y); if (lv != null) s.tone(x, y, m, lv); } });
const boards = (s, m, step = 4, horiz = false) => tex(s, m, (x, y) => (horiz ? y % step === step - 1 : x % step === 0) ? 1 : (horiz ? y % step === 0 : x % step === 1) ? 3 : null);
const courses = (s, m, bw = 8, bh = 4, x0 = 0, y0 = 0) => tex(s, m, (x, y) => { const r = Math.floor((y - y0) / bh), off = r % 2 ? bw >> 1 : 0; return (y - y0) % bh === bh - 1 || (x - x0 + off) % bw === bw - 1 ? 1 : (y - y0) % bh === 0 ? 3 : null; });
const thatch = (s, m, k = 0) => tex(s, m, (x, y) => hh(x, y >> 1, k) < .22 ? 1 : hh(x + 7, y, k) < .12 ? 4 : y % 5 === 0 && hh(x >> 1, y, k + 3) < .5 ? 2 : null);
const tiles = (s, m) => tex(s, m, (x, y) => y % 4 === 3 ? 1 : (x + (y >> 2) * 3) % 6 === 0 ? 1 : y % 4 === 0 ? 3 : null);
/* a window: lit (a lamp inside) or dark, a frame and glazing bars */
const pane = (s, x, y, w, h, lit, frame = '#5a3a22') => { s.rect(x - 1, y - 1, w + 2, h + 2, rp(frame)); s.rect(x, y, w, h, rp(lit ? '#f2c25a' : '#2c3650', { gl: lit ? .9 : .4 }));
  for (let j = 0; j < h; j++) s.fix(x + (w >> 1), y + j, frame); for (let i = 0; i < w; i++) s.fix(x + i, y + (h >> 1), frame); };
const glintsAt = (s, pts) => { for (const [x, y] of pts) { s.fix(x, y, '#ffffff'); s.fix(x + 1, y, '#fff2c0'); s.fix(x, y + 1, '#fff2c0'); } };
const coinPile = (s, cx, cy, rx, ry, g) => { s.ell(cx, cy, rx, ry, g); for (let i = 0; i < Math.round(rx); i++) { const a = i * 2.4, x = Math.round(cx + Math.cos(a) * rx * .6), y = Math.round(cy - 1 + Math.sin(a) * ry * .5); s.fix(x, y, '#fff6c8'); s.fix(x + 1, y, '#c8902a'); } };
const padlock = (s, cx, cy, m, sh) => { rod(s, cx - 3, cy - 1, cx - 3, cy - 6, 1.6, sh); rod(s, cx + 3, cy - 1, cx + 3, cy - 6, 1.6, sh); rod(s, cx - 3, cy - 6.5, cx + 3, cy - 6.5, 1.6, sh); s.rect(cx - 5, cy - 1, 11, 9, m); };
const candle = (s, x, y, h, wax = '#efe6cc') => { s.rect(x - 1, y - h, 3, h, rp(wax)); s.rect(x - 2, y, 5, 2, rp('#c8a040')); };
const flameAt = (s, x, y, hot = '#ffd060', core = '#fff8d0', edge = '#e8702a') => { s.fix(x, y - 3, edge); s.fix(x, y - 2, hot); s.fix(x + 1, y - 2, edge); s.fix(x - 1, y - 1, edge); s.fix(x, y - 1, core); s.fix(x + 1, y - 1, hot); s.fix(x, y, hot); };
const MARK = {
  villager: () => person({ skin: '#e8b890', cloth: '#7a9a5a', hair: '#6a4a2a',
    body: (s, cl) => { for (const [x, y] of [[29, 33], [30, 34], [34, 34], [35, 33]]) s.tone(x, y, cl, 1); },
    front: s => { const p = rp('#8a5a32'); s.ell(40, 51, 4, 4.4, p); s.rect(38, 46, 5, 2, p); },
    detail: s => dots(s, [[39, 47, '#f0d060'], [41, 47, '#f0d060'], [40, 48, '#c8a030'], [39, 50, '#e6b84a'], [40, 53, '#6a4428'], [26, 37, '#5a7a3a'], [38, 37, '#5a7a3a']]) }),
  farmer: () => person({ skin: '#d8a070', cloth: '#a87a3a', pants: '#5a5040', hair: '#6a4a2a',
    mid: s => { rod(s, 50, 61, 50, 12, 2.6, rp('#8a6038')); const m = rp('#9aa3ad'); s.rect(44, 11, 13, 2, m); for (const x of [44, 50, 55]) s.rect(x, 3, 2, 8, m); },
    body: s => { const ap = rp('#d8c8a0'); s.poly([[24, 38], [40, 38], [42, 51], [22, 51]], ap); },
    hat: s => { const st = rp('#e0c070'); s.ell(32, 10, 23, 4.6, st, { flat: true }); s.ell(32, 6, 11, 6, st); s.rect(21, 8, 22, 2, rp('#c8483c')); },
    detail: s => { for (let x = 11; x < 54; x += 3) s.fix(x, 10 + (x % 2), '#c8a050'); for (let i = 0; i < 6; i++) s.fix(35 + i, 27 - Math.floor(i / 2), '#e8d070'); s.fix(41, 24, '#f8e898'); s.fix(42, 23, '#f8e898'); dots(s, [[45, 3, '#ffffff'], [51, 3, '#ffffff']]); } }),
  dockhand: () => person({ skin: '#c88a6a', cloth: '#4a6a8a', pants: '#3a3a4a', beard: '#3a2a1e', boots: '#2a2a30',
    body: (s, cl) => { for (const y of [35, 39, 43]) for (let x = 19; x < 46; x++) { const p = s.at(x, y); if (p && p.r === cl) s.tone(x, y, cl, 3); } },
    hat: s => { const b = rp('#3a5a7a'); s.ell(32, 10, 15, 7.5, b); s.rect(17, 10, 30, 4, b); s.poly([[45, 12], [53, 16], [51, 19], [45, 15]], b); s.poly([[45, 13], [50, 22], [47, 22], [44, 15]], b); },
    over: s => { const r = rp('#c8a878'); each((x, y) => { if (inE(x, y, 16, 38, 7, 9) && !inE(x, y, 16, 38, 3.4, 5)) s.tone(x, y, r, (x + y) % 3 === 0 ? 1 : sphere((x + .5 - 16) / 7, (y + .5 - 38) / 9)); }); },
    detail: s => { dots(s, [[20, 9, '#e8eef4'], [21, 9, '#a8b8c8'], [26, 9, '#e8eef4'], [32, 9, '#e8eef4'], [38, 9, '#e8eef4'], [47, 42, '#2a3a5a'], [48, 43, '#2a3a5a']]); } }),
  dwarf: () => person({ skin: '#e0a880', cloth: '#6a5a8a', beard: '#c06a3a', stout: true, pants: '#4a3a3a',
    mid: s => { rod(s, 51, 58, 53, 24, 2.6, rp('#8a6038')); const m = rp('#b8c0c8'); s.poly([[53, 20], [60, 16], [62, 24], [60, 32], [53, 28]], m); s.poly([[52, 22], [48, 24], [52, 27]], m); },
    hat: s => { const h = rp('#e0b040'); s.ell(32, 10, 16, 8, h); s.rect(15, 12, 34, 4, h); s.ell(32, 7, 3, 3, rp('#b8c0c8')); },
    detail: s => { dots(s, [[31, 6, '#fff8c0'], [32, 6, '#fff2a0'], [31, 7, '#fff2a0'], [32, 7, '#f0c040'], [24, 8, '#fff4c0'], [25, 7, '#fff4c0'], [60, 22, '#ffffff'], [61, 23, '#e8eef4']]); for (const [x, y] of [[26, 31], [30, 34], [36, 32], [33, 38], [28, 39], [38, 37]]) s.fix(x, y, '#e08a4a'); for (const [x, y] of [[27, 33], [35, 35], [31, 40]]) s.fix(x, y, '#8a4a2a'); } }),
  armoury: () => { const steel = rp('#a8b0bc', { gl: .7 });
    return person({ skin: '#e0b090', cloth: '#a8b0bc', pants: '#8a929c', boots: '#6a727c', sleeve: '#8a929c', noBelt: true,
      mid: s => { rod(s, 50, 44, 50, 6, 3.4, rp('#d8dee6', { gl: .8 }), 2); },
      body: s => { s.ell(32, 40, 11, 9, steel); s.ell(32, 49, 13, 3, rp('#7a828c'), { flat: true }); },
      over: s => { s.ell(20, 34, 5.4, 4, steel); s.ell(44, 34, 5.4, 4, steel); const sh = rp('#3a5a9a'); s.poly([[9, 38], [22, 38], [22, 48], [15.5, 55], [9, 48]], sh); },
      hat: s => { const r = rp('#c8302e'); s.ell(32, 2, 4, 3, r); s.ell(36, 4, 4, 2.4, r); s.ell(32, 11, 16, 10, steel); s.rect(15, 14, 34, 3, steel); s.rect(16, 17, 4, 10, steel); s.rect(44, 17, 4, 10, steel); },
      front: s => { const g = rp('#c8a040'); s.rect(44, 44, 12, 2, g); s.rect(49, 46, 2, 5, rp('#6a4428')); s.ell(50, 52, 1.6, 1.6, g); },
      detail: s => { dots(s, [[31, 14, '#e8eef4'], [32, 14, '#8a929c'], [31, 15, '#e8eef4'], [32, 15, '#8a929c'], [31, 16, '#c8d0d8'], [32, 16, '#6a727c'], [25, 37, '#e8eef4'], [26, 36, '#e8eef4'], [36, 44, '#6a727c'], [15, 43, '#e8c860'], [16, 43, '#e8c860'], [15, 44, '#e8c860'], [16, 44, '#c8a040'], [15, 42, '#e8c860'], [14, 43, '#e8c860'], [17, 43, '#e8c860'], [15, 45, '#e8c860']]); } }); },
  cultist: () => person({ skin: '#c8b8b0', cloth: '#5a2a3a', robe: true, arms: 'front', noHair: true, noFace: true,
    body: s => { const t = rp('#c8a040'); for (let y = 34; y < 60; y++) { s.tone(31, y, t, 3); s.tone(32, y, t, 1); } },
    hat: s => { const h = rp('#3a1a2a'); s.ell(32, 18, 17, 16, h); s.poly([[15, 22], [49, 22], [46, 34], [18, 34]], h); s.poly([[30, 1], [34, 1], [36, 5], [28, 5]], h); },
    front: s => { s.rect(30, 36, 4, 8, rp('#e8dcc0')); },
    detail: s => { each((x, y) => { if (inE(x, y, 32, 22, 9.5, 8.5)) s.fix(x, y, y > 25 ? '#160a10' : '#1e0e16'); }); dots(s, [[26, 20, '#ff6a6a'], [27, 20, '#ffb0a0'], [26, 21, '#c82a2a'], [27, 21, '#ff6a6a'], [36, 20, '#ffb0a0'], [37, 20, '#ff6a6a'], [36, 21, '#ff6a6a'], [37, 21, '#c82a2a']]);
      dots(s, [[31, 33, '#ffe08a'], [32, 33, '#ffb04a'], [31, 34, '#fff2c0'], [32, 34, '#ffd070'], [32, 32, '#e86a2a'], [31, 35, '#ffffff'], [32, 35, '#fff2c0']]); for (const [x, y] of [[20, 52], [44, 52], [24, 44], [40, 44]]) { s.fix(x, y, '#ff6a6a'); s.fix(x + 1, y, '#a82a3a'); } } }),
  fireguard: () => { const br = rp('#a05a3a');
    return person({ skin: '#c8906a', cloth: '#a05a3a', pants: '#5a3a2a', sleeve: '#7a4a2a', boots: '#3a2418',
      mid: s => { rod(s, 50, 61, 50, 6, 2.4, rp('#6a4428')); s.poly([[48, 7], [50, 0], [52, 7], [50, 10]], rp('#d8dee6')); s.poly([[51, 10], [60, 12], [51, 15]], rp('#e8702a')); },
      body: s => { const tb = rp('#c84a2a'); s.poly([[25, 33], [39, 33], [40, 52], [24, 52]], tb); },
      hat: s => { const h = rp('#b06a3a'); s.ell(32, 11, 16, 9.5, h); s.rect(15, 14, 34, 3, h); const c = rp('#e8702a'); s.poly([[29, 4], [33, 0], [38, 1], [36, 5], [35, 11], [30, 11]], c); },
      detail: s => { dots(s, [[32, 40, '#ffd070'], [31, 41, '#ffb04a'], [32, 41, '#ffd070'], [33, 41, '#ffb04a'], [30, 42, '#e85a2a'], [31, 42, '#ffb04a'], [32, 42, '#fff2a0'], [33, 42, '#ffb04a'], [34, 42, '#e85a2a'], [31, 43, '#e85a2a'], [32, 43, '#ffb04a'], [33, 43, '#e85a2a'], [32, 37, '#ffb04a'], [33, 38, '#e85a2a'], [31, 39, '#ffd070'], [52, 11, '#ffb04a'], [54, 12, '#ffd070'], [20, 9, '#e8b080'], [21, 8, '#e8b080']]); } }); },
  farmhand: () => person({ skin: '#e0b088', cloth: '#c89a5a', hair: '#c8903a', pants: '#4a5a7a', noBelt: true,
    body: s => { const d = rp('#5a6a8a'); s.poly([[24, 38], [40, 38], [41, 46], [45, 51], [19, 51], [23, 46]], d); s.rect(24, 31, 3, 8, d); s.rect(37, 31, 3, 8, d); },
    front: s => { const m = rp('#9aa3ad'); s.poly([[43, 50], [55, 50], [53, 61], [45, 61]], m); s.ell(49, 50, 6, 1.6, rp('#f4f0e6'), { flat: true }); },
    detail: s => { for (const [x, y] of [[21, 23], [23, 24], [22, 25], [41, 23], [43, 24], [42, 25]]) s.fix(x, y, '#c8784a'); for (const y of [53, 58]) for (let x = 45; x < 54; x++) s.fix(x, y, '#6a727c'); for (let i = 0; i < 5; i++) s.fix(43 + i, 47 - Math.round(Math.sin(i / 4 * Math.PI) * 3), '#5a626c'); dots(s, [[26, 6, '#e8d070'], [27, 5, '#e8d070'], [28, 4, '#f8e898'], [44, 51, '#ffffff'], [25, 38, '#e6b84a'], [38, 38, '#e6b84a'], [30, 42, '#4a5a7a'], [31, 42, '#4a5a7a'], [32, 42, '#4a5a7a'], [33, 42, '#4a5a7a']]); } }),
  monk: () => person({ skin: '#e0b890', cloth: '#d08a3a', robe: true, mouth: 'grin',
    mid: s => { rod(s, 50, 61, 52, 8, 3, rp('#8a6038'), 2.4); s.ell(52, 7, 3, 3, rp('#8a6038')); },
    body: s => { const r = rp('#c8a868'); s.rect(20, 44, 25, 2, r); s.poly([[23, 45], [26, 45], [25, 54], [23, 54]], r); const sh = rp('#b06a28'); s.poly([[21, 31], [32, 31], [44, 50], [40, 52], [28, 36]], sh); },
    detail: s => { dots(s, [[26, 9, '#fff2d8'], [27, 9, '#fff2d8'], [25, 10, '#fff2d8'], [24, 11, '#f8e0c0']]); for (let i = 0; i < 11; i++) { const a = Math.PI * (.15 + .7 * i / 10); s.fix(Math.round(32 - Math.cos(a) * 9), Math.round(31 + Math.sin(a) * 6), i % 2 ? '#6a3a1a' : '#8a5a2a'); } s.fix(32, 38, '#c8a040'); s.fix(32, 39, '#8a6020'); } }),
  merchant: () => layers(...stallFrame('#3f6fd6', '#f2ecdc'),
    s => { s.rect(7, 34, 50, 4, rp('#e4f0f6')); },
    s => { fishSide(s, 12, 32, 11, '#9fb2c8', '#e8eef4'); fishSide(s, 27, 31, 12, '#d09a48', '#f0d8a8'); fishSide(s, 43, 32, 10, '#ef8a6e', '#f8d0c0'); },
    s => { s.rect(44, 25, 11, 7, rp('#efe4c8')); },
    flat(s => { for (const [x, y] of [[21, 31], [37, 30], [51, 31]]) { s.fix(x, y, INK); s.fix(x, y - 1, '#ffffff'); } for (const [x, y] of [[8, 35], [15, 36], [26, 35], [40, 36], [52, 35]]) s.fix(x, y, '#ffffff'); dots(s, [[46, 27, '#3a2a1a'], [47, 27, '#3a2a1a'], [49, 27, '#3a2a1a'], [50, 28, '#3a2a1a'], [52, 27, '#3a2a1a'], [47, 29, '#3a2a1a'], [48, 29, '#3a2a1a'], [49, 29, '#3a2a1a']]); rope(s, 46, 24, 46, 20); rope(s, 53, 24, 53, 20); })),
  market: () => layers(...stallFrame('#c8483c', '#f2ecdc'),
    s => { const c = rp('#b88a4a'); for (const x of [8, 25, 42]) s.rect(x, 31, 15, 7, c); },
    s => { for (const [x, c] of [[15, '#e0405a'], [32, '#f0c040'], [49, '#7ab04a']]) for (const [dx, dy] of [[-4, 0], [0, 0], [4, 0], [-2, -3], [2, -3], [0, -6]]) s.ell(x + dx, 30 + dy, 2.4, 2.2, rp(c)); },
    s => { const sk = rp('#c8a878'); s.ell(52, 52, 5, 7, sk); },
    flat(s => { for (const [x, y] of [[9, 34], [26, 34], [43, 34]]) for (let i = 0; i < 13; i++) if (i % 4 === 0) s.fix(x + i, y, '#8a6030'); for (const [dx, dy] of [[-4, 0], [0, 0], [4, 0], [-2, -3], [2, -3], [0, -6]]) { s.fix(14 + dx, 29 + dy, '#5a8a3a'); } dots(s, [[50, 46, '#8a6a48'], [51, 45, '#8a6a48'], [52, 45, '#8a6a48'], [50, 50, '#f0e8c0'], [51, 50, '#f0e8c0'], [48, 26, '#5a3a1a'], [32, 23, '#d8a020']]); })),
  witch: () => { const m = ramp('#4a4650', { gl: .7 }), brew = ramp('#7ad07a', { gl: .9 });
    return layers(
      s => { const lg = rp('#6a4428'); rod(s, 14, 61, 26, 54, 4, lg); rod(s, 50, 61, 38, 54, 4, lg); },
      s => { s.poly([[22, 62], [26, 50], [30, 56], [32, 46], [35, 55], [38, 49], [42, 62]], rp('#ff8a2a', { gl: .9 })); },
      s => { for (const [x0, x1] of [[19, 15], [45, 49]]) rod(s, x0, 46, x1, 60, 3, m); s.ell(32, 40, 21, 15, m); s.rect(11, 26, 42, 5, m); },
      s => { s.ell(32, 27, 19, 3.4, brew, { flat: true }); },
      s => { rod(s, 44, 26, 54, 8, 2.4, rp('#8a6038')); for (const [x, y, r] of [[24, 23, 2.4], [34, 21, 3], [29, 16, 1.8], [38, 12, 1.4], [26, 9, 1.2]]) s.ell(x, y, r, r, brew); },
      flat(s => { dots(s, [[23, 22, '#e8ffe8'], [33, 20, '#e8ffe8'], [28, 15, '#e8ffe8'], [32, 58, '#fff2a0'], [31, 57, '#ffe060'], [33, 57, '#ffe060'], [17, 36, '#8a8494'], [16, 37, '#8a8494'], [18, 35, '#c8c4d0'], [17, 4, '#b8e8b8'], [44, 4, '#b8e8b8'], [20, 27, '#a8f0a8'], [21, 27, '#a8f0a8'], [40, 28, '#4aa04a'], [41, 28, '#4aa04a']]); for (let x = 14; x < 50; x += 4) s.fix(x, 29, '#2a2630'); })); },
  hoard: () => { const g = ramp('#e6b84a', { gl: .8 }), W = rp('#8a5a32'), IRON = rp('#7a828c');
    return layers(
      s => { s.ell(32, 56, 30, 6, g); s.ell(32, 51, 22, 6, g); },
      s => { s.rect(14, 30, 36, 21, W); s.rect(14, 30, 36, 3, g); for (const x of [18, 44]) s.rect(x, 30, 3, 21, IRON); s.rect(29, 34, 6, 7, g); },
      s => { s.poly([[14, 30], [17, 14], [47, 14], [50, 30]], W); for (const x of [19, 43]) s.poly([[x, 14], [x + 3, 14], [x + 2, 30], [x - 1, 30]], IRON); },
      s => { s.ell(32, 29, 16, 4.6, g); s.ell(32, 25, 11, 4, g); },
      s => { s.ell(26, 24, 2.4, 2.4, rp('#d84a5a')); s.ell(38, 25, 2.4, 2.4, rp('#4ac8d8')); s.ell(33, 20, 2, 2, rp('#5ad86a')); const cr = rp('#f0c040'); s.rect(40, 18, 8, 3, cr); for (const x of [40, 43, 46]) s.poly([[x, 18], [x + 1, 14], [x + 2, 18]], cr); s.ell(10, 46, 3, 2, cr); s.rect(9, 40, 3, 5, cr); s.ell(10, 39, 3, 2, cr); },
      flat(s => { for (const [x, y] of [[6, 56], [11, 53], [18, 50], [24, 47], [40, 47], [47, 50], [54, 53], [58, 57], [28, 57], [36, 55], [16, 58], [46, 58], [22, 27], [30, 23], [42, 28]]) { s.fix(x, y, '#fff6c8'); s.fix(x + 1, y, '#f8dc78'); s.fix(x, y + 1, '#c8902a'); }
        dots(s, [[25, 23, '#ffd0d8'], [37, 24, '#d8ffff'], [32, 19, '#e0ffe0'], [31, 37, '#5a3a10'], [32, 37, '#5a3a10'], [31, 38, '#3a2a10'], [41, 19, '#d84a5a'], [44, 19, '#4ac8d8'], [32, 52, '#fff6c8'], [33, 52, '#fff6c8']]); })); },
  vault: () => { const st = rp('#6a666e'), door = ramp('#8a929c', { gl: .72 }), BR = rp('#c8a040');
    return layers(
      s => { s.rect(4, 6, 56, 55, st); },
      flat(s => { for (let y = 6; y < 61; y++) for (let x = 4; x < 60; x++) { const row = Math.floor((y - 6) / 7), off = row % 2 ? 7 : 0; if ((y - 6) % 7 === 6 || ((x - 4 + off) % 14 === 13)) s.fix(x, y, '#4a4650'); else if ((y - 6) % 7 === 0 || (x - 4 + off) % 14 === 0) s.fix(x, y, '#8a868e'); } }),
      s => { s.ell(32, 34, 22, 22, rp('#3a3840')); },
      s => { s.ell(32, 34, 19, 19, door); },
      s => { s.ell(32, 34, 13, 13, rp('#7a828c'), { flat: true }); s.rect(50, 26, 6, 5, rp('#5a5a62')); s.rect(50, 38, 6, 5, rp('#5a5a62')); },
      s => { s.ell(32, 34, 5, 5, BR); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; rod(s, 32, 34, 32 + Math.cos(a) * 11, 34 + Math.sin(a) * 11, 2.4, BR); s.ell(32 + Math.cos(a) * 11, 34 + Math.sin(a) * 11, 2, 2, BR); } },
      flat(s => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s.fix(Math.round(32 + Math.cos(a) * 16.4), Math.round(34 + Math.sin(a) * 16.4), '#e0e6ee'); s.fix(Math.round(32 + Math.cos(a) * 16.4) + 1, Math.round(34 + Math.sin(a) * 16.4) + 1, '#4a4e56'); }
        dots(s, [[31, 33, '#5a4420'], [32, 33, '#5a4420'], [31, 34, '#3a2a10'], [30, 32, '#fff2b0'], [20, 22, '#e8eef4'], [21, 21, '#e8eef4'], [22, 21, '#ffffff']]); })); },
  /* ---- burglaries and heists (owner, 11 Dec 2026): the places themselves, each in its town's materials ---- */
  /* the tollkeeper's cottage: a thatched cottage, its lamp lit, and the striped toll bar across the lane */
  tollhouse: () => { const wall = rp('#e8dcc0'), beam = rp('#6a4428'), th = rp('#c8a050'), brick = rp('#a0503a'), red = rp('#c8302e'), white = rp('#f2ecdc'), post = rp('#7a5030'), brass = rp('#d6a032', { gl: .8 });
    return layers(s => { s.ell(32, 61, 30, 1.6, rp('#6a5a40'), { flat: true }); },
      s => { s.rect(30, 8, 6, 14, brick); courses(s, brick, 3, 2); },
      s => { s.rect(5, 34, 38, 27, wall); },
      flat(s => { for (const x of [5, 24, 42]) for (let y = 34; y < 61; y++) s.fix(x, y, '#5a3a20'); for (let x = 5; x < 43; x++) s.fix(x, 46, '#5a3a20'); for (let i = 0; i < 11; i++) { s.fix(6 + i, 35 + i, '#6a4428'); s.fix(41 - i, 35 + i, '#6a4428'); } }),
      s => { s.rect(9, 46, 10, 15, beam); boards(s, beam, 3); },
      s => { pane(s, 29, 49, 8, 7, true); },
      s => { s.poly([[1, 37], [47, 37], [39, 15], [9, 15]], th); thatch(s, th, 3); },
      s => { s.rect(50, 34, 4, 27, post); s.rect(48, 30, 8, 5, brass); },
      s => { s.rect(44, 41, 20, 4, white); tex(s, white, x => (x >> 2) % 2 ? null : 2); for (let x = 44; x < 64; x++) if (!((x >> 2) % 2)) for (let y = 41; y < 45; y++) s.tone(x, y, red, y === 41 ? 3 : 2); },
      flat(s => { dots(s, [[16, 53, '#e6b84a'], [51, 32, '#3a2a10'], [52, 32, '#3a2a10'], [49, 31, '#fff2b0'], [30, 50, '#fff8d8'], [12, 17, '#e8d080'], [20, 16, '#e8d080'], [33, 9, '#c86a50']]); for (let x = 2; x < 46; x += 3) s.fix(x, 37, '#8a6a2a'); })); },
  /* the miller's house: whitewash and red tiles, the wheel turning in the race, flour sacks at the door */
  millhouse: () => { const wash = rp('#ece6d6'), tile = rp('#b8483a'), wood = rp('#7a5030'), water = rp('#3a7ab8', { gl: .7 }), sack = rp('#e8dcc0'), door = rp('#3a6a6a');
    return layers(s => { s.rect(36, 56, 28, 5, water); },
      s => { s.rect(3, 30, 37, 31, wash); tex(s, wash, (x, y) => hh(x, y, 5) < .04 ? 2 : null); },
      s => { s.rect(8, 45, 9, 16, door); boards(s, door, 3); },
      s => { pane(s, 24, 38, 9, 8, false); },
      s => { s.poly([[0, 32], [43, 32], [35, 12], [8, 12]], tile); tiles(s, tile); },
      s => { each((x, y) => { const d = Math.hypot(x + .5 - 50, y + .5 - 43); if (d <= 13 && d >= 10.2) s.tone(x, y, wood, d < 11.3 ? 3 : 2); }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .2; rod(s, 50, 43, 50 + Math.cos(a) * 10.5, 43 + Math.sin(a) * 10.5, 1.8, wood); } s.ell(50, 43, 2.6, 2.6, rp('#6a6a74')); },
      s => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2, x = 50 + Math.cos(a) * 14, y = 43 + Math.sin(a) * 14; s.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, wood); } },
      s => { s.ell(21, 57, 4.4, 4.4, sack); s.ell(27, 58, 3.8, 3.4, sack); s.rect(19, 52, 4, 2, sack); },
      flat(s => { dots(s, [[15, 53, '#e6b84a'], [21, 57, '#a89870'], [22, 58, '#a89870'], [26, 58, '#a89870'], [40, 55, '#e8f4ff'], [44, 57, '#e8f4ff'], [58, 56, '#e8f4ff'], [61, 58, '#ffffff'], [38, 58, '#b8dcf4'], [47, 30, '#b8dcf4'], [55, 31, '#b8dcf4']]); for (let x = 1; x < 43; x += 4) s.fix(x, 32, '#7a2a20'); })); },
  /* the granary: a timber store up on mushroom stones out of the rats' reach, a sheaf over the door, a ladder up */
  granary: () => { const tim = rp('#b07a3a'), stone = rp('#9a9488'), th = rp('#d8b060'), door = rp('#7a4e28'), wheat = rp('#e8c050', { gl: .8 });
    return layers(s => { s.ell(32, 61, 30, 1.4, rp('#6a5a40'), { flat: true }); },
      s => { for (const x of [13, 32, 51]) { s.rect(x - 2, 52, 5, 9, stone); s.ell(x, 51, 6, 2.4, stone); } },
      s => { s.rect(5, 26, 54, 24, tim); boards(s, tim, 4, true); },
      s => { s.rect(26, 31, 12, 19, door); boards(s, door, 3); },
      s => { s.poly([[1, 28], [63, 28], [54, 8], [10, 8]], th); thatch(s, th, 9); },
      s => { for (let i = 0; i < 7; i++) rod(s, 29 + i, 34, 31 + i * .3, 42, 1, wheat); s.rect(30, 38, 5, 2, rp('#a05a2a')); },
      s => { rod(s, 15, 61, 24, 47, 1.6, rp('#8a6038')); rod(s, 22, 61, 31, 48, 1.6, rp('#8a6038')); for (let k = 1; k < 5; k++) rod(s, 15 + k * 2, 61 - k * 3, 22 + k * 2, 61 - k * 3, 1, rp('#8a6038')); },
      flat(s => { dots(s, [[29, 33, '#fff4b0'], [33, 33, '#fff4b0'], [36, 41, '#3a2a10'], [12, 10, '#f0d080'], [40, 12, '#f0d080'], [52, 20, '#f0d080'], [11, 50, '#c8c4b8'], [30, 50, '#c8c4b8'], [49, 50, '#c8c4b8']]); })); },
  /* the net shack: tarred planks on stilts over the water, nets hung to dry, a buoy and a crab pot */
  netshack: () => { const tar = rp('#3e3a38'), roof = rp('#6a6058'), deck = rp('#8a6a44'), stilt = rp('#4a3a2a'), water = rp('#2a6a9a', { gl: .7 }), net = '#cbb890';
    return layers(s => { s.rect(0, 55, 64, 6, water); },
      s => { for (const x of [12, 25, 38, 50]) s.rect(x, 46, 3, 15, stilt); },
      s => { s.rect(6, 46, 52, 3, deck); boards(s, deck, 5); },
      s => { s.rect(9, 22, 42, 24, tar); boards(s, tar, 5); },
      s => { s.rect(15, 30, 10, 16, rp('#5a4a3a')); boards(s, rp('#5a4a3a'), 3); },
      s => { pane(s, 31, 30, 8, 6, true, '#2a2622'); },
      s => { s.poly([[5, 24], [55, 24], [50, 10], [10, 10]], roof); boards(s, roof, 3, true); },
      flat(s => { for (let y = 25; y < 45; y += 3) for (let x = 41; x < 51; x++) if ((x + y) % 3 === 0) s.fix(x, y, net); for (let x = 41; x < 51; x += 3) for (let y = 25; y < 45; y++) if ((x + y) % 2) s.fix(x, y, net); for (const [x, y] of [[42, 26], [46, 25], [50, 27]]) { s.fix(x, y, '#e0a040'); s.fix(x + 1, y, '#c88030'); } }),
      s => { s.ell(56, 37, 3.4, 4.6, rp('#d83a2a')); s.rect(53, 36, 7, 2, rp('#f2ecdc')); },
      s => { s.rect(53, 39, 9, 7, rp('#8a6038')); },
      flat(s => { for (let y = 40; y < 46; y += 2) for (let x = 54; x < 61; x++) s.fix(x, y, '#5a3a22'); for (let x = 54; x < 62; x += 2) for (let y = 39; y < 46; y++) s.fix(x, y, '#5a3a22'); dots(s, [[33, 31, '#fff8d8'], [4, 57, '#a8d8f4'], [20, 58, '#a8d8f4'], [33, 57, '#a8d8f4'], [46, 59, '#a8d8f4'], [60, 57, '#ffffff'], [56, 33, '#4a2a2a']]); })); },
  /* the harbourmaster's house: grey stone and slate, a porthole, a blue door, the anchor board over it and a lamp */
  harbourhouse: () => { const st = rp('#9a9488'), slate = rp('#4a5a6e'), blue = rp('#2a5a9a'), brass = rp('#d6a032', { gl: .8 }), wood = rp('#7a5030');
    return layers(s => { s.ell(32, 61, 30, 1.4, rp('#5a5a5a'), { flat: true }); },
      s => { s.rect(5, 24, 54, 37, st); courses(s, st, 8, 4, 5, 24); },
      s => { s.rect(25, 43, 12, 18, blue); s.ell(31, 43, 6, 4.4, blue); boards(s, blue, 3); },
      s => { pane(s, 10, 33, 9, 8, false); },
      s => { s.ell(47, 39, 5.4, 5.4, brass); s.ell(47, 39, 3.6, 3.6, rp('#f2c25a', { gl: .9 })); },
      s => { s.poly([[1, 26], [63, 26], [54, 6], [10, 6]], slate); tiles(s, slate); },
      s => { s.rect(24, 33, 14, 7, wood); },
      s => { s.rect(41, 47, 4, 6, rp('#3a3a40')); s.rect(42, 48, 2, 4, rp('#ffd060', { gl: .95 })); s.rect(22, 59, 18, 2, st); },
      flat(s => { const a = '#e8e0c8'; for (let y = 34; y < 39; y++) s.fix(31, y, a); for (let x = 28; x < 35; x++) s.fix(x, 35, a); s.fix(27, 37, a); s.fix(28, 38, a); s.fix(34, 38, a); s.fix(35, 37, a); for (let x = 29; x < 34; x++) s.fix(x, 38, a);
        dots(s, [[34, 52, '#e6b84a'], [45, 37, '#fff8d8'], [44, 38, '#fff8d8'], [42, 46, '#2a2a30'], [43, 46, '#2a2a30'], [14, 9, '#8aa0b8'], [30, 8, '#8aa0b8'], [48, 12, '#8aa0b8']]); })); },
  /* the abbot's cell: whitewashed stone above the clouds, a bell under its own little gable, prayer flags */
  abbot: () => { const st = rp('#e8e2d4'), tile = rp('#c8603a'), door = rp('#6a3a22'), bronze = rp('#c8903a', { gl: .8 }), cloud = rp('#f4f6fa', { gl: .95 });
    return layers(s => { s.rect(12, 26, 40, 33, st); courses(s, st, 10, 5, 12, 26); },
      s => { s.rect(27, 41, 10, 18, door); s.ell(32, 41, 5, 4.4, door); boards(s, door, 3); },
      s => { pane(s, 17, 36, 4, 8, true, '#8a6a4a'); pane(s, 43, 36, 4, 8, true, '#8a6a4a'); },
      s => { s.rect(27, 3, 10, 12, st); },
      s => { s.poly([[7, 28], [57, 28], [49, 13], [15, 13]], tile); tiles(s, tile); },
      s => { s.ell(32, 8, 2.6, 3.4, rp('#3a3440')); },
      s => { s.ell(32, 9, 2.2, 2.4, bronze); },
      s => { for (const [x, y, rx, ry] of [[6, 59, 8, 4], [18, 60, 9, 3.4], [32, 59, 10, 3.6], [47, 60, 9, 3.4], [58, 58, 8, 4.4]]) s.ell(x, y, rx, ry, cloud); },
      flat(s => { const C = ['#d83a3a', '#f0c040', '#3a9a4a', '#3a6ad8', '#f4f0e8']; for (let x = 0; x < 27; x++) { const y = Math.round(20 - x * .5); s.fix(x, y, '#6a5a4a'); if (x % 4 === 1) for (let j = 1; j < 4; j++) { s.fix(x, y + j, C[(x >> 2) % 5]); s.fix(x + 1, y + j, C[(x >> 2) % 5]); } }
        for (let x = 37; x < 64; x++) { const y = Math.round(7 + (x - 37) * .5); s.fix(x, y, '#6a5a4a'); if (x % 4 === 2) for (let j = 1; j < 4; j++) { s.fix(x, y + j, C[(x >> 2) % 5]); s.fix(x + 1, y + j, C[(x >> 2) % 5]); } }
        for (let x = 6; x < 58; x += 4) s.fix(x, 28, '#8a3a20'); dots(s, [[31, 8, '#ffe8a0'], [35, 50, '#e6b84a'], [18, 37, '#fff8d8'], [44, 37, '#fff8d8']]); })); },
  /* the miller's strongbox: oak, iron-banded, a brass padlock as big as a fist, flour on the floorboards */
  strongbox: () => { const oak = rp('#8a5a32'), lid = rp('#a06a3a'), iron = rp('#6a6a74', { gl: .7 }), brass = rp('#d6a032', { gl: .85 }), floor = rp('#a07848');
    return layers(s => { s.rect(0, 55, 64, 6, floor); boards(s, floor, 8); },
      s => { s.rect(9, 30, 46, 26, oak); boards(s, oak, 5, true); },
      s => { s.poly([[7, 31], [57, 31], [53, 19], [11, 19]], lid); boards(s, lid, 4, true); },
      s => { for (const x of [13, 47]) { s.rect(x, 19, 4, 37, iron); } s.rect(7, 29, 50, 3, iron); s.rect(9, 52, 46, 3, iron); },
      s => { padlock(s, 32, 37, brass, iron); },
      flat(s => { for (const x of [14, 15, 48, 49]) for (const y of [22, 27, 35, 40, 45, 50]) s.fix(x, y, '#c8ccd4'); for (let x = 9; x < 57; x += 4) { s.fix(x, 30, '#c8ccd4'); s.fix(x + 1, 53, '#c8ccd4'); }
        s.fix(31, 40, '#3a2a10'); s.fix(32, 40, '#3a2a10'); s.fix(32, 41, '#3a2a10'); glintsAt(s, [[28, 37]]);
        for (let i = 0; i < 26; i++) { const x = Math.floor(hh(i, 3, 11) * 64), y = 56 + Math.floor(hh(i, 5, 11) * 5); s.fix(x, y, i % 3 ? '#f4eee0' : '#e0d6c0'); } for (const [x, y] of [[54, 47], [55, 50], [8, 49]]) s.fix(x, y, '#f4eee0'); })); },
  /* the harvest-fair takings: the cash tin on a gingham trestle under the bunting, a prize pumpkin beside it */
  fairtakings: () => { const cloth = rp('#c8483c'), tin = rp('#3a7a5a', { gl: .75 }), wood = rp('#8a6038'), g = rp('#e6b84a', { gl: .85 }), pump = rp('#e07a2a');
    return layers(s => { for (const [x0, x1] of [[10, 15], [17, 12], [47, 52], [54, 49]]) rod(s, x0, 46, x1, 61, 2.2, wood); },
      s => { s.rect(5, 40, 54, 9, cloth); tex(s, cloth, (x, y) => ((x >> 2) + (y >> 2)) % 2 ? 4 : null); },
      s => { s.ell(13, 34, 7, 5.6, pump); tex(s, pump, x => x === 10 || x === 16 ? 2 : null); s.rect(12, 27, 2, 3, rp('#5a7a2a')); },
      s => { s.rect(23, 29, 20, 11, tin); s.rect(22, 27, 22, 3, tin); },
      s => { s.ell(49, 38, 7, 2.4, g); s.ell(51, 36, 4, 1.8, g); },
      flat(s => { const F = ['#d83a3a', '#f0c040', '#3a9a4a', '#3a6ad8']; let k = 0; for (let x = 0; x < 64; x++) { const y = Math.round(6 + 6 * Math.sin(Math.PI * x / 64)); s.fix(x, y, '#5a4a3a'); if (x % 8 === 2) { for (let j = 1; j < 7; j++) for (let i = j >> 1; i < 7 - (j >> 1); i++) s.fix(x + i - 1, y + j, F[k % 4]); k++; } }
        for (let x = 25; x < 42; x++) s.fix(x, 27, '#8ac8a0'); for (let x = 28; x < 38; x++) s.fix(x, 28, '#1a2a22'); for (let y = 30; y < 34; y++) for (let x = 31; x < 35; x++) s.fix(x, y, y === 30 || x === 31 ? '#f0c860' : '#b8862a'); s.fix(32, 32, '#3a2a10');
        dots(s, [[46, 37, '#fff6c8'], [50, 35, '#fff6c8'], [53, 38, '#fff6c8'], [44, 39, '#c8902a'], [10, 31, '#f8b070'], [24, 30, '#a8e0c0']]); })); },
  /* the harbour office safe: green iron with gold lining, a dial and a brass handle, a rolled chart leaning on it */
  harboursafe: () => { const grn = rp('#2e6a4a', { gl: .7 }), door = rp('#285c40', { gl: .7 }), steel = rp('#a8b0bc', { gl: .8 }), brass = rp('#d6a032', { gl: .85 }), floor = rp('#7a5a3a'), paper = rp('#e8dcb8');
    return layers(s => { s.rect(0, 58, 64, 3, floor); },
      s => { s.rect(13, 14, 38, 42, grn); s.rect(15, 55, 5, 3, rp('#3a3a40')); s.rect(44, 55, 5, 3, rp('#3a3a40')); },
      s => { s.rect(17, 18, 30, 34, door); },
      s => { s.ell(30, 31, 6.4, 6.4, steel); s.ell(30, 31, 2.4, 2.4, rp('#6a727c')); },
      s => { rod(s, 37, 42, 43, 42, 1.8, brass); s.ell(44, 42, 2, 2, brass); },
      s => { rod(s, 56, 58, 60, 28, 3.4, paper); s.rect(55, 40, 5, 2, rp('#c8302e')); },
      flat(s => { for (let x = 18; x < 46; x++) { s.fix(x, 19, '#d6a032'); s.fix(x, 50, '#d6a032'); } for (let y = 19; y < 51; y++) { s.fix(18, y, '#d6a032'); s.fix(45, y, '#d6a032'); }
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s.fix(Math.round(30 + Math.cos(a) * 5.2 - .5), Math.round(31 + Math.sin(a) * 5.2 - .5), '#2a2a30'); } s.fix(30, 25, '#e8304a');
        for (const [x, y] of [[23, 46], [24, 45], [25, 46], [26, 45], [27, 46]]) s.fix(x, y, '#e6b84a'); dots(s, [[15, 16, '#7ab89a'], [16, 15, '#7ab89a'], [26, 28, '#ffffff'], [43, 41, '#fff6c8'], [58, 32, '#fff8e8']]); })); },
  /* the assay vault: an arch cut into the mountain, an iron grate, gold bars stacked behind it, the scales on the keystone */
  assay: () => { const rock = rp('#5a5660'), st = rp('#8a8478'), dark = rp('#1e1a22'), iron = rp('#4a4c54', { gl: .6 }), g = rp('#e6b84a', { gl: .85 }), key = rp('#b0a898');
    return layers(s => { s.rect(0, 3, 64, 58, rock); tex(s, rock, (x, y) => hh(x >> 2, y >> 2, 21) < .3 && (x + y) % 4 === 0 ? 1 : hh(x, y, 22) < .05 ? 4 : null); },
      s => { s.rect(9, 14, 46, 47, st); courses(s, st, 9, 5, 9, 14); },
      s => { s.rect(17, 30, 30, 31, dark); s.ell(32, 30, 15, 12, dark, { flat: true }); },
      s => { for (const [x, y] of [[19, 54], [27, 54], [35, 54], [23, 48], [31, 48], [27, 42], [39, 48]]) s.poly([[x, y + 6], [x + 9, y + 6], [x + 8, y], [x + 1, y]], g); },
      s => { const inside = (x, y) => y >= 30 ? x >= 17 && x < 47 && y < 61 : inE(x, y, 32, 30, 15, 12); each((x, y) => { if (inside(x, y) && (((x - 19) % 6 + 6) % 6 === 0 || y === 33 || y === 46)) s.dot(x, y, iron); }); },
      s => { s.rect(28, 9, 8, 9, key); },
      flat(s => { for (let y = 11; y < 16; y++) s.fix(31, y, '#3a3440'); for (let x = 28; x < 35; x++) s.fix(x, 11, '#3a3440'); s.fix(28, 13, '#3a3440'); s.fix(34, 13, '#3a3440'); s.fix(29, 14, '#3a3440'); s.fix(33, 14, '#3a3440');
        dots(s, [[22, 53, '#fff6c8'], [30, 53, '#fff6c8'], [26, 47, '#fff6c8'], [30, 41, '#fff6c8'], [5, 30, '#ffd060'], [5, 31, '#e8902a'], [58, 30, '#ffd060'], [58, 31, '#e8902a']]); })); },
  /* the cult's reliquary: a gilt casket shaped like a chapel, violet panels and a green eye, on a draped plinth, candles burning green */
  reliquary: () => { const g = rp('#d6a032', { gl: .85 }), vio = rp('#4a2a5a'), pan = rp('#6a3a8a'), em = rp('#4ad06a', { gl: .9 });
    return layers(s => { s.rect(6, 50, 52, 11, vio); tex(s, vio, x => x % 6 === 0 ? 2 : null); },
      s => { s.rect(16, 34, 32, 16, g); },
      s => { s.poly([[13, 35], [51, 35], [32, 19]], g); s.rect(30, 11, 4, 9, g); s.rect(27, 13, 10, 3, g); },
      s => { s.rect(19, 38, 9, 9, pan); s.rect(36, 38, 9, 9, pan); },
      s => { s.ell(32, 42, 3.4, 2.6, em); },
      s => { candle(s, 6, 50, 13); candle(s, 58, 50, 10); },
      flat(s => { for (let x = 6; x < 58; x += 2) s.fix(x, 50, '#e6b84a'); for (let x = 7; x < 58; x += 2) s.fix(x, 51, '#c8902a'); flameAt(s, 6, 36, '#9aff9a', '#e8ffe8', '#3aa84a'); flameAt(s, 58, 39, '#9aff9a', '#e8ffe8', '#3aa84a');
        dots(s, [[32, 41, '#1a3a1a'], [31, 41, '#e8ffe8'], [17, 35, '#fff6c8'], [22, 28, '#fff6c8'], [31, 12, '#fff6c8'], [23, 40, '#9a6ac8'], [40, 40, '#9a6ac8']]); })); },
  /* the counting house's coffer: ember-dark cast iron on clawed feet, rivets, a brass lock plate, the ledger open on its lid, coin towers */
  countinghouse: () => { const iron = rp('#5a3a34', { gl: .6 }), brass = rp('#d6a032', { gl: .85 }), g = rp('#e6b84a', { gl: .85 }), page = rp('#efe2c0'), floor = rp('#3a2e2c');
    return layers(s => { s.rect(0, 57, 64, 4, floor); courses(s, floor, 10, 4, 0, 57); },
      s => { for (const x of [15, 49]) s.ell(x, 57, 4, 2.4, iron); },
      s => { s.rect(12, 30, 40, 26, iron); s.ell(32, 30, 20, 7, iron); },
      s => { s.rect(28, 37, 8, 11, brass); },
      s => { s.poly([[17, 25], [31, 21], [33, 21], [47, 25], [46, 28], [32, 25], [18, 28]], page); },
      s => { for (const [x, y, h] of [[3, 37, 20], [56, 45, 12], [8, 49, 8]]) { s.rect(x, y, 6, h, g); } },
      flat(s => { for (const y of [33, 52]) for (let x = 14; x < 51; x += 4) s.fix(x, y, '#c8a890'); for (let y = 35; y < 52; y += 4) { s.fix(14, y, '#c8a890'); s.fix(49, y, '#c8a890'); }
        s.fix(31, 41, '#2a1a10'); s.fix(32, 41, '#2a1a10'); s.fix(31, 42, '#2a1a10'); s.fix(32, 42, '#2a1a10'); s.fix(31, 43, '#2a1a10');
        for (let x = 20; x < 30; x += 2) { s.fix(x, 24 + (x > 25 ? 0 : 1), '#7a6a50'); s.fix(x + 15, 24 + (x > 25 ? 1 : 0), '#7a6a50'); }
        for (const [x, y, h] of [[3, 37, 20], [56, 45, 12], [8, 49, 8]]) for (let j = 1; j < h; j += 2) for (let i = 0; i < 6; i++) s.fix(x + i, y + j, i === 0 ? '#fff2b0' : '#b8862a');
        dots(s, [[29, 38, '#fff6c8'], [26, 31, '#c8786a'], [27, 30, '#c8786a']]); })); },
  /* the monastery treasury: a painted arch in white stone, a gold chalice on an iron-bound chest, candles either side */
  treasury: () => { const st = rp('#ece6da'), dark = rp('#2a2a40'), chest = rp('#8a5a32'), iron = rp('#6a6a74'), g = rp('#e6b84a', { gl: .9 });
    return layers(s => { s.rect(4, 6, 56, 55, st); courses(s, st, 12, 6, 4, 6); },
      s => { s.rect(14, 24, 36, 37, dark); s.ell(32, 24, 18, 14, dark, { flat: true }); },
      s => { s.rect(20, 47, 24, 14, chest); boards(s, chest, 4, true); s.rect(23, 47, 3, 14, iron); s.rect(38, 47, 3, 14, iron); },
      s => { s.ell(32, 36, 5.4, 4, g); s.rect(31, 39, 3, 5, g); s.ell(32, 45.5, 5, 1.6, g); },
      s => { candle(s, 18, 60, 9); candle(s, 46, 60, 9); },
      flat(s => { const C = ['#d83a3a', '#3a6ad8', '#f0c040', '#3a9a4a']; for (let i = 0; i <= 20; i++) { const a = Math.PI + i * Math.PI / 20, x = Math.round(32 + Math.cos(a) * 19.5 - .5), y = Math.round(24 + Math.sin(a) * 15.5 - .5); s.fix(x, y, C[i % 4]); s.fix(x, y + 1, C[(i + 2) % 4]); }
        for (let y = 24; y < 61; y++) { s.fix(13, y, C[(y >> 1) % 4]); s.fix(50, y, C[(y >> 1) % 4]); } flameAt(s, 18, 49); flameAt(s, 46, 49);
        dots(s, [[29, 34, '#fff6c8'], [30, 34, '#fff6c8'], [33, 36, '#d84a5a'], [31, 37, '#4ac8d8'], [32, 53, '#e6b84a'], [32, 54, '#3a2a10']]); })); },
  /* the castle's last vault: iron doors in dark stone, chained across and locked, green fire in the braziers, a skull over it all */
  lastvault: () => { const st = rp('#4a4458'), door = rp('#3a3c48', { gl: .6 }), chain = rp('#9a9aa8', { gl: .8 }), brass = rp('#c8a040', { gl: .8 }), bowl = rp('#5a5a64'), bone = rp('#e8e0c8');
    return layers(s => { s.rect(0, 2, 64, 59, st); courses(s, st, 10, 5); },
      s => { s.rect(14, 18, 36, 43, door); s.ell(32, 18, 18, 11, door, { flat: true }); boards(s, door, 6); },
      s => { for (const [a, b, c, d] of [[15, 22, 49, 58], [49, 22, 15, 58]]) for (let i = 0; i <= 12; i++) { const x = a + (c - a) * i / 12, y = b + (d - b) * i / 12; s.ell(x, y, i % 2 ? 1.6 : 2.2, i % 2 ? 2.2 : 1.6, chain, { flat: true }); } },
      s => { padlock(s, 32, 40, brass, chain); },
      s => { for (const x of [6, 58]) { rod(s, x, 61, x, 48, 2, bowl); s.ell(x, 46, 5, 2.6, bowl); } },
      s => { s.ell(32, 7, 4.4, 4, bone); s.rect(30, 10, 5, 2, bone); },
      flat(s => { for (let y = 18; y < 61; y++) s.fix(32, y, '#1a1a22'); for (const [x, y] of [[18, 26], [46, 26], [18, 54], [46, 54], [24, 20], [40, 20]]) { s.fix(x, y, '#9a9aa8'); s.fix(x + 1, y + 1, '#2a2a30'); }
        flameAt(s, 6, 44, '#9aff9a', '#e8ffe8', '#3aa84a'); flameAt(s, 58, 44, '#9aff9a', '#e8ffe8', '#3aa84a'); s.fix(5, 40, '#9aff9a'); s.fix(59, 39, '#9aff9a');
        dots(s, [[30, 7, '#1a1418'], [31, 7, '#1a1418'], [33, 7, '#1a1418'], [34, 7, '#1a1418'], [32, 9, '#1a1418'], [31, 11, '#a89a80'], [33, 11, '#a89a80'], [31, 43, '#2a1a10'], [32, 43, '#2a1a10']]); })); },
  /* the castle steward: grey at the temples, a plum doublet, the chain of office and every key in the castle on his belt */
  steward: () => person({ skin: '#e0b8a0', cloth: '#5a2a4a', pants: '#2e2a34', boots: '#1e1a20', hair: '#b8b8c4', belt: '#3a2a20',
    body: (s, cl) => { for (const y of [35, 39, 43]) { s.tone(31, y, cl, 4); s.tone(32, y, cl, 4); } },
    over: s => { const g = rp('#e6b84a', { gl: .85 }); for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; s.ell(32 - Math.cos(a) * 10, 32 + Math.sin(a) * 6, 1.4, 1.4, g, { flat: true }); } s.ell(32, 39, 2.6, 2.6, g); },
    front: s => { const ir = rp('#9aa3ad', { gl: .8 }); s.ell(41, 50, 3, 3, ir, { flat: true }); for (const [x, y] of [[39, 54], [41, 55], [43, 54]]) s.rect(x, y, 1, 4, ir); s.rect(12, 40, 7, 9, rp('#6a3a22')); },
    detail: s => dots(s, [[41, 47, '#3a3a40'], [13, 41, '#e8dcb8'], [13, 42, '#e8dcb8'], [31, 38, '#fff6c8']]) }),
};
for (const [id, f] of Object.entries(MARK)) A.NODE_BIG['thieve:' + id] = f;
/* ================= Athleticism: the gauntlet's stations ================= */
/* three frames, one per course, shared by its six stations so the load is what changes: the Bags hang from a gallows
   post, the Pendulum swings under a beam on two posts, the Haul goes up a gantry over a pulley */
const WOOD = '#8a6038';
const ground = (w = 26) => s => { s.ell(32, G + .5, w, 1.8, rp('#6a5a40'), { flat: true }); };
/* a hanging bag: a rounded cylinder lit from the left, its ends domed */
function bagBody(s, cx, top, bot, w, m, taper = .2) {
  for (let y = top; y <= bot; y++) { const t = (y - top) / (bot - top), cap = Math.min(1, Math.min(t, 1 - t) * 6), half = (w / 2) * (1 - taper * Math.abs(t - .5)) * (.55 + .45 * Math.sqrt(cap));
    for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) { const nx = (x + .5 - cx) / half; if (Math.abs(nx) > 1) continue; let lv = nx < -.55 ? 3 : nx < .35 ? 2 : 1; if (nx < -.75 && t > .15 && t < .6) lv = 4; if (t > .9) lv = Math.min(lv, 2); s.tone(x, y, m, lv); } }
}
const stitches = (s, xs, y0, y1, c) => { for (const x of xs) for (let y = y0; y <= y1; y += 2) s.fix(x, y, c); };
const GALLOWS = s => { const w = rp(WOOD); s.rect(46, 4, 6, 57, w); s.rect(42, 57, 14, 4, w); s.rect(10, 3, 42, 5, w); rod(s, 47, 22, 34, 7, 3.4, w); };
const gallowsNails = flat(s => { for (const [x, y] of [[48, 5], [12, 5], [44, 58], [53, 58]]) s.fix(x, y, '#c8c0b0'); for (let y = 10; y < 56; y += 7) s.fix(49, y, '#6a4428'); });
function bags(load) { return () => layers(ground(), GALLOWS, gallowsNails, ...load); }
const PEND = s => { const w = rp(WOOD); s.rect(5, 6, 5, 55, w); s.rect(54, 6, 5, 55, w); s.rect(2, 3, 60, 5, w); rod(s, 8, 18, 18, 7, 3, w); rod(s, 56, 18, 46, 7, 3, w); s.rect(2, 57, 11, 4, w); s.rect(51, 57, 11, 4, w); };
function pendulum(load) { return () => layers(ground(30), PEND, flat(s => { for (const [x, y] of [[4, 5], [59, 5], [7, 9], [56, 9]]) s.fix(x, y, '#c8c0b0'); }), ...load); }
const GANTRY = s => { const w = rp(WOOD); s.rect(44, 4, 6, 57, w); s.rect(40, 57, 14, 4, w); s.rect(12, 3, 40, 5, w); rod(s, 45, 24, 32, 7, 3.4, w); };
const PULLEY = s => { const ir = rp('#7a828c'); s.ell(20, 12, 4.4, 4.4, ir); s.rect(19, 7, 3, 3, ir); };
const gantryRope = (hookY) => flat(s => { rope(s, 16, 12, 16, hookY); rope(s, 24, 13, 43, 38); dots(s, [[20, 12, '#2a2a30'], [19, 10, '#e8eef4'], [42, 37, '#c8c0b0'], [43, 39, '#c8c0b0']]); for (let i = 0; i < 3; i++) for (let x = 44; x < 55; x++) if (inE(x, 58 - i, 50, 58, 6 - i, 1.4)) s.fix(x, 57 - i, (x + i) % 2 ? '#c8a878' : '#8a6a48'); });
function haul(load, hookY) { return () => layers(ground(), GANTRY, ...load, PULLEY, gantryRope(hookY), flat(s => { for (const [x, y] of [[46, 5], [14, 5], [42, 58]]) s.fix(x, y, '#c8c0b0'); })); }
/* a log lying across, lit from above, its near end showing rings */
function log(s, x0, x1, cy, r, bark, wood, o = {}) { const b = rp(bark), wd = rp(wood);
  for (let x = x0; x <= x1; x++) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) { const ny = (y + .5 - cy) / r; if (Math.abs(ny) > 1) continue; let lv = ny < -.55 ? 3 : ny < .35 ? 2 : 1; if (o.furrow && (y + (x >> 3)) % 3 === 0 && lv > 1) lv -= 1; if (ny < -.8 && x % 5 === 1) lv = 4; s.tone(x, y, b, lv); }
  each((x, y) => { if (inE(x, y, x0, cy, r * .55, r)) { const d = Math.hypot((x + .5 - x0) / (r * .55), (y + .5 - cy) / r); s.tone(x, y, wd, d > .75 ? 3 : d > .45 ? 2 : d > .2 ? 3 : 1); } }); }
const RUNE = (s, x, y, c = '#6ae8ff', d = '#2a8ab8') => { for (const [dx, dy] of [[0, -4], [0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [-2, -2], [-1, -1], [1, -1], [2, -2], [-2, 2], [-1, 1], [2, 1], [3, 2]]) s.fix(x + dx, y + dy, c); s.fix(x + 1, y + 4, d); s.fix(x - 1, y + 3, d); };
const COURSE = {
  /* the Bags */
  'speed:1': bags([flat(s => rope(s, 24, 8, 24, 20)), s => { const m = rp('#e8dcc0'); bagBody(s, 24, 21, 48, 16, m, .4); s.ell(24, 20, 3, 2, m); },
    flat(s => { for (const [x, y] of [[20, 30], [27, 30], [24, 34], [21, 37], [27, 37]]) s.fix(x, y, '#8a7a5a'); dots(s, [[22, 22, '#a89878'], [23, 22, '#a89878'], [24, 22, '#a89878'], [25, 22, '#a89878'], [26, 22, '#a89878'], [23, 31, '#4a6aa8'], [24, 31, '#4a6aa8'], [25, 31, '#4a6aa8'], [24, 30, '#4a6aa8'], [24, 32, '#4a6aa8']]);
      for (const [x, y] of [[23, 50], [25, 52], [22, 54], [26, 56], [24, 59], [21, 60], [27, 61]]) s.fix(x, y, '#f4f0e6'); for (let y = 26; y < 46; y += 4) s.fix(17 + (y % 8 ? 0 : 1), y, '#c8bc9c'); })]),
  'speed:15': bags([flat(s => { rope(s, 24, 8, 20, 18); rope(s, 24, 8, 28, 18); }), s => { const m = rp('#c8b078'); bagBody(s, 24, 18, 50, 15, m, .05); },
    flat(s => { stitches(s, [20, 28], 20, 48, '#8a7448'); for (const y of [19, 49]) for (let x = 18; x <= 30; x++) s.fix(x, y, (x % 2) ? '#8a7448' : '#e0c890'); for (const [x, y] of [[24, 52], [24, 54], [23, 57], [25, 60], [24, 61], [23, 61], [25, 61]]) s.fix(x, y, '#d8c088'); s.fix(19, 26, '#f4e8c0'); s.fix(19, 27, '#f4e8c0'); })]),
  'speed:30': bags([flat(s => { rope(s, 24, 8, 24, 13, '#9aa3ad', '#5a626c'); rope(s, 24, 13, 19, 18, '#9aa3ad', '#5a626c'); rope(s, 24, 13, 29, 18, '#9aa3ad', '#5a626c'); }), s => { const m = rp('#8a4a2a'); bagBody(s, 24, 18, 52, 16, m, .1); },
    s => { const st = rp('#5a3018'); s.rect(16, 24, 17, 2, st); s.rect(16, 45, 17, 2, st); },
    flat(s => { stitches(s, [24], 19, 51, '#d8b890'); stitches(s, [19, 29], 27, 43, '#a86a40'); dots(s, [[23, 24, '#e6b84a'], [24, 24, '#e6b84a'], [25, 24, '#c8902a'], [23, 45, '#e6b84a'], [24, 45, '#e6b84a'], [25, 45, '#c8902a'], [18, 30, '#c88a5a'], [18, 31, '#c88a5a'], [24, 13, '#e8eef4']]); })]),
  'speed:45': bags([flat(s => { rope(s, 18, 8, 18, 18); rope(s, 34, 8, 35, 24); }), s => { const m = rp('#8a4a2a'); bagBody(s, 18, 18, 46, 12, m, .1); }, s => { const m = rp('#a05a32'); bagBody(s, 36, 24, 52, 12, m, .1); },
    flat(s => { stitches(s, [18], 19, 45, '#d8b890'); stitches(s, [36], 25, 51, '#e0c0a0'); for (const [x, y] of [[13, 30], [31, 36]]) { s.fix(x, y, '#d89a6a'); s.fix(x, y + 1, '#d89a6a'); } for (let i = 0; i < 4; i++) s.fix(42 + i, 34 + i * 2, '#e8e0d0'); })]),
  'speed:60': bags([flat(s => rope(s, 24, 8, 24, 18, '#9aa3ad', '#5a626c')), s => { const m = rp('#6a3a22'); bagBody(s, 24, 18, 52, 16, m, .1); },
    s => { const ir = rp('#9aa3ad', { gl: .8 }); for (const y0 of [21, 30, 39, 48]) for (let i = 0; i < 6; i++) { const x = 16 + i * 3, y = y0 + (i % 2); s.ell(x + 1, y, 1.6, 1.4, ir); } },
    flat(s => { for (const y0 of [21, 30, 39, 48]) for (let i = 0; i < 6; i++) s.fix(17 + i * 3, y0 + (i % 2), '#3a3a44'); dots(s, [[18, 26, '#a86a40'], [18, 35, '#a86a40'], [18, 44, '#a86a40']]); })]),
  'speed:80': bags([flat(s => rope(s, 24, 8, 24, 18, '#b8c8e8', '#6a7aa8')), s => { const m = rp('#3a4a7a'); bagBody(s, 25, 18, 52, 16, m, .1); },
    flat(s => { RUNE(s, 25, 35); stitches(s, [19, 31], 22, 48, '#6a7ab8'); for (const [x, y] of [[12, 26], [36, 22], [38, 44], [11, 46], [14, 36]]) { s.fix(x, y, '#9ae8ff'); s.fix(x, y + 1, '#2a8ab8'); } })]),
  /* the Pendulum */
  'dodge:1': pendulum([flat(s => { rope(s, 26, 8, 30, 30); rope(s, 38, 8, 40, 30); }), s => { const m = rp('#d8b860'); bagBody(s, 35, 29, 52, 20, m, .3); s.ell(35, 28, 4, 2.4, m); },
    flat(s => { for (let x = 26; x < 45; x += 2) { s.fix(x, 53 + (x % 4 ? 0 : 1), '#c8a040'); s.fix(x + 1, 52, '#e8d080'); } for (const y of [36, 45]) for (let x = 26; x <= 44; x++) s.fix(x, y, (x % 2) ? '#8a6030' : '#a87a40'); for (const [x, y] of [[30, 40], [38, 32], [41, 48], [29, 49]]) { s.fix(x, y, '#f8e8a0'); s.fix(x + 1, y + 1, '#a88a3a'); } for (const [x, y] of [[33, 26], [36, 25], [38, 27]]) s.fix(x, y, '#e8d080'); })]),
  'dodge:15': pendulum([flat(s => { rope(s, 22, 8, 22, 36); rope(s, 42, 8, 44, 36); }), s => log(s, 14, 52, 40, 5, '#d8b07a', '#e8c890'),
    flat(s => { for (const [x, y] of [[30, 38], [44, 41], [24, 42]]) { s.fix(x, y, '#8a6030'); s.fix(x + 1, y, '#a87a40'); } for (const x of [22, 44]) { s.fix(x, 35, '#8a6a48'); s.fix(x, 45, '#8a6a48'); } })]),
  'dodge:30': pendulum([flat(s => { rope(s, 22, 8, 23, 41); rope(s, 42, 8, 45, 41); }), s => log(s, 12, 52, 47, 7, '#6e4a30', '#c8985a', { furrow: true }),
    flat(s => { for (const [x, y] of [[30, 43], [40, 50]]) { s.ell(x, y, 1.4, 1, rp('#3a2416'), { flat: true }); s.fix(x, y, '#2e1e14'); s.fix(x + 1, y, '#4a3020'); } })]),
  'dodge:45': pendulum([flat(s => { rope(s, 18, 8, 14, 28); rope(s, 30, 8, 26, 28); rope(s, 36, 8, 40, 42); rope(s, 48, 8, 52, 42); }), s => log(s, 8, 32, 31, 4.4, '#d8b07a', '#e8c890'), s => log(s, 30, 56, 46, 5, '#6e4a30', '#c8985a', { furrow: true }),
    flat(s => { for (let i = 0; i < 4; i++) { s.fix(4 + i, 26 + i, '#e8e0d0'); s.fix(58 - i, 40 - i, '#e8e0d0'); } })]),
  'dodge:60': pendulum([flat(s => { rope(s, 22, 8, 22, 38); rope(s, 40, 8, 42, 38); }), s => log(s, 10, 46, 43, 6, '#7a5232', '#c8985a', { furrow: true }),
    s => { const ir = rp('#7a828c', { gl: .8 }); s.poly([[46, 37], [52, 38], [56, 43], [52, 48], [46, 49]], ir); for (const x of [18, 36]) s.rect(x, 37, 3, 13, ir); },
    flat(s => { for (const [x, y] of [[48, 40], [48, 46], [53, 43], [19, 39], [19, 47], [37, 39], [37, 47]]) { s.fix(x, y, '#e8eef4'); s.fix(x + 1, y + 1, '#3a3a44'); } })]),
  'dodge:80': pendulum([flat(s => { rope(s, 22, 8, 22, 38, '#b8c8e8', '#6a7aa8'); rope(s, 40, 8, 42, 38, '#b8c8e8', '#6a7aa8'); }), s => log(s, 10, 46, 43, 6, '#4a3a5a', '#8a7aa8', { furrow: true }),
    s => { const ir = rp('#3a4a7a', { gl: .8 }); s.poly([[46, 37], [52, 38], [57, 43], [52, 48], [46, 49]], ir); for (const x of [18, 36]) s.rect(x, 37, 3, 13, ir); },
    flat(s => { RUNE(s, 51, 43); for (const [x, y] of [[60, 34], [61, 46], [56, 54], [30, 30], [12, 32]]) { s.fix(x, y, '#9ae8ff'); s.fix(x, y + 1, '#2a8ab8'); } for (const x of [19, 37]) { s.fix(x, 42, '#6ae8ff'); s.fix(x, 44, '#6ae8ff'); } })]),
  /* the Haul */
  'recovery:1': haul([s => { const m = rp('#c8a060'); bagBody(s, 16, 38, 58, 18, m, .35); s.ell(16, 37, 3, 2.4, m); },
    flat(s => { for (const y of [44, 50]) for (let x = 9; x <= 23; x++) if ((x + y) % 3 === 0) s.fix(x, y, '#a8804a'); for (const [x, y] of [[12, 35], [14, 33], [18, 33], [20, 35]]) { s.fix(x, y, '#e8d080'); s.fix(x, y + 1, '#c8a040'); } dots(s, [[13, 52, '#6a4a2a'], [14, 52, '#6a4a2a'], [16, 52, '#6a4a2a'], [18, 52, '#6a4a2a'], [19, 52, '#6a4a2a'], [16, 53, '#6a4a2a']]); })], 36),
  'recovery:15': haul([s => { const m = rp('#8a8a90'); s.ell(16, 50, 11, 9, m); s.ell(12, 46, 5, 4, m); },
    flat(s => { for (let k = -2; k <= 2; k++) { for (let y = 41; y <= 59; y++) { const x = Math.round(16 + k * 4 + (y - 50) * .25 * k); if (inE(x, y, 16, 50, 11, 9.4)) s.fix(x, y, '#c8a878'); } } for (const y of [45, 51, 56]) for (let x = 5; x < 28; x++) if (inE(x, y, 16, 50, 11, 9.4) && x % 2) s.fix(x, y, '#a8885a'); rope(s, 16, 36, 10, 42); rope(s, 16, 36, 22, 42); dots(s, [[10, 44, '#e8e8f0'], [11, 43, '#e8e8f0']]); })], 36),
  'recovery:30': haul([s => { const m = rp('#a8a090'); s.ell(16, 46, 12, 12, m); },
    s => { s.ell(16, 46, 3, 3, rp('#3a3630'), { flat: true }); },
    flat(s => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; for (let r = 5; r < 11; r++) if (r % 2 === i % 2) s.fix(Math.round(16 + Math.cos(a) * r), Math.round(46 + Math.sin(a) * r), '#8a8478'); } for (const [x, y] of [[20, 36], [21, 38], [21, 39], [22, 41], [23, 42], [23, 43]]) s.fix(x, y, '#3a3630'); rope(s, 16, 36, 16, 44); })], 34),
  'recovery:45': haul([s => { const m = rp('#5a5e68', { gl: .7 }); s.poly([[4, 42], [28, 42], [27, 46], [21, 47], [21, 52], [26, 56], [26, 59], [6, 59], [6, 56], [11, 52], [11, 47], [7, 46]], m); s.poly([[4, 42], [0, 44], [4, 45]], m); },
    flat(s => { rope(s, 16, 36, 13, 42); rope(s, 16, 36, 19, 42); for (let x = 5; x < 27; x++) s.fix(x, 42, '#c8ccd4'); s.fix(6, 43, '#ffffff'); for (const [x, y] of [[12, 50], [20, 50]]) s.fix(x, y, '#3a3a44'); })], 36),
  'recovery:60': haul([s => { const m = rp('#b8803a', { gl: .8 }); s.poly([[10, 40], [22, 40], [26, 54], [28, 58], [4, 58], [6, 54]], m); s.ell(16, 40, 6, 3, m); s.rect(14, 35, 4, 3, m); },
    flat(s => { for (const [x, y] of [[18, 44], [19, 46], [18, 48], [20, 50], [21, 52], [20, 54], [22, 56], [22, 57]]) { s.fix(x, y, '#4a2a10'); s.fix(x + 1, y, '#e8b060'); } for (let x = 5; x < 28; x++) s.fix(x, 55, '#8a5a20'); for (const x of [8, 12, 16, 20, 24]) s.fix(x, 56, '#f0c878'); rope(s, 16, 34, 16, 36); })], 33),
  'recovery:80': haul([s => { const m = rp('#3a4a6a'); s.rect(5, 41, 22, 18, m); s.poly([[5, 41], [10, 37], [31, 37], [27, 41]], rp('#5a6a8a')); s.poly([[27, 41], [31, 37], [31, 55], [27, 59]], rp('#2a3450')); },
    flat(s => { RUNE(s, 16, 50); for (const [x, y] of [[4, 30], [30, 30], [34, 50], [2, 50], [16, 31]]) { s.fix(x, y, '#9ae8ff'); s.fix(x, y + 1, '#2a8ab8'); } rope(s, 16, 33, 9, 38); rope(s, 16, 33, 24, 38); })], 33)
};
for (const [id, f] of Object.entries(COURSE)) A.NODE_BIG['course:' + id] = f;

A.ITEM_BIG_nodes = Object.keys(A.NODE_BIG).filter(k => /^(wood|mine|thieve|course):/.test(k));
})();
