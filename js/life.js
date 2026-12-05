/* Idlewick: life on still screens (polish stage 4, owner 28 Nov 2026: "Alive at rest"; docs/polish-pass.md).
   js/life_rules.js holds the timings table (seconds) and the decisions as pure functions; this file only draws what they
   decide, on the one frame clock (DQ.frame), touching only the pictures that are on screen:
   - the map: cloud shadows drift across, smoke rises from the chimneys of towns you have restored (only those), a boat
     you own bobs off Saltmere, a few birds cross now and then, the sea glints, and the hero on their town blinks. One
     canvas at the map's own size laid between the map and its towns, so the towns, names and pin stay on top and
     clickable.
   - the shop: each town's keeper behind the counter in the shop's header (a hero-style chibi drawn in code, 64 x 40 at
     a whole-number scale, placed where it covers nothing and left out where nothing is free), who blinks, polishes a
     mug or glances about, nods when you buy and waves when you sell.
   - quest givers' portraits (Quests, People, the conversation screen, letters): they blink, breathe (shoulders up a
     pixel) and look expectant while a quest of theirs is ready to hand in. Frames of the same 32 x 32 portrait.
   - the field guide's selected entry: a creature or animal you have met breathes and now and then hops or leans; a fish
     sways; a tree rustles in a gust; ore glints. Locked entries (silhouettes) never move.
   - the Collection and the Museum: one thing you have found at a time catches the light, the selected one more often.
   - Skill levels: a maxed bar gets a slow brass shimmer (CSS, css/hearthside.css).
   There is no sound. Nothing here runs in a simulation, a forecast or a hidden window (the frame clock stops), and what
   is off screen is skipped (IntersectionObserver). Under Reduce effects and reduced motion each picture shows one
   resting frame and nothing moves. It never draws from the game's random rolls (Math.random) and never touches the save.
   tests/polish-life.cjs. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, L = DQ.LIFE;
if (!L || !UI || !DQ.frame) return;
const T = L.T;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const gate = () => L.gate({ sim: !!(DQ.sim && DQ.sim.on), forecasting: !!DQ.forecasting, hidden: document.hidden, calm: calm() });
const zoom = () => DQ.zoom || 1;
const A = () => DQ.pixelArt;

const life = DQ.life = {
  enabled: true,           /* off: every picture rests (for measuring the cost of a frame before and after) */
  at: null,                /* tests: a fixed time in seconds instead of the clock */
  stats: { frames: 0, busyMs: 0, maxMs: 0, writes: 0, scans: 0, reacts: { nod: 0, wave: 0 }, last: [] },
  parts: () => [...parts.values()].map(p => p.kind)
};
const now = () => life.at != null ? life.at : performance.now() / 1000;
let writes = 0; /* style and attribute changes this frame (the tests bound them) */
const setSrc = (img, url) => { if (url && img.getAttribute('src') !== url) { img.setAttribute('src', url); writes++; } };
const setStyle = (el, k, v) => { if (el.style[k] !== v) { el.style[k] = v; writes++; } };
const keep = []; const preload = url => { if (!url) return; const im = new Image(); im.src = url; if (im.decode) im.decode().catch(() => {}); keep.push(im); if (keep.length > 240) keep.splice(0, keep.length - 240); };

/* ---------- what is on screen ---------- */
const vis = new WeakMap();
const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { for (const e of es) vis.set(e.target, e.isIntersecting); }) : null;
const watch = el => { if (!vis.has(el)) { vis.set(el, true); if (io) io.observe(el); } };
const onScreen = el => el.isConnected && vis.get(el) !== false;
/* the pixels of an image (art drawn in code: same origin), cached by its source */
const pixCache = new Map();
const pixelsOf = img => { const src = img && img.getAttribute('src'); if (!src || !img.complete || !img.naturalWidth) return null; if (pixCache.has(src)) return pixCache.get(src);
  const w = img.naturalWidth, h = img.naturalHeight, lg = A() && A().logicalOf && A().logicalOf(src), K = lg ? Math.max(1, Math.round(w / lg[0])) : 1; /* a fine drawing: K x K device pixels per art pixel */
  if (w / K > 128 || h / K > 128) { pixCache.set(src, null); return null; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0); let d; try { d = x.getImageData(0, 0, w, h).data; } catch (e) { pixCache.set(src, null); return null; }
  const o = { w, h, d, K, at: (i, j) => i < 0 || j < 0 || i >= w || j >= h ? null : [d[(j * w + i) * 4], d[(j * w + i) * 4 + 1], d[(j * w + i) * 4 + 2], d[(j * w + i) * 4 + 3]] };
  if (pixCache.size > 200) pixCache.clear(); pixCache.set(src, o); return o; };
