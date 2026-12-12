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
/* the bears on their skeleton (owner, 12 Dec 2026: anatomy; docs/anatomy/mammals.md, Bears): head and body about
   1.8 times the height, a deep barrel with the elbow and belly at 0.44 of the height, plantigrade: the forearm a
   vertical column to a low wrist and a flat forefoot with its claws in front, the hind leg a long thigh to a low knee,
   the shank back to the heel and the sole flat on the ground. The front: the forelegs straight columns under the
   shoulders, close and toed in, never bowed. o: H (top of the figure), L (nose to rump), xr (the rump), sh and rh (the
   withers' and rump's heights over H), hump, hy (the head's centre over H), hL (head length), neck (its reach), face
   ('dish', 'straight', 'roman'), ear { r, tall, x, y }, foot (forefoot breadth), wide and headW (front widths over H) */
const bearPaint = (o, mk) => {
  const g = 58, H = o.H, L = o.L, xr = o.xr, yb = g - .44 * H, ysh = g - o.sh * H, yr = g - o.rh * H, xs = xr + L * .66, hL = o.hL;
  const hx = xr + L - hL * .62, hy = g - o.hy * H, yw = g - .13 * H, ft = o.foot || 1, kx = xr + L * .25, hl = xr + L * .15;
  const side = s => { const m = mk(s);
    /* far legs in shadow, a step forward */
    tube(s, [[xs + 3.4, yb - 4], [xs + 3.8, yw]], 3.4, 2.8, m.legB); s.ell(xs + 3.8 + 2 * ft, g - 1.3, 3.4 * ft, 1.9, m.legB);
    tube(s, [[kx + 3, yb], [hl + 3, g - 2.4]], 3.2, 2.4, m.legB); s.ell(hl + 3 + .12 * H, g - 1.2, .15 * H, 1.7, m.legB);
    /* the body: haunch under the rump, the deep barrel, the shoulder under the withers, the brown bear's hump on top */
    const yrm = (yr + yb + 2) / 2, ysm = (ysh + yb) / 2, ym = ((yr + ysh) / 2 + yb + 1) / 2;
    s.ell(xr + L * .18, yrm, L * .18, (yb + 2 - yr) / 2, m.fur); s.ell(xr + L * .42, ym, L * .28, (yb + 1 - (yr + ysh) / 2) / 2, m.fur);
    s.ell(xs - 1.6, ysm, L * .15, (yb - ysh) / 2, m.fur);
    if (o.hump) s.ell(xs - 3.4, ysh + 3.4, L * .13, 3.6, m.fur);
    /* the neck forward from the shoulder to the head */
    tube(s, [[xs, ysm - 1], [(xs + hx) / 2, (ysm + hy) / 2 - .4], [hx - hL * .3, hy]], (yb - ysh) * .36, hL * .3, m.fur);
    soft(s, m.fur, xr + L * .35, ysh - 6, L * .7, H * .7, o.sleek ? { max: 4, min: 2 } : { max: 3 });
    /* the near hind leg: thigh to the low knee, the shank back to the heel, the long sole flat on the ground */
    s.ell(xr + L * .2, yb - 3, L * .12, .19 * H, m.fur); tube(s, [[kx, yb], [hl + .6, g - 2.6]], 3.8, 2.8, m.leg); s.ell(hl + .12 * H, g - 1.3, .15 * H, 1.9, m.leg);
    /* the near foreleg: the upper arm to the elbow at the belly line, the forearm straight down to the wrist, the forefoot */
    s.ell(xs - .6, yb - 3.6, 4.4, 6.4, m.fur); tube(s, [[xs, yb - 2], [xs + .4, yw]], 3.8, 3.1, m.leg); s.ell(xs + .4 + 2.2 * ft, g - 1.4, 3.8 * ft, 2, m.leg);
    soft(s, m.fur, xr + L * .35, ysh - 6, L * .7, H * .7, o.sleek ? { max: 4, min: 2 } : { max: 3 });
    relight(s, m.leg, xr, yb - 8, L, 22, o.sleek ? { max: 4, min: 2 } : { max: 3 }); contact(s, m.leg, m.fur, 1);
    grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 3) - 1)));
    /* the head: skull, the muzzle out in front; the brown bear's brow standing over a dished face, the polar bear's
       Roman nose, the black bear's straight line from brow to nose */
    s.ell(hx - hL * .16, hy, hL * .32, hL * .3, m.head);
    tube(s, [[hx, hy + hL * .04], [hx + hL * .28, hy + hL * .1], [hx + hL * .44, hy + hL * .14]], hL * .22, hL * .16, m.head);
    if (o.face === 'dish') s.ell(hx - hL * .06, hy - hL * .2, hL * .2, hL * .12, m.head);
    if (o.face === 'roman') s.ell(hx + hL * .2, hy - hL * .02, hL * .22, hL * .14, m.head);
    if (o.muz) s.ell(hx + hL * .38, hy + hL * .14, hL * .16, hL * .14, m.muz);
    soft(s, m.head, hx - hL * .3, hy - hL * .3, hL * .8, hL * .7); contact(s, m.head, m.fur, 1);
    const e = o.ears, ex = hx - hL * e.x, ey = hy - hL * e.y;
    if (e.tall) { s.poly([[ex - e.r, ey + e.r], [ex - e.r * .2, ey - e.r * 1.6], [ex + e.r, ey + e.r * .6]], m.head); s.ell(ex, ey + e.r * .3, e.r * .45, e.r * .7, m.ear, { flat: 1 }); }
    else { s.ell(ex, ey, e.r, e.r * .95, m.head); s.ell(ex, ey + .3, e.r * .5, e.r * .5, m.ear, { flat: 1 }); }
    fur(s, m.fur, 1, [xr - 1, ysh - 6, hx, g - 4], o.sleek ? .5 : .9, 3); if (o.hump) fur(s, m.fur, 4, [xs - L * .2, ysh - 2, xs + 4, ysh + 6], .7, 7);
    fur(s, m.leg, 1, [xr, yb - 8, xs + 8, g - 2], .6, 5);
    s.outline();
    /* the claws in front of each forefoot; behind, the hind toes */
    const cx = xs + .4 + 5.4 * ft; for (const dx of [-1.6, 0]) stroke(s, cx + dx, g - 1.2, cx + dx + o.claw[1], g + .4, o.claw[0], .45);
    for (const dx of [-1.4, .4]) stroke(s, hl + .26 * H + dx, g - 1, hl + .26 * H + dx + 1, g + .4, o.claw[0], .42);
    const nx = hx + hL * .58, ny = hy + hL * .1;
    fe(s, nx, ny, 1.5, 1.3, NOSE); fe(s, nx - .5, ny - .6, .55, .38, '#6a5a5e'); stroke(s, nx - .6, ny + 2.6, nx - hL * .4, ny + 3, LINE, .4);
    eye(s, hx + hL * .1, hy - hL * .1, { rx: .85, ry: 1.1 }); if (o.face === 'dish') stroke(s, hx - hL * .1, hy - hL * .26, hx + hL * .2, hy - hL * .22, BROW, .45); };
  const front = s => { const m = mk(s), gx = 32, W = o.wide * H / 2, lx = .17 * H, hw = o.headW * H / 2, r = .11 * H;
    /* the hind legs behind, close under the haunches, their feet showing between and outside the forefeet */
    for (const d of [-1, 1]) { tube(s, [[gx + d * (lx + 3.4), yb - 2], [gx + d * (lx + 3.2), g - 2]], r * .9, r * .8, m.legB); s.ell(gx + d * (lx + 3), g - 1.1, 3.4, 1.7, m.legB); }
    /* the rump behind the shoulders: as high as the withers on the black bear, higher on the polar bear */
    if (o.rh >= o.sh) s.ell(gx, yr + 4.6, W * .7, 5, m.fur);
    s.ell(gx, (ysh + yb) / 2 + 1.4, W, (yb - ysh) / 2 + 1.6, m.fur); s.ell(gx, yb - 1, W * .84, 4.4, m.fur);
    if (o.hump) s.ell(gx, ysh + 3.6, W * .62, 3.8, m.fur);
    soft(s, m.fur, gx - 5, ysh - 2, W * 1.4, H * .6, { max: 3 });
    form(s, m.fur, gx, (ysh + yb) / 2 + 2, W + 1, (yb - ysh) / 2 + 2, { spec: false, max: 3, hi: .5, mid: .06, clip: (px, py) => py > (ysh + yb) / 2 });
    for (const d of [-1, 1]) form(s, m.fur, gx + d * (lx + 1), (ysh + yb) / 2, W * .48, (yb - ysh) / 2, { spec: false, max: d < 0 ? 3 : 2, reach: 1, hi: .56 });
    if (o.hump) form(s, m.fur, gx - 1, ysh + 3.6, W * .64, 4, { spec: false, max: 3, reach: 1, hi: .5 });
    /* the forelegs: straight columns under the shoulders, elbows against the chest, the forefeet turned a little in */
    for (const d of [-1, 1]) { tube(s, [[gx + d * lx, yb - 4], [gx + d * lx, yw]], r, r * .86, m.leg); s.ell(gx + d * (lx - .6), g - 1.4, 3.6 * ft, 2.2, m.leg); }
    relight(s, m.leg, gx - 6, yb - 4, 12, 20, { max: 3 }); contact(s, m.leg, m.fur, 1);
    form(s, m.leg, gx - lx, yb + 6, r * 1.3, 12, { spec: false, max: 3, clip: px => px < gx, hi: .5 }); form(s, m.leg, gx + lx, yb + 6, r * 1.3, 12, { spec: false, max: 3, clip: px => px > gx, lift: 0, mid: .26 });
    grain(s, m.legB, (x, y, l) => (l === 0 ? null : Math.max(1, Math.min(l, 3) - 1))); cast(s, m.fur, m.leg, 1.6, .3); cast(s, m.fur, m.legB, 2.2, .3);
    /* the polar bear's thick neck, wider than its head */
    if (o.neck > 0) s.ell(gx, (hy + ysh) / 2 + 2, hw * 1.25, 5.4, m.fur);
    /* the head at the side's height: ears set as the side has them, the skull, the muzzle toward us */
    const e = o.ears, ey = hy - hL * e.y, exo = hw * (e.tall ? .72 : .86);
    for (const d of [-1, 1]) { if (e.tall) { s.poly([[gx + d * (exo - e.r), ey + e.r], [gx + d * (exo + e.r * .1), ey - e.r * 1.6], [gx + d * (exo + e.r), ey + e.r * .6]], m.head); s.ell(gx + d * exo, ey + e.r * .3, e.r * .45, e.r * .7, m.ear, { flat: 1 }); }
      else { s.ell(gx + d * exo, ey, e.r, e.r * .95, m.head); s.ell(gx + d * exo, ey + .4, e.r * .5, e.r * .5, m.ear, { flat: 1 }); } }
    s.ell(gx, hy, hw, hL * .3, m.head); s.ell(gx, hy + hL * .26, hw * .56, hL * .2, o.muz ? m.muz : m.head);
    if (o.face === 'dish') { s.ell(gx - hw * .56, hy + hL * .2, hw * .44, hL * .2, m.head); s.ell(gx + hw * .56, hy + hL * .2, hw * .44, hL * .2, m.head); }
    soft(s, m.head, gx - 2, hy - 3, hw * 1.2, hL * .6); contact(s, m.head, m.fur, 1);
    form(s, m.head, gx - .6, hy - .2, hw + .8, hL * .34, { spec: false }); form(s, o.muz ? m.muz : m.head, gx - .4, hy + hL * .24, hw * .6, hL * .22, { spec: .05, reach: 1, min: 2 });
    socket(s, m.head, gx - hw * .44, hy - hL * .1, 1.5, 1.4); socket(s, m.head, gx + hw * .44, hy - hL * .1, 1.5, 1.4);
    cast(s, [m.head, m.muz], m.fur, 2.4, .5);
    fur(s, m.fur, 1, [gx - W - 2, ysh - 4, gx + W + 2, g - 4], o.sleek ? .5 : .9, 3); if (o.hump) fur(s, m.fur, 4, [gx - W, ysh - 2, gx + W, ysh + 5], .7, 7); fur(s, m.leg, 1, [gx - W, yb - 4, gx + W, g - 2], .6, 5);
    bounce(s, [m.fur, m.head, m.leg]);
    s.outline();
    /* claws on each forefoot, angled in with the toes */
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = gx + d * (lx - .6) + (i - 1.5) * 1.7 * ft; stroke(s, x, g - .6, x - d * .5, g + 1.1, o.claw[0], .45); }
    const ny = hy + hL * .22;
    fe(s, gx, ny, 1.9, 1.3, NOSE); fe(s, gx - .8, ny - .4, .7, .4, '#6a5a5e'); stroke(s, gx, ny + 1.4, gx, ny + 2.8, LINE, .4); stroke(s, gx, ny + 2.8, gx - 1.6, ny + 3.5, LINE, .4); stroke(s, gx, ny + 2.8, gx + 1.6, ny + 3.5, LINE, .4);
    eye(s, gx - hw * .44, hy - hL * .1, { rx: .85, ry: 1.1 }); eye(s, gx + hw * .44, hy - hL * .1, { rx: .85, ry: 1.1 });
    if (o.face === 'dish') { stroke(s, gx - hw * .7, hy - hL * .26, gx - hw * .2, hy - hL * .2, BROW, .45); stroke(s, gx + hw * .7, hy - hL * .26, gx + hw * .2, hy - hL * .2, BROW, .45); } };
  return { front, side }; };
