/* Idlewick pixel art: the newer weapon kinds on the 64 x 64 grid (owner, 5 Dec 2026: throwing knives and crossbows for
   Ranged, wands for Magic; js/weapon_kinds.js). Drawn with the same kit as every other weapon (js/pixel_items_big_weapons.js,
   `A.bigWeaponKit`): parts swept along a centre line, each on its own layer outlined in its material's darkest colour,
   light from the top left, loose details last.
   Throwing knives are a fanned set of three (two for the first metals) on the diagonal: a leaf, spear or kite blade with no
   guard, a wrapped grip and a ring to throw from; each metal its own colour, blade shape, wrap and ring.
   Crossbows lie on the diagonal, butt lower left: a wooden stock in the bow's wood, a prod across the nose in the metal
   of the bar the recipe takes, its string spanned back to the nut and a bolt laid in the groove; each wood adds its own
   fitting (a stirrup, horn caps, runes, a stone, leaves).
   Wands rise from the lower left, about two thirds of a staff: a wrapped grip, a ferrule in the recipe's metal and each
   wood's own tip (a knob, an acorn, a whip with a bead, a flame, a twist, a crystal, a crook).
   The infused tiers (voidsteel, starmetal) darken or whiten the material and carry their glow. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !A.bigWeaponKit || !D || !D.WEAPON_KINDS) return;
const { ramp } = A;
const K = A.bigWeaponKit, { rp, metal, layers, loose, glint, shade, at, R, M, GOLD, BRASS, DARK, BRONZE_D, ADM_D, VOID_D, LEATHER, LEATHER_D, WRAP, CLOTH_V, CORD, BLUE, BLUE_D, RUNE_G, RUNE_W, VOID_P, WHITE_C, HORN, WOODS, ORB, VOID_G, STAR_G, STRING, cyl, tube, seg, woodTone, gem, star, sparkle, px, glyph, leafAt, gripTone, orb, halo, arc } = K;
const dirOf = deg => { const a = deg * Math.PI / 180; return [Math.cos(a), -Math.sin(a)]; };
/* a point from O, u along the direction d, v across it (to the lower right of the direction of travel) */
const along = (O, d, u, v = 0) => [O[0] + d[0] * u - d[1] * v, O[1] + d[1] * u + d[0] * v];

