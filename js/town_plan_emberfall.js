/* Idlewick: Emberfall Citadel from its own plan (owner, 13 Dec 2026: "Good, do the other six"; docs/town-identities.md).
   The fortress: a walled grid of straight paved streets and no gardens. Square stone barracks and towers with
   battlements and banners, the citadel under the volcano, a lava channel cut across the town with stone bridges at the
   crossings, the forge hall glowing all night, the armoury with its racks, the drill yard with its straw dummies, and the
   south wall with its gatehouse over the lava moat. War hounds, soldiers drilling and embers; no animals in yards. */
(() => {
'use strict';
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.TOWN_ART || !A.TOWN_PLANS) return;
const { Spr, fixed, memo, mix, GLASS, DARK_GLASS, LW, LH } = A.townPx, { spr, band, setts, rubble, rec } = A.TOWN_ART.kit;
const W = 640;

/* ---- the barracks: square stone blocks, flat roofs behind a crenellated parapet, arrow-slit windows, a banner ---- */
const STONE = ['#6a4a40', '#5e4a46', '#72504a', '#5a4440'], BAN = ['#8a2a24', '#2a3a6a', '#8a2a24', '#6a2a5a'];
const slit = (s, X, Y, lit, h = 5) => { const gl = s.mat(lit ? GLASS : DARK_GLASS), fr = s.mat('#2a1e1e'); s.rect(X - 1, Y - 1, 4, h + 2, fr, { flat: 1 }); s.rect(X, Y, 2, h, gl, { flat: lit ? 3 : 1 }); return [X, Y, 2, h]; };
const parapet = (s, x0, x1, y, m) => { s.rect(x0, y + 2, x1 - x0, 3, m); for (let x = x0; x < x1 - 1; x += 4) s.rect(x, y, 2, 3, m); };
const block = o => { const v = o.v || 0, w = o.w, wh = o.tall ? 30 : 20, top = 8, H = top + 4 + wh + 2, s = new Spr(w + 4, H), wx = 2, base = H - 1, out = { windows: [] };
  const st = s.mat(STONE[v % 4]), rf = s.mat('#3a2e2e'), dr = s.mat('#4a2a1c'), ir = s.mat('#2a2628');
  s.rect(wx, 3, w, top + 2, rf, { flat: 1 }); for (let x = wx + 2; x < wx + w - 2; x += 6) s.rect(x, 5, 3, 1, s.mat('#2a2222'), { flat: 1 }); /* the flat roof seen from above, its gutters */
  s.rect(wx, top + 4, w, wh + 1, st); s.courses(st, 3, 7, wx, top + 4, wx + w, base); s.grain(st, v + 3, .06); parapet(s, wx - 1, wx + w + 1, top + 1, st);
  const dx = wx + Math.floor((w - 6) / 2) + ((v >> 2) % 2 ? -6 : 6) * (w > 34 ? 1 : 0); s.rect(dx, base - 9, 6, 9, dr); s.ell(dx + 3, base - 9, 3, 1.6, dr); s.rect(dx + 1, base - 7, 4, 1, ir, { flat: 1 });
  for (let x = wx + 4; x < wx + w - 4; x += 8) { if (x + 2 > dx - 2 && x < dx + 8) continue; const r = slit(s, x, top + 9, o.lit); if (o.lit) out.windows.push(r); if (o.tall) { const r2 = slit(s, x, top + 20, o.lit); if (o.lit) out.windows.push(r2); } }
  if ((v >> 3) % 3 === 0) { const bn = s.mat(BAN[(v >> 5) % 4]), gd = s.mat(fixed('#d8a840')); const bx = wx + w - 8; s.rect(bx, top + 6, 5, 10, bn); s.poly([[bx, top + 16], [bx + 5, top + 16], [bx + 2.5, top + 19]], bn); s.set(bx + 2, top + 10, gd, 3); }
  let chimney = null; if (v % 3 !== 1) { const cx = wx + ((v >> 1) % 2 ? w - 9 : 4), sk = s.mat('#3e3236'); s.rect(cx, 0, 5, top + 2, sk); s.rect(cx - 1, 0, 7, 2, sk); if (o.lit) chimney = [cx + 2, -1]; } /* the barrack hearth's squat stack */
  return rec(s, base, wx, Object.assign(out, { door: [dx + 3, base], chimney })); };
/* a tower: narrow, tall, battlemented, a banner flying from its pole */
const tower = o => { const v = o.v || 0, w = o.w, H = 64, s = new Spr(w + 4, H), wx = 2, base = H - 1, st = s.mat(STONE[(v + 1) % 4]), rf = s.mat('#3a2e2e'), pole = s.mat('#3a3030'), bn = s.mat(BAN[v % 4]), out = { windows: [] };
  s.rect(wx, 14, w, 8, rf, { flat: 1 }); s.rect(wx, 20, w, base - 20, st); s.courses(st, 3, 6, wx, 20, wx + w, base); parapet(s, wx - 1, wx + w + 1, 17, st);
  s.line(wx + w / 2, 1, wx + w / 2, 15, pole, 2); s.poly([[wx + w / 2 + 1, 1], [wx + w / 2 + 11, 3], [wx + w / 2 + 1, 7]], bn); s.edges(bn);
  for (const y of [28, 40]) { const r = slit(s, wx + w / 2 - 1, y, o.lit, 6); if (o.lit) out.windows.push(r); } s.rect(wx + w / 2 - 3, base - 9, 6, 9, s.mat('#4a2a1c')); s.ell(wx + w / 2, base - 9, 3, 2, s.mat('#4a2a1c'));
  return rec(s, base, wx, out); };
/* the forge hall: a long stone hall with great arched mouths full of fire and three stacks smoking */
const forgehall = o => { const w = o.w, H = 46, s = new Spr(w + 4, H), wx = 2, base = H - 1, st = s.mat('#5a4440'), rf = s.mat('#2e2228'), fire = s.mat(fixed('#ff8a2a')), hot = s.mat(fixed('#ffd070')), dk = s.mat(fixed('#1a0e0a')), out = { windows: [], lamps: [] };
  s.poly([[wx - 1, 20], [wx + 6, 10], [wx + w - 6, 10], [wx + w + 1, 20]], rf); s.rect(wx, 20, w, base - 20, st); s.courses(st, 3, 7, wx, 20, wx + w, base);
  const stacks = [0.2, 0.5, 0.8].map(k => Math.round(wx + w * k) - 2); for (const cx of stacks) { s.rect(cx, 0, 5, 14, s.mat('#3e3236')); s.rect(cx - 1, 0, 7, 2, s.mat('#3e3236')); }
  for (let k = 0; k < 3; k++) { const ax = Math.round(wx + 4 + k * (w - 8) / 3), aw = Math.round((w - 8) / 3) - 4; s.rect(ax, base - 14, aw, 14, dk, { flat: 1 }); s.ell(ax + aw / 2, base - 14, aw / 2, 4, dk, { flat: 1 });
    if (o.lit) { s.rect(ax + 2, base - 7, aw - 4, 5, fire, { flat: 3 }); s.rect(ax + 4, base - 6, aw - 8, 2, hot, { flat: 4 }); out.lamps.push([ax + aw / 2, base - 6, '#ff8a2a']); } }
  return rec(s, base, wx, Object.assign(out, { chimney: o.lit ? [stacks[1] + 2, -1] : null })); };
/* the armoury: a barracks block with racks of spears and a row of shields at the door */
const armoury = o => { const b = block(Object.assign({}, o, { tall: false, v: 9 })), c = b.c, K = c.fineK || 1, cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height; cv.lw = c.lw; cv.lh = c.lh; cv.fineK = K;
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0); const r = rackArt(); x.drawImage(r, Math.round((c.lw - LW(r)) / 2 - 12) * K, (b.base - LH(r) + 1) * K); return Object.assign({}, b, { c: cv }); };
const rackArt = () => spr('efrack', 16, 14, s => { const wd = s.mat('#6a4428'), ir = s.mat('#b8bcc8'), sh = [s.mat('#8a2a24'), s.mat('#2a3a6a')], gd = s.mat(fixed('#d8a840'));
  s.rect(0, 12, 16, 2, wd); for (let x = 1; x < 16; x += 3) { s.line(x, 1, x, 12, wd, 2); s.set(x, 0, ir, 4); s.set(x, 1, ir, 3); } for (let i = 0; i < 2; i++) { s.ell(4 + i * 8, 9, 3, 3.4, sh[i]); s.set(4 + i * 8, 9, gd, 3); } });
