/* Idlewick pixel art: weapons on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"); see
   js/pixel_items_big.js. Every sword, dagger, warhammer, bow and staff, the fine and tempered bridges, the infused tiers,
   the horn bows and the named weapons, each the subject of its 16 x 16 sprite (js/pixel_items_weapons.js) at the detail
   64 px allows, in the bosses' look: light from the top left, five-step ramps, every part (blade, guard, grip, pommel,
   limb, haft, head) drawn and outlined on its own layer in its material's darkest colour, loose details (runes, stars,
   sparkle, embers) last without an outline.
   Blades, grips, guards, limbs and hafts are swept along a centre line (`tube`): each pixel takes its light from where it
   sits across the part, so a blade has a lit bevel, a shaded bevel and its edges, and a grip or a haft is a lit cylinder.
   Swords and daggers lie on the diagonal (hilt lower left, point upper right), warhammers stand upright, shortbows stand
   with the string on the left, longbows lie on the diagonal, staves rise from the lower left to their head. Metal tiers
   differ by their own colour and by a detail that grows with the tier (guard shape, grip wrap, pommel, fuller, runes,
   stars, gems), woods by colour and by how each holds its stone or bends its limb. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, mix } = A;
const W = 64, SQ = Math.SQRT1_2;
const rp = c => ramp(c), metal = (c, o) => ramp(c, Object.assign({ gl: .74 }, o));

/* each layer drawn and outlined on its own, later ones on top; { f, outline: false } for loose details */
function layers(...ls) {
  const out = new Array(W * W).fill(null);
  for (const l of ls.flat(3)) { if (!l) continue; const f = l.f || l, t = Spr(W, W); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(W, W); s.render = () => out.slice(); return s;
}
const loose = f => ({ f, outline: false });
const hsh = (a, b, c = 0) => (((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0);
const glint = (c, k = .55) => mix(c, '#ffffff', k), shade = (c, k = .4) => mix(c, '#1a1838', k);
/* a point in a diagonal frame from O: u up and to the right along the weapon, v across it toward the lower right */
const at = (O, u, v = 0) => [O[0] + (u + v) * SQ, O[1] + (v - u) * SQ];
const R = p => [Math.round(p[0]), Math.round(p[1])];

/* ---------- materials ---------- */
const MCOL = { bronze: '#c58a5a', iron: '#8e98a4', steel: '#c4d0dc', mithril: '#6c7fe0', adamant: '#4fbf7a', rune: '#46c8d8', astral: '#d8c8ff', voidsteel: '#5a3f8a', starmetal: '#f2e6b0' };
const M = {}; for (const t in MCOL) M[t] = metal(MCOL[t]);
M.iron = metal(MCOL.iron, { gl: .5, hi: .2 });
const GOLD = metal('#e6b84a'), BRASS = metal('#c8a040'), DARK = metal('#6a6e80'), BRONZE_D = metal('#9a6438'), ADM_D = metal('#2f7a4a'), VOID_D = metal('#2a1a3a');
const LEATHER = rp('#8a5a36'), LEATHER_D = rp('#5a3a28'), WRAP = rp('#3a2a3a'), CLOTH_V = rp('#6a4aa8'), CORD = rp('#e8dcc0'), BLUE = rp('#4a6ad0'), BLUE_D = rp('#34489a');
const RUNE_G = rp('#24384a'), RUNE_W = rp('#3a8a9a'), VOID_P = rp('#5a3f8a'), WHITE_C = rp('#f4f0ff'), HORN = rp('#ece0c4'), HAFT = rp('#8a6038');
const WOODS = { normal: '#a07a4f', oak: '#b58a52', willow: '#9db86a', maple: '#c9703f', yew: '#5f9a5a', magic: '#8f7fe0', elder: '#c9e0a8' };
const ORB = { normal: '#8fc0ff', oak: '#7fe0b0', willow: '#f0d060', maple: '#ff8a5a', yew: '#c07aff', magic: '#e2d4ff', elder: '#9fffe8' };
const VOID_G = '#7affd8', STAR_G = '#8ac8ff', STRING = '#efe4c8', TEMPER = ['#e8c060', '#d89048', '#a8582c', '#7a4aa8', '#4a72d0'];

/* ---------- the sweep: a part along a centre line ---------- */
/* o.P(t) the centre at t (0..1); o.w(t) half-width, or o.lo(t) on the lit side and o.hi(t) on the shaded side; o.tone(t,
   a, off, u) the light step (a 0 at the lit edge .. 1 at the shaded edge, off the offset across, u the length along), or
   [ramp, step] to paint another material, or null to leave the pixel empty. The lit side faces the top left. */
const cyl = a => a < .2 ? 4 : a < .46 ? 3 : a < .8 ? 2 : 1;
function tube(s, r, o) {
  const N = o.n || 180, S = []; let len = 0, prev = null;
  for (let i = 0; i <= N; i++) { const t = i / N, p = o.P(t), a = o.P(Math.max(0, t - .002)), b = o.P(Math.min(1, t + .002));
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; let nx = -ty, ny = tx;
    if (nx + ny < -1e-6 || (Math.abs(nx + ny) <= 1e-6 && ny < 0)) { nx = -nx; ny = -ny; }
    if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
    const w = o.w ? o.w(t) : 1; S.push({ t, x: p[0], y: p[1], tx, ty, nx, ny, lo: o.lo ? o.lo(t) : w, hi: o.hi ? o.hi(t) : w, u: len }); }
  const sp = len / N, mw = Math.max(...S.map(q => Math.max(q.lo, q.hi))) + 2;
  const x0 = Math.max(0, Math.floor(Math.min(...S.map(q => q.x)) - mw)), x1 = Math.min(W - 1, Math.ceil(Math.max(...S.map(q => q.x)) + mw));
  const y0 = Math.max(0, Math.floor(Math.min(...S.map(q => q.y)) - mw)), y1 = Math.min(W - 1, Math.ceil(Math.max(...S.map(q => q.y)) + mw));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const qx = x + .5, qy = y + .5; let bi = 0, bd = 1e9;
    for (let i = 0; i <= N; i++) { const dx = qx - S[i].x, dy = qy - S[i].y, d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = i; } }
    const q = S[bi], dx = qx - q.x, dy = qy - q.y, e = dx * q.tx + dy * q.ty, off = dx * q.nx + dy * q.ny;
    if (Math.abs(e) > sp * .75 + .12 || off < -q.lo || off > q.hi || q.lo + q.hi < .3) continue;
    const a = (off + q.lo) / (q.lo + q.hi), res = o.tone ? o.tone(q.t, a, off, q.u) : cyl(a);
    if (res == null) continue; if (Array.isArray(res)) s.tone(x, y, res[0], res[1]); else s.tone(x, y, r, res);
  }
  return s;
}
/* a straight sweep from p to q */
const seg = (s, r, p, q, w, tone) => tube(s, r, { n: 80, P: t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], w: typeof w === 'function' ? w : () => w, tone });
/* wood: a lit cylinder with a dash of grain here and there */
const woodTone = (seed = 1) => (t, a, off, u) => { let lv = cyl(a); const k = hsh(Math.floor(u / 3.4), Math.round(off * 1.4 + 9), seed) % 7;
  if (k === 0) lv = Math.max(1, lv - 1); else if (k === 1 && lv < 3) lv++; return lv; };
/* a gem: a lit stone with a white catch-light */
const gem = (s, x, y, rad, col) => { s.ell(x, y, rad, rad, ramp(col, { gl: .9 })); s.fix(Math.round(x - rad * .45), Math.round(y - rad * .45), '#ffffff'); };
const star = (s, x, y, c, n = 2) => { x = Math.round(x); y = Math.round(y); s.fix(x, y, '#ffffff'); for (let k = 1; k <= n; k++) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.fix(x + i * k, y + j * k, k === n ? shade(c, .15) : c); };
const sparkle = (s, x, y, c) => { x = Math.round(x); y = Math.round(y); s.fix(x, y, c); s.fix(x - 1, y, shade(c, .2)); s.fix(x + 1, y, shade(c, .2)); };
const px = (s, pts, c) => { for (const [x, y] of pts) s.fix(Math.round(x), Math.round(y), c); };
const zig = (s, pts, c1, c2) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
  for (let k = 0; k <= n; k++) s.fix(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), k % 3 || !c2 ? c1 : c2); } };
/* small runes cut into a blade: a few strokes round a point */
const GLYPHS = [[[0, -1], [0, 0], [0, 1], [1, -1], [1, 0]], [[-1, -1], [0, 0], [1, 1], [-1, 1], [1, -1]], [[0, -1], [0, 0], [0, 1], [-1, 0], [1, 1]], [[-1, 0], [0, -1], [1, 0], [0, 1]], [[0, -1], [0, 1], [-1, 0], [1, -1], [1, 1]]];
const glyph = (s, x, y, k, c) => { for (const [i, j] of GLYPHS[k % GLYPHS.length]) s.fix(Math.round(x) + i, Math.round(y) + j, c); };
/* a pointed leaf with its vein, leaning by dir */
const leafAt = (s, x, y, c, dir = 1) => { const l = rp(c); tube(s, l, { n: 40, P: t => [x + (t - .5) * 7 * dir, y - (t - .5) * 3.4], w: t => 2 * Math.sin(Math.PI * t) + .25, tone: (t, a) => Math.abs(a - .5) < .14 && t > .15 && t < .85 ? 1 : cyl(a) }); };

/* ================= blades ================= */
/* a blade on the diagonal from the guard G: L long, W half-wide; shape leaf (a swell), taper, broad (a short point);
   fuller (a groove down the middle, groove its own material), curve(u) a sideways bend, lo/hi(u, prof) its own edges,
   edge(u) a material along both edges, tone(u, a, off) a light step of its own (null for the usual) */
function bladeL(G, o) { return s => { const L = o.L, Wd = o.W, tipL = o.tip ?? Wd * (o.shape === 'broad' ? 1.4 : 2.8);
  const prof = u => { let w = Wd; if (o.shape === 'leaf') w += Wd * .34 * Math.sin(Math.PI * Math.min(1, u / (L * .9))); if (o.shape === 'taper') w = Wd * (1 - .38 * u / L);
    return w * Math.pow(Math.min(1, Math.max(0, L - u) / tipL), .8); };
  tube(s, o.r, { n: 220, P: t => at(G, t * L, o.curve ? o.curve(t * L) : 0),
    lo: t => Math.max(.02, o.lo ? o.lo(t * L, prof) : prof(t * L)), hi: t => Math.max(.02, o.hi ? o.hi(t * L, prof) : prof(t * L)),
    tone: (t, a, off) => { const u = t * L;
      if (o.edge && (a < .2 || a > .8) && u > 2) { const e = o.edge(u); if (e) return [e, a < .2 ? 4 : 2]; }
      if (o.fuller && u > 4 && u < L * (o.fullerTo || .64)) { if (off > -.75 && off < .7) return o.groove ? [o.groove, 2] : 1; if (off >= .7 && off < 1.6) return 4; }
      if (o.tone) { const v = o.tone(u, a, off); if (v != null) return v; }
      if (a < .17) return 4; if (a > .83) return 1; if (u < 2.2) return 2; return off < 0 ? 3 : 2; } }); }; }

/* ================= hilts ================= */
const gripTone = gr => (t, a, off, u) => { const lv = cyl(a), w = gr.wrap;
  if (w === 'spiral' && ((u - off * 1.2 + 60) % 3.6) < 1.4) return [gr.wr || gr.r, Math.max(1, lv - (gr.wr ? 0 : 1))];
  if (w === 'bands' && (u % 3.4) < 1.15) return [gr.wr || gr.r, Math.max(1, lv - (gr.wr ? 0 : 1))];
  if (w === 'wire' && (u % 2.2) < .95) return [gr.wr, Math.min(4, lv + 1)];
  if (w === 'cross' && (((u - off * 1.2 + 60) % 4.4) < 1.2 || ((u + off * 1.2 + 60) % 4.4) < 1.2)) return [gr.wr, lv];
  return lv; };
