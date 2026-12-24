/* Idlewick: townsfolk walking about the town scene (owner, 26 Nov 2026: "could we have people moving around in the
   towns on the home screen and town projects?").
   The town scene (js/town_scene.js, top-down since 28 Nov 2026) is one still picture with its townsfolk painted in.
   This file lays a transparent canvas of the same pixel size over the Village scene and walks a few more
   townsfolk along the town's own walks (A.townWalks: a town with its own plan has its streets, stairs and quay; the
   others their two cobbled streets, feet on rows 162 and 244). They are drawn with the same small
   outlined chibi as the painted townsfolk (A.townFolk), side-on as they walk and facing you when they stop, at the
   scene's own pixels, so they scale with the picture exactly as it does (whole scene pixels, never smoothed).
   Positions come from elapsed browser time, so a 144 Hz screen walks them no faster than a 60 Hz one; a hidden tab
   does not catch up. More people walk as the town is restored. Nothing here is clickable or saved.
   Off under html.calm and prefers-reduced-motion (the painted townsfolk stay).
   Owner, 27 Nov 2026: the quest givers you have met walk their own town's streets too, drawn at the same scale in their
   portrait's colours (hair, hat, beard, clothes; js/folk.js), with their name on hover (a click opens People); and when a
   restoration project is finished the townsfolk gather in front of the site and cheer for about a minute (hops, raised
   arms, a little confetti and petals). Both are part of this layer, so they are off under calm too. tests/hearth-life.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, A = Q.pixelArt;
const ROADS = [162, 244];
const CLOTH = ['#3f7fbf', '#b8483a', '#7a9a5a', '#c89a3a', '#7a5a9a', '#6a6a74', '#c87a8a'], HAIR = ['#3a2414', '#7a4a24', '#d8b060', '#2a2a2a', '#a8a8a8'];
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const still = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const restoredShare = town => { const ids = Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === town && !D.PROJECTS[k].relic); return ids.length ? ids.filter(k => S().projects && S().projects[k]).length / ids.length : 0; };
Q.townWalkerCount = town => 3 + Math.round(6 * restoredShare(town));

/* each town's walks (owner, 13 Dec 2026: "unique layouts"): polylines in scene pixels from the town's plan
   (js/town_plans.js, A.townWalks); a town on the old painter has its two streets, so its walkers are as before. A
   walker on a polyline keeps its place as a distance along it (w.s) and its direction along it (w.dir); its x and y
   follow, side-on along the flat and facing you on the way down a stair. */
const walksOf = (town, W) => (A && A.townWalks && A.townWalks(town)) || ROADS.map(y => [[4, y], [W - 10, y]]);
const lenOf = pl => { let n = 0; for (let i = 1; i < pl.length; i++) n += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); return n; };
const straight = (pl, W) => pl.length === 2 && pl[0][1] === pl[1][1] && pl[0][0] === 4 && pl[1][0] === W - 10;
/* a figure placed on path i % n: the old streets keep the old x and row; a town's own walks take the same draw as a
   share of the walk */
const onPath = (w, paths, i, W) => { const pl = paths[i % paths.length]; if (straight(pl, W)) { w.y = pl[0][1] + (w.y - ROADS[i % 2]); return w; }
  const L = lenOf(pl), r = Math.max(0, Math.min(1, (w.x - 8) / (W - 24))); w.pl = pl; w.len = L; w.s = 2 + r * Math.max(0, L - 4); w.dy = 0; return place(w); };
const place = w => { let s = Math.max(0, Math.min(w.len, w.s)); const pl = w.pl;
  for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === pl.length - 1) { const t = l ? Math.min(1, s / l) : 0, dx = (b[0] - a[0]) * w.dir, dy = (b[1] - a[1]) * w.dir;
      w.x = a[0] + (b[0] - a[0]) * t; w.y = Math.round(a[1] + (b[1] - a[1]) * t) + w.dy;
      w.fd = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? -1 : 1) : dy > 0 ? 0 : (w.fd || 1); return w; } s -= l; } return w; };
