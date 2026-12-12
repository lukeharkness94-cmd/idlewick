/* Idlewick pixel art: the polished style's four exemplars (owner, 5 Dec 2026: direction A, "Polished template", chosen
   for every animal, creature and animated thing). Brown bear (big game), Pheasant (game birds), Bandit (plain humans)
   and Griffin (mythical beasts), each in both views on the 64 x 64 design source with the polished kit (A.POLISH,
   js/pixel_polish.js): the front view for menus, cards and the field guide, the side view, facing right, for the fight
   stage and the hunting and capture scenes. Later batches (docs/creature-polish.md) follow these. Loaded after
   js/pixel_polish.js and the other creature view files, before js/pixel_runtime.js. Original pixel art drawn in code. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, K = A && A.POLISH; if (!K) return;
const { own, mats, fe, eye, stroke, soft, scallops, fur, bars, knife, wing, hoodHead, tube, relight, contact, slab, grain, paint } = K;

/* ---------- solid form for a figure facing us (owner, 6 Dec 2026, third pass: "front on some animals need to look a
   little more 3d too using clever lighting"): one light, top left and a little toward the viewer; each volume (head,
   muzzle, chest, shoulder, leg) lit on its own with plane changes, not a gradient: a lit top plane, the base, a core
   shadow on the right and lower side and a one-pixel band of reflected light at the shadow-side rim so the form turns
   away; occlusion where parts meet; the nearest point carries a small specular. Exposed as A.POLISH_3D for the
   batch files drawn after these exemplars (js/pixel_polish_1.js, js/pixel_polish_3.js). No randomness. ---------- */
const LV = (() => { const v = [-.52, -.64, .56], n = Math.hypot(...v); return v.map(x => x / n); })();
const ck = (s, fx, fy) => { const k = s.K || 1; return (Math.round((fx + .5) * k - .5) + Math.round((fy + .5) * k - .5)) % 2; };
/* light the pixels of material m (or of each in an array) that fall inside the ellipsoid about (cx, cy) with radii
   (rx, ry) as one solid volume. o.reach: how far past the ellipse it still lights (1.06); o.clip(px, py): only where
   true; o.hi / o.mid: the lit-plane and terminator thresholds; o.spec: the specular spot (false for none, or its radius);
   o.rim false: no reflected light; o.max / o.min clamp the step; o.lift: one step added inside the volume (a near part) */
const form = (s, m, cx, cy, rx, ry, o = {}) => { for (const mm of [].concat(m)) A.bossGrain(s, mm, (x, y, l, fx, fy) => { if (l === 0) return null;
  const px = fx + .5, py = fy + .5; if (o.clip && !o.clip(px, py)) return null;
  let nx = (px - cx) / rx, ny = (py - cy) / ry; const d = Math.hypot(nx, ny); if (d > (o.reach || 1.06)) return null; if (d > .97) { nx *= .97 / d; ny *= .97 / d; }
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), v = nx * LV[0] + ny * LV[1] + nz * LV[2], c = ck(s, fx, fy) ? .045 : -.045;
  const sr = o.spec === false ? 0 : (o.spec || .03);
  let st = v > (o.hi != null ? o.hi : .64) + c ? 3 : v > (o.mid != null ? o.mid : .16) + c ? 2 : 1;
  if (sr && (nx + .36) ** 2 + (ny + .44) ** 2 < sr) st = 4;
  if (st === 1 && o.rim !== false && d > (o.rimAt || .8) && nx * .6 + ny * .55 > .3) st = 2;
  if (o.lift) st = Math.min(4, st + o.lift);
  if (o.max) st = Math.min(st, o.max); if (o.min) st = Math.max(st, o.min); return st; }); };
/* reflected light at the silhouette: a pixel of the material in shadow whose neighbour a design pixel to the right or
   below is empty steps up one (before the outline, so the outline still closes the shape) */
const bounce = (s, m, o = {}) => { const W = s.W, H = s.H, w = Math.max(1, Math.floor((s.K || 1) * .75)), ms = [].concat(m), hit = [];
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (!ms.includes(s.m[i]) || s.l[i] !== 1) continue;
    const r = X + w < W ? s.m[i + w] : null, b = Y + w < H ? s.m[i + w * W] : null; if (r == null || (o.down !== false && b == null)) hit.push(i); }
  for (const i of hit) s.l[i] = 2; };
/* a cast shadow: pixels of the back material(s) lying within dy design px below (and dx to the right of) a pixel of the
   front material(s) sink to step lv (1, the darkest light step): under a chin, a jaw, horns, a brow, where legs meet */
const cast = (s, front, back, dy = 1.4, dx = .5, lv = 1, box) => { const W = s.W, H = s.H, K = s.K || 1, F = [].concat(front), B = [].concat(back), n = Math.max(1, Math.round(dy * K)), hit = [];
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (!B.includes(s.m[i]) || !(s.l[i] > lv)) continue;
    if (box) { const px = (X + .5) / K, py = (Y + .5) / K; if (px < box[0] || px > box[2] || py < box[1] || py > box[3]) continue; }
    for (let j = 1; j <= n; j++) { const Xs = Math.round(X - dx * j / dy), Ys = Y - j; if (Ys < 0 || Xs < 0 || Xs >= W) break; const v = s.m[Ys * W + Xs]; if (F.includes(v) && s.l[Ys * W + Xs] > 0) { hit.push(i); break; } } }
  for (const i of hit) s.l[i] = lv; };
