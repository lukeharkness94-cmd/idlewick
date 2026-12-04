/* Idlewick pixel art: cooked fish on the 64 x 64 grid (sprite stage, batch 1; owner, 4 Dec 2026: every sprite in the
   bosses' look; AGENTS.md, Draw gameplay subjects on a 64 x 64 source). Each cooked fish is the same species as its
   fishing drawing (A.fishLarge, drawn at twice the detail as A.fishPortrait does), so it reads as that fish beside the
   raw one on the Cooking page: every material of the raw drawing is turned to a cooked ramp (darker parts browned,
   pale bellies golden), the wet eye goes white, grill marks are scorched across the flank, and it lies on a glazed
   plate with a lemon wedge and a herb sprig, steam rising. Shrimp are curled tight and coral; the lobster turns bright
   red. Burnt is a charred lump with embers and smoke. Each part is outlined on its own layer (as js/pixel_items_food.js
   does at 16 x 16), so the fish keeps its outline where it lies on the plate. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG) return;
const { Spr, ramp, mix, lum, atScale } = A;
const N = 64, rp = (c, o) => ramp(c, o);

/* ---------- layers: each rendered (and outlined) on its own, later ones on top ---------- */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const s = l.s || l, c = s.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); out.forEach((v, i) => { if (v) s.fix(i % N, (i / N) | 0, v); });
  s.render = () => out.slice();
  return s;
}
const bare = draw => { const s = Spr(N, N); draw(s); return { s, outline: false }; };

/* ---------- the plate: a cream oval seen from a little above, a glazed ring on the rim, a shaded well, its foot ---------- */
const PLATE = rp('#e8e0ce'), WELL = rp('#cfc5b0'), FOOT = rp('#b8ae98');
function plate(cx = 32, cy = 50, rx = 30.5, ry = 9.5) {
  const s = Spr(N, N), inE = (x, y, a, b, oy = 0) => ((x + .5 - cx) / a) ** 2 + ((y + .5 - cy - oy) / b) ** 2 <= 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (inE(x, y, rx - 2, ry - .6, 2.2) && !inE(x, y, rx, ry)) { s.tone(x, y, FOOT, x < cx - rx * .5 ? 2 : 1); continue; }   /* the plate's foot below the rim */
    if (!inE(x, y, rx, ry)) continue;
    const wa = rx - 6.5, wb = ry - 3.2;
    if (inE(x, y, wa, wb, .6)) {                                        /* the well: shaded under its far rim, lit at the near one */
      const up = inE(x, y - 2, wa, wb, .6), dn = inE(x, y + 2, wa, wb, .6);
      s.tone(x, y, WELL, !up ? 1 : !dn ? 3 : 2);
    } else { const ny = (y + .5 - cy) / ry, nx = (x + .5 - cx) / rx; s.tone(x, y, PLATE, ny < -.45 && nx < .3 ? 3 : ny > .55 || nx > .8 ? 1 : 2); }
  }
  /* a glazed band round the rim and a glint at its top left */
  for (let a = 0; a < Math.PI * 2; a += .02) { const x = Math.round(cx + Math.cos(a) * (rx - 3.2) - .5), y = Math.round(cy + Math.sin(a) * (ry - 1.5) - .5); if (s.at(x, y) && s.at(x, y).r === PLATE) s.fix(x, y, Math.sin(a) < 0 ? '#7f9cc4' : '#5e7aa4'); }
  for (const [x, y] of [[12, 43], [13, 43], [14, 42], [11, 44]]) s.tone(x, y, PLATE, 4);
  return s;
}

/* ---------- garnish: a lemon wedge on the near rim at the right, a herb sprig at the left ---------- */
function garnish(o = {}) {
  const s = Spr(N, N), rind = rp('#f0c432', { gl: .8 }), flesh = rp('#f8e890', { gl: .9 }), lx = o.lx ?? 50, ly = o.ly ?? 53;
  const arc = (r1, r2, oy) => { const p = [[lx - r1, ly + oy]]; for (let a = 0; a <= Math.PI + .01; a += Math.PI / 10) p.push([lx - Math.cos(a) * r1, ly + oy + Math.sin(a) * r2]); return p; };
  s.poly(arc(7.5, 5, 0), rind); s.poly(arc(5.6, 3.4, 0), flesh);
  for (const dx of [-3, 0, 3]) s.line(lx, ly + .5, lx + dx * 1.2, ly + 3, null, '#fff8d4');
  for (let x = Math.round(lx - 6); x <= lx + 5; x++) s.fix(x, ly, '#fffbe4');
  const g = rp('#4e9a40'), g2 = rp('#3a7a36'), sx = o.sx ?? 6, sy = o.sy ?? 56;
  s.line(sx, sy, sx + 12, sy - 6, g2); s.line(sx + 1, sy, sx + 13, sy - 6, g2);
  for (const [t, up] of [[.15, 1], [.35, 0], [.55, 1], [.75, 0], [.95, 1]]) { const x = sx + 12 * t, y = sy - 6 * t; s.ell(x + (up ? -1 : 1.5), y + (up ? -2.4 : 2), 2.2, 1.5, t > .5 ? g : g2); }
  return s;
}
/* steam: soft wisps above the dish (no outline) */
const steam = (xs = [24, 40], top = 4) => bare(s => xs.forEach((x0, k) => { for (let i = 0; i < 12; i++) { const y = top + i + k * 2, x = Math.round(x0 + Math.sin((i + k * 3) / 2.2) * 2);
  if (i % 4 !== 3) s.fix(x, y, i < 4 ? '#8e8aa0' : '#b8b4c8'); } }));

