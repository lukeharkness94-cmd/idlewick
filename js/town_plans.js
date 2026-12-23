/* Idlewick: towns with a layout, an architecture and a trade of their own (owner, 13 Dec 2026: "I want them to have
   unique layouts, architecture and specialisms"; the approved proposal is in docs/town-identities.md).
   Each plan is data: the town's ground in bands from the back (north) to the front, its stairs, its rows of buildings
   (each row in the town's own kind of building, filled left to right with seeded widths), the buildings of its trade,
   its props, its landmark, its six restoration sites, its house plot, its bell post, the paths its townsfolk walk
   (polylines of their feet, js/town_walkers.js) and the animals that live there (js/town_life.js). The painter that
   reads a plan is planStage in js/town_scene.js; the kinds a plan names (ground, buildings, props, landmarks) are drawn
   here, in the town painter's engine (A.townPx: materials, top-left light, cool shadows, one-pixel outlines, fine detail
   at the scale shown). The trade is shown only: nothing here changes play.
   A town with no plan keeps the shared plan of two streets and a square. Saltmere and Cold Edge are the first two.
   Scene: 640 x 360, seen from above at a slant; townsfolk about 12 px, homes two to three times that, sites 32 px. */
(() => {
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.townPx) return;
const { Spr, mix, fixed, memo, hash2, GLASS, DARK_GLASS, LW, LH } = A.townPx;
const memo1 = fn => { const m = new Map(); return c => { if (!m.has(c)) m.set(c, fn(c)); return m.get(c); }; };

/* ======================= buildings (A.TOWN_ART.arch): each returns the town painter's building record ======================= */
const rec = (s, base, wx, out) => { s.outline(); return Object.assign({ windows: [], chimney: null, door: null }, out, { c: s.canvas(), w: s.lw, h: s.lh, base, wx }); };
/* a small sash or casement window: frame, panes lit or dark, or closed shutters on an empty house */
const sash = (s, X, Y, o) => { const fr = s.mat(o.frame || '#e8e4d8'), gl = s.mat(o.lit ? GLASS : DARK_GLASS), ww = o.w || 4, hh = o.h || 6;
  s.rect(X - 1, Y - 1, ww + 2, hh + 2, fr); if (o.board) { const sh = s.mat(o.shut || '#4a5a6a'); s.rect(X, Y, ww, hh, sh); for (let j = 1; j < hh; j += 2) s.line(X, Y + j, X + ww - 1, Y + j, sh, 1); s.line(X + (ww >> 1), Y, X + (ww >> 1), Y + hh - 1, sh, 0); }
  else { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) s.set(X + i, Y + j, gl, i === 0 && j === 0 ? 4 : j < hh / 2 ? (i < ww / 2 ? 3 : 2) : 1); s.line(X, Y + (hh >> 1), X + ww - 1, Y + (hh >> 1), fr, 2); if (ww > 3) s.line(X + (ww >> 1), Y, X + (ww >> 1), Y + hh - 1, fr, 1); }
  s.line(X - 1, Y + hh + 1, X + ww, Y + hh + 1, s.mat(o.sill || '#f0ece0'), 3); return o.lit ? [X, Y, ww, hh] : null; };
/* a painted door with a step and, on a lived-in house, a fanlight */
const door = (s, X, Y, w, h, col, o = {}) => { const d = s.mat(col), st = s.mat('#8a8a92'); s.rect(X, Y, w, h, d); s.line(X + (w >> 1), Y + 1, X + (w >> 1), Y + h - 1, d, 1);
  if (s.K > 1) { s.line(X + 1, Y + 2, X + 1, Y + (h >> 1) - 1, d, 3); s.line(X + 1, Y + (h >> 1) + 1, X + 1, Y + h - 2, d, 3); } s.set(X + w - 2, Y + (h >> 1), s.mat(fixed('#f0c860')), 2);
  s.rect(X - 1, Y + h, w + 2, 1, st, { flat: 3 }); if (o.fan) { const g = s.mat(o.lit ? GLASS : DARK_GLASS); s.rect(X, Y - 2, w, 1, g, { flat: o.lit ? 3 : 1 }); } };
const TER_WALL = [['wash', '#e6e8e4'], ['wash', '#e4d8be'], ['wash', '#bccbd8'], ['tar', '#3e3a36'], ['wash', '#dec2b2'], ['wash', '#eceae2'], ['tar', '#4a4038'], ['wash', '#c8d8c4']];
const TER_ROOF = ['#4a5c72', '#3e4c5e', '#5a6676', '#a04a36', '#465060'];
const TER_DOOR = ['#2e5a8a', '#a83a32', '#3a6a4a', '#d0a030', '#4a3a6a', '#1e3a5a', '#2a7a7a'];
/* a wall: whitewash (a fine grain, the odd flake of stone showing) or tarred planks, a tarred plinth or a stone one */
const wallFace = (s, x0, y0, w, h, kind, col) => { const m = s.mat(col), K = s.K, tar = kind === 'tar';
  for (let J = 0; J < h * K; J++) for (let I = 0; I < w * K; I++) { let lv = 2; if (tar) { const c3 = I % (3 * K); lv = c3 === 0 ? 1 : c3 === 1 ? 3 : 2; if (K > 1 && hash2(I >> 1, J) > .94) lv = 1; }
    else { lv = hash2(I, J + x0) > .93 ? 3 : hash2(I + 7, J) > .97 ? 1 : 2; } if (I < K && !tar) lv = 3; if (I >= (w - 1) * K) lv = Math.min(lv, 1); if (J < K) lv = 1; s.sf(x0 * K + I, y0 * K + J, m, lv); }
  const pl = s.mat(tar ? '#6a6a72' : '#2a2624'); s.rect(x0, y0 + h - 2, w, 2, pl, { flat: tar ? 2 : 1 }); return m; };
/* a roof whose ridge runs along the street (fs far slope, lit; ns near slope): slates in courses or red pantiles */
const roofEave = (s, x0, top, w, fs, ns, col) => { const m = s.mat(col), K = s.K, pan = /^#a0/.test(col);
  for (let Y = top * K; Y < (top + fs + ns) * K; Y++) for (let X = x0 * K; X < (x0 + w) * K; X++) { const y = Math.floor(Y / K), far = y < top + fs, Fy = Y - (far ? top : top + fs) * K; let lv;
    if (pan) { const c = (X + (Math.floor(Fy / (3 * K)) % 2) * K) % (3 * K); lv = c < K ? 3 : c < 2 * K ? 2 : 1; } else { const kf = Fy % (2 * K), row = Math.floor(Fy / (2 * K)), jt = (X + row * 2 * K) % (5 * K); lv = kf < K ? 2 : 1; if (kf < K && jt === 0) lv = 1; if (kf === 0 && K > 1) lv = 3; }
    if (far) lv = Math.min(4, lv + 1); if (y === top + fs) lv = 4; if (y === top + fs + ns - 1) lv = 0; s.sf(X, Y, m, lv); } return m; };
/* a gable to the street: the two roof slopes seen running back, the gable wall in front of them, a barge board */
const roofGable = (s, x0, w, y0, g, d, col, wallM, trim) => { const m = s.mat(col), cx = x0 + w / 2, L = x0 - 1, R = x0 + w + 1;
  s.poly([[L, y0 + .5], [cx, y0 - g], [cx, y0 - g - d], [L, y0 - d + .5]], m, { flat: 3 }); s.poly([[cx, y0 - g], [R, y0 + .5], [R, y0 - d + .5], [cx, y0 - g - d]], m, { flat: 1 });
  for (let k = 1; k < d; k += 2) { s.line(L, y0 - k, cx, y0 - g - k, m, 2); s.line(cx, y0 - g - k, R, y0 - k, m, 0); } s.line(cx, y0 - g, cx, y0 - g - d, m, 4);
  s.poly([[x0, y0 + .5], [cx, y0 - g + 1], [x0 + w, y0 + .5]], wallM, { flat: 2 }); const tm = s.mat(trim); s.line(x0 - 1, y0, cx, y0 - g, tm, 3); s.line(cx, y0 - g, x0 + w, y0, tm, 2); return m; };