/* ================= throwing knives ================= */
/* one knife from its balance point O, at `deg` degrees: blade forward bl long, half-wide bw, grip hl long behind, a ring */
function knifeL(O, deg, o) { const d = dirOf(deg), bl = o.bl || 25, bw = o.bw || 3, hl = o.hl || 10, r = o.r;
  const prof = t => { const tip = Math.min(1, (1 - t) / (o.shape === 'spear' ? .55 : .38)) ** .8;
    let w = bw; if (o.shape === 'leaf') w = bw * (.75 + .45 * Math.sin(Math.PI * Math.min(1, t / .85)));
    if (o.shape === 'kite') w = bw * (t < .55 ? .7 + .6 * t / .55 : 1.03);
    if (o.shape === 'spear') w = bw * (.8 + .25 * Math.sin(Math.PI * t));
    if (o.shape === 'wave') w = bw * (.9 + .18 * Math.sin(t * Math.PI * 4));
    return Math.max(.05, w * tip); };
  const ringC = along(O, d, -hl - 2.6);
  return [
    s => tube(s, o.grip, { n: 60, P: t => along(O, d, -hl + t * (hl + .6)), w: () => 1.7, tone: gripTone({ wrap: o.wrap || 'bands', wr: o.wr, r: o.grip }) }),
    s => { s.ell(ringC[0], ringC[1], 3, 3, o.ring || r); if (o.ringKind !== 'ball') { const c = R(ringC); s.erase(c[0], c[1]); s.erase(c[0] - 1, c[1]); s.erase(c[0], c[1] - 1); s.erase(c[0] - 1, c[1] - 1); } },
    s => tube(s, r, { n: 160, P: t => along(O, d, t * bl), w: t => prof(t), tone: (t, a, off) => {
      if (o.edge && (a < .2 || a > .8) && t > .08) return [o.edge, a < .2 ? 4 : 2];
      if (o.fuller && t > .1 && t < .6 && Math.abs(off) < .7) return o.groove ? [o.groove, 2] : 1;
      if (a < .17) return 4; if (a > .83) return 1; return off < 0 ? 3 : 2; } }),
    o.bolster ? s => tube(s, o.bolster, { n: 20, P: t => along(O, d, -.8 + t * 2), w: () => 2.4 }) : null,
    loose(s => { const c = R(ringC);
      if (o.gem) gem(s, c[0], c[1], 1.4, o.gem);
      (o.marks || []).forEach((u, k) => { const p = along(O, d, bl * u, .1); o.glyphs ? glyph(s, p[0], p[1], k + (o.seed || 0), o.mark) : k % 2 ? sparkle(s, p[0], p[1], o.mark) : star(s, p[0], p[1], o.mark, 1); }); })
  ];
}
const KNIFE = {
  bronze: { n: 2, shape: 'leaf', grip: LEATHER, ring: BRONZE_D },
  iron: { n: 2, shape: 'kite', grip: LEATHER_D, wr: LEATHER, ring: DARK, ringKind: 'ball' },
  steel: { n: 3, shape: 'spear', grip: LEATHER, wr: LEATHER_D, ring: BRASS, fuller: true },
  mithril: { n: 3, shape: 'leaf', grip: BLUE, wr: BLUE_D, wrap: 'spiral', ring: GOLD, gem: '#5a9aff', bolster: GOLD },
  adamant: { n: 3, shape: 'kite', bw: 3.4, grip: WRAP, wrap: 'cross', wr: rp('#2f7a4a'), ring: ADM_D, edge: rp('#9affc8') },
  rune: { n: 3, shape: 'spear', grip: RUNE_G, wr: RUNE_W, wrap: 'spiral', ring: DARK, gem: '#9ff6ff', marks: [.3, .55], mark: '#d8ffff', glyphs: true },
  astral: { n: 3, shape: 'wave', grip: CLOTH_V, wr: GOLD, wrap: 'wire', ring: GOLD, gem: '#ff8ad0', marks: [.35, .6], mark: '#ffffff', bolster: GOLD },
  voidsteel: { n: 3, shape: 'kite', bw: 3.4, grip: VOID_P, wr: VOID_D, wrap: 'cross', ring: VOID_D, gem: VOID_G, edge: rp(VOID_G), marks: [.3, .5], mark: VOID_G, glyphs: true, seed: 2 },
  starmetal: { n: 3, shape: 'spear', grip: WHITE_C, wr: GOLD, wrap: 'wire', ring: GOLD, gem: STAR_G, fuller: true, groove: GOLD, marks: [.3, .5, .7], mark: STAR_G, bolster: GOLD }
};
const knivesOf = t => { const o = { r: M[t], ...KNIFE[t] }, set = o.n === 2 ? [[[25, 41], 56], [[33, 43], 34]] : [[[22, 40], 62], [[28, 42], 45], [[35, 44], 28]];
  return layers(set.map(([O, deg]) => knifeL(O, deg, o))); };

/* ================= crossbows ================= */
/* on the diagonal from the butt B: the stock (u 0..44), the prod across the nose at u 38 (tips swept back), the string
   spanned back to the nut at u 24, a bolt in the groove, a trigger below and each wood's fitting */
