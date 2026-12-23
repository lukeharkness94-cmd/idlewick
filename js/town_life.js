/* Idlewick: living towns (owner, 27 Nov 2026: "moving town scenes, animated animals and characters, smoother and higher
   FPS animations ... cosy, logical and like a warm dashboard we can feel at home in").
   The town scene (js/towns.js) is one still picture; while it paints, it records where its lit windows, chimneys,
   lanterns, homes, ponds and landmark are (A.sceneMeta[town]). This file lays three things over the Village
   scenes, at the scene's own pixels so they scale with the picture exactly (whole scene pixels, never smoothed):
   - under the light: smoke rising from lived-in chimneys, the weather (rain, snow, sea mist, drifting cloud), animals
     (chickens pecking, sheep in their pens, a cat by a door, gulls over Saltmere, ducks on Mucklefen's ponds, birds
     crossing the sky), glints on the water;
   - the light: a tint for the time of day from the player's own clock (dawn, day, dusk, night), multiplied over the
     scene and the townsfolk walking in it (js/town_walkers.js);
   - over the light: windows and lanterns that glow at dusk and night, stars, fireflies, Smeltham's embers and the
     Hollow's motes.
   Since 28 Nov 2026 the towns are seen from above and painted at dusk (js/town_scene.js), so the night tint is
   gentler, there is no sky for stars (the Hollow keeps its motes), and the scene's own record says where the yards,
   pens, sea, water and lava are and how big each window is.
   Positions come from elapsed browser time at the screen's own refresh rate; a hidden tab does not catch up. More
   animals as the town is restored. Settings → Display → Town life: follow my clock or always daytime; weather on or
   off. Under Reduce effects and prefers-reduced-motion nothing moves: the light for the hour, lit windows and stars
   stay, still. Nothing here is clickable or saved. tests/town-life.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S;
if (!A) return;
const still = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const restoredShare = town => { const ids = Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === town && !D.PROJECTS[k].relic); return ids.length ? ids.filter(k => S().projects && S().projects[k]).length / ids.length : 0; };

/* ---------- the hour and its light ---------- */
/* settings.townTime: 'clock' (default) or 'day'; automated browsers show daytime unless a test sets DQ.townTimeOverride */
Q.townHour = (now = Date.now()) => { if (Q.townTimeOverride != null) return Q.townTimeOverride; const set = S() && S().settings && S().settings.townTime;
  if (set === 'day' || (set == null && navigator.webdriver)) return 13; const d = new Date(now); return d.getHours() + d.getMinutes() / 60; };
/* dark: 0 by day, 1 at night; warm: the low sun at dawn and dusk */
Q.townLight = h => { const dark = h < 12 ? 1 - smooth(4.8, 7.4, h) : smooth(17.6, 21.2, h);
  const warm = Math.max(1 - Math.abs(h - 18.9) / 1.9, 1 - Math.abs(h - 6.1) / 1.5, 0);
  return { dark, warm, phase: dark > .8 ? 'night' : warm > .2 ? (h < 12 ? 'dawn' : 'dusk') : dark > .3 ? (h < 12 ? 'dawn' : 'dusk') : 'day' }; };
const tintOf = ({ dark, warm }) => { const w = [255, 255, 255], sun = [255, 168, 104], night = [46, 58, 120];
  const a = w.map((v, i) => lerp(v, sun[i], warm * .62)); return a.map((v, i) => Math.round(lerp(v, night[i], dark * .45 * (1 - warm * .45)))); };

/* ---------- weather: a fresh roll every 40 minutes, by town ---------- */
const WEATHER = { willowbrook: [['rain', .2]], mossbarrow: [['rain', .25]], saltmere: [['mist', .3], ['rain', .15]], ironpeak: [['snow', .65]],
  gloomfen: [['mist', .45], ['rain', .2]], emberfall: [], skyreach: [['snow', .25], ['cloud', .5]], hollow: [['mist', .25]] };
Q.townWeather = (town, now = Date.now()) => { if (Q.townWeatherOverride !== undefined) return Q.townWeatherOverride; if (S() && S().settings && S().settings.townWeather === false) return 'clear';
  const r = (hash(town + ':' + Math.floor(now / 2.4e6)) % 1000) / 1000; let acc = 0;
  /* in winter the lowland towns see snow too */
  const table = (Q.season && Q.season() === 'winter' && !/ironpeak|skyreach|emberfall/.test(town) ? [['snow', .3]] : []).concat(WEATHER[town] || []);
  for (const [k, p] of table) { acc += p; if (r < acc) return k; } return 'clear'; };

/* ---------- little animals, drawn at town scale, two frames each ----------
   Against the ~12 px townsfolk (a six-foot man; owner, 28 Nov 2026: "some of the small creatures should be barely up
   to his knee"): a hen or a cat 4 px to the top of its head (the knee of a chibi with its big head), a duck 4, a sheep
   5 to its back. */
/* the layers are drawn at the scene's own detail (fine pixels, js/pixelart.js): a canvas FK times the scene's size with its
   context scaled, every fill snapped to the fine grid, so an animal, a raindrop or a puff of smoke has the same pixel
   size as the town under it. FK is the layer being painted (paint sets it). */
let FK = 1;
const sn = v => Math.round(v * FK) / FK;
const px = (x, c, X, Y, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(sn(X), sn(Y), Math.max(1 / FK, sn(w)), Math.max(1 / FK, sn(h))); };
const kOf = img => { const nat = img.naturalWidth || img.width || 0, lw = (A.natOf ? A.natOf(img)[0] : nat) || nat; return lw ? Math.max(1, Math.round(nat / lw)) : 1; };
const sized = (e, W, H, K) => { e.width = W * K; e.height = H * K; const x = e.getContext('2d'); x.imageSmoothingEnabled = false; x.setTransform(K, 0, 0, K, 0, 0); e.fineK = K; return e; };
/* polished (owner, 5 Dec 2026: direction A, docs/creature-polish.md): each animal is outlined in its material's darkest
   colour, lit from the top left (a light step on the back, a cool shadow underneath) and has one eye; at the scene's own
   detail (FK 1) a pixel is a scene pixel, so only the light and the eye fit, and the sizes stay those above */