A.POLISH_BEAR = bearPaint;
/* the brown bear: the hump the top of the figure, the back sloping to a lower rump, a dished face, small round ears
   set wide, long pale claws in front of the forefeet */
const BROWN = bearPaint({ H: 30, L: 55, xr: 4.4, sh: 1, rh: .86, hump: true, hy: .66, hL: 11.6, neck: 0, face: 'dish', ears: { r: 2.6, x: .42, y: .32 }, foot: 1, wide: .8, headW: .34, muz: true, claw: [CLAW, 1.6] }, bearMats);

/* =============================== PHEASANT =============================== */
/* game bird: a copper cock pheasant, the long barred tail behind, an iridescent green head with red face wattles and
   ear tufts over a white neck ring, a scalloped breast, folded wings with pale fringes, spurred legs */
const pheMats = s => mats(s, { copper: ['#b85a28', { hi: .32, gl: .6 }], wing: '#8a5a30', fringe: '#d8b070', head: ['#2a5a52', { hi: .4, gl: .7 }], crown: '#5a7a3a',
  ring: '#ece6d8', wattle: ['#d83a2a', { hi: .3 }], beak: '#e8d8a0', tail: '#b8864a', bar: '#3a2418', leg: '#9a8a7a', dark: '#6a3418' });
const scallop = (s, m, x0, y0, x1, y1) => scallops(s, m.copper, m.dark, 1, [x0, y0, x1, y1], 4.4, 3.2, 1.25, .42);
const fringe = (s, m, box) => scallops(s, m.wing, m.fringe, 3, box, 4.2, 3.4, 1.4, .42);
const pheFront = s => { const m = pheMats(s);
  /* matched to the side (owner, 12 Dec 2026: anatomy): a narrow deep body about 0.4 of the height across, the wings
     folded flat along the flanks inside the outline, short legs, the small head on an upright neck; the tail streams
     straight back low, so only a sliver of it shows past the body */
  tube(s, [[33.4, 43], [35.6, 40.4]], 1.6, .9, m.tail); bars(s, m.tail, m.bar, 1, .3, -.95, 2.4, .8);
  tube(s, [[30.2, 50.4], [30, 57.4]], .9, .75, m.leg); tube(s, [[33.8, 50.4], [34, 57.4]], .9, .75, m.leg);
  for (const [x, d] of [[30, -1], [34, 1]]) { s.line(x, 58.2, x - 1.8, 58.8, m.leg, 2); s.line(x, 58.2, x + 1.8, 58.8, m.leg, 2); s.line(x, 58.2, x + d * .3, 59.4, m.leg, 2); }
  s.ell(32, 46, 5.8, 6.4, m.copper); soft(s, m.copper, 30, 42, 7, 8);
  s.ell(27.8, 46.6, 1.7, 4.6, m.wing); s.ell(36.2, 46.6, 1.7, 4.6, m.wing); relight(s, m.wing, 26, 42, 12, 10, { max: 3 });
  fringe(s, m, [24, 42, 40, 52]); contact(s, m.copper, m.wing, 0);
  form(s, m.copper, 31.6, 45.6, 6, 6.8, { spec: .028 }); form(s, m.wing, 27.8, 46.4, 2, 5, { spec: false, max: 3, hi: .5 }); form(s, m.wing, 36.2, 46.4, 2, 5, { spec: false, max: 2 });
  scallop(s, m, 28, 41, 36, 52);
  tube(s, [[32, 41.4], [32, 35.6]], 2.4, 2, m.head); s.ell(32, 39.2, 2.8, .9, m.ring, { flat: 3 });
  s.ell(32, 33.6, 2.6, 2.7, m.head); relight(s, m.head, 30, 31, 5, 6);
  form(s, m.head, 31.8, 33.6, 2.8, 2.9, { spec: false, max: 3 }); form(s, m.ring, 31.8, 39.2, 3, 1.2, { spec: false, min: 2, hi: .4 }); cast(s, m.ring, m.copper, .8, .2);
  s.poly([[29.8, 31.6], [29.6, 30.2], [30.8, 31.2]], m.head); s.poly([[34.2, 31.6], [34.4, 30.2], [33.2, 31.2]], m.head);
  s.ell(30.4, 33.8, .9, 1.1, m.wattle); s.ell(33.6, 33.8, .9, 1.1, m.wattle);
  s.poly([[31.3, 34.6], [32.7, 34.6], [32.2, 36.4], [31.8, 36.4]], m.beak);
  bounce(s, [m.copper, m.head, m.wing]);
  s.outline();
  fe(s, 30.6, 33.3, .4, .45, '#1a1210'); fe(s, 33.4, 33.3, .4, .45, '#1a1210'); };