/* an eye socket: the head's material in shadow round where the eye will sit (the brow overhangs it) */
const socket = (s, m, x, y, rx = 1.6, ry = 1.5, lv = 1) => paint(s, m, m, lv, (px, py) => ((px - x) / rx) ** 2 + ((py - y + .3) / ry) ** 2 < 1 && !(py > y + ry * .55), [x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1]);
/* white forms are modelled by their shadows (third pass): a near-white material is re-ramped so its base sits a step
   down in warm cream, the planes turned away fall into cool blue-lilac, and the light and highlight keep the white.
   o.cool tints the shadow (a frosty beast bluer), o.warm the cream. Run before drawing (it replaces the material's
   ramp by id). paleEdge then gives the shadow side's silhouette a cool reflected edge: pixels of the material in
   shadow beside the outline on their right or below take the pale sky colour (after the outline). */
const pale = (s, m, o = {}) => { for (const id of [].concat(m)) { const r = s.mats[id], b = r[2], cool = o.cool || '#6c6aa4', warm = o.warm || '#b8a07a';
  s.mats[id] = [A.mix(b, '#1a1834', .8), A.mix(b, cool, o.lo || .5), A.mix(b, warm, o.cream || .2), A.mix(b, '#fffaf0', .25), A.mix(b, '#ffffff', .8)]; } };
const paleEdge = (s, m, c = '#b4c4e8') => { const W = s.W, H = s.H, K = s.K || 1, ms = [].concat(m), hit = [], occ = [], d = Math.max(1, Math.round(K * .9));
  const off = j => j < 0 || s.m[j] == null || s.l[j] === 0;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = Y * W + X; if (!ms.includes(s.m[i]) || !(s.l[i] > 0)) continue;
    const below = Y + 1 < H ? i + W : -1, right = X + 1 < W ? i + 1 : -1;
    if (s.l[i] <= 2 && (off(below) || (s.l[i] === 1 && off(right)))) { hit.push(i); continue; }
    /* the underside: a belly, a chin, a jaw seen from below sinks into shadow just above its reflected edge */
    for (let k = 2; k <= d + 1; k++) { const j = i + k * W; if (Y + k >= H) break; if (off(j)) { const a = i + (k - 1) * W; if (ms.includes(s.m[a]) && X > 0 && X + 1 < W && !off(a - 1) && !off(a + 1)) occ.push(i); break; } if (!ms.includes(s.m[j])) break; } }
  for (const i of occ) if (s.l[i] > 1) s.l[i] = 1;
  for (const i of hit) s.ff(i % W, Math.floor(i / W), A.mix(s.mats[s.m[i]][1], c, .55)); };
A.POLISH_3D = { form, bounce, cast, socket, pale, paleEdge };

/* =============================== BROWN BEAR =============================== */
/* big game: a heavy brown bear on all fours, the shoulder hump standing above a broad dish-faced head, small round ears,
   a pale muzzle, pillar forelegs and pale curved claws; fur in clumps, grizzled tips along the hump */