const shade = (x, X, Y, w, c) => px(x, c, X, Y, w, 1);
const ART = {
  chicken: (x, X, Y, f, dir) => { const o = dir < 0 ? -1 : 1, hx = dir < 0 ? X : X + 2; px(x, '#f4f0e8', X, Y - 2, 3, 2); shade(x, X, Y - 1, 3, '#c8beac'); px(x, '#ffffff', X, Y - 2);
    if (f) { px(x, '#f4f0e8', hx + o, Y - 1); px(x, '#e04030', hx + o, Y - 2); px(x, '#e0a030', hx + 2 * o, Y); } else { px(x, '#f4f0e8', hx + o, Y - 2); px(x, '#e04030', hx + o, Y - 3); px(x, '#e0a030', hx + 2 * o, Y - 2); }
    px(x, '#d8901c', X + 1, Y); },
  sheep: (x, X, Y, f, dir) => { px(x, '#f2eee4', X, Y - 4, 6, 3); px(x, '#ffffff', X + 1, Y - 4, 3, 1); px(x, '#c8c0b0', X, Y - 2, 6, 1); px(x, '#a8a094', X + 5, Y - 3);
    const hx = dir < 0 ? X - 2 : X + 6; px(x, '#3a3030', hx, f ? Y - 3 : Y - 4, 2, 2); px(x, '#5a4a48', dir < 0 ? hx + 1 : hx, f ? Y - 3 : Y - 4); px(x, '#2a2222', X + 1, Y - 1, 1, 1); px(x, '#2a2222', X + 4, Y - 1, 1, 1); },
  cat: (x, X, Y, f, dir, col) => { const r = A.ramp(col), hx = dir < 0 ? X - 1 : X + 3; px(x, col, X, Y - 2, 4, 2); px(x, r.hi, X, Y - 2, 3, 1); px(x, col, hx, Y - 3, 2, 1); px(x, col, hx, Y - 4); px(x, col, hx + 1, Y - 4);
    const tx = dir < 0 ? X + 4 : X - 1; px(x, r.lo, tx, Y - (f ? 3 : 2), 1, f ? 2 : 1); px(x, r.out, X, Y - 1, 4, 1); },
  duck: (x, X, Y, f, dir) => { px(x, '#9a8a70', X, Y - 2, 4, 2); px(x, '#7a3a2a', dir < 0 ? X : X + 3, Y - 2); shade(x, X, Y - 1, 4, '#6a5a44'); const hx = dir < 0 ? X - 1 : X + 3; px(x, '#2e6a44', hx, Y - 4, 2, 2); px(x, '#5aa06a', hx, Y - 4); px(x, '#e0b030', dir < 0 ? hx - 1 : hx + 2, Y - 3); px(x, '#ffffff60', X - 1, Y, 6, 1); },
  goat: (x, X, Y, f, dir) => { px(x, '#d8d0c0', X, Y - 4, 6, 3); px(x, '#f0ece0', X + 1, Y - 4, 3, 1); px(x, '#a89c88', X, Y - 2, 6, 1); const hx = dir < 0 ? X - 2 : X + 6;
    px(x, '#c8bea8', hx, f ? Y - 4 : Y - 5, 2, 2); px(x, '#5a4a38', dir < 0 ? hx + 1 : hx, f ? Y - 5 : Y - 6); px(x, '#3a3028', X + 1, Y - 1); px(x, '#3a3028', X + 4, Y - 1); },
  crab: (x, X, Y, f) => { px(x, '#c8482a', X, Y - 2, 4, 2); px(x, '#e8784a', X + 1, Y - 2, 2, 1); px(x, '#7a2418', X - 1, Y - (f ? 2 : 1)); px(x, '#7a2418', X + 4, Y - (f ? 1 : 2)); px(x, '#7a2418', X, Y); px(x, '#7a2418', X + 3, Y); },
  dog: (x, X, Y, f, dir, col) => { const c = col || '#2a2628', r = A.ramp(c), hx = dir < 0 ? X - 2 : X + 4; px(x, c, X, Y - 3, 5, 2); px(x, r.hi, X, Y - 3, 4, 1); px(x, c, hx, Y - 5, 2, 2); px(x, r.out, dir < 0 ? hx - 1 : hx + 2, Y - 4);
    px(x, r.out, X, Y - 1, 1, 1); px(x, r.out, X + 4, Y - 1, 1, 1); px(x, r.lo, dir < 0 ? X + 5 : X - 1, Y - (f ? 3 : 4)); },
  goose: (x, X, Y, f, dir) => { px(x, '#f2eee6', X, Y - 2, 4, 2); shade(x, X, Y - 1, 4, '#c0bab0'); const hx = dir < 0 ? X - 1 : X + 3; px(x, '#f2eee6', hx, f ? Y - 3 : Y - 5, 1, f ? 1 : 3); px(x, '#e08a30', dir < 0 ? hx - 1 : hx + 1, f ? Y - 3 : Y - 5); },
  frog: (x, X, Y, f) => { px(x, '#4a8a3a', X, Y - (f ? 3 : 2), 3, 2); px(x, '#e8e060', X, Y - (f ? 3 : 2)); px(x, '#e8e060', X + 2, Y - (f ? 3 : 2)); },
  heron: (x, X, Y, f, dir) => { px(x, '#8a96a8', X, Y - 5, 3, 2); px(x, '#e8ecf0', dir < 0 ? X : X + 2, f ? Y - 6 : Y - 8, 1, f ? 1 : 3); px(x, '#d8b040', dir < 0 ? X - 1 : X + 3, f ? Y - 6 : Y - 8); px(x, '#d8b040', X + 1, Y - 3, 1, 3); },
  crane: (x, X, Y, f, dir) => { px(x, '#eceee8', X, Y - 5, 3, 2); px(x, '#3a3a40', dir < 0 ? X + 2 : X, Y - 4); px(x, '#f4f4ee', dir < 0 ? X : X + 2, f ? Y - 6 : Y - 8, 1, f ? 1 : 3); px(x, '#c83a2a', dir < 0 ? X : X + 2, f ? Y - 6 : Y - 8); px(x, '#3a3a40', X + 1, Y - 3, 1, 3); },
  bird: (x, X, Y, f, dir, col) => { px(x, col, X, Y); px(x, col, X - 1, Y - (f ? 1 : 0)); px(x, col, X + 1, Y - (f ? 1 : 0)); if (f) { px(x, col, X - 2, Y - 1); px(x, col, X + 2, Y - 1); } else { px(x, col, X - 2, Y + 1); px(x, col, X + 2, Y + 1); } }
};

/* the same animals at the fine detail (FK >= 2), every pixel placed by hand on the half scene pixel, facing right and turned
   round for the left, the same sizes beside the townsfolk. Each is a grid of letters over its palette: o the outline (its
   own colour, nearly black), d its shadow, w or b its base, l its light, e the eye, plus parts of its own. A standing
   picture (0), a second one that is that animal's own habit (1: the hen pecks, the goose hisses, the duck goes under) and,
   for a walk, the standing one on the other foot (2). */