/* side, facing right (owner, 12 Dec 2026: anatomy; docs/anatomy/birds-reptiles.md, Pheasant): long and low, the body
   level and about twice as long as deep with its belly close to the ground; short legs, the knee hidden in the
   feathers, about a fifth of the height showing; the barred tail more than half the length, carried low and raised a
   little; the short upright neck with its white ring, the small green head with its red face and ear tuft, the
   folded wing along the back */
const pheSide = s => { const m = pheMats(s);
  tube(s, [[31, 44.6], [18, 42.4], [6, 40], [1.4, 39]], 2.2, .7, m.tail); tube(s, [[31, 46.4], [18, 44.6], [7, 43]], 1.7, .6, m.tail);
  bars(s, m.tail, m.bar, 1, -.9, -.45, 3.4, .9);
  tube(s, [[41.6, 51], [41.2, 54.4], [41.8, 57.6]], .9, .75, m.leg); s.line(41.8, 58.2, 44.2, 58.6, m.leg, 2); s.line(41.8, 58.2, 40, 58.5, m.leg, 2);
  tube(s, [[45, 51], [45.4, 54.4], [45, 57.6]], .9, .75, m.leg); s.line(45, 58.2, 47.4, 58.6, m.leg, 2); s.line(45, 58.2, 43.4, 58.5, m.leg, 2); stroke(s, 45.1, 55.4, 44.2, 55.9, "#7a6a5a", .3);
  s.ell(40.6, 46.4, 10.6, 5.6, m.copper); s.ell(47.4, 45, 4.6, 5.4, m.copper); soft(s, m.copper, 40, 42, 12, 8);
  tube(s, [[48.6, 42.6], [50, 38.6], [50.8, 35.6]], 2.4, 1.9, m.head); s.ell(49.6, 40, 2.6, .9, m.ring, { flat: 3 });
  s.ell(51.4, 33.6, 2.5, 2.3, m.head); relight(s, m.head, 50, 31, 4, 5);
  s.poly([[49.8, 32], [48.2, 30.8], [50.6, 31.4]], m.head); s.ell(51.2, 31.6, 1.3, .6, m.crown, { flat: 3 });
  s.ell(52.4, 33.9, 1.2, 1.3, m.wattle);
  s.poly([[53.4, 33.2], [55.6, 34.2], [53.5, 35]], m.beak);
  s.poly([[32, 43.4], [38, 41.4], [46, 42.4], [47, 46], [42, 49.4], [33, 47.6]], m.wing); s.edges(m.wing); relight(s, m.wing, 36, 41, 12, 8, { max: 3 });
  fringe(s, m, [32, 41, 48, 50]); contact(s, m.copper, m.wing, 0);
  scallop(s, m, 45, 42, 52, 52);
  s.outline();
  fe(s, 51.8, 33.2, .4, .45, '#1a1210'); };