/* one walker: a figure, a road, a direction, a pace (scene px per second) and the odd pause to chat */
const SKINS = ['#f2c9a0', '#e8b98e', '#c98e5e', '#9a6640', '#6e4428'], STYLES = ['short', 'short', 'long', 'bun', 'bald'];
const makeWalkers = (town, W, count, free) => { const rnd = seeded(hash(town)), n = count != null ? count : Q.townWalkerCount(town), paths = free ? ROADS.map(y => [[4, y], [W - 10, y]]) : walksOf(town, W);
  return Array.from({ length: n }, (_, i) => onPath({ x: 8 + rnd() * (W - 24), y: ROADS[i % 2] + (rnd() < .5 ? 0 : 1), dir: rnd() < .5 ? -1 : 1, pace: 5 + rnd() * 5,
    rest: 0, cloth: CLOTH[Math.floor(rnd() * CLOTH.length)], hair: HAIR[Math.floor(rnd() * HAIR.length)], basket: rnd() < .25, walked: 0,
    skin: SKINS[Math.floor(rnd() * SKINS.length)], hs: STYLES[Math.floor(rnd() * STYLES.length)] }, paths, i, W)); };
/* the givers you have met who live in this town, in their portrait colours */
const SKIN = { fair: '#f2c9a0', light: '#e8b98e', tan: '#c98e5e', brown: '#9a6640', deep: '#6e4428', pale: '#e6dccf', dwarf: '#e0a882' };
const giversOf = town => (Q.folkMet ? Q.folkMet() : []).filter(f => !f.drifter && ((Q.folkStays && Q.folkStays(f.id)) || f.town) === town); /* a lodger walks the town they are staying in (js/house_use.js); Rook keeps off the streets */
const makeGivers = (town, W) => { const rnd = seeded(hash(town + ':givers'));
  const paths = walksOf(town, W); return giversOf(town).map((f, i) => onPath({ giver: f, x: 20 + rnd() * (W - 40), y: ROADS[i % 2] + (rnd() < .5 ? 0 : 1), dir: rnd() < .5 ? -1 : 1, pace: 3 + rnd() * 3, rest: 1 + rnd() * 4, walked: 0, cloth: f.look.clothes || '#6a6a74' }, paths, i, W)); };
/* the chibi townsfolk (js/town_scene.js); the older flat figure below stays as a fallback */
const chibi = (x, w, look, frame) => { if (!A || !A.townFolk) return false; if (w.hidden) return true; A.townFolk(x, w.x, w.y, look, w.pose || frame, w.rest > 0 ? (w.face || 0) : w.fd != null ? w.fd : w.dir); if (w.carry) carry(x, w); return true; };
/* what someone leaving town carries (the opening, js/intro.js): a bundle on a stick, the good frying pan, a stolen bell */
const carry = (x, w) => { const f = (c, a, b, ww, hh) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), ww, hh); }, X = Math.round(w.x), Y = w.y, d = w.rest > 0 ? (w.face || 1) : w.dir, back = d < 0 ? X + 6 : X - 2;
  if (w.carry === 'bundle') { f('#141018', back - (d < 0 ? 0 : 3), Y - 16, 5, 5); f('#c8483a', back - (d < 0 ? -1 : 2), Y - 15, 3, 3); f('#e86a5a', back - (d < 0 ? -1 : 2), Y - 15, 1, 1); for (let i = 0; i < 6; i++) f('#5a3e26', back + (d < 0 ? -i * .6 : i * .6), Y - 12 + i, 1, 1); }
  else if (w.carry === 'pan') { const hx = d < 0 ? X - 4 : X + 7; f('#141018', hx - 1, Y - 9, 6, 4); f('#3a3a44', hx, Y - 8, 4, 2); f('#6a6a78', hx, Y - 8, 1, 1); f('#5a3e26', hx + (d < 0 ? 4 : -2), Y - 7, 2, 1); }
  else if (w.carry === 'bell') { const bx = X + 1; f('#2a1a08', bx - 1, Y - 20, 7, 6); f('#d8a640', bx, Y - 19, 5, 4); f('#f8e08a', bx, Y - 19, 2, 1); f('#8a5a20', bx + 2, Y - 15, 1, 1); } };