const CB = [9, 55];
function crossbowArt(o) { const wood = o.wood, prod = o.prod, U = 38, half = o.half || 17, sweep = o.sweep ?? 6;
  const PP = t => { const v = (2 * t - 1) * half; return at(CB, U + 2.2 - sweep * (v / half) ** 2, v); };
  const nut = at(CB, 24);
  return layers(
    loose(s => { const sc = o.string || STRING; for (const t of [0.01, 0.99]) { const p = PP(t), n = Math.ceil(Math.hypot(p[0] - nut[0], p[1] - nut[1]));
      for (let i = 0; i <= n; i++) { const x = p[0] + (nut[0] - p[0]) * i / n, y = p[1] + (nut[1] - p[1]) * i / n; s.fix(Math.round(x), Math.round(y), sc); } } }),
    s => tube(s, wood, { n: 200, P: t => at(CB, t * 46), w: t => t < .22 ? 3.6 - t * 2 : 3 - t * .9, tone: woodTone(o.seed || 3) }),
    s => tube(s, wood, { n: 30, P: t => at(CB, 15 + t * 3, 3 + t * 4), w: t => 1.6 - t * .5, tone: woodTone(2) }),
    s => tube(s, o.lock || DARK, { n: 30, P: t => at(CB, 20 + t * 7, .6), w: () => 2 }),
    s => tube(s, o.lock || DARK, { n: 20, P: t => at(CB, 22 + t * 1.5, 2.6 + t * 4), w: () => .9 }),
    o.stirrup ? s => arc(s, o.lock || DARK, at(CB, 47.5), 3, -.25 * Math.PI - 1.4, -.25 * Math.PI + 1.4, .9) : null,
    s => tube(s, prod, { n: 160, P: PP, w: t => .9 + 1.6 * Math.sin(Math.PI * t) ** .7 }),
    o.horn ? [s => tube(s, HORN, { n: 30, P: t => PP(t * .1), w: () => 1.3 }), s => tube(s, HORN, { n: 30, P: t => PP(.9 + t * .1), w: () => 1.3 })] : null,
    o.bound ? [.38, .62].map(c => s => tube(s, CORD, { n: 20, P: t => PP(c + t * .035), w: () => 2.4 })) : null,
    s => tube(s, o.bolt || rp('#b89a6a'), { n: 80, P: t => at(CB, 25 + t * 22, -2.2), w: () => .8 }),
    s => { const p = at(CB, 47.5, -2.2); s.poly([[p[0] + 3.2, p[1] - 3.2], [p[0] - 1.4, p[1] - 2.2], [p[0] + 2.2, p[1] + 1.4]], o.head || DARK); },
    s => { const p = at(CB, 25.5, -2.2); s.poly([[p[0], p[1]], [p[0] - 3, p[1] - 1], [p[0] - 1, p[1] - 3]], rp(o.fletch || '#e8e0d0')); },
    loose(s => {
      if (o.runes) for (const u of [6, 11, 32]) { const p = R(at(CB, u, .4)); s.fix(p[0], p[1], o.runes); s.fix(p[0] + 1, p[1], shade(o.runes, .25)); }
      if (o.gem) { const p = at(CB, 38.5); gem(s, p[0], p[1], 1.8, o.gem); }
      if (o.glow) for (const t of [.2, .8]) { const p = PP(t); sparkle(s, p[0], p[1] - 2, o.glow); }
      if (o.stars) for (const [u, v] of [[8, 4], [30, 6], [44, -7]]) { const p = at(CB, u, v); star(s, p[0], p[1], o.stars, 1); }
      if (o.inlay) for (const u of [4, 8, 12]) { const p = R(at(CB, u, 0)); s.fix(p[0], p[1], o.inlay); } }),
    o.leaf ? s => { const p = at(CB, 10, -5); leafAt(s, p[0], p[1], '#6aa84a'); } : null);
}
const CROSSBOW = {
  normal: { prod: M.bronze, lock: BRONZE_D },
  oak: { prod: M.iron, lock: DARK, half: 18, inlay: '#d8c8a0' },
  willow: { prod: M.steel, lock: BRASS, bound: true, stirrup: true },
  maple: { prod: M.mithril, lock: GOLD, sweep: 8, stirrup: true, fletch: '#d84a2a' },
  yew: { prod: M.adamant, lock: ADM_D, horn: true, half: 18 },
  magic: { prod: M.rune, lock: DARK, runes: '#f0e0ff', gem: '#f0e0ff', stirrup: true },
  elder: { prod: M.astral, lock: GOLD, gem: '#9fffe8', leaf: true, sweep: 8, fletch: '#9fffe8' },
  voidsteel: { wood: rp('#3a2a4a'), prod: M.voidsteel, lock: VOID_D, glow: VOID_G, gem: VOID_G, stirrup: true, head: VOID_D, fletch: '#7affd8' },
  starmetal: { wood: WHITE_C, prod: M.starmetal, lock: GOLD, stars: STAR_G, gem: STAR_G, stirrup: true, head: GOLD, fletch: '#cfe6ff', string: '#fff6d8' }
};
const crossbowOf = k => crossbowArt({ wood: rp(WOODS[k] || '#a07a4f'), ...CROSSBOW[k] });

