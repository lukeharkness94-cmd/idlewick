/* Idlewick pixel art: armour on the 64 x 64 grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"; AGENTS.md,
   Draw gameplay subjects on a 64 x 64 source; js/pixel_items_big.js). Every helm, platebody, platelegs, shield, coif,
   leather body, chaps and robe piece is the subject and colour of its 16 x 16 sprite (js/pixel_items_armour.js) drawn
   with the detail 64 px allows: plate is hard and glossy with a specular band, rivets, lames and ridges; leather is matte
   with stitching, lacing, fur, scales and brass; robes are soft cloth with folds and trim; wooden shields show their
   planks, grain, rope and iron. Light from the top left, five-step ramps, domes, pauldrons, knee cops, bosses and gems
   sphere-lit, and each part drawn on its own layer so it is outlined in its material's darkest colour. Tiers of one
   piece share a shape and differ by their alloy, hide or dye AND a detail that grows with the tier (rivets, breathing
   holes, a nasal bar, a gold brow, a gem, a plume, a crest, wings, horns, a crown of stars), so the ladder reads.
   Registered in A.ITEM_BIG; A.ITEM_BIG_armour lists the ids. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG || !D) return;
const { Spr, ramp, mix, sphere } = A, N = 64;

/* ---------- layers: each drawn and outlined on its own, later ones on top ---------- */
function layers(...ls) {
  const out = new Array(N * N).fill(null);
  for (const l of ls) { if (!l) continue; const f = l.f || l, t = Spr(N, N); f(t); const c = t.render(l.outline === false ? { outline: false } : undefined); c.forEach((v, i) => { if (v) out[i] = v; }); }
  const s = Spr(N, N); s.render = () => out.slice(); return s;
}
const flat = f => ({ f, outline: false });
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const fillIf = (s, test, r, step) => each((x, y) => { if (test(x, y)) s.tone(x, y, r, step(x, y)); });
const dots = (s, pts, c) => pts.forEach(([x, y]) => s.fix(x, y, c));
const hash = (x, y, k = 1) => { let n = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/* light from the top left on a round form (A.sphere's own light falls from the lower right, so it is turned round here) */
const lit = (nx, ny) => sphere(-nx, -ny);
/* a sphere-lit ellipse on pixel centres (cx 32 is symmetric about the canvas middle); o.flat keeps it plain */
const ball = (s, cx, cy, rx, ry, r, o = {}) => { for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x < Math.ceil(cx + rx); x++) {
  const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny > 1) continue; if (o.flat) s.dot(x, y, r); else s.tone(x, y, r, lit(nx, ny)); } };
const mirror = x => 63 - x;
const both = (f, x, ...r) => { f(x, ...r); f(mirror(x), ...r); };

/* ---------- materials ---------- */
const metal = c => ramp(c, { gl: .74 });
const hide = c => ramp(c, { hi: .2, gl: .36 });           /* leather: matte, a soft sheen, no hard glint */
const cloth = c => ramp(c, { hi: .24, gl: .44 });
const GOLD = metal('#e6b84a'), STRAP = hide('#5e3e26'), LACE = '#e8dcc0', DARK = '#120e1a';
const VOID_G = '#7affd8', STAR_G = '#8ac8ff';
const TIERS = ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'astral', 'voidsteel', 'starmetal'];
const TIER_COL = { bronze: '#c58a5a', iron: '#9aa3ad', steel: '#cdd5dc', mithril: '#6c7fe0', adamant: '#4fbf7a', rune: '#46c8d8', astral: '#e2d4ff', voidsteel: '#5a3f8a', starmetal: '#f2e6b0' };
const TIER_GEM = { adamant: '#e8484a', rune: '#ffb03a', astral: '#fff2b0', voidsteel: '#7affd8', starmetal: '#8ac8ff' };
const colOf = (id, d) => (D.ITEMS[id] && D.ITEMS[id].col) || d;
/* the light across a polished curved plate (a specular band left of centre) and across a matte one */
const cyl = nx => nx < -.82 ? 3 : nx < -.46 ? 4 : nx < -.08 ? 3 : nx < .52 ? 2 : 1;
const soft = nx => nx < -.5 ? 3 : nx < .5 ? 2 : 1;
/* a round stud: lit top left, dark bottom right */
const rivet = (s, x, y, r) => { s.tone(x, y, r, 4); s.tone(x + 1, y, r, 2); s.tone(x, y + 1, r, 2); s.tone(x + 1, y + 1, r, 0); };
/* a gem in a gold setting (its own layer) */
const gemL = (cx, cy, rad, col, set = GOLD) => s => { ball(s, cx, cy, rad + 1.4, rad + 1.4, set); ball(s, cx, cy, rad, rad, ramp(col, { gl: .82 })); s.fix(Math.floor(cx - rad * .45), Math.floor(cy - rad * .45), '#ffffff'); };
const sparkle = (s, x, y, c, n = 2, core = '#ffffff') => { s.fix(x, y, core); for (let i = 1; i <= n; i++) { const k = i === n ? c : mix(core, c, .5); s.fix(x - i, y, k); s.fix(x + i, y, k); s.fix(x, y - i, k); s.fix(x, y + i, k); } };
/* scales over whatever is drawn in r: staggered half-moons with a dark lower edge (and a wet sheen when glossy) */
const scales = (s, r, ok, gloss, w = 6, h = 5) => each((x, y) => { const p = s.at(x, y); if (!p || p.r !== r || p.fix || (ok && !ok(x, y))) return;
  const row = Math.floor(y / h), u = ((x + (row % 2) * (w / 2)) % w + w) % w, v = y % h, dx = (u + .5 - w / 2) / (w / 2), dy = (v + .5) / (h - .5), q = dx * dx + dy * dy;
  if (q > .8 && v >= 1) s.tone(x, y, r, 1); else if (gloss && q < .28) s.tone(x, y, r, dx < 0 ? 4 : 3); });
/* stitches: a dashed line of one step along a path */
const stitch = (s, r, pts, lv = 1, on = 2, off = 1) => pts.forEach(([x, y], i) => { if (i % (on + off) < on) { const p = s.at(x, y); if (p && p.r === r) s.tone(x, y, r, lv); } });
const linePts = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = []; for (let i = 0; i <= n; i++) o.push([Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)]); return o; };
/* fur: a row of fluffy sphere-lit tufts */
const fluff = (s, F, pts, rx = 2.8, ry = 2.4) => pts.forEach(([x, y]) => ball(s, x, y, rx, ry, F));
const FUR = () => ramp('#eef0f2', { lo: .22 });

/* ================= full helms: one shape, a detail per tier ================= */
function helm(t) {
  const col = TIER_COL[t], T = TIERS.indexOf(t), m = metal(col), f = metal(mix(col, '#1a1838', .16)), cx = 32;
  const dome = (x, y) => y <= 30 && inE(x, y, cx, 31, 19, 21);
  const hw = y => y <= 46 ? 19 : 19 - (y - 46) * .75;
  const face = (x, y) => y >= 30 && y <= 56 && Math.abs(x + .5 - cx) <= hw(y);
  const back = {
    /* a red horsehair plume sweeping back from the crown */
    adamant: s => { const p = cloth('#d8443a'); for (let i = 0; i <= 14; i++) { const u = i / 14, x = (1 - u) ** 2 * 30 + 2 * (1 - u) * u * 50 + u * u * 58, y = (1 - u) ** 2 * 12 + 2 * (1 - u) * u * -6 + u * u * 30; ball(s, x, y, 5.4 - u * 2.6, 4.6 - u * 2, p); }
      for (let i = 0; i <= 14; i++) { const u = i / 14, x = Math.round((1 - u) ** 2 * 32 + 2 * (1 - u) * u * 51 + u * u * 57), y = Math.round((1 - u) ** 2 * 10 + 2 * (1 - u) * u * -4 + u * u * 30); if (i % 3) s.tone(x, y, p, 1); } },
    /* a fan of blue blades along the crown */
    rune: s => { const c = metal('#2f4fa8'); for (let k = -3; k <= 3; k++) { const a = -Math.PI / 2 + k * .32, tx = cx + Math.cos(a) * 21, ty = 15 + Math.sin(a) * 15; s.poly([[cx - 2.2, 15], [tx - 1.6, ty], [tx + 1.6, ty - .5], [cx + 2.2, 15]], c); } },
    /* white feathered wings at the temples */
    astral: s => { const w = ramp('#f4f0ff', { gl: .8 }); for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const bx = cx + sd * 17, by = 26 - k * 3, tx = cx + sd * (27 - k * 1.5), ty = 4 + k * 5; s.poly([[bx, by], [tx, ty], [tx + sd * 3, ty + 3], [bx + sd * 2, by + 5]], w); } },
    /* dark horns curling up from the temples */
    voidsteel: s => { const h = metal('#2a1a3a'); for (const sd of [-1, 1]) for (let i = 0; i <= 16; i++) { const u = i / 16, x = cx + sd * (16 + 12 * Math.sin(u * 1.7)), y = 26 - u * 24 + u * u * 4; ball(s, x, y, 4 - u * 3, 4 - u * 3, h); } }
  };
  return layers(back[t],
    s => { fillIf(s, dome, m, (x, y) => lit((x + .5 - cx) / 19, (y + .5 - 31) / 21));
      for (let y = 10; y <= 29; y++) if (dome(30, y)) { s.tone(30, y, m, 3); s.tone(31, y, m, 4); s.tone(32, y, m, 2); s.tone(33, y, m, 1); }   /* a raised comb */
      s.fix(20, 17, mix(m.gl, '#ffffff', .6)); s.fix(21, 16, mix(m.gl, '#ffffff', .4)); },
    s => { fillIf(s, face, f, (x, y) => { const st = cyl((x + .5 - cx) / hw(y)); return y >= 52 ? Math.max(1, st - 1) : st; });
      for (let x = 13; x <= 50; x++) if (face(x, 53)) s.tone(x, 53, f, 1);                                                         /* the lower rim */
      if (T >= 1) for (const y of [42, 45, 48]) for (const x of [19, 22, 25]) { both(xx => s.fix(xx, y, DARK), x); both(xx => s.fix(xx, y, DARK), x + 1); both(xx => s.tone(xx, y + 1, f, 3), x); }
      if (T >= 1) for (const [x, y] of [[15, 32], [16, 50]]) { rivet(s, x, y, f); rivet(s, mirror(x) - 1, y, f); } },
    flat(s => { for (let x = 15; x <= 48; x++) { s.fix(x, 35, '#0a0810'); s.fix(x, 36, DARK); s.fix(x, 37, DARK); s.tone(x, 34, f, 1); s.tone(x, 38, f, x < 32 ? 4 : 3); }
      if (t === 'voidsteel') for (const x of [21, 22, 23, 40, 41, 42]) { s.fix(x, 36, VOID_G); if (x === 22 || x === 41) s.fix(x, 37, '#d8fff4'); } }),
    T >= 2 && (s => { for (let y = 30; y <= 52; y++) { s.tone(30, y, f, 3); s.tone(31, y, f, y < 40 ? 4 : 3); s.tone(32, y, f, 2); s.tone(33, y, f, 1); } }),
    T >= 3 && (s => fillIf(s, (x, y) => y >= 27 && y <= 30 && Math.abs(x + .5 - cx) <= 18.6, GOLD, (x, y) => y === 27 ? (x < 32 ? 4 : 3) : y === 30 ? 1 : cyl((x + .5 - cx) / 19))),
    t === 'starmetal' && (s => { for (const [ox, h] of [[0, 18], [8, 12], [15, 8]]) for (const sd of ox ? [-1, 1] : [1]) { const x = cx + sd * ox; s.poly([[x - 3, 27], [x, 27 - h], [x + 3, 27]], GOLD); } }),
    TIER_GEM[t] && gemL(cx, 29, 2.6, TIER_GEM[t]),
    t === 'starmetal' && flat(s => { sparkle(s, 31, 7, STAR_G, 3); s.fix(23, 13, '#ffffff'); s.fix(40, 13, '#ffffff'); })
  );
}