/* a frame made from an image's own pixels: rows above `cut` (a share of the drawing's height) moved by (dx, dy) */
const frameCache = new Map();
const shifted = (img, cut, dx, dy) => { const p = pixelsOf(img); if (!p) return null; const key = img.getAttribute('src').length + ':' + img.getAttribute('src').slice(-48) + ':' + cut + ':' + dx + ':' + dy; if (frameCache.has(key)) return frameCache.get(key);
  let y0 = p.h, y1 = -1; for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.d[(j * p.w + i) * 4 + 3]) { y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  if (y1 < 0) { frameCache.set(key, null); return null; }
  const lim = y0 + Math.round((y1 - y0 + 1) * cut), c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const x = c.getContext('2d'), out = x.createImageData(p.w, p.h);
  out.data.set(p.d);
  /* the moved part is drawn over the rest, so nothing tears where they meet */
  for (let j = y0; j < lim; j++) for (let i = 0; i < p.w; i++) { const k = (j * p.w + i) * 4; if (!p.d[k + 3]) continue; const X = i + dx * p.K, Y = j + dy * p.K; if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue; const q = (Y * p.w + X) * 4; for (let n = 0; n < 4; n++) out.data[q + n] = p.d[k + n]; }
  if (dy < 0) for (let r = lim - p.K; r < lim; r++) for (let i = 0; i < p.w; i++) { const k = (r * p.w + i) * 4, below = ((r + p.K) * p.w + i) * 4; if (r >= 0 && r + p.K < p.h && p.d[below + 3] && !out.data[k + 3]) for (let n = 0; n < 4; n++) out.data[k + n] = p.d[below + n]; }
  x.putImageData(out, 0, 0); const u = c.toDataURL(); if (p.K > 1 && A().setLogical) A().setLogical(u, p.w / p.K, p.h / p.K); preload(u); if (frameCache.size > 200) frameCache.clear(); frameCache.set(key, u); return u; };
/* the glint: a five-pixel sparkle, drawn once */
let sparkUrl = '';
const spark = () => { if (sparkUrl) return sparkUrl; const c = document.createElement('canvas'); c.width = 5; c.height = 5; const x = c.getContext('2d');
  const P = (i, j, col) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); }; P(2, 0, '#fff2c8'); P(2, 4, '#fff2c8'); P(0, 2, '#fff2c8'); P(4, 2, '#fff2c8'); P(2, 1, '#ffffff'); P(2, 3, '#ffffff'); P(1, 2, '#ffffff'); P(3, 2, '#ffffff'); P(2, 2, '#ffffff');
  return (sparkUrl = c.toDataURL()); };
const sparkEl = () => { const s = document.createElement('img'); s.className = 'lw-spark pxa'; s.alt = ''; s.setAttribute('aria-hidden', 'true'); s.draggable = false; s.src = spark(); s.style.opacity = '0'; return s; };
/* place a sparkle over pixel (x, y) of an image, at the image's own scale, inside the image's box */
const natW = img => (A() && A().natOf ? A().natOf(img)[0] : img.naturalWidth) || 1; /* the drawing's logical width (fine drawings, 5 Dec 2026) */
const sparkOver = (sp, img, x, y) => { const nw = natW(img), K = Math.max(1, Math.round((img.naturalWidth || nw) / nw)), k = Math.max(1, Math.round(img.offsetWidth / nw)); x = Math.floor(x / K); y = Math.floor(y / K); setStyle(sp, 'width', 5 * k + 'px'); setStyle(sp, 'height', 5 * k + 'px');
  setStyle(sp, 'left', (img.offsetLeft + (x - 2) * k) + 'px'); setStyle(sp, 'top', (img.offsetTop + (y - 2) * k) + 'px'); };

/* ================= the map ================= */
const CHIMNEYS = [[-9, -31], [9, -29]]; /* from a town's centre, in map units, above its roof */
const towns = () => (D.TOWNS || []).map(t => { const P = Object.entries(D.PROJECTS || {}).filter(([, p]) => p.town === t.id), st = S();
  return { id: t.id, x: t.x, y: t.y, open: !!(DQ.townUnlocked && DQ.townUnlocked(t.id)), done: P.filter(([id]) => st.projects && st.projects[id] && !(st.damaged || {})[id]).length, total: P.length }; });
const ownedBoats = () => (D.BOATS || []).filter(b => DQ.have && DQ.have(b[0]) > 0).map(b => b[2]);
const cloudArt = new Map();
const cloudCanvas = i => { if (cloudArt.has(i)) return cloudArt.get(i); const w = 20 + (i * 7) % 9, h = 7 + (i * 3) % 4, cells = L.cloudCells(i * 3 + 1, w, h), c = document.createElement('canvas'); c.width = w * 5; c.height = h * 5;
  const x = c.getContext('2d'); x.fillStyle = `rgba(6,14,28,${T.map.cloud.alpha})`; for (const [a, b] of cells) x.fillRect(a * 5, b * 5, 5, 5); cloudArt.set(i, c); return c; };
