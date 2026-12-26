/* Idlewick: the opening (owner, 28 Nov 2026: "this needs a complete redo ... it's not particularly immersive - use the
   new interactive characters, motions etc to make the opening scene far more immersive").
   The full Journal replay, built from the game's own living systems. New heroes read the letter before
   creation, then play only the walk home and welcome:
   1 noon    Withy Green from above as it was (js/town_scene.js), its townsfolk walking the streets
             (js/town_walkers.js), smoke, animals and the noon light (js/town_life.js); the bell swings in its belfry,
             drawn close up (js/opening_art.js) and rung with the town's own cast-bell voice (js/audio.js); everyone
             stops and turns towards it.
   2 night   night falls (lamps and windows come up), a shadowy shape takes the bell, and at dawn only the rope swings;
             the music thins.
   3 empty   days pass in quick light, rain on the second; people leave one by one with their bundles and the good
             pans, one of them says so, and the town falls into its present, ruined look.
   4 lodging far down the road the hero (the player's look and starter weapon, breathing and blinking: js/personality.js)
             is in an attic room (js/hand_opening.js); a knock, and a letter slides under the door.
   5 letter  the wax seal breaks and Peg's letter opens on parchment (js/hearth_letters.js's paper, Peg's portrait,
             the hero's name).
   6 road    the walk home, side-on: parallax hills, hedgerow and road in the season, the hero in a real walk cycle
             (js/pixelart.js), past the signpost for Withy Green; holding a key or the pointer walks faster.
   7 home    the hero walks in to the broken well where Peg is waiting; the picture cuts to the two of them side-on on
             the green (js/hand_opening.js) and they talk in the conversation screen
             (js/story.js, scene opening_home in js/story_data.js), ending on the plain goal and one reply (S.choices).
   8 title   the view pulls back over the town; Idlewick; Begin.
   Everything moves on by itself (about two minutes if you only watch); a click, Space or Enter hurries the beat; Skip
   appears after the first input (from the first frame once any hero has seen it on this machine) and Escape skips at any time. Begin and Skip both end in the game with S.seen.intro
   recorded, and nothing else changed: the opening grants nothing. Under Reduce effects, html.calm and reduced motion
   nothing moves: each beat is one still frame with its words, and it can still be skipped. Motion runs on the one
   clock (DQ.frame) with transforms and opacity; every picture is shown at a whole-number multiple of its drawn size,
   cropped by the screen. Replay from Home > Journal. tests/intro.cjs. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, esc = DQ.esc;
const A = () => DQ.pixelArt || {};
const root = document.documentElement, TOWN = 'willowbrook';
const calm = () => root.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const canvasEl = (w, h, cls) => { const c = el('canvas', cls); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); return c; };
const size = (e, w, h) => { e.style.width = w + 'px'; e.style.height = h + 'px'; };
/* one pixel size (owner, 5 Dec 2026): a canvas shown at k page px per art pixel is given k times the pixels, and the
   opening's pieces are drawn at that detail (js/opening_art.js), so one art pixel is one design px */
const fk = k => (A().fineK ? A().fineK(k) : 1);
const fit = (c, w, h, K) => { if (c.width !== w * K || c.height !== h * K) { c.width = w * K; c.height = h * K; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; return x; };
const move = (e, x, y) => { e.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; };

/* ---------- the words: spoken or shown, a line at a time ---------- */
const WORDS = {
  bells: 'Every town on the old road had a bell.',
  noon: 'It rang once, at noon. The market opened, the kettles went on, and somebody went to the well to complain about the weather.',
  noonSay: 'Noon already? I’ve done nothing.',
  work: 'People set their clocks by it and otherwise didn’t think about it.',
  missing: 'Then the bells started to go missing.',
  rope: 'In the morning there was a rope on the belfry floor and cart tracks going out of the gate.',
  traders: 'Without a noon bell the traders stopped coming, and then there wasn’t a market.',
  pans: 'I’m off to my sister’s. I’m taking the good pans.',
  left: 'Family by family, people packed up and left.',
  far: 'Two days down the road, somebody who grew up in Withy Green was having an ordinary week.',
  knock: 'Knock, knock.',
  knight: 'You’ve never been a knight or anything like one. You got a letter, and you’ve been walking for two days.',
  enough: 'You can fish, cut timber, cook a decent supper and look after yourself in a fight.',
  home: 'Withy Green. You can smell Mabel’s kitchen from the gate.',
  goal: 'Help a town get back on its feet, then beat the creature blocking its road. That opens the way to the next town.',
  word: 'Whoever has the bells is at the far end of that road.'
};
const LETTER = name => [
  ['date', 'Withy Green, early spring'],
  ['dear', name ? `Dear ${name},` : 'Hello, pet.'],
  ['', 'The well’s broken and goblins have taken the bucket. The noon bell has gone as well, taken in the night, and we found the rope on the floor in the morning.'],
  ['', 'Without the bell the traders don’t stop, so half the green is empty. Mabel is feeding whoever’s left, me included.'],
  ['', 'I can’t pay you much. There’s your old room, a rod and an axe, and plenty wants doing.'],
  ['', 'Please come. Bring boots, the lane’s terrible.'],
  ['sign', 'Peg'],
  ['ps', 'P.S. Orrin says hello. He says it is to be logged as “hello”.']
];

/* ---------- Withy Green as it was, and as it is (the belfry is drawn by the opening itself) ---------- */
const scenes = {};
const projectIds = () => Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === TOWN);
const sceneOf = (stages, extras, K = 2) => { const a = A(); if (!a.sceneFor) return null; const keep = a.sceneMeta && a.sceneMeta[TOWN];
  const c = a.sceneFor(TOWN, stages, extras, K), meta = c.meta; if (keep && a.sceneMeta) a.sceneMeta[TOWN] = keep; /* the Home and Village scenes keep their own record */
  const url = c.toDataURL(); if (c.lw && a.setLogical) a.setLogical(url, c.lw, c.lh); /* a fine town keeps its 640 x 360 logical size */ return { url, meta }; };
/* each at the detail a shot shows it (K, townShot): the wide, close and far shots' pictures are kept while the opening
   plays (about a megabyte each as a picture) and let go when it ends */
const sceneAt = (name, K, make) => { const key = name + '@' + K; return scenes[key] || (scenes[key] = make(K)); };
const nowScene = (K = 2) => { const st = Object.fromEntries(projectIds().map(k => [k, DQ.projectStage ? DQ.projectStage(k) : 0])), key = JSON.stringify(st);
  if (scenes.nowKey !== key) { for (const k of Object.keys(scenes)) if (k.startsWith('now@')) delete scenes[k]; scenes.nowKey = key; }
  return sceneAt('now', K, K => sceneOf(st, { skip: ['bell'], farm: !!((S().unlocked || {}).farming) }, K)); };
const pastScene = (K = 2) => sceneAt('past', K, K => sceneOf(Object.fromEntries(projectIds().map(k => [k, D.PROJECTS[k].relic ? 0 : 4])), { skip: ['bell'] }, K));
const ruinScene = (K = 2) => sceneAt('ruin', K, K => sceneOf(Object.fromEntries(projectIds().map(k => [k, 0])), { skip: ['bell'] }, K));
const bellSite = () => { const s = (A().siteLayout ? A().siteLayout(TOWN) : []).find(x => x.id === 'bell'); return s ? { X: s.X, Y: s.Y } : { X: 570, Y: 196 }; };
const heroChibi = () => { const L = S().look || {}; return { skin: L.skin || '#e8b98e', hair: L.hair || '#3a2414', hs: 'short', cloth: L.tunic || '#3f7fbf' }; };
const folk = n => DQ.folkOf ? DQ.folkOf(n) : null;

let R = null; /* the opening while it plays */
DQ.introLive = () => !!R;
DQ.introSeenHere = () => { try { return localStorage.getItem('idlewick.introSeenHere') === '1'; } catch (e) { return false; } };
DQ.introSeen = () => !!(S() && S().seen && S().seen.intro);

/* ---------- shots: a layer each, dipped in and out ---------- */
const addShot = cls => { const s = el('div', 'op-shot ' + cls); R.stage.appendChild(s); if (R.still) s.classList.add('on'); else requestAnimationFrame(() => s.classList.add('on')); return s; };
const dropShot = s => { if (!s) return; s.classList.remove('on'); s.classList.add('off'); setTimeout(() => s.remove(), R && !R.still ? 700 : 0); };

/* the narrator: one line at a time, large, on its own dark backing */
const say = (text, pos = 'bottom') => { const box = R.sayEl; box.dataset.pos = pos; const old = box.querySelector('p.on'); if (old) { old.classList.remove('on'); old.classList.add('gone'); setTimeout(() => old.remove(), R.still ? 0 : 400); }
  box.classList.toggle('empty', !text); if (!text) return; const p = el('p', R.still ? 'on' : ''); p.textContent = text; box.appendChild(p); if (!R.still) requestAnimationFrame(() => p.classList.add('on')); R.said.push(text); };