const bearMats = s => mats(s, { fur: ['#6e4a2c', { lo: .4 }], head: ['#6e4a2c', { lo: .4 }], leg: ['#5a3a22', { lo: .4 }], legB: '#3e2818', muz: '#a8865e', ear: '#4a3020' });
const NOSE = '#1a1214', CLAW = '#e8dcc0', LINE = '#2a1a14', BROW = '#3a2416';
const bearFront = s => { const m = bearMats(s);
  /* matched to the side (owner, 12 Dec 2026): the hump no higher than the side's, the head at the side's height and
     size with its ears where the side has them, the muzzle's nose at the side's nose */
  tube(s, [[14, 44], [13, 58]], 4.4, 4, m.legB); tube(s, [[50, 44], [51, 58]], 4.4, 4, m.legB); s.ell(13, 58.6, 5, 2, m.legB); s.ell(51, 58.6, 5, 2, m.legB);
  s.ell(32, 41, 21, 12.4, m.fur); s.ell(32, 30, 14, 8.5, m.fur); s.ell(20, 35, 9, 9, m.fur); s.ell(44, 35, 9, 9, m.fur); soft(s, m.fur, 27, 28, 25, 20, { max: 3 });
  /* solid form: the belly under the chest, each shoulder its own ball, the hump lit on its top plane */
  form(s, m.fur, 32, 42, 22, 13.4, { spec: false, max: 3, hi: .5, mid: .06, clip: (px, py) => py > 37 }); form(s, m.fur, 20, 35, 10.5, 10.4, { spec: false, max: 3, reach: 1, hi: .56 }); form(s, m.fur, 44, 35, 10.5, 10.4, { spec: false, max: 3, reach: 1, hi: .56 });
  form(s, m.fur, 31, 29.8, 14.6, 8.6, { spec: false, max: 3, reach: 1, hi: .5 });
  tube(s, [[22, 40], [21, 50], [21.5, 57]], 5.6, 4.6, m.leg); tube(s, [[42, 40], [43, 50], [42.5, 57]], 5.6, 4.6, m.leg); relight(s, m.leg, 28, 40, 22, 20, { max: 3 }); contact(s, m.leg, m.fur, 1);
  s.ell(21, 57.8, 6, 2.6, m.leg); s.ell(43, 57.8, 6, 2.6, m.leg);
  form(s, m.leg, 21.4, 49, 6.4, 12, { spec: false, max: 3, clip: px => px < 32, hi: .5 }); form(s, m.leg, 42.6, 49, 6.4, 12, { spec: false, max: 3, clip: px => px > 32, lift: 0, mid: .26 });
  grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 3) - 1))); cast(s, m.fur, m.leg, 1.6, .3); cast(s, m.fur, m.legB, 2.2, .3);
  s.ell(24.6, 26.8, 3.2, 3, m.head); s.ell(39.4, 26.8, 3.2, 3, m.head); s.ell(24.6, 27.2, 1.6, 1.6, m.ear, { flat: 1 }); s.ell(39.4, 27.2, 1.6, 1.6, m.ear, { flat: 1 });
  s.ell(32, 32.4, 9.6, 7.6, m.head); s.ell(26.4, 35.6, 4.4, 4.2, m.head); s.ell(37.6, 35.6, 4.4, 4.2, m.head); soft(s, m.head, 29.6, 30, 11, 9); contact(s, m.head, m.fur, 1);
  s.ell(32, 38, 5, 3.6, m.muz); s.ell(32, 34.8, 2.6, 2.4, m.muz, { flat: 3 }); contact(s, m.head, m.fur, 0);
  /* the head: the broad skull lit on its brow, the cheeks turning away, the dish of the face and the muzzle standing
     forward as the nearest volume with the brightest light; sockets under the brow, the chin's shadow on the chest */
  form(s, m.head, 31.4, 31.8, 10.4, 8.4, { spec: false }); form(s, m.head, 26.4, 36, 4.8, 4.4, { spec: false, reach: 1, max: 3 }); form(s, m.head, 37.6, 36, 4.8, 4.4, { spec: false, reach: 1, max: 2 });
  form(s, m.muz, 31.6, 37.2, 5.4, 4.4, { spec: .05 }); paint(s, m.muz, m.muz, 3, (px, py) => py < 35.6 && Math.abs(px - 31.6) < 1.9, [28, 32, 36, 36]);
  socket(s, m.head, 27.8, 31.4, 1.7, 1.5); socket(s, m.head, 36.2, 31.4, 1.7, 1.5);
  cast(s, [m.head, m.muz], m.fur, 2.4, .5);
  fur(s, m.fur, 1, [10, 28, 56, 54], .9, 3); fur(s, m.fur, 4, [18, 21, 46, 28], .7, 7); fur(s, m.leg, 1, [14, 40, 50, 56], .6, 5); fur(s, m.head, 1, [21, 36, 43, 41], .5, 9, x => x < 27 || x > 37);
  bounce(s, [m.fur, m.head, m.leg]);
  s.outline();
  for (const cx of [17.5, 20, 22.5, 25]) stroke(s, cx, 58.5, cx - .3, 60.3, CLAW, .45);
  for (const cx of [39, 41.5, 44, 46.5]) stroke(s, cx, 58.5, cx + .3, 60.3, CLAW, .45);
  fe(s, 32, 36.6, 2.4, 1.5, NOSE); fe(s, 31.1, 36.2, .7, .4, '#6a5a5e'); stroke(s, 32, 38, 32, 39.6, LINE, .4); stroke(s, 32, 39.6, 30.2, 40.4, LINE, .4); stroke(s, 32, 39.6, 33.8, 40.4, LINE, .4);
  eye(s, 27.8, 31.4, { rx: .9, ry: 1.2 }); eye(s, 36.2, 31.4, { rx: .9, ry: 1.2 });
  stroke(s, 25.8, 29.2, 29.2, 29.8, BROW, .45); stroke(s, 38.2, 29.2, 34.8, 29.8, BROW, .45); };
/* side, facing right: the hump high over the shoulders, the back sloping to a round rump, the head carried low with
   the dish between brow and snout, near legs lit and far legs in shadow, the claws reaching forward */