/* ================= platebodies ================= */
function cuirass(t) {
  const col = TIER_COL[t], T = TIERS.indexOf(t), m = metal(col), fd = metal(mix(col, '#1a1838', .16)), pd = metal(mix(col, '#fff2c8', .06)), cx = 32;
  const hw = y => y < 14 ? 0 : y < 20 ? 11 + (y - 14) : y < 34 ? 17 : y < 44 ? 17 - (y - 34) * .3 : 14;
  const torso = (x, y) => y >= 14 && y <= 44 && Math.abs(x + .5 - cx) <= hw(y) && !inE(x, y, cx, 12, 8, 6);
  const spikes = ['rune', 'astral', 'voidsteel', 'starmetal'].includes(t), spk = t === 'astral' || t === 'starmetal' ? GOLD : pd;
  const lame = (y0, w, split) => s => { for (let y = y0; y < y0 + 4; y++) for (let x = 0; x < N; x++) { const d = x + .5 - cx; if (Math.abs(d) > w || (split && y >= y0 + 1 && Math.abs(d) < 1.5)) continue; s.tone(x, y, fd, y === y0 ? (d < 0 ? 4 : 3) : y === y0 + 3 ? 1 : cyl(d / w)); }
    if (T >= 1) { rivet(s, 20, y0 + 1, fd); rivet(s, 42, y0 + 1, fd); } };
  return layers(
    lame(55, 16, true), lame(51, 15.5), lame(47, 15),
    s => fillIf(s, (x, y) => y >= 44 && y <= 47 && Math.abs(x + .5 - cx) <= 15, STRAP, (x, y) => y === 44 ? 3 : y === 47 ? 1 : 2),
    s => { fillIf(s, torso, m, (x, y) => lit((x + .5 - cx) / 18 * .95, (y + .5 - 28) / 20 * .8));
      for (let y = 15; y <= 43; y++) if (torso(31, y)) { s.tone(30, y, m, 3); s.tone(31, y, m, y < 38 ? 4 : 3); s.tone(32, y, m, 1); }   /* the centre ridge */
      for (let x = 17; x <= 46; x++) { const y = Math.round(34 + Math.abs(x + .5 - cx) * .18); if (torso(x, y) && Math.abs(x + .5 - cx) > 2) s.tone(x, y, m, 1); }   /* the breast's lower edge */
      if (T >= 2) for (let x = 0; x < N; x++) { if (torso(x, 39)) s.tone(x, 39, m, 1); if (torso(x, 40)) s.tone(x, 40, m, x < 32 ? 4 : 3); }   /* a lame across the belly */
      s.fix(21, 20, mix(m.gl, '#ffffff', .6)); s.fix(22, 19, mix(m.gl, '#ffffff', .4)); s.fix(22, 21, m.gl); },
    flat(s => { const g = '#f2c84a'; for (let y = 44; y <= 47; y++) for (let x = 29; x <= 34; x++) if (x === 29 || x === 34 || y === 44 || y === 47) s.fix(x, y, y === 44 || x === 29 ? '#fff0a0' : '#b8862a'); s.fix(31, 45, g); s.fix(32, 46, '#8a6420'); }),   /* the buckle */
    T >= 3 && (s => fillIf(s, (x, y) => y >= 12 && inE(x, y, cx, 12, 11, 8.5) && !inE(x, y, cx, 12, 8, 6), GOLD, (x, y) => (x + .5 - cx) < -3 ? 4 : (x + .5 - cx) > 4 ? 2 : 3)),
    s => { for (const sd of [-1, 1]) ball(s, cx + sd * 20.5, 25.5, 8.5, 4.5, pd); if (T >= 1) for (const x of [10, 15]) { rivet(s, x, 26, pd); rivet(s, mirror(x) - 1, 26, pd); } },
    s => { for (const sd of [-1, 1]) ball(s, cx + sd * 20, 18.5, 9.5, 7.5, pd); },
    spikes && (s => { for (const sd of [-1, 1]) for (const [dx, h] of [[-4, 9], [3, 7]]) { const x = cx + sd * (19 + dx * sd); s.poly([[x - 2.5, 13], [x + sd * 2, 13 - h], [x + 2.5, 13]], spk); } }),
    TIER_GEM[t] && gemL(cx, 25, 3, TIER_GEM[t]),
    t === 'astral' && flat(s => { sparkle(s, 31, 33, '#c8b0ff', 3); s.fix(20, 30, '#ffffff'); s.fix(43, 23, '#ffffff'); }),
    t === 'voidsteel' && flat(s => { for (const [x0, y0, x1, y1] of [[20, 22, 24, 30], [24, 30, 22, 36], [43, 20, 40, 28], [40, 28, 42, 33], [22, 52, 26, 54], [38, 49, 41, 50]]) dots(s, linePts(x0, y0, x1, y1), VOID_G); }),
    t === 'starmetal' && flat(s => { sparkle(s, 31, 33, STAR_G, 3); for (const [x, y] of [[21, 28], [42, 30], [25, 38], [39, 22]]) s.fix(x, y, '#ffffff'); })
  );
}

/* ================= platelegs ================= */
function legs(o) {
  const { m, w, k, T = 0, cx = 32 } = o, legC = [23, 40];  /* legs at x 23 and 40, mirror images */
  const legHW = y => 8.6 - (y - 20) * .065;
  const leg = (x, y) => y >= 19 && y <= 53 && legC.some(c => Math.abs(x + .5 - (c + .5)) <= legHW(y));
  return layers(
    o.behind,
    s => { fillIf(s, leg, m, (x, y) => { const c = x < 32 ? legC[0] : legC[1]; return cyl((x + .5 - (c + .5)) / legHW(y)); });
      for (const c of legC) for (let x = c - 8; x <= c + 9; x++) { if (leg(x, 29)) s.tone(x, 29, m, 1); if (leg(x, 30)) s.tone(x, 30, m, 3); if (leg(x, 42)) s.tone(x, 42, m, 1); if (leg(x, 43)) s.tone(x, 43, m, 3); }
      if (o.lames) for (const c of legC) for (const y of [47, 50]) for (let x = c - 7; x <= c + 8; x++) if (leg(x, y)) { s.tone(x, y, m, 1); if (leg(x, y + 1)) s.tone(x, y + 1, m, x < c ? 4 : 3); }
      if (o.legFx) o.legFx(s, leg); },
    s => fillIf(s, (x, y) => y >= 14 && y <= 21 && Math.abs(x + .5 - cx) <= 17 - (y > 19 ? (y - 19) * 1.5 : 0) && !(y > 19 && Math.abs(x + .5 - cx) < 2), m, (x, y) => y === 14 ? 3 : y === 21 ? 1 : cyl((x + .5 - cx) / 17)),
    s => { fillIf(s, (x, y) => y >= 7 && y <= 13 && Math.abs(x + .5 - cx) <= 17.5, w, (x, y) => y === 7 ? 3 : y === 13 ? 1 : cyl((x + .5 - cx) / 17.5));
      if (T >= 1) { rivet(s, 17, 9, w); rivet(s, 45, 9, w); } },
    o.belt && (s => fillIf(s, (x, y) => y >= 9 && y <= 11 && Math.abs(x + .5 - cx) <= 17.5, o.belt, (x, y) => y === 9 ? (x < 32 ? 4 : 3) : y === 11 ? 1 : 2)),
    s => { for (const c of legC) ball(s, c + .5 + (c < 32 ? -1 : 1), 56.5, 8.6, 4, w); for (const c of legC) for (let x = c - 7; x <= c + 8; x++) s.tone(x + (c < 32 ? -1 : 1), 53, w, 1); },
    o.knee !== false && (s => { for (const c of legC) ball(s, c + .5, 36, 6.2, 5, k); for (const c of legC) { s.tone(c, 37, k, 1); s.tone(c + 1, 37, k, 1); } if (o.wings) for (const c of legC) { const sd = c < 32 ? -1 : 1, x = c + .5 + sd * 7; s.poly([[x, 32], [x + sd * 6, 30], [x + sd * 4, 36], [x + sd * 6, 41], [x, 40]], o.wings); } }),
    o.gem && gemL(cx, 10, 2.4, o.gem),
    o.top
  );
}
function plateLegs(t) {
  const col = TIER_COL[t], T = TIERS.indexOf(t), m = metal(col), w = metal(mix(col, '#1a1838', .16)), k = metal(mix(col, '#fff2c8', .06));
  const wingT = ['rune', 'astral', 'voidsteel', 'starmetal'].includes(t);
  return legs({ m, w, k, T, lames: T >= 2, belt: T >= 3 ? GOLD : null, gem: TIER_GEM[t], wings: wingT ? (t === 'astral' || t === 'starmetal' ? GOLD : k) : null,
    top: flat(s => {
      if (t === 'astral') for (const [x, y] of [[19, 33], [36, 33], [21, 24], [38, 24]]) sparkle(s, x, y, '#c8b0ff', 1);
      if (t === 'voidsteel') for (const c of [23, 40]) for (const y of [23, 25, 26, 46, 48, 49]) s.fix(c + (y % 2), y, VOID_G);
      if (t === 'starmetal') { sparkle(s, 21, 33, STAR_G, 2); sparkle(s, 38, 33, STAR_G, 2); for (const [x, y] of [[20, 49], [42, 48], [26, 25], [37, 24]]) s.fix(x, y, '#ffffff'); }
      s.fix(17, 22, mix(m.gl, '#ffffff', .5)); s.fix(17, 23, m.gl); s.fix(34, 22, m.gl); }) });
}