/* a speech bubble over a townsperson (or a fixed point), following them as they walk */
const bubble = (text, at, secs = 3.4) => { const b = el('div', 'op-bubble'); b.textContent = text; b.setAttribute('role', 'note'); R.el.appendChild(b); const B = { b, at, until: R.clock + secs, half: b.offsetWidth / 2 }; R.bubbles.push(B); placeBubble(B); R.said.push(text);
  if (!R.still) requestAnimationFrame(() => b.classList.add('on')); else b.classList.add('on'); return B; };
/* kept on screen: a speaker near the edge has their bubble pulled in (measured once, when it is made) */
const placeBubble = B => { const p = B.at(); if (p) move(B.b, clamp(p[0], B.half + 10, R.box.w - B.half - 10), p[1]); B.b.style.transform += ' translate(-50%,-100%)'; };
const bubblesTick = () => { for (const B of R.bubbles.slice()) { if (R.clock > B.until || !B.b.isConnected) { B.b.classList.remove('on'); setTimeout(() => B.b.remove(), 300); R.bubbles.splice(R.bubbles.indexOf(B), 1); continue; } placeBubble(B); } };

/* ---------- the town from above: scene, belfry, townsfolk and town life, under a camera ----------
   One canvas on screen the size of the window, showing the scene's 640 x 360 at a whole number k under a camera. One
   pixel size (owner, 5 Dec 2026): the town, its life, its walkers and the belfry are drawn at k times the detail (the
   wide shot at 3 on a 1920 x 1080 window, the close shot at 6), so one art pixel is one design px; a cut to another
   framing redraws them at the new detail behind the dip. Behind the window, out of sight, the town's picture and the
   living layers that town_walkers.js and town_life.js keep up to date at that detail. Each frame copies only the part
   of each layer the camera sees (the window, never the whole picture): the town under the hour's light, then what
   moves (smoke and animals, the belfry and its rings, the townsfolk) shaded with it, then the lit windows. */
function townShot(o) {
  const shot = addShot('op-town'), stack = el('div', 'op-stack'), img = new Image(), frame = canvasEl(1, 1, 'op-frame');
  const props = document.createElement('canvas'), mid = document.createElement('canvas');
  img.className = 'op-scene'; img.alt = ''; img.draggable = false; stack.setAttribute('aria-hidden', 'true'); stack.appendChild(img); shot.append(stack, frame);
  const T = { shot, img, frame, fx: frame.getContext('2d'), props, px: props.getContext('2d'), k: 1, K: 0, tx: 0, ty: 0, mode: o.view || 'wide', cam: { x: o.focus[0], y: o.focus[1] }, want: { x: o.focus[0], y: o.focus[1] }, ay: o.anchorY || .5,
    belfry: o.belfry || 'rope', nudge: 0, ripples: [], cast: o.cast || [], meta: o.meta, scene: o.scene, ready: false, drawn: '', lightKey: '', tintC: [255, 255, 255] };
  const site = bellSite();
  T.people = () => (T.walk ? T.walk.L.walkers : T.cast);
  /* the wide shot covers the screen at the smallest whole scale; the close shot is twice that; far is one step out */
  T.kFor = mode => { const { w, h } = R.box, base = Math.max(1, Math.ceil(Math.max(w / 640, h / 360) - .02));
    return mode === 'close' ? Math.min(8, base * 2) : mode === 'far' ? Math.max(1, base - 1) : base; };
  T.layout = () => { T.k = T.kFor(T.mode); const fw = Math.max(1, Math.ceil(R.box.w)), fh = Math.max(1, Math.ceil(R.box.h));
    for (const c of [frame, props, mid]) if (c.width !== fw || c.height !== fh) { c.width = fw; c.height = fh; } size(frame, fw, fh); T.drawn = ''; T.at = '';
    T.place(); const K = fk(T.k); if (K !== T.K) T.load(K); else T.compose(); };
  /* the town at the detail K (o.scene(K): { url, meta }), its life and walkers remade at that detail when it has loaded */
  T.load = K => { T.K = K; T.ready = false; const sc = T.scene(K); if (!sc) return; T.pending = sc; img.src = sc.url; };
  img.addEventListener('load', () => { if (!R || !shot.isConnected || !T.pending) return; const sc = T.pending; T.pending = null; T.meta = sc.meta;
    const walkers = T.walk ? T.walk.L.walkers : T.cast; if (T.walk) T.walk.remove(); if (T.life) T.life.remove(); delete img.dataset.walkers; delete img.dataset.life;
    T.walk = DQ.townWalkersMount && !R.still ? DQ.townWalkersMount(img, { walkers }) : null; T.life = mountLife(T.share); T.ready = true; T.lightKey = ''; T.drawn = ''; T.repaint();
    if (T.cutWait) { T.cutWait = false; frame.classList.remove('cut'); }
    const done = T.onReady; T.onReady = null; if (done) done(); });
  T.place = () => { const { w, h } = R.box, k = T.k, W = 640 * k, H = 360 * k;
    T.tx = Math.round(W <= w ? (w - W) / 2 : clamp(w / 2 - T.cam.x * k, w - W, 0));
    T.ty = Math.round(H <= h ? (h - H) / 2 : clamp(h * T.ay - T.cam.y * k, h - H, 0));
    T.at = T.tx + ',' + T.ty + ',' + k; };
  /* a cut to another framing: a quick dip, then the new scale and camera */
  T.view = (mode, focus, anchorY, onCut) => { const go = () => { if (onCut) onCut(); T.mode = mode; if (focus) { T.cam = { x: focus[0], y: focus[1] }; T.want = { x: focus[0], y: focus[1] }; } if (anchorY) T.ay = anchorY; T.layout(); if (!T.cutWait) frame.classList.remove('cut'); };
    if (R.still) return go(); frame.classList.add('cut'); setTimeout(() => { if (shot.isConnected) go(); }, 240); };
  /* a cut that changes the detail stays dark until the town has loaded at the new detail */
  const go0 = T.view; T.view = (mode, focus, anchorY, onCut) => go0(mode, focus, anchorY, () => { if (onCut) onCut(); if (fk(T.kFor(mode)) !== T.K) T.cutWait = true; });
  T.screen = (x, y) => [T.tx + x * T.k, T.ty + y * T.k];
  /* the light: the hour's tint (DQ.townTint), the opening's deeper night and the low sun's glow, as town_life.js lays them */
  T.relight = () => { const h = ((R.hour % 24) + 24) % 24, L = DQ.townLight ? DQ.townLight(h) : { dark: 0, warm: 0 }, tint = DQ.townTint ? DQ.townTint(h) : [255, 255, 255];
    const c = tint.map((v, i) => Math.round(v * (255 + ([70, 82, 128][i] - 255) * L.dark * .5) / 255)), sw = L.warm * (1 - L.dark * .5), key = c.join(',') + '|' + Math.round(sw * 40);
    if (key === T.lightKey) return; T.lightKey = key; T.tintC = c; T.sw = sw;
    const dim = 1 - (c[0] + c[1] + c[2]) / 765, deep = c.map(v => Math.round(v * .18)); T.shadeC = `rgba(${deep.join(',')},${dim.toFixed(3)})`; };
  /* the window: the town where the camera is, under the light; what moves over it, shaded after dark; the lit windows */
  T.compose = () => { if (!T.ready || !img.naturalWidth) return; T.relight(); const f = T.fx, life = T.life && T.life.L, fw = frame.width, fh = frame.height, W = 640 * T.k, H = 360 * T.k;
    if (T.tx > 0 || T.ty > 0 || T.tx + W < fw || T.ty + H < fh) f.clearRect(0, 0, fw, fh);
    f.globalCompositeOperation = 'source-over'; f.drawImage(img, T.tx, T.ty, W, H); const day = T.tintC.every(v => v >= 254);
    if (!day) { f.globalCompositeOperation = 'multiply'; f.fillStyle = `rgb(${T.tintC.join(',')})`; f.fillRect(Math.max(0, T.tx), Math.max(0, T.ty), Math.min(fw, T.tx + W) - Math.max(0, T.tx), Math.min(fh, T.ty + H) - Math.max(0, T.ty)); }
    if (T.sw > .02) { const g = f.createLinearGradient(0, T.ty, 0, T.ty + H), sw = T.sw; g.addColorStop(0, `rgba(255,128,72,${(sw * .85).toFixed(3)})`); g.addColorStop(.34, `rgba(255,176,96,${(sw * .55).toFixed(3)})`); g.addColorStop(.6, `rgba(255,190,120,${(sw * .25).toFixed(3)})`); g.addColorStop(.85, 'rgba(255,190,120,0)'); f.globalCompositeOperation = 'overlay'; f.fillStyle = g; f.fillRect(0, 0, fw, fh); }
    f.globalCompositeOperation = 'source-over';
    /* by day the light is plain white: what moves goes straight onto the frame */
    if (day) { if (life) f.drawImage(life.under, T.tx, T.ty); f.drawImage(props, 0, 0); if (T.walk) f.drawImage(T.walk.L.cv, T.tx, T.ty); if (life) f.drawImage(life.over, T.tx, T.ty); return; }
    /* after dark: what moves is gathered on one layer and shaded where it stands (source-atop: only its own pixels), by
       the same amount the light takes off the scene, toward the night's blue */
    const m = mid.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, fw, fh); if (life) m.drawImage(life.under, T.tx, T.ty); m.drawImage(props, 0, 0); if (T.walk) m.drawImage(T.walk.L.cv, T.tx, T.ty);
    m.globalCompositeOperation = 'source-atop'; m.fillStyle = T.shadeC; m.fillRect(0, 0, fw, fh); m.globalCompositeOperation = 'source-over';
    f.drawImage(mid, 0, 0); if (life) f.drawImage(life.over, T.tx, T.ty); };
  T.repaint = () => { if (T.life) T.life.repaint(); T.drawProps(true); T.compose(); }; /* a still frame brought up to the hour */
  /* the belfry at its site, the bell nudged a pixel as it swings (or the rope alone), and rings of sound as it strikes;
     drawn into the window at the town's detail (scene pixels, the camera's offset) */
  T.drawProps = force => { const key = T.belfry + T.nudge + ':' + T.ripples.map(r => Math.round(r.age * 20)).join(',') + '@' + T.at + ':' + T.K; if (!force && key === T.drawn) return; T.drawn = key;
    const x = T.px, K = T.k, q = 1 / Math.max(1, T.K); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, props.width, props.height); x.imageSmoothingEnabled = false; x.setTransform(K, 0, 0, K, T.tx, T.ty);
    if (T.belfry) { x.fillStyle = 'rgba(6,8,14,.3)'; for (let j = -3; j <= 3; j += q) { const ww = Math.round(15 * Math.sqrt(Math.max(0, 1 - (j * j) / 12.5)) / q) * q; x.fillRect(site.X + 16 - ww, site.Y + 30 + j, ww * 2, q); }
      const art = A().openingBelfryTop && A().openingBelfryTop(T.belfry, T.nudge, T.K); if (art) x.drawImage(art, site.X, site.Y, 32, 32); }
    /* still (Reduce effects, reduced motion): nobody walks, so the cast stands where they are, drawn once */
    if (R.still && A().townFolk) for (const w of [...T.cast].sort((a, b) => a.y - b.y)) if (!w.hidden && !w.thief && !w.leave) A().townFolk(x, w.goal != null && w.hold ? w.goal : w.x, w.y, w.look, w.pose || 0, w.face || 0);
    for (const r of T.ripples) { const rad = 8 + r.age * 70, a = Math.max(0, .55 * (1 - r.age / 1.8)), n = Math.round(96 / q); x.fillStyle = `rgba(255,236,170,${a.toFixed(3)})`; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; x.fillRect(Math.round((site.X + 16 + Math.cos(t) * rad) / q) * q, Math.round((site.Y + 12 + Math.sin(t) * rad * .6) / q) * q, q, q); } }
    x.setTransform(1, 0, 0, 1, 0, 0); };
  T.ring = () => { if (!R.still) T.ripples.push({ age: 0 }); };
  T.update = dt => { const k = 1 - Math.exp(-dt * 1.6); T.cam.x += (T.want.x - T.cam.x) * k; T.cam.y += (T.want.y - T.cam.y) * k; T.place();
    for (const r of T.ripples) r.age += dt; T.ripples = T.ripples.filter(r => r.age < 1.8); T.drawProps(); T.compose(); };
  const mountLife = share => DQ.townLifeMount ? DQ.townLifeMount(img, { meta: T.meta, town: TOWN, hour: () => R.hour, weather: () => R.weather, share }) : null;
  T.share = o.share;
  T.swap = (scene, done) => { T.scene = scene; T.share = o.shareAfter; T.onReady = done || null; T.load(T.K || fk(T.k)); };
  T.remove = () => { if (T.walk) T.walk.remove(); if (T.life) T.life.remove(); T.walk = T.life = null; R.shots.delete(T); dropShot(shot); };
  R.shots.add(T); T.layout(); return T;
}
const site0 = () => bellSite();
const turnToBell = T => { const s = site0(), bx = s.X + 16; for (const w of T.people()) { if (w.thief || w.hidden) continue; w.goal = null; w.rest = 4.5 + Math.random() * 1.5; w.face = w.x < bx ? 1 : -1; } };
const leave = (w, carry, pace = 16) => { if (!w) return; w.carry = carry || null; w.leave = true; w.script = true; w.rest = 0; w.goal = null; w.dir = w.x < 320 ? -1 : 1; w.pace = pace; };
const castOf = (n, seed) => { const list = DQ.townWalkersMake ? DQ.townWalkersMake(seed || TOWN, 640, n) : []; for (const w of list) w.look = { skin: w.skin, hair: w.hair, hs: w.hs, cloth: w.cloth, basket: w.basket }; return list; };