const boatCanvas = (col, tilt) => { const k = col + tilt; if (cloudArt.has(k)) return cloudArt.get(k); const c = document.createElement('canvas'); c.width = 25; c.height = 20; const x = c.getContext('2d'), P = (i, j, cc) => { x.fillStyle = cc; x.fillRect(i * 5, j * 5, 5, 5); };
  P(2, 0, '#efe6cf'); P(2, 1, '#efe6cf'); P(1 + tilt, 1, '#d8cbb0'); P(2, 2, '#5a3a22'); [0, 1, 2, 3, 4].forEach(i => P(i, 2, i === 0 || i === 4 ? '#3a2416' : col)); [1, 2, 3].forEach(i => P(i, 3, '#3a2416')); cloudArt.set(k, c); return c; };
const birdCanvas = (flap, ltr) => { const k = 'bird' + flap + ltr; if (cloudArt.has(k)) return cloudArt.get(k); const c = document.createElement('canvas'); c.width = 15; c.height = 10; const x = c.getContext('2d'); x.fillStyle = '#1c1a24';
  const rows = flap ? ['x.x', '.x.'] : ['.x.', 'x.x']; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'x') x.fillRect(i * 5, j * 5, 5, 5); })); cloudArt.set(k, c); return c; };

const mapPart = svg => {
  const base = svg.querySelector(':scope > image'); if (!base) return null;
  /* a canvas of its own laid exactly over the map (its own layer: the map's picture is never repainted for it) */
  const host = svg.parentElement, cv = document.createElement('canvas'); cv.width = 980; cv.height = 500; cv.className = 'lw-maplife'; cv.setAttribute('aria-hidden', 'true');
  host.classList.add('lw-maplife-host'); host.appendChild(cv);
  const x = cv.getContext('2d');
  const place = () => { const z = zoom(), hr = host.getBoundingClientRect(), r = svg.getBoundingClientRect(), k = Math.min(r.width / 980, r.height / 500), w = 980 * k, h = 500 * k;
    const hs = getComputedStyle(host), bl = parseFloat(hs.borderLeftWidth) || 0, bt = parseFloat(hs.borderTopWidth) || 0;
    Object.assign(cv.style, { left: ((r.left - hr.left + (r.width - w) / 2) / z - bl) + 'px', top: ((r.top - hr.top + (r.height - h) / 2) / z - bt) + 'px', width: w / z + 'px', height: h / z + 'px' }); };
  place(); const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null; if (ro) ro.observe(svg);
  const T0 = towns(), plan = L.mapPlan({ towns: T0, boats: ownedBoats(), here: S().town }), cells = UI.mapCells || { sea: [], shore: [] };
  const fog = T0.filter(t => !t.open), sea = L.clearSea(cells.sea, fog), salt = D.TOWN && D.TOWN.saltmere, harbour = salt && plan.boats ? L.nearestSea(L.clearSea(cells.shore, fog), salt.x, salt.y) : null;
  const chimneys = []; for (const s of plan.smoke) { const t = D.TOWN[s.id]; for (let c = 0; c < s.chimneys; c++) chimneys.push({ x: t.x + CHIMNEYS[c][0], y: t.y + CHIMNEYS[c][1], n: chimneys.length }); }
  const boatCols = (D.BOATS || []).filter(b => DQ.have && DQ.have(b[0]) > 0).slice(-plan.boats).map(b => b[6] || '#a07a4f');
  const pin = svg.querySelector('#hero-pin image'), look = S().look, pinBase = pin && pin.getAttribute('href'), pinBlink = pin && DQ.heroBustFrameUrl ? DQ.heroBustFrameUrl(look, 'blink') : null;
  if (pinBlink) preload(pinBlink);
  let rested = false, dirty = [[0, 0, 980, 500]];
  /* only what was drawn last frame is cleared (a few small boxes, not the whole map) */
  const img = (c, X, Y) => { x.drawImage(c, X, Y); next.push([X - 1, Y - 1, c.width + 2, c.height + 2]); }, box = (X, Y, w, h) => { x.fillRect(X, Y, w, h); next.push([X - 1, Y - 1, w + 2, h + 2]); };
  let next = [];
  const draw = (t, still) => {
    for (const r of dirty) x.clearRect(r[0], r[1], r[2], r[3]); next = []; writes++;
    for (let i = 0; i < T.map.cloud.n; i++) { const c = L.cloudAt(i, still ? 40 + i * 30 : t); img(cloudCanvas(i), Math.round(c.x), c.y); }
    for (const ch of chimneys) for (let j = 0; j < T.map.smoke.puffs; j++) { const p = L.puff(ch.n, j, still ? 1.2 + j * 1.1 : t); if (p.a <= 0) continue;
      x.fillStyle = `rgba(222,214,200,${p.a})`; const s = p.cells * 5; box(Math.round(ch.x + p.dx - s / 2), Math.round(ch.y + p.dy - s / 2), s, s); }
    if (harbour) boatCols.forEach((col, i) => { const b = still ? { dy: 0, tilt: 0 } : L.boatBob(t, i); img(boatCanvas(col, b.tilt), harbour[0] * 5 - 10 + i * 24, harbour[1] * 5 - 14 + b.dy); });
    if (!still) { for (const g of L.glintsAt(t, sea)) { x.fillStyle = `rgba(220,240,255,${g.a})`; const X = g.i * 5, Y = g.j * 5; box(X + 1, Y + 1, 3, 3); if (g.big) { box(X - 2, Y + 2, 9, 1); box(X + 2, Y - 2, 1, 9); } }
      const birds = L.birdsAt(t); if (birds) for (const b of birds) img(birdCanvas(b.flap, b.ltr), b.x, b.y); }
    dirty = next;
    if (pin && pinBlink) { const blink = !still && L.inSlot(L.seedOf('pin'), t, T.map.blink.slot, T.map.blink.dur) >= 0, want = blink ? pinBlink : pinBase; if (pin.getAttribute('href') !== want) { pin.setAttribute('href', want); writes++; } }
  };
  return { kind: 'map', el: svg, plan, chimneys: chimneys.length, boats: harbour ? boatCols.length : 0,
    tick(t, still) { if (still) { if (!rested) { draw(t, true); rested = true; } return; } rested = false; draw(t, false); },
    dispose() { if (ro) ro.disconnect(); cv.remove(); } };
};