const chimneyAt = (s, X, top, h, lit) => { const st = s.mat('#7a7480'); s.rect(X, top, 4, h, st); s.rect(X - 1, top - 1, 6, 1, st, { flat: 3 }); const pot = s.mat('#a8603a'); s.rect(X, top - 3, 1, 2, pot, { flat: 3 }); s.rect(X + 2, top - 2, 1, 1, pot, { flat: 2 }); return lit ? [X + 1, top - 4] : null; };
const ARCH = {
  /* Saltmere: a tall narrow terraced house, two or three storeys, whitewashed or tarred, gable or eaves to the street */
  terrace: o => { const v = o.v || 0, w = o.w, st = o.st || 2, gable = !!o.gable, [wk, wc] = o.wall || TER_WALL[v % TER_WALL.length], rc = o.roof || TER_ROOF[(v >> 3) % TER_ROOF.length], dc = o.doorCol || TER_DOOR[(v >> 2) % TER_DOOR.length];
    const wh = st * 10 + 2, ch = 6, g = gable ? Math.max(7, Math.round(w * .42)) : 0, d = 4, fs = 3, ns = 7, roofH = gable ? d + g : fs + ns, top = 1 + ch, y0 = top + roofH, wx = 2, s = new Spr(w + 4, y0 + wh + 2);
    const out = { windows: [] }, cl = (v & 1) ? wx + 1 : wx + w - 5;
    out.chimney = chimneyAt(s, cl, top - 4, gable ? roofH - 2 : fs + 3, o.lit);
    const wm = wallFace(s, wx, y0, w, wh, wk, wc); if (gable) roofGable(s, wx, w, y0, g, d, rc, wm, wk === 'tar' ? '#e8e4d8' : '#3a3a42'); else roofEave(s, wx - 1, top, w + 2, fs, ns, rc);
    if (gable && g >= 9) { const r = sash(s, wx + Math.round(w / 2) - 1, y0 - g + 4, { w: 2, h: 3, lit: o.lit, board: o.board, frame: '#e8e4d8', shut: dc }); if (r) out.windows.push(r); }
    const cols = w >= 22 ? [wx + 3, wx + w - 7] : [wx + Math.round((w - 4) / 2)], frame = wk === 'tar' ? '#e8e4d8' : mix(dc, '#e8e4d8', .35);
    for (let k = 0; k < st; k++) { const sy = y0 + wh - 2 - (k + 1) * 10 + 2; cols.forEach((X, i) => { if (k === 0 && i === 0) return; const r = sash(s, X, sy, { lit: o.lit && (k + i + v) % 4 !== 3, board: o.board, frame, shut: dc }); if (r) out.windows.push(r); }); }
    const dX = cols.length > 1 ? cols[0] - 1 : cols[0] - 1; door(s, dX, y0 + wh - 10, 5, 8, dc, { fan: true, lit: o.lit }); out.door = [dX + 2, y0 + wh];
    if (s.K > 1) s.line(wx + w - 1, y0 + 1, wx + w - 1, y0 + wh - 2, s.mat('#3a3a40'), 1); /* the downpipe */
    return rec(s, y0 + wh, wx, out); },
  /* Saltmere: a low tarred net shed with its doors open, nets hung on the wall and a float or two */
  netshed: o => { const v = o.v || 0, w = o.w, wh = 13, fs = 2, ns = 8, top = 2, y0 = top + fs + ns, wx = 2, s = new Spr(w + 4, y0 + wh + 2), out = { windows: [] };
    roofEave(s, wx - 1, top, w + 2, fs, ns, v & 1 ? '#a04a36' : '#2e2c2c'); wallFace(s, wx, y0, w, wh, 'tar', '#3a3430');
    const dx = wx + (v & 2 ? 4 : w - 14), hole = s.mat('#120e10'), net = s.mat('#cfc4a0'); s.rect(dx, y0 + 3, 10, wh - 3, hole, { flat: 1 }); s.rect(dx - 2, y0 + 3, 2, wh - 3, s.mat('#5a4430'), { flat: 3 }); s.rect(dx + 10, y0 + 3, 2, wh - 3, s.mat('#5a4430'), { flat: 1 });
    for (let i = 0; i < 9; i += 2) s.set(dx + 1 + i, y0 + wh - 2 - (i % 3), net, 2); /* nets heaped inside */
    const nx = dx > wx + w / 2 ? wx + 3 : wx + w - 12; for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2 === 0) s.set(nx + i, y0 + 3 + j, net, j === 0 ? 3 : 2);
    for (const [fx, fc] of [[nx + 2, '#e8702a'], [nx + 6, '#e8e0d0']]) s.ell(fx, y0 + 11, 1.3, 1.3, s.mat(fc));
    if (w > 34) { const r = sash(s, nx - 7 > wx + 1 ? nx - 7 : wx + w - 6, y0 + 4, { w: 3, h: 4, lit: o.lit, frame: '#e8e4d8' }); if (r) out.windows.push(r); }
    out.door = [dx + 5, y0 + wh]; return rec(s, y0 + wh, wx, out); },
  /* Saltmere: the fish market, an open hall on posts with the day's catch on its slabs and lanterns hung inside */
  hall: o => { const w = o.w, wh = 13, fs = 4, ns = 9, top = 6, y0 = top + fs + ns, wx = 2, s = new Spr(w + 4, y0 + wh + 2), out = { windows: [] };
    const rf = roofEave(s, wx - 2, top, w + 4, fs, ns, '#a04a36'); for (let y = top; y < top + fs + ns; y++) { const k = Math.round((y - top) * .8); for (let i = 0; i < k; i++) { s.set(wx - 2 + i, y, rf, 3); s.set(wx + w + 1 - i, y, rf, 1); } } /* hipped ends */
    const cu = s.mat('#e6e8e4'); s.rect(wx + w / 2 - 4, top - 5, 8, 5, cu); s.poly([[wx + w / 2 - 6, top - 4], [wx + w / 2, top - 8], [wx + w / 2 + 6, top - 4]], s.mat('#4a5c72')); /* the louvre on the ridge */
    const fish = s.mat('#4a7a9a'), dark = s.mat('#16141a'), post = s.mat('#5a4430'), slab = s.mat('#a8aab2'), silver = s.mat('#c8d8e4', { warm: '#ffffff' });
    s.rect(wx, y0, w, wh, dark, { flat: 1 }); s.rect(wx, y0, w, 2, s.mat('#3a2a20'), { flat: 1 });
    for (let x = wx; x <= wx + w - 2; x += 13) s.rect(x, y0, 2, wh, post);
    s.rect(wx + 1, y0 + wh - 5, w - 2, 3, slab); for (let x = wx + 3; x < wx + w - 3; x += 3) { s.set(x, y0 + wh - 5, (x % 2) ? silver : fish, 3); s.set(x + 1, y0 + wh - 5, silver, 2); }
    for (let x = wx + 7; x < wx + w - 4; x += 13) { s.set(x, y0 + 3, s.mat('#3a3030'), 1); s.rect(x - 1, y0 + 4, 3, 3, s.mat(fixed(o.lit ? '#ffc860' : '#5a4a30')), { flat: 2 }); if (o.lit) out.windows.push([x - 1, y0 + 4, 3, 3]); }
    const sg = s.mat('#2e5a8a'), cxs = wx + Math.round(w / 2); s.rect(cxs - 8, y0 - 3, 16, 5, sg); s.ell(cxs, y0 - 1, 4, 1.4, s.mat('#e8e4d8')); s.set(cxs + 4, y0 - 1, s.mat('#e8e4d8'), 2); /* a fish painted on the sign */
    return rec(s, y0 + wh, wx, out); },
  /* Saltmere: the chandler's, a blue shopfront with a bow window of rope and lanterns, an anchor on its sign */
  chandler: o => { const w = o.w, st = 2, wh = st * 10 + 2, fs = 3, ns = 7, top = 7, y0 = top + fs + ns, wx = 2, s = new Spr(w + 8, y0 + wh + 2), out = { windows: [] };
    out.chimney = chimneyAt(s, wx + w - 6, top - 4, fs + 3, o.lit); roofEave(s, wx - 1, top, w + 2, fs, ns, '#3e4c5e'); wallFace(s, wx, y0, w, wh, 'wash', '#e4e6e2');
    for (const X of [wx + 4, wx + w - 8]) { const r = sash(s, X, y0 + 3, { lit: o.lit, frame: '#2e4a7a' }); if (r) out.windows.push(r); }
    const sf = s.mat('#2e4a7a'); s.rect(wx, y0 + 11, w, wh - 13, sf); s.rect(wx, y0 + 11, w, 2, s.mat('#1e2e4a'), { flat: 2 }); for (let i = 3; i < w - 3; i += 3) s.set(wx + i, y0 + 12, s.mat(fixed('#e0c060')), 2);
    const g = s.mat(o.lit ? GLASS : DARK_GLASS); s.rect(wx + 3, y0 + 14, 14, 6, g, { flat: o.lit ? 3 : 1 }); s.line(wx + 3, y0 + 17, wx + 16, y0 + 17, sf, 1); if (o.lit) out.windows.push([wx + 3, y0 + 14, 14, 6]);
    s.ell(wx + 7, y0 + 18, 1.6, 1, s.mat('#c8a060')); s.set(wx + 12, y0 + 15, s.mat(fixed('#ffe08a')), 3); /* a coil of rope, a lantern */
    door(s, wx + w - 9, y0 + wh - 10, 5, 8, '#1e2e4a', { fan: true, lit: o.lit });
    const br = s.mat('#2a2a30'), bd = s.mat('#e8dcb8'), an = s.mat('#2a2a34'); s.line(wx + w, y0 + 4, wx + w + 5, y0 + 4, br, 1); s.rect(wx + w + 1, y0 + 5, 5, 6, bd); s.line(wx + w + 3, y0 + 6, wx + w + 3, y0 + 9, an, 1); s.line(wx + w + 2, y0 + 7, wx + w + 4, y0 + 7, an, 1); s.set(wx + w + 2, y0 + 9, an, 1); s.set(wx + w + 4, y0 + 9, an, 1);
    out.door = [wx + w - 7, y0 + wh]; return rec(s, y0 + wh, wx, out); },
  /* Saltmere: the tavern, wide and whitewashed under red pantiles, lanterns at the door and a herring on its sign */
  tavern: o => { const w = o.w, st = 2, wh = st * 10 + 2, fs = 4, ns = 8, top = 7, y0 = top + fs + ns, wx = 2, s = new Spr(w + 4, y0 + wh + 2), out = { windows: [] };
    out.chimney = chimneyAt(s, wx + 4, top - 4, fs + 3, o.lit); roofEave(s, wx - 1, top, w + 2, fs, ns, '#a04a36'); wallFace(s, wx, y0, w, wh, 'wash', '#ece4cc');
    for (const X of [wx + 3, wx + 12, wx + w - 16, wx + w - 7]) { const r = sash(s, X, y0 + 3, { lit: o.lit, frame: '#5a3a24' }); if (r) out.windows.push(r); }
    for (const X of [wx + 3, wx + w - 9]) { const r = sash(s, X, y0 + 13, { w: 6, h: 5, lit: o.lit, frame: '#5a3a24' }); if (r) out.windows.push(r); }
    const dx = wx + Math.round(w / 2) - 3; door(s, dx, y0 + wh - 10, 6, 8, '#5a3a24', { fan: true, lit: o.lit });
    for (const lx of [dx - 3, dx + 8]) { s.rect(lx, y0 + 12, 2, 3, s.mat(fixed(o.lit ? '#ffd070' : '#5a4a30')), { flat: 2 }); if (o.lit) out.windows.push([lx, y0 + 12, 2, 3]); }
    const bd = s.mat('#1e3a5a'); s.line(dx - 8, y0 + 2, dx - 2, y0 + 2, s.mat('#2a2a30'), 1); s.rect(dx - 8, y0 + 3, 6, 5, bd); s.ell(dx - 5, y0 + 5, 2, .9, s.mat('#c8d8e4')); s.set(dx - 3, y0 + 5, s.mat('#c8d8e4'), 2);
    out.door = [dx + 3, y0 + wh]; return rec(s, y0 + wh, wx, out); },
  /* Saltmere: a tall tarred net loft with a hoist beam, a rope and a crate on the hook */
  netloft: o => { const w = o.w, st = 2, wh = st * 10 + 4, fs = 3, ns = 8, top = 8, y0 = top + fs + ns, wx = 2, s = new Spr(w + 4, y0 + wh + 2), out = { windows: [] };
    roofEave(s, wx - 1, top, w + 2, fs, ns, '#465060'); wallFace(s, wx, y0, w, wh, 'tar', '#3a3430'); const cx = wx + Math.round(w / 2), wd = s.mat('#6a4a2c');
    s.rect(cx - 4, y0 + 2, 8, 8, s.mat('#5a4430')); s.line(cx, y0 + 2, cx, y0 + 9, wd, 1); s.rect(cx - 1, top - 6, 2, fs + ns + 6, wd); s.rect(cx - 1, top - 6, 9, 2, wd);
    s.line(cx + 7, top - 4, cx + 7, y0 + 10, s.mat('#c8b890'), 2); s.rect(cx + 5, y0 + 10, 5, 4, s.mat('#a8804e'));
    for (const X of [wx + 4, wx + w - 8]) { const r = sash(s, X, y0 + 13, { lit: o.lit, frame: '#e8e4d8' }); if (r) out.windows.push(r); }
    door(s, cx - 3, y0 + wh - 10, 6, 8, '#2a3a4a', {}); out.door = [cx, y0 + wh]; return rec(s, y0 + wh, wx, out); },

  /* Cold Edge: a home cut into the cliff, only its carved front showing: a squat dwarf-height door in a dressed-stone
     arch, deep windows with snow on the sills, a hooded flue with soot above it; the rock behind is the scene's own */
  rock: o => { const v = o.v || 0, w = o.w, h = 36, s = new Spr(w + 4, h + 2), wx = 2, base = h + 1, out = { windows: [] };
    const sur = s.mat('#a29dab'), hole = s.mat('#0e0c10'), wood = s.mat(['#4a2c1a', '#6a4428', '#7e5432', '#9a6a42', '#b88a5a']), iron = s.mat('#3a3a46'), snow = s.mat('#e4ecf6', { cool: '#5a6a9a' });
    const top = base - 27; /* the face dressed smooth round the openings, a ragged edge where the dressing stops and
       the raw cliff carries on, snow caught on its top; no walls, roof or corners of its own */
    const face = s.mat('#626474'), K = s.K;
    for (let I = 0; I < w * K; I++) { const x = wx + I / K, rag = Math.round((hash2(Math.floor(x / 3) + v, 5) * 3 + hash2(Math.floor(x), v) * 1.2)), t = top + rag, edge = I < K * (1 + (hash2(v, 9) * 2 | 0)) || I >= (w - 1) * K;
      for (let J = Math.round(t * K); J < base * K; J++) { const y = J / K, side = I < 2 * K || I >= (w - 2) * K; if (side && hash2(Math.floor(x), Math.floor(y / 2)) > .6) continue;
        s.sf(wx * K + I, J, face, y - t < 1 ? 3 : Math.floor(y - top) % 6 === 0 && (Math.floor(x + Math.floor((y - top) / 6) * 4) % 9) !== 0 ? 1 : hash2(I, J + v) > .93 ? 3 : 2); }
      if (!edge) { s.sf(wx * K + I, Math.round((t - 1) * K), snow, 4); if (K > 1 && hash2(I, v) > .5) s.sf(wx * K + I, Math.round((t - 1) * K) + 1, snow, 3); } }
    const dw = 9, dh = 11, dx = wx + (v & 1 ? 5 : w - dw - 5), dy = base - 1 - dh; /* wider than a man is broad and no taller than a dwarf */
    s.ell(dx + dw / 2 - .5, dy, dw / 2 + 2, 3.4, sur); s.rect(dx - 2, dy, dw + 4, dh, sur); s.ell(dx + dw / 2 - .5, dy + 1, dw / 2, 2.6, hole); s.rect(dx, dy + 1, dw, dh - 1, hole, { flat: 0 });
    s.rect(dx + 1, dy + 1, dw - 2, dh - 1, wood); for (let i = dx + 2; i < dx + dw - 1; i += 2) s.line(i, dy + 1, i, dy + dh - 1, wood, 1);
    if (o.board) { s.line(dx, dy + 3, dx + dw - 1, dy + 7, wood, 3); s.line(dx, dy + 7, dx + dw - 1, dy + 3, wood, 3); } else { for (const yy of [dy + 3, dy + 7]) s.line(dx + 1, yy, dx + dw - 2, yy, iron, 2); s.set(dx + dw - 3, dy + 5, s.mat(fixed('#e8c060')), 2); }
    s.rect(dx - 3, base - 1, dw + 6, 1, sur, { flat: 3 });
    const wxs = v & 1 ? [wx + w - 11] : [wx + 5]; if (w >= 33) wxs.push(v & 1 ? wx + w - 20 : wx + 14);
    for (const X of wxs) { const Y = top + 4; s.rect(X - 1, Y - 1, 7, 8, sur); s.ell(X + 2.5, Y - 1, 3.6, 2, sur); const g = s.mat(o.lit ? GLASS : DARK_GLASS);
      if (o.board) { s.rect(X, Y, 5, 6, wood); s.line(X + 2, Y, X + 2, Y + 5, wood, 1); } else { for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) s.set(X + i, Y + j, g, i + j < 2 ? 4 : j < 3 ? 3 : 1); s.line(X + 2, Y, X + 2, Y + 5, iron, 1); s.line(X, Y + 3, X + 4, Y + 3, iron, 1); if (o.lit) out.windows.push([X, Y, 5, 6]); }
      s.line(X - 1, Y + 7, X + 5, Y + 7, snow, 4); }
    const fx = v & 2 ? wx + Math.round(w / 2) : dx + Math.round(dw / 2); s.rect(fx - 3, top - 9, 6, 4, sur); s.rect(fx - 1, top - 8, 2, 3, hole, { flat: 0 }); s.line(fx - 3, top - 10, fx + 2, top - 10, snow, 4);
    if (o.lit) { const soot = s.mat('#1e1c24'); for (let j = 0; j < top - 10; j++) if (hash2(fx, j) > .35) s.set(fx - 1 + (j & 1), j, soot, 1); out.chimney = [fx, top - 11]; }
    if ((v & 12) === 4) { const sh = s.mat(['#4a1a18', '#7a2a24', '#a83a30', '#c85a44', '#e07a5a']); s.ell(dx + dw / 2 - .5, dy - 6, 2.6, 2.6, sh); s.set(dx + dw / 2 - .5, dy - 6, s.mat(fixed('#e8c060')), 2); } /* a clan shield */
    if ((v & 12) === 8) { const sh = s.mat(['#3a2414', '#5a3a24', '#7a5232', '#9a6e44', '#b88a5a']); s.poly([[dx - 4, dy - 1], [dx + dw / 2, dy - 6], [dx + dw + 3, dy - 1]], sh); s.line(dx - 4, dy - 2, dx + dw / 2, dy - 7, snow, 4); s.line(dx + dw / 2, dy - 7, dx + dw + 3, dy - 2, snow, 3); } /* a shingled porch */
    if ((v & 12) === 12) { const pl = s.mat('#7a5232'); s.rect(wx + 2, top + 12, w - 4, 1, pl, { flat: 3 }); for (let x = wx + 3; x < wx + w - 3; x += 3) s.line(x, top + 9, x, top + 12, pl, 2); s.line(wx + 2, top + 9, wx + w - 3, top + 9, pl, 3); } /* a balcony */
    if (v & 16) { const lx = v & 1 ? dx - 4 : dx + dw + 3; s.line(lx, dy, lx + 2, dy, iron, 1); s.rect(lx + 1, dy + 1, 2, 3, s.mat(fixed(o.lit ? '#ffc860' : '#5a4a30')), { flat: 2 }); if (o.lit) out.windows.push([lx + 1, dy + 1, 2, 3]); }
    if (v & 32) { const lg = s.mat('#7a5232'); for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - (j & 1); i++) s.ell((v & 1 ? dx + dw + 5 : dx - 9) + i * 2 + (j & 1), base - 2 - j * 2, 1.1, 1.1, lg); } /* split logs by the door */
    out.door = [dx + 4, base]; out.flat = true; return rec(s, base, wx, out); },
  /* Cold Edge: the great forge, a carved front round an arch with the furnace roaring in it, bellows and a coal heap */
  forge: o => { const w = o.w, h = 48, s = new Spr(w + 2, h + 2), wx = 1, base = h + 1, cx = wx + Math.round(w / 2), out = { windows: [], lamps: [] };
    const sur = s.mat('#8a8490'), dk = s.mat('#5e5866'), hole = s.mat('#140c0c'), fire = s.mat(['#7a1e0a', '#c8401e', '#ff7a2a', '#ffb048', '#ffe8a0']), snow = s.mat('#e4ecf6', { cool: '#5a6a9a' }), gold = s.mat('#c89a40');
    for (const px of [wx + 4, wx + w - 14]) { s.rect(px, 6, 10, h - 5, sur); for (let y = 10; y < h; y += 5) s.line(px + 1, y, px + 8, y, dk, 1); s.line(px, 5, px + 9, 5, snow, 4); }
    s.rect(wx + 14, 6, w - 28, 8, sur); for (let i = wx + 16; i < wx + w - 16; i += 3) s.set(i, 9, dk, 1); s.line(wx + 14, 5, wx + w - 15, 5, snow, 4);
    s.ell(cx, 10, 5, 3, dk); s.line(cx - 3, 8, cx + 3, 12, gold, 3); s.rect(cx + 1, 8, 3, 2, gold); /* a hammer carved over the arch */
    const aw = 34, ah = 26, ay = base - 1 - ah; s.ell(cx - .5, ay + 4, aw / 2 + 2, 6, sur); s.rect(cx - aw / 2 - 2, ay + 4, aw + 4, ah - 4, sur); s.ell(cx - .5, ay + 4, aw / 2, 5, hole); s.rect(cx - aw / 2, ay + 4, aw, ah - 4, hole, { flat: 0 });
    s.ell(cx - .5, base - 9, 11, 7, fire); s.rect(cx - 11, base - 9, 22, 7, fire, { flat: 2 }); s.ell(cx - 1, base - 9, 6, 4, fire, { flat: 3 }); s.ell(cx - 2, base - 10, 3, 2, fire, { flat: 4 });
    s.rect(cx - 13, base - 3, 26, 2, dk); out.windows.push([cx - 11, base - 14, 22, 10]); out.lamps.push([cx, base - 10, '#ff9a3a']);
    const lth = s.mat('#6a4428'); s.poly([[wx + w - 22, base - 2], [wx + w - 14, base - 9], [wx + w - 14, base - 2]], lth); s.line(wx + w - 22, base - 2, wx + w - 27, base - 4, s.mat('#3a3a46'), 2); /* bellows */
    const coal = s.mat('#1e1c22'); for (let i = 0; i < 6; i++) s.ell(wx + 18 + (i % 3) * 3, base - 2 - (i > 2 ? 2 : 0), 1.6, 1.3, coal);
    s.rect(cx - 4, 0, 8, 3, sur); s.rect(cx - 2, 1, 4, 2, hole, { flat: 0 }); out.chimney = [cx, 0];
    s.grain(sur, 4, .08); out.flat = true; out.door = [cx, base]; return rec(s, base, wx, out); },
  /* Cold Edge: the brewhouse, a low barrel-vaulted door, two round windows, a tankard on its sign and a copper pipe */
  brew: o => { const w = o.w, h = 32, s = new Spr(w + 2, h + 2), wx = 1, base = h + 1, cx = wx + Math.round(w / 2), out = { windows: [] };
    const sur = s.mat('#9a96a2'), hole = s.mat('#0e0c10'), wood = s.mat('#7a5232'), snow = s.mat('#e4ecf6', { cool: '#5a6a9a' }), cu = s.mat(['#5a2a10', '#9a5226', '#c8783a', '#e8a060', '#fcd0a0']);
    s.ell(cx - .5, base - 10, 12, 7, sur); s.rect(cx - 12, base - 10, 24, 10, sur); s.ell(cx - .5, base - 10, 9, 5, hole); s.rect(cx - 9, base - 10, 18, 9, hole, { flat: 0 });
    s.rect(cx - 8, base - 13, 7, 12, wood); s.rect(cx + 1, base - 13, 7, 12, wood); for (let i = cx - 7; i < cx + 8; i += 2) s.line(i, base - 12, i, base - 2, wood, 1); s.line(cx - 12, base - 18, cx + 11, base - 18, snow, 4);
    for (const X of [wx + 5, wx + w - 10]) { s.ell(X + 2, base - 16, 4, 4, sur); const g = s.mat(o.lit ? GLASS : DARK_GLASS); s.ell(X + 2, base - 16, 2.6, 2.6, g, o.lit ? {} : { flat: 1 }); if (o.lit) out.windows.push([X, base - 18, 4, 4]); s.line(X - 1, base - 11, X + 5, base - 11, snow, 4); }
    s.line(wx + w - 4, 2, wx + w - 4, base - 6, cu, 3); s.line(wx + w - 4, base - 6, wx + w - 9, base - 6, cu, 2); /* the copper pipe from the vats in the rock */
    const br = s.mat('#2a2a30'), bd = s.mat('#e8dcb8'), mug = s.mat('#d89a30'), froth = s.mat('#fff8e8'); s.line(cx + 12, 4, cx + 17, 4, br, 1); s.rect(cx + 13, 5, 6, 6, bd); s.rect(cx + 14, 7, 3, 3, mug); s.rect(cx + 14, 6, 3, 1, froth, { flat: 3 }); s.set(cx + 17, 8, mug, 1);
    out.flat = true; out.door = [cx, base]; return rec(s, base, wx, out); }
};