/* a guard across the blade at G: half its length, kind bar | up | down | block | wing | ball | s, finials on its ends */
function guardL(G, g) { return s => { const k = g.kind || 'bar', r = g.r, h = (k === 'block' ? .72 : 1) * g.half;
  const bend = sg => k === 'up' ? 3.4 * sg * sg : k === 'down' ? -3.4 * sg * sg : k === 'wing' ? 5.4 * Math.pow(Math.abs(sg), 2.2) : k === 's' ? 3.2 * sg * Math.abs(sg) : 0;
  const th = sg => k === 'block' ? 2.9 : k === 'wing' ? 2.6 * (1 - Math.abs(sg)) + .8 : (g.th || 1.8);
  const end = sg => [G[0] + (sg * h + bend(sg)) * SQ, G[1] + (sg * h - bend(sg)) * SQ];
  tube(s, r, { P: t => end(2 * t - 1), w: t => th(2 * t - 1) });
  if (k === 'ball' || g.finials) for (const sg of [-1, 1]) { const p = end(sg); s.ell(p[0], p[1], 2.3, 2.3, r); }
  if (k !== 'block' && k !== 'wing') s.ell(G[0], G[1], 2.7, 2.7, r);
  if (k === 'block') for (const sg of [-.6, .6]) { const p = R([G[0] + sg * h * SQ, G[1] + sg * h * SQ]); s.tone(p[0], p[1], r, 4); } }; }
/* a pommel at the grip's end: ball | disk | gem | star | spike | ring | cap */
function pommelL(G, gl, p) { return s => { const r = p.r, Rr = p.rad || 3.4, c = at(G, -gl - Rr * .8);
  if (p.kind === 'disk') { tube(s, r, { P: t => [c[0] + (2 * t - 1) * (Rr + .8) * SQ, c[1] + (2 * t - 1) * (Rr + .8) * SQ], w: () => Rr * .62 }); return; }
  if (p.kind === 'cap') { tube(s, r, { P: t => at(G, -gl - t * Rr * 1.4), w: t => Rr * (1 - .5 * t * t) }); return; }
  if (p.kind === 'spike') tube(s, r, { P: t => at(G, -gl - Rr * .8 - t * Rr * 2.4), w: t => Rr * .72 * (1 - t) + .3 });
  s.ell(c[0], c[1], Rr, Rr, r);
  if (p.kind === 'ring') { const i = R(c); s.erase(i[0], i[1]); s.erase(i[0] - 1, i[1]); s.erase(i[0], i[1] + 1); s.erase(i[0] - 1, i[1] + 1); } }; }
/* the grip, the pommel, the guard and their stones: o { guard, grip { r, wrap, wr, len, w }, pommel } */
function hiltL(G, o) { const g = o.guard, gr = o.grip, p = o.pommel, gl = gr.len, Rr = p.rad || 3.4, c = at(G, -gl - Rr * .8);
  return [s => tube(s, gr.r, { P: t => at(G, -gl + t * (gl + .5)), w: () => gr.w || 2.3, tone: gripTone(gr) }),
    pommelL(G, gl, p), guardL(G, g),
    loose(s => { if (g.gem) gem(s, G[0], G[1], g.gemR || 1.6, g.gem);
      if (p.kind === 'gem') gem(s, c[0], c[1], 1.6, p.gem);
      if (p.kind === 'star') star(s, c[0], c[1], p.gem, 2);
      if (g.rivets) for (const sg of [-.55, .55]) { const q = R([G[0] + sg * g.half * .72 * SQ, G[1] + sg * g.half * .72 * SQ]); s.fix(q[0], q[1], glint(MCOL.iron, .4)); s.fix(q[0] + 1, q[1] + 1, shade(MCOL.iron, .5)); } })]; }

/* swords and daggers: the blade, the hilt, then loose details (runes, stars, marks), then anything of its own */
const SWORD_G = [22.8, 42.2], DAGGER_G = [26.4, 39.4], LONG_G = [21.4, 43.6];
function bladed(o, extra) { const G = o.G, b = o.blade;
  return layers(bladeL(G, b), hiltL(G, o), loose(s => {
    if (b.runes) (b.runeAt || [b.L * .22, b.L * .38, b.L * .54]).forEach((u, k) => { const p = at(G, u, .2); glyph(s, p[0], p[1], k + (b.runeSeed || 0), b.runes); });
    if (b.stars) (b.starAt || [[b.L * .3, -.4], [b.L * .5, .6], [b.L * .7, -.2]]).forEach(([u, v], k) => { const p = at(G, u, v); k % 2 ? sparkle(s, p[0], p[1], b.stars) : star(s, p[0], p[1], b.stars, 1); });
  }), extra || []); }

/* the nine tiers: a sword and a dagger each */
const SWORD = {
  bronze: { blade: { W: 3.4, shape: 'leaf' }, guard: { r: BRONZE_D, half: 8 }, grip: { r: LEATHER, wrap: 'bands', wr: LEATHER_D }, pommel: { r: BRONZE_D } },
  iron: { blade: { W: 3.3 }, guard: { r: DARK, half: 9, kind: 'block', rivets: true }, grip: { r: LEATHER_D, wrap: 'bands' }, pommel: { r: DARK, kind: 'disk' } },
  steel: { blade: { W: 3.4, fuller: true }, guard: { r: BRASS, half: 9, kind: 'up' }, grip: { r: LEATHER, wrap: 'spiral', wr: LEATHER_D }, pommel: { r: BRASS } },
  mithril: { blade: { W: 3.4, fuller: true, fullerTo: .78 }, guard: { r: GOLD, half: 9.5, kind: 'down', gem: '#5a9aff' }, grip: { r: BLUE, wrap: 'spiral', wr: BLUE_D }, pommel: { r: GOLD, kind: 'gem', gem: '#5a9aff' } },
  adamant: { blade: { W: 4.5, shape: 'broad' }, guard: { r: ADM_D, half: 9, kind: 'block', gem: '#9affc8', gemR: 2 }, grip: { r: WRAP, wrap: 'bands' }, pommel: { r: ADM_D, kind: 'spike' } },
  rune: { blade: { W: 3.4, fuller: true, groove: rp('#2a5a68'), runes: '#d8ffff' }, guard: { r: DARK, half: 10, kind: 'wing', gem: '#9ff6ff', gemR: 2 }, grip: { r: RUNE_G, wrap: 'spiral', wr: RUNE_W }, pommel: { r: DARK, kind: 'gem', gem: '#9ff6ff' } },
  astral: { blade: { W: 3.4, fuller: true, groove: rp('#9a88d8'), stars: '#ffffff' }, guard: { r: GOLD, half: 10.5, kind: 'wing', gem: '#ff8ad0', gemR: 2 }, grip: { r: CLOTH_V, wrap: 'wire', wr: GOLD }, pommel: { r: GOLD, kind: 'star', gem: '#c8a8ff' } },
  voidsteel: { blade: { W: 4.5, shape: 'broad', runes: VOID_G, runeSeed: 2, hi: (u, p) => p(u) - (u > 6 && u < 36 && (u % 5) < 1.7 ? 1.3 : 0) }, guard: { r: VOID_D, half: 10.5, kind: 'wing', gem: VOID_G, gemR: 2 }, grip: { r: VOID_D, wrap: 'spiral', wr: VOID_P }, pommel: { r: VOID_D, kind: 'spike' } },
  starmetal: { blade: { W: 3.6, fuller: true, groove: rp('#c8b070'), stars: '#ffffff', starAt: [[12, .2], [20, -2], [27, .2], [34, 1.6]] }, guard: { r: GOLD, half: 10.5, kind: 'up', gem: STAR_G, gemR: 2, finials: true }, grip: { r: WHITE_C, wrap: 'wire', wr: GOLD }, pommel: { r: GOLD, kind: 'star', gem: STAR_G } }
};
const serr = (n, a, b) => (u, p) => p(u) - (u > a && u < b && (u % n) < n * .38 ? 1.2 : 0);
const DAGGER = {
  bronze: { blade: { W: 3, shape: 'leaf' }, guard: { r: BRONZE_D, half: 5 }, grip: { r: LEATHER }, pommel: { r: BRONZE_D } },
  iron: { blade: { W: 2.9 }, guard: { r: DARK, half: 6, kind: 'block' }, grip: { r: LEATHER_D, wrap: 'bands' }, pommel: { r: DARK, kind: 'disk' } },
  steel: { blade: { W: 3.3, shape: 'taper' }, guard: { r: BRASS, half: 6, kind: 'up' }, grip: { r: LEATHER, wrap: 'spiral', wr: LEATHER_D }, pommel: { r: BRASS } },
  mithril: { blade: { W: 2.9, shape: 'taper', fuller: true }, guard: { r: GOLD, half: 6.5, kind: 'down', gem: '#5a9aff' }, grip: { r: BLUE }, pommel: { r: GOLD, kind: 'gem', gem: '#5a9aff' } },
  adamant: { blade: { W: 3.4, hi: serr(4, 4, 24) }, guard: { r: ADM_D, half: 5.5, kind: 'block', gem: '#9affc8' }, grip: { r: WRAP }, pommel: { r: ADM_D, kind: 'spike', rad: 2.8 } },
  rune: { blade: { W: 2.9, shape: 'taper', runes: '#d8ffff', runeAt: [9, 17] }, guard: { r: DARK, half: 6.5, kind: 'wing', gem: '#9ff6ff' }, grip: { r: RUNE_G, wrap: 'spiral', wr: RUNE_W }, pommel: { r: DARK, kind: 'gem', gem: '#9ff6ff' } },
  astral: { blade: { W: 2.8, curve: u => 1.8 * Math.sin(u / 30 * Math.PI * 2), stars: '#ffffff', starAt: [[10, 0], [19, 0]] }, guard: { r: GOLD, half: 7, kind: 'wing', gem: '#ff8ad0' }, grip: { r: CLOTH_V }, pommel: { r: GOLD, kind: 'star', gem: '#c8a8ff' } },
  voidsteel: { blade: { W: 3.4, hi: serr(4, 4, 24), runes: VOID_G, runeAt: [9, 17], runeSeed: 3 }, guard: { r: VOID_D, half: 7, kind: 'down', gem: VOID_G }, grip: { r: VOID_D }, pommel: { r: VOID_D, kind: 'spike', rad: 2.8 } },
  starmetal: { blade: { W: 2.9, shape: 'taper', fuller: true, groove: rp('#c8b070'), stars: '#ffffff', starAt: [[10, -.6], [19, .2]] }, guard: { r: GOLD, half: 7, kind: 'up', gem: STAR_G, finials: true }, grip: { r: WHITE_C, wrap: 'wire', wr: GOLD }, pommel: { r: GOLD, kind: 'star', gem: STAR_G } }
};
const swordSpec = (t, o = {}) => { const S = SWORD[t]; return { G: o.G || SWORD_G, blade: { r: M[t], L: 46, ...S.blade, ...(o.blade || {}) }, guard: { ...S.guard, ...(o.guard || {}) }, grip: { len: 13, ...S.grip, ...(o.grip || {}) }, pommel: { ...S.pommel, ...(o.pommel || {}) } }; };
const daggerSpec = (t, o = {}) => { const S = DAGGER[t]; return { G: o.G || DAGGER_G, blade: { r: M[t], L: 30, ...S.blade, ...(o.blade || {}) }, guard: { ...S.guard, half: S.guard.half + 1, ...(o.guard || {}) }, grip: { len: 11, w: 2.3, ...S.grip, ...(o.grip || {}) }, pommel: { rad: 3.2, ...S.pommel, ...(o.pommel || {}) } }; };

/* ================= warhammers ================= */
/* Upright, so a warhammer never reads as an axe or a pick (the axes lie on the diagonal). Redrawn 11 Dec 2026 (owner:
   "Redraw them so they read clearly as Warhammers: big hammer head, haft"): the head is a heavy block that takes the
   top half of the picture, its two striking faces flared taller than the waist between them, the left face's end lit
   where it catches the light and the right face's end in shadow, a dark seam where each face meets the waist; a thick
   haft under it with a broad collar, a wrapped grip and a butt cap. The tiers keep their own details (rounded bronze,
   banded iron, a top spike, a back beak, flanges, gems, runes, stars). */
function headBox(s, r, x0, y0, x1, y1, o = {}) {
  const fw = o.face ?? 7, waist = o.waist ?? 2;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const inL = x < x0 + fw, inR = x > x1 - fw, inFace = inL || inR; if (!inFace && (y < y0 + waist || y > y1 - waist)) continue;
    const fx0 = inL ? x0 : inR ? x1 - fw + 1 : x0 + fw, fx1 = inL ? x0 + fw - 1 : inR ? x1 : x1 - fw, fy0 = inFace ? y0 : y0 + waist, fy1 = inFace ? y1 : y1 - waist;
    if (o.round && inFace && ((x - fx0) + (y - fy0) < 2 || (fx1 - x) + (y - fy0) < 2 || (x - fx0) + (fy1 - y) < 2 || (fx1 - x) + (fy1 - y) < 2)) continue;
    /* a lit top, a mid band, a shaded lower third: the head reads as a solid block, not a flat sign */
    const v = (y - fy0) / Math.max(1, fy1 - fy0), body = o.flat ? 2 : v < .34 ? 3 : v < .7 ? 2 : 1;
    let t = y <= fy0 + 1 ? (x <= fx0 + 1 ? 4 : 3) : y >= fy1 ? 1 : x <= fx0 ? Math.max(body, 3) : x >= fx1 ? 1 : body;
    if (fw >= 6 && !o.flat && y > fy0 + 1 && y < fy1) {
      if (inL && x <= x0 + 1) t = 4;                       /* the left striking face, lit */
      else if (inR && x >= x1 - 1) t = 1;                  /* the right striking face, in shadow */
      else if (inL && x === fx1 && waist > 0) t = 1;       /* seams where the faces meet the waist */
      else if (inR && x === fx0 && waist > 0) t = 3;
    }
    s.tone(x, y, r, t); } }