const bearSide = s => { const m = bearMats(s);
  tube(s, [[21, 44], [23, 52], [22, 58]], 4, 3.6, m.legB); s.ell(23, 58.6, 4.6, 2, m.legB);
  tube(s, [[45, 43], [47, 51], [46, 58]], 4, 3.6, m.legB); s.ell(47.5, 58.6, 4.8, 2, m.legB);
  s.ell(17, 39, 11, 11, m.fur); s.ell(29, 40, 14, 11.5, m.fur); s.ell(35, 30, 9.5, 8.5, m.fur); s.ell(42, 37, 8, 10, m.fur); soft(s, m.fur, 26, 28, 26, 20, { max: 3 });
  s.ell(14, 45, 7, 8, m.leg); tube(s, [[14, 47], [13, 53], [14, 57.4]], 4.6, 4, m.leg); s.ell(14.6, 58, 5.4, 2.3, m.leg);
  tube(s, [[39, 40], [40, 50], [40, 57.2]], 5.4, 4.4, m.leg); s.ell(41.6, 58, 5.8, 2.4, m.leg); relight(s, m.leg, 24, 38, 28, 22, { max: 3 }); contact(s, m.leg, m.fur, 1);
  /* the head: skull, a dip at the brow, the snout out front; a small round ear behind */
  s.ell(44.5, 26.8, 2.9, 2.7, m.head); s.ell(44.6, 27.3, 1.4, 1.4, m.ear, { flat: 1 });
  s.ell(48, 33, 8, 7.4, m.head); s.ell(53.5, 37.6, 5.6, 4.2, m.head); soft(s, m.head, 46, 30, 11, 10); contact(s, m.head, m.fur, 1);
  s.ell(56.6, 38.6, 4, 3.1, m.muz); s.ell(55, 36.6, 2.4, 1.6, m.muz, { flat: 3 });
  fur(s, m.fur, 1, [6, 28, 50, 52], .9, 3); fur(s, m.fur, 4, [24, 21, 42, 30], .7, 7); fur(s, m.leg, 1, [8, 40, 48, 56], .6, 5); fur(s, m.head, 1, [41, 34, 50, 40], .5, 9);
  s.outline();
  for (const cx of [43.5, 45.6]) stroke(s, cx, 59, cx + 1.6, 60.4, CLAW, .45);
  for (const cx of [17, 19]) stroke(s, cx, 59, cx + 1.2, 60.4, CLAW, .42);
  fe(s, 60.2, 37.4, 1.7, 1.5, NOSE); fe(s, 59.7, 36.8, .6, .4, '#6a5a5e'); stroke(s, 59.4, 40.6, 54, 41, LINE, .4);
  eye(s, 51, 31.4, { rx: .9, ry: 1.2 }); stroke(s, 48.6, 29.2, 52.4, 29.6, BROW, .45); };

/* =============================== PHEASANT =============================== */
/* game bird: a copper cock pheasant, the long barred tail behind, an iridescent green head with red face wattles and
   ear tufts over a white neck ring, a scalloped breast, folded wings with pale fringes, spurred legs */
const pheMats = s => mats(s, { copper: ['#b85a28', { hi: .32, gl: .6 }], wing: '#8a5a30', fringe: '#d8b070', head: ['#2a5a52', { hi: .4, gl: .7 }], crown: '#5a7a3a',
  ring: '#ece6d8', wattle: ['#d83a2a', { hi: .3 }], beak: '#e8d8a0', tail: '#b8864a', bar: '#3a2418', leg: '#9a8a7a', dark: '#6a3418' });