/* ======================= landmarks (A.TOWN_ART.landmark) ======================= */
const LANDMARK = {
  /* Cold Edge: the mine's mouth in the cliff, timber-framed, its rails running out of the dark, a lamp on each post */
  mineportal: () => memo('lm:mineportal', () => { const w = 80, h = 58, s = new Spr(w, h), wood = s.mat(['#3a2414', '#5e3c22', '#7a5232', '#9a6e44', '#b88a5a']), hole = s.mat(fixed('#08070a')), deep = s.mat('#1a1820'), iron = s.mat('#6a6e7a'), snow = s.mat('#e4ecf6', { cool: '#5a6a9a' }), g = s.mat(fixed('#ffc060')), sign = s.mat('#c8b890');
    s.rect(14, 12, 52, 46, deep); s.rect(18, 16, 44, 42, hole, { flat: 0 }); for (let k = 0; k < 3; k++) s.rect(22 + k * 4, 20 + k * 4, 36 - k * 8, 38 - k * 4, deep, { flat: 1 + (k & 1) });
    for (const x of [26, 36, 44, 54]) s.line(x, 57, 36 + (x - 40) * .25 + 4, 30, iron, x < 40 ? 3 : 2); for (let y = 34; y < 58; y += 4) s.line(30 - (y - 34) * .3, y, 50 + (y - 34) * .3, y, wood, 1);
    for (const x of [10, 64]) { s.rect(x, 8, 6, 50, wood); s.line(x + 1, 9, x + 1, 56, wood, 3); } s.rect(6, 4, 68, 7, wood); s.line(6, 4, 73, 4, snow, 4); s.line(7, 3, 72, 3, snow, 3);
    s.line(16, 11, 24, 18, wood, 2); s.line(63, 11, 55, 18, wood, 2); s.rect(32, 0, 16, 5, sign); s.line(35, 1, 44, 4, s.mat('#3a3a44'), 1); s.line(44, 1, 35, 4, s.mat('#3a3a44'), 1); /* crossed picks */
    for (const x of [8, 70]) { s.rect(x, 16, 3, 4, g, { flat: 2 }); s.set(x, 15, iron, 1); }
    s.grain(wood, 5, .1); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s), lamps: [[9, 17], [71, 17]] }; })
};