const FINE_ART = (() => { const H = .5, put = (x, X, Y, dir, w0) => (c, a, b, w = 1, h = 1) => px(x, c, dir < 0 ? X + w0 * H - (a + w) * H : X + a * H, Y + b * H, w * H, h * H);
  const grid = (p, rows, pal, ox = 0, bottom = 0) => rows.forEach((row, j) => { const b = bottom - (rows.length - 1 - j); for (let i = 0; i < row.length; i++) { const c = pal[row[i]]; if (c) p(c, ox + i, b); } });
  const feet = (rows, ...last) => rows.slice(0, -last.length).concat(last), pick = (f, r0, r1, r2) => f === 2 ? r2 : f ? r1 : r0;
  /* a colour's own near-black, for the cats and dogs, whose colours the plans choose */
  const ink = c => '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(c.slice(i, i + 2), 16) * .2 + [16, 12, 20][k]).toString(16).padStart(2, '0')).join(''), pale = c => parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16) > 300;

  /* hen: all bustle, the tail as high as the head and higher when she is busy */
  const HENS = [['#4a3b36', '#e8dcc4', '#fbf4e2', '#b9a68a'], ['#331a16', '#a85a34', '#cf8650', '#723826'], ['#1c1a24', '#5e5862', '#8a8286', '#3c3844']].map(([o, w, l, d]) => ({ o, w, l, d, r: '#c8362c', y: '#dc9c34', e: '#120e16' })); /* white, brown and grey hens keep the same yard */
  const HEN0 = ['.oo....rr..', 'olwo..olwo.', 'olwwo.oweyy', 'owwlooolwr.', 'odwlllwwwo.', '.odwllwwwo.', '.oddwwwwo..', '..oodddo...', '....y.y....'];
  const HEN1 = ['.oo........', 'olwo.......', 'olwwooo....', 'owwlllwoo..', 'odwllwwwwo.', '.oddwwwworr', '..oodddowe.', '....y.y..y.'];
  /* sheep: a fleece with a sheep somewhere in it, looking out from under the fringe */
  const SHEEP = { o: '#443b3c', w: '#ddd2c0', l: '#f6efe0', d: '#ada092', f: '#2f272c', F: '#6d5c5a', k: '#1d181d', e: '#efe6c8', g: '#6f9a44' };
  const SHEEP0 = ['...ooo.ooo......', '.oolllollloo....', 'ollwwwlwwwllooo.', 'olwwwwwwwwwollwo', 'owwwwwwwwwwkkwff', 'owdwwwwwwwwoffef', 'odwwwdwwwwwwfffF', '.oddwwwddwwddFFo', '..oodddoodddooo.', '...ko.ko.ko.ko..', '...k..k...k..k..'];
  const SHEEP1 = ['...ooo.ooo......', '.oolllolllo.....', 'ollwwwlwwwlo....', 'olwwwwwwwwwwo...', 'owwwwwwwwwwwwo..', 'owdwwwwwwwwllwo.', 'odwwwdwwwwkkwwff', '.oddwwwddwwoffef', '..oodddoodddffff', '...ko.ko.ko.gFFg', '...k..k...k.gggg'];
  /* cat: a question mark with a cat on the end of it, and the washing, which can't wait */
  const CAT0 = ['.ooo.....o..o.', 'obblo...oboobo', 'oo.bo...olbbbo', '..obo...oebbeo', '..obo...obbnbo', '..obbooooolbo.', '..olbdlldlbbo.', '..obbdbbdbbo..', '..obooooobobo.', '..bo.....bo.bo'];
  const CAT1 = ['.......o..o...', '......oboobo..', '......olbbbo..', '......obbbbo..', '..ooo.obebbl..', '.obbbooobnblo.', '.obdlldlbboblo', 'oobbdbbbbbo.o.', 'obooobbdbbo...', '.oo.bbbooboo..'];
  /* duck: a drake, one tail feather out of place, and the other half of him */
  const DUCK = { o: '#231c1c', b: '#a8927a', l: '#d2c2a6', d: '#6e5c50', c: '#7c4430', C: '#a4633f', w: '#f2ebdc', G: '#5a9a66', g: '#2d6148', e: '#0e1216', y: '#e2b23e' };
  const DUCK0 = ['.......ooo..', '......oGGgo.', '......oGgeyy', '.o....oggoo.', 'o.o...owwo..', '.odoooocCCo.', '.olllllbcCo.', '.oblllbbbco.', '..odddddoo..'];
  const DUCK1 = ['....o.......', '...obo.y.y..', '...oddoyoo..', '...odlddo...', '..ollbbdo...', '..olbbbddo..', '.olbbbbddo..'];
  /* goat: horns, beard, opinion; and the other half of somebody's sock */
  const GOAT = { o: '#2e2624', w: '#d6cab4', l: '#f3ead6', d: '#a29078', k: '#241e20', n: '#5c4c44', N: '#8a7664', b: '#8f7c66', e: '#120e16', r: '#c23c34' };
  const GOAT0 = ['........oooo...', '.......oNno....', '.......nooloo..', '.o.....oolleo..', 'olo.....ollwwoo', 'olooooooowwwwko', '.ollllllwwwoob.', '.owwwwwwwwwo.b.', '.odwwwdwwwwo...', '.oddoooddwdo...', '..wo.d...wo.d..', '..k..k...k..k..'];
  const GOAT1 = ['.o.............', 'olooooooo..oooo', '.ollllllwooNno.', '.owwwwwwwwnoloo', '.odwwwdwwwoolle', '.oddoooddwdowwo', '..wo.d...wodowk', '..k..k...k..krr', '.............rr'];
  /* crab: one ordinary claw and one he is proud of */
  const CRAB = { o: '#33141a', r: '#bf4a30', l: '#ea8a58', d: '#83301f', e: '#120e16', w: '#f4e6cc' };
  const CRAB0 = ['.ooo........', 'olrro.w.w...', 'olo.o.e.e...', 'orroooooo.oo', '.oolllrrdoro', '..orrrrrdoo.', '..oodddoo...', '.o.o..o.o...'];
  const CRAB1 = ['.o.o........', 'olorow.w....', 'olrroe.e....', '.orooooo....', '..oolllrro..', '..orrrrdooo.', '..oodddooro.', '..o.o.o.ooo.'];
  /* dog: one ear up, one ear not; the whole back half joins in with the tail */
  const DOG0 = ['.........oo.....', '.ww......oboooo.', '.obo.....obbbddo', '..bo.....obbebo.', '..obo...obbwwwko', '..obbooooblwwoo.', '..obllllbbwwo...', '..obbbbbbbwo....', '..odbbdddbbo....', '..obooooobbo....', '..bo.....obo....'];
  const DOG1 = ['.........oo.....', 'ww.......oboooo.', 'obo......obbbddo', '.obo.....obbebo.', '..obo...obbwwwko', '..obboooobllwwo.', '..obllllbbwopo..', '..obbbbbbbwo.p..', '..odbbdddbbo....', '..obooooobbo....', '..bo.....obo....'];
  /* goose: a neck, and what it is for */
  const GOOSE = { o: '#463a36', w: '#ebe0ca', l: '#fdf7e8', d: '#b8a88e', e: '#120e16', y: '#e08a32', r: '#b8443a' };
  const GOOSE0 = ['.......oo...', '......ollo..', '......oweyy.', '......olwo..', '.......owo..', 'o......olwo.', 'oloooooolwo.', '.olllllwwwwo', '.owdllwwwwwo', '..oddddwwwo.', '...ooooooo..', '....yy.yy...'];
  const GOOSE1 = ['...oo........', '..olwo.......', '..olwwo......', '.ollwwdo.....', 'oolwwwdoooooo', 'olllwwwwlllweyy', '.owdddwwwoooor.', '..oddddwoo..yy', '...oooooo.....', '....yy.yy.....'];
  /* frog: mostly mouth; the throat, the leap */
  const FROG = { o: '#16261c', g: '#55903e', l: '#92c25a', d: '#33602f', b: '#dfe0a0', e: '#f0d850', k: '#120e16' };
  const FROG0 = ['.....oo..', '..oooeko.', '.ollggggo', 'ollgoooo.', 'oggdgbbo.', 'oodoogoo.'];
  const FROG1 = ['.....oo...', '..oooeko..', '.ollggggo.', 'ollgoobbbo', 'oggdobbbbo', 'oodoogbbo.'];
  const FROG2 = ['......oo..', '..ooooeko.', '.olllggggo', 'ogdggobo..', 'oddoo.ogo.', '.oo....oo.'];
  /* heron: stands on one leg and thinks about fish; now and then this works */
  const HERON = { o: '#20242e', w: '#e6e8e6', g: '#7f8ea2', l: '#adbac8', d: '#566274', k: '#191c26', e: '#120e16', y: '#d8a03c', s: '#cfdce4', S: '#8fa4b4' };
  const HERON0 = ['......ooo.....', '..kkkkkwwo....', '.....owweyyyy.', '......owwo....', '.......owo....', '.......olwo...', '......olwwo...', '....ooglwwo...', '..oollggwwo...', '.olllgggdwo...', 'ollgggdddo....', 'okgggddoo.....', '.kkooyo.......', '....yyy.......', '......y.......', '......y.......', '.....yy.......'];
  const HERON1 = ['.......ooo....', '...kkkkkwwo...', '......owweyyyy', '......olwo.osso', '....ooglwwo.oSo', '..oollggwwo..o.', '.olllgggdwo...', 'ollgggdddo....', 'okgggddoo.....', '.kkooyo.......', '....yyy.......', '......y.......', '......y.......', '.....yy.......'];
  /* crane: a red cap, a black bustle, and a dance when it thinks nobody is by */
  const CRANE = { o: '#35323a', w: '#ebe5d6', l: '#fdf9ec', d: '#b3aa9a', k: '#211e28', r: '#c4382e', e: '#120e16', y: '#8a8378', s: '#4a4648' };
  const CRANE0 = ['......ooo.....', '.....orrro....', '.....okweyyy..', '.....okkwo....', '......okwo....', '......okwo....', '......olwo....', '....oollwo....', '..oollllwo....', '.ollllwwwo....', 'kolwwwwdo.....', 'kkkwdddo......', 'kkkkooo.......', '.kk.s.s.......', '....s.s.......', '....s..s......', '...ss.ss......'];
  const CRANE1 = ['..oo..........', '.ollo.........', '.olwlo...ooo..', '..owwlo.orrro.', '..odwwlookweyy', '...odwllokkwyy', '....olllokwo..', '..oollllwwo...', '.ollllwwwo....', 'kolwwwwdo.....', 'kkkwdddo......', 'kkkkooo.......', '.kk.s.ss......', '....s...s.....', '...ss.........'];
  /* and overhead: a gull is mostly wing, a raven has fingers, a bat has forgotten its umbrella isn't a bird */
  const GULL = { k: '#2c2c38', w: '#f4f2ea', d: '#b4bac4', y: '#e0a83a' }, GULL0 = ['..wwwd.wwww..', '.kw..dwwy..wk', 'k...........k'], GULL1 = ['kk.........kk', '.ww.......ww.', '..dww.wwwd...', '....dwwwy....'];
  const RAVEN = { o: '#14121c', b: '#2c2836', l: '#544c60' }, RAVEN0 = ['..bll..bllb.', 'obbbbbbbbbbo', 'o.oo.bb.oo.o', '.....oo.....'], RAVEN1 = ['o.o......o.o', 'obbo....obbo', '.obll.ollbo.', '..obbbbbbo..', '.oooobbooo..'];
  const BAT = { o: '#120e18', b: '#2e2432', l: '#54404e' }, BAT0 = ['....o.o....', '.olobbbolo.', 'obbbbbbbbbo', 'o.o..b..o.o'], BAT1 = ['o...o.o...o', 'olo.bbb.olo', '.obbbbbbbo.', '..o..b..o..'];
  const wings = (pal, r0, r1, n) => (x, X, Y, f, dir) => grid(put(x, X - n / 4, Y, dir, n), f ? r1 : r0, pal, 0, f ? 0 : 1);
  return {
    dog: (x, X, Y, f, dir, col) => { const c = col || '#2a2628', r = A.ramp(c), pal = { o: ink(c), d: r.lo, b: c, l: r.hi, e: pale(c) ? '#120e16' : '#e8d8b0', k: '#120e16', w: c === '#2a2628' ? '#efe6d6' : r.hi, p: '#e07a86' };
      grid(put(x, X, Y, dir, 10), pick(f, DOG0, DOG1, feet(DOG0, '.obbooooobbo....', 'bo...o.o...bo...')), pal, -3, -1); },
    goose: (x, X, Y, f, dir) => grid(put(x, X, Y, dir, 9), pick(f, GOOSE0, GOOSE1, feet(GOOSE0, '...yy...yy..')), GOOSE, -1, -1),
    frog: (x, X, Y, f, dir) => grid(put(x, X, Y, dir, 6), pick(f, FROG0, FROG1, FROG2), FROG, -1, f === 2 ? -3 : -1),
    heron: (x, X, Y, f, dir) => grid(put(x, X, Y, dir, 9), pick(f, HERON0, HERON1, feet(HERON0, '.kkooyoyo.....', '.....y..y.....', '.....y..yy....', '....yy...y....', '..........y...')), HERON, -1, -1),
    crane: (x, X, Y, f, dir) => grid(put(x, X, Y, dir, 9), pick(f, CRANE0, CRANE1, feet(CRANE0, '...ss..s......', '...s...ss.....', '..ss....s.....')), CRANE, -1, -1),
    goat: (x, X, Y, f, dir) => grid(put(x, X, Y, dir, 12), pick(f, GOAT0, GOAT1, feet(GOAT0, '.wo..d..wo..d..', '.k...k..k...k..')), GOAT, 0, f === 1 ? 0 : -1),
    crab: (x, X, Y, f) => grid(put(x, X - 1, Y, 1, 10), pick(f, CRAB0, CRAB1, feet(CRAB0, 'o..o.o..o...')), CRAB, 0, 0),
    chicken: (x, X, Y, f, dir, col) => grid(put(x, X, Y, dir, 7), pick(f, HEN0, HEN1, feet(HEN0, '...y...y...')), HENS[col | 0] || HENS[0], -1),
    sheep: (x, X, Y, f, dir) => grid(put(x, X, Y, dir, 12), pick(f, SHEEP0, SHEEP1, feet(SHEEP0, '..ko..ko.ko..ko.', '..k....k.k....k.')), SHEEP, 0, -1),
    cat: (x, X, Y, f, dir, col) => { const r = A.ramp(col), pal = { o: ink(col), d: r.lo, b: col, l: r.hi, e: pale(col) ? '#120e16' : '#e6d84e', n: '#dd8088' };
      grid(put(x, X, Y, dir, 8), pick(f, CAT0, CAT1, feet(CAT0, '.obbooooobbo..', '.bo..bo.bo.bo.')), pal, -2, -1); },
    duck: (x, X, Y, f, dir) => { const p = put(x, X, Y, dir, 8); grid(p, f === 1 ? DUCK1 : DUCK0, DUCK, -1, -1); p('#ffffff50', -2, 0, 12, 1); p('#ffffff30', f === 1 ? -3 : -1, 1, f === 1 ? 14 : 10, 1); },
    gull: wings(GULL, GULL0, GULL1, 13), raven: wings(RAVEN, RAVEN0, RAVEN1, 12), bat: wings(BAT, BAT0, BAT1, 11),
    bird: (x, X, Y, f, dir, col) => { const p = put(x, X - 2.5, Y, dir, 10), r = A.ramp(col), pal = { k: r.out, w: col, d: r.lo };
      if (f) grid(p, ['kw.....wk.', '.ww...ww..', '..wwdwwk..', '....dd....'], pal, 0, 1);
      else grid(p, ['..wwdwww..', 'kw.dddk.wk'], pal, 0, 1); }
  }; })();