function hammerArt(o, extra) { const r = o.r, [x0, y0, x1, y1] = o.box || [10, 8, 54, 30], cx = 32, wood = o.wood || HAFT, mid = Math.round((y0 + y1) / 2), fw = o.face ?? 9, wa = o.waist ?? 3, hw = o.hw || 3.1;
  return layers(
    s => { tube(s, wood, { P: t => [cx, y1 + t * (60 - y1)], w: () => hw, tone: woodTone(3) });
      if (o.wrap) tube(s, o.wrap, { P: t => [cx, 46 + t * 12], w: () => hw + .5, tone: (t, a, off, u) => (u % 3) < 1.1 ? Math.max(1, cyl(a) - 1) : cyl(a) }); },
    s => s.ell(cx, 60.5, 4.4, 2.6, o.cap || o.collar),
    o.spike ? s => tube(s, r, { P: t => [cx, y0 + 1 - t * Math.min(10, y0)], w: t => 4.6 * (1 - t) + .3 }) : null,
    o.beak ? s => tube(s, r, { P: t => [x1 - 1 + t * Math.min(11, 62 - x1), mid - 2 + t * t * 9], w: t => 5.2 * (1 - t) + .3 }) : null,
    s => { headBox(s, r, x0, y0, x1, y1, { ...o, face: fw, waist: wa });
      if (o.flange) for (const x of [x0, x1 - fw + 1]) for (let i = 0; i < fw; i++) { s.tone(x + i, y0 - 2, r, i < 2 ? 4 : 3); s.tone(x + i, y0 - 1, r, 3); s.tone(x + i, y1 + 1, r, 1); s.tone(x + i, y1 + 2, r, 1); }
      if (o.bands) { const b = rp(shade(o.bandCol || MCOL.iron, .25)); for (const x of [x0 + fw + 2, x1 - fw - 3]) for (let y = y0 + wa - 1; y <= y1 - wa + 1; y++) { s.tone(x, y, b, y === y0 + wa - 1 ? 3 : 2); s.tone(x + 1, y, b, 1); } }
      if (o.temper) for (let y = y0; y <= y1; y++) for (let x = x0; x < x0 + fw; x++) if (s.at(x, y)) s.tone(x, y, rp(TEMPER[Math.min(4, (x - x0) + Math.floor((y - y0) / 8))]), y === y0 ? 4 : y === y1 ? 1 : 3); },
    s => tube(s, o.collar, { P: t => [cx - 7 + t * 14, y1 + 2], w: () => 2.2 }),
    o.langet ? s => { for (const dx of [-4.2, 4.2]) tube(s, o.langet, { P: t => [cx + dx, y1 + 4 + t * 11], w: t => 1.1 - t * .3 }); } : null,
    loose(s => { if (o.gem) gem(s, cx, mid, 3, o.gem);
      if (o.rune) for (const [x, k] of [[x0 + Math.round(fw / 2), 0], [x1 - Math.round(fw / 2), 2]]) glyph(s, x, mid, k, o.rune);
      if (o.star) star(s, cx, mid, o.star, 4);
      if (o.rivets) for (const [x, y] of o.rivets) { s.fix(x, y, '#e8eef4'); s.fix(x + 1, y + 1, shade(MCOL.iron, .5)); } }),
    extra || []); }
const HAMMER = {
  bronze: { box: [12, 6, 52, 26], round: true, collar: BRONZE_D, waist: 4 },
  iron: { box: [10, 5, 54, 26], bands: true, collar: DARK, wrap: LEATHER_D, waist: 0, face: 8 },
  steel: { box: [10, 9, 54, 28], spike: true, collar: BRASS, wrap: LEATHER },
  mithril: { box: [9, 6, 49, 27], beak: true, collar: GOLD, wrap: BLUE, gem: '#5a9aff' },
  adamant: { box: [10, 8, 54, 27], flange: true, collar: ADM_D, wrap: WRAP, gem: '#9affc8', face: 11 },
  rune: { box: [9, 9, 49, 28], spike: true, beak: true, collar: DARK, wrap: RUNE_G, rune: '#d8ffff' },
  astral: { box: [10, 10, 54, 28], spike: true, flange: true, collar: GOLD, wrap: CLOTH_V, star: '#c8a8ff' },
  voidsteel: { box: [9, 9, 49, 28], spike: true, beak: true, collar: VOID_D, wrap: VOID_D, gem: VOID_G, waist: 5 },
  starmetal: { box: [8, 7, 56, 28], flange: true, collar: GOLD, wrap: WHITE_C, star: STAR_G, face: 12 }
};
const hammerOf = (t, o = {}, extra) => hammerArt({ r: M[t], ...HAMMER[t], ...o }, extra);

/* ================= bows ================= */
/* a limb along P(t), half-wide hw(t), its string between the tips, its grip in the middle; options paint parts of the
   limb in other materials: horn or metal tips, cord bindings, plates either side of the grip, runes, a gem, an arrow rest */
function bowArt(P, hw, o, extra) { const part = (t0, t1, r, add = .25, tone) => s => tube(s, r, { n: 60, P: t => P(t0 + (t1 - t0) * t), w: t => hw(t0 + (t1 - t0) * t) + add, tone });
  const p0 = P(.012), p1 = P(.988);
  return layers(
    loose(s => { const sc = o.stringCol || STRING, n = Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1]));
      for (let i = 0; i <= n; i++) { const t = i / n, x = p0[0] + (p1[0] - p0[0]) * t + (o.stringWave ? o.stringWave(t) : 0), y = p0[1] + (p1[1] - p0[1]) * t; const X = Math.round(x - .5), Y = Math.round(y); s.fix(X + 1, Y, shade(sc, .5)); s.fix(X, Y, o.stringKnots && i % 9 === 4 ? o.stringKnots : sc); } }),
    s => tube(s, o.wood, { n: 260, P, w: hw, tone: woodTone(o.seed || 5) }),
    o.horn ? [part(0, .13, HORN, .3), part(.87, 1, HORN, .3)] : null,
    o.tips ? [part(0, .08, o.tips, .45), part(.92, 1, o.tips, .45)] : null,
    o.bound ? [part(.2, .235, CORD, .5), part(.765, .8, CORD, .5)] : null,
    o.plates ? [part(.36, .41, o.plates, .55), part(.59, .64, o.plates, .55)] : null,
    part(.415, .585, o.grip, .85, o.gripWrap ? (t, a, off, u) => (u % 3.2) < 1.1 ? [o.gripWrap, cyl(a)] : cyl(a) : undefined),
    loose(s => { if (o.runes) for (const t of [.2, .3, .7, .8]) { const p = P(t); s.fix(Math.round(p[0]), Math.round(p[1]), o.runes); s.fix(Math.round(p[0]), Math.round(p[1]) + 1, shade(o.runes, .25)); }
      const g = P(.5); if (o.gem) gem(s, g[0] - hw(.5) - 2.2, g[1], 1.7, o.gem);
      if (o.rest) { s.fix(Math.round(g[0] - hw(.5) - 1.5), Math.round(g[1]) - 4, o.rest); s.fix(Math.round(g[0] - hw(.5) - 1.5), Math.round(g[1]) - 3, shade(o.rest, .3)); } }),
    extra || []); }
const ease = t => Math.max(0, 1 - t / .2) ** 2 + Math.max(0, 1 - (1 - t) / .2) ** 2;
/* a shortbow upright: the string down the left, the limb bowed out to the right; curl flicks the tips forward */
const upright = (o = {}) => { const y0 = o.y0 ?? 5, y1 = o.y1 ?? 59, sx = o.sx ?? 19, bend = o.bend ?? 21, rnd = o.round ?? .55, curl = o.curl || 0;
  return [t => [sx + Math.pow(Math.sin(Math.PI * t), rnd) * bend + curl * ease(t), y0 + (y1 - y0) * t],
    t => (o.tipW ?? 1) + ((o.midW ?? 2.3) - (o.tipW ?? 1)) * Math.pow(Math.sin(Math.PI * t), .8) + (o.fat ? Math.max(0, 1 - Math.abs(t - .5) / .2) : 0)]; };
/* a longbow on the diagonal, bowed toward the top left */
const diagonal = (o = {}) => { const a = o.a || [8, 57], b = o.b || [57, 8], bend = o.bend ?? 12, rnd = o.round ?? .7;
  return [t => { const k = Math.pow(Math.sin(Math.PI * t), rnd) * bend; return [a[0] + (b[0] - a[0]) * t - k * SQ, a[1] + (b[1] - a[1]) * t - k * SQ]; },
    t => (o.tipW ?? .9) + ((o.midW ?? 2.1) - (o.tipW ?? .9)) * Math.pow(Math.sin(Math.PI * t), .8) + (o.fat ? .9 * Math.max(0, 1 - Math.abs(t - .5) / .2) : 0)]; };
const BOW = {
  normal: { up: { bend: 21 }, grip: LEATHER, gripWrap: LEATHER_D },
  oak: { up: { bend: 21, fat: true, midW: 2.6 }, grip: LEATHER_D, plates: LEATHER },
  willow: { up: { bend: 23, round: .4 }, grip: rp('#6a8a4a'), bound: true },
  maple: { up: { bend: 19, curl: 7 }, grip: LEATHER_D, gripWrap: LEATHER },
  yew: { up: { bend: 17, fat: true, round: .4, midW: 2.6 }, grip: LEATHER, horn: true },
  magic: { up: { bend: 20, curl: 5 }, grip: CLOTH_V, runes: '#f0e0ff', gem: '#f0e0ff' },
  elder: { up: { bend: 20, curl: 8, fat: true }, grip: GOLD, tips: GOLD, gem: '#9fffe8', leaf: true }
};
function bowOf(wood, o = {}, extra) { const S = { ...BOW[wood], ...o }, [P, hw] = upright({ ...BOW[wood].up, ...(o.up || {}) });
  return bowArt(P, hw, { wood: o.woodR || rp(WOODS[wood]), ...S }, [S.leaf ? s => { leafAt(s, P(.3)[0] + 4, P(.3)[1], '#6aa84a'); leafAt(s, P(.7)[0] + 4, P(.7)[1] + 1, '#5a9a40'); } : null, extra || []]); }

/* ================= staves ================= */
/* a haft from the butt up the diagonal, L long; each wood holds its own stone (colour oc) in its own way */
const STAFF_B = [9, 57];
function haftL(r, o = {}) { const B = o.B || STAFF_B, Lh = o.L || 46, wob = o.wob || 0;
  return s => tube(s, r, { n: 200, P: t => at(B, t * Lh, wob * Math.sin(t * Math.PI * 3.2)), w: t => (o.w || 2.4) - .5 * t + (o.knob && t > .97 ? .8 : 0), tone: woodTone(o.seed || 7) }); }