/* =============================== BANDIT =============================== */
/* plain humans: a coast-road bandit, a big-head chibi in a peaked hood and a red bandana over nose and mouth, a belted
   tunic over a short cloak, a knife held low and a coin purse at the belt; two-pixel eyes under a scowl */
const banMats = s => mats(s, { skin: '#d8a07a', skinD: '#a87050', hood: ['#55583e', { hi: .32 }], hoodD: '#36382a', tunic: '#7a5a40', tunicD: '#5a402c',
  mask: ['#9a3030', { hi: .3 }], belt: '#3a2818', buckle: '#d8b050', trou: '#4a4a54', trouD: '#34343c', boot: '#3a2a22', steel: ['#b8c0c8', { hi: .4, gl: .7 }],
  grip: '#5a3a24', sack: '#b8a070' });
const SCOWL = '#3a2418', LID = '#f0e0c0';
/* True anatomy (owner, 12 Dec 2026; docs/anatomy/humanoids.md Part 1, the chibi body): the hips at 61% of chin-to-sole,
   legs with knees and boots below them, the arms from real shoulder corners to a wrist at mid-thigh, the profile torso
   about 0.6 of the front's width; the hood's point flops back behind the crown in both views at the same height (the
   kit's hood raised it 2.4 units higher in front), so the front draws its own cowl, as the people batch's hood does */