/* ================= kiteshields ================= */
const KITE = {
  bronze: { field: '#3f6a3a', charge: 'boss' }, iron: { field: '#3f6fb8', charge: 'pale' }, steel: { field: '#b8403a', charge: 'cross' },
  mithril: { field: '#e8e0d0', charge: 'chevron' }, adamant: { field: '#2a2a38', charge: 'bend' }, rune: { field: '#24306a', charge: 'star' }, astral: { field: '#3a2a6a', charge: 'sun' },
  voidsteel: { field: '#120c1e', charge: 'bend' }, starmetal: { field: '#1e3a6e', charge: 'sun' }
};
const kiteHW = y => y <= 30 ? 24 - (y - 4) * .08 : 21.9 * Math.pow(Math.max(0, Math.cos((y - 30) / 30 * Math.PI / 2)), .72);
const kiteTop = x => 4 + ((x + .5 - 32) / 24) ** 2 * 4;
const kiteIn = (x, y, d = 0) => y >= kiteTop(x) + d && y <= 60 - d * 1.2 && Math.abs(x + .5 - 32) <= kiteHW(y) - d;
function kite(t) {
  const col = TIER_COL[t], T = TIERS.indexOf(t), m = metal(col), K = KITE[t], f = ramp(K.field), c = T >= 3 ? GOLD : m, fi = (x, y) => kiteIn(x, y, 4);
  const charge = {
    boss: s => { ball(s, 32, 27, 8.5, 8.5, m); ball(s, 32, 27, 4.5, 4.5, metal(mix(col, '#fff2c8', .15))); },
    pale: s => fillIf(s, (x, y) => fi(x, y) && x >= 28 && x <= 35, c, x => cyl((x + .5 - 32) / 4)),
    cross: s => fillIf(s, (x, y) => fi(x, y) && ((x >= 28 && x <= 35) || (y >= 19 && y <= 25)), c, (x, y) => (y >= 19 && y <= 25 && !(x >= 28 && x <= 35)) ? (y === 19 ? 4 : y === 25 ? 1 : 3) : cyl((x + .5 - 32) / 4)),
    chevron: s => fillIf(s, (x, y) => { if (!fi(x, y)) return false; const v = y - (20 + Math.abs(x + .5 - 32) * .9); return v >= 0 && v <= 7; }, c, (x, y) => (x < 32 ? 4 : 2)),
    bend: s => fillIf(s, (x, y) => { if (!fi(x, y)) return false; const d = (y - 8) - (x - 10) * 1.05; return d >= -5 && d <= 5; }, c, (x, y) => { const d = (y - 8) - (x - 10) * 1.05; return d < -3 ? 4 : d > 3 ? 1 : 3; }),
    star: s => { const g = GOLD; const pts = []; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? 4.5 : (i % 4 ? 9 : 13); pts.push([32 + Math.cos(a) * r, 27 + Math.sin(a) * r]); } s.poly(pts, g); ball(s, 32, 27, 3.5, 3.5, g); },
    sun: s => { const g = ramp('#fff2b0', { gl: .9 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = 32 + Math.cos(a) * 12, y = 27 + Math.sin(a) * 12; s.poly([[32 + Math.cos(a - .2) * 7, 27 + Math.sin(a - .2) * 7], [x, y], [32 + Math.cos(a + .2) * 7, 27 + Math.sin(a + .2) * 7]], g); } ball(s, 32, 27, 7, 7, g); }
  };
  return layers(
    s => { fillIf(s, (x, y) => kiteIn(x, y) && !fi(x, y), m, (x, y) => { const d = x + .5 - 32; if (y < kiteTop(x) + 4) return d < 4 ? 4 : 3; return d < 0 ? (y < 40 ? 3 : 2) : 1; });
      for (let y = 6; y <= 56; y++) for (let x = 0; x < N; x++) if (kiteIn(x, y) && !fi(x, y) && fi(x + 1, y) && x < 32) s.tone(x, y, m, 4);
      if (T >= 1) for (const [x, y] of [[10, 7], [30, 4], [8, 28], [16, 46], [26, 55]]) { rivet(s, x, y, m); if (x !== 30) rivet(s, mirror(x) - 1, y, m); } },
    s => { fillIf(s, fi, f, (x, y) => { const nx = (x + .5 - 32) / 20; return y <= 11 ? 3 : nx < -.55 ? 3 : nx > .45 ? 1 : 2; });
      if (t === 'starmetal' || t === 'voidsteel') each((x, y) => { if (fi(x, y) && hash(x, y, 7) < .035) s.fix(x, y, t === 'starmetal' ? (hash(x, y, 3) < .5 ? '#ffffff' : STAR_G) : '#3a2a5a'); }); },
    charge[K.charge],
    t === 'voidsteel' && flat(s => { for (let i = 0; i < 34; i++) { const x = 10 + i, y = Math.round(8 + i * 1.05); if (fi(x, y) && i % 4 !== 3) s.fix(x, y, VOID_G); } }),
    TIER_GEM[t] && !['star', 'sun'].includes(K.charge) && gemL(32, 27, 2.6, TIER_GEM[t]),
    K.charge === 'sun' && flat(s => { s.fix(30, 25, '#ffffff'); s.fix(31, 25, '#ffffff'); s.fix(30, 26, '#fff8d8'); if (t === 'astral') for (const [x, y] of [[16, 12], [47, 14], [20, 40], [44, 38]]) sparkle(s, x, y, '#c8b0ff', 1); }),
    K.charge === 'star' && gemL(32, 27, 2.2, TIER_GEM.rune)
  );
}

/* ================= leather: four hides ================= */
const HIDE = { leather: 'plain', frost: 'fur', bog: 'scale', drake: 'drake' };
const HIDE_COL = { leather: '#b08a5e', frost: '#a8c8e0', bog: '#6f9f6a', drake: '#58c27e' };
function coif(kind, col) {
  const h = hide(col), inner = ramp(mix(col, '#140c14', .72)), F = kind === 'fur' ? FUR() : null, cx = 32;
  const head = (x, y) => y <= 34 && inE(x, y, cx, 31, 19, 24);
  const mhw = y => 19 + (y - 30) * .3;
  const mantle = (x, y) => y > 30 && y <= 55 - ((x + .5 - cx) / 26) ** 2 * 3 && Math.abs(x + .5 - cx) <= mhw(y);
  const hole = (x, y) => inE(x, y, cx, 33, 10.5, 12.5);
  const scaled = kind === 'scale' || kind === 'drake';
  return layers(
    kind === 'drake' && (s => { const horn = ramp('#e8dcb8'); for (const sd of [-1, 1]) for (let i = 0; i <= 12; i++) { const u = i / 12; ball(s, cx + sd * (14 + u * 9), 16 - u * 13 + u * u * 3, 3.6 - u * 2.4, 3.6 - u * 2.4, horn); } }),
    s => { fillIf(s, (x, y) => head(x, y) || mantle(x, y), h, (x, y) => y <= 34 ? lit((x + .5 - cx) / 19, (y + .5 - 31) / 24) : soft((x + .5 - cx) / mhw(y)) - (y > 50 ? 1 : 0) || 1);
      stitch(s, h, linePts(31, 8, 31, 20)); stitch(s, h, linePts(32, 8, 32, 20), 3);                                         /* the crown seam */
      for (let x = 10; x <= 53; x += 3) { const y = Math.round(52 - ((x + .5 - cx) / 26) ** 2 * 3); s.tone(x, y, h, 1); s.tone(x + 1, y, h, 1); }   /* hem stitches */
      for (const sd of [-1, 1]) stitch(s, h, linePts(cx + sd * 13, 26, cx + sd * 18, 50), 1, 2, 2);                    /* side seams */
      if (scaled) scales(s, h, (x, y) => !hole(x, y) && !(x >= 30 && x <= 33 && y < 22), kind === 'drake');
      s.tone(20, 15, h, 4); s.tone(21, 14, h, 4); s.tone(19, 17, h, 4); },
    s => { fillIf(s, hole, inner, (x, y) => y < 28 ? 1 : (x + .5 - cx) > 4 ? 1 : 2); },
    F && (s => { const pts = []; for (let a = 0; a < 22; a++) { const u = a / 22 * Math.PI * 2; pts.push([cx - .5 + Math.cos(u) * 12, 33 + Math.sin(u) * 13.5]); } fluff(s, F, pts);
      const hem = []; for (let x = 8; x <= 55; x += 4) hem.push([x, 53 - ((x + .5 - cx) / 26) ** 2 * 3]); fluff(s, F, hem, 3, 2.6); }),
    kind === 'plain' && flat(s => { for (let i = 0; i < 5; i++) { s.fix(29 + i, 46 + i, LACE); s.fix(34 - i, 46 + i, LACE); } s.fix(30, 51, '#b8a888'); s.fix(33, 51, '#b8a888'); s.fix(29, 52, LACE); s.fix(34, 52, LACE); }),
    kind === 'drake' && (s => { const sp = ramp(mix(col, '#1a1838', .4)); s.poly([[29, 13], [32, 5], [35, 13]], sp); s.poly([[29, 20], [32, 14], [35, 20]], sp); })
  );
}
function jerkin(kind, col, o = {}) {
  const h = hide(col), sl = hide(mix(col, '#1a1838', .1)), lin = ramp(mix(col, '#140c14', .7)), F = kind === 'fur' ? FUR() : null, cx = 32;
  const hw = y => y < 14 ? 0 : y < 19 ? 12 + (y - 14) * 1.2 : y < 38 ? 18 - (y - 19) * .1 : 16 + (y - 38) * .15;
  const vneck = (x, y) => y < 26 && Math.abs(x + .5 - cx) < 8 - (y - 14) * .62;
  const body = (x, y) => y >= 14 && y <= 54 && Math.abs(x + .5 - cx) <= hw(y) && !vneck(x, y);
  const scaled = kind === 'scale' || kind === 'drake';
  return layers(
    s => { for (const sd of [-1, 1]) { const P = [[cx + sd * 14, 15], [cx + sd * 25, 22], [cx + sd * 28, 36], [cx + sd * 20, 37], [cx + sd * 17, 27]]; s.poly(P, sl); }
      each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, sl, x < 32 ? (x < 9 || y < 21 ? 3 : 2) : (x > 54 ? 1 : 2)); });
      for (const sd of [-1, 1]) stitch(s, sl, linePts(cx + sd * 20, 35, cx + sd * 27, 34), 1); },
    s => { fillIf(s, body, h, (x, y) => { const st = soft((x + .5 - cx) / hw(y)); return y < 18 && x < 32 ? 3 : y > 51 ? Math.max(1, st - 1) : st; });
      for (let x = 15; x <= 48; x += 3) { s.tone(x, 51, h, 1); s.tone(x + 1, 51, h, 1); }
      if (scaled) scales(s, h, x => x < 29 || x > 34, kind === 'drake');
      s.tone(22, 16, h, 4); s.tone(21, 17, h, 4); s.tone(23, 16, h, 4); },
    s => fillIf(s, (x, y) => body(x, y) && x >= 30 && x <= 33 && y >= 25 && y <= 52, lin, x => x === 33 ? 1 : 2),
    flat(s => { for (let y = 27; y <= 49; y += 4) { for (let i = 0; i <= 4; i++) { s.fix(29 + i, y + Math.round(i / 2), LACE); s.fix(34 - i, y + Math.round(i / 2), i > 2 ? '#c8bc9c' : LACE); } }
      s.fix(29, 52, LACE); s.fix(29, 53, '#c8bc9c'); s.fix(34, 52, LACE); s.fix(34, 53, '#c8bc9c'); }),
    kind === 'plain' && (s => { for (const sd of [-1, 1]) { const x0 = sd < 0 ? 18 : 37; s.rect(x0, 38, 9, 4, STRAP); } }),
    kind === 'plain' && (s => { const b = metal('#c8963e'); for (const x of [22, 41]) ball(s, x, 41, 1.5, 1.5, b); s.fix(21, 40, '#fff0a0'); s.fix(40, 40, '#fff0a0'); }),
    F && (s => { const c = []; for (let i = 0; i <= 8; i++) { c.push([cx - 8 + i * .2 - 2, 14 + i * 1.4]); c.push([cx + 8 - i * .2 + 1, 14 + i * 1.4]); } for (let x = 13; x <= 50; x += 5) c.push([x, 14 + Math.abs(x + .5 - cx) * .1 - 1]);
      fluff(s, F, c); const h2 = []; for (let x = 15; x <= 49; x += 4) h2.push([x, 54]); fluff(s, F, h2, 3, 2.4); const cf = []; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) cf.push([cx + sd * (21 + i * 3), 36]); fluff(s, F, cf, 2.6, 2.4); }),
    kind === 'drake' && (s => { const sp = ramp(mix(col, '#1a1838', .4)); for (const sd of [-1, 1]) for (const [dx, y, hh] of [[16, 15, 7], [21, 17, 6], [25, 21, 5]]) { const x = cx + sd * dx; s.poly([[x - 2, y + 1], [x + sd * 2, y - hh], [x + 2, y + 1]], sp); } }),
    o.top
  );
}
function chaps(kind, col) {
  const h = hide(col), F = kind === 'fur' ? FUR() : null, cx = 32, legC = [23, 40];
  const legHW = y => 8.4 + (y - 20) * .04;
  const leg = (x, y) => y >= 13 && y <= 57 && (y < 22 ? Math.abs(x + .5 - cx) <= 17 : legC.some(c => Math.abs(x + .5 - (c + .5)) <= legHW(y)));
  return layers(
    s => { fillIf(s, leg, h, (x, y) => { if (y < 22) return y === 13 ? 3 : soft((x + .5 - cx) / 17); const c = x < 32 ? legC[0] : legC[1]; return soft((x + .5 - (c + .5)) / legHW(y)) - (y > 54 ? 1 : 0) || 1; });
      for (const c of legC) { const sd = c < 32 ? -1 : 1; for (let y = 16; y <= 54; y += 4) { const x = Math.round(c + .5 + sd * (legHW(y) - 1.5)); s.tone(x, y, h, 1); s.tone(x, y + 1, h, 1); }
        stitch(s, h, linePts(c - sd * 5, 22, c - sd * 5, 55), 1, 2, 2); }
      if (kind === 'scale' || kind === 'drake') scales(s, h, null, kind === 'drake');
      s.tone(17, 15, h, 4); s.tone(16, 16, h, 4); s.tone(18, 15, h, 4); },
    s => { fillIf(s, (x, y) => y >= 8 && y <= 12 && Math.abs(x + .5 - cx) <= 18, STRAP, (x, y) => y === 8 ? 3 : y === 12 ? 1 : 2); for (const x of [17, 46]) { s.rect(x, 12, 2, 4, STRAP); } },
    flat(s => { for (let y = 8; y <= 12; y++) for (let x = 29; x <= 34; x++) if (x === 29 || x === 34 || y === 8 || y === 12) s.fix(x, y, y === 8 || x === 29 ? '#fff0a0' : '#b8862a'); s.fix(31, 10, '#f2c84a'); s.fix(32, 10, '#f2c84a');
      for (const c of legC) { const sd = c < 32 ? -1 : 1; for (let y = 24; y <= 52; y += 5) { const x = Math.round(c + .5 + sd * (legHW(y) - .5)); s.fix(x, y, LACE); s.fix(x - sd, y + 1, LACE); s.fix(x, y + 2, LACE); } } }),
    kind === 'plain' && (s => { for (const c of legC) for (let x = c - 8; x <= c + 9; x += 2) { const n = 3 + ((x * 7) % 3); for (let j = 0; j < n; j++) s.tone(x, 58 + j, h, j ? 2 : 3); } }),
    F && (s => { const pts = []; for (const c of legC) for (let x = c - 7; x <= c + 8; x += 3.5) { pts.push([x, 54]); pts.push([x + 1.5, 57]); } fluff(s, F, pts); }),
    kind === 'drake' && (s => { const sp = ramp(mix(col, '#1a1838', .4)); for (const c of legC) { const sd = c < 32 ? -1 : 1; for (const y of [28, 36, 44]) { const x = c + .5 + sd * (legHW(y) + .5); s.poly([[x, y - 3], [x + sd * 5, y], [x, y + 3]], sp); } } })
  );
}