/* ================= the shopkeeper ================= */
const GOODS = {
  loaf: ['#c98a48', (s, x, y, r) => { s.ell(x + 2, y + 3, 2.6, 1.6, r); }], jar: ['#7aa0b8', (s, x, y, r) => { s.rect(x + 1, y + 1, 3, 4, r); s.rect(x + 1, y, 3, 1, A().ramp('#c8a060')); }],
  pot: ['#a86a3a', (s, x, y, r) => { s.ell(x + 2, y + 3, 2, 2, r); }], sack: ['#c8b080', (s, x, y, r) => { s.rect(x, y + 1, 5, 4, r); s.rect(x + 1, y, 3, 1, r); }],
  wheat: ['#e0c060', (s, x, y, r) => { for (const i of [0, 2, 4]) s.line(x + i, y, x + 2, y + 4, r); }], fish: ['#8ab0c8', (s, x, y, r) => { s.rect(x, y + 2, 4, 2, r); s.fix(x + 4, y + 1, '#6a90a8'); s.fix(x + 4, y + 4, '#6a90a8'); }],
  rope: ['#c8a870', (s, x, y, r) => { s.ell(x + 2, y + 3, 2.4, 1.8, r); s.fix(x + 2, y + 3, '#7a5a30'); }], bottle: ['#5aa06a', (s, x, y, r) => { s.rect(x + 1, y + 2, 3, 3, r); s.rect(x + 2, y, 1, 2, r); }],
  lamp: ['#e8b84a', (s, x, y, r) => { s.rect(x + 1, y + 1, 3, 4, A().ramp('#4a4a52')); s.fix(x + 2, y + 2, '#ffe08a'); s.fix(x + 2, y + 3, '#f0b040'); }], ingot: ['#b8c2cc', (s, x, y, r) => { s.rect(x, y + 3, 5, 2, r); }],
  pick: ['#8a8a92', (s, x, y, r) => { s.line(x, y + 1, x + 4, y, r); s.line(x + 2, y + 1, x + 2, y + 5, A().ramp('#8a5a30')); }], mush: ['#b84a3a', (s, x, y, r) => { s.ell(x + 2, y + 2, 2.4, 1.4, r); s.rect(x + 2, y + 3, 1, 2, A().ramp('#e8dcc0')); }],
  ember: ['#e8703a', (s, x, y, r) => { s.rect(x, y + 3, 5, 2, r); s.fix(x + 1, y + 3, '#ffd070'); }], scroll: ['#efe2c4', (s, x, y, r) => { s.rect(x, y + 2, 5, 3, r); s.fix(x, y + 2, '#b89a60'); s.fix(x + 4, y + 4, '#b89a60'); }],
  crystal: ['#9fd8ff', (s, x, y, r) => { s.poly([[x + 2.5, y], [x + 4.5, y + 3], [x + 2.5, y + 5], [x + .5, y + 3]], r); }], candle: ['#efe2c4', (s, x, y, r) => { s.rect(x + 1, y + 2, 2, 3, r); s.fix(x + 1, y + 1, '#ffd070'); s.fix(x + 2, y + 1, '#f09030'); }],
  skull: ['#e6dccc', (s, x, y, r) => { s.ell(x + 2, y + 2, 2, 1.8, r); s.rect(x + 1, y + 4, 3, 1, r); s.fix(x + 1, y + 2, '#2a1c1f'); s.fix(x + 3, y + 2, '#2a1c1f'); }]
};
const keeperArt = new Map();
/* a keeper in a frame: 64 x 40, the shelf behind, the keeper (the hero painter with their own looks), the counter in
   front with a mug and the shop bell; the frames move only the eyes, the arms, the mug and (a nod) the whole figure */