const banHood = (s, m, cx, cy, r, pk) => {
  s.poly([[cx - r * .5, cy - r * .9], [cx - r * (.1 + pk * .25), cy - r * 1.32], [cx + r * (.2 + pk * .3), cy - r * 1.2], [cx + r * .55, cy - r * .85]], m.hood);
  s.ell(cx, cy, r * 1.18, r * 1.12, m.hood);
  s.poly([[cx - r * 1.2, cy + r * .2], [cx - r * 1.12, cy + r * 1.22], [cx + r * 1.12, cy + r * 1.22], [cx + r * 1.2, cy + r * .2]], m.hood);
  relight(s, m.hood, cx - r * .5, cy - r * .7, r * 1.7, r * 1.9);
  s.ell(cx, cy + r * .12, r * .82, r * .78, m.skin); grain(s, m.skin, (x, y, l, fx, fy) => (fy < cy - r * .38 ? 1 : null)); contact(s, m.skin, m.hood, 0);
  const L = cx - r * .86, R = cx + r * .86; s.poly([[L, cy + r * .1], [R, cy + r * .1], [R - r * .16, cy + r * .62], [cx, cy + r * .98], [L + r * .16, cy + r * .62]], m.mask); s.edges(m.mask); };
const banFront = s => { const m = banMats(s);
  /* the legs: thigh to a knee at 49, the shin into a boot that rises to just under the knee */
  tube(s, [[28.8, 40], [28.6, 49], [28.4, 55]], 2.7, 2.2, m.trou); tube(s, [[35.2, 40], [35.4, 49], [35.6, 55]], 2.7, 2.2, m.trou);
  tube(s, [[28.5, 51], [28.3, 57]], 2.5, 2.4, m.boot); tube(s, [[35.5, 51], [35.7, 57]], 2.5, 2.4, m.boot); s.ell(27.6, 58.4, 3.6, 1.8, m.boot); s.ell(36.4, 58.4, 3.6, 1.8, m.boot);
  s.poly([[23, 27], [41, 27], [45, 50], [40, 48.4], [36, 50.4], [32, 48.4], [28, 50.4], [24, 48.4], [19, 50]], m.hoodD); s.edges(m.hoodD);
  slab(s, [[25.4, 26.6], [38.6, 26.6], [39.8, 29.4], [38.8, 37], [40, 44.4], [24, 44.4], [25.2, 37], [24.2, 29.4]], m.tunic); s.line(32, 29, 32, 44, m.tunicD, 1);
  s.rect(24.8, 36, 14.4, 2.6, m.belt); s.rect(30.6, 36, 2.8, 2.6, m.buckle); s.ell(39.6, 41, 2.3, 2.5, m.sack);
  /* the free arm hangs from the shoulder corner to a wrist at mid-thigh */
  tube(s, [[24.6, 28.8], [23, 35.8], [23.4, 41.2]], 2.5, 2.1, m.tunic); s.ell(23.6, 43, 2.2, 2.1, m.skin);
  /* the knife hand held out toward us at the side's height (owner, 12 Dec 2026: the same stance as the side), the
     blade foreshortened as it points our way */
  tube(s, [[39.4, 28.8], [41.4, 33.6], [40.4, 36.4]], 2.5, 2.1, m.tunic); s.ell(40.4, 37.6, 2.3, 2.2, m.skin); knife(s, m, 41, 36.8, .55, -.7, 6.4);
  relight(s, m.tunic, 28, 28, 18, 18, { max: 3 });
  /* solid form: the tunic a barrel lit on its left, each arm and leg a cylinder with its own shadow side, the hood a
     dome with its brim shading the face, the cloak behind falling into shadow */
  form(s, m.tunic, 30.6, 35, 9, 11, { spec: false, max: 3, clip: (px) => px > 24 && px < 40 }); form(s, m.tunic, 23.6, 35, 2.8, 7, { spec: false, max: 3, clip: px => px < 25.4 }); form(s, m.tunic, 41.2, 32.6, 2.6, 4.4, { spec: false, max: 2, clip: px => px > 39 });
  form(s, m.trou, 28.2, 46, 2.8, 7, { spec: false, max: 3 }); form(s, m.trou, 35, 46, 2.8, 7, { spec: false, max: 2 }); form(s, m.hoodD, 32, 37, 16, 13, { spec: false, max: 2, hi: .9 });
  form(s, m.boot, 28, 54.6, 2.6, 4, { spec: false, max: 3 }); form(s, m.boot, 35.6, 54.6, 2.6, 4, { spec: false, max: 2 });
  cast(s, [m.tunic, m.belt], m.trou, 1.4, .3);
  banHood(s, m, 32, 17, 9.6, .2);
  form(s, m.hood, 31, 16, 11.6, 11.8, { spec: false }); form(s, m.skin, 31.4, 17.4, 8, 7.6, { spec: .04 }); cast(s, m.hood, m.skin, 1.6, .3); cast(s, [m.hood, m.mask], m.tunic, 1.6, .4);
  bounce(s, [m.hood, m.tunic, m.trou, m.boot]);
  s.outline();
  /* the knee: a lit cap over a crease on each trouser leg */
  for (const x of [28.6, 35.4]) { fe(s, x - .4, 48.4, .9, .45, '#5c5c68'); fe(s, x, 49.8, .9, .3, '#2c2c34'); }
  eye(s, 28.2, 16.2, { rx: .85, ry: 1.25, light: LID }); eye(s, 35.8, 16.2, { rx: .85, ry: 1.25, light: LID });
  stroke(s, 26.2, 13.6, 29.8, 14.4, SCOWL, .5); stroke(s, 37.8, 13.6, 34.2, 14.4, SCOWL, .5);
  fe(s, 39.6, 40, .6, .4, '#e8d8a0'); };