/* ================= robes: four dyes, trim that grows with the rank ================= */
const ROBE = { apprentice: 0, adept: 1, mystic: 2, archmage: 3 };
const ROBE_COL = { apprentice: '#7f8cff', adept: '#5f93df', mystic: '#9b87e0', archmage: '#d98ad1' };
const ROBE_TRIM = ['#c8a070', '#e6b84a', '#e6b84a', '#f2d06a'];
const trimOf = rank => rank ? metal(ROBE_TRIM[rank]) : cloth(ROBE_TRIM[0]);
const sashOf = rank => rank >= 2 ? cloth(rank === 3 ? '#b02a4a' : '#e6b84a') : cloth('#c8a070');
function hood(col, rank, o = {}) {
  const c = cloth(col), inner = ramp(o.inner || mix(col, '#0e0a18', .76)), tr = trimOf(rank), cx = 32;
  const head = (x, y) => y <= 34 && inE(x, y, cx, 32, 19, 22);
  const dhw = y => 19 + (y - 30) * .34;
  const drape = (x, y) => y > 30 && y <= 57 - ((x + .5 - cx) / 26) ** 2 * 4 && Math.abs(x + .5 - cx) <= dhw(y);
  const hole = (x, y) => inE(x, y, cx, 35, 10, 12);
  return layers(
    s => { s.poly([[20, 20], [27, 10], [38, 3], [48, 0], [46, 5], [43, 14], [42, 22]], c); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, c, y < 6 ? 3 : x > 40 ? 1 : 2); }); },
    s => { fillIf(s, (x, y) => head(x, y) || drape(x, y), c, (x, y) => y <= 34 ? lit((x + .5 - cx) / 19, (y + .5 - 32) / 22) : soft((x + .5 - cx) / dhw(y)));
      for (const [x0, y0, x1, y1] of [[17, 38, 12, 54], [21, 44, 19, 56], [46, 38, 51, 54], [42, 44, 44, 56]]) for (const [x, y] of linePts(x0, y0, x1, y1)) if (s.at(x, y)) { s.tone(x, y, c, 1); if (s.at(x - 1, y)) s.tone(x - 1, y, c, 3); }
      if (rank >= 3 || o.hem) for (let x = 0; x < N; x++) for (let y = 50; y < 60; y++) if (drape(x, y) && !drape(x, y + 1)) { s.tone(x, y, tr, x < 32 ? 3 : 2); if (drape(x, y - 1)) s.tone(x, y - 1, tr, x < 32 ? 4 : 3); } },
    s => fillIf(s, (x, y) => inE(x, y, cx, 35, 12.6, 14.4) && !hole(x, y), tr, (x, y) => { const nx = x + .5 - cx, ny = y + .5 - 35; return nx + ny < -8 ? 4 : nx + ny > 6 ? 1 : 3; }),
    s => fillIf(s, hole, inner, (x, y) => y < 30 ? 1 : (x + .5 - cx) > 5 ? 1 : 2),
    flat(s => { if (o.night) { for (const [x, y, k] of [[26, 33, '#fff6c0'], [36, 30, '#ffffff'], [33, 40, '#c8d8ff'], [28, 41, '#fff6c0'], [38, 37, '#c8b0ff'], [31, 28, '#ffffff']]) s.fix(x, y, k); sparkle(s, 31, 35, '#fff6c0', 1); return; }
      for (const x of [27, 36]) { s.fix(x, 35, '#f4e8c8'); s.fix(x + 1, 35, '#f4e8c8'); s.fix(x, 36, '#b8a888'); } }),
    rank === 1 && (s => s.poly([[43, 3], [48, 0], [47, 5]], GOLD)),
    rank >= 2 && flat(s => { const k = mix(ROBE_TRIM[rank], '#ffffff', .3); sparkle(s, 18, 44, k, 2); sparkle(s, 45, 47, k, 1); s.fix(14, 40, '#fff2c8'); s.fix(49, 40, '#fff2c8'); sparkle(s, 33, 12, k, 2); }),
    (rank >= 3 || o.gem) && gemL(cx, 21, 2.2, o.gem || '#5ad8ff'),
    o.top
  );
}
function robeTop(col, rank) {
  const c = cloth(col), sl = cloth(mix(col, '#1a1838', .12)), tr = trimOf(rank), sash = sashOf(rank), cx = 32;
  const hw = y => y < 12 ? 0 : y < 17 ? 10 + (y - 12) * 1.3 : 16.5 + (y - 17) * .07;
  const body = (x, y) => y >= 12 && y <= 58 && Math.abs(x + .5 - cx) <= hw(y);
  return layers(
    s => { for (const sd of [-1, 1]) s.poly([[cx + sd * 13, 13], [cx + sd * 25, 20], [cx + sd * 30, 44], [cx + sd * 19, 46], [cx + sd * 16, 28]], sl);
      each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, sl, x < 32 ? (x < 6 || y < 20 ? 3 : 2) : (x > 56 ? 1 : 2)); });
      for (const sd of [-1, 1]) for (const [x, y] of linePts(cx + sd * 21, 26, cx + sd * 24, 44)) s.tone(x, y, sl, 1);
      if (rank) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) for (const [x, y] of linePts(cx + sd * 19, 44 - i, cx + sd * 30, 42 - i)) if (s.at(x, y)) s.tone(x, y, tr, i === 2 ? (x < 32 ? 4 : 3) : 2); },
    s => { fillIf(s, body, c, (x, y) => { const st = soft((x + .5 - cx) / hw(y)); return y < 16 && x < 32 ? 3 : st; });
      for (const [x0, x1] of [[24, 21], [32, 32], [40, 43]]) for (const [x, y] of linePts(x0, 43, x1, 57)) { s.tone(x, y, c, 1); s.tone(x - 1, y, c, 3); }
      if (rank) for (let y = 55; y <= 58; y++) for (let x = 0; x < N; x++) if (body(x, y)) s.tone(x, y, tr, y === 55 ? (x < 32 ? 4 : 3) : y === 58 ? 1 : 2); },
    s => { for (let i = 0; i < 3; i++) { for (const [x, y] of linePts(24 + i, 12, 32, 26 - i)) s.tone(x, y, tr, i === 0 ? 4 : 3); for (const [x, y] of linePts(39 - i, 12, 32, 26 - i)) s.tone(x, y, tr, i === 0 ? 2 : 1); } },
    flat(s => { for (let y = 13; y <= 23; y++) for (let x = 0; x < N; x++) { const d = Math.abs(x + .5 - cx); if (d < (24 - y) * .55 && d < 5.5) s.fix(x, y, mix(col, '#0e0a18', .7)); } }),
    s => { fillIf(s, (x, y) => y >= 38 && y <= 41 && body(x, y), sash, (x, y) => y === 38 ? 3 : y === 41 ? 1 : soft((x + .5 - cx) / 17));
      if (rank === 0) { ball(s, 40, 41, 2, 2, sash); for (const [x, y] of [...linePts(40, 42, 41, 50), ...linePts(42, 42, 44, 49)]) s.tone(x, y, sash, 2); } },
    rank >= 2 && flat(s => { const k = mix(ROBE_TRIM[rank], '#ffffff', .2); sparkle(s, 23, 30, k, 2); sparkle(s, 41, 49, k, 2); s.fix(40, 28, '#fff2c8'); s.fix(36, 33, '#fff2c8'); s.fix(25, 50, '#fff2c8'); s.fix(9, 34, '#fff2c8'); s.fix(54, 30, '#fff2c8'); }),
    rank >= 3 && gemL(cx, 39, 2.4, '#5ad8ff')
  );
}
function robeBottom(col, rank) {
  const c = cloth(col), tr = trimOf(rank), sash = sashOf(rank), cx = 32;
  const hw = y => 15 + (y - 10) * .24;
  const skirt = (x, y) => y >= 10 && y <= 58 - (Math.abs(x + .5 - cx) > 4 ? ((x * 5) % 3 === 0 ? 1 : 0) : 0) && Math.abs(x + .5 - cx) <= hw(y);
  return layers(
    s => { fillIf(s, skirt, c, (x, y) => soft((x + .5 - cx) / hw(y)));
      for (const [x0, x1] of [[22, 15], [27, 25], [32, 32], [37, 39], [42, 49]]) for (const [x, y] of linePts(x0, 17, x1, 56)) { if (!s.at(x, y)) continue; s.tone(x, y, c, 1); if (s.at(x - 1, y)) s.tone(x - 1, y, c, 3); }
      if (rank) for (let y = 54; y <= 58; y++) for (let x = 0; x < N; x++) if (skirt(x, y)) s.tone(x, y, tr, y === 54 ? (x < 32 ? 4 : 3) : y >= 57 ? 1 : 2);
      s.tone(20, 16, c, 4); s.tone(20, 17, c, 4); s.tone(21, 16, c, 4); },
    s => fillIf(s, (x, y) => y >= 7 && y <= 13 && Math.abs(x + .5 - cx) <= 16.5, sash, (x, y) => y === 7 ? 3 : y === 13 ? 1 : soft((x + .5 - cx) / 16.5)),
    rank === 0 && (s => { ball(s, 41, 13, 2.4, 2, sash); for (const [x, y] of [...linePts(40, 15, 39, 26), ...linePts(43, 15, 45, 25)]) s.tone(x, y, sash, 2); ball(s, 39, 27, 1.5, 1.5, sash); ball(s, 45, 26, 1.5, 1.5, sash); }),
    rank >= 2 && flat(s => { const k = mix(ROBE_TRIM[rank], '#ffffff', .2); sparkle(s, 21, 38, k, 2); sparkle(s, 44, 30, k, 1); s.fix(41, 45, '#fff2c8'); s.fix(26, 26, '#fff2c8'); s.fix(36, 50, '#fff2c8'); }),
    rank >= 3 && gemL(cx, 10, 2.4, '#5ad8ff'),
    rank >= 3 && flat(s => { for (let x = 12; x <= 52; x += 5) s.fix(x, 56, '#fff2c8'); })
  );
}