/* k: shown at k times (the header's whole scale); one pixel size (owner, 5 Dec 2026): the frame is carried onto a grid
   k times finer, its stairs cut into fine diagonals (A.fineSmooth), so one art pixel is one design px */
const keeperUrl = (town, frame, k = 1) => { const P0 = A(), kk = P0 && P0.fineK ? P0.fineK(k) : 1; if (kk > 1) { const key = town + ':' + frame + '@' + kk; if (keeperArt.has(key)) return keeperArt.get(key);
    const one = keeperUrl(town, frame); if (!one) return null; const u = fineFrom(one, kk); keeperArt.set(key, u); preload(u); return u; }
  const key = town + ':' + frame; if (keeperArt.has(key)) return keeperArt.get(key); const P = A(); if (!P || !P.hero) return null;
  const K = L.keeperOf(town), s = P.Spr(64, 40), R = P.R, ink = P.INK;
  /* the shelf and what is on it */
  const shelf = P.ramp('#7a5236'); s.rect(3, 13, 58, 2, shelf); s.rect(5, 15, 2, 3, shelf); s.rect(57, 15, 2, 3, shelf);
  K.goods.forEach((g, i) => { const G = GOODS[g] || GOODS.jar, X = [4, 13, 42, 49, 56][i]; G[1](s, X, 7, P.ramp(G[0])); });
  /* the keeper */
  const ex = frame === 'blink' || frame === 'nod' ? 'blink' : null, o = { face: K.face, skin: K.skin, hair: K.hair, tunic: K.tunic, body: K.apron ? { type: 'vest', col: K.apron } : null, helm: K.hood ? { type: K.hood[0], col: K.hood[1] } : null, expr: ex };
  const h = P.hero(o), ox = 20, oy = frame === 'nod' ? 5 : 4; s.stamp(h, ox, oy);
  const at = (x, y) => s.at(ox + x, oy + y), sleeve = (at(5, 17) || {}).r || P.ramp(K.tunic), skin = P.SKIN[K.skin] || P.SKIN[0];
  const eyes = dy => { for (const ex2 of [9, 14]) { s.dot(ox + ex2, oy + 9, skin); s.dot(ox + ex2, oy + 10, skin); s.fix(ox + ex2 + (dy === 'side' ? 1 : 0), oy + 9 + (dy === 'down' ? 1 : 0), ink); s.fix(ox + ex2 + (dy === 'side' ? 1 : 0), oy + 10 + (dy === 'down' ? 1 : 0), ink); } };
  if (frame === 'down' || frame === 'polish1' || frame === 'polish2') eyes('down');
  if (frame === 'side') eyes('side');
  const polishing = frame === 'polish1' || frame === 'polish2';
  if (polishing) { /* both hands come in to the mug held at the chest, a cloth turning round it */
    for (const [x, y] of [[5, 21], [6, 21], [5, 22], [6, 22], [17, 21], [18, 21], [17, 22], [18, 22]]) s.erase(ox + x, oy + y);
    s.rect(ox + 6, oy + 19, 2, 2, sleeve); s.rect(ox + 16, oy + 19, 2, 2, sleeve);
    const mug = P.ramp('#d8d0c0'), cloth = P.ramp('#e8e0c8'); s.rect(ox + 10, oy + 18, 4, 4, mug); s.rect(ox + 14, oy + 19, 1, 2, mug);
    s.rect(ox + 8, oy + 20, 2, 2, skin); s.rect(ox + 14, oy + 20, 2, 2, skin);
    if (frame === 'polish1') s.rect(ox + 9, oy + 17, 3, 2, cloth); else s.rect(ox + 12, oy + 19, 3, 2, cloth); }
  if (frame === 'wave1' || frame === 'wave2') { /* the right arm up beside the head, the hand going side to side */
    for (let y = 16; y <= 22; y++) for (const x of [17, 18]) s.erase(ox + x, oy + y);
    const hx = frame === 'wave1' ? 19 : 20; s.rect(ox + 17, oy + 13, 2, 4, sleeve); s.rect(ox + 18, oy + 11, 2, 2, sleeve); s.rect(ox + hx, oy + 8, 2, 3, skin); }
  /* the counter: a lit top board, panelled front; a mug on it unless it is being polished, and the shop bell */
  const top = P.ramp('#b07a48'), front = P.ramp('#6a4630');
  s.rect(0, 27, 64, 2, top); s.rect(1, 29, 62, 11, front); for (const X of [16, 32, 48]) s.line(X, 30, X, 39, null, front.lo);
  if (!polishing) { const mug = P.ramp('#d8d0c0'); s.rect(47, 23, 4, 4, mug); s.rect(51, 24, 1, 2, mug); }
  const brass = R.gold || P.ramp('#e6b84a'); s.ell(9, 25, 2.2, 1.8, brass); s.rect(7, 26, 5, 1, brass); s.fix(9, 22, brass.lo);
  const cv = P.toCanvas(s), u = cv.toDataURL(); keeperRaw.set(u, cv); keeperArt.set(key, u); preload(u); return u; };