/* side, facing right: the same chibi in true profile on the plumb line from the ear (x 29.4), the torso 0.6 of the
   front's width with the chest forward and the back flat, the hood's point flopping back, the face and bandana toward
   the right with one eye, the cloak hanging behind, the near arm out front with the knife held forward, mid-stride with
   the knees bending forward */
const banSide = s => { const m = banMats(s);
  s.poly([[25, 26], [29.6, 25.6], [28, 48], [23, 49.6], [19.6, 47.6]], m.hoodD); s.edges(m.hoodD);
  tube(s, [[29, 40], [26.8, 48.8], [25.2, 55]], 2.5, 2.1, m.trouD); tube(s, [[25.6, 51], [25, 57]], 2.4, 2.3, m.boot); s.ell(26.6, 58.4, 3.6, 1.7, m.boot);
  tube(s, [[27.6, 28.8], [26.4, 35.6], [27, 41]], 2.3, 2, m.tunicD); s.ell(27.2, 42.6, 2, 1.9, m.skinD);
  slab(s, [[26, 26.6], [32.4, 26.6], [34.2, 30], [33.4, 36.4], [34.6, 44.4], [25.2, 44.4], [25.8, 36.4], [25, 30]], m.tunic); s.line(32.6, 30, 33, 44, m.tunicD, 1);
  s.rect(25.4, 36, 8.8, 2.6, m.belt); s.rect(31.2, 36, 2.6, 2.6, m.buckle); s.ell(25.4, 41, 2.2, 2.4, m.sack);
  tube(s, [[30.4, 40], [33.6, 48.6], [32.8, 55]], 2.6, 2.2, m.trou); tube(s, [[33, 51], [32.8, 57]], 2.5, 2.4, m.boot); s.ell(35, 58.4, 3.8, 1.8, m.boot);
  tube(s, [[30.4, 28.8], [32.6, 34.6], [38.6, 37]], 2.4, 2.1, m.tunic); s.ell(40, 37.2, 2.2, 2.1, m.skin); knife(s, m, 40.6, 37.4, 1, -.18, 10);
  relight(s, m.tunic, 28, 28, 18, 18, { max: 3 });
  form(s, m.tunic, 29, 35, 6, 11, { spec: false, max: 3 }); form(s, m.trou, 32, 46, 2.8, 7, { spec: false, max: 3 }); form(s, m.boot, 33, 54.6, 2.6, 4, { spec: false, max: 3 });
  cast(s, [m.tunic, m.belt], m.trou, 1.4, .3);
  hoodHead(s, m, 30, 17, 9.6, { turn: 3.4, peak: .5, mantle: 1.22 });
  bounce(s, [m.tunic, m.trou, m.boot]);
  s.outline();
  fe(s, 34.4, 48.2, .5, .9, '#5c5c68');
  eye(s, 37, 16.2, { rx: .85, ry: 1.25, light: LID }); stroke(s, 35, 13.6, 38.8, 14.6, SCOWL, .5);
  fe(s, 25.4, 40, .6, .4, '#e8d8a0'); };

/* =============================== GRIFFIN =============================== */
/* mythical beast: an eagle's white head, hooked golden beak and swept-back ear tufts over a scalloped chest, feathered
   wings raised, yellow scaled forelegs with black talons, the lion's tawny hindquarters and tufted tail */