/* ================= wooden shields: nine woods, nine shapes ================= */
const woodOf = log => (A.WOOD && A.WOOD[log]) || { bark: '#7a5236', inner: '#c49158' };
/* plank seams and a grain over what is drawn in w: seams at xs (dark, a lit edge beside), streaks within */
const planks = (s, w, xs, seed = 1) => each((x, y) => { const p = s.at(x, y); if (!p || p.r !== w || p.fix) return;
  if (xs.includes(x)) { s.tone(x, y, w, 1); return; } if (xs.includes(x - 1)) { s.tone(x, y, w, 3); return; }
  if (hash(x, Math.floor((y + x * 5) / 6), seed) < .11) s.tone(x, y, w, 1); });
const nail = (s, x, y, r) => { s.tone(x, y, r, 4); s.tone(x + 1, y, r, 2); s.tone(x, y + 1, r, 1); s.tone(x + 1, y + 1, r, 0); };
const IRON = metal('#8a929c'), ROPE = hide('#c8a070');
const ropeRing = (s, cx, cy, rx, ry, r, n = 60) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.round(cx - .5 + Math.cos(a) * rx), y = Math.round(cy - .5 + Math.sin(a) * ry), k = Math.cos(a) + Math.sin(a); s.tone(x, y, r, i % 3 === 2 ? 1 : k < -.4 ? 4 : k > .6 ? 2 : 3); } };
const WOOD_SHIELD = {
  /* a small woven hazel buckler: rings of withies round a rope-bound grip */
  hazel: () => { const W = woodOf('hazel'), w = hide(colOf('hazel_shield', W.inner)), b = hide(W.bark); return layers(
    s => { ball(s, 32, 33, 23, 23, hide(mix(W.bark, '#1a1838', .1))); },
    s => { ball(s, 32, 33, 20, 20, w); for (let r = 4; r <= 16; r += 4) ropeRing(s, 32, 33, r, r, b, Math.round(r * 6)); for (let a = 0; a < 8; a++) { const u = a * Math.PI / 4; for (const [x, y] of linePts(32, 33, Math.round(32 + Math.cos(u) * 20), Math.round(33 + Math.sin(u) * 20))) if ((x + y) % 2 && s.at(x, y)) s.tone(x, y, w, 1); } },
    s => { ball(s, 32, 33, 6, 6, ROPE); for (let i = 0; i < 4; i++) for (const [x, y] of linePts(27, 30 + i * 2, 37, 32 + i * 2)) if (s.at(x, y)) s.tone(x, y, ROPE, 1); }) },
  /* a round ash shield of planks in an iron rim, an iron boss */
  ash: () => { const W = woodOf('ash'), w = hide(W.inner); return layers(
    s => { ball(s, 32, 32, 26, 26, IRON); },
    s => { ball(s, 32, 32, 23, 23, w, { flat: true }); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, w, soft((x + .5 - 32) / 23) + (y < 16 ? 1 : 0)); }); planks(s, w, [17, 24, 31, 38, 45], 2); for (const [x, y] of [[15, 22], [22, 12], [44, 14], [48, 30], [20, 46], [42, 49]]) nail(s, x, y, IRON); },
    s => { ball(s, 32, 32, 7.5, 7.5, IRON); }, flat(s => { s.fix(29, 29, '#ffffff'); })) },
  /* an oval wicker shield of palm, woven over and under in a rope rim */
  palm: () => { const W = woodOf('palm'), w = hide(colOf('palm_shield', W.inner)), b = hide(W.bark); return layers(
    s => { ball(s, 32, 33, 21, 27, ROPE); },
    s => { ball(s, 32, 33, 18, 24, w, { flat: true }); each((x, y) => { const p = s.at(x, y); if (!p) return; const cell = (Math.floor(x / 4) + Math.floor(y / 4)) % 2, u = x % 4, v = y % 4;
      if (cell) s.tone(x, y, b, v === 0 ? 3 : v === 3 ? 1 : 2); else s.tone(x, y, w, u === 0 ? 3 : u === 3 ? 1 : (x < 24 ? 3 : 2)); }); },
    s => { ball(s, 32, 33, 4, 5, ROPE); }) },
  /* a cedar heater: planks under an iron top band, resin beading at the knots */
  cedar: () => { const W = woodOf('cedar'), w = hide(colOf('cedar_shield', W.inner)); const shape = (x, y) => y >= 6 && y <= 58 && Math.abs(x + .5 - 32) <= (y < 30 ? 23 : 23 * Math.sqrt(Math.max(0, 1 - ((y - 30) / 29) ** 2))); return layers(
    s => { fillIf(s, shape, w, (x, y) => soft((x + .5 - 32) / 23)); planks(s, w, [18, 25, 32, 39, 46], 3); },
    s => { fillIf(s, (x, y) => shape(x, y) && y <= 11, IRON, (x, y) => y === 6 ? 4 : y === 11 ? 1 : cyl((x + .5 - 32) / 23)); for (const x of [12, 22, 41, 51]) nail(s, x, 8, IRON); },
    s => fillIf(s, (x, y) => shape(x, y) && Math.abs(x + .5 - 32) <= 2 && y > 11, IRON, x => x < 32 ? 3 : 1),
    flat(s => { for (const [x, y] of [[21, 22], [42, 34], [27, 45]]) { s.fix(x, y, W.resin || '#f0b040'); s.fix(x, y + 1, '#c88a20'); s.fix(x - 1, y, '#ffe0a0'); } })) },
  /* a tall pine tower shield: long planks bound by two iron bands */
  pine: () => { const W = woodOf('pine'), w = hide(colOf('pine_shield', W.inner)); const shape = (x, y) => y >= 3 && y <= 61 && x >= 14 && x <= 49 && !(y < 5 && (x < 16 || x > 47)); return layers(
    s => { fillIf(s, shape, w, (x, y) => soft((x + .5 - 32) / 18)); planks(s, w, [20, 26, 32, 38, 44], 4); for (const [x, y] of [[23, 30], [41, 44]]) { ball(s, x, y, 2, 1.5, hide(W.cone || W.bark), { flat: true }); } },
    s => { for (const y0 of [10, 50]) fillIf(s, (x, y) => shape(x, y) && y >= y0 && y <= y0 + 3, IRON, (x, y) => y === y0 ? (x < 32 ? 4 : 3) : y === y0 + 3 ? 1 : 2); for (const y of [11, 51]) for (const x of [16, 29, 34, 46]) nail(s, x, y, IRON); }) },
  /* a mangrove ward: an oval of root-wood with ropes crossed over it */
  mangrove: () => { const W = woodOf('mangrove'), w = hide(colOf('mangrove_shield', W.inner)), b = hide(W.bark); return layers(
    s => { ball(s, 32, 33, 20, 27, b); },
    s => { ball(s, 32, 33, 17, 24, w, { flat: true }); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, w, soft((x + .5 - 32) / 17)); }); for (let k = 0; k < 6; k++) { let x = 20 + k * 5; for (let y = 12; y < 56; y++) { x += Math.round(Math.sin((y + k * 7) / 5) * .6); if (s.at(x, y)) s.tone(x, y, w, 1); } } },
    s => { for (let i = 0; i < 3; i++) { for (const [x, y] of linePts(18 + i, 14, 45 + i, 52)) s.tone(x, y, ROPE, i === 0 ? 4 : i === 2 ? 1 : 3); for (const [x, y] of linePts(45 - i, 14, 18 - i, 52)) s.tone(x, y, ROPE, i === 0 ? 3 : i === 2 ? 1 : 2); } },
    s => ball(s, 32, 33, 4, 4, b)) },
  /* a cinderbark shield: a charred heater with embers still glowing in its cracks */
  cinderbark: () => { const W = woodOf('cinderbark'), b = hide(colOf('cinderbark_shield', W.bark)), w = hide(W.inner);
    const outer = (x, y) => y >= 5 && y <= 60 && Math.abs(x + .5 - 32) <= (y < 26 ? 25 - (y < 9 ? (9 - y) * .6 : 0) : 25 * Math.sqrt(Math.max(0, 1 - ((y - 26) / 34) ** 2)));
    const inner = (x, y) => y >= 12 && y <= 52 && Math.abs(x + .5 - 32) <= (y < 28 ? 17 : 17 * Math.sqrt(Math.max(0, 1 - ((y - 28) / 24) ** 2))); return layers(
    s => { fillIf(s, outer, b, (x, y) => soft((x + .5 - 32) / 25) + (y < 9 ? 1 : 0)); each((x, y) => { if (outer(x, y) && hash(x, y, 9) < .08) s.tone(x, y, b, hash(x, y, 4) < .5 ? 3 : 0); }); },
    s => { fillIf(s, inner, w, (x, y) => soft((x + .5 - 32) / 17)); planks(s, w, [24, 32, 40], 5); },
    flat(s => { for (const [x0, y0, x1, y1] of [[26, 16, 30, 26], [30, 26, 28, 34], [36, 20, 39, 30], [39, 30, 36, 40], [31, 38, 33, 46]]) for (const [x, y] of linePts(x0, y0, x1, y1)) { s.fix(x, y, '#ffb04a'); s.fix(x + 1, y, '#e8603a'); }
      for (const [x, y] of [[29, 25], [38, 29], [32, 44]]) { s.fix(x, y, '#fff0a0'); } for (const [x, y] of [[11, 14], [52, 20], [16, 44], [47, 40], [30, 7]]) { s.fix(x, y, '#ff7a3a'); s.fix(x + 1, y, '#ffb04a'); } })) },
  /* a windpine aegis: a six-sided shield with a silver wind swirl */
  windpine: () => { const W = woodOf('windpine'), w = hide(colOf('windpine_shield', W.inner)), sw = metal('#eef4fa'); const P = [[32, 3], [56, 15], [54, 47], [32, 61], [10, 47], [8, 15]]; return layers(
    s => { s.poly(P, hide(W.bark)); },
    s => { s.poly(P.map(([x, y]) => [32 + (x - 32) * .84, 32 + (y - 32) * .84]), w); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, w, soft((x + .5 - 32) / 20)); }); planks(s, w, [21, 32, 43], 6); },
    s => { for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 3.2, r = 2 + i * .32, x = Math.round(32 + Math.cos(a) * r), y = Math.round(32 + Math.sin(a) * r); s.tone(x, y, sw, i % 6 < 3 ? 4 : 3); s.tone(x + 1, y, sw, 3); s.tone(x, y + 1, sw, 2); } },
    flat(s => { s.fix(31, 31, '#ffffff'); sparkle(s, 45, 14, '#ffffff', 1); })) },
  /* a wraithbark bulwark: a tall pale shield with a rounded head, a rope band and wisps caught in the grain */
  wraithbark: () => { const W = woodOf('wraithbark'), w = hide(colOf('wraithbark_shield', W.inner)); const shape = (x, y) => y <= 60 && Math.abs(x + .5 - 32) <= 21 && (y >= 16 || inE(x, y, 32, 16, 21, 13)); return layers(
    s => { fillIf(s, shape, w, (x, y) => y < 12 ? (x < 32 ? 3 : 2) : soft((x + .5 - 32) / 21)); planks(s, w, [18, 25, 32, 39, 46], 8); },
    s => { fillIf(s, (x, y) => shape(x, y) && y >= 30 && y <= 34, ROPE, (x, y) => y === 30 ? 3 : y === 34 ? 1 : (x % 3 === 0 ? 1 : 2)); },
    flat(s => { for (const [x, y] of [[20, 18], [41, 22], [26, 44], [43, 50], [35, 12]]) { s.fix(x, y, W.wisp || '#e0e8ff'); s.fix(x + 1, y - 1, '#ffffff'); s.fix(x + 2, y - 1, W.wisp || '#e0e8ff'); s.fix(x - 1, y + 1, '#c8d0f0'); } })) }
};