const fineFrom = (url, k) => { const P = A(), raw = keeperRaw.get(url); if (!raw) return url; const w = raw.width, h = raw.height, d = raw.getContext('2d').getImageData(0, 0, w, h).data, W = w * k, H = h * k;
  let C = new Array(W * H); for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = (((Y / k) | 0) * w + ((X / k) | 0)) * 4; C[Y * W + X] = d[i + 3] ? (d[i] << 16 | d[i + 1] << 8 | d[i + 2]) + 1 : 0; }
  if (P.fineSmooth) C = P.fineSmooth(C, W, H, k);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), o = im.data;
  for (let i = 0; i < C.length; i++) { const v = C[i]; if (!v) continue; const n = v - 1; o[i * 4] = n >> 16; o[i * 4 + 1] = n >> 8 & 255; o[i * 4 + 2] = n & 255; o[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); const u = c.toDataURL(); if (P.setLogical) P.setLogical(u, w, h); return u; };
const keeperRaw = new Map();
let react = null; /* the last purchase or sale: { kind, t0 } */
const KW = 64, KH = 40;
const keeperPart = head => {
  const town = S().town, seed = L.seedOf('keeper:' + town);
  const box = document.createElement('span'); box.className = 'lw-keeper'; box.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img'); img.className = 'pxa'; img.alt = ''; img.draggable = false; box.appendChild(img);
  head.classList.add('lw-keeper-host'); head.appendChild(box);
  L.KEEPER_FRAMES.forEach(f => keeperUrl(town, f));
  let fit = null;
  const place = () => {
    const z = zoom(), hr = head.getBoundingClientRect(), rel = r => ({ x: (r.left - hr.left) / z, y: (r.top - hr.top) / z, w: r.width / z, h: r.height / z });
    const obstacles = [...head.querySelectorAll('h2,h3,small,p,button,.tab,.btn,.k,.tag,.chip,label,input')].filter(e => !box.contains(e) && e.getClientRects().length).map(e => rel(e.getBoundingClientRect()));
    const cs = getComputedStyle(head), bw = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
    fit = L.fitBox({ x: bw, y: bt, w: head.clientWidth, h: head.clientHeight }, obstacles, KW, KH, [3, 2, 1], 8);
    if (!fit) { box.hidden = true; return; }
    box.hidden = false; Object.assign(box.style, { left: (fit.x - bw) + 'px', top: (fit.y - bt) + 'px', width: fit.w + 'px', height: fit.h + 'px' }); img.width = fit.w; img.height = fit.h;
    Object.assign(img.style, { width: fit.w + 'px', height: fit.h + 'px' }); const k0 = fk; fk = Math.max(1, Math.round(fit.w / KW)); img.dataset.fk = fk; L.KEEPER_FRAMES.forEach(f => keeperUrl(town, f, fk)); /* every frame drawn here, never in a frame of life */ if (fk !== k0) img.src = keeperUrl(town, 'idle', fk); /* only when the detail changed: a re-layout keeps a nod or a wave */
  };
  let fk = 1; img.src = keeperUrl(town, 'idle'); place();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => place()) : null; if (ro) ro.observe(head);
  return { kind: 'keeper', el: box, town, get fit() { return fit; },
    tick(t, still) { if (box.hidden) return; setSrc(img, keeperUrl(town, L.keeperFrame(seed, t, react, still), fk)); },
    dispose() { if (ro) ro.disconnect(); box.remove(); head.classList.remove('lw-keeper-host'); } };
};
const onShop = () => document.body.dataset.page === 'shop' || UI.view === 'shop';
const shopHead = () => onShop() ? document.querySelector('#view > .panel:first-child, #view > section.panel') : null;
const reactTo = kind => { if (gate() !== 'live') return; react = { kind, t0: now() }; life.stats.reacts[kind]++; };
/* a purchase that went through (coins went down) gets a nod; a sale (coins in) a wave. After the game has changed. */
for (const name of ['buy', 'buyupgrade', 'localbuy', 'rarebuy', 'buycommission', 'buysmithgear']) {
  const f = UI.DO && UI.DO[name]; if (typeof f !== 'function') continue;
  const w = UI.DO[name] = (...a) => { const before = S().coins, r = f(...a); if (S().coins < before) reactTo('nod'); return r; };
  Object.assign(w, f);
}
const sell0 = DQ.sell;
if (typeof sell0 === 'function') DQ.sell = (...a) => { const r = sell0(...a); if (r > 0 && !(DQ.sim && DQ.sim.on) && !DQ.forecasting) reactTo('wave'); return r; };