const orb = (s, x, y, rad, c) => { s.ell(x, y, rad, rad, ramp(c, { gl: .9 })); s.fix(Math.round(x - rad * .45), Math.round(y - rad * .5), '#ffffff'); s.fix(Math.round(x - rad * .45) + 1, Math.round(y - rad * .5), glint(c, .7)); };
const halo = (s, x, y, rad, c, n = 8, ph = 0) => { for (let i = 0; i < n; i++) { const a = ph + i / n * Math.PI * 2; if (i % 2) s.fix(Math.round(x + Math.cos(a) * rad), Math.round(y + Math.sin(a) * rad), c); } };
/* an arc of wood round a centre C, radius rr, from angle a0 to a1 (radians, screen y down) */
/* a crook: the haft's top carried on into a curl turning right, radius rr, through `sweep` radians */
const crookC = (L, rr, B = STAFF_B) => { const H = at(B, L); return [H[0] + rr * SQ, H[1] + rr * SQ]; };
const crook = (s, r, L, rr, sweep, w, B = STAFF_B) => { const C = crookC(L, rr, B); return arc(s, r, C, rr, -.75 * Math.PI, -.75 * Math.PI + sweep, w); };
const arc = (s, r, C, rr, a0, a1, w, tone) => tube(s, r, { n: 160, P: t => { const a = a0 + (a1 - a0) * t; return [C[0] + Math.cos(a) * rr, C[1] + Math.sin(a) * rr]; }, w: typeof w === 'function' ? w : () => w, tone: tone || woodTone(9) });
const STAFF = {
  normal: (oc = ORB.normal) => { const w = rp(WOODS.normal), H = at(STAFF_B, 46), C = at(STAFF_B, 53);
    return [haftL(w, { knob: true }), s => { for (const v of [-1, 1]) tube(s, w, { P: t => at(STAFF_B, 44 + t * 9, v * (1.8 + t * t * 4.2)), w: t => 1.6 - t * .6, tone: woodTone(4) }); s.ell(H[0], H[1], 3.4, 3.4, w); },
      s => orb(s, C[0], C[1], 4.8, oc), loose(s => halo(s, C[0], C[1], 7.5, glint(oc, .4), 10))]; },
  oak: (oc = ORB.oak) => { const w = rp(WOODS.oak), C = at(STAFF_B, 49);
    return [haftL(w, { L: 44 }), s => { s.ell(C[0], C[1], 6.4, 6, w); seg(s, w, at(STAFF_B, 47, -4), [C[0] - 9, C[1] - 9], t => 1.3 - t * .5); },
      s => leafAt(s, C[0] - 10, C[1] - 10, '#6aa84a', -1), s => orb(s, C[0] + 1.5, C[1] - 2, 3.6, oc),
      loose(s => { for (const [i, j] of [[-3, 3], [-1, 4], [3, 3], [-4, 0]]) s.fix(Math.round(C[0] + i), Math.round(C[1] + j), shade(WOODS.oak, .35)); halo(s, C[0] + 1.5, C[1] - 2, 6, glint(oc, .4), 8, .4); })]; },
  willow: (oc = ORB.willow) => { const w = rp(WOODS.willow), C = at(STAFF_B, 54);
    return [haftL(w, { L: 45 }), s => arc(s, w, C, 7, Math.PI * .78, Math.PI * 2.45, t => 1.8 - t * .9),
      s => orb(s, C[0], C[1], 4.3, oc),
      s => { const l = rp('#7ac85a'), q = at(STAFF_B, 40, 3); for (const [x, y, n] of [[C[0] + 7, C[1] + 3, 7], [C[0] - 7, C[1] - 4, 5], [q[0], q[1], 6]]) tube(s, l, { n: 40, P: t => [x + Math.sin(t * 2) * 1.5, y + t * n], w: t => 1.3 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + .3 }); },
      loose(s => halo(s, C[0], C[1], 8.8, glint(oc, .3), 10, .3))]; },
  maple: (oc = ORB.maple) => { const w = rp(WOODS.maple), C = at(STAFF_B, 53, -1);
    return [haftL(w, { L: 45 }), s => arc(s, w, C, 7.2, Math.PI * .7, Math.PI * 1.95, t => 2.2 - t * 1.4),
      s => orb(s, C[0], C[1], 4.3, oc),
      s => { const l = rp('#d8482a'), p = at(STAFF_B, 38, 4); s.ell(p[0], p[1], 2.4, 2.4, l); for (const [i, j] of [[-2, -2], [2, -2], [3, 1], [-3, 1]]) s.ell(p[0] + i, p[1] + j, 1.5, 1.5, l); },
      loose(s => halo(s, C[0], C[1], 9, glint(oc, .3), 10, .6))]; },
  yew: (oc = ORB.yew) => { const w = rp(WOODS.yew), C = at(STAFF_B, 53);
    return [haftL(w, { L: 45 }), s => orb(s, C[0], C[1], 5, oc),
      s => { for (const [a0, a1] of [[.82, 1.55], [.3, -.42], [1.95, 1.35]]) arc(s, w, C, 6.6, Math.PI * a0, Math.PI * a1, t => 1.9 - t * 1.4); },
      loose(s => halo(s, C[0], C[1], 9, glint(oc, .35), 12))]; },
  magic: (oc = ORB.magic) => { const w = rp(WOODS.magic), C = at(STAFF_B, 55), c = ramp(oc, { gl: .9 });
    return [haftL(w, { L: 44 }), s => { for (const v of [-1, 1]) tube(s, w, { P: t => at(STAFF_B, 43 + t * 6, v * (1.4 + t * 3.4)), w: t => 1.6 - t * .7, tone: woodTone(6) }); },
      s => s.poly([[C[0], C[1] - 8], [C[0] + 5.5, C[1]], [C[0], C[1] + 6.5], [C[0] - 5.5, C[1]]], c),
      loose(s => { for (let y = Math.round(C[1] - 7); y < C[1] + 6; y++) s.fix(Math.round(C[0]), y, y < C[1] ? glint(oc, .5) : oc);
        px(s, [[C[0] - 2, C[1] - 4], [C[0] - 1, C[1] - 5], [C[0] - 3, C[1] - 2], [C[0] - 1, C[1] - 3]], '#ffffff'); px(s, [[C[0] + 2, C[1] + 2], [C[0] + 1, C[1] + 3], [C[0] + 3, C[1] + 1]], shade(oc, .3));
        star(s, C[0] + 7, C[1] - 7, '#fff6c8', 2); sparkle(s, C[0] - 8, C[1] - 3, '#e8dcff'); sparkle(s, C[0] + 7, C[1] + 5, '#e8dcff'); })]; },
  elder: (oc = ORB.elder) => { const w = rp(WOODS.elder), C = crookC(44, 7);
    return [haftL(w, { L: 44 }), s => crook(s, w, 44, 7, Math.PI * 1.55, t => 1.9 - t * .9),
      s => tube(s, GOLD, { n: 30, P: t => at(STAFF_B, 37 + t * 2.4), w: () => 3.2 }),
      s => orb(s, C[0], C[1], 4, oc), loose(s => halo(s, C[0], C[1], 8.5, glint(oc, .3), 10, .2))]; }
};
/* metal on a haft: bands round it at u, a ferrule at the butt */
const bandsL = (r, us) => s => { for (const u of us) tube(s, r, { n: 30, P: t => at(STAFF_B, u + t * 1.8), w: () => 3.4 - u / 46 * .5 }); };
const ferruleL = r => s => tube(s, r, { n: 40, P: t => at(STAFF_B, -2 + t * 6), w: t => 1.6 + t * 1.3 });
const staffOf = (wood, o = {}) => { const parts = STAFF[wood](o.orb);
  return layers(parts[0], o.fit ? [o.bands ? bandsL(o.fit, o.bands) : null, o.ferrule ? ferruleL(o.fit) : null] : [], parts.slice(1),
    loose(s => { if (o.temper) for (const u of o.bands) { const p = at(STAFF_B, u + .9, -2.6); s.fix(Math.round(p[0]), Math.round(p[1]), TEMPER[0]); s.fix(Math.round(p[0]) + 1, Math.round(p[1]) + 1, TEMPER[1]); const q = at(STAFF_B, u + .9, 2.4); s.fix(Math.round(q[0]), Math.round(q[1]), TEMPER[4]); } }), o.extra || []); };

/* ---------- the dispatch ---------- */
const ART = {};
for (const t of Object.keys(MCOL)) {
  ART[t + '_sword'] = () => bladed(swordSpec(t));
  ART[t + '_dagger'] = () => bladed(daggerSpec(t));
  ART[t + '_hammer'] = () => hammerOf(t);
}
for (const w of Object.keys(WOODS)) { ART['bow_' + w] = () => bowOf(w); ART['staff_' + w] = () => staffOf(w); }

/* the fine and tempered weapons (data3.js D.WEAPON_BRIDGES): the same metal, finer work. Tempered bronze shows the
   temper colours down its edges; fine work gilds the guard with a jewel in it, wire-wraps the grip and gilds the
   pommel; fine swords are longswords, with a longer, slimmer blade and a hand-and-a-half grip; bows get forged tip
   caps (and plates by the grip), staves bands and a ferrule in the metal they are named for */
const FINE = [[3, 'bronze', true], [5, 'bronze'], [15, 'iron'], [25, 'steel'], [35, 'mithril'], [45, 'adamant'], [55, 'rune']];
const FINE_WOOD = { 3: 'normal', 5: 'normal', 15: 'oak', 25: 'willow', 35: 'maple', 45: 'yew', 55: 'magic' };
const temperEdge = L => u => rp(TEMPER[Math.min(4, Math.floor(u / L * 5))]);
for (const [lv, t, tempered] of FINE) {
  const fit = M[t], wood = FINE_WOOD[lv];
  const fine = S => ({ guard: { kind: S.guard.kind === 'block' ? 'bar' : S.guard.kind, r: GOLD, gem: S.guard.gem || '#e84a4a', gemR: 1.9, finials: S.guard.kind !== 'wing' }, grip: { r: LEATHER_D, wrap: 'wire', wr: BRASS }, pommel: { r: GOLD, kind: S.pommel.kind === 'spike' || S.pommel.kind === 'disk' || !S.pommel.kind ? 'ring' : S.pommel.kind } });
  const longBlade = { L: 49, W: 2.9, shape: SWORD[t].blade.shape === 'leaf' ? 'leaf' : undefined, fuller: lv > 5, fullerTo: .7, groove: SWORD[t].blade.groove };
  ART['fine_sword_' + lv] = () => { const f = fine(SWORD[t]); return bladed(swordSpec(t, tempered ? { G: LONG_G, blade: { ...longBlade, edge: temperEdge(49) }, grip: { len: 16, wrap: 'bands', wr: BRONZE_D } } : { G: LONG_G, blade: longBlade, guard: f.guard, grip: { ...f.grip, len: 16 }, pommel: f.pommel })); };
  ART['fine_dagger_' + lv] = () => bladed(daggerSpec(t, tempered ? { blade: { edge: temperEdge(30) }, grip: { wrap: 'bands', wr: BRONZE_D } } : fine(DAGGER[t])));
  ART['fine_hammer_' + lv] = () => hammerOf(t, tempered ? { temper: true, wrap: LEATHER, round: false } : { langet: GOLD, wrap: LEATHER_D, collar: GOLD, cap: GOLD, gem: HAMMER[t].gem || '#e84a4a' });
  ART['fine_bow_' + lv] = () => bowOf(wood, tempered ? { tips: fit, horn: false } : { tips: fit, plates: fit, rest: glint(MCOL[t], .3), horn: false });
  ART['fine_staff_' + lv] = () => staffOf(wood, tempered ? { fit, bands: [30], temper: true } : { fit, bands: [24, 32], ferrule: true });
}
/* horn bows (js/material_uses.js): the wood's own bow with horn tips and bone-white grip work */
ART.hornbow_maple = () => bowOf('maple', { horn: true, grip: LEATHER, gripWrap: HORN });
ART.hornbow_yew = () => bowOf('yew', { horn: true, tips: HORN, plates: HORN, grip: LEATHER_D });
ART.hornbow_magic = () => bowOf('magic', { horn: true, gripWrap: HORN, gem: '#f4ecd6', runes: null });
/* the infused bow and staff (js/infused_gear.js): elder wood bound in the new metal, its own stone */
ART.voidsteel_bow = () => bowOf('elder', { grip: VOID_D, gripWrap: VOID_P, tips: metal('#5a3f8a'), plates: metal('#5a3f8a'), gem: VOID_G, leaf: false });
ART.starmetal_bow = () => bowOf('elder', { grip: GOLD, tips: metal('#f2e6b0'), plates: metal('#f2e6b0'), gem: STAR_G, leaf: false, runes: '#ffffff' });
ART.voidsteel_staff = () => staffOf('elder', { fit: metal('#5a3f8a'), bands: [22, 28], ferrule: true, orb: VOID_G });
ART.starmetal_staff = () => staffOf('elder', { fit: metal('#f2e6b0'), bands: [18, 24, 30], ferrule: true, orb: STAR_G, extra: loose(s => { star(s, 15, 41, '#ffffff', 1); sparkle(s, 24, 27, STAR_G); }) });