/* ================= wands ================= */
/* from the butt WB up the diagonal, L long: a wrapped grip, a ferrule, the shaft and each wood's tip */
const WB = [12, 53], WL = 37;
function wandArt(o) { const wood = o.wood, L = o.L || WL, H = at(WB, L), wob = o.wob || 0, P = t => at(WB, t * L, wob * Math.sin(t * Math.PI * 2.4));
  return layers(
    s => tube(s, wood, { n: 160, P, w: t => 2.8 - 1.1 * t, tone: o.twist ? (t, a, off, u) => ((u + off * 1.6 + 40) % 4.2) < 1.6 ? [o.twist, cyl(a)] : cyl(a) : woodTone(o.seed || 8) }),
    s => tube(s, o.grip || LEATHER, { n: 40, P: t => at(WB, -1 + t * 10), w: () => 3.1, tone: gripTone({ wrap: o.wrap || 'bands', wr: o.wr || LEATHER_D, r: o.grip || LEATHER }) }),
    s => tube(s, o.fit, { n: 20, P: t => at(WB, 9 + t * 2.4), w: () => 3.6 }),
    s => tube(s, o.fit, { n: 20, P: t => at(WB, -2.5 + t * 2), w: t => 2 + t * .6 }),
    o.tip(H, P), o.extra || null);
}
const WAND = {
  normal: { fit: BRONZE_D, tip: (H) => [s => s.ell(H[0], H[1], 3.4, 3.4, rp(WOODS.normal)), s => orb(s, H[0] + 2.4, H[1] - 2.4, 2.4, ORB.normal)] },
  oak: { fit: DARK, tip: (H) => { const c = at(WB, WL + 3.5); return [s => s.ell(c[0], c[1], 3.2, 4, rp('#c8a060')), s => { const k = at(WB, WL + .5); tube(s, rp('#7a5a34'), { n: 30, P: t => [k[0] - 4 + t * 8 * .7, k[1] - 1 + t * 8 * .7 - 3.4], w: () => 1.9 }); }, loose(s => { const p = R(at(WB, WL + 7)); s.fix(p[0], p[1], rp('#7a5a34').lo); s.fix(p[0] + 1, p[1] - 1, ORB.oak); })]; } },
  willow: { fit: BRASS, L: 39, wob: 1.4, tip: (H) => [s => orb(s, H[0], H[1], 2.8, ORB.willow), s => leafAt(s, H[0] + 5, H[1] + 6, '#7ac85a')], extra: loose(s => halo(s, at(WB, 39)[0], at(WB, 39)[1], 5.5, glint(ORB.willow, .3), 8)) },
  maple: { fit: GOLD, tip: (H) => [s => { const o = rp('#d8482a'); tube(s, o, { n: 40, P: t => [H[0] + Math.sin(t * 5) * 1.2 + t * 2, H[1] - t * 9], w: t => 3 * (1 - t) + .3 }); }, s => orb(s, H[0], H[1], 2.4, ORB.maple)], extra: loose(s => px(s, [[at(WB, WL)[0] + 5, at(WB, WL)[1] - 8], [at(WB, WL)[0] - 3, at(WB, WL)[1] - 10]], '#ffb04a')) },
  yew: { fit: ADM_D, twist: rp('#3f6a3a'), tip: (H) => [s => orb(s, H[0], H[1], 3.1, ORB.yew), s => { const C = H; for (const [a0, a1] of [[.85, 1.45], [.15, -.45]]) arc(s, rp(WOODS.yew), C, 4.4, Math.PI * a0, Math.PI * a1, t => 1.4 - t * .8); }] },
  magic: { fit: DARK, grip: CLOTH_V, wr: rp('#4a3a7a'), tip: (H) => { const C = at(WB, WL + 4.5), c = ramp(ORB.magic, { gl: .9 });
    return [s => s.poly([[C[0], C[1] - 6], [C[0] + 4, C[1]], [C[0], C[1] + 5], [C[0] - 4, C[1]]], c), loose(s => { for (let y = Math.round(C[1] - 5); y < C[1] + 4; y++) s.fix(Math.round(C[0]), y, glint(ORB.magic, .5)); star(s, C[0] + 6, C[1] - 6, '#fff6c8', 1); sparkle(s, C[0] - 6, C[1] + 1, '#e8dcff'); })]; } },
  elder: { fit: GOLD, grip: GOLD, wr: rp('#a88a3a'), wrap: 'wire', tip: (H) => { const C = [H[0] + 4.5 * Math.SQRT1_2, H[1] + 4.5 * Math.SQRT1_2];
    return [s => arc(s, rp(WOODS.elder), C, 4.5, -.75 * Math.PI, .55 * Math.PI, t => 1.5 - t * .6), s => orb(s, C[0], C[1], 2.3, ORB.elder), s => leafAt(s, H[0] - 6, H[1] + 3, '#6aa84a', -1)]; } },
  voidsteel: { wood: rp('#2a1a3a'), fit: M.voidsteel, grip: VOID_P, wr: VOID_D, wrap: 'cross', tip: (H) => { const C = at(WB, WL + 4);
    return [s => s.poly([[C[0] + 1, C[1] - 7], [C[0] + 3.5, C[1] + 1], [C[0] - 1, C[1] + 4], [C[0] - 3, C[1] - 1]], ramp(VOID_G, { gl: .85 })), s => tube(s, VOID_D, { n: 20, P: t => at(WB, WL - 1 + t * 1.6), w: () => 3.2 }),
      loose(s => { for (const u of [14, 19, 24]) { const p = R(at(WB, u, .3)); s.fix(p[0], p[1], VOID_G); } sparkle(s, C[0] + 6, C[1] - 4, VOID_G); })]; } },
  starmetal: { wood: WHITE_C, fit: GOLD, grip: GOLD, wr: WHITE_C, wrap: 'wire', tip: (H) => { const C = at(WB, WL + 3.6);
    return [s => tube(s, GOLD, { n: 20, P: t => at(WB, WL - 1 + t * 1.6), w: () => 3.2 }), s => orb(s, C[0], C[1], 3, STAR_G),
      loose(s => { star(s, C[0], C[1], STAR_G, 3); for (const [x, y] of [[C[0] - 7, C[1] + 2], [C[0] + 5, C[1] - 7], [C[0] + 7, C[1] + 4]]) sparkle(s, x, y, '#fff6d8'); })]; } }
};
const wandOf = k => wandArt({ wood: rp(WOODS[k] || '#a07a4f'), ...WAND[k] });

/* ---------- the dispatch: every id js/weapon_kinds.js made ---------- */
const keyOf = id => id.replace(/_(knives|crossbow|wand)$/, '').replace(/^(crossbow|wand)_/, '');
const ART = {};
for (const id of D.WEAPON_KINDS.knives) ART[id] = () => knivesOf(keyOf(id));
for (const id of D.WEAPON_KINDS.crossbow) ART[id] = () => crossbowOf(keyOf(id));
for (const id of D.WEAPON_KINDS.wand) ART[id] = () => wandOf(keyOf(id));
for (const id of Object.keys(ART)) A.ITEM_BIG[id] = ART[id];
A.ITEM_BIG_weapons2 = Object.keys(ART);
})();