/* ======================= props: the trade and the small things (A.TOWN_ART.props), each drawn by hand (A.townPx ink) ======================= */
const { P: C, ink, pal, block } = A.townPx;
const spr = (key, w, h, make) => memo('tp:' + key, () => { const s = new Spr(w, h); make(s); s.outline(); return s.canvas(); });
const cartArt = ore => ink('cart' + ore, 18, 13, g => { const i = C.iron, o = C.slate; if (ore) { for (const [x, y, q] of [[4.5, 3, 2.4], [9, 1.8, 2.8], [13.4, 2.8, 2.2], [7, 3.4, 2]]) { g.poly([[x - q, y + q], [x - q * .8, y - q * .3], [x - q * .1, y - q * .8], [x + q * .8, y - q * .4], [x + q, y + q]], o.m); g.poly([[x - q * .8, y - q * .3], [x - q * .1, y - q * .8], [x + q * .3, y - q * .4], [x - q * .3, y + q * .2]], o.l, o); } g.box(9.5, 1.6, 1, .5, C.copper.l, o); g.box(13, 3, 1, .5, C.copper.l, o); }
  g.poly([[1, 3.6], [17, 3.6], [15, 10], [3, 10]], i.m); g.poly([[1, 3.6], [4.4, 3.6], [5.4, 10], [3, 10]], i.l, i.m); g.poly([[13.4, 3.6], [17, 3.6], [15, 10], [12.6, 10]], i.d, i.m); g.box(1, 3.4, 16, 1, i.l); g.box(1.5, 6.8, 15, .5, i.d, i); g.poly([[11, 5], [12.6, 5], [12, 8.4], [11, 8]], C.copper.d, i); for (const x of [5, 13]) { g.ell(x, 11, 2, 1.8, i.x); g.ell(x, 11, 1, .9, i.d); } });
const anvilArt = () => ink('anvil', 14, 10, g => { const i = C.iron, w = C.wood; g.poly([[4, 6.4], [10, 6.4], [10.6, 9.6], [3.4, 9.6]], w.m); g.box(4, 6.4, 1.5, 3.2, w.l, w); g.line([[3.6, 8], [10.4, 8]], i.d); g.poly([[1, 1.6], [11, 1.2], [13.4, 1.8], [11, 3.6], [8.6, 4], [9.4, 6.2], [4.6, 6.2], [5.4, 4], [2, 3.6]], i.m); g.line([[1, 1.5], [12.6, 1.4]], i.h, null, .75); g.poly([[8, 3.8], [8.6, 4], [9.4, 6.2], [7.6, 6.2]], i.d, i); });
const troughArt = () => ink('trough', 16, 7, g => { const s = C.stone, w = C.water; g.poly([[0.6, 1.6], [15.4, 1.2], [14.8, 6.4], [1.2, 6.4]], s.m); g.poly([[.6, 1.6], [3, 1.6], [3.4, 6.4], [1.2, 6.4]], s.l, s.m); g.poly([[1.6, 1.8], [14.4, 1.5], [13.8, 3], [2.4, 3.2]], w.x); g.poly([[2.2, 2.2], [13.8, 1.9], [13.2, 3], [2.8, 3.1]], w.d); g.line([[4, 2.4], [8, 2.3]], w.l); block(g, 6, 4.2, 3.5, 1.5, s, 1); g.line([[11, 3.6], [11.6, 6]], s.d); });
const oreArt = () => ink('orepile', 16, 9, g => { const o = C.slate; for (const [x, y, q] of [[8, 2.6, 2.4], [4, 5.6, 2.8], [11.6, 4.8, 3], [7.6, 6, 2.6], [14, 7, 1.6], [1.8, 7.4, 1.4]]) { g.poly([[x - q, y + q * .7], [x - q * .9, y - q * .2], [x - q * .2, y - q * .8], [x + q * .7, y - q * .5], [x + q, y + q * .7]], o.d); g.poly([[x - q, y + q * .5], [x - q * .9, y - q * .2], [x - q * .2, y - q * .8], [x + q * .3, y - q * .2], [x, y + q * .7]], o.m); g.poly([[x - q * .9, y - q * .2], [x - q * .2, y - q * .8], [x + q * .3, y - q * .3], [x - q * .4, y]], o.l, o); } g.dots([[4, 5], [4.5, 5.5], [11, 5.6], [12.4, 4.4]], C.copper.l, o, .75); g.dots([[7.4, 6.6]], C.copper.h, o, .5); });
/* a banner hung from a pole, its foot split and one corner frayed, a device in thread that nobody has explained */
const bannerArt = col => ink('banner' + col, 8, 16, g => { const c = pal(mix(col, '#ffe8c8', .36), mix(col, '#ffe8c8', .16), col, mix(col, '#140c24', .34), mix(col, '#0c0814', .66)), o = C.gold; g.box(0, 0, 8, 1.25, C.wood.d); g.line([[0, 0], [7.5, 0]], C.wood.l); g.poly([[.6, 1.2], [7.4, 1.2], [7.2, 8], [7.5, 13.4], [5.6, 12.6], [4.1, 11], [2.6, 13.4], [.8, 14.6], [.4, 8]], c.m); g.poly([[.6, 1.2], [2.4, 1.2], [2.1, 8], [2.4, 13.4], [.8, 14.6], [.4, 8]], c.l, c.m); g.poly([[5.6, 1.2], [7.4, 1.2], [7.2, 8], [7.5, 13.4], [5.9, 12.6], [5.4, 7]], c.d, c.m); g.line([[1, 2.6], [7, 2.6]], o.d, c); g.poly([[4, 4.4], [5.4, 6.4], [4, 8.6], [2.6, 6.4]], o.m); g.line([[2.8, 6.2], [4, 4.6]], o.h, o); g.box(3.6, 6, .8, .9, c.d); });
/* a lobster pot: withies bent over a flat floor, a coil on top */
const potArt = (n = 0) => ink('pot' + n, 9, 8, g => { const w = C.wood, d = C.dark; g.soft([[.6, 7.4], [1, 3.6], [3, 1.4], [6, 1.4], [8, 3.6], [8.4, 7.4]], d.d); g.box(.6, 6.6, 7.8, 1, w.m); for (const p of [[[1, 6.6], [1.4, 3.6], [3, 1.8]], [[3.4, 6.6], [3.6, 3.4], [4, 1.6]], [[5.8, 6.6], [5.6, 3.4], [5, 1.6]], [[8, 6.6], [7.6, 3.6], [6, 1.8]]]) g.curve(p, w.l, null, .5); g.line([[1.2, 4.4], [7.8, 4.4]], w.m); g.line([[2.4, 2.4], [6.6, 2.4]], w.m); if (n % 2) { g.ell(4.6, 1.6, 2.2, 1, C.rope.d); g.ell(4.5, 1.3, 1.8, .7, C.rope.m); g.ell(4.5, 1.4, .8, .3, d.d); } else { g.ell(4.5, 5.6, 1.4, 1, d.x); g.ell(6.4, 6, 1, .7, C.red.m); } });
/* the quay's fish stalls: a striped sheet over a tilted slab of ice; v 1 has it rolled half back and an eel on a hook */
const stallArt = (col, v = 0) => ink('stall' + col + v, 30, 22, g => { const w = C.wood, c = pal(mix(col, '#fff0d8', .4), mix(col, '#fff0d8', .18), col, mix(col, '#181030', .32), mix(col, '#0c0818', .62)), l = C.linen, ic = C.snow, fs = [C.slate, C.water, C.fur]; for (const [x, y] of [[3, 6], [25.4, 5.6]]) { g.box(x, y, 1.75, 21 - y, w.m); g.box(x, y, .5, 21 - y, w.l); }
  g.poly([[2, 13.4], [27.6, 13], [28.2, 17.8], [1.6, 18.2]], w.m); g.poly([[2, 13.4], [27.6, 13], [26.6, 10.4], [3.4, 10.8]], ic.m); g.poly([[3.4, 10.8], [14, 10.6], [11, 12.6], [2.4, 13]], ic.l, ic); g.line([[2, 15.6], [28, 15.2]], w.d, w); g.line([[1.8, 13.6], [27.8, 13.2]], w.h, w); g.box(9, 13.8, .5, 4.2, w.d, w); g.box(19, 13.6, .5, 4.2, w.d, w);
  const fish = (x, y, q, f, d = 1) => { g.poly([[x - q * d, y], [x - q * .3 * d, y - q * .42], [x + q * .6 * d, y - q * .1], [x + q * 1.1 * d, y - q * .45], [x + q * 1.1 * d, y + q * .45], [x + q * .6 * d, y + q * .1], [x - q * .3 * d, y + q * .42]], f.d); g.line([[x - q * .8 * d, y - .3], [x + q * .5 * d, y - .3]], f.h, f); }; fish(6.6, 11.6, 2.4, fs[0]); fish(11.4, 12, 2, fs[1], -1); fish(16, 11.4, 2.6, fs[2]); if (!v) { fish(21, 11.8, 2.2, fs[0], -1); fish(24.6, 12, 1.4, fs[1]); } else { for (const x of [20, 21.8, 23.6]) g.poly([[x - .6, 9.6], [x + .8, 9.6], [x + 1, 12], [x - 1, 12]], C.red.m); g.curve([[24.4, 7], [24, 10], [25, 12.6], [24.2, 14.8]], C.dark.l, null, 1.2, .5); }
  const x1 = v ? 19 : 29.4, n = v ? 5 : 7; for (let i = 0; i < n; i++) { const a = .8 + i * (x1 - .8) / n, b = .8 + (i + 1) * (x1 - .8) / n, u = 2.6 + (a - .8) / 28.6 * 24.6, t = 2.6 + (b - .8) / 28.6 * 24.6, q = i % 2 ? l : c, dy = [0, .5, .2, .8, .3, 0, .6][i]; g.poly([[u, 1.6], [t, 1.5], [b, 7.4 + dy], [(a + b) / 2, 8.8 + dy], [a, 7.4 + dy]], q.m); g.poly([[u, 1.6], [t, 1.5], [(t + b) / 2 - .3, 3.8], [(u + a) / 2, 3.9]], q.l, q.m); g.line([[a + .3, 7.2 + dy], [b - .3, 7.2 + dy]], q.d, q); } if (v) { g.poly([[19, 2.4], [28, 2], [28.4, 4.4], [19, 5]], c.d); g.line([[19.4, 2.7], [27.8, 2.4]], c.l); } });