/* ================= the named pieces: one design each ================= */
/* a crown seen a little from above: the band between two arcs, its back rim inside, points rising from the front */
function crown(o) {
  const m = o.m, b = o.band || m, cx = 32, top = 38, rx = 24, ry = 6, h = 13, tl = x => o.tilt ? (x - cx) * o.tilt : 0;
  const arc = x => { const nx = (x + .5 - cx) / rx; return Math.abs(nx) > 1 ? null : ry * Math.sqrt(1 - nx * nx); };
  const front = (x, y) => { const e = arc(x); if (e == null) return false; const y0 = top + e + tl(x); return y >= y0 - 1 - (o.dent ? o.dent(x) : 0) && y <= y0 + h; };
  return layers(
    s => each((x, y) => { const e = arc(x); if (e == null) return; if (y >= top - e - 4 + tl(x) && y < top + e + tl(x)) s.tone(x, y, b, y < top - e + tl(x) ? 2 : 1); }),
    s => { for (const [px, py, bw] of o.points) s.poly([[px - bw, top + 6], [px, py], [px + bw, top + 6]], m); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, m, Math.min(4, soft((x + .5 - cx) / rx) + (y < 20 ? 1 : 0))); }); },
    s => { fillIf(s, front, b, x => cyl((x + .5 - cx) / rx));
      each((x, y) => { if (front(x, y) && !front(x, y - 1)) { s.tone(x, y, b, x < 32 ? 4 : 3); if (front(x, y + 1)) s.tone(x, y + 1, b, 3); } else if (front(x, y) && !front(x, y + 1)) s.tone(x, y, b, 1); }); },
    ...o.over
  );
}
const NAMED = {
  /* the Hollow Crown: violet metal cracked through, cold light at the tips, teal and rose stones */
  hollow_crown: () => { const m = metal(colOf('hollow_crown', '#b08aff')), b = metal('#7a58c0');
    return crown({ m, band: b, points: [[32, 6, 6], [21, 16, 5], [43, 16, 5], [11, 24, 4.5], [53, 24, 4.5]], over: [
      gemL(32, 50, 2.6, '#e84a8a', metal('#d8c8ff')), gemL(18, 49, 2.2, '#4ad8c8', metal('#d8c8ff')), gemL(46, 49, 2.2, '#4ad8c8', metal('#d8c8ff')),
      flat(s => { for (const [x0, y0, x1, y1] of [[44, 14, 41, 24], [41, 24, 45, 33], [45, 33, 42, 42], [42, 42, 44, 52]]) for (const [x, y] of linePts(x0, y0, x1, y1)) { s.fix(x, y, '#2a1a4a'); s.fix(x + 1, y, '#5a40a0'); }
        for (const [x, y] of [[32, 6], [21, 16], [43, 16], [11, 24], [53, 24]]) sparkle(s, x, y - 1, '#a0f0ff', 2, '#e8ffff'); })] }); },
  /* the Squeak's crown: bent tin, one point folded over, glass jewels, a rat's tail wound round it */
  squeaks_crown: () => { const m = metal(colOf('squeaks_crown', '#e8c860')), tail = ramp('#d89a9a');
    return crown({ m, tilt: .06, dent: x => (x > 22 && x < 30 ? 2 : 0), points: [[33, 12, 5], [22, 20, 4.5], [44, 14, 4.5], [12, 26, 4], [55, 25, 4]], over: [
      s => s.poly([[42, 16], [50, 12], [52, 16], [46, 20]], m),
      flat(s => { for (const [x, y] of [[24, 42], [25, 43], [27, 43], [28, 44]]) s.fix(x, y, m.out); s.fix(25, 44, m.lo); s.fix(26, 44, m.lo); }),
      gemL(20, 50, 2.4, '#c8302a', m), gemL(40, 52, 2.4, '#3a7ac8', m),
      s => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([Math.round(8 + u * 50 + Math.sin(u * 9) * 2), Math.round(46 + Math.sin(u * Math.PI * 2.2) * 4 + u * 3)]); } for (const [x, y] of pts) { s.tone(x, y, tail, 3); s.tone(x, y + 1, tail, 2); }
        for (const [x, y] of linePts(58, 52, 61, 46)) s.tone(x, y, tail, 2); s.tone(61, 45, tail, 3); s.tone(60, 44, tail, 3); for (let i = 0; i < 40; i += 4) { const [x, y] = pts[i]; s.tone(x, y + 1, tail, 1); } }] }); },
  /* Grubnash's war-helm: a dented green pot helm, tusk horns, a hide band fringed with teeth */
  chief_helm: () => { const m = metal(colOf('chief_helm', '#8fbf6a')), bone = ramp('#efe2c4', { lo: .2 }), band = hide('#6a4a2e'), cx = 32;
    return layers(
      s => { for (const sd of [-1, 1]) for (let i = 0; i <= 14; i++) { const u = i / 14; ball(s, cx + sd * (16 + u * 12), 32 - u * 22 + u * u * 6, 4.2 - u * 3.2, 4.2 - u * 3.2, bone); } },
      s => { fillIf(s, (x, y) => y <= 40 && inE(x, y, cx, 40, 20, 28), m, (x, y) => lit((x + .5 - cx) / 20, (y + .5 - 36) / 26));
        for (const [x0, y0, x1, y1] of [[38, 20, 43, 26], [24, 30, 27, 33]]) for (const [x, y] of linePts(x0, y0, x1, y1)) { s.tone(x, y, m, 1); s.tone(x - 1, y - 1, m, 4); }   /* dents */
        for (let a = 0; a < 9; a++) { const u = -Math.PI + .3 + a * (Math.PI - .6) / 8; rivet(s, Math.round(cx + Math.cos(u) * 17), Math.round(37 + Math.sin(u) * 22), m); } },
      s => { fillIf(s, (x, y) => y >= 38 && y <= 45 && Math.abs(x + .5 - cx) <= 21, band, (x, y) => y === 38 ? 3 : y === 45 ? 1 : soft((x + .5 - cx) / 21)); stitch(s, band, linePts(12, 41, 51, 41), 1, 2, 2); },
      s => { for (let x = 13; x <= 49; x += 5) s.poly([[x - .5, 45], [x + 1.5, 50], [x + 3.5, 45]], bone); }); },
  /* the Warden's greathelm: a flat-topped bucket helm, a cross of reinforcing bands, a blue plume */
  wardens_greathelm: () => { const m = metal(colOf('wardens_greathelm', '#7a8aa0')), pl = cloth('#3f6fd6'), cx = 32, shape = (x, y) => y <= 56 && Math.abs(x + .5 - cx) <= 18 && (y >= 14 || inE(x, y, cx, 14, 18, 5));
    return layers(
      s => { for (let i = 0; i < 7; i++) ball(s, cx - 1 + i * 1.6, 8 - i * .6 + (i > 4 ? (i - 4) * 2 : 0), 4.6 - i * .3, 4 - i * .3, pl); },
      s => { fillIf(s, shape, m, (x, y) => y < 14 ? (x < 32 ? 4 : 3) : y >= 52 ? Math.max(1, cyl((x + .5 - cx) / 18) - 1) : cyl((x + .5 - cx) / 18)); for (let x = 14; x <= 49; x++) s.tone(x, 51, m, 1); },
      s => { fillIf(s, (x, y) => shape(x, y) && ((x >= 30 && x <= 33 && y >= 11) || (y >= 22 && y <= 25)), m, (x, y) => (y >= 22 && y <= 25 && !(x >= 30 && x <= 33)) ? (y === 22 ? 4 : y === 25 ? 1 : 3) : (x === 30 ? 3 : x === 31 ? 4 : x === 32 ? 2 : 1));
        for (const [x, y] of [[17, 23], [45, 23], [31, 14], [31, 46]]) rivet(s, x, y, m); },
      flat(s => { for (let x = 15; x <= 48; x++) if (x < 29 || x > 34) { s.fix(x, 28, '#0a0810'); s.fix(x, 29, DARK); s.tone(x, 30, m, 4); }
        for (const sd of [-1, 1]) for (const [dx, dy] of [[6, 38], [9, 38], [7, 41], [10, 41], [8, 44]]) { const x = sd < 0 ? cx - 1 - dx : cx + dx; s.fix(x, dy, DARK); s.tone(x, dy + 1, m, 3); } })); },
  /* the stargazer's hood: night inside instead of a face, a fallen star on the peak */
  stargazer_hood: () => hood(colOf('stargazer_hood', '#b8a8f0'), 1, { inner: '#1a1a48', night: true, gem: '#4a7fe0', hem: true,
    top: flat(s => { sparkle(s, 47, 2, '#fff6c0', 2); s.fix(14, 30, '#fff6c0'); s.fix(50, 36, '#ffffff'); s.fix(44, 22, '#fff6c0'); }) }),
  /* the Thornback buckler: a round of stretched hide, a ring of thorns, a dark boss */
  thornback_buckler: () => { const sh = hide(colOf('thornback_buckler', '#c87a5a')), th = ramp('#e8c8a8'), b = metal('#8a4a3a');
    return layers(
      s => { for (let a = 0; a < 12; a++) { const u = a * Math.PI / 6 + Math.PI / 12, bx = 32 + Math.cos(u) * 19, by = 33 + Math.sin(u) * 19, tx = 32 + Math.cos(u) * 29, ty = 33 + Math.sin(u) * 29, px = -Math.sin(u) * 3.4, py = Math.cos(u) * 3.4; s.poly([[bx + px, by + py], [tx, ty], [bx - px, by - py]], th); } },
      s => { ball(s, 32, 33, 21, 21, sh); for (let i = 0; i < 6; i++) { const u = i * Math.PI / 3; stitch(s, sh, linePts(Math.round(32 + Math.cos(u) * 8), Math.round(33 + Math.sin(u) * 8), Math.round(32 + Math.cos(u) * 19), Math.round(33 + Math.sin(u) * 19)), 1, 2, 1); }
        for (let i = 0; i < 70; i++) { const u = i / 70 * Math.PI * 2, x = Math.round(31.5 + Math.cos(u) * 17.5), y = Math.round(32.5 + Math.sin(u) * 17.5); if (i % 3 !== 2) s.tone(x, y, sh, 1); } },
      s => { ball(s, 32, 33, 7, 7, b); }, flat(s => { s.fix(29, 30, '#ffd8c8'); })); },
  /* Rimebeard's bulwark: a great round shield rimed with frost, icicles hanging from its rim */
  rimebeards_bulwark: () => { const m = metal(colOf('rimebeards_bulwark', '#a8d0e8')), rim = metal('#6a7e90'), ice = ramp('#eef8ff', { gl: .9 });
    return layers(
      s => { ball(s, 32, 30, 27, 27, rim); for (let i = 0; i < 16; i++) { const u = i / 16 * Math.PI * 2; rivet(s, Math.round(31.5 + Math.cos(u) * 25), Math.round(29.5 + Math.sin(u) * 25), rim); } },
      s => { ball(s, 32, 30, 22.5, 22.5, m); for (let i = 0; i < 8; i++) { const u = i * Math.PI / 4; for (const [x, y] of linePts(32, 30, Math.round(32 + Math.cos(u) * 22), Math.round(30 + Math.sin(u) * 22))) if (s.at(x, y) && Math.hypot(x - 32, y - 30) > 7) s.tone(x, y, m, 1); } },
      s => { ball(s, 32, 30, 7, 7, rim); },
      s => { for (const [x, y0, l] of [[14, 50, 6], [20, 54, 8], [27, 56, 5], [35, 56, 7], [42, 54, 6], [48, 50, 7]]) s.poly([[x - 2, y0], [x + .5, y0 + l], [x + 3, y0]], ice); },
      flat(s => { for (const [x, y] of [[18, 18], [24, 13], [40, 16], [46, 25], [22, 38], [42, 40], [36, 22]]) sparkle(s, x, y, '#cfeaff', 1, '#ffffff'); s.fix(29, 27, '#ffffff'); })); },
  /* the Tidewalker greaves: shark-hide legs, pale belly down the inside, fins at the calves, steel at waist and feet */
  tidewalker_greaves: () => { const h = hide(colOf('tidewalker_greaves', '#5a9ab8')), m = metal('#c0ccd4'), belly = hide('#d8e4ea');
    return legs({ m: h, w: m, k: m, T: 1,
      behind: s => { for (const c of [23, 40]) { const sd = c < 32 ? -1 : 1, x = c + .5 + sd * 8; s.poly([[x, 40], [x + sd * 8, 47], [x + sd * 2, 49], [x, 52]], h); } },
      legFx: (s, leg) => { for (const c of [23, 40]) { const sd = c < 32 ? 1 : -1; for (let y = 20; y <= 52; y++) for (let k = 1; k <= 3; k++) { const x = Math.round(c + .5 + sd * (8.6 - (y - 20) * .065 - k)); if (leg(x, y)) s.tone(x, y, belly, k === 3 ? 1 : (y % 3 ? 2 : 3)); } } },
      top: flat(s => { for (const [x, y] of [[19, 24], [37, 26], [20, 48], [38, 47]]) { s.fix(x, y, '#8ac8e0'); s.fix(x + 1, y, '#8ac8e0'); } }) }); },
  /* the salamander coat: a long orange hide coat spotted with gold, a dark seam, brass toggles */
  salamander_coat: () => { const h = hide(colOf('salamander_coat', '#e0703a')), d = hide('#7a3a1a'), cx = 32;
    const hw = y => y < 12 ? 0 : y < 17 ? 11 + (y - 12) * 1.3 : y < 36 ? 17.5 - (y - 17) * .08 : 16 + (y - 36) * .3;
    const body = (x, y) => y >= 12 && y <= 60 && Math.abs(x + .5 - cx) <= hw(y);
    return layers(
      s => { for (const sd of [-1, 1]) s.poly([[cx + sd * 14, 13], [cx + sd * 24, 18], [cx + sd * 29, 44], [cx + sd * 22, 45], [cx + sd * 17, 26]], h); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, h, x < 32 ? 2 : 1); }); for (const sd of [-1, 1]) s.rect(sd < 0 ? cx - 29 : cx + 22, 41, 7, 4, d); },
      s => { fillIf(s, body, h, (x, y) => soft((x + .5 - cx) / hw(y)) + (y < 16 && x < 32 ? 1 : 0)); for (let x = 0; x < N; x++) if (body(x, 38)) s.tone(x, 38, h, 1); },
      s => { fillIf(s, (x, y) => body(x, y) && Math.abs(x + .5 - cx) <= 1.5 && y >= 18, d, x => x < 32 ? 3 : 1); s.poly([[23, 12], [32, 24], [30, 12]], d); s.poly([[41, 12], [32, 24], [34, 12]], d); },
      flat(s => { for (const [x, y] of [[22, 22], [25, 30], [40, 27], [43, 34], [21, 44], [27, 52], [41, 47], [37, 56], [45, 20], [19, 34], [8, 30], [55, 33]]) { s.fix(x, y, '#ffc04a'); s.fix(x + 1, y, '#ffd880'); s.fix(x, y + 1, '#e0902a'); }
        for (const y of [24, 31, 45, 52]) { s.fix(29, y, '#f2c84a'); s.fix(30, y, '#b8862a'); s.fix(33, y, '#f2c84a'); s.fix(34, y, '#b8862a'); } })); },
  /* the thornweave vest: bramble stitched into boiled green hide */
  thornweave_vest: () => jerkin('thorn', colOf('thornweave_vest', '#7a9a4a'), { top: s => { const v = hide('#4a3a22'), thorn = ramp('#f0e4c0');
      for (const sd of [-1, 1]) for (let i = 0; i <= 34; i++) { const y = 16 + i, x = Math.round(32 + sd * (10 + Math.sin(i / 4) * 4)); s.tone(x, y, v, i % 4 ? 2 : 3); s.tone(x + 1, y, v, 1); if (i % 6 === 3) { s.tone(x - 1, y, thorn, 3); s.tone(x - 2, y - 1, thorn, 4); } if (i % 6 === 0) { s.tone(x + 2, y, thorn, 2); s.tone(x + 3, y - 1, thorn, 3); } } } }),
  /* the shadow mantle: a hooded cloak whose hem frays into smoke */
  shadow_mantle: () => { const c = cloth(colOf('shadow_mantle', '#6a5a9a')), d = cloth('#3a2e5a'), wisp = ramp('#b8a8f0'), cx = 32;
    const hw = y => 9 + (y - 6) * .36, cape = (x, y) => y >= 6 && y <= 54 - (Math.floor(x / 4) % 2 ? 3 : 0) && Math.abs(x + .5 - cx) <= hw(y);
    return layers(
      s => { fillIf(s, cape, c, (x, y) => y < 16 ? (x < 32 ? 3 : 2) : soft((x + .5 - cx) / hw(y)));
        for (const [x0, x1] of [[24, 12], [29, 25], [35, 38], [40, 52]]) for (const [x, y] of linePts(x0, 24, x1, 52)) if (s.at(x, y)) { s.tone(x, y, c, 1); if (s.at(x - 1, y)) s.tone(x - 1, y, c, 3); } },
      s => { s.poly([[22, 22], [24, 8], [31, 1], [36, 3], [42, 10], [43, 22]], c); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, c, x < 30 ? 3 : x > 38 ? 1 : 2); }); for (const [x, y] of linePts(31, 2, 25, 18)) s.tone(x, y, c, 4); },
      s => fillIf(s, (x, y) => inE(x, y, cx, 16, 7, 7.5) && y >= 10, d, (x, y) => y < 15 ? 1 : 2),
      flat(s => { for (let i = 0; i < 6; i++) { const x0 = 12 + i * 8, y0 = 55 + (i % 2) * 2; for (let j = 0; j < 7; j++) { const x = Math.round(x0 + Math.sin((j + i) / 1.6) * 2), y = y0 + j; if (y < 64) s.fix(x, y, j < 3 ? wisp.base : j < 5 ? wisp.lo : wisp.out); } } }),
      gemL(cx, 25, 2.6, '#b878ff', metal('#8a7ab8'))); },
  /* ---------- the Wanted board's region rewards (js/wanted_pieces.js) ---------- */
  /* Saltmere's watch tricorn: navy felt, three corners turned up, the rim pale and blotched with dried salt, the crown
     behind, a brass harbour-watch badge (an anchor) on the front point */
  watch_tricorn: () => { const f = cloth(colOf('watch_tricorn', '#2e3a5a')), cr = cloth('#252e48'), rim = ramp('#d8d4c4', { gl: .9 }), brass = metal('#d8a840'), cx = 32;
    const d = x => Math.abs(x + .5 - cx), topY = x => 31 - Math.max(0, d(x) - 9) * .78, botY = x => 55 - d(x) * .5 - Math.max(0, d(x) - 19) * 1.05;
    const brim = (x, y) => d(x) <= 30.5 && y >= topY(x) && y <= botY(x);
    return layers(
      s => { fillIf(s, (x, y) => y <= 33 && inE(x, y, cx, 32, 15, 22), cr, (x, y) => { const nx = (x + .5 - cx) / 15; return y < 14 && nx < .3 ? 4 : nx < -.55 ? 3 : nx < .35 ? 2 + (y < 20 ? 1 : 0) : 1; });
        for (const [x, y] of linePts(25, 14, 30, 27)) s.tone(x, y, cr, 1); for (const [x, y] of linePts(40, 15, 36, 27)) s.tone(x, y, cr, 1); },
      s => { fillIf(s, brim, f, (x, y) => { const t = y - topY(x); if (t < 3.2) return hash(x, y, 5) < .22 ? 2 : (x < 32 ? 4 : 3); return x < 31 ? (t < 7 ? 3 : 2) : x === 31 ? 3 : x === 32 ? 1 : (t < 7 ? 2 : 1); });
        each((x, y) => { const p = s.at(x, y); if (p && p.r === f && y - topY(x) < 3.2) s.tone(x, y, rim, hash(x, y, 5) < .22 ? 2 : (x < 32 ? 4 : 3)); });
        each((x, y) => { const p = s.at(x, y); if (p && p.r === f && y - topY(x) < 9 && hash(x >> 1, y >> 1, 9) < .12) s.tone(x, y, f, 4); });
        for (const [x, y] of linePts(cx, 38, cx - 1, 54)) s.tone(x, y, f, 1); },
      s => { ball(s, cx, 43, 5, 5.6, brass); },
      flat(s => { const ink = '#5a3e14'; for (let y = 40; y <= 46; y++) s.fix(cx, y, ink); for (let x = cx - 2; x <= cx + 2; x++) s.fix(x, 41, ink); for (const [x, y] of [[cx - 3, 45], [cx - 2, 46], [cx - 1, 47], [cx + 1, 47], [cx + 2, 46], [cx + 3, 45]]) s.fix(x, y, ink);
        s.fix(cx, 39, ink); s.fix(cx - 3, 40, '#fff2c8'); s.fix(cx - 2, 40, '#fff2c8'); sparkle(s, 3, 15, '#ffffff', 1, '#ffffff'); })); },
  /* Mucklefen's lantern shield: round fen-oak planks painted moss green (worn back to the wood in places), an oak rim
     studded with iron, and at its boss a little caged lantern glowing green-gold */
  lantern_shield: () => { const oak = hide('#8a6a42'), moss = cloth(colOf('lantern_shield', '#4e6a3a')), iron = metal('#3e3e48'), cx = 32, cy = 32;
    return layers(
      s => { ball(s, cx, cy, 28.5, 28.5, oak); for (let i = 0; i < 18; i++) { const u = i / 18 * Math.PI * 2; rivet(s, Math.round(31.5 + Math.cos(u) * 26.4), Math.round(31.5 + Math.sin(u) * 26.4), iron); } },
      s => { fillIf(s, (x, y) => inE(x, y, cx, cy, 24, 24), moss, (x, y) => lit((x + .5 - cx) / 24, (y + .5 - cy) / 24));
        each((x, y) => { const p = s.at(x, y); if (!p) return; if ([19, 26, 38, 45].includes(x)) s.tone(x, y, moss, 1); else if (hash(Math.floor(x / 3), Math.floor(y / 2), 3) < .045 && hash(x, y, 4) < .8) s.tone(x, y, oak, 2); }); },
      s => ball(s, cx, cy, 10.5, 10.5, iron),
      flat(s => { for (let y = 25; y <= 40; y++) for (let x = 25; x <= 38; x++) { const r = Math.hypot(x + .5 - 32.5, (y + .5 - 33) * .8); s.fix(x, y, r < 2.2 ? '#fffbe0' : r < 4 ? '#f0f0a0' : r < 5.6 ? '#d0e060' : '#9ab83a'); } }),
      flat(s => { for (let y = 25; y <= 40; y++) { s.fix(32, y, iron.lo); s.fix(33, y, mix(iron.lo, '#d0e060', .35)); } for (let x = 27; x <= 36; x++) s.fix(x, 32, iron.lo); }),
      s => { for (const x of [25, 26, 38, 39]) for (let y = 25; y <= 40; y++) s.tone(x, y, iron, x === 25 ? 3 : x === 26 ? 2 : x === 38 ? 2 : 1);
        s.poly([[23, 25], [41, 25], [37, 20], [28, 20]], iron); s.rect(23, 40, 18, 3, iron); s.ell(cx, 17, 3, 3, iron); s.erase(31, 17); s.erase(32, 17); s.erase(31, 16); s.erase(32, 16); },
      flat(s => { for (let i = 0; i < 16; i++) { if (i % 2) continue; const u = i / 16 * Math.PI * 2; s.fix(Math.round(31.5 + Math.cos(u) * 16), Math.round(32.5 + Math.sin(u) * 16), '#c8d860'); }
        for (const [x, y] of [[13, 20], [48, 42], [20, 47], [46, 18]]) { s.fix(x, y, '#e8f0a0'); s.fix(x + 1, y, '#a8c040'); } s.fix(28, 28, '#ffffff'); })); },
  /* Highstairs' cloudwatch coat: a long pale grey-blue greatcoat for standing watch above the clouds, a deep white fur
     collar and fur cuffs, silver toggles on cord loops down the front, a vent at the hem */
  cloudwatch_coat: () => { const c = cloth(colOf('cloudwatch_coat', '#a8b8cc')), d = cloth('#5a6a82'), F = FUR(), sv = metal('#e0e4ec'), cx = 32;
    const hw = y => y < 12 ? 0 : y < 17 ? 11 + (y - 12) * 1.3 : y < 34 ? 17.5 - (y - 17) * .12 : 15.5 + (y - 34) * .3;
    const body = (x, y) => y >= 12 && y <= 62 && Math.abs(x + .5 - cx) <= hw(y) && !(y >= 54 && Math.abs(x + .5 - cx) < (y - 53) * .45);
    return layers(
      s => { for (const sd of [-1, 1]) s.poly([[cx + sd * 13, 13], [cx + sd * 23, 17], [cx + sd * 29, 46], [cx + sd * 21, 47], [cx + sd * 17, 25]], c); each((x, y) => { const p = s.at(x, y); if (p) s.tone(x, y, c, x < 32 ? 3 : 1); });
        for (const sd of [-1, 1]) for (const [x, y] of linePts(cx + sd * 20, 24, cx + sd * 25, 44)) s.tone(x, y, c, 2); },
      s => { for (const sd of [-1, 1]) fluff(s, F, [[cx + sd * 25, 47], [cx + sd * 21.5, 47.5], [cx + sd * 28, 46]], 2.8, 2.4); },
      s => { fillIf(s, body, c, (x, y) => soft((x + .5 - cx) / hw(y)) + (y < 17 && x < 32 ? 1 : 0));
        for (let y = 20; y <= 62; y++) { if (s.at(cx - 1, y)) s.tone(cx - 1, y, c, 1); if (s.at(cx, y)) s.tone(cx, y, c, 3); }
        for (let x = 0; x < N; x++) if (body(x, 36)) s.tone(x, 36, c, 1);
        for (const sd of [-1, 1]) { const x0 = sd < 0 ? 19 : 37; for (let x = x0; x <= x0 + 7; x++) { s.tone(x, 42, c, 4); s.tone(x, 43, c, 2); s.tone(x, 44, c, 1); } }
        for (const sd of [-1, 1]) for (const [x, y] of linePts(cx + sd * 6, 37, cx + sd * 11, 62)) if (s.at(x, y)) s.tone(x, y, c, 2); },
      s => { fillIf(s, (x, y) => y >= 12 && y <= 30 && Math.abs(x + .5 - cx) < 3 + (y - 12) * .45 - Math.max(0, y - 24) * 1.1, d, (x, y) => y < 15 ? 2 : 1); },
      s => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = Math.PI * (1.05 + u * .9); pts.push([cx + Math.cos(a) * 17, 22 + Math.sin(a) * 11]); }
        for (const sd of [-1, 1]) for (let i = 0; i <= 4; i++) pts.push([cx + sd * (6 + i * 1.3), 15 + i * 2.6]); fluff(s, F, pts, 3.4, 3); },
      s => { for (const y of [27, 35, 43, 51]) { for (let x = cx - 4; x <= cx + 3; x++) s.tone(x, y, sv, x < cx - 2 ? 4 : x > cx + 1 ? 1 : 3); for (let x = cx - 3; x <= cx + 2; x++) s.tone(x, y + 1, sv, 2); } },
      flat(s => { for (const y of [27, 35, 43, 51]) { s.fix(cx - 6, y, '#4a5a72'); s.fix(cx - 5, y + 1, '#4a5a72'); s.fix(cx + 5, y, '#4a5a72'); s.fix(cx + 4, y + 1, '#4a5a72'); s.fix(cx - 3, y, '#ffffff'); }
        for (const [x, y] of [[20, 10], [26, 8], [40, 9]]) s.fix(x, y, '#ffffff'); })); }
};