/* ---------- the bell, close up, in a framed window of its own ---------- */
const inset = (state, i = 2, sky = 'noon') => { let box = R.inset; if (!box) { box = R.inset = el('div', 'op-inset'); box.setAttribute('aria-hidden', 'true'); box.appendChild(canvasEl(64, 64, 'op-bellcv')); R.el.appendChild(box); }
  const k = clamp(Math.floor(R.box.h / 260), 3, 5), c = box.firstChild; if (+box.dataset.k !== k) { box.dataset.k = k; size(c, 64 * k, 64 * k); } if (!box.classList.contains('on')) box.classList.add('on');
  /* the pigeon on the roof (R.pigeon: where it is, sitting or which wingbeat) is drawn over the belfry */
  const pg = R.pigeon, key = state + i + sky + '|' + (pg ? `${Math.round(pg.x)},${Math.round(pg.y)},${pg.frame}` : '-');
  if (box.dataset.key !== key + k) { box.dataset.key = key + k; const K = fk(k), x = fit(c, 64, 64, K); x.clearRect(0, 0, c.width, c.height); const art = A().openingBelfry && A().openingBelfry(state, i, sky, K); if (art) x.drawImage(art, 0, 0);
    const pa = pg && A().openingPigeon && A().openingPigeon(pg.frame, K); if (pa) x.drawImage(pa, Math.round(pg.x * K), Math.round(pg.y * K)); } }; /* the pigeon moves a fine pixel at a time */
const PERCH = { x: 46, y: 4 }; /* on the roof's right slope, facing the ridge */
const perch = () => { R.pigeon = { x: PERCH.x, y: PERCH.y, frame: 'sit', flying: false }; };
const pigeonTick = dt => { const pg = R.pigeon; if (!pg || !pg.flying) return; pg.x -= 26 * dt; pg.y -= 22 * dt; pg.frame = Math.floor(R.clock * 11) % 2 ? 'up' : 'down'; if (pg.y < -10 || pg.x < -12) R.pigeon = null; };
const insetOff = () => { if (R.inset) R.inset.classList.remove('on'); };
const swingIndex = deg => clamp(Math.round(deg / 13) + 2, 0, 4);

