/* Idlewick: the hero lives in their room (polish stage 9, owner 29 Nov 2026: "have our character move around in their
   house - rather than standing there awkwardly"). On Home's hearth the hero walks between places in the room and
   lingers at each, facing it: warming their hands at the fire, at the bookshelf, at the desk, at the chest, and back
   to their spot by the fire. The room is then drawn without them (js/hearth.js, noHero) and the hero has a layer of
   their own at the room's scale (HERO_K, the same six-foot hero), in the real side-on walk cycle (DQ.heroWalkUrl) while
   moving, the hand-drawn 72 x 96 hero (js/pixel_hero_fine.js) so their pixels match the creatures'. Their spot by the fire stays where the room's hotspots are laid out around them; the layer takes no clicks.
   Pure plan below (DQ.HEARTH_WALK: stops, timings in seconds and a seeded order; tests/hearth-walk.cjs). Under Reduce
   effects and reduced motion the hero stands by the fire on the same layer, drawn once; nothing is saved, no
   Math.random, and the clock is let go while Home is not showing. */
(() => {
const Q = window.DQ, P = Q.WORK_PROGRESS;
/* stops (room pixels: the figure's left edge and where its feet stand) and which way the hero faces there */
const STOPS = {
  home: { x: 80, y: 196, face: 'front' },
  fire: { x: 118, y: 212, face: 'left' },
  shelf: { x: 10, y: 210, face: 'left' },
  desk: { x: 200, y: 214, face: 'right' },
  chest: { x: 190, y: 236, face: 'left' },
  kitchen: { x: 362, y: 216, face: 'left' } /* at the worktop (owner, 18 Dec 2026: the room runs the page's width) */
};
const T = { speed: 42 /* room px a second: a walk across the room */, step: .12 /* seconds a walk frame */, dwell: { home: [7, 12], fire: [5, 8], shelf: [5, 9], desk: [6, 10], chest: [4, 7], kitchen: [5, 9] } };
/* the n-th stop of the round and how long the hero stays there: seeded, never twice in a row, home every few stops */
const ORDER = ['fire', 'shelf', 'desk', 'chest', 'kitchen'];
const hash = P ? P.hash : (s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; });
const stopAt = (seed, n, prev) => { if (n % 4 === 3) return 'home'; let s = ORDER[hash(seed + '|' + n) % ORDER.length]; if (s === prev) s = ORDER[(ORDER.indexOf(s) + 1) % ORDER.length]; return s; };
const dwellAt = (seed, n, stop) => { const [a, b] = T.dwell[stop]; return a + (hash(seed + '|d' + n) % 1000) / 1000 * (b - a); };
const walkTime = (from, to) => Math.hypot(STOPS[to].x - STOPS[from].x, STOPS[to].y - STOPS[from].y) / T.speed;
/* where the hero is at time t seconds into the round: { x, y, face, walking, frame, stop } */
const poseAt = (seed, t) => { let at = 'home', n = 0, clock = dwellAt(seed, -1, 'home');
  if (t < clock) return { ...STOPS.home, walking: false, frame: 0, stop: 'home', since: t, dwell: clock, n: -1 };
  for (let guard = 0; guard < 400; guard++) { const to = stopAt(seed, n, at), w = walkTime(at, to);
    if (t < clock + w) { const k = (t - clock) / w, A = STOPS[at], B = STOPS[to]; return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, face: B.x >= A.x ? 'right' : 'left', walking: true, frame: Math.floor((t - clock) / T.step) % 4, stop: to }; }
    clock += w; const d = dwellAt(seed, n, to); if (t < clock + d) return { ...STOPS[to], walking: false, frame: 0, stop: to, since: t - clock, dwell: d, n }; clock += d; at = to; n++; }
  return { ...STOPS.home, walking: false, frame: 0, stop: 'home' }; };
/* idle life while the hero lingers (AGENTS.md: the hero breathes, blinks and fidgets when idle): a blink every few
   seconds and at the spot by the fire one fidget per stay, picked
   by the seed: a yawn, a stretch, a look in the belt pouch or a wipe of the brow. Side-on, only blinks and breaths. */
const LIFE = { blink: [3.2, 5.4], blinkLen: .16, breath: 3.4, inhale: 1.3, fidget: 1.4, fidgets: ['yawn', 'stretch', 'pack', 'wipe'] };
const lifeAt = (seed, t, p) => { if (!p || p.walking) return { expr: null, rise: 0 };
  const per = LIFE.blink[0] + (hash(seed + '|b' + Math.floor(t / 6)) % 1000) / 1000 * (LIFE.blink[1] - LIFE.blink[0]), blink = (t % per) < LIFE.blinkLen;
  const rise = 0; /* the whole figure never lifts: the feet stay on the floor */
  let expr = blink ? 'blink' : null;
  if (p.stop === 'home' && p.face === 'front' && p.since != null && p.dwell > LIFE.fidget + 2) { const at = p.dwell * .5 - LIFE.fidget / 2;
    if (p.since >= at && p.since < at + LIFE.fidget) expr = LIFE.fidgets[hash(seed + '|f' + p.n) % LIFE.fidgets.length]; }
  return { expr, rise }; };