const scallop = (s, m, x0, y0, x1, y1) => scallops(s, m.copper, m.dark, 1, [x0, y0, x1, y1], 4.4, 3.2, 1.25, .42);
const fringe = (s, m, box) => scallops(s, m.wing, m.fringe, 3, box, 4.2, 3.4, 1.4, .42);
const pheFront = s => { const m = pheMats(s);
  /* the long tail streams straight back (owner, 12 Dec 2026: matched to the side), so from the front only its rising
     tips show past the neck, at the side's height */
  tube(s, [[34, 38], [37, 31], [38.6, 25]], 3, 1.1, m.tail); tube(s, [[35, 40], [40, 34.4], [42.6, 31.4]], 2.3, .9, m.tail);
  bars(s, m.tail, m.bar, 1, .3, -.95, 2.4, .8);
  tube(s, [[28, 50], [27, 58]], 1.2, 1, m.leg); tube(s, [[36, 50], [37, 58]], 1.2, 1, m.leg);
  for (const [x, d] of [[27, -1], [37, 1]]) { s.line(x, 59, x - 3, 60, m.leg, 2); s.line(x, 59, x + 3, 60, m.leg, 2); s.line(x, 59, x + d * .5, 61, m.leg, 2); }
  s.ell(32, 40, 12.5, 12.5, m.copper); soft(s, m.copper, 30, 38, 13, 14);
  s.ell(22.5, 42, 4.2, 8.6, m.wing); s.ell(41.5, 42, 4.2, 8.6, m.wing); relight(s, m.wing, 28, 34, 18, 16, { max: 3 });
  fringe(s, m, [16, 33, 48, 52]); contact(s, m.copper, m.wing, 0);
  /* solid form: the breast a ball standing toward us, each folded wing turning away at its outer edge */
  form(s, m.copper, 31, 39.4, 12.6, 12.8, { spec: .028 }); form(s, m.wing, 22.5, 41, 4.6, 9, { spec: false, max: 3, hi: .5 }); form(s, m.wing, 41.5, 41, 4.6, 9, { spec: false, max: 2 });
  scallop(s, m, 22, 32, 42, 52);
  tube(s, [[32, 30], [32, 22]], 4.6, 3.6, m.head); s.ell(32, 28.6, 6.4, 2, m.ring, { flat: 3 });
  s.ell(32, 16.5, 5.8, 6, m.head); relight(s, m.head, 30, 14, 8, 12);
  form(s, m.head, 31.4, 16.4, 6.2, 6.4, { spec: false, max: 3, clip: (px, py) => py < 22 }); form(s, m.head, 32, 25, 4.8, 6, { spec: false, max: 3, clip: (px, py) => py >= 22 });
  form(s, m.ring, 31.4, 28.6, 6.6, 2.6, { spec: false, min: 2, hi: .4 }); cast(s, m.ring, m.copper, 1.6, .3); cast(s, m.head, m.ring, .8, .2, 2);
  s.poly([[27.5, 12], [27.2, 9.4], [29.6, 11]], m.head); s.poly([[36.5, 12], [36.8, 9.4], [34.4, 11]], m.head);
  s.ell(32, 11, 3, 1.6, m.crown, { flat: 3 });
  s.ell(28.4, 16.6, 1.9, 2.2, m.wattle); s.poly([[26.8, 17], [30, 17], [29.6, 21], [28.6, 21]], m.wattle); s.ell(35.6, 16.6, 1.9, 2.2, m.wattle); s.poly([[34, 17], [37.2, 17], [35.4, 21], [34.4, 21]], m.wattle);
  s.poly([[30.4, 18.6], [33.6, 18.6], [32.5, 22.6], [31.5, 22.6]], m.beak); s.edges(m.beak);
  form(s, m.beak, 31.8, 20, 2, 3, { spec: .09 }); form(s, m.wattle, 28.4, 17.6, 2.4, 3.6, { spec: .08 }); form(s, m.wattle, 35.6, 17.6, 2.4, 3.6, { spec: false, max: 2 });
  bounce(s, [m.copper, m.head, m.wing]);
  s.outline();
  eye(s, 28.6, 16, { rx: .7, ry: .9, iris: '#e8c040' }); eye(s, 35.4, 16, { rx: .7, ry: .9, iris: '#e8c040' });
  fe(s, 32, 19, 1.2, .45, '#fff4d0'); };
/* side, facing right: the body a long egg, the barred tail streaming back and up to the left, the neck rising to the
   green head with its red face, ear tuft and pale beak, the folded wing over the flank, one leg forward */
const pheSide = s => { const m = pheMats(s);
  tube(s, [[22, 38], [12, 32], [4, 27], [0, 25]], 3.2, 1.1, m.tail); tube(s, [[22, 41], [12, 37], [3, 35]], 2.4, .9, m.tail);
  bars(s, m.tail, m.bar, 1, -.9, -.45, 3.4, .9);
  tube(s, [[30, 49], [28, 54], [29, 58]], 1.2, 1, m.leg); s.line(29, 59, 33, 59.6, m.leg, 2); s.line(29, 59, 26.4, 59.4, m.leg, 2);
  tube(s, [[37, 49], [39, 54], [38.6, 58]], 1.2, 1, m.leg); s.line(38.6, 59, 42.6, 59.6, m.leg, 2); s.line(38.6, 59, 36, 59.5, m.leg, 2);
  s.ell(34, 41, 13.5, 9.6, m.copper); s.ell(42, 37, 6.4, 7.4, m.copper); soft(s, m.copper, 32, 36, 15, 12);
  tube(s, [[42, 33], [44, 25], [45.5, 19]], 4.4, 3.4, m.head); s.ell(43.5, 31.4, 4.6, 1.8, m.ring, { flat: 3 });
  s.ell(46, 15.5, 5.2, 5, m.head); relight(s, m.head, 44, 13, 7, 10);
  s.poly([[42.4, 11.6], [39.6, 9], [43.8, 10.6]], m.head); s.ell(46, 11, 2.6, 1.3, m.crown, { flat: 3 });
  s.ell(48.4, 16.4, 2.4, 2.6, m.wattle); s.poly([[46.6, 17.4], [49.6, 17.4], [48.6, 21.4], [47.4, 21.4]], m.wattle);
  s.poly([[50.4, 14.6], [54.6, 16.4], [50.6, 18.2]], m.beak); s.edges(m.beak);
  s.poly([[22, 36], [30, 33.6], [40, 36], [41, 44], [34, 49], [24, 46]], m.wing); s.edges(m.wing); relight(s, m.wing, 30, 34, 16, 14, { max: 3 });
  fringe(s, m, [22, 35, 42, 49]); contact(s, m.copper, m.wing, 0);
  scallop(s, m, 38, 36, 50, 50);
  s.outline();
  eye(s, 47.6, 14.6, { rx: .7, ry: .9, iris: '#e8c040' }); fe(s, 52, 15.6, .9, .35, '#fff4d0'); };