/* ================= the named weapons ================= */
const curveBack = (k, L) => u => -k * (u / L) ** 2;
Object.assign(ART, {
  /* ---------- swords ---------- */
  /* Captain Barnacle's cutlass: a curved, clipped blade, a brass guard and knuckle-bow, barnacles grown on */
  barnacle_cutlass: () => { const G = [21, 43], L = 40, sp = { G, blade: { r: metal('#6fc7d8'), L, W: 4, curve: curveBack(5, L), lo: (u, p) => p(u) * Math.min(1, (L - u) / 15), hi: u => 4 * Math.min(1, (L - u) / 3) }, guard: { r: BRASS, half: 7, kind: 'down' }, grip: { r: LEATHER_D, len: 12, wrap: 'bands' }, pommel: { r: BRASS, rad: 3 } };
    return bladed(sp, [s => tube(s, BRASS, { P: t => at(G, -14 * t, 6.4 - 3.6 * t + 3 * Math.sin(Math.PI * t)), w: () => 1.1 }),
      s => { const sh = rp('#e8e0c8'); for (const [u, v, r0] of [[14, -1.5, 2], [19, 1, 1.6], [24, -.5, 1.3], [9, 1.5, 1.4]]) { const p = at(G, u, v - 5 * (u / L) ** 2); s.ell(p[0], p[1], r0, r0, sh); } },
      loose(s => { for (const [u, v] of [[14, -1.5], [19, 1], [24, -.5], [9, 1.5]]) { const p = R(at(G, u, v - 5 * (u / L) ** 2)); s.fix(p[0], p[1], '#6a5a48'); } })]); },
  /* a coast-road bandit's sword: a venom groove down the blade, drops of venom, fangs for a guard */
  vipers_kiss: () => { const sp = swordSpec('steel', { blade: { r: metal('#5aa86a'), fuller: true, groove: rp('#8ab030'), fullerTo: .8 }, guard: { r: metal('#2f6a3a'), kind: 'down', half: 9 }, grip: { r: rp('#3a5a3a'), wrap: 'cross', wr: rp('#8ab030') }, pommel: { r: metal('#2f6a3a'), kind: 'gem', gem: '#c8e040' } });
    return bladed(sp, [s => { const f = rp('#f4f8ec'); for (const sg of [-1, 1]) { const p = [SWORD_G[0] + (sg * 9 - 3.4) * SQ, SWORD_G[1] + (sg * 9 + 3.4) * SQ]; seg(s, f, p, [p[0] - 2, p[1] + 3.5], t => 1.2 - t); } },
      loose(s => { const p = R(at(SWORD_G, 40, 1.4)); px(s, [[p[0], p[1] + 3], [p[0], p[1] + 4]], '#c8e040'); s.fix(p[0], p[1] + 5, '#8ab030'); px(s, [R(at(SWORD_G, 20, 3.8)), R(at(SWORD_G, 27, 3.8))], '#c8e040'); })]); },
  /* a slim, light sabre forged in a storm: a gilded disc guard, the wind curling off its edge */
  gale_sabre: () => { const sp = swordSpec('steel', { blade: { r: metal('#8fd0e0'), W: 2.5, L: 47, curve: u => -4.4 * Math.sin(u / 47 * Math.PI * .9), fuller: false }, guard: { r: GOLD, half: 4.5, kind: 'ball' }, grip: { r: rp('#4a3a5a'), wrap: 'spiral', wr: rp('#7a6a9a') }, pommel: { r: GOLD, kind: 'ring' } });
    return bladed(sp, [s => s.ell(SWORD_G[0], SWORD_G[1], 4.6, 4.6, GOLD), loose(s => { for (const [cx, cy, a0] of [[46, 30, 0], [33, 20, 1.4], [54, 21, 2.6]]) for (let i = 0; i < 7; i++) { const a = a0 + i * .7; s.fix(Math.round(cx + Math.cos(a) * (3 - i * .3)), Math.round(cy + Math.sin(a) * (3 - i * .3)), i < 4 ? '#f4feff' : '#bfe6f0'); } gem(s, SWORD_G[0], SWORD_G[1], 1.6, '#bff4ff'); })]); },
  /* the Green Knight's greataxe (the poem's "ax" with its broad bit): a long haft of living wood rising from the lower
     left, a broad bearded head of green steel hung on its upper left, the edge a long honed crescent, a short spike above
     the socket; a vine winds up the haft and leaves sprout where the wood still grows */
  greenwood_blade: () => { const O = [9, 58], m = metal('#5aa86a', { gl: .6 }), bark = rp('#6a4a30'), L = 63, uc = 50;
    const UV = (x, y) => { const a = x - O[0], b = y - O[1]; return [(a - b) / (2 * SQ), (a + b) / (2 * SQ)]; };
    /* the head in the haft's frame (u along it, v across, negative to the upper left): a narrow cheek at the socket, a
       short top horn, a long convex edge and a beard sweeping back down toward the hand */
    const HEAD = [[uc + 4, -2], [uc + 6, -9], [uc + 8.5, -17], [uc + 6, -21], [uc + 1, -23], [uc - 5, -23.5], [uc - 11, -22], [uc - 16, -19],
      [uc - 18.5, -15.5], [uc - 14, -13.5], [uc - 9, -10], [uc - 5, -5.5], [uc - 4, -2]];
    const inPoly = (u, v) => { let c = false; for (let i = 0, j = HEAD.length - 1; i < HEAD.length; j = i++) { const [ui, vi] = HEAD[i], [uj, vj] = HEAD[j]; if ((vi > v) !== (vj > v) && u < (uj - ui) * (v - vi) / (vj - vi) + ui) c = !c; } return c; };
    const inSock = (u, v) => Math.abs(v) <= 3.8 && u >= uc - 5 && u <= uc + 5, inPoll = (u, v) => v >= 2.5 && v <= 6.5 && u >= uc - 3 && u <= uc + 3;
    return layers(
      s => tube(s, bark, { P: t => at(O, t * L), w: () => 2.7, tone: woodTone(5) }),
      s => tube(s, rp('#4a3a24'), { P: t => at(O, 4 + t * 13), w: () => 3.1, tone: (t, a, off, u) => (u % 3) < 1.1 ? Math.max(1, cyl(a) - 1) : cyl(a) }),
      s => { for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const [u, v] = UV(x + .5, y + .5);
        if (inPoly(u, v)) { const toEdge = [1.5, 3.2].findIndex(k => !inPoly(u - k * .35, v - k));
          s.tone(x, y, m, toEdge === 0 ? 4 : toEdge === 1 ? 3 : !inPoly(u + 1.6, v) ? 3 : !inPoly(u - 1.6, v) || v > -5 ? 1 : (hsh(Math.floor(u / 3), Math.floor(v / 3)) % 7 === 0 ? 3 : 2)); }
        else if (inSock(u, v) || inPoll(u, v)) s.tone(x, y, m, v > 2 ? 1 : 2); } },
      s => tube(s, m, { n: 60, P: t => at(O, uc + 5 + t * 7), w: t => 2.2 * (1 - t) + .4 }),
      s => tube(s, rp('#4e8a3a'), { n: 140, P: t => at(O, 18 + t * 25, 3.1 * Math.sin(t * Math.PI * 4)), w: () => .8 }),
      s => { for (const [u, v, d] of [[23, 4.4, 1], [31, -4.4, -1], [39, 4.4, 1], [58.5, 3.4, 1]]) { const p = at(O, u, v); leafAt(s, p[0], p[1], '#7ac85a', d); } },
      loose(s => { for (const [u, v] of [[uc + 4, -18], [uc - 2, -21.5], [uc - 9, -20.5]]) s.fix(...R(at(O, u, v)), '#f4feff'); }));
  },
  /* a plain, dented arming sword from the barrow: nicks in the edges, moss, a plain cross and a disc pommel */
  soldiers_blade: () => { const sp = swordSpec('iron', { blade: { r: metal('#9aa4b0', { gl: .45, hi: .18 }), W: 3.4, lo: (u, p) => p(u) - (u > 30 && u < 33 ? 1.6 : 0), hi: (u, p) => p(u) - (u > 18 && u < 20 ? 1.3 : 0) }, guard: { r: metal('#8a8f98'), kind: 'bar', half: 8.5, rivets: false }, grip: { r: rp('#7a5a3a'), wrap: 'bands', wr: rp('#5a4030') }, pommel: { r: metal('#8a8f98'), kind: 'disk' } });
    return bladed(sp, loose(s => { for (const [u, v, c] of [[12, 1, '#5f8a3a'], [13, 2, '#8ab04a'], [13, 1, '#6a9a3a'], [24, -1, '#5f8a3a'], [25, -2, '#8ab04a'], [6, 0, '#4a7a2a'], [36, 1, '#5f8a3a']]) { const p = R(at(SWORD_G, u, v)); s.fix(p[0], p[1], c); } })); },
  /* a knight's longsword: bright steel with a long fuller, a gilt guard with a sapphire, a blue grip bound in gold */
  knights_longsword: () => bladed(swordSpec('steel', { G: LONG_G, blade: { r: metal('#c8d0e0', { gl: .8 }), L: 49, W: 3.1, fuller: true, fullerTo: .78 }, guard: { r: GOLD, half: 11.5, kind: 'down', gem: '#4f86e8', gemR: 2.1, finials: true }, grip: { r: rp('#2a3a7a'), wrap: 'wire', wr: GOLD, len: 15 }, pommel: { r: GOLD, kind: 'gem', gem: '#4f86e8', rad: 3.8 } })),
  /* ice that will not melt, ground to an edge: a jagged crystal blade with facets, frost on the guard */
  glacier_fang: () => { const ice = ramp('#a8d8f0', { gl: .9 }); const sp = swordSpec('steel', { blade: { r: ice, W: 3.8, fuller: false, hi: (u, p) => p(u) * ((u % 7) < 3.5 ? 1.3 : .9), lo: (u, p) => p(u) * ((u % 9) < 2 ? .75 : 1), tone: (u, a) => (Math.floor(u / 7) % 2 && a > .5 && a < .75 ? 1 : null) }, guard: { r: rp('#3a5a8a'), kind: 'up', half: 9 }, grip: { r: rp('#3a5a8a'), wrap: 'spiral', wr: rp('#dff4ff') }, pommel: { r: ice, kind: 'gem', gem: '#e8f8ff' } });
    return bladed(sp, loose(s => { for (let u = 6; u < 42; u += 2) { const p = R(at(SWORD_G, u, -1.8)); s.fix(p[0], p[1], '#f4fcff'); } for (const [x, y] of [[17, 37], [16, 39], [28, 51], [29, 53]]) s.fix(x, y, '#cfeeff'); })); },
  /* a broad green blade that drinks: a glowing edge and a long reaving hook on its back */
  emerald_reaver: () => { const m = ramp('#3ac87a', { gl: .8 }), sp = swordSpec('steel', { blade: { r: m, W: 4.6, shape: 'broad', fuller: false, edge: u => u > 3 ? ramp('#b8ffd8', { gl: .95 }) : null }, guard: { r: metal('#a8843a'), kind: 'down', half: 9 }, grip: { r: rp('#2a3a30'), wrap: 'bands', wr: rp('#1e2a22') }, pommel: { r: ramp('#3ac87a', { gl: .9 }), kind: 'gem', gem: '#7affb8' } });
    return bladed(sp, [s => tube(s, m, { P: t => at(SWORD_G, 33 + t * 7, -4 - t * 5 + t * t * 3), w: t => 2.2 * (1 - t) + .4 }), loose(s => { for (const [u, v] of [[16, 0], [24, -.5], [30, .5]]) { const p = R(at(SWORD_G, u, v)); s.fix(p[0], p[1], '#7affb8'); } })]); },
  /* forged in a storm: a lightning line down the blade, a cloud-white winged guard */
  skyforged_saber: () => { const cv = u => -3 * Math.sin(u / 46 * Math.PI * .85), sp = swordSpec('steel', { blade: { r: metal('#9ad8ff'), W: 3.2, curve: cv, fuller: false }, guard: { r: ramp('#f4f8ff', { lo: .18 }), kind: 'wing', half: 10 }, grip: { r: rp('#3a4a6a'), wrap: 'spiral', wr: rp('#6a7aaa') }, pommel: { r: ramp('#f4f8ff', { lo: .18 }), kind: 'gem', gem: '#fff6a0' } });
    return bladed(sp, loose(s => { let v = 0; for (let u = 4; u < 40; u++) { if (u % 5 === 0) v = v > 0 ? -1.2 : 1.2; const p = R(at(SWORD_G, u, v + cv(u))); s.fix(p[0], p[1], u % 5 === 0 ? '#ffffff' : '#fff6a0'); } star(s, 58, 11, '#fff6a0', 1); })); },
  /* forged from a falling star: a night blade full of stars, a gilt winged guard with a violet stone */
  starsunder: () => { const sp = swordSpec('steel', { blade: { r: ramp('#3a2c78', { gl: .55, hi: .3 }), W: 3.6, fuller: true, groove: rp('#251c50'), stars: '#d8ccff', starAt: [[8, -1.6], [14, 1.6], [20, -1.4], [27, 1.8], [33, -1.2], [39, .6]] }, guard: { r: metal('#f0c840'), kind: 'wing', half: 11, gem: '#9a7aff', gemR: 2.2 }, grip: { r: rp('#2a2440'), wrap: 'wire', wr: metal('#f0c840') }, pommel: { r: metal('#f0c840'), kind: 'star', gem: '#9a7aff' } });
    return bladed(sp, loose(s => { star(s, 51, 5, '#d8ccff', 2); sparkle(s, 58, 18, '#c8b0ff'); sparkle(s, 40, 8, '#8ad8ff'); })); },
  /* ---------- daggers ---------- */
  /* a curved fang that never stops being warm: a red vein down it, a drop of blood below the point */
  leechfang: () => { const sp = daggerSpec('steel', { blade: { r: ramp('#e8dcc8', { gl: .8 }), W: 3.2, shape: 'taper', curve: u => -7 * (u / 30) ** 2, tone: (u, a, off) => Math.abs(off - .2) < .55 && u > 2 && u < 25 ? [rp('#9a3a4a'), 2] : null }, guard: { r: rp('#5a3a2a'), half: 5, kind: 'bar' }, grip: { r: rp('#9a3a4a'), wrap: 'spiral', wr: rp('#5a2030') }, pommel: { r: rp('#5a3a2a'), rad: 2.8 } });
    return bladed(sp, [s => { const p = at(DAGGER_G, 22, 6); s.ell(p[0], p[1] + 3, 1.6, 2.2, rp('#c8483c')); }, loose(s => { const p = R(at(DAGGER_G, 22, 6)); s.fix(p[0] - 1, p[1] + 2, '#ff9a8a'); })]); },
  /* a rusty alley knife: no guard, a bolster, a notched wooden handle, rust on the blade */
  alley_knife: () => { const G = DAGGER_G, m = ramp('#8a7a6a', { gl: .38, hi: .16 }), w = rp('#4e3a2a');
    return layers(bladeL(G, { r: m, L: 29, W: 3.4, lo: (u, p) => p(u) * Math.min(1, (29 - u) / 12), hi: u => 3.4 * Math.min(1, (29 - u) / 2.4) }),
      s => tube(s, w, { P: t => at(G, -14 + t * 14.5), w: t => 2.7 + .4 * Math.sin(Math.PI * t), tone: woodTone(11) }), s => tube(s, metal('#6a6460'), { P: t => at(G, -.5 + t * 2.2), w: () => 3.4 }), s => { const p = at(G, -15); s.ell(p[0], p[1], 2.6, 2.6, metal('#6a6460')); },
      loose(s => { for (const [u, v, c] of [[8, 0, '#a8643a'], [9, 1, '#8a4a2a'], [10, 1, '#a8643a'], [15, -1, '#a8643a'], [16, -2, '#8a4a2a'], [21, 0, '#c07a4a'], [5, -1, '#8a4a2a'], [24, 1, '#8a4a2a']]) { const p = R(at(G, u, v)); s.fix(p[0], p[1], c); } for (const u of [-4, -7, -10, -13]) { const p = R(at(G, u, 2.4)); s.fix(p[0], p[1], '#d8c0a0'); s.fix(p[0] - 1, p[1] - 1, '#2a1a14'); } })); },
  /* a wolf's tooth the length of your hand, bound to a grip with a thong, a tuft of fur at the binding */
  quickfang: () => { const G = DAGGER_G, f = ramp('#e8dfc8', { gl: .8 });
    return layers(bladeL(G, { r: f, L: 30, W: 5.6, curve: u => -4.5 * (u / 30) ** 2, lo: u => 5.6 * Math.pow(Math.max(0, 30 - u) / 30, .9), hi: u => 4.4 * Math.pow(Math.max(0, 30 - u) / 30, .6), tone: (u, a) => u < 6 ? (a < .3 ? 3 : 2) : null }),
      s => tube(s, LEATHER, { P: t => at(G, -12 + t * 13), w: () => 2.5, tone: gripTone({ wrap: 'cross', wr: LEATHER_D }) }), s => { const p = at(G, -14); s.ell(p[0], p[1], 3.2, 3.2, rp('#e8dcc8')); },
      s => { const u = rp('#8e8f96'); for (const [i, j] of [[-4, -1], [-1, -4], [-5, 2], [2, -5], [-3, -4]]) s.ell(G[0] + i, G[1] + j, 2.4, 1.8, u); },
      s => tube(s, LEATHER_D, { n: 30, P: t => at(G, .2 + t * 3.2), w: () => 5.4, tone: (t, a, off, u) => u % 1.6 < .8 ? 3 : 1 }),
      loose(s => { for (const [u, v] of [[10, -1], [16, -.5]]) { const p = R(at(G, u, v)); s.fix(p[0], p[1], '#fffaf0'); } const p = R(at(G, 4, 3)); s.fix(p[0], p[1], '#b8a888'); })); },
  /* a black blade that catches light that isn't there: a violet glint down its edges, a silver guard */
  nightglint: () => bladed(daggerSpec('steel', { blade: { r: ramp('#2e2e50', { gl: .5, hi: .3 }), W: 3, shape: 'taper', edge: u => u > 6 ? ramp('#7a6ac8', { gl: .8 }) : null }, guard: { r: metal('#c8d0e0'), kind: 'up', half: 6 }, grip: { r: rp('#3a3050'), wrap: 'spiral', wr: rp('#26203a') }, pommel: { r: metal('#c8d0e0'), kind: 'gem', gem: '#9a7ae8' } }), loose(s => { const p = at(DAGGER_G, 16, -.4); star(s, p[0], p[1], '#c8b8ff', 2); const q = at(DAGGER_G, 31); star(s, q[0] + 2, q[1] - 2, '#ffffff', 1); })),
  /* frozen to the wight's hand: an icicle blade, frost on the guard and grip, icicles hanging off the guard */
  frostbite: () => { const i = ramp('#bfe0f4', { gl: .9 }); return bladed(daggerSpec('steel', { blade: { r: i, L: 32, W: 3.3, shape: 'taper', tip: 14 }, guard: { r: ramp('#8ec4ea', { gl: .85 }), kind: 'down', half: 6.5, finials: true }, grip: { r: rp('#4a6a8a'), wrap: 'spiral', wr: rp('#e8f8ff') }, pommel: { r: ramp('#8ec4ea'), kind: 'gem', gem: '#ffffff' } }),
    [s => { for (const [x, y, n] of [[DAGGER_G[0] - 5, DAGGER_G[1] - 2, 4], [DAGGER_G[0] + 1, DAGGER_G[1] + 3, 3]]) seg(s, i, [x, y], [x, y + n], t => 1 - t * .7); }, loose(s => { for (let u = 4; u < 26; u++) { const p = R(at(DAGGER_G, u, -1)); s.fix(p[0], p[1], '#ffffff'); } for (const [x, y] of [[46, 32], [44, 36], [20, 22]]) sparkle(s, x, y, '#dff4ff'); })]); },
  /* so thin you can read through it: a pale sliver of a blade, moths resting by it */
  whisperblade: () => bladed(daggerSpec('steel', { G: [26, 40], blade: { r: ramp('#c8c0d8', { gl: .85 }), L: 30, W: 1.8, tip: 10, edge: u => u > 3 ? ramp('#fbf8ff') : null }, guard: { r: rp('#5a4a6a'), half: 5, kind: 's' }, grip: { r: rp('#4a3a5a'), wrap: 'spiral', wr: rp('#6a5a7a') }, pommel: { r: ramp('#c8c0d8'), kind: 'ring', rad: 2.6 } }),
    [s => { const a = ramp('#d4c8e8', { gl: .85 }); for (const [x, y] of [[20, 26], [44, 42]]) { s.ell(x - 2.5, y, 2.6, 2, a); s.ell(x + 2.5, y, 2.6, 2, a); } }, loose(s => { for (const [x, y] of [[20, 26], [44, 42]]) { px(s, [[x, y - 1], [x, y], [x, y + 1]], '#4a3a5a'); px(s, [[x - 3, y], [x + 3, y]], '#6a5a9a'); } })]),
  /* ---------- warhammers ---------- */
  /* a troll's ice-cracking maul: a big rounded head, lightning in its cracks */
  thunderclap_maul: () => hammerArt({ r: metal('#c8b860'), box: [9, 9, 55, 29], collar: DARK, wrap: rp('#5a4a3a'), round: true, waist: 0, face: 23 },
    loose(s => { zig(s, [[18, 10], [20, 13], [18, 16], [21, 19], [19, 23], [22, 27]], '#ffe050', '#fff8c0'); zig(s, [[42, 11], [40, 15], [43, 18], [41, 22], [44, 26]], '#ffe050', '#fff8c0'); })),
  /* the forge-mother's hammer: dark iron, one face still glowing from the fire, sparks off it */
  ashkas_hammer: () => { const hot = ramp('#f08a3a', { gl: .85 }); return hammerArt({ r: metal('#5a4a48'), box: [16, 12, 50, 27], collar: hot, wrap: LEATHER_D },
    [s => headBox(s, hot, 16, 12, 22, 27, { face: 7, waist: 0 }), loose(s => { px(s, [[12, 14], [10, 18], [13, 22], [8, 12], [11, 25]], '#ffd060'); px(s, [[9, 16], [6, 20], [52, 10]], '#ffb04a'); })]); },
  /* Withy Green's forge hammer: a dark iron head, its face still hot, a leather-wrapped haft */
  smiths_maul: () => hammerArt({ r: ramp('#3a3436', { gl: .55, hi: .3 }), box: [19, 13, 47, 26], collar: rp('#6a4a30'), wrap: LEATHER, face: 6, waist: 1 },
    loose(s => { for (let y = 15; y <= 24; y++) { s.fix(47, y, y % 3 ? '#ff8a3a' : '#ffd060'); s.fix(46, y, '#c84a2a'); } px(s, [[51, 16], [53, 13], [50, 20]], '#ffd060'); })),
  /* built to knock in castle doors: a banded ram head with rivets, a spike behind */
  siegebreaker: () => hammerArt({ r: metal('#6a7a8a'), box: [9, 11, 47, 29], collar: metal('#3a4450'), wrap: rp('#3a4450'), bands: true, bandCol: '#3a4450', beak: true, waist: 0, face: 5,
    rivets: [[11, 14], [11, 25], [44, 14], [44, 25], [21, 20], [35, 20]] }),
  /* a boulder lashed to a pine trunk with rope, moss on its top */
  earthshaker: () => { const r = rp('#8c8274'), t = rp('#6a4a30');
    return layers(s => tube(s, t, { P: q => [32, 24 + q * 34], w: q => 3.4 - q * .6, tone: woodTone(13) }),
      s => { s.poly([[8, 20], [14, 9], [30, 6], [48, 8], [57, 16], [55, 28], [40, 33], [22, 33], [10, 29]], r); s.ell(22, 17, 7, 6, r); s.ell(42, 18, 8, 7, r); },
      s => { for (const y of [32, 35, 38]) tube(s, CORD, { P: q => [27 + q * 10, y + q * 1.4], w: () => 1, tone: (q, a, off, u) => u % 2 < 1 ? 3 : 2 }); },
      s => { const m = rp('#6a9a4a'); s.ell(16, 11, 4, 2.4, m); s.ell(24, 8, 4, 2, m); s.ell(12, 15, 2.4, 2, m); },
      loose(s => { px(s, [[30, 14], [31, 15], [32, 16], [33, 18], [44, 22], [45, 23], [20, 24], [21, 25]], shade('#8c8274', .45)); px(s, [[35, 44], [31, 50], [33, 55]], '#4a3020'); })); },
  /* Jarl Rimebeard's maul: snow-packed, ice hanging off it */
  avalanche: () => { const w = ramp('#e8f0f8', { gl: .9 }), B = ramp('#7ab0e0', { gl: .8 });
    return hammerArt({ r: w, box: [9, 10, 55, 28], collar: B, wrap: rp('#5a4a40'), waist: 2, face: 10 },
      [s => { for (const [x, h] of [[12, 6], [17, 4], [44, 7], [50, 4], [28, 3], [36, 5]]) tube(s, B, { n: 30, P: q => [x, 28 + q * h], w: q => 1.5 * (1 - q) + .25 }); }, loose(s => px(s, [[14, 16], [15, 17], [24, 19], [40, 15], [41, 16], [50, 20]], '#9ac8f0'))]); },
  /* the mountain's forge hammer: a huge dark head, glowing where the crack runs */
  worldbreaker: () => hammerArt({ r: ramp('#2a2034', { gl: .5, hi: .32 }), box: [6, 8, 58, 30], collar: metal('#4a4450'), wrap: rp('#3a2a3a'), waist: 3, face: 14, hw: 2.8 },
    loose(s => { const pts = [[24, 8], [27, 13], [26, 17], [30, 21], [33, 22], [35, 26], [38, 30]]; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let k = 0; k <= n; k++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n); s.fix(x, y, k % 2 ? '#ffe070' : '#ff8a3a'); s.fix(x + 1, y, '#c8442a'); } }
      px(s, [[10, 12], [11, 12], [50, 14], [51, 14]], '#8a7ab8'); px(s, [[30, 4], [20, 3], [40, 5]], '#ff8a3a'); })),
  /* cut from the Stormcrown Ram's own horn: a coiled horn on one side, a striking face on the other, crackling */
  thunderhead: () => { const h = ramp('#e8d8a0', { gl: .8 }), hd = ramp('#a8946a'), k = metal('#8a8aa0');
    return layers(s => tube(s, HAFT, { P: t => [32, 26 + t * 31], w: () => 2.4, tone: woodTone(4) }), s => tube(s, LEATHER, { P: t => [32, 44 + t * 10], w: () => 2.8, tone: (t, a, off, u) => u % 3 < 1 ? 1 : cyl(a) }),
      s => s.ell(32, 58, 3.6, 2.6, GOLD),
      s => s.ell(43, 18, 10, 10, h), s => s.ell(44, 19, 5.6, 5.6, hd), s => s.ell(45, 20, 2.4, 2.4, h),
      s => headBox(s, k, 10, 11, 32, 26, { face: 7, waist: 2 }),
      s => tube(s, GOLD, { P: t => [26.5 + t * 11, 27.6], w: () => 1.7 }),
      loose(s => { for (const [x, y] of [[37, 10], [35, 14], [52, 12], [53, 23], [41, 28]]) s.fix(x, y, shade('#e8d8a0', .4)); zig(s, [[6, 9], [5, 12], [7, 14], [4, 18], [6, 21]], '#fff07a'); px(s, [[13, 15], [14, 17], [13, 19]], '#fff07a'); })); },
  /* ---------- bows ---------- */
  /* the wyrm's bow: a red recurve, fang tips, embers along the limb */
  emberfang_bow: () => bowOf('maple', { woodR: rp('#c8402a'), up: { bend: 20, curl: 8, fat: true }, grip: rp('#3a2020'), gripWrap: rp('#5a2a20'), horn: false, tips: ramp('#f4ecd8', { gl: .85 }), gem: '#ffb04a' },
    loose(s => { px(s, [[44, 22], [46, 38], [43, 30]], '#ffb04a'); px(s, [[52, 14], [51, 52], [49, 44]], '#ffd060'); px(s, [[54, 26], [55, 33]], '#ff8a3a'); })),
  /* a longbow cut from the tree the scarecrows guard: it still sprouts leaves */
  wyrdwood_bow: () => { const [P, hw] = diagonal({ bend: 12 }); return bowArt(P, hw, { wood: rp('#6a8a4a'), grip: LEATHER, gripWrap: LEATHER_D },
    [s => { for (const t of [.18, .45, .82]) { const p = P(t); leafAt(s, p[0] - 3, p[1] - 3, '#7ac85a', -1); } }, loose(s => { const p = P(.66); sparkle(s, p[0] - 3, p[1] - 2, '#d8ff9a'); })]); },
  /* strung with a note from the great bell: a little brass bell at the grip, air shining off the tips */
  windcaller_bow: () => bowOf('normal', { woodR: ramp('#bfe8ff', { gl: .85 }), up: { bend: 21, curl: 5 }, grip: rp('#6a7aa8'), gripWrap: rp('#4a5a88') },
    [s => tube(s, CORD, { n: 20, P: t => [44 + t * 3, 34 + t * 2], w: () => .6 }), s => { s.ell(47, 39, 3.2, 3.4, GOLD); s.rect(45, 42, 5, 1, GOLD); }, loose(s => { s.fix(47, 43, '#5a3a1a'); px(s, [[50, 6], [52, 8], [51, 56], [53, 54], [56, 31]], '#ffffff'); })]),
  /* oiled and looked after: a tally of rabbits cut in the grip, a feather tied near the top */
  hunters_bow: () => bowOf('oak', { woodR: rp('#8a6a3a'), grip: rp('#5a2e24'), plates: null },
    [s => tube(s, rp('#f0e8d4'), { n: 40, P: t => [40 + t * 8, 13 + t * 7], w: t => 1.8 * Math.sin(Math.PI * t) + .3 }), s => tube(s, rp('#c8483c'), { n: 20, P: t => [38.5 + t * 3, 11.8 + t * 2.6], w: () => .9 }),
      loose(s => { for (let y = 28; y <= 36; y += 2) s.fix(41, y, '#f0e0c0'); s.fix(42, 32, '#f0e0c0'); })]),
  /* strung from the Rookmother's nest: black feathers at the tips */
  whisperwood_bow: () => bowOf('normal', { woodR: rp('#667a64'), up: { bend: 20, round: .45 }, grip: rp('#3a3a44'), stringCol: '#d8d8c8' },
    [s => { const f = ramp('#34343f', { gl: .45 }); for (const [x, y, d] of [[23, 9, 1], [23, 55, -1]]) for (const k of [0, 1]) tube(s, f, { n: 40, P: t => [x + 2 + k * 4 + t * 3, y + d * (t * 9 - k)], w: t => 1.9 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + .3 }); },
      s => { for (const [x, y] of [[23, 9], [23, 55]]) s.ell(x + 1, y, 1.4, 1.4, CORD); },
      loose(s => { for (const [x, y, d] of [[23, 9, 1], [23, 55, -1]]) for (const k of [0, 1]) for (let t = .1; t < .9; t += .12) s.fix(Math.round(x + 2 + k * 4 + t * 3), Math.round(y + d * (t * 9 - k)), '#6a7090'); })]),
  /* runes knotted into a kelp string that hums off-key */
  spellstring: () => bowOf('normal', { woodR: rp('#8a6ac8'), up: { bend: 20, curl: 4 }, grip: rp('#3a2a5a'), stringCol: '#5ae0b0', stringWave: t => Math.sin(t * Math.PI * 9) * 1.2, stringKnots: '#e0fff0' },
    loose(s => { for (const [x, y] of [[40, 16], [40, 46]]) glyph(s, x, y, 1, '#f0d8ff'); })),
  /* yew grown in the dark under the fen, silver-tipped */
  nightyew_longbow: () => { const [P, hw] = diagonal({ bend: 11, a: [7, 58], b: [58, 7] }); return bowArt(P, hw, { wood: ramp('#3a4a3a', { hi: .4, gl: .6 }), grip: rp('#5a6a7a'), tips: metal('#c8d0e0'), stringCol: '#c8d0d8' },
    loose(s => { for (const t of [.3, .7]) { const p = P(t); s.fix(Math.round(p[0]), Math.round(p[1]), '#8aa0b4'); } })); },
  /* maple the colour of a bonfire, red leaves tied on */
  autumn_recurve: () => bowOf('maple', { woodR: rp('#d87a3a'), up: { bend: 18, curl: 9 }, grip: LEATHER_D },
    s => { const l = rp('#c8402a'); for (const [x, y] of [[44, 16], [44, 46]]) { s.ell(x, y, 2.6, 2.6, l); for (const [i, j] of [[-2, -2], [2, -2], [3, 1], [-3, 1]]) s.ell(x + i, y + j, 1.5, 1.5, l); } }),
  /* the oldest elder, thorned, strung with a living vine */
  elderthorn_greatbow: () => { const [P, hw] = diagonal({ bend: 13, fat: true, a: [6, 58], b: [58, 6] }); return bowArt(P, hw, { wood: rp('#6a3a4a'), grip: rp('#3a2028'), stringCol: '#6ab04a' },
    [s => { const t0 = rp('#d8c8b8'); for (const t of [.12, .26, .4, .62, .76, .9]) { const p = P(t); seg(s, t0, [p[0] - 1, p[1] - 1], [p[0] - 4.5, p[1] - 4.5], q => 1.1 * (1 - q) + .2); } }, loose(s => { for (const t of [.3, .55, .8]) { const p = P(t); s.fix(Math.round(p[0] + 7), Math.round(p[1] + 7), '#8ad060'); } })]); },
  /* ---------- staves ---------- */
  /* Morwenna's bog staff: gnarled and mossy, a violet orb hung on a cord in its crook */
  witch_staff: () => { const w = ramp('#4a3a3a', { hi: .36, gl: .6 }), C = at(STAFF_B, 50, -3);
    return layers(haftL(w, { L: 44, wob: 1.2 }), s => arc(s, w, C, 7.4, Math.PI * .85, Math.PI * 2.05, t => 2.2 - t * 1.2),
      s => s.line(Math.round(C[0] + 6), Math.round(C[1] - 1), Math.round(C[0] + 6), Math.round(C[1] + 5), CORD), s => orb(s, C[0] + 6, C[1] + 8.5, 3.6, '#b79cff'),
      s => { const m = rp('#5a7a4a'); for (const u of [14, 22, 34]) { const p = at(STAFF_B, u, -2); s.ell(p[0], p[1], 2.2, 1.4, m); } },
      loose(s => { px(s, [at(STAFF_B, 18, 3), at(STAFF_B, 27, 2.6)], '#7a9a5a'); halo(s, C[0] + 6, C[1] + 8.5, 6.2, '#d8c8ff', 8, .2); })); },
  /* stolen from a weather-witch: a storm-blue orb, a bolt crackling off it */
  stormcaller_staff: () => { const w = rp('#6a5a8a'), C = at(STAFF_B, 52);
    return layers(haftL(w, { L: 45 }), s => { for (const v of [-1, 1]) tube(s, w, { P: t => at(STAFF_B, 43 + t * 7, v * (2 + t * 3.6)), w: t => 1.8 - t * .8 }); }, s => orb(s, C[0], C[1], 6, '#9ab8ff'),
      loose(s => { zig(s, [[C[0] + 5, C[1] - 6], [C[0] + 8, C[1] - 9], [C[0] + 6, C[1] - 11], [C[0] + 10, C[1] - 15]], '#fff6a0', '#ffffff');
        px(s, [[C[0] - 2, C[1] + 1], [C[0] + 1, C[1] + 2], [C[0] - 1, C[1] - 1]], '#c8d8ff'); halo(s, C[0], C[1], 9, '#c8d8ff', 10, .5); })); },
  /* the lighthouse keeper's staff: a lantern for a head that never needs oil */
  lamplight_staff: () => { const w = rp('#c8a060'), b = metal('#4a4a5c'), C = at(STAFF_B, 50);
    return layers(haftL(w, { L: 44 }), s => { const [x, y] = R(C); for (let j = -6; j <= 6; j++) for (let i = -5; i <= 5; i++) { if (Math.abs(i) === 5 || Math.abs(j) === 6 || i === 0) s.tone(x + i, y + j, b, i === -5 || j === -6 ? 3 : i === 5 || j === 6 ? 1 : 2); } s.poly([[x - 6, y - 7], [x + 6, y - 7], [x + 3, y - 10], [x - 3, y - 10]], b); s.ell(x, y - 11.5, 1.6, 1.6, b); },
      loose(s => { const [x, y] = R(C); for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) if (i) s.fix(x + i, y + j, Math.abs(i) + Math.abs(j) < 4 ? '#fff6c8' : '#ffe48a'); s.fix(x - 3, y - 4, '#ffffff'); for (const [i, j] of [[-9, -2], [9, -2], [-9, 3], [9, 3], [0, 9], [-7, -9], [7, -9]]) s.fix(x + i, y + j, '#f0d880'); })); },
  /* a temple apprentice's practice staff: a gilt sun on top, chewed at the bottom */
  acolytes_staff: () => { const w = rp('#c8a86a'), C = at(STAFF_B, 52);
    return layers(s => tube(s, w, { n: 200, P: t => at(STAFF_B, 1 + t * 45), w: t => 2.4 - .5 * t - (t < .06 ? .9 * Math.abs(Math.sin(t * 80)) : 0), tone: woodTone(15) }),
      s => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; tube(s, GOLD, { n: 20, P: t => [C[0] + Math.cos(a) * (5 + t * 4), C[1] + Math.sin(a) * (5 + t * 4)], w: t => 1.3 * (1 - t) + .3 }); } }, s => s.ell(C[0], C[1], 5, 5, GOLD), bandsL(GOLD, [41]),
      loose(s => { s.fix(Math.round(C[0]), Math.round(C[1]), '#fff6c0'); s.fix(Math.round(C[0]) - 1, Math.round(C[1]), '#fff6c0'); px(s, [[C[0] - 2, C[1] + 1], [C[0] + 2, C[1] + 1]], '#a87820'); })); },
  /* green wood that never quite dried: a hooked top, leaves still sprouting all down it */
  willowshade_staff: () => { const w = ramp('#6a9a5a'), C = at(STAFF_B, 50, -2.5);
    return layers(haftL(w, { L: 46 }), s => arc(s, w, C, 6.5, Math.PI * .75, Math.PI * 2.1, t => 2.1 - t * 1.3),
      s => { for (const [u, v, d] of [[12, -4, -1], [24, 4, 1], [34, -4, -1], [52, 5, 1]]) { const p = at(STAFF_B, u, v); leafAt(s, p[0], p[1], '#a8d878', d); } }); },
  /* roots still wrapped round it and still growing; a red yew berry at its head */
  yewbound_staff: () => { const w = rp('#5a7a3a'), r = rp('#7a5a3a'), C = at(STAFF_B, 50);
    return layers(haftL(w, { L: 48, knob: true }), s => tube(s, r, { n: 200, P: t => at(STAFF_B, -2 + t * 48, 2.7 * Math.sin(t * Math.PI * 6)), w: () => 1, tone: woodTone(17) }),
      s => { for (const v of [-1, 1]) tube(s, r, { P: t => at(STAFF_B, -1 - t * 4, v * t * 5), w: t => 1.2 - t * .7 }); }, s => s.ell(C[0] + 3, C[1] + 2, 2.6, 2.6, rp('#c83a3a')),
      s => leafAt(s, C[0] - 4, C[1] - 4, '#8ac85a', -1), loose(s => s.fix(Math.round(C[0] + 2), Math.round(C[1] + 1), '#ffffff'))); },
  /* charred black and still warm at the core: glowing cracks, a flame at the tip */
  emberwood_staff: () => { const c = ramp('#2e2626', { gl: .5, hi: .34 }), o = ramp('#ff8a3a', { gl: .85 }), C = at(STAFF_B, 52);
    return layers(haftL(c, { L: 46 }), s => { for (const v of [-1, 1]) tube(s, c, { P: t => at(STAFF_B, 44 + t * 6, v * (1.6 + t * 3)), w: t => 1.7 - t * .8 }); },
      s => { s.ell(C[0], C[1] + 1, 3.4, 4, o); tube(s, o, { n: 40, P: t => [C[0] + Math.sin(t * 4) * 1.5, C[1] - 2 - t * 8], w: t => 2.6 * (1 - t) + .3 }); },
      loose(s => { s.fix(Math.round(C[0]) - 1, Math.round(C[1]), '#fff6c0'); s.fix(Math.round(C[0]), Math.round(C[1]) + 1, '#fff6c0'); for (const u of [10, 18, 27, 35]) { const p = R(at(STAFF_B, u, .4)); s.fix(p[0], p[1], '#ff8a3a'); s.fix(p[0] + 1, p[1] - 1, '#ffd060'); } px(s, [[C[0] + 6, C[1] - 8], [C[0] - 5, C[1] - 12], [C[0] + 3, C[1] - 15]], '#ffb04a'); })); },
  /* wood that grew above the clouds: forked prongs, a white crystal floating between them */
  aetherwood_staff: () => { const w = ramp('#c8a8ff', { gl: .75 }), C = at(STAFF_B, 55), c = ramp('#dff0ff', { gl: .9 });
    return layers(haftL(w, { L: 44 }), s => { for (const v of [-1, 1]) tube(s, w, { P: t => at(STAFF_B, 42 + t * 12, v * (2 + t * 6 - t * t * 2)), w: t => 1.9 - t * 1.1 }); },
      s => s.poly([[C[0], C[1] - 7], [C[0] + 4, C[1]], [C[0], C[1] + 6], [C[0] - 4, C[1]]], c),
      loose(s => { px(s, [[C[0] - 1, C[1] - 4], [C[0] - 2, C[1] - 2], [C[0] - 1, C[1] - 3]], '#ffffff'); px(s, [[C[0] + 1, C[1] + 3], [C[0] + 2, C[1] + 1]], '#a8c8f0'); for (const [x, y] of [[C[0] - 6, C[1] - 6], [C[0] + 6, C[1] + 6], [C[0] + 7, C[1] - 4]]) sparkle(s, x, y, '#f4f8ff'); })); },
  /* pale elder with a light at the tip that never flickers, motes drifting from it */
  elderlight: () => { const w = ramp('#d8c8a0'), g = '#f0d060', K = crookC(44, 6.5), C = [K[0] + 6.5, K[1] + 5];
    return layers(haftL(w, { L: 44 }), s => crook(s, w, 44, 6.5, Math.PI * .78, t => 1.9 - t * .8), s => s.line(Math.round(K[0] + 6.5), Math.round(K[1]), Math.round(K[0] + 6.5), Math.round(C[1] - 3), metal('#a89060')), s => orb(s, C[0], C[1], 3.8, g),
      loose(s => { halo(s, C[0], C[1], 6, '#fff6c0', 12); for (const [x, y] of [[C[0] + 2, C[1] + 9], [C[0] + 8, C[1] + 3], [C[0] - 4, C[1] + 8], [C[0] + 5, C[1] + 13]]) s.fix(Math.round(x), Math.round(y), '#fff6c0'); })); },
  /* ---------- the Wanted board's region rewards (js/wanted_pieces.js) ---------- */
  /* the Mossbarrow reeve's longbow: tall yew with horn nocks, the grip bound in green-and-straw cord, a red wax seal
     hanging from it on a straw thread, the reeve's sheaf pressed into the wax */
  reeves_longbow: () => { const [P, hw] = diagonal({ bend: 12, a: [5, 59], b: [59, 5] }), g = P(.5), wax = ramp('#c8302a', { gl: .7 }), straw = rp('#e0c878'), C = [g[0] - 1.5, g[1] + 12];
    return bowArt(P, hw, { wood: rp('#6e5a2e'), grip: rp('#4e8a3a'), gripWrap: straw, horn: true, stringCol: '#e8dcc0', seed: 21 },
      [s => tube(s, straw, { n: 40, P: t => [g[0] + 1.5 - t * 3, g[1] + 3 + t * 5.5], w: () => .7, tone: (t, a, off, u) => (u % 2) < 1 ? 3 : 2 }),
        s => { s.poly([[C[0] - 1, C[1] + 2], [C[0] - 3.5, C[1] + 9], [C[0] - 1.5, C[1] + 8], [C[0] + .5, C[1] + 10], [C[0] + 1, C[1] + 3]], straw); },
        s => s.ell(C[0], C[1], 4.2, 4.2, wax),
        loose(s => { const [x, y] = R(C); for (const [i, j] of [[0, -2], [0, -1], [0, 0], [0, 1], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 2], [1, 2]]) s.fix(x + i, y + j, '#7a1a14');
          s.fix(x - 2, y - 3, '#ff9a8a'); s.fix(x - 3, y - 2, '#ff9a8a'); px(s, [[x + 3, y + 3]], '#e06050'); })]); },
  /* the Cold Edge bailiff's maul: a squat dark-iron drum hooped in iron, its striking face a stamped seal turned to you,
     on an oak haft bound with iron bands and rivets */
  bailiffs_maul: () => { const k = metal('#4a4a52', { gl: .5, hi: .28 }), f = metal('#8a8a96'), oak = rp('#9a7040'), B = metal('#34343c'), cx = 30, y = 21;
    return layers(
      s => tube(s, oak, { P: t => [cx, 29 + t * 28], w: () => 2.7, tone: woodTone(19) }),
      s => { for (const by of [38, 46, 54]) tube(s, B, { n: 20, P: t => [cx - 3.8 + t * 7.6, by], w: () => 1.3 }); },
      s => s.ell(cx, 58.5, 4, 2.8, B),
      s => tube(s, B, { n: 30, P: t => [cx - 6.5 + t * 13, 31], w: () => 1.9 }),
      s => { tube(s, k, { n: 140, P: t => [9 + t * 34, y], w: () => 9.5 });
        for (const hx of [15, 37]) for (let yy = y - 10; yy <= y + 10; yy++) if (s.at(hx, yy)) { s.tone(hx, yy, B, yy < y - 6 ? 3 : 2); s.tone(hx + 1, yy, B, 1); } },
      s => s.ell(8.5, y, 2.4, 9.3, k),
      s => { for (let yy = y - 10; yy <= y + 10; yy++) for (let xx = 40; xx <= 52; xx++) { const nx = (xx + .5 - 46) / 5, ny = (yy + .5 - y) / 10; const d = nx * nx + ny * ny; if (d > 1) continue;
          s.tone(xx, yy, f, d > .72 ? (nx + ny * .5 < 0 ? 4 : 1) : nx + ny * .6 < -.25 ? 3 : 2); } },
      loose(s => { for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, x = Math.round(45.5 + Math.cos(a) * 2.9), yy = Math.round(y - .5 + Math.sin(a) * 6.6); s.fix(x, yy, '#2a2a32'); }
        for (let yy = y - 4; yy <= y + 4; yy++) s.fix(46, yy, '#2a2a32'); for (const [i, j] of [[-1, -3], [1, -3], [-1, 3], [1, 3], [0, -5]]) s.fix(46 + i, y + j, '#2a2a32');
        for (const [i, j] of [[-2, -6], [-3, -4]]) s.fix(46 + i, y + j, '#e8eaf0');
        for (const by of [38, 46, 54]) { s.fix(cx - 2, by, '#c8ccd8'); s.fix(cx + 2, by, '#8a8a96'); }
        for (const hx of [15, 37]) for (const yy of [y - 7, y + 6]) s.fix(hx, yy, '#a8aab8'); })); },
  /* the Smeltham magistrate's brand: a long iron staff, a wrapped grip, and at its head a branding iron shaped like a
     round seal, its face still glowing ember orange, the magistrate's mark standing proud of it */
  magistrates_brand: () => { const i = metal('#5e5e6a'), e = ramp('#ff8a3a', { gl: .85 }), C = at(STAFF_B, 52.5);
    return layers(
      s => tube(s, i, { n: 200, P: t => at(STAFF_B, t * 45), w: t => 2.2 - .5 * t }),
      s => tube(s, LEATHER_D, { n: 60, P: t => at(STAFF_B, 13 + t * 12), w: () => 2.7, tone: (t, a, off, u) => (u % 3) < 1.1 ? Math.max(1, cyl(a) - 1) : cyl(a) }),
      ferruleL(i), bandsL(i, [11, 25, 40]),
      s => s.ell(C[0], C[1], 9, 9, i),
      s => { const [x0, y0] = C; for (let y = Math.floor(y0 - 7); y <= y0 + 7; y++) for (let x = Math.floor(x0 - 7); x <= x0 + 7; x++) { const d = Math.hypot(x + .5 - x0, y + .5 - y0); if (d > 6.6) continue; s.tone(x, y, e, d < 2.4 ? 4 : d < 4.4 ? 3 : d < 5.8 ? 2 : 1); } },
      loose(s => { const [x0, y0] = R(C); for (let a = 0; a < 28; a++) { const t = a / 28 * Math.PI * 2; s.fix(Math.round(x0 - .5 + Math.cos(t) * 4.6), Math.round(y0 - .5 + Math.sin(t) * 4.6), '#fff2b0'); }
        for (const [p, q] of [[-2, -1], [-1, -2], [0, -1], [1, -2], [2, -1], [-2, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1]]) s.fix(x0 + p - 1, y0 + q - 1, '#fffbe0');
        halo(s, C[0], C[1], 12, '#ffb04a', 14, .3); px(s, [[x0 + 12, y0 - 12], [x0 - 9, y0 - 13], [x0 + 14, y0 - 3], [x0 + 6, y0 - 16]], '#ffd060'); px(s, [[x0 + 9, y0 - 8], [x0 - 5, y0 - 11]], '#ff8a3a'); })); }
});

for (const id of Object.keys(ART)) A.ITEM_BIG[id] = ART[id];
A.ITEM_BIG_weapons = Object.keys(ART);
/* the painter's kit for the newer weapon kinds (js/pixel_items_big_weapons2.js): the same sweep, layers and materials */
A.bigWeaponKit = { W, SQ, rp, metal, layers, loose, hsh, glint, shade, at, R, MCOL, M, GOLD, BRASS, DARK, BRONZE_D, ADM_D, VOID_D, LEATHER, LEATHER_D, WRAP, CLOTH_V, CORD, BLUE, BLUE_D, RUNE_G, RUNE_W, VOID_P, WHITE_C, HORN, HAFT, WOODS, ORB, VOID_G, STAR_G, STRING, cyl, tube, seg, woodTone, gem, star, sparkle, px, glyph, leafAt, gripTone, orb, halo, arc };
})();