/* ---------- the lodging: an attic of its own (js/hand_opening.js), with the hero standing in it ---------- */
function roomShot() {
  const art = A().openingRoom && A().openingRoom(), at = art ? art.at : { w: 760, h: 430, hero: { x: 336, y: 352 }, env: { from: [150, 291], to: [163, 319], floor: 302 }, knock: [147, 172] };
  const shot = addShot('op-room'), world = el('div', 'op-world'), room = art ? art.canvas : canvasEl(at.w, at.h);
  room.className = 'op-scene'; room.setAttribute('aria-hidden', 'true');
  const fig = el('span', 'fig-stage op-hero'), hero = el('img', 'fig-img'); hero.alt = ''; hero.draggable = false; hero.src = (DQ.heroFineUrl && DQ.heroFineUrl(S().look, 'front')) || (DQ.heroFigureUrl ? DQ.heroFigureUrl(S().look) : ''); fig.appendChild(hero);
  const env = canvasEl(18, 12, 'op-env'), ea = A().openingEnvelope && A().openingEnvelope('small', false, 1); if (ea) env.getContext('2d').drawImage(ea, 0, 0);
  world.append(room, fig, env); shot.appendChild(world);
  const P = { shot, world, hero, env, at, k: 1, tx: 0, ty: 0, envAt: null };
  /* one art pixel of the room, of the hero and of the letter are the same size: the smallest whole scale that fills the
     window, looking at the middle of the room (the door, the hero, the stove and the foot of the bed) */
  P.layout = () => { const { w, h } = R.box, k = P.k = Math.max(1, Math.ceil(Math.max(w / at.w, h / at.h) - .02)), W = at.w * k, H = at.h * k;
    for (const e of [world, room]) size(e, W, H); size(env, 18 * k, 12 * k);
    for (const [p, v] of Object.entries({ left: at.hero.x * k + 'px', top: (at.hero.y - 96) * k + 'px', width: 72 * k + 'px', height: 96 * k + 'px' })) hero.style.setProperty(p, v, 'important');
    P.tx = Math.round(W <= w ? (w - W) / 2 : clamp(w / 2 - 380 * k, w - W, 0)); P.ty = Math.round(H <= h ? (h - H) / 2 : clamp(h / 2 - 226 * k, h - H, 0)); move(world, P.tx, P.ty); P.placeEnv(); };
  /* the letter comes out from under the door: what is still behind the sill is cut off */
  P.placeEnv = () => { const k = P.k, a = P.envAt, E = at.env; if (a == null) { env.style.opacity = '0'; return; } env.style.opacity = '1'; const t = smooth(a), x = Math.round(E.from[0] + (E.to[0] - E.from[0]) * t), y = Math.round(E.from[1] + (E.to[1] - E.from[1]) * t);
    env.style.clipPath = `inset(${clamp(E.floor - y, 0, 12) * k}px 0 0 0)`; move(env, x * k, y * k); };
  P.screen = (x, y) => [P.tx + x * P.k, P.ty + y * P.k];
  P.envScreen = () => P.screen(at.env.to[0] + 9, at.env.to[1]);
  P.update = () => {};
  P.remove = () => { R.shots.delete(P); dropShot(shot); };
  R.shots.add(P); P.layout(); return P;
}

/* ---------- the road home, side-on, in layers ---------- */
/* a layer of the walk on its own canvas: as many copies of its seamless strip as the window needs, and one more */
const strip = (cls, art, w, u) => { const n = Math.ceil(w / (art.width * u)) + 1, c = canvasEl(art.width * n, art.height, 'op-layer ' + cls), x = c.getContext('2d'); for (let i = 0; i < n; i++) x.drawImage(art, i * art.width, 0); size(c, c.width * u, c.height * u); c.top = art.top || 0; c.per = art.width * u; return c; };
/* the hero's own pixel on a window: the smallest whole scale at which the land fills it */
const landScale = (minW = 0) => Math.max(1, Math.ceil(Math.max(R.box.h / 640, minW ? R.box.w / minW : 0) - .02));
function roadShot() {
  const RD = A().OPENING_ROAD || { foot: 580, height: 640 }, season = DQ.season ? DQ.season() : 'autumn', L = A().openingRoad ? A().openingRoad(TOWN, season) : null;
  const shot = addShot('op-road'), SPEED = { sky: .03, far: .14, mid: .5, near: 1 };
  const tint = el('div', 'op-roadtint'), fx = canvasEl(1, 1, 'op-fx'), shadow = el('i', 'op-shadow'), hero = el('img', 'op-walker'), sign = el('div', 'op-sign'), sc = canvasEl(108, 138, 'op-signcv'), name = el('b', 'op-signname', 'Withy Green');
  hero.alt = ''; hero.draggable = false; const sp = A().openingSignpost && A().openingSignpost(3); if (sp) sc.getContext('2d').drawImage(sp, 0, 0); sign.append(name, sc);
  const hint = el('small', 'op-hint', 'Hold Space or the mouse button to walk faster');
  shot.append(sign, tint, shadow, hero, fx, hint); /* the light of the hour falls on the scenery and the signpost, not on the hero */
  const frames = [0, 1, 2, 3].map(i => (DQ.heroWalkUrl ? DQ.heroWalkUrl(S().look, i) : DQ.heroFigureUrl ? DQ.heroFigureUrl(S().look) : ''));
  frames.forEach(u => { const im = new Image(); im.src = u; });
  /* distances are in steps of three art pixels (k page px); u is one art pixel, the hero's and the land's alike */
  const Rd = { shot, layers: {}, tint, fx, fxx: fx.getContext('2d'), hero, shadow, sign, name, hint, frames, u: 1, k: 3, ty: 0, dist: 0, frame: -1, end: R.opts.arrival ? 144 : 420, signX: 0, hx: 0, season, leaves: [], tintKey: '' };
  for (let i = 0; i < 26; i++) Rd.leaves.push({ x: Math.random(), y: Math.random(), s: 24 + Math.random() * 30, p: Math.random() * 6.28 });
  Rd.layout = () => { const { w, h } = R.box, u = Rd.u = landScale(), k = Rd.k = 3 * u; Rd.ty = h - RD.height * u;
    for (const c of Object.values(Rd.layers)) c.remove(); Rd.layers = {};
    if (L) for (const n of ['sky', 'far', 'mid', 'near']) { const c = Rd.layers[n] = strip('op-' + n, L[n], w, u); c.style.top = Rd.ty + c.top * u + 'px'; shot.insertBefore(c, sign); }
    size(tint, w, h); fx.width = Math.ceil(w / u); fx.height = Math.ceil(h / u); size(fx, fx.width * u, fx.height * u);
    size(hero, 72 * u, 96 * u); const hx = Math.round(w * .42), foot = Rd.ty + RD.foot * u; hero.style.left = hx - 36 * u + 'px'; hero.style.top = foot - 96 * u + 'px';
    size(shadow, 48 * u, 9 * u); shadow.style.left = hx - 24 * u + 'px'; shadow.style.top = foot - 6 * u + 'px';
    size(sc, 108 * u, 138 * u); sign.style.top = foot - 165 * u + 'px';
    Rd.hx = hx / k; if (!Rd.signX) Rd.signX = Rd.hx + (R.opts.arrival ? 114 : 300); Rd.place(); };
  Rd.place = () => { const k = Rd.k;
    for (const [n, c] of Object.entries(Rd.layers)) c.style.transform = `translate3d(${-Math.round((Rd.dist * SPEED[n] * k) % c.per)}px,0,0)`;
    move(sign, (Rd.signX - Rd.dist - 18) * k, 0);
    const f = Math.floor(Rd.dist / 7) % 4; if (f !== Rd.frame) { if (!R.still && (f === 0 || f === 2) && Rd.frame >= 0) DQ.sfx && DQ.sfx('step'); Rd.frame = f; hero.src = Rd.frames[f]; }
    const hr = 9 + 8 * clamp(Rd.dist / Rd.end, 0, 1), tc = DQ.townTint ? DQ.townTint(hr) : [255, 255, 255], key = tc.join(','); if (key !== Rd.tintKey) { Rd.tintKey = key; tint.style.backgroundColor = `rgb(${key})`; } };
  /* what comes down in the season: a leaf folded along its middle, a flake or a petal, in the land's own pixels */
  Rd.update = dt => { const sp = 28 * (R.holding || R.hurried ? 3 : 1); Rd.dist += sp * dt; Rd.place();
    const x = Rd.fxx, s = Rd.season, W = fx.width, H = fx.height; x.clearRect(0, 0, W, H); if (s === 'summer') return;
    const col = s === 'autumn' ? [['#c9792f', '#8a4a26'], ['#a8483a', '#6d2c2a'], ['#d9ab48', '#94702c']] : s === 'winter' ? [['#ffffff', '#dfe7ea']] : [['#f0ccd2', '#cf9fae'], ['#fbf4ea', '#d8cbb8']];
    Rd.leaves.forEach((l, i) => { l.y += l.s * dt * (s === 'winter' ? .8 : 1) / H; l.x += (Math.sin(R.clock * 1.2 + l.p) * 24 - sp * 1.8) * dt / W; if (l.y > 1) { l.y = -.02; l.x = Math.random(); } if (l.x < -.02) l.x += 1.04;
      const [a, b] = col[i % col.length], X = Math.round(l.x * W), Y = Math.round(l.y * H), t = Math.floor(R.clock * 3 + l.p) % 2; x.fillStyle = a;
      if (s === 'autumn') { x.fillRect(X, Y, 5, 2); x.fillRect(X + 1, Y - 1, 3, 1); x.fillStyle = b; x.fillRect(X + (t ? 1 : 0), Y + 1, 4, 1); x.fillRect(X + (t ? 5 : -1), Y + 1, 1, 1); } else if (s === 'winter') { x.fillRect(X, Y, 2, 2); if (i % 3) x.fillRect(X - 1, Y, 1, 1); } else { x.fillRect(X, Y, 3, 2); x.fillStyle = b; x.fillRect(X + (t ? 1 : 0), Y + 1, 2, 1); } }); };
  Rd.remove = () => { R.shots.delete(Rd); dropShot(shot); };
  R.shots.add(Rd); Rd.layout(); return Rd;
}