/* the slip: a boat half planked, her ribs still showing for'ard, sheerlegs over her and the steam box going */
const yardArt = () => ink('yard', 60, 34, g => { const w = C.oak, d = C.wood, k = C.dark; for (const [x, a] of [[14, 31], [29, 31.6], [44, 31]]) { g.box(x - 3, a - 3, 6, 2.6, k.m); g.box(x - 3, a - 3, 6, .75, k.l); } g.poly([[4, 32], [56, 31], [56, 32.6], [4, 33.4]], k.d);
  g.curve([[6, 14], [10, 23], [18, 28], [42, 28.4], [50, 24], [55, 12]], k.d, null, 1.5); g.poly([[6.4, 15], [54.6, 13], [50, 23.6], [42, 27.8], [18, 27.6], [10.4, 22.6]], C.hole.l); for (const [x, y0, y1] of [[36, 13.2, 27.6], [40, 13, 27.4], [44, 12.6, 26.6], [48, 12.4, 24.6], [51.6, 12.2, 21]]) { g.curve([[x + 1, y0], [x + .6, (y0 + y1) / 2], [x - 1.6, y1]], w.m, null, 1.25); g.curve([[x + .75, y0], [x + .3, (y0 + y1) / 2]], w.h, w); }
  g.poly([[6.4, 15], [35, 13.8], [33.6, 28], [18, 27.6], [10.4, 22.6]], d.m); g.poly([[6.4, 15], [35, 13.8], [34.8, 16.6], [7.6, 18]], d.l, d.m); for (const [a, b] of [[18, 16.8], [20.8, 20], [23.8, 23]]) g.curve([[7.6 + (a - 18) * .5, a], [20, a + .4], [34.4, b]], d.d, d); g.poly([[33, 24], [42, 24.6], [42, 26.4], [33, 26]], w.l); g.line([[7, 15], [54.4, 12.8]], w.l, null, 1); for (const [x, y] of [[12, 19], [21, 19.6], [29, 19], [16, 22.4], [26, 22.6]]) g.box(x, y, .5, .5, k.d);
  g.line([[24, 30], [31.6, 1.6]], k.m, null, 1.5); g.line([[23.8, 30], [31.2, 1.6]], k.l); g.line([[39, 30], [31.8, 1.6]], k.d, null, 1.5); g.line([[31.4, 3], [31.4, 11.6]], C.rope.m); g.box(30.4, 2.4, 2.4, 1.8, C.iron.d); g.box(29.4, 11, 4.6, 1.5, w.m); g.box(29.4, 11, 4.6, .5, w.h); g.box(1, 27, 7, 4, d.m); g.box(1, 27, 7, .75, d.l); g.soft([[7, 27], [8.6, 24.6], [8, 22.6], [10, 23.6], [9.4, 26.6]], C.linen.m); });
/* a washing day: no two lines hold the same things (v), and the wind is in some of it */
const washArt = (n, v = 0) => { const w = Math.max(20, n * 7 + 6); return ink(`wash${n}:${v}`, w, 14, g => { const p = C.dark; g.line([[1.5, 13.5], [1, 1.6]], p.m, null, 1.25); g.line([[w - 1.8, 13.5], [w - 1.4, 1.6]], p.m, null, 1.25); g.line([[.4, 1.8], [2, 1.4]], p.l); const y = x => 2.4 + Math.sin(x / w * Math.PI) * 1.4; g.curve([[1, 2], [w * .3, y(w * .3)], [w * .7, y(w * .7)], [w - 1.4, 2]], C.rope.d); const K1 = ['sheet', 'shirt', 'sock', 'dress', 'cloth', 'breeches', 'shirt', 'sheet'], CO = [C.linen, C.blue, C.red, C.pink, C.yellow, C.leather, C.white, C.green]; for (let i = 0; i < n; i++) { const x = 3 + i * 7, a = y(x + 2) - .2, k = K1[(i * 3 + v * 2 + n) % 8], c = CO[(i * 5 + v * 3 + n) % 8], s = v % 2 ? .8 : -.4;
    if (k === 'sheet') { g.poly([[x - .4, a], [x + 5.8, a + .3], [x + 6 + s, a + 6.6], [x + 3, a + 6], [x - .4 + s, a + 7]], c.m); g.poly([[x - .4, a], [x + 1.6, a], [x + 1.4 + s, a + 6.4], [x - .4 + s, a + 7]], c.l); g.line([[x + 4, a + 1], [x + 4 + s, a + 6]], c.d); } else if (k === 'shirt') { g.poly([[x + .8, a], [x + 4.6, a + .1], [x + 6.4 + s, a + 3], [x + 5.2 + s, a + 3.8], [x + 4.4, a + 2.4], [x + 4.6 + s, a + 6], [x + .8 + s, a + 6], [x + 1, a + 2.4], [x + .2 + s, a + 3.8], [x - .9 + s, a + 3]], c.m); g.line([[x + 1.2, a + .6], [x + 1.2 + s, a + 5.6]], c.l, null, .75); g.line([[x + 4, a + 2], [x + 4 + s, a + 5.6]], c.d); }
    else if (k === 'sock') { for (const d of [0, 3]) { g.poly([[x + d, a], [x + d + 1.7, a], [x + d + 1.7, a + 3], [x + d + 3, a + 4], [x + d + 2.4, a + 5], [x + d, a + 4]], c.m); g.box(x + d, a, 1.7, .8, c.l); } } else if (k === 'dress') { g.poly([[x + 1.4, a], [x + 3.8, a], [x + 3.6, a + 2.4], [x + 5.6 + s, a + 7.4], [x - .2 + s, a + 7.6], [x + 1.6, a + 2.4]], c.m); g.poly([[x + 1.6, a + 2.4], [x + 2.4, a + 2.4], [x + 1.6 + s, a + 7.4], [x - .2 + s, a + 7.6]], c.l); g.line([[x + 1.6, a + 2.4], [x + 3.6, a + 2.4]], c.d); } else if (k === 'breeches') { g.poly([[x + .6, a], [x + 4.6, a], [x + 5 + s, a + 5.6], [x + 3.2 + s, a + 5.6], [x + 2.7, a + 2], [x + 2 + s, a + 5.6], [x + .2 + s, a + 5.6]], c.m); g.line([[x + 1, a + .5], [x + .8 + s, a + 5]], c.l); } else { g.poly([[x + .6, a], [x + 4.4, a], [x + 4.6 + s, a + 3.6], [x + .4 + s, a + 3.8]], c.m); g.line([[x + 1, a + .4], [x + .9 + s, a + 3.2]], c.l, null, .75); g.line([[x + .6, a + 2.4], [x + 4.4, a + 2.4]], c.d); }
    g.dots([[x + 1, a - .6], [x + 4.2, a - .5]], C.wood.l); } }); };
const bollardArt = () => ink('bollard', 5, 6, g => { const i = C.iron; g.poly([[1.4, 2], [3.6, 2], [4, 5.6], [1, 5.6]], i.m); g.box(1.4, 2, .75, 3.6, i.l); g.box(3, 2, .75, 3.6, i.d); g.soft([[.6, 1.8], [1, .7], [3.8, .6], [4.4, 1.8], [2.5, 2.5]], i.m); g.line([[1, 1.2], [2.8, 1]], i.h); g.line([[1, 4], [4, 4.4]], C.rope.m); });
const PROPS = {
  /* the mine's rails: sleepers cut by eye, one or two gone, two worn rails that don't quite run true */
  rails: (K, p) => K.put(p.y + 4, () => { const w = p.x1 - p.x0; K.blit(ink('rails' + w, w + 2, 9, g => { const r = A.townPx.seeded('rails'); for (let x = 1; x < w - 2; x += 5.5 + r() * 2) { if (r() < .08) continue; const t = r() * 1.4 - .7, c = r() < .3 ? C.dark : C.wood; g.poly([[x + t, 1.4], [x + 2.6 + t, 1.2], [x + 2.6, 7.6], [x, 7.8]], c.m); g.line([[x + t, 1.6], [x, 7.6]], c.l); } for (const y of [2.6, 6]) { const q = []; for (let x = 0; x <= w; x += 24) q.push([x, y + (r() - .5) * .6]); g.curve(q, C.iron.d, null, 1); g.curve(q.map(([a, b]) => [a, b - .4]), C.iron.h); } }), p.x0, p.y - 3); }),
  cart: (K, p) => K.put(p.y, () => { const c = cartArt(p.ore ? 1 : 0); K.shadow(p.x + 9, p.y - 1, 8, 2); K.blit(c, p.x, p.y - LH(c)); }),
  anvil: (K, p) => K.put(p.y, () => { const c = anvilArt(); K.shadow(p.x + 7, p.y - 1, 6, 1.5); K.blit(c, p.x, p.y - LH(c)); }),
  trough: (K, p) => K.put(p.y, () => { const c = troughArt(); K.blit(c, p.x, p.y - LH(c)); }),
  ore: (K, p) => K.put(p.y, () => { const c = oreArt(); K.blit(c, p.x, p.y - LH(c)); }),
  banner: (K, p) => K.put(p.y, () => K.blit(bannerArt(p.col || '#8a2a24'), p.x, p.y - 16)),
  /* a steam vent in the rock: iron grate and a puff that rises from it (town_life's smoke) */
  vent: (K, p) => { K.META.chimneys.push([p.x + 2, p.y - 2]); K.put(p.y, () => K.blit(ink('vent', 10, 8, g => { const i = C.iron; g.soft([[1, 7], [1.4, 3.6], [4, 2], [7.6, 2.4], [9, 5], [8.6, 7.2]], C.slate.m); g.soft([[1.4, 5.4], [2, 3.6], [4, 2.4], [6, 2.6], [3, 4.6]], C.slate.l, C.slate); g.poly([[2.6, 3.6], [7.4, 3.6], [7.4, 6.4], [2.6, 6.4]], C.hole.d); for (const x of [3.6, 5, 6.4]) g.line([[x, 3.4], [x, 6.6]], i.m); g.line([[2.6, 5], [7.4, 5]], i.l); }), p.x - 3, p.y - 6)); },
  barrels: (K, p) => K.put(p.y, () => { const v = p.x % 3; for (let i = 0; i < (p.n || 3); i++) { const b = A.townPx.barrel(i > 2 ? 3 : (i + v) % 3); K.blit(b, p.x + i * 9 - (i > 2 ? 22 : 0), p.y - LH(b) - (i > 2 ? 7 : i % 2)); } }),
  crates: (K, p) => K.put(p.y, () => { for (let i = 0; i < (p.n || 2); i++) { const c = A.townPx.crate(i + p.x % 3); K.blit(c, i === 2 ? p.x + 6 : p.x + i * 11.5, p.y - LH(c) - (i === 2 ? 9 : i)); } }),
  pots: (K, p) => K.put(p.y, () => { for (let i = 0; i < (p.n || 3); i++) { const c = potArt(i); K.blit(c, p.x + (i % 3) * 8.5 + (i > 2 ? 4 : 0), p.y - LH(c) - (i > 2 ? 5 : i % 2)); } }),
  stall: (K, p) => K.put(p.y, () => { const c = stallArt(p.col || '#3a6ab0', p.x % 4 ? 0 : 1); K.shadow(p.x + 15, p.y - 1, 14, 2.5); K.blit(c, p.x, p.y - LH(c)); }),
  boatyard: (K, p) => K.put(p.y, () => { const c = yardArt(); K.blit(c, p.x, p.y - LH(c)); }),
  washline: (K, p) => K.put(p.y, () => { const c = washArt(p.n || 3, p.x % 5); K.blit(c, p.x, p.y - LH(c)); }),
  bollards: (K, p) => K.put(p.y, () => { const c = bollardArt(); for (let x = p.x0; x < p.x1; x += p.step || 48) K.blit(c, x, p.y - LH(c)); }),
  pines: (K, p) => { for (const [i, [x, b, sz]] of p.at.entries()) { const t = A.townPx.tree('pine', sz, K.T.leaf, i); K.put(b, () => { K.shadow(x + LW(t) / 2 + 2, b - 1, LW(t) * .35, 2.5); K.blit(t, x, b - LH(t) + 2); }); } },
  rocks: (K, p) => { for (const [i, [x, b, v]] of p.at.entries()) { const r = A.townPx.rock(p.col || '#6a6e7a', v, i); K.put(b, () => K.blit(r, x, b - LH(r))); } }
};