const art = kind => FK > 1 ? FINE_ART[kind] : (x, X, Y, f, dir, col) => (ART[kind] || ART.bird)(x, X, Y, f === 1 || !ART[kind] ? f : 0, dir, col);
/* ---------- one town's life ---------- */
const build = (town, meta, share0) => { const rnd = seeded(hash(town + ':life')), share = share0 != null ? share0 : restoredShare(town), st = meta.style || {}, W = meta.W, H = meta.H;
  const L = { town, meta, animals: [], puffs: [], drops: [], stars: [], flies: [], glints: [], birds: null, birdWait: 6 + rnd() * 20, t: 0 };
  const skyMax = st.snow ? 40 : 62;
  for (let i = 0; i < 70; i++) L.stars.push({ x: Math.floor(rnd() * W), y: Math.floor(rnd() * skyMax), p: rnd() * 6.28, big: rnd() < .12 });
  const top = !!meta.topdown, yards = top ? (meta.yards || []) : (st.sea ? [] : [[20, W - 20, 292, 316]]);
  const own = meta.life || null; /* a town with its own plan names its animals (js/town_plans.js life) */
  if (yards.length && !meta.ruined && town !== 'hollow' && !(own && own.hens === false)) for (let i = 0, n = 3 + Math.round(3 * share); i < n; i++) { const [a, b, y0, y1] = yards[i % yards.length]; L.animals.push({ kind: 'chicken', col: i % 3, x: a + 10 + rnd() * (b - a - 20), y: y0 + rnd() * (y1 - y0), x0: a, x1: b, dir: rnd() < .5 ? -1 : 1, pace: 4, mode: 'idle', wait: rnd() * 3, f: 0 }); }
  /* sheep in the fenced pens at the meadow's edge, and in Mossbarrow's fields */
  const pens = top ? (meta.pens || []).map(([a, b, y]) => [a, b, y]) : (!st.sea && /willowbrook|mossbarrow|skyreach/.test(town) ? [[6, 82, 348], [566, 632, 348]] : []);
  if (!meta.ruined) for (const [a, b, y] of pens) for (let i = 0; i < 1 + Math.round(share); i++) L.animals.push({ kind: 'sheep', x: a + rnd() * (b - a - 8), y: y + rnd() * 6, x0: a, x1: b - 8, dir: rnd() < .5 ? -1 : 1, pace: 2, mode: 'idle', wait: rnd() * 5, f: 0 });
  if (top && st.fields) for (let i = 0; i < 3 + Math.round(2 * share); i++) L.animals.push({ kind: 'sheep', x: 20 + rnd() * (W - 60), y: 98 + rnd() * 8, x0: 10, x1: W - 20, dir: rnd() < .5 ? -1 : 1, pace: 2, mode: 'idle', wait: rnd() * 5, f: 0 });
  if (!top && st.fields) for (let i = 0; i < 3 + Math.round(2 * share); i++) { const right = i % 2; L.animals.push({ kind: 'sheep', x: (right ? 450 : 10) + rnd() * 170, y: 116 + rnd() * 16, x0: right ? 444 : 4, x1: right ? 630 : 230, dir: rnd() < .5 ? -1 : 1, pace: 2, mode: 'idle', wait: rnd() * 5, f: 0 }); }
  /* a cat by the door of a lived-in home */
  const CATS = ['#e0a060', '#5a5050', '#f4f0e8'];
  if (own && own.cats) for (const [a, b, y, c] of own.cats) L.animals.push({ kind: 'cat', x: a + rnd() * (b - a), y, x0: a, x1: b, dir: rnd() < .5 ? -1 : 1, pace: 3, mode: 'idle', wait: 2 + rnd() * 4, f: 0, col: c || CATS[Math.floor(rnd() * 3)] });
  /* crabs on the quay and goats on the ledges, more as the town comes back to life */
  if (own) for (const [a, b, y] of own.crabs || []) for (let i = 0; i < 2 + Math.round(2 * share); i++) L.animals.push({ kind: 'crab', x: a + rnd() * (b - a), y: y + rnd() * 3, x0: a, x1: b, dir: rnd() < .5 ? -1 : 1, pace: 5, mode: 'idle', wait: rnd() * 4, f: 0 });
  if (own && !meta.ruined) for (const [a, b, y] of own.goats || []) for (let i = 0; i < 1 + Math.round(share); i++) L.animals.push({ kind: 'goat', x: a + rnd() * (b - a - 8), y, x0: a, x1: b - 8, dir: rnd() < .5 ? -1 : 1, pace: 2, mode: 'idle', wait: rnd() * 5, f: 0 });
  if (own) for (let i = 0; i < (own.ravens || 0); i++) L.animals.push({ kind: 'raven', cx: 60 + rnd() * 520, cy: 22 + rnd() * 60, r: 12 + rnd() * 18, a: rnd() * 6.28, sp: (.3 + rnd() * .25) * (rnd() < .5 ? -1 : 1) });
  /* the plan's own animals: dogs, geese and frogs that wander, herons and cranes that wade, bees about their hives, bats
     and crows overhead, and the Hollow's wisps */
  if (own) { for (const [a, b, y, col] of own.dogs || []) L.animals.push({ kind: 'dog', col: col || '#2a2628', x: a + rnd() * (b - a), y, x0: a, x1: b, dir: rnd() < .5 ? -1 : 1, pace: 7, mode: 'idle', wait: 1 + rnd() * 4, f: 0 });
    if (!meta.ruined) for (const [a, b, y] of own.geese || []) for (let i = 0; i < 2 + Math.round(share); i++) L.animals.push({ kind: 'goose', x: a + rnd() * (b - a), y: y + rnd() * 4, x0: a, x1: b, dir: rnd() < .5 ? -1 : 1, pace: 4, mode: 'idle', wait: rnd() * 3, f: 0 });
    for (const [a, b, y] of own.frogs || []) for (let i = 0; i < 2 + Math.round(share); i++) L.animals.push({ kind: 'frog', x: a + rnd() * (b - a), y: y + rnd() * 3, x0: a, x1: b, dir: rnd() < .5 ? -1 : 1, pace: 9, mode: 'idle', wait: 2 + rnd() * 6, f: 0 });
    for (const k of ['heron', 'crane']) for (const [cx, y] of own[k + 's'] || []) L.animals.push({ kind: k, x: cx, y, x0: cx - 14, x1: cx + 14, dir: rnd() < .5 ? -1 : 1, pace: 2, mode: 'idle', wait: 4 + rnd() * 8, f: 0 });
    for (const [cx, cy] of own.bees || []) for (let i = 0; i < 4 + Math.round(3 * share); i++) L.animals.push({ kind: 'bee', cx, cy: cy - 3 - rnd() * 4, r: 3 + rnd() * 5, a: rnd() * 6.28, sp: (2.4 + rnd() * 2) * (rnd() < .5 ? -1 : 1) });
    for (let i = 0; i < (own.bats || 0); i++) L.animals.push({ kind: 'bat', cx: 60 + rnd() * 520, cy: 20 + rnd() * 70, r: 10 + rnd() * 14, a: rnd() * 6.28, sp: (1 + rnd() * .6) * (rnd() < .5 ? -1 : 1) });
    L.wisps = Array.from({ length: own.wisps || 0 }, () => ({ x: 40 + rnd() * (W - 80), y: 120 + rnd() * (H - 160), p: rnd() * 6.28, s: .5 + rnd() * .5 })); }
  const homes = (meta.homes || []).filter(h => h[4]); if (homes.length && town !== 'hollow' && !(own && own.cats)) { const h = homes[Math.floor(rnd() * homes.length)]; L.animals.push({ kind: 'cat', x: h[0] + h[2] + 2, y: h[1] + 1, x0: h[0] - 6, x1: h[0] + h[2] + 8, dir: -1, pace: 3, mode: 'idle', wait: 4, f: 0, col: ['#e0a060', '#5a5050', '#f4f0e8'][Math.floor(rnd() * 3)], sits: true }); }
  for (const [cx, cy, rx] of meta.ponds || []) L.animals.push({ kind: 'duck', x: cx - rx * .4, y: cy + 1, x0: cx - rx * .7, x1: cx + rx * .6, dir: 1, pace: 3, mode: 'walk', wait: 0, f: 0 });
  const gullY = meta.sea ? meta.sea[0] + 8 : 70;
  if (st.sea) for (let i = 0, n = own && own.gulls != null ? own.gulls + Math.round(2 * share) : 3 + Math.round(2 * share); i < n; i++) L.animals.push({ kind: 'gull', cx: 80 + rnd() * 480, cy: gullY + rnd() * 24, r: 14 + rnd() * 20, a: rnd() * 6.28, sp: (.35 + rnd() * .3) * (rnd() < .5 ? -1 : 1) });
  if (top) for (const [wx, wy, ww, wh] of meta.water || []) for (let i = 0, n = Math.round(ww * wh / 900); i < n; i++) L.glints.push({ x: wx + rnd() * ww, y: wy + 2 + rnd() * (wh - 3), p: rnd() * 6.28, w: 3 + Math.floor(rnd() * 4) });
  else if (st.sea) { for (let i = 0; i < 26; i++) L.glints.push({ x: rnd() * W, y: 84 + rnd() * 36, p: rnd() * 6.28, w: 3 + Math.floor(rnd() * 4) }); for (let i = 0; i < 22; i++) L.glints.push({ x: rnd() * W, y: 332 + rnd() * 26, p: rnd() * 6.28, w: 3 + Math.floor(rnd() * 4) }); }
  for (const c of meta.chimneys || []) L.puffs.push(...[0, 1, 2].map(k => ({ cx: c[0], cy: c[1] - (top ? 1 : 18), age: k * 1.6 + rnd() * 1.6, life: 4.8, drift: .4 + rnd() * .6 })));
  for (let i = 0; i < 22; i++) L.flies.push({ x: rnd() * W, y: 150 + rnd() * 170, p: rnd() * 6.28, s: .6 + rnd() * .8 });
  /* the season (Q.season, js/hearth.js): leaves in autumn, blossom in spring, butterflies in summer */
  L.fall = Array.from({ length: 34 }, () => ({ x: rnd() * W, y: rnd() * H, p: rnd() * 6.28, s: 8 + rnd() * 8, c: Math.floor(rnd() * 3) }));
  L.flutter = Array.from({ length: 5 }, () => ({ x: 40 + rnd() * (W - 80), y: 280 + rnd() * 40, p: rnd() * 6.28, c: Math.floor(rnd() * 3) }));
  L.weather = '';
  return L; };