/* =============================== BANDIT =============================== */
/* plain humans: a coast-road bandit, a big-head chibi in a peaked hood and a red bandana over nose and mouth, a belted
   tunic over a short cloak, a knife held low and a coin purse at the belt; two-pixel eyes under a scowl */
const banMats = s => mats(s, { skin: '#d8a07a', skinD: '#a87050', hood: ['#55583e', { hi: .32 }], hoodD: '#36382a', tunic: '#7a5a40', tunicD: '#5a402c',
  mask: ['#9a3030', { hi: .3 }], belt: '#3a2818', buckle: '#d8b050', trou: '#4a4a54', trouD: '#34343c', boot: '#3a2a22', steel: ['#b8c0c8', { hi: .4, gl: .7 }],
  grip: '#5a3a24', sack: '#b8a070' });
const SCOWL = '#3a2418', LID = '#f0e0c0';
const banFront = s => { const m = banMats(s);
  s.rect(25, 46, 5, 9, m.trou); s.rect(34, 46, 5, 9, m.trou); s.ell(27, 57, 4.4, 3, m.boot); s.ell(37, 57, 4.4, 3, m.boot); s.rect(24, 53, 7, 3, m.boot); s.rect(33, 53, 7, 3, m.boot);
  s.poly([[19, 27], [45, 27], [48, 47], [42, 45], [38, 48], [32, 45], [26, 48], [22, 45], [16, 47]], m.hoodD); s.edges(m.hoodD);
  slab(s, [[22, 27], [42, 27], [43.5, 48], [20.5, 48]], m.tunic); s.line(32, 30, 32, 46, m.tunicD, 1);
  s.rect(20.5, 40, 23, 3, m.belt); s.rect(30.5, 40, 3, 3, m.buckle); s.ell(41.2, 45, 2.4, 2.6, m.sack);
  tube(s, [[21, 29], [18, 37], [18, 43]], 3, 2.6, m.tunic); s.ell(18, 44.5, 2.4, 2.2, m.skin);
  /* the knife hand held out toward us at the side's height (owner, 12 Dec 2026: the same stance as the side), the
     blade foreshortened as it points our way */
  tube(s, [[43, 29], [44.6, 33.4], [43, 36]], 3, 2.6, m.tunic); s.ell(42.6, 37.4, 2.5, 2.3, m.skin); knife(s, m, 43.2, 36.6, .55, -.7, 6.4);
  relight(s, m.tunic, 28, 28, 18, 18, { max: 3 });
  /* solid form: the tunic a barrel lit on its left, each arm and leg a cylinder with its own shadow side, the hood a
     dome with its brim shading the face, the cloak behind falling into shadow */
  form(s, m.tunic, 30.6, 37, 12, 13, { spec: false, max: 3, clip: (px) => px > 20 && px < 44 }); form(s, m.tunic, 18.4, 36, 3.2, 8, { spec: false, max: 3, clip: px => px < 21 }); form(s, m.tunic, 44.4, 32.6, 3, 4.6, { spec: false, max: 2, clip: px => px > 41 });
  form(s, m.trou, 27.4, 50, 3.2, 6, { spec: false, max: 3 }); form(s, m.trou, 36.4, 50, 3.2, 6, { spec: false, max: 2 }); form(s, m.hoodD, 32, 37, 16, 13, { spec: false, max: 2, hi: .9 });
  cast(s, [m.tunic, m.belt], m.trou, 1.4, .3);
  hoodHead(s, m, 32, 17, 9.6, { peak: .2 });
  form(s, m.hood, 31, 16, 11.6, 11.8, { spec: false }); form(s, m.skin, 31.4, 17.4, 8, 7.6, { spec: .04 }); cast(s, m.hood, m.skin, 1.6, .3); cast(s, [m.hood, m.mask], m.tunic, 1.6, .4);
  bounce(s, [m.hood, m.tunic, m.trou]);
  s.outline();
  eye(s, 28.2, 16.2, { rx: .85, ry: 1.25, light: LID }); eye(s, 35.8, 16.2, { rx: .85, ry: 1.25, light: LID });
  stroke(s, 26.2, 13.6, 29.8, 14.4, SCOWL, .5); stroke(s, 37.8, 13.6, 34.2, 14.4, SCOWL, .5);
  fe(s, 41.2, 44, .6, .4, '#e8d8a0'); };
/* side, facing right: the same chibi turned in profile, the hood's point flopping back, the face and bandana toward
   the right with one eye, the cloak hanging behind, the near arm out front with the knife held forward, mid-stride */