const giverLook = w => { const L = w.giver.look, [hc, hs] = L.hair || ['#3a2414', 'short']; return { skin: SKIN[L.skin] || SKIN.light, hair: hc, hs: hs === 'bald' || hs === 'tonsure' ? hs : ['long', 'braids', 'wild'].includes(hs) ? 'long' : hs === 'bun' ? 'bun' : 'short', cloth: w.cloth, apron: L.apron || null, shawl: L.shawl || null, hat: L.hat || null, beard: L.beard && L.beard[1] !== 'stubble' ? L.beard[0] : null, glow: L.glow || null }; };
const drawGiver = (x, w) => { if (chibi(x, w, w.look || (w.look = giverLook(w)), w.rest > 0 ? 0 : Math.floor(w.walked / 3) % 2)) return; const X = Math.round(w.x), Y = w.y, L = w.giver.look, f = (c, a, b, ww, hh) => { x.fillStyle = c; x.fillRect(a, b, ww, hh); }, flip = w.dir < 0, fx = (a, ww) => flip ? X + 5 - a - ww : X + a;
  const step = w.rest > 0 ? 0 : Math.floor(w.walked / 3) % 2, skin = SKIN[L.skin] || SKIN.light, [hc, hs] = L.hair || ['#3a2414', 'short'], [k, c] = L.hat || [], dk = c ? mix(c, '#000000', .3) : '';
  /* body: clothes with a lit edge, a shawl or apron, the legs */
  f(w.cloth, X, Y - 7, 5, 4); f(mix(w.cloth, '#000000', .25), fx(3, 2), Y - 7, 2, 4); f(mix(w.cloth, '#ffffff', .2), fx(0, 1), Y - 7, 1, 3);
  if (L.shawl) f(L.shawl, X, Y - 7, 5, 1); if (L.apron) f(L.apron, fx(1, 3), Y - 6, 3, 3);
  if (step) { f('#3a3030', fx(0, 1), Y - 3, 1, 3); f('#3a3030', fx(4, 1), Y - 3, 1, 3); } else { f('#3a3030', fx(1, 1), Y - 3, 1, 3); f('#3a3030', fx(3, 1), Y - 3, 1, 3); }
  /* head, hair, beard */
  f(skin, fx(1, 3), Y - 10, 3, 3); if (hs !== 'bald' && hs !== 'tonsure') f(hc, fx(1, 3), Y - 10, 3, 1); if (['long', 'braids', 'wild'].includes(hs)) f(hc, fx(0, 1), Y - 10, 1, hs === 'long' ? 4 : 3);
  if (hs === 'bun') f(hc, fx(2, 1), Y - 11, 1, 1);
  if (L.beard) { const [bc, bs] = L.beard; if (bs !== 'stubble') f(bc, fx(1, 3), Y - 8, 3, 1); if (['long', 'braided', 'full'].includes(bs)) f(bc, fx(2, 1), Y - 7, 1, bs === 'full' ? 1 : 2); }
  if (L.glow) f(L.glow, fx(3, 1), Y - 9, 1, 1);
  /* the hat that makes them who they are */
  if (k === 'chef') { f('#f8f4ec', fx(1, 3), Y - 13, 3, 3); f('#d8d0c4', fx(3, 1), Y - 12, 1, 2); }
  else if (k === 'hood' || k === 'cowl') { f(c, fx(1, 3), Y - 11, 3, 1); f(c, fx(0, 1), Y - 10, 1, 3); f(dk, fx(4, 1), Y - 10, 1, 3); }
  else if (k === 'helmet' || k === 'horned' || k === 'plume') { f(c, fx(1, 3), Y - 11, 3, 2); f(dk, fx(3, 1), Y - 11, 1, 2); if (k === 'horned') { f('#e8e0c8', fx(0, 1), Y - 12, 1, 1); f('#e8e0c8', fx(4, 1), Y - 12, 1, 1); } if (k === 'plume') f('#d83a2a', fx(2, 1), Y - 13, 1, 2); }
  else if (k === 'minecap') { f(c, fx(1, 3), Y - 11, 3, 2); f('#fff2b0', fx(3, 1), Y - 11, 1, 1); }
  else if (k === 'tricorn' || k === 'brim') { f(dk, X, Y - 11, 5, 1); f(c, fx(1, 3), Y - 12, 3, 1); }
  else if (k === 'circlet') f(c, fx(1, 3), Y - 10, 3, 1);
  else if (k) { f(c, fx(1, 3), Y - 11, 3, 2); if (k === 'cap') f(dk, fx(3, 2), Y - 10, 2, 1); } };