/* ---------- the green at the end of it: the hero and Peg either side of the broken well, side-on, while they talk ---------- */
function wellShot() {
  const season = DQ.season ? DQ.season() : 'autumn', well = A().openingWell && A().openingWell(season), L = A().openingRoad && A().openingRoad(TOWN, season), pegs = A().openingPeg ? { mug: A().openingPeg('mug'), wave: A().openingPeg('wave') } : {}; if (!well || !L || !pegs.mug) return null;
  const shot = addShot('op-well'), tint = el('div', 'op-roadtint'), hero = el('img', 'op-walker'), peg = canvasEl(72, 96, 'op-walker op-peg'), land = el('div', 'op-layers'); hero.alt = ''; hero.draggable = false;
  hero.src = (DQ.heroFineUrl && DQ.heroFineUrl(S().look, 'side')) || (DQ.heroWalkUrl ? DQ.heroWalkUrl(S().look, 0) : ''); well.className = 'op-layer op-green'; well.setAttribute('aria-hidden', 'true');
  const W = { shot, pose: '', t: 0 }, shadows = [0, 0].map(() => el('i', 'op-shadow')); shot.append(land, tint, ...shadows, hero, peg);
  W.set = pose => { if (pose === W.pose) return; W.pose = pose; const x = peg.getContext('2d'); x.clearRect(0, 0, 72, 96); x.drawImage(pegs[pose] || pegs.mug, 0, 0); };
  /* the two of them stand clear of the conversation, which has the bottom of the window */
  W.layout = () => { const { w, h } = R.box, u = landScale(1600), foot = Math.round(Math.max(150 * u, h - 462)), ty = foot - 580 * u, mid = Math.round(w / 2); land.textContent = '';
    for (const [n, off] of [['sky', 30], ['far', 420], ['mid', 620]]) { const c = strip('op-' + n, L[n], w + off * u, u); c.style.top = ty + c.top * u + 'px'; c.style.left = -off * u + 'px'; land.appendChild(c); }
    size(well, 1600 * u, 920 * u); well.style.left = mid - 800 * u + 'px'; well.style.top = ty + 'px'; land.appendChild(well); size(tint, w, h); const tc = DQ.townTint ? DQ.townTint(17) : [255, 255, 255]; tint.style.backgroundColor = `rgb(${tc.join(',')})`;
    [[hero, -128, 0], [peg, 116, 1]].forEach(([e, x, i]) => { size(e, 72 * u, 96 * u); e.style.left = mid + x * u + 'px'; e.style.top = foot - 96 * u + 'px'; size(shadows[i], 46 * u, 8 * u); shadows[i].style.left = mid + (x + 13) * u + 'px'; shadows[i].style.top = foot - 5 * u + 'px'; }); };
  W.update = dt => { W.t += dt; W.set(!R.still && W.t > .25 && W.t < 1.9 ? 'wave' : 'mug'); };
  W.remove = () => { R.shots.delete(W); dropShot(shot); };
  R.shots.add(W); W.set('mug'); W.layout(); return W;
}

/* ---------- the beats ----------
   The wide shot (the whole town at the smallest whole scale that covers the screen) establishes each place; the close
   shot (twice that) frames the belfry, the square and the well, so the townsfolk, the hooded thief and Peg read as
   people. Every change of framing is a cut through a quick dip, never a zoom. */
