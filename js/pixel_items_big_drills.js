/* Idlewick pixel art: the practice yards' targets on the 64 x 64 grid (owner, 12 Dec 2026: "Own 64x64 drawings").
   Melee's training yard (straw dummy, oak post, iron-bound dummy on its spring, runed dummy) and Ranged's archery
   range (hay-bale butts, swinging target, long-range boss on its stand, the cliff-top wind range), in the gathering
   subjects' look (js/pixel_items_big_nodes.js): light from the top left, five-step ramps, round forms sphere-lit,
   every part on its own layer and outlined in its material's darkest colour. Each stands on the ground line (row 61)
   at its real size inside the canvas: a dummy a little under a man's height, the butts chest high. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.NODE_BIG) return;
const { Spr, ramp } = A, rp = (c, o) => ramp(c, o), N = 64, G = 61;

/* ---------- the kit (as js/pixel_items_big_nodes.js) ---------- */
/* each, layers and rod for a canvas of any size: the cards use 64 x 64, the training yard's dummies a taller drawing */
const kitOf = (W, H) => {
  const each = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y); };
  const layers = (...ls) => {
    const out = new Array(W * H).fill(null);
    for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(W, H); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined);
      c.forEach((v, i) => { if (v && (!l.clip || out[i])) out[i] = v; }); }
    const s = Spr(W, H); s.render = () => out.slice(); return s;
  };
  const rod = (s, x0, y0, x1, y1, w0, m, w1 = w0) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = (nx + ny < 0) ? 1 : -1;
    each((x, y) => { const px = x + .5 - x0, py = y + .5 - y0, t = (px * dx + py * dy) / (L * L); if (t < -.02 || t > 1.02) return; const d = px * nx + py * ny, w = (w0 + (w1 - w0) * Math.max(0, Math.min(1, t))) / 2; if (Math.abs(d) > w) return;
      const k = d * up / w; s.tone(x, y, m, k > .35 ? 3 : k < -.4 ? 1 : 2); });
  };
  return { each, layers, rod };
};
const { each, layers, rod } = kitOf(N, N);
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const flat = f => ({ f, outline: false });
const clip = f => ({ f, clip: true });
const dots = (s, pts) => pts.forEach(([x, y, c]) => s.fix(x, y, c));
const rope = (s, x0, y0, x1, y1, c = '#c8a878', d = '#8a6a48') => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.fix(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i % 2 ? c : d); };
/* an upright cylinder lit from the left: a post, a torso, a bundle */
function cyl(s, cx, top, bot, w, m, o = {}) {
  for (let y = top; y <= bot; y++) { const half = w / 2; for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) { const nx = (x + .5 - cx) / half; if (Math.abs(nx) > 1) continue;
    let lv = nx < -.55 ? 3 : nx < .3 ? 2 : 1; if (nx < -.72 && !o.matte) lv = 4; s.tone(x, y, m, lv); } }
}
/* a rune mark, as the runed course stations draw it */
const RUNE = (s, x, y, c = '#6ae8ff', d = '#2a8ab8') => { for (const [dx, dy] of [[0, -4], [0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [-2, -2], [-1, -1], [1, -1], [2, -2], [-2, 2], [-1, 1], [2, 1], [3, 2]]) s.fix(x + dx, y + dy, c); s.fix(x + 1, y + 4, d); s.fix(x - 1, y - 4, d); };
/* a cut in wood or straw: a dark slit with its lit lip above */
const cut = (s, x, y, len, dark = '#3a2416', lip = '#e8c890') => { for (let i = 0; i < len; i++) { s.fix(x + i, y + (i >> 1), dark); s.fix(x + i, y + (i >> 1) - 1, lip); } };
/* a painted target face: white, black, blue, red and gold rings (fixed colours inside an outlined disc) */
function face(cx, cy, r, o = {}, each0 = each) { const each = each0;
  return [s => { s.ell(cx, cy, r, r * (o.sq || 1), rp('#f0e6cc'), { flat: true }); },
    flat(s => { const rings = [['#f4ecd8', 1], ['#3a3a44', .8], ['#4a7ac8', .6], ['#c8483c', .4], ['#f0c040', .2]];
      each((x, y) => { const d = Math.hypot((x + .5 - cx) / r, (y + .5 - cy) / (r * (o.sq || 1))); if (d > .92) return; let c = null; for (const [col, t] of rings) if (d <= t + .04) c = col; if (!c) return;
        const lit = (x + .5 - cx) + (y + .5 - cy) < -r * .35 && d > .1; s.fix(x, y, lit && c !== '#3a3a44' ? A.mix(c, '#ffffff', .18) : c); });
      s.fix(Math.round(cx - .5), Math.round(cy - .5), '#fff4b0'); })];
}
/* an arrow stuck in a target: the shaft runs back toward the viewer's left, the fletching at its end */
const arrow = (s, x, y, len = 11, dy = -3, fl = '#c8483c') => { const ex = x - len, ey = y + dy, n = len; for (let i = 0; i <= n; i++) { const ax = Math.round(x - len * i / n), ay = Math.round(y + dy * i / n); s.fix(ax, ay, '#e0b878'); s.fix(ax, ay + 1, '#6a4a2a'); }
  s.fix(x, y, '#3a3a44'); s.fix(x, y + 1, '#3a3a44'); const lt = A.mix(fl, '#ffffff', .3), dk = A.mix(fl, '#000000', .3);
  for (let i = 0; i < 4; i++) { const fx = ex + i, fy = Math.round(ey + dy * -i / n); s.fix(fx, fy - 1, i ? fl : lt); s.fix(fx, fy - 2, i < 2 ? lt : fl); s.fix(fx, fy + 2, dk); s.fix(fx - (i < 1 ? 1 : 0), fy + 3, i < 2 ? dk : fl); } s.fix(ex - 1, ey, '#f4ecd8'); s.fix(ex - 1, ey + 1, '#c8bca0'); };
/* a hay bale seen side-on: lit top, strands along it, two twine bands */
function bale(s, x, y, w, h) { const m = rp('#d8b860'); s.rect(x, y, w, h, m); s.tone(x, y, m, 2); s.tone(x + w - 1, y, m, 2); s.tone(x, y + h - 1, m, 1); s.tone(x + w - 1, y + h - 1, m, 1); }
const baleLines = (x, y, w, h) => flat(s => { for (let j = y + 2; j < y + h - 1; j += 2) for (let i = x + 1 + (j % 4 ? 1 : 0); i < x + w - 1; i += 3) s.fix(i, j, j < y + 4 ? '#f0d890' : '#b8963a');
  for (const tx of [x + Math.round(w * .28), x + Math.round(w * .72)]) for (let j = y; j < y + h; j++) s.fix(tx, j, j % 2 ? '#8a6a30' : '#6a4a20');
  for (const [i, j] of [[x - 1, y + 3], [x - 1, y + h - 3], [x + w, y + 4], [x + 3, y + h]]) s.fix(i, j, '#e8c860'); });

/* the dummies' geometry: a drawing made on the 64 grid (ground row 61, centre column 32) drawn at k times its size on a
   W x H canvas, standing on that canvas's ground row. k = 1 is the card picture; the training yard's taller drawing
   (owner, 12 Dec 2026: "Taller scene drawings") is k = 1.5 on 80 x 96, so a dummy stands chest high beside the
   hero at the scene's own pixel size. Shapes scale; single-pixel detail stays one pixel and is placed, never enlarged. */
const geo = (W, H, k) => { const Gn = H - 3, K = kitOf(W, H), X = x => W / 2 + (x - 32) * k, Y = y => Gn - (G - y) * k;
  return { W, H, k, Gn, ...K, X, Y, x: v => Math.round(X(v)), y: v => Math.round(Y(v)), n: v => Math.max(1, Math.round(v * k)), U: x => 32 + (x - W / 2) / k, V: y => G - (Gn - y) / k,
    ground: (w, c = '#6a5a40') => s => { s.ell(W / 2, Gn + .5, w * k, 1.8, rp(c), { flat: true }); },
    tufts: (w, col = '#6a8a3a') => flat(s => { const ww = w * k; for (let i = 0; i < ww; i += 3) { const x = Math.round(W / 2 - ww / 2 + i), h = 1 + ((i * 7) % 3); for (let j = 0; j < h; j++) s.fix(x + (j > 1 ? 1 : 0), Gn - j, j ? col : '#4a6a2a'); } }),
    /* a run of pixels down a column, between two grid rows (a wrist band, a twine wrap) */
    vrun: (s, x, y0, y1, c0, c1) => { for (let y = Math.round(Y(y0)); y <= Math.round(Y(y1)); y++) s.fix(Math.round(X(x)), y, y % 2 ? c0 : c1); } };
};
const G64 = geo(N, N, 1);
/* the yard's own drawings, by target: wide enough for its arms, its frame or its cliff at that size */
const SCENE_GEO = { melee: () => geo(80, 96, 1.5), 'ranged:butts': () => geo(104, 96, 2), ranged: () => geo(96, 96, 1.5) };

const DUMMY = {
  /* Straw dummy: a post with a crossbar, a straw body tied with twine, a sacking head with stitched eyes */
  straw: g => { const { X, Y, x, y, n, U, V, k } = g; return g.layers(g.ground(16),
    s => { const w = rp('#8a6038'); g.rod(s, X(32), Y(61), X(32), Y(20), 4 * k, w); g.rod(s, X(13), Y(29), X(51), Y(29), 3 * k, w); },
    s => { const m = rp('#d8b860'); s.ell(X(18), Y(29), 6 * k, 3.4 * k, m); s.ell(X(46), Y(29), 6 * k, 3.4 * k, m);
      for (let yy = y(25); yy <= y(52); yy++) { const v = V(yy), t = (v - 25) / 27, half = (v < 28 ? 6 + (v - 25) * 1.4 : t < .7 ? 10 - (t - .1) * 4.5 : 7.3 + (t - .7) * 7) * k;
        for (let xx = Math.floor(X(32) - half); xx <= Math.ceil(X(32) + half); xx++) { const nx = (xx + .5 - X(32)) / half; if (Math.abs(nx) > 1) continue; s.tone(xx, yy, m, nx < -.6 ? 4 : nx < -.2 ? 3 : nx < .45 ? 2 : 1); } } },
    s => { const m = rp('#c8aa74'); s.ell(X(32), Y(15), 7 * k, 7.4 * k, m); s.rect(x(30), y(21), n(5), n(3), m); },
    flat(s => { const T1 = '#8a6a30', T2 = '#6a4a20';
      /* straw strands, darker in the hollows */ for (let xx = x(24); xx <= x(40); xx++) for (let yy = y(27); yy <= y(51); yy++) { const u = U(xx), v = V(yy);
        if (Math.abs(u - 32) < 8 - (v > 40 && v < 47 ? 1.5 : 0) && (xx * 5 + (yy >> 2)) % 4 === 0 && yy !== y(33) && yy !== y(45)) s.fix(xx, yy, u < 30 ? '#f8e8a8' : u > 35 ? '#a8883a' : '#c8a448'); }
      for (const cx of [18, 46]) for (let xx = x(cx - 5); xx <= x(cx + 5); xx += 2) s.fix(xx, y(29), '#b8963a');
      /* twine at the neck, the waist and the wrists */ for (let xx = x(23); xx <= x(41); xx++) { if (Math.abs(U(xx) - 32) > 9) continue; s.fix(xx, y(33), xx % 2 ? T1 : T2); } for (let xx = x(25); xx <= x(39); xx++) s.fix(xx, y(45), xx % 2 ? T1 : T2); for (let xx = x(29); xx <= x(35); xx++) s.fix(xx, y(23), xx % 2 ? T1 : T2);
      for (const wx of [23, 41]) g.vrun(s, wx, 28, 30, T1, T2);
      /* straw poking from the wrists, the hem and the crown */ for (const [a, b] of [[11, 28], [10, 29], [11, 30], [53, 28], [54, 29], [53, 30], [26, 52], [29, 53], [32, 54], [35, 53], [38, 52], [31, 7], [33, 6], [34, 8]]) s.fix(x(a), y(b), (a + b) % 2 ? '#f0d890' : '#c8a040');
      /* stitched face: cross-stitch eyes, a running-stitch mouth, a patch */ for (const ex of [29, 35]) { const ax = x(ex), ay = y(13); s.fix(ax, ay, '#4a3420'); s.fix(ax + 1, ay + 1, '#4a3420'); s.fix(ax + 1, ay, '#4a3420'); s.fix(ax, ay + 1, '#4a3420'); }
      for (const mx of [29, 31, 33, 35]) s.fix(x(mx), y(18), '#6a4a30'); for (let xx = x(27); xx < x(27) + n(3); xx++) for (let yy = y(9); yy < y(9) + n(2); yy++) s.fix(xx, yy, (xx + yy) % 2 ? '#a88a58' : '#b89a68'); for (let yy = y(9); yy < y(9) + n(2); yy++) s.fix(x(27) - 1, yy, '#6a4a30');
      /* last week's practice: two cuts in the straw */ cut(s, x(34), y(37), n(4), '#6a4a20', '#f8e8a8'); cut(s, x(27), y(41), n(3), '#6a4a20', '#f8e8a8');
      /* loose straw on the ground */ for (const [a, b] of [[22, 60], [23, 60], [40, 59], [41, 60], [44, 60], [19, 61]]) s.fix(x(a), y(b), '#e8c860'); }), g.tufts(18)); },

  /* Oak post: a pell of seasoned oak, its face hacked by a thousand drills, rope wrapped at the striking heights */
  oak: g => { const { X, Y, x, y, n, U, k } = g; return g.layers(g.ground(14, '#5a4a34'), s => { s.ell(X(32), Y(59), 10 * k, 3 * k, rp('#7a6a52'), { flat: true }); },
    s => { cyl(s, X(32), y(9), y(60), 14 * k, rp('#8a6038')); s.ell(X(32), Y(9), 7 * k, 2.2 * k, rp('#c8985a'), { flat: true }); },
    clip(s => { /* bark left on the foot */ const b = rp('#5a3e28'); for (let yy = y(49); yy <= y(60); yy++) for (let xx = x(25); xx <= x(39); xx++) { if (yy - y(49) < ((xx * 7) % 5)) continue; const fur = (xx + (yy >> 2)) % 3 === 0, u = U(xx); s.tone(xx, yy, b, fur ? 1 : u < 29 ? 3 : u > 36 ? 1 : 2); } }),
    s => { const r = rp('#b89868'); for (const y0 of [19, 37]) for (let yy = y(y0); yy < y(y0) + n(4); yy++) for (let xx = x(24); xx <= x(40); xx++) { const nx = (xx + .5 - X(32)) / (8 * k); if (Math.abs(nx) <= 1) s.tone(xx, yy, r, (yy - y(y0)) % 2 ? (nx < -.3 ? 3 : 2) : (nx < -.3 ? 2 : 1)); } },
    flat(s => { const band = yy => [19, 37].some(y0 => yy >= y(y0) && yy < y(y0) + n(4));
      /* end grain on top: rings round the heart, a check crack */ for (let xx = x(27); xx <= x(37); xx++) s.fix(xx, y(9), (xx % 3) ? '#a87a48' : '#e0b878'); s.fix(x(32), y(9), '#6a4a30'); s.fix(x(33), y(9) - 1, '#6a4a30'); s.fix(x(30), y(9) + 1, '#6a4a30');
      /* grain running down the post */ for (const gx of [28, 31, 35, 37]) { const xx = x(gx); for (let yy = y(12); yy < y(50); yy++) if ((yy + xx * 3) % 6 < 3 && !band(yy)) s.fix(xx, yy, gx < 30 ? '#b8885a' : '#6e4a2c'); }
      /* the hacked face: notches, each with a pale cut face */ for (const [a, b, l] of [[26, 15, 4], [33, 16, 5], [27, 27, 5], [34, 29, 4], [29, 32, 3], [26, 44, 4], [33, 46, 5]]) cut(s, x(a), y(b), n(l), '#3a2416', '#f0d098');
      /* rope turns: a darker twist line on each */ for (const y0 of [19, 37]) for (let xx = x(24); xx <= x(40); xx += 2) { s.fix(xx, y(y0) + 1 + (xx % 4 ? 1 : 0), '#7a5a38'); if (k > 1) s.fix(xx + 1, y(y0) + n(4) - 2 + (xx % 4 ? 0 : 1), '#7a5a38'); }
      /* chips at the foot */ for (const [a, b] of [[20, 59], [22, 60], [42, 59], [44, 60], [45, 59]]) { s.fix(x(a), y(b), '#e0b878'); s.fix(x(a) + 1, y(b), '#a87a48'); } })); },

  /* Iron-bound dummy: an oak torso bound in iron on a coiled spring in a heavy block, so it swings back when struck */
  iron: g => { const { X, Y, x, y, n, U, k } = g, IR = () => rp('#7a828c', { gl: .8 }), coil = i => 50 - i * 2.6;
    return g.layers(g.ground(18, '#5a4a34'), s => { const w = rp('#6e4a30'); s.rect(x(19), y(53), n(26), g.Gn - y(53), w); s.rect(x(21), y(51), n(22), y(53) - y(51), rp('#8a6038')); },
    s => { const ir = IR(); s.rect(x(29), y(37), n(6), n(3), ir); for (let i = 0; i < 5; i++) g.rod(s, X(26), Y(coil(i)), X(38), Y(coil(i) - 1.6), 1.6 * k, ir); },
    s => { cyl(s, X(32), y(16), y(38), 17 * k, rp('#8a6038')); s.ell(X(32), Y(16), 8.5 * k, 3 * k, rp('#8a6038')); },
    s => { const ir = IR(); for (const b of [19, 27, 35]) for (let yy = y(b); yy < y(b) + n(2); yy++) for (let xx = x(23); xx <= x(41); xx++) { const nx = (xx + .5 - X(32)) / (9 * k); if (Math.abs(nx) <= .98) s.tone(xx, yy, ir, nx < -.5 ? 3 : nx < .3 ? 2 : 1); } },
    s => { const w = rp('#8a6038'); s.ell(X(32), Y(9), 6 * k, 6 * k, w); g.rod(s, X(41), Y(24), X(55), Y(19), 3.4 * k, w, 2.6 * k); g.rod(s, X(23), Y(26), X(10), Y(31), 3.4 * k, w, 2.6 * k); },
    s => { const ir = IR(); s.rect(x(26), y(7), n(13), n(2), ir); s.ell(X(56), Y(18.6), 2 * k, 2 * k, ir); s.ell(X(9), Y(31.6), 2 * k, 2 * k, ir); },
    flat(s => { const bands = [19, 27, 35];
      /* rivets on each band and the cap */ for (const b of bands) for (const rx of [25, 29, 33, 37]) { s.fix(x(rx), y(b), '#e8eef4'); s.fix(x(rx) + 1, y(b) + 1, '#3a3a44'); } for (const rx of [28, 32, 36]) s.fix(x(rx), y(7), '#e8eef4');
      /* the spring's lit coils and dark gaps */ for (let i = 0; i < 5; i++) { const c = coil(i); s.fix(x(28), Math.round(Y(c - .3)), '#e8eef4'); s.fix(x(29), Math.round(Y(c - .5)), '#c8d0d8'); for (let xx = x(30); xx <= x(34); xx++) s.fix(xx, Math.round(Y(c + 1.1 - (U(xx) - 26) * 1.6 / 12)), '#3a3a44'); }
      /* wood grain, dents in the bands, a cut on the shoulder */ for (const gx of [27, 30, 35]) for (let yy = y(21); yy < y(35); yy += 3) if (!bands.some(b => yy >= y(b) && yy < y(b) + n(2))) s.fix(x(gx), yy, gx < 29 ? '#b8885a' : '#6e4a2c'); s.fix(x(38), y(28), '#4a5058'); s.fix(x(26), y(36), '#4a5058'); cut(s, x(34), y(23), n(4), '#3a2416', '#f0d098');
      /* bolts in the block */ for (const bx of [22, 41]) { s.fix(x(bx), y(56), '#c8ccd4'); s.fix(x(bx) + 1, y(56) + 1, '#3a3a44'); }
      /* it springs: a swing mark either side of the head */ for (let i = 0; i < n(4); i++) { s.fix(x(19) + i, y(6) - Math.floor(i / (2 * k)), '#e8e0d0'); s.fix(x(45) - i, y(6) - Math.floor(i / (2 * k)), '#e8e0d0'); } })); },

  /* Runed dummy: blackwood and silver, carved with runes that glow when a blow lands; it carries a round shield */
  runed: g => { const { X, Y, x, y, n, k } = g, SV = () => rp('#b8c8e8', { gl: .8 });
    return g.layers(g.ground(18, '#4a4458'), s => { const st = rp('#6a6878'); s.rect(x(20), y(53), n(24), g.Gn - y(53), st); s.poly([[X(22), Y(53)], [X(42), Y(53)], [X(40), Y(50)], [X(24), Y(50)]], rp('#8a8898')); },
    s => { cyl(s, X(32), y(32), y(50), 6 * k, rp('#3a3048')); },
    s => { cyl(s, X(32), y(16), y(34), 17 * k, rp('#4a3a5a')); s.ell(X(32), Y(16), 8.5 * k, 3 * k, rp('#4a3a5a')); s.ell(X(32), Y(34), 8.5 * k, 2.6 * k, rp('#4a3a5a')); },
    s => { const sv = SV(); for (const b of [17, 31]) for (let yy = y(b); yy < y(b) + n(1); yy++) for (let xx = x(23); xx <= x(41); xx++) { const nx = (xx + .5 - X(32)) / (9 * k); if (Math.abs(nx) <= .98) s.tone(xx, yy, sv, nx < -.4 ? 3 : 2); } },
    s => { const w = rp('#4a3a5a'); s.ell(X(32), Y(9), 6 * k, 6 * k, w); g.rod(s, X(23), Y(24), X(12), Y(31), 3.4 * k, w, 2.6 * k); },
    s => { s.ell(X(48), Y(27), 9 * k, 10 * k, rp('#3a4a7a')); },
    s => { const sv = SV(); s.ell(X(48), Y(27), 2.4 * k, 2.4 * k, sv); s.rect(x(26), y(6), n(13), n(2), sv); s.ell(X(11), Y(31.6), 2 * k, 2 * k, sv); },
    flat(s => { RUNE(s, x(31), y(24)); RUNE(s, x(48), y(27), '#9ae8ff', '#2a8ab8');
      /* the shield's silver rim, lit where the light falls */ g.each((xx, yy) => { const d = Math.hypot((xx + .5 - X(48)) / (9 * k), (yy + .5 - Y(27)) / (10 * k)); if (d > 1 - .14 / k && d <= .98) s.fix(xx, yy, (xx - X(48)) + (yy - Y(27)) < 0 ? '#e8eef8' : '#6a7aa8'); });
      /* eyes that glow */ for (const ex of [30, 35]) { s.fix(x(ex), y(9), '#9ae8ff'); s.fix(x(ex) - 1, y(9), '#6ae8ff'); }
      /* the plinth's carved rune and glints, sparks in the air */ for (const [a, b] of [[30, 56], [31, 57], [32, 56], [33, 57], [34, 56]]) s.fix(x(a), y(b), '#6ae8ff');
      for (const [a, b] of [[14, 14], [18, 8], [52, 12], [58, 40], [8, 42], [44, 46]]) { s.fix(x(a), y(b), '#9ae8ff'); s.fix(x(a), y(b) + 1, '#2a8ab8'); }
      for (const gx of [27, 37]) for (let yy = y(20); yy < y(30); yy += 3) s.fix(x(gx), yy, '#6a5a7a'); })); }
};

/* the range's targets on the same geometry as the dummies; the butts' yard drawing is 2x so they stand chest high */
const RANGED = {
  /* Hay-bale butts: three bales stacked chest high, the painted face pinned to the top one, last session's arrows in */
  butts: g => { const { X, Y, x, y, n, k } = g; return g.layers(g.ground(26), s => { bale(s, x(7), y(47), n(24), n(14)); bale(s, x(32), y(47), n(25), n(14)); }, baleLines(x(7), y(47), n(24), n(14)), baleLines(x(32), y(47), n(25), n(14)),
    s => bale(s, x(17), y(31), n(30), n(16)), baleLines(x(17), y(31), n(30), n(16)),
    ...face(X(32), Y(36), 11 * k, { sq: .95 }, g.each),
    flat(s => { /* pins at the face's corners */ for (const [a, b] of [[23, 27], [41, 27], [23, 45], [41, 45]]) { s.fix(x(a), y(b), '#e8eef4'); s.fix(x(a) + 1, y(b) + 1, '#5a5a64'); }
      arrow(s, x(31), y(34), n(12), -4 * k); arrow(s, x(36), y(40), n(11), -3 * k, '#4a7ac8'); arrow(s, x(22), y(52), n(10), -3 * k, '#e8e0d0'); /* one missed, in the bale */ }), g.tufts(30)); },

  /* Swinging target: a painted disc hung by two ropes from a frame, caught mid-swing */
  swing: g => { const { X, Y, x, y, n, k, Gn } = g; return g.layers(g.ground(28), s => { const w = rp('#8a6038'); s.rect(x(6), y(6), n(5), Gn - y(6), w); s.rect(x(53), y(6), n(5), Gn - y(6), w); s.rect(x(3), y(3), n(58), n(5), rp('#9b7a4e')); g.rod(s, X(9), Y(18), X(19), Y(7), 3 * k, w); g.rod(s, X(55), Y(18), X(45), Y(7), 3 * k, w); s.rect(x(3), y(57), n(11), Gn - y(57), w); s.rect(x(50), y(57), n(11), Gn - y(57), w); },
    flat(s => { rope(s, x(30), y(8), x(36), y(28)); rope(s, x(42), y(8), x(47), y(29)); for (const [a, b] of [[30, 6], [42, 6], [4, 5], [59, 5]]) s.fix(x(a), y(b), '#c8c0b0'); }),
    s => { s.ell(X(41), Y(39), 11.5 * k, 11.5 * k, rp('#a8784a')); },
    ...face(X(41), Y(39), 9 * k, {}, g.each),
    flat(s => { /* the disc's plank joins showing under the paint at its rim, iron staples for the ropes */ for (const b of [33, 45]) for (let xx = x(31); xx <= x(51); xx++) if (!inE(xx, y(b), X(41), Y(39), 9 * k, 9 * k) && inE(xx, y(b), X(41), Y(39), 11.4 * k, 11.4 * k)) s.fix(xx, y(b), '#6e4a2c');
      for (const [a, b] of [[36, 28], [47, 29]]) { s.fix(x(a), y(b), '#c8ccd4'); s.fix(x(a), y(b) + 1, '#5a5a64'); }
      /* it swings: an arc behind it */ const m = Math.round(9 * k); for (let i = 0; i < m; i++) { const a = Math.PI * (.62 + i * .36 / m), xx = Math.round(X(36) + Math.cos(a) * 26 * k), yy = Math.round(Y(8) + Math.sin(a) * 34 * k); s.fix(xx, yy, i % 2 ? '#e8e0d0' : '#b8b0a0'); }
      arrow(s, x(44), y(37), n(11), -3 * k); }), g.tufts(30, '#6a8a3a')); },

  /* Long range: the big boss of coiled straw on its tripod stand at the far end of the meadow, the distance stake
     with its flag in front */
  long: g => { const { X, Y, x, y, n, k, Gn } = g; return g.layers(g.ground(24), s => { const w = rp('#8a6038'); g.rod(s, X(22), Y(61), X(30), Y(12), 3 * k, w, 2.4 * k); g.rod(s, X(44), Y(61), X(36), Y(12), 3 * k, w, 2.4 * k); g.rod(s, X(33), Y(58), X(33), Y(16), 2.6 * k, w); s.rect(x(24), y(50), n(18), n(2), rp('#9b7a4e')); },
    s => { s.ell(X(33), Y(30), 15 * k, 15 * k, rp('#c8a860')); },
    flat(s => { /* the boss's coils: rings of straw rope */ g.each((xx, yy) => { const d = Math.hypot(xx + .5 - X(33), yy + .5 - Y(30)) / k; if (d <= 14.6 && d > 13 && ((xx * 7 + yy * 3) % 4 < 2)) s.fix(xx, yy, (xx - X(33)) + (yy - Y(30)) < 0 ? '#e8d090' : '#8a6a30'); }); }),
    ...face(X(33), Y(30), 12 * k, {}, g.each),
    flat(s => { arrow(s, x(31), y(28), n(12), -4 * k); arrow(s, x(37), y(34), n(11), -3 * k, '#e8e0d0'); }),
    /* the distance stake: white-capped, a red pennant, a painted plate with the yards in notches */
    s => { const w = rp('#e8dcc0'); s.rect(x(6), y(38), n(3), Gn - y(38), rp('#8a6038')); s.rect(x(6), y(35), n(3), n(4), w); s.rect(x(3), y(46), n(9), n(6), rp('#e8dcc0')); },
    s => { s.poly([[X(9), Y(35)], [X(18), Y(37.5)], [X(9), Y(40)]], rp('#c8483c')); },
    flat(s => { for (const a of [5, 7, 9]) { s.fix(x(a), y(48), '#3a3a44'); s.fix(x(a), y(48) + 1, '#3a3a44'); } s.fix(x(5), y(50), '#3a3a44'); s.fix(x(9), y(50), '#3a3a44'); s.fix(x(10), y(36), '#e86a5a'); s.fix(x(11), y(37), '#e86a5a'); }), g.tufts(30)); },

  /* Wind range: a target staked on the cliff top, weighted with stones, a windsock and pennants streaming off the sea */
  wind: g => { const { X, Y, x, y, n, k, W } = g, P = pts => pts.map(([a, b]) => [X(a), Y(b)]);
    return g.layers(s => { s.poly(P([[0, 46], [10, 42], [26, 43], [40, 45], [56, 44], [64, 47], [64, 64], [0, 64]]), rp('#8a8478')); },
    s => { s.poly(P([[0, 46], [10, 42], [26, 43], [40, 45], [56, 44], [64, 47], [64, 49], [40, 48], [24, 46], [10, 45], [0, 49]]), rp('#6a8a3a')); },
    flat(s => { /* the rock's strata and cracks, lit faces */ for (let xx = x(2); xx < x(62); xx++) { if ((xx * 5) % 9 < 4) s.fix(xx, y(54) + ((xx >> 3) % 2), '#6a645a'); if ((xx * 3) % 11 < 3) s.fix(xx, y(59), '#5a564e'); } for (const [a, b] of [[12, 51], [13, 52], [13, 53], [44, 53], [45, 54], [45, 55], [30, 57], [31, 58]]) s.fix(x(a), y(b), '#4a463e');
      for (const [a, b] of [[4, 50], [5, 50], [20, 51], [21, 51], [36, 52], [52, 51], [53, 51]]) s.fix(x(a), y(b), '#b8b0a0');
      /* grass bent by the wind */ for (let xx = x(1); xx < x(63); xx += 3) { s.fix(xx, y(44) - ((xx * 7) % 2), '#8aaa4a'); s.fix(xx + 1, y(43) - ((xx * 7) % 2), '#a8c860'); } }),
    s => { const w = rp('#8a6038'); g.rod(s, X(22), Y(46), X(28), Y(14), 3 * k, w, 2.4 * k); g.rod(s, X(42), Y(46), X(36), Y(14), 3 * k, w, 2.4 * k); s.ell(X(25), Y(45), 3.4 * k, 2.4 * k, rp('#9a948c')); s.ell(X(40), Y(46), 3.4 * k, 2.4 * k, rp('#9a948c')); },
    s => bale(s, x(21), y(18), n(22), n(22)), baleLines(x(21), y(18), n(22), n(22)),
    ...face(X(32), Y(29), 9 * k, {}, g.each),
    /* the pole, the windsock streaming right, a pennant below it */
    s => { s.rect(x(52), y(6), n(2), n(40), rp('#8a6038')); s.ell(X(53), Y(5), 1.6 * k, 1.6 * k, rp('#c8b070')); },
    s => { s.poly(P([[54, 8], [63, 10], [63, 14], [54, 16]]), rp('#e8e0d0')); },
    clip(s => { const r = rp('#c8483c'); for (let yy = y(6); yy < y(18); yy++) for (const a of [54, 59]) for (let xx = x(a); xx < x(a + 2); xx++) s.tone(xx, yy, r, yy < y(10) ? 3 : 2); }),
    s => { s.poly(P([[54, 20], [62, 21], [54, 24]]), rp('#4a7ac8')); },
    flat(s => { arrow(s, x(34), y(28), n(11), -3 * k); /* gusts */ for (const [a, b, l] of [[2, 12, 7], [8, 20, 5], [4, 30, 6], [46, 34, 4]]) for (let i = 0; i < n(l); i++) s.fix(x(a) + i, y(b), i % 2 ? '#e8eef4' : '#b8c8d8'); })); }
};

const DRILL = {
  /* ---------- Melee: the training yard (cards from the 64 grid; the yard's own taller drawings are A.drillScene) ---------- */
  'melee:straw': () => DUMMY.straw(G64),
  'melee:oak': () => DUMMY.oak(G64),
  'melee:iron': () => DUMMY.iron(G64),
  'melee:runed': () => DUMMY.runed(G64),

  /* ---------- Ranged: the archery range ---------- */
  'ranged:butts': () => RANGED.butts(G64),
  'ranged:swing': () => RANGED.swing(G64),
  'ranged:long': () => RANGED.long(G64),
  'ranged:wind': () => RANGED.wind(G64)
};
for (const [id, f] of Object.entries(DRILL)) A.NODE_BIG['drill:' + id] = f;
/* the practice target as the yard shows it, at the scene's own pixel size: the dummies' taller drawings, the ranged targets'
   own 64 x 64 (the butts are chest high at that size). A canvas, cached; null for an unknown drill */
const sceneCache = new Map();
/* small chips (the field guide's Next up): a 32 x 32 window of the card drawing around the thing you strike */
const CROP = { 'melee:straw': [32, 22], 'melee:oak': [32, 26], 'melee:iron': [32, 24], 'melee:runed': [38, 24], 'ranged:butts': [32, 38], 'ranged:swing': [41, 36], 'ranged:long': [33, 30], 'ranged:wind': [34, 26] };
A.drillCardUrl = id => DRILL[id] ? A.url('drillcard:' + id, () => { const [cx, cy] = CROP[id] || [32, 32], x0 = Math.max(0, Math.min(32, cx - 16)), y0 = Math.max(0, Math.min(32, cy - 16)), cols = DRILL[id]().render(), s = Spr(32, 32);
  s.render = () => { const out = new Array(32 * 32).fill(null); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) out[y * 32 + x] = cols[(y + y0) * N + x + x0]; return out; }; return s; }) : null;
A.drillScene = id => { if (sceneCache.has(id)) return sceneCache.get(id); const [style, v] = String(id).split(':');
  const book = style === 'melee' ? DUMMY : style === 'ranged' ? RANGED : null, mk = SCENE_GEO[id] || SCENE_GEO[style], spr = book && book[v] && mk ? book[v](mk()) : null, c = spr ? A.toCanvas(spr) : null; sceneCache.set(id, c); return c; };
/* the same as a picture for the scene before work starts: { url, w, h } */
const sceneUrls = new Map();
A.drillSceneUrl = id => { if (!sceneUrls.has(id)) { const c = A.drillScene(id); sceneUrls.set(id, c ? { url: c.toDataURL(), w: c.width, h: c.height } : null); } return sceneUrls.get(id); };
})();
