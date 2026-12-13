/* Idlewick: towns with a layout, an architecture and a trade of their own (owner, 13 Dec 2026: "I want them to have
   unique layouts, architecture and specialisms"; the approved proposal is in docs/town-identities.md).
   Each plan is data: the town's ground in bands from the back (north) to the front, its stairs, its rows of buildings
   (each row in the town's own kind of building, filled left to right with seeded widths), the buildings of its trade,
   its props, its landmark, its six restoration sites, its house plot, its bell post, the paths its townsfolk walk
   (polylines of their feet, js/town_walkers.js) and the animals that live there (js/town_life.js). The painter that
   reads a plan is planStage in js/town_scene.js; the kinds a plan names (ground, buildings, props, landmarks) are drawn
   here, in the town painter's engine (A.townPx: materials, top-left light, cool shadows, one-pixel outlines, fine detail
   at the scale shown). The trade is shown only: nothing here changes play.
   A town with no plan keeps the shared plan of two streets and a square. Saltmere and Ironpeak Hold are the first two.
   Scene: 640 x 360, seen from above at a slant; townsfolk about 12 px, homes two to three times that, sites 32 px. */
(() => {
const DQ = window.DQ, A = DQ && DQ.pixelArt; if (!A || !A.townPx) return;
const { Spr, mix, fixed, memo, hash2, GLASS, DARK_GLASS, LW, LH } = A.townPx;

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

  /* Ironpeak: a home cut into the cliff, only its carved front showing: a squat dwarf-height door in a dressed-stone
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
  /* Ironpeak: the great forge, a carved front round an arch with the furnace roaring in it, bellows and a coal heap */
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
  /* Ironpeak: the brewhouse, a low barrel-vaulted door, two round windows, a tankard on its sign and a copper pipe */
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
  /* Ironpeak: the mine's mouth in the cliff, timber-framed, its rails running out of the dark, a lamp on each post */
  mineportal: () => memo('lm:mineportal', () => { const w = 80, h = 58, s = new Spr(w, h), wood = s.mat(['#3a2414', '#5e3c22', '#7a5232', '#9a6e44', '#b88a5a']), hole = s.mat(fixed('#08070a')), deep = s.mat('#1a1820'), iron = s.mat('#6a6e7a'), snow = s.mat('#e4ecf6', { cool: '#5a6a9a' }), g = s.mat(fixed('#ffc060')), sign = s.mat('#c8b890');
    s.rect(14, 12, 52, 46, deep); s.rect(18, 16, 44, 42, hole, { flat: 0 }); for (let k = 0; k < 3; k++) s.rect(22 + k * 4, 20 + k * 4, 36 - k * 8, 38 - k * 4, deep, { flat: 1 + (k & 1) });
    for (const x of [26, 36, 44, 54]) s.line(x, 57, 36 + (x - 40) * .25 + 4, 30, iron, x < 40 ? 3 : 2); for (let y = 34; y < 58; y += 4) s.line(30 - (y - 34) * .3, y, 50 + (y - 34) * .3, y, wood, 1);
    for (const x of [10, 64]) { s.rect(x, 8, 6, 50, wood); s.line(x + 1, 9, x + 1, 56, wood, 3); } s.rect(6, 4, 68, 7, wood); s.line(6, 4, 73, 4, snow, 4); s.line(7, 3, 72, 3, snow, 3);
    s.line(16, 11, 24, 18, wood, 2); s.line(63, 11, 55, 18, wood, 2); s.rect(32, 0, 16, 5, sign); s.line(35, 1, 44, 4, s.mat('#3a3a44'), 1); s.line(44, 1, 35, 4, s.mat('#3a3a44'), 1); /* crossed picks */
    for (const x of [8, 70]) { s.rect(x, 16, 3, 4, g, { flat: 2 }); s.set(x, 15, iron, 1); }
    s.grain(wood, 5, .1); s.outline(); return { c: s.canvas(), w: LW(s), h: LH(s), lamps: [[9, 17], [71, 17]] }; })
};

/* ======================= props: the trade and the small things (A.TOWN_ART.props), drawn with the painter's kit ======================= */
const spr = (key, w, h, make) => memo('tp:' + key, () => { const s = new Spr(w, h); make(s); s.outline(); return s.canvas(); });
const cartArt = ore => spr('cart' + ore, 18, 13, s => { const ir = s.mat('#5a5e6a'), rv = s.mat(fixed('#a8acb8')), wh = s.mat('#26242a'); s.poly([[1, 3], [17, 3], [15, 10], [3, 10]], ir); s.edges(ir); s.line(1, 3, 16, 3, ir, 4);
  for (const x of [4, 9, 14]) s.set(x, 6, rv, 2); for (const x of [5, 13]) s.ell(x, 11, 1.8, 1.6, wh); if (ore) { const o = s.mat('#6a6a74'); for (const [x, y] of [[5, 2], [8, 1], [11, 2], [14, 2], [7, 3]]) s.ell(x, y, 2, 1.4, o); s.set(9, 1, s.mat(fixed('#e8a860')), 3); s.set(12, 2, s.mat(fixed('#c8e0f0')), 3); } });
const anvilArt = () => spr('anvil', 14, 10, s => { const ir = s.mat('#4a4e5a'), wd = s.mat('#6a4428'); s.rect(4, 6, 6, 4, wd); s.rect(5, 4, 4, 2, ir); s.rect(1, 1, 11, 3, ir); s.poly([[12, 1], [14, 2], [12, 3]], ir); s.line(1, 1, 11, 1, ir, 4); });
const troughArt = () => spr('trough', 16, 7, s => { const st = s.mat('#6a6a74'), wa = s.mat('#3a5a7a', { warm: '#c8f0ff' }); s.rect(0, 1, 16, 6, st); s.rect(1, 2, 14, 3, wa, { flat: 2 }); s.line(2, 2, 6, 2, wa, 4); });
const oreArt = () => spr('orepile', 16, 9, s => { const o = s.mat('#5e6270'); for (const [x, y, r] of [[4, 6, 3], [9, 5, 3.4], [13, 6, 2.6], [7, 3, 2.4], [11, 2.6, 2]]) s.ell(x, y, r, r * .8, o); s.set(8, 4, s.mat(fixed('#e0a050')), 3); s.set(12, 5, s.mat(fixed('#c8e0f0')), 3); });
const bannerArt = col => spr('banner' + col, 8, 16, s => { const c = s.mat(col), g = s.mat('#d8a840'), p = s.mat('#4a3a2a'); s.rect(0, 0, 8, 1, p); s.poly([[0, 1], [8, 1], [8, 14], [4, 11], [0, 14]], c); s.edges(c); s.ell(4, 6, 2, 2, g); s.set(4, 6, c, 1); });
const potArt = () => spr('pot', 9, 7, s => { const wk = s.mat('#8a6a42'), rp = s.mat('#c8b890'); s.ell(4.5, 4, 4, 3, wk); s.rect(1, 4, 8, 3, wk); for (let x = 2; x < 8; x += 2) s.line(x, 2, x, 6, wk, 1); s.ell(4.5, 2, 1.4, 1, rp); });
const stallArt = col => spr('stall' + col, 30, 22, s => { const wd = s.mat('#6a4a2c'), aw = s.mat(col), wh = s.mat('#ece8dc'), ice = s.mat('#c8dcea', { warm: '#ffffff' }), fsh = s.mat('#6a8aa8');
  s.rect(3, 9, 2, 12, wd); s.rect(25, 9, 2, 12, wd); s.rect(2, 13, 26, 5, wd); s.rect(3, 12, 24, 2, ice); for (let x = 4; x < 26; x += 3) s.ell(x + 1, 12, 1.4, .8, fsh);
  for (let k = 0; k < 6; k++) s.poly([[1 + k * 5, 2], [6 + k * 5, 2], [6 + k * 5, 9], [1 + k * 5, 9]], k % 2 ? wh : aw); for (let k = 0; k < 6; k++) s.ell(3.5 + k * 5, 9, 2.5, 1.2, k % 2 ? wh : aw); s.line(1, 2, 29, 2, aw, 4); });
const yardArt = () => spr('yard', 60, 34, s => { const wd = s.mat(['#3a2414', '#5e3c22', '#8a6038', '#a8804e', '#c8a070']), rp = s.mat('#c8b890'), pl = s.mat('#a8804e');
  s.rect(4, 28, 52, 3, s.mat('#5a5a62')); for (const x of [10, 26, 42]) s.rect(x, 22, 4, 6, wd); s.poly([[6, 22], [54, 22], [50, 14], [12, 14]], wd, { flat: 2 }); for (let x = 14; x < 50; x += 5) { s.line(x, 14, x - 2, 22, wd, 4); s.line(x + 1, 14, x - 1, 22, wd, 1); } s.line(10, 18, 52, 18, pl, 3); /* a hull's ribs on the stocks */
  s.line(30, 0, 22, 27, wd, 2); s.line(30, 0, 40, 27, wd, 3); s.line(30, 1, 30, 12, rp, 3); s.rect(28, 1, 4, 2, s.mat('#3a3a44')); });
const washArt = n => spr('wash' + n, Math.max(20, n * 7 + 6), 14, s => { const p = s.mat('#5a4430'), ln = s.mat('#c8c0a8'), W = Math.max(20, n * 7 + 6), cols = ['#f0ece4', '#8ab0d8', '#e8e0c0', '#c85a4a', '#f0ece4', '#a8c890'];
  s.rect(0, 2, 2, 12, p); s.rect(W - 2, 2, 2, 12, p); for (let x = 1; x < W - 1; x++) s.set(x, 3 + Math.round(Math.sin(x / (W - 2) * Math.PI) * 1.5), ln, 2);
  for (let i = 0; i < n; i++) { const x = 4 + i * 7, c = s.mat(cols[(i + n) % cols.length]); const y = 4 + Math.round(Math.sin(x / (W - 2) * Math.PI) * 1.5); s.rect(x, y, 5, 4 + (i % 2) * 2, c); s.edges(c); } });
const bollardArt = () => spr('bollard', 5, 6, s => { const ir = s.mat('#3a3e48'); s.rect(1, 2, 3, 4, ir); s.ell(2, 2, 2, 1.2, ir); s.edges(ir); });
const PROPS = {
  rails: (K, p) => K.put(p.y + 4, () => { const { f } = K; for (let q = p.x0; q < p.x1; q += 4) { f('#2a1c12', q, p.y - 1, 3, 6); f('#5e3c22', q, p.y - 1, 2, 5); }
    for (const dy of [0, 3]) { f('#26242c', p.x0, p.y + dy, p.x1 - p.x0, 1); f('#8a8e9a', p.x0, p.y + dy - (K.TK > 1 ? .5 : 1), p.x1 - p.x0, K.TK > 1 ? .5 : 1); } }),
  cart: (K, p) => K.put(p.y, () => { const c = cartArt(p.ore ? 1 : 0); K.shadow(p.x + 9, p.y - 1, 8, 2); K.blit(c, p.x, p.y - LH(c)); }),
  anvil: (K, p) => K.put(p.y, () => { const c = anvilArt(); K.shadow(p.x + 7, p.y - 1, 6, 1.5); K.blit(c, p.x, p.y - LH(c)); }),
  trough: (K, p) => K.put(p.y, () => { const c = troughArt(); K.blit(c, p.x, p.y - LH(c)); }),
  ore: (K, p) => K.put(p.y, () => { const c = oreArt(); K.blit(c, p.x, p.y - LH(c)); }),
  banner: (K, p) => K.put(p.y, () => K.blit(bannerArt(p.col || '#8a2a24'), p.x, p.y - 16)),
  /* a steam vent in the rock: iron grate and a puff that rises from it (town_life's smoke) */
  vent: (K, p) => { K.META.chimneys.push([p.x + 2, p.y - 2]); K.put(p.y, () => { const { f } = K; f('#141018', p.x - 1, p.y - 4, 7, 5); f('#3a3a46', p.x, p.y - 3, 5, 3); for (let i = 0; i < 5; i += 2) f('#6a6e7a', p.x + i, p.y - 3, 1, 3); }); },
  barrels: (K, p) => K.put(p.y, () => { const b = A.townPx.barrel(); for (let i = 0; i < (p.n || 3); i++) K.blit(b, p.x + i * 9 - (i > 2 ? 22 : 0), p.y - LH(b) - (i > 2 ? 6 : 0)); }),
  crates: (K, p) => K.put(p.y, () => { const c = A.townPx.crate(); for (let i = 0; i < (p.n || 2); i++) K.blit(c, p.x + i * 11, p.y - LH(c) - (i === 2 ? 8 : 0)); }),
  pots: (K, p) => K.put(p.y, () => { const c = potArt(); for (let i = 0; i < (p.n || 3); i++) K.blit(c, p.x + (i % 3) * 8 + (i > 2 ? 4 : 0), p.y - LH(c) - (i > 2 ? 5 : 0)); }),
  stall: (K, p) => K.put(p.y, () => { const c = stallArt(p.col || '#3a6ab0'); K.shadow(p.x + 15, p.y - 1, 14, 2.5); K.blit(c, p.x, p.y - LH(c)); }),
  boatyard: (K, p) => K.put(p.y, () => { const c = yardArt(); K.blit(c, p.x, p.y - LH(c)); }),
  washline: (K, p) => K.put(p.y, () => { const c = washArt(p.n || 3); K.blit(c, p.x, p.y - LH(c)); }),
  bollards: (K, p) => K.put(p.y, () => { const c = bollardArt(); for (let x = p.x0; x < p.x1; x += p.step || 48) K.blit(c, x, p.y - LH(c)); }),
  pines: (K, p) => { for (const [x, b, sz] of p.at) { const t = A.townPx.tree('pine', sz, K.T.leaf); K.put(b, () => { K.shadow(x + LW(t) / 2 + 2, b - 1, LW(t) * .35, 2.5); K.blit(t, x, b - LH(t) + 2); }); } },
  rocks: (K, p) => { for (const [x, b, v] of p.at) { const r = A.townPx.rock(p.col || '#6a6e7a', v); K.put(b, () => K.blit(r, x, b - LH(r))); } }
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
  /* Ironpeak: the snow on the cliff top, its cornice curling over the edge */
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
Object.assign(GROUND, {
  grass: (K, b) => { const { f, FQ, TK, fg, rnd } = K, [X, Y, w, h] = band(K, b), c = b.col || '#2f5434', lt = mix(c, '#fff2c8', .18), dk = mix(c, '#1a1838', .3); f(c, X, Y, w, h);
    for (let i = 0; i < w * h / 24; i++) f(rnd() < .5 ? lt : dk, X + rnd() * w, Y + rnd() * h, 2, 1);
    for (let i = 0; i < w * h / 70; i++) { const a = X + rnd() * w, y = Y + rnd() * h; f(lt, a, y, 1, 2); f(dk, a + 1, y + 2, 2, 1); }
    if (TK > 1) for (let i = 0, n = w * h / 9; i < n; i++) { const v = fg(); f(v < .55 ? mix(c, '#fff2c8', .24) : mix(c, '#1a1838', .34), X + fg() * w, Y + fg() * h, FQ, FQ * (1 + (v * 3 | 0))); }
    if (b.flowers) for (let i = 0; i < w * h * b.flowers / 1000; i++) { const a = X + rnd() * w, y = Y + rnd() * h; f(['#c86a8a', '#d8c060', '#e8e0f0', '#8aa8e8'][i % 4], a, y, 1, 1); if (TK > 1) f('#fff6d8', a, y, FQ, FQ); } },
  dirt: (K, b) => { const { f, FQ, TK, fg } = K, [X, Y, w, h] = band(K, b), c = b.col || '#6a5236', dk = mix(c, '#1a1838', .35), lt = mix(c, '#fff2c8', .18); f(dk, X, Y, w, h); f(c, X, Y + 1, w, h - 2);
    for (const r of b.ruts || [.3, .7]) { f(dk, X, Y + Math.round(h * r), w, 1); f(lt, X, Y + Math.round(h * r) + 1, w, TK > 1 ? FQ : 1); }
    if (b.verge) for (let q = X; q < X + w; q += 2) { const v = hash2(q, Y); f(b.verge, q, Y + Math.round(h / 2) - 1 + (v > .5 ? 0 : 1), 2, v > .7 ? 2 : 1); }
    for (let i = 0; i < w * h / 30; i++) { const a = X + fg() * w, y = Y + 1 + fg() * (h - 2); f(fg() < .5 ? lt : dk, a, y, TK > 1 ? FQ * 2 : 1, TK > 1 ? FQ : 1); }
    if (b.edge) { for (let q = X; q < X + w; q += FQ * 2) { const v = hash2(Math.round(q * 4), Y); if (v > .55) f(b.edge, q, Y - FQ, FQ * 2, FQ * 2); if (v < .3) f(b.edge, q, Y + h - FQ, FQ * 2, FQ * 2); } } },
  water: (K, b) => { const [X, Y, w, h] = band(K, b); K.water(X, Y, w, h, b.col || '#1e3a4a', b.foam !== false); if (b.meta === false) K.META.water.pop(); }, /* meta false: the plan lists its open water itself */
  pond: (K, p) => { const { f, FQ, TK } = K, col = p.col || '#24485a', dk = mix(col, '#0a0a20', .3), lt = mix(col, '#c8f0ff', .3), bank = p.bank || '#3e3424';
    for (let y = -p.ry - 1; y <= p.ry + 1; y += FQ) { const k = 1 - (y * y) / ((p.ry + 1) * (p.ry + 1)); if (k <= 0) continue; const hw = (p.rx + 1) * Math.sqrt(k) + Math.sin(y * 1.3 + p.cx) * .8; f(bank, p.cx - hw, p.cy + y, hw * 2, FQ); }
    for (let y = -p.ry; y <= p.ry; y += FQ) { const k = 1 - (y * y) / (p.ry * p.ry); if (k <= 0) continue; const hw = p.rx * Math.sqrt(k) + Math.sin(y * 1.3 + p.cx) * .8; f(y < -p.ry + 1.5 ? dk : col, p.cx - hw, p.cy + y, hw * 2, FQ);
      if (Math.round(y * TK) % (4 * TK) === 0) for (let q = -hw + 3; q < hw - 6; q += 11 + (Math.abs(Math.round(q * 3 + y)) % 7)) f(lt, p.cx + q, p.cy + y, 3, TK > 1 ? FQ : 1); }
    for (const [lx, ly] of p.lilies || []) { f('#2e5a2a', p.cx + lx - 1, p.cy + ly, 3, 2); f('#4e8a3e', p.cx + lx - 1, p.cy + ly, 2, 1); if (TK > 1) f('#f0e8f0', p.cx + lx + .5, p.cy + ly, FQ * 2, FQ * 2); }
    K.META.water.push([p.cx - p.rx * .7, p.cy - p.ry * .6, p.rx * 1.4, p.ry * 1.2]); }
});
Object.assign(PROPS, {
  trees: (K, p) => { for (const [x, b, sz] of p.at) { const t = TP().tree(p.kind || 'oak', sz || 0, p.leaf || K.T.leaf); K.put(b, () => { K.shadow(x + LW(t) / 2 + 2, b - 1, LW(t) * .4, 3); K.blit(t, x, b - LH(t) + 2); }); } },
  bushes: (K, p) => { for (const [x, y, v] of p.at) { const t = TP().bush(p.leaf || K.T.leaf, v || 0); K.put(y, () => K.blit(t, x, y - LH(t))); } },
  hay: (K, p) => { for (const [x, y] of p.at) K.put(y, () => { const t = TP().hay(); K.shadow(x + 7, y - 1, 6, 2); K.blit(t, x, y - LH(t)); }); },
  fence: (K, p) => K.put(p.y + 1, () => TP().fence(K.f, p.x0, p.x1, p.y, p.col)),
  reeds: (K, p) => { for (const [x, y] of p.at) K.put(y, () => K.blit(TP().reed(), x, y - 12)); },
  graves: (K, p) => { for (const [x, y, v] of p.at) K.put(y, () => K.blit(TP().grave(!!v), x, y - 12)); },
  stumps: (K, p) => { for (const [x, y] of p.at) K.put(y, () => K.blit(TP().stump(), x, y - 11)); },
  shrooms: (K, p) => { for (const [x, y] of p.at) K.put(y, () => K.blit(TP().shroom(), x, y - 9)); }
});
/* a picture made of others laid side by side or one above another (a cottage and its garden, a hall and its oven) */
const glue = (parts, w, h) => { const K = (parts[0] && parts[0][0].fineK) || 1, c = document.createElement('canvas'); c.width = w * K; c.height = h * K; c.lw = w; c.lh = h; c.fineK = K;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; for (const [cv, X, Y] of parts) x.drawImage(cv, Math.round(X * K), Math.round(Y * K)); return c; };
/* an ordinary building from the town painter's own drawing (A.townBuilding) with its record moved by dx, dy */
const shift = (b, dx, dy) => ({ windows: b.windows.map(([a, c, w, h]) => [a + dx, c + dy, w, h]), chimney: b.chimney ? [b.chimney[0] + dx, b.chimney[1] + dy] : null, door: b.door ? [b.door[0] + dx, b.door[1] + dy] : null, lamps: (b.lamps || []).map(([a, c, col]) => [a + dx, c + dy, col]) });
A.TOWN_ART = { arch: ARCH, props: PROPS, ground: GROUND, landmark: LANDMARK,
  /* the painters' own tools, for the towns drawn in their own files (js/town_plan_<town>.js) */
  kit: { glue, shift, rec, sash, door, wallFace, roofEave, roofGable, chimneyAt, spr, band, setts, rubble, shade, cellAt, rockPx, ROCK, washArt, potArt, stallArt, cartArt, anvilArt, troughArt, bannerArt } };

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
    rows: [{ t: 'terrace', base: 104, x0: 0, x1: W, w: [20, 30], st: [2, 3], gaps: [[48, 76], [96, 142], [540, 586]] }, { t: 'terrace', base: 186, x0: 0, x1: W, w: [20, 30], st: [2, 3], gaps: [[206, 234], [296, 332]] }],
    plots: [{ t: 'netshed', x: 6, base: 252, w: 40 }, { t: 'chandler', x: 52, base: 252, w: 34 }, { t: 'netshed', x: 98, base: 252, w: 30 }, { t: 'hall', x: 176, base: 252, w: 76 },
      { t: 'tavern', x: 258, base: 252, w: 48 }, { t: 'netloft', x: 352, base: 252, w: 44 }, { t: 'netshed', x: 404, base: 252, w: 44 }, { t: 'netshed', x: 476, base: 252, w: 36 }, { t: 'terrace', x: 518, base: 252, w: 26, st: 3, v: 21, gable: true }],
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
  /* Ironpeak Hold: no houses standing free, the town is a cliff. Three ledges cut across it, joined by rock-cut steps,
     with doors, windows and flues cut into each face; the great forge on the middle ledge, the brewhouse and the mine's
     mouth with its rails on the lowest; the valley road and the hold's gate below. Goats, ravens, steam; no dogs. */
  ironpeak: {
    bands: [{ k: 'snowtop', y0: 0, y1: 16 }, { k: 'face', y0: 16, y1: 80, icicles: false }, { k: 'ledge', y0: 80, y1: 110 }, { k: 'face', y0: 110, y1: 162 }, { k: 'ledge', y0: 162, y1: 192 },
      { k: 'face', y0: 192, y1: 244 }, { k: 'ledge', y0: 244, y1: 276 }, { k: 'valley', y0: 276, y1: 360, road: [330, 120, 640] }],
    stairs: [{ k: 'rocksteps', x: 600, y0: 106, y1: 162 }, { k: 'rocksteps', x: 300, y0: 188, y1: 244 }, { k: 'rocksteps', x: 560, y0: 272, y1: 324 }],
    rows: [{ t: 'rock', base: 80, x0: 4, x1: 636, w: [30, 40], gaps: [[184, 230], [292, 346], [424, 470]] },
      { t: 'rock', base: 162, x0: 4, x1: 636, w: [30, 40], gaps: [[104, 152], [228, 352], [464, 512], [592, 620]] },
      { t: 'rock', base: 244, x0: 88, x1: 636, w: [30, 40], gaps: [[88, 134], [290, 322], [374, 440]] }],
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