const BELL_SPOT = () => { const s = site0(); return [s.X + 16, s.Y + 26]; };
/* a few townsfolk about the belfry when the bell goes, on the two streets either side of it */
const NEAR_BELL = [[506, 162], [546, 163], [626, 162], [528, 244], [612, 245]];
const BEATS = [
  { id: 'noon', len: 12.5, enter() { R.hour = 12; R.weather = 'clear'; DQ.musicMode && DQ.musicMode('game'); DQ.musicDim && DQ.musicDim(1); perch();
      R.town = townShot({ scene: pastScene, share: 1, belfry: 'bell', cast: castOf(9), focus: [400, 214], view: 'wide' }); },
    cues: [[.6, () => say(WORDS.bells), 1],
      [3, () => { const T = R.town; if (T) T.view('close', BELL_SPOT(), null, () => T.people().slice(0, NEAR_BELL.length).forEach((w, i) => { [w.x, w.y] = NEAR_BELL[i]; w.goal = null; w.rest = 0; w.dir = i % 2 ? -1 : 1; if (R.still) w.face = w.x < BELL_SPOT()[0] ? 1 : -1; })); }],
      [3.4, () => { R.ringAt = R.bt; inset('bell', 4); if (DQ.storyBell) DQ.storyBell('church', 3); if (R.town) { turnToBell(R.town); R.town.ring(); if (R.still) R.town.repaint(); } }, 1],
      [4.2, () => say(WORDS.noon), 1], [5.8, () => R.town && R.town.ring()], [8.2, () => R.town && R.town.ring()],
      [9.4, () => { const T = R.town; if (!T) return; const [bx] = BELL_SPOT(), w = T.people().filter(p => !p.hidden && Math.abs(p.x - bx) < 70).sort((a, b) => Math.abs(a.x - bx) - Math.abs(b.x - bx))[0]; if (w) bubble(WORDS.noonSay, () => T.screen(w.x + 2.5, w.y - 15), 2.8); }]],
    update(dt) { if (R.ringAt == null) return; const e = R.bt - R.ringAt, amp = 26 * clamp(1 - (e - 4.8) / 2.6, 0, 1), deg = amp * Math.cos(Math.PI * e / 2.4);
      if (R.pigeon && !R.pigeon.flying && e > .3) R.pigeon.flying = true; /* the first stroke sends the pigeon off */
      pigeonTick(dt); inset('bell', swingIndex(deg)); if (R.town) R.town.nudge = Math.round(deg / 18); } },
  { id: 'night', len: 14, enter() { DQ.musicMode && DQ.musicMode('title'); DQ.musicDim && DQ.musicDim(.6); insetOff(); R.ringAt = null; R.pigeon = null; if (R.town) { R.town.nudge = 0; R.town.view('wide', [400, 214]); } if (R.still) { R.hour = 22; R.town && R.town.repaint(); } },
    cues: [[.4, () => say(WORDS.work), 1], [.6, () => { if (R.town) { for (const w of R.town.people()) leave(w, null, 24); R.town.drawProps(true); if (R.still) R.town.repaint(); } }],
      [4.4, () => { say(WORDS.missing); const T = R.town; if (!T) return; T.view('close', BELL_SPOT()); if (!T.walk) return; const s = site0(); R.thief = { x: 650, y: 244, dir: -1, pace: 36, walked: 0, rest: 0, script: true, thief: true, goal: s.X + 12, hold: 1e9, face: 0,
        /* a hooded, cloaked shape in plum and soot, dark but with a lit edge, and two yellow eyes in the hood */
        look: { skin: '#5a4a62', hair: '#1c1624', hs: 'short', cloth: '#4a3a5e', hat: ['hood', '#3a2e4c'], glow: '#ffe060' } }; T.walk.L.walkers.push(R.thief); }, 1],
      [6.8, () => { const T = R.town; if (!T) return; T.belfry = 'rope'; T.drawProps(true); if (R.still) T.repaint(); const th = R.thief; if (th) { th.x = th.goal != null ? th.goal : th.x; th.goal = null; th.carry = 'bell'; th.rest = 0; th.leave = true; th.dir = 1; th.pace = 26; } }],
      [8.8, () => { R.dawnAt = R.bt; }], [10.4, () => { perch(); inset('rope', 2, 'dawn'); say(WORDS.rope); if (R.still) { R.hour = 6.5; R.town && R.town.repaint(); } }, 1]],
    update() { R.hour = R.dawnAt != null ? 22 + 8.5 * smooth((R.bt - R.dawnAt) / 2.2) : 12 + 10 * smooth(R.bt / 4);
      if (R.inset && R.inset.classList.contains('on')) inset('rope', clamp(Math.round(2 + 2 * Math.sin(R.clock * 2.1)), 0, 4), 'dawn'); } },
  { id: 'empty', len: 11.5, enter() { DQ.musicDim && DQ.musicDim(.45); R.dawnAt = null; R.hour = R.still ? 9 : 6.5; if (R.town) R.town.view('wide', [400, 214]); if (R.still && R.town) R.town.repaint();
      if (R.town && R.town.walk) { const cast = castOf(6, TOWN + ':after'); R.town.walk.L.walkers = cast; } },
    cues: [[.4, () => { insetOff(); say(WORDS.traders); }, 1], [1.4, () => leave(R.town && R.town.people()[0], 'bundle')],
      [2.8, () => { const T = R.town; if (!T) return; const w = T.people()[1]; if (!w) return; leave(w, 'pan', 12); T.want = { x: w.x, y: w.y - 20 }; bubble(WORDS.pans, () => T.screen(w.x + 2.5, w.y - 16), 3.4); }],
      [5, () => leave(R.town && R.town.people()[2], 'bundle')], [5.9, () => { if (R.town) R.town.swap(ruinScene, () => { if (R.still) { R.hour = 15; R.town.repaint(); } }); }],
      [6.8, () => say(WORDS.left), 1], [7.6, () => leave(R.town && R.town.people()[3], 'pan')], [8.8, () => leave(R.town && R.town.people()[4], 'bundle')]],
    update() { R.hour = 6.5 + R.bt / 3.4 * 24; R.weather = R.bt > 3.4 && R.bt < 6.6 ? 'rain' : 'clear'; } },
  { id: 'lodging', len: 9.5, enter() { DQ.musicDim && DQ.musicDim(.75); R.weather = 'clear'; if (R.town) { R.town.remove(); R.town = null; } insetOff(); say(null); R.room = roomShot(); },
    cues: [[.5, () => say(WORDS.far, 'top'), 1], [1.6, () => { const P = DQ.personality; if (P && !R.still) { const now = performance.now(); P.force = 'yawn'; P.idleSince = Math.min(P.idleSince, now - P.IDLE_MS - 1); P.nextFidget = 0; P.tick && P.tick(); } }],
      [3.6, () => { DQ.storyKnock && DQ.storyKnock(); const P = R.room; bubble(WORDS.knock, () => P.screen(...P.at.knock), 2); }, 1],
      [4.6, () => { R.envFrom = R.bt; if (R.still && R.room) { R.room.envAt = 1; R.room.placeEnv(); } }],
      [6.2, () => { R.room.envAt = 1; R.room.placeEnv(); openPrompt(); }, 1]],
    update(dt) { if (R.room) { R.room.update(dt); if (R.envFrom != null && R.room.envAt !== 1) { R.room.envAt = clamp((R.bt - R.envFrom) / 1.3, 0, 1); R.room.placeEnv(); } } },
    leave() { R.envFrom = null; if (R.prompt) { R.prompt.remove(); R.prompt = null; } } },
  { id: 'letter', get len() { return R && R.opts.prelude ? null : 16; }, enter() { say(null); if (R.room) { R.room.envAt = null; R.room.placeEnv(); } openLetter(); },
    cues: [[.8, () => crackSeal()], [1.3, () => { if (R.paper) R.paper.classList.add('on'); DQ.sfx && DQ.sfx('page'); }], ...LETTER('').map((_, i) => [1.9 + i * 1.15, () => showLine(i), i === 0]), [1.9 + LETTER('').length * 1.15, () => replyBar()]],
    hurry() { const hidden = R.paper && R.paper.querySelector('.op-l:not(.on)'); if (hidden) { R.bt = Math.max(R.bt, 1.9 + LETTER('').length * 1.15 + .01); return true; } if (!R.opts.prelude) R.next(); return true; },
    update(dt) { if (R.room) R.room.update(dt); },
    leave() { if (R.letterBox) { const b = R.letterBox; b.classList.add('off'); setTimeout(() => b.remove(), R.still ? 0 : 500); R.letterBox = R.paper = null; } if (R.room) { R.room.remove(); R.room = null; } } },
  { id: 'road', len: null, enter() { DQ.musicMode && DQ.musicMode('game'); DQ.musicDim && DQ.musicDim(.9); R.hurried = false; R.road = roadShot(); if (R.still) { R.road.dist = R.road.signX - R.road.hx - 34; R.road.dist = Math.max(0,R.road.dist); R.road.place(); } },
    cues: [[.8, () => say(WORDS.knight, 'top'), 1], [1.6, () => R.road && R.road.hint.classList.add('on')], [7.4, () => say(WORDS.enough, 'top'), 1], [12.5, () => R.road && R.road.hint.classList.remove('on')], [5, () => { if (R.still && R.opts.arrival) R.next(); }], [13, () => { if (R.still) R.next(); }]],
    hurry() { R.hurried = true; return true; },
    update(dt) { const Rd = R.road; if (!Rd) return; Rd.update(dt); if (Rd.dist >= Rd.end) R.next(); },
    leave() { if (R.road) { R.road.remove(); R.road = null; } R.holding = R.hurried = false; } },
  { id: 'home', len: null, enter() { DQ.musicDim && DQ.musicDim(1); R.hour = 18.3; R.weather = 'clear'; R.met = null; R.talked = false;
      const wren = folk('Elder Peg'), cast = castOf(3, TOWN + ':now');
      R.hero = { x: R.opts.arrival ? 232 : 150, y: 244, dir: 1, pace: 40, walked: 0, rest: 0, script: true, goal: 322, hold: 1e9, face: 1, look: heroChibi(), arrive: () => meet() };
      R.wren = { x: 346, y: 244, dir: -1, pace: 0, walked: 0, rest: 1e9, face: -1, script: true, look: (DQ.townGiverLook && DQ.townGiverLook(wren)) || { skin: '#e8b98e', hair: '#c8c4bc', hs: 'long', cloth: '#5a7a4a' } };
      if (R.still) R.hero.x = 322;
      /* the well and the two of them sit in the upper part of the screen, above the conversation panel */
      R.town = townShot({ scene: nowScene, belfry: 'rope', view: 'wide', anchorY: .36, cast: cast.concat([R.wren, R.hero]), focus: [320, 244] }); say(WORDS.home); if (R.still) setTimeout(() => meet(), 1200); },
    cues: [[1.4, () => { const T = R.town; if (T) T.view('close', [R.still ? 334 : clamp(R.hero.x + 60, 0, 640), 240]); }], [9, () => { if (R.met == null && R.hero) { R.hero.x = 322; R.hero.goal = null; R.hero.rest = 1e9; meet(); } }]],
    hurry() { if (R.met == null && R.hero) { R.hero.x = 322; R.hero.goal = null; R.hero.rest = 1e9; R.hero.face = 1; meet(); } return true; },
    update(dt) { if (R.well) return R.well.update(dt); const T = R.town; if (!T) return; if (R.hero && T.mode === 'close') T.want = { x: R.met != null ? 334 : clamp(R.hero.x + 60, 0, 640), y: 240 }; T.update(dt); /* the camera walks in with the hero, then settles on the two of them */
      if (R.wren && R.hero && R.met == null) R.wren.pose = R.hero.x > 240 && Math.floor(R.clock * 2.5) % 2 ? 'cheer' : null; },
    leave() { if (R.wren) R.wren.pose = null; if (R.well) { R.well.remove(); R.well = null; } } },
  { id: 'title', len: null, enter() { R.wait = true; say(null); const old = R.town; R.town = townShot({ scene: nowScene, belfry: 'rope', view: 'far', cast: old ? old.people() : [], focus: [320, 230] }); R.town.want = { x: 320, y: 150 }; if (old) old.remove(); showTitle(); },
    cues: [], hurry() { return true; }, update(dt) { if (R.town) R.town.update(dt * .35); } }
];
BEATS.forEach(b => { b.cues = b.cues || []; });

/* the lodging's letter: a button by the envelope, and the letter itself */
const openPrompt = () => { if (R.prompt || !R.room) return; const b = el('button', 'btn primary op-open'), [x, y] = R.room.envScreen();
  b.type = 'button'; b.dataset.op = 'open'; b.innerHTML = `${DQ.ico ? DQ.ico('quest') : ''}<span>Open Peg’s letter</span>`; R.el.appendChild(b);
  /* beside the letter on the boards */
  const k = R.room.k, bw = b.offsetWidth, bh = b.offsetHeight;
  b.style.translate = '0 0'; b.style.left = Math.round(Math.min(x + 9 * k + 12, R.box.w - bw - 10)) + 'px'; b.style.top = Math.round(y + 6 * k - bh / 2) + 'px';
  R.prompt = b; if (R.still) b.classList.add('on'); else requestAnimationFrame(() => b.classList.add('on')); };
/* Peg's letter, as a letter (owner, 6 Dec 2026: "It should be more like a letter"): one folded sheet, the broken wax
   seal at its top fold, the dateline, the lines in her voice, her name signed by hand and the P.S. under it; no portrait
   or card header. The same sheet carries the hero's reply (js/boot.js). */