Object.assign(A.TOWN_ART.arch, { block, tower, forgehall, armoury });

/* ---- the ground: ash under the volcano, the walls, the paved streets, the lava channel and its bridges ---- */
Object.assign(A.TOWN_ART.ground, {
  volcano: (K, b) => { const { x, f, FQ } = K, [X, Y, w, h] = band(K, b), top = Y + 4, foot = Y + h;
    f('#1e1618', X, Y, w, h); x.fillStyle = '#2a1e20'; x.beginPath(); x.moveTo(60, foot); x.lineTo(262, top + 6); x.lineTo(378, top + 6); x.lineTo(590, foot); x.fill();
    x.fillStyle = '#3a2a2a'; x.beginPath(); x.moveTo(100, foot); x.lineTo(268, top + 10); x.lineTo(300, top + 10); x.lineTo(220, foot); x.fill();
    f('#ff7a2a', 276, top, 88, 6); f('#ffd070', 296, top + 1, 48, 3); f('#c8401e', 272, top + 6, 96, 2);
    for (const [sx, dir] of [[300, -1], [342, 1]]) { let px = sx; for (let y = top + 8; y < foot; y += FQ) { px += (dir * .9 + Math.sin(y / 7 + sx) * .6) * FQ; const ww = 3 + Math.round((y - top) / 30); f('#5a1a10', px - ww / 2 - 1, y, ww + 2, FQ); f('#e0501e', px - ww / 2, y, ww, FQ); f('#ffb050', px - 1, y, 2, FQ); } }
    x.fillStyle = 'rgba(255,110,40,.08)'; x.fillRect(X, Y, w, h); },
  ash: (K, b) => { const { f, FQ, TK, fg, rnd } = K, [X, Y, w, h] = band(K, b); f('#2e2424', X, Y, w, h); for (let i = 0; i < w * h / 30; i++) { const a = X + rnd() * w, y = Y + rnd() * h; f('#1e1618', a, y, 3, 1); f('#3a2e2c', a, y - 1, 2, 1); }
    if (TK > 1) for (let i = 0; i < w * h / 10; i++) { const v = fg(); f(v < .6 ? '#1a1214' : '#4a3a36', X + fg() * w, Y + fg() * h, FQ * (1 + (v * 3 | 0)), FQ); } },
  flags: (K, b) => { const [X, Y, w, h] = band(K, b); setts(K, X, Y, w, h, b.col || '#56484a'); K.f('rgba(6,8,14,.3)', X, Y, w, 2); },
  rampart: (K, b) => { const { f, put } = K, [X, Y, w, h] = band(K, b), st = '#5e4844', top = Y + 6;
    rubble(K, X, top, w, h - 6, st); f('#2a1e1e', X, Y, w, 6); f('#4a3a38', X, Y + 2, w, 4); for (let q = X; q < X + w; q += 8) { f('#1e1416', q - 1, Y - 4, 6, 7); f('#7a5e58', q, Y - 3, 4, 5); f('#8e706a', q, Y - 3, 4, 1); }
    f('rgba(6,4,8,.5)', X, Y + h, w, 3);
    for (const g of b.gates || []) put(Y + h, () => { const gx = g - 14; f('#1e1416', gx - 6, Y - 14, 40, h + 14); f('#6a524c', gx - 5, Y - 13, 38, h + 12); for (let q = gx - 4; q < gx + 32; q += 6) { f('#1e1416', q, Y - 18, 4, 5); f('#7a5e58', q + 1, Y - 17, 2, 4); }
      f('#0e0a0c', gx + 4, Y - 2, 20, h + 2); f('#0e0a0c', gx + 6, Y - 6, 16, 4); for (let q = gx + 5; q < gx + 24; q += 3) f('#4a4448', q, Y - 4, 1, h - 2); f('#4a4448', gx + 4, Y + 2, 20, 1); f('#4a4448', gx + 4, Y + 6, 20, 1);
      f('#8a2a24', gx - 3, Y - 10, 6, 12); f('#8a2a24', gx + 25, Y - 10, 6, 12); f('#d8a840', gx - 1, Y - 6, 2, 2); f('#d8a840', gx + 27, Y - 6, 2, 2); });
    for (const t of b.towers || []) put(Y + h + 1, () => { f('#1e1416', t - 1, Y - 18, 22, h + 18); f('#6a524c', t, Y - 17, 20, h + 16); f('#56403c', t + 14, Y - 17, 6, h + 16); for (let q = t; q < t + 20; q += 5) { f('#1e1416', q - 1, Y - 22, 5, 5); f('#7a5e58', q, Y - 21, 3, 4); } f('#ffa840', t + 9, Y - 8, 2, 4); K.META.windows.push([t + 9, Y - 8, '#ffa840', 2, 4]); }); },
  lava: (K, b) => { const { f, FQ, TK } = K, [X, Y, w, h] = band(K, b); f('#2a1e1e', X, Y - 2, w, h + 4); f('#5e4844', X, Y - 2, w, 1); f('#5e4844', X, Y + h + 1, w, 1);
    for (let q = X; q < X + w; q += FQ) { const cr = Math.sin(q / 7) * .5 + Math.sin(q / 3.1) * .5; f('#c8401e', q, Y, FQ, h); f('#ff8a2a', q, Y + 1 + (TK > 1 ? K.sn(cr) : 0), FQ, h - 3); if (Math.sin(q / 5.3 + Y) > .7) f('#ffd070', q, Y + Math.round(h / 2), FQ, 1); const cq = Math.floor(q / 3), cy = A.townPx.hash2(cq, Y); if (cy > .86) f('#5a1a10', q, Y + 1 + Math.floor(cy * 40) % Math.max(1, h - 5), FQ, 2 + (A.townPx.hash2(Y, cq) > .5 ? 1 : 0)); }
    for (let q = X + 20; q < X + w; q += 60) K.META.lava.push([q, Y + h / 2]); K.x.fillStyle = 'rgba(255,120,40,.10)'; K.x.fillRect(X, Y - 10, w, h + 20); },
  bridge: (K, s) => { const { f } = K, X = s.x, w = s.w || 16; f('#1e1416', X - 2, s.y0 - 2, w + 4, s.y1 - s.y0 + 4); f('#6a5450', X, s.y0, w, s.y1 - s.y0); for (let y = s.y0; y < s.y1; y += 3) f('#56403c', X, y, w, 1);
    for (const sx of [X - 2, X + w]) { f('#7a605a', sx, s.y0 - 3, 2, s.y1 - s.y0 + 6); f('#8e706a', sx, s.y0 - 3, 2, 1); } }
});
/* the drill yard: raked sand, straw dummies on posts, a weapon rack */
const dummyArt = () => spr('efdummy', 9, 16, s => { const wd = s.mat('#6a4428'), st = s.mat('#c8a048'), sk = s.mat('#a8804a'); s.rect(4, 6, 1, 10, wd); s.rect(0, 7, 9, 1, wd); s.ell(4.5, 9, 2.6, 3, st); s.ell(4.5, 3, 2, 2, sk); s.grain(st, 2, .2); });
const brazierArt = () => spr('efbraz', 8, 10, s => { const ir = s.mat('#3a3436'), fire = s.mat(fixed('#ff9a3a')), hot = s.mat(fixed('#ffd070')); s.rect(3, 5, 2, 5, ir); s.rect(1, 9, 6, 1, ir); s.ell(4, 4, 3.6, 1.8, ir); s.ell(4, 2.6, 2.4, 2, fire); s.set(4, 2, hot, 4); });
Object.assign(A.TOWN_ART.props, {
  sand: (K, p) => { const { f, FQ } = K; f('#2a1e1a', p.x - 1, p.y - 1, p.w + 2, p.h + 2); f('#7a6450', p.x, p.y, p.w, p.h); for (let y = p.y + 2; y < p.y + p.h; y += 3) f('#6a5444', p.x + 1, y, p.w - 2, FQ * 2); },
  dummies: (K, p) => { for (const [x, y] of p.at) K.put(y, () => { const c = dummyArt(); K.shadow(x + 4.5, y - 1, 4, 1.5); K.blit(c, x, y - LH(c)); }); },
  braziers: (K, p) => { for (const [x, y] of p.at) { K.META.lamps.push([x + 4, y - 8, '#ff9a3a']); K.put(y, () => K.blit(brazierArt(), x, y - 10)); } }
});