const griMats = s => mats(s, { lion: ['#c89848', { lo: .38 }], lionB: '#8a6630', feath: ['#5a4632', '#d2bc96', '#efe4c8', '#faf2de', '#ffffff'], head: ['#5a4632', '#d6c29e', '#f2e8ce', '#fbf5e4', '#ffffff'],
  wing: '#a87038', prim: '#6a4a2a', primD: '#583c22', covert: '#d8b070', beak: ['#f0b830', { hi: .4, gl: .7 }], tal: '#e8b830', tuft: '#7a5228', tufE: '#a07848',
  featF: '#b8a688', talF: '#b88a28', wingF: '#7a5028', primF: '#4a3420', primFD: '#3e2c1c', covertF: '#a88850' });
const TALON = '#2a2024', CLAWL = '#3a2a1e', BEAKL = '#a06818', GOLD = '#f0a020', IRIS_INK = '#2a1408', BROWG = '#6a5a48';
/* the eagle's head at its true size, about a fifth of the lion's body (owner, 12 Dec 2026: anatomy; it was twice that):
   the old head's drawing scaled by k about its centre onto a longer feathered neck, the ears kept */
const GRI_K = .6;
const griFront = s => { const m = griMats(s), k = GRI_K, T = (x, y) => [32 + (x - 32) * k, 22.4 + (y - 21) * k], Tp = p => p.map(([x, y]) => T(x, y));
  wing(s, m, 23, 33, -1, .82); wing(s, m, 41, 33, 1, .82);
  tube(s, [[44, 48], [54, 50], [58, 44], [57, 38]], 1.4, 1.1, m.lionB); s.ell(56.5, 36, 2.6, 3.2, m.tuft);
  /* the lion's hind legs behind, the hips narrower than the eagle's breast */
  tube(s, [[21, 46], [20.4, 58]], 3.4, 3, m.lionB); tube(s, [[43, 46], [43.6, 58]], 3.4, 3, m.lionB); s.ell(20.4, 58.6, 4, 1.9, m.lionB); s.ell(43.6, 58.6, 4, 1.9, m.lionB);
  s.ell(32, 44, 16, 10, m.lion); relight(s, m.lion, 28, 38, 18, 14);
  s.ell(32, 38, 10.5, 12, m.feath); relight(s, m.feath, 29, 33, 12, 13);
  scallops(s, m.feath, m.covert, 2, [20, 33, 44, 52], 4.4, 3.2, 1.3, .4);
  s.ell(25.5, 47.5, 3, 3.2, m.feath); s.ell(38.5, 47.5, 3, 3.2, m.feath);
  /* the eagle's legs close under the chest, feathered (booted) down to the scaly toes */
  tube(s, [[25.5, 50], [25.6, 56.4]], 2.2, 1.8, m.feath); tube(s, [[38.5, 50], [38.4, 56.4]], 2.2, 1.8, m.feath); s.ell(25.6, 57.6, 1.8, 1.2, m.tal); s.ell(38.4, 57.6, 1.8, 1.2, m.tal);
  grain(s, m.tal, (x, y) => (y % 2 ? 1 : null)); fur(s, m.feath, 2, [22, 48, 42, 57], .9, 11);
  tube(s, [[32, 31], [32, 25]], 5, 3.8, m.feath);
  s.poly(Tp([[24, 16], [20, 5], [28, 12]]), m.tufE); s.poly(Tp([[40, 16], [44, 5], [36, 12]]), m.tufE);
  s.ell(...T(32, 21), 9 * k, 9 * k, m.head); s.ell(...T(32, 28), 6 * k, 3.5 * k, m.head); soft(s, m.head, ...T(30, 20), 11 * k, 12 * k); contact(s, m.head, m.feath, 1);
  s.poly(Tp([[28.5, 22], [35.5, 22], [35, 26], [33.5, 30.5], [32, 32], [31, 29], [29, 26]]), m.beak); s.edges(m.beak);
  /* solid form: the white head a ball with the beak its nearest point, the chest a second ball under its shadow, the
     lion's body behind, each foreleg a cylinder */
  form(s, m.head, ...T(31.2, 21.4), 9.6 * k, 9.6 * k, { spec: false, hi: .58 }); form(s, m.beak, ...T(31.6, 26.4), 3.8 * k, 5.6 * k, { spec: .07 });
  form(s, m.feath, 31, 38.6, 11, 12.4, { spec: false, hi: .66 }); cast(s, [m.head, m.beak], m.feath, 2.4, .4);
  form(s, m.lion, 31, 43, 16.6, 10.6, { spec: false, max: 3, hi: .5 }); cast(s, m.feath, m.lion, 1.6, .4);
  form(s, m.feath, 25, 53, 2.4, 6, { spec: false, max: 4, clip: (px, py) => py > 50 }); form(s, m.feath, 39, 53, 2.4, 6, { spec: false, max: 3, clip: (px, py) => py > 50 });
  bounce(s, [m.head, m.feath, m.lion]);
  s.outline();
  for (const [x, d] of [[25, -1], [39, 1]]) { stroke(s, x, 58.5, x - 3, 60.5, TALON, .55); stroke(s, x, 58.5, x + 3, 60.5, TALON, .55); stroke(s, x, 58.5, x + d * .6, 61, TALON, .55); }
  for (const x of [18.4, 20.4, 22.4, 41.6, 43.6, 45.6]) fe(s, x, 60, .5, .5, CLAWL);
  stroke(s, ...T(30, 23.4), ...T(31, 23.6), '#7a5010', .3); stroke(s, ...T(34, 23.4), ...T(33, 23.6), '#7a5010', .3); stroke(s, ...T(32, 27), ...T(32, 31), BEAKL, .3);
  eye(s, ...T(27.6, 20.6), { rx: .9, ry: 1, ink: IRIS_INK, iris: GOLD }); eye(s, ...T(36.4, 20.6), { rx: .9, ry: 1, ink: IRIS_INK, iris: GOLD });
  stroke(s, ...T(25, 18.4), ...T(30, 19.6), BROWG, .5); stroke(s, ...T(39, 18.4), ...T(34, 19.6), BROWG, .5); };