const letterHtml = (name = '') => {
  const w = folk('Elder Peg'), who = `${esc(w ? w.role : 'Village elder')}, Withy Green`;
  return `<div class="lw-seal" aria-hidden="true"><canvas data-seal="l"></canvas><canvas data-seal="r"></canvas></div>`
    + LETTER(name).map(([cls, t], i) => cls === 'sign'
      ? `<p class="op-l letter-sign" data-i="${i}"><span class="lw-hand">${esc(t)}</span><small class="lw-who">${who}</small></p>`
      : `<p class="op-l ${cls ? 'letter-' + cls : ''}" data-i="${i}">${esc(t)}</p>`).join('');
};
/* the broken seal, drawn by the opening's own painter at a whole-number scale (3 page px a pixel) */
DQ.paintLetterSeal = (root, kB = 3) => { if (!root) return; const K = fk(kB);
  root.querySelectorAll('canvas[data-seal]').forEach(c => { const side = c.dataset.seal, a = A().openingSealHalf && A().openingSealHalf(side, K); if (!a) return; fit(c, 7, 12, K).drawImage(a, 0, 0); size(c, 7 * kB, 12 * kB); }); };
DQ.wrenLetterHtml = letterHtml;
const openLetter = () => { const name = (S().name || '').trim(), /* before the hero has a name she writes "Hello, pet." */ box = el('div', 'op-letterbox'), kB = R.box.h < 820 ? 3 : 6; /* the drawing is three art pixels to one of these */
  const K = fk(kB), env = canvasEl(48, 46, 'op-bigenv'), draw = open => { const x = fit(env, 48, 46, K); x.clearRect(0, 0, env.width, env.height); const a = A().openingEnvelope && A().openingEnvelope('big', open, K); if (a) x.drawImage(a, 0, open ? 0 : 14 * K); };
  draw(false); size(env, 48 * kB, 46 * kB); R.drawEnv = draw;
  const halves = ['l', 'r'].map(s => { const c = canvasEl(7, 12, 'op-seal op-seal-' + s), a = A().openingSealHalf && A().openingSealHalf(s, K); if (a) fit(c, 7, 12, K).drawImage(a, 0, 0); size(c, 7 * kB, 12 * kB); c.style.left = `calc(50% + ${(s === 'l' ? 17 : 24) * kB - 24 * kB}px)`; c.style.top = `calc(50% + ${(14 + 9) * kB - 23 * kB}px)`; return c; });
  const paper = el('div', 'letter-paper op-letter', letterHtml(name));
  paper.setAttribute('role', 'article'); paper.setAttribute('aria-label', 'Peg’s letter');
  box.append(env, ...halves, paper); R.el.appendChild(box); R.letterBox = box; R.paper = paper; R.envCv = env; DQ.paintLetterSeal(paper, 3);
  if (R.still) { box.classList.add('cracked', 'on'); draw(true); paper.classList.add('on'); paper.querySelectorAll('.op-l').forEach(p => p.classList.add('on')); replyBar(); }
  else requestAnimationFrame(() => box.classList.add('on')); };
/* a new hero's opening stops on the letter: write back (character creation, js/boot.js) or go back to the title */
const replyBar = () => { if (!R || !R.opts.prelude || !R.letterBox || R.letterBox.querySelector('.lw-actions')) return;
  const bar = el('div', 'lw-actions', `<button type="button" class="btn" id="letter-back" data-op="back">Back to title</button><button type="button" class="btn primary" id="letter-reply" data-op="reply">${DQ.ico ? DQ.ico('quest') : ''}<span>Write back</span></button>`);
  R.letterBox.appendChild(bar); requestAnimationFrame(() => bar.classList.add('on')); setTimeout(() => { const b = bar.querySelector('#letter-reply'); if (b && R && !R.ended) b.focus({ preventScroll: true }); }, R.still ? 0 : 300); };
const toLetter = () => { if (!R || R.ended) return; if (!R.beat || R.beat.id !== 'letter') DQ.introJump('letter', 1.9 + LETTER('').length * 1.15 + .01);
  if (R.paper) { R.paper.classList.add('on'); R.paper.querySelectorAll('.op-l').forEach(p => p.classList.add('on')); } if (R.letterBox) R.letterBox.classList.add('cracked', 'on'); R.drawEnv && R.drawEnv(true); replyBar(); };
const crackSeal = () => { if (!R.letterBox || R.still) return; DQ.sfx && DQ.sfx('seal'); R.letterBox.classList.add('cracked'); setTimeout(() => R.drawEnv && R.drawEnv(true), 140); };
const showLine = i => { const p = R.paper && R.paper.querySelector(`.op-l[data-i="${i}"]`); if (p) p.classList.add('on'); };

/* home: they meet at the well, and talk */
/* ...and the picture cuts to the green, side-on, with the two of them at the hero's own size */
const meet = () => { if (!R || R.met != null || !R.beat || R.beat.id !== 'home') return; R.met = R.clock; say(null); R.well = wellShot(); if (R.hero) { R.hero.face = 1; R.hero.rest = 1e9; } if (R.wren) { R.wren.pose = null; R.wren.face = -1; } };
const talk = () => { if (R.talked) return; R.talked = true; R.wait = true; say(null);
  const ok = DQ.openStory && DQ.openStory('opening_home', { cls: R.opts.arrival ? 'op-talk op-arrival' : 'op-talk', onDone: () => { if (R && !R.ended && R.beat && R.beat.id === 'home') R.next(); } });
  if (!ok) { R.wait = false; R.next(); } };

/* the title moment */
const showTitle = () => { const t = el('div', 'op-title', `<div class="op-titlecard"><div class="logo">${DQ.ico ? DQ.ico('candle') : ''}<h1>Idlewick</h1></div><p class="op-tag">Mend the towns, find the missing bells, put the kettle on.</p>
  <div class="op-goal"><p>${esc(WORDS.goal)}</p><p>${esc(WORDS.word)}</p></div><button class="tbtn primary" type="button" data-op="begin" data-ui-act="commit"><span>Begin</span></button></div>`);
  const ic = t.querySelector('.logo .ic'), icn = 64; if (ic) for (const p of ['width', 'height']) ic.style.setProperty(p, icn + 'px', 'important'); /* the candle at a whole multiple of its 16 px drawing */
  R.el.appendChild(t); R.titleEl = t; R.said.push(WORDS.goal, WORDS.word); if (R.still) t.classList.add('on'); else requestAnimationFrame(() => t.classList.add('on'));
  setTimeout(() => { const b = t.querySelector('[data-op="begin"]'); if (b && R && !R.ended) b.focus({ preventScroll: true }); }, R.still ? 0 : 900); };