/* ======================= ground (A.TOWN_ART.ground): bands from the back of the town to the front ======================= */
const band = (K, b) => [b.x0 || 0, b.y0, (b.x1 || K.W) - (b.x0 || 0), (b.y1 == null ? K.H : b.y1) - b.y0];
/* setts: small dressed stones in courses with a lit top edge, grit in the joints */
const setts = (K, X, Y, w, h, col) => { const { f, FQ, TK } = K, dk = mix(col, '#0a0a14', .5), lt = mix(col, '#fff2c8', .2); f(dk, X, Y, w, h);
  for (let y = Y; y < Y + h; y += 3) for (let x = X - ((y / 3) % 2 ? 2 : 0); x < X + w; x += 4) { const v = hash2(x, y), c = v > .8 ? mix(col, '#1a1838', .14) : v < .15 ? mix(col, '#fff2c8', .08) : col, x0 = Math.max(X, x), x1 = Math.min(X + w, x + 4 - FQ);
    if (x1 <= x0) continue; f(c, x0, y, x1 - x0, Math.min(3, Y + h - y) - FQ); if (TK > 1) { f(lt, x0, y, x1 - x0, FQ); f(mix(c, '#1a1838', .25), x0, y + 3 - FQ * 2, x1 - x0, FQ); } } };
/* coursed rubble, the face of a sea wall or a terrace wall: rows of stones of varying length, a coping on top */
const rubble = (K, X, Y, w, h, col) => { const { f, FQ, TK } = K, dk = mix(col, '#0a0a14', .55), lt = mix(col, '#fff2c8', .22); f(dk, X, Y, w, h);
  for (let y = Y + 2, r = 0; y < Y + h; y += 3, r++) { let x = X - (r % 2) * 3; while (x < X + w) { const L = 4 + Math.floor(hash2(x, y) * 5), c = mix(col, hash2(y, x) > .5 ? '#1a1838' : '#fff2c8', hash2(x + 3, y) * .18), a = Math.max(X, x), e = Math.min(X + w, x + L - 1);
      if (e > a) { f(c, a, y, e - a, 3 - FQ); if (TK > 1) { f(lt, a, y, e - a, FQ); f(lt, a, y, FQ, 2); } } x += L; } }
  f(mix(col, '#fff2c8', .3), X, Y, w, 1); f(mix(col, '#fff2c8', .1), X, Y + 1, w, 1); f(dk, X, Y + 2 - FQ, w, FQ); };
/* a band painted pixel by pixel on the fine grid (the scene's own detail): fn(x, y) gives a colour for each fine pixel
   at scene coordinates, or null to leave it */
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const shade = (K, X, Y, w, h, fn) => { const k = K.TK, x0 = Math.round(X * k), y0 = Math.round(Y * k), W0 = Math.round(w * k), H0 = Math.round(h * k); if (W0 <= 0 || H0 <= 0) return;
  const id = K.x.getImageData(x0, y0, W0, H0), d = id.data, memoC = new Map(), rgb = c => { let v = memoC.get(c); if (!v) memoC.set(c, v = hexRGB(c)); return v; };
  for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) { const c = fn(X + (i + .5) / k, Y + (j + .5) / k); if (!c) continue; const v = rgb(c), o = (j * W0 + i) * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; }
  K.x.putImageData(id, x0, y0); };
/* natural rock: jittered cells, each a facet lit from the top left, cracks where two cells meet */
const cellAt = (x, y, cw, ch, seed) => { const gx = Math.floor(x / cw), gy = Math.floor(y / ch); let d1 = 1e9, d2 = 1e9, best = null;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const cx = gx + a, cy = gy + b, px = (cx + .15 + hash2(cx * 7 + seed, cy * 13) * .7) * cw, py = (cy + .15 + hash2(cx * 11, cy * 5 + seed) * .7) * ch, dx = (x - px) / cw, dy = (y - py) / ch, d = dx * dx + dy * dy;
    if (d < d1) { d2 = d1; d1 = d; best = [cx, cy, dx, dy]; } else if (d < d2) d2 = d; } return { id: best, edge: Math.sqrt(d2) - Math.sqrt(d1) }; };
const ROCK = ['#22242e', '#33363f', '#444858', '#585c6e', '#70758a'];
const rockPx = (x, y, seed = 1, ramp = ROCK, cw = 15, ch = 10) => { const c = cellAt(x, y, cw, ch, seed), [cx, cy, dx, dy] = c.id; if (c.edge < .07) return ramp[0]; if (c.edge < .13 && (dx > 0 || dy > 0)) return ramp[1];
  const t = 2.1 - dx * 1.6 - dy * 2.2 + (hash2(cx, cy + seed) - .5) * 1.1 + (hash2(Math.floor(x * 2), Math.floor(y * 2)) > .93 ? .8 : 0); return ramp[Math.max(1, Math.min(4, Math.round(t)))]; };
const GROUND = {
  /* Saltmere: the headland above the town, sandy turf and marram grass */
  headland: (K, b) => { const { f, rnd, FQ, TK, fg } = K, [X, Y, w, h] = band(K, b), base = '#5c6242'; f(base, X, Y, w, h);
    for (let i = 0; i < w * h / 30; i++) { const a = X + rnd() * w, c = Y + rnd() * h; f(rnd() < .5 ? '#6e7450' : '#4a5036', a, c, 2, 1); }
    for (let i = 0; i < 26; i++) { const a = X + rnd() * w, c = Y + rnd() * h, r = 8 + rnd() * 20; f('#7a7254', a - r, c, r * 2, 3); f('#8a8262', a - r * .6, c, r * 1.2, 1); }
    for (let i = 0; i < 90; i++) { const a = X + rnd() * w, c = Y + 2 + rnd() * (h - 4); f('#3a4028', a, c, 1, 4); f('#8a9a5a', a + 1, c - 1, 1, 4); f('#a8b070', a + 2, c + 1, 1, 2); }
    if (TK > 1) for (let i = 0, n = w * h / 8; i < n; i++) f(fg() < .5 ? '#6a7050' : '#4a5034', X + fg() * w, Y + fg() * h, FQ, FQ * 2); },
  track: (K, b) => { const { f, rnd } = K, [X, Y, w, h] = band(K, b); f('#4a4232', X, Y, w, h); f('#857858', X, Y + 1, w, h - 2); f('#9a8c68', X, Y + 2, w, 1); f('#6a5e44', X, Y + Math.round(h / 2), w, 1);
    for (let i = 0; i < w / 6; i++) f(rnd() < .5 ? '#a89a74' : '#6a5e44', X + rnd() * w, Y + 2 + rnd() * (h - 4), 2, 1); },
  setts: (K, b) => { const [X, Y, w, h] = band(K, b); setts(K, X, Y, w, h, b.col || '#7a7468'); K.f('rgba(6,8,14,.3)', X, Y, w, 2); },
  seawall: (K, b) => { const [X, Y, w, h] = band(K, b); rubble(K, X, Y + 2, w, h - 2, '#4e5060'); const { f } = K; f('#2a2a32', X, Y - 1, w, 1); f('#b4b4bc', X, Y, w, 1); f('#8a8a94', X, Y + 1, w, 1); f('rgba(6,8,14,.45)', X, Y + h, w, 3);
    for (let x = X + 30; x < X + w; x += 70) { f('#1a1a20', x, Y + 4, 3, 2); f('#3a5a3a', x - 1, Y + 6, 5, 1); f('rgba(40,60,40,.5)', x, Y + 6, 3, h - 6); } /* drain holes, weed below */
    for (let x = X + 5; x < X + w; x += 9) if (hash2(x, Y) > .55) f('#4a6a3a', x, Y + h - 1, 2 + (x % 3), 1); },
  yard: (K, b) => { const { f, rnd } = K, [X, Y, w, h] = band(K, b); f('#4e5238', X, Y, w, h); for (let i = 0; i < w * h / 40; i++) f(rnd() < .5 ? '#5e6244' : '#3e4230', X + rnd() * w, Y + rnd() * h, 2, 1);
    f('rgba(6,8,14,.35)', X, Y, w, 3); },
  /* the quay: big granite flags, wet patches, a coping edge with iron rings at the water */
  quay: (K, b) => { const { f, FQ, TK } = K, [X, Y, w, h] = band(K, b), col = '#6e6e76', dk = '#3a3a42'; f(dk, X, Y, w, h);
    for (let y = Y, r = 0; y < Y + h - 5; y += 6, r++) for (let x = X - (r % 2) * 5; x < X + w; x += 10) { const v = hash2(x, y), c = mix(col, v > .5 ? '#1a1838' : '#fff2c8', v * .16), a = Math.max(X, x), e = Math.min(X + w, x + 10 - FQ * 2);
      if (e > a) { f(c, a, y + FQ, e - a, 6 - FQ * 2); if (TK > 1) f(mix(c, '#fff2c8', .2), a, y + FQ, e - a, FQ); if (v > .86) f('rgba(140,180,210,.35)', a + 2, y + 2, 5, 2); } }
    const ey = Y + h - 5; f('#8a8a94', X, ey, w, 2); f('#a8a8b2', X, ey, w, 1); f('#2a2a32', X, ey + 2, w, 3); f('#3e5a3a', X, ey + 4, w, 1);
    for (let x = X + 24; x < X + w; x += 58) { f('#1a1a20', x, ey + 2, 3, 3); f('#8a8e9a', x + 1, ey + 3, 1, 1); } },
  sea: (K, b) => { const [X, Y, w, h] = band(K, b); K.water(X, Y, w, h, '#1e4a6a'); K.META.sea = [Y, K.H]; },
  /* a rocky point: boulders tumbling to the water under the lighthouse */
  point: (K, b) => { const [X, Y, w, h] = band(K, b), SEA = ['#1c2230', '#2a303c', '#3c4250', '#525868', '#6c7282'];
    for (const [dx, dy, r] of [[.2, .55, .3], [.55, .4, .34], [.8, .65, .3], [.4, .85, .32], [.7, .9, .28], [.15, .9, .22]]) { const rr = r * w, cx = X + dx * w, cy = Y + dy * h, ry = rr * .62;
      K.put(cy + ry * .5, () => shade(K, cx - rr - 1, cy - ry - 1, rr * 2 + 2, ry * 2 + 3, (x, y) => { const u = (x - cx) / rr, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) return null; if (d > .86) return SEA[0]; if (v > .55) return hash2(Math.floor(x * 3), Math.floor(y * 3)) > .7 ? '#2c4a56' : SEA[1];
        const c = rockPx(x, y, 31, SEA, 9, 7), lit = -u * .8 - v * 1.1; return lit > .7 && c !== SEA[0] ? SEA[4] : lit < -.5 && c !== SEA[0] ? SEA[1] : c; })); } },
  /* stone steps between two levels: lit treads, dark risers, a parapet each side */
  steps: (K, s) => { const { f, TK } = K, X = s.x, w = s.w || 12; f('#2a2a32', X - 2, s.y0, w + 4, s.y1 - s.y0); for (let y = s.y0; y < s.y1; y += 3) { f('#8a8a94', X, y, w, 2); f('#a4a4ae', X, y, w, 1); f('#3e3e48', X, y + 2, w, 1); if (TK > 1) f('#5a5a64', X + w - 1, y, 1, 2); }
    f('#9a9aa4', X - 2, s.y0, 1, s.y1 - s.y0); f('#5a5a64', X + w + 1, s.y0, 1, s.y1 - s.y0); },
  /* Cold Edge: the snow on the cliff top, its cornice curling over the edge */
  snowtop: (K, b) => { const { f, FQ } = K, [X, Y, w, h] = band(K, b); f('#c8d2e2', X, Y, w, h); for (let q = X; q < X + w; q += FQ) { const e = Y + h - 3 + Math.round(Math.sin(q / 11) * 1.5 + Math.sin(q / 4.3)); f('#e8eef8', q, e, FQ, 2); f('#9aa6bc', q, e + 2, FQ, 1); f('#5a6478', q, e + 3, FQ, Y + h + 2 - e - 3); }
    for (let i = 0; i < w / 5; i++) f(i % 2 ? '#dfe6f2' : '#aab4c8', X + hash2(i, 3) * w, Y + hash2(3, i) * (h - 4), 3, 1); },
  /* a cliff face: natural rock in facets lit from the top left, the shadow under the ledge above, a few icicles and
     snow lying on the small shelves */
  face: (K, b) => { const { f, FQ, rnd } = K, [X, Y, w, h] = band(K, b);
    shade(K, X, Y, w, h, (x, y) => { const c = rockPx(x, y * 1.15, Y | 0); return y - Y < 2.5 && Y > 0 ? ROCK[0] : y - Y < 5 && Y > 0 && c !== ROCK[0] ? ROCK[1] : c; });
    for (let i = 0; i < w / 36; i++) { const sx = X + rnd() * w, sy = Y + 10 + rnd() * (h - 22), L = 6 + rnd() * 16; f('#e0e8f4', sx, sy, L, 1); f('#9aa6bc', sx + 1, sy + 1, L - 2, FQ * 2); }
    if (b.icicles !== false && Y > 0) for (let q = X + 3; q < X + w; q += 9 + Math.floor(hash2(q, Y) * 14)) { const L = 2 + Math.floor(hash2(Y, q) * 4); f('#1e2230', q - FQ, Y, 1 + FQ * 2, L); f('#cfe0f2', q, Y, 1, L - 1); f('#ffffff', q, Y, FQ, 1); } },
  /* a ledge: smooth slate worn by boots, a paler trodden way along it, snow banked against the cliff and on the lip */
  ledge: (K, b) => { const { f, FQ } = K, [X, Y, w, h] = band(K, b), lip = Y + h - 4, R = ['#3a3d4a', '#4e5262', '#5e6374', '#6c7182', '#7e8496'], mid = Y + (lip - Y) * .62;
    shade(K, X, Y, w, lip - Y, (x, y) => { const c = cellAt(x, y * 2.2, 26, 16, 7); if (c.edge < .05) return R[0]; const worn = Math.abs(y - mid) < 3.2 ? 1 : 0, n = hash2(Math.floor(x * 3), Math.floor(y * 3)); return R[Math.min(4, 2 + worn + (n > .9 ? 1 : n < .08 ? -1 : 0) + (hash2(c.id[0], c.id[1]) > .7 ? 1 : 0) - (y - Y < 2 ? 1 : 0))]; });
    for (let q = X; q < X + w; q += FQ) { const d = 2 + Math.round(Math.sin(q / 17) * 1.5 + Math.sin(q / 6)); f('#c8d2e2', q, Y, FQ, d); f('#e8eef8', q, Y + d - 1, FQ, FQ); }
    for (let q = X; q < X + w; q += FQ) { const d = 1 + Math.round(Math.sin(q / 13 + 2) + 1); f('#dfe6f2', q, lip - d, FQ, d + 1); f('#f4f8ff', q, lip - d, FQ, FQ); }
    f('#454956', X, lip + 1, w, 2); f('#2a2c36', X, lip + 3, w, 1); },
  /* the valley under the hold: a snowfield with blue shadows and a trodden road */
  valley: (K, b) => { const { f, FQ, TK, rnd } = K, [X, Y, w, h] = band(K, b); f('#b4c0d4', X, Y, w, h); f('rgba(40,50,90,.25)', X, Y, w, 6);
    for (let i = 0; i < 40; i++) { const a = X + rnd() * w, c = Y + 8 + rnd() * (h - 10), r = 10 + rnd() * 26; f('#c8d2e4', a - r, c, r * 2, 2); f('#e2e8f4', a - r * .6, c, r * 1.2, 1); f('#94a0b8', a - r * .5, c + 2, r, 1); }
    if (b.road) { const [ry, x0, x1] = b.road; f('#8a8478', x0, ry - 4, x1 - x0, 8); f('#a09886', x0, ry - 3, x1 - x0, 2); f('#6a6458', x0, ry + 2, x1 - x0, 1); for (let q = x0; q < x1; q += 5) f('#b4aea0', q + hash2(q, 1) * 3, ry - 1 + hash2(1, q) * 3, 2, 1); }
    if (TK > 1) for (let i = 0, n = w * h / 9; i < n; i++) { const v = K.fg(); f(v < .5 ? '#d4dcea' : '#9aa6bc', X + K.fg() * w, Y + K.fg() * h, FQ * (1 + (v * 4 | 0)), FQ); } },
  /* steps cut in the rock: carved treads, a rope rail on posts */
  rocksteps: (K, s) => { const { f } = K, X = s.x, w = s.w || 12; f('#1e2028', X - 1, s.y0, w + 2, s.y1 - s.y0); for (let y = s.y0 + 1; y < s.y1; y += 4) { f('#7a7e8c', X, y, w, 3); f('#9aa0ae', X, y, w, 1); f('#e4ecf6', X + 1, y, w - 3, 1); f('#2e303a', X, y + 3, w, 1); }
    K.put(s.y1, () => { for (let y = s.y0 + 2; y < s.y1; y += 10) { f('#2a1c12', X + w, y, 2, 6); f('#6a4428', X + w, y, 1, 5); } for (let y = s.y0 + 3; y < s.y1 - 2; y++) f('#c8b890', X + w + 1 + Math.round(Math.sin((y - s.y0) / 10 * Math.PI)), y, 1, 1); }); }
};