/* ================= quest givers' portraits ================= */
const FOLK = () => { const m = {}; for (const f of D.FOLK || []) m[f.id] = f; return m; };
let folkBy = null;
const portraitPart = img => {
  folkBy = folkBy || FOLK(); const f = folkBy[img.dataset.folk]; if (!f || !DQ.folkFrameUrl) return null;
  const seed = L.seedOf('folk:' + f.id) + (img.width || 0);
  let mood = 'calm';
  const refresh = () => { mood = L.portraitMood(DQ.folkQuestStates ? DQ.folkQuestStates(f.id) : []); };
  const fk = +img.dataset.fk || 1; /* drawn at the detail its box shows it (js/folk.js folkPortrait) */
  refresh(); ['', 'b', 'r', 'br', 'e', 'eb', 'er', 'ebr'].forEach(k => { if (mood === 'eager' || !k.includes('e')) preload(DQ.folkFrameUrl(f, k, fk)); });
  return { kind: 'portrait', el: img, folk: f.id, get mood() { return mood; }, refresh,
    tick(t, still) { setSrc(img, DQ.folkFrameUrl(f, L.portraitKey(L.portraitFrame(seed, t, mood, still)), fk)); },
    dispose() { if (img.isConnected) img.setAttribute('src', DQ.folkUrl(f, fk)); } };
};

/* ================= the field guide ================= */
const dpr = () => window.devicePixelRatio || 1;
const snap = v => Math.round(v * zoom() * dpr()) / (zoom() * dpr());
const guidePart = box => {
  const img = box.querySelector('img'); if (!img) return null;
  const mode = L.guideLife({ kind: box.dataset.kind, locked: box.dataset.locked === '1', known: box.dataset.locked !== '1' });
  if (!mode) return { kind: 'guide', el: box, mode: null, tick() {}, dispose() {} };
  const seed = L.seedOf('guide:' + box.dataset.kind + ':' + box.dataset.key), base = img.getAttribute('src');
  const k = () => Math.max(1, Math.round(img.offsetWidth / natW(img)));
  let sp = null, spot = null, alt = null;
  if (mode === 'glint') { box.classList.add('lw-glint-host'); sp = sparkEl(); box.appendChild(sp); }
  const ready = () => img.complete && img.naturalWidth > 0;
  /* the second frame (a breath: the upper part a pixel up; a gust: the crown a pixel over) is made once, from the plain one */
  const second = () => alt || (img.getAttribute('src') === base && (alt = mode === 'breathe' ? shifted(img, .55, 0, -1) : shifted(img, .5, 1, 0))) || null;
  return { kind: 'guide', el: box, mode,
    tick(t, still) {
      if (!ready()) return;
      if (mode === 'breathe') { const c = L.creatureAt(seed, t, still), u = c.breathe ? second() : base; setSrc(img, u || base); setStyle(img, 'translate', c.dx || c.dy ? `${c.dx * k()}px ${c.dy * k()}px` : ''); }
      else if (mode === 'sway') { const s = L.swayAt(seed, t, still); setStyle(img, 'translate', s.dx || s.dy ? `${snap(s.dx * k()).toFixed(2)}px ${snap(s.dy * k()).toFixed(2)}px` : ''); }
      else if (mode === 'rustle') { const g = L.rustleAt(seed, t, still); setSrc(img, g ? second() || base : base); }
      else if (mode === 'glint') { const ph = L.glintPhase(seed, t, T.guide.glint.slot, T.guide.glint.dur, still);
        if (ph < 0) { setStyle(sp, 'opacity', '0'); return; } if (!spot) { const p = pixelsOf(img); spot = (p && L.glintSpot(p, seed)) || [8, 8]; } sparkOver(sp, img, spot[0], spot[1]); setStyle(sp, 'opacity', Math.sin(ph * Math.PI).toFixed(2)); }
    },
    dispose() { if (sp) sp.remove(); box.classList.remove('lw-glint-host'); if (img.isConnected) { img.setAttribute('src', base); img.style.translate = ''; } } };
};

/* ================= the Collection and the Museum ================= */
const shelfPart = (host, sel, bigSel) => {
  const items = [...host.querySelectorAll(sel)].filter(i => i.tagName === 'IMG'), big = bigSel ? host.querySelector(bigSel) : null;
  if (!items.length && !big) return null;
  const seed = L.seedOf('shelf:' + (UI.view || '')), sp = sparkEl(), bsp = big ? sparkEl() : null; let cur = null, spots = new Map();
  if (big) { big.parentElement.classList.add('lw-glint-host'); big.parentElement.appendChild(bsp); }
  const spotOf = img => { if (spots.has(img)) return spots.get(img); const p = pixelsOf(img); const s = p ? L.glintSpot(p, seed + spots.size) : null; if (p) spots.set(img, s); return s; };
  return { kind: 'shelf', el: host, n: items.length,
    tick(t, still) {
      const pick = L.shelfPick(t, items.length, seed, still);
      if (!pick) { if (cur) setStyle(sp, 'opacity', '0'); }
      else { const img = items[pick.i], s = img && img.isConnected && img.complete && spotOf(img);
        if (s) { const holder = img.parentElement; if (sp.parentElement !== holder) { holder.classList.add('lw-glint-host'); holder.appendChild(sp); writes++; } cur = img; sparkOver(sp, img, s[0], s[1]); setStyle(sp, 'opacity', Math.sin(pick.ph * Math.PI).toFixed(2)); } }
      if (big) { const ph = L.glintPhase(seed + 3, t, T.shelf.big, T.shelf.dur, still); if (ph < 0 || !big.complete) setStyle(bsp, 'opacity', '0'); else { const s = spotOf(big); if (s) { sparkOver(bsp, big, s[0], s[1]); setStyle(bsp, 'opacity', Math.sin(ph * Math.PI).toFixed(2)); } } }
    },
    dispose() { sp.remove(); if (bsp) bsp.remove(); } };
};