Q.HEARTH_WALK = { STOPS, T, ORDER, LIFE, stopAt, dwellAt, walkTime, poseAt, lifeAt };
if (!Q.frame || !Q.ui) return;

/* still under calm, reduced motion and Reduce effects, and in automated browsers unless they ask for the living hearth (Q.hearthStill, js/hearth.js) */
const calm = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!(Q.S && Q.S.settings && Q.S.settings.reduceFx) || !!(Q.hearthStill && Q.hearthStill());
const active = () => !calm();
let seed = 'hearth', t0 = 0, on = false, layer = null, urls = { front: null, walk: [], key: '' };
/* the hand-drawn 72 x 96 hero (js/pixel_hero_fine.js; owner, 5 Dec 2026: one pixel size), so a hero three times the
   room's scale shows one art pixel per room pixel: front, standing side-on, and the four-step walk */
/* m: the page px per art pixel the house shows the hero at; the drawing is painted at that detail (one art pixel per
   design px, owner 5 Dec 2026), the same 72 x 96 figure on an m times finer grid */
let M = 1;
const fine = (look, view, f, expr) => (Q.heroFineUrl && Q.heroFineUrl(look, view, f, expr, M)) || null;
const art = () => { const look = Q.S && Q.S.look, key = JSON.stringify(look || {}) + '|' + JSON.stringify((Q.S && Q.S.equip) || {}) + '|' + M;
  if (urls.key !== key) urls = { key, front: fine(look, 'front'), side: fine(look, 'side'), walk: [0, 1, 2, 3].map(i => fine(look, 'walk', i)) }; return urls; };
Q.HEARTH_HERO_FINE = 3; /* the hero is one hand-drawn 72 x 96 figure: three art pixels to the small hero's one, painted at the room's detail */
const frame = () => { const H = document.querySelector('.home-scene .hearth'), place = Q.hearthPlaceNow && Q.hearthPlaceNow();
  if (!H || !place || document.hidden) { if (layer && !layer.isConnected) layer = null; on = false; return false; }
  const still = !active(); /* under Reduce effects the hero stands by the fire, drawn once, and the clock lets go */
  if (!layer || !layer.isConnected) { layer = H.querySelector('img.hearth-hero'); if (!layer) { layer = document.createElement('img'); layer.className = 'hearth-hero'; layer.alt = ''; layer.setAttribute('aria-hidden', 'true'); layer.draggable = false; H.appendChild(layer); t0 = performance.now() / 1000; } }
  const K = Q.HEARTH_ROOM, k = place.k; M = (Q.pixelArt && Q.pixelArt.fineK) ? Q.pixelArt.fineK(Math.max(1, Math.round(K.heroK * k / Q.HEARTH_HERO_FINE))) : 1; const p = still ? { ...STOPS.home, walking: false, frame: 0, stop: 'home' } : poseAt(seed, performance.now() / 1000 - t0), A = art();
  const life = still ? { expr: null, rise: 0 } : lifeAt(seed, performance.now() / 1000 - t0, p), look = Q.S && Q.S.look;
  const src = p.walking ? A.walk[p.frame] : life.expr ? fine(look, p.face === 'front' ? 'front' : 'side', 0, life.expr) : p.face === 'front' ? A.front : (A.side || A.front); if (src && layer.getAttribute('src') !== src) layer.src = src;
  /* whole page pixels per art pixel: a third of the small hero's scale (HERO_K x the room's k), never below one */
  const f = Math.max(1, Math.round(K.heroK * k / Q.HEARTH_HERO_FINE)), w = 24 * Q.HEARTH_HERO_FINE * f, h = 32 * Q.HEARTH_HERO_FINE * f;
  const left = place.left + Math.round(p.x) * k + Math.round((24 * K.heroK * k - w) / 2), top = place.top + (Math.round(p.y) + K.oy) * k - h - life.rise * f;
  const flip = p.face === 'left' ? -1 : 1;
  /* depth (owner, 29 Nov 2026: "my character just walked behind my companions but his feet appeared in front"): a beast
     asleep in a basket or on the rug whose feet stand nearer the viewer than the hero's covers the hero, so the hero's
     layer drops under the beasts' layer while they overlap */
  const fx0 = p.x + 18, fx1 = p.x + 54, behind = ((Q.hearthPet && Q.hearthPet.depths && Q.hearthPet.depths()) || []).some(d => d.x1 > fx0 && d.x0 < fx1 && d.ground > p.y);
  Object.assign(layer.style, { position: 'absolute', left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px', maxWidth: 'none', imageRendering: 'pixelated', pointerEvents: 'none', zIndex: behind ? 0 : 2, transform: flip < 0 ? 'scaleX(-1)' : '' });
  layer.dataset.behind = behind ? '1' : '0';
  layer.dataset.stop = p.stop; layer.dataset.walking = p.walking ? '1' : '0'; layer.dataset.fine = String(f); layer.dataset.expr = life.expr || '';
  if (still) { on = false; return false; } };
const wake = () => { if (on) return; on = true; Q.frame.add(frame); };
const render0 = Q.ui.render; Q.ui.render = (...a) => { const r = render0(...a); if (document.querySelector('.home-scene .hearth')) wake(); return r; };
Q.hearthWalk = { active, wake, pose: () => layer && { stop: layer.dataset.stop, walking: layer.dataset.walking === '1' } };
})();