/* ground and small things every town may use: grass, a dirt lane, open water and a round pond; trees, bushes, hay,
   fences, reeds, graves, stumps and mushrooms from the town painter's own small pieces */
const TP = () => A.townPx;
/* turf and trodden earth from one colour: the lit blade, a paler patch, the ground, a darker one, the deepest shade */
const turf = memo1((c) => TP().pal(mix(c, '#d6dc84', .42), mix(c, '#b4c468', .17), c, mix(c, '#12223a', .2), mix(c, '#0a1424', .46)));
const earth = memo1((c) => TP().pal(mix(c, '#f0dca8', .34), mix(c, '#e8cf98', .15), c, mix(c, '#1c1424', .28), mix(c, '#140c18', .54)));
/* a plot of ground with four edges that wander: nobody ever dug a straight one. a: how far */
const ragged = (t, x0, x1, y0, y1, a = 1.2) => { const side = (x, p, q) => { const o = [], n = Math.max(1, Math.round(Math.abs(q - p) / 7)); let d = 0; for (let i = 1; i < n; i++) { d = d * .7 + t.rr(-a, a) * 1.25; o.push([x + d, p + (q - p) * i / n]); } return o; }; return t.wander(x0 + t.rr(-a, a), x1 + t.rr(-a, a), y0, a, 9).concat(side(x1, y0, y1), t.wander(x0 + t.rr(-a, a), x1 + t.rr(-a, a), y1, a, 9).reverse(), side(x0, y1, y0)); };
Object.assign(GROUND, {
  /* turf: big quiet areas a shade lighter or darker, and tufts only where the plan's own marks put them */
  grass: (K, b) => { const L = K.land, [X, Y, w, h] = band(K, b), G = turf(b.col || '#2f5434'), t = K.hand('grass' + X + ',' + Y, G), whole = w >= K.W && h > 200;
    if (whole) L.box(X, Y, w, h, G.m); else if (b.x0 || b.x1 < K.W) { /* a paler plot inside other grass: its edge is only where the mowing stopped */ L.soft(ragged(t, X <= 0 ? -6 : X + 3, X + w >= K.W ? K.W + 6 : X + w - 3, Y + 2, Y + h - 2, 3.4).filter((p, i) => i % 3 === 0), G.m); } else { const top = t.wander(X, X + w, Y + 1, 1, 14), bot = t.wander(X, X + w, Y + h - 1, 1.4, 12); L.poly(top.concat(bot.reverse()), G.m); }
    const n = Math.round(w * h / 5200); for (let i = 0; i < n; i++) { const px = X + w * ((i * .618 + t.r() * .2) % 1), py = Y + h * t.r(), k = i % 3; t.patch(px, py, t.rr(16, 44), t.rr(3, 7), k ? G.l : G.d, G.m, .34, 10); } },
  dirt: (K, b) => { const [X, Y, w, h] = band(K, b), c = b.col || '#6a5236', D = earth(c), t = K.hand('dirt' + Y, D), y = Y + h / 2; t.way([[X - 6, y], [X + w * .22, y - .8], [X + w * .5, y + .8], [X + w * .78, y - .5], [X + w + 6, y + .4]], h - 1, D, { rut: true, rough: 1 }); },
  water: (K, b) => { const [X, Y, w, h] = band(K, b); K.water(X, Y, w, h, b.col || '#1e3a4a', b.foam !== false); if (b.meta === false) K.META.water.pop(); }, /* meta false: the plan lists its open water itself */
  /* a pond: trodden mud on the near side, deep at the back, one or two long lights on it, lily pads where they drifted */
  pond: (K, p) => { const L = K.land, S = TP().P.soil, Q = TP().pal('#a8cfd0', '#4d7f8c', '#2f5e70', '#244a5c', '#142c3a'), t = K.hand('pond' + p.cx, S), ring = (gx, gy, k) => { const o = []; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; o.push([p.cx + Math.cos(a) * (p.rx + gx) * (1 + k[i] * .5), p.cy + Math.sin(a) * (p.ry + gy) * (1 + k[i])]); } return o; }, k = Array.from({ length: 14 }, (v, i) => t.rr(-.09, .05) + [.05, .02, -.1, 0, .08, .04, -.05, -.12, .03, .07, 0, -.08, .06, -.02][i]);
    L.soft(ring(4, 3, k), S.d); L.soft(ring(4, 3, k).map(([x, y]) => [x, y + 1]), S.m, S.d); L.soft(ring(1, .5, k), S.x); L.soft(ring(0, 0, k).map(([x, y]) => [x + .5, y + 1]), Q.d, S.x); L.soft(ring(-3, -3, k).map(([x, y]) => [x + 1, y + 2.5]), Q.m, Q.d);
    t.patch(p.cx - p.rx * .3, p.cy + p.ry * .35, p.rx * .4, p.ry * .22, Q.l, Q.m, .25); for (const [a, b2, l] of [[-.62, -.28, .3], [-.1, -.5, .42], [.3, .1, .3], [-.35, .15, .2]]) t.ripple(p.cx + a * p.rx, p.cy + b2 * p.ry, l * p.rx, Q.l, Q); t.ripple(p.cx - .5 * p.rx, p.cy + .32 * p.ry, .24 * p.rx, Q.h, Q);
    const G = TP().P.green; for (const [i, [lx, ly]] of (p.lilies || []).entries()) { const x = p.cx + lx, y = p.cy + ly; for (const [a, b2, q] of [[0, 0, 2.4], [4.5, 1.5, 1.8], [-3.5, 2, 1.6]].slice(0, 2 + i % 2)) { L.ell(x + a, y + b2 + .5, q, q * .55, Q.x, Q); L.ell(x + a, y + b2, q, q * .55, G.m); L.poly([[x + a - q, y + b2 - .5], [x + a - q * .2, y + b2 - q * .55], [x + a, y + b2]], G.l, G.m); L.line([[x + a, y + b2], [x + a + q * .8, y + b2 - .5]], G.d, G); } if (i % 2) { L.box(x - 1, y - 1.5, 2, 1.5, TP().P.pink.l); L.box(x - .5, y - 2, 1, 1, TP().P.pink.h); } }
    K.META.water.push([p.cx - p.rx * .7, p.cy - p.ry * .6, p.rx * 1.4, p.ry * 1.2]); }
});
Object.assign(PROPS, {
  trees: (K, p) => { for (const [i, [x, b, sz]] of p.at.entries()) { const t = TP().tree(p.kind || 'oak', sz || 0, p.leaf || K.T.leaf, i); K.put(b, () => { K.shadow(x + LW(t) / 2 + 2, b - 1, LW(t) * .4, 3); K.blit(t, x, b - LH(t) + 2); }); } },
  bushes: (K, p) => { for (const [i, [x, y, v]] of p.at.entries()) { const t = TP().bush(p.leaf || K.T.leaf, v ? 1 + i % 2 : 0, i); K.put(y, () => K.blit(t, x, y - LH(t))); } },
  hay: (K, p) => { for (const [i, [x, y]] of p.at.entries()) K.put(y, () => { const t = TP().hay(i); K.shadow(x + 7, y - 1, 6, 2); K.blit(t, x, y - LH(t)); }); },
  fence: (K, p) => K.put(p.y + 1, () => TP().fence(K.f, p.x0, p.x1, p.y, p.col)),
  reeds: (K, p) => { for (const [i, [x, y]] of p.at.entries()) K.put(y, () => { K.blit(TP().reed(i), x, y - 12); if (i % 3 !== 1) K.blit(TP().reed(i + 1), x + 6, y - 11 + i % 2); }); },
  graves: (K, p) => { for (const [i, [x, y, v]] of p.at.entries()) K.put(y, () => K.blit(TP().grave(!!v, i), x, y - 12)); },
  stumps: (K, p) => { for (const [x, y] of p.at) K.put(y, () => K.blit(TP().stump(), x, y - 11)); },
  shrooms: (K, p) => { for (const [i, [x, y]] of p.at.entries()) K.put(y, () => K.blit(TP().shroom(i), x, y - 9)); }
});
/* a picture made of others laid side by side or one above another (a cottage and its garden, a hall and its oven) */
const glue = (parts, w, h) => { const K = (parts[0] && parts[0][0].fineK) || 1, c = document.createElement('canvas'); c.width = w * K; c.height = h * K; c.lw = w; c.lh = h; c.fineK = K;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; for (const [cv, X, Y] of parts) x.drawImage(cv, Math.round(X * K), Math.round(Y * K)); return c; };
/* an ordinary building from the town painter's own drawing (A.townBuilding) with its record moved by dx, dy */
const shift = (b, dx, dy) => ({ windows: b.windows.map(([a, c, w, h]) => [a + dx, c + dy, w, h]), chimney: b.chimney ? [b.chimney[0] + dx, b.chimney[1] + dy] : null, door: b.door ? [b.door[0] + dx, b.door[1] + dy] : null, lamps: (b.lamps || []).map(([a, c, col]) => [a + dx, c + dy, col]) });
A.TOWN_ART = { arch: ARCH, props: PROPS, ground: GROUND, landmark: LANDMARK, site: {},
  /* the painters' own tools, for the towns drawn in their own files (js/town_plan_<town>.js) */
  kit: { turf, earth, ragged, glue, shift, rec, sash, door, wallFace, roofEave, roofGable, chimneyAt, spr, band, setts, rubble, shade, cellAt, rockPx, ROCK, washArt, potArt, stallArt, cartArt, anvilArt, troughArt, bannerArt } };