/* ---------- moving everything on (dt in seconds) ---------- */
const step = (L, dt) => { L.t += dt; const W = L.meta.W, H = L.meta.H, wx = L.weatherFn ? L.weatherFn() : Q.townWeather(L.town);
  for (const a of L.animals) {
    if (a.cx != null) { a.a += a.sp * dt; continue; } /* gulls, ravens, bats and bees go round and round */
    /* poked (js/pokes.js): held looking up for a moment, or rushing off at four times its pace */
    if (a.held > 0) { a.held -= dt; a.f = 0; continue; }
    if (a.rush > 0) { a.rush -= dt; const d = a.pace * 4 * dt; a.x = clamp(a.x + a.dir * d, a.x0, a.x1); a.f = a.kind === 'duck' ? 0 : 2 * (Math.floor(L.t * 12) % 2); if (a.rush <= 0 || a.x <= a.x0 || a.x >= a.x1) { a.rush = 0; a.mode = 'idle'; a.wait = 3; } continue; }
    if (a.mode === 'idle') { a.wait -= dt; a.f = a.kind === 'chicken' ? (Math.sin(L.t * 7 + a.x) > .4 ? 1 : 0) : a.kind === 'cat' ? (Math.sin(L.t * 1.3 + a.x) > .6 ? 1 : 0) : (Math.sin(L.t * 2 + a.x) > .7 ? 1 : 0);
      if (a.wait <= 0) { a.mode = 'walk'; a.goal = clamp(a.x + (Math.random() - .5) * (a.kind === 'sheep' || a.kind === 'heron' || a.kind === 'crane' ? 24 : a.kind === 'frog' ? 10 : 40), a.x0, a.x1); a.dir = a.goal < a.x ? -1 : 1; } }
    else { const d = a.pace * dt; a.x += a.dir * d; a.f = 2 * (Math.floor(L.t * 6) % 2);
      if (a.kind === 'duck') { a.f = Math.sin(L.t * .6 + a.x0) > .8 ? 1 : 0; if (a.f) { a.x -= a.dir * d; continue; } /* head down: something green on the bottom */ if (a.x > a.x1 || a.x < a.x0) { a.dir = -a.dir; a.x = clamp(a.x, a.x0, a.x1); } continue; }
      if ((a.dir > 0 && a.x >= a.goal) || (a.dir < 0 && a.x <= a.goal)) { a.mode = 'idle'; a.wait = (a.kind === 'cat' ? 6 : 2) + Math.random() * (a.kind === 'sheep' ? 8 : 4); } } }
  for (const p of L.puffs) { p.age += dt; if (p.age > p.life) p.age -= p.life; }
  /* weather particles: spawn while the weather lasts; the ones in the air finish their fall when it stops */
  const want = wx === 'rain' ? 150 : wx === 'snow' ? 110 : 0;
  if (L.drops.length < want) for (let i = 0; i < Math.min(8, want - L.drops.length); i++) L.drops.push({ x: Math.random() * (W + 60) - 30, y: -Math.random() * H * .5, kind: wx, s: wx === 'rain' ? 150 + Math.random() * 60 : 14 + Math.random() * 12, p: Math.random() * 6.28, big: Math.random() < .2 });
  L.drops = L.drops.filter(d => { if (d.kind === 'rain') { d.y += d.s * dt; d.x -= d.s * .18 * dt; } else { d.y += d.s * dt; d.x += Math.sin(L.t * 1.3 + d.p) * 6 * dt; }
    if (d.y > H) { if (L.drops.length > want) return false; d.y = -4; d.x = Math.random() * (W + 60) - 30; } return true; });
  L.weather = wx; L.season = Q.season ? Q.season() : '';
  if (L.season === 'autumn' || L.season === 'spring') for (const f of L.fall) { f.y += f.s * dt; f.x += Math.sin(L.t * 1.1 + f.p) * 9 * dt - 3 * dt; if (f.y > H || f.x < -4) { f.y = -4; f.x = Math.random() * (W + 40); } }
  if (L.season === 'summer') for (const b of L.flutter) { b.x += Math.cos(L.t * .7 + b.p) * 10 * dt; b.y += Math.sin(L.t * 1.3 + b.p) * 6 * dt; }
  if (L.birds) { L.birds.x += L.birds.dir * 22 * dt; if (L.birds.x < -40 || L.birds.x > W + 40) L.birds = null; }
  else if ((L.birdWait -= dt) <= 0) { const dir = Math.random() < .5 ? -1 : 1; L.birds = { x: dir > 0 ? -20 : W + 20, y: 18 + Math.random() * 34, dir, n: 3 + Math.floor(Math.random() * 3) }; L.birdWait = 25 + Math.random() * 35; } };