/* ---- the plan ---- */
A.TOWN_PLANS.emberfall = {
  bands: [{ k: 'ash', y0: 0 }, { k: 'volcano', y0: 0, y1: 90 }, { k: 'rampart', y0: 92, y1: 112, towers: [20, 200, 420, 600] },
    { k: 'flags', y0: 130, y1: 147 }, { k: 'lava', y0: 198, y1: 208 }, { k: 'flags', y0: 214, y1: 231 }, { k: 'flags', y0: 284, y1: 301 },
    { k: 'flags', x0: 152, y0: 147, x1: 169, y1: 284 }, { k: 'flags', x0: 472, y0: 147, x1: 489, y1: 284 },
    { k: 'rampart', y0: 306, y1: 324, towers: [60, 560], gates: [320] }, { k: 'lava', y0: 330, y1: 344 }],
  stairs: [{ k: 'bridge', x: 152, y0: 196, y1: 210, w: 17 }, { k: 'bridge', x: 472, y0: 196, y1: 210, w: 17 }, { k: 'bridge', x: 312, y0: 196, y1: 210, w: 16 }, { k: 'bridge', x: 312, y0: 326, y1: 348, w: 16 }],
  rows: [{ t: 'block', base: 190, x0: 2, x1: 638, w: [28, 40], space: [2, 4], gaps: [[0, 32], [34, 78], [148, 172], [196, 238], [294, 336], [420, 450], [468, 492], [554, 598]] },
    { t: 'block', base: 280, x0: 2, x1: 638, w: [28, 40], space: [2, 4], gaps: [[34, 78], [148, 172], [176, 416], [468, 600], [606, 640]], o: { tall: true } }],
  plots: [{ t: 'tower', x: 2, base: 190, w: 26 }, { t: 'tower', x: 612, base: 280, w: 24 }, { t: 'forgehall', x: 496, base: 280, w: 56 }, { t: 'armoury', x: 330, base: 280, w: 40 }],
  props: [{ t: 'sand', x: 178, y: 236, w: 140, h: 44 }, { t: 'dummies', at: [[190, 262], [214, 262], [238, 262], [262, 262], [286, 262]] }, { t: 'braziers', at: [[140, 128], [490, 128], [140, 212], [490, 212], [300, 302], [344, 302]] },
    { t: 'banner', x: 92, y: 128, col: '#8a2a24' }, { t: 'banner', x: 548, y: 128, col: '#2a3a6a' }, { t: 'barrels', x: 440, y: 212, n: 2 }, { t: 'crates', x: 92, y: 212, n: 2 }],
  landmark: { kind: 'citadel', x: 256, base: 128 },
  sites: { ember_forge: [40, 158], cistern: [300, 158], ember_kiln: [560, 158], ember_armoury: [40, 248], ember_baths: [380, 248], ember_ward: [560, 248] }, spare: [[200, 248]],
  house: { x: 200, base: 190, w: 32, look: { style: 'block', w: 32, v: 4 } },
  bell: { x: 428, y: 162, w: 16, h: 24 },
  lamps: [[60, 148], [580, 148], [60, 302], [580, 302]],
  traps: [[30, 356], [300, 356], [600, 356]],
  folk: { at: [[200, 252], [222, 252], [244, 252], [266, 252], [200, 244], [244, 244], [300, 144], [420, 226], [520, 296]], n: [4, 9] },
  walk: [[[4, 138], [636, 138]], [[4, 222], [636, 222]], [[4, 292], [636, 292]], [[160, 138], [160, 292]], [[480, 138], [480, 292]], [[320, 222], [320, 292]], [[4, 138], [160, 138], [160, 222], [480, 222], [480, 292], [636, 292]]],
  life: { hens: false, cats: [], dogs: [[180, 316, 278, '#3a3436'], [180, 316, 270, '#4a3a30']], crabs: [], gulls: 0, ravens: 2, goats: [] },
  style: { lava: true },
  clear: [[0, 130, W, 17], [0, 214, W, 17], [0, 284, W, 17], [152, 147, 17, 137], [472, 147, 17, 137], [312, 231, 16, 53], [428, 162, 16, 24], [0, 196, W, 14]]
};
})();