/* ================= skill bars (CSS does the shimmer) ================= */
const shimmer = () => { for (const row of document.querySelectorAll('#view .skill-summary .skrow[data-a]')) { const bar = row.querySelector('.bar'); if (!bar) continue; const on = L.shimmerOn(DQ.lvl ? DQ.lvl(row.dataset.a) : 0); bar.classList.toggle('lw-max', on); } };
document.documentElement.style.setProperty('--lw-shimmer', T.shimmer.every + 's');

/* ================= the screen, looked over now and then ================= */
const parts = new Map();
const add = (el, make, ...a) => { if (parts.has(el)) return; const p = make(el, ...a); if (p) { parts.set(el, p); watch(p.el === el ? el : p.el); } };
const scan = () => {
  life.stats.scans++;
  for (const [el, p] of parts) if (!el.isConnected || (p.kind === 'keeper' && !onShop())) { try { p.dispose(); } catch (e) {} parts.delete(el); }
  if (!life.enabled) { for (const [el, p] of parts) { try { p.dispose(); } catch (e) {} parts.delete(el); } return; }
  const svg = document.querySelector('#view svg.pxmap'); if (svg && UI.mapCells !== undefined) add(svg, mapPart);
  const head = shopHead(); if (head && !head.querySelector('.lw-keeper')) add(head, keeperPart);
  for (const img of document.querySelectorAll('img.folk-face[data-folk]')) add(img, portraitPart);
  for (const p of parts.values()) if (p.kind === 'portrait') p.refresh();
  const g = document.querySelector('#view .guide-page .gp-art[data-kind]'); if (g) add(g, guidePart);
  const mu = document.querySelector('#view .museum'); if (mu) add(mu, shelfPart, '.mu-t.on img', '.mu-card .mu-big img');
  const col = document.querySelector('#view .col-panel'); if (col) add(col, shelfPart, '.col-row.got .col-art img', null);
  shimmer();
  if (parts.size) wake();
};
/* one subscriber on the frame clock while any picture lives; it lets go when none does */
let on = false, acc = 0, stilled = false;
const frame = dt => {
  const t0 = performance.now(), g = gate();
  acc += dt; if (acc >= T.rescan) { acc = 0; scan(); }
  if (!parts.size) { on = false; return false; }
  if (g === 'off') return;
  const still = g === 'still' || !life.enabled, t = now(); writes = 0;
  if (still && stilled) { on = false; return false; } /* one resting frame, then nothing moves and the clock is let go (a redraw or a pop-up scans again) */
  for (const p of parts.values()) if (onScreen(p.el) || still) { try { p.tick(t, still); } catch (e) { console.error('life', e); } }
  stilled = still;
  const ms = performance.now() - t0, st = life.stats; st.frames++; st.busyMs += ms; st.maxMs = Math.max(st.maxMs, ms); st.writes += writes; st.last.push(+ms.toFixed(3)); if (st.last.length > 240) st.last.shift();
};
const wake = () => { if (!on) { on = true; acc = 0; stilled = false; DQ.frame.add(frame); } };
life.scan = scan; life.react = reactTo; life.keeperUrl = keeperUrl;
/* for tests: what each living picture decided */
life.debug = () => { const ps = [...parts.values()], m = ps.find(p => p.kind === 'map'), g = ps.find(p => p.kind === 'guide'), k = ps.find(p => p.kind === 'keeper');
  return { map: m ? { smoke: m.plan.smoke.map(s => s.id), chimneys: m.chimneys, boats: m.boats } : null, keeper: k ? { town: k.town, fit: k.fit } : null,
    portraits: ps.filter(p => p.kind === 'portrait').map(p => ({ folk: p.folk, mood: p.mood })), guide: g ? { mode: g.mode } : null, shelf: ps.filter(p => p.kind === 'shelf').map(p => p.n) }; };
life.rest = () => { stilled = false; if (parts.size) wake(); };
const render0 = UI.render; UI.render = (...a) => { const r = render0(...a); stilled = false; setTimeout(scan, 0); return r; };
if (DQ.openStory) { const o = DQ.openStory; DQ.openStory = (...a) => { const r = o(...a); setTimeout(scan, 0); return r; }; }
if (DQ.modal) { const m = DQ.modal; DQ.modal = (...a) => { const r = m(...a); setTimeout(scan, 0); return r; }; }
})();