/* a gathering round a finished site: who, where, and how long (Q.townCheer, set when a project is finished) */
const CHEER_MS = 60000, CONFETTI = ['#e0405a', '#f0d060', '#4a8ad8', '#f4c4d0', '#7ac860', '#ffffff'];
Q.townCheer = null;
Q.on && Q.on('project', id => { const p = D.PROJECTS && D.PROJECTS[id]; if (!p || !(S().projects || {})[id] || Q.forecasting || (Q.sim && Q.sim.on)) return; Q.townCheer = { town: p.town, id, at: performance.now() }; });
const cheerOf = (town, now) => { const c = Q.townCheer; if (!c || c.town !== town) return null; const el = (now - c.at) / 1000; if (el * 1000 > CHEER_MS) { Q.townCheer = null; return null; }
  const sites = A && A.siteLayout ? A.siteLayout(town) : [], site = sites.find(s => s.id === c.id)
    /* a gathering with no site of its own (the Wanted board's thanks, js/wanted.js) meets in front of the most central site */
    || (c.id.startsWith('wanted:') ? sites.slice().sort((a, b) => Math.abs(a.X - 320) - Math.abs(b.X - 320))[0] : null);
  return site ? { el: Math.max(0, el), X: site.X, Y: site.Y, id: c.id } : null; };
const drawCheer = (x, ch) => { const f = (c, a, b, ww, hh) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), ww, hh); }, rnd = seeded(hash(ch.id)), { X, Y, el } = ch, fade = Math.min(1, (CHEER_MS / 1000 - el) / 6);
  /* seven townsfolk in two loose rows in front of the site, hopping out of step with their arms up */
  for (let i = 0; i < 7; i++) { const px = X - 12 + i * 8 + Math.round(rnd() * 2), py = Y + 37 + (i % 2) * 4, ph = rnd() * 6.28, hop = Math.max(0, Math.sin(el * 7 + ph)), cloth = CLOTH[Math.floor(rnd() * CLOTH.length)], hair = HAIR[Math.floor(rnd() * HAIR.length)], Yf = py - Math.round(hop * 2.4);
    if (A && A.townFolk) { A.townFolk(x, px, Yf, { skin: SKINS[i % SKINS.length], hair, hs: STYLES[i % STYLES.length], cloth }, hop > .3 ? 'cheer' : 0, 0); continue; }
    f('#e0b088', px + 1, Yf - 10, 3, 3); f(hair, px + 1, Yf - 10, 3, 1); f(cloth, px, Yf - 7, 5, 4); f(mix(cloth, '#000000', .25), px + 3, Yf - 7, 2, 4); f('#3a3030', px + 1, Yf - 3, 1, 3); f('#3a3030', px + 3, Yf - 3, 1, 3);
    if (hop > .3) { f('#e0b088', px - 1, Yf - 12, 1, 3); f('#e0b088', px + 5, Yf - 12, 1, 3); } else { f(cloth, px - 1, Yf - 7, 1, 3); f(cloth, px + 5, Yf - 7, 1, 3); } }
  /* confetti and petals drifting down over the site, thinning out at the end */
  const n = Math.round(22 * fade); for (let i = 0; i < n; i++) { const per = 2.6 + rnd() * 1.6, off = rnd() * per, u = ((el + off) % per) / per, sx = X + 16 + (rnd() - .5) * 52, c = CONFETTI[Math.floor(rnd() * CONFETTI.length)];
    if ((x.getTransform ? x.getTransform().a : 1) > 1) { const cx = sx + Math.sin(el * 2.2 + i) * 3, cy = Y - 16 + u * 50, sp = Math.sin(el * 6 + i) > 0; x.fillStyle = c; x.fillRect(Math.round(cx * 2) / 2, Math.round(cy * 2) / 2, sp ? 1 : .5, sp ? .5 : 1); if (i % 3 === 0) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(Math.round(cx * 2) / 2, Math.round(cy * 2) / 2, .5, .5); } continue; }
    f(c, sx + Math.sin(el * 2.2 + i) * 3, Y - 16 + u * 50, i % 3 ? 1 : 2, 1); } };

const draw = (x, w) => { if (chibi(x, w, w.look || (w.look = { skin: w.skin, hair: w.hair, hs: w.hs, cloth: w.cloth, basket: w.basket }), w.rest > 0 ? 0 : Math.floor(w.walked / 3) % 2)) return; const X = Math.round(w.x), Y = w.y, f = (c, a, b, ww, hh) => { x.fillStyle = c; x.fillRect(a, b, ww, hh); };
  const step = w.rest > 0 ? 0 : Math.floor(w.walked / 3) % 2, flip = w.dir < 0;
  const fx = (a, ww) => flip ? X + 5 - a - ww : X + a; /* mirror the figure about its own 5 px width */
  f('#e0b088', fx(1, 3), Y - 10, 3, 3); f(w.hair, fx(1, 3), Y - 10, 3, 1);
  f(w.cloth, X, Y - 7, 5, 4); f(mix(w.cloth, '#000000', .25), fx(3, 2), Y - 7, 2, 4); f(mix(w.cloth, '#ffffff', .2), fx(0, 1), Y - 7, 1, 3);
  if (step) { f('#3a3030', fx(0, 1), Y - 3, 1, 3); f('#3a3030', fx(4, 1), Y - 3, 1, 3); } else { f('#3a3030', fx(1, 1), Y - 3, 1, 3); f('#3a3030', fx(3, 1), Y - 3, 1, 3); }
  if (w.basket) { f('#a07a4a', fx(5, 3), Y - 5, 3, 2); f('#c8483a', fx(5, 1), Y - 6, 1, 1); } };