/* ---------- cooking a raw drawing: every material to a cooked ramp, the eye to white ---------- */
const EYE = '#1e1418', SHINE = '#fffaf0';
/* the cooked colour of a raw one: its brightness read off a golden-brown crust ramp (dark skin to charred brown, mid
   flanks to roast brown, pale bellies to golden), with a third of the species' own colour kept so it stays that fish */
const CRUST = [[0, '#3e1e10'], [70, '#6a3618'], [120, '#a8622a'], [175, '#dba25a'], [235, '#f4d49a']];
const crust = L => { for (let i = 0; i < CRUST.length - 1; i++) { const [a, ca] = CRUST[i], [b, cb] = CRUST[i + 1]; if (L <= b) return mix(ca, cb, (L - a) / (b - a)); } return CRUST[CRUST.length - 1][1]; };
const cookCol = (c, keep = .22) => mix(crust(lum(c)), c, keep);
function cookRamp(memo, r, how) { if (memo.has(r)) return memo.get(r);
  const out = rp(how ? how(r.base, lum(r.base)) : cookCol(r.base)); memo.set(r, out); return out; }
function cookFix(c, how) { if (c === EYE) return '#ddd4c2'; if (c === SHINE || c === '#ffffff') return SHINE; return how ? how(c, lum(c)) : cookCol(c, .5); }
/* copy a raw 64-wide drawing (a fine canvas) into a 64 x 64 at row oy, cooked */
function cooked(src, oy, how) {
  const s = Spr(N, N), memo = new Map();
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const p = src.px[y * src.w + x]; if (!p) continue; const Y = y + oy; if (Y < 0 || Y >= N) continue;
    if (p.fix) s.fix(x, Y, cookFix(p.fix, how)); else s.px[Y * N + x] = { r: cookRamp(memo, p.r, how), fix: null, lv: p.lv }; }
  return s;
}
/* grill marks: scorched diagonals across the middle of the flank, only on the fish's own (unfixed) pixels */
function grill(s, mid, half, n = 3) {
  let x0 = N, x1 = -1; for (let y = mid - 3; y <= mid + 3; y++) for (let x = 0; x < N; x++) if (s.at(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  if (x1 < 0) return; const span = x1 - x0;
  for (let k = 0; k < n; k++) { const gx = Math.round(x0 + span * (.32 + k * .38 / Math.max(1, n - 1)));
    for (let j = -half; j <= half; j++) for (const w of [0, 1]) { const x = gx - Math.round(j * .7) + w, y = mid + j, p = s.at(x, y);
      if (p && !p.fix && p.r) s.fix(x, y, mix(p.r.lo, '#3a1808', .4)); } }
}
const fishSrc = id => atScale(2, () => A.fishLarge(id));
/* where the fish lies: its midline (raw row 16 of 32) on row 38, above the plate's well */
const OY = 22, MID = 16 + OY;

/* ---------- shrimp: a prawn curled tight, coral with cream bands, fan tails and feelers ---------- */
function prawn(s, cx, cy, R, flip) {
  const b = rp('#f2683e'), b2 = rp('#f8a07a'), fan = rp('#d2462a'), n = 9, pts = [], f = x => flip ? 2 * cx - x : x;
  for (let i = 0; i < n; i++) { const a = (235 - 255 * i / (n - 1)) * Math.PI / 180; pts.push([cx + Math.cos(a) * R, cy - Math.sin(a) * R * .8, 1.6 + 2.6 * i / (n - 1)]); }
  const [tx, ty] = pts[0]; s.poly([[f(tx + .8), ty], [f(tx - 3.2), ty - 1.8], [f(tx - 2.4), ty + 1.2], [f(tx - .6), ty + 2.8]], fan);
  pts.forEach(([x, y, r], i) => s.ell(f(x), y, r, r, i % 2 ? b2 : b));
  const [hx, hy] = pts[n - 1]; s.poly([[f(hx + 1), hy - 1.6], [f(hx + 4.6), hy - .4], [f(hx + 1.4), hy + .6]], b);
  for (let i = 3; i < n; i++) { const [x, y, r] = pts[i]; s.fix(Math.round(f(x - .4)), Math.round(y + r + .4), '#c03c22'); }
  s.fix(Math.round(f(hx + .6)), Math.round(hy - .8), '#3a1410');
  return [f(hx + 2), hy - 1.4];
}
function shrimpDish() {
  const heads = [];
  const fish = atScale(2, () => { const s = Spr(32, 32); heads.push(prawn(s, 15, 19.6, 7.4, false)); return s; });
  const feel = bare(s => { for (const [x, y] of heads) { const X = Math.round(x * 2), Y = Math.round(y * 2), d = X > 32 ? -1 : 1;
    for (let i = 0; i < 16; i++) { s.fix(X + Math.round(i * .5) * d, Y - i, '#f4a888'); if (i < 10) s.fix(X + (3 + i) * d, Y - Math.round(i * .9), '#f8bca0'); } } });
  return layers(plate(), fish, feel, garnish(), steam([30], 2));
}

/* ---------- burnt: a charred lump of a fish on the plate, cracked with embers, grey ash, smoke rising ---------- */
function burntDish() {
  const lump = atScale(2, () => { const s = Spr(32, 32), c = rp('#2c2420'), c2 = rp('#3a2e28');
    s.poly([[3, 14.4], [6, 15], [10, 18.6], [10, 21], [6, 24], [3, 24.4], [6.4, 19.6]], c);               /* a shrivelled tail */
    s.ell(17, 19.6, 8.6, 4.2, c); s.ell(23, 20.4, 4.6, 3.4, c2); s.ell(12, 20.6, 3.6, 2.8, c2);
    s.poly([[13, 16.4], [16, 13.8], [19, 16.2]], c2);                                 /* a curled fin */
    return s; });
  const marks = bare(s => {
    for (const [x, y] of [[22, 34], [23, 34], [30, 32], [31, 33], [40, 36], [41, 36], [18, 40], [46, 41]]) s.fix(x, y, '#7a7270');   /* grey ash */
    for (const [x, y] of [[20, 37], [21, 38], [22, 38], [23, 39], [24, 38], [25, 38], [26, 39], [27, 40], [33, 37], [34, 38], [35, 38], [36, 39]]) s.fix(x, y, '#a8301a');
    for (const [x, y] of [[22, 38], [25, 38], [34, 38]]) s.fix(x, y, '#ff8a3a'); s.fix(23, 39, '#ffc060');
    for (const [x, y] of [[48, 37], [49, 37], [48, 38], [49, 38]]) s.fix(x, y, y === 37 ? '#f4ecdc' : '#c8c0b0');                                /* the eye, cooked to chalk */
    [[30, 2, 22], [38, 6, 18], [24, 10, 12]].forEach(([x0, top, len], k) => { for (let i = 0; i < len; i++) { const x = Math.round(x0 + Math.sin((i + k * 4) / 2.6) * 2.4);
      if (i % 5 !== 4) { s.fix(x, top + i, i < len * .4 ? '#6e6878' : '#8a8490'); if (i > len * .5) s.fix(x + 1, top + i, '#5a5462'); } } });
  });
  return layers(plate(), lump, marks);
}

/* ---------- each species: cooked from its fishing drawing ---------- */
const LOBSTER = (c, L) => L > 150 ? mix(c, '#ffc8a0', .5) : mix(c, '#ff4a26', .55);
function fishDish(id) {
  const src = fishSrc(id); if (!src) return null;
  const isLob = id === 'lobster', fish = cooked(src, OY, isLob ? LOBSTER : null);
  if (!isLob) grill(fish, MID, id === 'voideel' ? 3 : 6, id === 'minnow' ? 2 : 3);
  if (isLob) for (const [x, y] of [[13, 37], [19, 37], [25, 37], [31, 36]]) fish.fix(x, y + 2, '#fff0dc');
  return layers(plate(), fish, garnish(), steam());
}

const FISH = ['shrimp', 'sardine', 'herring', 'trout', 'salmon', 'tuna', 'lobster', 'swordfish', 'monkfish', 'shark', 'anglerfish', 'carp', 'pike', 'skyfin',
  'minnow', 'perch', 'bream', 'mackerel', 'flounder', 'catfish', 'char', 'grayling', 'bogpuffer', 'bogray', 'cinderfish', 'basaltjaw', 'stormray', 'ghostfin', 'voideel'];
for (const id of FISH) A.ITEM_BIG[id] = id === 'shrimp' ? shrimpDish : () => fishDish(id);
A.ITEM_BIG.burnt = burntDish;
})();