/* ---------- drawing ---------- */
const ell = (x, c, cx, cy, rx, ry) => { x.fillStyle = c; const q = 1 / FK; for (let j = -Math.ceil(ry); j <= Math.ceil(ry); j += q) { const w = sn(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + .01)))); if (w > 0) x.fillRect(sn(cx - w), sn(cy + j), w * 2, q); } };
const drawUnder = (L, x, moving) => { const { W, H, style: st = {} } = L.meta; x.clearRect(0, 0, W, H); if (!moving) return;
  /* glints on the water */
  for (const g of L.glints) { const a = (Math.sin(L.t * 1.7 + g.p) + 1) / 2; if (a < .45) continue; px(x, `rgba(240,250,255,${(a - .45) * 1.4})`, g.x + Math.sin(L.t * .4 + g.p) * 3, g.y, g.w, FK > 1 ? .5 : 1); if (FK > 1 && a > .8) px(x, 'rgba(255,255,255,.8)', g.x + Math.sin(L.t * .4 + g.p) * 3 + g.w / 2, g.y - .5, .5, .5); }
  /* chimney smoke above the painted wisps: a puff swells, drifts with the wind and thins out */
  for (const p of L.puffs) { const k = p.age / p.life, a = .42 * (1 - k) * Math.min(1, p.age * 2); if (a <= .02) continue; ell(x, `rgba(234,234,238,${a.toFixed(3)})`, p.cx + k * 14 * p.drift + Math.sin(p.age * 1.4) * 1.2, p.cy - k * 26, 1.6 + k * 2.6, 1.2 + k * 1.6); }
  for (const a of L.animals) { if (a.kind === 'bee') { const bx = a.cx + Math.cos(a.a) * a.r, by = a.cy + Math.sin(a.a * 1.7) * a.r * .4, q = FK > 1 ? .5 : 1; px(x, '#f0c838', bx, by, q, q); if (FK > 1) px(x, '#2a2018', bx + q, by, q, q); continue; }
    if (a.cx != null) { const bat = a.kind === 'bat'; art(a.kind)(x, a.cx + Math.cos(a.a) * a.r * 1.6, a.cy + Math.sin(a.a) * a.r * .5 + (bat ? Math.sin(L.t * 9 + a.r) * 2 : 0), Math.floor(L.t * (bat ? 10 : 4) + a.r) % 2, Math.sin(a.a) * a.sp > 0 ? -1 : 1, a.kind === 'raven' ? '#2a2630' : bat ? '#1c1622' : '#f8f8f8'); continue; } art(a.kind)(x, a.x, a.y, a.f, a.dir, a.col); }
  if (L.birds) for (let i = 0; i < L.birds.n; i++) art('bird')(x, L.birds.x - L.birds.dir * i * 6, L.birds.y + (i % 2) * 3 + Math.sin(L.t * 2 + i) * 1.5, Math.floor(L.t * 5 + i) % 2, L.birds.dir, st.stars ? '#2a2238' : '#3a3a44');
  /* the season */
  const LEAF = L.season === 'spring' ? ['#f4c4d0', '#f8dce4', '#ffffff'] : ['#d8782a', '#c8482a', '#e8b040'];
  if (L.season === 'autumn' || L.season === 'spring') for (const f of L.fall) { if (FK > 1) { const turn = Math.sin(L.t * 3 + f.p) > 0; px(x, LEAF[f.c], f.x, f.y, turn ? 1 : 1.5, turn ? 1 : .5); px(x, 'rgba(60,30,10,.5)', f.x + (turn ? .5 : 1), f.y + (turn ? .5 : 0), .5, .5); continue; } px(x, LEAF[f.c], f.x, f.y, 2, 1); if (Math.sin(L.t * 3 + f.p) > 0) px(x, LEAF[f.c], f.x + 1, f.y + 1); }
  if (L.season === 'summer' && L.lightDark < .4) for (const b of L.flutter) { const up = Math.floor(L.t * 8 + b.p) % 2, c = ['#f0d060', '#f4f0f4', '#e09040'][b.c]; if (FK > 1) { px(x, c, b.x - 1, b.y - up * .5 - .5, 1, up ? .5 : 1); px(x, c, b.x + .5, b.y - up * .5 - .5, 1, up ? .5 : 1); px(x, '#3a3030', b.x, b.y - .5, .5, 1); continue; } px(x, c, b.x - 1, b.y - up); px(x, c, b.x + 1, b.y - up); px(x, '#3a3030', b.x, b.y); }
  /* weather */
  if (L.weather === 'mist' || L.weather === 'cloud') { const top = L.weather === 'cloud' ? 96 : 120; for (let i = 0; i < 6; i++) { const y = top + i * 34 + Math.sin(L.t * .2 + i) * 4, off = (L.t * (6 + i) + i * 97) % (W + 260) - 130;
    x.fillStyle = L.weather === 'cloud' ? 'rgba(246,251,252,.55)' : 'rgba(230,236,240,.16)'; x.fillRect(Math.round(off), Math.round(y), 180, 8); x.fillRect(Math.round(off + 16), Math.round(y - 4), 140, 4); x.fillRect(Math.round(off - 120 + W / 2), Math.round(y + 12), 220, 6); } }
  const q = 1 / FK; for (const d of L.drops) if (d.kind === 'rain') { px(x, 'rgba(206,220,240,.55)', d.x, d.y, q, 3); px(x, 'rgba(206,220,240,.35)', d.x + q, d.y - 2, q, 2); }
    else if (FK > 1 && d.big) { px(x, 'rgba(250,252,255,.9)', d.x, d.y, 1, 1); px(x, 'rgba(250,252,255,.45)', d.x - q, d.y + q, q, q); } else px(x, 'rgba(250,252,255,.9)', d.x, d.y, d.big ? 2 : q, d.big ? 2 : q); };