/* ======================= the plans ======================= */
const W = 640;
A.TOWN_PLANS = {
  /* Saltmere: built up the slope to the harbour. Tall narrow terraces on two walks joined by steps, the quay below with
     the fish market, the chandler, the tavern, net sheds and a boatyard; the headland above with washing lines, the
     salt pans and the beacon; the lighthouse on its rocks. Gulls, harbour cats and crabs; no dogs, no hens. */
  saltmere: {
    bands: [{ k: 'headland', y0: 0, y1: 104 }, { k: 'track', y0: 40, y1: 54 }, { k: 'setts', y0: 104, y1: 121 }, { k: 'seawall', y0: 121, y1: 131 }, { k: 'yard', y0: 131, y1: 186 },
      { k: 'setts', y0: 186, y1: 203 }, { k: 'seawall', y0: 203, y1: 213 }, { k: 'yard', y0: 213, y1: 252 }, { k: 'quay', y0: 252, y1: 306, x1: 584 }, { k: 'sea', y0: 306 }, { k: 'sea', y0: 252, x0: 584, y1: 306 }, { k: 'point', x0: 560, y0: 286, x1: 640, y1: 352 }],
    stairs: [{ k: 'steps', x: 56, y0: 54, y1: 104 }, { k: 'steps', x: 214, y0: 121, y1: 186 }, { k: 'steps', x: 456, y0: 203, y1: 252 }],
    plots: [{ t: 'netshed', x: 6, base: 252, w: 40 }, { t: 'chandler', x: 52, base: 252, w: 34 }, { t: 'hall', x: 176, base: 252, w: 76 },
      { t: 'tavern', x: 258, base: 252, w: 48 }, { t: 'netloft', x: 352, base: 252, w: 44 }, { t: 'netshed', x: 404, base: 252, w: 44 }],
    props: [{ t: 'washline', x: 160, y: 34, n: 4 }, { t: 'washline', x: 380, y: 32, n: 3 }, { t: 'washline', x: 250, y: 150, n: 3 }, { t: 'washline', x: 520, y: 148, n: 2 },
      { t: 'stall', x: 186, y: 284, col: '#3a6ab0' }, { t: 'stall', x: 222, y: 286, col: '#b0402e' }, { t: 'boatyard', x: 362, y: 298 }, { t: 'pots', x: 92, y: 296, n: 5 }, { t: 'pots', x: 470, y: 296, n: 3 },
      { t: 'barrels', x: 300, y: 278, n: 3 }, { t: 'crates', x: 150, y: 290, n: 3 }, { t: 'bollards', x0: 60, x1: 580, y: 304, step: 62 }],
    landmark: { kind: 'lighthouse', x: 588, base: 336 },
    sites: { salt_saltpans: [104, 66], salt_lighthouse: [548, 66], salt_smokehouse: [136, 220], salt_nets: [312, 220], salt_boathouse: [8, 270], jetty: [300, 300] }, spare: [[104, 66]], /* every site stands below row 60, so its sign fits above it */
    house: { x: 302, base: 186, w: 26, sign: [30, -4], own: [10, 9], look: { style: 'terrace', w: 26, st: 3, v: 5, gable: true } },
    bell: { x: 544, y: 238, w: 16, h: 24 },
    lamps: [[122, 121], [330, 121], [544, 121], [96, 203], [392, 203], [600, 203], [160, 266], [446, 266]],
    boats: { x0: 14, x1: 290, y: 352 }, traps: [[24, 36], [470, 34], [620, 36]],
    folk: { at: [[196, 292], [232, 294], [210, 296], [300, 290], [120, 284], [400, 112], [520, 194]], n: [3, 7] },
    walk: [[[6, 47], [634, 47]], [[4, 113], [636, 113]], [[4, 195], [636, 195]], [[50, 268], [536, 268]], [[24, 47], [62, 47], [62, 113], [220, 113], [220, 195], [462, 195], [462, 268], [530, 268]]],
    life: { hens: false, cats: [[60, 170, 266], [330, 440, 194]], crabs: [[60, 560, 300]], gulls: 5, ravens: 0, goats: [] },
    clear: [[0, 104, W, 17], [0, 186, W, 17], [50, 254, 490, 26], [56, 54, 12, 50], [214, 121, 12, 65], [456, 203, 12, 49], [544, 238, 16, 24]]
  },
  /* Cold Edge: no houses standing free, the town is a cliff. Three ledges cut across it, joined by rock-cut steps,
     with doors, windows and flues cut into each face; the great forge on the middle ledge, the brewhouse and the mine's
     mouth with its rails on the lowest; the valley road and the hold's gate below. Goats, ravens, steam; no dogs. */
  ironpeak: {
    bands: [{ k: 'snowtop', y0: 0, y1: 16 }, { k: 'face', y0: 16, y1: 80, icicles: false }, { k: 'ledge', y0: 80, y1: 110 }, { k: 'face', y0: 110, y1: 162 }, { k: 'ledge', y0: 162, y1: 192 },
      { k: 'face', y0: 192, y1: 244 }, { k: 'ledge', y0: 244, y1: 276 }, { k: 'valley', y0: 276, y1: 360, road: [330, 120, 640] }],
    stairs: [{ k: 'rocksteps', x: 600, y0: 106, y1: 162 }, { k: 'rocksteps', x: 300, y0: 188, y1: 244 }, { k: 'rocksteps', x: 560, y0: 272, y1: 324 }],
    plots: [{ t: 'forge', x: 240, base: 162, w: 96 }, { t: 'brew', x: 378, base: 244, w: 58 }],
    props: [{ t: 'rails', x0: 80, x1: 548, y: 266 }, { t: 'cart', x: 150, y: 270, ore: true }, { t: 'cart', x: 418, y: 270 }, { t: 'anvil', x: 250, y: 186 }, { t: 'anvil', x: 318, y: 186 }, { t: 'trough', x: 284, y: 188 },
      { t: 'ore', x: 196, y: 262 }, { t: 'barrels', x: 440, y: 262, n: 4 }, { t: 'banner', x: 236, y: 134, col: '#8a2a24' }, { t: 'banner', x: 338, y: 134, col: '#2a4a8a' }, { t: 'banner', x: 46, y: 216, col: '#8a2a24' },
      { t: 'vent', x: 160, y: 130 }, { t: 'vent', x: 520, y: 40 }, { t: 'vent', x: 74, y: 60 }, { t: 'vent', x: 560, y: 214 },
      { t: 'pines', at: [[6, 14, 0], [40, 12, 1], [120, 14, 0], [210, 12, 0], [380, 14, 1], [470, 12, 0], [600, 14, 1], [16, 352, 2], [70, 320, 1], [250, 358, 2], [470, 356, 1], [620, 300, 0]] },
      { t: 'rocks', col: '#6a6e7a', at: [[100, 300, 0], [180, 352, 1], [360, 310, 0], [420, 350, 1], [530, 352, 0]] }],
    landmark: { kind: 'mineportal', x: 6, base: 248 },
    sites: { iron_furstore: [190, 62], iron_assay: [430, 62], hearth: [112, 146], iron_smelter: [472, 146], iron_lift: [96, 228], iron_gate: [590, 300] }, spare: [[40, 62], [520, 62]],
    house: { x: 300, base: 80, w: 36, sign: [40, -6], own: [-6, 20], look: { style: 'rock', w: 36, v: 2 } },
    bell: { x: 470, y: 296, w: 16, h: 24 }, /* the gong by the valley road, clear of the ledges' walks */
    lamps: [[150, 106], [540, 106], [60, 188], [430, 188]],
    traps: [[60, 352], [330, 350], [520, 352]],
    folk: { at: [[270, 190], [300, 192], [330, 190], [160, 262], [460, 262], [380, 334], [80, 104]], n: [3, 7] },
    walk: [[[6, 100], [594, 100]], [[4, 182], [636, 182]], [[134, 258], [636, 258]], [[140, 330], [584, 330]], [[20, 100], [606, 100], [606, 182], [306, 182], [306, 258], [566, 258], [566, 330], [200, 330]]],
    life: { hens: false, cats: [], crabs: [], gulls: 0, ravens: 3, goats: [[20, 170, 102], [480, 590, 102], [10, 90, 184], [140, 300, 346]] },
    clear: [[0, 80, W, 30], [0, 162, W, 30], [80, 244, 560, 32], [600, 106, 12, 56], [300, 188, 12, 56], [560, 272, 12, 52], [470, 296, 16, 24], [6, 190, 80, 58]]
  }
};
})();