const layers = new Set();
/* the givers' hover targets: one invisible button each over its figure (glows on hover; a click opens People) */
const tags = L => { for (const b of L.tags || []) b.remove(); L.tags = L.givers.map(w => { const b = document.createElement('button'), f = w.giver;
  b.className = 'hearth-spot town-giver'; b.dataset.do = 'folkfrom'; b.dataset.a = f.n; b.setAttribute('aria-label', `${f.n}, ${f.role}`); b.dataset.tip = `text:${f.n}, ${f.role}`; L.cv.after(b); return b; }); };
const placeTags = L => { const { img } = L; if (!L.tags || !L.tags.length || !img.isConnected) return; const s = img.offsetWidth / L.W;
  /* at least a 48 px touch target, centred on the figure with its bottom at the feet */
  const bw = Math.max(48, 9 * s), bh = Math.max(48, 16 * s);
  L.tags.forEach((b, i) => { const w = L.givers[i]; b.style.left = img.offsetLeft + (Math.round(w.x) + 2.5) * s - bw / 2 + 'px'; b.style.top = img.offsetTop + (w.y + 2) * s - bh + 'px'; b.style.width = bw + 'px'; b.style.height = bh + 'px'; }); };
const syncGivers = L => { const key = giversOf(L.img.dataset.town).map(f => f.id).join(','); if (key === L.giverKey) return; L.giverKey = key; L.givers = makeGivers(L.img.dataset.town, L.W); tags(L); placeTags(L); L.key = ''; };
const fit = L => { const { img, cv } = L; if (!img.isConnected) return; const cs = getComputedStyle(img);
  Object.assign(cv.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: img.offsetWidth + 'px', height: img.offsetHeight + 'px', objectFit: cs.objectFit, objectPosition: cs.objectPosition, borderRadius: cs.borderRadius }); };
const attach = img => { if (img.dataset.walkers || img.classList.contains('scene-old') || !img.dataset.town) return;
  const go = () => { if (!img.isConnected || img.dataset.walkers) return; const [W, H] = natOf(img); if (!W || !H) return;
    img.dataset.walkers = '1'; const cv = sized(document.createElement('canvas'), W, H, kOf(img)); cv.className = 'town-walkers'; cv.setAttribute('aria-hidden', 'true');
    img.after(cv); const L = { img, cv, x: cv.getContext('2d'), walkers: makeWalkers(img.dataset.town, W), givers: [], W, key: '' };
    if (window.ResizeObserver) { L.ro = new ResizeObserver(() => { fit(L); placeTags(L); }); L.ro.observe(img); } fit(L); syncGivers(L); layers.add(L); tick.start(); };
  if (img.complete) go(); else img.addEventListener('load', go, { once: true }); };
Q.townWalkersScan = () => { if (still()) return; document.querySelectorAll('.village-scene>img.scene[data-town]').forEach(attach); for (const L of layers) if (L.cv.isConnected && !L.own) syncGivers(L); };
Q.townWalkersLive = () => [...layers].filter(L => L.cv.isConnected).map(L => ({ town: L.img.dataset.town, walkers: L.walkers.map(w => ({ x: Math.round(w.x), y: w.y })),
  givers: L.givers.map(w => ({ id: w.giver.id, x: Math.round(w.x), y: w.y })), tags: (L.tags || []).filter(b => b.isConnected).length, cheer: L.cheer || null }));

/* the opening (js/intro.js) walks its own cast over its own picture of the town: the same figures and the same clock,
   told where to go (goal, face, hold, leave, carry, pose, hidden). Never on the Village scene. */
