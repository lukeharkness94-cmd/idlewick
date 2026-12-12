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
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined);
    c.forEach((v, i) => { if (v && (!l.clip || out[i])) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const flat = f => ({ f, outline: false });
const clip = f => ({ f, clip: true });
const dots = (s, pts) => pts.forEach(([x, y, c]) => s.fix(x, y, c));
function rod(s, x0, y0, x1, y1, w0, m, w1 = w0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = (nx + ny < 0) ? 1 : -1;
  each((x, y) => { const px = x + .5 - x0, py = y + .5 - y0, t = (px * dx + py * dy) / (L * L); if (t < -.02 || t > 1.02) return; const d = px * nx + py * ny, w = (w0 + (w1 - w0) * Math.max(0, Math.min(1, t))) / 2; if (Math.abs(d) > w) return;
    const k = d * up / w; s.tone(x, y, m, k > .35 ? 3 : k < -.4 ? 1 : 2); });
}
const rope = (s, x0, y0, x1, y1, c = '#c8a878', d = '#8a6a48') => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.fix(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i % 2 ? c : d); };
/* an upright cylinder lit from the left: a post, a torso, a bundle */
function cyl(s, cx, top, bot, w, m, o = {}) {
  for (let y = top; y <= bot; y++) { const half = w / 2; for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) { const nx = (x + .5 - cx) / half; if (Math.abs(nx) > 1) continue;
    let lv = nx < -.55 ? 3 : nx < .3 ? 2 : 1; if (nx < -.72 && !o.matte) lv = 4; s.tone(x, y, m, lv); } }
}
const tufts = (w = 22, cx = 32, col = '#6a8a3a') => flat(s => { for (let i = 0; i < w; i += 3) { const x = cx - w / 2 + i, h = 1 + ((i * 7) % 3); for (let j = 0; j < h; j++) s.fix(x + (j > 1 ? 1 : 0), G - j, j ? col : '#4a6a2a'); } });
const ground = (w = 22, c = '#6a5a40') => s => { s.ell(32, G + .5, w, 1.8, rp(c), { flat: true }); };
/* a rune mark, as the runed course stations draw it */
const RUNE = (s, x, y, c = '#6ae8ff', d = '#2a8ab8') => { for (const [dx, dy] of [[0, -4], [0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [-2, -2], [-1, -1], [1, -1], [2, -2], [-2, 2], [-1, 1], [2, 1], [3, 2]]) s.fix(x + dx, y + dy, c); s.fix(x + 1, y + 4, d); s.fix(x - 1, y - 4, d); };
/* a cut in wood or straw: a dark slit with its lit lip above */
const cut = (s, x, y, len, dark = '#3a2416', lip = '#e8c890') => { for (let i = 0; i < len; i++) { s.fix(x + i, y + (i >> 1), dark); s.fix(x + i, y + (i >> 1) - 1, lip); } };
/* a painted target face: white, black, blue, red and gold rings (fixed colours inside an outlined disc) */
function face(cx, cy, r, o = {}) {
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

const DRILL = {
  /* ---------- Melee: the training yard ---------- */
  /* Straw dummy: a post with a crossbar, a straw body tied with twine, a sacking head with stitched eyes */
  'melee:straw': () => layers(ground(16), s => { const w = rp('#8a6038'); rod(s, 32, 61, 32, 20, 4, w); rod(s, 13, 29, 51, 29, 3, w); },
    s => { const m = rp('#d8b860'); s.ell(18, 29, 6, 3.4, m); s.ell(46, 29, 6, 3.4, m);
      for (let y = 25; y <= 52; y++) { const t = (y - 25) / 27, half = y < 28 ? 6 + (y - 25) * 1.4 : t < .7 ? 10 - (t - .1) * 4.5 : 7.3 + (t - .7) * 7; for (let x = Math.floor(32 - half); x <= Math.ceil(32 + half); x++) { const nx = (x + .5 - 32) / half; if (Math.abs(nx) > 1) continue; s.tone(x, y, m, nx < -.6 ? 4 : nx < -.2 ? 3 : nx < .45 ? 2 : 1); } } },
    s => { const m = rp('#c8aa74'); s.ell(32, 15, 7, 7.4, m); s.rect(30, 21, 5, 3, m); },
    flat(s => { /* straw strands, darker in the hollows */ for (let x = 24; x <= 40; x++) for (let y = 27; y <= 51; y++) if (Math.abs(x - 32) < 8 - (y > 40 && y < 47 ? 1.5 : 0) && (x * 5 + (y >> 2)) % 4 === 0 && y !== 33 && y !== 45) s.fix(x, y, x < 30 ? '#f8e8a8' : x > 35 ? '#a8883a' : '#c8a448');
      for (const [cx] of [[18], [46]]) for (let x = cx - 5; x <= cx + 5; x += 2) s.fix(x, 29, '#b8963a');
      /* twine at the neck, the waist and the wrists */ for (let x = 23; x <= 41; x++) { if (Math.abs(x - 32) > 9) continue; s.fix(x, 33, x % 2 ? '#8a6a30' : '#6a4a20'); } for (let x = 25; x <= 39; x++) s.fix(x, 45, x % 2 ? '#8a6a30' : '#6a4a20'); for (let x = 29; x <= 35; x++) s.fix(x, 23, x % 2 ? '#8a6a30' : '#6a4a20');
      for (const x of [23, 41]) { s.fix(x, 28, '#6a4a20'); s.fix(x, 29, '#8a6a30'); s.fix(x, 30, '#6a4a20'); }
      /* straw poking from the wrists, the hem and the crown */ for (const [x, y] of [[11, 28], [10, 29], [11, 30], [53, 28], [54, 29], [53, 30], [26, 52], [29, 53], [32, 54], [35, 53], [38, 52], [31, 7], [33, 6], [34, 8]]) s.fix(x, y, (x + y) % 2 ? '#f0d890' : '#c8a040');
      /* stitched face: cross-stitch eyes, a running-stitch mouth, a patch */ for (const ex of [29, 35]) { s.fix(ex, 13, '#4a3420'); s.fix(ex + 1, 14, '#4a3420'); s.fix(ex + 1, 13, '#4a3420'); s.fix(ex, 14, '#4a3420'); }
      for (const x of [29, 31, 33, 35]) s.fix(x, 18, '#6a4a30'); for (let x = 27; x < 30; x++) for (let y = 9; y < 11; y++) s.fix(x, y, (x + y) % 2 ? '#a88a58' : '#b89a68'); s.fix(26, 9, '#6a4a30'); s.fix(26, 10, '#6a4a30');
      /* last week's practice: two cuts in the straw */ cut(s, 34, 37, 4, '#6a4a20', '#f8e8a8'); cut(s, 27, 41, 3, '#6a4a20', '#f8e8a8');
      /* loose straw on the ground */ for (const [x, y] of [[22, 60], [23, 60], [40, 59], [41, 60], [44, 60], [19, 61]]) s.fix(x, y, '#e8c860'); }), tufts(18)),

  /* Oak post: a pell of seasoned oak, its face hacked by a thousand drills, rope wrapped at the striking heights */
  'melee:oak': () => layers(ground(14, '#5a4a34'), s => { s.ell(32, 59, 10, 3, rp('#7a6a52'), { flat: true }); },
    s => { cyl(s, 32, 9, 60, 14, rp('#8a6038')); s.ell(32, 9, 7, 2.2, rp('#c8985a'), { flat: true }); },
    clip(s => { /* bark left on the foot */ const b = rp('#5a3e28'); for (let y = 49; y <= 60; y++) for (let x = 25; x <= 39; x++) { const edge = y - 49 < ((x * 7) % 5); if (edge) continue; const fur = (x + (y >> 2)) % 3 === 0; s.tone(x, y, b, fur ? 1 : x < 29 ? 3 : x > 36 ? 1 : 2); } }),
    s => { const r = rp('#b89868'); for (const y0 of [19, 37]) for (let y = y0; y < y0 + 4; y++) for (let x = 24; x <= 40; x++) { const nx = (x + .5 - 32) / 8; if (Math.abs(nx) <= 1) s.tone(x, y, r, (y - y0) % 2 ? (nx < -.3 ? 3 : 2) : (nx < -.3 ? 2 : 1)); } },
    flat(s => { /* end grain on top: rings round the heart, a check crack */ for (let x = 27; x <= 37; x++) { s.fix(x, 9, (x % 3) ? '#a87a48' : '#e0b878'); } s.fix(32, 9, '#6a4a30'); s.fix(33, 8, '#6a4a30'); s.fix(30, 10, '#6a4a30');
      /* grain running down the post */ for (const x of [28, 31, 35, 37]) for (let y = 12; y < 50; y += 1) if ((y + x * 3) % 6 < 3 && !(y >= 19 && y < 23) && !(y >= 37 && y < 41)) s.fix(x, y, x < 30 ? '#b8885a' : '#6e4a2c');
      /* the hacked face: notches, each with a pale cut face */ for (const [x, y, l] of [[26, 15, 4], [33, 16, 5], [27, 27, 5], [34, 29, 4], [29, 32, 3], [26, 44, 4], [33, 46, 5]]) cut(s, x, y, l, '#3a2416', '#f0d098');
      /* rope turns: a darker twist line on each */ for (const y0 of [19, 37]) for (let x = 24; x <= 40; x += 2) s.fix(x, y0 + 1 + (x % 4 ? 1 : 0), '#7a5a38');
      /* chips at the foot */ for (const [x, y] of [[20, 59], [22, 60], [42, 59], [44, 60], [45, 59]]) { s.fix(x, y, '#e0b878'); s.fix(x + 1, y, '#a87a48'); } })),

  /* Iron-bound dummy: an oak torso bound in iron on a coiled spring in a heavy block, so it swings back when struck */
  'melee:iron': () => layers(ground(18, '#5a4a34'), s => { const w = rp('#6e4a30'); s.rect(19, 53, 26, 8, w); s.rect(21, 51, 22, 2, rp('#8a6038')); },
    s => { const ir = rp('#7a828c', { gl: .8 }); s.rect(29, 37, 6, 3, ir); for (let i = 0; i < 5; i++) { const y = 50 - i * 2.6; rod(s, 26, y, 38, y - 1.6, 1.6, ir); } },
    s => { cyl(s, 32, 16, 38, 17, rp('#8a6038')); s.ell(32, 16, 8.5, 3, rp('#8a6038')); },
    s => { const ir = rp('#7a828c', { gl: .8 }); for (const y of [19, 27, 35]) for (let yy = y; yy < y + 2; yy++) for (let x = 23; x <= 41; x++) { const nx = (x + .5 - 32) / 9; if (Math.abs(nx) <= .98) s.tone(x, yy, ir, nx < -.5 ? 3 : nx < .3 ? 2 : 1); } },
    s => { const w = rp('#8a6038'); s.ell(32, 9, 6, 6, w); rod(s, 41, 24, 55, 19, 3.4, w, 2.6); rod(s, 23, 26, 10, 31, 3.4, w, 2.6); },
    s => { const ir = rp('#7a828c', { gl: .8 }); s.rect(26, 7, 13, 2, ir); s.ell(56, 18.6, 2, 2, ir); s.ell(9, 31.6, 2, 2, ir); },
    flat(s => { /* rivets on each band and the cap */ for (const y of [19, 27, 35]) for (const x of [25, 29, 33, 37]) { s.fix(x, y, '#e8eef4'); s.fix(x + 1, y + 1, '#3a3a44'); } for (const x of [28, 32, 36]) s.fix(x, 7, '#e8eef4');
      /* the spring's lit coils and dark gaps */ for (let i = 0; i < 5; i++) { const y = 50 - i * 2.6; s.fix(28, Math.round(y - .3), '#e8eef4'); s.fix(29, Math.round(y - .5), '#c8d0d8'); for (let x = 30; x <= 34; x++) s.fix(x, Math.round(y + 1.1 - (x - 26) * 1.6 / 12), '#3a3a44'); }
      /* wood grain, dents in the bands, a cut on the shoulder */ for (const x of [27, 30, 35]) for (let y = 21; y < 35; y += 3) if (y !== 27) s.fix(x, y, x < 29 ? '#b8885a' : '#6e4a2c'); s.fix(38, 28, '#4a5058'); s.fix(26, 36, '#4a5058'); cut(s, 34, 23, 4, '#3a2416', '#f0d098');
      /* bolts in the block */ for (const x of [22, 41]) { s.fix(x, 56, '#c8ccd4'); s.fix(x + 1, 57, '#3a3a44'); }
      /* it springs: a swing mark either side of the head */ for (let i = 0; i < 4; i++) { s.fix(19 + i, 6 - (i >> 1), '#e8e0d0'); s.fix(45 - i, 6 - (i >> 1), '#e8e0d0'); } })),

  /* Runed dummy: blackwood and silver, carved with runes that glow when a blow lands; it carries a round shield */
  'melee:runed': () => layers(ground(18, '#4a4458'), s => { const st = rp('#6a6878'); s.rect(20, 53, 24, 8, st); s.poly([[22, 53], [42, 53], [40, 50], [24, 50]], rp('#8a8898')); },
    s => { cyl(s, 32, 32, 50, 6, rp('#3a3048')); },
    s => { cyl(s, 32, 16, 34, 17, rp('#4a3a5a')); s.ell(32, 16, 8.5, 3, rp('#4a3a5a')); s.ell(32, 34, 8.5, 2.6, rp('#4a3a5a')); },
    s => { const sv = rp('#b8c8e8', { gl: .8 }); for (const y of [17, 31]) for (let x = 23; x <= 41; x++) { const nx = (x + .5 - 32) / 9; if (Math.abs(nx) <= .98) s.tone(x, y, sv, nx < -.4 ? 3 : 2); } },
    s => { const w = rp('#4a3a5a'); s.ell(32, 9, 6, 6, w); rod(s, 23, 24, 12, 31, 3.4, w, 2.6); },
    s => { const sh = rp('#3a4a7a'); s.ell(48, 27, 9, 10, sh); },
    s => { const sv = rp('#b8c8e8', { gl: .8 }); s.ell(48, 27, 2.4, 2.4, sv); s.rect(26, 6, 13, 2, sv); s.ell(11, 31.6, 2, 2, sv); },
    flat(s => { RUNE(s, 31, 24); RUNE(s, 48, 27, '#9ae8ff', '#2a8ab8');
      /* the shield's silver rim, lit where the light falls */ each((x, y) => { const d = Math.hypot((x + .5 - 48) / 9, (y + .5 - 27) / 10); if (d > .86 && d <= .98) s.fix(x, y, (x - 48) + (y - 27) < 0 ? '#e8eef8' : '#6a7aa8'); });
      /* eyes that glow */ s.fix(30, 9, '#9ae8ff'); s.fix(29, 9, '#6ae8ff'); s.fix(35, 9, '#9ae8ff'); s.fix(34, 9, '#6ae8ff');
      /* the plinth's carved rune and glints, sparks in the air */ for (const [x, y] of [[30, 56], [31, 57], [32, 56], [33, 57], [34, 56]]) s.fix(x, y, '#6ae8ff');
      for (const [x, y] of [[14, 14], [18, 8], [52, 12], [58, 40], [8, 42], [44, 46]]) { s.fix(x, y, '#9ae8ff'); s.fix(x, y + 1, '#2a8ab8'); }
      for (const x of [27, 37]) for (let y = 20; y < 30; y += 3) s.fix(x, y, '#6a5a7a'); })),

  /* ---------- Ranged: the archery range ---------- */
  /* Hay-bale butts: three bales stacked chest high, the painted face pinned to the top one, last session's arrows in */
  'ranged:butts': () => layers(ground(26), s => { bale(s, 7, 47, 24, 14); bale(s, 32, 47, 25, 14); }, baleLines(7, 47, 24, 14), baleLines(32, 47, 25, 14),
    s => bale(s, 17, 31, 30, 16), baleLines(17, 31, 30, 16),
    ...face(32, 36, 11, { sq: .95 }),
    flat(s => { /* pins at the face's corners */ for (const [x, y] of [[23, 27], [41, 27], [23, 45], [41, 45]]) { s.fix(x, y, '#e8eef4'); s.fix(x + 1, y + 1, '#5a5a64'); }
      arrow(s, 31, 34, 12, -4); arrow(s, 36, 40, 11, -3, '#4a7ac8'); arrow(s, 22, 52, 10, -3, '#e8e0d0'); /* one missed, in the bale */ }), tufts(30)),

  /* Swinging target: a painted disc hung by two ropes from a frame, caught mid-swing */
  'ranged:swing': () => layers(ground(28), s => { const w = rp('#8a6038'); s.rect(6, 6, 5, 55, w); s.rect(53, 6, 5, 55, w); s.rect(3, 3, 58, 5, rp('#9b7a4e')); rod(s, 9, 18, 19, 7, 3, w); rod(s, 55, 18, 45, 7, 3, w); s.rect(3, 57, 11, 4, w); s.rect(50, 57, 11, 4, w); },
    flat(s => { rope(s, 30, 8, 36, 28); rope(s, 42, 8, 47, 29); for (const [x, y] of [[30, 6], [42, 6], [4, 5], [59, 5]]) s.fix(x, y, '#c8c0b0'); }),
    s => { s.ell(41, 39, 11.5, 11.5, rp('#a8784a')); },
    ...face(41, 39, 9),
    flat(s => { /* the disc's plank joins showing under the paint at its rim, iron staples for the ropes */ for (const y of [33, 45]) for (let x = 31; x <= 51; x++) if (!inE(x, y, 41, 39, 9, 9) && inE(x, y, 41, 39, 11.4, 11.4)) s.fix(x, y, '#6e4a2c');
      for (const [x, y] of [[36, 28], [47, 29]]) { s.fix(x, y, '#c8ccd4'); s.fix(x, y + 1, '#5a5a64'); }
      /* it swings: an arc behind it */ for (let i = 0; i < 9; i++) { const a = Math.PI * (.62 + i * .04), x = Math.round(36 + Math.cos(a) * 26), y = Math.round(8 + Math.sin(a) * 34); s.fix(x, y, i % 2 ? '#e8e0d0' : '#b8b0a0'); }
      arrow(s, 44, 37, 11, -3); }), tufts(30, 32, '#6a8a3a')),

  /* Long range: the big boss of coiled straw on its tripod stand at the far end of the meadow, the distance stake
     with its flag in front */
  'ranged:long': () => layers(ground(24), s => { const w = rp('#8a6038'); rod(s, 22, 61, 30, 12, 3, w, 2.4); rod(s, 44, 61, 36, 12, 3, w, 2.4); rod(s, 33, 58, 33, 16, 2.6, w); s.rect(24, 50, 18, 2, rp('#9b7a4e')); },
    s => { s.ell(33, 30, 15, 15, rp('#c8a860')); },
    flat(s => { /* the boss's coils: rings of straw rope */ each((x, y) => { const d = Math.hypot(x + .5 - 33, y + .5 - 30); if (d <= 14.6 && d > 13 && ((x * 7 + y * 3) % 4 < 2)) s.fix(x, y, (x - 33) + (y - 30) < 0 ? '#e8d090' : '#8a6a30'); }); }),
    ...face(33, 30, 12),
    flat(s => { arrow(s, 31, 28, 12, -4); arrow(s, 37, 34, 11, -3, '#e8e0d0'); }),
    /* the distance stake: white-capped, a red pennant, a painted plate with the yards in notches */
    s => { const w = rp('#e8dcc0'); s.rect(6, 38, 3, 23, rp('#8a6038')); s.rect(6, 35, 3, 4, w); s.rect(3, 46, 9, 6, rp('#e8dcc0')); },
    s => { s.poly([[9, 35], [18, 37.5], [9, 40]], rp('#c8483c')); },
    flat(s => { for (const x of [5, 7, 9]) { s.fix(x, 48, '#3a3a44'); s.fix(x, 49, '#3a3a44'); } s.fix(5, 50, '#3a3a44'); s.fix(9, 50, '#3a3a44'); s.fix(10, 36, '#e86a5a'); s.fix(11, 37, '#e86a5a'); }), tufts(30)),

  /* Wind range: a target staked on the cliff top, weighted with stones, a windsock and pennants streaming off the sea */
  'ranged:wind': () => layers(s => { const r = rp('#8a8478'); s.poly([[0, 46], [10, 42], [26, 43], [40, 45], [56, 44], [64, 47], [64, 64], [0, 64]], r); },
    s => { const g = rp('#6a8a3a'); s.poly([[0, 46], [10, 42], [26, 43], [40, 45], [56, 44], [64, 47], [64, 49], [40, 48], [24, 46], [10, 45], [0, 49]], g); },
    flat(s => { /* the rock's strata and cracks, lit faces */ for (let x = 2; x < 62; x++) { if ((x * 5) % 9 < 4) s.fix(x, 54 + ((x >> 3) % 2), '#6a645a'); if ((x * 3) % 11 < 3) s.fix(x, 59, '#5a564e'); } for (const [x, y] of [[12, 51], [13, 52], [13, 53], [44, 53], [45, 54], [45, 55], [30, 57], [31, 58]]) s.fix(x, y, '#4a463e');
      for (const [x, y] of [[4, 50], [5, 50], [20, 51], [21, 51], [36, 52], [52, 51], [53, 51]]) s.fix(x, y, '#b8b0a0');
      /* grass bent by the wind */ for (let x = 1; x < 63; x += 3) { s.fix(x, 44 - (x > 10 && x < 40 ? 0 : 0) - ((x * 7) % 2), '#8aaa4a'); s.fix(x + 1, 43 - ((x * 7) % 2), '#a8c860'); } }),
    s => { const w = rp('#8a6038'); rod(s, 22, 46, 28, 14, 3, w, 2.4); rod(s, 42, 46, 36, 14, 3, w, 2.4); s.ell(25, 45, 3.4, 2.4, rp('#9a948c')); s.ell(40, 46, 3.4, 2.4, rp('#9a948c')); },
    s => bale(s, 21, 18, 22, 22), baleLines(21, 18, 22, 22),
    ...face(32, 29, 9),
    /* the pole, the windsock streaming right, a pennant below it */
    s => { s.rect(52, 6, 2, 40, rp('#8a6038')); s.ell(53, 5, 1.6, 1.6, rp('#c8b070')); },
    s => { s.poly([[54, 8], [63, 10], [63, 14], [54, 16]], rp('#e8e0d0')); },
    clip(s => { const r = rp('#c8483c'); for (let y = 6; y < 18; y++) for (const x of [54, 55, 59, 60]) s.tone(x, y, r, y < 10 ? 3 : 2); }),
    s => { s.poly([[54, 20], [62, 21], [54, 24]], rp('#4a7ac8')); },
    flat(s => { arrow(s, 34, 28, 11, -3); /* gusts */ for (const [x, y, l] of [[2, 12, 7], [8, 20, 5], [4, 30, 6], [46, 34, 4]]) for (let i = 0; i < l; i++) s.fix(x + i, y, i % 2 ? '#e8eef4' : '#b8c8d8'); }))
};
for (const [id, f] of Object.entries(DRILL)) A.NODE_BIG['drill:' + id] = f;
})();