const banSide = s => { const m = banMats(s);
  s.poly([[21, 26], [30, 25], [30, 47], [24, 45], [19, 48], [15, 46]], m.hoodD); s.edges(m.hoodD);
  tube(s, [[29, 45], [25, 50], [24, 54]], 2.8, 2.5, m.trouD); s.ell(23.5, 57, 4, 2.8, m.boot); s.rect(20.5, 53, 6, 3, m.boot);
  tube(s, [[25, 27], [21, 34], [21, 40]], 2.6, 2.3, m.tunicD); s.ell(21, 41.4, 2.1, 2, m.skinD);
  slab(s, [[24, 27], [38, 27], [39.5, 47], [23, 47]], m.tunic); s.line(36, 30, 36.6, 45, m.tunicD, 1);
  s.rect(23, 40, 16.5, 3, m.belt); s.rect(35, 40, 3, 3, m.buckle); s.ell(26, 44.6, 2.3, 2.5, m.sack);
  tube(s, [[33, 45], [37, 50], [39, 54]], 2.9, 2.6, m.trou); s.ell(41, 57, 4.4, 2.9, m.boot); s.rect(36.5, 53, 6, 3, m.boot);
  tube(s, [[33, 29], [37, 35], [43, 37]], 2.8, 2.5, m.tunic); s.ell(44.4, 37.2, 2.3, 2.2, m.skin); knife(s, m, 45, 37.4, 1, -.18, 10);
  relight(s, m.tunic, 28, 28, 18, 18, { max: 3 });
  hoodHead(s, m, 30, 17, 9.6, { turn: 3.4, peak: .5 });
  s.outline();
  eye(s, 37, 16.2, { rx: .85, ry: 1.25, light: LID }); stroke(s, 35, 13.6, 38.8, 14.6, SCOWL, .5);
  fe(s, 26, 44, .6, .4, '#e8d8a0'); };

/* =============================== GRIFFIN =============================== */
/* mythical beast: an eagle's white head, hooked golden beak and swept-back ear tufts over a scalloped chest, feathered
   wings raised, yellow scaled forelegs with black talons, the lion's tawny hindquarters and tufted tail */
const griMats = s => mats(s, { lion: ['#c89848', { lo: .38 }], lionB: '#8a6630', feath: ['#5a4632', '#d2bc96', '#efe4c8', '#faf2de', '#ffffff'], head: ['#5a4632', '#d6c29e', '#f2e8ce', '#fbf5e4', '#ffffff'],
  wing: '#a87038', prim: '#6a4a2a', primD: '#583c22', covert: '#d8b070', beak: ['#f0b830', { hi: .4, gl: .7 }], tal: '#e8b830', tuft: '#7a5228', tufE: '#a07848',
  featF: '#b8a688', talF: '#b88a28', wingF: '#7a5028', primF: '#4a3420', primFD: '#3e2c1c', covertF: '#a88850' });
const TALON = '#2a2024', CLAWL = '#3a2a1e', BEAKL = '#a06818', GOLD = '#f0a020', IRIS_INK = '#2a1408', BROWG = '#6a5a48';
const griFront = s => { const m = griMats(s);
  wing(s, m, 23, 33, -1, .82); wing(s, m, 41, 33, 1, .82);
  tube(s, [[44, 48], [54, 50], [58, 44], [57, 38]], 1.4, 1.1, m.lionB); s.ell(56.5, 36, 2.6, 3.2, m.tuft);
  tube(s, [[18, 46], [17, 58]], 3.8, 3.4, m.lionB); tube(s, [[46, 46], [47, 58]], 3.8, 3.4, m.lionB); s.ell(17, 58.6, 4.4, 2, m.lionB); s.ell(47, 58.6, 4.4, 2, m.lionB);
  s.ell(32, 44, 16, 10, m.lion); relight(s, m.lion, 28, 38, 18, 14);
  s.ell(32, 38, 10.5, 12, m.feath); relight(s, m.feath, 29, 33, 12, 13);
  scallops(s, m.feath, m.covert, 2, [20, 33, 44, 52], 4.4, 3.2, 1.3, .4);
  s.ell(25.5, 47.5, 3, 3.2, m.feath); s.ell(38.5, 47.5, 3, 3.2, m.feath);
  tube(s, [[25.5, 50], [25, 58]], 1.8, 1.6, m.tal); tube(s, [[38.5, 50], [39, 58]], 1.8, 1.6, m.tal);
  grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  s.poly([[24, 16], [20, 5], [28, 12]], m.tufE); s.poly([[40, 16], [44, 5], [36, 12]], m.tufE);
  s.ell(32, 21, 9, 9, m.head); s.ell(32, 28, 6, 3.5, m.head); soft(s, m.head, 30, 20, 11, 12); contact(s, m.head, m.feath, 1);
  s.poly([[28.5, 22], [35.5, 22], [35, 26], [33.5, 30.5], [32, 32], [31, 29], [29, 26]], m.beak); s.edges(m.beak);
  /* solid form: the white head a ball with the beak its nearest point, the chest a second ball under its shadow, the
     lion's body behind, each foreleg a cylinder */
  form(s, m.head, 31.2, 21.4, 9.6, 9.6, { spec: false, hi: .58 }); form(s, m.beak, 31.6, 26.4, 3.8, 5.6, { spec: .07 });
  form(s, m.feath, 31, 38.6, 11, 12.4, { spec: false, hi: .66 }); cast(s, [m.head, m.beak], m.feath, 2.4, .4);
  form(s, m.lion, 31, 43, 16.6, 10.6, { spec: false, max: 3, hi: .5 }); cast(s, m.feath, m.lion, 1.6, .4);
  form(s, m.tal, 25, 54, 2.2, 6, { spec: false, max: 3 }); form(s, m.tal, 39, 54, 2.2, 6, { spec: false, max: 2 });
  bounce(s, [m.head, m.feath, m.lion]);
  s.outline();
  for (const [x, d] of [[25, -1], [39, 1]]) { stroke(s, x, 58.5, x - 3, 60.5, TALON, .55); stroke(s, x, 58.5, x + 3, 60.5, TALON, .55); stroke(s, x, 58.5, x + d * .6, 61, TALON, .55); }
  for (const x of [15, 17, 19, 45, 47, 49]) fe(s, x, 60, .5, .5, CLAWL);
  stroke(s, 30, 23.4, 31, 23.6, '#7a5010', .3); stroke(s, 34, 23.4, 33, 23.6, '#7a5010', .3); stroke(s, 32, 27, 32, 31, BEAKL, .3);
  eye(s, 27.6, 20.6, { rx: 1.2, ry: 1.3, ink: IRIS_INK, iris: GOLD }); eye(s, 36.4, 20.6, { rx: 1.2, ry: 1.3, ink: IRIS_INK, iris: GOLD });
  stroke(s, 25, 18.4, 30, 19.6, BROWG, .55); stroke(s, 39, 18.4, 34, 19.6, BROWG, .55); };