const spark = (x, c, X, Y) => { if (FK === 1) { px(x, c, X, Y); return; } const q = 1 / FK; px(x, c, X, Y, q, q); x.globalAlpha = .45; px(x, c, X - q, Y, q, q); px(x, c, X + q, Y, q, q); px(x, c, X, Y - q, q, q); px(x, c, X, Y + q, q, q); x.globalAlpha = 1; };
const drawOver = (L, x, light, moving) => { const { W, H, style: st = {} } = L.meta, dk = light.dark, t = moving ? L.t : 0; x.clearRect(0, 0, W, H);
  /* stars come out as the sky darkens (the Hollow's are painted in) */
  if (dk > .45 && !st.stars && !L.meta.topdown) for (const s of L.stars) { const a = (dk - .45) / .55 * (.55 + .45 * Math.sin(t * 1.5 + s.p)); px(x, `rgba(255,250,232,${a.toFixed(3)})`, s.x, s.y, s.big ? 2 : 1, 1); }
  /* lit windows and lanterns glow above the darkened town; each flickers a little like a candle */
  const glow = clamp((dk - .2) / .6);
  if (glow > 0) { const halo = (X, Y, w, h, col, a, r) => { const [R, G, B] = rgb(col); for (let k = r; k >= 1; k--) px(x, `rgba(${R},${G},${B},${(a * .16 / k).toFixed(3)})`, X - k, Y - k, w + 2 * k, h + 2 * k); px(x, `rgba(${R},${G},${B},${a.toFixed(3)})`, X, Y, w, h); };
    for (const [wx, wy, col, ww, wh] of L.meta.windows || []) { const f = moving ? .85 + .15 * Math.sin(t * 3.1 + wx * .7 + wy) : 1; halo(wx, wy, ww || 4, wh || 4, col, glow * f, 2); }
    for (const [lx, ly, col] of L.meta.lamps || []) halo(lx - 2, ly - 2, 4, 4, col, glow * (moving ? .85 + .15 * Math.sin(t * 2.3 + lx) : 1), 4);
    const lm = L.meta.landmark; if (lm && lm.kind === 'lighthouse') { const bx = lm.beam ? lm.beam[0] : lm.x + Math.round(lm.w / 2), by = lm.beam ? lm.beam[1] : lm.y + 10; halo(bx - 2, by - 2, 4, 4, '#fff2b0', glow, 5);
      if (moving) { const sw = Math.sin(t * .8); x.fillStyle = `rgba(255,242,176,${(.10 * glow).toFixed(3)})`; for (let i = 1; i < 26; i++) x.fillRect(Math.round(bx + sw * i * 6), by - 1 - Math.floor(i / 9), 6, 2 + Math.floor(i / 9)); } } }
  if (!moving) return;
  /* fireflies over Mucklefen and the meadows on a summer night; embers over Smeltham; motes in the Hollow */
  if ((/gloomfen|willowbrook|mossbarrow/.test(L.town) && dk > .6) || L.town === 'gloomfen') for (const f of L.flies) { const a = (Math.sin(t * 2.2 * f.s + f.p) + 1) / 2; if (a < .5) continue; spark(x, `rgba(214,255,140,${((a - .5) * 1.6 * Math.max(dk, L.town === 'gloomfen' ? .5 : 0)).toFixed(3)})`, f.x + Math.sin(t * .5 * f.s + f.p) * 10, f.y + Math.cos(t * .4 * f.s + f.p) * 6);  }
  if (st.lava && (L.meta.lava || []).length) for (const [i, f] of L.flies.entries()) { const [lx, ly] = L.meta.lava[i % L.meta.lava.length], k = ((t * f.s * .18 + f.p) % 1); spark(x, `rgba(255,${150 + Math.round(60 * (1 - k))},70,${(.9 * (1 - k)).toFixed(3)})`, lx + (f.x % 60) - 30 + Math.sin(t + f.p) * 4, ly - k * 90);  }
  else if (st.lava) for (const f of L.flies) { const k = ((t * f.s * .18 + f.p) % 1), y = 132 - k * 110 + (f.y - 150) * .1; spark(x, `rgba(255,${150 + Math.round(60 * (1 - k))},70,${(.9 * (1 - k)).toFixed(3)})`, f.x + Math.sin(t + f.p) * 4, y);  }
  for (const w of L.wisps || []) { const a = .55 + .45 * Math.sin(t * 1.1 * w.s + w.p), wx = w.x + Math.sin(t * .23 * w.s + w.p) * 30, wy = w.y + Math.cos(t * .31 * w.s + w.p) * 10;
    px(x, `rgba(150,220,255,${(a * .18).toFixed(3)})`, wx - 2, wy - 2, 5, 5); px(x, `rgba(190,240,255,${(a * .4).toFixed(3)})`, wx - 1, wy - 1, 3, 3); spark(x, `rgba(235,252,255,${a.toFixed(3)})`, wx, wy); }
  if (st.stars) for (const f of L.flies) { const a = (Math.sin(t * 1.4 * f.s + f.p) + 1) / 2; if (a < .6) continue; spark(x, `rgba(200,168,255,${((a - .6) * 2).toFixed(3)})`, f.x + Math.sin(t * .3 + f.p) * 14, f.y - ((t * 4 * f.s) % 60));  } };