/* ---------- registration ---------- */
const BIG = {};
for (const t of TIERS) { BIG[t + '_helm'] = () => helm(t); BIG[t + '_body'] = () => cuirass(t); BIG[t + '_legs'] = () => plateLegs(t); BIG[t + '_shield'] = () => kite(t); }
for (const k of Object.keys(HIDE)) { BIG[k + '_coif'] = () => coif(HIDE[k], colOf(k + '_coif', HIDE_COL[k])); BIG[k + '_vest'] = () => jerkin(HIDE[k], colOf(k + '_vest', HIDE_COL[k])); BIG[k + '_chaps'] = () => chaps(HIDE[k], colOf(k + '_chaps', HIDE_COL[k])); }
for (const r of Object.keys(ROBE)) { const k = ROBE[r]; BIG['robe_' + r + '_head'] = () => hood(colOf('robe_' + r + '_head', ROBE_COL[r]), k); BIG['robe_' + r + '_body'] = () => robeTop(colOf('robe_' + r + '_body', ROBE_COL[r]), k); BIG['robe_' + r + '_legs'] = () => robeBottom(colOf('robe_' + r + '_legs', ROBE_COL[r]), k); }
for (const w of Object.keys(WOOD_SHIELD)) BIG[w + '_shield'] = WOOD_SHIELD[w];
Object.assign(BIG, NAMED);
const ids = Object.keys(BIG).filter(id => D.ITEMS[id]);
for (const id of ids) A.ITEM_BIG[id] = BIG[id];
A.ITEM_BIG_armour = ids;
})();