/* side, facing right: the lion's body level, its tufted tail curling up behind on the left, both wings raised over the
   back (the far one darker), the eagle's chest and taloned forelegs at the front, the white head with the hooked beak
   pointing right under a fierce brow, one gold eye */
const griSide = s => { const m = griMats(s), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF };
  wing(s, far, 34, 31, -1, .72);
  tube(s, [[14, 42], [7, 46], [4, 41], [6, 35]], 1.4, 1.1, m.lionB); s.ell(6.6, 33, 2.6, 3.2, m.tuft);
  tube(s, [[18, 45], [20, 52], [19, 58]], 3.2, 2.8, m.lionB); s.ell(20, 58.6, 3.8, 1.8, m.lionB);
  s.ell(43.4, 46.6, 2.6, 3, m.featF); tube(s, [[43.4, 49], [44.4, 58]], 1.6, 1.4, m.talF); grain(s, m.talF, (x, y) => (y % 2 ? 1 : null));
  s.ell(28, 42, 14, 8.6, m.lion); s.ell(17, 42, 7, 8, m.lion); relight(s, m.lion, 24, 36, 20, 14);
  s.ell(16, 46, 6, 7, m.lion); tube(s, [[16, 50], [14, 54], [15, 58]], 3.2, 2.8, m.lion); s.ell(15.6, 58.4, 4, 2, m.lion); contact(s, m.lion, m.lionB, 1);
  s.ell(40, 38, 8.4, 10.4, m.feath); relight(s, m.feath, 37, 33, 11, 12);
  scallops(s, m.feath, m.covert, 2, [32, 32, 49, 49], 4.4, 3.2, 1.3, .4);
  s.ell(38, 47.6, 3, 3.4, m.feath); tube(s, [[38, 50], [38.6, 58]], 1.8, 1.6, m.tal); grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  wing(s, m, 30, 33, -1, .82);
  s.poly([[42, 16.4], [34, 6], [44.6, 13]], m.tufE);
  s.ell(45, 21, 8, 8.4, m.head); s.ell(44, 28.4, 5.6, 3.4, m.head); soft(s, m.head, 43, 19, 10, 11); contact(s, m.head, m.feath, 1);
  s.poly([[49, 18.6], [54, 18.4], [57.6, 20.6], [59.2, 24.4], [58.6, 28.4], [57, 27], [56.6, 25], [53, 25.6], [49.4, 25]], m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, 38.6, 58.6, 42, 60.4, TALON, .55); stroke(s, 38.6, 58.6, 41.4, 61, TALON, .55); stroke(s, 38.6, 58.6, 36.4, 60.4, TALON, .5);
  stroke(s, 44, 58.6, 46.6, 60, TALON, .5);
  for (const x of [17, 19]) fe(s, x, 60, .5, .5, CLAWL); for (const x of [21.5, 23]) fe(s, x, 60, .45, .45, CLAWL);
  fe(s, 53.4, 21, .6, .35, '#7a5010'); stroke(s, 49.6, 24.4, 56.6, 25.2, BEAKL, .32);
  eye(s, 47.4, 19.8, { rx: 1.2, ry: 1.3, ink: IRIS_INK, iris: GOLD }); stroke(s, 44.4, 17.4, 50, 18.4, BROWG, .55); };

own('brown_bear', bearFront, bearSide);
own('pheasant', pheFront, pheSide);
own('bandit', banFront, banSide);
own('griffin', griFront, griSide);
})();