/* ---------- layers over each scene image ---------- */
const layers = new Set();
const place = (el, img) => { const cs = getComputedStyle(img);
  Object.assign(el.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: img.offsetWidth + 'px', height: img.offsetHeight + 'px', objectFit: cs.objectFit, objectPosition: cs.objectPosition, borderRadius: cs.borderRadius }); };
const fit = L => { if (!L.img.isConnected) return; place(L.under, L.img); place(L.over, L.img); place(L.tint, L.img); place(L.glow, L.img); };
const attach = img => { if (img.dataset.life || img.classList.contains('scene-old') || !img.dataset.town || !img.isConnected) return;
  const go = () => { if (!img.isConnected || img.dataset.life) return; const town = img.dataset.town, meta = A.sceneMeta && A.sceneMeta[town]; if (!meta || !img.naturalWidth) return;
    img.dataset.life = '1'; const K = kOf(img), mk = (tag, cls) => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); if (tag === 'canvas') sized(e, meta.W, meta.H, K); return e; };
    const under = mk('canvas', 'town-life town-life-under'), tint = mk('div', 'town-tint'), glow = mk('div', 'town-glow'), over = mk('canvas', 'town-life town-life-over');
    img.after(under, tint, glow, over);
    const L = Object.assign(build(town, meta), { img, under, tint, glow, over, ux: under.getContext('2d'), ox: over.getContext('2d') });
    if (window.ResizeObserver) { L.ro = new ResizeObserver(() => fit(L)); L.ro.observe(img); } fit(L); layers.add(L); paint(L, 0); requestAnimationFrame(() => tint.classList.add('eased')); tick.start(); };
  if (img.complete) go(); else img.addEventListener('load', go, { once: true }); };
const paint = (L, dt) => { FK = L.under.fineK || 1; const moving = !still(); if (moving && dt) step(L, dt); const light = Q.townLight(L.hourFn ? ((L.hourFn() % 24) + 24) % 24 : Q.townHour()), [r, g, b] = tintOf(light); L.lightDark = light.dark;
  L.tint.style.backgroundColor = `rgb(${r},${g},${b})`; L.tint.dataset.phase = light.phase;
  /* the low sun warms the sky (an overlay, so a blue sky turns gold and rose rather than brown) */
  const sw = light.warm * (1 - light.dark * .5); L.glow.style.background = sw > .02 ? `linear-gradient(to bottom, rgba(255,128,72,${(sw * .85).toFixed(3)}) 0%, rgba(255,176,96,${(sw * .55).toFixed(3)}) 34%, rgba(255,190,120,${(sw * .25).toFixed(3)}) 60%, rgba(255,190,120,0) 85%)` : 'none'; drawUnder(L, L.ux, moving); drawOver(L, L.ox, light, moving); };
/* the opening (js/intro.js) lays the same life over its own town pictures, with its own clock and weather (o.hour and
   o.weather are functions; o.share is how restored the town looks) and its own scene record (o.meta), since it shows
   Withy Green as it was before the bells went. remove() takes it away; repaint() brings a still frame up to the hour
   (under calm nothing moves, so the opening repaints each still itself). */
Q.townLifeMount = (img, o = {}) => { const meta = o.meta || (A.sceneMeta && A.sceneMeta[o.town]); if (!meta) return null;
  const K = kOf(img), town = o.town || meta.town, mk = (tag, cls) => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); if (tag === 'canvas') sized(e, meta.W, meta.H, K); return e; };
  const under = mk('canvas', 'town-life town-life-under'), tint = mk('div', 'town-tint'), glow = mk('div', 'town-glow'), over = mk('canvas', 'town-life town-life-over');
  img.dataset.life = '1'; img.after(under, tint, glow, over);
  const L = Object.assign(build(town, meta, o.share), { img, under, tint, glow, over, ux: under.getContext('2d'), ox: over.getContext('2d'), own: true, hourFn: o.hour || null, weatherFn: o.weather || null });
  if (window.ResizeObserver) { L.ro = new ResizeObserver(() => fit(L)); L.ro.observe(img); } fit(L); layers.add(L); paint(L, 0); tick.start();
  return { L, repaint: () => paint(L, 0), remove: () => { L.ro && L.ro.disconnect(); [under, tint, glow, over].forEach(e => e.remove()); layers.delete(L); } }; };
/* the colour the hour's light multiplies over a scene (the opening's road uses it, under the hero) */
Q.townTint = h => tintOf(Q.townLight(((h % 24) + 24) % 24));
Q.townLifeScan = () => document.querySelectorAll('.village-scene>img.scene[data-town]').forEach(attach);
/* the Village layers (never the opening's), for things to poke (js/pokes.js) */
Q.townLifeLayers = () => [...layers].filter(L => L.img.isConnected && !L.own);
/* for tests: what each layer is showing right now */
Q.townLifeLive = () => [...layers].filter(L => L.img.isConnected).map(L => ({ town: L.town, phase: L.tint.dataset.phase, tint: L.tint.style.backgroundColor, weather: L.weather, windows: (L.meta.windows || []).length, chimneys: (L.meta.chimneys || []).length,
  animals: L.animals.map(a => ({ kind: a.kind, x: Math.round(a.cx != null ? a.cx + Math.cos(a.a) * a.r * 1.6 : a.x) })), drops: L.drops.length }));

const tick = { raf: 0, last: 0, start() { if (!this.raf) { this.last = performance.now(); this.raf = Q.frame.add((dt, t) => this.run(t)); } }, /* the shared animation clock (util.js) */
  run(t) { const dt = Math.min(.1, Math.max(0, (t - this.last) / 1000)); this.last = t; /* a hidden tab never catches up */
    const calm = still();
    for (const L of layers) { if (!L.img.isConnected) { L.ro && L.ro.disconnect(); layers.delete(L); continue; }
      /* still: nothing moves; the light is brought up to the hour twice a minute */
      if (!calm) { paint(L, dt); L.calmAt = 0; } else if (!L.calmAt || t - L.calmAt > 30000) { paint(L, 0); L.calmAt = t; } }
    if (!layers.size) { this.raf = 0; return false; } } };

/* ---------- Settings → Display → Town life ---------- */
Q.townLifeSettings = () => { const s = S().settings, clock = s.townTime !== 'day', wet = s.townWeather !== false;
  return `<div class="settings-field"><h3>Time of day in town</h3><div class="btnrow wrap"><button class="btn ${clock ? 'on' : ''}" data-do="townclock" data-a="clock" aria-pressed="${clock}">Follow my clock</button><button class="btn ${clock ? '' : 'on'}" data-do="townclock" data-a="day" aria-pressed="${!clock}">Always daytime</button></div><small class="dim">Dawn, dusk and night with lit windows, from your device’s clock.</small></div>
  <button class="tog ${wet ? 'on' : ''}" data-do="townweather" role="switch" aria-checked="${wet}"><span class="sw"></span><span><b>Weather</b><small>Rain, snow and sea mist come and go in each town.</small></span></button>`; };
UI.DO.townclock = v => { if (!['clock', 'day'].includes(v)) return; S().settings.townTime = v; Q.save && Q.save(); UI.render(false); for (const L of layers) paint(L, 0); };
UI.DO.townweather = () => { const s = S().settings; s.townWeather = s.townWeather === false; Q.save && Q.save(); UI.render(false); };

const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a); try { Q.townLifeScan(); } catch (e) { /* the scene stays as painted */ } return r; };
})();