/* side, facing right: the lion's body level, its tufted tail curling up behind on the left, both wings raised over the
   back (the far one darker), the eagle's chest and taloned forelegs at the front, the white head with the hooked beak
   pointing right under a fierce brow, one gold eye */
const griSide = s => { const m = griMats(s), far = { wing: m.wingF, prim: m.primF, primD: m.primFD, covert: m.covertF }, k = GRI_K, T = (x, y) => [49.4 + (x - 45) * k, 21 + (y - 21) * k], Tp = p => p.map(([x, y]) => T(x, y));
  wing(s, far, 34, 31, -1, .72);
  tube(s, [[14, 42], [7, 46], [4, 41], [6, 35]], 1.4, 1.1, m.lionB); s.ell(6.6, 33, 2.6, 3.2, m.tuft);
  tube(s, [[19, 45], [22, 50], [17.6, 53.4], [18.8, 58]], 3.2, 2.2, m.lionB); s.ell(20, 58.6, 3.8, 1.8, m.lionB);
  s.ell(43.4, 46.6, 2.6, 3, m.featF); tube(s, [[43.4, 49], [41.8, 52.6], [43.6, 57]], 1.9, 1.4, m.featF); s.ell(44.6, 57.8, 1.8, 1, m.talF); grain(s, m.talF, (x, y) => (y % 2 ? 1 : null));
  s.ell(28, 42, 14, 8.6, m.lion); s.ell(17, 42, 7, 8, m.lion); relight(s, m.lion, 24, 36, 20, 14);
  /* the lion's hind leg: the thigh forward to the stifle, the shank back to a clear hock, the foot straight down */
  s.ell(16, 46, 6, 7, m.lion); tube(s, [[16, 48], [18.4, 50.4], [13.2, 53.4], [14.6, 57.6]], 3.4, 2.4, m.lion); s.ell(15.6, 58.4, 4, 2, m.lion); contact(s, m.lion, m.lionB, 1);
  s.ell(40, 38, 8.4, 10.4, m.feath); relight(s, m.feath, 37, 33, 11, 12);
  scallops(s, m.feath, m.covert, 2, [32, 32, 49, 49], 4.4, 3.2, 1.3, .4);
  /* the feathered neck up at about 55 degrees from the breast */
  tube(s, [[41.6, 32], [44.6, 27], [47.6, 23.4]], 5.2, 3.6, m.feath); scallops(s, m.feath, m.covert, 2, [40, 22, 50, 32], 4.4, 3.2, 1.1, .4);
  /* the eagle's foreleg: the feathered drumstick, the joint bending backward as a bird's ankle does, the shank feathered
     (booted) forward and down to the scaly toes and their talons */
  s.ell(38, 47.6, 3.2, 3.6, m.feath); tube(s, [[38, 49.6], [36, 53], [38.2, 57]], 2.2, 1.6, m.feath); s.ell(39, 57.8, 2, 1.1, m.tal); grain(s, m.tal, (x, y) => (y % 2 ? 1 : null));
  fur(s, m.feath, 2, [34, 48, 41, 57], .9, 11);
  wing(s, m, 30, 33, -1, .82);
  s.poly(Tp([[42, 16.4], [34, 6], [44.6, 13]]), m.tufE);
  s.ell(...T(45, 21), 8 * k, 8.4 * k, m.head); s.ell(...T(44, 28.4), 5.6 * k, 3.4 * k, m.head); soft(s, m.head, ...T(43, 19), 10 * k, 11 * k); contact(s, m.head, m.feath, 1);
  s.poly(Tp([[49, 18.6], [54, 18.4], [57.6, 20.6], [59.2, 24.4], [58.6, 28.4], [57, 27], [56.6, 25], [53, 25.6], [49.4, 25]]), m.beak); s.edges(m.beak);
  s.outline();
  stroke(s, 38.6, 58.6, 42, 60.4, TALON, .55); stroke(s, 38.6, 58.6, 41.4, 61, TALON, .55); stroke(s, 38.6, 58.6, 36.4, 60.4, TALON, .5);
  stroke(s, 44, 58.6, 46.6, 60, TALON, .5);
  for (const x of [17, 19]) fe(s, x, 60, .5, .5, CLAWL); for (const x of [21.5, 23]) fe(s, x, 60, .45, .45, CLAWL);
  fe(s, ...T(53.4, 21), .5, .3, '#7a5010'); stroke(s, ...T(49.6, 24.4), ...T(56.6, 25.2), BEAKL, .3);
  eye(s, ...T(47.4, 19.8), { rx: .9, ry: 1, ink: IRIS_INK, iris: GOLD }); stroke(s, ...T(44.4, 17.4), ...T(50, 18.4), BROWG, .5); };

own('brown_bear', BROWN.front, BROWN.side);
own('pheasant', pheFront, pheSide);
own('bandit', banFront, banSide);
own('griffin', griFront, griSide);
})();