Q.townWalkersMount = (img, o = {}) => { if (still() || !img || !img.isConnected) return null; const W = o.W || natOf(img)[0] || (A && A.SCENE_W) || 640, H = o.H || natOf(img)[1] || (A && A.SCENE_H) || 360;
  const cv = sized(document.createElement('canvas'), W, H, o.W ? 1 : kOf(img)); cv.className = 'town-walkers'; cv.setAttribute('aria-hidden', 'true'); img.dataset.walkers = '1'; img.after(cv);
  const L = { img, cv, x: cv.getContext('2d'), walkers: o.walkers || makeWalkers(o.town || 'willowbrook', W, o.count, true), givers: [], W, key: '', own: true, giverKey: 'own' };
  if (window.ResizeObserver) { L.ro = new ResizeObserver(() => fit(L)); L.ro.observe(img); } fit(L); layers.add(L); tick.start();
  return { L, remove: () => { L.ro && L.ro.disconnect(); cv.remove(); layers.delete(L); } }; };
/* the opening's cast is told where to stand and where to go along rows 162 and 244 (js/intro.js), so it walks no town's
   polylines: Withy Green's plan keeps its lane and footpath on those rows */
Q.townWalkersMake = (town, W, count) => makeWalkers(town, W, count, true);
/* the Village layers (never the opening's), for things to poke (js/pokes.js): a passer-by waved at stops
   (rest), turns to you (face 0) and waves (pose 'wave' / 'wave2'), then walks on by itself */
Q.townWalkersLayers = () => [...layers].filter(L => L.cv.isConnected && !L.own);
/* a quest giver's chibi look, from their portrait (the opening's Peg) */
Q.townGiverLook = f => f ? giverLook({ giver: f, cloth: (f.look && f.look.clothes) || '#6a6a74' }) : null;
const tick = { raf: 0, last: 0, start() { if (!this.raf) { this.last = performance.now(); this.raf = Q.frame.add((dt, t) => this.run(t)); } }, /* the shared animation clock (util.js) */
  run(t) { const dt = Math.min(.1, Math.max(0, (t - this.last) / 1000)); this.last = t; /* a hidden tab never catches up */
    for (const L of layers) { if (!L.cv.isConnected) { L.ro && L.ro.disconnect(); for (const b of L.tags || []) b.remove(); layers.delete(L); continue; }
      if (still()) { L.cv.remove(); for (const b of L.tags || []) b.remove(); continue; }
      for (const w of L.walkers.concat(L.givers)) {
        /* told where to go (the opening): walk there, then stand facing w.face until told otherwise */
        if (w.goal != null) { const gap = w.goal - w.x; if (Math.abs(gap) < .5) { w.x = w.goal; w.goal = null; w.rest = w.hold != null ? w.hold : 1e9; if (w.arrive) { const fn = w.arrive; w.arrive = null; fn(w); } }
          else { w.rest = 0; w.dir = gap < 0 ? -1 : 1; const d = Math.min(Math.abs(gap), w.pace * dt); w.x += w.dir * d; w.walked += d; } continue; }
        if (w.rest > 0) { w.rest -= dt; continue; }
        const d = w.pace * dt; w.walked += d;
        if (w.pl) { w.s += w.dir * d; if (w.s < 0) { w.s = 0; w.dir = 1; } else if (w.s > w.len) { w.s = w.len; w.dir = -1; } place(w); }
        else w.x += w.dir * d;
        /* leaving town: off the edge of the picture and gone */
        if (w.leave) { if (w.x < -14 || w.x > L.W + 14) w.gone = true; continue; }
        if (!w.pl) { if (w.x < 4) { w.x = 4; w.dir = 1; } else if (w.x > L.W - 10) { w.x = L.W - 10; w.dir = -1; } }
        if (w.script) continue;
        /* givers stop to chat more often, and for longer */
        if (Math.random() < dt * (w.giver ? .1 : .06)) { w.rest = (w.giver ? 2 : 1) + Math.random() * (w.giver ? 5 : 3); if (Math.random() < .4) { w.dir = -w.dir; if (w.pl) place(w); } } }
      if (L.walkers.some(w => w.gone)) L.walkers = L.walkers.filter(w => !w.gone);
      const ch = cheerOf(L.img.dataset.town, t); L.cheer = ch ? { id: ch.id, t: Math.round(ch.el) } : null;
      const key = L.walkers.concat(L.givers).map(w => w.hidden ? 'h' : Math.round(w.x) + ':' + w.y + ':' + (w.rest > 0 ? 0 : Math.floor(w.walked / 3) % 2) + w.dir + ':' + w.fd + (w.rest > 0 ? 'f' + (w.face || 0) : '') + (w.pose || '') + (w.carry || '')).join(',') + (ch ? '|' + Math.floor(ch.el * 30) : '');
      if (key !== L.key) { L.key = key; L.x.clearRect(0, 0, L.cv.width, L.cv.height); for (const w of L.walkers) draw(L.x, w); for (const w of L.givers) drawGiver(L.x, w); if (ch) drawCheer(L.x, ch); placeTags(L); } }
    if (!layers.size) { this.raf = 0; return false; } } };