/* ---------- playing it ---------- */
const measure = () => { if (!R) return; R.box = { w: R.el.clientWidth || 1280, h: R.el.clientHeight || 720 }; };
DQ.playIntro = (opts = {}) => {
  const beats = opts.arrival ? BEATS.filter(b => b.id === 'road' || b.id === 'home') : opts.prelude ? BEATS.slice(0, BEATS.findIndex(b => b.id === 'letter') + 1) : BEATS;
  if (document.getElementById('intro')) return;
  const box = el('div'); box.id = 'intro'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'The story so far');
  box.innerHTML = `<div class="op-stage"></div><div class="op-say empty" aria-live="polite"></div><button class="btn sm op-skip" type="button" data-op="skip" hidden>${opts.prelude ? 'Skip to the letter' : 'Skip'}</button>`;
  document.body.appendChild(box);
  /* what is behind the story can't be reached while it plays: Tab used to land on New game and Load a save (26 Dec 2026) */
  const behind = [...document.body.children].filter(e => e !== box && !e.inert && (e.id === 'title' || e.id === 'app')); behind.forEach(e => { e.inert = true; });
  /* the game under the opening is not painted while it plays (its Home scene would otherwise be drawn, unseen, every frame) */
  setTimeout(() => { if (document.getElementById('intro') === box && !box.classList.contains('out')) root.classList.add('op-playing'); }, 950);
  R = { el: box, stage: box.querySelector('.op-stage'), sayEl: box.querySelector('.op-say'), skip: box.querySelector('.op-skip'), still: calm(), bi: -1, bt: 0, clock: 0, wait: false, beat: null, fired: new Set(), shots: new Set(), bubbles: [], said: [], reached: [], hour: 12, weather: 'clear', touched: false, holding: false, hurried: false, ended: false, opts };
  if (R.still) box.classList.add('op-still');
  /* once any hero has seen the whole opening on this machine, Skip shows from the first frame (owner, 19 Dec 2026) */
  if (DQ.introSeenHere()) { R.skip.hidden = false; R.skip.classList.add('on'); }
  measure();
  /* the beats in order; a beat with no length waits for its own end (the road's last step, the conversation, Begin) */
  R.next = () => { if (R.ended) return; const prev = R.beat; if (prev && prev.leave) prev.leave(); R.bi++; R.bt = 0; R.wait = false; R.fired = new Set(); const b = beats[R.bi]; R.beat = b || null; if (!b) return finish(); R.reached.push(b.id); b.enter(); };
  const step = dt => { if (!R || R.ended) return false; R.clock += dt; const b = R.beat; if (!b) return;
    if (!R.wait) R.bt += dt;
    for (let i = 0; i < b.cues.length; i++) { if (R.fired.has(i) || R.bt < b.cues[i][0]) continue; R.fired.add(i); try { b.cues[i][1](); } catch (e) { console.error('opening', e); } if (R.beat !== b || R.ended) return; }
    if (!R.still) { try { if (b.update) b.update(dt); else for (const s of R.shots) if (s.update) s.update(dt); if (b.id !== 'home' && b.id !== 'title' && R.town && b.update) R.town.update(dt); } catch (e) { console.error('opening', e); } }
    bubblesTick();
    if (b.id === 'home' && R.met != null && !R.talked && R.clock - R.met > .7) talk(); /* still or moving: they talk once they have met */
    if (R.beat === b && !R.wait && b.len != null && R.bt >= b.len) R.next(); };
  R.frameFn = dt => step(dt);
  /* a click, Space or Enter hurries the beat: on to its next line, or to the next beat */
  R.hurry = () => { const b = R.beat; if (!b || R.ended) return; if (b.hurry && b.hurry()) return;
    const ahead = b.cues.map((c, i) => [c[0], i, c[2]]).filter(([t, i, mark]) => mark && !R.fired.has(i) && t > R.bt).sort((a, z) => a[0] - z[0])[0];
    if (ahead && (b.len == null || ahead[0] < b.len)) R.bt = ahead[0]; else if (!R.wait) R.next(); };
  const touch = () => { if (R.touched) return; R.touched = true; R.skip.hidden = false; requestAnimationFrame(() => R.skip.classList.add('on')); if (DQ.audioInit) DQ.audioInit(); };
  const finish = result => { if (!R || R.ended) return; const r = R; r.ended = true;
    if (DQ.storyActive && DQ.storyActive() && DQ.storyActive().id === 'opening_home') DQ.closeModal();
    behind.forEach(e => { e.inert = false; });
    if (!opts.prelude) { S().seen = S().seen || {}; S().seen.intro = 1; if (DQ.save) DQ.save(); try { localStorage.setItem('idlewick.introSeenHere', '1'); } catch (e) {} } /* a new hero's prelude saves nothing: there is no hero yet */
    DQ.musicMode && DQ.musicMode('game'); DQ.musicDim && DQ.musicDim(1);
    document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKeyUp, true); removeEventListener('resize', onResize);
    for (const s of [...r.shots]) s.remove && s.remove(); r.bubbles.forEach(B => B.b.remove());
    root.classList.remove('op-playing'); box.classList.add('out'); setTimeout(() => { box.remove(); if (R === r) { R = null; for (const k of Object.keys(scenes)) delete scenes[k]; } if (opts.onDone) opts.onDone(result); }, r.still ? 0 : 700); };
  R.finish = finish;
  box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; touch(); if (R.beat && R.beat.id === 'road') { R.holding = true; R.pressAt = performance.now(); } });
  const lift = () => { if (!R) return; if (R.holding && R.beat && R.beat.id === 'road' && performance.now() - (R.pressAt || 0) < 260) R.hurried = true; R.holding = false; };
  box.addEventListener('pointerup', lift); box.addEventListener('pointercancel', () => { if (R) R.holding = false; });
  box.addEventListener('click', e => { const b = e.target.closest('[data-op]');
    if (b && b.dataset.op === 'skip') return opts.prelude ? toLetter() : finish();
    if (b && (b.dataset.op === 'reply' || b.dataset.op === 'back')) { DQ.sfx && DQ.sfx('click'); return finish(b.dataset.op); }
    if (b && b.dataset.op === 'begin') { DQ.sfx && DQ.sfx('click'); return finish(); }
    if (b && b.dataset.op === 'open') { touch(); if (R.beat && R.beat.id === 'lodging') R.next(); return; }
    touch(); if (R.beat && R.beat.id !== 'road' && R.beat.id !== 'title') R.hurry(); });
  const onKey = e => { if (!R || R.ended || !document.getElementById('intro')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return opts.prelude ? (R.beat && R.beat.id === 'letter' && R.letterBox && R.letterBox.querySelector('.lw-actions') ? finish('back') : toLetter()) : finish(); }
    if (DQ.storyActive && DQ.storyActive()) return; /* the conversation screen owns its keys */
    if (e.key === 'Tab') { e.preventDefault(); touch(); const L = [...box.querySelectorAll('button')].filter(x => !x.hidden && !x.disabled && x.getClientRects().length), i = L.indexOf(document.activeElement); if (L.length) L[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + L.length) % L.length].focus({ preventScroll: true }); return; }
    const go = e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight'; if (!go) return;
    if (e.target && e.target.closest && e.target.closest('#intro button')) { touch(); return; } /* a focused button presses itself */
    e.preventDefault(); e.stopPropagation(); touch();
    if (R.beat && R.beat.id === 'title') return finish();
    if (R.beat && R.beat.id === 'road') { if (!e.repeat) R.pressAt = performance.now(); R.holding = true; return; }
    if (!e.repeat) R.hurry(); };
  const onKeyUp = e => { if (!R || !(e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight')) return; lift(); };
  const onResize = () => { measure(); for (const s of R.shots) s.layout && s.layout(); if (R.inset && R.inset.classList.contains('on')) { const key = R.inset.dataset.key; delete R.inset.dataset.key; const m = /^(bell|rope)(\d)(\w+)$/.exec(key || ''); if (m) inset(m[1], +m[2], m[3]); } };
  document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKeyUp, true); addEventListener('resize', onResize);
  /* draw the pictures it needs ahead of time, a few at once, so no beat waits on a painter */
  { const box = R.box, base = Math.max(1, Math.ceil(Math.max(box.w / 640, box.h / 360) - .02)), wide = fk(base), close = fk(Math.min(8, base * 2)), far = fk(Math.max(1, base - 1));
    const jobs = opts.arrival ? [() => A().openingWell && A().openingWell(DQ.season ? DQ.season() : 'autumn'), () => nowScene(wide), () => nowScene(close), () => nowScene(far)] : [() => pastScene(close), () => ruinScene(wide), ...['sky', 'far', 'mid', 'near'].map(() => () => A().openingRoadStep && A().openingRoadStep(DQ.season ? DQ.season() : 'autumn')), () => A().openingRoom && A().openingRoom(), () => A().openingWell && A().openingWell(DQ.season ? DQ.season() : 'autumn'), () => nowScene(wide), () => nowScene(close), () => nowScene(far)];
    const run = () => { const job = jobs.shift(); if (!job || !R) return; try { job(); } catch (e) { console.error('opening', e); } setTimeout(run, 30); }; setTimeout(run, 0); } /* one at a time, so the beats keep moving */
  R.next(); DQ.frame.add(R.frameFn);
};
/* for tests and the screenshots: where the opening is, what it has said, and a way to jump ahead */
DQ.introState = () => R ? { beat: R.beat && R.beat.id, reached: R.reached.slice(), bt: Math.round(R.bt * 100) / 100, wait: R.wait, still: R.still, touched: R.touched, skip: !R.skip.hidden, said: R.said.slice(), hour: R.hour, weather: R.weather, dist: R.road ? Math.round(R.road.dist) : null, talk: !!(DQ.storyActive && DQ.storyActive()) } : null;
DQ.introJump = (id, at = 0) => { if (!R) return false; let n = 0; while (R && !R.ended && R.beat && R.beat.id !== id && n++ < 12) R.next(); if (R && R.beat && R.beat.id === id) { R.bt = at; return true; } return false; };

/* a new hero sees it once; automated browsers skip it unless a test asks (localStorage idlewick.intro = 1) */
DQ.introWanted = ({ letter = false } = {}) => {
  if (!letter && DQ.introSeen()) return false;
  if (S().settings?.storyScenes === false) return letter;
  let forced = false; try { forced = localStorage.getItem('idlewick.intro') === '1'; } catch (e) {}
  return forced || !navigator.webdriver;
};

/* replay from the Journal */
if (UI && UI.V && UI.V.journal) {
  const j0 = UI.V.journal;
  /* the replay sits with the journal's own buttons (owner, 12 Dec 2026: it floated on its own row over the backdrop) */
  UI.V.journal = (...a) => { const h = j0(...a), b = `<button class="btn sm" data-do="introreplay">${DQ.ico('candle')} Watch the opening again</button>`, at = '<button class="btn sm" data-do="copystory">';
    return h.includes(at) ? h.replace(at, b + at) : `<div class="in-replay">${b}</div>` + h; };
  UI.DO.introreplay = () => DQ.playIntro();
}
})();