/* the scene's own sky colour, for what the phone's Village pan shows round the picture (Home has no town scene since
   13 Dec 2026: Step outside goes to Town projects) */
const sky = new Map();
const skyOf = img => { const k = img.currentSrc || img.src; if (sky.has(k)) return sky.get(k); let c = '';
  try { const cv = document.createElement('canvas'); cv.width = 1; cv.height = 1; const x = cv.getContext('2d'); x.drawImage(img, Math.floor(img.naturalWidth / 2), 1, 1, 1, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; c = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) { /* a tainted image keeps the panel colour */ }
  sky.set(k, c); return c; };
/* the scene's logical size (js/pixelart.js natOf): a town drawn at k times the detail keeps its 640 x 360 coordinates */
function natOf(img) { return A && A.natOf ? A.natOf(img) : [img.naturalWidth, img.naturalHeight]; }
/* the walkers' layer is drawn at the scene's own detail: a canvas k times the scene's size with its context scaled, so
   the chibis (js/town_scene.js) come out in the town's fine pixels and every coordinate stays in scene pixels */
function kOf(img) { const nat = img.naturalWidth || 0, lw = natOf(img)[0] || nat; return lw ? Math.max(1, Math.round(nat / lw)) : 1; }
function sized(cv, W, H, K) { cv.width = W * K; cv.height = H * K; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.setTransform(K, 0, 0, K, 0, 0); cv.fineK = K; return cv; }
/* one pixel size (owner, 5 Dec 2026): the Village's town shown at k is drawn at k (DQ.sceneUrl's k). The
   scale is known only once the card is laid out, so the first fit at a new scale swaps the picture for one drawn at it
   (its walkers and town life come back on the new one); later redraws ask for that scale from the start (Q.sceneK) */
Q.sceneK = Q.sceneK || {};
const swapK = (img, k, which, refit) => { Q.sceneK[which] = k; if (!(A && A.FINE) || !Q.sceneUrl || kOf(img) === k || img.dataset.swap === String(k)) return false;
  const n = img.cloneNode(false); for (const a of ['walkers', 'life', 'scale']) delete n.dataset[a]; n.removeAttribute('style'); n.dataset.swap = k;
  for (const L of [...layers]) if (L.img === img) { L.ro && L.ro.disconnect(); L.cv.remove(); for (const b of L.tags || []) b.remove(); layers.delete(L); }
  n.addEventListener('load', () => { refit(); Q.townWalkersScan(); if (Q.townLifeScan) Q.townLifeScan(); if (Q.pokesScan) Q.pokesScan(); }, { once: true }); n.src = Q.sceneUrl(img.dataset.town, k); img.replaceWith(n); return true; };
/* the Village (owner, 5 Dec 2026): the town at the smallest whole scale that fills the pan's width, cropped by the pan's
   height and panned (drag, wheel, scrollbars, or brought round to the selected site) so every building stays reachable.
   The pan keeps its place per town across redraws. */
const villageAt = new Map();
const fitVillage = (centre) => { const sc = document.querySelector('.village-scene'), img = sc && sc.querySelector(':scope > img.scene'), pan = sc && sc.parentElement; if (!img || !pan || !pan.classList.contains('village-pan')) return;
  const [W0, H0] = img.naturalWidth ? natOf(img) : [0, 0], W = W0 || (A && A.SCENE_W) || 640, H = H0 || (A && A.SCENE_H) || 360;
  sc.style.width = ''; sc.style.height = ''; sc.style.margin = ''; const pw = pan.clientWidth; if (!pw) return;
  /* desktop (owner, 6 Dec 2026: "don't want to scroll around the town map. Make it adapt to the screen size and UI i'm
     using"): the whole town fits the panel's width and the window's height at whatever scale that takes, drawn at the
     detail the screen can show (window zoom and device pixels) and smoothed down to it, so nothing pans. Phones keep
     the whole-number scale and pan sideways. */
  const desk = true, town = img.dataset.town;
  let k, w, h;
  if (desk) { pan.style.height = '0px'; const z = (pan.getBoundingClientRect().width / pan.offsetWidth) || 1, pr = pan.getBoundingClientRect(), box = pan.closest('.panel');
    /* what sits under the map in its panel (the legend, the panel's own padding) keeps its room */
    let below = 0; if (box) { const cs = getComputedStyle(box); below = parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth);
      for (let e = pan.nextElementSibling; e; e = e.nextElementSibling) { const m = getComputedStyle(e); below += e.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); } }
    const ph = Math.max(120, (innerHeight - 14 - pr.top) / z - below); pan.style.height = '';
    const f = Math.min(pw / W, ph / H); w = Math.floor(W * f); h = Math.floor(H * f); k = Math.max(1, Math.min(5, Math.ceil(f * z * (window.devicePixelRatio || 1) - .02)));
    pan.classList.add('fit'); sc.style.margin = '0 auto'; }
  else { k = Math.max(1, Math.ceil(pw / W - .02)); w = W * k; h = H * k; pan.classList.remove('fit'); }
  if (img.naturalWidth && swapK(img, Math.min(5, k), 'village', () => fitVillage(centre))) return;
  sc.style.width = w + 'px'; sc.style.height = h + 'px'; sc.dataset.scale = k; img.dataset.scale = k;
  if (desk) { pan.scrollLeft = 0; pan.scrollTop = 0; for (const L of layers) if (L.img === img) fit(L); return; }
  const c = img.complete && img.naturalWidth ? skyOf(img) : ''; if (c) pan.style.backgroundColor = c;
  const keep = villageAt.get(town), on = sc.querySelector('.site-spot.on');
  if (keep && !centre) { pan.scrollLeft = keep[0]; pan.scrollTop = keep[1];
    if (on) { const x0 = on.offsetLeft, y0 = on.offsetTop, x1 = x0 + on.offsetWidth, y1 = y0 + on.offsetHeight; /* the selected site stays in view */
      if (x0 < pan.scrollLeft) pan.scrollLeft = x0 - 24; else if (x1 > pan.scrollLeft + pan.clientWidth) pan.scrollLeft = x1 - pan.clientWidth + 24;
      if (y0 - 60 < pan.scrollTop) pan.scrollTop = y0 - 60; else if (y1 > pan.scrollTop + pan.clientHeight) pan.scrollTop = y1 - pan.clientHeight + 24; } }
  else if (on) { const x = on.offsetLeft + on.offsetWidth / 2, y = on.offsetTop + on.offsetHeight / 2; pan.scrollLeft = Math.round(x - pan.clientWidth / 2); pan.scrollTop = Math.round(y - pan.clientHeight / 2); }
  else { pan.scrollLeft = Math.round((w - pan.clientWidth) / 2); pan.scrollTop = Math.round((h - pan.clientHeight) / 2); }
  for (const L of layers) if (L.img === img) fit(L);
  if (!pan.dataset.pan) { pan.dataset.pan = 1;
    pan.addEventListener('scroll', () => { const t = sc.querySelector(':scope > img.scene'); if (t) villageAt.set(t.dataset.town, [pan.scrollLeft, pan.scrollTop]); }, { passive: true });
    let drag = null;
    pan.addEventListener('pointerdown', e => { if (e.button !== 0 || e.pointerType === 'touch' || e.target.closest('button,a,[data-do]')) return; drag = { x: e.clientX, y: e.clientY, l: pan.scrollLeft, t: pan.scrollTop, id: e.pointerId }; });
    pan.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!pan.classList.contains('dragging') && Math.hypot(dx, dy) < 4) return;
      if (!pan.classList.contains('dragging')) { pan.classList.add('dragging'); try { pan.setPointerCapture(e.pointerId); } catch (er) { /* the drag still follows */ } }
      const z = (pan.getBoundingClientRect().width / pan.offsetWidth) || 1; pan.scrollLeft = drag.l - dx / z; pan.scrollTop = drag.t - dy / z; });
    const end = () => { drag = null; pan.classList.remove('dragging'); }; pan.addEventListener('pointerup', end); pan.addEventListener('pointercancel', end);
    /* a site reached by keyboard comes into view */
    pan.addEventListener('focusin', e => { const b = e.target.closest('.site-spot'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); } };
Q.fitVillageScene = fitVillage;
let fitRaf = 0; addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(() => fitVillage()); });

const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a);
  try { const img = document.querySelector('.village-scene > img.scene'); if (img) { fitVillage(); if (!img.complete) img.addEventListener('load', () => fitVillage(), { once: true }); } } catch (e) { /* the scene keeps its CSS size */ }
  try { Q.townWalkersScan(); } catch (e) { /* the scene stays as painted */ } return r; };
})();
